import re
from source.math_engine import eval_simple_math
from source.unit_converter import convert_unit
from source.string_tools import reverse_text, count_stats, case_transform, make_password
from source.choice_picker import pick_option
from source.summarizer_util import quick_summary
from source.checklist_util import build_checklist

class ReasoningAgent:
    def reason(self, perception: dict, intent_result: dict | None, history_prev_user: str = "") -> dict:
        raw = perception.get("raw", "").strip()
        clean = perception.get("clean", "").strip()

        if re.fullmatch(r"(?:giai cau tren|tinh cau tren|lam cau tren|giai di|tinh di)[?.!]*", clean):
            prev_ans = eval_simple_math(history_prev_user)
            if prev_ans:
                return {"answer": prev_ans, "source": "history_math", "alert": False}

        unit_res = convert_unit(raw)
        if unit_res:
            return {"answer": unit_res, "source": "unit_converter", "alert": False}

        pw_match = re.search(r"(?:mat khau|pass|password|mật khẩu)(?:\s+(\d{1,2}))?", clean)
        if pw_match and any(k in clean for k in ("tao", "sinh", "mat khau", "pass", "password", "mật khẩu")):
            length = int(pw_match.group(1) or 12)
            return {"answer": make_password(length), "source": "password_gen", "alert": False}

        math_res = eval_simple_math(raw)
        if math_res:
            return {"answer": math_res, "source": "math_engine", "alert": False}

        cased = case_transform(raw)
        if cased:
            return {"answer": cased, "source": "case_transform", "alert": False}

        rev = reverse_text(raw)
        if rev:
            return {"answer": rev, "source": "reverse_text", "alert": False}

        if clean.startswith(("dem tu", "dem chu", "đếm từ", "đếm chữ")):
            return {"answer": count_stats(raw), "source": "count_stats", "alert": False}

        picked = pick_option(raw)
        if picked:
            return {"answer": f"Chot: {picked}.", "source": "choice_picker", "alert": False}

        if clean.startswith(("tom tat", "tum gon", "tóm tắt", "túm gọn")):
            body = re.sub(r"^(?:tom tat|tum gon|tóm tắt|túm gọn)[:\s-]*", "", raw, flags=re.IGNORECASE).strip()
            return {"answer": quick_summary(body) or "Nhap doan can tom tat.", "source": "summarizer", "alert": False}

        if clean.startswith(("todo", "viec can lam", "checklist", "việc cần làm")):
            topic = re.sub(r"^(?:todo|viec can lam|checklist|việc cần làm)[:\s-]*", "", raw, flags=re.IGNORECASE).strip()
            return {"answer": "\n".join(build_checklist(topic)), "source": "checklist", "alert": False}

        if intent_result:
            intent_obj = intent_result["intent"]
            return {
                "answer": intent_obj.get("response", ""),
                "source": f"intent:{intent_obj.get('id')}",
                "alert": bool(perception.get("urgent")),
            }

        return {
            "answer": f"Da tiep nhan yeu cau: {raw}",
            "source": "fallback",
            "alert": bool(perception.get("urgent")),
        }
