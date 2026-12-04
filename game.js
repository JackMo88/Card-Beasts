/* ===================== CARD BEASTS – BATTLE ===================== */
'use strict';
let M = null; // current battle

/* ---------- players ---------- */
function newPlayer(o){
 const H = HERO[o.hero]||HERO.knight;
 const P = {name:o.name, ctrl:o.ctrl||'human', diff:o.diff||'normal', back:o.back||'klassik',
  hero:{id:H.id, maxHp:Math.round(H.hp*(o.hpMul||1)), hp:Math.round(H.hp*(o.hpMul||1)), revived:false},
  team:(o.team||[]).map((id,i)=>makeMon(id,{evo:o.evoAll, shiny:o.shinies&&o.shinies[i]})), comps:[],
  deck:makeDeck(), hand:[], draw:[], played:[], jokers:[], magic:[], traps:[], energy:0, energyMax:0, coins:4, discards:3, handSize:8,
  levels:{}, lostLast:false, clashWins:0, spellsCast:0, pend:{}, stance:'atk', skillUsed:{}, summoned:false, defBonus:0, status:{}, sealCards:0, vouchers:[],
  jokerPool:o.jokerPool||JOKERS.map(j=>j.id), magicPool:o.magicPool||MAGIC.map(m=>m.id)};
 if(H.start){ const s=H.start;
  (s.jokers||[]).forEach(id=>P.jokers.push({id: id==='*'? pick(P.jokerPool) : id, ed:null}));
  (s.magic||[]).forEach(id=>P.magic.push(id)); if(s.coins) P.coins+=s.coins; if(s.levels) Object.assign(P.levels, s.levels); }
 return P;
}
const VP = () => M.players[M.view];
const OP = () => M.players[1-M.view];
const ctxFor = side => ({oppEl: heroEl(M.players[1-side]), oppHp: M.players[1-side].hero.hp, round: M.round, rule: M.rule, field: M.field, oppBurn: (M.players[1-side].status||{}).burn>0});
const hasV = (P,id) => (P.vouchers||[]).includes(id);
const magicSlots = P => MAGIC_SLOTS + (hasV(P,'crystal')?1:0);
const PEND0 = () => ({frost:0, blitz:0, block:0, brace:false, reflect:0, ink:false, pierce:false, benchHit:0, dmgUp:0, multAdd:0, apply:[], sealJ:false, sealC:false, sealCards:false, banish:false, steal:false, skillsUsed:[]});
const MAGIC_SLOTS = 4;

/* ---------- card spring system (stage coordinates) ---------- */
const CV = new Map(); const layer = $('#cardlayer');
function cvGet(id){ return CV.get(id); }
function cvMake(id, card, back, x, y, faceDown){
 let o = CV.get(id); if(o) return o;
 const el = document.createElement('div'); el.className='card'+(card&&card.enh?' e-'+card.enh:'')+(card&&card.ed?' ed-'+card.ed:'')+(card&&card.lock?' locked':'');
 el.innerHTML = card ? cardInner(card, back)+(card.ed?`<div class="edsh"></div><div class="edtag">${({foil:'Foil',holo:'Holo',poly:'Poly'})[card.ed]}</div>`:'') : `<div class="face"></div><div class="bk cardback back-${back}"><div class="bk-emb"></div></div>`;
 el.dataset.cid = id; layer.appendChild(el);
 o = {id, el, card, x, y, r:0, s:1, f:faceDown?1:0, tx:x, ty:y, tr:0, ts:1, tf:faceDown?1:0, vx:0, vy:0, vr:0, vs:0, tiltX:0, tiltY:0, hov:0, z:1, seed:Math.random()*9};
 CV.set(id, o); return o;
}
function cvKill(id, anim){ const o=CV.get(id); if(!o) return; CV.delete(id); if(anim){ o.el.style.transition='opacity .3s'; o.el.style.opacity=0; setTimeout(()=>o.el.remove(),320);} else o.el.remove(); }
function cvClear(){ for(const id of [...CV.keys()]) cvKill(id); }
function cvLoop(){
 const t = performance.now()/1000;
 for(const o of CV.values()){
  if(o.drag){ o.x+= (o.tx-o.x)*.45; o.y+=(o.ty-o.y)*.45; o.vx=o.vy=0; }
  else { o.vx += (o.tx-o.x)*.12; o.vx*=.74; o.x+=o.vx; o.vy += (o.ty-o.y)*.12; o.vy*=.74; o.y+=o.vy; }
  const lean = o.drag? Math.max(-12,Math.min(12,(o.tx-o.x)*.4)) : Math.max(-8,Math.min(8,o.vx*.45));
  o.vr += (o.tr+lean-o.r)*.1; o.vr*=.78; o.r+=o.vr;
  o.vs += (o.ts+o.hov*.08+(o.drag?.1:0)-o.s)*.16; o.vs*=.72; o.s+=o.vs;
  o.f += (o.tf-o.f)*.14;
  const idle = o.idle? Math.sin(t*1.3+o.seed)*1.6 + Math.sin(t*2.1+o.seed*3)*.5 : 0, bob = o.idle? Math.sin(t*1.1+o.seed*2)*2.4 : 0;
  const lift = (o.s-1)*60 + (o.drag?18:0) + (o.el.classList.contains('sel')?10:0);
  o.el.style.transform = `translate(${o.x.toFixed(1)}px,${(o.y+bob).toFixed(1)}px) rotate(${(o.r+idle).toFixed(2)}deg) scale(${o.s.toFixed(3)}) rotateX(${o.tiltX.toFixed(1)}deg) rotateY(${(o.tiltY+o.f*180).toFixed(1)}deg)`;
  o.el.style.setProperty('--sx',(6-o.tiltY*.35+lean*.2).toFixed(1)+'px'); o.el.style.setProperty('--sy',(8+lift*.35+o.tiltX*.2).toFixed(1)+'px');
  o.el.style.zIndex = o.drag?200:o.z;
 }
 requestAnimationFrame(cvLoop);
}
function juice(o, k=1){ if(!o) return; o.vr += (Math.random()<.5?-1:1)*(9+Math.random()*5)*k; o.vs += .35*k; }
requestAnimationFrame(cvLoop);
layer.style.perspective='1100px';

/* ---------- layout ---------- */
const HAND_Y = 600, HAND_CX = 930, CARD_W = 118;
function layoutHand(){
 if(!M) return; const P = VP(); const n = P.hand.length; if(!n) return;
 const span = Math.min(800, (n-1)*104); const gap = n>1? span/(n-1) : 0;
 P.hand.forEach((c,i)=>{ const o=cvGet('c'+c.id); if(!o) return;
  const k = n>1? i/(n-1)-.5 : 0;
  o.tx = HAND_CX - span/2 + i*gap - CARD_W/2; o.ty = HAND_Y + k*k*40 - (M.sel.has(c.id)?40:0);
  o.tr = k*5 + (o.seed-4.5)*.4; o.ts = 1; o.tf = 0; o.z = 10+i; o.idle = true; });
}
function centerRow(n){ const sc=.74, w=CARD_W*sc+10; return Array.from({length:n},(_,i)=>({x:950-(n*w)/2+i*w+(w-CARD_W)/2, y:190, s:sc})); }
const heroPos = side => elCenter(side===M.view?$('#hero-me'):$('#hero-opp'));

