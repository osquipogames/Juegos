'use strict';
/* Cuna de Imperios — inteligencia artificial */

const AI_TECH_PRIORITY = ['bronce','alfareria','navegacion','ceremonias','escritura','monarquia','mamposteria','moneda','arqueria','hierro','equitacion','matematicas','filosofia','construccion','feudalismo','republica','astronomia','monoteismo','universidad'];

function aiPickResearch(p){
  const P=G.players[p], av=availableTechs(p);
  if(!av.length){ P.research=-1; return; }
  av.sort((a,b)=>{
    const pa=AI_TECH_PRIORITY.indexOf(TECHS[a].id), pb=AI_TECH_PRIORITY.indexOf(TECHS[b].id);
    return (pa<0?99+a:pa)-(pb<0?99+b:pb);
  });
  P.research = av[Math.random()<0.7 ? 0 : ri(Math.min(3,av.length))];
}
function isAtWarAny(p){ return G.players.some((P,o)=>P.alive && !P.barb && atWar(p,o)); }
function bestUnit(c, by){
  let best=null, bv=-1;
  for(const k of UNIT_KEYS){
    const U=UNITS[k]; if(U.civil || U.naval) continue;
    if(!canBuild(c,{k:'u',id:k})) continue;
    let v = by==='d' ? U.d*10 + U.a - U.c/20 : by==='a' ? U.a*10 + U.m*3 + U.d - U.c/20 : 0;
    if(v>bv){ bv=v; best=k; }
  }
  return best;
}
function aiTargetCities(){
  let land=0; for(let i=0;i<G.ter.length;i++) if(G.cont[i]===G.mainCont) land++;
  return clamp(Math.round(land/G.players.length/22), 5, 14);
}
function aiChooseProd(c){
  const p=c.o, i=idx(c.x,c.y);
  const mine=G.units.filter(u=>u.o===p);
  const cities=G.cities.filter(x=>x.o===p);
  const defenders=unitsAt(i).filter(u=>u.o===p && !UNITS[u.t].civil && !UNITS[u.t].naval).length;
  const war=isAtWarAny(p);
  const needDef = 1 + (war?1:0) + (c.size>=8?1:0);
  if(G.players[p].barb) return defenders<1 ? {k:'u',id:bestUnit(c,'d')||'guerrero'} : {k:'g'};
  if(defenders<needDef){ const k=bestUnit(c,'d'); if(k) return {k:'u',id:k}; }
  const settlers=mine.filter(u=>UNITS[u.t].settle).length;
  const target=G._aiTarget || (G._aiTarget=aiTargetCities());
  if(cities.length+settlers<target && settlers<2 && c.size>=2 && !(war && Math.random()<0.5)) return {k:'u',id:'colono'};
  const workers=mine.filter(u=>u.t==='trabajador').length;
  if(workers<Math.ceil(cities.length*0.6)) return {k:'u',id:'trabajador'};
  const mil=mine.filter(u=>!UNITS[u.t].civil && !UNITS[u.t].naval).length;
  const coastal=neighbors(i).some(n=>!isLand(n)&&!G.void[n]);
  if(coastal){
    const navy=mine.filter(u=>UNITS[u.t].naval).length;
    let bestN=null; for(const k of UNIT_KEYS){ const U=UNITS[k]; if(U.naval && canBuild(c,{k:'u',id:k}) && (!bestN || U.a+U.d>UNITS[bestN].a+UNITS[bestN].d)) bestN=k; }
    if(bestN && navy < Math.ceil(cities.length/3) && Math.random()<(war?0.25:0.1)) return {k:'u',id:bestN};
  }
  if(hasTech(p,'moneda') && cities.length>=3 && mine.filter(u=>UNITS[u.t].trade).length<2){
    const wonderCity=cities.some(x=>x.prod && x.prod.k==='w' && x!==c);
    if(Math.random()<(wonderCity?0.18:0.07)) return {k:'u',id:'caravana'};
  }
  if(war && mil<cities.length*2.5 && Math.random()<0.6){ const k=bestUnit(c,'a'); if(k) return {k:'u',id:k}; }
  if(!war && mil<cities.length*1.4 && Math.random()<0.25){ const k=bestUnit(c,'a'); if(k) return {k:'u',id:k}; }
  // edificios
  const order=[];
  if(c.size>=3) order.push('templo');
  order.push('granero','biblioteca','mercado');
  if(war) order.unshift('murallas');
  if(c.size>=6) order.push('acueducto','coliseo');
  order.push('universidad','banco');
  if(c.size>=9) order.push('catedral');
  order.push('fabrica','murallas','central','bolsa');
  if(c.size>=14) order.push('alcantarillado');
  order.push('cuartel');
  // maravillas en ciudades productivas
  const st=cityStats(c);
  if(st.net>=4 && Math.random()<0.35){
    const building=new Set(G.cities.filter(x=>x.o===p && x.prod && x.prod.k==='w').map(x=>x.prod.id));
    const ws=WND_KEYS.filter(w=>canBuild(c,{k:'w',id:w}) && !building.has(w));
    if(ws.includes('proyecto')) return {k:'w',id:'proyecto'};
    if(ws.length) return {k:'w',id:ws[ri(ws.length)]};
  }
  for(const b of order) if(canBuild(c,{k:'b',id:b})) return {k:'b',id:b};
  if(WND_KEYS.some(w=>canBuild(c,{k:'w',id:w}))){ const ws=WND_KEYS.filter(w=>canBuild(c,{k:'w',id:w})); return {k:'w',id:ws.includes('proyecto')?'proyecto':ws[0]}; }
  if(mil<cities.length*3){ const k=bestUnit(c,'a'); if(k) return {k:'u',id:k}; }
  return {k:'g'};
}

