import random
import re
import string

def reverse_text(text: str) -> str:
    m = re.match(r"^(?:dao chu|dao nguoc|đảo chữ|đảo ngược)[:\s-]+(.+)$", (text or "").strip(), re.IGNORECASE)
    return (m.group(1).strip()[::-1]) if m else ""

def count_stats(text: str) -> str:
    m = re.match(r"^(?:dem tu|dem chu|đếm từ|đếm chữ)[:\s-]+(.+)$", (text or "").strip(), re.IGNORECASE)
    target = m.group(1).strip() if m else (text or "").strip()
    words = [w for w in target.split() if w]
    return f"{len(words)} tu, {len(target)} ky tu."

def case_transform(text: str) -> str | None:
    s = (text or "").strip()
    up = re.match(r"^(?:viet hoa|in hoa|viết hoa|in hoa)[:\s-]+(.+)$", s, re.IGNORECASE)
    if up:
        return up.group(1).strip().upper()
    lo = re.match(r"^(?:viet thuong|in thuong|viết thường|in thường)[:\s-]+(.+)$", s, re.IGNORECASE)
    if lo:
        return lo.group(1).strip().lower()
    return None

def make_password(length: int = 12) -> str:
    safe_len = max(8, min(32, int(length)))
    alphabet = string.ascii_letters + string.digits + "!@#$%"
    return "".join(random.choice(alphabet) for _ in range(safe_len))
