---
title: "DateVer: The Little Specification That Could"
description: "A versioning specification I wrote a year ago suddenly
  found itself in a discussion about the future of software versioning."
date: 2026-12-23
taxonomies:
  tags:
    - versioning
    - oss
    - specs
    - ruby
    - ai
extra:
  advent:
    year: 2026
    day: 23
  series:
    - "I can't believe it's not engineering! 24 days of Jake"
---

I was looking through the analytics for some of my websites the other
morning and noticed something strange.

People were visiting [DateVer](https://date-ver.com/).

Quite a few people, actually.

DateVer is a little versioning specification I wrote last year.
Of all the projects I've been talking about this month, it's probably
the one I've spent the least amount of time working on recently.

Up until a few days ago, I hadn't really touched it since November of
last year.

And yet, on December 19th, I had 138 hits coming from a single website.

[mike.daless.io](https://mike.daless.io/).

Well, who's Mike?

## Oh, That Mike

Mike Dalessio is one of the maintainers of
[Nokogiri](https://nokogiri.org/), the XML and HTML parsing library
that anyone who's spent enough time working with Ruby has probably
encountered.

On December 18th, he published an article titled
[Semantic Versioning is Dead](https://mike.daless.io/posts/2026/12/semantic-versioning-is-dead.html).

In it, he discusses his intention to move Nokogiri away from Semantic
Versioning following its upcoming v1.19 security release.

His proposed alternative?

DateVer. Probably.

He linked to my specification.

Well, I'll be damned.

## What the Hell Is DateVer?

DateVer is a specification for using the date of a release as its
version number.

Instead of:

    1.4.2

You might have:

    20261223

Or, depending on the level of granularity you want:

    2026
    2026.12
    2026.12.23

If you release something more than once on the same day, you can
append a sequence number.

    20261223
    20261223.1
    20261223.2

That's essentially it.

I'm certainly not claiming to have invented the concept of using
dates as version numbers. Calendar Versioning has been around
for quite some time, and software projects were putting dates
in their version numbers long before I wrote a specification.

DateVer was my attempt at formalizing a particularly simple
date-based approach, with rules for ordering, granularity,
separators, and additional identifiers.

And, because I enjoy a good bit of dogfooding, the specification
itself is versioned using DateVer.

It also has an accompanying Ruby gem.

## The Trouble With Numbers

I've spent more time than I'd care to admit thinking about whether
a change constitutes a major, minor, or patch release.

Sometimes it's obvious.

Sometimes I've fixed a bug only to realize that somebody was
depending on the bug.

Is that a bug fix or a breaking change?

Does it matter that the previous behavior was never intentional?
Does it matter whether anybody actually depended on it? How would
I even know?

In Semantic Versioning, this distinction matters because the
version number communicates compatibility to the people using
the software.

That's incredibly useful, provided the people maintaining the
software can consistently make that distinction.

A date doesn't require me to make that decision. It tells you
when I released the software.

It doesn't tell you whether it's safe to upgrade.

I find that distinction appealing for some projects.

## The Cost of Being Compatible

What I found particularly interesting about Mike's article was
that his argument for changing versioning schemes was largely
motivated by AI.

His concern is that the economics of maintaining software and
upgrading dependencies are changing.

AI agents may make updating an application less labor-intensive,
while the rate at which security issues are discovered and
reported increases pressure on maintainers to ship fixes quickly.

He describes situations in which improvements to Nokogiri have
been delayed because they would change existing behavior. This
includes parser improvements and newer versions of libxml2
containing security fixes.

The versioning policy has become part of the reason those changes
haven't shipped.

I hadn't really considered DateVer from that perspective when
I originally wrote it.

It's an interesting example of how AI might change things
outside of the actual act of writing software.

Release management, dependency management, compatibility
policies, and the relationship between maintainers and users
are all potentially affected by changes to the cost of
maintaining code.

Of course, having an agent upgrade a dependency doesn't mean
the application still works afterward.

That's the engineering part.

## Where Did the Semantics Go?

The interesting thing about removing compatibility information
from a version number is that the compatibility problem
doesn't go away.

You've just stopped encoding the answer in the number.

Applications still need to know when they're safe to upgrade.
Libraries still need to communicate changes. Developers still
need to understand what they're signing up for when they
introduce a dependency.

I think DateVer makes the most sense when those responsibilities
are handled explicitly elsewhere.

That might mean:

- Detailed changelogs.
- Documented support policies.
- Defined deprecation periods.
- Automated compatibility tests.
- Machine-readable upgrade instructions.
- Better tooling for evaluating dependency upgrades.

I'm particularly interested in that last bit.

Instead of asking an AI agent to update everything and hoping
for the best, could we give it the information and tools necessary
to actually establish whether an upgrade is safe?

Perhaps the release notes could describe not only what changed,
but how to verify that the application consuming the library
has adapted correctly.

I'd rather have evidence that my software still works than
a version number that suggests it probably does.

That doesn't make Semantic Versioning useless. It's still
valuable for projects whose users depend on its compatibility
guarantees.

They're just two different ways of communicating information
about a release.

## DateVer Gets a Date Update

Naturally, seeing all this traffic convinced me to spend a
little more time on DateVer.

I've updated the specification to clarify some of the more
practical aspects of using date-based versions.

In particular, different package ecosystems don't necessarily
agree on what constitutes a valid version number.

RubyGems, Cargo, npm, PyPI, and Go all have their own rules and
expectations.

It turns out that writing down today's date is considerably
easier than getting every package manager to agree on how
to interpret it.

I've also added guidance for libraries that want to express
their compatibility and support policies in terms of time
rather than major version numbers.

The idea is to keep the specification simple while being a
little more explicit about what happens when it encounters
the rest of the software ecosystem.

The latest version of the specification?

20261220\.

## The Strange Afterlife of Side Projects

One thing I've enjoyed about writing this Advent series is
revisiting projects that I haven't thought about in a while.

Some of them are actively being developed. Some of them are
experiments that didn't quite work. Some of them exist
primarily because I thought of a stupid name.

And then there's DateVer.

A little specification I wrote, put on the internet, and
largely went on with my life.

Over a year later, somebody maintaining a library with more
than a billion downloads found it useful enough to reference
in a discussion about the future of software versioning.

I don't know how he found it. I don't know whether Nokogiri
will ultimately adopt it exactly as written.

But I'm pretty fucking happy that somebody found it useful.

That's kind of the whole point of putting this stuff on
the internet in the first place.

You never really know which of the things you build is going
to resonate with somebody else.

Sometimes it's the project you've spent months obsessing over.

Sometimes it's a date.

---

- [DateVer](https://date-ver.com/)
- [Semantic Versioning is Dead](https://mike.daless.io/posts/2026/12/semantic-versioning-is-dead.html)
