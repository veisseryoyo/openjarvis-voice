import test from 'node:test';
import assert from 'node:assert/strict';
import {turnMemory} from '../src/turn-memory.js';

test('only signed-in chat loads the latest saved context each turn',async()=>{
 let calls=0;
 const firebase={list:async (uid,limit)=>{assert.equal(uid,'signed-in-user');assert.equal(limit,4);return [{text:`note-${++calls}`}];}};
 assert.deepEqual(await turnMemory(null,{uid:'signed-in-user'}),[]);
 assert.deepEqual(await turnMemory(firebase,null),[]);
 assert.equal(calls,0);
 assert.deepEqual(await turnMemory(firebase,{uid:'signed-in-user'}),['note-1']);
 assert.deepEqual(await turnMemory(firebase,{uid:'signed-in-user'}),['note-2']);
});

test('saved context is bounded, and an account or fetch failure is not silently ignored',async()=>{
 const account={uid:'signed-in-user'};
 const result=await turnMemory({list:async()=>[null,{text:''},{text:'x'.repeat(190)},...Array.from({length:8},(_,i)=>({text:'note'+i}))]},account);
 assert.deepEqual(result,['x'.repeat(160),'note0','note1','note2']);
 await assert.rejects(()=>turnMemory({list:async()=>{throw Error('account changed');}},account),{savedMemoryUnavailable:true});
});


test('a slow saved-note read fails closed and a later turn can read normally',async()=>{
 const account={uid:'signed-in-user'};
 const slow=Promise.withResolvers();
 await assert.rejects(()=>turnMemory({list:()=>slow.promise},account,{timeoutMs:5}),{savedMemoryUnavailable:true,message:/Nothing was sent to the model/});
 slow.resolve([{text:'late note'}]);
 assert.deepEqual(await turnMemory({list:async()=>[{text:'current note'}]},account),['current note']);
});
