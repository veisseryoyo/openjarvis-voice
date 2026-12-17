#!/usr/bin/env bash
# Developer-only synthetic input. Never uses the default host audio server.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
: "${JARVIS_APP_ROOT:?Set staged app runtime directory}"
: "${JARVIS_TEST_OLLAMA:?Set a developer Ollama executable path}"
: "${JARVIS_TEST_OLLAMA_MODELS:?Set developer Ollama model directory}"
: "${JARVIS_FIREFOX:?Set the developer Firefox executable path}"
: "${JARVIS_GECKODRIVER:?Set the developer geckodriver executable path}"
: "${LOCAL_SPEECH_PYTHON:?Set verified speech Python path}"
: "${LOCAL_SPEECH_MODELS:?Set verified speech models}"
: "${JARVIS_FIREFOX_MIC_WAV:?Set a synthetic English WAV containing 'what can we work on today'}"
exec unshare -Urnpf --mount-proc bash <<'FIXTURE'
set -euo pipefail
ip link set lo up
work=$(mktemp -d /tmp/jarvis-virtual-pulse.XXXXXX)
engine= app= audio=
cleanup(){
 local code=$?
 trap - EXIT
 if (( code )); then
  for log in pulse app ollama; do [[ ! -f $work/$log.log ]] || tail -20 "$work/$log.log"; done
 fi
 for pid in "$engine" "$app" "$audio"; do
  if [[ -n $pid ]]; then kill "$pid" 2>&1 || true; wait "$pid" || true; fi
 done
 rm -rf -- "$work"
 exit "$code"
}
trap cleanup EXIT
export OLLAMA_HOST=127.0.0.1:11435 OLLAMA_MODELS="$JARVIS_TEST_OLLAMA_MODELS" OLLAMA_NO_CLOUD=1 OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1 OLLAMA_CONTEXT_LENGTH=2048 OLLAMA_KEEP_ALIVE=0s
"$JARVIS_TEST_OLLAMA" serve > "$work/ollama.log" 2>&1 & engine=$!
port=8172
(cd "$JARVIS_APP_ROOT"; export PORT="$port" APP_ORIGIN="http://localhost:$port" LOCAL_LLM_MODEL=qwen3:0.6b; exec node serve.js) > "$work/app.log" 2>&1 & app=$!
export PULSE_RUNTIME_PATH="$work" PULSE_SERVER="unix:$work/socket" PULSE_SINK=jarvis_fixture_sink PULSE_SOURCE=jarvis_fixture_input
pulseaudio -n --daemonize=no --exit-idle-time=-1 \
 -L "module-native-protocol-unix socket=$work/socket auth-anonymous=1" \
 -L "module-null-sink sink_name=$PULSE_SINK rate=48000 channels=1" \
 -L "module-remap-source master=$PULSE_SINK.monitor source_name=$PULSE_SOURCE" > "$work/pulse.log" 2>&1 & audio=$!
for ((n=0;n<60;n++)); do [[ -S $work/socket ]] && break; sleep .1; done
[[ -S $work/socket ]]
pactl set-default-source "$PULSE_SOURCE"
pactl set-default-sink "$PULSE_SINK"
for ((n=0;n<40;n++)); do
 if curl --noproxy '*' -fsS "http://localhost:$port/config.json" 2> "$work/check.log" | jq -e '.localModelStatus=="configured" and .localSpeechAvailable' > "$work/ready"; then break; fi
 sleep .2
done
[[ $(cat "$work/ready") == true ]]
python3 tests/firefox-local.py "$port"
FIXTURE
