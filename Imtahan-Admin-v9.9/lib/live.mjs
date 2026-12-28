// The relay sees a signed timestamp, never the announcement body.
const alg={name:'ECDSA',namedCurve:'P-256'}
async function keys(store,channel){
 const name=channel==='admin'?'live-admin-v1':'live-v1'
 const read=()=>store.get(name,{type:'json'})
 const saved=await read()
 if(saved)return saved
 const pair=await crypto.subtle.generateKey(alg,true,['sign','verify'])
 const data={topic:'exam-'+crypto.randomUUID(),pub:await crypto.subtle.exportKey('jwk',pair.publicKey),priv:await crypto.subtle.exportKey('jwk',pair.privateKey)}
 await store.setJSON(name,data,{onlyIfNew:true})
 return read()
}
export async function subscribe(store,channel){
 const {topic,pub}=await keys(store,channel)
 return {topic,pub,since:Date.now()}
}
export async function signal(store,channel){
 const {topic,priv}=await keys(store,channel)
 const key=await crypto.subtle.importKey('jwk',priv,alg,false,['sign'])
 const stamp=String(Date.now())
 const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(stamp))
 const res=await fetch('https://ntfy.sh/'+topic,{method:'POST',headers:{'X-Cache':'no','X-Firebase':'no'},body:stamp+'.'+Buffer.from(sig).toString('base64'),signal:AbortSignal.timeout(6000)})
 return res.ok
}
