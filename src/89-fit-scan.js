// Inspect FIT message headers before decoding full activity tracks.
function hasFitSession(bytes){
 if(bytes.length<14||bytes[8]!==46||bytes[9]!==70||bytes[10]!==73||bytes[11]!==84)return false;
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let p=bytes[0],end=p+dv.getUint32(4,true),defs=[];
 if(p<12||end>bytes.length)return false;
 while(p<end){
  const b=bytes[p++],compressed=!!(b&128),id=compressed?(b>>5)&3:b&15;
  if(!compressed&&(b&64)){
   if(p+5>end)return false;
   p++;const le=bytes[p++]===0,kind=dv.getUint16(p,le);p+=2;
   const count=bytes[p++],fields=[];
   if(p+count*3>end)return false;
   for(let i=0;i<count;i++){fields.push([bytes[p],bytes[p+1]]);p+=3}
   let extra=0;
   if(b&32){if(p>=end)return false;const n=bytes[p++];if(p+n*3>end)return false;
    for(let i=0;i<n;i++){extra+=bytes[p+1];p+=3}}
   defs[id]={kind,fields,extra};
  }else{
   const def=defs[id];if(!def)return false;
   if(def.kind===18)return true;
   p+=def.extra;
   for(const [field,size] of def.fields)if(!(compressed&&field===253))p+=size;
   if(p>end)return false;
  }
 }
 return false
}
(()=>{
 const folder=$('folder'),scan=$('scan-folder'),review=$('scan-review'),summary=$('scan-summary'),
  count=$('scan-count'),list=$('scan-list'),commit=$('scan-import'),from=$('scan-from'),to=$('scan-to');
 let candidates=[],duplicates=0,selected=new Set(),busy=false,run=0;
 const day=r=>key(r.d);
 function reset(){
  run++;candidates=[];selected.clear();duplicates=0;review.hidden=true;commit.disabled=true;
  from.value='';to.value='';list.replaceChildren();scan.disabled=!folder.files.length;
 }
 scan.disabled=true;
 folder.addEventListener('change',()=>{$('uploads').value='';reset();if(folder.files.length)scan.click()});
 $('uploads').addEventListener('change',()=>{folder.value='';reset()});
 const regularImport=$('apply').onclick;
 $('apply').onclick=e=>{if(folder.files.length){if(!busy)scan.click();return}return regularImport.call($('apply'),e)};
 function visible(){return candidates.filter(r=>(!from.value||day(r)>=from.value)&&(!to.value||day(r)<=to.value))}
 function draw(){
  const rows=visible();list.replaceChildren();
  for(const r of rows){
   const label=document.createElement('label'),check=document.createElement('input'),id=idOf(r);
   check.type='checkbox';check.checked=selected.has(id);check.onchange=()=>{check.checked?selected.add(id):selected.delete(id);updateCount()};
   label.append(check,document.createTextNode(' '+day(r)+' · '+r.type+' · '+(r.km!=null?fmt(r.km,2)+' km':'')+' · '+(r.h!=null?duration(r.h):'')));
   list.append(label);
  }
  updateCount();
 }
 function updateCount(){
  const rows=visible(),n=rows.filter(r=>selected.has(idOf(r))).length;
  count.textContent=n+' selected of '+rows.length+' new activities in this date range.';
  commit.disabled=!n||busy;
 }
 from.onchange=to.onchange=draw;
 scan.onclick=async()=>{
  if(busy||!folder.files.length)return;
  reset();const token=run;busy=true;scan.disabled=true;review.hidden=false;
  summary.textContent='Scanning folder locally…';count.textContent='';commit.disabled=true;
  const files=[...folder.files].filter(f=>/\.fit$/i.test(f.name));
  let found=[],ignored=0,errors=0;
  try{
   for(let i=0;i<files.length;i++){
    if(token!==run)return;
    try{
     const bytes=new Uint8Array(await files[i].arrayBuffer());
     if(!hasFitSession(bytes))ignored++;
     else found.push(...fitFile(bytes));
    }catch{errors++}
    if(i%40===0){summary.textContent='Scanned '+(i+1)+' / '+files.length+' FIT files…';await new Promise(r=>setTimeout(r,0))}
   }
   if(token!==run)return;
   const exact=new Set(original.map(idOf)),unique=[];
   for(const r of found){const id=idOf(r);if(exact.has(id)){duplicates++;continue}exact.add(id);unique.push(r)}
   // Use the existing time, sport and distance matching rules for possible overlaps.
   const accepted=[];
   for(const r of unique){
    if(match(original,[r]).length||match(accepted,[r]).length){duplicates++;continue}
    accepted.push(r);
   }
   candidates=accepted.sort((a,b)=>a.d-b.d);
   selected=new Set(candidates.map(idOf));
   summary.textContent=files.length+' FIT files scanned · '+found.length+' activity sessions found · '+duplicates+' existing or overlapping sessions excluded · '+ignored+' non-session files ignored'+(errors?' · '+errors+' unreadable files':'')+'. Nothing has been imported yet.';
   if(!candidates.length)summary.textContent+=' No new activities found.';
  }catch(e){summary.textContent='Scan failed: '+e.message}
  finally{busy=false;scan.disabled=!folder.files.length;if(token===run)draw()}
 };
 commit.onclick=()=>{
  const add=visible().filter(r=>selected.has(idOf(r)));if(!add.length||busy)return;
  if(!requireOwnJournal())return;
  const period=$('year').value;
  try{
   const before=data.length;lastReport=add.length+' new sessions added from folder scan.';skipped=0;
   applyData(original.concat(add),period);
   const msg=(data.length-before)+' net new activities imported. Use Save updated app to keep them.';
   $('message').textContent=msg;$('error').textContent='';$('importNote').hidden=false;$('importNote').textContent=msg;
   folder.value='';reset();$('dialog').scrollTop=0;
  }catch(e){summary.textContent='Import failed: '+e.message}
 };
})();
