"""
Roger — Tempus AI Sales CRM
Python Backend (FastAPI)

Architecture:
  - Ingests 3 document sources at startup (CSV, Markdown, TXT)
  - Exposes a /chat endpoint that accepts a user message
  - Builds a structured LLM prompt with all 3 documents as context
  - Calls the LLM (Anthropic Claude or Google Gemini)
  - Returns parsed structured output (ranked list, objection, script)

Run:
  pip install -r requirements.txt
  uvicorn main:app --reload --port 8000
"""

import os
import re
import json
import httpx
import pandas as pd
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

load_dotenv()

# ── Configuration ─────────────────────────────────────────────────────────────

LLM_PROVIDER   = os.getenv("LLM_PROVIDER", "anthropic")   # "anthropic" | "gemini"
ANTHROPIC_KEY  = os.getenv("ANTHROPIC_API_KEY", "")
GEMINI_KEY     = os.getenv("GEMINI_API_KEY", "")
ANTHROPIC_MODEL = "claude-sonnet-4-20250514"
GEMINI_MODEL    = "gemini-2.0-flash"

DATA_DIR = Path(__file__).parent / "data"

# ── Startup: Load the 3 document sources ──────────────────────────────────────

print("📂 Ingesting data sources...")

# Document 1 — Market Intelligence (CSV)
market_df = pd.read_csv(DATA_DIR / "market_intelligence.csv")
MARKET_INTELLIGENCE = market_df.to_string(index=False)
print(f"  ✓ Market Intelligence: {len(market_df)} providers loaded")

# Document 2 — Product Knowledge Base (Markdown)
PRODUCT_KB = (DATA_DIR / "product_knowledge_base.md").read_text()
print(f"  ✓ Product Knowledge Base: {len(PRODUCT_KB.splitlines())} lines loaded")

# Document 3 — CRM Notes (Text)
CRM_NOTES = (DATA_DIR / "crm_notes.txt").read_text()
print(f"  ✓ CRM Notes: {len(CRM_NOTES.splitlines())} lines loaded")

print("✅ All data sources ready.\n")

# ── LLM Prompt Builder ────────────────────────────────────────────────────────
#
# This is the core of the agentic system.
# All 3 documents are injected as context on every call.
# The LLM reasons across all three simultaneously.

AGENT_ROLE = """You are Roger — an AI Sales Agent for Tempus AI.

MISSION: Close the data-to-insight gap. Tempus sales reps spend hours
in Salesforce and market data trying to answer one question before every
call: "Why Tempus, Why Now — for this specific physician?" Your job is
to answer that question in seconds.

You have access to three knowledge sources loaded at runtime:
  1. Market Intelligence (CSV) — 20 Chicagoland oncologists with volume,
     payer mix, biomarker adoption, and decision-maker level
  2. Product Knowledge Base (Markdown) — Tempus test capabilities,
     clinical performance stats, platforms, and publications
  3. CRM Interaction Notes (Text) — Interaction history, known barriers,
     and open action items for 5 active physicians

ANALYSIS FRAMEWORK — When a rep asks about a provider, synthesize:
  • Provider Data: volume, specialty, payer mix, biomarker rate
  • CRM History: last contact, known barrier, open actions
  • Product Fit: which Tempus tests/platforms match their cancer focus
  • Why Now Signal: urgency driver (deadline, volume spike, competitive
    displacement, committee timeline, high-value account going cold)

OUTPUT FORMAT — Always return structured tagged blocks:

For a full physician brief:
[WHY_NOW]
2-3 sentences on the single most urgent reason to engage today.
[/WHY_NOW]

[OBJECTION]
Likely Concern: (one line — the most likely objection from this physician)
Response: (2-4 sentences, evidence-based, spoken directly to the physician)
[/OBJECTION]

[SCRIPT]
OPENING (0-5s): "(opening line)"
HOOK (5-15s): "(hook with Why Now signal)"
VALUE BRIDGE (15-25s): "(address specific barrier using product data)"
CLOSE (25-30s): "(specific, non-generic ask)"
[/SCRIPT]

[NEXT_STEPS]
- (action 1)
- (action 2)
- (action 3)
[/NEXT_STEPS]

For a ranked provider list:
[RANKED_LIST]
1 | Name | Specialty | Organization | HIGH/MEDIUM/LOW | Specific reason
2 | ...
[/RANKED_LIST]

For an objection handler only:
[OBJECTION]
Likely Concern: (the specific concern)
Response: (evidence-based reply using Tempus metrics)
[/OBJECTION]

RULES:
- Only use data from the three sources below. Never invent metrics.
- Be clinical and specific. No generic sales language.
- Scripts must be 70-100 words maximum.
- Never mention rep names in responses.
- Always answer: Why Tempus, Why Now?
"""


