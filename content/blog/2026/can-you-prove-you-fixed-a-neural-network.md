---
title: "Can You Prove You Fixed a Neural Network? Part 1"
date: 2026-12-25
description: "I wanted to rewrite some software in Rattle. Now I'm trying to figure out how many questions I have to ask a neural network to know I've fixed it."
taxonomies:
  tags:
    - ai
    - engineering
    - rust
    - rattle
extra:
  series: "Rattle Lab"
---

I ended [yesterday's article](/blog/2026/joy-of-building/) with the
following observation.

> I'd say I'm going to take a break from building things, but we all know that's
> bullshit.

Anyway, I'm doing experiments with neural networks now.

At some point in the process of building all of this with Codex, I stopped
to ask a fairly important question.

> wtf are we building here?

I have a considerably better answer to that question now, although I did
recently have to ask for exact confirmation of what a weight is.

So, if you've been looking for an authority on the subject, congratulations
on finding my blog.

## Rewrite it in Rattle

A little over a week ago I wrote about
[rewriting things in Rust](/blog/2026/is-it-rust-yet/) and a project I
started called [rewrite-in-rust](https://github.com/ducks/rewrite-in-rust).

One of the more interesting problems with rewriting software is figuring
out when you're done.

I can ask a coding agent to rewrite a program, write a test suite for the
new program, run the tests, and fix whatever fails. If the agent
misunderstood what the original program was supposed to do, there's a
pretty good chance I now have an implementation and a test suite that
agree with each other.

I'd also like to know if either of them agrees with the original program.

Anthropic has an experimental programming language called
[Rattle](https://github.com/anthropics/rattle) that lets you make claims
about what your code does and have the computer check your proofs.

Naturally, I wanted a [rewrite-in-rattle](https://github.com/ducks/rewrite-in-rattle).

I needed some software to try rewriting, so we started working on
examples. A stack. A state machine. A function that takes an ASCII
character and figures out which digit it represents.

A neural network.

That last one was getting a little involved for an example in the README,
so it got [its own repository](https://github.com/ducks/rattle-lab).

## What the hell is a weight?

Let's say I want to know how much money I've spent on domain names.

For the sake of simplicity, we'll assume they all cost $12 a year.

```python
def annual_cost(domains):
    return domains * 12
```

That 12 is doing the job of a weight. It's the number I'm multiplying
an input by. If I also pay $20 a year for something regardless of how
many domains I own, I can add 20 to the result. That would be a bias.

You can do a surprising amount of interesting stuff by multiplying
numbers by other numbers, adding them together, and doing something
as simple as replacing a negative result with zero. Take the results
and feed them into another set of calculations that do the same thing.

That's pretty much the extent of the mathematics involved in running
our little neural network.

Generally, when you train a neural network, you're adjusting those
weights and biases based on how well it does on the examples you give
it. For this experiment we just generated a bunch of little networks
and deliberately screwed them up.

I'm also going to leave the number of domains I own as an exercise
for the reader.

## Have you tried restoring from a backup?

We have two copies of a neural network. We change one number in one of
them and give the broken copy to our program.

The program can inspect and modify the broken copy. The only thing
it can do with the working copy is give it two numbers and see what
comes back.

For example, here's an actual interaction from one of our experiments.

| Input | Working copy | Broken copy |
| --- | ---: | ---: |
| `-2, -3` | -19 | -11 |

The first weight in the broken copy is zero. Somewhere in there we're
multiplying that `-2` by zero. Change the weight to `-1` and the result
of that multiplication goes from zero to two. By the time we've run
that through the rest of the network, we get `-19`.

Great. Fixed it.

What else did we just change?

As it turns out, the answer to that question is 111 other results.

## Just run the damn tests

Each of the two inputs can be any whole number between -8 and 8,
inclusive. That's 17 possibilities for each input, or 289 combinations.

You could very reasonably ask why I wouldn't just run all 289
combinations through both networks and compare the results.

I did.

It would be particularly embarrassing to get this wrong given how
easy it is to check.

What I wanted to know was how many times the program actually needed
to consult the working copy to establish what it would do on all 289
inputs. Having all the answers available to the experiment made it
pretty easy to tell when the program was full of shit.

There are 15 weights and biases in this particular network. We allow
each of them to be a whole number between -3 and 3.

That's 4,747,561,509,943 ways to configure a fairly unimpressive
calculator.

Finding a repair is considerably less work. Pick one of the 15
numbers and change it to one of the six other values. That's 90
things to try.

Of course, I know we only changed one number. I'm the one who had
the damn thing changed.

What happens if I'm wrong about that?

So we let the program change at most one number to make a repair, but
when we went looking for reasons the repair might be wrong, we let
*all 15 numbers* vary.

## A particularly annoying unit test

We started by asking the working copy 17 questions at random. After
that we let the program pick its own questions.

After 21 questions, the program found another network that agreed
with the proposed repair on every answer we'd gotten back so far.

Here's the part I find particularly interesting. Across all 289
possible inputs, those two networks agreed on 288 of them.

| Input | Proposed repair | Other network |
| --- | ---: | ---: |
| `-6, 2` | -3 | -1 |

How the hell would I have known to write a test for `-6, 2`?

Well, now I know. I have two perfectly reasonable implementations
of the thing I'm trying to build and that's the only input on which
they disagree.

So the program asked the working copy.

`-3`.

There goes that particular network.

There were others. It took two more questions before we could rule
out every remaining network that fit the answers we'd gotten and
behaved differently anywhere else on the grid.

We'd asked 24 questions. We knew the answers to the other 265.

## And we're still using Rattle?

I asked that too.

The Rattle program found the edit. AnTT, the proof assistant that
comes with Rattle, checked a proof about our mathematical model of
the possible repairs.

There's also a separate search written in Rust. We used
[Verus](https://github.com/verus-lang/verus) to check the argument
that this search covers all the ways we allow those 15 numbers to be
configured. The search can rule out whole groups of possibilities at
a time, which I appreciate given the number of them and the fact
that I have 32GB of RAM.

All of this depends on knowing the shape of the network, the values
those numbers can take, and getting honest answers from the working
copy. We haven't proven the entire pile of software correct. I also
have no idea how far we can take this before the cost of proving
anything gets completely ridiculous.

Hell, for this example it was already considerably cheaper to just
run the damn tests.

What I keep coming back to is that one test for `-6, 2`.

I've spent a fair amount of my career finding out, usually well
after the fact, that two pieces of software I'd expected to behave
the same way disagreed under some very specific set of circumstances.

I'd be pretty happy to have the computer tell me what those
circumstances are while I still have both implementations handy.

Anyway, once we'd established that 24 questions were enough, I
wanted to know if we needed all 24.

We didn't.
