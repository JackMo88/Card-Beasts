/* ===================== CARD BEASTS – BALATRO-STYLE SHOP (V8) ===================== */
'use strict';

const EDS = ['foil','holo','poly'];
function edChance(P){ return hasV(P,'hone') ? .36 : .12; }
function priceOf(P, base){ return Math.max(1, base - (hasV(P,'clearance')?1:0)); }

/* ---------- what is for sale ---------- */
function shopCards(P, extra=0){
 const pool = P.jokerPool.filter(id=>!P.jokers.some(j=>j.id===id));
 const wr = id => ({com:6,unc:3,rare:1.2,leg:.5})[JOKER[id].r];
 const pickJ = ()=>{ let tot=pool.reduce((s,id)=>s+wr(id),0), r=rnd()*tot; for(const id of pool){ r-=wr(id); if(r<=0) return id; } return pool[0]; };
 const items=[]; const nJ = 2 + (hasV(P,'overstock')?1:0);
 for(let i=0;i<nJ && pool.length;i++){ const id=pickJ(); pool.splice(pool.indexOf(id),1); const ed = rnd()<edChance(P)? pick(EDS) : null; items.push({t:'joker', id, ed, p:priceOf(P, JOKER[id].p+(ed?2:0)+extra)}); }
 const sp = P.magicPool.filter(id=>'zf'.includes(MAG[id].k)); const tp = MAGIC.filter(m=>m.k==='t'||m.k==='x').map(m=>m.id); const pl = MAGIC.filter(m=>m.k==='p').map(m=>m.id);
 items.push({t:'magic', id:pick(rnd()<.5?sp:tp), p:priceOf(P,3+extra)});
 items.push({t:'magic', id:pick(pl), p:priceOf(P,3+extra)});
 return items;
}
function shopLower(P, extra=0){
 const vs = VOUCHERS.filter(v=>!hasV(P,v.id));
 const v = vs.length? {t:'voucher', id:pick(vs).id} : null; if(v) v.p = priceOf(P, VOUCHER[v.id].p+extra);
 const packs = shuffle(BPACKS.slice()).slice(0,2).map(b=>({t:'pack', id:b.id, p:priceOf(P,b.p+extra)}));
 return {v, packs};
}
// kept for bots and old callers
function shopItems(P, extra=0){ return shopCards(P, extra); }

/* ---------- art ---------- */
function voucherHTML(id){ const v=VOUCHER[id]; return `<div class="voucher" data-vtip="${id}"><div class="v-rim"></div><div class="v-badge"><svg viewBox="0 0 24 24">${EMB[v.emb]||EMB.star}</svg></div><div class="v-n">${esc(v.n)}</div><div class="v-t">VOUCHER</div></div>`; }
function packHTML(id){ const b=BPACK[id]; return `<div class="bpack" style="--p1:${b.c1};--p2:${b.c2}" data-ptip="${id}"><div class="bp-crimp t"></div><div class="bp-body"><div class="bp-shine"></div><div class="bp-emb"><svg viewBox="0 0 24 24">${EMB[b.emb]||EMB.star}</svg></div><div class="bp-n">${esc(b.n)}</div></div><div class="bp-crimp b"></div></div>`; }
function pcardHTML(cd){ const url=(window.PX&&PX.face)?PX.face(cd):''; return `<div class="pcard ${cd.ed?'ed-'+cd.ed:''}"><div class="pface" style="background-image:url('${url}')"></div>${cd.ed?'<div class="edsh"></div>':''}${cd.ed?`<div class="edtag">${({foil:'Foil',holo:'Holo',poly:'Poly'})[cd.ed]}</div>`:''}</div>`; }
function itemHTML(it, P){
 if(it.t==='voucher') return voucherHTML(it.id);
 if(it.t==='pack') return packHTML(it.id);
 if(it.t==='heal'||it.t==='bigheal'||it.t==='sigil'||it.t==='remove'){
  const T={heal:['Healing Herb','+300 HP to your hero','heart','#2fb35c'], bigheal:['Great Tonic','Heal 35% of your hero\'s HP','heart','#21a35c'], remove:['Card Burn','Remove your 3 lowest cards','skull','#c8402e']}[it.t] || [SIGILS[it.id].n, SIGILS[it.id].d, 'paw', SIGILS[it.id].c];
  return `<div class="svc" style="--sc:${T[3]}"><div class="svc-emb"><svg viewBox="0 0 24 24">${EMB[T[2]]}</svg></div><div class="svc-n">${esc(T[0])}</div><div class="svc-d">${esc(T[1])}</div></div>`; }
 return shopItemHTML(it, P);
}
function itemName(it){ return it.t==='joker'?JOKER[it.id].n : it.t==='magic'?MAG[it.id].n : it.t==='voucher'?VOUCHER[it.id].n : it.t==='pack'?BPACK[it.id].n : ({heal:'Healing Herb',bigheal:'Great Tonic',remove:'Card Burn'})[it.t] || (SIGILS[it.id]||{}).n || ''; }

