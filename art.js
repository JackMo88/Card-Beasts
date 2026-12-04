/* ===================== CARD BEASTS – ART (hand-made SVG) ===================== */
'use strict';
let _uid = 0;
const elIcon = (e, cls='svgi', col) => `<svg class="${cls}" viewBox="0 0 24 24" style="color:${col||EL[e].c}"><use href="#el${e}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shade(hex, f){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; const t=f<0?0:255,p=Math.abs(f); r=Math.round((t-r)*p+r); g=Math.round((t-g)*p+g); b=Math.round((t-b)*p+b); return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); }
const hcode = s => { let h=7; for(const c of s) h=(h*31+c.charCodeAt(0))>>>0; return h; };

/* ================= PAINTED SCENES (card art backgrounds) ================= */
function sceneSVG(el, u){
 if(el===0) return `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0814"/><stop offset=".55" stop-color="#9c2417"/><stop offset="1" stop-color="#ff9a3c"/></linearGradient><radialGradient id="sn${u}"><stop offset="0" stop-color="#fff2b0"/><stop offset=".4" stop-color="#ffb648" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient><linearGradient id="lv${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#ff3d00"/></linearGradient></defs>
  <rect width="240" height="170" fill="url(#sk${u})"/><circle cx="178" cy="62" r="60" fill="url(#sn${u})"/><circle cx="178" cy="62" r="17" fill="#fff4c4"/>
  <path d="M0 112 40 84 70 98 104 70 140 96 170 80 210 100 240 88V170H0Z" fill="#5c1414" opacity=".8"/>
  <path d="M30 170 86 76h18l10-8 10 8h16l60 94Z" fill="#2a0b0e"/><path d="M96 76q14-12 28 0l-6 6h-16z" fill="url(#lv${u})"/>
  <path d="M108 80q-6 30-22 50t-18 40M118 80q8 26 26 40t24 50" stroke="url(#lv${u})" stroke-width="5" fill="none" opacity=".9"/>
  <path d="M110 76c-10-30 6-40 0-62M114 74c12-26 2-38 14-56" stroke="#3a1a1a" stroke-width="9" fill="none" opacity=".35" stroke-linecap="round"/>
  <path d="M0 150q40-14 80-4t90-2 70 8V170H0Z" fill="#140406"/>
  ${[20,60,150,205,90,190].map((x,i)=>`<circle cx="${x}" cy="160" r="${1.5+i%3}" fill="#ffb648"><animate attributeName="cy" values="168;${40+i*12}" dur="${3+i%3}s" begin="${i*.6}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${3+i%3}s" begin="${i*.6}s" repeatCount="indefinite"/></circle>`).join('')}`;
 if(el===1) return `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe0ff"/><stop offset=".45" stop-color="#1b7fc4"/><stop offset="1" stop-color="#062a55"/></linearGradient></defs>
  <rect width="240" height="170" fill="url(#sk${u})"/>
  ${[[30,0,60],[100,0,40],[160,0,70]].map(([x,_,w])=>`<path d="M${x} 0h${w*.5}L${x+w} 170H${x-20}Z" fill="#fff" opacity=".08"><animate attributeName="opacity" values=".04;.12;.04" dur="5s" repeatCount="indefinite"/></path>`).join('')}
  <path d="M0 26q20-8 40 0t40 0 40 0 40 0 40 0 40 0" stroke="#e8fbff" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M0 140q30-16 70-6t80 2 90-10V170H0Z" fill="#d8b77a"/><path d="M0 150q50-10 110 0t130-6V170H0Z" fill="#b8955a"/>
  <path d="M30 150c-4-20 10-24 4-40M30 130c8-6 12-14 10-22M36 140c-12-6-14-16-10-24" stroke="#ff7aa8" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M196 150c4-24-8-28-2-44M200 132c-10-4-12-12-10-20" stroke="#ffa24a" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${[60,176,214].map((x,i)=>`<path d="M${x} 156q-8-20 0-40t0-36" stroke="#2fa86a" stroke-width="4" fill="none" stroke-linecap="round"><animate attributeName="d" values="M${x} 156q-8-20 0-40t0-36;M${x} 156q8-20 0-40t4-36;M${x} 156q-8-20 0-40t0-36" dur="${4+i}s" repeatCount="indefinite"/></path>`).join('')}
  ${[50,90,150,200,120].map((x,i)=>`<circle cx="${x}" cy="160" r="${2+i%3}" fill="none" stroke="#e8fbff" stroke-width="1.2" opacity=".8"><animate attributeName="cy" values="165;0" dur="${4+i}s" begin="${i}s" repeatCount="indefinite"/></circle>`).join('')}`;
 if(el===2) return `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#bfe08a"/><stop offset="1" stop-color="#3f7d3a"/></linearGradient></defs>
  <rect width="240" height="170" fill="url(#sk${u})"/>
  ${[[150,-10,40],[190,-10,30],[110,-10,26]].map(([x,y,w])=>`<path d="M${x} ${y}h${w}L${x-40} 170H${x-80}Z" fill="#fffbe0" opacity=".18"/>`).join('')}
  <path d="M0 104q40-22 90-10t80-6 70 6V170H0Z" fill="#7fb35f"/>
  ${[10,46,84,196,228].map((x,i)=>`<rect x="${x-3}" y="${70+i%2*8}" width="6" height="60" fill="#4a3320"/><circle cx="${x}" cy="${64+i%2*8}" r="${18+i%3*4}" fill="${['#2f6b33','#3a7d3a','#285a2c'][i%3]}"/><circle cx="${x-8}" cy="${56+i%2*8}" r="${10+i%2*3}" fill="#4f9a47" opacity=".8"/>`).join('')}
  <path d="M0 132q60-14 120-4t120-6V170H0Z" fill="#4c8f3d"/><path d="M0 150q60-8 120 0t120-4V170H0Z" fill="#2f6b2a"/>
  ${Array.from({length:22},(_,i)=>`<path d="M${i*11+3} 170q2-12 ${i%2?6:-4}-${16+i%4*4}" stroke="#1f4f1f" stroke-width="2.5" fill="none"/>`).join('')}
  ${[40,100,170,210].map((x,i)=>`<circle cx="${x}" cy="${90+i*8}" r="2" fill="#fffaa0"><animate attributeName="opacity" values="0;1;0" dur="${2+i*.5}s" repeatCount="indefinite"/><animate attributeName="cy" values="${90+i*8};${80+i*8};${90+i*8}" dur="3s" repeatCount="indefinite"/></circle>`).join('')}`;
 return `<defs><linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0828"/><stop offset=".6" stop-color="#3a2a7a"/><stop offset="1" stop-color="#6b5bb5"/></linearGradient><filter id="gl${u}"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <rect width="240" height="170" fill="url(#sk${u})"/>
  <g opacity="0"><animate attributeName="opacity" values="0;0;1;0;.8;0;0" dur="4s" repeatCount="indefinite"/><rect width="240" height="170" fill="#c8c0ff" opacity=".25"/><path d="M150 0 136 40h12l-18 40h10l-26 46 40-56h-12l16-30h-12l14-40z" fill="#fff" filter="url(#gl${u})"/><path d="M150 0 136 40h12l-18 40h10l-26 46 40-56h-12l16-30h-12l14-40z" fill="#fff8c0"/></g>
  ${[[30,30,60],[110,20,70],[200,34,56],[60,58,50],[170,60,60]].map(([x,y,r],i)=>`<g fill="${i<3?'#2a2050':'#3c3070'}"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.38}"/><ellipse cx="${x-r*.4}" cy="${y+6}" rx="${r*.5}" ry="${r*.3}"/><ellipse cx="${x+r*.45}" cy="${y+4}" rx="${r*.45}" ry="${r*.28}"/></g>`).join('')}
  ${Array.from({length:14},(_,i)=>`<path d="M${i*18} ${80+i%3*8}l-5 14" stroke="#a9b8ff" stroke-width="1.2" opacity=".5"><animateTransform attributeName="transform" type="translate" values="0 -30;-10 60" dur="${.8+i%3*.2}s" repeatCount="indefinite"/></path>`).join('')}
  <path d="M0 140 30 128 60 136 100 120 140 134 180 122 240 132V170H0Z" fill="#1b1440"/>
  ${[[40,130],[120,122],[200,128]].map(([x,y])=>`<path d="M${x} ${y}l6-24 6 24z" fill="#ffd23f" opacity=".85"/><path d="M${x+8} ${y}l4-14 4 14z" fill="#ffe680"/>`).join('')}`;
}

/* ================= BEASTS ================= */
function beastSVG(id, evo=false, shiny=false, opts={}){
 const B = BEAST[id]; if(!B) return '';
 const a = B.art, u='b'+(++_uid);
 const c=a.c, c2=a.c2, dk=shade(c,-.32), ink=shade(c,-.72), lt=shade(c,.4);
 const top = a.body==='pear'?50:a.body==='wide'?72:62;
 const bodyPath = {
  round:'M100 62C140 62 162 92 162 122C162 158 135 178 100 178C65 178 38 158 38 122C38 92 60 62 100 62Z',
  wide:'M100 72C150 72 172 98 172 128C172 162 140 178 100 178C60 178 28 162 28 128C28 98 50 72 100 72Z',
  pear:'M100 50C138 50 156 88 160 122C165 158 140 180 100 180C60 180 35 158 40 122C44 88 62 50 100 50Z',
 }[a.body];
 const ey = top+50, sc = evo?1.1:1, S=`stroke="${ink}" stroke-width="4" stroke-linejoin="round"`;
 const F = `url(#g${u})`, F2 = `url(#h${u})`;
 let back='', front='', head='', fx='';
 const T=a.tail;
 if(T==='fluffy') back+=`<path d="M150 150C196 150 200 92 178 62C174 96 160 110 140 122Z" fill="${F}" ${S}/><path d="M178 62C190 76 194 96 188 112C180 100 172 88 170 80Z" fill="#ffd23f"/><path d="M178 62c4 8 8 14 6 22" stroke="#fff3a0" stroke-width="3" fill="none"/>`;
 if(T==='fish') back+=`<path d="M150 138L196 106L186 150L198 190L150 162Z" fill="${F2}" ${S}/><path d="M168 132l20-12M168 150h22M168 162l18 14" stroke="${ink}" stroke-width="2" opacity=".5"/>`;
 if(T==='feather') back+=[0,1,2,3].map(i=>`<path d="M146 152Q${178+i*5} ${92+i*20} ${198-i*2} ${108+i*24}Q${172} ${150+i*5} 150 162Z" fill="${['#ff3b1f','#ffd166','#ff7a2e','#ffe9a0'][i]}" ${S} stroke-width="3"/>`).join('');
 if(T==='flat') back+=`<ellipse cx="170" cy="166" rx="32" ry="13" fill="${shade(c,-.45)}" transform="rotate(-20 170 166)" ${S}/><path d="M152 168l34-10M156 176l30-12" stroke="${ink}" stroke-width="2" opacity=".4"/>`;
 if(T==='bolt') back+=`<path d="M148 150L174 138L162 124L194 98L178 130L196 132L156 170Z" fill="#ffe14a" stroke="#7a5200" stroke-width="3.5" stroke-linejoin="round"/>`;
 if(T==='puff') back+=`<circle cx="162" cy="158" r="15" fill="${c2}" ${S} stroke-width="3"/><circle cx="158" cy="153" r="5" fill="#fff" opacity=".7"/>`;
 if(T==='dragon') back+=`<path d="M146 160C178 172 200 150 192 114" stroke="${ink}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M146 160C178 172 200 150 192 114" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M190 90L206 120L178 116Z" fill="${dk}" ${S} stroke-width="3"/>`;
 if(T==='leaf') back+=`<path d="M150 160C160 120 196 110 200 92C204 140 182 170 150 168Z" fill="#46c46a" ${S} stroke="#16532a"/><path d="M156 162C170 140 184 122 198 98" stroke="#16532a" stroke-width="2.5" fill="none"/>`;
 if(a.wings) back+=`<path d="M58 110C14 70 0 120 12 146C24 132 34 142 50 136Z" fill="${shade(c,.2)}" ${S}/><path d="M48 112C30 104 20 116 18 130M54 122C40 120 32 130 30 140" stroke="${ink}" stroke-width="2.5" fill="none" opacity=".6"/><path d="M142 110C186 70 200 120 188 146C176 132 166 142 150 136Z" fill="${shade(c,.2)}" ${S}/><path d="M152 112C170 104 180 116 182 130M146 122C160 120 168 130 170 140" stroke="${ink}" stroke-width="2.5" fill="none" opacity=".6"/>`;
 const E=a.ear;
 if(E==='fox') back+=`<path d="M56 ${top+32}L58 ${top-36}L98 ${top+6}Z" fill="${F}" ${S}/><path d="M64 ${top+16}L64 ${top-14}L86 ${top+6}Z" fill="${c2}"/><path d="M58 ${top-36}l-4 14 10-6z" fill="#ffd23f"/><path d="M144 ${top+32}L142 ${top-36}L102 ${top+6}Z" fill="${F}" ${S}/><path d="M136 ${top+16}L136 ${top-14}L114 ${top+6}Z" fill="${c2}"/><path d="M142 ${top-36}l4 14-10-6z" fill="#ffd23f"/>`;
 if(E==='round') back+=[64,136].map(x=>`<circle cx="${x}" cy="${top+10}" r="18" fill="${F}" ${S}/><circle cx="${x}" cy="${top+11}" r="8.5" fill="${c2}"/>`).join('');
 if(E==='bunny'||E==='jackal') back+=[[78,-14],[122,14]].map(([x,r])=>`<g transform="rotate(${r} ${x} ${top})"><ellipse cx="${x}" cy="${top-28}" rx="14" ry="44" fill="${F}" ${S}/><ellipse cx="${x}" cy="${top-24}" rx="6.5" ry="31" fill="${c2}"/></g>`).join('') + (E==='jackal'?`<path d="M88 ${top+4}l-6-22 6 6 2-12 4 14z M112 ${top+4}l6-22-6 6-2-12-4 14z" fill="#9fe8ff" stroke="#1d5f80" stroke-width="2.5" stroke-linejoin="round"/>`:'');
 if(E==='fin') back+=`<path d="M74 ${top+12}C78 ${top-34} 122 ${top-40} 132 ${top+12}C122 ${top-6} 110 ${top-10} 100 ${top-4}C92 ${top-10} 84 ${top-4} 74 ${top+12}Z" fill="${F2}" ${S}/><path d="M90 ${top-12}l4 14M104 ${top-20}v16M118 ${top-14}l-3 14" stroke="${ink}" stroke-width="2" opacity=".4"/>`;
 if(E==='crest') back+=[-1,0,1].map(i=>`<path d="M${100+i*12} ${top+8}Q${100+i*32} ${top-34} ${100+i*22} ${top-48}Q${100+i*6} ${top-22} ${100+i*4} ${top+8}Z" fill="${i?'#ffd166':'#ff3b1f'}" ${S} stroke-width="3"/>`).join('');
 if(E==='sprout') back+=`<path d="M100 ${top+4}V${top-28}" stroke="#16532a" stroke-width="6" stroke-linecap="round"/><path d="M100 ${top-24}C84 ${top-48} 62 ${top-36} 66 ${top-24}C76 ${top-14} 92 ${top-18} 100 ${top-24}Z" fill="#7ee08a" stroke="#16532a" stroke-width="3.5"/><path d="M100 ${top-28}C116 ${top-56} 140 ${top-44} 136 ${top-30}C126 ${top-20} 108 ${top-22} 100 ${top-28}Z" fill="#9cf0a2" stroke="#16532a" stroke-width="3.5"/><path d="M72 ${top-26}q12 0 26 0M106 ${top-30}q14-4 26-2" stroke="#16532a" stroke-width="1.8" fill="none"/>`;
 if(E==='spikes') back+=Array.from({length:11},(_,i)=>{const t=Math.PI*(1.0+i*.1);const t1=t-.07,t2=t+.07;return `<path d="M${100+Math.cos(t1)*80} ${130+Math.sin(t1)*62}L${100+Math.cos(t)*116} ${130+Math.sin(t)*96}L${100+Math.cos(t2)*80} ${130+Math.sin(t2)*62}Z" fill="${i%2?shade(c,-.15):shade(c,-.35)}" ${S} stroke-width="3"/>`}).join('');
 if(E==='branch'||E==='antler'){ const bc=E==='antler'?'#8a5a2b':'#6b4a24';
  const ant=`M78 ${top+6}C70 ${top-18} 60 ${top-30} 48 ${top-42}M66 ${top-20}C58 ${top-22} 52 ${top-16} 44 ${top-14}M60 ${top-32}C62 ${top-46} 58 ${top-56} 54 ${top-64}`;
  back+=`<path d="${ant}" stroke="${shade(bc,-.5)}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${ant}" stroke="${bc}" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(200 0) scale(-1 1)"><path d="${ant}" stroke="${shade(bc,-.5)}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${ant}" stroke="${bc}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  if(E==='branch') back+=[[48,top-44,10],[152,top-44,10],[54,top-66,8],[146,top-66,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#7ee08a" stroke="#16532a" stroke-width="2.5"/>`).join('');
  else back+=`<circle cx="54" cy="${top-66}" r="3" fill="#fff"/><circle cx="146" cy="${top-66}" r="3" fill="#fff"/>`; }
 if(E==='cloud') back+=[[60,top+14,22],[82,top-6,24],[112,top-10,26],[138,top+8,22],[160,top+30,16],[40,top+34,16]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#eef4ff" ${S} stroke="#4a4f7a"/>`).join('') + `<path d="M98 ${top-30}l-8 16h10l-6 14" stroke="#ffd23f" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
 if(E==='horn') back+=`<path d="M74 ${top+12}C60 ${top-12} 56 ${top-34} 66 ${top-50}C70 ${top-28} 78 ${top-10} 92 ${top+4}Z" fill="#fff1c2" ${S} stroke-width="3"/><path d="M126 ${top+12}C140 ${top-12} 144 ${top-34} 134 ${top-50}C130 ${top-28} 122 ${top-10} 108 ${top+4}Z" fill="#fff1c2" ${S} stroke-width="3"/><path d="M66 ${top-22}l8 4M64 ${top-8}l9 2M134 ${top-22}l-8 4M136 ${top-8}l-9 2" stroke="${ink}" stroke-width="2"/>`;
 if(E==='tree') back+=`<path d="M100 ${top-70}L140 ${top+12}H60Z" fill="#2f8f4e" stroke="#123d22" stroke-width="4" stroke-linejoin="round"/><path d="M100 ${top-92}L130 ${top-30}H70Z" fill="#3aa55d" stroke="#123d22" stroke-width="4" stroke-linejoin="round"/><path d="M76 ${top-6}q24 12 48 -4M82 ${top-40}q18 10 36-2" stroke="#e3262e" stroke-width="2.5" fill="none"/><path d="M100 ${top-114}l5 10 11 1-8 7 3 11-11-6-11 6 3-11-8-7 11-1z" fill="#ffd23f" stroke="#8a5a00" stroke-width="2"><animateTransform attributeName="transform" type="rotate" values="-6 100 ${top-104};6 100 ${top-104};-6 100 ${top-104}" dur="3s" repeatCount="indefinite"/></path>`;
 // body with cel-shading
 const body = `<use href="#bp${u}" fill="${F}"/>
  <use href="#bp${u}" fill="#000" filter="url(#tx${u})" opacity=".22"/>
  <use href="#bp${u}" fill="${ink}" opacity=".26" mask="url(#ms${u})"/>
  <use href="#bp${u}" fill="#fff" opacity=".3" mask="url(#mh${u})"/>
  <use href="#bp${u}" fill="none" stroke="${ink}" stroke-width="4.5"/>
  ${a.bark?`<path d="M60 120q6 14 0 28M140 116q-6 14 0 28M84 92q4 8 0 14M116 150q4 8 0 16" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/>`:''}
  ${a.spots?`<circle cx="62" cy="106" r="7" fill="${c2}" opacity=".7" stroke="${ink}" stroke-width="1.5"/><circle cx="142" cy="98" r="9" fill="${c2}" opacity=".7" stroke="${ink}" stroke-width="1.5"/><circle cx="152" cy="130" r="5" fill="${c2}" opacity=".7"/>`:''}
  <ellipse cx="100" cy="${a.body==='wide'?150:152}" rx="${a.body==='wide'?46:38}" ry="25" fill="url(#bl${u})" stroke="${ink}" stroke-width="2" stroke-opacity=".35"/>
  <ellipse cx="72" cy="${top+26}" rx="12" ry="7" fill="#fff" opacity=".45" transform="rotate(-30 72 ${top+26})"/>`;
 front+=[[a.body==='wide'?40:46,20],[a.body==='wide'?160:154,-20]].map(([x,r])=>`<ellipse cx="${x}" cy="140" rx="12" ry="16" fill="${F}" ${S} stroke-width="3.5" transform="rotate(${r} ${x} 140)"/>`).join('');
 if(T==='tentacle') front+=[56,82,118,144].map((x,i)=>`<path d="M${x} 166q${i<2?-16:16} 18 ${i<2?-4:4} 28" stroke="${ink}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${x} 166q${i<2?-16:16} 18 ${i<2?-4:4} 28" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${x+(i<2?-6:6)}" cy="180" r="2" fill="${c2}"/>`).join('');
 else front+=`<ellipse cx="74" cy="178" rx="18" ry="10" fill="${dk}" ${S} stroke-width="3"/><ellipse cx="126" cy="178" rx="18" ry="10" fill="${dk}" ${S} stroke-width="3"/><path d="M66 182v-5M74 183v-6M82 182v-5M118 182v-5M126 183v-6M134 182v-5" stroke="${ink}" stroke-width="2" opacity=".5"/>`;
 // eyes
 const EYE=a.eye; let eyes='';
 for(const s of [-1,1]){ const x=100+s*21;
  if(EYE==='calm') eyes+=`<ellipse cx="${x}" cy="${ey+3}" rx="10" ry="8" fill="#fff" stroke="${ink}" stroke-width="2.5"/><circle cx="${x+s}" cy="${ey+4}" r="6" fill="url(#ir${u})"/><circle cx="${x+s}" cy="${ey+4}" r="3" fill="#120a14"/><path d="M${x-12} ${ey+1}Q${x} ${ey-7} ${x+12} ${ey+1}" fill="${dk}" stroke="${ink}" stroke-width="3"/><circle cx="${x+3}" cy="${ey+2}" r="1.8" fill="#fff"/>`;
  else if(EYE==='sharp') eyes+=`<path d="M${x-12} ${ey-4+(s>0?-3:0)}L${x+12} ${ey-4+(s>0?0:-3)}Q${x+9} ${ey+11} ${x} ${ey+11}Q${x-10} ${ey+9} ${x-12} ${ey-4+(s>0?-3:0)}Z" fill="#fff" stroke="${ink}" stroke-width="2.5"/><circle cx="${x+s*2}" cy="${ey+3}" r="6.5" fill="url(#ir${u})"/><ellipse cx="${x+s*2}" cy="${ey+3}" rx="2" ry="5" fill="#120a14"/><circle cx="${x+s*2+2.5}" cy="${ey}" r="2" fill="#fff"/>`;
  else { const r=EYE==='big'?14:11; eyes+=`<ellipse cx="${x}" cy="${ey}" rx="${r-1}" ry="${r+2}" fill="#fff" stroke="${ink}" stroke-width="2.5"/><ellipse cx="${x+s}" cy="${ey+2}" rx="${r-4}" ry="${r-2}" fill="url(#ir${u})"/><ellipse cx="${x+s}" cy="${ey+3}" rx="${(r-4)*.5}" ry="${(r-2)*.55}" fill="#120a14"/><circle cx="${x+4}" cy="${ey-4}" r="${r*.3}" fill="#fff"/><circle cx="${x-3}" cy="${ey+7}" r="1.6" fill="#fff" opacity=".9"/><path d="M${x-r} ${ey-r+2}q${r} -6 ${2*r-2} 0" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; }
  if(evo) eyes+=`<path d="M${x-13} ${ey-17+(s>0?4:0)}L${x+13} ${ey-17+(s>0?0:4)}" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
 }
 head+=eyes+`<ellipse cx="64" cy="${ey+17}" rx="9" ry="5" fill="#ff5a7a" opacity=".45"/><ellipse cx="136" cy="${ey+17}" rx="9" ry="5" fill="#ff5a7a" opacity=".45"/>`;
 if(a.beak) head+=`<path d="M88 ${ey+12}L112 ${ey+12}L100 ${ey+28}Z" fill="#ffb627" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M92 ${ey+15}h16" stroke="#fff" stroke-width="2" opacity=".6"/>`;
 else if(a.nose) head+=`<circle cx="100" cy="${ey+15}" r="8" fill="#ff2b3a" stroke="#7a0010" stroke-width="2"/><circle cx="102.5" cy="${ey+12.5}" r="2.6" fill="#fff"/><path d="M92 ${ey+25}q8 7 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 else head+=`<path d="M89 ${ey+17}q5.5 7 11 0q5.5 7 11 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+(evo?`<path d="M93 ${ey+20}l2.5 6 2.5-5M107 ${ey+20}l-2.5 6-2.5-5" fill="#fff" stroke="${ink}" stroke-width="1.2"/>`:'');
 if(a.whisk) head+=`<path d="M58 ${ey+14}h-20M58 ${ey+20}l-18 5M142 ${ey+14}h20M142 ${ey+20}l18 5" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
 head+=`<svg x="90" y="${top+12}" width="20" height="20" viewBox="0 0 24 24" style="color:${evo?'#fff':shade(c2,-.05)}" opacity=".9"><use href="#el${B.el}"/></svg>`;
 if(evo) head+=`<path d="M58 ${ey+6}l12 3M58 ${ey+13}h12M142 ${ey+6}l-12 3M142 ${ey+13}h-12" stroke="${EL[B.el].d}" stroke-width="3.5" stroke-linecap="round"/>`;
 let extra='';
 if(a.extra==='flame') extra+=`<path d="M100 ${top-50}c9 15 24 20 18 40c-4 11-13 13-18 13s-14-2-18-13c-6-20 9-25 18-40z" fill="#ff8a1c" stroke="#7a1a00" stroke-width="3"><animate attributeName="d" values="M100 ${top-50}c9 15 24 20 18 40c-4 11-13 13-18 13s-14-2-18-13c-6-20 9-25 18-40z;M100 ${top-56}c11 15 22 22 18 42c-4 11-13 11-18 11s-14-2-18-13c-4-20 7-25 18-40z;M100 ${top-50}c9 15 24 20 18 40c-4 11-13 13-18 13s-14-2-18-13c-6-20 9-25 18-40z" dur="1s" repeatCount="indefinite"/></path><path d="M100 ${top-28}c4 8 10 10 7 20c-2 5-5 6-7 6s-5-1-7-6c-3-10 3-12 7-20z" fill="#fff1a0"/>`;
 if(a.lights) extra+=`<path d="M58 118Q86 142 142 118" stroke="#123d22" stroke-width="2.5" fill="none"/>`+[[64,122,'#ff3b3b'],[86,133,'#ffd23f'],[112,134,'#36a3ff'],[136,123,'#ff5ad1']].map(([x,y,cl],i)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${cl}" stroke="${ink}" stroke-width="1.5"><animate attributeName="opacity" values="1;.35;1" dur="${1+i*.3}s" repeatCount="indefinite"/></circle>`).join('');
 if(a.scarf) extra+=`<path d="M52 ${ey+30}Q100 ${ey+50} 148 ${ey+30}L148 ${ey+43}Q100 ${ey+62} 52 ${ey+43}Z" fill="#e3262e" stroke="#5a0a10" stroke-width="3"/><path d="M60 ${ey+38}h80" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" opacity=".7"/><path d="M128 ${ey+46}l6 30 13-4-4-28z" fill="#e3262e" stroke="#5a0a10" stroke-width="3"/>`;
 // element particles
 const pc = EL[B.el].c;
 if(!opts.still){
  if(B.el===0) fx=[30,170,60,150].map((x,i)=>`<circle cx="${x}" cy="150" r="${3+i%2*2}" fill="${i%2?'#ffd23f':'#ff7a2e'}"><animate attributeName="cy" values="160;${40-i*10}" dur="${2.2+i*.4}s" begin="${i*.5}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${2.2+i*.4}s" begin="${i*.5}s" repeatCount="indefinite"/></circle>`).join('');
  if(B.el===1) fx=[28,176,52,160].map((x,i)=>`<circle cx="${x}" cy="150" r="${4+i%2*3}" fill="#e8fbff" fill-opacity=".25" stroke="#e8fbff" stroke-width="1.8"><animate attributeName="cy" values="170;${30-i*8}" dur="${3+i*.5}s" begin="${i*.7}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${3+i*.5}s" begin="${i*.7}s" repeatCount="indefinite"/></circle>`).join('');
  if(B.el===2) fx=[30,170,10,190].map((x,i)=>`<path d="M0 0c6-8 14-6 14 0c-6 6-12 6-14 0z" fill="#7ee08a" stroke="#16532a" stroke-width="1.5"><animateTransform attributeName="transform" type="translate" values="${x} 0;${x+20} 190" dur="${4+i}s" begin="${i}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="${4+i}s" begin="${i}s" repeatCount="indefinite"/></path>`).join('');
  if(B.el===3) fx=[[28,60],[172,50],[20,140],[184,130]].map(([x,y],i)=>`<path d="M${x} ${y}l6-10 2 7 6-9" stroke="#ffe14a" stroke-width="3" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0;0" dur="${1.2+i*.3}s" repeatCount="indefinite"/></path>`).join('');
 }
 const aura = evo?`<circle cx="100" cy="118" r="98" fill="url(#a${u})"><animate attributeName="r" values="94;102;94" dur="2.4s" repeatCount="indefinite"/></circle>`:'';
 const sparkle = shiny?[[26,40],[176,56],[166,172],[36,162],[100,-10]].map(([x,y],i)=>`<path d="M${x} ${y-10}l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${i*.35}s" repeatCount="indefinite"/></path>`).join(''):'';
 const filt = shiny?`style="filter:hue-rotate(${[150,110,190,240][B.el]}deg) saturate(1.25)"`:'';
 const shadow = opts.noShadow?'':`<ellipse cx="100" cy="190" rx="66" ry="11" fill="#000" opacity=".3"/>`;
 return `<svg viewBox="-20 -60 240 260" class="pxl ${opts.cls||''}"><defs>
  <path id="bp${u}" d="${bodyPath}"/>
  <radialGradient id="g${u}" cx="36%" cy="28%" r="85%"><stop offset="0" stop-color="${lt}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.3)}"/></radialGradient>
  <linearGradient id="h${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c,.2)}"/><stop offset="1" stop-color="${shade(c,-.35)}"/></linearGradient>
  <radialGradient id="bl${u}" cx="50%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${shade(c2,-.18)}"/></radialGradient>
  <radialGradient id="ir${u}" cx="40%" cy="35%"><stop offset="0" stop-color="${shade(EL[B.el].c,.55)}"/><stop offset=".6" stop-color="${EL[B.el].c}"/><stop offset="1" stop-color="${shade(EL[B.el].c,-.55)}"/></radialGradient>
  <radialGradient id="a${u}"><stop offset=".55" stop-color="${pc}" stop-opacity="0"/><stop offset=".8" stop-color="${pc}" stop-opacity=".5"/><stop offset="1" stop-color="${pc}" stop-opacity="0"/></radialGradient>
  <mask id="ms${u}"><rect x="-40" y="-80" width="300" height="300" fill="#fff"/><use href="#bp${u}" fill="#000" transform="translate(-16 -18)"/></mask>
  <mask id="mh${u}"><rect x="-40" y="-80" width="300" height="300" fill="#fff"/><use href="#bp${u}" fill="#000" transform="translate(9 11)"/></mask>
  <filter id="tx${u}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${hcode(id)%50}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.3 -.55"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 </defs>${shadow}${aura}<g class="idle"><g transform="translate(100 180) scale(${sc}) translate(-100 -180)" ${filt}>${back}${body}${front}${head}${extra}</g>${fx}${sparkle}</g></svg>`;
}