/* ---------- render ---------- */
function hpBar(h, cls=''){ const p=Math.max(0,h.hp)/h.maxHp; const c=p<.25?'crit':p<.5?'low':''; return `<div class="hp ${c} ${cls}"><i class="lag" style="width:${p*100}%"></i><i class="val" style="width:${p*100}%"></i><span>${Math.max(0,Math.round(h.hp))} / ${h.maxHp}</span></div>`; }
const ST_INFO = {weak:{n:'Weak',c:'#7fa0ff',d:'Deals 25% less damage.'}, vuln:{n:'Vulnerable',c:'#ff7a5a',d:'Takes 50% more damage.'}, burn:{n:'Burn',c:'#ff9a3c',d:'Takes damage at the end of each round.'}, str:{n:'Strength',c:'#ff4d43',d:'Every attack +5 Mult.'}};
function statusHTML(P){ return Object.entries(P.status).filter(([k,v])=>ST_INFO[k]&&v>0).map(([k,v])=>`<span class="stt" data-st="${k}" style="--c:${ST_INFO[k].c}">${ST_INFO[k].n} ${v}</span>`).join('') + (P.sealCards?`<span class="stt" style="--c:#c060ff">2 cards sealed</span>`:''); }
function renderHP(){
 for(const [sel,P,mine] of [['#hp-me',VP(),true],['#hp-opp',OP(),false]]){
  const H=HERO[P.hero.id];
  $(sel).innerHTML=`<div class="hpn"><b>${esc(P.name)}</b><span>${esc(H.n)} ${elIcon(H.el,'svgi')}</span></div>${hpBar(P.hero)}<div class="sts">${statusHTML(P)}</div><div class="trp">${[0,1].map(i=>P.traps[i]?(mine?magicHTML(P.traps[i],{cls:'tiny set'}):`<div class="mg f tiny facedown" data-hidden="trap"></div>`):`<div class="trapslot tiny">trap</div>`).join('')}${mine?'':`<span class="omag" data-tipk="omagic">${P.magic.length} spells · ${M.oppHandN} cards</span>`}</div>`;
 }
 const P=VP(); $('#tb-hero').innerHTML=`<span class="tbh-n">${esc(HERO[P.hero.id].n)}</span><span class="tbh-hp"><svg class="svgi"><use href="#i-heart"/></svg>${Math.max(0,P.hero.hp)}/${P.hero.maxHp}</span><span class="tbh-c"><svg class="svgi"><use href="#i-coin"/></svg>${P.coins}</span>`;
}
function renderHeroes(){
 for(const [sel,P,flip] of [['#hero-me',VP(),false],['#hero-opp',OP(),true]]){ const el=$(sel); const k=P.hero.id+flip; if(el.dataset.k!==k){ el.innerHTML=heroSVG(P.hero.id,{flip}); el.dataset.k=k; } el.dataset.hero=P.hero.id; }
}
function compHTML(P, mine){
 const slots=compSlots(P); let h='';
 for(let s=0;s<slots;s++){ const ti=P.comps[s]; const m=ti!=null?P.team[ti]:null;
  if(!m){ h+=`<div class="cslot s${s} empty">${mine?'<span>Empty slot</span>':''}</div>`; continue; }
  const B=BEAST[m.id]; const used=P.skillUsed[ti];
  h+=`<div class="cslot s${s} ${m.sealed>0?'sealed':''} ${mine?'mine':''} ${used?'used':''}" data-comp="${ti}" data-beast="${m.id}" ${m.evo?'data-evo="1"':''}><div class="cbeast">${beastSVG(m.id,m.evo,m.shiny,{noShadow:0})}</div><div class="ctag" style="--ec:${EL[B.el].c}">${elIcon(B.el,'svgi','#fff')}${esc(m.evo?B.evo:B.n)}${m.sigil?`<i class="sig" style="--sc:${SIGILS[m.sigil].c}"></i>`:''}</div>${m.sealed>0?`<div class="csealed">SEALED ${m.sealed}</div>`:''}${mine&&!used&&!(m.sealed>0)?`<div class="cskill">${B.sk.cost}<svg class="svgi"><use href="#i-bolt"/></svg></div>`:''}</div>`; }
 return h;
}
function renderComps(){ $('#comps-me').innerHTML=compHTML(VP(),true); $('#comps-opp').innerHTML=compHTML(OP(),false); $('#comps-me').dataset.n=compSlots(VP()); $('#comps-opp').dataset.n=compSlots(OP()); }
function renderTray(){
 const P=VP();
 $('#tray').innerHTML = P.team.map((m,i)=>{ const out=P.comps.includes(i); const cost=SUMMON_COST[BEAST[m.id].r]; return `<div class="tr ${out?'out':''} ${P.energy<cost?'poor':''}" data-tray="${i}" data-beast="${m.id}" ${m.evo?'data-evo="1"':''}>${beastCard(m.id,{evo:m.evo,shiny:m.shiny,s:.33})}<div class="tr-cost">${cost}<svg class="svgi"><use href="#i-bolt"/></svg></div>${out?'<div class="tr-out">on field</div>':''}</div>`; }).join('');
}
function renderEnergy(){ const P=VP(); $('#e-n').textContent=P.energy; $('#e-max').textContent='/'+P.energyMax; $('#coin-n').textContent=P.coins; $('#disc-n').textContent=P.discards>50?'∞':P.discards; renderEnemyPanel(); $('#deck-n').textContent=P.draw.length; }
function renderJokers(){
 const P=VP(), O=OP();
 $('#me-jokers').innerHTML = P.jokers.map(j=>jokerHTML(j,{wins:P.clashWins, life:j.life, cls:(j.sealed>0?'sealed':'')+(j.stolen?' stolen':'')})).join('') + Array.from({length:Math.max(0,jokerSlots(P)-P.jokers.length)},()=>'<div class="jslot"></div>').join('');
 $('#opp-jokers').innerHTML = O.jokers.map(j=>jokerHTML(j,{wins:O.clashWins, life:j.life, cls:j.sealed>0?'sealed':''})).join('') || '<span class="empty">none</span>';
 $$('#me-jokers .jk').forEach((e,i)=>e.dataset.idx=i);
}
function renderMagic(){
 const P=VP(); const mute = M.rule==='mute' && P.ctrl==='human';
 $('#me-magic').innerHTML = Array.from({length:magicSlots(P)},(_,i)=>{ const id=P.magic[i]; if(!id) return '<div class="mslot"></div>'; const m=MAG[id]; return magicHTML(id,{idx:i, cls:((m.cost>P.energy||(mute&&'zf'.includes(m.k)))?'cant':'')}); }).join('');
}
function renderStance(){ const P=VP(); $('#st-atk').classList.toggle('on',P.stance==='atk'); $('#st-def').classList.toggle('on',P.stance==='def'); }
function renderIntent(){
 const O=OP(); const el=$('#intent'); const known = O.ctrl==='bot' && M.phase==='plan';
 if(!M.phase||M.phase==='done'){ el.innerHTML=''; return; }
 const k = known? O.stance : '?';
 el.innerHTML = k==='atk'?`<div class="int atk"><svg viewBox="0 0 24 24"><path d="M3 21l3-1 9-9-2-2-9 9zM14 4l6 6 2-2-1-5-5-1z" fill="currentColor"/></svg><span>Attack</span></div>`: k==='def'?`<div class="int def"><svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 6-4 9.5-8 11-4-1.5-8-5-8-11V5z" fill="currentColor"/></svg><span>Defend</span></div>`:`<div class="int unk"><b>?</b><span>Unknown</span></div>`;
}
function renderScene(){ const e = heroEl(OP()); const sc=$('#scene'); if(sc.dataset.k!=='e'+e){ sc.innerHTML=`<svg class="pxl pxflat" data-ps="4" viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice">${sceneSVG(e,'arena'+(++_uid))}</svg>`; sc.dataset.k='e'+e; } }
function renderAll(){ renderScene(); const fs=$('#fieldslot'); if(fs && M.field && !$('#fieldcard')) fs.innerHTML=fieldHTML(M.field); renderHP(); renderHeroes(); renderComps(); renderTray(); renderEnergy(); renderJokers(); renderMagic(); renderStance(); renderIntent(); renderTypeChart(); $('#s-round').textContent=M.round; $('#s-dmgmul').textContent='×'+roundMult(M.round,M.rule).toFixed(2).replace(/\.?0+$/,''); }
function renderTypeChart(){ $('#type-chart').innerHTML = [0,2,3,1,0].map((e,i)=>(i?'<b>›</b>':'')+elIcon(e,'svgi')).join(''); }

function renderEnemyPanel(){ const O=OP(), H=HERO[O.hero.id]; const p=Math.max(0,O.hero.hp)/O.hero.maxHp; $('#bs-en').innerHTML=`<div class="bse-img" data-hero="${H.id}">${heroSVG(H.id,{flip:true})}</div><div class="bse-t"><b>${esc(O.name)}</b><span>${esc(H.n)} ${elIcon(H.el,'svgi')}</span><div class="bse-hp"><small>HP</small>${Math.max(0,Math.round(O.hero.hp))}</div></div>`; }
/* ---------- preview ---------- */
function selCards(){ const P=VP(); return P.hand.filter(c=>M.sel.has(c.id)); }
function preview(){
 const cs = selCards(); const P=VP();
 $('#scorebar').className='scorebar me';
 if(!cs.length){ $('#s-hand').textContent='Pick up to 5 cards'; $('#s-lvl').textContent=''; $('#s-chips').textContent='0'; $('#s-mult').textContent='0'; $('#s-total').textContent=''; $('#s-total').className='total'; return; }
 const ev = evalHand(cs); const b=handBase(P,ev.hk,M.rule); const r = scorePlay(P, cs, ctxFor(M.view), ()=>.9);
 $('#s-hand').textContent=b.n; $('#s-chips').textContent=b.c; $('#s-mult').textContent=b.m;
 const relTxt = r.el==null?'':r.rel===1?` · ${EL[r.el].n}: super effective!`:r.rel===-1?` · ${EL[r.el].n}: not very effective`:` · ${EL[r.el].n} attack`;
 $('#s-lvl').textContent=`Level ${b.lvl}${relTxt}`; $('#s-total').textContent=''; $('#s-total').className='total';
}

/* ---------- tooltips ---------- */
function tipFor(t){
 if(t.dataset.joker){ const j=JOKER[t.dataset.joker]; const ed=t.dataset.ed; const lf=t.dataset.life; return `<h4>${esc(j.n)}</h4><div class="ts">${RAR[j.r].n} Artifact${ed?' · '+EDITIONS[ed].n:''}</div><p>${j.d}</p>${lf?`<p><b>Wears out</b> in ${lf} more ${M&&M.cfg.noShop?'battle':'round'}${lf==1?'':'s'}.</p>`:`<p>Artifacts wear out after a few ${M&&M.cfg.noShop?'battles':'rounds'} – choose wisely!</p>`}${ed?`<p>${EDITIONS[ed].n}: ${EDITIONS[ed].d}</p>`:''}${t.classList.contains('sealed')?'<p><b>Sealed:</b> does nothing right now.</p>':''}${t.classList.contains('stolen')?'<p><b>Stolen</b> for this battle.</p>':''}`; }
 if(t.dataset.magic){ const m=MAG[t.dataset.magic]; return `<h4>${esc(m.n)}</h4><div class="ts">${MAGIC_KIND[m.k]}${m.cost?` · costs ${m.cost} Energy`:' · free'}</div><p>${m.d}</p>`; }
 if(t.dataset.hidden==='trap') return `<h4>Face-down Trap</h4><p>Your opponent set a trap. It springs by itself when its condition is met.</p>`;
 if(t.dataset.hero){ const H=HERO[t.dataset.hero]; return `<h4>${esc(H.n)}</h4><div class="ts">${EL[H.el].n} Hero · ${esc(H.t)}</div><p>${H.d}</p><p>Attacks of the element that beats ${EL[H.el].n} deal ×1.5 damage to this hero.</p>`; }
 if(t.dataset.beast){ const B=BEAST[t.dataset.beast], e=t.dataset.evo; return `<h4>${esc(e?B.evo:B.n)}</h4><div class="ts">${EL[B.el].n} Beast · ${RAR[B.r].n} · summon ${SUMMON_COST[B.r]} Energy</div><p><b>Passive:</b> ${esc(e?B.de:B.d)}</p><p><b>Skill – ${esc(B.sk.n)} (${B.sk.cost} Energy):</b> ${esc(B.sk.d)}</p><p>While summoned: ${EL[B.el].n} cards give <span class="k m">+${e?3:2} Mult</span>.</p>${e?'':'<p>Wins 2 clashes on the field → evolves!</p>'}`; }
 if(t.dataset.cid && M){ const o=cvGet(t.dataset.cid); if(!o||!o.card||o.f>.5) return null; const c=o.card; return `<h4>${c.enh==='stein'?'Stone Card':RANKS[c.r]+' of '+EL[c.s].n}</h4><p><span class="k c">+${c.enh==='stein'?50:RANK_CHIPS(c.r)} Chips</span></p>${c.enh?`<p><b>${ENH[c.enh].n}:</b> ${ENH[c.enh].d}</p>`:''}${c.seal?`<p><b>${SEALS[c.seal].n}:</b> ${SEALS[c.seal].d}</p>`:''}${c.lock?'<p><b>Sealed by the enemy:</b> cannot be played this round.</p>':''}`; }
 if(t.dataset.st){ const s=ST_INFO[t.dataset.st]; return `<h4>${s.n}</h4><p>${s.d}</p>`; }
 if(t.dataset.tipk==='field'&&M&&FIELD[M.field]) return `<h4>Field: ${esc(FIELD[M.field].n)}</h4><p>${FIELD[M.field].d}</p><p style="opacity:.7">A new Field card is drawn every round. It counts for <b>both</b> players.</p>`;
 if(t.dataset.tipk==='coins') return `<h4>Coins</h4><p>Spend them on artifacts, spells and levels. You get coins every round, plus 1 interest for every 5 you save.</p>`;
 if(t.dataset.tipk==='energy') return `<h4>Energy</h4><p>Pays for summoning companions, their skills, spells and traps. Refills every round and grows until round 3.</p>`;
 if(t.dataset.tipk==='omagic') return `<h4>Enemy hand</h4><p>How many spells and cards your opponent is holding.</p>`;
 if(t.id==='type-chart') return `<h4>Types</h4><p>Fire burns Plant, Plant grounds Storm, Storm shocks Water, Water douses Fire.</p><p>The most common element in your scored cards is your attack element. Against the enemy hero's element: advantage <b>×1.5</b>, disadvantage <b>×0.75</b>.</p>`;
 return null;
}
document.addEventListener('mouseover', e=>{
 const t = e.target.closest('[data-joker],[data-magic],[data-hidden],[data-hero],[data-beast],[data-cid],[data-tipk],[data-st],#type-chart');
 const tip=$('#tip'); const h = t && tipFor(t); if(!h){ tip.classList.remove('on'); return; }
 tip.innerHTML=h; const c=elCenter(t); const r=t.getBoundingClientRect(); const hh=r.height/FIT.s;
 let x=c.x-130, y=c.y-hh/2-12; tip.classList.add('on'); const th=tip.offsetHeight;
 y -= th; if(y<8) y=c.y+hh/2+12; if(y+th>892) y=892-th; x=Math.max(8,Math.min(1592-262,x)); tip.style.left=x+'px'; tip.style.top=y+'px';
});
document.addEventListener('pointermove', e=>{ const c=e.target.closest('.tcard'); if(!c) return; const r=c.getBoundingClientRect(); const px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height; c.style.setProperty('--mx',px*100+'%'); c.style.setProperty('--my',py*100+'%'); c.style.setProperty('--ry',(px-.5)*16+'deg'); c.style.setProperty('--rx',(.5-py)*16+'deg'); });
document.addEventListener('pointerout', e=>{ const c=e.target.closest('.tcard'); if(c && !c.contains(e.relatedTarget)){ c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); } });

