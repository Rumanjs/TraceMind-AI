from __future__ import annotations

import hashlib
import re
from typing import Literal

from .url_utils import URL_CANDIDATE_RE


InputKind = Literal["auto", "url", "email", "message", "text"]
MAX_CONTENT_LENGTH = 20_000
CONTROL_CHARACTER_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
EMAIL_HEADER_RE = re.compile(r"^(from|to|cc|bcc|subject|reply-to|date):", re.IGNORECASE | re.MULTILINE)
EMAIL_ADDRESS_RE = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)


def sanitize_content(raw_value: str) -> tuple[str, list[str]]:
    warnings: list[str] = []
    normalized = (raw_value or "").replace("\ufeff", "").strip()

    control_matches = CONTROL_CHARACTER_RE.findall(normalized)
    if control_matches:
        normalized = CONTROL_CHARACTER_RE.sub("", normalized)
        warnings.append(f"Removed {len(control_matches)} control characters.")

    if len(normalized) > MAX_CONTENT_LENGTH:
        raise ValueError(f"Input exceeds the {MAX_CONTENT_LENGTH} character limit.")

    if not normalized:
        raise ValueError("Enter a URL, email, message, or text sample to analyze.")

    return normalized, warnings


def detect_input_kind(content: str, requested_kind: InputKind = "auto") -> str:
    if requested_kind != "auto":
        return requested_kind

    stripped = content.strip()
    url_match = URL_CANDIDATE_RE.search(stripped)
    looks_like_url_only = bool(url_match and url_match.group(0).rstrip(".,;)") == stripped)
    if looks_like_url_only:
        return "url"

    if EMAIL_HEADER_RE.search(stripped) or len(EMAIL_ADDRESS_RE.findall(stripped)) >= 2:
        return "email"

    if "\n" in stripped or len(stripped) > 500:
        return "text"

    return "message"


def normalize_submission(
    raw_value: str,
    requested_kind: InputKind = "auto",
    source_name: str | None = None,
    submitted_via: str = "manual",
) -> dict:
    content, warnings = sanitize_content(raw_value)
    input_kind = detect_input_kind(content, requested_kind)

    return {
        "content": content,
        "input_type": input_kind,
        "source_name": (source_name or "").strip()[:160] or None,
        "submitted_via": submitted_via,
        "content_sha256": hashlib.sha256(content.encode("utf-8")).hexdigest(),
        "warnings": warnings,
    }
