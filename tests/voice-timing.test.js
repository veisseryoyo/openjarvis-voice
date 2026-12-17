import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceTimingHeader,voiceTimingValues,describeVoiceTiming} from '../src/voice-timing.js';
test('stage timings expose numeric known work durations, not content or arbitrary metadata',()=>{
 const header=voiceTimingHeader({transcription:322.3,model:1687,synthesis:NaN,secret:'fixture',buffer:-2});
 assert.equal(header,'transcription;dur=322, model;dur=1687');
 const values=voiceTimingValues(header+', unrelated;dur=7, synthesis;dur=999999');
 assert.deepEqual(values,{transcription:322,model:1687});
 assert.equal(describeVoiceTiming(values),'Transcription 0.3 s · Model 1.7 s');
 assert.equal(describeVoiceTiming(voiceTimingValues(null)),'');
});
