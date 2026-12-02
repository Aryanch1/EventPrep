"""EventPrep Plan endpoint — Vercel Python serverless function.

POST /api/plan  { "eventType": str, "guests": int, "budget": number }
  -> { "tasks": [ { "phase", "title" } ], "menu": [ str ],
       "shopping": [ { "category", "items": [ str ] } ],
       "perHead": number, "source": "live" }

Phases are exactly: Weeks before, Days before, Day before, Day of.
Shopping categories are a short grouped list (Food, Drinks, Sweet,
Table, Decor). The key (GEMINI_API_KEY) lives server-side only, as an
environment variable. It never appears in app code, the repo, or a
response.

Behaviour:
  * GET  -> 405
  * unknown event type, or guests/budget out of range -> 400
  * no GEMINI_API_KEY configured -> 501 (the app then uses its honest
    on-device demo generator and labels the plan DEMO)
  * Gemini errors / unparsable answer -> 502 with a plain message

The model is gemini-3.5-flash-lite through the OpenAI-compatible
endpoint at https://generativelanguage.googleapis.com/v1beta/openai/
"""

import json
import os
import re
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"
SYSTEM_PROMPT = (
    "You are EventPrep, a careful planner for birthdays, dinners, "
    "housewarmings and small celebrations. Given an event type, a guest "
    "count and a total budget, reply with ONE JSON object only, no other "
    "text, with exactly these fields: tasks (array of objects with phase "
    "and title; phase is one of Weeks before, Days before, Day before, "
    "Day of; 10 to 16 tasks spread across all four phases in that order, "
    "no duplicates), menu (array of 4 to 6 short dish or drink ideas "
    "fitted to the budget per head), shopping (array of groups, each "
    "with category and items, an array of short strings; use the "
    "categories Food, Drinks, Sweet, Table, Decor), perHead (the budget "
    "divided by guests, as a number). Rules: scale everything to the "
    "guest count and budget; never invent facts about a real venue or "
    "person; use plain language."
)

VALID_TYPES = {"birthday", "dinner", "housewarming", "celebration", "custom"}
VALID_PHASES = ["Weeks before", "Days before", "Day before", "Day of"]
VALID_CATEGORIES = {"Food", "Drinks", "Sweet", "Table", "Decor"}


def validate_body(body):
    """Return (input_dict, error) — error is None when the body is usable."""
    if not isinstance(body, dict):
        return None, "Send a JSON body with the event details."
    event_type = body.get("eventType")
    if event_type not in VALID_TYPES:
        return None, "Pick an event type: birthday, dinner, housewarming, celebration or custom."
    try:
        guests = int(body.get("guests"))
    except (TypeError, ValueError):
        return None, "Guests must be a whole number."
    if not 1 <= guests <= 200:
        return None, "Guests must be between 1 and 200."
    try:
        budget = float(body.get("budget"))
    except (TypeError, ValueError):
        return None, "Budget must be a number."
    if not 0 <= budget <= 100000:
        return None, "Budget must be between 0 and 100000."
    return {"eventType": event_type, "guests": guests, "budget": budget}, None


def build_messages(inp):
    user_text = "Event type: %(eventType)s. Guests: %(guests)d. Total budget: %(budget)s." % inp
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_text},
    ]


def call_gemini(api_key, messages, timeout=25):
    payload = json.dumps(
        {"model": GEMINI_MODEL, "messages": messages, "max_tokens": 2500, "temperature": 0.4}
    ).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_BASE_URL + "chat/completions",
        data=payload,
        headers={"Authorization": "Bearer " + api_key, "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        body = json.loads(response.read().decode("utf-8"))
    choices = body.get("choices") or []
    if not choices:
        raise ValueError("empty response from model")
    content = (choices[0].get("message") or {}).get("content") or ""
    return content.strip()


def parse_plan(text, guests, budget):
    """Parse the model's JSON into a complete plan dict, or None."""
    if not text:
        return None
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except Exception:
        return None
    if not isinstance(data, dict):
        return None
    raw_tasks = data.get("tasks")
    raw_menu = data.get("menu")
    raw_shopping = data.get("shopping")
    if not isinstance(raw_tasks, list) or not isinstance(raw_menu, list) or not isinstance(raw_shopping, list):
        return None
    tasks = []
    seen = set()
    order = {p: i for i, p in enumerate(VALID_PHASES)}
    for raw in raw_tasks:
        if not isinstance(raw, dict):
            continue
        title = raw.get("title")
        phase = raw.get("phase")
        if not isinstance(title, str) or not title.strip() or phase not in order:
            continue
        key = title.strip().lower()
        if key in seen:
            continue
        seen.add(key)
        tasks.append({"phase": phase, "title": title.strip()})
    tasks.sort(key=lambda t: order[t["phase"]])
    menu = [m.strip() for m in raw_menu if isinstance(m, str) and m.strip()]
    shopping = []
    for raw in raw_shopping:
        if not isinstance(raw, dict):
            continue
        category = raw.get("category")
        if category not in VALID_CATEGORIES:
            continue
        items = raw.get("items")
        if not isinstance(items, list):
            continue
        clean = [i.strip() for i in items if isinstance(i, str) and i.strip()]
        if clean:
            shopping.append({"category": category, "items": clean})
    if len(tasks) < 6 or len(menu) < 3 or len(shopping) < 3:
        return None
    per_head = round(budget / guests, 2) if guests else 0
    return {"tasks": tasks, "menu": menu, "shopping": shopping, "perHead": per_head, "source": "live"}


def handle_plan(body):
    """Pure request handling, kept separate so it can be tested locally.

    Returns (status_code, response_dict).
    """
    inp, error = validate_body(body)
    if error is not None:
        return 400, {"error": error}
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return 501, {"error": "Plans are not configured yet."}
    try:
        text = call_gemini(api_key, build_messages(inp))
    except urllib.error.HTTPError:
        return 502, {"error": "The planning service could not answer right now."}
    except Exception:
        return 502, {"error": "The planning service could not answer right now."}
    plan = parse_plan(text, inp["guests"], inp["budget"])
    if plan is None:
        return 502, {"error": "The planning service could not answer right now."}
    return 200, plan


class handler(BaseHTTPRequestHandler):
    """Vercel Python runtime entry point."""

    def _send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):  # noqa: N802 - BaseHTTPRequestHandler naming
        self._send_json(405, {"error": "Use POST with the event details."})

    def do_POST(self):  # noqa: N802 - BaseHTTPRequestHandler naming
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Send a JSON body with the event details."})
            return
        status, payload = handle_plan(body)
        self._send_json(status, payload)

    def log_message(self, *args):  # keep server logs free of user text
        pass