// ---------- turno de la IA ----------
function aiTurn(p){
  const P=G.players[p];
  // gobierno
  if(P.gov==='despotismo' && hasTech(p,'monarquia')) setGovernment(p,'monarquia');
  else if(P.gov==='monarquia' && hasTech(p,'republica') && !isAtWarAny(p) && G.turn>120 && Math.random()<0.05) setGovernment(p,'republica');
  P.rate = P.gold<40 ? Math.max(30,GOVS[P.gov].sciMax-30) : GOVS[P.gov].sciMax;
  if(P.research<0) aiPickResearch(p);
  // comprar defensa urgente
  if(isAtWarAny(p)){
    for(const c of G.cities.filter(c=>c.o===p)){
      const i=idx(c.x,c.y);
      if(!unitsAt(i).some(u=>u.o===p && !UNITS[u.t].civil) && c.prod && c.prod.k==='u' && !UNITS[c.prod.id].civil){
        if(buyCost(c)<=P.gold) buyItem(c);
      }
    }
  }
  // gastar el oro sobrante
  if(P.gold>150){
    const cs=G.cities.filter(c=>c.o===p && c.prod && c.prod.k!=='g' && c.sh>0).sort((a,b)=>buyCost(a)-buyCost(b));
    for(const c of cs){ const k=buyCost(c); if(k>0 && P.gold-k>=80) buyItem(c); }
  }
  // actualizar producción si algo cambió
  for(const c of G.cities) if(c.o===p && (!c.prod || !canBuild(c,c.prod))) c.prod=aiChooseProd(c);
  aiUnits(p);
}

