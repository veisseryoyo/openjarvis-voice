import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

test('optional Docker smoke requires opt-in and removes only its own isolated resources', {skip:process.platform!=='linux'},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jarvis-docker-call-test-'));const log=join(dir,'calls');
 try{
  await writeFile(join(dir,'docker'),`#!/bin/bash
if [[ $1 == --host ]]; then [[ $2 == unix:///* ]] || exit 13; shift 2;fi
printf '%s %s\\n' "$1" "\${2:-}" >> "$CALL_LOG"
if [[ $1 == context ]]; then printf '%s\\n' 'unix:///var/run/docker.sock';fi
if [[ $1 == run ]]; then [[ " $* " == *' --network none '* ]] || exit 12;fi
`,{mode:0o700});
  const run=(env={})=>spawnSync('bash',['tests/docker-image-smoke.sh'],{env:{PATH:`${dir}:${process.env.PATH}`,CALL_LOG:log,...env},encoding:'utf8'});
  const no=run();assert.equal(no.status,2);assert.match(no.stderr,/Set JARVIS_LOCAL_DOCKER_SMOKE/);
  const remote=run({JARVIS_LOCAL_DOCKER_SMOKE:'1',DOCKER_HOST:'tcp://example.invalid:2375'});assert.equal(remote.status,2);assert.match(remote.stderr,/non-local Docker endpoint/);
  const local=run({JARVIS_LOCAL_DOCKER_SMOKE:'1'});assert.equal(local.status,0,local.stderr);
  const calls=(await readFile(log,'utf8')).trim().split('\n').map(line=>line.split(' ')[0]);
  assert.deepEqual(calls,['context','build','run','exec','exec','rm','image']);
 }finally{await rm(dir,{recursive:true,force:true});}
});
