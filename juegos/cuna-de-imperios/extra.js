'use strict';
/* Cuna de Imperios — caravanas, bárbaros, diplomacia avanzada, preguntas, objetivos, escenarios y multijugador */

const CFG = (typeof CONFIG!=='undefined') ? CONFIG : {preguntas:true, turnosEntrePreguntas:[7,12], barbaros:true, turnoInicioBarbaros:20, objetivosObligatorios:[], nota:'puntuacion', multijugador:true};
const civN = p => CIVS[G.players[p].civ].n;

// ================= CARAVANAS Y RUTAS COMERCIALES =================
function caravanOptions(u){
  const i=idx(u.x,u.y), c=cityAt(i), res={};
  if(!c || !UNITS[u.t].trade) return res;
  if(c.o===u.o && c.prod && c.prod.k==='w') res.wonder=c;
  const home=G.cities.find(h=>h.id===u.home);
  if(home && c!==home && (c.o===u.o || !atWar(u.o,c.o)) && dist(home.x,home.y,c.x,c.y)>=8 && (home.tr||[]).length<3 && !(home.tr||[]).some(r=>r[0]===c.id)) res.route=c;
  return res;
}
function establishRoute(u){
  const o=caravanOptions(u); if(!o.route) return false;
  const c=o.route, home=G.cities.find(h=>h.id===u.home);
  const d=dist(home.x,home.y,c.x,c.y), foreign=c.o!==u.o;
  const v=Math.max(1,Math.floor((home.size+c.size)/6+d/8))+(foreign?2:0);
  (home.tr=home.tr||[]).push([c.id,v]); (c.tr=c.tr||[]).push([home.id,Math.ceil(v/2)]);
  const bonus=Math.round((d+10)*(home.size+c.size)/(foreign?6:9));
  G.players[u.o].gold+=bonus; G.players[u.o].sci+=Math.round(bonus/2);
  if(foreign && G.att) G.att[c.o][u.o]=Math.min(10,(G.att[c.o][u.o]||0)+1.5);
  if(isH(u.o)) HOOK.log('🐪 Ruta comercial entre '+home.name+' y '+c.name+': +'+v+' de comercio por turno y '+bonus+' de oro.',c.x,c.y);
  if(foreign && isH(c.o)) HOOK.log('🐪 Los '+civN(u.o)+' abren una ruta comercial con '+c.name+'.',c.x,c.y);
  killUnit(u); return true;
}
function helpWonder(u){
  const o=caravanOptions(u); if(!o.wonder) return false;
  o.wonder.sh+=UNITS.caravana.c;
  if(isH(u.o)) HOOK.log('🐪 La caravana aporta '+UNITS.caravana.c+' de producción a '+WONDERS[o.wonder.prod.id].n+' en '+o.wonder.name+'.',o.wonder.x,o.wonder.y);
  killUnit(u); return true;
}

