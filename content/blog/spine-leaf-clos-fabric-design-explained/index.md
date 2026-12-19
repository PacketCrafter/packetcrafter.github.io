---
title: "Spine-Leaf Fabrics: Why Every Modern Data Center Looks Like This Now"
date: 2026-12-19
showHero: true
draft: false
description: "Spine-leaf (Clos) topology replaced the three-tier data center network almost everywhere for a handful of concrete reasons: predictable latency, non-blocking bandwidth, and failure domains that stay small. Here's the architecture, the math behind oversubscription, and where it starts to strain."
tags: ["Data Center", "Spine-Leaf", "Clos", "Networking", "Protocol Deep Dive"]
---

## The topology, in one picture's worth of words

A spine-leaf fabric has two tiers. **Leaf switches** connect to servers (or, in a campus variant, to access switches) and to every spine switch — never to each other. **Spine switches** connect only to leaves — never to each other, and never directly to servers. Every leaf is exactly two hops from every other leaf, via any spine. That's the entire topology. No core layer, no aggregation layer, no distribution layer stacked on top.

This is a rediscovery, not an invention. It's a direct descendant of the **Clos network**, a non-blocking switching architecture Charles Clos described for telephone exchanges in 1953, decades before anyone was building Ethernet fabrics. Data centers adopted it because the problem Clos solved — connecting many inputs to many outputs without a bottleneck, using switches smaller than the aggregate traffic would otherwise require — is exactly the problem east-west traffic growth created in the data center.

## What it replaced, and why

The traditional design was three-tier: **access** switches at the server, **aggregation** switches collecting multiple access switches, and a **core** tier tying the aggregation blocks together, typically running Spanning Tree Protocol (STP) to prevent loops across redundant links.

Three things made that design a poor fit once east-west (server-to-server) traffic started dominating over north-south (client-to-server) traffic:

- **STP blocks links instead of using them.** Spanning Tree exists to prevent loops, and its solution is to disable all but one path between any two switches. Half your redundant bandwidth sits idle, just in case the active path fails.
- **Traffic between two servers on different access switches has to climb all the way up to aggregation or core and back down.** That's an unavoidable detour in a hierarchical tree, and it gets worse the more tiers you stack.
- **The core tier is a shared, oversubscribed chokepoint.** Everything funnels through it, so its capacity has to be massively over-provisioned relative to any single flow's needs, and it becomes the place congestion concentrates.

Spine-leaf fixes all three at once. There's no STP needed in the fabric proper — every leaf-to-spine link is active, and loop prevention is handled by routing (ECMP) rather than blocking ports. The maximum path between any two servers is fixed at two hops regardless of fabric size. And because every leaf connects to every spine, there's no single shared chokepoint — capacity scales by adding spines, not by making one tier bigger.

## The mechanics: ECMP and oversubscription

Spine-leaf fabrics are built on **Equal-Cost Multi-Path (ECMP) routing**. Instead of Spanning Tree picking one active path, the fabric runs a routed protocol (BGP is now the dominant choice, even inside a single data center — see RFC 7938) between leaves and spines, and every leaf has N equal-cost paths to every other leaf, where N is the number of spines. Traffic is hashed across all of them, typically using a 5-tuple (source/destination IP, source/destination port, protocol) so that a given flow takes a consistent path and doesn't reorder packets, while different flows spread across the available spines.

**Oversubscription ratio** is the key capacity-planning number in this design: the ratio of total downstream (server-facing) bandwidth on a leaf to total upstream (spine-facing) bandwidth from that same leaf. A leaf with 48 server-facing 25G ports (1,200G total) and 6 spine-facing 100G uplinks (600G total) has a 2:1 oversubscription ratio. That's a deliberate, calculated bet that not all servers saturate their links simultaneously — not an accident of topology, the way oversubscription in a legacy three-tier core often was. Non-blocking (1:1) fabrics are achievable and sometimes used for storage or AI/ML clusters where that bet is too risky, but they cost more per unit of server bandwidth, so most general-purpose fabrics run some deliberate ratio between 2:1 and 4:1.

## Where it starts to strain

Spine-leaf isn't infinitely scalable with a flat two tiers. Three practical limits show up:

- **Spine port count caps the number of leaves.** Each spine needs one port per leaf. A spine with 64 ports supports at most 64 leaves (before accounting for any uplinks beyond the fabric itself), which bounds how large a single two-tier fabric can get before you need a third tier.
- **Adding a super-spine tier (a 3-stage Clos becoming a 5-stage Clos) is how hyperscale fabrics scale past that limit** — grouping spine-leaf pods and interconnecting them through a super-spine layer, at the cost of an extra hop for inter-pod traffic.
- **East-west bandwidth growth from AI/ML training workloads is pushing oversubscription ratios toward 1:1 and even lossless-fabric requirements** (RoCEv2 with PFC/ECN, or dedicated lossless fabrics), which is a meaningfully different, more expensive design point than a typical virtualized-server fabric.

## The practical takeaway

If you're designing or inheriting a spine-leaf fabric, the two numbers worth knowing cold are your oversubscription ratio (capacity planning) and your maximum leaf count given spine port density (growth planning). Everything else — which routing protocol, which vendor, whether it's EVPN-VXLAN on top for multi-tenancy — is a detail layered on top of those two fundamentals. Get those two right and the fabric scales predictably; get them wrong and you've built a three-tier network's bottlenecks with extra cabling.