/* ---------- card interaction ---------- */
layer.addEventListener('pointermove', e=>{ const el=e.target.closest('.card'); for(const o of CV.values()){ if(o.el!==el){ o.tiltX*=.6; o.tiltY*=.6; o.hov=0; } }
 if(!el) return; const o=cvGet(el.dataset.cid); if(!o||!o.card||o.f>.5) return; const r=el.getBoundingClientRect(); const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5; o.tiltY=px*26; o.tiltX=-py*26; o.hov=1; });
layer.addEventListener('pointerleave', ()=>{ for(const o of CV.values()){ o.tiltX=0; o.tiltY=0; o.hov=0; } });
let DRAG=null;
layer.addEventListener('pointerdown', e=>{ const el=e.target.closest('.card'); if(!el||!M) return; const o=cvGet(el.dataset.cid); if(!o||!o.card||!VP().hand.includes(o.card)) return;
 const p=stagePoint(e); DRAG={o, sx:p.x, sy:p.y, ox:o.x, oy:o.y, moved:false}; el.setPointerCapture(e.pointerId); });
layer.addEventListener('pointermove', e=>{ if(!DRAG) return; const p=stagePoint(e); const dx=p.x-DRAG.sx, dy=p.y-DRAG.sy; if(!DRAG.moved && Math.hypot(dx,dy)<8) return; DRAG.moved=true; const o=DRAG.o; o.drag=true; o.tx=DRAG.ox+dx; o.ty=DRAG.oy+dy; o.idle=false;
 const P=VP(); const idx=P.hand.indexOf(o.card); let ni=P.hand.filter(c=>{ const q=cvGet('c'+c.id); return q&&q!==o&&(q.tx+59)<(o.tx+59); }).length; if(ni!==idx){ P.hand.splice(idx,1); P.hand.splice(ni,0,o.card); M.sortBy=null; const keep={tx:o.tx,ty:o.ty}; layoutHand(); o.tx=keep.tx; o.ty=keep.ty; } });
layer.addEventListener('pointerup', e=>{ if(!DRAG) return; const d=DRAG; DRAG=null; d.o.drag=false; if(d.moved){ SFX.card(); layoutHand(); return; } cardClick(d.o); });
function cardClick(o){ if(!M||!M.input) return; const P=VP(); if(!P.hand.includes(o.card)) return; const el=o.el;
 if(o.card.lock){ SFX.bad(); toast('This card is sealed by the enemy this round.'); return; }
 if(M.sel.has(o.card.id)) M.sel.delete(o.card.id); else { if(M.sel.size>=5){ SFX.bad(); juice(o,.5); return; } M.sel.add(o.card.id); }
 SFX.sel(); el.classList.toggle('sel', M.sel.has(o.card.id)); juice(o,.6); layoutHand(); preview(); hidePopup(); }
function sortHand(by){ const P=VP(); M.sortBy=by; P.hand.sort(by==='r'?(a,b)=>b.r-a.r||a.s-b.s:(a,b)=>a.s-b.s||b.r-a.r); layoutHand(); }
$('#b-sort-r').onclick=()=>{ sortHand('r'); SFX.card(); };
$('#b-sort-s').onclick=()=>{ sortHand('s'); SFX.card(); };
$('#st-atk').onclick=()=>{ if(!M||!M.input) return; VP().stance='atk'; SFX.sel(); renderStance(); toast('Attack: your points become damage.'); };
$('#st-def').onclick=()=>{ if(!M||!M.input) return; VP().stance='def'; SFX.sel(); renderStance(); toast(`Defend: your points become a shield (×${VP().hero.id==='knight'?1.6:1.2}) + 1 Energy next round.`); };

/* ---------- draw / discard ---------- */
async function drawTo(P, n, visible){
 for(let i=0;i<n;i++){
  if(!P.draw.length) break; const c=P.draw.pop(); P.hand.push(c);
  if(visible){ const o=cvMake('c'+c.id,c,P.back,1470,740,true); o.r=20; o.s=.6; SFX.deal(i); if(M.sortBy) sortHand(M.sortBy); else layoutHand(); await sleep(70); }
 }
 if(visible){ layoutHand(); renderEnergy(); }
}
function giveMagic(P, id, visible){ if(P.magic.length>=magicSlots(P)) return false; P.magic.push(id); if(visible && M && P===VP()){ renderMagic(); toast(`New card: ${MAG[id].n}`); } return true; }
const TAROTS = () => MAGIC.filter(m=>m.k==='t').map(m=>m.id);
async function discardCards(P, cards, visible){
 for(const c of cards){ const k=P.hand.indexOf(c); if(k>=0) P.hand.splice(k,1); M.sel.delete(c.id);
  if(c.seal==='purple') giveMagic(P, pick(TAROTS()), visible);
  if(visible){ const o=cvGet('c'+c.id); if(o){ o.tx=1480; o.ty=380+Math.random()*60; o.tr=40; o.ts=.6; o.z=50; SFX.card(); setTimeout(()=>cvKill('c'+c.id),600); await sleep(60);} } }
}

/* ---------- popup ---------- */
function hidePopup(){ $('#popup').classList.remove('on'); }
function showPopup(anchor, html){ const p=$('#popup'); p.innerHTML=html; p.classList.add('on'); const c=elCenter(anchor);
 let x=c.x-125, y=c.y-p.offsetHeight-60; x=Math.max(6,Math.min(1600-260,x)); if(y<6) y=c.y+60; p.style.left=x+'px'; p.style.top=y+'px'; }
$('#me-magic').addEventListener('click', e=>{
 const t=e.target.closest('.mg'); if(!t||!M||!M.input) return; const i=+t.dataset.idx; const P=VP(); const id=P.magic[i]; if(!id) return; const m=MAG[id];
 const n=M.sel.size; let ok = P.energy>=m.cost, why='';
 if(!ok) why='Not enough Energy.';
 if(M.rule==='mute' && 'zf'.includes(m.k)){ ok=false; why='Boss rule: no spells or traps!'; }
 if(m.k==='f' && P.traps.length>=2){ ok=false; why='Both trap slots are full.'; }
 if(m.sel && (n<m.sel[0]||n>m.sel[1])){ ok=false; why=`First select ${m.sel[0]===m.sel[1]?m.sel[0]:m.sel[0]+'–'+m.sel[1]} card${m.sel[1]>1?'s':''} in your hand.`; }
 if(['banish','siegel_b'].includes(id) && !OP().comps.length){ ok=false; why='The enemy has no companion on the field.'; }
 if(['steal','siegel_j'].includes(id) && !OP().jokers.length){ ok=false; why='The enemy has no artifacts.'; }
 const verb = m.k==='f'?'Set':m.k==='z'?'Cast':'Use';
 showPopup(t, `<div class="pt">${esc(m.n)}</div><div class="pd">${m.d}</div>${why?`<div class="pd" style="color:#ff9a8f">${why}</div>`:''}<div class="pb"><button class="btn small ${m.k==='f'?'violet':'green'}" id="pp-use" ${ok?'':'disabled'}>${verb}${m.cost?` (${m.cost}⚡)`:''}</button><button class="btn small" id="pp-sell">Sell 1$</button><button class="btn small" id="pp-x">Back</button></div>`);
 $('#pp-x').onclick=hidePopup; $('#pp-use').onclick=async()=>{ hidePopup(); await castMagic(M.view,i,true); };
 $('#pp-sell').onclick=()=>{ hidePopup(); P.magic.splice(i,1); P.coins+=1; SFX.coin(); renderAll(); };
});
$('#tray').addEventListener('click', e=>{
 const t=e.target.closest('.tr'); if(!t||!M||!M.input) return; const k=+t.dataset.tray; const P=VP(); const m=P.team[k]; const B=BEAST[m.id]; const cost=SUMMON_COST[B.r];
 if(P.comps.includes(k)){ toast(`${B.n} is already on the field.`); return; }
 const full = P.comps.length>=compSlots(P); const rep = full? P.team[P.comps[0]] : null;
 const why = P.summoned?'You already summoned this round.': P.energy<cost?'Not enough Energy.':'';
 showPopup(t, `<div class="pt">Summon ${esc(B.n)}?</div><div class="pd">Costs ${cost} Energy. It stands next to your hero and gives its bonus${rep?` – it replaces <b>${esc(BEAST[rep.id].n)}</b>`:''}.</div>${why?`<div class="pd" style="color:#ff9a8f">${why}</div>`:''}<div class="pb"><button class="btn small gold" id="pp-sum" ${why?'disabled':''}>Summon (${cost}⚡)</button><button class="btn small" id="pp-x">Back</button></div>`);
 $('#pp-x').onclick=hidePopup; $('#pp-sum').onclick=async()=>{ hidePopup(); await summon(M.view,k,true); };
});
$('#comps-me').addEventListener('click', e=>{
 const t=e.target.closest('.cslot.mine'); if(!t||!M||!M.input) return; const k=+t.dataset.comp; const P=VP(); const m=P.team[k], B=BEAST[m.id];
 const why = m.sealed>0?'This companion is sealed.': P.skillUsed[k]?'Already used this round.': P.energy<B.sk.cost?'Not enough Energy.':'';
 showPopup(t, `<div class="pt">${esc(B.sk.n)}</div><div class="pd">${esc(B.sk.d)}</div><div class="pd" style="color:var(--dim)">Passive: ${esc(m.evo?B.de:B.d)}</div>${why?`<div class="pd" style="color:#ff9a8f">${why}</div>`:''}<div class="pb"><button class="btn small violet" id="pp-sk" ${why?'disabled':''}>Use (${B.sk.cost}⚡)</button><button class="btn small" id="pp-x">Back</button></div>`);
 $('#pp-x').onclick=hidePopup; $('#pp-sk').onclick=async()=>{ hidePopup(); await useSkill(M.view,k,true); };
});

