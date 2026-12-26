# jakegoldsborough.com

The site is built with Zola. The development shell pins a Nixpkgs revision
providing Zola 0.23.6, independent of your installed channel. Run:

```sh
nix-shell
zola --version
zola serve
# Or build the site:
zola build
python3 scripts/check-site.py
```

The first shell invocation may need to fetch the pinned Nixpkgs source and
packages. It requires a working Nix installation and, for a daemon-based
installation, access to the Nix daemon socket.

The shell checks the Zola version; GitHub Pages uses the same release. Zola
0.23 uses Tera 2 components for the résumé, projects, and post widgets. Blog
content skips Tera processing so literal template examples in posts remain
intact. If a future post needs a component, adjust `skip_content_templating`
and escape its literal template examples.

## Advent of Jake

The 2026 calendar lives at `/blog/2026/advent-calendar/`. Assign a published
post to a door using `extra.advent.year: 2026` and `extra.advent.day: 1` through
`24` in its YAML frontmatter. This metadata is independent of `extra.series`.
Keep future articles as drafts until publication; the calendar does not expose
draft content and rejects duplicate days or future published entries.

Run `python3 scripts/check-advent.py` after changes. It builds temporary fixtures
and checks all 24 doors, draft privacy, validation, and the vendored component
hashes. The self-hosted Advent of Anything source, license, and pinned provenance
are under `static/vendor/advent-of-anything/`; the site theme is in
`static/css/advent.css`.

## Series and action buttons

`extra.series` accepts either a single name or a YAML list of names. Each series
renders a stacked, collapsed-by-default section with a compact title-only list
and the current article highlighted. Advent entries
use both their day metadata and Advent series membership; an article can retain
another project series too.

Use `<a class="button" href="…">` for prominent navigation and
`<button class="button" type="button">` for actions. The shared styling lives in
`static/css/buttons.css` and includes hover, keyboard focus and disabled-button
states. Keep topic links inside `.tags`; calendar navigation uses its own
`.advent-navigation` layout and the shared button class.

## GitHub archive

The sibling `github-yearly-summary` checkout generates the entire
`static/github/` tree. Zola copies it unchanged. From the site root, run
the following with the public GitHub account to refresh the current year
and add missing years.

```sh
cargo run --locked --manifest-path ../github-yearly-summary/Cargo.toml -- \
  --all --update --no-open --config github-archive.toml -o static/github
zola build
python3 scripts/check-site.py
```

For offline layout changes, replace `--all --update` with `--index-only`.
Review the generated files before committing. Each annual page carries
the summary used to rebuild the index.
