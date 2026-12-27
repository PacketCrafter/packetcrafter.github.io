---
title: "Network Digital Twins: Useful Simulation, or Batfish With Better Marketing?"
date: 2026-12-27
showHero: true
draft: false
description: "A 'digital twin' that just replays your current config is a snapshot, not a twin. The useful version has to model device behavior under load and failure, not just topology — and that's a much harder, much narrower thing than the term implies."
tags: ["NetDevOps", "Network Automation", "Digital Twin", "Simulation", "Networking"]
---

## The term is doing more work than the technology

"Digital twin" arrived in networking the way it arrived in manufacturing and aviation: as a borrowed term that sounds more ambitious than what most vendors actually ship under it. In its strict sense, a digital twin is a live, continuously-synced model of a physical system that's accurate enough to predict how the real thing will behave under a condition you haven't tested yet. In networking, what gets sold as a "digital twin" is often one of three very different things, and the gap between them matters a lot if you're deciding whether to invest in one:

- **A topology snapshot** — a graph of what's connected to what, usually built from LLDP/CDP neighbor data or a source-of-truth system. Useful for documentation and change-impact visualization. Not a simulation of anything.
- **A config-and-protocol-state model** — tools in the Batfish family that parse actual device configs and compute the resulting control-plane and data-plane behavior (routing tables, reachability, ACL effects) without touching real hardware. This is genuinely predictive for the questions it's built to answer, and it's the closest thing the networking world has to a mature, open-source digital twin today.
- **A full behavioral simulation** — a model that also captures timing, queuing, link utilization, and failure propagation under realistic traffic, not just steady-state reachability. This is the hardest version to build well, and it's what most of the "AI-powered digital twin" vendor pitches are gesturing at without quite delivering.

None of this makes the category useless. It makes "digital twin" a label you should unpack before you buy, rather than a feature you can evaluate on its own.

## What the config-and-protocol-state tier actually gets you

This is the tier worth taking seriously today, and it's mature enough to be boring in the good sense. Tools like Batfish ingest your actual running configs — not a simplified model you maintain separately — and compute what the control plane will do: which routes get advertised, which get filtered, what the forwarding table looks like on every device, and whether a given source can reach a given destination given the full set of ACLs, route-maps, and policies in play.

The thing this tier is good at that a lab or a staging environment isn't: it covers your *entire* production config, exactly as it exists right now, not a representative subset. Pre-change validation — "if I push this ACL change, does it block anything it shouldn't, across every device that has this policy applied" — is a search-the-whole-config-space problem, and that's exactly what these tools are built for. Compliance checking (no device should have a route to this subnet; every edge router must have this ACL) is the same shape of problem and gets the same benefit.

What it doesn't do: predict behavior under load. A config-and-protocol-state twin will tell you a route exists and traffic is permitted. It won't tell you that the link carrying that traffic is already at 85% utilization and your change pushes it over, or that a BGP flap under real traffic conditions converges slower than the topology math suggests because of hardware-specific RIB-to-FIB programming delays. That's a different modeling problem, and it needs different inputs — telemetry and traffic data, not just config.

## Where the "full behavioral" tier actually pays off

The harder tier — modeling timing, queuing, and failure propagation under realistic load — is worth the investment in a specific, narrow set of situations, not as a general-purpose network management layer:

- **Capacity and failure planning for new fabric designs**, where the cost of getting it wrong in production (a spine-leaf topology that doesn't actually deliver the oversubscription ratio you designed for under real east-west AI training traffic, for instance) is high enough to justify building or buying a traffic-accurate model before the hardware ships.
- **Validating a major routing or fabric change against realistic failure scenarios** — what happens to convergence time and traffic loss if this specific spine fails during peak load, modeled with actual traffic matrices rather than synthetic ones. This is the use case closest to what aviation and manufacturing mean by "digital twin": a model accurate enough that you trust its prediction more than your intuition.
- **Training incident response without touching production** — replaying a past outage's conditions (the actual BGP update storm, the actual traffic pattern) against a model gives engineers a closer-to-real environment to practice in than a static lab topology with synthetic traffic generators.

This tier is genuinely hard to build well because it needs accurate device-level behavioral models (how does *this specific* ASIC and software version actually handle a RIB update under load, not how does the spec say it should), and most organizations don't have the telemetry fidelity or the vendor cooperation to build that model themselves. This is also where a lot of the AI hype in this space is concentrated — "AI-powered digital twin" often means a model trained to approximate device behavior from telemetry, which is a reasonable research direction but is not yet a commodity you can buy with confidence that it generalizes to your specific hardware and software combination.

## The honest evaluation question

Before adopting anything marketed as a network digital twin, the question that cuts through the term is: what question can this model answer that a change-impact diff against my current source of truth can't? If the answer is "will this ACL change break reachability anywhere in my network," a Batfish-tier tool answers that today, reliably, and it's worth having regardless of what you call it. If the answer is "will this fabric handle the next major traffic shift without melting," you're asking for the harder tier, and the honest answer from most vendors right now is that they're closer to a very good topology visualizer with a predictive layer bolted on than to an aviation-grade twin — which can still be useful, as long as you know which one you bought.

Sources:
- [Batfish Documentation](https://batfish.readthedocs.io/)
- [Intentionet: Network Verification and Digital Twins](https://www.intentionet.com/)
