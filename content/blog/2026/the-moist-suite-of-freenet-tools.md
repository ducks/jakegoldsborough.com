---
title: "The Moist Suite of Freenet Tools"
date: 2026-12-29
description: "I wanted to publish the municipal records of a fictional town. Three days later I had five Freenet projects and a map."
taxonomies:
  tags:
    - freenet
    - moist
    - rust
    - linux
    - oss
---

Three days ago I [wrote about wanting Docker Compose for the decentralized internet](https://jakegoldsborough.com/blog/2026/i-wanted-docker-compose-for-the-decentralized-internet/). The plan was to build a municipal records system for a fictional town called Placeville.

I have since acquired a harbor, a bridge, a small lakeside village, a telecommunications facility and a lighthouse.

I think I may have misunderstood the assignment.

Anyway, I put together [a field guide to the Moist suite of Freenet tools](https://freenet.getmoist.dev/). There are five of them now, which is apparently the number of related projects I'll start before I feel obligated to draw somebody a map.

## It started at the harbor

The first thing I wanted to know was what would happen if two people made conflicting changes to the same public record. To find out, I needed to be two people.

[Berth](https://berth.getmoist.dev/) lets me describe a private Freenet network in a `berth.toml` file and run it on my laptop.

```sh
berth init --name placeville --nodes 5
berth up
```

One of my favorite uses for Berth so far has been testing another project on this list. In the [Yhteys three-peer demo](https://github.com/ducks/yhteys/blob/main/docs/freenet.md), two nodes accept publications and a third serves both to an aggregator. Then Berth shuts the whole network down and the aggregator builds the site twice, offline.

It's very satisfying to be able to turn off the entire internet halfway through a test.

## I made the mistake of talking to people

I joined River, the group chat app on Freenet, and asked a question.

> anyone know of a tui out there for river yet?

Someone replied that they didn't know of one, but there was some demand for it.

That was enough market research for me.

[Tributary](https://tributary.getmoist.dev/) is a keyboard-driven River client written in Rust. If you're on Linux and have Cargo installed, you can poke around without setting up a node or talking to anybody.

```sh
cargo install freenet-tributary --locked
tributary --demo
```

Live rooms require a Freenet node and the River CLI. The demo is particularly useful if, like me, you want to spend a little time figuring out which key sends a message before you're in a room full of strangers.

## My browser lives on a different computer

I mentioned this at the end of the Berth post. It turns out I also like to close my laptop occasionally.

[Everyware](https://everyware.getmoist.dev/) lets you run a Freenet node on a separate Linux machine. Everyware Connect opens a private SSH tunnel from your Linux desktop so you can use the dashboard or launch a local app against the remote node.

The self-hosted version is available as a Linux developer preview. I'm still working out what it would take to run nodes for other people. Managed hosting is closed for now.

The future is serverless. Someone's gotta run the servers.

## The village and the lighthouse

I have a bunch of websites. You may have noticed.

I wanted to be able to publish something on one of them and have it show up in a collection somewhere else without having to move both sites into the same repository, agree on a theme or coordinate deployments.

That's [Yhteys](https://yhteys.getmoist.dev/), Finnish for *connection*. Each publisher signs a manifest describing what they want to share. Another site can collect those manifests at build time. One piece of work might be available over both HTTPS and Freenet. Another might only exist on Freenet. They can sit next to each other on the same page.

Then somebody in River pointed out a fairly significant problem with publishing a website on Freenet.

How the hell is anybody supposed to find it?

Freenet already has [Atlas](https://github.com/freenet/atlas), a discovery system with a browsable directory. What I wanted was a way to find something in that directory, give it a name that makes sense to me and know if the directory later starts pointing me somewhere else.

[Majakka](https://majakka.getmoist.dev/) is a local address book for Freenet. It's Finnish for *lighthouse*. Once I've picked a listing and saved it as `chat`, I can look up the address again with my node turned off.

```sh
majakka resolve chat --offline
```

I still need the network to visit the place. I just don't need it to remember where I was going.

The [first test against Atlas through my node](https://github.com/ducks/majakka/blob/main/docs/reader-probe.md) turned up 242 live listings. Majakka understood 213 of them.

Eight of the missing addresses ended in a slash. The other 21 were River links with query strings. After fixing the way Majakka handled those addresses, I replayed the same data offline and got all 242.

I built a chat client and then accidentally left 21 ways to get to the chat out of my address book.

## You are here

If you're already using Freenet, I'd love to know how you found the last interesting thing you opened. Did somebody send you a link in River? Did you find it in Atlas? Do you have a text file full of contract IDs somewhere?

And if you're building something, what was the first thing you had to cobble together just to get started?

[Explore the Freenet Field Guide](https://freenet.getmoist.dev/).

There's a duck in the water. You can click it.
