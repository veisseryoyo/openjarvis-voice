// Real voice smoke test. Server, local Ollama, speech engines and browser run;
// no hosted model, Firebase or Google commands. The microphone source is a WAV.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const {mkdirSync,writeFileSync}=require('node:fs');
const {once}=require('node:events');
const {resolve}=require('node:path');
const appRoot=resolve(__dirname,'..'),out=resolve(process.env.JARVIS_SCREENSHOTS||'/tmp/openjarvis-local-verified');
mkdirSync(out,{recursive:true});
const input=process.env.JARVIS_TEST_MIC_WAV,py=process.env.LOCAL_SPEECH_PYTHON,modelDir=process.env.LOCAL_SPEECH_MODELS;
if(!input||!py||!modelDir)throw Error('Set the microphone fixture WAV and local speech paths.');
(async()=>{
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));const origin=`http://localhost:${port}`;
 const proc=spawn(process.execPath,['serve.js'],{cwd:appRoot,env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:origin,LOCAL_SPEECH_PYTHON:py,LOCAL_SPEECH_MODELS:modelDir,LOCAL_LLM_MODEL:process.env.LOCAL_LLM_MODEL||'qwen3:1.7b'},stdio:['ignore','pipe','inherit']});
 await new Promise((r,j)=>{proc.stdout.once('data',r);proc.once('exit',j);});
 let browser;
 try{
 const realCfg=await (await fetch(origin+'/config.json')).json();assert.equal(realCfg.localModelStatus,'configured');assert.equal(realCfg.firebase,null);assert.ok(realCfg.localSpeechAvailable);
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',`--use-file-for-fake-audio-capture=${input}`]});
 const desktop=process.env.JARVIS_VIEWPORT==='desktop';
 const page=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844},isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:1});page.setDefaultTimeout(60000);
 async function checkLayout(){const result=await page.evaluate(()=>{const hero=document.querySelector('#hero').getBoundingClientRect(),chat=document.querySelector('.conversation').getBoundingClientRect(),mic=document.querySelector('#mic').getBoundingClientRect();return {stacked:chat.top>=hero.bottom,centered:Math.abs(mic.left+mic.width/2-window.innerWidth/2)<2,viewportFits:document.documentElement.scrollWidth<=window.innerWidth,micSize:mic.width};});assert.ok(result.stacked&&result.centered&&result.viewportFits);assert.ok(result.micSize>=44);}
 await page.addInitScript(()=>{
  window.testMicTracks=[];window.testVoiceElements=new Set();window.audioPlayingAtCapture=[];window.holdMicPermission=false;
  const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.testVoiceElements.add(this);return play.apply(this,arguments);};
  const capture=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia=async(...args)=>{
   if(window.holdMicPermission)await new Promise(r=>{window.unholdMicPermission=r});
   window.audioPlayingAtCapture.push([...window.testVoiceElements].some(a=>!a.paused));
   const stream=await capture(...args);window.testMicTracks.push(...stream.getAudioTracks());return stream;
  };
 });
 const outside=[], errors=[], writes=[];page.on('request',r=>{if(!r.url().startsWith(origin+'/')&&!r.url().startsWith('blob:'+origin))outside.push(r.url());if(r.url().endsWith('/api/review')||r.url().endsWith('/api/decide'))writes.push(r.url());});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin,{waitUntil:'domcontentloaded'});await page.getByText('Local setup',{exact:true}).waitFor();await checkLayout();assert.equal(await page.getByRole('button',{name:'Connections'}).count(),0);assert.equal(await page.getByRole('checkbox').count(),0);await page.locator('.readouts summary').click();await page.getByText('Local model: installed, not yet verified',{exact:true}).waitFor();await page.locator('.readouts summary').click();await page.getByText('STANDING BY',{exact:true}).waitFor();await page.getByRole('button',{name:'Start recording',exact:true}).click();await page.getByRole('button',{name:'Discard recording'}).click();await page.getByText('Recording discarded. Nothing was sent.').waitFor();
 await page.waitForFunction(()=>window.testMicTracks.every(t=>t.readyState==='ended'));
 await page.evaluate(()=>{window.holdMicPermission=true});
 await page.getByRole('button',{name:'Start recording',exact:true}).click();await page.getByText('MIC PERMISSION',{exact:true}).waitFor();
 await page.keyboard.press('Escape');await page.getByText('Microphone request canceled. Nothing was sent.',{exact:true}).waitFor();
 await page.evaluate(()=>{window.holdMicPermission=false;window.unholdMicPermission()});
 await page.waitForFunction(()=>window.testMicTracks.length>=2&&window.testMicTracks.every(t=>t.readyState==='ended'));
 await page.getByRole('button',{name:'Start recording',exact:true}).click();await page.getByText('LISTENING',{exact:true}).waitFor();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
 await page.getByText('Recording discarded. Nothing was sent.').waitFor();
 await page.waitForFunction(()=>window.testMicTracks.every(t=>t.readyState==='ended'));
 assert.equal(await page.locator('#mic-trace path').count(),0);

 await page.getByRole('button',{name:'Start recording',exact:true}).click();await page.getByRole('button',{name:'Stop recording and send'}).waitFor();await page.getByText('LISTENING',{exact:true}).waitFor();assert.ok(await page.locator('#mic .stop-icon').isVisible());
 const captureStarted=Date.now();await page.waitForFunction(()=>{const values=[...(document.querySelector('#mic-trace path')?.getAttribute('d')||'').matchAll(/v([\d.]+)/g)].map(m=>Number(m[1]));return values.some(x=>x>2.4);});
 assert.ok(await page.locator('#mic-trace').isVisible());
 if(desktop)await page.screenshot({path:resolve(out,'jarvis-interrupt-listening.png'),fullPage:true});
 await page.waitForTimeout(Math.max(0,4400-(Date.now()-captureStarted)));
 const modelResponse=page.waitForResponse(r=>r.url().endsWith('/api/converse'));
 const wavWait=page.waitForResponse(r=>r.url().endsWith('/api/speak'));
 wavWait.catch(()=>{});
 const turnStarted=Date.now();await page.getByRole('button',{name:'Stop recording and send'}).click();
 const result=await (await modelResponse).json();console.log('First turn:',JSON.stringify(result),'to text ms:',Date.now()-turnStarted);assert.equal(result.modelReplied,true);assert.match(result.transcript,/what can we work on today/i);assert.equal(result.action,null);
 await page.getByText('Speech & model local',{exact:true}).waitFor();await page.getByText(result.reply,{exact:true}).waitFor();
 const wave=await (await wavWait).body();assert.equal(wave.toString('ascii',0,4),'RIFF');assert.ok(wave.length>20000);writeFileSync(resolve(out,'actual-local-piper-reply.wav'),wave);
 const play=page.getByRole('button',{name:'Play audio',exact:true}), stop=page.getByRole('button',{name:'Stop playback',exact:true});
 await stop.waitFor();console.log('To playback ms:',Date.now()-turnStarted);assert.equal(await play.count(),0);await page.waitForFunction(()=>window.testMicTracks.every(t=>t.readyState==='ended'));assert.equal(await page.locator('#mic-trace path').count(),0);
 await page.locator('.readouts summary').click();await page.getByText('Speech: ran locally',{exact:true}).waitFor();await page.getByText('Local model: replied this session',{exact:true}).waitFor();await page.locator('.readouts summary').click();
 await page.keyboard.press('Escape');await page.getByText('STANDING BY',{exact:true}).waitFor();
 assert.equal(await play.count(),0);
 await page.evaluate(()=>{const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){HTMLMediaElement.prototype.play=original;return Promise.reject(new DOMException('Test autoplay rejection','NotAllowedError'));};});
 const styleResponse=page.waitForResponse(r=>r.url().endsWith('/api/converse'));
 await page.getByRole('textbox',{name:'Type a message'}).fill('just kidding');await page.getByRole('button',{name:'Send',exact:true}).click();
 const styleHTTP=await styleResponse;assert.deepEqual(styleHTTP.request().postDataJSON().memory,[]);const style=await styleHTTP.json();console.log('Real local banter:',style.reply);assert.equal(style.modelReplied,true);assert.equal(style.action,null);assert.match(style.reply,/\bsir\b/i);assert.doesNotMatch(style.reply,/^just kidding[,.!?\s]+sir[.!?]?$/i);
 await page.getByText(style.reply,{exact:true}).waitFor();
 await page.getByText('Browser blocked autoplay. Tap Play audio to hear this reply.',{exact:true}).waitFor();await play.click();
 await page.getByText('SPEAKING',{exact:true}).waitFor();
 assert.ok(await page.evaluate(()=>[...window.testVoiceElements].some(a=>!a.paused)));
 if(desktop)await page.screenshot({path:resolve(out,'jarvis-interrupt-speaking.png'),fullPage:true});
 await page.getByRole('button',{name:'Interrupt and start recording',exact:true}).click();
 await page.getByText('LISTENING',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>window.audioPlayingAtCapture.at(-1)),false);
 assert.ok(await page.evaluate(()=>[...window.testVoiceElements].every(a=>a.paused)));
 await page.getByRole('button',{name:'Discard recording'}).click();
 await page.getByText('Recording discarded. Nothing was sent.').waitFor();
 await page.getByText('STANDING BY',{exact:true}).waitFor();assert.equal(await play.count(),0);
 await page.screenshot({path:resolve(out,`jarvis-interrupt-${desktop?'desktop':'mobile'}.png`),fullPage:true});
 if(!desktop){await page.setViewportSize({width:320,height:741});await checkLayout();await page.waitForFunction(()=>{const el=document.querySelector('#thread');return el.scrollHeight-el.scrollTop-el.clientHeight<2});await page.screenshot({path:resolve(out,'jarvis-interrupt-320.png'),fullPage:true});await page.setViewportSize({width:390,height:844});}
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.orbit-spin').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.getByRole('textbox',{name:'Type a message'}).fill('Move my example file named notes.txt to trash.');await page.getByRole('button',{name:'Send',exact:true}).click();
 await page.getByText(/This voice mode is chat only/).waitFor();assert.deepEqual(writes,[]);
 await page.getByText('SPEAKING',{exact:true}).waitFor();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
 await page.getByText('STANDING BY',{exact:true}).waitFor();
 assert.ok(await page.evaluate(()=>[...window.testVoiceElements].every(a=>a.paused)));
 const background=await browser.newPage();background.setDefaultTimeout(10000);
 await background.addInitScript(()=>Object.defineProperty(document,'hidden',{configurable:true,value:true}));
 await background.goto(origin);await background.getByText('STANDING BY',{exact:true}).waitFor();
 await background.getByRole('textbox',{name:'Type a message'}).fill('Remind me tomorrow');
 await background.getByRole('button',{name:'Send',exact:true}).click();
 await background.getByText('Audio is ready. Tap Play audio when you are ready to listen.',{exact:true}).waitFor();
 assert.equal(await background.getByText('SPEAKING',{exact:true}).count(),0);
 await background.evaluate(()=>{delete document.hidden;});
 await background.getByRole('button',{name:'Play audio',exact:true}).click();
 await background.getByText('SPEAKING',{exact:true}).waitFor();await background.close();
 console.log('Verified interrupt core stops audio before mic access, and hiding tab stops active playback.');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log('Verified real browser capture, CPU Whisper, local Ollama model reply, CPU Piper WAV, playback, and chat-only action block. No Google or external network requests.');
 const recovery=await browser.newPage();recovery.setDefaultTimeout(10000);
 let mockOffline=true;
 await recovery.route('**/config.json',async route=>{if(mockOffline){mockOffline=false;await route.fulfill({json:{...realCfg,localModelStatus:'offline'}});}else await route.continue();});
 await recovery.goto(origin);await recovery.getByText('MODEL OFFLINE',{exact:true}).waitFor();
 await recovery.getByRole('button',{name:'Check local setup'}).click();await recovery.getByText('STANDING BY',{exact:true}).waitFor();
 assert.equal(await recovery.getByRole('button',{name:'Check local setup'}).count(),0);await recovery.close();
 console.log('Checked pending permission cancel, background capture discard, real signal trace, Escape to stop TTS, and offline-to-ready recovery.');
 const failure=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844}});failure.setDefaultTimeout(12000);
 let due=[];
 await failure.route('**/api/converse',route=>{
  if(!due.length)return route.continue();
  const {status,component,error}=due.shift();return route.fulfill({status,json:{component,error}});
 });
 await failure.route('**/api/speak',route=>route.fulfill({status:503,json:{component:'speech',error:'Test only: Piper did not finish.'}}));
 await failure.goto(origin);await failure.getByText('STANDING BY',{exact:true}).waitFor();
 const testTalk=async()=>{
  await failure.getByRole('button',{name:'Start recording',exact:true}).click();await failure.getByText('LISTENING',{exact:true}).waitFor();
  await failure.waitForFunction(()=>document.querySelector('#mic-trace path')?.getAttribute('d'));
  await failure.waitForTimeout(400); // Leave enough fixture audio to reach the server error path.
  await failure.getByRole('button',{name:'Stop recording and send',exact:true}).click();
 };
 const testType=async text=>{
  await failure.getByRole('textbox',{name:'Type a message'}).fill(text);await failure.getByRole('button',{name:'Send',exact:true}).click();
 };
 due=[{status:400,component:'recording',error:'Test only: hold the microphone a little longer.'}];
 await testTalk();await failure.getByText(/hold the microphone a little longer/).waitFor();
 await failure.getByText('STANDING BY',{exact:true}).waitFor();
 assert.equal(await failure.getByRole('button',{name:'Check local setup'}).count(),0);
 due=[{status:503,component:'speech',error:'Test only: Whisper did not finish.'}];
 await testTalk();await failure.getByText('SPEECH ERROR',{exact:true}).waitFor();
 assert.equal(await failure.getByText('MODEL ERROR',{exact:true}).count(),0);
 due=[{status:502,component:'model',error:'Test only: Ollama did not finish.'}];
 await testType('Hello from a model failure test');await failure.getByText('MODEL ERROR',{exact:true}).waitFor();
 const recoveredReply=failure.waitForResponse(r=>r.url().endsWith('/api/converse')&&r.ok());
 await testType('Hello Jarvis');const recovered=await (await recoveredReply).json();assert.equal(recovered.modelReplied,true);
 await failure.getByText(recovered.reply,{exact:true}).waitFor();await failure.getByText('SPEECH ERROR',{exact:true}).waitFor();
 await failure.getByText(/Audio failed. The reply is available below/).waitFor();
 await failure.locator('.readouts summary').click();await failure.getByText('Local model: replied this session',{exact:true}).waitFor();
 await failure.getByText('English text available · speech needs attention',{exact:true}).waitFor();
 if(process.env.JARVIS_SCREENSHOTS)await failure.screenshot({path:resolve(out,`jarvis-errors-${desktop?'desktop':'mobile'}.png`),fullPage:true});
 await failure.close();console.log('Checked separate recording, Whisper, model and Piper feedback; a Piper failure keeps the real model reply readable.');
 const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const demoPort=probe.address().port;await new Promise(r=>probe.close(r));const demoURL=`http://localhost:${demoPort}`;
 const demoProc=spawn(process.execPath,['serve.js'],{cwd:appRoot,env:{PATH:process.env.PATH,PORT:String(demoPort),APP_ORIGIN:demoURL,JARVIS_DEMO:'1'},stdio:['ignore','pipe','inherit']});
 try{
 await new Promise((r,j)=>{demoProc.stdout.once('data',r);demoProc.once('exit',j);});
 const b=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844},timezoneId:'America/New_York'});b.setDefaultTimeout(10000);const sampleOutside=[];b.on('request',r=>{if(!r.url().startsWith(demoURL+'/'))sampleOutside.push(r.url());});
 await b.goto(demoURL,{waitUntil:'domcontentloaded'});await b.getByText('Sample mode',{exact:true}).waitFor();await b.getByRole('button',{name:'Connections',exact:true}).click();await b.getByRole('button',{name:'Prepare a change'}).click();
 await b.getByLabel('Title',{exact:true}).fill('Sample science notes');await b.getByLabel('Text',{exact:true}).fill('Local mock content only.');await b.getByRole('button',{name:'Review only'}).click();
 await b.getByText(/title: Sample science notes/).waitFor();await b.getByRole('button',{name:'Cancel',exact:true}).click();await b.getByText('Canceled. Nothing changed.').waitFor();
 await b.getByRole('button',{name:'Connections',exact:true}).click();await b.getByRole('button',{name:'Prepare a change'}).click();await b.getByLabel('Title',{exact:true}).fill('Sample science notes');await b.getByLabel('Text',{exact:true}).fill('Local mock content only.');await b.getByRole('button',{name:'Review only'}).click();await b.getByRole('button',{name:'Approve',exact:true}).click();await b.getByText(/Created Sample science notes/).waitFor();
 console.log('Separate Google Docs mock: manual entry displays exact review, Cancel does nothing, Approve creates the simulated document.');
 const calendarForm=async()=>{
  await b.getByRole('button',{name:'Connections',exact:true}).click();await b.getByRole('button',{name:'Prepare a change'}).click();
  await b.getByRole('heading',{name:'Prepare a sample change'}).waitFor();
  await b.getByLabel('Action',{exact:true}).selectOption('calendar_create');
  await b.getByText('Device time zone: America/New_York',{exact:true}).waitFor();
  await b.getByLabel('Title',{exact:true}).fill('Sample calendar handoff');
 };
 const time=async(start,end)=>{
  await b.getByLabel('Starts',{exact:true}).fill(start);await b.getByLabel('Ends',{exact:true}).fill(end);
  await b.getByRole('button',{name:'Review only'}).click();
 };
 const exactCalendarReview=async()=>{
  await b.getByText('SAMPLE WORKSPACE · NO GOOGLE CHANGES',{exact:true}).waitFor();
  await b.getByText(/Primary Google Calendar; no guests/).waitFor();const panel=b.locator('#review-details');
  const text=await panel.innerText();assert.match(text,/start: 2026-03-08 01:30:00-05:00/);assert.match(text,/end: 2026-03-08 03:30:00-04:00/);
  assert.match(text,/time zone: America\/New_York/);assert.match(text,/title: Sample calendar handoff/);
 };
 await calendarForm();await time('2026-03-08T02:15','2026-03-08T03:30');
 await b.getByText(/Start: This local time does not exist/).waitFor();assert.equal(await b.locator('#review[open]').count(),0);
 await time('2026-11-01T01:15','2026-11-01T03:30');
 await b.getByText(/Start: This local time occurs twice/).waitFor();assert.equal(await b.locator('#review[open]').count(),0);
 if(process.env.JARVIS_SCREENSHOTS)await b.screenshot({path:resolve(out,`jarvis-calendar-${desktop?'desktop':'mobile'}-repeated.png`)});
 await time('2026-03-08T01:30','2026-03-08T03:30');await exactCalendarReview();
 if(process.env.JARVIS_SCREENSHOTS)await b.screenshot({path:resolve(out,`jarvis-calendar-${desktop?'desktop':'mobile'}-review.png`)});
 await b.getByRole('button',{name:'Cancel',exact:true}).click();await b.getByText('Canceled. Nothing changed.').waitFor();
 await b.getByRole('button',{name:'Connections',exact:true}).click();await b.getByRole('button',{name:'Upcoming events'}).click();
 await b.getByRole('button',{name:'Show results'}).click();
 const rendered=b.locator('.bubble .results').last();await rendered.getByText(/Sample planning session/).waitFor();
 assert.equal(await rendered.locator('div').count(),1);
 await calendarForm();await time('2026-03-08T01:30','2026-03-08T03:30');await exactCalendarReview();
 await b.getByRole('button',{name:'Approve',exact:true}).click();await b.getByText(/Created Sample calendar handoff/).waitFor();
 await b.getByRole('button',{name:'Connections',exact:true}).click();await b.getByRole('button',{name:'Upcoming events'}).click();
 await b.getByRole('button',{name:'Show results'}).click();
 await rendered.getByText(/Sample calendar handoff/).waitFor();assert.equal(await rendered.locator('div').count(),2);assert.deepEqual(sampleOutside,[]);
 console.log('Simulated Calendar blocks skipped and repeated times, reviews both exact offsets, cancels cleanly and adds exactly one approved event.');
 }finally{if(demoProc.exitCode===null){const exited=once(demoProc,'exit');demoProc.kill();await exited;}}

 }finally{await browser?.close();if(proc.exitCode===null){const exited=once(proc,'exit');proc.kill();await exited;}}
})().catch(e=>{console.error(e);process.exitCode=1;});
