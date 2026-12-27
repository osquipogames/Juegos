'use strict';
/* Cuna de Imperios — interfaz */
const $=s=>document.querySelector(s);
if(!CanvasRenderingContext2D.prototype.roundRect){ CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){ r=Math.min(r,w/2,h/2); this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath(); }; }
const EMOJI_FONT='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
const UI={
  canvas:null, ctx:null, mini:null, mctx:null, dpr:1,
  camX:0, camY:0, zoom:(window.innerWidth<700?1.2:1.5), sel:null, mode:null, waitList:[], popups:[], modalOpen:false,
  busy:false, blink:true, researchAsked:-1, cityQueue:[], pointers:new Map(),
};
const TW=()=>Math.round(72*UI.zoom/2)*2;
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function civName(p){ return CIVS[G.players[p].civ].n; }
function civCol(p){ return colorOf(p); }
const ico=n=>'<i class=pi-'+n+'></i>';

const EMO_MAP={'⚔️':'war','🛡️':'def','💀':'hp','🔬':'sci','🌟':'star','🏛️':'build','🕊️':'peace','💸':'gold','💰':'gold','🍂':'food','😠':'angry','🔥':'war','🏴':'war','☠️':'hp','🔭':'sci','⚠️':'angry','🏆':'star','🚀':'star'};
function emo(str){
  str=String(str);
  for(const k in EMO_MAP) str=str.split(k).join('<i class=pi-'+EMO_MAP[k]+'></i>');
  return str.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{231B}\u{23F3}]\u{FE0F}?\s?/gu,'');
}
// ---------- enganches del juego ----------
UI.plog={}; UI.ppop={};
function forOther(){ const p=LOGP; LOGP=-1; return (p>=0 && G && p!==G.human && G.players[p] && !G.players[p].ai) ? p : -1; }
HOOK.log=(txt,x,y)=>{
  if(!G) return;
  const other=forOther(); if(other>=0){ (UI.plog[other]=UI.plog[other]||[]).push([txt,x,y]); return; }
  G.logs.push({t:G.turn,txt,x,y}); if(G.logs.length>80) G.logs.shift();
  if(!UI.canvas) return;
  const el=document.createElement('div'); el.className='msg'; el.innerHTML=emo(esc(txt));
  if(x!=null){ el.classList.add('link'); el.onclick=()=>{ centerOn(x,y); draw(); }; }
  const L=$('#log'); L.appendChild(el);
  while(L.children.length>6) L.removeChild(L.firstChild);
  setTimeout(()=>el.classList.add('old'), 9000);
};
HOOK.popup=(title,html)=>{
  const other=forOther(); const item={title:emo(title),html:emo(html)};
  if(other>=0){ (UI.ppop[other]=UI.ppop[other]||[]).push(item); return; }
  if(!UI.canvas) return; UI.popups.push(item); if(!UI.modalOpen) nextPopup();
};
HOOK.cityDone=c=>{ if(!UI.cityQueue.includes(c)) UI.cityQueue.push(c); };
// peticiones de la IA a un jugador humano (si no es su turno, se guardan para cuando lo sea)
function askHuman(b,item){ if(b===G.human){ UI.popups.push(item); if(!UI.modalOpen) nextPopup(); } else (UI.ppop[b]=UI.ppop[b]||[]).push(item); }
HOOK.askPeace=(a,cb,b)=>{
  askHuman(b==null?G.human:b,{title:'Propuesta de paz', html:'Los <b>'+esc(civName(a))+'</b> proponen firmar la paz. ¿Aceptas?', buttons:[{t:'Aceptar la paz', f:()=>cb(true)}, {t:'Seguir en guerra', f:()=>cb(false)}]});
};
HOOK.askTribute=(a,b,amt,cb)=>{
  askHuman(b,{title:'Exigencia de tributo', html:'Los <b>'+esc(civName(a))+'</b> exigen <b>'+amt+' de oro</b>. Si te niegas, podrían declararte la guerra.', buttons:[{t:'Pagar '+amt+' de oro', f:()=>cb(true)}, {t:'Negarse', f:()=>cb(false)}]});
};
HOOK.askAlliance=(a,b,cb)=>{
  askHuman(b,{title:'Propuesta de alianza', html:'Los <b>'+esc(civName(a))+'</b> te proponen una alianza. Los aliados se ayudan en las guerras.', buttons:[{t:'Aceptar la alianza', f:()=>cb(true)}, {t:'Rechazar', f:()=>cb(false)}]});
};
HOOK.offerTrade=(a,b,give,get,cb)=>{
  askHuman(b,{title:'Intercambio de conocimientos', html:'Los <b>'+esc(civName(a))+'</b> ofrecen enseñarte <b>'+TECHS[give].n+'</b> a cambio de <b>'+TECHS[get].n+'</b>.', buttons:[{t:'Aceptar el intercambio', f:()=>cb(true)}, {t:'Rechazar', f:()=>cb(false)}]});
};
HOOK.gameOver=(kind,p)=>{
  saveGame();
  const msgs={
    win_conquest:['<i class=pi-star></i> ¡Victoria por conquista!','Has unificado el mundo bajo tu estandarte.'],
    win_sci:['<i class=pi-star></i> ¡Victoria científica!','Tu Proyecto Estelar abre una nueva era para la humanidad.'],
    win_score:['<i class=pi-star></i> ¡Victoria por puntuación!','Al llegar el final de los tiempos, tu civilización es la más destacada.'],
    lose_conquest:['Derrota','Tu civilización ha desaparecido.'],
    lose_sci:['<i class=pi-star></i> Derrota','Los '+(p!=null?civName(p):'rivales')+' han completado el Proyecto Estelar antes que tú.'],
    lose_score:['Fin de la partida','El tiempo se ha agotado y los '+(p!=null?civName(p):'rivales')+' tienen mejor puntuación.'],
  };
  const [t,d]=msgs[kind]||['Fin','Partida terminada'];
  UI.popups.push({title:t, html:d+'<br><br>Tu puntuación: <b>'+score(G.human)+'</b><br>'+scoreTable(), buttons:[{t:'Seguir mirando el mapa',f:()=>{}},{t:'Nueva partida',f:()=>{ clearSaved(); location.reload(); }}]});
  if(!UI.modalOpen) nextPopup();
};

// ---------- modales ----------
function openModal(title, html, opts){
  opts=opts||{};
  UI.modalOpen=true;
  $('#mTitle').innerHTML=title; $('#mBody').innerHTML=html;
  const box=$('#modal .box'); box.className='box'+(opts.wide?' wide':'');
  $('#modal').classList.remove('hidden');
  const btns=$('#mButtons'); btns.innerHTML='';
  (opts.buttons||[]).forEach(b=>{ const e=document.createElement('button'); e.textContent=b.t; e.className=b.cls||''; e.onclick=()=>{ closeModal(); b.f&&b.f(); }; btns.appendChild(e); });
  UI.onClose=opts.onClose||null;
  $('#mClose').style.display = opts.noClose ? 'none':'';
}
function closeModal(){
  $('#modal').classList.add('hidden'); UI.modalOpen=false;
  const f=UI.onClose; UI.onClose=null; if(f) f();
  refresh();
  setTimeout(()=>{ if(!UI.modalOpen) nextPopup(); if(!UI.modalOpen && G && !UI.busy && (!UI.sel || UI.sel.dead)) selectNext(); }, 30);
}
function nextPopup(){
  if(!G || ($('#handoff') && !$('#handoff').classList.contains('hidden'))) return;
  if(UI.popups.length){ const p=UI.popups.shift(); openModal(p.title,p.html,{buttons:p.buttons||[{t:'Aceptar'}], noClose:!!p.buttons}); return; }
  // ciudades que han terminado su construcción
  while(UI.cityQueue.length){ const c=UI.cityQueue.shift(); if(c.o===G.human && G.cities.includes(c) && !c.prod){ openCity(c); return; } }
  // investigación
  const P=G.players[G.human];
  if(P.research<0 && availableTechs(G.human).length && UI.researchAsked!==G.turn){ UI.researchAsked=G.turn; openTech(); return; }
  if(UI.questionPending){ UI.questionPending=false; askQuestion(); return; }
}

function askYes(msg,f){ openModal('Confirmar','<p>'+esc(msg)+'</p>',{buttons:[{t:'Sí',f, cls:'danger'},{t:'Cancelar',f:()=>{}}]}); }

// ---------- cámara ----------
function resize(){
  const wrap=$('#mapwrap'); UI.dpr=window.devicePixelRatio||1;
  UI.canvas.width=wrap.clientWidth*UI.dpr; UI.canvas.height=wrap.clientHeight*UI.dpr;
  UI.canvas.style.width=wrap.clientWidth+'px'; UI.canvas.style.height=wrap.clientHeight+'px';
  draw();
}
function viewW(){ return UI.canvas.width/UI.dpr; }
function viewH(){ return UI.canvas.height/UI.dpr; }
function centerOn(x,y){ const tw=TW(), th=tw/2; UI.camX=(x-y)*tw/2+G.H*tw/2-viewW()/2; UI.camY=(x+y)*th/2+th/2-viewH()/2; clampCam(); }
function clampCam(){ const tw=TW(), th=tw/2; UI.camX=clamp(UI.camX,-viewW()/2,(G.W+G.H)*tw/2-viewW()/2); UI.camY=clamp(UI.camY,-viewH()/2,(G.W+G.H)*th/2-viewH()/2); }
function ensureVisible(x,y){
  const tw=TW(), th=tw/2, sx=(x-y)*tw/2+G.H*tw/2-UI.camX, sy=(x+y)*th/2-UI.camY;
  if(sx<tw || sy<th*1.5 || sx>viewW()-tw || sy>viewH()-th*2) centerOn(x,y);
}
function setZoom(z, px, py){
  const tw0=TW(); px=px==null?viewW()/2:px; py=py==null?viewH()/2:py;
  const wx=(UI.camX+px)/tw0, wy=(UI.camY+py)/tw0;
  UI.zoom=clamp(z,0.5,2.4);
  const tw=TW(); UI.camX=wx*tw-px; UI.camY=wy*tw-py; clampCam(); draw();
}

