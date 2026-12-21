(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const slides=$$('.slide');let cur=0;
const {TR,R14,R15,SUM}=window.LESSON;
const LET='ABC';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const editing=()=>document.body.classList.contains('editing');
const fmt=t=>{t=Math.max(0,t||0);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ================= navigation ================= */
const NEXT={},PREV={},ENTER={},STEP={};
const jump=$('#jump');
slides.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(s.dataset.title||'');jump.appendChild(o)});
jump.onchange=()=>show(+jump.value);
function show(i){cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k===cur));
  $('#count').textContent=(cur+1)+' / '+slides.length;jump.value=cur;SFX.stop();
  const s=slides[cur];if(ENTER[s.id])ENTER[s.id](s);
  try{history.replaceState(null,'','#s'+(cur+1))}catch(e){}
  window.dispatchEvent(new Event('deck:show'))}
window.DECK={show:i=>show(i),cur:()=>cur,indexOf:id=>slides.findIndex(s=>s.id===id)};
const stepOf=s=>+(s.dataset.step||0);
function setStep(s,n){s.dataset.step=n;STEP[s.id]&&STEP[s.id](s,n)}
function next(){const s=slides[cur];if(NEXT[s.id]&&NEXT[s.id](s))return;const m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur];if(PREV[s.id]&&PREV[s.id](s))return;const m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
const typing=e=>e.target.closest('input,textarea,select,[contenteditable="true"]');
document.addEventListener('keydown',e=>{if(typing(e))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}});

/* ================= race (replaces the scoreboard) ================= */
document.getElementById('mini')&&document.getElementById('mini').remove();
const KINDS=Object.keys(MASCOTS),GOAL=20,RK='mcqf4:race';
const LC=['#3E6FD8','#E9925A','#18794E','#8E6CC8','#D46A6A','#2B8A9E'];
let RS={teams:[['Đội 1','bunny'],['Đội 2','bear'],['Đội 3','dog'],['Đội 4','elephant']].map(([name,kind])=>({name,kind,score:0}))};
try{const v=JSON.parse(localStorage.getItem(RK));if(v&&v.teams&&v.teams.length){RS=v;const used=[];RS.teams.forEach(t=>{if(!MASCOTS[t.kind]||used.includes(t.kind))t.kind=KINDS.find(k=>!used.includes(k))||'bunny';used.push(t.kind)})}}catch(e){}
const rsave=()=>{try{localStorage.setItem(RK,JSON.stringify(RS))}catch(e){}};
const MOOD={};
/* the mood a mascot shows when nothing has just happened: depends on rank, gap and height */
function baseMood(i){const t=RS.teams[i],sc=RS.teams.map(x=>x.score),max=Math.max(...sc),min=Math.min(...sc),n=sc.length;
  if(t.score>=GOAL)return 'proud';
  if(max===0)return 'idle';
  const second=[...sc].sort((a,b)=>b-a)[1]??0;
  if(t.score===max&&sc.filter(v=>v===max).length===1)return t.score-second<=1?'nervous':'proud';
  if(t.score===max)return 'determined';
  if(n>1&&t.score===min&&max-min>=4)return max-min>=7?'cry':'sad';
  if(max-t.score<=2)return 'determined';
  if(t.score>=14)return 'tired';
  return 'idle'}
const moodOf=i=>{const m=MOOD[i];return m&&m.until>Date.now()?m.m:baseMood(i)};
function setMood(i,m,ms){MOOD[i]={m,until:Date.now()+ms};paintMoods();setTimeout(paintMoods,ms+30)}
const GOOD=['Yay!','Tuyệt vời!','Lên nào!','Nhanh chưa!','Leo tiếp thôi!','Quá đỉnh!'],SHOCK=['Ơ kìa!','Bị vượt rồi!','Đợi tớ với!','Hả?!'],BAD=['Huhu…','Ối, trượt rồi!','Tuột dốc mất…'],PASS=['Vượt nè!','Xin phép nha!','Tạm biệt!'];
const SAY={idle:['Leo thôi!','Hì hì','Tiếp nào!','Sẵn sàng!'],proud:['Tớ dẫn đầu nè!','Đỉnh núi kia rồi!','Theo kịp không?'],
  determined:['Cố lên nào!','Không bỏ cuộc!','Quyết lên đỉnh!','Sắp đuổi kịp rồi!'],nervous:['Ơ… sắp bị đuổi kịp!','Phải leo nhanh hơn!','Đừng vượt tớ nha!'],
  tired:['Hộc… hộc…','Mỏi chân quá…','Gần tới đỉnh rồi…'],sad:['Chờ tớ với…','Tụt lại rồi…','Buồn ghê…'],cry:['Huhu… xa quá…','Ai kéo tớ với…']};