/* ================= BEAST TRADING CARD (MTG / YGO style) ================= */
const STARS = {com:3, unc:5, rare:7, leg:9};
function beastCard(id, o={}){
 const B=BEAST[id], u='c'+(++_uid), e=B.el, s=o.s||1; const evo=!!o.evo;
 const holo = o.shiny || B.r==='rare' || B.r==='leg';
 const no = String(BEASTS.indexOf(B)+1).padStart(3,'0');
 const inner = `<div class="tcard el${e} r-${B.r} ${holo?'holo':''} ${o.shiny?'shiny':''}" data-beast="${id}" ${evo?'data-evo="1"':''}>
  <div class="tc-in">
   <div class="tc-head"><span class="tc-name">${esc(evo?B.evo:B.n)}</span><span class="tc-hp"><svg class="svgi"><use href="#i-heart"/></svg>${Math.round(B.hp*(evo?1.2:1))}</span></div>
   <div class="tc-stars">${'<i></i>'.repeat(STARS[B.r]+(evo?1:0))}<span class="tc-gem">${elIcon(e,'svgi','#fff')}</span></div>
   <div class="tc-art"><svg class="tc-scene pxl pxflat" data-ps="3" viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice">${sceneSVG(e,u)}</svg><div class="tc-beast">${beastSVG(id,evo,o.shiny,{noShadow:0})}</div></div>
   <div class="tc-type">Beast — ${EL[e].n}<span class="tc-rar" style="background:${RAR[B.r].c}">${RAR[B.r].n}</span></div>
   <div class="tc-text"><p><b>Ability:</b> ${esc(evo?B.de:B.d)}</p><p class="tc-flav">${evo?'Evolved form.':`Evolves into <b>${esc(B.evo)}</b> after 2 won clashes: ${esc(B.de)}`}</p></div>
   <div class="tc-foot"><span>KB-${no}</span><span>${o.shiny?'✦ SHINY ✦':'Card Beasts'}</span><span>${B.hp*(evo?1.2:1)|0} HP</span></div>
  </div><div class="tc-glare"></div></div>`;
 return s===1? inner : `<div class="tcwrap" style="width:${250*s}px;height:${350*s}px"><div style="transform:scale(${s});transform-origin:0 0;width:250px;height:350px">${inner}</div></div>`;
}

