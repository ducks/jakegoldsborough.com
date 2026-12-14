---
title: "What Would a Nix-Native Hosting Company Look Like?"
date: 2026-12-14
description: "What if a hosting company managed the description of your
  infrastructure rather than the infrastructure itself?"
taxonomies:
  tags:
    - nixos
    - nix
    - infrastructure
    - hosting
    - oss
extra:
  advent:
    year: 2026
    day: 14
  series: "I can't believe it's not engineering! 24 days of Jake"
---

I've been thinking about starting a hosting company.

No, I'm not quitting my day job, and no, I'm not a masochist.

I just think there's something interesting about the economics of
running a hosting company when the infrastructure is declarative.

The more I've worked with NixOS, the more I've wondered what a hosting
company would look like if it were designed around Nix from the
beginning.

Not a hosting company that happens to offer NixOS as an operating
system. That's considerably less interesting.

A hosting company whose entire approach to managing infrastructure
is informed by the way NixOS works.

## What am I actually paying for?

There are generally two things I'm paying for when I pay someone to
host an application.

The computer and the knowledge required to keep the application
running on it.

Sometimes those things are sold separately. Sometimes they're bundled
together in a way that makes it particularly difficult to take one
without the other.

Managed hosting is convenient precisely because I don't have to
accumulate all that operational knowledge myself.

But what happens when I want to leave?

I might be able to export my application data. I might even be able
to download a backup of the entire machine.

What I probably can't export is the operational knowledge I've been
paying someone to accumulate on my behalf.

How the application is configured. How it's updated. How backups are
performed. How the various services fit together. What decisions were
made to keep the whole thing running.

That's an interesting thing to be renting.

## Bring your own computer

One of the ideas I've been exploring is something I've been calling
LittleRack.

The initial premise is fairly simple. What if I offered managed
application hosting without necessarily providing the hosting itself?

You own the VPS. You own the domain. You own the data.

I maintain the configuration that makes the computer useful.

Discourse is a particularly interesting starting point for me, given
that I spend a good portion of my working life dealing with its
infrastructure.

There are communities that want to run Discourse but don't
particularly want to become experts in running Discourse. There are
also communities that need a little more flexibility than a
conventional managed hosting offering provides.

Maybe they need a particular plugin. Maybe they have unusual
integration requirements. Maybe they just want to retain control
over where their community lives.

I'd like to see how much of that operational complexity could be
packaged into reusable NixOS configurations and maintained as a
service.

The customer doesn't necessarily need to know anything about Nix.

That's my problem.

## Infrastructure as a deliverable

One of my favorite things about NixOS is that the configuration is
a useful artifact in its own right.

If I configure a conventional Linux server for someone, the thing
I've delivered is generally a configured server.

If I configure a NixOS server for someone, I can also deliver a
description of that server.

That's a fairly significant distinction.

Imagine receiving a Git repository alongside your managed hosting
subscription.

It contains the configuration for your application, its services,
its dependencies, its backup routines, and the infrastructure
decisions that have been made along the way.

Secrets would need to be managed separately, and application data
would still need to be backed up. But the description of the
environment would be something you could actually possess.

Every infrastructure change could have a corresponding diff.

Every customer-specific requirement could be represented as an
explicit configuration decision.

If you decided to stop paying me, you'd still have the configuration
I'd been maintaining for you.

I'd rather have customers stay because I'm doing a good job than
because leaving is an infrastructure project.

## The economics of describing things

Last week I wrote about
[Cattle Code](/blog/2026/cattle-code/) and the idea that we made
servers disposable by getting better at describing them.

There's an interesting business implication there.

If I'm managing twenty conventional servers, I potentially have
twenty slightly different histories of things that have happened
to computers.

If I'm managing twenty declaratively configured servers, I have
an opportunity to maintain a common description of those systems,
with explicit differences where they're necessary.

A security improvement could become a change to a shared module.

An improvement to the backup process could become something that
benefits every applicable customer.

A new deployment could reuse decisions that have already been made,
tested, and documented.

That doesn't eliminate the operational work. Someone still has to
understand the applications, investigate failures, test updates,
and deal with all the things that don't fit neatly into a
configuration file.

But it changes where some of that work accumulates.

Instead of accumulating knowledge exclusively in individual
machines, I can accumulate it in the machinery used to configure
them.

The next customer could benefit from the engineering work I did
for the previous one without inheriting all of their peculiarities.

That's a particularly appealing property for a small hosting
company.

## Reselling Nix

I've also been wondering how far this idea could extend beyond
managed applications.

Could I offer general-purpose hosting where the primary interface
is a NixOS configuration?

Rather than building an elaborate control panel for installing
applications, configuring services, and managing dependencies,
could the configuration itself become the interface?

For customers who already use Nix, that might be particularly
interesting.

Bring a flake. Pick a machine. Deploy it.

For customers who don't use Nix, a conventional interface could
generate or modify the configuration underneath.

The interface becomes one way of describing the desired state
rather than the only way of interacting with the infrastructure.

There are already tools and services that address various pieces
of this problem. I'm not suggesting I've discovered declarative
deployments.

I'm more interested in what happens when you make that philosophy
the foundation of the business rather than an implementation
detail.

## The boring parts are still there

NixOS doesn't magically make hosting easy.

A reproducible application environment doesn't mean the application
data is reproducible. Rolling back a system generation doesn't
necessarily roll back a database migration.

There are still secrets to manage, backups to verify, certificates
to renew, security updates to apply, and customers to support.

There are still computers that occasionally decide they no longer
want to be computers.

And a customer owning their infrastructure introduces its own
operational complications. Different hosting providers, different
hardware, different network configurations, and different ways
of accessing a machine when something goes wrong.

I'd need to establish fairly clear boundaries around what I
support.

The interesting question isn't whether Nix eliminates these
problems.

It's whether it gives me a better foundation for solving them
repeatedly.

## A little rack

LittleRack is still an idea I'm working through rather than a
hosting company I'm announcing today.

I'd like to start with a small number of applications I understand
well, figure out what a genuinely portable managed deployment
looks like, and see whether anyone finds that arrangement
particularly appealing.

I don't need to build another cloud provider.

There are plenty of people selling computers.

I'm interested in selling the knowledge required to make those
computers useful, and giving customers a copy of that knowledge
while I'm at it.

Maybe that's what a Nix-native hosting company looks like.

You bring the cattle.

I'll maintain the fence.
