from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    url: str | None = Field(default=None, max_length=20_000)
    content: str | None = Field(default=None, max_length=20_000)
    input_type: Literal["auto", "url", "email", "message", "text"] = "auto"
    source_name: str | None = Field(default=None, max_length=160)
    submitted_via: Literal["manual", "file", "api"] = "api"