/* ================= SUMMONING CIRCLE ================= */
function runeCircle(e){
 const c=EL[e].c, u='r'+(++_uid);
 const runes = Array.from({length:16},(_,i)=>{ const a=i/16*Math.PI*2; const x=160+Math.cos(a)*128, y=160+Math.sin(a)*128; return `<path d="M${x-5} ${y-5}l10 10M${x+5} ${y-5}l-4 4" stroke="${c}" stroke-width="3" transform="rotate(${i*22.5} ${x} ${y})"/>`; }).join('');
 return `<svg viewBox="0 0 320 320"><defs><radialGradient id="${u}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".6" stop-color="${c}" stop-opacity=".12"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
 <circle cx="160" cy="160" r="158" fill="url(#${u})"/>
 <g class="spin" fill="none" stroke-linecap="round"><circle cx="160" cy="160" r="148" stroke="${c}" stroke-width="4" opacity=".9"/><circle cx="160" cy="160" r="138" stroke="#fff" stroke-width="1.5" opacity=".5" stroke-dasharray="4 10"/>${runes}<circle cx="160" cy="160" r="110" stroke="${c}" stroke-width="3" opacity=".8"/></g>
 <g class="spin2" fill="none"><path d="M160 54 252 213H68Z" stroke="${c}" stroke-width="3" opacity=".7"/><path d="M160 266 68 107h184Z" stroke="${c}" stroke-width="3" opacity=".7"/><circle cx="160" cy="160" r="52" stroke="#fff" stroke-width="2" opacity=".55"/></g></svg>`;
}