// ---------- dibujo isométrico ----------
function hash(i){ let h=(i*2654435761)>>>0; h^=h>>>13; h=Math.imul(h,0x5bd1e995)>>>0; return (h>>>0)/4294967296; }
// máscara de costa: bits 0=NE (x,y-1) 1=SE (x+1,y) 2=SO (x,y+1) 3=NO (x-1,y)
function coastMask(i){
  const x=ix(i), y=iy(i), land=isLand(i); let m=0;
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],k)=>{ const nx=x+dx, ny=y+dy; if(!inMap(nx,ny)) return; const nl=isLand(idx(nx,ny)); if(land? !nl : nl) m|=1<<k; });
  return m;
}
function lightMap(){
  if(UI._light && UI._lightSeed===G.seed+':'+G.W) return UI._light;
  const n=makeNoise(G.seed+999), L=new Float32Array(G.W*G.H);
  for(let y=0;y<G.H;y++) for(let x=0;x<G.W;x++){ const v=fbm(n,(x-y)/7,(x+y)/7,3)-0.5; L[idx(x,y)]=Math.max(-0.16,Math.min(0.12,v*0.45)); }
  UI._light=L; UI._lightSeed=G.seed+':'+G.W; return L;
}
function isoPos(x,y){ const tw=TW(), th=tw/2; return [ (x-y)*tw/2 + G.H*tw/2 - UI.camX, (x+y)*th/2 - UI.camY ]; } // vértice superior
function diamondPath(ctx,sx,sy,tw,th){ ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+tw/2,sy+th/2); ctx.lineTo(sx,sy+th); ctx.lineTo(sx-tw/2,sy+th/2); ctx.closePath(); }
function visibleRange(){
  const tw=TW(), th=tw/2, pts=[[0,0],[viewW(),0],[0,viewH()],[viewW(),viewH()]];
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const [px,py] of pts){ const a=(px+UI.camX-G.H*tw/2)/(tw/2), b=(py+UI.camY)/(th/2); const fx=(a+b)/2, fy=(b-a)/2; x0=Math.min(x0,fx); x1=Math.max(x1,fx); y0=Math.min(y0,fy); y1=Math.max(y1,fy); }
  return [Math.max(0,Math.floor(x0)-1), Math.min(G.W-1,Math.ceil(x1)+1), Math.max(0,Math.floor(y0)-1), Math.min(G.H-1,Math.ceil(y1)+3)];
}
function drawRoads(ctx,i,cx,cy,tw,th){
  const c=cityAt(i); if(!((G.imp[i]&IMP_ROAD) || c)) return;
  let any=false;
  for(const n of neighbors(i)){
    if(!((G.imp[n]&IMP_ROAD) || cityAt(n)) || !G.explored[n]) continue;
    const dx=ix(n)-ix(i), dy=iy(n)-iy(i);
    const ex=cx+(dx-dy)*tw/4, ey=cy+(dx+dy)*th/4; any=true;
    ctx.lineCap='round';
    ctx.strokeStyle='#6b4a26'; ctx.lineWidth=Math.max(2,th/7); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ex,ey); ctx.stroke();
    ctx.strokeStyle='#c49a5e'; ctx.lineWidth=Math.max(1,th/14); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ex,ey); ctx.stroke();
  }
  if(!any && !c){ ctx.fillStyle='#8a6236'; ctx.beginPath(); ctx.ellipse(cx,cy,tw/14,th/14,0,0,7); ctx.fill(); }
}
function drawIrrMine(ctx,i,sx,sy,tw,th){
  const im=G.imp[i];
  if(im&IMP_IRR){
    ctx.save(); diamondPath(ctx,sx,sy,tw,th); ctx.clip();
    for(const k of [-0.22,0,0.22]){
      const ax=sx-tw/2+tw*0.18, ay=sy+th/2+k*th - th*0.18*0.5, bx=sx+tw*0.32, by=ay+tw*0.25;
      ctx.strokeStyle='#2a6ab0'; ctx.lineWidth=Math.max(1.5,th/14); ctx.beginPath(); ctx.moveTo(sx-tw*0.3, sy+th*(0.5+k)-th*0.15); ctx.lineTo(sx+tw*0.2, sy+th*(0.5+k)+th*0.1); ctx.stroke();
      ctx.strokeStyle='rgba(160,215,255,.8)'; ctx.lineWidth=Math.max(0.8,th/30); ctx.stroke();
    }
    ctx.restore();
  }
  if(im&IMP_MINE){
    const cx=sx+tw*0.12, cy=sy+th*0.62;
    ctx.fillStyle='#6b4a26'; ctx.strokeStyle='#2a1a0a'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(cx-tw*0.1,cy); ctx.lineTo(cx-tw*0.1,cy-th*0.3); ctx.lineTo(cx+tw*0.1,cy-th*0.3); ctx.lineTo(cx+tw*0.1,cy); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#120a04'; ctx.beginPath(); ctx.moveTo(cx-tw*0.07,cy); ctx.lineTo(cx-tw*0.07,cy-th*0.2); ctx.quadraticCurveTo(cx,cy-th*0.3,cx+tw*0.07,cy-th*0.2); ctx.lineTo(cx+tw*0.07,cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#8a8580'; ctx.beginPath(); ctx.arc(cx+tw*0.16,cy-th*0.02,th*0.07,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(cx+tw*0.21,cy-th*0.07,th*0.05,0,7); ctx.fill();
  }
}
function outlinedText(ctx,txt,x,y,size,col,bold){
  ctx.font=(bold?'bold ':'')+size+'px "Trebuchet MS","Segoe UI",Arial,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.lineJoin='round'; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.lineWidth=Math.max(2.5,size/4); ctx.strokeText(txt,x,y);
  ctx.fillStyle=col; ctx.fillText(txt,x,y);
}
function drawCity(ctx,c,sx,sy,tw,th){
  const walls=c.b.murallas || ownsWonder(c.o,'granmuralla');
  ctx.drawImage(GFX.city(c.size,walls,c.o,c.cap), sx-tw/2, sy-th, tw, th*2);
}
function drawCityLabel(ctx,c,sx,sy,tw,th){
  // recuadro de tamaño
  const bw=Math.max(16,th*0.42), bx=sx-tw*0.36, by=sy-th*0.15;
  ctx.fillStyle='#000'; ctx.fillRect(bx-1,by-1,bw+2,bw*0.85+2);
  ctx.fillStyle=civCol(c.o); ctx.fillRect(bx,by,bw,bw*0.85);
  outlinedText(ctx,String(c.size),bx+bw/2,by+bw*0.44,Math.round(bw*0.62),'#fff',true);
  if(tw>=48) outlinedText(ctx,c.name+(c.cap?' ★':''), sx, sy+th+Math.max(8,th*0.22), Math.max(12,Math.round(th*0.32)), c.o===G.human?'#ffffff':GFX.shade(civCol(c.o),1.35), true);
}
function drawUnit(ctx,un,cx,cy,tw,th,count,small,o){
  o=o||{};
  const sz=tw*(small?0.42:0.66), fx=cx-sz/2+(small?tw*0.22:0), fy=cy+th*(small?0.05:0.3)-sz*(88/96);
  const atSea = (o.sea!=null ? o.sea : !isLand(idx(un.x,un.y))) && !UNITS[un.t].naval;
  const face = o.face || un.face || 1, bob=o.bob||0, tilt=o.tilt||0, alpha=o.alpha==null?1:o.alpha;
  ctx.save(); ctx.globalAlpha=alpha;
  if(atSea && !small){
    const bs=tw*0.72, rock=Math.sin((o.time||0)/260)*0.05;
    ctx.save(); ctx.translate(cx, cy+th*0.32); ctx.rotate(rock); ctx.scale(face,1); ctx.drawImage(GFX.boat(un.o), -bs/2, -bs*(86/96), bs, bs); ctx.restore();
  }
  if(!small && un===UI.sel && UI.blink && !o.moving){ ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(cx,cy+th*0.28,tw*0.3,th*0.24,0,0,7); ctx.stroke(); }
  // polvo al caminar
  if(o.dust && !atSea){ for(let k=0;k<3;k++){ const a=((o.dust+k*0.33)%1); ctx.fillStyle='rgba(200,180,140,'+(0.45*(1-a)).toFixed(2)+')'; ctx.beginPath(); ctx.ellipse(cx-face*(tw*0.08+a*tw*0.18), cy+th*0.3-a*th*0.1, tw*(0.03+a*0.05), th*(0.03+a*0.04),0,0,7); ctx.fill(); } }
  const px = atSea&&!small ? fx+sz*0.22 : fx, py = atSea&&!small ? fy-sz*0.18 : fy, ps = atSea&&!small ? sz*0.6 : sz;
  ctx.save(); ctx.translate(px+ps/2, py+ps*0.92-bob); ctx.rotate(tilt); ctx.scale(face, 1-Math.min(0.06,bob/(th*4)));
  ctx.drawImage(GFX.unit(un.t,un.o), -ps/2, -ps*0.92, ps, ps); ctx.restore();
  if(small || o.noBadge){ ctx.restore(); return; }
  // escudo indicador (color del jugador + vida + estado)
  const w=Math.max(10,tw*0.15), h=w*1.35, bx=cx-tw*0.3, by=fy+sz*0.12-bob;
  ctx.fillStyle='#000'; ctx.fillRect(bx-1,by-1,w+2,h+2);
  ctx.fillStyle=civCol(un.o); ctx.fillRect(bx,by,w,h);
  ctx.fillStyle='#300'; ctx.fillRect(bx,by,w,h*0.18);
  const hp=o.hp!=null?o.hp:un.hp;
  ctx.fillStyle=hp>6?'#38d438':hp>3?'#ffcc22':'#ff3a2a'; ctx.fillRect(bx,by,w*Math.max(0,hp)/10,h*0.18);
  const st = un.fort?'F' : un.sleep?'S' : un.task?'T' : un.auto?'A' : un.gt>=0?'I' : '-';
  outlinedText(ctx,st,bx+w/2,by+h*0.6,Math.round(h*0.55),'#fff',true);
  if(count>1){ ctx.fillStyle='#000'; ctx.fillRect(bx-1,by+h+1,w+2,h*0.55); outlinedText(ctx,'×'+Math.min(count,99),bx+w/2,by+h+h*0.3,Math.round(h*0.4),'#ffe08a',true); }
  if(un.vet) ctx.drawImage(GFX.icon('star'), bx+w-1, by-w*0.45, w*0.8, w*0.8);
  ctx.restore();
}

