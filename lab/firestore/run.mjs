// This suite requires a disposable emulator on a literal IPv4 loopback address.
import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const match=/^127\.0\.0\.1:([1-9][0-9]{0,4})$/.exec(process.env.FIRESTORE_EMULATOR_HOST??'');
if(!match||Number(match[1])>65535)throw Error('Run this only against a disposable Firestore emulator at 127.0.0.1:PORT.');
const [{initializeTestEnvironment,assertFails,assertSucceeds},sdk]=await Promise.all([import('@firebase/rules-unit-testing'),import('firebase/firestore')]);
const {addDoc,collection,doc,setDoc,getDoc,getDocsFromServer,deleteDoc,updateDoc,query,orderBy,limit,serverTimestamp,Timestamp,setLogLevel}=sdk;
setLogLevel('silent'); // Expected denied assertions otherwise repeat transport warnings.
test('saved notes obey the owner-only Firestore rules', {timeout:15_000}, async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-openjarvis',firestore:{host:'127.0.0.1',port:Number(match[1]),rules:await readFile(new URL('../../firestore.rules',import.meta.url),'utf8')}});
 try{
  const uid=`fixture-owner-${randomUUID()}`;
  const owner=env.authenticatedContext(uid).firestore(), other=env.authenticatedContext(`${uid}-other`).firestore(), anonymous=env.unauthenticatedContext().firestore();
  const notes=db=>collection(db,'users',uid,'jarvisMemory');
  const entry=(db,id='note')=>doc(notes(db),id);
  const valid=(text='Fixture only')=>({text,createdAt:serverTimestamp()});
  await assertSucceeds(setDoc(entry(owner),valid()));
  assert.equal((await assertSucceeds(getDoc(entry(owner)))).data().text,'Fixture only');
  assert.equal((await assertSucceeds(getDocsFromServer(notes(owner)))).size,1);
  await assertFails(getDoc(entry(other)));await assertFails(getDoc(entry(anonymous)));
  await assertFails(getDocsFromServer(notes(other)));await assertFails(getDocsFromServer(notes(anonymous)));
  await assertFails(deleteDoc(entry(other)));await assertFails(deleteDoc(entry(anonymous)));
  await assertFails(setDoc(entry(other,'injected'),valid()));
  await assertFails(setDoc(entry(anonymous,'injected'),valid()));
  await assertFails(updateDoc(entry(owner),{text:'Cannot change in place'}));
  await assertFails(setDoc(entry(owner),valid('Cannot overwrite')));
  await assertFails(setDoc(entry(owner,'extra'),{...valid(),apiKey:'not-a-real-key'}));
  await assertFails(setDoc(entry(owner,'empty'),valid('')));
  await assertFails(setDoc(entry(owner,'long'),valid('x'.repeat(1501))));
  await assertFails(setDoc(entry(owner,'missing-time'),{text:'Fixture only'}));
  await assertFails(setDoc(entry(owner,'unsupported-time'),{...valid(),createdAt:Timestamp.fromMillis(0)}));
  await assertFails(setDoc(doc(owner,'users',uid,'other','note'),valid()));
  await assertSucceeds(deleteDoc(entry(owner)));
  assert.equal((await assertSucceeds(getDoc(entry(owner)))).exists(),false);
  console.log('Firestore emulator verified owner create/read/list/delete, denied anonymous and cross-account access, and blocked updates and invalid fields.');
 }finally{await env.cleanup();}
});

// Match the browser's server read: newest notes by createdAt and at most four.
// Distinct fixture accounts permit both tests to use one disposable emulator.
test('bounded note context follows recent saves and confirmed deletion', {timeout:15_000}, async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-openjarvis',firestore:{host:'127.0.0.1',port:Number(match[1]),rules:await readFile(new URL('../../firestore.rules',import.meta.url),'utf8')}});
 try{
  const uid=`fixture-recent-${randomUUID()}`;
  const owner=env.authenticatedContext(uid).firestore(),other=env.authenticatedContext(`${uid}-other`).firestore();
  const notes=db=>collection(db,'users',uid,'jarvisMemory');
  const recent=db=>query(notes(db),orderBy('createdAt','desc'),limit(4));
  const history=[];
  for(let n=0;n<6;n++)history.push(await assertSucceeds(addDoc(notes(owner),{text:`Fixture note ${n}`,createdAt:serverTimestamp()})));
  const read=async()=> (await assertSucceeds(getDocsFromServer(recent(owner)))).docs.map(d=>d.id);
  assert.deepEqual(await read(),[5,4,3,2].map(n=>history[n].id));
  await assertFails(getDocsFromServer(recent(other)));
  await assertSucceeds(deleteDoc(history[5]));
  assert.deepEqual(await read(),[4,3,2,1].map(n=>history[n].id));
  assert.equal((await assertSucceeds(getDoc(history[5]))).exists(),false);
  console.log('Firestore emulator returned only the four latest server notes, denied a second account, and omitted the confirmed deleted note.');
 }finally{await env.cleanup();}
});
