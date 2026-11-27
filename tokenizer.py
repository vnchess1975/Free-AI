import re
from .normalizer import clean_query

def extract_words(text: str) -> list[str]:
    cleaned = clean_query(text)
    return re.findall(r"[a-z0-9]+", cleaned)

def extract_numbers(text: str) -> list[str]:
    return re.findall(r"-?\d+(?:[.,]\d+)?", text or "")
