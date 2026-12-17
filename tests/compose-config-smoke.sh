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
# Use an invented value only; do not read the checkout's real dotenv files.
sed -i "/^LAN_PASSWORD=/d" "$work/.env.lan"
cat >> "$work/.env.lan" <<'TEST_PASSWORD'
LAN_PASSWORD='fixture-$SAMPLE_VARIABLE-#-literal'
TEST_PASSWORD
chmod 600 "$work/.env" "$work/.env.lan"
cd "$work"
if [[ -n ${JARVIS_COMPOSE_BIN:-} ]]; then
 [[ $JARVIS_COMPOSE_BIN = /* && -x $JARVIS_COMPOSE_BIN ]] || { printf 'Pass the full path to an installed Docker Compose CLI.\n' >&2; exit 2; }
 cli=("$JARVIS_COMPOSE_BIN")
else cli=(docker compose); fi
for model in qwen3:0.6b qwen3:1.7b; do
 if [[ $model == qwen3:1.7b ]]; then
  sed -i 's/^LOCAL_LLM_MODEL=qwen3:0\.6b$/LOCAL_LLM_MODEL=qwen3:1.7b/' .env .env.lan
 fi
 for profile in compose.yaml compose.lan.yaml; do
  env -i PATH="$PATH" HOME="$HOME" "${cli[@]}" -f "$profile" config --format json > "$work/rendered.json"
  node "$root/tests/fixtures/compose-profile-contract.mjs" "$profile" "$work/rendered.json" "$model"
 done
done
printf 'Both Compose profiles rendered with both model choices. No daemon or containers were started.\n'
