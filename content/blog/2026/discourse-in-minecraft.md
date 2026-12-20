---
title: "I Put a Discourse Forum Into Minecraft"
date: 2026-12-19
description: "I wanted to see if I could make Ember optional in Discourse. Somewhere between rebuilding vBulletin and getting a Minecraft server running, I remembered I don't own Minecraft."
taxonomies:
  tags:
    - discourse
    - games
    - minecraft
    - oss
---

I don't own Minecraft.

You'd think this is something I would have taken into consideration
prior to writing a Minecraft plugin, but here we are.

I got as far as running a Minecraft server, loading the plugin and
pulling topics from a local Discourse instance. The part where I
actually got to walk up to a wooden sign and read a forum took
place in [Luanti](https://www.luanti.org/).

I should probably back up a bit.

## How much of Discourse do I need?

I've been playing around with the idea of making Ember optional
in Discourse.

Say I want to build a forum. I happen to work at a company
that makes forum software, so I'm off to a pretty good start.

Now say I want to write the whole UI in Svelte. How much of
Discourse can I still use?

Discourse has had an API for a long time. I've already used it to
[put comments on a blog](/blog/2026/building-discourse-embedded-comments/).
Getting a list of topics out of Discourse wasn't a particularly
interesting problem.

What happens if I don't build the Ember application at all?

For one, I still need Node.

Discourse does some of its Markdown processing in JavaScript on
the server. I found it particularly amusing that one of the things
I needed to do to run my Ruby application without its JavaScript
frontend was install the JavaScript dependencies.

Anyway, I put together an experimental
[fork of Discourse](https://github.com/ducks/discourse-headless)
where I can set `DISCOURSE_HEADLESS=true` at build time and at
runtime and serve my own frontend. Leave it unset and you get
the usual Discourse application.

Conveniently for me, Loïc Guitaut had already built
[JSON:API Kit](https://github.com/discourse/discourse/pull/42306)
into Discourse and added support for
[API versioning](https://github.com/discourse/discourse/pull/43084).

I used that work in my fork to answer some fairly mundane
questions. Who's logged in? Which categories can I see? Can I
reply to this topic? Has anyone said anything since I opened it?

At some point I was going to have to build a frontend.

## We have Reddit at home

I thought it'd be funny to show someone a conversation taking
place on what appeared to be Reddit, minimize the window and
have the same conversation sitting right behind it in Discourse.

So I built [Relay](https://github.com/ducks/discourse-relay)
in SvelteKit.

[![Relay showing the Outdoors discussion Camped above the clouds for the first time, with an illustration of the ridge and replies below it.](/images/2026/discourse-in-minecraft/relay-topic.png)](/images/2026/discourse-in-minecraft/relay-topic.png)

I populated a local Discourse instance with some test users
and a bunch of topics. The mountain illustration is part of
Relay. The discussion about the availability of water on a hiking
trail is taking place on my Discourse instance.

I recorded a little demo with two accounts replying to each
other. You could reply in Discourse and watch the comment show
up in Relay and vice versa.

Which, incidentally, is a pretty terrible way to demonstrate
that you can run Discourse without Ember. I had Ember running
right there in the other window.

I tested that separately with the Ember build removed.

The more I thought about it, though, if I could make Discourse
look like anything I wanted, why the hell was I making it look
like Reddit?

## It's 2005 and I have a signature

Of all the forum software I've used over the years, I probably
spent the most time on vBulletin.

I wanted the blue gradients. I wanted to know when you joined
the forum and how many times you'd posted. I wanted a little
folder to tell me if something had happened since the last time
I looked at the folder.

[htmxBulletin](https://github.com/ducks/discourse-htmx-bulletin)
is a Sinatra application that renders ERB templates and uses
HTMX for things like navigation and liking posts.

[![The same camping thread in htmxBulletin with blue gradient headers, avatars, join dates and post counts to the left of each post.](/images/2026/discourse-in-minecraft/htmx-bulletin-topic.png)](/images/2026/discourse-in-minecraft/htmx-bulletin-topic.png)

I was able to turn off JavaScript in the browser, log in and
start a new topic in Discourse.

I think that might be my favorite part of this entire experiment.

Of course, once you've gone through the trouble of recreating
vBulletin, you're really only a few shades of blue away from
phpBB 2. I called this one
[discourseBB](https://github.com/ducks/discourse-bb).

[![The discourseBB forum index in the style of phpBB 2's subSilver theme, with topic counts, last posts and the familiar Who is Online box.](/images/2026/discourse-in-minecraft/discourse-bb-home.png)](/images/2026/discourse-in-minecraft/discourse-bb-home.png)

I was also several projects into this endeavor and hadn't
written any Rust yet, so I built a Hacker News clone with
Axum and Askama called
[Technocrat Times](https://github.com/ducks/discourse-technocrat-times).

[![Technocrat Times showing the camping discussion as a Hacker News-style comment tree.](/images/2026/discourse-in-minecraft/technocrat-times-topic.png)](/images/2026/discourse-in-minecraft/technocrat-times-topic.png)

There's a field on the third post in that topic called
`replyToPostNumber`. Its value is 2.

In Technocrat Times that's enough information to put the answer
about the water crossing underneath the question about the trail
and indent it. In htmxBulletin it's the third post on the page
and you get to find out how many times fernwood has posted
since December.

I didn't have to migrate a single post to do any of this.

## Then things got a little weird

Back in June I [put a game inside Discourse](/blog/2026/discourse-manager-community-sim/).

What if I put Discourse inside a game?

I was thinking about a town square with a bulletin board.
You walk up to it and somebody's looking for help building
a castle. You go to work the next morning, open the forum
in your browser and find out who's going to help you build
the castle.

I have no idea what people do in Minecraft.

I wrote a [Paper plugin](https://github.com/ducks/discourse-minecraft)
that fetches the ten most recently active public topics every
30 seconds and turns them into pages in a book. The idea was
that you'd right-click a sign that said `[Forum]` and the book
would open.

I got Java installed, got the server running, loaded the plugin
and verified I could generate the book pages from ten topics
on my forum.

Then I installed Prism Launcher, went through the Microsoft
login process and fixed an issue with my desktop not knowing
what to do with a `prismlauncher://` URL.

I was now the proud owner of a Microsoft account.

Still didn't own Minecraft.

## Open source to the rescue

Luanti, formerly Minetest, is an open source voxel game engine.
I installed it along with Minetest Game and wrote
[a little Lua mod](https://github.com/ducks/discourse-luanti).

Here's my town square.

[![A wooden noticeboard with six paper notices between two lamps and red flowers in Luanti.](/images/2026/discourse-in-minecraft/luanti-plaza.png)](/images/2026/discourse-in-minecraft/luanti-plaza.png)

It's a small town.

Right-click one of the pieces of paper.

[![The Luanti town noticeboard open over the game world, showing public Discourse topics, authors and reply counts.](/images/2026/discourse-in-minecraft/luanti-topics.png)](/images/2026/discourse-in-minecraft/luanti-topics.png)

And here's the same damn camping trip.

[![Topic 43 open inside Luanti with all five posts, including the question about the north side of the ridge and the reply about the water crossing.](/images/2026/discourse-in-minecraft/luanti-discussion.png)](/images/2026/discourse-in-minecraft/luanti-discussion.png)

See the ridiculous number after the question about the tripod?
Scroll back up to the Relay screenshot. It's there too.

I hadn't really given much thought to the aesthetic value of
a millisecond timestamp when I was testing replies. Turns out
it's a pretty convenient way to identify a particular forum
post in a video game.

The whole conversation is topic 43 in my local Discourse
database. Here's how the game requests it from my fork.

```http
GET /api/discussions/43?include=posts HTTP/1.1
Accept: application/vnd.api+json
Api-Version: 2026-08-31
```

The mod takes the HTML Discourse has already generated for
each post, strips out the markup and sticks the text in a
Luanti formspec. It's read-only, shows the first page of
public posts and has a refresh button.

There's something particularly entertaining to me about
spending all this time figuring out how to make it easier
to build a custom UI for a forum and ending up with a
bulletin board.

## Where do you put the forum?

If you'd asked me a few days ago where I'd put a forum for
a game, I probably would have said `forum.example.com`.

I'd still put it there.

I'd also put it in the town square.

The part I find interesting is how little of Discourse I
needed in the game for that to be useful. I don't particularly
want to review a flag queue standing in the woods. I can do
that in the regular Discourse UI. I might, however, like to
know if anyone responded to my post about the castle.

There's still quite a bit of work involved in making this
generally useful. An Ember plugin that adds a button to a
post isn't going to magically figure out where to put that
button in a video game. And if I want to let someone reply
from inside the game, I'm going to have to figure out which
Discourse user is standing in front of the sign.

For now, if you'd like to experiment with it, the
[headless setup instructions](https://github.com/ducks/discourse-headless/blob/headless/docs/HEADLESS.md)
are in my fork.

Anyway, if any of you own Minecraft, I'd love to know if
the book opens.
