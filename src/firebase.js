import { initializeApp } from 'firebase/app';
import { initializeAuth, browserPopupRedirectResolver, inMemoryPersistence, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, orderBy, limit, getDocsFromServer, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { SCOPES } from './google.js';
export function connectFirebase(config) {
 const app=initializeApp(config), auth=initializeAuth(app,{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver}), db=getFirestore(app);
 const notes=()=>collection(db,'users',auth.currentUser.uid,'jarvisMemory');
 return {
  async signIn(withWorkspace=false) {
   const previous=auth.currentUser?.uid;
   const google=new GoogleAuthProvider();
   if(withWorkspace) for(const s of ['openid',...SCOPES]) google.addScope(s);
   if(previous && auth.currentUser.email) google.setCustomParameters({login_hint:auth.currentUser.email});
   const r=await signInWithPopup(auth,google);
   if(previous&&previous!==r.user.uid){await signOut(auth);throw Error('The account changed. Sign in again with the intended account.');}
   return {uid:r.user.uid,email:r.user.email,token:withWorkspace?GoogleAuthProvider.credentialFromResult(r)?.accessToken:null};
  },
  signOut:()=>signOut(auth), idToken:()=>auth.currentUser?.getIdToken(),
  async list(){const r=await getDocsFromServer(query(notes(),orderBy('createdAt','desc'),limit(30)));return r.docs.map(d=>({id:d.id,text:d.data().text}));},
  async save(text){await addDoc(notes(),{text,createdAt:serverTimestamp()});},
  async forget(id){await deleteDoc(doc(notes(),id));},
 };
}