const race=$('#race');
/* mountain geometry (viewBox 1000×560): score s sits at height Y(s) on every trail */
const VW=1000,VH=650,Y0=620,Y1=150,PY=95,Y=s=>Y0-(Y0-Y1)*s/GOAL;
let TR8=[];
function trail(i,n){const sx=n<2?500:110+i*780/(n-1),ex=500+(i-(n-1)/2)*30,K=8,pts=[];
  for(let k=0;k<=K;k++){const t=k/K,amp=(k%2?1:-1)*(k&&k<K?46*(1-t*.65):0);pts.push([sx+(ex-sx)*t+amp,Y0-(Y0-Y1)*t])}
  let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let k=0;k<K;k++){const p0=pts[Math.max(0,k-1)],p1=pts[k],p2=pts[k+1],p3=pts[Math.min(K,k+2)];
    const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
    d+=` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}
  return d}
function sample(path){const L=path.getTotalLength(),N=360,a=[];for(let k=0;k<=N;k++){const p=path.getPointAtLength(L*k/N);a.push([p.x,p.y,L*k/N])}return{a,L}}
/* point on trail i at score s (fractional): first sample at or above that height */
function at(i,s){const T=TR8[i];if(!T)return[0,0,0,1];const y=Y(s),a=T.a;let k=0;while(k<a.length-1&&a[k][1]>y)k++;
  const p=a[k],q=a[Math.min(a.length-1,k+1)],r=a[Math.max(0,k-1)];return[p[0],p[1],p[2],(q[0]-r[0])>=0?1:-1]}
function scenery(){const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="12" fill="#7A5230"/><path d="M0 -38 L16 -8 L-16 -8Z M0 -26 L19 4 L-19 4Z" fill="#3F8F5A"/></g>`;
  let t='';[[40,610,1],[70,630,1.2],[960,612,1.1],[930,635,.9],[210,638,.8],[800,640,.85],[355,642,.7],[640,643,.75]].forEach(([x,y,s])=>t+=tree(x,y,s));
  const lv=[5,10,15].map(s=>{const y=Y(s),hw=(y-PY)*540/(VH-PY);return `<g class="lvl"><line x1="${500-hw+8}" y1="${y}" x2="${500+hw-8}" y2="${y}"/><rect x="${500+hw-2}" y="${y-13}" width="38" height="26" rx="8"/><text x="${500+hw+17}" y="${y+6}">${s}</text></g>`}).join('');
  return `<defs><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0FA"/><stop offset="1" stop-color="#EAF6FF"/></linearGradient>
   <linearGradient id="mRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9FC98A"/><stop offset=".55" stop-color="#7DB36E"/><stop offset="1" stop-color="#5E9A57"/></linearGradient></defs>
  <rect width="${VW}" height="${VH}" fill="url(#mSky)"/>
  <circle cx="880" cy="80" r="42" fill="#FFE27A" class="sun"/><circle cx="880" cy="80" r="56" fill="#FFE27A" opacity=".25" class="sun"/>
  <g class="cloud c1"><ellipse cx="160" cy="90" rx="58" ry="20" fill="#fff"/><ellipse cx="190" cy="76" rx="34" ry="20" fill="#fff"/></g>
  <g class="cloud c2"><ellipse cx="760" cy="170" rx="50" ry="16" fill="#fff" opacity=".9"/><ellipse cx="785" cy="158" rx="28" ry="16" fill="#fff" opacity=".9"/></g>
  <path d="M-20 ${VH} L170 250 L300 ${VH}Z" fill="#B7CFE3"/><path d="M700 ${VH} L860 230 L1030 ${VH}Z" fill="#B7CFE3"/><path d="M165 258 L170 250 L182 270 L172 266Z" fill="#fff"/>
  <path d="M-40 ${VH} L500 ${PY} L1040 ${VH}Z" fill="url(#mRock)"/>
  <path transform="translate(0 ${PY-40})" d="M500 40 L424 113 L452 104 L470 122 L500 100 L528 122 L548 104 L576 113Z" fill="#fff"/>
  <path d="M500 ${PY} L1040 ${VH} L640 ${VH} Q590 420 520 280Z" fill="#000" opacity=".06"/>
  ${lv}${t}
  <g class="flag" transform="translate(500 ${PY+4})"><line x1="0" y1="0" x2="0" y2="-62" stroke="#5B4636" stroke-width="4"/><path class="fl" d="M2 -62 L46 -50 L2 -38Z" fill="#E2465A"/><rect x="50" y="-62" width="96" height="28" rx="8" fill="#fff" opacity=".92"/><text x="98" y="-42" text-anchor="middle">20 · ĐỈNH</text></g>`}
function buildRace(){const n=RS.teams.length;
  race.innerHTML=`<div class="m-teams">${RS.teams.map((t,i)=>`<div class="m-card" data-i="${i}" style="--lc:${LC[i%6]}">
    <span class="m-face" data-pick="${i}" title="Đổi linh vật"></span>
    <div class="m-info"><input class="r-nm" maxlength="22" value="${esc(t.name)}" data-i="${i}" aria-label="Tên đội ${i+1}">
     <div class="r-row"><span class="r-sc">${t.score}<small>/${GOAL}</small></span><button data-rs="-1" data-i="${i}" aria-label="Trừ 1">−1</button><button class="up" data-rs="1" data-i="${i}" aria-label="Cộng 1">+1</button><button class="up" data-rs="2" data-i="${i}" aria-label="Cộng 2">+2</button></div></div></div>`).join('')}</div>
   <div class="m-stage"><svg class="m-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none">${scenery()}
     ${RS.teams.map((t,i)=>`<path class="m-tr" d="${trail(i,n)}" style="--lc:${LC[i%6]}"/><path class="m-done" data-i="${i}" d="${trail(i,n)}" style="--lc:${LC[i%6]}"/>`).join('')}</svg>
    <div class="m-layer">${RS.teams.map((t,i)=>`<div class="r-run" data-i="${i}" data-pick="${i}" style="--lc:${LC[i%6]}" title="Bấm để đổi linh vật"><div class="r-bub"></div><span class="mw"></span><span class="r-tag">${esc(t.name)}</span></div>`).join('')}</div></div>`;
  TR8=$$('.m-done',race).map(p=>sample(p));
  RS.teams.forEach((t,i)=>{DISP[i]=t.score;place(i)});paintRace()}
const DISP=[];
function place(i){const r=$(`.r-run[data-i="${i}"]`,race),p=$(`.m-done[data-i="${i}"]`,race);if(!r||!TR8[i])return;
  const [x,y,len,dir]=at(i,DISP[i]);r.style.left=(x/VW*100)+'%';r.style.top=(y/VH*100)+'%';r.style.zIndex=10+Math.round(DISP[i]);
  if(r._dir!==dir){r._dir=dir;r.classList.toggle('flip',dir<0)}
  p.style.strokeDasharray=`${len} ${TR8[i].L+10}`}
function glide(i,from,to,ms){const t0=performance.now();cancelAnimationFrame(glide['f'+i]);
  const f=now=>{const k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;DISP[i]=from+(to-from)*e;place(i);if(k<1)glide['f'+i]=requestAnimationFrame(f)};
  glide['f'+i]=requestAnimationFrame(f)}
function paintRace(){RS.teams.forEach((t,i)=>{const c=$(`.m-card[data-i="${i}"] .r-sc`,race);if(c)c.innerHTML=`${t.score}<small>/${GOAL}</small>`;
  const rank=[...RS.teams].filter(o=>o.score>t.score).length+1,card=$(`.m-card[data-i="${i}"]`,race);if(card)card.dataset.rank=t.score?rank:''});
  paintMoods()}
function paintMoods(){RS.teams.forEach((t,i)=>{const m=moodOf(i),key=t.kind+m;
  [$(`.r-run[data-i="${i}"] .mw`,race),$(`.m-card[data-i="${i}"] .m-face`,race)].forEach(w=>{if(w&&w.dataset.k!==key){w.innerHTML=MASCOT(t.kind,m);w.dataset.k=key}})});
  paintMini();paintChips()}