// ================= BÁRBAROS =================
function barbIndex(){ return G.players.findIndex(P=>P.barb); }
function eraTech(){
  const ks=G.players.filter(P=>!P.barb && P.alive).map(P=>P.techs.reduce((a,b)=>a+b,0));
  const k=ks.length?Math.max(...ks):0; return k<8?0 : k<16?1 : k<24?2 : k<32?3 : 4;
}
function spawnBarbarians(){
  const b=barbIndex(); if(b<0 || !CFG.barbaros || G.turn<(CFG.turnoInicioBarbaros||20)) return;
  if(Math.random()>[0.025,0.045,0.07][G.diff]) return;
  if(G.units.filter(u=>u.o===b).length >= 4+2*G.players.filter(P=>P.alive&&!P.barb).length) return;
  const cs=G.cities.filter(c=>!G.players[c.o].barb); if(!cs.length) return;
  const tgt=cs[ri(cs.length)], ti=idx(tgt.x,tgt.y);
  let spot=-1;
  for(let k=0;k<80 && spot<0;k++){
    const x=tgt.x+ri(17)-8, y=tgt.y+ri(17)-8; if(!inMap(x,y)) continue;
    const i=idx(x,y), d=dist(x,y,tgt.x,tgt.y);
    if(d<5||d>8||!isLand(i)||G.own[i]>=0||unitsAt(i).length||G.cont[i]!==G.cont[ti]) continue;
    spot=i;
  }
  if(spot<0) return;
  const types=[['guerrero','arquero'],['jinete','espadachin','arquero'],['caballero','espadachin','catapulta'],['mosquetero','caballero','canon'],['fusilero','husar','artilleria']][eraTech()];
  const n=2+ri(2)+(G.turn>150?1:0);
  for(let k=0;k<n;k++){ const u=newUnit(types[ri(types.length)],b,ix(spot),iy(spot)); u.ai={born:G.turn}; }
  if(isH(tgt.o)) HOOK.log('⚠️ Se ha visto una horda bárbara cerca de '+tgt.name+'.',ix(spot),iy(spot));
}
function aiBarbarian(p){
  for(const u of G.units.filter(x=>x.o===p)){
    if(u.dead) continue;
    if(!u.ai) u.ai={born:G.turn};
    if(G.turn-u.ai.born>45 && Math.random()<0.15){ killUnit(u); continue; }
    const here=idx(u.x,u.y);
    // atacar lo que tenga al lado
    let acted=false;
    for(const n of neighbors(here)){
      if(u.mv<=0 || u.dead) break;
      const e=enemyAt(n,u.o); if(e<0) continue;
      if(!unitsAt(n).length){ if(cityAt(n) && isLand(n)){ tryMove(u,n); acted=true; } continue; }
      if(battleOdds(u,n)>=0.3){ tryMove(u,n); acted=true; }
    }
    if(acted || u.dead || u.mv<=0) continue;
    let best=null, bd=1e9;
    for(const c of G.cities){ if(G.players[c.o].barb) continue; const ci=idx(c.x,c.y); if(G.cont[ci]!==G.cont[here]) continue; const d=dist(u.x,u.y,c.x,c.y); if(d<bd&&d<=16){ bd=d; best=ci; } }
    if(best==null){ if(Math.random()<0.2) killUnit(u); continue; }
    const path=findPath(u,best,{attack:true}); if(!path) continue;
    for(const st of path){ if(u.mv<=0||u.dead) break; if(enemyAt(st,u.o)>=0) break; if(tryMove(u,st)!=='ok') break; }
  }
}

// ================= DIPLOMACIA =================
function ensureAtt(){ const n=G.players.length; if(!G.att || G.att.length!==n) G.att=Array.from({length:n},()=>new Array(n).fill(0)); }
function relName(a,b){ const r=G.rel[a][b]; return r===1?'guerra':r===2?'alianza':'paz'; }
function allied(a,b){ return a!==b && G.rel[a][b]===2; }
function techValue(ti){ return TECHS[ti].pre.length + TECHS.slice(0,ti+1).length*0.05 + 1; }
function attitude(b,a){ ensureAtt(); return G.att[b][a]||0; }
function moodTxt(v){ return v>=5?'muy amistosa':v>=2?'amistosa':v>-2?'neutral':v>-5?'recelosa':'hostil'; }
function commonEnemy(a,b){ return G.players.some((P,o)=>o!==a&&o!==b&&P.alive&&!P.barb&&atWar(a,o)&&atWar(b,o)); }
function proposeAlliance(a,b){
  if(G.rel[a][b]!==0 || G.players[b].barb) return false;
  const v=attitude(b,a) + (commonEnemy(a,b)?4:0) + (militaryPower(a)>militaryPower(b)*0.8?1:0);
  return v>=3 || (v>=1 && Math.random()<0.3);
}
function makeAlliance(a,b){
  G.rel[a][b]=G.rel[b][a]=2; G.peaceT[a][b]=G.peaceT[b][a]=G.turn;
  if(isH(a)) HOOK.log('🤝 Alianza firmada con los '+civN(b)+'.');
  if(isH(b)) HOOK.log('🤝 Alianza firmada con los '+civN(a)+'.');
}
function breakAlliance(a,b){
  if(G.rel[a][b]!==2) return;
  G.rel[a][b]=G.rel[b][a]=0; ensureAtt(); G.att[b][a]=(G.att[b][a]||0)-4;
  if(isH(b)) HOOK.log('Los '+civN(a)+' han roto su alianza contigo.');
}
function tradeTech(a,b,give,get){
  const Pa=G.players[a], Pb=G.players[b];
  if(atWar(a,b) || Pb.techs[give] || Pa.techs[get] || !Pa.techs[give] || !Pb.techs[get]) return false;
  const ok = techValue(give) >= techValue(get)*0.85 && attitude(b,a)>=-2;
  if(!ok) return false;
  Pa.techs[get]=1; Pb.techs[give]=1; if(Pa.research===get) Pa.research=-1; if(Pb.research===give) Pb.research=-1;
  ensureAtt(); G.att[b][a]+=0.5; return true;
}
function techPrice(a,ti){ return Math.round(techCost(a)*0.7+40); }
function buyTech(a,b,ti){
  const Pa=G.players[a], Pb=G.players[b], price=techPrice(a,ti);
  if(atWar(a,b) || !Pb.techs[ti] || Pa.techs[ti] || Pa.gold<price || attitude(b,a)<-1) return false;
  Pa.gold-=price; Pb.gold+=price; Pa.techs[ti]=1; if(Pa.research===ti) Pa.research=-1; return true;
}
function demandTribute(a,b){
  const Pb=G.players[b]; ensureAtt();
  const amount=Math.max(10,Math.floor(Pb.gold*0.3));
  if(militaryPower(a) > militaryPower(b)*1.4 && Pb.gold>=10){
    Pb.gold-=amount; G.players[a].gold+=amount; G.att[b][a]-=3; return amount;
  }
  G.att[b][a]-=2; if(Math.random()<0.25) declareWar(b,a); return 0;
}
function giveGold(a,b,amt){ const Pa=G.players[a]; if(Pa.gold<amt) return false; Pa.gold-=amt; G.players[b].gold+=amt; ensureAtt(); G.att[b][a]=Math.min(10,(G.att[b][a]||0)+amt/25); return true; }
function driftAttitudes(){
  ensureAtt(); const n=G.players.length;
  for(let a=0;a<n;a++) for(let b=0;b<n;b++){ if(a===b) continue; let v=G.att[a][b]||0;
    v += G.rel[a][b]===1 ? -0.15 : G.rel[a][b]===2 ? 0.1 : 0.03; v*=0.985; G.att[a][b]=Math.max(-10,Math.min(10,Math.round(v*100)/100)); }
}