/* ================= PLAYING CARDS ================= */
const PIPS = {
 2:[[50,0],[50,100,1]],3:[[50,0],[50,50],[50,100,1]],4:[[0,0],[100,0],[0,100,1],[100,100,1]],
 5:[[0,0],[100,0],[50,50],[0,100,1],[100,100,1]],6:[[0,0],[100,0],[0,50],[100,50],[0,100,1],[100,100,1]],
 7:[[0,0],[100,0],[50,25],[0,50],[100,50],[0,100,1],[100,100,1]],8:[[0,0],[100,0],[50,25],[0,50],[100,50],[50,75,1],[0,100,1],[100,100,1]],
 9:[[0,0],[100,0],[0,33],[100,33],[50,50],[0,67,1],[100,67,1],[0,100,1],[100,100,1]],
 10:[[0,0],[100,0],[50,17],[0,33],[100,33],[0,67,1],[100,67,1],[50,83,1],[0,100,1],[100,100,1]],
};
// half figure (top half, mirrored for bottom) – viewBox 0 0 60 46
const COURT_HALF = {
 11:(c,d)=>`<path d="M8 46c2-14 10-20 22-20s20 6 22 20z" fill="${c}" stroke="#1b1420" stroke-width="1.6"/><path d="M14 46l6-14h20l6 14" fill="${d}" opacity=".6"/><path d="M22 28l8 18 8-18" fill="#fff4dc" stroke="#1b1420" stroke-width="1.2"/><circle cx="30" cy="18" r="8.5" fill="#ffe1c2" stroke="#1b1420" stroke-width="1.6"/><path d="M20 12q10-12 22-2l4-6-2 9q-12-6-24-1z" fill="${d}" stroke="#1b1420" stroke-width="1.4"/><path d="M44 4q6-2 8 4" stroke="#fff" stroke-width="2" fill="none"/><circle cx="27" cy="18" r="1.3" fill="#1b1420"/><circle cx="33" cy="18" r="1.3" fill="#1b1420"/><path d="M27 22q3 2 6 0" stroke="#1b1420" stroke-width="1.2" fill="none"/><path d="M50 46V14" stroke="#c9ced6" stroke-width="2.4"/><path d="M46 18h8" stroke="#d29a0e" stroke-width="3"/>`,
 12:(c,d)=>`<path d="M14 34c-4-22 4-30 16-30s20 8 16 30z" fill="#6b3a1e" stroke="#1b1420" stroke-width="1.4"/><path d="M6 46c2-14 10-20 24-20s22 6 24 20z" fill="${c}" stroke="#1b1420" stroke-width="1.6"/><path d="M18 46c0-8 4-14 12-14s12 6 12 14" fill="#fff4dc" opacity=".85"/><circle cx="30" cy="19" r="8.5" fill="#ffe1c2" stroke="#1b1420" stroke-width="1.6"/><path d="M21 10l3-6 3 4 3-6 3 6 3-4 3 6z" fill="#ffd23f" stroke="#1b1420" stroke-width="1.2"/><circle cx="30" cy="5" r="1.6" fill="${d}"/><circle cx="27" cy="19" r="1.3" fill="#1b1420"/><circle cx="33" cy="19" r="1.3" fill="#1b1420"/><path d="M27.5 23q2.5 1.6 5 0" stroke="#c22f17" stroke-width="1.4" fill="none"/><circle cx="10" cy="40" r="4" fill="${d}" stroke="#1b1420" stroke-width="1"/><path d="M10 36v-8" stroke="#2f6b33" stroke-width="1.6"/>`,
 13:(c,d)=>`<path d="M4 46c2-16 12-22 26-22s24 6 26 22z" fill="${c}" stroke="#1b1420" stroke-width="1.6"/><path d="M4 46c2-8 6-12 12-14M56 46c-2-8-6-12-12-14" stroke="#fff" stroke-width="4"/><path d="M4 46c2-8 6-12 12-14M56 46c-2-8-6-12-12-14" stroke="#1b1420" stroke-width="1" stroke-dasharray="1 3"/><circle cx="30" cy="20" r="9" fill="#ffe1c2" stroke="#1b1420" stroke-width="1.6"/><path d="M20 24q10 14 20 0q-1 10-10 10t-10-10z" fill="#ece4d6" stroke="#1b1420" stroke-width="1.2"/><path d="M19 12l2-10 5 6 4-8 4 8 5-6 2 10z" fill="#ffd23f" stroke="#1b1420" stroke-width="1.3"/><circle cx="30" cy="8" r="1.8" fill="${d}"/><circle cx="26.5" cy="18" r="1.3" fill="#1b1420"/><circle cx="33.5" cy="18" r="1.3" fill="#1b1420"/><path d="M10 46V20" stroke="#d29a0e" stroke-width="2.6"/><circle cx="10" cy="18" r="3.4" fill="#ffd23f" stroke="#1b1420" stroke-width="1"/>`,
};
function courtSVG(r, e){ const c=EL[e].c, d=EL[e].d; const h=COURT_HALF[r](c,d);
 return `<svg viewBox="0 0 60 96"><rect x="1" y="1" width="58" height="94" rx="4" fill="${shade(c,.82)}" stroke="${c}" stroke-width="1.5"/><g>${h}</g><g transform="rotate(180 30 48)">${h}</g><path d="M2 48h56" stroke="${d}" stroke-width="1.5"/><g transform="translate(24 42) scale(.5)" style="color:${c}"><use href="#el${e}"/></g></svg>`; }
function aceSVG(e){ const c=EL[e].c, d=EL[e].d; return `<svg viewBox="0 0 100 100"><g fill="none" stroke="${c}"><circle cx="50" cy="50" r="44" stroke-width="2" stroke-dasharray="2 4"/><circle cx="50" cy="50" r="38" stroke-width="1.5" opacity=".6"/>${Array.from({length:12},(_,i)=>`<path d="M50 4v8" stroke-width="3" transform="rotate(${i*30} 50 50)"/>`).join('')}<path d="M50 14 58 50 50 86 42 50Z" stroke-width="1.2" opacity=".5"/><path d="M14 50 50 42 86 50 50 58Z" stroke-width="1.2" opacity=".5"/></g><circle cx="50" cy="50" r="28" fill="${shade(c,.85)}" stroke="${d}" stroke-width="2"/><g transform="translate(30 30) scale(1.67)" style="color:${c}"><use href="#el${e}"/></g></svg>`; }
function cardFace(cd){
 const stone=cd.enh==='stein', e=cd.s, col=EL[e].c; let mid='';
 if(stone) mid=`<div class="stonefx"><span>STONE</span></div>`;
 else if(cd.r<=10) mid=`<div class="mid">${PIPS[cd.r].map(([x,y,f])=>`<svg class="pip${f?' f':''}" viewBox="0 0 24 24" style="left:${8+x*.84}%;top:${6+y*.88}%"><use href="#el${e}"/></svg>`).join('')}</div>`;
 else if(cd.r===14) mid=`<div class="ace">${aceSVG(e)}</div>`;
 else mid=`<div class="mid court">${courtSVG(cd.r,e)}</div>`;
 const corner = stone?'':`<div class="rk tl">${RANKS[cd.r]}<svg viewBox="0 0 24 24"><use href="#el${e}"/></svg></div><div class="rk br">${RANKS[cd.r]}<svg viewBox="0 0 24 24"><use href="#el${e}"/></svg></div>`;
 const tag = cd.enh?`<div class="etag" style="background:${ENH[cd.enh].col}">${ENH[cd.enh].n}</div>`:'';
 const seal = cd.seal?`<div class="seal" style="--sc:${SEALS[cd.seal].c}"></div>`:'';
 const url = (typeof PX!=='undefined')? PX.face(cd) : '';
 return `<div class="face pxface ${url?'ready':''}" data-ck="${(typeof PX!=='undefined')?PX.faceKey(cd):''}" style="--ec:${col};${url?`background-image:url(${url})`:''}"><div class="fb"><div class="inl"></div>${corner}${mid}${seal}</div>${tag}</div>`;
}
function cardInner(cd, back){ return cardFace(cd)+`<div class="bk cardback back-${back||'klassik'}"><div class="bk-emb"></div></div>`; }

