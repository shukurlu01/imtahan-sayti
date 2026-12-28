'use strict'
// Highlight boundaries survive extraction until option labels have been split.
const HL='\ue001',ENDHL='\ue002'
const cleanText=v=>String(v??'').normalize('NFC').replace(/\s+/g,' ').trim()
const letters='ABCDE'
function splitLines(text){
 const chunks=[]
 for(const raw of text.split(/\r?\n/)){
  let marked=false,s='',mask=[]
  for(let i=0;i<raw.length;i++){
   if(raw[i]===HL){marked=true;continue}
   if(raw[i]===ENDHL){marked=false;continue}
   s+=raw[i];mask.push(marked&&!/\s/.test(raw[i]))
  }
  if(!s.trim())continue
  // In bullet lists the check replaces a bullet, even inside a single text run.
  s=s.replace(/([•●○▪◦☐])\s*([•●○▪◦☐√✓✔☑✅])/gu,(_,a,b)=>' '.repeat(_.length-1)+b)
  const symbols=[...s.matchAll(/[•●○▪◦☐√✓✔☑✅]/gu)]
  if(symbols.length&&/[•●○▪◦☐]/u.test(s)&&!/^\s*[A-E][.)]/iu.test(s)){
   const positions=symbols.filter(m=>!/[√✓✔☑✅]/u.test(m[0])||
    (!/[•●○▪◦☐]\s*$/u.test(s.slice(0,m.index))&&/\S/.test(s.slice(m.index+1))&&
    !/^\s*[•●○▪◦☐]/u.test(s.slice(m.index+1)))).map(m=>m.index)
   if(positions.length>1||positions[0]>0&&/[;?]\s*$/.test(s.slice(0,positions[0]))){
    const bounds=[0,...positions,s.length]
    for(let k=1;k<bounds.length;k++){
     const a=bounds[k-1],b=bounds[k],line=cleanText(s.slice(a,b))
     if(line)chunks.push({line,highlight:mask.slice(a,b).some(Boolean)})
    }
    continue
   }
  }
  const labels=[...s.matchAll(/(?:^|\s+|(?<=[;.!?]))([✓√✔☑✅★*+]?(?:\s*)\(?[a-eA-E][)]|[✓√✔☑✅★*+]?\s*[a-eA-E][.:-](?=\s)|[•●○▪◦](?=\s))/gu)]
  const cuts=[0]
  for(const m of labels){
   const pos=m.index+m[0].length-m[1].length
   if(!s.slice(0,pos).trim())continue
   if(/^[•●○▪◦]$/.test(m[1])&&(!labels.some(t=>t.index<m.index)||/^[•●○▪◦]$/.test(s.slice(0,pos).trim())))continue
   if(/[.:-]$/.test(m[1])&&labels.length<2)continue
   if(/^(?:cavab|answer)/i.test(s.trim()))continue
   cuts.push(pos)
  }
  cuts.push(s.length)
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],line=cleanText(s.slice(a,b))
   if(line)chunks.push({line,highlight:mask.slice(a,b).some(Boolean)})
  }
 }
 return chunks
}
function validateRow(r){
 const problem=!r.text||r.options.length<2||r.options.length>5||!r.options.every(Boolean)||new Set(r.options).size!==r.options.length
 if(problem)r.problem='Sualı və 2–5 fərqli variantı yoxla'
 if(!Number.isInteger(r.correct)||r.correct<0||r.correct>=r.options.length)r.correct=-1
 return r
}
function parseQuestions(text){
 const rows=[],key=new Map(),warnings=[]
 let q,answerList=false
 const add=(n,l)=>{
  const j=letters.indexOf(l.toUpperCase())
  key.set(n,key.has(n)&&key.get(n)!==j?-2:j)
 }
 for(const {line,highlight} of splitLines(text)){
  if(/^(?:cavablar|cavab açarı|düzgün cavablar|answer key)(?:$|\s|:)/iu.test(line))answerList=true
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
  const ans=line.match(/^(?:(?:düzgün\s+)?cavab|answer)\s*[:–-]?\s*([A-E])[.)]?$/iu)
  if(ans){add(q.pdfNo,ans[1]);continue}
  const match=line.match(/^([√✓✔☑✅★*+]?)[\s\ufe0f]*(?:\(?([A-E])[.)\-:]|[•●○☐▪◦]|-(?=\s))\s*(.*)$/iu)
  if(match||/^[√✓✔☑✅★*+]/u.test(line)){
   let value=match?match[3]:line.slice(1)
   if(match?.[2]&&match[2].toUpperCase()!==letters[q.options.length])q.problem='Variantların sırasını yoxla'
   if(highlight||match?.[1]||!match||/^[√✓✔☑✅★*]|[√✓✔☑✅★*]\ufe0f?$/u.test(value))q.marks.push(q.options.length)
   q.options.push(value.replace(/^[•√✓✔☑✅★*\ufe0f]+\s*|\s*[√✓✔☑✅★*]\ufe0f?$/gu,'').trim())
  }else if(q.options.length){
   q.options[q.options.length-1]+=' '+line
   if(highlight)q.marks.push(q.options.length-1)
  }else q.text+=' '+line
 }
 const seen=new Set()
 rows.forEach((r,i)=>{
  r.text=cleanText(r.text);r.options=r.options.map(cleanText)
  // A PDF may omit embedded list glyphs entirely. Recover only five complete
  // semicolon-terminated choices, never infer a missing key from the bank.
  if(r.options.length>=2&&r.options.length<5&&!r.marks.length&&r.options.every(v=>v.endsWith(';'))){
   const pieces=r.options.flatMap(v=>v.match(/[^;]+;/g)||[]).map(cleanText)
   if(pieces.length===5&&pieces.every(v=>v.length>1)){
    r.options=pieces
    r.problem='Variant işarələri çatışmır. Beş variantın sərhədlərini yoxla.'
   }
  }
  if(key.has(r.pdfNo))r.marks.push(key.get(r.pdfNo))
  if(new Set(r.marks).size===1)r.correct=r.marks[0]
  if(!r.pdfNo||seen.has(r.pdfNo))r.problem='Sual nömrəsini yoxla'
  seen.add(r.pdfNo)
  if(i&&r.pdfNo!==rows[i-1].pdfNo+1)warnings.push('#'+rows[i-1].pdfNo+' → #'+r.pdfNo)
  validateRow(r)
 })
 return {rows,warnings}
}
async function pdfLines(page){
 const {items,styles}=await page.getTextContent()
 const view=page.getViewport({scale:Math.min(1.4,1700/Math.max(...page.view.map(Math.abs)))})
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height)
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const boxes=[]
 for(const a of await page.getAnnotations()){
  if(a.subtype!=='Highlight')continue
  const pts=a.quadPoints
  if(pts?.length&&typeof pts[0]==='number'){
   for(let j=0;j+7<pts.length;j+=8){
    const xs=[pts[j],pts[j+2],pts[j+4],pts[j+6]],ys=[pts[j+1],pts[j+3],pts[j+5],pts[j+7]]
    boxes.push([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)])
   }
  }else if(a.rect)boxes.push(a.rect)
 }
 let pixels
 try{
  await page.render({canvasContext:ctx,viewport:view,annotationMode:0}).promise
  pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
 }catch{throw Error('PDF səhifəsində rənglər oxunmadı. DOCX formatını yoxla.')}
 function colored(x,y){
  const i=4*(Math.floor(y)*canvas.width+Math.floor(x))
  const a=pixels[i],b=pixels[i+1],c=pixels[i+2]
  return Math.max(a,b,c)>140&&Math.max(a,b,c)-Math.min(a,b,c)>30
 }
 // Reconstruct baselines independently of PDF stream order and hasEOL.
 const rows=[]
 const spans=items.filter(t=>t.str?.trim())
 for(const [i,t] of spans.entries()){
  let [x,y]=view.convertToViewportPoint(t.transform[4],t.transform[5])
  const h=(t.height||Math.abs(t.transform[3])||10)*view.scale
  // A list symbol or number may be vertically centered across a wrapped paragraph.
  const next=spans[i+1]
  if(next&&/^(?:[•●○▪◦☐√✓✔☑✅\uf0b7\uf0fc\uf0fe]|(?:\d+|[A-E])[.)])$/iu.test(t.str.trim())){
   const [nx,ny]=view.convertToViewportPoint(next.transform[4],next.transform[5])
   if(nx>x&&nx-x<8*h&&Math.abs(ny-y)<3*h)y=ny
  }
  let row=rows.find(r=>Math.abs(r.y-y)<.38*Math.min(h,r.h))
  if(!row){row={y,h,spans:[]};rows.push(row)}
  row.spans.push({x,end:x+t.width*view.scale,t})
 }
 const lines=[]
 for(const row of rows.sort((a,b)=>a.y-b.y)){
 let line='',right=-Infinity
 for(const span of row.spans.sort((a,b)=>a.x-b.x)){
  const t=span.t
  if(line&&span.x-right>row.h*.12&&!/\s$/.test(line))line+=' '
  right=span.end
  const [,,,,x,y]=t.transform,h=t.height||Math.abs(t.transform[3])||10
  let out='',on=false
  ctx.font='20px '+(styles[t.fontName]?.fontFamily||'serif')
  const widths=Array.from(t.str,c=>ctx.measureText(c).width),sum=widths.reduce((a,b)=>a+b,0)||1
  let dx=0,j=0
  for(const c of t.str){
   const w=t.width*widths[j++]/sum,px=x+dx+w/2,py=y+h*.35
   dx+=w
   const marked=boxes.some(([l,b,r,top])=>px>=l&&px<=r&&py>=b&&py<=top)||
    [.1,.42,.72].filter(frac=>colored(...view.convertToViewportPoint(px,y+h*frac))).length>=2
   if(marked!==on){out+=marked?HL:ENDHL;on=marked}
   out+=c
  }
  line+=out+(on?ENDHL:'')
 }
 lines.push(line.replace(/[\uf0b7\u2023]/g,'•').replace(/[\uf0fc\uf0fe]/g,'✓'))
 }
 canvas.width=canvas.height=0
 return lines.join('\n')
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
    lines.push(await pdfLines(page))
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
  let text=all(p,'r').map(run=>{
   const color=attr(one(run,'highlight')),fill=attr(one(run,'shd'),'fill')
   const mark=(color&&!/^(none|white)$/i.test(color))||(fill&&!/^(auto|ffffff|000000|none)$/i.test(fill))
   const str=all(run,'*').map(x=>x.localName==='t'?x.textContent:x.localName==='br'?'\n':x.localName==='tab'?' ':x.localName==='sym'&&/^(F0FC|F0FE|2713|2714)$/i.test(attr(x,'char'))?'✓':'').join('')
   return mark?str.replace(/[^\n]+/g,v=>HL+v+ENDHL):str
  }).join('').trim()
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

