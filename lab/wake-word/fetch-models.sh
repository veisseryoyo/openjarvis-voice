#!/bin/bash
# Optional upstream models. Fetches only weights; never audio or credentials.
set -euo pipefail
if [ "$#" -ne 1 ]; then echo 'Usage: fetch-models.sh OUT_DIR' >&2; exit 2; fi
out=$1
mkdir -p "$out"
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
base=https://github.com/dscripka/openWakeWord/releases/download/v0.5.1
get(){
  curl --fail --silent --show-error --location --proto '=https' --max-time 60 "$base/$1" -o "$scratch/$1"
  printf '%s  %s\n' "$2" "$scratch/$1" | sha256sum -c -
  mv -- "$scratch/$1" "$out/$1"
}
get embedding_model.onnx 70d164290c1d095d1d4ee149bc5e00543250a7316b59f31d056cff7bd3075c1f
get hey_jarvis_v0.1.onnx 94a13cfe60075b132f6a472e7e462e8123ee70861bc3fb58434a73712ee0d2cb
get melspectrogram.onnx ba2b0e0f8b7b875369a2c89cb13360ff53bac436f2895cced9f479fa65eb176f
