'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=(x,n=0)=>x.toLocaleString('en-GB',{maximumFractionDigits:n}),pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),date=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),clock=d=>pad(d.getHours())+':'+pad(d.getMinutes()),duration=h=>{let m=Math.round(h*60);return Math.floor(m/60)+'h '+pad(m%60)+'m'},sum=(a,k)=>a.reduce((s,r)=>s+(r[k]||0),0);
const names=['Running','Cycling','Walking','Swimming','Strength','Hiking','Other','Rock climbing','Ice skating','Mountain climbing','Badminton','Table tennis'],palette=['#c0f675','#89a6ff','#ffae79','#62d5db','#d6a3ff','#f4dd76','#b9bec6','#ff8a71','#99d4ed','#ae9c80','#e69b91','#bda2ca'],color=s=>palette[names.indexOf(s)]||palette[6],dot=s=>'<i class="dot" style="color:'+color(s)+'"></i>';
function sportGroup(s){
 const t=s.toLowerCase();
 if(/mountain climbing|mountaineer/.test(t))return 'Mountain climbing';
 if(/climbing|boulder|klettern/.test(t))return 'Rock climbing';
 if(/badminton/.test(t))return 'Badminton';
 if(/ice ?skat|eislauf/.test(t))return 'Ice skating';
 if(/table ?tennis|tischtennis/.test(t))return 'Table tennis';
 if(/swim|schwimm/.test(t))return 'Swimming';
 if(/hike|hiking|wander/.test(t))return 'Hiking';
 if(/walk|gehen|spazier/.test(t))return 'Walking';
 if(/run|lauf|laufen/.test(t)&&!/ski/.test(t))return 'Running';
 if(/ride|bik|cycling|bicycl|radfahr|rennrad|mtb/.test(t))return 'Cycling';
 if(/strength|weight train|krafttrain|weighttrain/.test(t))return 'Strength';
 return s.trim()||'Other';
}
function csv(text){
 text=text.replace(/^\uFEFF/,'');let head=text.split(/[\r\n]/)[0],sep=[',',';','\t'].sort((a,b)=>head.split(b).length-head.split(a).length)[0], rows=[],row=[],v='',q=false;
 for(let i=0;i<=text.length;i++){
  let c=text[i]??'\n';
  if(c==='"'){if(q&&text[i+1]==='"'){v+='"';i++}else q=!q}
  else if(!q&&(c===sep||c==='\n'||c==='\r')){row.push(v.trim());v='';if(c!==sep){if(row.some(Boolean))rows.push(row);row=[]}}
  else v+=c;
 }if(q)throw Error('An unclosed quote was found in the CSV. Try the original export.');return rows
}
function num(v,group=false){
 if(!v||!/[0-9]/.test(v))return null;
 let s=v.replace(/[\s\u00a0']/g,'');
 if(s.includes(',')&&s.includes('.'))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replaceAll('.','').replace(',','.'):s.replaceAll(',','');
 else if(group&&/^\d{1,3}(,\d{3})+$/.test(s))s=s.replaceAll(',','');
 else s=s.replace(',','.');
 let n=parseFloat(s);return Number.isFinite(n)&&n>=0?n:null
}
function sec(v){if(!v.includes(':'))return num(v);let a=v.replace(',','.').split(':').map(Number);return a.every(Number.isFinite)?a.reduce((s,x)=>60*s+x,0):null}
function parseDate(s,utc){
 let t=s.trim().replace(/\s+/g,' '),m=t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4}),?\s*(.*)$/);
 if(m)t=m[3]+'-'+pad(m[2])+'-'+pad(m[1])+' '+m[4];
 if(/^\d{4}-\d\d-\d\d[T ]/.test(t))t=t.replace(' ','T');
 let english=t.match(/^(\w{3,9}) (\d{1,2}),? (\d{4}),? (\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
 if(english){
  let [,mon,day,year,h,min,sec,ap]=english,month=months.findIndex(n=>n.toLowerCase()===mon.slice(0,3).toLowerCase())+1;
  if(month)t=year+'-'+pad(month)+'-'+pad(day)+'T'+pad(ap?h%12+12*(ap.toUpperCase()==='PM'):h)+':'+min+':'+(sec||'00');
 }
 if(utc&&!/(Z|GMT|[+-]\d\d:?\d\d)$/i.test(t))t+=/^\d{4}-\d\d-\d\dT/.test(t)?'Z':' UTC';
 let d=new Date(t);return !isNaN(d)&&d.getFullYear()>=1900&&d.getFullYear()<=2100?d:null
}
function read(text,source){
 const g=source==='Garmin',rows=csv(text),head=(rows.shift()||[]).map(x=>x.toLowerCase().trim()),ix=(...ns)=>head.findIndex(h=>ns.includes(h)),dt=g?ix('date','datum'):ix('activity date','aktivitätsdatum'),ty=ix('activity type','aktivitätstyp','aktivitätsart'),title=ix('title','titel','activity name','aktivitätsname');
 if(dt<0||ty<0)throw Error(source+' headers not recognised. Check the file slot and try an English activities export.');
 let di=ix('distance','distanz','entfernung'),last=head.lastIndexOf('distance'),metres=!g&&di>=0&&last>di,mi=$('units').value==='mi',data=[],skipped=0;
 for(const r of rows){
  const field=(...n)=>r[ix(...n)]||'',d=parseDate(r[dt]||'',!g&&$('zone').value==='utc');
  if(!d||!r[ty]){skipped++;continue}
  let type=sportGroup(r[ty]),pool=g&&/pool swim|schwimmbad|beckenschwimm/i.test(r[ty]),dis=metres?num(r[last]):null;
  let km=dis===null?num(r[di],pool):dis/1000;
  if(km!=null&&g)km*=pool?({m:.001,yd:.0009144,km:1,mi:1.609344})[$('pool').value]:mi?1.609344:1;
  let up=num(field('total ascent','elevation gain','anstieg gesamt','gesamtanstieg','höhengewinn'),g);if(up!=null&&g&&mi)up*=.3048;
  const elapsed=sec(field('elapsed time','verstrichene zeit','gesamtzeit')),recorded=sec(field('time','zeit','timer time')),moving=sec(field('moving time','zeit in bewegung','zeit in bewegung (h:m:s)')),seconds=moving||recorded||elapsed||null;
  data.push({source,type,d,name:r[title]||r[ty],km,up,h:seconds===null?null:seconds/3600,elapsed:elapsed||seconds,hr:num(field('average heart rate','avg hr','ø hf','durchschnittliche herzfrequenz')),n:1,hasClock:/\d:\d/.test(r[dt])})
 }
 if(!data.length)throw Error('No dated activities found in the '+source+' CSV.');
 return {data,skipped}
}
function match(g,s){
 const when=a=>a.utc??+a.d, sorted=a=>[...a].sort((a,b)=>when(a)-when(b)),gs=sorted(g),pairs=[],used=new Set();
 let i=0;
 for(let b of sorted(s)){
  if(!b.hasClock)continue;
  while(i<gs.length&&when(b)-when(gs[i])>90000)i++;
  let best=null,delta=Infinity;
  for(let j=i;j<gs.length&&when(gs[j])-when(b)<=90000;j++){
   let a=gs[j],diff=Math.abs(when(a)-when(b));
   if(used.has(a)||a.type!==b.type||!a.hasClock)continue;
   const near=(x,y,t,p)=>x!=null&&y!=null&&Math.abs(x-y)<=Math.max(t,p*Math.max(x,y));
   const dist=a.km>0&&b.km>0,tm=a.elapsed>0&&b.elapsed>0;
   if(!dist&&!tm||dist&&!near(a.km,b.km,.1,.05)||tm&&!near(a.elapsed,b.elapsed,90,.1))continue;
   if(diff<delta){delta=diff;best=a}
  }
  if(best){used.add(best);pairs.push({a:best,b,keep:false})}
 }return pairs
}
const unit={h:'h',km:'km',up:'m',n:'sessions'},months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function render(rebuild=true){
 if(!data.length){renderEmptyJournal();return}
 page=0;
 let yr=$('year').value,all=yr==='all',s=$('sport').value;
 current=data.filter(a=>(all||a.d.getFullYear()==yr)&&(!s||a.type===s));
 if(rebuild)refreshDeck();
 const days=new Map(),types=new Map();
 for(let a of current){let k=key(a.d);if(!days.has(k))days.set(k,[]);days.get(k).push(a);if(!types.has(a.type))types.set(a.type,[]);types.get(a.type).push(a)}
 const parts=[...types].sort((a,b)=>sum(b[1],'h')-sum(a[1],'h')),h=sum(current,'h'),km=sum(current,'km'),up=sum(current,'up'),count=current.length;
 $('subtitle').textContent=count?(sample?'Sample workouts':'Imported workouts')+'  ·  '+date(current[count-1].d)+' – '+date(current[0].d):'No workouts for this selection';
 const kpi=(title,big,sub)=>'<div class="kpi"><p>'+title+'</p><div class="big">'+big+'</div><small>'+sub+'</small></div>',u=v=>'<span class="unit"> '+v+'</span>',covered=k=>current.filter(a=>a[k]!=null).length;
 $('kpis').innerHTML=kpi('Distance',covered('km')?fmt(km,2)+u('km'):'—',km?'Longest '+fmt(current.reduce((m,a)=>Math.max(m,a.km||0),0),2)+' km':'No distance recorded')+kpi('Training time',covered('h')?Math.floor(Math.round(h*60)/60)+u('h')+' '+pad(Math.round(h*60)%60)+u('m'):'—',h?Math.round(h*60/covered('h'))+' min per timed session':'No time recorded')+(covered('up')?kpi('Elevation gain',fmt(up)+u('m'),covered('up')+' sessions with data'):kpi('Sports',fmt(parts.length),covered('hr')+' sessions with heart rate'))+kpi('Activities',fmt(count),days.size+' active days');
 const first=data[data.length-1].d.getFullYear(),last=data[0].d.getFullYear(),labels=all?Array.from({length:last-first+1},(_,i)=>first+i):months;
 const groups=labels.map(()=>[]);for(let a of current)groups[all?a.d.getFullYear()-first:a.d.getMonth()].push(a);
 const totals=groups.map(g=>sum(g,metric)),max=Math.max(...totals),pow=10**Math.floor(Math.log10((max||1)/4)),step=Math.max(metric==='n'?1:0,Math.ceil(max/4/pow)*pow)||1,top=step*4;
 const value=x=>metric==='h'?duration(x):fmt(x,metric==='km'?2:0)+' '+unit[metric];
 $('chartTitle').textContent=(all?'Annual':'Monthly')+' volume · '+unit[metric];
 $('plot').innerHTML=Array.from({length:5},(_,i)=>'<div class="guide" style="bottom:'+i*25+'%"><span>'+fmt(step*i,3)+'</span></div>').join('')+'<div class="bars">'+groups.map((g,i)=>{
 let pieces='',tip=labels[i]+' · '+value(totals[i]);
 for(let [t] of parts){let v=sum(g.filter(a=>a.type===t),metric);if(!v)continue;pieces+='<i style="height:'+(v/top*100)+'%;background:'+color(t)+'"></i>';tip+='\n'+t+'  '+value(v)}
 return '<div class="bar" tabindex="0" aria-label="'+esc(tip)+'" data-tip="'+esc(tip)+'"><em>'+(i%Math.ceil(labels.length/12)===0?labels[i]:'')+'</em>'+pieces+'</div>'
 }).join('')+'</div>';
 $('peak').innerHTML=max?'Peak '+(all?'year':'month')+' &nbsp; <b>'+labels[totals.indexOf(max)]+' · '+value(max)+'</b>':'No recorded '+({up:'ascent',km:'distance',h:'time',n:'activities'})[metric]+' for this selection.';
 let prev=0;
 $('ring').innerHTML='<svg width="164" height="164" viewBox="0 0 164 164" aria-hidden="true"><circle cx="82" cy="82" r="70" stroke="#282d32" stroke-width="16" fill="none"/>'+parts.map(([t,g])=>{
 const fraction=h?100*sum(g,'h')/h:0,start=prev;prev+=fraction;
 return '<circle transform="rotate(-90 82 82)" cx="82" cy="82" r="70" pathLength="100" stroke="'+color(t)+'" stroke-width="16" fill="none" stroke-dasharray="'+Math.max(0,fraction-(parts.length===1?0:Math.min(fraction*.1,.6)))+' 100" stroke-dashoffset="-'+start+'"/>'
 }).join('')+'</svg><div><b>'+fmt(h,1)+' h</b><small>'+parts.length+' sport'+(parts.length===1?'':'s')+'</small></div>';
 $('legend').innerHTML=parts.map(([t,g])=>'<span>'+dot(t)+esc(t)+'</span><span>'+duration(sum(g,'h'))+'</span><span>'+(h?Math.round(100*sum(g,'h')/h)+'%':'—')+'</span>').join('');
 if(max){
  let start=0,amount=0,best=0,end;
  const dayNum=a=>Date.UTC(a.d.getFullYear(),a.d.getMonth(),a.d.getDate())/86400000;
  for(let i=0;i<current.length;i++){
   amount+=current[i][metric]||0;
   while(dayNum(current[start])-dayNum(current[i])>6){amount-=current[start][metric]||0;start++}
   if(amount>best+1e-8){best=amount;end=current[start].d}
  }
  if(end){
   if(!all&&end<new Date(+yr,0,7))end=new Date(+yr,0,7);
   let from=new Date(end);from.setDate(from.getDate()-6);
   const brief=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
   $('peak').innerHTML+='<br>Best 7 days &nbsp; <b>'+brief(from)+' – '+date(end)+' · '+value(best)+'</b>';
  }
 }
 calendar(all?(current[0]?.d.getFullYear()||last):Number(yr),days);log()
}
function calendar(y,days){
 let offset=(new Date(y,0,1).getDay()+6)%7,html=['','Mon','','Wed','','Fri','',''].map(t=>'<span>'+t+'</span>').join(''),streak=0,best=0,count=0;
 for(let i=0;i<378;i++){
 let d=new Date(y,0,1+i-offset,12);
 if(i%7===0){if(d.getFullYear()>y)break;html+='<span>'+(i===0?'Jan':d.getDate()<=7&&d.getMonth()?months[d.getMonth()]:'')+'</span>'}
 if(d.getFullYear()!==y){html+='<span></span>';continue}
 let g=days.get(key(d))||[],h=sum(g,'h'),tip=date(d)+(g.length?' · '+duration(h)+'\n'+g.map(a=>a.type).join(', '):' · No session');
 if(g.length){streak++;count++;best=Math.max(best,streak)}else streak=0;
 html+='<i data-tip="'+esc(tip)+'" style="background:'+(!g.length?'#2b3136':h<.5?'#455839':h<1?'#678f47':h<2?'#97cb59':'#c0f675')+'"></i>'
 }
 $('calTitle').textContent='Training calendar · '+y;$('calSub').textContent=count+' active days  ·  Longest streak of '+best+' days';$('map').innerHTML=html
}
function log(){
 let start=page*10;
 $('rows').innerHTML=current.slice(start,start+10).map(a=>'<tr><td>'+date(a.d)+'<br><small>'+clock(a.d)+'</small></td><td>'+dot(a.type)+esc(a.name)+'<br><small>'+esc(a.type)+(a.gps?' · GPS':'')+'</small></td><td>'+(a.km!=null?fmt(a.km,2):'—')+'</td><td>'+(a.h!=null?duration(a.h):'—')+'</td><td>'+(a.up!=null?fmt(a.up)+' m':'—')+'</td><td>'+(a.hr?fmt(a.hr)+' bpm':'—')+'</td><td>'+a.source+detailsLine(a)+'</td></tr>').join('');
 $('range').textContent=current.length?(start+1)+'–'+Math.min(start+10,current.length)+' of '+current.length:'No activities';
 $('prev').disabled=!page;$('next').disabled=start+10>=current.length
}
$('prev').onclick=()=>{page--;log()};$('next').onclick=()=>{page++;log()};
$('sport').onchange=$('year').onchange=()=>{section='All';render()};
$('tabs').onclick=e=>{if(!e.target.dataset.m)return;metric=e.target.dataset.m;for(let b of $('tabs').children)b.classList.toggle('on',b===e.target);render(false)};
function tip(e){
 const t=$('tooltip'),a=e.target.closest('[data-tip]');if(!a){t.hidden=true;return}
 t.textContent=a.dataset.tip;t.hidden=false;
 const r=a.getBoundingClientRect(),x=e.clientX??r.left,y=e.clientY??r.top;
 t.style.left=Math.max(4,Math.min(innerWidth-t.offsetWidth-6,x+12))+'px';t.style.top=Math.max(4,Math.min(innerHeight-t.offsetHeight-6,y+12))+'px'
}
document.addEventListener('pointermove',tip);document.addEventListener('focusin',tip);document.addEventListener('pointerdown',tip);document.addEventListener('focusout',()=>$('tooltip').hidden=true);document.addEventListener('scroll',()=>$('tooltip').hidden=true,true);
$('clock').textContent='Local time zone: '+Intl.DateTimeFormat().resolvedOptions().timeZone+'. Garmin dates are treated as local.';
$('open').onclick=$('reviewBtn').onclick=e=>{$('error').textContent='';$('message').textContent='';$('dialog').showModal();$('dialog').scrollTop=e.currentTarget===$('open')?0:$('dialog').scrollHeight};
$('close').onclick=()=>$('dialog').close();
const ink='#101826',acid='#d3ff69',cream='#fff6df',blue='#253acf',pink='#ffb7d4',coral='#ff532e',pi=Math.PI;
const txt=(x,y,n,label,fill,w=700,align='start',space=0)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="'+align+'" font-weight="'+w+'" fill="'+fill+'" letter-spacing="'+space+'">'+esc(label)+'</text>';
const path=(d,c,w,a=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+a+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const circle=(x,y,r,c,w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const fit=(y,s,c,n=70)=>txt(42,y,Math.min(n,Math.floor(1090/Math.max(1,s.length))),s,c,700,'start',-2);
function poster(bg,fg,title,year,art){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="900" viewBox="0 0 720 900" font-family="Arial, Liberation Sans, sans-serif"><rect width="720" height="900" fill="'+bg+'"/><path fill="'+fg+'" d="M43 64l13-23h8L51 64zm12 0 13-23h8L63 64zm12 0 9-16h8l-9 16z"/>'+txt(96,61,23,'SPLITLINE',fg,700,'start',.5)+txt(676,61,20,(sample?'DEMO   /   ':'')+year+'    '+title,fg,700,'end',1)+path('M44 87H676',fg,1.5,.4)+art+'</svg>'
}
function annual(a,y){
 let hours=new Map(),len=new Date(y,1,29).getMonth()===1?366:365;
 for(const r of a){let k=key(r.d);hours.set(k,(hours.get(k)||0)+(r.h||0))}
 const count=hours.size,mx=Math.max(.1,...hours.values()),pt=(r,t)=>[360+Math.sin(t)*r,431-Math.cos(t)*r].map(e=>e.toFixed(2)).join(' ');
 let shape='';
 for(let i=0;i<len;i++){
  const d=new Date(y,0,i+1,12),h=hours.get(key(d)),t=i*2*pi/len,cl=h==null?'#465465':acid;
  const r=h==null?164:175+110*Math.sqrt(h/mx);
  shape+=path('M'+pt(151,t)+'L'+pt(r,t),cl,h==null?1.5:2.1);
  if(d.getDate()===1){
   let [x,z]=pt(307,t+.24).split(' ').map(Number);
   shape+=txt(x,z+6,17,months[d.getMonth()].toUpperCase(),'#e8eada',700,'middle',1)
  }
 }
 shape+=txt(357,454,129,count,cream,700,'middle',-7)+txt(360,505,25,count===1?'ACTIVE DAY':'ACTIVE DAYS',acid,700,'middle',2);
 shape+=txt(360,801,39,fmt(sum(a,'km'),1)+' km   /   '+duration(sum(a,'h')),cream,700,'middle',-1)+txt(360,851,23,'Each green line is a day. Longer means more time.',cream,400,'middle');
 return poster(ink,cream,'IN MOTION',y,shape)
}
function peakCard(a,y){
 const timed=sum(a,'h')>0,k=timed?'h':'n',tot=months.map((s,i)=>sum(a.filter(r=>r.d.getMonth()===i),k)),max=Math.max(...tot),i=tot.indexOf(max),mon=new Date(y,i,1).toLocaleString('en-GB',{month:'long'}),share=Math.round(100*max/sum(a,k));
 const caption=timed?duration(max):fmt(max)+(max===1?' session':' sessions'),sub=timed?'of recorded time':'of all sessions';
 let art=fit(182,mon+' was',ink,84)+fit(264,'busiest.',ink,88);
 for(let j=0;j<12;j++){
  const x=65+53.5*j,r=tot[j]/max,hi=j===i;
  art+=path('M'+x+' 344V665',ink,1,.22);
  if(r>0)art+=path('M'+x+' '+(665-318*r)+'V665',hi?coral:ink,41);
  if(hi)art+='<circle cx="'+x+'" cy="347" r="8" fill="'+cream+'"/>';
  art+=txt(x,723,22,months[j][0],hi?coral:ink,700,'middle')
 }
 art+=fit(808,caption,ink,59)+txt(44,852,25,share+'% '+sub+' in '+mon+' alone.',ink,400);
 return poster('#ffcfac',ink,timed?'TIME':'ACTIVITIES',y,art)
}
function hotspot(list){
 let bins=new Map();
 for(let tr of list)for(let seg of tr.segments)for(let [x,z] of seg){
  let k=Math.floor(x)+','+Math.floor(z);
  if(!bins.has(k))bins.set(k,new Set());
  bins.get(k).add(tr.date)
 }
 let best=0,centre;
 for(let [k,d] of bins)if(d.size>best||(sample&&d.size===best&&k==='0,0')){best=d.size;centre=k.split(',').map(v=>+v+.5)}
 return {best,centre}
}
$('copyBrief').onclick=async()=>{
 $('brief').select();
 try{await navigator.clipboard.writeText(summaryText);$('copyBrief').textContent='Copied'}catch{$('copyBrief').textContent='Press Ctrl+C or ⌘C'}
 setTimeout(()=>$('copyBrief').textContent='Copy summary',3000)
};