/* ================= EMBLEMS (jokers & magic) ================= */
const EMB = {
 star:'<path d="M12 1.8l3 6.4 7 .8-5.2 4.8 1.4 6.9L12 17.2l-6.2 3.5 1.4-6.9L2 9l7-.8z"/>',
 crown:'<path d="M3 18 2 7l5 4 5-7 5 7 5-4-1 11z"/><rect x="3" y="19" width="18" height="2.5" rx="1"/>',
 coin:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5v11M9.5 8.8h4a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 0 0 3.6h4.4" stroke="#000" stroke-opacity=".35" stroke-width="1.8" fill="none"/>',
 shield:'<path d="M12 2 20 5v6c0 6-4 9.5-8 11-4-1.5-8-5-8-11V5z"/><path d="M12 6v12M7.5 11h9" stroke="#000" stroke-opacity=".3" stroke-width="1.8"/>',
 skull:'<path d="M12 2.5c5 0 8.5 3.4 8.5 8 0 3-1.4 4.8-3 5.8V20h-11v-3.7c-1.6-1-3-2.8-3-5.8 0-4.6 3.5-8 8.5-8z"/><circle cx="8.6" cy="11" r="2.2" fill="#1b1420"/><circle cx="15.4" cy="11" r="2.2" fill="#1b1420"/><path d="M10 20v-3M14 20v-3" stroke="#1b1420" stroke-width="1.4"/>',
 snow:'<g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9 4l3 3 3-3M9 20l3-3 3 3"/></g>',
 heart:'<path d="M12 21s-8.5-5.3-8.5-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 3.2C20.5 15.7 12 21 12 21z"/>',
 eye:'<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="4" fill="#1b1420"/><circle cx="13.4" cy="10.6" r="1.3" fill="#fff"/>',
 gem:'<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M2 9h20M9 3 7 9l5 13 5-13-2-6" stroke="#000" stroke-opacity=".25" stroke-width="1.2" fill="none"/>',
 book:'<path d="M3 4.5C6 3.5 9 3.8 12 6c3-2.2 6-2.5 9-1.5V19c-3-1-6-.7-9 1.5C9 18.3 6 18 3 19z"/><path d="M12 6v14.5" stroke="#000" stroke-opacity=".3" stroke-width="1.4"/>',
 cat:'<path d="M4 3l4 5h8l4-5v11a8 8 0 0 1-16 0z"/><circle cx="9" cy="13" r="1.6" fill="#1b1420"/><circle cx="15" cy="13" r="1.6" fill="#1b1420"/><path d="M10.5 16.5 12 18l1.5-1.5" stroke="#1b1420" stroke-width="1.3" fill="none"/>',
 paw:'<ellipse cx="12" cy="16" rx="5.5" ry="4.5"/><circle cx="5.5" cy="10" r="2.4"/><circle cx="9.5" cy="6" r="2.4"/><circle cx="14.5" cy="6" r="2.4"/><circle cx="18.5" cy="10" r="2.4"/>',
 arrow:'<path d="M2 10.5h13V5l7 7-7 7v-5.5H2z"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6.2" fill="#fff"/><circle cx="12" cy="12" r="2.8"/>',
 cards:'<rect x="3" y="5" width="10" height="15" rx="1.6" transform="rotate(-12 8 12)"/><rect x="10" y="4" width="10" height="15" rx="1.6" fill="#fff" stroke="currentColor" stroke-width="1.6" transform="rotate(10 15 11)"/>',
 trident:'<path d="M11 22V9H8.5L7 3l3 3V9h1V2h2v7h1V6l3-3-1.5 6H13v13z"/>',
 thorn:'<path d="M12 1 14 8l7-3-5 6 7 3-7 1 3 7-6-4-1 7-2-7-6 4 3-7-7-1 7-3-5-6 7 3z"/>',
 wand:'<path d="M3 21 15 9l2 2L5 23z"/><path d="M18 2l1.2 2.8L22 6l-2.8 1.2L18 10l-1.2-2.8L14 6l2.8-1.2z"/>',
 recycle:'<path d="M12 3 16 9h-3v4h-2V9H8zM20 20h-7v-3l-5 4 5 4v-3h7zM4 20l4-7 2 1.2-3 5z"/>',
 quad:'<circle cx="7" cy="7" r="4.5" fill="#ff5a3c"/><circle cx="17" cy="7" r="4.5" fill="#36a3ff"/><circle cx="7" cy="17" r="4.5" fill="#36c96a"/><circle cx="17" cy="17" r="4.5" fill="#ffc62e"/>',
 echo:'<circle cx="7" cy="12" r="4"/><path d="M13 6a8 8 0 0 1 0 12M17 3a12 12 0 0 1 0 18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
 fang:'<path d="M2 5h20c0 4-2 6-4 6l-2 9-3-9h-2l-3 9-2-9c-2 0-4-2-4-6z"/>',
 brick:'<rect x="2" y="4" width="20" height="16" rx="1.5"/><path d="M2 9.3h20M2 14.6h20M9 4v5.3M15 9.3v5.3M9 14.6V20" stroke="#000" stroke-opacity=".3" stroke-width="1.3"/>',
 up:'<path d="M12 2 21 12h-5v10H8V12H3z"/>',
 two:'<text x="12" y="19" text-anchor="middle" font-size="19" font-weight="900" font-family="Cinzel,serif">2</text>',
 three:'<text x="12" y="19" text-anchor="middle" font-size="19" font-weight="900" font-family="Cinzel,serif">3</text>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.8" fill="#1b1420"/><circle cx="16" cy="16" r="1.8" fill="#1b1420"/><circle cx="12" cy="12" r="1.8" fill="#1b1420"/>',
 mini:'<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3"/>',
 cannon:'<path d="M3 15 16 6l3 4-11 9z"/><circle cx="7" cy="18" r="4"/><circle cx="21" cy="5" r="1.6"/>',
 tri:'<path d="M12 2 22 20H2z"/><path d="M12 8v6" stroke="#1b1420" stroke-width="2.2"/><circle cx="12" cy="17" r="1.3" fill="#1b1420"/>',
};
const JOKER_EMB = {joker:'star',glut:'el0',flut:'el1',ranke:'el2',funke:'el3',doppel:'two',dreizack:'trident',wanderer:'arrow',regenbogen:'gem',mini:'mini',hofnarr:'crown',assjaeger:'target',gerade:'two',ungerade:'three',sparfuchs:'recycle',blutrausch:'heart',rache:'skull',schneeball:'snow',echo:'echo',vampir:'fang',panzer:'shield',dorn:'thorn',banker:'coin',katze:'cat',typmeister:'tri',krone:'crown',sammler:'cards',magier:'wand',riese:'up',glaskanone:'cannon',elementar:'quad',bestienband:'paw',zauberbuch:'book',stein:'brick'};
const embSVG = (k, col='#fff') => k.startsWith('el')? `<svg viewBox="0 0 24 24" style="color:${col}"><use href="#${k}"/></svg>` : `<svg viewBox="0 0 24 24" fill="${col}" style="color:${col}">${EMB[k]||EMB.star}</svg>`;

