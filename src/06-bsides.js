function sideArt(kind,palette,info){
 const [bg,fg,ac,alt]=palette,K='#111820',W='#fff9e8';
 const p=(d,c='none',s=K,w=6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const c=(x,y,r,f,s=K,w=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const box=(x,y,w,h,r,f,s=K,t=6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+t+'"/>';
 const g=(v,x=0,y=0,a=0,z=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+z+')">'+v+'</g>';
 const star=(x,y,z=1,f=ac)=>g(p('M0 -34Q3 -3 29 0Q3 3 0 34Q-3 3 -29 0Q-3 -3 0 -34Z',f,f,2),x,y,0,z);
 const msg=(x,y,size,s,f=K,mx=420)=>label(x,y,size,s,f,700,'middle',mx);
 const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const eyes=(x,y,smile=1)=>g(c(-16,-7,4,K,K,3)+c(16,-7,4,K,K,3)+p('M-16 9Q0 '+(9+15*smile)+' 16 9','none',K,4),x,y);
 const motion=p('M-222 -21H-155M-261 8H-185M-212 36H-164','none',fg,6);
 const moon=(x,y,z)=>g(p('M16 -60A62 62 0 1 0 59 30Q-18 25 16 -60Z',ac,ac),x,y,0,z);
 const wave=(x,y,z=1)=>g(p('M-204 0q17 19 34 0t34 0t34 0t34 0t34 0t34 0t34 0t34 0t34 0t34 0t34 0t34 0','none',fg,6),x,y,0,z);
 const shoe=p('M-123 -47Q-126 -82 -104 -66C-54 -21 -20 -84 0 -91L61 -23Q80 -14 119 -11Q168 -8 167 26Q170 49 146 55Q59 75 -108 56Q-143 50 -133 8Z',W)+p('M-133 19Q-54 15 2 35Q115 46 167 17V37Q167 61 74 64Q-35 70 -120 54Q-143 48 -133 19Z',alt)+p('M-126 -21L-61 -1L-85 20L-134 16Z',ac)+p('M-57 -6L-5 -54L-13 -21L28 -37L-21 17L-15 -11Z',ac,K,4)+p('M10 -72L-8 -59M30 -51L9 -38M48 -31L30 -18','none',K,7);
 if(kind==='midnight')return star(-223,-83,.7)+star(-157,87,1.1,alt)+star(221,69,.65)+star(61,-108,.5,alt)+moon(166,-48,1.05)+g(motion+shoe,-26,20,-13,1.02);
 if(kind==='shuttle'){
 let petal=arr(5,i=>g(p('M-7 24Q-33 -67 -22 -117Q0 -146 22 -117Q33 -67 7 24Z',i%2?alt:W,K,4)+p('M0 22V-100','none',K,3),0,61,(i-2)*18));
 return star(-153,-62,.8)+star(147,-26,1.1)+star(183,54,.43,fg)+g(p('M-23 125q0 26 10 54M-55 119l-5 25','none',fg,5)+petal+p('M-45 21Q0 5 45 21V72A45 45 0 1 1 -45 72Z',W)+box(-48,28,96,26,6,ac)+eyes(0,82),0,3,-148,.85)
 }
 if(kind==='miss'){
  let n=info.n,h=Math.ceil(n/2),step=Math.min(46,540/h);
  return arr(n,i=>{let x=(i%h-(h-1)/2)*step,y=i<h?-39:39;
   return i===info.miss?g(c(0,0,44,alt)+eyes(0,-2,-1),x,y,-10,.68):c(x+(i!==info.miss&&Math.abs(i-info.miss)===1&&Math.floor(i/h)===Math.floor(info.miss/h)?6*Math.sign(i-info.miss):0),y,step*.31,ac,K,3)
  })+g(p('M0 -26V6M-12 -5L0 8L12 -5','none',fg,5),((info.miss%h)-(h-1)/2)*step,info.miss<h?-99:99,info.miss<h?0:180)
 }
 if(kind==='swim')return g(c(0,0,105,W)+arr(4,i=>g(p('M-38 -98Q0 -113 38 -98L18 -47Q0 -54 -18 -47Z',ac,K,4),0,0,i*90))+c(0,0,50,bg),0,-11,19)+p('M-175 71H175V127H-175Z',bg,bg,0)+wave(0,68)+wave(9,99,.82)+star(150,-48,1,alt)+star(-136,-82,.6,alt);
 if(kind==='calendar')return star(-183,-51)+star(195,56,.78)+g(box(-128,-104,272,228,16,K)+box(-138,-114,272,228,16,W)+p('M-138 -54V-98Q-138 -114 -122 -114H118Q134 -114 134 -98V-54Z',alt)+msg(0,-71,28,info.month.toUpperCase())+arr(2,i=>box(-95+169*i,-131,18,40,9,ac,K,4))+arr(info.n,i=>g(p('M-7 0L-2 6L8 -6','none',K,5),-108+36*(i%7),-32+30*Math.floor(i/7))),0,4,-7,.97);
 if(kind==='ticket')return g(box(-232,-81,480,184,9,K)+p('M-240 -92H240V-26A26 26 0 0 0 240 26V92H-240V26A26 26 0 0 0 -240 -26Z',W)+p('M130 -90H238V-26A26 26 0 0 0 238 26V90H130Z',alt)+arr(10,i=>p('M109 '+(-84+i*18)+'v7','none',K,3))+msg(-64,-48,19,'ALL-DAY EXCURSION')+msg(-64,17,45,info.area,K,295)+arr(36,i=>box(-197+i*7.7,44,1+(i*7)%6,26,0,K,K,0))+g(msg(0,9,26,'VALID',K),183,0,-90),0,0,-7,.97);
 if(kind==='shoes')return g(shoe,44,-44,-14,.85)+g(shoe,-60,55,12,.8)+star(212,29,1,fg)+star(-206,-38,.8,fg);
 if(kind==='alps')return c(83,-47,64,alt)+p('M-255 92L-144 -54L-101 -6L-16 -118L73 14L124 -47L248 92Z',ac)+p('M-100 -6L-16 -118L41 -34L6 -46L-8 -13L-45 -43L-68 -12Z',W,K,5)+p('M-16 -5L-67 58M116 -2l-42 68M-144 -35L-201 52','none',K,5)+star(-199,-74,.64,W)+star(206,-61,.92,W);
 if(kind==='sandwich'){
 const slice=box(-145,-15,290,50,24,W)+p('M-132 9H122','none',alt,6);
 return g(g(slice,0,67)+p('M-123 34L129 23L112 78L68 62L29 78L-38 59L-93 72Z',ac)+box(-132,-8,264,49,22,alt)+p('M-132 -29H126L82 26L37 -9L-34 25L-93 0Z',W)+p('M-145 -29C-132 -142 134 -142 145 -29Q147 -7 123 -7H-123Q-147 -7 -145 -29Z',W)+arr(6,i=>p('M'+(-87+i*34)+' '+(-46-20*Math.sin(i*.68))+'l7 -5','none',K,4)),0,0,-9)+star(-187,10,.64,fg)+star(183,-66,.8,fg)
 }
 if(kind==='bike')return moon(178,-72,.67)+star(-185,-79,.5,W)+star(95,-92,.38,W)+g(c(-115,46,74,bg,fg,9)+c(115,46,74,bg,fg,9)+p('M115 46L55 -86H102M68 -59L-59 -43L-115 46H-23L68 -59M-22 46L-76 -82H-102H-50','none',ac,10)+c(-22,46,17,W)+p('M-22 46l26 22h15','none',fg,6),0,-2,0,.92);
 if(kind==='lake')return c(125,-48,45,alt)+p('M-216 8L-133 -64L-100 -44L-37 -115L74 8Z',ac)+p('M-169 -4L176 -4L109 64H-101Z',W)+p('M-81 -59L74 49','none',K,9)+p('M51 46L63 28L122 62L106 89Z',alt)+wave(0,71)+wave(14,101,.74);
 if(kind==='rope')return g(p('M-29 -77C35 -159 134 -82 92 -10L33 83C-10 153 -130 92 -96 19Z','none',K,47)+p('M-29 -77C35 -159 134 -82 92 -10L33 83C-10 153 -130 92 -96 19Z','none',ac,36)+g(box(-27,-51,54,102,6,alt)+arr(4,i=>p('M-22 '+(-31+20*i)+'h42','none',K,4)),67,31,32)+star(-131,-65,.85,fg)+star(140,46,.65,fg),0,0,-12);
 if(kind==='sunset')return g(c(0,11,94,alt)+p('M-141 28H141V124H-141Z',bg,bg,0)+wave(0,30)+wave(0,62,.8)+wave(0,94,.6)+p('M-183 -56q23 -16 46 6q12 -23 37 -20M99 -85q14 -15 29 4q8 -20 26 -20','none',fg,5));
 if(kind==='skate')return g(p('M-122 71H151Q184 69 178 38M-72 70V27M96 70V26','none',K,14)+p('M-119 -116H-17Q-24 -40 98 -24Q153 -20 153 29H-116Z',W)+p('M-119 -116H-17V-80H-119Z',ac)+p('M-27 -45L0 -66M-8 -27L25 -49M20 -11L49 -34','none',K,7)+p('M-118 12H146V36H-118Z',alt),0,12,-10)+star(141,-56,.8,fg)+star(-199,12,.6,fg);
 if(kind==='mail')return g(box(-155,-86,324,200,9,K)+box(-164,-96,324,200,9,W)+p('M-163 101L-4 -28L159 101Z',alt)+p('M-164 -96L-4 40L160 -96Z',W)+c(-4,30,31,ac)+msg(-4,42,37,'!'),0,0,-8)+star(-206,-26,.6,fg)+star(204,-69,.97,fg);
 if(kind==='receipt')return g(p('M-106 -125H106V126L80 108L54 126L28 108L0 126L-26 108L-52 126L-80 108L-106 126Z',W)+msg(0,-78,25,'RECEIPT')+p('M-78 -61H78M-78 12H78','none',K,3)+msg(0,-14,31,'2 FOR 1')+arr(20,i=>box(-73+7.5*i,37,2+(i*7)%5,35,0,K,K,0)),0,0,9)+star(-154,66,1,alt)+star(173,-53,.72,alt);
 if(kind==='medal')return g(p('M-120 -118H-25L56 25H-42Z',alt)+p('M120 -118H25L-56 25H42Z',ac)+c(0,40,88,K)+c(0,34,86,W)+c(0,34,68,ac,K,3)+eyes(0,36),0,-4,-7)+star(142,-3,.72,fg)+star(-149,43,.85,fg);
 return g(motion+shoe,0,25,-10)
}
function sideDeck(a,stamp){
 const A='#c7fa73',L='#e0ccff',T='#ffc9a3',B='#293ed1',N='#111925',M='#c7efdf',V='#ff6739',I='#fff5de',G='#19483f';
 const colours=[[N,I,A,L],[T,N,V,I],[L,N,A,V],[B,I,T,A],[A,N,B,I],[M,N,V,L],[V,N,A,I],[G,I,M,T],[I,N,L,V]];
 const out=[],by=bucket(a,indexDay),runs=a.filter(r=>r.type==='Running'),climbs=a.filter(r=>r.type==='Rock climbing'),dof=r=>date(r.d),same=r=>r.every(t=>indexDay(t)===indexDay(r[0])),shortDate=d=>d.toLocaleString('en-GB',{day:'numeric',month:'long'}),monthsBy=bucket(a,r=>key(r.d).slice(0,7)),minutes=r=>r.d.getHours()*60+r.d.getMinutes(),place=r=>r.place?' in '+r.place:'',textTime=r=>pad(r.d.getHours())+':'+pad(r.d.getMinutes()),span=(u,v)=>date(u.d)+' – '+date(v.d),only=t=>a.filter(r=>r.type===t);
 function add(tag,colour,kind,t1,t2,copy,foot,info={}){
  const palette=colours[colour],[bg,fg,ac,alt]=palette;
  const linesFor=(size)=>{
   let lines=[],line='';
   for(const word of copy.split(' ')){let next=(line?line+' ':'')+word;if(ctxMeasure(next,size)>616&&line){lines.push(line);line=word}else line=next}
   if(line)lines.push(line);return lines
  };
  let size=36,lines=linesFor(size);while(lines.length>4&&size>24){size--;lines=linesFor(size)}
  if(lines.length>4)return;
  const titleSize=Math.min(81,624/Math.max(ctxMeasure(t1,1,700),ctxMeasure(t2,1,700)));
  let art=txt(43,182,titleSize,t1,fg,700,'start',-2.6)+txt(43,182+titleSize*.98,titleSize,t2,fg,700,'start',-2.6);
  art+='<g transform="translate(360 424)">'+sideArt(kind,palette,info)+'</g>';
  let space=size*1.22;
  lines.forEach((s,i)=>art+=txt(46,694-(lines.length-1)*space/2+i*space,size,s,fg,400,'start',-.48));
  art+=lineAt(44,814,676,814,fg,1.4,.45)+label(45,859,21,foot.toUpperCase(),fg,700,'start',505)+txt(674,859,20,'B / '+pad(out.length+1),fg,700,'end',1);
  out.push({group:'B-sides',tag,svg:poster(bg,fg,'B-SIDES',stamp,art),note:''})
 }
 const late=runs.filter(r=>r.hasClock&&minutes(r)>=23*60+45&&minutes(r)+(r.elapsed||r.h*3600)/60>1440);
 if(late.length){
  let r=bestOf(late,minutes);
  add('Cinderella',0,'midnight','Cinderella, but','in running shoes.','You started a run at '+textTime(r)+'. Midnight came and went. The pumpkin couldn’t keep up.',dof(r)+place(r))
 }
 const bad=only('Badminton');
 if(bad.length===1&&bad[0].h>0&&bad[0].h<1.6){
  let r=bad[0];add('Badminton era',1,'shuttle','Your badminton','era was brief.','It began on '+shortDate(r.d)+'. It ended '+Math.round(r.h*60)+' minutes later. We’re still waiting for the reunion tour.',dof(r)+'  /  One recorded outing')
 }
 const boulders=climbs.filter(r=>r.profile==='Bouldering'&&r.efforts?.length>=10&&r.efforts.length<=24&&r.efforts.filter(e=>e[0]===2).length===1&&r.efforts.every(e=>[2,3].includes(e[0])));
 if(boulders.length){
  const r=bestOf(boulders,r=>r.efforts.length),n=r.efforts.length,miss=r.efforts.findIndex(e=>e[0]===2),tail=n-1-miss;
  if(miss>0&&tail>=5)add('The odd one out',2,'miss','A word with','number '+(miss===5?'six':miss+1)+'.','You finished the first '+(miss===5?'five':miss)+', missed one, then finished '+tail+' in a row. What exactly was that orange dot’s problem?',dof(r)+'  /  Bouldering',{miss,n});
  else add('The odd one out',2,'miss','That one','little dot.','You completed every bouldering attempt except one. Naturally, that’s the one I’d like to hear about.',dof(r)+'  /  Bouldering',{miss,n})
 }
 const dual=by.map(v=>v[1]).find(b=>b.some(r=>r.type==='Swimming'&&r.d.getHours()<12)&&b.some(r=>r.type==='Cycling'&&r.d.getHours()>=12)&&!b.some(r=>r.type==='Running'));
 if(dual&&new Set(a.map(r=>r.type)).size>2)add('Triathlon',3,'swim','Two thirds of','a good idea.','A swim in the morning. A bike ride in the afternoon. A perfectly sensible place to end a triathlon.',dof(dual[0])+'  /  Swim + bike');
 const full=monthsBy.filter(([ym,b])=>new Set(b.map(indexDay)).size===new Date(b[0].d.getFullYear(),b[0].d.getMonth()+1,0).getDate());
 if(full.length){
  let r=full[0][1][0],m=r.d.toLocaleString('en-GB',{month:'long'}),n=new Date(r.d.getFullYear(),r.d.getMonth()+1,0).getDate();
  let end=indexDay(full[0][1].at(-1)),free=1;while(by.some(([k])=>k===end+free))free++;
  add('Fully booked',4,'calendar',m+' was','fully booked.','I went looking for a blank day in your '+m+' activity log. '+(end+free<indexDay(a.at(-1))?'I eventually found one on '+dayLabel(end+free).slice(0,-5)+'.':'You’d put something on every single square.'),monthDate(r.d)+'  /  Every day accounted for',{month:m,n})
 }
 const towns=by.map(t=>t[1]).find(b=>b.length===3&&b.every(r=>r.place)&&new Set(b.map(r=>r.place)).size===3&&b[0].type==='Walking'&&b[1].type==='Walking'&&b[2].type==='Running');
 if(towns){
  const [u,v,w]=towns;add('Day ticket',5,'ticket','A day out','in three acts.','A walk in '+u.place+'. Another in '+v.place+'. By '+w.place+' you’d broken into a run. Good pacing for a season finale.',dof(u)+'  /  Three starting areas',{area:w.place.toUpperCase()})
 }
 const double=by.map(t=>t[1]).find(b=>b.length===3&&b[0].profile==='Bouldering'&&b.slice(1).every(r=>r.type==='Running'));
 if(double){
  const [u,v,w]=double;
  add('Forgot something',6,'shoes','Did you forget','something?','Bouldering, a run, then back out at '+textTime(w)+' for another run. I hope you found whatever it was.',dof(u)+'  /  Bouldering + two runs')
 }
 const hikeGroups=bucket(only('Hiking').filter(r=>r.place),r=>r.place),multi=hikeGroups.filter(([name,b])=>b.length>=3&&new Set(b.map(indexDay)).size===b.length&&indexDay(b.at(-1))-indexDay(b[0])===b.length-1&&sum(b,'up')>1500);
 if(multi.length){
  const [name,b]=bestOf(multi,t=>sum(t[1],'up')),area=name.endsWith('Mountains')?'the '+name:name;
  add('Postcard',7,'alps','A postcard','from your legs.','“We’ve spent '+(b.length===5?'five':b.length)+' days hiking in '+area+'. The views are lovely. Next year we’d like a vote.”',span(b[0],b.at(-1)))
 }
 const sandwich=by.map(v=>v[1]).find(b=>b.length===4&&b[0].type==='Walking'&&b[1].profile==='Bouldering'&&b[2].type==='Strength'&&b[3].type==='Walking');
 if(sandwich)add('Sandwich',8,'sandwich','The workout','sandwich.','A walk, a bouldering session, a strength workout, another walk. Nicely held together. A little heavy on the filling.',dof(sandwich[0])+'  /  Four layers');
 const owl=by.map(t=>t[1]).find(b=>b.some(r=>r.type==='Cycling'&&r.hasClock&&r.d.getHours()<4)&&b.some(r=>r.type==='Running'&&r.km>=10&&r.d.getHours()>11));
 if(owl){
  let b=owl.find(r=>r.type==='Cycling'&&r.d.getHours()<4);
  add('Night shift',3,'bike','Interesting','office hours.','A bike ride at '+textTime(b)+', then a 10K later that day. I’m still trying to work out whether the ride was early or late.',dof(b)+place(b))
 }
 const lake=places=>{
  for(let [name,v] of places){
   for(let r of v.filter(r=>r.type==='Rowing')){
    let b=v.find(t=>t.type==='Running'&&indexDay(t)===indexDay(r)-1),e=v.find(t=>t.type==='Running'&&indexDay(t)===indexDay(r)+1);
    if(b&&e)return add('Water break',5,'lake','Same place,','different limbs.','You ran in '+name+', went rowing there the next day, then went straight back to running. Your arms covered the middle shift.',span(b,e))
   }
  }
 };lake(bucket(a.filter(r=>r.place),r=>r.place));
 const rope=climbs.filter(r=>r.profile==='Climb'&&r.efforts?.some(e=>e[0]===3&&e[5]>0));
 if(rope.length){
  let count=rope.reduce((s,r)=>s+r.efforts.filter(e=>e[0]===3&&e[5]>0).length,0);
  add('Still counts',1,'rope','Still counts.','Every time.','You took a fall and still got to the top '+(count===1?'once':count+' times')+'. Of all the things your watch kept track of, that’s my favourite.','Garmin  /  Climb mode')
 }
 const sunset=by.map(v=>v[1]).find(b=>b.some(r=>r.type==='Rock climbing'&&r.h>=5)&&b.some(r=>r.type==='Walking'&&r.place&&r.d.getHours()>=20&&r.h>1));
 if(sunset){
  let walk=sunset.find(r=>r.type==='Walking'&&r.place&&r.d.getHours()>=20&&r.h>1),cl= sunset.find(r=>r.type==='Rock climbing'&&r.h>=5);
  add('Evening stroll',6,'sunset','A little stroll','afterwards.','After '+(cl.h>5.75&&cl.h<6?'nearly six':Math.floor(cl.h))+' hours of climbing, you went for an evening walk in '+walk.place+'. Apparently that was your cool-down.',dof(walk)+'  /  '+walk.place)
 }
 const skate=only('Ice skating');
 if(skate.length>=2&&a.length>skate.length&&new Set(skate.map(r=>monthDate(r.d))).size===1){
  let m=skate[0].d.toLocaleString('en-GB',{month:'long'});
  add('Seasonal',2,'skate','“Do you','ice skate?”','“In '+m+', yes.” Then the skates went into hibernation for the rest of the year.',monthDate(skate[0].d)+'  /  Ice skating')
 }
 let roll=runs.filter(r=>r.bests?.[5]&&r.bests?.[10]),best=k=>bestOf(runs.filter(r=>r.bests?.[k]),r=>-r.bests[k]);
 if(roll.length>=2&&best(5)===best(10)){
  let r=best(5);add('Two for one',0,'receipt','You got the','bundle deal.','Your quickest 5K and 10K stretches were hiding inside the same run. I checked the date twice.',dof(r)+'  /  Garmin outdoor estimates')
 }
 const pair=by.map(v=>v[1]).find(b=>b.length===2&&b[0].profile==='Climb'&&b[1].profile==='Bouldering');
 if(pair){
  let gap=Math.round((pair[1].d-pair[0].d)/60000-pair[0].elapsed/60);
  if(gap>0&&gap<=15)add('Intermission',4,'mail','Out of office','for '+gap+' minutes.','You finished a climbing session. By the time the kettle had boiled and the tea had brewed, you were bouldering.',dof(pair[0])+'  /  Climb → Bouldering')
 }
 const perfect=climbs.find(r=>r.profile==='Bouldering'&&r.efforts?.length>=8&&r.efforts.every(e=>e[0]===3));
 if(perfect)add('Perfect day',7,'medal','Absolutely','no notes.','You finished every bouldering attempt you logged that day. All '+(perfect.efforts.length===10?'ten':perfect.efforts.length)+' of them. I was going to make a joke, but honestly, fair play.',dof(perfect)+'  /  Bouldering')
 const dec=runs.filter(r=>r.d.getMonth()===11),advent=bucket(dec,r=>r.d.getFullYear()).find(([y,v])=>v.some(r=>r.d.getDate()===1&&minutes(r)>=23*60+45)&&Array.from({length:15},(_,i)=>v.some(r=>r.d.getDate()===i+1)).every(Boolean));
 if(advent){
  let r=advent[1].find(r=>r.d.getDate()===1&&minutes(r)>=23*60+45);
  add('Advent',8,'calendar','Cutting it','a bit fine.','Your December running streak began at '+textTime(r)+' on the first. Good thing the little doors on this Advent calendar stay open late.',monthDate(r.d)+'  /  Day one',{month:'December',n:advent[1].reduce((n,r)=>r.d.getDate()===n+1?n+1:n,0)})
 }
 return out
}
const typeMeasure=document.createElement('canvas').getContext('2d');
function ctxMeasure(s,size,w=400){typeMeasure.font=w+' 100px Arial, sans-serif';return typeMeasure.measureText(s).width*size/100}

