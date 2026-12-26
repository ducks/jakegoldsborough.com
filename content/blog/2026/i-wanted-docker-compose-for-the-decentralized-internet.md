---
title: "I Wanted Docker Compose for the Decentralized Internet"
date: 2026-12-26
description: "I wanted to test a Freenet app for a fictional town. I ended up building Berth so I could run five peers on one laptop."
taxonomies:
  tags:
    - berth
    - freenet
    - linux
    - oss
    - rust
---

[Freenet released 1.0](https://freenet.org/about/news/freenet-1-0/) on Christmas Day and I made the mistake of wondering out loud if I should start writing some of my apps for it.

Anyway, I wrote a process supervisor.

## How hard can it be?

The app I had in mind was a municipal records system for a fictional town called Placeville. I've been working on [Zoned](https://github.com/ducks/zoned), an experiment in describing cities with code, and I liked the idea of distributing the inputs you'd need to generate a city.

You could have a public record of zoning changes, ordinances, proposals, etc. Anyone could run their own copy of the town. I was particularly interested in what happens when two people make conflicting zoning changes and the municipal government is eventually consistent.

Presumably you get a parking lot.

Freenet lets you write the rules for updating and merging shared state as a WebAssembly contract. Peers running that contract can receive updates in different orders and still need to agree on the result.

Which got me thinking about how the hell I was going to test any of this.

If I clone your Rails app and there's a reasonably well-maintained `compose.yaml` in the root, I've got a pretty good idea of how to get Postgres, Redis and whatever else you depend on running locally.

If I clone your Freenet app, how do I get five computers?

## Turns out I had five computers at home

I wanted to be able to check something like this into a repository.

```toml
schema_version = 1

[project]
name = "placeville"

[network]
nodes = 5
persistent = true
isolation = "local"
```

Then run this.

```sh
berth up
```

That's [Berth](https://berth.getmoist.dev) on [Github](https://github.com/ducks/berth).

Freenet already has quite a bit of tooling. There's [fdev](https://crates.io/crates/fdev) for working with contracts and delegates, and there's even a [Rust crate for spinning up test networks](https://docs.rs/freenet-test-network/).

The bit I wanted was to be able to start a network, get my shell back, mess around with it for a while and come back from a different terminal to restart the second computer.

```sh
berth restart --node node-2
```

There was also the small matter of making sure I wasn't accidentally introducing the good people of Freenet to the Placeville Planning Commission.

## How local is local?

There's a [great little issue](https://github.com/freenet/freenet-agent-skills/issues/24) in the Freenet agent skills repo from someone debugging end-to-end tests for an email app. They'd given a test node its own data directory and discovered it could still pick up the list of gateways from their regular Freenet installation.

I already have enough trouble figuring out which configuration file a program is reading when I'm only running one copy of it.

Berth uses Linux namespaces. Each project gets its own network namespace with a loopback interface and no route out to the public network. The five peers share that loopback interface. Start another project and it gets its own.

Which means I can have two completely different networks of computers on my laptop that both have very strong opinions about who lives at `127.0.0.1`.

There's an integration test that puts a UDP listener on the host and gives the test environment unrelated user configuration. It gives us something to watch for while checking that the development network stays to itself.

The filesystem is still shared. You should be about as comfortable running somebody's code with `berth exec` as you would be running it directly in your terminal.

## Congratulations, you're PID 1

The thing about getting your shell back is that somebody still has to look after the kids.

Berth starts a supervisor as PID 1 in the project's PID namespace. It owns the Freenet processes, handles requests from subsequent invocations of the CLI and reaps orphaned grandchildren.

For a little while I was pretty excited about writing a daemon called `berthd`. I still think that's a great name. It turned out the process we already had was in a pretty good position to do the job.

One of the more interesting questions was how a brand new invocation of `berth` knows it's talking to the right process. You can write a PID to a file, but the process can die and Linux can reuse the number. And now you've got a command called `berth down` with a fairly exciting failure mode.

The CLI checks the process on the other end of the Unix socket against the project, its locks and its namespaces. It gets a file descriptor for that live process so it can keep referring to the same one while entering the environment.

If you're into this sort of thing, the [architecture notes](https://github.com/ducks/berth/blob/main/docs/architecture.md) and [first runtime review](https://github.com/ducks/berth/blob/main/docs/reviews/milestone-1.md) go into considerably more detail.

## Five processes in a trench coat

At this point I can start five Freenet processes. Do I have a network?

My favorite example of why this matters is a group of three peers happily talking to each other and another two happily talking to each other. Every process is up. Everybody has friends. You could put five little green checkmarks in a terminal and still have two networks.

Berth asks each peer who it's connected to using `fdev`. If A says it's connected to B, we look for B to say the same thing about A and check their identities. Then we see if we can get to everybody by following those connections.

The answers come in at slightly different times, so occasionally you get one side of a story. That edge doesn't count toward connectivity. If there's another verified path between those peers, we're still good.

The fun part is that once you've built the graph to answer that question, you can do this.

```sh
berth topology --format mermaid
```

Or, if you have Graphviz installed,

```sh
berth topology --format dot | dot -Tsvg > network.svg
```

I wanted a readiness check and got a diagram of my network out of the deal.

There's also a separate integration test that publishes a real Wasm contract through one peer and checks the state through another. That tells me something made it across the network. How long it sticks around after the publisher disappears is a whole other experiment I'd like to run.

## It works on your computer

If you're on x86_64 Linux with unprivileged user, network and PID namespaces available, you can try this out. I use NixOS, so the flake bundles the versions of Freenet and `fdev` that Berth expects.

From a checkout, here's the Nushell version.

```nu
nix build
$env.PATH = ($env.PATH | prepend ($env.PWD | path join result bin))

let demo = (mktemp -d)
cd $demo
berth init --name placeville --nodes 5
berth doctor
berth up
berth peers
berth exec --node node-3 -- fdev query
berth restart --node node-2
berth inspect
berth down
```

You can also install the CLI with `cargo install freenet-berth --locked`. You'll need to [install the runtime dependencies separately](https://github.com/ducks/berth#install) if you go that route.

There is one minor inconvenience with the whole private loopback thing.

My browser lives on a different computer.

Berth can now forward a port from a trusted development service inside the namespace to the host. Getting a real Freenet web app working through that setup, including the browser authorization flow, is still on the list. So are building and deploying the app itself.

Eventually I'd like to be able to clone a repository, run `berth up` and `berth open`, and be looking at a working copy of somebody else's decentralized application.

If you're already building things on Freenet, I'd love to hear how you're doing local development. What do you have to set up on a fresh checkout? What breaks when you try to run a second copy?

[Berth is on GitHub](https://github.com/ducks/berth).

I still haven't written a single municipal ordinance.
