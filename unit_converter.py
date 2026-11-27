import json
import os
import re

def load_units() -> dict:
    path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "config", "units.json"))
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def convert_unit(text: str) -> str | None:
    m = re.match(
        r"^\s*(-?\d+(?:[.,]\d+)?)\s*(km|m|cm|mm|kg|g)\s*(?:to|sang|->|=|ra)\s*(km|m|cm|mm|kg|g)\s*$",
        (text or "").strip(),
        re.IGNORECASE,
    )
    if not m:
        return None
    val = float(m.group(1).replace(",", "."))
    src = m.group(2).lower()
    dst = m.group(3).lower()
    units = load_units()
    for group in ("length", "mass"):
        table = units.get(group, {})
        if src in table and dst in table:
            res = (val * table[src]) / table[dst]
            return f"{val} {src} = {round(res, 6)} {dst}"
    return None
