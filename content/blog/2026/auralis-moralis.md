---
title: "Auralis Moralis: For My Ears Only"
date: 2026-12-08
description: "On the ethics of listening, owning your music metadata,
  and making observations about a sample size of one."
taxonomies:
  tags:
    - music
    - self-hosting
    - privacy
    - tools
    - philosophy
---

It's that time of year again when everyone gets excited about a company
giving them back some of the data they've been collecting on them all
year.

I'm talking about Spotify Wrapped, of course.

I actually quite like the concept. There's something interesting about
looking back at a year of your life through the music you listened to.
Music has an incredible ability to timestamp memories in a way that a
calendar never could.

What I find less interesting is needing a third party to do it for me.

## The Ethics of Listening

I've been thinking about the distinction between collecting data and
having data collected about you.

Functionally, they're very similar things. Philosophically, they're
quite different.

I don't necessarily want less data about myself to exist. In some
cases, I want considerably more. I just want to be the one collecting
it, storing it, and deciding what to do with it.

Music is a particularly interesting example because the data is both
incredibly mundane and deeply personal. What I listen to, when I listen
to it, how often I return to certain albums, and how my tastes change
over time are all little pieces of an autobiography I'm inadvertently
writing.

I'd quite like to own the manuscript.

## Scrob

For those unfamiliar with scrobbling, it's essentially the act of
recording what music you've listened to. It's been around for decades,
popularized by services like Last.fm.

Naturally, I wrote my own.

[scrob](https://github.com/ducks/scrob) is a self-hosted scrobbling
server written in Rust. It's backed by PostgreSQL and exposes a REST
API for submitting listening events and retrieving statistics.

There's nothing particularly groundbreaking about the architecture.
A song gets played, some metadata gets sent to a server, and a row
gets written to a database.

The interesting part, at least to me, is that it's my database.

I can query it however I want. I can build visualizations that no
product manager would ever prioritize. I can change music players
without necessarily starting over. I can keep collecting this data
for the next twenty years without depending on the continued
existence of a particular music service.

I can even run a completely unnecessary SQL query to figure out
which artist I listen to most frequently on Tuesday mornings.

Who knows why I'd want that information, but it's my information
to waste my time with.

## Listening Without an Audience

There's a slight irony in writing an article about the ownership
of personal listening data while also building a public-facing
page to display some of it.

But that's kind of the point.

Privacy doesn't have to mean secrecy. I'm perfectly happy to share
what music I listen to. I just want sharing to be an active decision
rather than an incidental consequence of listening to music.

## Scrobservations

I'm calling my listening analytics [Scrobservations][scrobservations].

![Scrobservations in dark mode, showing my 2026 listening totals and most-played artist.](/images/2026/scrobservations/overview.png)

Rather than waiting until December to find out what I've been
listening to, I can make observations about my listening habits
throughout the year. I can add new statistics as questions occur
to me, however ridiculous or statistically insignificant they
might be.

![Listening-history cards showing returning artists, one-day obsessions, new regulars, deep dives, and listening streaks.](/images/2026/scrobservations/listening-stories.png)

I've also built a way to generate shareable listening retrospectives.
I get to decide what data I share, when I share it, and with whom.

I'm curious what a year of music looks like when I'm the one deciding
which questions to ask.

As an added bonus, Scrobservations is now packed with more protein.

The rest is for my ears only.

[scrobservations]: https://ui.scrob.jakegoldsborough.com/scrobservations/2247020e190b937b7689abd7b34b00a898b74b347de45660dc50489b6b46c28a
