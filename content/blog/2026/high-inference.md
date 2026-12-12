---
title: "High Inference: Higher Learning"
date: 2026-12-12
description: "What if we organized language models the same way people
  organize cannabis strains? Welcome to the hydroponic division of Moist."
taxonomies:
  tags:
    - ai
    - llm
    - oss
    - projects
extra:
  advent:
    year: 2026
    day: 12
  series: "I can't believe it's not engineering! 24 days of Jake"
---

I've been spending a lot of time looking at language models.

There are foundation models, fine-tunes, merges, quantizations,
distillations, and an increasingly complicated family tree of models
derived from other models.

At some point I realized this sounded suspiciously familiar.

So I built a dispensary.

[High Inference](https://highinference.dev/) is a website for exploring
language models using the terminology and general aesthetic of a
cannabis strain catalog.

It's a different kind of higher learning.

![High Inference's dark-mode homepage, with a botanical specimen illustration and model classifications.](/images/2026/high-inference/home-dark.webp)

## Know your strains

One of the things I find interesting about the open-weight model
ecosystem is how much experimentation happens after a model is released.

Someone fine-tunes it. Someone merges it with another model. Someone
quantizes it so it'll run on hardware that doesn't cost more than
their car.

Someone else takes the result of that work and does something
interesting with it.

Before long, the relationship between the original model and the thing
you're downloading isn't particularly obvious.

Cannabis has a surprisingly useful vocabulary for describing some of
these relationships.

- Landrace strains are the original foundation models.
- Hybrids are model merges.
- CBD is quantization.
- Dabs are distillation.

The analogy isn't technically perfect. Quantization and distillation
are very different processes, and I'm not particularly interested in
arguing about the relative merits of consuming either of them.

But as a way of presenting an increasingly complicated ecosystem,
I find it pretty entertaining.

The people and organizations producing the models are breeders.

The models are strains.

The relationships between them are their lineage.

![The strain directory in dark mode, with model cards and filters for classification, breeder, architecture, and license.](/images/2026/high-inference/catalog-dark.webp)

## Who bred this thing?

Model lineage is the part of this project that interests me beyond
the joke.

If I find a model on Hugging Face, I often want to know what it's
derived from. What other models came from the same family? Who is
doing interesting work with this particular architecture? Are there
other versions that might run on my hardware?

The information exists in various forms, but it isn't always easy to
navigate.

High Inference gives me an excuse to organize some of that information
around the relationships between models.

The individual model becomes an entry point into a much larger
collection of related work.

You can go looking for a particular strain and end up discovering
a breeder you weren't familiar with, or another model derived from
the same parent.

It's a fun way to get lost in the open-weight ecosystem.

![NeuralBeagle14-7B's technical details and lineage in dark mode, showing its Beagle14-7B parent and source-backed classification notes.](/images/2026/high-inference/lineage-dark.webp)

## Organic growth

Something particularly amusing happened a few days after I put the
site online.

Someone found it through Google.

They didn't land on the homepage. They landed directly on the strain
page for
[SmolLM2-360M-Instruct](https://highinference.dev/strains/HuggingFaceTB/SmolLM2-360M-Instruct).

I have no idea what they thought when they arrived.

Since then, I've seen traffic moving between individual strains, the
[strain catalog](https://highinference.dev/strains), and the
[breeder directory](https://highinference.dev/breeders). There has been
activity around several related Beagle models in particular.

It's not a particularly large amount of traffic. I'm not announcing
that I've disrupted the model discovery industry.

But it's interesting to see people apparently exploring the
relationships between models, which is the part of the site I was
hoping might actually be useful.

The joke got me to build the thing. The data might be a reason for
someone else to use it.

## Automated hydroponics

The next problem is keeping the catalog up to date.

The open-weight model ecosystem moves considerably faster than my
ability to manually tend to a website.

I'd like to automate the discovery of new strains, refresh existing
model metadata, and improve the relationships between models as
more information becomes available.

There are also some interesting problems around classification.
Knowing that a model is derived from another model doesn't
necessarily tell you how it was derived.

I'd rather acknowledge that I don't know the lineage of a model
than confidently invent one.

The eventual goal is a catalog that continues growing without me
having to spend every morning watering it.

Automated hydroponics, essentially.

## The hydroponic division

High Inference is another one of those projects where I started
with something I thought was funny and ended up with something
that might actually be useful.

I'm beginning to think that's a perfectly reasonable development
methodology.

There are certainly more serious ways to present information about
language models. There are probably more efficient ways to discover
them, too.

But I enjoy exploring the ecosystem this way, and apparently I'm
not the only person who's wandered into the dispensary.

So if you're interested in exploring some strains, come have a look.

[https://highinference.dev/](https://highinference.dev/)

Another questionable venture from the hydroponic division of
[Moist](https://getmoist.dev/).

Happy tokemaxxing.
