---
title: "Your NetDevOps Rollout Isn't Stalled on Tooling. It's Stalled on People Who Were Never Given Time to Learn It."
date: 2026-12-17
showHero: true
draft: false
description: "A 2025 survey of 681 network professionals found that only 10% blame technical limitations for stalled automation, while 44% point to skills gaps and organizational resistance. The tools have been production-ready for years — what's missing is a source of truth, a staffing model, and a sequence that doesn't ask AI to clean up chaos it didn't create."
tags: ["NetDevOps", "Network Automation", "Industry Trends", "Source of Truth"]
showTableOfContents: true
---

## The tools were never the problem

It's become a reflex to explain a stalled automation initiative by pointing at the stack: Ansible doesn't handle this vendor's quirks well, the source-of-truth tool doesn't model this topology cleanly, the CI pipeline doesn't fit how change control works here. Those complaints aren't fabricated, but they're not what's actually blocking most organizations. A 2025 survey of 681 network professionals across 58 countries found that only **10%** named technical challenges as their primary barrier to automation. **44%** pointed to people problems instead — skills gaps, organizational dysfunction, cultural resistance to changing how the network team works.

Python, Ansible, NETCONF/YANG tooling, and source-of-truth platforms have been genuinely production-ready for years at this point. If the tools were the bottleneck, the adoption numbers would look different than they do. They don't, because the actual constraint sits somewhere else: in who's doing the work, whether the data they're automating against is trustworthy, and whether anyone can tell if the effort is paying off.

## Nobody can tell if it's working

Close to half of organizations don't formally measure automation success. That sounds like a minor process gap, but it's load-bearing: automation initiatives get funded, staffed, and protected based on demonstrated value, and a program that can't produce a number is a program that loses budget fights to one that can. If leadership can't see hours saved, incidents avoided, or change windows shortened, the "automation" line item reads as a cost center with vibes attached, not an investment with a return — and it gets treated accordingly at the next planning cycle.

## The skills question is a staffing-model question, not a hiring problem

The survey also asked who actually builds automation inside these organizations: **92%** said network engineers with automation skills, versus 44% software developers and 32% dedicated DevOps teams. Read plainly, that means most shops that automate successfully did it by growing the capability inside the network team rather than importing it from outside. That cuts against the instinct to solve a skills gap by hiring a "network automation engineer" unicorn from the outside and hoping they bridge the culture gap by themselves — a role that's hard to hire for, harder to retain, and prone to building automation nobody else on the team can maintain once that person leaves.

The alternative that shows up repeatedly in this kind of research: pair existing engineers with automation specialists rather than siloing the two groups, accept that the first few projects will be slower than a from-scratch rebuild, and treat small, boring wins — a validated backup pipeline, a config-drift report that actually gets read — as worth celebrating rather than as evidence the program isn't ambitious enough yet.

## Most networks don't have a source of truth, and that's the real blocker

Here's the number that should reframe how teams sequence this work: **56%** of organizations don't have a source of truth, and those that do have a clearly defined one are nearly **three times more likely** to report consistent automation outcomes. This is the unglamorous prerequisite that almost never gets its own budget line, because "define what the network is supposed to look like, in a system of record, before automating against it" doesn't sound like a project — it sounds like paperwork. But automation that reads its inputs from the live devices, a spreadsheet, or whoever's been at the company longest inherits every inconsistency already baked into the network. You can't validate a config push against a authoritative intent if there's no authoritative intent recorded anywhere.

## Where AI actually fits in this sequence — and where it doesn't yet

Only **3%** of surveyed network professionals have deployed AI or LLMs into their operational workflow, and **45% have no plans to**. That's not simple conservatism; without a reliable source of truth, pointing an LLM at your network is asking it to reason over the same chaos your Ansible playbooks were already struggling with, except now the failure mode is a confidently wrong answer instead of a loudly failed job. The ordering that holds up: get the data foundation right first, build automation that actively keeps that data accurate (not just a one-time import), and only then start layering AI-assisted workflows on top — with guardrails like the NIST AI Risk Management Framework, ISO 42001, or automated output-validation tooling, not a chatbot with production access and good intentions.

## What this means for a team actually planning the next year

1. **Stop treating a stalled rollout as a tooling complaint.** If your team's automation has plateaued, ask whether the real blockers are measurement, staffing model, and data — not whether you picked the wrong platform.
2. **Instrument the win before you need to defend the budget.** Pick two or three measurable outcomes (time-to-change, drift incidents caught, hours of manual CLI work displaced) and track them from day one, not retroactively when someone asks "what are we getting for this."
3. **Grow automation skill inside the network team rather than outsourcing the whole problem to a new hire or a separate DevOps org.** The data says this is how most organizations that succeed actually did it.
4. **Build or fix the source of truth before the next automation push, not alongside it.** A network automation effort layered on bad data just automates the bad data faster.
5. **Hold off on production AI/LLM workflows until the foundation underneath them is trustworthy** — and when you do start, put guardrails and validation in place from the first deployment, not after the first bad outcome.

None of this is as satisfying as announcing a new platform. It's also the difference between an automation program that compounds year over year and one that produces a demo, stalls, and gets quietly deprioritized at the next reorg.

Sources: [DevOps.com: NetDevOps Isn't Stalled, It's Stuck on the Wrong Problem](https://devops.com/netdevops-isnt-stalled-its-stuck-on-the-wrong-problem/)
