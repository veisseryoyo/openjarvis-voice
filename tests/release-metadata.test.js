import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import release from '../package.json' with {type:'json'};

const read=name=>readFile(new URL(`../${name}`,import.meta.url),'utf8');

test('the package, lockfile and current release docs identify the same version',async()=>{
 const {version}=release;
 assert.match(version,/^[0-9]+\.[0-9]+\.[0-9]+$/,'Use a numeric X.Y.Z version for the home app.');
 const [lockText,readme,changelog,roadmap,verification]=await Promise.all(
  ['package-lock.json','README.md','CHANGELOG.md','ROADMAP.md','VERIFICATION.md'].map(read)
 );
 const lock=JSON.parse(lockText);
 assert.equal(lock.version,version,'package-lock.json version');
 assert.equal(lock.packages?.['']?.version,version,'package-lock.json root package version');
 const readmeMarkers=[...readme.matchAll(/^\*\*Version (\d+\.\d+\.\d+)\.\*\*/gm)].map(m=>m[1]);
 assert.deepEqual(readmeMarkers,[version],'README must have one current version marker');
 for(const [name,body,heading] of [
  ['CHANGELOG.md',changelog, /^## (\d+\.\d+\.\d+)$/m],
  ['ROADMAP.md',roadmap, /^## Shipped: (\d+\.\d+\.\d+)$/m],
  ['VERIFICATION.md',verification, /^## (\d+\.\d+\.\d+)\s+/m],
 ])assert.equal(heading.exec(body)?.[1],version,`${name} newest release heading`);
});