// ---------- animación de movimientos y combates ----------
const ANIM={q:[], i:0, t0:0, raf:0, onDone:null, fx:[]};
function tileCenter(i){ const [sx,sy]=isoPos(ix(i),iy(i)); return [sx, sy+TW()/4]; }
function animVisible(a,b){ return (G.vis[a]||G.vis[b]); }
HOOK.moved=(u,from,to)=>{
  if(!UI.canvas || !G) return;
  if(u.o!==G.human && !animVisible(from,to)) return;
  const dx=(ix(to)-iy(to))-(ix(from)-iy(from)); if(dx) u.face = dx<0 ? -1 : 1;
  ANIM.q.push({k:'move', u, from, to, sea:!isLand(to), face:u.face||1});
  startAnim();
};
HOOK.combat=(att,def,i,from,attWon,hpA,hpD)=>{
  if(!UI.canvas || !G) return;
  if(att.o!==G.human && def.o!==G.human && !animVisible(from,i)) return;
  const dx=(ix(i)-iy(i))-(ix(from)-iy(from)); if(dx){ att.face = dx<0?-1:1; def.face = -att.face; }
  ANIM.q.push({k:'fight', u:att, d:def, from, to:i, attWon, hpA, hpD, face:att.face||1, dface:def.face||-1});
  startAnim();
};
function stepDur(st){
  const left=ANIM.q.length-ANIM.i, fast = left>30 ? 0.35 : left>12 ? 0.6 : 1;
  if(st.k==='fight') return 700*Math.max(0.6,fast);
  const human = st.u.o===G.human;
  return (human?230:170)*fast*(UNITS[st.u.t].m>=2 && !st.sea ? 0.8 : 1);
}
function startAnim(){
  if(ANIM.raf) return;
  ANIM.t0=performance.now();
  const tick=now=>{
    ANIM.raf=0;
    while(ANIM.i<ANIM.q.length && now-ANIM.t0>=stepDur(ANIM.q[ANIM.i])){ ANIM.t0+=stepDur(ANIM.q[ANIM.i]); ANIM.i++; }
    if(ANIM.i>=ANIM.q.length){ ANIM.q=[]; ANIM.i=0; ANIM.fx=[]; drawFrame(); const f=ANIM.onDone; ANIM.onDone=null; if(f) f(); return; }
    drawFrame(now);
    ANIM.raf=requestAnimationFrame(tick);
  };
  ANIM.raf=requestAnimationFrame(tick);
}
function skipAnim(){ if(!ANIM.q.length) return; ANIM.i=ANIM.q.length; }
function animating(){ return ANIM.q.length>0; }
function drawFrame(now){
  if(!G || !UI.ctx || !UI.bg) return;
  now=now||performance.now();
  const ctx=UI.ctx, tw=TW(), th=tw/2;
  ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(UI.bg,0,0);
  ctx.setTransform(UI.dpr,0,0,UI.dpr,0,0);
  // ¿qué unidades tienen movimientos pendientes en la cola?
  const pend=new Map(), ghosts=[];
  for(let k=ANIM.i;k<ANIM.q.length;k++){
    const st=ANIM.q[k];
    if(!pend.has(st.u)) pend.set(st.u,k);
    if(st.k==='fight' && !pend.has(st.d)) pend.set(st.d,k);
  }
  const cur=ANIM.q[ANIM.i], p = cur ? Math.min(1,(now-ANIM.t0)/stepDur(cur)) : 0;
  // unidades quietas agrupadas por casilla
  const groups=new Map();
  const place=(u,tile)=>{ if(!groups.has(tile)) groups.set(tile,[]); groups.get(tile).push(u); };
  for(const u of G.units){
    if(cur && (cur.u===u || cur.d===u)) continue;
    if(pend.has(u)){ const st=ANIM.q[pend.get(u)]; place(u, st.k==='move' ? st.from : (st.u===u ? st.from : st.to)); }
    else place(u, idx(u.x,u.y));
  }
  // unidades ya eliminadas pero cuya caída aún no se ha mostrado
  for(let k=ANIM.i+1;k<ANIM.q.length;k++){ const st=ANIM.q[k]; if(st.k!=='fight') continue; if(st.u.dead && pend.get(st.u)===k) place(st.u,st.from); if(st.d.dead && pend.get(st.d)===k) place(st.d,st.to); }
  const items=[];
  for(const [tile,us] of groups){
    if(!G.vis[tile] || G.void[tile]) continue;
    const top=(UI.sel && us.includes(UI.sel)) ? UI.sel : (us[0].o!==G.human ? (bestDefender(tile,null)||us[0]) : us[us.length-1]);
    const [cx,cy]=tileCenter(tile);
    if(cx<-tw||cx>viewW()+tw||cy<-th*2||cy>viewH()+th*2) continue;
    items.push({d:ix(tile)+iy(tile), f:()=>drawUnit(ctx,top,cx,cy,tw,th,us.length, !!cityAt(tile) && top!==UI.sel, {time:now})});
  }
  if(cur){
    const [ax,ay]=tileCenter(cur.from), [bx,by]=tileCenter(cur.to);
    if(cur.k==='move'){
      const e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
      const x=ax+(bx-ax)*e, y=ay+(by-ay)*e;
      const mounted=UNITS[cur.u.t].mounted||UNITS[cur.u.t].m>=2;
      const steps=mounted?4:3, ph=p*steps*Math.PI;
      const bob=cur.sea?0:Math.abs(Math.sin(ph))*th*(mounted?0.12:0.09);
      const tilt=cur.sea?Math.sin(ph)*0.05:Math.sin(ph)*(mounted?0.07:0.05);
      items.push({d:ix(cur.to)+iy(cur.to)+0.5, f:()=>drawUnit(ctx,cur.u,x,y,tw,th,1,false,{face:cur.face,bob,tilt,moving:1,sea:cur.sea,dust:cur.sea?0:p*2,time:now})});
    } else {
      // combate: el atacante embiste, chispas, y el perdedor cae
      const lunge=Math.sin(Math.min(1,p*1.6)*Math.PI)*0.42;
      const x=ax+(bx-ax)*lunge, y=ay+(by-ay)*lunge;
      const loserA=!cur.attWon, fade=p>0.55?Math.max(0,1-(p-0.55)/0.45):1;
      const shake = p>0.25&&p<0.6 ? Math.sin(p*90)*tw*0.015 : 0;
      items.push({d:ix(cur.to)+iy(cur.to)-0.1, f:()=>drawUnit(ctx,cur.d,bx+(cur.attWon?shake:0),by,tw,th,1,false,{face:cur.dface,alpha:cur.attWon?fade:1,tilt:cur.attWon&&p>0.55?(p-0.55)*1.2*cur.dface:0,hp:cur.attWon&&p>0.5?0:undefined,time:now})});
      items.push({d:ix(cur.from)+iy(cur.from)+0.6, f:()=>drawUnit(ctx,cur.u,x+(loserA?shake:0),y,tw,th,1,false,{face:cur.face,alpha:loserA?fade:1,tilt:loserA&&p>0.55?-(p-0.55)*1.2*cur.face:-lunge*0.25*cur.face,moving:1,hp:loserA&&p>0.5?0:undefined,time:now})});
      if(p>0.22 && p<0.7){
        const mx=(ax+bx)/2+(bx-ax)*0.1, my=(ay+by)/2-th*0.35, r=1-(Math.abs(p-0.45)/0.25);
        for(let k=0;k<9;k++){ const a=k*0.7+p*9, len=tw*0.1*r*(0.6+((k*37)%10)/10); ctx.strokeStyle=k%2?'rgba(255,230,120,.95)':'rgba(255,140,40,.9)'; ctx.lineWidth=2; items.push({d:999,f:()=>{ ctx.strokeStyle=k%2?'rgba(255,230,120,.95)':'rgba(255,140,40,.9)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(mx+Math.cos(a)*len*0.3,my+Math.sin(a)*len*0.3); ctx.lineTo(mx+Math.cos(a)*len,my+Math.sin(a)*len); ctx.stroke(); }}); }
        items.push({d:999,f:()=>{ ctx.fillStyle='rgba(255,250,220,'+(0.7*r).toFixed(2)+')'; ctx.beginPath(); ctx.arc(mx,my,tw*0.05*r,0,7); ctx.fill(); }});
      }
      if(p>0.6){
        const winner=cur.attWon?cur.u:cur.d, loser=cur.attWon?cur.d:cur.u;
        const txt = winner.o===G.human ? '¡Victoria!' : loser.o===G.human ? '¡Derrota!' : 'Vencen los '+civName(winner.o);
        const col = winner.o===G.human ? '#9cff7a' : loser.o===G.human ? '#ff8a70' : '#ffe08a';
        const wx=cur.attWon?x:bx, wy=(cur.attWon?y:by)-th*(0.9+(p-0.6)*1.2);
        items.push({d:1000,f:()=>outlinedText(ctx,txt,wx,wy,Math.max(12,Math.round(th*0.34)),col,true)});
      }
    }
  }
  items.sort((a,b)=>a.d-b.d).forEach(it=>it.f());
  if(UI.mode==='goto') outlinedText(ctx,'Toca la casilla de destino (Esc para cancelar)', viewW()/2, 22, 15, '#fff3c4', true);
}
function draw(){
  if(!G || !UI.ctx) return;
  if(!UI.bg || UI.bg.width!==UI.canvas.width || UI.bg.height!==UI.canvas.height){ UI.bg=document.createElement('canvas'); UI.bg.width=UI.canvas.width; UI.bg.height=UI.canvas.height; UI.bgx=UI.bg.getContext('2d'); }
  const ctx=UI.bgx, tw=TW(), th=tw/2;
  ctx.setTransform(UI.dpr,0,0,UI.dpr,0,0); ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
  ctx.fillStyle='#000'; ctx.fillRect(0,0,viewW(),viewH());
  const [x0,x1,y0,y1]=visibleRange();
  const order=[];
  for(let s=x0+y0;s<=x1+y1;s++) for(let x=Math.max(x0,s-y1);x<=Math.min(x1,s-y0);x++){ const y=s-x; const [sx,sy]=isoPos(x,y); if(sx<-tw||sx>viewW()+tw||sy<-th*2||sy>viewH()+th) continue; order.push([x,y,sx,sy]); }
  // capa 1: suelo, regadío, caminos
  const light=lightMap();
  const PRI=[0,2,3,5,6,7,1,4];
  for(const [x,y,sx,sy] of order){ const i=idx(x,y); if(!G.explored[i] || G.void[i]) continue;
    const t=G.ter[i];
    ctx.drawImage(GFX.tile(t, Math.floor(hash(i+G.seed)*4), coastMask(i), G.depth?G.depth[i]:0), sx-tw/2, sy, tw+0.6, th+0.6);
    if(t!==T_OCEAN){
      const nb=[[x,y-1],[x+1,y],[x,y+1],[x-1,y]];
      for(let k=0;k<4;k++){ const [nx,ny]=nb[k]; if(!inMap(nx,ny)) continue; const j=idx(nx,ny), tn=G.ter[j]; if(tn===T_OCEAN || tn===t || PRI[tn]<=PRI[t]) continue; ctx.drawImage(GFX.blend(tn===T_MOUNT?T_HILLS:tn,k), sx-tw/2, sy, tw+0.6, th+0.6); }
    }
    const L=light[i]*(t===T_OCEAN?0.45:1); if(Math.abs(L)>0.02){ ctx.fillStyle=L>0?'rgba(255,250,225,'+(L*0.9).toFixed(3)+')':'rgba(10,20,40,'+(-L*1.2).toFixed(3)+')'; diamondPath(ctx,sx,sy,tw+0.6,th+0.6); ctx.fill(); }
    drawIrrMine(ctx,i,sx,sy,tw,th);
  }
  // ríos
  if(G.river) for(const [x,y,sx,sy] of order){ const i=idx(x,y); if(!G.explored[i] || !G.river[i]) continue;
    const cx=sx, cy=sy+th/2, nb=[[x,y-1],[x+1,y],[x,y+1],[x-1,y]], ends=[];
    nb.forEach(([nx,ny],k)=>{ if(!inMap(nx,ny)) return; const j=idx(nx,ny); if(G.river[j] || (!isLand(j)&&!G.void[j])) ends.push(k); });
    if(!ends.length) ends.push(0);
    const mid=k=>[[cx+tw/4,cy-th/4],[cx+tw/4,cy+th/4],[cx-tw/4,cy+th/4],[cx-tw/4,cy-th/4]][k];
    const wob=(hash(i)-0.5)*tw*0.12;
    for(const [w,col] of [[Math.max(3,th/6),'#2a6fb8'],[Math.max(1.5,th/12),'#5aa8e8']]){
      ctx.strokeStyle=col; ctx.lineWidth=w; ctx.lineCap='round';
      for(const k of ends){ const [ex,ey]=mid(k); ctx.beginPath(); ctx.moveTo(cx,cy); ctx.quadraticCurveTo(cx+(ex-cx)*0.5+wob,cy+(ey-cy)*0.5-wob*0.5,ex,ey); ctx.stroke(); }
    }
  }
  for(const [x,y,sx,sy] of order){ const i=idx(x,y); if(G.explored[i] && isLand(i)) drawRoads(ctx,i,sx,sy+th/2,tw,th); }
  // fronteras
  ctx.setLineDash([Math.max(3,tw/16),Math.max(2,tw/24)]); ctx.lineWidth=Math.max(1.5,tw/40);
  for(const [x,y,sx,sy] of order){ const i=idx(x,y), o=G.own[i]; if(o<0 || !G.explored[i]) continue;
    ctx.strokeStyle=civCol(o);
    const diff=(nx,ny)=>!inMap(nx,ny) || G.own[idx(nx,ny)]!==o;
    const T=[sx,sy+2], R=[sx+tw/2-3,sy+th/2], B=[sx,sy+th-2], L=[sx-tw/2+3,sy+th/2];
    const seg=(a,b)=>{ ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); };
    if(diff(x,y-1)) seg(T,R); if(diff(x+1,y)) seg(R,B); if(diff(x,y+1)) seg(B,L); if(diff(x-1,y)) seg(L,T);
  }
  ctx.setLineDash([]);
  // ruta de "ir a"
  if(UI.sel && UI.sel.gt>=0 && !UI.sel.dead){
    const path=findPath(UI.sel,UI.sel.gt,{});
    if(path) path.forEach((p,k)=>{ const [sx,sy]=isoPos(ix(p),iy(p)); ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(sx,sy+th/2,th*0.11,0,7); ctx.fill(); ctx.fillStyle=k===path.length-1?'#ffd54f':'#fff'; ctx.beginPath(); ctx.arc(sx,sy+th/2,th*0.07,0,7); ctx.fill(); });
  }
  // capa 2: relieve, recursos, ciudades y unidades (de atrás hacia delante)
  for(const [x,y,sx,sy] of order){
    const i=idx(x,y); if(!G.explored[i] || G.void[i]) continue;
    const c=cityAt(i);
    if(!c){ const f=GFX.feature(G.ter[i], Math.floor(hash(i+G.seed)*4)); if(f) ctx.drawImage(f, sx-tw/2, sy-th, tw, th*2); }
    const s=G.spec[i]; if(s>=0 && !c && tw>=40){ ctx.font=Math.round(th*0.42)+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(SPECIAL[s].ic, sx+tw*0.22, sy+th*0.62); }
    if(c) drawCity(ctx,c,sx,sy,tw,th);
    if(!G.vis[i]) { if(G.explored[i]){ ctx.fillStyle='rgba(0,0,0,.42)'; diamondPath(ctx,sx,sy,tw,th); ctx.fill(); } continue; }
  }
  for(const [x,y,sx,sy] of order){ const c=cityAt(idx(x,y)); if(c && G.explored[idx(x,y)]) drawCityLabel(ctx,c,sx,sy,tw,th); }
  drawMini();
  drawFrame();
}
function miniGeom(){
  const m=UI.mini, S=G.W+G.H, s=Math.min(m.width/S, m.height/(S/2));
  return {s, ox:(m.width-S*s)/2, oy:(m.height-S*s/2)/2};
}
function drawMini(){
  const m=UI.mini, ctx=UI.mctx; if(!m) return;
  const {s,ox,oy}=miniGeom();
  ctx.fillStyle='#000'; ctx.fillRect(0,0,m.width,m.height);
  const tc=['#2a68b0','#6fb244','#c0b462','#3f7a30','#a09658','#8a8580','#e6cf8c','#c4d0ca'];
  const w=Math.max(1,s*1.05), h=Math.max(1,s*0.55);
  for(let y=0;y<G.H;y++) for(let x=0;x<G.W;x++){
    const i=idx(x,y); if(!G.explored[i] || G.void[i]) continue;
    const o=G.own[i];
    ctx.fillStyle = (G.river&&G.river[i]) ? '#3a86d0' : o>=0 && isLand(i) ? civCol(o) : tc[G.ter[i]];
    ctx.fillRect(ox+(x-y+G.H-1)*s, oy+(x+y)*s/2, w*2>2?w*2:2, h*2>2?h*2:2);
  }
  for(const c of G.cities){ if(!G.explored[idx(c.x,c.y)]) continue; const px=ox+(c.x-c.y+G.H-1)*s, py=oy+(c.x+c.y)*s/2; ctx.fillStyle='#fff'; ctx.fillRect(px-1,py-1,4,4); ctx.fillStyle=civCol(c.o); ctx.fillRect(px,py,2,2); }
  const tw=TW(); const k=s/(tw/2);
  ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.strokeRect(ox+UI.camX*k, oy+UI.camY*k, viewW()*k, viewH()*k);
}
// ---------- barra superior y panel ----------
function refresh(){
  if(!G) return;
  const P=G.players[G.human];
  const sum=empireSummary(G.human);
  $('#sTurn').innerHTML='<i class=pi-turn></i> '+yearOf(G.turn)+' <small>(turno '+G.turn+')</small>';
  $('#sGold').innerHTML='<i class=pi-gold></i> '+P.gold+' <small>('+(sum.net>=0?'+':'')+sum.net+')</small>';
  let rs='<i class=pi-sci></i> ';
  if(P.research>=0){ const need=techCost(G.human); const tl=sum.sci>0?Math.max(1,Math.ceil((need-P.sci)/sum.sci)):'∞'; rs+=TECHS[P.research].n+' <small>('+tl+' t.)</small>'; }
  else rs+= availableTechs(G.human).length ? '<i>elige investigación</i>' : 'Tecnología futura';
  $('#sSci').innerHTML=rs;
  $('#sGov').innerHTML='<i class=pi-gov></i> '+GOVS[P.gov].n;
  const pl=$('#sPlayer'); if(pl){ if(humanList().length>1){ pl.classList.remove('hidden'); pl.innerHTML='<span class="dot" style="background:'+civCol(G.human)+'"></span>'+playerLabel(G.human); } else pl.classList.add('hidden'); }
  updatePanel(); draw();
}
function unitDesc(u){
  const U=UNITS[u.t];
  let s='<img class=uspr src="'+GFX.unitURL(u.t,u.o)+'"><b>'+U.n+'</b>'+(u.vet?' '+ico('star'):'');
  s+=' <small><i class=pi-att></i>'+U.a+' <i class=pi-def></i>'+U.d+' <i class=pi-mov></i>'+(u.mv/3).toFixed(u.mv%3?1:0)+'/'+U.m+' <i class=pi-hp></i>'+u.hp+'/10</small>';
  const hc=G.cities.find(c=>c.id===u.home); if(hc) s+=' <small class="dim">· '+esc(hc.name)+'</small>';
  if(u.task) s+=' <small class="dim">· trabajando ('+({road:'camino',irr:'regadío',mine:'mina'})[u.task.k]+')</small>';
  return s;
}
function updatePanel(){
  const u=UI.sel, info=$('#pInfo'), act=$('#pActions');
  act.innerHTML='';
  if(!u || u.dead || u.o!==G.human){
    UI.sel=null;
    const left=G.units.filter(x=>x.o===G.human && needsOrders(x)).length;
    info.innerHTML = left ? '<span class="dim">Unidades pendientes: '+left+'</span>' : '<span class="ok">Todas tus unidades han actuado. Pulsa «Fin del turno».</span>';
    if(left) addBtn(act,'▶ Siguiente unidad',()=>selectNext());
    return;
  }
  info.innerHTML=unitDesc(u);
  const U=UNITS[u.t], i=idx(u.x,u.y);
  if(U.settle) addBtn(act,'Fundar ciudad',()=>doFound(u), !canFoundAt(i,u.o)||u.mv<=0, 'B');
  if(U.trade){ const o=caravanOptions(u);
    addBtn(act,'Ruta comercial',()=>{ establishRoute(u); UI.sel=null; afterAction(true); }, !o.route, 'T');
    addBtn(act,'Ayudar a la maravilla',()=>{ helpWonder(u); UI.sel=null; afterAction(true); }, !o.wonder);
    if(!o.route && !o.wonder) addBtn(act,'?',()=>toast('Lleva la caravana a una ciudad a 8 casillas o más de su ciudad de origen (tuya o de una civilización en paz) para abrir una ruta comercial, o a una ciudad tuya que construya una maravilla.'),false); }
  if(U.work){
    addBtn(act,'Camino',()=>doWork(u,'road'), !canWork(u,'road'), 'R');
    addBtn(act,'Regadío',()=>doWork(u,'irr'), !canWork(u,'irr'), 'I');
    addBtn(act,'Mina',()=>doWork(u,'mine'), !canWork(u,'mine'), 'M');
    addBtn(act,'Automático',()=>{ u.auto=1; u.task=null; u.gt=-1; aiWorker(u,new Set()); afterAction(true); }, false, 'A');
  }
  if(!U.civil) addBtn(act,'<i class=pi-def></i> Fortificar',()=>{ u.fort=1; afterAction(true); }, false, 'F');
  else addBtn(act,'Dormir',()=>{ u.sleep=1; afterAction(true); }, false, 'S');
  addBtn(act,'Ir a…',()=>{ UI.mode='goto'; draw(); }, u.mv<=0, 'G');
  addBtn(act,'Esperar',()=>{ UI.waitList.push(u); selectNext(u); }, false, 'W');
  addBtn(act,'Pasar',()=>{ u.mv=0; afterAction(true); }, false, '␣');
  addBtn(act,'Disolver',()=>{ askYes('¿Disolver esta unidad?',()=>{ killUnit(u); UI.sel=null; afterAction(true); }); }, false);
  const stack=unitsAt(i).filter(x=>x.o===G.human);
  if(stack.length>1) addBtn(act,'Otra unidad ('+stack.length+')',()=>{ const k=stack.indexOf(u); select(stack[(k+1)%stack.length]); }, false);
}
function addBtn(el,txt,f,dis,key){
  const b=document.createElement('button'); b.innerHTML=txt+(key?'<kbd>'+key+'</kbd>':''); b.disabled=!!dis; b.onclick=f; el.appendChild(b);
}
function needsOrders(u){ return u.o===G.human && u.mv>0 && !u.fort && !u.sleep && !u.task && u.gt<0 && !u.auto; }
function select(u){ UI.sel=u; UI.mode=null; if(u){ u.fort= UNITS[u.t].civil?0:u.fort; ensureVisible(u.x,u.y); } refresh(); }
function selectNext(after){
  const mine=G.units.filter(x=>needsOrders(x) && !UI.waitList.includes(x));
  let cand=mine;
  if(!cand.length){ cand=UI.waitList.filter(x=>!x.dead && needsOrders(x)); UI.waitList=[]; }
  if(!cand.length){ UI.sel=null; refresh(); return; }
  const ref=after||UI.sel;
  if(ref) cand.sort((a,b)=>dist(a.x,a.y,ref.x,ref.y)-dist(b.x,b.y,ref.x,ref.y));
  select(cand.find(x=>x!==after)||cand[0]);
}
function afterAction(next){
  updateVisibility();
  if(next || (UI.sel && (UI.sel.dead || UI.sel.mv<=0))){ setTimeout(()=>selectNext(UI.sel&&!UI.sel.dead?UI.sel:null), next?0:180); }
  refresh();
}
function doFound(u){
  const c=foundCity(u);
  if(c){ UI.sel=null; refresh(); openCity(c); }
}
function doWork(u,k){ if(!canWork(u,k)) return; u.task={k,p:0}; u.auto=0; afterAction(true); }
function moveSel(dx,dy){
  const u=UI.sel; if(!u) return;
  const nx=u.x+dx, ny=u.y+dy; if(!inMap(nx,ny)) return;
  doMove(u, idx(nx,ny));
}
function doMove(u, to){
  if(u.mv<=0){ toast('Esta unidad ya no tiene movimientos este turno.'); return; }
  const e=enemyAt(to,u.o);
  if(e>=0 && !atWar(u.o,e)){ toast('Estás en paz con los '+civName(e)+'. Para atacar, declara la guerra en <i class=pi-peace></i> Diplomacia.'); return; }
  if(e>=0 && unitsAt(to).length && UNITS[u.t].a===0){ toast('Esta unidad no puede atacar.'); return; }
  if(e>=0 && !unitsAt(to).length && UNITS[u.t].civil){ toast('Sólo las unidades militares pueden conquistar ciudades.'); return; }
  if(!isLand(to) && !canEnter(u.o,to) && !(e>=0)){ toast(hasTech(u.o,'navegacion') ? 'Para adentrarte en mar abierto necesitas descubrir el Magnetismo.' : 'Para embarcar necesitas descubrir la Navegación.'); return; }
  if(e>=0 && !isLand(idx(u.x,u.y))){ toast('No se puede atacar desde un barco.'); return; }
  u.gt=-1;
  const r=tryMove(u,to);
  if(r==='blocked') toast('No puedes moverte ahí.');
  checkVictory();
  afterAction(false);
}
function toast(t){ const el=$('#tip'); el.innerHTML=t; el.classList.add('show'); clearTimeout(UI.tipT); UI.tipT=setTimeout(()=>el.classList.remove('show'),3200); }
function tileInfo(i){
  if(!G.explored[i]){ toast('Territorio inexplorado.'); return; }
  const t=G.ter[i], y=tileYield(i,G.human,false), s=G.spec[i], im=G.imp[i], o=G.own[i];
  let h='<b>'+TERRAIN[t].n+'</b>'+(s>=0?' con '+SPECIAL[s].ic+' '+SPECIAL[s].n:'');
  h+='<br><i class=pi-food></i>'+y.f+' <i class=pi-prod></i>'+y.p+' <i class=pi-gold></i>'+y.t;
  const imps=[]; if(im&IMP_ROAD) imps.push('camino'); if(im&IMP_IRR) imps.push('regadío'); if(im&IMP_MINE) imps.push('mina');
  if(imps.length) h+=' · '+imps.join(', ');
  if(o>=0) h+='<br>Territorio '+CIVS[G.players[o].civ].adj;
  if(TERRAIN[t].def>1) h+=' · defensa +'+Math.round((TERRAIN[t].def-1)*100)+' %';
  if(G.vis[i]){ const us=unitsAt(i); if(us.length && us[0].o!==G.human) h+='<br>'+us.length+' unidad(es) '+CIVS[G.players[us[0].o].civ].adj+': '+us.map(u=>UNITS[u.t].n).join(', '); }
  toast(h);
}
function onTileClick(i){
  if(!G.explored[i] && UI.mode!=='goto'){ toast('Territorio inexplorado.'); return; }
  const u=UI.sel;
  if(UI.mode==='goto' && u){
    UI.mode=null;
    if(!canEnter(u.o,i)){ toast(isLand(i)||G.void[i]?'Destino no válido.':'Para viajar por mar necesitas la Navegación (costa) o el Magnetismo (mar abierto).'); draw(); return; }
    u.gt=i; u.fort=0; u.sleep=0;
    const arrived=followGoto(u);
    if(u.gt<0 && !arrived && idx(u.x,u.y)!==i) toast('No se encuentra un camino hasta ahí.');
    afterAction(true); return;
  }
  const c=cityAt(i), mine=unitsAt(i).filter(x=>x.o===G.human);
  if(u && !u.dead){
    const here=idx(u.x,u.y);
    if(i===here){
      if(c && c.o===G.human){ openCity(c); return; }
      if(mine.length>1){ const k=mine.indexOf(u); select(mine[(k+1)%mine.length]); return; }
      return;
    }
    if(neighbors(here).includes(i)){
      if(mine.length && !c){ select(mine[mine.length-1]); return; }
      doMove(u,i); return;
    }
  }
  if(c && c.o===G.human){ openCity(c); return; }
  if(mine.length){ const act=mine.filter(needsOrders); select(act[0]||mine[mine.length-1]); return; }
  if(c){ toast('<b>'+esc(c.name)+'</b> ('+CIVS[G.players[c.o].civ].adj+'), tamaño '+c.size+(G.vis[i]&&unitsAt(i).length?' · defensores: '+unitsAt(i).length:'')); return; }
  tileInfo(i);
}

const _turl={};
function terrURL(i){ const t=G.ter[i]; if(!_turl[t]){ const c=document.createElement('canvas'); c.width=64; c.height=64; const x=c.getContext('2d'); x.save(); x.translate(32,-32); x.rotate(Math.PI/4); x.restore(); x.drawImage(GFX.tile(t,0,0),32,16,64,32,0,0,64,64); const f=GFX.feature(t,0); if(f) x.drawImage(f,16,24,96,96,0,0,64,64); _turl[t]=c.toDataURL(); } return _turl[t]; }
// ---------- ciudad ----------
function turnsFor(c,item,net){ const cost=prodCost(item); if(!cost) return ''; if(net<=0) return '∞'; return Math.max(1,Math.ceil((cost-(c.prod&&item.k===c.prod.k&&item.id===c.prod.id?c.sh:Math.min(c.sh,cost)))/net)); }
function openCity(c){
  const st=cityStats(c), w=st.w;
  const box=foodBox(c.size);
  const cost=prodCost(c.prod);
  let h='<div class="cgrid"><div>';
  // mini mapa de la ciudad
  h+='<div class="cmap">';
  for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){
    const x=c.x+dx, y=c.y+dy;
    if(Math.abs(dx)===2&&Math.abs(dy)===2 || !inMap(x,y)){ h+='<div class="ct off"></div>'; continue; }
    const i=idx(x,y), center=dx===0&&dy===0, worked=w.worked.includes(i)||center;
    const yv=tileYield(i,c.o,center);
    const col=G.explored[i]?'url('+terrURL(i)+') center/cover':'#000';
    h+='<div class="ct'+(worked?' w':'')+(center?' cc':'')+'" style="background:'+col+'">'+(worked?'<span>'+(yv.f?ico('food')+yv.f:'')+'<br>'+(yv.p?ico('prod')+yv.p:'')+'<br>'+(yv.t?ico('gold')+yv.t:'')+'</span>':'')+'</div>';
  }
  h+='</div><p class="dim small">Los ciudadanos trabajan automáticamente las mejores casillas.</p></div><div>';
  h+='<p><i class=pi-happy></i> Tamaño <b>'+c.size+'</b> · '+'<i class=pi-happy></i>'.repeat(Math.min(st.content,12))+'<i class=pi-angry></i>'.repeat(Math.min(st.unhappy,12))+(w.spec?' · '+w.spec+' comerciante(s)':'')+'</p>';
  if(st.disorder) h+='<p class="bad"><i class=pi-angry></i> ¡Desórdenes! La ciudad no produce. Construye un templo o coliseo.</p>';
  const ft = st.foodSurplus>0 ? Math.ceil((box-c.food)/st.foodSurplus)+' turnos para crecer' : st.foodSurplus<0 ? '¡pasando hambre!' : 'estancada';
  h+='<p><i class=pi-food></i> Comida: '+c.food+'/'+box+' <small>('+(st.foodSurplus>=0?'+':'')+st.foodSurplus+' · '+ft+(c.size>=maxSize(c)?' · tamaño máximo sin '+(c.size>=16?'alcantarillado':'acueducto'):'')+')</small></p>';
  h+='<div class="bar"><div style="width:'+Math.min(100,100*c.food/box)+'%;background:#8bc34a"></div></div>';
  h+='<p><i class=pi-prod></i> Producción: <b>'+st.net+'</b>/turno'+(st.upkeep?' <small>(−'+st.upkeep+' mantenimiento de unidades)</small>':'')+'</p>';
  h+='<p><i class=pi-gold></i> Comercio: '+st.trade+(st.corr?' <small>(−'+st.corr+' corrupción)</small>':'')+' → <i class=pi-sci></i> '+st.sci+' · <i class=pi-gold></i> '+st.gold+' · edificios −'+st.bUp+'</p>';
  h+='<hr><p><b>Construyendo:</b> '+(c.prod?prodName(c.prod):'<span class="bad">nada</span>')+'</p>';
  if(c.prod && cost){ h+='<div class="bar"><div style="width:'+Math.min(100,100*c.sh/cost)+'%;background:#ff9800"></div></div><p class="small">'+c.sh+'/'+cost+' · '+turnsFor(c,c.prod,st.net)+' turnos</p>'; const bc=buyCost(c); if(bc>0) h+='<button id="cBuy" '+(G.players[G.human].gold<bc?'disabled':'')+'>Comprar ahora por '+bc+' <i class=pi-gold></i></button>'; }
  h+='</div></div>';
  // lista de producción
  h+='<h3>Elegir producción</h3><div class="plist">';
  const list=buildList(c);
  list.forEach((it,k)=>{
    const cur=c.prod && c.prod.k===it.k && c.prod.id===it.id;
    let name, desc='';
    if(it.k==='u'){ const U=UNITS[it.id]; name='<img class=uspr src="'+GFX.unitURL(it.id,c.o)+'">'+U.n; desc= U.civil ? (U.settle?'Funda ciudades (−1 habitante)':U.work?'Mejora el terreno':'Explora rápido') : '<i class=pi-att></i>'+U.a+' <i class=pi-def></i>'+U.d+' <i class=pi-mov></i>'+U.m; }
    else if(it.k==='b'){ const B=BUILDINGS[it.id]; name='<i class=pi-build></i> '+B.n; desc=B.d+' (−'+B.u+'<i class=pi-gold></i>/t)'; }
    else if(it.k==='w'){ const Wd=WONDERS[it.id]; name='<i class=pi-star></i> '+Wd.n; desc=Wd.d; }
    else { name='<i class=pi-gold></i> Comercio'; desc='Convierte la producción en oro'; }
    const tt=it.k==='g'?'':turnsFor(c,it,st.net)+' t.';
    h+='<button class="pitem'+(cur?' cur':'')+(it.k==='w'?' wonder':'')+'" data-k="'+k+'"><span>'+name+'</span><small>'+desc+'</small><em>'+(prodCost(it)||'')+(tt?' · '+tt:'')+'</em></button>';
  });
  h+='</div>';
  const bl=Object.keys(c.b).map(k=>BUILDINGS[k].n);
  const wl=WND_KEYS.filter(k=>G.wonders[k]===c.id).map(k=>'<i class=pi-star></i> '+WONDERS[k].n);
  if(c.tr && c.tr.length) h+='<h3>Rutas comerciales</h3><p>'+c.tr.map(([cid,v])=>{ const o=G.cities.find(x=>x.id===cid); return o?esc(o.name)+' (+'+v+' '+ico('gold')+')':''; }).filter(Boolean).join(', ')+'</p>';
  h+='<h3>Edificios</h3><p>'+(c.cap?'<i class=pi-star></i> Palacio (capital), ':'')+([...bl,...wl].join(', ')||'<span class="dim">ninguno</span>')+'</p>';
  const us=unitsAt(idx(c.x,c.y)).filter(u=>u.o===G.human);
  if(us.length){ h+='<h3>Unidades en la ciudad</h3><div class="ulist">'; us.forEach((u,k)=>{ h+='<button data-u="'+k+'"><img class=uspr src="'+GFX.unitURL(u.t,u.o)+'">'+UNITS[u.t].n+(u.fort?' <i class=pi-def></i>':'')+(u.sleep?' ':'')+'</button>'; }); h+='</div>'; }
  openModal(esc(c.name)+(c.cap?' <i class=pi-star></i>':''), h, {wide:true});
  $('#mBody').querySelectorAll('.pitem').forEach(b=>b.onclick=()=>{ const it=list[+b.dataset.k]; c.prod={k:it.k,id:it.id}; openCity(c); });
  const bb=$('#cBuy'); if(bb) bb.onclick=()=>{ if(buyItem(c)){ toast('Comprado. Estará listo el próximo turno.'); } openCity(c); };
  $('#mBody').querySelectorAll('.ulist button').forEach(b=>b.onclick=()=>{ const u=us[+b.dataset.u]; u.fort=0; u.sleep=0; closeModal(); select(u); });
}

// ---------- ciencia y gobierno ----------
function openTech(){
  const p=G.human, P=G.players[p], sum=empireSummary(p);
  const av=availableTechs(p), cost=techCost(p);
  let h='';
  if(P.research>=0) h+='<p>Investigando <b>'+TECHS[P.research].n+'</b>: '+P.sci+'/'+cost+' <small>(+'+sum.sci+' por turno)</small></p><div class="bar"><div style="width:'+Math.min(100,100*P.sci/cost)+'%;background:#42a5f5"></div></div>';
  h+='<h3>Elige qué investigar</h3><div class="plist">';
  if(!av.length) h+='<p>Has descubierto todas las tecnologías. Ahora investigas tecnologías futuras (+5 puntos cada una).</p>';
  av.forEach(ti=>{ const u=techUnlocks(TECHS[ti].id); h+='<button class="pitem'+(P.research===ti?' cur':'')+'" data-t="'+ti+'"><span><i class=pi-sci></i> '+TECHS[ti].n+'</span><small>'+esc(u.length?'Permite: '+u.join(', '):'Abre nuevas tecnologías')+'</small></button>'; });
  h+='</div>';
  const gmax=GOVS[P.gov].sciMax;
  h+='<h3>Reparto del comercio</h3><p>Ciencia <b id="rv">'+P.rate+'</b> % · Oro <b id="gv">'+(100-P.rate)+'</b> % <small>(máximo con '+GOVS[P.gov].n+': '+gmax+' %)</small></p><input type="range" id="rate" min="0" max="'+gmax+'" step="10" value="'+Math.min(P.rate,gmax)+'">';
  h+='<p class="small">Ingresos: '+sum.gold+' <i class=pi-gold></i> · mantenimiento de edificios: −'+sum.bUp+' <i class=pi-gold></i></p>';
  h+='<h3>Gobierno</h3><p>Actual: <b>'+GOVS[P.gov].n+'</b>'+(P.gov==='anarquia'?' ('+P.anarchy+' turnos)':'')+'</p><div class="ulist">';
  const govInfo={despotismo:'−1 en casillas que producen más de 2. Ley marcial.',monarquia:'Sin penalización. Ley marcial. Corrupción media.',republica:'+1 comercio por casilla con comercio. Todas las unidades cuestan mantenimiento.',democracia:'Como la república, con corrupción mínima y más ciencia.'};
  for(const g of ['despotismo','monarquia','republica','democracia']){ if(!hasTech(p,GOVS[g].t)) continue; h+='<button data-g="'+g+'" '+(P.gov===g||P.gov==='anarquia'?'disabled':'')+' title="'+esc(govInfo[g])+'">'+GOVS[g].n+'</button>'; }
  h+='</div><p class="small dim">Cambiar de gobierno provoca 2 turnos de anarquía (sin ciencia).<br>'+Object.entries(govInfo).map(([k,v])=>'<b>'+GOVS[k].n+'</b>: '+v).join('<br>')+'</p>';
  const known=TECHS.filter((t,i)=>P.techs[i]).map(t=>t.n);
  h+='<h3>Tecnologías conocidas ('+known.length+'/'+TECHS.length+')</h3><p class="small">'+(known.join(', ')||'ninguna')+'</p>';
  openModal('<i class=pi-sci></i> Ciencia y gobierno',h,{wide:true});
  $('#mBody').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ const ti=+b.dataset.t; if(P.research!==ti && P.research>=0) P.sci=Math.floor(P.sci*0.5); P.research=ti; closeModal(); });
  $('#rate').oninput=e=>{ P.rate=+e.target.value; $('#rv').textContent=P.rate; $('#gv').textContent=100-P.rate; refresh(); };
  $('#mBody').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ const g=b.dataset.g; askYes('¿Iniciar una revolución para adoptar la '+GOVS[g].n+'?',()=>{ setGovernment(p,g); openTech(); }); });
}
function openCities(){
  const cs=G.cities.filter(c=>c.o===G.human);
  let h='<table class="tbl"><tr><th>Ciudad</th><th><i class=pi-happy></i></th><th><i class=pi-food></i></th><th><i class=pi-prod></i></th><th><i class=pi-sci></i></th><th>Construye</th></tr>';
  G.taken=null;
  cs.forEach((c,k)=>{ const st=cityStats(c); h+='<tr data-c="'+k+'"><td>'+(c.cap?'<i class=pi-star></i> ':'')+esc(c.name)+(st.disorder?' <i class=pi-angry></i>':'')+'</td><td>'+c.size+'</td><td>'+(st.foodSurplus>=0?'+':'')+st.foodSurplus+'</td><td>'+st.net+'</td><td>'+st.sci+'</td><td>'+(c.prod?prodName(c.prod)+' <small>('+turnsFor(c,c.prod,st.net)+')</small>':'<b class="bad">—</b>')+'</td></tr>'; });
  h+='</table>';
  if(!cs.length) h='<p>Aún no tienes ciudades. Usa un colono y pulsa «Fundar ciudad».</p>';
  const ws=WND_KEYS.map(k=>{ const cid=G.wonders[k]; const c=cid!=null?G.cities.find(x=>x.id===cid):null; return '<li>'+WONDERS[k].n+': '+(cid==null?'<span class="dim">sin construir</span>':c?esc(c.name)+' ('+CIVS[G.players[c.o].civ].adj+')':'<span class="dim">destruida</span>')+'</li>'; }).join('');
  h+='<h3>Maravillas del mundo</h3><ul class="small">'+ws+'</ul>';
  openModal('<i class=pi-build></i> Tus ciudades',h,{wide:true});
  $('#mBody').querySelectorAll('tr[data-c]').forEach(r=>r.onclick=()=>{ const c=cs[+r.dataset.c]; centerOn(c.x,c.y); openCity(c); });
}
function scoreTable(){
  let h='<table class="tbl"><tr><th>Civilización</th><th>Ciudades</th><th>Puntos</th></tr>';
  G.players.forEach((P,i)=>{ if(i!==G.human && !G.met[G.human][i] && !G.over) return; h+='<tr><td><span class="dot" style="background:'+civCol(i)+'"></span>'+civName(i)+(i===G.human?' (tú)':'')+(P.alive?'':' ☠️')+'</td><td>'+G.cities.filter(c=>c.o===i).length+'</td><td>'+score(i)+'</td></tr>'; });
  return h+'</table>';
}
function openDiplo(){
  const h0=G.human; ensureAtt();
  let h='<p class="small dim">Puntuación: habitantes + 2 por tecnología + 10 por maravilla.</p>'+scoreTable()+'<h3>Relaciones</h3>';
  let any=false;
  G.players.forEach((P,i)=>{
    if(i===h0 || !P.alive || P.barb || !G.met[h0][i]) return;
    any=true;
    const rel=G.rel[h0][i], mp=militaryPower(i), hp=militaryPower(h0);
    const strength = mp>hp*1.5?'mucho más fuerte que tú': mp>hp*1.1?'más fuerte que tú': mp<hp*0.6?'mucho más débil que tú': mp<hp*0.9?'más débil que tú':'parecido al tuyo';
    const st = rel===1?'<span class="bad">En guerra</span>' : rel===2?'<span class="ok">Aliados</span>' : '<span class="ok">En paz</span>';
    h+='<div class="drow"><span class="dot" style="background:'+civCol(i)+'"></span><b>'+civName(i)+'</b>'+(P.ai?'':' <small>(jugador: '+esc(P.name||'humano')+')</small>')+' · '+st;
    h+='<br><small>Ejército '+strength+' · '+GOVS[P.gov].n+(P.ai?' · actitud '+moodTxt(attitude(i,h0)):'')+' · oro: '+P.gold+'</small><div class="ulist" style="margin-top:6px">';
    if(rel===1) h+='<button data-a="peace" data-c="'+i+'">Proponer la paz</button>';
    else { h+='<button data-a="war" data-c="'+i+'" class="danger">Declarar la guerra</button>';
      if(rel===0) h+='<button data-a="ally" data-c="'+i+'">Proponer alianza</button>'; else h+='<button data-a="unally" data-c="'+i+'">Romper la alianza</button>'; }
    if(P.ai && rel!==1){ h+='<button data-a="trade" data-c="'+i+'">Intercambiar tecnologías</button><button data-a="buy" data-c="'+i+'">Comprar tecnología</button><button data-a="tribute" data-c="'+i+'">Exigir tributo</button><button data-a="gift" data-c="'+i+'">Regalar 50 de oro</button>'; }
    h+='</div></div>';
  });
  if(!any) h+='<p>Aún no has contactado con ninguna civilización. ¡Explora!</p>';
  openModal('<i class=pi-peace></i> Diplomacia',h,{wide:true});
  $('#mBody').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
    const o=+b.dataset.c, act=b.dataset.a, P=G.players[o];
    if(act==='war') askYes('¿Declarar la guerra a los '+civName(o)+'?'+(G.rel[h0][o]===2?' Romperás vuestra alianza.':''),()=>{ declareWar(h0,o); openDiplo(); });
    else if(act==='peace'){
      if(!P.ai){ (UI.ppop[o]=UI.ppop[o]||[]).push({title:'Propuesta de paz',html:'Los <b>'+esc(civName(h0))+'</b> ('+esc(G.players[h0].name||'')+') te proponen la paz.',buttons:[{t:'Aceptar',f:()=>makePeace(h0,o)},{t:'Rechazar',f:()=>{}}]}); toast('Propuesta enviada: '+esc(P.name||civName(o))+' la verá en su turno.'); }
      else if(proposePeace(h0,o)){ makePeace(h0,o); toast('Los '+civName(o)+' aceptan la paz.'); } else { G.peaceT[h0][o]=Math.max(G.peaceT[h0][o],G.turn-4); toast('Los '+civName(o)+' rechazan la paz por ahora.'); }
      openDiplo(); }
    else if(act==='ally'){
      if(!P.ai){ (UI.ppop[o]=UI.ppop[o]||[]).push({title:'Propuesta de alianza',html:'Los <b>'+esc(civName(h0))+'</b> te proponen una alianza.',buttons:[{t:'Aceptar',f:()=>makeAlliance(h0,o)},{t:'Rechazar',f:()=>{}}]}); toast('Propuesta enviada.'); }
      else if(proposeAlliance(h0,o)){ makeAlliance(h0,o); toast('¡Los '+civName(o)+' aceptan la alianza!'); } else toast('Los '+civName(o)+' no quieren aliarse contigo por ahora.');
      openDiplo(); }
    else if(act==='unally') askYes('¿Romper la alianza con los '+civName(o)+'?',()=>{ breakAlliance(h0,o); G.rel[h0][o]=G.rel[o][h0]=0; openDiplo(); });
    else if(act==='tribute'){ const got=demandTribute(h0,o); toast(got?'Los '+civName(o)+' pagan '+got+' de oro.':'Los '+civName(o)+' se niegan a pagar.'); openDiplo(); }
    else if(act==='gift'){ if(giveGold(h0,o,50)) toast('Los '+civName(o)+' agradecen tu regalo.'); else toast('No tienes oro suficiente.'); openDiplo(); }
    else if(act==='trade' || act==='buy') openTechDeal(o, act);
  });
}
function openTechDeal(o, mode){
  const h0=G.human, A=G.players[h0], B=G.players[o];
  const mine=[], theirs=[];
  TECHS.forEach((t,ti)=>{ if(A.techs[ti]&&!B.techs[ti]) mine.push(ti); if(B.techs[ti]&&!A.techs[ti]) theirs.push(ti); });
  if(!theirs.length){ toast('Los '+civName(o)+' no conocen nada que tú no sepas.'); return; }
  const opt=l=>l.map(ti=>'<option value="'+ti+'">'+TECHS[ti].n+'</option>').join('');
  let h='';
  if(mode==='trade'){
    if(!mine.length){ toast('No conoces ninguna tecnología que ellos no tengan.'); return; }
    h='<p>Ofreces: <select id="tGive">'+opt(mine)+'</select></p><p>A cambio de: <select id="tGet">'+opt(theirs)+'</select></p><p class="small dim">Aceptarán si el intercambio les parece justo y su actitud hacia ti no es hostil.</p>';
  } else h='<p>Comprar: <select id="tGet">'+opt(theirs)+'</select></p><p id="tPrice"></p>';
  openModal(mode==='trade'?'Intercambio de tecnologías':'Comprar tecnología',h,{buttons:[{t:mode==='trade'?'Proponer':'Comprar',f:()=>{
    const get=+$('#tGet').value;
    if(mode==='trade'){ const give=+$('#tGive').value; if(tradeTech(h0,o,give,get)) HOOK.popup('Intercambio aceptado','Ahora conoces <b>'+TECHS[get].n+'</b>.'+(ENCICLO.tech[TECHS[get].id]?'<p class="hist">📜 '+ENCICLO.tech[TECHS[get].id]+'</p>':'')); else toast('Los '+civName(o)+' rechazan el intercambio.'); }
    else { const pr=techPrice(h0,get); if(buyTech(h0,o,get)) HOOK.popup('Tecnología comprada','Has pagado '+pr+' de oro por <b>'+TECHS[get].n+'</b>.'); else toast(A.gold<pr?'No tienes oro suficiente ('+pr+').':'Los '+civName(o)+' no quieren venderla.'); }
    refresh(); }},{t:'Cancelar',f:()=>{}}]});
  if(mode==='buy'){ const upd=()=>{ $('#tPrice').innerHTML='Precio: <b>'+techPrice(h0,+$('#tGet').value)+'</b> de oro (tienes '+A.gold+').'; }; upd(); $('#tGet').onchange=upd; }
}
// ---------- enciclopedia ----------
function openEnciclo(tab, key){
  tab=tab||'tech';
  const tabs=[['civ','Pueblos'],['tech','Tecnologías'],['wonder','Maravillas'],['gov','Gobiernos']];
  let h='<div class="ulist">'+tabs.map(([k,n])=>'<button data-tab="'+k+'" class="'+(k===tab?'cur':'')+'">'+n+'</button>').join('')+'</div>';
  let items=[];
  if(tab==='civ') items=CIVS.map((c,i)=>[String(i),c.n]).filter(([i])=>ENCICLO.civ[+i]);
  if(tab==='tech') items=TECHS.map(t=>[t.id,t.n]);
  if(tab==='wonder') items=WND_KEYS.map(k=>[k,WONDERS[k].n]);
  if(tab==='gov') items=Object.keys(ENCICLO.gov).map(k=>[k,GOVS[k].n]);
  if(key==null) key=items[0][0];
  const name=(items.find(i=>i[0]===key)||items[0])[1];
  const text = tab==='civ' ? ENCICLO.civ[+key] : ENCICLO[tab][key];
  let extra='';
  if(tab==='tech'){ const t=TECHS[TECH_IDX[key]]; const u=techUnlocks(key); extra='<p class="small">Requiere: '+(t.pre.map(p=>TECHS[TECH_IDX[p]].n).join(', ')||'nada')+'<br>Permite: '+(u.join(', ')||'—')+(G?'<br>'+(G.players[G.human].techs[TECH_IDX[key]]?'<span class="ok">Ya la conoces.</span>':''):'')+'</p>'; }
  if(tab==='wonder') extra='<p class="small">Efecto en el juego: '+WONDERS[key].d+'</p>';
  h+='<div class="enc"><div class="enclist">'+items.map(([k,n])=>'<button data-k="'+k+'" class="'+(k===key?'cur':'')+'">'+esc(n)+'</button>').join('')+'</div><div class="enctext"><h3>'+esc(name)+'</h3><p>'+esc(text||'')+'</p>'+extra+'</div></div>';
  openModal('📖 Enciclopedia histórica',h,{wide:true});
  $('#mBody').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>openEnciclo(b.dataset.tab));
  $('#mBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>openEnciclo(tab,b.dataset.k));
}
// ---------- objetivos ----------
function openObjectives(){
  const p=G.human, req=CFG.objetivosObligatorios||[], P=G.players[p];
  let h='<p class="small">Los objetivos marcados con ★ son los que tu profesor ha fijado para completar la actividad.</p><ul class="objs">';
  for(const o of OBJETIVOS){ const d=objDone(p,o.id); h+='<li class="'+(d?'done':'')+'">'+(d?'✔':'○')+' '+(req.includes(o.id)?'★ ':'')+esc(o.n)+'</li>'; }
  h+='</ul><p>Preguntas de historia: <b>'+(P.qOk||0)+'</b> acertadas de '+(P.qTot||0)+'.</p>';
  openModal('🎯 Objetivos',h);
}
// ---------- acontecimientos con preguntas ----------
const EVENT_INTRO=['Un cronista de tu corte quiere poner a prueba tus conocimientos.','Los sabios de la biblioteca te plantean una cuestión.','Unos viajeros llegan a tu capital con noticias de otras tierras.','El consejo del reino debate sobre el pasado.','Un maestro de tu reino busca a alguien que sepa la respuesta.'];
function askQuestion(after){
  const p=G.human, qi=pickQuestion(p), Q=PREGUNTAS[qi];
  const opts=Q.o.map((t,k)=>({t,k})); for(let i=opts.length-1;i>0;i--){ const j=ri(i+1); [opts[i],opts[j]]=[opts[j],opts[i]]; }
  let h='<p class="dim"><i>'+EVENT_INTRO[ri(EVENT_INTRO.length)]+'</i></p><p class="q">'+esc(Q.q)+'</p><div class="qopts">'+opts.map((o,k)=>'<button data-k="'+o.k+'">'+'ABCD'[k]+') '+esc(o.t)+'</button>').join('')+'</div><p class="small dim">Si aciertas, tu civilización recibirá una recompensa.</p>';
  openModal('📜 Acontecimiento histórico',h,{noClose:true});
  $('#mBody').querySelectorAll('.qopts button').forEach(b=>b.onclick=()=>{
    const k=+b.dataset.k, ok=k===0, reward=answerQuestion(p,qi,ok);
    if(p===scormPlayer()) SCORM.interaction('pregunta_'+(qi+1), Q.o[k].slice(0,250), Q.o[0].slice(0,250), ok);
    const res='<p class="'+(ok?'ok':'bad')+'"><b>'+(ok?'¡Correcto!':'No es correcto.')+'</b>'+(ok?' Recompensa: '+reward+'.':' La respuesta era: <b>'+esc(Q.o[0])+'</b>.')+'</p><p class="hist">📜 '+esc(Q.x)+'</p>';
    UI.modalOpen=false; openModal('📜 Acontecimiento histórico','<p class="q">'+esc(Q.q)+'</p>'+res,{buttons:[{t:'Continuar',f:()=>{ refresh(); if(after) after(); }}]});
    checkNewObjectives();
  });
}
function checkNewObjectives(silent){
  const nw=checkObjectives(G.human);
  if(silent) return;
  for(const o of nw){ HOOK.log('🎯 Objetivo cumplido: '+o.n+'.'); toast('🎯 Objetivo cumplido: <b>'+esc(o.n)+'</b>'); }
  if(nw.length) saveGame();
}

