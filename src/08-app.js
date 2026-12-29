let original=[],matches=[],data=[],sample=false,skipped=0,metric='h',page=0,current=[],cards=[],summaryText='',section='All',keep=new Set(),lastReport='',deckAll=[];
function deviceStr(d){return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,23)}
function idOf(r){return [r.source,r.type,deviceStr(r.d).slice(0,19)].join('|')}
function applyData(rows,period){
 const unique=new Map();
 for(const r of rows){
  if(!(r.d instanceof Date)||isNaN(r.d)||r.d.getFullYear()<1990||r.d.getFullYear()>2100){skipped++;continue}
  const k=idOf(r),old=unique.get(k);
  if(!old)unique.set(k,r);
  else if((!old.gps&&r.gps)||(!old.h&&r.h))unique.set(k,{...old,...r})
 }
 if(!unique.size){
  original=[];matches=[];data=[];current=[];deckAll=[];cards=[];
  $('sport').innerHTML='<option value="">All sports</option>';
  $('year').innerHTML='<option value="all">All years</option>';
  $('review').replaceChildren();$('pairs').classList.add('hide');
  section='All';renderEmptyJournal();return
 }
 original=[...unique.values()];
 const from=s=>original.filter(r=>r.source===s),g=from('Garmin'),h=from('Huawei'),s=from('Strava'),gh=match(g,h),hidden=new Set(gh.map(m=>m.b));
 matches=gh.concat(match(g.concat(h.filter(r=>!hidden.has(r))),s));
 for(const m of matches)m.keep=keep.has(idOf(m.b));
 $('pairs').open=false;
 const line=a=>esc(a.source+' · '+date(a.d)+' · '+clock(a.d)+' · '+a.name+' · '+(a.km!=null?fmt(a.km,2)+' km':'—')+' · '+(a.h!=null?duration(a.h):'—'));
 $('review').innerHTML=matches.map(({a,b,keep},i)=>'<label><small>'+line(a)+'<br>'+line(b)+'</small><br><input type="checkbox" data-index="'+i+'" '+(keep?'checked':'')+'> Count both sessions</label>').join('');
 combine();
 $('sport').innerHTML='<option value="">All sports</option>'+[...new Set(original.map(a=>a.type))].sort().map(v=>'<option>'+esc(v)+'</option>').join('');
 const years=[...new Set(original.map(a=>a.d.getFullYear()))].sort((a,b)=>b-a);
 $('year').innerHTML=years.map(v=>'<option>'+v+'</option>').join('')+'<option value="all">All years</option>';
 $('year').value=period==='all'||years.includes(+period)?period:String(years[0]);
 $('sport').value='';section='All';render();showJournalMode()
}
function combine(){
 const removed=new Set(matches.filter(m=>!m.keep).map(m=>m.b)),extra=new Map();
 for(let {a,b,keep} of matches)if(!keep){
  let x=extra.get(a)||a;
  if(!x.gps&&b.gps)x={...x,gps:true,segments:b.segments,shape:b.shape,place:b.place,country:b.country};
  extra.set(a,{...x,hr:x.hr||b.hr,up:x.up??b.up,km:x.km??b.km,h:x.h??b.h});
 }
 data=original.filter(a=>!removed.has(a)).map(r=>extra.get(r)||r).sort((a,b)=>b.d-a.d);
 const sources=bucket(data,r=>r.source).map(([k,a])=>a.length+' '+k);
 $('stats').textContent=sources.join(' + ')+' = '+data.length+' activities. '+removed.size+' overlapping records excluded. '+lastReport;
 $('state').textContent=skipped?skipped+' skipped':sources.length===1?sources[0]+' sessions':data.length+' sessions';
 $('reviewBtn').textContent=matches.length?'Review matches ('+matches.length+')':'Data sources';
 $('matchSummary').textContent='Check '+matches.length+' matched pairs';
 $('pairs').classList.toggle('hide',!matches.length)
}
const sourceCode=document.documentElement.outerHTML;
const initial=JSON.parse($('workouts').textContent);
let demoMode=initial.demo===true||(initial.demo==null&&initial.rows.length>0&&initial.rows.every(r=>r.source==='Demo'));
function showJournalMode(){
 $('demo-banner').hidden=!demoMode;
 $('empty-journal').hidden=demoMode||original.length>0;
}
function renderEmptyJournal(){
 $('storyLabel').textContent='Your journal';$('storyNote').textContent='No activities yet.';
 for(const id of ['deck','navCards','plot','ring','legend','map','rows','areas','kpis'])$(id).replaceChildren();
 $('zipAll').disabled=true;$('gap').hidden=true;$('byPlace').hidden=true;
 $('stats').textContent='0 activities';$('state').textContent='Local data';
 $('range').textContent='No activities';$('prev').disabled=$('next').disabled=true;
 $('subtitle').textContent='No workouts yet.';$('peak').textContent='No recorded activities.';
 $('calSub').textContent='No activities yet.';$('brief').value='';
 showJournalMode();
}
function startOwnJournal(){
 if(!demoMode)return true;
 if(!window.confirm('Start your own journal? This removes the fictional demo activities and health records from this tab.'))return false;
 demoMode=false;keep.clear();skipped=0;lastReport='';
 applyData([], 'all');
 document.dispatchEvent(new CustomEvent('splitline-clear-demo-health'));
 showJournalMode();
 return true
}
$('start-own').onclick=startOwnJournal;
function requireOwnJournal(){return !demoMode||startOwnJournal()}

