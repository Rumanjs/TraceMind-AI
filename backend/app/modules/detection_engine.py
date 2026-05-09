from __future__ import annotations

from .feature_extraction import extract_features


def _severity_from_score(score: float) -> str:
    if score >= 0.85:
        return "Critical"
    if score >= 0.65:
        return "High"
    if score >= 0.35:
        return "Medium"
    return "Low"


def _confidence_for_label(label: str, score: float, rule_count: int) -> float:
    if label == "phishing":
        return round(min(0.98, max(0.72, score + rule_count * 0.02)), 3)
    if label == "safe":
        return round(min(0.98, max(0.62, 1 - score + 0.02)), 3)
    return round(min(0.9, 0.58 + rule_count * 0.035 + (0.2 - min(abs(score - 0.5), 0.2))), 3)


def detection_engine(raw_url: str, features: dict | None = None) -> dict:
    features = features or extract_features(raw_url)
    triggered_rules: list[str] = []
    score = 0.0

    if features["url_length"] > 120:
        triggered_rules.append("URL length exceeds 120 characters")
        score += 0.20
    elif features["url_length"] > 75:
        triggered_rules.append("URL length exceeds 75 characters")
        score += 0.10

    if features["keyword_count"] > 0:
        triggered_rules.append("Suspicious keyword detected")
        score += min(0.28, 0.06 * features["keyword_count"])

    if features["special_char_count"] >= 8:
        triggered_rules.append("Heavy URL or message obfuscation detected")
        score += 0.14
    elif features["special_char_count"] >= 4:
        triggered_rules.append("Excessive special characters detected")
        score += 0.08

    if features["uses_ip"]:
        triggered_rules.append("IP address used instead of domain")
        score += 0.25

    if features["input_type"] == "url" and not features["uses_https"]:
        triggered_rules.append("HTTPS is not used")
        score += 0.14

    if features["subdomain_depth"] > 3:
        triggered_rules.append("Subdomain depth exceeds 3 levels")
        score += 0.12

    dv = features.get("domain_verification") or {}
    if dv and not dv.get("dns_resolves") and features.get("hostname") not in {"message-content", "unknown-host"}:
        triggered_rules.append("Domain does not resolve via DNS")
        score += 0.16

    mfa = features.get("mfa") or {}
    if mfa.get("mfa_detected"):
        triggered_rules.append("MFA-related keywords present")
        score += 0.05

    hidden = features.get("hidden_patterns") or {}
    if hidden.get("encoded_char_count", 0) >= 3:
        triggered_rules.append("Encoded characters hide URL intent")
        score += 0.08
    if hidden.get("base64_like_tokens"):
        triggered_rules.append("Base64-like token detected")
        score += 0.08
    if hidden.get("suspicious_tld"):
        triggered_rules.append("Suspicious top-level domain detected")
        score += 0.10
    if hidden.get("punycode_detected"):
        triggered_rules.append("Punycode hostname detected")
        score += 0.08
    if hidden.get("deceptive_brand_terms"):
        triggered_rules.append("Brand term appears outside the target domain")
        score += 0.12

    metadata = features.get("metadata") or {}
    if metadata.get("has_script"):
        triggered_rules.append("Script content detected")
        score += 0.10

    style = features.get("writing_style") or {}
    if len(style.get("urgency_terms", [])) >= 2:
        triggered_rules.append("Urgency language detected")
        score += 0.08
    if style.get("uppercase_ratio", 0) > 0.35 and style.get("word_count", 0) >= 6:
        triggered_rules.append("Excessive uppercase pressure detected")
        score += 0.05
    if style.get("exclamation_count", 0) >= 3:
        triggered_rules.append("High-pressure punctuation detected")
        score += 0.04

    headers = features.get("email_headers") or {}
    if headers.get("reply-to") and headers.get("from"):
        reply_domain = headers["reply-to"].split("@")[-1].strip(">")
        from_domain = headers["from"].split("@")[-1].strip(">")
        if reply_domain and from_domain and reply_domain.lower() != from_domain.lower():
            triggered_rules.append("Reply-To domain differs from sender")
            score += 0.12

    if features.get("url_count", 0) > 2:
        triggered_rules.append("Multiple URLs appear in the submitted content")
        score += 0.06

    if (
        features.get("input_type") == "url"
        and features.get("uses_https")
        and dv.get("dns_resolves")
        and features.get("keyword_count", 0) == 0
        and not hidden.get("suspicious_tld")
    ):
        score -= 0.08

    threat_score = round(min(score, 1.0), 3)
    if threat_score >= 0.70:
        label = "phishing"
    elif threat_score >= 0.30:
        label = "suspicious"
    else:
        label = "safe"

    confidence = _confidence_for_label(label, threat_score, len(triggered_rules))
    severity = _severity_from_score(threat_score)

    if triggered_rules:
        explanation = "Flagged because " + ", ".join(rule.lower() for rule in triggered_rules) + "."
    else:
        explanation = "No phishing heuristics fired for this input."

    return {
        "threat_score": threat_score,
        "label": label,
        "confidence": confidence,
        "confidence_percentage": round(confidence * 100, 1),
        "severity": severity,
        "keyword_report": features.get("keyword_details", {}),
        "domain_verification": dv,
        "mfa": mfa,
        "triggered_rules": triggered_rules,
        "explanation": explanation,
        "class_probabilities": {
            "safe": round(max(0.0, 1 - threat_score), 3),
            "suspicious": round(max(0.0, 1 - abs(threat_score - 0.5) * 2), 3),
            "phishing": threat_score,
        },
    }
