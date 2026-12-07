/* Motion graphics for the WT2 · Government & budget deck: window.MG[key] → animated SVG (viewBox 120×90).
   Animations are the .m-* classes in extra.css; they loop slowly and stop under prefers-reduced-motion. */
(function(){
const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',pap:'#FFFFFF',red:'#B42318',sky:'#E3ECFC'};
const svg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
const coin=(x,y,r,cl)=>`<g${cl?` class="${cl}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><path d="M${x} ${y-r*.5}v${r}" stroke="${K.ink}" stroke-width="2"/></g>`;
const head=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><path d="M${x-8} ${y+19}a8 9 0 0 1 16 0z" fill="${c}"/>`;
const building=(x,y,w,h,c)=>`<path d="M${x-4} ${y}L${x+w/2} ${y-14}L${x+w+4} ${y}Z" fill="${c||K.ink}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/>`+
  [0,1,2].map(i=>`<rect x="${x+5+i*(w-10)/3}" y="${y+5}" width="${(w-10)/3-4}" height="${h-10}" fill="${K.sky}"/>`).join('');
const MG={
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
 taxflow:svg(head(14,34,K.blue)+head(14,62,K.ora)+building(82,44,30,34)+
  coin(32,46,6,'m-flow a')+coin(32,46,6,'m-flow b')+coin(32,46,6,'m-flow c')+`<path d="M30 80h82" stroke="${K.ink}" stroke-width="3"/>`),
 receipt:svg(`<path d="M30 6h60v78l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4z" fill="${K.pap}" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/>`+
  [0,1,2].map(i=>`<rect x="38" y="${16+i*10}" width="${[34,26,30][i]}" height="4" rx="2" fill="${K.line}"/>`).join('')+
  `<rect class="m-glow" x="34" y="48" width="52" height="11" rx="3" fill="${K.yel}"/><text x="38" y="57" font-size="9" font-weight="800" fill="${K.ink}" font-family="Arial">VAT</text><rect x="38" y="66" width="44" height="5" rx="2.5" fill="${K.ink}"/>`),
 stairs:svg(`<path d="M8 82h104" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3,4].map(i=>`<rect class="m-grow g${i%4}" x="${12+i*20}" y="${80-(i+1)*13}" width="18" height="${(i+1)*13}" rx="2" fill="${i==4?K.ora:K.blue}" opacity="${.55+i*.1}"/>`).join('')+
  `<g class="m-climb">${head(0,0,K.ink)}</g>`),
 school:svg(building(20,40,80,40,K.red)+`<rect x="52" y="58" width="16" height="22" fill="${K.ora}"/><path d="M60 26V4" stroke="${K.ink}" stroke-width="2.5"/><path class="m-wave" d="M61 5h18l-5 5 5 5H61z" fill="${K.red}"/>`),
 hospital:svg(building(20,36,80,44,K.blue)+`<g class="m-pulse"><rect x="52" y="44" width="16" height="30" rx="2" fill="${K.red}"/><rect x="45" y="51" width="30" height="16" rx="2" fill="${K.red}"/></g>`),
 soda:svg(`<rect x="34" y="14" width="34" height="66" rx="8" fill="${K.red}" stroke="${K.ink}" stroke-width="3"/><rect x="40" y="8" width="22" height="8" rx="2" fill="${K.line}" stroke="${K.ink}" stroke-width="2.5"/><path d="M38 40h26" stroke="#fff" stroke-width="5"/>`+
  `<g class="m-tag"><rect x="72" y="22" width="40" height="22" rx="5" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><text x="78" y="38" font-size="13" font-weight="800" font-family="Arial" fill="${K.ink}">+TAX</text></g>`+
  `<path class="m-down" d="M92 52v24m-8-8l8 8 8-8" fill="none" stroke="${K.grn}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
 balance:svg(`<path d="M60 18v58M42 80h36" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/><g class="m-tilt"><line x1="22" y1="24" x2="98" y2="24" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`+
  `<path d="M22 24l-10 22h20zM98 24l-10 22h20z" fill="none" stroke="${K.ink}" stroke-width="2"/><path d="M10 46a12 6 0 0 0 24 0z" fill="${K.blue}"/><path d="M86 46a12 6 0 0 0 24 0z" fill="${K.ora}"/></g><circle cx="60" cy="22" r="4.5" fill="${K.ink}"/>`),
 /* ---------- framework: three questions ---------- */
 who:svg([[22,K.blue],[46,K.ora],[70,K.grn],[94,K.pur]].map(([x,c],i)=>`<g class="m-hop h${i}">${head(x,34,c)}</g>`).join('')+`<path d="M8 82h104" stroke="${K.ink}" stroke-width="3"/>`),
 pay:svg(`<rect x="14" y="30" width="70" height="46" rx="8" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/><rect x="60" y="44" width="30" height="18" rx="5" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><circle cx="70" cy="53" r="3" fill="${K.ink}"/>`+
  coin(92,24,8,'m-pop1 a')+coin(104,40,7,'m-pop1 b')),
 private:svg(`<rect x="10" y="40" width="54" height="40" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><path d="M10 40l18-14v14l18-14v14l18-14v14" fill="none" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/><rect x="48" y="12" width="10" height="28" fill="${K.ink}"/>`+
  `<circle class="m-smoke" cx="53" cy="8" r="5" fill="${K.line}"/><g class="m-spin ctr"><circle cx="92" cy="58" r="15" fill="none" stroke="${K.blue}" stroke-width="7" stroke-dasharray="6 5"/><circle cx="92" cy="58" r="6" fill="${K.blue}"/></g>`),
 /* ---------- public goods / state ---------- */
 lamp:svg(`<path d="M30 84V18c0-8 6-12 14-12h20" fill="none" stroke="${K.ink}" stroke-width="4"/><path d="M58 4h20l4 8H54z" fill="${K.ink}"/><path class="m-light" d="M56 12h24l22 62H34z" fill="${K.yel}" opacity=".45"/>`+
  `<g class="m-walk">${head(0,52,K.blue)}</g><path d="M6 84h108" stroke="${K.ink}" stroke-width="3"/>`),
 bone:svg(`<g class="m-wig"><rect x="28" y="38" width="64" height="14" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="24" cy="36" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="24" cy="54" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="96" cy="36" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="96" cy="54" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><rect x="26" y="40" width="68" height="10" fill="${K.pap}"/></g>`),
 meat:svg(`<rect class="m-meat" x="16" y="26" width="88" height="38" rx="19" fill="${K.ora}" opacity=".85"/><g><rect x="28" y="38" width="64" height="14" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="24" cy="36" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="24" cy="54" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="96" cy="36" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><circle cx="96" cy="54" r="10" fill="${K.pap}" stroke="${K.ink}" stroke-width="3"/><rect x="26" y="40" width="68" height="10" fill="${K.pap}"/></g>`),
 road:svg(`<rect x="4" y="30" width="112" height="44" fill="#3B4660"/><path d="M4 52h112" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/><path d="M4 28h112M4 76h112" stroke="${K.yel}" stroke-width="4"/><g class="m-train"><rect x="10" y="36" width="20" height="11" rx="3" fill="${K.ora}"/><rect x="40" y="57" width="12" height="9" rx="3" fill="${K.yel}"/><rect x="64" y="38" width="12" height="9" rx="3" fill="#fff"/></g>`),
 metro:svg(`<path d="M4 70h112" stroke="${K.ink}" stroke-width="3"/>`+[0,1,2,3,4,5,6].map(i=>`<rect x="${6+i*16}" y="72" width="3" height="12" fill="${K.ink}"/>`).join('')+
  `<g class="m-train"><rect x="10" y="40" width="70" height="28" rx="8" fill="${K.grn}"/>`+[0,1,2,3].map(i=>`<rect x="${16+i*16}" y="46" width="11" height="10" rx="2" fill="${K.sky}"/>`).join('')+`<rect x="10" y="60" width="70" height="4" fill="${K.yel}"/></g>`),
};
window.MG=MG;
window.CREDITS={"metro.jpg": {"author": "Quangnlnhe182394", "license": "CC0"}, "metro2.jpg": {"author": "Louis Anderson", "license": "CC BY-SA 4.0"}, "metro-hcm.jpg": {"author": "Xuanphuocle", "license": "CC0"}, "park.jpg": {"author": "Trung geo", "license": "CC BY-SA 4.0"}, "hospital.jpg": {"author": "Newone", "license": "CC BY-SA 3.0"}, "ruralroad.jpg": {"author": "TUIBAJAVE", "license": "CC BY-SA 4.0"}, "badinh.jpg": {"author": "Vyacheslav Argenberg", "license": "CC BY 4.0"}, "nguyenhue.jpg": {"author": "Terrazzo", "license": "CC BY 2.0"}, "hoankiem.jpg": {"author": "Vyacheslav Argenberg", "license": "CC BY 4.0"}, "opera.jpg": {"author": "P. Hughes", "license": "CC BY 4.0"}, "museum.jpg": {"author": "Alistair Morrenger", "license": "Public domain"}, "mydinh.jpg": {"author": "Mongrangvebet", "license": "CC0"}};
window.fillMG=function(root){(root||document).querySelectorAll('.mg[data-mg]').forEach(e=>{if(!e.firstChild&&MG[e.dataset.mg])e.innerHTML=MG[e.dataset.mg]})};
})();
