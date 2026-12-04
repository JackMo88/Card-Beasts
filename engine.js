/* ===================== CARD BEASTS – RULES ===================== */
'use strict';
function mulberry(seed){ let a = seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hashStr(s){ let h=2166136261; for(const ch of s){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619);} return h>>>0; }
let RNG = mulberry(Date.now());
const rnd = () => RNG();
const ri = n => Math.floor(rnd()*n);
const pick = arr => arr[ri(arr.length)];
function shuffle(a, r=rnd){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
let CARD_ID = 1;
function makeDeck(){ const d=[]; for(let s=0;s<4;s++) for(let r=2;r<=14;r++) d.push({id:CARD_ID++, r, s, enh:null, seal:null}); return d; }

/* ---------- heroes, companions, status ---------- */
function makeMon(id, o={}){ return {id, evo:!!o.evo, shiny:!!o.shiny, wins:0, sigil:o.sigil||null, sealed:0}; }
const COMPS = P => P.comps.map(i=>P.team[i]).filter(Boolean);
const activeComps = P => COMPS(P).filter(m=>!(m.sealed>0));
const heroEl = P => HERO[P.hero.id].el;
const jokerOn = (P,j) => !j.off && !(j.sealed>0);
const jokerSlots = P => P.hero.id==='tinker'?6:5;
const compSlots = P => P.hero.id==='tamer'?3:2;
function addStatus(P, k, n){ P.status[k]=(P.status[k]||0)+n; }

/* ---------- hand evaluation ---------- */
function evalHand(cards){
 const idx = cards.map((c,i)=>i);
 const norm = idx.filter(i=>cards[i].enh!=='stein');
 const stones = idx.filter(i=>cards[i].enh==='stein');
 if(!norm.length) return {hk:'hc', scored:stones, pair:false, three:false};
 const byR = {}; norm.forEach(i=>{ (byR[cards[i].r] ||= []).push(i); });
 const groups = Object.values(byR).sort((a,b)=>b.length-a.length || cards[b[0]].r-cards[a[0]].r);
 const flush = norm.length===5 && norm.every(i=>cards[i].s===cards[norm[0]].s);
 let straight = false;
 if(norm.length===5 && groups.length===5){ const rs = norm.map(i=>cards[i].r).sort((a,b)=>a-b); straight = rs[4]-rs[0]===4 || (rs.join()==='2,3,4,5,14'); }
 let hk, sc;
 if(straight&&flush){hk='sf'; sc=norm;}
 else if(groups[0].length===4){hk='four'; sc=groups[0];}
 else if(groups[0].length===3&&groups[1]&&groups[1].length>=2){hk='full'; sc=[...groups[0],...groups[1]];}
 else if(flush){hk='flush'; sc=norm;}
 else if(straight){hk='str'; sc=norm;}
 else if(groups[0].length===3){hk='three'; sc=groups[0];}
 else if(groups[0].length===2&&groups[1]&&groups[1].length===2){hk='two'; sc=[...groups[0],...groups[1]];}
 else if(groups[0].length===2){hk='pair'; sc=groups[0];}
 else {hk='hc'; sc=[groups[0][0]];}
 const scored = idx.filter(i=>sc.includes(i)||stones.includes(i));
 const g0 = groups[0].length;
 return {hk, scored, pair: g0>=2, three: g0>=3};
}
function handBase(P, hk, rule){ const h = HANDS[HAND_IDX[hk]]; const lvl = P.levels[hk]||1; let c=h.c+h.lc*(lvl-1), m=h.m+h.lm*(lvl-1); if(rule==='flint' && P.ctrl==='human'){ c=Math.ceil(c/2); m=Math.max(1,Math.ceil(m/2)); } return {c, m, lvl, n:h.n}; }

/* ---------- scoring (Chips × Mult) ---------- */
function scorePlay(P, cards, ctx, rng=rnd){
 const ev = evalHand(cards); const base = handBase(P, ev.hk, ctx.rule);
 let chips = base.c, mult = base.m, coins = 0; const steps = [{s:'base', c:base.c, m:base.m}];
 const add = st => { if(st.c) chips+=st.c; if(st.m) mult+=st.m; if(st.x) mult*=st.x; if(st.g) coins+=st.g; steps.push(st); };
 const comps = activeComps(P); const tam = P.hero.id==='tamer'?2:1;
 const has = k => P.jokers.some(j=>j.id===k && jokerOn(P,j));
 const shatter = [];
 const F = ctx.field? FIELD[ctx.field] : null; const fieldN = F? (has('feld')?2:1) : 0; let photoDone=false;
 const lastStand = has('letzter') && P.hero.hp < P.hero.maxHp*.3;
 const scoredCards = ev.scored.map(i=>cards[i]);
 const compEls = comps.map(m=>BEAST[m.id].el);
 const cardEval = (i, again) => {
  const cd = cards[i], stone = cd.enh==='stein';
  add({s:'card', i, c: stone?50:RANK_CHIPS(cd.r), txt: again||null});
  if(cd.enh==='bonus') add({s:'card', i, c:30});
  if(cd.enh==='mult') add({s:'card', i, m:4});
  if(cd.enh==='glas'){ add({s:'card', i, x:2}); if(!again && !has('kristall') && rng()<.25) shatter.push(cd.id); }
  if(cd.enh==='gold') add({s:'card', i, g:3});
  if(cd.seal==='gold') add({s:'card', i, g:3});
  if(cd.ed==='foil') add({s:'card', i, c:50, txt:'Foil'}); if(cd.ed==='holo') add({s:'card', i, m:10, txt:'Holo'}); if(cd.ed==='poly') add({s:'card', i, x:1.5, txt:'Poly'});
  for(let fk=0; fk<fieldN; fk++){ if(!F) break;
   if(F.el!=null && !stone && cd.s===F.el) add({s:'field', i, m:4});
   if(F.id==='cathedral' && !stone && cd.r>=11 && cd.r<=13) add({s:'field', i, c:25});
   if(F.id==='casino') add({s:'field', i, g:1});
   if(F.id==='meadow' && !stone && cd.r>=2 && cd.r<=6) add({s:'field', i, m:5});
   if(F.id==='blizzard' && !stone && cd.r>=12) add({s:'field', i, c:30});
   if(F.id==='carnival'){ const v=Math.floor(rng()*7); if(v) add({s:'field', i, m:v}); } }
  if(!stone) comps.forEach((m,k)=>{ if(cd.s===BEAST[m.id].el){ const v=(m.evo?3:2)*tam*(m.sigil==='red'?2:1); add({s:'comp', k, i, m:v}); } });
  comps.forEach((m,k)=>{
   if(m.id==='tannelino' && !stone && cd.s===2) add({s:'comp', k, i, m: m.evo?6:3});
   if(m.id==='krakoral') add({s:'comp', k, i, c: m.evo?16:8});
  });
  P.jokers.forEach((j,J)=>{ if(!jokerOn(P,j)) return;
   const elJ = {glut:0,flut:1,ranke:2,funke:3}[j.id];
   if(elJ!=null && !stone && cd.s===elJ) add({s:'joker', j:J, i, m:3});
   if(j.id==='hofnarr' && !stone && cd.r>=11 && cd.r<=13) add({s:'joker', j:J, i, c:30});
   if(j.id==='assjaeger' && !stone && cd.r===14) add({s:'joker', j:J, i, c:20, m:4});
   if(j.id==='gerade' && !stone && cd.r<=10 && cd.r%2===0) add({s:'joker', j:J, i, m:4});
   if(j.id==='ungerade' && !stone && (cd.r===14 || (cd.r<=9 && cd.r%2===1))) add({s:'joker', j:J, i, c:31});
   if(j.id==='bestienband' && !stone && compEls.includes(cd.s)) add({s:'joker', j:J, i, c:15});
   if(j.id==='stein' && cd.enh) add({s:'joker', j:J, i, m:3});
   if(j.id==='spirale' && !stone && [14,2,3,5,8].includes(cd.r)) add({s:'joker', j:J, i, m:8});
   if(j.id==='maske' && !stone && cd.r>=11 && cd.r<=13) add({s:'joker', j:J, i, m:5});
   if(j.id==='foto' && !stone && cd.r>=11 && cd.r<=13 && !photoDone){ photoDone=true; add({s:'joker', j:J, i, x:2}); }
   if(j.id==='glanz' && cd.ed) add({s:'joker', j:J, i, x:1.5});
   if(j.id==='trinker' && !stone && cd.r===2) add({s:'joker', j:J, i, m:10});
   if(j.id==='turm' && !stone && cd.r===10) add({s:'joker', j:J, i, c:50});
   if(j.id==='kristall' && cd.enh==='glas') add({s:'joker', j:J, i, x:1.5});
  });
 };
 ev.scored.forEach((i,k)=>{ cardEval(i,null); if(cards[i].seal==='red') cardEval(i,'Again!'); if(k===0 && has('echo')) cardEval(i,'Echo!'); if(k===0 && F && F.id==='mirrors') for(let q=0;q<fieldN;q++) cardEval(i,'Mirror!'); if(lastStand) cardEval(i,'Last Stand!'); });
 const cnt=[0,0,0,0]; scoredCards.forEach(c=>{ if(c.enh!=='stein') cnt[c.s]++; });
 let el = null, best = 0; cnt.forEach((n,e)=>{ if(n>best){best=n; el=e;} });
 const rel = typeRel(el, ctx.oppEl);
 P.jokers.forEach((j,J)=>{ if(!jokerOn(P,j)) return; const k=j.id;
  if(k==='joker') add({s:'joker', j:J, m:4});
  if(k==='doppel' && ev.pair) add({s:'joker', j:J, m:8});
  if(k==='dreizack' && ev.three) add({s:'joker', j:J, m:12});
  if(k==='wanderer' && (ev.hk==='str'||ev.hk==='sf')) add({s:'joker', j:J, c:100});
  if(k==='regenbogen' && (ev.hk==='flush'||ev.hk==='sf')) add({s:'joker', j:J, x:2});
  if(k==='mini' && cards.length<=3) add({s:'joker', j:J, c:60});
  if(k==='sparfuchs' && P.discards>0 && P.discards<50) add({s:'joker', j:J, m:5*P.discards});
  if(k==='blutrausch' && P.hero.hp < ctx.oppHp) add({s:'joker', j:J, x:1.5});
  if(k==='rache' && P.lostLast) add({s:'joker', j:J, x:2});
  if(k==='schneeball' && P.clashWins>0) add({s:'joker', j:J, m:2*P.clashWins});
  if(k==='katze' && rng()<1/3) add({s:'joker', j:J, m:20, txt:'Lucky!'});
  if(k==='krone'){ const nn=scoredCards.filter(c=>c.enh!=='stein'); if(nn.length && nn.every(c=>c.r>=11&&c.r<=13)) add({s:'joker', j:J, x:3}); }
  if(k==='sammler') add({s:'joker', j:J, m:3*P.jokers.length});
  if(k==='glaskanone') add({s:'joker', j:J, x:3});
  if(k==='elementar' && cnt.filter(n=>n>0).length===4) add({s:'joker', j:J, x:3});
  if(k==='halbmond' && cards.length<=3) add({s:'joker', j:J, m:15});
  if(k==='banner' && P.discards>0 && P.discards<50) add({s:'joker', j:J, c:30*P.discards});
  if(k==='misprint') add({s:'joker', j:J, m:Math.floor(rng()*24)});
  if(k==='rahmen'){ const empty=jokerSlots(P)-P.jokers.length; add({s:'joker', j:J, x:1+empty}); }
  if(k==='stier' && P.coins>0) add({s:'joker', j:J, c:4*P.coins});
  if(k==='uhr' && ctx.round%3===0) add({s:'joker', j:J, x:3});
  if(k==='zwilling' && (ev.hk==='two'||ev.hk==='fh')) add({s:'joker', j:J, m:12});
  if(k==='brand' && ctx.oppBurn) add({s:'joker', j:J, x:2});
  if(k==='geizhals' && P.coins>=20) add({s:'joker', j:J, x:1.5});
  if(k==='volltreffer' && scoredCards.length===5) add({s:'joker', j:J, m:20});
  if(k==='drache' && P.coins>=10) add({s:'joker', j:J, x:1+Math.floor(P.coins/10)});
  if(k==='komet' && base.lvl>1) add({s:'joker', j:J, x:1+.5*(base.lvl-1)});
  if(k==='zauberbuch' && P.spellsCast>0) add({s:'joker', j:J, m:4*P.spellsCast});
  if(j.ed==='foil') add({s:'joker', j:J, c:50});
  if(j.ed==='holo') add({s:'joker', j:J, m:10});
  if(j.ed==='poly') add({s:'joker', j:J, x:1.5});
 });
 comps.forEach((m,k)=>{ const B=BEAST[m.id];
  if(m.id==='funkel' && ev.pair) add({s:'comp', k, m: m.evo?8:4, txt:B.n+'!'});
  if(m.id==='eichwaechter' && (ev.hk==='str'||ev.hk==='sf')) add({s:'comp', k, x: m.evo?2:1.5});
  if(m.id==='volthase' && cards.length<=3) add({s:'comp', k, x: m.evo?2.5:2});
  if(m.id==='donnerdrache' && rel===1) add({s:'comp', k, x: m.evo?2:1.5, txt:'Thunder!'});
 });
 for(let fk=0; fk<fieldN; fk++){
  if(F.id==='colosseum' && ev.pair) add({s:'field', x:1.5});
  if(F.id==='mist' && ['str','flush','sf'].includes(ev.hk)) add({s:'field', x:2});
  if(F.id==='swamp' && cards.length>=4) add({s:'field', m:8});
  if(F.id==='eclipse' && ['flush','fh','sf'].includes(ev.hk)) add({s:'field', c:80}); }
 if(P.pend && P.pend.multAdd) add({s:'hero', m:P.pend.multAdd, txt:'Charge!'});
 if(P.status && P.status.str>0) add({s:'hero', m:5, txt:'Strength'});
 mult = Math.round(mult*100)/100;
 return {hk:ev.hk, lvl:base.lvl, name:base.n, steps, chips, mult, total:Math.floor(chips*mult), scored:ev.scored, el, rel, shatter, coins, n:cards.length};
}

/* ---------- AI: find the best hand ---------- */
function* combos(n, k, start=0, acc=[]){ if(acc.length===k){ yield acc.slice(); return; } for(let i=start;i<n;i++){ acc.push(i); yield* combos(n,k,i+1,acc); acc.pop(); } }
function bestPlay(P, hand, ctx){
 const fixed = ()=>.9; let best=null; const usable = hand.map((c,i)=>i).filter(i=>!hand[i].lock);
 for(let k=1;k<=Math.min(5,usable.length);k++) for(const cc of combos(usable.length,k)){
  const c = cc.map(i=>usable[i]); const cards = c.map(i=>hand[i]); const r = scorePlay(P, cards, ctx, fixed);
  const v = r.total * (r.rel===1?1.5:r.rel===-1?.75:1) - k*.01;
  if(!best || v>best.v) best = {v, idx:c, r};
 }
 return best;
}

/* ---------- clash resolution (deterministic: AI, local and online all use this) ---------- */
function roundMult(round, rule){ return (.34 + .06*(round-1)) * (rule==='small'?1.5:1); }
function resolveClash(Ps, pk, ctx){
 const ev=[]; const out=[0,0], shield=[0,0];
 const hasJ = (P,k) => P.jokers.some(j=>j.id===k && jokerOn(P,j));
 const hasC = (P,id) => activeComps(P).find(m=>m.id===id);
 const useTrap = (P,k) => { const n=P.traps.indexOf(k); if(n<0) return false; P.traps.splice(n,1); return true; };
 // statuses cast this round take effect now
 for(let i=0;i<2;i++){ const f=pk[i].fx||{}; for(const a of (f.apply||[])){ const T=Ps[a.t==='opp'?1-i:i]; addStatus(T, a.k, a.n); if(a.k==='burn') T.status.burnAmt=Math.max(T.status.burnAmt||0, a.amt||80); ev.push({t:'status', side:a.t==='opp'?1-i:i, k:a.k}); } }
 // seal trap: enemy used a companion skill
 for(let j=0;j<2;j++){ const i=1-j; const used=(pk[i].fx||{}).skillsUsed||[]; if(used.length && Ps[j].traps.includes('siegelfalle')){ useTrap(Ps[j],'siegelfalle'); ev.push({t:'trap', side:j, id:'siegelfalle'}); const m=Ps[i].team[used[0]]; if(m){ m.sealed=Math.max(m.sealed,3); ev.push({t:'seal', side:i, what:'comp', name:BEAST[m.id].n}); } } }
 for(let i=0;i<2;i++) if(pk[i].stance==='def'){ const k=(Ps[i].hero.id==='knight'?1.6:1.2)*(ctx.field==='fortress'?1.5:1); shield[i]=Math.round(pk[i].total*k*roundMult(ctx.round,ctx.rule)); ev.push({t:'shield', side:i, amt:shield[i]}); }
 for(let i=0;i<2;i++){
  const j=1-i, A=Ps[i], D=Ps[j], a=pk[i], f=a.fx||{}, fd=pk[j].fx||{}; const mods=[];
  if(a.stance==='def' || (ctx.training && i===1)){ out[i]=0; ev.push({t:'atk', side:i, base:a.total, rel:0, mods, dmg:0, def:true}); continue; }
  let dmg = a.total;
  let rel = typeRel(a.el, heroEl(D));
  if(rel===1 && D.traps.includes('konter')){ useTrap(D,'konter'); ev.push({t:'trap', side:j, id:'konter'}); rel=-1; }
  if(rel===1){ const x=(hasJ(A,'typmeister')||ctx.rule==='type2')?2:1.5; dmg*=x; mods.push({n:'Type advantage', x}); }
  if(rel===-1){ dmg*=.75; mods.push({n:'Type disadvantage', x:.75}); }
  if(ctx.rule==='flush2' && (a.hk==='flush'||a.hk==='sf')){ dmg*=2; mods.push({n:'Flush Fever', x:2}); }
  const rm=roundMult(ctx.round, ctx.rule); dmg*=rm;
  if(ctx.field==='graveyard'){ dmg*=1.3; mods.push({n:'Graveyard', x:1.3}); }
  if(f.dmgUp){ dmg*=f.dmgUp; mods.push({n:'Flame Dash', x:f.dmgUp}); }
  if(A.status.weak>0){ dmg*=.75; mods.push({n:'Weak', x:.75}); }
  if(D.status.vuln>0){ dmg*=1.5; mods.push({n:'Vulnerable', x:1.5}); }
  for(let k=0;k<(fd.frost||0);k++){ dmg*=.7; mods.push({n:'Frost', x:.7}); }
  if(fd.ink){ dmg*=.75; mods.push({n:'Ink Cloud', x:.75}); }
  if(D.traps.includes('fluch') && HAND_IDX[a.hk]>=HAND_IDX.three){ useTrap(D,'fluch'); ev.push({t:'trap', side:j, id:'fluch'}); dmg*=.5; mods.push({n:'Curse Chain', x:.5}); }
  if(D.traps.includes('schild') && dmg>0){ useTrap(D,'schild'); ev.push({t:'trap', side:j, id:'schild'}); dmg*=.6; mods.push({n:'Ward', x:.6}); }
  if(D.traps.includes('weaktrap') && dmg>0){ useTrap(D,'weaktrap'); ev.push({t:'trap', side:j, id:'weaktrap'}); addStatus(A,'weak',2); ev.push({t:'status', side:i, k:'weak'}); }
  if(fd.brace){ dmg*=.6; mods.push({n:'Brace', x:.6}); }
  const gb=hasC(D,'glutbaer'); if(gb){ const x=gb.evo?.75:.85; dmg*=x; mods.push({n:'Cinderbear', x}); }
  const fr=hasC(D,'frosti'); if(fr){ const x=fr.evo?.65:.8; dmg*=x; mods.push({n:'Frostantler', x}); }
  if(hasJ(D,'panzer')){ dmg*=.8; mods.push({n:'Ironclad', x:.8}); }
  if(hasJ(D,'glaskanone')){ dmg*=1.25; mods.push({n:'Glass Cannon', x:1.25}); }
  dmg = Math.round(dmg);
  if(!f.pierce){ const blk = Math.min(dmg, (fd.block||0) + shield[j]); if(blk>0){ dmg-=blk; mods.push({n:'Blocked', p:-blk}); } }
  else if(shield[j]||fd.block) mods.push({n:'Pierce', p:0});
  const direct=(f.blitz||0)+(f.benchHit||0); dmg += direct; if(direct) mods.push({n:'Direct', p:direct});
  const cap=Math.round(D.hero.maxHp*.25); if(dmg>cap){ const nd=Math.round(cap+(dmg-cap)*.5); mods.push({n:'Toughness (½ above '+cap+')', p:nd-dmg}); dmg=nd; }
  if(ctx.training && i===1) dmg=0;
  out[i]=dmg; ev.push({t:'atk', side:i, base:a.total, rel, mods, dmg});
 }
 const winner = pk[0].total>pk[1].total?0:pk[1].total>pk[0].total?1:-1;
 const hp = Ps.map(P=>P.hero.hp);
 hp[1]-=out[0]; hp[0]-=out[1];
 ev.push({t:'hit', side:1, amt:out[0]}); ev.push({t:'hit', side:0, amt:out[1]});
 for(let j=0;j<2;j++){ const i=1-j, D=Ps[j], fd=pk[j].fx||{}; const got=out[i];
  if(got>out[j] && got>0 && D.traps.includes('spiegel')){ useTrap(D,'spiegel'); ev.push({t:'trap', side:j, id:'spiegel'}); const r=Math.round(got*.4); hp[i]-=r; ev.push({t:'reflect', from:j, amt:r, src:'Mirror Trap'}); }
  let ref=fd.reflect||0; if(hasJ(D,'dorn')) ref+=.2; const dg=hasC(D,'dornigel'); if(dg) ref+=dg.evo?.3:.15;
  if(ref && got>0){ const r=Math.round(got*ref); hp[i]-=r; ev.push({t:'reflect', from:j, amt:r, src:'Thorns'}); }
 }
 for(let i=0;i<2;i++){ const A=Ps[i]; let h=0;
  if(hasJ(A,'vampir')) h+=Math.round(out[i]*.15);
  const bb=hasC(A,'blubbo'); if(bb) h+=Math.round(out[i]*(bb.evo?.2:.1));
  if(h>0 && hp[i]>0){ hp[i]=Math.min(A.hero.maxHp, hp[i]+h); ev.push({t:'heal', side:i, amt:h}); }
 }
 if(winner>=0){ const L=1-winner, W=Ps[winner];
  if(Ps[L].traps.includes('dieb')){ useTrap(Ps[L],'dieb'); ev.push({t:'trap', side:L, id:'dieb'}); ev.push({t:'steal', to:L, from:winner, amt:5}); }
  if(Ps[L].traps.includes('raubsiegel') && W.jokers.length){ useTrap(Ps[L],'raubsiegel'); ev.push({t:'trap', side:L, id:'raubsiegel'}); const k=W.jokers.reduce((b,j,n)=>JOKER[j.id].p>JOKER[W.jokers[b].id].p?n:b,0); W.jokers[k].sealed=Math.max(W.jokers[k].sealed||0,4); ev.push({t:'seal', side:winner, what:'joker', name:JOKER[W.jokers[k].id].n}); }
 }
 // seals & removal from spells (take effect from next round)
 for(let i=0;i<2;i++){ const j=1-i, f=pk[i].fx||{}, D=Ps[j], A=Ps[i];
  if(f.sealJ && D.jokers.length){ const k=(ctx.round+pk[i].total)%D.jokers.length; D.jokers[k].sealed=Math.max(D.jokers[k].sealed||0,3); ev.push({t:'seal', side:j, what:'joker', name:JOKER[D.jokers[k].id].n}); }
  if(f.sealC && D.comps.length){ const m=D.team[D.comps[(ctx.round+pk[i].total)%D.comps.length]]; m.sealed=Math.max(m.sealed,3); ev.push({t:'seal', side:j, what:'comp', name:BEAST[m.id].n}); }
  if(f.sealCards) { D.sealCards=(D.sealCards||0)+2; ev.push({t:'seal', side:j, what:'cards', name:'2 cards'}); }
  if(f.banish && D.comps.length){ const k=D.comps.pop(); ev.push({t:'banish', side:j, name:BEAST[D.team[k].id].n}); }
  if(f.steal && D.jokers.length && A.jokers.length<jokerSlots(A)){ const k=D.jokers.length-1; const jo=D.jokers.splice(k,1)[0]; (D.lostJokers ||= []).push(jo); A.jokers.push({...jo, stolen:true, sealed:0}); ev.push({t:'stealj', side:i, name:JOKER[jo.id].n}); }
 }
 for(let i=0;i<2;i++){ const P=Ps[i]; const ph=hasC(P,'phoenix'); if(hp[i]<=0 && ph && !P.hero.revived){ P.hero.revived=true; hp[i]=Math.round(P.hero.maxHp*(ph.evo?.6:.3)); ev.push({t:'revive', side:i, hp:hp[i]}); } }
 for(let i=0;i<2;i++){ const P=Ps[i]; if(hp[i]<=0) continue; let h=0;
  const ms=hasC(P,'moosling'); if(ms) h+=ms.evo?120:60; const tn=hasC(P,'tannelino'); if(tn) h+=tn.evo?80:40;
  if(h){ hp[i]=Math.min(P.hero.maxHp,hp[i]+h); ev.push({t:'heal', side:i, amt:h, src:'regen'}); }
  if(P.status.burn>0){ const b=P.status.burnAmt||80; hp[i]-=b; ev.push({t:'burn', side:i, amt:b}); }
 }
 // tick down statuses and seals
 for(const P of Ps){ for(const k of ['weak','vuln','burn','str']) if(P.status[k]>0) P.status[k]--; P.jokers.forEach(j=>{ if(j.sealed>0) j.sealed--; }); P.team.forEach(m=>{ if(m.sealed>0) m.sealed--; }); }
 if(ctx.training) hp[1]=Ps[1].hero.maxHp;
 return {out, winner, hp, ev};
}
