// Synthetic account in the actual app UI: no credentials, Google traffic, or production Firebase fixture.
const assert=require('node:assert/strict');
const {build}=require('esbuild');
const {chromium}=require('playwright-core');
const {createServer}=require('node:net');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..');

(async()=>{
 const bundle=await build({entryPoints:[resolve(root,'src/app.js')],bundle:true,platform:'browser',format:'esm',write:false,plugins:[{
  name:'fixture-notes-only',setup(builder){builder.onResolve({filter:/^\.\/firebase\.js$/},()=>({path:resolve(root,'tests/fixtures/firebase-notes.mjs')}));}
 }]});
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const origin=`http://localhost:${port}`;
 const server=spawn(process.execPath,['serve.js'],{cwd:root,env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:origin,FIREBASE_PROJECT_ID:'demo-openjarvis-notes-browser',FIREBASE_APP_ID:'fixture-app',FIREBASE_WEB_API_KEY:'not-a-real-key'},stdio:['ignore','pipe','inherit']});
 let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Local app did not start.');})]);
  const fixtureMic=process.env.JARVIS_TEST_MIC_WAV;
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox',...(fixtureMic?['--use-fake-device-for-media-stream',`--use-file-for-fake-audio-capture=${fixtureMic}`]:[])]});
  const desktop=process.env.JARVIS_VIEWPORT==='desktop';
  const page=await browser.newPage({viewport:desktop?{width:1440,height:960}:{width:390,height:844}});page.setDefaultTimeout(10000);
  if(fixtureMic)await page.context().grantPermissions(['microphone'],{origin});
  const requests=[],outside=[],workspaceCalls=[];
  let modelError=false,fixtureVersion='0.0.1',calendarReadReady=false;
  await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin});
  await page.route('**/*',async route=>{
   const r=route.request(),u=new URL(r.url());
   if(u.origin==='https://www.googleapis.com'&&u.pathname==='/calendar/v3/calendars/primary/events'){
    const cors={'access-control-allow-origin':origin,'access-control-allow-headers':'authorization','access-control-allow-methods':'GET, OPTIONS'};
    if(r.method()==='OPTIONS'){await route.fulfill({status:204,headers:cors});return;}
    assert.equal(r.method(),'GET');workspaceCalls.push('read');
    assert.equal(await r.headerValue('authorization'),'Bearer fixture-workspace-token');
    if(calendarReadReady){await route.fulfill({json:{items:[{id:'fixture',summary:'Fixture Calendar event must not copy',start:{date:'2026-12-17'}}]},headers:cors});return;}
    await route.fulfill({json:{},status:401,headers:cors});return;
   }
   if(u.origin!==origin){outside.push(u.origin);await route.abort();return;}
   if(u.pathname==='/api/review'&&r.method()==='POST'){
    workspaceCalls.push('prepare');assert.equal(r.headers()['x-workspace-token'],'fixture-workspace-token');
    await route.fulfill({status:401,json:{error:'Google Workspace access expired. Connect Workspace again.',notApplied:true,workspaceExpired:true}});return;
   }
   if(u.pathname==='/api/decide'){workspaceCalls.push('unexpected decision');await route.abort();return;}

   if(u.pathname==='/app.js'){await route.fulfill({contentType:'text/javascript',body:bundle.outputFiles[0].text});return;}
   if(u.pathname==='/config.json'){await route.fulfill({json:{demo:false,voiceAvailable:true,localSpeechAvailable:!!fixtureMic,localModelStatus:'configured',voiceModel:'qwen3:0.6b',version:fixtureVersion,verificationFixture:true,firebase:{projectId:'demo-openjarvis-notes-browser'}}});return;}
   if(u.pathname==='/api/converse'){
    const body=r.postDataJSON();requests.push(body);
    if(modelError){await route.fulfill({status:502,json:{component:'model',error:'Fixture model error.'}});return;}
    await route.fulfill({json:{reply:`Fixture reply ${requests.length}`,modelReplied:true,speechId:null,action:null}});return;
   }
   await route.continue();
  });
  async function turn(text){const n=requests.length+1;await page.getByRole('textbox',{name:'Type a message'}).fill(text);await page.getByRole('button',{name:'Send',exact:true}).click();await page.getByText(`Fixture reply ${n}`,{exact:true}).waitFor();return requests.at(-1);}
  const open=()=>page.getByRole('button',{name:'Connections',exact:true}).click();
  const close=()=>page.getByRole('button',{name:'Close connections'}).click();
  await page.goto(origin);
  assert.deepEqual((await turn('Signed out before starting')).memory,[]);
  assert.equal(await page.locator('#memory-readout').isVisible(),false);
  await page.route('**/api/converse',route=>route.fulfill({status:413,json:{component:'conversation',error:'This turn is too long for the local model. Shorten your message or start a fresh chat, then send it again.'}}),{times:1});
  const longDraft=page.getByRole('textbox',{name:'Type a message'});
  await longDraft.fill('Keep this long-turn draft.');await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.getByText(/This turn is too long for the local model/).waitFor();
  assert.equal(await longDraft.inputValue(),'Keep this long-turn draft.');
  assert.equal(await page.getByText('MODEL ERROR',{exact:true}).count(),0);
  assert.ok(await page.getByRole('button',{name:'Send',exact:true}).isEnabled());
  console.log('Conversation-length error retained the draft without marking the model unavailable.');

  await open();await page.getByRole('button',{name:'Sign in with Google',exact:true}).click();await page.getByText(/fixture@example.invalid/).waitFor();await close();
  const signedIn=await turn('Signed in with the fixture account');
  assert.equal(signedIn.memory.length,4);assert.ok(signedIn.memory.every(s=>s.length===160));
  assert.deepEqual(await page.evaluate(()=>window.jarvisTestNotesTrace.at(-1)),{uid:'fixture-owner',limit:4});
  await page.locator('.readouts summary').click();
  await page.getByText('Saved notes included: 4 (last model turn)',{exact:true}).waitFor();
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-note-count-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  await page.locator('.readouts summary').click();
  if(fixtureMic){
   const record=async()=>{
    await page.evaluate(()=>{window.jarvisFailNextNotesRead=true;});
    await page.getByRole('button',{name:'Start recording',exact:true}).click();
    await page.getByText('LISTENING',{exact:true}).waitFor();
    await page.waitForTimeout(650);
    await page.getByRole('button',{name:'Stop recording and send',exact:true}).click();
    await page.getByText('Saved notes did not load. Retry or discard the recording. Nothing was sent.',{exact:true}).waitFor();
   };
   const retry=page.getByRole('button',{name:'Retry with saved notes',exact:true}),total=requests.length;
   await record();assert.equal(requests.length,total);
   if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-retry-notes-audio-${desktop?'desktop':'mobile'}.png`),fullPage:true});
   await retry.click();await page.getByText(`Fixture reply ${total+1}`,{exact:true}).waitFor();
   assert.equal(requests.length,total+1);assert.ok(requests.at(-1).clip.audio);assert.deepEqual(requests.at(-1).memory,signedIn.memory);
   await record();assert.equal(requests.length,total+1);
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
   await page.getByText('Recording discarded. Nothing was sent.',{exact:true}).waitFor();
   assert.equal(await retry.count(),0);assert.equal(requests.length,total+1);
   await page.clock.install();
   await record();assert.equal(requests.length,total+1);
   await page.clock.fastForward(61000);
   await page.getByText('Unsent recording expired. Nothing was sent.',{exact:true}).waitFor();
   assert.equal(await retry.count(),0);assert.equal(requests.length,total+1);
   console.log('Saved-note failures kept the recording for explicit retry. Later clips were dropped on backgrounding and expiry without uploading.');
  }else await page.clock.install();
  const requestCount=requests.length;
  await page.evaluate(()=>{window.jarvisHoldFixtureNotes=true;});
  await page.getByRole('textbox',{name:'Type a message'}).fill('Keep this draft while saved notes are slow.');
  await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.getByText('Loading saved notes…',{exact:true}).waitFor();
  await page.waitForFunction(()=>typeof window.jarvisReleaseFixtureNotes==='function');
  await page.clock.fastForward(12100);
  await page.getByText(/Saved memories took too long to load. Nothing was sent to the model/).waitFor();
  assert.equal(await page.locator('#message').inputValue(),'Keep this draft while saved notes are slow.');
  assert.equal(requests.length,requestCount);
  const restored=await page.locator('#message').evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight}));
  assert.equal(restored.height,restored.scroll);
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-draft-expanded-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  await page.locator('#message').fill(Array.from({length:20},(_,i)=>`Long draft line ${i}`).join('\n'));
  const capped=await page.locator('#message').evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight}));
  assert.ok(capped.height<=128&&capped.scroll>capped.height);
  assert.ok(await page.getByRole('button',{name:'Send',exact:true}).isVisible());
  await page.locator('#message').fill('Keep this draft while saved notes are slow.');
  await page.evaluate(()=>{window.jarvisHoldFixtureNotes=false;window.jarvisReleaseFixtureNotes();});
  await page.clock.fastForward(100);
  assert.equal(requests.length,requestCount);
  assert.deepEqual((await turn('A new turn loads current notes')).memory,signedIn.memory);
  console.log('A slow saved-note read timed out without a model request, kept the draft and did not replay when notes returned.');
  await open();await page.getByRole('button',{name:'Saved memory',exact:true}).click();
  const noteDraft=page.getByRole('textbox',{name:'New memory'}),saveMemory=page.getByRole('button',{name:'Save memory',exact:true});
  await page.evaluate(()=>{window.jarvisFailNextNoteSave=true;});
  await noteDraft.fill('Check receipts after saving a note.');await saveMemory.click();
  await page.getByText(/Could not confirm the save. Your draft is still here/).waitFor();
  assert.equal(await noteDraft.inputValue(),'Check receipts after saving a note.');
  await page.getByRole('button',{name:'Close saved memory'}).click();
  await open();await page.getByRole('button',{name:'Saved memory',exact:true}).click();
  assert.equal(await page.locator('.note').filter({hasText:/Check receipts after saving/}).count(),0);
  await page.evaluate(()=>{window.jarvisFailNextNotesRead=true;});
  await saveMemory.click();
  await page.getByText(/Memory saved. The list could not refresh/).waitFor();
  assert.equal(await noteDraft.inputValue(),'');
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-note-save-receipt-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  await page.getByRole('button',{name:'Close saved memory'}).click();
  await open();await page.getByRole('button',{name:'Saved memory',exact:true}).click();
  const savedNote=page.locator('.note').filter({hasText:/Check receipts after saving/});
  assert.equal(await savedNote.count(),1);
  page.once('dialog',d=>d.accept());await savedNote.getByRole('button',{name:'Forget'}).click();
  await savedNote.waitFor({state:'hidden'});
  console.log('Saved-notes UI distinguishes an unconfirmed write from a confirmed write with a failed list refresh.');
  const firstNote=page.locator('.note').filter({hasText:/Fixture 0:/}).getByRole('button',{name:'Forget'});
  page.once('dialog',d=>d.dismiss());await firstNote.click();assert.equal(await firstNote.count(),1);
  page.once('dialog',d=>d.accept());await firstNote.click();
  await page.getByText(/Memory removed. Earlier chat context/).waitFor();assert.equal(await firstNote.count(),0);
  await page.getByRole('button',{name:'Close saved memory'}).click();
  const afterForget=await turn('First turn after forgetting');
  assert.deepEqual(afterForget.history,[]);assert.ok(afterForget.memory[0].startsWith('Fixture 1:'));
  assert.ok(afterForget.memory.every(s=>!s.startsWith('Fixture 0:')));
  await page.locator('.readouts summary').click();await page.getByRole('button',{name:'Start fresh chat',exact:true}).click();
  await page.getByRole('button',{name:'Start fresh',exact:true}).click();
  await page.getByText("Fresh chat started. Saved notes stay available.",{exact:true}).waitFor();
  const fresh=await turn('Fresh chat remains signed in');assert.deepEqual(fresh.history,[]);assert.deepEqual(fresh.memory,afterForget.memory);
  await open();await page.getByRole('button',{name:'Connect Google Workspace',exact:true}).click();
  await page.getByText('fixture@example.invalid · Workspace connected',{exact:true}).waitFor();
  calendarReadReady=true;
  await page.getByRole('button',{name:'Upcoming events',exact:true}).click();
  await page.getByRole('button',{name:'Show results',exact:true}).click();
  await page.getByText(/Fixture Calendar event must not copy/).waitFor();
  await page.getByRole('textbox',{name:'Type a message'}).fill('Do not copy this unsent draft.');
  if(!await page.locator('.readouts').evaluate(d=>d.open))await page.locator('.readouts summary').click();
  await page.getByRole('button',{name:'Copy chat transcript',exact:true}).click();
  await page.getByText('Chat copied to clipboard.',{exact:true}).waitFor();
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(copied,/You: Fresh chat remains signed in/);assert.match(copied,/Jarvis: Fixture reply/);
  assert.doesNotMatch(copied,/Fixture Calendar event|unsent draft|Fixture 1:/);
  assert.equal(await page.getByRole('textbox',{name:'Type a message'}).inputValue(),'Do not copy this unsent draft.');
  console.log('Explicit clipboard copy included only visible chat bubbles, not notes, Workspace results or the draft.');
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-copy-chat-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  await page.locator('.readouts summary').click();
  await open();calendarReadReady=false;
  await page.getByRole('button',{name:'Upcoming events',exact:true}).click();
  await page.getByRole('button',{name:'Show results',exact:true}).click();
  await page.locator('#status').filter({hasText:/^Google Workspace access expired\. Connect Workspace again\.$/}).waitFor().catch(async error=>{console.error('Workspace fixture state:',workspaceCalls,await page.locator('#status').textContent());throw error;});
  await open();await page.getByText('fixture@example.invalid · Workspace not connected',{exact:true}).waitFor();
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-workspace-expired-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  await page.getByRole('button',{name:'Connect Google Workspace',exact:true}).click();
  await page.getByText('fixture@example.invalid · Workspace connected',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Prepare a change',exact:true}).click();
  await page.getByLabel('Title',{exact:true}).fill('Fixture title');
  await page.getByRole('button',{name:'Review only',exact:true}).click();
  await page.locator('#status').filter({hasText:/^Google Workspace access expired\. Connect Workspace again\.$/}).waitFor().catch(async error=>{console.error('Workspace fixture state:',workspaceCalls,await page.locator('#status').textContent());throw error;});
  assert.deepEqual(workspaceCalls,['read','read','prepare']);
  assert.deepEqual((await turn('Notes after Workspace access expired')).memory,afterForget.memory);
  console.log('Simulated Workspace expiry cleared only the Workspace connection, preserved notes and never submitted a decision.');
  await open();await page.getByRole('button',{name:'Sign out',exact:true}).click();await page.getByRole('button',{name:'Sign in with Google',exact:true}).waitFor();await close();
  assert.equal(await page.locator('#memory-readout').getAttribute('hidden'),'');
  const signedOut=await turn('Signed out again');assert.deepEqual(signedOut.memory,[]);assert.deepEqual(signedOut.history,[]);
  assert.deepEqual(outside,[]);console.log('Synthetic signed-in browser test verified bounded saved notes, Forget, fresh chat and sign-out. No Google request.');
  await open();await page.getByRole('button',{name:'Sign in with Google',exact:true}).click();await page.getByText(/fixture@example.invalid/).waitFor();await close();
  modelError=true;
  const preserved=page.getByRole('textbox',{name:'Type a message'});
  await preserved.fill('Keep this draft for after reload.');await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.getByText('MODEL ERROR',{exact:true}).waitFor();
  fixtureVersion='0.0.2';await page.getByRole('button',{name:'Check local setup'}).click();
  await page.getByText('RELOAD REQUIRED',{exact:true}).waitFor();
  await page.getByText(/Copy any draft or transcript you want to keep/).waitFor();
  assert.equal(await preserved.inputValue(),'Keep this draft for after reload.');
  assert.equal(await page.getByRole('button',{name:'Connections',exact:true}).count(),0);
  assert.ok(await page.locator('#manual-workspace').isDisabled());
  assert.ok(await page.locator('#send').isDisabled());
  assert.deepEqual(workspaceCalls,['read','read','prepare']);
  if(process.env.JARVIS_SCREENSHOTS)await page.screenshot({path:resolve(process.env.JARVIS_SCREENSHOTS,`jarvis-reload-draft-${desktop?'desktop':'mobile'}.png`),fullPage:true});
  console.log('A simulated update held chat and manual Workspace controls and left the draft readable before reload.');

 }finally{await browser?.close();if(server.exitCode===null){const exit=once(server,'exit');server.kill();await exit;}}
})().catch(error=>{console.error(error);process.exitCode=1;});
