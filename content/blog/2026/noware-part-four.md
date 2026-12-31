---
title: "Noware, Part 4: Nothing, Declaratively"
date: 2026-12-31
description: "I deployed the same Rust program twice on NixOS. I wanted to know how much work I'd given my computer to do by telling it to continue being the computer it already was."
taxonomies:
  tags:
    - nixos
    - linux
    - rust
    - experiment
    - moist
    - oss
extra:
  series: "Noware"
---

I finally made a change to Noware.

```diff
-GCC:
+gCC:
```

It's in the `.comment` section of the executable. The source is exactly
where we left it.

```rust
fn main() {}
```

I wanted a release that was exactly one byte different from the
previous release. I've spent a fair amount of time trying to get two
builds of the same software to produce identical binaries and here I
am opening one up in Python and lowercasing the G.

## What happens if I deploy it again?

I've been using NixOS to build little disposable computers to run
[Noware](https://github.com/ducks/noware) on. I can give one of them
a couple of CPUs, install Docker and Kubernetes on it, run a bunch of
tests and throw the whole thing away.

Somewhere in the process of figuring out how to deploy things to
Kubernetes on NixOS it occurred to me that I could also just deploy
things to NixOS.

I was particularly interested in the second time I did it.

Say I've got a machine running exactly the configuration I want it
to be running. I come along and tell it I'd like it to be running
exactly the configuration it's already running.

How much work did I just give it?

## I'd like to speak to the manager

The first thing I needed was a service.

```nix
systemd.services.noware.serviceConfig = {
  Type = "oneshot";
  EnvironmentFile = "/etc/noware.env";
  ExecStart = "/etc/noware";
  StandardOutput = "file:/work/stdout";
  StandardError = "file:/work/stderr";
};
```

There's no `wantedBy` in there. I want to be able to install the
service and then ask systemd to run it when I'm good and ready.

Otherwise I have a fun problem on the second deployment. If the
service definition hasn't changed and systemd leaves it alone, how
many times did I run my benchmark?

I built the system configurations ahead of time. I know the path to
each one in the Nix store, so inside the test machine I can do this.

```sh
nixos-rebuild switch --no-reexec --store-path "$system"
systemctl start noware
```

I timed those two commands separately. By the time I get to the
first one I've already evaluated the Nix code, built everything and
gotten it onto the machine. If you've ever spent an afternoon waiting
for something to compile because you changed a flag in a Nix overlay,
I've very conveniently left that part out.

I also set up a second computer so I could SSH into it and ask it to
SSH back into the first computer and run the deployment for me.

I believe the industry term for this is working remotely.

## Release notes

I put together a fairly ambitious roadmap for Noware.

1. Ship the program.
2. Ship the program again.
3. Lowercase the G.
4. Change an environment variable from `NOWARE_REV=1` to `NOWARE_REV=2`.
5. Break production.
6. Roll back.

The application makes extensive use of environment variables. You
can see all the places it reads them in the source code at the top
of this post.

I went through that list with nine different ways of getting the
program running. I did the whole thing three times, shuffling the
order of the nine methods each time. Everybody got a turn on the
same two CPUs.

## The second time

Here's the median time for the unchanged deployment. I included a
second column for how long I waited from the start of the deployment
until I knew the application had exited.

| What I did | Deploy | Through exit |
| --- | ---: | ---: |
| Copy a directory | 7 ms | 16 ms |
| Copy it and use systemd-run | 8 ms | 57 ms |
| Install a unit and reload systemd | 615 ms | 671 ms |
| Import from a local Nix cache | 65 ms | 74 ms |
| Install into a Nix profile | 60 ms | 72 ms |
| Switch NixOS locally | 3,033 ms | 3,075 ms |
| Switch NixOS over SSH | 3,886 ms | 3,931 ms |
| Create a Docker container | 64 ms | 288 ms |
| Create a Kubernetes Job | 175 ms | 3,350 ms |

There's a pretty good example of why I wanted both numbers in the
last row. In 175 ms I have a receipt for a Kubernetes Job.

The Docker image is already on the machine. Both Docker and Kubernetes
get a fresh thing to run each time. The first two rows are literally
the same copy command. The decision to get systemd involved happens
after I've stopped the first timer.

Here's what happened to the system profile on the first trip through
the local NixOS test.

```text
                before   after
install              6       7
install again        7       7
gCC                  7       8
NOWARE_REV=2         8       9
break it             9      10
roll back           10       9
```

I spent a little over three seconds getting from seven to seven.

I checked the other two rounds and all three of the remote deployments.
Same deal. Every time I asked for the same system again I kept the
generation I was on. Every time I changed the value of an environment
variable nobody reads I got a new one.

## Can I interest you in a second copy?

I also tried putting the executable and the environment file together
in a directory and adding that to the Nix store.

I exported the directory to a local binary cache and imported it into
an empty store. The compressed archive was 494,244 bytes. I asked for
it again and the destination already had it. Still one object in the
store.

Changing the G got me a second object. Changing the 1 to a 2 in the
environment file got me a third. The last two archives were both
494,248 bytes.

I think if I were going to be doing a lot of editing of that environment
file I'd probably give it its own store path.

Then there's `nix profile install`.

I made a fresh profile and installed the same store path into it twice.
I got two generations. I opened up the manifest for the second generation
and counted the entries.

Two.

I did this three times and got two entries every time. I've only handed it
one store path. I've got two copies of the software
in the sense that I have two copies of somebody's phone number in my
contacts.

## Who hung up?

The pilot went through all 54 steps just fine. Then I shuffled the
order of the tests, started over on a fresh pair of machines and got
this from a local `nixos-rebuild switch`.

```text
Failed to start user unit default.target: Connection is closed
Failed to start user unit basic.target: Connection is closed
Failed to start user unit sockets.target: Connection is closed
```

I was particularly interested in which connection I'd managed to
close given that I was sitting on the machine I was deploying to.

Here's a bit of the log from that machine. The numbers on the left
are seconds since boot.

```text
71.914163  Session 9 logged out. Waiting for processes to exit.
82.077828  Activating special unit Exit the Session...
82.162102  user@0.service: Deactivated successfully.
```

In the pilot I did the local deployments first. In the first round
of the actual experiment I did the remote ones first.

I'd finished deploying over SSH and disconnected. By the time systemd
got around to shutting down root's user manager I was partway through
another deployment, on the same machine, asking it to reload root's
user units.

I enabled lingering for root inside the disposable VM so the user
manager would stick around between logins, threw away that run and
started over.

I had a pretty good handle on what software I needed to install. I
hadn't given much thought to how recently somebody needed to have
logged out of the computer.


## Breaking production

I had a perfectly good broken application sitting around from the
[first post](@/blog/2026/noware-part-one.md).

```rust
fn main() {
    println!("once");
    std::process::exit(23);
}
```

The nice thing about this particular failure is that NixOS is more
than happy to install it. It's a valid executable, the file exists,
the permissions are fine and I've given systemd a perfectly reasonable
set of instructions for running it.

It even prints something now.

If all I do is check the exit code of `nixos-rebuild switch` I can go
home for the day. Everything's green. It's the next command that tells
me I've got a problem.

```sh
nixos-rebuild switch --no-reexec --rollback
systemctl start noware
```

One of the things I wanted to check here was *which* working version I
got back. I have three releases of this software that all exit zero and
print absolutely nothing.

I want the one with the lowercase g and the second version of the
environment variable. So I can look at where the system profile points,
check the hash of the executable, read the environment file and run the
service again.

All six NixOS rollbacks took me back to the right generation. The
other seven methods got another deployment of the last good release.

## How do I uninstall the computer?

During one of the pilot runs I got all the way through deploying the
broken application, noticing it was broken and rolling back to a working
version.

Then I tried to put the VM back the way I'd found it so I could run
the next test.

```text
Failed to install bootloader
```

I had some questions about how we'd gotten to the bootloader.

The NixOS test machine boots the kernel directly. I'd asked
`nixos-rebuild switch` to put the original system back and it was
trying to install GRUB on a virtual disk that hadn't been set up for
that.

For the bit of housekeeping between tests I can use `nixos-rebuild test`
to activate the original configuration on the running machine, set the
system profile back to it and check that Noware is gone.

I'm particularly pleased with the amount of effort I've put into making
sure this machine will be in good shape the next time I turn it on.

Here are the last two lines of the test.

```python
machine.crash()
sender.crash()
```
