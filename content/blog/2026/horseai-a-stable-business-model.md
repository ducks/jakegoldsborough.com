---
title: "HorseAI: A stable business model"
date: 2026-12-05
description: "A stupid joke about a horse getting seconds at dinner became an AI company with a foundational model, a research division, and no actual AI."
taxonomies:
  tags:
    - ai
    - projects
    - web
extra:
  series: "I can't believe it's not engineering! 24 days of Jake"
  advent:
    year: 2026
    day: 5
---

I made a stupid joke about a horse having seconds at dinner.

It was a real hay day.

That should probably have been the end of it. Instead, I worked backwards from
the joke, adding horse puns and silly observations until I had an AI company.

Well, a website for one. [HorseAI](https://horseai.dev).

HORSE became a backronym for **Hopefully Our Resources Stretch Enough**. I had
the horse first and worked backwards to something that sounded like an AI
startup's financial situation.

For once, I actually put the horse before the cart. The cart turned out to be
a fake AI startup, but at least I got the order right.

The business model is stable.

## Working backwards from dinner

Once I had HorseAI, the rest of the company started filling itself in. Hayday
became the productivity product. "Make hay while the server's on." An ambitious
plan to turn your backlog into a manageable haystack. Its current status is
"Still in the field."

The research division is called Higher Pasture. The flagship is a large
language mare, trained on the entire open pasture, which occasionally
hallucinates a sugar cube.

There is free range reasoning. There are no neigh-sayers. The call to action
is "Saddle up," followed by "No credit card. Bring carrots."

## Meet the foundational model

PricklyPete is a grinning horse in a cowboy hat. One horsepower. Many opinions.

<figure style="text-align: center;">
  <img src="/images/2026/horseai/pricklypete.png" alt="PricklyPete, a grinning horse wearing a cowboy hat, in a woodcut-style illustration." loading="lazy" style="max-width: 640px; width: 100%; margin-inline: auto; background: #f5ecd8; padding: 20px;">
  <figcaption>The foundational model. The hat is part of the architecture.</figcaption>
</figure>

I gave the site a Western poster look: big decorative lettering, warm paper
colors, rust-red buttons, and a horse large enough to take up most of the hero.
The illustration was generated with an image tool using a prompt for a goofy
horse in a woodcut style. The font is Rye, served from the site itself.

The page has the usual startup furniture. A flagship product. A productivity
tool that isn't ready. A research department. A demo. An investment thesis.

That last one is "Yay or neigh?" You can vote. If you pick yay, your imaginary
equity is in the mail.

There is also dark mode, because apparently I had reached the point where the
fake horse company needed theme preferences. The horse got a warmer brown
treatment for the dark background. The choice is saved in your browser.

## One horsepower, several conditionals

You can ask PricklyPete questions. You should not expect much from the answers.

Ask about funding or runway and it replies:

> About six furlongs. Hopefully Our Resources Stretch Enough.

Ask whether it can write code:

> Sure. My preferred stack is a haystack. Everything ships on the mane branch.

The demo is a small JavaScript function that lowercases your question, checks
for a few words, and selects a response. There is no model behind it. No
inference API, no account, no conversation sent to a server. The page says it's
a scripted demo, and the questions stay in the browser.

The research button opens an HTML dialog. The voting buttons change a little
text. That's the product.

The [source](https://github.com/ducks/horseai.dev) is plain HTML, CSS, JavaScript,
and assets in a `dist/` directory. GitHub Pages serves it without a build step
or package install. I added GoatCounter for page-view analytics later, so I can
find out whether anyone is visiting the horse company.

There is something satisfying about a project whose deployment pipeline has
less going on than its fictional research department.

## A reasonable use of a domain name

I've written before about [building things because the idea is fun](/blog/2026/software-doesnt-have-to-justify-itself/).
HorseAI is a fairly direct example.

There wasn't a problem I needed to solve or a product I had been meaning to
launch. I had a joke about dinner, and then enough related jokes to fill a
page. Giving them a company name, a horse, and a working website made the whole
thing more fun to follow through on.

Now it has a domain name and dark mode. This is what happens when nobody takes
the keyboard away.

[Saddle up](https://horseai.dev). Bring carrots.
