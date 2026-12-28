export async function historyPage(key,raw){
 const url=process.env.SHEETS_URL
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url||''))return {error:true}
 const offset=Number(raw)
 if(!Number.isSafeInteger(offset)||offset<0||offset%500)return {error:true}
 try{
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:key,panel:'history-v6',offset}),signal:AbortSignal.timeout(18000)})
  if(!r.ok)return {error:true}
  const data=await r.json()
  if(data.schema!==6||!data.ok||!(data.next===null||data.next===offset+500))return {error:true}
  const sessions=data.sessions.filter(v=>v[1]&&+v[3]>0).map(([sid,uid,name,login,at,ms,state,rev],i)=>({
   sid:String(sid||'s-'+offset+'-'+i),uid:String(uid),name:String(name),login:+login,at:+rev||+at||+login,visibleMs:Math.max(0,+ms||0),state:state==='Açıq'?'active':'hidden'
  }))
  const attempts=data.attempts.filter(v=>v[1]&&+v[9]>0).map(([id,uid,name,title,start,end,correct,wrong,blank,total,label,rev],i)=>({
   id:String(id||'q-'+offset+'-'+i),uid:String(uid),name:String(name),title:String(title),start:+start,at:+end||+rev||+start,correct:+correct,wrong:+wrong,blank:+blank,total:+total,
   status:({'Bitirdi':'finished','Vaxt bitdi':'timeout','Yarımçıq saxladı':'abandoned','Davam edir':'progress'})[label]||(+end?'finished':'progress')
  }))
  return {sessions,attempts,next:data.next}
 }catch{return {error:true}}
}
