import test from 'node:test';
import assert from 'node:assert/strict';
import {X509Certificate} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {checkLanCertificate} from '../scripts/check-lan-certificate.mjs';

test('LAN certificate preflight checks an exact origin, dates, hostname, IP and key without printing credentials', {skip:spawnSync('openssl',['version']).status!==0},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jarvis-cert-'));
 function cert(name){
  const key=join(dir,`${name}.key`),certificate=join(dir,`${name}.crt`);
  execFileSync('openssl',['req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-days','5','-subj','/CN=unused.invalid','-addext','subjectAltName=DNS:jarvis.test,IP:192.168.10.11','-keyout',key,'-out',certificate],{stdio:'pipe'});
  return {key,certificate};
 }
 try{
  const fixture=cert('fixture'),other=cert('other');
  const certificate=await readFile(fixture.certificate),key=await readFile(fixture.key);
  const input={origin:'https://jarvis.test:8196',certificate,key};
  const leaf=new X509Certificate(certificate);const result=checkLanCertificate(input);
  assert.equal(result.validTo,leaf.validToDate.toISOString());assert.equal(result.renewSoon,true);
  assert.equal(checkLanCertificate({...input,origin:'https://192.168.10.11:8196'}).validTo,result.validTo);
  for(const origin of ['http://jarvis.test:8196','https://jarvis.test:8196/app','https://name:password@jarvis.test'])assert.throws(()=>checkLanCertificate({...input,origin}),/exact HTTPS app origin/);
  for(const origin of ['https://alt.test','https://192.168.10.10:8196','https://unused.invalid'])assert.throws(()=>checkLanCertificate({...input,origin}),/does not cover/);
  const mismatched=await readFile(other.key);
  assert.throws(()=>checkLanCertificate({...input,key:mismatched}),/does not match/);
  const expired=leaf.validToDate.valueOf()+1000;
  assert.throws(()=>checkLanCertificate({...input,now:expired}),/not valid at the current time/);
  const cli=spawnSync(process.execPath,['scripts/check-lan-certificate.mjs',input.origin,fixture.certificate,fixture.key],{encoding:'utf8'});
  assert.equal(cli.status,0,cli.stderr);assert.match(cli.stdout,/matches this origin and key/);assert.doesNotMatch(cli.stdout,/-----BEGIN|PRIVATE KEY/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
