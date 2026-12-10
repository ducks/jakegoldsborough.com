---
title: "Cattle Code"
date: 2026-12-10
description: "We made servers disposable by getting better at describing
  them. As AI makes code cheaper to produce, maybe it's time to do the
  same thing with software."
taxonomies:
  tags:
    - ai
    - dev
    - infrastructure
    - craft
extra:
  advent:
    year: 2026
    day: 10
  series: "I can't believe it's not engineering! 24 days of Jake"
---

Around 2014 the operations world had a saying. Servers should be cattle, not
pets. Everyone remembers the story behind it, because everyone had the same
one. Somebody's production machine was named gandalf. It had a hand-edited
config from 2009, a cron job nobody understood, and a local disk that only one
person on the team was allowed to touch. When gandalf died, the outage lasted
two days, because gandalf was not a server. Gandalf was a relationship.

Cattle was the correction. Reproduce, do not repair. Immutable images, config
in version control, machines wiped and replaced without ceremony. Many of you
were doing ops when this idea was new. The point was never that machines
stopped mattering. The point was that the knowledge moved somewhere safer than
the machine.

If a node burned down, you lost a box. You did not lose the description of
the box, or necessarily the reason it was configured that way. Those things
could live in a manifest, a commit, a ticket, or a postmortem.

Twelve years later, the same energy is showing up pointed at code. Rewrite it
in Rust. Throw away the module and regenerate it. The PR is cheap, close it
and prompt a new one. There is a whole genre of articles now, "disposable code
is here to stay" and friends, explaining that when production gets cheap,
artifacts stop being precious. I mostly agree with them, which is what makes
the next part annoying.

The economics transfer. The safety property does not.

## The box was never where the knowing lived

Cattle worked because ops had already done the boring work of extracting
knowledge from the machine into systems humans could inspect. Puppet manifests.
Git history. Runbooks. The machine became genuinely disposable because we had
somewhere else to keep the things that mattered.

A codebase is a different situation. The implementation is one layer of
knowledge, and the other layers don't necessarily exist in any useful form.

Why the retry budget is three and not ten. Why that branch exists for exactly
one customer. Why the obvious refactor was tried in 2022 and retreated from.
Some of that lives in comments. Much of it lives in a Discourse topic or chat
message from three years ago, or in the head of the person who wrote it, or,
if we are being honest, nowhere at all.

It survived as behavior, scar tissue with no chart.

When you replace a properly managed server, you have a description of what
the replacement should be. When you replace a module wholesale, you often
have little more than the module you're replacing.

We're asking the thing we're throwing away to explain what we should keep.

And to be clear, because this is where people misread the argument: rebuild.

The gnarled module really should be thrown away. Accreted code is full of
half-migrated abstractions and conditions that were wrong the day they were
written, and cheap generation finally lets us act on that instead of
apologizing to old code out of sunk cost.

The rewrite is one of the things worth being excited about in this era of
software development. I just don't think we've done the equivalent of the
work that made cattle possible in the first place.

We've gotten very good at replacing the box. We haven't gotten particularly
good at describing it.

## This fence had a farmer

