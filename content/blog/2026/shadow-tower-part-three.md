---
title: "Airports V2, Part 3: Actually, Sometimes Less Is More"
description: "Six departures, an incoming flight, and a parking spot that isn't enough. Shadow Tower learns to keep moving by telling a plane to wait."
date: 2026-12-16
taxonomies:
  tags:
    - ai
    - simulation
    - aviation
    - rust
extra:
  advent:
    year: 2026
    day: 16
  series:
    - "Airports V2"
    - "I can't believe it's not engineering! 24 days of Jake"
---

Last time, I said if some is good, more is better. Turns out that's not always
what you want to hear from air traffic control.

Naturally, I added more planes anyway.

Shadow Tower now has a local scenario with six departures from different stands
and a separate incoming flight. The incoming plane needs somewhere to land and
park. The departing planes are using some of the pavement it needs to get there.

I can watch the arrival fly circles while the airport sorts itself out.

That sounds like a joke about flight delays. It is also a fairly good description
of the next experiment.

## The airport was one big occupied sign

At the end of Part 2, all ground movement shared one coarse resource. If one
flight owned the surface, another couldn't use it.

That was useful for getting two flights to respect each other. It was also a
pretty blunt description of an airport. A plane near one stand doesn't occupy
every taxiway just because it is taxiing.

I started breaking the configured ground routes into smaller sections. The
simulation tracks occupied and reserved sections, with aircraft dimensions and
clearance margins included in the footprint. Now two routes can share some
pavement without being treated as the same route everywhere.

Then I connected those movements into a graph.

A pushback leads to a taxi movement. That leads to a runway. Other movements
share sections of the route, or need the same stand. Those relationships are
available to the controller alongside the current ownership and clearance
checks.

I had been asking whether the model could just know how the airport connected.
This gives it something concrete to inspect. It doesn't have to infer a shared
taxiway from two little arrows on a map.

The routes are still assigned in advance. The model chooses permissions and
sequencing; it doesn't invent a path through PDX or steer the aircraft around
a corner. The engine checks the requested movement and updates the state.

But the thing it checks is becoming a much more useful description of an airport.

## Cleared does not mean gone

More planes also found a fairly ordinary misunderstanding.

In an earlier six-departure run, Particle issued a takeoff clearance and included
other ground clearances in the same decision. Some of those requests depended
on the departing aircraft having already moved out of the way.

It hadn't. It had just received permission to move.

The engine rejected three requests. The flights still completed, but that gave
me a specific problem to inspect: the model was treating a clearance earlier
in the batch as though the movement had already finished.

I made the timing explicit in the controller instructions. All requests in a
batch happen at the same simulation tick. Clearing a flight for takeoff doesn't
instantly remove its footprint from the taxiway.

The follow-up run completed with zero rejected requests. It used the same
accepted-clearance timings as the first run, so this didn't make the airport
faster. It removed three requests that couldn't work.

One run before and one after isn't enough to call that solved forever. But it
is a useful correction I can explain without guessing what the model meant.

## Somebody else is coming home

The next addition was an independent arrival.

This flight doesn't start at one of my stands and return from a little circuit.
It enters the scenario airborne, follows a configured inbound path, and reaches
a holding loop. Meanwhile, the departures are trying to leave.

And it actually flies the loop. The aircraft keeps moving around a synthetic
circle instead of stopping at a point in the sky until the runway becomes free.

Particle can issue a Hold instruction or request landing. Without an accepted
landing clearance, the simulation keeps the aircraft circling. It doesn't need
the model to remember to keep the wings moving.

If landing is cleared partway around the loop, the aircraft finishes that loop
before beginning its approach. There is a difference between receiving the
instruction and reaching the place where it can carry it out.

Apparently that distinction keeps coming up.

This is a deliberately simple circular hold and configured final approach. I
haven't implemented a published racetrack hold, airborne separation, or a
go-around. There is enough here to test waiting and release without pretending
I have modeled every reason an aircraft might need another trip around.

## An empty stand isn't enough

The latest test starts with C12 occupied. Its departure isn't released until
900 simulated seconds into the run. The incoming flight arrives much earlier
and needs C12 as its destination.

So it waits.

At tick 967, the departing aircraft releases the stand.

Great. Parking spot available. Bring it in?

Not yet.

Landing in this version reserves the runway, the destination stand, and the
whole configured exit and taxi-in route. Other traffic can still block that
route after the stand itself becomes available.

That's conservative. It reserves ground resources while the arrival is still
in the air, including while it finishes a holding loop. I may make that less
restrictive later. For this experiment, the rule is explicit and applies to
both the scripted controller and the model.

Particle first received an allowed landing assessment at tick 1586 and issued
the clearance then. The plane finished its loop, began final approach at 1720,
and parked at C12 at 2436.

![The recorded arrival circles in its holding loop, receives landing clearance, finishes the loop, lands, and taxis into C12](/images/2026/shadow-tower/part-three/hold-to-parking.gif)

*The same Particle run, replayed at 32× speed. C12 is already free when this
clip starts, but the arrival still needs the runway and taxi route. The view
cuts closer for taxi-in and pauses on the parked aircraft. No new model calls.*

I like that sequence more than I expected to.

The parking spot became free. The airport still wasn't ready. Then the remaining
resources became available, and the controller let the flight come in.

I can point to the events that made each decision possible.

## Waiting has a result now

I ran this recovery case with an offline policy first, then gave the same
scenario to Particle. The benchmark checks that the occupied stand actually
appears as a landing blocker, that its occupant releases it before landing
clearance, and that the arrival eventually parks.

There is also a case where C12 stays occupied beyond the test horizon. That one
is supposed to finish incomplete, with the arrival still holding. Eventually
parking isn't the correct outcome for every schedule I can write down.

In the recovery trial, Particle completed all six departures and parked the
arrival with zero rejected requests. It matched the resource-aware scripted
baseline's finish time and total recorded waiting time.

The run took 38 model calls and cost about four cents.

There were 42 accepted clearances, but 22 were Hold acknowledgments. The actual
movement-clearance count was 20, the same as the baseline. Counting every
instruction as progress would make a controller that keeps saying "wait" look
suspiciously productive.

All three journals--the simple script, the resource-aware script, and Particle--
passed replay verification. That checks the recorded actions against the
simulation again. It doesn't establish that the simulation captures every
constraint of a real airport.

This is one successful model trial. The useful thing is that I now have a
repeatable situation with an observable blocker, a release, and an expected
recovery. I can run another controller through it and compare what happens.

## Still a little airport

These multi-flight experiments are local. The map plays recorded decisions;
it isn't making fresh model calls every time I watch. The public demo is still
the single-plane flight.

I haven't trained an ATC model. I am building somewhere to try decisions, record
what they did, and check them afterward. That is already giving me more
interesting questions than whether the pretend controller sounds convincing.

Can it recognize that a clearance will fail? Can it wait without getting stuck?
When the thing it was waiting for changes, does it get moving again?

I wanted more planes because I wanted to see the airport do more things.

Now one of my favorite things it does is tell a plane to keep flying in circles.
