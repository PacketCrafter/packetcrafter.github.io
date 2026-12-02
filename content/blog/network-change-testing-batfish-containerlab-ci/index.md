---
title: "Before You Push: Testing Network Changes the Way Software Teams Test Code"
date: 2026-12-01
showHero: true
draft: false
description: "Config templates, control-plane analysis, and emulated topologies each catch a different class of network bug before it reaches production. Here's what Batfish, containerlab, and a CI pipeline actually verify — and what none of them can."
tags: ["NetDevOps", "Automation", "CI/CD", "Testing", "Networking"]
showTableOfContents: true
---

A software team wouldn't dream of merging code without a test suite running first. Most network teams still push configuration changes with nothing more than a peer review and a maintenance window. The tooling to close that gap has existed for years — Batfish, containerlab, and ordinary CI pipelines — but it's worth being precise about what each one actually catches, because they're not interchangeable and none of them alone is "testing your network."

## Three different questions, three different tools

**"Did I generate the config I meant to generate?"** This is a templating problem, not a networking problem. If you're rendering device configs from Jinja2 templates and a YAML data model, the failure mode is a typo in a variable name, a loop that silently skips a VLAN, or a template that worked for one vendor's syntax and breaks on another. The fix is unit-testing the rendering step itself — render the template against known-good input and diff the output against an expected "golden config," the same way you'd snapshot-test a function's output. This step never touches a device or a control-plane simulation; it's pure text comparison, and it should run in seconds as part of every commit.

**"Will this configuration do what I think it does, once deployed?"** This is where **Batfish** fits. Batfish parses real device configuration syntax (not an idealized model) and builds a control-plane and data-plane model from it, letting you ask questions like: does this ACL change block traffic I didn't intend to block, is there a routing loop between these two changed devices, did this BGP policy change leak a prefix it shouldn't have, would this change break reachability between two specific subnets. Critically, Batfish answers these questions without a live network or lab — it's static analysis over the configuration text, which is why it can run in a CI pipeline against every proposed change in seconds to minutes, checking the diff between current and proposed state rather than requiring a full topology rebuild.

**"Does the actual software stack behave correctly when these boxes talk to each other?"** Batfish's control-plane model is a simplification — it doesn't run the real NOS, so things like platform-specific bugs, QoS queuing behavior, a vendor's particular BGP timer quirks, or interactions with software you can't easily model (a service mesh sidecar, a specific SD-WAN overlay implementation) won't show up. That's the gap **containerlab** fills: it spins up a topology of real network OS containers (or VM-backed nodes via vrnetlab for platforms that don't containerize natively) wired together as defined in a topology file, so you get actual control-plane daemons — real OSPF, real BGP, real STP — running against each other. It's heavier and slower than Batfish, but it's testing the real implementation, not a model of it.

## Where this fits in a pipeline

A reasonably mature setup runs the three checks in increasing order of cost, failing fast on the cheap ones:

1. **Template/unit tests** on every commit — milliseconds to seconds, catches rendering mistakes before anything resembling "the network" is involved.
2. **Batfish analysis** on every proposed change — seconds to low minutes, catches reachability, policy, and control-plane logic errors across the whole modeled topology, including devices the change didn't directly touch but that are affected by it (a classic failure mode: a route-map change on one router silently altering what a neighbor three hops away receives).
3. **containerlab integration tests** for changes to core logic, new topologies, or anything touching a protocol with known platform-specific edge cases — minutes, run against a subset of changes rather than every commit, since spinning up and tearing down a multi-node topology doesn't scale to "every PR" the way static analysis does.

A pre-change validation report generated from steps 1–2 (sometimes alongside a vendor's own pre-upgrade or pre-change-assurance tooling) becomes the artifact attached to the change ticket — reviewers look at what will actually change in behavior, not just what lines changed in a diff.

## What none of this replaces

Static analysis and emulated labs both verify *intended* behavior against a model of your network — they can't catch a mismatch between your source of truth (the YAML/CMDB data describing what *should* be deployed) and physical reality: a cable in the wrong port, an optic that's actually DAC when the inventory says SR4, a device that silently reverted a config during a bad reload. That's what post-change validation against live telemetry — the kind of structured, model-driven state that gNMI and OpenConfig streaming telemetry provide — is for, and it's a separate check from pre-change testing, not a substitute for it. Pre-change testing answers "is this change correct"; post-change validation answers "did reality match the change." Treat them as two different gates, not one.

The payoff for building this out isn't eliminating maintenance windows or human review — it's turning "we think this change is safe" into "we verified specific properties this change must preserve," which is a very different conversation with whoever owns the change-approval process.
