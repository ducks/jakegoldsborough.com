---
title: "2026 - A Review"
date: 2026-12-31
description: "I spent a good chunk of 2026 writing about what AI was going to do to my job. In the meantime my coffee roaster wrote the software."
taxonomies:
  tags:
    - ai
    - agents
    - changelog
---

# 2026 Yearly Recap

## Unsupervised Curiosity

"What a time to be alive."

Probably my most used phrase this year.

I have a feeling 2026 is going to be the last year the world looks
anything like this.

Which is a fairly safe prediction to make on December 31st.

I spent a good chunk of the year writing about what AI was going to
do to software engineering. I think I could have saved myself a lot
of typing by paying a little more attention to what was going on
with the coffee.

In January I [let Claude pick the project](/blog/2026/letting-ai-pick-the-project/).
It built a little Rust CLI called `why` to help figure out why someone
made a particular decision in a codebase.

I reread that post. Apparently my contribution was scope management.

Anyway, here's how the rest of the year went.

---

## Open Source and Engineering

In April I started [rewriting Claude Code in Rust](/blog/2026/rewriting-claude-code-in-rust-with-claude/)
with Claude. Three days later I described most of the remaining work
as "polish."

By [August](/blog/2026/rewriting-claude-code-in-rust-part-4/),
[claux](https://github.com/ducks/claux) had grown from about 4,000
lines of Rust to over 21,000. Some of that was figuring out what to
do if you changed your mind while the agent was working.

I do that a lot.

In June I built [Replaybook](https://github.com/ducks/replaybook) so
you could practice fixing broken infrastructure. I managed to make
three of the first seven incidents particularly difficult by putting
your shell inside the container that kept restarting.

Then I gave claux a turn. One of its [first repairs](/blog/2026/evaluating-infrastructure-agents-in-running-systems/)
worked right up until I restarted the service.

---

## Coffee

My partner needed software to plan how much coffee to roast. By the
time I got involved [they'd written about 2,000 lines of React](/blog/2026/when-your-coffee-roaster-builds-the-first-version/)
with Claude.

It already handled CSV imports, roast loss and which day's leftover
coffee you were looking at.

I added database migrations.

Think about how much of my job happens somewhere between "I have
an idea for an app" and "I wrote an app and need some help getting
it on the internet."

By December [BeanLedger](https://github.com/ducks/beanledger) had
[two users](/blog/2026/beanledger-growth/).

My first project at [General Purpose Design](https://generalpurpose.design/)
was packaging for [a fictional coffee roaster](https://generalpurpose.design/projects/mainline-coffee/)
that looks like a passenger railway in 1976.

I've wanted to be a designer for years. I usually got as far as
[opening the design software](/blog/2026/never-knew-how-to-move-pixels/).

In that conversation I'm the coffee roaster.

---

## Writing, Blogging, and Metrics

In [May](/blog/2026/blog-stats-six-numbers/) I went digging through
GoatCounter. The most traffic any one post had ever gotten in a day
was 33 visits. I even figured out what people came here to read.

> None of them are essays. None of them are opinions.

In September I wrote an opinionated essay about
[which parts of software engineering I'd be happy to see go](/blog/2026/goodbye-to-the-hard-parts-that-never-mattered/).

It got [3,229 visits in one day](/blog/2026/where-a-blog-post-goes/).

[Someone at n8n](/blog/2026/weekly-summary-29/) found my post about
running Conway's Game of Life in n8n and shared it internally. I'd
stopped time at generation 792 waiting for somebody to be born.

Everybody was dead.

---

## Highlights

As of the morning of December 31st, I'd published 115 posts this year.
Here's what got the most visits according to GoatCounter.

| Post | Visits |
| --- | ---: |
| [Goodbye to the Hard Parts That Never Mattered](/blog/2026/goodbye-to-the-hard-parts-that-never-mattered/) | 5,008 |
| [Running Claude Code on NixOS](/blog/2026/running-claude-code-on-nixos/) | 755 |
| [Rewriting Claude Code in Rust, With Claude](/blog/2026/rewriting-claude-code-in-rust-with-claude/) | 587 |
| [The Unholy Trinity: Nix Shells, SSH Config, and Claude Code](/blog/2026/nix-shells-ssh-claude-code/) | 311 |
| [Inside Claude Code's Team Memory Sync Engine](/blog/2026/inside-claude-codes-team-memory-sync/) | 216 |

Four of them have "Claude Code" in the title. The essay got more
visits in one day than those four got all year combined.

I also feel obligated to point out that thirteen days after publishing
the second most popular post on my blog this year I had to write
[another one explaining why it didn't work anymore](/blog/2026/patchelf-broke-claude-code/).

### The biggest surprise of the year

On December 19th I got [138 hits](/blog/2026/datever-the-little-specification-that-could/)
on [DateVer](https://date-ver.com/) from a single blog post.

I wrote the spec last year and had pretty much left it alone since
then. So who the hell was sending people to it?

Mike Dalessio, one of the maintainers of Nokogiri.

He'd written [Semantic Versioning is Dead](https://mike.daless.io/posts/2026/12/semantic-versioning-is-dead.html)
and in the middle of explaining how he was going to version Nokogiri
going forward he linked to my little spec.

The version number he picked as an example?

`v2026.12.31`

That's today.

---

## Travel and Work

I took the train from Madrid to Seville, walked an hour to a coffee
shop that had run out of filter coffee and bought a couple of
[ceramic tiles in Triana](/blog/2026/europe-2026-part-one-madrid-to-seville/)
to carry around Europe for two weeks.

At the Discourse meetup I gave a lightning talk on NixOS, then came
back for [273](/blog/2026/europe-2026-part-two-seville-to-prague/),
my take on John Cage's 4'33". The slides advanced automatically.
I stood there for 273 seconds without saying a word.

Earlier in the year I'd spent some time figuring out why my screen
wouldn't go to sleep when I paused [my music player](https://github.com/ducks/shelltrax/commit/bb49d1d689bf047ab0302c829e063879600e11c6).

Turns out I'd implemented pause by continuously playing silence.

I'd spent a week in Prague last year. This year I started
[learning Czech](/blog/2026/lemma-a-language-course-compiler/). After
two weeks in Spain, getting back to Prague felt like coming home.
I had a burger at the hotel and called it a night.

---

## Creative Work Beyond Code

I like Angine de Poitrine enough that I did all three of these things.

- Tufted [a pair of dice](https://gnarlyvoid.com/voids/loaded-2-tufted-die/).
- Used Vol. 1 to see if I could [turn an album into a workout](/blog/2026/gym-jams-turn-an-album-into-a-workout/).
- Built [a live music archive](/blog/2026/archive-de-poitrine/) with
  176 shows and 214 recordings at launch.

I also made a [28-inch bowl of tufted ramen](https://gnarlyvoid.com/writing/28-inch-tufted-ramen/).

I had some help from AI figuring out the dimensions of the ingredients.
A foot seemed reasonable for a piece of nori right up until I cut it
off the frame and held it in my hand.

At which point I could have made a smaller piece of nori.

I made bigger eggs.

---

## The Shape of Things Going Forward

[Last year](/blog/2025/yearly-summary/) I wrote about building tools
I'd actually use. I still do that. In November I built a command line
client to pay my phone bill.

I [paid the bill in Firefox](/blog/2026/i-just-wanted-a-cli/).

I wrote in [Engineering²](/blog/2026/engineering-squared/) that
I wanted to shorten the distance between having an idea and having a
reliable implementation of it. Having an idea and finding out it's a
shitty idea has gotten considerably cheaper too. I think I've gotten
at least as much mileage out of that one.

In January I was the guy keeping Claude from getting carried away
with a tool for digging through Git history. Left to my own devices
I wrote [a `blame` command for a duck](/blog/2026/on-the-pond-if-evolution-was-a-vcs/).

But say I decide tomorrow that I've had enough of AI. I can go
back to writing every line of code by hand if I want to.

How the hell do I go about making my partner forget they can write
software?

That's what I mean about this being the last year. I think we're
still figuring out how many people just had their own version of
that experience. And we've spent an awful lot of time asking
software engineers what we think the future of software looks like.

We should probably ask a few coffee roasters.

The [sausage](/blog/2026/grind-meat-make-sausage/) isn't going back
in the tube.

I still don't know how we expect somebody to get their first job
as a software engineer if we give all the work we'd have hired them
to do to an agent. Some of the stuff I'm pretty happy to never have
to do again is how I learned to do my job in the first place.

When I come back and read this in five years I'd really like to
know how we answered that one.

---

## So, was it worth it?

2026 was the most productive year I've ever had. I wrote more code
and released more software than I ever have in a single year.

Was it all good? Was it all even worth the time I spent on it?

For some (most?) of those projects the answer to both questions is
undoubtedly no.

But did I have fun? Did I learn anything? Did I come out the other
side of all this actually using most of the software I wrote?

Unequivocally, yes.

And that's enough for me.
