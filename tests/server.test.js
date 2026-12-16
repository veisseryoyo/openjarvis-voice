import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
async function start(env){
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const url=`http://localhost:${port}`;
 const p=spawn(process.execPath,['serve.js'],{env:{PATH:process.env.PATH,APP_ORIGIN:url,PORT:String(port),...env},stdio:['ignore','pipe','inherit']});
 await new Promise((resolve,reject)=>{p.stdout.once('data',resolve);p.once('exit',code=>reject(new Error(`server startup failed (${code})`)));});
 return {p,url,stop:()=>p.kill()};
}
test('server never exposes keys or arbitrary backends, and restricts POST to same app origin',async()=>{
 const {stop,url}=await start({MODEL_API_KEY:'NOT-USED-SECRET',MODEL_PROVIDER:'groq'});
 try {
  const c=await (await fetch(`${url}/config.json`)).text();assert.ok(!c.includes('NOT-USED-SECRET'));assert.equal(JSON.parse(c).provider,'ollama');
  for(const origin of [undefined,'https://wrong.origin.invalid']){
   const r=await fetch(`${url}/api/converse`,{method:'POST',headers:{'Content-Type':'application/json',...(origin?{Origin:origin}:{})},body:'{"message":"hi"}'});assert.equal(r.status,403);
  }
  assert.equal((await fetch(`${url}/.env`)).status,404);
  assert.equal((await fetch(`${url}/api/decide`,{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'})).status,403);
 }finally{stop();}
});
test('sample server exposes allowlisted files and disables local chat in sample mode',async()=>{
 const {stop,url}=await start({JARVIS_DEMO:'1'});
 try{
  const r=await fetch(`${url}/`);assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(await r.text(),/Jarvis/);
  assert.equal((await fetch(`${url}/api/converse`,{method:'POST'})).status,503);
 }finally{stop();}
});
