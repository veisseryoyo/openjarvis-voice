#!/usr/bin/env bash
# Isolated Linux namespace. Execute the generated backend start command with fixture files.
set -euo pipefail
: "${JARVIS_STORE_APP:?Set the generated app folder with a locked runtime build}"
work=$(mktemp -d)
child=''
cleanup(){
 if [[ -n $child ]]; then kill -KILL "$child" 2>"$work/cleanup.log" || true; wait "$child" 2>"$work/wait.log" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
ip link set lo up
ip addr add 192.168.123.50/24 dev lo
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 1 \
  -subj /CN=jarvis-test.invalid -addext 'subjectAltName=IP:192.168.123.50' \
  -keyout "$work/key.pem" -out "$work/cert.pem" > "$work/cert.log" 2>&1
command_file="$work/start"
python3 - "$JARVIS_STORE_APP/docker-compose.yml" "$work/jarvis.env" > "$command_file" <<'PY'
import shlex, sys, yaml
with open(sys.argv[1]) as source:
    command = yaml.safe_load(source)['services']['jarvis']['command']
assert command[:2] == ['sh', '-c']
assert command[2].count('/config/jarvis.env') == 2
print(command[2].replace('/config/jarvis.env', shlex.quote(sys.argv[2])))
PY
cd -- "$JARVIS_STORE_APP/hooks/runtime-0.5.17"
export JARVIS_LAN=1 HOST=127.0.0.1 PORT=8196
bash "$command_file" | grep -Fx 'Finish private Jarvis setup before starting the voice server.'
cat > "$work/jarvis.env" <<CONFIG
APP_ORIGIN=https://192.168.123.50:8240
HOST=192.168.123.50
PORT=8240
LAN_CIDR=192.168.123.0/24
LAN_USER=fixture
LAN_PASSWORD=fixture-only-private-password
TLS_CERT_PATH=$work/cert.pem
TLS_KEY_PATH=$work/key.pem
CONFIG
bash "$command_file" > "$work/server.log" 2>&1 & child=$!
for _ in {1..36}; do
 if grep -q 'OpenJarvis API Edition: https://192.168.123.50:8240' "$work/server.log"; then break; fi
 sleep .1
done
grep -Fq 'OpenJarvis API Edition: https://192.168.123.50:8240' "$work/server.log" || { cat "$work/server.log"; exit 1; }
base=https://192.168.123.50:8240
[[ $(curl --noproxy '*' --cacert "$work/cert.pem" -sS -o "$work/unauth" -w '%{http_code}' "$base/healthz") == 401 ]]
curl --noproxy '*' --cacert "$work/cert.pem" -fsS -u 'fixture:fixture-only-private-password' "$base/config.json" | jq -e '.version=="0.5.17" and .voiceModel=="qwen3:0.6b"'
printf 'Packaged startup refused a missing config, honored its LAN host and port over image defaults, and required login. No Docker engine used.\n'
