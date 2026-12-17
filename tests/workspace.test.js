import test from 'node:test';
import assert from 'node:assert/strict';
import { workspace } from '../src/google.js';
import {sampleWorkspace} from '../src/demo.js';
import {parsePlan,validateAction} from '../src/actions.js';
const OK=()=>true, NO=()=>false;
const a=(kind,args={})=>({kind,args});
test('sample Drive create, decline trash, confirm exact trash and preserve file',async()=>{
 const fetcher=sampleWorkspace(), calls=[];
 const w=workspace('mock',(u,o)=>{calls.push({u,o});return fetcher(u,o);});
 const f=await w.approve(a('drive_create',{title:'notes.txt',text:'Hi sample workspace'}),OK);
 assert.equal(f.name,'notes.txt');
 assert.match(calls[0].o.headers['Content-Type'],/^multipart\/related; boundary=/);
 assert.match(calls[0].o.body,/Hi sample workspace/);
 const trash=a('drive_trash',{id:f.id});
 assert.equal(await w.approve(trash,NO),null);
 assert.equal(calls.filter(c=>c.o.method==='PATCH').length,0);
 assert.ok((await w.approve(a('drive_list'),OK)).files.find(x=>x.id===f.id));
 const moved=await w.approve(trash,(_,target)=>{assert.equal(target.name,'notes.txt');assert.equal(target.id,f.id);return true;});
 assert.equal(moved.trashed,true);
 assert.deepEqual(JSON.parse(calls.find(c=>c.o.method==='PATCH').o.body),{trashed:true});
 assert.equal(calls.some(c=>c.o.method==='DELETE'),false);
 assert.ok(!(await w.approve(a('drive_list'),OK)).files.find(x=>x.id===f.id));
});
test('changing a Drive target before approval blocks the write',async()=>{
 let n=0;const w=workspace('mock',async (_,o)=>{assert.equal(o.method,'GET'); return Response.json({id:'abc',name:'x',version:String(++n),capabilities:{canTrash:true},trashed:false});});
 await assert.rejects(w.approve(a('drive_trash',{id:'abc'}),OK),/changed/);
});
test('folder trash remains unavailable even when Google allows it',async()=>{
 const w=workspace('mock',async()=>Response.json({id:'abc',name:'x',version:'1',capabilities:{canTrash:true},mimeType:'application/vnd.google-apps.folder'}));
 await assert.rejects(w.approve(a('drive_trash',{id:'abc'}),()=>{throw Error('should not get there');}),/Folder trash is disabled/);
});
test('Docs create, append, read and Move to trash for app-scoped documents',async()=>{
 const w=workspace('mock',sampleWorkspace());
 const d=await w.approve(a('docs_create',{title:'Lab notes',text:'First\n'}),OK);
 await w.approve(a('docs_append',{id:d.id,text:'Second\n'}),OK);
 assert.equal((await w.approve(a('docs_read',{id:d.id}),OK)).text,'First\nSecond\n');
 assert.ok((await w.approve(a('drive_trash',{id:d.id}),OK)).trashed);
});
test('Docs surfaces created document ID when initial text write fails',async()=>{
 const w=workspace('mock',async (u)=>u.endsWith(':batchUpdate')?Response.json({}, {status:500}):Response.json({documentId:'created',title:'New'}));
 const r=await w.approve(a('docs_create',{title:'New',text:'first'}),OK);
 assert.equal(r.id,'created');assert.match(r.warning,/Document created.*Check|Document created.*check/);assert.match(r.warning,/Could not confirm/);
});
test('Calendar uses primary, no attendees or updates, and requires valid time range',async()=>{
 const w=workspace('mock',async(u,o)=>{assert.ok(u.includes('/primary/events?sendUpdates=none'));assert.equal(o.redirect,'error');const value=JSON.parse(o.body);assert.equal(value.attendees,undefined);return Response.json(value);});
 const args={title:'Class',start:'2026-12-18T14:00:00+02:00',end:'2026-12-18T15:00:00+02:00'};
 assert.equal((await w.approve(a('calendar_create',args),OK)).summary,'Class');
 assert.throws(()=>validateAction(a('calendar_create',{...args,end:args.start})),/must end/);
 assert.throws(()=>validateAction(a('calendar_create',{...args,attendees:['somewhere']})),/missing valid details/);
});
test('unknown actions, unsafe IDs and malformed plans are rejected',()=>{
 assert.throws(()=>parsePlan('{"reply":"hi","action":{"kind":"shell","args":{}}}'),/not available/);
 assert.throws(()=>validateAction(a('drive_trash',{id:'../../../delete?x=1'})),/missing valid/);
 assert.throws(()=>parsePlan('not json'),/invalid/);
 assert.equal(parsePlan('{"reply":"hi","action":null}').action,null);
});
test('cancel is not an approval, Workspace credential is required, and no automatic retry occurs',async()=>{
 const bad=workspace('mock',async()=>{throw Error('should not be called');});
 assert.equal(await bad.approve(a('drive_folder',{title:'x'}),()=>1),null);
 await assert.rejects(workspace('',sampleWorkspace()).approve(a('drive_list'),OK),/Connect Google/);
 let n=0;const expired=workspace('mock',async()=>{n++;return Response.json({}, {status:401});});
 await assert.rejects(expired.approve(a('drive_list'),OK),/expired/);assert.equal(n,1);
});
