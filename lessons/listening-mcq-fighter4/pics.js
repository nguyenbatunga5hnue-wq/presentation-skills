/* Cartoon mascots for the mountain race. MASCOT(kind, mood) -> SVG string.
   kinds: bunny · bear · dog · elephant · worm · butterfly · bee
   moods: idle · happy · proud · determined · nervous · tired · sad · cry · shock
   Parts carry classes animated in extra.css (legs, wings, worm segments, eyes blink, tears…). */
(function(){
const SP={
 bunny:{vn:'Thỏ',c:'#F5F1EC',d:'#D9CFC4',belly:'#FFFFFF',leg:'#E4DAD0',line:1},
 bear:{vn:'Gấu',c:'#B07A4C',d:'#7C5130',belly:'#EBCFA8',leg:'#7C5130'},
 dog:{vn:'Chó',c:'#E8C79A',d:'#A8743E',belly:'#FFF3E0',leg:'#C9975E'},
 elephant:{vn:'Voi',c:'#AEB8CA',d:'#7F8BA0',belly:'#D9DFEA',leg:'#8D98AC'},
 worm:{vn:'Giun',c:'#F6A5B7',d:'#D9738C',belly:'#FCD3DC',leg:'#D9738C'},
 butterfly:{vn:'Bướm',c:'#C9A8F2',d:'#8E6CC8',belly:'#ECE0FC',leg:'#5E4596'},
 bee:{vn:'Ong',c:'#FFD43B',d:'#D99A0B',belly:'#FFE680',leg:'#2A2230'}
};
const INK='#2A2230';
/* behind the head */
function ears(k,s){switch(k){
 case 'bunny':return `<g class="ear"><ellipse cx="45" cy="16" rx="8" ry="22" fill="${s.c}" stroke="${s.d}" stroke-width="2" transform="rotate(-10 45 16)"/><ellipse cx="45" cy="18" rx="4" ry="15" fill="#F8B8C8" transform="rotate(-10 45 18)"/></g><g class="ear e2"><ellipse cx="75" cy="16" rx="8" ry="22" fill="${s.c}" stroke="${s.d}" stroke-width="2" transform="rotate(12 75 16)"/><ellipse cx="75" cy="18" rx="4" ry="15" fill="#F8B8C8" transform="rotate(12 75 18)"/></g>`;
 case 'bear':return `<circle cx="36" cy="26" r="11" fill="${s.c}"/><circle cx="36" cy="26" r="6" fill="${s.belly}"/><circle cx="84" cy="26" r="11" fill="${s.c}"/><circle cx="84" cy="26" r="6" fill="${s.belly}"/>`;
 case 'elephant':return `<g class="eflap"><ellipse cx="25" cy="50" rx="21" ry="25" fill="${s.c}" stroke="${s.d}" stroke-width="2"/><ellipse cx="25" cy="51" rx="13" ry="17" fill="#F3C6D0"/></g><g class="eflap e2"><ellipse cx="95" cy="50" rx="21" ry="25" fill="${s.c}" stroke="${s.d}" stroke-width="2"/><ellipse cx="95" cy="51" rx="13" ry="17" fill="#F3C6D0"/></g>`;
 case 'butterfly':case 'bee':{const t=k==='bee'?INK:s.d;return `<g class="ant"><path d="M48 24 Q42 6 32 4" fill="none" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="4" r="4" fill="${k==='bee'?INK:'#F7A6C8'}"/></g><g class="ant a2"><path d="M72 24 Q78 6 88 4" fill="none" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/><circle cx="88" cy="4" r="4" fill="${k==='bee'?INK:'#F7A6C8'}"/></g>`}
 case 'worm':return `<path d="M60 19 Q56 6 64 2" fill="none" stroke="${s.d}" stroke-width="3" stroke-linecap="round"/><circle cx="65" cy="3" r="3.4" fill="#FFD84D"/>`;
 default:return ''}}
/* on the face, before the eyes */
function over(k,s){switch(k){
 case 'bear':return `<ellipse cx="60" cy="63" rx="13" ry="10" fill="${s.belly}"/>`;
 case 'dog':return `<ellipse cx="73" cy="48" rx="10" ry="9" fill="#D3A56C"/><ellipse cx="60" cy="63" rx="14" ry="10" fill="${s.belly}"/><g class="dear"><path d="M34 28 Q18 30 20 58 Q26 64 34 52 Q36 40 40 32Z" fill="${s.d}"/></g><g class="dear e2"><path d="M86 28 Q102 30 100 58 Q94 64 86 52 Q84 40 80 32Z" fill="${s.d}"/></g>`;
 case 'bee':return `<path d="M38 30 Q60 20 82 30" fill="none" stroke="${INK}" stroke-width="0" />`;
 default:return ''}}
function nose(k,s){switch(k){
 case 'bunny':return `<path d="M57 57 L63 57 L60 60Z" fill="#E8789A"/>`;
 case 'dog':return `<ellipse cx="60" cy="57" rx="6" ry="4.2" fill="${INK}"/><ellipse cx="58" cy="55.6" rx="2" ry="1.1" fill="#fff" opacity=".7"/>`;
 case 'elephant':return `<g class="trunk"><path d="M60 54 Q60 72 66 80 Q72 88 79 82" fill="none" stroke="${s.d}" stroke-width="13" stroke-linecap="round"/><path d="M60 54 Q60 72 66 80 Q72 88 79 82" fill="none" stroke="${s.c}" stroke-width="9" stroke-linecap="round"/><g stroke="${s.d}" stroke-width="1.4" opacity=".7"><line x1="56" y1="64" x2="64" y2="64"/><line x1="57" y1="70" x2="65" y2="69"/></g></g>`;
 case 'worm':case 'butterfly':case 'bee':return '';
 default:return `<ellipse cx="60" cy="58" rx="4" ry="3" fill="${INK}"/>`}}
function eyes(k,m){const L=47,R=73,Y=50;
 const dot=(x,dx=0)=>`<ellipse cx="${x+dx}" cy="${Y}" rx="4.2" ry="5.2" fill="${INK}"/><circle cx="${x+dx+1.5}" cy="${Y-2}" r="1.5" fill="#fff"/>`;
 const arc=(x,up)=>`<path d="M${x-6} ${Y+(up?2:-2)} Q${x} ${Y+(up?-6:6)} ${x+6} ${Y+(up?2:-2)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
 const g=s=>`<g class="eyes">${s}</g>`;
 switch(m){
  case 'happy':case 'proud':return arc(L,1)+arc(R,1);
  case 'shock':return `<circle cx="${L}" cy="${Y}" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${L}" cy="${Y}" r="2.6" fill="${INK}"/><circle cx="${R}" cy="${Y}" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${R}" cy="${Y}" r="2.6" fill="${INK}"/>`;
  case 'cry':return arc(L,0)+arc(R,0)+`<g class="tear"><path d="M${L-2} ${Y+4} q-3 8 0 12 q3 -4 0 -12Z" fill="#5AB4F0"/></g><g class="tear t2"><path d="M${R+2} ${Y+4} q-3 8 0 12 q3 -4 0 -12Z" fill="#5AB4F0"/></g>`;
  case 'sad':return g(dot(L)+dot(R))+`<path d="M${L-8} ${Y-7} L${L+5} ${Y-12}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M${R+8} ${Y-7} L${R-5} ${Y-12}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  case 'determined':return g(dot(L)+dot(R))+`<path d="M${L-8} ${Y-12} L${L+5} ${Y-7}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${R+8} ${Y-12} L${R-5} ${Y-7}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  case 'nervous':return `<g class="peek"><circle cx="${L}" cy="${Y}" r="6.4" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="${L-2.6}" cy="${Y+.5}" r="3" fill="${INK}"/><circle cx="${R}" cy="${Y}" r="6.4" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="${R-2.6}" cy="${Y+.5}" r="3" fill="${INK}"/></g><path d="M${L-7} ${Y-10} Q${L} ${Y-14} ${L+6} ${Y-11}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${R-6} ${Y-11} Q${R} ${Y-14} ${R+7} ${Y-10}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
  case 'tired':return `<path d="M${L-6} ${Y} Q${L} ${Y+4} ${L+6} ${Y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${L-7} ${Y-3} L${L+7} ${Y-3}" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M${R-6} ${Y} Q${R} ${Y+4} ${R+6} ${Y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${R-7} ${Y-3} L${R+7} ${Y-3}" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
  default:return g(dot(L)+dot(R))}}
function mouth(k,m){const X=k==='elephant'?47:60,Y=k==='elephant'?70:k==='dog'?66:k==='worm'||k==='butterfly'||k==='bee'?62:64;
 const S=(d)=>`<g transform="translate(${X-60} 0)">${d}</g>`;
 switch(m){
  case 'happy':case 'proud':return S(`<path d="M51 ${Y-2} Q60 ${Y+12} 69 ${Y-2}Z" fill="#9C2F3E"/><path d="M55 ${Y+4} Q60 ${Y+8} 65 ${Y+4} Q60 ${Y+2} 55 ${Y+4}Z" fill="#F07C8C"/>`);
  case 'shock':return S(`<ellipse cx="60" cy="${Y+2}" rx="4.5" ry="6" fill="#9C2F3E"/>`);
  case 'cry':return S(`<path d="M52 ${Y+6} Q56 ${Y-1} 60 ${Y+3} Q64 ${Y-1} 68 ${Y+6}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`);
  case 'sad':return S(`<path d="M53 ${Y+4} Q60 ${Y-2} 67 ${Y+4}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`);
  case 'determined':return S(`<path d="M53 ${Y+2} Q60 ${Y} 67 ${Y+2}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);
  case 'nervous':return S(`<path d="M51 ${Y+2} q2.25 -3 4.5 0 t4.5 0 t4.5 0 t4.5 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
  case 'tired':return S(`<ellipse class="pant" cx="60" cy="${Y+3}" rx="5" ry="4" fill="#9C2F3E"/><path d="M57 ${Y+5} Q60 ${Y+10} 63 ${Y+5}Z" fill="#F07C8C"/>`);
  default:return S(`<path d="M54 ${Y} Q60 ${Y+5} 66 ${Y}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`)}}
function extras(m){
 if(m==='shock')return `<path class="sweat" d="M92 30 q-6 10 0 14 q6 -4 0 -14Z" fill="#8FD0F7" stroke="#5AB4F0" stroke-width="1"/><g stroke="${INK}" stroke-width="2.4" stroke-linecap="round" class="zap"><line x1="98" y1="14" x2="104" y2="6"/><line x1="104" y1="20" x2="112" y2="16"/></g>`;
 if(m==='nervous')return `<path class="sweat" d="M90 34 q-5 9 0 12 q5 -3 0 -12Z" fill="#8FD0F7" stroke="#5AB4F0" stroke-width="1"/>`;
 if(m==='tired')return `<path class="sweat" d="M88 30 q-5 9 0 12 q5 -3 0 -12Z" fill="#8FD0F7" stroke="#5AB4F0" stroke-width="1"/><path class="sweat s2" d="M30 34 q-4 7 0 10 q4 -3 0 -10Z" fill="#8FD0F7" stroke="#5AB4F0" stroke-width="1"/><g class="puff"><circle cx="100" cy="70" r="5" fill="#fff" stroke="#C9D3E3" stroke-width="1.5"/><circle cx="109" cy="64" r="3.6" fill="#fff" stroke="#C9D3E3" stroke-width="1.5"/></g>`;
 if(m==='determined')return `<g class="fire"><path d="M100 22 l4 -10 l2 7 l4 -9" fill="none" stroke="#E9925A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
 if(m==='proud')return `<g class="crown"><path d="M42 14 L46 0 L54 9 L60 -2 L66 9 L74 0 L78 14Z" fill="#F7C531" stroke="#C99712" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="8" r="2.4" fill="#E2465A"/></g>`;
 if(m==='happy')return `<g class="spark"><path d="M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#F7C531"/><path d="M102 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#F7C531"/></g>`;
 return ''}
function wings(k){
 if(k==='butterfly')return `<g class="wing"><path d="M58 82 Q30 46 8 60 Q-2 80 20 90 Q4 104 22 116 Q42 120 58 94Z" fill="#F7A6C8" stroke="#D9738C" stroke-width="2"/><circle cx="22" cy="72" r="6" fill="#FFD84D"/><circle cx="26" cy="104" r="4.5" fill="#8FD0F7"/></g><g class="wing w2"><path d="M62 82 Q90 46 112 60 Q122 80 100 90 Q116 104 98 116 Q78 120 62 94Z" fill="#F7A6C8" stroke="#D9738C" stroke-width="2"/><circle cx="98" cy="72" r="6" fill="#FFD84D"/><circle cx="94" cy="104" r="4.5" fill="#8FD0F7"/></g>`;
 if(k==='bee')return `<g class="wing"><ellipse cx="30" cy="70" rx="17" ry="11" fill="rgba(220,240,255,.85)" stroke="#9CC7EA" stroke-width="2" transform="rotate(-30 30 70)"/></g><g class="wing w2"><ellipse cx="90" cy="70" rx="17" ry="11" fill="rgba(220,240,255,.85)" stroke="#9CC7EA" stroke-width="2" transform="rotate(30 90 70)"/></g>`;
 return ''}
function body(k,s){
 if(k==='worm')return `<g class="wseg">${[[2,106,9],[18,104,11],[36,100,14]].map(([x,y,r],j)=>`<circle class="sg s${j}" cx="${x}" cy="${y}" r="${r}" fill="${s.c}" stroke="${s.d}" stroke-width="1.6"/>`).join('')}<ellipse class="sg s3" cx="60" cy="94" rx="20" ry="16" fill="${s.c}" stroke="${s.d}" stroke-width="1.6"/><path d="M48 90 Q60 96 72 90" fill="none" stroke="${s.d}" stroke-width="1.6"/></g>`;
 const narrow=k==='butterfly';
 let b=`<ellipse cx="60" cy="88" rx="${narrow?14:27}" ry="20" fill="${s.c}"/>`;
 if(k==='bee')b+=`<path d="M36 78 L84 78 L86.6 84 L33.4 84Z" fill="${INK}"/><path d="M33.4 92 L86.6 92 L84 98 L36 98Z" fill="${INK}"/><path d="M56 107 L60 115 L64 107Z" fill="${INK}"/>`;
 else if(!narrow)b+=`<ellipse cx="60" cy="92" rx="16" ry="12" fill="${s.belly}"/>`;
 else b+=`<g stroke="${s.d}" stroke-width="1.6" opacity=".6"><line x1="50" y1="84" x2="70" y2="84"/><line x1="49" y1="92" x2="71" y2="92"/><line x1="51" y1="100" x2="69" y2="100"/></g>`;
 const tail=k==='bunny'?`<circle cx="34" cy="92" r="7" fill="#fff" stroke="${s.d}" stroke-width="1.5"/>`:k==='dog'?`<path class="tail" d="M34 86 Q18 80 20 66" fill="none" stroke="${s.d}" stroke-width="6" stroke-linecap="round"/>`:k==='elephant'?`<path d="M34 92 Q26 96 24 104" fill="none" stroke="${s.d}" stroke-width="3" stroke-linecap="round"/>`:'';
 const ax=narrow?44:34,bx=narrow?76:86;
 return tail+b+`<ellipse class="arm a1" cx="${ax}" cy="84" rx="6" ry="10" fill="${s.d}" transform="rotate(25 ${ax} 84)"/><ellipse class="arm a2" cx="${bx}" cy="84" rx="6" ry="10" fill="${s.d}" transform="rotate(-25 ${bx} 84)"/>`}
function MASCOT(k,m){const s=SP[k]||SP.bunny;if(!SP[k])k='bunny';m=m||'idle';
 const legs=k==='worm'?'':`<g class="legs"><rect class="lg l1" x="${k==='bee'||k==='butterfly'?50:44}" y="96" width="${k==='bee'||k==='butterfly'?8:12}" height="18" rx="5" fill="${s.leg}"/><rect class="lg l2" x="${k==='bee'||k==='butterfly'?62:64}" y="96" width="${k==='bee'||k==='butterfly'?8:12}" height="18" rx="5" fill="${s.leg}"/></g>`;
 return `<svg class="masc k-${k} m-${m}" viewBox="-6 -10 132 132" aria-hidden="true">
 <ellipse class="shadow" cx="60" cy="116" rx="30" ry="4" fill="rgba(22,33,58,.16)"/>
 ${wings(k)}${legs}
 <g class="bod">${body(k,s)}</g>
 <g class="hd">${ears(k,s)}<circle cx="60" cy="48" r="30" fill="${s.c}" ${s.line?`stroke="${s.d}" stroke-width="1.5"`:''}/>${over(k,s)}
  <ellipse cx="40" cy="61" rx="6" ry="3.6" fill="#F59AAE" opacity=".7"/><ellipse cx="80" cy="61" rx="6" ry="3.6" fill="#F59AAE" opacity=".7"/>
  ${eyes(k,m)}${nose(k,s)}${mouth(k,m)}</g>${extras(m)}</svg>`}
window.MASCOT=MASCOT;window.MASCOTS=SP;
})();
