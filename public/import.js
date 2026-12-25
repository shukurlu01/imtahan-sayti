'use strict'
function parseQuestions(text){
 const rows=[],key=new Map(),warnings=[]
 let q,answerList=false
 const add=(n,letter)=>{
  const i=letter.toUpperCase().charCodeAt(0)-65
  key.set(n,key.has(n)&&key.get(n)!==i?-2:i)
 }
 for(let line of text.replace(/\r/g,'\n').split('\n')){
  line=line.replace(/\s+/g,' ').trim()
  if(!line)continue
  if(/^(?:cavablar|cavab açarı|düzgün cavablar|answer key)\b/iu.test(line)||/^cavab açarı/iu.test(line))answerList=true
  if(answerList){
   for(const m of line.matchAll(/(\d+)\s*[.):-]?\s*([A-E])\b/gi))add(+m[1],m[2])
   continue
  }
  const start=line.match(/^(?:sual\s*№?\s*|#)?(\d{1,6})\s*[.):–-](?!\d)\s*(.*)$/iu)
  if(start){
   q={pdfNo:+start[1],text:start[2],options:[],correct:-1,marks:[],problem:''}
   rows.push(q);continue
  }
  if(!q)continue
  let ans=line.match(/^(?:(?:düzgün\s+)?cavab|answer)\s*[:–-]?\s*([A-E])[.)]?$/iu)
  if(ans){add(q.pdfNo,ans[1]);continue}
  const match=line.match(/^([√✓✔☑*+]?)\s*(?:\(?([A-E])[.)\-:]|[•●○☐▪◦]|-(?=\s))\s*(.*)$/i)
  if(match||/^[√✓✔☑*+]\s*/.test(line)){
   let value=match?match[3]:line.slice(1)
   if(match?.[2]&&match[2].toUpperCase()!=='ABCDE'[q.options.length])q.problem='Variantların sırasını yoxla'
   if(match?.[1]||(!match&&line)||/^[√✓✔☑*]|[√✓✔☑*]$/.test(value))q.marks.push(q.options.length)
   q.options.push(value.replace(/^[•√✓✔☑*]\s*|\s*[√✓✔☑*]$/g,'').trim())
  }else if(q.options.length)q.options[q.options.length-1]+=' '+line
  else q.text+=' '+line
 }
 const seen=new Set()
 rows.forEach((r,i)=>{
  r.text=r.text.trim()
  r.options=r.options.map(s=>s.trim())
  if(key.has(r.pdfNo))r.marks.push(key.get(r.pdfNo))
  if(new Set(r.marks).size===1&&r.marks[0]>=0&&r.marks[0]<r.options.length)r.correct=r.marks[0]
  if(!r.pdfNo||seen.has(r.pdfNo))r.problem='Sual nömrəsini yoxla'
  seen.add(r.pdfNo)
  if(i&&r.pdfNo!==rows[i-1].pdfNo+1)warnings.push('#'+rows[i-1].pdfNo+' → #'+r.pdfNo)
  if(!r.text||r.options.length<2||r.options.length>5||!r.options.every(Boolean)||new Set(r.options).size!==r.options.length)r.problem='Sualı və 2–5 fərqli variantı yoxla'
 })
 return {rows,warnings}
}
async function readPaper(file,progress){
 if(!file||file.size>25*1024*1024)throw Error('25 MB-dan kiçik fayl seç.')
 const data=new Uint8Array(await file.arrayBuffer())
 if(/\.pdf$/i.test(file.name)){
  const pdf=await import('./vendor/pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs'
  const doc=await pdf.getDocument({data,isEvalSupported:false,disableFontFace:true}).promise
  const lines=[]
  try{
   if(doc.numPages>600)throw Error('PDF-i 600 səhifədən kiçik hissələrə böl.')
   for(let n=1;n<=doc.numPages;n++){
    progress(n+' / '+doc.numPages+' səhifə')
    const page=await doc.getPage(n)
    const {items}=await page.getTextContent()
    lines.push(items.map(t=>t.str+(t.hasEOL?'\n':'')).join(''))
    page.cleanup()
   }
  }finally{await doc.destroy()}
  return lines.join('\n')
 }
 if(!/\.docx$/i.test(file.name))throw Error('PDF və ya Word (.docx) seç. Köhnə .doc faylını Word-də .docx kimi saxla.')
 const {unzipSync}=await import('./vendor/zip.mjs')
 let total=0
 const parts=unzipSync(data,{filter:f=>{
  if(!/^word\/(document|numbering)\.xml$/.test(f.name))return false
  total+=f.originalSize
  if(total>20*1024*1024)throw Error('Word sənədini hissələrə böl.')
  return true
 }})
 const xml=name=>new DOMParser().parseFromString(new TextDecoder().decode(parts['word/'+name+'.xml']),'application/xml')
 const all=(x,n)=>Array.from(x?.getElementsByTagNameNS('*',n)||[])
 const attr=(x,n='val')=>x?.getAttributeNS(x.namespaceURI,n)
 const one=(x,n)=>all(x,n)[0]
 const doc=xml('document'),nums=xml('numbering'),formats=new Map(),counts=new Map()
 for(const inst of all(nums,'num')){
  const root=all(nums,'abstractNum').find(x=>attr(x,'abstractNumId')===attr(one(inst,'abstractNumId')))
  for(const level of all(root,'lvl'))formats.set(attr(inst,'numId')+'/'+attr(level,'ilvl'),[attr(one(level,'numFmt')),Number(attr(one(level,'start')))||1])
 }
 const lines=[]
 for(const p of all(doc,'p')){
  let text=all(p,'*').map(x=>x.localName==='t'?x.textContent:x.localName==='br'?'\n':x.localName==='tab'?' ':'').join('').trim()
  if(!text)continue
  const num=one(p,'numPr')
  if(num){
   const id=attr(one(num,'numId'))+'/'+(attr(one(num,'ilvl'))||'0')
   const [fmt,start]=formats.get(id)||[]
   const idx=counts.get(id)??start
   if(fmt==='decimal'){text=idx+'. '+text;counts.clear();counts.set(id,idx+1)}
   else if(/Letter/.test(fmt)){text=String.fromCharCode(64+idx)+') '+text;counts.set(id,idx+1)}
   else if(fmt==='bullet'&&!/^[√✓✔☑•]/.test(text))text='• '+text
  }
  lines.push(text)
 }
 return lines.join('\n')
}
function importPaper(index=-1){
 if(!admin)return
 const current=index<0?null:subjects[index]
 show(card(back(current?'editor()':'home()')+`<h2>PDF və ya Word-dən əlavə et</h2>
 <label>Fənn<input id="paperName" maxlength="100" ${current?'readonly':''} value="${esc(current?.name||'')}"></label>
 <label>Sənəd seç<input id="paperFile" type="file" accept=".pdf,.docx"></label>
 <p id="readState" role="status">Fayl brauzerdə oxunur. Yalnız təsdiqlədiyin suallar yayımlanır.</p>
 <details id="paperDetails"><summary>Mətni yoxla və düzəlt</summary>
 <p>Hər sualı nömrə ilə başla (1. və ya 1)). Hər variantı ayrıca sətirdə A), B) və ya • ilə yaz. Düzgün variantın əvvəlinə √ qoy və ya sualın sonunda ayrıca “Cavab: B” yaz. Sonda “Cavablar” bölməsi də ola bilər (1-B, 2-C).</p>
 <textarea rows="10" id="sourceText" aria-label="Sənədin mətni"></textarea>
 <button id="reparse">Mətni yenidən oxu</button></details>
 <section id="reviewPaper"></section>`))
 const input=$('#paperFile'),title=$('#paperName'),info=$('#readState'),src=$('#sourceText'),view=$('#reviewPaper'),details=$('#paperDetails')
 let rows=[],warnings=[],page=0,errorsOnly=false
 const sig=q=>JSON.stringify([q.text,...q.options.slice().sort()]).replace(/\s+/g,'')
 const existing=new Set((current?.qs||[]).map(sig))
 const error=q=>!q.skip&&(q.problem||q.correct<0)
 function load(){
  const data=parseQuestions(src.value)
  rows=data.rows;warnings=data.warnings;page=0;errorsOnly=false
  const seen=new Set(existing)
  for(const q of rows){
   q.skip=seen.has(sig(q));seen.add(sig(q))
  }
  if(!rows.length){
   view.innerHTML='';details.open=true
   info.textContent=src.value.trim()?'Nömrələnmiş sual tapılmadı. Mətni aşağıda düzəlt.':'Mətn tapılmadı. Skan edilmiş faylı əvvəlcə mətnə çevir.'
   return
  }
  details.open=false
  info.textContent=rows.length+' sual tapıldı. Nömrələri, variantları və cavabları yoxla.'
  render()
 }
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return
  if(!current&&!title.value.trim())title.value=file.name.replace(/\.[^.]+$/,'').slice(0,100)
  input.disabled=true;view.innerHTML='';src.value='';details.open=false
  info.textContent='Oxunur…'
  try{src.value=await readPaper(file,t=>info.textContent=t);load()}
  catch(e){info.textContent='Sənəd oxunmadı. PDF və ya DOCX faylını yoxla, yaxud mətni aşağıya yapışdır. '+e.message;details.open=true}
  finally{input.disabled=false}
 }
 src.oninput=()=>{view.innerHTML='';info.textContent='Dəyişiklikdən sonra “Mətni yenidən oxu” düyməsinə bas. Cavab seçimlərini yenidən yoxla.'}
 $('#reparse').onclick=load
 function render(){
  const bad=rows.filter(error),list=errorsOnly?bad:rows
  const count=rows.filter(q=>q.skip).length
  const last=Math.max(0,Math.ceil(list.length/8)-1)
  page=Math.min(last,page)
  view.innerHTML=`<h3>Önbaxış</h3><p>${rows.length-count-bad.length} hazır · ${bad.length} yoxlanmalı · ${count} təkrar (keçilir)</p>
  ${warnings.length?'<p class="bad">Nömrə ardıcıllığını yoxla: '+warnings.slice(0,12).join(', ')+'</p>':''}
  <div class="flex"><button id="filterRows">${errorsOnly?'Hamısını göstər':'Yoxlanmalı suallar'}</button><button id="publishRows" class="primary" ${bad.length||count===rows.length?'disabled':''}>${rows.length-count} sualı yayımla</button></div>
  <div class="row"><button id="prevPage" ${page?'':'disabled'}>Əvvəlki</button><strong>${page+1} / ${last+1}</strong><button id="nextPage" ${page<last?'':'disabled'}>Növbəti</button></div>
  ${list.slice(page*8,page*8+8).map((q,i)=>`<article class="paperRow"><strong>#${q.pdfNo} · ${esc(q.text)}</strong>
  ${q.skip?'<p>Təkrar sual</p>':q.problem?'<p class="bad">'+esc(q.problem)+'. Yuxarıdakı mətni düzəlt.</p>':q.correct<0?'<p class="bad">Düzgün cavabı seç</p>':''}
  ${q.options.map((o,j)=>`<label class="paperChoice"><input type="radio" name="result${i}" value="${j}" ${q.correct===j?'checked':''} ${q.skip?'disabled':''}>${'ABCDE'[j]||'?'}) ${esc(o)}</label>`).join('')}</article>`).join('')}`
  view.querySelectorAll('input').forEach(r=>r.onchange=()=>{const y=scrollY;list[page*8+Number(r.name.slice(6))].correct=Number(r.value);render();if(!errorsOnly)scrollTo(0,y)})
  $('#filterRows').onclick=()=>{errorsOnly=!errorsOnly;page=0;render()}
  $('#prevPage').onclick=()=>{page--;render()}
  $('#nextPage').onclick=()=>{page++;render()}
  $('#publishRows').onclick=()=>{
   const name=title.value.trim()
   if(!admin||!name||(!current&&subjects.some(s=>s.name.toLocaleLowerCase('az')===name.toLocaleLowerCase('az'))))return alert('Yeni fənn üçün fərqli ad yaz. Mövcud fənnə əlavə etmək üçün “Redaktə et” seç.')
   const items=rows.filter(q=>!q.skip).map(({pdfNo,text,options,correct})=>({pdfNo,text,options,correct}))
   if(!items.length||items.some(q=>!valid(q))||bad.length)return
   const next=subjects.map(s=>s===current?{...s,qs:s.qs.concat(items)}:s)
   if(!current)next.push({name,qs:items})
   if(new Blob([JSON.stringify({version,bank:next})]).size>4000000)return alert('Sual bankının ümumi həcmi 4 MB həddini keçir. Daha az sual seç.')
   ask(name+' fənninə '+items.length+' sual əlavə edilsin?'+(warnings.length?' Nömrələrdə fasilə var.':''),'Yayımla',async()=>{
    if(loading)return
    loading=true;main.inert=true
    try{
     const result=await request('save',JSON.stringify({version,bank:next}))
     version=result.version;subjects=next;home()
    }catch(e){alert(e.message+' Sənədin önbaxışı saxlanıldı.')}
    finally{main.inert=false;loading=false}
   })
  }
 }
}
