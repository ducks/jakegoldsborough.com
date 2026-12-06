---
title: "Advent of Anything: The Calendar Is Coming From Inside the House"
date: 2026-12-06
description: "I started an advent calendar because I had too many projects. Naturally, the calendar became another project."
taxonomies:
  tags:
    - web
    - oss
    - dev
    - projects
extra:
  series: "I can't believe it's not engineering! 24 days of Jake"
  advent:
    year: 2026
    day: 6
---

I started Advent of Jake because I had accumulated enough projects to write
about one every day for most of December.

While planning the series, I started thinking about how cool it would be to
have an actual advent calendar on my blog. Little numbered doors that open
to reveal the articles as they're published.

And there it was. Another project.

I needed a calendar to showcase all the projects I had accumulated, and
my solution was to accumulate another project.

At least this one came with a deadline.

## Advent of anything

I didn't particularly want to build a calendar specifically for my blog.
There wasn't anything about the idea that required Christmas, December, or
even a calendar in the traditional sense.

An advent calendar is really just a collection of things that become
available over time. The little cardboard doors are an implementation
detail.

So I started building something called
[advent-of-anything](https://github.com/ducks/advent-of-anything), a
collection of web components for building these kinds of experiences.

I wanted the different parts of the calendar to be independent of one
another. How you populate it shouldn't dictate how you arrange it. How you
arrange it shouldn't dictate what it looks like. What it looks like
shouldn't dictate how the doors open.

You might want a traditional Christmas calendar with little hinged doors.
Someone else might want a terminal-themed calendar for Advent of Code.
Someone might want to progressively reveal the tracks on an album.

Same underlying problem. Entirely different presentations.

## What's behind the door?

The interesting part of building this was figuring out which pieces of an
advent calendar were actually related to advent calendars.

There are a few distinct concerns:

- When something becomes available.
- What becomes available.
- Where it appears.
- How it's revealed.
- What the whole thing looks like.

I wanted to keep those concerns separate enough that someone could replace
one without having to replace the others.

Even the door itself is something I wanted to be independently useful.
There's no particularly good reason a little interactive container that
reveals content needs to know what month it is.

The goal was to use native web components and keep the runtime free of
dependencies. Something I could drop into a static website without
introducing an entire frontend ecosystem just to open a door.

I've introduced enough dependencies into my life already.

## We have some in the back

You might have noticed that the first five days of Advent of Jake didn't
actually involve an interactive advent calendar.

It was behind the curtain the whole time. Like when you ask someone at a
department store if they have any more of something and they disappear
into the back.

Except in this case, the person comes back with a small web component
library.

Part of the fun of building reusable software is getting to be its first
user. I have a perfectly good use case, a website I control, and another
eighteen days to see what I like and dislike about the implementation.

I didn't want the calendar to look like something I'd embedded from
another website. I wanted it to look like it belonged here. The same
colors, the same typography, the same little design decisions I've
accumulated while working on this site.

That's also a decent test of whether I've actually separated the
presentation from the functionality. If I have to rewrite the component
to make it look like my own website, I haven't done a particularly good
job of making it reusable.

And now there's an actual
[Advent of Jake calendar](/blog/2026/advent-calendar/).

The calendar has its own page, and the doors open to reveal the articles
as they're published. Zola pulls the article details from their frontmatter,
so adding tomorrow's entry doesn't require maintaining a second list.

The date arriving and me publishing something are separate events. If I
miss a day, that door opens onto a message saying there's nothing there
yet. It doesn't get to rummage through my drafts for something to show you.

## The calendar is coming from inside the house

I find the whole thing amusingly recursive.

I built a project to showcase my projects, and now I'm showcasing the
project that showcases my projects as one of the projects.

I'm not sure this is what people mean when they talk about self-hosting.

But it's fun, and now I have something reusable that other people might
find fun, too.

There are still eighteen doors left.

Hopefully there aren't eighteen more repositories behind them.
