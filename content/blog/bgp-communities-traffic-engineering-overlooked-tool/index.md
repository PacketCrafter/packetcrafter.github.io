---
title: "BGP Communities Are Still the Most Underused Knob on Your Edge Routers"
date: 2026-12-13
showHero: true
draft: false
description: "Most shops use BGP communities for one thing — tagging routes for a route-map match — and never touch the well-known communities that let you shape inbound traffic engineering, blackhole DDoS sources, or signal intent to a provider without ever opening a ticket."
tags: ["BGP", "Traffic Engineering", "Routing Security", "Protocol Deep Dive", "Networking"]
---

## The feature most engineers use at 10% of its capability

BGP communities (RFC 1997, extended well past it since) are a 32-bit tag attached to a route advertisement, and in most networks they're used for exactly one purpose: internal classification, so a route-map or policy-statement downstream can match on a tag like `65000:100` and do something with it. That's a legitimate and common use, but it's also the most boring thing communities can do, and it leaves a lot of built-in, provider-supported functionality sitting unused.

The more interesting use case is **using communities to talk to your upstream provider's routers**, not just your own. Most transit providers and many peering fabrics publish a list of communities their network will act on when they see it on a route you advertise to them. That's a remote-control interface for traffic engineering you already have access to, and a surprising number of network teams have never looked at their provider's community list.

## What well-known and provider-defined communities actually let you do

**Well-known communities** (defined in the IANA registry, action is standardized) include:

- `NO_EXPORT` (`0xFFFFFF01`) — don't advertise this route beyond the local AS boundary (or confederation).
- `NO_ADVERTISE` (`0xFFFFFF02`) — don't advertise this route to any BGP peer at all.
- `NO_EXPORT_SUBCONFED` / newer refinements — tighter scoping within confederations.
- `BLACKHOLE` (RFC 7999, `0xFFFF029A`) — signals upstream to drop traffic toward this prefix, the standard mechanism behind most DDoS remote-triggered blackholing (RTBH) setups. If you're not already using this with your transit providers, it's worth checking whether they support it — it's one of the fastest ways to stop a volumetric attack from saturating your inbound links, because the drop happens upstream, not on your own edge.

**Provider-defined communities** are where the real traffic-engineering leverage lives. Most large transit providers publish communities that let a customer, without any provider-side ticket or config change, do things like:

- Prepend their AS a configurable number of times on a specific route, toward a specific peer or region, to de-preference an inbound path.
- Set local preference on a provider's side for how they treat a route internally.
- Control which peers or peering regions a route gets advertised to at all — useful for steering inbound traffic away from a congested or expensive path.
- De-preference or suppress advertisement to a specific downstream peer without touching your own router's egress policy toward them.

This matters because inbound traffic engineering is otherwise one of the hardest problems in BGP — you can't directly control how other autonomous systems route toward you, you can only influence it indirectly through AS-path prepending, selective advertisement, or MED, all of which are blunt instruments. Provider communities give you a more precise lever, because you're asking the provider's own routers, which *do* have more direct influence over that inbound path, to apply a specific, documented behavior on your behalf.

## The 2026 addition worth knowing about: standardized link-bandwidth signaling

RFC 10005, published in 2026, standardizes the **BGP Link Bandwidth Extended Community** — previously a widely deployed but vendor-specific (Cisco-originated) extended community used mostly for unequal-cost multipath load balancing in VPN and data-center fabrics, where you want traffic split across equal-cost paths in proportion to actual link capacity rather than evenly. Standardizing it matters for multi-vendor environments specifically: a community that worked predictably in an all-Cisco shop for years can now be expected to interoperate correctly across platforms that previously implemented it as a quasi-proprietary extension, or didn't support it at all.

## Why this is worth an afternoon of your time

The practical reason most engineers under-use communities isn't that the feature is hard — tagging and matching on a community is routine BGP policy work most people already know. It's that provider community lists live in a PDF or a portal page nobody bookmarks, and nobody revisits them after initial circuit turn-up. If you haven't looked at your transit providers' published BGP community documentation in the last year or two, it's worth doing: the list tends to grow, well-known communities like `BLACKHOLE` get wider support over time, and a traffic-engineering problem you've been solving with AS-path prepending hacks might have a cleaner, more precise, already-documented community-based solution sitting unused in a provider's NOC wiki.

Sources:
- [RFC 10005: BGP Link Bandwidth Extended Community](https://www.rfc-editor.org/rfc/rfc10005.html)
- [RFC 8642: Policy Behavior for Well-Known BGP Communities](https://www.rfc-editor.org/rfc/rfc8642)
- [IANA: BGP Well-Known Communities Registry](https://www.iana.org/assignments/bgp-well-known-communities/bgp-well-known-communities.xhtml)
