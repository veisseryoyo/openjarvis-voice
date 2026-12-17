import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {stageDockerRuntime} from './fixtures/runtime-layout.mjs';

async function startLauncher(path,target){
 const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
 const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const endpoint=`http://127.0.0.1:${port}`;
 const child=spawn(process.execPath,['umbrel-launcher.js'],{cwd:path,env:{PATH:process.env.PATH,PORT:String(port),HOST:'127.0.0.1',JARVIS_LAN_URL:target},stdio:['ignore','pipe','pipe']});
 const stop=async()=>{if(child.exitCode===null){const exited=once(child,'exit');child.kill();await exited;}};
 try{
  for(let i=0;i<24;i++){
   if(child.exitCode!==null)throw Error('Staged launcher did not boot.');
   const r=await fetch(endpoint,{signal:AbortSignal.timeout(350)}).catch(()=>null);
   if(r?.ok)return {r,endpoint,stop};
   await delay(50);
  }
  throw Error('Staged launcher did not respond.');
 }catch(e){await stop();throw e;}
}
test('optional dashboard card uses the local tag and only links to an explicit HTTPS origin',async()=>{
 const mount=await mkdtemp(join(tmpdir(),'jarvis-launcher-layout-'));
 try{
  const template=await readFile(new URL('../umbrel/atelier-openjarvis/docker-compose.yml',import.meta.url),'utf8');
  assert.match(template,/image: openjarvis-api-edition:local\b/);assert.match(template,/pull_policy: never/);
  await stageDockerRuntime(mount);
  for(const [target,good] of [['https://home-jarvis.example.invalid:8196',true],['http://home-jarvis.example.invalid:8196',false],['https://home-jarvis.example.invalid:8196/other',false]]){
   const {r,endpoint,stop}=await startLauncher(mount,target);
   try{
    const body=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);assert.match(r.headers.get('content-security-policy'),/default-src 'none'/);
    if(good){assert.ok(body.includes(`href="${target}"`));assert.match(body,/noopener noreferrer/);}
    else {assert.doesNotMatch(body,/<a href=/);assert.match(body,/private HTTPS address is not set/);}
    assert.equal((await fetch(`${endpoint}/api/converse`,{method:'POST'})).status,404);
   }finally{await stop();}
  }
 }finally{await rm(mount,{recursive:true,force:true});}
});
