(()=>{
// Each leg pivots independently at the shoulder and knee.
function legs(x,y,length,offset,front,color){
 return [0,1].map(i=>`<g transform="translate(${x+i*3} ${y}) scale(${front?1:-1} ${length/35})"><g class="step" fill="${i?color:'#312238'}" style="--delay:-${offset+i*.75}s">
 <path d="M-7 -4 Q-7 7 0 18 L5 18 6 -2Z"/>
 <g transform="translate(2 16)"><g class="knee"><path d="M-2 -1L2 -2 2 14 5 19H-2Z"/><path fill="#201c35" d="M-2 15H3L6 19H-2Z"/></g></g></g></g>`).join('')
}
function animal(horse=false){
 const coat=horse?'#462c3c':'#9c5134'
 const head=horse?`<path fill="#22182e" d="M57 51Q65 14 87 20L92 27 72 51Z"/>
 <path d="M57 50Q68 40 77 24L76 14 83 20 87 12 88 22 104 37 100 44 89 39Q84 41 81 33L76 57Z"/>
 <path fill="#efceb1" d="M89 25L104 37 100 41Z"/><circle cx="88" cy="29" r="1.7" fill="#080b18"/>`:
 `<g stroke="#4b2a27" stroke-width="2.8" stroke-linecap="round" fill="none">
 <path d="M83 30Q75 20 62 16L54 6M65 17L61 6M74 21L72 9M85 28Q94 17 90 6M92 14L100 8M90 20L84 11"/></g>
 <path d="M55 48L78 31 72 24 81 26Q91 22 94 30L104 32 101 38 91 38 80 36 73 56Z"/>
 <path d="M80 36L73 56 68 60 69 48Z" fill="#fff0d0"/><circle cx="91" cy="30" r="1.65" fill="#11152c"/><circle cx="103" cy="33" r="2.7" fill="#e12535"/>
 <path d="M71 35L79 43" stroke="#c32137" stroke-width="5"/><circle cx="78" cy="44" r="2.6" fill="#ffe376"/>`
 return `<svg viewBox="0 0 110 90" fill="${coat}" class="${horse?'horse':'deer'}">
 ${legs(28,52,37,0,false,coat)}${legs(65,52,37,.38,true,coat)}
 <g class="bob">${horse?'<path class="tail" d="M28 44Q8 29 5 61L1 73Q13 73 16 56L27 49Z" fill="#20162b"/>':'<path d="M24 45L11 38Q12 49 23 51" fill="#f5ddbe"/>'}
 <path d="M20 59Q11 38 35 40L57 42 69 39Q83 56 66 62Q48 65 31 59Z"/>
 <path d="M26 55Q49 63 69 56Q60 68 26 58" fill="#f7d9aa" opacity=".7"/>${head}</g></svg>`
}
function cat(coat){
 return `<svg viewBox="0 0 76 52" class="cat" fill="${coat}">${legs(25,33,18,0,false,coat)}${legs(52,33,18,.38,true,coat)}
 <g class="bob"><path class="tail" d="M26 29C7 30 17 3 6 6Q1 6 4 12" fill="none" stroke="${coat}" stroke-width="6" stroke-linecap="round"/>
 <ellipse cx="37" cy="30" rx="21" ry="10"/><path d="M47 23L47 7 55 13 62 13 69 6 69 21Q68 32 55 33Z"/>
 <path stroke="#ec3458" stroke-width="4" d="M49 23L58 32"/><circle cx="60" cy="20" r="2" fill="#ffdc86"/><circle cx="67" cy="20" r="1.6" fill="#ffdc86"/></g></svg>`
}
const sleigh=`<svg viewBox="0 0 125 92" class="sleigh">
 <path d="M26 62L36 82M79 62L86 82M9 82H103Q121 82 117 70" fill="none" stroke="#ffce58" stroke-width="5" stroke-linecap="round"/>
 <path d="M10 49Q2 25 29 22L21 12 39 15 33 22Q58 25 52 53" fill="#ce3035"/>
 <path d="M43 60Q43 23 68 27L88 57" fill="#ed243c"/>
 <circle cx="65" cy="22" r="15" fill="#ffe0bd"/><path d="M50 18Q47 43 72 47L82 27 68 29Z" fill="white"/>
 <path d="M49 18Q47 -2 34 12Q61 -13 79 16" fill="#fd2742"/>
 <path d="M48 17L78 15" stroke="white" stroke-width="6"/><circle cx="34" cy="12" r="5" fill="white"/><circle cx="71" cy="21" r="2"/>
 <path d="M52 36L80 44 93 37" stroke="#ec2331" fill="none" stroke-width="11"/><circle cx="94" cy="36" r="5"/>
 <path d="M94 36Q139 80 186 45T279 45" fill="none" stroke="#ffcb6c" stroke-width="2"/>
 <path d="M5 39Q24 39 49 51H95L110 42Q110 69 85 71H31Z" fill="#c81932" stroke="#ffcc56" stroke-width="4"/>
 <path d="M60 52L63 59 71 59 65 64 67 70 60 66 53 70 55 64 49 59 57 59Z" fill="#ffe083"/></svg>`
document.getElementById('herd').innerHTML=
 '<div class="parade flight"><div>'+sleigh+animal()+animal()+'</div></div>'+
 '<div class="parade woods">'+animal()+animal(true)+'</div>'+
 '<div class="parade kittens">'+cat('#32273e')+cat('#be6328')+cat('#40324b')+'</div>'
})()
