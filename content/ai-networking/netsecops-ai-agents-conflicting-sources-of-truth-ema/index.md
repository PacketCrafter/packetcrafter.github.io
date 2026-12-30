---
title: "NetSecOps Teams Are Collaborating More and Agreeing Less — and AI Agents Are Making It Worse"
date: 2026-12-27
thumbnail: "feature.png"
showHero: true
draft: false
description: "A new EMA survey of 307 network and security professionals finds 97% work with conflicting sources of truth about their own network — and the fastest-growing blind spot is visibility into what AI agents are doing on the wire."
tags: ["AI Networking", "AIOps", "NetSecOps", "Observability", "Source of Truth", "Networking"]
---

## The headline number isn't the collaboration stat

Enterprise Management Associates surveyed 307 network and security professionals across North America and Europe and found that 96% report increased collaboration between networking and security teams, with 44% calling the increase significant — up from 36% in 2024 and 29% in 2020. On its own, that's an unremarkable trend line: everyone already knew NetOps and SecOps were being pushed together by SASE, zero trust, and shrinking headcount.

The number that should actually get a network engineer's attention is this one: 97% of respondents said their networking and security teams at least occasionally operate from conflicting sources of truth about the network's intended state and the assets connected to it. Not disagreement about priorities or tooling budgets — disagreement about what the network *is*. Two teams, looking at the same infrastructure, working from different ground truth.

## Where the conflict actually comes from

The survey, led by EMA VP Shamus McGillicuddy, traces the gap to a few structural issues that will sound familiar to anyone who has sat in a post-incident review where the network team and the security team showed up with different packet counts for the same event:

- **DDI is still mostly unintegrated with security workflows.** Only 40% of organizations have fully integrated DNS, DHCP, and IP address management data with their security tooling. Security teams frequently fall back on manual processes to get IP-to-asset mapping and question the data quality of what DDI does hand them — which matters because DNS query logs, firewall logs, and network flow data were ranked the three most important sources for threat detection and investigation in the same survey.
- **Tool access doesn't equal tool fit.** Every respondent said security staff get some access to network observability tooling, and nearly half get full access. But access isn't usefulness — those platforms were built to answer "is the network healthy," not "is this behavior malicious," and McGillicuddy's point is that handing security a dashboard built for a different question doesn't close the gap, it just makes both teams feel like they're looking at data.
- **Rank matters more than you'd expect.** Technical staff — the people actually pulling configs and logs during an incident — reported data conflicts more frequently than their own managers and executives. That's the classic shape of a problem that isn't getting fixed: it's visible and painful at the level where the work happens, and invisible at the level where budget gets allocated.

## The AI angle, and why it's not just another checkbox

The part of this survey worth flagging specifically for an AI-networking audience: 94% of organizations investing in AI infrastructure reported *more* NetSecOps collaboration — AI projects are forcing the two teams into the same room. But the top three concerns that collaboration surfaces are not generic AI anxiety. They're specific, network-shaped problems:

- **Shadow AI** (41%) — unsanctioned AI tools and agents showing up on the network with no inventory and no owner.
- **Identity and access management gaps for AI agents making network calls** (34%) — an agent that can query an API, open a ticket, or push a config change needs an identity and an access policy the same way a human operator does, and most organizations don't have one defined yet.
- **Lack of visibility into AI agent network behavior** (26%) — this is the sharp end of it. An AI agent that's allowed to act is, from the network's perspective, a new kind of host generating a new kind of traffic pattern, and if your flow data and your security logs already disagree about what a *known* device is doing, they're not going to do better on an autonomous one.

This is the part of the agentic-AI-in-networking conversation that gets skipped in most vendor pitches: before you can reason about whether an agent's actions were correct, you need the network and security teams to agree on what happened on the wire at all. The survey's finding that organizations with unified NetOps/SecOps leadership report fewer collaboration-related outages, better AI traffic visibility, and more consistent policy enforcement isn't a surprising result, but it is a useful data point for anyone trying to make the case that AI agent governance is an organizational problem before it's a tooling problem.

## What actually moved the needle, per the data

A few findings point at what's working rather than just what's broken:

- **SASE as a forcing function.** 92% said SASE deployments increased NetOps/SecOps collaboration, and 70% said the two teams jointly own the SASE platform to some degree — joint ownership correlated with fewer collaboration-related outages and security incidents.
- **Motivation matters.** Collaboration driven by a shared goal (reducing risk, deploying SASE) went better than collaboration forced by an incident or a compliance deadline. Reactive alignment doesn't stick the way proactive alignment does.
- **Staying separate but integrated beat merging.** Teams that kept distinct NetOps and SecOps structures but built real integration points collaborated more effectively than teams that fully merged — which cuts against the instinct some orgs have to just fold security into NetOps or vice versa and call the problem solved.

McGillicuddy's recommendation set is unglamorous and exactly right for a problem this structural: establish shared goals between the teams, invest in network data quality specifically, integrate DDI with security monitoring, and put both teams in the room for technology selection — not after the tool is bought.

## The practical takeaway

If you're a network engineer being asked to help stand up AI agent access to your infrastructure, this survey is a reasonable checklist of the questions to ask before the agent gets write access to anything: Does this agent have an identity security can see? Is its traffic distinguishable from a human operator's in your flow data? And — the uncomfortable one — do your own network and security teams already agree on what "normal" looks like for the device making the request? If the answer to that last one is no, adding an autonomous agent to the mix doesn't create a new problem so much as it puts a much faster clock on an old one.

Sources:
- [Network World: Conflicting network data threatens NetSecOps success](https://www.networkworld.com/article/4261983/conflicting-network-data-threatens-netsecops-success.html)
