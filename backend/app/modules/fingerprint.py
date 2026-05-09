from __future__ import annotations

import hashlib


FINGERPRINT_DIMENSIONS = [
    "url_length",
    "keyword_intensity",
    "special_character_pressure",
    "https_usage",
    "ip_hosting",
    "path_depth",
    "subdomain_depth",
    "urgency_language",
    "uppercase_pressure",
    "encoding_pressure",
    "dns_anomaly",
    "brand_mismatch",
]


def _clamp(value: float) -> float:
    return round(max(0.0, min(1.0, value)), 3)


def generate_fingerprint(features: dict) -> list[float]:
    # 1. url_length_norm: long URLs often hide redirects, payloads, or deceptive paths.
    url_length_norm = _clamp(features["url_length"] / 120)

    # 2. keyword_intensity: phishing language density from suspicious keyword matches.
    keyword_intensity = _clamp(features["keyword_count"] / 5)

    # 3. special_char_norm: obfuscation pressure from symbols such as @, -, %, and =.
    special_char_norm = _clamp(features["special_char_count"] / 20)

    # 4. https_flag: transport posture, where HTTPS maps to 1.0 and plaintext maps to 0.0.
    https_flag = 1.0 if features["uses_https"] else 0.0

    # 5. ip_flag: direct IP hosting behavior, a high-signal phishing indicator.
    ip_flag = 1.0 if features["uses_ip"] else 0.0

    # 6. path_depth_norm: route nesting depth, normalized for complex login/verify flows.
    path_depth_norm = _clamp(features.get("path_depth", 0) / 8)

    # 7. subdomain_depth_norm: stacked subdomain behavior, normalized to the 0-1 range.
    subdomain_depth_norm = _clamp(features["subdomain_depth"] / 5)

    writing_style = features.get("writing_style") or {}
    hidden_patterns = features.get("hidden_patterns") or {}
    domain_verification = features.get("domain_verification") or {}

    # 8. urgency_norm: social-engineering pressure in message style.
    urgency_norm = _clamp(len(writing_style.get("urgency_terms", [])) / 4)

    # 9. uppercase_norm: abnormal capitalization pressure in attacker copy.
    uppercase_norm = _clamp(writing_style.get("uppercase_ratio", 0) * 2.5)

    # 10. encoding_norm: URL/content hiding through percent encoding or opaque tokens.
    encoding_norm = _clamp(
        hidden_patterns.get("encoded_char_count", 0) / 10
        + (0.18 if hidden_patterns.get("base64_like_tokens") else 0)
        + (0.18 if hidden_patterns.get("hex_like_tokens") else 0)
    )

    # 11. dns_anomaly: unresolved domains and suspicious TLD behavior.
    dns_anomaly = 0.0
    if domain_verification and not domain_verification.get("dns_resolves"):
        dns_anomaly += 0.55
    if hidden_patterns.get("suspicious_tld"):
        dns_anomaly += 0.35

    # 12. brand_mismatch: brand language disconnected from the observed domain.
    brand_mismatch = _clamp(len(hidden_patterns.get("deceptive_brand_terms", [])) / 3)

    return [
        url_length_norm,
        keyword_intensity,
        special_char_norm,
        https_flag,
        ip_flag,
        path_depth_norm,
        subdomain_depth_norm,
        urgency_norm,
        uppercase_norm,
        encoding_norm,
        _clamp(dns_anomaly),
        brand_mismatch,
    ]


def generate_behavioral_signature(features: dict, fingerprint: list[float]) -> dict:
    rounded_vector = [f"{value:.3f}" for value in fingerprint]
    seed_parts = [
        features.get("domain", ""),
        ",".join(sorted(features.get("ip_addresses", []))),
        ",".join(sorted((features.get("keyword_details") or {}).keys())),
        "|".join(rounded_vector),
    ]
    signature_id = hashlib.sha256("::".join(seed_parts).encode("utf-8")).hexdigest()[:16]

    return {
        "signature_id": f"BF-{signature_id.upper()}",
        "dimensions": [
            {"name": name, "value": fingerprint[index]}
            for index, name in enumerate(FINGERPRINT_DIMENSIONS[: len(fingerprint)])
        ],
        "writing_style": features.get("writing_style", {}),
        "url_pattern": {
            "scheme": features.get("scheme"),
            "path_depth": features.get("path_depth"),
            "subdomain_depth": features.get("subdomain_depth"),
            "query_keys": (features.get("url_structure") or {}).get("query_keys", []),
        },
        "repeated_keywords": (features.get("keywords") or {}).get("repeated_terms", {}),
        "ip_similarity_keys": sorted(features.get("ip_addresses", [])),
        "domain_behavior": features.get("domain_behavior", {}),
    }
