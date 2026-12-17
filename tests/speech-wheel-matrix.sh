#!/usr/bin/env bash
# Developer-only. Downloads binary wheels from PyPI; does not install them.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
python=${JARVIS_MATRIX_PYTHON:-python3}
for arch in x86_64 aarch64; do
 platforms=()
 for ((minor=36;minor>=17;minor--)); do
  platforms+=(--platform "manylinux_2_${minor}_$arch")
 done
 platforms+=(--platform "manylinux2014_$arch")
 mkdir -- "$work/$arch"
 if ! "$python" -m pip --isolated --disable-pip-version-check download \
  --no-input --timeout 15 --retries 1 --index-url https://pypi.org/simple \
  --only-binary=:all: --implementation cp --python-version 3.11 --abi cp311 \
  "${platforms[@]}" --dest "$work/$arch" -r speech/requirements.txt >"$work/$arch.log" 2>&1; then
  cat "$work/$arch.log" >&2
  exit 1
 fi
 printf 'Python 3.11, %s: resolved binary wheels including:\n' "$arch"
 printf '%s\n' "$work/$arch"/*.whl | sed 's|.*/||' | grep -E '^(piper_tts|pywhispercpp|onnxruntime)-'
done
printf 'Wheel resolution only. No Docker build or foreign-architecture execution was performed.\n'
