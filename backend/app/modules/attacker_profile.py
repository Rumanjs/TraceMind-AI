from __future__ import annotations

from collections import Counter


def _trace_id(cluster_id: str) -> str:
    numeric = "".join(char for char in cluster_id if char.isdigit()) or "0"
    return f"TMID-{int(numeric):04d}"


def _risk_category(threat_score: float, confidence: float, cluster_size: int, evolution_status: str) -> str:
    composite = threat_score * 0.62 + confidence * 0.18 + min(cluster_size / 8, 1) * 0.12
    if evolution_status in {"morphing", "escalating"}:
        composite += 0.12

    if composite >= 0.82:
        return "Critical"
    if composite >= 0.62:
        return "High"
    if composite >= 0.34:
        return "Medium"
    return "Low"


def build_attacker_profile(
    cluster_result: dict,
    detection: dict,
    features: dict,
    similarity: dict,
    stored_attacks: list[dict],
    evolution: dict,
) -> dict:
    cluster_id = cluster_result["cluster_id"]
    cluster_attacks = [attack for attack in stored_attacks if attack.get("cluster_id") == cluster_id]
    all_features = [attack.get("features") or {} for attack in cluster_attacks] + [features]

    domains = [item.get("domain") for item in all_features if item.get("domain")]
    ips = [ip for item in all_features for ip in item.get("ip_addresses", [])]
    keywords = [
        keyword
        for item in all_features
        for keyword in (item.get("keyword_details") or {}).keys()
    ]

    confidence = round(
        min(
            0.98,
            0.42
            + detection.get("confidence", 0.5) * 0.28
            + min(cluster_result.get("cluster_size", 1), 6) * 0.04
            + similarity.get("similarity_score", 0) * 0.12,
        ),
        3,
    )
    risk_category = _risk_category(
        detection.get("threat_score", 0),
        confidence,
        cluster_result.get("cluster_size", 1),
        evolution.get("evolution_status", "stable"),
    )

    return {
        "trace_mind_id": _trace_id(cluster_id),
        "cluster_id": cluster_id,
        "attacker_confidence_score": confidence,
        "attacker_confidence_percentage": round(confidence * 100, 1),
        "risk_category": risk_category,
        "observation_count": cluster_result.get("cluster_size", 1),
        "primary_domain": Counter(domains).most_common(1)[0][0] if domains else "unknown-host",
        "related_domains": [domain for domain, _ in Counter(domains).most_common(6)],
        "shared_ips": [ip for ip, _ in Counter(ips).most_common(6)],
        "dominant_keywords": [keyword for keyword, _ in Counter(keywords).most_common(8)],
        "behavior_state": evolution.get("evolution_status", "stable"),
        "match_basis": similarity.get("matched_traits", []),
    }
