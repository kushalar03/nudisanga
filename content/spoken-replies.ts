import { phrases, type PhraseId } from "./conversations";

type ReplyIntent = {
  answer: PhraseId;
  variants: readonly string[];
};

export type SpokenReply = ReplyIntent & {
  question: PhraseId;
  alternatives?: readonly ReplyIntent[];
};

export const spokenReplies = {
  hello: {
    question: "how",
    answer: "fine",
    variants: [
      "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ",
      "ಚೆನ್ನಾಗಿದ್ದೀನಿ",
      "ನಾನು ಚೆನ್ನಾಗಿದ್ದೀನಿ",
      "ಚನ್ನಾಗಿದ್ದೇನೆ",
      "ಚೆನ್ನಾಗಿ ಇದ್ದೇನೆ",
      "ಚನ್ನಾಗ ಇದ್ದೇನೆ",
      "ನಾನು ಚನ್ನಾಗಿದ್ದೇನೆ",
    ],
  },
  tea: {
    question: "sugar",
    answer: "noThanks",
    variants: [
      "ಬೇಡ",
      "ಸಕ್ಕರೆ ಬೇಡ",
      "ನನಗೆ ಸಕ್ಕರೆ ಬೇಡ",
      "ಬೇಡ ಧನ್ಯವಾದ",
      "ಸಕ್ಕರೆ ಬೇಡ ಧನ್ಯವಾದ",
      "ಸಕ್ಕರೆ ಬೇಡ ಧನ್ಯವಾದಗಳು",
      "ಬೇಡ ಸಕ್ಕರೆ ಬೇಡ",
    ],
  },
} satisfies Record<string, SpokenReply>;

function normalizeKannada(text: string) {
  return text.normalize("NFC").replace(/[\p{P}\s\u200C\u200D]/gu, "");
}

export function matchSpokenReply(
  reply: SpokenReply,
  heard: { text: string; confidence: number },
): { status: "accepted"; answer: PhraseId } | { status: "retry" | "unclear" } {
  const recognized = normalizeKannada(heard.text);
  // This is a conservatively tuned recognition gate, not a pronunciation score.
  if (
    !/[\u0C80-\u0CFF]/u.test(recognized) ||
    !Number.isFinite(heard.confidence) ||
    heard.confidence < 0.55
  ) {
    return { status: "unclear" };
  }

  for (const intent of [reply, ...(reply.alternatives ?? [])]) {
    const allowed = [phrases[intent.answer].kn, ...intent.variants];
    if (allowed.some((example) => normalizeKannada(example) === recognized)) {
      return { status: "accepted", answer: intent.answer };
    }
  }
  return { status: "retry" };
}