function openMenu(){
  let h='<div class="mlist">';
  h+='<button id="mEnc">📖 Enciclopedia histórica</button>';
  h+='<button id="mObj">🎯 Objetivos</button>';
  h+='<button id="mSave">Guardar ahora</button>';
  h+='<button id="mExport">Exportar partida (código)</button>';
  h+='<button id="mImport">Importar partida (código)</button>';
  h+='<button id="mHelp">Cómo se juega</button>';
  h+='<button id="mLog">Mensajes recientes</button>';
  h+='<button id="mNew" class="danger">Nueva partida</button>';
  h+='</div><p class="small dim">La partida se guarda sola al final de cada turno'+(SCORM.ok?' en Moodle':' en este navegador')+'.</p>';
  openModal('☰ Menú',h);
  $('#mEnc').onclick=()=>openEnciclo();
  $('#mObj').onclick=()=>openObjectives();
  $('#mSave').onclick=()=>{ saveGame(); toast('Partida guardada.'); closeModal(); };
  $('#mExport').onclick=()=>openExport('Exportar partida','<p>Copia este código (o descarga el archivo) y guárdalo. Podrás cargarlo en otro equipo con «Importar partida».</p>');
  $('#mImport').onclick=()=>openImport();
  $('#mHelp').onclick=()=>openHelp();
  $('#mLog').onclick=()=>{ openModal('Mensajes', G.logs.slice().reverse().map(l=>'<p class="small"><b>T'+l.t+'</b> '+emo(esc(l.txt))+'</p>').join('')||'<p>Sin mensajes.</p>'); };
  $('#mNew').onclick=()=>{ askYes('Se perderá la partida actual. ¿Empezar una nueva?',()=>{ clearSaved(); location.reload(); }); };
}
function packExport(){ return 'B'+G.turn+'|'+LZString.compressToBase64(serialize()); }
function openExport(title,intro,buttons){
  const code=packExport();
  openModal(title, intro+'<textarea id="code" readonly>'+esc(code)+'</textarea><div class="ulist"><button id="copy">Copiar el código</button><button id="dl">Descargar archivo</button></div>',{buttons});
  $('#copy').onclick=()=>{ const t=$('#code'); t.select(); try{ navigator.clipboard.writeText(t.value).then(()=>toast('Código copiado.'),()=>{ document.execCommand('copy'); toast('Código copiado.'); }); }catch(e){ try{ document.execCommand('copy'); toast('Código copiado.'); }catch(e2){ toast('Selecciona el texto y cópialo.'); } } };
  $('#dl').onclick=()=>{ try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'})); a.download='partida-turno-'+G.turn+'.txt'; document.body.appendChild(a); a.click(); a.remove(); }catch(e){ toast('Este navegador no permite descargar; copia el código.'); } };
}
function openImport(){
  openModal('Importar partida','<p>Pega el código de la partida o elige el archivo que te han pasado.</p><textarea id="code"></textarea><p><input type="file" id="file" accept=".txt,text/plain"></p><button id="imp">Cargar la partida</button>');
  $('#file').onchange=e=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ $('#code').value=String(r.result).trim(); }; r.readAsText(f); };
  $('#imp').onclick=()=>{ const d=unpackSave($('#code').value.trim()); if(!d){ toast('Código no válido.'); return; }
    try{ deserialize(d.json); closeModal(); if(!UI.canvas) boot(); showHandoff(G.human,()=>startPlayerTurn(true)); }catch(e){ console.error(e); toast('No se ha podido cargar.'); } };
}
function openHelp(){
  openModal('Cómo se juega',`
<p><b>Objetivo:</b> guía a tu civilización desde la Edad Antigua hasta la era espacial. Ganas si conquistas a todos los rivales o si completas el <b>Proyecto Estelar</b>. No hay límite de turnos: la partida dura lo que tú quieras.</p>
<h3>Novedades</h3>
<p><b>Ríos:</b> dan +1 de comercio, mejoran la defensa y permiten el regadío.<br>
<b>Barcos:</b> trirremes, carabelas, fragatas, destructores y acorazados se construyen en ciudades costeras y combaten en el mar.<br>
<b>Caravanas:</b> llévalas a una ciudad lejana (8 casillas o más) para abrir una ruta comercial, o a una ciudad tuya que construya una maravilla para acelerarla.<br>
<b>Bárbaros:</b> hordas que aparecen cerca de las ciudades y atacan a todos.<br>
<b>Diplomacia:</b> paz, guerra, alianzas, intercambio y compra de tecnologías, tributos y regalos.<br>
<b>Acontecimientos históricos:</b> cada pocos turnos aparece una pregunta de historia; si aciertas, recibes oro o ciencia.<br>
<b>Enciclopedia</b> (📖) y <b>Objetivos</b> (🎯) en la barra superior.</p>
<h3>Varios jugadores</h3>
<p><b>Por turnos:</b> todos en el mismo equipo; entre turnos aparece una pantalla para pasar el dispositivo.<br><b>Por correspondencia:</b> al terminar tu turno se genera un código (o un archivo) que le pasas al siguiente jugador, por ejemplo en un foro de Moodle; él lo carga con «Importar partida».</p>
<h3>Mares y continentes</h3>
<p>Con <b>Navegación</b> tus unidades pueden embarcar y moverse por las aguas de la costa; con <b>Magnetismo</b>, cruzar el mar abierto. Una unidad embarcada se defiende mal y no puede atacar.</p>
<h3>Primeros pasos</h3>
<p>1. Selecciona un <b>colono</b> y pulsa <b>Fundar ciudad</b>. 2. Abre la ciudad (tócala) y elige qué construir. 3. Pulsa <i class=pi-sci></i> para elegir qué investigar. 4. Explora con el explorador 🧭. 5. Pulsa <b>Fin del turno</b>.</p>
<h3>Ciudades</h3>
<p>Crecen con comida <i class=pi-food></i>, construyen con producción <i class=pi-prod></i> y generan comercio <i class=pi-gold></i>, que se reparte entre ciencia y oro. Si hay más ciudadanos <i class=pi-angry></i> que <i class=pi-happy></i>, se producen desórdenes: construye templos y coliseos. Sin acueducto no pasan de 8 habitantes.</p>
<h3>Unidades</h3>
<p><i class=pi-att></i> ataque, <i class=pi-def></i> defensa, <i class=pi-mov></i> movimiento. Las colinas, montañas, bosques, murallas y fortificarse mejoran la defensa. Los piqueros duplican su defensa contra unidades a caballo. Las unidades veteranas (<i class=pi-star></i>) son un 50 % más fuertes.</p>
<p>Los <b>trabajadores</b> construyen caminos (más comercio y movimiento rápido), regadíos (+comida) y minas (+producción). Con «Automático» trabajan solos.</p>
<h3>Controles</h3>
<p>Toca una unidad para seleccionarla y una casilla vecina para moverla o atacar. «Ir a…» envía la unidad lejos. Arrastra para mover el mapa; pellizca o usa +/− para el zoom.<br>
Teclado: flechas o teclado numérico para mover, <kbd>Intro</kbd> fin de turno, <kbd>Espacio</kbd> pasar, <kbd>F</kbd> fortificar, <kbd>B</kbd> fundar, <kbd>R</kbd> camino, <kbd>I</kbd> regadío, <kbd>M</kbd> mina, <kbd>A</kbd> automático, <kbd>G</kbd> ir a, <kbd>W</kbd> esperar, <kbd>C</kbd> centrar.</p>
<h3>Diplomacia</h3>
<p>Empiezas en paz con todos. Las civilizaciones pueden declararte la guerra si te ven débil. En <i class=pi-peace></i> puedes declarar la guerra o proponer la paz.</p>`,{wide:true});
}

