// SPDX-License-Identifier: Apache-2.0
// Adapted from OpenJarvis frontend/src/hooks/useSpeech.ts, revision
// 17e9a265e9d64273fcb1f17873fc70e032347472. React refs/state replaced with
// an explicit recorder session; added supported format choice, bounds and cancel.
const formats=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus','audio/ogg'];
export async function startRecording({maxMs=20000,onAutoStop=()=>{},onFault=()=>{},signal}={}) {
 if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder!=='function')throw Error('Open your private HTTPS address in a browser with microphone support.');
 const chosen=formats.find(type=>MediaRecorder.isTypeSupported(type));
 if(!chosen)throw Error('This browser does not offer a supported microphone format. Try Chrome or Safari.');
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});}catch{throw Error('Microphone access was not granted. Check site permissions, then try again.');}
 let recorder;
 const release=()=>stream.getTracks().forEach(track=>track.stop());
 if(signal?.aborted){release();throw new DOMException('Microphone request canceled.','AbortError');}
 try{recorder=new MediaRecorder(stream,{mimeType:chosen,audioBitsPerSecond:48000});}catch(e){release();throw e;}
 let resolve, reject, drop=false, timer, bytes=0;
 const chunks=[], result=new Promise((ok,fail)=>{resolve=ok;reject=fail;});
 result.catch(()=>{});
 const stop=(cancel=false)=>{
  drop||=cancel;
  if(recorder.state==='recording')recorder.stop();
  return result;
 };
 recorder.ondataavailable=e=>{if(!drop&&e.data.size>0){bytes+=e.data.size;if(bytes>2_000_000){stop(true);onAutoStop();}else chunks.push(e.data);}};
 const fault=()=>{drop=true;clearTimeout(timer);release();reject(Error('The microphone stopped unexpectedly.'));onFault();};
 recorder.onerror=fault;
 for(const track of stream.getTracks())track.addEventListener('ended',fault,{once:true});
 recorder.onstop=()=>{clearTimeout(timer);release();resolve(drop||!chunks.length?null:new Blob(chunks,{type:(recorder.mimeType||chosen).split(';')[0]}));chunks.length=0;};
 try{recorder.start(250);timer=setTimeout(()=>{stop();onAutoStop();},maxMs);}catch(e){release();throw e;}
 return {stop,stream};
}
