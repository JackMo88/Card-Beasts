/* ===================== CARD BEASTS – JOURNEY (roguelike run) ===================== */
'use strict';
const Journey = (()=>{
 const S = () => Meta.S;
 const ACTS = [null, {n:'Act I — The Wildwood', sub:'Find your way through the forest.'}, {n:'Act II — The Storm Peaks', sub:'Only the strongest reach the summit.'}];
 const ROWS = 9;
 const ICON = {
  fight:'<path d="M4 20l3-1 7-7-2-2-7 7zM20 20l-3-1-7-7 2-2 7 7zM13 4l5 1 1 5-3-1zM11 4 6 5 5 10l3-1z" fill="currentColor"/>',
  elite:'<path d="M12 3c5 0 8 3 8 7 0 3-2 5-3.5 6v3h-9v-3C6 15 4 13 4 10c0-4 3-7 8-7zM2 3l5 4M22 3l-5 4" fill="currentColor" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="2" fill="#1b1420"/><circle cx="15" cy="11" r="2" fill="#1b1420"/>',
  shop:'<circle cx="12" cy="13" r="8" fill="currentColor"/><path d="M12 8v10M9.5 10h4a1.7 1.7 0 0 1 0 3.4h-3a1.7 1.7 0 0 0 0 3.4h4" stroke="#1b1420" stroke-width="1.8" fill="none"/>',
  camp:'<path d="M12 3c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-5 1-8z" fill="currentColor"/><path d="M4 21l16-3M20 21 4 18" stroke="currentColor" stroke-width="2.4"/>',
  event:'<text x="12" y="19" text-anchor="middle" font-size="19" font-weight="900" font-family="Cinzel,serif" fill="currentColor">?</text>',
  treasure:'<rect x="3" y="9" width="18" height="11" rx="2" fill="currentColor"/><path d="M3 11c0-4 4-6 9-6s9 2 9 6" fill="currentColor"/><rect x="10" y="11" width="4" height="5" rx="1" fill="#1b1420"/>',
  boss:'<path d="M3 18 2 6l5 4 5-7 5 7 5-4-1 12z" fill="currentColor"/><rect x="3" y="19" width="18" height="2.5" rx="1" fill="currentColor"/>',
 };
 const TYPE_N = {fight:'Fight', elite:'Elite', shop:'Shop', camp:'Campfire', event:'Unknown', treasure:'Treasure', boss:'Boss'};
 const TYPE_C = {fight:'#5a8ad8', elite:'#ff6a5a', shop:'#ffbe3b', camp:'#ff9a3c', event:'#b48cff', treasure:'#ffd23f', boss:'#ff3b5c'};

 /* ---------- map generation ---------- */
 function genMap(act, seed){
  const r = mulberry(seed); const rows=[]; let id=0;
  for(let y=0;y<ROWS;y++){
   const n = y===0?3 : y===ROWS-1?1 : 2+Math.floor(r()*3);
   const row=[]; for(let i=0;i<n;i++){
    let t='fight';
    if(y===ROWS-1) t='boss'; else if(y===4) t='treasure'; else if(y===ROWS-2) t='camp'; else if(y>0){ const v=r(); t = v<.44?'fight': v<.66?'event': v<.78?'shop': v<.88?'camp':'elite'; if(t==='elite'&&y<3) t='fight'; }
    row.push({id:id++, t, x: n===1? .5 : .12 + (i/(n-1))*.76 + (r()-.5)*.06, y, links:[]});
   }
   rows.push(row);
  }
  for(let y=0;y<ROWS-1;y++){ const A=rows[y], B=rows[y+1];
   A.forEach((a,i)=>{ const j = B.length===1?0 : Math.round(i*(B.length-1)/Math.max(1,A.length-1)); a.links.push(B[j].id); if(B.length>1 && r()<.4){ const j2=Math.min(B.length-1,Math.max(0,j+(r()<.5?-1:1))); if(!a.links.includes(B[j2].id)) a.links.push(B[j2].id); } });
   B.forEach(b=>{ if(!A.some(a=>a.links.includes(b.id))){ let best=A[0]; for(const a of A) if(Math.abs(a.x-b.x)<Math.abs(best.x-b.x)) best=a; best.links.push(b.id); } });
  }
  return rows;
 }
 const nodeById = (run, id) => run.map.flat().find(n=>n.id===id);

 /* ---------- start / resume ---------- */
 function start(){
  if(!Meta.teamOK()) return;
  const st=S(); const me=Meta.meCfg();
  const P = newPlayer({...me, ctrl:'human', jokerPool:Meta.pool('jokers'), magicPool:Meta.pool('magic')});
  P.coins = 8;
  st.run = {act:1, floor:-1, at:null, visited:[], map:genMap(1, Date.now()&0xffffff), P, seen:[]};
  Meta.save(); show();
  setTimeout(()=>Meta.modal(ACTS[1].n, `<p>${ACTS[1].sub}</p><p>Choose a path on the map. <b>Damage stays</b> between fights, so plan your route: campfires heal, shops sell, elites drop great loot.</p>`, [{t:'Let\'s go!', c:'gold'}]), 400);
 }
 function resume(){ const run=S().run; if(!run) return; let mx=0; for(const c of run.P.deck) mx=Math.max(mx,+c.id||0); CARD_ID=Math.max(CARD_ID,mx+1); show(); }
 function show(){ Meta.show('map'); }
 function save(){ Meta.save(); }

 /* ---------- map screen ---------- */
 Meta.R.map = function(){
  const run=S().run; if(!run){ Meta.show('modes'); return; }
  $('#map-title').innerHTML=`<h2>${ACTS[run.act].n}</h2><span>Floor ${Math.max(0,run.floor+1)} / ${ROWS}</span>`;
  const W=900, H=800; const px=n=>40+n.x*(W-80), py=n=>H-50-n.y*((H-110)/(ROWS-1));
  const avail = run.at==null? run.map[0].map(n=>n.id) : nodeById(run,run.at).links;
  let lines='', nodes='';
  for(const row of run.map) for(const n of row) for(const l of n.links){ const m=nodeById(run,l); const done=run.visited.includes(n.id)&&run.visited.includes(m.id); const next=n.id===run.at&&avail.includes(m.id);
   lines+=`<path d="M${px(n)} ${py(n)}Q${(px(n)+px(m))/2+((n.id*37)%30-15)} ${(py(n)+py(m))/2} ${px(m)} ${py(m)}" class="ml ${done?'done':''} ${next?'next':''}"/>`; }
  for(const row of run.map) for(const n of row){ const v=run.visited.includes(n.id), a=avail.includes(n.id), cur=n.id===run.at; const big=n.t==='boss';
   nodes+=`<g class="mn ${v?'v':''} ${a?'a':''} ${cur?'cur':''}" data-node="${n.id}" transform="translate(${px(n)} ${py(n)})"><circle r="${big?40:24}" class="mn-bg" style="--nc:${TYPE_C[n.t]}"/><g transform="translate(${big?-22:-13} ${big?-22:-13}) scale(${big?1.85:1.1})" style="color:${v?'#6b6158':TYPE_C[n.t]}"><svg width="24" height="24" viewBox="0 0 24 24">${ICON[n.t]}</svg></g>${a?`<circle r="${big?48:31}" class="mn-ring"/>`:''}</g>`; }
  $('#map').innerHTML=`<svg viewBox="0 0 ${W} ${H}"><defs><pattern id="mp-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff08"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#mp-grid)"/>${lines}${nodes}</svg>`;
  $$('#map [data-node]').forEach(g=>{ const id=+g.dataset.node; g.onclick=()=>{ if(!avail.includes(id)) { SFX.bad(); return; } SFX.card(); enter(id); }; g.onmouseenter=()=>{ const n=nodeById(run,id); const c=elCenter(g); const tip=$('#tip'); tip.innerHTML=`<h4>${TYPE_N[n.t]}</h4><p>${({fight:'A normal battle.',elite:'A tough battle with great rewards.',shop:'Spend your coins.',camp:'Rest, train or enchant.',event:'Something strange happens…',treasure:'Free loot!',boss:'The act boss. Win to move on.'})[n.t]}</p>`; tip.style.left=(c.x-130)+'px'; tip.style.top=(c.y-110)+'px'; tip.classList.add('on'); }; g.onmouseleave=()=>$('#tip').classList.remove('on'); });
  renderSide();
 };
 function renderSide(){
  const run=S().run, P=run.P;
  $('#run-side').innerHTML=`<h3>Your run</h3>
   <div class="rs-row"><span><svg class="svgi" style="color:var(--gold)"><use href="#i-coin"/></svg> ${P.coins} coins</span><span>${P.deck.length} cards</span></div>
   <div class="team me rs-team">${teamHTMLRun(P)}</div>
   <div class="rs-lbl">Artifacts (${P.jokers.length}/${jokerSlots(P)})</div><div class="rs-jokers">${P.jokers.map(j=>jokerHTML(j,{cls:'small', life:j.life})).join('')||'<span class="empty">None yet</span>'}</div>
   <div class="rs-lbl">Items (${P.magic.length}/${magicSlots(P)})</div><div class="rs-magic">${P.magic.map(id=>magicHTML(id,{cls:'small'})).join('')||'<span class="empty">None</span>'}</div>
   <div class="rs-lbl">Hand levels</div><div class="rs-lv">${HANDS.filter(h=>(P.levels[h.k]||1)>1).map(h=>`<span>${esc(h.n)} ${P.levels[h.k]}</span>`).join('')||'<span class="empty">All level 1</span>'}</div>
   <div class="rs-btns"><button class="btn small" id="rs-menu">Save & quit</button><button class="btn small red" id="rs-ab">Abandon run</button></div>`;
  $('#rs-menu').onclick=()=>{ save(); Meta.show('menu'); };
  $('#rs-ab').onclick=()=>Meta.modal('Abandon this run?','<p>You keep the stars earned so far, but the run is over.</p>',[{t:'Abandon',c:'red',f:()=>endRun(false)},{t:'Keep going',c:'blue'}]);
 }
 function teamHTMLRun(P){ const H=HERO[P.hero.id]; const p=Math.max(0,P.hero.hp)/P.hero.maxHp; return `<div class="rs-hero"><div class="rs-himg">${heroSVG(H.id)}</div><div style="flex:1"><b>${esc(H.n)}</b><div class="hp ${p<.25?'crit':p<.5?'low':''}"><i class="lag" style="width:${p*100}%"></i><i class="val" style="width:${p*100}%"></i><span>${P.hero.hp} / ${P.hero.maxHp}</span></div></div></div><div class="rs-comps">${P.team.map(m=>`<div class="rs-c" data-beast="${m.id}" ${m.evo?'data-evo="1"':''}>${beastSVG(m.id,m.evo,m.shiny,{noShadow:1,still:1})}<span>${esc(m.evo?BEAST[m.id].evo:BEAST[m.id].n)}${m.sigil?` <i class="sig" style="--sc:${SIGILS[m.sigil].c}"></i>`:''}</span></div>`).join('')}</div>`; }

 /* ---------- entering nodes ---------- */
 function enter(id){
  const run=S().run; const n=nodeById(run,id); run.at=id; run.floor=n.y; run.visited.push(id); save();
  ({fight:()=>fight(n), elite:()=>fight(n), boss:()=>fight(n), shop:()=>shop(), camp:()=>camp(), event:()=>event(), treasure:()=>treasure()})[n.t]();
 }
 function enemyFor(n){
  const run=S().run, a=run.act, y=n.y;
  if(n.t==='boss'){
   const rule = pick(BOSS_RULES);
   if(a===1) return {opp:{name:'The Gatekeeper', hero:'gatekeeper', team:['eichwaechter','glutbaer','krakoral'], back:'drache', hpMul:1.1}, diff:'schwer', jokers:3, levels:3, rule};
   return {opp:{name:'The Storm Tyrant', hero:'tyrant', team:['donnerdrache','phoenix','eichwaechter'], back:'holo', hpMul:1.3, evoAll:true}, diff:'schwer', jokers:5, levels:6, rule};
  }
  const elite = n.t==='elite';
  const hpMul = .45 + y*.04 + (a-1)*.35 + (elite?.2:0);
  return {opp:{name:(elite?'Elite ':'')+pick(NAMES_BOT), hero:pick(HEROES).id, team:Meta.randomTeam(3), back:pick(BACKS).id, hpMul, evoAll: elite&&a===2}, diff: elite||a===2?'schwer': y<3?'leicht':'normal', jokers: Math.floor(y/2)+(a-1)*2+(elite?2:0), levels: Math.floor(y/3)+(a-1)*2+(elite?1:0), rule:null};
 }
 function fight(n){
  const run=S().run; const E=enemyFor(n);
  if(n.t==='boss') Meta.modal(E.opp.name, `<p>The boss of ${ACTS[run.act].n.split('—')[1]} stands before you.</p><p class="boss-rule"><b>${E.rule.n}:</b> ${E.rule.d}</p>`, [{t:'Fight!', c:'red', f:go}]);
  else go();
  function go(){
   startMatch({mode:'journey', diff:E.diff, title:`${n.t==='boss'?'BOSS':n.t==='elite'?'Elite':'Fight'} · Act ${run.act}`, me:null, carry:run.P, opp:E.opp, ctrl:['human','bot'], noShop:true, oppJokers:E.jokers, oppLevels:E.levels, rule:E.rule?E.rule.k:null, ruleName:E.rule?E.rule.n:null,
    onEnd:r=>afterFight(n, r)});
  }
 }
 function afterFight(n, r){
  const run=S().run; run.P=r.player; // same object, now with updated HP
  r.player.hand=[]; r.player.draw=[]; r.player.played=[];
  if(!r.won){ endRun(false); return; }
  const worn=[]; r.player.jokers.forEach(x=>{ x.life=(x.life??3)-1; if(x.life<=0) worn.push(JOKER[x.id].n); }); r.player.jokers=r.player.jokers.filter(x=>x.life>0); if(worn.length) setTimeout(()=>toast(`${worn.join(', ')} wore out`),600);
  S().stats.wins++; Meta.track('win');
  const coins = n.t==='boss'?25 : n.t==='elite'?18 : 10; run.P.coins+=coins;
  if(n.t==='boss'){
   if(run.act===2){ endRun(true); return; }
   run.P.hero.hp=run.P.hero.maxHp;
   reward('boss', coins, ()=>{ run.act=2; run.floor=-1; run.at=null; run.visited=[]; run.map=genMap(2, Date.now()&0xffffff); save(); show(); setTimeout(()=>Meta.modal(ACTS[2].n, `<p>${ACTS[2].sub}</p><p>Your team is fully healed. Enemies are much stronger now.</p>`, [{t:'Onward!', c:'gold'}]),400); });
   return;
  }
  reward(n.t, coins, ()=>{ save(); show(); });
 }

 /* ---------- reward choice (1 of 3) ---------- */
 function jokerChoice(minR){ const order={com:0,unc:1,rare:2,leg:3}; const P=S().run.P; let pool=P.jokerPool.filter(id=>!P.jokers.some(j=>j.id===id) && order[JOKER[id].r]>=order[minR]); if(!pool.length) pool=JOKERS.filter(j=>!P.jokers.some(x=>x.id===j.id)).map(j=>j.id); return pick(pool); }
 function rollRewards(kind){
  const P=S().run.P; const out=[];
  const jr = kind==='boss'?'rare': kind==='elite'?'unc':'com';
  out.push({t:'joker', id:jokerChoice(jr), ed: rnd()<(kind==='fight'?.08:.25)? pick(['foil','holo','poly']):null});
  const opts=[{t:'magic', id:pick(P.magicPool)}, {t:'lvl', id:pick(HANDS.slice(1,7)).k}, {t:'enchant'}, {t:'heal'}];
  shuffle(opts); out.push(opts[0], opts[1]);
  if(kind!=='fight') out[1]={t:'joker', id:jokerChoice(jr==='com'?'unc':jr), ed:null};
  return out;
 }
 function rewardHTML(it, P){
  if(it.t==='joker') return jokerHTML({id:it.id, ed:it.ed});
  if(it.t==='magic') return magicHTML(it.id);
  if(it.t==='lvl') return `<div class="lvl-card"><div class="pl"></div>${esc(HANDS[HAND_IDX[it.id]].n)}<br><small>+1 level</small></div>`;
  if(it.t==='enchant') return `<div class="lvl-card" style="filter:hue-rotate(120deg)"><div class="pl"></div>Enchant<br><small>3 random cards get enhanced</small></div>`;
  if(it.t==='heal') return `<div class="lvl-card heal-card"><div class="pl"></div>Team Tonic<br><small>Heal your hero 30%</small></div>`;
 }
 function takeReward(it){
  const P=S().run.P;
  if(it.t==='joker'){ if(P.jokers.length>=5){ P.jokers.shift(); toast('Your oldest Artifact made room.'); } P.jokers.push({id:it.id, ed:it.ed}); }
  if(it.t==='magic'){ if(P.magic.length>=4) P.magic.shift(); P.magic.push(it.id); }
  if(it.t==='lvl') P.levels[it.id]=(P.levels[it.id]||1)+1;
  if(it.t==='enchant') shuffle(P.deck.slice()).slice(0,3).forEach(c=>c.enh=pick(['bonus','mult','glas','gold','stein']));
  if(it.t==='heal') P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+Math.round(P.hero.maxHp*.3));
 }
 function reward(kind, coins, then){
  const P=S().run.P; const items=rollRewards(kind);
  Meta.modal(kind==='boss'?'Boss defeated!':kind==='elite'?'Elite defeated!':'Victory!', `<p>+${coins} coins. Choose <b>one</b> reward:</p><div class="rew-row">${items.map((it,i)=>`<div class="rew" data-rw="${i}">${rewardHTML(it,P)}<div class="rew-n">${it.t==='joker'?esc(JOKER[it.id].n):it.t==='magic'?esc(MAG[it.id].n):''}</div></div>`).join('')}</div><button class="btn small" id="rw-skip" style="margin-top:14px">Skip</button>`, []);
  FX.confetti(60);
  $$('[data-rw]').forEach(el=>el.onclick=()=>{ takeReward(items[+el.dataset.rw]); $('#modal').classList.remove('on'); SFX.buy(); then(); });
  $('#rw-skip').onclick=()=>{ $('#modal').classList.remove('on'); then(); };
 }

 /* ---------- shop node ---------- */
 function shop(){
  SFX.mood('shop'); const P=S().run.P; const host=$('#runshop'); host.classList.add('on');
  renderShop(host, P, {title:'MERCHANT', leaveText:'Leave', rerollBase:3,
   extras:()=>[{t:'bigheal',p:priceOf(P,6)}, {t:'sigil',id:pick(Object.keys(SIGILS)),p:priceOf(P,7)}, {t:'remove',p:priceOf(P,5)}],
   onChange:()=>save(), onLeave:()=>{ SFX.mood('map'); host.classList.remove('on'); setTimeout(()=>host.innerHTML='',400); save(); show(); }});
 }

 /* ---------- campfire ---------- */
 function camp(){
  const P=S().run.P;
  Meta.modal('Campfire', `<div class="ev-art">${campSVG()}</div><p>The fire crackles. Your Beasts gather around. Choose one:</p>`, [
   {t:'Rest: heal 35%', c:'green', f:()=>{ P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+Math.round(P.hero.maxHp*.35)); SFX.heal(); done(); }},
   {t:'Train: +1 level to a hand', c:'blue', f:()=>train()},
   {t:'Enchant 3 cards', c:'violet', f:()=>{ shuffle(P.deck.slice()).slice(0,3).forEach(c=>c.enh=pick(['bonus','mult','glas','gold','stein'])); toast('3 cards were enchanted'); SFX.heal(); done(); }},
  ]);
  function train(){ const opts=shuffle(HANDS.slice(1,8).map(h=>h.k)).slice(0,3);
   Meta.modal('Train', `<p>Which hand do you want to practise?</p>`, opts.map(k=>({t:`${HANDS[HAND_IDX[k]].n} (Lv ${(P.levels[k]||1)+1})`, c:'blue', f:()=>{ P.levels[k]=(P.levels[k]||1)+1; SFX.buy(); done(); }}))); }
  function done(){ save(); show(); }
 }
 function campSVG(){ return `<svg viewBox="0 0 240 140"><defs><radialGradient id="cfg"><stop offset="0" stop-color="#ffb648" stop-opacity=".8"/><stop offset="1" stop-color="#ffb648" stop-opacity="0"/></radialGradient></defs><rect width="240" height="140" fill="#0d0a1e"/>${Array.from({length:30},(_,i)=>`<circle cx="${(i*53)%240}" cy="${(i*29)%70}" r="${i%3?.8:1.4}" fill="#fff" opacity=".7"/>`).join('')}<circle cx="120" cy="100" r="70" fill="url(#cfg)"/><path d="M0 120q60-14 120 0t120 0V140H0Z" fill="#1a1028"/><path d="M96 118l48-10M96 108l48 10" stroke="#6b4a24" stroke-width="7" stroke-linecap="round"/><path d="M120 60c8 14 22 18 16 36-4 10-12 12-16 12s-12-2-16-12c-6-18 8-22 16-36z" fill="#ff7a1c"><animate attributeName="d" values="M120 60c8 14 22 18 16 36-4 10-12 12-16 12s-12-2-16-12c-6-18 8-22 16-36z;M120 54c10 14 20 20 16 40-4 10-12 12-16 12s-12-2-16-12c-4-20 6-24 16-40z;M120 60c8 14 22 18 16 36-4 10-12 12-16 12s-12-2-16-12c-6-18 8-22 16-36z" dur="1s" repeatCount="indefinite"/></path><path d="M120 80c4 8 10 10 7 20-2 5-5 6-7 6s-5-1-7-6c-3-10 3-12 7-20z" fill="#fff1a0"/></svg>`; }

 /* ---------- treasure ---------- */
 function treasure(){
  const items=[0,1,2].map(i=>({t:'joker', id:jokerChoice(i===2?'unc':'com'), ed: i===0&&rnd()<.4? pick(['foil','holo','poly']):null}));
  const P=S().run.P;
  Meta.modal('Treasure Chest', `<p>The lid creaks open. Take <b>one</b> Artifact:</p><div class="rew-row">${items.map((it,i)=>`<div class="rew" data-rw="${i}">${jokerHTML({id:it.id,ed:it.ed})}<div class="rew-n">${esc(JOKER[it.id].n)}</div></div>`).join('')}</div><button class="btn small" id="rw-skip" style="margin-top:14px">Take 15 coins instead</button>`, []);
  SFX.rare(); FX.burst(800,420,['#ffd23f','#fff'],60,{sp:10});
  $$('[data-rw]').forEach(el=>el.onclick=()=>{ takeReward(items[+el.dataset.rw]); $('#modal').classList.remove('on'); SFX.buy(); save(); show(); });
  $('#rw-skip').onclick=()=>{ P.coins+=15; $('#modal').classList.remove('on'); SFX.coin(); save(); show(); };
 }

 /* ---------- strange events ---------- */
 const EVENTS = [
  {id:'well', n:'The Whispering Well', e:1, emb:'eye', txt:'A voice rises from the black water: <i>"Feed me… and I shall feed you."</i>', ch:P=>[
   {t:'Toss in 8 coins', ok:P.coins>=8, f:()=>{ P.coins-=8; const id=jokerChoice('unc'); if(P.jokers.length>=5) P.jokers.shift(); P.jokers.push({id,ed:null}); return `Something glitters in the bucket: <b>${esc(JOKER[id].n)}</b>!`; }},
   {t:'Drink the water', f:()=>{ P.hero.hp=Math.min(P.hero.maxHp,P.hero.hp+Math.round(P.hero.maxHp*.3)); shuffle(P.deck.slice()).slice(0,2).forEach(c=>c.enh='stein'); return 'Your hero feels refreshed (+30% HP)… but 2 of your cards turned to <b>stone</b>.'; }},
   {t:'Walk away', f:()=>'You leave the voice behind. It laughs softly.'}]},
  {id:'collector', n:'The Hooded Collector', e:3, emb:'cards', txt:'A figure in a long coat flips through a deck of strange cards. <i>"Such dull cards you carry. I could take them off your hands…"</i>', ch:P=>[
   {t:'Give him your 4 lowest cards (+6 coins)', f:()=>{ P.deck.sort((a,b)=>a.r-b.r); P.deck.splice(0,4); P.coins+=6; return 'He grins and pockets the cards. Your deck feels sharper.'; }},
   {t:'Trade your oldest Artifact for a rare one', ok:P.jokers.length>0, f:()=>{ const old=P.jokers.shift(); const id=jokerChoice('rare'); P.jokers.push({id,ed:null}); return `${esc(JOKER[old.id].n)} vanishes into his coat. You receive <b>${esc(JOKER[id].n)}</b>.`; }},
   {t:'Leave', f:()=>'"Another time, then."'}]},
  {id:'shrine', n:'The Bone Shrine', e:0, emb:'skull', txt:'Old bones lie in a perfect circle. The air hums. Something here wants an offering.', ch:P=>[
   {t:'Offer blood (−20% HP)', f:()=>{ P.hero.hp=Math.max(1,P.hero.hp-Math.round(P.hero.maxHp*.2)); const ks=shuffle(HANDS.slice(1,7).map(h=>h.k)).slice(0,2); ks.forEach(k=>P.levels[k]=(P.levels[k]||1)+1); return `The bones glow. <b>${ks.map(k=>HANDS[HAND_IDX[k]].n).join('</b> and <b>')}</b> gain a level.`; }},
   {t:'Pray', f:()=>{ shuffle(P.deck.slice()).slice(0,3).forEach(c=>c.enh=pick(['bonus','mult','glas','gold'])); return '3 of your cards shimmer with new power.'; }},
   {t:'Back away slowly', f:()=>'Nothing follows you. Probably.'}]},
  {id:'wild', n:'A Wild Beast', e:2, emb:'paw', txt:'A wild Beast steps out of the bushes and studies your team with curious eyes.', ch:P=>{ const pool=BEASTS.filter(b=>!b.event && !P.team.some(m=>m.id===b.id)); const W=pick(pool); const k=ri(P.team.length); const old=P.team[k];
   return [
   {t:`Befriend ${W.n} (replaces ${BEAST[old.id].n})`, f:()=>{ P.team[k]=makeMon(W.id); return `<b>${esc(W.n)}</b> joins your team! ${esc(BEAST[old.id].n)} wanders back into the wild.`; }},
   {t:'Leave it be', f:()=>'It watches you go.'}]; }},
  {id:'gamble', n:'The Grinning Dealer', e:3, emb:'dice', txt:'A man with too many teeth shuffles a deck. <i>"Double or nothing, friend?"</i>', ch:P=>[
   {t:`Bet half your coins (${Math.floor(P.coins/2)})`, ok:P.coins>=2, f:()=>{ const b=Math.floor(P.coins/2); if(rnd()<.5){ P.coins+=b; SFX.win(); return `You win! <b>+${b} coins</b>.`; } P.coins-=b; SFX.lose(); return `The dealer laughs. You lose <b>${b} coins</b>.`; }},
   {t:'Walk on', f:()=>'"Your loss."'}]},
  {id:'mirror', n:'The Mirror Pool', e:1, emb:'gem', txt:'The water is perfectly still. Your reflection winks at you.', ch:P=>[
   {t:'Reach into the reflection', f:()=>{ const src=P.deck.filter(c=>c.enh).concat(P.deck); const c=pick(src); P.deck.push({...c, id:CARD_ID++}); P.deck.push({...c, id:CARD_ID++}); return `You pull out two copies of your <b>${RANKS[c.r]} of ${EL[c.s].n}</b>${c.enh?' ('+ENH[c.enh].n+')':''}.`; }},
   {t:'Smash it (+12 coins, −100 HP)', f:()=>{ P.coins+=12; P.hero.hp=Math.max(1,P.hero.hp-100); return 'Shards everywhere. Coins glitter in them.'; }},
   {t:'Leave', f:()=>'The reflection looks disappointed.'}]},
  {id:'lantern', n:'The Lantern Keeper', e:0, emb:'star', txt:'An old woman holds a lantern with a tiny flame inside. <i>"Give me a memory, and I will give you a future."</i>', ch:P=>{ const m=P.team.find(x=>!x.evo)||P.team[0];
   return [
   {t:`Give a Artifact – ${BEAST[m.id].n} evolves`, ok:P.jokers.length>0 && !m.evo, f:()=>{ const j=P.jokers.splice(ri(P.jokers.length),1)[0]; m.evo=true; return `${esc(JOKER[j.id].n)} fades away. <b>${esc(BEAST[m.id].n)}</b> evolves into <b>${esc(BEAST[m.id].evo)}</b>!`; }},
   {t:'Decline', f:()=>'"The flame will wait."'}]; }},
 ];
 function event(){
  const run=S().run, P=run.P; let pool=EVENTS.filter(e=>!run.seen.includes(e.id)); if(!pool.length){ run.seen=[]; pool=EVENTS; }
  const E=pick(pool); run.seen.push(E.id); const ch=E.ch(P);
  const art = `<div class="ev-art"><svg class="pxl pxflat" data-ps="3" viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice">${sceneSVG(E.e,'ev'+(++_uid))}</svg><div class="ev-emb">${embSVG(E.emb,'#fff')}</div></div>`;
  Meta.modal(E.n, `${art}<p class="ev-txt">${E.txt}</p>`, ch.map(c=>({t:c.t, c:c.ok===false?'':'gold', f:()=>{ if(c.ok===false){ toast('You can\'t do that right now.'); SFX.bad(); setTimeout(event2,10); return; } const out=c.f(); save(); Meta.modal(E.n, `${art}<p class="ev-txt">${out}</p>`, [{t:'Continue', c:'blue', f:()=>show()}]); }})));
  function event2(){ Meta.modal(E.n, `${art}<p class="ev-txt">${E.txt}</p>`, ch.map(c=>({t:c.t, c:c.ok===false?'':'gold', f:()=>{ if(c.ok===false){ setTimeout(event2,10); return; } const out=c.f(); save(); Meta.modal(E.n, `${art}<p class="ev-txt">${out}</p>`, [{t:'Continue', c:'blue', f:()=>show()}]); }}))); }
 }

 /* ---------- end of run ---------- */
 function endRun(won){
  const st=S(), run=st.run; if(!run) return;
  const floors = (run.act-1)*ROWS + Math.max(0,run.floor+1);
  let stars = floors*15 + (run.act>1?150:0) + (won?400:0);
  st.stats.runBest=Math.max(st.stats.runBest||0, floors);
  if(won){ st.stats.runsWon=(st.stats.runsWon||0)+1; const locked=JOKERS.filter(j=>!st.jokers.includes(j.id)); shuffle(locked).slice(0,2).forEach(j=>st.jokers.push(j.id)); }
  st.stars+=stars; st.run=null; Meta.save();
  if(won){ SFX.win(); FX.confetti(200); }
  Meta.modal(won?'Journey complete!':'The journey ends…', `<p>${won?'You defeated the Storm Tyrant! Two new Artifacts were added to your collection.':`You made it to ${ACTS[run.act].n.split('—')[0].trim()}, floor ${Math.max(1,run.floor+1)}.`}</p><p class="bigstar">+${stars} <span class="ico-star"></span></p>`, [{t:'New run', c:'gold', f:()=>start()},{t:'Menu', c:'blue', f:()=>Meta.show('menu')}]);
 }
 return {start, resume};
})();

Meta.boot();
