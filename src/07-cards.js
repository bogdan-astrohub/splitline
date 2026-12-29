function createDeck(rows,year){
 let a=rows.slice().sort((a,b)=>a.d-b.d),n=a.length,all=year==='all',stamp=all?'ALL YEARS':String(year),out=[];
 const push=(group,tag,svg)=>out.push({group,tag,svg}),add=(group,tag,tone,l1,l2,draw,f1,f2)=>{
  let [bg,fg,ac]=tones[tone];
  let art=label(43,182,79,l1,fg)+label(43,264,79,l2,fg)+draw(fg,ac,bg)+label(44,802,38,f1,fg)+label(44,850,24,f2,fg,400);
  push(group,tag,poster(bg,fg,tag.toUpperCase(),stamp,art))
 };
 const daygroups=bucket(a,indexDay),days=daygroups.length,dates=daygroups.map(x=>x[0]),hours=sum(a,'h'),kms=sum(a,'km'),sports=bucket(a,r=>r.type).sort((a,b)=>b[1].length-a[1].length),timed=a.filter(r=>r.h>0),ds=a.filter(r=>r.km>0),gps=routesFor(a);
 const volumes=bucket(a,r=>key(r.d).slice(0,7)),activeMonths=volumes.length;
 const cat='Highlights',hab='Habits',tot='Volume',ath='Sports',geo='Places',chg='Trends';
 push(cat,'In motion',wall(a,year));
 if(activeMonths>1){
  if(!all)push(cat,'Peak month',peakCard(a,Number(year)));
  else {
   const ss=bestOf(volumes,x=>hours?sum(x[1],'h'):x[1].length),m=ss[1][0].d,k=hours?'h':'n',vals=months.map((s,i)=>sum(a.filter(r=>r.d.getMonth()===i),k)),ix=vals.indexOf(Math.max(...vals));
   add(cat,'Seasonality',1,new Date(2020,ix,1).toLocaleDateString('en-GB',{month:'long'})+' led','across years.',(f,c)=>chart(vals,months.map(t=>t[0]),f,c,ix),hours?duration(vals[ix]):vals[ix]+' sessions','Busiest single month  /  '+months[m.getMonth()]+' '+m.getFullYear())
  }
 }
 if(gps.length>=2){
  const {best,centre}=hotspot(gps);
  add(cat,'Places',2,best+(best===1?' day in':' days in'),'one square km.',(f,c)=>trackArt(gps,...centre,104,f,c),'Your most visited patch',new Set(gps.map(t=>t.date)).size+' days mapped  /  Approximate grid, trimmed tracks')
 }
 plusCards(a,stamp,add,push);
 if(n>=3){
  let dow=weekNames.map((s,j)=>a.filter(r=>(r.d.getDay()+6)%7===j).length),hi=dow.indexOf(Math.max(...dow)),w=dow[5]+dow[6];
  add(hab,'Weekdays',3,weekNames[hi]+'s','came first.',(f,c)=>chart(dow,weekNames.map(t=>t.slice(0,3)),f,c,hi,'dot'),dow[hi]+' of '+n+' sessions',pct(w,n)+' of all sessions started at the weekend.')
  const logged=a.filter(r=>r.hasClock);
  if(logged.length>=3){
   const times=Array.from({length:24},(_,i)=>logged.filter(r=>r.d.getHours()===i).length),mx=Math.max(...times),hh=times.indexOf(mx);
   add(hab,'Start times',0,'Most starts at',pad(hh)+':00–'+pad(hh+1)+':00',(f,c)=>{
    let v='';times.forEach((count,i)=>{const t=i*2*pi/24,x=d=>point(360+d*Math.sin(t),500-d*Math.cos(t));v+=path('M'+x(90)+'L'+x(100+count/mx*93),i===hh?c:f,12,count?1:.22);
    if(!(i%3)){const [a,b]=x(225).split(' ').map(Number);v+=txt(a,b+7,21,pad(i),f,400,'middle')}});return v+txt(360,516,52,mx,c,700,'middle')
   },mx+' starts in one hour','Busiest hour across '+logged.length+' timed starts, in local time.')
  }
  let longest=1,st=1,b=0;for(let i=1;i<days;i++){st=dates[i]===dates[i-1]+1?st+1:1;if(st>longest){longest=st;b=i}}
  if(longest>=2){
   const start=dates[b]-longest+1,show=Math.min(28,longest),ls=show===longest?start:dates[b]-show+1;
   add(hab,'Streak',4,longest+' days','in a row.',(f,c)=>{
    let art='',cols=7,rows=Math.ceil(show/7),sp=88;
    for(let i=0;i<show;i++){
     let x=360+((i%7)-(Math.min(7,show)-1)/2)*sp,y=500+(Math.floor(i/cols)-(rows-1)/2)*94;
     let j=ls+i;art+=dotAt(x,y,36,i===show-1?c:f)+txt(x,y+9,26,new Date(j*864e5).getUTCDate(),'#e0cdfd',700,'middle')
    }return art
   },dayLabel(start)+' – '+dayLabel(dates[b]),a.filter(r=>indexDay(r)>=start&&indexDay(r)<=dates[b]).length+' sessions across the longest streak.'+(show<longest?' Last 28 days shown.':''))
  }
  const doubles=daygroups.filter(g=>g[1].length>1);
  if(doubles.length){
   let max=bestOf(doubles,g=>g[1].length),q=Array.from({length:Math.min(5,max[1].length)},(_,i)=>daygroups.filter(g=>i===4?g[1].length>=5:g[1].length===i+1).length);
   add(hab,'Double days',5,doubles.length+(doubles.length===1?' day':' days'),'with 2+ sessions.',(f,c)=>ranks(q.map((v,i)=>[i===4?'5+ sessions':(i+1)+(i?' sessions':' session'),v,v+(v===1?' day':' days')]),f,c,Math.max(...q)),max[1].length+' sessions in one day',dayLabel(max[0])+'  /  '+max[1].map(r=>r.type).slice(0,3).join(' + '))
  }
  if(days>=7&&logged.length>6){
   let cells=weekNames.map((d,i)=>Array.from({length:8},(_,j)=>logged.filter(r=>(r.d.getDay()+6)%7===i&&Math.floor(r.d.getHours()/3)===j).length)),mx=Math.max(...cells.flat()),ix=cells.flat().indexOf(mx),t=ix%8*3;
   add(hab,'Weekly rhythm',7,weekNames[Math.floor(ix/8)],pad(t)+':00–'+pad(t+3)+':00',(f,c)=>{
    let art='';cells.forEach((row,i)=>{let y=337+i*56;art+=txt(46,y+8,22,weekNames[i].slice(0,3),f);row.forEach((v,j)=>{let x=160+68*j;art+=dotAt(x,y,v?5+20*Math.sqrt(v/mx):2.5,v===mx?c:f,v?1:.25);if(i===6)art+=txt(x,729,19,pad(j*3),f,400,'middle')})});return art
   },mx+' starts in this time slot','Each dot counts starts in a three-hour window.')
  }
 }
 if(timed.length>=2){
  const dayTimes=new Map(daygroups.map(([k,a])=>[k,sum(a,'h')]));
  if(days>=7){
   let rolling=dates.map(q=>Array.from({length:7},(_,i)=>dayTimes.get(q-6+i)||0)),max=bestOf(rolling,x=>x.reduce((s,v)=>s+v,0)),end=dates[rolling.indexOf(max)],total=max.reduce((s,v)=>s+v,0);
   add(tot,'Seven days',6,hms(total),'in one week.',(f,c)=>chart(max,max.map((_,i)=>new Date((end-6+i)*864e5).toLocaleString('en-GB',{weekday:'short',timeZone:'UTC'})),f,c,max.indexOf(Math.max(...max))),dayLabel(end-6)+' – '+dayLabel(end),'Most time logged across seven consecutive dates.')
  }
  const h=timed.map(r=>r.h).sort((a,b)=>a-b),med=mid(h),buckets=[0,.5,1,1.5,2,3,Infinity],bins=buckets.slice(1).map((v,i)=>h.filter(r=>r>=buckets[i]&&r<v).length);
  add(tot,'Duration',1,hms(med),'median session.',(f,c)=>chart(bins,['<30','30–59','60–89','90–119','120–179','180+'],f,c,bins.indexOf(Math.max(...bins))),'Median session length','Minutes per session  /  '+h.filter(v=>v>=2).length+' lasted two hours or more.')
  let long=bestOf(timed,r=>r.h),top=timed.slice().sort((a,b)=>b.h-a.h).slice(0,5);
  add(tot,'Long sessions',2,hms(long.h),shorten(long.type),(f,c)=>ranks(top.map(r=>[date(r.d)+' · '+shorten(r.type,19),r.h,hms(r.h)]),f,c,long.h),'Longest recorded session','Session duration may include breaks.')
  if(days>=6){
   let total=0,cumu=daygroups.map(([i,g])=>[i,total+=sum(g,'h')]),half=cumu.find(x=>x[1]>=hours/2)[0],span=dates.at(-1)-dates[0];
   add(tot,'Halfway',3,'Half the time','by '+dayLabel(half).slice(0,-5)+'.',(f,c)=>{
    let x=d=>52+610*(d-dates[0])/span,y=v=>690-350*v/hours,art='';
    for(let i=0;i<=4;i++)art+=lineAt(52,y(hours*i/4),662,y(hours*i/4),f,1,.23);
    return art+poly(cumu.map(([d,v])=>[x(d),y(v)]),f,5)+lineAt(x(half),340,x(half),690,c,2)+dotAt(x(half),y(cumu.find(t=>t[0]===half)[1]),12,c)+txt(52,730,20,dayLabel(dates[0]),f)+txt(662,730,20,dayLabel(dates.at(-1)),f,700,'end')
   },hms(hours/2)+' logged by '+dayLabel(half),'Cumulative time between the first and last records.')
  }
 }
 if(sports.length>=2){
  const most=sports[0],bytime=sports.slice().sort((a,b)=>sum(b[1],'h')-sum(a[1],'h')),win=bytime[0];
  add(ath,'Sport mix',5,sports.length+' sports,',n+' sessions.',(f,c)=>ranks(sports.slice(0,6).map(([s,g])=>[shorten(s),g.length,g.length+'  /  '+pct(g.length,n)]),f,c,most[1].length),shorten(most[0])+' was most frequent.',(sports.length>6?'Top six shown  /  ':'')+most[1].length+' entries out of '+n+'.')
  if(hours>0)add(ath,'Time share',0,shorten(win[0]),'took '+pct(sum(win[1],'h'),hours)+'.',(f,c)=>{
   let off=0,art='';bytime.forEach(([s,g],i)=>{let v=sum(g,'h')/hours;if(v>.002)art+=arc(360,506,178,off,off+v-.001,i===0?c:['#7686fc','#ffad86','#c9aff0','#84cdbb'][i%4],52);off+=v});return art+label(360,525,59,hms(sum(win[1],'h')),f,700,'middle',272)
  },win[1].length+' sessions  /  '+new Set(win[1].map(indexDay)).size+' days','Share of all recorded session time.')
 }
 if(kms>0){
  let dist=sports.map(([s,g])=>[s,sum(g,'km')]).filter(t=>t[1]>0).sort((a,b)=>b[1]-a[1]);
  if(dist.length>1)add(ath,'Kilometres',4,'Most distance',shorten(dist[0][0]),(f,c)=>ranks(dist.slice(0,6).map(([s,k])=>[shorten(s),k,dis(k)]),f,c,dist[0][1]),pct(dist[0][1],kms)+' of the distance',dis(kms)+' across '+dist.length+' sports with distance.')
 }
 const typeRows=t=>a.filter(r=>r.type===t),cl=typeRows('Rock climbing').filter(r=>r.h),runs=typeRows('Running').filter(r=>r.km),bikes=typeRows('Cycling').filter(r=>r.km);
 if(cl.length>=2){
  const group=bucket(cl,r=>key(r.d).slice(0,7)),top=bestOf(group,entry=>sum(entry[1],'h'));
  let shown=group.slice(-12);if(!shown.includes(top))shown=[top,...shown.slice(-11)];
  add(ath,'Rock climbing',7,cl.length+' sessions','on the wall.',(f,c)=>{
   let art='',mx=Math.max(...cl.map(r=>r.h)),step=390/Math.max(4,shown.length);
   shown.forEach(([ym,rr],j)=>{
    let y=326+step*(j+1),col=ym===top[0]?c:f;
    art+=txt(44,y,18,months[+ym.slice(5)-1]+' '+ym.slice(2,4),col)+label(676,y,19,hms(sum(rr,'h')),col,700,'end',115);
    let heights=Array(33).fill(0);for(let r of rr)heights[r.d.getDate()]+=r.h;
    let d='M130 '+y;
    for(let k=1;k<=32;k++){let x=130+13*k,scale=(step-5)/Math.max(mx,...heights);d+='C'+point(x-6,y-heights[k-1]*scale)+' '+point(x-6,y-heights[k]*scale)+' '+point(x,y-heights[k]*scale)}
    art+=path(d,col,2.5)
   });return art
  },hms(sum(cl,'h'))+' of climbing time','Daily peaks  /  '+shown.length+' active months shown, busiest in orange.')
 }
 if(runs.length>=3){
  const long=runs.filter(r=>r.km>=10),tiles=runs.filter(r=>r.shape?.length).slice(-32);
  if(tiles.length>=3)add(ath,'Running',1,runs.length+' runs,',dis(sum(runs,'km'))+'.',(f,c)=>{
   let cols=Math.ceil(Math.sqrt(tiles.length*1.35)),nr=Math.ceil(tiles.length/cols),sx=625/cols,sy=418/nr,w=Math.min(sx*.8,sy*.65);
   return tiles.map((r,j)=>{let x=48+(j%cols+.5)*sx,y=304+(Math.floor(j/cols)+.5)*sy-12,cl=r.km>=10?c:f;return tiny(r,x,y,w,cl,2.3)+txt(x,y+w*.5+22,17,fmt(r.km,2),cl,700,'middle')}).join('')
  },long.length+' of '+runs.length+' reached 10 km.','Latest '+tiles.length+' GPS sketches  /  Distances in km, scaled separately.')
  const paced=runs.filter(r=>r.h&&r.km>=1);
  if(paced.length>=3){
   let m=mid(paced.map(r=>r.h*3600/r.km)),pace=s=>Math.floor(Math.round(s)/60)+':'+pad(Math.round(s)%60);
   add(ath,'Run pace',2,pace(m)+' / km','median pace.',(f,c)=>{
    let px=bestOf(paced,r=>r.km).km,py=bestOf(paced,r=>r.h/r.km).h;let vmax=Math.max(...paced.map(r=>r.h*3600/r.km)),vmin=Math.min(...paced.map(r=>r.h*3600/r.km)),y=t=>360+300*(t-vmin)/Math.max(1,vmax-vmin);
    return lineAt(140,675,654,675,f,2,.5)+lineAt(140,y(m),664,y(m),c,2)+txt(45,360,22,pace(vmin),f)+txt(45,667,22,pace(vmax),f)+txt(140,713,20,'0 km',f)+txt(660,713,20,dis(px),f,700,'end')+paced.map(r=>dotAt(140+510*r.km/px,y(r.h*3600/r.km),8,c,.82)).join('')
   },paced.length+' runs of at least 1 km','Recorded time per km  /  Faster runs sit higher.')
  }
 }
 if(bikes.length>=2){
  const max=bestOf(bikes,r=>r.km),series=bikes.map(r=>r.km).sort((a,b)=>a-b);
  add(ath,'Cycling',6,dis(sum(bikes,'km')),'on two wheels.',(f,c)=>chart(series.slice(-60),[],f,c,Math.min(59,series.length-1),'dot'),dis(mid(series))+' median ride',(series.length>60?'60 longest of ':'')+series.length+' rides  /  '+series.filter(k=>k>=10).length+' reached 10 km.')
 }
 const tens=runs.filter(r=>r.km>=10&&r.km<10.25&&r.h>0);
 if(tens.length>=2){
  const quickest=bestOf(tens,r=>-r.h/r.km),records=tens.slice(-24),pace=x=>{let t=Math.round(3600*x.h/x.km);return Math.floor(t/60)+':'+pad(t%60)};
  const min=Math.min(...records.map(r=>r.h/r.km)),max=Math.max(...records.map(r=>r.h/r.km));
  add(ath,'10 km runs',0,tens.length+' runs','around 10 km.',(f,c)=>{
   let pts=records.map((r,j)=>[64+586*j/Math.max(1,records.length-1),420+(r.h/r.km-min)/Math.max(.0000001,max-min)*220]);
   return lineAt(64,417,650,417,f,1,.22)+lineAt(64,640,650,640,f,1,.22)+poly(pts,f,3)+pts.map(([x,y],j)=>dotAt(x,y,11,c)+(records.length<=7?txt(x,y-32,24,pace(records[j]),f,700,'middle'):'')).join('')+txt(45,715,21,date(records[0].d),f)+txt(676,715,21,date(records.at(-1).d),f,700,'end')
  },pace(quickest)+' / km on '+date(quickest.d),'Fastest average pace for 10.00–10.24 km sessions. Latest '+records.length+' shown.')
 }
 const heart=a.filter(r=>r.hr>0&&r.hr<250);
 if(heart.length>=4){
  const g=bucket(heart,r=>r.type).filter(e=>e[1].length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,5);
  if(g.length)add(ath,'Heart rate',4,Math.round(mid(heart.map(r=>r.hr)))+' bpm','at the median.',(f,c)=>{
   let chart='',mn=Math.min(...heart.map(r=>r.hr)),mx=Math.max(...heart.map(r=>r.hr)),x=h=>75+565*(h-mn)/Math.max(mx-mn,1);
   g.forEach(([n,v],i)=>{let y=366+i*81;chart+=txt(45,y-12,21,shorten(n)+'   /   '+v.length,f)+lineAt(75,y+15,640,y+15,f,1,.32)+v.map(r=>dotAt(x(r.hr),y+15,6,f,.36)).join('')+dotAt(x(mid(v.map(r=>r.hr))),y+15,10,c)});
   return chart+txt(44,742,18,fmt(mn)+' bpm',f)+txt(676,742,18,fmt(mx)+' bpm',f,700,'end')
  },heart.length+' session averages','Large dots mark the median in each sport shown.')
 }
 if(ds.length){
  const far=bestOf(ds,r=>r.km);
  add(geo,'Furthest',5,dis(far.km),shorten(far.type),(f,c)=>far.shape?.length?tiny(far,360,511,394,f,3.8):ranks(ds.slice().sort((r,s)=>s.km-r.km).slice(0,5).map(r=>[date(r.d),r.km,dis(r.km)]),f,c,far.km),date(far.d)+(far.h?'  /  '+hms(far.h):''),'Longest recorded distance in a single session.')
 }
 if(gps.length>=2){
  const starts=gps.map(t=>t.segments[0][0]),latitudes=starts.map(p=>p[1]),longitudes=starts.map(p=>p[0]),dx=Math.max(...longitudes)-Math.min(...longitudes),dy=Math.max(...latitudes)-Math.min(...latitudes);
  if(starts.length>=4&&Math.max(dx,dy)>1){
   const ratio=Math.min(570/Math.max(.1,dx),380/Math.max(.1,dy)),x0=(Math.max(...longitudes)+Math.min(...longitudes))/2,y0=(Math.max(...latitudes)+Math.min(...latitudes))/2;
   add(geo,'Range',4,fmt(Math.max(dx,dy),1)+' km',dx>=dy?'east to west.':'north to south.',(f,c)=>{
    let art='';for(let j=0;j<7;j++)art+=lineAt(60+100*j,316,60+100*j,716,f,1,.19);
    for(let i=0;i<5;i++)art+=lineAt(60,316+100*i,660,316+100*i,f,1,.19);
    const dur=starts.map(([x,y])=>[360+(x-x0)*ratio,516-(y-y0)*ratio]);
    return art+dur.map(([x,y])=>dotAt(x,y,6,f,.53)).join('')+[Math.max(...(dx>=dy?longitudes:latitudes)),Math.min(...(dx>=dy?longitudes:latitudes))].map(v=>circle(...dur[(dx>=dy?longitudes:latitudes).indexOf(v)],13,c,4)).join('')
   },fmt(dx,1)+' km wide  /  '+fmt(dy,1)+' km tall','Approx. spread of first visible points on '+starts.length+' trimmed tracks.')
  }
  const areas=bucket(a.filter(r=>r.place),r=>r.place).sort((a,b)=>b[1].length-a[1].length);
  if(areas.length){
   const [place,near]=areas[0],tr=gps.filter(t=>t.r.place===place);
   if(tr.length>=2){
    let centre=hotspot(tr).centre;
    add(geo,'Atlas',0,shorten(place),near.length+' starts.',(f,c)=>trackArt(tr,...centre,42,f,c,false),'Near the same starting area',bucket(near,r=>r.type).map(([k,v])=>k+' '+v.length).slice(0,3).join('    /    ')+'  ·  Cropped view')
   }
  }
  let cells=new Set(),newDays=new Map(),timeline=[],cum=[];
  for(const t of gps){
   let before=cells.size;for(const seg of t.segments)for(const [x,y] of seg)cells.add(Math.floor(x)+','+Math.floor(y));
   newDays.set(t.date,(newDays.get(t.date)||0)+cells.size-before);cum.push(cells.size)
  }
  let most=bestOf([...newDays],x=>x[1]);
  add(geo,'Exploration',3,fmt(cells.size)+' squares','on the map.',(f,c)=>{
   let chart='';for(let j=0;j<=4;j++)chart+=lineAt(52,690-j*86,662,690-j*86,f,1,.28);
   cum.forEach((v,j)=>timeline.push([52+610*j/(cum.length-1),690-344*v/cells.size]));
   return chart+poly(timeline,f,5)+dotAt(...timeline.at(-1),11,c)+txt(52,726,18,gps[0].date,f)+txt(661,726,18,gps.at(-1).date,f,700,'end')
  },most[1]+' new cells on '+date(new Date(most[0]+'T12:00:00')),'Approx. 1 km grid  /  First visits within this selection.')
 }
 if(days>1&&kms>0){
  const top=bestOf(daygroups,g=>sum(g[1],'km')),list=daygroups.slice().sort((a,b)=>sum(b[1],'km')-sum(a[1],'km')).filter(g=>sum(g[1],'km')>0).slice(0,5);
  if(list.length>1)add(tot,'Big days',7,dis(sum(top[1],'km')),'in a day.',(f,c)=>ranks(list.map(([k,v])=>[dayLabel(k),sum(v,'km'),dis(sum(v,'km'))]),f,c,sum(top[1],'km')),dayLabel(top[0]),top[1].length+' session'+(top[1].length===1?'':'s')+'  /  '+[...new Set(top[1].map(r=>r.type))].join(' + '))
 }
 const up=a.filter(r=>r.up>0);
 if(up.length)add(tot,'Ascent',2,fmt(sum(up,'up'))+' m','climbed.',(f,c)=>chart(up.slice(-36).map(r=>r.up),[],f,c,up.slice(-36).indexOf(bestOf(up,r=>r.up)),'line'),fmt(bestOf(up,r=>r.up).up)+' m in a single session','Positive ascent from '+up.length+' entries  /  Last '+Math.min(up.length,36)+' shown.')
 if(sports.length>=2&&hours&&days>=8){
  const split=dates[Math.floor(days/2)],first=a.filter(r=>indexDay(r)<split),second=a.filter(r=>indexDay(r)>=split),share=(r,t)=>sum(r.filter(g=>g.type===t),'h')/sum(r,'h');
  if(sum(first,'h')&&sum(second,'h')){
   const t=bestOf(sports,([k])=>Math.abs(share(first,k)-share(second,k)))[0],p=share(first,t),q=share(second,t);
   add(chg,'Time mix',3,shorten(t),pct(p,1)+' → '+pct(q,1),(f,c)=>{
    let art='';[first,second].forEach((v,i)=>{const y=365+i*193,r=share(v,t);
     art+=txt(46,y,24,date(v[0].d)+' – '+date(v.at(-1).d),f)+txt(675,y,24,pct(r,1),f,700,'end')+lineAt(62,y+57,658,y+57,f,36,.17)+(r?lineAt(62,y+57,62+596*r,y+57,c,36):'')+txt(44,y+123,22,v.length+' sessions on '+(i?days-Math.floor(days/2):Math.floor(days/2))+' active days',f)
    });return art
   },'Biggest change in time share','First and second halves of your active days, across all sports.')
  }
 }
 const years=[...new Set(a.map(r=>r.d.getFullYear()))].sort(),now=years.at(-1),then=now-1,filter=$('sport').value;
 let other=data.filter(r=>r.d.getFullYear()===then&&(!filter||r.type===filter)),latest=a.filter(r=>r.d.getFullYear()===now);
 if(other.length>=3&&latest.length>=3){
  const mo=(list,i)=>list.filter(r=>r.d.getMonth()===i),shared=months.map((m,i)=>[i,mo(other,i),mo(latest,i)]).filter(([i,u,v])=>u.length&&v.length&&sum(u,'h')&&sum(v,'h'));
  if(shared.length){
   const same=shared.filter(([,a,b])=>a.length===b.length);const [idx,u,v]=bestOf(same.length?same:shared,([i,u,v])=>Math.abs(sum(v,'h')-sum(u,'h'))),b=sum(u,'h'),e=sum(v,'h'),q=Math.max(b,e);
   add(chg,'Year on year',1,months[idx]+' '+then+' vs',months[idx]+' '+now+'.',(f,c)=>{
    let pic='';[u,v].forEach((list,k)=>{let y=376+194*k,h=sum(list,'h');pic+=txt(47,y,34,then+k,f)+txt(672,y,31,hms(h),f,700,'end')+lineAt(69,y+61,650,y+61,f,43,.13)+lineAt(69,y+61,69+581*h/q,y+61,k?c:f,43)+txt(46,y+125,22,list.length+' sessions    /    '+dis(sum(list,'km')),f)});return pic
   },pct(Math.abs(e-b),b)+(e>=b?' more':' less')+' time recorded',u.length===v.length?'Same number of sessions. Distance '+(sum(u,'km')>0?(sum(v,'km')>sum(u,'km')?'rose ':'fell ')+pct(Math.abs(sum(v,'km')-sum(u,'km')),sum(u,'km'))+'.':'was only partly recorded.'):'Largest time difference among shared months. May be partial.')
  }
  for(const [t,measure,tag] of [['Running','km','Run trends'],['Rock climbing','h','Climb trends']]){
   const l=other.filter(r=>r.type===t&&r[measure]>0),r=latest.filter(r=>r.type===t&&r[measure]>0);
   if(Math.min(l.length,r.length)<3)continue;
   const v=l.concat(r),m=Math.max(...v.map(x=>x[measure])),form=x=>measure==='h'?hms(x):dis(x),med=g=>mid(g.map(r=>r[measure]));
   add(chg,tag,t==='Running'?2:6,t==='Running'?'Median run':'Median climb',form(med(l))+' → '+form(med(r)),(f,c)=>{
    let svg='';[l,r].forEach((s,j)=>{let y=483+j*215,dx=591/s.length;
     svg+=txt(48,y-145,27,then+j,f)+txt(666,y-145,22,s.length+' sessions',f,400,'end')+lineAt(52,y,670,y,f,1,.6);
     s.forEach((r,k)=>{let x=60+dx*(k+.5);svg+=lineAt(x,y,x,y-116*r[measure]/m,f,Math.min(dx*.6,16),.75)});
     let z=y-116*med(s)/m;svg+=lineAt(52,z,666,z,c,4)
    });return svg
   },then+' vs '+now+' through '+date(latest.at(-1).d).slice(0,-5),'Every line is a session. The crossbar marks the median.')
  }
 }
 const notes=insights(a);
 const essay=fieldNotes(a,stamp);if(essay)push('Stories','Field notes',essay);
 for(let o of out)o.note=notes[o.tag]||'';
 const priority=['In motion','Peak month','Seasonality','Places','Destinations','High country','Bouldering','Two rhythms','Run streak','Wall time','Rolling efforts','Climb log','High point','Field notes'];
 const rank=o=>priority.includes(o.tag)?priority.indexOf(o.tag):100;
 return out.sort((a,b)=>rank(a)-rank(b)).concat(sideDeck(a,stamp))
}
