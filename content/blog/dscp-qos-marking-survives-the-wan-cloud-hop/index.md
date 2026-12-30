---
title: "Your DSCP Markings Don't Survive the Trip to the Cloud. Here's Where They Die."
date: 2026-12-27
showHero: true
draft: false
description: "QoS marking schemes designed for a campus or MPLS WAN routinely get rewritten, stripped, or simply ignored the moment traffic crosses into the internet, a cloud provider's network, or an SD-WAN overlay. Here's what actually happens to DSCP at each boundary."
tags: ["QoS", "DSCP", "SD-WAN", "Cloud Networking", "Networking"]
---

## Marking something doesn't mean prioritizing it

A lot of QoS designs are built on an assumption that was mostly true inside a single administrative domain and is mostly false the moment traffic leaves it: that a DSCP value set at the edge will be honored, or at least preserved, all the way to the destination. In practice, DSCP is advisory within a domain you control and gets treated as untrusted input — rewritten, zeroed, or ignored outright — at almost every boundary where your traffic crosses into infrastructure you don't control. Understanding exactly where that happens is more useful than another explainer on what EF and AF41 mean, because the marking scheme was never the hard part.

## Boundary one: your own router's trust configuration

Before anything leaves your network, the first place markings get altered is at your own ingress trust boundary, and it's worth stating because it's the most common self-inflicted QoS failure: if an interface isn't explicitly configured to trust incoming DSCP (or CoS, for 802.1p), most platforms default to untrusted and remark everything to best-effort or to a single configured value at that port. A classification and marking policy applied correctly at the data center edge is worthless if the campus access switch two hops upstream resets every packet to DSCP 0 because nobody set the trust boundary to match the design. This is boring and unglamorous to audit, which is exactly why it's the most common place a QoS design quietly fails before packets even reach the interesting boundaries.

## Boundary two: the public internet

Once traffic crosses onto the public internet, DSCP markings are functionally decorative for almost all traffic. ISPs widely zero or rewrite DSCP at their network edge, both because historical boundary trust models treat external markings as unverifiable (nothing stops an end host from marking everything EF to get priority) and because inter-provider peering agreements generally don't include QoS enforcement — there's no commercial mechanism compelling a transit provider to honor a marking a customer's customer set three hops upstream. The practical result: if your WAN design depends on DSCP-based prioritization surviving an internet hop, verify it with an actual packet capture on the far side rather than assuming RFC 2474 compliance implies cooperation. A significant share of enterprise WAN designs test this in a lab with two directly peered devices, see the marking survive, and never test it across a real multi-provider internet path where it doesn't.

## Boundary three: SD-WAN overlays

This is the boundary that catches teams who migrated from MPLS and assumed their existing QoS policy would translate unchanged. SD-WAN fundamentally changes what "QoS" is doing: instead of (or in addition to) marking-based queuing on a single path, most SD-WAN platforms make real-time path selection decisions — routing voice or real-time traffic over the underlay link currently measuring the lowest loss, latency, and jitter, independent of or alongside DSCP marking. A few specific failure patterns show up repeatedly in SD-WAN migrations:

- **Encapsulation strips or hides the original marking.** Depending on the platform and tunnel type, the original packet's DSCP value may or may not get copied to the outer tunnel header. If it isn't, every underlay provider downstream sees a single marking (or none) for all encapsulated traffic, regardless of what the original application marked.
- **The overlay's own classification overrides yours.** Many SD-WAN platforms do application-aware classification using DPI or SaaS application signatures rather than trusting arriving DSCP values, which means your carefully maintained marking policy from the MPLS era may be entirely superseded by the overlay's own app-ID-based classification — not merged with it.
- **Per-underlay remarking for carrier compliance.** If one underlay leg is a broadband circuit and another is an LTE/5G backup link, the SD-WAN edge frequently has to remark traffic to match whatever marking scheme (or lack of one) that specific carrier actually honors, which means the same application's traffic can carry different DSCP values depending on which underlay path it's currently using at that moment.

The design implication: in an SD-WAN environment, DSCP marking is often better thought of as an input to the overlay's path-selection and local queuing logic rather than an end-to-end contract with the network. Verify what your specific platform actually does with arriving markings before assuming legacy marking policy carries forward unchanged.

## Boundary four: the cloud provider's network

Traffic entering a major public cloud provider's network typically has its DSCP markings reset at the provider's edge, for the same trust-boundary reason the public internet does it: the provider has no way to verify an arriving marking reflects honest intent, and a tenant with elevated-priority traffic by default would be a straightforward way to get preferential treatment without paying for it. Inside a virtual network you control (a VPC, a VNet), you can generally re-mark traffic yourself and have that marking respected by your own instances and any QoS-aware services you deploy, but the moment that traffic crosses into the provider's shared backbone, shared load balancers, or managed PaaS services, don't assume your marking survives or does anything. If you're running latency-sensitive workloads (VoIP, real-time collaboration, financial trading feeds) across a hybrid or multi-cloud path, the only honest way to know what your QoS design is actually achieving is measurement — jitter and loss on the real path — not marking-scheme inspection.

## What actually works end to end

Given how many boundaries strip or override DSCP, the markings that reliably survive an end-to-end multi-domain path are the ones enforced by infrastructure you directly control at every hop, or by a single managed service (an SD-WAN fabric, an MPLS provider under SLA) that explicitly commits to honoring them. For anything crossing a boundary you don't control — the public internet, most cloud provider backbones, most inter-carrier peering points — the practical strategy has shifted from "mark it and trust the network" to "measure the actual path performance and make routing or application-level decisions based on that," which is a large part of why SD-WAN's real-time path measurement model has displaced static marking-and-queuing as the primary tool for WAN QoS in the last several years. DSCP still matters inside your own administrative boundary. Outside it, treat every marking as a hint you're handing to infrastructure that's under no obligation to listen.

Sources:
- [RFC 2474: Definition of the Differentiated Services Field](https://www.rfc-editor.org/rfc/rfc2474)
- [RFC 4594: Configuration Guidelines for DiffServ Service Classes](https://www.rfc-editor.org/rfc/rfc4594)
