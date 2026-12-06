/* Motion graphics for the Speaking Part 2 · Describe a Place deck.
   window.SCENE[key] → one animated SVG scene (viewBox 800×500) per place. Every idea of the talk is a
   <g class="ft" data-f="…"> group, so the deck can reveal it, dim the others and glow the one being taught.
   window.MG[key] → small animated SVG (viewBox 120×90) for the structure slide. All motion is SMIL, so it
   keeps running when the SVG is injected with innerHTML. */
(function(){
const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',red:'#D64545',wht:'#FFFFFF',
  grass:'#A6D785',grass2:'#86C06C',sand:'#F4D58D',sea:'#2E8FE0',sea2:'#1F6FC4',grey:'#8A94A6',wall:'#F6E7C8',roof:'#B5532E',skin:'#F1C27D'};
const R='repeatCount="indefinite"';
const A=(at,vals,dur,x='')=>`<animate attributeName="${at}" values="${vals}" dur="${dur}s" ${R} ${x}/>`;
const AT=(type,vals,dur,x='')=>`<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" ${R} ${x}/>`;
const AM=(path,dur,x='')=>`<animateMotion path="${path}" dur="${dur}s" ${R} ${x}/>`;
const F=(k,b)=>`<g class="ft" data-f="${k}">${b}</g>`;
/* scale an inner drawing about (cx,cy) */
const SC=(cx,cy,vals,dur,inner,x='')=>`<g transform="translate(${cx} ${cy})"><g>${AT('scale',vals,dur,x)}<g transform="translate(${-cx} ${-cy})">${inner}</g></g></g>`;
const ROT=(cx,cy,vals,dur,inner,x='')=>`<g>${AT('rotate',vals.split(';').map(v=>v+' '+cx+' '+cy).join(';'),dur,x)}${inner}</g>`;
const MOVE=(vals,dur,inner,x='')=>`<g>${AT('translate',vals,dur,x)}${inner}</g>`;
const svgS=b=>`<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${b}</svg>`;

/* person: feet at (x,y); about 42 units tall at s=1 */
function person(x,y,c,o={}){const s=o.s||1,sk=o.skin||K.skin,hr=o.hair||'#2B2B2B';
  const armR=o.wave?ROT(7,-24,'0;-55;0',1.1,`<path d="M7 -24 L15 -33" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`)
    :o.up?ROT(7,-24,'-20;-70;-20',2.6,`<path d="M7 -24 L16 -30" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`)
    :`<path d="M7 -24 L11 -14" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  const armL=o.up?ROT(-7,-24,'20;70;20',2.6,`<path d="M-7 -24 L-16 -30" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`)
    :`<path d="M-7 -24 L-11 -14" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0 L-3 -13 M4 0 L3 -13" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>
   <rect x="-8" y="-29" width="16" height="17" rx="6" fill="${c}"/>${armL}${armR}
   <circle cx="0" cy="-35" r="6.5" fill="${sk}"/><path d="M-6.8 -35.5 a6.8 6.8 0 0 1 13.6 0 q-6 -3 -13.6 0z" fill="${hr}"/>${o.extra||''}</g>`}
const cloud=(x,y,s,dur)=>MOVE(`0 0;40 0;0 0`,dur,`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="34" ry="14"/><ellipse cx="-18" cy="-6" rx="16" ry="12"/><ellipse cx="12" cy="-12" rx="20" ry="15"/></g>`);
const sun=(x,y,r=28)=>`<g>${ROT(x,y,'0;360',24,[...Array(10)].map((_,i)=>{const a=i*36*Math.PI/180;return `<line x1="${x+Math.cos(a)*(r+8)}" y1="${y+Math.sin(a)*(r+8)}" x2="${x+Math.cos(a)*(r+20)}" y2="${y+Math.sin(a)*(r+20)}" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>`}).join(''))}<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD55A"/></g>`;
const wave=(x,y,n,amp,c,w=3)=>{let d=`M${x} ${y}`;for(let i=0;i<n;i++)d+=` q10 ${-amp} 20 0 t20 0`;return `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`};
const heartP=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 8 C-14 -2 -16 -14 -8 -18 C-3 -20 0 -16 0 -13 C0 -16 3 -20 8 -18 C16 -14 14 -2 0 8Z"/>`;
const steam=(x,y,c='#fff')=>[0,1,2].map(i=>`<path d="M${x+i*9} ${y} q-5 -7 0 -14 t0 -14" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0">${A('opacity','0;.9;0',2.4,`begin="${i*.6}s"`)}${AT('translate','0 4;0 -8',2.4,`begin="${i*.6}s"`)}</path>`).join('');
const note=(x,y,c)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="5" ry="3.8" fill="${c}" transform="rotate(-20)"/><path d="M4 -1 V-18 l8 3" stroke="${c}" stroke-width="2.4" fill="none"/></g>`;

/* ================= Place 1 · Đà Nẵng ================= */
const winds=(x,y,w,h)=>{let o='';for(let yy=y+10;yy<y+h-10;yy+=16)for(let xx=x+5;xx<x+w-8;xx+=10)o+=`<rect x="${xx}" y="${yy}" width="5" height="7" rx="1" fill="#7FA6D8" opacity=".75"/>`;return o};
const DN=svgS(
 `<rect class="sky" width="800" height="360" fill="#BFE6FF"/><rect y="250" width="800" height="110" fill="#D6F0FF"/>`+
 sun(700,70)+cloud(150,62,1,26)+cloud(520,44,.8,32)+
 `<rect y="338" width="800" height="162" fill="${K.grass}"/>`+
 F('mountains',`<path d="M0 345V175L70 112L140 182L212 96L300 205L345 345Z" fill="#5E8C6A"/><path d="M0 345L45 236L110 206L180 252L250 192L338 345Z" fill="#7FB08A"/><path d="M212 96L232 120L218 116L206 126L196 112Z" fill="#E8F1EA"/>`)+
 F('path',`<path d="M305 340 C275 318 250 300 220 292 C182 282 150 270 122 250 C102 236 92 226 82 214" stroke="#FFF4D6" stroke-width="3.5" stroke-dasharray="7 7" fill="none">${A('stroke-dashoffset','28;0',1.4)}</path>
   <line x1="82" y1="214" x2="82" y2="186" stroke="${K.ink}" stroke-width="3"/>${SC(82,188,'1 1;.75 1;1 1',1.2,`<path d="M82 186 L104 193 L82 200Z" fill="${K.ora}"/>`)}`)+
 F('hills',`<line x1="250" y1="127" x2="362" y2="334" stroke="#3B4252" stroke-width="1.6"/><line x1="254" y1="125" x2="366" y2="332" stroke="#3B4252" stroke-width="1.2"/>
   <rect x="352" y="326" width="24" height="14" rx="2" fill="#5B6577"/>
   <g>${AM('M252 132 L364 338',9,'keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"')}<line x1="0" y1="-6" x2="0" y2="2" stroke="#3B4252" stroke-width="1.6"/><rect x="-10" y="2" width="20" height="14" rx="3.5" fill="${K.ora}"/><rect x="-6" y="5" width="12" height="5" rx="1" fill="#FFE2CC"/></g>
   <path d="M164 124 Q210 106 256 124" stroke="${K.yel}" stroke-width="8" fill="none" stroke-linecap="round"/>
   <path d="M180 130 C176 142 178 152 186 160 L198 160 C202 150 202 138 198 128 Z" fill="#8A8F98"/><path d="M181 131 l2 -8 M187 129 l1 -9 M193 128 l1 -9 M198 129 l1 -8" stroke="#8A8F98" stroke-width="4" stroke-linecap="round"/>
   <path d="M222 128 C218 140 220 152 226 160 L238 160 C243 150 243 140 240 130 Z" fill="#8A8F98"/><path d="M223 130 l1 -8 M229 128 l1 -9 M235 128 l1 -9 M240 130 l2 -8" stroke="#8A8F98" stroke-width="4" stroke-linecap="round"/>
   <path d="M168 122 Q210 104 252 122" stroke="#FFF1B8" stroke-width="2" fill="none" stroke-dasharray="4 10">${A('stroke-dashoffset','28;0',1.6)}</path>`)+
 F('city',[[345,250,30,'#F6E7C8'],[378,206,28,'#CFE3F5'],[409,262,38,'#FCE1C3'],[450,176,26,'#E3ECFC'],[479,228,34,'#F6E7C8'],[516,266,26,'#D8F0E2']].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${342-y}" rx="2" fill="${c}" stroke="#9AA6B8" stroke-width="1.5"/>`+winds(x,y,w,342-y)).join('')+
   [[374,330],[447,332],[512,333]].map(([x,y])=>`<rect x="${x-1.5}" y="${y}" width="3" height="10" fill="#7A5230"/>${SC(x,y,'1;1.08;1',3,`<circle cx="${x}" cy="${y-4}" r="9" fill="${K.grass2}"/>`)}`).join(''))+
 F('sea',`<path d="M548 236 C620 228 720 232 800 230 V414 H520 C530 352 540 292 548 236Z" fill="${K.sea}"/>`+
   MOVE('0 0;-20 0;0 0',3.2,wave(556,270,6,5,'#9ED3FF')+wave(540,320,7,5,'#9ED3FF')+wave(530,372,7,5,'#9ED3FF'))+
   `<path d="M600 300 l14 -24 l14 24z" fill="#fff">${AT('translate','0 0;-60 6;0 0',18)}</path>`)+
 F('beach',`<path d="M520 412 C600 398 700 400 800 404 V500 H468 C488 470 504 440 520 412Z" fill="${K.sand}"/>
   <path d="M520 412 C600 398 700 400 800 404" stroke="#fff" stroke-width="5" fill="none" stroke-dasharray="18 10">${A('stroke-dashoffset','0;56',2.6)}</path>
   <line x1="742" y1="446" x2="742" y2="494" stroke="${K.ink}" stroke-width="3"/><path d="M708 450 A34 20 0 0 1 776 450Z" fill="${K.red}"/><path d="M730 450 A12 20 0 0 1 742 431 A12 20 0 0 1 754 450Z" fill="#fff"/>
   <rect x="698" y="482" width="34" height="10" rx="3" fill="${K.blue}"/>`)+
 /* river is part of the ground */
 `<path d="M0 412 C120 402 250 430 380 416 C440 410 490 412 528 416 L516 452 C470 450 430 452 380 456 C250 468 120 446 0 456Z" fill="#4BA3E3"/>`+
 MOVE('0 0;-16 0;0 0',2.8,wave(40,432,4,3,'#BFE3FF',2)+wave(260,440,3,3,'#BFE3FF',2))+
 F('dragon',`<rect x="168" y="428" width="276" height="7" rx="2" fill="#5B6577"/>${[200,300,400].map(x=>`<rect x="${x-4}" y="434" width="8" height="20" fill="#5B6577"/>`).join('')}
   <path d="M178 428 C198 382 228 382 248 428 C268 382 298 382 318 428 C338 382 368 382 386 424" stroke="${K.yel}" stroke-width="11" fill="none" stroke-linecap="round"/>
   <path d="M384 426 C388 404 408 396 432 402 L438 410 L422 413 L432 420 Z" fill="${K.yel}"/><circle cx="418" cy="406" r="2.4" fill="${K.ink}"/>
   ${SC(438,411,'0.2 1;1.25 1;0.7 1;1.1 1;0.2 1',1.6,`<path d="M438 411 C452 400 470 406 486 396 C476 410 482 416 494 420 C474 424 456 418 438 415Z" fill="${K.ora}"/><path d="M440 411 C452 406 462 409 472 405 C466 412 470 414 476 417 C462 418 450 416 440 413Z" fill="#FFD55A"/>`)}`)+
 F('locals',person(292,404,K.ora,{wave:true})+`<g opacity="0">${A('opacity','0;1;1;0',2.2)}<rect x="300" y="350" width="64" height="22" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/><path d="M310 372 l-6 8 l12 -8z" fill="#fff"/><text x="332" y="366" font-size="12" font-weight="700" text-anchor="middle" fill="${K.ink}" font-family="Arial">Xin chào!</text></g>`+person(262,404,K.blue,{s:.9}))+
 F('family',person(418,494,K.blue)+person(436,494,K.pur,{hair:'#5A3825'})+person(452,494,K.grn,{s:.68}))+
 F('seafood',`<ellipse cx="76" cy="484" rx="38" ry="9" fill="#fff" stroke="${K.ink}" stroke-width="2"/>
   <g>${AT('translate','0 0;0 -2;0 0',1.2)}<path d="M58 474 l-8 6 M60 478 l-7 7 M94 474 l8 6 M92 478 l7 7" stroke="${K.red}" stroke-width="3" stroke-linecap="round"/>
   <ellipse cx="76" cy="474" rx="17" ry="10" fill="${K.red}"/><circle cx="55" cy="462" r="6" fill="${K.red}"/><circle cx="97" cy="462" r="6" fill="${K.red}"/><circle cx="70" cy="466" r="2" fill="#fff"/><circle cx="82" cy="466" r="2" fill="#fff"/></g>${steam(66,456)}`)+
 F('hoian',`<rect x="150" y="466" width="92" height="34" fill="#F6C945"/><path d="M144 468 L196 450 L248 468Z" fill="#8B4A2B"/><rect x="188" y="478" width="16" height="22" fill="#8B4A2B"/>
   <line x1="150" y1="468" x2="242" y2="468" stroke="${K.ink}" stroke-width="1"/>${[164,226].map((x,i)=>ROT(x,468,'-10;10;-10',2.4+i*.3,`<line x1="${x}" y1="468" x2="${x}" y2="474" stroke="${K.ink}"/><ellipse cx="${x}" cy="481" rx="7" ry="8" fill="${i?K.ora:K.red}"/><ellipse cx="${x}" cy="481" rx="10" ry="11" fill="#FFD55A" opacity=".35">${A('opacity','.1;.5;.1',1.8)}</ellipse>`)).join('')}`)+
 F('hammock',`<path d="M600 496 C596 472 598 446 606 420" stroke="#8B5A2B" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M684 496 C688 472 686 446 678 420" stroke="#8B5A2B" stroke-width="7" fill="none" stroke-linecap="round"/>
   ${[606,678].map(x=>ROT(x,420,'-4;4;-4',3,[-60,-20,20,60,180].map(a=>`<ellipse cx="${x+18}" cy="420" rx="20" ry="6" fill="${K.grn}" transform="rotate(${a-90+(x>640?180:0)} ${x} 420)"/>`).join(''))).join('')}
   ${ROT(642,452,'-4;4;-4',3.4,`<path d="M604 452 Q642 480 680 452" stroke="${K.ora}" stroke-width="6" fill="none"/><ellipse cx="640" cy="462" rx="18" ry="6" fill="${K.blue}"/><circle cx="660" cy="456" r="6" fill="${K.skin}"/>`)}`)+
 F('pin',MOVE('0 0;0 -14;0 0',1.6,`<path d="M448 164 C436 150 430 142 430 130 a18 18 0 0 1 36 0 c0 12 -6 20 -18 34Z" fill="${K.red}"/><circle cx="448" cy="130" r="7" fill="#fff"/>`)+`<ellipse cx="448" cy="172" rx="10" ry="3" fill="${K.ink}" opacity=".25">${A('rx','10;6;10',1.6)}</ellipse>`)+
 F('heart',`<g fill="${K.red}">${SC(50,52,'1;1.3;1;1.18;1',1.1,heartP(50,52,1.6))}</g><path d="M80 52 h18 l6 -14 l8 28 l6 -14 h18" stroke="${K.red}" stroke-width="3" fill="none" stroke-linejoin="round" stroke-dasharray="90" stroke-dashoffset="90">${A('stroke-dashoffset','90;0;0',1.1)}</path>`)
);

