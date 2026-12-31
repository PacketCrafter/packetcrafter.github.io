---
title: "Kubernetes Networking for Network Engineers: What a CNI Plugin Actually Does"
date: 2026-12-31
showHero: true
draft: false
description: "Kubernetes networking isn't a new protocol stack — it's familiar concepts (routing, overlays, NAT, load balancing) reassembled behind an abstraction built for application developers. Here's what a CNI plugin actually does on the wire, and where traditional network skills map directly onto it."
tags: ["Kubernetes", "CNI", "Container Networking", "NetDevOps", "Networking"]
showTableOfContents: true
---

Ask a network engineer to troubleshoot a Kubernetes networking problem and the instinct is often to treat it as foreign territory — a developer's abstraction with its own rules. It isn't. Pod-to-pod connectivity is routing. Service load balancing is, underneath, DNAT and connection tracking. Ingress is a reverse proxy. The unfamiliar part isn't the networking — it's the layer of abstraction (the Container Network Interface, or **CNI**) that decides how those familiar mechanisms get wired up, and that layer is pluggable, which is why "Kubernetes networking" means something different depending on which CNI plugin a cluster runs.

## The problem Kubernetes networking has to solve

Kubernetes sets three non-negotiable requirements for any networking implementation, specified in the Kubernetes networking model:

1. Every pod gets its own IP address, and pods can reach each other's IPs directly, without NAT, regardless of which node they're on.
2. Agents on a node (the kubelet, system daemons) can communicate with all pods on that node.
3. Pods that run with host networking still see the node's own IP correctly.

Kubernetes itself implements none of this. It defines the contract and hands the job to whatever CNI plugin the cluster operator installs — Calico, Cilium, Flannel, AWS VPC CNI, Azure CNI, and others, each making different trade-offs about how pod-to-pod traffic actually reaches the wire.

## What a CNI plugin actually does

When the kubelet creates a pod, it calls the configured CNI plugin with an `ADD` command. The plugin is responsible for:

1. Creating a virtual network interface (almost always a `veth` pair) with one end inside the pod's network namespace and the other end on the host.
2. Assigning the pod an IP address, typically from a per-node CIDR block carved out of a larger cluster-wide pod CIDR.
3. Wiring that interface into whatever the plugin uses to carry pod traffic across nodes — a Linux bridge, an overlay tunnel, or direct routing.
4. Writing the resulting IP and interface details back to the kubelet.

That's the whole CNI spec, really: a plugin binary, invoked with `ADD`/`DEL`/`CHECK` commands and a JSON config, responsible for pod-level network setup. Everything past that — how traffic actually gets from one node to another — is implementation-specific, and that's where the real architectural differences live.

## Overlay networks vs. native routing: the core split

Most CNI plugins fall into one of two camps, and the difference matters operationally:

**Overlay networking** (Flannel's VXLAN backend, Calico in VXLAN or IPIP mode, Weave Net) encapsulates pod-to-pod traffic inside a tunnel between nodes. A packet from Pod A to Pod B on another node gets wrapped in a VXLAN or IPIP header addressed to Pod B's node, decapsulated on arrival, and delivered locally. This works regardless of what the underlying network fabric looks like — the overlay doesn't care whether the nodes are on the same subnet, different subnets, or in different cloud regions — but it costs encapsulation overhead (typically 50 bytes per packet for VXLAN) and makes the underlying fabric invisible to standard network troubleshooting tools, since `traceroute` and packet captures on the physical network only ever see tunnel traffic between node IPs.

**Native (unencapsulated) routing** (Calico in BGP mode, Cilium's native routing mode) instead advertises each node's pod CIDR block as a real route, typically via BGP, so the physical network's routers know exactly how to reach every pod subnet without any tunnel. This is the mode most familiar to a network engineer: it's literally BGP peering between each node (acting as a lightweight router) and the upstream fabric, redistributing pod CIDRs as routes. It performs better (no encapsulation overhead, full MTU available) and plays nicely with existing monitoring, but it requires the underlying network to actually support that routing — typically meaning nodes on the same L2 segment or a fabric that'll accept the BGP peering, which is why it's common in on-prem and bare-metal deployments and less common when a cluster spans networks the operator doesn't control (most public cloud VPC-native CNIs use a third approach instead, described below).

**Cloud-native VPC CNIs** (AWS VPC CNI, Azure CNI in some modes, GCP's native CNI) take a third path: they assign pods real IP addresses directly from the cloud VPC's address space, making pods first-class citizens of the VPC's own routing and security-group model, at the cost of consuming VPC IP address space per pod — a real capacity-planning constraint on larger clusters.

## Services: where DNAT and conntrack come back

A pod's IP is not stable — pods are recreated, rescheduled, and renumbered constantly. The **Service** abstraction exists to give a stable virtual IP in front of a changing set of pod backends, and under the hood it's implemented with mechanisms any network engineer will recognize:

- **kube-proxy in iptables mode** programs DNAT rules that rewrite a Service's ClusterIP to a randomly selected backend pod IP, using the kernel's connection tracking (conntrack) table to keep subsequent packets in a flow mapped to the same backend. At scale, this is a well-known iptables performance cliff — rule evaluation is roughly linear with Service count, which is a large part of why it's being displaced.
- **kube-proxy in IPVS mode** uses the kernel's IP Virtual Server load balancer instead of linear iptables chains, giving O(1) backend lookup and real load-balancing algorithms (round robin, least connection) instead of iptables' pseudo-random rule matching.
- **eBPF-based service handling** (Cilium's kube-proxy replacement is the most mature example) does the same DNAT and load-balancing job with eBPF programs attached at the socket or XDP layer, skipping the iptables/conntrack path entirely for a meaningful latency and CPU improvement at scale — the same eBPF mechanism covered in this site's [observability deep-dive](/blog/ebpf-network-observability/) turns up here as a load balancer, not just a monitoring tool.

## Network policy: the part that's actually new

Traditional network segmentation uses VLANs, subnets, and ACLs tied to IP addresses and physical or virtual ports. In a Kubernetes cluster, pods are ephemeral and IPs are reassigned constantly, so **NetworkPolicy** objects express rules against pod labels and namespaces instead of static addresses — "allow traffic from pods labeled `role=frontend` in namespace `prod` to pods labeled `role=backend`." The CNI plugin is responsible for enforcing these, typically by programming iptables, nftables, or eBPF rules dynamically as pods are created, destroyed, and relabeled. This is the genuinely new conceptual piece for a network engineer coming from traditional segmentation: the enforcement point is identity-based and reprogrammed continuously, not a static rule tied to a subnet boundary.

## Where this actually bites in production

- **MTU mismatches across overlay boundaries.** An overlay's encapsulation overhead eats into the usable MTU, and if the underlying network's MTU isn't raised to account for it (or the CNI isn't configured to account for the underlying network's real MTU), the result is silent packet fragmentation or drops that look exactly like an application bug.
- **DNS inside the cluster is its own failure domain.** CoreDNS runs as pods, is subject to the same scheduling and networking as any other workload, and a CoreDNS outage or misconfiguration presents as "the application can't reach anything" even when the underlying pod network is healthy.
- **Cross-node latency differs by CNI mode in ways that matter for latency-sensitive workloads.** Overlay encapsulation/decapsulation adds real, measurable per-packet latency compared to native routing or VPC-native IP assignment — usually irrelevant, occasionally the actual root cause of a tail-latency complaint.
- **Exposed Services and Ingress are where the cluster's network boundary is, and traditional perimeter thinking doesn't map directly.** A `LoadBalancer`-type Service or Ingress controller is effectively the demarcation point between traditional network security practice and the cluster's internal model — everything behind it is label-based policy, not IP-based ACLs, and treating it as just another subnet to firewall misses most of what's actually controlling access.

## The bottom line

A CNI plugin isn't a new networking paradigm — it's a translation layer that takes the same primitives network engineers already know (routing, overlays, NAT, connection tracking, BGP) and wires them up automatically behind an interface built for application developers who shouldn't have to think about any of it. The skills transfer directly; what's missing for most network engineers walking into a Kubernetes environment for the first time isn't new theory, it's a map from `kubectl get pods -o wide` and a NetworkPolicy manifest back to the routing table, iptables rules, or eBPF programs actually doing the work — and once that map exists, debugging a cluster network problem is just debugging a network problem with an unfamiliar command-line tool in front of it.

Sources:
- [Kubernetes documentation — Cluster Networking](https://kubernetes.io/docs/concepts/cluster-administration/networking/)
- [Container Network Interface (CNI) Specification](https://github.com/containernetworking/cni/blob/main/SPEC.md)
- [Cilium documentation — eBPF-based kube-proxy replacement](https://docs.cilium.io/en/stable/network/kubernetes/kubeproxy-free/)