function aiUnits(p){
  const units=G.units.filter(u=>u.o===p);
  const myCities=G.cities.filter(c=>c.o===p);
  const war=G.players.map((P,o)=>P.alive && atWar(p,o));
  const anyWar=war.some((x,o)=>x && !G.players[o].barb);
  // guarniciones
  const garrison=new Set();
  for(const c of myCities){
    const i=idx(c.x,c.y);
    const need=1+(anyWar?1:0)+(c.size>=8?1:0);
    const here=unitsAt(i).filter(u=>u.o===p && !UNITS[u.t].civil && !UNITS[u.t].naval).sort((a,b)=>UNITS[b.t].d-UNITS[a.t].d);
    here.slice(0,need).forEach(u=>{ garrison.add(u); u.fort=1; });
    if(here.length<need){
      // enviar la unidad libre más cercana
      let best=null, bd=1e9;
      for(const u of units){
        if(UNITS[u.t].civil || UNITS[u.t].naval || garrison.has(u) || u.dead) continue;
        if(cityAt(idx(u.x,u.y)) && cityAt(idx(u.x,u.y)).o===p && unitsAt(idx(u.x,u.y)).filter(x=>x.o===p&&!UNITS[x.t].civil).length<=need) continue;
        const d=dist(u.x,u.y,c.x,c.y); if(d<bd && sameRegion(p,idx(u.x,u.y),i)){ bd=d; best=u; }
      }
      if(best && bd<15){ garrison.add(best); best.ai={role:'gar', t:i}; }
    }
  }
  const reservedSites=new Set(), reservedJobs=new Set();
  for(const u of units){
    if(u.dead) continue;
    const U=UNITS[u.t];
    if(U.naval) aiNaval(u, war);
    else if(U.trade) aiCaravan(u);
    else if(U.settle) aiSettler(u, reservedSites);
    else if(U.work) aiWorker(u, reservedJobs);
    else if(U.ign) aiExplorer(u);
    else if(garrison.has(u)){
      if(u.ai && u.ai.role==='gar'){ u.gt=u.ai.t; followGoto(u); if(idx(u.x,u.y)===u.ai.t){ u.fort=1; u.ai=null; } }
      else u.fort=1;
    }
    else aiMilitary(u, war, anyWar, myCities);
  }
}

function aiSettler(u, reserved){
  const here=idx(u.x,u.y);
  if(u.ai && u.ai.site!=null && !canFoundAt(u.ai.site,u.o)) u.ai=null;
  if(!u.ai || u.ai.site==null){
    let best=-1, bv=-1e9;
    const R=10;
    for(let dy=-R;dy<=R;dy++) for(let dx=-R;dx<=R;dx++){
      const x=u.x+dx, y=u.y+dy; if(!inMap(x,y)) continue;
      const i=idx(x,y);
      if(!sameRegion(u.o,i,here) || reserved.has(i)) continue;
      if(!canFoundAt(i,u.o)) continue;
      if(G.cities.some(c=>dist(c.x,c.y,x,y)<4)) continue;
      if(G.ter[i]===T_MOUNT) continue;
      const ownNear=G.cities.some(c=>c.o===u.o && dist(c.x,c.y,x,y)<=7);
      const v=siteScore(i) - dist(u.x,u.y,x,y)*2.2 + (ownNear?6:0);
      if(v>bv){ bv=v; best=i; }
    }
    if(best<0){
      // no hay sitio: trabajar como obrero
      aiWorker(u,new Set()); return;
    }
    u.ai={site:best};
  }
  reserved.add(u.ai.site);
  if(here===u.ai.site){ foundCity(u); return; }
  u.gt=u.ai.site; followGoto(u);
  if(!u.dead && idx(u.x,u.y)===u.ai.site && u.mv>=0) foundCity(u);
  else if(!u.dead && u.gt<0 && idx(u.x,u.y)!==u.ai.site) u.ai=null;
}

function bestJobAt(i, p){
  const t=G.ter[i], im=G.imp[i];
  if(cityAt(i)) return null;
  const fake={t:'trabajador',x:ix(i),y:iy(i),o:p};
  if(MINE_P[t]>=2 && !(im&IMP_MINE) && t===T_HILLS) return 'mine';
  if(CAN_IRR[t] && !(im&IMP_IRR) && !(im&IMP_MINE) && canWork(fake,'irr')) return 'irr';
  if(ROAD_T[t] && !(im&IMP_ROAD)) return 'road';
  if(t===T_MOUNT && !(im&IMP_MINE) && G.spec[i]>=0) return 'mine';
  return null;
}
function aiWorker(u, reserved){
  const here=idx(u.x,u.y);
  if(u.task) return; // trabajando
  if(u.ai && u.ai.job!=null){
    if(here===u.ai.job){
      const k=bestJobAt(here,u.o);
      if(k && canWork(u,k)){ u.task={k,p:0}; u.ai=null; return; }
      u.ai=null;
    } else { reserved.add(u.ai.job); u.gt=u.ai.job; followGoto(u); if(!u.dead && idx(u.x,u.y)===u.ai.job){ const k=bestJobAt(u.ai.job,u.o); if(k&&canWork(u,k)){ u.task={k,p:0}; } u.ai=null; } return; }
  }
  // buscar trabajo
  let best=-1, bv=-1e9;
  for(const c of G.cities){
    if(c.o!==u.o || !sameRegion(u.o,idx(c.x,c.y),here)) continue;
    for(const i of cityTiles(c)){
      if(reserved.has(i) || G.own[i]!==u.o || !isLand(i)) continue;
      const k=bestJobAt(i,u.o); if(!k) continue;
      const near=dist(c.x,c.y,ix(i),iy(i))<=1 ? 3 : 0;
      const v=(k==='irr'?6:k==='mine'?5:3) + near + (G.spec[i]>=0?4:0) - dist(u.x,u.y,ix(i),iy(i))*1.2;
      if(v>bv){ bv=v; best=i; }
    }
  }
  if(best<0){ u.sleep = u.o===G.human ? 0 : 1; return; }
  reserved.add(best);
  u.ai={job:best};
  if(here===best){ const k=bestJobAt(best,u.o); if(k&&canWork(u,k)) u.task={k,p:0}; u.ai=null; return; }
  u.gt=best; followGoto(u);
  if(!u.dead && idx(u.x,u.y)===best){ const k=bestJobAt(best,u.o); if(k&&canWork(u,k)) u.task={k,p:0}; u.ai=null; }
}