function bubble(i,txt,cls){const b=$(`.r-run[data-i="${i}"] .r-bub`,race);if(!b)return;b.textContent=txt;b.className='r-bub on '+cls;clearTimeout(b._t);b._t=setTimeout(()=>b.className='r-bub',2400)}
function floatTxt(i,txt,neg){const r=$(`.r-run[data-i="${i}"]`,race);if(!r)return;const d=document.createElement('span');d.className='r-plus'+(neg?' neg':'');d.textContent=txt;r.appendChild(d);setTimeout(()=>d.remove(),1300)}
function dust(i,n,dur){const r=$(`.r-run[data-i="${i}"]`,race);if(!r)return;for(let k=0;k<n;k++)setTimeout(()=>{const p=document.createElement('span');p.className='r-dust';p.style.left=r.style.left;p.style.top=r.style.top;r.parentElement.appendChild(p);setTimeout(()=>p.remove(),650)},k*dur/n)}
function win(i){const box=document.createElement('div');box.className='r-win';box.innerHTML=`<div>${esc(RS.teams[i].name)} lên tới đỉnh!</div>`;race.appendChild(box);
  const cols=['#F7C531','#E2465A','#3E6FD8','#18794E','#8E6CC8','#E9925A'];
  for(let k=0;k<46;k++){const c=document.createElement('span');c.className='r-conf';c.style.left=Math.random()*100+'%';c.style.background=cols[k%6];c.style.animationDelay=(Math.random()*.8)+'s';race.appendChild(c);setTimeout(()=>c.remove(),3400)}
  race.classList.add('won');SFX.chime();setTimeout(SFX.cheer,300);setTimeout(SFX.cheer,700);setTimeout(()=>{box.remove();race.classList.remove('won')},3800)}
function onRace(){return slides[cur]&&slides[cur].id==='sScore'}
function add(i,d){const t=RS.teams[i];if(!t)return;const old=t.score,nw=Math.max(0,Math.min(GOAL,old+d));
  if(nw===old){if(d>0){setMood(i,'proud',2000);bubble(i,'Đã lên đỉnh!','good');SFX.ding()}return}
  const before=RS.teams.map(x=>x.score);t.score=nw;rsave();
  const steps=Math.abs(nw-old),dur=Math.min(2.8,.4*steps+.35);
  const run=$(`.r-run[data-i="${i}"]`,race);
  if(run){run.classList.add('running');run.classList.toggle('back',d<0)}
  MOOD[i]={m:d>0?'determined':'shock',until:Date.now()+dur*1000};
  glide(i,DISP[i]??old,nw,dur*1000);paintRace();dust(i,steps*2,dur*1000);
  for(let k=0;k<steps*2;k++)setTimeout(()=>SFX.tick(),k*dur*1000/(steps*2));
  toast(i,d);
  /* rivals react while the climber moves */
  if(d>0)RS.teams.forEach((o,j)=>{if(j!==i&&before[j]>=old&&o.score<nw){setTimeout(()=>{setMood(j,'shock',3000);bubble(j,pick(SHOCK),'shock');SFX.buzz()},dur*700)}});
  setTimeout(()=>{if(run){run.classList.remove('running','back')}
    if(d>0){const passed=RS.teams.some((o,j)=>j!==i&&before[j]>=old&&o.score<nw);
      setMood(i,'happy',2600);bubble(i,pick(passed?PASS:GOOD),'good');floatTxt(i,'+'+(nw-old));SFX.cheer();
      if(nw>=GOAL)win(i)}
    else{setMood(i,'cry',2600);bubble(i,pick(BAD),'bad');floatTxt(i,'−'+(old-nw),true);SFX.minus()}
    paintRace()},dur*1000);
  paintMini(i)}
/* mascots keep talking while the race is on screen */
let lastAmb=0;
setInterval(()=>{if(!onRace()||document.hidden||Date.now()-lastAmb<5200)return;const n=RS.teams.length;if(!n)return;
  const busy=Object.values(MOOD).some(m=>m.until>Date.now());if(busy)return;
  const i=Math.floor(Math.random()*n),m=moodOf(i);bubble(i,pick(SAY[m]||SAY.idle),m==='cry'||m==='sad'?'bad':m==='nervous'?'shock':'good');lastAmb=Date.now()},1800);
window.RACE={add,teams:()=>RS.teams};
/* toast when points arrive while the race is not on screen */
const toastBox=document.createElement('div');toastBox.id='rtoast';document.body.appendChild(toastBox);
function toast(i,d){if(onRace())return;const t=RS.teams[i];const el=document.createElement('div');el.className='tt';
  el.innerHTML=MASCOT(t.kind,d>0?'happy':'cry')+`<span>${esc(t.name)} ${d>0?'+'+d:'−'+(-d)} · ${t.score}/${GOAL}</span>`;
  toastBox.appendChild(el);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),320)},2300)}
/* mini panel */
const mini=document.createElement('div');mini.id='rmini';mini.hidden=true;document.body.appendChild(mini);
function paintMini(bump){if(mini.hidden)return;mini.innerHTML=RS.teams.map((t,i)=>`<div class="mr">${MASCOT(t.kind,moodOf(i))}<div><div>${esc(t.name)}</div><div class="mb"><i style="width:${t.score/GOAL*100}%;background:${LC[i%6]}"></i></div></div><b>${t.score}</b><button data-rs="-1" data-i="${i}" aria-label="Trừ 1">−</button><button class="up" data-rs="1" data-i="${i}" aria-label="Cộng 1">+</button></div>`).join('')}
/* team chips on activity slides */
function paintChips(){$$('.tchips').forEach(box=>{const pts=+(box.dataset.pts||1),mode=box.dataset.mode||'add';
  const sel=box.dataset.sel!=null?+box.dataset.sel:-1;
  const html=`<span class="lbl2">${box.dataset.label||''}</span>`+RS.teams.map((t,i)=>`<span class="tchip${sel===i?' on':''}" data-ti="${i}" style="--lc:${LC[i%6]}">${MASCOT(t.kind,moodOf(i))}${esc(t.name)}${mode==='add'?' +'+pts:''}</span>`).join('');
  if(box._h!==html){box.innerHTML=html;box._h=html}})}
