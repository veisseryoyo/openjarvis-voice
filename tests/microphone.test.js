import test from 'node:test';
import assert from 'node:assert/strict';
import {microphoneFailure,microphoneSetupProblem} from '../src/upstream/recording.js';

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


test('capture support distinguishes insecure origin, missing APIs and missing formats',()=>{
 class Recorder {static isTypeSupported(type){return type==='audio/mp4';}}
 const env={isSecureContext:true,navigator:{mediaDevices:{getUserMedia(){throw Error('Do not request permission here.');}}},MediaRecorder:Recorder};
 assert.equal(microphoneSetupProblem(env),'');
 assert.match(microphoneSetupProblem({...env,isSecureContext:false}),/private HTTPS or desktop localhost/);
 assert.match(microphoneSetupProblem({...env,MediaRecorder:undefined}),/not supported/);
 assert.match(microphoneSetupProblem({...env,navigator:{}}),/not supported/);
 class NoFormats {static isTypeSupported(){return false;}}
 assert.match(microphoneSetupProblem({...env,MediaRecorder:NoFormats}),/not supported/);
});
