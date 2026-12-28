import {subscribe,signal} from './live.mjs'
import {restriction,defaultBlock} from './access.mjs'
import {historyPage} from './sheets.mjs'
import {normalize,snapshot,telegram,update} from './control.mjs'
import imported from './mudafie.mjs'
import {randomBytes,scryptSync,createHmac, timingSafeEqual, createHash} from 'node:crypto'
const digest = s=>createHash('sha256').update(s).digest()
const equal=(a,b)=>timingSafeEqual(digest(a),digest(b))
const validText=s=>typeof s==='string'&&s.trim().length>0
function clean(bank){
 if(!Array.isArray(bank))throw Error()
 const names=new Set()
 return bank.map(({name,qs})=>{
   if(!validText(name)||name.length>100||names.has(name.toLocaleLowerCase('az'))||!Array.isArray(qs))throw Error()
   names.add(name.toLocaleLowerCase('az'))
   return {name,qs:qs.map(({text,options,correct,pdfNo})=>{
     if(!validText(text)||!Array.isArray(options)||options.length<2||options.length>5||
        !options.every(validText)||new Set(options).size!==options.length||
        !Number.isInteger(correct)||correct<0||correct>=options.length)throw Error()
     return {text,options,correct,...(Number.isSafeInteger(pdfNo)&&pdfNo>0?{pdfNo}:{})}
   })}
 })
}
// Only repair unedited rows from the original PDF import.
const legacyRows=new Map(Object.entries({"0351c003dc1e9f2ad70d91d7e24bacf903c59709083fbd96db0856af8c465c39":7,"135e6024f76cc5893944e779d0aa742ad6b1affa0169d006f7c14658388aedee":8,"8be30f5e179158b243649f6870669428fc605704576a63f79e59eb1ac5fdd31a":37,"abeb002e837281ed8c5eea563dc8b397131f2d4088c5fdef07120699a8dc45e9":39,"543c9be9dd8575aed99d90027b07d08b95f3bcbd9d5c0c40d53526d298ca20c8":40,"42f072320cf93b1cadb1c1ac0404490e31aad54a8477cdb0504218d35d5d7659":51,"2d674abdf623fae823c8a5606ac37cd4d6a33d3d45bf79d8ca65e86dc3215138":52,"670efb4f514c27174fefb4cae533005df092baff057f4076fa57b23a8f839cea":54,"1a673c7c1a42bce8e55cef70c538ff0fc0d5bf6dfdd852db24357a09ff8b597e":55,"21df3fca11f0654a034c3de331430be67dc0f026a314a56d57c918972e8c564c":58,"45c4fcfd61c6aad8daf2f4cc90d82edba4e0f057d9a9f398c8e0010a2533814b":59,"541da58cc73e1800cd7eae11c3fac2f8aa80cca0e60dd314184a17f92692a113":61,"157fea81181474cb6507a529a53a59f9faf932f3ae3becfb8e1c3361f5e2e749":62,"7054a3b10237d7c1091b542fb107aec7efbe2a5c33a8e9bca0aa4df14c9439bc":73,"dbe29a88eff11503fec187eca82ea4dd9de39297229a45f1a0784e4798f7d6f6":74,"76b7125c5bb12af8ecf8fd517dea968e7cd3c7d2339530a587e90f5797bf70d4":75,"9ddd563db63e54ac2b3c1789bf413a8670882cadd860ba2320f3d284d3f41051":76,"0767da8dc32b7dcf2120bcd42964710f7abf0f482a7df9899c604119b1518966":79,"497ea2b1db0f81a4f0d3175c9a89cf542c66d33fd984927efba5ed1c861e971d":80,"68711f535d1082b53c8919d171d711499c2a0b9eb74379f3d0ef2eaec6c429f3":94,"515904e814a5e7548a29cbba32e191d04bbcfa70c370ec4406a2eab6cb42d022":95,"524763314590db32f20125bd7dd28223829f1aa54f2478cd4faea7ecfadee2b2":96,"0223092a6a96094d5c7b3522481db2111bc7fc08ac95a7ce1dc69a0c1bfb43d3":98,"f53c229fd68626d19b7e3d45f29894ed0a701f9cff313ab98a8334cc15337625":99,"99249ddef4f29d5722e50477d49d0b6cc237e9e7dd6a4e7b9f4690d084477e99":109,"8af9b52746de219e7d64615abc98310bc464f496830a43b1f448ecb0fe923a08":110,"1fc3a9dcdaaed24be77e3d824a31988d557a2d9647ad043338e0b1bd2478dd22":119,"7699315c770b3761e2afb42022ed9bc791873b87efed46b8390bb38eddd95502":120,"7055fdec2b931828d2233603ba65d49054aacfe461cf85b53592a0510c0be5b4":134,"f1dff8fe0902c296b2d84573eff55490de3fd31f9bd2dfd0fad217465c55a32b":135,"ae227e4c92d6bc18d87584edcd9b4608b44f00431908ea5faaa1c865b6faf9aa":136,"84787ec5704a34cc501c0a8aa922dbbae4d787d8b7dae7d9164debb68f971a39":137,"d80599665669229c8462aa5c2380c83f16b0c0eefb0ca61112094074abf78650":138,"fd080107981b22f659d4af8f2c4cf3ce1e95876b90a9a9ab068affad0b733139":141,"2b4dde4fd501182240145747176d31f60227f4dbb4a0bb6108ff2915bd853ae7":142,"297c19477486e696b85e8e60d4c50de9baf84e205d2988098b7614dca85d2d1c":143,"faa93ec3e2a191f2cf31967e7b60377eebc65bfe07f24b2c6bb74b7f33f6ca5d":158,"8232297ae80c6d5dba72d65edb94aec1602d651f2a8d092756846418f4a4fc6e":159,"127ee6248650636a7df48ca850b31390454f9068f5a1af96d6002ec2c6ffc305":160,"9a4b7541cf6ee15d4158144c5daa7557c52c6297e417298ec6a6bc548500614b":167,"7137ec21ea8a8aeaee7269d7fab9a0ffe18db357d6ad119a2bb92081cf378b51":168,"da68d4e7da98307fe7a695c074c0c0638afa4521f9eaed52eae7f9bfce5f6e98":176,"0811b44047632b8d0e3a025f2bf5b9155cb28d09a4c34657a4a00d96a75950d7":177,"d88e97b6005ea0f237f7ea155c0588ae95d696d852adc0507953c84b586409fe":186,"8c7b256ce687f85e9663157e67f6556dde7ff729e3c6c2c68bda762961467009":191,"75b825367a1ae71635928587d279c4c211d53d0311e12e328c721b80d506ed18":207,"4997835229e6b53a755abc93aaf714e6271e23a67e8656ee16d589ed933e2523":208,"ede9a17a22b35cc930f48f9cc4f05afade1b580896cd2ff0e4e43fc2271f4b29":217,"139cacb21983fe31c70224f80d1bd476f7730ba189ae9f64c7391947c4a8e050":218,"e19d144ee33f2a8a1e6743ed9c6757ba32fa8f54fcc4f070aa43f8c2bc226e7d":223,"ff4a6b457080f3a0af1161b598bc6e1196abe84bee6ce015fd73d11d33467fe4":224,"19449416d2455cf13a3bee3aed776c457495fe26e93f574b3344fcfb98127a5f":231,"3a3ac696328843a758366480125f347de5444515fb20eca46704487dc55ad042":238,"1968d78a807657d9c33cfcdf720bd4750107eccfc3f4769800da09703b29a31d":239,"44d14842af7ed1889c3790bf7e1b32d3dc42bab3cf1b4e8082e5cd19c589ade7":246,"5560b9dfb41906d1248916de28d506a638e20ef3056b5a53e713ec733ca0c9ba":247,"1ceb4c34a8f1c05435af5790406c5f6558a116720eb0084ccbfc81bf8805b42a":248,"247b9f3992ed2ee0076c6ff076853e8e7aa002fdff20d16ca3a0567e5683753f":249,"d832e20a39f55c3a248b2dc9f120f9bb1b2522a5b939132a9dfe9a7ee63b6a03":250,"8cfd09fb1f9fd538c2dc6136bd85df5462ca63ab06665e76ff8156d3e4159c19":251,"2f8702c530d964c6bb552910c794367c0919a54383561a6166fc9c90f1a0d6d5":256,"90d377d796045b877ca49a80c411eafd11be1b8f3c9864533d999b169d04a174":257,"1a0dd3d6b28e3067787ff4aed59972c63cc12081bf62666e5b964a959a236bb9":258,"d6573853ca5c52480c2aaaa7912111013dd960a1528ea533f16e6c269dc80a7d":259,"248ff0c7ca707b23a18810436ea469a3155cfdc97b15db40a1905b4c75ccc396":260,"80f863c09fc16d7b606932640a5c7fef35ccba56414bd74353d9a4d128ceb151":263,"eec63eb36fb2dd1ba3641b6fe9e022e324743d614f0d429a7e735c8e52e0f9b7":264,"e209cf45a0bdbc8cc246e8d79e2c75b3f0251921022dd77585d0090a98a2c784":265,"b1517153b208e4690f432fec7bfa6b4213b6ea35082ceb06de2f2670edc41c6d":266,"564e2e5de9c9eaf6bd6feaabbaeebf0aaa012a2a09a5637670d287c175810226":267,"f060eff9db60621bbb89376fd5aa2c2b8cba7a556857dcf207c3d1be2df949d7":268,"2b64ae3981de8fce0e820b53695110cd6d990bd4c07680142e18cbde28eca7c6":269,"a9d2bcd1593d9a92b88fe67687ed08acf3826bb0899e44f8a50eb71097c78c39":273,"e96847ef0a8ddf91c557bf5fec089fa5354e41cd001ee0af28d3c78bb5b616e3":274,"d995a38fba9f3bdbf82047df3bef987fbf80eca2c2a65def5dc5e0ed37dc4b81":277,"dde75e0f872d44bba39206a2095ed4d1233c64b46b83cbe07f0f666c48f127e9":278,"175f482d4f19bf5a35461631bcc757cd395122a6c7e8b151cd97448d5b28c704":334,"253c2a38c9ce1392ee3a588a0f4409f0a8f9a4d23600d28d8b3a148416cf13b5":335,"25d711201d63bdd9095649899f1d84c3c1e6f5c83bdd703c3117d2fddf71339c":336,"353417dc5af96914a3e51f6ea15e1ca42be11f20bb8f7cf10a357c3f6ede02cf":345,"f7bd602bc092c09aac60989b737a7ab842d36b316f98b262b8d6ae39d5415999":378,"e9d89706f24bd7ee38d4f5ff51040b553b25002c483fdc688c6fa0042a40252c":379,"c03701adbda18baf819fe96cdc8a3548836b63ff410e6ef4a5827d314db4dbdd":406,"110e3efecf79e0ab890119452506e27a73d9e7e165f338a006ad8a843ae99b06":417,"5ee4115144a5d996e346d3987559cd8a5fc3fc6e4afc056365badfdc6afeb8ff":418,"47b139cd6163395f49a3e3c35ebdf5dd0355f9adc153ee839054ecd1c404dd4e":419,"9da4606b8194143e33687ba0cc932d0c8bbcf85c22f714fa1153edb0aa285861":420,"ef369a2705e9c2d1c1beabf45a99ee5b69e0861f74fb06fba28addb52ed74698":421,"7920b1889c09eb9b1ebb0408c34d5bcfd7a355217d3a20800923b5e4361c78d8":422,"6ca4a87939cd35ace74973dbaef54cf5f828ccfaa7664940307536ef4c09f27a":423,"240f4074028164a47540f01741bb16cbe68c7dd2b1b45d22e58cdd76526dd1f3":424,"9d68db84d6de9d037f85aa639a66184701a92a7d3476e5ac94aa17ae705931b7":425,"4c059736d4c3daeff96876866c718f3f108169f784b08d210f7d57db5b5d5cfa":428,"b7dce82caa50be4aeda092f8a88c88c5c4f75e8f6999800e2431ed4a641f948c":429,"985f93c95d6857bb80c084f65713a8d5c8ea426f21b13ac7039bad4d6c077b8d":442,"5f667ccc4e4aef8f8b6df718249c747be949676018853b2375880efb76ca7a8b":443,"b77c66ba338f5010b429330543645e27c8a47e0eb749ff966dc5745862228dfd":444,"6d14f6a9dc3a8f615933ac36894c5778b2a7911d365479e972592c052d974950":445,"748819441da75dc0563a4a08671690325d9153bb60a34d56801e09dee31cb383":451,"854ad4aa4bd9004a9c8ef9962f88fa6bdc767628193fd18776166bca8255fd00":452,"b95a97cbd5bf7297f50f7c8ecc6aa29ecd00a4e16e2d43732cef31c8a3c3e67e":453,"f52404eea3334f406a98eee2ac7ce1abe687d283501e5533b5038fc91e610a9e":454,"fc33021a46a378dbd33ad7fdd923998da48bf1a81349a9ee23d230713fa0e4da":460,"8c079160c8c3bc7d7d1c3e881cd6325fa0b5a5fe4109593e730865fbd7672e1e":461,"938e40ff6331447982ab507a0239503c748580863ae90d29f9c99cdcf42f620c":470,"a8530e3974494a7403765c335fe94746df4fe1d1e0280ef10925b109614f4960":471,"609cb913a85e657c8831daa44693719152966416a975dd383f83274ec9bbfddf":477,"f307a0796175a232fb79a77c33e43f53f4519fba59c28c8d61a96fefcb3a94aa":478,"91cff40391de2da3fa7a8490cdd793e3ff9969c40e36b9da7de23313cc898604":488,"24bdaeb47f04f973832381e3545c2ccc426be22af703884925d768eee8f5a37e":489,"c467a3884ec3383251cba1579b43fba57fa97c65e35b5de45b31894571a385e8":496,"630e225485bdf45f562fe31f46c3813798d18492fd80806525d080ecacda03a8":497,"0fc1128565aeb704f45d3547a3922b9b739de5ab7965b28f0aa8228f5a974949":501,"9be6422ab3d0faea09e2290a451c87d382a83df4c1c39da0717a6803800f74cc":502,"d0003695819cfeb0ee554eb623a99d6e0b53bebe36454b035499871d3a45a0a9":506,"e1b33b26df367aace5e441293a76d55fbf2236563339276574b112f0e59c92b9":507,"de9d93592187971cc80a12be80110aa8b66b378893344585dee576140bcad2dc":517,"8c59515a76b4f04e30b3e2b7c4f6eb25bbb4b6fede73da9e8ac7623ccf6e35a1":518,"033b38a0169ba29d31155e59765d1b18ac487f465a63004e4c8ebf4b383642d8":524,"93304843ea4c85424ee9022dbedad7189af8e2c0a9f0d3c679b25e0d3cfc5ff1":525,"25873411c06f631479db6f15617a1e36de2e425e0ee6e5f5aac3d5a8425f0c1a":551,"ff08fec4f98875a57f6fd8c57e2505f59ca1cb799d8a5fda6d6a1ca5c47b908c":552,"8800117559f6295110530856572011d4cfcbaaa78de2d2b499eb66544b54a4a7":558,"ddffc6f6275bb1b8754bbe6fbbe2a32b9f02fb9b886b068549d28ddc6de82afc":559,"7a2bce5008898b42cad8f14bbd0b39752f1d770d07b11d291d9f679b65102117":560,"b51bd5bd79af93200174c412f7203ced6722bb70a2b7c7ab0c5e344a4ec81aa4":561,"bae408c4aac14b11b4cf8840e3ffb062eae57ef3cd357f899cab837e94441491":563,"2a158cbacd6561d25130b9d394b602e48df765d523cb6102c7898d18a972b956":564,"7e1e3942a8bf45aebe101c965f73b2a508202da1345ae48a8dd789d49984f499":568,"1684f087b8321f801ce99380a5099bec76a5e3b663af9b9cdd4ff133f3044b0b":569,"79e19eef15bdac0e1e8f210630858d39e0f44d9d6765a6217aed9a517d8a0350":570,"55ee267d73794b1f8409d98c7182ea27c9aa11f4c89706ec3980ae945102a5fe":571,"f0f3449527da4dfc381d2119aad1b8aad0909c9f5f00fcd17aa7697255f60a68":572,"e3b1c36c82c8ab6577aece25018dd7f2c78fd1d1b7bafc19eafac2bfc4022d19":574,"5bf8a269f8f6a2bf350f9f81e9649e0949662c081c9d454a32f9abaf42af6b36":575,"925cc661d84404491121c3bb292ba658281020ef7de95a8eb69a56f78f0bb26b":577,"98b2f86edad5eb1ff90b1021207df295a9dbbdf6278ac01644fbacb686418fec":578,"6e163fea6a27b20bb4b9fc274e32f8b29a5d3825ede406c9c7b6429205591b1b":579,"fbc68571e192a2c94c3c9b38438350f08dc10ad47f0aee82adac677154c2835b":586,"3dc7ede128ce5dce8c3481a1205b2b3a254c50a9167704c6f3bca70492cc0bdc":587,"01e9407ef9c63f9a72cbdd9ad6204c631b9aace8340633e8d6f5c49399be3ae2":588,"ddb8fc9dfccebd2868b689bb4b5d118c429ec802f96261f63ead0762d66a2a79":590,"43ed290046ce8da086a28655184932aaa1c13998b5177dfce1e738426e5ae5c9":591,"bb8633d8a67c3f3259e4f6764e3a060c5f5ce15055a7157002a004e0d31d0f18":592,"bbfd495fd4f1a51fe242d23c7db66d8ac87e9fd1bd5ef388e8d5a08a42c9458c":593,"95fef5fe973ae525ba4dbf4717bfa665eb72bfead0881701149c3460e2573abd":599,"0bd737342c0ad1b3c0014cd2177df05c6996217ad595af2f34dc12deb8767fac":600,"0786cf3c84404839c48018bbaed7c082ea7799a93d9bff7283ef9e873d877523":609,"c0a32a8d7f3f074d599c9ba6931009c224af17037952b6f2cb177f31390b959a":610,"9f02e6dc09db0f200fc460df357bc88f8f717bb8869419b7a5d3040afcc589a2":614,"108e5dc9290551c1c4191100871e2d80049b42894806a1254aa2b61b0c42ee08":615,"8b628a60ca0bb409357760eae77e0a6f43343265a17cc060d179d5fb08170de8":621,"5dbf63d0a0eac0efcc7371ee80e03c2214607931cffe4c2d8bcf3164026a3f4f":622,"afbd4cab6b63f1d5a63611d99c1c5d8fb46cea43adac2eec72df391c37cea6b0":634,"6c4c8edb23e0034ae9f52e0fe8030918504f520d1562800188c576f468a014cb":635,"a1963a7b6de6555059ed7892f9af3f351dafb53da041bfda15ac317d5d17e4ac":637,"e2c10ed757d54d60c4bcb8ca304caef9a12d72e6467791594f4bc3fe5eb8d6db":638,"9e902574e0764f6d96ec50b40911426f66d27ac1c18bf7ca2a60850ea3f94e88":643,"0bd08ea00f27ee35a2522eefc550e0130d08d83a799d52bd9f3c06026d38d9eb":644,"135ee7d85381ea72533d0e1ac05439b072ea730982426052cf152c26db78e764":654,"2e24fad09a80fa8f265eb6268adbcdbd6c93df56f8257345210978dcab1a2e5b":655,"5fd4aa4b29a87d039a59e9ad4c27c500d61a668e351176d537f2f17bc78409ae":658,"d7632e9807baeb285688a385d7958b8dba5aa067a49420ccf921b0898798210a":681,"49189519b94e975b1845b833493d823be9c2fb5f8af82d861c3303fce6e2d268":682}))
function initialBank(record){
 const old=record?.data??[]
 for(const subject of old){
  if(!subject.name.toLocaleLowerCase('az').startsWith('mülki müdafiə'))continue
  subject.qs=subject.qs.map(q=>{
   const key=digest(JSON.stringify([q.text,q.options,q.correct])).toString('hex')
   const index=legacyRows.get(key)
   if(index===undefined || (q.pdfNo && q.pdfNo!==index+1))return q
   return {...q,...imported[0].qs[index]}
  })
 }
 if(record?.metadata?.mudafie==='701')return old
 const subject=structuredClone(imported[0])
 const used=new Set(old.map(s=>s.name.trim().toLocaleLowerCase('az')))
 if(used.has('mülki müdafiə')){
   if(old.some(s=>JSON.stringify(s.qs)===JSON.stringify(subject.qs)))return old
   subject.name+=' (UNEC)'
   let suffix=2
   while(used.has(subject.name.toLocaleLowerCase('az')))subject.name='Mülki müdafiə (UNEC '+(suffix++)+')'
 }
 return [...old,subject]
}
export async function handle(req,store,key){
 const url=new URL(req.url)
 const reply=(data,status=200,cookie)=>Response.json(data,{status,headers:{
   'Cache-Control':'private, no-store',...(cookie?{'Set-Cookie':cookie}:{})
 }})
 const enabled=typeof key==='string'&&key.length>=24
 const action=url.searchParams.get('action')
 const auth=enabled&&(req.headers.has('cookie')||action==='login'||action==='setup')?await store.get('admin-v2',{type:'json'}):null
 const sign=t=>createHmac('sha256',key).update('sinaq/'+url.host+'/'+auth.salt+'/'+t).digest('hex')
 const session=req.headers.get('cookie')?.match(/(?:^|; *)__Host-sinaq=(\d+)\.([a-f0-9]{64})(?:;|$)/)
 const admin=!!(enabled&&auth&&session&&Number(session[1])>Date.now()&&equal(session[2],sign(session[1])))
 const cookie=(token,seconds)=>'__Host-sinaq='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+seconds
 try{
  if(action==='flash'||action==='site'||action==='report'||(!action&&!admin)){
   const blocked=await restriction(store,key,req)
   if(blocked)return reply({blocked},action==='report'?403:200)
  }
  if(req.method==='GET'&&action==='flash'){
   const {flash,seconds,flashKey,maintenance,serviceText,flashAt,rewards}=normalize(await store.get('preferences',{type:'json'})||{})
   return reply({flash,seconds,flashKey,maintenance,serviceText,flashAt,now:Date.now(),rewards:rewards.filter(x=>x.active)})
  }
  if(req.method==='GET'&&action==='site'){
   const {reportAlerts,telegram,login,start,finished,timeout,abandoned,...site}=normalize(await store.get('preferences',{type:'json'})||{})
   return reply({...site,live:await subscribe(store).catch(()=>null),rewards:site.rewards.filter(x=>x.active)})
  }
  if(req.method==='GET'&&!admin&&(await store.get('preferences',{type:'json'}))?.maintenance)return reply({maintenance:true,admin:false,bank:[],version:"maintenance"})
  if(req.method==='GET'&&url.searchParams.get('action')==='logo'){
    const settings=await store.get('preferences',{type:'json'})
    return reply({logo:settings?settings.logo:await store.get('logo',{type:'text'})})
  }
  if(req.method==='GET'){
    const record=await store.getWithMetadata('bank',{type:'json'})
    const uid=req.headers.get('x-profile')
    const profileCookie=uid&&/^[a-f0-9-]{36}$/i.test(uid)?'__Host-examProfile='+uid+'; Path=/; Secure; SameSite=Strict; HttpOnly; Max-Age=31536000':undefined
    return reply({admin,bank:initialBank(record),version:record?.etag??'initial'},200,profileCookie)
  }
  if(req.method!=='POST')return reply({},405)
  if(req.headers.get('x-sinaq')!=='1'||req.headers.get('origin')!==url.origin)return reply({},403)
  async function sendReport(item){
   const sent=await telegram(['⚠️ Sualda səhv bildirildi',item.title+' · #'+item.n,item.text,'İstifadəçinin qeydi: '+item.note].join('\n')).catch(()=>false)
   await update(store,'reports',rows=>rows.map(r=>r.id===item.id?{...r,sent}:r)).catch(()=>{})
   return sent
  }
  if(admin&&action==='resend'){
   const id=await req.text()
   const r=(await store.get('reports',{type:'json'})||[]).find(v=>v.id===id)
   if(!r)return reply({},404)
   return reply({ok:!!r.sent||await sendReport(r)})
  }
  if(action==='report'){
   const raw=await req.text()
   if(raw.length>3500)return reply({},413)
   const {title,text,note,n}=JSON.parse(raw)
   if(![title,text,note].every(validText)||title.length>100||text.length>2000||note.length>500||!Number.isSafeInteger(n))return reply({},400)
   const item={title,text,note,n,at:Date.now(),id:randomBytes(14).toString('hex')}
   await update(store,'reports',a=>[item,...a.filter(v=>v.text!==text||v.note!==note)].slice(0,300))
   const prefs=await store.get('preferences',{type:'json'})
   if(prefs?.reportAlerts!==false)await sendReport(item).catch(()=>{})
   return reply({ok:true})
  }
  if(admin&&action==='reports'){
   const id=await req.text()
   if(id)await update(store,'reports',a=>a.filter(v=>v.id!==id))
   return reply(await store.get('reports',{type:'json'})||[])
  }
  const privateRows=data=>{
   for(const r of [...(data.sessions||[]),...(data.attempts||[])]){
    r.group=createHmac('sha256',key).update('group/'+r.uid).digest('hex')
    delete r.uid
   }
   return data
  }
  if(admin&&action==='hideResult'){
   const id=await req.text()
   if(!/^[a-z0-9_-]{1,120}$/i.test(id))return reply({},400)
   await update(store,'hiddenResults',a=>a.includes(id)?null:[...a,id])
   return reply({ok:true})
  }
  if(admin&&action==='restrict'){
   const raw=await req.text()
   if(raw.length>1800)return reply({},400)
   const {group,message='',blocked,name=''}=JSON.parse(raw)
   if(!/^[a-f0-9]{64}$/.test(group)||typeof blocked!=='boolean'||typeof name!=='string'||typeof message!=='string')return reply({},400)
   await update(store,'restrictions',list=>{
    const rest=list.filter(v=>v.group!==group)
    return blocked?[{group,message:message.trim().slice(0,400)||defaultBlock,name:name.slice(0,80)},...rest]:rest
   })
   return reply({ok:true})
  }
  if(admin&&action==='hideSession'){
   const sid=await req.text()
   if(!/^[a-z0-9_-]{1,120}$/i.test(sid))return reply({},400)
   await update(store,'activityHidden',a=>a.includes(sid)?null:[...a,sid])
   return reply({ok:true})
  }
  if(admin&&action==='sheetPage')return reply(privateRows(await historyPage(key,await req.text())))
  if(admin&&action==='watchActivity')return reply(await subscribe(store,'admin'))
  if(admin&&action==='activity'){
   const [sessions,attempts]=await Promise.all(['sessions','attempts'].map(k=>store.get(k,{type:'json'})))
   return reply(privateRows({sessions:sessions||[],attempts:attempts||[],restrictions:await store.get('restrictions',{type:'json'})||[],hiddenResults:await store.get('hiddenResults',{type:'json'})||[],hidden:await store.get('activityHidden',{type:'json'})||[]}))
  }
  if(action==='logout')return reply({},200,cookie('',0))
  if(action==='login'||action==='setup'){
   if(!enabled)return reply({},503)
   const raw=await req.text()
   if(raw.length>1024)return reply({},400)
   const hash=(pw,salt)=>scryptSync(createHmac('sha256',key).update('pw/'+pw).digest(),salt,32,{N:32768,r:8,p:1,maxmem:67108864}).toString('hex')
   if(action==='setup'){
    const {token,password}=JSON.parse(raw)
    if(typeof password!=='string'||password.length<10||password.length>128||!password.trim())return reply({},400)
    if(typeof token!=='string'||!/^\d{10}\.[a-f0-9]{24}$/.test(token))return reply({},401)
    const [exp,proof]=token.split('.'),now=Math.floor(Date.now()/1000)
    if(+exp<now||+exp>now+190||!equal(proof,createHmac('sha256',key).update('unec-admin-v1/'+exp).digest('hex').slice(0,24)))return reply({},401)
    if(!(await store.set('used/'+exp,'1',{onlyIfNew:true})).modified)return reply({},401)
    const salt=randomBytes(24).toString('hex')
    await store.setJSON('admin-v2',{salt,hash:hash(password,salt)})
    return reply({},200,cookie('',0))
   }
   if(!auth||raw.length>128||!equal(hash(raw,auth.salt),auth.hash))return reply({},401)
   const expiry=Date.now()+3600000
   return reply({},200,cookie(expiry+'.'+sign(expiry),3600))
  }
  if(admin&&action==='prefs'){
   let delivered
   const raw=await req.text()
   if(raw.length>3600000)return reply({},413)
   if(raw){
    const input=JSON.parse(raw)
    const prev=normalize(await store.get('preferences',{type:'json'})||{})
    const next=normalize({...prev,...input})
    next.flashAt=next.flashKey===prev.flashKey?prev.flashAt:next.flashKey?Date.now():0
    if(input.rewards&&next.rewards.length!==input.rewards.length)return reply({},400)
    await store.setJSON('preferences',next)
    if('flashKey' in input)delivered=await signal(store).catch(()=>false)
    else if(prev.maintenance!==next.maintenance||JSON.stringify(prev.rewards)!==JSON.stringify(next.rewards))await signal(store).catch(()=>false)
   }
   const c=await store.get('preferences',{type:'json'})
   return reply({...normalize(c||{logo:await store.get('logo',{type:'text'})}),delivered})
  }
  if(admin&&action==='test')return reply({ok:await telegram('✅ İmtahan paneli · Test bildirişi')})
  if(admin&&action==='history'){
   const k=await req.text()
   const keys=await store.get('versions',{type:'json'})||[]
   if(k)return keys.some(x=>x.key===k)?reply(await store.get(k,{type:'json'})):reply({},404)
   return reply(keys)
  }
  if(admin&&action==='logo'){
    const logo=await req.text()
    if(logo.length>800000||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(logo))return reply({},400)
    await store.set('logo',logo)
    return reply({})
  }
  if(!admin||action!=='save')return reply({},403)
  const raw=await req.text()
  if(Buffer.byteLength(raw)>4000000)return reply({},413)
  let bank,version
  try{
   const body=JSON.parse(raw)
   version=body.version
   if(!validText(version))throw Error()
   bank=clean(body.bank)
  }catch{return reply({},400)}
  const old=await store.getWithMetadata('bank',{type:'json'})
  if((old?.etag??'initial')!==version)return reply({},409)
  const snap=snapshot(initialBank(old),bank),k='backup/'+randomBytes(16).toString('hex')
  await store.setJSON(k,snap)
  const result=await store.setJSON('bank',bank,{metadata:{mudafie:'701'},...(version==='initial'?{onlyIfNew:true}:{onlyIfMatch:version})})
  if(result.modified){
   const keys=await store.get('versions',{type:'json'})||[]
   const {at,added,edited,removed}=snap
   await store.setJSON('versions',[{key:k,at,added,edited,count:removed.length},...keys.slice(0,11)])
   for(const v of keys.slice(11))await store.delete(v.key).catch(()=>{})
  }else await store.delete(k)
  return result.modified?reply({version:result.etag}):reply({},409)
 }catch{return reply({},500)}
}
