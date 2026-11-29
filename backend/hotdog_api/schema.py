"""The model's output schema. Field order is observe, judge, decide.

Every field is required. No optional fields, no numeric or length constraints (limits are stated in the
prompt), and no field named `reasoning` or `steps`.
"""

from typing import Literal

from pydantic import BaseModel, ConfigDict

SCHEMA_VERSION = "result-v2"


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")  # emits additionalProperties: false


class Criterion(_Strict):
    met: bool
    evidence: str  # the visible cue the judgement rests on


class Criteria(_Strict):
    real_food: Criterion
    sausage: Criterion
    split_bun: Criterion
    assembled: Criterion


class Classification(_Strict):
    description: str  # 1-2 sentences: what is visible
    subject: str  # short label: "Hot dog with mustard", "Pepperoni pizza", "Running shoe"
    is_food: bool
    criteria: Criteria
    is_hot_dog: bool
    explanation: str  # one sentence naming the deciding criterion
    confidence: Literal["high", "medium", "low"]
    content_safety: Literal["ok", "sensitive"]  # gates public thumbnails
