#!/usr/bin/env python3
"""Build privacy/regression fixtures in a temporary copy; never change content."""
from datetime import date
import hashlib
from html.parser import HTMLParser
import json
import re
from html import unescape
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise SystemExit(message)


class CalendarHTML(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.doors = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == "advent-door":
            self.doors.append(dict(attrs))


vendor = ROOT / "static/vendor/advent-of-anything"
manifest = json.loads((vendor / "provenance.json").read_text())
for name, digest in manifest["sha256"].items():
    require(hashlib.sha256((vendor / name).read_bytes()).hexdigest() == digest,
            f"Vendored file differs from pinned revision: {name}")

with tempfile.TemporaryDirectory(prefix="advent-build-") as temp:
    site = Path(temp)
    shutil.copy(ROOT / "config.toml", site)
    for name in ["content", "templates", "static", "data"]:
        shutil.copytree(ROOT / name, site / name)

    def build(expected=None):
        result = subprocess.run(["zola", "build"], cwd=site, capture_output=True, text=True)
        output = result.stdout + result.stderr
        if expected:
            require(result.returncode != 0 and expected in output, output)
        else:
            require(result.returncode == 0, output)

    build()
    output = site / "public"
    html = (output / "blog/2026/advent-calendar/index.html").read_text()
    doors = CalendarHTML(html).doors
    require([int(d["day"]) for d in doors] == list(range(1, 25)), "Expected exactly 24 distinct doors")
    count = sum(d["data-published"] == "true" for d in doors)
    require(f"{count} / 24 published" in html, "Publication count mismatch")
    require("doubao" not in html.lower() and "jumping-the-computer-shark" not in html, "Unrelated December post included")
    require("Airports V2" in (output / "blog/2026/shadow-tower-part-one/index.html").read_text(), "Independent series lost")
    require("advent-calendar" in (output / "blog/2026/index.html").read_text(), "Year archive lacks calendar link")

    advent_series = "I can't believe it's not engineering! 24 days of Jake series"
    for slug in ["advent-of-jake", "shadow-tower-part-one", "engineering-squared",
                 "rip-hawk-tui", "horseai-a-stable-business-model", "advent-of-anything",
                 "joy-of-building"]:
        article = (output / f"blog/2026/{slug}/index.html").read_text()
        sections = {unescape(label): body for label, body in re.findall(
            r'<aside class="post-series" aria-label="([^"]+)">(.*?)</aside>', article, re.S)}
        require(advent_series in sections, f"Missing Advent series: {slug}")
        require(len(re.findall(r'<li(?:\s|>)', sections[advent_series])) == count,
                f"Incomplete Advent series: {slug}")
        require('<details>' in sections[advent_series] and '<summary>' in sections[advent_series],
                f"Series is not collapsible: {slug}")
        require('post-series-description' not in sections[advent_series],
                f"Series should show titles only: {slug}")
        require(sections[advent_series].count('aria-current="page"') == 1,
                f"Current Advent article not highlighted: {slug}")
        require('class="advent-navigation"' in article and 'class="button"' in article,
                f"Missing calendar action button: {slug}")
        if slug == "shadow-tower-part-one":
            require("Airports V2 series" in sections and len(sections) == 2,
                    "Multiple series membership lost")

    fixture = site / "content/blog/2026/advent-fixture.md"

    def post(day, draft=False, published="2026-12-01"):
        fixture.write_text(f'''---
title: PRIVATE_ADVENT_SENTINEL
description: PRIVATE_ADVENT_SENTINEL description
date: {published}
draft: {str(draft).lower()}
extra:
  advent:
    year: 2026
    day: {day}
---
PRIVATE_ADVENT_SENTINEL body
''')

    post(1, draft=True)
    build()
    require(not any(b"PRIVATE_ADVENT_SENTINEL" in p.read_bytes()
                    for p in output.rglob("*") if p.is_file()), "Draft leaked into public assets")
    post(1)
    build("Duplicate published Advent day")
    post(25)
    build("Advent metadata requires")
    post('"six"')
    build("Advent metadata requires")
    # Replace the finale only in the temporary site so day 24 stays unique.
    (site / "content/blog/2026/joy-of-building.md").unlink()
    post(24, published=f"{date.today().year + 1}-12-24")
    build()
    calendar = (output / "blog/2026/advent-calendar/index.html").read_text()
    require("<h2>PRIVATE_ADVENT_SENTINEL</h2>" in calendar,
            "Future-dated, untagged Advent article missing from calendar")

print("Advent checks passed: vendor integrity, 24 doors, progress, independent series, draft privacy, duplicates, invalid days and future publication.")
