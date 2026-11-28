---
title: "Automating F5 BIG-IP with Ansible: Imperative vs. Declarative"
description: "F5 ships two very different Ansible collections for BIG-IP — f5_modules for direct, object-by-object changes and f5_bigip for posting whole desired-state declarations through AS3 and Declarative Onboarding. Here's how each actually works and when to reach for which."
date: 2026-04-11
showHero: true
tags: ["Ansible", "F5", "BIG-IP", "Automation", "AS3"]
showTableOfContents: true
draft: false
---

## Two collections, two philosophies

F5 maintains two actively supported Ansible collections for BIG-IP, and they solve the same problem in opposite ways. Getting the distinction right matters more than with most vendor collections, because mixing the two approaches on the same device without a clear boundary is exactly how configuration drift creeps back in.

* **`f5networks.f5_modules`** — the original, imperative collection. Over 170 modules, each one managing a single object: a pool, a virtual server, a node, an iRule. You tell it what to change, one resource at a time, and it runs locally against the BIG-IP's REST and `tmsh` APIs.
* **`f5networks.f5_bigip`** — the newer, declarative collection. Instead of module-per-object, it posts whole JSON declarations to F5's Automation Toolchain (ATC) extensions — AS3, Declarative Onboarding, Telemetry Streaming, and Cloud Failover Extension — and lets BIG-IP reconcile the device to match.

They aren't mutually exclusive. F5's own guidance is that you can run both against the same box, as long as you keep a clean boundary between what each one owns.

## The imperative path: f5_modules

```bash
ansible-galaxy collection install f5networks.f5_modules
```

This collection connects with `connection: local` and a `provider` dictionary, the same pattern as Infoblox's NIOS modules. A basic LTM build-out — nodes, a pool, a monitor, and a virtual server — looks like this:

```yaml
- hosts: localhost
  connection: local
  gather_facts: false
  vars:
    provider:
      server: "{{ bigip_host }}"
      user: "{{ bigip_username }}"
      password: "{{ bigip_password }}"
      validate_certs: false

  tasks:
    - name: Create pool members as nodes
      f5networks.f5_modules.bigip_node:
        host: "{{ item }}"
        name: "web-{{ item }}"
        provider: "{{ provider }}"
        state: present
      loop:
        - 10.10.20.11
        - 10.10.20.12

    - name: Create an HTTP health monitor
      f5networks.f5_modules.bigip_monitor_http:
        name: web-http-monitor
        send: "GET /healthz HTTP/1.1\r\n"
        receive: "200 OK"
        provider: "{{ provider }}"
        state: present

    - name: Create the pool
      f5networks.f5_modules.bigip_pool:
        name: web-pool
        lb_method: round-robin
        monitors:
          - web-http-monitor
        provider: "{{ provider }}"
        state: present

    - name: Add members to the pool
      f5networks.f5_modules.bigip_pool_member:
        pool: web-pool
        host: "web-{{ item }}"
        port: 443
        provider: "{{ provider }}"
        state: present
      loop:
        - 10.10.20.11
        - 10.10.20.12

    - name: Create the virtual server
      f5networks.f5_modules.bigip_virtual_server:
        name: web-vs
        destination: 203.0.113.10
        port: 443
        pool: web-pool
        profiles:
          - name: clientssl
            context: client-side
        provider: "{{ provider }}"
        state: present
```

This is the natural fit when you're managing an existing estate where BIG-IP objects already exist outside of automation, or when a change is genuinely a single, targeted edit — add a pool member, rotate a monitor's interval, attach an iRule. Every module here is idempotent against the object it owns, but nothing stops a change made through the UI or `tmsh` from drifting underneath it, because the collection only ever checks the specific fields a task names.

## The declarative path: f5_bigip and the Automation Toolchain

The declarative collection doesn't manage individual objects — it posts a whole description of desired state and lets the Automation Toolchain extension reconcile it. Two extensions cover almost everything:

