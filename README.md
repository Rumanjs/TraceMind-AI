# TraceMind AI

TraceMind AI is a cybersecurity threat intelligence app with a FastAPI analysis pipeline and a responsive React dashboard for phishing detection, attacker profiling, relationship mapping, and behavior evolution tracking.

## Run the backend

```powershell
python3.12 -m pip install -r requirements.txt
python3.12 -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

## Run the frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the Vite URL, usually `http://localhost:5173`.

## Sample inputs

Phishing:

```text
http://192.168.1.1/login/verify?bank=secure&update=confirm
```

Safe:

```text
https://www.google.com
```

## API

- `POST /analyze` with `{ "url": "..." }` for backward compatibility
- `POST /analyze` with `{ "content": "...", "input_type": "auto|url|email|message|text", "submitted_via": "manual|file|api" }`
- `GET /history`
- `GET /health`

## Intelligence workflow

- Secure input normalization with content hashing and file-derived metadata
- AI-style heuristic classification: `safe`, `suspicious`, or `phishing`
- Threat score, confidence, severity, TraceMind attacker ID, risk category, and recommended action
- URL, email, IP, keyword, hidden-pattern, metadata, and writing-style extraction
- Behavioral fingerprints, similarity matching, relationship graph mapping, and evolution timelines
