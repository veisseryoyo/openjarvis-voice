import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
const script=fileURLToPath(new URL('../speech/local.py',import.meta.url));
const names=['ggml-tiny.en.bin','en_US-ljspeech-medium.onnx','en_US-ljspeech-medium.onnx.json'];
function speechError(message){return Object.assign(Error(message),{status:503,component:'speech'});}
export function localSpeech({python='python3',modelDir='/models'}={}){
 const available=()=>names.every(name=>existsSync(join(modelDir,name)));
 function invoke(mode,input){
  if(!available())return Promise.reject(speechError('The local Whisper and Piper speech models are not installed.'));
  return new Promise((resolve,reject)=>{
   const p=spawn(python,[script,mode],{stdio:['pipe','pipe','ignore'],env:{PATH:process.env.PATH,LOCAL_SPEECH_MODELS:modelDir,OMP_NUM_THREADS:'2',OPENBLAS_NUM_THREADS:'2',PYTHONDONTWRITEBYTECODE:'1'}});
   let chunks=[],n=0,done=false;
   function finish(err,val){if(done)return;done=true;clearTimeout(timer);if(err)reject(err);else resolve(val);}
   const timer=setTimeout(()=>{p.kill('SIGKILL');finish(speechError('Local speech timed out. Check Umbrel CPU and memory.'));},42000);
   p.stdin.on('error',()=>{});p.stdin.end(input);
   p.stdout.on('data',c=>{n+=c.length;if(n>8_000_000){p.kill('SIGKILL');finish(speechError('Local speech output was too large.'));}else chunks.push(c);});
   p.on('error',()=>finish(speechError('Could not start the local speech engine.')));
   p.on('close',code=>code===0?finish(null,Buffer.concat(chunks)):finish(speechError('Local speech did not finish. Check the installed model files and runtime.')));
  });
 }
 return {available, async transcribe(pcm){let data;try{data=JSON.parse((await invoke('transcribe',pcm)).toString('utf8'));}catch(err){throw err.status?err:speechError('Local Whisper could not read the recording.');}return typeof data.transcript==='string'?data.transcript.slice(0,6000):'';},async speak(text){const wav=await invoke('speak',text);if(wav.length<45||wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw speechError('Local Piper did not return valid audio.');return wav;}};
}
