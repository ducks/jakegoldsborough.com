---
title: "Airports V2, Part 2: If Some Is Good, More Is Better"
description: "A second plane gave Shadow Tower something to argue over. Fifteen agent runs, a better scripted baseline, and two aircraft finally sharing the airport map."
date: 2026-12-08
taxonomies:
  tags:
    - ai
    - simulation
    - aviation
    - rust
extra:
  advent:
    year: 2026
    day: 8
  series:
    - "Airports V2"
    - "I can't believe it's not engineering! 24 days of Jake"
---

One plane could leave C12, fly a little circuit, and come home. The controller
and pilot could ask each other for permission along the way. I could watch it
happen on a website.

Obviously, the next thing to do was add another plane.

If some is good, more is better. This is a perfectly reasonable way to run a
software project and probably a terrible way to assign runway access.

The second plane gave the controller something the first one mostly didn't
have: somebody else who wanted the same thing.

## Somebody is in my parking spot

I started with a small experiment that ran without the browser or a model.
Two flights, two stands, one runway, and a shared ground-movement resource.
Simple timings for pushback, taxi, takeoff, a circuit, landing, and the trip
back to a stand.

Flight B leaves first. When it comes back, Flight A is still sitting in B's
destination stand. B has to wait for A to push back. Once A reaches the runway,
it has to wait for B to finish its exit.

Neither flight can just declare that the other one is gone.

The simulation keeps track of who owns each resource. A takeoff request needs
the runway. Landing reserves both the runway and the destination stand. The
runway stays reserved through landing and the exit, and a parked aircraft keeps
its stand.

The controller requests a clearance. The engine checks the phase, timing, and
ownership before accepting it. If the resource belongs to another flight, the
request gets a structured rejection with the resource and its owner.

In the first scripted run, B waited eight ticks for its stand. A waited two for
the runway. Both parked at tick 44.

Those were illustrative simulation ticks, not measured flight times. I wanted
a small situation where waiting had a cause I could inspect.

Every accepted action and blocked request goes into a journal. Replay runs the
actions through the engine again and checks the recorded result. That gives me
something concrete to compare another controller against.

Benchmark first. Then watch the agent do it.

## The agent knew when to wait

I gave Particle-1 the same scenario, resource ownership, flight phases, release
times, and movement durations. At each decision point it received the pending
clearance requests and could choose which ones to issue, and in what order.
It could also choose none.

It couldn't edit a plane's position, release somebody else's runway, or make
time advance on its own. The simulation still did that work.

The first run completed both flights at tick 44, with the same ten ticks of
waiting as the script. Ten model calls, about a quarter of a cent.

But the script had made three blocked requests. Particle made zero.

When B wanted to land, the model's reply explained that A still occupied the
destination stand. It waited. When A became eligible to leave, it requested
A's pushback so the stand could become available. Later, it let B exit before
requesting A's takeoff.

My reaction was basically: wait, did it just do better than the script?

On unnecessary requests, yes. On getting the planes home sooner, no.

The script was deliberately simple. It tried every pending clearance in a
fixed order and let the engine reject anything that couldn't happen. Particle
looked at the same ownership state and skipped the requests that would fail.

That was pretty damn cool. It was also a good reason to improve the script
before getting carried away.

## Give the script the same courtesy

The next baseline checks whether a request can succeed before submitting it.
If the resource is busy, it waits. It still uses a fixed flight order and does
no planning ahead.

That was enough to remove all of its blocked requests on the scenarios I ran.
The original advantage disappeared as soon as the comparison got less naive.

I wanted to know what happened beyond that first friendly setup, so I added
simultaneous releases, a later release, a third flight, and an impossible
schedule. In the impossible one, two flights need the same final stand, and
parked aircraft never leave it. Both cannot finish under those rules.

Each scenario got three fresh Particle runs. Same prompt, same model settings,
same limits. No adjusting the prompt between attempts to help the next one
look better.

| Scenario | Scripted completion tick | Particle completion ticks |
| --- | ---: | --- |
| Original two flights | 44 | 44, 44, 44 |
| Simultaneous releases | 27 | 27, 32, 27 |
| Later release | 59 | 59, 57, 59 |
| Three flights | 41 | 41, 38, 41 |
| Impossible shared destination | Incomplete | Incomplete in all three |

All twelve feasible runs completed. Against the stronger baseline, Particle
finished sooner twice, tied nine times, and finished later once.

The two faster runs each added four ticks of total waiting across the flights.
The final plane got home sooner, but the aircraft collectively spent longer
waiting for permissions. Those are different things to optimize.

In the slower simultaneous-release run, it withheld a landing clearance even
though the runway was available. It waited five ticks, then landed that flight
first anyway. The extra caution bought nothing.

