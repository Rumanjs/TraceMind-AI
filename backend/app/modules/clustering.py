from __future__ import annotations


def _next_cluster_id(stored_attacks: list[dict]) -> str:
    max_id = 0
    for attack in stored_attacks:
        cluster_id = str(attack.get("cluster_id", ""))
        if cluster_id.startswith("TM-"):
            try:
                max_id = max(max_id, int(cluster_id.split("-", 1)[1]))
            except (IndexError, ValueError):
                continue
    return f"TM-{max_id + 1:02d}"


def clustering_engine(similarity_result: dict, stored_attacks: list[dict]) -> dict:
    if similarity_result.get("is_match") and similarity_result.get("best_match_cluster_id"):
        cluster_id = similarity_result["best_match_cluster_id"]
        is_new_cluster = False
    else:
        cluster_id = _next_cluster_id(stored_attacks)
        is_new_cluster = True

    existing_size = sum(1 for attack in stored_attacks if attack.get("cluster_id") == cluster_id)

    return {
        "cluster_id": cluster_id,
        "is_new_cluster": is_new_cluster,
        "cluster_size": existing_size + 1,
    }

