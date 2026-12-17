#!/usr/bin/env bash
# Runs on Linux with unprivileged user/network namespaces, curl, openssl, iproute2.
set -euo pipefail
cd "$(dirname "$0")/.."
exec unshare -Urn bash -c '
set -euo pipefail
ip link set lo up
ip addr add 192.168.123.50/24 dev lo
ip addr add 10.5.6.7/24 dev lo
base=$(mktemp -d)
trap '\''if [[ -n "${pid:-}" ]]; then kill "$pid" || true; fi; rm -rf "$base"'\'' EXIT
openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 1 -subj /CN=jarvis.example.test -addext subjectAltName=DNS:jarvis.example.test -keyout "$base/key.pem" -out "$base/cert.pem" 2>"$base/openssl.log"
node scripts/check-lan-certificate.mjs https://jarvis.example.test:8196 "$base/cert.pem" "$base/key.pem"
(
 cd "${JARVIS_APP_ROOT:-.}"
 export JARVIS_LAN=1 HOST=192.168.123.50 PORT=8196 LAN_CIDR=192.168.123.0/24 APP_ORIGIN=https://jarvis.example.test:8196 LAN_USER=jarvis LAN_PASSWORD=sample-test-password-no-real-use TLS_CERT_PATH="$base/cert.pem" TLS_KEY_PATH="$base/key.pem" JARVIS_DEMO=1
 exec node serve.js
) >"$base/server.log" 2>&1 &
pid=$!
for i in {1..30}; do grep -q "OpenJarvis API Edition:" "$base/server.log" && break; sleep .1; done
cat "$base/server.log"
req(){ curl --noproxy "*" --silent --show-error --cacert "$base/cert.pem" --resolve jarvis.example.test:8196:192.168.123.50 --write-out "%{http_code}" --output "$base/body" "$@" https://jarvis.example.test:8196/healthz; }
[[ $(req) == 401 ]]
[[ $(req --user jarvis:bad) == 401 ]]
[[ $(req --user jarvis:sample-test-password-no-real-use) == 200 ]]
grep -q "ok" "$base/body"
[[ $(req --interface 10.5.6.7 --user jarvis:sample-test-password-no-real-use) == 403 ]]
[[ $(req --header "Host: different.example.test" --user jarvis:sample-test-password-no-real-use) == 421 ]]
printf "%s\n" "Verified trusted HTTPS, required login, rejection of wrong credentials, out-of-subnet client, and wrong host on a simulated LAN."
'
