#!/usr/bin/env bash
# Run in an isolated Linux network namespace with loopback up and a free 11435.
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
work=$(mktemp -d)
server=''
daemon=''
cleanup(){
 if [[ -n $daemon ]]; then kill "$daemon" 2>&1 || true; wait "$daemon" || true; fi
 if [[ -n $server ]]; then kill "$server" 2>&1 || true; wait "$server" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
mkdir "$work/bin"
cat > "$work/bin/docker" <<'MOCK'
#!/usr/bin/env bash
if [[ $# == 3 && $1 == compose && $2 == version && $3 == --short ]]; then
 printf '9.9.9-fixture\n'
elif [[ $# -ge 4 && $1 == context && $2 == inspect && $3 == --format ]]; then
 case ${5:-known-local} in
  known-local) printf '%s\n' "$JARVIS_FIXTURE_DOCKER_HOST";;
  known-remote) printf 'ssh://fake.example.invalid\n';;
  *) exit 96;;
 esac
elif [[ $# == 5 && $1 == --host && $2 == "$JARVIS_FIXTURE_DOCKER_HOST" && $3 == version && $4 == --format ]]; then
 printf 'version called\n' >> "$JARVIS_FIXTURE_DOCKER_CALLS"
 if [[ ${JARVIS_FIXTURE_DENY:-0} = 1 ]]; then exit 19; fi
 printf 'linux\n'
else exit 98; fi
MOCK
chmod +x "$work/bin/docker"
export PATH="$work/bin:$PATH"
unset DOCKER_HOST DOCKER_CONTEXT
export JARVIS_FIXTURE_DOCKER_HOST="unix://$work/docker.sock" JARVIS_FIXTURE_DOCKER_CALLS="$work/calls"
node --input-type=commonjs -e 'require("net").createServer().listen(process.argv[1])' "$work/docker.sock" &
daemon=$!
for ((n=0;n<30;n++)); do if [[ -S $work/docker.sock ]]; then break; fi; sleep .1; done
[[ -S $work/docker.sock ]]
run(){ local expected=$1; shift; local actual=0; ./scripts/preflight.sh "$@" > "$work/last" 2>&1 || actual=$?; cat "$work/last"; [[ $actual == "$expected" ]]; }
run 0 --help
run 2 11435
run 0 8196
grep -Fq 'TCP 11435: no listener observed' "$work/last"
grep -Fq 'local Linux daemon answered' "$work/last"
[[ $(wc -l < "$JARVIS_FIXTURE_DOCKER_CALLS") == 1 ]]
DOCKER_HOST=tcp://fake.example.invalid:2375 run 1 8196
grep -Fq 'No daemon was queried' "$work/last"
DOCKER_HOST="unix://$work/missing.sock" run 1 8196
grep -Fq 'socket is unavailable' "$work/last"
DOCKER_CONTEXT=known-remote DOCKER_HOST="$JARVIS_FIXTURE_DOCKER_HOST" run 1 8196
grep -Fq 'No daemon was queried' "$work/last"
[[ $(wc -l < "$JARVIS_FIXTURE_DOCKER_CALLS") == 1 ]]
DOCKER_CONTEXT=known-local DOCKER_HOST=tcp://fake.example.invalid:2375 run 0 8196
JARVIS_FIXTURE_DENY=1 run 1 8196
grep -Fq 'daemon did not answer' "$work/last"

node --input-type=commonjs -e 'require("net").createServer().listen(11435,"127.0.0.1",()=>console.log("ready"))' > "$work/ready" 2>&1 &
server=$!
for ((n=0;n<30;n++)); do if grep -q '^ready$' "$work/ready"; then break; fi; sleep .1; done
grep -qx ready "$work/ready"
run 1 8196
grep -Fq 'Blocked: TCP 11435 already has a listener' "$work/last"
run 1 8325
grep -Fq 'TCP 8325: no listener observed' "$work/last"
cat > "$work/bin/ss" <<'MOCK'
#!/usr/bin/env bash
exit 22
MOCK
chmod +x "$work/bin/ss"
run 1 8196
grep -Fq 'could not verify TCP 8196' "$work/last"
printf 'PASS: valid and invalid port input, local-only Docker reachability, context precedence, real listener, alternate port, and unverifiable socket state.\n'
