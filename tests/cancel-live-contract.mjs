// Run in an isolated network namespace with loopback up and port 11435 free.
// Actual app and sockets, simulated Ollama. The fixture never contacts Google.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {setTimeout as pause} from 'node:timers/promises';

const arrived=Promise.withResolvers(), upstreamClosed=Promise.withResolvers();
let first=true;
const fakeOllama=createServer(async(req,res)=>{
 for await(const _ of req){}
 if(req.url!=='/api/chat'){res.writeHead(404).end();return;}
 if(first){first=false;res.once('close',()=>upstreamClosed.resolve(res.writableFinished));arrived.resolve();return;}
 res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({message:{content:'{"reply":"Reply after cancellation."}'}}));
});
const reserve=createServer();reserve.listen(0,'127.0.0.1');await once(reserve,'listening');
const port=reserve.address().port;await new Promise(resolve=>reserve.close(resolve));
const origin=`http://localhost:${port}`;
fakeOllama.listen(11435,'127.0.0.1');await once(fakeOllama,'listening');
const app=spawn(process.execPath,['serve.js'],{env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:origin},stdio:['ignore','pipe','inherit']});
const bound=(p,description)=>Promise.race([p,pause(4000,undefined,{ref:false}).then(()=>{throw Error(description);})]);
const turn=signal=>fetch(`${origin}/api/converse`,{method:'POST',signal,headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({message:'Hello Jarvis'})});
try{
 await bound(once(app.stdout,'data'),'App did not start.');
 const ctrl=new AbortController();const canceled=assert.rejects(turn(ctrl.signal),{name:'AbortError'});
 await bound(arrived.promise,'No upstream Ollama request.');ctrl.abort();await canceled;
 assert.equal(await bound(upstreamClosed.promise,'Upstream HTTP request did not close.'),false);
 await pause(1250); // Normal route rate limit, independent of cancellation.
 const next=await turn(AbortSignal.timeout(5000));assert.equal(next.status,200);
 assert.equal((await next.json()).reply,'Reply after cancellation.');
 console.log('The real app aborted an unfinished upstream socket and accepted a new turn. Ollama behavior was simulated.');
}finally{
 const stopped=once(app,'exit');app.kill();await stopped;
 await new Promise(resolve=>{fakeOllama.close(resolve);fakeOllama.closeAllConnections();});
}
