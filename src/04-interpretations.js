function insights(a){
 const notes={},runs=a.filter(r=>r.type==='Running'&&r.km>0),cl=a.filter(r=>r.type==='Rock climbing'),places=bucket(a.filter(r=>r.place),r=>r.place),time=sum(a,'h'),km=sum(a,'km'),hikes=a.filter(r=>r.type==='Hiking'&&r.alt&&r.up>0);
 if(cl.length&&runs.length&&km&&time){
  notes['In motion']='Running covered '+pct(sum(runs,'km'),km)+' of your distance. Rock climbing took up '+pct(sum(cl,'h'),time)+' of your time and barely registers on a distance chart.';
 }
 if(places.length>1){
  const [base,l]=bestOf(places,p=>p[1].length),other=places.filter(([s])=>s!==base),v=bestOf(other,p=>new Set(p[1].map(r=>r.type)).size);
  notes['Destinations']=base+' was the most frequent starting area, with '+l.length+' sessions. ';
  let tp=Array.from(new Set(v[1].map(r=>r.type.toLowerCase())));
  notes['Destinations']+=tp.length>1?'Around '+v[0]+', you logged '+tp.slice(0,-1).join(', ')+' and '+tp.at(-1)+'.':'Another '+other.length+' areas show up in the GPS log.';
 }
 const days=bucket(runs,indexDay),monthsRun=bucket(runs,r=>key(r.d).slice(0,7));
 if(monthsRun.length>=2){
  let [u,b]=bestOf(monthsRun,x=>sum(x[1],'km')),[v,c]=bestOf(monthsRun,x=>x[1].length);
  if(u!==v){
   notes['Two rhythms']='A typical run in '+monthDate(b[0].d)+' was '+dis(mid(b.map(r=>r.km)))+'. In '+monthDate(c[0].d)+' the median was '+dis(mid(c.map(r=>r.km)))+'. The shorter outings added up to '+dis(sum(c,'km'))+' across '+new Set(c.map(indexDay)).size+' days.';
  }
  let seq=[],best=[];
  for(let [d,t] of days){if(seq.length&&seq.at(-1)[0]+1!==d)seq=[];seq.push([d,t]);if(seq.length>best.length)best=seq.slice()}
  if(best.length>=4){
   let short=best.filter(([d,t])=>sum(t,'km')<3.05).length,peak=bestOf(best,e=>sum(e[1],'km'));
   notes['Run streak']=short?'On '+short+' of those '+best.length+' days, you covered about 3 km or less. The longest day fell on day '+(best.indexOf(peak)+1)+', when you ran '+dis(sum(peak[1],'km'))+'.':'Your longest day came '+(best.indexOf(peak)+1)+' days into this streak, with '+dis(sum(peak[1],'km'))+'.';
  }
 }
 if(hikes.length>=2){
  const t=bestOf(bucket(hikes,r=>r.place),x=>sum(x[1],'up')),s=t[1];
  if(t[0]&&s.length>=2){
   const mx=bestOf(s,r=>r.up),high=bestOf(s,r=>r.high||0);
   notes['High country']='The most ascent came on '+date(mx.d)+' with '+fmt(mx.up)+' m of ascent. '+(high.high?(high===mx?'You reached the highest point that day at ':'Your highest reading came on '+date(high.d)+' at ')+fmt(high.high)+' m above sea level.':'The profiles show how the terrain varied each day.');
  }
 }
 let c=a.filter(r=>r.efforts?.length),bo=c.filter(r=>r.profile==='Bouldering'),rp=c.filter(r=>r.profile==='Climb');
 if(bo.length&&rp.length){
  const b=bo.flatMap(r=>r.efforts),r=rp.flatMap(r=>r.efforts),active=x=>x.reduce((s,e)=>s+e[2],0)/3600;
  notes['Wall time']='You logged '+fmt(b.length/r.length,1)+' times as many efforts in Bouldering as in Climb mode. Add up the active minutes and the gap shrinks to '+hms(active(b))+' versus '+hms(active(r))+'.';
  const tops=r.filter(e=>e[0]===3);
  if(tops.some(e=>e[5]>0))notes['Climb log']='You finished '+tops.filter(e=>e[5]>0).length+' routes after at least one recorded fall. A count of clean sends alone would leave those finishes out.';
 }
 if(bo.length>1){
  const t=bestOf(bo,r=>r.efforts.filter(e=>e[0]===3).length),v=t.efforts.filter(e=>e[0]===3).length;
  notes['Bouldering']=date(t.d)+' stands out with '+v+' completions across '+t.efforts.length+' efforts. A repeat can count again, and the watch doesn’t tell us whether two attempts were on the same problem.';
 }
 const sets=runs.filter(r=>r.bests?.[10]);
 if(sets.length){
  const r=bestOf(sets,r=>-r.bests[10]),list=runs.filter(r=>r.bests?.[5]),best5=list.length?bestOf(list,r=>-r.bests[5]):null;
  notes['Rolling efforts']=(r===best5?'Your fastest recorded 5 km and 10 km stretches came from the same '+dis(r.km)+' outing on '+date(r.d)+'.':'Your quickest 10 km stretch came from a '+dis(r.km)+' outing on '+date(r.d)+'.')+' These estimates include stops and cover Garmin outdoor runs only.';
 }
 if(a.length>=5){
  const ts=bucket(a,r=>r.type),frequent=bestOf(ts,v=>v[1].length),longest=bestOf(ts,v=>sum(v[1],'h'));
  if(frequent!==longest)notes['Time share']=frequent[0]+' appeared most often, but '+longest[0].toLowerCase()+' accounted for '+hms(sum(longest[1],'h'))+' of your time. The median '+longest[0].toLowerCase()+' session lasted '+hms(mid(longest[1].map(r=>r.h)))+'.';
 }
 if(a.length>=10&&hikes.length>=2){
  let monthly=bucket(a,r=>key(r.d).slice(0,7)),busy=bestOf(monthly,x=>sum(x[1],'h'))[1],trek=busy.filter(r=>r.type==='Hiking');
  if(trek.length&&sum(trek,'h')>sum(busy,'h')*.5)notes['Peak month']='Hiking accounted for '+pct(sum(trek,'h'),sum(busy,'h'))+' of '+busy[0].d.toLocaleString('en-GB',{month:'long'})+'’s recorded time. Take those '+trek.length+' hikes out and the month comes to '+hms(sum(busy,'h')-sum(trek,'h'))+'.';
 }
 if(places.length>1){
  const [base,l]=bestOf(places,p=>p[1].length),other=a.filter(r=>r.place&&r.place!==base);
  if(sum(other,'up')&&sum(a,'up'))notes['Places']=base+' accounted for '+pct(l.length,other.length+l.length)+' of mapped starts. The rest of the map supplied '+pct(sum(other,'up'),sum(a.filter(r=>r.place),'up'))+' of the ascent on activities with a known starting area.';
 }
 return notes
}
function detailsLine(a){
 let t=[a.profile,a.place?[a.place,a.country].filter(Boolean).join(' · '):'',a.high!=null?'High '+fmt(a.high)+' m':'',a.watts?a.watts+' W':'',a.spm?fmt(a.spm)+' spm':'',a.efforts?.length?a.efforts.filter(e=>e[0]===3).length+'/'+a.efforts.length+' completed':'',a.sets?a.sets+' sets · '+a.reps+' reps':'',a.hrMax?'Peak '+a.hrMax+' bpm':'',a.kcal?fmt(a.kcal)+' kcal':'',a.aero?'Aerobic '+a.aero:'',a.ana?'Anaerobic '+a.ana:''].filter(Boolean);
 return t.length?'<details class="more"><summary>Details</summary>'+esc(t.join(' · '))+'</details>':''
}
function fieldNotes(a,stamp){
 let paragraphs=[],run=a.filter(r=>r.type==='Running'&&r.km>0),cl=a.filter(r=>r.type==='Rock climbing'),h=a.filter(r=>r.type==='Hiking'&&r.place&&r.up>0);
 let add=(title,text)=>paragraphs.push([title,text]);
 if(h.length){
  let [place,b]=bestOf(bucket(h,r=>r.place),x=>sum(x[1],'up')),q=sum(b,'up')/sum(a,'up');
  if(q>.15&&b.length>=2)add(place,b.length+' hikes here contributed '+pct(q,1)+' of all recorded ascent. That’s '+fmt(sum(b,'up'))+' metres up over '+dis(sum(b,'km'))+'.')
 }
 if(cl.length&&run.length&&sum(a,'h')>0&&sum(run,'h')>0&&sum(cl,'h')>0){
  let q=sum(cl,'h')/sum(run,'h');
  if(q>=1.2)add('Time on the wall','For every hour you spent running, you logged '+fmt(q,1)+' hours of climbing. That adds up to '+hms(sum(cl,'h'))+' on the wall and between efforts.')
 }
 if(run.length){
  let m=bucket(run,r=>key(r.d).slice(0,7)),far=bestOf(m,e=>sum(e[1],'km'))[1],often=bestOf(m,e=>e[1].length)[1];
  if(often!==far&&often.length>far.length&&sum(far,'km')>sum(often,'km'))add('A change of rhythm',monthDate(often[0].d)+' had '+(often.length-far.length)+' more runs than '+monthDate(far[0].d)+', yet you covered '+dis(sum(far,'km')-sum(often,'km'))+' less. Short outings made the difference.')
 }
 const bo=cl.filter(r=>r.profile==='Bouldering'&&r.efforts?.length);
 if(bo.length>=2){
  let b=bestOf(bo,r=>r.efforts.filter(e=>e[0]===3).length);
  add('At the bouldering wall','On '+date(b.d)+' you finished '+b.efforts.filter(e=>e[0]===3).length+' of '+b.efforts.length+' efforts. That was your highest completion count in a single session.')
 }
 if(paragraphs.length<3)return '';
 let art=label(43,179,73,'Three things',ink)+label(43,253,73,'worth keeping.',ink);
 paragraphs.slice(0,3).forEach(([title,s],i)=>{
  let y=335+182*i;
  art+=lineAt(44,y-48,675,y-48,ink,1.3,.5)+dotAt(65,y-10,21,ink)+txt(65,y-3,20,'0'+(i+1),acid,700,'middle')+label(105,y,35,title,ink,700,'start',556);
  let lines=[''];for(let w of s.split(' ')){if((lines.at(-1)+' '+w).length>47)lines.push(w);else lines[lines.length-1]=(lines.at(-1)+' '+w).trim()}
  lines.slice(0,4).forEach((l,j)=>art+=label(105,y+37+j*(lines.length===4?27:32),lines.length===4?22:24,l,ink,400,'start',561))
 });
 return poster('#eff1da',ink,'FIELD NOTES',stamp,art)
}
