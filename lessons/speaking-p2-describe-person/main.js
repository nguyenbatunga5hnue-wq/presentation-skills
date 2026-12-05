(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PICS=window.PICS||{},G=window.G;
const CIR='①②③④⑤⑥⑦⑧⑨⑩';
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ================= generate the group slides from data.js ================= */
const stage=$('#stage');
const mdl=s=>esc(s).replace(/\[\[(.+?)\]\]/g,'<mark class="hv" data-say="$1">$1</mark>').replace(/\{\{(.+?)\}\}/g,'<span class="hg">$1</span>');
const frame=s=>esc(s).replace(/(^|[\s(+\/·,])(S|V|N|V-ing|V-ed|V3|adj¹|adj²|adj|number|year|place|sb|nationality|job|A|B)(?=$|[\s)+\/·,.…])/g,'$1<i class="sl2">$2</i>');
const exSent=m=>{const ss=m.split(/(?<=[.!?;])\s+(?=[A-Z{“])/);const s=ss.find(x=>x.includes('{{'))||'';return mdl(s.trim().replace(/\[\[|\]\]/g,''))};
const cueTitle=t=>'Describe '+t.charAt(0).toLowerCase()+t.slice(1);
let html='';
G.forEach((g,gi)=>{const M='M'+(gi+1)+' · ',N=g.pts.length,st=`style="--gc:${g.col}"`;
 html+=`<section class="slide dark" id="g${gi}T" data-title="${M}${esc(g.name)}" style="justify-content:center"><p class="mod">Nhân vật ${gi+1} · ${g.n} đề</p><h1>${esc(g.name)}</h1></section>`;
 /* opening line */
 html+=`<section class="slide opn" id="g${gi}O" data-title="${M}Câu mở đầu" data-steps="3" ${st}>
  <div class="hdr"><h2>Câu mở đầu</h2><button class="b sm" data-act="read-open">🔊 Nghe</button></div>
  <p class="osent">${g.open.parts.map((p,k)=>`<span class="op oc${k}"><span class="ot">${esc(p[0])}</span><em>${esc(p[1])}</em></span>`).join(' ')}</p>
  <div class="one grow">
   <div data-o="2"><span class="lab">Công thức</span><div class="frm">${frame(g.open.frame)}</div></div>
   <div data-o="3"><span class="lab">Cách mở đầu khác</span>${g.open.alt.map(a=>`<p class="alt say" data-say="${esc(a)}">${esc(a)}</p>`).join('')}</div>
  </div></section>`;
 /* idea map */
 const R=N>6?[39,38]:[37,36];
 const pos=g.pts.map((p,k)=>{const a=(-90+k*360/N)*Math.PI/180;return [50+R[0]*Math.cos(a),50+R[1]*Math.sin(a)]});
 html+=`<section class="slide imapS" id="g${gi}M" data-title="${M}Sơ đồ ý" data-steps="${N}" ${st}>
  <div class="hdr"><h2>${esc(g.name)} · ${N} ý chính</h2></div>
  <div class="imap"><svg class="iml" viewBox="0 0 100 100" preserveAspectRatio="none">${pos.map((p,k)=>`<line data-s="${k+1}" x1="50" y1="50" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`).join('')}</svg>
   <div class="ctr"><span class="pic">${PICS[g.pic]||''}</span></div>
   ${g.pts.map((p,k)=>`<div class="nd" data-s="${k+1}" data-go="g${gi}P${k}" style="left:${pos[k][0].toFixed(1)}%;top:${pos[k][1].toFixed(1)}%"><i>${k+1}</i><b>${esc(p.t)}</b><span>${esc(p.vi)}</span></div>`).join('')}
  </div></section>`;
 /* one slide per idea */
 g.pts.forEach((p,k)=>{
  html+=`<section class="slide idea" id="g${gi}P${k}" data-title="${M}${CIR[k]} ${esc(p.t)}" data-steps="4" ${st}>
  <div class="hdr"><h2><span class="pn">${k+1}</span>${esc(p.t)} <small>${esc(p.vi)}</small></h2><div class="dots">${g.pts.map((x,j)=>`<span class="${j===k?'on':j<k?'done':''}" data-go="g${gi}P${j}" title="${esc(x.t)}">${j+1}</span>`).join('')}</div></div>
  <div class="ib">
   <div class="scn"><span class="pic">${PICS[p.mg]||''}</span></div>
   <div class="ir">
    <div class="itabs"><span data-t="1">① Ý chính</span><span data-t="2">② Từ vựng</span><span data-t="3">③ Cấu trúc</span><span data-t="4">④ Câu mẫu</span></div>
    <div class="one grow">
     <div data-o="0" class="qc"><span class="lab">Nhìn hình · Trả lời</span><p class="big">${esc(p.q)}</p></div>
     <div data-o="1"><span class="lab">① Ý chính cần nói</span><ul class="ids">${p.ideas.map((x,j)=>`<li style="--d:${j*.25}s">${esc(x)}</li>`).join('')}</ul></div>
     <div data-o="2"><span class="lab">② Từ vựng nên dùng</span><div class="vl">${p.voc.map((v,j)=>`<div class="vr say" data-say="${esc(v[0].replace(/ \(.*\)/,''))}" style="--d:${j*.2}s"><b>${esc(v[0])}</b><span>${esc(v[1])}</span></div>`).join('')}</div></div>
     <div data-o="3"><span class="lab">③ Cấu trúc nên dùng</span><p class="gn">${esc(p.gr.n)}</p><div class="frm">${frame(p.gr.f)}</div><p class="gnote">${esc(p.gr.note)}</p><p class="gex"><span class="exl">Ví dụ</span>${exSent(p.m)}</p></div>
     <div data-o="4"><span class="lab">④ Câu mẫu <button class="b sm" data-act="read">🔊 Nghe</button></span><p class="mdl">${mdl(p.m)}</p><div class="lgd"><span class="hv">Từ vựng</span><span class="hg">Cấu trúc</span></div></div>
    </div>
   </div>
  </div></section>`});
 /* vocabulary review: matching */
 html+=`<section class="slide" id="g${gi}V" data-title="${M}Nối từ – nghĩa" ${st}>
  <div class="hdr"><h2>Nối cụm từ – nghĩa</h2><div class="tools"><button class="b sm" data-act="m-reset">↺ Xáo lại</button></div></div>
  <div class="match" data-g="${gi}"></div></section>`;
 /* adapting to each cue card */
 html+=`<section class="slide adp" id="g${gi}A" data-title="${M}1 dàn ý → ${g.n} đề" data-steps="${g.cards.length*2}" ${st}>
  <div class="hdr"><h2>1 dàn ý → ${g.n} đề</h2></div>
  <div class="ab">
   <ol class="ccl${g.cards.length>9?' many':''}">${g.cards.map((c,j)=>`<li data-c="${j}"><i>${j+1}</i>${esc(c[0])}</li>`).join('')}</ol>
   <div class="ar">
    <div class="ptr">${g.pts.map((p,k)=>`<div class="pt" data-p="${k+1}"><i>${k+1}</i><span>${esc(p.t)}</span></div>`).join('')}</div>
    <div class="adbox"><p class="ac">Bấm vào một đề bên trái</p><div class="aw"><span class="lab">Thêm / đổi</span><p class="ad"></p></div>
     <div class="ao"><span class="lab">Câu mở đầu đổi trọng tâm <button class="b sm" data-act="opener">Hiện câu</button></span><p class="aot say"></p></div></div>
   </div>
  </div></section>`;
 /* speaking practice */
 html+=`<section class="slide prc" id="g${gi}S" data-title="${M}Luyện nói 2 phút" ${st}>
  <div class="hdr"><h2>Luyện nói · ${esc(g.name)}</h2><div class="tools"><div class="timer sm2" data-sec="60" data-label="Chuẩn bị"></div><div class="timer sm2" data-sec="120" data-label="Nói"></div></div></div>
  <div class="pb">
   <div class="cue"><div class="cnav"><button class="b sm" data-act="c-prev">‹</button><span class="cno"></span><button class="b sm" data-act="c-next">›</button><button class="b sm pri" data-act="c-rand">🎲 Bốc thăm</button></div>
    <p class="ct"></p><div class="cfoc"><button class="b sm" data-act="c-hint">Gợi ý dàn ý</button><span class="chint"></span></div></div>
   <div class="side">
    <span class="lab">Từ bắt buộc · +1 mỗi từ <button class="b sm" data-act="c-words">🔀</button></span><div class="must"></div>
    <span class="lab">Cấu trúc thưởng · +1 mỗi cấu trúc</span><div class="bon"></div>
    <div class="tot2">Tổng: <b class="sum">0</b></div>
    <div class="gch"></div><button class="b pri" data-act="c-add">Cộng vào bảng điểm</button>
   </div>
  </div></section>`;
});
stage.insertAdjacentHTML('beforeend',html);
/* 4 characters overview */
$('#fourBox').innerHTML=G.map((g,gi)=>`<div class="fch" data-s="${gi+1}" data-go="g${gi}T" style="--gc:${g.col}"><span class="pic">${PICS[g.pic]||''}</span><b>${esc(g.name)}</b><span class="cnt"><em>${g.n}</em> đề</span><ul class="fex">${g.cards.slice(0,3).map(c=>`<li>${esc(c[0].replace(/^A person (who )?/,'… ').replace(/^Someone /,'… '))}</li>`).join('')}<li>…</li></ul></div>`).join('');
$$('[data-pic]').forEach(e=>{if(!e.firstChild)e.innerHTML=PICS[e.dataset.pic]||''});

/* ================= navigation ================= */
const slides=$$('.slide');let cur=0;
const STEP={},ENTER={},LEAVE=[];
const jump=$('#jump');
slides.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(s.dataset.title||'');jump.appendChild(o)});
jump.onchange=()=>show(+jump.value);
function show(i){LEAVE.forEach(f=>f());cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k===cur));
  $('#count').textContent=(cur+1)+' / '+slides.length;jump.value=cur;SFX.stop();
  const s=slides[cur];if(s.id&&ENTER[s.id])ENTER[s.id](s);
  try{history.replaceState(null,'','#s'+(cur+1))}catch(e){}
  window.dispatchEvent(new Event('deck:show'))}
