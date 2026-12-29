const fitsports={0:'Other',1:'Running',2:'Cycling',3:'Transition',4:'Fitness',5:'Swimming',6:'Basketball',7:'Football',8:'Tennis',9:'American football',10:'Training',11:'Walking',12:'Cross-country skiing',13:'Skiing',14:'Snowboarding',15:'Rowing',16:'Mountaineering',17:'Hiking',18:'Multisport',19:'Paddling',20:'Flying',21:'Cycling',22:'Motorcycling',23:'Boating',24:'Driving',25:'Golf',26:'Hang gliding',27:'Horse riding',28:'Hunting',29:'Fishing',30:'Inline skating',31:'Rock climbing',32:'Sailing',33:'Ice skating',34:'Sky diving',35:'Snowshoeing',36:'Snowmobiling',37:'Paddleboarding',38:'Surfing',39:'Wakeboarding',40:'Water skiing',41:'Kayaking',42:'Rafting',43:'Windsurfing',44:'Kitesurfing',45:'Tactical',46:'Jumpmaster',47:'Boxing',48:'Stairs',49:'Baseball',53:'Diving',62:'HIIT'};
function fitFile(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u=k=>dv.getUint8(k);
 if(bytes.length<14||u(0)<12||utf.decode(bytes.slice(8,12))!=='.FIT')throw Error('Invalid FIT header');
 let pos=u(0),limit=pos+dv.getUint32(4,true),defs=[],lastStamp=0,sessions=[],points=[],records=[],splits=[],sets=[],offset=null;
 if(limit>bytes.length)throw Error('Truncated FIT');
 while(pos<limit){
  const b=u(pos++),small=!!(b&128),id=small?(b>>5)&3:b&15;
  if(!small&&(b&64)){
   pos++;const le=u(pos++)===0,kind=dv.getUint16(pos,le);pos+=2;
   let nf=u(pos++),fields=[];
   for(let i=0;i<nf;i++){fields.push([u(pos),u(pos+1),u(pos+2)&31]);pos+=3}
   let skip=0;if(b&32){let count=u(pos++);for(let i=0;i<count;i++){skip+=u(pos+1);pos+=3}}
   defs[id]={fields,kind,le,skip};continue
  }
  if(!defs[id])throw Error('FIT definition missing');
  const {kind,le,fields,skip}=defs[id],f={};
  if(small){let t=(lastStamp&~31)+(b&31);if(t<lastStamp)t+=32;f[253]=t}
  for(const [no,size,t] of fields){
   if(small&&no===253)continue;
   if([18,20,34,312,225].includes(kind)&&size){
    let val;
    if(t===0||t===2||t===10){val=u(pos);if(val===(t===10?0:255))val=null}
    if((t===4||t===11)&&size>=2){val=dv.getUint16(pos,le);if(val===(t===11?0:65535))val=null}
    if((t===6||t===12)&&size>=4){val=dv.getUint32(pos,le);if(val===(t===12?0:4294967295))val=null}
    if(t===5&&size>=4){val=dv.getInt32(pos,le);if(val===2147483647)val=null}
    if(val!=null)f[no]=val
   }else if(no===253&&size===4)f[253]=dv.getUint32(pos,le);
   pos+=size
  }
  pos+=skip;if(pos>limit)throw Error('Incomplete FIT message');
  if(f[253]!=null)lastStamp=f[253];
  if(kind===20)records.push([f[253],f[5]==null?null:f[5]/100,(f[78]??f[2])/5-500]);
  if(kind===312)splits.push(f);
  if(kind===225)sets.push(f);
  if(kind===20&&f[0]!=null&&f[1]!=null)points.push([f[1]*180/2147483648,f[0]*180/2147483648,f[253]]);
  if(kind===18&&f[2]&&f[2]>=268435456&&(f[8]||f[7]))sessions.push(f);
  if(kind===34&&f[5]&&f[253]&&Math.abs(f[5]-f[253])<=50400)offset=f[5]-f[253]
 }
 if(!sessions.length)throw Error('No timed FIT sessions');
 return sessions.map(f=>{
  const utc=(f[2]+631065600)*1000,d=offset==null?new Date(utc):new Date(new Date(utc+offset*1000).toISOString().slice(0,19));
  const type=f[6]===20?'Strength':fitsports[f[5]]||'FIT sport '+(f[5]??'other'),elapsed=(f[7]||f[8])/1000;
  const seg=sessions.length===1?points:points.filter(p=>p[2]>=f[2]&&p[2]<f[2]+elapsed);
  return {source:'Garmin',utc,d,type,name:type,km:f[9]>0?f[9]/100000:null,h:(f[8]||f[7])/3600000,elapsed,up:f[22]??null,hr:f[16]||null,n:1,hasClock:true,...routeData(seg),...detailed(f,records,splits,sets,sessions.length>1)}
 })
}
async function unzip(src,callback,healthOnly=false){
 const d=new DataView(src.buffer,src.byteOffset,src.byteLength),u16=p=>d.getUint16(p,true),u32=p=>d.getUint32(p,true);
 let e=src.length-22;while(e>=0&&e>src.length-65560&&u32(e)!==0x06054b50)e--;
 if(e<0||u32(e)!==0x06054b50)throw Error('Invalid ZIP. Extract it locally first.');
 let p=u32(e+16),size=0,files=0;
 for(let j=0;j<u16(e+10);j++){
  if(u32(p)!==0x02014b50)throw Error('Use an extracted folder for this ZIP.');
  const flags=u16(p+8),method=u16(p+10),c=u32(p+20),n=u32(p+24),len=u16(p+28),entry=utf.decode(src.subarray(p+46,p+46+len)),q=u32(p+42);
  p+=46+len+u16(p+30)+u16(p+32);
  if(healthOnly&&!/\.json$/i.test(entry))continue;
  if(!/\.(fit|csv|json|gpx)$/i.test(entry)||/(__MACOSX|\/\._)/.test(entry))continue;
  if(!healthOnly&&/\.json$/i.test(entry)&&!/motion path detail/i.test(entry)||/\.csv$/i.test(entry)&&!/activit|garmin|strava/i.test(entry))continue;
  if(flags&1)throw Error('Encrypted ZIP. Extract it first, then select your workout files.');
  if(![0,8].includes(method))throw Error('Unsupported ZIP compression. Extract first.');
  if((size+=n)>(healthOnly?3e9:400e6)||n>75e6||++files>9000)throw Error('Select a smaller batch.');
  const start=q+30+u16(q+26)+u16(q+28),content=src.subarray(start,start+c);
  let bytes=content;
  if(method===8){
   const reader=new Blob([content]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   bytes=new Uint8Array(n);let k=0;
   while(true){const {value,done}=await reader.read();if(done)break;if(k+value.length>n){await reader.cancel();throw Error('Invalid ZIP size')}bytes.set(value,k);k+=value.length}
   if(k!==n)throw Error('Incomplete ZIP member')
  }
  await callback(entry,bytes)
 }
 if(!files)throw Error('No workout files in ZIP.')
}
function pack(entries){
 const parts=[],central=[];let offset=0,clen=0;
 for(const [name,b] of entries){
  let crc=-1;for(let x of b){crc^=x;for(let i=0;i<8;i++)crc=crc&1?0xedb88320^(crc>>>1):crc>>>1}crc=~crc;
  const fn=new TextEncoder().encode(name),h=new Uint8Array(30+fn.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,fn.length,true);h.set(fn,30);
  const c=new Uint8Array(46+fn.length),z=new DataView(c.buffer);z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);c.set(h.subarray(4,30),6);z.setUint32(42,offset,true);c.set(fn,46);
  parts.push(h,b);central.push(c);offset+=h.length+b.length;clen+=c.length
 }
 const e=new Uint8Array(22),end=new DataView(e.buffer);end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,clen,true);end.setUint32(16,offset,true);
 return new Blob([...parts,...central,e],{type:'application/zip'})
}
