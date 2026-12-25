from typing import Dict, List, Any
from .telemetry_db import telemetry_db

class DefenseGraphService:
    """
    Palantir-style Property Graph Service.
    Models the relationships between:
    ThreatActor -> CyberIncident -> TargetAsset -> CognitiveCampaign -> SocialCluster
    """

    def get_ontology_graph(self) -> Dict[str, Any]:
        recent_cyber = telemetry_db.get_recent_cyber_alerts(limit=15)
        recent_cognitive = telemetry_db.get_recent_cognitive_posts(limit=10)
        correlations = telemetry_db.find_potential_hybrid_correlations(time_window_minutes=30)

        nodes = []
        edges = []
        node_ids = set()

        def add_node(node_id: str, label: str, node_type: str, metadata: Dict[str, Any] = None):
            if node_id not in node_ids:
                node_ids.add(node_id)
                nodes.append({
                    "id": node_id,
                    "label": label,
                    "type": node_type,
                    "metadata": metadata or {}
                })

        def add_edge(edge_id: str, source: str, target: str, relationship: str, score: float = 1.0):
            edges.append({
                "id": edge_id,
                "source": source,
                "target": target,
                "relationship": relationship,
                "score": score
            })

        # 1. Threat Actor Node
        actor_id = "ACTOR-STORM-0492"
        add_node(
            actor_id,
            "APT-STORM-0492 (Proxy Red)",
            "ThreatActor",
            {"origin": "State-Sponsored / Foreign Proxy", "threat_level": "CRITICAL"}
        )

        # 2. Add Cyber Alerts & Target Assets
        for c in recent_cyber[:6]:
            cid = c["event_id"]
            add_node(cid, f"{c['attack_type']}\n({c['source_ip']})", "CyberEvent", {
                "severity": c["severity"],
                "signature": c["signature"],
                "source_ip": c["source_ip"]
            })
            # Threat Actor launches CyberEvent
            add_edge(f"e-act-{cid}", actor_id, cid, "LAUNCHES", 0.9)

            # Target Asset
            sector = c["target_sector"]
            asset_id = f"ASSET-{sector.replace('/', '_').replace(' ', '_').upper()}"
            add_node(asset_id, sector, "TargetAsset", {
                "sector": sector,
                "masked_asset": c.get("target_asset_masked", "[ASSET_GW]")
            })
            # CyberEvent targets Asset
            add_edge(f"e-tgt-{cid}", cid, asset_id, "TARGETS", 1.0)

        # 3. Add Cognitive Posts & Social Cluster
        cluster_id = "CLUSTER-BUZZER-DELTA"
        add_node(cluster_id, "Buzzer Cluster Delta (84 Accounts)", "SocialCluster", {
            "platform": "X & Telegram",
            "bot_probability": 0.94,
            "status": "ACTIVE_PROPAGANDA"
        })
        add_edge(f"e-act-{cluster_id}", actor_id, cluster_id, "ORCHESTRATES", 0.92)

        for p in recent_cognitive[:4]:
            pid = p["post_id"]
            short_content = p["content"][:35] + "..." if len(p["content"]) > 35 else p["content"]
            add_node(pid, f"Hoaks:\n{short_content}", "CognitiveCampaign", {
                "platform": p.get("platform", "X"),
                "bot_score": p.get("bot_probability", 0.9)
            })
            # Cluster disseminates Post
            add_edge(f"e-dis-{pid}", cluster_id, pid, "DISSEMINATES", 0.95)

        # 4. Add Cross-Domain Correlation Edges
        for idx, corr in enumerate(correlations[:5]):
            cid = corr["cyber_id"]
            pid = corr["social_id"]
            if cid in node_ids and pid in node_ids:
                add_edge(
                    f"e-hybrid-{idx}",
                    cid,
                    pid,
                    "CORRELATED_HYBRID",
                    0.94
                )

        return {
            "total_nodes": len(nodes),
            "total_edges": len(edges),
            "nodes": nodes,
            "edges": edges,
            "hybrid_correlation_detected": len(correlations) > 0
        }

defense_graph = DefenseGraphService()
