import fs from 'node:fs';
const PARKS={land:'3cc919f1-d16d-43e0-8c3f-1dd269bd1a42',sea:'67b290d5-3478-4f23-b601-2f8fb71ba803'};
const jst=new Date(Date.now()+9*3600e3).toISOString();
const date=jst.slice(0,10),time=jst.slice(11,16);
for(const [park,id] of Object.entries(PARKS)){
  try{
    const r=await fetch(`https://api.themeparks.wiki/v1/entity/${id}/live`);
    if(!r.ok)throw new Error('HTTP '+r.status);
    const j=await r.json();
    const dir=`data/${park}`;fs.mkdirSync(dir,{recursive:true});
    const file=`${dir}/${date}.json`;
    const day=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{date,park,names:{},snaps:[]};
    const s={t:time,w:{},x:{},d:{}};
    for(const a of j.liveData||[]){
      if(a.entityType!=='ATTRACTION')continue;
      day.names[a.id]=a.name;
      if(a.status!=='OPERATING')s.x[a.id]=a.status;
      const w=a.queue?.STANDBY?.waitTime;if(Number.isFinite(w))s.w[a.id]=w;
      const p=a.queue?.PAID_RETURN_TIME;if(p)s.d[a.id]=p.state;
    }
    day.snaps.push(s);
    fs.writeFileSync(file,JSON.stringify(day));
    console.log(park,date,time,'ok');
  }catch(e){console.error(park,e.message)}
}