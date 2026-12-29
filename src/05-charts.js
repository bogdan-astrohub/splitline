const tones=[[ink,cream,acid],['#ffcfac',ink,coral],[blue,cream,acid],['#c6ebd8',ink,'#1c6d60'],['#e0cdfd',ink,'#733cc9'],['#f5f0df',ink,coral],['#cafa75',ink,'#176442'],['#253e39',cream,'#fdb976']];
const shorten=(s,n=21)=>String(s).length<=n?String(s):String(s).slice(0,n-1)+'…';
const point=(x,y)=>x.toFixed(1)+' '+y.toFixed(1),dis=x=>fmt(x,2)+' km',dotAt=(x,y,r,c,o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+o+'"/>',lineAt=(x,y,u,v,c,w=1,o=1)=>path('M'+point(x,y)+'L'+point(u,v),c,w,o);
const indexDay=a=>Date.UTC(a.d.getFullYear(),a.d.getMonth(),a.d.getDate())/86400000,dayLabel=i=>new Date(i*86400000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}),pct=(a,b)=>Math.round(100*a/b)+'%',mid=v=>{let a=v.slice().sort((a,b)=>a-b);return(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2};
function bucket(rows,fn){let m=new Map();for(let r of rows){let k=fn(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return [...m]}
const bestOf=(a,f)=>a.reduce((s,x)=>f(x)>f(s)?x:s);
const poly=(a,c,w=3,o=1)=>a.length?path('M'+a.map(t=>point(t[0],t[1])).join('L'),c,w,o):'';
const arc=(x,y,r,s,e,col,w)=>{const a=t=>point(x+r*Math.sin(t*2*pi),y-r*Math.cos(t*2*pi));return path('M'+a(s)+'A'+r+' '+r+' 0 '+(e-s>.5?1:0)+' 1 '+a(Math.min(s+.9999,e)),col,w)};
const label=(x,y,sz,s,c,weight=700,align='start',avail=630)=>{s=String(s);let wid=[...s].reduce((z,l)=>z+(' iltfrj:.,1'.includes(l)?.35:'WMw%'.includes(l)?.93:'ABCDEFGHKNOPQRSTUVXYZ'.includes(l)?.73:.59),0);let q=Math.min(sz,avail/Math.max(1,wid));return txt(x,y,q.toFixed(1),s,c,weight,align,q>48?-1.8:0)};
const hms=h=>Math.round(h*60)>=60?duration(h):Math.round(h*60)+' min';
function chart(values,labels,fg,ac,hi,mode='bar',y1=337,y2=664){
 const max=Math.max(.001,...values),dx=625/values.length,w=Math.min(48,.67*dx);let svg='',dots=[];
 values.forEach((v,i)=>{
  let x=48+(i+.5)*dx,y=y2-(y2-y1)*v/max,c=i===hi?ac:fg;
  svg+=lineAt(x,y1,x,y2,fg,1,.25);
  if(mode==='bar'&&v>0)svg+=lineAt(x,y2,x,y,c,w);
  if(mode==='dot'){svg+=lineAt(x,y2,x,y,c,2.4,.8)+dotAt(x,y,Math.min(14,dx/3),c)}
  if(mode==='line')dots.push([x,y]);
  if(labels[i])svg+=label(x,y2+54,22,labels[i],c,700,'middle',dx-2);
 });
 return svg+poly(dots,fg,4)+dots.map(([x,y],i)=>dotAt(x,y,i===hi?12:6,i===hi?ac:fg)).join('')
}
function ranks(entries,fg,ac,total){
 const n=entries.length;return entries.map(([name,v,text],i)=>{
  let y=335+(n===1?80:i*350/Math.max(4,n-1));return label(46,y,28,name,fg,700,'start',375)+label(674,y,28,text,fg,700,'end',230)+lineAt(53,y+29,666,y+29,fg,14,.15)+(v>0?lineAt(53,y+29,53+613*v/total,y+29,i===0?ac:fg,14):'')
 }).join('')
}
const weekNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function wall(a,y){
 let hours=new Map();for(const r of a){let k=key(r.d);hours.set(k,(hours.get(k)||0)+(r.h||0))}
 const N=hours.size,mx=Math.max(.1,...hours.values()),pt=(r,t)=>point(360+Math.sin(t)*r,431-Math.cos(t)*r);
 let shape='',multi=y==='all';
 const len=multi?366:new Date(+y,1,29).getMonth()===1?366:365;
 const yrs=[...new Set(a.map(r=>r.d.getFullYear()))].sort();
 const layers=multi?yrs.slice(-5):[+y];
 const daily=new Map();if(multi&&yrs.length>5)for(let [k,h] of hours)daily.set(k.slice(5),(daily.get(k.slice(5))||0)+h);
 const aggregate=daily.size>0;
 if(aggregate)layers.splice(0,layers.length,2000);
 layers.forEach((year,j)=>{
  let dy=144/layers.length;
  for(let i=0;i<len;i++){
   const d=new Date(multi?2000:year,0,i+1,12),suffix=key(d).slice(5),h=aggregate?daily.get(suffix):hours.get(year+'-'+suffix),t=i*2*pi/len,cl=h==null?'#465465':acid;
   const start=146+j*dy, r=start+(h==null?.08:.18+.76*Math.sqrt(Math.min(1,h/mx)))*dy;
   shape+=path('M'+pt(start,t)+'L'+pt(r,t),cl,h==null?1.35:2.2);
   if(!j&&d.getDate()===1){const [x,z]=pt(307,t+.24).split(' ').map(Number);shape+=txt(x,z+6,17,months[d.getMonth()].toUpperCase(),'#e8eada',700,'middle',1)}
  }
 });
 shape+=label(358,454,129,N,cream,700,'middle',247)+txt(360,505,25,N===1?'ACTIVE DAY':'ACTIVE DAYS',acid,700,'middle',2);
 shape+=label(360,801,39,[sum(a,'km')>0?dis(sum(a,'km')):null,sum(a,'h')?duration(sum(a,'h')):null].filter(Boolean).join('   /   ')||a.length+' sessions',cream,700,'middle')+label(360,851,23,aggregate?'Training time by calendar date, all years combined':layers.length>1?'Inside out   /   '+layers.join('   ·   '):'Each green line is a day. Longer means more time.',cream,400,'middle');
 return poster(ink,cream,'IN MOTION',multi?'ALL YEARS':y,shape)
}
function routesFor(rows){
 const tracks=rows.filter(r=>r.segments?.length);
 if(!tracks.length)return [];
 const groups=bucket(tracks,r=>Math.round(r.segments[0][0][1]/den));
 const latitude=bestOf(groups,x=>x[1].length)[0],kx=111.195*Math.cos(latitude*rad)/den,ky=111.195/den;
 return tracks.map(r=>({date:key(r.d),r,segments:r.segments.map(seg=>seg.map(([x,y])=>[x*kx,y*ky]))}))
}
function trackArt(list,cx,cy,scale,fg,ac,grid=true){
 let html='<defs><clipPath id="scope"><rect x="0" y="280" width="720" height="459"/></clipPath></defs><g clip-path="url(#scope)">';
 if(grid)for(let i=-4.5;i<5;i++){let p=360+i*scale,q=510+i*scale;html+=path('M'+p+' 280V739M0 '+q+'H720',fg,1,.19)}
 for(let [i,tr] of list.entries()){
  let d='';for(let seg of tr.segments){
   let pen=false;for(let [x,z] of seg){
    const u=(x-cx)*scale,v=(z-cy)*scale;
    if(Math.abs(u)>440||Math.abs(v)>310){pen=false;continue}
    d+=(pen?'L':'M')+point(360+u,510-v);pen=true
   }
  }
  if(d)html+=path(d,i%4===0?ac:fg,2.6,.68)
 }
 if(grid)html+='<rect x="'+(360-scale/2)+'" y="'+(510-scale/2)+'" width="'+scale+'" height="'+scale+'" stroke="'+ac+'" stroke-width="4" fill="'+ac+'" fill-opacity=".09"/>';
 return html+'</g>'
}
function tiny(r,x,y,size,c,w){return poly((r.shape||[]).map(([a,b])=>[x+a*size/100,y+b*size/100]),c,w)}
