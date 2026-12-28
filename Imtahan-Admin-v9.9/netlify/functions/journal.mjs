import {signal} from '../../lib/live.mjs'
import {restriction} from '../../lib/access.mjs'
import {getStore} from '@netlify/blobs'
import {notify,track} from '../../lib/control.mjs'
// Google credentials stay on Netlify. The public client can only write validated events.
const id = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const validId=x=>typeof x==='string'&&id.test(x)
const label=(x,n)=>typeof x==='string'&&x.trim()&&x.length<=n&&!/[\u0000-\u001f]/.test(x)
const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=50000
const time=x=>Number.isSafeInteger(x)&&x>0&&x<=Date.now()+300000
function valid(e){
 if(!e||!validId(e.uid)||!validId(e.sid)||!label(e.name,35)||!time(e.login)||!time(e.at)||e.at<e.login)return false
 if(!['active','hidden','closed','exit','rename'].includes(e.state))return false
 if(e.visibleMs!==undefined&&(!Number.isSafeInteger(e.visibleMs)||e.visibleMs<0))return false
 const q=e.attempt
 return !q||(validId(q.id)&&label(q.title,100)&&time(q.start)&&q.start<=e.at&&
  ['timed','range'].includes(q.mode)&&['progress','finished','timeout','abandoned'].includes(q.status)&&
  [q.total,q.correct,q.wrong,q.blank].every(count)&&q.total>0&&q.correct+q.wrong+q.blank===q.total)
}
export default async function handler(req){
 const respond=status=>Response.json({ok:status===200},{status,headers:{'Cache-Control':'no-store'}})
 if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('x-sinaq')!=='1')return respond(403)
 const url=process.env.SHEETS_URL,secret=process.env.SHEETS_SECRET
 const configured=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url||'')&&secret&&secret.length>=32
 let event
 try{
  const raw=await req.text()
  if(raw.length>2400)return respond(413)
  event=JSON.parse(raw)
  if(!valid(event))return respond(400)
 }catch{return respond(400)}
 try{
  const store=getStore({name:'sinaq',consistency:'strong'})
  const blocked=await restriction(store,secret,req,event.uid)
  if(blocked)return Response.json({ok:true,blocked},{headers:{'Cache-Control':'no-store'}})
  if(!['Mobil','Planşet','Kompüter'].includes(event.device))delete event.device
  if(!['iOS','iPadOS','Android','Windows','macOS','Linux','ChromeOS'].includes(event.os))delete event.os
  await track(store,event)
  const pushed=event.live99===true?signal(store,'admin').catch(()=>false):Promise.resolve(false)
  delete event.live99
  const {kind,attempt:q,state}=event
  const milestone=(kind==='login'&&!q&&state==='active')||
   (kind==='start'&&q?.status==='progress')||
   (kind==='finish'&&['finished','timeout'].includes(q?.status))||
   (kind==='exit'&&['closed','exit'].includes(state))
  if(milestone||q?.status==='abandoned')await notify(store,event).catch(()=>{})
  const checkpoint=kind==='checkpoint'&&q?.status==='progress'&&state==='active'&&event.at-q.start>=60000
  if(!configured||(!milestone&&!checkpoint)){await pushed;return respond(200)}
  delete event.kind
  const [r]=await Promise.all([fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,event}),signal:AbortSignal.timeout(18000)}),pushed])
  if(r.ok&&(await r.json()).ok===true)return respond(200)
 }catch{}
 return respond(502)
}
