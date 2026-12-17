#!/usr/bin/env bash
# Build and test committed source without reusing a working tree or its dependencies.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
if (( $# > 1 )) || [[ ${1-} == --help ]]; then
 printf 'Usage: bash tests/source-archive-smoke.sh [commit]\nSet JARVIS_ARCHIVE_NPM_OFFLINE=1 to use only the existing npm cache.\n'
 [[ ${1-} == --help ]]; exit $?
fi
revision=$(git rev-parse --verify --end-of-options "${1:-HEAD}^{commit}")
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
git archive --format=zip --prefix=openjarvis-voice/ --output="$work/source.zip" "$revision"
python3 tests/check-source-zip.py "$work/source.zip" "$revision"
unzip -q "$work/source.zip" -d "$work"
cd "$work/openjarvis-voice"
for excluded in .git .env .env.lan node_modules tls models public/app.js; do
 if [[ -e $excluded || -L $excluded ]]; then printf 'Unexpected file in source archive: %s\n' "$excluded" >&2; exit 1; fi
done
for required in .env.example .env.lan.example Dockerfile compose.yaml compose.lan.yaml speech/download-models.sh; do
 [[ -f $required ]] || { printf 'Missing source archive file: %s\n' "$required" >&2; exit 1; }
done
npm_flags=(--no-audit --no-fund)
if [[ ${JARVIS_ARCHIVE_NPM_OFFLINE:-0} == 1 ]]; then npm_flags+=(--offline); fi
npm ci "${npm_flags[@]}"
npm run build
npm test
printf 'PASS: clean ZIP install, build and tests for commit %s. No Docker image or hardware was used.\n' "$revision"
