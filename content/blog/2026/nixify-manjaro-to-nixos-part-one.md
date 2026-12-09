---
title: "Teaching NixOS What My Manjaro Machine Does: Part 1"
date: 2026-12-09
description: "NixOS can generate a hardware configuration. I'm building nixify to help bring the software side of an existing Linux machine along too."
taxonomies:
  tags:
    - nixos
    - linux
    - rust
    - oss
extra:
  advent:
    year: 2026
    day: 9
  series:
    - "nixify"
    - "I can't believe it's not engineering! 24 days of Jake"
---

I have a Manjaro machine that I'd like to move to NixOS.

![Super Saiyan Goku powering up while holding a desktop computer: "Migrating my final machine to NixOS."](/images/2026/nixify/super-saiyan-final-machine.png)

I know how to install NixOS. I run it as a daily driver on my work laptop and I
run some [infrastructure](/blog/2026/real-declarative-infrastructure-nixos/) on
it. What I don't want to do is sit down in front of a blank configuration and
try to remember everything that makes this particular machine useful.

Which services did I enable? What desktop setup am I using? What did I install
on purpose, and what came along with the original installation?

I started building [nixify](https://github.com/ducks/nixify) to help answer
those questions. The idea is to inspect an existing Linux installation and
generate a reviewable NixOS configuration that gives me a head start. Manjaro
is the first target because it's the machine I have in front of me.

## The software side

NixOS already has a useful starting point for hardware:
`nixos-generate-config`. During installation, it can generate a hardware
configuration based on the machine, including information needed to find
filesystems. You still need to review it and make decisions, but you don't have
to work out every detail from scratch.

I want `nixify` to be a similar starting point for software. Look at the system
I already use, figure out which applications, services, and desktop settings
have recognizable NixOS equivalents, and show me a configuration I can review.

The two tools would complement each other. Let `nixos-generate-config` help
with hardware, and let `nixify` help me figure out what I want to run on it.

I think this could be useful for NixOS beginners too. Instead of starting with
a pile of unfamiliar options, you get a configuration connected to software and
services you already know. The tool still needs to explain its guesses.
Generating a pile of unfamiliar Nix without that context wouldn't help much.

## What am I actually migrating?

The easy answer is "the packages." The more useful answer is "the things I
expect the machine to do."

Those are close but not exactly the same. A package doesn't tell me whether a
service is enabled, whether I use it, or whether it came with the desktop
installation. A running service doesn't necessarily tell me whether it should
start on the next boot.

`nixify` collects package information, systemd service state, desktop signals,
and limited hardware and networking evidence. It keeps that information in an
inventory, then uses it to generate a draft and a report. It tries to
distinguish what it observed from what it inferred.

For example, I can scan the machine and generate a draft:

```sh
nixify scan --output inventory.json
nixify generate --input inventory.json --output ./nixos-migration
```

That produces files including `packages.nix`, `services.nix`, `desktop.nix`,
and `migration-report.md`. My generated `services.nix` includes:

```nix
networking.networkmanager.enable = true;
```

The [complete generated Nix configuration](https://github.com/ducks/nixify/tree/main/examples/manjaro-desktop)
is in the repository if you want to see the whole draft. I left the raw machine
inventory and scan reports out of the example.

Some things translate naturally. If NetworkManager is persistently enabled on
Manjaro, proposing the corresponding NixOS option is a reasonable starting
point. But enabling a service doesn't migrate its configuration or data, and
NixOS modules have their own defaults.

My draft includes Mullvad. On the Nixpkgs revision I checked, its module
changes reverse-path firewall checking to `loose`. That's the kind of thing I
want in a migration report, not something to discover later while wondering why
the new machine behaves differently.

Package names have surprises too. On Manjaro, `exo` is an XFCE library. In the
Nixpkgs checkout I tested, top-level `exo` was a different project; the XFCE
library lived at `xfce.exo`.

Same name but different software. Good to know before generating a very confident
configuration.

`nixify` uses curated mappings and package metadata to find candidates. Some
matches go into the draft as inferences, with the reasoning in the report.
They're suggestions, not proof that the packages behave identically.

## The package problem

My Manjaro database marks a lot of system tools and old desktop components as
explicitly installed. That doesn't mean I personally chose them. Some came from
the installer or other setup: pacman's explicit flag records an install reason,
not who made the choice or whether I still use the package. `nixify` was
treating too many as packages I probably wanted to keep.

Even a perfect package list wouldn't capture which services I enabled or how I
configured them. Translating names alone doesn't recreate a working setup.

I don't want to solve that by making myself approve hundreds of names
individually.

The first pass tried leaving out entries NixOS already provides. Comparing
store paths took my draft from 196 entries to 184. Then I noticed some matching
packages had different link priorities, so a shared path wasn't enough to
establish that removing an entry was safe.

I backed off those assumptions and added an optional check against a trusted
Nixpkgs checkout. It evaluates the generated modules and compares package
output paths, installed outputs, and priorities. That gives me 177 proposed
direct package entries, with each omission recorded in the report. There are
also 171 explicitly recorded packages with no mapping and 30 marked for review.
Those aren't magically accounted for by the 177.

It's a start. It's also still way too much noise.

There's now a small review flow for ambiguous application roles. If I have
multiple browsers, editors, terminal emulators, or file managers installed, it
lets me keep one, several, or all of them. Everything starts selected; having
two browsers doesn't mean one was a mistake. It's based on a curated list of
names, not a clever understanding of what I use, and it leaves unrecognized
packages alone.

## Does it work?

I've scanned my Manjaro machine and generated a draft. It passed syntax and
package-attribute checks against a local Nixpkgs checkout, as well as a partial
module evaluation using temporary hardware placeholders.

I also built and booted a disposable NixOS VM from an earlier draft with
Hyprland selected. Firefox, Neovim, htop, and Hyprland were present. After all
that scanning and generating, seeing the resulting system boot was a pretty
good milestone.

The build caught something the earlier checks didn't: one proposed package was
classified as unfree, so the build stopped until I temporarily allowed unfree
packages for the VM. The generated draft doesn't make that policy decision for you.

Plus, a boot is not a migration. Systemd was still starting when the smoke test
finished, I haven't verified the graphical session or services, and I changed
package selection afterward. The latest draft hasn't had that same boot test.

There are still unmapped packages and services. The draft needs reviewed
hardware, filesystems, bootloader, users, and networking before it could be
installed. `nixify` can optionally call `nixos-generate-config` when it's
available, but I haven't verified that path on my real machine. It doesn't
install NixOS or partition disks.

## Where this goes next

The next test is to review the package list, add the missing hardware and user
configuration, and boot a VM with the intended graphical session and services.
Can I turn the draft into a configuration I'd actually want to keep without
carrying over every piece of the old installation?

Manjaro is the first target, not the only system I want this to work with. I
want to understand this path before pretending Debian, Ubuntu, and everything
else are solved.

The goal isn't a perfect clone. I'd be happy with a good starting point that
tells me what it couldn't figure out and saves me from reconstructing the whole
thing from memory.

The code is [on GitHub](https://github.com/ducks/nixify) if you want to look at
it or try it. It's an early experiment, and there isn't a tagged release yet.
The README has the build and usage steps.

We'll see how close I can get.
