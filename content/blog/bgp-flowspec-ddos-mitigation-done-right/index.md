---
title: "BGP Flowspec Doesn't Suck. Most Deployments of It Do."
date: 2026-12-07
showHero: true
draft: false
description: "BGP Flowspec gives operators a network-native way to push traffic-filtering rules across an AS at BGP speed — but a string of well-known outages gave it a bad reputation it hasn't fully shaken. What the protocol actually does, where past deployments went wrong, and how to run it without becoming the next cautionary tale."
tags: ["BGP", "Flowspec", "DDoS", "Routing Security", "Protocol Deep Dive", "Networking"]
showTableOfContents: true
---

## The pitch: filtering at BGP speed, not box by box

BGP Flowspec (RFC 8955) extends BGP to carry traffic-filtering rules as routes instead of as something you configure device by device. A Flowspec rule is a BGP NLRI that describes a slice of traffic — source and destination prefix, IP protocol, source and destination port, ICMP type/code, TCP flags, packet length, DSCP value, fragmentation state — paired with an action carried as a BGP extended community: rate-limit it, drop it outright (a rate of zero), redirect it to a route target, re-mark its DSCP, or apply a vendor-specific traffic-action bitmask.

The appeal is obvious if you've ever tried to push an ACL to every edge router during a live DDoS attack: instead of touching N devices individually, you advertise one Flowspec route and let BGP propagate the filter to every router that needs it, as fast as BGP converges. For an ISP or any network with a real edge, that's the difference between a filter landing in seconds and a filter landing after the attack has already done its damage.

## Why a lot of engineers still flinch at the name

Flowspec has a reputation problem, and it's earned. The 2013 Cloudflare outage is the case everyone cites: a Flowspec rule with an illogical packet-size match triggered a line-card malfunction on the hardware it hit, and traffic dropped network-wide rather than just for the intended target. The 2020 CenturyLink outage gets cited for similar reasons. Both became the canonical "never touch Flowspec" stories passed down in NOC folklore, and a decade later the caution has outlived a lot of the original context.

The uncomfortable fact is that adoption today is genuinely hard to measure — a lot of operators who do run it don't talk about it publicly — but by most accounts it sits well below what the IETF and early advocates expected when RFC 8955 was ratified. That's a wasted opportunity at a moment when DDoS attacks keep growing in scale and complexity and more organizations are reaching for third-party cloud scrubbing instead of building the capability themselves.

## What actually goes wrong

Strip away the folklore and the real failure modes are concrete and mostly avoidable:

- **Filter-table exhaustion.** Line-card ASICs have a finite amount of TCAM or equivalent filter memory. Every Flowspec rule — especially one with several match criteria — consumes some of it. Push enough rules, or rules complex enough, and you start degrading line-rate forwarding for everything else on that line card, not just the traffic you meant to filter.
- **Global, not scoped, enforcement.** A Flowspec rule applies across all of a device's interfaces by default. Some platforms let you scope it to specific interfaces, which matters: without that, a rule aimed at one attack vector can quietly take down traffic — including your own management access — that had nothing to do with the incident you were responding to.
- **No sanity-checking before advertisement.** The Cloudflare incident traced back to a rule matching an illogical packet length. The router's handling of that edge case wasn't ideal, but the deeper lesson operators took from it (eventually) was that the automation generating Flowspec rules needs to validate them *before* they go out, the same way you wouldn't push an untested ACL to production without a lint pass.

None of these are protocol flaws. They're the same category of mistake that causes outages with any automated, network-wide change mechanism — the fix is operational discipline, not avoiding the tool.

## Running it without becoming the next war story

If you're evaluating Flowspec rather than avoiding it on reputation alone, the practices that separate a working deployment from an outage are straightforward:

1. **Load-test your actual hardware** with realistic rule counts and match complexity before you rely on it in an incident. Know where your filter-table ceiling is before you hit it live.
2. **Scope rules to interfaces wherever the platform supports it**, rather than accepting global enforcement as the default behavior.
3. **Validate rules programmatically before advertisement** — reject nonsensical matches (impossible packet lengths, contradictory port/protocol combinations) the same way a CI pipeline would reject a syntactically broken config.
4. **Monitor continuously**, not just at advertisement time — a rule that was safe for the traffic profile it was written for can become a problem as traffic patterns shift.
5. **Keep a tight, explicit policy on who can originate Flowspec routes and what rule shapes are permitted**, rather than treating it as a general-purpose filtering mechanism anyone on the team can reach for.

Flowspec gives you a real, network-native defense against volumetric and protocol-based attacks, at a speed that per-device ACL pushes can't match. The operators getting value out of it today are the ones who treat it with the same change-control rigor as any other automated, blast-radius-wide network change — not the ones avoiding it because of a thirteen-year-old outage that was, in the end, a validation failure rather than a protocol failure.

Sources:
- [APNIC: 'BGP Flowspec doesn't suck. We're just using it wrong'](https://blog.apnic.net/2025/04/04/bgp-flowspec-doesnt-suck-were-just-using-it-wrong/)
- [APNIC: The ultimate weapon against DDoS — BGP Flowspec](https://blog.apnic.net/2024/09/18/the-ultimate-weapon-against-ddos-bgp-flowspec/)
- [RFC 8955: Dissemination of Flow Specification Rules](https://datatracker.ietf.org/doc/html/rfc8955)