async function summon(side, k, visible){
 const P=M.players[side]; const m=P.team[k]; const cost=SUMMON_COST[BEAST[m.id].r];
 if(P.summoned||P.energy<cost||P.comps.includes(k)) return false;
 P.energy-=cost; P.summoned=true;
 if(P.comps.length>=compSlots(P)) P.comps.shift();
 P.comps.push(k);
 if(visible){ renderComps(); renderTray(); renderEnergy(); const el=$(`${side===M.view?'#comps-me':'#comps-opp'} [data-comp="${k}"]`); if(el){ el.classList.add('summon'); const c=elCenter(el); FX.burst(c.x,c.y,[EL[BEAST[m.id].el].c,'#fff','#ffe680'],40,{sp:8}); FX.ring(c.x,c.y,'#fff',50); } SFX.evolve(); await banner(`${BEAST[m.id].n}, I summon you!`, EL[BEAST[m.id].el].c, 800); if(side===M.view) preview(); }
 return true;
}
async function useSkill(side, k, visible){
 const P=M.players[side], m=P.team[k], sk=BEAST[m.id].sk; if(!P.comps.includes(k)||P.skillUsed[k]||P.energy<sk.cost||m.sealed>0) return false;
 P.energy-=sk.cost; P.skillUsed[k]=true; P.pend.skillsUsed.push(k); const pd=P.pend; const H=P.hero;
 switch(m.id){
  case 'funkel': pd.dmgUp = 1.3; break;
  case 'glutbaer': pd.brace = true; break;
  case 'phoenix': H.hp=Math.min(H.maxHp, H.hp+Math.round(H.maxHp*.25)); break;
  case 'blubbo': pd.block += 150; break;
  case 'wellotter': if(P.discards<50) P.discards++; await drawTo(P,2,visible&&side===M.view); break;
  case 'krakoral': pd.ink = true; break;
  case 'moosling': H.hp=Math.min(H.maxHp, H.hp+200); break;
  case 'dornigel': pd.reflect += .4; break;
  case 'eichwaechter': pd.block += 300; break;
  case 'zappi': pd.multAdd += 6; break;
  case 'volthase': pd.benchHit += 100; break;
  case 'donnerdrache': pd.pierce = true; break;
  case 'tannelino': H.hp=Math.min(H.maxHp, H.hp+250); break;
  case 'frosti': pd.frost++; break;
 }
 if(visible){ const el=$(`${side===M.view?'#comps-me':'#comps-opp'} [data-comp="${k}"]`); const c=el?elCenter(el):heroPos(side); SFX.evolve(); FX.burst(c.x,c.y,[EL[BEAST[m.id].el].c,'#fff','#ffe680'],40,{sp:7,up:4}); FX.ring(c.x,c.y,'#fff',50); if(el){ el.classList.remove('cast'); void el.offsetWidth; el.classList.add('cast'); } await banner(sk.n+'!', EL[BEAST[m.id].el].c, 800); renderAll(); if(side===M.view) preview(); }
 return true;
}
async function castMagic(side, i, visible){
 const P=M.players[side]; const id=P.magic[i]; const m=MAG[id]; if(!m||P.energy<m.cost) return false;
 const sel = side===M.view? selCards() : (P._botSel||[]);
 if(m.sel && (sel.length<m.sel[0])) return false;
 P.energy-=m.cost; P.magic.splice(i,1);
 if(m.k==='f'){ P.traps.push(id); if(visible){ SFX.trap(); toast(`${MAG[id].n} set face-down`); } if(P.ctrl==='human') Meta.track('spell'); if(side===M.view) renderAll(); return true; }
 if(m.k==='z'){ P.spellsCast++; if(P.ctrl==='human') Meta.track('spell'); }
 const at = heroPos(side);
 if(visible){ SFX.heal(); FX.burst(at.x,at.y,m.k==='z'?['#21b38a','#7dffad','#fff']:m.k==='p'?['#7fa0ff','#fff']:['#ffd23f','#b24dff','#fff'],30); }
 const ref = c=>{ if(visible && side===M.view) refreshCard(c); };
 const enh = (k)=>sel.forEach(c=>{ c.enh=k; ref(c); });
 const elTo = e=>sel.forEach(c=>{ c.s=e; if(c.enh==='stein') c.enh=null; ref(c); });
 switch(id){
  case 'verzaubern': sel.forEach(c=>{ c.enh=pick(['bonus','mult','glas','gold','stein']); ref(c); }); break;
  case 'wandel': elTo(P.comps.length? BEAST[P.team[P.comps[0]].id].el : heroEl(P)); break;
  case 'regen': await drawTo(P,3,side===M.view&&visible); break;
  case 'mischen': { const all=P.hand.filter(c=>!c.lock); await discardCards(P,all,side===M.view&&visible); await drawTo(P, all.length, side===M.view&&visible); break; }
  case 'trank': P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+300); if(visible) floatText(at.x,at.y-120,'+300 HP','h'); break;
  case 'blitzschlag': P.pend.blitz+=120; if(visible) toast('Lightning charged: +120 direct damage'); break;
  case 'frost': P.pend.frost++; if(visible) toast('Frost! The enemy deals −30% damage this round'); break;
  case 'sternenstaub': { const ev=evalHand(sel.length?sel:[P.hand[0]]); P.levels[ev.hk]=(P.levels[ev.hk]||1)+1; if(visible) toast(`${HANDS[HAND_IDX[ev.hk]].n} is now level ${P.levels[ev.hk]}`); break; }
  case 'siegel_j': P.pend.sealJ=true; if(visible) toast('An enemy artifact will be sealed!'); break;
  case 'siegel_b': P.pend.sealC=true; if(visible) toast('An enemy companion will be sealed!'); break;
  case 'kartensiegel': P.pend.sealCards=true; if(visible) toast('2 enemy cards will be sealed next round!'); break;
  case 'banish': P.pend.banish=true; if(visible) toast('An enemy companion will be banished!'); break;
  case 'steal': P.pend.steal=true; if(visible) toast('You will steal an enemy artifact!'); break;
  case 'vuln': P.pend.apply.push({t:'opp', k:'vuln', n:2}); if(visible) toast('The enemy becomes Vulnerable!'); break;
  case 'ignite': P.pend.apply.push({t:'opp', k:'burn', n:3, amt:60}); if(visible) toast('The enemy will burn!'); break;
  case 'warcry': addStatus(P,'str',3); if(visible) toast('Strength! +5 Mult for 3 rounds'); break;
  case 'empress': enh('mult'); break;
  case 'hierophant': enh('bonus'); break;
  case 'justice': enh('glas'); break;
  case 'devil': enh('gold'); break;
  case 'tower': enh('stein'); break;
  case 'sun': elTo(0); break;
  case 'moon': elTo(1); break;
  case 'world': elTo(2); break;
  case 'star': elTo(3); break;
  case 'strength': sel.forEach(c=>{ c.r=c.r>=14?2:c.r+1; ref(c); }); break;
  case 'hanged': { for(const c of sel){ const k=P.deck.indexOf(c); if(k>=0) P.deck.splice(k,1); } await discardCards(P, sel, side===M.view&&visible); if(visible) toast(`${sel.length} card(s) destroyed`); break; }
  case 'hermit': { const g=Math.min(20,P.coins); P.coins+=g; if(visible) toast(`+${g} coins`); break; }
  case 'death': { const [a,b]=[...sel].sort((x,y)=>P.hand.indexOf(x)-P.hand.indexOf(y)); a.r=b.r; a.s=b.s; a.enh=b.enh; a.seal=b.seal; ref(a); break; }
  default: if(m.k==='x'){ sel.slice(0,1).forEach(c=>{ c.seal=m.seal; ref(c); }); }
   else if(m.k==='p'){ P.levels[m.hk]=(P.levels[m.hk]||1)+1; if(visible) toast(`${HANDS[HAND_IDX[m.hk]].n} → level ${P.levels[m.hk]}`); }
 }
 if(side===M.view){ renderAll(); preview(); }
 return true;
}
function refreshCard(c){ const o=cvGet('c'+c.id); if(!o) return; o.el.className='card'+(c.enh?' e-'+c.enh:'')+(M.sel.has(c.id)?' sel':'')+(c.lock?' locked':''); o.el.innerHTML=cardInner(c,VP().back); FX.burst(o.x+59,o.y+83,['#fff','#ffe680','#b27cff'],14,{sp:4}); o.s=1.3; }

/* ---------- human turn ---------- */
function humanTurn(side){
 return new Promise(res=>{
  M.input=true; M.phase='plan'; M.sel.clear(); setButtons(true); preview(); renderAll();
  if(M.round===1 && M.mode!=='online' && M.mode!=='hotseat' && !tutDone()) setTimeout(()=>runTutorial(),700);
  $('#b-play').onclick=async()=>{ if(!M.input) return; const cs=selCards(); if(!cs.length){ SFX.bad(); toast('Select some cards first!'); return; }
   M.input=false; setButtons(false); hidePopup();
   const P=M.players[side]; const r = scorePlay(P, cs, ctxFor(side));
   cs.forEach(c=>P.hand.splice(P.hand.indexOf(c),1)); P.played=cs; M.sel.clear();
   P.hand.filter(c=>c.seal==='blue').forEach(()=>{ const pl=MAGIC.find(m=>m.k==='p'&&m.hk===r.hk); if(pl) giveMagic(P, pl.id, true); });
   const pos=centerRow(cs.length); cs.forEach((c,i)=>{ const o=cvGet('c'+c.id); o.el.classList.remove('sel'); o.tx=pos[i].x; o.ty=pos[i].y; o.tr=0; o.ts=pos[i].s; o.z=40+i; o.idle=false; });
   SFX.whoosh(); layoutHand();
   res(makePkg(P, cs, r));
  };
  $('#b-disc').onclick=async()=>{ if(!M.input) return; const P=M.players[side]; const cs=selCards(); if(!cs.length||P.discards<=0){ SFX.bad(); if(P.discards<=0) toast('No discards left!'); return; }
   M.input=false; P.discards--; await discardCards(P,cs,true); await drawTo(P,cs.length,true); renderEnergy(); preview(); M.input=true; };
  $('#b-hint').onclick=()=>{ const P=M.players[side]; const b=bestPlay(P,P.hand,ctxFor(side)); if(!b) return; M.sel=new Set(b.idx.map(i=>P.hand[i].id)); for(const c of P.hand){ const o=cvGet('c'+c.id); o&&o.el.classList.toggle('sel',M.sel.has(c.id)); } layoutHand(); preview(); SFX.sel(); };
 });
}
function setButtons(on){ ['#b-play','#b-disc','#b-sort-r','#b-sort-s','#b-hint','#st-atk','#st-def'].forEach(s=>$(s).disabled=!on); }
function pubOf(P){ return {name:P.name, hero:{...P.hero}, team:P.team.map(m=>({id:m.id,evo:m.evo,shiny:m.shiny,wins:m.wins,sigil:m.sigil,sealed:m.sealed})), comps:P.comps.slice(), jokers:P.jokers.map(j=>({id:j.id,ed:j.ed||null,sealed:j.sealed||0})), traps:P.traps.slice(), magicN:P.magic.length, handN:P.hand.length, back:P.back, clashWins:P.clashWins, status:{...P.status}, sealCards:P.sealCards||0}; }
function makePkg(P, cs, r){
 return {total:r.total, el:r.el, hk:r.hk, name:r.name, lvl:r.lvl, chips:r.chips, mult:r.mult, steps:r.steps, scored:r.scored, shatter:r.shatter, coins:r.coins,
  cards:cs.map(c=>({id:c.id,r:c.r,s:c.s,enh:c.enh,seal:c.seal})), stance:P.stance, fx:JSON.parse(JSON.stringify(P.pend)), pub:pubOf(P)};
}

