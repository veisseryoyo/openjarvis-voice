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
mkdir "$work/obstructed" "$work/obstructed/ggml-tiny.en.bin"
printf 'keep this\n' > "$work/obstructed/ggml-tiny.en.bin/sample"
before=$(stat -c %a "$work/obstructed/ggml-tiny.en.bin")
check_fails "$work/obstructed"
grep -Fq 'Existing path left alone' "$work/output"
if ./speech/download-models.sh "$work/obstructed" > "$work/output" 2>&1; then exit 1; fi
[[ ! -e $MODEL_CHECK_CURL_MARKER && $(stat -c %a "$work/obstructed/ggml-tiny.en.bin") == "$before" ]]
[[ $(cat "$work/obstructed/ggml-tiny.en.bin/sample") == 'keep this' ]]
mkdir "$work/linked"
ln -s "$work/obstructed/ggml-tiny.en.bin" "$work/linked/ggml-tiny.en.bin"
if ./speech/download-models.sh "$work/linked" > "$work/output" 2>&1; then exit 1; fi
[[ ! -e $MODEL_CHECK_CURL_MARKER && -L $work/linked/ggml-tiny.en.bin ]]
if [[ $# == 1 ]]; then
 ./speech/download-models.sh --verify-only "$1" > "$work/output"
 [[ $(grep -c 'checksum verified' "$work/output") == 3 ]]
 ./speech/download-models.sh "$1" > "$work/output"
 [[ $(grep -c 'checksum verified' "$work/output") == 3 ]]
 [[ ! -e $MODEL_CHECK_CURL_MARKER ]]
 export MODEL_CHECK_ASSETS="$(realpath -- "$1")"
 cat > "$work/bin/curl" <<'MOCK'
#!/bin/sh
set -eu
[ "$1" = '-q' ]
name=''
out=''
while [ "$#" -gt 0 ]; do
 case "$1" in
  https://huggingface.co/*) name=${1##*/} ;;
  -o) shift; out=$1 ;;
 esac
 shift
done
[ -n "$name" ] && [ -n "$out" ]
if [ "${MODEL_BAD_DOWNLOAD:-0}" = 1 ]; then printf 'bad download' > "$out"; exit 0; fi
cp -- "$MODEL_CHECK_ASSETS/$name" "$out"
MOCK
 if MODEL_BAD_DOWNLOAD=1 ./speech/download-models.sh "$work/model folder" > "$work/output" 2>&1; then exit 1; fi
 grep -Fq 'downloaded checksum did not match' "$work/output"
 [[ $(cat "$work/model folder/ggml-tiny.en.bin") == 'not the actual model' ]]
 if compgen -G "$work/model folder/.download.*"; then exit 1; fi
 ./speech/download-models.sh "$work/model folder" > "$work/output"
 [[ $(grep -c 'installed and checksum verified' "$work/output") == 3 ]]
 ./speech/download-models.sh --verify-only "$work/model folder"
fi
printf 'PASS: offline model checks preserved a directory and symlink, rejected a bad download and used atomic replacement with supplied checksum-verified assets if provided.\n'
