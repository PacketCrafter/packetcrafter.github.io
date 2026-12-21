---
title: "This Week in Networking: December 15–21, 2026"
date: 2026-12-21
draft: false
showHero: true
description: "A roundup of the week's networking and infrastructure news: Palo Alto and F5 both buy their way into AI agent security, Marvell abandons native UALink for Ethernet, Nautobot automates OS upgrades, and a newsletter post-mortem explains how a Juniper router helped ground US air traffic in November."
tags: ["weekly-digest", "Networking", "Industry News", "AI Networking", "Security"]
---

Vendor budgets this week went almost entirely toward securing AI agents, Nautobot picked up two automation-heavy apps, and the silicon roadmap kept pushing past 100 Tb/s. Here's what else happened across the industry, plus quick links to the deeper pieces already covered on the site.

## Vendor & Product News

- **Palo Alto Networks to acquire Clutch Security** for its AI-agent identity platform, after reports in November put the deal near $500 million. Clutch discovers AI agents across endpoints, SaaS, and cloud and maps them to the human and non-human identities behind them. ([SecurityWeek](https://securityweek.com/palo-alto-networks-confirms-clutch-security-deal-following-reported-500m-talks))
- **F5 to acquire Zenity** for roughly $700 million to add AI-agent discovery, posture management, and inline prevention to its app/API security stack — the deal is expected to close in F5's fiscal Q2 2027. ([Business Wire via Morningstar](https://www.morningstar.com/news/business-wire/20261203699880/f5-to-acquire-ai-agent-security-leader-zenity))
- **Marvell is killing native UALink switch silicon** and will support UALink over Ethernet instead, refocusing on its Teralynx T100 (102.4 Tb/s) for future scale-up fabrics — CEO Matt Murphy said flatly "there is no longer a market for dedicated UAL switches." ([The CODEW](https://www.thecodew.com/2026/12/networking-watch-december-7.html))
- **Broadcom's Tomahawk 6** co-packaged-optics switch (102.4 Tb/s) is shipping in early access, and the IEEE 1.6T Ethernet standard is expected to publish this month. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-7-juniper-and-cisco-router-incompatibility/))

## Security & CVEs

- **CISA's KEV catalog** added an Acronis Cyber Protect/Backup authorization-bypass flaw (CVE-2026-87887) that's being actively exploited, with a December 17 federal remediation deadline. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-8-nautobot-31-enterprise-automates-os-upgrades/))
- **OpenSSL 4.1.1** patched 16 vulnerabilities, the most serious a server-name verification bypass in Encrypted Client Hello that could allow server impersonation — some distros hadn't shipped fixed packages as of the advisory. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-8-nautobot-31-enterprise-automates-os-upgrades/))
- Catching up on the site's own coverage: critical, actively-exploited flaws in [PAN-OS's SAML stack](/cve-watch/panos-saml-cve-2026-0342-dos-ssrf/), [Cisco Secure Email Gateway](/cve-watch/cisco-secure-email-gateway-cve-2026-131530-code-injection/), and [F5 BIG-IP APM's VDI profile](/cve-watch/f5-big-ip-apm-cve-2026-145717-vdi-rce/) are all still worth patching for if you haven't yet.

## AI & Automation

- **Nautobot 3.1 Enterprise** shipped two new apps: OS Upgrades, which automates network OS upgrades with pre/post checks, and Operational Compliance, which validates live device state against operator-defined show-command baselines — early deployments reportedly cut upgrade time 80%. Nautobot 3.3.0 separately added JSON/YAML import, export, and upsert for bulk source-of-truth syncs. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-8-nautobot-31-enterprise-automates-os-upgrades/))
- Two already-covered stories worth a second look if you missed them: [Cisco made its agentic workflows free in Cloud Control and Meraki](/ai-networking/cisco-agentic-workflows-free-cloud-control-meraki/), and [NetClaw 2.0 added multi-user controls](/ai-networking/netclaw-2-open-source-network-ai-agent/) to its open-source network-agent stack — both land squarely alongside this week's AI-agent-security acquisitions above.

## Worth a Read

- **Digital Plumber's post-mortem** on November's FAA ground-stop traces the chain of failure back to a newly installed Juniper router whose broadcast feature flooded the network with connection attempts, overwhelming older Cisco gear the installer hadn't realized was running on a degraded fiber link. A good reminder that "it's always DNS" has competition. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-7-juniper-and-cisco-router-incompatibility/))
- **Dell'Oro Group** forecasts network security hardware revenue topping $90 billion between 2025 and 2030, a 7% CAGR — consistent with the acquisition spree above. ([The CODEW](https://www.thecodew.com/2026/12/networking-watch-december-7.html))
- **RFC 10086** went experimental, defining adaptive YANG notification subscriptions for telemetry pipelines that need to throttle or reshape streams on the fly. ([Digital Plumber](https://buttondown.com/pvo/archive/dec-7-juniper-and-cisco-router-incompatibility/))

That's the week — back next Monday with another roundup.
