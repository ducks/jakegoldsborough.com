---
title: "Zoned, Part 1: TOML? More like TownL"
date: 2027-01-02
description: "I have a town with 109 vacant homes and 14 households with nowhere to live. I fixed the housing problem and now I have 122 vacant homes."
taxonomies:
  tags:
    - zoned
    - rust
    - simulation
    - experiment
extra:
  series: "Zoned"
---

I've written [two](@/blog/2026/i-wanted-docker-compose-for-the-decentralized-internet.md)
[blog posts](@/blog/2026/the-moist-suite-of-freenet-tools.md) about all
the shit I've built trying to publish the municipal records of a fictional
town called Placeville.

Apparently I haven't written one about the town.

Which is a little unfortunate because I could use some help figuring out
where the hell I'm going to put these people.

| Placeville, 2026 | |
| --- | ---: |
| Households | 208 |
| Housing units | 303 |
| Vacant units | 109 |
| Households without a home | 14 |

I work in infrastructure. Generally speaking, if I have 14 things waiting
to be scheduled and 109 places to put them, I'm about to learn something
about the 14 things.

## Can I get a code review on this grocery store?

I wanted to see if I could describe a city the way I describe the
infrastructure I run my applications on.

I'd like to be able to check my town into git. You could clone it, build
a grocery store and send me a pull request. I'd be particularly interested
in what the hell you'd put in the diff.

Here's a little bit of [Placeville](https://github.com/ducks/zoned/blob/main/examples/placeville-life/Zoned.toml).

```toml
[city]
id = "placeville"
name = "Placeville"
seed = 42

[boundary]
min = [-650, -480]
max = [650, 480]
```

