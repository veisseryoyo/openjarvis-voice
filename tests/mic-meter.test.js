import test from 'node:test';
import assert from 'node:assert/strict';
import {micTrace} from '../src/mic-meter.js';

test('mic trace reflects actual samples with a bounded display',()=>{
 const flat=micTrace(new Uint8Array(512).fill(128));
 const high=micTrace(new Uint8Array(512).fill(255));
 assert.equal(flat.match(/v1\.2/g).length,52);
 assert.equal(high.match(/v32\.0/g).length,52);
 assert.equal(micTrace(new Uint8Array(12)), '');
});