/* picker */
const rPick=$('#rPick');let pickFor=-1;
rPick.innerHTML=KINDS.map(k=>`<button data-k="${k}">${MASCOT(k,'happy')}<span>${MASCOTS[k].vn}</span></button>`).join('');
document.addEventListener('click',e=>{
  if(e.target.closest('#rPick')){const b=e.target.closest('[data-k]');if(b&&pickFor>=0){RS.teams[pickFor].kind=b.dataset.k;rsave();$$('.mw,.m-face',race).forEach(w=>w.dataset.k='');paintMoods();setMood(pickFor,'happy',1500);SFX.pop(3)}rPick.hidden=true;return}
  const run=e.target.closest('[data-pick]');
  if(run&&!editing()){pickFor=+run.dataset.pick;const sr=$('#sScore').getBoundingClientRect(),rr=run.getBoundingClientRect();
    rPick.style.left=Math.min(sr.width-rPick.offsetWidth-20,Math.max(10,rr.left-sr.left))+'px';rPick.hidden=false;
    rPick.style.top=Math.max(10,Math.min(sr.height-rPick.offsetHeight-10,rr.top-sr.top-rPick.offsetHeight-6))+'px';
    $$('button',rPick).forEach(b=>b.classList.toggle('on',b.dataset.k===RS.teams[pickFor].kind));SFX.pop(2);return}
  if(!rPick.hidden)rPick.hidden=true;
  const b=e.target.closest('[data-rs]');if(b){add(+b.dataset.i,+b.dataset.rs);return}
  const c=e.target.closest('.tchip');if(c&&!editing()){const box=c.closest('.tchips'),i=+c.dataset.ti;
    if(box.dataset.mode==='sel'){box.dataset.sel=i;box._h='';paintChips();SFX.pop(2);box.dispatchEvent(new CustomEvent('team',{detail:i,bubbles:true}));return}
    add(i,+(box.dataset.pts||1));c.classList.add('flash');setTimeout(()=>c.classList.remove('flash'),500);return}
  const a=e.target.closest('[data-ra]');if(!a)return;const act=a.dataset.ra;
  if(act==='add'&&RS.teams.length<6){const used=RS.teams.map(t=>t.kind);RS.teams.push({name:'Đội '+(RS.teams.length+1),kind:KINDS.find(k=>!used.includes(k))||'bunny',score:0});SFX.pop(2)}
  else if(act==='del'&&RS.teams.length>2){RS.teams.pop();SFX.minus()}
  else if(act==='reset'){if(a.dataset.sure){RS.teams.forEach(t=>t.score=0);delete a.dataset.sure;a.textContent='Về chân núi';SFX.whoosh(false)}else{a.dataset.sure='1';a.textContent='Bấm lần nữa để về 0';return}}
  rsave();buildRace()});
document.addEventListener('input',e=>{const n=e.target.closest('.r-nm');if(!n)return;const i=+n.dataset.i;RS.teams[i].name=n.value.trim().slice(0,22)||('Đội '+(i+1));rsave();paintMini();paintChips()});
document.addEventListener('keydown',e=>{if(e.target.closest('.r-nm')&&e.key==='Enter'){e.preventDefault();e.target.blur()}},true);
/* bar buttons and B key: handled here instead of the generic scoreboard */
let ret=null;
function goRace(){const idx=window.DECK.indexOf('sScore');if(cur===idx){if(ret!=null)show(ret);ret=null;paintBack();return}ret=cur;show(idx);SFX.whoosh();paintBack()}
function paintBack(){const b=$('#scBack');if(ret!=null&&cur===window.DECK.indexOf('sScore')){b.hidden=false;b.textContent='↩ Quay lại slide '+(ret+1)}else b.hidden=true}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-act="sc-goto"]')){e.stopImmediatePropagation();goRace();return}
  if(e.target.closest('[data-act="sc-mini"]')){e.stopImmediatePropagation();mini.hidden=!mini.hidden;e.target.closest('button').classList.toggle('on',!mini.hidden);paintMini();return}
  if(e.target.closest('#scBack')){e.stopImmediatePropagation();if(ret!=null){show(ret);SFX.whoosh(false)}ret=null;paintBack()}},true);
document.addEventListener('keydown',e=>{if(typing(e))return;if((e.key==='b'||e.key==='B')&&!e.ctrlKey&&!e.metaKey){e.stopImmediatePropagation();e.preventDefault();goRace()}},true);
window.addEventListener('deck:show',()=>{if(cur!==window.DECK.indexOf('sScore'))ret=null;paintBack();rPick.hidden=true});
$('#bar [data-act="sc-goto"]').textContent='Leo núi (B)';
buildRace();
$('#parade').innerHTML=KINDS.map(k=>`<span>${MASCOT(k,'happy')}</span>`).join('');

/* ================= audio ================= */
const au=$('#exAudio');let PL=null,RATE=1;const RATES=[1,.9,.8];
const DUR={'relay15.mp3':80.96,'track12.mp3':235.65,'track13.mp3':141.87,'track14.mp3':200.54,'track15.mp3':219.51,'relay14.mp3':113.3};
function play(file,a,b,ctx){if(au.dataset.f!==file){au.src=file;au.dataset.f=file}
  const go=()=>{au.currentTime=a;au.playbackRate=RATE;au.play().catch(()=>{})};
  if(au.readyState<1){au.addEventListener('loadedmetadata',go,{once:true});au.load()}else go();
  PL={file,a,b,ctx};paintAudio()}
function stopAudio(){au.pause();PL=null;paintAudio()}
au.addEventListener('timeupdate',()=>{if(!PL)return;const t=au.currentTime;if(t>=PL.b){au.pause();au.currentTime=PL.b}PL.ctx&&PL.ctx.onTime&&PL.ctx.onTime(t);paintAudio()});
au.addEventListener('play',paintAudio);au.addEventListener('pause',paintAudio);
function paintAudio(){$$('.au').forEach(box=>{const s=box.closest('.slide'),mine=PL&&PL.ctx&&PL.ctx.slide===s;
  const f=box.dataset.f,d=DUR[f]||1,t=mine&&au.dataset.f===f?au.currentTime:0;
  $('.tm',box).textContent=fmt(t)+' / '+fmt(d);$('.pb i',box).style.width=(t/d*100)+'%';
  const z=$('.clipz',box);if(mine){z.style.left=(PL.a/d*100)+'%';z.style.width=((PL.b-PL.a)/d*100)+'%'}else z.style.width='0'});
  $$('[data-q="play"],[data-y="play"]').forEach(b=>{const on=PL&&PL.ctx&&PL.ctx.slide===b.closest('.slide')&&!au.paused;b.textContent=on?'❚❚ Dừng':'▶ Phát (Space)';b.classList.toggle('on',!!on)})}
