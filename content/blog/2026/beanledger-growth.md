---
title: "BeanLedger: Mathematically Undefined Growth"
date: 2026-12-13
description: "From zero users to two, with no signs of slowing down.
  Getting my open-source coffee production planner ready for the public."
taxonomies:
  tags:
    - coffee
    - oss
    - svelte
    - infrastructure
    - dev
extra:
  advent:
    year: 2026
    day: 13
  series: "I can't believe it's not engineering! 24 days of Jake"
---

I'm pleased to announce that BeanLedger has experienced mathematically
undefined user growth this year.

We went from zero users to two.

I'd put that on a chart, but I don't think the charting library supports
division by zero.

Back in March, I wrote about
[what happens when your coffee roaster builds the first version](/blog/2026/when-your-coffee-roaster-builds-the-first-version/).

My partner needed software to help plan coffee production for her
roasting business. Rather than asking me to build something, they opened
Claude and built the first version themselves.

They understood the problem considerably better than I did.

I understood how to get the resulting software onto a server without
making it everyone's problem.

The result was [BeanLedger](https://github.com/ducks/beanledger), an
open-source production planner for specialty coffee roasters.

I've been working on it again recently, with the intention of making
it available to other roasters before the new year.

## More than a hill of beans

The original premise was relatively straightforward.

A coffee roaster has a bunch of orders. Those orders represent various
quantities of different coffees, packaged in different ways. There
might be some coffee left over from a previous production run.

How much coffee do we actually need to roast?

That's a surprisingly interesting little problem when you start
accounting for roast loss, batch sizes, blends, packaging, and the
coffee that's already available.

You don't necessarily want to roast another entire batch of something
just because you have an order for another ten-ounce bag.

The original application handled much of that. Since then, the
interesting problems have increasingly been about accommodating the
different ways coffee gets sold.

A subscription, for example, might represent a rotating selection of
coffees rather than a single product. A sample pack might contain
several different coffees that need to be accounted for individually
during production.

BeanLedger now supports those kinds of bundles, including subscription
lineups that change throughout the month.

There are also reusable rules for cleaning up product names from CSV
exports, packaging assignments, and a way to retire products without
losing the historical orders associated with them.

The closer you get to the actual operation of a business, the less
interesting the happy path becomes.

## The other kind of production

There's a funny distinction between writing production planning
software and getting production planning software ready for production.

The latter involves considerably less coffee.

For most of the year, BeanLedger has had the luxury of a very small,
very accessible user base.

If someone has trouble accessing their account, I don't necessarily
need to build an entire account recovery system. I can just walk into
the other room.

That approach doesn't scale particularly well.

Preparing BeanLedger for other businesses has meant spending more
time on things that have absolutely nothing to do with roasting coffee.

Account registration. Email verification. Password recovery. Team
invitations. Permissions. Database migrations.

Each roasting company needs its own data, and each company needs to
be able to manage its own people without involving me.

I want a roaster to be able to sign up, invite their employees, and
start planning production without knowing who I am.

It's a fairly modest ambition for a piece of software and a
surprisingly substantial amount of engineering.

## Brewing with confidence

One of the things I've been paying particular attention to is testing.

BeanLedger is a different kind of project from a lot of the things
I've been writing about this month.

If High Inference gets the lineage of a language model wrong, someone
might have a slightly less informative visit to my fictional
dispensary.

If BeanLedger gets a production calculation wrong, someone might roast
a bunch of coffee they didn't need to roast.

There are physical consequences to the software being wrong.

The project now has unit tests for the calculation and import logic,
alongside browser and API tests backed by an actual PostgreSQL
database.

The November 27 release passed 95 unit tests and 40 browser and API
tests, and releases are gated on automated validation.

The database migration process has also gotten considerably more
attention. Changing the application is one thing. Changing the
structure of a database that contains someone's actual production
history is another.

I'd like to be able to continue improving the software without making
the people using it nervous every time there's a new release.

## Getting out of the house

I find it interesting that BeanLedger started as an example of someone
using AI to solve a problem in their own domain.

It wasn't a software engineer looking for a problem to solve. It was
someone with a problem who suddenly had the means to build some
software.

My role was largely to help turn that software into something that
could live outside the context in which it was created.

That's still what I'm doing, just at a slightly different scale.

The next step is to see whether the things that make BeanLedger useful
to one roasting company also make it useful to another.

I'm sure there are assumptions baked into the software that we haven't
even identified as assumptions yet. Things that seem like obvious
features of coffee production because they're features of the one
coffee production operation we've been working with.

Getting other roasters involved is probably the best way to find
those things.

The code is available under the MIT license
[on GitHub](https://github.com/ducks/beanledger), and I'm hoping to have
the hosted version ready for a wider audience by the new year.

If you happen to roast coffee for a living, I'd love to hear how you
currently plan your production.

In the meantime, we're going to continue enjoying our mathematically
undefined growth.

Imagine what happens when we get a third user.
