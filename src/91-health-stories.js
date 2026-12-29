// Health stories use only one source at a time. Missing values are never zero-filled.
(()=>{
 const fields={
  sleep_hours:{label:'Sleep duration',unit:'h',digits:1},
  resting_hr:{label:'Resting heart rate',unit:'bpm',digits:0},
  sleep_score:{label:'Sleep score',unit:'/ 100',digits:0},
  stress:{label:'Stress estimate',unit:'/ 100',digits:0},
  vo2max:{label:'VO₂ max estimate',unit:'ml/kg/min',digits:1},
  fitness_age:{label:'Fitness age estimate',unit:'years',digits:1},
  readiness:{label:'Training readiness',unit:'/ 100',digits:0},
  acute_load:{label:'Acute training load',unit:'',digits:0},
  chronic_load:{label:'Chronic training load',unit:'',digits:0},
  hrv_ms:{label:'HRV',unit:'ms',digits:0},
  steps:{label:'Steps',unit:'steps',digits:0}
 };
 let records=JSON.parse(document.getElementById('health-data').textContent);
 const panel=document.createElement('section');panel.id='health-stories';panel.className='box';
 panel.innerHTML=`<div class="hs-head"><div><p class="hs-kicker">SPLITLINE / HEALTH JOURNAL</p><h2>Recovery & wellbeing</h2><p>Explore each device’s own estimates over time.</p></div><div class="hs-controls"><label>Device <select id="hs-source"></select></label><label>Year <select id="hs-year"></select></label></div></div><p id="hs-context"></p><div id="hs-charts"></div><h2 class="hs-title">Health stories</h2><p>Cards and notes are generated from the selected records.</p><div id="hs-cards"></div>`;
 document.getElementById('health-import-panel').before(panel);
 const style=document.createElement('style');style.textContent=`
 #health-stories{margin:22px 0;--hs-accent:#c0f675}
 .hs-head,.hs-controls{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
 .hs-kicker{font-size:11px;letter-spacing:1.6px;color:var(--hs-accent);margin-bottom:5px}
 .hs-head h2{font-size:27px}.hs-controls label{display:flex;align-items:center;gap:7px;color:var(--sub)}
 #hs-context{margin:15px 0;font-size:13px;border-left:2px solid var(--hs-accent);padding-left:12px}
 #hs-charts,#hs-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr));gap:14px}
 .hs-chart{background:#12171c;border:1px solid var(--line);border-radius:13px;padding:15px;min-width:0}
 .hs-chart h3{margin:0;font-size:15px;font-weight:600}.hs-value{font-size:27px;letter-spacing:-1px;color:var(--hs-accent);font-weight:620}
 .hs-chart svg{width:100%;display:block}.hs-chart small{display:block;color:var(--sub)}
 .hs-title{margin:25px 0 2px;font-size:21px!important}#hs-cards{margin-top:14px}
 .hs-story{border-radius:15px;overflow:hidden;background:#14212b;display:flex;flex-direction:column;align-items:stretch}
 .hs-story svg{width:100%;display:block}.hs-story button{margin:0 12px 12px;align-self:flex-start;font-size:12px}
 .hs-story p{padding:10px 14px;color:#d4dce0;font-size:14px}
 @media(max-width:600px){#health-stories{padding:15px}.hs-controls{gap:8px}}
 `;document.head.append(style);
 const el=id=>panel.querySelector('#'+id),source=el('hs-source'),year=el('hs-year');
 const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 const fmt=(n,d=0)=>n.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function options(node,values,preferred){
  node.replaceChildren(...values.map(v=>{let o=document.createElement('option');o.value=v;o.textContent=v;return o}));
  if(values.includes(preferred))node.value=preferred;
 }
 function setup(){
  const s=source.value,y=year.value;
  options(source,[...new Set(records.map(r=>r.source))].sort(),s||'Garmin');
  options(year,[...new Set(records.map(r=>r.date.slice(0,4)))].sort().reverse().concat(records.length?['All years']:[]),y);
  render();
 }
 function chart(points,f,accent,labels){
  const valid=points.filter(p=>p!=null),min=Math.min(...valid),max=Math.max(...valid);
  const span=max-min||Math.max(1,max*.05),y=n=>72-(n-min)/span*51,x=i=>12+i*25.6;
  let svg='<svg viewBox="0 0 310 105" role="img" aria-label="Monthly averages, gaps indicate missing months">';
  for(let i=0;i<3;i++)svg+='<path d="M12 '+(21+i*25.5)+' H294" stroke="#30383e" stroke-dasharray="3 4"/>';
  let prev=null;
  points.forEach((v,i)=>{
   if(v==null){prev=null;return}
   if(prev!=null)svg+='<path d="M'+x(prev)+' '+y(points[prev])+' L'+x(i)+' '+y(v)+'" stroke="'+accent+'" stroke-width="2.4" fill="none"/>';
   svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3" fill="'+accent+'"/>';prev=i;
  });
  [0,3,6,9,11].filter(i=>labels[i]).forEach(i=>svg+='<text x="'+x(i)+'" y="98" text-anchor="middle" fill="#abb3ba" font-size="9">'+esc(labels[i])+'</text>');
  return svg+'</svg>';
 }
 function storySvg(title,headline,sub,points,accent,src,period,labels,note){
  const lines=title.match(/.{1,24}(?:\s|$)/g)||[title];
  const vals=points.filter(n=>n!=null),lo=Math.min(...vals),hi=Math.max(...vals),span=hi-lo||1;
  let bars='';
  points.forEach((n,i)=>{if(n==null)return;let h=30+((n-lo)/span)*195;
   bars+='<rect x="'+(59+i*51)+'" y="'+(650-h)+'" width="31" height="'+h+'" rx="15" fill="'+accent+'" opacity="'+(i===points.indexOf(Math.max(...vals))?1:.65)+'"/>';
   if(labels[i])bars+='<text x="'+(75+i*51)+'" y="676" text-anchor="middle" fill="#abb3ba" font-family="Arial,sans-serif" font-size="12">'+esc(labels[i])+'</text>';
  });
  const copy=[];let line='';
  for(const word of note.split(' ')){if((line+' '+word).trim().length>49&&line){copy.push(line);line=word}else line=(line+' '+word).trim()}
  if(line)copy.push(line);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 900" role="img" aria-label="'+esc(title)+'"><rect width="720" height="900" fill="#14212b"/><path d="M48 103 H672" stroke="#52616a"/><text x="48" y="74" fill="'+accent+'" font-family="Arial,sans-serif" font-size="21" font-weight="700">SPLITLINE / HEALTH</text><text x="672" y="74" text-anchor="end" fill="#d5dde0" font-family="Arial,sans-serif" font-size="18">'+esc(src+' · '+period)+'</text>'+
   lines.slice(0,3).map((l,i)=>'<text x="48" y="'+(166+i*47)+'" font-size="39" font-weight="700" fill="#f3f5ef" font-family="Arial,sans-serif">'+esc(l.trim())+'</text>').join('')+
   '<text x="48" y="370" font-size="66" font-weight="700" fill="'+accent+'" font-family="Arial,sans-serif">'+esc(headline)+'</text>'+bars+
   '<path d="M48 697 H672" stroke="#52616a"/>'+copy.slice(0,4).map((l,i)=>'<text x="48" y="'+(734+i*26)+'" fill="#d5dde0" font-family="Arial,sans-serif" font-size="21">'+esc(l)+'</text>').join('')+'<text x="48" y="851" fill="#abb3ba" font-size="17" font-family="Arial,sans-serif">Relative monthly scale · '+esc(src)+' estimates</text></svg>';
 }
 function render(){
  const src=source.value,period=year.value,rows=records.filter(r=>r.source===src&&(period==='All years'||r.date.startsWith(period)));
  const accent=src==='Huawei'?'#ffbf95':'#c0f675';panel.style.setProperty('--hs-accent',accent);
  const context=el('hs-context');
  context.textContent=rows.length+' recorded days · '+(src||'No device')+'. '+(src==='Huawei'?'Sleep is estimated from exported stage intervals and may include naps. Dates use the import browser’s time zone.':src==='Garmin'?'Sleep duration uses recorded sleep stages. Scores and estimates are Garmin’s own.':'Estimates depend on the source.')+' Device values are not directly comparable or medical measurements.';
  const charts=el('hs-charts'),cards=el('hs-cards');charts.replaceChildren();cards.replaceChildren();
  for(const [key,f] of Object.entries(fields)){
   const a=rows.filter(r=>Number.isFinite(r[key]));if(!a.length)continue;
   // For all years, use chronological months rather than pooling different years.
   const byMonth=new Map();
   for(const r of a){const m=r.date.slice(0,7);if(!byMonth.has(m))byMonth.set(m,[]);byMonth.get(m).push(r[key])}
   const monthEntries=[...byMonth].sort((a,b)=>a[0].localeCompare(b[0]));
   const points=period==='All years'?monthEntries.slice(-12).map(([,v])=>mean(v)):Array.from({length:12},(_,i)=>{const v=byMonth.get(period+'-'+String(i+1).padStart(2,'0'));return v?mean(v):null});
   const labels=period==='All years'?monthEntries.slice(-12).map(([m])=>months[+m.slice(5)-1]+' '+m.slice(2,4)):months;
   const box=document.createElement('div');box.className='hs-chart';
   box.innerHTML='<h3>'+esc(f.label)+'</h3><div class="hs-value">'+fmt(mean(a.map(r=>r[key])),f.digits)+' <small style="display:inline">'+esc(f.unit)+'</small></div>'+chart(points, f,accent,labels)+'<small>'+a.length+' days · '+(period==='All years'?'Last 12 recorded months':'Monthly averages')+'</small>';
   charts.append(box);
   if(monthEntries.length<2)continue;
   const sorted=monthEntries.map(([m,v])=>[m,mean(v),v.length]).filter(v=>v[2]>=3);
   if(sorted.length<2)continue;
   const high=sorted.reduce((a,b)=>b[1]>a[1]?b:a),low=sorted.reduce((a,b)=>b[1]<a[1]?b:a);
   const name=m=>months[+m.slice(5)-1]+' '+m.slice(0,4);
   const diff=high[1]-low[1];
   const flavour={
    sleep_hours:'The sleep schedule had its own seasons.',
    resting_hr:'Your resting pulse had a quieter month and a busier one.',
    sleep_score:'The nightly scorecard had a favourite month.',
    stress:'The watch’s stress estimate wandered through the year.',
    vo2max:'Your fitness estimate had a high point worth a look.',
    fitness_age:'The fitness-age estimate had its own timeline.',
    readiness:'The readiness score had its ups and downs.',
    acute_load:'Recent training load had a peak month.',
    chronic_load:'Longer-term training load shifted over the year.'
   }[key]||'There was a little variation across the year.';
   const detail=diff<Math.pow(10,-f.digits)/2
    ?f.label+' was fairly steady across the months with at least three readings.'
    :name(high[0])+' had the highest average '+f.label.toLowerCase()+' ('+fmt(high[1],f.digits)+' '+f.unit+'). '+name(low[0])+' sat at '+fmt(low[1],f.digits)+' '+f.unit+'.';
   const note=flavour+' '+detail+' Based on months with at least three readings.';
   const title=diff<Math.pow(10,-f.digits)/2?f.label+' stayed steady':f.label==='Sleep duration'?'The sleep calendar':f.label+' through the year';
   const svg=storySvg(title,fmt(mean(a.map(r=>r[key])),f.digits)+' '+f.unit,'Average across recorded days',points,accent,src,period,labels,note);
   const card=document.createElement('article');card.className='hs-story';card.innerHTML=svg+'<p>'+esc(note)+'</p><button>Save card ↓</button>';
   card.querySelector('button').onclick=async()=>{try{downloadFile(await png(svg),'Splitline-'+src+'-'+period.replaceAll(' ','-')+'-'+key+'.png')}catch{downloadFile(new Blob([svg],{type:'image/svg+xml'}),'Splitline-'+key+'.svg')}};
   cards.append(card);
  }
  if(!charts.children.length)charts.textContent='No health records for this selection. Import data below.';
  if(!cards.children.length)cards.textContent='Stories need at least two months with three readings each.';
 }
 source.onchange=year.onchange=render;
 document.addEventListener('splitline-health',e=>{records=e.detail;setup()});
 setup();
})();
