"""Import the public --raw archive without publishing the standalone slides."""
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
index = (source / "index.html").read_text()
years = sorted(set(re.findall(r'href="(\d{4})/index.html"', index)))
if not years or "<script" in index or "Public activity only" not in index:
    raise SystemExit("Expected a public --raw archive")

reports = {}
for year in years:
    html = (source / year / "index.html").read_text()
    report = json.loads(html.split('id="archive-year">')[1].split("</script>")[0])
    data = report["summary"]
    if (data["login"] != "ducks" or str(data["year"]) != year
            or not data["public_only"] or report["account"]["show_private"]):
        raise SystemExit(f"Unexpected account or visibility for {year}")
    # Use the generator's accessible contribution calendar in both layouts.
    fallback = html.split("<noscript>")[1].split("</noscript>")[0]
    data["heat"] = re.search(r'<svg class="heat".*?</svg>', fallback, re.S)[0]
    del data["days"]
    data["total_label"] = f'{data["total"]:,}'
    data["commits_label"] = f'{data["commits"]:,}'
    data["month_peak"] = max(data["months"]) or 1
    data["hour_peak"] = max(data["hours"]) or 1
    data["weekday_peak"] = max(data["weekdays"]) or 1
    reports[year] = data

for folder in ["data/github", "content/github"]:
    (root / folder).mkdir(exist_ok=True)
(root / "data/github.html").write_text(index)
for i, year in enumerate(years):
    data = reports[year]
    data["previous"] = years[i - 1] if i else None
    data["next"] = years[i + 1] if i + 1 < len(years) else None
    (root / f"data/github/{year}.json").write_text(json.dumps(data, indent=2) + "\n")
    (root / f"content/github/{year}.md").write_text(f'''+++
title = "{year} on GitHub"
description = "My public GitHub activity in {year}, including contributions, repositories and pull requests."
template = "github-year.html"
+++
''')
print(f"Imported {len(years)} reports from {years[0]} to {years[-1]}")
