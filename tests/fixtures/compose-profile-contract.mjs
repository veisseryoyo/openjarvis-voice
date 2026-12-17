import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [profile,file,model]=process.argv.slice(2);
assert.ok(['qwen3:1.7b','qwen3:0.6b'].includes(model));
assert.ok(['compose.yaml','compose.lan.yaml'].includes(profile));
const lan=profile==='compose.lan.yaml';
const {name,services,volumes}=JSON.parse(await readFile(file,'utf8'));
assert.equal(name,'openjarvis-api');
assert.deepEqual(Object.keys(services).sort(),['jarvis','ollama']);
const {jarvis,ollama}=services;
for(const service of [jarvis,ollama]){
 assert.equal(service.network_mode,'host');
 assert.deepEqual(service.cap_drop,['ALL']);
 assert.ok(service.security_opt.includes('no-new-privileges:true'));
 assert.equal(service.ports?.length??0,0);
}
assert.equal(jarvis.read_only,true);
assert.deepEqual(jarvis.volumes.map(({target,read_only})=>[target,read_only]).sort(),lan?[['/models',true],['/tls',true]]:[['/models',true]]);
assert.equal(jarvis.environment.LOCAL_LLM_MODEL,model);
assert.equal(jarvis.environment.JARVIS_LAN,lan?'1':undefined);
// Some Compose versions escape dollar signs when serializing a rendered profile.
const fixturePassword='fixture-$SAMPLE_VARIABLE-#-literal';
assert.ok(lan?[fixturePassword,fixturePassword.replaceAll('$','$$$$')].includes(jarvis.environment.LAN_PASSWORD):!jarvis.environment.LAN_PASSWORD,'The LAN sample quoted password must remain literal.');
assert.equal(new URL(jarvis.environment.APP_ORIGIN).protocol,lan?'https:':'http:');
assert.equal(ollama.environment.OLLAMA_HOST,'127.0.0.1:11435');
assert.equal(ollama.environment.OLLAMA_NO_CLOUD,'1');
assert.equal(ollama.environment.OLLAMA_NUM_PARALLEL,'1');
assert.equal(ollama.environment.OLLAMA_MAX_LOADED_MODELS,'1');
assert.equal(Number(ollama.mem_limit),3*1024**3);
assert.equal(Number(ollama.cpus),2);
assert.ok(ollama.volumes.some(({source,target})=>source==='jarvis_llm'&&target==='/root/.ollama'));
assert.equal(volumes.jarvis_llm.name,'openjarvis-api_jarvis_llm');
console.log(`${profile}: ${model} and dedicated local Ollama settings verified.`);