* **Declarative Onboarding (DO)** — the device-level layer: hostname, DNS, NTP, VLANs and VLAN tags, self-IPs, routes, licensing. This is what gets a freshly deployed BIG-IP (physical or virtual) from zero to network-ready.
* **AS3 (Application Services 3)** — the application layer, applied after DO: virtual servers, pools, profiles, monitors, grouped into a tenant. AS3 is explicitly not for VLANs or NTP — F5's own community guidance draws that line clearly: DO owns onboarding, AS3 owns application services, and you don't use one to do the other's job.

Connecting to this collection uses `httpapi` rather than `connection: local`:

```yaml
- hosts: bigip
  connection: httpapi
  vars:
    ansible_network_os: f5networks.f5_bigip.bigip
    ansible_httpapi_use_ssl: true
    ansible_user: "{{ bigip_username }}"
    ansible_httpapi_password: "{{ bigip_password }}"
```

An AS3 declaration for the same web-pool setup is a single JSON (or YAML-templated) document posted as one unit, not a sequence of module calls:

```yaml
    - name: Deploy the web application with AS3
      f5networks.f5_bigip.bigip_as3_deploy:
        content:
          class: ADC
          schemaVersion: "3.0.0"
          WorkshopExample:
            class: Tenant
            webApp:
              class: Application
              template: https
              serviceMain:
                class: Service_HTTPS
                virtualAddresses:
                  - 203.0.113.10
                pool: web_pool
              web_pool:
                class: Pool
                monitors:
                  - https
                members:
                  - servicePort: 443
                    serverAddresses:
                      - 10.10.20.11
                      - 10.10.20.12
```

Post that declaration again with a member removed, and AS3 removes it — the whole tenant is reconciled to match the document, not just the fields you happened to touch. That's the real difference from the imperative collection: AS3 treats the declaration as the complete, authoritative state of everything inside its tenant.

## Why this matters for drift

The declarative model is explicitly designed around a constraint worth calling out directly: F5's own documentation for the AFM firewall modules in `f5_bigip` notes that this approach assumes the configuration is *fully* managed through DO and AS3 — if changes also happen through the CLI or the GUI, you're back to fighting drift, because AS3 will reconcile its tenant back to the declaration on the next run regardless of what was changed manually in between. That's a feature, not a limitation, but it means choosing the declarative collection is also a commitment to stop making manual changes inside whatever AS3 owns.

In practice, the two collections end up splitting cleanly along a line that matches how most F5 shops already think about BIG-IP:

| | `f5_modules` (imperative) | `f5_bigip` (declarative) |
|---|---|---|
| Unit of change | One object per task | One tenant/declaration per deploy |
| Connection | `local` | `httpapi` |
| Best fit | Existing estate, targeted edits | New deployments, CI/CD pipelines |
| Drift tolerance | Only checks fields a task names | Reconciles the whole declaration |
| Onboarding (VLANs, routes, licensing) | Yes, module-by-module | Declarative Onboarding (DO) |
| Application services (VS, pool, profiles) | Yes, module-by-module | AS3 |

## Picking a side without overcommitting

Teams managing a long-lived, mostly-stable BIG-IP estate tend to stay with `f5_modules` — the blast radius of a bad task is one object, which matters when the device predates automation and still has configuration nobody fully documented. Teams standing up new BIG-IP VEs as part of a CI/CD pipeline, especially in cloud or containerized environments, get more value from DO plus AS3: a pipeline that onboards a fresh instance and deploys its application services as two declarative steps is far closer to how the rest of a modern infrastructure-as-code stack already works.

Nothing stops running both against the same device, as long as the boundary is explicit — DO and AS3 own their tenants and onboarding config; `f5_modules` is reserved for the handful of object types neither extension covers. What doesn't work is letting both collections, or a collection and the GUI, think they own the same object. That's the one rule worth not breaking.
