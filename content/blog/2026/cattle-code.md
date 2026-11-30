---
title: "Cattle Code"
date: 2026-12-10
description: "In 2014 we learned to treat servers like cattle and it made us
  better engineers. Now the same logic is being applied to code, and the
  rewrite should happen even more often than you think. It just has to carry
  the reasons with it."
taxonomies:
  tags:
    - ai
    - dev
    - infrastructure
    - craft
extra:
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
stopped mattering. The point was
that the knowledge moved somewhere safer than the machine. If a node burned
down, you lost a box. You did not lose the reason the box was configured that
way, because the reason lived in the commit that changed it, and the ticket
the commit referenced, and the postmortem the ticket linked to.

Eleven years later, the same energy is showing up pointed at code. Rewrite it
in Rust. Throw away the module and regenerate it. The PR is cheap, close it
and prompt a new one. There is a whole genre of articles now, "disposable code
is here to stay" and friends, explaining that when production gets cheap,
artifacts stop being precious. I mostly agree with them, which is what makes
the next part annoying.

The economics transfer. The safety property does not.

## The box was never where the knowing lived

Cattle worked because ops had already done the boring work of extracting
knowledge from the machine into systems humans could inspect. Puppet manifests.
Git history. Runbooks. The machine became genuinely disposable because almost
nothing important was left inside it.

A codebase is the opposite situation. The code is not the container for the
knowledge, it is one layer of it, and the layers above it do not ship with the
source. Why the retry budget is three and not ten. Why that branch exists for
exactly one customer. Why the obvious refactor was tried in 2022 and retreated
from. Some of that lives in comments. Much of it lives in a Discourse topic
or chat message from three years ago, or in the head of the person who wrote
it, or, if we are being honest, nowhere at all. It survived as behavior, scar
tissue with no chart.

When you replace a server, none of this is touched, because it was never in
the server. When you replace a module wholesale, every unrecorded reason in it
is gone, and the replacement is not wrong about it. It is silent about it. A
regenerated function that behaves on every path you thought to describe is the
same shape with the memory cut out.

And to be clear, because this is where people misread the argument: rebuild.
The gnarled module really should be thrown away. Accreted code is full of
half-migrated abstractions and conditions that were wrong the day they were
written, and cheap generation finally lets us act on that instead of
apologizing to old code out of sunk cost. The rewrite is the good idea of this
era. My complaint is narrower. Every rebuild is a claim about which parts of
the old thing were structure and which were lint, and that claim is made by
the one party in the loop that cannot ask why the fence is there.

## This fence had a farmer

Adam Greenough wrote a good piece this summer called [This Fence Has No
Farmer](https://adamgreenough.net/blog/this-fence-has-no-farmer/), the
Chesterton's-fence worry updated for agents: the code has a strange constraint
nobody can explain, so nobody dares delete it, and the superstition accretes.
The agent walks up to a fence with no farmer and does what agents do.

The rewrite era has the inverse failure, and I think it is the more common
one. There was a farmer. He built the fence in March after the cattle got into
the road, and he told three people in chat about it, and then he left the
company. The code with the fence in it gets regenerated from a description of
the behavior, and the description was written from the tests, and the tests
never covered the cattle. So the new code is clean, consistent, fully covered,
and fenceless. Two sprints later the incident comes back, and the team treats
it as a mysterious new bug, because nothing in the current system says it is
an old one.

Maybe the fence had rotted and deserved to come down in 2023. Half of them
had, and a rewrite is the best chance a codebase gets to separate the fences
with farmers from the fences that were just debris. The failure is not the
rebuild. The failure is the rebuild that never knew there was an archaeology
to do.

Here is the shape this takes in a real file:

```ruby
return if user.silenced? && !current_user.staff?
```

The rewrite preserves the line; the tests cover it, the agent faithfully
reproduces it. What it does not preserve is the comment that used to sit above
it:

```ruby
# Silent users on staff accounts must still see this for audit tooling,
# see the 2021 incident where moderation review broke for exactly this
# check. Do not "simplify" this condition.
```

That comment was doing the real work. The condition is a stone; the comment is
the reason, the boundary, and the warning label. Delete the reason and the
next cleanup pass, human or machine, looks at that `!current_user.staff?` and
sees an accident waiting to be tidied. The behavior survives one rewrite and
dies on the next one, because between those two events there is no longer
anyone who knows.

I have watched my own agents make exactly this move. Asked to clean up a file,
they flatten a defensive check with twenty months of history behind it, and
the diff reads like the code wanted to be cleaner. The code does not want
anything. The code does not remember anything.

## Judgment needs what the rewrite eats

In [Goodbye to the Hard Parts That Never
Mattered](/blog/2026/goodbye-to-the-hard-parts-that-never-mattered/) I argued
that the work moved: less typing every line, more direction, judgment, and
verification. I still believe that. What I did not say clearly enough, and
what the cattle framing forces out into the open, is that judgment runs on
context, and context is now the expensive input in the system.

Everything about the modern workflow destroys context on purpose. Every agent
session starts from a fresh window. Every regeneration discards the artifact
the last decisions were fossilized in. Every "we rewrote it in a weekend"
story is, at some point, a story about a team spending a month rediscovering
why the weekend version was wrong. We built the fastest fence-removal machinery
in the history of the craft and we are surprised that fences keep
disappearing.

So the argument is only about what you declare sacred. Ops learned that with
machines: let the boxes be disposable, keep the knowledge in version control,
treat the postmortem library like an asset. Nobody in 2014 concluded that
cattle meant you stop writing things down. Cattle worked precisely because
writing things down had already moved up a level.

Code needs the same move, and the level it has to move to is lower, not
higher. Not the wiki. Not the Discourse topic or chat log. Not the model's
memory feature.
The levels above the code do not reliably survive a rewrite and do not show up
in the next session's context. The file is what the agent reads. The file is
where the farmer has to leave the note.

## So write a fucking comment

Not a comment that says what the code does. That comment has been losing
arguments with better naming for thirty years and it is about to lose the
last one, because the agent can describe any function it is handed. Write the
comment that cannot be derived. Why the retry budget is three. Whose
workaround this is. What broke the last time someone simplified it, with a
link to the incident while the link still resolves. Which fence has a farmer,
and who he was, and what the cattle did in March.

Write it above the weird `return`, above the `unless` that nobody likes, above
the one-line condition that begs to be tidied. Assume the code around it will
be rewritten five times and your sentence is the only carrier that gets
copied forward by hand. Assume the reader is a fresh agent with no memory and
a strong opinion about cleanliness. Write for it the way you would write a
runbook for a new hire at three in the morning.

Because here is where the cathedral ends up. The grand system, the decade of
incidents, the taste accumulated through every migration and outage: when the
code around it is cattle, all of it has to shelter somewhere, and the only
shelter left is a plain-English sentence next to a conditional. The whole
cathedral collapses into a comment. That is not a degradation, it is a
promotion. The comment is the durable artifact now. The code is the chassis.

Code is cattle. Good. Rebuild the gnarled module every single time it gets
gnarled, that is the part of this era worth being excited about. Just rebuild
with the notes open, and when you get to a fence, make someone say out loud
whether it had a farmer. Then write the answer down, in the new file, above
the new condition, because the next rebuild is coming and it will not remember
this one.

Decide, on purpose, what your pets are. Pick a few comments and keep them
close. Feed them. Update them when the farmer changes.

And when you find an `unless` with no story attached, do not believe it will
survive the next regeneration. Write the story. Write a fucking comment near
the unless. It is the cheapest institutional memory left, and unlike the
other kind, it does not need anyone to still be employed.
