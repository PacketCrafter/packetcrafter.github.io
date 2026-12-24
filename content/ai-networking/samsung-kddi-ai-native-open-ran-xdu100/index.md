---
title: "Samsung and KDDI Deepen AI-Native Open RAN Partnership — What's Actually New"
date: 2026-12-21
thumbnail: "feature.png"
showHero: true
draft: false
description: "Samsung and KDDI are expanding a vRAN partnership that started in 2021, centered on a new general-purpose-CPU baseband (XDU100) and a set of AI-driven radio features. The throughput numbers are vendor projections, not measured results — here's what's confirmed and what isn't."
tags: ["AI Networking", "AIOps", "Open RAN", "5G", "Telecom", "Networking"]
---

## What was announced

On December 16, 2026, Samsung and KDDI signed an expanded strategic partnership to roll out **AI-native Open RAN** across KDDI's network in Japan, building on a relationship that started with an initial vRAN deployment in 2021 and deepened when KDDI named Samsung a main vRAN vendor in 2024. Commercial deployment is slated to begin in 2027.

This isn't a greenfield RAN architecture — it's an extension of virtualized RAN (vRAN), where radio baseband processing that used to run on purpose-built silicon moves onto general-purpose compute. The news here is specifically about hardware and AI-feature additions to that existing model, not a new radio access technology.

## What's in the announcement

**XDU100 — a general-purpose-CPU baseband unit.** Samsung's new XDU family keeps the physical form factor and specs of a traditional baseband unit, but the processing runs on general-purpose CPUs rather than fixed-function DSPs or custom ASICs. The XDU100 variant, intended for outdoor deployment, runs on the latest Intel Xeon 6 SoC. Samsung says it's built to operate reliably across a wide temperature and weather range — a vendor claim, not an independently verified spec.

**AI RAN software features.** The stack includes uplink and downlink channel classifiers, link adaptation, channel estimation, and a MU-MIMO scheduler, delivered alongside Samsung's existing vRAN, vCore, and CognitiV Network Operations Suite (NOS) components. Samsung's pitch is that these are software-upgradable on existing platforms rather than requiring a hardware refresh — which, if true, is the more durable part of the announcement for anyone tracking the economics of RAN upgrades.

**Radios.** The rollout includes Massive MIMO radio units alongside the new baseband hardware.

## What's a projection, not a result

Samsung states it *expects* a 50% increase in uplink throughput and a 30% increase in downlink throughput in the initial commercial phase, with more gains promised later. KDDI's CEO adds that the deployment "will demonstrate" performance and reliability and cites higher capacity and lower latency — without quantifying either. None of this comes with a stated baseline, test methodology, or site data. Treat it the way you'd treat any pre-deployment vendor throughput claim: directionally informative, not something to build a capacity plan around until field numbers show up.

## Why this matters beyond the RAN

The architectural bet here — moving baseband processing onto general-purpose x86 silicon and layering AI-driven radio optimization on top via software — mirrors what's already happened in the wired network stack: fixed-function hardware giving way to merchant silicon plus software, with AI increasingly doing the real-time tuning that used to require manual RF planning or vendor-proprietary SON (self-organizing network) logic. If you support RAN-adjacent infrastructure (transport, backhaul, edge compute for MEC), the direction of travel — AI-assisted radio parameter tuning running on commodity compute at the edge — is the part worth tracking, independent of whether Samsung's specific throughput numbers hold up in KDDI's network.

## What to watch

- Whether Samsung publishes measured throughput results once the 2027 commercial phase starts, and how they compare to the pre-deployment projections.
- Whether "software-upgradable AI RAN features on existing platforms" holds up for operators who aren't buying new XDU hardware, or turns out to require the new baseband to get the stated gains.
- Power and space implications of general-purpose-CPU basebands versus purpose-built RAN silicon at scale — a question the wired side of networking already went through with merchant silicon switches, with real but non-obvious trade-offs.

Source: [Samsung — Samsung and KDDI Deepen Strategic Partnership to Advance AI-Driven Network Evolution](https://www.samsung.com/global/business/networks/insights/press-release/1215-samsung-and-kddi-deepen-strategic-partnership-to-advance-ai-driven-network-evolution/)
