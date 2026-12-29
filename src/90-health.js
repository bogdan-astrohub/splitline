// Daily health summaries are separate from workout records.
(()=>{
 const fields=['resting_hr','sleep_hours','hrv_ms','steps','stress','sleep_score','fitness_age','vo2max','readiness','acute_load','chronic_load'];
 let records=JSON.parse(document.getElementById('health-data').textContent);
 const panel=document.createElement('section');
 panel.id='health-import-panel';panel.className='box';panel.innerHTML='<h2>Health & recovery</h2><p>Import daily summaries using the CSV template. Values are optional. Device estimates vary by source.</p><input type="file" id="health-file" accept=".csv"><button id="health-import">Import daily health CSV</button><button id="health-save">Export health CSV</button><p>Import Garmin wellness/metrics or Huawei health-detail ZIPs.</p><input type="file" id="wellness-file" accept=".zip,.json" multiple><button id="wellness-import">Import Garmin JSON / ZIP</button><input type="file" id="huawei-file" accept=".zip,.json" multiple><button id="huawei-import">Import Huawei health</button><p id="health-status" role="status"></p><div id="health-results"></div>';
 document.querySelector('main').append(panel);
 const status=panel.querySelector('#health-status'),results=panel.querySelector('#health-results');
 function show(){
  document.dispatchEvent(new CustomEvent('splitline-health',{detail:records}));
  results.replaceChildren();
  for(const source of [...new Set(records.map(r=>r.source))]){
   const heading=document.createElement('h3');heading.textContent=source;results.append(heading);
   for(const field of fields){
    const rows=records.filter(r=>r.source===source&&Number.isFinite(r[field]));
    if(!rows.length)continue;
    const box=document.createElement('p'),avg=rows.reduce((s,r)=>s+r[field],0)/rows.length;
    box.textContent=field.replaceAll('_',' ')+' · '+avg.toFixed(1)+' average · '+rows.length+' days';results.append(box)
   }
  }
  status.textContent=records.length+' daily records. Use Save updated app to retain imports.'
 }
 document.addEventListener('splitline-clear-demo-health',()=>{
  records=[];show();
 });
 panel.querySelector('#huawei-import').onclick=async()=>{
  if(!requireOwnJournal())return;
  try{
   status.textContent='Reading Huawei samples…';
   const {out,issues}=await readHuaweiHealth(panel.querySelector('#huawei-file').files);
   if(!out.length)throw Error(issues[0]||'No supported Huawei samples found.');
   const map=new Map(records.map(r=>[r.date+'|'+r.source,r]));
   for(const r of out)map.set(r.date+'|'+r.source,{...map.get(r.date+'|'+r.source),...r});
   records=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date));show();
   if(issues.length)status.textContent+=' · '+issues.length+' files skipped';
  }catch(e){status.textContent=e.message}
 };
 panel.querySelector('#wellness-import').onclick=async()=>{
  if(!requireOwnJournal())return;
  try{
   status.textContent='Reading Garmin files…';
   const {out,issues}=await readWellnessFiles(panel.querySelector('#wellness-file').files);
   if(!out.length)throw Error(issues[0]||'No supported Garmin records found.');
   const map=new Map(records.map(r=>[r.date+'|'+r.source,r]));
   for(const r of out)map.set(r.date+'|'+r.source,{...map.get(r.date+'|'+r.source),...r});
   records=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date));show();
   if(issues.length)status.textContent+=' · '+issues.length+' files skipped';
  }catch(e){status.textContent=e.message}
 };
 panel.querySelector('#health-import').onclick=async()=>{
  if(!requireOwnJournal())return;
  try{
   const file=panel.querySelector('#health-file').files[0];if(!file)throw Error('Choose a CSV file first.');
   const lines=(await file.text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/),headers=lines.shift().split(',').map(s=>s.trim());
   if(!headers.includes('date')||!headers.includes('source'))throw Error('CSV needs date and source columns.');
   const incoming=lines.filter(Boolean).map(line=>{
    const v=line.split(',').map(s=>s.trim()),r=Object.fromEntries(headers.map((h,i)=>[h,v[i]]));
    if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||!r.source)throw Error('Invalid date or source.');
    const out={date:r.date,source:r.source};
    for(const f of fields)if(r[f]!=null&&r[f]!==''){const n=Number(r[f]);if(!Number.isFinite(n)||n<0)throw Error('Invalid '+f);out[f]=n}
    return out
   });
   const map=new Map(records.map(r=>[r.date+'|'+r.source,r]));
   for(const r of incoming)map.set(r.date+'|'+r.source,{...map.get(r.date+'|'+r.source),...r});
   records=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date));show()
  }catch(e){status.textContent=e.message}
 };
 panel.querySelector('#health-save').onclick=()=>{
  const keys=['date','source',...fields],csv=[keys.join(','),...records.map(r=>keys.map(k=>r[k]??'').join(','))].join('\n');
  downloadFile(new Blob([csv],{type:'text/csv'}),'splitline-health.csv')
 };
 // Include health data in the same private saved HTML.
 const previous=saveHTML;
 saveHTML=function(){return previous().replace(/(<script id="health-data" type="application\/json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+JSON.stringify(records).replaceAll('<','\\u003c')+b)};
 show()
})();
