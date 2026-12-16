---
title: "Cisco Makes Agentic Workflows Free in Cloud Control and Meraki — the Interesting Part Is Who Builds Them"
date: 2026-12-15
thumbnail: "feature.png"
showHero: true
draft: false
description: "Cisco's Agentic Workflows tool is now free inside Cisco Cloud Control and the Meraki dashboard, with a partner-built Workflows Exchange and an AI Assistant that recommends which workflow to run. The guardrails are mostly left to the partners, not specified by Cisco."
tags: ["AI Networking", "AIOps", "Agentic AI", "Cisco", "Meraki", "NetDevOps", "Networking"]
---

## What Cisco announced

On December 8, Cisco announced that **Agentic Workflows**, its low-/no-code network automation tool, is now free to use inside **Cisco Cloud Control** and the **Meraki dashboard**. It reaches across Cisco domains — Catalyst Center, Catalyst SD-WAN, Identity Services Engine — and into third-party systems, and it's reachable from a new automation menu in both consoles.

Three pieces make up the announcement:

- **Free availability** of the Workflows engine itself, in both Cloud Control and Meraki.
- A new **agentic AI category in the Cisco App Marketplace**, where Cisco-verified, partner-built workflows live in a **Workflows Exchange**.
- A visual builder for making your own workflows, with adapters for Red Hat Ansible, HashiCorp Terraform, NetBox, Infoblox, and ServiceNow.

## What a workflow actually does

A workflow is a sequence of steps — pull data, check a condition, make a change, verify it, notify someone — that can be triggered by a webhook, a schedule, or Cisco's AI Assistant. With the assistant, you describe an outcome in plain language; it recommends a workflow and summarizes what it will do before you run it. Cisco's framing: the assistant figures out the "what" and "why," partners supply the "how."

Five launch partners shipped six workflows to the Exchange:

- **Boundless** — provisions VLANs and switch ports, with configuration checks run before changes apply.
- **EfficientIP** — ties IP address management to provisioning, requiring approval before addresses and VLANs are reserved.
- **BT** — removes a specified webhook server across every network in a Meraki organization.
- **NetOp AI** — turns incident insights into scoped QoS and client-policy changes, with checks meant to avoid redundant updates.
- **7SIGNAL** — compiles Meraki access points monitored by its sensors into a report it can push to Slack.

For anyone who wants more than the Exchange offers, the builder lets you wire up your own: roll out a standard change via Ansible, provision branch resources via Terraform, pull device and VLAN state from NetBox, reserve addresses in Infoblox, or open and route a ServiceNow ticket for approval before anything touches a device.

## The part Cisco doesn't fully spell out

Cisco's post leans hard on language like "human oversight," "deterministic," and "repeatable," and a quote from Boundless's CEO emphasizes "the ability to reverse changes." What it doesn't do is define autonomy levels across the catalog in one place. Whether a given workflow runs unattended or stops for approval is a decision each partner made independently: Boundless and EfficientIP both describe pre-change checks or explicit approval gates, but that's partner-supplied discipline, not a platform-enforced guarantee from Cisco. Run monitoring logs each step after the fact, which is good for audit trail, but audit trail is not the same thing as a guardrail that stops a bad change before it ships.

That matters because the whole pitch of "free and built into the dashboard you already use" is adoption velocity — more workflows installed, by more people, with less friction than standing up your own automation stack. Lowering the bar to install a partner's webhook-cleanup or QoS-remediation workflow across an entire Meraki org is exactly the kind of blast radius where "did this partner build in an approval gate" is the question that matters most, and right now that answer lives in each partner's own documentation, not in a Cisco-enforced policy layer.

## Why this fits the broader pattern

We've been tracking a split in how vendors approach agentic NetOps: some lean toward autonomous remediation with policy guardrails bolted on ([HPE's Marvis harness](/ai-networking/hpe-marvis-agentic-harness-cx7300-switch/) is the clearest example), others toward verification-first, narrower-scope agents ([AWS's Ops Agent networking specialist](/ai-networking/aws-ops-agent-networking-specialist-reinvent-2026/)). Cisco's move here is a third model: don't build the autonomy policy centrally at all — commoditize the distribution layer (free workflows, a marketplace, an AI assistant that recommends what to run) and let each partner decide how much human-in-the-loop discipline to bake into their own workflow. It's a reasonable way to bootstrap an ecosystem fast. It also means "is this safe to run unattended" is now a question you have to answer per-partner, per-workflow, rather than once at the platform level.

If you're evaluating workflows from the Exchange, read past the marketing copy to the actual step list before installing anything that touches production VLANs, ACLs, or org-wide settings — and don't assume "Cisco-verified" implies "approval-gated."

Sources: [Cisco Blogs: Drive NetOps efficiency with the Cisco Agentic Workflows ecosystem](https://blogs.cisco.com/networking/drive-netops-efficiency-with-the-cisco-agentic-workflows-ecosystem) · [Cisco Agentic Workflows FAQ](https://www.cisco.com/c/en/us/products/collateral/networking/software/workflows/network-auto-cloud-workflows-faq.html)