/* ================= Place 2 · Hoàn Kiếm Lake ================= */
const tube=i=>{const x=i*40+2,h=46+((i*37)%30),y=158-h,c=['#F6E7C8','#FCE1C3','#E3ECFC','#F9D9D9','#E1F3EA'][i%5];
  return `<rect x="${x}" y="${y}" width="36" height="${h}" fill="${c}" stroke="#9AA6B8" stroke-width="1.2"/><rect x="${x-2}" y="${y-6}" width="40" height="8" fill="#8B4A2B"/>
   <rect x="${x+7}" y="${y+12}" width="8" height="10" fill="#7FA6D8"/><rect x="${x+21}" y="${y+12}" width="8" height="10" fill="#7FA6D8"/>
   <rect class="nt" x="${x+7}" y="${y+12}" width="8" height="10" fill="#FFD55A"/><rect class="nt" x="${x+21}" y="${y+12}" width="8" height="10" fill="#FFD55A"/>`};
const tree=(x,y,r)=>`<rect x="${x-3}" y="${y}" width="6" height="${r}" fill="#7A5230"/>${SC(x,y,'1;1.05;1',4,`<circle cx="${x}" cy="${y-r*.4}" r="${r}" fill="#4E9A5B"/><circle cx="${x-r*.5}" cy="${y-r*.1}" r="${r*.7}" fill="#5DAA67"/>`)}`;
const HK=svgS(
 `<rect class="sky" width="800" height="70" fill="#CDEBFF"/><rect y="66" width="800" height="434" fill="#9BCB7A"/>`+
 `<g class="dy">${sun(742,34,20)}</g><g class="nt"><circle cx="742" cy="34" r="20" fill="#FFF3C9"/><circle cx="752" cy="28" r="18" fill="#1B2350"/>${[[620,20],[680,46],[560,30],[480,16],[420,40]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff">${A('opacity','.2;1;.2',1.6+i*.3)}</circle>`).join('')}</g>`+
 F('oldquarter',[...Array(20)].map((_,i)=>tube(i)).join('')+`<rect y="158" width="800" height="10" fill="#B9C2CF"/>`)+
 /* the lake itself */
 `<ellipse cx="420" cy="290" rx="290" ry="122" fill="#3C8FC9" stroke="#7DBBE3" stroke-width="7"/>`+
 [[260,250],[470,360],[620,250],[330,330],[540,340]].map(([x,y],i)=>`<path d="M${x} ${y} h26" stroke="#BFE3FF" stroke-width="3" stroke-linecap="round" opacity=".2">${A('opacity','.1;.8;.1',2+i*.4)}</path>`).join('')+
 `<rect class="nov" y="66" width="800" height="434" fill="#0B1640"/>`+
 F('trees',tree(250,182,22)+tree(360,176,20)+tree(600,178,22)+tree(712,206,24)+tree(752,372,22)+tree(110,170,18))+
 F('heart',[0,1,2].map(i=>`<circle cx="420" cy="288" r="20" fill="none" stroke="#FFF3C9" stroke-width="4" opacity="0">${A('r','20;130',2.7,`begin="${i*.9}s"`)}${A('opacity','.9;0',2.7,`begin="${i*.9}s"`)}</circle>`).join('')+`<g fill="${K.red}">${SC(420,288,'1;1.25;1',1.1,heartP(420,290,1.3))}</g>`)+
 F('tower',`<ellipse cx="560" cy="294" rx="40" ry="12" fill="#6DA56A"/><rect x="545" y="248" width="30" height="44" fill="#D9C7A3" stroke="#8D7B5A" stroke-width="1.5"/><rect x="549" y="232" width="22" height="16" fill="#D9C7A3" stroke="#8D7B5A" stroke-width="1.5"/><rect x="553" y="220" width="14" height="12" fill="#D9C7A3" stroke="#8D7B5A" stroke-width="1.5"/>
   <path d="M553 292 v-10 a7 7 0 0 1 14 0 v10z M552 262 v-6 a4 4 0 0 1 8 0 v6z M560 262 v-6 a4 4 0 0 1 8 0 v6z" fill="#6B5A3E"/><path d="M550 300 h20 M554 306 h12" stroke="#BFE3FF" stroke-width="2" opacity=".7"/>`)+
 F('bridge',`<ellipse cx="262" cy="330" rx="58" ry="19" fill="#6DA56A"/><rect x="238" y="300" width="48" height="26" fill="#F2D28B"/><path d="M228 304 Q262 284 296 304 L288 296 Q262 280 236 296Z" fill="#A83232"/><rect x="256" y="310" width="12" height="16" fill="#8B4A2B"/>
   <path d="M176 410 Q196 362 236 338" stroke="#D23B3B" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M168 400 Q188 352 228 330" stroke="#D23B3B" stroke-width="3" fill="none"/>${[[180,396],[192,374],[208,356],[222,344]].map(([x,y])=>`<line x1="${x}" y1="${y}" x2="${x+5}" y2="${y+8}" stroke="#D23B3B" stroke-width="2.5"/>`).join('')}`)+
 F('legend',[0,1].map(i=>`<ellipse cx="400" cy="322" rx="30" ry="9" fill="none" stroke="#BFE3FF" stroke-width="2.5" opacity="0">${A('rx','26;60',2.4,`begin="${i*1.2}s"`)}${A('opacity','.9;0',2.4,`begin="${i*1.2}s"`)}</ellipse>`).join('')+
   MOVE('0 6;0 -4;0 6',3,`<ellipse cx="400" cy="316" rx="26" ry="14" fill="#E5B93A" stroke="#9C7A14" stroke-width="2"/><path d="M386 316 h28 M400 304 v24 M390 308 l20 16 M410 308 l-20 16" stroke="#C99A1E" stroke-width="2"/><circle cx="430" cy="308" r="7.5" fill="#E5B93A" stroke="#9C7A14" stroke-width="2"/><circle cx="432" cy="306" r="1.6" fill="${K.ink}"/>
    <rect x="397" y="244" width="6" height="52" rx="2" fill="#D8E1EA" stroke="#7D8A9C"/><rect x="390" y="292" width="20" height="5" rx="2" fill="${K.yel}"/><rect x="397" y="296" width="6" height="10" fill="#8B4A2B"/>
    <path d="M400 238 l3 6 l6 1 l-6 2 l-3 6 l-3 -6 l-6 -2 l6 -1z" fill="#FFF3C9">${A('opacity','0;1;0',1.4)}</path>`))+
 F('dove',`<g>${AM('M90 240 C250 150 520 210 770 140',11,'rotate="auto"')}${SC(0,0,'1 1;1 -.6;1 1',.5,`<path d="M-4 0 C-8 -14 -18 -18 -24 -16 C-16 -8 -12 -2 -4 2Z" fill="#fff" stroke="#9AA6B8"/>`)}<ellipse cx="0" cy="2" rx="14" ry="6" fill="#fff" stroke="#9AA6B8"/><circle cx="12" cy="0" r="4.5" fill="#fff" stroke="#9AA6B8"/><path d="M16 0 l5 1 l-5 2z" fill="${K.ora}"/><path d="M14 3 q8 6 14 4" stroke="${K.grn}" stroke-width="2.5" fill="none"/></g>`)+
 F('history',`<g transform="translate(652 238)">${SC(0,0,'.15 1;1 1;1 1;.15 1',4,`<rect x="-34" y="-16" width="68" height="32" fill="#F6E7C8" stroke="#8D7B5A" stroke-width="1.5"/><text x="0" y="7" font-size="18" font-weight="800" text-anchor="middle" fill="#8B4A2B" font-family="Georgia">1428</text>`,'keyTimes="0;.25;.85;1"')}<rect x="-40" y="-19" width="7" height="38" rx="3.5" fill="#C9A86A"/><rect x="33" y="-19" width="7" height="38" rx="3.5" fill="#C9A86A"/></g>`)+
 F('taichi',[566,604,642].map((x,i)=>person(x,446,['#fff','#F9D9D9','#E3ECFC'][i],{up:true,s:.85,hair:i==1?'#BBB':'#2B2B2B'})).join(''))+
 /* the walking street */
 `<rect y="452" width="800" height="48" fill="#B9C2CF"/><path d="M0 476 H800" stroke="#fff" stroke-width="2" stroke-dasharray="16 14"/>`+
 F('pedsign',`<line x1="34" y1="420" x2="34" y2="470" stroke="${K.ink}" stroke-width="3"/><circle cx="34" cy="410" r="19" fill="#fff" stroke="${K.red}" stroke-width="5"/><path d="M22 414 h24 l-3 -7 h-18z" fill="${K.ink}"/><circle cx="27" cy="415" r="2.5" fill="${K.ink}"/><circle cx="41" cy="415" r="2.5" fill="${K.ink}"/><line x1="21" y1="397" x2="47" y2="423" stroke="${K.red}" stroke-width="4">${A('opacity','1;.3;1',1.2)}</line>`)+
 F('crowd',[...Array(14)].map((_,i)=>{const x=80+i*50+(i%3)*8,y=i%2?494:478,c=[K.blue,K.ora,K.pur,K.grn,K.red,'#C28A0C'][i%6];
   return `<g>${AT('translate',`0 0;${i%2?18:-18} 0;0 0`,3+i%4,`begin="${i*.2}s"`)}${person(x,y,c,{s:.55})}</g>`}).join(''))+
 F('vendors',`<g class="nt"><path d="M0 446 Q200 470 400 446 Q600 470 800 446" stroke="${K.ink}" stroke-width="1" fill="none"/>${[60,140,220,300,500,580,660,740].map((x,i)=>`<circle cx="${x}" cy="${452+Math.abs(Math.sin(i))*6}" r="6" fill="${i%2?K.red:'#FFD55A'}">${A('opacity','.5;1;.5',1.4+i%3*.3)}</circle>`).join('')}</g>
   <rect x="468" y="470" width="52" height="20" rx="3" fill="#C28A0C"/><circle cx="476" cy="494" r="5" fill="${K.ink}"/><circle cx="512" cy="494" r="5" fill="${K.ink}"/>
   ${[[478,430,K.red],[492,422,K.blue],[506,432,K.yel]].map(([x,y,c],i)=>MOVE('0 0;0 -6;0 0',1.6+i*.3,`<line x1="${x}" y1="${y+12}" x2="494" y2="470" stroke="${K.ink}" stroke-width="1"/><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}"/>`)).join('')}`)+
 F('noise',person(352,492,'#C28A0C',{s:.7})+`<rect x="330" y="456" width="10" height="14" rx="2" fill="${K.ink}"/>`+
   [0,1,2].map(i=>`<path d="M${370+i*10} 448 a14 14 0 0 1 0 22" stroke="${K.ora}" stroke-width="3" fill="none" opacity="0">${A('opacity','0;1;0',1,`begin="${i*.25}s"`)}</path>`).join('')+
   [[372,440,K.pur],[392,430,K.red],[352,432,K.blue]].map(([x,y,c],i)=>`<g opacity="0">${A('opacity','0;1;0',2.2,`begin="${i*.7}s"`)}${AT('translate','0 6;0 -26',2.2,`begin="${i*.7}s"`)}${note(x,y,c)}</g>`).join(''))+
 F('books',`<rect x="10" y="206" width="108" height="124" fill="#F2E2C4" stroke="#8D7B5A" stroke-width="2"/><path d="M4 206 h120 l-8 -18 h-104z" fill="${K.grn}"/>${[0,1,2,3,4].map(i=>`<rect x="${10+i*24}" y="188" width="12" height="18" fill="#fff" opacity=".85"/>`).join('')}
   <rect x="20" y="222" width="70" height="72" fill="#fff" stroke="#8D7B5A"/>${[0,1,2].map(r=>[...Array(9)].map((_,c)=>`<rect x="${23+c*7.4}" y="${226+r*23}" width="6" height="${16+((r+c)%3)*2}" fill="${[K.red,K.blue,K.yel,K.grn,K.pur][(r*3+c)%5]}"/>`).join('')+`<rect x="20" y="${244+r*23}" width="70" height="2" fill="#8D7B5A"/>`).join('')}
   <text x="64" y="320" font-size="12" font-weight="800" text-anchor="middle" fill="#8B4A2B" font-family="Arial">BOOKS</text>
   ${person(100,360,K.blue,{s:.9})}<g transform="translate(108 334)"><rect x="-1" y="-8" width="10" height="13" fill="#fff" stroke="${K.ink}" stroke-width="1"/>${SC(4,0,'1 1;-1 1;1 1',2.4,`<rect x="4" y="-8" width="10" height="13" fill="#E3ECFC" stroke="${K.ink}" stroke-width="1"/>`)}</g>
   <circle cx="104" cy="226" r="9" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/>${ROT(104,226,'0;360',2,`<line x1="104" y1="226" x2="104" y2="219" stroke="${K.ink}" stroke-width="1.5"/>`)}${ROT(104,226,'0;360',24,`<line x1="104" y1="226" x2="109" y2="226" stroke="${K.ink}" stroke-width="2"/>`)}`)+
 F('near',`<path d="M120 300 Q148 262 176 292" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" fill="none"/><circle r="5" fill="#6B6F7A">${AM('M120 300 Q148 262 176 292',1.6)}</circle>
   <ellipse cx="178" cy="294" rx="6" ry="2" fill="none" stroke="#fff" stroke-width="2">${A('rx','2;14',1.6)}${A('opacity','1;0',1.6)}</ellipse><rect x="126" y="252" width="44" height="17" rx="8" fill="#fff"/><text x="148" y="265" font-size="12" font-weight="800" text-anchor="middle" fill="${K.ink}" font-family="Arial">100 m</text>`)+
 F('spirit',`<g stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"><path d="M18 64 V18 H64"/><path d="M736 18 H782 V64"/><path d="M18 436 V482 H64"/><path d="M736 482 H782 V436"/></g>
   <circle cx="94" cy="40" r="7" fill="${K.red}">${A('opacity','1;0;1',1.2)}</circle><text x="108" y="46" font-size="17" font-weight="800" fill="#fff" font-family="Arial">REC</text>
   <rect width="800" height="500" fill="#fff" opacity="0">${A('opacity','0;0;.55;0',3,'keyTimes="0;.8;.85;1"')}</rect>`)
);

