from __future__ import annotations

from .fingerprint import FINGERPRINT_DIMENSIONS

DIMENSION_NAMES = [name.replace("_", " ") for name in FINGERPRINT_DIMENSIONS]


def evolution_tracker(cluster_id: str, stored_attacks: list[dict], current_attack: dict) -> dict:
    cluster_attacks = [
        attack for attack in stored_attacks if attack.get("cluster_id") == cluster_id
    ]
    timeline_attacks = [*cluster_attacks, current_attack]
    timeline = [
        {
            "timestamp": attack["timestamp"],
            "fingerprint": attack["fingerprint"],
            "url": attack.get("url") or attack.get("content", ""),
            "threat_score": attack.get("threat_score", 0),
            "label": attack.get("label", "unknown"),
            "domain": (attack.get("features") or {}).get("domain"),
        }
        for attack in timeline_attacks
    ]
    trend_points = [
        {
            "timestamp": item["timestamp"],
            "threat_score": item["threat_score"],
            "vector_magnitude": round(sum(item["fingerprint"]) / max(len(item["fingerprint"]), 1), 3),
        }
        for item in timeline
    ]

    if len(timeline_attacks) == 1:
        return {
            "cluster_id": cluster_id,
            "evolution_status": "stable",
            "timeline": timeline,
            "trend_points": trend_points,
            "drift_dimensions": [],
            "drift_summary": "First observation in this cluster; no drift detected yet.",
        }

    first = timeline_attacks[0]["fingerprint"]
    latest = timeline_attacks[-1]["fingerprint"]
    deltas = [round(latest_value - first_value, 3) for first_value, latest_value in zip(first, latest)]
    abs_deltas = [abs(delta) for delta in deltas]
    largest_index = abs_deltas.index(max(abs_deltas))
    largest_delta = deltas[largest_index]

    first_score = timeline_attacks[0].get("threat_score", 0.0)
    latest_score = timeline_attacks[-1].get("threat_score", 0.0)

    if max(abs_deltas) < 0.05:
        status = "stable"
    elif latest_score >= first_score + 0.25 or (
        latest_score >= 0.8 and DIMENSION_NAMES[largest_index] in {"keyword intensity", "IP hosting"}
    ):
        status = "escalating"
    elif abs(largest_delta) >= 0.18:
        status = "morphing"
    else:
        status = "stable"

    direction = "increased" if largest_delta >= 0 else "decreased"
    drift_summary = (
        f"{DIMENSION_NAMES[largest_index]} {direction} by {abs(largest_delta):.2f} "
        f"across {len(timeline_attacks)} attacks."
    )
    drift_dimensions = [
        {"name": DIMENSION_NAMES[index], "delta": delta}
        for index, delta in enumerate(deltas)
        if abs(delta) >= 0.05
    ]

    return {
        "cluster_id": cluster_id,
        "evolution_status": status,
        "timeline": timeline,
        "trend_points": trend_points,
        "drift_dimensions": drift_dimensions,
        "score_delta": round(latest_score - first_score, 3),
        "drift_summary": drift_summary,
    }
