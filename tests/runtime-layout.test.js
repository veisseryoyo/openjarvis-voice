import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {mkdtemp,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {stageDockerRuntime} from './fixtures/runtime-layout.mjs';
import release from '../package.json' with {type:'json'};

test('the Docker runtime file layout includes all imports and starts the shipped server', {timeout:15000},async()=>{
 const work=await mkdtemp(join(tmpdir(),'jarvis-layout-'));let child;
 try{
  const runtime=join(work,'runtime');await stageDockerRuntime(runtime);
  assert.ok((await stat(join(runtime,'speech/local.py'))).isFile());
  const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
  const port=probe.address().port;await new Promise(r=>probe.close(r));const origin=`http://localhost:${port}`;
  child=spawn(process.execPath,['serve.js'],{cwd:runtime,env:{PATH:process.env.PATH,JARVIS_DEMO:'1',PORT:String(port),APP_ORIGIN:origin},stdio:['ignore','pipe','pipe']});
  let stderr='';child.stderr.on('data',chunk=>{stderr+=chunk;});
  await Promise.race([once(child.stdout,'data'),once(child,'exit').then(([code])=>{throw Error(`Packaged server exited (${code}): ${stderr}`);})]);
  const health=await fetch(`${origin}/healthz`);assert.equal(health.status,200);assert.deepEqual(await health.json(),{status:'ok'});
  assert.equal((await fetch(`${origin}/app.js`)).status,200);
  assert.equal((await (await fetch(`${origin}/config.json`)).json()).version,release.version);
  assert.equal((await fetch(`${origin}/package.json`)).status,404);
  assert.equal((await fetch(`${origin}/src/local-brain.js`)).status,404);
 }finally{
  if(child?.exitCode===null){const exit=once(child,'exit');child.kill();await exit;}
  await rm(work,{recursive:true,force:true});
 }
});
