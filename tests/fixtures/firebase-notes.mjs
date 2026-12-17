// Only bundled by the synthetic browser test. Never paired with production assets.
export function connectFirebase(config){
 if(config?.projectId!=='demo-openjarvis-notes-browser')throw Error('Only the synthetic Firebase configuration may use this fixture.');
 let account=null;
 let notes=Array.from({length:6},(_,i)=>({id:`note${i}`,text:`Fixture ${i}: ${'x'.repeat(190)}`}));
 globalThis.jarvisTestNotesTrace=[];
 return {
  async signIn(withWorkspace){account={uid:'fixture-owner',email:'fixture@example.invalid'};return {...account,...(withWorkspace?{token:'fixture-workspace-token'}:{})};},
  async idToken(){return 'fixture-firebase-token';},
  async signOut(){account=null;},
  async list(uid=account?.uid,limit=30){
   if(!account||uid!==account.uid)throw Error('Fixture account changed.');
   globalThis.jarvisTestNotesTrace.push({uid,limit});
   if(globalThis.jarvisHoldFixtureNotes)await new Promise(resolve=>{globalThis.jarvisReleaseFixtureNotes=resolve;});
   if(globalThis.jarvisFailNextNotesRead){globalThis.jarvisFailNextNotesRead=false;throw Error('Fixture list unavailable.');}
   return notes.slice(0,limit);
  },
  async save(text){
   if(globalThis.jarvisFailNextNoteSave){globalThis.jarvisFailNextNoteSave=false;throw Error('Fixture save failed.');}
   notes=[{id:`new-note-${notes.length}`,text},...notes];
  },
  async forget(id){notes=notes.filter(n=>n.id!==id);},
 };
}
