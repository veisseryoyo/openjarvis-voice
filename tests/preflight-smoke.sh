#!/usr/bin/env bash
# Run in an isolated Linux network namespace with loopback up and a free 11435.
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
work=$(mktemp -d)
server=''
cleanup(){
 if [[ -n $server ]]; then kill "$server" 2>&1 || true; wait "$server" || true; fi
 rm -rf -- "$work"
}
trap cleanup EXIT
mkdir "$work/bin"
cat > "$work/bin/docker" <<'MOCK'
#!/usr/bin/env bash
[[ $# == 3 && $1 == compose && $2 == version && $3 == --short ]] || exit 98
printf '9.9.9-fixture\n'
MOCK
chmod +x "$work/bin/docker"
export PATH="$work/bin:$PATH"
run(){ local expected=$1; shift; local actual=0; ./scripts/preflight.sh "$@" > "$work/last" 2>&1 || actual=$?; cat "$work/last"; [[ $actual == "$expected" ]]; }
run 0 --help
run 2 11435
run 0 8196
grep -Fq 'TCP 11435: no listener observed' "$work/last"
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
printf 'PASS: valid and invalid port input, real listener, alternate port, and unverifiable socket state.\n'
