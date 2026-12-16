// Keep Firestore access separate from this turn's bounded, local-only payload.
export const TURN_NOTE_COUNT = 4;
export const TURN_NOTE_LENGTH = 160;
export async function turnMemory(firebase, account) {
  if (!firebase || !account?.uid) return [];
  let notes;
  try { notes = await firebase.list(account.uid, TURN_NOTE_COUNT); }
  catch { throw Object.assign(Error('Could not load saved memories. Try again or sign out to chat without them.'), {savedMemoryUnavailable:true}); }
  return notes.filter(n => typeof n?.text === 'string' && n.text.trim())
    .slice(0, TURN_NOTE_COUNT).map(n => n.text.slice(0, TURN_NOTE_LENGTH));
}
