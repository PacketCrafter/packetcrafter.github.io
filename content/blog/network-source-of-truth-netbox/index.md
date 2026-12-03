---
title: "Without a Source of Truth, Your Automation Is Just Faster Guessing"
date: 2026-12-03
showHero: true
draft: false
description: "Automation that reads its inputs from spreadsheets, tribal knowledge, or the devices themselves inherits every inconsistency already in your network. A proper source of truth — NetBox or otherwise — is the unglamorous prerequisite that makes the rest of NetDevOps actually safe."
tags: ["NetDevOps", "Automation", "NetBox", "Networking", "IPAM"]
showTableOfContents: true
---

Most of the tooling conversation in network automation is about the exciting part: templating engines, CI pipelines, pre-change validation. None of that matters if the data feeding it is wrong, and for a lot of networks, the data feeding it is a shared spreadsheet, a few people's memory, and whatever the devices currently say — which are frequently three different, mutually inconsistent answers to "what does our network actually look like?"

## The problem a source of truth solves

Ask three questions of a typical mid-size network team: What's the next free /27 in this site? Which devices are still running the old NTP server? What port is this circuit supposed to land on? If the honest answer to any of those is "let me check with [specific person]" or "let me SSH into a few devices and look," you don't have a source of truth — you have a source of best-effort recollection, and your automation is built on top of it.

This matters more as automation matures, not less. A manual change made against stale documentation is a local, recoverable mistake — someone notices the port's wrong and fixes it by hand. A Jinja2 template rendering configs from the same stale data, pushed through CI to forty devices, is the same mistake at scale, with less human review to catch it before it lands. Automation doesn't fix bad data; it propagates it faster and with more confidence.

## What a real source of truth is (and isn't)

A **source of truth (SoT)** is the single, authoritative, machine-readable record of what your network is *supposed to* look like: devices, interfaces, IP space, VLANs, circuits, cable connections, site hierarchy, and the relationships between them. The emphasis on "supposed to" matters — a SoT describes intended state, which your automation renders into configuration and pushes out. It's deliberately distinct from **observed state**, which is what telemetry and streaming data (the kind we've [written about before](/blog/gnmi-openconfig-streaming-telemetry/)) tells you the network is actually doing right now. Confusing the two is a common failure mode: treating live device state as the SoT means every manual console change silently redefines "correct," and treating a point-in-time scrape as a source of truth means it's stale the moment anything changes.

**NetBox** is the most widely adopted open-source tool in this space, combining DCIM (data center infrastructure management — racks, devices, cabling) and IPAM (IP address management — prefixes, VLANs, VRFs) with a REST and GraphQL API, a plugin ecosystem, and increasingly a role as the central object model that other automation tooling reads from and writes to. It's not the only option — some organizations build on NSoT, Nautobot, or a well-disciplined set of version-controlled YAML files — but the pattern NetBox established is the one worth understanding regardless of which specific tool you land on.

## Why this is a NetDevOps prerequisite, not an optional nice-to-have

Consider the typical automation pipeline: data model → rendered config → validated config → pushed config. Every step after "data model" inherits whatever is wrong with it. If your IP data lives in a spreadsheet that two people edit independently, you will eventually generate an overlapping subnet assignment and not find out until a device refuses to come up — or worse, comes up and silently breaks something else. If "which devices exist" is answered by an inventory file someone updates when they remember to, your automation will confidently skip a device that was added six weeks ago and nobody told the pipeline about.

A source of truth converts "what should this network look like" from an oral tradition into a queryable API. That has concrete downstream effects:

- **Templates become genuinely declarative.** Instead of a config template with hardcoded or spreadsheet-sourced variables, it queries the SoT's API for the device's role, site, and connected prefixes, and renders from there. Change the SoT, re-render, and the template output changes correctly — because it was never hand-maintained in the first place.
- **Drift detection becomes possible.** You can only meaningfully ask "does this device's running config match what it should be" if "what it should be" is defined somewhere other than the device's own running config. Comparing live state against a documented intent, rather than against yesterday's backup of the same live state, is what actually catches unauthorized or undocumented changes.
- **IPAM conflicts get caught before deployment, not after.** A SoT with prefix and VLAN data enforced at the data layer — not by convention — rejects an overlapping allocation at creation time instead of at "why did this device just lose connectivity" time.
- **Onboarding and audits stop depending on specific people.** New hires, auditors, and your future self six months from now get an actual queryable record instead of needing an institutional-memory download from whoever's been there longest.

## The part that doesn't get talked about enough

Standing up NetBox (or any SoT) is the easy part — it's an afternoon of Docker Compose or a straightforward install. The hard part, and the reason a lot of SoT initiatives stall, is **data migration and discipline**: getting your actual, messy, inconsistent existing network into the tool accurately, and then maintaining the norm that the SoT is updated *before* a change is made, not reverse-engineered from the device afterward. A source of truth that's three months stale because nobody enforces the update-first workflow is arguably worse than no source of truth at all, because it creates false confidence.

The practical path that tends to work: start with a single well-bounded domain (say, IPAM for one site, or DCIM for one data center), get the workflow discipline right at small scale — change requests update the SoT first, automation reads from it second — and expand scope once that habit is load-bearing. Trying to model your entire global network topology on day one, before anyone's proven the update discipline holds, is the most common way these projects die in a half-finished state that nobody trusts enough to automate against.

If you're building out NetDevOps tooling and haven't settled this layer yet, it's worth treating as blocking work rather than parallel work. A CI pipeline, a templating engine, and a pre-change test suite — the kind we've covered [testing network changes with Batfish and containerlab](/blog/network-change-testing-batfish-containerlab-ci/) — are only as trustworthy as the data they start from.
