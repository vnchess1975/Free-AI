from .normalizer import clean_query

URGENT_TRIGGERS = ("lac rung", "thu du", "bat coc", "nguy hiem", "cuu")

def is_urgent_query(text: str) -> bool:
    norm = clean_query(text)
    return any(trig in norm for trig in URGENT_TRIGGERS)

def sanitize_response(reply: str) -> str:
    return (reply or "").strip()
