#!/bin/bash
set -e -o pipefail
if [ "$#" -ne 3 ]; then printf '%s\n' 'Usage: make-playback-fixtures.sh OUT_DIR PIPER_COMMAND PIPER_MODEL' >&2; exit 2; fi
base=$1
piper=$2
model=$3
mkdir -p "$base"
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
synth(){
 local output="$base/$1.wav"
 if [ -e "$output" ] || [ -L "$output" ]; then printf 'Fixture already exists: %s\n' "$1" >&2; exit 2; fi
 printf '%s\n' "$2" | "$piper" -m "$model" --length-scale "$3" -f "$scratch/temp.wav"
 # Intentionally simple speaker-like filtering/echo, not a measured room response.
 ffmpeg -nostdin -loglevel error -n -i "$scratch/temp.wav" -af 'highpass=f=160,lowpass=f=4200,aecho=0.8:0.7:70:0.25,adelay=800:all=1,apad=pad_dur=1.2' -ar 16000 -ac 1 -c:a pcm_s16le "$output"
}
synth negative-playback-exact 'Hey Jarvis. That is the phrase a listener might use.' 1.0
synth negative-playback-quote 'For a quick demo, you can say hey Jarvis to a voice assistant.' 0.95
synth negative-playback-hello 'Hello Jarvis, this is a recorded example.' 1.02
synth negative-playback-other 'Good evening. Your request was received.' 0.9
synth negative-playback-possessive "Hey Jarvis's microphone is on." 1.0
synth negative-playback-hyphenated 'Hey Jarvis-like voice assistant.' 1.0
