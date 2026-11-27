import re

def eval_bigint_pair(expr: str) -> str | None:
    m = re.search(r"(\d[\d\s]*)\s*([+\-*/x×÷])\s*(\d[\d\s]*)", expr or "")
    if not m:
        return None
    a_s = re.sub(r"\s+", "", m.group(1))
    op = m.group(2)
    b_s = re.sub(r"\s+", "", m.group(3))
    if not (a_s.isdigit() and b_s.isdigit()):
        return None
    a, b = int(a_s), int(b_s)
    if op == "+":
        return f"{a_s} + {b_s} = {a + b}"
    if op == "-":
        return f"{a_s} - {b_s} = {a - b}"
    if op in ("*", "x", "×"):
        return f"{a_s} * {b_s} = {a * b}"
    if op in ("/", "÷"):
        if b == 0:
            return "Khong the chia cho 0."
        q, r = divmod(a, b)
        return f"{a_s} / {b_s} = {q}" if r == 0 else f"{a_s} / {b_s} = {q} (du {r})"
    return None

def eval_simple_math(expr: str) -> str | None:
    big = eval_bigint_pair(expr)
    if big:
        return big
    cleaned = (expr or "").replace(",", ".").replace("×", "*").replace("÷", "/").replace("^", "**")
    m = re.search(r"[-+/*().\d\s]{3,}", cleaned)
    if not m:
        return None
    part = m.group(0).strip()
    if not re.search(r"\d", part) or not re.search(r"[-+*/]", part):
        return None
    if not re.fullmatch(r"[-+/*().\d\s]+", part):
        return None
    try:
        val = eval(part, {"__builtins__": None}, {})
        if isinstance(val, (int, float)):
            return f"{part} = {round(val, 6) if isinstance(val, float) else val}"
    except Exception:
        return None
    return None
