---
title: "Airports V2, Part 4: I Saved One Whole Second"
description: "I made two planes 112 seconds late, saved a second at PDX, and finally got Shadow Tower to tell me exactly how I broke the airport."
date: 2026-12-21
taxonomies:
  tags:
    - ai
    - simulation
    - aviation
    - rust
extra:
  advent:
    year: 2026
    day: 21
  series:
    - "Airports V2"
    - "I can't believe it's not engineering! 24 days of Jake"
---

I made the airport faster.

By one second.

I was actually pretty happy about this. I had six planes trying to leave
Portland International Airport, and I had already tried eight different ways
of prioritizing them. The dumb thing I started with was doing just fine.

Then I let the computer leave a plane at the gate for an extra 15 seconds.

That did it. A whole second.

I probably should have looked at what happened to the individual planes
before getting excited about this.

## What did I just make faster?

The last plane left at exactly the same time in both runs.

Well, shit.

For this experiment I'm counting the time from when each flight is released
until it leaves my little simulated world. A departure pushes back, taxis,
takes off, and flies out to a handoff point. I add up those times for all six
flights. A second here is a simulated second.

The first schedule took 3,648 seconds that way. Holding the departure at C14
for 15 seconds brought it down to 3,647. Both runs finished at tick 889.

I have the event history for each flight, so I went back and compared when
they reached the handoff point. Three of them changed.

| Flight from | Original | With C14 held |
| --- | ---: | ---: |
| C14 | 440 | 552 |
| C10 | 552 | 664 |
| C20 | 664 | 439 |

C20 got out 225 seconds earlier.

C14 and C10 each got out 112 seconds later.

225 - 112 - 112 = 1.

I think I know which flight I'd like to be on.

The part I like about this is C10. I didn't ask the controller to hold C10.
I didn't change its release time or give it a longer taxi route. I asked it
to leave somebody else at the gate for a few seconds.

So now there's a limit I can put on how much later *any* flight is allowed
to finish compared to the original schedule. That includes the poor bastard
at C10.

I tried the six departures again with a 15-second limit. This time I also
let the scheduler try holding two planes at once. It evaluated 32 schedules,
threw out ten for exceeding the limit, and picked the one I started with.

Excellent. I've written considerably more Rust to get the same answer.

## Can we just sit here for a second?

Last time I was pretty pleased with myself for getting an incoming plane to
fly in circles while it waited for somewhere to park.

Then I started wondering how often I was going to make it fly the whole damn
circle because I let somebody take off a second too early.

I made a little two-flight test for this. The timings are deliberately silly.
I want to be able to work out what should happen without having to watch a
plane taxi across Portland first.

At tick 5, the departure is ready to take off. The runway is free. It needs
three ticks to use it.

At tick 7, the incoming flight reaches the point where it can start its
approach.

You can probably see where this is going.

At tick 8, the runway is free again. The controller clears the arrival to
land. The plane is already one second into a 180-second holding loop, and
the rule I was so happy about last time says it has to finish the loop.

I gave it permission to land almost immediately. It still has 179 seconds
of flying around in a circle to do.

What happens if I leave the runway empty for those two seconds?

The arrival gets cleared at tick 7. It lands and gets off the runway. At
tick 12 the departure gets to go. Both flights are done by tick 21. In the
first run the arrival finally parks at tick 195.

That is a pretty good return on two seconds of doing absolutely nothing.

It also depends on the particular rules I gave this airport. I can make
the departure the better choice by giving the arrival a sufficiently long
runway exit. There's a test for that too.

## Oh good, another plane

I had the scheduler try those little gaps in the runway schedule and keep
the best one. Then I added another departure and another arrival.

This is apparently how I test software now.

Something neat happened. In the original run, the first arrival had already
been cleared to land while it was circling. It owned the runway. There was
no takeoff at tick 30 for the scheduler to do anything about.

Once I fixed the first decision, there was.

Now the second departure was ready at tick 30 and the second arrival was
coming in at tick 32. Same problem all over again. I could point right at the
second place to wait. It hadn't existed when I went looking for it.

