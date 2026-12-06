---
title: "Hawk TUI: Flying Too Close to the Sun on Wings Made of Spit"
date: 2026-12-04
description: "I extracted some shared Rust TUI components, gave the crate a stupid name, and got bonked by crates.io."
taxonomies:
  tags:
    - rust
    - tui
    - oss
    - dev
extra:
  advent:
    year: 2026
    day: 4
  series: "I can't believe it's not engineering! 24 days of Jake"
---

You can say some people never grow up. And even if they do, they learn Rust.

I made a crate called `hawk-tui`.

Yes. That joke.

The annoying thing is that it had a perfectly reasonable reason to exist. I
have three terminal media players: shelltrax for music, shellcast for podcasts,
and shellbooks for audiobooks. They'd accumulated three copies of the same
little UI components. Scrollable lists, color parsing, dual-pane layouts.

So I pulled the shared pieces into a library. I even wrote about it in
[the weekly changelog](/blog/2026/weekly-summary-29/). Sensible scope. Small
components. Leave the event loop to the application. Don't try to make an
album, a podcast episode, and an audiobook chapter share a domain model just
because they all appear in a list.

Then I named it `hawk-tui`.

Apparently I can exercise restraint in API design and nowhere else.

crates.io pulled the crate because of the sexual reference in the name.

Fair enough. It was absolutely the reference. I wasn't naming it after a bird
with a particular interest in terminal interfaces.

I could have renamed it. The useful part was the code, and there are plenty of
names for a handful of TUI helpers that don't require explaining a meme to a
package registry.

Instead, while going through my projects and their release workflows, I decided
to retire it. Deleted the GitHub repo. Removed the local checkout. One fewer
project in `~/dev`, which is an unusual direction for that number to move.

There's no install command at the bottom of this post. The repo link in that
old changelog is now part of the historical record of me thinking I was funny.

The shared-widget problem was real. The name was stupid. I enjoyed both parts.

RIP hawk-tui. I will probably learn nothing from this.
