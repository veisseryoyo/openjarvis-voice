#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
work=$(mktemp -d)
server=''
cleanup(){
 if [[ -n $server ]]; then kill "$server" 2>"$work/cleanup.log" || true; wait "$server" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
bash umbrel/make-store-package.sh jarvis-local "$work/store"
git -C "$work/store" init -qb main
git -C "$work/store" add .
git -C "$work/store" -c user.name=Fixture -c user.email=fixture@example.invalid commit -qm 'Possible local store'
git clone -q --bare "$work/store" "$work/store.git"
port=$(python3 - <<'PY'
import socket
with socket.socket() as probe:
    probe.bind(('127.0.0.1', 0))
    print(probe.getsockname()[1])
PY
)
python3 umbrel/serve-local-store.py "$work/store.git" --port "$port" > "$work/server.log" 2>&1 &
server=$!
url="http://127.0.0.1:$port/store.git"
for _ in {1..30}; do if grep -Fxq "$url" "$work/server.log"; then break; fi; sleep .1; done
grep -Fx "$url" "$work/server.log"
git clone -q "$url" "$work/clone"
test -f "$work/clone/jarvis-local-openjarvis/umbrel-app.yml"
test -x "$work/clone/jarvis-local-openjarvis/runtime/speech/download-models.sh"
if [[ -n ${JARVIS_ISOMORPHIC_GIT_PATH:-} ]]; then
 node --input-type=commonjs - "$url" "$work/sdk" "$JARVIS_ISOMORPHIC_GIT_PATH" <<'JS'
const fs=require('node:fs'),assert=require('node:assert/strict');
const [url,dir,packagePath]=process.argv.slice(2);
const git=require(packagePath),http=require(packagePath+'/http/node');
git.clone({fs,http,url,dir,depth:1,singleBranch:true}).then(()=>{
 assert.ok(fs.existsSync(dir+'/jarvis-local-openjarvis/umbrel-app.yml'));
 console.log('Umbrel-compatible isomorphic-git client cloned the same local listing.');
}).catch(error=>{console.error(error);process.exitCode=1;});
JS
fi
for suffix in '/info/refs?service=git-receive-pack' '/HEAD' '/git-receive-pack'; do
 [[ $(curl -q --noproxy '*' -sS -o "$work/result" -w '%{http_code}' "$url$suffix") == 404 ]]; done
[[ $(curl -q --noproxy '*' -sS -X POST -o "$work/result" -w '%{http_code}' "$url/git-receive-pack") == 404 ]]
[[ $(curl -q --noproxy '*' -sS -H 'Host: external.invalid' -o "$work/result" -w '%{http_code}' "$url/info/refs?service=git-upload-pack") == 421 ]]
printf 'Local read-only Git cloned the package; raw file access, pushes and another Host were blocked.\n'
