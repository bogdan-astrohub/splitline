const timeS=t=>{let s=Math.round(t);return (s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60)};
const monthDate=d=>months[d.getMonth()]+' '+d.getFullYear();
function travel(a,stamp){
 const withPlace=a.filter(r=>r.country&&r.place);
 const places=bucket(withPlace,r=>r.country+'|'+r.place).map(e=>e[1]);
 if(places.length<2)return null;
 const countries=bucket(withPlace,r=>r.country),base=bestOf(places,p=>p.length);
 const rank=p=>(new Set(p.map(indexDay)).size===p.length&&p.length>=3?60:0)+10*new Set(p.map(x=>x.type)).size+20*Math.min(6,new Set(p.map(indexDay)).size)+Math.min(9,p.length)+(p===base&&places.length>3?-1000:0);
 let sorted=places.slice().sort((x,y)=>rank(y)-rank(x)),pick=[],seen=new Set();
 for(const p of sorted)if(!seen.has(p[0].country)&&pick.length<3){seen.add(p[0].country);pick.push(p)}
 for(const p of sorted)if(!pick.includes(p)&&pick.length<3)pick.push(p);
 pick.sort((x,y)=>x[0].d-y[0].d);
 let bg='#ff6c38',fg='#111720',col=['#f0d7ff','#bdeff0','#e3f9aa'];
 let art=label(43,177,73,places.length+' places across',fg)+label(43,251,73,countries.length+(countries.length===1?' country.':' countries.'),fg);
 const body=(d,c)=>'<path d="'+d+'" fill="'+c+'" stroke="'+fg+'" stroke-width="3" stroke-linejoin="round"/>';
 pick.forEach((v,i)=>{
  let r=v[0],x=44+(i%2)*325,y=290+183*i,flip=i===1,scale=pick.length===2?1.22:1;
  let outline='M0 46L46 0H612Q628 0 628 16V138Q628 154 612 154H46L0 110Z';
  let shape=(d,c)=>'<g transform="translate('+d+' '+d+')">'+body(outline,c)+'</g>';
  let tag=shape(6,fg)+shape(0,col[i])+dotAt(44,79,16,fg)+dotAt(44,79,13,cream)+dotAt(44,79,9,bg);
  let name=r.place,cc=countryNames[r.country]||r.country;
  tag+=label(80,99,69,r.country,fg,700,'start',150)+lineAt(250,14,250,144,fg,1.8);
  tag+=label(273,44,19,cc.toUpperCase(),fg,700,'start',314)+label(273,92,39,name,fg,700,'start',322);
  tag+=label(273,132,19,monthDate(r.d).toUpperCase(),fg,700,'start',132);
  for(let k=0;k<34;k++){let wide=1+((k*7+i*2)%4);tag+=lineAt(448+4.4*k,115,448+4.4*k,136,fg,wide*.8)}
  art+='<g transform="translate(43 '+(pick.length===2?335+214*i:y)+') rotate('+(i===0?-1.35:i===1?1:-1)+' 314 79)">'+tag+'</g>'
 });
 art+=label(44,868,21,'Selected GPS starts   /   '+withPlace.length+' activities matched to areas',fg,500);
 return poster(bg,fg,'DESTINATIONS',stamp,art)
}
function plusCards(a,stamp,add,push){
 const feat='Stories',extra='Watch',sport='Sports',hikes=a.filter(r=>r.type==='Hiking'&&r.alt?.length&&r.up!=null);
 let dest=travel(a,stamp);if(dest)push('Places','Destinations',dest);
 const byDay=bucket(hikes,indexDay),blocks=[];
 for(const d of byDay){
  if(!blocks.length||blocks.at(-1).at(-1)[0]+1!==d[0])blocks.push([]);
  blocks.at(-1).push(d)
 }
 if(blocks.length){
  const block=bestOf(blocks,b=>b.length*1e6+sum(b.flatMap(x=>x[1]),'up')),b=block.flatMap(x=>x[1]),up=sum(b,'up'),total=sum(a,'up'),hi=bestOf(b,r=>r.high||0),name=b.every(r=>r.place===b[0].place)&&b[0].place?b[0].place:'On the trail';
  if(block.length>=2){
   let al=b.flatMap(r=>r.alt),mn=Math.min(...al),mx=Math.max(...al),topY=v=>685-335*(v-mn)/Math.max(mx-mn,1);
   add(feat,'High country',7,name,block.length+' days on foot.',(f,c)=>{
    let art='',start=48;
    for(let i=0;i<5;i++){let y=685-84*i;art+=lineAt(47,y,672,y,f,1,.24)}
    for(let [k,d] of block){
     let vals=d.flatMap(r=>r.alt),w=624/block.length,pts=vals.map((z,j)=>[start+(w-6)*j/(vals.length-1),topY(z)]);
     art+='<path d="M'+point(start,685)+'L'+pts.map(t=>point(...t)).join('L')+'L'+point(start+w-6,685)+'Z" fill="'+(d.includes(hi)?c:f)+'" fill-opacity="'+(d.includes(hi)?1:.86)+'"/>';
     if(block.length<11)art+=label(start+w/2,725,21,dayLabel(k).split(' ').slice(0,2).join(' '),f,500,'middle',w-5);
     start+=w
    }return art
   },dis(sum(b,'km'))+'   /   '+fmt(up)+' m up',hms(sum(b,'h'))+' of hiking. '+pct(up,total)+' of recorded ascent in this selection.')
  }
  const high=hikes.filter(r=>r.high>0);
  if(high.length>=2){
   const b=high.slice().sort((a,b)=>b.high-a.high).slice(0,5),r=b[0],mx=Math.max(...b.flatMap(v=>v.alt)),mn=Math.min(...b.flatMap(v=>v.alt));
   add(extra,'High point',4,fmt(r.high)+' m','on the watch.',(f,c)=>{
    let art='';
    b.forEach((g,j)=>{
     let y=425+j*71,pts=g.alt.map((z,i)=>[48+i*620/(g.alt.length-1),y-109*(z-mn)/Math.max(mx-mn,1)]);
     art+='<path d="M48 '+y+'L'+pts.map(t=>point(...t)).join('L')+'L668 '+y+'Z" fill="#e0cdfd"/>'+poly(pts,j?f:c,j?2.8:5)
    });return art
   },(r.place||'Hiking')+'   /   '+date(r.d),'Peak recorded altitude. Profiles of the '+b.length+' highest hikes.')
  }
 }
 const climbs=a.filter(r=>r.efforts?.length),bo=climbs.filter(r=>r.profile==='Bouldering'),rope=climbs.filter(r=>r.profile==='Climb');
 const known=r=>r.efforts.filter(e=>[2,3].includes(e[0])),flat=b=>b.flatMap(known),complete=b=>b.filter(e=>e[0]===3).length;
 if(flat(bo).length){
  const ef=flat(bo),done=complete(ef),mx=Math.max(...bo.map(r=>known(r).length));
  add(feat,'Bouldering',4,done+' of '+ef.length,'marked complete.',(f,c)=>{
   let wid=615/bo.length,ht=350/mx,art='';
   bo.forEach((r,j)=>{
    let list=known(r).sort((a,b)=>b[0]-a[0]),x=52+(j+.5)*wid;
    list.forEach((e,i)=>art+=dotAt(x,673-i*ht,Math.min(wid*.38,ht*.415,11),e[0]===3?c:f,e[0]===3?1:.24))
   });return art+txt(48,725,20,date(bo[0].d),f)+txt(672,725,20,date(bo.at(-1).d),f,700,'end')
  },bo.length+' sessions   /   '+pct(done,ef.length)+' completed','One dot per recorded effort. Purple marks a completion.')
 }
 if(flat(rope).length){
  let ef=flat(rope),done=complete(ef),clean=ef.filter(e=>e[1]===1&&e[0]===3).length;
  add(extra,'Climb log',6,done+' completions,',clean?clean+' clean sends.':ef.length+' route efforts.',(f,c)=>{
   let list=ef.slice(-96),cols=Math.ceil(Math.sqrt(list.length*1.6)),dx=619/cols,dy=387/Math.ceil(list.length/cols);
   return list.map((e,i)=>{let x=51+(i%cols+.5)*dx,y=320+(Math.floor(i/cols)+.5)*dy,z=Math.min(dx,dy)*.34;return e[1]===1?dotAt(x,y,z,f):e[0]===3?circle(x,y,z,c,4):dotAt(x,y,z*.45,c,.48)}).join('')
  },ef.length+' efforts in Climb mode',clean?'Filled circles show sends. Rings show other completions.':'Rings show completions. Small dots show attempts.')
 }
 if(flat(bo).length&&flat(rope).length){
  let b=[flat(bo),flat(rope)],med=b.map(v=>mid(v.map(e=>e[2]))),mx=Math.max(...med);
  add(feat,'Wall time',0,'How long was','one effort?',(f,c)=>{
   let art='';b.forEach((v,j)=>{let y=368+200*j;
    art+=txt(46,y,32,j?'Climb':'Bouldering',f)+txt(672,y,34,timeS(med[j]),c,700,'end')+lineAt(66,y+58,654,y+58,f,38,.16)+lineAt(66,y+58,66+588*med[j]/mx,y+58,c,38)+txt(46,y+126,22,v.length+' recorded efforts',f,400)});return art
  },fmt(mx/Math.max(1,Math.min(...med)),1)+'× the duration in '+(med[1]>med[0]?'Climb mode':'Bouldering'),'Median active split, in minutes and seconds. Rests excluded.')
 }
 if(climbs.length>=3){
  let shown=climbs.slice(-40),eff=r=>r.efforts.reduce((v,e)=>v+e[2],0),on=climbs.reduce((v,r)=>v+eff(r),0),rest=sum(climbs,'breaks');
  if(rest>0)add(extra,'Between efforts',1,pct(on,on+rest)+' of split time','spent climbing.',(f,c)=>{
   let dx=620/shown.length;
   return shown.map((r,j)=>{let x=51+(j+.5)*dx,d=eff(r),h=352*d/Math.max(1,d+r.breaks);return lineAt(x,333,x,685,f,dx*.55,.2)+lineAt(x,685,x,685-h,c,dx*.55)}).join('')+txt(48,735,22,'Active',c)+txt(671,735,22,'Rest',f,700,'end')
  },hms(on/3600)+' active   /   '+hms(rest/3600)+' rest','Both climbing modes. The watch labels time between efforts as rest.')
 }
 const runs=a.filter(r=>r.type==='Running'&&r.km&&r.h);
 if(runs.length>2){
  let by=bucket(runs,r=>key(r.d).slice(0,7)),often=bestOf(by,e=>e[1].length),far=bestOf(by,e=>sum(e[1],'km'));
  if(often!==far&&often[1].length>far[1].length){
   const pair=[far[1],often[1]].sort((a,b)=>a[0].d-b[0].d),ym=b=>monthDate(b[0].d);
   add(feat,'Two rhythms',3,'More runs,','fewer kilometres.',(f,c)=>{
    let mx=Math.max(...pair.flat().map(r=>r.km));
    return pair.map((b,j)=>{
     let y=348+212*j,w=610/Math.max(...pair.map(p=>p.length));
     return txt(47,y,29,ym(b),f)+label(674,y,26,b.length+' runs   /   '+dis(sum(b,'km')),f,700,'end',371)+lineAt(47,y+143,674,y+143,f,1,.45)+b.map((r,i)=>lineAt(51+(i+.5)*w,y+132,51+(i+.5)*w,y+132-93*r.km/mx,b===far[1]?f:c,Math.min(18,w*.6))).join('')
    }).join('')
   },months[far[1][0].d.getMonth()]+' led on distance.',months[often[1][0].d.getMonth()]+' had the most runs. Each bar is one outing.')
  }
  const dates=bucket(runs,indexDay),groups=[];
  for(const d of dates){if(!groups.length||d[0]!==groups.at(-1).at(-1)[0]+1)groups.push([]);groups.at(-1).push(d)}
  let streak=bestOf(groups,b=>b.length);
  if(streak.length>=4){
   let series=streak.map(([k,b])=>sum(b,'km')),tot=sum(streak.flatMap(x=>x[1]),'km');
   add(feat,'Run streak',2,streak.length+' days,','a run every day.',(f,c)=>chart(series,streak.map(([k],i)=>streak.length<14||i%4===0?dayLabel(k).split(' ')[0]:''),f,c,series.indexOf(Math.max(...series)),'dot'),dis(tot)+'   /   '+dis(mid(series))+' median day',dayLabel(streak[0][0])+' – '+dayLabel(streak.at(-1)[0])+'   /   Daily distance')
  }
 }
 const efforts=[1,5,10].map(k=>[k,runs.filter(r=>r.bests?.[k])]).filter(v=>v[1].length);
 if(efforts.length){
  
  add(extra,'Rolling efforts',0,'Inside your','Garmin runs.',(f,c)=>{
   return efforts.map(([k,v],i)=>{
    let b=bestOf(v,r=>-r.bests[k]),y=365+146*i;
    return txt(45,y,38,k+' km',f)+label(675,y+9,69,timeS(b.bests[k]),c,700,'end',330)+txt(45,y+46,22,date(b.d),f,400)+lineAt(45,y+75,675,y+75,f,1,.35)
   }).join('')
  },'Fastest estimated stretches','Elapsed time, including stops. Outdoor FIT distance samples only.')
 }
 const paired=runs.filter(r=>r.watts&&r.spm&&r.km>=1);
 if(paired.length>=4){
  let sp=paired.map(r=>r.spm),p=paired.map(r=>r.watts),hi=bestOf(paired,r=>r.watts);
  add(extra,'Cadence',6,fmt(mid(sp))+' steps/min','at the median.',(f,c)=>{
   let m=Math.min(...sp),M=Math.max(...sp),lo=Math.min(...p),top=Math.max(...p);
   let plot=txt(46,345,21,top+' W',f)+txt(46,675,21,lo+' W',f)+txt(150,723,21,fmt(m)+' spm',f)+txt(666,723,21,fmt(M)+' spm',f,700,'end');
   for(let j=0;j<=4;j++)plot+=lineAt(150,340+82*j,666,340+82*j,f,1,.23);
   return plot+paired.map(r=>dotAt(150+515*(r.spm-m)/Math.max(1,M-m),668-328*(r.watts-lo)/Math.max(1,top-lo),r===hi?14:8,r===hi?c:f,.81)).join('')
  },fmt(mid(p))+' W median running power',paired.length+' runs of 1 km or more. Each dot is a session average.')
 }
 const power=runs.filter(r=>r.watts&&r.km>=5);
 if(power.length>=3){
  let peak=bestOf(power,r=>r.watts),list=power.slice().sort((a,b)=>b.watts-a.watts).slice(0,5);
  add(extra,'Run power',7,peak.watts+' watts','for '+dis(peak.km)+'.',(f,c)=>ranks(list.map(r=>[date(r.d),r.watts,r.watts+' W']),f,c,peak.watts),'Highest average on a 5 km+ run','Garmin power estimates. Ranking by session average.')
 }
 const sets=a.filter(r=>r.sets>0);
 if(sets.length){
  add(extra,'Strength',5,sum(sets,'sets')+' active sets,',sum(sets,'reps')+' recorded reps.',(f,c)=>ranks(sets.slice(-5).map(r=>[date(r.d),r.reps,r.reps+' reps']),f,c,Math.max(1,...sets.map(r=>r.reps))),sets.length+' Garmin strength sessions','Watch set records only. Counts may include automatic detections.')
 }
 const stamps=a.filter(r=>r.place&&r.country),groups=bucket(stamps,r=>r.country);
 if(groups.length>1){
  const series=groups.sort((s,t)=>t[1].length-s[1].length).slice(0,5);
  add('Places','Crossing borders',5,groups.length+' countries','in the log.',(f,c)=>series.map(([code,v],i)=>{
   let y=355+i*82;
   return label(44,y,30,countryNames[code],f,700,'start',219)+txt(676,y,26,v.length+' starts',f,700,'end')+bucket(v,indexDay).map(([k])=>dotAt(272+258*(k-indexDay(a[0]))/Math.max(1,indexDay(a.at(-1))-indexDay(a[0])),y-9,6,c,.79)).join('')
  }).join(''),stamps.length+' GPS starts with a match','Each dot is an activity day. Countries follow estimated start areas.')
 }
}
