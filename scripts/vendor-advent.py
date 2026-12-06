#!/usr/bin/env python3
"""Vendor exact tracked library bytes; no Node build or CDN required."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys

if len(sys.argv) != 3:
    raise SystemExit("Usage: python3 scripts/vendor-advent.py LIBRARY_REPO COMMIT")
repo, revision = sys.argv[1:]


def git(*args):
    return subprocess.check_output(["git", "-C", repo, *args])


commit = git("rev-parse", "--verify", f"{revision}^{{commit}}").decode().strip()
destination = Path(__file__).resolve().parents[1] / "static/vendor/advent-of-anything"
names = git("ls-tree", "-r", "--name-only", commit, "src", "LICENSE", "VERSION").decode().splitlines()
payload = {name: git("show", f"{commit}:{name}") for name in names}
if not {"src/index.js", "LICENSE", "VERSION"} <= payload.keys():
    raise SystemExit("Revision is missing the expected native-module distribution")
if destination.exists():
    shutil.rmtree(destination)
destination.mkdir(parents=True)
for name, data in payload.items():
    path = destination / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
(destination / "provenance.json").write_text(json.dumps({
    "repository": "https://github.com/ducks/advent-of-anything",
    "revision": commit,
    "version": payload["VERSION"].decode().strip(),
    "sha256": {name: hashlib.sha256(data).hexdigest() for name, data in sorted(payload.items())},
}, indent=2) + "\n")
print(f"Vendored {len(payload)} files at {commit}")