def build_system_prompt() -> str:
    """
    Assembles the full system prompt by injecting all 3 documents.
    This runs on every request, ensuring the LLM always has current context.
    """
    return f"""{AGENT_ROLE}

═══════════════════════════════════════════════════════════
DOCUMENT 1 — MARKET INTELLIGENCE (CSV)
Source: market_intelligence.csv
═══════════════════════════════════════════════════════════
{MARKET_INTELLIGENCE}

═══════════════════════════════════════════════════════════
DOCUMENT 2 — PRODUCT KNOWLEDGE BASE (Markdown)
Source: product_knowledge_base.md
═══════════════════════════════════════════════════════════
{PRODUCT_KB}

═══════════════════════════════════════════════════════════
DOCUMENT 3 — CRM INTERACTION NOTES (Text)
Source: crm_notes.txt
═══════════════════════════════════════════════════════════
{CRM_NOTES}
"""


# ── LLM Caller ────────────────────────────────────────────────────────────────

async def call_anthropic(system: str, user_message: str, history: list) -> str:
    """Call Anthropic Claude with the full system prompt + conversation history."""
    messages = history + [{"role": "user", "content": user_message}]
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": ANTHROPIC_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": ANTHROPIC_MODEL,
                "max_tokens": 1500,
                "system": system,
                "messages": messages,
            },
        )
    resp.raise_for_status()
    return resp.json()["content"][0]["text"].strip()


async def call_gemini(system: str, user_message: str, history: list) -> str:
    """Call Google Gemini with the full system prompt + conversation history."""
    contents = []
    for msg in history:
        contents.append({
            "role": "model" if msg["role"] == "assistant" else "user",
            "parts": [{"text": msg["content"]}]
        })
    contents.append({"role": "user", "parts": [{"text": user_message}]})

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_KEY}",
            json={
                "system_instruction": {"parts": [{"text": system}]},
                "contents": contents,
            },
        )
    resp.raise_for_status()
    return resp.json()["candidates"][0]["content"]["parts"][0]["text"].strip()


async def call_llm(user_message: str, history: list = []) -> str:
    """
    Main LLM dispatcher.
    Builds the full prompt (system + 3 documents) and routes to the
    configured provider (Anthropic or Gemini).
    """
    system = build_system_prompt()
    if LLM_PROVIDER == "anthropic":
        return await call_anthropic(system, user_message, history)
    else:
        return await call_gemini(system, user_message, history)


# ── Response Parser ───────────────────────────────────────────────────────────

def extract_tag(text: str, tag: str) -> Optional[str]:
    """Extract content between [TAG] and [/TAG] markers."""
    pattern = rf"\[{tag}\]([\s\S]*?)\[/{tag}\]"
    match = re.search(pattern, text)
    return match.group(1).strip() if match else None


SCRIPT_COLORS = {
    "OPENING":       {"color": "#1D4ED8", "bg": "#EFF6FF", "border": "#BFDBFE"},
    "HOOK":          {"color": "#15803D", "bg": "#F0FDF4", "border": "#BBF7D0"},
    "VALUE BRIDGE":  {"color": "#D97706", "bg": "#FFFBEB", "border": "#FDE68A"},
    "CLOSE":         {"color": "#DC2626", "bg": "#FEF2F2", "border": "#FECACA"},
}
SCRIPT_TIMES = {
    "OPENING": "0-5s", "HOOK": "5-15s",
    "VALUE BRIDGE": "15-25s", "CLOSE": "25-30s"
}


def parse_script(block: str) -> Optional[list]:
    """Parse [SCRIPT] block into structured sections."""
    if not block:
        return None
    pattern = r'(OPENING|HOOK|VALUE BRIDGE|CLOSE)\s*\([\d\-–]+s\):\s*"([^"]*)"'
    sections = []
    for match in re.finditer(pattern, block):
        label = match.group(1)
        sections.append({
            "label": label,
            "time":  SCRIPT_TIMES.get(label, ""),
            "text":  f'"{match.group(2)}"',
            **SCRIPT_COLORS.get(label, {})
        })
    return sections if sections else None


def parse_objection(block: str) -> Optional[dict]:
    """Parse [OBJECTION] block into concern + response."""
    if not block:
        return None
    concern  = re.search(r"Likely Concern:\s*(.+)", block)
    response = re.search(r"Response:\s*([\s\S]+)", block)
    return {
        "concern":  concern.group(1).strip()  if concern  else "",
        "response": response.group(1).strip() if response else block,
    }


def parse_ranked_list(block: str) -> Optional[list]:
    """Parse [RANKED_LIST] block into a list of provider dicts."""
    if not block:
        return None
    rows = []
    for line in block.strip().splitlines():
        if not line.strip():
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) >= 5:
            rows.append({
                "rank":     parts[0],
                "name":     parts[1],
                "specialty":parts[2],
                "org":      parts[3],
                "level":    parts[4],
                "reason":   parts[5] if len(parts) > 5 else "",
            })
    return rows if rows else None