/* ================= JOKERS ================= */
function jokerArt(j){
 const h=hcode(j.id), col=j.col, dk=shade(col,-.45), ink='#1b1420', u='j'+(++_uid);
 const bgT = h%3, hat=(h>>>2)%4, face=(h>>>4)%4, skin=['#ffe4c8','#f6cfa8','#d9a27a','#ffeedd'][(h>>>6)%4];
 const c2 = shade(col,.55), c3 = shade(col,-.15);
 let bg='';
 if(bgT===0) bg=Array.from({length:12},(_,i)=>`<path d="M40 46 ${40+Math.cos(i*.5236)*80} ${46+Math.sin(i*.5236)*80} ${40+Math.cos(i*.5236+.26)*80} ${46+Math.sin(i*.5236+.26)*80}Z" fill="${i%2?c2:shade(col,.75)}"/>`).join('');
 if(bgT===1) bg=`<rect width="80" height="84" fill="${shade(col,.75)}"/>`+Array.from({length:10},(_,i)=>`<path d="M${i*14-30} 84 ${i*14+10} 0h7L${i*14-23} 84z" fill="${c2}"/>`).join('');
 if(bgT===2) bg=`<rect width="80" height="84" fill="${shade(col,.75)}"/>`+Array.from({length:30},(_,i)=>`<circle cx="${(i%6)*15+(Math.floor(i/6)%2)*7}" cy="${Math.floor(i/6)*18+4}" r="4" fill="${c2}"/>`).join('');
 let hatS='';
 if(hat===0) hatS=`<path d="M16 38C10 18 2 16 0 12c10 0 22 6 26 15 2-13 10-21 14-25 4 4 12 12 14 25 4-9 16-15 26-15-2 4-10 6-16 26z" fill="${col}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 27c4 4 8 8 14 10M54 27c-4 4-8 8-14 10" stroke="${dk}" stroke-width="2" fill="none"/>${[[1,12],[40,2.5],[79,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="#ffd23f" stroke="${ink}" stroke-width="1.6"/><circle cx="${x-1.4}" cy="${y-1.4}" r="1.4" fill="#fff"/>`).join('')}`;
 if(hat===1) hatS=`<path d="M14 38C10 20 4 10 2 4c12 4 22 12 28 22 4-8 14-18 30-22-4 8-10 18-12 34z" fill="${col}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 26c4 4 6 8 8 12" stroke="${dk}" stroke-width="2"/><circle cx="2" cy="4" r="4.6" fill="#ffd23f" stroke="${ink}" stroke-width="1.6"/><circle cx="60" cy="4" r="4.6" fill="#ffd23f" stroke="${ink}" stroke-width="1.6"/>`;
 if(hat===2) hatS=`<path d="M16 38 14 14l10 8 8-14 8 14 8-14 8 14 10-8-2 24z" fill="#ffd23f" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="40" cy="28" r="4" fill="${col}" stroke="${ink}" stroke-width="1.5"/><circle cx="28" cy="31" r="2.6" fill="${c3}"/><circle cx="52" cy="31" r="2.6" fill="${c3}"/>`;
 if(hat===3) hatS=`<path d="M12 40C12 18 24 8 40 8s28 10 28 32c-6-6-14-8-28-8s-22 2-28 8z" fill="${col}" stroke="${ink}" stroke-width="2.4"/><path d="M40 8c6-6 14-6 18 0" stroke="${ink}" stroke-width="2.4" fill="${col}"/><circle cx="60" cy="9" r="4.6" fill="#ffd23f" stroke="${ink}" stroke-width="1.6"/>`;
 let eyes='', mouth='';
 if(face===0){ eyes=`<path d="M28 47l6 2M52 47l-6 2" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="52" rx="3" ry="3.4" fill="${ink}"/><ellipse cx="49" cy="52" rx="3" ry="3.4" fill="${ink}"/>`; mouth=`<path d="M27 60q13 14 26 0z" fill="#b3122a" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/><path d="M31 61h18" stroke="#fff" stroke-width="2.6"/>`; }
 if(face===1){ eyes=`<path d="M27 52q4-5 8 0M45 52q4-5 8 0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; mouth=`<path d="M30 60q10 8 20 0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 58l4-2" stroke="${ink}" stroke-width="2"/>`; }
 if(face===2){ eyes=`<ellipse cx="31" cy="51" rx="4" ry="4.6" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="32" cy="52" r="2.2" fill="${ink}"/><path d="M45 52q4-4 8 0" stroke="${ink}" stroke-width="2.6" fill="none"/>`; mouth=`<path d="M30 61q12 6 22-2" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }
 if(face===3){ eyes=`<path d="M26 49l9 3-9 3M54 49l-9 3 9 3" fill="${ink}"/>`; mouth=`<path d="M28 60q12 10 24 0q-12 4-24 0z" fill="${ink}"/><path d="M33 61l2 3 2-3M43 61l2 3 2-3" fill="#fff"/>`; }
 const emb = JOKER_EMB[j.id]||'star';
 return `<svg class="pxl" data-ps="2.4" viewBox="0 0 80 84" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="f${u}" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin,-.2)}"/></radialGradient></defs>${bg}
 <path d="M6 84c4-12 16-16 34-16s30 4 34 16z" fill="${col}" stroke="${ink}" stroke-width="2.4"/>
 <path d="M14 72l6 8 6-8 7 8 7-8 7 8 7-8 6 8 6-8" fill="#fff" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
 <ellipse cx="40" cy="53" rx="21" ry="20" fill="url(#f${u})" stroke="${ink}" stroke-width="2.4"/>
 <path d="M22 44c-2 6-2 12 0 16" stroke="${shade(skin,-.25)}" stroke-width="2" fill="none" opacity=".6"/>
 ${eyes}${mouth}<circle cx="24" cy="59" r="4" fill="#ff5a7a" opacity=".45"/><circle cx="56" cy="59" r="4" fill="#ff5a7a" opacity=".45"/>
 <path d="M37 40l3-3 3 3-3 3z" fill="${col}" stroke="${ink}" stroke-width="1"/>
 ${hatS}
 <g transform="translate(55 60)"><circle cx="10" cy="10" r="11" fill="${dk}" stroke="#fff" stroke-width="2"/><g transform="translate(2 2) scale(.67)">${embSVG(emb, emb==='quad'?'#fff':'#fff').replace('<svg','<svg width="24" height="24"')}</g></g>
 </svg>`;
}
function jokerHTML(jo, opts={}){
 const j=JOKER[jo.id]; if(!j) return '';
 const cnt = (jo.id==='schneeball'&&opts.wins!=null?`<div class="cnt">+${opts.wins*2}</div>`:'') + (opts.life!=null?`<div class="life ${opts.life<=1?'low':''}">${opts.life}</div>`:'');
 return `<div class="jk ${jo.ed?'ed-'+jo.ed:''} ${opts.cls||''}" data-joker="${jo.id}" data-ed="${jo.ed||''}" ${opts.life!=null?`data-life="${opts.life}"`:''} style="--rc:${RAR[j.r].c};--jc:${j.col}"><div class="jf"><div class="jart">${jokerArt(j)}</div><div class="jname">${esc(j.n)}</div>${cnt}<div class="jrar"></div></div></div>`;
}

/* ================= MAGIC (spell & trap art) ================= */
function magicArt(id){
 const u='m'+(++_uid), m=MAG[id], sp=m.k==='z';
 const glow = sp?'#3dffc0':'#ff6ad5';
 const bg = `<defs><radialGradient id="bg${u}" cx="50%" cy="45%"><stop offset="0" stop-color="${sp?'#bfffe8':'#ffd0f0'}"/><stop offset=".45" stop-color="${sp?'#1fa07a':'#a02a78'}"/><stop offset="1" stop-color="${sp?'#06342a':'#300a24'}"/></radialGradient><radialGradient id="gw${u}"><stop offset="0" stop-color="${glow}" stop-opacity=".9"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient><linearGradient id="mt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#a86a00"/></linearGradient><linearGradient id="gl${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eafcff"/><stop offset="1" stop-color="#7ac8ff"/></linearGradient></defs><rect width="80" height="64" fill="url(#bg${u})"/>${Array.from({length:10},(_,i)=>`<path d="M40 32 ${40+Math.cos(i*.628)*70} ${32+Math.sin(i*.628)*70} ${40+Math.cos(i*.628+.18)*70} ${32+Math.sin(i*.628+.18)*70}Z" fill="#fff" opacity=".07"/>`).join('')}<circle cx="40" cy="32" r="26" fill="url(#gw${u})" opacity=".5"/>`;
 const ink='#170a1a';
 const art = {
  verzaubern:`<path d="M14 56 46 24l5 5-32 32z" fill="#5a2a1a" stroke="${ink}" stroke-width="2"/><path d="M46 24l5 5" stroke="url(#mt${u})" stroke-width="5"/><path d="M54 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="url(#mt${u})" stroke="${ink}" stroke-width="1.5"/>${[[30,14],[64,34],[22,30],[58,48]].map(([x,y],i)=>`<path d="M${x} ${y-4}l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.4s" begin="${i*.3}s" repeatCount="indefinite"/></path>`).join('')}`,
  wandel:`<circle cx="40" cy="32" r="20" fill="#36a3ff" stroke="${ink}" stroke-width="2"/><path d="M40 12a20 20 0 0 1 0 40a10 10 0 0 1 0-20a10 10 0 0 0 0-20z" fill="#ff5a3c"/><circle cx="40" cy="22" r="3.5" fill="#36a3ff"/><circle cx="40" cy="42" r="3.5" fill="#ff5a3c"/><circle cx="40" cy="32" r="20" fill="none" stroke="${ink}" stroke-width="2"/><path d="M14 20a28 28 0 0 1 10-12M66 44a28 28 0 0 1-10 12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  regen:`${[[-18,24,30],[0,40,26],[16,56,34]].map(([r,x,y])=>`<g transform="rotate(${r} ${x} ${y})"><rect x="${x-10}" y="${y-14}" width="20" height="28" rx="3" fill="#f6f1e7" stroke="${ink}" stroke-width="1.8"/><rect x="${x-7}" y="${y-11}" width="14" height="22" rx="2" fill="none" stroke="#ff5a3c" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3.5" fill="#ff5a3c"/></g>`).join('')}<path d="M10 10v8M70 6v8M40 2v6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
  mischen:`<path d="M20 28a20 20 0 0 1 36-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 8l0 12-12-2z" fill="#fff"/><path d="M60 36a20 20 0 0 1-36 10" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 56V44l12 2z" fill="#ffd23f"/>`,
  trank:`<path d="M34 8h12v12c10 4 14 12 14 20a20 20 0 0 1-40 0c0-8 4-16 14-20z" fill="url(#gl${u})" stroke="${ink}" stroke-width="2"/><path d="M22 40a18 18 0 0 0 36 0c-6 3-12-3-18 0s-12 3-18 0z" fill="#ff3b5c"/><rect x="32" y="4" width="16" height="6" rx="2" fill="#8a5a2b" stroke="${ink}" stroke-width="1.6"/><path d="M28 34q2-6 8-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M36 46l4-4 4 4-4 4zM33 44h-3M50 44h-3" fill="#fff" stroke="#fff" stroke-width="1.5"/>`,
  blitzschlag:`<ellipse cx="40" cy="16" rx="24" ry="9" fill="#5a5f8a" stroke="${ink}" stroke-width="2"/><ellipse cx="28" cy="12" rx="12" ry="8" fill="#6f75a6"/><ellipse cx="50" cy="11" rx="13" ry="8" fill="#7d83b6"/><path d="M42 20 32 40h8l-6 20 18-26h-9l7-14z" fill="url(#mt${u})" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`,
  frost:`<g stroke="#eafcff" stroke-width="3.4" stroke-linecap="round">${[0,60,120].map(r=>`<g transform="rotate(${r} 40 32)"><path d="M40 8v48M34 13l6 6 6-6M34 51l6-6 6 6"/></g>`).join('')}</g><circle cx="40" cy="32" r="6" fill="#bfefff" stroke="#3a7fb8" stroke-width="2"/>`,
  sternenstaub:`<path d="M40 8l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="url(#mt${u})" stroke="${ink}" stroke-width="2"/><path d="M8 52q20-20 64-14" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="1 4" stroke-linecap="round"/>${[[14,48],[26,42],[60,40],[68,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('')}`,
  spiegel:`<ellipse cx="40" cy="26" rx="17" ry="21" fill="url(#mt${u})" stroke="${ink}" stroke-width="2"/><ellipse cx="40" cy="26" rx="12.5" ry="16" fill="url(#gl${u})"/><path d="M33 18l8-6M32 26l14-10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M36 46h8l-1 14h-6z" fill="#8a5a2b" stroke="${ink}" stroke-width="1.6"/>`,
  schild:`<path d="M40 6 62 14v16c0 16-11 25-22 29-11-4-22-13-22-29V14z" fill="#3c6dd8" stroke="${ink}" stroke-width="2.2"/><path d="M40 11 57 17v13c0 12-8 19-17 22z" fill="#5e8ef0"/><circle cx="40" cy="30" r="9" fill="none" stroke="url(#mt${u})" stroke-width="3"/><path d="M40 21v18M31 30h18" stroke="url(#mt${u})" stroke-width="2"/>`,
  dieb:`<path d="M28 18h24l-4 6c10 6 14 14 14 22 0 8-8 12-22 12s-22-4-22-12c0-8 4-16 14-22z" fill="#a67a44" stroke="${ink}" stroke-width="2"/><path d="M30 18c2-6 6-8 10-8s8 2 10 8" fill="none" stroke="${ink}" stroke-width="2"/><path d="M30 24h20" stroke="#5a3a1a" stroke-width="3"/><text x="40" y="49" text-anchor="middle" font-size="16" font-weight="900" fill="url(#mt${u})" stroke="${ink}" stroke-width=".8">$</text><circle cx="16" cy="54" r="5" fill="url(#mt${u})" stroke="${ink}" stroke-width="1.4"/><circle cx="64" cy="52" r="4" fill="url(#mt${u})" stroke="${ink}" stroke-width="1.4"/>`,
  fluch:`${[[18,40,-30],[32,30,30],[46,22,-30],[60,14,30]].map(([x,y,r])=>`<rect x="${x-9}" y="${y-5}" width="18" height="10" rx="5" fill="none" stroke="#c9ced6" stroke-width="4" transform="rotate(${r} ${x} ${y})"/><rect x="${x-9}" y="${y-5}" width="18" height="10" rx="5" fill="none" stroke="#6b7078" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/>`).join('')}<circle cx="40" cy="32" r="22" fill="none" stroke="#c060ff" stroke-width="2" stroke-dasharray="3 5" opacity=".9"/>`,
  siegel_j:`<circle cx="40" cy="32" r="22" fill="none" stroke="url(#mt${u})" stroke-width="4"/><circle cx="40" cy="32" r="15" fill="#3a0a20" stroke="${ink}" stroke-width="2"/><path d="M31 23l18 18M49 23 31 41" stroke="#ff6ad5" stroke-width="5" stroke-linecap="round"/>${[0,1,2,3,4,5].map(i=>`<path d="M40 6v6" stroke="#fff" stroke-width="2" transform="rotate(${i*60} 40 32)"/>`).join('')}`,
  siegel_b:`<circle cx="40" cy="32" r="24" fill="none" stroke="#c060ff" stroke-width="2" stroke-dasharray="4 4"/><path d="M40 10 59 43H21Z" fill="none" stroke="url(#mt${u})" stroke-width="3"/><path d="M40 54 21 21h38Z" fill="none" stroke="url(#mt${u})" stroke-width="3"/><circle cx="40" cy="32" r="7" fill="#ff6ad5" stroke="${ink}" stroke-width="2"/>`,
  kartensiegel:`<rect x="26" y="12" width="28" height="40" rx="4" fill="#f6f1e7" stroke="${ink}" stroke-width="2"/><path d="M20 24 60 42M20 42 60 24" stroke="#c9ced6" stroke-width="5"/><circle cx="40" cy="33" r="8" fill="#b3122a" stroke="${ink}" stroke-width="2"/><path d="M36 33h8" stroke="#fff" stroke-width="2"/>`,
  siegelfalle:`<path d="M14 48q26-30 52 0" fill="none" stroke="#c9ced6" stroke-width="5"/>${[18,28,40,52,62].map(x=>`<path d="M${x} 44l3-10 3 10z" fill="#e8eef4" stroke="${ink}" stroke-width="1"/>`).join('')}<circle cx="40" cy="22" r="10" fill="#3a0a20" stroke="url(#mt${u})" stroke-width="3"/><path d="M35 17l10 10M45 17l-10 10" stroke="#ff6ad5" stroke-width="3"/>`,
  raubsiegel:`<path d="M30 14h20v10l6 4v24H24V28l6-4z" fill="url(#mt${u})" stroke="${ink}" stroke-width="2"/><circle cx="40" cy="38" r="6" fill="#1b1420"/><path d="M40 40v8" stroke="#1b1420" stroke-width="3"/><path d="M10 12l12 8M70 12l-12 8" stroke="#ff6ad5" stroke-width="3"/>`,
  konter:`<path d="M10 22h40v-8l18 14-18 14v-8H10z" fill="#ff6ad5" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M70 42H30v-8L12 48l18 14v-8h40z" fill="#fff" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`,
  bind:`${[[16,44,-30],[30,34,30],[44,26,-30],[58,18,30]].map(([x,y,r])=>`<rect x="${x-9}" y="${y-5}" width="18" height="10" rx="5" fill="none" stroke="#ffd23f" stroke-width="4" transform="rotate(${r} ${x} ${y})"/>`).join('')}<rect x="28" y="20" width="24" height="26" rx="4" fill="#5a3a8a" stroke="${ink}" stroke-width="2"/><path d="M33 33h14M40 26v14" stroke="#ffd23f" stroke-width="2.5"/>`,
  banish:`<ellipse cx="40" cy="34" rx="24" ry="20" fill="#120a2e" stroke="#b27cff" stroke-width="3"/><ellipse cx="40" cy="34" rx="15" ry="12" fill="none" stroke="#e7c6ff" stroke-width="2" stroke-dasharray="3 4"><animateTransform attributeName="transform" type="rotate" values="0 40 34;360 40 34" dur="3s" repeatCount="indefinite"/></ellipse><path d="M30 24l20 20M50 24 30 44" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  steal:`<path d="M22 50V28q0-4 4-4t4 4v8V18q0-4 4-4t4 4v16V16q0-4 4-4t4 4v18V22q0-4 4-4t4 4v18q0 14-14 16h-6q-10 0-16-10l-6-10q-2-4 2-6t6 2z" fill="#3a2a1a" stroke="#ffd23f" stroke-width="2"/><circle cx="62" cy="14" r="7" fill="url(#mt${u})" stroke="${ink}" stroke-width="1.5"/>`,
  vuln:`<path d="M40 6 62 14v16c0 16-11 25-22 29-11-4-22-13-22-29V14z" fill="#5a6a7a" stroke="${ink}" stroke-width="2"/><path d="M42 8 36 24l8 6-6 14 4 12" stroke="#ff3b3b" stroke-width="3" fill="none"/>`,
  ignite:`<path d="M40 6c8 14 22 18 16 36-4 10-12 12-16 12s-12-2-16-12c-6-18 8-22 16-36z" fill="#ff7a1c" stroke="${ink}" stroke-width="2"/><path d="M40 26c4 8 10 10 7 20-2 5-5 6-7 6s-5-1-7-6c-3-10 3-12 7-20z" fill="#fff1a0"/>`,
  warcry:`<path d="M26 52V22q0-4 4-4h20q4 0 4 4v30z" fill="#c2381f" stroke="${ink}" stroke-width="2"/><path d="M26 22 40 32 54 22" stroke="#ffd23f" stroke-width="3" fill="none"/><path d="M40 6v12" stroke="#5a3a1a" stroke-width="4"/><path d="M14 30l-6-4M14 40H6M66 30l6-4M66 40h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  weaktrap:`<circle cx="40" cy="32" r="22" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 32s8-12 22-12 22 12 22 12-8 12-22 12-22-12-22-12z" fill="#fff"/><circle cx="40" cy="32" r="7" fill="#a02a78"/><path d="M20 12 60 52" stroke="#ff3b3b" stroke-width="4"/>`,
  relock:`<rect x="24" y="28" width="32" height="26" rx="4" fill="url(#mt${u})" stroke="${ink}" stroke-width="2"/><path d="M30 28v-8a10 10 0 0 1 20 0v8" stroke="#c9ced6" stroke-width="5" fill="none"/><circle cx="40" cy="40" r="4" fill="${ink}"/><path d="M40 42v6" stroke="${ink}" stroke-width="3"/>`,
 }[id] || '';
 if(!art && m.k==='p'){ const c=['#c9a0ff','#b0b8c4','#7fd4ff','#ffd27a','#e8c27a','#ffa24a','#36a3ff','#ff6a4a','#3a7fff'][HAND_IDX[m.hk]];
  return `<svg class="pxl" data-ps="2.4" viewBox="0 0 80 64" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="pl${u}" cx="35%" cy="30%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.6)}"/></radialGradient></defs><rect width="80" height="64" fill="#0b0d2a"/>${Array.from({length:18},(_,i)=>`<circle cx="${(i*37)%80}" cy="${(i*23)%64}" r="${i%4?.6:1.2}" fill="#fff"/>`).join('')}<circle cx="40" cy="32" r="19" fill="url(#pl${u})"/>${['saturn','uranus','neptune'].includes(id)?`<ellipse cx="40" cy="32" rx="32" ry="7" fill="none" stroke="${shade(c,.4)}" stroke-width="2.5" transform="rotate(-18 40 32)"/>`:''}<circle cx="40" cy="32" r="19" fill="none" stroke="#fff" stroke-opacity=".25"/></svg>`; }
 if(!art && m.k==='x'){ const c=SEALS[m.seal].c; return `<svg class="pxl" data-ps="2.4" viewBox="0 0 80 64" preserveAspectRatio="xMidYMid slice"><rect width="80" height="64" fill="#1a0a14"/><circle cx="40" cy="32" r="26" fill="${c}" opacity=".18"/><path d="M40 10c6 0 8 4 13 5s9 6 9 12-4 8-4 13-6 10-12 10-8-3-13-3-10-4-11-10 3-9 3-14 6-13 15-13z" fill="${c}" stroke="#1b1420" stroke-width="2"/><circle cx="40" cy="32" r="12" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M40 24l2.5 5.5 6 .6-4.5 4 1.3 6L40 37l-5.3 3.1 1.3-6-4.5-4 6-.6z" fill="#fff" opacity=".8"/></svg>`; }
 if(!art && m.k==='t'){ return `<svg class="pxl" data-ps="2.4" viewBox="0 0 80 64" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="tg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a5a"/><stop offset="1" stop-color="#120624"/></linearGradient></defs><rect width="80" height="64" fill="url(#tg${u})"/><rect x="6" y="4" width="68" height="56" rx="3" fill="none" stroke="#ffd23f" stroke-width="1.5"/><rect x="9" y="7" width="62" height="50" rx="2" fill="none" stroke="#ffd23f" stroke-width=".6"/><circle cx="40" cy="30" r="15" fill="none" stroke="#ffd23f" stroke-width="1.2" opacity=".7"/>${Array.from({length:8},(_,i)=>`<path d="M40 30 ${40+Math.cos(i*.785)*22} ${30+Math.sin(i*.785)*22}" stroke="#ffd23f" stroke-width=".6" opacity=".5"/>`).join('')}<text x="40" y="37" text-anchor="middle" font-family="Cinzel,serif" font-weight="900" font-size="${m.i.length>3?13:17}" fill="#ffe9a8" stroke="#3a1a00" stroke-width=".6">${m.i}</text></svg>`; }
 return `<svg class="pxl" data-ps="2.4" viewBox="0 0 80 64" preserveAspectRatio="xMidYMid slice">${bg}${art}</svg>`;
}
function magicHTML(id, opts={}){
 const m=MAG[id]; if(!m) return '';
 return `<div class="mg ${m.k} ${opts.cls||''}" data-magic="${id}" ${opts.idx!=null?`data-idx="${opts.idx}"`:''}><div class="mg-name">${esc(m.n)}</div><div class="mg-art">${magicArt(id)}</div><div class="mg-type">${MAGIC_KIND[m.k].toUpperCase()}</div><div class="cost">${m.cost}</div></div>`;
}
function backHTML(id, w=96, h=134){ return `<div class="cardback back-${id}" style="width:${w}px;height:${h}px"><div class="bk-emb"></div></div>`; }
function rarBadge(r){ return `<span class="rar" style="background:${RAR[r].c};color:#111">${RAR[r].n}</span>`; }
function elBadge(e){ return `<span class="el-badge" style="background:${EL[e].d}">${elIcon(e,'svgi','#fff')}${EL[e].n}</span>`; }

