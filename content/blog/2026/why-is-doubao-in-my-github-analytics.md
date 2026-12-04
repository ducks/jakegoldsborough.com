---
title: "Why Is Doubao in My GitHub Analytics?"
date: 2026-12-04
description: "Two mysterious image paths in my GitHub traffic analytics lead me back to ByteDance's infrastructure, and possibly another artifact of AI browsing."
taxonomies:
  tags:
    - ai
    - github
    - bytedance
    - analytics
---

A while back, I started getting traffic to my blog from the American
Osteopathic College of Radiology. As a software engineer who writes about
Linux and AI, I was a little confused as to what I'd done to attract the
attention of the radiology community.

It turns out I hadn't.

[Tin published an investigation](https://tin.computer/blog/aocr-org-referrer-bot)
into the mysterious `aocr.org` referrer and found evidence connecting it
to ByteDance's crawling infrastructure. I had been poking around at the
traffic myself but never got around to writing anything about it.

Well, ByteDance and I may have crossed paths again.

## Two images that don't exist

I was looking through the GitHub traffic analytics for
[claux](https://github.com/ducks/claux), an AI coding agent harness I've
been working on, when I noticed two particularly strange entries in my
popular content.

```
/tos-cn-i-ik7evvg4ik/rc/supertask/241d2cd1cead4a90ba3e043f0d38b0a3~tplv-a9rns2rl98-image.image

/tos-cn-i-ik7evvg4ik/rc/supertask/98b7779aa9534994a10aee3e6c285910~tplv-a9rns2rl98-image.image
```

Each had one view and one unique visitor.

Now, I'm pretty familiar with the contents of my own repository, and I
was fairly certain I hadn't accidentally become a Chinese image hosting
service.

I checked the Git history for the first object identifier. Nothing.

I sent HTTP HEAD requests to both URLs. Both returned a 404 with a
content type of `text/plain` and a content length of nine bytes. No
redirects or indication that either URL would serve an image or trigger
a download.

I even checked whether the apparent GitHub user and repository existed.

```sh
gh api users/tos-cn-i-ik7evvg4ik
gh api repos/tos-cn-i-ik7evvg4ik/rc
```

More 404s.

The entries weren't just some rendering issue in GitHub's Insights
interface either. They were present in the traffic API itself.

```sh
gh api repos/ducks/claux/traffic/popular/paths
```

So why was GitHub telling me these were among the most popular pieces of
content in my repository?

## Fingerprinting the internet

One of the things I find interesting about large software systems is that
they tend to develop their own dialects. Naming conventions, resource
identifiers, URL structures, and other seemingly insignificant
implementation details can tell you quite a bit about where something
came from.

It's a bit like identifying a credit card issuer by the first few digits
of a card number, except nobody necessarily agreed on the standard.

These URLs have a few interesting components.

| Component | Possible purpose |
| --- | --- |
| `tos` | ByteDance's Tinder Object Storage |
| `cn` | Chinese storage namespace |
| `ik7evvg4ik` | Storage or service identifier |
| `rc/supertask` | Application-specific namespace |
| 32-character hex string | Object identifier |
| `tplv-a9rns2rl98` | Image transformation template |

The first few pieces suggested ByteDance infrastructure, but the more
interesting discovery came from searching for the exact storage
identifier.

I found a
[public network capture on urlscan.io](https://urlscan.io/result/01a051b6-f407-752a-b6a5-6dc97036e7a9/)
containing a request to `aka.doubaocdn.com` that redirected to a resource
on `p3-flow-sign.byteimg.com`.

The resource path contained:

```
tos-cn-i-ik7evvg4ik/rc/pc/super_tool/
```

And the same image transformation suffix:

```
~tplv-a9rns2rl98-image.image
```

Same storage identifier. Same transformation template. Even the same
`rc` namespace.

For those unfamiliar with [Doubao](https://www.doubao.com/), it's
ByteDance's AI assistant.

Well, hello again.

## Relative problems

I also came across
[doubao2api](https://github.com/wangchuxiaoji-oss/doubao2api), a
reverse-engineered implementation of Doubao's API.

Among its documentation are examples of file attachments using the same
storage identifier I found in my GitHub analytics.

What's particularly interesting is that Doubao appears to represent some
of its internal resources as relative storage URIs rather than fully
qualified URLs.

In other words, something resembling:

```
tos-cn-i-ik7evvg4ik/some-resource.image
```

Rather than:

```
https://some-cdn.example.com/tos-cn-i-ik7evvg4ik/some-resource.image
```

This might explain how an otherwise legitimate resource path could end
up being resolved against an entirely unrelated hostname.

It doesn't, however, explain why GitHub decided that resource belonged
to claux.

## Super task

The part I haven't been able to find much information about is
`rc/supertask`.

I've searched for the namespace, variations of it, and some Chinese
equivalents, but haven't found anything that definitively explains its
purpose.

Given that Doubao is a multimodal AI assistant, I wonder whether these
resources could be intermediate artifacts from some sort of agentic
browsing session. Screenshots, visual context, generated images, or
something else entirely.

There's something particularly amusing about the possibility of an AI
agent investigating my AI agent harness and accidentally leaving some
of its own artifacts behind.

But that's speculation.

I don't know what the images contain, whether they were generated during
a visit to my repository, or whether Doubao was even the thing visiting
it. For all I know, GitHub has an analytics bug that has nothing to do
with the actual crawling infrastructure.

What I do know is that two resource paths matching Doubao's storage
conventions appeared in my repository's traffic analytics, and I can't
explain why.

## Check your own repositories

One of the limitations of GitHub's popular content analytics is that it
only exposes the ten most popular paths over a rolling 14-day period.

On a more popular repository, two erroneous single-view entries might
never make the list. Apparently, having unpopular software has its
advantages.

If you have the GitHub CLI installed, you can inspect your own
repository's popular content with:

```sh
gh api repos/OWNER/REPO/traffic/popular/paths
```

Look for paths that don't belong to your repository, particularly
anything containing:

```
tos-cn-i-
rc/supertask
tplv-a9rns2rl98
```

If you've seen anything similar, I'd love to hear about it.

I'm especially interested in whether these paths are appearing on
repositories unrelated to AI, whether other storage identifiers are
showing up, and whether anyone has figured out what `supertask` actually
is.

## From radiologists to robots

I don't know whether this is related to the `aocr.org` traffic I was
getting before. Both incidents have connections to ByteDance's
infrastructure, but that doesn't necessarily mean they originate from
the same system.

What I find fascinating is how much of the internet's increasingly
automated activity we only get to observe through its mistakes.

A spoofed referrer here. A malformed resource path there. Little bits of
implementation detail leaking out of systems we otherwise have very
little visibility into.

We're getting glimpses of machines using the internet in ways that were
never really designed for humans to observe.

And sometimes, apparently, they leave their images lying around.
