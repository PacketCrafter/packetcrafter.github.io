---
title: "NIKA Benchmarked 18 Models on Network Troubleshooting. The Scores Say More About the Test Than the Models."
date: 2027-01-01
thumbnail: "feature.png"
showHero: true
draft: false
description: "A new open-source benchmark for AI network-troubleshooting agents found that fixing flaws in the evaluation itself — leaked answers, faults with no visible symptoms, inconsistent starting states — moved model scores by up to 40 points. The headline numbers (frontier models find faults 90%+ of the time but bleed 7-20 points on root cause) are less interesting than what it took to trust them."
tags: ["AI Networking", "AIOps", "Agentic AI", "Benchmarking", "NetDevOps", "Networking"]
---

## The problem nobody was measuring

Every few months another "AI agent troubleshoots the network" demo or vendor benchmark makes the rounds, and every few months networking folks ask the same reasonable question: are these numbers measuring the agent, or measuring bugs in whoever built the test? A new open-source benchmark called **NIKA** (A Network Arena for Benchmarking AI Agents on Network Troubleshooting), out of a university systems lab with code published at [github.com/sands-lab/nika](https://github.com/sands-lab/nika), takes that question seriously enough to make it the actual subject of the paper.

The authors started by auditing recorded runs from an earlier benchmark (NetOpsBench) and an early version of NIKA itself, and catalogued the ways a network-troubleshooting eval can quietly lie to you:

- **Leaked answers** — the fault's signature shows up somewhere an agent can see before it should have to "find" it.
- **Silent faults** — an injected failure that never produces an observable symptom, so no agent could pass even diagnosing correctly.
- **Leftover alerts** — stale state from a previous trial bleeding into the next one.
- **Inconsistent starting states** — every agent technically facing a different network.
- **Rigid graders** — a correct answer phrased differently than expected gets marked wrong.
- **Unequal budgets** — one agent getting more tool calls or tokens than another in a "fair" comparison.

Fixing these defects moved scores by up to **40 percentage points** in one direction and **22** in the other, on the same models, against the same underlying tasks. That's not noise — that's the difference between "this model is great at networking" and "this model is fine, our test was broken."

## What NIKA actually does about it

The fix is mostly discipline, not cleverness: symptom checks that confirm a fault is both injected and visible before a trial counts; network configs synthesized from formal specs and checked both statically and at runtime; microVM snapshots restored before every trial so each agent starts from an identical state; a proxy layer that enforces one budget and logs every tool call; and trajectory audits — partly LLM-assisted — that catch grading errors and shortcut answers after the fact.

The resulting benchmark covers 85 validated tasks (76 faulty, 9 healthy baselines) across nine network scenarios, five router platforms, and 101 distinct fault types — a deliberately broader and messier set than a single-vendor lab exercise.

## What 18 models actually scored

The headline numbers, from 33 model-and-harness combinations run three times each against a 100-request budget:

- **Fault detection is basically solved.** Frontier models correctly flag that something is wrong in over 90% of trials.
- **Root-cause analysis is not.** The same frontier models lose 7-20 points going from "something's wrong" to "here's specifically what's wrong." The best root-cause F1 score recorded was roughly 84%, and the best Pass³ (all three trials correct) was about 75%.
- **Open-weight and telco-specific models fall off a cliff.** Smaller open-weight models dropped sharply versus the frontier tier, and models marketed specifically for telecom use cases scored under 25% on root-cause analysis — worse than general-purpose models with no networking specialization at all.
- **False positives are common, not rare.** 19 of the 33 agent configurations reported a fault on more than half of the *healthy* networks they were tested against — a number that should worry anyone picturing one of these agents with write access to production.
- **The harness matters as much as the model.** Some agent harnesses raised accuracy and also raised false-alarm rates in the same breath, which is its own kind of warning about tuning an agent to look confident rather than be correct.
- **Transient and runtime faults are the hardest category.** Agents frequently stopped after a single clean check and missed the evidence a longer investigation would have surfaced — a pattern familiar to anyone who's watched a junior engineer close a ticket after one `show` command came back clean.
- **Commercial CLI syntax trips agents up more than FRR does**, and overlay/SDN scenarios are harder than plain IP routing — both unsurprising to a human engineer, but worth having quantified rather than assumed.

## Why this matters if you're not building agents yourself

You may never write an agent harness, but you are increasingly going to be pitched tools built on top of one — vendor NetOps copilots, AIOps platforms, "autonomous" troubleshooting features bolted onto existing NMS products. NIKA is a useful reference point for three reasons:

1. **It's a sanity check on vendor claims.** If a vendor quotes an accuracy number without describing how they controlled for leaked answers, inconsistent environments, or grading shortcuts, that number is closer to marketing copy than to NIKA's.
2. **Root-cause analysis, not detection, is the real gap.** "The system flagged an anomaly" is table stakes now; asking a tool to tell you *why* and have it be right under audit is the harder bar, and these results say most models — including frontier ones — aren't reliably clearing it.
3. **False-positive rates belong in the evaluation, not just true-positive rates.** An agent that's right on every real fault but also cries wolf on half of your healthy baseline is not a net time-saver for an on-call rotation — it's a new category of alert fatigue with a confident voice.

The code and task set are open, which means the more useful long-term outcome isn't this paper's leaderboard — it's other teams, including vendors, being able to run their own agents against the same controlled environment and publish comparable numbers instead of cherry-picked demos.

## Sources

- [A Network Arena for Benchmarking AI Agents on Network Troubleshooting (arXiv:2512.16381)](https://arxiv.org/abs/2512.16381)
- [NIKA on GitHub](https://github.com/sands-lab/nika)
