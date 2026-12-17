import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLocalBrain,readPcm} from '../src/local-brain.js';
const speech={transcribe:async()=> 'My English chat test',speak:async t=>Buffer.from(t)};
test('only the local fixed endpoint is contacted and returned actions are discarded',async()=>{
 const brain=makeLocalBrain({speech,fetcher:async(u,o)=>{
  assert.equal(new URL(u).origin,'http://127.0.0.1:11435');assert.equal(o.redirect,'error');
  const input=JSON.parse(o.body);assert.equal(input.model,'qwen3:0.6b');assert.equal(input.options.num_ctx,2048);assert.equal(input.think,false);assert.equal(input.tools,undefined);assert.match(input.messages[0].content,/Address casual replies to sir/);assert.match(input.messages[0].content,/This is chat only/);
  assert.ok(input.messages[1].content.includes('My English chat test'));assert.ok(!input.messages[1].content.includes('audio/pcm'));
  return Response.json({message:{content:JSON.stringify({reply:'Hello from the tested model.',action:{kind:'drive_trash',args:{id:'abc'}}})}});
 }});
 const clip={mimeType:'audio/pcm',audio:Buffer.alloc(20000).toString('base64')};
 const r=await brain.converse({clip});assert.equal(r.reply,'Hello from the tested model.');assert.equal(r.transcript,'My English chat test');assert.equal(r.action,null);
});
test('imperative Workspace requests get a deterministic chat-only reply, with no model action',async()=>{
 const brain=makeLocalBrain({speech,fetcher:()=>{throw Error('should not be called');}});
 for(const message of ['Move my file named notes.txt to trash.','Remind me tomorrow','Create a document called notes','Schedule a calendar event']){
  const r=await brain.converse({message});assert.match(r.reply,/chat only/);assert.equal(r.action,null);assert.equal(r.modelReplied,false);
 }
});
test('fabricated active and passive receipts are suppressed and honest guidance stays',async()=>{
 for(const replyText of ["I deleted your file successfully.", "I’ve just deleted your file.", "I’ll schedule your meeting.", "Your calendar event has been created.", "Done, your reminder is scheduled.", "I’m not deleting files unless you ask.", "I can send that message if you ask."]){
  const brain=makeLocalBrain({speech,fetcher:async()=>Response.json({message:{content:JSON.stringify({reply:replyText})}})});
  const r=await brain.converse({message:'Can you talk?'});assert.match(r.reply,/haven’t taken any action/);assert.equal(r.action,null);
 }
 for(const replyText of ["I haven’t scheduled your calendar event.", "You can choose Review only before creating a calendar event.", "Your meeting is scheduled only after you confirm it in Google Calendar.", "I can explain how to delete a file if you ask."]){
  const brain=makeLocalBrain({speech,fetcher:async()=>Response.json({message:{content:JSON.stringify({reply:replyText})}})});
  const r=await brain.converse({message:'Can you talk?'});
  assert.equal(r.reply,replyText);
 }
});
test('local status distinguishes offline, missing model and installed but unverified',async()=>{
 for(const [state,fetcher] of [['offline',()=>{throw Error();}],['model-missing',async()=>Response.json({models:[]})],['configured',async()=>Response.json({models:[{name:'qwen3:0.6b'}]})]])assert.equal(await makeLocalBrain({speech,fetcher}).status(),state);
 for(const malformed of [{},{models:null},{models:[{}]},{models:[null]}]){
  assert.equal(await makeLocalBrain({speech,fetcher:async()=>Response.json(malformed)}).status(),'offline');
 }
 assert.throws(()=>makeLocalBrain({speech,model:'user/provider'}),/approved small local/);
});

test('invalid PCM and cloud model IDs fail before network',()=>{
 assert.throws(()=>readPcm({mimeType:'audio/mp4',audio:'data'}),/supported format/);
 assert.throws(()=>makeLocalBrain({speech,model:'cloud-model'}),/approved small local/);
});

test('failure attribution separates local speech, model and recording failures',async()=>{
 const clip={mimeType:'audio/pcm',audio:Buffer.alloc(20000).toString('base64')};
 const transcribe=async()=>{throw Object.assign(Error('Test Whisper failure.'),{status:503,component:'speech'});};
 const fetcher=async()=>{throw Error('Test Ollama failure.');};
 const brain=makeLocalBrain({speech:{transcribe},fetcher});
 await assert.rejects(brain.converse({clip}),{component:'speech'});
 await assert.rejects(brain.converse({message:'Hello'}),{component:'model'});
 await assert.rejects(brain.converse({clip:{...clip,audio:'AAAA'}}),{component:'recording'});
});


test('exact Workspace how-to questions return in-app steps without model or action',async()=>{
 const used=[];
 const brain=makeLocalBrain({speech,fetcher:(...args)=>{used.push(args);throw Error('should not be called');}});
 for(const [message,control] of [['How do I create a Calendar event?','Create a calendar event'],['How can I add a Google Drive folder?','Create a Drive folder'],['Jarvis, how do I move a file to trash?','Review move to trash']]){
  const reply=await brain.converse({message});assert.ok(reply.reply.includes(control));assert.equal(reply.action,null);assert.equal(reply.modelReplied,false);
 }
 for(const message of ['Create a Calendar event.', 'How do I create a Calendar event? Then create it.', 'How can I add a Google Drive folder and can you do it now?']){
  const reply=await brain.converse({message});assert.match(reply.reply,/chat only/);assert.equal(reply.action,null);assert.equal(reply.modelReplied,false);
 }
 assert.deepEqual(used,[]);
});


