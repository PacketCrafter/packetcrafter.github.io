---
title: "GSMA's Open Telco AI Ships Four New Models Built for Fault Troubleshooting, Not Chat"
date: 2026-12-25
thumbnail: "feature.png"
showHero: true
draft: false
description: "OTel 2.5 adds a 30B generator, an embedding model, a reranker, and a decision model — all trained on telecom standards and operational workflows, open-sourced for operators to run on their own fault-diagnosis and network-ops pipelines."
tags: ["AI Networking", "AIOps", "GSMA", "Open Source", "Telecom", "Networking"]
---

## What shipped

On December 23, GSMA's Open Telco AI (OTel) initiative released **OTel 2.5**, a set of four openly licensed models built on top of work AT&T started with OTel 2.0 earlier in the year. Where 2.0 was mostly a proof that a foundation model could be pretrained on telecom-specific text — standards documents, 3GPP specs, operational runbooks — 2.5 is explicitly pitched as the practical layer on top of that: smaller, task-specific models meant to be wired into an actual retrieval-and-decision pipeline rather than used as a general chat assistant.

The four models:

- **OTel-2.5-LLM-30B** — a 30-billion-parameter generator for producing explanations, summaries, and recommended actions.
- **OTel-2.5-Embedding-740M** — turns technical documents, logs, and tickets into vectors for retrieval.
- **OTel-2.5-Reranker-1B** — re-scores retrieved results so the most relevant standard, runbook section, or past incident surfaces first.
- **OTel-2.5-Decision-26B-A4B** — a classification/decision model, sized for routing a query or an alert to the right downstream action rather than writing prose about it.

GSMA says the training set ran past three trillion tokens of telecom-specific material — standards-body documents and what the release describes as real-world network operational workflows. That's a meaningfully different training mix from a general-purpose LLM fine-tuned after the fact with a thin layer of telecom data, and it's the thing GSMA is explicitly positioning against: "OTel 2.5 is not about replacing powerful general-purpose AI models," the announcement says — it's a complementary, domain-grounded layer meant to sit in front of or alongside them.

## Why the four-model split matters more than the headline parameter count

The interesting design decision here isn't the 30B generator — plenty of vendors have a generator. It's that GSMA shipped embedding, reranking, and decision models as first-class, separately released artifacts, which tells you how they expect this to actually get used: as a **retrieval-augmented pipeline**, not a single model you prompt and trust.

That maps onto a pattern this site has covered before with vendor AIOps platforms (NetBrain's token-efficiency pitch, Cisco's Crosswork multi-agent framework, Nokia and Google Cloud's six-agent telco troubleshooting stack): nobody serious is shipping "one big model that answers network questions" anymore. The shape that keeps recurring is retrieve-relevant-context → rerank → classify/route → generate, with the generator doing the least differentiated work in the chain and the retrieval and classification stages doing the part that actually determines whether the output is grounded in your network's reality or a plausible-sounding hallucination.

Shipping the embedding and reranker models openly, specifically trained on telecom documents and workflows, is arguably more useful to an operator building an internal tool than the generator is — a team that already has a capable general-purpose LLM on contract (Claude, GPT, Gemini, a self-hosted Llama variant) can plug a telecom-tuned retrieval layer in front of it and get most of the domain-grounding benefit without needing to serve a second 30B model in production.

## What it's actually marketed for

The stated use cases are narrow and operational rather than broad and conversational: interpreting telecom standards and specs, retrieving the right technical documentation during an incident, network fault diagnosis, and powering network-operations automation more generally. GSMA doesn't map specific use cases to specific models in the release, which is a notable gap — if you're evaluating this for a fault-management pipeline, expect to do your own work figuring out which model handles which stage of your workflow.

Deployment is positioned as hardware- and software-agnostic: cloud or on-premises, with GSMA citing support for 27 training and 9 inference software options and claiming the stack can run anywhere from a data center down to the network edge. Training and inference code is open source in the OTel repository, which — unlike a lot of "open" AI announcements this year — appears to mean actual runnable code and not just open weights with a closed training pipeline.

## The gap: no named production deployment yet

What's missing from the release is any operator confirmed to be running OTel 2.5 specifically in a live fault-management pipeline today. GSMA cites a statistic that 89% of operators are investing in open models generally, which is a market-sentiment data point, not a deployment confirmation. That puts OTel 2.5 in the same bucket as most of what gets announced in this space: a real, usable release, with the actual proof of whether it reduces mean-time-to-resolution or just adds another model to evaluate still to come from whichever operator runs it first against a real fault corpus.

For a network engineering team evaluating whether this is worth a pilot: the open licensing and runnable training/inference code make it low-cost to test against your own documentation and past ticket data before committing to anything, which is more than you can say for most of the vendor platforms in this space that gate access behind a sales conversation.

Sources:
- [GSMA: OTel 2.5 — Open Telco AI builds momentum with four new models for practical, telco-grade AI](https://www.gsma.com/newsroom/article/otel-2-5-open-telco-ai-builds-momentum-with-four-new-att-models-for-practical-telco-grade-ai/)
- [GSMA: AT&T's OTel 2.0 is now live](https://www.gsma.com/newsroom/article/atts-otel-2-0-is-now-live-the-largest-and-best-performing-open-source-model-built-for-telecoms/)
