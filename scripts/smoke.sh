#!/usr/bin/env bash
# scripts/smoke.sh   run from the repo root; needs curl and jq
# usage: ./scripts/smoke.sh                       (production)
#        BASE=http://localhost:3000 ./scripts/smoke.sh
set -euo pipefail
BASE=${BASE:-https://hot-dog-audit.vercel.app}
SAMPLE=${SAMPLE:-frontend/public/samples/hotdog-classic.jpg}
[[ -f $SAMPLE ]] || { echo "FAIL sample image not found: $SAMPLE (run from the repo root)"; exit 1; }

page() {  # path, text that must appear
  local out code
  out=$(curl -sS --max-time 20 -w '\n%{http_code}' "$BASE$1")
  code=${out##*$'\n'}
  [[ $code == 200 ]] || { echo "FAIL $1: HTTP $code (401 or 302 means the Vercel login wall)"; return 1; }
  grep -qi -- "$2" <<<"$out" || { echo "FAIL $1: '$2' not found"; return 1; }
  echo "ok   $1"
}

page /          "HOTDOG"
page /classify  "Classify"
page /audit     "Audit log" || echo "skip /audit (not built yet)"

health=$(curl -sS --max-time 20 "$BASE/api/health")
jq -e '.ok == true and .db == "ok"' <<<"$health" >/dev/null || { echo "FAIL /api/health: $health"; exit 1; }
echo "ok   /api/health  commit=$(jq -r '.commit // "none" | .[0:7]' <<<"$health")"

# one real classification through the deployed function (cold start + model: allow 60 s)
resp=$(curl -sS --max-time 60 -F "image=@$SAMPLE" -F "source=smoke" "$BASE/api/classify")
id=$(jq -er '.id' <<<"$resp") || { echo "FAIL classify: $resp"; exit 1; }
[[ $(jq -r '.verdict' <<<"$resp") == hot_dog ]] || { echo "FAIL verdict, expected hot_dog: $resp"; exit 1; }
echo "ok   POST /api/classify  hot_dog"

rec=$(curl -sS --max-time 20 "$BASE/api/classifications/$id")
sha=$(jq -er '.image.sha256' <<<"$rec") || { echo "FAIL record: $rec"; exit 1; }
img=$(curl -sS --max-time 20 -o /dev/null -w '%{http_code} %{content_type}' "$BASE/api/images/$sha")
[[ $img == "200 image/jpeg" ]] || { echo "FAIL /api/images/$sha: $img"; exit 1; }
echo "ok   record and stored image"

page "$(jq -r '.result_url' <<<"$resp")" "Hot Dog"
echo "SMOKE PASSED $BASE record=$id"
