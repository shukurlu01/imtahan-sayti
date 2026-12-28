(()=>{
const shapes={
 tools:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
 cap:'M2 9 12 4l10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6M22 9v7',
 books:'M3 4h4v16H3zM7 4h5v16H7zM13 5l4-1 4 15-4 1z',
 menu:'M4 6h16M4 12h16M4 18h16',left:'M14 6l-6 6 6 6',
 exit:'M10 4H4v16h6M15 7l5 5-5 5M20 12H9',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 up:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',
 down:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
 plus:'M5 12h14M12 5v14',edit:'M4 16 16 4l4 4L8 20l-5 1 1-5Zm9-9 4 4',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 file:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4',
 pic:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8h.1'
}
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+shapes[k]+'"/></svg>'
document.querySelectorAll('[data-symbol]').forEach(n=>n.innerHTML=svg(n.dataset.symbol))
const small=matchMedia('(max-width:760px)'),body=document.body
let opened=!small.matches
function menu(state){
 opened=state
 const visible=opened&&!body.classList.contains('locked')
 body.classList.toggle('open',visible)
 $('#shade').hidden=!(visible&&small.matches)
 $('#sidebar').inert=!visible
 $('#burger').setAttribute('aria-expanded',String(visible))
 $('.shell').inert=visible&&small.matches
}
$('#burger').onclick=()=>{menu(!opened);if(opened&&small.matches)$('#subjectsLink').focus()}
$('#collapse').onclick=$('#shade').onclick=()=>{menu(false);$('#burger').focus()}
small.onchange=()=>menu(!small.matches)
addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&small.matches&&!modal.open)$('#collapse').click()})
$('#subjectsLink').onclick=()=>{if(small.matches)menu(false);if(admin&&!loading)home()}
function paint(){
 const night=localStorage.panelTheme!=='light'
 body.classList.toggle('dark',night)
 $('#theme').innerHTML=icon(night?'sun':'moon')
 $('#theme').title=night?'Gündüz rejimi':'Gecə rejimi'
 $('#theme').setAttribute('aria-label',$('#theme').title)
}
system.onchange=null
$('#theme').onclick=()=>{localStorage.panelTheme=body.classList.contains('dark')?'light':'dark';paint()}
paint()
const baseShow=show
show=html=>{
 body.classList.toggle('locked',!admin)
 menu(opened)
 baseShow(html)
 const tools=!!main.querySelector('#toolbox')
 for(const el of document.querySelectorAll('nav button')){
  if((el.id==='toolsLink')===tools)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 }
 if(!admin&&main.querySelector('form')){
  main.querySelector('form').insertAdjacentHTML('afterbegin','<span class="lock">'+svg('lock')+'</span>')
  const link=main.querySelector('a')
  if(link){link.innerHTML=icon('back')+'Əsas səhifə';main.querySelector('form input').placeholder='Admin kodu'}
 }
}
const action=(k,t,fn,c='')=>btn(svg(k)+t,fn,c)
const offline=!!window.previewMode
const icons={
 activity:'M3 3v18h18M7 16v-4m5 4V6m5 10V9',
 live:'M2 12h5l3-8 4 16 3-8h5',
 people:'M3 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 4 0 7m1 4q4 1 4 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 check:'M4 12l5 5L20 6',bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
}
Object.assign(shapes,icons)
const titles=['İstifadəçi aktivliyi','Canlı status','İstifadəçilər','Fənn idarəetməsi','Nəticələr','Baza yoxlayıcı','Bildirilən səhvlər','İdarəetmə alətləri']
Object.assign(shapes,{cup:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10',flag:'M5 21V3q3-2 7 0t8 0v10q-4 2-8 0t-7 0',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6'})
for(const i of [0,1,2,4,5,6]){
 const button=document.createElement('button')
 button.id='page'+i
 button.innerHTML=svg(['activity','live','people','','cup','search','flag'][i])+titles[i]
 $('nav').insertBefore(button,i<3?$('#subjectsLink'):$('#toolsLink'))
 button.onclick=()=>dashboard(i)
}
const head=t=>'<div class="heading"><h1>'+t+'</h1></div>'
function highlight(el){
 document.querySelectorAll('nav button').forEach(b=>b.removeAttribute('aria-current'))
 el.setAttribute('aria-current','page')
}
const date=v=>new Date(v).toLocaleString('az-AZ',{timeZone:'Asia/Baku'})
const duration=v=>Math.floor(v/60000)+' dəq '+Math.floor(v/1000%60)+' san'
let sheetCache=null,liveRefresh=null,watchStarted=false,liveState=offline?'Oflayn sınaq':'Qoşulur…'
function updateActivity(){
 if(!document.hidden)liveRefresh?.()
}
function displayLiveState(t){
 liveState=t
 const el=document.getElementById('liveState')
 if(el)el.textContent=t
}
async function watchActivity(){
 if(watchStarted)return
 watchStarted=true
 if(offline)return
 try{
  const channel=await request('watchActivity')
  await listenLive(channel,updateActivity,()=>{
   displayLiveState('Canlı bağlantı aktivdir')
   updateActivity()
  },()=>displayLiveState('Bağlantı kəsildi · Yenidən qoşulur…'))
 }catch{watchStarted=false;displayLiveState('Bağlantı alınmadı · Yenilə düyməsini bas')}
}
addEventListener('storage',e=>{if(offline&&e.key==='local8.live99')updateActivity()})
document.addEventListener('visibilitychange',updateActivity)


