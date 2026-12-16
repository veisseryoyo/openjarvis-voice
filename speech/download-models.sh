#!/bin/sh
# Downloads open speech model files only. No credentials or audio are sent.
set -eu
here=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
models=${1:-"$here/../models"}
mkdir -p "$models"
fetch() {
  dest="$models/$1"
  if [ -f "$dest" ] && printf '%s  %s\n' "$2" "$dest" | sha256sum -c -; then return; fi
  tmp=$(mktemp "$models/.download.XXXXXXXX")
  trap 'rm -f "$tmp"' EXIT HUP INT TERM
  curl --fail --silent --show-error --location --max-time 180 "$3" -o "$tmp"
  printf '%s  %s\n' "$2" "$tmp" | sha256sum -c -
  mv -- "$tmp" "$dest"
  chmod 644 "$dest"
  trap - EXIT HUP INT TERM
}
fetch ggml-tiny.en.bin 921e4cf8686fdd993dcd081a5da5b6c365bfde1162e72b08d75ac75289920b1f https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.en.bin
fetch en_US-ljspeech-medium.onnx 6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22 https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx
fetch en_US-ljspeech-medium.onnx.json 141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860 https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx.json
