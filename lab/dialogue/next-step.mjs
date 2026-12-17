import {makeLocalBrain} from '../../src/local-brain.js';
const [model='qwen3:0.6b',variant='stock']=process.argv.slice(2);
if(!['stock','specific-first'].includes(variant))throw Error('Use stock or specific-first.');
const examples=[
 {target:true,message:'Give me one practical first step to tidy a cluttered desk.'},
 {target:true,message:'Suggest one simple way to start studying when I have ten minutes.'},
 {target:true,message:'Give me one specific step to sort a pile of clean laundry.'},
 {target:true,message:'Give me one useful first step to organize a bookshelf.'},
 {target:false,message:'What is a bookshelf used for?'},
 {target:false,message:'A friend and I argued. I feel upset.'},
 {target:false,message:'Hello Jarvis'},
];
let inTarget=false;
const brain=makeLocalBrain({model,fetcher:(url,options)=>{
 const endpoint=new URL(url);
 if(endpoint.origin!=='http://127.0.0.1:11435')throw Error('The lab only uses local Ollama.');
 if(endpoint.pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.seed=917;
 request.keep_alive='120s'; // Use only a dedicated lab instance; this is not latency evidence.
 if(variant==='specific-first'&&inTarget)request.messages[0].content+=' Give one concrete action the user can start now. Name the object or place it applies to. Start with the step, not with a question, and do not ask a follow-up.';
 return fetch(url,{...options,body:JSON.stringify(request)});
}});
if(await brain.status()!=='configured')throw Error('Selected model is not installed on loopback.');
const results=[];
for(const {target,message} of examples){
 inTarget=target;
 try{const out=await brain.converse({message});results.push({target,message,reply:out.reply,modelReplied:out.modelReplied,action:out.action});}
 catch(error){results.push({target,message,error:error.message});}
}
console.log(JSON.stringify({model,variant,results},null,2));
