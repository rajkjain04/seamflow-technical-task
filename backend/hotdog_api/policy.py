"""The model proposes; versioned, pure code decides. The verdict always comes from the criteria."""

from dataclasses import dataclass
from typing import Literal

from hotdog_api.schema import Classification

POLICY_VERSION = "policy-v2"
Verdict = Literal["hot_dog", "not_hot_dog"]


@dataclass(frozen=True)
class Decision:
    verdict: Verdict
    # False when the model's own is_hot_dog disagreed with its criteria. Stored and logged, never shown.
    consistent: bool
    policy_version: str = POLICY_VERSION


def evaluate(c: Classification) -> Decision:
    k = c.criteria
    all_met = k.real_food.met and k.sausage.met and k.split_bun.met and k.assembled.met
    return Decision(verdict="hot_dog" if all_met else "not_hot_dog", consistent=all_met == c.is_hot_dog)
