from __future__ import annotations

import json
import threading
from pathlib import Path


DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "attacks.json"


class AttackStore:
    def __init__(self, path: Path = DATA_FILE) -> None:
        self.path = path
        self._lock = threading.RLock()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self.path.write_text("[]", encoding="utf-8")

    def list_attacks(self) -> list[dict]:
        with self._lock:
            try:
                return json.loads(self.path.read_text(encoding="utf-8"))
            except (json.JSONDecodeError, FileNotFoundError):
                return []

    def add_attack(self, attack: dict) -> None:
        with self._lock:
            attacks = self.list_attacks()
            attacks.append(attack)
            self.path.write_text(json.dumps(attacks, indent=2), encoding="utf-8")

