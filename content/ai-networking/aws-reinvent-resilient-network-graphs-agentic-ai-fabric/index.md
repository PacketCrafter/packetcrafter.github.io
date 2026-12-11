---
title: "AWS Redesigns the Data Center Fabric Itself for Agentic AI Traffic — Not Just the Compute"
date: 2026-12-09
thumbnail: "feature.png"
showHero: true
draft: false
description: "At re:Invent 2026, AWS argued that agentic AI's chatty, east-west traffic pattern breaks the assumptions behind the fat-tree data center topology, and introduced Resilient Network Graphs — a randomized topology, passive optical shuffling, and a new flow-splitting routing scheme — to replace it."
tags: ["AI Networking", "AWS", "Data Center", "Networking", "Infrastructure"]
---

## The argument: fat trees weren't built for agents talking to agents

Most of the AI-and-networking conversation this year has been about AIOps — agents that troubleshoot *your* network. AWS's re:Invent 2026 networking announcements are about something different: how AI workloads, specifically agentic ones, change the traffic pattern the network has to carry, and what that does to data center topology design.

The case AWS makes: AI agents work from large context windows and talk to each other constantly — retrieving, delegating, checking in — which generates far more east-west (server-to-server) traffic than traditional request/response or even training-cluster workloads. The conventional data center fabric, a hierarchical **fat tree**, was built around a more predictable, more hierarchical traffic pattern. AWS's position is that chatty agent traffic doesn't fit that shape well, and that the fix isn't a faster fat tree — it's a different topology.

## Resilient Network Graphs (RNG)

AWS's answer is a new topology it calls **Resilient Network Graphs**: instead of the strict layers of a fat tree, routers and switches are densely interconnected with **controlled randomness**. Three pieces make it work end to end:

- **ShuffleBox** — a passive, power-free device that puts the randomized interconnect into the fiber cabling and connectors themselves, so field technicians wire a standard pattern and the randomization happens in the hardware, not in a manual cross-connect map.
- **Spraypoint** — a routing scheme that splits traffic at the source across many randomly chosen neighbors and steers it through waypoints toward the destination, instead of pinning a flow to one path. It runs alongside the **Elastic Fabric Adapter (EFA)**, which splits data into flowlets to spread load and avoid congestion on any single path.
- The combined effect, per AWS's research (based on simulation across 500 "years" of synthetic traffic, covering multi-tenant workloads rather than AI training specifically — that case is left for future work): **~27% lower cost, ~40% lower power, ~33% higher throughput, and 69% fewer routers** in the same physical footprint versus a comparable fat-tree design.

That's a meaningfully different reliability model too. A fat tree's resilience comes from structured redundancy — multiple defined paths up and down the hierarchy. RNG's resilience comes from statistical path diversity — enough random interconnects that losing any single link or device rarely isolates anything, without needing to engineer specific backup paths by hand.

## The hardware riding on top of it

RNG is the structural change, but AWS paired it with hardware aimed at the same traffic problem:

- **Nitro v7**, running fifth-generation EFA, delivers up to 1.6 Tbps per card — 4x the bandwidth and 10x the message rate of the previous generation. Message rate, not just bandwidth, is the relevant metric for agent-to-agent chatter: lots of small, frequent messages stress a network differently than a few large flows.
- **C9gn instances** (preview) are the first network-optimized EC2 instances on Nitro v7, offering up to 600 Gbps per instance.
- **EC2 at the edge** (gated preview) extends AWS-managed virtual networking — BGP, ECMP load balancing, BFD failover — to customer-run edge sites, which matters as inference workloads move closer to where agents and users actually are.

## Why this is worth tracking even if you're not AWS-scale

Nobody reading this runs a hyperscale fabric, so the direct takeaway isn't "go build an RNG." It's two things:

1. **The traffic-pattern argument generalizes.** If agentic AI workloads genuinely produce more east-west, bursty, many-small-messages traffic than what your fabric was sized for — and that's a reasonable thing to audit in your own environment as you deploy more internal AI tooling — the capacity and topology assumptions baked into a five-year-old data center or campus design are worth revisiting, not just assuming they'll absorb the load because they always have.
2. **Randomized/statistical topologies are moving from academic curiosity to hyperscaler production.** This isn't a new idea — randomized and Clos-adjacent topologies have research roots going back years — but AWS shipping a passive optical component (ShuffleBox) specifically to make random wiring practical for field techs is a sign the idea is maturing past the whiteboard. Expect more vendors to publish on this as agentic workloads push more operators to ask the same capacity questions AWS is answering here.

This complements the capacity-planning picture from IDC's December 2026 FutureScape work, which separately found 44% of enterprises already struggling to align network infrastructure with AI workload growth, and only 31% actively prioritizing network capacity investment to keep up — the gap between "this is a known problem" and "we're funding the fix" is still wide outside the hyperscalers.

Sources: [Network World: AWS reinvents networking for age of agentic AI](https://www.networkworld.com/article/4256914/aws-reinvents-networking-for-age-of-agentic-ai.html) · [Communications Today: 44% of enterprises struggle to align networks with AI workloads, IDC](https://communicationstoday.co.in/44-of-enterprises-struggle-to-align-networks-with-ai-workloads-idc)