// ---------- turnos ----------
function doEndTurn(){
  if(UI.busy || UI.modalOpen || !G) return;
  if(G.over){ toast('La partida ha terminado. Puedes empezar otra desde el menú ☰.'); return; }
  skipAnim();
  UI.sel=null; UI.mode=null; UI.waitList=[];
  const multi=humanList().length>1;
  const nxt=nextHumanInRound();
  if(nxt>=0){ // turno del siguiente jugador humano de esta ronda
    switchHuman(nxt); saveGame();
    if(G.mm==='corr') return showCorrespondence(nxt);
    return showHandoff(nxt,()=>startPlayerTurn(true));
  }
  UI.busy=true;
  $('#busy').classList.remove('hidden');
  setTimeout(()=>{
    try{ endTurn(); }catch(e){ console.error(e); }
    $('#busy').classList.add('hidden');
    if(multi){ ANIM.q=[]; ANIM.i=0; UI.busy=false; saveGame(); if(G.mm==='corr') return showCorrespondence(G.human); return showHandoff(G.human,()=>startPlayerTurn(true)); }
    const go=()=>{ UI.busy=false; startPlayerTurn(false); };
    if(animating()){ toast('Movimientos de las demás civilizaciones… (toca el mapa para saltar)'); draw(); ANIM.onDone=go; }
    else go();
  },40);
}
function playerLabel(p){ const P=G.players[p]; return (P.name?esc(P.name)+' — ':'')+civName(p); }
// pantalla de cambio de jugador: oculta el mapa hasta que el siguiente pulsa el botón
function showHandoff(p,cb){
  if(humanList().length<=1){ cb(); return; }
  const o=$('#handoff'); o.classList.remove('hidden');
  o.innerHTML='<div class="hbox"><div class="dot big" style="background:'+civCol(p)+'"></div><h2>Turno de '+playerLabel(p)+'</h2><p>'+yearOf(G.turn)+' · turno '+G.turn+'</p><p class="small">Los demás jugadores no deben mirar la pantalla.</p><button class="big" id="hgo">Empezar mi turno</button></div>';
  $('#hgo').onclick=()=>{ o.classList.add('hidden'); cb(); };
}
// partida por correspondencia: el turno se pasa como código
function showCorrespondence(p){
  const o=$('#handoff'); o.classList.remove('hidden'); o.innerHTML='<div class="hbox"><h2>Turno terminado</h2><p>Siguiente: '+playerLabel(p)+'</p></div>';
  openExport('Turno terminado','<p>Ahora le toca a <b>'+playerLabel(p)+'</b>. Pásale este código (por ejemplo, en el foro de Moodle): lo cargará con <b>Menú › Importar partida</b>.</p>',[{t:'Seguir jugando en este equipo',f:()=>{ $('#handoff').classList.add('hidden'); showHandoff(p,()=>startPlayerTurn(true)); }},{t:'Salir',f:()=>{ $('#handoff').classList.remove('hidden'); $('#handoff').innerHTML='<div class="hbox"><h2>Turno enviado</h2><p>Esperando a '+playerLabel(p)+'.</p><p class="small">Cuando te devuelvan el código, cárgalo con «Importar partida».</p><button class="big" id="himp">Importar partida</button></div>'; $('#himp').onclick=()=>{ $('#handoff').classList.add('hidden'); openImport(); }; }}]);
}
function startPlayerTurn(first){
  rebuildIndex(); updateVisibility();
  const h=G.human;
  // mensajes y peticiones guardados para este jugador
  for(const [t,x,y] of (UI.plog[h]||[])) HOOK.log(t,x,y); UI.plog[h]=[];
  for(const it of (UI.ppop[h]||[])) UI.popups.push(it); UI.ppop[h]=[];
  // órdenes pendientes
  for(const u of G.units.slice()){
    if(u.o!==h || u.dead) continue;
    if(u.auto && !u.task) aiWorker(u,new Set());
    else if(u.gt>=0) followGoto(u);
  }
  for(const u of G.units) if(u.o===h && (u.sleep) && G.units.some(e=>e.o!==h && atWar(h,e.o) && dist(e.x,e.y,u.x,u.y)<=2)) u.sleep=0;
  updateVisibility();
  for(const c of G.cities) if(c.o===h && !c.prod) HOOK.cityDone(c);
  checkNewObjectives(G.turn===(G.startTurn||1));
  if(questionDue(h)){ UI.questionPending=true; scheduleQuestion(h); }
  saveGame();
  if(first){ const f=G.cities.find(c=>c.o===h&&c.cap)||G.units.find(u=>u.o===h)||G.cities.find(c=>c.o===h); if(f) centerOn(f.x,f.y); }
  selectNext();
  refresh();
  if(!UI.modalOpen) nextPopup();
}

