// Profile only a dedicated developer Ollama instance. This is not app code.
import {performance} from 'node:perf_hooks';
import {setTimeout as pause} from 'node:timers/promises';
import {makeLocalBrain} from '../../src/local-brain.js';

const base='http://127.0.0.1:11435';
const [confirm,model='qwen3:0.6b',sampleArg='4']=process.argv.slice(2);
const samples=Number(sampleArg);
if(confirm!=='--local-dev-only'||!['qwen3:0.6b','qwen3:1.7b'].includes(model)||!Number.isInteger(samples)||samples<2||samples>5){
 throw Error('Usage: node lab/dialogue/profile.mjs --local-dev-only MODEL [2–5 samples per mode]');
}
const local=(path, options={})=>fetch(`${base}${path}`,{redirect:'error',signal:AbortSignal.timeout(5000),...options});
async function running(){
 const response=await local('/api/ps');
 if(!response.ok)throw Error('Could not check current models. Use a dedicated dev server.');
 const {models}=await response.json();if(!Array.isArray(models))throw Error('Unexpected Ollama running models response.');
 return models;
}
async function waitForEmpty(){
 for(let i=0;i<18;i++){
  if(!(await running()).length)return;
  await pause(125);
 }
 throw Error('A model stayed loaded. Stop the lab, or use an idle dedicated dev Ollama.');
}
if((await running()).length)throw Error('This lab requires a dedicated dev Ollama with no loaded models.');
const toMs=x=>Number.isFinite(x)?Math.round(x/1e6):null;
let profile, keepAlive='0s';
const brain=makeLocalBrain({model,fetcher:async(url,options)=>{
 if(new URL(url).origin!==base)throw Error('Only loopback Ollama is allowed.');
 if(new URL(url).pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.keep_alive=keepAlive;request.options.seed=917;
 const response=await fetch(url,{...options,body:JSON.stringify(request)});
 if(response.ok){
  const result=await response.clone().json();
  profile={loadMs:toMs(result.load_duration),promptMs:toMs(result.prompt_eval_duration),generateMs:toMs(result.eval_duration),ollamaMs:toMs(result.total_duration),tokens:result.eval_count??null};
 }
 return response;
}});
if(await brain.status()!=='configured')throw Error(`Install ${model} on the dedicated dev instance before running this lab.`);
const prompts=['What is the capital of France? Give a short answer.','Why is the daytime sky usually blue? One short sentence.','How many days are in two weeks? Give a short answer.','Name a useful way to start a study session. One short sentence.','What is one difference between a lake and a river? One short sentence.'];
const rows=[];
try{
 for(const [mode,ttl] of [['unload-each','0s'],['keep-warm','15s']]){
  keepAlive=ttl;
  for(let i=0;i<samples;i++){
   if(mode==='unload-each'||i===0)await waitForEmpty();
   profile=null;const residentBefore=(await running()).some(m=>m.model===model||m.name===model);
   const start=performance.now();
   const out=await brain.converse({message:prompts[i]});
   if(!out.modelReplied||!profile)throw Error('No measured model reply.');
   rows.push({mode,turn:i+1,residentBefore,wallMs:Math.round(performance.now()-start),...profile});
  }
 }
 console.log(JSON.stringify({model,samples,rows},null,2));
}finally{
 if(keepAlive!=='0s'){
  const response=await local('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,keep_alive:0})});
  if(!response.ok)throw Error('Could not explicitly unload the warm lab model; configured lab keep-alive was 15 seconds.');
 }
}
