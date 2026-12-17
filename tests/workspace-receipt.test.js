import test from 'node:test';
import assert from 'node:assert/strict';
import {submitReviewedWrite, partialWorkspaceReceipt} from '../src/workspace-receipt.js';
const action={kind:'calendar_create',args:{title:'Fixture only'}};
const approval={id:'fixture',action,confirmed:true};
test('uncertain approval result gives a check-first message and only sends once',async()=>{
 for(const finish of [()=>{throw Error('connection ended');},()=>null,()=>({result:null}),()=>({result:[]})]){
  let calls=0;
  const out=await submitReviewedWrite(async p=>{calls++;assert.equal(p.decision,'approve');return finish();},approval);
  assert.equal(out.state,'unknown');assert.match(out.message,/Check Google Calendar before trying again/);assert.equal(calls,1);
 }
});
test('confirmed no-change errors are distinct, and Cancel cannot send approval',async()=>{
 const err=Object.assign(Error('Target changed.'),{notApplied:true});
 await assert.rejects(submitReviewedWrite(async()=>{throw err;},approval),e=>e===err);
 const canceled=await submitReviewedWrite(async p=>{assert.equal(p.decision,'cancel');throw Error('connection ended');},{...approval,confirmed:false});
 assert.deepEqual(canceled,{state:'canceled'});
 assert.deepEqual(await submitReviewedWrite(async()=>({result:{id:'fixture-event'}}),approval),{state:'applied',result:{id:'fixture-event'}});
});
test('partial Docs receipt makes existing document discoverable without recommending a duplicate',()=>{
 assert.match(partialWorkspaceReceipt({warning:'Document created. Check before appending again.',title:'Fixture Doc',id:'fixture-doc'}),/Fixture Doc\nID: fixture-doc$/);
 assert.equal(partialWorkspaceReceipt({id:'normal'}),null);
});
