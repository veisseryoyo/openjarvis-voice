// Real local browser paths when some or all speech files are missing.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const {mkdtemp,rm,symlink}=require('node:fs/promises');
const {once}=require('node:events');
const {resolve,join}=require('node:path');
const {tmpdir}=require('node:os');
const root=resolve(process.env.JARVIS_APP_ROOT||resolve(__dirname,'..'));
(async()=>{
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const origin=`http://localhost:${port}`,model=process.env.LOCAL_LLM_MODEL||'qwen3:0.6b';
 const dir=await mkdtemp(join(tmpdir(),'jarvis-empty-speech-'));
 const whisper=process.env.JARVIS_WHISPER_ONLY_MODEL,piper=process.env.JARVIS_PIPER_ONLY_MODEL_DIR;
 const full=process.env.JARVIS_RECOVERY_MODEL_DIR;
 if(full&&!whisper&&!piper)throw Error('Recovery requires one initial speech component.');
 if(whisper&&piper)throw Error('Set at most one partial speech fixture.');
 if(whisper)await symlink(resolve(whisper),join(dir,'ggml-tiny.en.bin'));
 if(piper)for(const name of ['en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await symlink(resolve(piper,name),join(dir,name));
 const server=spawn(process.execPath,['serve.js'],{cwd:root,env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:origin,LOCAL_LLM_MODEL:model,LOCAL_SPEECH_MODELS:dir,...(process.env.LOCAL_SPEECH_PYTHON?{LOCAL_SPEECH_PYTHON:process.env.LOCAL_SPEECH_PYTHON}:{})},stdio:['ignore','pipe','inherit']});
 let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(([status])=>{throw Error(`App startup failed (${status}).`);})]);
  const cfg=await (await fetch(`${origin}/config.json`)).json();assert.equal(cfg.localModelStatus,'configured');assert.equal(cfg.localSpeechAvailable,false);assert.equal(cfg.localTranscriptionAvailable,!!whisper);assert.equal(cfg.localSynthesisAvailable,!!piper);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox',...(whisper||full?['--use-fake-device-for-media-stream',`--use-file-for-fake-audio-capture=${process.env.JARVIS_TEST_MIC_WAV}`]:[])]});
  const desktop=process.env.JARVIS_VIEWPORT==='desktop';
  const page=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844}});
  const urls=[];page.on('request',r=>urls.push(r.url()));
  if(whisper||full)await page.context().grantPermissions(['microphone'],{origin});
  await page.goto(origin);await page.getByText(whisper?'STANDING BY':piper?'TYPE TO JARVIS':'TEXT ONLY',{exact:true}).waitFor();
  assert.equal(await page.locator('#mic').isEnabled(),!!whisper);
  await page.locator('.readouts summary').click();
  await page.getByText(`Selected Ollama model: ${model}`,{exact:true}).waitFor();
  await page.getByText('Local model: installed, not yet verified',{exact:true}).waitFor();
  await page.locator('.readouts summary').click();
  if(whisper){
   await page.getByRole('button',{name:'Start recording',exact:true}).click();
   await page.getByText('LISTENING',{exact:true}).waitFor();await page.waitForTimeout(4400);
  }else await page.getByRole('textbox',{name:'Type a message'}).fill('Hello Jarvis, give me one suggestion for tidying a desk.');
  const pending=page.waitForResponse(r=>r.url().endsWith('/api/converse'),{timeout:76000});
  await page.getByRole('button',{name:whisper?'Stop recording and send':'Send',exact:true}).click();const response=await pending;const data=await response.json();
  if(whisper)assert.match(data.transcript,/what can we work on today/i);
  assert.equal(response.status(),200,JSON.stringify(data));assert.equal(data.modelReplied,true);assert.equal(!!data.speechId,!!piper);assert.equal(data.action,null);
  if(piper){
   await page.getByRole('button',{name:'Stop playback',exact:true}).waitFor();
   await page.getByText('Stop playback, or type your next message.',{exact:true}).waitFor();
  }
  await page.getByText(data.reply,{exact:true}).waitFor();assert.ok(urls.every(u=>(u.startsWith(`${origin}/`)||u.startsWith(`blob:${origin}/`))&&!u.endsWith('/api/transcribe')));
  assert.equal(urls.some(u=>u.endsWith('/api/speak')),!!piper);
  await page.locator('.readouts summary').click();
  await page.getByText(`Selected Ollama model: ${model}`,{exact:true}).waitFor();
  await page.getByText('Local model: replied this session',{exact:true}).waitFor();
  await page.getByText(whisper?'Text replies only · Microphone available':piper?'Spoken replies · Microphone off':'Text only · AI-generated replies · Microphone off',{exact:true}).waitFor();
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-text-only-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  console.log(`Verified ${model} ${whisper?'Whisper-only microphone':piper?'Piper-only output':'text-only'} in ${desktop?'desktop':'phone-size'} Chromium: real model reply and only the selected speech capability.`);
  if(full){
   if(piper)await page.getByRole('button',{name:'Stop playback',exact:true}).click();
   for(const name of whisper?['en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json']:['ggml-tiny.en.bin']){
    await symlink(resolve(full,name),join(dir,name));
   }
   await page.getByRole('button',{name:'Check local setup',exact:true}).click();
   await page.getByText('Local speech: files installed',{exact:true}).waitFor();
   await page.getByText('Local model: installed, not yet verified',{exact:true}).waitFor();
   assert.equal(await page.locator('[data-chat]').count(),2);
   await page.locator('.readouts summary').click();
   await page.getByRole('button',{name:'Start recording',exact:true}).click();await page.getByText('LISTENING',{exact:true}).waitFor();await page.waitForTimeout(4400);
   const recovered=page.waitForResponse(r=>r.url().endsWith('/api/converse'),{timeout:76000});
   await page.getByRole('button',{name:'Stop recording and send',exact:true}).click();
   const answer=await (await recovered).json();assert.equal(answer.modelReplied,true);assert.ok(answer.speechId);assert.match(answer.transcript,/what can we work on today/i);
   await page.getByRole('button',{name:'Stop playback',exact:true}).waitFor();
   if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-speech-recovered-${desktop?'desktop':'mobile'}.png`),fullPage:true});
   console.log(`Restored ${whisper?'Piper':'Whisper'} files and rechecked without a reload; the next real full voice turn and playback passed.`);
  }

 }finally{await browser?.close();if(server.exitCode===null){const done=once(server,'exit');server.kill();await done;}await rm(dir,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
