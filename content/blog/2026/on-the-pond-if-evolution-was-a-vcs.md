---
title: "On the Pond: If Evolution Was a VCS"
date: 2026-12-29
description: "I wanted a forum in my GitHub README. I ended up with a pond full of ducks, a daily census, and a blame command that can tell you where a duck got its wings."
taxonomies:
  tags:
    - rust
    - github
    - experiment
    - oss
---

I wanted to put a forum in my GitHub README.

Somewhere along the way I ended up implementing genetic inheritance in Rust
and writing a `blame` command for a duck.

These two things are related.

![The first day on the pond. A mallard and a scattering of eggs on the water below Mount Hood at sunset.](/images/2026/on-the-pond/day-one.gif)

That's the top of [my GitHub profile](https://github.com/ducks) on day one.
I had 26 followers when the first census ran, so there were 26 eggs and one common
mallard. The renderer draws at most eleven residents at a time, which is
probably for the best given the amount of real estate available to a duck
in a README.

The project is called [On the Pond](https://github.com/ducks/on-the-pond).

## I got pretty far with the forum

I work on infrastructure at Discourse. Apparently I also wanted a forum in
my README.

The idea was that you'd land on my profile, see a list of topics, click one,
read the post, maybe expand another one, and at some point go "wait, how the
fuck is this a README?"

I had a Rust program called Duckboard, a config file, a GitHub Discussions
adapter, a bunch of tests, and a perfectly respectable little forum with a
mallard in the header. The topics were `<details>` elements. You can get a
surprising amount of mileage out of `<details>`.

Then I wanted to leave a comment.

You can of course link to the discussion and leave a comment there. I wanted
to do it *right there*, in the open topic, on the profile. GitHub has some
fairly reasonable objections to letting me run arbitrary code in your
browser when you look at my résumé.

I asked Codex if I could run WASM in a README. I would like some credit for the optimism of that
question.

Somewhere in the process of trying to get a text box onto the page I
realized I didn't particularly care about the text box. I wanted somebody
to visit my profile, do something, leave, and have the next person who
visited see evidence that they'd been there.

There's already a button on the page that does that.

## Follow

GitHub will quite happily give you a list of the people who follow you.
It'll even give you a numeric ID for each of them, which is handy if you
want to change your username without also changing the color of your head.

Once a day a GitHub Actions workflow runs the census. A follower the pond
has never seen before gets an egg. The account ID and the name of the pond's
owner determine the starting genome. On the next simulation day the egg
hatches. At five days old the duck can reproduce.

I had to decide what happens if you unfollow me.

I already built [a website where leaving kills
something](/blog/2026/schrodingers-life-website-dies-when-nobody-is-looking/).
I think I've explored that particular relationship with my readers enough.

Your duck stays. It'll live somewhere between 48 and 83 simulation days,
possibly have children, and eventually turn up in the fossil record.
Follow me again and you get the same duck back in the directory, in
whatever condition it happens to be in when you come back.

This includes dead.

## Who gave you those wings?

There are five bytes in a genome. Plumage, crest, wing, habitat and
longevity. When two ducks reproduce, the offspring gets two bytes from
each parent and one mutation.

Here's an actual family from the
[65-day offline experiment](https://github.com/ducks/on-the-pond/tree/main/examples/pond).
I wanted a few generations to play with and was unwilling to wait until
March to find out if I'd implemented ducks correctly.

```text
                  plumage  crest  wing  habitat  longevity
#027 Mooncap         3a      aa    6d      ba        a5
#057 Reedrunner      33      28    6e      a7        4a
#080 Reedrunner      33      aa    6f      a7        a5
```

Look at the wing.

The mutation starts with the first parent's value and increments it.
Which in this particular family takes you from `6d` to `6e`.

Congratulations. You've invented the other parent.

Here's the loop in [world.rs](https://github.com/ducks/on-the-pond/blob/8753bfc3ddd22be4e51afd254d982c2058692c7f/src/world.rs#L224-L231).

```rust
loop {
    genes[k] = genes[k].wrapping_add(1);
    if genes[k] != self.ducks[a].birth.genes[k]
        && genes[k] != self.ducks[b].birth.genes[k]
    {
        break;
    }
}
```

It has to go around again. The wing is `6f`.

This gives me a nice property when I come back later to figure out who
contributed what. There's exactly one position where the child differs
from *both* parents. That position tells me where to start alternating
between the parents for the other four bytes. Even if both ducks happen
to have the same value for a trait, I know which one passed it down.

And I can keep doing that.

```text
$ on-the-pond --dir examples/pond blame 80
0e7d114c  plumage      33  #045 Reedrunner
9425bca5  crest        aa  #010 Common Mallard
5d51351a  wing         6f  #080 Reedrunner
0e7d114c  habitat      a7  #045 Reedrunner
9ca23cbb  longevity    a5  #027 Mooncap
```

The crest came from a mallard introduced on day five. It made it through
#027 and into an egg laid sixty days after that mallard first showed up.
The wing is this duck's own contribution.

Those short hashes identify births. There are also actual Git commits
involved here, because at some point I said "if evolution was a VCS" and
then wanted to check out a different version of Tuesday.

## What if I hadn't cut that release?

At the end of [the petri post](/blog/2026/petri-conways-game-of-ai-life-in-n8n/)
I wrote that I wanted a GitHub star to introduce a glider into the dish.
I still like that idea. With the pond I got curious about what would
happen if I fed it pretty much everything GitHub would give me.

The first census picked up 117 distinct public events across my account
feed and the feeds of 206 repos. A push puts ripples on the water. Stars
bring out fireflies. A fork makes ducks prefer a mate from another habitat.
Cutting a release gives the population a chance at a second egg that day.

The day's events also go into the seed that picks the
parents. This has a slightly more interesting consequence than the
fireflies.

There's a `make timeline` target in the repo that creates a disposable Git
repo, runs the simulation out to day six and branches it. One branch gets
an extra follower, one gets a release and one gets left alone. The inputs
are synthetic so you can run the same experiment I did.

I was interested in the release. Same code, same population, same six days
of history. On day seven I shipped something in one universe and didn't in
the other.

Here's who laid eggs.

| Day | main | release-day |
| --- | --- | --- |
| 7 | #007 and #002 | #003 and #006, #005 and #001 |
| 8 | #002 and #008 | #000 and #007 |

Day eight is the part I like.

Both branches got exactly the same GitHub activity that day. A push and a
pull request. The code that picks the next pair also takes the revision
of the most recent birth as input. By the time the push showed up, that
was a different duck.

The script prints the path to the repo when it's done. Go there and run

```sh
git diff main release-day -- lake/history.jsonl
```

I think that's my favorite part of this whole thing. I can ask "what would
have happened if I hadn't shipped that release yesterday" and get a diff
of the ducks.

## "Serverless"

Most of the day the pond is a directory in a Git repo.

The whole thing runs in GitHub Actions. Every morning the
[census workflow](https://github.com/ducks/on-the-pond/blob/main/.github/workflows/census.yml)
checks out yesterday's pond and builds the Rust binary. It replays
[`history.jsonl`](https://github.com/ducks/on-the-pond/blob/main/lake/history.jsonl),
gets the latest followers and activity from GitHub, advances the world a
day and draws sixteen frames of a GIF. The workflow commits the day's
work and GitHub throws the machines away.

Tomorrow I get a brand new computer and all the same ducks.

## Meanwhile, back in the README

The part of all this that runs in your browser is a GIF. My profile has
one line of Markdown pointing at it. The water moves considerably more
often than the ducks age.

Later that morning a [second workflow](https://github.com/ducks/ducks/blob/main/.github/workflows/pond-directory.yml)
updates the little **Find your duck** section underneath the picture. Open
it and find your GitHub username. You can see your duck's genome, where
it lives and, eventually, who its children are. The directory is public,
including the Git history, so your name and specimen number will still
be in earlier commits if you unfollow me.

I did finally get to use all those `<details>` elements.

---

[Visit the pond](https://github.com/ducks) ·
[Source](https://github.com/ducks/on-the-pond)
