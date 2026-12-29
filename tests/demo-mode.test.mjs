import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const app=fs.readFileSync('src/08-app.js','utf8');
test('demo reset requires confirmation and leaves personal journals alone',()=>{
 const block=app.slice(app.indexOf('function showJournalMode()'),app.indexOf('function initialise()'));
 function context(demo,confirm){
  const events=[],nodes=new Map();
  const ctx={demoMode:demo,original:[],keep:new Set(['x']),skipped:0,lastReport:'',
   $:id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)},
   window:{confirm:()=>confirm},CustomEvent:class{constructor(type){this.type=type}},
   document:{dispatchEvent:e=>events.push(e.type)},applyData:rows=>{ctx.original=rows;events.push('activities cleared')}};
  vm.createContext(ctx);vm.runInContext(block,ctx);return {ctx,events};
 }
 let a=context(true,false);assert.equal(a.ctx.startOwnJournal(),false);assert.equal(a.events.length,0);
 let b=context(true,true);assert.equal(b.ctx.startOwnJournal(),true);
 assert.equal(b.ctx.demoMode,false);assert.equal(b.ctx.keep.size,0);
 assert.deepEqual(b.events,['activities cleared','splitline-clear-demo-health']);
 let c=context(false,true);assert.equal(c.ctx.startOwnJournal(),true);assert.equal(c.events.length,0);
});
test('built demo declares demo mode and bundled script parses',()=>{
 execFileSync(process.execPath,['scripts/build.mjs']);
 const html=fs.readFileSync('dist/index.html','utf8');
 const data=JSON.parse(html.match(/<script id="workouts" type="application\/json">(.*?)<\/script>/s)[1]);
 assert.equal(data.demo,true);
 const code=html.match(/<script>\s*([\s\S]*)<\/script>/)[1];
 assert.doesNotThrow(()=>new vm.Script(code));
});
