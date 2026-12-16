---
title: "NETCONF and YANG Solved Config Management a Decade Ago. Most Networks Still Run on CLI Scripts."
date: 2026-12-15
showHero: true
draft: false
description: "NETCONF with YANG models gives you transactional, validated config pushes with real rollback — things screen-scraped CLI automation has never had. Here's how the protocol actually works, and the practical reasons most shops still lean on CLI templating instead."
tags: ["NETCONF", "YANG", "Automation", "Protocol Deep Dive", "NetDevOps", "Networking"]
showTableOfContents: true
---

## The problem NETCONF was built to fix

Push a config change over SSH to twenty routers with a Jinja2 template and an `expect`-style script, and you've recreated the same failure mode network engineers have lived with for decades: no atomic commit across the batch, no structured way to validate a change before it lands, and a rollback plan that amounts to "re-run the old template and hope." The device's CLI was designed for a human typing commands one at a time, not for a program pushing structured data — and scraping text output back out of `show` commands to confirm what happened is exactly as fragile as it sounds.

**NETCONF** (RFC 6241, finalized in 2011, building on the earlier RFC 4741) was built to replace that with something a program can reason about: config as structured data, operations with defined semantics, and a transaction model that supports validate-before-commit and real rollback. **YANG** (RFC 7950) is the modeling language that defines what that structured data actually looks like for a given feature — an interface, a BGP neighbor, an ACL — so both ends of the conversation agree on the shape of the config, not just its final rendered text.

## How the protocol is actually layered

NETCONF splits cleanly into four layers, and understanding the split explains a lot about why it behaves differently from CLI automation:

1. **Secure transport** — NETCONF runs over SSH (RFC 6242) or mutually-authenticated TLS (RFC 7589), not over telnet or an unauthenticated channel. The session is always encrypted and the device always authenticates the client.
2. **Messages** — Requests and responses are framed as RPCs, encoded in XML (with a later-added JSON option), each one carrying a unique message ID so responses can be correlated even over an asynchronous session.
3. **Operations** — A fixed set of base operations the protocol defines regardless of vendor: `get`, `get-config`, `edit-config`, `copy-config`, `delete-config`, `lock`, `unlock`, `close-session`, `kill-session`, plus optional capabilities like `:validate` and `:candidate` that a device advertises if it supports them.
4. **Content** — The actual configuration and operational data, structured according to YANG models, is what rides inside those operations.

That layering is the point: the transport, message framing, and operation set are vendor-neutral and fixed by the RFCs. Only the content layer — what a BGP neighbor or a VLAN looks like as YANG-modeled data — varies by vendor and platform, and even that variance is bounded where a device implements a standard model (OpenConfig or an IETF YANG module) instead of a proprietary one.

## Datastores and the transaction model

The capability that most distinguishes NETCONF from CLI scripting is its support for multiple **configuration datastores**:

- **`running`** — the live, active configuration, always present.
- **`candidate`** — an optional staging datastore (advertised via the `:candidate` capability) where you can stage a full set of changes, inspect them, and only commit them to `running` as one atomic operation.
- **`startup`** — the configuration a device loads on boot, separate from whatever's currently running.

Pushing a change through the candidate datastore looks like: `lock candidate` → `edit-config` against candidate with your changes → `validate` (if the device supports it) → `commit`, which atomically moves the candidate into running → `unlock`. If anything in that sequence fails, nothing has touched the live configuration — compare that to a CLI script that's applied commands 1 through 14 of 20 before hitting a syntax error on an unsupported platform variant, leaving the device in a state nobody explicitly designed. Many implementations also support `:confirmed-commit`, which auto-reverts a commit if a follow-up confirmation doesn't arrive within a timeout — a built-in safety net for a change that breaks reachability to the very session you're managing the device from.

## Where YANG does the heavy lifting

YANG models are what let `edit-config` be more than "send some well-formed XML and hope the device accepts it." A YANG module defines containers, lists, leaves, types, and constraints — a BGP neighbor's address has to be a valid IP, a VLAN ID has to fall in range, a leaf marked `mandatory` has to be present — and a NETCONF server validates incoming config against that model before it's allowed to commit. That's structural validation the device itself enforces, not something your automation framework has to reimplement in Python for every platform it targets.

The catch, and it's a real one: for years, every vendor shipped its own **native YANG models** reflecting that vendor's own config hierarchy, which meant a `edit-config` payload built for one platform's BGP model didn't translate to another's. **OpenConfig** and IETF-standard YANG modules exist specifically to close that gap by defining vendor-neutral models for common constructs (interfaces, BGP, ACLs, routing policy), which a growing but still incomplete set of platforms implement alongside their native models. Choosing which model to target — native, OpenConfig, or an IETF module, where more than one is available — is itself a real design decision in any automation effort, not just an implementation detail.

## So why hasn't this replaced the CLI?

Given transactional commits, structural validation, and vendor-neutral models all exist and have for over a decade, the honest question is why most production networks are still run through CLI templating rather than NETCONF/YANG pipelines. A few practical reasons, not hand-waving:

- **Model coverage gaps.** Plenty of platform-specific features — vendor QoS extensions, niche hardware settings — simply aren't modeled in YANG on a given platform, or only partially are. Teams end up needing a CLI fallback for the long tail regardless, which undercuts the case for building a second, parallel automation stack just for the parts that are modeled.
- **Native-model fragmentation.** Where YANG support exists but is vendor-native rather than OpenConfig/IETF, you've traded "scrape text output per platform" for "map a different tree structure per platform" — real progress on validation and transactionality, but not the write-once-target-anything outcome people sometimes expect walking in.
- **Tooling and skills inertia.** A CLI template an engineer can read and debug by eye has a lower bar to maintain than a NETCONF/YANG pipeline that requires understanding XML/JSON payload construction, datastore semantics, and how a given platform's YANG tree actually maps to the feature you want. That's a real cost, not a reason to dismiss the better architecture, but it's why migrations happen gradually, system by system, rather than as a single cutover.
- **It solves config, not everything.** NETCONF/YANG is a config-management and operational-data protocol. For high-frequency streaming telemetry, the industry has largely converged on gNMI instead — [which we covered when we wrote about streaming telemetry replacing SNMP polling](/blog/gnmi-openconfig-streaming-telemetry/) — so a modern automation stack frequently ends up using NETCONF (or RESTCONF, RFC 8040's HTTP-based sibling) for config and gNMI for telemetry, rather than one protocol for both.

## Where it's worth adopting first

The pragmatic path most teams that have actually made this stick have taken: start with NETCONF/YANG for the config changes that are highest-volume and highest-risk under CLI scripting — standardized interface and VLAN provisioning, routing-policy pushes across a fleet, anything currently done via a brittle template-and-SSH pipeline — and keep CLI access for the long-tail, rarely-touched settings that aren't worth modeling. Validate-before-commit and atomic rollback pay for themselves fastest exactly where change volume and blast radius are both high, which is also where a bad CLI push does the most damage.

Sources: [RFC 6241 — Network Configuration Protocol (NETCONF)](https://www.rfc-editor.org/rfc/rfc6241) · [RFC 7950 — The YANG 1.1 Data Modeling Language](https://datatracker.ietf.org/doc/html/rfc7950) · [AWS: What Is NETCONF?](https://aws.amazon.com/what-is/netconf/)
