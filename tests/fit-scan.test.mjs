import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync('src/89-fit-scan.js','utf8').split('\n(()=>{')[0];
const hasSession=vm.runInNewContext(code+'\nhasFitSession',{DataView,Uint8Array});
function fixture(kind){
 const body=Uint8Array.from([0x40,0,0,kind,0,1,2,4,0x86,0,1,2,3,4]);
 const b=new Uint8Array(14+body.length+2),v=new DataView(b.buffer);
 b[0]=14;v.setUint32(4,body.length,true);b.set([46,70,73,84],8);b.set(body,14);return b
}
test('scan distinguishes session and monitoring messages',()=>{
 assert.equal(hasSession(fixture(18)),true);
 assert.equal(hasSession(fixture(55)),false);
 assert.equal(hasSession(new Uint8Array(8)),false);
 assert.equal(hasSession(fixture(18).slice(0,16)),false);
});
