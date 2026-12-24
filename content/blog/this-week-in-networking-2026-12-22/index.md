---
title: "This Week in Networking: December 22–28, 2026"
date: 2026-12-24
draft: false
showHero: true
description: "A roundup of the week's networking and infrastructure news: the 1.6 Tbps Ethernet standard is officially final, NetBox Labs raises $85M, HashiCorp's HCP Terraform breach gets a full postmortem, and a fresh VMware advisory joins the patch queue."
tags: ["weekly-digest", "Networking", "Industry News", "AI Networking", "Security"]
---

A shorter roundup this time, since this one's going out mid-week to catch up — it covers items from the back half of December that didn't make last week's post, plus everything new so far this week. Here's what happened.

## Vendor & Product News

- **IEEE 802.3dj-2026 is officially final.** The IEEE Standards Association signed off on the 1.6 Tbps Ethernet amendment on December 9, doubling per-lane speed to 200 Gbps across eight lanes. Silicon from Broadcom, Nvidia, and Cisco's G300 was already shipping ahead of ratification — this just makes multivendor interop official. ([The Register](https://www.theregister.com/a/5316002))
- **NetBox Labs raised an $85M Series C**, led by Lead Edge Capital, framing the round around AI/LLM workloads straining network infrastructure and the push for better source-of-truth tooling. No specific product announcements yet, but worth watching if you're already on [NetBox](/blog/network-source-of-truth-netbox/). ([Digital Plumber](https://buttondown.com/pvo/archive/dec-17-netbox-labs-raises-85-million-series-c/))
- **Huawei says 2026 will be its best sales year yet**, despite continued US trade restrictions, as the company leans harder into AI infrastructure and diversifies away from traditional telecom gear. ([Light Reading](https://lightreading.com/optical-networking/connecting-the-world-s-ai-capacity-cisco-scale-across-and-dci))

## Security & CVEs

- **HashiCorp's HCP Terraform breach is now fully unpacked.** A compromised CI pipeline (detected December 5) led to unauthorized access inside HCP Terraform itself on December 9, forcing a six-day outage before service was restored December 15. HashiCorp says only a small subset of customers were affected and found no evidence of tampered releases — but if you run Terraform Cloud, rotating any credentials that touched the platform during that window is worth doing regardless. ([TechCrunch via The Next Web](https://thenextweb.com/news/hcp-terraform-restored-hashicorp-breach-github-bots))
- **Broadcom shipped VMSA-2026-0012**, a critical advisory covering 13 vulnerabilities across VMware ESX, vCenter, Workstation, Fusion, and Remote Console (CVSS up to 9.3). None are known to be exploited yet, but there's no workaround — patching is the only mitigation. ([Rescana](https://www.rescana.com/post/vmware-esx-cve-2026-149556-svga-flaw-lets-a-guest-run-code-on-the-host-update-now))
- **Cisco ASA/FTD's maximum-severity RCE is now confirmed under active exploitation** as of December 16, a week after Cisco's December 8 patch shipped. A full CVE Watch writeup is already in the pipeline — [see the draft](https://github.com/packetcrafter/packetcrafter.github.io/pull/16) if you want to review it alongside this one.

## AI & Automation

- **Worth flagging for the automation crowd:** Ivan Pepelnjak pointed to Garrett Masters' writeup on using Claude Code in networking labs — guardrails he uses, what he'd never run against production, and an honest "Limitations" section that includes the obvious one: when your network's down, your AI assistant you SSH'd in through it probably is too. ([ipSpace.net](https://blog.ipspace.net/2026/12/worth-reading-using-claude-code-network-engineer/))

That's the week — back to the regular Monday schedule next time.
