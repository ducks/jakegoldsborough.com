"""Install the three web fonts from a local kit or private build secrets."""
from base64 import b64decode
from pathlib import Path
import os
import sys
import zipfile

destination = Path(__file__).resolve().parents[1] / "static/fonts"
faces = ("vault-alarm", "atkinson-hyperlegible", "berkeley-mono")


def install(face, data):
    if not data.startswith(b"wOF2") or int.from_bytes(data[8:12], "big") != len(data):
        raise ValueError(f"Missing or invalid WOFF2 file for {face}")
    (destination / f"{face}-regular.woff2").write_bytes(data)


destination.mkdir(exist_ok=True)
if sys.argv[1:] == ["--from-env"]:
    for face in faces:
        key = face.upper().replace("-", "_") + "_WOFF2"
        install(face, b64decode(os.environ[key], validate=True))
else:
    with zipfile.ZipFile(sys.argv[1]) as archive:
        source = ("Jake-Gruvbox/reference" if "Jake-Gruvbox/reference/index.html" in archive.namelist()
                  else "General-Purpose-Manual/site/fonts")
        for face in faces:
            install(face, archive.read(f"{source}/{face}-regular.woff2"))
(destination / "installed.txt").write_text("Manual web fonts installed\n")
