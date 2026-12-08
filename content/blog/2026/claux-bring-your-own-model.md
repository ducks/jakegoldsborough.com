---
title: "Claux: Bring Your Own Model"
date: 2026-12-07
description: "Claux started as a Rust rewrite of Claude Code. Building it taught me how much of a coding agent lives outside the model."
taxonomies:
  tags:
    - ai
    - rust
    - tools
    - dev
extra:
  series: "I can't believe it's not engineering! 24 days of Jake"
  advent:
    year: 2026
    day: 8
---

The model is a dependency, not the application.

That's where I've landed with [Claux](https://github.com/ducks/claux), my
terminal coding agent written in Rust. It isn't quite where I started.

Back in April, I wrote about
[rewriting Claude Code in Rust, with Claude](/blog/2026/rewriting-claude-code-in-rust-with-claude/).
I wanted to understand how the thing worked. Reading the architecture was
useful. Rebuilding the core gave me considerably more opportunities to
misunderstand it in specific, testable ways.

The first commit called the project `claude-rs`. It had a conversation loop,
streaming responses, six tools, and JSONL session storage. Claude appears in
the co-author trailer. The recursion was there from the beginning.

OpenAI-compatible provider support arrived later that same day. Apparently
understanding one coding agent wasn't going to be enough work.

What grew out of that exercise is something I want for my own workflow: the
ability to change the model without replacing everything around it.

## Bring your own model

A coding agent feels like one thing when you're using it. You ask for a
change, it reads some files, makes an edit, runs a test, and explains why the
test failure is unrelated to its edit.

There are several things participating in that experience.

The model generates text and requests actions. Claux supplies the instructions
and tool definitions, decides whether an action is allowed, executes it,
records the result, and sends the conversation back for another round. It
also has to keep the terminal usable while all of that happens.

The provider adapter handles how that conversation travels over an API.
Claux has separate implementations for Anthropic Messages, OpenAI Chat
Completions, and OpenAI Responses. They feed a shared stream of events into
the agent loop: text, tool calls, usage, completion, errors.

Configuration keeps the provider connection separate from the model profile.
A profile names a model and its provider, with optional context-window,
reasoning-effort, and pricing settings. The provider owns the endpoint,
protocol, and credential lookup. `/model <profile>` switches the active
selection while preserving the chat.

There are built-in configurations for Anthropic, OpenAI, OpenRouter,
OpenCode Go, Vercel AI Gateway, and Ollama, plus configurable compatible
endpoints. Local inference fits through the same boundary, provided the
server and model can handle the conversation and tools.

That last qualification is doing actual work.

Some compatible endpoints need assistant reasoning sent back during tool
use. Others don't accept that field. OpenRouter has its own reasoning replay
format. Claux has explicit protocol and capability settings for these
differences because changing a URL doesn't make them disappear.

I want to choose a model based on the work: try a less expensive one for a
routine task, use something more capable when I need it, or see what a new
release can do. That is a choice I make, not an automatic cost optimizer
hidden in the loop. Keeping the harness familiar makes that experimentation
less disruptive. It doesn't make the models equally good at the job.

## The exciting world of stopping

The basic loop is easy to explain. Send messages, receive tool calls, execute
tools, repeat.

Then someone presses Ctrl+C.

A tool call is part of the conversation. If I stop the command but leave its
request hanging in history, the next API request can contain an invalid
conversation. Claux pairs interrupted calls with explicit error results so
the next turn has an account of what happened.

Provider failures need similar treatment. An October fix handles streams that
announce tools and then fail: record the failed batch, pair the calls with
errors, and don't execute it. Separately, dropping a provider stream cancels
its HTTP reader. Stopping the display and stopping the request turned out to
be different responsibilities.

This is also why permission prompts and containment are separate. Approving
a tool call answers whether it may run. It doesn't remove the filesystem
boundary around it. A model asking confidently is not a reason to combine
those decisions.

None of this makes the model smarter. It does change whether I can interrupt
it, redirect it, and continue working without breaking the session.

Those are fairly important properties of something I intend to use all day.

## Remembering what we're doing

Context management produced another useful correction.

An earlier compaction approach pinned the first request while summarizing
later instructions. That sounds reasonable until the later instructions are
me correcting the first request.

Very good. We've carefully preserved the thing I no longer want.

The replacement keeps a bounded stretch of recent conversation intact and
summarizes older history around the current objective, constraints, decisions,
progress, and remaining work. Complete tool batches stay together. Failed or
non-shrinking summaries leave the active history unchanged, and the original
messages are archived separately.

Sessions now live in SQLite. They retain tool calls and results, along with
the provider connection details needed to resume. Credentials are resolved
again when the session opens rather than saved in the conversation database.

The system prompt changed too. Claux went through a phase of copying Claude
Code's prompt, including references to tools it didn't implement. That's an
excellent way to ask a model to use a tool that doesn't exist.

It now has its own prompt describing its own behavior. Environment details,
git status, memory, and trusted project instructions supply the working
context. The harness has to describe the environment it actually provides.

## Engineering the engineer

This is the practical version of what I wrote about in
[Engineering²](/blog/2026/engineering-squared/). I'm building part of the
system through which I build software. Sometimes with the assistance of the
system I'm building.

The useful part is that the behavior becomes inspectable. Claux has
deterministic evaluations that drive the real turn loop with scripted
provider responses and real tools in temporary workspaces. They check file
outcomes, permission denials, interruption, and incomplete streams without
paying a model to improvise a test case. They test the harness; they don't
establish how well an arbitrary model can engineer software.

It's still an experiment with edges. Background shell jobs stop when the
session closes; they aren't persistent services. Managed task recovery can
require human inspection after a crash. Provider compatibility remains work.
Owning the harness also means owning these problems.

I don't think everyone needs to build a coding agent. But building one has
made me more specific when something goes wrong with the agents I use.

Did the model make a bad decision? Did the adapter lose something? Did the
harness forget my correction? Those are different bugs, and I now have places
to look for them.

I wanted more control over my tools. I got it, along with another issue queue.
