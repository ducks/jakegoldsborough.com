---
title: "Scrapyard: Yesterday's New Compute"
date: 2026-12-20
description: "An experiment in reclaiming retired hardware and building a
  small private compute cluster out of yesterday's technology."
taxonomies:
  tags:
    - hardware
    - homelab
    - infrastructure
    - nixos
    - moist
    - ai
extra:
  advent:
    year: 2026
    day: 20
  series: "I can't believe it's not engineering! 24 days of Jake"
---

I've recently developed a rather unhealthy relationship with other people's
old computers.

While the rest of the tech industry is trying to figure out how to get their
hands on the latest GPUs, I've been browsing government surplus auctions
and Craigslist looking at hardware that predates the transformer
architecture.

I'm currently bidding on a lot of 51 Mac Minis.

I don't need 51 Mac Minis.

But imagine having 51 Mac Minis.

And so, I'd like to introduce another little project under the
[Moist](https://getmoist.dev/) umbrella.

[Scrapyard](https://scrapyard.getmoist.dev/).

Yesterday's new compute.

## All That Glitters Is Old

This started relatively innocently. I've been wanting to do more local
experimentation with AI models, but my desktop has an NVIDIA GTX 1060 with
a whopping 6 GB of VRAM.

It's a perfectly capable card for a lot of things. Running contemporary
large language models just isn't necessarily one of them.

I started looking for a GPU upgrade, which eventually turned into looking
at RAM, which turned into looking at motherboards, which turned into
looking at entire servers.

It turns out there's a rather interesting secondhand market for enterprise
hardware. Machines that once cost thousands of dollars can now be picked
up for a few hundred. Entire generations of hardware are being retired
despite still being perfectly functional computers.

They're not necessarily bad computers. They're just no longer the right
computers for the people who originally bought them.

Fortunately, I am not those people.

## Landfill Intelligence

One of the things I find interesting about the current AI boom is how
quickly our perception of what constitutes a capable computer has changed.

A machine with 32 CPU threads would have been an absurd amount of compute
to have sitting in my house at one point. Now I can acquire one secondhand
without spending anywhere near what a new flagship GPU would cost.

Of course, 32 CPU threads aren't going to magically turn into 24 GB of
VRAM. There are very real architectural limitations to what older hardware
can do.

But not everything needs to be an inference server.

There's storage, orchestration, networking, databases, agents, CI runners,
build servers, evaluation harnesses, and all the other infrastructure
surrounding the actual inference.

I'd like to see how much of that infrastructure I can build using hardware
that has already lived another life.

Reclaimed AI infrastructure.

reclAIm, if you will.

## Meet the Flock

Given my online alias, ducks, I've decided to start naming my machines after
various species of ducks.

I've already accepted that this is going to get out of hand.

![Scrapyard's hardware catalogue listing Eider, shared network infrastructure, Urho, and Wigeon](/images/2026/scrapyard/catalogue.png)

### Eider

Eider is the centerpiece of the new setup. It's a Supermicro server that I
picked up from someone locally who was selling off some enterprise
hardware.

The planned configuration looks something like this:

- Supermicro CSE-842TQ-665B chassis
- Supermicro X10DRL-iT motherboard
- 2x Intel Xeon E5-2630 v3 processors
- 16 physical cores and 32 threads
- 8 DDR4 ECC memory slots
- 13 hot-swappable drive bays
- Dell HBA330 storage controller
- 2x onboard 10GbE interfaces
- Dedicated IPMI
- NixOS

I also picked up some networking equipment from the same seller, including
a Ruckus ICX7450-48P switch and a couple of Mellanox network cards.

The whole transaction came out to $425.

Eider hasn't been fully assembled and commissioned yet, so there's still
some work to do before I know exactly what I've gotten myself into.

That's part of the fun, though.

### Mallard

Mallard is currently known as Urho and is my existing desktop.

It's rocking an Intel Core i7-7700K, the aforementioned GTX 1060, and,
as of recently, 32 GB of DDR4 RAM.

I managed to get two slightly different Corsair memory kits running
together at 2933 MT/s and successfully put them through several passes
of memtester.

Sometimes an upgrade is just convincing four sticks of RAM to get along.

Eventually, Mallard will be repurposed as another node in the cluster.

### Wigeon

Wigeon is intended to become my next desktop and development machine.

So far, I've acquired an ASRock X99 Extreme4 motherboard, an Intel Xeon
E5-1620 v3, 16 GB of DDR4 RAM, and a 750W EVGA power supply.

The plan is to reuse one of my existing desktop cases and, unsurprisingly,
run NixOS.

I'm not necessarily trying to build the fastest desktop I can. I'm trying
to build something useful out of parts that are readily available and
relatively inexpensive.

### Gadwall

Even the switch gets a duck name.

Gadwall is the Ruckus ICX7450-48P, which has 48 gigabit Ethernet ports
and a couple of 40GbE modules.

Do I need 48 Ethernet ports in my house?

Not yet.

## Keeping Track of the Scrap

Naturally, acquiring hardware created another problem that I could solve
by writing software.

I wanted somewhere to keep track of the machines, their components, what
I've acquired, what's installed, and what still needs to be done.

Rather than maintaining a spreadsheet somewhere, I decided to make a
public-facing hardware catalogue.

That's what [Scrapyard](https://scrapyard.getmoist.dev/) currently is.

At the time of writing, the catalogue contains four builds, including the
shared networking infrastructure, and 31 individual parts.

I'd eventually like it to become a much more comprehensive record of
the hardware's second life.

Things like:

- Acquisition costs
- Original release dates
- Hardware compatibility
- Build configurations
- NixOS configurations
- Benchmark results
- Power consumption
- Workloads and services
- Repairs and upgrades
- Failed experiments

I'm particularly interested in documenting the actual economics of these
machines. How much useful compute am I getting per dollar? How much of
that initial savings gets eaten up by electricity? At what point does
buying newer hardware actually make more sense?

Drip down economics.

## The Economics of Old Computers

I don't want to romanticize old hardware too much.

There's a reason enterprises retire these machines. Older processors
can be inefficient, replacement parts can become difficult to find,
firmware support eventually dries up, and some of this equipment was
designed to live in a room where nobody has to listen to it.

A cheap server isn't necessarily a cheap server to operate.

There's also an important distinction between keeping old hardware useful
and simply relocating electronic waste from someone else's building to
my house.

I'd like Scrapyard to explore that distinction.

If a machine is doing useful work that would otherwise require me to buy
another machine, great. If it's sitting idle, consuming electricity, and
generating heat because I thought it would look cool in a rack, perhaps
I've just reinvented the space heater.

With IPMI.

## What's Next?

The longer-term goal is to turn this collection of hardware into a small
private compute cluster.

I'd like to experiment with:

- Distributed inference
- Running agents across heterogeneous hardware
- Self-hosted AI infrastructure
- Distributed builds and CI
- Scheduling workloads based on hardware capabilities
- Benchmarking older hardware against newer alternatives
- Declarative provisioning with NixOS

I'm especially interested in what a heterogeneous compute environment
looks like when the machines weren't purchased with a specific unified
architecture in mind.

Rather than deciding on the architecture and buying the hardware to
support it, I'm acquiring the hardware and figuring out what architecture
makes sense around it.

It's a slightly backwards way of approaching infrastructure, but probably
a much more entertaining one.

And if another lot of 51 Mac Minis shows up, well, I can't promise
anything.

I've already got a name for that particular project.

LANdfill.

---

[Scrapyard](https://scrapyard.getmoist.dev/)

A Moist Infrastructure project.

Retired from service. Still takes instructions.