/* ---------- AI turn ---------- */
async function botTurn(side, visible=true){
 const P=M.players[side]; const d=P.diff; const O=M.players[1-side];
 const think = ms => visible? sleep(ms) : Promise.resolve();
 await think(350);
 if(P.comps.length<compSlots(P) || (rnd()<.2 && d!=='leicht')){ const opts=P.team.map((m,i)=>({m,i})).filter(o=>!P.comps.includes(o.i) && SUMMON_COST[BEAST[o.m.id].r]<=P.energy);
  if(opts.length){ opts.sort((a,b)=>SUMMON_COST[BEAST[b.m.id].r]-SUMMON_COST[BEAST[a.m.id].r]); await summon(side, opts[0].i, visible); await think(300); } }
 for(const k of P.comps.slice()){ const m=P.team[k], sk=BEAST[m.id].sk; if(P.energy>=sk.cost && rnd()<(d==='leicht'?.3:.65)){ const healer=['phoenix','moosling','tannelino'].includes(m.id); if(!healer || P.hero.hp<P.hero.maxHp*.7){ await useSkill(side,k,visible); await think(250); } } }
 for(let tries=0;tries<3;tries++){
  const ok = id => { const m=MAG[id]; if(m.cost>P.energy || m.sel || (m.k==='f'&&P.traps.length>=2)) return false; if(['banish','siegel_b'].includes(id)&&!O.comps.length) return false; if(['steal','siegel_j'].includes(id)&&!O.jokers.length) return false; return true; };
  const opts = P.magic.map((id,i)=>({id,i})).filter(o=>ok(o.id));
  if(!opts.length) break; const low = P.hero.hp < P.hero.maxHp*.5;
  const ch = opts.find(o=>MAG[o.id].k==='p') || opts.find(o=>o.id==='trank' && low) || opts.find(o=>MAG[o.id].k==='f') || opts.find(o=>['blitzschlag','frost','vuln','ignite','warcry','banish','siegel_j','siegel_b','steal','kartensiegel'].includes(o.id) && (d!=='leicht'||rnd()<.4)) || opts.find(o=>['regen','mischen','hermit'].includes(o.id)&&rnd()<.5);
  if(!ch) break; await castMagic(side, ch.i, false); if(visible){ toast(`${P.name}: ${MAG[ch.id].k==='f'?'sets a trap':MAG[ch.id].n}`); renderAll(); await think(500); }
 }
 const ctx=ctxFor(side); const thr = {leicht:.25, normal:.55, schwer:.8}[d] || .55;
 let best = bestPlay(P,P.hand,ctx);
 for(let k=0;k<P.magic.length;k++){ const id=P.magic[k]; const mg=MAG[id]; if(!mg.sel||mg.cost>P.energy||['hanged','death','tower'].includes(id)||!best) continue;
  P._botSel = best.idx.map(i=>P.hand[i]).slice(0,mg.sel[1]); if(P._botSel.length<mg.sel[0]) continue; await castMagic(side,k,false); P._botSel=null; best=bestPlay(P,P.hand,ctx); k=-1; }
 const target = (70+M.round*40)*(1+thr);
 while(best && P.discards>0 && P.discards<50 && best.r.total<target && rnd()<thr+.2){
  const keep=new Set(best.idx); const toss=P.hand.map((c,i)=>i).filter(i=>!keep.has(i)&&!P.hand[i].lock).sort((a,b)=>P.hand[a].r-P.hand[b].r).slice(0,5);
  if(!toss.length) break; const cs=toss.map(i=>P.hand[i]); P.discards--;
  await discardCards(P,cs,false); await drawTo(P,cs.length,false);
  if(visible){ M.oppHandN=P.hand.length; renderHP(); await think(250); }
  best=bestPlay(P,P.hand,ctx);
 }
 let idx = best? best.idx : [Math.max(0,P.hand.findIndex(c=>!c.lock))];
 if(d==='leicht' && rnd()<.35){ const free=P.hand.map((c,i)=>i).filter(i=>!P.hand[i].lock); if(free.length) idx=free.slice(0,Math.min(2,free.length)); }
 if(M.training) P.stance='atk';
 const cs = idx.map(i=>P.hand[i]).filter(Boolean); const r=scorePlay(P,cs,ctx);
 cs.forEach(c=>P.hand.splice(P.hand.indexOf(c),1)); P.played=cs;
 await think(250);
 return makePkg(P,cs,r);
}

/* ---------- reveal & scoring animation ---------- */
function cardElFor(side, pk, i){ const c=pk.cards[i]; return side===M.view? cvGet('c'+c.id) : cvGet('p'+side+'_'+c.id); }
async function bringCards(side, pk){
 const n=pk.cards.length; const pos=centerRow(n); const hp=heroPos(side);
 for(let i=0;i<n;i++){ const id=side===M.view?'c'+pk.cards[i].id:'p'+side+'_'+pk.cards[i].id; let o=cvGet(id);
  if(!o){ o=cvMake(id, pk.cards[i], M.players[side].back, hp.x-59, hp.y-83, true); o.s=.3; }
  o.tx=pos[i].x; o.ty=pos[i].y; o.ts=pos[i].s; o.z=40+i; o.tf=1; o.idle=false; SFX.card(); await sleep(80); }
 await sleep(320);
 for(let i=0;i<n;i++){ const o=cardElFor(side,pk,i); if(o) o.tf=0; SFX.deal(i); await sleep(100); }
 await sleep(200);
}
async function sendCardsAway(side, pk){ const hp=heroPos(side); for(let i=0;i<pk.cards.length;i++){ const o=cardElFor(side,pk,i); if(!o) continue; o.tx=hp.x-59+(side===M.view?-40:40); o.ty=hp.y-40; o.ts=.25; o.tr=side===M.view?-30:30; const id=o.id; setTimeout(()=>cvKill(id),500); } await sleep(350); }
async function animateScore(side, pk){
 const me = side===M.view; const P=M.players[side];
 $('#scorebar').className='scorebar '+(me?'me':'opp');
 $('#s-hand').textContent = (me?'':`${P.name}: `)+pk.name+(pk.stance==='def'?' (defending)':''); $('#s-lvl').textContent=`Level ${pk.lvl}`+(pk.el!=null?` · ${EL[pk.el].n} attack`:'');
 let chips=0, mult=0; const cE=$('#s-chips'), mE=$('#s-mult'), tE=$('#s-total'); tE.textContent=''; tE.className='total';
 let k=0;
 pk.scored.forEach(i=>{ const o=cardElFor(side,pk,i); if(o){ o.el.classList.add('scored'); o.ty-=14; } });
 pk.cards.forEach((c,i)=>{ if(!pk.scored.includes(i)){ const o=cardElFor(side,pk,i); o&&o.el.classList.add('dim'); } });
 await sleep(220);
 for(const st of pk.steps){
  const dt = Math.max(115, 330 - k*14);
  if(st.s==='base'){ chips=st.c; mult=st.m; cE.textContent=chips; mE.textContent=mult; bump(cE); bump(mE); SFX.chip(0); await sleep(dt); k++; continue; }
  let anchor=null;
  if(st.i!=null){ const o=cardElFor(side,pk,st.i); if(o){ anchor={x:o.x+59, y:o.y+150}; juice(o); } }
  if(st.s==='joker'){ const jel = $$(me?'#me-jokers .jk':'#opp-jokers .jk')[st.j]; if(jel){ jel.classList.remove('trig'); void jel.offsetWidth; jel.classList.add('trig'); if(st.i==null){ const c=elCenter(jel); anchor={x:c.x,y:c.y+50}; } } }
  if(st.s==='comp'){ const cs=$$(`${me?'#comps-me':'#comps-opp'} .cslot:not(.empty)`)[st.k]; if(cs){ cs.classList.remove('cast'); void cs.offsetWidth; cs.classList.add('cast'); if(st.i==null){ const c=elCenter(cs); anchor={x:c.x,y:c.y-70}; } } }
  if(st.s==='hero'){ const c=heroPos(side); anchor={x:c.x,y:c.y-140}; }
  if(st.s==='field'){ const fe=$('#fieldcard'); if(fe){ fe.classList.remove('trig'); void fe.offsetWidth; fe.classList.add('trig'); if(st.i==null){ const c=elCenter(fe); anchor={x:c.x,y:c.y+60}; } } }
  anchor = anchor||{x:800,y:300};
  if(st.c){ chips+=st.c; cE.textContent=chips; bump(cE); floatText(anchor.x,anchor.y,'+'+st.c,'c'); SFX.chip(k); }
  if(st.m){ mult+=st.m; mE.textContent=+mult.toFixed(2); bump(mE); floatText(anchor.x,anchor.y-(st.c?32:0),'+'+st.m+' Mult','m'); SFX.mult(k); }
  if(st.x){ mult*=st.x; mE.textContent=+mult.toFixed(2); bump(mE); floatText(anchor.x,anchor.y,'×'+st.x+' Mult','x'); SFX.xmult(); FX.burst(anchor.x,anchor.y,'#ff5ad1',14,{sp:4}); }
  if(st.g){ floatText(anchor.x,anchor.y,'+'+st.g+' coins','g'); SFX.coin(); }
  if(st.txt) floatText(anchor.x,anchor.y-60,st.txt,'g');
  k++; await sleep(dt);
 }
 const tot = pk.total;
 await tween(Math.min(900,300+tot/4), e=>{ tE.textContent='= '+Math.floor(tot*e).toLocaleString('en-US'); });
 tE.textContent='= '+tot.toLocaleString('en-US'); if(tot>=600){ tE.classList.add('fire'); BG.pulse(); } if(tot>=1500){ tE.classList.add('inferno'); shakeStage(6); } bump(tE);
 const c=elCenter(tE); FX.burst(c.x,c.y,['#ffbe3b','#ff5a3c','#fff'],tot>=600?50:20,{sp:7});
 await sleep(420);
}

