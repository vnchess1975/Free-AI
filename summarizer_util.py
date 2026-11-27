def quick_summary(text: str, max_words: int = 24) -> str:
    words = (text or "").strip().split()
    if not words:
        return ""
    if len(words) <= max_words:
        return " ".join(words)
    return " ".join(words[:max_words]) + "..."
