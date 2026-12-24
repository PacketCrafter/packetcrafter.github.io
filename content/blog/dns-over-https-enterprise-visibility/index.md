---
title: "DNS Over HTTPS Didn't Break Your Network. It Broke Your Visibility Into It."
date: 2026-12-13
showHero: true
draft: false
description: "DoH doesn't change what DNS does — it changes who can see it happen. For a protocol most security and NetOps tooling quietly depends on being inspectable, that's a bigger problem than it sounds, and disabling it isn't the full answer."
tags: ["DNS", "Network Security", "DoH", "Protocol Deep Dive", "Networking"]
---

## The protocol didn't change. The transport did.

DNS over HTTPS doesn't alter DNS semantics — it's still queries and responses, still the same record types, still resolvable the same way. What it changes is the transport: instead of a plaintext UDP/TCP packet on port 53 that any device on the path can read, a DoH query is wrapped inside a standard HTTPS request on port 443, indistinguishable at a glance from any other web traffic to that server. Browsers (Firefox and Chrome both shipped it between 2018 and 2020) and now Windows Server's DNS role support it natively, and in a lot of deployments it's on by default unless an administrator explicitly turns it off.

For an end user, that's a privacy win — a coffee-shop Wi-Fi operator or transit ISP can no longer passively log which domains you're resolving. For an enterprise network and security team, it quietly removes a signal that a large fraction of existing tooling assumes it will always have.

## What actually depended on plaintext DNS being inspectable

It's worth being specific about what breaks, because "DNS visibility" is doing a lot of work as a phrase:

- **DNS-based security filtering** (the category that includes most "secure DNS" / DNS firewall products) works by inspecting or redirecting query traffic on port 53. A DoH query to an external resolver routes around it entirely — the filter never sees the request.
- **DNS-based threat hunting and detection** — newly observed domains, DNS beaconing patterns, algorithm-generated domain detection — depends on a visible stream of queries to analyze. Encrypted DoH traffic collapses into "HTTPS traffic to an IP," which is a much weaker signal.
- **Passive DNS logging**, used in incident response to answer "what did this host resolve, and when," loses its primary data source for any endpoint using an external DoH resolver instead of the configured internal one.
- **Network flow analysis that correlates DNS lookups with subsequent connections** — a standard way of explaining *why* a host suddenly talked to a new IP — loses the DNS half of that correlation.

None of this is hypothetical concern; it's documented adversary tradecraft. DoH has been used for C2 channels, exfiltration, and backup communications specifically because it blends into ordinary encrypted web traffic and bypasses DNS-layer controls that would otherwise catch it.

## The three responses, and why none of them is a complete fix

Guidance from CMU's SEI and similar sources generally converges on three strategies, and it's worth understanding why each one is partial:

1. **Disable DoH on managed endpoints**, via centrally managed browser and OS policy. This is the cleanest fix for devices you control, and it's usually the right first move — but it does nothing for BYOD, contractor laptops, IoT, or any software that ignores group policy and ships its own resolver logic.
2. **Block known DoH provider endpoints** at the firewall, forcing clients back to port 53 against your own resolvers. This catches the common case (a browser defaulting to a well-known public DoH provider) but is a blocklist problem at heart: anyone can stand up a new DoH endpoint, and a sufficiently motivated adversary or a privacy-motivated user will find one you haven't blocked yet.
3. **Assume some DoH gets through and invest in detecting it** — content inspection for DoH-specific markers (`application/dns-message`, `application/dns-json`, the `/dns-query` path) where you're already doing TLS inspection; network traffic analysis looking for HTTPS connections with no matching plaintext DNS request, or hosts talking to newly observed domains; and in higher-assurance environments, allowlisting approved destinations outright and denying everything else by default.

The honest framing is that strategies 1 and 2 reduce the problem's surface area, and strategy 3 is where you actually deal with what gets through. An enterprise that only does #1 and #2 and calls DNS visibility "solved" is going to be surprised the first time an incident involves a device or app that didn't play along.

## Where this leaves network teams

The practical move isn't picking one of the three — it's layering them and being honest about what each one doesn't cover. Standardize on policy-enforced DoH to your own internal resolvers (so encryption happens, but you're still the one doing the resolving and logging), block egress to public DoH endpoints you haven't approved, and build detection for the traffic pattern DoH leaves behind rather than relying on catching it by content alone. If your SIEM or NDR tooling was built assuming it would always see plaintext DNS, it's worth explicitly asking the vendor how it handles a network where that assumption no longer holds — because for a growing share of your traffic, it already doesn't.

Sources:
- [DNS Over HTTPS: 3 Strategies for Enterprise Security Monitoring — Carnegie Mellon SEI](https://www.sei.cmu.edu/blog/dns-over-https-3-strategies-for-enterprise-security-monitoring/)
- [DoH is now generally available on Windows DNS Server — Microsoft Tech Community](https://techcommunity.microsoft.com/blog/networkingblog/doh-is-now-generally-available-on-windows-dns-server/4526839)