/* ---------- clash animation ---------- */
function banner(txt, col='#fff', ms=1100){ const b=$('#banner'); b.textContent=txt; b.style.color=col; b.classList.add('on'); return sleep(ms).then(()=>b.classList.remove('on')); }
function updateHP(side, hp){ const box=side===M.view?$('#hp-me'):$('#hp-opp'); const bar=box&&box.querySelector('.hp'); if(!bar) return; const H=M.players[side].hero; const p=Math.max(0,hp)/H.maxHp; bar.querySelector('.val').style.width=p*100+'%'; bar.querySelector('.lag').style.width=p*100+'%'; bar.className='hp '+(p<.25?'crit':p<.5?'low':''); bar.querySelector('span').textContent=`${Math.max(0,Math.round(hp))} / ${H.maxHp}`; }
async function animateClash(res, pk){
 const disp = M.players.map(P=>P.hero.hp);
 const slot = s => s===M.view? $('#hero-me') : $('#hero-opp');
 for(const e of res.ev){
  if(e.t==='status'){ const c=heroPos(e.side); floatText(c.x,c.y-160,ST_INFO[e.k].n+'!','m'); SFX.trap(); await sleep(300); }
  if(e.t==='shield'){ const s=slot(e.side); s.classList.add('shielded'); const c=heroPos(e.side); floatText(c.x,c.y-170,`Shield ${e.amt}`,'c'); SFX.trap(); await sleep(450); }
  if(e.t==='trap'){ SFX.trap(); await banner(`Trap: ${MAG[e.id].n}!`, '#ff5ad1', 900); if(M.players[e.side].ctrl==='human') Meta.track('trap'); renderHP(); }
  if(e.t==='seal'){ SFX.trap(); await banner(`${e.name} ${e.what==='cards'?'will be':'is'} sealed!`, '#c060ff', 800); renderJokers(); renderComps(); }
  if(e.t==='banish'){ SFX.whoosh(); await banner(`${e.name} is banished!`, '#b27cff', 800); renderComps(); renderTray(); }
  if(e.t==='stealj'){ SFX.coin(); await banner(`${M.players[e.side].name} steals ${e.name}!`, '#ffbe3b', 900); renderJokers(); }
  if(e.t==='atk'){
   if(e.def || (e.dmg<=0 && e.base<=0)) continue;
   const a=slot(e.side), d=slot(1-e.side); const ac=heroPos(e.side), dc=heroPos(1-e.side);
   const el = pk[e.side].el; const col = el!=null? EL[el].c : '#ffffff';
   if(e.rel===1){ floatText(dc.x,dc.y-190,'Super effective!','g'); if(M.players[e.side].ctrl==='human') Meta.track('adv'); }
   if(e.rel===-1) floatText(dc.x,dc.y-190,'Not very effective…','m');
   a.classList.remove('lunge-me','lunge-opp'); void a.offsetWidth; a.classList.add(e.side===M.view?'lunge-me':'lunge-opp'); SFX.whoosh();
   await FX.trail(ac.x+(e.side===M.view?60:-60),ac.y-40,dc.x,dc.y-40,col,420);
   d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit');
   SFX.hit(e.dmg>500); FX.burst(dc.x,dc.y-40,[col,'#fff'],e.dmg>500?60:30,{sp:9}); FX.ring(dc.x,dc.y-40,col,40);
   if(e.dmg>350) shakeStage();
   floatText(dc.x,dc.y-100,'-'+e.dmg,'d');
   if(e.mods.length) floatText(dc.x,dc.y-30,e.mods.map(m=>m.n+(m.x?' ×'+m.x:m.p?' '+(m.p>0?'+':'')+m.p:'')).join(' · '),'g');
   disp[1-e.side]-=e.dmg; updateHP(1-e.side, disp[1-e.side]);
   if(M.players[e.side].ctrl==='human' && e.dmg>=1500) Meta.track('bigdmg');
   await sleep(560);
  }
  if(e.t==='reflect'){ const c=heroPos(1-e.from); disp[1-e.from]-=e.amt; updateHP(1-e.from,disp[1-e.from]); floatText(c.x,c.y-110,`-${e.amt} (${e.src})`,'m'); const t=slot(1-e.from); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); SFX.hit(false); await sleep(450); }
  if(e.t==='burn'){ const c=heroPos(e.side); disp[e.side]-=e.amt; updateHP(e.side,disp[e.side]); floatText(c.x,c.y-110,`-${e.amt} Burn`,'m'); FX.burst(c.x,c.y,['#ff9a3c','#ffd23f'],20,{sp:4,up:5}); SFX.hit(false); await sleep(380); }
  if(e.t==='heal'){ const c=heroPos(e.side); disp[e.side]+=e.amt; updateHP(e.side,Math.min(M.players[e.side].hero.maxHp,disp[e.side])); floatText(c.x,c.y-120,'+'+e.amt+' HP','h'); SFX.heal(); FX.burst(c.x,c.y-40,['#7dffad','#fff'],16,{sp:3,up:4}); await sleep(380); }
  if(e.t==='steal'){ await banner(`${M.players[e.to].name} steals 5 coins!`, '#ffbe3b', 900); }
  if(e.t==='revive'){ disp[e.side]=e.hp; updateHP(e.side,e.hp); const c=heroPos(e.side); FX.burst(c.x,c.y-40,['#ffd166','#ff5a36','#fff'],70,{sp:10}); SFX.evolve(); await banner('Rebirth Flame!', '#ffd166', 1200); }
 }
 $$('.hero-slot').forEach(s=>s.classList.remove('shielded'));
}

