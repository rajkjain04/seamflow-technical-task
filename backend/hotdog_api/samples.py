"""The six curated sample images, identified by the SHA-256 of their exact file bytes.

The files are `frontend/public/samples/<slug>.jpg`. A sample tile and `scripts/seed.sh` both post those
bytes unchanged, so the hash of the raw upload tells a real sample from anything that merely claims to
be one. The landing page shows only records marked `sample`, so that mark has to be earned here and is
never taken from the client. `tests/test_samples.py` recomputes these from the files.
"""

import hashlib

SAMPLE_SHA256_BY_SLUG: dict[str, str] = {
    "hotdog-classic": "adeca5709d29ba8c5a94d617a34e22bc164a94a2f2a34371ffb9903dab09f371",
    "corn-dog": "71c5f26fe9aabb9115d84aeb48e84637c7ecf95a7eab42e5423a5282af0737a2",
    "pizza": "0212268773827b3a2e97340107e433522ad50de4b5d529173b6faebae2a5ea8d",
    "multi-dish": "d2b25c884b5125f04dddc15ce678d14c9e4d07e154a68ef4c9f216849b1dcaaa",
    "hotdog-illustration": "3968c08daf086e4575a2385f350cef2ecb80c46d915cb0010dd2521cba64f921",
    "shoe": "1a4b93d1152406f742feca533d9a0dd3fc865551694e89632162020b30eb21d4",
}
SAMPLE_SHA256: frozenset[str] = frozenset(SAMPLE_SHA256_BY_SLUG.values())


def is_sample(raw: bytes) -> bool:
    """True only for the exact bytes of one of the six sample files."""
    return hashlib.sha256(raw).hexdigest() in SAMPLE_SHA256
