// Run only in an isolated Linux network namespace with loopback enabled.
// This is a developer check with synthetic text. It never uses a live account.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createServer}=require('node:http');
const {mkdtemp,rm}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {setTimeout:pause}=require('node:timers/promises');
const {chromium}=require('playwright-core');
const digest='7df6b6e09427a769808717c0a93cadc4ae99ed4eb8bf5ca557c90846becea435';
const port=11436, appPort=8173, engine=`http://127.0.0.1:${port}`, origin=`http://localhost:${appPort}`;
const children=[];
let browser,proxy,work;
const start=(executable,args,env,options={})=>{
 const child=spawn(executable,args,{env,stdio:['ignore','ignore','inherit'],...options});children.push(child);return child;
};
const until=async(predicate,label)=>{
 for(let i=0;i<40;i++){if(await predicate().catch(()=>false))return;await pause(100);}
 throw Error(label);
};
async function main(){
 const {JARVIS_APP_ROOT:cwd,JARVIS_TEST_OLLAMA:ollama,JARVIS_TEST_OLLAMA_MODELS:models}=process.env;
 if(!cwd||!ollama||!models||process.env.JARVIS_ISOLATED_CONTENTION_FIXTURE!=='1')throw Error('Set isolated development runtime, Ollama and official model paths.');
 work=await mkdtemp(join(tmpdir(),'jarvis-contention-'));
 start(ollama,['serve'],{HOME:work,PATH:process.env.PATH,OLLAMA_HOST:`127.0.0.1:${port}`,OLLAMA_MODELS:models,OLLAMA_NO_CLOUD:'1',OLLAMA_NUM_PARALLEL:'1',OLLAMA_MAX_LOADED_MODELS:'1',OLLAMA_CONTEXT_LENGTH:'2048',OLLAMA_KEEP_ALIVE:'0s'},{stdio:['ignore','ignore','inherit']});
 await until(async()=>{
  const result=await (await fetch(engine+'/api/tags',{signal:AbortSignal.timeout(500)})).json();
  return result.models.some(model=>model.name==='qwen3:0.6b'&&model.digest===digest);
 },'The official model did not answer on the isolated fixture port.');
 const began=Promise.withResolvers(),allowFirstReply=Promise.withResolvers();
 let upstreamChats=0;
 proxy=createServer(async(req,res)=>{
  const handler=async()=>{
   if(req.url==='/api/tags'){
    const upstream=await fetch(engine+'/api/tags',{signal:AbortSignal.timeout(1500)});
    res.writeHead(upstream.status,{'Content-Type':'application/json'}).end(await upstream.text());return;
   }
   if(req.url!=='/api/chat'||req.method!=='POST'){res.writeHead(404).end();return;}
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const number=++upstreamChats;
   const pending=fetch(engine+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:Buffer.concat(chunks),signal:AbortSignal.timeout(75_000)}).then(async upstream=>({status:upstream.status,body:await upstream.text()}));
   if(number===1)began.resolve();
   const upstream=await pending;
   if(number===1)await allowFirstReply.promise;
   res.writeHead(upstream.status,{'Content-Type':'application/json'}).end(upstream.body);
  };
  handler().catch(()=>res.writeHead(502).end('fixture upstream failed'));
 });
 proxy.listen(11435,'127.0.0.1');await once(proxy,'listening');
 start(process.execPath,['serve.js'],{PATH:process.env.PATH,APP_ORIGIN:origin,PORT:String(appPort)},{cwd});
 await until(async()=>(await fetch(origin+'/healthz',{signal:AbortSignal.timeout(500)})).ok,'The staged local app did not start.');
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const first=await browser.newPage({viewport:{width:1440,height:900}}),second=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 for(const page of [first,second]){
  page.setDefaultTimeout(15_000);
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.getByText('Text is ready. Install the home speech files to use the mic.',{exact:true}).waitFor();
 }
 async function startTurn(page,message){
  const textbox=page.getByRole('textbox',{name:'Type a message'});
  await textbox.fill(message);
  const response=page.waitForResponse(r=>r.url().endsWith('/api/converse'));
  await page.getByRole('button',{name:'Send',exact:true}).click();
  return {response,textbox};
 }
 const a=await startTurn(first,'Name a fruit that grows on a tree.');
 try{
  await Promise.race([began.promise,pause(8000).then(()=>{throw Error('The first request did not reach real Ollama.');})]);
  await pause(1250); // Separates the app-wide rate limit from true busy handling.
  const text='What do people keep on a bookshelf?';
  const b=await startTurn(second,text);
  const status=await b.response;
  assert.equal(status.status(),429);
  assert.match((await status.json()).error,/previous local turn is still finishing/);
  await second.getByText('The previous local turn is still finishing. Try again shortly.',{exact:true}).waitFor();
  assert.equal(await b.textbox.inputValue(),text);
  assert.equal(upstreamChats,1);
  allowFirstReply.resolve();
  const firstReply=await a.response;assert.equal(firstReply.status(),200);assert.equal((await firstReply.json()).modelReplied,true);
  await second.getByRole('button',{name:'Send',exact:true}).waitFor();
  await pause(250);assert.equal(upstreamChats,1);
  const retry=second.waitForResponse(r=>r.url().endsWith('/api/converse'));
  await second.getByRole('button',{name:'Send',exact:true}).click();
  const result=await retry;assert.equal(result.status(),200);assert.equal((await result.json()).modelReplied,true);
  assert.equal(upstreamChats,2);
  console.log('Two separate Chromium clients shared one real staged app and official Ollama 0.6B. Busy blocked the second model call, preserved the draft and required a manual retry.');
 }finally{allowFirstReply.resolve();}
}
main().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{
 await browser?.close();
 proxy?.closeAllConnections();proxy?.close();
 for(const child of children.reverse())if(child.exitCode===null&&child.signalCode===null){const stopped=once(child,'exit');child.kill();await stopped;}
 if(work)await rm(work,{recursive:true,force:true});
});
