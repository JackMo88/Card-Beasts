/* ===================== CARD BEASTS – LANGUAGE (EN / DE) + TUTORIAL ===================== */
'use strict';
const LANG = (()=>{ try{ return localStorage.getItem('cb_lang')||'en'; }catch(e){ return 'en'; } })();
function setLang(l){ try{ localStorage.setItem('cb_lang', l); }catch(e){} location.reload(); }

// Exact UI strings → German. Game names (heroes, beasts, artifacts) stay as they are.
const DE = {
 'Play':'Spielen','Collection':'Sammlung','Booster Packs':'Booster-Packs','Booster Shop':'Booster-Shop','Advent Calendar':'Adventskalender','Daily Quests':'Tagesaufgaben','Quests':'Aufgaben','How to play':'Anleitung','Settings':'Einstellungen','Back':'Zurück','Choose a mode':'Wähle einen Modus',
 'Attack':'Angriff','Defend':'Verteidigen','Play Hand':'Hand spielen','Discard':'Abwerfen','Discards':'Abwürfe','Sort hand':'Sortieren','Rank':'Wert','Element':'Element','Energy':'Energie','Coins':'Münzen','Round':'Runde','Damage':'Schaden','Types':'Typen','Help':'Hilfe','Give up':'Aufgeben','Hint':'Tipp',
 'Artifacts':'Artefakte','Spells & items':'Zauber & Items','Companions':'Begleiter','click to summon':'Klick zum Beschwören','click to choose':'Klick zum Wählen','pick 3 Beasts':'wähle 3 Beasts','Heroes':'Helden','Hero':'Held','Beasts':'Beasts','Magic':'Magie','Card backs':'Kartenrücken','Tables':'Tische','Saved in this browser':'In diesem Browser gespeichert','Online Match':'Online-Match',
 'Journey':'Reise','Quick Duel':'Schnelles Duell','Daily Duel':'Tägliches Duell','Chaos':'Chaos','Training':'Training','2 Players':'2 Spieler','Online':'Online',
 'Next Round':'Nächste Runde','Reroll':'Neu würfeln','Leave':'Gehen','Voucher':'Gutschein','VOUCHER':'GUTSCHEIN','Skip':'Überspringen','Take':'Nehmen','BUY':'KAUFEN','SOLD':'VERKAUFT','SHOP':'SHOP','MERCHANT':'HÄNDLER','FIELD':'FELD','All vouchers bought!':'Alle Gutscheine gekauft!',
 'Click an item to buy it.':'Klick ein Teil an, um es zu kaufen.','Click your artifacts to sell them.':'Klick deine Artefakte, um sie zu verkaufen.',
 'Your run':'Dein Run','Save & quit':'Speichern & beenden','Abandon run':'Run aufgeben','Hand levels':'Hand-Level','All level 1':'Alles Level 1',
 'Your name':'Dein Name','Sound effects':'Soundeffekte','Music':'Musik','Animation speed':'Animations-Tempo','Save location':'Speicherort','Delete progress':'Fortschritt löschen','Reset':'Zurücksetzen','On':'An','Off':'Aus','Normal':'Normal','Fast':'Schnell','Turbo':'Turbo','Retro screen (CRT)':'Retro-Bildschirm (CRT)','Language':'Sprache',
 'Victory!':'Sieg!','Defeat':'Niederlage','Draw':'Unentschieden','Continue':'Weiter','Next':'Weiter','Got it!':'Verstanden!','Start':'Start','Easy':'Leicht','Hard':'Schwer',
 'Pick up to 5 cards':'Wähle bis zu 5 Karten','Quick Duel · Normal':'Schnelles Duell · Normal','Quick Duel · Hard':'Schnelles Duell · Schwer','Quick Duel · Easy':'Schnelles Duell · Leicht','Booster-Packs':'Booster-Packs','Booster Packs ':'Booster-Packs',
 'Versus':'Versus','Daily Challenge':'Tägliche Challenge','Multiplayer':'Mehrspieler','Same screen':'Ein Bildschirm','Start run':'Run starten','New run':'Neuer Run','Practice (training dummy)':'Üben (Trainingspuppe)','Chaos battle':'Chaos-Kampf','Roguelike':'Roguelike','vs AI':'gegen KI','New every day':'Jeden Tag neu','Friends':'Freunde','Done for today!':'Heute geschafft!',"Play today's challenge":'Heutige Challenge spielen','Create room':'Raum erstellen','Join':'Beitreten','How it works':'So geht\'s',
 'Tarot':'Tarot','TAROT':'TAROT','PLANET':'PLANET','SPELL':'ZAUBER','TRAP':'FALLE','Empty slot':'Leerer Platz','Unknown':'Unbekannt','on field':'auf dem Feld',
};
// Long texts (how to play) in German
const HOWTO_DE = [
 ['Das Ziel','Zwei <b>Helden</b> kämpfen gegeneinander. Jede Runde spielen beide gleichzeitig eine Poker-Hand. Deine Punkte werden zu <b>Schaden</b>. Bring den Gegner auf 0 HP.','Dein Ember Knight hat 3200 HP. Viermal 800 Schaden und der Gegner liegt.'],
 ['Karten wählen','Du hast 8 Karten. Klick bis zu <b>5 Karten</b> an – sie springen hoch. Du kannst Karten auch mit der Maus verschieben.','Zwei 7er = <b>Pair</b>. Drei 7er = <b>Three of a Kind</b>.'],
 ['Poker-Hände','High Card < Pair < Two Pair < Three of a Kind < Straight < Flush < Full House < Four of a Kind < Straight Flush.','Straight = 5 Zahlen in Folge (4-5-6-7-8). Flush = 5 Karten mit gleichem Element.'],
 ['Chips × Mult','Jede Hand hat <b>Chips</b> (blau) und <b>Mult</b> (rot). Am Ende gilt: Chips × Mult = deine Punkte.','Pair aus 10ern: 10 + 10 + 10 = 30 Chips, Mult 2 → 30 × 2 = 60.'],
 ['Angriff oder Verteidigung','<b>Angriff</b> = deine Punkte treffen den Gegner. <b>Verteidigen</b> = deine Punkte werden ein Schild und du bekommst +1 Energie.','Wenig HP? Verteidige dich!'],
 ['Feld-Karten','Jede Runde erscheint oben links eine neue <b>Feld-Karte</b>. Sie ändert die Regeln für <b>beide</b> Spieler.','„Volcano“: Feuer-Karten geben +4 Mult – spiel jetzt deine Feuer-Karten!'],
 ['Elemente','Feuer schlägt Pflanze, Pflanze schlägt Sturm, Sturm schlägt Wasser, Wasser schlägt Feuer. Das starke Element macht <b>×1,5</b> Schaden.','Gegner ist Wasser? Greif mit Sturm-Karten an.'],
 ['Begleiter','Beschwöre Beasts mit <b>Energie</b>. Sie stehen neben deinem Helden, stärken Karten ihres Elements und haben eine <b>Fähigkeit</b>.','Mossling heilt deinen Helden für 1 Energie.'],
 ['Artefakte','Artefakte geben starke Boni, gehen aber nach ein paar Runden <b>kaputt</b> (Zahl darauf). Du kannst 5 haben.','Ember Jester: +3 Mult pro Feuer-Karte.'],
 ['Shop','Nach jeder Runde kommt der Shop: <b>Artefakte</b>, <b>Items</b>, ein <b>Gutschein</b> (dauerhaftes Upgrade) und <b>Booster-Packs</b> (öffnen, 1 Karte wählen).','Standard Pack: eine Foil-, Holo- oder Poly-Karte für dein Deck.'],
 ['Glitzer-Karten','<b>Foil</b> = +50 Chips, <b>Holo</b> = +10 Mult, <b>Poly</b> = ×1,5 Mult.','Ein Poly-König im Flush vervielfacht deine ganze Hand.'],
 ['Große Treffer','Schaden über 25 % der Gegner-HP zählt nur <b>halb</b>. Ein <b>One-Shot</b> ist trotzdem möglich – mit einer richtig starken Kombo.','Gegner hat 3200 HP: ca. 5500 Schaden in einem Treffer reichen.'],
 ['Zauber & Fallen','<b>Zauber</b> wirken sofort. <b>Fallen</b> liegen verdeckt und lösen von selbst aus. Tarot- und Planeten-Karten verbessern Karten und Hände.','Planet „Mars“ verbessert Four of a Kind.'],
 ['Reise','Der Roguelike-Modus: Lauf über eine Karte wie in Slay the Spire. Kämpfe, Elite, Händler, Lagerfeuer, Schätze und Ereignisse. Schaden bleibt zwischen Kämpfen!','Ein Lagerfeuer vor dem Boss kann deinen Run retten.'],
 ['Sammeln','Siege geben <b>Sterne</b>. Kauf damit Booster-Packs: Helden, Beasts, Artefakte, Magie und Skins. Öffne täglich den <b>Adventskalender</b>!','Je länger deine Serie, desto mehr Sterne.'],
];

