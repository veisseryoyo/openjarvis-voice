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
elif [[ $# == 5 && $1 == --host && $2 == "$JARVIS_FIXTURE_DOCKER_HOST" && $3 == info && $4 == --format && $5 == '{{println .DockerRootDir}}{{println .OperatingSystem}}{{json .SecurityOptions}}' ]]; then
 printf 'info called\n' >> "$JARVIS_FIXTURE_DOCKER_CALLS"
 if [[ ${JARVIS_FIXTURE_NO_INFO:-0} = 1 ]]; then exit 20; fi
 printf '%s\n' "$JARVIS_FIXTURE_DOCKER_ROOT" "${JARVIS_FIXTURE_DOCKER_OS:-Test Linux}" "${JARVIS_FIXTURE_DOCKER_SECURITY:-null}"
else exit 98; fi
MOCK
chmod +x "$work/bin/docker"
export PATH="$work/bin:$PATH"
unset DOCKER_HOST DOCKER_CONTEXT
mkdir "$work/fixture docker data"
export JARVIS_FIXTURE_DOCKER_ROOT="$work/fixture docker data"
export JARVIS_FIXTURE_DOCKER_HOST="unix://$work/docker.sock" JARVIS_FIXTURE_DOCKER_CALLS="$work/calls"
node --input-type=commonjs -e 'require("net").createServer().listen(process.argv[1])' "$work/docker.sock" &
daemon=$!
for ((n=0;n<30;n++)); do if [[ -S $work/docker.sock ]]; then break; fi; sleep .1; done
[[ -S $work/docker.sock ]]
run(){ local expected=$1; shift; local actual=0; ./scripts/preflight.sh "$@" > "$work/last" 2>&1 || actual=$?; cat "$work/last"; [[ $actual == "$expected" ]]; }
run 0 --help
run 2 11435
cat > "$work/bin/uname" <<'MOCK'
#!/usr/bin/env bash
case ${1:-} in
 -s) printf 'Linux\n';;
 -m) printf '%s\n' "$JARVIS_FIXTURE_MACHINE";;
 *) exit 99;;
esac
MOCK
chmod +x "$work/bin/uname"
JARVIS_FIXTURE_MACHINE=armv7l run 2 8196
grep -Fq 'expects a 64-bit x86 or ARM Linux host' "$work/last"
[[ ! -e $JARVIS_FIXTURE_DOCKER_CALLS ]]
JARVIS_FIXTURE_MACHINE=aarch64 run 0 8196
grep -Fq 'CPU architecture: 64-bit ARM.' "$work/last"
rm -- "$work/bin/uname" "$JARVIS_FIXTURE_DOCKER_CALLS"
run 0 8196
grep -Fq 'TCP 11435: no listener observed' "$work/last"
grep -Fq 'local Linux daemon answered' "$work/last"
grep -Fq 'available on the Docker data filesystem' "$work/last"
! grep -Fq 'fixture docker data' "$work/last"
[[ $(wc -l < "$JARVIS_FIXTURE_DOCKER_CALLS") == 2 ]]
DOCKER_HOST=tcp://fake.example.invalid:2375 run 1 8196
grep -Fq 'No daemon was queried' "$work/last"
DOCKER_HOST="unix://$work/missing.sock" run 1 8196
grep -Fq 'socket is unavailable' "$work/last"
DOCKER_CONTEXT=known-remote DOCKER_HOST="$JARVIS_FIXTURE_DOCKER_HOST" run 1 8196
grep -Fq 'No daemon was queried' "$work/last"
[[ $(wc -l < "$JARVIS_FIXTURE_DOCKER_CALLS") == 2 ]]
DOCKER_CONTEXT=known-local DOCKER_HOST=tcp://fake.example.invalid:2375 run 0 8196
JARVIS_FIXTURE_DENY=1 run 1 8196
grep -Fq 'daemon did not answer' "$work/last"
JARVIS_FIXTURE_DOCKER_SECURITY='["name=seccomp,profile=builtin","name=rootless","name=cgroupns"]' run 1 8196
grep -Fq 'rootless Docker detected' "$work/last"
! grep -Fq 'Read-only preflight finished' "$work/last"
JARVIS_FIXTURE_DOCKER_SECURITY='["name=other,profile=rootless"]' run 0 8196
JARVIS_FIXTURE_DOCKER_OS='Docker Desktop' run 1 8196
grep -Fq 'Docker Desktop detected' "$work/last"
JARVIS_FIXTURE_NO_INFO=1 run 1 8196
grep -Fq 'could not verify local Docker networking prerequisites' "$work/last"
JARVIS_FIXTURE_DOCKER_SECURITY='not a security list' run 1 8196
grep -Fq 'could not verify local Docker networking prerequisites' "$work/last"

JARVIS_FIXTURE_DOCKER_ROOT="$work/no-such-root" run 1 8196
grep -Fq 'could not measure free space on the Docker data filesystem' "$work/last"
JARVIS_FIXTURE_DOCKER_ROOT=relative run 1 8196
grep -Fq 'could not measure free space on the Docker data filesystem' "$work/last"
export JARVIS_FIXTURE_REAL_DF=$(command -v df)
cat > "$work/bin/df" <<'MOCK'
#!/usr/bin/env bash
if [[ ${3-} == "$JARVIS_FIXTURE_DOCKER_ROOT" ]]; then
 printf 'Filesystem 1024-blocks Used Available Capacity Mounted on\nfixture 6000000 5000000 1000000 84%% /\n'
else exec "$JARVIS_FIXTURE_REAL_DF" "$@"; fi
MOCK
chmod +x "$work/bin/df"
run 0 8196
grep -Fq 'below 6 GiB free on the Docker data filesystem' "$work/last"
rm -- "$work/bin/df"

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
printf 'PASS: known and unknown machine architectures, valid and invalid port input, local-only Docker reachability and storage, context precedence, Docker networking caveats, real listener, alternate port, and unverifiable socket state.\n'