window.DECK={show:i=>show(i),cur:()=>cur,indexOf:id=>slides.findIndex(s=>s.id===id)};
const go=id=>{const i=slides.findIndex(s=>s.id===id);if(i>=0){show(i);SFX.whoosh()}};
const stepOf=s=>+(s.dataset.step||0);
function generic(s,n){$$('[data-s]',s).forEach(e=>e.classList.toggle('in',+e.dataset.s<=n));
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)})}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(s.classList.contains('idea'))stepIdea(s,n);else if(n)SFX.pop(Math.min(n,6))}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});

/* ================= read aloud ================= */
let voice=null;
function pickVoice(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];voice=v.find(x=>/en-GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t,rate){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';if(voice)u.voice=voice;u.rate=rate||.9;speechSynthesis.speak(u)}
LEAVE.push(()=>{window.speechSynthesis&&speechSynthesis.cancel()});

/* ================= step handlers ================= */
const SNDS=['tick','pop','zip','chime','ding'];
function stepIdea(s,n){$$('.itabs span',s).forEach(t=>{const k=+t.dataset.t;t.classList.toggle('on',k===n);t.classList.toggle('done',k<n)});
  if(n===1)SFX.pop(2);else if(n===2)SFX.zip();else if(n===3)SFX.chime();else if(n===4)SFX.ding();else SFX.tick()}
STEP.sFour=(s,n)=>{n===5?SFX.cheer():SFX.pop(n+1)};
STEP.sFrame=(s,n)=>SFX.pop(n+1);
slides.filter(s=>s.classList.contains('opn')).forEach(s=>{STEP[s.id]=(s,n)=>{s.classList.toggle('lit',n>=1);n===1?SFX.whoosh():SFX.pop(n+1)}});
slides.filter(s=>s.classList.contains('imapS')).forEach(s=>{STEP[s.id]=(s,n)=>{$$('.nd',s).forEach((d,k)=>d.classList.toggle('cur',k===n-1));SFX.pop(Math.min(n,6))}});

/* adapt: step 2i+1 selects cue card i, step 2i+2 shows its opener */
slides.filter(s=>s.classList.contains('adp')).forEach(s=>{const g=G[parseInt(s.id.slice(1))];
  STEP[s.id]=(s,n)=>{const i=n?Math.ceil(n/2)-1:-1,c=g.cards[i],op=n&&n%2===0;
    $$('.ccl li',s).forEach((li,j)=>{li.classList.toggle('on',j===i);li.classList.toggle('done',j<i)});
    $$('.pt',s).forEach(p=>{const k=+p.dataset.p;p.classList.toggle('hot',!!c&&c[1].includes(k));p.classList.toggle('dim',!!c&&!c[1].includes(k))});
    s.classList.toggle('sel',!!c);s.classList.toggle('none',!!c&&!c[1].length);
    $('.ac',s).innerHTML=c?`<b>${esc(cueTitle(c[0]))}</b><span>${c[1].length?'Dùng ý: '+c[1].join(', '):'Không hợp nhân vật này'}</span>`:'Bấm vào một đề bên trái';
    $('.ad',s).textContent=c?c[2]:'';const ao=$('.aot',s);ao.textContent=c?c[3]:'';ao.dataset.say=c?c[3]:'';
    s.classList.toggle('opshow',!!op);
    if(op){SFX.chime();speak(c[3])}else if(c)(c[1].length?SFX.ding():SFX.thud());else SFX.tick()}});

/* ================= matching (useful language) ================= */
function buildMatch(m){const g=G[+m.dataset.g];
  const L=shuffle(g.useful.map((x,i)=>[i,x])),R=shuffle(g.usefulVi.map((x,i)=>[i,x]));
  m.innerHTML=`<div class="mcol">${L.map(([i,t])=>`<div class="mi en" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcol">${R.map(([i,t])=>`<div class="mi vi" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcount">Đã nối <b>0</b> / ${g.useful.length}</div>`}
$$('.match').forEach(buildMatch);

/* ================= speaking practice ================= */
function groupNames(){try{const v=JSON.parse(localStorage.getItem('c19t3:score'));if(v&&v.groups)return v.groups.map(g=>g.name)}catch(e){}return ['Nhóm 1','Nhóm 2','Nhóm 3','Nhóm 4']}
const PS={};
function dealWords(s){const g=G[parseInt(s.id.slice(1))],p=PS[s.id];
  $('.must',s).innerHTML=shuffle(g.useful).slice(0,3).map(w=>`<div class="mw" data-say="${esc(w)}">${esc(w)}</div>`).join('');
  $('.bon',s).innerHTML=shuffle([...new Set(g.pts.map(x=>x.gr.f))]).slice(0,3).map(f=>`<div class="bw">${frame(f)}</div>`).join('');paintSum(s)}
function paintCue(s){const g=G[parseInt(s.id.slice(1))],p=PS[s.id],c=g.cards[p.i];
  $('.cno',s).textContent=`Đề ${p.i+1} / ${g.cards.length}`;$('.ct',s).textContent=cueTitle(c[0]);
  $('.chint',s).textContent='';$('.chint',s).dataset.h=(c[1].length?'Ý '+c[1].join(', ')+' · ':'')+c[2];
  $$('.timer',s).forEach(t=>{const r=t.querySelector('[data-t="reset"]');r&&r.click()})}
function paintSum(s){$('.sum',s).textContent=$$('.mw.on,.bw.on',s).length}
function paintGroups(s){const n=groupNames(),p=PS[s.id];p.gi=Math.min(p.gi,n.length-1);
  $('.gch',s).innerHTML=n.map((x,i)=>`<span class="gc${i===p.gi?' on':''}" data-gi2="${i}">${esc(x)}</span>`).join('')}
slides.filter(s=>s.classList.contains('prc')).forEach(s=>{PS[s.id]={i:0,gi:0};dealWords(s);paintCue(s);paintGroups(s);ENTER[s.id]=paintGroups});

/* ================= clicks ================= */
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;
  const s=e.target.closest('.slide');if(!s)return;
  const a=e.target.closest('[data-act]');
  if(a&&!a.dataset.act.startsWith('sc-')){const act=a.dataset.act;e.stopPropagation();
    if(act==='read'){const m=$('[data-o="4"] .mdl',s);if(stepOf(s)<4)setStep(s,4);speak(m.textContent.trim(),.92)}
    else if(act==='read-open')speak($$('.osent .ot',s).map(x=>x.textContent).join(' '),.92);
    else if(act==='m-reset'){buildMatch($('.match',s));SFX.whoosh()}
    else if(act==='opener'){const n=stepOf(s);if(n)setStep(s,n%2?n+1:n)}
    else if(act==='c-prev'||act==='c-next'||act==='c-rand'){const g=G[parseInt(s.id.slice(1))],p=PS[s.id],L=g.cards.length;
      if(act==='c-rand'){let j=p.i;if(L>1)while(j===p.i)j=Math.floor(Math.random()*L);p.i=j;SFX.zip()}else{p.i=(p.i+(act==='c-next'?1:-1)+L)%L;SFX.whoosh(act==='c-next')}
      paintCue(s);dealWords(s)}
    else if(act==='c-words'){dealWords(s);SFX.whoosh()}
    else if(act==='c-hint'){const h=$('.chint',s);h.textContent=h.textContent?'':h.dataset.h;SFX.pop(2)}
    else if(act==='c-add'){const p=PS[s.id],t=$$('.mw.on,.bw.on',s).length;if(!t){SFX.buzz();return}
      const b=document.createElement('button');b.hidden=true;b.dataset.sc=t;b.dataset.gi=p.gi;s.appendChild(b);b.click();b.remove();
      $$('.mw.on,.bw.on',s).forEach(x=>x.classList.remove('on'));paintSum(s)}
    return}
  const gt=e.target.closest('[data-go]');if(gt){go(gt.dataset.go);return}
  const tb=e.target.closest('.itabs span');if(tb){setStep(s,+tb.dataset.t);return}
  const cc=e.target.closest('.ccl li');if(cc){setStep(s,+cc.dataset.c*2+1);return}
  const mw=e.target.closest('.mw,.bw');if(mw){mw.classList.toggle('on');if(mw.classList.contains('on')){SFX.ding();if(mw.dataset.say)speak(mw.dataset.say)}else SFX.tick();paintSum(s);
    if($$('.mw',s).every(x=>x.classList.contains('on'))&&mw.classList.contains('mw')&&mw.classList.contains('on'))setTimeout(()=>SFX.cheer(),250);return}
  const gc=e.target.closest('[data-gi2]');if(gc){PS[s.id].gi=+gc.dataset.gi2;paintGroups(s);SFX.tick();return}
  const sy=e.target.closest('.say,[data-say]');if(sy&&sy.dataset.say){speak(sy.dataset.say);sy.classList.add('spk');setTimeout(()=>sy.classList.remove('spk'),600);SFX.tick();return}
  const mi=e.target.closest('.mi');if(mi&&!mi.classList.contains('done')){const m=mi.closest('.match'),side=mi.classList.contains('en')?'en':'vi';
    const other=$(`.mi.sel:not(.${side})`,m);
    if(!other){$$('.mi.sel',m).forEach(x=>x.classList.remove('sel'));mi.classList.add('sel');SFX.tick();if(side==='en')speak(mi.textContent);return}
    if(other.dataset.k===mi.dataset.k){[mi,other].forEach(x=>{x.classList.remove('sel');x.classList.add('done')});SFX.ding();
      const n=$$('.mi.en.done',m).length,t=$$('.mi.en',m).length;$('.mcount b',m).textContent=n;if(n===t)setTimeout(()=>SFX.cheer(),300)}
    else{[mi,other].forEach(x=>{x.classList.remove('sel');x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),500)});SFX.buzz()}
    return}});

/* ================= timers ================= */
$$('.timer').forEach(t=>{const total=+t.dataset.sec;let left=total,iv=null;const C=2*Math.PI*44;
  t.innerHTML=`<div class="ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><span class="tt"></span></div>
   <div><div class="tl">${t.dataset.label} · ${total/60}′</div><div class="tb"><button class="b pri sm" data-t="go">▶</button><button class="b sm" data-t="reset">↺</button></div></div>`;
  const fg=$('.fg',t),tt=$('.tt',t),gob=$('[data-t="go"]',t);
  const paint=()=>{tt.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');fg.style.strokeDashoffset=C*(1-left/total);t.classList.toggle('low',left<=15&&left>0);t.classList.toggle('end',left===0)};
  const stop=()=>{clearInterval(iv);iv=null;gob.textContent='▶'};
  t.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;e.stopPropagation();
    if(b.dataset.t==='go'){if(iv){stop();return}if(left===0)left=total;gob.textContent='❚❚';SFX.pop(3);
      iv=setInterval(()=>{left=Math.max(0,left-1);if(left<=5&&left>0)SFX.tick();paint();if(left===0){stop();SFX.cheer();setTimeout(()=>SFX.ding(),300)}},1000)}
    else{stop();left=total;paint()}});paint()});

/* ================= teacher edit mode ================= */
const EDSEL='h1,h2,p,li:not(.ccl li),.lab,.fl b,.fl em,.fl u,.nd b,.nd span,.vr b,.vr span,.frm,.gn,.ids li';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore'||s.classList.contains('prc')||s.classList.contains('adp'))return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.match')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
function clean(h){const t=document.createElement('template');t.innerHTML=String(h);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='sp2person:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
const bar=$('#bar');
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msg=document.createElement('span');msg.id='edmsg';
[bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;
function paintSave(){const n=Object.keys(PEND).length;bSave.textContent=n?`Lưu (${n})`:'Lưu';bSave.classList.toggle('on',!!n)}
function say(t){msg.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msg.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>{el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa. Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
bEdit.onclick=toggleEdit;
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để giữ.')};
let ART=null;try{ART=(window.claude&&window.claude.use)?window.claude.use('artifact').catch(()=>null):Promise.resolve(null)}catch(e){ART=Promise.resolve(null)}
bSave.onclick=async()=>{if(!Object.keys(PEND).length){say('Không có thay đổi mới.');return}
  const merged={...PUB};Object.entries(PEND).forEach(([k,v])=>{if(v==null)delete merged[k];else merged[k]=v});
  const art=await ART;
  if(!art||typeof art.publish!=='function'){say('Không lưu lên bài trình chiếu được ở đây; thay đổi vẫn được giữ trên trình duyệt này.');return}
  bSave.disabled=true;say('Đang lưu…');
  try{await art.publish({'edits.json':JSON.stringify(merged)});PUB=merged;PEND={};saveDraft();paintSave();say('Đã lưu. Mọi người mở link sẽ thấy bản đã sửa.')}
  catch(err){const c=err&&err.code;
    if(c==='conflict')say('Có bản mới hơn vừa được lưu; trang đang tải lại.');
    else if(c==='not_writer'||c==='not_granted'||c==='capability_disabled'||c==='consent_required')say('Bạn chỉ có quyền xem: thay đổi chỉ giữ trên trình duyệt này.');
    else if(c==='rate_limited')say('Lưu quá nhanh, chờ một lát rồi bấm Lưu lại.');
    else say('Chưa lưu được ('+(c||'lỗi')+'). Thay đổi vẫn giữ trên trình duyệt này.')}
  finally{bSave.disabled=false}};
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
slides.forEach(s=>{if(+s.dataset.steps){s.dataset.step=0;generic(s,0)}});
SFX.stop();
const m0=/^#s(\d+)$/.exec(location.hash);show(m0?+m0[1]-1:0);
})();
