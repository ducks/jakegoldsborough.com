---
title: "Noware, Part 2: Nothing at Scale"
date: 2026-12-31
description: "I gave Kubernetes one computer to choose from and one program to run. Then I spent 40 seconds waiting for a Pod to go away."
taxonomies:
  tags:
    - rust
    - kubernetes
    - terraform
    - experiment
    - moist
    - oss
extra:
  series: "Noware"
---

About three and a half seconds.

I ended the last post wondering how long it would take Kubernetes to
notice that my application had finished running.

I've since developed a much more personal interest in how long it takes
Kubernetes to notice that I've deleted it.

## Previously on Noware

Here's the application in its entirety.

```rust
fn main() {}
```

There haven't been any changes to the application since yesterday's post.

There have been some fairly significant changes to our infrastructure.

[Noware](https://github.com/ducks/noware) now has a Helm chart, a
Terraform configuration, a continuous integration pipeline and an Argo CD
installation. I've also acquired a Kubernetes cluster.

It's in a virtual machine on my computer.

## How many computers does it take to do nothing?

I wanted to be able to run this experiment a few times without having to
remember what state I'd left my cluster in. I also wanted to be able to
hand you a copy of the experiment without having to ask you for your
`kubeconfig`.

I'm particularly fond of the
[NixOS test](https://github.com/ducks/noware/blob/main/scale/vm.nix)
for this. I can describe an entire computer, boot it, do a bunch of
questionable things to it as root, get the results off of it and throw
the computer away.

I gave it two virtual CPUs and installed Docker and K3s. There's one
node in the cluster, which considerably narrows down the list of places
Kubernetes can decide to run my application.

It took 28 seconds to get the machine up with Docker running and the
node ready. Another five seconds or so to load and check the images.

There are three images.

One has the application in it. One has the program that prints `once`
and exits with a status of 23. And one is missing the executable entirely.

I've gotten a surprising amount of use out of that last one.

## What time did I finish?

I decided to use a Kubernetes Job. I think a Deployment would have some
fairly reasonable concerns about the life expectancy of my application.

Here's roughly what the interesting bit of the test looks like.

```sh
kubectl -n noware create -f job.json
kubectl -n noware wait job/nw-job-6 --for=condition=Complete --timeout=75s
```

I start a timer before the first command and stop it when the second
one returns.

This is about where I realized I'd asked a slightly different question
at the end of the last post than the one I'd actually answered.

If I want to know how long it took Kubernetes to notice my program had
exited, it would be pretty handy to know what time my program exited.

I have no idea.

I do know what time I asked Kubernetes to run it and what time I got
my shell back. And if I'm sitting there waiting to run the next command
in a deploy script, that's a pretty useful number to have.

Here's [an actual run](https://github.com/ducks/noware/blob/3fd9ecb/scale/results/trials.jsonl#L38)
of that particular Job.

| What I was doing | Time |
| --- | ---: |
| Asking Kubernetes to create the Job | 152 ms |
| Waiting for it to tell me it was done | 3,025 ms |
| Making sure it did what I asked | 1,126 ms |
| Cleaning up after myself | 839 ms |

The first two rows are the part I was timing. I kept track of the
other two separately.

I spent over a second checking that I'd gotten exactly one Pod, that
it ran the right image, exited successfully, never restarted and didn't
print anything.

I went to the trouble of retrieving the logs.

They're great. You can read the whole thing without scrolling.

## I wonder how much slower I can make this

I already have a perfectly good JSON file describing a Kubernetes Job.
Let's put it in Terraform.

```hcl
resource "kubernetes_manifest" "job" {
  manifest = jsondecode(file("job.json"))
}
```

That's [the entire list of resources](https://github.com/ducks/noware/blob/main/scale/lab/main.tf)
I'm managing with Terraform. The cluster already exists. I've initialized
the provider. All I need to do is come up with a plan for what to do
with this file and then do it.

In [the same round of testing](https://github.com/ducks/noware/blob/3fd9ecb/scale/results/trials.jsonl#L40)
the JSON file I handed Terraform was 465 bytes. It spent a little over
a second thinking about it and by the time I went to tear everything
down I had a 181,504 byte `terraform.tfstate` file.

I think that's the most thoroughly documented decision I've ever made
about what to do with 465 bytes of JSON.

Here's [the whole Helm template](https://github.com/ducks/noware/blob/main/scale/lab/chart/templates/job.yaml).

```yaml
{{ .Values.job }}
```

I pass in the contents of `job.json` as a value.

Having gone to all the trouble of writing a Helm chart, I figured I
might as well set up a little Helm repository inside the VM, point
Argo CD at it and have Argo CD install my application for me.

At this point the computer I'm running the test on is serving a Helm
chart to itself over HTTP so it can figure out what to do with a file
I just wrote on that computer.

## The results

I ran each of these once per round for ten rounds, shuffling the order
each time. Everything ran one at a time. The images were already there.
Here's the median time to get my exit back.

| How I ran it | Time |
| --- | ---: |
| Docker | 303 ms |
| Kubernetes Job | 3,386 ms |
| Helm | 3,635 ms |
| Terraform | 5,490 ms |
| Argo CD | 3,567 ms |
| Local CI | 3,380 ms |

Docker got a fresh container each time. Argo CD got a new Application
each time. There was no Git repo involved in the Argo CD test, so if
you're wondering how long it's going to take Argo to pick up the change
you just pushed, so am I.

I left the CI one at the bottom because I want you to look at it and
then go back up and look at the Kubernetes Job.

My little local CI script checks the SHA-256 of the image archive,
asks the Kubernetes API server to do a dry run and then runs the same
commands I used for the regular Job. There's no queue or waiting around
for a GitHub Actions runner.

Apparently you can speed up a Kubernetes Job by six milliseconds by
running a couple of extra commands first.

I would hold off on rolling this out at work.

I have ten pairs of numbers. In seven of those pairs the version with
the extra work took longer. If I subtract the time for the regular Job
from the time for the CI version *in the same round* and take the
median of those ten differences, CI took 132 ms longer.

I like that I can get two different answers out of the same spreadsheet
depending on whether I drag the formula down first or across first.

## Anyway, about that Pod

During [one of the pilot runs](https://github.com/ducks/noware/blob/main/scale/PROTOCOL.md)
I ran `terraform destroy`. The Job went away. I waited 40 seconds for
the Pod to go away and timed out.

I went back and looked up which Pod it was.

```text
error: timed out waiting for the condition on pods/nw-terraform-0-nx6ws
```

That zero in the name is the test number. Test zero runs the little
Rust program that prints `once` and exits with a status of 23.

I hadn't even gotten to the application yet.

There's something particularly irritating about having a test fail
during teardown when the entire computer is about to go away.

I could fix this by doing considerably less work.

Except I wanted to run the next test on that computer. And I'd gone
to quite a bit of trouble to make sure I was only running one copy of
this thing at a time.

So now I hang on to the name of the Pod. Once whichever tool created
the Job has had a chance to clean up after itself, I wait for the Job
to disappear, explicitly delete the Pod if it's still there and check
for any Pods left over with that Job's name.

All 60 measured runs passed. Terraform took about four seconds at the
median to clean up after itself, including my little bit of additional
housekeeping.

The [writeup on Moist Research](https://research.getmoist.dev/noware/#scale)
has the charts and the data. If you'd like your own disposable Kubernetes
cluster, the [instructions are in the repo](https://github.com/ducks/noware/tree/main/scale).

I called this experiment Nothing at Scale.

Peak concurrency was one.

I figured I should probably do something about that.
