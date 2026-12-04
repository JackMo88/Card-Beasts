/* ===================== KARTENBESTIEN – EFFEKTE, SOUND, HINTERGRUND ===================== */
'use strict';
const SPEED = {v:1};
const sleep = ms => new Promise(r=>setTimeout(r, ms/SPEED.v));
const ease = {out:t=>1-Math.pow(1-t,3), back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}, inout:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
function tween(ms, fn, e=ease.out){ return new Promise(res=>{ const t0=performance.now(); const d=ms/SPEED.v; const f=now=>{ const t=Math.min(1,(now-t0)/d); fn(e(t),t); if(t<1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); }
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- Shader-Hintergrund ---------- */
const BG = (()=>{
 const cv = $('#bg'); let gl, prog, uT, uR, uC=[], cur=[[.05,.32,.27],[.13,.55,.42],[.02,.14,.13]], tgt=cur.map(a=>a.slice()), t0=performance.now(), fast=0;
 try{ gl = cv.getContext('webgl',{antialias:false}); }catch(e){}
 if(!gl){ cv.style.background='radial-gradient(#1d5b4c,#0a1f1c)'; return {set(){}, pulse(){}}; }
 const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
 const fs=`precision mediump float;uniform float t;uniform vec2 r;uniform vec3 c1,c2,c3;
 void main(){vec2 g=floor(gl_FragCoord.xy/3.)*3.;vec2 uv=(g-.5*r)/min(r.x,r.y);float d=length(uv);float a=atan(uv.y,uv.x)+t*.05+d*1.4-.5*sin(d*2.5-t*.15);
 vec2 p=vec2(cos(a),sin(a))*d*3.2;for(int i=0;i<5;i++){p+=vec2(sin(p.y*1.25+t*.13),cos(p.x*1.05-t*.11))*.6;}
 float v=.5+.5*sin(p.x+p.y);float w=.5+.5*sin(length(p)*1.4-t*.25);
 vec3 col=mix(c3,c1,smoothstep(.05,.95,v));col=mix(col,c2,smoothstep(.55,1.,w)*.75);col*=1.-.35*d;gl_FragColor=vec4(col,1.);}`;
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;};
 prog=gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(prog); gl.useProgram(prog);
 const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 uT=gl.getUniformLocation(prog,'t'); uR=gl.getUniformLocation(prog,'r'); ['c1','c2','c3'].forEach(n=>uC.push(gl.getUniformLocation(prog,n)));
 let tt=0, last=performance.now();
 const resize=()=>{ cv.width=Math.round(innerWidth*.5); cv.height=Math.round(innerHeight*.5); gl.viewport(0,0,cv.width,cv.height); };
 addEventListener('resize',resize); resize();
 const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const loop=now=>{ const dt=Math.min(.05,(now-last)/1000); last=now; tt+=dt*(1+fast*6); fast*=.96;
  for(let i=0;i<3;i++) for(let k=0;k<3;k++) cur[i][k]+= (tgt[i][k]-cur[i][k])*.03;
  gl.uniform1f(uT, reduce?10:tt+20); gl.uniform2f(uR,cv.width,cv.height); uC.forEach((u,i)=>gl.uniform3fv(u,cur[i]));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4); requestAnimationFrame(loop); };
 requestAnimationFrame(loop);
 return { set(c){ tgt=c.map(a=>a.slice()); }, pulse(){ fast=1; } };
})();

/* ---------- Partikel (auf der Bühne) ---------- */
const FX = (()=>{
 const cv = document.createElement('canvas'); cv.width=1600; cv.height=900; cv.style.cssText='position:absolute;inset:0;width:1600px;height:900px;pointer-events:none;z-index:85';
 $('#stage').appendChild(cv); const ctx=cv.getContext('2d'); let ps=[], running=false;
 const loop=()=>{ ctx.clearRect(0,0,1600,900);
  ps = ps.filter(p=>p.life>0);
  for(const p of ps){ p.life-=1/60/p.max*SPEED.v; p.vy+=p.g; p.vx*=p.drag; p.vy*=p.drag; p.x+=p.vx*SPEED.v; p.y+=p.vy*SPEED.v; p.rot+=p.vr;
   const a=Math.max(0,p.life); ctx.globalAlpha=Math.min(1,a*1.6); ctx.fillStyle=p.c;
   ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); const s=p.s*(p.shrink?a:1);
   if(p.shape==='sq') ctx.fillRect(-s/2,-s/2,s,s*(p.flat||1));
   else if(p.shape==='star'){ ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?s*.4:s; ctx.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r);} ctx.fill(); }
   else if(p.shape==='ring'){ ctx.strokeStyle=p.c; ctx.lineWidth=4*a; ctx.beginPath(); ctx.arc(0,0,p.s*(1.6-a)*2,0,7); ctx.stroke(); }
   else { ctx.beginPath(); ctx.arc(0,0,s/2,0,7); ctx.fill(); }
   ctx.restore(); }
  ctx.globalAlpha=1;
  if(ps.length) requestAnimationFrame(loop); else running=false; };
 const kick=()=>{ if(!running){ running=true; requestAnimationFrame(loop);} };
 const add=o=>{ ps.push(Object.assign({x:0,y:0,vx:0,vy:0,g:.15,drag:.98,s:8,c:'#fff',life:1,max:1,rot:0,vr:0,shape:'sq',shrink:true},o)); };
 return {
  burst(x,y,c,n=24,o={}){ for(let i=0;i<n;i++){ const a=Math.random()*7, sp=(o.sp||6)*(.4+Math.random()); add({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||2),c:Array.isArray(c)?pick(c):c,s:(o.s||8)*(.5+Math.random()),max:(o.max||.9)*(.6+Math.random()*.6),shape:o.shape||(Math.random()<.5?'sq':'star'),vr:(Math.random()-.5)*.4,g:o.g??.18}); } kick(); },
  ring(x,y,c,s=40){ add({x,y,c,s,shape:'ring',g:0,max:.5,shrink:false}); kick(); },
  confetti(n=140){ const cs=['#ff5a3c','#36a3ff','#36c96a','#ffc62e','#ff5ad1','#fff']; for(let i=0;i<n;i++) add({x:Math.random()*1600,y:-20-Math.random()*300,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,g:.05,drag:.995,c:pick(cs),s:10,flat:.5,max:3+Math.random()*2,vr:(Math.random()-.5)*.3,shrink:false}); kick(); },
  trail(x1,y1,x2,y2,c,ms=420){ return new Promise(res=>{ const t0=performance.now(); const step=now=>{ const t=Math.min(1,(now-t0)/(ms/SPEED.v)); const e=ease.inout(t); const x=x1+(x2-x1)*e, y=y1+(y2-y1)*e - Math.sin(t*Math.PI)*120; for(let i=0;i<3;i++) add({x:x+(Math.random()-.5)*14,y:y+(Math.random()-.5)*14,c,s:14*Math.random()+6,g:0,max:.35,shape:'dot'}); kick(); if(t<1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); },
 };
})();

