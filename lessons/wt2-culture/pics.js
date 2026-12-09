/* Motion graphics for the WT2 · Culture & globalisation deck: window.MG[key] → animated SVG (viewBox 120×90).
   Animations are the .m-* classes in extra.css; they loop slowly and stop under prefers-reduced-motion. */
(function(){
const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',pap:'#FFFFFF',red:'#B42318',sky:'#E3ECFC'};
const svg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
const coin=(x,y,r,cl)=>`<g${cl?` class="${cl}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><path d="M${x} ${y-r*.5}v${r}" stroke="${K.ink}" stroke-width="2"/></g>`;
const head=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><path d="M${x-8} ${y+19}a8 9 0 0 1 16 0z" fill="${c}"/>`;
const building=(x,y,w,h,c)=>`<path d="M${x-4} ${y}L${x+w/2} ${y-14}L${x+w+4} ${y}Z" fill="${c||K.ink}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+
  [0,1,2].map(i=>`<rect x="${x+5+i*(w-10)/3}" y="${y+5}" width="${(w-10)/3-4}" height="${h-10}" fill="${K.sky}"/>`).join('');
const MG={
 house:svg(`<rect x="20" y="74" width="80" height="10" rx="2" fill="${K.ink}"/><path d="M28 74V40M92 74V40M60 74V40M28 57h64" stroke="#8A5A34" stroke-width="4"/>`+
  `<g class="m-hop"><rect x="32" y="44" width="24" height="9" rx="2" fill="${K.blue}"/><rect x="64" y="61" width="24" height="9" rx="2" fill="${K.grn}"/></g><rect x="32" y="61" width="24" height="9" rx="2" fill="${K.pur}"/><rect x="64" y="44" width="24" height="9" rx="2" fill="${K.yel}"/>`+
  `<path d="M18 40L60 10L102 40z" fill="${K.ora}" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/>`),
 /* ---------- council meeting ---------- */
 chair:svg(head(46,22,K.ora)+`<rect x="14" y="52" width="92" height="10" rx="3" fill="#8A5A34"/><path d="M22 62v22M98 62v22" stroke="#8A5A34" stroke-width="5"/><rect x="72" y="46" width="22" height="6" rx="2" fill="${K.ink}"/>`+
  `<g transform="translate(80 30)"><g class="m-gavel"><path d="M0 0l14 14" stroke="#7A4E2D" stroke-width="4" stroke-linecap="round"/><rect x="-10" y="-8" width="16" height="10" rx="2" transform="rotate(45)" fill="#7A4E2D"/></g></g>`),
 /* ---------- six axes ---------- */
 ax1:svg(building(62,40,46,40)+coin(26,18,8,'m-fall a')+coin(40,10,7,'m-fall b')+coin(22,2,6,'m-fall c')+
  `<path d="M8 82h104" stroke="${K.ink}" stroke-width="3"/><rect x="10" y="58" width="40" height="24" rx="4" fill="${K.ora}"/><rect x="22" y="54" width="16" height="6" rx="2" fill="${K.ink}"/>`),
 ax2:svg(`<rect x="38" y="8" width="44" height="74" rx="8" fill="${K.ink}"/><rect x="43" y="16" width="34" height="54" rx="3" fill="${K.sky}"/>`+
  [0,1,2].map(i=>`<rect class="m-grow g${i}" x="${48+i*9}" y="${60-[12,22,32][i]}" width="6" height="${[12,22,32][i]}" fill="${i==2?K.ora:K.blue}"/>`).join('')+
  `<path class="m-wave2" d="M92 22a14 14 0 0 1 0 22M100 15a24 24 0 0 1 0 36" fill="none" stroke="${K.ora}" stroke-width="4" stroke-linecap="round"/>`),
 ax3:svg(`<circle cx="60" cy="45" r="32" fill="${K.grn}" opacity=".15"/><g class="m-spin slow2"><path d="M60 13a32 32 0 0 1 30 20" fill="none" stroke="${K.grn}" stroke-width="5" stroke-linecap="round"/><path d="M92 28l-1 9-8-3z" fill="${K.grn}"/>`+
  `<path d="M88 60a32 32 0 0 1-40 15" fill="none" stroke="${K.grn}" stroke-width="5" stroke-linecap="round"/><path d="M50 80l-9-3 6-7z" fill="${K.grn}"/><path d="M33 64a32 32 0 0 1 4-40" fill="none" stroke="${K.grn}" stroke-width="5" stroke-linecap="round"/><path d="M30 22l9-3 0 9z" fill="${K.grn}"/></g>`+
  `<path class="m-leaf" d="M60 60c-14-4-16-20-4-30c6 8 14 18 4 30z" fill="${K.grn}"/><path d="M60 60l-3-22" stroke="#fff" stroke-width="2"/>`),
 ax4:svg(`<path d="M14 70c16-6 30-6 46 0c16-6 30-6 46 0V30c-16-6-30-6-46 0c-16-6-30-6-46 0z" fill="${K.pap}" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M60 30v40" stroke="${K.ink}" stroke-width="3"/>`+
  `<g class="m-grow"><path d="M60 30V8" stroke="${K.grn}" stroke-width="4"/><path d="M60 16c-8 0-12-6-12-10c8 0 12 4 12 10zM60 12c8 0 12-6 12-10c-8 0-12 4-12 10z" fill="${K.grn}"/></g>`),
 ax5:svg(head(30,26,K.blue)+head(60,18,K.ora)+head(90,26,K.blue)+`<path d="M24 70h18l6-12 8 22 8-30 6 20h26" fill="none" stroke="${K.red}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" class="m-draw loop" pathLength="1"/>`),
 ax6:svg(`<circle cx="60" cy="45" r="34" fill="${K.blue}"/><ellipse class="m-globe" cx="60" cy="45" rx="16" ry="34" fill="none" stroke="#fff" stroke-width="3"/><path d="M26 45h68M31 28h58M31 62h58" stroke="#ffffff99" stroke-width="2.5"/><circle cx="60" cy="45" r="34" fill="none" stroke="${K.ink}" stroke-width="3"/>`+
  `<g class="m-bob"><path d="M96 8v22" stroke="${K.ink}" stroke-width="2"/><ellipse cx="96" cy="36" rx="9" ry="10" fill="${K.red}"/><path d="M90 28h12M90 44h12" stroke="${K.yel}" stroke-width="3"/></g>`),
 /* ---------- lens ---------- */
 lens:svg(`<rect x="8" y="14" width="64" height="62" rx="6" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3].map(i=>`<rect x="16" y="${24+i*12}" width="${[46,38,44,30][i]}" height="5" rx="2.5" fill="${K.line}"/>`).join('')+
  `<g class="m-lens2"><circle cx="0" cy="0" r="16" fill="#ffffffaa" stroke="${K.ora}" stroke-width="5"/><path d="M12 12l14 14" stroke="${K.ora}" stroke-width="7" stroke-linecap="round"/><circle cx="-5" cy="-5" r="4" fill="${K.yel}"/></g>`),
 /* ---------- tax ---------- */
 stairs:svg(`<path d="M8 82h104" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3,4].map(i=>`<rect class="m-grow g${i%4}" x="${12+i*20}" y="${80-(i+1)*13}" width="18" height="${(i+1)*13}" rx="2" fill="${i==4?K.ora:K.blue}" opacity="${.55+i*.1}"/>`).join('')+
  `<g class="m-climb">${head(0,0,K.ink)}</g>`),
 school:svg(building(20,40,80,40,K.red)+`<rect x="52" y="58" width="16" height="22" fill="${K.ora}"/><path d="M60 26V4" stroke="${K.ink}" stroke-width="2.5"/><path class="m-wave" d="M61 5h18l-5 5 5 5H61z" fill="${K.red}"/>`),
 hospital:svg(building(20,36,80,44,K.blue)+`<g class="m-pulse"><rect x="52" y="44" width="16" height="30" rx="2" fill="${K.red}"/><rect x="45" y="51" width="30" height="16" rx="2" fill="${K.red}"/></g>`),
 balance:svg(`<path d="M60 18v58M42 80h36" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/><g class="m-tilt"><line x1="22" y1="24" x2="98" y2="24" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`+
  `<path d="M22 24l-10 22h20zM98 24l-10 22h20z" fill="none" stroke="${K.ink}" stroke-width="2"/><path d="M10 46a12 6 0 0 0 24 0z" fill="${K.blue}"/><path d="M86 46a12 6 0 0 0 24 0z" fill="${K.ora}"/></g><circle cx="60" cy="22" r="4.5" fill="${K.ink}"/>`),
 /* ---------- lesson 2: technology, media & work ---------- */
 wfh:svg(`<path d="M14 36L60 8l46 28" fill="none" stroke="${K.ink}" stroke-width="3.5" stroke-linejoin="round"/><path d="M22 32v50h76V32" fill="none" stroke="${K.ink}" stroke-width="3"/>`+
  `<rect x="36" y="44" width="40" height="26" rx="3" fill="${K.ink}"/><rect x="40" y="48" width="32" height="18" fill="${K.sky}"/><path d="M45 54h14M45 60h20" stroke="${K.blue}" stroke-width="2.5" class="m-wave2"/><path d="M30 72h52l-4 5H34z" fill="${K.line}" stroke="${K.ink}" stroke-width="2"/>`+
  `<rect x="84" y="62" width="9" height="11" rx="2" fill="${K.ora}"/><g class="m-hop"><path d="M86 58q2-4 0-7M90 58q2-4 0-7" stroke="${K.line}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`),
 kidgame:svg(`<rect x="16" y="8" width="88" height="50" rx="6" fill="${K.ink}"/><rect x="21" y="13" width="78" height="40" rx="3" fill="${K.blue}"/>`+
  `<g class="m-bob"><rect x="40" y="30" width="10" height="10" fill="${K.yel}"/></g><rect x="70" y="24" width="8" height="22" fill="${K.grn}"/><path d="M52 58l-6 8h28l-6-8" fill="${K.ink}"/>`+
  `<g class="m-wig"><rect x="34" y="68" width="52" height="18" rx="9" fill="${K.ora}" stroke="${K.ink}" stroke-width="2.5"/><path d="M44 77h10M49 72v10" stroke="${K.ink}" stroke-width="3"/><circle cx="72" cy="74" r="2.5" fill="${K.ink}"/><circle cx="78" cy="79" r="2.5" fill="${K.ink}"/></g>`),
 data:svg(`<rect x="10" y="20" width="32" height="58" rx="6" fill="${K.ink}"/><rect x="14" y="26" width="24" height="44" rx="2" fill="${K.sky}"/><circle cx="26" cy="40" r="6" fill="${K.blue}"/><path d="M17 58a9 9 0 0 1 18 0z" fill="${K.blue}"/>`+
  `<path d="M74 40a14 14 0 0 1 27-4a11 11 0 0 1 3 22H76a10 10 0 0 1-2-18z" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><rect x="80" y="62" width="26" height="20" rx="3" fill="${K.ora}"/><path d="M86 62v-6a7 7 0 0 1 14 0v6" fill="none" stroke="${K.ink}" stroke-width="3"/>`+
  `<circle cx="44" cy="44" r="3.5" fill="${K.blue}" class="m-flow a"/><circle cx="44" cy="44" r="3.5" fill="${K.ora}" class="m-flow b"/><circle cx="44" cy="44" r="3.5" fill="${K.grn}" class="m-flow c"/>`),
 robot:svg(`<path d="M8 84h104" stroke="${K.ink}" stroke-width="3"/><rect x="18" y="72" width="30" height="12" rx="3" fill="${K.ink}"/><path d="M33 72V48" stroke="${K.ora}" stroke-width="9" stroke-linecap="round"/><circle cx="33" cy="48" r="7" fill="${K.ink}"/>`+
  `<g class="m-wig"><path d="M33 48L70 24" stroke="${K.ora}" stroke-width="8" stroke-linecap="round"/><circle cx="70" cy="24" r="6" fill="${K.ink}"/><path d="M70 24l14 14M84 38l-6 6M84 38l6-4" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/></g>`+
  `<g class="m-slide2"><rect x="66" y="66" width="16" height="12" rx="2" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/><rect x="92" y="66" width="16" height="12" rx="2" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/></g><path d="M58 79h58" stroke="${K.line}" stroke-width="4"/>`),
 coder:svg(`<rect x="18" y="8" width="84" height="56" rx="5" fill="${K.ink}"/><rect x="23" y="13" width="74" height="46" rx="2" fill="#1E2A47"/>`+
  `<path d="M30 22h22M36 31h34M36 40h26M30 49h18" stroke="${K.yel}" stroke-width="3.5" stroke-linecap="round" pathLength="1" class="m-tick"/><path d="M58 22h14M76 31h10" stroke="${K.grn}" stroke-width="3.5" stroke-linecap="round"/>`+
  `<path d="M54 64l-4 10h20l-4-10" fill="${K.ink}"/><rect x="30" y="76" width="60" height="8" rx="2" fill="${K.line}" stroke="${K.ink}" stroke-width="2"/>`),
 clock:svg(`<circle cx="60" cy="45" r="34" fill="${K.pap}" stroke="${K.ink}" stroke-width="4"/>`+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return `<path d="M${60+28*Math.sin(a)} ${45-28*Math.cos(a)}L${60+31*Math.sin(a)} ${45-31*Math.cos(a)}" stroke="${K.ink}" stroke-width="2.5"/>`}).join('')+
  `<path d="M60 45V29" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/><path d="M60 45V19" stroke="${K.ora}" stroke-width="3" stroke-linecap="round" class="m-spin"/><circle cx="60" cy="45" r="4" fill="${K.ink}"/>`),
 calendar:svg(`<rect x="22" y="14" width="76" height="68" rx="6" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><rect x="22" y="14" width="76" height="16" rx="6" fill="${K.blue}"/><path d="M38 8v12M82 8v12" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`+
  [0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${31+(i%3)*21}" y="${36+Math.floor(i/3)*15}" width="15" height="10" rx="2" fill="${K.sky}"/>`).join('')+
  `<path d="M33 41l4 4 7-8M54 56l4 4 7-8M75 71l4 4 7-8" stroke="${K.grn}" stroke-width="3" fill="none" stroke-linecap="round" pathLength="1" class="m-tick"/>`),
 live:svg(`<rect x="34" y="6" width="52" height="80" rx="8" fill="${K.ink}"/><rect x="39" y="14" width="42" height="64" rx="3" fill="${K.sky}"/>`+head(60,32,K.ora)+`<rect x="48" y="56" width="24" height="12" rx="2" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/>`+
  `<g class="m-pulse"><rect x="42" y="17" width="20" height="9" rx="2" fill="${K.red}"/></g><text x="52" y="24" font-size="7" font-weight="700" fill="#fff" text-anchor="middle">LIVE</text>`+
  `<g class="m-hop"><path d="M98 40c-4-6-12-2-8 4l8 8 8-8c4-6-4-10-8-4z" fill="${K.red}"/></g><g class="m-hop h2"><path d="M18 52c-3-5-10-2-7 3l7 7 7-7c3-5-4-8-7-3z" fill="${K.ora}"/></g><g class="m-hop h1"><path d="M104 66c-3-4-8-1-5 3l5 5 5-5c3-4-2-7-5-3z" fill="${K.ora}"/></g>`),
 star:svg(`<g class="m-pulse"><path d="M60 6l9 19 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z" fill="${K.yel}" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/></g>`+
  head(22,62,K.blue)+head(98,62,K.grn)+head(60,70,K.ora).replace('r="6"','r="5"')),
 lonely:svg(`<g opacity=".3">${head(18,40,K.line)}${head(102,40,K.line)}</g><rect x="34" y="58" width="52" height="6" rx="2" fill="#8A5A34"/><path d="M40 64v20M80 64v20" stroke="#8A5A34" stroke-width="4"/>`+
  head(60,30,K.blue)+`<rect x="46" y="44" width="28" height="14" rx="2" fill="${K.ink}"/><g class="m-wave2"><path d="M86 18q8-4 6-12M96 24q10-2 12-10" stroke="${K.line}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`),
 leak:svg(`<rect x="34" y="34" width="52" height="40" rx="6" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/><path d="M44 34V22a16 16 0 0 1 30-8" fill="none" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="50" r="5" fill="${K.ink}"/><path d="M60 50v12" stroke="${K.ink}" stroke-width="4"/>`+
  `<path d="M52 74l4-6 6 4 6-6" fill="none" stroke="${K.red}" stroke-width="3"/>`+[0,1,2].map(i=>`<rect x="${48+i*10}" y="74" width="6" height="6" rx="1" fill="${[K.blue,K.grn,K.yel][i]}" class="m-drop2 d${i}"/>`).join('')),
 grad:svg(`<path d="M60 14L104 32L60 50L16 32Z" fill="${K.ink}"/><path d="M34 40v16q26 14 52 0V40" fill="${K.blue}" stroke="${K.ink}" stroke-width="3"/><g class="m-swing"><path d="M100 33v22" stroke="${K.yel}" stroke-width="3"/><circle cx="100" cy="58" r="4" fill="${K.yel}"/></g>`+
  `<g class="m-spin" style="transform-origin:92px 74px"><path d="M84 66l16 16M82 70a6 6 0 1 1 6 -6" stroke="${K.ora}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`),
 family:svg(`${head(32,30,K.blue)}${head(88,30,K.red)}<g class="m-hop">${head(60,52,K.yel)}</g><path d="M20 84h80" stroke="${K.ink}" stroke-width="3"/>`+
  `<g class="m-pulse"><path d="M60 14q-6 -6 -10 -2t2 10l8 7 8 -7q6 -6 2 -10t-10 2z" fill="${K.red}"/></g>`),
 jail:svg(`<rect x="18" y="16" width="84" height="64" rx="4" fill="${K.sky}" stroke="${K.ink}" stroke-width="3"/>${head(60,40,K.ora)}`+
  `<g class="m-slide">${[30,44,58,72,86].map(x=>`<path d="M${x} 18v60" stroke="${K.ink}" stroke-width="4"/>`).join('')}</g><path d="M18 84h84" stroke="${K.ink}" stroke-width="3"/>`),
 happy:svg(`${[0,1,2,3].map(i=>`<rect x="18" y="${72-i*9}" width="34" height="8" rx="3" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/>`).join('')}`+
  `<g class="m-pulse"><circle cx="84" cy="44" r="22" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><circle cx="77" cy="40" r="2.5" fill="${K.ink}"/><circle cx="91" cy="40" r="2.5" fill="${K.ink}"/><path d="M75 50q9 8 18 0" stroke="${K.ink}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`),
 root:svg(`<rect x="56" y="34" width="8" height="30" fill="#8A5A34"/><g class="m-grow"><circle cx="60" cy="24" r="18" fill="${K.grn}"/><circle cx="44" cy="30" r="10" fill="${K.grn}"/><circle cx="76" cy="30" r="10" fill="${K.grn}"/></g>`+
  `<path d="M14 64h92" stroke="${K.ink}" stroke-width="3"/><g class="m-draw"><path d="M60 64v18M60 70l-16 12M60 70l16 12M60 66l-30 8M60 66l30 8" stroke="${K.ora}" stroke-width="3" fill="none" stroke-linecap="round" pathLength="1"/></g>`),
 teacher:svg(`<rect x="12" y="12" width="64" height="44" rx="3" fill="#2F5D50" stroke="#8A5A34" stroke-width="4"/><g class="m-draw"><path d="M22 26h30M22 36h40M22 46h22" stroke="#fff" stroke-width="3" fill="none" pathLength="1"/></g>${head(92,46,K.blue)}<g class="m-swing"><path d="M84 52L68 40" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/></g>`),
 /* ---------- Chuyên đề 6 · Văn hóa & toàn cầu hóa ---------- */
 lantern:svg(`<path d="M10 14h100" stroke="${K.ink}" stroke-width="2.5"/>`+[[30,'#C92A2A',0],[60,K.yel,.4],[90,'#7048E8',.8]].map(([x,c,d])=>`<g class="m-bob" style="animation-delay:${d}s"><path d="M${x} 14v10" stroke="${K.ink}" stroke-width="2"/><ellipse cx="${x}" cy="42" rx="13" ry="17" fill="${c}" stroke="${K.ink}" stroke-width="2.5"/><rect x="${x-7}" y="23" width="14" height="4" fill="${K.yel}"/><rect x="${x-7}" y="57" width="14" height="4" fill="${K.yel}"/><path d="M${x-3} 61v10M${x+3} 61v10" stroke="${K.yel}" stroke-width="2"/></g>`).join('')),
 tour:svg(`<rect x="22" y="34" width="50" height="42" rx="6" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/><path d="M36 34v-8h22v8M22 50h50" stroke="${K.ink}" stroke-width="3" fill="none"/><circle cx="32" cy="80" r="4" fill="${K.ink}"/><circle cx="62" cy="80" r="4" fill="${K.ink}"/>`+
  `<g class="m-hop"><rect x="76" y="22" width="32" height="24" rx="4" fill="${K.ink}"/><circle cx="92" cy="34" r="8" fill="${K.sky}" stroke="#fff" stroke-width="2"/><rect x="80" y="18" width="8" height="5" fill="${K.ink}"/></g>`),
 urban:svg(`<path d="M6 80h108" stroke="${K.ink}" stroke-width="3"/><path d="M10 80V58l14-10 14 10v22z" fill="#8CB369" stroke="${K.ink}" stroke-width="2.5"/>`+[[70,30,14,50],[86,18,16,62],[104,40,10,40]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${K.sky}" stroke="${K.ink}" stroke-width="2.5"/>`).join('')+
  `<g class="m-slide2"><circle cx="46" cy="66" r="5" fill="${K.blue}"/><path d="M41 80a5 7 0 0 1 10 0z" fill="${K.blue}"/></g><path d="M40 72h22" stroke="${K.ora}" stroke-width="3" stroke-dasharray="4 4"/><path d="M60 68l6 4-6 4z" fill="${K.ora}"/>`),
 aid:svg(`<g class="m-pulse"><rect x="34" y="34" width="52" height="42" rx="4" fill="#D9A066" stroke="${K.ink}" stroke-width="3"/><path d="M34 48h52" stroke="${K.ink}" stroke-width="2"/><rect x="55" y="54" width="10" height="16" fill="${K.red}"/><rect x="52" y="57" width="16" height="10" fill="${K.red}"/></g>`+
  `<g class="m-hop"><path d="M60 8l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/></g>`),
 mall:svg(`<rect x="16" y="26" width="88" height="54" fill="${K.sky}" stroke="${K.ink}" stroke-width="3"/><rect x="16" y="20" width="88" height="12" fill="${K.red}"/>`+[0,1,2].map(i=>`<rect x="${24+i*28}" y="40" width="20" height="16" fill="#fff" stroke="${K.ink}" stroke-width="2"/>`).join('')+`<rect x="50" y="62" width="20" height="18" fill="${K.ink}"/>`+
  `<g class="m-bob"><path d="M86 6h18l-3 12H89z" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/></g>`),
};
window.MG=MG;
window.fillMG=function(root){(root||document).querySelectorAll('.mg[data-mg]').forEach(e=>{if(!e.firstChild&&MG[e.dataset.mg])e.innerHTML=MG[e.dataset.mg]})};
})();
window.AUDIO={};