/* ---------- translate text nodes ---------- */
const DE_RE = [
 [/^Round (\d+)$/, 'Runde $1'], [/^Level (\d+)/, 'Level $1'], [/^(\d+) coins$/, '$1 Münzen'], [/^\+\$(\d+) this round$/, '+$$$1 diese Runde'],
 [/ wins the clash!$/, ' gewinnt den Schlagabtausch!'], [/ wore out!$/, ' ist kaputt gegangen!'], [/^Field: /, 'Feld: '],
];
function trText(s){ const t=s.trim(); if(!t) return null; if(DE[t]) return s.replace(t, DE[t]); for(const [re,to] of DE_RE) if(re.test(t)) return s.replace(t, t.replace(re,to)); return null; }
function trNode(root){
 if(LANG!=='de') return;
 const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const todo=[];
 while((n=w.nextNode())){ const p=n.parentElement; if(!p||p.closest('script,style,textarea,input')) continue; const r=trText(n.nodeValue); if(r!=null && r!==n.nodeValue) todo.push([n,r]); }
 todo.forEach(([n,r])=>n.nodeValue=r);
}
if(LANG==='de'){
 document.documentElement.lang='de';
 const run=()=>trNode(document.body);
 new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData'){ const r=trText(m.target.nodeValue); if(r!=null&&r!==m.target.nodeValue) m.target.nodeValue=r; } else m.addedNodes.forEach(x=>{ if(x.nodeType===3){ const r=trText(x.nodeValue); if(r!=null&&r!==x.nodeValue) x.nodeValue=r; } else if(x.nodeType===1) trNode(x); }); } }).observe(document.body,{childList:true,subtree:true,characterData:true});
 setTimeout(run,50);
}

