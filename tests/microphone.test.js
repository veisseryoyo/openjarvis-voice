import test from 'node:test';
import assert from 'node:assert/strict';
import {microphoneFailure} from '../src/upstream/recording.js';

test('capture failure copy distinguishes permission, device availability and browser policy',()=>{
 for(const [name,issue,wording] of [
  ['NotAllowedError','MIC BLOCKED',/permission and your device/],
  ['NotFoundError','MIC UNAVAILABLE',/No microphone was found/],
  ['NotReadableError','MIC UNAVAILABLE',/another app/],
  ['SecurityError','MIC BLOCKED',/private HTTPS or desktop localhost/],
  ['UnknownError','MIC UNAVAILABLE',/check your microphone/i]
 ]){
  const err=microphoneFailure(new DOMException('Internal detail not displayed',name));
  assert.equal(err.captureIssue,issue);assert.match(err.message,wording);assert.doesNotMatch(err.message,/Internal detail/);
 }
});