/* ---------- pack opening ---------- */
function packOptions(P, id){
 const b=BPACK[id]; const n=b.show;
 if(id==='arcana') return shuffle(MAGIC.filter(m=>m.k==='t'||m.k==='x').map(m=>m.id)).slice(0,n).map(x=>({t:'magic', id:x}));
 if(id==='spell') return shuffle(P.magicPool.filter(x=>'zf'.includes(MAG[x].k))).slice(0,n).map(x=>({t:'magic', id:x}));
 if(id==='star'){ let ids=shuffle(MAGIC.filter(m=>m.k==='p').map(m=>m.id)).slice(0,n);
  if(hasV(P,'telescope')){ const top=Object.entries(P.levels).sort((a,b)=>b[1]-a[1])[0]; const pl=top&&MAGIC.find(m=>m.k==='p'&&m.hk===top[0]); if(pl && !ids.includes(pl.id)) ids[0]=pl.id; }
  return ids.map(x=>({t:'planet', id:x})); }
 if(id==='buffoon'){ const pool=shuffle(P.jokerPool.filter(x=>!P.jokers.some(j=>j.id===x))).slice(0,n); return pool.map(x=>({t:'joker', id:x, ed: rnd()<edChance(P)*1.5? pick(EDS):null})); }
 if(id==='standard') return Array.from({length:n},()=>{ const cd={id:CARD_ID++, r:2+ri(13), s:ri(4), enh:null, seal:null};
  const roll=rnd(); if(roll<.5) cd.enh=pick(['bonus','mult','glas','gold','stein']); if(rnd()<.3) cd.seal=pick(Object.keys(SEALS)); if(rnd()<.45 || (!cd.enh&&!cd.seal)) cd.ed=pick(EDS); return {t:'pcard', cd}; });
 return [];
}
function optHTML(o, P){ if(o.t==='pcard') return pcardHTML(o.cd); if(o.t==='planet') return magicHTML(o.id); return itemHTML(o, P); }
function optDesc(o){
 if(o.t==='pcard'){ const c=o.cd; const parts=[`${({11:'Jack',12:'Queen',13:'King',14:'Ace'})[c.r]||c.r} of ${EL[c.s].n}`]; if(c.enh) parts.push(ENH[c.enh].n+': '+ENH[c.enh].d); if(c.seal) parts.push(SEALS[c.seal].n); if(c.ed) parts.push({foil:'Foil: +50 Chips',holo:'Holo: +10 Mult',poly:'Poly: ×1.5 Mult'}[c.ed]); return parts.join(' · '); }
 if(o.t==='joker') return JOKER[o.id].d; if(o.t==='magic'||o.t==='planet') return MAG[o.id].d; return '';
}
function takeOption(o, P){
 if(o.t==='magic'){ if(P.magic.length>=magicSlots(P)){ toast('Your item slots are full! Use or sell one first.'); SFX.bad(); return false; } P.magic.push(o.id); return true; }
 if(o.t==='planet'){ const m=MAG[o.id]; P.levels[m.hk]=(P.levels[m.hk]||1)+1; toast(`${HANDS[HAND_IDX[m.hk]].n} → level ${P.levels[m.hk]}`); return true; }
 if(o.t==='joker'){ if(P.jokers.length>=jokerSlots(P)){ toast('Your artifact slots are full! Sell one first.'); SFX.bad(); return false; } P.jokers.push({id:o.id, ed:o.ed||null}); return true; }
 if(o.t==='pcard'){ P.deck.push(o.cd); toast('Card added to your deck!'); return true; }
 return false;
}
function openPack(host, P, id){
 return new Promise(res=>{
  const b=BPACK[id]; const opts=packOptions(P,id);
  const ov=document.createElement('div'); ov.className='packopen'; host.appendChild(ov);
  ov.innerHTML=`<div class="po-title wave">${esc(b.n)}</div><div class="po-sub">${esc(b.d)}</div><div class="po-pack">${packHTML(id)}</div><div class="po-row"></div><button class="btn po-skip">Skip</button>`;
  SFX.whoosh(); const pk=$('.po-pack',ov); waveText($('.po-title',ov));
  setTimeout(()=>{ pk.classList.add('shake'); SFX.rare(); },250);
  setTimeout(()=>{ const c=elCenter(pk); FX.burst(c.x,c.y,[b.c1,'#fff','#ffd23f'],50,{sp:9}); pk.classList.add('torn');
   const row=$('.po-row',ov);
   row.innerHTML=opts.map((o,i)=>`<div class="po-opt" data-o="${i}" style="--d:${i}"><div class="po-card">${optHTML(o,P)}</div><div class="po-desc">${optDesc(o)}</div><button class="btn tiny green">Take</button></div>`).join('');
   opts.forEach((o,i)=>setTimeout(()=>SFX.card(), 120*i));
   $$('.po-opt',ov).forEach(el=>el.onclick=()=>{ const o=opts[+el.dataset.o]; if(!takeOption(o,P)) return; SFX.buy(); const c=elCenter(el); FX.burst(c.x,c.y,['#ffd23f','#fff'],30,{sp:6}); el.classList.add('chosen'); setTimeout(()=>{ ov.remove(); res(true); },450); });
  }, 900);
  $('.po-skip',ov).onclick=()=>{ SFX.card(); ov.remove(); res(false); };
 });
}