/* ---------- Sound (selbst synthetisiert) ---------- */
const SFX = (()=>{
 let ac=null, master=null, musGain=null, on=true, musicOn=true, musicTimer=null;
 const init=()=>{ if(ac) return; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=.45; master.connect(ac.destination); musGain=ac.createGain(); musGain.gain.value=.12; musGain.connect(master); if(musicOn) startMusic(); }catch(e){} };
 addEventListener('pointerdown', init, {once:false});
 const tone=(f,d=.12,type='triangle',v=.3,when=0,slide=0,dest)=>{ if(!ac||!on) return; const t=ac.currentTime+when; const o=ac.createOscillator(), g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g); g.connect(dest||master); o.start(t); o.stop(t+d+.02); };
 const noise=(d=.1,v=.25,freq=2400,when=0,q=1)=>{ if(!ac||!on) return; const t=ac.currentTime+when; const len=Math.floor(ac.sampleRate*d); const b=ac.createBuffer(1,len,ac.sampleRate); const ch=b.getChannelData(0); for(let i=0;i<len;i++) ch[i]=(Math.random()*2-1)*(1-i/len); const s=ac.createBufferSource(); s.buffer=b; const f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q; const g=ac.createGain(); g.gain.value=v; s.connect(f); f.connect(g); g.connect(master); s.start(t); };
 const scale=[0,2,4,7,9,12,14,16,19,21,24,26,28,31];
 // calm scene-based music: each scene has its own chords, tempo and groove (kept quiet)
 const MOODS = {
  menu:  {bpm:78, ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]], drums:0, arp:[0,3,6,10,12], wave:'triangle'},
  map:   {bpm:92, ch:[[50,54,57],[55,59,62],[52,55,59],[57,61,64]], drums:1, arp:[0,2,4,8,10,12,14], wave:'triangle'},
  battle:{bpm:104,ch:[[57,60,64],[55,58,62],[53,57,60],[52,56,59]], drums:2, arp:[0,2,3,6,8,10,11,14], wave:'square'},
  shop:  {bpm:96, ch:[[48,52,55,59],[57,60,64,67],[50,53,57,60],[55,59,62,65]], drums:1, arp:[0,3,7,10,12], wave:'sine'},
  boss:  {bpm:112,ch:[[52,55,59],[53,56,60],[50,53,57],[52,56,59]], drums:3, arp:[0,1,2,4,6,8,9,10,12,14], wave:'sawtooth'},
  advent:{bpm:84, ch:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]], drums:0, arp:[0,2,4,6,8,10,12,14], wave:'sine'},
 };
 let mood='menu', nextMood='menu';
 const mf=n=>440*Math.pow(2,(n-69)/12);
 let beat=0;
 function startMusic(){ if(!ac||musicTimer) return; let next=ac.currentTime+.1;
  musicTimer=setInterval(()=>{ if(!musicOn||!on) return; while(next<ac.currentTime+.3){
    if(beat%16===0 && nextMood!==mood) mood=nextMood;
    const M_=MOODS[mood], step=60/M_.bpm/2, ch=M_.ch[Math.floor(beat/16)%M_.ch.length], k=beat%16, w=next-ac.currentTime;
    if(k%8===0) tone(mf(ch[0]-12),step*7,'sine',.5,w,0,musGain);
    if(M_.drums>=2 && k%4===2) tone(mf(ch[0]-24),step*1.2,'sine',.35,w,0,musGain);
    if(M_.arp.includes(k)) tone(mf(ch[k%ch.length]+12),step*1.5,M_.wave,M_.wave==='square'||M_.wave==='sawtooth'?.07:.2,w,0,musGain);
    if(k%4===2) tone(mf(ch[ch.length-1]+24),step*.8,'sine',.07,w,0,musGain);
    if(M_.drums>=1 && k%4===0) noise(.05,.05,7000,w,1.5);
    if(M_.drums>=2 && (k===0||k===8)) tone(90,.18,'sine',.35,w,.4,musGain);
    if(M_.drums>=2 && (k===4||k===12)) noise(.12,.08,1800,w,.7);
    if(M_.drums>=3 && k%2===1) noise(.03,.04,9000,w,2);
    beat++; next+=step; } }, 60); }
 function stopMusic(){ clearInterval(musicTimer); musicTimer=null; }
 return {
  init,
  get on(){return on;}, set on(v){on=v;},
  mood(m){ if(MOODS[m]) nextMood=m; },
  get music(){return musicOn;}, set music(v){musicOn=v; if(v){ init(); startMusic(); } else stopMusic(); },
  card(){ noise(.07,.35,3200,0,.8); },
  deal(i=0){ noise(.06,.25,2600+i*80,i*.0,.9); },
  sel(){ tone(660,.07,'square',.08); },
  chip(i){ tone(220*Math.pow(2,scale[Math.min(i,13)]/12),.13,'square',.1); tone(440*Math.pow(2,scale[Math.min(i,13)]/12),.08,'triangle',.12); },
  mult(i){ tone(523*Math.pow(2,(i%8)/12),.25,'sine',.22); tone(784*Math.pow(2,(i%8)/12),.2,'sine',.1,.03); },
  xmult(){ [0,4,7,12].forEach((n,i)=>tone(392*Math.pow(2,n/12),.25,'sawtooth',.08,i*.04)); },
  coin(){ tone(1318,.08,'square',.08); tone(1760,.18,'square',.08,.07); },
  hit(big){ tone(big?90:130,.35,'sine',.6,0,.35); noise(.25,big?.5:.3,600,0,.6); },
  whoosh(){ noise(.3,.25,900,0,.4); },
  trap(){ tone(220,.3,'sawtooth',.15,0,2); tone(330,.3,'sawtooth',.1,.08,2); },
  heal(){ [0,4,7,12,16].forEach((n,i)=>tone(523*Math.pow(2,n/12),.2,'sine',.12,i*.05)); },
  evolve(){ [0,4,7,12,7,12,16,19,24].forEach((n,i)=>tone(392*Math.pow(2,n/12),.22,'triangle',.18,i*.09)); },
  win(){ [0,4,7,12,16,19,24].forEach((n,i)=>tone(523*Math.pow(2,n/12),.35,'square',.08,i*.1)); },
  lose(){ [12,7,4,0,-5].forEach((n,i)=>tone(392*Math.pow(2,n/12),.4,'triangle',.15,i*.16)); },
  buy(){ tone(880,.08,'square',.08); tone(1175,.15,'square',.08,.06); },
  bad(){ tone(160,.2,'square',.12,0,.6); },
  door(){ [0,7,12,16,19].forEach((n,i)=>tone(659*Math.pow(2,n/12),.5,'sine',.12,i*.07)); noise(.4,.12,5000,0,.5); },
  pack(){ noise(.5,.4,1600,0,.3); [0,5,9,12].forEach((n,i)=>tone(392*Math.pow(2,n/12),.25,'triangle',.12,.3+i*.06)); },
  rare(){ [0,4,7,11,14,19,23].forEach((n,i)=>tone(523*Math.pow(2,n/12),.5,'sine',.13,i*.06)); },
 };
})();

