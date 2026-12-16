// Run against the Firebase Emulator; never points at production.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('This test requires the local Firestore emulator.');
const env=await initializeTestEnvironment({projectId:'demo-openjarvis',firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
try{
 const alice=env.authenticatedContext('alice').firestore(), bob=env.authenticatedContext('bob').firestore(), anonymous=env.unauthenticatedContext().firestore();
 const item=db=>doc(db,'users/alice/jarvisMemory/note');
 await assertSucceeds(setDoc(item(alice),{text:'Alice only',createdAt:serverTimestamp()}));
 assert.equal((await assertSucceeds(getDoc(item(alice)))).data().text,'Alice only');
 await assertFails(getDoc(item(bob)));await assertFails(getDoc(item(anonymous)));await assertFails(deleteDoc(item(bob)));
 await assertFails(setDoc(doc(bob,'users/alice/jarvisMemory/injected'),{text:'x',createdAt:serverTimestamp()}));
 await assertFails(setDoc(doc(alice,'users/alice/jarvisMemory/secret'),{text:'x',createdAt:serverTimestamp(),apiKey:'not-allowed'}));
 await assertFails(setDoc(doc(alice,'users/alice/jarvisMemory/long'),{text:'x'.repeat(1501),createdAt:serverTimestamp()}));
 await assertFails(setDoc(doc(alice,'users/alice/other/note'),{text:'x',createdAt:serverTimestamp()}));
 await assertSucceeds(deleteDoc(item(alice)));
 console.log('Verified Firestore emulator rules: owner read/write/remove, anon/other user blocked, extra fields and oversized notes blocked.');
}finally{await env.cleanup();}
