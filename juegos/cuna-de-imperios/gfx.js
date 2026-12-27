'use strict';
/* Cuna de Imperios — gráficos vectoriales en perspectiva isométrica (arte original generado por código) */
const GFX = (()=>{
  const TW=128, TH=64;              // resolución base de una casilla
  const mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
  const rng=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const shade=(hex,f)=>{ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255; const m=v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f))); return 'rgb('+m(r)+','+m(g)+','+m(b)+')'; };
  function diamond(x,ox,oy){ x.beginPath(); x.moveTo(ox+TW/2,oy); x.lineTo(ox+TW,oy+TH/2); x.lineTo(ox+TW/2,oy+TH); x.lineTo(ox,oy+TH/2); x.closePath(); }

  // ---------- terreno base ----------
  const BASE={
    0:['#2f6db5','#1d4f8e'], 1:['#7cbf4e','#4f8f2e'], 2:['#c9bd6a','#9c9142'], 3:['#5f9a3c','#3f7428'],
    4:['#a8a060','#7a7040'], 5:['#9a8f70','#6e654c'], 6:['#ecd696','#cdb170'], 7:['#b9c6bf','#8d9b94'],
  };
  const bcache=new Map();
  const SEA=[['#4a9fd4','#2f7fbf'],['#2f78bd','#215f9f'],['#2463a6','#1a4c86'],['#1b4f8c','#123866']];
  function tile(t,v,mask,dp){
    dp = t===0 ? Math.min(3,dp|0) : 0;
    const key=t+':'+v+':'+mask+':'+dp; let c=bcache.get(key); if(c) return c;
    const [cv,x]=mk(TW,TH); const r=rng(t*7919+v*104729+13+dp*7);
    x.save(); diamond(x,0,0); x.clip();
    const cols = t===0 ? SEA[dp] : BASE[t];
    const g=x.createLinearGradient(0,0,TW*0.3,TH); g.addColorStop(0,cols[0]); g.addColorStop(1,cols[1]);
    x.fillStyle=g; x.fillRect(0,0,TW,TH);
    // textura pintada
    const dots=(n,cols,rw,rh,a)=>{ for(let k=0;k<n;k++){ x.globalAlpha=a*(0.5+r()*0.5); x.fillStyle=cols[Math.floor(r()*cols.length)]; x.beginPath(); x.ellipse(r()*TW,r()*TH,rw*(0.5+r()),rh*(0.5+r()),0,0,7); x.fill(); } x.globalAlpha=1; };
    if(t===0){
      dots(30,[shade(cols[0],1.12),shade(cols[1],0.85)],12,3,0.35);
      for(let k=0;k<7;k++){ const cx=r()*TW, cy=r()*TH, w=5+r()*7; x.strokeStyle='rgba(255,255,255,'+(0.18+0.25*(3-dp)/3)+')'; x.lineWidth=1.3; x.beginPath(); x.moveTo(cx-w,cy); x.quadraticCurveTo(cx-w/2,cy-2.5,cx,cy); x.quadraticCurveTo(cx+w/2,cy-2.5,cx+w,cy); x.stroke(); }
      if(dp===0) dots(10,['#9fe0e6'],6,2,0.25);
    } else if(t===1){
      dots(70,['#8fd05c','#5a9a35','#6fb244','#9ad86a'],5,2.5,0.45);
      dots(8,['#f6f0a0','#ffffff','#f0b0d0'],0.9,0.9,0.8);
      x.strokeStyle='rgba(40,90,20,.55)'; x.lineWidth=1;
      for(let k=0;k<26;k++){ const cx=r()*TW, cy=r()*TH; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx-1.5,cy-4); x.moveTo(cx,cy); x.lineTo(cx+1.5,cy-4); x.stroke(); }
    } else if(t===2){
      dots(70,['#d8cc7a','#b0a450','#e3d98c','#c2b860'],6,2.5,0.45);
      x.strokeStyle='rgba(130,110,40,.5)'; x.lineWidth=1;
      for(let k=0;k<6;k++){ const cy=8+r()*(TH-16); x.beginPath(); x.moveTo(r()*TW*0.4,cy); x.lineTo(TW*0.6+r()*TW*0.4,cy+TH*0.15); x.stroke(); }
    } else if(t===3){ dots(40,['#4d8a30','#6aa848','#386b22'],6,3,0.6); }
    else if(t===4){ dots(60,['#b8b070','#8a8048','#9a9a58','#8aa050'],7,3,0.45); }
    else if(t===5){ dots(60,['#a89c7c','#7a705a','#8c8168','#9a9488'],7,3,0.5); }
    else if(t===6){
      dots(40,['#f5e2a8','#d8bc7c'],8,3,0.45);
      for(let k=0;k<4;k++){ const cy=10+k*13+r()*4, ph=r()*TW;
        x.fillStyle='rgba(255,245,205,.55)'; x.beginPath(); x.moveTo(0,cy); x.bezierCurveTo(TW*0.3+ph*0.1,cy-7,TW*0.6,cy+5,TW,cy-2); x.lineTo(TW,cy-5); x.bezierCurveTo(TW*0.6,cy+1,TW*0.3,cy-11,0,cy-4); x.closePath(); x.fill();
        x.strokeStyle='rgba(170,125,60,.6)'; x.lineWidth=1.3; x.beginPath(); x.moveTo(0,cy); x.bezierCurveTo(TW*0.3+ph*0.1,cy-7,TW*0.6,cy+5,TW,cy-2); x.stroke(); }
    } else if(t===7){ dots(30,['#dfe8e4','#f6fafb','#9aa8a1'],7,3,0.6); }
    // costa
    const edges=[[[TW/2,0],[TW,TH/2]],[[TW,TH/2],[TW/2,TH]],[[TW/2,TH],[0,TH/2]],[[0,TH/2],[TW/2,0]]];
    for(let s=0;s<4;s++){ if(!(mask&(1<<s))) continue;
      const [[ax,ay],[bx,by]]=edges[s], mx=(ax+bx)/2, my=(ay+by)/2;
      if(t===0){
        const gg=x.createLinearGradient(mx,my,TW/2+(mx-TW/2)*0.2,TH/2+(my-TH/2)*0.2);
        gg.addColorStop(0,'rgba(120,210,220,.95)'); gg.addColorStop(1,'rgba(120,210,220,0)');
        x.fillStyle=gg; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.lineTo(TW/2,TH/2); x.closePath(); x.fill();
        x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=3; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke();
      } else {
        x.strokeStyle='#ead9a0'; x.lineWidth=6; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke();
        x.strokeStyle='rgba(120,90,40,.35)'; x.lineWidth=1; x.beginPath(); x.moveTo(ax+(TW/2-ax)*0.06,ay+(TH/2-ay)*0.06); x.lineTo(bx+(TW/2-bx)*0.06,by+(TH/2-by)*0.06); x.stroke();
      }
    }
    x.restore();
    // borde suave para separar casillas
    diamond(x,0,0); x.strokeStyle='rgba(0,0,0,.07)'; x.lineWidth=1; x.stroke();
    bcache.set(key,cv); return cv;
  }

  // ---------- transiciones suaves entre terrenos ----------
  const blcache=new Map();
  function blend(t,s){
    const key=t+':'+s; if(blcache.has(key)) return blcache.get(key);
    const [cv,x]=mk(TW,TH); x.drawImage(tile(t,1,0,0),0,0);
    const E=[[TW*0.75,TH*0.25],[TW*0.75,TH*0.75],[TW*0.25,TH*0.75],[TW*0.25,TH*0.25]][s];
    const g=x.createLinearGradient(E[0],E[1],E[0]+(TW/2-E[0])*0.95,E[1]+(TH/2-E[1])*0.95);
    g.addColorStop(0,'rgba(0,0,0,.95)'); g.addColorStop(0.35,'rgba(0,0,0,.55)'); g.addColorStop(0.75,'rgba(0,0,0,0)');
    x.globalCompositeOperation='destination-in'; x.fillStyle=g; x.fillRect(0,0,TW,TH);
    x.globalCompositeOperation='destination-out'; const r=rng(t*13+s*7+1);
    for(let k=0;k<40;k++){ x.globalAlpha=0.5; x.beginPath(); x.ellipse(r()*TW,r()*TH,3+r()*6,1.5+r()*3,0,0,7); x.fill(); }
    blcache.set(key,cv); return cv;
  }

  // ---------- relieve y vegetación (sobresalen por encima de la casilla) ----------
  const fcache=new Map();
  function tree(x,cx,cy,s,r,kind){
    x.fillStyle='rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(cx+4*s,cy,8*s,2.8*s,0,0,7); x.fill();
    x.fillStyle='#4e3219'; x.fillRect(cx-1.4*s,cy-8*s,2.8*s,8*s);
    if(kind){ // frondoso
      const blob=(bx,by,br,c0,c1)=>{ const g=x.createRadialGradient(bx-br*0.4,by-br*0.4,1,bx,by,br); g.addColorStop(0,c0); g.addColorStop(1,c1); x.fillStyle=g; x.beginPath(); x.arc(bx,by,br,0,7); x.fill(); };
      x.strokeStyle='rgba(15,50,15,.6)'; x.lineWidth=1;
      blob(cx-4*s,cy-12*s,6*s,'#7fc85a','#2e6e24'); blob(cx+4*s,cy-12*s,6*s,'#76c052','#2a6420'); blob(cx,cy-17*s,7*s,'#8ed468','#327a28');
    } else { // conífera
      const g=x.createLinearGradient(cx-9*s,0,cx+9*s,0); g.addColorStop(0,'#3f8f3a'); g.addColorStop(0.5,'#276b25'); g.addColorStop(1,'#163f16');
      x.fillStyle=g; x.strokeStyle='#0f300f'; x.lineWidth=0.8;
      for(const [top,base,hw] of [[28,10,8.5],[23,6,7],[17,2,5.5]]){ x.beginPath(); x.moveTo(cx,cy-top*s-3*s); x.lineTo(cx+hw*s,cy-base*s-4*s); x.lineTo(cx-hw*s,cy-base*s-4*s); x.closePath(); x.fill(); x.stroke(); }
    }
  }
  function feature(t,v){
    const key=t+':'+v; if(fcache.has(key)) return fcache.get(key);
    if(t!==T_FOREST && t!==T_HILLS && t!==T_MOUNT){ fcache.set(key,null); return null; }
    const [cv,x]=mk(TW,TH*2); const r=rng(t*31+v*977+5); const oy=TH;
    if(t===T_FOREST){
      const pts=[[0.5,0.18],[0.35,0.3],[0.65,0.3],[0.22,0.45],[0.5,0.42],[0.78,0.45],[0.36,0.58],[0.64,0.58],[0.15,0.55],[0.85,0.55],[0.5,0.7],[0.3,0.75],[0.7,0.75],[0.5,0.88]];
      const mix=v%2===0 ? 0.25 : 0.7;
      for(const [px,py] of pts){ if(r()<0.1) continue; tree(x,px*TW+(r()-0.5)*8, oy+py*TH+(r()-0.5)*4, 0.72+r()*0.35, r, r<mix); }
    } else if(t===T_HILLS){
      const hill=(cx,cy,w,h)=>{
        x.fillStyle='rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(cx+6,cy,w,h*0.25,0,0,7); x.fill();
        const g=x.createLinearGradient(cx-w,cy-h,cx+w*0.8,cy); g.addColorStop(0,'#d6cc86'); g.addColorStop(0.45,'#a6a058'); g.addColorStop(1,'#5e5a2c');
        x.fillStyle=g; x.strokeStyle='rgba(60,55,25,.7)'; x.lineWidth=1;
        x.beginPath(); x.moveTo(cx-w,cy); x.bezierCurveTo(cx-w*0.6,cy-h*1.3,cx+w*0.4,cy-h*1.3,cx+w,cy); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle='rgba(255,250,210,.35)'; x.lineWidth=2; x.beginPath(); x.moveTo(cx-w*0.75,cy-h*0.35); x.bezierCurveTo(cx-w*0.5,cy-h*0.95,cx-w*0.1,cy-h*1.0,cx+w*0.1,cy-h*0.9); x.stroke();
        x.fillStyle='rgba(110,140,60,.55)'; for(let k=0;k<6;k++){ const gx=cx-w*0.6+r()*w*1.2, gy=cy-h*0.15-r()*h*0.5; x.beginPath(); x.ellipse(gx,gy,2.5,1.2,0,0,7); x.fill(); }
        if(r()<0.6) tree(x,cx+w*0.45,cy-2,0.45,r,1);
      };
      hill(TW*0.38,oy+TH*0.55,28,22); hill(TW*0.66,oy+TH*0.72,30,20);
    } else if(t===T_MOUNT){
      const peak=(cx,by,w,h)=>{
        const tx=cx-w*0.08, ty=by-h;
        x.fillStyle='rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(cx+w*0.3,by,w,w*0.18,0,0,7); x.fill();
        let g=x.createLinearGradient(cx-w,by,tx,ty); g.addColorStop(0,'#8e887c'); g.addColorStop(1,'#c9c4ba');
        x.fillStyle=g; x.beginPath(); x.moveTo(cx-w,by); x.lineTo(tx-w*0.12,ty+h*0.25); x.lineTo(tx,ty); x.lineTo(cx+w*0.05,by); x.closePath(); x.fill();
        g=x.createLinearGradient(tx,ty,cx+w,by); g.addColorStop(0,'#6e685e'); g.addColorStop(1,'#3e3a34');
        x.fillStyle=g; x.beginPath(); x.moveTo(tx,ty); x.lineTo(cx+w*0.3,ty+h*0.35); x.lineTo(cx+w,by); x.lineTo(cx+w*0.05,by); x.closePath(); x.fill();
        x.strokeStyle='rgba(40,36,30,.55)'; x.lineWidth=1;
        for(let k=0;k<5;k++){ const t=0.25+k*0.15; x.beginPath(); x.moveTo(tx+(cx+w*0.05-tx)*t, ty+(by-ty)*t); x.lineTo(tx+(cx+w*0.6-tx)*t+3, ty+(by-ty)*t+4); x.stroke(); }
        x.strokeStyle='#2e2a24'; x.lineWidth=1.2; x.beginPath(); x.moveTo(cx-w,by); x.lineTo(tx-w*0.12,ty+h*0.25); x.lineTo(tx,ty); x.lineTo(cx+w*0.3,ty+h*0.35); x.lineTo(cx+w,by); x.stroke();
        x.fillStyle='#f7f9fb'; x.beginPath(); x.moveTo(tx,ty); x.lineTo(tx-w*0.12,ty+h*0.25); x.lineTo(tx-w*0.05,ty+h*0.3); x.lineTo(tx+w*0.02,ty+h*0.22); x.lineTo(tx+w*0.12,ty+h*0.3); x.lineTo(cx+w*0.3,ty+h*0.35); x.lineTo(tx+w*0.2,ty+h*0.18); x.closePath(); x.fill();
        x.fillStyle='rgba(190,205,220,.8)'; x.beginPath(); x.moveTo(tx,ty); x.lineTo(tx+w*0.2,ty+h*0.18); x.lineTo(cx+w*0.3,ty+h*0.35); x.lineTo(tx+w*0.1,ty+h*0.28); x.closePath(); x.fill();
      };
      peak(TW*0.36,oy+TH*0.62,30,58); peak(TW*0.66,oy+TH*0.78,28,44); if(r()<0.6) peak(TW*0.5,oy+TH*0.92,18,26);
    }
    fcache.set(key,cv); return cv;
  }

  // ---------- unidades ----------
  const ucache=new Map();
  function S(x,fill,stroke,lw){ if(fill){ x.fillStyle=fill; x.fill(); } if(stroke!==false){ x.strokeStyle=stroke||'#1d1712'; x.lineWidth=lw||2; x.stroke(); } }
  function stick(x,x1,y1,x2,y2,col,w){ x.lineCap='round'; x.strokeStyle='#1d1712'; x.lineWidth=w+3; x.beginPath(); x.moveTo(x1,y1); x.lineTo(x2,y2); x.stroke(); x.strokeStyle=col; x.lineWidth=w; x.beginPath(); x.moveTo(x1,y1); x.lineTo(x2,y2); x.stroke(); }
  function grad(x,y0,y1,a,b){ const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; }
  const SKIN='#f0c49a';
  function person(x,C,o){
    o=o||{}; const ox=o.ox||0, oy=o.oy||0;
    x.save(); x.translate(ox,oy);
    // piernas
    x.beginPath(); x.roundRect(39,62,7,23,3); S(x,o.legs||'#5b4632');
    x.beginPath(); x.roundRect(50,62,7,23,3); S(x,o.legs||'#5b4632');
    x.beginPath(); x.ellipse(42,86,6,3,0,0,7); S(x,'#2a2018'); x.beginPath(); x.ellipse(55,86,6,3,0,0,7); S(x,'#2a2018');
    if(o.pack){ x.beginPath(); x.roundRect(22,38,16,24,5); S(x,grad(x,38,62,'#c9a26a','#8a6a3a')); }
    // brazo trasero
    x.beginPath(); x.roundRect(31,42,7,22,3); S(x,shade(C,0.7));
    // torso
    x.beginPath(); x.moveTo(36,40); x.lineTo(60,40); x.lineTo(58,68); x.lineTo(38,68); x.closePath();
    S(x, o.armor ? grad(x,40,68,'#e3e8ee','#8c96a0') : grad(x,40,68,shade(C,1.25),shade(C,0.75)));
    if(o.armor){ x.beginPath(); x.moveTo(45,40); x.lineTo(51,40); x.lineTo(51,68); x.lineTo(45,68); x.closePath(); S(x,C,'#1d1712',1.5); }
    x.beginPath(); x.rect(38,61,20,4); S(x,'#5a3a1a','#1d1712',1.2);
    // escudo
    if(o.shield){ x.beginPath(); x.ellipse(32,54,10,14,0,0,7); S(x,grad(x,40,68,shade(C,1.2),shade(C,0.6))); x.beginPath(); x.ellipse(32,54,10,14,0,0,7); S(x,null,o.shield,2.5); x.beginPath(); x.arc(32,54,3,0,7); S(x,o.shield); }
    // cabeza
    x.beginPath(); x.arc(48,29,10,0,7); S(x,grad(x,19,39,'#f8d8b4','#d9a578'));
    x.fillStyle='#2a1a10'; x.beginPath(); x.arc(52.5,28,1.4,0,7); x.fill();
    if(!o.helm && !o.hat && !o.hood){ x.beginPath(); x.arc(47,26,10,Math.PI*1.05,Math.PI*1.95); x.lineTo(45,24); S(x,o.hair||'#4a2f1a','#1d1712',1.5); }
    if(o.helm){ x.beginPath(); x.arc(48,27,11,Math.PI,0); x.lineTo(59,28); x.lineTo(37,28); x.closePath(); S(x,grad(x,16,28,shade(o.helm,1.3),shade(o.helm,0.7))); if(o.crest){ x.beginPath(); x.ellipse(46,15,9,4,-0.2,0,7); S(x,o.crest); } }
    if(o.hat){ x.beginPath(); x.ellipse(48,22,o.brim||15,4,0,0,7); S(x,o.hat); x.beginPath(); x.roundRect(41,10,14,12,3); S(x,o.hat); }
    if(o.hood){ x.beginPath(); x.arc(48,28,12,Math.PI*0.9,Math.PI*2.1); x.lineTo(56,36); x.lineTo(38,38); x.closePath(); S(x,o.hood); x.beginPath(); x.arc(49,30,8,0,7); S(x,SKIN,'#1d1712',1.2); x.fillStyle='#2a1a10'; x.beginPath(); x.arc(52.5,29,1.3,0,7); x.fill(); }
    // brazo delantero
    stick(x,58,44,66,58,shade(C,1.05),6);
    x.beginPath(); x.arc(67,59,4,0,7); S(x,SKIN,'#1d1712',1.5);
    x.restore();
  }
  function horse(x,o){
    o=o||{}; const ox=o.ox||0, sc=o.sc||1, B=o.col||'#8a5a2b';
    x.save(); x.translate(ox,0);
    [[30,66],[38,68],[56,68],[64,66]].forEach(([lx,ly],k)=>stick(x,lx,ly,lx+(k%2?2:-2),86,shade(B,k<2?0.7:0.9),5));
    x.beginPath(); x.moveTo(20,58); x.bezierCurveTo(10,62,8,74,12,80); x.lineWidth=4; x.strokeStyle='#2a1a10'; x.stroke();
    x.beginPath(); x.ellipse(46,60,26,12,0,0,7); S(x,grad(x,48,72,shade(B,1.3),shade(B,0.7)));
    if(o.barding){ x.beginPath(); x.ellipse(46,62,27,10,0,0,Math.PI); x.lineTo(19,60); S(x,o.barding); x.strokeStyle='#f3e3a0'; x.lineWidth=1.5; x.beginPath(); x.ellipse(46,62,27,10,0,0.2,Math.PI-0.2); x.stroke(); }
    x.beginPath(); x.moveTo(62,54); x.lineTo(74,30); x.lineTo(82,34); x.lineTo(72,60); x.closePath(); S(x,grad(x,30,60,shade(B,1.2),B));
    x.beginPath(); x.ellipse(82,34,11,6,0.5,0,7); S(x,shade(B,1.1));
    x.fillStyle='#111'; x.beginPath(); x.arc(82,31,1.4,0,7); x.fill();
    x.beginPath(); x.moveTo(72,30); x.lineTo(66,50); x.lineTo(70,48); x.lineTo(75,32); S(x,'#2a1a10','#1d1712',1);
    x.restore();
  }
  function rider(x,C,o){
    o=o||{};
    stick(x,49,44,52,66,o.legs||'#5b4632',6);
    x.beginPath(); x.moveTo(38,20); x.lineTo(58,20); x.lineTo(56,46); x.lineTo(40,46); x.closePath(); S(x,o.armor?grad(x,20,46,'#e3e8ee','#8c96a0'):grad(x,20,46,shade(C,1.25),shade(C,0.75)));
    if(o.armor){ x.beginPath(); x.rect(45,20,6,26); S(x,C,'#1d1712',1.2); }
    x.beginPath(); x.arc(48,11,8.5,0,7); S(x,grad(x,3,20,'#f8d8b4','#d9a578'));
    if(o.helm){ x.beginPath(); x.arc(48,9,9.5,Math.PI,0); x.lineTo(57,11); x.lineTo(39,11); x.closePath(); S(x,o.helm); if(o.plume){ x.beginPath(); x.ellipse(45,0,7,3,-0.3,0,7); S(x,o.plume); } }
    else if(o.hat){ x.beginPath(); x.roundRect(41,-4,14,10,2); S(x,o.hat); x.beginPath(); x.ellipse(48,6,11,3,0,0,7); S(x,o.hat); }
    else { x.beginPath(); x.arc(47,8,8.5,Math.PI*1.05,Math.PI*1.95); S(x,'#4a2f1a','#1d1712',1.2); }
    stick(x,57,24,64,34,shade(C,1.05),5);
  }
  function wheel(x,cx,cy,r,col){ x.beginPath(); x.arc(cx,cy,r,0,7); S(x,null,'#1d1712',4); x.beginPath(); x.arc(cx,cy,r,0,7); S(x,null,col||'#7a4a20',2.5); for(let k=0;k<6;k++){ const a=k*Math.PI/3; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); x.strokeStyle=col||'#7a4a20'; x.lineWidth=1.5; x.stroke(); } x.beginPath(); x.arc(cx,cy,2.5,0,7); S(x,'#3a2a1a','#1d1712',1); }
  function flag(x,px,py,C){ stick(x,px,py,px,py-30,'#5a3a1a',2); x.beginPath(); x.moveTo(px,py-30); x.lineTo(px+16,py-25); x.lineTo(px,py-19); x.closePath(); S(x,C,'#1d1712',1.2); }
  const WOOD='#9a6430', METAL='#d6dce2', BRONZE='#c8913e';
  function unit(type,player){
    const key=type+':'+player; if(ucache.has(key)) return ucache.get(key);
    const [cv,x]=mk(96,96); const C=colorOf(player);
    if(!UNITS[type] || !UNITS[type].naval){ x.fillStyle='rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(48,88,24,6,0,0,7); x.fill(); }
    switch(type){
      case 'colono': person(x,C,{hat:'#d8b45a',brim:16,pack:1}); stick(x,70,30,70,88,WOOD,3); break;
      case 'trabajador': person(x,C,{hat:'#d8b45a',brim:16}); stick(x,64,70,82,36,WOOD,3.5); x.beginPath(); x.moveTo(72,32); x.quadraticCurveTo(84,28,92,40); x.lineTo(89,42); x.quadraticCurveTo(83,34,74,37); x.closePath(); S(x,'#9aa3ab'); break;
      case 'explorador': person(x,C,{hat:'#7a5230',brim:18,pack:1}); stick(x,70,20,72,88,WOOD,3); break;
      case 'guerrero': person(x,C,{legs:'#7a5a3a'}); stick(x,66,60,80,30,WOOD,5); x.beginPath(); x.ellipse(81,27,6,8,0.4,0,7); S(x,'#6b4520'); break;
      case 'arquero': person(x,C,{hood:'#3f6b2a'}); x.beginPath(); x.arc(64,52,30,-1.2,1.2); S(x,null,'#1d1712',5); x.beginPath(); x.arc(64,52,30,-1.2,1.2); S(x,null,WOOD,3); x.beginPath(); x.moveTo(64+30*Math.cos(-1.2),52+30*Math.sin(-1.2)); x.lineTo(64+30*Math.cos(1.2),52+30*Math.sin(1.2)); S(x,null,'#efe6d0',1); break;
      case 'lancero': person(x,C,{helm:BRONZE,crest:C,shield:BRONZE}); stick(x,70,90,72,8,WOOD,3); x.beginPath(); x.moveTo(72,0); x.lineTo(76,12); x.lineTo(68,12); x.closePath(); S(x,METAL,'#1d1712',1.2); break;
      case 'espadachin': person(x,C,{helm:'#b8c0c8',armor:1,shield:'#d8b040'}); stick(x,67,58,88,28,METAL,4); stick(x,62,52,72,62,'#5a3a1a',3); break;
      case 'piquero': person(x,C,{helm:'#b8c0c8',armor:1}); stick(x,72,92,76,2,WOOD,3); x.beginPath(); x.moveTo(77,-2); x.lineTo(81,10); x.lineTo(72,10); x.closePath(); S(x,METAL,'#1d1712',1.2); break;
      case 'mosquetero': person(x,C,{hat:'#2a2a2a',brim:17}); x.beginPath(); x.ellipse(56,13,7,3,-0.5,0,7); S(x,'#f4f0e0','#1d1712',1); stick(x,56,70,90,40,WOOD,4); stick(x,80,48,92,38,'#4a4a4a',3); break;
      case 'fusilero': person(x,C,{helm:'#5a6a3a',legs:shade(C,0.6)}); stick(x,56,72,88,40,WOOD,4); stick(x,82,46,94,34,'#3a3a3a',2.5); break;
      case 'jinete': horse(x,{}); rider(x,C,{}); stick(x,62,48,66,0,WOOD,2.5); x.beginPath(); x.moveTo(66,-4); x.lineTo(70,6); x.lineTo(62,6); x.closePath(); S(x,METAL,'#1d1712',1); break;
      case 'caballero': horse(x,{col:'#e8e0d0',barding:C}); rider(x,C,{helm:'#c8d0d8',armor:1,plume:C}); stick(x,58,34,96,20,'#e8d8a0',3.5); break;
      case 'husar': horse(x,{col:'#3a2818'}); rider(x,C,{hat:'#1a1a2a'}); stick(x,62,34,84,8,METAL,3); break;
      case 'carro':
        horse(x,{ox:14,col:'#9a6a3a'});
        x.beginPath(); x.moveTo(8,50); x.lineTo(40,50); x.lineTo(38,70); x.lineTo(10,70); x.closePath(); S(x,grad(x,50,70,'#c48a4a','#7a4a20'));
        wheel(x,24,74,12);
        x.save(); x.translate(-24,-10); x.scale(1,1);
        x.beginPath(); x.moveTo(40,26); x.lineTo(56,26); x.lineTo(54,58); x.lineTo(42,58); x.closePath(); S(x,grad(x,26,58,shade(C,1.25),shade(C,0.75)));
        x.beginPath(); x.arc(48,17,8,0,7); S(x,'#f0c49a'); x.beginPath(); x.arc(48,15,9,Math.PI,0); S(x,BRONZE);
        x.restore(); stick(x,34,40,38,0,WOOD,2.5); break;
      case 'catapulta':
        x.beginPath(); x.moveTo(10,66); x.lineTo(80,66); x.lineTo(80,74); x.lineTo(10,74); x.closePath(); S(x,grad(x,66,74,'#b07a40','#6a4220'));
        wheel(x,22,78,9); wheel(x,70,78,9);
        stick(x,44,66,48,40,WOOD,5); stick(x,30,68,80,16,'#b8803e',5);
        x.beginPath(); x.ellipse(82,14,9,5,-0.6,0,7); S(x,'#5a3a1a'); x.beginPath(); x.arc(83,9,5,0,7); S(x,'#8a8580');
        flag(x,14,66,C); break;
      case 'canon':
        wheel(x,40,74,14,'#6a4220'); x.beginPath(); x.moveTo(20,70); x.lineTo(54,62); x.lineTo(56,68); x.lineTo(22,78); x.closePath(); S(x,'#7a4a20');
        x.save(); x.translate(48,56); x.rotate(-0.28); x.beginPath(); x.roundRect(-14,-8,50,16,7); S(x,grad(x,-8,8,'#7c8288','#25282b')); x.beginPath(); x.roundRect(33,-9,6,18,2); S(x,'#2a2d30'); x.restore();
        flag(x,14,72,C); break;
      case 'artilleria':
        wheel(x,30,74,13,'#3a3f3a'); wheel(x,62,74,13,'#3a3f3a');
        x.save(); x.translate(46,52); x.rotate(-0.45); x.beginPath(); x.roundRect(-10,-6,62,12,5); S(x,grad(x,-6,6,'#6c766c','#262b26')); x.restore();
        x.beginPath(); x.moveTo(34,40); x.lineTo(52,36); x.lineTo(54,64); x.lineTo(36,66); x.closePath(); S(x,grad(x,36,66,shade(C,1.2),shade(C,0.65))); break;
      case 'tanque':
        x.beginPath(); x.roundRect(8,64,80,20,10); S(x,'#2a2a2a'); for(let k=0;k<6;k++){ x.beginPath(); x.arc(18+k*12,74,5,0,7); S(x,'#6a6a6a','#1d1712',1.5); }
        x.beginPath(); x.moveTo(12,64); x.lineTo(20,50); x.lineTo(80,50); x.lineTo(88,64); x.closePath(); S(x,grad(x,50,64,shade(C,1.15),shade(C,0.7)));
        x.beginPath(); x.roundRect(32,36,30,16,6); S(x,grad(x,36,52,shade(C,1.25),shade(C,0.6)));
        stick(x,60,42,94,38,'#3a3a3a',4); break;
      case 'caravana':
        horse(x,{col:'#c8a060'});
        x.beginPath(); x.ellipse(40,48,12,8,0,0,7); S(x,grad(x,40,56,'#d8b47a','#a07840'));
        x.beginPath(); x.roundRect(24,40,14,14,3); S(x,'#8a5a2b'); x.beginPath(); x.roundRect(50,40,14,14,3); S(x,'#9a6a35');
        x.beginPath(); x.roundRect(34,30,20,10,3); S(x,C); flag(x,46,32,C); break;
      case 'trirreme': case 'carabela': case 'fragata': {
        const masts = type==='trirreme'?1 : type==='carabela'?2 : 3;
        x.fillStyle='rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(48,86,40,6,0,0,7); x.fill();
        x.beginPath(); x.moveTo(6,64); x.quadraticCurveTo(10,84,26,86); x.lineTo(74,86); x.quadraticCurveTo(88,80,92,62); x.lineTo(80,66); x.lineTo(16,66); x.closePath(); S(x,grad(x,62,86,'#b8803e','#5a3a1a'));
        x.strokeStyle='#3a2410'; x.lineWidth=1; x.beginPath(); x.moveTo(12,72); x.lineTo(86,72); x.stroke();
        if(type==='trirreme'){ for(let k=0;k<7;k++){ stick(x,22+k*9,74,16+k*9,90,'#8a5a2b',1.5); } x.beginPath(); x.moveTo(90,64); x.lineTo(98,70); x.lineTo(90,72); S(x,'#c8913e','#1d1712',1); }
        if(type==='fragata'){ for(let k=0;k<5;k++){ x.fillStyle='#1a1410'; x.fillRect(22+k*12,74,5,4); } }
        const mx=masts===1?[48]:masts===2?[38,62]:[30,50,70];
        mx.forEach((m,k)=>{ stick(x,m,66,m,type==='fragata'?6:14,'#6b4520',3);
          if(type==='carabela' && k===0){ x.beginPath(); x.moveTo(m,16); x.lineTo(m+20,46); x.lineTo(m,58); x.closePath(); S(x,grad(x,16,58,'#fbf6e8','#d9ceb4')); }
          else { const top=type==='fragata'?10:20; x.beginPath(); x.moveTo(m-12,top); x.quadraticCurveTo(m+2,top+22,m-12,top+40); x.lineTo(m+12,top+40); x.quadraticCurveTo(m+20,top+20,m+12,top); x.closePath(); S(x,grad(x,top,top+40,'#fbf6e8','#d9ceb4')); x.beginPath(); x.rect(m-10,top+12,20,8); S(x,C,false); } });
        flag(x,mx[mx.length-1],type==='fragata'?8:16,C); break; }
      case 'destructor': case 'acorazado': {
        const big=type==='acorazado';
        x.fillStyle='rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(48,86,44,6,0,0,7); x.fill();
        x.beginPath(); x.moveTo(2,70); x.lineTo(94,66); x.lineTo(84,86); x.lineTo(10,86); x.closePath(); S(x,grad(x,66,86,'#8a929a','#3e454c'));
        x.beginPath(); x.rect(10,64,80,6); S(x,'#6a727a');
        x.beginPath(); x.roundRect(36,big?44:50,26,16,2); S(x,grad(x,44,60,'#a8b0b8','#6a727a'));
        x.beginPath(); x.roundRect(44,big?30:38,10,16,2); S(x,'#5a6268'); x.fillStyle=C; x.fillRect(44,big?32:40,10,4);
        if(big){ for(const tx of [20,74]){ x.beginPath(); x.roundRect(tx-8,56,16,9,3); S(x,'#7a828a'); stick(x,tx+(tx<48?-6:6),59,tx+(tx<48?-20:22),56,'#3a3f44',3); } }
        else { stick(x,74,62,92,58,'#3a3f44',2.5); }
        x.fillStyle='rgba(80,80,80,.5)'; x.beginPath(); x.ellipse(56,big?22:30,8,5,0,0,7); x.fill();
        flag(x,90,66,C); break; }
      default: person(x,C,{});
    }
    ucache.set(key,cv); return cv;
  }

  const bcache2=new Map();
  function boat(player){
    if(bcache2.has(player)) return bcache2.get(player);
    const [cv,x]=mk(96,96); const C=colorOf(player);
    x.fillStyle='rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(48,86,34,6,0,0,7); x.fill();
    x.beginPath(); x.moveTo(12,70); x.lineTo(84,70); x.lineTo(74,86); x.lineTo(22,86); x.closePath(); S(x,grad(x,70,86,'#b07a42','#5a3a1a'));
    x.strokeStyle='#3a2410'; x.lineWidth=1; for(let k=0;k<4;k++){ x.beginPath(); x.moveTo(18+k*2,74+k*3); x.lineTo(78-k*2,74+k*3); x.stroke(); }
    stick(x,48,70,48,14,'#6b4520',3);
    x.beginPath(); x.moveTo(50,16); x.quadraticCurveTo(76,34,50,64); x.closePath(); S(x,grad(x,16,64,'#fbf6e8','#d9ceb4'));
    x.beginPath(); x.moveTo(52,26); x.quadraticCurveTo(66,36,52,52); x.closePath(); S(x,C,false);
    x.beginPath(); x.moveTo(48,14); x.lineTo(60,10); x.lineTo(48,6); x.closePath(); S(x,C,'#1d1712',1);
    bcache2.set(player,cv); return cv;
  }

  // ---------- ciudades ----------
  const ccache=new Map();
  function isoBox(x,cx,by,w,h,wall,roof,kind){
    const hw=w/2, hd=w/4;
    const L=[cx-hw,by-hd], B=[cx,by], R=[cx+hw,by-hd], T=[cx,by-2*hd];
    x.fillStyle='rgba(0,0,0,.22)'; x.beginPath(); x.moveTo(B[0],B[1]); x.lineTo(R[0],R[1]); x.lineTo(R[0]+h*0.6,R[1]+h*0.1); x.lineTo(B[0]+h*0.6,B[1]+h*0.1); x.closePath(); x.fill();
    x.lineWidth=1.2; x.strokeStyle='#2a2018';
    x.beginPath(); x.moveTo(L[0],L[1]); x.lineTo(B[0],B[1]); x.lineTo(B[0],B[1]-h); x.lineTo(L[0],L[1]-h); x.closePath(); x.fillStyle=shade(wall,1.05); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(B[0],B[1]); x.lineTo(R[0],R[1]); x.lineTo(R[0],R[1]-h); x.lineTo(B[0],B[1]-h); x.closePath(); x.fillStyle=shade(wall,0.78); x.fill(); x.stroke();
    // ventanas / puerta
    x.fillStyle='#3a2a1a'; x.fillRect(cx-hw*0.45,by-hd*0.55-h*0.55,2.5,h*0.35); x.fillRect(cx+hw*0.35,by-hd*0.5-h*0.6,2.5,h*0.3);
    if(kind==='dome'){
      x.beginPath(); x.moveTo(L[0],L[1]-h); x.lineTo(B[0],B[1]-h); x.lineTo(R[0],R[1]-h); x.lineTo(T[0],T[1]-h); x.closePath(); x.fillStyle=shade(wall,1.15); x.fill(); x.stroke();
      const g=x.createRadialGradient(cx-hw*0.3,by-hd-h-hw*0.6,1,cx,by-hd-h,hw*0.8); g.addColorStop(0,'#fff2b0'); g.addColorStop(1,'#c89a20');
      x.beginPath(); x.ellipse(cx,by-hd-h,hw*0.62,hw*0.62,0,Math.PI,0); x.closePath(); x.fillStyle=g; x.fill(); x.stroke();
      return;
    }
    if(kind==='flat'){
      x.beginPath(); x.moveTo(L[0],L[1]-h); x.lineTo(B[0],B[1]-h); x.lineTo(R[0],R[1]-h); x.lineTo(T[0],T[1]-h); x.closePath(); x.fillStyle=shade(wall,1.2); x.fill(); x.stroke();
      for(let k=0;k<4;k++){ const t=(k+0.5)/4; x.fillStyle=shade(wall,0.9); x.fillRect(L[0]+(B[0]-L[0])*t-1.5, L[1]+(B[1]-L[1])*t-h-4, 3,4); x.fillRect(B[0]+(R[0]-B[0])*t-1.5, B[1]+(R[1]-B[1])*t-h-4,3,4); }
      return;
    }
    const rh=h*0.75, A=[cx,by-hd-h-rh];
    x.beginPath(); x.moveTo(L[0],L[1]-h); x.lineTo(T[0],T[1]-h); x.lineTo(A[0],A[1]); x.closePath(); x.fillStyle=shade(roof,0.75); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(T[0],T[1]-h); x.lineTo(R[0],R[1]-h); x.lineTo(A[0],A[1]); x.closePath(); x.fillStyle=shade(roof,0.6); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(L[0],L[1]-h); x.lineTo(B[0],B[1]-h); x.lineTo(A[0],A[1]); x.closePath(); x.fillStyle=shade(roof,1.15); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(B[0],B[1]-h); x.lineTo(R[0],R[1]-h); x.lineTo(A[0],A[1]); x.closePath(); x.fillStyle=shade(roof,0.88); x.fill(); x.stroke();
  }
  function temple(x,cx,by){
    isoBox(x,cx,by,40,5,'#e8e0cc','#e8e0cc','flat');
    for(let k=0;k<5;k++){ const px=cx-14+k*7, py=by-12+Math.abs(k-2)*1.5; x.fillStyle='#f6f1e4'; x.strokeStyle='#2a2018'; x.lineWidth=1; x.fillRect(px-1.5,py-16,3,16); x.strokeRect(px-1.5,py-16,3,16); }
    x.beginPath(); x.moveTo(cx-20,by-25); x.lineTo(cx+20,by-25); x.lineTo(cx,by-36); x.closePath(); x.fillStyle='#ece4d0'; x.fill(); x.stroke();
  }
  function wallSeg(x,ax,ay,bx,by,h){
    x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.lineTo(bx,by-h); x.lineTo(ax,ay-h); x.closePath();
    const g=x.createLinearGradient(0,ay-h,0,ay); g.addColorStop(0,'#c9c3b6'); g.addColorStop(1,'#8a8478'); x.fillStyle=g; x.fill(); x.strokeStyle='#3a342c'; x.lineWidth=1.2; x.stroke();
    const n=Math.round(Math.hypot(bx-ax,by-ay)/7);
    for(let k=0;k<n;k+=2){ const t0=k/n, t1=(k+1)/n; x.fillStyle='#bdb7aa'; x.beginPath(); x.moveTo(ax+(bx-ax)*t0,ay+(by-ay)*t0-h); x.lineTo(ax+(bx-ax)*t1,ay+(by-ay)*t1-h); x.lineTo(ax+(bx-ax)*t1,ay+(by-ay)*t1-h-4); x.lineTo(ax+(bx-ax)*t0,ay+(by-ay)*t0-h-4); x.closePath(); x.fill(); x.stroke(); }
  }
  function city(size,walls,player,cap){
    const tier=size>=12?4:size>=8?3:size>=4?2:1;
    const key=tier+':'+(walls?1:0)+':'+player+':'+(cap?1:0); if(ccache.has(key)) return ccache.get(key);
    const [cv,x]=mk(TW,TH*2); const C=colorOf(player); const oy=TH;
    const P=(fx,fy)=>[TW/2+(fx-fy)*TW/2*0.78, oy+TH/2+(fx+fy)*TH/2*0.78];
    // suelo de la ciudad
    x.save(); x.beginPath(); const a=P(-1,-1),b=P(1,-1),c=P(1,1),d=P(-1,1); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.lineTo(d[0],d[1]); x.closePath();
    const gg=x.createRadialGradient(TW/2,oy+TH/2,4,TW/2,oy+TH/2,TW*0.42); gg.addColorStop(0,'rgba(214,196,150,.95)'); gg.addColorStop(1,'rgba(170,150,105,.6)');
    x.fillStyle=gg; x.fill(); x.clip();
    const rr=rng(tier*31+player); x.strokeStyle='rgba(110,90,60,.35)'; x.lineWidth=0.8;
    for(let k=0;k<26;k++){ const px=TW*0.15+rr()*TW*0.7, py=oy+TH*0.1+rr()*TH*0.8; x.beginPath(); x.moveTo(px-4,py); x.lineTo(px+4,py+2); x.stroke(); }
    x.restore();
    { const rt=rng(tier*7+3); for(const [fx,fy] of [[-0.9,0.1],[0.1,-0.95],[0.95,0.2],[-0.1,0.95]]){ if(rt()<0.5) continue; const [px,py]=P(fx,fy); tree(x,px,py,0.42,rt,1); } }
    if(walls){ wallSeg(x,...P(-1,-1),...P(1,-1),9); wallSeg(x,...P(-1,1),...P(-1,-1),9); }
    const roofs=['#b5482e','#c0603a',C,'#a03a28'];
    const spots={
      1:[[-0.3,-0.4,20,12],[0.35,-0.1,18,11],[-0.2,0.45,18,11]],
      2:[[-0.45,-0.5,18,11],[0.3,-0.55,20,12],[-0.6,0.15,18,11],[0.55,0.1,18,12],[0,0.6,20,12]],
      3:[[-0.55,-0.6,18,12],[0.45,-0.65,18,13],[-0.7,0.2,18,12],[0.7,0.05,18,12],[-0.15,0.75,20,12],[0.55,0.65,18,11]],
      4:[[-0.6,-0.65,18,13],[0.5,-0.7,18,14],[-0.75,0.15,18,13],[0.75,0.0,18,13],[-0.3,0.75,20,13],[0.45,0.7,18,12],[0.05,0.2,16,22]],
    }[tier].map(s=>({s,depth:s[0]+s[1]}));
    const center = cap ? {cap:1,depth:-0.05} : tier>=3 ? {temple:1,depth:-0.05} : null;
    const all=spots.concat(center?[center]:[]).sort((p,q)=>p.depth-q.depth);
    all.forEach((it,k)=>{
      if(it.cap){ const [px,py]=P(0,-0.1); isoBox(x,px,py+6,34,18,'#efe6d0',C,'dome'); flag(x,px+2,py-30,C); }
      else if(it.temple){ const [px,py]=P(0,-0.05); temple(x,px,py+8); }
      else { const [fx,fy,w,h]=it.s; const [px,py]=P(fx,fy); isoBox(x,px,py+4,w,h,'#eadcc0',roofs[k%roofs.length]); }
    });
    if(tier>=4){ const [px,py]=P(-0.15,-0.85); isoBox(x,px,py+2,14,34,'#d8d0c0',C); }
    if(walls){ wallSeg(x,...P(1,-1),...P(1,1),9); wallSeg(x,...P(1,1),...P(-1,1),9);
      for(const [fx,fy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const [px,py]=P(fx,fy); isoBox(x,px,py+4,12,16,'#b8b2a4','#6a645a','flat'); } }
    if(!cap){ const [px,py]=P(0.35,-0.1); flag(x,px,py-10,C); }
    ccache.set(key,cv); return cv;
  }

  // ---------- iconos SVG para la interfaz ----------
  const SV=(body,vb)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(vb||'0 0 24 24')+'">'+body+'</svg>')+'")';
  const IC={
    food:'<path d="M5 13c0-5 4-8 7-8s7 3 7 8v4H5z" fill="#e0a85a" stroke="#6b4318" stroke-width="1.5"/><path d="M8 10c1-1 2-1 3 0M12 9c1-1 2-1 3 0" stroke="#fff3d0" stroke-width="1.3" fill="none"/><rect x="4" y="16" width="16" height="3" rx="1" fill="#b57a35" stroke="#6b4318"/>',
    prod:'<path d="M4 6l7-3 3 3-7 3z" fill="#aab4bd" stroke="#333" stroke-width="1.3"/><path d="M9 8l9 11" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>',
    gold:'<circle cx="12" cy="12" r="8.5" fill="#f2c140" stroke="#8a6410" stroke-width="1.6"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#fff0a8" stroke-width="1.2"/><path d="M12 8v8" stroke="#8a6410" stroke-width="1.6"/>',
    trade:'<rect x="4" y="5" width="16" height="14" rx="2" fill="#f0d68a" stroke="#7a5a20" stroke-width="1.5"/><path d="M7 9h10M7 12h10M7 15h6" stroke="#7a5a20" stroke-width="1.3"/>',
    sci:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3" fill="#d8f2ff" stroke="#1d5a80" stroke-width="1.5"/><path d="M7 16h10l1.4 2.5a1 1 0 01-1 1.5H6.6a1 1 0 01-1-1.5z" fill="#3fb3f0"/>',
    gov:'<path d="M3 18l1-10 4 4 4-7 4 7 4-4 1 10z" fill="#f2c140" stroke="#8a6410" stroke-width="1.5"/><circle cx="12" cy="14" r="1.8" fill="#d23"/><rect x="3" y="18" width="18" height="2.5" fill="#c99a20" stroke="#8a6410"/>',
    turn:'<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9" fill="none" stroke="#6b4318" stroke-width="1.7"/><path d="M9 19c1-2 5-2 6 0z" fill="#e0b050"/>',
    att:'<path d="M19 3l-9 9 2 2 9-9V3z" fill="#dfe5ea" stroke="#333" stroke-width="1.2"/><path d="M6 13l5 5M8 16l-4 4" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/>',
    def:'<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="#3f7fd0" stroke="#1a3a6a" stroke-width="1.5"/><path d="M12 5v14M7 10h10" stroke="#e8eef5" stroke-width="1.6"/>',
    mov:'<path d="M8 3h5v10l6 3v4H5v-4l3-2z" fill="#a8743a" stroke="#4a2e10" stroke-width="1.5"/>',
    hp:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z" fill="#e53935" stroke="#7a1010" stroke-width="1.4"/>',
    happy:'<circle cx="12" cy="12" r="9" fill="#ffd54f" stroke="#8a6410" stroke-width="1.5"/><circle cx="9" cy="10" r="1.2"/><circle cx="15" cy="10" r="1.2"/><path d="M8 14c2 3 6 3 8 0" stroke="#000" stroke-width="1.5" fill="none"/>',
    angry:'<circle cx="12" cy="12" r="9" fill="#ef7a52" stroke="#7a2a10" stroke-width="1.5"/><path d="M7 8l3 1.5M17 8l-3 1.5" stroke="#000" stroke-width="1.5"/><path d="M8 17c2-3 6-3 8 0" stroke="#000" stroke-width="1.5" fill="none"/>',
    star:'<path d="M12 2l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7L2 9.5 9 9z" fill="#ffd54f" stroke="#8a6410" stroke-width="1.3"/>',
    peace:'<path d="M4 14c3 0 5-2 6-5 2 3 5 4 9 3-2 4-6 6-10 6-2 0-4-1-5-4z" fill="#fff" stroke="#555" stroke-width="1.3"/><path d="M14 17c2 1 3 3 3 4" stroke="#5a9a3a" stroke-width="1.6" fill="none"/>',
    war:'<path d="M4 4l13 13M20 4L7 17" stroke="#dfe5ea" stroke-width="3" stroke-linecap="round"/><path d="M4 4l13 13M20 4L7 17" stroke="#333" stroke-width="1" fill="none"/><path d="M15 19l4-4M9 19l-4-4" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/>',
    build:'<path d="M3 9l9-6 9 6z" fill="#e8e0cc" stroke="#5a4a30" stroke-width="1.4"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8" stroke="#f6f1e4" stroke-width="2.2"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8" stroke="#5a4a30" stroke-width=".6"/><rect x="3" y="18" width="18" height="3" fill="#d8ceb4" stroke="#5a4a30"/>',
  };
  function iconCSS(){ let css=''; for(const n in IC) css+='.pi-'+n+'{background-image:'+SV(IC[n])+'}\n'; return css; }
  function icon(name){
    const k='ic:'+name; if(ucache.has(k)) return ucache.get(k);
    const img=new Image(); img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">'+IC[name]+'</svg>');
    ucache.set(k,img); return img;
  }
  const uurl=new Map();
  function unitURL(type,player){ const k=type+':'+player; if(!uurl.has(k)) uurl.set(k,unit(type,player).toDataURL()); return uurl.get(k); }
  function cityURL(size,walls,player,cap){ const cv=city(size,walls,player,cap); const [b,x]=mk(TW,TH*2); x.drawImage(tile(1,0,0),0,TH); x.drawImage(cv,0,0); return b.toDataURL(); }
  return {TW,TH,tile,blend,feature,unit,boat,city,icon,iconCSS,unitURL,cityURL,shade};
})();