const auRow=f=>`<div class="au" data-f="${f}"><span class="tm">0:00</span><div class="pb"><span class="clipz"></span><i></i></div></div>`;
document.addEventListener('click',e=>{const pb=e.target.closest('.au .pb');if(!pb||editing())return;const box=pb.closest('.au'),f=box.dataset.f,r=pb.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*(DUR[f]||1);
  const s=box.closest('.slide');const ctx=CTX[s.id];play(f,x,DUR[f],ctx&&ctx.wide?ctx.wide():{slide:s})});
const CTX={};
function cycleRate(btn){RATE=RATES[(RATES.indexOf(RATE)+1)%RATES.length];au.playbackRate=RATE;$$('[data-q="rate"],[data-y="rate"]').forEach(b=>b.textContent=String(RATE).replace('.',',')+'×');SFX.pop(2)}

/* ================= multiple-choice slides ================= */
const stemHtml=s=>s.replace(/\[([^\]]+)\]/g,'<span class="qkw">$1</span>');
const SPN={R:'R',T:'T',F:'F',J:'J',L:'L',G:'G'};
$$('.slide.mcq').forEach(s=>{const D=TR[s.dataset.track],n=D.qs.length;
  const st={q:0,step:D.qs.map(()=>0),cc:false,gv:false};s._st=st;
  $('.qtools',s).innerHTML=`<div class="qtabs">${D.qs.map((q,i)=>`<button class="qtab" data-qi="${i}">${i+1}</button>`).join('')}</div>
   <button class="b" data-q="cc">CC lời thoại</button><button class="b" data-q="mark">Đánh dấu</button><button class="b" data-q="gv">Ghi chú GV (N)</button>`;
  $('.qmain',s).innerHTML=D.qs.map((q,qi)=>{const ord={};q.ment.forEach((m,k)=>ord[m[0]]=[k+1,m]);
    return `<div class="qq" data-qi="${qi}"><div class="qstem"><span class="qn">${qi+1}</span><span class="st">${stemHtml(q.stem)}</span></div><div class="qops">`+
    q.opts.map((o,oi)=>{const m=ord[oi],none=q.none&&q.none[oi];const ok=oi===q.ans;
      return `<div class="qop${ok?' ok':''}" data-o="${oi}"><span class="L">${LET[oi]}</span><div><div class="tx">${o}</div><div class="qt"${m?` data-t="${m[1][1]}"`:''}>${m?`<span class="qq2">${m[1][2]}</span>`:''}<span class="rs ${ok?'okr':'bad'}">${m?(ok?'✓ ':'✗ ')+m[1][3]:'✗ '+(none||'Không được nhắc tới.')}</span></div></div><span class="ord${m?'':' none'}">${m?m[0]:'—'}</span></div>`}).join('')+`</div></div>`}).join('');
  $('.gvn',s).innerHTML=D.qs.map((q,qi)=>`<div class="gq" data-qi="${qi}">${q.gv}</div>`).join('');
  $('.subs2',s).innerHTML=D.qs.map((q,qi)=>`<div class="sq" data-qi="${qi}">`+q.lines.map(([t,sp,h])=>`<div class="sl2" data-t="${t}"><span class="sp ${sp}">${SPN[sp]||sp}</span><span>${h}</span></div>`).join('')+`</div>`).join('');
  $('.qfoot',s).innerHTML=`<div class="pc"><button class="b pri" data-q="play">▶ Phát (Space)</button><button class="b" data-q="back">−5s</button><button class="b sm" data-q="rate">1×</button><button class="b" data-q="full">Cả bài</button></div>`+auRow(D.file)+`<div class="tchips" data-pts="1" data-label="Đúng:"></div>`;
  CTX[s.id]={slide:s,wide:()=>({slide:s,onTime:t=>subNow(s,t)})};
  paintQ(s)});
function qcur(s){return $(`.qq[data-qi="${s._st.q}"]`,s)}
function paintQ(s,sound){const D=TR[s.dataset.track],st=s._st,q=D.qs[st.q],n=st.step[st.q],m=q.ment.length,max=m+2;
  $$('.qq',s).forEach(x=>x.classList.toggle('on',+x.dataset.qi===st.q));
  $$('.gq',s).forEach(x=>x.hidden=+x.dataset.qi!==st.q);$$('.sq',s).forEach(x=>x.hidden=+x.dataset.qi!==st.q);
  $$('.qtab',s).forEach((b,i)=>{b.classList.toggle('on',i===st.q);b.classList.toggle('done',st.step[i]>=D.qs[i].ment.length+2)});
  const box=qcur(s);box.classList.toggle('kwon',n>=1);box.classList.toggle('ans',n>=max);
  const shown=new Set(q.ment.slice(0,Math.max(0,n-1)).map(x=>x[0]));
  $$('.qop',box).forEach(o=>o.classList.toggle('ment',shown.has(+o.dataset.o)));
  $('.gvn',s).hidden=!st.gv;$('.subs2',s).hidden=!st.cc;$('.qbody',s).classList.toggle('side',st.cc||st.gv);
  $('[data-q="cc"]',s).classList.toggle('on',st.cc);$('[data-q="gv"]',s).classList.toggle('on',st.gv);
  if(sound){if(n>=max)SFX.chime();else if(n===1)SFX.whoosh();else if(n>1)SFX.pop(n+1)}}
function qStep(s,d){const D=TR[s.dataset.track],st=s._st,max=D.qs[st.q].ment.length+2,n=st.step[st.q];
  if(d>0){if(n<max){st.step[st.q]=n+1;paintQ(s,true);return true}if(st.q<D.qs.length-1){goQ(s,st.q+1);return true}return false}
  if(n>0){st.step[st.q]=n-1;paintQ(s,true);return true}if(st.q>0){goQ(s,st.q-1);return true}return false}
