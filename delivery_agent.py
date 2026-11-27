from source.policy_guard import sanitize_response
from source.telemetry_logger import StepTimer

class DeliveryAgent:
    def deliver(self, decision: dict, timer: StepTimer) -> dict:
        final_text = sanitize_response(decision.get("answer", ""))
        return {
            "text": final_text,
            "source": decision.get("source", "unknown"),
            "alert": bool(decision.get("alert", False)),
            "elapsed_ms": timer.elapsed_ms(),
        }
