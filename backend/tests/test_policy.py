import pytest

from hotdog_api.policy import POLICY_VERSION, evaluate
from tests.helpers import classification

CRITERIA = ("real_food", "sausage", "split_bun", "assembled")


def test_all_four_criteria_met_is_a_hot_dog() -> None:
    decision = evaluate(classification())
    assert decision.verdict == "hot_dog"
    assert decision.consistent is True
    assert decision.policy_version == POLICY_VERSION


@pytest.mark.parametrize("failing", CRITERIA)
def test_any_single_failing_criterion_is_not_a_hot_dog(failing: str) -> None:
    decision = evaluate(classification(**{failing: False}))
    assert decision.verdict == "not_hot_dog"
    assert decision.consistent is True


def test_nothing_met_is_not_a_hot_dog() -> None:
    nothing = dict.fromkeys(CRITERIA, False)
    assert evaluate(classification(**nothing)).verdict == "not_hot_dog"


def test_the_criteria_win_when_the_model_says_hot_dog_but_one_fails() -> None:
    decision = evaluate(classification(split_bun=False, is_hot_dog=True))
    assert decision.verdict == "not_hot_dog"
    assert decision.consistent is False


def test_the_criteria_win_when_the_model_says_not_hot_dog_but_all_are_met() -> None:
    decision = evaluate(classification(is_hot_dog=False))
    assert decision.verdict == "hot_dog"
    assert decision.consistent is False
