import test from 'node:test';
import assert from 'node:assert/strict';
import {browserVoiceDeadline,LOCAL_SPEECH_DEADLINE_MS,LOCAL_MODEL_DEADLINE_MS} from '../src/voice-deadline.js';
test('browser waits beyond the stages of each local request without combining separate playback',()=>{
 assert.equal(browserVoiceDeadline('/api/transcribe',true),LOCAL_SPEECH_DEADLINE_MS+10000);
 assert.equal(browserVoiceDeadline('/api/speak'),LOCAL_SPEECH_DEADLINE_MS+10000);
 assert.equal(browserVoiceDeadline('/api/converse'),LOCAL_MODEL_DEADLINE_MS+10000);
 assert.equal(browserVoiceDeadline('/api/converse',true),LOCAL_SPEECH_DEADLINE_MS+LOCAL_MODEL_DEADLINE_MS+10000);
});
