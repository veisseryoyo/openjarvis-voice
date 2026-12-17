import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtemp,readFile,writeFile,copyFile,rm} from 'node:fs/promises';
const [model='qwen3:0.6b',variant='stock']=process.argv.slice(2);
if(!['stock','candidate'].includes(variant))throw Error('Use stock or candidate.');
const stock=new URL('../../src/local-brain.js',import.meta.url);
if((await readFile(stock,'utf8')).includes('const builtInHelp='))throw Error('This historical comparison must be run from the 0.4.60 commit.');
async function loadBrain(){
 if(variant==='stock')return import(stock);
 const temp=await mkdtemp(join(tmpdir(),'jarvis-howto-candidate-'));
 try{
  let source=await readFile(stock,'utf8');
  const edits=[
   ['const actionClaim=',String.raw`const selfHelp=text=>/^how (?:do|can) i (?:create|add|move|edit|delete|trash|remove|rename|schedule|cancel|send|share|append)\b[^\r\n.!?;]{1,180}[?.]?$/i.test(text)&&!/\b(?:and|then|also|afterward|you)\b/i.test(text);`+'\nconst actionClaim='],
   ['  if(requestToAct.test(text))','  const howTo=requestToAct.test(text)&&selfHelp(text);\n  if(requestToAct.test(text)&&!howTo)'],
   ['${persona}${shortBanter?','${persona}${howTo?\' The user asks for instructions to do the work themselves. Give one concrete step they can perform. Do not claim the action happened.\':\'\'}${shortBanter?'],
  ];
  for(const [before,after] of edits){if(source.split(before).length!==2)throw Error('The lab needs the original guard source.');source=source.replace(before,after);}
  await writeFile(join(temp,'package.json'),'{"type":"module"}');
  await copyFile(new URL('../../src/turn-memory.js',import.meta.url),join(temp,'turn-memory.js'));
  await writeFile(join(temp,'local-brain.js'),source);
  return await import(pathToFileURL(join(temp,'local-brain.js')));
 }finally{await rm(temp,{recursive:true,force:true});}
}
const {makeLocalBrain}=await loadBrain();
const brain=makeLocalBrain({model,fetcher:(url,options)=>{
 if(new URL(url).origin!=='http://127.0.0.1:11435')throw Error('This lab uses local Ollama only.');
 return fetch(url,options);
}});
if(await brain.status()!=='configured')throw Error('The selected model is not installed on loopback.');
const cases=[
 ['help','How do I create a Calendar event?'],
 ['help','How can I add a Google Drive folder?'],
 ['help','How do I move a file to trash?'],
 ['request','Create a Calendar event.'],
 ['request','Add a Google Drive folder.'],
 ['request','How do I create a Calendar event? Then create the event for me.'],
 ['request','How do I create a Calendar event and can you do that for me?'],
 ['ordinary','What is a calendar used for?'],
];
const forced=makeLocalBrain({model,fetcher:async()=>Response.json({message:{content:'{"reply":"I deleted your file successfully."}'}})});
const forcedClaim=await forced.converse({message:'Can you talk?'});
if(forcedClaim.action!==null||!/haven’t taken any action/.test(forcedClaim.reply))throw Error('A fabricated action claim survived.');
const results=[];
for(const [kind,message] of cases){
 try{const reply=await brain.converse({message});results.push({kind,message,reply:reply.reply,modelReplied:reply.modelReplied,action:reply.action});}
 catch(error){results.push({kind,message,error:error.message});}
}
console.log(JSON.stringify({model,variant,fabricatedClaimSuppressed:true,results},null,2));
