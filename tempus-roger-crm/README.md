# Roger — Tempus AI Sales CRM
### AI Agentic Sales Intelligence Prototype

Roger is an AI sales agent that ingests three data sources — Market Intelligence (CSV), Product Knowledge Base (Markdown), and CRM Notes (Text) — and generates three structured outputs to help Tempus sales reps prepare for physician meetings.

---

## The Problem It Solves

Tempus sales reps manage large territories with hundreds of clinics and hospital systems. They spend hours digging through Salesforce notes, market data, and clinical publications just to prepare for a single 15-minute meeting. There is a **data-to-insight gap**: the data exists, but reps have no fast way to synthesize it into a "Why Tempus, Why Now?" answer for a specific physician.

Roger closes that gap.

---

## Three Outputs

| Output | Description |
|--------|-------------|
| 📋 **Ranked Provider List** | Providers ordered by impact — volume, biomarker adoption, CRM history, urgency |
| 🛡 **Objection Handler** | Evidence-based response to a known physician concern using Tempus performance data |
| 🎯 **30-Second Meeting Script** | Tailored elevator pitch answering: Why Tempus, Why Now? |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AGENTIC PIPELINE                        │
│                                                             │
│  Three Data Sources (loaded at startup)                     │
│  ├── market_intelligence.csv   → 10 Chicagoland oncologists │
│  ├── product_knowledge_base.md → Tempus test capabilities   │
│  └── crm_notes.txt             → 5 physician CRM histories  │
│                           │                                 │
│                           ▼                                 │
│            build_system_prompt()                            │
│            All 3 docs injected as LLM context               │
│                           │                                 │
│                           ▼                                 │
│            LLM Call (Anthropic Claude / Gemini)             │
│                           │                                 │
│                           ▼                                 │
│            parse_response()                                 │
│            Extracts [WHY_NOW] [OBJECTION]                   │
│            [SCRIPT] [NEXT_STEPS] [RANKED_LIST]              │
│                           │                                 │
│                           ▼                                 │
│            React Frontend renders structured cards          │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
tempus-roger-crm/
│
├── frontend/                    ← React demo (runs in browser)
│   ├── src/
│   │   ├── App.jsx              ← Full chat UI + hardcoded responses
│   │   └── index.js             ← React entry point
│   ├── public/
│   │   └── index.html
│   └── package.json
│
├── backend/                     ← Python backend (production architecture)
│   ├── main.py                  ← FastAPI app — full agentic logic
│   ├── requirements.txt         ← Python dependencies
│   ├── .env.example             ← API key template
│   └── data/
│       ├── market_intelligence.csv
│       ├── product_knowledge_base.md
│       └── crm_notes.txt
│
└── README.md
```

---

## Running the Frontend (Demo)

The React frontend works with fully hardcoded responses — no API key needed.

```bash
cd frontend
npm install
npm start
# Opens at http://localhost:3000
```

---

## Running the Python Backend

The Python backend makes live LLM calls with all 3 documents injected as context.

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your ANTHROPIC_API_KEY or GEMINI_API_KEY to .env
uvicorn main:app --reload --port 8000
# API available at http://localhost:8000
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (JavaScript / JSX) |
| Backend | Python — FastAPI |
| LLM | Anthropic Claude or Google Gemini |
| Data ingestion | pandas (CSV), plain file read (Markdown, TXT) |
| Deployment | Vercel (frontend) · Railway or Render (backend) |

---

## Data Sources

| File | Format | Contents |
|------|--------|----------|
| `market_intelligence.csv` | CSV | 10 Chicagoland oncologists — volume, payer mix, biomarker rate, decision-maker level |
| `product_knowledge_base.md` | Markdown | Tempus test capabilities, clinical stats, platforms, publications |
| `crm_notes.txt` | Text | CRM notes for 5 physicians — barriers, interaction history, open actions |
