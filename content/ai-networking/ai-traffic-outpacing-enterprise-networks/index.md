---
title: "The Network Is the Bottleneck: What Two New Reports Say About AI Traffic"
date: 2026-12-03
thumbnail: "feature.png"
showHero: true
draft: false
description: "Cisco's WAN traffic modeling and Broadcom's 2026 NetOps survey land on the same conclusion from different angles: agentic AI traffic is growing faster than most networks were built to handle, and only about half of operators think theirs can keep up."
tags: ["AI Networking", "AIOps", "Capacity Planning", "Networking", "NetDevOps"]
---

Two reports published in the last couple of months — one modeling data, one survey data — converge on the same story from opposite directions. Cisco's "Impact of AI on Wide Area Network Traffic" analysis projects where AI traffic is headed structurally. Broadcom's 2026 State of Network Operations survey asks the people actually running networks whether they're ready. The numbers don't flatter either side.

## What Cisco's traffic model says

Cisco's analysis combines real traffic observations, third-party datasets, and lab testing of AI agents to project WAN traffic growth through the mid-2030s. A few figures stand out:

- **AI drives roughly 63%** of the incremental non-AI-baseline traffic growth it projects, as consumer and enterprise AI usage moves toward saturation.
- **Inference traffic**, currently a small share of total network traffic, is projected to reach **about 25% of all network traffic by 2035**.
- **Token consumption** is growing nearly 10x year over year in Cisco's modeling, with some service-provider measurements showing roughly 4x growth in just eight months.
- **Agent-executed tasks generate up to 450% more traffic per task** than the same task performed by a human — the multi-step, multi-call nature of agentic workflows (retrieval, tool invocation, intermediate model calls) multiplies both flow count and bytes moved for work that used to be a single request.

The flow characteristics matter as much as the volume. Cisco's data shows inference flows running roughly twice as long as a typical web transaction, and about 9% of AI flows are **upstream-dominant** — the client sends more than it receives — versus roughly 0.5% for ordinary web traffic. That's a meaningful shift for networks architected around the assumption that nearly everything is downstream-heavy: video, page loads, file downloads. Agentic workflows routinely push large context payloads, tool outputs, and multi-turn conversation state back toward the model, and access-network upstream capacity wasn't sized for that pattern. It's part of why cable operators are pursuing DOCSIS mid-split and high-split upgrades specifically to add return-path capacity.

## What the operators themselves say

Broadcom's 2026 State of Network Operations report surveyed 1,362 networking, operations, and architecture professionals across five continents, and the headline gap is stark: **99% of organizations have an active AI strategy, but only 49% believe their current network can support AI's bandwidth and latency requirements.** Roughly half the industry is building AI initiatives on top of infrastructure its own operators don't trust to carry the load.

The specific pain points behind that number:

- **Congestion and latency** are the top cited AI-impacting network problems — 46% cite general congestion, 38% cite congested flows specifically, and 37% cite latency.
- **Visibility is the quieter crisis.** 87% say internet and cloud paths create blind spots, and 95% report insufficient visibility into at least one key network segment — public cloud paths most of all. You can't capacity-plan for a traffic pattern you can't see.
- **Automation maturity hasn't caught up.** Nearly three-quarters of respondents describe their automation as still at a basic or standardized stage, and only 23% have deployed AI-enabled observability tooling — the thing that would actually help them see the problem Cisco's model describes.
- **Trust is low even where AI tooling exists.** 71% say they don't fully trust AI to make network decisions, which tracks with low observability deployment: it's hard to trust a system you can't verify.

## Reading the two together

Put side by side, these aren't two separate stories — they're the demand side and the supply side of the same problem. Cisco's model says traffic is shifting toward longer-lived, upstream-heavier, agent-driven flows that most legacy capacity planning doesn't account for. Broadcom's survey says the people who'd have to build for that shift mostly don't believe their networks are ready, and don't have the visibility or automation maturity to know exactly where they're short.

A few practical implications worth taking from this rather than the vendor pitch decks built around it:

- **Capacity planning needs to move past peak-throughput sizing.** If 9% of your AI-adjacent flows are upstream-dominant against a near-zero baseline, your existing asymmetric-capacity assumptions (more down than up) need revisiting on any segment carrying agentic traffic — campus edges talking to SaaS copilots, branch links backhauling to a model endpoint, DC uplinks serving RAG pipelines.
- **Visibility gaps compound before they're obvious.** A 23% AI-observability deployment rate against a 95%-reported-blind-spots rate means most organizations are flying blind on exactly the traffic that's growing fastest. Closing that gap is lower-risk and higher-leverage right now than any agentic remediation feature a vendor is pitching — see the discussion of diagnosis-only MCP tooling in our [look at VMware's Agentic AI Hub](/ai-networking/vmware-vcf-agentic-ai-hub-nsx/).
- **Inference placement is a network design decision, not just an infrastructure procurement one.** Where inference runs — centralized cloud vs. regional vs. on-prem — directly determines whether the longer-held, upstream-heavy flow pattern Cisco describes shows up on your WAN edge or stays inside a data center fabric built to absorb it.

None of this requires believing the more dramatic framing some AI-infrastructure vendors put on it. The data from both of these reports is more boring and more actionable than "the network can't handle AI": specific flow patterns are shifting in specific, measurable ways, and specific operational gaps — upstream capacity, cloud-path visibility, observability tooling maturity — are what's actually standing between most networks and being ready for it.

Sources: [Cisco: The Impact of AI on Wide Area Network Traffic](https://www.cisco.com/site/us/en/solutions/artificial-intelligence/mass-scale-infrastructure/ai-network-traffic-infographic.html) · [IEEE ComSoc TechBlog: Cisco report on agentic AI and WAN traffic](https://techblog.comsoc.org/?p=1076386) · [Broadcom: AI Interest Is Outpacing Network Readiness (2026 State of Network Operations)](https://networkobservability.broadcom.com/blog/ai-interest-is-outpacing-network-readiness)