/* ---------- artifacts wear out ---------- */
async function wearJokers(){
 for(const [s,P] of M.players.entries()){ for(const j of P.jokers) if(!j.stolen) j.life=(j.life??jlife(j.id))-1;
  const broken=P.jokers.filter(j=>j.life<=0); if(!broken.length) continue;
  for(const j of broken){ const el=$$(s===M.view?'#me-jokers .jk':'#opp-jokers .jk')[P.jokers.indexOf(j)]; if(el){ const c=elCenter(el); FX.burst(c.x,c.y,['#c9ced6','#fff','#8a7a6a'],30,{sp:6}); el.classList.add('breaking'); } SFX.hit(false); }
  await sleep(500); P.jokers=P.jokers.filter(j=>j.life>0); renderJokers();
  if(s===M.view) toast(`${broken.map(j=>JOKER[j.id].n).join(', ')} wore out!`); }
}
/* ---------- round ---------- */
const JLIFE = {com:4, unc:5, rare:6, leg:7}, JLIFE_RUN = {com:2, unc:3, rare:3, leg:4};
function jlife(id){ return (M&&M.cfg.noShop?JLIFE_RUN:JLIFE)[JOKER[id].r]; }
function prepRound(P){
 P.jokers.forEach(j=>{ if(j.life==null) j.life=jlife(j.id); });
 P.played=[]; P.spellsCast=0; P.pend=PEND0(); P.skillUsed={}; P.summoned=false;
 P.deck.forEach(c=>c.lock=false);
 const H=P.hero.id, comps=COMPS(P);
 P.handSize = 8 + (hasV(P,'brush')?1:0) + (P.jokers.some(j=>j.id==='riese'&&jokerOn(P,j))?1:0) + (H==='ranger'?1:0) - (M.rule==='small'?2:0);
 P.discards = M.training&&P.ctrl==='human'?99 : (M.rule==='needle'&&P.ctrl==='human'?1:3) + (hasV(P,'wasteful')?1:0) + comps.reduce((s,m)=>s+(m.id==='wellotter'?(m.evo?2:1):0),0);
 P.energyMax = Math.min(M.round+1,3) + (H==='witch'?1:0) + comps.reduce((s,m)=>s+(m.id==='zappi'?(m.evo?2:1):0)+(m.sigil==='blue'?1:0),0) + (P.jokers.some(j=>j.id==='magier'&&jokerOn(P,j))?1:0) + (M.rule==='energy'?2:0) + (hasV(P,'grabber')?1:0) + (M.field==='library'?1:0);
 P.energy = P.energyMax + (P.defBonus||0); P.defBonus=0;
 comps.forEach(m=>{ if(m.sigil==='gold') P.coins+=3; if(m.sigil==='purple') giveMagic(P, pick(TAROTS()), false); });
 P.draw = shuffle(P.deck.slice()); P.hand=[];
 if(P.magic.length<magicSlots(P) && M.round%2===1){ const sp=P.magicPool.filter(id=>'zf'.includes(MAG[id].k)); if(sp.length) P.magic.push(pick(sp)); }
 if(P.ctrl==='bot'){ const hpP=P.hero.hp/P.hero.maxHp; P.stance = (hpP<.35 && rnd()<(P.diff==='leicht'?.2:.45)) || rnd()<.08 ? 'def' : 'atk'; } else P.stance='atk';
}
function lockCards(P){ if(P.sealCards>0){ const free=shuffle(P.hand.slice()).slice(0,Math.min(2,P.hand.length)); free.forEach(c=>{ c.lock=true; const o=cvGet('c'+c.id); if(o) o.el.classList.add('locked'); }); P.sealCards=0; } }
async function playRound(){
 M.round++; M.sel=new Set(); hidePopup(); M.phase='plan';
 if(M.cfg.chaos){ const r=pick(DAILY_RULES.filter(r=>['flush2','energy','small','type2'].includes(r.k))); M.rule=r.k; M.chaosRule=r; }
 M.field = pickField(M.round);
 M.players.forEach(P=>prepRound(P));
 cvClear(); renderAll(); await banner(`Round ${M.round}`, '#ffd23f', 800);
 await showField();
 if(M.cfg.chaos){ await banner(M.chaosRule.n, '#00e1c4', 900); toast(M.chaosRule.d); }
 const V=VP(), O=OP();
 if(M.ctrl[1-M.view]!=='remote'){ await drawTo(O,O.handSize,false); lockCards(O); }
 M.oppHandN = M.ctrl[1-M.view]==='remote'? (M.remoteHandN||8) : O.hand.length;
 await drawTo(V, V.handSize, true); lockCards(V); renderAll();
 const pk=[null,null];
 if(M.mode==='hotseat'){
  pk[M.view] = await humanTurn(M.view); await sleep(400);
  await passDevice(1-M.view);
  pk[M.view] = await humanTurn(M.view); await sleep(300);
  await passDevice(0, true);
 } else {
  pk[0] = await humanTurn(0); await sleep(250);
  if(M.ctrl[1]==='bot'){ setButtons(false); $('#s-hand').textContent=`${OP().name} is thinking…`; pk[1] = await botTurn(1, true); }
  else if(M.ctrl[1]==='remote'){ setButtons(false); $('#s-hand').textContent=`Waiting for ${OP().name}…`; Net.sendPkg(M.round, pk[0]); pk[1] = await Net.waitPkg(M.round); if(!M||!pk[1]) return; applyRemotePub(pk[1].pub); }
 }
 if(!M) return;
 M.phase='show'; renderAll();
 for(const id of [...CV.keys()]) if(!pk[M.view].cards.some(c=>'c'+c.id===id)) cvKill(id);
 const me=M.view, op=1-M.view;
 await bringCards(me, pk[me]); await animateScore(me, pk[me]); await sendCardsAway(me, pk[me]);
 await bringCards(op, pk[op]); await animateScore(op, pk[op]); await sendCardsAway(op, pk[op]);
 for(const s of [0,1]) for(const id of pk[s].shatter){ const P=M.players[s]; const k=P.deck.findIndex(c=>c.id===id); if(k>=0){ P.deck.splice(k,1); const c=heroPos(s); floatText(c.x,c.y-60,'Glass shattered!','c'); } }
 for(const s of [0,1]) if(M.players[s].ctrl==='human'){ const h=pk[s].hk; if(h==='flush'||h==='sf') Meta.track('flush'); if(h==='str'||h==='sf') Meta.track('str'); if(h==='full') Meta.track('full'); }
 const res = resolveClash(M.players, pk, {round:M.round, rule:M.rule, training:M.training, field:M.field});
 await animateClash(res, pk);
 M.players.forEach((P,i)=>{ P.hero.hp=Math.min(P.hero.maxHp,res.hp[i]); if(pk[i].stance==='def') P.defBonus=1; });
 for(const e of res.ev) if(e.t==='steal'){ M.players[e.to].coins+=5; M.players[e.from].coins=Math.max(0,M.players[e.from].coins-5); }
 for(let i=0;i<2;i++){ if((pk[i].fx||{}).sealCards) M.players[1-i].sealCards=2; }
 if(res.winner>=0){ const W=M.players[res.winner], L=M.players[1-res.winner]; W.clashWins++; COMPS(W).forEach(m=>m.wins++); W.lostLast=false; L.lostLast=true;
  await banner(`${W.name} wins the clash!`, res.winner===M.view||M.mode==='hotseat'?'#7dffad':'#ff9a8f', 900); }
 else await banner('Tied clash!', '#fff', 700);
 for(const s of [0,1]){ const P=M.players[s]; for(const m of COMPS(P)){ if(!m.evo && m.wins>=2){ m.evo=true; renderComps(); const el=$(`${s===M.view?'#comps-me':'#comps-opp'} [data-comp="${P.team.indexOf(m)}"]`); const c=el?elCenter(el):heroPos(s); SFX.evolve(); FX.burst(c.x,c.y,[EL[BEAST[m.id].el].c,'#fff','#ffe680'],80,{sp:10,up:5}); if(el) el.classList.add('evolve'); await banner(`${BEAST[m.id].n} evolves into ${BEAST[m.id].evo}!`, EL[BEAST[m.id].el].c, 1400); if(P.ctrl==='human') Meta.track('evolve'); } } }
 M.players.forEach((P,i)=>{ let g=4 + (res.winner===i?2:0) + Math.min(hasV(P,'seed')?8:4,Math.floor(P.coins/5)) + (M.field==='goldmine'?4:0) + (P.jokers.some(j=>j.id==='banker'&&jokerOn(P,j))?3:0) + (pk[i].coins||0); P.coins+=g; P._gain=g; });
 M.phase='done';
 if(!M.cfg.noShop) await wearJokers();
 renderAll();
 const dead = M.players.map(P=>P.hero.hp<=0);
 if(dead[0]||dead[1]){ const w = dead[0]&&dead[1]? (M.players[0].hero.hp>M.players[1].hero.hp?0:M.players[1].hero.hp>M.players[0].hero.hp?1:-1) : dead[0]?1:0; return endMatch(w); }
 M.players.forEach(P=>{ P.hand=[]; }); cvClear();
 if(M.cfg.noShop){ }
 else if(M.mode==='hotseat'){ await passDevice(0); await shopPhase(0); await passDevice(1); await shopPhase(1); await passDevice(0,true); }
 else { if(M.ctrl[1]==='bot') botShop(M.players[1]); await shopPhase(0); }
 if(M.ctrl[1]==='remote'){ Net.sendReady(M.round, pubOf(M.players[0])); $('#s-hand').textContent='Waiting for opponent…'; const pub=await Net.waitReady(M.round); if(!M) return; applyRemotePub(pub); }
 return 'next';
}
function applyRemotePub(pub){ const R=M.players[1]; if(!pub) return; const num=(v,d)=>Number.isFinite(+v)?+v:d;
 if(pub.hero && HERO[pub.hero.id]){ const mx=Math.min(20000,Math.max(1,num(pub.hero.maxHp,R.hero.maxHp))); R.hero={id:pub.hero.id, maxHp:mx, hp:Math.min(mx,num(pub.hero.hp,mx)), revived:!!pub.hero.revived}; }
 if(Array.isArray(pub.team)) R.team = pub.team.slice(0,3).filter(m=>BEAST[m.id]).map(m=>({id:m.id, evo:!!m.evo, shiny:!!m.shiny, wins:num(m.wins,0), sigil:SIGILS[m.sigil]?m.sigil:null, sealed:num(m.sealed,0)}));
 R.comps = (pub.comps||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<R.team.length).slice(0,3);
 Object.assign(R,{name:String(pub.name||'Opponent').slice(0,20), jokers:(pub.jokers||[]).filter(j=>JOKER[j.id]).slice(0,6).map(j=>({id:j.id,ed:EDITIONS[j.ed]?j.ed:null,sealed:num(j.sealed,0)})), traps:(pub.traps||[]).filter(t=>MAG[t]).slice(0,2), clashWins:num(pub.clashWins,0), back:BACKS.some(b=>b.id===pub.back)?pub.back:'klassik', sealCards:num(pub.sealCards,0)});
 R.status={}; for(const k of Object.keys(ST_INFO)) if(pub.status&&pub.status[k]>0) R.status[k]=Math.min(9,num(pub.status[k],0)); if(pub.status&&pub.status.burnAmt) R.status.burnAmt=Math.min(300,num(pub.status.burnAmt,80));
 R.magic=Array(Math.min(4,num(pub.magicN,0))).fill('trank'); M.remoteHandN=Math.min(12,num(pub.handN,8)); }

/* ---------- pass the device (local 2 players) ---------- */
function passDevice(side, silent){
 return new Promise(res=>{
  M.view=side; cvClear(); $('#hero-me').dataset.k=''; $('#hero-opp').dataset.k=''; $('#scene').dataset.k='';
  if(silent){ renderAll(); res(); return; }
  const c=$('#cover'); c.innerHTML=`<div><h2>${esc(M.players[side].name)}'s turn</h2><p style="font-size:20px;color:#bcd">The other player, please look away.</p><button class="btn big blue" style="width:340px" id="cv-go">I'm ready</button></div>`;
  c.classList.add('on'); $('#cv-go').onclick=()=>{ c.classList.remove('on'); renderAll(); M.players[side].hand.forEach(cd=>cvMake('c'+cd.id,cd,M.players[side].back,1470,740,true)); layoutHand(); M.oppHandN=M.players[1-side].hand.length; renderAll(); res(); };
 });
}

