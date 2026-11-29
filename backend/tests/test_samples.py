"""The sample allowlist: it must match the files the frontend serves, byte for byte."""

import hashlib
import re
from pathlib import Path

import pytest

from hotdog_api import samples
from tests.helpers import jpeg_bytes

SAMPLES_DIR = Path(__file__).resolve().parents[2] / "frontend" / "public" / "samples"
needs_sample_files = pytest.mark.skipif(
    not SAMPLES_DIR.is_dir(), reason="frontend/public/samples is not in this checkout"
)


def test_the_allowlist_is_six_distinct_sha256_hashes() -> None:
    assert len(samples.SAMPLE_SHA256_BY_SLUG) == 6
    assert len(samples.SAMPLE_SHA256) == 6
    assert all(re.fullmatch(r"[a-f0-9]{64}", digest) for digest in samples.SAMPLE_SHA256)
    assert frozenset(samples.SAMPLE_SHA256_BY_SLUG.values()) == samples.SAMPLE_SHA256


@needs_sample_files
def test_the_allowlist_matches_the_files_the_frontend_serves() -> None:
    """If a sample image is replaced, this fails until `samples.py` is updated: the list cannot drift."""
    on_disk = {
        slug: hashlib.sha256((SAMPLES_DIR / f"{slug}.jpg").read_bytes()).hexdigest()
        for slug in samples.SAMPLE_SHA256_BY_SLUG
    }
    assert on_disk == samples.SAMPLE_SHA256_BY_SLUG


@needs_sample_files
def test_there_is_no_sample_file_missing_from_the_allowlist() -> None:
    slugs = {path.stem for path in SAMPLES_DIR.glob("*.jpg")}
    assert slugs == set(samples.SAMPLE_SHA256_BY_SLUG)


@needs_sample_files
def test_only_the_exact_bytes_count() -> None:
    raw = (SAMPLES_DIR / "shoe.jpg").read_bytes()
    assert samples.is_sample(raw)
    assert not samples.is_sample(raw + b"\x00")  # one byte more is a different image
    assert not samples.is_sample(raw[:-1])


def test_other_images_are_not_samples() -> None:
    assert not samples.is_sample(jpeg_bytes())
    assert not samples.is_sample(b"")