/* ================= Place 3 · grandparents' village ================= */
const VIL=svgS(
 `<rect class="sky" width="800" height="240" fill="#CFEAFF"/><path d="M0 240 C100 214 200 226 300 232 C420 208 540 228 800 220 V240 H0Z" fill="#9CC59A"/>`+cloud(300,58,.9,30)+
 `<rect y="236" width="800" height="264" fill="#9ACD6E"/>`+
 F('fields',[...Array(10)].map((_,k)=>{const y1=238+k*k*2.65,y2=238+(k+1)*(k+1)*2.65;return k%2?`<rect y="${y1}" width="800" height="${y2-y1}" fill="#7DBB57"/>`:''}).join('')+
   [...Array(14)].map((_,i)=>{const x=520+(i%7)*40,y=i<7?440:476;return `<g transform="translate(${x} ${y})"><g>${AT('skewX','-8;8;-8',2.6,`begin="${(i%5)*.3}s"`)}<path d="M0 0 L-6 -18 M0 0 L0 -22 M0 0 L6 -18" stroke="#3F7F2A" stroke-width="3" stroke-linecap="round"/></g></g>`}).join('')+
   `<rect x="300" y="238" width="200" height="3" fill="#FFF3C9" opacity="0">${A('opacity','0;1;0',2.4)}${A('width','200;420;200',2.4)}${A('x','300;190;300',2.4)}</rect>`)+
 F('citybuzz',`${[[690,206,14],[706,196,12],[720,212,16],[738,200,12],[752,190,14],[768,208,18]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="${236-y}" fill="#8E97A8"/>`).join('')}
   ${[0,1].map(i=>`<circle cx="${714+i*30}" cy="186" r="6" fill="#C7CCD6" opacity="0">${A('opacity','0;.9;0',2.2,`begin="${i*1.1}s"`)}${AT('translate','0 0;6 -24',2.2,`begin="${i*1.1}s"`)}</circle>`).join('')}
   ${[0,1,2].map(i=>`<rect y="231" width="8" height="4" fill="${[K.red,K.yel,K.blue][i]}">${A('x','688;790;688',1.2+i*.4)}</rect>`).join('')}
   ${[0,1,2].map(i=>`<path d="M${684-i*8} 196 a10 10 0 0 0 0 20" stroke="${K.ora}" stroke-width="2.5" fill="none">${A('opacity','0;1;0',.6,`begin="${i*.15}s"`)}</path>`).join('')}`)+
 F('road',`<path d="M470 500 C520 420 620 300 698 238 L712 238 C640 300 566 420 566 500Z" fill="#E4CFA2"/><path d="M518 500 C562 420 640 300 705 238" stroke="#fff" stroke-width="2" stroke-dasharray="10 10" fill="none"/>
   <g>${AM('M705 244 C640 300 560 410 528 484',7)}<g>${AT('scale','.4;1.2',7)}<circle cx="-9" cy="0" r="6" fill="none" stroke="${K.ink}" stroke-width="2"/><circle cx="9" cy="0" r="6" fill="none" stroke="${K.ink}" stroke-width="2"/><path d="M-9 0 L0 -8 L9 0 M0 -8 L-2 -14" stroke="${K.ora}" stroke-width="2.5" fill="none"/>${person(-1,-10,K.blue,{s:.45})}</g></g>`)+
 F('house',`<rect x="96" y="318" width="190" height="80" fill="${K.wall}" stroke="#8D7B5A" stroke-width="2"/><path d="M80 322 L190 272 L302 322Z" fill="${K.roof}"/>${[0,1,2,3,4].map(i=>`<path d="M${100+i*40} ${318-i*0} l0 0" />`).join('')}
   ${[...Array(5)].map((_,i)=>`<path d="M${92+i*2} ${316-i*9} H${288-i*2}" stroke="#8E3B1E" stroke-width="1.5" opacity=".6"/>`).join('')}
   <rect x="170" y="346" width="34" height="52" fill="#8B4A2B"/><rect x="112" y="340" width="40" height="28" fill="#7FA6D8" stroke="#8D7B5A" stroke-width="2"/><rect x="226" y="340" width="40" height="28" fill="#7FA6D8" stroke="#8D7B5A" stroke-width="2"/>
   <rect x="70" y="398" width="244" height="26" fill="#D9C2A0"/>${[...Array(12)].map((_,i)=>`<rect x="${72+i*20}" y="400" width="18" height="10" fill="#E6D3B4"/>`).join('')}`)+
 F('garden',`<rect x="304" y="328" width="110" height="56" rx="4" fill="#8A6A47"/>${[0,1,2].map(r=>[...Array(5)].map((_,c)=>`<g transform="translate(${318+c*21} ${342+r*17})">${SC(0,0,'.8;1.1;.8',2.6,`<circle r="6" fill="${r==1?'#E2622D':'#4E9A5B'}"/><circle cx="0" cy="-5" r="3.5" fill="#6FBF5E"/>`,`begin="${(r+c)*.3}s"`)}</g>`).join('')).join('')}`)+
 F('rustic',`<path d="M318 424 C326 384 372 384 380 424Z" fill="#E6C15C" stroke="#B38E2E" stroke-width="2"/><path d="M332 402 l8 -10 M350 396 l2 -12 M366 404 l-6 -10" stroke="#B38E2E" stroke-width="2"/>
   ${[...Array(13)].map((_,i)=>`<rect x="${64+i*20}" y="418" width="5" height="26" rx="2" fill="#B59A5B"/>`).join('')}<rect x="60" y="426" width="262" height="3" fill="#9C8040"/><rect x="60" y="436" width="262" height="3" fill="#9C8040"/>`)+
 F('river',`<path d="M0 452 C80 444 180 462 270 500 H0Z" fill="#4BA3E3"/>${MOVE('0 0;-14 0;0 0',2.6,wave(20,476,4,3,'#BFE3FF',2))}
   <path d="M286 448 L362 448 L378 474 L302 474Z" fill="#fff"/><path d="M296 448 l16 26 M316 448 l16 26 M336 448 l16 26 M286 458 H368 M292 466 H372" stroke="${K.red}" stroke-width="4" opacity=".75"/><rect x="330" y="436" width="22" height="14" rx="3" fill="#C28A0C"/><path d="M332 436 a9 7 0 0 1 18 0" stroke="#8B5A2B" stroke-width="2" fill="none"/>`)+
 F('sounds',[[70,450],[210,474]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="7" fill="#4E9A5B"/><circle cx="${x-5}" cy="${y-6}" r="3.2" fill="#4E9A5B"/><circle cx="${x+5}" cy="${y-6}" r="3.2" fill="#4E9A5B"/><circle cx="${x-5}" cy="${y-6}" r="1.3" fill="${K.ink}"/><circle cx="${x+5}" cy="${y-6}" r="1.3" fill="${K.ink}"/>
   <ellipse cx="${x}" cy="${y+3}" rx="5" ry="3" fill="#CDE8B8">${A('ry','1;4;1',.8)}</ellipse>${[0,1].map(i=>`<path d="M${x+14+i*7} ${y-12} a10 10 0 0 1 0 16" stroke="#fff" stroke-width="2.5" fill="none" opacity="0">${A('opacity','0;1;0',1.2,`begin="${i*.3}s"`)}</path>`).join('')}`).join('')+
   `<g transform="translate(440 476)"><ellipse rx="9" ry="3.5" fill="#3F7F2A"/><path d="M-4 -2 L-12 -10 M4 -2 L12 -10" stroke="#3F7F2A" stroke-width="2"/>${[0,1].map(i=>`<path d="M${12+i*6} -6 a7 7 0 0 1 0 10" stroke="#fff" stroke-width="2" fill="none">${A('opacity','0;1;0',.5,`begin="${i*.12}s"`)}</path>`).join('')}</g>`)+
 F('quiet',`<rect x="26" y="34" width="104" height="70" rx="12" fill="#fff" stroke="${K.ink}" stroke-width="2.5"/>${[0,1,2,3,4].map(i=>`<rect x="${40+i*17}" width="10" rx="3" fill="${i<2?K.grn:i<4?K.yel:K.red}">${A('height',`${12+i*9};4;${12+i*9}`,3,`begin="${i*.1}s"`)}${A('y',`${92-12-i*9};88;${92-12-i*9}`,3,`begin="${i*.1}s"`)}</rect>`).join('')}`)+
 F('battery',`<rect x="160" y="44" width="80" height="40" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="240" y="56" width="8" height="16" rx="3" fill="${K.ink}"/><rect x="166" y="50" height="28" rx="4" fill="${K.grn}">${A('width','6;68;68',3,'keyTimes="0;.8;1"')}</rect><path d="M206 50 l-10 16 h8 l-6 14 l14 -20 h-8 l6 -10z" fill="${K.yel}" stroke="${K.ink}" stroke-width="1.5"/>`)+
 F('clock',`<circle cx="400" cy="80" r="34" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${[...Array(12)].map((_,i)=>`<line x1="400" y1="51" x2="400" y2="${i%3?55:58}" stroke="${K.ink}" stroke-width="2" transform="rotate(${i*30} 400 80)"/>`).join('')}
   <line x1="400" y1="80" x2="400" y2="60" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/><line x1="400" y1="80" x2="414" y2="88" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>${ROT(400,80,'0;3;0;-2;0',1.2,`<line x1="400" y1="84" x2="400" y2="52" stroke="${K.red}" stroke-width="2"/>`)}<circle cx="400" cy="80" r="3.5" fill="${K.red}"/>`)+
 F('wifi',`<rect x="530" y="78" width="70" height="22" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="2.5"/><circle cx="546" cy="89" r="3" fill="${K.grn}">${A('opacity','1;.2;1',.6)}</circle>
   ${[0,1,2].map(i=>`<path d="M${565-10-i*9} ${70-i*7} a${12+i*9} ${12+i*9} 0 0 1 ${20+i*18} 0" stroke="${K.blue}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".15">${A('opacity','.15;.15;1;.15',3,`begin="${i*.4}s"`)}</path>`).join('')}
   <rect x="530" y="110" width="70" height="9" rx="4.5" fill="#E3E7EE"/><rect x="530" y="110" height="9" rx="4.5" fill="${K.ora}">${A('width','4;16;12;18;4',8)}</rect>`)+
 F('nomall',`<rect x="664" y="54" width="96" height="62" fill="#E3ECFC" stroke="${K.ink}" stroke-width="2.5"/><path d="M656 56 L712 30 L768 56Z" fill="#9AA6B8"/><text x="712" y="80" font-size="15" font-weight="800" text-anchor="middle" fill="${K.ink}" font-family="Arial">MALL</text><rect x="680" y="90" width="20" height="26" fill="#7FA6D8"/><rect x="724" y="90" width="20" height="26" fill="#7FA6D8"/>
   <path d="M660 34 L766 120 M766 34 L660 120" stroke="${K.red}" stroke-width="7" stroke-linecap="round" stroke-dasharray="140" stroke-dashoffset="140">${A('stroke-dashoffset','140;0;0',2.4,'keyTimes="0;.4;1"')}</path>`)+
 F('nowhere',`<line x1="626" y1="398" x2="626" y2="470" stroke="#7A5230" stroke-width="5"/><path d="M586 380 H676 L692 394 L676 408 H586Z" fill="#fff" stroke="${K.ink}" stroke-width="2"/><text x="634" y="399" font-size="13" font-weight="800" text-anchor="middle" fill="${K.ink}" font-family="Arial">CITY 90 km</text>
   <circle cx="626" cy="470" r="20" fill="none" stroke="#fff" stroke-width="2" opacity="0">${A('r','10;60',2.6)}${A('opacity','.8;0',2.6)}</circle>`)+
 F('bored',`<g transform="translate(238 396)"><rect x="-14" y="-6" width="28" height="6" fill="#8B5A2B"/>${person(0,-6,K.pur,{s:.9})}</g>${[0,1,2].map(i=>`<text x="250" y="352" font-size="${12+i*3}" font-weight="800" fill="${K.blue}" font-family="Arial" opacity="0">Z${A('opacity','0;1;0',2.4,`begin="${i*.8}s"`)}${AT('translate','0 0;16 -30',2.4,`begin="${i*.8}s"`)}</text>`).join('')}`)
);

/* ================= Place 4 · Australia ================= */
const AU=svgS(
 `<rect class="sky" width="800" height="270" fill="#BFE3FF"/>`+sun(752,52,22)+cloud(250,70,.8,28)+
 `<rect y="262" width="800" height="84" fill="#3A8FD6"/>${MOVE('0 0;-20 0;0 0',3,wave(0,300,20,4,'#9ED3FF',2.5)+wave(10,326,20,4,'#9ED3FF',2.5))}<rect y="340" width="800" height="160" fill="#E9C27A"/><path d="M0 340 H800" stroke="#D2A85A" stroke-width="4"/>`+
 F('flight',`<path d="M40 52 C150 18 270 60 330 160" stroke="#fff" stroke-width="3" stroke-dasharray="8 8" fill="none">${A('stroke-dashoffset','32;0',1.2)}</path>
   <rect x="14" y="34" width="44" height="24" rx="6" fill="${K.red}"/><path d="M36 39 l2.4 5 h5.4 l-4.4 3.2 l1.7 5.2 l-5.1 -3.2 l-5.1 3.2 l1.7 -5.2 l-4.4 -3.2 h5.4z" fill="#FFD55A"/>
   <g>${AM('M40 52 C150 18 270 60 330 160',6,'rotate="auto"')}<path d="M-16 0 L14 -3 Q22 0 14 3 Z" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/><path d="M0 -2 L-8 -14 L-3 -14 L8 -2Z M0 2 L-8 14 L-3 14 L8 2Z" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/><path d="M-14 -1 L-18 -8 L-13 -8 L-9 -1Z" fill="${K.blue}"/></g>`)+
 F('opera',`<rect x="286" y="262" width="168" height="10" fill="#D8D2C4"/>${[[300,262,32,46],[330,262,36,56],[364,262,40,64],[400,262,40,52],[432,262,26,40]].map(([x,y,w,h])=>`<path d="M${x} ${y} Q${x+4} ${y-h} ${x+w} ${y-h+4} Q${x+w-10} ${y-h/2} ${x+w-4} ${y}Z" fill="#fff" stroke="#9AA6B8" stroke-width="1.5"/>`).join('')}
   <path d="M500 264 Q640 170 780 264" stroke="#7A8597" stroke-width="9" fill="none"/><line x1="490" y1="242" x2="790" y2="242" stroke="#5B6577" stroke-width="5"/>${[560,590,620,660,690,720].map(x=>`<line x1="${x}" y1="242" x2="${x}" y2="${(217+47*Math.pow((x-640)/140,2)).toFixed(1)}" stroke="#7A8597" stroke-width="2"/>`).join('')}
   <rect x="488" y="226" width="16" height="40" fill="#C9C2B2"/><rect x="776" y="226" width="16" height="40" fill="#C9C2B2"/>`)+
 F('comet',`<g opacity="0">${A('opacity','0;1;1;0;0',4,'keyTimes="0;.1;.5;.6;1"')}${AT('translate','0 0;180 60;180 60',4,'keyTimes="0;.6;1"')}<path d="M420 22 L360 4" stroke="#FFF3C9" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M420 22 l3 -8 l3 8 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5z" fill="#FFD55A"/></g>`)+
 F('coins',`<g transform="translate(624 132)">${[0,1,2,3,4].map(i=>`<ellipse cx="0" cy="${-i*11}" rx="22" ry="7" fill="${K.yel}" stroke="#9C7A14" stroke-width="2">${A('opacity',i<2?'1;1;1':`0;${i<4?'1':'0'};1`,3,`begin="${i*.2}s"`)}</ellipse>`).join('')}
   <path d="M34 -10 V-62 M24 -50 L34 -62 L44 -50" stroke="${K.red}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round">${AT('translate','0 6;0 -6;0 6',1.6)}</path><text x="-4" y="-56" font-size="22" font-weight="800" fill="${K.grn}" font-family="Arial">$</text></g>`)+
 F('cafe',`<rect x="18" y="400" width="104" height="56" rx="4" fill="#8B5A2B"/><rect x="14" y="394" width="112" height="10" rx="3" fill="#6B4220"/>${person(98,394,K.grn,{s:.9})}
   <path d="M40 368 h30 l-4 26 h-22z" fill="#fff" stroke="${K.ink}" stroke-width="2"/><path d="M70 374 a7 7 0 0 1 0 12" stroke="${K.ink}" stroke-width="2.5" fill="none"/><ellipse cx="55" cy="394" rx="22" ry="4" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/><ellipse cx="55" cy="370" rx="13" ry="3" fill="#7A4A22"/>${steam(46,362,'#fff')}`)+
 F('farm',`<line x1="176" y1="440" x2="176" y2="362" stroke="${K.ink}" stroke-width="4"/>${ROT(176,362,'0;360',4,[0,90,180,270].map(a=>`<path d="M176 362 L176 330 L186 334 L184 362Z" fill="#fff" stroke="${K.ink}" stroke-width="1.5" transform="rotate(${a} 176 362)"/>`).join(''))}<circle cx="176" cy="362" r="4" fill="${K.ora}"/>
   ${[[214,446],[252,462],[204,476]].map(([x,y],i)=>MOVE('0 0;0 -3;0 0',1.4+i*.3,`<g transform="translate(${x} ${y})"><ellipse rx="18" ry="11" fill="#fff" stroke="#BFC6D2" stroke-width="2"/><circle cx="-10" cy="-6" r="7" fill="#fff"/><circle cx="8" cy="-7" r="7" fill="#fff"/><ellipse cx="20" cy="-2" rx="6" ry="5" fill="${K.ink}"/><path d="M-8 10 v8 M8 10 v8" stroke="${K.ink}" stroke-width="2.5"/></g>`)).join('')}`)+
 F('culture',person(304,486,K.red,{skin:'#8D5524'})+person(334,486,K.blue,{skin:K.skin,hair:'#E9C46A'})+person(364,486,K.ora,{skin:'#C68642'})+
   [['G\'day!',282,388],['Xin chào!',326,370],['Hello!',360,392]].map(([t,x,y],i)=>`<g opacity="0">${A('opacity','0;1;1;0;0',3.6,`begin="${i*1.2}s" keyTimes="0;.08;.3;.38;1"`)}<rect x="${x-34}" y="${y-18}" width="68" height="24" rx="11" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/><text x="${x}" y="${y-1}" font-size="12.5" font-weight="800" text-anchor="middle" fill="${K.ink}" font-family="Arial">${t}</text></g>`).join(''))+
 F('me',`<ellipse cx="448" cy="490" rx="26" ry="5" fill="${K.grn}" opacity=".5">${A('rx','20;30;20',1.6)}</ellipse>`+MOVE('0 0;0 -4;0 0',1.6,person(448,488,K.pur,{s:1.15}))+`<rect x="470" y="458" width="24" height="30" rx="4" fill="${K.ora}"/><path d="M476 458 v-6 h12 v6" stroke="${K.ink}" stroke-width="2" fill="none"/><rect x="470" y="470" width="24" height="3" fill="${K.ink}" opacity=".4"/>`)+
 F('homesick',`<circle cx="452" cy="428" r="3" fill="#fff" stroke="${K.ink}"/><circle cx="460" cy="416" r="5" fill="#fff" stroke="${K.ink}"/>${SC(500,384,'1;1.06;1',2,`<ellipse cx="500" cy="384" rx="56" ry="28" fill="#fff" stroke="${K.ink}" stroke-width="2"/>
   <path d="M462 392 l14 -12 l14 12 v12 h-28z" fill="${K.wall}" stroke="${K.roof}" stroke-width="2"/><path d="M460 393 l16 -14 l16 14" stroke="${K.roof}" stroke-width="3" fill="none"/>
   <path d="M506 384 h36 a18 14 0 0 1 -36 0z" fill="#fff" stroke="${K.ink}" stroke-width="2"/><path d="M512 386 q12 6 24 0" stroke="${K.yel}" stroke-width="3" fill="none"/><path d="M516 378 l10 -12 M524 378 l12 -10" stroke="#8B5A2B" stroke-width="2"/>${steam(514,370,'#9AA6B8')}`)}`)+
 F('kangaroo',`<g transform="translate(566 488)">${AT('translate','0 0;0 -22;0 0',.9,'calcMode="spline" keySplines=".3 0 .7 1;.3 0 .7 1"')}<path d="M0 0 C-10 -6 -14 -20 -6 -34 C-2 -42 8 -46 14 -42 L20 -54 L24 -40 C30 -36 30 -28 24 -26 L14 -24 C18 -14 20 -6 26 0Z M-6 -10 C-24 -8 -36 -2 -44 6" fill="#B56A2E" stroke="#8A4A1A" stroke-width="2"/><circle cx="20" cy="-36" r="1.8" fill="${K.ink}"/></g>`)+
 F('reef',`<path d="M620 500 V392 Q620 380 632 380 H800 V500Z" fill="#2E9BD6"/>${[[650,500,K.ora],[700,500,'#E85D9C'],[760,500,K.yel]].map(([x,y,c])=>`<path d="M${x} ${y} V${y-36} M${x} ${y-20} l-12 -14 M${x} ${y-26} l12 -16 M${x} ${y-36} l-6 -12" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`).join('')}
   ${[[0,420,1],[1,452,-1]].map(([i,y,d])=>`<g>${AT('translate',d>0?'640 0;770 0;640 0':'770 0;640 0;770 0',7)}<g transform="translate(0 ${y})"><g>${AT('scale',d>0?'1 1;1 1;-1 1;-1 1;1 1':'-1 1;-1 1;1 1;1 1;-1 1',7,'keyTimes="0;.49;.5;.99;1"')}<ellipse rx="14" ry="8" fill="${i?K.yel:K.ora}"/><path d="M-12 0 l-10 -8 v16z" fill="${i?K.yel:K.ora}"/><circle cx="7" cy="-2" r="2" fill="${K.ink}"/><path d="M0 -8 v16" stroke="#fff" stroke-width="3"/></g></g></g>`).join('')}
   ${[0,1,2].map(i=>`<circle cx="${700+i*24}" r="3.5" fill="none" stroke="#fff" stroke-width="1.5">${A('cy','490;390',2.4,`begin="${i*.8}s"`)}${A('opacity','1;0',2.4,`begin="${i*.8}s"`)}</circle>`).join('')}`)
);

