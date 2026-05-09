from __future__ import annotations

import math


SIMILARITY_THRESHOLD = 0.85


def cosine_similarity(left: list[float], right: list[float]) -> float:
    if not left or not right:
        return 0.0

    comparable_length = min(len(left), len(right))
    left_slice = left[:comparable_length]
    right_slice = right[:comparable_length]
    dot_product = sum(a * b for a, b in zip(left_slice, right_slice))
    left_norm = math.sqrt(sum(a * a for a in left_slice))
    right_norm = math.sqrt(sum(b * b for b in right_slice))

    if left_norm == 0 or right_norm == 0:
        return 0.0

    dimension_penalty = comparable_length / max(len(left), len(right))
    return (dot_product / (left_norm * right_norm)) * dimension_penalty


def _trait_overlap(current_features: dict, stored_features: dict) -> tuple[float, list[str]]:
    traits: list[str] = []
    score = 0.0

    if current_features.get("domain") and current_features.get("domain") == stored_features.get("domain"):
        traits.append("domain")
        score += 0.08

    current_ips = set(current_features.get("ip_addresses") or [])
    stored_ips = set(stored_features.get("ip_addresses") or [])
    if current_ips and current_ips.intersection(stored_ips):
        traits.append("shared_ip")
        score += 0.08

    current_keywords = set((current_features.get("keyword_details") or {}).keys())
    stored_keywords = set((stored_features.get("keyword_details") or {}).keys())
    if current_keywords and stored_keywords:
        overlap = len(current_keywords.intersection(stored_keywords)) / len(current_keywords.union(stored_keywords))
        if overlap >= 0.25:
            traits.append("keyword_overlap")
            score += min(0.08, overlap * 0.08)

    current_query_keys = set(((current_features.get("url_structure") or {}).get("query_keys")) or [])
    stored_query_keys = set(((stored_features.get("url_structure") or {}).get("query_keys")) or [])
    if current_query_keys and current_query_keys.intersection(stored_query_keys):
        traits.append("query_structure")
        score += 0.04

    return score, traits


def similarity_matcher(
    fingerprint: list[float],
    stored_attacks: list[dict],
    current_features: dict | None = None,
) -> dict:
    best_match_id = None
    best_cluster_id = None
    best_score = 0.0
    best_traits: list[str] = []
    top_matches: list[dict] = []

    for attack in stored_attacks:
        stored_fingerprint = attack.get("fingerprint") or []
        vector_score = cosine_similarity(fingerprint, stored_fingerprint)
        trait_score, traits = _trait_overlap(current_features or {}, attack.get("features") or {})
        score = min(1.0, vector_score + trait_score)
        rounded = round(score, 3)
        if rounded >= 0.55:
            top_matches.append(
                {
                    "attack_id": attack.get("id"),
                    "cluster_id": attack.get("cluster_id"),
                    "trace_mind_id": (attack.get("attacker_profile") or {}).get("trace_mind_id"),
                    "similarity_score": rounded,
                    "similarity_percentage": round(rounded * 100, 1),
                    "matched_traits": traits or ["behavioral_vector"],
                    "label": attack.get("label"),
                    "domain": (attack.get("features") or {}).get("domain"),
                }
            )
        if score > best_score:
            best_score = score
            best_match_id = attack.get("id")
            best_cluster_id = attack.get("cluster_id")
            best_traits = traits or ["behavioral_vector"]

    rounded_score = round(best_score, 3)
    top_matches = sorted(top_matches, key=lambda match: match["similarity_score"], reverse=True)[:5]
    return {
        "best_match_id": best_match_id if rounded_score >= SIMILARITY_THRESHOLD else None,
        "best_match_cluster_id": best_cluster_id if rounded_score >= SIMILARITY_THRESHOLD else None,
        "nearest_attack_id": best_match_id,
        "nearest_cluster_id": best_cluster_id,
        "similarity_score": rounded_score,
        "similarity_percentage": round(rounded_score * 100, 1),
        "threshold": SIMILARITY_THRESHOLD,
        "is_match": rounded_score >= SIMILARITY_THRESHOLD,
        "matched_traits": best_traits,
        "top_matches": top_matches,
    }
