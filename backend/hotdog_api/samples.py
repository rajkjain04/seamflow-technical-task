"""The six curated sample images, identified by the SHA-256 of their exact file bytes.

The files are `frontend/public/samples/<slug>.jpg`. A sample tile and `scripts/seed.sh` both post those
bytes unchanged, so the hash of the raw upload tells a real sample from anything that merely claims to
be one. The landing page shows only records marked `sample`, so that mark has to be earned here and is
never taken from the client. `tests/test_samples.py` recomputes these from the files.
"""

import hashlib

SAMPLE_SHA256_BY_SLUG: dict[str, str] = {
    "hotdog-classic": "adeca5709d29ba8c5a94d617a34e22bc164a94a2f2a34371ffb9903dab09f371",
    "hotdog-chili": "ad0bf8188ec56cf10c3b13436bde6a903b9fd0424a45205c9d5214a35df55524",
    "hotdog-loaded": "d5ff36593a9f65de0e4a5e3533686f1db9c2a8e82e6f13dd75f1cd8ee541e29c",
    "corn-dog": "71c5f26fe9aabb9115d84aeb48e84637c7ecf95a7eab42e5423a5282af0737a2",
    "pizza": "0212268773827b3a2e97340107e433522ad50de4b5d529173b6faebae2a5ea8d",
    "shoe": "1a4b93d1152406f742feca533d9a0dd3fc865551694e89632162020b30eb21d4",
}
SAMPLE_SHA256: frozenset[str] = frozenset(SAMPLE_SHA256_BY_SLUG.values())


def is_sample(raw: bytes) -> bool:
    """True only for the exact bytes of one of the six sample files."""
    return hashlib.sha256(raw).hexdigest() in SAMPLE_SHA256
