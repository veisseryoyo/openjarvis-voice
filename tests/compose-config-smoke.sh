#!/usr/bin/env bash
# Renders committed Compose profiles with sample env only. Does not start Docker.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
root=$PWD
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp compose.yaml compose.lan.yaml "$work/"
cp .env.example "$work/.env"
cp .env.lan.example "$work/.env.lan"
chmod 600 "$work/.env" "$work/.env.lan"
cd "$work"
if [[ -n ${JARVIS_COMPOSE_BIN:-} ]]; then
 [[ $JARVIS_COMPOSE_BIN = /* && -x $JARVIS_COMPOSE_BIN ]] || { printf 'Pass the full path to an installed Docker Compose CLI.\n' >&2; exit 2; }
 cli=("$JARVIS_COMPOSE_BIN")
else cli=(docker compose); fi
for profile in compose.yaml compose.lan.yaml; do
 env -i PATH="$PATH" HOME="$HOME" "${cli[@]}" -f "$profile" config --format json > "$work/rendered.json"
 node "$root/tests/fixtures/compose-profile-contract.mjs" "$profile" "$work/rendered.json"
done
printf 'Both Compose profiles rendered successfully. No daemon or containers were started.\n'