function goQ(s,i){if(PL&&PL.ctx&&PL.ctx.slide===s)stopAudio();s._st.q=i;paintQ(s);SFX.whoosh()}
function playQ(s,from){const D=TR[s.dataset.track],q=D.qs[s._st.q];
  if(PL&&PL.ctx&&PL.ctx.slide===s&&PL.ctx.qi===s._st.q&&from==null){if(au.paused&&au.currentTime<PL.b-.2)au.play();else if(!au.paused)au.pause();else play(D.file,q.clip[0],q.clip[1],PL.ctx);paintAudio();return}
  play(D.file,from!=null?from:q.clip[0],q.clip[1],{slide:s,qi:s._st.q,onTime:t=>subNow(s,t)})}
function subNow(s,t){const box=$(`.sq:not([hidden])`,s);if(!box)return;let last=null;$$('.sl2',box).forEach(l=>{l.classList.remove('now');if(+l.dataset.t<=t+.2)last=l});
  if(last){last.classList.add('now');if(!s._st.cc)return;const p=box.parentElement;const top=last.offsetTop-p.offsetTop;if(top<p.scrollTop||top>p.scrollTop+p.clientHeight-40)p.scrollTop=top-20}}
$$('.slide.mcq').forEach(s=>{NEXT[s.id]=x=>qStep(x,1);PREV[s.id]=x=>qStep(x,-1)});
document.addEventListener('click',e=>{const s=e.target.closest('.slide.mcq');if(!s||editing())return;const st=s._st,D=TR[s.dataset.track];
  const tab=e.target.closest('.qtab');if(tab){goQ(s,+tab.dataset.qi);return}
  const b=e.target.closest('[data-q]');
  if(b){const a=b.dataset.q;
    if(a==='play')playQ(s);
    else if(a==='back'){if(PL&&PL.ctx&&PL.ctx.slide===s){au.currentTime=Math.max(PL.a,au.currentTime-5);if(au.paused)au.play()}}
    else if(a==='rate')cycleRate();
    else if(a==='full'){play(D.file,0,DUR[D.file],{slide:s,qi:-1,onTime:t=>subNow(s,t)});SFX.whoosh()}
    else if(a==='cc'){st.cc=!st.cc;paintQ(s);SFX.pop(2)}
    else if(a==='mark'){s.classList.toggle('marks');b.classList.toggle('on');SFX.pop(3)}
    else if(a==='gv'){st.gv=!st.gv;paintQ(s);SFX.pop(2)}
    return}
  const qt=e.target.closest('.qt[data-t]');if(qt){playQ(s,+qt.dataset.t);return}
  const ln=e.target.closest('.sl2');if(ln){playQ(s,+ln.dataset.t);return}
  const op=e.target.closest('.qop');if(op){op.classList.toggle('pick');SFX.pop(2)}});

