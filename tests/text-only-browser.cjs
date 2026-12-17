// Runs the real local text path in Chromium without speech model files.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const {mkdtemp,rm}=require('node:fs/promises');
const {once}=require('node:events');
const {resolve,join}=require('node:path');
const {tmpdir}=require('node:os');
const root=resolve(process.env.JARVIS_APP_ROOT||resolve(__dirname,'..'));
(async()=>{
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const origin=`http://localhost:${port}`,model=process.env.LOCAL_LLM_MODEL||'qwen3:0.6b';
 const dir=await mkdtemp(join(tmpdir(),'jarvis-empty-speech-'));
 const server=spawn(process.execPath,['serve.js'],{cwd:root,env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:origin,LOCAL_LLM_MODEL:model,LOCAL_SPEECH_MODELS:dir},stdio:['ignore','pipe','inherit']});
 let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(([status])=>{throw Error(`App startup failed (${status}).`);})]);
  const cfg=await (await fetch(`${origin}/config.json`)).json();assert.equal(cfg.localModelStatus,'configured');assert.equal(cfg.localSpeechAvailable,false);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  const desktop=process.env.JARVIS_VIEWPORT==='desktop';
  const page=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844}});
  const urls=[];page.on('request',r=>urls.push(r.url()));
  await page.goto(origin);await page.getByText('TEXT ONLY',{exact:true}).waitFor();
  assert.equal(await page.locator('#mic').isEnabled(),false);
  await page.locator('.readouts summary').click();
  await page.getByText(`Selected Ollama model: ${model}`,{exact:true}).waitFor();
  await page.getByText('Local model: installed, not yet verified',{exact:true}).waitFor();
  await page.locator('.readouts summary').click();
  await page.getByRole('textbox',{name:'Type a message'}).fill('Hello Jarvis, give me one suggestion for tidying a desk.');
  const pending=page.waitForResponse(r=>r.url().endsWith('/api/converse'),{timeout:76000});
  await page.getByRole('button',{name:'Send',exact:true}).click();const response=await pending;const data=await response.json();
  assert.equal(response.status(),200,JSON.stringify(data));assert.equal(data.modelReplied,true);assert.equal(data.speechId,null);assert.equal(data.action,null);
  await page.getByText(data.reply,{exact:true}).waitFor();assert.ok(urls.every(u=>u.startsWith(`${origin}/`)&&!/\/api\/(?:speak|transcribe)$/.test(u)));
  await page.locator('.readouts summary').click();
  await page.getByText(`Selected Ollama model: ${model}`,{exact:true}).waitFor();
  await page.getByText('Local model: replied this session',{exact:true}).waitFor();
  await page.getByText('Text only · AI-generated replies · Microphone off',{exact:true}).waitFor();
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-text-only-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  console.log(`Verified ${model} text-only in ${desktop?'desktop':'phone-size'} Chromium: real model reply, no speech receipt or audio request.`);
 }finally{await browser?.close();if(server.exitCode===null){const done=once(server,'exit');server.kill();await done;}await rm(dir,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
