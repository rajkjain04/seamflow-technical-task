"""One vision-model call with a schema-constrained answer, then at most one attempt on the fallback model."""

import base64
import time
from dataclasses import dataclass
from typing import Literal

import anthropic
from pydantic import ValidationError

from hotdog_api.errors import ErrorCode
from hotdog_api.schema import Classification
from hotdog_api.settings import get_settings
from hotdog_api.standard import SYSTEM_PROMPT, USER_PROMPT

MAX_TOKENS = 8000  # a ceiling, not a target: thinking tokens count toward it
PRIMARY_TIMEOUT_S = 25.0  # the Python SDK takes seconds
FALLBACK_TIMEOUT_S = 20.0

_client: anthropic.AsyncAnthropic | None = None


def _get_client() -> anthropic.AsyncAnthropic:
    """Created on first use, so importing this module needs no environment."""
    global _client
    if _client is None:
        key = get_settings().anthropic_api_key
        if key is None:
            raise RuntimeError("ANTHROPIC_API_KEY is not set")
        _client = anthropic.AsyncAnthropic(api_key=key.get_secret_value(), max_retries=0)
    return _client


@dataclass(frozen=True)
class Attempt:
    model: str
    ok: bool
    latency_ms: int
    error: str | None = None


@dataclass(frozen=True)
class ClassifyOk:
    output: Classification
    model: str  # the model that served, not the one requested
    input_tokens: int
    output_tokens: int
    latency_ms: int
    attempts: list[Attempt]
    kind: Literal["ok"] = "ok"


@dataclass(frozen=True)
class ClassifyRefused:
    attempts: list[Attempt]
    kind: Literal["refused"] = "refused"


@dataclass(frozen=True)
class ClassifyFailed:
    reason: Literal["timeout", "unavailable"]
    attempts: list[Attempt]
    kind: Literal["failed"] = "failed"


ClassifyResult = ClassifyOk | ClassifyRefused | ClassifyFailed


def _ms(since: float) -> int:
    return round((time.perf_counter() - since) * 1000)


async def _call(model: str, jpeg: bytes, timeout_s: float) -> anthropic.types.ParsedMessage[Classification]:
    data = base64.standard_b64encode(jpeg).decode("ascii")
    content = [
        {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": data}},
        {"type": "text", "text": USER_PROMPT},
    ]
    client = _get_client().with_options(timeout=timeout_s)
    return await client.messages.parse(
        model=model,
        max_tokens=MAX_TOKENS,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": content}],
        output_config={"effort": get_settings().classifier_effort},
        output_format=Classification,  # the SDK sends the schema and validates the reply into it
    )


async def classify_image(jpeg: bytes) -> ClassifyResult:
    """`jpeg` is the sanitised JPEG exactly as stored: the bytes the model sees are the bytes on record."""
    settings = get_settings()
    attempts: list[Attempt] = []
    started = time.perf_counter()
    plan = (
        (settings.classifier_model, PRIMARY_TIMEOUT_S),
        (settings.classifier_fallback_model, FALLBACK_TIMEOUT_S),
    )
    for model, timeout_s in plan:
        t0 = time.perf_counter()
        try:
            msg = await _call(model, jpeg, timeout_s)
        except (anthropic.APIError, ValidationError) as exc:
            attempts.append(Attempt(model, False, _ms(t0), _error_label(exc)))
            if not _retryable(exc):
                break  # 400, 401, 402, 403: a second model will not help
            continue
        # HTTP 200 is not success: refusal and max_tokens arrive as stop reasons.
        if msg.stop_reason == "refusal":
            attempts.append(Attempt(model, False, _ms(t0), "refusal"))
            return ClassifyRefused(attempts)
        if msg.stop_reason != "end_turn" or msg.parsed_output is None:
            attempts.append(Attempt(model, False, _ms(t0), f"unusable_output:{msg.stop_reason}"))
            continue
        attempts.append(Attempt(model, True, _ms(t0)))
        return ClassifyOk(
            output=msg.parsed_output,
            model=msg.model,
            input_tokens=msg.usage.input_tokens,
            output_tokens=msg.usage.output_tokens,
            latency_ms=_ms(started),
            attempts=attempts,
        )
    reason = "timeout" if attempts and attempts[-1].error == "timeout" else "unavailable"
    return ClassifyFailed(reason, attempts)


def model_error_code(result: ClassifyRefused | ClassifyFailed) -> ErrorCode:
    """Maps a non-ok result to the API error code."""
    if result.kind == "refused":
        return ErrorCode.MODEL_REFUSED
    return ErrorCode.MODEL_TIMEOUT if result.reason == "timeout" else ErrorCode.MODEL_UNAVAILABLE


def _error_label(exc: Exception) -> str:
    # Most specific first: APITimeoutError is an APIConnectionError; RateLimitError is an APIStatusError.
    if isinstance(exc, anthropic.APITimeoutError):
        return "timeout"
    if isinstance(exc, anthropic.APIConnectionError):
        return "network"
    if isinstance(exc, anthropic.RateLimitError):
        return "rate_limited"
    if isinstance(exc, anthropic.APIStatusError):
        return f"http_{exc.status_code}"
    return f"unusable_output:{type(exc).__name__}"


# Connection errors include timeouts; InternalServerError is any 5xx; ValidationError is unusable output.
_RETRYABLE = (
    anthropic.APIConnectionError,
    anthropic.RateLimitError,
    anthropic.InternalServerError,
    ValidationError,
)


def _retryable(exc: Exception) -> bool:
    return isinstance(exc, _RETRYABLE)
