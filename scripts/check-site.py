#!/usr/bin/env python3
"""Check the generated pages most affected by Zola template changes."""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys
from urllib.parse import urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.html = path.read_text(encoding="utf-8")
        self.links = []
        self.meta = {}
        self.text = []
        self.feed(self.html)

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.links.append(dict(attrs))
        elif tag == "meta":
            attrs = dict(attrs)
            self.meta[attrs.get("property") or attrs.get("name")] = attrs.get("content")

    def handle_data(self, data):
        self.text.append(data)


def require(condition, message):
    if not condition:
        raise SystemExit(f"Site check failed: {message}")


def check_social_image(page, path, height, alt=None):
    require((root / path).is_file(), f"missing social image: {path}")
    image = page.meta.get("og:image", "")
    url = urlsplit(image)
    require(url.scheme in ("http", "https") and url.netloc and url.path == "/" + path,
            f"expected an absolute URL for {path}, got {image}")
    require(page.meta.get("twitter:image") == image, f"incorrect Twitter image for {path}")
    require(page.meta.get("og:image:type") == "image/png"
            and page.meta.get("og:image:width") == "1200"
            and page.meta.get("og:image:height") == str(height), f"incorrect image metadata for {path}")
    description = page.meta.get("og:image:alt")
    require(description and description == page.meta.get("twitter:image:alt")
            and (alt is None or description == alt), f"incorrect social image alt text for {path}")


root = Path(sys.argv[1] if len(sys.argv) > 1 else "public")
home = Page(root / "index.html")
blog = Page(root / "blog/index.html")
resume = Page(root / "resume/index.html")
projects = Page(root / "projects/index.html")
post = Page(root / "blog/2025/nixos-daily-driver-2/index.html")
code_post = Page(root / "blog/2025/building-yaks-virtual-currency-part-3/index.html")
require(home.html.count('class="post-item"') == 3, "expected three recent posts")
require('aria-label="Jake Goldsborough"' in home.html and 'id="theme-toggle"' in home.html,
        "missing homepage identity or theme control")
require('fetchpriority="high"' in home.html and 'type="image/webp"' in home.html,
        "missing priority cover illustration")
require(any(link.get("href", "").startswith("/tags/") for link in home.links),
        "recent posts are missing tags")
require(blog.html.count('class="post-item"') >= 100, "blog index is missing posts")
require(not any(link.get("href") == "/about/" for page in (home, resume, Page(root / "contact/index.html"))
                for link in page.links), "obsolete About link")
require(not (root / "about").exists(), "obsolete About route")
require("General Purpose Software Engineer" in ''.join(resume.text), "résumé is missing the expected role heading")
require("replaybook" in ''.join(projects.text), "projects component did not render")
require(any(link.get("href", "").rstrip("/") == "https://replaybook.dev"
            for link in projects.links), "project link rendered as Markdown code")
for asset in ("duck.svg", "images/paper.png", "rss.xml"):
    require((root / asset).is_file(), f"Missing shared asset: {asset}")
for route in ("standards", "outernet", "contact"):
    require((root / route / "index.html").is_file(), f"Missing page: {route}")
lost = Page(root / "404.html")
require("Fig. 404 — Search in progress" in "".join(lost.text), "Missing duck caption")
require("Page not found. I checked under here, too." in "".join(lost.text), "Missing 404 copy")
neural = Page(root / "blog/2026/can-you-prove-you-fixed-a-neural-network/index.html")
for page in (home, blog, resume, lost):
    check_social_image(page, "images/duck-social.png", 630)
headers = json.loads((Path(__file__).resolve().parents[1] / "data/headers.json").read_text())
for header in headers:
    route = header["url"].removeprefix("https://jakegoldsborough.com/").rstrip("/")
    article = Page(root / route / "index.html")
    check_social_image(article, "headers/" + header["light_png"], 964, header["alt"])
    for theme in ("light", "dark"):
        src = "headers/" + header[f"{theme}_svg"]
        require((root / src).is_file(), f"missing {src}")
        require(f'src="/{src}"' in article.html and f'src="/{src}"' in blog.html,
                f"incorrect {theme} diagram for {route}")
require(any(link.get("href") == "#rewrite-it-in-rattle" for link in neural.links)
        and 'id="rewrite-it-in-rattle"' in neural.html, "Missing article contents link")
require('window.print()' in resume.html, "Missing résumé print action")
require('class="post-series"' in post.html, "series navigation did not render")
require('class="helpful-button"' in post.html, "helpful widget did not render")
require('{{#if (eq feature.id "custom_flair")}}' in ''.join(code_post.text), "literal template example changed")
external = [link for link in post.links if link.get("href", "").startswith(("http://", "https://")) and link.get("target") == "_blank"]
require(bool(external), "external Markdown links do not open in a new tab")
require(all({"noopener", "noreferrer"}.issubset(link.get("rel", "").split()) for link in external), "external links are missing rel attributes")
internal = [link for link in post.links if link.get("href", "").startswith("/")]
require(bool(internal) and all(link.get("target") != "_blank" for link in internal), "internal links unexpectedly open in a new tab")

archive = root / "github"
index = Page(archive / "index.html")
linked = {link["href"] for link in index.links if re.fullmatch(r"/github/\d{4}/", link.get("href", ""))}
reports = {f"/github/{p.parent.name}/": p for p in archive.glob("[0-9][0-9][0-9][0-9]/index.html")}
require(reports, "GitHub archive has no annual reports")
require(index.html.count('<svg class="heat"') == len(reports), "Missing GitHub contribution calendars")
require("Public activity only" in index.html, "Expected a public GitHub archive")
require(linked == set(reports), f"GitHub archive links and reports differ: {linked ^ set(reports)}")
for href, report in reports.items():
    year = Page(report)
    require('class="gh-totals"' in year.html and '<svg class="heat"' in year.html,
            f"Annual GitHub report did not render: {href}")
    require(any(link.get("href") == "/github/" for link in year.links),
            f"GitHub report missing archive link: {href}")

print("Site smoke checks passed.")
