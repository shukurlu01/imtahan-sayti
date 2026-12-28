const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths={
 moon:'M20.5 14A9 9 0 0 1 10 3a9 9 0 1 0 10.5 11Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const system=matchMedia('(prefers-color-scheme: dark)')
function theme(){
 const dark=(localStorage.theme|| (system.matches?'dark':'light'))==='dark'
 document.querySelector('#theme').setAttribute('aria-label',dark?'Gündüz rejimi':'Gecə rejimi')
 document.body.classList.toggle('dark',dark)
 $('#theme').innerHTML=dark?icon('sun')+'Gündüz rejimi':icon('moon')+'Gecə rejimi'
}
$('#theme').onclick=()=>{localStorage.theme=document.body.classList.contains('dark')?'light':'dark';theme()}
system.onchange=theme
theme()
$('#snow').innerHTML=Array.from({length:115},()=>`<i style="left:${Math.random()*107-7}%;width:${1+Math.random()*4}px;aspect-ratio:1;opacity:${.25+.7*Math.random()};animation-duration:${10+Math.random()*15}s;animation-delay:-${Math.random()*25}s"></i>`).join('')
const btn=(t,fn,c='')=>`<button type="button" class="${c}" onclick="${fn}">${t}</button>`
const back=(fn='refresh()')=>btn(icon('back')+'Geri qayıt',fn,'link')
const card=s=>'<section class="card">'+s+'</section>'
const jump=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
$('#up').onclick=jump
window.onscroll=()=>$('#up').hidden=scrollY<320
function show(html){
 document.querySelector('.reward95')?.remove()
 modal.close()
 main.innerHTML=html
 scrollTo(0,0)
}
function form(fn){
 $('main form').onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)))}
}
function ask(msg,yes,fn,no='Ləğv et'){
 modal.innerHTML='<h3>'+esc(msg)+'</h3><div class="flex">'+btn(no,'modal.close()')+'<button class="primary'+(yes==='Bitir'?' green-exam-action':yes==='Çıx'?' dangerBtn':'')+'">'+yes+'</button></div>'
 modal.querySelector('.primary').onclick=()=>{modal.close();fn()}
 modal.showModal()
}
let user=Journal.current()?.name||'',subjects=[],id=0,admin=false,version='',loading=false
const subject=()=>subjects[id]
const original=window.localBank[0].qs
const sourceKey=q=>JSON.stringify([q.text,q.options,q.correct])
const sourceNumbers=new Map(original.map((q,i)=>[sourceKey(q),i+1]))
// Recognize only the exact prior PDF import, even when answers are shuffled.
const previousFields={"8":[null,{"2":"Adi qırğın silahlarının törətdiyi dağıntılara səbəb olan fövqəladə hadisələrə; Nüvə silahından istifadə zamanı partlayışların və yanğınların baş verməsinə, su qovşaqlarında, bəndlərdə, qaz borularında qəzaların","3":"əmələ gəlməsinə; Bakterioloji silahdan istifadə zamanı heyvanların infeksion xəstəliklərə tutulmasına gətirib çıxardan təbiətin yaratdığı fövqəladə","4":"hadisələrə;"}],"9":[null,{"1":"insanlarin işə müinasibəti dəyişir, gəzintiyə çıxır, siyasi tələblər irəli sürüldükdə; insanlar arası münasibətlərdə psixoloji gərginlik yaranmır, istehsal rejimi pozulduqda istehsaldan gələn gəlir işçilər arasında düzgün","2":"bölünməlidir;"}],"38":["Profilaktika dezinfeksiyası hansı məqsədilə aparılır? yoluxucu xəstəliklərin baş verməsi və ya ümumi istifadə olunan əşyalar vasitəsilə yoluxmanın keçməsi imkanlarının qarşısını almaq",{"0":"məqsədilə;"}],"40":[null,{"4":"Fiziki və mexaniki Ərzaq mallarının, suyun və yemlərin tam dezaktivasiya edilməsi qərarını qəbul etməzdən əvvəl hansı dozimetrik cihazla radioaktiv"}],"41":["zəhərlənmə ölçülməlidir?",{}],"52":[null,{"4":"fiziki-kimyəvi üsul; Kütləvi qırğın silahlarından istifadə zamanı ərazinin radioaktiv çirklənməsi baş verir. Radioaktiv maddələrin zərərsizləşdirilməsi ilə"}],"53":["bağlı üsul necə adlanır?",{}],"55":[null,{"4":"deqazasiya; Deqazasiya zamanı yüksək temperaturlu qaz axınının təsiri şəraitində zəhərlənmiş səthlərdən ZM-in buxarlanması və qismən"}],"56":["parçalanmasına səbəb olan üsul hansıdır?",{}],"59":[null,{"4":"Suda boğulma zamanı ilk tibbi yardım; Karbon iki oksidi ilə zəhərlənmə zamanı zərərçəkəndə başgicəllənmə, baş ağrısı, quru öskürək, ürək bulanma, qusma kimi əlamətlərə ."}],"60":["qarşı aparılan tədbirlərə nə deyilir?",{}],"62":[null,{"4":"1-2 dəqiqə ərzində; Zəhərlənmiş ət məhsullarını (mal,qoyun və donuz ətini) bişirdikdə neçə dəqiqədən sonra radioaktivliyin təxminən 50%-i ətin suyuna"}],"63":["keçir?",{}],"74":[null,{"4":"zədələndiyi yer; Qanaxma, onun dayandırılması üsulları da fərqlidir. Əl altında heç nə olmadıqda arterial qanaxmanı dayandırmağın düzgün yolu"}],"75":["hansıdır?",{}],"76":[null,{"4":"Arterial qanaxma; Həkimlərin köməyi təmin edilənə qədər həyatın xilas olunması və ya vəziyyətin daha da pisləşməsinin qarşısını almaq məqsədilə tibbi"}],"77":["vəsaitsiz, mövcud vasitə və vəsaitlərlə edilən dərmansız müalicə necə adlanır?",{}],"80":[null,{"4":"Siyasi xarakterli fövqəladə hadisəyə; 3-5 faizli məhlul halında maye ifrazatları, binaları, dəri və rezin məmulatları, ayaqqabıları, əlləri zərərsizləşdirmək, alt və üst paltarları"}],"81":["islatmaq üçün nədən istifsdə edilir?",{}],"95":[null,{"4":"biliklərə və vərdişlərə möhkəm yiyələnmələrini; Əşyanı tamamlayan və elmi biliyin əsasını qoyan, istiqamətini, əsas məzmununu və tədris dərslərinin bütün növlərinin xarakterini,"}],"96":["həmçinin təlim keçən şəxslərin müstəqil işini təmin edən üsul hansıdır",{"4":"İzahat; Öyrənilən məsələlərin əsas hissələrini, onların mahiyyətini açmaq, öyrənilən qaydaları, üsulları və hissələri izah etmək məqsədilə hansı ."}],"97":["üsuldan istifadə edilir?",{}],"99":[null,{"4":"İzahat; Obyektlərin iş fəaliyyətinin və əhalinin mühafizəsi rejimləri kimlər tərəfindən işlənib hazırlanır və müvafiq MM rəhbərlərinin"}],"100":["sərəncamına əsasən əhaliyə çatdırılır?",{}],"110":[null,{"4":"müəssisə və qərargah rəislərinə, dəstə komandirlərinə; MM qərargahlarının, xidmətlərin rəhbərləri öz vəzifə borclarının yerinə yetirilməsi üzrə hazırlığın əsas formalarından biri olan təlim"}],"111":["növü hansıdır?",{}],"120":[null,{"4":"16; Təlim keçənlərin kateqoriyasını, qrupların heyətini, yerini, dərslərin keçirilmə vaxtlarını, təlimin rəhbərlərini hansı xidmət həyata"}],"121":["keçirir?",{}],"135":[null,{"4":"Dəniz hidroloji təhlükəli təzahürlərə; Hansı təhlükə haqqında məlumat alan kimi elektrik və qaz cihazlarını söndürmək, suyu bağlamaq, əvvəlcədən müəyyən edilmiş plan"}],"136":["üzrə təcili təxliyyəyə hazırlaşmaq lazımdır?",{"4":"Kanalizasiya xəttinin çəkilişi haqqında; İstehsalat qəzalarının nəticələrinin aradan qaldırılması üzrə tədbirlər çətin və əziyyətli proses hesab olunur. Lakin,əsas iş GTZM-in"}],"137":["axmasının qarşısının alınmasından ibarətdir. Bunun üçün hansı tədbirlər həyata keçirilməlidir?",{"4":"Bəndlərin tikilməsi vacib deyil, əsas nəzarət etməkdir; Tozlardan əlavə hər bir evin radioaktiv şüalanmaya (nüfuzedici radiasiyaya) qarşı mühafizə xüsusiyyətlərini gücləndirmək üçün nə"}],"138":["etmək lazımdır?",{"4":"Yerdən 2 metr dərinlikdə taxta çəkib aralarını torpaqla doldurmaq; Paltar və ayaqqabıların üzərinə yayılan radioaktiv tozu çırpmaq, əldə olan dərini qoruyan mühafizə vasitələrini geymək və ərazidən"}],"139":["uzaqlaşmaqla nəyə nail olmaq olar?",{}],"142":[null,{"4":"“kimya həyəcanı” siqnalı; Nə üçün pəncərə və qapılardakı bütün dəlikləri, hava bacalarını örtmək, çatları yenidən işləmək, malalamaq, çatlamış şüşələri yeniləri"}],"143":["ilə əvəzləmək lazımdır?",{"4":"İsti havanın bayıra çıxması üçün; Güclü leysan yağışların baş verməsi ehtimalı olduğu zaman şagird və tələbələrin təhlükəsiz rayonlarda yerləşən tədris müəssisələrinə"}],"144":["köçürülmələri nə ilə əlaqədardır?",{}],"159":[null,{"4":"Küləyə paralel; Uçan təyyarənin arxası ilə tünd tez yayılan zolağın qalması, aviasiya bombasının partlaması ilə ağ və ya açıq rəngli buludun əmələ"}],"160":["gəlməsi nəyin olmasına əsas verir?",{"4":"Havada buludun olmasına; Zəhərli maddələrin təsiri nəticəsində insanların, heyvanların və bitkilərin zədələnməsi baş vermiş və ya baş verə biləcək ərazi necə"}],"161":["adlanır?",{}],"168":[null,{"4":"bənd tikməklə; Ərazidə suyun, dənizlərin, bitki örtüyünün, meşələrin məhv olması ilə əlaqədar baş verən hadisələr hansı növ fövqəladə hadisələrə"}],"169":["aiddir?",{}],"177":[null,{"4":"25-30; Zərbə dalğası bitən kimi radioaktiv maddələrin insanın daxilinə keçməsinin qarşısını almaq məqsədilə partlayışdan neçə saniyə sonra"}],"178":["qalxmaq lazımdır?",{}],"187":[null,{"0":"Vəziyyətin dəyişməsinin operativ və çevik surətdə nəzərə alınması deməkdir; Sülh və müharibə dövrlərindəki hər cür fövqəladə hallarda tabelikdəki qüvvələrin fəaliyyətinə fasiləsiz rəhbərlik etməyə imkan","1":"verilməsidir.;"}],"192":[null,{"1":"sistem sülh və müharibə dövrlərindəki hər cür fövqəladə hallarda tabelikdəki qüvvələrin fəaliyyətinə fasiləsiz rəhbərlik etməsi; MM rəhbəri vəziyyətin, şəraitin dəyişməsi ilə əlaqədar öz qərarını vaxtında dəyişib yeni qərar qəbul etməyə, əlavə tapşırıqlar verməyə","2":"hər an hazır olması;"}],"208":[null,{"4":"rabitə avadanlığı ilə təchiz olunmuş nəqliyyat vasitələrində; Müxtəlif təyinatlı dəstələrin eyni yerdə və eyni vaxtda birgə işləyərək eyni məqsədə nail olmaq üçün bir-birinə yardım göstərməsi necə"}],"209":["adlanır?",{}],"218":[null,{"4":"3; Şəhər və rayon ərazilərində, müharibə dövründə düşmənin hücumu barədə əhaliyə MM -nin xəbərdarlıq siqnalları kim tərəfindən"}],"219":["çatdırılır?",{}],"224":[null,{"4":"hidroloji təhlükəli; Mülki müdafiə təşkilatının rəhbəri yanında təşkilatların struktur bölmələrinin (işçilərinin) mülki müdafiə sahəsində problemləri həll"}],"225":["etmək səlahiyyətinə malik olan orqan hansıdır?",{}],"232":[null,{"0":"Tələbələri təhlükəsiz ərazilərdən vaxtında çıxarmaqla davamiyyəti maksimal dərəcədə azaltmaq; Fəhlə və qulluqçuları təhlükəsiz sahələrdən (zədələmə ocaqlarından) təhlükəli ərazilərə vaxtında çıxarmaqla məhsulun keyfiyyətini","1":"yüksəltmək;"}],"239":[null,{"4":"Kütləvi qırğın vasitələrinin tətbiq edilməsi, təbii fəlakət və təhlükəli obyektlərdə qəzaların yaranması ehtimalı barədə etibarlı mənbələrdən məlumat gəldikdə; Köçürülməyə məruz qalan yerli əhali, toplanma-köçürülmə məntəqəsinə gələrkən hansı vacib sənədləri və məhsulları özləri ilə"}],"240":["götürməlidirlər?",{}],"247":[null,{"4":"Təcili köçürülmə; Fövqəladə hal baş vermiş və ya baş verəcək ərazi - şəhər mikrorayonları və ya kiçik tipli yaşayış məntəqələri olarsa hansı növ"}],"248":["köçürülmə həyata keçirilir?",{}],"249":[null,{"4":"Qabaqcadan köçürülmə; Sülh dövründə ərazisində fövqəladə hallar yaranmış şəhərin (rayonun) yaşayış məntəqələrindən əhalinin köçürülməsi barədə qərarları"}],"250":["hansı vəzifəli şəxslər qəbul edirlər?",{}],"251":[null,{"4":"Toplanış-qəbuletmə məntəqələrinə; Köçürülən əhalinin müvəqqəti yerləşdirilməsi (dincəlməsi), onların yenidən qeydiyyatı, ehtiyac olduqda dozimetrik və kimyəvi"}],"252":["nəzarətin keçirilməsi, insanların tibbi müayinəsi hansı məntəqədə nəzərdə tutlmuşdur?",{}],"257":[null,{"4":"Yeraltı nüvə partlayışından; Müstəqillik dövründə Ümummilli Lider Heydər Əliyev neçənci ildə Mülki müdafiə haqqında Azərbaycan Respublikasının Qanununu"}],"258":["imzalamışdır?",{}],"259":[null,{"4":"İdarəetmə qrupunda; Toplanış-köçürmə məntəqələri köçürülən əhalinin iş və ya yaşayış yerlərində bir məntəqə hesabı ilə nə qədər adamın yerləşdirilməsi"}],"260":["nəzərdə tutulur?",{"4":"1000-1500; Su qovşaqları və su anbarlarının bəndləri yaradılarkən yaranan daşqın zonalarından köçürülməyə təxminən nə qədər adam hazır"}],"261":["olmalıdır?",{}],"264":[null,{"4":"4; Ayrı kateqoriya insanların, yaranacaq təsirə daha həssas olanların, əmək qabiliyyəti olmayan, habelə istehsalat və xidmət sahələrində"}],"265":["işləməyən əhalinin köçürülməsi hansı təsnifata uyğun aparılır?",{"4":"Yerli köçürülməyə; Ərazidə radioaktiv zəhərlənmənin xeyli müddət qalacağı ehtimalı olduğu hallarda AES stansiyasından neçə kilometrlik radiusda"}],"266":["əhalinin . köçürülməsi həyata keçirilməlidir?",{}],"267":[null,{"4":"20; Piyada sıralarının hərəkətinin idarə olunmasını və yolda asayişin təmin olunması məqsədilə rayon (şəhər) rəhbərliyinin qərarı ilə hansı"}],"268":["qrup yaradılır?",{}],"269":[null,{"4":"Suda batma-boğulma, vulkan püsgürməsi; Təsərrüfat obyektinin işçilərinin fövqəladə vəziyyət zonalarından mütəşəkkil çıxarılması üçün keçirilən tədbirlər kompleksi necə"}],"270":["adlanır?",{}],"274":[null,{"4":"Tək-tək və cəm halında; Müharibə dövründə şəhərlərdən, rayonlardan və ayrı-ayrı yaşayış məntəqələrindən əhalinin köçürülməsi barədə qərarları hansı vəzifəli"}],"275":["şəxslər qəbul edirlər?",{}],"278":[null,{"4":"Fərdi yanaşma; Kimyəvi və radiasiya təhlükəli obyektlərdə qəza baş verən zaman köçürülməni həyata keçirmək üçün hansı növ nəqliyyatdan istifadə"}],"279":["edilir?",{}],"335":[null,{"3":"gündəlik idarəetmə orqanlarından, qüvvələr və vasitələrdən,fövqəladə hallar zamanı maliyyə, tibbi və maddi -texniki resursların vəsaitləri və ehtiyatlarından; mülki müdafiənin vəzifələrinin yerinə yetirilməsi lazım olmayan qüvvə və vasitələrin, xüsusi fondların, rabitə, xəbərdarlıq sistemlərinin","4":"təyinatıdır;"}],"336":[null,{"4":"1,2,3; QP-5 əleyhqazının üzlük hissəsini seçərkən ölçmə zamanı alınan kəmiyyət 71 sm -dən artıq olarsa neçənci ölçülü şlem-maska lazım"}],"337":["olacaq ?",{}],"346":["Qarşılıqlı əlaqə prinsipi nə deməkdir ? Mülki müdafiənin təmin edilməsində iştirak edən Azərbaycan Respublikasının əhalisi ilə mülki müdafiə qüvvələrinin sıx və",{"0":"uzlaşdırılmış fəaliyyət göstərməsi;","3":"Şirkətlərlə mülki müdafiə qüvvələrinin sıx və uzlaşdırılmış fəaliyyət göstərməməsi; Mülki müdafiənin təmin edilməsində iştirak edən obyekt rəhbərləri və mülki müdafiə qüvvələrinin sıx və uzlaşdırılmış fəaliyyət","4":"göstərməsi;"}],"379":[null,{"4":"Azərbaycan Respublikasının qanunvericiliyi ilə mükafat vermək; Nüvə, kimyəvi, bioloji silahların təsirinə məruz qaldıqda tətbiq edilən rejimin adı nədir və havanı təhlükəli maddələrdən təmizləmək"}],"380":["üçün hansı ventilyasiyadan istifadə edilir?",{}],"407":[null,{"1":"İdarələrin müvafiq qüvvələri ilə təlimlər və məşqlər keçirilir; Müşahidə və laboratoriya nəzarəti şəbəkəsinə daxil olmayan nazirlik, komitə və idarələrin müvafiq qüvvələri ilə həm müşahidə, həm də","2":"laboratoriya nəzarəti aparılır.","3":"Müşahidə və laboratoriya nəzarəti şəbəkəsinə daxil olan nazirlik, komitə, şirkət və idarələrin müvafiq qüvvələri ilə həm müşahidə, həm də laboratoriya nəzarəti aparılır. Xüsusi rejimdə fəaliyyət göstərən qüvvələr, komitə, şirkət və digər idarələrin müvafiq qüvvələri ilə həm müşahidə, həm də laboratoriya","4":"nəzarəti aparılmasından imtina edir."}],"418":[null,{"4":"Fəaliyyət, davamlılıq, vaxt, etibarlılıq; Ətraf mühitin radioaktiv, kimyəvi, güclü təsirli və bakterial maddələrlə zəhərlənməsi barədə dövlət orqanlarına məlumatın verilməsini"}],"419":["hansı nəzarət şəbəkəsi həyata keçirir?",{"4":"Müşahidə və laboratoriya nəzarəti şəbəkəsi (MLNŞ); Təbii fəlakət, qəza nəticəsində obyektdə, digər fəaliyyət rayonunda, düşmən basqınından sonra zədələnmə ocağında, yaranmış vəziyyəti"}],"420":["öyrənmək məqsədi ilə hansı qrup göndərilir?",{"4":"Sanitar-drujina dəstəsi; Radiasiya və kimya müşahidə postları, mühəndis və epidemioloji kəşfiyyat qrupları, baytar və fitopatoloji manqalar hansı kəşfiyyat"}],"421":["növünə aiddir?",{}],"422":[null,{"4":"obyektin yanğn təhükəsizliyi xidməti məsuliyyət daşıyır; Zədələnmə ocaqlarında, təbii fəlakət və qəza rayonlarında ümumi vəziyyəti tez aşkar etmək üçün hansı nəqliyyat vasitələrindən istifadə"}],"423":["edilir?",{"4":"yerüstü nəqliyyat vasitələrindən; Müşahidə və laboratoriya nəzarəti şəbəkəsinə daxil olan nazirlik, komitə, şirkət və digər idarələrin müvafiq qüvvələri ilə həm müşahidə,"}],"424":["həm də laboratoriya nəzarəti hansı rejimdə aparılır?",{}],"425":[null,{"4":"Kəşfiyyatı təşkil etmədən ; Ətraf mühitin sağlamlığı üzrə kəşfiyyat işlərinin bir qismi də respublikanın müşahidə və laboratoriya nəzarəti şəbəkəsi tərəfindən yerinə"}],"426":["yetirilir. Bu hansı dövrlərdə həyata keçirilir?",{}],"429":[null,{"4":"DİN tərəfindən; Texnogen, epidemik şərait kəskin surətdə pisləşdikdə, həmçinin fövqəladə hallar ehtimalı yarandıqda təbii mühitdə və təhlükə"}],"430":["potensiallı obyektlərdə müşahidə və nəzarət gücləndirilməsi hansı iş rejimində həyata keçirilir?",{}],"443":[null,{"4":"3; Azərbaycan Respublikasının Prezidenti \"Azərbaycan Respublikasının Mülki Müdafiəsi haqqında Əsasnamənin təsdiq edilməsi barədə"}],"444":["73 saylı fərmanı nə vaxt imzalamışdır?",{"4":"1992-ci il iyulun 31-də; Hansı fövqəladə hadisə baş verdikdə kəşfiyyat bölmələri fəlakətli sahələrdən adamları, heyvanları və maddi sərvətləri çıxarmaq"}],"445":["məqsədilə üzgüçülük vasitələrindən istifadə edilməsi üçün marşrutlar axtarır?",{"4":"Vulkan püskürməsi vaxtı; Hansı FH-dən sonra kəşfiyyatın vəzifəsi bina və tikililərin nə dərəcədə dağıldığını, uçqunlar altında adamların qalan yerlərini müəyyən"}],"446":["etməkdən ibarətdir?",{}],"452":[null,{"4":"Tibb xidmətindən; Zədələmə ocağında xilasetmə işləri aparmaq, təbii fəlakətlərin və istehsalat qəzalarının nəticələrini aradan qaldırmaq üçün hansı"}],"453":["dəstələrdən istifadə olunur?",{}],"454":[null,{"4":"əhalini fərdi və kollektiv müdafiə vasitələri ilə təmin etməmək; Azərbaycan Respublikasının Prezidenti \"Mülki müdafiə haqqında Azərbaycan Respublikası Qanununun tətbiq edilməsi barədə 700 saylı"}],"455":["fərmanı nə vaxt imzalamışdır?",{}],"461":[null,{"2":"Fəhlə, qulluqçu, gəncləri, tələbələri (şagirdləri) qabaqcadan müasir qırğın vasitələrindən mühafizəyə hazırlamaq, obyektin fövqəladə hallarda sabit işləməsi üçün şərait yaratmaq; Fəhlə, qulluqçu, gəncləri, tələbələri (şagirdləri) qabaqcadan müasir qırğın vasitələrindən mühafizəyə hazırlamadan, obyektin fövqəladə","3":"hallarda aramla işləməsi üçün şərait yaratmaq.","4":"Kosmik cihazları qabaqcadan müasir qırğın vasitələrindən mühafizəyə hazırlamaq. Yığma komandalar (qruplar), xilasetmə dəstələri (komandaları, qrupları), yığma mexanikləşdirilmiş dəstələr (komandalar) hansı"}],"462":["məqsədli dəstələr sayılırlar?",{}],"471":[null,{"4":"Ümumi dəstələr; Mülki müdafiənin xüsusi tədbirlərini yerinə yetirmək məqsədlə mülki müdafiə qüvvə və vasitələri hazırlamaq, qəza xilasetmə və digər"}],"472":["təxirəsalınmaz işlər aparılarkən qüvvə və vasitələrin fəaliyyətinin təmin edilməsi üçün hansı xidmətlər yaradılır?",{}],"478":[null,{"4":"3 oktyabr 1993-cü il tarixindən; Mülki müdafiə tədbirlərinin planlaşdırılması, bu planlardan irəli gələn vəzifələrin yerinə yetirilməsi, onların icrasına yerlərdə nəzarət ."}],"479":["etmək üçün hansı strukturlar yaradılır?",{}],"489":[null,{"4":"MM üçün dövlət büdcəsindən vəsait ayırmaq; Zərərsizləşdirici komanda 350-600 min kvadrat metr sahəni və ya 80-120 min kvadrat metr tikilini nə qədər müddətə deqazasiya edə"}],"490":["bilər?",{}],"497":[null,{"4":"4; Xilasedici dəstəyə zədələnmiş 600-1200 nəfər adamı zədələnmə ocağından çıxarıb 250-350 m məsafəyə daşımaq üçün nə qədər vaxt"}],"498":["tələb olunur?",{}],"502":[null,{"4":"rəis və 6-7 köməkçi; Azərbaycan Respublikasının Mülki Müdafiəsinə bilavasitə kim rəhbərlik edir və mülki müdafiənin qarşısında duran vəzifələri həyata"}],"503":["keçirməyə daim hazır olması üçün məsuliyyət daşıyır?",{}],"507":[null,{"4":"MM dəstələrinə təsir etməyən ionlaşdırıcı şüaları aşkar edib qiymətləndirmək; Təyinatına, vericisinin tipinə, ölçülən şüalanmanın növünə və cihazın sxeminin çevirdiyi elektrik siqnallarının xarakterinə görə bütün ."}],"508":["cihazlar neçə qrupa ayrılır?",{}],"518":[null,{"4":"300-2500; Soyuq havada zəhərləyici maddələri müəyyən edərkən indikator borucuqlarını qızdırmaq,habelə ampulaların donunu açmaq üçün nədən"}],"519":["istifadə olunur?",{}],"525":[null,{"4":"Tənzifdə bükülü halda; Ətraf mühütdə tüstü, toz, karbon qazı olduqda nümunənin aşkarlanması üçün Qoşun kimyəvi kəşfiyyat cihazındakı nasosun hansı ."}],"526":["hissəsindən istifadə edilir?",{}],"552":[null,{"4":"4; Kimyəvi kəşfiyyat apararkən istifadə edilən kağız kasetlərdən qırmızı həlqə və qırmızı nöqtə ilə işarələnmiş kasetdə neçə indikator ."}],"553":["borucuğu olur?",{}],"559":[null,{"4":"Adi qırğın vasitələrinin qarşısını almaq üçün həyata keçirilən tədbirlər sistemidir; Təcili profilaktika, xəstələrin və şübhəlilərin müəyyən olunması, təcrid olunması, qospitala göndərilməsi və müalicə olunması, əhalinin"}],"560":["sanitar təmizlənməsi, ərazinin, nəqliyyatın, əşyaların, mənzillərin dezinfeksiyası hansı tədbirlərə aiddir?",{}],"561":[null,{"4":"Şəkər xəstəliyi, zob, dabbaq; Bakterioloji zəhərlənmə rayonunun sərhədini, xüsusi təmizliyin aparılması üçün kənd təsərrüfatı istehsalı obyektlərini təyin etmək, ."}],"562":["müalicə-profilaktika tədbirləri qaydalarını və rejimlərini müəyyənləşdirmək hansı şəraitə müvafiq olaraq yerinə yetirilir?",{}],"564":[null,{"4":"Güclü yanğınlar və partlayışlar nəticəsində radioaktiv maddələrlə zəhərlənən ərazidir; Bioloji silah tətbiq olunan zaman bakterioloji vəziyyət yarandıqda insanlar arasında virus xəstəliklərinin yayılmasının qarşısını almaq ."}],"565":["üçün hansı tədbirlər görülür?",{}],"569":[null,{"4":"İprit, fosgen; Bitki mənşəli olub mükəmməl quruluşa malik, fiziki, kimyəvi təsirlərə və günəş şüalarının təsirinə, qurumağa davamlı olan,"}],"570":["Koksidioidomikoz, kriptokokkoz və s. kimi xəstəliklərin törədicisi nə adlanır",{"4":"qoruyucu peyvəndlər İnkubasiya dövrü bir neçə saatdan 6 günədək, orta hesabla 1-3 gündür. Orqanizm sürətlə mayesini və çəkisini itirir, temperatur 35"}],"571":["dərəcədən aşağı düşür. Bu xəstəliyin adı nədir?",{"4":"Vəba; Yumşaq damaq, qırtlaq, üz əzələlərinin iflici baş verir. Mədə-bağırsaq əzələlərinin iflici nəticəsində meteorizm və davamlı qəbizlik"}],"572":["yaranır. Tənəffüs üzvlərinin iflici nəticəsində ölüm halı baş verən xəstəliyin adı nədir?",{"4":"Tulyaremiya; Yoluxma tənəffüs yolları, həzm sistemi, selikli qişalar və dəridən baş verir. Hərarətin yüksəlməsi, baş ağrıları, əzələ ağrıları ilə başlayır."}],"573":["Ağciyər, bağırsaq və tifoz forması ayırd edilən xəstəlik hansıdır?",{}],"575":[null,{"4":"Radiaktiv təmizlənmədən; Viruslar və bakteriyalar arasında yer tutan, quruluşuna, xarici görünüşünə və ölçülərinə görə bakteriyalara, hüceyrədaxili parazit ."}],"576":["olmasına görə viruslara oxşayan qarın yatalağı, Ku- qızdırması kimi xəstəliklərin törədicisi nə adlanır?",{}],"578":[null,{"4":"1931-ci ilin mayında Mikroorqanizmlərin xüsusi sinifinə aid olan, ölçüləri çox kiçik, canlı toxumadan kənarda yaşaya bilməyən hüceyrədaxili parazitlər necə"}],"579":["adlandırılır?",{"4":"Göbələklər; İnkubasion dövrü 1-3 gündür. Xəstəlik kəskin başlayır, ümumi zəiflik, titrətmə, baş ağrısı, yüksək hərarət, huşun alaqaranliğı qeyd"}],"580":["olunur. Bu xəstəliyin adı nədir?",{}],"587":[null,{"4":"Havanın yoluxması; Xəstə heyvanlardan insanlar dəri, tənəffüs yolları, mədə-bağırsaq yolu ilə yoluxur və müvafiq olaraq xəstəliyin dəri, ağciyər və bağırsaq"}],"588":["formaları ilə ayırd edilir. Bu xəstəliyin adı nədir?",{"4":"Vəba; Ali məktəblərin əyani, qiyabi şöbələrinin bütün tələbələrinə öyrədilməsi məcburi olan fənn hansıdır və tədris planına xüsusi fənn kimi"}],"589":["daxil edilmişdir?",{}],"591":[null,{"4":"4; Epidemiya əleyhinə tədbirlər epidemik ocaqda infeksiyanın ləğvinə yönələn tədbirlər kompleksidir. Bu tədbirlər əsas neçə istiqamətdə"}],"592":["aparılır?",{}],"593":[null,{"4":"Huşun itməsi, tif, konyuktiv; Hansı hərbi sursatdır ki, partladıqda boğuq səs eşidilir, ətrafa iri qəlpələr yayılaraq torpaq və bitki üzərində damcılar və tozşəkilli ."}],"594":["maddələr çökür?",{}],"600":[null,{"4":"Ağaclardan; Fövqəladə hadisələr baş vermiş ərazilərdən əhalini köçürmək və onları müvəqqəti yaşayış yerləri ilə təmin etmək kimlərə həvalə ."}],"601":["olunub?",{}],"610":[null,{"4":"Kütləvi qırğın silahlarından biri olub, zəhərləyici maddələr və onları tətbiq etmək üçün istifadə olunan vasitələrə deyilir; Kimyəvi qəzalar baş verdikdə və kimyəvi silahın tətbiqi zamanı fövqəladə halın mənbəyindən asılı olmayaraq, insanlara, canlılara, ətraf"}],"611":["mühitə, tikililərə təsir faktorları nə ilə xarakterizə olunur?",{}],"615":[null,{"4":"Termiki; Təhlükəli kimyəvi istehsalatda texnogen qəzalar, kimyəvi silahın tətbiqi, vulkan püskürməsi zamanı zəhərli qazların ayrılması"}],"616":["nəticəsində ətraf mühit hansı təsirə məruz qalır?",{}],"622":[null,{"4":"Ərazidə canlılar arasında psixo-mimotiq təsir güclənir; Birləşmiş Millətlər Təşkilatının (BMT-nin) Qaçqınlar üzrə Ali Komissarlığının neçənci il Konvensiyasına və neçənci il Protokola uyğun"}],"623":["olaraq, bu gün Azərbaycanda bütün beynəlxalq standartlara cavab verən, məcburi köçkünlərin hüquqlarını və sosial müdafiəsini tənzimləyən mükəmməl qanunvericilik bazası yaradılmışdır?",{}],"635":[null,{"4":"İstilik şüalanması; GTZM-ə malik obyektlərdə kimyəvi şəraitin qiymətləndirilməsində qəza zamanı I kimyəvi yoluxma zonasına düşən insanların sayı"}],"636":["müvafiq olaraq nə qədər müəyyən olunmalıdır?",{}],"638":[null,{"4":"1925 Jetomerskiy Protokolu ; Məlum olan bütün zəhərləyici maddələr (ZM) orqanizmə təsirinin xarakterinə, döyüş təyinatına və ərazidə zəhərlənmənin davamlılığına"}],"639":["görə necə təsnif olunur?",{}],"644":[null,{"4":"Zəhərlənmə, zədələnmə ilə; Dinc və ya müharibə dövrlərində fövqəladə hadisələrdən müdafiə olunma qaydalarının və vasitələrinin əhaliyə öyrədilməsi kimlərin"}],"645":["vəzifəsinə daxildir?",{}],"655":[null,{"4":"Işıq impulsundan, səthin hər sm2-nə düşən işıq enerjisinin miqdarından; Əhaliyə mülki müdafiə tədbirlərinin öyrədilməsini təşkil etmək, əhalini fərdi və kollektiv mühafizə vasitələri ilə təmin etmək kimlərə"}],"656":["həvalə olunur?",{}],"659":[null,{"0":"20-30 kPa həddində təzyiq, partlayış zonasında davamlı yanğınlar, bina və tikililərin qismən məhv edilməsi; yüngül radiasiya ilə alovlanan binalar və obyektlər səpələnir və dağıntılarla örtülür, alov ultrabənövşəyi və infraqırmızı şüalarla əhatə","1":"olunur;"}],"682":[null,{"4":"Çəkisi ilə; Hərbi və mülki obyektlərin, istehsalat, yaşayış və inzibati binaların, texnikanın dağıdılması, insanların qətlə yetirilməsi üçün hansı ."}],"683":["döyüş sursatından istifadə olunur?",{}]}
function fingerprint(q){return JSON.stringify([q.text,[...q.options].sort(),q.options[q.correct]])}
const oldImport=new Map()
for(const [number,[text,changes]] of Object.entries(previousFields)){
 const pdfNo=Number(number), fresh=original[pdfNo-1]
 const prior={...fresh,text:text??fresh.text,options:Object.assign([...fresh.options],changes)}
 oldImport.set(fingerprint(prior),{pdfNo,prior,fresh})
}
function repairRow(q){
 if(!q||!Array.isArray(q.options))return false
 const ref=original[q.pdfNo-1]
 if(ref&&(!q.text?.trim()||q.options.some(v=>!v?.trim()))){
  const prior=previousFields[q.pdfNo]
  const sets=[ref.options]
  if(prior)sets.push(Object.assign([...ref.options],prior[1]))
  for(const options of sets){
   if(q.options.length!==5||!q.options.every(v=>!v?.trim()||options.includes(v)))continue
   const slots=q.options.map(v=>options.indexOf(v))
   const missing=[0,1,2,3,4].filter(j=>!slots.includes(j))
   if(missing.length!==slots.filter(j=>j<0).length)continue
   if(slots[q.correct]===-1&&missing.includes(ref.correct))slots[q.correct]=missing.splice(missing.indexOf(ref.correct),1)[0]
   if(slots[q.correct]!==ref.correct)continue
   q.options=slots.map(j=>ref.options[j<0?missing.shift():j])
   q.text=ref.text
   return true
  }
 }
 const match=oldImport.get(fingerprint(q))
 if(!match||(q.pdfNo&&q.pdfNo!==match.pdfNo))return false
 const {pdfNo,prior,fresh}=match
 q.text=fresh.text
 q.options=q.options.map(v=>fresh.options[prior.options.indexOf(v)])
 q.pdfNo=pdfNo
 return true
}
function markSources(bank){
 for(const s of bank){
  if(!Array.isArray(s.qs)||!/^mülki müdafiə/i.test(String(s.name).toLocaleLowerCase('az')))continue
  s.qs.forEach((q,i)=>{
   repairRow(q)
   if(q.pdfNo)return
   const key=sourceKey(q)
   q.pdfNo=original[i]&&sourceKey(original[i])===key?i+1:sourceNumbers.get(key)
  })
 }
 return bank
}
markSources(window.localBank)
function sourceLabel(q){
 return Number.isSafeInteger(q.pdfNo)&&q.pdfNo>0?'<span class="pdfNo" title="PDF-dəki sual nömrəsi">#'+q.pdfNo+'</span> ':''
}
const localFile=location.protocol==='file:'
const api='/.netlify/functions/bank'
function profileHeaders(){
 const uid=adminPage?'':Journal.current()?.uid||Journal.previous()?.uid
 return uid?{'X-Profile':uid}:{}
}
function lockAccess(c){
 if(adminPage||window.accessLocked)return
 window.accessLocked=true
 clearInterval(timer)
 document.querySelector('.notice7')?.remove()
 document.querySelector('.flash7')?.remove()
 $('header').hidden=true
 const title=c.blocked?'Giriş məhdudlaşdırılıb':'Texniki xidmət'
 const message=c.blocked||c.serviceText||'Sayt müvəqqəti bağlıdır. Bir qədər sonra yenidən yoxla.'
 show(card('<h1>'+title+'</h1><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(message)+'</p><button onclick="location.reload()">Yenidən yoxla</button>'))
}
window.lockAccess=lockAccess
async function request(action='',body=''){
 if(window.previewMode&&action==='reports'){
  if(body.startsWith('local-'))localStorage.removeItem(localReportPrefix+body)
  let stored=[],legacy=[]
  try{stored=reportFiles()}catch{}
  try{legacy=await localRequest('reports',body.startsWith('local-')?'':body)}catch{if(!stored.length)throw Error('Yerli bildirişlər oxunmadı.')}
  return [...stored,...legacy].sort((a,b)=>b.at-a.at)
 }
 const r=await fetch(api+(action?'?action='+action:''),action?{method:'POST',headers:{'X-Sinaq':'1',...profileHeaders()},body}:{cache:'no-store',headers:profileHeaders()})
 if(!r.ok)throw new Error(({400:'Sualları və fənn adlarını yoxla.',401:'Admin kodu yanlışdır.',403:'Giriş icazəsi yoxdur. Yenidən daxil ol.',409:'Bank başqa pəncərədə dəyişib. Siyahını yenilə.',413:'Sual bankının həcmi 4 MB-dan çoxdur.',503:'Admin xidməti aktiv deyil.'})[r.status]||'Server sorğunu qəbul etmədi.')
 return r.json()
}
async function refresh(){
 if(localFile){subjects=window.localBank;admin=false;home();return}
 if(loading||window.accessLocked)return
 loading=true
 show(card('<p>İmtahanlar yüklənir…</p>'))
 try{
  const data=await request()
  if(!adminPage&&(data.blocked||data.maintenance))return lockAccess(data)
  subjects=markSources(data.bank);version=data.version;admin=adminPage&&data.admin;if(adminPage&&!admin)adminLogin();else if(adminPage&&window.dashboard)window.dashboard();else home()
 }catch{show(card('<p>Sual bankına bağlantı alınmadı. Saytı Netlify ünvanından aç.</p>'+btn('Yenidən yoxla','refresh()')))}
 finally{loading=false}
}
async function save(){
 if(!admin||loading)return false
 loading=true;main.inert=true
 try{
  const data=await request('save',JSON.stringify({version,bank:subjects}))
  version=data.version
  const toast=document.createElement('div')
  toast.className='toast';toast.role='status';toast.textContent='Yadda saxlanıldı və yayımlandı'
  document.body.append(toast);setTimeout(()=>toast.remove(),2400)
  return true
 }catch(e){alert(e.message);loading=false;await refresh();return false}
 finally{loading=false;main.inert=false}
}
function setAdminCode(){
 show(card(back('adminLogin()')+'<form><h2>Admin kodunu təyin et</h2><p>Şəxsi cədvəldə UNEC → Təsdiq kodu seç. Təsdiq kodu 3 dəqiqə keçərlidir.</p><label>Təsdiq kodu<input name="token" autocomplete="one-time-code" required></label><label>Yeni daimi kod (10–128 simvol)<input type="password" name="password" autocomplete="new-password" minlength="10" maxlength="128" required></label><label>Kodu təkrarla<input type="password" name="repeat" autocomplete="new-password" required></label><p role="alert"></p><button class="primary">Yadda saxla</button></form>'))
 form(async d=>{
  const msg=$('form p[role=alert]')
  if(d.password!==d.repeat||!d.password.trim()){msg.textContent='Kodları eyni yaz.';return}
  try{await request('setup',JSON.stringify({token:d.token.trim(),password:d.password}));adminLogin();$('form p[role=alert]').textContent='Daimi kod saxlanıldı. İndi daxil ol.'}
  catch(e){msg.textContent='Təsdiq kodunu yoxla və ya yenisini al.'}
 })
}
function adminLogin(){
 show(card('<a href="/" class="link">Əsas səhifə</a><form><h2>Admin girişi</h2><p>Daimi admin kodunu daxil et.</p><label>Giriş kodu<input type="password" name="secret" autocomplete="current-password" required></label><p role="alert"></p><button class="primary">Daxil ol</button></form>'+btn('Kodu təyin et və ya yenilə','setAdminCode()','link')))
 form(async d=>{
  try{await request('login',d.secret);await refresh()}
  catch(e){$('form p[role=alert]').textContent=e.message}
 })
}
async function logout(){
 try{await request('logout');admin=false;await refresh()}catch{alert('Çıxış alınmadı. Yenidən cəhd et.')}
}
function home(){
 show(card(`${admin?'<strong>Admin paneli</strong>':`<div class="row"><strong>Salam, ${esc(user)}!</strong><div class="flex">${btn('Adı dəyiş','login(true)','link')}</div></div>`}
 <div class="row"><h1>İmtahanlar</h1>${admin?btn('+ Fənn əlavə et','editSubject(-1)','primary'):btn('Yenilə','refresh()','link')}</div>
 ${admin?btn('PDF və ya Word yüklə','importPaper()'):''}
 ${subjects.map((s,i)=>`<div class="row item"><div><strong>${esc(s.name)}</strong><small>${s.qs.length} sual</small></div>${admin?btn('Redaktə et','selectSubject('+i+',true)'):''}${admin?'':btn('İmtahana gir '+icon('arrow'),'selectSubject('+i+',false)','primary')}</div>`).join('')||'<p>Hələ fənn yoxdur.</p>'}
 <div class="row">${admin?btn('Ehtiyat nüsxə','download()','link')+btn('Admin hesabından çıx','logout()','link'):localFile?'<small>Oflayn rejim</small>':''}</div>
 ${admin?'<p><small>Dəyişikliklər hamı üçün yayımlanır. Admin girişi 1 saat qüvvədədir.</small></p><label>Loqonu dəyiş<input type="file" accept="image/png,image/jpeg,image/webp" onchange="changeLogo(this)"></label><label>Bankı fayldan bərpa et<input type="file" accept=".json,.js" onchange="restore(this)"></label>'+(localStorage.sinaqBank?btn('Köhnə yerli bankı köçür','restore()'):''):''}`))
 main.firstElementChild.classList.add('examList')
}
async function restore(input){
 if(!admin)return
 try{
 const raw=input?await input.files[0].text():localStorage.sinaqBank
 const data=JSON.parse(raw.replace(/^\s*window\.bank\s*=\s*/,''))
 if(!Array.isArray(data))throw Error()
 ask('Hazırkı sual bankı əvəz olunacaq. '+data.length+' fənn yayımlansın?','Yayımla',async()=>{subjects=markSources(data);if(await save())home()})
 }catch{alert('Ehtiyat nüsxəni yoxla.')}
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(subjects)],{type:'application/json'}))
 a.download='sinaq.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function login(rename=false){
 const previous=Journal.previous()
 show(`<form class="card welcome"><img src="cap.svg" alt=""><h1>${rename?'Adı dəyiş':'Xoş gəlmisən!'}</h1>
 <p>İmtahana başlamaq üçün adını daxil et.</p>
 <label>Ad və ya ləqəb<div class="field">${icon('person')}<input name="nick" autocomplete="nickname" required maxlength="35" placeholder="Adını yaz" pattern=".*\\S.*" value="${esc(rename?user:'')}"></div></label>
 <button class="primary wide">${rename?'Yadda saxla':previous?'Yeni istifadəçi':'Davam et'} ${icon('arrow')}</button>
 ${rename?btn('Geri qayıt','home()','link'):previous?btn(esc(previous.name)+' kimi davam et','resumeUser()','wide resume'):''}
 </form>`)
 form(d=>{
  const name=d.nick.trim()
  if(!name)return
  const uid=rename?Journal.current()?.uid:null
  if(rename)Journal.end('rename')
  user=name;Journal.begin(user,uid);refresh()
 })
}
function resumeUser(){
 const prev=Journal.previous()
 if(!prev)return login()
 user=prev.name;Journal.begin(user,prev.uid);refresh()
}
function editSubject(i){
 if(!admin)return
 show(card(back(i<0?'home()':'editor()')+`<form><h2>${i<0?'Fənn əlavə et':'Fənnin adını dəyiş'}</h2><label>Fənnin adı<input required name="title" maxlength="100" value="${i<0?'':esc(subject().name)}"></label><button class="primary">Yadda saxla</button></form>`))
 form(async d=>{
 const name=d.title.trim()
 if(!name||subjects.some((s,j)=>i!==j&&s.name.toLocaleLowerCase('az')===name.toLocaleLowerCase('az')))return alert('Boş olmayan, fərqli ad yaz.')
 if(i<0)id=subjects.push({name,qs:[]})-1
 else subject().name=name
 if(await save())editor()
 })
}
function removeItem(i){
 if(!admin)return
 ask(i<0?'Fənn bütün sualları ilə birlikdə silinsin?':'Sual silinsin?','Sil',async()=>{
 if(i<0)subjects.splice(id,1)
 else subject().qs.splice(i,1)
 if(await save())i<0?home():editor()
 })
}
function editor(){
 if(!admin)return
 const s=subject()
 show(card(back()+'<h1>'+esc(s.name)+'</h1><div class="flex">'+btn('+ Sual əlavə et','editQ(-1)','primary')+btn('Toplu əlavə et','bulk()')+btn('PDF və ya Word yüklə','importPaper(id)')+btn('Adı dəyiş','editSubject(subjects.indexOf(subject()))')+btn('Fənni sil','removeItem(-1)','bad link')+'</div><h3 style="margin-top:22px">Suallar ('+s.qs.length+')</h3>'+s.qs.map((q,i)=>`<div class="row item"><div>${i+1}. ${esc(q.text)}${sourceLabel(q)}</div>${btn('Redaktə et','editQ('+i+')')}${btn('Sil','removeItem('+i+')','bad link')}</div>`).join('')))
}
function valid(q){return q.text&&q.options.length>=2&&q.options.length<=5&&q.options.every(Boolean)&&new Set(q.options).size===q.options.length&&q.options[q.correct]}
function editQ(i){
 if(!admin)return
 const q=subject().qs[i]||{text:'',options:[],correct:0}
 show(card(back('editor()')+`<form><h2>${i<0?'Yeni sual':'Sualı redaktə et'}</h2><label>Sual<textarea rows="3" name="text" required>${esc(q.text)}</textarea></label>
 ${[...'ABCDE'].map((v,j)=>`<label>${v} variantı<input name="v${j}" value="${esc(q.options[j]||'')}" ${j<2?'required':'placeholder="İstəyə görə"'}></label>`).join('')}
 <label>Düzgün cavab<select name="answer">${[...'ABCDE'].map((v,j)=>`<option value="${j}" ${j===q.correct?'selected':''}>${v}</option>`).join('')}</select></label><button class="primary">Yadda saxla</button></form>`))
 form(async d=>{
 const options=[0,1,2,3,4].map(j=>d['v'+j].trim())
 while(options.length&&!options.at(-1))options.pop()
 const item={pdfNo:q.pdfNo,text:d.text.trim(),options,correct:+d.answer}
 if(!valid(item))return alert('Ardıcıl 2–5 fərqli variant yaz və düzgün cavabı seç.')
 subject().qs[i<0?subject().qs.length:i]=item
 if(await save())editor()
 })
}
function bulk(){
 if(!admin)return
 show(card(back('editor()')+`<form><h2>Sualları toplu əlavə et</h2><p>Hər sətrə bir sual yaz. Hissələri | ilə ayır. İlk cavab düzgün olmalıdır. İmtahanda variantların sırası qarışdırılacaq.</p><textarea rows="9" name="lines" required aria-label="Suallar" placeholder="Sualları buraya yaz"></textarea><button class="primary">Əlavə et</button></form>`))
 form(async d=>{
 const items=d.lines.trim().split('\n').map(line=>{let [text,...options]=line.split('|').map(x=>x.trim());return {text,options,correct:0}})
 const error=items.findIndex(q=>!valid(q))
 if(error>=0)return alert((error+1)+'. sətri yoxla. Sual və 2–5 fərqli variant lazımdır.')
 subject().qs.push(...items);if(await save())editor()
 })
}
let exam=adminPage?null:JSON.parse(sessionStorage.nigarExam||'null'),timer
const examCard=(s,extra="")=>'<section class="card examGlass '+extra+'">'+s+'</section>'
function modes(){
 const s=subject(),n=s.qs.length
 show(examCard(back()+'<h1>'+esc(s.name)+'</h1><p>İmtahan rejimini seç</p>'+
 (n?btn(icon('clock')+'<span>Vaxtlı imtahan<small>50 təsadüfi sual · '+site.minutes+' dəqiqə'+(n<50?' · Daha '+(50-n)+' sual lazımdır':'')+'</small></span>',n<50?'insufficient()':'setup(true)','mode')+
 btn(icon('list')+'<span>Müəyyən aralıq<small>1–'+n+' arasından seç · Vaxt məhdudiyyəti yoxdur</small></span>','setup(false)','mode'):'<p>Bu fənnə hələ sual əlavə edilməyib.</p>')+(admin?btn('Sualları redaktə et','editor()','link'):'')))
}
function setup(timed){
 const n=subject().qs.length
 show(examCard(back('modes()')+`<form><h1>${esc(subject().name)}</h1>${timed?'<h3>Vaxtlı imtahan</h3><p>50 təsadüfi sual üçün '+site.minutes+' dəqiqən var. Vaxt bitdikdə imtahan avtomatik bağlanacaq.</p>':`<h3>Müəyyən aralıq</h3><div class="flex"><label>İlk sual<input type="number" required min="1" max="${n}" value="1" name="start"></label><label>Son sual<input type="number" required min="1" max="${n}" value="${n}" name="end"></label></div>`}<button class="primary wide green-exam-action">İmtahana başla ${icon('arrow')}</button></form>`))
 form(async d=>{
 if(!timed&&+d.start>+d.end)return alert('İlk sualın nömrəsi sonuncudan böyük ola bilməz.')
 const qs=timed?shuffle(subject().qs).slice(0,50):subject().qs.slice(+d.start-1,+d.end)
 exam={title:subject().name,id,deadline:timed?Date.now()+site.minutes*60000:0,answers:qs.map(()=>null),qs:qs.map(q=>{
 const options=shuffle(q.options)
 return {...q,options,correct:options.indexOf(q.options[q.correct])}
 })}
 Journal.snapshot();persist();run()
 })
}
function shuffle(arr){
 const a=arr.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function persist(){sessionStorage.nigarExam=JSON.stringify(exam)}
function returnHome(){if(exam&&!exam.done)Journal.snapshot('abandoned');sessionStorage.removeItem('nigarExam');exam=null;clearInterval(timer);refresh()}
function leave(){ask('İmtahandan çıxmaq istəyirsən? Cari cavabların silinəcək.','Çıx',returnHome,'Davam et')}
function left(){return exam.answers.filter(a=>a===null).length}
function expired(){return exam.deadline&&Date.now()>=exam.deadline}
function tick(){
 if(expired())return finish(true)
 const t=Math.ceil((exam.deadline-Date.now())/1000)
 $('#time').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function requestFinish(){
 if(!left())return finish()
 ask(left()+' sualın cavabsız qalıb. Yenə də imtahanı bitirmək istəyirsən?','Bitir',()=>finish(),'Davam et')
}
function answer(i,j){
 if(expired())return finish(true)
 exam.answers[i]=j;persist();Journal.changed()
 $('#num'+i).className='answered'
 $('#count').textContent=exam.qs.length-left()+'/'+exam.qs.length
}
function go(i){$('#q'+i).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
function status(i){return exam.answers[i]===null?'':exam.answers[i]===exam.qs[i].correct?'good':'bad'}
function numbers(){
 return '<div class="numbers">'+exam.qs.map((q,i)=>`<button id="num${i}" onclick="go(${i})" class="${exam.answers[i]!==null?'answered':''}">${i+1}</button>`).join('')+'</div>'
}
function questions(review){
 return exam.qs.map((q,i)=>{
 const a=exam.answers[i]
 return `<article class="card" id="q${i}" ${review?'data-result="'+(status(i)||'blank')+'"':''}><h3>${i+1}. ${esc(q.text)}</h3>${sourceLabel(q)}${review?'<strong class="'+status(i)+'">'+(a===null?'Cavabsız':a===q.correct?'Düzgün':'Səhv')+'</strong>':''}`+
 q.options.map((v,j)=>{
 const text=String.fromCharCode(65+j)+') '+esc(v)
 if(review)return `<div class="choice ${j===q.correct?'good':a===j?'bad':''}">${text}${j===q.correct?' ✓ Düzgün cavab':''}${a===j?' (sənin seçimin)':''}</div>`
 return `<label class="choice"><input type="radio" name="q${i}" onchange="answer(${i},${j})" ${a===j?'checked':''}>${text}</label>`
 }).join('')+'<div class="questionActions">'+btn(review?'↑ Filtrlərə qayıt':'↑ Suallara qayıt','jump()','link')+btn('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 9v5m0 3v.3"/></svg>Səhv bildir','reportItem('+i+')','reportBtn')+'</div></article>'
 }).join('')
}
function run(){
 const n=exam.qs.length
 show(examCard(back('leave()')+'<h1>'+esc(exam.title)+'</h1><strong>'+(exam.deadline?'Vaxtlı imtahan':'Müəyyən aralıq')+'</strong>'+numbers())+
 `<div class="bar row"><b id="count">${n-left()}/${n}</b><b id="time"></b>${btn('İmtahanı bitir','requestFinish()','primary green-exam-action')}</div>`+questions(false)+card(btn('İmtahanı bitir','requestFinish()','primary wide green-exam-action')))
 if(exam.deadline){timer=setInterval(tick,500);tick()}
}
document.addEventListener('visibilitychange',()=>{if(exam?.deadline&&!exam.done)tick()})
function finish(timeout=false){
 clearInterval(timer)
 exam.timeout=timeout||!!expired()
 exam.done=true;persist();Journal.snapshot(exam.timeout?'timeout':'finished');results(true)
}
function animateScores(){
 const grid=main.querySelector('.scoreGrid')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(!grid)return
 const ring=main.querySelector('.resultGlass .percent')
 const percent=Number(ring.querySelector('[data-count]').textContent)
 const paint=v=>{
  const stops=[[0,[221,49,70]],[25,[237,67,52]],[50,[250,190,18]],[65,[244,202,16]],[80,[18,178,101]],[100,[0,164,112]]]
  const i=stops.findIndex(([limit])=>v<=limit)
  const [a,from]=stops[Math.max(0,i-1)],[b,to]=stops[i]
  const f=(v-a)/(b-a||1)
  ring.style.setProperty('--arcColor','rgb('+from.map((x,j)=>Math.round(x+(to[j]-x)*f)).join(',')+')')
 }
 paint(percent)
 if(reduced.matches)return
 ring.style.setProperty('--arc','0%')
 paint(0)
 const counters=Array.from(main.querySelectorAll('.scoreGrid b, .resultGlass [data-count]'),b=>{
  const node=b.lastChild, target=Number(node.data)
  b.setAttribute('aria-label',String(target))
  node.data='0'
  return {node,target}
 })
 let start
 grid.style.setProperty('--sweep','0')
 function frame(now){
  if(!grid.isConnected)return
  start??=now
  const t=reduced.matches?1:Math.min(1,(now-start)/1000)
  const progress=t===1?1:t*(1.65-.65*t)
  grid.style.setProperty('--sweep',String(progress))
  paint(percent*progress)
  ring.style.setProperty('--arc',percent*progress+'%')
  for(const {node,target} of counters){
   const value=String(Math.round(progress*target))
   if(node.data!==value)node.data=value
  }
  if(t<1)requestAnimationFrame(frame)
  else grid.style.removeProperty('--sweep')
 }
 requestAnimationFrame(frame)
}
function results(justFinished=false){
 const n=exam.qs.length,correct=exam.qs.filter((q,i)=>status(i)==='good').length,blank=left()
 const filters=[['all','Bütün suallar'],['good','Doğrular'],['bad','Yanlışlar'],['blank','Boş buraxılanlar']]
 const tabs=filters.map(([key,label])=>`<button data-key="${key}" aria-pressed="${key==='all'}" onclick="filterResults(this)">${label}</button>`).join('')
 show(examCard(
  btn(icon('back')+'İmtahanlara qayıt','returnHome()','link')+
  (exam.timeout?'<p>Vaxt bitdi. İmtahan avtomatik bağlandı.</p>':'')+
  `<h3>${esc(exam.title)}</h3><h1><span>Nəticəniz: <span data-count>${correct}</span>/${n}</span> <span class="percent" style="--arc:${Math.round(correct/n*100)}%"><span><span data-count>${Math.round(correct/n*100)}</span>%</span></span></h1>
  <div class="scoreGrid"><div><b><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7 12l3 3 7-7"/></svg>${correct}</b>Düzgün</div><div><b><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 8l8 8m0-8-8 8"/></svg>${n-correct-blank}</b>Səhv</div><div><b><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7 12h10"/></svg>${blank}</b>Boş buraxılmış</div></div>`+
  (site.review?`<div class="filters" role="group" aria-label="Sualları filtrlə">${tabs}</div><div id="filterNote" role="status"></div>`:'')
 ,'resultGlass')+(site.review?questions(true):''))
 animateScores()
 if(justFinished){
  const pct=Math.round(correct/n*100)
  const rule=site.rewards?.find(r=>r.active&&pct>=r.min&&pct<=r.max)
  if(!rule)return
  const panel=main.querySelector('.resultGlass')
  setTimeout(()=>{
   if(!panel.isConnected)return
   const el=document.createElement('aside')
   el.className='reward95';el.role='status';el.textContent=rule.text
   document.body.append(el)
   setTimeout(()=>el.remove(),5000)
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:1000)
 }
}
function filterResults(button){
 const key=button.dataset.key
 for(const tab of main.querySelectorAll('.filters button'))tab.setAttribute('aria-pressed',String(tab===button))
 let count=0
 for(const item of main.querySelectorAll('article[data-result]')){
  item.hidden=key!=='all'&&item.dataset.result!==key
  if(!item.hidden)count++
 }
 $('#filterNote').textContent=count?'':'Bu kateqoriyada sual yoxdur.'
}
$('.logo').onclick=()=>{
 if(window.accessLocked)return
 if(adminPage)return location.assign('/')
 if(loading)return
 if(exam&&!exam.done)return leave()
 if(exam)return returnHome()
 if(!user)return jump()
 refresh()
}
if(exam?.qs&&/^mülki müdafiə/.test(String(exam.title).toLocaleLowerCase('az'))){
 let repaired=false
 for(const q of exam.qs)if(repairRow(q))repaired=true
 if(repaired)persist()
}
let site={minutes:60,review:true}
async function bootSite(){
 if(!localFile){
  try{
   const res=await fetch(api+'?action=site',{cache:'no-store',headers:profileHeaders()})
   const c=await res.json()
   if(c.blocked)return lockAccess(c)
   if(c.title){
    site=c;document.title=c.title
    if(c.logo){$('.logo img').src=c.logo;$('link[rel=icon]').href=c.logo}
    if(c.bg){$('#world').style.backgroundImage='url("'+c.bg+'")';$('#world').style.backgroundSize='cover'}
    if(!c.animals)document.querySelectorAll('.woods,.kittens').forEach(x=>x.remove())
    if(!c.santa)document.querySelector('.flight')?.remove()
    if(!c.snow)$('#snow').style.display='none'
    if(c.maintenance)return lockAccess(c)
    if(c.notice){
     const el=document.createElement('div')
     el.className='notice7 '+(c.tone||'blue')
     el.innerHTML='<div class="noticeMark"><svg viewBox="0 0 24 24"><path d="M4 9h5l11-5v16L9 15H4zM9 9v6m-4 0 2 6h3l-2-6"/></svg></div><div><strong>Elan</strong><div></div></div>'
     el.lastChild.lastChild.textContent=c.notice
     main.before(el)
    }
    let seen=c.flashKey||'',pending=false,again=false
    async function checkLive(){
     if(document.hidden||window.accessLocked)return
     if(pending){again=true;return}
     pending=true
     try{
      const response=await fetch(api+'?action=flash',{cache:'no-store',headers:profileHeaders(),signal:AbortSignal.timeout(8000)})
      if(!response.ok)return
      const status=await response.json()
      if(status.blocked||status.maintenance)return lockAccess(status)
      if(status.rewards)site.rewards=status.rewards
      if(document.hidden||seen===status.flashKey)return
      seen=status.flashKey
      document.querySelector('.flash7')?.remove()
      if(status.flashAt&&(status.now||Date.now())-status.flashAt<status.seconds*1000)flash7(status)
     }catch{}finally{pending=false;if(again){again=false;checkLive()}}
    }
    if(window.previewMode){
     window.addEventListener('storage',e=>{if(e.key==='live96')checkLive()})
    }else if(c.live)listenLive(c.live,checkLive).catch(()=>{})
   }
  }catch{show(card('<p>Bağlantı alınmadı.</p><button onclick="location.reload()">Yenidən yoxla</button>'));return}
 }
 if(adminPage)refresh()
else if(exam&&user){Journal.snapshot();exam.done?results():run()}
else if(user){Journal.snapshot();refresh()}
else{exam=null;login()}
if(!localFile)Journal.flush()
}
if(adminPage)refresh();else bootSite()
function selectSubject(index,edit){id=index;edit?editor():modes()}

function insufficient(){alert('Vaxtlı imtahan üçün 50 sual lazımdır. Müəyyən aralıq rejimini seçə bilərsən.')}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!admin&&main.querySelector('.item')&&!exam)refresh()})
async function changeLogo(input){
 const file=input.files[0]
 if(!admin||!file)return
 if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>8000000)return alert('8 MB-dan kiçik PNG, JPG və ya WebP şəkli seç.')
 try{
  const img=await createImageBitmap(file)
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=232
  const scale=Math.min(canvas.width/img.width,canvas.height/img.height)
  const w=img.width*scale,h=img.height*scale
  canvas.getContext('2d').drawImage(img,(320-w)/2,(232-h)/2,w,h)
  img.close()
  const logo=canvas.toDataURL('image/png')
  await request('logo',logo)
  $('.logo img').src=logo
  alert('Loqo yeniləndi.')
 }catch{alert('Loqo saxlanmadı. Girişi və şəkil faylını yoxla.')}
}
if(!localFile)fetch(api+'?action=logo',{cache:'no-store'}).then(r=>r.json()).then(({logo})=>{
 if(logo?.startsWith('data:image/png;base64,'))$('.logo img').src=logo
}).catch(()=>{})



