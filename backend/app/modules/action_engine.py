from __future__ import annotations


def action_engine(
    threat_score: float,
    cluster_result: dict,
    evolution_result: dict,
    attacker_profile: dict | None = None,
) -> dict:
    cluster_size = cluster_result.get("cluster_size", 1)
    is_new_cluster = cluster_result.get("is_new_cluster", True)
    evolution_status = evolution_result.get("evolution_status", "stable")
    risk_category = (attacker_profile or {}).get("risk_category", "Low")

    recommendations = [
        "Preserve the submitted artifact and extracted indicators for case correlation.",
        "Search mail, proxy, DNS, and endpoint logs for the related domains, URLs, and IPs.",
    ]

    if risk_category == "Critical" or threat_score >= 0.70:
        recommendations.extend(
            [
                "Block the URL, domain, and resolved infrastructure at secure web gateway and DNS layers.",
                "Quarantine matching messages and trigger credential reset review for exposed users.",
                "Open a high-priority incident and attach the TraceMind attacker profile.",
            ]
        )
        return {
            "action": "BLOCK",
            "priority": "P1",
            "reason": "Critical risk or high-confidence phishing behavior requires immediate containment.",
            "recommendations": recommendations,
        }

    if evolution_status in {"morphing", "escalating"} and cluster_size > 1:
        recommendations.extend(
            [
                "Alert the security operations queue with the evolution summary.",
                "Compare the latest payload against prior cluster observations before closing the case.",
            ]
        )
        return {
            "action": "ALERT",
            "priority": "P2",
            "reason": (
                f"Cluster {cluster_result['cluster_id']} is {evolution_status}; "
                "analyst review is needed before the campaign changes again."
            ),
            "recommendations": recommendations,
        }

    if threat_score >= 0.5 or cluster_size > 2 or risk_category == "Medium":
        recommendations.extend(
            [
                "Flag the artifact for review and increase monitoring on matching sender and domain patterns.",
                "Warn affected users if the content reached inboxes or collaboration channels.",
            ]
        )
        return {
            "action": "FLAG",
            "priority": "P3",
            "reason": "Input is suspicious or belongs to a repeated attacker cluster.",
            "recommendations": recommendations,
        }

    if threat_score < 0.5 and is_new_cluster:
        recommendations.append("Monitor for recurrence before adding hard blocks.")
        return {
            "action": "MONITOR",
            "priority": "P4",
            "reason": "Low current threat score, but the pattern is new and should be watched.",
            "recommendations": recommendations,
        }

    recommendations.append("Keep the observation in history for future pattern matching.")
    return {
        "action": "MONITOR",
        "priority": "P4",
        "reason": "No immediate blocking criteria were met.",
        "recommendations": recommendations,
    }
