---
title: "Murmur: Putting AI in Charge of AI Research"
date: 2026-12-21
description: "An experiment in using AI agents to explore alternative
  machine learning architectures, conduct reproducible research, and
  investigate how models might improve themselves."
taxonomies:
  tags:
    - ai
    - llm
    - machine-learning
    - agents
    - rust
    - research
extra:
  advent:
    year: 2026
    day: 21
  series: "I can't believe it's not engineering! 24 days of Jake"
---

What happens if you give an AI a research question instead of a software
engineering task?

And what happens if you let it keep asking questions?

I've spent a good portion of this year building tools that sit somewhere
between AI models and the work we ask them to do. Agent harnesses,
evaluation frameworks, orchestration tools, and all the other plumbing
that makes these things useful.

At some point, I became interested in the models themselves.

Not which model is best at writing Rust or how quickly I can serve
inference requests, but how these things actually learn, remember,
adapt, and represent information.

I'm a software engineer, not a machine learning researcher. Fortunately,
being woefully underqualified has never stopped me from starting a
repository.

Enter [Murmur](https://github.com/ducks/murmur).

## A Little Less Attention

Transformers are obviously quite good at what they do. But I've been
curious about other ways we might approach some of the underlying
problems that machine learning architectures attempt to solve.

What would happen if we built a network of relatively simple units
that maintained their own state, communicated with one another, and
potentially modified their connections over time?

Could useful behavior emerge from those interactions?

Could a system learn something new without overwriting what it had
previously learned?

Could it determine when its current representation was insufficient
and that it needed a new one?

These aren't particularly new questions. There are decades of research
into recurrent networks, reservoir computing, Hebbian learning,
structural plasticity, and other approaches to these problems.

Murmur started as a way for me to explore some of these ideas through
small, inspectable experiments written in Rust.

The initial experiment was deliberately simple. A network of 128 units
would receive a signal, some intervening inputs, and then attempt to
recall the original signal.

It worked.

Unfortunately, it also worked when the connections between the units
were removed.

Well, shit.

## The Importance of Being Wrong

That first experiment is a pretty good illustration of why Murmur
became something more than a collection of experimental models.

It's relatively easy to build something that produces an interesting
result. It's considerably harder to establish why it produced that
result.

In this case, the individual units were capable of retaining enough
information in their own state to solve the task. The graph that I
was interested in investigating wasn't actually necessary.

Other experiments explored distributing memories across multiple
smaller graphs rather than storing everything in one larger graph.

In one sequence completion experiment, the results looked like this:

| Approach | Accuracy |
| --- | --- |
| Single 256-unit graph | 46% |
| Four routed 128-unit graphs | 76% |
| Direct lookup | 98% |

The distributed approach looked promising until you considered that
the glorified lookup table comfortably beat both of them.

The four smaller graphs also benefited from an external routing
mechanism and had more individual units, despite having similar
connection storage requirements.

There are a lot of opportunities to draw the wrong conclusions from
perfectly accurate numbers.

And there are a lot of opportunities for an AI agent to help you draw
those conclusions with an alarming degree of confidence.

## Automated Research

As I continued experimenting, I started to notice that the research
process itself was something that could be engineered.

The general workflow was relatively consistent:

1. Formulate a hypothesis.
2. Design an experiment that could disprove it.
3. Implement the experiment.
4. Establish appropriate baselines and controls.
5. Run the experiment.
6. Analyze the results.
7. Decide what to investigate next.

That sounds suspiciously like something I could build a tool for.

Murmur has since evolved into a toolkit for conducting these kinds
of experiments, with a research coordinator that allows agents to
participate in the process.

An autonomous research campaign can now:

- Have Codex propose and implement a candidate model.
- Isolate each candidate in its own Git worktree.
- Evaluate it against an existing, separate implementation.
- Allocate development and evaluation seeds.
- Record hypotheses, source revisions, metrics, logs, and failures.
- Have a separate agent review the evidence.
- Carry findings into subsequent rounds of experimentation.

There's also a research memory system that allows findings from earlier
experiments and campaigns to inform future work.

I don't want an agent to spend the next six hours rediscovering why
something it tried yesterday didn't work.

That's my job.

The idea is to provide the agent with enough freedom to explore a
problem while keeping the evaluation process constrained and
inspectable.

The agent shouldn't be able to redefine success every time it fails
to achieve it.

## Weight Watching

One of the more interesting branches of Murmur is something called
WeightLab.

When we talk about AI programming, we're generally talking about
models generating or modifying source code.

But what if we let them modify the parameters of another model
instead?

Rather than producing a Python function or a Rust struct, the agent
proposes changes to the numerical values that determine the behavior
of a small neural network.

In some of the experiments, the candidate receives the current weights
and feedback from previously evaluated changes. It then proposes
another change, which is independently scored by the evaluator.

There are comparisons against random mutation, evolutionary search,
gradient-based updates, and ordinary coordinate search.

Eventually, the experiments also moved toward having agents develop
the strategies used to manipulate the weights, rather than requiring
a language model to propose every individual adjustment.

There's an interesting distinction there.

Instead of using AI as the optimizer, we're using AI to write the
optimizer.

Engineering squared strikes again.

## What Has It Actually Found?

A recent WeightLab replication compared a feedback-directed coordinate
search strategy with ordinary coordinate search across 30 fresh
rotated-XOR tasks.

Both approaches received 50 scored queries per task.

The feedback-directed strategy reached approximately 63.8% accuracy,
compared with 60.8% for ordinary coordinate search.

Not exactly the birth of artificial general intelligence, but an
interesting enough result to investigate further.

Subsequent experiments attempted to isolate which parts of the
strategy were responsible for the improvement.

One particularly useful observation was that reversing a successful
weight adjustment could effectively waste a query. Simply allocating
that query to another coordinate was beneficial compared with doing
nothing.

That raised another question. Was the feedback-directed search
actually benefiting from an interesting new mechanism, or was it
just making better use of its evaluation budget?

The latest experiments have been investigating step sizes and decay
schedules across hundreds of synthetic tasks.

Some results have been positive. Others have been inconclusive.

One study that improved adaptation across repeated changes still
failed its intended success criterion because it caused too many
unnecessary changes under stationary conditions.

It got better at one thing and worse at another.

That's worth knowing, too.

I've tried to keep the research documentation explicit about the
difference between an observation, a hypothesis, and a conclusion.

A result being reproducible doesn't necessarily make its
interpretation correct.

## Research as Code

One of the things I particularly like about this project is that the
research lives alongside the code.

There are experiment definitions, configurations, raw results,
analysis scripts, and reproduction instructions.

There are records of hypotheses that failed, why they failed, and
what we might want to investigate as a result.

The intent is for someone to be able to inspect the evidence rather
than simply take my word, or an AI's word, for it.

Coming from an infrastructure background, I find this approach
particularly appealing.

We already have a lot of tools for describing desired system state,
running repeatable processes, verifying behavior, and preserving
artifacts.

Why shouldn't we apply some of those same principles to experimental
research?

Infrastructure as code.

Research as code.

Eventually, perhaps, research infrastructure as code.

That last one's probably just NixOS with extra steps.

## Are We There Yet?

No.

Murmur hasn't produced a new general-purpose machine learning
architecture. WeightLab hasn't demonstrated that LLMs are better
optimizers than conventional approaches.

The experiments are intentionally small, largely synthetic, and
limited in what they can establish.

Even the automated research process has limitations. An agent can
misinterpret evidence, design a terrible experiment, or spend an
unreasonable number of tokens investigating something that could
have been settled with a little algebra.

Having another agent review its work doesn't magically solve those
problems, either.

But I think there's something interesting in giving individuals the
tools to conduct these kinds of experiments.

I don't have a research laboratory. I don't have a cluster of H100s.
I don't have a doctorate.

I have some secondhand computers, an affinity for Rust, an unhealthy
amount of curiosity, and apparently very little resistance to
starting new projects.

Let's see where that gets me.

## Murmur

The project is available on [GitHub](https://github.com/ducks/murmur).

If you're interested in the research itself, these are probably the
best places to start:

- [The research notes](https://github.com/ducks/murmur/blob/main/RESEARCH.md)
- [The experiments](https://github.com/ducks/murmur/blob/main/EXPERIMENTS.md)
- [The research toolkit](https://github.com/ducks/murmur/tree/main/toolkit)
- [WeightLab's latest study](https://github.com/ducks/murmur/tree/main/toolkit/experiment-results/weightlab-small-step-01)

I make no promises about finding the next big thing in machine
learning.

For now, it's just a murmur.