function aiExplorer(u){
  if(G.turn>80 && u.o!==G.human){ killUnit(u); return; }
  let guard=0;
  while(u.mv>0 && guard++<6){
    const opts=neighbors(idx(u.x,u.y)).filter(n=>isLand(n) && enemyAt(n,u.o)<0);
    if(!opts.length) return;
    // preferir alejarse de casa
    const home=G.cities.find(c=>c.o===u.o) || u;
    opts.sort((a,b)=>(dist(ix(b),iy(b),home.x,home.y)+Math.random()*3)-(dist(ix(a),iy(a),home.x,home.y)+Math.random()*3));
    if(tryMove(u,opts[0])!=='ok') return;
  }
}

function aiMilitary(u, war, anyWar, myCities){
  const here=idx(u.x,u.y);
  if(u.hp<5 && cityAt(here) && cityAt(here).o===u.o){ u.fort=1; return; }
  for(const n of neighbors(here)){ if(u.mv<=0||u.dead) break; const us=unitsAt(n); if(us.length && G.players[us[0].o].barb && battleOdds(u,n)>=0.55) tryMove(u,n); }
  if(u.dead || u.mv<=0) return;
  if(!anyWar){
    // volver a la ciudad propia más cercana con menos tropas
    if(cityAt(here) && cityAt(here).o===u.o){ u.fort=1; return; }
    let best=null, bd=1e9;
    for(const c of myCities){ if(!sameRegion(u.o,idx(c.x,c.y),here)) continue; const d=dist(u.x,u.y,c.x,c.y)+unitsAt(idx(c.x,c.y)).length*2; if(d<bd){ bd=d; best=c; } }
    if(best){ u.gt=idx(best.x,best.y); followGoto(u); }
    else u.fort=1;
    return;
  }
  // atacar unidades adyacentes débiles
  let guard=0;
  while(u.mv>0 && !u.dead && guard++<4){
    let acted=false;
    for(const n of neighbors(idx(u.x,u.y))){
      const e=enemyAt(n,u.o); if(e<0 || !war[e]) continue;
      if(!unitsAt(n).length){ const c=cityAt(n); if(c && !UNITS[u.t].civil){ tryMove(u,n); acted=true; break; } continue; }
      const odds=battleOdds(u,n);
      const th = cityAt(n) ? (UNITS[u.t].siege?0.35:0.45) : 0.55;
      if(odds>=th){ tryMove(u,n); acted=true; break; }
    }
    if(!acted) break;
  }
  if(u.dead || u.mv<=0) return;
  // objetivo: ciudad enemiga más cercana en el mismo continente
  if(!u.ai || u.ai.tc==null || !G.cities.some(c=>idx(c.x,c.y)===u.ai.tc && war[c.o])){
    let best=null, bd=1e9;
    for(const c of G.cities){
      if(!war[c.o]) continue;
      const ci=idx(c.x,c.y); if(!sameRegion(u.o,ci,here)) continue;
      const d=dist(u.x,u.y,c.x,c.y) + unitsAt(ci).length*1.5 + (G.cont[ci]!==G.cont[here]?8:0); if(d>30) continue;
      if(d<bd){ bd=d; best=ci; }
    }
    u.ai = best!=null ? {tc:best} : null;
  }
  if(!u.ai){ if(!(cityAt(here)&&cityAt(here).o===u.o)){ const c=myCities[0]; if(c){ u.gt=idx(c.x,c.y); followGoto(u);} } else u.fort=1; return; }
  const tc=u.ai.tc, tx=ix(tc), ty=iy(tc);
  const d=dist(u.x,u.y,tx,ty);
  if(d<=2){
    const friends=G.units.filter(o=>o.o===u.o && !UNITS[o.t].civil && dist(o.x,o.y,tx,ty)<=3).length;
    if(friends<3 && d===2){ u.fort=1; return; }
    if(d===1){
      const odds=battleOdds(u,tc);
      if(odds>=0.3 || (UNITS[u.t].siege && odds>0.2) || !unitsAt(tc).length){ tryMove(u,tc); return; }
      u.fort=1; return;
    }
  }
  // acercarse, atravesando hacia una casilla adyacente al objetivo
  const path=findPath(u,tc,{attack:true});
  if(!path){ u.ai=null; return; }
  let g2=0;
  for(const step of path){
    if(u.mv<=0 || u.dead || g2++>6) break;
    if(step===tc) break;
    if(enemyAt(step,u.o)>=0) break;
    if(tryMove(u,step)!=='ok') break;
    if(dist(u.x,u.y,tx,ty)<=2) break;
  }
}

