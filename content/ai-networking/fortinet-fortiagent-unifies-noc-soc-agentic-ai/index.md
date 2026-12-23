---
title: "Fortinet Puts NOC and SOC in One Agentic Workspace With FortiAgent — the Approval Step Is the Whole Pitch"
date: 2026-12-23
thumbnail: "feature.png"
showHero: true
draft: false
description: "FortiAgent, generally available now across FortiGate, FortiSwitch, FortiAP, FortiExtender, and FortiAnalyzer, lets network and security teams investigate issues in natural language and execute fixes through MCP — but every change still waits on a human click. Here's what's actually new and what Fortinet hasn't said yet."
tags: ["AI Networking", "AIOps", "Agentic AI", "Fortinet", "MCP", "NetDevOps", "Networking"]
---

## What shipped

On December 17, 2026, Fortinet introduced **FortiAgent**, an "agentic AI workspace" that puts network operations (NOC) and security operations (SOC) into a single interface across the Fortinet Security Fabric. It's generally available today for **FortiGate, FortiSwitch, FortiExtender, FortiAP, and FortiAnalyzer**, running FortiOS 7.4 or later, on existing hardware and VM deployments — no fork-lift required. More product coverage is planned.

The pitch, in Fortinet founder and CTO Michael Xie's words, is letting teams "investigate issues at machine speed." The example Fortinet uses is mundane on purpose: ask FortiAgent "why isn't my VPN connecting?" and it identifies the relevant products, pulls and correlates telemetry across them, and comes back with a diagnosis and a recommended next step — instead of an engineer pivoting between four consoles and a packet capture.

## How it's wired together

The architecture, as far as Fortinet has disclosed it:

- **Connectivity:** A new subscription service, the **FortiGuard Agentic AI Operations Service**, connects each covered device to FortiAgent over what Fortinet describes as "secure MCP access" — i.e., FortiAgent's agents reach your devices as Model Context Protocol tool calls rather than through a bespoke integration per product.
- **Telemetry:** It consumes the same shared telemetry already flowing through the Security Fabric, rather than standing up a parallel collection pipeline.
- **Inference:** The default path routes to Fortinet's own hosted inference service, FortiAI Inference, with sensitive data masked before it leaves the customer environment. Organizations that don't want Fortinet-hosted inference can buy the Agentic AI Operations Service standalone and point it at their own LLMs, agents, and tools.
- **Skills:** Prebuilt, Fortinet-authored "skills" cover troubleshooting, log analysis, configuration review, and root-cause analysis — this is clearly the same skills-as-packaged-workflows pattern showing up across the AIOps vendor landscape this year, not a novel idea unique to Fortinet.
- **Execution:** Approved actions run through secure API and MCP connections, and every action is logged.

## The part that matters: the approval gate

Every other vendor shipping an "agentic ops" story this year has had to answer the same question — what stops the agent from making things worse at 3 a.m.? Fortinet's answer here is unambiguous in the product description: **FortiAgent investigates and proposes, but a human has to click approve before anything changes.** Proposed changes come with the supporting evidence the agent gathered, product credentials stay on the administrator's device rather than being handed to the agent, and the full activity trail is recorded.

That's a conservative design choice, and the right one for a tool that's touching production firewalls and switches. It also means FortiAgent is not yet a self-healing network — it's a very fast, very well-read assistant that still waits for a person. Whether that changes as Fortinet or customers gain confidence in it is the thing worth watching over the next few release cycles.

## What Fortinet hasn't said

The announcement is light on exactly the details a network engineer would want before trusting it with production access:

- Which LLM(s) actually sit behind FortiAI Inference, and whether that changes depending on task.
- The MCP server/tool schema — what tools are actually exposed to the agent, and how granular the permission model is per device or per role.
- How the data-masking step works in practice, and what "sensitive" excludes.
- Latency, at-scale behavior, and audit-log format/retention.
- Any independent benchmarking, named customers, or failure-mode data. The only on-record quote is Xie's; there are no case studies yet.

None of that makes FortiAgent uninteresting — it makes it a product in its first release, which is exactly what it is. The deployment model (works on existing FortiGate/FortiSwitch/FortiAP hardware, bring-your-own-LLM option, FortiOS 7.4+) is the most concrete and checkable part of the announcement, and it's worth validating in a lab against your own VPN-won't-connect scenario before it touches anything that matters.

## Why this one's worth watching

FortiAgent is notable less for what it does — NOC/SOC telemetry correlation and guided remediation are now table stakes in this category — and more for who's doing it. Fortinet's installed base skews toward mid-market and SMB shops that don't run a dedicated AIOps or SOAR platform; putting a guardrailed, MCP-native agent directly into FortiAnalyzer and the Security Fabric console puts agentic troubleshooting in front of a very large number of engineers who've never used anything like it before. If it works as advertised, that's a bigger adoption lever than another agent aimed at enterprises that already have five NetDevOps tools.

Sources:
- [Fortinet Introduces FortiAgent to Unify Network and Security Operations Across the Security Fabric](https://www.fortinet.com/corporate/about-us/newsroom/press-releases/2026/fortinet-introduces-fortiagent-unify-network-and-security-operations-across-security-fabric)
- [FortiAgent product page](https://www.fortinet.com/products/fortiagent)
- [Fortinet launches FortiAgent AI workspace for network security ops](https://www.investing.com/news/company-news/fortinet-launches-fortiagent-ai-workspace-for-network-security-ops-93CH-5092860)
