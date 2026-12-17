#!/usr/bin/env bash
# Covers Umbrel 2.0.1's exact update copy helper with disposable app data.
# It does not invoke Docker or update an installed Umbrel app.
set -euo pipefail
: "${JARVIS_UMBREL_SOURCE:?Set pinned Umbrel 2.0.1 source}"
: "${JARVIS_STORE_APP:?Set generated app package directory}"
: "${JARVIS_OLD_STORE_APP:?Set old package directory from the public store revision}"
[[ $(git -C "$JARVIS_UMBREL_SOURCE" rev-parse HEAD) == a72dac249974d1603be9423d3cf6ac1a2d8f65f9 ]]
script="$JARVIS_UMBREL_SOURCE/packages/umbreld/source/modules/apps/legacy-compat/app-script"
w=$(mktemp -d)
trap 'rm -rf -- "$w"' EXIT
cp -a -- "$JARVIS_OLD_STORE_APP" "$w/installed"
cp -a -- "$JARVIS_STORE_APP" "$w/repo"
app_data_dir="$w/installed"; app_repo_dir="$w/repo"; cp=cp
for path in config/jarvis.env tls/privkey.pem tls/fullchain.pem models/fixture.bin launcher/lan-url.txt; do
 printf 'fixture %s\n' "$path" > "$app_data_dir/data/$path"
done
cp -a "$app_data_dir/data" "$w/saved-local-data"
cp -a "$app_data_dir/docker-compose.yml" "$w/old-compose.yml"
sed -n '/^copy_app_files() {$/,/^}$/p' "$script" > "$w/copy.sh"
test -s "$w/copy.sh"
_umbrel_runtime_track_temp_file(){ :; }
source "$w/copy.sh"
copy_app_files 'docker-compose.yml *.template exports.sh torrc hooks'
copy_app_files 'umbrel-app.yml'
diff -r "$w/saved-local-data" "$app_data_dir/data"
python3 - "$app_data_dir" "$app_repo_dir" "$w/old-compose.yml" <<'PY'
from pathlib import Path
import json, sys, yaml
installed, repo, old_compose = map(Path, sys.argv[1:])
app = yaml.safe_load((installed/'umbrel-app.yml').read_text())
runtime = yaml.safe_load((installed/'docker-compose.yml').read_text())['services']['jarvis']['build']
assert runtime == '${APP_DATA_DIR}/hooks/runtime-0.5.17'
path = runtime.split('/',1)[1]
assert json.loads((installed/path/'package.json').read_text())['version'] == app['version'] == '0.5.17'
assert (installed/path/'serve.js').read_bytes() == (repo/path/'serve.js').read_bytes()
old_path=yaml.safe_load(old_compose.read_text())['services']['jarvis']['build'].split('/',1)[1]
assert json.loads((installed/old_path/'package.json').read_text())['version'] in ('0.5.10','0.5.16')
PY
printf '%s\n' 'Exact Umbrel whitelist copy selected 0.5.17 after the previous runtime and preserved all local data fixture bytes.'
