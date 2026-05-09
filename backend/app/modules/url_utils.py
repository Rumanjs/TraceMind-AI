from __future__ import annotations

import ipaddress
import re
from dataclasses import dataclass
from urllib.parse import urlparse
import socket


SUSPICIOUS_KEYWORDS = (
    "account",
    "activity",
    "bank",
    "billing",
    "confirm",
    "credential",
    "expired",
    "invoice",
    "limited",
    "login",
    "mfa",
    "otp",
    "password",
    "payment",
    "secure",
    "security",
    "suspend",
    "unlock",
    "unusual",
    "update",
    "urgent",
    "verify",
    "wallet",
)
MFA_KEYWORDS = ("mfa", "2fa", "two-factor", "twofactor", "authenticator", "sms", "otp", "push")
SPECIAL_CHARS = ("@", "-", "%", "=", "&", "?", "_", "~")
SUSPICIOUS_TLDS = {"zip", "mov", "click", "top", "xyz", "icu", "cyou", "shop", "support"}

URL_CANDIDATE_RE = re.compile(
    r"(https?://[^\s<>'\"]+|www\.[^\s<>'\"]+|[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^\s<>'\"]*)",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class ParsedInput:
    raw: str
    candidate: str
    parsed_url: object
    hostname: str
    scheme: str
    path: str
    query: str
    is_message: bool


def extract_url_candidate(raw_value: str) -> tuple[str, bool]:
    raw = raw_value.strip()
    match = URL_CANDIDATE_RE.search(raw)
    if match:
        return match.group(0).rstrip(".,;)"), False
    return raw, True


def parse_input(raw_value: str) -> ParsedInput:
    raw = raw_value.strip()
    candidate, is_message = extract_url_candidate(raw)

    if is_message:
        parsed = urlparse("")
        return ParsedInput(
            raw=raw,
            candidate=candidate,
            parsed_url=parsed,
            hostname="message-content",
            scheme="",
            path=raw,
            query="",
            is_message=True,
        )

    parse_target = candidate
    if not re.match(r"^[a-z][a-z0-9+.-]*://", parse_target, re.IGNORECASE):
        parse_target = f"http://{parse_target}"

    parsed = urlparse(parse_target)
    hostname = (parsed.hostname or "").lower()

    return ParsedInput(
        raw=raw,
        candidate=candidate,
        parsed_url=parsed,
        hostname=hostname or "unknown-host",
        scheme=(parsed.scheme or "").lower(),
        path=parsed.path or "",
        query=parsed.query or "",
        is_message=False,
    )


def is_ip_address(hostname: str) -> bool:
    try:
        ipaddress.ip_address(hostname)
        return True
    except ValueError:
        return False


def split_domain(hostname: str) -> tuple[str, str, int]:
    if not hostname or hostname in {"unknown-host", "message-content"}:
        return hostname or "unknown-host", "", 0

    if is_ip_address(hostname):
        return hostname, "", 0

    parts = [part for part in hostname.split(".") if part]
    if len(parts) <= 2:
        return hostname, "", 0

    domain = ".".join(parts[-2:])
    subdomain = ".".join(parts[:-2])
    depth = len(parts[:-2])
    return domain, subdomain, depth


def count_suspicious_keywords(raw_value: str) -> int:
    lowered = raw_value.lower()
    return sum(lowered.count(keyword) for keyword in SUSPICIOUS_KEYWORDS)


def list_suspicious_keywords(raw_value: str) -> dict:
    lowered = raw_value.lower()
    details: dict[str, int] = {}
    for keyword in SUSPICIOUS_KEYWORDS:
        c = lowered.count(keyword)
        if c:
            details[keyword] = c
    return details


def detect_mfa_indicators(raw_value: str) -> dict:
    lowered = raw_value.lower()
    found = [k for k in MFA_KEYWORDS if k in lowered]
    return {"mfa_keywords": found, "mfa_detected": bool(found)}


def count_special_chars(raw_value: str) -> int:
    return sum(raw_value.count(char) for char in SPECIAL_CHARS)


def path_depth(path: str) -> int:
    return len([segment for segment in path.split("/") if segment])


def verify_domain(hostname: str) -> dict:
    """Basic domain verification using DNS resolution.

    Returns a small report: whether DNS resolves, resolved IPs, and any error.
    """
    if not hostname or hostname in {"unknown-host", "message-content"}:
        return {"dns_resolves": False, "resolved_ips": [], "error": "invalid-host"}

    try:
        _, _, ips = socket.gethostbyname_ex(hostname)
        return {"dns_resolves": bool(ips), "resolved_ips": ips, "error": None}
    except Exception as exc:
        return {"dns_resolves": False, "resolved_ips": [], "error": str(exc)}


def is_suspicious_tld(hostname: str) -> bool:
    if not hostname or "." not in hostname:
        return False
    return hostname.rsplit(".", 1)[-1].lower() in SUSPICIOUS_TLDS
