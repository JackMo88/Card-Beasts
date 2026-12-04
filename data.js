/* ===================== CARD BEASTS – DATA ===================== */
'use strict';
const EL = [
 {n:'Fire', c:'#ff5a3c', d:'#c22f17'},
 {n:'Water',c:'#36a3ff', d:'#1662c4'},
 {n:'Plant',c:'#36c96a',d:'#16853c'},
 {n:'Storm', c:'#ffc62e', d:'#c48a00'},
];
// Fire > Plant > Storm > Water > Fire
const BEATS = {0:2, 2:3, 3:1, 1:0};
function typeRel(atk, def){ if(atk==null||def==null) return 0; if(BEATS[atk]===def) return 1; if(BEATS[def]===atk) return -1; return 0; }

const RANKS = {2:'2',3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',11:'J',12:'Q',13:'K',14:'A'};
const RANK_CHIPS = r => r===14?11:(r>=11?10:r);

const HANDS = [
 {k:'hc',   n:'High Card', c:5,  m:1, lc:10, lm:1},
 {k:'pair', n:'Pair',          c:10, m:2, lc:15, lm:1},
 {k:'two',  n:'Two Pair',    c:20, m:2, lc:20, lm:1},
 {k:'three',n:'Three of a Kind',      c:30, m:3, lc:20, lm:2},
 {k:'str',  n:'Straight',        c:30, m:4, lc:30, lm:3},
 {k:'flush',n:'Flush',         c:35, m:4, lc:15, lm:2},
 {k:'full', n:'Full House',    c:40, m:4, lc:25, lm:2},
 {k:'four', n:'Four of a Kind',      c:60, m:7, lc:30, lm:3},
 {k:'sf',   n:'Straight Flush',c:100,m:8, lc:40, lm:4},
];
const HAND_IDX = Object.fromEntries(HANDS.map((h,i)=>[h.k,i]));

const ENH = {
 bonus:{n:'Bonus', col:'#1f9bff', d:'+30 Chips when scored'},
 mult: {n:'Mult',  col:'#ff4d43', d:'+4 Mult when scored'},
 glas: {n:'Glass', col:'#3fc7e8', d:'×2 Mult, may shatter (1 in 4)'},
 gold: {n:'Gold',  col:'#d29a0e', d:'+3 coins when scored'},
 stein:{n:'Stone', col:'#6b777c', d:'+50 Chips, always scores, has no rank'},
};

/* ---------- Beasts ---------- */
const BEASTS = [
 {id:'funkel', n:'Emberkit', evo:'Blazekit', el:0, hp:1100, r:'com', sk:{n:'Flame Dash',cost:2,d:'This round your attack deals +30% damage.'}, d:'Pairs give +4 Mult.', de:'Pairs give +8 Mult.',
  art:{body:'round',c:'#ff7a3d',c2:'#ffe1c2',ear:'fox',tail:'fluffy',eye:'big'}},
 {id:'glutbaer', n:'Cinderbear', evo:'Magmabear', el:0, hp:1360, r:'unc', sk:{n:'Brace',cost:1,d:'This round you take 40% less damage.'}, d:'Your hero takes 15% less damage.', de:'Your hero takes 25% less damage.',
  art:{body:'wide',c:'#b9452f',c2:'#ffcf8a',ear:'round',tail:'none',eye:'calm',extra:'flame'}},
 {id:'phoenix', n:'Phoenixling', evo:'Solar Phoenix', el:0, hp:1000, r:'rare', sk:{n:'Rebirth Flame',cost:3,d:'Heal your hero 25% of max HP.'}, d:'Once per battle, your hero revives with 30% HP.', de:'Once per battle, your hero revives with 60% HP.',
  art:{body:'pear',c:'#ff5a36',c2:'#ffd166',ear:'crest',tail:'feather',eye:'sharp',wings:1,beak:1}},
 {id:'blubbo', n:'Blubbo', evo:'King Blubbo', el:1, hp:1140, r:'com', sk:{n:'Bubble Shield',cost:1,d:'Block 150 damage this round.'}, d:'Your hero heals 10% of the damage you deal.', de:'Your hero heals 20% of the damage you deal.',
  art:{body:'round',c:'#3aa0ff',c2:'#c9ecff',ear:'fin',tail:'fish',eye:'big'}},
 {id:'wellotter', n:'Tideotter', evo:'Stormotter', el:1, hp:1100, r:'unc', sk:{n:'Riptide',cost:1,d:'Draw 2 cards and get +1 discard.'}, d:'+1 discard every round.', de:'+2 discards every round.',
  art:{body:'pear',c:'#5f86d8',c2:'#e2ecff',ear:'round',tail:'flat',eye:'happy',whisk:1}},
 {id:'krakoral', n:'Krakoral', evo:'Abyss Kral', el:1, hp:1060, r:'rare', sk:{n:'Ink Cloud',cost:2,d:'Your opponent deals 25% less damage this round.'}, d:'Every scored card +8 Chips.', de:'Every scored card +16 Chips.',
  art:{body:'round',c:'#8a5cff',c2:'#e0d4ff',ear:'none',tail:'tentacle',eye:'big',spots:1}},
 {id:'moosling', n:'Mossling', evo:'Moss Giant', el:2, hp:1180, r:'com', sk:{n:'Photosynthesis',cost:1,d:'Heal your hero 200 HP.'}, d:'Your hero heals 60 HP every round.', de:'Your hero heals 120 HP every round.',
  art:{body:'round',c:'#5cc96b',c2:'#dbf7c8',ear:'sprout',tail:'none',eye:'calm'}},
 {id:'dornigel', n:'Thornhog', evo:'Thorn Lord', el:2, hp:1140, r:'unc', sk:{n:'Spike Guard',cost:2,d:'Reflect 40% of the damage you take this round.'}, d:'Reflects 15% of damage taken.', de:'Reflects 30% of damage taken.',
  art:{body:'wide',c:'#3f9a58',c2:'#f2e3c2',ear:'spikes',tail:'none',eye:'sharp'}},
 {id:'eichwaechter', n:'Oakwarden', evo:'Elder Warden', el:2, hp:1450, r:'rare', sk:{n:'Root Wall',cost:2,d:'Block 300 damage this round.'}, d:'Straights get ×1.5 Mult.', de:'Straights get ×2 Mult.',
  art:{body:'wide',c:'#7c9b45',c2:'#c9a46c',ear:'branch',tail:'leaf',eye:'calm',bark:1}},
 {id:'zappi', n:'Zappuff', evo:'Thunderpuff', el:3, hp:1060, r:'com', sk:{n:'Charge',cost:1,d:'Your attack gets +6 Mult this round.'}, d:'+1 Energy every round.', de:'+2 Energy every round.',
  art:{body:'round',c:'#8f8cf0',c2:'#f2f0ff',ear:'cloud',tail:'bolt',eye:'big'}},
 {id:'volthase', n:'Voltjack', evo:'Thunderjack', el:3, hp:1040, r:'unc', sk:{n:'Thunder Kick',cost:2,d:'Deal 100 damage straight to the enemy hero.'}, d:'With 3 or fewer cards: ×2 Mult.', de:'With 3 or fewer cards: ×2.5 Mult.',
  art:{body:'pear',c:'#f2b33d',c2:'#fff4d6',ear:'jackal',tail:'puff',eye:'happy'}},
 {id:'donnerdrache', n:'Thunder Drake', evo:'Storm Drake', el:3, hp:1240, r:'leg', sk:{n:'Storm Breath',cost:2,d:'This round your attack ignores shields and blocks.'}, d:'With type advantage: extra ×1.5 Mult.', de:'With type advantage: extra ×2 Mult.',
  art:{body:'pear',c:'#ffb627',c2:'#fff1c2',ear:'horn',tail:'dragon',eye:'sharp',wings:1}},
 {id:'tannelino', n:'Pinelet', evo:'Pine King', el:2, hp:1240, r:'leg', sk:{n:'Winter Gift',cost:2,d:'Heal your hero 250 HP.'}, event:true, d:'Plant cards +3 Mult, your hero heals 40 HP per round.', de:'Plant cards +6 Mult, your hero heals 80 HP per round.',
  art:{body:'pear',c:'#2f8f4e',c2:'#e9f7d8',ear:'tree',tail:'none',eye:'happy',lights:1}},
 {id:'frosti', n:'Frostantler', evo:'Polar Antler', el:1, hp:1320, r:'leg', sk:{n:'Blizzard',cost:2,d:'Your opponent deals 30% less damage this round.'}, event:true, d:'Enemy damage −20%.', de:'Enemy damage −35%.',
  art:{body:'pear',c:'#a9dcff',c2:'#ffffff',ear:'antler',tail:'puff',eye:'big',nose:1,scarf:1}},
];
const BEAST = Object.fromEntries(BEASTS.map(b=>[b.id,b]));
const RAR = {com:{n:'Common',c:'#9fb8c4'},unc:{n:'Rare',c:'#3fb6ff'},rare:{n:'Epic',c:'#ff5ad1'},leg:{n:'Legendary',c:'#ffb92e'}};

const SUMMON_COST = {com:1, unc:2, rare:2, leg:3};

/* ---------- Heroes (playable characters) ---------- */
const HEROES = [
 {id:'knight', n:'Ember Knight', t:'The Shield of Ash', el:0, hp:3200, r:'com', cost:0, d:'Defending makes a shield worth <b>×1.6</b> your points (instead of ×1.2).', start:{jokers:['glut'], magic:['schild']},
  art:{skin:'#f2c9a0', body:'#9aa3ad', trim:'#c2381f', cape:'#a3241a', hat:'helm', hair:'#5a2a12', weapon:'sword', wc:'#ff8a3c', eye:'#1b1420'}},
 {id:'witch', n:'Tide Witch', t:'Keeper of the Deep', el:1, hp:2800, r:'com', cost:0, d:'<b>+1 Energy</b> every round. Starts with a Healing Potion and a Frost Spell.', start:{jokers:[], magic:['trank','frost']},
  art:{skin:'#f6d6c0', body:'#2a4fb8', trim:'#7fd4ff', cape:'#173a8d', hat:'witch', hair:'#36c9c0', weapon:'staff', wc:'#7fd4ff', eye:'#0b3a6b'}},
 {id:'ranger', n:'Thorn Ranger', t:'Warden of the Wilds', el:2, hp:3000, r:'unc', cost:300, d:'<b>+1 card</b> in hand. Straights start at level 2.', start:{jokers:['wanderer'], magic:[], levels:{str:2}},
  art:{skin:'#e8b98e', body:'#3f7d3a', trim:'#c9a46c', cape:'#24502a', hat:'hood', hair:'#7a4a24', weapon:'bow', wc:'#8a5a2b', eye:'#1f4f1f'}},
 {id:'gambler', n:'Storm Gambler', t:'Luck in a Top Hat', el:3, hp:2700, r:'unc', cost:400, d:'Shop rerolls are <b>free</b>. Starts with <b>+8 coins</b> and a Lucky Cat.', start:{jokers:['katze'], magic:[], coins:8},
  art:{skin:'#f2c9a0', body:'#5a2a8a', trim:'#ffd23f', cape:'#2a1240', hat:'tophat', hair:'#1b1420', weapon:'cards', wc:'#ffd23f', eye:'#2a1240'}},
 {id:'tinker', n:'Clockwork Tinker', t:'Builder of Odd Things', el:3, hp:2600, r:'rare', cost:500, d:'<b>6 Artifact slots</b> instead of 5. Starts with a random Artifact.', start:{jokers:['*'], magic:[]},
  art:{skin:'#e0a77a', body:'#d8701e', trim:'#4a3320', cape:'#6b4a24', hat:'goggles', hair:'#c0392b', weapon:'wrench', wc:'#b8c2c6', eye:'#2a1a0a'}},
 {id:'tamer', n:'Beast Tamer', t:'Friend of All Fangs', el:2, hp:2900, r:'leg', cost:600, d:'<b>3 companion slots</b>, and companions give <b>double</b> element Mult.', start:{jokers:['bestienband'], magic:[]},
  art:{skin:'#d9a27a', body:'#7a4a24', trim:'#f2e3c2', cape:'#8a6a4a', hat:'wild', hair:'#e8e2d0', weapon:'whip', wc:'#5a3a1a', eye:'#1b1420'}},
];
const VILLAINS = [
 {id:'gatekeeper', n:'The Gatekeeper', t:'Stone that Walks', el:2, hp:3400, r:'leg', boss:true, d:'Act I boss.', art:{skin:'#9aa4a8', body:'#5d686d', trim:'#5cc96b', cape:'#3a4448', hat:'stonehelm', hair:'#5d686d', weapon:'hammer', wc:'#7d878b', eye:'#7ee08a', big:1}},
 {id:'tyrant', n:'The Storm Tyrant', t:'King of the Peaks', el:3, hp:4200, r:'leg', boss:true, d:'Final boss.', art:{skin:'#c8b0e8', body:'#2a1a4a', trim:'#ffd23f', cape:'#120a2e', hat:'crown', hair:'#e8e2ff', weapon:'stormstaff', wc:'#ffe14a', eye:'#ffe14a', big:1}},
];
const HERO = Object.fromEntries([...HEROES,...VILLAINS].map(h=>[h.id,h]));

/* ---------- Artifacts ---------- */
const JOKERS = [
 {id:'joker', n:'Jester', r:'com', p:3, t:'hand', s:'+4', col:'#e8413a', d:'<span class="k m">+4 Mult</span>'},
 {id:'glut', n:'Ember Jester', r:'com', p:4, t:'card', s:'el0', col:'#ff5a3c', d:'Each scored <b>Fire</b> card: <span class="k m">+3 Mult</span>'},
 {id:'flut', n:'Tide Jester', r:'com', p:4, t:'card', s:'el1', col:'#2f8fe8', d:'Each scored <b>Water</b> card: <span class="k m">+3 Mult</span>'},
 {id:'ranke', n:'Vine Jester', r:'com', p:4, t:'card', s:'el2', col:'#2fb35c', d:'Each scored <b>Plant</b> card: <span class="k m">+3 Mult</span>'},
 {id:'funke', n:'Spark Jester', r:'com', p:4, t:'card', s:'el3', col:'#e8a800', d:'Each scored <b>Storm</b> card: <span class="k m">+3 Mult</span>'},
 {id:'doppel', n:'Doppelganger', r:'com', p:4, t:'hand', s:'II', col:'#d9548a', d:'If the hand contains a <b>Pair</b>: <span class="k m">+8 Mult</span>'},
 {id:'dreizack', n:'Trident', r:'com', p:5, t:'hand', s:'III', col:'#4a6fd8', d:'If the hand contains <b>Three of a Kind</b>: <span class="k m">+12 Mult</span>'},
 {id:'wanderer', n:'Wanderer', r:'unc', p:6, t:'hand', s:'→', col:'#c97a1e', d:'On a <b>Straight</b>: <span class="k c">+100 Chips</span>'},
 {id:'regenbogen', n:'Prism', r:'unc', p:6, t:'hand', s:'×2', col:'#8a4dff', d:'On a <b>Flush</b>: <span class="k x">×2 Mult</span>'},
 {id:'mini', n:'Minimalist', r:'com', p:4, t:'hand', s:'≤3', col:'#5f8a9e', d:'If you play 3 or fewer cards: <span class="k c">+60 Chips</span>'},
 {id:'hofnarr', n:'Court Fool', r:'com', p:5, t:'card', s:'K', col:'#b8326e', d:'Scored <b>face cards</b> (J, Q, K): <span class="k c">+30 Chips</span>'},
 {id:'assjaeger', n:'Ace Hunter', r:'com', p:5, t:'card', s:'A', col:'#1f8a64', d:'Scored <b>Aces</b>: <span class="k c">+20 Chips</span> <span class="k m">+4 Mult</span>'},
 {id:'gerade', n:'Even Steven', r:'com', p:4, t:'card', s:'2·4', col:'#4a90d8', d:'Scored <b>even</b> cards (2,4,6,8,10): <span class="k m">+4 Mult</span>'},
 {id:'ungerade', n:'Odd Todd', r:'com', p:4, t:'card', s:'3·5', col:'#d8902e', d:'Scored <b>odd</b> cards (A,3,5,7,9): <span class="k c">+31 Chips</span>'},
 {id:'sparfuchs', n:'Thrifty Fox', r:'unc', p:5, t:'hand', s:'♻', col:'#e07a10', d:'<span class="k m">+5 Mult</span> for each discard you have left'},
 {id:'blutrausch', n:'Bloodlust', r:'unc', p:6, t:'hand', s:'×1.5', col:'#a3192a', d:'If you have less HP than your opponent: <span class="k x">×1.5 Mult</span>'},
 {id:'rache', n:'Vengeful Spirit', r:'unc', p:6, t:'hand', s:'×2', col:'#5a3c8a', d:'If you lost the last clash: <span class="k x">×2 Mult</span>'},
 {id:'schneeball', n:'Snowball', r:'unc', p:6, t:'hand', s:'+2', col:'#5fb8e8', d:'<span class="k m">+2 Mult</span> for every clash you won (keeps growing!)'},
 {id:'echo', n:'Echo', r:'rare', p:8, t:'card', s:'↺', col:'#00a38c', d:'The <b>first</b> scored card counts <b>twice</b>'},
 {id:'vampir', n:'Vampire', r:'unc', p:6, t:'pass', s:'♥', col:'#7a1030', d:'Heals you for <b>15%</b> of your damage'},
 {id:'panzer', n:'Ironclad', r:'unc', p:6, t:'pass', s:'▣', col:'#56656c', d:'You take <b>20% less</b> damage'},
 {id:'dorn', n:'Thorn Crown', r:'unc', p:6, t:'pass', s:'✶', col:'#2f6b3a', d:'Reflects <b>20%</b> of damage taken'},
 {id:'banker', n:'Banker', r:'com', p:5, t:'pass', s:'$', col:'#c28a0a', d:'<span class="k g">+3 coins</span> at the end of every round'},
 {id:'katze', n:'Lucky Cat', r:'com', p:4, t:'hand', s:'?', col:'#f07a4a', d:'1 in 3 chance: <span class="k m">+20 Mult</span>'},
 {id:'typmeister', n:'Type Master', r:'rare', p:8, t:'pass', s:'▲', col:'#ff6b00', d:'Type advantage deals <b>×2</b> instead of ×1.5'},
 {id:'krone', n:'Royal Crown', r:'rare', p:8, t:'hand', s:'♛', col:'#d89a10', d:'If all scored cards are face cards: <span class="k x">×3 Mult</span>'},
 {id:'sammler', n:'Collector', r:'com', p:4, t:'hand', s:'#', col:'#5a7f8e', d:'<span class="k m">+3 Mult</span> for each Artifact you own'},
 {id:'magier', n:'Magician', r:'unc', p:6, t:'pass', s:'✦', col:'#7a45e0', d:'<span class="k e">+1 Energy</span> every round'},
 {id:'riese', n:'Giant', r:'unc', p:6, t:'pass', s:'+1', col:'#2f5f7a', d:'<b>+1 hand size</b>'},
 {id:'glaskanone', n:'Glass Cannon', r:'rare', p:7, t:'hand', s:'×3', col:'#2fb8d8', d:'<span class="k x">×3 Mult</span>, but you take <b>25% more</b> damage'},
 {id:'elementar', n:'Elemental', r:'rare', p:7, t:'hand', s:'◆', col:'#e04ac0', d:'If 4 different elements are scored: <span class="k x">×3 Mult</span>'},
 {id:'bestienband', n:'Beast Bond', r:'unc', p:5, t:'card', s:'♦', col:'#2a8a7a', d:'Cards in your Beast\'s element give an extra <span class="k c">+15 Chips</span>'},
 {id:'zauberbuch', n:'Spellbook', r:'unc', p:5, t:'hand', s:'✧', col:'#1fa07a', d:'<span class="k m">+4 Mult</span> for every spell you cast this round'},
 {id:'stein', n:'Stonemason', r:'com', p:4, t:'card', s:'▩', col:'#6d777b', d:'Enhanced cards give <span class="k m">+3 Mult</span>'},
 {id:'spirale', n:'Golden Spiral', r:'com', p:5, t:'card', s:'φ', col:'#d8a21a', d:'Scored <b>A, 2, 3, 5, 8</b>: <span class="k m">+8 Mult</span>'},
 {id:'halbmond', n:'Half Moon', r:'com', p:4, t:'hand', s:'☾', col:'#4a5fb8', d:'If you play 3 or fewer cards: <span class="k m">+15 Mult</span>'},
 {id:'banner', n:'War Banner', r:'com', p:5, t:'hand', s:'⚑', col:'#c8402e', d:'<span class="k c">+30 Chips</span> for each discard you have left'},
 {id:'maske', n:'Grinning Mask', r:'com', p:4, t:'card', s:'☺', col:'#e8b21a', d:'Scored <b>face cards</b>: <span class="k m">+5 Mult</span>'},
 {id:'misprint', n:'Misprint', r:'com', p:4, t:'hand', s:'?!', col:'#7a8a96', d:'<span class="k m">+0 to +23 Mult</span> (random every time)'},
 {id:'rahmen', n:'Empty Frame', r:'unc', p:6, t:'hand', s:'▢', col:'#8a6a4a', d:'<span class="k x">×1 Mult</span> for each <b>empty</b> artifact slot (this one counts)'},
 {id:'stier', n:'Golden Bull', r:'unc', p:6, t:'hand', s:'$', col:'#c88a10', d:'<span class="k c">+4 Chips</span> for each coin you have'},
 {id:'uhr', n:'Third Bell', r:'unc', p:6, t:'hand', s:'III', col:'#3a7a8a', d:'Every <b>3rd round</b>: <span class="k x">×3 Mult</span>'},
 {id:'foto', n:'Snapshot', r:'unc', p:6, t:'card', s:'◉', col:'#5a5a6a', d:'The <b>first</b> scored face card gives <span class="k x">×2 Mult</span>'},
 {id:'glanz', n:'Shine Hunter', r:'unc', p:6, t:'card', s:'✧', col:'#9a6ae8', d:'Scored cards with an <b>edition</b> (Foil, Holo, Poly): <span class="k x">×1.5 Mult</span>'},
 {id:'feld', n:'Terraformer', r:'unc', p:6, t:'hand', s:'⌂', col:'#3a9a5a', d:'This round\'s <b>Field</b> card counts <b>twice</b> for you'},
 {id:'komet', n:'Comet', r:'rare', p:8, t:'hand', s:'☄', col:'#3a6ae8', d:'<span class="k x">×0.5 Mult</span> extra for every level of the played hand (Lv 3 = ×2)'},
 {id:'trinker', n:'Ink Drinker', r:'com', p:4, t:'card', s:'2', col:'#3a4a8a', d:'Scored <b>2s</b>: <span class="k m">+10 Mult</span>'},
 {id:'turm', n:'Tower of Ten', r:'com', p:4, t:'card', s:'10', col:'#8a5a2a', d:'Scored <b>10s</b>: <span class="k c">+50 Chips</span>'},
 {id:'zwilling', n:'Twin Stars', r:'com', p:5, t:'hand', s:'✶✶', col:'#4a8ad8', d:'If the hand contains <b>Two Pair</b>: <span class="k m">+12 Mult</span>'},
 {id:'brand', n:'Wildfire', r:'unc', p:6, t:'hand', s:'🜂', col:'#e8502e', d:'Enemy has <b>Burn</b>: <span class="k x">×2 Mult</span>'},
 {id:'geizhals', n:'Miser', r:'unc', p:6, t:'hand', s:'$$', col:'#b8941a', d:'<span class="k x">×1.5 Mult</span> if you have 20 or more coins'},
 {id:'volltreffer', n:'Bullseye', r:'unc', p:6, t:'hand', s:'◎', col:'#c8402e', d:'Exactly <b>5</b> cards scored: <span class="k m">+20 Mult</span>'},
 {id:'kristall', n:'Crystal Heart', r:'rare', p:8, t:'card', s:'◆', col:'#3fc7e8', d:'Glass cards give <span class="k x">×1.5 Mult</span> extra and never shatter'},
 {id:'drache', n:'Dragon Hoard', r:'leg', p:10, t:'hand', s:'♛', col:'#ffbe3b', d:'<span class="k x">×1 Mult</span> extra for every 10 coins you have'},
 {id:'letzter', n:'Last Stand', r:'rare', p:8, t:'card', s:'!', col:'#a3192a', d:'Below <b>30% HP</b>: every scored card counts <b>twice</b>'},
];
const JOKER = Object.fromEntries(JOKERS.map(j=>[j.id,j]));
const NEW_JOKERS_V8 = ['spirale','halbmond','banner','maske','misprint'];
const START_JOKERS = ['spirale','halbmond','banner','maske','misprint','joker','glut','flut','ranke','funke','doppel','dreizack','mini','hofnarr','gerade','ungerade','katze','banker','sammler'];
const EDITIONS = {foil:{n:'Foil',d:'<span class="k c">+50 Chips</span>'},holo:{n:'Holo',d:'<span class="k m">+10 Mult</span>'},poly:{n:'Polychrome',d:'<span class="k x">×1.5 Mult</span>'}};

/* ---------- Magic: spells (z) & traps (f) ---------- */
const MAGIC = [
 {id:'verzaubern', n:'Enchant', k:'z', cost:1, i:'✦', sel:[1,2], d:'Pick 1–2 cards in your hand. They get <b>permanently enhanced</b> (Bonus, Mult, Glass, Gold or Stone).'},
 {id:'wandel', n:'Element Shift', k:'z', cost:1, i:'◐', sel:[1,3], d:'Pick 1–3 cards in your hand. They <b>permanently</b> take your Beast\'s element.'},
 {id:'regen', n:'Card Rain', k:'z', cost:1, i:'≡', d:'Draw <b>3 extra cards</b> right now.'},
 {id:'mischen', n:'Lucky Shuffle', k:'z', cost:0, i:'⟳', d:'Throw away your whole hand and draw a new one – <b>does not use a discard</b>.'},
 {id:'trank', n:'Healing Potion', k:'z', cost:2, i:'+', d:'Heal your active Beast <b>300 HP</b> right now.'},
 {id:'blitzschlag', n:'Lightning Strike', k:'z', cost:2, i:'ϟ', d:'Deal <b>120 extra damage</b> this round, no matter what.'},
 {id:'frost', n:'Frost Spell', k:'z', cost:2, i:'❄', d:'Your opponent deals <b>30% less</b> damage this round.'},
 {id:'sternenstaub', n:'Stardust', k:'z', cost:1, i:'✶', sel:[1,5], d:'Pick cards: their poker hand goes up <b>1 level</b> (forever).'},
 {id:'spiegel', n:'Mirror Trap', k:'f', cost:2, i:'◇', d:'<b>Trap.</b> If you take more damage than you deal: <b>40%</b> of it bounces back.'},
 {id:'schild', n:'Ward', k:'f', cost:1, i:'◯', d:'<b>Trap.</b> When you get attacked: <b>−40%</b> damage.'},
 {id:'dieb', n:'Thief Trap', k:'f', cost:1, i:'$', d:'<b>Trap.</b> If your opponent wins the clash: steal <b>5 coins</b>.'},
 {id:'fluch', n:'Curse Chain', k:'f', cost:2, i:'⛓', d:'<b>Trap.</b> If your opponent plays <b>Three of a Kind or better</b>: their damage is <b>halved</b>.'},
 {id:'siegel_j', n:'Artifact Seal', k:'z', cost:1, i:'✕', tgt:'joker', d:'<b>Seal</b> an enemy Artifact (Artifact). From next round it does nothing for <b>2 rounds</b>.'},
 {id:'siegel_b', n:'Binding Seal', k:'z', cost:2, i:'⊗', tgt:'comp', d:'<b>Seal</b> an enemy companion. From next round it gives no bonus and can\'t use skills for <b>2 rounds</b>.'},
 {id:'kartensiegel', n:'Card Seal', k:'z', cost:1, i:'▦', d:'Next round, <b>2 cards</b> in the enemy\'s hand are <b>sealed</b> and can\'t be played.'},
 {id:'siegelfalle', n:'Seal Trap', k:'f', cost:1, i:'⛓', d:'<b>Trap.</b> If the enemy uses a companion skill: that companion is <b>sealed</b> for 2 rounds.'},
 {id:'raubsiegel', n:'Plunder Seal', k:'f', cost:2, i:'⚿', d:'<b>Trap.</b> If the enemy wins the clash: their best Artifact is <b>sealed</b> for 3 rounds.'},
 {id:'konter', n:'Counter Trap', k:'f', cost:1, i:'⇄', d:'<b>Trap.</b> If your opponent has type advantage, it turns into <b>type disadvantage</b>.'},
 // --- spells that hit the enemy's artifacts, monsters and hero ---
 {id:'banish', n:'Banish', k:'z', cost:2, i:'✕', d:'Send one enemy <b>companion</b> back to their hand.'},
 {id:'steal', n:'Artifact Thief', k:'z', cost:3, i:'✋', d:'Steal one enemy <b>artifact</b> for the rest of this battle.'},
 {id:'vuln', n:'Frailty Curse', k:'z', cost:1, i:'☠', d:'The enemy hero is <b>Vulnerable</b> for 2 rounds (takes 50% more damage).'},
 {id:'ignite', n:'Ignite', k:'z', cost:1, i:'♨', d:'The enemy hero <b>Burns</b>: 60 damage at the end of each round for 3 rounds.'},
 {id:'warcry', n:'War Cry', k:'z', cost:1, i:'!', d:'Your hero gains <b>Strength</b> for 3 rounds: every attack +5 Mult.'},
 {id:'weaktrap', n:'Hex Ward', k:'f', cost:2, i:'◎', d:'<b>Trap.</b> When you get attacked, the attacker becomes <b>Weak</b> for 2 rounds (deals 25% less).'},
 // --- tarot cards (free, change your cards) ---
 {id:'empress', n:'The Empress', k:'t', cost:0, i:'III', sel:[1,2], d:'Turn 1–2 selected cards into <b>Mult</b> cards.'},
 {id:'hierophant', n:'The Hierophant', k:'t', cost:0, i:'V', sel:[1,2], d:'Turn 1–2 selected cards into <b>Bonus</b> cards.'},
 {id:'justice', n:'Justice', k:'t', cost:0, i:'XI', sel:[1,1], d:'Turn 1 selected card into a <b>Glass</b> card.'},
 {id:'devil', n:'The Devil', k:'t', cost:0, i:'XV', sel:[1,1], d:'Turn 1 selected card into a <b>Gold</b> card.'},
 {id:'tower', n:'The Tower', k:'t', cost:0, i:'XVI', sel:[1,1], d:'Turn 1 selected card into a <b>Stone</b> card.'},
 {id:'sun', n:'The Sun', k:'t', cost:0, i:'XIX', sel:[1,3], d:'Turn up to 3 selected cards into <b>Fire</b>.'},
 {id:'moon', n:'The Moon', k:'t', cost:0, i:'XVIII', sel:[1,3], d:'Turn up to 3 selected cards into <b>Water</b>.'},
 {id:'world', n:'The World', k:'t', cost:0, i:'XXI', sel:[1,3], d:'Turn up to 3 selected cards into <b>Plant</b>.'},
 {id:'star', n:'The Star', k:'t', cost:0, i:'XVII', sel:[1,3], d:'Turn up to 3 selected cards into <b>Storm</b>.'},
 {id:'strength', n:'Strength', k:'t', cost:0, i:'VIII', sel:[1,2], d:'Raise the rank of 1–2 selected cards by 1.'},
 {id:'hanged', n:'The Hanged Man', k:'t', cost:0, i:'XII', sel:[1,2], d:'<b>Destroy</b> 1–2 selected cards (thin your deck).'},
 {id:'hermit', n:'The Hermit', k:'t', cost:0, i:'IX', d:'Double your coins (max +20).'},
 {id:'death', n:'Death', k:'t', cost:0, i:'XIII', sel:[2,2], d:'Select 2 cards: the left one becomes a copy of the right one.'},
 // --- seal cards ---
 {id:'talisman', n:'Talisman', k:'x', cost:0, i:'●', sel:[1,1], seal:'gold', d:'Add a <b>Gold Seal</b> to 1 selected card (+3 coins when scored).'},
 {id:'dejavu', n:'Déjà Vu', k:'x', cost:0, i:'●', sel:[1,1], seal:'red', d:'Add a <b>Red Seal</b> to 1 selected card (it scores twice).'},
 {id:'trance', n:'Trance', k:'x', cost:0, i:'●', sel:[1,1], seal:'blue', d:'Add a <b>Blue Seal</b> to 1 selected card (kept in hand when you play → creates a Planet card).'},
 {id:'medium', n:'Medium', k:'x', cost:0, i:'●', sel:[1,1], seal:'purple', d:'Add a <b>Purple Seal</b> to 1 selected card (when discarded → creates a Tarot card).'},
 // --- planet cards (level up a hand) ---
 {id:'pluto', n:'Pluto', k:'p', cost:0, i:'♇', hk:'hc', d:'Level up <b>High Card</b>.'},
 {id:'mercury', n:'Mercury', k:'p', cost:0, i:'☿', hk:'pair', d:'Level up <b>Pair</b>.'},
 {id:'uranus', n:'Uranus', k:'p', cost:0, i:'♅', hk:'two', d:'Level up <b>Two Pair</b>.'},
 {id:'venus', n:'Venus', k:'p', cost:0, i:'♀', hk:'three', d:'Level up <b>Three of a Kind</b>.'},
 {id:'saturn', n:'Saturn', k:'p', cost:0, i:'♄', hk:'str', d:'Level up <b>Straight</b>.'},
 {id:'jupiter', n:'Jupiter', k:'p', cost:0, i:'♃', hk:'flush', d:'Level up <b>Flush</b>.'},
 {id:'earth', n:'Earth', k:'p', cost:0, i:'♁', hk:'full', d:'Level up <b>Full House</b>.'},
 {id:'mars', n:'Mars', k:'p', cost:0, i:'♂', hk:'four', d:'Level up <b>Four of a Kind</b>.'},
 {id:'neptune', n:'Neptune', k:'p', cost:0, i:'♆', hk:'sf', d:'Level up <b>Straight Flush</b>.'},
];
const SEALS = {gold:{n:'Gold Seal',c:'#ffbe3b',d:'+3 coins when scored'}, red:{n:'Red Seal',c:'#ff3b3b',d:'Scores twice'}, blue:{n:'Blue Seal',c:'#36a3ff',d:'If kept in hand when you play: create a Planet card'}, purple:{n:'Purple Seal',c:'#b24dff',d:'When discarded: create a Tarot card'}};
const SIGILS = {gold:{n:'Gold Sigil',c:'#ffbe3b',d:'+3 coins every round while summoned'}, red:{n:'Red Sigil',c:'#ff3b3b',d:'Its element bonus is doubled'}, blue:{n:'Blue Sigil',c:'#36a3ff',d:'+1 Energy every round while summoned'}, purple:{n:'Purple Sigil',c:'#b24dff',d:'Creates a Tarot card every round while summoned'}};
const MAGIC_KIND = {z:'Spell', f:'Trap', t:'Tarot', p:'Planet', x:'Seal'};
const MAG = Object.fromEntries(MAGIC.map(m=>[m.id,m]));
const START_MAGIC = ['verzaubern','regen','mischen','trank','blitzschlag','schild','dieb','konter','spiegel','frost','siegel_j','siegel_b','siegelfalle'];

/* ---------- Skins ---------- */
const BACKS = [
 {id:'klassik',n:'Classic',r:'com'},{id:'nacht',n:'Starry Night',r:'com'},{id:'ozean',n:'Ocean',r:'com'},{id:'wald',n:'Forest',r:'com'},
 {id:'gold',n:'Gold Piece',r:'rare'},{id:'neon',n:'Neon',r:'unc'},{id:'drache',n:'Dragon Hide',r:'rare'},{id:'holo',n:'Holo',r:'leg'},
 {id:'schnee',n:'Snowflake',r:'unc',event:true},{id:'lebkuchen',n:'Gingerbread',r:'rare',event:true},{id:'zucker',n:'Candy Cane',r:'rare',event:true},
];
const TABLES = [
 {id:'gruen',n:'Card Table',r:'com',c:[[.05,.32,.27],[.13,.55,.42],[.02,.14,.13]]},
 {id:'mitternacht',n:'Midnight',r:'com',c:[[.08,.1,.3],[.32,.18,.55],[.02,.03,.1]]},
 {id:'lava',n:'Lava Pit',r:'unc',c:[[.45,.08,.03],[.95,.4,.05],[.12,.02,.02]]},
 {id:'ozean',n:'Deep Sea',r:'unc',c:[[.02,.2,.42],[.05,.58,.7],[.01,.06,.16]]},
 {id:'neon',n:'Neon City',r:'rare',c:[[.5,.03,.45],[.03,.6,.75],[.06,.02,.12]]},
 {id:'gold',n:'Royal Hall',r:'leg',c:[[.45,.3,.05],[.85,.65,.2],[.12,.07,.02]]},
 {id:'weihnacht',n:'Christmas Cabin',r:'rare',event:true,c:[[.5,.06,.08],[.07,.45,.2],[.08,.02,.03]]},
 {id:'nordlicht',n:'Northern Lights',r:'leg',event:true,c:[[.03,.35,.3],[.45,.2,.75],[.01,.04,.1]]},
];

/* ---------- Advent calendar ---------- */
const ADVENT = [
 null,
 {t:'stars',v:50},{t:'pack',v:'joker'},{t:'stars',v:75},{t:'back',v:'schnee'},{t:'pack',v:'beast'},
 {t:'table',v:'weihnacht',big:1},{t:'stars',v:100},{t:'pack',v:'joker'},{t:'pack',v:'style'},{t:'stars',v:100},
 {t:'pack',v:'beast'},{t:'beast',v:'tannelino',big:1},{t:'stars',v:120},{t:'pack',v:'magic'},{t:'back',v:'lebkuchen'},
 {t:'pack',v:'beast'},{t:'stars',v:150},{t:'pack',v:'style'},{t:'back',v:'zucker'},{t:'shiny',v:1},
 {t:'stars',v:200},{t:'pack',v:'beast'},{t:'table',v:'nordlicht'},{t:'beast',v:'frosti',big:1,bonus:300},
];
const ADV_ORDER = [7,15,2,21,11,4,18,9,24,1,13,6,20,16,3,10,23,8,14,19,5,22,12,17];

/* ---------- Booster packs ---------- */
const PACKS = [
 {id:'beast', n:'Beast Pack', p:120, d:'1 Beast. Duplicates give 40 stars back. Small chance of a Shiny!', col:'linear-gradient(160deg,#ff5a3c,#8d1d1a)'},
 {id:'joker', n:'Artifact Pack', p:70, d:'Unlock 2 Artifacts. They then show up in the match shop.', col:'linear-gradient(160deg,#9b59ff,#3c1c8a)'},
 {id:'magic', n:'Magic Pack', p:60, d:'Unlock 2 Spells or Traps.', col:'linear-gradient(160deg,#21b38a,#0d5a44)'},
 {id:'style', n:'Style Pack', p:90, d:'1 card back or table theme.', col:'linear-gradient(160deg,#ffbe3b,#b46a00)'},
];

/* ---------- Daily quests ---------- */
const QUESTS = [
 {id:'win', n:'Win 1 match against the AI', goal:1, rew:40},
 {id:'win2', n:'Win 2 matches', goal:2, rew:70},
 {id:'flush', n:'Play a Flush', goal:1, rew:30},
 {id:'str', n:'Play a Straight', goal:1, rew:30},
 {id:'full', n:'Play a Full House', goal:1, rew:40},
 {id:'spell', n:'Cast 4 spells', goal:4, rew:25},
 {id:'trap', n:'Trigger 2 traps', goal:2, rew:30},
 {id:'bigdmg', n:'Deal 1500 damage in one attack', goal:1, rew:40},
 {id:'evolve', n:'Evolve a Beast during a match', goal:1, rew:35},
 {id:'adv', n:'Use type advantage 3 times', goal:3, rew:25},
 {id:'joker5', n:'Own 5 Artifacts at once', goal:1, rew:35},
 {id:'pack', n:'Open a booster pack', goal:1, rew:20},
];

/* ---------- Daily match rules ---------- */
const DAILY_RULES = [
 {n:'Glass Day', d:'All cards start as Glass cards.', k:'allglas'},
 {n:'Rich Harvest', d:'You start with 15 coins.', k:'rich'},
 {n:'Flush Fever', d:'Flushes deal double damage.', k:'flush2'},
 {n:'Artifact Flood', d:'Both players start with 2 random Artifacts.', k:'jokers'},
 {n:'Witching Hour', d:'+2 Energy every round.', k:'energy'},
 {n:'Tiny Hands', d:'Only 6 cards in hand, but damage ×1.5.', k:'small'},
 {n:'Element Storm', d:'Type advantage deals ×2 damage.', k:'type2'},
];
const BOSS_RULES = [
 {k:'wall', n:'The Wall', d:'The enemy team has double HP.'},
 {k:'mute', n:'The Silence', d:'You cannot cast spells or set traps.'},
 {k:'needle', n:'The Needle', d:'You only get 1 discard per round.'},
 {k:'flint', n:'The Flint', d:'Your base Chips and Mult are halved.'},
 {k:'greed', n:'The Miser', d:'Everything in the shop costs 2 more.'},
];
const NAMES_BOT = ['Kira','Bruno','Lumi','Rex','Mira','Odo','Tess','Finn','Yuki','Pip','Zora','Milo'];
const ALWAYS_MAGIC = () => MAGIC.filter(m=>'tpx'.includes(m.k)).map(m=>m.id);

/* ---------- V8: field cards (one per round, both players) ---------- */
const FIELDS = [
 {id:'volcano', n:'Volcano', el:0, d:'<b>Fire</b> cards give <span class="k m">+4 Mult</span>', c:'#e8502e'},
 {id:'ocean', n:'Deep Ocean', el:1, d:'<b>Water</b> cards give <span class="k m">+4 Mult</span>', c:'#2f7fe8'},
 {id:'jungle', n:'Jungle', el:2, d:'<b>Plant</b> cards give <span class="k m">+4 Mult</span>', c:'#2fa35c'},
 {id:'tempest', n:'Tempest', el:3, d:'<b>Storm</b> cards give <span class="k m">+4 Mult</span>', c:'#e8b000'},
 {id:'colosseum', n:'Colosseum', d:'Hands with a <b>Pair</b>: <span class="k x">×1.5 Mult</span>', c:'#c8763a'},
 {id:'cathedral', n:'Cathedral', d:'Scored <b>face cards</b>: <span class="k c">+25 Chips</span>', c:'#b89a5a'},
 {id:'casino', n:'Casino', d:'Every scored card: <span class="k g">+1 coin</span>', c:'#2a9a6a'},
 {id:'mirrors', n:'Hall of Mirrors', d:'The <b>first</b> scored card counts <b>twice</b>', c:'#8a9ab8'},
 {id:'mist', n:'Moonlit Mist', d:'<b>Straights</b> and <b>Flushes</b>: <span class="k x">×2 Mult</span>', c:'#6a5ab8'},
 {id:'meadow', n:'Small Meadow', d:'Scored cards <b>2 to 6</b>: <span class="k m">+5 Mult</span>', c:'#7ab84a'},
 {id:'graveyard', n:'Graveyard', d:'All damage this round <b>×1.3</b> — for both sides!', c:'#5a4a6a'},
 {id:'blizzard', n:'Blizzard', d:'High cards are cold: <b>A, K, Q</b> give <span class="k c">+30 Chips</span>', c:'#8ad0ff'},
 {id:'swamp', n:'Swamp', d:'Hands with <b>4 or more</b> cards: <span class="k m">+8 Mult</span>', c:'#4a6a3a'},
 {id:'eclipse', n:'Eclipse', d:'<b>Flushes</b> and <b>Full Houses</b>: <span class="k c">+80 Chips</span>', c:'#2a1a4a'},
 {id:'carnival', n:'Carnival', d:'Every scored card: random <span class="k m">+0 to +6 Mult</span>', c:'#e84aa0'},
 {id:'fortress', n:'Fortress', d:'Defending gives a <b>×1.5</b> bigger shield', c:'#6a7a8a'},
 {id:'library', n:'Grand Library', d:'Both heroes get <span class="k e">+1 Energy</span> this round', c:'#7a4ae0'},
 {id:'goldmine', n:'Gold Mine', d:'Both players get <span class="k g">+4 coins</span> after the clash', c:'#d8a21a'},
];
const FIELD = Object.fromEntries(FIELDS.map(f=>[f.id,f]));

/* ---------- V8: vouchers (permanent for this battle / run) ---------- */
const VOUCHERS = [
 {id:'overstock', n:'Overstock', p:8, d:'+1 artifact in every shop', emb:'cards'},
 {id:'clearance', n:'Clearance Sale', p:8, d:'Everything in the shop costs <b>1 less</b>', emb:'coin'},
 {id:'rerolls', n:'Reroll Surplus', p:7, d:'Rerolls cost <b>2 less</b>', emb:'recycle'},
 {id:'crystal', n:'Crystal Ball', p:9, d:'<b>+1</b> item slot', emb:'eye'},
 {id:'wasteful', n:'Wasteful', p:8, d:'<b>+1</b> discard every round', emb:'recycle'},
 {id:'seed', n:'Seed Money', p:8, d:'Interest limit raised: up to <b>+8</b> coins', emb:'coin'},
 {id:'hone', n:'Hone', p:7, d:'Foil, Holo and Poly show up <b>3× more</b> often', emb:'gem'},
 {id:'grabber', n:'Grabber', p:10, d:'<span class="k e">+1 Energy</span> every round', emb:'wand'},
 {id:'brush', n:'Paint Brush', p:10, d:'<b>+1</b> hand size', emb:'up'},
 {id:'telescope', n:'Telescope', p:7, d:'Star packs always include your most-played hand', emb:'target'},
];
const VOUCHER = Object.fromEntries(VOUCHERS.map(v=>[v.id,v]));

/* ---------- V8: booster packs in the battle shop ---------- */
const BPACKS = [
 {id:'arcana', n:'Arcana Pack', p:4, show:3, d:'Choose 1 of 3 Tarot or Seal cards', c1:'#8a4dff', c2:'#3c1c8a', emb:'eye'},
 {id:'star', n:'Star Pack', p:4, show:3, d:'Choose 1 of 3 Planets — used at once', c1:'#2a8ae8', c2:'#0f2c6a', emb:'star'},
 {id:'standard', n:'Standard Pack', p:4, show:3, d:'Choose 1 of 3 special playing cards for your deck', c1:'#e8e0c8', c2:'#8a7a5a', emb:'cards'},
 {id:'buffoon', n:'Artifact Pack', p:6, show:2, d:'Choose 1 of 2 artifacts', c1:'#e8413a', c2:'#6a1010', emb:'star'},
 {id:'spell', n:'Spell Pack', p:4, show:3, d:'Choose 1 of 3 spells or traps', c1:'#2fb38a', c2:'#0f4a3a', emb:'book'},
];
const BPACK = Object.fromEntries(BPACKS.map(b=>[b.id,b]));