// ---------- barcos y caravanas ----------
function aiNaval(u, war){
  const here=idx(u.x,u.y);
  if(war.some(x=>x)){
    let best=-1, bd=1e9;
    for(const e of G.units){ if(!war[e.o] || e.dead) continue; const ei=idx(e.x,e.y); const d=dist(u.x,u.y,e.x,e.y); if(d>10 || d>=bd) continue; if(isLand(ei) && !neighbors(ei).some(n=>!isLand(n)&&!G.void[n])) continue; bd=d; best=ei; }
    if(best>=0){
      if(dist(u.x,u.y,ix(best),iy(best))===1){ if(battleOdds(u,best)>=0.5) tryMove(u,best); return; }
      const path=findPath(u,best,{attack:true});
      if(path){ for(const st of path){ if(u.mv<=0||u.dead) break; if(st===best){ if(battleOdds(u,best)>=0.5) tryMove(u,best); break; } if(tryMove(u,st)!=='ok') break; } return; }
    }
  }
  const c=cityAt(here); if(c && c.o===u.o){ u.sleep = !war.some(x=>x); return; }
  let best=null, bd=1e9;
  for(const cc of G.cities){ if(cc.o!==u.o) continue; const d=dist(u.x,u.y,cc.x,cc.y); if(d<bd && neighbors(idx(cc.x,cc.y)).some(n=>!isLand(n)&&!G.void[n])){ bd=d; best=cc; } }
  if(best){ u.gt=idx(best.x,best.y); followGoto(u); }
}
function aiCaravan(u){
  const here=idx(u.x,u.y), o=caravanOptions(u);
  if(o.wonder){ helpWonder(u); return; }
  if(o.route && (!u.ai || u.ai.cv===here)){ establishRoute(u); return; }
  if(!u.ai || u.ai.cv==null || !cityAt(u.ai.cv)){
    const home=G.cities.find(h=>h.id===u.home); let best=-1, bv=-1e9;
    for(const c of G.cities){
      const ci=idx(c.x,c.y); if(!sameRegion(u.o,ci,here)) continue;
      if(c.o===u.o && c.prod && c.prod.k==='w'){ const v=50-dist(u.x,u.y,c.x,c.y); if(v>bv){ bv=v; best=ci; } continue; }
      if(!home || c===home || atWar(u.o,c.o)) continue;
      const d=dist(home.x,home.y,c.x,c.y); if(d<8 || d>26 || (home.tr||[]).some(r=>r[0]===c.id) || (home.tr||[]).length>=3) continue;
      const v=d*0.8+(c.o!==u.o?6:0)+c.size-dist(u.x,u.y,c.x,c.y)*1.2; if(v>bv){ bv=v; best=ci; }
    }
    if(best<0){ killUnit(u); return; }
    u.ai={cv:best};
  }
  u.gt=u.ai.cv; followGoto(u);
  if(!u.dead && idx(u.x,u.y)===u.ai.cv){ const o2=caravanOptions(u); if(o2.wonder) helpWonder(u); else if(o2.route) establishRoute(u); else u.ai=null; }
  else if(!u.dead && u.gt<0) u.ai=null;
}

