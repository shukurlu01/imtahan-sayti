const adminPage=['/idare.html','/idare','/idare/'].includes(location.pathname)
const Journal=(()=>{
 const offline=adminPage||location.protocol==='file:'
 const key='unec.current.v1', prefix='unec.queue.', profile='unec.profile'
 let s=JSON.parse(sessionStorage.getItem(key)||'null'),sending=false,dirty=false
 let since=s&&!document.hidden?performance.now():null
 function measure(visible){
  const now=performance.now()
  if(s&&since!==null)s.visibleMs=(s.visibleMs||0)+Math.max(0,now-since)
  since=s&&visible?now:null
 }
 const uuid=()=>crypto.randomUUID()
 const save=()=>sessionStorage.setItem(key,JSON.stringify(s))
 const previous=()=>JSON.parse(localStorage.getItem(profile)||'null')
 function pending(){return Object.keys(localStorage).filter(k=>k.startsWith(prefix))}
 async function send(k){
  const raw=localStorage.getItem(k)
  if(!raw)return true
  try{
   const res=await fetch('/.netlify/functions/journal',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Sinaq':'1'},body:raw})
   if(!res.ok||!(await res.json()).ok)throw Error()
   if(localStorage.getItem(k)===raw)localStorage.removeItem(k)
   return true
  }catch{return false}
 }
 async function flush(){
  if(offline||sending)return
  sending=true
  try{
   while(pending().length){
    if(!await send(pending()[0]))return
   }
  }finally{sending=false}
 }
 function record(state='active',attempt=null,urgent=false){
  if(!s||offline)return
  measure(!document.hidden && state!=="closed")
  s.at=Math.max(Date.now(),s.at+1)
  save()
  const packet={...s,visibleMs:Math.floor(s.visibleMs||0),state,attempt}
  const k=prefix+s.sid+'.'+(attempt?.id||'session')
  localStorage.setItem(k,JSON.stringify(packet))
  if(urgent&&sending)send(k)
  else flush()
 }
 function begin(name,uid){
  const now=Date.now()
  s={uid:uid||uuid(),sid:uuid(),name,login:now,at:now,visibleMs:0}
  since=document.hidden?null:performance.now()
  localStorage.setItem(profile,JSON.stringify({name,uid:s.uid}))
  save();record()
 }
 function end(state='hidden'){
  record(state,null,true)
  s=null;since=null;sessionStorage.removeItem(key)
 }
 function snapshot(result='progress',state='active',urgent=false){
  if(!s||offline)return
  if(!exam||exam.done&&result==='progress'){record(state,null,urgent);return}
  if(!exam.logId){exam.logId=uuid();exam.logStart=Date.now();persist()}
  const correct=exam.qs.filter((q,i)=>exam.answers[i]===q.correct).length
  const total=exam.qs.length,blank=left()
  dirty=false
  record(state,{id:exam.logId,title:exam.title,start:exam.logStart,mode:exam.deadline?'timed':'range',
   status:result,total,correct,wrong:total-blank-correct,blank},urgent)
 }
 if(!offline){
  addEventListener('online',flush)
  addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden)snapshot()})
  addEventListener('pagehide',()=>{if(since!==null)snapshot('progress','closed',true)})
  document.addEventListener('visibilitychange',()=>{
   snapshot('progress',document.hidden?'hidden':'active',document.hidden)
  })
  setInterval(()=>{
   if(s&&!document.hidden){
    if(dirty)snapshot()
    else record()
   }
   else if(pending().length)flush()
  },30000)
 }
 return {begin,end,snapshot,previous,current:()=>s,changed:()=>{dirty=true},flush}
})()
