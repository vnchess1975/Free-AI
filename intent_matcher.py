import json
import os
from .normalizer import clean_query
from .tokenizer import extract_words

def load_intent_catalog() -> list[dict]:
    path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "config", "intents.json"))
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("intents", [])

def score_intent(query: str, intent: dict) -> float:
    norm_q = clean_query(query)
    q_words = set(extract_words(norm_q))
    if not norm_q or not q_words:
        return 0.0
    kws = [clean_query(k) for k in intent.get("keywords", []) if k]
    if not kws:
        return 0.0
    matched = 0.0
    for kw in kws:
        if kw in norm_q:
            matched += 1.0
        else:
            kw_words = set(extract_words(kw))
            if kw_words and (q_words & kw_words):
                matched += 0.5
    return matched / len(kws)
