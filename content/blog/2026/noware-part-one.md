---
title: "Noware, Part 1: How Expensive Is Nothing?"
date: 2026-12-30
description: "I wrote a Rust program that does nothing, shipped it seven different ways and found out how many users I'd need to justify making a tarball."
taxonomies:
  tags:
    - rust
    - linux
    - experiment
    - moist
    - oss
extra:
  series: "Noware"
---

I have a Rust project where the entire application fits in the description
field of the GitHub repo.

```rust
fn main() {}
```

I also have a second Rust program that I use to figure out if I ran the
first one.

```rust
fn main() {
    println!("once");
    std::process::exit(23);
}
```

The test suite is considerably more complicated than the application.

I've worked on a few projects where I've suspected this was the case.
It's nice to finally have one where I can be sure.

## Nothing, everywhere

I [wrote a little while ago](@/blog/2026/starting-company-named-moist.md)
about wanting a home for some of the more ridiculous software experiments
I've been doing. Moist now has a [research department](https://research.getmoist.dev/).

This is [Noware](https://github.com/ducks/noware).

I was curious how much work is involved in getting a piece of software
from my computer onto yours and running it. I work on infrastructure for
a living and I can come up with a fairly impressive list of things I'd
like to know about your computer before I attempt to answer that question.

I can also come up with a pretty good list of things I'd like to know
about the application.

I figured I could at least take care of the second list.

The source is 13 bytes if you count the newline. I built it on an
i7-7700K running Manjaro and got a 1,433,176-byte executable. It's
statically linked, still has its symbols and includes the Rust runtime.
You can get a much smaller binary if you're into that sort of thing.
I wanted to be able to take this particular file, stick it in an otherwise
empty container and run it.

I also wanted to be able to copy it into a directory and run it.

I think sometimes we forget we can do that.

## Did you run it?

Say I've got a shell script that's supposed to run my program.

```sh
#!/bin/sh
exit 0
```

If all I'm checking is the exit code and the output, this passes with
flying colors. Right exit code. Nothing on stdout. Nothing
on stderr. Works on my machine.

You can even go into the directory afterwards, take a SHA-256 of the
executable and verify that it's exactly the file I sent you.

Which is where the considerably more sophisticated Rust application
at the top of this post comes in.

I can swap it in and run it through the same machinery. I should see
`once` exactly once and get an exit code of 23 all the way back out.
I can also take the executable away entirely and make sure the thing
fails.

All seven ways of running Noware passed both checks.

I particularly like that there's a file in this repo called
[`tests/control.rs`](https://github.com/ducks/noware/blob/main/tests/control.rs)
and if you accidentally ship it to production you've added a feature.

## Your computer is also my computer

For the first pass I used a bunch of directories on a `tmpfs` filesystem.
I already had a copy of the executable and a few different things I
might reasonably put up on a GitHub release page.

Here's how long it took to get each of them into a fresh directory and
get my exit code back. These are medians.

| What I sent | Time |
| --- | ---: |
| The executable | 1.07 ms |
| A .tar.gz | 13.09 ms |
| The same .tar.gz and a signature | 18.30 ms |

I also put it in a Nix binary cache and imported it into an empty local
Nix store. That took 61.27 ms through exit. Nix managed to get the
whole thing, including the cache metadata, down to 494,642 bytes.

For the signed release I gave the recipient the public key ahead of
time. I was interested in how much it cost to check the signature and
also fairly interested in what would happen if I fucked with the
tarball.

OpenSSL caught the modified archive before anything got unpacked.
It also failed with the wrong key and with the signature missing.
Sending the extra 70 to 72 bytes and verifying the signature added
about 5.3 ms over the identical unsigned archive.

The bit I kept coming back to was the second row.

The tarball was 606,023 bytes. I'd gotten rid of almost 60% of the
file and it took me twelve times as long to get the program running.

So I went and looked at how long it took to copy the file.

| File | Copy |
| --- | ---: |
| Executable | 0.52 ms |
| Archive | 0.23 ms |

Great. I've saved myself about three tenths of a millisecond.

It takes me 12.28 ms to unpack it.

I have a very good internet connection between two directories in RAM.

## How bad does my internet have to be?

I put a TCP socket in the middle and started slowing it down.

This is still all happening on the same machine. The sockets are already
connected and I can limit how quickly I send bytes over loopback. I can
give myself a 100 Mbit connection without having to call Comcast.

At 100 Mbit/s the tarball won all 30 times. The median difference was
53.58 ms.

I also had a second timer running. It started just before I made the
tarball. Same 30 pairs of runs. Same files. Same network.

The tarball lost all 30 times.

If you're downloading a release from GitHub, presumably I had the
foresight to make the tarball before you got there. If I'm sitting here
with a file and you ask me to send it to you, I have to make the damn
thing.

Counting the time I spent making the archive, you got your program
12.58 ms sooner at the median if I just sent you the executable.

## What if somebody else wants a copy?

I realize this is getting a little speculative given the current
functionality of the application.

I found three more directories on my computer.

I made one archive and sent it to all three, one at a time. Everybody
had to unpack their own copy. I also tried sending everybody the
executable directly.

Here's [one actual pair of runs](https://github.com/ducks/noware/blob/3fd9ecb/reuse/results/batches.jsonl#L33-L34)
at 100 Mbit/s. I started the clock with the executable sitting on my
machine and left it running.

| Who's done | Executable | Archive |
| --- | ---: | ---: |
| First person | 117.73 ms | 124.04 ms |
| First two | 235.91 ms | 215.85 ms |
| All three | 353.57 ms | 288.28 ms |

I spent 61.11 ms making that archive. Look at the last row. By the
time everybody's got a copy I've made back the entire cost of creating
the archive and saved enough time to make another one.

I'm happy to report that at 100 Mbit/s I need two users. In all 30
pairs the executable was ahead after the first delivery and the archive
was ahead after the second.

At 250 Mbit/s I needed five users to get the median to go my way. At
500 Mbit/s I got as far as six people and lost every single time.

There's a pretty good argument for sending people the 13 bytes of Rust
at this point.

## Weren't there seven?

There's running the executable that's already sitting there, which took
0.58 ms. Docker took 255.82 ms and Docker Compose took 302.84 ms.
Same image, already loaded, daemon up and running. I got a fresh
container each time.

Here's my favorite line in
[the Compose file](https://github.com/ducks/noware/blob/main/recipes/compose.yaml).

```yaml
restart: "no"
```

It's very important to me that once this application has finished
doing nothing it doesn't start doing it again.

The [writeup on Moist Research](https://research.getmoist.dev/noware/)
has the measurements, the things I left out of the timers and all the
data if you'd like to poke around. You can also
[run it yourself](https://github.com/ducks/noware#run-from-bash-or-nushell).

I did eventually find a use for a program whose only job is to exit
successfully.

I've been using it to find out how long it takes Kubernetes to notice.
