/* Motion graphics for the WT1 body-paragraph deck: window.MG[key] → animated SVG (viewBox 120×90).
   Animations are the .m-* classes in extra.css; they loop slowly and stop under prefers-reduced-motion. */
(function(){
const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',pap:'#FFFFFF',red:'#B42318',soft:'#E3ECFC'};
const svg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
const ax=`<path d="M14 8V78H114" fill="none" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/>`;
const ln=(d,c,cl,w)=>`<path class="m-draw${cl?' '+cl:''}" d="${d}" fill="none" stroke="${c}" stroke-width="${w||5}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`;
const dot=(x,y,c,cl)=>`<circle${cl?` class="${cl}"`:''} cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
const MG={
 /* grouping: high group vs low group */
 hilo:svg(ax+`<rect class="m-grow" x="24" y="16" width="14" height="62" rx="3" fill="${K.blue}"/><rect class="m-grow g1" x="44" y="24" width="14" height="54" rx="3" fill="${K.blue}"/>`+
  `<rect class="m-grow g2" x="72" y="56" width="14" height="22" rx="3" fill="${K.ora}"/><rect class="m-grow g3" x="92" y="62" width="14" height="16" rx="3" fill="${K.ora}"/>`),
 /* grouping: rising group vs falling group */
 updown:svg(ax+ln('M20 62L46 52L72 38L104 18',K.grn)+ln('M20 22L46 34L72 50L104 66',K.ora,'d2')+
  `<path class="m-pulse" d="M104 18l-10 1l6 8z" fill="${K.grn}"/><path class="m-pulse" d="M104 66l-10-2l5 9z" fill="${K.ora}"/>`),
 /* grouping: two charts → one paragraph each */
 two:svg(`<rect x="4" y="16" width="52" height="58" rx="7" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><rect x="64" y="16" width="52" height="58" rx="7" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+
  ln('M12 60L24 48L36 52L48 30',K.blue,'',4)+ln('M72 32L84 44L96 40L108 62',K.ora,'d2',4)+
  `<text x="30" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="${K.blue}">TB1</text><text x="90" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="${K.ora}">TB2</text>`),
 /* interaction: two lines cross */
 cross:svg(ax+ln('M20 24L60 40L104 64',K.blue)+ln('M20 66L60 50L104 22',K.ora,'d2')+`<circle class="m-pulse" cx="66" cy="44" r="9" fill="none" stroke="${K.ink}" stroke-width="3"/>`),
 /* equal start, then split */
 split:svg(ax+dot(22,46,K.ink)+ln('M22 46L60 34L104 14',K.blue)+ln('M22 46L60 58L104 70',K.ora,'d2')),
 /* big gap that narrows / converges */
 conv:svg(ax+ln('M20 14L60 30L104 44',K.blue)+ln('M20 72L60 58L104 46',K.ora,'d2')+`<circle class="m-pulse" cx="104" cy="45" r="8" fill="none" stroke="${K.ink}" stroke-width="3"/>`),
 /* far apart, no interaction */
 apart:svg(ax+ln('M20 18L46 22L72 16L104 20',K.blue)+ln('M20 66L46 62L72 68L104 64',K.ora,'d2')),
 /* intensity: both rise, one steep, one gentle */
 steep:svg(ax+ln('M20 70L46 58L72 38L104 12',K.pur)+ln('M20 62L46 58L72 55L104 50',K.grn,'d2')+
  `<text x="108" y="16" font-size="11" font-weight="800" fill="${K.pur}" text-anchor="end">++</text>`),
 /* two objects, winners alternate */
 duel:svg(ax+[[22,54,30],[48,24,50],[74,50,22],[100,28,46]].map(([x,a,b],i)=>`<rect class="m-grow g${i%4}" x="${x-8}" y="${78-a}" width="9" height="${a}" rx="2" fill="${K.blue}"/><rect class="m-grow g${(i+1)%4}" x="${x+2}" y="${78-b}" width="9" height="${b}" rx="2" fill="${K.ora}"/>`).join('')),
 /* one object alone */
 single:svg(ax+ln('M20 60L46 44L72 50L104 22',K.blue)),
 /* time split: left half, right half */
 time:svg(ax+`<rect class="m-glow" x="16" y="8" width="47" height="69" fill="${K.soft}"/><rect class="m-glow g2" x="65" y="8" width="47" height="69" fill="#FCEBDD"/>`+
  `<path d="M64 8V78" stroke="${K.ink}" stroke-width="2.5" stroke-dasharray="5 4"/>`+ln('M20 30L42 44L64 56L86 60L108 66',K.blue,'',4)+ln('M20 70L42 64L64 52L86 32L108 16',K.ora,'d2',4)),
 /* describe one after the other */
 seq:svg(ax+ln('M20 20L46 28L72 24L104 36',K.blue)+ln('M20 64L46 58L72 66L104 54',K.ora,'d3')+
  `<text x="10" y="22" font-size="13" font-weight="800" fill="${K.blue}" text-anchor="end">1</text>`),
 /* describe in parallel: a time cursor sweeps both lines together */
 par:svg(ax+`<path d="M20 26L60 42L104 62" fill="none" stroke="${K.blue}" stroke-width="5" stroke-linecap="round"/><path d="M20 64L60 52L104 24" fill="none" stroke="${K.ora}" stroke-width="5" stroke-linecap="round"/>`+
  `<rect class="m-sweep" x="18" y="8" width="5" height="70" rx="2" fill="${K.ink}" opacity=".55"/>`),
 /* four general steps */
 look:svg(ax+`<path d="M20 60L44 46L68 52L104 24" fill="none" stroke="${K.blue}" stroke-width="4" stroke-linecap="round"/>`+
  `<g class="m-lens"><circle cx="0" cy="0" r="13" fill="rgba(255,255,255,.35)" stroke="${K.ink}" stroke-width="4"/><path d="M9 9l10 10" stroke="${K.ink}" stroke-width="6" stroke-linecap="round"/></g>`),
 tree:svg(`<rect x="44" y="6" width="32" height="18" rx="5" fill="${K.ink}"/><path d="M60 24V40M30 40H90M30 40V52M90 40V52" fill="none" stroke="${K.ink}" stroke-width="3"/>`+
  `<rect class="m-split l2" x="12" y="52" width="36" height="20" rx="6" fill="${K.blue}"/><rect class="m-split r2" x="72" y="52" width="36" height="20" rx="6" fill="${K.ora}"/>`),
 plan:svg(`<rect x="18" y="6" width="84" height="78" rx="8" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+
  [0,1,2,3].map(i=>`<circle cx="32" cy="${22+i*17}" r="5" fill="${[K.blue,K.ora,K.grn,K.pur][i]}"/>`+ln(`M42 ${22+i*17}H${[90,82,88,76][i]}`,K.line,['','d2','d3','d3'][i],5)).join('')),
 write:svg(`<rect x="10" y="12" width="100" height="66" rx="8" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+
  ln('M22 32H96',K.ink,'',4)+ln('M22 48H90',K.ink,'d2',4)+ln('M22 64H70',K.ink,'d3',4)+
  `<g class="m-bob"><path d="M78 56l20-34l7 4l-20 34z" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><path d="M78 56l7 4l-8 5z" fill="${K.ink}"/></g>`),
 check:svg(`<rect x="22" y="12" width="66" height="66" rx="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="4"/>`+
  `<path class="m-tick" d="M36 46l14 14l30-34" fill="none" stroke="${K.grn}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`)};
window.MG=MG;
window.fillMG=function(root){(root||document).querySelectorAll('.mg[data-mg]').forEach(s=>{if(!s.firstChild&&MG[s.dataset.mg])s.innerHTML=MG[s.dataset.mg]})};
})();