// ---------- entrada ----------
function tileFromEvent(e){
  const r=UI.canvas.getBoundingClientRect(), tw=TW(), th=tw/2;
  const a=(e.clientX-r.left+UI.camX-G.H*tw/2)/(tw/2), b=(e.clientY-r.top+UI.camY)/(th/2);
  const x=Math.floor((a+b)/2), y=Math.floor((b-a)/2);
  return inMap(x,y) ? idx(x,y) : -1;
}
function setupInput(){
  const cv=UI.canvas;
  let drag=null, pinch=null;
  cv.addEventListener('pointerdown',e=>{
    cv.setPointerCapture(e.pointerId);
    UI.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(UI.pointers.size===2){ const [a,b]=[...UI.pointers.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y), z:UI.zoom}; drag=null; }
    else drag={x:e.clientX,y:e.clientY,cx:UI.camX,cy:UI.camY,moved:false};
  });
  cv.addEventListener('pointermove',e=>{
    if(!UI.pointers.has(e.pointerId)) return;
    UI.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch && UI.pointers.size===2){ const [a,b]=[...UI.pointers.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); const r=cv.getBoundingClientRect(); setZoom(pinch.z*d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top); return; }
    if(drag){ const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>8) drag.moved=true; if(drag.moved){ UI.camX=drag.cx-dx; UI.camY=drag.cy-dy; clampCam(); draw(); } }
  });
  const up=e=>{
    UI.pointers.delete(e.pointerId);
    if(pinch){ if(UI.pointers.size<2) pinch=null; drag=null; return; }
    if(drag && !drag.moved && e.type==='pointerup'){ if(animating() && UI.busy){ skipAnim(); drag=null; return; } const i=tileFromEvent(e); if(i>=0 && !UI.busy) onTileClick(i); }
    drag=null;
  };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{ e.preventDefault(); const r=cv.getBoundingClientRect(); setZoom(UI.zoom*(e.deltaY<0?1.12:1/1.12), e.clientX-r.left, e.clientY-r.top); },{passive:false});
  cv.addEventListener('contextmenu',e=>{ e.preventDefault(); const i=tileFromEvent(e); if(i>=0) tileInfo(i); });
  UI.mini.addEventListener('click',e=>{ const r=UI.mini.getBoundingClientRect(), g=miniGeom(); const mx=(e.clientX-r.left)*(UI.mini.width/r.width), my=(e.clientY-r.top)*(UI.mini.height/r.height); const k=g.s/(TW()/2); UI.camX=(mx-g.ox)/k-viewW()/2; UI.camY=(my-g.oy)/k-viewH()/2; clampCam(); draw(); });
  $('#zin').onclick=()=>setZoom(UI.zoom*1.25); $('#zout').onclick=()=>setZoom(UI.zoom/1.25);
  $('#bEnd').onclick=doEndTurn;
  $('#bTech').onclick=openTech; $('#bCities').onclick=openCities; $('#bDiplo').onclick=openDiplo; $('#bMenu').onclick=openMenu; $('#bEnc').onclick=()=>openEnciclo(); $('#bObj').onclick=openObjectives;
  $('#sSci').onclick=openTech; $('#sGold').onclick=openTech; $('#sGov').onclick=openTech;
  $('#mClose').onclick=closeModal;
  window.addEventListener('resize',resize);
  document.addEventListener('keydown',e=>{
    if(!G || e.target.tagName==='TEXTAREA' || e.target.tagName==='INPUT') return;
    if(UI.modalOpen){ if(e.key==='Escape') closeModal(); return; }
    const k=e.key, u=UI.sel;
    const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],'8':[0,-1],'2':[0,1],'4':[-1,0],'6':[1,0],'7':[-1,-1],'9':[1,-1],'1':[-1,1],'3':[1,1],Home:[-1,-1],PageUp:[1,-1],End:[-1,1],PageDown:[1,1]};
    if(dirs[k] && u){ e.preventDefault(); moveSel(...dirs[k]); return; }
    if(k==='Enter'){ e.preventDefault(); doEndTurn(); return; }
    if(k==='Escape'){ UI.mode=null; draw(); return; }
    if(!u) { if(k==='c'||k==='C'){ const c=G.cities.find(c=>c.o===G.human); if(c){centerOn(c.x,c.y);draw();} } return; }
    const K=k.toLowerCase();
    if(K===' '){ e.preventDefault(); u.mv=0; afterAction(true); }
    else if(K==='f' && !UNITS[u.t].civil){ u.fort=1; afterAction(true); }
    else if(K==='s'){ u.sleep=1; afterAction(true); }
    else if(K==='b' && UNITS[u.t].settle) doFound(u);
    else if(K==='r') doWork(u,'road');
    else if(K==='i') doWork(u,'irr');
    else if(K==='m') doWork(u,'mine');
    else if(K==='a' && UNITS[u.t].work){ u.auto=1; aiWorker(u,new Set()); afterAction(true); }
    else if(K==='g'){ UI.mode='goto'; draw(); }
    else if(K==='w'){ UI.waitList.push(u); selectNext(u); }
    else if(K==='c'){ centerOn(u.x,u.y); draw(); }
  });
  setInterval(()=>{ UI.blink=!UI.blink; if(UI.sel && !UI.busy && !animating()) drawFrame(); },550);
  window.addEventListener('pagehide',()=>{ saveGame(); SCORM.finish(); });
  window.addEventListener('beforeunload',()=>{ saveGame(); SCORM.finish(); });
}

