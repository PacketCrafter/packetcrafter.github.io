#!/usr/bin/env python3
"""
topology_to_json.py

Converts a Containerlab topology file (and, optionally, live container state
from `clab inspect -f json`) into the JSON shape the /lab/ page's 3D
visualizer (static/js/lab-topology.js) reads from static/data/lab-topology.json.

Usage:
    python3 scripts/topology_to_json.py <topology.clab.yml> \
        [--state clab-inspect-output.json] \
        [--planned node1,node2] \
        [--out static/data/lab-topology.json]

Examples:
    # Just the static topology (no live state)
    python3 scripts/topology_to_json.py evpn-vxlan-fabric.clab.yml

    # With live up/down state merged in
    clab inspect --topo evpn-vxlan-fabric.clab.yml -f json > /tmp/state.json
    (older containerlab versions may instead want `--name <lab-name>`; run
    `clab inspect --help` on your host if this flag doesn't match your version)
    python3 scripts/topology_to_json.py evpn-vxlan-fabric.clab.yml --state /tmp/state.json

    # Flag a node that exists in the topology but isn't wired up yet
    python3 scripts/topology_to_json.py evpn-vxlan-fabric.clab.yml --planned mcp-agent

No third-party dependencies beyond PyYAML (`pip install pyyaml --break-system-packages`).
"""

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

try:
    import yaml
except ImportError:
    sys.exit(
        "This script needs PyYAML. Install it with:\n"
        "  pip install pyyaml --break-system-packages\n"
        "(or inside a venv: pip install pyyaml)"
    )

# ---------------------------------------------------------------------------
# Tunables — adjust these to fit your own naming conventions and taste.
# ---------------------------------------------------------------------------

# Node-name prefix -> (group, display color, vertical tier, base z-jitter)
# Tier 0 = top of the diagram, higher tiers sit lower. Add your own prefixes
# here (e.g. "border", "spine2", "pe") if your lab uses different naming.
GROUP_RULES = [
    (re.compile(r"^(spine|super)", re.I), "spine", 0),
    (re.compile(r"^(leaf|tor)", re.I), "leaf", 1),
    (re.compile(r"^(border|edge)", re.I), "border", 1),
    (re.compile(r"^(host|server|client|pc)", re.I), "host", 2),
]
DEFAULT_GROUP = ("other", 1)

GROUP_COLORS = {
    "spine": "#22d3ee",   # cyan
    "leaf": "#2dd4bf",    # teal
    "border": "#818cf8",  # indigo
    "host": "#8b9bb0",    # slate
    "other": "#8b9bb0",
}

KIND_LABELS = {
    "nokia_srlinux": "Nokia SR Linux",
    "srl": "Nokia SR Linux",
    "ceos": "Arista cEOS",
    "crpd": "Juniper cRPD",
    "vr-vmx": "Juniper vMX",
    "linux": "Linux host",
    "bridge": "Bridge",
}


def classify(name: str):
    for pattern, group, tier in GROUP_RULES:
        if pattern.match(name):
            return group, tier
    return DEFAULT_GROUP


def friendly_kind(kind: str) -> str:
    return KIND_LABELS.get((kind or "").lower(), kind or "device")


def strip_clab_prefix(container_name: str, lab_name: str) -> str:
    """clab prefixes container names as clab-<lab_name>-<node_name>."""
    prefix = f"clab-{lab_name}-"
    if container_name.startswith(prefix):
        return container_name[len(prefix):]
    return container_name