I'm calling the language TownL. It uses TOML for the syntax.
[Zoned](https://github.com/ducks/zoned) is the compiler. It's written in Rust.

One of the nice things about being able to check a town into git is I
can tell you exactly when I added a railway station.

One of the problems with that is I'd really like the railway station to
be considerably older than git.

## How far back does git log go?

![Placeville in 1890 with the railway and the first two buildings at Station Row](/images/2027/zoned/placeville-1890.svg)

Placeville was founded in 1890. It has a regional railway, a ticket hut
and a post office. The first entry in
[the town's history](https://github.com/ducks/zoned/blob/main/examples/placeville-history/history/1890-founding.toml)
includes the following bit of information.

```toml
description = "The first surveyor marks the origin with a borrowed umbrella."
```

I put that in there.

Seven years later we get twelve cottages and I can start putting people
in them.

[![The 1897 survey, zoomed in on twelve Mill Cottages beside Station Row and the railway.](/images/2027/zoned/placeville-1897.png)](/images/2027/zoned/placeville-1897.png)

The simulation runs a year at a time. I can tell it when to lay a street,
open a business or tear down a building. I can also give it a handful of
people I'd like to be able to follow around town. Most of the people in
Placeville are generated.

Here's [a particularly productive year](https://github.com/ducks/zoned/blob/main/examples/placeville-history/history/1940-expansion.toml)
for the local construction industry.

```toml
[[events]]
id = "plat-garden"
year = 1950
priority = -10
[events.action]
type = "district.establish"
district = { id = "garden", name = "Garden Terrace", min = [20, -370], max = [470, -170], columns = 5, rows = 2, zoning = "residential" }
homes = true
```

I particularly like `homes = true`.

[![The 1950 survey shows Garden Terrace filling ten blocks in the southeast corner of Placeville.](/images/2027/zoned/placeville-1950.png)](/images/2027/zoned/placeville-1950.png)

Zoned divides the district into blocks, lays out the lots and puts homes
on them. Each one gets an ID. The IDs are a little unwieldy but they
have the fairly useful property that if you and I both build Placeville
we can have a conversation about the same house.

```text
garden:block:3:0:lot:1:0:home
```

Margaret Holloway lives there.

## How do you know that?

From a checkout of Zoned, with Rust and Make installed, you can do this.

```sh
make placeville-life
target/release/zoned -C examples/placeville-life inspect citizen margaret-holloway --year 1975
```

```text
Margaret Holloway · margaret-holloway · 1975
Born 1948 · age 27 · Resident
Household mill-family · garden:block:3:0:lot:1:0:home unit 1
Employed mainline-coffee · 631 s walking
Groceries mandatory_limit · coffee mainline-coffee · 631 s walking
```

Margaret is one of the people I put in the file. I gave her a name, a
year of birth, a household and a preference for walking eight minutes.

I didn't sit down and decide it should take her ten minutes and 31
seconds to get to work. There's a coffee shop at 124 Railroad Avenue,
she got a job there and that's how long it takes to walk there from
her house along the streets in Placeville.

It takes her exactly as long to get a cup of coffee.

[![Margaret Holloway selected in the 1975 atlas, with her 631-second walk from Garden Terrace to Mainline Coffee.](/images/2027/zoned/placeville-1975.png)](/images/2027/zoned/placeville-1975.png)

![Placeville in 2026 at the same scale as the 1890 survey, with Garden Terrace in the southeast](/images/2027/zoned/placeville-2026.svg)

Here's [something else I put in a file](https://github.com/ducks/zoned/blob/main/examples/placeville-history/history/2010-modern.toml).

```toml
[[events]]
id = "reuse-home"
year = 2022
[events.action]
type = "building.change_use"
building = "garden:block:3:0:lot:1:0:home"
use = "commercial"
```

Recognize the address?

There are seven people living there in 2022. When the building changes
use, Zoned goes looking for another place for all seven of them to live.

Most of the homes in Placeville hold five people.

## Have you tried increasing the limit?

By 2026 there are 556 people in town. I went through the 14 households
that couldn't find a place to live.

Eight of them have six people. Four have seven. Two have eight.

There is exactly one home left in Placeville that can accommodate
more than five people. It's one of the original mill cottages.

Somebody lives there.

There's a [little experiment](https://github.com/ducks/zoned/blob/main/crates/zoned/examples/scenarios.rs)
you can run with `make scenarios`. It builds another copy of Placeville
with an addition to East Bank and a pedestrian connection to the rest
of town. We get 27 more units out of the deal. Sixteen of them are in
one building.

```toml
"bank:block:0:0:lot:0:0:home" = {units=16, capacity=10}
```

I was curious how much work that `10` was doing so I ran it a few more
times.

| People per unit in that building | Vacant units in town | Households still looking |
| ---: | ---: | ---: |
| 5 | 136 | 14 |
| 6 | 128 | 6 |
| 7 | 124 | 2 |
| 8 | 122 | 0 |
| 9 | 122 | 0 |
| 10 | 122 | 0 |

At five I've managed to build an entire neighborhood nobody moves into.

At eight everybody has a place to live and I have 13 more vacant units
than I started with.

There are some fairly generous assumptions involved in my ability to
solve a housing shortage by editing one integer. I can put eight people
in a unit without making the building any bigger. Nobody has to come up
with first and last month's rent. The household has to stay together.

Still, I can change that number, run 137 years of history again and
find out who got the second apartment.

## Unit 2

Margaret's household is up to eight people by 2026. In the version with
the ten-person apartments they get unit 2 in the new building in East Bank.

I went and looked at their groceries.

In 2021 both grocery stores were farther away than somebody in the
household was willing to walk. In 2022 the reason changes from
`mandatory_limit` to `no_origin`. You need somewhere to start the walk.

Now they've got a place to live again and both grocery stores are too
far away.

I know where one of them is.

```toml
[[events]]
id = "east-grocery"
year = 2023
[events.action]
type = "business.relocate"
business = "grocer"
building = "garden:block:3:0:lot:1:0:home"
```

I put the fucking grocery store in Margaret's house.
