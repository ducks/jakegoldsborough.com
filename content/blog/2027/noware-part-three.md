---
title: "Noware, Part 3: Nothing Under Load"
date: 2027-01-01
description: "It took Kubernetes 63 seconds to run my application 100 times. I got that down to a little under 10 seconds by running it 1,000 times."
taxonomies:
  tags:
    - rust
    - docker
    - kubernetes
    - experiment
    - moist
    - oss
extra:
  series: "Noware"
---

I got Kubernetes to run my application 100 times in a little over a
minute.

I was hoping to get that down under 10 seconds.

I did. I ran it 1,000 times.

## How many nothings per second?

I ended the last post having done a fair amount of work to make sure
I was only running one copy of [Noware](https://github.com/ducks/noware)
at a time. I called that one Nothing at Scale.

I've since increased the size of my customer base to eight.

Here's what they're all trying to run.

```rust
fn main() {}
```

Each customer gets to make one request at a time. As soon as I get
an exit code back and check that the program didn't write anything
to stdout or stderr, that customer would like to run it again.

I have two CPUs.

I started out with one customer and a copy of the image already on
the machine. I had Docker start a container, run the program and
remove the container. I did that 1,000 times.

Four minutes and 24 seconds.

With all eight customers going at it I got through the same 1,000
requests in two minutes and 50 seconds.

I went from 3.78 to 5.87 nothings per second.

I was feeling pretty good about that until I checked how long I'd
made everybody wait.

| Customers | Median request | 95th percentile |
| --- | ---: | ---: |
| 1 | 263 ms | 285 ms |
| 8 | 1,363 ms | 1,559 ms |

If you were my first customer, the addition of the other seven people
added about a second to the median request.

I'd also managed to use 339.81 seconds of CPU time in 170.43 seconds
on a machine with two CPUs.

I'm going to have to start charging for this.

## Can you hang on to that for a second?

There's a little [Rust program](https://github.com/ducks/noware/blob/main/load/lab/runner.rs)
in the container that starts Noware and checks the results for me.
I gave it the ability to read from stdin.

Here's a conversation I can have with it now.

```text
ready
1
1
1
1
```

Two of those ones are mine.

Every time I send it a 1 it starts a new copy of Noware, waits for it
to exit, checks the exit code and both output streams and writes a 1
back to me.

I started eight containers and waited for everybody to say they were
ready. Then I ran the same 1,000 requests.

1.31 seconds.

Now, I have some sympathy for anybody reading this who's wondering
what happened to the time it took me to start the containers. I've
spent a couple of blog posts going to considerable trouble to include
that number and as soon as I get a number I like I've left it out.

It took .93 seconds to start them, 1.31 seconds to run all 1,000 copies
of Noware and another .45 seconds to shut them down and check that
they were gone.

2.69 seconds.

I can live with that.

## Anyway, about those 900 extra copies

You may have noticed a problem with my new protocol.

What happens if I send it a 100?

I get a 100 back.

There's a for loop in between those two things that starts 100
separate processes and checks every one of them. This turned out to
be a particularly handy feature to have when I got to Kubernetes.

I used an Indexed Job. I can tell Kubernetes how many Pods I'd like
it to run and how many it can have going at once. Each Pod gets a
number so I can go back afterwards and make sure I got all of them.

I let it run up to eight at a time. I stopped the clock when I saw
the Job finish. I checked the logs and deleted everything afterwards.

| Pods | Copies per Pod | Total copies | Seconds |
| ---: | ---: | ---: | ---: |
| 100 | 1 | 100 | 62.96 |
| 10 | 10 | 100 | 8.75 |
| 10 | 100 | 1,000 | 9.65 |

I probably could have stopped at the second row.

The first two rows are the comparison I wanted. Same program, same
number of executions, same machine, same limit on how many Pods I
can have running. I saved about 54 seconds by giving 90 fewer Pods
a chance to participate.

I particularly like the last two rows. I gave each of those ten Pods
another 90 things to do and the whole job took an extra nine tenths
of a second.

I ran each of these combinations once on the same VM. My little bit
of Python checks in on the Jobs and Pods and sleeps a quarter of a
second between checks. I wouldn't try to work out how long it takes
to run Noware by dividing those nine tenths of a second by 900.

I did it.

It's a millisecond.

The [charts and data are on Moist Research](https://research.getmoist.dev/noware/#load)
and the [experiment is in the repo](https://github.com/ducks/noware/tree/main/load).

## One more thing

I went back and added up the numbers for the Docker test with one
customer and one container.

| Step | One container | Eight containers |
| --- | ---: | ---: |
| Get ready | .239 s | .932 s |
| Run 1,000 copies | 2.210 s | 1.307 s |
| Clean up | .188 s | .451 s |
| Total | 2.637 s | 2.690 s |

I spent all this time fixing the concurrency problem from the last
post and the fastest way I found to get 1,000 copies of Noware
through Docker, start to finish, was to run them one at a time.
