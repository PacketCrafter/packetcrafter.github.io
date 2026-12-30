---
title: "IS-IS vs. OSPF: Why Carriers Standardized on One and Enterprises on the Other"
date: 2026-12-25
showHero: true
draft: false
description: "Both are link-state IGPs solving the same basic problem, but IS-IS's address-family independence and its role as the base layer under segment routing made it the carrier default, while OSPF's easier troubleshooting and native IP integration kept it the enterprise default."
tags: ["IS-IS", "OSPF", "Routing", "Protocol Deep Dive", "Segment Routing", "Networking"]
---

## Same algorithm, different history

IS-IS and OSPF are both link-state interior gateway protocols: both flood topology information between routers, both build a full picture of the network graph on every node, and both run Dijkstra's shortest-path-first algorithm against that graph to compute routes. If you understand one, the other is mostly a vocabulary exercise — areas become levels, LSAs become LSPs, the DR/BDR election becomes a slightly different designated-router mechanism. Functionally they converge on the same job.

What actually explains the split in where each one ended up dominant isn't the algorithm. It's a handful of design decisions made decades ago that happen to matter a lot more in 2026 than they did at the time.

## The decision that mattered: what layer IS-IS runs at

OSPF is an IP protocol. OSPFv2 runs directly over IP (protocol number 89), and its data structures are built around IP addressing from the ground up — OSPFv3 exists specifically to retrofit IPv6 support onto what was originally an IPv4-native design. That's a reasonable choice for an enterprise network where IP is the only thing you'll ever route, and it's part of why OSPF integrates so cleanly with IP-centric tooling and is usually the protocol taught first.

IS-IS, inherited from OSI's CLNS stack, runs directly over the data-link layer and was designed to be **address-family agnostic** from the start — it carries IPv4 reachability, IPv6 reachability, and (originally) CLNS reachability as independent TLVs inside the same protocol data units, without caring what's underneath. That sounds like a historical curiosity until you notice what it means in practice: adding a new address family to IS-IS is a matter of defining a new TLV, not redesigning the protocol. That's exactly what happened when carriers needed segment routing.

## Why that made IS-IS the segment-routing default

Segment routing (SR-MPLS and SRv6 alike) needs the IGP to flood extra information beyond basic reachability: SID indices, adjacency SIDs, flex-algo definitions, prefix attributes. Because IS-IS's TLV structure was already built to carry arbitrary extensible attributes for multiple address families, bolting segment-routing extensions onto it (RFC 8667 for IS-IS SR, extended further for SRv6) was a comparatively light lift. OSPF got equivalent extensions too (RFC 8665), but the carrier world had already consolidated around IS-IS for SR-MPLS deployments years earlier, largely because the large router vendors built and tested their segment-routing stacks against IS-IS first, and because IS-IS's flatter, link-layer-native design scales more predictably at the LSDB sizes carrier backbones run at.

The result is a feedback loop: carriers were already running IS-IS for scale reasons, segment routing matured on IS-IS first, flex-algo tooling matured on IS-IS first, and now a team building a new carrier or large-scale provider backbone in 2026 that wants SRv6 traffic engineering finds the IS-IS path better trodden, better documented, and better supported across multi-vendor environments than the equivalent OSPF path. None of that is an inherent protocol superiority — it's accumulated ecosystem gravity.

## Why OSPF stayed the enterprise default anyway

For a typical enterprise or data-center network that isn't building a segment-routed carrier backbone, the things that actually matter day to day cut the other way:

- **Troubleshooting ergonomics.** OSPF's area and LSA-type model (and the vocabulary `show ip ospf` output uses) is what most network engineers learn first and what most vendor documentation assumes as the default reference point. IS-IS's level-1/level-2 model and NET addressing (`49.0001.1921.6800.1001.00`) are a second vocabulary to learn, and that's real training and tooling cost for a team that doesn't need IS-IS's extensibility.
- **Native IP integration.** For networks that only ever need IPv4 and IPv6 reachability and nothing more exotic, OSPF's IP-native design isn't a limitation — it's one less abstraction layer sitting between the protocol and the thing it's actually doing.
- **Vendor default and tooling assumptions.** A huge amount of enterprise automation tooling, monitoring, and runbook documentation defaults to OSPF because that's what most enterprise deployments already run. Switching IGPs is rarely justified by IGP features alone when your actual constraint is operational familiarity across a team.
- **Area design simplicity for small-to-medium topologies.** OSPF's area hierarchy maps naturally onto typical enterprise topologies (a core/distribution/access design, or a handful of regional sites feeding a hub), where the scale and flex-algo requirements that make IS-IS's advantages matter never come into play.

## The actual decision framework

If you're picking an IGP for a new build in 2026, the honest framework is closer to this than to a feature checklist:

- Building or extending a large carrier or provider backbone that will run segment routing (SR-MPLS or SRv6), especially with flex-algo traffic engineering? IS-IS is the well-trodden path, with better multi-vendor interoperability track record for SR extensions specifically.
- Building an enterprise network, data-center fabric, or anything where the team's primary expertise and existing tooling assumes OSPF, and you don't have a concrete segment-routing requirement? OSPF remains the lower-friction choice, and nothing about IS-IS's extensibility benefits you if you're never going to use the extensions.
- Already running one of the two at scale with no pressing technical reason to migrate? This is almost never worth a rip-and-replace. The migration risk dwarfs whatever marginal benefit the other protocol's design would theoretically provide, and dual-IGP coexistence during a staged migration is its own significant operational burden.

The protocols converged on equivalent core functionality decades ago. What didn't converge is the ecosystem built around each one's extensibility model, and that's the actual reason this split persists instead of one protocol simply winning.

Sources:
- [RFC 8667: IS-IS Extensions for Segment Routing](https://www.rfc-editor.org/rfc/rfc8667.html)
- [RFC 8665: OSPF Extensions for Segment Routing](https://www.rfc-editor.org/rfc/rfc8665.html)
- [RFC 1195: Use of OSI IS-IS for Routing in TCP/IP and Dual Environments](https://www.rfc-editor.org/rfc/rfc1195.html)
