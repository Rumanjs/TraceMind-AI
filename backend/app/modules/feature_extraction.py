from __future__ import annotations

import math
import re
from collections import Counter
from urllib.parse import parse_qs

from .url_utils import (
    count_special_chars,
    count_suspicious_keywords,
    detect_mfa_indicators,
    is_ip_address,
    is_suspicious_tld,
    list_suspicious_keywords,
    parse_input,
    path_depth,
    split_domain,
    URL_CANDIDATE_RE,
    verify_domain,
)

EMAIL_RE = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)
IPV4_RE = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")
ENCODED_CHAR_RE = re.compile(r"%[0-9A-Fa-f]{2}")
BASE64_TOKEN_RE = re.compile(r"\b[A-Za-z0-9+/]{24,}={0,2}\b")
HEX_TOKEN_RE = re.compile(r"\b(?:[A-Fa-f0-9]{2}){8,}\b")
INVISIBLE_CHAR_RE = re.compile(r"[\u200b-\u200f\ufeff]")
WORD_RE = re.compile(r"[A-Za-z][A-Za-z0-9'-]{2,}")
HEADER_RE = re.compile(r"^([A-Za-z][A-Za-z-]{1,40}):\s*(.+)$")
BRAND_TERMS = ("microsoft", "google", "apple", "paypal", "amazon", "docusign", "chase", "office", "onedrive")
URGENCY_TERMS = ("urgent", "immediately", "limited", "expire", "suspend", "final", "warning", "action")
STOPWORDS = {
    "and",
    "are",
    "but",
    "for",
    "from",
    "have",
    "not",
    "that",
    "the",
    "this",
    "with",
    "you",
    "your",
}


def _extract_urls(raw_value: str) -> list[str]:
    seen: set[str] = set()
    urls: list[str] = []
    for match in URL_CANDIDATE_RE.finditer(raw_value):
        candidate = match.group(0).rstrip(".,;)")
        if candidate not in seen:
            seen.add(candidate)
            urls.append(candidate)
    return urls


def _valid_ipv4(value: str) -> bool:
    parts = value.split(".")
    return len(parts) == 4 and all(part.isdigit() and 0 <= int(part) <= 255 for part in parts)


def _extract_ip_addresses(raw_value: str) -> list[str]:
    return sorted({match.group(0) for match in IPV4_RE.finditer(raw_value) if _valid_ipv4(match.group(0))})


def _extract_email_headers(raw_value: str) -> dict:
    headers: dict[str, str] = {}
    for line in raw_value.splitlines()[:60]:
        if not line.strip():
            break
        match = HEADER_RE.match(line)
        if match:
            key = match.group(1).lower()
            if key in {"from", "to", "cc", "bcc", "reply-to", "return-path", "subject", "date", "message-id"}:
                headers[key] = match.group(2).strip()[:240]
    return headers


def _entropy(value: str) -> float:
    if not value:
        return 0.0
    counts = Counter(value)
    total = len(value)
    entropy = -sum((count / total) * math.log2(count / total) for count in counts.values())
    return round(entropy, 3)


def _writing_style(raw_value: str) -> dict:
    words = WORD_RE.findall(raw_value)
    word_count = len(words)
    uppercase_letters = sum(1 for char in raw_value if char.isupper())
    letters = sum(1 for char in raw_value if char.isalpha())
    punctuation = sum(1 for char in raw_value if char in "!?.,;:")
    urgency_hits = [term for term in URGENCY_TERMS if term in raw_value.lower()]

    return {
        "word_count": word_count,
        "average_word_length": round(sum(len(word) for word in words) / word_count, 2) if word_count else 0,
        "uppercase_ratio": round(uppercase_letters / letters, 3) if letters else 0,
        "punctuation_ratio": round(punctuation / max(len(raw_value), 1), 3),
        "exclamation_count": raw_value.count("!"),
        "question_count": raw_value.count("?"),
        "urgency_terms": urgency_hits,
    }


def _keyword_profile(raw_value: str) -> dict:
    suspicious = list_suspicious_keywords(raw_value)
    words = [word.lower() for word in WORD_RE.findall(raw_value)]
    repeated_terms = {
        word: count
        for word, count in Counter(words).most_common(8)
        if count > 1 and word not in STOPWORDS
    }
    return {
        "suspicious": suspicious,
        "repeated_terms": repeated_terms,
        "brand_terms": [brand for brand in BRAND_TERMS if brand in raw_value.lower()],
    }


