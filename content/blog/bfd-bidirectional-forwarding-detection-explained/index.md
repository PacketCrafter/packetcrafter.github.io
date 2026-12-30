---
title: "BFD Is the Reason Your Failover Takes 150ms Instead of 30 Seconds"
date: 2026-12-29
showHero: true
draft: false
description: "Routing protocol hold timers were never designed to detect failure fast. BFD is the thing underneath BGP, OSPF, and static routes that actually notices a dead link in milliseconds. Here's how it works, where it breaks, and why 'just enable BFD' isn't always the right answer."
tags: ["BFD", "Routing", "High Availability", "Protocol Deep Dive", "Networking"]
---

Ask most engineers how fast their network detects a link failure and they'll quote a number from the wrong layer. BGP's default hold timer is 90 seconds. OSPF's dead interval is 40. A static route has no failure detection at all unless something else is watching the next hop. None of those numbers describe how fast your network actually reacts to a dead link, because in most modern designs, something else is doing the detecting: **BFD**.

## The problem BFD exists to solve

Routing protocols were built to exchange reachability information, not to be fast failure detectors. Their keepalive and hold timers reflect that: OSPF's defaults (10-second hello, 40-second dead interval) and BGP's (30-second keepalive, 90-second hold) were tuned for an era where routing convergence itself was the bottleneck, not failure detection. Tightening those timers to sub-second values is possible on paper, but it means every router is processing a flood of protocol-specific keepalives just to get fast detection — expensive on the control plane, and still tied to each protocol's own packet format and session logic.

**Bidirectional Forwarding Detection (BFD)**, defined in RFC 5880, decouples failure detection from the routing protocol entirely. It's a lightweight, protocol-agnostic hello mechanism that two neighbors run independently of whatever routing protocol sits on top of it. When BFD declares a session down, it tells the routing protocols riding on top — BGP, OSPF, IS-IS, static routes, HSRP/VRRP — to react immediately, instead of waiting out their own hold timers.

The practical effect: failover that would take 30-90 seconds on routing-protocol timers alone can happen in under 150 milliseconds, sometimes under 50ms with aggressive tuning and hardware offload.

## How a BFD session actually works

Two neighbors establish a BFD session over UDP (port 3784 for single-hop sessions, 4784 for multihop) and exchange control packets at a negotiated interval. The core mechanism:

1. **Session establishment.** Each side proposes a transmit interval and a required minimum receive interval. The two sides negotiate to the slower of each pair, so the session runs at whatever rate both ends can actually sustain.
2. **Detection multiplier.** Each side also advertises a multiplier (commonly 3). If a neighbor misses that many consecutive intervals — a 150ms interval with multiplier 3 means a 450ms detection time — the session is declared down.
3. **State machine.** Sessions move through Down, Init, and Up states, mirroring the three-way handshake logic of most routing protocols, but running entirely independently of them.
4. **Notification.** Once BFD declares a session down, it immediately notifies every registered client protocol, which can then tear down adjacencies, trigger a RIB update, or fail over to a backup path without waiting on its own timers.

Two BFD modes matter operationally:

- **Asynchronous mode** (the common case): both sides send periodic control packets at the negotiated interval, and a session is declared down on missed packets.
- **Demand mode**: used when the underlying protocol already has its own way of verifying connectivity; BFD stays mostly silent and only sends packets when a side wants to actively verify liveness.

There's also **Echo mode**, where one side loops packets back through its neighbor's forwarding path to test data-plane liveness without burdening the neighbor's control plane — useful for detecting data-plane-only failures (a forwarding ASIC issue, for instance) that a control-plane-only check would miss.

## Why "just turn the interval down" isn't free

The appeal of BFD is obvious: sub-second or even sub-100ms detection, with far less control-plane overhead than tightening every routing protocol's own timers individually. But aggressive intervals have real costs, and they're the reason BFD rollouts go wrong when treated as a one-line config change:

- **CPU-based BFD doesn't scale to aggressive timers on many neighbors.** A platform running BFD in software, on the route processor, can struggle to sustain 3.3ms-interval sessions (the kind used for "micro-BFD" in some LAG scenarios) across dozens of neighbors without starving other control-plane work. This is exactly why **hardware-offloaded BFD** — where the ASIC or a dedicated forwarding-plane processor generates and processes BFD packets without route-processor involvement — matters for any deployment running sub-second intervals at scale. Check whether your platform's BFD implementation is CPU-based or hardware-offloaded before committing to aggressive timers across a full mesh of neighbors.
- **False positives from congestion, not failure.** If BFD control packets are queued behind other traffic during a burst of congestion, a session can flap even though the link is physically fine. This is why BFD packets are typically marked for high-priority queuing (and why some platforms process them in dedicated hardware paths specifically to avoid this) — if yours doesn't, aggressive BFD intervals on a congested link can cause more instability than they prevent.
- **Micro-BFD and LAG member tracking add session count fast.** Running BFD per-member-link on a LAG (to detect a single failed member rather than treating the bundle as one unit) multiplies session count by the number of physical links. On a large fabric, that's a real scaling input to plan for, not an afterthought.
- **Fast detection doesn't help if the routing protocol's reaction is slow.** BFD notifying BGP in 150ms is wasted if BGP then has to recompute best-path across a full table and reprogram a large FIB — the detection time is only one term in the total convergence equation. BFD is necessary for fast failover, but it's not sufficient on its own; route reflector design, FIB update speed (including Fast Reroute / prefix-independent convergence support), and the IGP's own SPF run time all factor into what the network actually experiences during a failure.

## Where to actually deploy it

BFD earns its keep most clearly on:

- **eBGP sessions over Layer 2 switched paths**, where a physical link failure between the two BGP speakers' indirect path (through an intermediate switch, not a direct fiber run) wouldn't otherwise be visible as an immediate "interface down" event to either router.
- **IGP adjacencies on point-to-point links** where sub-second reconvergence matters — data center spine-leaf fabrics, service provider cores, anywhere SLA commitments assume fast failover.
- **Static routes with a next-hop tracking requirement**, since static routes have no native liveness detection at all; BFD is often the only mechanism available to make a static route failover fast.
- **First-hop redundancy protocols (VRRP/HSRP)**, where BFD can detect an upstream failure faster than the protocol's own hello timers and trigger a faster master/backup transition.

It's less obviously worth the operational complexity on links where routing convergence time is already dominated by something slower than detection — a full-table eBGP session where RIB/FIB update time at scale is the real bottleneck, for instance, or low-churn links where a few seconds of detection delay has no practical SLA impact.

## The takeaway

BFD isn't a feature you turn on and forget — the interval and multiplier you choose is a direct trade-off between detection speed and false-positive risk, and that trade-off depends on whether your platform offloads BFD to hardware, how congested the link actually gets, and how fast the rest of your convergence path can react once BFD fires. The right question before deploying it isn't "how fast can BFD detect a failure" — it's "what's the slowest part of my actual failover path, and is BFD's detection time the part that's limiting it." If routing-protocol hold timers are still the bottleneck, BFD is the fix. If FIB reprogramming or SPF run time is the bottleneck, tightening BFD intervals further won't move the number that matters.

Sources:
- [RFC 5880 — Bidirectional Forwarding Detection (BFD)](https://www.rfc-editor.org/rfc/rfc5880)
- [RFC 5881 — BFD for IPv4 and IPv6 (Single Hop)](https://www.rfc-editor.org/rfc/rfc5881)
- [RFC 7130 — Bidirectional Forwarding Detection (BFD) on Link Aggregation Group (LAG) Interfaces](https://www.rfc-editor.org/rfc/rfc7130)
