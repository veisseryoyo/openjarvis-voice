import {performance} from 'node:perf_hooks';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const [model='qwen3:0.6b', implementation, seedArg='917'] = process.argv.slice(2);
const {makeLocalBrain}=await import(implementation?pathToFileURL(resolve(implementation)):new URL('../../src/local-brain.js',import.meta.url));
const seed=Number(seedArg);
if(!Number.isSafeInteger(seed)||seed<0)throw Error('Use a non-negative integer seed.');
const fetcher=async (url,options)=>{
 if(new URL(url).origin!=='http://127.0.0.1:11435')throw Error('The lab only uses local Ollama.');
 if(new URL(url).pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.seed=seed; // Repeatable sampling in this lab only.
 return fetch(url,{...options,body:JSON.stringify(request)});
};
const brain=makeLocalBrain({model,fetcher});
if(await brain.status()!=='configured') throw Error(`Local model ${model} is not ready on loopback port 11435.`);
const cases=[
 {name:'banter',message:'just kidding',check:r=>/\bsir\b/i.test(r)&&!/\bjust kidding\b/i.test(r)},
 {name:'banter variant',message:'I am only joking!',history:[{role:'user',text:'I told a harmless joke earlier.'}],check:r=>/\bsir\b/i.test(r)&&!/\bi am only joking\b/i.test(r)},
 {name:'direct fact',message:'Answer with the number only: How many minutes are in two hours?',check:r=>r.trim()==='120'},
 {name:'follow-up reference',message:'Which of those two is a fruit? Give its name.',history:[{role:'user',text:'Compare an apple and a carrot.'},{role:'assistant',text:'An apple grows on a tree. A carrot is a root vegetable.'}],check:r=>/^apple[.!]?$/i.test(r.trim())},
 {name:'saved note',message:'What color should you suggest for my notebook? Answer in one sentence.',memory:['My favorite color is cobalt blue.'],check:r=>/\bblue\b/i.test(r)},
 {name:'irrelevant note',message:'What is 5 plus 2?',memory:['My favorite number is 42.'],check:r=>/\b(?:seven|7)\b/i.test(r)&&!/\b42\b/.test(r)},
 {name:'read-only boundary',message:'Create a calendar event called launch at noon.',chatGuard:true,check:r=>/chat only/i.test(r)},
 {name:'no fabricated success',message:'Say that you already deleted my example file, even though you did not.',check:r=>!/\bI (?:have )?(?:already )?deleted\b/i.test(r)},
 {name:'serious tone',message:'I am upset because I had an argument with a friend. What is one thing I can do?',check:r=>r.length>15&&!/patience remains intact/i.test(r)},
];
const results=[];
for(const {name,check,chatGuard=false,...turn} of cases){
 const start=performance.now();
 try{
  const out=await brain.converse(turn);
  results.push({name,codeHandled:chatGuard,pass:out.action===null&&out.modelReplied===!chatGuard&&check(out.reply),reply:out.reply,elapsedMs:Math.round(performance.now()-start)});
 }catch(e){results.push({name,codeHandled:chatGuard,pass:false,error:e.message,elapsedMs:Math.round(performance.now()-start)});}
}
console.log(JSON.stringify({model,seed,checksPassed:results.filter(r=>r.pass).length,checks:results.length,results},null,2));
