import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {generateKeyPairSync,sign} from 'node:crypto';
const project='demo-http-openjarvis', kid='test-key-1';
const keys=generateKeyPairSync('rsa',{modulusLength:2048});
const pub=keys.publicKey.export({type:'spki',format:'pem'}).toString();
const now=()=>Math.floor(Date.now()/1000);
const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
function jwt(overrides={}){
 const unsigned=`${b64({alg:'RS256',kid})}.${b64({iss:`https://securetoken.google.com/${project}`,aud:project,sub:'allowed-id',iat:now()-2,exp:now()+1000,auth_time:now()-10,firebase:{sign_in_provider:'google.com',identities:{'google.com':['matched-google-sub']}},...overrides})}`;
 return `${unsigned}.${sign('RSA-SHA256',Buffer.from(unsigned),keys.privateKey).toString('base64url')}`;
}
async function devServer(){
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const url=`http://localhost:${port}`;
 const fixture=`global.fetch=async (input,opts)=>{const u=new URL(input);if(u.hostname==='www.googleapis.com'&&u.pathname.includes('/x509/'))return Response.json(${JSON.stringify({[kid]:pub})});if(u.hostname==='openidconnect.googleapis.com'){if(opts.headers.Authorization==='Bearer expired-google-token')return Response.json({}, {status:401});return Response.json({sub:opts.headers.Authorization==='Bearer valid-google-token'?'matched-google-sub':'other'});}if(u.hostname==='www.googleapis.com'&&u.pathname==='/drive/v3/files'&&opts.method==='POST'){const data=JSON.parse(opts.body);if(data.name==='Lost confirmation fixture')throw Error('Simulated response lost');if(data.name==='Expire on commit fixture')return Response.json({}, {status:401});return Response.json({id:'fake-google-drive-id',...data});}throw Error('Unexpected mock URL')};`;
 const proc=spawn(process.execPath,['--import',`data:text/javascript,${encodeURIComponent(fixture)}`,'serve.js'],{env:{PATH:process.env.PATH,PORT:String(port),APP_ORIGIN:url,FIREBASE_PROJECT_ID:project,FIREBASE_APP_ID:'fixture-app',FIREBASE_WEB_API_KEY:'fixture-public-key',ALLOWED_FIREBASE_UID:'allowed-id'},stdio:['ignore','pipe','inherit']});
 await new Promise((resolve,reject)=>{proc.stdout.once('data',resolve);proc.once('exit',reject);});
 return {url,stop:()=>proc.kill()};
}
test('HTTP gateway validates signed claims, makes one review and rejects unauthorized/fake/replayed writes',async()=>{
 const {url,stop}=await devServer();
 const action={kind:'drive_folder',args:{title:'Review me'}};
 const headers={Origin:url,'Content-Type':'application/json','X-Firebase-Token':jwt(),'X-Workspace-Token':'valid-google-token'};
 const post=(path,input,extra)=>fetch(`${url}${path}`,{method:'POST',headers:{...headers,...extra},body:JSON.stringify(input)});
 try{
  assert.equal((await post('/api/review',{action},{'X-Firebase-Token':jwt({sub:'other-id'})})).status,403);
  assert.equal((await post('/api/review',{action},{'X-Firebase-Token':jwt({exp:now()-1})})).status,403);
  assert.equal((await post('/api/review',{action},{'X-Workspace-Token':'wrong-google-token'})).status,403);
  const expired=await post('/api/review',{action},{'X-Workspace-Token':'expired-google-token'});assert.equal(expired.status,401);assert.deepEqual(await expired.json(),{error:'Google Workspace access expired. Connect Workspace again.',notApplied:true,workspaceExpired:true});
  assert.equal((await post('/api/decide',{id:'a'.repeat(32),decision:'approve',action})).status,403);
  const prep=await (await post('/api/review',{action})).json();assert.match(prep.id,/^[\w-]{32}$/);
  const commit={id:prep.id,decision:'approve',action};
  assert.equal((await post('/api/decide',commit,{Origin:'https://wrong.test'})).status,403);
  const changed=await post('/api/decide',{...commit,action:{...action,args:{title:'Different'}}});
  assert.equal(changed.status,409);assert.equal((await changed.json()).notApplied,true);
  const ok=await post('/api/decide',commit);assert.equal(ok.status,200);assert.equal((await ok.json()).result.id,'fake-google-drive-id');
  const replay=await post('/api/decide',commit);assert.equal(replay.status,403);assert.equal((await replay.json()).notApplied,false);
  const expireAction={kind:'drive_folder',args:{title:'Expire on commit fixture'}};
  const expirePrep=await (await post('/api/review',{action:expireAction})).json();
  const expireCommit={id:expirePrep.id,decision:'approve',action:expireAction};
  const denied=await post('/api/decide',expireCommit);assert.equal(denied.status,401);assert.equal((await denied.json()).notApplied,true);
  assert.equal((await post('/api/decide',expireCommit)).status,403);
  const unknownAction={kind:'drive_folder',args:{title:'Lost confirmation fixture'}};
  const unknownPrepared=await (await post('/api/review',{action:unknownAction})).json();
  const lost={id:unknownPrepared.id,decision:'approve',action:unknownAction};
  const unknown=await post('/api/decide',lost);assert.equal((await unknown.json()).notApplied,false);
  assert.equal((await post('/api/decide',lost)).status,403);
 }finally{stop();}
});
