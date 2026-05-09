from __future__ import annotations

from .similarity import cosine_similarity


def _add_node(nodes: dict[str, dict], node_id: str, node_type: str, label: str) -> None:
    nodes[node_id] = {"id": node_id, "type": node_type, "label": label}


def _add_edge(edges: list[dict], source: str, target: str, relation: str) -> None:
    edge = {"source": source, "target": target, "relation": relation}
    if edge not in edges:
        edges.append(edge)


def _domain_node_id(domain: str) -> str:
    return f"domain:{domain}"


def _ip_node_id(ip: str) -> str:
    return f"ip:{ip}"


def _cluster_node_id(cluster_id: str) -> str:
    return f"attacker:{cluster_id}"


def _fingerprint_node_id(signature_id: str) -> str:
    return f"fingerprint:{signature_id}"


def _keyword_node_id(keyword: str) -> str:
    return f"keyword:{keyword}"


def graph_mapper(
    features: dict,
    cluster_result: dict,
    stored_attacks: list[dict],
    similarity_result: dict,
    current_fingerprint: list[float],
    attacker_profile: dict | None = None,
    behavioral_signature: dict | None = None,
) -> dict:
    nodes: dict[str, dict] = {}
    edges: list[dict] = []
    cluster_id = cluster_result["cluster_id"]
    cluster_node = _cluster_node_id(cluster_id)

    attacker_label = (attacker_profile or {}).get("trace_mind_id") or cluster_id
    _add_node(nodes, cluster_node, "attacker", attacker_label)
    _link_feature_set(nodes, edges, features, cluster_node)

    if behavioral_signature:
        fingerprint_node = _fingerprint_node_id(behavioral_signature["signature_id"])
        _add_node(nodes, fingerprint_node, "fingerprint", behavioral_signature["signature_id"])
        _add_edge(edges, fingerprint_node, cluster_node, "fingerprints")

    related_attacks = [
        attack for attack in stored_attacks if attack.get("cluster_id") == cluster_id
    ][-8:]
    for attack in related_attacks:
        _link_feature_set(nodes, edges, attack.get("features", {}), cluster_node)

    nearest_cluster_id = similarity_result.get("nearest_cluster_id")
    nearest_attack_id = similarity_result.get("nearest_attack_id")
    similarity_score = similarity_result.get("similarity_score", 0.0)

    if (
        nearest_cluster_id
        and nearest_cluster_id != cluster_id
        and nearest_attack_id
        and 0.65 <= similarity_score < similarity_result.get("threshold", 0.85)
    ):
        nearest_cluster_node = _cluster_node_id(nearest_cluster_id)
        _add_node(nodes, nearest_cluster_node, "attacker", nearest_cluster_id)
        _add_edge(edges, cluster_node, nearest_cluster_node, "evolved_from")

    for match in similarity_result.get("top_matches", []):
        matched_cluster_id = match.get("cluster_id")
        if not matched_cluster_id or matched_cluster_id == cluster_id:
            continue
        matched_node = _cluster_node_id(matched_cluster_id)
        _add_node(nodes, matched_node, "attacker", match.get("trace_mind_id") or matched_cluster_id)
        _add_edge(edges, cluster_node, matched_node, "similar_fingerprint")

    for attack in stored_attacks[-12:]:
        other_cluster = attack.get("cluster_id")
        if other_cluster == cluster_id:
            continue
        other_fingerprint = attack.get("fingerprint") or []
        if 0.65 <= cosine_similarity(current_fingerprint, other_fingerprint) < 0.85:
            other_cluster_node = _cluster_node_id(other_cluster)
            _add_node(nodes, other_cluster_node, "attacker", other_cluster)
            _add_edge(edges, cluster_node, other_cluster_node, "evolved_from")

    return {"nodes": list(nodes.values()), "edges": edges}


def _link_feature_set(nodes: dict[str, dict], edges: list[dict], features: dict, cluster_node: str) -> None:
    domain = features.get("domain") or "unknown-host"

    if features.get("uses_ip"):
        domain_node = _domain_node_id("direct-ip-host")
        ip_node = _ip_node_id(domain)
        _add_node(nodes, domain_node, "domain", "direct-ip-host")
        _add_node(nodes, ip_node, "ip", domain)
        _add_edge(edges, domain_node, ip_node, "resolves_to")
        _add_edge(edges, domain_node, cluster_node, "belongs_to")
        _add_edge(edges, ip_node, cluster_node, "belongs_to")
    else:
        domain_node = _domain_node_id(domain)
        _add_node(nodes, domain_node, "domain", domain)
        _add_edge(edges, domain_node, cluster_node, "uses_domain")

    ip_candidates = set(features.get("ip_addresses") or [])
    ip_candidates.update((features.get("domain_verification") or {}).get("resolved_ips") or [])
    for ip_address in sorted(ip_candidates)[:5]:
        ip_node = _ip_node_id(ip_address)
        _add_node(nodes, ip_node, "ip", ip_address)
        _add_edge(edges, domain_node, ip_node, "resolves_to")
        _add_edge(edges, ip_node, cluster_node, "shared_ip")

    for keyword in sorted((features.get("keyword_details") or {}).keys())[:5]:
        keyword_node = _keyword_node_id(keyword)
        _add_node(nodes, keyword_node, "keyword", keyword)
        _add_edge(edges, keyword_node, cluster_node, "uses_keyword")
