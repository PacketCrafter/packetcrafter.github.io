---
title: "HPE Puts an Agentic Harness Around Marvis — and Agentic AI Inside the Switch Itself"
date: 2026-12-05
thumbnail: "feature.png"
showHero: true
draft: false
description: "HPE's new Marvis agentic harness coordinates autonomous remediation across wireless, wired, SD-WAN and data center domains under policy guardrails. The more interesting move may be the CX7300 — a campus switch HPE calls the first to run AI models locally, at the connection point."
tags: ["AI Networking", "AIOps", "Agentic AI", "HPE", "Aruba", "Networking"]
---

## What HPE announced

On December 3, HPE expanded its "self-driving networking" pitch with two related pieces: a software layer that lets Marvis reason across tools and take autonomous action, and new hardware built to run AI locally rather than only in the cloud.

**The Marvis agentic harness** is the orchestration layer. HPE describes it as combining customer network telemetry with patterns learned from its support case history, then coordinating actions across wireless, wired, SD-WAN, routing, data center, and security domains — plus approved third-party systems. The headline claim is an "experience assurance and remediation" loop: detect degraded user experience, select the right tool to fix it, apply the fix, and verify service actually recovered, without a human manually working the ticket end to end.

Concretely, HPE lists autonomous responses to: rogue access points, conflicting IP addresses, network loops, and stuck ports in campus and branch environments; and dynamic packet capture, unstable-interface and faulty-optic remediation, switch crash analysis, and AI-driven application performance triage in the data center. A companion feature, **Marvis minis**, runs proactive synthetic testing — simulating user and device activity to surface problems before a human reports them, and to confirm a fix actually worked.

On autonomy: HPE says actions run under **policy controls and operator approval**. What isn't clear from the announcement is the granularity — which of those nine-plus action categories can execute without a human in the loop versus which only ever reach "recommended fix, awaiting approval." That distinction is the whole ballgame for whether this is AIOps-with-better-UX or something that actually changes operational risk, and HPE's own materials don't spell it out action-by-action.

## The CX7300: AI inference at the access layer

The hardware half is arguably the more novel claim. The **HPE Networking CX7300** is pitched as the industry's first "agentic access switch" — built around HPE's Vision ASIC (VSN400), it runs small language models **locally on the switch**, analyzing users, devices, sessions, and behavior right at the point where a device connects, rather than shipping everything to a cloud controller for analysis.

Local functions include packet capture, identity-based policy enforcement, and anomaly detection — all at the edge port, with insights then shared up to Marvis for broader correlation and response. This is a meaningfully different architecture from the "collect telemetry, ship to cloud AI, push config back down" pattern that's defined AIOps for the past several years. Running inference on-switch cuts the round-trip latency for detection and keeps raw behavioral data from leaving the device, which matters for both response time and for anyone with data-residency or air-gap requirements.

## Why this matters beyond the press release

We [covered the broader "agentic AI in NetOps" positioning in November](/ai-networking/agentic-netops-roundup-november-2026/), where the split between Cisco's and HPE/Juniper's approaches to autonomy was the interesting part. This announcement sharpens that picture in two ways:

1. **On-box AI is becoming a hardware differentiator, not just a software feature.** If "runs a model locally at line rate" becomes table stakes for access switches the way deep packet inspection ASICs did for an earlier generation of security appliances, that's a real shift in what you evaluate when buying switching hardware — not just port density and throughput, but what's running on the control-plane CPU and what data never has to leave the box.

2. **The approval-gating question isn't going away.** Every vendor in this space — HPE included — leads with "policy controls and operator approval" as the safety mechanism. That's the right instinct, but it only holds up if the approval step is granular and legible: an operator approving "fix stuck port Gi1/0/24" is a very different risk profile than approving "Marvis will handle data center remediation" as a blanket policy. Until vendors publish more detail on what's actually auto-executable versus recommend-only by default, treat "self-driving" marketing language with the same skepticism you'd apply to the term in the automotive world — ask what level of autonomy, under what conditions, with what fallback.

HPE's announcement gives no availability dates or pricing for the CX7300 or the agentic harness rollout, so there's nothing to deploy or evaluate hands-on yet. Worth tracking as it reaches GA.

Sources: [IT Brief Asia: HPE unveils agentic AI networking tools & new switch](https://itbrief.asia/story/hpe-unveils-agentic-ai-networking-tools-new-switch) · [aithority.com: HPE Accelerates Secure, Self-Driving Networking With New Agentic AI and Security Innovations](https://aithority.com/security/hpe-accelerates-secure-self-driving-networking-with-new-agentic-ai-and-security-innovations/)
