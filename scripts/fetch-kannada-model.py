"""Restore the exact Kannada model used by the Android and iOS builds."""

import hashlib
import tempfile
from pathlib import Path
from urllib.request import urlopen


REVISION = "55b6f618ade2fc7cf8127f1c6778ea069961fb8c"
SHA256 = "40f8b318a22bb2f1ba943bb7d897369776707b98b746821e914420aa82619813"
DESTINATION = (
    Path(__file__).resolve().parents[1]
    / "modules/kannada-speech/ios/Resources/model.int8.onnx"
)


def verify(path: Path) -> None:
    with path.open("rb") as model:
        if hashlib.file_digest(model, "sha256").hexdigest() != SHA256:
            raise SystemExit(f"Unexpected checksum for {path}. Expected {SHA256}.")


def main() -> None:
    if DESTINATION.exists():
        verify(DESTINATION)
        print(f"Verified {DESTINATION.name}")
        return

    url = (
        "https://huggingface.co/OpenVoiceOS/ai4bharat-indicconformer-kn-onnx"
        f"/resolve/{REVISION}/{DESTINATION.name}"
    )
    print(f"Downloading {DESTINATION.name} (about 131 MiB)", flush=True)
    with tempfile.TemporaryDirectory(dir=DESTINATION.parent) as folder:
        partial = Path(folder) / DESTINATION.name
        with urlopen(url, timeout=60) as response, partial.open("wb") as model:
            while chunk := response.read(1024 * 1024):
                model.write(chunk)
        verify(partial)
        partial.replace(DESTINATION)
    print(f"Verified {DESTINATION.name}")


if __name__ == "__main__":
    main()
