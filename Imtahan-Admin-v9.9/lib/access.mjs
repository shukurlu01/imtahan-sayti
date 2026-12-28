import {createHmac} from 'node:crypto'
export const groupOf=(key,uid)=>createHmac('sha256',key).update('group/'+uid).digest('hex')
export const defaultBlock='Sayta girişiniz məhdudlaşdırılıb. Ətraflı məlumat üçün administratorla əlaqə saxlayın.'
export async function restriction(store,key,req,uid){
 if(!key)return ''
 const stored=req.headers.get('cookie')?.match(/(?:^|; *)__Host-examProfile=([a-f0-9-]{36})(?:;|$)/)?.[1]
 const ids=[uid,stored,req.headers.get('x-profile')].filter(v=>v&&/^[a-f0-9-]{36}$/i.test(v))
 if(!ids.length)return ''
 const groups=new Set(ids.map(v=>groupOf(key,v)))
 const bans=await store.get('restrictions',{type:'json'})||[]
 return bans.find(b=>groups.has(b.group))?.message||''
}
