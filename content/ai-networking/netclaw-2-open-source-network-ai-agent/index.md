---
title: "NetClaw 2.0: An Open-Source Network AI Agent Grows Multi-User Controls — and a Few Honest Caveats"
date: 2026-12-15
thumbnail: "feature.png"
showHero: true
draft: false
description: "NetClaw, an open-source 'network engineering coworker' agent built on Claude and MCP servers, shipped a 2.0 release adding per-user accounts, role-based approvals, and audit export — while its own docs flag that the scripted cloud deployments still ship with no sign-in at all."
tags: ["AI Networking", "AIOps", "Agentic AI", "Open Source", "NetDevOps", "Automation", "Networking"]
---

## What NetClaw is

**NetClaw**, built by the open-source project automateyournetwork, bills itself as a "CCIE-level AI network engineering coworker." It's a chat-driven agent — reachable from Slack, WebEx, a web console, or mobile — that fronts a large catalog of MCP (Model Context Protocol) servers covering Cisco IOS-XE/NX-OS/IOS-XR, ACI, ISE, and Catalyst Center, plus Juniper, Arista, F5, Meraki, SD-WAN platforms, firewalls, and public-cloud networking. It's built on Anthropic's Claude by default, with support for 30-plus other model providers if you want to swap it out, including local Ollama models for teams that don't want device telemetry leaving their own infrastructure.

Functionally, it's aimed at the day-to-day work of a network engineer rather than a single narrow task:

- **Investigation** — health checks (CPU, memory, interface state, logs), OSPF/BGP/EIGRP troubleshooting, topology discovery via CDP/LLDP and routing peers.
- **Change management** — opens a ServiceNow change request, baselines device state, applies the change, verifies it, and can roll back, rather than pushing config blind.
- **Source-of-truth reconciliation** — diffs NetBox or Nautobot records against what devices actually report.
- **Document search (RAG)** — answers questions against your own uploaded documentation with cited passages.
- **Audit trail** — every action is logged to a Git-based audit system the project calls GAIT.

The architecture routes requests through a "Border" node to specialist "member" agents, each scoped to only the credentials for its own integration — a reasonable design if you don't want a single compromised session to carry every device credential in the environment.

## What's new in 2.0

The 1.x version was built for a single user running their own instance. 2.0's headline changes are about letting a team actually share one deployment:

- **Individual sign-in** via local accounts, Entra ID, Google, GitHub, Apple, or any OIDC provider — instead of one shared session.
- **Private per-user workspaces and memory**, alongside a shared, reviewed team knowledge base.
- **Role-based permissions** pulled from identity-provider groups and enforced centrally at the Border node.
- **Dual-control approvals** — a high-impact change can require sign-off from someone other than the person who requested it.
- **Audit export** to both GAIT and an external SIEM, with 90-day retention by default.
- Deployment options ranging from single-user to a highly-available Border cluster.

That's a sensible list for a tool that's graduating from "one engineer's assistant" to "something a NetOps team runs together" — multi-tenant identity, least-privilege by role, and a second set of eyes on anything that could break production are exactly the gaps that matter at that stage.

## The caveat worth reading before you deploy it

To the project's credit, its own documentation is upfront about a real limitation: the scripted one-click deployments for GCP and Azure currently ship with **no sign-in or access control at all**. If you spin NetClaw up with those scripts as-is, you get an agent that can read live device state, push configuration changes, and open tickets against your infrastructure, reachable by anyone who can hit the endpoint — none of the 2.0 identity and approval work applies unless you deploy it through the paths that support it.

For a tool whose entire value proposition is "give it credentials to touch your network," that's not a minor footnote. If you're evaluating NetClaw, treat the quick-deploy cloud scripts as a demo path, not a production one, and confirm which deployment mode you're actually running before connecting it to anything with write access to real devices.

## Why it's worth watching

NetClaw is a useful data point against the vendor-platform agentic-NetOps stories we've covered recently — [Cisco's free Agentic Workflows](/ai-networking/cisco-agentic-workflows-free-cloud-control-meraki/), [HPE's Marvis harness](/ai-networking/hpe-marvis-agentic-harness-cx7300-switch/), [AWS's Ops Agent networking specialist](/ai-networking/aws-ops-agent-networking-specialist-reinvent-2026/). Those are commercial products with a company's reputation and support contract behind the access-control story. NetClaw is community-built, free to self-host, and explicit about where its own safety rails don't yet reach. That trade-off — more flexibility and no license fee, against less polish around exactly the access-control questions that matter most for a tool with device write access — is the one every team evaluating an open-source network agent needs to weigh for themselves, not infer from the feature list.

Sources: [NetClaw README (automateyournetwork/netclaw)](https://raw.githubusercontent.com/automateyournetwork/netclaw/main/README.md) · [NetClaw project overview — SourcePulse](https://www.sourcepulse.org/projects/26201661)
