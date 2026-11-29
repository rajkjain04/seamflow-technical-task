"""The model's output schema. Field order is observe, judge, decide."""

from typing import Literal

from pydantic import BaseModel, ConfigDict

SCHEMA_VERSION = "result-v2"


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Criterion(_Strict):
    met: bool
    evidence: str


class Criteria(_Strict):
    real_food: Criterion
    sausage: Criterion
    split_bun: Criterion
    assembled: Criterion


class Classification(_Strict):
    description: str
    subject: str
    is_food: bool
    criteria: Criteria
    is_hot_dog: bool
    explanation: str
    confidence: Literal["high", "medium", "low"]
    content_safety: Literal["ok", "sensitive"]
