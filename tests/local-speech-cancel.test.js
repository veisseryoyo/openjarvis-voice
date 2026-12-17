import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {localSpeech} from '../src/local-speech.js';

test('canceling speech stops an active child and preserves the abort reason', {skip:process.platform!=='linux'},async()=>{
 const modelDir=await mkdtemp(join(tmpdir(),'jarvis-speech-cancel-'));
 const python=join(modelDir,'fixture');
 for(const name of ['ggml-tiny.en.bin','en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'])await writeFile(join(modelDir,name),'test file presence only');
 await writeFile(python,'#!/bin/sh\nprintf "%s" "$$" > "$LOCAL_SPEECH_MODELS/child-pid"\nexec sleep 30\n',{mode:0o700});
 const engine=localSpeech({modelDir,python});
 try{
  for(const begin of [o=>engine.transcribe(Buffer.alloc(20000),o),o=>engine.speak('Test speech.',o)]){
   const controller=new AbortController(), pending=begin({signal:controller.signal});pending.catch(()=>{});
   try{
    let pid;
    for(let i=0; i<50&&!pid; i++){
     const raw=await readFile(join(modelDir,'child-pid'),'utf8').catch(()=>null);
     if(/^[1-9][0-9]+$/.test(raw||''))pid=Number(raw);
     else await wait(15);
    }
    assert.ok(pid,'speech test child did not start');
    controller.abort();await assert.rejects(pending, {name:'AbortError'});
    assert.throws(()=>process.kill(pid,0),{code:'ESRCH'});
   }finally{controller.abort();await pending.catch(()=>{});await rm(join(modelDir,'child-pid'),{force:true});}
  }
 }finally{await rm(modelDir,{recursive:true,force:true});}
});
