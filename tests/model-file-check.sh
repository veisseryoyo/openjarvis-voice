#!/usr/bin/env bash
# Exercise only offline checks. Pass verified assets as an optional argument.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/bin" "$work/model folder"
cat > "$work/bin/curl" <<'MOCK'
#!/bin/sh
printf 'unexpected curl call\n' >&2
: > "$MODEL_CHECK_CURL_MARKER"
exit 99
MOCK
chmod +x "$work/bin/curl"
export PATH="$work/bin:$PATH" MODEL_CHECK_CURL_MARKER="$work/curl-called"
check_fails(){
 local status=0
 ./speech/download-models.sh --verify-only "$1" > "$work/output" 2>&1 || status=$?
 [[ $status == 1 ]]
}
check_fails "$work/not-created"
[[ ! -e $work/not-created ]]
[[ $(grep -c 'checksum mismatch' "$work/output") == 3 ]]
printf 'not the actual model\n' > "$work/model folder/ggml-tiny.en.bin"
check_fails "$work/model folder"
grep -Fq 'ggml-tiny.en.bin: missing, unreadable, or checksum mismatch.' "$work/output"
[[ $(cat "$work/model folder/ggml-tiny.en.bin") == 'not the actual model' ]]
[[ ! -e $MODEL_CHECK_CURL_MARKER ]]
if [[ $# == 1 ]]; then
 ./speech/download-models.sh --verify-only "$1" > "$work/output"
 [[ $(grep -c 'checksum verified' "$work/output") == 3 ]]
 ./speech/download-models.sh "$1" > "$work/output"
 [[ $(grep -c 'checksum verified' "$work/output") == 3 ]]
 [[ ! -e $MODEL_CHECK_CURL_MARKER ]]
fi
printf 'PASS: offline model checks covered missing and damaged files without writes; supplied valid assets were checked if provided.\n'
