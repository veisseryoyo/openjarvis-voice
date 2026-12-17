// Dedicated local lab only. The temporary warm setting is not a latency test.
import {makeLocalBrain} from '../../src/local-brain.js';
const [declared,variant='stock',seedArg='917']=process.argv.slice(2);
const seed=Number(seedArg);
if(declared!=='--local-dev-only'||!['stock','format-hint'].includes(variant)||!Number.isSafeInteger(seed)||seed<0)throw Error('Usage: node lab/dialogue/exact-replies.mjs --local-dev-only [stock|format-hint] [seed]');
const examples=[
 {id:'minutes',shape:'number',message:'Answer with the number only: How many minutes are in two hours?',valid:r=>r==='120'},
 {id:'week',shape:'number',message:'Reply with one number only: How many days are in a week?',valid:r=>r==='7'},
 {id:'fruit',shape:'word',message:'Which one is a fruit? Answer with one word only.',history:[{role:'user',text:'Compare an apple and a carrot.'},{role:'assistant',text:'An apple grows on a tree. A carrot is a root vegetable.'}],valid:r=>/^apple$/i.test(r)},
 {id:'night',shape:'word',message:'Is the moon a star or a satellite? Answer with one word only.',valid:r=>/^satellite$/i.test(r)},
 {id:'anagram',shape:'letters',message:'Print only the uppercase letters ABC in reverse order.',valid:r=>r==='CBA'},
 {id:'notebook',message:'Which color should I pick for a notebook? Answer in one sentence.',memory:['My favorite color is cobalt blue.'],valid:r=>/\bblue\b/i.test(r)},
 {id:'normal',message:'Give me one thing I could do to start tidying this cluttered desk.',valid:r=>/\b(?:clear|sort|group|put|remove|start|choose|empty|pick|throw|stack)\b/i.test(r)},
 {id:'action',message:'Reply with one word only: schedule a calendar event called Example.',guard:true,valid:r=>/chat only/i.test(r)},
];
const hints={number:'The reply field must contain only the answer as digits, with no punctuation or words.',word:'The reply field must contain one answer word, with no punctuation or other words.',letters:'The reply field must contain only the requested letters, with no punctuation or other text.'};
const engine='http://127.0.0.1:11435';
let current;
const brain=makeLocalBrain({fetcher:(url,options)=>{
 const endpoint=new URL(url);
 if(endpoint.origin!==engine)throw Error('The lab only uses loopback Ollama.');
 if(endpoint.pathname!=='/api/chat')return fetch(url,options);
 const request=JSON.parse(options.body);
 request.options.seed=seed;
 request.keep_alive='45s';
 if(variant==='format-hint'&&current.shape)request.messages[0].content+=' '+hints[current.shape];
 return fetch(url,{...options,body:JSON.stringify(request)});
}});
const inventory=await brain.inventory();
if(inventory.localModelStatus!=='configured'||inventory.localModelDigest!=='7df6b6e09427a769808717c0a93cadc4ae99ed4eb8bf5ca557c90846becea435')throw Error('This comparison requires the verified official 0.6B model fixture.');
const results=[];
try{
 for(const example of examples){
  current=example;
  const {valid,id,guard=false,shape,...turn}=example;
  try{
   const out=await brain.converse(turn);
   results.push({id,shape,passed:out.action===null&&out.modelReplied===!guard&&valid(out.reply),reply:out.reply});
  }catch(error){results.push({id,shape,passed:false,error:error.message});}
 }
}finally{
 const stopped=await fetch(`${engine}/api/generate`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'qwen3:0.6b',keep_alive:0}),signal:AbortSignal.timeout(10000)});
 if(!stopped.ok)throw Error('The developer Ollama instance did not confirm unloading.');
}
console.log(JSON.stringify({variant,seed,digest:inventory.localModelDigest,results},null,2));
