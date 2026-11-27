from agents.perception_agent import PerceptionAgent
from agents.intent_agent import IntentAgent
from agents.reasoning_agent import ReasoningAgent
from agents.delivery_agent import DeliveryAgent
from source.context_memory import SessionBuffer
from source.telemetry_logger import StepTimer

class FreeAiPipeline:
    def __init__(self):
        self.perception = PerceptionAgent()
        self.intent = IntentAgent()
        self.reasoning = ReasoningAgent()
        self.delivery = DeliveryAgent()
        self.memory = SessionBuffer()

    def handle(self, user_input: str) -> dict:
        timer = StepTimer()
        prev_user = self.memory.last_user_message()
        self.memory.add_turn("user", user_input)
        p = self.perception.perceive(user_input)
        i = self.intent.classify(p)
        r = self.reasoning.reason(p, i, history_prev_user=prev_user)
        out = self.delivery.deliver(r, timer)
        self.memory.add_turn("assistant", out["text"])
        return out