/* ---------- shop ---------- */
function shopItems(P, extra=0){
 const pool = P.jokerPool.filter(id=>!P.jokers.some(j=>j.id===id));
 const items=[];
 const wr = id => ({com:6,unc:3,rare:1.2,leg:.5})[JOKER[id].r];
 const pickJ = ()=>{ let tot=pool.reduce((s,id)=>s+wr(id),0), r=rnd()*tot; for(const id of pool){ r-=wr(id); if(r<=0) return id; } return pool[0]; };
 for(let i=0;i<2 && pool.length;i++){ const id=pickJ(); pool.splice(pool.indexOf(id),1); const ed = rnd()<.12? pick(['foil','holo','poly']) : null; items.push({t:'joker', id, ed, p:JOKER[id].p+(ed?2:0)+extra}); }
 const sp = P.magicPool.filter(id=>'zf'.includes(MAG[id].k)); const tp = MAGIC.filter(m=>m.k==='t'||m.k==='x').map(m=>m.id); const pl = MAGIC.filter(m=>m.k==='p').map(m=>m.id);
 items.push({t:'magic', id:pick(sp), p:3+extra}); items.push({t:'magic', id:pick(tp), p:3+extra}); items.push({t:'magic', id:pick(pl), p:3+extra});
 items.push({t:'heal', p:4+extra});
 return items;
}
function shopItemHTML(it, P){
 if(it.t==='joker') return jokerHTML({id:it.id,ed:it.ed});
 if(it.t==='magic') return magicHTML(it.id);
 if(it.t==='heal') return `<div class="lvl-card heal-card"><div class="pl"></div>Healing Herb<br><small>+300 HP to your hero</small></div>`;
 if(it.t==='bigheal') return `<div class="lvl-card heal-card"><div class="pl"></div>Great Tonic<br><small>Heal 35% of your hero's HP</small></div>`;
 if(it.t==='sigil') return `<div class="lvl-card sigil-card" style="--sc:${SIGILS[it.id].c}"><div class="pl"></div>${esc(SIGILS[it.id].n)}<br><small>${esc(SIGILS[it.id].d)}</small></div>`;
 if(it.t==='remove') return `<div class="lvl-card" style="filter:hue-rotate(200deg)"><div class="pl"></div>Card Burn<br><small>Remove your 3 lowest cards</small></div>`;
 return '';
}
function buyItem(it, P){
 if(it.t==='joker'){ if(P.jokers.length>=jokerSlots(P)){ toast('Your artifact slots are full! Sell one first.'); SFX.bad(); return false; } P.jokers.push({id:it.id, ed:it.ed}); if(P.jokers.length>=5) Meta.track('joker5'); }
 if(it.t==='magic'){ if(P.magic.length>=magicSlots(P)){ toast('Your item slots are full!'); SFX.bad(); return false; } P.magic.push(it.id); }
 if(it.t==='heal'){ P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+300); }
 if(it.t==='bigheal'){ P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+Math.round(P.hero.maxHp*.35)); }
 if(it.t==='sigil'){ const free=P.team.filter(m=>!m.sigil); const m=(free.length?free:P.team)[0]; if(!m) return false; m.sigil=it.id; toast(`${BEAST[m.id].n} now carries the ${SIGILS[it.id].n}`); }
 if(it.t==='remove'){ P.deck.sort((a,b)=>a.r-b.r); P.deck.splice(0,3); toast('3 lowest cards removed from your deck'); }
 return true;
}
function shopPhase(side){
 return new Promise(res=>{
  M.inShop=true; const P=M.players[side]; let items=shopItems(P), reroll=2; const sh=$('#shop'); const free=P.hero.id==='gambler';
  const draw=()=>{ renderAll();
   sh.innerHTML=`<div class="sh-l"><h2>SHOP</h2><div style="font:700 26px var(--px);color:var(--gold)"><svg class="svgi"><use href="#i-coin"/></svg> ${P.coins} coins</div><div style="font-size:14px;color:var(--dim)">+${P._gain||0} this round (incl. interest)</div><button class="btn blue" id="sh-re">Reroll (${free?'free':reroll})</button><button class="btn red big" id="sh-go" style="font-size:24px">Next round</button><div style="font-size:13px;color:var(--dim)">Tip: click your artifacts at the top to sell them.</div></div>
   <div class="sh-items">${items.map((it,i)=>`<div class="si ${it.sold?'sold':''}">${shopItemHTML(it,P)}<div class="pr">${it.p} $</div><button class="btn tiny gold" data-buy="${i}" ${P.coins<it.p||it.sold?'disabled':''}>Buy</button></div>`).join('')}</div>`;
   $('#sh-re').disabled = !free && P.coins<reroll;
   $('#sh-re').onclick=()=>{ if(!free){ if(P.coins<reroll) return; P.coins-=reroll; reroll++; } items=shopItems(P); SFX.card(); draw(); };
   $('#sh-go').onclick=()=>{ sh.classList.remove('on'); M.inShop=false; hidePopup(); SFX.whoosh(); setTimeout(res,350); };
   $$('[data-buy]',sh).forEach(b=>b.onclick=()=>{ const it=items[+b.dataset.buy]; if(P.coins<it.p||it.sold) return; if(!buyItem(it,P)) return; P.coins-=it.p; it.sold=true; SFX.buy(); const c=elCenter(b); FX.burst(c.x,c.y,['#ffbe3b','#fff'],20,{sp:5}); draw(); });
  };
  draw(); setTimeout(()=>sh.classList.add('on'),50);
  $('#me-jokers').onclick=e=>{ if(!M||!M.inShop) return; const j=e.target.closest('.jk'); if(!j) return; const i=+j.dataset.idx; const jo=P.jokers[i]; if(!jo) return; const val=Math.max(1,Math.floor(JOKER[jo.id].p/2));
   showPopup(j,`<div class="pt">${esc(JOKER[jo.id].n)}</div><div class="pd">Sell for ${val} coins?</div><div class="pb"><button class="btn small gold" id="pp-sell">Sell</button><button class="btn small" id="pp-x">Keep</button></div>`);
   $('#pp-x').onclick=hidePopup; $('#pp-sell').onclick=()=>{ P.jokers.splice(i,1); P.coins+=val; SFX.coin(); hidePopup(); draw(); }; };
 });
}
function botShop(P){
 P.vouchers=P.vouchers||[]; if(P.coins>=12 && rnd()<.35){ const vs=VOUCHERS.filter(v=>!P.vouchers.includes(v.id)&&!['telescope','hone','overstock','rerolls','clearance'].includes(v.id)); if(vs.length){ const v=pick(vs); P.coins-=v.p; P.vouchers.push(v.id); } }
 if(P.coins>=8 && rnd()<.3){ P.coins-=4; const c={id:CARD_ID++, r:2+ri(13), s:ri(4), enh:null, seal:null, ed:pick(['foil','holo','poly'])}; P.deck.push(c); }
 const items=shopItems(P).filter(it=>it.t==='joker').sort((a,b)=>b.p-a.p);
 for(const it of items){ if(P.coins>=it.p+(P.diff==='schwer'?0:2) && P.jokers.length<jokerSlots(P)){ P.coins-=it.p; P.jokers.push({id:it.id,ed:it.ed}); } }
 if(P.coins>=3 && rnd()<.6){ const hk=pick(['pair','two','three','flush','str']); P.coins-=3; P.levels[hk]=(P.levels[hk]||1)+1; }
 if(P.hero.hp<P.hero.maxHp*.4 && P.coins>=4){ P.coins-=4; P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+300); }
 if(P.magic.length<magicSlots(P) && P.coins>=3){ P.coins-=3; P.magic.push(pick(P.magicPool.filter(id=>'zf'.includes(MAG[id].k)))); }
}

/* ---------- start / end ---------- */
async function startMatch(cfg){
 RNG = mulberry(cfg.seed || (Date.now()^(Math.random()*1e9)));
 const P0 = cfg.carry || newPlayer({...cfg.me, ctrl:'human', jokerPool:Meta.pool('jokers'), magicPool:Meta.pool('magic')});
 if(cfg.carry){ P0.traps=[]; P0.lostLast=false; P0.defBonus=0; P0.comps=[]; P0.status={}; P0.sealCards=0; P0.hero.revived=false; P0.team.forEach(m=>{ m.sealed=0; }); P0.jokers.forEach(j=>j.sealed=0); }
 const P1 = newPlayer({...cfg.opp, ctrl:cfg.ctrl[1], diff:cfg.diff, hpMul:(cfg.opp.hpMul||1)*(cfg.rule==='wall'?2:1)});
 M = {mode:cfg.mode, diff:cfg.diff, rule:cfg.rule||null, round:0, players:[P0,P1], view:0, ctrl:cfg.ctrl, sel:new Set(), input:false, training:!!cfg.training, cfg, oppHandN:0, inShop:false, phase:null};
 if(cfg.rule==='allglas') for(const P of M.players) P.deck.forEach(c=>c.enh='glas');
 if(cfg.rule==='rich') P0.coins=15;
 if(cfg.rule==='jokers') for(const P of M.players) for(let i=0;i<2;i++) P.jokers.push({id:pick(START_JOKERS.filter(id=>!P.jokers.some(j=>j.id===id))),ed:null});
 if(cfg.oppJokers) for(let i=0;i<cfg.oppJokers && P1.jokers.length<5;i++){ const pool=JOKERS.filter(j=>!P1.jokers.some(x=>x.id===j.id)).map(j=>j.id); P1.jokers.push({id:pick(pool),ed:rnd()<.2?pick(['foil','holo','poly']):null}); }
 if(cfg.oppLevels) for(let i=0;i<cfg.oppLevels;i++){ const hk=pick(['pair','two','three','flush','str','full']); P1.levels[hk]=(P1.levels[hk]||1)+1; }
 if(M.training){ P1.hero.maxHp=P1.hero.hp=99999; P0.coins=99; }
 $('#s-mode').textContent = cfg.title || 'Battle';
 $('#b-hint').classList.toggle('on', M.training || cfg.diff==='leicht');
 $('#b-menu').textContent = M.training?'Quit':'Give up';
 $('#cover').classList.remove('on'); $('#shop').classList.remove('on');
 Meta.show('match'); SFX.mood(/boss/i.test(cfg.title||'')?'boss':'battle'); BG.set((TABLES.find(t=>t.id===Meta.S.equip.table)||TABLES[0]).c);
 $('#hero-me').dataset.k=''; $('#hero-opp').dataset.k=''; $('#scene').dataset.k='';
 renderAll(); await sleep(300);
 await banner(`${P0.name} vs ${P1.name}`, '#fff', 1100);
 if(cfg.rule && cfg.ruleName) await banner(cfg.ruleName, '#ff5ad1', 1400);
 const myMatch = M;
 while(M===myMatch){ const r = await playRound(); if(r!=='next') break; }
}
async function endMatch(w){
 const m=M; M.input=false; setButtons(false);
 const P0=m.players[0];
 P0.jokers = P0.jokers.filter(j=>!j.stolen); if(P0.lostJokers){ P0.jokers.push(...P0.lostJokers); P0.lostJokers=null; } P0.jokers.forEach(j=>{ j.sealed=0; });
 const meWon = w===0, draw = w<0;
 if(m.mode!=='hotseat'){ meWon? SFX.win() : SFX.lose(); if(meWon) FX.confetti(); } else { SFX.win(); FX.confetti(); }
 const loser = w>=0? (w===0?$('#hero-opp'):$('#hero-me')) : null; if(loser) loser.classList.add('faint');
 await sleep(900); if(loser) loser.classList.remove('faint');
 const result = {won:meWon, draw, mode:m.mode, diff:m.diff, rounds:m.round, player:P0, winnerName: w>=0?m.players[w].name:null};
 if(m.mode==='online') Net.leave();
 M=null; cvClear();
 if(m.cfg.onEnd) m.cfg.onEnd(result); else Meta.onMatchEnd(result, m.cfg);
}
$('#b-menu').onclick=()=>{ if(!M) return; Meta.modal(M.training?'Quit training?':'Give up?', M.training?'You go back to the menu.':'The battle will count as a loss.', [{t:M.training?'Quit':'Give up',c:'red',f:()=>{ const m=M; if(m.mode==='online') Net.leave(); M=null; cvClear(); $('#shop').classList.remove('on'); hidePopup(); if(m.training) Meta.show('modes'); else { const r={won:false,draw:false,mode:m.mode,diff:m.diff,rounds:m.round,player:m.players[0],gaveUp:true}; if(m.cfg.onEnd) m.cfg.onEnd(r); else Meta.onMatchEnd(r, m.cfg); } }},{t:'Keep playing',c:'blue'}]); };
$('#b-help').onclick=()=>Meta.helpModal();

/* ---------- V8: field cards ---------- */
let FSEED = 0;
function pickField(round){ if(!M.fseed) M.fseed = M.mode==='online'? 7 : 1+Math.floor(Math.random()*1e6); const h=hashStr(M.fseed+':'+round); return FIELDS[h%FIELDS.length].id; }
function fieldHTML(id){ const F=FIELD[id]; if(!F) return ''; const em = F.el!=null? `<svg class="fc-em"><use href="#el${F.el}"/></svg>` : `<svg class="fc-em" viewBox="0 0 24 24">${EMB[({colosseum:'trident',cathedral:'crown',casino:'coin',mirrors:'echo',mist:'eye',meadow:'paw',graveyard:'skull',fortress:'shield',library:'book',goldmine:'coin',blizzard:'snow',swamp:'thorn',eclipse:'eye',carnival:'dice'})[id]]||EMB.star}</svg>`;
 return `<div class="fieldcard" id="fieldcard" style="--fc:${F.c}" data-tipk="field"><div class="fc-top">FIELD</div><div class="fc-art">${em}</div><div class="fc-n">${esc(F.n)}</div></div>`; }
function fieldBG(F){ const h=F.c.replace('#',''); const c=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255); BG.set([c.map(v=>v*.45), c.map(v=>Math.min(1,v*.85+.05)), c.map(v=>v*.18)]); BG.pulse(); }
async function showField(){ const F=FIELD[M.field]; if(!F) return; fieldBG(F); const host=$('#fieldslot'); if(!host) return;
 host.innerHTML=fieldHTML(M.field); const fe=$('#fieldcard'); fe.classList.add('enter'); SFX.card(); await sleep(350);
 toast(`Field: ${F.n} — ${F.d.replace(/<[^>]+>/g,'')}`); }