// ---------- pantalla inicial ----------
function showStart(){
  const saved=loadSaved();
  const civOpts=(list,sel)=>list.map(i=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+CIVS[i].n+'</option>').join('');
  const allCivs=CIVS.map((c,i)=>i).filter(i=>!CIVS[i].barb);
  let h='<img class="logo" src="'+GFX.cityURL(12,true,0,true)+'" alt=""><h1>Cuna de Imperios</h1><p class="sub">Estrategia por turnos: de la Edad del Bronce a las estrellas</p>';
  if(SCORM.name) h+='<p class="small">Hola, '+esc(SCORM.name)+'.</p>';
  if(saved) h+='<button id="cont" class="big">▶ Continuar partida <small>(turno '+saved.turn+')</small></button>';
  h+='<button id="impStart" class="link">Cargar una partida desde un código</button><hr>';
  h+='<h3>Nueva partida</h3><div class="tabs"><label><input type="radio" name="mode" value="libre" checked> Partida libre</label><label><input type="radio" name="mode" value="esc"> Escenario histórico</label></div>';
  h+='<div id="libreOpts"><div class="opts"><label>Mapa <select id="oSize"><optgroup label="Mapas reales"><option value="europa" selected>Europa y Mediterráneo</option><option value="iberia">Península Ibérica</option><option value="mundo">Mundo</option><option value="africa">África y Oriente Próximo</option><option value="asia">Asia</option><option value="norteamerica">América del Norte</option><option value="sudamerica">América del Sur</option><option value="oceania">Oceanía y Sudeste Asiático</option></optgroup><optgroup label="Mapas aleatorios"><option value="pequeño">Aleatorio pequeño</option><option value="mediano">Aleatorio mediano</option><option value="grande">Aleatorio grande</option></optgroup></select></label>';
  h+='<label>Rivales <select id="oRiv"><option>2</option><option>3</option><option selected>4</option><option>5</option><option>6</option><option>7</option></select></label></div>';
  h+='<p class="small dim">En los mapas reales, cada civilización empieza en su lugar de origen histórico si está dentro del mapa.</p></div>';
  h+='<div id="escOpts" class="hidden"><div class="opts"><label>Escenario <select id="oEsc">'+Object.keys(ESCENARIOS).map(k=>'<option value="'+k+'">'+ESCENARIOS[k].n+'</option>').join('')+'</select></label></div><p id="escDesc" class="small"></p></div>';
  if(CFG.multijugador!==false) h+='<div class="opts"><label>Jugadores humanos <select id="oHum"><option>1</option><option>2</option><option>3</option><option>4</option></select></label><label id="mmWrap" class="hidden">Modo <select id="oMM"><option value="hot">Por turnos en este equipo</option><option value="corr">Por correspondencia (código de turno)</option></select></label></div>';
  h+='<div id="humans"></div>';
  h+='<div class="opts"><label>Dificultad <select id="oDiff"><option value="0">Fácil</option><option value="1" selected>Normal</option><option value="2">Difícil</option></select></label><label><input type="checkbox" id="oBarb" '+(CFG.barbaros!==false?'checked':'')+'> Bárbaros</label></div>';
  h+='<p id="mmHelp" class="small dim hidden"></p>';
  h+='<button id="go" class="big">Empezar</button>';
  $('#startBox').innerHTML=h;
  $('#start').classList.remove('hidden');
  const mode=()=>document.querySelector('input[name=mode]:checked').value;
  const escCivs=()=>Object.keys(ESCENARIOS[$('#oEsc').value].civs).map(n=>CIVS.findIndex(c=>c.n===n));
  const renderHumans=()=>{
    const n=$('#oHum')?+$('#oHum').value:1, list = mode()==='esc' ? escCivs() : allCivs;
    let hh='';
    for(let k=0;k<n;k++){
      const prev=document.getElementById('hc'+k), sel = prev && list.includes(+prev.value) ? +prev.value : list[Math.min(k,list.length-1)];
      hh+='<div class="opts hrow">'+(n>1?'<label>Jugador '+(k+1)+' <input id="hn'+k+'" placeholder="Nombre" value="'+esc((document.getElementById('hn'+k)||{}).value||(k===0&&SCORM.name?SCORM.name:''))+'"></label>':'')+'<label>Civilización <select id="hc'+k+'">'+civOpts(list,sel)+'</select></label></div>';
    }
    $('#humans').innerHTML=hh;
    if($('#mmWrap')) $('#mmWrap').classList.toggle('hidden', n<2);
    const mh=$('#mmHelp'); if(n>1){ mh.classList.remove('hidden'); mh.innerHTML = $('#oMM').value==='corr' ? 'Por correspondencia: cada jugador juega su turno en su propio equipo y pasa un código al siguiente (por ejemplo, en un foro de Moodle).' : 'Por turnos: todos juegan en el mismo equipo; entre turnos aparece una pantalla para cambiar de jugador sin ver el mapa del otro.'; } else mh.classList.add('hidden');
    if(mode()==='esc') $('#escDesc').textContent=ESCENARIOS[$('#oEsc').value].d;
  };
  document.querySelectorAll('input[name=mode]').forEach(r=>r.onchange=()=>{ $('#libreOpts').classList.toggle('hidden',mode()!=='libre'); $('#escOpts').classList.toggle('hidden',mode()!=='esc'); renderHumans(); });
  $('#oEsc').onchange=renderHumans; if($('#oHum')) $('#oHum').onchange=renderHumans; if($('#oMM')) $('#oMM').onchange=renderHumans;
  renderHumans();
  $('#impStart').onclick=()=>{ boot(); $('#start').classList.add('hidden'); openImport(); };
  if(saved) $('#cont').onclick=()=>{
    try{ deserialize(saved.json); }catch(e){ console.error(e); $('#cont').textContent='No se ha podido cargar la partida guardada'; return; }
    $('#start').classList.add('hidden'); boot(); showHandoff(G.human,()=>startPlayerTurn(true));
  };
  $('#go').onclick=()=>{
    if(saved && !UI.goConfirmed){ UI.goConfirmed=true; $('#go').textContent='Se borrará la partida guardada. Pulsa otra vez para confirmar'; return; }
    const n=$('#oHum')?+$('#oHum').value:1, humans=[];
    for(let k=0;k<n;k++) humans.push({civ:+$('#hc'+k).value, name:(document.getElementById('hn'+k)||{}).value||''});
    if(new Set(humans.map(x=>x.civ)).size<humans.length){ toast('Cada jugador debe elegir una civilización distinta.'); return; }
    const opts={humans, diff:+$('#oDiff').value, barb:$('#oBarb').checked, mm: n>1 ? ($('#oMM').value==='corr'?'corr':'hot') : null};
    if(mode()==='esc') opts.scen=$('#oEsc').value; else { opts.map=$('#oSize').value; opts.rivals=+$('#oRiv').value; }
    newGame(opts);
    $('#start').classList.add('hidden'); boot();
    for(const p of humanList()){
      const P=G.players[p], welcome = G.scen ? '<b>'+ESCENARIOS[G.scen].n+'</b><br>'+ESCENARIOS[G.scen].d+'<br><br>Diriges a los <b>'+civName(p)+'</b>.'
        : 'Eres el líder de los <b>'+civName(p)+'</b>. Corre el año 4000 a. C.<br><br>Empieza fundando tu primera ciudad con un <b>colono</b> (botón «Fundar ciudad» o tecla <kbd>B</kbd>).';
      (UI.ppop[p]=UI.ppop[p]||[]).push({title:'Bienvenida'+(P.name?', '+esc(P.name):''), html:welcome+'<p class="hist">📜 '+(ENCICLO.civ[P.civ]||'')+'</p><p class="small">Consulta «Cómo se juega», la Enciclopedia y tus Objetivos en el menú ☰.</p>'});
    }
    showHandoff(G.human,()=>startPlayerTurn(true));
  };
}
function boot(){
  UI.canvas=$('#map'); UI.ctx=UI.canvas.getContext('2d');
  UI.mini=$('#mini'); UI.mctx=UI.mini.getContext('2d');
  if(!UI.inputReady){ setupInput(); UI.inputReady=true; }
  $('#app').classList.remove('hidden');
  resize();
}
window.addEventListener('load',()=>{ const st=document.createElement('style'); st.textContent=GFX.iconCSS(); document.head.appendChild(st); SCORM.init(); showStart(); if(document.fonts) document.fonts.ready.then(()=>draw()); });