// ---------- diplomacia de la IA ----------
function aiDiplomacy(){
  const n=G.players.length; ensureAtt();
  for(let a=0;a<n;a++){
    const A=G.players[a]; if(!A.ai || !A.alive || A.barb) continue;
    for(let b=0;b<n;b++){
      const B=G.players[b];
      if(a===b || !B.alive || B.barb || !G.met[a][b]) continue;
      const since=G.turn-G.peaceT[a][b];
      const pa=militaryPower(a), pb=militaryPower(b), att=G.att[a][b]||0, human=!B.ai;
      const rel=G.rel[a][b];
      if(rel===0){
        if(G.turn>=25 && since>=20){
          const near=G.cities.some(c=>c.o===a && G.cities.some(d=>d.o===b && dist(c.x,c.y,d.x,d.y)<=12));
          if(near){
            const ratio=pa/Math.max(1,pb);
            let prob = ratio>1.5 ? 0.025 : ratio>1.1 ? 0.008 : 0.002;
            prob *= att<-3 ? 2.5 : att>3 ? 0.25 : 1;
            if(human) prob*=[0.6,1,1.4][G.diff];
            if(Math.random()<prob){ declareWar(a,b); continue; }
          }
        }
        // exigir tributo a un vecino débil
        if(G.turn>40 && pa>pb*1.6 && Math.random()<0.012){
          const amount=Math.max(15,Math.floor(B.gold*0.3));
          if(human){ HOOK.askTribute(a,b,amount,paid=>{ if(paid && B.gold>=amount){ B.gold-=amount; A.gold+=amount; G.att[a][b]+=2; } else { G.att[a][b]-=3; if(Math.random()<0.4) declareWar(a,b); } }); }
          else if(B.gold>=amount && pb<pa*0.7){ B.gold-=amount; A.gold+=amount; }
          continue;
        }
        // proponer alianza frente a un enemigo común
        if(commonEnemy(a,b) && att>=1 && Math.random()<0.04){
          if(human) HOOK.askAlliance(a,b,ok=>{ if(ok) makeAlliance(a,b); else G.att[a][b]-=1; });
          else if(proposeAlliance(a,b)) makeAlliance(a,b);
          continue;
        }
        // intercambio de tecnologías
        if(Math.random()<(human?0.012:0.02) && att>=-1){
          const mine=[], theirs=[];
          TECHS.forEach((t,ti)=>{ if(A.techs[ti]&&!B.techs[ti]) mine.push(ti); if(B.techs[ti]&&!A.techs[ti]) theirs.push(ti); });
          if(mine.length && theirs.length){
            const give=mine[ri(mine.length)], get=theirs[ri(theirs.length)];
            if(human) HOOK.offerTrade(a,b,give,get,ok=>{ if(ok){ A.techs[get]=1; B.techs[give]=1; if(A.research===get) A.research=-1; if(B.research===give) B.research=-1; G.att[a][b]+=1; } });
            else tradeTech(a,b,get,give);
          }
        }
      } else if(rel===1){
        if(since<12) continue;
        if(human){
          if(pa<pb*0.9 && Math.random()<0.06){
            HOOK.askPeace(a, ok=>{ if(ok) makePeace(a,b); else G.peaceT[a][b]=G.peaceT[b][a]=G.turn; }, b);
          }
        } else if(a<b && Math.random()<(att>-3?0.03:0.01)) makePeace(a,b);
      } else if(rel===2){
        if(att<-4 && Math.random()<0.05) breakAlliance(a,b);
      }
    }
  }
}
