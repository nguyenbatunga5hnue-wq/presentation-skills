/* Motion graphics for the Matching Headings deck: window.MG[key] → animated SVG (viewBox 120×90).
   Animations are the .m-* classes in extra.css; they loop slowly and stop under prefers-reduced-motion. */
(function(){
const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',pap:'#FFFFFF',red:'#B42318'};
const svg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
const bar=(x,y,w,c,cl)=>`<rect${cl?` class="${cl}"`:''} x="${x}" y="${y}" width="${w}" height="5" rx="2.5" fill="${c||K.line}"/>`;
const card=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`;
const MG={
 /* 1 · read the list of headings: a highlight scans down the list */
 read:svg(card(24,6,72,78)+[0,1,2,3,4].map(i=>`<circle cx="35" cy="${20+i*13}" r="2.6" fill="${K.blue}"/>`+bar(42,17.5+i*13,[44,36,40,30,38][i])).join('')+
  `<rect class="m-scan" x="29" y="12" width="62" height="12" rx="4" fill="${K.yel}" opacity=".5"/>`),
 /* 2 · keywords: common word struck through, focus words underlined by a moving pen */
 mark:svg(`<rect x="8" y="30" width="22" height="10" rx="3" fill="${K.ink}"/><rect x="34" y="30" width="26" height="10" rx="3" fill="${K.line}"/><rect x="64" y="30" width="20" height="10" rx="3" fill="${K.line}"/><rect x="88" y="30" width="24" height="10" rx="3" fill="${K.ink}"/>`+
  `<path class="m-draw" d="M32 35H86" stroke="${K.ink}" stroke-width="2.5" pathLength="1"/>`+
  `<path class="m-draw d2" d="M8 47H30" stroke="${K.ora}" stroke-width="4" stroke-linecap="round" pathLength="1"/><path class="m-draw d3" d="M88 47H112" stroke="${K.ora}" stroke-width="4" stroke-linecap="round" pathLength="1"/>`+
  `<g class="m-pen"><rect x="-3" y="-22" width="6" height="20" rx="2" fill="${K.ora}" transform="rotate(25)"/><path d="M0 0l-3-5h6z" fill="${K.ink}" transform="rotate(25)"/></g>`),
 /* 3 · group: chips drop into two trays by colour */
 group:svg(`<path d="M8 66h44v16H8zM68 66h44v16H68z" fill="none" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/>`+
  `<rect class="m-drop a" x="14" y="8" width="18" height="10" rx="3" fill="${K.ora}"/><rect class="m-drop b" x="51" y="8" width="18" height="10" rx="3" fill="${K.blue}"/><rect class="m-drop c" x="88" y="8" width="18" height="10" rx="3" fill="${K.ora}"/>`),
 /* 4 · read the paragraph: a lens slides along, the topic sentence lights up */
 para:svg(`<rect class="m-glow" x="10" y="12" width="100" height="10" rx="3" fill="${K.yel}"/>`+[0,1,2,3,4].map(i=>bar(14,15+i*13,[92,84,90,78,60][i],i?K.line:K.ink)).join('')+
  `<g class="m-lens"><circle cx="0" cy="0" r="11" fill="none" stroke="${K.blue}" stroke-width="4"/><path d="M8 8l9 9" stroke="${K.blue}" stroke-width="5" stroke-linecap="round"/></g>`),
 /* 5 · summarise: five lines squeeze into one bold idea */
 sum:svg([0,1,2,3,4].map(i=>bar(18,12+i*11,[84,70,80,64,74][i],K.line,'m-squeeze s'+i)).join('')+
  `<rect class="m-idea" x="22" y="68" width="76" height="12" rx="6" fill="${K.ora}"/>`),
 /* 6 · choose: the matching heading card slides into the paragraph's slot, a tick draws */
 choose:svg(`<rect x="6" y="22" width="44" height="46" rx="7" fill="none" stroke="${K.ink}" stroke-width="3" stroke-dasharray="5 4"/>`+
  `<rect x="66" y="8" width="48" height="16" rx="5" fill="${K.line}"/><rect x="66" y="66" width="48" height="16" rx="5" fill="${K.line}"/>`+
  `<g class="m-slide"><rect x="66" y="37" width="48" height="16" rx="5" fill="${K.grn}"/><rect x="72" y="43" width="30" height="4" rx="2" fill="#fff"/></g>`+
  `<path class="m-tick" d="M18 46l7 7 14-15" fill="none" stroke="${K.grn}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`),

 /* families */
 history:svg(`<circle cx="60" cy="45" r="33" fill="${K.pap}" stroke="${K.ink}" stroke-width="4"/>`+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<line x1="60" y1="16" x2="60" y2="${i%3?20:23}" stroke="${K.ink}" stroke-width="2.5" transform="rotate(${i*30} 60 45)"/>`).join('')+
  `<line class="m-spin slow" x1="60" y1="45" x2="60" y2="29" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/><line class="m-spin" x1="60" y1="45" x2="60" y2="20" stroke="${K.ora}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="45" r="4" fill="${K.ink}"/>`),
 age:svg(`<g class="m-flip"><path d="M38 8h44M38 82h44" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/><path d="M42 10c0 22 16 24 16 35S42 58 42 80h36c0-22-16-24-16-35s16-13 16-35z" fill="${K.pap}" stroke="${K.ink}" stroke-width="3.5" stroke-linejoin="round"/>`+
  `<path class="m-sandT" d="M47 22h26c-3 8-13 14-13 20c0-6-10-12-13-20z" fill="${K.yel}"/><path class="m-sandB" d="M45 78c2-10 10-14 15-16c5 2 13 6 15 16z" fill="${K.yel}"/></g>`),
 reason:svg(`<line x1="6" y1="78" x2="114" y2="78" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3].map(i=>`<rect class="m-domino d${i}" x="${16+i*24}" y="38" width="10" height="40" rx="2" fill="${i===3?K.ora:K.blue}"/>`).join('')),
 types:svg(`<circle class="m-split c" cx="60" cy="45" r="14" fill="${K.blue}"/><rect class="m-split l" x="46" y="31" width="28" height="28" rx="4" fill="${K.ora}"/><path class="m-split r" d="M60 29l16 30H44z" fill="${K.grn}"/>`),
 evidence:svg(`<line x1="10" y1="80" x2="110" y2="80" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3].map(i=>`<rect class="m-grow g${i}" x="${16+i*20}" y="${80-[22,34,28,52][i]}" width="13" height="${[22,34,28,52][i]}" rx="2" fill="${i===3?K.ora:K.blue}"/>`).join('')+
  `<g class="m-bob"><circle cx="96" cy="24" r="12" fill="#ffffffcc" stroke="${K.ink}" stroke-width="4"/><path d="M104 33l8 9" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/></g>`),
 problem:svg(`<path class="m-draw loop" d="M60 10L108 80H12Z" fill="none" stroke="${K.ora}" stroke-width="6" stroke-linejoin="round" pathLength="1"/><g class="m-pulse"><rect x="56" y="34" width="8" height="26" rx="4" fill="${K.ink}"/><circle cx="60" cy="69" r="4.5" fill="${K.ink}"/></g>`),
 compare:svg(`<path d="M60 18v58M42 80h36" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/><g class="m-tilt"><line x1="22" y1="24" x2="98" y2="24" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`+
  `<path d="M22 24l-10 22h20zM98 24l-10 22h20z" fill="none" stroke="${K.ink}" stroke-width="2"/><path d="M10 46a12 6 0 0 0 24 0z" fill="${K.blue}"/><path d="M86 46a12 6 0 0 0 24 0z" fill="${K.ora}"/></g><circle cx="60" cy="22" r="4.5" fill="${K.ink}"/>`),
 future:svg(`<path class="m-draw loop" d="M12 76C34 76 30 44 54 46S80 34 90 22" fill="none" stroke="${K.blue}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1" pathLength="1"/><line x1="92" y1="10" x2="92" y2="44" stroke="${K.ink}" stroke-width="3.5"/><path class="m-wave" d="M93 11h20l-6 7 6 7H93z" fill="${K.ora}"/>`),
 views:svg(`<g class="m-say a"><path d="M8 14h54a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H26l-10 9v-9H8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="${K.blue}"/>${bar(12,24,44,'#fff')}${bar(12,33,30,'#fff')}</g>`+
  `<g class="m-say b"><path d="M58 40h54a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6h-8v9l-10-9H58a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6z" fill="${K.ora}"/>${bar(62,50,44,'#fff')}${bar(62,59,28,'#fff')}</g>`),
 mystery:svg(`<rect x="62" y="18" width="46" height="56" rx="8" fill="${K.ink}"/><circle cx="85" cy="40" r="8" fill="${K.pap}"/><path d="M81 44h8l3 16H78z" fill="${K.pap}"/>`+
  `<g class="m-key"><circle cx="22" cy="46" r="12" fill="none" stroke="${K.yel}" stroke-width="6"/><path d="M34 46h40M62 46v9M70 46v7" stroke="${K.yel}" stroke-width="6" stroke-linecap="round"/></g>`),
 lack:svg([[22,10],[60,10],[22,48]].map(([x,y])=>`<rect x="${x}" y="${y}" width="36" height="36" rx="5" fill="${K.blue}" stroke="#fff" stroke-width="3"/>`).join('')+
  `<rect x="60" y="48" width="36" height="36" rx="5" fill="none" stroke="${K.ink}" stroke-width="3" stroke-dasharray="5 4"/><rect class="m-piece" x="60" y="48" width="36" height="36" rx="5" fill="${K.ora}" stroke="#fff" stroke-width="3"/>`),
 shop:svg(`<rect x="18" y="34" width="84" height="48" fill="${K.pap}" stroke="${K.ink}" stroke-width="3.5"/><rect x="50" y="52" width="20" height="30" fill="${K.blue}"/>`+
  [0,1,2,3,4,5].map(i=>`<path d="M${12+i*16} 20h16v12a8 8 0 0 1-16 0z" fill="${i%2?K.pap:K.ora}" stroke="${K.ink}" stroke-width="2.5"/>`).join('')+
  `<g class="m-bag"><path d="M80 56h16l2 22H78z" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><path d="M84 56v-4a4 4 0 0 1 8 0v4" fill="none" stroke="${K.ink}" stroke-width="2.5"/></g>`),
 world:svg(`<circle cx="60" cy="45" r="34" fill="${K.blue}"/><ellipse class="m-globe" cx="60" cy="45" rx="16" ry="34" fill="none" stroke="#fff" stroke-width="3"/><path d="M26 45h68M31 28h58M31 62h58" stroke="#ffffff99" stroke-width="2.5"/><circle cx="60" cy="45" r="34" fill="none" stroke="${K.ink}" stroke-width="3"/>`),

 /* self-assessment: batteries */
 bat1:svg(`<rect x="12" y="22" width="88" height="46" rx="9" fill="${K.pap}" stroke="${K.ink}" stroke-width="5"/><rect x="100" y="36" width="9" height="18" rx="3" fill="${K.ink}"/><rect class="m-charge low" x="19" y="29" width="22" height="32" rx="4" fill="${K.ora}"/>`),
 bat2:svg(`<rect x="12" y="22" width="88" height="46" rx="9" fill="${K.pap}" stroke="${K.ink}" stroke-width="5"/><rect x="100" y="36" width="9" height="18" rx="3" fill="${K.ink}"/><rect class="m-charge mid" x="19" y="29" width="48" height="32" rx="4" fill="${K.yel}"/>`),
 bat3:svg(`<rect x="12" y="22" width="88" height="46" rx="9" fill="${K.pap}" stroke="${K.ink}" stroke-width="5"/><rect x="100" y="36" width="9" height="18" rx="3" fill="${K.ink}"/><rect class="m-charge full" x="19" y="29" width="74" height="32" rx="4" fill="${K.grn}"/>`)};
window.MG=MG;
})();