// ================= PREGUNTAS Y OBJETIVOS =================
function pickQuestion(p){
  const P=G.players[p], era=eraNow();
  const asked=new Set(String(P.qAsk||'').split('.').filter(Boolean).map(Number));
  let pool=PREGUNTAS.map((q,i)=>i).filter(i=>PREGUNTAS[i].e<=era && !asked.has(i));
  if(!pool.length){ P.qAsk=''; pool=PREGUNTAS.map((q,i)=>i).filter(i=>PREGUNTAS[i].e<=era); }
  const cur=pool.filter(i=>PREGUNTAS[i].e===era);
  const from = cur.length && Math.random()<0.7 ? cur : pool;
  return from[ri(from.length)];
}
function questionDue(p){ const P=G.players[p]; return CFG.preguntas && !P.ai && G.turn>=(P.nextQ||0) && G.turn>=4; }
function scheduleQuestion(p){ const [a,b]=CFG.turnosEntrePreguntas||[7,12]; G.players[p].nextQ=G.turn+a+ri(Math.max(1,b-a+1)); }
function answerQuestion(p,qi,ok){
  const P=G.players[p];
  P.qTot=(P.qTot||0)+1; P.qAsk=(P.qAsk||'')+qi+'.';
  scheduleQuestion(p);
  if(!ok) return '';
  P.qOk=(P.qOk||0)+1;
  if(Math.random()<0.5){ const g=25+Math.floor(G.turn/4); P.gold+=g; return '+'+g+' de oro'; }
  const s=Math.max(10,Math.round(techCost(p)*0.2)); P.sci+=s; return '+'+s+' de ciencia';
}
function checkObjectives(p){
  const P=G.players[p], done=new Set(String(P.obj||'').split('.').filter(Boolean)), nw=[];
  for(const o of OBJETIVOS){ if(!done.has(o.id)){ let ok=false; try{ ok=o.f(p); }catch(e){} if(ok){ done.add(o.id); nw.push(o); } } }
  P.obj=[...done].join('.'); return nw;
}
function objDone(p,id){ return String(G.players[p].obj||'').split('.').includes(id); }