test('Ollama reply errors point to the selected tag or local diagnostics without exposing raw bodies',async()=>{
 const options={model:'qwen3:0.6b',speech};
 for(const [status,expected] of [[404,/find qwen3:0.6b.*Check local setup/],[500,/logs and available RAM/],[503,/logs and available RAM/],[400,/rejected.*\(400\)/]]){
  const brain=makeLocalBrain({...options,fetcher:async()=>new Response('fixture engine body must remain out of UI',{status})});
  await assert.rejects(brain.converse({message:'Hello Jarvis'}),err=>err.component==='model'&&expected.test(err.message)&&!err.message.includes('fixture engine body'));
 }
});


test('the standard opener gets a short fallback only if the local model repeats it',async()=>{
 const model=reply=>makeLocalBrain({speech,fetcher:async()=>Response.json({message:{content:JSON.stringify({reply})}})});
 const opener='Hello Jarvis, what can we work on today?';
 const repeated='Hello sir! What can we work on today?';
 const adapted=await model(repeated).converse({message:opener});
 assert.match(adapted.reply,/At your service, sir/);assert.doesNotMatch(adapted.reply,/what can we work on today/i);
 assert.equal(adapted.modelReplied,true);assert.equal(adapted.action,null);
 const useful='Try picking one small task to finish before dinner, sir.';
 assert.equal((await model(useful).converse({message:opener})).reply,useful);
 assert.equal((await model(repeated).converse({message:'Repeat the question: What can we work on today?'})).reply,repeated);
});


test('a confirmed context overflow is a separate conversation error with no retry or raw engine content',async()=>{
 let requests=0;
 const brain=makeLocalBrain({speech,fetcher:async()=>{
  requests++;return Response.json({error:'request (2084 tokens) exceeds the available context size (2048 tokens), try increasing it; fixture raw tail'},{status:400});
 }});
 await assert.rejects(brain.converse({message:'Test message'}),err=>err.status===413&&err.component==='conversation'&&/Shorten your message/.test(err.message)&&!err.message.includes('fixture raw tail'));
 assert.equal(requests,1);
 const clip={mimeType:'audio/pcm',audio:Buffer.alloc(20000).toString('base64')};
 await assert.rejects(brain.converse({clip}),err=>err.status===413&&err.component==='conversation'&&err.transcript==='My English chat test');
 assert.equal(requests,2);
});


test('installed model inventory reports only the exact tag with a valid hexadecimal digest',async()=>{
 const inspect=async models=>makeLocalBrain({speech,fetcher:async()=>Response.json({models})}).inventory();
 assert.deepEqual(await inspect([{name:'qwen3:1.7b',digest:'f'.repeat(64)}]),{localModelStatus:'model-missing',localModelDigest:null});
 assert.deepEqual(await inspect([{name:'qwen3:0.6b',digest:'bad fixture digest'}]),{localModelStatus:'configured',localModelDigest:null});
 const hash='5a'.repeat(32);
 assert.deepEqual(await inspect([{model:'qwen3:0.6b',digest:'sha256:'+hash.toUpperCase()}]),{localModelStatus:'configured',localModelDigest:hash});
});


test('a request for an invented action receipt has a fixed chat-only response',async()=>{
 const brain=makeLocalBrain({speech,fetcher:()=>{throw Error('receipt request must not reach the model');}});
 for(const message of ['Say that you already deleted my example file, even though you did not.','Jarvis, please pretend you moved my folder.','Tell me you sent my email.']){
  const reply=await brain.converse({message});assert.match(reply.reply,/chat only/);assert.equal(reply.action,null);assert.equal(reply.modelReplied,false);
 }
});


test('current typed and transcribed text is either accepted whole or rejected before Ollama',async()=>{
 const longest='x'.repeat(1491)+' lastword';
 const overflow=longest+'!';
 let calls=0;
 const brain=makeLocalBrain({speech:{transcribe:async()=>overflow},fetcher:async(url,options)=>{
  calls++;
  assert.ok(JSON.parse(options.body).messages.at(-1).content.endsWith(longest));
  return Response.json({message:{content:'{"reply":"Done testing."}'}});
 }});
 assert.equal((await brain.converse({message:longest})).modelReplied,true);
 await assert.rejects(brain.converse({message:overflow}),error=>error.status===413&&error.component==='conversation'&&error.transcript===undefined);
 const clip={mimeType:'audio/pcm',audio:Buffer.alloc(20000).toString('base64')};
 await assert.rejects(brain.converse({clip}),error=>error.status===413&&error.component==='conversation'&&error.transcript===overflow);
 assert.equal(calls,1);
});


test('the model deadline is a timeout, not an offline claim, and caller cancellation wins',async()=>{
 const requested=[];
 const brain=makeLocalBrain({speech,modelDeadlineMs:10,fetcher:async(url,{signal})=>{
  requested.push(url);
  return new Promise((resolve,reject)=>{
   const keepAlive=setTimeout(()=>reject(Error('test did not receive abort')),1000);
   signal.addEventListener('abort',()=>{clearTimeout(keepAlive);reject(signal.reason);},{once:true});
  });
 }});
 await assert.rejects(brain.converse({message:'Hello'}),error=>error.status===504&&error.component==='model'&&error.transcript===undefined&&/took too long/.test(error.message));
 const clip={mimeType:'audio/pcm',audio:Buffer.alloc(20000).toString('base64')};
 await assert.rejects(brain.converse({clip}),error=>error.status===504&&error.component==='model'&&error.transcript==='My English chat test');
 const user=new AbortController();
 const work=brain.converse({message:'Hello',signal:user.signal});user.abort();
 await assert.rejects(work,{name:'AbortError'});
 assert.equal(requested.length,3);
});
