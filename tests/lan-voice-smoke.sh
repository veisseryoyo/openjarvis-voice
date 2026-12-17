#!/usr/bin/env bash
# Dedicated network namespace; this does not set up TLS or permissions on a real host.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
: "${JARVIS_TEST_OLLAMA:?Set a developer Ollama executable path}"
: "${JARVIS_TEST_OLLAMA_MODELS:?Set a directory with an already installed local model}"
: "${JARVIS_TEST_MIC_WAV:?Set a synthetic 48 kHz microphone fixture WAV}"
: "${LOCAL_SPEECH_PYTHON:?Set the development speech Python path}"
: "${LOCAL_SPEECH_MODELS:?Set verified local development speech models}"
exec unshare -Urn bash <<'SCRIPT'
set -euo pipefail
ip link set lo up
ip addr add 192.168.123.50/24 dev lo
work=$(mktemp -d)
pid=''
cleanup(){
 if [[ -n $pid ]]; then kill "$pid" 2>&1 || true; wait "$pid" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
export JARVIS_TEST_TLS_CERT="$work/cert.pem" JARVIS_TEST_TLS_KEY="$work/key.pem"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 1 -subj /CN=jarvis-fixture.invalid -addext 'subjectAltName=IP:192.168.123.50' -keyout "$JARVIS_TEST_TLS_KEY" -out "$JARVIS_TEST_TLS_CERT" >"$work/openssl.log" 2>&1
export NODE_EXTRA_CA_CERTS="$JARVIS_TEST_TLS_CERT"
# Chromium gets a test-only trust pin for this freshly generated fixture key.
export JARVIS_TEST_TLS_SPKI=$(openssl x509 -in "$JARVIS_TEST_TLS_CERT" -pubkey -noout | openssl pkey -pubin -outform DER | openssl dgst -sha256 -binary | openssl base64 -A)
export OLLAMA_HOST=127.0.0.1:11435 OLLAMA_MODELS="$JARVIS_TEST_OLLAMA_MODELS" OLLAMA_NO_CLOUD=1 OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1 OLLAMA_CONTEXT_LENGTH=2048 OLLAMA_KEEP_ALIVE=0s
"$JARVIS_TEST_OLLAMA" serve >"$work/ollama.log" 2>&1 & pid=$!
for i in {1..40}; do if curl --noproxy '*' -fsS --max-time 1 http://127.0.0.1:11435/api/tags >"$work/tags.json" 2>"$work/check.log"; then break;fi; sleep .15; done
test -s "$work/tags.json" || { cat "$work/check.log" "$work/ollama.log";exit 1; }
export JARVIS_TEST_HTTPS_LAN=1 JARVIS_FIRST_TURN_ONLY=1
for viewport in ${JARVIS_LAN_VIEWPORTS:-mobile desktop}; do
 export JARVIS_VIEWPORT="$viewport"
 node tests/voice-browser.cjs || { tail -30 "$work/ollama.log"; exit 1; }
done
SCRIPT
