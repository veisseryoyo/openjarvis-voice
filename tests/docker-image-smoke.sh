#!/usr/bin/env bash
# Optional, destructive only to the unique test image/container it creates.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
if [[ ${JARVIS_LOCAL_DOCKER_SMOKE:-} != 1 ]]; then
 printf 'Set JARVIS_LOCAL_DOCKER_SMOKE=1 only on a local development Docker host. This test builds and removes a test image.\n' >&2
 exit 2
fi
if ! command -v docker; then printf 'Docker CLI is required.\n' >&2; exit 2; fi
if [[ -n ${DOCKER_HOST:-} && -n ${DOCKER_CONTEXT:-} ]]; then
 printf 'Set only one of DOCKER_HOST and DOCKER_CONTEXT for this test.\n' >&2; exit 2
fi
endpoint=${DOCKER_HOST:-$(docker context inspect --format '{{.Endpoints.docker.Host}}')}
if [[ $endpoint != unix:///* ]]; then
 printf 'Refusing to run the smoke test against a non-local Docker endpoint.\n' >&2
 exit 2
fi
unset DOCKER_HOST DOCKER_CONTEXT BUILDX_BUILDER
localDocker(){ docker --host "$endpoint" "$@"; }
work=$(mktemp -d)
stamp=${work##*/}
image="openjarvis-smoke:${stamp}"
container="openjarvis-smoke-${stamp}"
built=0
started=0
cleanup(){
 local code=$?
 trap - EXIT
 if (( started )); then localDocker rm -f "$container" || code=1; fi
 if (( built )); then localDocker image rm "$image" || code=1; fi
 rmdir "$work" || code=1
 exit "$code"
}
trap cleanup EXIT
localDocker build --builder default -t "$image" .
built=1
localDocker run -d --network none --name "$container" -e JARVIS_DEMO=1 "$image"
started=1
localDocker exec "$container" node --input-type=module -e '
 import assert from "node:assert/strict";
 import {setTimeout as wait} from "node:timers/promises";
 const base="http://localhost:8196";
 let live;
 for(let i=0;i<32;i++){
  live=await fetch(base+"/healthz",{signal:AbortSignal.timeout(750)}).catch(()=>null);
  if(live?.ok)break;
  await wait(125);
 }
 assert.ok(live?.ok,"Container health endpoint did not start");
 assert.deepEqual(await live.json(),{status:"ok"});
 assert.equal((await fetch(base+"/app.js")).status,200);
 assert.equal((await fetch(base+"/src/local-brain.js")).status,404);
 assert.equal((await (await fetch(base+"/config.json")).json()).demo,true);
 assert.notEqual(process.getuid(),0,"Runtime must not run as root");
 console.log("Image boot, browser bundle, private source path and non-root user verified.");'
localDocker exec "$container" /opt/speech/bin/python -c 'from piper_tts import PiperVoice; from pywhispercpp.model import Model; print("Speech wheel imports verified.")'
