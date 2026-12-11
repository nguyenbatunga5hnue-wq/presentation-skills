/* ================= R5 · Đề 2 sức khỏe: sắp xếp ý, chuỗi lập luận, đoạn văn ================= */
STEP.sRoad=(s,n)=>{n?SFX.pop(n+2):SFX.tick()};
STEP.sReadH=(s,n)=>{n===4?SFX.buzz():n?SFX.pop(n):SFX.tick()};
(()=>{const s=$('#sSortH');if(!s)return;
const SC=['#C25E0C','#1F5FD6'];
const SI=[[1,'Chi phí cơ hội','Opportunity Cost'],[2,'Lan tỏa kinh tế','Multiplier Effect'],[3,'Động lực kinh tế','Economic Incentives'],[4,'Bình đẳng cơ hội','Equality of Opportunity'],[5,'Phòng hơn chữa','Prevention'],[6,'Thị trường thất bại','Market Failure']];
/* [idea no, side 0=cá nhân 1=chính phủ, short text, target zone, step] */
const ID=[[1,0,'Người khỏe hưởng lợi trước','keep',8],[2,1,'1 chính sách → triệu người','keep',8],[3,1,'Dân khỏe → doanh nghiệp lợi','drop',7],[4,1,'Không nhà nước: nghèo thiệt','si4',6],[5,0,'Tiền thuế chữa bệnh do lối sống → bớt tiền trường','si1',1],[6,0,'Tự trả viện phí → có động lực giữ sức khỏe','si3',2],[7,1,'Phòng bệnh rẻ hơn chữa bệnh','si5',5],[8,0,'Ăn gì, tập gì: tự quyết','drop',7],[9,1,'Hãng đồ ăn chạy theo lợi nhuận','si6',3],[10,1,'Thuế đồ uống có đường','si3',4]];
const pil=`<svg viewBox="0 0 26 46"><rect x="2" y="1" width="22" height="6" rx="2" fill="#B07A0A"/><rect x="5" y="7" width="16" height="32" fill="#D99A12"/><path d="M9 9v28M13 9v28M17 9v28" stroke="#F2C65A" stroke-width="1.5"/><rect x="2" y="39" width="22" height="6" rx="2" fill="#B07A0A"/></svg>`;
$('.z5cols',s).innerHTML=SI.map(([k,vn,en])=>`<div class="z5col${k===2?' off':''}"><div class="z5ch2">${pil}<div><i>${k}</i><b>${vn}</b><span>${en}</span></div></div><div class="z5z" data-z="si${k}"></div></div>`).join('');
const pool=$('.z5pool',s);
pool.innerHTML=ID.map(([k,sd,t])=>`<div class="zb" data-k="${k}" style="--sc:${SC[sd]}"><i>${k}</i><span>${t}</span></div>`).join('');
const nb=(k,si)=>`<span class="n" style="background:${SC[ID[k-1][1]]}">${k}</span>`;
const row=(lab,c,ks)=>`<div class="z5row"><b style="color:${c}">${lab}</b>${ks.map(k=>nb(k)).join('<span class="ar">→</span>')}</div>`;
$('.z5out',s).innerHTML=row('Thân bài 1 · Cá nhân',SC[0],[1,5,6])+row('Thân bài 2 · Chính phủ',SC[1],[2,9,10,7,4]);
const zone=z=>$(`.z5z[data-z="${z}"]`,s);
STEP.sSortH=(sl,n)=>{const bs=$$('.zb',s),first=new Map(bs.map(b=>[b,b.getBoundingClientRect()]));
 ID.forEach(([k,sd,t,z,st])=>{const b=$(`.zb[data-k="${k}"]`,s),tg=st<=n?zone(z):pool;
  const sib=[...tg.children].find(c=>+c.dataset.k>k);tg.insertBefore(b,sib||null)});
 const sc=s.offsetWidth/(s.getBoundingClientRect().width||1);
 bs.forEach(b=>{const a=first.get(b),c=b.getBoundingClientRect(),dx=(a.left-c.left)*sc,dy=(a.top-c.top)*sc;if(!dx&&!dy)return;
  b.style.transition='none';b.style.transform=`translate(${dx}px,${dy}px)`;b.offsetWidth;b.style.transition='transform .7s cubic-bezier(.2,1.1,.3,1)';b.style.transform=''});
 n===9?SFX.chime():n===7?SFX.thud():n?SFX.zip():SFX.tick()};
})();
(()=>{const s=$('#sChainH');if(!s)return;
const N=[['Luận điểm','#1F5FD6','who','Chính phủ lo nhiều hơn: môi trường sống do nhà nước điều tiết','However, I believe governments should play the greater role, because individual choices are shaped by <span class="rh">an environment that only the state can regulate</span>.'],
['Cơ chế A → B → C','#D99A12','soda','Hãng chạy theo lợi nhuận → bán đồ nhiều đường → trẻ em mua','<span class="th">This environment</span> is largely created by food companies, which, driven by profit, market <span class="rh">cheap, sugary products</span> aggressively, particularly to children.'],
['Ví dụ','#18794E','receipt','Anh đánh thuế đồ uống có đường → hãng giảm đường','<span class="th">To correct this</span>, governments can use financial incentives; the UK\'s tax on sugary drinks, for instance, prompted many manufacturers to <span class="rh">cut the sugar</span> in their products.'],
['Hệ quả','#8E3FB0','hospital','Dân bớt đường mà không bị cấm','<span class="th">These lower-sugar products</span> mean that people consume less sugar without being banned from anything.']];
$('.z5ch',s).innerHTML=N.map(([l,c,mg,vn,en],i)=>`<div class="z5n" data-s="${i+1}" style="--nc:${c}"><span class="mg" data-mg="${mg}"></span><span class="lab">${i+1} · ${l}</span><p class="vn">${vn}</p></div>`).join('');
STEP.sChainH=(sl,n)=>{n===4?SFX.chime():n?SFX.pop(n):SFX.tick()};
})();
(()=>{const s=$('#sParaH');if(!s)return;
const P=[['#1F5FD6','✓','Luận điểm · trả lời “greater”','However, I believe governments should play the greater role, because individual choices are shaped by an environment that only the state can regulate.'],
['#D99A12','6','Thị trường thất bại','This environment is largely created by food companies, which, driven by profit, market cheap, sugary products aggressively, particularly to children.'],
['#D99A12','3','Động lực kinh tế','To correct this, governments can use financial incentives; the UK\'s tax on sugary drinks, for instance, prompted many manufacturers to cut the sugar in their products.'],
['#D99A12','5','Phòng hơn chữa','Investing in prevention, such as health education and public sports facilities, also costs far less than treating chronic diseases later.'],
['#D99A12','4','Bình đẳng cơ hội','Finally, without public healthcare, only wealthier citizens could afford proper treatment, so state involvement ensures that good health does not depend on income.']];
$('.z5para',s).innerHTML=P.map(([c,k,l,t],i)=>`<div class="z5ps" data-s="${i+1}" style="--bc:${c}"><span class="bd"><i>${k}</i>${l}</span><p>${t}</p></div>`).join('');
STEP.sParaH=(sl,n)=>{n===5?SFX.cheer():n?SFX.pop(n):SFX.tick()};
})();

STEP.sSI=(s,n)=>{n===6?SFX.chime():n?SFX.grow?SFX.grow():SFX.pop(n):SFX.tick()};