/* ================= Track 14 relay ================= */
function relay(s,D){const n=D.qs.length,id=s.id;
  const Y={q:0,team:-1,st:D.qs.map(()=>({turn:0,out:[],fail:0,won:false,showScr:[false,false,false],paid:false}))};s._y=Y;
  $('.ytools',s).innerHTML=`<div class="qtabs">${D.qs.map((q,i)=>`<button class="qtab" data-yi="${i}">${i+1}</button>`).join('')}</div>
    <button class="b" data-y="redo">↺ Làm lại câu</button><button class="b" data-y="gv">Ghi chú GV (N)</button>`;
  const scr=lines=>lines.map(([sp,h])=>`<div><span class="sp ${sp}">${D.names[sp]||sp}</span>${h}</div>`).join('');
  $('.ymain',s).innerHTML=D.qs.map((q,qi)=>`<div class="yq" data-qi="${qi}"><div class="qstem"><span class="qn">${qi+1}</span><span class="st">${q.stem}</span></div><div class="qops">`+
    q.opts.map((o,oi)=>{const t=q.t.find(x=>x.out===oi);return `<div class="yop" data-o="${oi}"><span class="L">${LET[oi]}</span><div class="tx">${o}</div><div class="why2">${t?'✗ '+t.why:''}</div></div>`}).join('')+`</div><div class="ymsg"></div></div>`).join('');
  $('.yside',s).innerHTML=D.qs.map((q,qi)=>`<div class="yq" data-qi="${qi}"><div class="yturns">
     ${q.t.map((t,ti)=>`<div class="yturn" data-ti="${ti}"><span class="no">Lượt ${ti+1} · Bạn số ${ti+1} lên nghe</span><div class="acts"><button class="b pri" data-y="turn" data-ti="${ti}">🎧 Nghe lượt ${ti+1}</button><button class="b sm" data-y="scr" data-ti="${ti}">Lời thoại</button></div><div class="scr">${scr(t.scr)}</div></div>`).join('')}
     <div class="yturn" data-ti="2"><span class="no">Lượt 3 · Chốt đáp án &amp; giải thích</span><div class="acts"><button class="b pri" data-y="turn" data-ti="2">🎧 Bản gốc</button><button class="b sm" data-y="scr" data-ti="2">Lời gốc</button><button class="b" data-y="pay">Giải thích đúng +1</button></div><div class="scr">${scr(q.scr)}<div class="ex2" style="margin-top:.4cqi;font-weight:700;color:var(--blue)">${q.ex}</div></div></div>
    </div><div class="gvn" hidden>${q.gv}<p><b>Luật:</b> mỗi lượt loại đúng phương án mà đoạn nghe phủ định ngay lần đầu = +1. Lượt 3: chọn đáp án còn lại và giải thích đúng = +1.</p></div></div>`).join('');
  $('.qfoot',s).innerHTML=`<div class="pc"><button class="b pri" data-y="play">▶ Phát (Space)</button><button class="b sm" data-y="rate">1×</button></div>`+auRow(D.file)+`<div class="tchips" data-mode="sel" data-label="Đội đang chơi:"></div>`;
  CTX[s.id]={slide:s};
  let gv=false;
  function P(){const st=Y.st[Y.q],q=D.qs[Y.q];
    $$('.yq',s).forEach(x=>x.classList.toggle('on',+x.dataset.qi===Y.q));
    $$('.qtab',s).forEach((b,i)=>{b.classList.toggle('on',i===Y.q);b.classList.toggle('done',Y.st[i].won)});
    const side=$(`.yside .yq[data-qi="${Y.q}"]`,s),main=$(`.ymain .yq[data-qi="${Y.q}"]`,s);
    $$('.yturn',side).forEach(t=>{const ti=+t.dataset.ti;t.classList.toggle('cur',ti===st.turn&&!st.won);t.classList.toggle('done',ti<st.turn||(ti===2&&st.won));$('.scr',t).classList.toggle('on',st.showScr[ti])});
    $$('.yop',main).forEach(o=>{const oi=+o.dataset.o;o.classList.toggle('out',st.out.includes(oi));o.classList.toggle('win',st.won&&oi===q.ans)});
    $$('.gvn',s).forEach(g=>g.hidden=!gv);$('[data-y="gv"]',s).classList.toggle('on',gv)}
  function msg(t,c){const m=$(`.ymain .yq[data-qi="${Y.q}"] .ymsg`,s);m.textContent=t;m.className='ymsg '+(c||'')}
  function playTurn(ti){const q=D.qs[Y.q];if(ti<2){const c=q.t[ti].c;play(D.file,c[0],c[1],{slide:s})}else{play(D.orig,q.o[0],q.o[1],{slide:s})}
    $('.au',s).dataset.f=ti<2?D.file:D.orig}
  function pay(pts){if(Y.team<0){msg('Chọn “Đội đang chơi” ở dưới để cộng điểm.','bad');return false}add(Y.team,pts);return true}
  s.addEventListener('team',e=>{Y.team=e.detail});
  NEXT[id]=()=>{if(Y.q<n-1){Y.q++;stopAudio();P();SFX.whoosh();return true}return false};
  PREV[id]=()=>{if(Y.q>0){Y.q--;stopAudio();P();SFX.whoosh();return true}return false};
  CTX[id].space=()=>{const st=Y.st[Y.q];if(PL&&PL.ctx&&PL.ctx.slide===s){if(au.paused&&au.currentTime<PL.b-.2)au.play();else if(!au.paused)au.pause();else playTurn(Math.min(st.turn,2))}else playTurn(Math.min(st.turn,2))};
  CTX[id].gv=()=>{gv=!gv;P();SFX.pop(2)};
  s.addEventListener('click',e=>{if(editing())return;const st=Y.st[Y.q],q=D.qs[Y.q];
    const tab=e.target.closest('.qtab');if(tab){Y.q=+tab.dataset.yi;stopAudio();P();SFX.whoosh();return}
    const b=e.target.closest('[data-y]');
    if(b){const a=b.dataset.y,ti=+b.dataset.ti;
      if(a==='play')CTX[id].space();
      else if(a==='rate')cycleRate();
      else if(a==='gv')CTX[id].gv();
      else if(a==='turn'){playTurn(ti)}
      else if(a==='scr'){st.showScr[ti]=!st.showScr[ti];P();SFX.pop(2)}
      else if(a==='pay'){if(!st.won){st.won=true;st.turn=3;st.showScr=[false,false,true];SFX.chime()}if(!st.paid&&pay(1)){st.paid=true;msg('Giải thích chuẩn! +1','good')}P()}
      else if(a==='redo'){Y.st[Y.q]={turn:0,out:[],fail:0,won:false,showScr:[false,false,false],paid:false};msg('');stopAudio();P();SFX.whoosh(false)}
      return}
    const op=e.target.closest('.yop');if(!op||st.won)return;const oi=+op.dataset.o,L=LET[oi];
    if(st.out.includes(oi))return;
    if(st.turn>=2){ /* only the answer is left */
      if(oi===q.ans){st.won=true;st.showScr=[false,false,true];msg('Đáp án '+L+'. Bấm “Giải thích đúng +1” nếu đội giải thích được vì sao.','good');SFX.chime()}P();return}
    const want=q.t[st.turn].out;
    if(oi===q.ans){op.classList.remove('wrong');op.getBoundingClientRect();op.classList.add('wrong');SFX.buzz();st.fail++;msg('Không loại được '+L+': đoạn vừa nghe không phủ định phương án này. Nghe lại!','bad');return}
    if(oi!==want){op.classList.remove('wrong');op.getBoundingClientRect();op.classList.add('wrong');SFX.buzz();st.fail++;msg('Lượt này chưa nói gì để loại '+L+'. Nghe lại nhé!','bad');return}
    st.out.push(oi);st.showScr[st.turn]=true;SFX.thud();setTimeout(SFX.ding,180);
    let t='Chuẩn! Loại '+L+'.';if(st.fail===0){if(pay(1))t+=' +1'}else t+=' (đã sai '+st.fail+' lần, không cộng điểm)';
    st.fail=0;st.turn++;msg(t+(st.turn===2?' Còn 1 phương án: Bạn số 3 chốt và giải thích!':''),'good');P()});
  P()}
relay($('#sT14'),R14);relay($('#sR15'),R15);

/* ================= summary ================= */
$('#sumg').innerHTML=SUM.map(([h,sub,items],ci)=>`<div class="scol k${ci+1}"><div class="sh">${h}<small>${sub}</small></div>${items.map(([b,sp])=>`<div class="sit"><b>${b}</b><span>${sp}</span></div>`).join('')}</div>`).join('');
STEP.sSum=(s,n)=>{
  /* reveal column by column: ĐÁP ÁN rows, then BẪY, then LOẠI TRỪ */
  const byCol=[];for(let c=0;c<3;c++)$$('.scol',s)[c].querySelectorAll('.sit').forEach(x=>byCol.push(x));
  byCol.forEach((x,i)=>x.classList.toggle('in',i<n));if(n)SFX.pop((n-1)%4+1)};
document.addEventListener('click',e=>{const b=e.target.closest('#sSum [data-act]');if(!b||editing())return;const s=$('#sSum');
  if(b.dataset.act==='sum-all'){setStep(s,12);SFX.chime()}else if(b.dataset.act==='gv'){$('#sumGv').hidden=!$('#sumGv').hidden;b.classList.toggle('on');SFX.pop(2)}});