def load_state(state_path: Path, lab_name: str):
    """Returns {node_id: 'up'|'down'} from a `clab inspect -f json` dump.

    This shape has shifted across containerlab versions — seen in the wild:
      - {"containers": [ {...}, {...} ]}
      - {"<lab-name>": [ {...}, {...} ]}           (keyed by the lab's own name)
      - [ {...}, {...} ]                            (a bare list)
    This handles all three, and ignores anything it doesn't recognize rather
    than crashing, so a future format tweak degrades to "no live state"
    instead of blowing up the whole conversion.
    """
    data = json.loads(state_path.read_text())

    containers = []
    if isinstance(data, list):
        containers = data
    elif isinstance(data, dict):
        if isinstance(data.get("containers"), list):
            containers = data["containers"]
        elif isinstance(data.get(lab_name), list):
            containers = data[lab_name]
        else:
            # Fallback: lab name in the JSON didn't match what we parsed from
            # the topology file's `name:` field — just grab the first list of
            # dicts we find anywhere in the top-level values.
            for v in data.values():
                if isinstance(v, list) and v and isinstance(v[0], dict):
                    containers = v
                    break

    state = {}
    for c in containers:
        if not isinstance(c, dict):
            continue
        name = c.get("name") or c.get("Names") or c.get("container_name") or ""
        if not name:
            continue
        node_id = strip_clab_prefix(name, lab_name)
        raw_state = str(c.get("state") or c.get("State") or "").lower()
        state[node_id] = "up" if "running" in raw_state or raw_state == "up" else "down"
    return state


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("topology", type=Path, help="Containerlab .clab.yml topology file")
    ap.add_argument("--state", type=Path, default=None, help="Optional `clab inspect -f json` output to merge live up/down state")
    ap.add_argument("--planned", default="", help="Comma-separated node names that exist in the topology but aren't live yet")
    ap.add_argument("--out", type=Path, default=Path("static/data/lab-topology.json"), help="Output JSON path")
    args = ap.parse_args()

    topo = yaml.safe_load(args.topology.read_text())
    lab_name = topo.get("name", args.topology.stem)
    nodes_def = (topo.get("topology") or {}).get("nodes") or {}
    links_def = (topo.get("topology") or {}).get("links") or []

    planned_set = {n.strip() for n in args.planned.split(",") if n.strip()}
    live_state = load_state(args.state, lab_name) if args.state else {}

    # --- lay out nodes in tiers, spreading each tier's nodes along X with
    #     a little alternating Z-jitter so the fabric reads as 3D rather
    #     than a flat grid ---
    tiers = {}
    for name in nodes_def:
        group, tier = classify(name)
        tiers.setdefault(tier, []).append((name, group))

    nodes_out = []
    node_lookup = {}
    tier_y = {0: 2.3, 1: 0.0, 2: -2.3}
    for tier, members in sorted(tiers.items()):
        count = len(members)
        span = max(count - 1, 1) * 2.2
        start_x = -span / 2
        for i, (name, group) in enumerate(members):
            ndef = nodes_def[name] or {}
            kind = ndef.get("kind", "")
            x = start_x + i * 2.2 if count > 1 else 0.0
            y = tier_y.get(tier, -4.5 - (tier - 3) * 2.3)
            z = 0.5 if i % 2 == 0 else -0.5

            status = "planned" if name in planned_set else live_state.get(name, "up")

            node = {
                "id": name,
                "label": name,
                "group": group,
                "kind": kind,
                "role": f"{group.capitalize()} — {friendly_kind(kind)}",
                "meta": ", ".join(
                    f"{k}: {v}" for k, v in ndef.get("labels", {}).items()
                ) or friendly_kind(kind),
                "status": status,
                "color": GROUP_COLORS.get(group, GROUP_COLORS["other"]),
                "pos": [round(x, 2), round(y, 2), z],
            }
            nodes_out.append(node)
            node_lookup[name] = node

    # --- edges ---
    edges_out = []
    for link in links_def:
        endpoints = link.get("endpoints", [])
        if len(endpoints) != 2:
            continue
        a = endpoints[0].split(":")[0]
        b = endpoints[1].split(":")[0]
        if a not in node_lookup or b not in node_lookup:
            continue
        status = "planned" if (a in planned_set or b in planned_set) else "active"
        edges_out.append({"from": a, "to": b, "status": status})

    out = {
        "lab": {
            "name": lab_name,
            "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        },
        "nodes": nodes_out,
        "edges": edges_out,
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, indent=2) + "\n")
    print(f"Wrote {len(nodes_out)} nodes and {len(edges_out)} edges to {args.out}")


if __name__ == "__main__":
    main()
