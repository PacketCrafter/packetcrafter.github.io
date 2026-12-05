---
title: "RPKI Covers Two-Thirds of the Internet's Routes. Here's What It Doesn't Protect You From."
date: 2026-12-05
showHero: true
draft: false
description: "Route Origin Validation is the most successful routing-security deployment in BGP's history, and it still leaves forged-origin hijacks, route leaks, and session-level attacks on the table. What RPKI actually checks, where ASPA fits, and what's still unsolved."
tags: ["BGP", "RPKI", "Routing Security", "Protocol Deep Dive", "Networking"]
showTableOfContents: true
---

## The problem RPKI was built to solve

BGP has no built-in way to verify that the autonomous system announcing a prefix actually has the right to announce it. For most of the internet's history, that's been true by design — BGP is a reachability protocol, not an authorization protocol — and the consequence is a steady stream of route hijacks, from the accidental (a misconfigured filter leaks a full table) to the deliberate (an attacker originates someone else's prefix to intercept or black-hole their traffic).

The **Resource Public Key Infrastructure (RPKI)** is the industry's answer to the simplest version of this problem: can we at least cryptographically prove which AS is *authorized* to originate a given prefix? A **Route Origin Authorization (ROA)** is a signed object, issued by the holder of an IP block through their Regional Internet Registry, that says "AS X is allowed to originate prefix Y, up to length Z." Routers performing **Route Origin Validation (ROV)** fetch these ROAs, compare them against incoming BGP announcements, and mark each route **Valid**, **Invalid**, or **NotFound** — then apply local policy, typically rejecting or deprioritizing Invalid routes.

## Where adoption actually stands

RPKI is, by the numbers, the most successful routing-security initiative the internet has shipped. As of mid-2026, roughly **67% of globally routed prefixes have a ROA** — 65.6% of IPv4 space and 73.5% of IPv6 space — up from single digits a decade ago. ROA counts grew about 23% year-over-year, driven heavily by China's rollout and continued growth across the RIPE and ARIN regions.

But signing a ROA for your own prefixes and *validating other people's* announcements are two different commitments, and the gap between them is wide: measurements cited by RIPE Labs suggest only about **12% of autonomous systems fully validate** incoming routes, while over a third don't validate at all. A ROA protects your prefix only if someone downstream is actually checking it — which means the real-world protection RPKI provides today is "pretty good at major transit providers, inconsistent everywhere else."

## What ROV actually checks — and the gap that leaves

This is the part worth being precise about, because "RPKI-valid" gets treated in a lot of operational conversation as a stronger guarantee than it actually is. ROV validates exactly one thing: **does the origin AS in this announcement match an authorized origin for this prefix?** That's it. It says nothing about the AS path, nothing about whether the announcement's propagation makes topological sense, and nothing about the business relationship between the networks that passed it along.

That narrow scope leaves at least three distinct classes of attack and failure that ROV simply isn't designed to catch:

**Forged-origin hijacks that route through a legitimate-looking path.** If an attacker can get a route accepted with the *correct* origin AS but an illegitimate path to get there — for instance, by compromising or colluding with a network adjacent to the real origin — ROV has nothing to say about it, because the origin checks out. The August 2022 Celer Bridge hijack is the canonical example: the attacker's announcement carried Amazon's legitimate origin AS, so it validated as RPKI-Valid and ran for roughly two and a half hours before being caught, draining funds from a DeFi bridge in the process. **BGPsec**, which would cryptographically sign the full AS path rather than just the origin, is the IETF's answer to this gap — and it remains essentially undeployed at any meaningful scale, largely because it requires hop-by-hop cryptographic signing that doesn't fit how most routers and peering relationships work today.

**Route leaks**, where the origin is completely correct but the announcement propagates somewhere it shouldn't under normal routing policy — the textbook case being a multihomed customer that leaks a full routing table from one upstream provider to another, turning itself into unintended transit. ROV can't evaluate business relationships or policy intent, only cryptographic origin authorization, so a leaked route with a valid origin sails through ROV without so much as a flag.

**Session- and protocol-level attacks** that don't touch routing data integrity at all. A May 2025 incident involving a corrupted BGP Prefix-SID attribute triggered over 150,000 route updates and session flaps at major networks within ten seconds — a stability and availability problem, not a falsified-route problem. No amount of origin or path validation stops an attack that works by breaking the session rather than lying about its contents.

## ASPA: closing the route-leak gap

The IETF's current answer to the route-leak problem is **ASPA (Autonomous System Provider Authorization)**, defined alongside the "Only-to-Customer" (OTC) BGP attribute in RFC 9234. The idea: a network publishes a signed object listing its upstream providers, so a receiving router can check whether an announced AS path is consistent with the customer-provider relationships that are supposed to exist — catching the "customer leaks provider's routes to another provider" pattern that ROV is structurally blind to.

Adoption is early but accelerating off a small base: unique customer AS records in ASPA grew roughly 540% year-over-year, though that's still only an estimated **0.5% of all autonomous systems** publishing a record as of early 2026. Publishing support has rolled out through RIPE NCC and ARIN Online, with APNIC targeting deployment by mid-2026, and the IETF SIDROPS working group is approaching working-group last call on the specification. Several open-source BGP implementations already support ASPA verification, and commercial router vendors are reportedly building it in — but "available" and "deployed at scale" are, as with ROV before it, going to be years apart.

## What this means operationally

If you're running ROV today — and if you're not, this is the argument for starting — know specifically what you're buying:

1. **Do** reject forged-origin announcements where the attacker doesn't control (or can't spoof) a legitimate path through the real origin's neighborhood. This is the overwhelming majority of opportunistic hijacks, including most of the "someone fat-fingered a filter" incidents that make up the bulk of real-world routing leaks.
2. **Don't** assume RPKI-Valid means "this route's path is trustworthy" — it only means the origin AS matches a ROA. A sophisticated, path-aware hijack can still validate cleanly.
3. **Don't** expect ROV to catch route leaks. That's ASPA's job, and ASPA deployment is still in its early-adopter phase — track it, consider publishing your own provider records as the tooling matures, but don't treat it as available protection yet.
4. **Keep your existing BGP hygiene** — max-prefix limits, IRR-based filtering, prefix-length filtering, flap damping — because none of that goes away. RPKI is a layer on top of sound filtering practice, not a replacement for it.

RPKI's two-thirds adoption number is genuinely a win worth acknowledging; it's rare for internet-scale security infrastructure to clear that bar at all. The discipline worth keeping is separating "widely deployed" from "comprehensive" — ROV solves the origin-authorization problem well and was never trying to solve the path-validation or policy-compliance problems, which is exactly why those gaps are still open a decade into its rollout.

Sources: [ipinfo.io: RPKI protects 70% of internet routes](https://ipinfo.io/blog/rpki-protects-70-internet-routes) · [ipregistry.co: RPKI Covers 67% of Routes, But Four Attack Classes Slip Right Past It](https://ipregistry.co/blog/rpki-blind-spots) · [APNIC Blog: RPKI's 2025 Year in Review](https://blog.apnic.net/2026/02/20/rpkis-2025-year-in-review/)
