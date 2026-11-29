"""Builders shared by the tests: images made with Pillow and model outputs made by hand."""

import io

from PIL import Image

from hotdog_api.schema import Classification


def jpeg_bytes(size: tuple[int, int] = (800, 600), colour: tuple[int, int, int] = (200, 120, 40)) -> bytes:
    out = io.BytesIO()
    Image.new("RGB", size, colour).save(out, "JPEG", quality=85)
    return out.getvalue()


def png_bytes(size: tuple[int, int] = (800, 600), mode: str = "RGBA") -> bytes:
    out = io.BytesIO()
    Image.new(mode, size, (10, 200, 10, 0) if mode == "RGBA" else (10, 200, 10)).save(out, "PNG")
    return out.getvalue()


def noisy_jpeg_bytes(size: tuple[int, int] = (1600, 1200)) -> bytes:
    """A JPEG of random noise: well over 1 MB, under the 4 MB limit."""
    import os

    out = io.BytesIO()
    Image.frombytes("RGB", size, os.urandom(size[0] * size[1] * 3)).save(out, "JPEG", quality=95)
    return out.getvalue()


def classification(
    *,
    real_food: bool = True,
    sausage: bool = True,
    split_bun: bool = True,
    assembled: bool = True,
    is_hot_dog: bool | None = None,
    content_safety: str = "ok",
) -> Classification:
    met = {"real_food": real_food, "sausage": sausage, "split_bun": split_bun, "assembled": assembled}
    return Classification.model_validate(
        {
            "description": "A cooked sausage in a split bun on a white plate.",
            "subject": "Hot dog with mustard",
            "is_food": real_food,
            "criteria": {name: {"met": value, "evidence": f"{name} evidence"} for name, value in met.items()},
            "is_hot_dog": all(met.values()) if is_hot_dog is None else is_hot_dog,
            "explanation": "All four criteria are met.",
            "confidence": "high",
            "content_safety": content_safety,
        }
    )
