---
title: "SD-WAN Didn't Remove the Complexity. It Moved It Somewhere You Can't SSH Into."
date: 2027-01-01
showHero: true
draft: false
description: "SD-WAN was sold as the end of manual WAN engineering: app-aware routing, cheap broadband replacing MPLS, zero-touch everything. A decade in, the underlay still has to be built and monitored, the overlay adds its own failure modes, and most of what used to be a router CLI problem is now a vendor-dashboard-and-support-ticket problem."
tags: ["SD-WAN", "WAN", "Network Design", "SASE", "Networking"]
showTableOfContents: true
---

## What the pitch got right

The original SD-WAN pitch wasn't wrong: stop paying MPLS prices for every site, let cheap broadband and LTE/5G links carry traffic instead, and use a central controller to decide per-application which path a flow should take based on loss, latency, and jitter instead of a static route. For a retail chain or a distributed branch network, that's a real and durable win. Centralized policy, zero-touch provisioning for new sites, and the ability to fail over a VoIP call to a different transport mid-session without a human involved are not marketing fiction — they work, and they've worked for years now.

None of that is in dispute. What's worth pushing back on is the part of the pitch that said this would make WAN engineering *simpler*. It didn't remove the hard problems. It relocated them.

## The underlay still has to exist

Every SD-WAN deployment still rides on an underlay — broadband, LTE, private circuits, sometimes still MPLS — and that underlay still needs capacity planning, still has asymmetric and variable quality per circuit, and still fails in ways a controller can only route around, not fix. A branch with one cable ISP and one LTE backup has exactly the resilience of that cable and that LTE tower, no matter how smart the overlay's path selection logic is. SD-WAN turned the underlay into someone else's problem on the dashboard, not into a problem that went away.

This matters most during a shared-fate event: a regional fiber cut, an ISP's BGP leak, a cell tower outage. The overlay can only choose among the paths that exist. When the underlying transports fail for correlated reasons — and broadband and LTE in the same geography often share more infrastructure than procurement assumed — "dual uplink" buys less diversity than the design review claimed it would.

## Encrypted and tunneled traffic broke the "application-aware" promise

App-aware routing was supposed to identify voice, video, SaaS, and bulk traffic and route each one intelligently. That classification increasingly has nothing to key off of. QUIC, encrypted DNS, and TLS 1.3 with ECH strip away the signals deep packet inspection used to rely on — SNI fields, plaintext headers, predictable port behavior. Vendors have adapted with heuristics, ML-based traffic fingerprinting, and first-party API integrations with major SaaS providers, but all of that is a weaker and more fragile substitute for the clean protocol visibility DPI used to have. The practical result: app-aware policies increasingly work well for the handful of big-name SaaS apps a vendor specifically integrated with, and considerably less well for everything else.

## Overlay encapsulation has its own tax

Running an overlay (typically IPsec, sometimes with additional SD-WAN-specific headers) over the underlay adds per-packet overhead that eats into effective MTU and throughput, and it adds encap/decap processing that becomes a real bottleneck at branch scale on underpowered edge appliances. Teams that sized SD-WAN edge hardware for "replace the router" traffic volumes, without separately accounting for crypto and encapsulation overhead, are the ones who find out the hard way during a peak-traffic event. This isn't a flaw unique to any one vendor — it's arithmetic that doesn't go away because the box has a nicer UI than a router did.

## The operational model shifted, not simplified

The CLI-driven, per-box configuration model is mostly gone, and that's a genuine improvement for consistency — one policy pushed from a controller beats 200 branches drifting independently. But the failure modes that replaced it aren't simpler to operate:

- **The controller is now a single point of architectural dependency.** A controller outage, a bad policy push, or a software bug in the central brain affects every site simultaneously, in a way a fleet of independently configured routers never could.
- **Troubleshooting moved behind a vendor's abstraction layer.** When a path-selection decision looks wrong, the engineer is often looking at a vendor dashboard's interpretation of telemetry rather than raw interface counters and a routing table they can query directly. That's faster when the abstraction is right and considerably slower when it's hiding the thing you actually need to see.
- **Multi-vendor and brownfield environments reintroduced the complexity SD-WAN was supposed to remove.** Overlay-to-underlay interop, SD-WAN-to-legacy-MPLS handoffs, and mergers that inherit two different SD-WAN platforms all produce exactly the kind of manual, bespoke engineering the category was sold as eliminating.
- **SASE integration adds another control plane.** As SD-WAN platforms get bundled with cloud-delivered security (SWG, CASB, ZTNA) under the SASE umbrella, the "simple" WAN edge now also carries policy enforcement and identity-aware routing decisions — more capability, and more moving parts that all have to agree with each other.

## What this means day to day

None of this is an argument against SD-WAN — it's an argument against treating it as a finished category that no longer needs engineering attention. The practical takeaways:

- Underlay diversity has to be verified at the physical and provider level, not assumed from "we have two circuits." Ask whose last-mile plant actually carries each link.
- Budget edge hardware for crypto and encapsulation overhead explicitly, not just for modeled traffic volume.
- Don't treat app-aware classification as a security or compliance control — it's a best-effort routing heuristic that degrades as more traffic encrypts and obfuscates itself, which is to say: all of it, over time.
- Keep a documented path to see underlay-level telemetry (raw interface stats, BGP sessions where still relevant, circuit-provider status pages) that doesn't route through the SD-WAN controller's own interpretation of reality — you want a second source of truth for the day the first one is the thing that's wrong.
- Treat the controller as the most critical single component in the design, with the redundancy, access control, and change-management rigor that implies, not as a install-and-forget appliance.

SD-WAN earned its place in modern WAN design. It just didn't earn a permanent exemption from the discipline that WAN engineering has always required — it moved where that discipline has to be applied.