function initialise(){
 keep=new Set(initial.keep||[]);skipped=0;lastReport='';
 applyData(initial.rows.map(r=>({...r,d:new Date(r.d)})),initial.year);
 showJournalMode();
 if(initial.sport&&data.some(r=>r.type===initial.sport)){$('sport').value=initial.sport;render()}
 if(initial.section&&deckAll.some(o=>o.group===initial.section)){section=initial.section;showDeck()}
}
function saveHTML(){
 const content=JSON.stringify({demo:demoMode,rows:original.map(r=>({...r,d:deviceStr(r.d)})),keep:[...keep],section,year:$('year').value,sport:$('sport').value}).replaceAll('<','\\u003c');
 return '<!DOCTYPE html>\n'+sourceCode.replace(/(<script id="workouts" type="application\/json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+content+b)
}
function downloadFile(blob,file){
 let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
$('saveCopy').onclick=()=>downloadFile(new Blob([saveHTML()],{type:'text/html;charset=utf-8'}),'Splitline-'+key(new Date())+'.html');
$('review').onchange=e=>{const m=matches[e.target.dataset.index];m.keep=e.target.checked;if(m.keep)keep.add(idOf(m.b));else keep.delete(idOf(m.b));combine();render()};
function parseGPX(bytes){
 const doc=new DOMParser().parseFromString(utf.decode(bytes),'application/xml'),points=[...doc.getElementsByTagNameNS('*','trkpt')],first=points.find(p=>p.getElementsByTagNameNS('*','time')[0]);
 if(!first||points.length<2)throw Error('GPX needs timed track points');
 const utc=Date.parse(first.getElementsByTagNameNS('*','time')[0].textContent);
 if(!Number.isFinite(utc))throw Error('GPX timestamp unreadable');
 return {utc,route:routeData(points.map(p=>[parseFloat(p.getAttribute('lon')),parseFloat(p.getAttribute('lat'))]))}
}
async function ingest(files){
 let pending=[],gpx=[],failures=[],n=0;
 async function handle(name,bytes){
  const filename=name.split('/').pop();
  try{
   if(/\.zip$/i.test(name))await unzip(bytes,handle);
   else if(/\.gpx$/i.test(name))gpx.push(parseGPX(bytes));
   else if(/\.fit$/i.test(name))pending.push(...fitFile(bytes));
   else if(/\.json$/i.test(name)){let h=huawei(utf.decode(bytes));pending.push(...h.data);if(h.skipped)failures.push(filename+' · '+h.skipped+' unsupported rows')}
   else if(/\.csv$/i.test(name)){
    const text=utf.decode(bytes),source=/activity date|aktivitätsdatum/i.test(text.split(/\r?\n/)[0])?'Strava':'Garmin';
    const result=read(text,source);pending.push(...result.data);if(result.skipped)failures.push(filename+' · '+result.skipped+' unreadable rows')
   }else return;
   if(++n%20===0){$('message').textContent=n+' files read…';await new Promise(r=>setTimeout(r,0))}
  }catch(e){failures.push(filename+' · '+e.message)}
 }
 for(const f of files){if(f.size>500e6){failures.push(f.name+' · select extracted activity files for large ZIPs');continue}await handle(f.name,new Uint8Array(await f.arrayBuffer()))}
 return {pending,gpx,failures}
}
$('apply').onclick=async()=>{
 const files=[...$('uploads').files,...$('folder').files].filter(f=>/\.(fit|csv|json|gpx|zip)$/i.test(f.name));
 if(!files.length){$('error').textContent='Select activity files first.';return}
 if(!requireOwnJournal())return;
 $('error').textContent='';$('apply').disabled=true;$('message').textContent='Reading files locally…';
 try{
  const {pending,gpx,failures}=await ingest(files),replace=$('mode').value==='replace';
  const pool=replace?pending:original.map(r=>({...r})).concat(pending);
  let attached=0;
  for(let {utc,route} of gpx){
   let best=pool.length?bestOf(pool,r=>-Math.abs((r.utc??+r.d)-utc)):null;
   if(best&&Math.abs((best.utc??+best.d)-utc)<=180000&&route.gps){Object.assign(best,route);attached++}
   else failures.push('GPX · no matching session within three minutes')
  }
  if(!pending.length&&!attached)throw Error(failures[0]||'No supported workouts found.');
  const before=replace?0:data.length,oldSet=new Set(replace?[]:original.map(idOf));
  const repeats=pending.filter(r=>{let k=idOf(r);if(oldSet.has(k))return true;oldSet.add(k);return false}).length;
  skipped=failures.length;if(replace)keep.clear();
  lastReport=repeats+' repeated entries consolidated. '+attached+' GPX tracks attached. '+skipped+' import issues.';
  applyData(pool,null);
  $('uploads').value='';$('folder').value='';$('mode').value='add';
  $('message').textContent=(data.length-before)+' net new sessions. '+lastReport+' Use Save updated app to keep this version.';
  $('error').textContent=failures.slice(0,5).join(' • ');
  $('importNote').hidden=false;$('importNote').textContent=$('message').textContent;
  $('dialog').scrollTop=0
 }catch(e){$('error').textContent=e.message;$('message').textContent='';$('dialog').scrollTop=0}finally{$('apply').disabled=false}
};
function showDeck(){
 $('liner').hidden=section!=='B-sides';
 cards=deckAll.filter(o=>section==='All'||o.group===section||section==='Stories'&&o.note);
 $('navCards').innerHTML=[...new Set(['All',...(deckAll.some(o=>o.group==='B-sides')?['B-sides']:[]),...deckAll.map(o=>o.group)])].map(k=>'<button data-group="'+k+'" class="'+(k===section?'active':'')+'">'+k+' <small>'+(k==='All'?deckAll.length:deckAll.filter(o=>o.group===k||k==='Stories'&&o.note).length)+'</small></button>').join('');
 $('deck').innerHTML=cards.map(({svg,tag,note},i)=>'<article><div class="art" role="img" aria-label="'+esc(tag)+'">'+svg.replaceAll('scope','scope'+i)+'</div><button data-index="'+i+'">Save PNG ↓</button>'+(note?'<p class="note">'+esc(note)+'</p>':'')+'</article>').join('');
 $('zipAll').disabled=!cards.length;$('zipAll').textContent='Download '+cards.length+' cards ↓';
}
$('navCards').onclick=e=>{let b=e.target.closest('button');if(b){section=b.dataset.group;showDeck()}};
function refreshDeck(){
 const yr=$('year').value,sport=$('sport').value;
 deckAll=current.length?createDeck(current,yr):[];
 if(!deckAll.some(o=>o.group===section))section='All';
 const rows=current;
 const places=bucket(rows.filter(r=>r.place),r=>r.place+' · '+r.country).sort((a,b)=>b[1].length-a[1].length);
 $('byPlace').hidden=!places.length;
 $('areas').innerHTML=places.map(([s,b])=>'<section><b>'+esc(s)+'</b><span>'+b.length+' starts · '+dis(sum(b,'km'))+' · '+duration(sum(b,'h'))+'</span><span>'+esc([...new Set(b.map(r=>r.type))].join(' / '))+'</span></section>').join('');
 
 $('storyLabel').textContent=yr==='all'?'All years in review':yr+' in review';
 const start=rows.at(-1),end=rows[0],range=rows.length?date(start.d)+' – '+date(end.d):'No workouts for this selection.';
 $('storyNote').textContent=(sport?sport+'   ·   ':'')+range+(rows.length?'   ·   '+rows.length+' sessions   ·   '+rows.filter(r=>r.gps).length+' GPS tracks':'');
 const span=rows.map(indexDay),gaps=span.slice(1).map((d,i)=>span[i]-d);
 const gap=gaps.length?Math.max(...gaps):0,ix=gaps.indexOf(gap);
 $('gap').textContent=gap>75?'No records between '+dayLabel(span[ix+1])+' and '+dayLabel(span[ix])+'.':'';
 $('gap').hidden=gap<=75;
 showDeck();
 const stats=a=>({sessions:a.length,activeDays:new Set(a.map(r=>key(r.d))).size,km:+sum(a,'km').toFixed(2),hours:+sum(a,'h').toFixed(2),timed:a.filter(r=>r.h!=null).length,withDistance:a.filter(r=>r.km!=null).length});
 const groups=fn=>Object.fromEntries(bucket(rows,fn).map(([name,group])=>[name,stats(group)]));
 summaryText='Write four concise captions in British English for an independent sports journal. Include a verified number and a specific contrast in each. Avoid slogans, invented causes, personal judgements or extrapolating beyond the dates. Gaps are missing records. The years may be partial.\n'+JSON.stringify({period:range,totals:stats(rows),garmin:{ascentMetres:sum(rows.filter(r=>r.source==='Garmin'),'up'),climbingEfforts:rows.flatMap(r=>r.efforts||[]).length,climbCompletions:rows.flatMap(r=>r.efforts||[]).filter(e=>e[0]===3).length,startsByCountry:groups(r=>r.country||'unknown')},bySport:groups(r=>r.type),byMonth:groups(r=>key(r.d).slice(0,7)),mappedSessions:rows.filter(r=>r.gps).length},null,2);
 $('brief').value=summaryText
}
async function png(svg){
 let src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
 try{
  let im=new Image();im.src=src;await im.decode();
  const c=document.createElement('canvas');c.width=1440;c.height=1800;c.getContext('2d').drawImage(im,0,0,1440,1800);
  return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('No PNG encoder')),'image/png'))
 }finally{URL.revokeObjectURL(src)}
}
const fileTitle=(o,i)=>pad(i+1)+'-'+o.tag.toLowerCase().replace(/[^a-z0-9]+/g,'-');
$('deck').onclick=async e=>{
 const b=e.target.closest('button');if(!b)return;
 const i=+b.dataset.index,o=cards[i],name='Splitline-'+$('year').value+'-'+fileTitle(o,i);
 try{downloadFile(await png(o.svg),name+'.png')}catch{downloadFile(new Blob([o.svg],{type:'image/svg+xml'}),name+'.svg');b.textContent='Saved SVG instead'}
};
$('zipAll').onclick=async()=>{
 const batch=[...cards],btn=$('zipAll'),entries=[],year=$('year').value;
 btn.disabled=true;
 try{
  for(const [i,o] of batch.entries()){
   btn.textContent='Rendering '+(i+1)+' / '+batch.length;
   let name=fileTitle(o,i);try{entries.push([name+'.png',new Uint8Array(await (await png(o.svg)).arrayBuffer())])}catch{entries.push([name+'.svg',new TextEncoder().encode(o.svg)])}
  }
  downloadFile(pack(entries),'Splitline-'+year+(section==='B-sides'?'-B-sides':'-cards')+'.zip')
 }finally{btn.disabled=false;btn.textContent='Download '+cards.length+' cards ↓'}
};

initialise();
