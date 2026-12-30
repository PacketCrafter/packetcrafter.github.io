---
title: "This Week in Networking: December 24–28, 2026"
date: 2026-12-28
draft: false
showHero: true
description: "A roundup of the week's networking and infrastructure news: Palo Alto Networks buys its fifth AI-agent-security startup in two weeks, the US orders backbone provider RETN out of American networks by January 1, and a retrospective tallies 2026's biggest cloud outages."
tags: ["weekly-digest", "Networking", "Industry News", "AI Networking", "Security"]
---

A quieter holiday week on the vendor front, but two bigger-picture stories stood out: Washington's ban on a major European backbone provider, and a Palo Alto Networks acquisition spree that's turned "buy AI-agent security" into a running theme. Here's the rest of what happened, plus roundup links to the deeper pieces already on the site.

## Vendor & Product News

- **Palo Alto Networks to acquire Terra Security** for a reported ~$550 million, adding agentic, AI-driven offensive security testing to Cortex — its fifth Israeli cybersecurity acquisition in two weeks, following November's Clutch Security deal (covered [last week](/blog/this-week-in-networking-2026-12-21/)) and a string of smaller buys. ([TechCrunch](https://techcrunch.com/2026/12/23/palo-alto-networks-to-acquire-terra-security-to-tackle-ai-security-threats/), [SecurityWeek](https://securityweek.com/palo-alto-networks-to-acquire-terra-security-in-reported-500-million-deal))
- **AT&T is bringing Nokia back into its radio mix** alongside Ericsson, naming Nokia as the supplier for new 600MHz radios on EchoStar spectrum that will interoperate with Ericsson basebands over open RAN interfaces — a notable shift less than two years after AT&T's $14B deal replaced Nokia gear with Ericsson's. AT&T says 70% of its wireless traffic now runs on open-capable hardware. ([Light Reading](https://lightreading.com/open-ran/at-t-brings-nokia-back-in-cozy-open-ran-with-ericsson))

## Security & CVEs

- **The US Commerce Department ordered RETN, the London-based backbone provider ranked the world's 11th-largest by CAIDA, to exit American networks by December 31.** The Bureau of Industry and Security's order (only its second-ever ICTS final determination) bans nearly all of RETN's US activity — peering, IP transit, BGP routing, interconnection, colocation, DDoS mitigation — citing "undue and unacceptable" supply-chain risk without further detail. RETN disputes the finding and says it will pursue legal action; industry groups warn of ripple effects on global routing. ([Light Reading](https://lightreading.com/optical-networking/retn-faces-unprecedented-ban-on-us-operations), [Internet Society](https://www.internetsociety.org/news/statements/2026/restricting-retn-network-interconnections-abroad-threatens-the-open-globally-connected-internet/))
- Catching up on the site's own coverage: if you haven't patched the actively-exploited [Cisco ASA/FTD VPN RCE](/cve-watch/cisco-asa-ftd-cve-2026-131524-vpn-rce/) or the [F5 BIG-IP iControl REST manager RCE](/cve-watch/f5-big-ip-icontrol-rest-cve-2026-41225-manager-rce/), both are still worth prioritizing.

## AI & Automation

- **Fortinet shipped FortiAgent**, now generally available across FortiGate, FortiSwitch, FortiAP, FortiExtender, and FortiAnalyzer — a single agentic workspace that lets NOC and SOC teams investigate issues in natural language and execute fixes through MCP, with every change still gated behind a human approval click. [Full writeup here](/ai-networking/fortinet-fortiagent-unifies-noc-soc-agentic-ai/).
- The AI-agent-security acquisition trend (Palo Alto/Terra above, plus the Clutch and F5/Zenity deals from recent weeks) keeps pointing at the same gap: as agentic tools get real write-access to network and security infrastructure, "who's watching the agent" is turning into its own product category.

## Worth a Read

- **MACsec, deep-dived:** our own look at why wire-speed 802.1AE link encryption still isn't on by default in most networks, what it actually protects against, and where it breaks. [Read it here](/blog/macsec-8021ae-layer2-encryption-explained/).
- **"The Outages of 2026: 11 Failures, in the Providers' Words"** collects the year's major cloud incident postmortems and finds a pattern: nearly every one traces back to either a change that slipped past its safety checks or a failover system that didn't fail over when it mattered — including Cloudflare's February BGP-withdrawal incident and Azure West US's generator-transfer failure. ([Security Boulevard](https://securityboulevard.com/2026/12/the-outages-of-2026-11-failures-in-the-providers-words/))

That's the week — happy new year, and back to the regular schedule in January.
