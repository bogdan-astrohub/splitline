// Map only known Garmin export fields. Unknown values remain absent.
function garminDaily(name,rows){
 const out=[];
 if(!Array.isArray(rows))return out;
 for(const r of rows){
  const raw=r.calendarDate||r.asOfDateGmt;
  const day=typeof raw==='number'?new Date(raw).toISOString().slice(0,10):String(raw||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;
  const v={date:day,source:'Garmin'};
  const set=(k,n,min=0,max=Infinity)=>{if(typeof n==='number'&&Number.isFinite(n)&&n>min&&n<=max)v[k]=n};
  if(/sleepData/i.test(name)){
   const stages=[r.deepSleepSeconds,r.lightSleepSeconds,r.remSleepSeconds];
   if(stages.every(n=>typeof n==='number'&&n>=0))set('sleep_hours',stages.reduce((a,b)=>a+b,0)/3600,0,24);
   set('sleep_score',r.sleepScores?.overallScore,0,100);
  }else if(/fitnessAgeData|userBioMetrics/i.test(name)){
   set('resting_hr',r.rhr??r.restingHeartRate,25,220);
   set('fitness_age',r.currentBioAge,0,120);
   set('vo2max',r.vo2MaxRunning??r.biometricVo2Max,0,100);
  }else if(/MetricsMaxMetData/i.test(name)){
   if(r.sport==='RUNNING')set('vo2max',r.vo2MaxValue,0,100);
  }else if(/TrainingReadinessDTO/i.test(name)){
   set('readiness',r.score,0,100);
  }else if(/MetricsAcuteTrainingLoad/i.test(name)){
   set('acute_load',r.dailyTrainingLoadAcute);set('chronic_load',r.dailyTrainingLoadChronic);
  }else continue;
  if(Object.keys(v).length>2)out.push(v)
 }
 return out
}
async function readWellnessFiles(files){
 const out=[],issues=[];
 async function read(name,bytes){
  if(/\.zip$/i.test(name)){await unzip(bytes,read,true);return}
  if(!/\.json$/i.test(name))return;
  try{out.push(...garminDaily(name,JSON.parse(utf.decode(bytes))))}
  catch(e){issues.push(name.split('/').pop()+': '+e.message)}
 }
 for(const f of files){try{await read(f.name,new Uint8Array(await f.arrayBuffer()))}catch(e){issues.push(e.message)}}
 return {out,issues}
}
// Huawei point timestamps are milliseconds. Use canonical scalar keys to
// avoid counting the equivalent structured records twice.
function huaweiDailyPoints(rows,acc){
 if(!Array.isArray(rows))return;
 const day=t=>{const d=new Date(t);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
 for(const r of rows)for(const p of r.samplePoints||[]){
  if(!Number.isFinite(p.startTime)||!Number.isFinite(p.endTime))continue;
  const k=p.key;
  if(!['DATA_POINT_NEW_REST_HEARTRATE','STRESS_DATA','PROFESSIONAL_SLEEP_SHALLOW','PROFESSIONAL_SLEEP_DEEP','PROFESSIONAL_SLEEP_DREAM'].includes(k))continue;
  let t=p.startTime,d=day(t);
  if(k.startsWith('PROFESSIONAL_SLEEP')){
   // Assign evening sleep to the following morning in the browser's zone.
   if(new Date(t).getHours()>=18)d=day(t+86400000);
  }
  if(!acc.has(d))acc.set(d,{date:d,source:'Huawei',hr:[],stress:[],sleep:new Map()});
  const v=acc.get(d);
  if(k==='DATA_POINT_NEW_REST_HEARTRATE'){let n=Number(p.value);if(n>=30&&n<=220)v.hr.push(n)}
  else if(k==='STRESS_DATA'){try{let n=JSON.parse(p.value).score;if(typeof n==='number'&&n>=0&&n<=100)v.stress.push(n)}catch{}}
  else if(p.endTime>t&&p.endTime-t<=86400000)v.sleep.set(t,Math.max(v.sleep.get(t)||0,p.endTime-t));
 }
}
function huaweiFinish(acc){
 const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 return [...acc.values()].map(v=>{
  const r={date:v.date,source:v.source};
  if(v.hr.length)r.resting_hr=mean(v.hr);
  if(v.stress.length)r.stress=mean(v.stress);
  const intervals=[...v.sleep].sort((a,b)=>a[0]-b[0]);let end=0,total=0;
  for(const [start,len] of intervals){total+=Math.max(0,start+len-Math.max(start,end));end=Math.max(end,start+len)}
  if(total>0&&total<=86400000)r.sleep_hours=total/3600000;
  return r
 })
}
async function readHuaweiHealth(files){
 const acc=new Map(),issues=[];
 async function read(name,bytes){
  if(/\.zip$/i.test(name)){await unzip(bytes,read,true);return}
  if(!/health detail data.*\.json$/i.test(name))return;
  try{huaweiDailyPoints(JSON.parse(utf.decode(bytes)),acc)}catch(e){issues.push(e.message)}
 }
 for(const f of files){try{await read(f.name,new Uint8Array(await f.arrayBuffer()))}catch(e){issues.push(e.message)}}
 return {out:huaweiFinish(acc),issues}
}
