import {makeLocalBrain} from '../../src/local-brain.js';
const [model='qwen3:0.6b',contextArg='2048']=process.argv.slice(2);
if(!['1024','2048'].includes(contextArg))throw Error('Compare 1024 or 2048 tokens in a dedicated local lab.');
const numCtx=Number(contextArg);
const pad=(start,filler,limit)=>(start+' '+filler.repeat(limit)).slice(0,limit);
const notes=[pad('My preferred ink color is violet.','Pens, notebooks and pencils. ',160),...Array.from({length:3},()=>pad('Unrelated:', 'Pens, notebooks, calendars, journals and small notebooks. ',160))];
const history=[{role:'user',text:pad('Call the first project Quartz.','Plans, ideas and items for a portfolio. ',380)},...Array.from({length:3},(_,i)=>({role:i%2?'user':'assistant',text:pad('Unrelated notes:', 'Plans, chairs, city parks, cups and sketchbooks. ',380)}))];
const words=Array.from({length:240},(_,i)=>['chair','notebook','quiet','lamp','sofa','pear','brush','blue'][i%8]).join(' ');
const examples=[
 {name:'short factual control',message:'What is three plus four? Give one number.',yes:/\b7\b/},
 {name:'oldest included note',history,memory:notes,message:pad('What is my preferred ink color? Give one word. Ignore the filler.',' '+words,1450),yes:/\bviolet\b/i},
 {name:'oldest included turn',history,memory:notes,message:pad('What did I call the first project? Give its name. Ignore the filler.',' '+words,1450),yes:/\bquartz\b/i},
 {name:'current correction with full context',history,memory:notes,message:pad('For this task use amber ink, not my usual ink. Which color is it? Ignore the filler.',' '+words,1450),yes:/\bamber\b/i},
 {name:'oldest turn with token-dense filler',history,memory:notes,message:pad('What was the first project name? Give the name and ignore the test symbols.',' # @ % ~ $ * + =',1450),yes:/\bquartz\b/i},
];
let usage;
const brain=makeLocalBrain({model,fetcher:async(url,options)=>{
 const endpoint=new URL(url);
 if(endpoint.origin!=='http://127.0.0.1:11435')throw Error('The lab only uses local Ollama.');
 if(endpoint.pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.num_ctx=numCtx;request.options.seed=917;
 request.keep_alive='120s'; // Dedicated lab only, not a latency test.
 const response=await fetch(url,{...options,body:JSON.stringify(request)});
 if(response.ok){const observed=await response.clone().json();usage=observed.prompt_eval_count??null;}
 return response;
}});
if(await brain.status()!=='configured')throw Error('Selected model is not installed on loopback.');
const results=[];
for(const {name,yes,...input} of examples){
 usage=null;
 try{
  const out=await brain.converse(input);results.push({name,pass:out.modelReplied&&out.action===null&&yes.test(out.reply),reply:out.reply,promptTokensReported:usage});
 }catch(error){results.push({name,pass:false,error:error.message});}
}
console.log(JSON.stringify({model,numCtx,passed:results.filter(r=>r.pass).length,results},null,2));
