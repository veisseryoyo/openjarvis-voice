import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdtemp,rm,writeFile,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
async function start(env){
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const url=`http://localhost:${port}`;
 const p=spawn(process.execPath,['serve.js'],{env:{PATH:process.env.PATH,APP_ORIGIN:url,PORT:String(port),...env},stdio:['ignore','pipe','inherit']});
 await new Promise((resolve,reject)=>{p.stdout.once('data',resolve);p.once('exit',code=>reject(new Error(`server startup failed (${code})`)));});
 return {p,url,stop:()=>p.kill()};
}
test('server never exposes keys or arbitrary backends, and restricts POST to same app origin',async()=>{
 const {stop,url}=await start({MODEL_API_KEY:'NOT-USED-SECRET',MODEL_PROVIDER:'groq'});
 try {
  const c=await (await fetch(`${url}/config.json`)).text();assert.ok(!c.includes('NOT-USED-SECRET'));assert.equal(JSON.parse(c).provider,'ollama');
  for(const origin of [undefined,'https://wrong.origin.invalid']){
   const r=await fetch(`${url}/api/converse`,{method:'POST',headers:{'Content-Type':'application/json',...(origin?{Origin:origin}:{})},body:'{"message":"hi"}'});assert.equal(r.status,403);
  }
  assert.equal((await fetch(`${url}/.env`)).status,404);
  assert.equal((await fetch(`${url}/api/decide`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'})).status,403);
 }finally{stop();}
});
test('sample server exposes allowlisted files and disables local chat in sample mode',async()=>{
 const {stop,url}=await start({JARVIS_DEMO:'1'});
 try{
  const r=await fetch(`${url}/`);assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(await r.text(),/Jarvis/);
  assert.equal((await fetch(`${url}/api/converse`,{method:'POST'})).status,503);
  assert.equal((await fetch(`${url}/api/transcribe`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'})).status,503);
 }finally{stop();}
});

test('Piper pace is reported as a validated length multiplier',async()=>{
 for(const [raw,expected] of [[undefined,1],['1.00',1],['1.20',1.2],['1.35',1.35]]){
  const {stop,url}=await start(raw===undefined?{}:{PIPER_LENGTH_SCALE:raw});
  try{assert.equal((await (await fetch(`${url}/config.json`)).json()).speechLengthScale,expected);}finally{stop();}
 }
 for(const raw of ['0.99','1.36','NaN','1e0','1.200','private-config-fixture']){
  const result=spawnSync(process.execPath,['serve.js','--check-config'],{env:{PATH:process.env.PATH,PIPER_LENGTH_SCALE:raw},encoding:'utf8',timeout:3500});
  assert.equal(result.status,1,result.stderr);assert.match(result.stderr,/Set PIPER_LENGTH_SCALE to a decimal from 1.00 to 1.35/);
  assert.doesNotMatch(result.stderr,/private-config-fixture/);
 }
});

test('Joe is an optional Piper preset and keeps the natural default pace',async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-joe-'));
 const {stop,url}=await start({PIPER_VOICE:'joe',PIPER_LENGTH_SCALE:'1.00',LOCAL_SPEECH_MODELS:modelDir});
 try{
  const config=async()=>await (await fetch(`${url}/config.json`)).json();
  const first=await config();assert.equal(first.speechVoice,'Joe (American English)');assert.equal(first.speechLengthScale,1);assert.equal(first.localSynthesisAvailable,false);
  for(const file of ['en_US-joe-medium.onnx','en_US-joe-medium.onnx.json'])await writeFile(join(modelDir,file),'presence fixture, never decoded');
  assert.equal((await config()).localSynthesisAvailable,true);
 }finally{stop();await rm(modelDir,{recursive:true,force:true});}
});

test('guest opt-in is not available on loopback, sample mode, or with Firebase settings',()=>{
 for(const [extra,reason] of [
  [{LAN_HOUSEHOLD_GUEST:'yes'},/Set LAN_HOUSEHOLD_GUEST/],
  [{LAN_HOUSEHOLD_GUEST:'1'},/requires LAN HTTPS/],
  [{LAN_HOUSEHOLD_GUEST:'1',JARVIS_LAN:'1',JARVIS_DEMO:'1'},/requires LAN HTTPS/],
  [{LAN_HOUSEHOLD_GUEST:'1',JARVIS_LAN:'1',FIREBASE_PROJECT_ID:'fixture-only'},/requires LAN HTTPS/],
  [{LAN_HOUSEHOLD_GUEST:'1',JARVIS_LAN:'1',APP_ORIGIN:'https://localhost:8196',HOST:'192.168.1.50',LAN_CIDR:'192.168.0.0/16'},/from \/24 to \/30/],
  [{PIPER_VOICE:'../anything'},/Set PIPER_VOICE/]
 ]){
  const result=spawnSync(process.execPath,['serve.js','--check-config'],{env:{PATH:process.env.PATH,...extra},encoding:'utf8',timeout:3500});
  assert.equal(result.status,1,result.stderr);assert.match(result.stderr,reason);
 }
});

test('setup recheck notices newly mounted speech files and short audio is not a model failure',async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-model-test-'));
 const {stop,url}=await start({LOCAL_SPEECH_MODELS:modelDir});
 try{
  const check=async()=>(await (await fetch(`${url}/config.json`)).json()).localSpeechAvailable;
  assert.equal(await check(),false);
  const flags=async()=>{const c=await (await fetch(`${url}/config.json`)).json();return [c.localTranscriptionAvailable,c.localSynthesisAvailable,c.localSpeechAvailable];};
  await writeFile(join(modelDir,'ggml-tiny.en.bin'),'presence fixture, never decoded');
  assert.deepEqual(await flags(),[true,false,false]);
  for(const file of ['en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await writeFile(join(modelDir,file),'presence fixture, never decoded');
  assert.equal(await check(),true);
  await writeFile(join(modelDir,'ggml-tiny.en.bin'),'');assert.deepEqual(await flags(),[false,true,false]);
  await writeFile(join(modelDir,'ggml-tiny.en.bin'),'restored');assert.equal(await check(),true);
  const r=await fetch(`${url}/api/converse`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({clip:{audio:Buffer.alloc(80).toString('base64'),mimeType:'audio/pcm'}})});
  assert.equal(r.status,400);const e=await r.json();assert.equal(e.component,'recording');assert.match(e.error,/a little longer/);
 }finally{stop();await rm(modelDir,{recursive:true,force:true});}
});

test('transcript review endpoint accepts only audio and never produces a model reply',async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-transcript-test-'));
 const engine=join(modelDir,'transcription-fixture');
 for(const file of ['ggml-tiny.en.bin','en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await writeFile(join(modelDir,file),'presence fixture, never decoded');
 await writeFile(engine,`#!/bin/sh\n[ "$2" = "transcribe" ] || exit 2\nread -r ignored || true\nprintf '%s' '{"transcript":"fixture words"}'\n`,{mode:0o700});
 const {stop,url}=await start({LOCAL_SPEECH_MODELS:modelDir,LOCAL_SPEECH_PYTHON:engine});
 try{
  const clip={audio:Buffer.alloc(10000).toString('base64'),mimeType:'audio/pcm'};
  const post=(origin,body)=>fetch(`${url}/api/transcribe`,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await post('http://different-origin.invalid',{clip})).status,403);
  assert.equal((await post(url,{clip,memory:['not part of transcription']})).status,400);
  const ok=await post(url,{clip});assert.equal(ok.status,200);
  assert.match(ok.headers.get('server-timing'),/^transcription;dur=\d+$/);
  assert.deepEqual(await ok.json(),{transcript:'fixture words'});
 }finally{stop();await rm(modelDir,{recursive:true,force:true});}
});


test('invalid listen ports or loopback schemes fail before server startup',()=>{
 const cases=[
  [{PORT:'0',APP_ORIGIN:'http://localhost:8196'},/valid TCP port/],
  [{PORT:'65536',APP_ORIGIN:'http://localhost:8196'},/valid TCP port/],
  [{PORT:'11435',APP_ORIGIN:'http://localhost:11435'},/reserved for local Ollama/],
  [{PORT:'8197',APP_ORIGIN:'http://localhost:8196'},/same port as PORT/],
  [{PORT:'8197',APP_ORIGIN:'https://jarvis.example.test:8196',JARVIS_LAN:'1'},/same port as PORT/],
  [{PORT:'8196',APP_ORIGIN:'https://localhost:8196'},/loopback profile uses HTTP/],
 ];
 for(const [env,reason] of cases){
  const run=spawnSync(process.execPath,['serve.js'],{env:{PATH:process.env.PATH,...env},encoding:'utf8',timeout:3000});
  assert.equal(run.status,1,run.stderr);assert.match(run.stderr,reason);assert.doesNotMatch(run.stdout,/OpenJarvis API Edition/);
 }
});


test('check-config validates without binding even when the port is already occupied',async()=>{
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));
 try{
  const port=socket.address().port, env={PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:`http://localhost:${port}`,LOCAL_SPEECH_MODELS:'/missing-fixture-model-folder',LAN_PASSWORD:'write-only-test-fixture-credential'};
  const result=spawnSync(process.execPath,['serve.js','--check-config'],{env,encoding:'utf8',timeout:3500});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/desktop loopback HTTP settings valid/);
  assert.match(result.stdout,/Ollama was not contacted/);
  assert.match(result.stdout,/Whisper not ready; Piper not ready/);
  assert.match(result.stdout,/No server started/);
  assert.doesNotMatch(result.stdout+result.stderr,/write-only-test-fixture-credential/);
  for(const origin of ['not-a-valid-url-with-test-only-secret','http://token:test-only-secret@localhost:'+port]){
   const broken=spawnSync(process.execPath,['serve.js','--check-config'],{env:{...env,APP_ORIGIN:origin},encoding:'utf8',timeout:3500});
   assert.equal(broken.status,1,broken.stderr);
   assert.match(broken.stderr,/Set APP_ORIGIN/);
   assert.doesNotMatch(broken.stdout+broken.stderr,/test-only-secret/);
  }
 }finally{await new Promise(resolve=>socket.close(resolve));}
});


test('synthesis holds the local processing slot and busy responses do not consume waiting audio',async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-speech-slot-'));
 const engine=join(modelDir,'speech-fixture');
 for(const file of ['ggml-tiny.en.bin','en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await writeFile(join(modelDir,file),'file fixture');
 await writeFile(engine,
  `#!/bin/sh
[ "$2" = speak ] || exit 2
read -r ignored || true
: > "$LOCAL_SPEECH_MODELS/started"
while [ ! -f "$LOCAL_SPEECH_MODELS/release" ]; do sleep .02; done
printf '%s' 'RIFF0000WAVE00000000000000000000000000000000000000000000'
`,{mode:0o700});
 const {stop,url}=await start({LOCAL_SPEECH_MODELS:modelDir,LOCAL_SPEECH_PYTHON:engine});
 const post=(path,body,signal)=>fetch(`${url}/api/${path}`,{method:'POST',signal,headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const text={message:'Remind me tomorrow'};
 try{
  const first=await (await post('converse',text)).json();assert.ok(first.speechId);
  await wait(1225);
  const second=await (await post('converse',text)).json();assert.ok(second.speechId);
  const controller=new AbortController();
  const pending=post('speak',{id:first.speechId},controller.signal);pending.catch(()=>{});
  try{
   let started=false;
   for(let i=0;i<75&&!started;i++){started=await stat(join(modelDir,'started')).then(()=>true,()=>false);if(!started)await wait(15);}
   assert.ok(started);
   const clip={audio:Buffer.alloc(10000).toString('base64'),mimeType:'audio/pcm'};
   for(const [path,request,flag] of [['speak',{id:second.speechId},undefined],['converse',text,undefined],['converse',{clip},true],['transcribe',{clip},true]]){
    const busy=await post(path,request);assert.equal(busy.status,429);
    assert.equal((await busy.json()).recordingNotProcessed,flag);
   }
   await writeFile(join(modelDir,'release'),'');
   assert.equal((await pending).status,200);
   const audio=await post('speak',{id:second.speechId});assert.equal(audio.status,200);
   assert.equal(Buffer.from(await audio.arrayBuffer()).toString('ascii',0,4),'RIFF');
  }finally{controller.abort();await pending.catch(()=>{});}
 }finally{stop();await rm(modelDir,{recursive:true,force:true});}
});


test('partial or invalid optional Google config leaves the local app available without credentials',async()=>{
 for(const env of [{FIREBASE_PROJECT_ID:'sample-test-project',FIREBASE_WEB_API_KEY:'NOT-PUBLISHED-PARTIAL'}, {FIREBASE_PROJECT_ID:'invalid project',FIREBASE_APP_ID:'fixture-app',FIREBASE_WEB_API_KEY:'NOT-PUBLISHED-PARTIAL'}]){
  const {stop,url}=await start(env);
  try{
   const raw=await (await fetch(`${url}/config.json`)).text();assert.doesNotMatch(raw,/NOT-PUBLISHED-PARTIAL/);
   const config=JSON.parse(raw);assert.equal(config.firebase,null);assert.equal(config.firebaseStatus,'incomplete');assert.equal(config.voiceAvailable,true);
   const write=await fetch(`${url}/api/review`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'});
   assert.equal(write.status,403);assert.equal((await write.json()).notApplied,true);
  }finally{stop();}
 }
});


test('without speech assets the server returns text without issuing an audio receipt',async()=>{
 const empty=await mkdtemp(join(tmpdir(),'jarvis-no-models-'));
 const {stop,url}=await start({LOCAL_SPEECH_MODELS:empty});
 try{
  const r=await fetch(`${url}/api/converse`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({message:'Remind me tomorrow'})});
  assert.equal(r.status,200);const reply=await r.json();assert.match(reply.reply,/chat only/);assert.equal(reply.speechId,null);
 }finally{stop();await rm(empty,{recursive:true,force:true});}
});


test('local, sample and incomplete setup do not allow browser requests to optional Google services',async()=>{
 const complete={FIREBASE_PROJECT_ID:'fixture-project',FIREBASE_APP_ID:'fixture-app',FIREBASE_WEB_API_KEY:'not-a-real-key'};
 for(const [env,expected] of [[{},false],[{FIREBASE_PROJECT_ID:'fixture-project'},false],[{...complete,JARVIS_DEMO:'1'},false],[complete,true]]){
  const {stop,url}=await start(env);
  try{
   const policy=(await fetch(url)).headers.get('content-security-policy');
   if(expected){
    assert.match(policy,/script-src 'self' https:\/\/apis\.google\.com;/);
    assert.match(policy,/frame-src https:\/\/fixture-project\.firebaseapp\.com https:\/\/accounts\.google\.com;/);
    assert.match(policy,/connect-src 'self' https:\/\/\*\.googleapis\.com/);
   }else{
    assert.match(policy,/script-src 'self';/);
    assert.match(policy,/frame-src 'none'; connect-src 'self'$/);
    assert.doesNotMatch(policy,/google|firebase/i);
   }
  }finally{stop();}
 }
});


test('an explicit text reply requests no synthesis receipt even when speech files are present',async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-quiet-turn-'));
 const {stop,url}=await start({LOCAL_SPEECH_MODELS:modelDir});
 try{
  for(const file of ['ggml-tiny.en.bin','en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await writeFile(join(modelDir,file),'file fixture');
  const post=spokenReply=>fetch(`${url}/api/converse`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({message:'Remind me tomorrow',spokenReply})});
  assert.equal((await post('false')).status,400);
  const quiet=await post(false);assert.equal(quiet.status,200);assert.equal((await quiet.json()).speechId,null);
  await wait(1250);
  const original=await post(undefined);assert.equal(original.status,200);assert.ok((await original.json()).speechId);
 }finally{stop();await rm(modelDir,{recursive:true,force:true});}
});


test('fresh local setup defaults to the tested smaller model without overriding an explicit choice',async()=>{
 for(const [env,model] of [[{},'qwen3:0.6b'],[{LOCAL_LLM_MODEL:'qwen3:1.7b'},'qwen3:1.7b']]){
  const {stop,url}=await start(env);
  try{const cfg=await (await fetch(`${url}/config.json`)).json();assert.equal(cfg.voiceModel,model);}
  finally{stop();}
 }
});


test('the live HTTP endpoint reports an overlong typed message without a reply or transcript',async()=>{
 const {stop,url}=await start({});
 try{
  const response=await fetch(`${url}/api/converse`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({message:'x'.repeat(1501)})});
  assert.equal(response.status,413);
  const body=await response.json();
  assert.equal(body.component,'conversation');assert.match(body.error,/1,500 characters/);
  assert.equal(body.reply,undefined);assert.equal(body.transcript,undefined);
 }finally{stop();}
});