def _url_structure(parsed, domain: str, subdomain: str) -> dict:
    query_params = parse_qs(parsed.query, keep_blank_values=True)
    path_segments = [segment for segment in parsed.path.split("/") if segment]
    extension = ""
    if path_segments and "." in path_segments[-1]:
        extension = path_segments[-1].rsplit(".", 1)[-1].lower()[:12]

    return {
        "scheme": parsed.scheme or "",
        "hostname": parsed.hostname or "",
        "registered_domain": domain,
        "subdomain": subdomain,
        "port": parsed.port,
        "path": parsed.path or "",
        "path_segments": path_segments,
        "query_keys": sorted(query_params.keys()),
        "query_param_count": len(query_params),
        "extension": extension,
        "contains_at_symbol": "@" in (parsed.netloc or ""),
        "contains_punycode": "xn--" in (parsed.hostname or ""),
    }


def _hidden_patterns(raw_value: str, hostname: str) -> dict:
    encoded_chars = ENCODED_CHAR_RE.findall(raw_value)
    base64_tokens = BASE64_TOKEN_RE.findall(raw_value)
    hex_tokens = HEX_TOKEN_RE.findall(raw_value)
    invisible_chars = INVISIBLE_CHAR_RE.findall(raw_value)
    brand_terms = [brand for brand in BRAND_TERMS if brand in raw_value.lower()]
    deceptive_brand_terms = [
        brand
        for brand in brand_terms
        if hostname and brand not in hostname.lower() and hostname not in {"message-content", "unknown-host"}
    ]

    return {
        "encoded_char_count": len(encoded_chars),
        "base64_like_tokens": base64_tokens[:4],
        "hex_like_tokens": hex_tokens[:4],
        "invisible_char_count": len(invisible_chars),
        "suspicious_tld": is_suspicious_tld(hostname),
        "punycode_detected": "xn--" in hostname,
        "deceptive_brand_terms": deceptive_brand_terms,
        "content_entropy": _entropy(raw_value),
    }


def extract_features(raw_url: str, declared_input_type: str | None = None) -> dict:
    parsed = parse_input(raw_url)
    domain, subdomain, subdomain_depth = split_domain(parsed.hostname)
    urls = _extract_urls(parsed.raw)
    ip_addresses = _extract_ip_addresses(parsed.raw)
    keyword_profile = _keyword_profile(parsed.raw)
    email_addresses = sorted(set(EMAIL_RE.findall(parsed.raw)))
    domain_verification = verify_domain((parsed.hostname or "").lower())
    url_structure = _url_structure(parsed.parsed_url, domain, subdomain)
    hidden_patterns = _hidden_patterns(parsed.raw, parsed.hostname)
    writing_style = _writing_style(parsed.raw)

    return {
        "domain": domain,
        "subdomain": subdomain,
        "hostname": parsed.hostname,
        "scheme": parsed.scheme,
        "path_length": len(parsed.path),
        "path_depth": path_depth(parsed.path),
        "keyword_count": count_suspicious_keywords(parsed.raw),
        "keyword_details": keyword_profile["suspicious"],
        "keywords": keyword_profile,
        "mfa": detect_mfa_indicators(parsed.raw),
        "domain_verification": domain_verification,
        "special_char_count": count_special_chars(parsed.raw),
        "uses_https": parsed.scheme == "https",
        "uses_ip": is_ip_address(parsed.hostname),
        "subdomain_depth": subdomain_depth,
        "url_length": len(parsed.raw),
        "input_type": declared_input_type or ("message" if parsed.is_message else "url"),
        "normalized_target": parsed.candidate,
        "urls": urls,
        "url_count": len(urls),
        "ip_addresses": ip_addresses,
        "email_addresses": email_addresses,
        "email_headers": _extract_email_headers(parsed.raw),
        "url_structure": url_structure,
        "hidden_patterns": hidden_patterns,
        "metadata": {
            "content_length": len(parsed.raw),
            "line_count": len(parsed.raw.splitlines()) or 1,
            "word_count": writing_style["word_count"],
            "has_html": bool(re.search(r"<(?:html|body|a|form|script)\b", parsed.raw, re.IGNORECASE)),
            "has_script": bool(re.search(r"<script\b|javascript:", parsed.raw, re.IGNORECASE)),
        },
        "writing_style": writing_style,
        "domain_behavior": {
            "dns_resolves": domain_verification.get("dns_resolves", False),
            "resolved_ips": domain_verification.get("resolved_ips", []),
            "direct_ip_hosting": is_ip_address(parsed.hostname),
            "suspicious_tld": hidden_patterns["suspicious_tld"],
            "subdomain_depth": subdomain_depth,
            "no_https": parsed.scheme != "https",
        },
    }
