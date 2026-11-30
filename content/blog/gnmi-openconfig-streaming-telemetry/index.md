---
title: "Streaming Telemetry: Why gNMI and OpenConfig Are Replacing SNMP Polling"
date: 2026-11-29
showHero: true
draft: false
description: "SNMP polling doesn't scale to modern network observability needs. Here's how gNMI and OpenConfig models deliver push-based, structured telemetry instead — and what actually changes operationally when you adopt them."
tags: ["Telemetry", "gNMI", "OpenConfig", "Automation", "Networking", "Observability"]
showTableOfContents: true
---

## The problem with polling

SNMP has been the default way to pull operational state off network devices for over three decades, and its core model hasn't changed: a management station polls a device for a MIB object, waits for a response, and repeats on an interval. That model has two structural problems that get worse as networks get bigger and faster.

First, polling is fundamentally a tradeoff between freshness and load. Poll every 5 minutes and you miss transient events — a flapping interface, a brief queue-depth spike — that matter for troubleshooting. Poll every few seconds across thousands of OIDs on hundreds of devices, and you risk the polling traffic itself becoming a meaningful CPU and bandwidth cost on the control plane you're trying to observe. There's no interval that's simultaneously cheap and fast enough for real incident response.

Second, SNMP's data model is thin. MIBs are vendor- and feature-specific, inconsistently implemented, and the protocol itself (particularly SNMPv2c, still common in production) has limited type structure and weak security. Building a cross-vendor, cross-platform monitoring pipeline on SNMP usually means a pile of per-vendor MIB translation logic that breaks every time a vendor ships a new OS version.

## The alternative: push, don't poll

**Streaming telemetry** flips the model: instead of the collector asking "what's your counter value right now?" on an interval, the device itself pushes structured updates — either on a defined cadence, or **on-change**, the moment a value actually moves. That second mode is the real unlock: an interface flap or a BGP state transition gets reported the instant it happens, not whenever the next poll cycle lands.

**gNMI (gRPC Network Management Interface)**, developed initially at Google and now widely implemented across Arista, Cisco, Juniper, Nokia, and others, is the transport and protocol layer for this. It runs over gRPC/HTTP2, which gives it efficient binary serialization (protobuf), built-in multiplexing, and TLS by default — a meaningfully different security posture than SNMPv2c's community strings sent in the clear. gNMI defines a small set of RPCs that matter operationally:

- **Subscribe** — the core of streaming telemetry. A client subscribes to a path in the data tree and receives a stream of updates, either sampled on an interval or on-change.
- **Get/Set** — point-in-time reads and configuration pushes against the same data tree, which is what lets gNMI double as a config-management channel, not just a telemetry one.
- **Capabilities** — lets a client discover what models and encodings a given device actually supports before building automation against it.

## OpenConfig: the data model gNMI carries

gNMI is the pipe; **OpenConfig** is what flows through it. OpenConfig is a set of vendor-neutral YANG data models — covering interfaces, BGP, ISIS, ACLs, platform/hardware state, and more — originally driven by a consortium of large network operators who wanted one schema for "what does a BGP neighbor look like" instead of a different answer from every vendor. A path like `/interfaces/interface[name=Ethernet1]/state/oper-status` means the same thing whether you're querying an Arista switch or a Juniper router that implements the model, which is the entire point: it's what makes a single telemetry pipeline across a multi-vendor estate actually tractable, instead of a translation layer per platform.

In practice, vendor support for OpenConfig models varies — coverage and correctness differ by platform and OS version, and some vendors layer native/proprietary models alongside OpenConfig for features OpenConfig doesn't cover yet. Checking a platform's actual supported path set via gNMI Capabilities, rather than assuming full OpenConfig coverage, is a step worth not skipping during a POC.

## What changes operationally

Adopting gNMI/OpenConfig telemetry isn't just a protocol swap — it changes the shape of the monitoring pipeline:

- **Collectors become stream consumers, not schedulers.** Tools like Telegraf (via its `cisco_telemetry_gnmi` and generic gNMI input plugins), OpenNMS, and purpose-built gNMI collectors subscribe once and receive a continuous stream, rather than owning a polling loop.
- **Time-series storage still matters, but input cardinality goes up.** On-change subscriptions plus per-interface, per-queue, per-neighbor paths can produce far more distinct series than a traditional SNMP poll set, so downstream storage (Prometheus, InfluxDB, TimescaleDB, or a vendor telemetry platform) needs to be sized with that in mind.
- **Config and telemetry can share a client stack.** Because gNMI's Get/Set operate against the same modeled tree as Subscribe, a NetDevOps pipeline that already uses gNMI (or the related gNOI for operational actions) for configuration gets telemetry largely "for free" from the same client library — one less protocol to integrate.
- **On-change subscriptions need backpressure handling.** A device under duress — a route flap storm, a failing optic — can produce a burst of updates well above its steady-state rate. Collector pipelines built assuming SNMP's bounded poll rate can get overwhelmed if they don't account for this.

## Where this fits in a migration plan

SNMP isn't disappearing from brownfield estates anytime soon — plenty of platforms, especially on the access-switch and legacy-appliance end, still only speak SNMP, and ripping it out wholesale isn't realistic. The more common pattern is running both in parallel: gNMI/OpenConfig for platforms that support it, feeding the primary observability pipeline, with SNMP retained for whatever can't yet speak the newer protocol. Treat gNMI coverage as a factor in your next refresh cycle's vendor/platform selection, not as an all-or-nothing cutover.