/* ---------- the shop screen ---------- */
// opts: {title, extras:[items], rerollBase, onLeave(), host, gainText}
function renderShop(host, P, opts={}){
 let cards = shopCards(P, opts.extra||0).concat(opts.extras? opts.extras() : []);
 let low = shopLower(P, opts.extra||0);
 let reroll = Math.max(0,(opts.rerollBase??3) - (hasV(P,'rerolls')?2:0)); const free = P.hero.id==='gambler';
 let sel = null; let busy=false;
 const draw = ()=>{
  if(M) renderAll();
  const slot=(it,key)=>`<div class="sslot ${it.sold?'sold':''} ${sel===key?'sel':''}" data-key="${key}" style="--d:${Math.random()*3}"><div class="ptag">$${it.p}</div><div class="sitem">${itemHTML(it,P)}</div>${sel===key&&!it.sold?`<button class="buytab ${P.coins<it.p?'no':''}" data-buykey="${key}">BUY<small>$${it.p}</small></button>`:''}${it.sold?'<div class="soldtag">SOLD</div>':''}</div>`;
  host.innerHTML=`<div class="bshop">
   <div class="bs-left">
    <div class="bs-sign wave">${esc(opts.title||'SHOP')}</div>
    <div class="bs-coins"><span>$</span>${P.coins}</div>
    ${opts.gainText?`<div class="bs-gain">${opts.gainText}</div>`:''}
    <button class="bs-next" id="sh-go">${esc(opts.leaveText||'Next Round')}</button>
    <button class="bs-reroll" id="sh-re" ${(!free&&P.coins<reroll)?'disabled':''}>Reroll<b>${free?'FREE':'$'+reroll}</b></button>
    <div class="bs-tip">Click an item to buy it.<br>Click your artifacts to sell them.</div>
   </div>
   <div class="bs-main">
    <div class="bs-shelf top">${cards.map((it,i)=>slot(it,'c'+i)).join('')}</div>
    <div class="bs-shelf low">
     <div class="bs-vbox"><div class="bs-lbl">Voucher</div>${low.v?slot(low.v,'v'):'<div class="bs-empty">All vouchers bought!</div>'}</div>
     <div class="bs-pbox"><div class="bs-lbl">Booster Packs</div><div class="bs-packs">${low.packs.map((it,i)=>slot(it,'p'+i)).join('')}</div></div>
    </div>
    ${(P.vouchers||[]).length?`<div class="bs-owned">Vouchers: ${P.vouchers.map(v=>`<span data-vtip="${v}">${esc(VOUCHER[v].n)}</span>`).join('')}</div>`:''}
   </div></div>`;
  waveText($('.bs-sign',host));
  const get = key => key[0]==='c'? cards[+key.slice(1)] : key==='v'? low.v : low.packs[+key.slice(1)];
  $$('.sslot',host).forEach(el=>el.onclick=e=>{ if(busy||e.target.closest('.buytab')) return; const k=el.dataset.key; if(get(k).sold) return; sel = sel===k? null : k; SFX.sel(); hidePopup(); draw(); });
  $$('.buytab',host).forEach(b=>b.onclick=async e=>{ e.stopPropagation(); if(busy) return; const it=get(b.dataset.buykey); if(P.coins<it.p||it.sold){ SFX.bad(); b.classList.add('nope'); return; }
   if(it.t==='voucher'){ P.vouchers=(P.vouchers||[]); P.vouchers.push(it.id); toast(`Voucher redeemed: ${VOUCHER[it.id].n}!`); }
   else if(it.t==='pack'){ P.coins-=it.p; it.sold=true; sel=null; SFX.buy(); busy=true; draw(); await openPack(host,P,it.id); busy=false; if(opts.onChange) opts.onChange(); draw(); return; }
   else if(!buyItem(it,P)) return;
   P.coins-=it.p; it.sold=true; sel=null; SFX.buy(); const c=elCenter(b); FX.burst(c.x,c.y,['#ffbe3b','#fff'],24,{sp:6}); if(opts.onChange) opts.onChange(); draw(); });
  $('#sh-re',host).onclick=()=>{ if(busy) return; if(!free){ if(P.coins<reroll){ SFX.bad(); return; } P.coins-=reroll; reroll++; } cards=shopCards(P, opts.extra||0).concat(opts.extras?opts.extras():[]); sel=null; SFX.card(); draw(); $$('.bs-shelf.top .sslot',host).forEach((el,i)=>{ el.classList.add('deal'); el.style.animationDelay=(i*70)+'ms'; }); };
  $('#sh-go',host).onclick=()=>{ if(busy) return; hidePopup(); SFX.whoosh(); opts.onLeave&&opts.onLeave(); };
 };
 draw();
 return { redraw: draw };
}

