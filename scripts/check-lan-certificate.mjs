#!/usr/bin/env node
// Read-only preflight. Never prints the certificate or private key.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

import {checkLanCertificate} from '../src/lan-certificate.js';
export {checkLanCertificate};

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [origin,certificatePath='tls/fullchain.pem',keyPath='tls/privkey.pem',extra]=process.argv.slice(2);
 if(!origin||origin==='--help'||extra!==undefined){
  console.log('Usage: node scripts/check-lan-certificate.mjs HTTPS_ORIGIN [certificate-pem] [private-key-pem]');
  process.exitCode=origin==='--help'?0:2;
 }else{
  try{
   let certificate,key;
   try{[certificate,key]=await Promise.all([readFile(certificatePath),readFile(keyPath)]);}
   catch{throw Error('Could not read both TLS files. Check their paths and permissions.');}
   const result=checkLanCertificate({origin,certificate,key});
   console.log(`Certificate matches this origin and key. Expires ${result.validTo}.`);
   if(result.renewSoon)console.log('Caution: less than seven days remain. Renew before relying on this certificate.');
   console.log('This does not test phone trust, DNS, network reachability or Docker permissions.');
  }catch(e){console.error(e.message);process.exitCode=1;}
 }
}
