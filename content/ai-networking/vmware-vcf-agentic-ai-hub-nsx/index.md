---
title: "VMware's Agentic AI Hub Fling Puts MCP Agents in Front of NSX Troubleshooting"
date: 2026-11-29
thumbnail: "feature.png"
showHero: true
draft: false
description: "Broadcom's new Agentic AI Hub Fling for VMware Cloud Foundation wires BGP, datapath, and upgrade-readiness checks into MCP servers that an agent — built-in or external — can query. It's diagnosis and recommendation, not autonomous remediation, at least for now."
tags: ["AI Networking", "AIOps", "NSX", "VMware", "MCP", "NetDevOps"]
---

## What was announced

On November 23, 2026, VMware engineers Ken Guo and Varun Santosh published details of the **Agentic AI Hub Fling** — a free, experimental download on the Broadcom Support Portal that adds AI-assisted diagnostics across VMware Cloud Foundation (VCF), with a meaningful chunk of it aimed squarely at network operations. It's a useful data point for where agentic AIOps tooling actually stands right now, as opposed to how it's marketed: narrowly scoped, explicitly labeled for lab and non-production use, and built around a fairly disciplined human-approval model rather than open-ended autonomy.

## What it actually does for networking

The networking-relevant capabilities are built as domain "skills" — defined checks and tool calls — layered on top of a set of **MCP (Model Context Protocol) servers** that expose live inventory, configuration, operational state, and diagnostic output:

- **NSX MCP Server** and **VCF Operations for Networks MCP Server** — live config, telemetry, and flow data.
- **Log Insight MCP Server** — log correlation.
- **Python Sandbox MCP Server** — a WASM-isolated execution environment that can itself call other MCP tools through VCF's AI Gateway.
- **Script Assistant MCP Server** — semantic search over the VCF SDK documentation, for generating PowerCLI/Python automation.

On top of those servers, the Fling ships named checks for BGP troubleshooting (failed or flapping peers), datapath troubleshooting via Traceflow and LiveTrace, Edge/VNA capacity issues (datapath CPU, memory-pool utilization, alarms), and NSX upgrade readiness (supported upgrade paths, health, pre-checks). There's also a flow-analysis mode that turns a plain-language question — VMware's worked example is "Why can't App-VM-01 reach DB-VM-02 on port 5432?" — into queries against VCF Operations for Networks and returns a diagnosis chain.

## Two ways in, same guardrails

VMware built two access paths on the same backend. The built-in **Agent Portal** gives you guided investigations, pre-built investigation plans, and — notably — human approval gates on sensitive tool calls, all inside the VCF UI. The second path is direct MCP access from an external agent client (VMware names Claude Code, Cursor, and Gemini CLI as examples), which skips the portal's guided plans and guardrail prompts but shares the same identity framework, role-based tool authorization, and audit logging underneath. That's a sensible design if you're already running agent-based tooling elsewhere and want VCF's network telemetry available to it, but it's worth being deliberate about which path you use — the portal's guardrails don't automatically extend to the raw MCP route.

## Diagnosis, not autonomous remediation — for now

The post's own framing is explicit on this point: the Fling "focuses on diagnosis and recommendations," and "operators review the findings and decide which configuration changes to make." That's a more conservative posture than some of the "agent takes action" marketing circulating in the AIOps category generally — worth noting given the introduction's own language about agents that "recommend or execute targeted remediations" doesn't fully square with the diagnosis-only framing in the body. Read that as VMware's documentation being inconsistent on scope, not as the product shipping unreviewed auto-remediation; nothing in the post describes which remediations, if any, execute without a human.

Caveats worth carrying into any evaluation: this is a Fling — VMware's label for experimental, unsupported, try-it-yourself tooling — explicitly scoped to lab and non-production environments, with no stated accuracy numbers, no general-availability date, and feedback actively being solicited on missed checks and false positives. Cross-domain investigations spanning compute, storage, and networking together are listed as "being explored," not delivered.

## The broader pattern

This continues a trend worth tracking across the AIOps vendor field: agentic tooling is converging on "sense and diagnose via an agent, keep remediation behind a human or a predefined, deterministic workflow" as the current comfort zone — the same split Cisco has described publicly for its own four-stage (sense, diagnose, plan, act) framework. The interesting open question for 2027 planning isn't whether vendors will offer agentic network troubleshooting — at this point, assume they will — it's which of them actually ship the "act" stage with real autonomy, and which guardrails survive contact with production.

Source: [VMware Cloud Foundation Blog: Agentic AI for Enhanced Network Operations in VMware Cloud Foundation](https://blogs.vmware.com/cloud-foundation/2026/11/23/agentic-ai-for-enhanced-network-operations-in-vmware-cloud-foundation/)
