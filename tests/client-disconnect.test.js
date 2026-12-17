import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {request} from 'node:http';
import {once} from 'node:events';
import {clientDisconnect} from '../src/client-disconnect.js';

test('actual loopback client disconnect aborts unfinished response work, not a completed response',async()=>{
 let seen, mark;
 const outcome=new Promise(resolve=>{mark=resolve;});
 const server=createServer((req,res)=>{
  const signal=clientDisconnect(res);
  if(req.url==='/drop'){
   signal.addEventListener('abort',()=>mark(signal.reason.name),{once:true});
   res.write('waiting');
  }else{
   seen=signal;
   res.end('finished');
  }
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const url=new URL(`http://127.0.0.1:${server.address().port}`);
 try{
  assert.equal(await (await fetch(url)).text(),'finished');
  assert.equal(seen.aborted,false);
  const req=request(new URL('/drop',url));
  req.on('error',()=>{});req.end();
  const [res]=await once(req,'response');res.destroy();
  const timeout=AbortSignal.timeout(2000);
  const result=await Promise.race([outcome,new Promise((_,reject)=>timeout.addEventListener('abort',()=>reject(timeout.reason),{once:true}))]);
  assert.equal(result,'AbortError');assert.equal(seen.aborted,false);
 }finally{server.closeAllConnections();server.close();}
});
