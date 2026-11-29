#!/usr/bin/env bash
# scripts/seed.sh   run from the repo root; needs curl and jq
# usage: ./scripts/seed.sh [slug ...]            (production)
#        BASE=http://localhost:3000 ./scripts/seed.sh
# Posts sample images through the real endpoint, so every seeded record is a genuine classification.
set -euo pipefail
BASE=${BASE:-https://hot-dog-audit.vercel.app}
DIR=${DIR:-frontend/public/samples}
if [[ $# -gt 0 ]]; then slugs=("$@"); else slugs=(hotdog-classic corn-dog pizza multi-dish hotdog-illustration shoe); fi

for s in "${slugs[@]}"; do
  [[ -f $DIR/$s.jpg ]] || { echo "FAIL $s: $DIR/$s.jpg not found"; continue; }
  resp=$(curl -sS --max-time 60 -F "image=@$DIR/$s.jpg" -F "source=sample" "$BASE/api/classify")
  v=$(jq -er '.verdict' <<<"$resp") && echo "ok   $s  $v  $BASE$(jq -r '.result_url' <<<"$resp")" || echo "FAIL $s: $resp"
  sleep 1
done