So I started keeping the simulation state up to the decision I'm looking at.
I can try letting the departure go, try waiting for the arrival, and run the
rest of the schedule from there. Once I pick one, I look for the next
conflict in the schedule I just created.

| Four fictional flights | Combined time | Last flight finished |
| --- | ---: | ---: |
| Change the priority order | 588 | 220 |
| Leave one gap | 245 | 220 |
| Look again after each decision | 72 | 46 |

Those are ticks. I'm counting arrivals through parking and departures through
handoff. The worst delay I gave any one flight was seven ticks. Change that limit to six and I get the original schedule back.

I built a particularly friendly example for a program that knows when the
next plane is coming. I gave it the schedule.

How'd it do with the actual mapped routes?

Six departures, two arrivals, 12 priority orders, and one opportunity to
leave a gap. Same result as the original script. Everybody finished by tick
1647.

## Wasn't there supposed to be an AI in here?

Yes. I started this whole thing wondering if I could get an AI to do air
traffic control.

I did run Particle-1 on that eight-flight PDX scenario. It took 26 model
calls, got all six departures out, and parked both arrivals. It matched
the scripted controller's completion tick and total recorded clearance
waiting time.

The experiments with leaving gaps and holding planes at the gate are local
runs with code making the decisions. I can try a bunch of schedules, check
the journals, and go digging through the results without asking a model
anything.

Back in Part 2, the model did better than my first script at avoiding
requests that couldn't possibly work. Then I gave the script enough
information to do that too.

I keep coming back to that comparison. If I want to say the model made a
particularly good decision, I'd like to know how much code it takes to make
the same decision without it.

Also, I now have a fairly specific follow-up question for a controller that
tells me it saved a second.

## How many planes can I put in this thing?

I kept the two incoming flights and started sending more departures out of
the same six stands. The next batch becomes eligible 90 simulated seconds
after the first. If a plane is still using the stand, its replacement has
to wait to appear.

Eight flights worked. Nine, ten, eleven, twelve. Everybody got where they
were going.

Thirteen broke it.

At tick 1387, an aircraft taxiing out from C12 and an aircraft taxiing in
were both stopped. Here's what each one needed to move.

| Flight | Waiting for | Reserved by |
| --- | --- | --- |
| FLIGHT_C12_W1 | `taxi/5/71` | INBOUND_1 |
| INBOUND_1 | `taxi/5/70` | FLIGHT_C12_W1 |

Those are two little squares of my simulated airport. The names are grid
coordinates. Please don't ask anybody at PDX for directions to taxi slash
five slash seventy-one.

In Part 3 I reserved the whole trip from the runway to the stand before
letting an arrival land. I've since relaxed that. The plane still needs its
stand and enough room to get off the runway. As it taxis, it reserves enough
pavement ahead of it to brake and leave a gap. Other aircraft can use the
pavement it releases behind it.

That lets a line of planes taxi along the same route. It also let these two
get close enough that each needed a piece of the other one's reservation
to continue.

I can wait a very long time for that to sort itself out.

The simulator detects the circular wait and stops the run. I tried the
scheduler that looks ahead for arriving aircraft too. Same two planes, same
two squares, same tick. The runway planner had done about as much as it was
going to do for a traffic jam on a taxiway.

This tells me something about my routes, the space I reserve around a plane,
and the order I let these particular flights move. It would be a little
premature to call Portland and let them know they can only have twelve planes.

## Can AI run air traffic control?

I have no idea.

I can tell you that a model has gotten eight fictional flights through my
version of PDX. I can also tell you how to make a perfectly ordinary piece
of software leave two of them staring at each other indefinitely.

When I started Shadow Tower I wanted to hear the controller talk to the
pilots. I was pretty excited when I got a computer to ask another
computer for permission to leave a parking spot.

Now I want to back up the simulation a few minutes, leave one of those
planes where it was, and see if I can get both of them home.

That's the bit I want to hear on the radio.

Which one of them should I have told to wait?
