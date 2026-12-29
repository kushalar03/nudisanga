"""Render pilot lines from local Indic Parler-TTS files for review."""

import argparse
import json
import os
from pathlib import Path
import re
import sys
import wave


CLIP_NAMES = {
    "hello": "hello",
    "how": "how",
    "fine": "fine",
    "tea": "tea",
    "sugar": "sugar",
    "noThanks": "no-thanks",
    "hometown-partner": "where-from",
    "fromBengaluru": "from-bengaluru",
    "hometown-opening": "nice-to-meet",
    "meToo": "me-too",
    "yesSugar": "yes-sugar",
    "withSugar": "with-sugar",
    "withoutSugar": "without-sugar",
    "ask-for-bill-partner": "anything-else",
    "glassWater": "glass-water",
    "twentyRupees": "twenty-rupees",
    "hereThanks": "here-thanks",
    "mitraIntroducesRavi": "mitra-introduces-ravi",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path, help="Local Indic Parler-TTS model snapshot")
    parser.add_argument("description_tokenizer", type=Path, help="Local text encoder tokenizer snapshot")
    parser.add_argument("output", type=Path, help="New directory for the candidate WAVs")
    parser.add_argument("--voice", choices=("Anu", "Suresh"), default="Anu")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--clip", action="append", help="Render only the selected phrase IDs")
    args = parser.parse_args()

    if args.output.exists():
        parser.error("the output directory must be new")
    for snapshot in (args.snapshot, args.description_tokenizer):
        if not snapshot.is_dir():
            parser.error(f"snapshot directory not found: {snapshot}")

    phrases = json.load(sys.stdin)
    selected = dict.fromkeys(args.clip or ("hello", "how", "fine", "tea", "sugar", "noThanks"))
    for phrase_id in selected:
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*", phrase_id):
            parser.error(f"invalid phrase ID: {phrase_id}")
        if not isinstance(phrases.get(phrase_id), str) or not phrases[phrase_id].strip():
            parser.error(f"missing Kannada line for {phrase_id}")

    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    torch.manual_seed(args.seed)
    # Use the serialized fast tokenizer instead of rebuilding it from SentencePiece.
    tokenizer = AutoTokenizer.from_pretrained(
        str(args.snapshot), local_files_only=True, add_prefix_space=None
    )
    description_tokenizer = AutoTokenizer.from_pretrained(
        str(args.description_tokenizer), local_files_only=True
    )
    model = ParlerTTSForConditionalGeneration.from_pretrained(
        str(args.snapshot), local_files_only=True, attn_implementation="eager"
    ).eval()
    description = (
        f"{args.voice} speaks Kannada at a natural conversational pace. "
        "The speaker sounds close and the recording is very clear with no background noise."
    )
    style = description_tokenizer(description, return_tensors="pt")
    rate = model.config.sampling_rate
    args.output.mkdir(parents=True)

    for phrase_id in selected:
        clip_name = CLIP_NAMES.get(phrase_id, phrase_id)
        line = tokenizer(phrases[phrase_id], return_tensors="pt")
        with torch.inference_mode():
            audio = model.generate(
                input_ids=style.input_ids,
                attention_mask=style.attention_mask,
                prompt_input_ids=line.input_ids,
                prompt_attention_mask=line.attention_mask,
                max_new_tokens=600,
            ).squeeze().float().cpu()

        peak = audio.abs().max().item() if audio.numel() else 0
        if audio.ndim != 1 or not torch.isfinite(audio).all() or peak < 0.0001:
            raise ValueError(f"invalid or silent audio for {phrase_id}")
        if not 0.3 <= audio.numel() / rate <= 10:
            raise ValueError(f"unexpected duration for {phrase_id}")
        pcm = (audio * (0.85 / peak) * 32767).round().short().numpy().astype("<i2")
        destination = args.output / f"{clip_name}.wav"
        with wave.open(str(destination), "wb") as clip:
            clip.setparams((1, 2, rate, 0, "NONE", "not compressed"))
            clip.writeframes(pcm.tobytes())
        print(f"{destination} ({audio.numel() / rate:.2f} s)", flush=True)


if __name__ == "__main__":
    main()
