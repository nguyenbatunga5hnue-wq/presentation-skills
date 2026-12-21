/* Cartoon mascots for the race board. MASCOT(kind, mood) -> SVG string.
   moods: idle · happy · shock · cry · sad · proud. Legs/body classes are animated in extra.css. */
(function(){
const SP={
 bunny:{vn:'Thỏ',c:'#F5F1EC',d:'#D9CFC4',belly:'#FFFFFF',leg:'#E4DAD0'},
 panda:{vn:'Gấu trúc',c:'#FFFFFF',d:'#2B2B33',belly:'#FFFFFF',leg:'#2B2B33',body:'#2B2B33'},
 fox:{vn:'Cáo',c:'#F0873A',d:'#B85A1C',belly:'#FFF4E6',leg:'#7A3A12'},
 penguin:{vn:'Cánh cụt',c:'#2E3A59',d:'#1D2740',belly:'#FFFFFF',leg:'#F29A2E'},
 cat:{vn:'Mèo',c:'#A9B6CB',d:'#7D8AA3',belly:'#EEF2F8',leg:'#7D8AA3'},
 frog:{vn:'Ếch',c:'#7CC46A',d:'#4E9A3E',belly:'#DDF3C9',leg:'#4E9A3E'},
 bear:{vn:'Gấu',c:'#B07A4C',d:'#7C5130',belly:'#EBCFA8',leg:'#7C5130'},
 chick:{vn:'Gà con',c:'#FFD84D',d:'#E9B41E',belly:'#FFF1A8',leg:'#F29A2E'}
};
const INK='#2A2230';
function ears(k,s){switch(k){
 case 'bunny':return `<g class="ear"><ellipse cx="45" cy="16" rx="8" ry="22" fill="${s.c}" stroke="${s.d}" stroke-width="2" transform="rotate(-10 45 16)"/><ellipse cx="45" cy="18" rx="4" ry="15" fill="#F8B8C8" transform="rotate(-10 45 18)"/></g><g class="ear e2"><ellipse cx="75" cy="16" rx="8" ry="22" fill="${s.c}" stroke="${s.d}" stroke-width="2" transform="rotate(12 75 16)"/><ellipse cx="75" cy="18" rx="4" ry="15" fill="#F8B8C8" transform="rotate(12 75 18)"/></g>`;
 case 'panda':return `<circle cx="36" cy="26" r="10" fill="${s.d}"/><circle cx="84" cy="26" r="10" fill="${s.d}"/>`;
 case 'bear':return `<circle cx="36" cy="26" r="11" fill="${s.c}"/><circle cx="36" cy="26" r="6" fill="${s.belly}"/><circle cx="84" cy="26" r="11" fill="${s.c}"/><circle cx="84" cy="26" r="6" fill="${s.belly}"/>`;
 case 'fox':return `<path d="M30 40 L34 8 L54 26Z" fill="${s.c}"/><path d="M33 20 L34 8 L42 15Z" fill="${INK}"/><path d="M90 40 L86 8 L66 26Z" fill="${s.c}"/><path d="M87 20 L86 8 L78 15Z" fill="${INK}"/>`;
 case 'cat':return `<path d="M30 42 L32 10 L54 26Z" fill="${s.c}"/><path d="M35 32 L36 17 L47 26Z" fill="#F8B8C8"/><path d="M90 42 L88 10 L66 26Z" fill="${s.c}"/><path d="M85 32 L84 17 L73 26Z" fill="#F8B8C8"/>`;
 case 'frog':return `<circle cx="42" cy="26" r="12" fill="${s.c}"/><circle cx="78" cy="26" r="12" fill="${s.c}"/>`;
 case 'chick':return `<path d="M56 22 Q58 8 64 14 Q66 6 70 16" fill="none" stroke="${s.d}" stroke-width="4" stroke-linecap="round"/>`;
 default:return ''}}
function patches(k,s){switch(k){
 case 'panda':return `<ellipse cx="47" cy="50" rx="9" ry="11" fill="${s.d}" transform="rotate(20 47 50)"/><ellipse cx="73" cy="50" rx="9" ry="11" fill="${s.d}" transform="rotate(-20 73 50)"/>`;
 case 'fox':return `<path d="M30 54 Q44 78 60 70 Q76 78 90 54 Q76 64 60 62 Q44 64 30 54Z" fill="${s.belly}"/>`;
 case 'penguin':return `<path d="M60 34 Q44 26 37 42 Q32 62 60 76 Q88 62 83 42 Q76 26 60 34Z" fill="#FFFFFF"/>`;
 case 'bear':return `<ellipse cx="60" cy="63" rx="13" ry="10" fill="${s.belly}"/>`;
 default:return ''}}
function nose(k){if(k==='penguin'||k==='chick')return `<path d="M54 57 L66 57 L60 64Z" fill="#F29A2E" stroke="#C9741A" stroke-width="1"/>`;
 if(k==='cat')return `<path d="M57 57 L63 57 L60 60Z" fill="#E8789A"/><g stroke="${INK}" stroke-width="1.2" opacity=".55"><line x1="40" y1="60" x2="26" y2="57"/><line x1="40" y1="63" x2="26" y2="65"/><line x1="80" y1="60" x2="94" y2="57"/><line x1="80" y1="63" x2="94" y2="65"/></g>`;
 if(k==='bunny')return `<path d="M57 57 L63 57 L60 60Z" fill="#E8789A"/>`;
 if(k==='frog')return '';
 return `<ellipse cx="60" cy="58" rx="4" ry="3" fill="${INK}"/>`}
function eyes(k,m){const L=47,R=73,Y=k==='frog'?27:50,w=k==='panda'||k==='penguin';
 const dot=(x)=>`<ellipse cx="${x}" cy="${Y}" rx="${k==='frog'?5:4}" ry="${k==='frog'?6:5}" fill="${w?'#fff':INK}"/>`+(w?`<circle cx="${x}" cy="${Y}" r="3" fill="${INK}"/>`:'')+`<circle cx="${x+1.5}" cy="${Y-2}" r="1.4" fill="#fff"/>`;
 const arc=(x,up)=>`<path d="M${x-6} ${Y+(up?2:-2)} Q${x} ${Y+(up?-6:6)} ${x+6} ${Y+(up?2:-2)}" fill="none" stroke="${w?'#fff':INK}" stroke-width="3" stroke-linecap="round"/>`;
 switch(m){
  case 'happy':case 'proud':return arc(L,1)+arc(R,1);
  case 'shock':return `<circle cx="${L}" cy="${Y}" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${L}" cy="${Y}" r="2.6" fill="${INK}"/><circle cx="${R}" cy="${Y}" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${R}" cy="${Y}" r="2.6" fill="${INK}"/>`;
  case 'cry':return arc(L,0)+arc(R,0)+`<g class="tear"><path d="M${L-2} ${Y+4} q-3 8 0 12 q3 -4 0 -12Z" fill="#5AB4F0"/></g><g class="tear t2"><path d="M${R+2} ${Y+4} q-3 8 0 12 q3 -4 0 -12Z" fill="#5AB4F0"/></g>`;
  case 'sad':return dot(L)+dot(R)+`<path d="M${L-8} ${Y-7} L${L+5} ${Y-12}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M${R+8} ${Y-7} L${R-5} ${Y-12}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  default:return dot(L)+dot(R)}}
function mouth(k,m){const Y=(k==='penguin'||k==='chick')?68:64;
 switch(m){
  case 'happy':case 'proud':return `<path d="M51 ${Y-2} Q60 ${Y+12} 69 ${Y-2}Z" fill="#9C2F3E"/><path d="M55 ${Y+4} Q60 ${Y+8} 65 ${Y+4} Q60 ${Y+2} 55 ${Y+4}Z" fill="#F07C8C"/>`;
  case 'shock':return `<ellipse cx="60" cy="${Y+2}" rx="4.5" ry="6" fill="#9C2F3E"/>`;
  case 'cry':return `<path d="M52 ${Y+6} Q56 ${Y-1} 60 ${Y+3} Q64 ${Y-1} 68 ${Y+6}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  case 'sad':return `<path d="M53 ${Y+4} Q60 ${Y-2} 67 ${Y+4}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  default:return `<path d="M54 ${Y} Q60 ${Y+5} 66 ${Y}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`}}
function extras(m){
 if(m==='shock')return `<path class="sweat" d="M92 30 q-6 10 0 14 q6 -4 0 -14Z" fill="#8FD0F7" stroke="#5AB4F0" stroke-width="1"/><g stroke="${INK}" stroke-width="2.4" stroke-linecap="round" class="zap"><line x1="98" y1="14" x2="104" y2="6"/><line x1="104" y1="20" x2="112" y2="16"/></g>`;
 if(m==='proud')return `<g class="crown"><path d="M42 14 L46 0 L54 9 L60 -2 L66 9 L74 0 L78 14Z" fill="#F7C531" stroke="#C99712" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="8" r="2.4" fill="#E2465A"/></g>`;
 if(m==='happy')return `<g class="spark"><path d="M14 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#F7C531"/><path d="M102 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#F7C531"/></g>`;
 return ''}
function MASCOT(k,m){const s=SP[k]||SP.bunny;m=m||'idle';
 const body=s.body||s.c;
 const tail=k==='fox'?`<path class="tail" d="M34 90 Q6 88 10 64 Q22 78 38 80Z" fill="${s.c}"/><path d="M12 70 Q10 64 10 64 Q16 72 20 74Z" fill="#fff"/>`:k==='bunny'?`<circle cx="34" cy="92" r="7" fill="#fff" stroke="${s.d}" stroke-width="1.5"/>`:'';
 const wing=k==='chick'||k==='penguin';
 return `<svg class="masc m-${m}" viewBox="-6 -10 132 132" aria-hidden="true">
 <ellipse class="shadow" cx="60" cy="116" rx="30" ry="4" fill="rgba(22,33,58,.16)"/>
 <g class="legs"><rect class="lg l1" x="44" y="96" width="12" height="18" rx="6" fill="${s.leg}"/><rect class="lg l2" x="64" y="96" width="12" height="18" rx="6" fill="${s.leg}"/></g>
 <g class="bod">${tail}<ellipse cx="60" cy="88" rx="27" ry="20" fill="${body}"/><ellipse cx="60" cy="92" rx="16" ry="12" fill="${s.belly}"/>
  <ellipse class="arm a1" cx="34" cy="84" rx="${wing?5:6}" ry="${wing?12:10}" fill="${k==='panda'?s.d:s.d}" transform="rotate(25 34 84)"/><ellipse class="arm a2" cx="86" cy="84" rx="${wing?5:6}" ry="${wing?12:10}" fill="${s.d}" transform="rotate(-25 86 84)"/></g>
 <g class="hd">${ears(k,s)}<circle cx="60" cy="48" r="30" fill="${s.c}" ${k==='panda'||k==='bunny'||k==='chick'?`stroke="${s.d}" stroke-width="1.5"`:''}/>${patches(k,s)}
  <ellipse cx="40" cy="61" rx="6" ry="3.6" fill="#F59AAE" opacity=".7"/><ellipse cx="80" cy="61" rx="6" ry="3.6" fill="#F59AAE" opacity=".7"/>
  ${eyes(k,m)}${nose(k)}${mouth(k,m)}</g>${extras(m)}</svg>`}
window.MASCOT=MASCOT;window.MASCOTS=SP;
})();