/* ---------- short tutorial (5 steps, first battle) ---------- */
const TUT = {
 en:[['#cardlayer','Your cards','Click up to <b>5 cards</b> to make a poker hand. Better hands deal more damage.'],
     ['#scorebar','Chips × Mult','Here you see your points: <b>Chips × Mult</b>. That number becomes your damage.'],
     ['#fieldslot','Field card','Every round a new <b>Field</b> changes the rules for both players. Hover it to read it.'],
     ['#st-atk','Attack or Defend','Attack hits the enemy hero. Defend turns your points into a shield.'],
     ['#b-play','Play!','Press <b>Play Hand</b>. After the round you can shop for artifacts and packs. Good luck!']],
 de:[['#cardlayer','Deine Karten','Klick bis zu <b>5 Karten</b> an, um eine Poker-Hand zu bilden. Bessere Hände machen mehr Schaden.'],
     ['#scorebar','Chips × Mult','Hier siehst du deine Punkte: <b>Chips × Mult</b>. Diese Zahl wird zu deinem Schaden.'],
     ['#fieldslot','Feld-Karte','Jede Runde ändert ein neues <b>Feld</b> die Regeln für beide. Fahr mit der Maus darüber.'],
     ['#st-atk','Angriff oder Verteidigung','Angriff trifft den Gegner. Verteidigen macht aus deinen Punkten ein Schild.'],
     ['#b-play','Los geht\'s!','Drück <b>Hand spielen</b>. Nach der Runde kannst du im Shop Artefakte und Packs kaufen. Viel Glück!']],
};
function tutDone(){ try{ return localStorage.getItem('cb_tut')==='1'; }catch(e){ return true; } }
function runTutorial(force){
 if(!force && tutDone()) return; try{ localStorage.setItem('cb_tut','1'); }catch(e){}
 const steps=TUT[LANG]||TUT.en; let i=0;
 const ov=document.createElement('div'); ov.className='tut'; $('#stage').appendChild(ov);
 const step=()=>{ if(i>=steps.length){ ov.remove(); return; } const [sel,h,p]=steps[i]; const el=$(sel); let r={x:800,y:450,w:0,h:0};
  if(el){ const b=el.getBoundingClientRect(), s=FIT.s, st=$('#stage').getBoundingClientRect(); r={x:(b.left-st.left)/s, y:(b.top-st.top)/s, w:b.width/s, h:b.height/s}; if(sel==='#cardlayer'){ r={x:480,y:560,w:900,h:240}; } }
  const bx=Math.min(1600-440, Math.max(20, r.x+r.w/2-210)), by = r.y>420? Math.max(20,r.y-210) : r.y+r.h+20;
  ov.innerHTML=`<div class="tut-hole" style="left:${r.x-10}px;top:${r.y-10}px;width:${r.w+20}px;height:${r.h+20}px"></div><div class="tut-box" style="left:${bx}px;top:${by}px"><div class="tut-n">${i+1} / ${steps.length}</div><h3>${h}</h3><p>${p}</p><div class="tut-b"><button class="btn small" id="tut-skip">${LANG==='de'?'Überspringen':'Skip'}</button><button class="btn small green" id="tut-next">${i===steps.length-1?(LANG==='de'?'Los!':'Go!'):(LANG==='de'?'Weiter':'Next')}</button></div></div>`;
  SFX.sel(); $('#tut-next').onclick=()=>{ i++; step(); }; $('#tut-skip').onclick=()=>ov.remove(); };
 step();
}
