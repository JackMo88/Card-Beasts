/* ===================== CARD BEASTS – MENUS, COLLECTION, ADVENT, ONLINE ===================== */
'use strict';
const todayStr = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const yesterdayStr = () => { const d=new Date(); d.setDate(d.getDate()-1); return todayStr(d); };
const SAVE_KEY = 'cardbeasts_v3';
const rgb = c => `rgb(${c.map(v=>Math.round(v*255)).join(',')})`;

const Meta = (()=>{
 const DEF = () => ({v:3, name:'Player', stars:150,
  beasts:{funkel:{s:0},blubbo:{s:0},moosling:{s:0},zappi:{s:0}}, jokers:START_JOKERS.slice(), magic:START_MAGIC.slice(),
  backs:['klassik'], tables:['gruen'], team:['funkel','blubbo','moosling'], hero:'knight', heroes:['knight','witch'], equip:{shiny:{}, back:'klassik', table:'gruen'},
  advent:{year:0, opened:{}, streak:0, last:''}, login:{last:'', streak:0}, quests:{date:'', list:[]},
  stats:{wins:0, losses:0, played:0, runBest:0, runsWon:0, packs:0}, daily:{date:'', done:false}, run:null,
  set:{sound:true, music:true, speed:1}, updated:0});
 let S = DEF();
 const merge = (d, s) => { for(const k in d){ if(s[k]===undefined) s[k]=d[k]; else if(d[k] && typeof d[k]==='object' && !Array.isArray(d[k])) merge(d[k], s[k]); } return s; };
 try{ const raw=localStorage.getItem(SAVE_KEY); if(raw) S=merge(DEF(), JSON.parse(raw)); }catch(e){}
 const fixTeam = () => { S.team = S.team.filter(id=>S.beasts[id]); for(const id of Object.keys(S.beasts)) if(S.team.length<3 && !S.team.includes(id)) S.team.push(id); };
 fixTeam();

 /* ---------- saving (local + cloud) ---------- */
 const Cloud = {ref:null, busy:false, again:false, on:false};
 let saveT=null;
 function save(){ S.updated=Date.now(); try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} clearTimeout(saveT); saveT=setTimeout(cloudWrite,1500); renderWallet(); }
 async function cloudWrite(){ if(!Cloud.ref) return; if(Cloud.busy){ Cloud.again=true; return; } Cloud.busy=true;
  try{ await Cloud.ref.set(JSON.parse(JSON.stringify(S))); }catch(e){ if(e&&e.code==='invalid_argument'){ Cloud.ref=null; setCloud(false); } }
  Cloud.busy=false; if(Cloud.again){ Cloud.again=false; cloudWrite(); } }
 function setCloud(on){ Cloud.on=on; $('#m-cloud').textContent = on? 'Cloud save on – same progress on every device' : 'Progress saved in this browser'; }
 async function cloudInit(){
  setCloud(false);
  try{ if(!window.claude||!claude.use) return;
   const [db,user] = await Promise.all([claude.use('db'), claude.use('user')]);
   if(!db||!user) return; const id = await user.id(); if(!id) return;
   const ref = db.doc(`data/users/${id}/save`);
   const snap = await Promise.race([ref.get(), new Promise((_,rj)=>setTimeout(()=>rj('timeout'),10000))]);
   if(snap.exists){ const d=snap.data(); if(d && d.v===3 && (d.updated||0) > (S.updated||0)){ S = merge(DEF(), JSON.parse(JSON.stringify(d))); fixTeam(); try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} refreshAll(); toast('Progress loaded from the cloud'); } }
   Cloud.ref = ref; setCloud(true); if(!snap.exists || (snap.data()?.updated||0) < S.updated) cloudWrite();
  }catch(e){ setCloud(false); }
 }

 /* ---------- screens ---------- */
 let cur='menu';
 const R = {};
 function show(name){ cur=name; $$('.screen').forEach(s=>s.classList.toggle('active', s.id==='scr-'+name)); $('#tip').classList.remove('on');
  if(name==='advent') SNOW.start(); else SNOW.stop();
  SFX.mood(({menu:'menu',map:'map',advent:'advent',match:'battle'})[name]||'menu');
  if(name!=='match') BG.set((TABLES.find(t=>t.id===(name==='advent'?'weihnacht':name==='map'?'mitternacht':S.equip.table))||TABLES[0]).c);
  (R[name]||(()=>{}))(); }
 document.addEventListener('click', e=>{ const g=e.target.closest('[data-go]'); if(g){ SFX.card(); show(g.dataset.go); } });
 function renderWallet(){ $$('#m-stars,.w-stars').forEach(e=>e.textContent=S.stars); }
 function refreshAll(){ applySettings(); show(cur==='match'?'menu':cur); }

 /* ---------- modal ---------- */
 function modal(title, html, btns, sticky){ const m=$('#modal'); m.innerHTML=`<div class="mbox panel"><h2>${title}</h2><div>${html}</div>${btns.length?`<div class="mb">${btns.map((b,i)=>`<button class="btn ${b.c||''}" data-mb="${i}" style="font-size:22px;padding:12px 22px">${b.t}</button>`).join('')}</div>`:''}</div>`; m.classList.add('on');
  $$('[data-mb]',m).forEach(b=>b.onclick=()=>{ m.classList.remove('on'); SFX.card(); const f=btns[+b.dataset.mb].f; f&&f(); }); }
 function helpModal(){ modal('Quick help', `<div class="help-list">
  <p><b>1.</b> Click up to <b>5 cards</b>. The left panel shows which poker hand it is.</p>
  <p><b>2.</b> <b>Discard</b> swaps cards for new ones. <b>Play hand</b> uses them.</p>
  <p><b>3.</b> Points = <span class="k c">Chips</span> × <span class="k m">Mult</span>.</p>
  <p><b>4.</b> <b>Attack</b>: your points are damage. <b>Defend</b>: your points become a shield and you get +1 Energy next round.</p>
  <p><b>5.</b> Each Beast has a <b>skill</b> (costs Energy). Click a bench Beast to <b>swap</b> it in (1 Energy).</p>
  <p><b>6.</b> Knock out all 3 enemy Beasts to win. Hover over anything for details.</p></div>`, [{t:'Got it', c:'blue'}]); }

 /* ---------- menu ---------- */
 R.menu = function(){ renderWallet();
  $('#m-team').innerHTML = `<div class="mt mt0">${heroCard(S.hero,{s:.9})}</div>` + S.team.slice(0,2).map((id,i)=>`<div class="mt mt${i+1}">${beastCard(id,{shiny:S.equip.shiny[id]&&S.beasts[id]?.s,s:.62})}</div>`).join('');
  const adv=adventState(); $('#m-adv-badge').classList.toggle('on', adv.todayOpen);
  ensureQuests(); const ready=S.quests.list.filter(q=>q.p>=QD(q.id).goal && !q.c).length; const b=$('#m-q-badge'); b.textContent=ready; b.classList.toggle('on', ready>0); };

 /* ---------- modes ---------- */
 const MODES = [
  {id:'journey', n:'Journey', c1:'#6a3ad8', c2:'#2a1260', el:2, heroes:['knight'], tag:'Roguelike', d:'Walk a map of fights, elites, merchants and strange events. Beat 2 acts and their bosses.'},
  {id:'duel', n:'Versus', c1:'#e8413a', c2:'#5a1010', el:0, heroes:['knight','witch'], tag:'vs AI', d:'Hero against hero. Shop after every round. Pick your difficulty.', diff:true},
  {id:'daily', n:'Daily Challenge', c1:'#e8a21a', c2:'#5a3a08', el:3, heroes:['gambler'], tag:'New every day', d:''},
  {id:'multi', n:'Multiplayer', c1:'#2a8ae8', c2:'#0c2a5a', el:1, heroes:['ranger','tamer'], tag:'Friends', d:'Play a friend online with a room code – or two people on one screen.'},
 ];
 R.modes = function(){
  const daily=dailyRule(); const run=S.run; const dd=S.daily.date===todayStr()&&S.daily.done;
  const art=(M_,i)=>`<div class="mc-art"><svg class="pxl pxflat" data-ps="3" viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice">${sceneSVG(M_.el,'mca'+i)}</svg><div class="mc-heroes ${M_.heroes.length>1?'two':''}">${M_.heroes.map((h,k)=>`<div class="mc-h">${heroSVG(h,{flip:k===1})}</div>`).join(M_.heroes.length>1?'<div class="mc-vs">VS</div>':'')}</div></div>`;
  const btns=M_=> M_.id==='journey'? (run?`<button class="btn gold" data-act="continue">Continue · Act ${run.act}</button><button class="btn tiny" data-act="new">New run</button>`:`<button class="btn gold" data-act="new">Start run</button>`)
   : M_.id==='duel'? `<div class="diff"><button class="btn tiny green" data-diff="leicht">Easy</button><button class="btn tiny blue" data-diff="normal">Normal</button><button class="btn tiny red" data-diff="schwer">Hard</button></div>`
   : M_.id==='daily'? `<button class="btn gold" data-diff="normal" ${dd?'disabled':''}>${dd?'Done for today!':'Play today\'s challenge'}</button>`
   : `<div class="diff"><button class="btn blue" data-go="online">Online</button><button class="btn" data-go="hotseat">Same screen</button></div>`;
  $('#modes').innerHTML = MODES.map((M_,i)=>`<div class="mcard" data-mode="${M_.id}" style="--c1:${M_.c1};--c2:${M_.c2};--i:${i}"><div class="mc-in"><span class="mc-tag">${M_.tag}</span>${art(M_,i)}<h3 class="mc-n">${M_.n}</h3><p class="mc-d">${M_.id==='daily'?`<b>${daily.n}</b><br>${daily.d}`:M_.d}</p><div class="mc-b">${btns(M_)}</div></div></div>`).join('')
   + `<div class="mc-extra"><button class="btn small" data-x="train">Practice (training dummy)</button><button class="btn small" data-x="chaos">Chaos battle</button></div>`;
  $$('#modes [data-diff]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); SFX.card(); launch(b.closest('.mcard').dataset.mode, b.dataset.diff); });
  $$('#modes [data-go]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); SFX.card(); launch(b.dataset.go,'normal'); });
  $$('#modes [data-x]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); SFX.card(); launch(b.dataset.x,'normal'); });
  $$('#modes [data-act]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); SFX.card(); if(b.dataset.act==='continue') Journey.resume(); else if(S.run) modal('Start a new run?','<p>Your current run will be lost.</p>',[{t:'Yes, new run',c:'red',f:()=>Journey.start()},{t:'No',c:'blue'}]); else Journey.start(); });
  $$('#modes .mcard').forEach(c=>{ c.onmousemove=e=>{ const r=c.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; c.style.setProperty('--ry',(x*14)+'deg'); c.style.setProperty('--rx',(-y*10)+'deg'); }; c.onmouseleave=()=>{ c.style.setProperty('--ry','0deg'); c.style.setProperty('--rx','0deg'); }; });
  renderTeamPick();
 };
 function renderTeamPick(){
  $('#tp-heroes').innerHTML = HEROES.map(H=>{ const own=S.heroes.includes(H.id); return `<div class="tph ${S.hero===H.id?'on':''} ${own?'':'locked'}" data-tph="${H.id}" data-hero="${H.id}"><div class="tph-img">${heroSVG(H.id)}</div><span>${esc(H.n)}</span>${own?'':`<b class="tph-lock"><span class="ico-star"></span>${H.cost}</b>`}</div>`; }).join('');
  $$('[data-tph]').forEach(p=>p.onclick=()=>{ const id=p.dataset.tph; if(!S.heroes.includes(id)){ buyHero(id, renderTeamPick); return; } S.hero=id; save(); SFX.sel(); renderTeamPick(); });
  $('#tp-slots').innerHTML = [0,1,2].map(i=>{ const id=S.team[i]; return `<div class="tps ${id?'':'empty'}" data-tps="${i}">${id?`<div class="tps-img">${beastSVG(id,false,S.equip.shiny[id]&&S.beasts[id]?.s,{noShadow:1,still:1})}</div><span>${esc(BEAST[id].n)}</span>`:'<span>Empty</span>'}</div>`; }).join('');
  $('#tp-list').innerHTML = BEASTS.filter(B=>S.beasts[B.id]).map(B=>`<div class="pp ${S.team.includes(B.id)?'on':''}" data-pp="${B.id}" data-beast="${B.id}">${beastSVG(B.id,false,S.equip.shiny[B.id]&&S.beasts[B.id]?.s,{noShadow:1,still:1})}<span>${esc(B.n)}</span>${elIcon(B.el)}</div>`).join('');
  $$('[data-pp]').forEach(p=>p.onclick=()=>{ const id=p.dataset.pp; const k=S.team.indexOf(id); if(k>=0){ if(S.team.length<=1) return; S.team.splice(k,1); } else { if(S.team.length>=3) S.team.pop(); S.team.push(id); } save(); SFX.sel(); renderTeamPick(); });
  $$('[data-tps]').forEach(p=>p.onclick=()=>{ const i=+p.dataset.tps; if(i>0 && S.team[i]){ [S.team[0],S.team[i]]=[S.team[i],S.team[0]]; save(); SFX.sel(); renderTeamPick(); } });
 }
 function buyHero(id, after){ const H=HERO[id]; modal(`Unlock ${esc(H.n)}?`, `<div style="display:flex;justify-content:center">${heroCard(id,{s:.8})}</div><p>Costs <b>${H.cost} stars</b>. You have ${S.stars}.</p>`, [{t:`Unlock (${H.cost})`, c:'gold', f:()=>{ if(S.stars<H.cost){ toast('Not enough stars yet!'); SFX.bad(); return; } S.stars-=H.cost; S.heroes.push(id); S.hero=id; save(); SFX.rare(); FX.confetti(80); after&&after(); }},{t:'Not now',c:'blue'}]); }
 function teamOK(){ if(S.team.length<3){ toast('Pick 3 companion Beasts first!'); SFX.bad(); return false; } if(!S.heroes.includes(S.hero)) S.hero=S.heroes[0]; return true; }
 function randomTeam(n=3, ex=[]){ const pool=BEASTS.filter(b=>!b.event && !ex.includes(b.id)).map(b=>b.id); shuffle(pool); return pool.slice(0,n); }
 function randomOpp(extra={}){ return Object.assign({name:pick(NAMES_BOT), hero:pick(HEROES).id, team:randomTeam(), back:pick(BACKS).id}, extra); }
 function meCfg(){ return {name:S.name, hero:S.hero, team:S.team.slice(), shinies:S.team.map(id=>!!(S.equip.shiny[id]&&S.beasts[id]?.s)), back:S.equip.back}; }
 function dailyRule(){ return DAILY_RULES[hashStr(todayStr())%DAILY_RULES.length]; }
 function launch(mode, diff){
  if(mode==='online'){ if(teamOK()) show('online'); return; }
  if(!teamOK()) return;
  const dn={leicht:'Easy',normal:'Normal',schwer:'Hard'};
  if(mode==='duel') startMatch({mode, diff, title:`Quick Duel · ${dn[diff]}`, me:meCfg(), opp:randomOpp(), ctrl:['human','bot'], oppJokers:diff==='schwer'?1:0});
  if(mode==='chaos') startMatch({mode, diff:'normal', chaos:true, title:'Chaos Duel', me:meCfg(), opp:randomOpp(), ctrl:['human','bot']});
  if(mode==='train') startMatch({mode, diff:'leicht', training:true, title:'Training', me:meCfg(), opp:{name:'Training Dummy', hero:'ranger', team:['moosling','dornigel','eichwaechter'], back:'wald'}, ctrl:['human','bot']});
  if(mode==='daily'){ const r=dailyRule(); const rr=mulberry(hashStr('daily'+todayStr())); const pool=BEASTS.filter(b=>!b.event).map(b=>b.id); const team=[0,1,2].map(()=>pool.splice(Math.floor(rr()*pool.length),1)[0]); startMatch({mode, diff:'normal', rule:r.k, ruleName:r.n, title:`Daily: ${r.n}`, me:meCfg(), opp:{name:NAMES_BOT[Math.floor(rr()*NAMES_BOT.length)], hero:HEROES[Math.floor(rr()*HEROES.length)].id, team, back:'gold'}, ctrl:['human','bot']}); toast(r.d); }
  if(mode==='hotseat') startMatch({mode, diff:'normal', title:'2 Players', me:{...meCfg(), name:S.name||'Player 1'}, opp:{name:'Player 2', hero:pick(HEROES.filter(h=>h.id!==S.hero)).id, team:randomTeam(3), back:'nacht'}, ctrl:['human','human']});
 }

 /* ---------- match end ---------- */
 function onMatchEnd(r, cfg){
  let stars=0, msg='';
  if(!['hotseat','train','online'].includes(r.mode)){ S.stats.played++; r.won? S.stats.wins++ : S.stats.losses++; if(r.won) track('win'); }
  if(r.mode==='duel') stars = r.won? {leicht:40,normal:60,schwer:90}[r.diff] : 10;
  if(r.mode==='chaos') stars = r.won?70:10;
  if(r.mode==='online') stars = r.won?50:15;
  if(r.mode==='daily'){ if(r.won && !(S.daily.date===todayStr()&&S.daily.done)){ stars=80; S.daily={date:todayStr(),done:true}; msg='Daily Duel beaten!'; } else stars = r.won?20:5; }
  if(r.gaveUp) stars=0;
  S.stars+=stars; save();
  const title = r.mode==='hotseat'? (r.draw?'Draw!':`${esc(r.winnerName)} wins!`) : r.draw?'Draw!': r.won?'Victory!':'Defeat';
  const btns=[];
  if(!r.gaveUp && r.mode!=='online') btns.push({t:'Play again', c:'blue', f:()=>startMatch({...cfg, opp: ['duel','chaos'].includes(cfg.mode)?randomOpp():cfg.opp, carry:null})});
  btns.push({t:'Menu', c:'red', f:()=>show('menu')});
  modal(title, `${msg?`<p style="font-size:24px;color:var(--gold)">${msg}</p>`:''}<p>${r.rounds} rounds played.</p>${stars?`<p class="bigstar">+${stars} <span class="ico-star"></span></p>`:''}`, btns);
  if(stars) setTimeout(()=>FX.burst(800,420,['#ffbe3b','#fff'],60,{sp:9}),300);
 }

 /* ---------- collection ---------- */
 let colTab='heroes', colSel=null;
 $('#col-tabs').addEventListener('click', e=>{ const t=e.target.closest('.tab'); if(!t) return; colTab=t.dataset.tab; colSel=null; $$('.tab').forEach(x=>x.classList.toggle('on',x===t)); SFX.card(); R.collection(); });
 R.collection = function(){
  const total = HEROES.length+BEASTS.length+JOKERS.length+MAGIC.filter(m=>'zf'.includes(m.k)).length+BACKS.length+TABLES.length;
  const have = S.heroes.length+Object.keys(S.beasts).length+S.jokers.length+S.magic.length+S.backs.length+S.tables.length;
  $('#col-count').textContent=`${have} / ${total}`;
  const body=$('#col-body'); let h='';
  if(colTab==='heroes') h = HEROES.map(H=>`<div class="col-item ${S.heroes.includes(H.id)?'':'locked'} ${S.hero===H.id?'equip':''}" data-sel="${H.id}">${heroCard(H.id,{s:.56})}${S.heroes.includes(H.id)?'':`<div class="lockname"><span class="ico-star" style="width:14px;height:14px"></span> ${H.cost}</div>`}</div>`).join('');
  if(colTab==='beasts') h = BEASTS.map(B=>{ const own=S.beasts[B.id]; return `<div class="col-item ${own?'':'locked'} ${S.team.includes(B.id)?'equip':''}" data-sel="${B.id}">${beastCard(B.id,{s:.56,shiny:own&&own.s&&S.equip.shiny[B.id]})}${own?'':`<div class="lockname">${B.event?'Advent only':'Not found yet'}</div>`}</div>`; }).join('');
  if(colTab==='jokers') h = JOKERS.map(j=>`<div class="col-item ${S.jokers.includes(j.id)?'':'locked'}" data-sel="${j.id}">${jokerHTML({id:j.id})}</div>`).join('');
  if(colTab==='magic') h = MAGIC.map(m=>`<div class="col-item ${S.magic.includes(m.id)?'':'locked'}" data-sel="${m.id}">${magicHTML(m.id)}</div>`).join('');
  if(colTab==='backs') h = BACKS.map(b=>`<div class="col-item ${S.backs.includes(b.id)?'':'locked'} ${S.equip.back===b.id?'equip':''}" data-sel="${b.id}">${backHTML(b.id,110,154)}</div>`).join('');
  if(colTab==='tables') h = TABLES.map(t=>`<div class="col-item ${S.tables.includes(t.id)?'':'locked'} ${S.equip.table===t.id?'equip':''}" data-sel="${t.id}"><div class="tablesw" style="background:radial-gradient(circle at 30% 30%,${rgb(t.c[1])},${rgb(t.c[0])} 50%,${rgb(t.c[2])})"></div><div class="tablen">${esc(t.n)}</div></div>`).join('');
  body.innerHTML=h; body.className='col-body tab-'+colTab;
  $$('[data-sel]',body).forEach(x=>x.onclick=()=>{ colSel=x.dataset.sel; SFX.sel(); renderDetail(); });
  renderDetail();
 };
 function renderDetail(){
  const d=$('#col-detail'); d.className='col-detail panel';
  if(!colSel){ d.innerHTML=`<p class="detail-txt" style="color:var(--dim)">Click something to see more.</p><p class="detail-txt">You get new things from <b>booster packs</b>, the <b>advent calendar</b>, <b>quests</b> and by winning.</p>`; return; }
  if(colTab==='heroes'){ const H=HERO[colSel]; const own=S.heroes.includes(H.id);
   d.innerHTML=`<div class="det-cards">${heroCard(H.id,{s:1})}</div><div class="mb" style="display:flex;gap:10px;justify-content:center;margin-top:12px">${own?`<button class="btn blue" id="d-eq">${S.hero===H.id?'Your hero':'Choose hero'}</button>`:`<button class="btn gold" id="d-buy">Unlock · ${H.cost} stars</button>`}</div>`;
   if(own) $('#d-eq').onclick=()=>{ S.hero=H.id; save(); SFX.buy(); R.collection(); }; else $('#d-buy').onclick=()=>buyHero(H.id, R.collection); return; }
  if(colTab==='beasts'){ const B=BEAST[colSel], own=S.beasts[colSel]; const inTeam=S.team.includes(B.id); const sh=own&&own.s&&S.equip.shiny[B.id];
   d.innerHTML=`<div class="det-cards">${beastCard(B.id,{s:.78,shiny:sh})}${own?beastCard(B.id,{s:.78,evo:true,shiny:sh}):''}</div>
   ${own?`<div class="mb" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px"><button class="btn blue" id="d-eq">${inTeam?'Remove from team':'Add to team'}</button>${own.s?`<button class="btn gold" id="d-sh">${sh?'Shiny off':'Shiny on'}</button>`:''}</div>`:`<p class="detail-txt" style="color:var(--dim);text-align:center">${B.event?'Only in the advent calendar!':'Not found yet. Open Beast Packs!'}</p>`}`;
   if(own){ $('#d-eq').onclick=()=>{ if(inTeam){ if(S.team.length<=1) return; S.team.splice(S.team.indexOf(B.id),1); } else { if(S.team.length>=3) S.team.pop(); S.team.push(B.id); } save(); SFX.buy(); R.collection(); };
    if(own.s) $('#d-sh').onclick=()=>{ S.equip.shiny[B.id]=!S.equip.shiny[B.id]; save(); SFX.sel(); R.collection(); }; }
  }
  if(colTab==='jokers'){ const j=JOKER[colSel]; d.innerHTML=`<div class="det-big">${jokerHTML({id:j.id})}</div><h2 class="detail-name">${esc(j.n)}</h2><div class="detail-sub">${rarBadge(j.r)} · shop price ${j.p} coins</div><p class="detail-txt">${j.d}</p><p class="detail-txt" style="color:var(--dim)">${S.jokers.includes(j.id)?'Unlocked: shows up in shops.':'Locked: open Artifact Packs.'}</p>`; }
  if(colTab==='magic'){ const m=MAG[colSel]; d.innerHTML=`<div class="det-big">${magicHTML(m.id)}</div><h2 class="detail-name">${esc(m.n)}</h2><div class="detail-sub">${m.k==='z'?'Spell':'Trap'} · ${m.cost} Energy</div><p class="detail-txt">${m.d}</p>`; }
  if(colTab==='backs'||colTab==='tables'){ const list=colTab==='backs'?BACKS:TABLES; const it=list.find(x=>x.id===colSel); const own=(colTab==='backs'?S.backs:S.tables).includes(it.id); const key=colTab==='backs'?'back':'table';
   d.innerHTML=`${colTab==='backs'?backHTML(it.id,150,210):`<div style="height:180px;border-radius:16px;background:radial-gradient(circle at 30% 30%,${rgb(it.c[1])},${rgb(it.c[0])} 50%,${rgb(it.c[2])})"></div>`}<h2 class="detail-name">${esc(it.n)}</h2><div class="detail-sub">${rarBadge(it.r)}${it.event?' · Advent':''}</div>${own?`<button class="btn blue" id="d-eq">${S.equip[key]===it.id?'Active':'Use'}</button>`:`<p class="detail-txt" style="color:var(--dim)">${it.event?'From the advent calendar.':'From Style Packs.'}</p>`}`;
   if(own) $('#d-eq').onclick=()=>{ S.equip[key]=it.id; save(); SFX.buy(); if(key==='table') BG.set(it.c); R.collection(); }; }
 }

 /* ---------- boosters ---------- */
 R.packs = function(){ renderWallet();
  $('#packs').innerHTML = PACKS.map(p=>`<div class="pack" data-pack="${p.id}" style="background:${p.col}"><div class="art">${p.id==='beast'?beastCard(pick(BEASTS.filter(b=>!b.event)).id,{s:.55}):p.id==='joker'?`<div style="transform:scale(1.7);margin-top:50px">${jokerHTML({id:pick(JOKERS).id,ed:'holo'})}</div>`:p.id==='magic'?`<div style="transform:scale(1.7);margin-top:50px">${magicHTML(pick(MAGIC).id)}</div>`:`<div style="margin-top:30px;transform:rotate(-8deg)">${backHTML(pick(BACKS).id,120,168)}</div>`}</div><h3>${p.n}</h3><p>${p.d}</p><div class="price"><span class="ico-star"></span>${p.p}</div></div>`).join('');
  $$('[data-pack]').forEach(el=>el.onclick=()=>{ const p=PACKS.find(x=>x.id===el.dataset.pack); if(S.stars<p.p){ SFX.bad(); toast('Not enough stars! Win matches or open the advent calendar.'); return; } S.stars-=p.p; save(); openPack(p.id); });
 };
 function weighted(list, w){ const tot=list.reduce((s,x)=>s+w(x),0); let r=rnd()*tot; for(const x of list){ r-=w(x); if(r<=0) return x; } return list[0]; }
 const RW = {com:55, unc:30, rare:12, leg:3};
 function rollPack(type){
  const out=[];
  if(type==='beast'){ const B=weighted(BEASTS.filter(b=>!b.event), b=>RW[b.r]); out.push({k:'beast', id:B.id, shiny:rnd()<.05}); }
  if(type==='joker') for(let i=0;i<2;i++){ const locked=JOKERS.filter(j=>!S.jokers.includes(j.id)&&!out.some(o=>o.id===j.id)); out.push(locked.length?{k:'joker', id:weighted(locked,j=>RW[j.r]).id}:{k:'stars', v:30}); }
  if(type==='magic') for(let i=0;i<2;i++){ const locked=MAGIC.filter(m=>!S.magic.includes(m.id)&&!out.some(o=>o.id===m.id)); out.push(locked.length?{k:'magic', id:pick(locked).id}:{k:'stars', v:25}); }
  if(type==='style'){ const opts=[...BACKS.filter(b=>!b.event&&!S.backs.includes(b.id)).map(b=>({k:'back',id:b.id,r:b.r})), ...TABLES.filter(t=>!t.event&&!S.tables.includes(t.id)).map(t=>({k:'table',id:t.id,r:t.r}))]; out.push(opts.length?weighted(opts,o=>RW[o.r]):{k:'stars',v:50}); }
  return out;
 }
 function grant(o){
  if(o.k==='beast'){ const B=BEAST[o.id]; let note; const own=S.beasts[o.id];
   if(own && (!o.shiny || own.s)){ S.stars+=40; note='Duplicate: +40 stars'; } else if(own && o.shiny){ own.s=1; note='Shiny version!'; } else { S.beasts[o.id]={s:o.shiny?1:0}; note=o.shiny?'New & SHINY!':'New!'; if(S.team.length<3) S.team.push(o.id); }
   return {html:`${beastCard(o.id,{s:.72,shiny:o.shiny})}<div class="s">${note}</div>`, r:o.shiny?'leg':B.r, big:1}; }
  if(o.k==='joker'){ const j=JOKER[o.id]; if(!S.jokers.includes(o.id)) S.jokers.push(o.id); return {html:`<div style="transform:scale(1.5);margin:30px 0 26px">${jokerHTML({id:o.id})}</div><div class="t">${esc(j.n)}</div>${rarBadge(j.r)}<div class="s">Now in shops!</div>`, r:j.r}; }
  if(o.k==='magic'){ const m=MAG[o.id]; if(!S.magic.includes(o.id)) S.magic.push(o.id); return {html:`<div style="transform:scale(1.5);margin:30px 0 26px">${magicHTML(o.id)}</div><div class="t">${esc(m.n)}</div><div class="s">${m.k==='z'?'Spell':'Trap'} unlocked</div>`, r:'unc'}; }
  if(o.k==='back'){ const b=BACKS.find(x=>x.id===o.id); if(!S.backs.includes(o.id)) S.backs.push(o.id); return {html:`${backHTML(o.id,120,168)}<div class="t">${esc(b.n)}</div><div class="s">Card back</div>`, r:b.r}; }
  if(o.k==='table'){ const t=TABLES.find(x=>x.id===o.id); if(!S.tables.includes(o.id)) S.tables.push(o.id); return {html:`<div class="tablesw" style="width:170px;height:110px;background:radial-gradient(circle at 30% 30%,${rgb(t.c[1])},${rgb(t.c[0])} 50%,${rgb(t.c[2])})"></div><div class="t">${esc(t.n)}</div><div class="s">Table theme</div>`, r:t.r}; }
  if(o.k==='stars'){ S.stars+=o.v; return {html:`<span class="ico-star" style="width:110px;height:110px"></span><div class="t">+${o.v} stars</div>`, r:'com'}; }
  if(o.k==='shiny'){ const ids=Object.keys(S.beasts).filter(id=>!S.beasts[id].s); const id=ids.length?pick(ids):null; if(id){ S.beasts[id].s=1; S.equip.shiny[id]=true; return {html:`${beastCard(id,{s:.72,shiny:true})}<div class="s">Shiny ${esc(BEAST[id].n)}!</div>`, r:'leg', big:1}; } S.stars+=150; return {html:`<span class="ico-star" style="width:110px;height:110px"></span><div class="t">+150 stars</div><div class="s">All your Beasts already shine!</div>`, r:'rare'}; }
 }
 function openPack(type){
  const items=rollPack(type).map(grant); S.stats.packs++; track('pack'); save();
  const ov=document.createElement('div'); ov.className='pack-open on';
  ov.innerHTML=`<div class="reveal-row">${items.map((it,i)=>`<div class="rv r-${it.r} ${it.big?'rv-big':''}" data-i="${i}"><div class="rv-back"><div class="bk-emb"></div></div><div class="rv-front">${it.html}</div></div>`).join('')}</div><div class="open-hint">Click the cards to reveal them</div>`;
  $('#stage').appendChild(ov); SFX.pack(); FX.burst(800,450,['#fff','#ffe680','#ff5ad1'],60,{sp:12});
  let n=0; const done=()=>{ ov.querySelector('.open-hint').innerHTML=`<button class="btn big gold" style="width:300px" id="po-ok">Awesome!</button>`; $('#po-ok').onclick=()=>{ ov.remove(); SFX.card(); (R[cur]||(()=>{}))(); }; };
  $$('.rv',ov).forEach(c=>c.onclick=()=>{ if(c.classList.contains('flip')) return; c.classList.add('flip'); n++; const it=items[+c.dataset.i]; const p=elCenter(c);
   if(it.r==='rare'||it.r==='leg'){ SFX.rare(); FX.burst(p.x,p.y,[it.r==='leg'?'#ffb92e':'#ff5ad1','#fff'],70,{sp:11}); FX.ring(p.x,p.y,'#fff',80); } else { SFX.door(); FX.burst(p.x,p.y,['#fff','#9fd8ff'],24,{sp:6}); }
   if(n===items.length) done(); });
 }

 /* ---------- advent calendar ---------- */
 function adventState(){ const d=new Date(); const y=d.getFullYear(); if(S.advent.year!==y){ S.advent={year:y, opened:{}, streak:0, last:''}; }
  const dec = d.getMonth()===11; const day = dec? d.getDate() : (d.getMonth()<11? 0 : 25);
  return {day, dec, todayOpen: dec && day<=24 && !S.advent.opened[day]}; }
 R.advent = function(){ renderWallet(); const st=adventState(); const day=st.day;
  const opened = Object.keys(S.advent.opened).length;
  $('#adv-info').innerHTML = `<span>${opened} / 24 doors open</span><span>Streak: ${S.advent.streak} day${S.advent.streak===1?'':'s'}</span><span>${!st.dec&&day===0?'Starts on December 1st':day<=24?`Today is December ${day}`:'Merry Christmas!'}</span>`;
  $('#adv-house').innerHTML = ADV_ORDER.map(n=>{ const rw=ADVENT[n]; const op=S.advent.opened[n]; const cls = op?'open': n===day?'today': n<day||day>24?'missed':'future';
   return `<div class="door ${cls}" data-door="${n}"><div class="in">${rewardIcon(rw)}<div class="lbl">${rewardText(rw)}</div></div><div class="lid ${rw.big?'gold':''}"><span>${n}</span></div><svg class="bow" viewBox="0 0 54 30"><path d="M27 15C18 2 4 2 6 12s15 6 21 3zM27 15c9-13 23-13 21-3s-15 6-21 3z" fill="#ffd86a" stroke="#8a5a10" stroke-width="2"/><circle cx="27" cy="15" r="5" fill="#ffbe3b" stroke="#8a5a10" stroke-width="2"/></svg></div>`; }).join('');
  $$('.door').forEach(d=>d.onclick=()=>doorClick(+d.dataset.door, d));
 };
 function rewardIcon(rw){
  if(rw.t==='stars') return `<span class="ico-star" style="width:50px;height:50px"></span>`;
  if(rw.t==='pack') return `<div style="width:44px;height:58px;border-radius:6px;background:${PACKS.find(p=>p.id===rw.v).col};box-shadow:0 3px 0 #0005"></div>`;
  if(rw.t==='back') return backHTML(rw.v,40,56);
  if(rw.t==='table'){ const t=TABLES.find(x=>x.id===rw.v); return `<div style="width:58px;height:38px;border-radius:8px;background:radial-gradient(${rgb(t.c[1])},${rgb(t.c[0])})"></div>`; }
  if(rw.t==='beast') return `<div style="width:76px;height:76px">${beastSVG(rw.v,false,false,{noShadow:1,still:1})}</div>`;
  if(rw.t==='shiny') return `<span style="font:700 40px var(--px);color:#fff;text-shadow:0 0 12px #ff5ad1">✦</span>`;
 }
 function rewardText(rw){ return rw.t==='stars'?`${rw.v} stars`:rw.t==='pack'?PACKS.find(p=>p.id===rw.v).n:rw.t==='back'?'Card back':rw.t==='table'?'Table theme':rw.t==='beast'?BEAST[rw.v].n+'!':'Shiny!'; }
 function doorClick(n, el){
  const st=adventState(); const rw=ADVENT[n];
  if(S.advent.opened[n]){ SFX.sel(); toast(`Door ${n}: ${rewardText(rw)} – already collected`); return; }
  if((!st.dec && st.day===0) || n>st.day){ SFX.bad(); const left=st.day===0?null:n-st.day; toast(left?`Wait ${left} more day${left===1?'':'s'}!`:'The calendar starts on December 1st!'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return; }
  if(n<st.day || st.day>24){ const cost=50; modal(`Catch up on door ${n}?`, `<p>You missed this door. You can still open it for <b>${cost} stars</b>.</p><p style="color:var(--dim)">Tip: come back every day – then it's free and your streak grows!</p>`, [{t:`Open (${cost})`, c:'gold', f:()=>{ if(S.stars<cost){ toast('Not enough stars'); SFX.bad(); return; } S.stars-=cost; openDoor(n, el, false); }}, {t:'Not now', c:'blue'}]); return; }
  openDoor(n, el, true);
 }
 function openDoor(n, el, onTime){
  const rw=ADVENT[n]; S.advent.opened[n]=onTime?'t':'l';
  if(onTime){ S.advent.streak = S.advent.last===yesterdayStr()? S.advent.streak+1 : 1; S.advent.last=todayStr(); }
  el.classList.add('open'); SFX.door(); const c=elCenter(el); FX.burst(c.x,c.y,['#ffd23f','#fff','#ff3b3b','#36c96a'],50,{sp:9});
  setTimeout(()=>{
   if(rw.t==='pack'){ save(); openPack(rw.v); return; }
   const o = rw.t==='stars'?{k:'stars',v:rw.v + (onTime?Math.min(S.advent.streak,10)*5:0)}: rw.t==='back'?{k:'back',id:rw.v}: rw.t==='table'?{k:'table',id:rw.v}: rw.t==='beast'?{k:'beast',id:rw.v,shiny:false}:{k:'shiny'};
   const g = grant(o); if(rw.bonus) S.stars+=rw.bonus; save();
   modal(`Door ${n}`, `<div class="door-rew">${g.html}</div>${rw.t==='stars'&&onTime&&S.advent.streak>1?`<p>Includes a streak bonus for ${S.advent.streak} days in a row!</p>`:''}${rw.bonus?`<p>+${rw.bonus} bonus stars!</p>`:''}`, [{t:'Yay!', c:'gold', f:()=>R.advent()}]);
   if(g.r==='leg') FX.confetti(120);
  }, 700);
 }

 /* ---------- daily bonus & quests ---------- */
 function dailyLogin(){ const t=todayStr(); if(S.login.last===t) return; S.login.streak = S.login.last===yesterdayStr()? S.login.streak+1 : 1; S.login.last=t; const bonus=20+Math.min(S.login.streak-1,6)*5; S.stars+=bonus; save();
  const adv=adventState().todayOpen;
  setTimeout(()=>modal('Daily bonus', `<p class="bigstar">+${bonus} <span class="ico-star"></span></p><p>You've played <b>${S.login.streak} day${S.login.streak===1?'':'s'}</b> in a row. Come back tomorrow for more!</p>${adv?'<p style="color:#7dffad">A door in the advent calendar is waiting for you today!</p>':''}`, adv?[{t:'Open advent calendar', c:'green', f:()=>show('advent')},{t:'Later', c:'blue'}]:[{t:'Thanks!', c:'gold'}]), 700); }
 const QD = id => QUESTS.find(q=>q.id===id);
 function ensureQuests(){ const t=todayStr(); if(S.quests.date===t) return; const r=mulberry(hashStr('q'+t+S.name)); const pool=QUESTS.slice(); const list=[]; while(list.length<3){ const q=pool.splice(Math.floor(r()*pool.length),1)[0]; list.push({id:q.id,p:0,c:false}); } S.quests={date:t,list}; save(); }
 const TRACK_MAP = {win:['win','win2'], flush:['flush'], str:['str'], full:['full'], spell:['spell'], trap:['trap'], bigdmg:['bigdmg'], evolve:['evolve'], adv:['adv'], joker5:['joker5'], pack:['pack']};
 function track(evt){ ensureQuests(); let ch=false; for(const q of S.quests.list){ if((TRACK_MAP[evt]||[]).includes(q.id) && q.p<QD(q.id).goal){ q.p++; ch=true; if(q.p>=QD(q.id).goal) toast(`Quest complete: ${QD(q.id).n}`); } } if(ch) save(); }
 R.quests = function(){ ensureQuests();
  $('#quests').innerHTML = S.quests.list.map((q,i)=>{ const d=QD(q.id); const done=q.p>=d.goal; return `<div class="quest panel"><div style="flex:1"><div class="qt">${esc(d.n)}</div><div class="bar"><i style="width:${Math.min(100,q.p/d.goal*100)}%"></i></div></div><div class="qn">${Math.min(q.p,d.goal)}/${d.goal}</div><button class="btn ${q.c?'':'gold'}" data-claim="${i}" ${done&&!q.c?'':'disabled'}>${q.c?'Collected':`+${d.rew} stars`}</button></div>`; }).join('');
  $$('[data-claim]').forEach(b=>b.onclick=()=>{ const q=S.quests.list[+b.dataset.claim]; if(q.c) return; q.c=true; S.stars+=QD(q.id).rew; save(); SFX.coin(); const c=elCenter(b); FX.burst(c.x,c.y,['#ffbe3b','#fff'],30,{sp:7}); R.quests(); });
  const st=S.stats; $('#stats').innerHTML=[['Wins',st.wins],['Losses',st.losses],['Best Journey',st.runBest?`Act ${Math.ceil(st.runBest/9)}`:'–'],['Runs won',st.runsWon]].map(([a,b])=>`<div class="stat panel"><b>${b}</b><span>${a}</span></div>`).join('');
 };

 /* ---------- how to play ---------- */
 R.howto = function(){
  const H=[
   ['The goal','Two <b>heroes</b> face each other. Every round both play a poker hand at the same time. Your points become <b>damage</b>. Bring the enemy hero to 0 HP to win.','Your Ember Knight has 3200 HP. Hit for 800 four times and the enemy is down.'],
   ['Pick cards','You hold 8 cards. Click up to <b>5 cards</b> – they jump up. Drag cards left or right to sort them yourself.','Two 7s = <b>Pair</b>. Three 7s = <b>Three of a Kind</b>.'],
   ['Poker hands','High Card < Pair < Two Pair < Three of a Kind < Straight < Flush < Full House < Four of a Kind < Straight Flush.','Straight = 5 numbers in a row (4-5-6-7-8). Flush = 5 cards of the same element.'],
   ['Chips × Mult','Every hand has <b>Chips</b> (blue) and <b>Mult</b> (red). Each scored card adds Chips. At the end: Chips × Mult = your points.','Pair of 10s: 10 + 10 + 10 = 30 Chips, Mult 2 → 30 × 2 = 60.'],
   ['Attack or Defend','<b>Attack</b> = your points hit the enemy hero. <b>Defend</b> = your points become a shield and you get +1 Energy next round.','Low on HP? Defend and let the shield eat the hit.'],
   ['Field cards','Every round a new <b>Field</b> card appears in the top-left corner. It changes the rules for <b>both</b> players this round.','Field "Volcano": Fire cards give +4 Mult – play your Fire cards now!'],
   ['Elements','Fire beats Plant, Plant beats Storm, Storm beats Water, Water beats Fire. Attacking with the strong element deals <b>×1.5</b>.','Enemy hero is Water? Attack with mostly Storm cards.'],
   ['Companions','Summon Beasts with <b>Energy</b>. They stand next to your hero, give bonuses to cards of their element and have a <b>skill</b>.','Mossling heals your hero for 1 Energy.'],
   ['Artifacts','Artifacts give strong bonuses, but they <b>wear out</b> (see the number on them). So you must keep buying and planning new combos. You can hold 5.','Ember Jester: +3 Mult for each Fire card.'],
   ['Shop','After each round you visit the shop: <b>artifacts</b>, <b>items</b>, one <b>Voucher</b> (a permanent upgrade) and <b>Booster Packs</b> (open them and choose 1 card).','Standard Pack: add a Foil, Holo or Poly card to your deck.'],
   ['Card editions','<b>Foil</b> = +50 Chips, <b>Holo</b> = +10 Mult, <b>Poly</b> = ×1.5 Mult. They shine on the card.','A Poly King in a Flush multiplies your whole hand.'],
   ['Big hits','Damage above 25% of the enemy\'s max HP only counts <b>half</b> (Toughness). A <b>one-shot</b> is still possible – but you need a really strong combo.','Enemy has 3200 HP: about 5500 damage in one hit knocks them out.'],
   ['Spells & traps','<b>Spells</b> work instantly. <b>Traps</b> lie face-down and spring by themselves. Tarot and Planet cards upgrade your cards and hands.','Planet "Mars" levels up Four of a Kind.'],
   ['Journey','The roguelike mode: walk a map like in Slay the Spire. Fights, elites, merchants, campfires, treasure and strange events. Damage stays between fights!','A campfire before the boss can save your run.'],
   ['Collect','Wins give <b>stars</b>. Spend them on booster packs: heroes, Beasts, artifacts, magic and skins. Open the <b>advent calendar</b> and do <b>quests</b> daily!','The longer your daily streak, the more stars.'],
  ];
  const HH = LANG==='de'? HOWTO_DE : H;
  $('#howto').innerHTML=`<div class="how panel tut-start"><h3>${LANG==='de'?'Kurzes Tutorial':'Quick tutorial'}</h3><p>${LANG==='de'?'Spiel eine Übungsrunde mit Erklärungen (1 Minute).':'Play a practice round with tips (1 minute).'}</p><button class="btn green" id="tut-go">${LANG==='de'?'Tutorial starten':'Start tutorial'}</button></div>`+HH.map((h,i)=>`<div class="how panel"><h3><span class="n">${i+1}</span>${h[0]}</h3><p>${h[1]}</p><div class="ex">${h[2]}</div></div>`).join('');
  $('#tut-go').onclick=()=>{ try{ localStorage.removeItem('cb_tut'); }catch(e){} launch('train'); };
 };

 /* ---------- settings ---------- */
 function applySettings(){ SFX.on=S.set.sound; SPEED.v=S.set.speed; }
 R.settings = function(){
  $('#settings').innerHTML=`<div class="set panel"><span>Your name</span><input type="text" id="st-name" maxlength="16" value="${esc(S.name)}"></div>
  <div class="set panel"><span>Sound effects</span><button class="btn ${S.set.sound?'green':''}" id="st-snd">${S.set.sound?'On':'Off'}</button></div>
  <div class="set panel"><span>Music</span><button class="btn ${S.set.music?'green':''}" id="st-mus">${S.set.music?'On':'Off'}</button></div>
  <div class="set panel"><span>Language</span><div style="display:flex;gap:8px"><button class="btn ${LANG==='en'?'blue':''}" data-lang="en">English</button><button class="btn ${LANG==='de'?'blue':''}" data-lang="de">Deutsch</button></div></div>
  <div class="set panel"><span>Retro screen (CRT)</span><button class="btn ${crtOn()?'green':''}" id="st-crt">${crtOn()?'On':'Off'}</button></div>
  <div class="set panel"><span>Animation speed</span><div style="display:flex;gap:8px">${[[1,'Normal'],[1.6,'Fast'],[2.4,'Turbo']].map(([v,n])=>`<button class="btn ${S.set.speed===v?'blue':''}" data-spd="${v}">${n}</button>`).join('')}</div></div>
  <div class="set panel"><span>Save location</span><span style="color:var(--dim);font-size:17px">${Cloud.on?'Cloud (your Claude account)':'This browser only'}</span></div>
  <div class="set panel"><span>Delete progress</span><button class="btn red" id="st-reset">Reset</button></div>`;
  $$('[data-lang]').forEach(b=>b.onclick=()=>{ if(b.dataset.lang!==LANG) setLang(b.dataset.lang); });
  $('#st-crt').onclick=()=>{ setCrt(!crtOn()); SFX.sel(); R.settings(); };
  $('#st-name').oninput=e=>{ S.name=e.target.value.trim().slice(0,16)||'Player'; save(); };
  $('#st-snd').onclick=()=>{ S.set.sound=!S.set.sound; applySettings(); save(); R.settings(); };
  $('#st-mus').onclick=()=>{ S.set.music=!S.set.music; SFX.music=S.set.music; save(); R.settings(); };
  $$('[data-spd]').forEach(b=>b.onclick=()=>{ S.set.speed=+b.dataset.spd; applySettings(); save(); R.settings(); });
  $('#st-reset').onclick=()=>modal('Really delete everything?','<p>All Beasts, Artifacts, stars and doors will be gone. This cannot be undone.</p>',[{t:'Yes, delete',c:'red',f:()=>{ S=DEF(); S.login.last=todayStr(); save(); show('menu'); }},{t:'No',c:'blue'}]);
 };

 function boot(){ applySettings(); SFX.music=S.set.music; ensureQuests(); adventState(); show('menu'); dailyLogin(); cloudInit(); }

 return { get S(){return S;}, save, show, modal, helpModal, track, onMatchEnd, pool:k=>k==='jokers'?[...new Set([...S.jokers, ...NEW_JOKERS_V8])]:[...S.magic, ...ALWAYS_MAGIC()], boot, launch, openPack, R, grant, randomTeam, meCfg, teamOK };
})();

/* ===================== ONLINE (rooms) ===================== */
const Net = (()=>{
 let room=null, Rm=null, peer=null, unP=null, waiters=[], state={}, code='';
 const sanitizeCode = s => String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
 async function getRoom(){ if(room) return room; if(!window.claude||!claude.use) return null; room = await claude.use('room'); return room; }
 function other(){ if(!Rm) return null; return Rm.peers().find(p=>!p.isMe && p.kind==='viewer' && p.presence && p.presence.app==='kb') || null; }
 function check(){ peer=other(); waiters=waiters.filter(w=>{ const v=w.test(peer); if(v){ w.res(v); return false; } return true; }); if(Meta._lobbyRender) Meta._lobbyRender(); }
 async function join(c){ code=sanitizeCode(c); const rm=await getRoom(); if(!rm) throw new Error('noroom');
  if(Rm) await leave(); Rm = await rm.join('kb-'+code.toLowerCase());
  unP = Rm.onPeers(()=>check()); state={}; const S=Meta.S; await setP({app:'kb', st:'lobby', name:S.name, hero:S.hero, team:S.team.slice(0,3), back:S.equip.back}); }
 async function setP(patch){ Object.assign(state,patch); if(!Rm) return; try{ await Rm.presence(patch); }catch(e){ if(patch.pkg){ try{ await Rm.presence({...patch, pkg:{...patch.pkg, st:[]}}); }catch(e2){} } } }
 async function leave(){ try{ unP&&unP(); }catch(e){} unP=null; try{ Rm&&await Rm.leave(); }catch(e){} Rm=null; peer=null; waiters.forEach(w=>w.res(null)); waiters=[]; }
 function wait(test, ms=240000){ return new Promise(res=>{ const w={test,res}; waiters.push(w); const v=test(peer); if(v){ waiters.splice(waiters.indexOf(w),1); res(v); } setTimeout(()=>{ if(waiters.includes(w)){ waiters.splice(waiters.indexOf(w),1); res(null); } }, ms); }); }
 const ENHS=[null,'bonus','mult','glas','gold','stein'];
 function pack(pk){ return {t:pk.total, e:pk.el, h:pk.hk, l:pk.lvl, c:pk.chips, m:pk.mult, sc:pk.scored, cd:pk.cards.map(c=>[c.id,c.r,c.s,ENHS.indexOf(c.enh),c.seal||0,c.ed||0]), sn:pk.stance, fx:pk.fx,
  st:pk.steps.map(s=>[({base:'B',card:'c',joker:'j',comp:'e',hero:'h'})[s.s]||'h', s.i??-1, s.s==='comp'?(s.k??-1):(s.j??-1), s.c||0, s.m||0, s.x||0, s.g||0]), pub:pk.pub}; }
 function unpack(p){ const num=(v,d=0)=>Number.isFinite(+v)?+v:d; const hk=HAND_IDX[p.h]!=null?p.h:'hc';
  const cards=(Array.isArray(p.cd)?p.cd:[]).slice(0,5).map(a=>({id:'r'+num(a[0]), r:Math.min(14,Math.max(2,num(a[1],2)|0)), s:Math.min(3,Math.max(0,num(a[2])|0)), enh:ENHS[num(a[3],0)]||null, seal:SEALS[a[4]]?a[4]:null, ed:['foil','holo','poly'].includes(a[5])?a[5]:null}));
  const K={B:'base',c:'card',j:'joker',e:'comp',h:'hero'}; const steps=(Array.isArray(p.st)?p.st:[]).slice(0,90).map(a=>{ const s={s:K[a[0]]||'hero'}; if(a[1]>=0) s.i=num(a[1]); if(a[2]>=0){ if(s.s==='comp') s.k=num(a[2]); else s.j=num(a[2]); } if(a[3]) s.c=num(a[3]); if(a[4]) s.m=num(a[4]); if(a[5]) s.x=num(a[5]); if(a[6]) s.g=num(a[6]); return s; });
  if(!steps.length) steps.push({s:'base', c:num(p.c), m:num(p.m)});
  const f=p.fx||{}; const fx={frost:Math.min(3,num(f.frost)), blitz:Math.min(600,Math.max(0,num(f.blitz))), block:Math.min(900,Math.max(0,num(f.block))), brace:!!f.brace, reflect:Math.min(1,Math.max(0,num(f.reflect))), ink:!!f.ink, pierce:!!f.pierce, benchHit:Math.min(300,Math.max(0,num(f.benchHit))), dmgUp:Math.min(1.5,Math.max(0,num(f.dmgUp))), multAdd:0, sealJ:!!f.sealJ, sealC:!!f.sealC, sealCards:!!f.sealCards, banish:!!f.banish, steal:!!f.steal, skillsUsed:(Array.isArray(f.skillsUsed)?f.skillsUsed:[]).filter(i=>[0,1,2].includes(i)), apply:(Array.isArray(f.apply)?f.apply:[]).slice(0,4).filter(x=>['weak','vuln','burn','str'].includes(x.k)).map(x=>({t:x.t==='opp'?'opp':'self',k:x.k,n:Math.min(5,num(x.n,1)),amt:Math.min(200,num(x.amt,80))}))};
  return {total:Math.max(0,num(p.t)|0), el:[0,1,2,3].includes(p.e)?p.e:null, hk, name:HANDS[HAND_IDX[hk]].n, lvl:num(p.l,1), chips:num(p.c), mult:num(p.m), steps, scored:(Array.isArray(p.sc)?p.sc:[]).map(num).filter(i=>i<cards.length), shatter:[], coins:0, cards, stance:p.sn==='def'?'def':'atk', fx, pub:p.pub||{}}; }
 return {
  join, leave, other:()=>peer, get code(){return code;}, getRoom, setP,
  async ready(){ await setP({st:'ready'}); },
  waitStart(){ return wait(p=>p&&p.presence.st&&['ready','game'].includes(p.presence.st)&&state.st==='ready'?p.presence:null); },
  sendPkg(round, pk){ setP({st:'game', r:round, rd:false, pkg:pack(pk)}); },
  async waitPkg(round){ const pr = await wait(p=>p&&p.presence.r>=round&&p.presence.pkg?p.presence:null); if(!pr){ Meta.modal('Connection lost','<p>Your opponent is not answering anymore.</p>',[{t:'Menu',c:'red',f:()=>{ M=null; cvClear(); leave(); Meta.show('menu'); }}]); return null; } return unpack(pr.pkg); },
  sendReady(round, pub){ setP({rd:true, pub}); },
  async waitReady(round){ const pr = await wait(p=>p&&((p.presence.r===round&&p.presence.rd)||p.presence.r>round)?p.presence:null); return pr? (pr.r>round? pr.pkg.pub : pr.pub) : null; },
 };
})();

/* ---------- online lobby ---------- */
(function(){
 let mode='start';
 function renderOnline(){
  const box=$('#online'); const p=Net.other();
  if(mode==='start') box.innerHTML=`<div class="panel"><h3 style="font:700 30px var(--px);margin:0 0 8px">How it works</h3><p style="font-size:18px">1. One of you presses <b>Create room</b> and tells the other the code.<br>2. Your friend opens <b>this same link</b>, goes to Online and types in the code.<br>3. Both press <b>Ready</b> – let's go!</p><p style="color:var(--dim);font-size:15px">To let your friend play, share this game with them (at least as a Contributor).</p></div>
   <div style="display:flex;gap:18px"><div class="panel" style="flex:1;text-align:center"><button class="btn big red" id="on-create">Create room</button></div><div class="panel" style="flex:1;text-align:center;display:flex;gap:12px;align-items:center;justify-content:center"><input id="on-code" maxlength="5" placeholder="CODE"><button class="btn big blue" style="width:auto" id="on-join">Join</button></div></div>`;
  else box.innerHTML=`<div class="panel" style="text-align:center"><div style="color:var(--dim)">Room code</div><div class="code-big">${esc(Net.code)}</div><p>${p?`Opponent found: <b>${esc(String(p.presence.name||'Opponent').slice(0,16))}</b>${p.presence.st==='ready'?' – <span style="color:#7dffad">ready!</span>':''}`:'Waiting for an opponent… tell them the code!'}</p><div style="display:flex;gap:12px;justify-content:center"><button class="btn big green" style="width:260px" id="on-ready" ${p?'':'disabled'}>Ready</button><button class="btn big" style="width:200px" id="on-leave">Leave</button></div></div>`;
  const c=$('#on-create'); if(c) c.onclick=()=>go(Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[ri(32)]).join(''));
  const j=$('#on-join'); if(j) j.onclick=()=>{ const v=$('#on-code').value; if(v.trim().length<3){ toast('Type in a code!'); return; } go(v); };
  const r=$('#on-ready'); if(r) r.onclick=async()=>{ r.disabled=true; r.textContent='Waiting…'; await Net.ready(); const pr=await Net.waitStart(); if(!pr) return; startOnline(pr); };
  const l=$('#on-leave'); if(l) l.onclick=async()=>{ await Net.leave(); mode='start'; renderOnline(); };
 }
 async function go(code){
  try{ await Net.join(code); mode='lobby'; renderOnline(); }
  catch(e){ Meta.modal('Online is not available here', '<p>Online matches only work when the game is opened on claude.ai and you are signed in.</p><p style="color:var(--dim)">Try "2 Players" on one device meanwhile!</p>', [{t:'OK', c:'blue'}]); }
 }
 let started=false;
 function startOnline(pr){ if(started) return; started=true; setTimeout(()=>started=false,3000);
  const team = Array.isArray(pr.team)? pr.team.filter(id=>BEAST[id]).slice(0,3) : []; while(team.length<3) team.push('funkel');
  const opp={name:String(pr.name||'Opponent').slice(0,16), hero:HEROES.some(h=>h.id===pr.hero)?pr.hero:'knight', team, back:BACKS.some(b=>b.id===pr.back)?pr.back:'klassik'};
  startMatch({mode:'online', diff:'normal', title:'Online Match', me:Meta.meCfg(), opp, ctrl:['human','remote']});
 }
 Meta._lobbyRender = ()=>{ if($('#scr-online').classList.contains('active')) renderOnline(); };
 Meta.R.online = renderOnline;
})();
