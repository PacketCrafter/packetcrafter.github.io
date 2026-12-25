---
title: "Your Automation Playbook Isn't Idempotent. Here's How That Bites You at 2 A.M."
date: 2026-12-25
showHero: true
draft: false
description: "Running the same playbook twice should be a no-op if nothing changed. Most network automation doesn't actually guarantee that, and the gap between 'ran without error' and 'produced the same state' is where config drift and 2 a.m. page-outs come from."
tags: ["NetDevOps", "Automation", "Ansible", "Config Drift", "Source of Truth", "Networking"]
---

## The property everyone assumes and almost nobody verifies

Idempotency, in the automation sense, means: running the same operation against the same target twice produces the same end state, and the second run is a no-op if nothing changed. It's a load-bearing assumption in almost every network automation pitch — "run this playbook, it's safe to run again" — and it's also one of the most commonly violated properties in real network automation code, because the gap between "this task completed without an error" and "this task actually verified and converged on the desired state" is easy to paper over and hard to notice until it matters.

The failure mode isn't dramatic. It's a playbook that pushes a `ntp server` line via a raw `ios_config` line-append task instead of a structured resource module, runs clean every time, and silently accumulates a fourth, fifth, and sixth duplicate NTP server line over eighteen months of re-runs because the task was never actually checking whether the line was already present — it was just appending and trusting the device to dedupe, which not every platform does for every config stanza.

## Where idempotency actually breaks in network automation specifically

Server automation got idempotency mostly right over the last decade because the dominant tools (Ansible modules, Terraform providers, Kubernetes controllers) are built around declarative resource models: you declare desired state, the tool diffs it against actual state, and it only changes what's different. Network automation inherited the same tooling but not always the same discipline, for a few structural reasons:

- **CLI-oriented tasks instead of resource modules.** A `ios_config` or `junos_command` task that pushes raw CLI lines is imperative, not declarative — it does what you told it to do, not what you wanted the end state to be. If the line you're pushing already exists, most platforms will no-op gracefully, but conditional or multi-line config blocks (route-maps, ACL entries, class-maps) often don't, and you end up with accumulating duplicates or divergent ordering that the automation tool itself never flags as a problem because, as far as it's concerned, the task "succeeded."
- **No consistent "check mode" across vendor platforms.** Ansible's `--check` and `--diff` flags work well against resource modules that implement proper state comparison, but coverage varies significantly by vendor and by how recently the module was written. A team that assumes check mode gives them an accurate dry-run across their whole multi-vendor estate is often wrong about at least one platform in the mix.
- **Out-of-band changes.** The single most common real-world cause of drift isn't automation at all — it's an engineer making a manual CLI change during an incident, intending to "fix it properly in the pipeline later," and then not doing that. The automation's model of desired state and the device's actual running state diverge the moment that happens, and nothing detects it until the next full run, if the run even covers the changed stanza.
- **Partial-failure handling.** A playbook that pushes fifteen config changes and fails on change nine, with no transactional rollback, leaves the device in a state that matches neither the old config nor the new one. Whether the next run cleanly reconciles that half-applied state back to the desired end state, or whether it compounds the mess, depends entirely on whether every task involved is genuinely idempotent rather than just error-tolerant.

## Detecting drift versus preventing it

These are different problems and need different tooling, and a lot of NetDevOps rollouts only build for one of them:

**Detecting drift** means periodically diffing the actual running configuration against the source of truth and flagging deltas — a source-of-truth platform like NetBox paired with a scheduled job that pulls running-config and compares it against the intended state is the common pattern, and it answers "has something changed that we didn't push?" It doesn't fix anything by itself; it's a smoke detector, not a sprinkler system.

**Preventing drift** means the automation itself enforces convergence every time it runs, which requires the tasks to actually be declarative and idempotent rather than CLI-append scripts with no verification step. This is the harder problem because it requires structured resource modules (or well-tested custom logic) for every config domain you automate, and vendor/module coverage for this is uneven — BGP and interface configuration tend to have mature resource modules across major platforms; more niche or vendor-specific features often don't, and teams fall back to raw CLI tasks for exactly the config that's hardest to make idempotent.

## A practical check for your own pipeline

A useful test, if you haven't run it: pick a device your pipeline manages, run the playbook against it twice in a row with no changes in between, and diff the two runs' reported changes. If the second run reports zero changes, your idempotency story for that playbook is probably fine. If it reports the same changes twice, or any changes at all, you've found a task that's imperative rather than declarative, and it's worth tracing which specific task is responsible before it becomes the one that duplicates an ACL entry across forty devices over the next year.

The other test worth running periodically: diff running-config against your source of truth for a sample of devices, independent of any pipeline run. If that diff is never empty, your pipeline isn't actually the source of truth for those devices — it's a thing that sometimes agrees with reality, which is a materially weaker guarantee and the gap where the next 2 a.m. page tends to come from.

Sources:
- [Ansible: Developing Network Resource Modules](https://docs.ansible.com/ansible/latest/network/dev_guide/developing_resource_modules_network.html)
- [Red Hat: Managing Network Config Drift with Ansible and Resource Modules](https://forum.ansible.com/t/managing-network-config-drift-with-ansible-and-resource-modules-part2/44151)
