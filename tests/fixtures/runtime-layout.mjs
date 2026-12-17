// Copy the Dockerfile's shipped runtime files into an empty local directory.
// This is a packaging test helper, not a Docker builder or image runtime.
import assert from 'node:assert/strict';
import {cp,mkdir,mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const project=fileURLToPath(new URL('../../',import.meta.url));

export async function stageDockerRuntime(runtime){
 const stage=await mkdtemp(join(tmpdir(),'jarvis-builder-'));
 try{
  await mkdir(runtime,{recursive:true});
  assert.equal((await readdir(runtime)).length,0,'runtime staging directory must be empty');
  await cp(join(project,'public'),join(stage,'public'),{recursive:true});
  await cp(join(project,'src'),join(stage,'src'),{recursive:true});
  await build({entryPoints:[join(project,'src/app.js')],bundle:true,platform:'browser',format:'esm',outfile:join(stage,'public/app.js'),minify:true,legalComments:'linked'});
  const dockerfile=await readFile(join(project,'Dockerfile'),'utf8');
  const final=dockerfile.split(/^FROM\s+/m).at(-1);
  const copies=final.split('\n').filter(line=>line.startsWith('COPY '));
  assert.ok(copies.length>=4,'runtime stage must contain explicit files');
  for(const copy of copies){
   const fields=copy.slice(5).trim().split(/\s+/);
   const fromBuild=fields[0]==='--from=build';if(fromBuild)fields.shift();
   const [target]=fields.splice(-1);
   assert.match(target,/^\.\/(?:[A-Za-z0-9_/-]+)?$/);
   const into=resolve(runtime,target);if(target.endsWith('/'))await mkdir(into,{recursive:true});
   else await mkdir(dirname(into),{recursive:true});
   for(const relative of fields){
    assert.match(relative,fromBuild?/^\/app\/[A-Za-z0-9_/-]+$/:/^[A-Za-z0-9_./-]+$/);
    const from=join(fromBuild?stage:project,fromBuild?relative.slice(5):relative);
    const to=target.endsWith('/')?join(into,relative.split('/').at(-1)):into;
    await cp(from,to,{recursive:true});
   }
  }
 }finally{await rm(stage,{recursive:true,force:true});}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==3)throw Error('Usage: node tests/fixtures/runtime-layout.mjs <empty-runtime-dir>');
 await stageDockerRuntime(resolve(process.argv[2]));
}