/* battle shop (between rounds) */
function shopPhase(side){
 return new Promise(res=>{
  M.inShop=true; SFX.mood('shop'); const P=M.players[side]; const sh=$('#shop');
  const S = renderShop(sh, P, {title:'SHOP', gainText:`+$${P._gain||0} this round`, onLeave:()=>{ SFX.mood(/boss/i.test(M.cfg.title||'')?'boss':'battle'); sh.classList.remove('on'); M.inShop=false; setTimeout(res,350); }});
  setTimeout(()=>sh.classList.add('on'),50);
  $('#me-jokers').onclick=e=>{ if(!M||!M.inShop) return; const j=e.target.closest('.jk'); if(!j) return; const i=+j.dataset.idx; const jo=P.jokers[i]; if(!jo) return; const val=Math.max(1,Math.floor(JOKER[jo.id].p/2));
   showPopup(j,`<div class="pt">${esc(JOKER[jo.id].n)}</div><div class="pd">Sell for ${val} coins?</div><div class="pb"><button class="btn small gold" id="pp-sell">Sell</button><button class="btn small" id="pp-x">Keep</button></div>`);
   $('#pp-x').onclick=hidePopup; $('#pp-sell').onclick=()=>{ P.jokers.splice(i,1); P.coins+=val; SFX.coin(); hidePopup(); S.redraw(); }; };
 });
}

/* tooltips for vouchers and packs */
document.addEventListener('mouseover', e=>{
 const v=e.target.closest('[data-vtip],[data-ptip]'); if(!v) return; const tip=$('#tip'); if(!tip) return;
 const html = v.dataset.vtip? `<h4>${esc(VOUCHER[v.dataset.vtip].n)}</h4><p>${VOUCHER[v.dataset.vtip].d}</p><p style="opacity:.7">Vouchers stay for the whole ${M&&!M.cfg.noShop?'battle':'run'}.</p>` : `<h4>${esc(BPACK[v.dataset.ptip].n)}</h4><p>${BPACK[v.dataset.ptip].d}</p>`;
 tip.innerHTML=html; const c=elCenter(v); tip.style.left=(c.x-130)+'px'; tip.style.top=Math.max(10,c.y-200)+'px'; tip.classList.add('on');
 v.addEventListener('mouseleave', ()=>tip.classList.remove('on'), {once:true});
});

/* ---------- wavy Balatro text ---------- */
function waveText(el){ if(!el || el.dataset.waved) return; const t=el.textContent; el.dataset.waved=1; el.setAttribute('aria-label',t);
 el.innerHTML=[...t].map((ch,i)=>ch===' '?'<span class="wl sp"> </span>':`<span class="wl" style="--i:${i}">${esc(ch)}</span>`).join(''); }

/* auto-wave titles + CRT toggle */
const WAVE_SEL = '.scr-title,.modal h2,#modal h2,.banner,.map-title h2,.po-title,.bs-sign';
function waveAll(root=document){ $$(WAVE_SEL, root).forEach(el=>{ if(el.children.length===0 && el.textContent.trim().length<=28) { delete el.dataset.waved; waveText(el); } }); }
new MutationObserver(ms=>{ for(const m of ms){ const t=m.target; if(t.nodeType!==1) continue; if(t.matches&&t.matches(WAVE_SEL)&&t.children.length===0) { delete t.dataset.waved; waveText(t); } else if(m.addedNodes.length) waveAll(t); } }).observe(document.body,{childList:true,subtree:true});
function crtOn(){ try{ return localStorage.getItem('cb_crt')!=='0'; }catch(e){ return true; } }
function setCrt(on){ try{ localStorage.setItem('cb_crt', on?'1':'0'); }catch(e){} const c=$('#crt'); if(c) c.classList.toggle('off',!on); }
setTimeout(()=>setCrt(crtOn()),0);
