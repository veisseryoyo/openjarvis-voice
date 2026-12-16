#!/bin/bash
set -e -o pipefail
if [ "$#" -ne 3 ]; then
  printf '%s\n' 'Usage: make-fixtures.sh OUT_DIR PIPER_COMMAND PIPER_MODEL' >&2
  exit 2
fi
base=$1
piper=$2
model=$3
mkdir -p "$base"
if [ -e "$base/positive.wav" ]; then
  printf '%s\n' 'Choose an empty output directory.' >&2
  exit 2
fi
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
synth(){ printf '%s\n' "$2" | "$piper" -m "$model" --length-scale "$3" -f "$scratch/temp.wav"; ffmpeg -nostdin -loglevel error -y -i "$scratch/temp.wav" -af 'adelay=800:all=1,apad=pad_dur=1.2' -ar 16000 -ac 1 -c:a pcm_s16le "$base/$1.wav"; }
synth positive 'Hey Jarvis.' 1.00
synth positive-fast 'Hey Jarvis, are you there?' 0.83
synth positive-quiet 'Hey Jarvis. Turn on the lights.' 1.15
ffmpeg -nostdin -loglevel error -y -i "$base/positive-quiet.wav" -af 'volume=0.20' -c:a pcm_s16le "$scratch/temp-quiet.wav"
mv "$scratch/temp-quiet.wav" "$base/positive-quiet.wav"
synth negative-hello 'Hello Jarvis, what can we work on today?' 1.00
synth negative-jarvis 'Jarvis. That is just a name.' 0.96
synth negative-harvest 'Hey harvest season is coming.' 1.08
synth negative-other 'Hey, can you check my calendar?' 1.00
ffmpeg -nostdin -loglevel error -y -f lavfi -i 'anoisesrc=amplitude=0.04:duration=7:sample_rate=16000:seed=127' -ac 1 -c:a pcm_s16le "$base/negative-noise.wav"
rm -f "$scratch/temp.wav"
