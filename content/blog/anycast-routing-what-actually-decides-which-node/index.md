---
title: "Anycast Isn't Geographic Load Balancing. BGP Doesn't Know Where Your Users Are."
date: 2027-01-01
showHero: true
draft: false
description: "The same IP address announced from a dozen data centers, with BGP routing each client to the 'nearest' one — except BGP has no concept of physical distance. What actually decides which anycast node a packet lands on, why that occasionally sends Tokyo traffic to Virginia, and what breaks when the thing you're anycasting isn't stateless DNS."
tags: ["BGP", "Anycast", "Routing", "DNS", "CDN", "Networking"]
showTableOfContents: true
---

## The pitch and the misconception it creates

Anycast is one of the more elegant tricks in internet routing: announce the same prefix from multiple, geographically dispersed locations, and let the routing system deliver each client's packets to whichever instance is "closest." It's how root DNS servers, most public DNS resolvers (1.1.1.1, 8.8.8.8), and every major CDN handle global traffic without client-side configuration. The trick works well enough that it's easy to describe it — and easy to misunderstand it — as geographic load balancing. It isn't. BGP doesn't know where anything is.

## What actually decides the path

Every anycast node announces the identical prefix into BGP from its own autonomous system (or, for some deployments, the same AS across multiple sites). Routers between the client and those announcements run the standard BGP best-path selection process — AS path length, local preference, MED, and a handful of tiebreakers — against whichever of the identical-looking routes they've received. None of those inputs is physical distance. AS path length correlates with topological proximity often enough that anycast behaves like geographic routing most of the time, but "correlates often" and "is" are different claims, and the gap between them is where anycast surprises come from.

The classic failure case: a client in Tokyo gets routed to a node in Virginia because the AS path to Virginia happens to be shorter in BGP terms than the AS path to a geographically closer node in Singapore — a peering relationship, a transit provider's routing policy, or an operator's local-preference tweak made that true, and nothing about physical geography factored into the decision. This isn't a bug. It's BGP doing exactly what it's designed to do, optimized for a metric that isn't the one end users intuitively assume is in play.

## Route flaps and "catchment" instability

Anycast catchment — the set of clients that route to a given node — isn't fixed. It shifts whenever routing changes anywhere upstream: a peering session resets, a transit provider changes policy, a new path becomes available. A catchment shift mid-session is invisible and harmless for stateless request/response traffic like a DNS query, where client A's next query simply lands on a different (equally correct) node. It is not harmless for anything that holds state.

This is the actual reason anycast is mostly associated with DNS and static/cacheable CDN content rather than, say, raw TCP application servers: if a TCP connection's return path shifts to a different anycast node mid-stream because of a routing change upstream, the new node has no record of that connection and the session breaks. Production anycast-for-TCP deployments exist, but they require engineering effort anycast-for-DNS doesn't: consistent session state replicated across nodes, or enough routing stability engineering (conservative route dampening, careful peering policy, sometimes BGP communities to discourage flapping) to make catchment shifts rare enough to tolerate.

## Health checking and withdrawal

A node that's up but degraded is worse than a node that's down, because BGP has no health metric — it only knows whether a route exists. An anycast deployment is only as good as the automation that withdraws a node's announcement when that node's actual service is unhealthy, even though its BGP session to upstream routers is fine. This is a common operational gap: monitoring that checks BGP session state instead of application health will happily keep announcing a prefix from a node whose DNS daemon crashed an hour ago, silently blackholing every client whose catchment includes it.

The standard pattern — BGP speaker on the node itself, tied to a health check script or sidecar that withdraws the announcement the moment the actual service fails, not just when the box or the BGP session goes down — sounds simple and is routinely under-engineered in practice, particularly around how fast withdrawal propagates and what happens to in-flight state during the withdrawal window.

## Load distribution is a side effect, not a control

Because catchment size for any given node depends on however many eyeball networks' BGP decisions happen to route there, anycast gives you almost no direct control over how traffic is distributed across nodes. A node in a well-connected, centrally-peered location can end up absorbing a disproportionate share of global traffic regardless of its intended capacity, simply because more networks' best-path calculations favor it. Real deployments compensate with a mix of approaches: deliberately asymmetric node placement and peering strategy informed by observed catchment data, more announcement points in regions that are under-served, and — for DNS in particular — a layer of traffic engineering on top of anycast (additional any-to-few mappings, or unicast fallback) rather than relying on BGP's emergent behavior alone.

## What to actually check before you trust an anycast design

- **What's being anycast, and is it genuinely stateless (or state-replicated) at every node?** If not, catchment shifts will eventually cost you mid-session failures.
- **What withdraws a node from the announcement, and on what health signal?** BGP session liveness is not application liveness.
- **How is catchment actually distributed, and who's watching it?** Looking-glass servers, RIPE Atlas probes, and your own CDN/DNS provider's analytics are the tools for finding out what BGP decided, after the fact — there's no way to compute it in advance with certainty.
- **What's the blast radius of one node's local routing mess?** A misconfigured peering session or a route leak near one node can pull in traffic that node can't handle, or push traffic away from a node that's perfectly healthy — neither failure looks like "the server is down" from inside that data center.

Anycast is genuinely one of the better tools available for global traffic distribution without client cooperation. It just isn't the geography-aware load balancer it's usually described as, and treating it like one is how teams get surprised by behavior that BGP was always going to produce.
