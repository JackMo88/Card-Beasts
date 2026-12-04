/* ===================== CARD BEASTS – PIXEL-ART RENDERER =====================
   Every illustration is drawn as vector art first, then baked into real pixel art:
   rendered small, colours reduced to a tight palette, alpha hardened and given a
   dark sticker outline – and shown with crisp, unsmoothed pixels. */
'use strict';
const PX = (()=>{
 const SYM = {}; $$('symbol').forEach(s=>SYM[s.id]=s.innerHTML);
 const cache = new Map(); const pending = new Map();
 const INK = [27,20,32];
 function prep(svg){
  // inline <use> symbols, normalise generated ids, drop animations
  let s = svg.replace(/<use href="#([\w-]+)"\s*\/>/g,(m,id)=>SYM[id]||'').replace(/<animate[^>]*\/>|<animateTransform[^>]*\/>/g,'').replace(/<animate[\s\S]*?<\/animate>/g,'');
  const ids=[...s.matchAll(/id="([^"]+)"/g)].map(m=>m[1]); ids.forEach((id,i)=>{ s=s.split(`"${id}"`).join(`"q${i}"`).split(`#${id})`).join(`#q${i})`).split(`"#${id}"`).join(`"#q${i}"`); });
  if(!/xmlns=/.test(s)) s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
  return s;
 }
 function bake(svg, w, h, o={}){
  const s=prep(svg); const key=w+'x'+h+(o.flat?'f':'')+s;
  if(cache.has(key)) return Promise.resolve(cache.get(key));
  if(pending.has(key)) return pending.get(key);
  const pr=new Promise(res=>{
   const img=new Image(); const big=s.replace('<svg',`<svg width="${w*4}" height="${h*4}"`);
   img.onload=()=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high'; x.drawImage(img,0,0,w,h);
    const d=x.getImageData(0,0,w,h), p=d.data, step=o.flat?16:22;
    for(let i=0;i<p.length;i+=4){ if(p[i+3]<110){ p[i+3]=0; continue; } p[i+3]=255; for(let k=0;k<3;k++){ const v=p[i+k]; p[i+k]=Math.min(255,Math.round(v/step)*step); } }
    if(!o.flat){ const a=new Uint8Array(w*h); for(let i=0;i<w*h;i++) a[i]=p[i*4+3]?1:0;
     for(let y=0;y<h;y++) for(let x2=0;x2<w;x2++){ const i=y*w+x2; if(a[i]) continue; if((x2>0&&a[i-1])||(x2<w-1&&a[i+1])||(y>0&&a[i-w])||(y<h-1&&a[i+w])){ p[i*4]=INK[0]; p[i*4+1]=INK[1]; p[i*4+2]=INK[2]; p[i*4+3]=255; } } }
    x.putImageData(d,0,0); const url=c.toDataURL(); cache.set(key,url); pending.delete(key); res(url); };
   img.onerror=()=>{ pending.delete(key); res(null); };
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(big);
  });
  pending.set(key,pr); return pr;
 }
 // turn every <svg class="pxl"> on screen into pixel art
 let queued=false;
 function scan(){ queued=false;
  $$('svg.pxl:not([data-px])').forEach(svg=>{
   const r=svg.getBoundingClientRect(); if(r.width<4||r.height<4) return; svg.dataset.px='1';
   const ps=+(svg.dataset.ps||3)*FIT.s; const vb=(svg.getAttribute('viewBox')||'0 0 100 100').split(/\s+/).map(Number);
   const w=Math.max(10,Math.round(r.width/ps)); const h=Math.max(10,Math.round(w*vb[3]/vb[2]));
   const flat=svg.classList.contains('pxflat');
   bake(svg.outerHTML.replace(/ data-px="1"/,''), w, h, {flat}).then(url=>{ if(!url||!svg.isConnected) return; const im=document.createElement('img'); im.src=url; im.className='pximg '+[...svg.classList].filter(c=>c!=='pxl').join(' '); im.draggable=false; svg.replaceWith(im); });
  });
 }
 new MutationObserver(()=>{ if(!queued){ queued=true; requestAnimationFrame(()=>setTimeout(scan,30)); } }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 setInterval(scan,700);

 /* ----- playing-card faces painted straight onto a pixel canvas (59×83, shown at 2×) ----- */
 const W=59, H=83, faces=new Map(), busy=new Map();
 const ENHC = {null:['#f4ecd8','#e2d6ba'], bonus:['#cfe6ff','#9cc8f5'], mult:['#ffd6d0','#f4a69c'], glas:['#e4fbff','#a8e4f5'], gold:['#ffe28a','#e0a92a'], stein:['#9aa4a8','#6d777b']};
 function sym(ctx, e, x, y, s, col){ ctx.save(); ctx.translate(x,y); ctx.scale(s/24,s/24); const g=document.getElementById('el'+e); g.querySelectorAll('path').forEach((p,i)=>{ const f=p.getAttribute('fill'); if(f==='none'||p.getAttribute('stroke')) return; ctx.globalAlpha=+(p.getAttribute('opacity')||1); ctx.fillStyle=col; ctx.fill(new Path2D(p.getAttribute('d'))); }); ctx.restore(); ctx.globalAlpha=1; }
 function rr(x,c,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.lineTo(X+w-r,Y); x.lineTo(X+w,Y+r); x.lineTo(X+w,Y+h-r); x.lineTo(X+w-r,Y+h); x.lineTo(X+r,Y+h); x.lineTo(X,Y+h-r); x.lineTo(X,Y+r); x.closePath(); x.fillStyle=c; x.fill(); }
 const keyOf = cd => `${cd.r}-${cd.s}-${cd.enh||''}-${cd.seal||''}`;
 async function makeFace(cd){
  const k=keyOf(cd); if(faces.has(k)) return faces.get(k); if(busy.has(k)) return busy.get(k);
  const pr=(async()=>{
   try{ await document.fonts.load('16px "Pixelify Sans"'); }catch(e){}
   const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
   const [b1,b2]=ENHC[cd.enh||null]||ENHC.null; const col=EL[cd.s].c, dk=EL[cd.s].d;
   rr(x,'#1b1420',0,0,W,H,3); rr(x,b2,1,1,W-2,H-2,2); rr(x,b1,1,1,W-2,H-4,2);
   if(cd.enh==='glas'||cd.enh==='gold'){ x.fillStyle='#ffffff99'; for(let i=0;i<3;i++) x.fillRect(8+i*3,4+i*10,30,2); }
   if(cd.enh==='stein'){ x.fillStyle='#5d686d'; for(let i=0;i<40;i++) x.fillRect((i*37)%55+2,(i*23)%78+2,2,1); x.fillStyle='#eef3f5'; x.font='16px "Pixelify Sans"'; x.textAlign='center'; x.fillText('STONE',W/2,H/2+5); }
   else {
    x.fillStyle=dk; x.font='16px "Pixelify Sans"'; x.textAlign='left'; x.textBaseline='top'; const rk=RANKS[cd.r];
    x.fillText(rk,3,1); sym(x,cd.s,3,16,8,col);
    x.save(); x.translate(W,H); x.rotate(Math.PI); x.fillText(rk,3,1); sym(x,cd.s,3,16,8,col); x.restore();
    if(cd.r<=10){ for(const [px,py,f] of PIPS[cd.r]){ const cx=16+px*.27, cy=10+py*.6; if(f){ x.save(); x.translate(cx+5,cy+5); x.rotate(Math.PI); sym(x,cd.s,-5,-5,10,col); x.restore(); } else sym(x,cd.s,cx,cy,10,col); } }
    else if(cd.r===14){ x.fillStyle=col+'33'; x.beginPath(); x.arc(W/2,H/2,15,0,7); x.fill(); x.strokeStyle=dk; x.setLineDash([2,2]); x.beginPath(); x.arc(W/2,H/2,17,0,7); x.stroke(); x.setLineDash([]); sym(x,cd.s,W/2-11,H/2-11,22,col); }
    else { const url=await bake(courtSVG(cd.r,cd.s), 34, 54, {flat:true}); if(url){ const im=new Image(); im.src=url; await im.decode().catch(()=>{}); x.drawImage(im,12,14,34,54); } }
   }
   if(cd.seal){ x.fillStyle='#1b1420'; x.fillRect(W-13,30,10,10); x.fillStyle=SEALS[cd.seal].c; x.fillRect(W-12,31,8,8); x.fillStyle='#ffffff99'; x.fillRect(W-11,32,3,2); }
   const url=c.toDataURL(); faces.set(k,url); busy.delete(k);
   $$(`[data-ck="${k}"]`).forEach(el=>{ el.style.backgroundImage=`url(${url})`; el.classList.add('ready'); });
   return url;
  })();
  busy.set(k,pr); return pr;
 }
 return {bake, scan, faceKey:keyOf, face:cd=>{ const k=keyOf(cd); if(!faces.has(k)) makeFace(cd); return faces.get(k)||''; }};
})();