const localReportPrefix='exam.reports.v81.'
function reportFiles(){
 const rows=[]
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i)
  if(!key?.startsWith(localReportPrefix))continue
  try{
   const r=JSON.parse(localStorage.getItem(key))
   if(r&&key===localReportPrefix+r.id&&typeof r.text==='string'&&typeof r.note==='string'&&Number.isSafeInteger(r.n))rows.push(r)
  }catch{}
 }
 return rows.sort((a,b)=>b.at-a.at)
}
async function sendProblem(item){
 if(window.previewMode||localFile){
  const id='local-'+Date.now()+'-'+Math.random().toString(36).slice(2)
  const key=localReportPrefix+id
  const raw=JSON.stringify({...item,id,at:Date.now()})
  try{
   localStorage.setItem(key,raw)
   if(localStorage.getItem(key)===raw)return
  }catch{}
  if(window.previewMode){
   try{
    const res=await localRequest('report',JSON.stringify(item))
    if(res?.ok&&!res.blocked)return
   }catch{}
  }
  throw Error('Brauzer bildirişi saxlaya bilmədi. Yaddaş icazəsini və boş yeri yoxla. Mətn burada qalır.')
 }
 let res
 try{
  res=await fetch(api+'?action=report',{method:'POST',headers:{'X-Sinaq':'1',...profileHeaders()},body:JSON.stringify(item),signal:AbortSignal.timeout(18000)})
 }catch{throw Error('Serverdən təsdiq gəlmədi. İnternet bağlantını yoxla və yenidən cəhd et.')}
 const data=await res.json().catch(()=>null)
 if(!res.ok||!data?.ok)throw Error(({400:'Sual məlumatı qəbul edilmədi.',403:'Göndərmək üçün icazə yoxdur.',404:'Bildiriş xidməti tapılmadı.',413:'Bildiriş çox uzundur.'})[res.status]||'Bildiriş təsdiqlənmədi. Yenidən cəhd et. ('+res.status+')')
}
function reportItem(i){
 const q=exam.qs[i]
 const local=!!window.previewMode||localFile
 const subjectName=exam.title
 const n=Number(q.pdfNo)||i+1
 modal.innerHTML='<form><h3>Səhv bildir</h3><label>Problemi təsvir et<textarea maxlength="500" required rows="4"></textarea></label>'+(local?'<small>Oflayn sınaq · Bildiriş yalnız bu brauzerdə saxlanacaq.</small>':'')+'<div class="flex"><button type="button" class="dangerBtn" onclick="modal.close()">Ləğv et</button><button class="primary sendBtn">Göndər</button></div><p role="status"></p></form>'
 modal.showModal()
 const form=modal.querySelector('form'),button=form.querySelector('.sendBtn'),msg=form.querySelector('p'),box=form.querySelector('textarea')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled)return
  const note=box.value.trim()
  if(!note){msg.textContent='Problemi qısaca yaz.';box.focus();return}
  button.disabled=true;button.textContent=local?'Saxlanılır…':'Göndərilir…';msg.textContent=''
  try{
   await sendProblem({title:subjectName,text:String(q.text).slice(0,2000),note,n})
  }catch(err){
   msg.textContent=err.message;button.disabled=false;button.textContent='Göndər';return
  }
  if(modal.contains(form))modal.close()
  const info=document.createElement('div')
  info.className='reported';info.role='status';info.textContent=local?'✓ Bildiriş bu brauzerdə saxlanıldı':'✓ Bildiriş göndərildi'
  document.body.append(info);setTimeout(()=>info.remove(),2600)
 }
}
async function listenLive({topic,pub,since},receive,onOpen,onFail){
 if(!/^exam-[a-f0-9-]{36}$/.test(topic))return
 const key=await crypto.subtle.importKey('jwk',pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 const started=performance.now()
 let last=since,source
 function open(){
  if(source||window.accessLocked)return
  source=new EventSource('https://ntfy.sh/'+topic+'/sse')
  if(onOpen)source.onopen=onOpen
  if(onFail)source.onerror=onFail
  source.onmessage=async event=>{
   try{
    const packet=JSON.parse(event.data)
    if(packet.event!=='message'||!/^\d{13}\.[A-Za-z0-9+/]{86}==$/.test(packet.message))return
    const [stamp,encoded]=packet.message.split('.')
    if(+stamp<=last||Math.abs(since+performance.now()-started-Number(stamp))>60000)return
    const signature=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,signature,new TextEncoder().encode(stamp))||+stamp<=last)return
    last=Number(stamp)
    receive()
   }catch{}
  }
 }
 open()
 addEventListener('pagehide',()=>{source?.close();source=null})
 addEventListener('pageshow',open)
}
function flash7(c){
 if(!c.flash||!c.flashKey||document.hidden)return

 document.querySelector('.flash7')?.remove()
 const el=document.createElement('aside')
 el.className='flash7';el.role='status'
 el.innerHTML='<div><strong>Anons</strong><div></div></div><button type="button" aria-label="Bağla">×</button><i></i>'
 el.firstChild.lastChild.textContent=c.flash
 el.querySelector('button').onclick=()=>el.remove()
 el.style.setProperty('--delay7',c.seconds+'s')
 document.body.append(el)
 setTimeout(()=>el.remove(),c.seconds*1000)
}
