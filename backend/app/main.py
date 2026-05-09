from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .modules.action_engine import action_engine
from .modules.attacker_profile import build_attacker_profile
from .modules.clustering import clustering_engine
from .modules.detection_engine import detection_engine
from .modules.evolution_tracker import evolution_tracker
from .modules.feature_extraction import extract_features
from .modules.fingerprint import generate_behavioral_signature, generate_fingerprint
from .modules.graph_mapper import graph_mapper
from .modules.input_security import normalize_submission
from .modules.similarity import similarity_matcher
from .schemas import AnalyzeRequest
from .storage import AttackStore


app = FastAPI(
    title="TraceMind AI",
    description="AI-powered cybersecurity threat intelligence demo API.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

store = AttackStore()


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "TraceMind AI"}


@app.post("/analyze")
def analyze(payload: AnalyzeRequest) -> dict:
    raw_input = payload.content if payload.content is not None else payload.url
    try:
        normalized = normalize_submission(
            raw_input or "",
            requested_kind=payload.input_type,
            source_name=payload.source_name,
            submitted_via=payload.submitted_via,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    content = normalized["content"]

    timestamp = datetime.now(timezone.utc).isoformat()
    attack_id = str(uuid4())

    features = extract_features(content, normalized["input_type"])
    features["metadata"] = {
        **features.get("metadata", {}),
        "content_sha256": normalized["content_sha256"],
        "source_name": normalized["source_name"],
        "submitted_via": normalized["submitted_via"],
    }

    detection = detection_engine(content, features)
    fingerprint = generate_fingerprint(features)
    behavioral_signature = generate_behavioral_signature(features, fingerprint)

    stored_attacks = store.list_attacks()
    similarity = similarity_matcher(fingerprint, stored_attacks, features)
    cluster = clustering_engine(similarity, stored_attacks)

    current_attack = {
        "id": attack_id,
        "url": content,
        "content": content,
        "input_type": normalized["input_type"],
        "timestamp": timestamp,
        "features": features,
        "fingerprint": fingerprint,
        "behavioral_signature": behavioral_signature,
        "fingerprint_id": behavioral_signature["signature_id"],
        "cluster_id": cluster["cluster_id"],
        "threat_score": detection["threat_score"],
        "label": detection["label"],
    }

    evolution = evolution_tracker(cluster["cluster_id"], stored_attacks, current_attack)
    attacker_profile = build_attacker_profile(
        cluster,
        detection,
        features,
        similarity,
        stored_attacks,
        evolution,
    )
    action = action_engine(detection["threat_score"], cluster, evolution, attacker_profile)
    graph = graph_mapper(
        features,
        cluster,
        stored_attacks,
        similarity,
        fingerprint,
        attacker_profile,
        behavioral_signature,
    )
    confidence_score = detection["confidence"]

    attack_record = {
        **current_attack,
        "label": detection["label"],
        "action": action["action"],
        "severity": detection["severity"],
        "confidence_score": round(confidence_score, 3),
        "attacker_profile": attacker_profile,
    }
    store.add_attack(attack_record)

    return {
        "attack_id": attack_id,
        "input_url": content,
        "input_content": content,
        "normalized_input": normalized,
        "timestamp": timestamp,
        "threat_score": detection["threat_score"],
        "label": detection["label"],
        "confidence_score": round(confidence_score, 3),
        "confidence_percentage": detection["confidence_percentage"],
        "severity": detection["severity"],
        "cluster_id": cluster["cluster_id"],
        "trace_mind_id": attacker_profile["trace_mind_id"],
        "risk_category": attacker_profile["risk_category"],
        "recommended_action": action["action"],
        "explanation": detection["explanation"],
        "detection": detection,
        "features": features,
        "fingerprint": fingerprint,
        "fingerprint_id": behavioral_signature["signature_id"],
        "behavioral_signature": behavioral_signature,
        "similarity": similarity,
        "cluster": cluster,
        "attacker_profile": attacker_profile,
        "graph": graph,
        "evolution": evolution,
        "action": action,
    }


@app.get("/history")
def history() -> dict:
    attacks = store.list_attacks()
    return {"count": len(attacks), "attacks": list(reversed(attacks))}
