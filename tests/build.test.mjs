import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
test('build contains demo data and editable app code',()=>{
 execFileSync(process.execPath,['scripts/build.mjs']);
 const html=fs.readFileSync('dist/index.html','utf8');
 const data=JSON.parse(html.match(/<script id="workouts" type="application\/json">(.*?)<\/script>/s)[1]);
 assert.ok(data.rows.length>0);
 assert.ok(data.rows.every(r=>r.source==='Demo'));
 assert.ok(html.includes('function sideDeck('));
});
