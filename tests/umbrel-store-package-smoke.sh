#!/usr/bin/env bash
# Checks the local package and the umbrelOS 2.0.1 Compose render, not an install.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
: "${JARVIS_COMPOSE_BIN:?Set a Docker Compose executable}"
: "${JARVIS_UMBREL_SOURCE:?Set the verified Umbrel 2.0.1 source checkout}"
[[ $(git -C "$JARVIS_UMBREL_SOURCE" rev-parse HEAD) == a72dac249974d1603be9423d3cf6ac1a2d8f65f9 ]]
fragments="$JARVIS_UMBREL_SOURCE/packages/umbreld/source/modules/apps/legacy-compat"
work=$(mktemp -d)
daemon=''
cleanup(){
 if [[ -n $daemon ]]; then kill "$daemon" 2>"$work/cleanup.log" || true; wait "$daemon" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
for store in yoyo jarvis-local; do
 bash umbrel/make-store-package.sh "$store" "$work/$store"
 app="$store-openjarvis"
 root="$work/$store/$app"
 export APP_DATA_DIR="$root"
 "$JARVIS_COMPOSE_BIN" --project-name "$app" -f "$fragments/docker-compose.app_gateway.yml" -f "$root/docker-compose.yml" config --format json > "$work/gateway.json"
 python3 - "$root/docker-compose.yml" "$work/runtime.yml" <<'PY'
import sys, yaml
with open(sys.argv[1]) as source:
    parsed = yaml.safe_load(source)
del parsed['services']['app_proxy']
with open(sys.argv[2], 'w') as result:
    yaml.safe_dump(parsed, result)
PY
 "$JARVIS_COMPOSE_BIN" --project-name "$app" -f "$fragments/docker-compose.common.yml" -f "$work/runtime.yml" config --format json > "$work/runtime.json"
 python3 - "$root" "$app" "$work/gateway.json" "$work/runtime.json" <<'PY'
import json, pathlib, re, sys, yaml
root, app, gateway_path, runtime_path = sys.argv[1:]
root = pathlib.Path(root)
manifest = yaml.safe_load((root/'umbrel-app.yml').read_text())
assert manifest['manifestVersion'] == '2.0.0'
assert manifest['id']==app and manifest['requiresHttps'] is True and manifest['port']==8197
assert manifest['icon'].endswith('/e2146e0f8ac1626270a8b37b3f80b095b39fb715/public/icon-192.png')
assert manifest['version']==json.loads((root/'hooks/runtime-0.5.16/package.json').read_text())['version']=='0.5.16'
assert (root/'SOURCE_COMMIT').read_text().strip()=='e2146e0f8ac1626270a8b37b3f80b095b39fb715'
assert not list((root/'data').glob('*/[!.]*'))
assert not (root/'data/launcher/lan-url.txt').exists()
assert (root/'hooks/runtime-0.5.16/speech/download-models.sh').stat().st_mode & 0o111
assert not (root/'hooks/runtime-0.5.16/public/app.js').exists()
gateway=json.loads(pathlib.Path(gateway_path).read_text())['services']['app_proxy']['environment']
assert gateway['APP_HOST']==app+'_launcher_1' and str(gateway['APP_PORT'])=='8080'
assert str(gateway.get('PROXY_AUTH_ADD','true')).lower()=='true'
assert not gateway.get('PROXY_AUTH_WHITELIST')
runtime=json.loads(pathlib.Path(runtime_path).read_text())['services']
assert 'app_proxy' not in runtime
for name in ['launcher','jarvis','ollama']:
    service=runtime[name]
    assert not service.get('ports') and not service.get('privileged') and 'ALL' in service['cap_drop']
for name, context in [('launcher','launcher'),('jarvis','hooks/runtime-0.5.16')]:
    svc=runtime[name]
    assert 'image' not in svc
    assert svc['build']['context']==str(root/context)
ollama=runtime['ollama']
assert re.fullmatch(r'ollama/ollama:0\.40\.22@sha256:[a-f0-9]{64}',ollama['image'])
assert ollama['environment']['OLLAMA_HOST']=='127.0.0.1:11435' and ollama['environment']['OLLAMA_NO_CLOUD']=='1'
assert runtime['jarvis']['environment']['JARVIS_LAN']=='1'
assert runtime['jarvis']['network_mode']==ollama['network_mode']=='host'
assert all(m['read_only'] for name in ['launcher','jarvis'] for m in runtime[name]['volumes'] if isinstance(m,dict))
assert [m['target'] for m in runtime['launcher']['volumes'] if isinstance(m,dict)]==['/launcher-config']
print(f'{app}: manifest, auth gateway, source pin, absolute build paths, and private service boundaries verified')
PY
done
# Exercise Compose pull against a disposable socket that never pulls a real image.
python3 tests/fixtures/compose-store-pull.py "$work/engine.sock" > "$work/pull.log" 2>&1 &
daemon=$!
for _ in {1..30}; do if [[ -S $work/engine.sock ]]; then break; fi; sleep .1; done
[[ -S $work/engine.sock ]]
env -u DOCKER_CONTEXT -u DOCKER_API_VERSION DOCKER_HOST="unix://$work/engine.sock" "$JARVIS_COMPOSE_BIN" --project-name "$app" -f "$work/runtime.yml" pull
[[ $(grep -c '^POST ' "$work/pull.log") == 1 ]]
grep -q 'POST .*images/create.*ollama' "$work/pull.log"
printf 'Compose pull requested only the pinned Ollama image on the fixture socket.\n'
printf 'No images built, no store published and no Umbrel changed.\n'
