import re
import unicodedata

def strip_diacritics(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text or "")
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch)).replace("đ", "d").replace("Đ", "D")

def clean_query(text: str) -> str:
    ascii_str = strip_diacritics(text).lower()
    return re.sub(r"\s+", " ", ascii_str).strip()
