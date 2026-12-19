---
title: "Zero-Touch Provisioning: Getting New Switches to Configure Themselves on Boot"
date: 2026-12-19
showHero: true
draft: false
description: "Zero-touch provisioning lets a new switch rack, cable, and power on, then pull its own configuration automatically — no console cable, no engineer on site. Here's how the DHCP-plus-bootstrap mechanism actually works, and the failure modes that catch teams off guard."
tags: ["ZTP", "NetDevOps", "Automation", "Networking", "DHCP"]
---

## The problem ZTP solves

Provisioning a new switch the traditional way means an engineer with a laptop and a console cable, physically or via out-of-band access, typing (or pasting) a base configuration before the device does anything useful. That doesn't scale past a handful of devices a week, and it's the single biggest reason "add a site" or "refresh a closet" projects take longer than the hardware lead time would suggest.

**Zero-touch provisioning (ZTP)** removes the console-cable step entirely. A switch arrives, gets racked, cabled, and powered on — and if it has no existing configuration, it automatically requests and applies one over the network, with no human interaction required at the device itself. The engineering work moves from "configure N devices by hand" to "write and test the automation once," which is the trade every automation effort eventually makes, just applied to day-zero provisioning specifically.

## How it actually works

ZTP is not one protocol — it's a sequence that chains a few existing ones together:

1. **The switch boots with no startup configuration** and, per vendor convention, enters a ZTP or "factory default" boot mode automatically rather than dropping to a local console prompt.
2. **It sends a DHCP request** on its management interface (or, on some platforms, any interface) just like any DHCP client would.
3. **The DHCP server responds with the usual IP/subnet/gateway/DNS information, plus one extra piece: a URL**, delivered via a vendor-specific DHCP option (Cisco uses option 67 or a TLV in option 43; Juniper and Arista have their own conventions, and some platforms support RFC 8572's standardized Secure Zero Touch Provisioning option set). That URL points to a bootstrap script or configuration file on an HTTP, HTTPS, or TFTP server.
4. **The switch fetches that file and executes it.** Depending on platform and design, the fetched artifact might be a full static configuration, a script that determines what configuration to pull next (often by querying a source of truth using the switch's serial number or location), or an installer that stages a specific software image before configuration even happens.
5. **The switch applies the configuration**, reboots if a new image was staged, and comes up as a fully configured, inventoried, monitored member of the network — typically registering itself with monitoring and inventory systems as one of the final steps in the bootstrap script, so the device is visible to NOC tooling from first boot rather than discovered later.

The mechanism that actually decides *which* configuration a given switch gets is the interesting part, and it's where ZTP shades into a broader **source-of-truth** discipline. A bootstrap script that just serves the same static file to every device isn't buying you much beyond "skip the console cable." The real value comes from a script that looks up the requesting device — by serial number, by the DHCP relay information that reveals which subnet/site it's booting from, or by a pre-registered inventory record — and renders a configuration specific to that device's role and location from templates, the same way a mature automation pipeline would generate any other device config.

## The failure modes that catch teams off guard

- **DHCP scope and relay problems.** ZTP depends entirely on DHCP reaching the device, including vendor-specific options, across however many Layer 3 hops separate the switch from the DHCP server. A relay agent (`ip helper-address` or equivalent) that forwards standard DHCP but silently drops or mangles vendor-specific options will leave the switch with an IP address and no bootstrap URL, which looks like "ZTP isn't working" but is actually "DHCP options aren't propagating."
- **Trusting the bootstrap channel.** A bootstrap fetched over plain HTTP or unauthenticated TFTP is an injection point: anyone who can intercept or spoof that DHCP response or that file server controls what configuration a brand-new device applies. RFC 8572 (Secure Zero Touch Provisioning) exists specifically to add certificate-based ownership vouchers and signed bootstrap data to close this gap, but plenty of real-world ZTP deployments still rely on network-level trust (a physically and logically isolated provisioning VLAN) rather than cryptographic verification, which is a reasonable compromise only if that isolation is actually enforced.
- **The "already has a config" trap.** ZTP only triggers on a device with no existing startup configuration. A switch that's been used in a lab, a staging rack, or a previous role — and still has leftover configuration — won't enter ZTP mode no matter how correctly the DHCP and bootstrap infrastructure is set up. RMA'd and recycled hardware is the most common source of this confusion, because it looks identical to a ZTP infrastructure failure from the field.
- **Version skew between the bootstrap script and the fleet.** If the configuration-rendering logic lives in a script that isn't under the same change control as everything else (templates, source-of-truth schema, role definitions), it drifts out of sync silently, and the failure only shows up the next time someone provisions a new device — often months after the drift was introduced.

## Where it fits in a broader automation pipeline

ZTP is a day-zero mechanism, not a substitute for ongoing configuration management. A well-designed pipeline treats ZTP as the first handoff to the same tooling (Ansible, templated configs rendered from a source of truth like NetBox, a CI pipeline that validates changes before they ship) that manages the device for the rest of its life — not a separate, one-time process with its own templates that diverge from day-two automation. Get that handoff right, and racking a new switch becomes genuinely boring: plug it in, walk away, and find it fully configured and inventoried by the time you're back at your desk.