/* ================= HEROES (2D characters, facing right) ================= */
function heroSVG(id, o={}){
 const H=HERO[id]; if(!H) return ''; const a=H.art, u='h'+(++_uid), ink='#1b1420';
 const S=`stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
 const sk=a.skin, bd=a.body, tr=a.trim, cp=a.cape, hr=a.hair, wc=a.wc;
 let cape=`<path d="M72 128C60 170 46 215 36 252c26 8 56 6 84-4-6-40-10-80-8-120z" fill="${cp}" ${S}/><path d="M60 180c-6 24-12 46-16 64" stroke="${shade(cp,-.3)}" stroke-width="3" fill="none"/>`;
 let legs=`<path d="M82 200v54h-6q-8 0-8 8h30v-62z" fill="${shade(bd,-.35)}" ${S}/><path d="M106 200v54h14q8 0 8 8h-30v-62z" fill="${shade(bd,-.25)}" ${S}/>`;
 let back=`<path d="M80 140q-14 24-12 50" stroke="${ink}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M80 140q-14 24-12 50" stroke="${shade(bd,-.2)}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="68" cy="192" r="7" fill="${sk}" ${S} stroke-width="2.5"/>`;
 let body=`<path d="M70 132q30-12 60 0l-4 74H74z" fill="url(#bd${u})" ${S}/><path d="M100 130v76" stroke="${tr}" stroke-width="10"/><path d="M100 130v76" stroke="${ink}" stroke-width="1.5" opacity=".4"/><rect x="72" y="186" width="56" height="9" rx="2" fill="${shade(tr,-.25)}" ${S} stroke-width="2.5"/><rect x="94" y="184" width="12" height="13" rx="2" fill="#ffd23f" ${S} stroke-width="2"/>`;
 if(a.hat==='helm') body+=`<path d="M72 134q-10 4-12 16l16 6zM128 134q10 4 12 16l-16 6z" fill="#c8d0d8" ${S} stroke-width="2.5"/>`;
 const w=a.weapon; let weapon='';
 if(w==='sword') weapon=`<path d="M146 176 190 86" stroke="${ink}" stroke-width="11" stroke-linecap="round"/><path d="M146 176 190 86" stroke="#e8eef4" stroke-width="6" stroke-linecap="round"/><path d="M150 168 188 92" stroke="${wc}" stroke-width="2.5" opacity=".9"><animate attributeName="opacity" values=".4;1;.4" dur="1.2s" repeatCount="indefinite"/></path><path d="M134 168l26 14" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><path d="M134 168l26 14" stroke="${ink}" stroke-width="1.5" opacity=".5"/>`;
 if(w==='staff'||w==='stormstaff') weapon=`<path d="M150 96v168" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><path d="M150 96v168" stroke="#7a4a24" stroke-width="5" stroke-linecap="round"/>`+(w==='staff'?`<circle cx="150" cy="86" r="16" fill="url(#orb${u})" ${S} stroke-width="3"/><circle cx="145" cy="81" r="4" fill="#fff"/>`:`<path d="M154 50 138 84h12l-6 26 20-36h-12l8-24z" fill="${wc}" ${S} stroke-width="2.5"><animate attributeName="opacity" values="1;.5;1" dur=".8s" repeatCount="indefinite"/></path>`);
 if(w==='bow') weapon=`<path d="M150 100q34 76 0 152" stroke="${ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M150 100q34 76 0 152" stroke="#8a5a2b" stroke-width="5" fill="none"/><path d="M150 100v152" stroke="#e8e2d0" stroke-width="1.5"/><path d="M118 176h54" stroke="#6b4a24" stroke-width="3"/><path d="M172 176l-8-5v10z" fill="#c9ced6" ${S} stroke-width="1.5"/>`;
 if(w==='cards') weapon=[[-24,'#fff'],[-8,'#ffe9a8'],[8,'#fff']].map(([r,c],i)=>`<g transform="rotate(${r} 148 176)"><rect x="138" y="134" width="22" height="32" rx="3" fill="${c}" ${S} stroke-width="2"/><path d="M149 144l3 6h-6z" fill="${i===1?'#c22f17':'#1b1420'}"/></g>`).join('');
 if(w==='wrench') weapon=`<path d="M146 178 178 110" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M146 178 178 110" stroke="${wc}" stroke-width="7" stroke-linecap="round"/><path d="M170 104a14 14 0 1 0 22 10l-8-2-4-8z" fill="${wc}" ${S} stroke-width="3"/>`;
 if(w==='whip') weapon=`<path d="M146 176q30-30 20-60t30-40" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M146 176q30-30 20-60t30-40" stroke="${wc}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="138" y="168" width="16" height="10" rx="3" fill="#3a2a1a" ${S} stroke-width="2"/>`;
 if(w==='hammer') weapon=`<path d="M150 98v168" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M150 98v168" stroke="#5a3a1a" stroke-width="7"/><rect x="118" y="66" width="64" height="40" rx="6" fill="${wc}" ${S}/><path d="M124 76h52M124 96h52" stroke="#5cc96b" stroke-width="3" opacity=".7"/>`;
 const front=`<path d="M122 140q20 14 24 36" stroke="${ink}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M122 140q20 14 24 36" stroke="${bd}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
 const hand=`<circle cx="147" cy="178" r="8" fill="${sk}" ${S} stroke-width="2.5"/>`;
 // head
 let hairBack='', hat='', hairFront='';
 if(a.hat==='helm'){ hat=`<path d="M58 96C58 54 142 54 142 96l-4 6c-4-30-72-30-76 0z" fill="url(#mt${u})" ${S}/><path d="M66 62q34-26 68 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/><path d="M100 52c-20-26-50-20-60-6 16-2 30 2 40 10" fill="${tr}" ${S} stroke-width="3"><animate attributeName="d" values="M100 52c-20-26-50-20-60-6 16-2 30 2 40 10;M100 52c-22-24-52-14-62-2 16-4 32 0 42 8;M100 52c-20-26-50-20-60-6 16-2 30 2 40 10" dur="2s" repeatCount="indefinite"/></path>`; }
 if(a.hat==='witch'){ hairBack=`<path d="M60 90c-10 40-6 70 10 90 8-30 4-60 0-90z" fill="${hr}" ${S}/>`; hat=`<ellipse cx="100" cy="64" rx="64" ry="13" fill="${shade(bd,-.25)}" ${S}/><path d="M66 62C74 28 92 6 126 -10c-8 20-12 40-6 72z" fill="url(#bd${u})" ${S}/><path d="M68 56q26 8 56 2" stroke="${tr}" stroke-width="6" fill="none"/><circle cx="112" cy="30" r="3" fill="#ffd23f"/><circle cx="96" cy="40" r="2" fill="#fff"/>`; hairFront=`<path d="M64 70q20 4 40-4q8 10 26 8q-6 14-18 16q-16-10-30-4q-10 4-18 12z" fill="${hr}" ${S} stroke-width="3"/>`; }
 if(a.hat==='hood'){ hairBack=`<path d="M52 100C48 50 150 40 150 96c0 24-8 40-18 48H66c-10-10-14-26-14-44z" fill="${cp}" ${S}/>`; hairFront=`<path d="M64 76q36-30 74 4q-8-26-38-28q-26 0-36 24z" fill="${hr}" ${S} stroke-width="3"/>`; hat=`<path d="M56 98C56 54 148 46 148 98l-8 4c-2-40-74-44-80-2z" fill="${shade(cp,.1)}" ${S} stroke-width="3"/>`; }
 if(a.hat==='tophat'){ hairFront=`<path d="M62 84q4-22 18-26q-6 16-4 30zM132 74q8 6 10 16" fill="${hr}" ${S} stroke-width="3"/>`; hat=`<ellipse cx="100" cy="58" rx="48" ry="9" fill="#1b1420" ${S}/><rect x="72" y="8" width="56" height="50" rx="4" fill="#2a1240" ${S}/><rect x="72" y="42" width="56" height="9" fill="${tr}" ${S} stroke-width="2"/><path d="M80 14v26" stroke="#fff" stroke-width="3" opacity=".25"/>`; }
 if(a.hat==='goggles'){ hairFront=`<path d="M58 80l6-26 10 12 8-22 10 16 10-20 8 18 12-14 4 26z" fill="${hr}" ${S} stroke-width="3"/>`; hat=`<path d="M58 78q42 -14 84 0" stroke="#3a2a1a" stroke-width="8" fill="none"/><circle cx="90" cy="72" r="11" fill="#7fd4ff" ${S} stroke-width="4"/><circle cx="116" cy="72" r="11" fill="#7fd4ff" ${S} stroke-width="4"/><circle cx="87" cy="69" r="3" fill="#fff"/><circle cx="113" cy="69" r="3" fill="#fff"/>`; }
 if(a.hat==='wild'){ hairBack=`<path d="M50 100l-8-30 16 10-4-34 20 20 4-30 16 24 14-28 8 30 20-18-2 30 18-6-12 30z" fill="${hr}" ${S}/>`; hat=`<path d="M60 74q40-12 82 0" stroke="#8a5a2b" stroke-width="7" fill="none"/><path d="M70 70l-4-12 8 6zM132 70l6-12-2 12z" fill="#f2e3c2" ${S} stroke-width="2"/><path d="M140 70q16-22 10-40q-10 16-14 36z" fill="#e3262e" ${S} stroke-width="2"/>`; }
 if(a.hat==='stonehelm'){ hat=`<path d="M54 100V62q0-14 14-14h64q14 0 14 14v38l-10 2V70H64v32z" fill="url(#mt${u})" ${S}/><path d="M60 56q20-6 30 2t30-2" stroke="#5cc96b" stroke-width="6" fill="none"/><path d="M96 48v-18l8 8 8-12" stroke="#5cc96b" stroke-width="4" fill="none"/>`; }
 if(a.hat==='crown'){ hairBack=`<path d="M56 90c-10 50 -4 90 14 110 8-40 6-80 0-110zM144 90c6 40 2 70-8 90-4-30-2-60 4-90z" fill="${hr}" ${S}/>`; hat=`<path d="M62 64 58 26l16 16 12-26 14 22 14-22 12 26 16-16-4 38z" fill="#ffd23f" ${S}/><circle cx="100" cy="46" r="5" fill="#ff3b5c" ${S} stroke-width="2"/><circle cx="76" cy="52" r="3.5" fill="#36a3ff"/><circle cx="124" cy="52" r="3.5" fill="#36c96a"/>`; hairFront=`<path d="M62 70q38-14 78 0q-6 10-12 12q-26-10-56 0z" fill="${hr}" ${S} stroke-width="3"/>`; }
 const head=`${hairBack}<circle cx="100" cy="94" r="40" fill="url(#sk${u})" ${S}/>${hairFront}
  <g class="eyes"><ellipse cx="106" cy="98" rx="7" ry="9.5" fill="#fff" ${S} stroke-width="2"/><ellipse cx="128" cy="98" rx="6" ry="9" fill="#fff" ${S} stroke-width="2"/><ellipse cx="108" cy="99" rx="4.5" ry="6.5" fill="${a.eye}"/><ellipse cx="129.5" cy="99" rx="4" ry="6" fill="${a.eye}"/><circle cx="110" cy="96" r="2" fill="#fff"/><circle cx="131" cy="96" r="1.8" fill="#fff"/>${a.big?`<ellipse cx="108" cy="99" rx="4.5" ry="6.5" fill="${a.eye}" opacity=".8"><animate attributeName="opacity" values=".4;1;.4" dur="1.5s" repeatCount="indefinite"/></ellipse>`:''}<path d="M98 86l14-3M122 84l12 2" stroke="${ink}" stroke-width="3" stroke-linecap="round"/></g>
  <path d="M116 116q6 4 12 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="94" cy="110" rx="7" ry="4" fill="#ff6b8a" opacity=".4"/><ellipse cx="136" cy="110" rx="4" ry="3" fill="#ff6b8a" opacity=".4"/>${hat}`;
 const defs=`<defs><linearGradient id="bd${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(bd,.35)}"/><stop offset=".6" stop-color="${bd}"/><stop offset="1" stop-color="${shade(bd,-.35)}"/></linearGradient><radialGradient id="sk${u}" cx="60%" cy="35%" r="75%"><stop offset="0" stop-color="${shade(sk,.4)}"/><stop offset=".7" stop-color="${sk}"/><stop offset="1" stop-color="${shade(sk,-.25)}"/></radialGradient><linearGradient id="mt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="${a.hat==='stonehelm'?'#9aa4a8':'#c8d0d8'}"/><stop offset="1" stop-color="${a.hat==='stonehelm'?'#4a5458':'#6b747c'}"/></linearGradient><radialGradient id="orb${u}" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${wc}"/><stop offset="1" stop-color="${shade(wc,-.5)}"/></radialGradient></defs>`;
 const aura = a.big?`<ellipse cx="100" cy="180" rx="96" ry="110" fill="${EL[H.el].c}" opacity=".12"><animate attributeName="opacity" values=".06;.2;.06" dur="2.4s" repeatCount="indefinite"/></ellipse>`:'';
 const fig = `${aura}<ellipse cx="100" cy="266" rx="64" ry="10" fill="#000" opacity=".35"/><g class="breath">${cape}${back}${legs}${body}${front}${weapon}${hand}${head}</g>`;
 return `<svg viewBox="-10 -20 220 300" class="pxl ${o.cls||''}">${defs}${o.flip?`<g transform="translate(200 0) scale(-1 1)">${fig}</g>`:fig}</svg>`;
}
function heroCard(id, o={}){
 const H=HERO[id], u='hc'+(++_uid), e=H.el, s=o.s||1;
 const inner = `<div class="tcard hero el${e} r-${H.r} ${H.r==='leg'||H.r==='rare'?'holo':''}" data-hero="${id}">
  <div class="tc-in">
   <div class="tc-head"><span class="tc-name">${esc(H.n)}</span><span class="tc-hp"><svg class="svgi"><use href="#i-heart"/></svg>${H.hp}</span></div>
   <div class="tc-stars"><span class="tc-sub">${esc(H.t)}</span><span class="tc-gem">${elIcon(e,'svgi','#fff')}</span></div>
   <div class="tc-art"><svg class="tc-scene pxl pxflat" data-ps="3" viewBox="0 0 240 170" preserveAspectRatio="xMidYMid slice">${sceneSVG(e,u)}</svg><div class="tc-hero">${heroSVG(id)}</div></div>
   <div class="tc-type">Hero — ${EL[e].n}<span class="tc-rar" style="background:${RAR[H.r].c}">${RAR[H.r].n}</span></div>
   <div class="tc-text"><p>${H.d}</p></div>
   <div class="tc-foot"><span>HERO</span><span>Card Beasts</span><span>${H.hp} HP</span></div>
  </div><div class="tc-glare"></div></div>`;
 return s===1? inner : `<div class="tcwrap" style="width:${250*s}px;height:${350*s}px"><div style="transform:scale(${s});transform-origin:0 0;width:250px;height:350px">${inner}</div></div>`;
}