Adam Greenough wrote a good piece this summer called [This Fence Has No
Farmer](https://adamgreenough.net/blog/this-fence-has-no-farmer/), the
Chesterton's-fence worry updated for agents: the code has a strange constraint
nobody can explain, so nobody dares delete it, and the superstition accretes.
The agent walks up to a fence with no farmer and does what agents do.

The rewrite era has the inverse failure.

There was a farmer. He built the fence in March after the cattle got into
the road, and he told three people in chat about it, and then he left the
company. The code with the fence in it gets regenerated from a description of
the behavior, and the description was written from the tests, and the tests
never covered the cattle.

So the new code is clean, consistent, and fenceless. Two sprints later the
incident comes back, and the team treats it as a mysterious new bug, because
nothing in the current system says it is an old one.

Maybe the fence had rotted and deserved to come down in 2023. Half of them
had, and a rewrite is the best chance a codebase gets to separate the fences
with farmers from the fences that were just debris. The failure is not the
rebuild. The failure is the rebuild that never knew there was an archaeology
to do.

Here is the shape this takes in a file:

```ruby
return if user.silenced? && !current_user.staff?
```

The rewrite preserves the line. The tests cover it, and the agent faithfully
reproduces it. What it does not preserve is the comment that used to sit
above it:

```ruby
# Staff must retain visibility of silenced users for audit tooling.
# See the 2021 incident where moderation review broke for exactly
# this check. Do not "simplify" this condition.
```

That comment was doing some important work. It was the reason, the boundary,
and the warning label. Delete the reason and the next cleanup pass, human or
machine, looks at that `!current_user.staff?` and sees an accident waiting to
be tidied.

The behavior survives one rewrite and dies on the next one.

I have watched my own agents make exactly this move. Asked to clean up a
file, they flatten a defensive check with twenty months of history behind it,
and the diff reads like the code wanted to be cleaner.

The code does not want anything. The code does not remember anything.

My initial reaction to this was that we should be writing more comments.
Not comments that explain what the code does, but comments that explain why
it does it.

I still think that's useful advice.

But if I'm going to follow the cattle analogy all the way through, keeping
the important knowledge in a comment attached to disposable code feels a
little like putting the Puppet manifest back on gandalf.

## Code as configuration

I run NixOS because I like being able to describe the machine I want rather
than maintain a record of everything I've done to the machine I have.

The individual machine is considerably less interesting to me than the
configuration that describes it.

If I decide tomorrow that I want to replace my laptop, I don't need to
reconstruct every decision I've made about my development environment over
the last few years. A substantial portion of those decisions already exists
in a form I can apply to another machine.

I've even been working on [nixify](/blog/2026/nixify-manjaro-to-nixos-part-one/),
a tool that attempts to extract some of that information from an existing
Linux installation.

It's an interesting exercise because the current state of a machine doesn't
necessarily tell you what the machine was intended to do.

Having a package installed doesn't mean I want it installed. Having a
service running doesn't mean I want it running. Some things are deliberate
decisions, some are consequences of other decisions, and some are remnants
of decisions I would no longer make.

That sounds an awful lot like a codebase.

What I'm interested in is applying a similar philosophy to software
development itself.

What if the primary artifact we maintained was a description of the software
we wanted, and the implementation was something we generated from it?

Not just a README describing the application. Not a prompt asking an agent
to build a thing. Something that captures the behavior, constraints,
architectural decisions, and accumulated knowledge of the system in a form
that can survive changes to its implementation.

Consider the earlier Ruby example. There is nothing particularly Ruby
specific about the reason that conditional exists.

We could describe it independently:

```yaml
rule: silenced-user-visibility

behavior:
  - Silenced users are hidden from non-staff viewers.
  - Staff retain visibility for moderation and auditing.

rationale:
  - Moderation review requires access to silenced users.
  - Removing staff visibility caused an incident in 2021.
```

Accompany that with executable tests that verify the behavior.

Now I have something that can survive a refactor, a framework migration, or
a rewrite in another language. The conditional can disappear entirely as
long as the behavior and the reason for it remain.

I'm not suggesting we solve software engineering by putting everything in
YAML. We've done enough damage with YAML already.

The format is considerably less interesting than the separation.

I want to be able to change how a system works without accidentally changing
what the system is supposed to do.

## What are we actually maintaining?

In [Goodbye to the Hard Parts That Never
Mattered](/blog/2026/goodbye-to-the-hard-parts-that-never-mattered/) I argued
that the work moved: less typing every line, more direction, judgment, and
verification.

I still believe that. What I did not say clearly enough, and what the cattle
framing forces out into the open, is that judgment runs on context, and
context is now an expensive input in the system.

If I can generate a new implementation of a module in a few minutes, the
interesting engineering problem becomes figuring out what information that
generation requires.

What are the invariants? What are the constraints? What decisions have
already been made? What decisions are we comfortable revisiting? How do we
know the new implementation is acceptable?

These are things we already do in various forms. Specifications, tests,
architecture decision records, contracts, documentation, comments.

None of those are particularly new ideas.

What's changing is the economics of maintaining them relative to the
economics of maintaining the implementation.

Writing a comprehensive description of a system used to feel like doing
some of the work twice. You still had to sit down and write the software
afterward.

Increasingly, that description can participate directly in the production
of the software.

That changes its value considerably.

A regression test isn't just a way of checking whether the current
implementation works. It's a piece of the description that the next
implementation has to satisfy.

An architectural decision record isn't just documentation for the person
maintaining the current code. It's an input into the decisions made while
generating its replacement.

The comment explaining the weird conditional isn't just there to discourage
someone from deleting it. It's a piece of institutional knowledge that
probably deserves to outlive the conditional.

The more replaceable the implementation becomes, the more valuable these
other artifacts become.

## A specification is not a build system

There is an important distinction between this idea and something like Nix.

Given sufficiently controlled inputs, a Nix build can provide reproducibility
guarantees that asking a language model to generate an application does not.

I can hand the same specification to the same model twice and get two
different implementations. Both might pass the tests. One might have a
security vulnerability, or use considerably more memory, or fall over under
a load the other handles comfortably.

The fact that both implementations satisfy the behavior I thought to
describe doesn't mean they satisfy everything I actually care about.

And some of those things are much harder to describe than a business rule.

Performance characteristics. Operational behavior. Security boundaries.
Compatibility with existing data. The way failures propagate through a
system.

A rewrite can preserve every documented requirement and still be a worse
piece of software.

That's why I don't think the answer is to start deleting our source
directories and keeping a prompt in their place.

We have to get better at specifying software and considerably better at
verifying it.

Maybe the goal isn't even reproducibility in the sense of generating
identical source code. Maybe it's reproducibility in the sense of generating
an implementation that satisfies the same meaningful guarantees.

I don't know how far we can take that idea yet.

But I think it's a much more interesting engineering problem than figuring
out how to preserve every line of code we've ever written.

## Decide what your pets are

When we started treating servers like cattle, we didn't stop maintaining
things. We changed what we maintained.

The configuration became something we cared about more than the individual
machine. The machine became an expression of that configuration.

I wonder whether we're approaching a similar transition in software
development.

I don't particularly care whether a retry mechanism is implemented with a
loop, recursion, or some abstraction that didn't exist when I originally
wrote it.

I do care that it stops after three attempts, that it doesn't retry an
operation that isn't safe to repeat, and that whoever changes it understands
why those decisions were made.

Those are the things I want to maintain.

The implementation is still important. It just doesn't necessarily need to
be permanent.

So write a fucking comment. Write the test. Write down why the farmer built
the fence.

Then start thinking about how to preserve those things somewhere that
doesn't disappear when the implementation does.

We didn't make servers disposable by getting better at replacing servers.
We made them disposable by getting better at describing them.

Maybe code is next.

Decide, on purpose, what your pets are.

I'm increasingly convinced they shouldn't be written in Ruby.
