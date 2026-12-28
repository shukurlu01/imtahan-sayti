const adminPage=['/idare.html','/idare','/idare/'].includes(location.pathname)
const Journal=(()=>{
 const offline=adminPage||location.protocol==='file:'
 const key='unec.current.v1', prefix='unec.queue.', profile='unec.profile'
 let s=JSON.parse(sessionStorage.getItem(key)||'null'),sending=false,scoreTimer,lastScore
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
   const result=await res.json()
   if(!res.ok||!result.ok)throw Error()
   if(result.blocked&&s?.uid===JSON.parse(raw).uid)window.lockAccess?.(result)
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
 function platformInfo(){
  const ua=navigator.userAgent,ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)
  const os=ipad?'iPadOS':/iPhone|iPod/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/CrOS/.test(ua)?'ChromeOS':/Macintosh|Mac OS/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':''
  const device=ipad||/Tablet/.test(ua)||(os==='Android'&&!/Mobile/.test(ua))?'Planşet':navigator.userAgentData?.mobile||/Mobile|iPhone|iPod|Windows Phone/.test(ua)?'Mobil':'Kompüter'
  return {os,device}
 }
 function record(state='active',attempt=null,urgent=false,kind='presence'){
  if(!s||offline||window.accessLocked)return
  measure(!document.hidden && state!=="closed")
  s.at=Math.max(Date.now(),s.at+1)
  save()
  const packet={...s,live99:true,...platformInfo(),visibleMs:Math.floor(s.visibleMs||0),state,attempt,kind}
  const k=prefix+s.sid+'.'+kind+'.'+(attempt?.id||'session')
  localStorage.setItem(k,JSON.stringify(packet))
  if(urgent&&sending)send(k)
  else flush()
 }
 function begin(name,uid){
  const now=Date.now()
  s={uid:uid||uuid(),sid:uuid(),name,login:now,at:now,visibleMs:0}
  since=document.hidden?null:performance.now()
  localStorage.setItem(profile,JSON.stringify({name,uid:s.uid}))
  save();record('active',null,false,'login')
 }
 function end(state='hidden'){
  record(state,null,true)
  s=null;since=null;sessionStorage.removeItem(key)
 }
 function snapshot(result='progress',state='active',urgent=false){
  if(!s||offline||window.accessLocked)return
  const closing=state==='closed'||state==='exit'
  if(closing||result!=='progress'){clearTimeout(scoreTimer);scoreTimer=null}
  if(!exam||exam.done&&result==='progress'){record(state,null,urgent,closing?'exit':'presence');return}
  let kind=closing?'exit':['finished','timeout'].includes(result)?'finish':!exam.logId&&result==='progress'?'start':'presence'
  if(!exam.logId){exam.logId=uuid();exam.logStart=Date.now()}
  const correct=exam.qs.filter((q,i)=>exam.answers[i]===q.correct).length
  const total=exam.qs.length,blank=left()
  const score=[correct,total-blank-correct,blank].join('/')
  if(kind==='start'){
   exam.sheetAt=exam.logStart
   exam.sheetScore=score
   persist()

  }else if(result==='progress'&&kind==='presence'&&state==='active'&&Date.now()-(exam.sheetAt??exam.logStart)>=60000){
   if(exam.sheetScore!==score)kind='checkpoint'
   exam.sheetAt=Date.now()
   exam.sheetScore=score
   persist()
  }
  lastScore=score
  if(kind==='finish'||result==='abandoned')localStorage.removeItem(prefix+s.sid+'.checkpoint.'+exam.logId)
  if(result==='progress'&&!closing&&state==='active')scheduleScore()
  record(state,{id:exam.logId,title:exam.title,start:exam.logStart,mode:exam.deadline?'timed':'range',
   status:result,total,correct,wrong:total-blank-correct,blank},urgent,kind)
 }
 if(!offline){
  addEventListener('online',()=>{flush();if(!document.hidden)snapshot()})
  addEventListener('pageshow',e=>{if(e.persisted&&!document.hidden)snapshot()})
  addEventListener('pagehide',()=>{if(s)snapshot('progress','closed',true)})
  document.addEventListener('visibilitychange',()=>{
   snapshot('progress',document.hidden?'hidden':'active',document.hidden)
  })
 }
 // Only answer changes can schedule a score update. No idle presence timer.
 function scheduleScore(){
  if(offline||!s||!exam||exam.done||!exam.logId||document.hidden||scoreTimer!=null)return
  const correct=exam.qs.reduce((n,q,i)=>n+(q.correct===exam.answers[i]),0)
  const blank=left(),score=[correct,exam.qs.length-blank-correct,blank].join('/')
  const now=Date.now()
  const minute=(exam.sheetAt??exam.logStart)+60000
  const next=exam.logStart+(Math.floor((now-exam.logStart)/30000)+1)*30000
  const due=Math.min(score!==lastScore?next:Infinity,score!==exam.sheetScore?minute:Infinity)
  if(!Number.isFinite(due))return
  scoreTimer=setTimeout(()=>{
   scoreTimer=null
   if(!s||!exam||exam.done||document.hidden)return
   if(Date.now()<due){scheduleScore();return}
   snapshot()
  },Math.max(0,due-now))
 }
 function changed(){
  if(offline||!exam||!exam.logId)return
  if(scoreTimer==null&&exam.sheetScore===lastScore&&Date.now()-exam.sheetAt>=60000){
   exam.sheetAt+=Math.floor((Date.now()-exam.sheetAt)/60000)*60000
   persist()
  }
  clearTimeout(scoreTimer);scoreTimer=null;scheduleScore()
 }
 return {begin,end,snapshot,previous,current:()=>s,flush,changed}
})()