function combineRows(history,live,key){
 const rows=new Map()
 for(const v of [...history,...live]){
  const old=rows.get(v[key])
  if(!old||v.at>=old.at)rows.set(v[key],v)
 }
 return [...rows.values()].sort((a,b)=>(b.login||b.at)-(a.login||a.at))
}
async function activity6(force){
 const local=await request('activity')
 let warning=false
 if(force||!sheetCache){
  try{
   let n=0
   const all={sessions:[],attempts:[],time:Date.now()}
   do{
    const page=await request('sheetPage',String(n))
    if(page.error||!Array.isArray(page.sessions)||!Array.isArray(page.attempts))throw Error()
    all.sessions.push(...page.sessions);all.attempts.push(...page.attempts)
    n=page.next
   }while(n)
   sheetCache=all
  }catch{warning=true}
 }
 return {hiddenResults:local.hiddenResults,restrictions:local.restrictions,hidden:local.hidden,sessions:combineRows(sheetCache?.sessions||[],local.sessions,'sid'),attempts:combineRows(sheetCache?.attempts||[],local.attempts,'id'),warning}
}
function dashboard(i=0){
 if(!admin)return
 if(small.matches)menu(false)
 if(i===5){comparePaper(true);highlight($('#page5'));return}
 show('<div class="heading"><h1>'+titles[i]+'</h1><button id="reload">Yenilə</button></div><div id="feed">Yüklənir…</div>')
 highlight($('#page'+i))
 const feed=$('#feed')
 let chosen=''
 const bakuDay=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Baku',year:'numeric',month:'2-digit',day:'2-digit'}).format(t)
 const clock=t=>new Date(t).toLocaleTimeString('az-AZ',{timeZone:'Asia/Baku',hour12:false})
 if(i===2||i===4||i===1)feed.className='adaptive'
 if(i===1)feed.classList.add('liveScores')
 if(i===0){
  feed.className='daily'
  feed.insertAdjacentHTML('beforebegin','<div class="flex dayFilter"><label>Giriş tarixi<input type="date" id="day"></label><button id="today">Bu gün</button><small>Bakı vaxtı</small></div>')
  const dayInput=$('#day')
  dayInput.max=dayInput.value=bakuDay(Date.now())
  dayInput.onchange=()=>{chosen=dayInput.value;dayInput.value=chosen||bakuDay(Date.now());feed.dataset.page=0;load()}
  $('#today').onclick=()=>{chosen='';dayInput.max=dayInput.value=bakuDay(Date.now());feed.dataset.page=0;load()}
 }
 let busy=false,queued=false
 async function load(force=false){
  if(!feed.isConnected)return
  if(busy){queued=true;return}
  busy=true
  try{
   if(i===6){
    const reports=await request('reports')
    const reportStatus=r=>offline?'Oflayn sınaq':r.sent===true?'Telegram-a göndərildi':r.sent===false?'Telegram-a göndərilmədi':'Telegram göndərişi yoxdur'
    feed.innerHTML=reports.map((r,j)=>`<section class="card"><strong>${esc(r.title)} · #${Number(r.n)}</strong><p>${esc(r.text)}</p><p class="bad">${esc(r.note)}</p><small>${date(r.at)} · ${reportStatus(r)}</small><div class="flex">${!offline&&r.sent===false?'<button data-retry="'+j+'">Yenidən göndər</button>':''}<button data-edit="${j}">Sualı aç</button><button data-done="${j}">Həll edildi</button></div></section>`).join('')||'<p class="panel empty">Hələ səhv bildirilməyib.</p>'
    feed.querySelectorAll('[data-retry]').forEach(b=>b.onclick=async()=>{
     b.disabled=true
     try{if(!(await request('resend',reports[b.dataset.retry].id)).ok)alert('Bot tokenini və söhbət ID-sini yoxla.');await load()}catch(err){alert(err.message)}finally{b.disabled=false}
    })
    feed.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
     const r=reports[b.dataset.edit],index=subjects.findIndex(s=>s.name===r.title),n=subjects[index]?.qs.findIndex(q=>q.text===r.text)
     if(index<0||n<0)return alert('Sual dəyişdirilib və ya silinib.')
     id=index;editQ(n)
    })
    feed.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>ask('Bildiriş siyahıdan silinsin?','Sil',async()=>{try{await request('reports',reports[b.dataset.done].id);load()}catch(e){alert(e.message)}}))
    return
   }
   if(i===0&&!chosen)$('#day').max=$('#day').value=bakuDay(Date.now())
   const {sessions,attempts,warning,hidden=[],hiddenResults=[],restrictions=[]}=(offline||i===1)?await request('activity'):await activity6(force)
   const omit=new Set(hidden), day=chosen||bakuDay(Date.now())
   const visible=i===0?sessions.filter(s=>!omit.has(s.sid)&&bakuDay(s.login)===day):sessions
   const users=new Map(),active=new Map(),links=new Map(),byGroup=new Map()
   for(const s of sessions){
    if(!byGroup.has(s.group))byGroup.set(s.group,[])
    byGroup.get(s.group).push(s)
    if(s.state==='active'&&(s.live99||Date.now()-s.at<90000)&&(!active.has(s.group)||active.get(s.group).at<s.at))active.set(s.group,s)
   }
   for(const s of visible){
    if(!users.has(s.group))users.set(s.group,{...s,ms:0,count:0})
    const u=users.get(s.group);u.ms+=s.visibleMs;u.count++
   }
   for(const a of attempts){
    const sid=a.sid||byGroup.get(a.group)?.find(s=>s.login<=a.start&&a.start<=s.at+90000)?.sid
    if(!sid)continue
    if(!links.has(sid))links.set(sid,[])
    links.get(sid).push(a)
   }
   const banned=new Map(restrictions.map(b=>[b.group,b]))
   const people=[...users.values()]
   for(const b of restrictions)if(!users.has(b.group))people.push({...b,ms:0,count:0})
   const platform=u=>[u.device,u.os].filter(Boolean).join(' · ')||'Məlum deyil'
   const erased=new Set(hiddenResults)
   const done=attempts.filter(a=>!erased.has(a.id)&&['finished','timeout'].includes(a.status)).sort((a,b)=>b.correct/b.total-a.correct/a.total||b.at-a.at)
   const score=a=>['finished','timeout'].includes(a.status)?a.correct+' / '+a.total+' · '+Math.round(100*a.correct/a.total)+'%':a.status==='abandoned'?'Yarımçıq':'Davam edir'
   const rows=i===4?done.map((a,j)=>[j+1,a.name,a.title,a.correct,a.wrong,a.blank,Math.round(100*a.correct/a.total)+'%',date(a.at)]):
    i===2?people.map(u=>[u.name,platform(u),u.login?date(u.login):'—',u.count,duration(u.ms),banned.has(u.group)?'Bloklanıb':active.has(u.group)?'Aktiv':'Oflayn']):
    i===1?[...active.values()].sort((a,b)=>b.login-a.login).map(s=>{
     const latest=(links.get(s.sid)||[]).reduce((a,b)=>!a||b.start>a.start?b:a,null)
     const q=latest?.status==='progress'?latest:null
     return [s.name,q?.title??'İmtahanda deyil',q?.correct??'—',q?.wrong??'—',q?.blank??'—',duration(s.visibleMs),platform(s),date(s.login),date(s.at)]
    }):
    visible.map(s=>{
     const list=links.get(s.sid)||[]
     return [s.name,platform(s),clock(s.login),list.length?list.map(a=>a.title).join('\n'):'İmtahana girməyib',duration(s.visibleMs),list.length?list.map(score).join('\n'):'—']
    })
   const cols=[['Ad','Cihaz / OS','Giriş saatı','İmtahan','Saytda müddət','Nəticə',''],['Ad','İmtahan','Düzgün','Səhv','Boş','Müddət','Cihaz / OS','Giriş','Son aktivlik'],['Ad','Cihaz / OS','Son giriş','Giriş sayı','Müddət','Status',''],[],['Yer','Ad','Fənn','Düzgün','Səhv','Boş','Nəticə','Tarix','']][i]
   const metrics=[['people','İstifadəçilər',users.size],['live','İndi aktiv',active.size],['check','Günlük giriş sayı',visible.length],['clock','Orta müddət',visible.length?duration(visible.reduce((n,s)=>n+s.visibleMs,0)/visible.length):'—']]
   const status=i===1?'<p class="note">'+'<span id="liveState">'+liveState+'</span> · Son yenilənmə '+clock(Date.now())+'</p>':offline?'<p class="note">Oflayn sınaq · Yalnız bu brauzerdəki qeydlər</p>':warning?'<p class="bad">Google Sheets yenilənmədi. Mövcud qeydlər göstərilir.</p>':'<p class="note">Google Sheets · '+date(sheetCache.time)+'</p>'
   feed.innerHTML=(i===0?'<div class="stats metrics">'+metrics.map(([ic,t,v])=>'<section><i>'+svg(ic)+'</i><div>'+t+'<b>'+v+'</b></div></section>').join('')+'</div>':'')+
    '<section class="panel"><h2>'+(['Aktivlik tarixçəsi','Aktiv istifadəçilər','İstifadəçi siyahısı','','İmtahan sıralaması'][i])+'</h2><div class="tableBox"><table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>'+
    (!rows.length?'<div class="blank">'+svg(['activity','live','people','','cup'][i])+'<h3>'+(i===0?'Bu tarixdə giriş yoxdur':'Hələ məlumat yoxdur')+'</h3></div>':'')+'</section>'+status+'<p class="note">Bakı vaxtı · Giriş və çıxış zamanı siyahı avtomatik yenilənir.</p>'
   const nav=document.createElement('div')
   nav.className='flex';nav.hidden=rows.length<=50
   nav.innerHTML='<button>Əvvəlki</button><span></span><button>Növbəti</button>'
   feed.querySelector('.panel').after(nav)
   const [prev,label,next]=nav.children
   function page(p){
    const max=Math.max(1,Math.ceil(rows.length/50))
    p=Math.max(0,Math.min(p,max-1));feed.dataset.page=p
    function controls(j){
     if(i===2){
      const u=people[j],ban=banned.get(u.group)
      return '<td><button class="'+(ban?'edit':'erase')+'" data-person="'+j+'">'+(ban?'Bloku aç':'Blokla')+'</button></td>'
     }
     return i===0||i===4?'<td><button class="erase" data-row="'+j+'">'+svg('bin')+'Sil</button></td>':''
    }
    feed.querySelector('tbody').innerHTML=rows.slice(p*50,p*50+50).map((r,j)=>'<tr>'+r.map((v,k)=>'<td data-title="'+cols[k]+'">'+esc(v)+'</td>').join('')+controls(p*50+j)+'</tr>').join('')
    feed.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{
     const person=people[+b.dataset.person],group=person.group
     const apply=async(blocked,message='')=>{
      try{await request('restrict',JSON.stringify({group,name:person.name,blocked,message}));modal.close();await load()}
      catch(e){alert(e.message)}
     }
     if(banned.has(group))return ask(person.name+' üçün giriş qadağası götürülsün?','Bloku aç',()=>apply(false))
     modal.innerHTML='<form><h2>'+esc(person.name)+' · Girişi blokla</h2><p>Qadağa bu istifadəçinin brauzer profilinə tətbiq olunur.</p><label>İstifadəçiyə göstəriləcək mesaj<textarea rows="4" maxlength="400" placeholder="Sayta girişiniz məhdudlaşdırılıb. Ətraflı məlumat üçün administratorla əlaqə saxlayın."></textarea></label><p>Boş saxlasan, standart mesaj görünəcək.</p><div class="flex"><button type="button">Ləğv et</button><button class="primary">Blokla</button></div></form>'
     modal.querySelector('button').onclick=()=>modal.close()
     modal.querySelector('form').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('.primary');btn.disabled=true;await apply(true,e.target.querySelector('textarea').value);btn.disabled=false}
     modal.showModal()
    })
    feed.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
     const selected=+b.dataset.row
     if(i===4){
      const a=done[selected]
      return ask(a.name+' · '+a.title+' · '+date(a.at)+' nəticəsi sıralamadan silinsin? Digər cəhdlər və Google Sheets qeydləri saxlanılacaq.','Sil',async()=>{
       try{await request('hideResult',a.id);await load()}catch(e){alert(e.message)}
      })
     }
     const s=visible[selected]
     ask(s.name+' · '+date(s.login)+' tarixli giriş aktivlik siyahısından silinsin? İmtahan nəticələri və Google Sheets qeydləri saxlanılacaq.','Sil',async()=>{
      try{await request('hideSession',s.sid);await load()}catch(e){alert(e.message)}
     })
    })
    label.textContent=(p+1)+' / '+max
    prev.disabled=p===0;next.disabled=p===max-1
    prev.onclick=()=>{page(p-1);jump()};next.onclick=()=>{page(p+1);jump()}
   }
   page(force?0:Number(feed.dataset.page||0))
  }catch(e){feed.textContent=e.message}finally{
   busy=false
   if(queued){queued=false;load()}
  }
 }
 liveRefresh=i<=2?()=>{if(feed.isConnected)load()}:null
 if(liveRefresh)watchActivity()
 $('#reload').onclick=()=>{if(liveRefresh)watchActivity();load(true)}
 load()
}
window.dashboard=dashboard
$('.brand').onclick=e=>{e.preventDefault();dashboard()}
function toolsPage(){
 if(!admin)return
 if(small.matches)menu(false)
 const section=(t,body)=>'<section class="panel settings"><h2>'+t+'</h2><div class="inside">'+body+'</div></section>'
 const toggle=(k,t)=>`<label class="switch"><span>${t}</span><input type="checkbox" name="${k}"></label>`
 const photo=(k,t)=>`<div class="photo"><img alt="" hidden><label class="upload">${svg('pic')}${t}<input type="file" accept="image/jpeg,image/png,image/webp" id="${k}"></label><button type="button" data-clear="${k}">Sıfırla</button></div>`
 const saveBtn='<button class="primary">Yadda saxla</button>'
 const actions='<div class="flex"><button type="button" id="scan">'+svg('check')+'Bazanı yoxla</button><button type="button" id="trash">'+svg('bin')+'Zibil qutusu</button><button type="button" id="history">'+svg('clock')+'Dəyişiklik tarixçəsi</button></div>'
 show(head('İdarəetmə alətləri')+`<form id="toolbox"><fieldset disabled>
 ${section('Sayt parametrləri',`<label>Saytın adı<input name="title" maxlength="80" required></label><div class="pair">${photo('logo','Loqonu dəyiş')}${photo('bg','Arxa fonu dəyiş')}</div>
 <div class="toggles">${toggle('snow','Qar')+toggle('animals','Heyvanlar')+toggle('santa','Şaxta baba')+toggle('maintenance','Texniki xidmət')}</div>
 <label id="serviceField" hidden>Texniki xidmət mesajı<textarea rows="3" maxlength="400" name="serviceText" placeholder="Sayt müvəqqəti bağlıdır. Bir qədər sonra yenidən yoxla."></textarea><small>Boş saxlasan, standart mesaj göstəriləcək.</small></label>
 <label>Elanın arxa fonu<select name="tone"><option value="blue">Gecə mavisi</option><option value="mint">Zümrüd</option><option value="purple">Bənövşəyi</option><option value="amber">Kəhrəba</option></select></label>
 <label>Daimi elan<textarea name="notice" rows="2" maxlength="500" placeholder="Elanı silmək üçün sahəni boş saxla"></textarea></label>${saveBtn}`)}
 ${section('Müvəqqəti anons',`<label>Anonsun mətni<textarea name="flash" maxlength="300" rows="2" placeholder="Mesajını yaz"></textarea></label><label>Görünmə müddəti (saniyə)<input type="number" name="seconds" min="3" max="60" required></label><p>Anons hazırda açıq səhifələrə göndərilir. Mesaj seçdiyin müddətdən sonra avtomatik bağlanır.</p><div class="flex"><button class="primary" id="announce">Anonsu göndər</button><button id="endFlash">Anonsu dayandır</button></div>`)}
 ${section('İmtahan parametrləri','<label>Vaxtlı imtahanın müddəti (dəqiqə)<input name="minutes" type="number" min="1" max="360" required></label>'+toggle('review','Nəticədən sonra cavabların təhlilini göstər')+saveBtn)}
 ${section('Nəticə mesajları',`<p>İmtahan bitəndə ekrandakı faizə uyğun mesaj 5 saniyə görünür. Hər iki hədd daxildir. Aktiv aralıqlar üst-üstə düşməməlidir.</p><div id="ranges95"></div>
 <div class="flex"><button type="button" id="add95">+ Aralıq əlavə et</button><button class="primary" id="save95" formnovalidate>Təsdiqlə</button></div><p role="status" id="rangeInfo"></p>`)}
 ${section('Baza alətləri',actions+'<p>Təkrar, natamam və cavabsız sualları yoxla. Hər dəyişiklikdən əvvəl sual bankının surəti saxlanılır. Son '+(offline?3:12)+' nüsxə əlçatandır.</p><div class="flex"><button type="button" id="export">'+svg('down')+'Ehtiyat nüsxə</button><label class="upload">'+svg('up')+'Bankı bərpa et<input id="restore" type="file" accept=".json,.js"></label></div>')}
 ${section('Telegram bildirişləri',toggle('reportAlerts','Səhv bildirişlərini Telegram-a göndər')+toggle('telegram','Giriş və imtahan bildirişləri')+'<div class="toggles">'+toggle('login','Sayta giriş')+toggle('start','İmtahana başlama')+toggle('finished','İmtahanı bitirmə')+toggle('timeout','Vaxtın bitməsi')+toggle('abandoned','Yarımçıq saxlama')+'</div><div class="flex">'+saveBtn+'<button type="button" id="test">Test bildirişi göndər</button></div><p id="testMsg"></p>')}
 </fieldset></form>`)
 const f=$('#toolbox'),fields=f.elements
 const flash=t=>{const el=document.createElement('div');el.className='toast';el.role='status';el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),3500)}
 let config
 const ranges=$('#ranges95')
 function addRange(r={min:80,max:100,active:false,text:''}){
  if(ranges.children.length>=101)return
  const row=document.createElement('div')
  row.className='range95'
  row.innerHTML=`<div class="pair"><label>Minimum (%)<input type="number" min="0" max="100" class="lower"></label><label>Maksimum (%)<input type="number" min="0" max="100" class="upper"></label></div><label>Mesaj<textarea maxlength="250" rows="2" placeholder="Təbriklər! Əla nəticə göstərdin."></textarea></label><div class="flex"><label class="switch"><span>Aktivləşdir</span><input type="checkbox"></label><button type="button">Sil</button></div>`
  row.querySelector('.lower').value=r.min
  row.querySelector('.upper').value=r.max
  row.querySelector('textarea').value=r.text
  row.querySelector('[type=checkbox]').checked=r.active
  row.querySelector('button').onclick=()=>{row.remove();$('#rangeInfo').textContent='Silmək üçün dəyişikliyi təsdiqlə.'}
  ranges.append(row)
 }
 $('#add95').onclick=()=>addRange({min:'',max:''})
 const preview=k=>{
  const img=$('#'+k).closest('.photo').querySelector('img')
  img.hidden=!config[k];if(config[k])img.src=config[k];else img.removeAttribute('src')
 }
 request('prefs').then(c=>{
  if(!f.isConnected)return
  config=c
  if(c.rewards?.length)c.rewards.forEach(addRange);else addRange()
  for(const x of f.querySelectorAll('[name]'))if(x.type==='checkbox')x.checked=c[x.name];else x.value=c[x.name]
  fields.maintenance.onchange=()=>$('#serviceField').hidden=!fields.maintenance.checked
  fields.maintenance.onchange()
  preview('logo');preview('bg');f.querySelector('fieldset').disabled=false
 }).catch(e=>flash(e.message))
 for(const k of ['logo','bg']){
  const input=$('#'+k)
  input.onchange=async()=>{
   const file=input.files[0];input.value=''
   if(!file)return
   f.querySelector('fieldset').disabled=true
   try{
    if(file.size>12000000)throw Error()
    const img=await createImageBitmap(file),canvas=document.createElement('canvas')
    const scale=Math.min(1,(k==='logo'?440:1920)/Math.max(img.width,img.height))
    canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale)
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
    const data=canvas.toDataURL('image/webp',.83)
    if(data.length>1700000)throw Error()
    config[k]=data;preview(k)
   }catch{flash('Daha kiçik PNG, JPG və ya WebP şəkli seç.')}
   finally{f.querySelector('fieldset').disabled=false}
  }
  f.querySelector('[data-clear="'+k+'"]').onclick=()=>{config[k]='';preview(k)}
 }
 f.onsubmit=async e=>{
  e.preventDefault()
  const mode=e.submitter?.id
  const outgoing={}
  if(mode==='save95'){
   outgoing.rewards=[]
   const warn=(el,text)=>{$('#rangeInfo').textContent=text;el.focus()}
   for(const row of ranges.children){
    const lo=row.querySelector('.lower'),hi=row.querySelector('.upper'),msg=row.querySelector('textarea')
    const min=lo.valueAsNumber,max=hi.valueAsNumber,text=msg.value.trim(),active=row.querySelector('[type=checkbox]').checked
    if(!Number.isInteger(min)||!Number.isInteger(max)||min<0||max>100||min>max)return warn(lo,'0–100 arasında düzgün tam ədəd aralığı seç.')
    if(active&&!text)return warn(msg,'Aktiv aralıq üçün mesaj yaz.')
    if(active&&outgoing.rewards.some(x=>x.active&&min<=x.max&&max>=x.min))return warn(lo,'Aktiv aralıqlar üst-üstə düşür.')
    outgoing.rewards.push({min,max,text,active})
   }
  }else
  if(e.submitter?.id==='announce'){
   if(!fields.flash.value.trim()){fields.flash.focus();return}
   outgoing.flash=fields.flash.value.trim();outgoing.seconds=fields.seconds.value;outgoing.flashKey=crypto.randomUUID();outgoing.flashAt=Date.now()
  }else if(e.submitter?.id==='endFlash'){
   outgoing.flash='';outgoing.flashKey='';outgoing.flashAt=0
  }else {
   outgoing.logo=config.logo;outgoing.bg=config.bg
   for(const x of f.querySelectorAll('[name]'))if(!['flash','seconds'].includes(x.name))outgoing[x.name]=x.type==='checkbox'?x.checked:x.value
  }
  f.querySelector('fieldset').disabled=true
  try{
   const saved=await request('prefs',JSON.stringify(outgoing))
   config={...saved,logo:config.logo,bg:config.bg}
   if(mode==='endFlash')fields.flash.value=''
   if(offline)try{localStorage.setItem('live96',crypto.randomUUID())}catch{}
   if(saved.delivered===false){flash('Canlı siqnal göndərilmədi. Yenidən cəhd et.');return}
   if(mode==='save95')$('#rangeInfo').textContent='Yadda saxlanıldı. Aktiv aralıqların sayı — '+saved.rewards.filter(r=>r.active).length
   flash(mode==='announce'?'Anons göndərildi':mode==='endFlash'?'Anons dayandırıldı':offline?'Parametrlər bu brauzerdə saxlanıldı':'Parametrlər yadda saxlanıldı')
  }
  catch(err){flash(err.message)}finally{f.querySelector('fieldset').disabled=false}
 }
 $('#test').onclick=async()=>{
  const msg=$('#testMsg')
  if(offline){msg.textContent='Oflayn rejimdə Telegram-a mesaj göndərilmir.';return}
  try{msg.textContent=(await request('test')).ok?'Test göndərildi.':'Bot tokenini və söhbət ID-sini Netlify-da yoxla.'}catch(e){msg.textContent=e.message}
 }
 $('#export').onclick=download;$('#restore').onchange=e=>restore(e.target)
 $('#scan').onclick=scanBank
 $('#history').onclick=()=>archive(false);$('#trash').onclick=()=>archive(true)
}
$('#toolsLink').onclick=toolsPage
function toolView(title,html){
 show('<div id="toolbox"><button id="toolBack" class="link">'+svg('left')+'Alətlərə qayıt</button>'+head(title)+html+'</div>')
 $('#toolBack').onclick=toolsPage
}
function scanBank(){
 const reports=[]
 subjects.forEach((s,j)=>{
  const seen=new Map()
  s.qs.forEach((q,i)=>{
   const issues=[],k=String(q.text||'').toLocaleLowerCase('az').replace(/\s+/g,' ').trim(),opts=q.options||[]
   if(seen.has(k))issues.push('Təkrar · #'+seen.get(k));else seen.set(k,q.pdfNo||i+1)
   if(!k||opts.length<2||opts.length>5||opts.some(v=>!v.trim())||new Set(opts).size!==opts.length)issues.push('Natamam və ya təkrar variant')
   if(!Number.isInteger(q.correct)||!opts[q.correct])issues.push('Cavab yoxdur')
   if(issues.length)reports.push(`<div class="row subject"><div><b>${esc(s.name)} · #${Number(q.pdfNo)||i+1}</b><p>${esc(k)}</p><strong class="bad">${issues.join(' · ')}</strong></div><button onclick="id=${j};editQ(${i})">Redaktə et</button></div>`)
  })
 })
 toolView('Baza yoxlaması','<section class="panel"><h2>'+reports.length+' problemli sual</h2>'+reports.join('')+'</section>')
}
async function archive(trash){
 toolView(trash?'Zibil qutusu':'Dəyişiklik tarixçəsi','<section class="panel" id="archive"><p class="empty">Yüklənir…</p></section>')
 const box=$('#archive')
 try{
  const keys=await request('history')
  box.innerHTML=''
  const row=(title,note,label,act)=>{
   const div=document.createElement('div')
   div.className='row subject'
   div.innerHTML='<div><b>'+esc(title)+'</b><p>'+esc(note)+'</p></div><button>'+label+'</button>'
   div.querySelector('button').onclick=act;box.append(div)
  }
  const seen=new Set()
  for(const v of keys){
   const when=new Date(v.at).toLocaleString('az-AZ',{timeZone:'Asia/Baku'})
   if(!trash){
    row(when,'Əlavə edilib '+v.added+' · Redaktə '+v.edited+' · Silinib '+v.count,'Geri qaytar',()=>ask('Bütün sual bankı bu dəyişiklikdən əvvəlki vəziyyətə qayıtsın?','Bərpa et',async()=>{
     try{const old=await request('history',v.key);subjects=markSources(old.bank);if(await save())archive(false)}catch(e){alert(e.message)}
    }))
   }else if(v.count){
    const old=await request('history',v.key)
    for(const {name,q,i} of old.removed){
     const s=subjects.find(x=>x.name===name),k=JSON.stringify([name,q.text,q.options,q.correct])
     if(seen.has(k)||s?.qs.some(x=>JSON.stringify([name,x.text,x.options,x.correct])===k))continue
     seen.add(k)
     row(name+' · #'+(q.pdfNo||i+1)+' · '+when,q.text,'Bərpa et',()=>ask('Sual yenidən fənnə əlavə edilsin?','Bərpa et',async()=>{
      if(!s)subjects.push({name,qs:[q]});else s.qs.splice(Math.min(i,s.qs.length),0,q)
      if(await save())archive(true)
     }))
    }
   }
  }
  if(!box.children.length)box.innerHTML='<p class="empty">Hələ qeyd yoxdur.</p>'
 }catch(e){box.textContent=e.message}
}
home=()=>{
 if(!admin)return adminLogin()
 show(`<div class="heading"><h1>Fənn idarəetməsi</h1>${action('plus','Fənn əlavə et','importPaper()','primary')}</div>
 <section class="panel"><h2>Fənn sayı <span class="counter">${subjects.length}</span></h2>
 ${subjects.map((s,i)=>`<div class="entry row subject"><strong>${svg('books')}${esc(s.name)}</strong>${action('edit','Redaktə et','selectSubject('+i+',true)','edit')}</div>`).join('')||'<p class="empty">Hələ fənn yoxdur.</p>'}</section>`)
}
editor=()=>{
 if(!admin)return
 const s=subject()
 show(back('home()')+`<div class="heading"><h1>${esc(s.name)}</h1><div class="flex">${btn('Adı dəyiş','editSubject('+id+')')}${btn('Fənni sil','removeItem(-1)','bad')}</div></div>
 <div class="bar flex">${action('plus','Sual əlavə et','editQ(-1)','primary')}${action('up','PDF və ya Word yüklə','importPaper('+id+', "doc")'.replace(/"/g,"'"))}${action('file','JS yüklə',"importPaper("+id+",'js')")}${action('list','Sənədlə müqayisə et','comparePaper()')}</div>
 <section class="panel"><h2>Ümumi sual sayı <span class="counter">${s.qs.length}</span></h2>
 ${s.qs.map((q,i)=>`<div class="row item questionLine"><div>${i+1}. ${esc(q.text)} ${sourceLabel(q)}</div>${btn('Redaktə et','editQ('+i+')')}${btn('Sil','removeItem('+i+')','bad link')}</div>`).join('')||'<p class="empty">Hələ sual yoxdur.</p>'}</section>`)
}
menu(opened)
if(admin)dashboard()
if(localFile)show(card('<h2>Admin girişi</h2><p>Giriş üçün Netlify serveri lazımdır.</p><a class="link" href="https://unec-imtahan.netlify.app/idare.html">Canlı idarə panelini aç →</a>'))
})()
