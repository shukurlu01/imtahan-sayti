export function normalize(c={}){
 const image=s=>typeof s==='string'&&s.length<=1700000&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(s)?s:''
 const rewards=[]
 for(const r of Array.isArray(c.rewards)?c.rewards.slice(0,101):[]){
  if(!r||!Number.isInteger(r.min)||!Number.isInteger(r.max)||r.min<0||r.max>100||r.min>r.max)continue
  const text=String(r.text||'').trim().slice(0,250),active=r.active===true
  if(active&&(!text||rewards.some(a=>a.active&&r.min<=a.max&&r.max>=a.min)))continue
  rewards.push({min:r.min,max:r.max,text,active})
 }
 return {rewards,flashAt:Number(c.flashAt)||0,title:String(c.title||'Unec-imtahan').trim().slice(0,80)||'Unec-imtahan',notice:String(c.notice||'').trim().slice(0,500),tone:['blue','mint','amber','purple'].includes(c.tone)?c.tone:'blue',flash:String(c.flash||'').trim().slice(0,300),seconds:Math.min(60,Math.max(3,parseInt(c.seconds)||8)),flashKey:String(c.flashKey||'').slice(0,60),maintenance:!!c.maintenance,serviceText:String(c.serviceText||"").trim().slice(0,400),reportAlerts:c.reportAlerts!==false,snow:c.snow!==false,animals:c.animals!==false,santa:c.santa!==false,minutes:Math.min(360,Math.max(1,parseInt(c.minutes)||60)),review:c.review!==false,logo:image(c.logo),bg:image(c.bg),telegram:!!c.telegram,login:c.login!==false,start:c.start!==false,finished:c.finished!==false,timeout:c.timeout!==false,abandoned:!!c.abandoned}
}
export function snapshot(old,next){
 const removed=[]
 let added=0,edited=0
 for(const s of old){
  const t=next.find(v=>v.name===s.name)
  const counts=new Map()
  for(const q of t?.qs||[])counts.set(q.text,(counts.get(q.text)||0)+1)
  const missing=[]
  s.qs.forEach((q,i)=>{
   if(counts.get(q.text))counts.set(q.text,counts.get(q.text)-1)
   else missing.push({name:s.name,i,q})
  })
  if(!t||t.qs.length<s.qs.length)removed.push(...missing)
  if(t)edited+=t.qs.filter((q,i)=>q.text===s.qs[i]?.text&&JSON.stringify([q.options,q.correct])!==JSON.stringify([s.qs[i].options,s.qs[i].correct])).length+(t.qs.length===s.qs.length?missing.length:0)
 }
 for(const t of next)added+=Math.max(0,t.qs.length-(old.find(v=>v.name===t.name)?.qs.length||0))
 return {at:Date.now(),bank:old,removed,added,edited}
}
export async function telegram(text){
 const token=process.env.TELEGRAM_BOT_TOKEN,chat_id=process.env.TELEGRAM_CHAT_ID
 if(!token||!chat_id)return false
 const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id,text,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(6000)})
 return r.ok&&(await r.json()).ok
}
export async function notify(store,e){
 const c=await store.get('preferences',{type:'json'})
 if(!c?.telegram)return
 const q=e.attempt
 for(const [type,id,label] of [['login',e.sid,'Sayta giriş'],...(q?[['start',q.id,'İmtahana başladı'],[q.status,q.id,({finished:'İmtahanı bitirdi',timeout:'Vaxt bitdi',abandoned:'Yarımçıq saxladı'})[q.status]]]:[])]){
  if(!label||!c[type])continue
  if((type==='login'&&e.at-e.login>45000)||(type==='start'&&e.at-q.start>45000))continue
  const key='sent/'+type+'/'+id
  if(!(await store.set(key,'1',{onlyIfNew:true})).modified)continue
  const sec=Math.floor((e.visibleMs||0)/1000)
  const msg=['Yeni İmtahan Bildirişi','','🆔 User ID: '+e.uid,'👤 İstifadəçi: '+e.name,'📌 Hadisə: '+label,'🕒 Giriş saatı: '+new Date(e.login).toLocaleString('az-AZ',{timeZone:'Asia/Baku'}),'🎯 Test nəticəsi: '+(!q||type==='login'?'-':q.correct+' düzgün, '+q.wrong+' səhv, '+q.blank+' boş'),'⏱ Saytda olma müddəti: '+Math.floor(sec/60)+' dəq '+sec%60+' san','📝 Detal: '+(type==='login'?'/':q.title)].join('\n')
  try{if(!await telegram(msg))await store.delete(key)}catch{await store.delete(key)}
 }
}
export async function update(store,key,fn){
 for(let i=0;i<6;i++){
  const prev=await store.getWithMetadata(key,{type:'json'})
  const next=fn(prev?.data||[])
  if(!next)return
  if((await store.setJSON(key,next,prev?{onlyIfMatch:prev.etag}:{onlyIfNew:true})).modified)return
 }
 throw Error('busy')
}
export async function track(store,e){
 const {uid,sid,at,name,login,state,visibleMs,attempt}=e
 const entry={live99:e.live99===true,device:e.device,os:e.os,uid,sid,at,name,login,state,visibleMs:Math.min(visibleMs||0,at-login)}
 await update(store,'sessions',a=>{
  if(a.some(v=>v.sid===sid&&v.at>=at))return
  return [entry,...a.filter(v=>v.sid!==sid)].slice(0,1500)
 })
 if(attempt){
  const {id,start,title,correct,wrong,total,blank,status}=attempt
  await update(store,'attempts',a=>{
   if(a.some(v=>v.id===id&&(v.at>=at||v.status!=='progress')))return
   return [{id,sid,uid,name,at,start,title,correct,wrong,total,blank,status},...a.filter(v=>v.id!==id)].slice(0,1500)
  })
 }
}
