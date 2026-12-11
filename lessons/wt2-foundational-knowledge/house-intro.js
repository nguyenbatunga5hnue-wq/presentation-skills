
/* ================= Intro · Bài Task 2 = một ngôi nhà (picture first): 6 trục = móng, khung tư duy = đọc bản vẽ (3 tầng),
   Super Ideas = cột (ý cốt lõi), kiến thức nền = gạch, tuyến tính = đặt gạch đúng thứ tự, theme–rheme = vữa ================= */
(()=>{const svg=$('#xiSvg');if(!svg)return;const sl=$('#sIntro');
 const XAX=[[1,2,3,4,5,6],[7,8,9,10,12],[13,14,15,16,17,18],[19,20,21,22,23,24],[11,28,29],[25,26,27,30]];
 const PIL=XAX.flatMap((ids,a)=>ids.map(id=>({id,a})));
 const G=880,L=480,R=1440,AXS=['Chính phủ','Công nghệ','Môi trường','Giáo dục','Xã hội','Văn hóa'];
 let s=`<defs><linearGradient id="xsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC3EE"/><stop offset="1" stop-color="#DDF0FA"/></linearGradient>
  <clipPath id="xwc"><rect x="${L}" y="280" width="${R-L}" height="312"/></clipPath></defs><g class="camg">
  <rect x="-2000" y="-2000" width="6000" height="2880" fill="url(#xsky)"/>`;
 [[300,170,1],[1300,110,.8],[1750,240,.6]].forEach(([x,y,k],i)=>s+=`<g transform="translate(${x},${y}) scale(${k})"><g class="cloud" style="animation-duration:${30+i*12}s"><ellipse rx="70" ry="28" fill="#fff"/><ellipse cx="50" cy="-14" rx="50" ry="30" fill="#fff"/><ellipse cx="-48" cy="-8" rx="40" ry="22" fill="#fff"/></g></g>`);
 s+=`<rect x="-2000" y="${G}" width="6000" height="1600" fill="#9C6A39"/><rect x="-2000" y="${G+60}" width="6000" height="80" fill="#8A5A2E"/><rect x="-2000" y="${G}" width="6000" height="12" fill="#5FA544"/>`;
 // office with a blueprint on the wall
 s+=`<polygon points="64,664 240,600 416,664" fill="#3F5C7A"/><rect x="80" y="660" width="320" height="${G-660}" fill="#F7F0E1" stroke="#3F5C7A" stroke-width="4"/>
  <rect x="104" y="684" width="166" height="112" fill="#1F4E8C" stroke="#3F5C7A" stroke-width="3"/>${[0,1,2,3,4].map(i=>`<line x1="104" x2="270" y1="${700+i*20}" y2="${700+i*20}" stroke="rgba(255,255,255,.3)"/>`).join('')}
  <path d="M122 780 L187 722 L252 780 Z M150 780 v-28 h22 v28 M122 790 h130" stroke="#fff" stroke-width="2.5" fill="none"/>
  <rect x="292" y="760" width="70" height="120" fill="#B58550"/><circle cx="350" cy="822" r="4" fill="#4a3520"/>
  <rect class="offglow" x="96" y="676" width="182" height="128" fill="none" stroke="#FFE14D" stroke-width="7"/>`;
 // brick yard: the 5 contents of axis 1
 s+=`<rect x="1500" y="600" width="400" height="${G-600}" fill="#EFE5D2" stroke="#6F5A43" stroke-width="4"/><polygon points="1485,604 1700,544 1915,604" fill="#6F5A43"/>`;
 ['Thuế','Ngân sách','Hàng hóa công','Hạ tầng','Văn hóa'].forEach((t,i)=>{const x=i<3?1514+i*128:1578+(i-3)*128,y=i<3?616:748;
  let b='';for(let r=0;r<4;r++)for(let c=0;c<3;c++)b+=`<rect x="${8+c*36+(r%2)*10}" y="${90-r*15}" width="32" height="13" rx="2" fill="${(r+c)%3?'#C9573E':'#B5462F'}"/>`;
  s+=`<g transform="translate(${x},${y})"><g class="pal" style="transition-delay:${i*.12}s"><rect width="118" height="124" rx="6" fill="#FFFDF8" stroke="#C9573E" stroke-width="3"/>${b}<rect y="106" width="118" height="18" fill="#8A6A45"/><text x="59" y="26" font-size="16" text-anchor="middle" fill="#8E3826" font-weight="800">${t}</text></g></g>`});
 [0,1,2].forEach(i=>s+=`<rect class="fly" style="animation-delay:${i*.5}s" x="${1560+i*20}" y="${640+i*10}" width="48" height="18" rx="3" fill="#C9573E" stroke="#8E3826" stroke-width="2"/>`);
 // foundation: the 6 axes
 AXC.forEach((c,i)=>{const w=1000/6,x=460+i*w;s+=`<g class="fb" style="transition-delay:${i*.12}s"><rect x="${x+2}" y="838" width="${w-4}" height="42" rx="4" fill="${c}"/><text x="${x+w/2}" y="866" font-size="18" text-anchor="middle" fill="#fff" font-weight="800">${i+1} · ${AXS[i]}</text></g>`});
 // 30 pillars, colour = axis
 PIL.forEach((p,k)=>{const x=496+k*32,c=AXC[p.a];
  s+=`<g class="pil" style="transition-delay:${(k*.045).toFixed(3)}s"><rect x="${x-9}" y="600" width="18" height="238" fill="${c}"/><rect x="${x-9}" y="600" width="5" height="238" fill="rgba(255,255,255,.25)"/></g>
   <g class="pnum" style="transition-delay:${(.3+k*.045).toFixed(3)}s"><circle cx="${x}" cy="628" r="11" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${x}" y="632.5" font-size="11" text-anchor="middle" fill="#222" font-weight="800">${p.id}</text></g>`});
 s+=`<rect class="beam" x="470" y="590" width="980" height="12" fill="#6E5D4C"/><rect class="slab" x="470" y="436" width="980" height="10" fill="#6E5D4C"/>`;
 // two storeys, 8 courses each, laid in 4 bands
 const wall=cls=>{const base=cls==='wA'?590:436;let w=`<g class="${cls}" clip-path="url(#xwc)">`;for(let r=0;r<8;r++){const y=base-(r+1)*18,off=r%2?-25:0,band=Math.floor(r/2);
   w+=`<rect class="mrt" style="transition-delay:${(band*.6+r%2*.12).toFixed(2)}s" x="${L}" y="${y}" width="${R-L}" height="18" fill="#E8DECB"/>`;
   for(let i=0;i<21;i++)w+=`<rect class="br" style="transition-delay:${(band*.6+(r%2)*.12+i*.01).toFixed(3)}s" x="${L+off+i*50}" y="${y+1}" width="48" height="16" rx="2" fill="${i%3?'#C9573E':'#BD4C35'}"/>`}
   return w+'</g>'};
 s+=wall('wA')+wall('wB');
 s+=`<rect class="ghostB" x="${L}" y="292" width="${R-L}" height="144" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>`;
 const tags=(cls,base)=>[0,1,2,3].map(b=>{const y=base-b*36-18;return `<g class="seqt ${cls}" style="transition-delay:${b*.6}s"><circle cx="${L-30}" cy="${y}" r="17" fill="#16213A"/><text x="${L-30}" y="${y+7}" font-size="19" text-anchor="middle" fill="#fff" font-weight="800">${b+1}</text></g>`}).join('');
 s+=tags('A',590)+tags('B',436);
 s+=`<g class="roof"><polygon points="430,294 960,106 1490,294" fill="#45586E" stroke="#2D3B4A" stroke-width="8" stroke-linejoin="round"/></g>`;
 const co=(i,x,y,t,c)=>{const w=t.length*14+48;return `<g class="co co${i}"><rect x="${x-w/2}" y="${y-28}" width="${w}" height="56" rx="28" fill="#fff" stroke="${c}" stroke-width="5"/><text x="${x}" y="${y+9}" font-size="27" text-anchor="middle" fill="#1d1d1d" font-weight="800">${t}</text></g>`};
 s+=co(1,960,950,'Móng = 6 trục','#1F5FD6')+co(2,240,560,'Bản vẽ = khung tư duy','#1F4E8C')+co(3,960,722,'Cột = Super Ideas','#D99A12')+co(4,1700,505,'Gạch = kiến thức nền','#C9573E')+co(5,960,364,'Vữa = theme–rheme','#8E3826')+co(6,960,214,'Đúng thứ tự = tuyến tính','#45586E');
 svg.innerHTML=s+'</g>';
 const CAM={wide:[960,520,1,960,540],found:[960,840,1.5,960,560],office:[240,740,2.6,500,500],pillars:[960,720,1.4,960,480],yard:[1500,690,1.5,1080,470],
  walls:[960,470,1.5,960,460],close:[960,480,3.4,960,540],all:[960,520,.95,960,500]};
 const cam=n=>{const [cx,cy,z,sx,sy]=CAM[n];$('.camg',svg).style.transform=`translate(${sx-cx*z}px,${sy-cy*z}px) scale(${z})`};
 const I={found:'<svg viewBox="0 0 40 40"><rect x="3" y="24" width="10" height="10" fill="#fff"/><rect x="15" y="24" width="10" height="10" fill="#fff"/><rect x="27" y="24" width="10" height="10" fill="#fff"/><path d="M3 20h34" stroke="#fff" stroke-width="3"/></svg>',
  plan:'<svg viewBox="0 0 40 40"><rect x="5" y="7" width="30" height="26" rx="2" fill="none" stroke="#fff" stroke-width="3"/><path d="M10 28 20 16l10 12M15 28v-5h6v5" stroke="#fff" stroke-width="2.5" fill="none"/></svg>',
  pil:'<svg viewBox="0 0 40 40"><rect x="6" y="5" width="28" height="5" fill="#fff"/><rect x="11" y="10" width="6" height="22" fill="#fff"/><rect x="23" y="10" width="6" height="22" fill="#fff"/><rect x="5" y="32" width="30" height="4" fill="#fff"/></svg>',
  brick:'<svg viewBox="0 0 40 40"><rect x="3" y="9" width="16" height="9" rx="1.5" fill="#fff"/><rect x="21" y="9" width="16" height="9" rx="1.5" fill="#fff"/><rect x="11" y="21" width="18" height="9" rx="1.5" fill="#fff"/></svg>',
  seq:'<svg viewBox="0 0 40 40"><path d="M5 33h10v-8h10v-8h10" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M28 9l7 0 0 7" stroke="#fff" stroke-width="3.5" fill="none"/></svg>',
  trowel:'<svg viewBox="0 0 40 40"><path d="M6 28 24 10l8 8-18 18z" fill="#fff"/><path d="M27 13l7-7" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'};
 const C=[null,['found','#1F5FD6','6 trục','= nền móng'],['plan','#1F4E8C','Khung tư duy','= đọc bản vẽ'],['plan','#1F4E8C','Khung tư duy','= đọc bản vẽ'],['plan','#1F4E8C','Khung tư duy','= đọc bản vẽ'],
  ['pil','#D99A12','Super Ideas','= ý tưởng cốt lõi'],['brick','#C9573E','Kiến thức nền','= gạch'],['seq','#45586E','Tuyến tính','= đặt gạch đúng thứ tự'],['seq','#45586E','Xong tầng 1','→ biết trước tầng 2'],['trowel','#8E3826','Theme–rheme','= xi măng, vữa'],null];
 const ST=[['wide',''],['found','s-found'],['office','s-found s-office'],['office','s-found s-office'],['office','s-found s-office'],
  ['pillars','s-found s-pillars'],['yard','s-found s-pillars s-yard s-yardhl'],['walls','s-found s-pillars s-yard s-wallA s-tagA'],
  ['walls','s-found s-pillars s-yard s-wallA s-tagA s-tagB'],['close','s-found s-pillars s-yard s-wallA s-wallB'],
  ['all','s-found s-pillars s-yard s-wallA s-wallB s-roof s-callouts']];
 const cap=$('.cap',sl);let lastCap='';
 STEP.sIntro=(el,n)=>{const [c,k]=ST[n];svg.setAttribute('class',k);cam(c);
  $$('.bpr',sl).forEach(r=>{const i=+r.dataset.r;r.classList.toggle('in',n>=i+1);r.classList.toggle('cur',n===i+1)});
  const d=C[n];cap.classList.toggle('on',!!d);
  if(d){$('.ic',cap).style.setProperty('--c',d[1]);cap.style.setProperty('--c',d[1]);$('.ic',cap).innerHTML=I[d[0]];$('b',cap).textContent=d[2];$('span:last-child',cap).textContent=d[3];
   if(d[2]+d[3]!==lastCap){cap.classList.remove('pop');cap.offsetWidth;cap.classList.add('pop');lastCap=d[2]+d[3]}}else lastCap='';
  $('.xt',sl).classList.toggle('on',n===0||n===10);$('.xt h2',sl).textContent=n===10?'Bài Task 2 vững = ngôi nhà xây đúng trình tự':'Xây một bài Task 2';
  if(n===8){setTimeout(()=>{if(el.dataset.step==='8'){svg.classList.add('s-wallB');SFX.pour()}},1400)}
  [()=>SFX.tick(),()=>SFX.thud(),()=>SFX.whoosh(),()=>SFX.pop(3),()=>SFX.ding(),()=>SFX.grow(),()=>SFX.pop(5),()=>SFX.pour(),()=>SFX.whoosh(),()=>SFX.chime(),()=>SFX.cheer()][n]()};
 svg.setAttribute('class','');cam('wide');$('.xt',sl).classList.add('on');
 sl.addEventListener('click',e=>{if(!e.target.closest('button'))next()});
})();
