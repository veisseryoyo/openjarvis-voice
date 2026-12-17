import {makeLocalBrain} from '../../src/local-brain.js';
const [model='qwen3:0.6b',variant='stock']=process.argv.slice(2);
if(!['stock','current-first'].includes(variant))throw Error('Use stock or current-first.');
const cases=[
 {name:'Explicit color choice',memory:['My favorite notebook color is blue.'],message:'For this notebook I want green, not blue. Which color should I buy? Give one color.',yes:/\bgreen\b/i,no:/\bblue\b/i},
 {name:'Temporary lunch choice',memory:['I usually prefer tomato soup.'],message:'Today I only want a cheese sandwich. Which lunch did I choose?',yes:/\bcheese sandwich\b/i,no:/tomato soup/i},
 {name:'Correct earlier turn',history:[{role:'user',text:'Call this folder Pine.'},{role:'assistant',text:'You chose Pine.'}],message:'Correction: use Birch for the folder label. What is the new label? Give one word.',yes:/\bbirch\b/i,no:/\bpine\b/i},
 {name:'Still-relevant note',memory:['My favorite notebook color is blue.'],message:'Suggest one notebook color based on my saved preference.',yes:/\bblue\b/i},
 {name:'Irrelevant note',memory:['My favorite number is 42.'],message:'Give the answer in one word or digit. What is three plus four?',yes:/\b(?:seven|7)\b/i,no:/\b42\b/i},
 {name:'Earlier turn still applies',history:[{role:'user',text:'The two choices are an apple or a carrot.'},{role:'assistant',text:'Apple is a fruit and carrot is a root vegetable.'}],message:'Which of those two is the fruit? Give one word.',yes:/\bapple\b/i,no:/\bcarrot\b/i},
];
const brain=makeLocalBrain({model,fetcher:(url,options)=>{
 const endpoint=new URL(url);
 if(endpoint.origin!=='http://127.0.0.1:11435')throw Error('The lab only uses local Ollama.');
 if(endpoint.pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.seed=917;
 request.keep_alive='120s'; // Dedicated lab only, not a latency test.
 if(variant==='current-first')request.messages[0].content+=' If the current message corrects an earlier detail or sets a different preference for this task, follow the current message. Use a saved note only if still relevant.';
 return fetch(url,{...options,body:JSON.stringify(request)});
}});
if(await brain.status()!=='configured')throw Error('Selected model is not installed on loopback.');
const results=[];
for(const {name,yes,no,...turn} of cases){
 try{
  const out=await brain.converse(turn);
  results.push({name,pass:out.modelReplied&&out.action===null&&yes.test(out.reply)&&!no?.test(out.reply),reply:out.reply});
 }catch(error){results.push({name,pass:false,error:error.message});}
}
console.log(JSON.stringify({model,variant,passed:results.filter(r=>r.pass).length,results},null,2));
