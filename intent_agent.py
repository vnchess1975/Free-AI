from source.intent_matcher import load_intent_catalog, score_intent

class IntentAgent:
    def __init__(self):
        self.catalog = load_intent_catalog()

    def classify(self, perception: dict) -> dict | None:
        query = perception.get("raw", "")
        best_intent = None
        best_score = 0.0
        for item in self.catalog:
            sc = score_intent(query, item)
            if sc > best_score:
                best_score = sc
                best_intent = item
        if best_intent and best_score >= 0.35:
            return {"intent": best_intent, "confidence": round(best_score, 3)}
        return None