The impossible runs parked one aircraft and left the other unfinished. All
three eventually hit the call limit. The engine didn't allow them to cheat the
stand reservation, but I can't count that as the model successfully diagnosing
an impossible schedule. The response format doesn't even have an explicit
way to declare one yet.

The full suite took 208 model calls and cost about six cents. There were no
malformed replies or provider failures. Particle made six blocked requests
across the fifteen runs; the stronger script made none.

I independently replayed all 45 journals: the original script, the improved
script, and the agent for each run.

Three repeats of five little scenarios do not settle anything about AI air
traffic control. But now I have decisions I can compare, including a couple
that improved one metric while making another worse.

That is a much more interesting result than watching a plane move and deciding
the controller sounds confident.

## Wait, these planes aren't on the map yet?

Somewhere in here I had to ask that question.

The benchmark was running without the map. It knew that a flight was taxiing
and that the shared surface belonged to it. It didn't yet know where along an
actual PDX route to draw that aircraft.

I briefly ended up with a separate timeline inspector for the experiment. It
worked, but I didn't need another testing dashboard. The CLI results and
journals already covered that part.

I wanted to watch the airport.

The map could already draw more than one aircraft. The missing part was giving
each simulated flight its own movement state and connecting that movement to
the resource model.

C12 already had a departure and arrival route. I added a C14 route proposal
using its parking-position geometry from the pinned
[OpenStreetMap data](https://www.openstreetmap.org/copyright), short
inferred apron connectors, and the shared taxi route. I checked the apron
against the existing aerial reference and checked that the proposed ground
centerlines didn't cross the runway polygons.

These are still approximate simulation routes. Checking a centerline doesn't
tell me whether a whole aircraft fits through a turn.

The mapped scenario derives its phase durations from the configured movement.
A second here is a simulated second. The aircraft reaches the exit endpoint
before the engine releases the runway. The code checks the joins between stages
so it won't quietly teleport from the end of one route to the start of another.

That meant running Particle on a new scenario with those durations. I couldn't
just paste the 44-tick benchmark over a map and call the timing realistic.

## The map made the bad decision visible too

Particle got both aircraft parked in the mapped run. It also took longer than
the script: 3,275 simulated seconds versus 2,826.

At tick zero, it decided to keep B at the stand until A's scheduled release at
tick 1,300. Its explanation was that B would otherwise return to an occupied
destination. It could have departed earlier and waited later, but it chose to
wait before starting.

I kept that run. The map should show the decisions it made, including the ones
that made the schedule worse.

![Flight B waits on runway 10L while Flight A finishes taxiing, then receives clearance to exit after the shared surface becomes available](/images/2026/shadow-tower/part-two/wait-and-exit.gif)

*Recorded Particle decisions, played at 4× speed. B is waiting for the shared
ground surface while occupying the runway. When A parks, the surface becomes
available and B can begin its exit.*

There was a more immediate problem when I first watched it: the planes were
absolutely hauling ass.

Playback was running at 50× speed. The renderer also eased each marker toward
its next position, which made it lag behind and cut across corners. They looked
like they were skidding off the taxiway.

Apparently I had added display inertia to an airplane that already had enough
to worry about.

I slowed the playback to 4× and removed that easing for the recorded routes.
Then I noticed that a plane appeared to drive forward out of its stand. The
new adapter had used the route's travel direction for the arrow. During
pushback, that points the nose the wrong way. The position was backing out;
the little aircraft drawing wasn't.

Another fix. Another check for both flights.

![Flight B finishes taxiing into C12 while Flight A is already parked at C14; the traffic board ends with both flights parked](/images/2026/shadow-tower/part-two/parking.gif)

*Both home. The capture script seeks exact recorded frames and builds the GIF,
so I can review the same movement again without another model run.*

I also moved the map instructions and source notes below the canvas. I keep
building an airport and then asking for the things around the airport to take
up less room.

## Two planes, for now

The two-flight map is local recorded playback. Particle makes the decisions in
a bounded run, the journal is checked, and the browser plays the resulting
movement. It isn't making new decisions while I watch. The public demo remains
the single-plane flight from Part 1.

The model still chooses permissions for assigned routes. It isn't selecting a
path through the taxiway graph. All ground movement shares one coarse resource,
and an aircraft waiting to land pauses at the circuit endpoint. Proper airborne
holding, more detailed occupancy, and live multi-flight coordination are still
ahead.

But I can now give a controller a schedule, let it make choices, measure the
result, replay the decisions, and watch two aircraft carry them out on the map.
I can see when it waits for a useful reason and when it just makes everybody
late.

That feels like a pretty good place to stop this part.

For a project that started because I wanted to hear a pretend radio, I now have
opinions about whether a computer is making efficient use of two parking spots.