/* ---------- Schnee (Adventskalender) ---------- */
const SNOW = (()=>{
 const cv=$('#snow'); const ctx=cv.getContext('2d'); cv.width=1600; cv.height=900; let fl=[], on=false;
 for(let i=0;i<160;i++) fl.push({x:Math.random()*1600,y:Math.random()*900,r:1+Math.random()*3.5,v:.4+Math.random()*1.2,w:Math.random()*6});
 const loop=()=>{ if(!on) return; ctx.clearRect(0,0,1600,900); ctx.fillStyle='#fff';
  for(const f of fl){ f.y+=f.v; f.w+=.02; f.x+=Math.sin(f.w)*.6; if(f.y>910){f.y=-10;f.x=Math.random()*1600;} ctx.globalAlpha=.4+f.r/6; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,7); ctx.fill(); }
  requestAnimationFrame(loop); };
 return { start(){ if(!on){on=true; loop();} }, stop(){ on=false; } };
})();

/* ---------- Bühne skalieren ---------- */
function fitStage(){ const s=Math.min(innerWidth/1600, innerHeight/900); $('#stage').style.transform=`translate(-50%,-50%) scale(${s})`; FIT.s=s; }
const FIT={s:1};
addEventListener('resize',fitStage); fitStage();
function stagePoint(ev){ const r=$('#stage').getBoundingClientRect(); return {x:(ev.clientX-r.left)/FIT.s, y:(ev.clientY-r.top)/FIT.s}; }
function elCenter(el){ const r=el.getBoundingClientRect(), s=$('#stage').getBoundingClientRect(); return {x:(r.left+r.width/2-s.left)/FIT.s, y:(r.top+r.height/2-s.top)/FIT.s}; }

/* ---------- schwebende Zahlen ---------- */
function floatText(x,y,txt,cls){ const d=document.createElement('div'); d.className='float '+cls; d.textContent=txt; d.style.left=x+'px'; d.style.top=y+'px'; $('#stage').appendChild(d); setTimeout(()=>d.remove(),1100/SPEED.v); }
function bump(el){ if(!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function shakeStage(){ const s=$('.screen.active'); if(!s) return; s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2200); }
