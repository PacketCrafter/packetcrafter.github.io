---
title: "What Happens When You Actually Let an LLM Touch Your Routers: Lessons from a 120-Line OSPF Agent"
date: 2026-12-05
thumbnail: "feature.png"
showHero: true
draft: false
description: "A hands-on write-up builds a Claude-powered troubleshooting agent that diagnoses and fixes an OSPF adjacency failure over SSH, with human approval gating every change. The interesting part isn't that it worked — it's the specific ways it almost didn't."
tags: ["AI Networking", "AIOps", "Agentic AI", "NetDevOps", "Automation", "Networking"]
---

## The setup

Most "AI agent fixes your network" content is either vendor marketing or a conference demo with the rough edges cropped out. A recent hands-on write-up instead builds a minimal agent from scratch — about 120 lines of Python, using an Anthropic model (claude-sonnet-5-5) for reasoning, netmiko over SSH for device access, and a three-router Cisco IOS lab in GNS3 — and documents what actually happened, bugs included.

The scenario: a trouble ticket reports a branch LAN that can't reach a file server. The agent is given SSH access to three routers and three tools — `run_command` (read-only show/ping/traceroute), `propose_change` (prints a fix and waits for human y/n), and nothing else. It has to figure out on its own which routers to check and in what order.

In the lab, the actual fault was a classic one: mismatched OSPF hello/dead timers on the R2–R3 link (5/20 seconds on one side, 10/40 on the other), which prevents the adjacency from ever reaching FULL. The agent worked through `show ip ospf neighbor`, interface checks, and traceroutes across all three routers, correctly isolated the timer mismatch, and proposed a fix. After a human approved it, it re-ran its checks and confirmed the route and ping were restored.

## Where it's genuinely useful

The diagnostic path is the believable part. OSPF timer mismatches, MTU mismatches on adjacency-stuck-in-EXSTART, and similar "compare configs across two routers and spot the mismatch" problems are exactly the kind of pattern-matching-across-command-output task an LLM is well-suited to — it's tedious, mechanical, and the fix is usually "one obviously different number," which is easy to verify even for a skeptical human reviewer.

The design choices that make it safe to try are worth copying regardless of which model or framework you use:
- **Hard separation between read and write tools.** The agent can run diagnostics freely; any configuration change goes through a separate function that requires explicit human approval before it executes anything.
- **A full audit trail.** Every tool call, result, error, and approval decision gets written to a JSONL log — which matters as much for debugging the agent's reasoning after the fact as for compliance.
- **A hard step limit.** After 15 tool calls, the task hands back to a human rather than looping indefinitely.
- **Credentials the model never sees.** SSH credentials come from environment variables injected into the tool function, not passed through the model's context.

## Where it almost went wrong

This is the part worth paying attention to, because it's where the gap between "demo worked" and "safe to run against production" actually lives:

- **The read-only boundary was enforced in application code, not on the device.** The lab used a privilege-15 (full-admin) account for the SSH session. The Python code refused to pass anything through `run_command` except single-line show/ping/traceroute strings — but that's a software guardrail sitting on top of a credential that could do anything. The actual device-level defense (a read-only TACACS+ profile, or privilege-level restrictions) wasn't there, and the author flags this explicitly as the lab's weakest point.
- **An early version had a parsing bypass.** A newline character embedded in a "show" command string let additional lines — effectively arbitrary configuration commands — reach the router through what was supposed to be a locked-down read path. The fix was rejecting non-printable characters in command input. If you're building something similar, assume your first input-sanitization pass has a hole like this one, because it apparently does.
- **Model output wasn't deterministic.** Three separate runs against the identical fault produced three different proposed fixes. That's not necessarily wrong — there can be more than one valid way to resolve a timer mismatch — but it means the human-approval step isn't a formality. The reviewer has to actually read and understand each proposed change rather than rubber-stamping because "the agent is usually right."
- **Command output can leak secrets to the model.** Depending on what commands run, output sent to the LLM can include password hashes, TACACS+ keys, or similar sensitive strings. That data needs filtering before it ever reaches the model's context, and this is easy to overlook when you're focused on getting the diagnostic loop working.
- **Fixes applied to running-config don't survive a reload unless something saves them.** The write-up suggests making a `write memory` (or equivalent) step part of the approved change itself, rather than a separate manual step a human has to remember.
- **The agent's own report wasn't perfectly reliable.** The author caught one inaccurate detail — a load figure that didn't match the actual interface counters — in the agent's final summary. The lesson isn't "don't trust the model," it's "verify the evidence yourself before acting on the summary," which is the same discipline you'd want from a junior engineer's incident writeup.

## The takeaway

None of this is an argument against building these tools — the diagnostic capability is real and the guardrail pattern (read/write separation, approval gating, audit logging, step limits) is a sound starting template. It's an argument for treating "the agent found the fix" and "the agent is safe to run unattended against production" as two completely different claims, with a lot of unglamorous engineering — device-level privilege separation, deterministic input sanitization, secret filtering, and human review that's actually substantive rather than nominal — sitting in between them. If you're experimenting with similar tooling, the honest failure modes documented here are a better starting checklist than most vendor AIOps marketing.

Sources: [ComputingForGeeks: Agentic AI Networking: An AI Agent Fixes OSPF](https://computingforgeeks.com/agentic-ai-network-operations/)