// ================= ESCENARIOS =================
function setupScenario(id){
  const S=ESCENARIOS[id]; if(!S) return;
  const byName={}; G.players.forEach((P,p)=>{ byName[CIVS[P.civ].n]=p; });
  G.turn=turnForYear(S.year); G.startTurn=G.turn;
  const TECH_LIST=n=>n.map(t=>TECH_IDX[t]).filter(x=>x!=null);
  for(const name in S.civs){
    const p=byName[name]; if(p==null) continue;
    const C=S.civs[name], P=G.players[p];
    for(const ti of TECH_LIST(C.techs)) P.techs[ti]=1;
    P.gov=C.gov||'despotismo'; P.rate=Math.min(P.rate,GOVS[P.gov].sciMax); P.gold=60+C.cities.length*15;
    let first=true;
    for(const [nm,lat,lon,size,blds] of C.cities){
      let cell=geoToCell(G.mapId,lat,lon); if(cell<0) continue;
      if(!isLand(cell) || cityAt(cell)){ // buscar tierra libre cercana
        let best=-1,bd=99; for(let dy=-3;dy<=3;dy++) for(let dx=-3;dx<=3;dx++){ const x=ix(cell)+dx,y=iy(cell)+dy; if(!inMap(x,y)) continue; const j=idx(x,y); if(isLand(j)&&!cityAt(j)&&Math.max(Math.abs(dx),Math.abs(dy))<bd){ bd=Math.max(Math.abs(dx),Math.abs(dy)); best=j; } }
        if(best<0) continue; cell=best;
      }
      if(G.cities.some(c=>dist(c.x,c.y,ix(cell),iy(cell))<2)) continue;
      const c={id:G.nextId++, o:p, x:ix(cell), y:iy(cell), nc:nm, name:nm, size, food:0, sh:0, prod:null, b:{}, cap:first?1:0, born:G.turn, tr:[]};
      for(const b of blds) if(BUILDINGS[b]) c.b[b]=1;
      G.cities.push(c); G.cat[cell]=c; first=false;
      // terreno ya trabajado alrededor
      for(const n of neighbors(cell)){ if(!isLand(n)) continue; if(Math.random()<0.7) G.imp[n]|=IMP_ROAD; if(CAN_IRR[G.ter[n]] && Math.random()<0.5) G.imp[n]=(G.imp[n]|IMP_IRR)&~IMP_MINE; }
      G.imp[cell]|=IMP_ROAD;
    }
    computeTerritory();
    const cs=G.cities.filter(c=>c.o===p);
    for(const c of cs){
      const def=bestUnit(c,'d'); if(def){ const u=newUnit(def,p,c.x,c.y,c.id); u.fort=1; if(c.cap||c.size>=5){ const u2=newUnit(def,p,c.x,c.y,c.id); u2.fort=1; } }
      if(Math.random()<0.4) newUnit('trabajador',p,c.x,c.y,c.id);
    }
    const cap=cs[0];
    if(cap) for(const t of (C.army||[])){
      if(!UNITS[t]) continue;
      let x=cap.x, y=cap.y;
      if(UNITS[t].naval){ const coast=cs.find(c=>neighbors(idx(c.x,c.y)).some(n=>!isLand(n)&&!G.void[n])); if(!coast) continue; x=coast.x; y=coast.y; }
      newUnit(t,p,x,y,cap.id);
    }
    for(const w of (C.wonders||[])){ if(cs[0]) G.wonders[w]=cs[0].id; }
    for(const c of cs) c.prod = P.ai ? aiChooseProd(c) : {k:'u',id:bestUnit(c,'d')||'guerrero'};
  }
  for(const [a,b] of (S.wars||[])){ const pa=byName[a], pb=byName[b]; if(pa!=null&&pb!=null){ G.rel[pa][pb]=G.rel[pb][pa]=1; G.peaceT[pa][pb]=G.peaceT[pb][pa]=G.turn; } }
  // todos se conocen
  for(let a=0;a<G.players.length;a++) for(let b=0;b<G.players.length;b++) if(!G.players[a].barb && !G.players[b].barb) G.met[a][b]=1;
  // cada humano conoce los alrededores de sus ciudades
  for(const p of humanList()){
    const ex=G.expl[p];
    for(const c of G.cities.filter(c=>c.o===p)) for(let dy=-6;dy<=6;dy++) for(let dx=-6;dx<=6;dx++){ const x=c.x+dx,y=c.y+dy; if(inMap(x,y)) ex[idx(x,y)]=1; }
  }
}

// ================= MULTIJUGADOR =================
function humanList(){ return G.players.map((P,p)=>(!P.ai&&P.alive)?p:-1).filter(p=>p>=0); }
function switchHuman(p){
  G.human=p;
  if(!G.expl) G.expl={};
  if(!G.expl[p]) G.expl[p]=new Uint8Array(G.W*G.H);
  G.explored=G.expl[p];
  updateVisibility();
}
// devuelve el siguiente humano de esta ronda, o -1 si toca la fase de la IA
function nextHumanInRound(){
  const hs=humanList(); const k=hs.indexOf(G.human);
  return (k>=0 && k<hs.length-1) ? hs[k+1] : -1;
}
