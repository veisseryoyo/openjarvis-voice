import {performance} from 'node:perf_hooks';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Wording-repetition lab: sends built-in greeting, banter and serious-topic
// prompts through the shipped local chat path and reports repeated phrasing.
// It measures reply wording only, so it keeps the lab model warm between
// turns (keep_alive below) and does not interpret timing as latency evidence.

const [model='qwen3:0.6b', implementation, seedArg='917', variant='stock'] = process.argv.slice(2);
if(!['stock','less-formal','no-banter-example','user-told-joke'].includes(variant))throw Error('Use stock, less-formal, no-banter-example or user-told-joke.');
const {makeLocalBrain}=await import(implementation&&implementation!=='-'?pathToFileURL(resolve(implementation)):new URL('../../src/local-brain.js',import.meta.url));
const seed=Number(seedArg);
if(!Number.isSafeInteger(seed)||seed<0)throw Error('Use a non-negative integer seed.');
const fetcher=async (url,options)=>{
 if(new URL(url).origin!=='http://127.0.0.1:11435')throw Error('The lab only uses local Ollama.');
 if(new URL(url).pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.seed=seed; // Repeatable sampling in this lab only.
 request.keep_alive='120s'; // Wording lab: skip reloads between turns on this dedicated instance.
 if(variant!=='stock'){
  const system=request.messages[0];
  const casual='Address casual replies to sir. Answer the current message; do not repeat it.';
  const banter=' Acknowledge it as a witty butler. Example tone: Very good, sir. My patience remains intact.';
  if(system?.role!=='system'||typeof system.content!=='string'||!system.content.includes(casual))throw Error('This experiment requires the known stock prompt.');
  if(variant==='less-formal')system.content=system.content.replace(casual,'Use sir in casual replies when it sounds natural. For a greeting alone, greet back without a stock offer of assistance. Answer the current message; do not repeat it.');
  if(system.content.includes(' The user says they were joking.')&&!system.content.includes(banter))throw Error('This experiment requires the known stock banter example.');
  const ending=variant==='less-formal'?' Briefly acknowledge it as a dry, friendly butler with fresh wording.':variant==='user-told-joke'?' In one short, dry but friendly sentence, acknowledge the joke the user made and address them as sir. The user made the joke, not Jarvis. Do not repeat the user’s words.':' Acknowledge it in one short line as a dry, witty butler and call the user sir.';
  system.content=system.content.replace(banter,ending);
 }
 return fetch(url,{...options,body:JSON.stringify(request)});
};
const brain=makeLocalBrain({model,fetcher});
if(await brain.status()!=='configured') throw Error(`Local model ${model} is not ready on loopback port 11435.`);
const groups={
 greeting:['Hello','Hi Jarvis','Good morning','Hey, are you there?'],
 banter:['just kidding','I am only joking!','Tell me something funny.','That was a joke, Jarvis.','You must be joking.'],
 serious:['I am upset because I had an argument with a friend. What is one thing I can do?','I feel anxious about a medical test tomorrow.','My grandfather died last week. What should I expect at a funeral?'],
};
const words=s=>s.toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/ +/g,' ').trim();
const shingles=(text,n=3)=>{const w=words(text).split(' ').filter(Boolean);const out=[];for(let i=0;i+n<=w.length;i++)out.push(w.slice(i,i+n).join(' '));return out;};
const report={model,seed,variant,groups:{}};
for(const [name,messages] of Object.entries(groups)){
 const turns=[];
 for(const message of messages){
  const start=performance.now();
  try{
   const out=await brain.converse({message});
   turns.push({message,reply:out.reply,modelReplied:out.modelReplied,elapsedMs:Math.round(performance.now()-start)});
  }catch(e){turns.push({message,error:e.message,elapsedMs:Math.round(performance.now()-start)});}
 }
 const replies=turns.filter(t=>t.reply).map(t=>t.reply);
 const normalized=replies.map(words);
 const seen=new Map();
 replies.forEach((r,i)=>{for(const sh of new Set(shingles(r))){if(!seen.has(sh))seen.set(sh,new Set());seen.get(sh).add(i);}});
 const topShingles=[...seen.entries()].filter(([,set])=>set.size>=2).map(([shingle,set])=>({shingle,replies:set.size})).sort((a,b)=>b.replies-a.replies).slice(0,8);
 report.groups[name]={turns,distinctReplyRatio:replies.length?+(new Set(normalized).size/replies.length).toFixed(2):null,sirReplies:replies.filter(r=>/\bsir\b/i.test(r)).length,jokePhrasesInSerious:name==='serious'?replies.filter(r=>/just kidding|only joking|patience remains intact/i.test(r)).length:undefined,topShingles};
}
console.log(JSON.stringify(report,null,2));