async function readBankJS(file){
 const {default:JSON5}=await import('./vendor/json5.mjs')
 const raw=(await file.text()).trim().replace(/^(?:(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)\s*)+/,'')
 const value=raw.replace(/^(?:export\s+default\s*|(?:export\s+)?(?:const|let|var)\s+[\w$]+\s*=\s*|(?:window\.[\w$]+|module\.exports|[\w$]+)\s*=\s*)/,'').replace(/;\s*$/,'')
 let data
 try{data=JSON5.parse(value)}catch{throw Error('Yalnız sual massivi olan JS və JSON faylı seç. Funksiyalar və hesablamalar işlədilmir.')}
 if(Array.isArray(data)&&Array.isArray(data[0]?.qs||data[0]?.questions)){
  if(data.length>1)throw Error('Bir dəfəyə bir fənn yüklə. Tam bankı bərpa etmək üçün idarəetmə alətlərindən istifadə et.')
  data=data[0]
 }
 const list=Array.isArray(data)?data:data?.qs||data?.questions
 if(!Array.isArray(list)||!list.length)throw Error('JS faylında sual massivi tapılmadı.')
 const rows=list.map((q,i)=>{
  if(!q||typeof q!=='object')throw Error((i+1)+'. sualın formatını yoxla.')
  let values=q.options??q.variants??q.answers??q.choices
  if(values&&!Array.isArray(values))values=[...letters].map(k=>values[k]??values[k.toLowerCase()]).filter(v=>v!=null)
  if(!Array.isArray(values))throw Error((i+1)+'. sualda variantlar tapılmadı.')
  const options=values.map(v=>cleanText(typeof v==='object'?v?.text??v?.value:v))
  const a=q.correct??q.answer??q.correctAnswer??q.correctIndex
  const marks=values.flatMap((v,j)=>v?.correct===true?[j]:[])
  if(a!=null)marks.push(typeof a==='number'?a:/^[a-e][.)]?$/i.test(cleanText(a))?letters.indexOf(cleanText(a)[0].toUpperCase()):options.indexOf(cleanText(a)))
  const pdfNo=Number(q.pdfNo??q.number??i+1)
  return validateRow({pdfNo:Number.isSafeInteger(pdfNo)&&pdfNo>0?pdfNo:i+1,text:cleanText(q.text??q.question??q.title),options,correct:new Set(marks).size===1?marks[0]:-1,problem:''})
 })
 return {name:cleanText(data.name),rows,warnings:[]}
}
async function extractPaper(file,progress){
 if(!file||file.size>25*1024*1024)throw Error('25 MB-dan kiçik fayl seç.')
 const result=/\.(?:m?js|json)$/i.test(file.name)?await readBankJS(file):parseQuestions(await readPaper(file,progress))
 if(!result.rows.length)throw Error('Nömrəli sual tapılmadı. Skan edilmiş PDF-i əvvəlcə mətnə çevir.')
 return result
}
const qKey=(q,i)=>Number(q.pdfNo)||i+1
function compareRows(source,saved){
 const changes=[],pool=new Map()
 let same=0
 saved.forEach((r,i)=>{
  const n=qKey(r,i)
  if(!pool.has(n))pool.set(n,[])
  pool.get(n).push(r)
 })
 for(const [i,a] of source.entries()){
  const n=qKey(a,i),candidates=pool.get(n)
  if(!candidates?.length){changes.push({n,a,issues:['Bazaya əlavə edilməyib']});continue}
  const hit=candidates.findIndex(b=>cleanText(b.text)===cleanText(a.text))
  const b=candidates.splice(Math.max(hit,0),1)[0]
  const issues=[]
  if(a.problem)issues.push(a.problem)
  if(cleanText(a.text)!==cleanText(b.text))issues.push('Sual mətni fərqlidir')
  if(JSON.stringify(a.options.map(cleanText))!==JSON.stringify(b.options.map(cleanText)))issues.push('Variantlar və ya sırası fərqlidir')
  if(a.correct<0)issues.push('Sənəddə düzgün cavab aydın deyil')
  else if(a.correct!==b.correct||cleanText(a.options[a.correct])!==cleanText(b.options[b.correct]))issues.push('Düzgün cavab fərqlidir')
  if(issues.length)changes.push({n,a,b,issues})
  else same++
 }
 for(const [n,arr] of pool)for(const b of arr)changes.push({n,b,issues:['Yalnız bazada var']})
 return {same,changes}
}
function comparison(view,source,saved){
 const target=subject()
 const desc=(q,title)=>q?`<div><b>${title}</b><p>${esc(q.text)}</p>${q.options.map((v,j)=>`<div class="${j===q.correct?'rightChoice':''}">${letters[j]||'?'}) ${esc(v)}${j===q.correct?' ✓':''}</div>`).join('')}</div>`:''
 view.innerHTML=`<h2>Müqayisə nəticəsi</h2><p role="status"></p>
 <p class="note">Mətn, variantların sırası və cavab sənəddən oxunan məlumatla müqayisə edilir. Dəyişikliklər yadda saxlananda saytda yayımlanır.</p><div class="reports"></div>`
 const list=view.querySelector('.reports')
 function redraw(anchor){
  const {same,changes}=compareRows(source,saved)
  view.querySelector('[role=status]').textContent='Sənəddə '+source.length+' · Bazada '+saved.length+' · Uyğun '+same+' · Yoxlanmalı '+changes.length
  const open=new Set([...list.children].filter(el=>el.open).map(el=>el.key))
  const fragment=document.createDocumentFragment()
  let focus
  for(const {n,a,b,issues} of changes){
   const row=document.createElement('details')
   row.className='diff'
   row.key=a||b
   row.open=open.has(row.key)
   row.innerHTML=`<summary>#${n} · ${esc(issues.join(' · '))}</summary><div class="pair">${desc(a,'Sənəd')}${desc(b,'Baza')}</div>
    <button type="button" class="primary editDiff">${b?'Redaktə et':'Bazaya əlavə et'}</button><div class="fixBox"></div>`
   fragment.append(row)
   if(anchor===row.key)focus=row
   const edit=row.querySelector('.editDiff'),box=row.querySelector('.fixBox')
   edit.onclick=()=>{
    if(!admin||loading)return
    const active=list.querySelector('form')
    if(active){active.closest('details').open=true;active.scrollIntoView({block:'center'});active.querySelector('textarea').focus({preventScroll:true});return}
    const q=b||a
    edit.hidden=true
    box.innerHTML=`<form><h3>#${n} · ${b?'Baza sualını redaktə et':'Yeni sual'}</h3>
     <label>Sual<textarea required rows="3" name="text">${esc(q.text)}</textarea></label>
     ${[...letters].map((v,j)=>`<label>${v} variantı<input name="opt${j}" value="${esc(q.options[j]||'')}" ${j<2?'required':''}></label>`).join('')}
     <label>Düzgün cavab<select name="correct" required><option value="">Seç</option>${[...letters].map((v,j)=>`<option value="${j}" ${j===q.correct?'selected':''}>${v}</option>`).join('')}</select></label>
     <p role="alert" class="bad"></p><div class="flex"><button class="primary">Yadda saxla</button><button type="button" class="cancelFix">Ləğv et</button></div></form>`
    const form=box.querySelector('form'),error=form.querySelector('[role=alert]')
    form.querySelector('textarea').focus({preventScroll:true})
    form.scrollIntoView({block:'nearest'})
    form.querySelector('.cancelFix').onclick=()=>{box.replaceChildren();edit.hidden=false;edit.focus()}
    form.onsubmit=async e=>{
     e.preventDefault()
     if(!admin||loading||subject()!==target)return
     const d=new FormData(form),options=[...letters].map((_,j)=>d.get('opt'+j).trim())
     while(options.length&&!options.at(-1))options.pop()
     const item={text:d.get('text').trim(),options,correct:Number(d.get('correct')),pdfNo:n}
     if(!valid(item)){error.textContent='2–5 fərqli variantı ardıcıl yaz və düzgün cavabı seç.';return}
     const idx=b?target.qs.indexOf(b):target.qs.length
     if(idx<0||(!b&&target.qs.some((x,i)=>qKey(x,i)===n))){
      error.textContent='Bu nömrəni fənnin tam siyahısında yenidən müqayisə et.';return
     }
     const qs=target.qs.slice()
     qs[idx]=item
     const bank=subjects.map(s=>s===target?{...s,qs}:s)
     loading=true;main.inert=true
     try{
      const result=await request('save',JSON.stringify({version,bank}))
      version=result.version
      if(saved!==target.qs)saved[b?saved.indexOf(b):saved.length]=item
      target.qs[idx]=item
     }catch(err){error.textContent=err.message;return}
     finally{loading=false;main.inert=false}
     const key=a||item
     row.key=key
     const pos=[...list.querySelectorAll('.diff')].indexOf(row)
     const match=redraw(key)
     const notice=document.createElement('p')
     notice.className=match?'note':'rightChoice'
     notice.role='status';notice.tabIndex=-1
     notice.textContent='#'+n+' yadda saxlanıldı. '+(match?'Sənədlə fərq qalır.':'Sənədlə uyğun gəlir.')
     list.insertBefore(notice,match||list.children[pos]||null)
     notice.focus({preventScroll:true});notice.scrollIntoView({block:'center'})
    }
   }
  }
  list.replaceChildren(fragment)
  if(!changes.length)list.innerHTML='<p class="rightChoice">Bütün oxunan suallar və cavablar uyğun gəlir.</p>'
  return focus
 }
 redraw()
}
function comparePaper(picker=false){
 if(!admin)return
 if(picker&&!subjects.length){show(card('<h1>Baza yoxlayıcı</h1><p>Əvvəlcə fənn əlavə et.</p>'));return}
 if(picker&&!subjects[id])id=0
 const s=subject()
 const panel=picker?`<h1>Baza yoxlayıcı</h1><label>İmtahan<select id="checkSubject">${subjects.map((v,j)=>`<option value="${j}" ${j===id?'selected':''}>${esc(v.name)} · ${v.qs.length} sual</option>`).join('')}</select></label><h2>Sənədlə müqayisə et</h2>`:back('editor()')+`<h1>Sənədlə müqayisə et</h1><p>${esc(s.name)} · ${s.qs.length} sual</p>`
 show(card(panel+`<label>Orijinal fayl<input id="compareFile" type="file" accept=".docx,.pdf,.js,.mjs,.json"></label>
 <p role="status" id="stage">Suallar nömrə üzrə yoxlanılır. Bazada dəyişiklik edilmir.</p><div id="diff"></div>`))
 if(picker)$('#checkSubject').onchange=e=>{id=Number(e.target.value);dashboard(5)}
 const file=$('#compareFile'),stage=$('#stage'),view=$('#diff')
 file.onchange=async()=>{
  if(!file.files[0])return
  file.disabled=true;view.innerHTML=''
  try{
   const data=await extractPaper(file.files[0],v=>stage.textContent=v)
   stage.textContent=data.warnings.length?'Nömrələrdə fasilə var. Orijinalı yoxla.':'Yoxlama tamamlandı.'
   comparison(view,data.rows,s.qs)
  }catch(e){stage.textContent=e.message}
  finally{file.disabled=false}
 }
}
function importPaper(index=-1,mode=''){
 if(!admin)return
 const current=subjects[index]
 show(back(current?'editor()':'home()')+`<div class="heading"><h1>${current?'Fənnə sual əlavə et':'Fənn əlavə et'}</h1></div>
 <section class="card">
 <label>Fənnin adı<input id="paperName" maxlength="100" placeholder="Fənnin adını yaz" ${current?'readonly':''} value="${esc(current?.name||'')}"></label>
 <div class="flex choices"><button id="manual">+ Sual əlavə et</button>
 <label class="upload ${mode==='doc'?'selected':''}">PDF və ya Word yüklə<input type="file" id="paperFile" accept=".pdf,.docx"></label>
 <label class="upload ${mode==='js'?'selected':''}">JS yüklə<input type="file" id="bankFile" accept=".js,.mjs,.json"></label></div>
 <p id="readState" role="status">Fayl seç və ya sualları əl ilə yaz. Yalnız təsdiqdən sonra yayımlanır.</p>
 <details><summary>Fayl formatları</summary><p>PDF və DOCX üçün sualları nömrələ. Variantlar eyni sətirdə A), B), C) və ya ayrı sətirlərdə ola bilər. √, ✓, ✔, ☑, ★, *, +, rəngli fon və “Cavab: B” kimi işarələr yoxlanılır. Sənədin sonunda “Cavablar” başlığı ilə 1-B, 2-C formatı da mümkündür. Skan olunmuş şəkillər oxunmur.</p><p>JS, MJS və JSON üçün sual massivi, text və ya question, options və correct və ya answer sahələrindən istifadə et. Rəqəmlə cavab indeksi 0-dan başlayır (A = 0, B = 1). Hərflə də yaza bilərsən. JS kodu icra olunmur.</p></details>
 <div id="draft"></div><div id="reviewPaper"></div></section>`)
 const title=$('#paperName'),info=$('#readState'),view=$('#reviewPaper'),draft=$('#draft'),inputs=[$('#paperFile'),$('#bankFile')]
 let rows=[],source=[],warnings=[],page=0,filter=false,busy=false
 const initial=current?.qs||[]
 const sig=q=>JSON.stringify([cleanText(q.text),q.options.map(cleanText).sort()])
 const known=new Set(initial.map(sig))
 function check(){
  const seen=new Set(known)
  for(const q of rows){
   q.skip=!q.problem&&seen.has(sig(q))
   if(!q.problem)seen.add(sig(q))
  }
 }
 function edit(i=-1){
  if(busy)return
  const r=rows[i]||{text:'',options:[],correct:-1}
  draft.innerHTML=`<form><h3>${i<0?'Yeni sual':'Sualı düzəlt'}</h3><label>Sual<textarea name="text" rows="3" required>${esc(r.text)}</textarea></label>
  ${[...letters].map((v,j)=>`<label>${v} variantı<input name="o${j}" value="${esc(r.options[j]||'')}" ${j<2?'required':''}></label>`).join('')}
  <label>Düzgün cavab<select name="correct" required><option value="">Seç</option>${[...letters].map((v,j)=>`<option value="${j}" ${j===r.correct?'selected':''}>${v}</option>`).join('')}</select></label>
  <div class="flex"><button class="primary">Təsdiqlə</button><button type="button" id="cancelDraft">Ləğv et</button></div></form>`
  view.hidden=true;draft.querySelector('textarea').focus()
  function close(){draft.innerHTML='';view.hidden=false;render()}
  $('#cancelDraft').onclick=close
  draft.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const d=new FormData(e.target),opts=[...letters].map((_,j)=>d.get('o'+j).trim())
   while(opts.length&&!opts.at(-1))opts.pop()
   const item={text:d.get('text').trim(),options:opts,correct:+d.get('correct'),pdfNo:r.pdfNo||initial.length+rows.length+1,problem:''}
   if(!valid(item))return alert('2–5 fərqli variantı boşluq buraxmadan yaz və cavabı seç.')
   if(i<0){rows.push(item);page=Math.floor((rows.length-1)/8);filter=false}
   else rows[i]=item
   close()
  }
 }
 $('#manual').onclick=()=>{if(!draft.firstChild)edit()}
 for(const input of inputs)input.onchange=async()=>{
  const f=input.files[0];input.value=''
  if(!f||busy)return
  if(draft.firstChild)return alert('Əvvəlcə açıq sualı təsdiqlə və ya ləğv et.')
  busy=true;view.inert=true;inputs.forEach(x=>x.disabled=true);info.textContent='Fayl oxunur…'
  try{
   const data=await extractPaper(f,v=>info.textContent=v)
   if(!current&&!title.value.trim())title.value=(data.name||f.name.replace(/\.[^.]+$/,'')).slice(0,100)
   source.push(...structuredClone(data.rows));rows.push(...data.rows);warnings.push(...data.warnings)
   info.textContent=f.name+' · '+data.rows.length+' sual oxundu. Yayımdan əvvəl cavabları yoxla.'
   page=0;filter=false;render()
  }catch(e){info.textContent='Fayl oxunmadı. '+e.message}
  finally{busy=false;view.inert=false;inputs.forEach(x=>x.disabled=false)}
 }
 const error=r=>!r.skip&&(r.problem||r.correct<0)
 function render(){
  check()
  const bad=rows.filter(error),list=filter?bad:rows,items=rows.filter(r=>!r.skip)
  const last=Math.max(0,Math.ceil(list.length/8)-1)
  page=Math.min(page,last)
  view.innerHTML=`<div class="row"><h3>Suallar (${items.length})</h3>
  <button class="primary" id="publishRows" ${bad.length||((current||rows.length)&&!items.length)?'disabled':''}>${items.length?items.length+' sualı yayımla':'Fənni yarat'}</button></div>
  ${rows.length?`<p>${items.length-bad.length} hazır · ${bad.length} yoxlanmalı · ${rows.length-items.length} təkrar (keçilir)</p>
  ${warnings.length?'<p class="bad">Nömrə ardıcıllığını yoxla. '+esc(warnings.slice(0,10).join(', '))+'</p>':''}
  <div class="row"><button id="filterRows">${filter?'Hamısını göstər':'Yoxlanmalı suallar'}</button><div class="flex"><button id="prevPage" ${page?'':'disabled'}>Əvvəlki</button>${page+1} / ${last+1}<button id="nextPage" ${page<last?'':'disabled'}>Növbəti</button></div></div>
  ${list.slice(page*8,page*8+8).map((q,i)=>`<article class="paperRow"><div class="row"><strong>#${q.pdfNo} · ${esc(q.text)}</strong><div class="flex"><button data-edit="${i}">Düzəlt</button><button class="bad" data-drop="${i}">Çıxar</button></div></div>
  ${q.skip?'<p>Təkrar sual</p>':q.problem?'<p class="bad">'+esc(q.problem)+'</p>':q.correct<0?'<p class="bad">Düzgün cavabı seç</p>':''}
  ${q.options.map((v,j)=>`<label class="paperChoice"><input type="radio" name="result${i}" data-i="${i}" value="${j}" ${q.correct===j?'checked':''} ${q.skip?'disabled':''}>${letters[j]||'?'}) ${esc(v)}</label>`).join('')}</article>`).join('')}`:''}`
  if(rows.length){
   const at=n=>list[page*8+Number(n)]
   view.querySelectorAll('input').forEach(r=>r.onchange=()=>{const y=scrollY;at(r.dataset.i).correct=Number(r.value);render();if(!filter)scrollTo(0,y)})
   view.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(rows.indexOf(at(b.dataset.edit))))
   view.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{rows.splice(rows.indexOf(at(b.dataset.drop)),1);render()})
   $('#filterRows').onclick=()=>{filter=!filter;page=0;render()}
   $('#prevPage').onclick=()=>{page--;render()}
   $('#nextPage').onclick=()=>{page++;render()}
  }
  $('#publishRows').onclick=()=>{
   const name=title.value.trim()
   if(!name||(!current&&subjects.some(s=>s.name.toLocaleLowerCase('az')===name.toLocaleLowerCase('az')))){title.focus();return alert('Fərqli fənn adı yaz.')}
   if(!admin||busy||bad.length||draft.firstChild)return
   const additions=items.map(({text,options,pdfNo,correct})=>({text,options,pdfNo,correct}))
   if(!additions.every(valid))return
   const next=subjects.map(s=>s===current?{...s,qs:s.qs.concat(additions)}:s)
   if(!current)next.push({name,qs:additions})
   const payload=JSON.stringify({version,bank:next})
   if(new Blob([payload]).size>4000000)return alert('Sual bankı 4 MB həddini keçir.')
   ask(name+(items.length?' fənninə '+items.length+' sual əlavə edilsin?':' fənni sualsız yaradılsın?'),'Yayımla',async()=>{
    if(loading||!admin)return
    loading=true;main.inert=true
    try{
     const res=await request('save',payload)
     subjects=next;version=res.version;id=current?index:next.length-1
     if(!source.length){editor();return}
     show(card('<h2>Suallar yayımlandı</h2><div class="flex">'+btn('Fənni aç','editor()','primary')+btn('Fənlərə qayıt','home()')+'</div><div id="diff">Saxlanmış suallar oxunur…</div>'))
     const result=$('#diff')
     try{
      const fresh=await request()
      const stored=fresh.bank.find(s=>s.name===name)
      if(!stored)throw Error()
      subjects=markSources(fresh.bank);version=fresh.version;id=subjects.indexOf(stored)
      comparison(result,source,stored.qs.slice(initial.length))
     }catch{result.textContent='Saxlanmış suallar oxunmadı. Fənni açıb sənədlə müqayisəni yenidən başlat.'}
    }catch(e){alert(e.message)}
    finally{loading=false;main.inert=false}
   })
  }
 }
 render()
}