/* ================= keys: Space, N, C ================= */
document.addEventListener('keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const s=slides[cur];
  if(e.key===' '){if(e.target.closest('button'))e.target.blur();
    if(s.classList.contains('mcq')){playQ(s);e.preventDefault()}else if(CTX[s.id]&&CTX[s.id].space){CTX[s.id].space();e.preventDefault()}}
  else if(e.key==='n'||e.key==='N'){if(s.classList.contains('mcq')){s._st.gv=!s._st.gv;paintQ(s);SFX.pop(2)}else if(CTX[s.id]&&CTX[s.id].gv)CTX[s.id].gv();else if(s.id==='sSum')$('#sSum [data-act="gv"]').click()}
  else if(e.key==='c'||e.key==='C'){if(s.classList.contains('mcq')){s._st.cc=!s._st.cc;paintQ(s);SFX.pop(2)}}
  else if(e.key==='Escape'){stopAudio()}});
window.addEventListener('deck:show',()=>{if(PL&&PL.ctx&&PL.ctx.slide!==slides[cur])stopAudio()});

/* ================= teacher highlighter (H) ================= */
const bar=$('#bar');
const hlBtn=document.createElement('button');hlBtn.id='hlBtn';hlBtn.textContent='🖍 Bút dạ (H)';hlBtn.title='Bôi đen chữ trên slide để tô màu; bấm vào chỗ đã tô để xoá';
const hlc=document.createElement('span');hlc.className='hlc';hlc.hidden=true;
const HCS=['#FFE066','#B8F2C8','#FFC2D4','#BFD7FF'];let HC=HCS[0];
hlc.innerHTML=HCS.map((c,i)=>`<i style="background:${c}" data-hc="${c}" class="${i?'':'on'}" title="Màu"></i>`).join('')+'<button data-hc="clear" title="Xoá tô màu trên slide này">Xoá</button>';
bar.insertBefore(hlBtn,$('#help'));bar.insertBefore(hlc,$('#help'));
function hlToggle(){const on=document.body.classList.toggle('hlmode');hlc.hidden=!on;SFX.pop(on?3:1)}
hlBtn.onclick=hlToggle;
hlc.addEventListener('click',e=>{const c=e.target.closest('[data-hc]');if(!c)return;
  if(c.dataset.hc==='clear'){$$('mark.hlt',slides[cur]).forEach(unwrap);SFX.whoosh(false);return}
  HC=c.dataset.hc;$$('i',hlc).forEach(x=>x.classList.toggle('on',x===c))});
function unwrap(m){const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize()}
document.addEventListener('mouseup',e=>{if(!document.body.classList.contains('hlmode'))return;const sel=window.getSelection();if(!sel||sel.isCollapsed)return;
  const r=sel.getRangeAt(0);const sl=r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer.closest('.slide'):r.commonAncestorContainer.parentElement.closest('.slide');if(!sl)return;
  try{const m=document.createElement('mark');m.className='hlt';m.style.setProperty('--hc',HC);m.appendChild(r.extractContents());r.insertNode(m);sel.removeAllRanges();SFX.pop(4)}catch(err){}});
document.addEventListener('click',e=>{if(!document.body.classList.contains('hlmode'))return;if(!e.target.closest('.slide')||e.target.closest('button,.qtab,.tchip,.au'))return;
  const m=e.target.closest('mark.hlt');if(m&&window.getSelection().isCollapsed){unwrap(m);SFX.minus()}
  e.stopPropagation()},true);
document.addEventListener('keydown',e=>{if(typing(e))return;if((e.key==='h'||e.key==='H')&&!e.ctrlKey&&!e.metaKey){hlToggle();e.preventDefault()}});

/* ================= teacher edit mode ================= */
const EDSEL='h1,h2,.sub2,.qstem .st,.qop .tx,.qop .qq2,.qop .rs,.gq p,.gvn>p,.yop .tx,.yop .why2,.yturn .ex2,.sit b,.sit span';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore')return;
  $$(EDSEL,s).filter(e=>!e.closest('button,svg')).forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;if(typeof v==="string"&&/^(\s|<br\s*\/?>|&nbsp;)*$/.test(v))v="";el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='mcqf4:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msgEl=document.createElement('span');msgEl.id='edmsg';
[bEdit,bSave,bReset,msgEl].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;
function paintSave(){const k=Object.keys(PEND).length;bSave.textContent=k?`Lưu (${k})`:'Lưu';bSave.classList.toggle('on',!!k)}
function say(t){msgEl.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msgEl.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>el.contentEditable=on?'true':'false');
  /* show every hidden block so it can be edited */
  say(on?'Bấm vào chữ để sửa. Ghi chú GV, lời giải chỉ sửa được khi đang hiện.':'')}
bEdit.onclick=toggleEdit;
document.addEventListener('keydown',e=>{if(typing(e))return;if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để giữ.')};
let ART=null;try{ART=(window.claude&&window.claude.use)?window.claude.use('artifact').catch(()=>null):Promise.resolve(null)}catch(e){ART=Promise.resolve(null)}
bSave.onclick=async()=>{if(!Object.keys(PEND).length){say('Không có thay đổi mới.');return}
  const merged={...PUB};Object.entries(PEND).forEach(([k,v])=>{if(v==null)delete merged[k];else merged[k]=v});
  const art=await ART;
  if(!art||typeof art.publish!=='function'){say('Không lưu lên bài trình chiếu được ở đây; thay đổi vẫn được giữ trên trình duyệt này.');return}
  bSave.disabled=true;say('Đang lưu…');
  try{await art.publish({'edits.json':JSON.stringify(merged)});PUB=merged;PEND={};saveDraft();paintSave();say('Đã lưu. Mọi người mở link sẽ thấy bản đã sửa.')}
  catch(err){const c=err&&err.code;
    if(c==='conflict')say('Có bản mới hơn vừa được lưu; tải lại trang rồi sửa tiếp.');
    else if(c==='not_writer'||c==='not_granted'||c==='capability_disabled'||c==='consent_required')say('Bạn chỉ có quyền xem: thay đổi chỉ giữ trên trình duyệt này.');
    else if(c==='rate_limited')say('Lưu quá nhanh, chờ một lát rồi bấm Lưu lại.');
    else say('Chưa lưu được ('+(c||'lỗi')+'). Thay đổi vẫn giữ trên trình duyệt này.')}
  finally{bSave.disabled=false}};
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
paintChips();paintAudio();SFX.stop();
const m0=/^#s(\d+)$/.exec(location.hash);show(m0?+m0[1]-1:0);
})();