/* ================= small motion graphics (viewBox 120×90) ================= */
const svg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
const MG={
 intro:svg(`<rect x="50" y="12" width="20" height="34" rx="10" fill="${K.blue}"/><path d="M42 36 a18 18 0 0 0 36 0" stroke="${K.ink}" stroke-width="4" fill="none"/><path d="M60 54 v14 M48 70 h24" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`+
  [0,1,2].map(i=>`<path d="M${84+i*9} ${20-i*3} a${14+i*7} ${14+i*7} 0 0 1 0 ${28+i*14}" stroke="${K.ora}" stroke-width="4" fill="none" stroke-linecap="round">${A('opacity','0;1;0',1.4,`begin="${i*.25}s"`)}</path>`).join('')),
 ctx:svg(MOVE('0 0;0 -8;0 0',1.4,`<path d="M40 60 C30 48 24 40 24 31 a16 16 0 0 1 32 0 c0 9 -6 17 -16 29Z" fill="${K.red}"/><circle cx="40" cy="31" r="6" fill="#fff"/>`)+`<ellipse cx="40" cy="70" rx="12" ry="3" fill="${K.ink}" opacity=".2"/>
  <circle cx="86" cy="44" r="20" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${ROT(86,44,'0;360',3,`<line x1="86" y1="44" x2="86" y2="30" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`)}${ROT(86,44,'0;360',36,`<line x1="86" y1="44" x2="96" y2="44" stroke="${K.ink}" stroke-width="3.5" stroke-linecap="round"/>`)}`),
 story:svg(`<rect x="0" y="20" width="120" height="50" fill="${K.ink}"/>`+MOVE('0 0;-36 0',2,[...Array(6)].map((_,i)=>`<rect x="${4+i*36}" y="28" width="28" height="34" rx="3" fill="${[K.yel,'#9ED3FF',K.ora,K.yel,'#9ED3FF',K.ora][i]}"/>`).join('')+[...Array(12)].map((_,i)=>`<rect x="${4+i*18}" y="22" width="8" height="4" fill="#fff"/><rect x="${4+i*18}" y="64" width="8" height="4" fill="#fff"/>`).join(''))),
 why:svg(`<g fill="${K.red}">${SC(46,48,'1;1.2;1;1.1;1',1.2,heartP(46,50,2.2))}</g><text x="88" y="66" font-size="48" font-weight="800" fill="${K.blue}" font-family="Georgia" text-anchor="middle">?${A('opacity','.3;1;.3',1.6)}</text>`),
 end:svg(`<circle cx="60" cy="45" r="30" fill="${K.green||'#18794E'}" opacity=".15"/><circle cx="60" cy="45" r="30" fill="none" stroke="${K.grn}" stroke-width="5"/><path d="M46 46 l10 10 l20 -22" stroke="${K.grn}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="50" stroke-dashoffset="50">${A('stroke-dashoffset','50;0;0',2,'keyTimes="0;.4;1"')}</path>`),
 combo:svg(`<g>${AT('translate','-14 0;0 0;0 0;-14 0',3,'keyTimes="0;.3;.7;1"')}<rect x="12" y="26" width="46" height="38" rx="8" fill="#FFE08A" stroke="${K.ink}" stroke-width="3"/><text x="35" y="52" font-size="18" font-weight="800" text-anchor="middle" fill="${K.ink}" font-family="Arial">Aa</text></g>
  <g>${AT('translate','14 0;0 0;0 0;14 0',3,'keyTimes="0;.3;.7;1"')}<rect x="62" y="26" width="46" height="38" rx="8" fill="#CFE0FF" stroke="${K.ink}" stroke-width="3"/><path d="M72 45 h26 M90 37 l8 8 l-8 8" stroke="${K.blue}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <path d="M60 12 l3 6 l6 1 l-5 4 l1 6 l-5 -3 l-5 3 l1 -6 l-5 -4 l6 -1z" fill="${K.yel}" opacity="0">${A('opacity','0;0;1;0',3,'keyTimes="0;.3;.5;.7"')}</path>`),
 spk:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><animate attributeName="opacity" values=".3;1;.3" dur="1.4s" repeatCount="indefinite"/></path><path d="M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><animate attributeName="opacity" values=".3;1;.3" dur="1.4s" begin=".3s" repeatCount="indefinite"/></path></svg>`
};
window.SCENE={dn:DN,hk:HK,vil:VIL,au:AU};
window.MG=MG;
})();