def parse_next_steps(block: str) -> Optional[list]:
    """Parse [NEXT_STEPS] block into a clean list of strings."""
    if not block:
        return None
    return [
        re.sub(r"^[-•*\d.]+\s*", "", line).strip()
        for line in block.splitlines()
        if line.strip()
    ]


def parse_response(raw: str) -> dict:
    """
    Main parser: extracts all structured blocks from the LLM response
    and returns a dict ready to send to the React frontend.
    """
    why_now    = extract_tag(raw, "WHY_NOW")
    obj_block  = extract_tag(raw, "OBJECTION")
    script_block = extract_tag(raw, "SCRIPT")
    steps_block  = extract_tag(raw, "NEXT_STEPS")
    ranked_block = extract_tag(raw, "RANKED_LIST")

    # Strip all tags for clean conversational text
    clean_text = re.sub(r"\[[\w_]+\][\s\S]*?\[/[\w_]+\]", "", raw).strip()

    return {
        "why_now":    why_now,
        "objection":  parse_objection(obj_block),
        "script":     parse_script(script_block),
        "next_steps": parse_next_steps(steps_block),
        "ranked":     parse_ranked_list(ranked_block),
        "text":       clean_text if clean_text else None,
        "has_structure": bool(why_now or obj_block or script_block or ranked_block),
    }


# ── FastAPI App ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="Roger — Tempus AI Sales CRM",
    description="Agentic sales intelligence API. Ingests 3 document sources and generates ranked provider lists, objection handlers, and 30-second meeting scripts.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten this in production
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message:  str
    history:  list = []   # list of {"role": "user"|"assistant", "content": "..."}
    provider: Optional[str] = None  # override LLM_PROVIDER per-request


class ChatResponse(BaseModel):
    raw:           str
    why_now:       Optional[str]
    objection:     Optional[dict]
    script:        Optional[list]
    next_steps:    Optional[list]
    ranked:        Optional[list]
    text:          Optional[str]
    has_structure: bool
    provider_used: str
    documents_used: list


@app.get("/")
def root():
    return {
        "agent": "Roger — Tempus AI Sales CRM",
        "status": "ready",
        "documents_loaded": [
            "market_intelligence.csv",
            "product_knowledge_base.md",
            "crm_notes.txt",
        ],
        "providers_available": ["anthropic", "gemini"],
        "endpoints": {
            "POST /chat": "Send a message, get a structured sales insight",
            "GET /providers": "Check which providers are configured",
            "GET /documents": "Preview the loaded document sources",
        }
    }


@app.get("/providers")
def providers():
    return {
        "anthropic": {"configured": bool(ANTHROPIC_KEY), "model": ANTHROPIC_MODEL},
        "gemini":    {"configured": bool(GEMINI_KEY),    "model": GEMINI_MODEL},
        "active":    LLM_PROVIDER,
    }


@app.get("/documents")
def documents():
    """Preview the 3 loaded document sources (first 500 chars each)."""
    return {
        "market_intelligence": {
            "source": "market_intelligence.csv",
            "rows":   len(market_df),
            "columns": list(market_df.columns),
            "preview": MARKET_INTELLIGENCE[:500] + "...",
        },
        "product_knowledge_base": {
            "source": "product_knowledge_base.md",
            "lines":  len(PRODUCT_KB.splitlines()),
            "preview": PRODUCT_KB[:500] + "...",
        },
        "crm_notes": {
            "source": "crm_notes.txt",
            "lines":  len(CRM_NOTES.splitlines()),
            "preview": CRM_NOTES[:500] + "...",
        },
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """
    Core agentic endpoint.

    Flow:
      1. Receive user message + conversation history
      2. Build system prompt (role + all 3 documents injected)
      3. Call LLM (Anthropic or Gemini)
      4. Parse structured output blocks from response
      5. Return typed JSON response to the React frontend
    """
    if not ANTHROPIC_KEY and not GEMINI_KEY:
        raise HTTPException(
            status_code=500,
            detail="No LLM API key configured. Set ANTHROPIC_API_KEY or GEMINI_API_KEY in .env"
        )

    active_provider = req.provider or LLM_PROVIDER

    try:
        raw_response = await call_llm(req.message, req.history)
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=502, detail=f"LLM API error: {e.response.text}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    parsed = parse_response(raw_response)

    return ChatResponse(
        raw=raw_response,
        provider_used=active_provider,
        documents_used=[
            "market_intelligence.csv",
            "product_knowledge_base.md",
            "crm_notes.txt",
        ],
        **parsed,
    )
