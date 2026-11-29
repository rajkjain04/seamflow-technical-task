"""The model-call loop: fallback, refusal and failure paths, with the SDK call replaced. No network."""

import asyncio
from types import SimpleNamespace
from typing import Any

import anthropic
import httpx
import pytest

from hotdog_api import classify
from hotdog_api.errors import ErrorCode
from tests.helpers import classification

REQUEST = httpx.Request("POST", "https://api.anthropic.com/v1/messages")


def status_error(cls: type[anthropic.APIStatusError], status: int) -> anthropic.APIStatusError:
    return cls("boom", response=httpx.Response(status, request=REQUEST), body=None)


def message(stop_reason: str = "end_turn", parsed: Any = "default", model: str = "served-model") -> Any:
    return SimpleNamespace(
        stop_reason=stop_reason,
        parsed_output=classification() if parsed == "default" else parsed,
        model=model,
        usage=SimpleNamespace(input_tokens=2977, output_tokens=314),
    )


def run(monkeypatch: pytest.MonkeyPatch, *outcomes: Any) -> tuple[Any, list[tuple[str, float]]]:
    """Each outcome is a message to return or an exception to raise, in call order."""
    queue, calls = list(outcomes), []

    async def fake_call(model: str, jpeg: bytes, timeout_s: float) -> Any:
        calls.append((model, timeout_s))
        outcome = queue.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    monkeypatch.setattr(classify, "_call", fake_call)
    return asyncio.run(classify.classify_image(b"jpeg")), calls


def test_the_primary_model_answers(monkeypatch: pytest.MonkeyPatch) -> None:
    result, calls = run(monkeypatch, message())
    assert result.kind == "ok"
    assert (result.model, result.input_tokens, result.output_tokens) == ("served-model", 2977, 314)
    assert calls == [("claude-opus-5-5", 25.0)]
    assert [a.ok for a in result.attempts] == [True]


def test_a_timeout_falls_back_to_the_second_model(monkeypatch: pytest.MonkeyPatch) -> None:
    result, calls = run(monkeypatch, anthropic.APITimeoutError(request=REQUEST), message(model="fallback"))
    assert result.kind == "ok"
    assert result.model == "fallback"
    assert calls == [("claude-opus-5-5", 25.0), ("claude-sonnet-5-5", 20.0)]
    assert [(a.ok, a.error) for a in result.attempts] == [(False, "timeout"), (True, None)]


def test_two_timeouts_are_a_model_timeout(monkeypatch: pytest.MonkeyPatch) -> None:
    timeout = anthropic.APITimeoutError(request=REQUEST)
    result, calls = run(monkeypatch, timeout, timeout)
    assert result.kind == "failed"
    assert len(calls) == 2
    assert classify.model_error_code(result) is ErrorCode.MODEL_TIMEOUT


def test_rate_limit_then_server_error_is_unavailable(monkeypatch: pytest.MonkeyPatch) -> None:
    result, calls = run(
        monkeypatch,
        status_error(anthropic.RateLimitError, 429),
        status_error(anthropic.InternalServerError, 500),
    )
    assert len(calls) == 2
    assert [a.error for a in result.attempts] == ["rate_limited", "http_500"]
    assert classify.model_error_code(result) is ErrorCode.MODEL_UNAVAILABLE


@pytest.mark.parametrize(
    ("cls", "status"),
    [
        (anthropic.BadRequestError, 400),
        (anthropic.AuthenticationError, 401),
        (anthropic.PermissionDeniedError, 403),
    ],
)
def test_a_client_error_is_not_retried_on_the_second_model(
    monkeypatch: pytest.MonkeyPatch, cls: type[anthropic.APIStatusError], status: int
) -> None:
    result, calls = run(monkeypatch, status_error(cls, status))
    assert len(calls) == 1
    assert result.attempts[0].error == f"http_{status}"
    assert classify.model_error_code(result) is ErrorCode.MODEL_UNAVAILABLE


def test_a_refusal_is_final_and_never_a_verdict(monkeypatch: pytest.MonkeyPatch) -> None:
    result, calls = run(monkeypatch, message(stop_reason="refusal", parsed=None))
    assert result.kind == "refused"
    assert len(calls) == 1
    assert classify.model_error_code(result) is ErrorCode.MODEL_REFUSED


def test_unusable_output_tries_the_second_model(monkeypatch: pytest.MonkeyPatch) -> None:
    result, calls = run(monkeypatch, message(stop_reason="max_tokens", parsed=None), message())
    assert result.kind == "ok"
    assert len(calls) == 2
    assert result.attempts[0].error == "unusable_output:max_tokens"


def test_unusable_output_twice_is_unavailable(monkeypatch: pytest.MonkeyPatch) -> None:
    result, _ = run(monkeypatch, message(parsed=None), message(stop_reason="max_tokens", parsed=None))
    assert result.kind == "failed"
    assert classify.model_error_code(result) is ErrorCode.MODEL_UNAVAILABLE
