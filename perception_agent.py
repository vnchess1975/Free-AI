from source.normalizer import clean_query
from source.tokenizer import extract_words, extract_numbers
from source.policy_guard import is_urgent_query

class PerceptionAgent:
    def perceive(self, query: str) -> dict:
        return {
            "raw": query or "",
            "clean": clean_query(query or ""),
            "words": extract_words(query or ""),
            "numbers": extract_numbers(query or ""),
            "urgent": is_urgent_query(query or "")
        }
