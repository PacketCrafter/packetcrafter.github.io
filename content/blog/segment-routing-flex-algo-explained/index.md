---
title: "Flex-Algo Lets You Run a Low-Latency Topology and a High-Bandwidth Topology on the Same Links"
date: 2026-12-29
showHero: true
draft: false
description: "Traffic engineering used to mean RSVP-TE tunnels or ad hoc metric tricks. Flexible Algorithm (Flex-Algo) lets the IGP itself compute multiple constraint-based topologies — one optimized for latency, one for bandwidth — without a separate signaling protocol. Here's what it actually changes and where it still falls short."
tags: ["Segment Routing", "Flex-Algo", "Traffic Engineering", "IS-IS", "OSPF", "Protocol Deep Dive", "Networking"]
---

Most IGPs give you exactly one view of the network: shortest path by IGP metric, computed once, applied to every destination the same way. If you wanted a different path for latency-sensitive traffic than for bulk transfer, your options were RSVP-TE tunnels (with all the per-tunnel state and signaling overhead that implies), SR-TE with an external controller computing explicit paths, or metric games that affect every flow, not just the ones you care about. **Flexible Algorithm (Flex-Algo)**, defined in RFC 9350, gives the IGP a way to compute several independent, constraint-based topologies natively — no controller required, no per-flow tunnel state — and lets a packet's SID tell the network which topology to use.

## What a Flex-Algo actually is

A Flex-Algo is a named combination of two things, both defined by the network operator and flooded through the IGP (IS-IS or OSPF) as part of normal link-state advertisements:

- **A calculation type** — today this is effectively SPF or a variant of it; the framework is extensible, but SPF-based computation is what's deployed.
- **A metric type** — IGP metric, TE metric, or delay (latency) metric. This is the part that actually changes behavior: instead of always computing shortest path by IGP cost, a Flex-Algo can compute shortest path by *measured link delay*, which is a fundamentally different topology on a network where delay and hop count don't correlate (a short hop count over a congested or long-haul link is not the same as a short hop count over a lightly loaded metro link).
- **A set of constraints** — include/exclude rules based on affinity (administrative) groups, SRLG avoidance, or other attributes flooded with the link-state database.

Every router participating in a given Flex-Algo computes its own shortest path within that algorithm's constraints, using standard distributed SPF — not a central controller pushing explicit paths. Each Flex-Algo gets its own numeric ID (128-255 are available for operator use) and its own set of Prefix-SIDs. A single loopback can have one Prefix-SID for the default algorithm (0, plain shortest path) and additional Prefix-SIDs for each Flex-Algo it participates in — so the same destination is reachable via multiple distinct topologies, selected purely by which SID a packet carries.

## Why this is different from "just use TE metrics"

Operators have been able to configure a secondary TE metric for years and build RSVP-TE tunnels against it. What Flex-Algo changes is where the computation happens and what it costs to operate:

- **No per-tunnel signaling state.** RSVP-TE requires path setup, refresh messages, and per-LSP state maintained hop by hop. Flex-Algo requires none of that — the alternate topology is computed by standard IGP SPF, the same way the default topology always has been, just against a different metric and constraint set.
- **No controller dependency for the common case.** SR-TE with an external PCE (Path Computation Element) is powerful but adds an operational dependency: the controller has to be reachable, consistent, and correct, and its failure modes are different from the IGP's. Flex-Algo keeps path computation inside the distributed, well-understood IGP convergence model. (You can still layer a controller and explicit SR-TE paths on top for cases Flex-Algo's constraint model doesn't cover — the two aren't mutually exclusive.)
- **It scales by topology, not by flow.** A Flex-Algo serves every flow that uses its Prefix-SID, which means one configuration change (steering a service onto a different Flex-Algo's SID) redirects traffic at the service level, not per-LSP.

The trade-off: Flex-Algo's constraint model is less expressive than full explicit-path SR-TE. It gives you "shortest path within these constraints," computed network-wide and consistently, not "this exact sequence of nodes for this exact flow." For most latency- or bandwidth-segregation use cases, that's the right level of expressiveness. For traffic engineering that needs to route around a specific congestion point that doesn't map cleanly to an affinity group or SRLG, explicit SR-TE paths are still the tool.

## The canonical use case: latency-optimized voice/low-latency traffic alongside bulk data

The pitch that shows up in almost every Flex-Algo deployment story is the same one: a network has both latency-sensitive traffic (financial trading, real-time voice/video, some AI training traffic patterns) and bulk/best-effort traffic sharing the same physical links. Historically, operators solved this by either overprovisioning everything to keep latency low across the board, or building a physically separate low-latency network — both expensive.

With Flex-Algo:

1. Links are flooded with a measured or configured delay metric, not just IGP cost.
2. A Flex-Algo is defined using the delay metric as its calculation basis.
3. Latency-sensitive services are steered onto that Flex-Algo's Prefix-SIDs; everything else continues using the default shortest-IGP-path algorithm.
4. Both topologies share the same physical links and the same IGP instance — there's no separate protocol instance, no separate control plane, and no separate physical infrastructure to maintain.

The result is two (or more) logical topologies riding on one physical network, each computed to a different objective, selectable per service without per-flow state.

## Where it still falls short

- **Delay-metric accuracy depends on how it's measured and how often it's refloated.** A Flex-Algo built on a static, manually configured delay value is only as good as that configuration's accuracy, and it won't react to real-time congestion-driven latency changes. Dynamic delay measurement (periodic probing, flooded as the link's delay metric updates) closes this gap but adds its own flooding and reconvergence overhead — tune the reflooding threshold too aggressively and you get IGP churn from a metric that moves a few microseconds at a time.
- **It's a topology-selection tool, not a bandwidth-reservation tool.** Flex-Algo computes a path that meets constraints; it does not reserve bandwidth along that path the way RSVP-TE's admission control does. Two different Flex-Algo topologies can still both route traffic across the same physical link and oversubscribe it, because nothing in the Flex-Algo framework itself tracks or enforces available bandwidth. If admission control matters, you still need something else — RSVP-TE-style reservation, or careful capacity planning per Flex-Algo — layered on top.
- **Multi-vendor and multi-domain consistency still needs checking.** Flex-Algo is a standard, but every router in a given algorithm needs consistent configuration of that algorithm's definition (calculation type, metric type, constraints) — a mismatch means routers silently compute different topologies for the same algorithm ID, which is a hard failure mode to spot without active topology verification.
- **It doesn't replace explicit-path steering for everything.** Constraint-based SPF answers "shortest path avoiding these links/groups," not "exactly this path through exactly these nodes." Use cases that need the latter still need SR-TE with explicit segment lists, whether built manually or by a PCE.

## The practical takeaway

Flex-Algo is worth deploying when the problem is genuinely "I need two or more distinct routing objectives for traffic sharing the same physical topology, and I want the IGP to maintain all of them consistently without a separate control plane." It is not a bandwidth guarantee, not a replacement for explicit traffic engineering where exact path control matters, and not something you can configure once and ignore — delay-metric accuracy and cross-router configuration consistency both need active monitoring. For the latency-segregation and SRLG-avoidance use cases it was built for, though, it does something that used to require either a second physical network or a much heavier signaling protocol, using nothing but the IGP you already run.

Sources:
- [RFC 9350 — IGP Flexible Algorithm](https://www.rfc-editor.org/rfc/rfc9350)
- [RFC 8402 — Segment Routing Architecture](https://www.rfc-editor.org/rfc/rfc8402)
