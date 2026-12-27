'use strict';
/* Cuna de Imperios — lógica del juego */

let G = null;            // estado de la partida
let LOGP = -1;           // jugador humano destinatario del próximo mensaje
function isH(p){ if(G && G.players[p] && !G.players[p].ai){ LOGP=p; return true; } return false; }
const HOOK = {           // la interfaz sustituye estas funciones
  log(){}, popup(){}, cityDone(){}, refresh(){}, gameOver(){}, moved(){}, combat(){}, askTribute(a,b,amt,cb){cb(Math.random()<0.5);}, askAlliance(a,b,cb){cb(Math.random()<0.5);}, offerTrade(a,b,g,t,cb){cb(Math.random()<0.5);}, askPeace(a,cb){cb(Math.random()<0.5);}
};

// ---------- utilidades ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rnd = () => Math.random();
const ri = n => Math.floor(Math.random()*n);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
function idx(x,y){ return y*G.W + x; }
function ix(i){ return i % G.W; }
function iy(i){ return (i / G.W) | 0; }
function inMap(x,y){ return x>=0 && y>=0 && x<G.W && y<G.H; }
function dist(ax,ay,bx,by){ return Math.max(Math.abs(ax-bx), Math.abs(ay-by)); }
function neighbors(i){
  const x=ix(i), y=iy(i), out=[];
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){
    if(!dx && !dy) continue;
    const nx=x+dx, ny=y+dy; if(inMap(nx,ny)) out.push(idx(nx,ny));
  }
  return out;
}
const CITY_RADIUS = [];
for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ if(Math.abs(dx)===2 && Math.abs(dy)===2) continue; CITY_RADIUS.push([dx,dy]); }
function cityTiles(c){
  const out=[];
  for(const [dx,dy] of CITY_RADIUS){ const x=c.x+dx, y=c.y+dy; if(inMap(x,y)) out.push(idx(x,y)); }
  return out;
}
function isLand(i){ return G.ter[i] !== T_OCEAN; }
function hasTech(p, id){ return id==null || G.players[p].techs[TECH_IDX[id]] === 1; }
function yearOf(t){
  t=Math.max(0,t-1);
  let y=-4000;
  const steps=[[75,50],[75,20],[100,5],[100,2],[1000,1]];
  let r=t;
  for(const [n,s] of steps){ const k=Math.min(r,n); y+=k*s; r-=k; if(r<=0) break; }
  if(y>=0 && y<1) y=1;
  return y<0 ? (-y)+' a. C.' : y+' d. C.';
}

// ---------- ruido y mapa ----------
function makeNoise(seed){
  const r=mulberry32(seed), P=256, g=new Float32Array(P*P);
  for(let i=0;i<g.length;i++) g[i]=r();
  const s=t=>t*t*(3-2*t);
  return (x,y)=>{
    const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
    const v=(a,b)=>g[(a&255)*P+(b&255)];
    const a=v(xi,yi), b=v(xi+1,yi), c=v(xi,yi+1), d=v(xi+1,yi+1);
    const u=s(xf), w=s(yf);
    return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;
  };
}
function fbm(n,x,y,o){ let s=0,a=1,f=1,t=0; for(let i=0;i<o;i++){ s+=a*n(x*f,y*f); t+=a; a*=.5; f*=2; } return s/t; }

function decodeRealMap(id){
  const m=REAL_MAPS[id]; let str=''; m.d.replace(/([a-hv])(\d+),|([a-hv])/g,(a,c,n,c2)=>{ str+= c ? c.repeat(+n) : c2; return ''; });
  return {m,str};
}
function realGeo(id,x,y){ // centro de la casilla -> [lat,lon]
  const m=REAL_MAPS[id], N=m.N, uc=x-y, vc=x+y+1;
  const lonC=(m.lon[0]+m.lon[1])/2, latC=(m.lat[0]+m.lat[1])/2, geoH=m.lat[1]-m.lat[0];
  return [latC-(vc-(N-1))/(m.V/2)*geoH/2, lonC+uc/(m.U/2)*(m.lon[1]-m.lon[0])/2];
}
function geoToCell(id,lat,lon){
  const m=REAL_MAPS[id], N=m.N;
  const lonC=(m.lon[0]+m.lon[1])/2, latC=(m.lat[0]+m.lat[1])/2, geoH=m.lat[1]-m.lat[0];
  if(lon<m.lon[0]||lon>m.lon[1]||lat<m.lat[0]||lat>m.lat[1]) return -1;
  const uc=(lon-lonC)/((m.lon[1]-m.lon[0])/2)*(m.U/2), vc=(latC-lat)/(geoH/2)*(m.V/2)+(N-1);
  const x=Math.round((uc+vc-1)/2), y=Math.round((vc-1-uc)/2);
  return (x>=0&&y>=0&&x<N&&y<N) ? y*N+x : -1;
}
function finishMap(r){
  const N=G.W*G.H;
  // recursos
  for(let i=0;i<N;i++){
    const t=G.ter[i]; if(G.void[i]) continue;
    if(t===T_OCEAN){ if(neighbors(i).some(isLand) && r()<0.09) G.spec[i]=0; continue; }
    if(r()<0.075) G.spec[i]=t;
  }
  G.imp=new Uint8Array(N);
  computeContinents();
  // profundidad del mar (0 = costa)
  G.depth=new Uint8Array(N).fill(9); const q=[];
  for(let i=0;i<N;i++) if(!isLand(i) && !G.void[i] && neighbors(i).some(isLand)){ G.depth[i]=0; q.push(i); }
  for(let h=0;h<q.length;h++){ const c=q[h]; if(G.depth[c]>=3) continue; for(const n of neighbors(c)) if(!isLand(n) && !G.void[n] && G.depth[n]>G.depth[c]+1){ G.depth[n]=G.depth[c]+1; q.push(n); } }
}
function generateMap(){
  if(G.mapId && REAL_MAPS[G.mapId]){
    const {m,str}=decodeRealMap(G.mapId);
    G.W=G.H=m.N; const N=m.N*m.N;
    G.ter=new Uint8Array(N); G.spec=new Int8Array(N).fill(-1); G.void=new Uint8Array(N);
    for(let i=0;i<N;i++){ const c=str[i]; if(c==='v'){ G.void[i]=1; G.ter[i]=T_OCEAN; } else G.ter[i]='abcdefgh'.indexOf(c); }
    G.river=new Uint8Array(N); if(m.r) m.r.split('.').forEach(v=>{ const k=parseInt(v,36); if(k>=0&&k<N&&G.ter[k]!==T_OCEAN) G.river[k]=1; });
    finishMap(mulberry32(G.seed+303));
    return;
  }
  const {W,H,seed}=G, N=W*H;
  const n1=makeNoise(seed), n2=makeNoise(seed+101), n3=makeNoise(seed+202), r=mulberry32(seed+303);
  const elev=new Float32Array(N);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const dx=(x-W/2)/(W/2), dy=(y-H/2)/(H/2);
    const d=Math.sqrt(dx*dx*0.85+dy*dy*1.1);
    elev[idx(x,y)] = fbm(n1,x/11,y/11,4) - d*d*0.6 + (x===0||y===0||x===W-1||y===H-1 ? -2 : 0);
  }
  const sorted=Array.from(elev).sort((a,b)=>a-b);
  const sea=sorted[Math.floor(N*0.56)];
  const landVals=sorted.slice(Math.floor(N*0.56));
  const mountT=landVals[Math.floor(landVals.length*0.93)], hillT=landVals[Math.floor(landVals.length*0.80)];
  G.ter=new Uint8Array(N); G.spec=new Int8Array(N).fill(-1); G.void=new Uint8Array(N);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=idx(x,y), e=elev[i];
    if(e<sea){ G.ter[i]=T_OCEAN; continue; }
    const lat=Math.abs(y-H/2)/(H/2) + (n3(x/5,y/5)-0.5)*0.15;
    const moist=fbm(n2,x/8,y/8,3);
    let t;
    if(e>=mountT) t=T_MOUNT;
    else if(e>=hillT) t=T_HILLS;
    else if(lat>0.84) t=T_TUNDRA;
    else if(moist<0.40 && lat<0.55) t=T_DESERT;
    else if(moist>0.60) t=T_FOREST;
    else t = n3(x/3.3,y/3.3)>0.5 ? T_GRASS : T_PLAINS;
    G.ter[i]=t;
  }
  G.river=new Uint8Array(N);
  const cand=[]; for(let i=0;i<N;i++) if((G.ter[i]===T_MOUNT||G.ter[i]===T_HILLS) && r()<0.12) cand.push(i);
  let made=0;
  for(const s of cand){
    if(made>=Math.round(N/160)) break;
    const path=[s], seen=new Set([s]); let c=s, ok=false;
    for(let k=0;k<40;k++){
      const x=ix(c), y=iy(c);
      const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>inMap(a,b)).map(([a,b])=>idx(a,b)).filter(n=>!seen.has(n));
      if(!nb.length) break;
      if(nb.some(n=>!isLand(n))){ ok=true; break; }
      if(nb.some(n=>G.river[n])){ ok=true; break; }
      nb.sort((a,b)=>elev[a]-elev[b]);
      const nx=nb[0]; if(elev[nx]>elev[c]+0.02) break;
      seen.add(nx); path.push(nx); c=nx;
    }
    if(ok && path.length>=4){ for(const p of path) if(G.ter[p]!==T_MOUNT) G.river[p]=1; made++; }
  }
  finishMap(r);
}
// el continente se recalcula al cargar (no se guarda)
function computeContinents(){
  const N=G.W*G.H; G.cont=new Int16Array(N).fill(-1);
  let cid=0, sizes=[];
  for(let i=0;i<N;i++){
    if(G.cont[i]>=0 || !isLand(i)) continue;
    let q=[i], sz=0; G.cont[i]=cid;
    while(q.length){ const c=q.pop(); sz++; for(const nb of neighbors(c)) if(G.cont[nb]<0 && isLand(nb)){ G.cont[nb]=cid; q.push(nb);} }
    sizes.push(sz); cid++;
  }
  G.mainCont = sizes.indexOf(Math.max(...sizes));
}

// ---------- rendimiento de casillas ----------
function tileYield(i, owner, cityCenter){
  const t=G.ter[i], T=TERRAIN[t], im=G.imp[i];
  let f=T.f, p=T.p, tr=T.t;
  const s=G.spec[i]; if(s>=0){ f+=SPECIAL[s].f; p+=SPECIAL[s].p; tr+=SPECIAL[s].t; }
  if(G.river && G.river[i]) tr+=1;
  if((im&IMP_IRR) || (cityCenter && CAN_IRR[t])) f+=1;
  if(im&IMP_MINE) p+=MINE_P[t];
  if((im&IMP_ROAD) || cityCenter) tr+=ROAD_T[t];
  if(cityCenter && p<1) p=1;
  if(owner!=null){
    const gov=GOVS[G.players[owner].gov];
    if(gov.bonus && tr>0) tr+=1;
    if(gov.penalty){ if(f>2) f--; if(p>2) p--; if(tr>2) tr--; }
  }
  return {f,p,t:tr};
}

// ---------- índices auxiliares ----------
function rebuildIndex(){
  const N=G.W*G.H;
  G.uat=new Array(N); for(let i=0;i<N;i++) G.uat[i]=null;
  for(const u of G.units){ const i=idx(u.x,u.y); (G.uat[i]||(G.uat[i]=[])).push(u); }
  G.cat=new Array(N).fill(null);
  for(const c of G.cities) G.cat[idx(c.x,c.y)]=c;
  computeTerritory();
}
function unitsAt(i){ return G.uat[i] || []; }
function cityAt(i){ return G.cat[i]; }
function computeTerritory(){
  const N=G.W*G.H; G.own=new Int8Array(N).fill(-1);
  const best=new Float32Array(N).fill(99);
  for(const c of G.cities){
    for(const [dx,dy] of CITY_RADIUS){
      const x=c.x+dx, y=c.y+dy; if(!inMap(x,y)) continue;
      const i=idx(x,y), d=Math.abs(dx)+Math.abs(dy)+c.id*1e-6;
      if(d<best[i]){ best[i]=d; G.own[i]=c.o; }
    }
  }
}
function placeUnit(u){ const i=idx(u.x,u.y); (G.uat[i]||(G.uat[i]=[])).push(u); }
function unplaceUnit(u){ const i=idx(u.x,u.y), a=G.uat[i]; if(!a) return; const k=a.indexOf(u); if(k>=0) a.splice(k,1); if(!a.length) G.uat[i]=null; }

// ---------- creación ----------
function newUnit(type, o, x, y, home){
  const u={id:G.nextId++, t:type, o, x, y, hp:10, mv:UNITS[type].m*3, vet:0, fort:0, sleep:0, home:home==null?-1:home, task:null, gt:-1, auto:0, ai:null};
  G.units.push(u); placeUnit(u);
  return u;
}
function killUnit(u){
  unplaceUnit(u);
  const k=G.units.indexOf(u); if(k>=0) G.units.splice(k,1);
  u.dead=1;
}
function nextCityName(p){
  const P=G.players[p], list=CIVS[P.civ].cities;
  const code=P.civ*1000+P.nameIdx; P.nameIdx++; return code;
}
function cityNameFromCode(code){
  if(typeof code==='string') return code;
  const civ=Math.floor(code/1000), k=code%1000, list=CIVS[civ].cities;
  return k<list.length ? list[k] : list[k%list.length]+' '+(['II','III','IV','V','VI'][Math.floor(k/list.length)-1]||'N');
}
function canFoundAt(i, p){
  if(!isLand(i) || cityAt(i)) return false;
  const x=ix(i), y=iy(i);
  for(const c of G.cities) if(dist(c.x,c.y,x,y)<3) return false;
  if(G.own[i]>=0 && G.own[i]!==p) return false;
  return true;
}
function foundCity(u){
  const i=idx(u.x,u.y);
  if(!canFoundAt(i,u.o)) return null;
  const p=u.o;
  const nc=nextCityName(p);
  const c={id:G.nextId++, o:p, x:u.x, y:u.y, nc, name:cityNameFromCode(nc), size:1, food:0, sh:0, prod:null, b:{}, cap:0, born:G.turn};
  if(!G.cities.some(cc=>cc.o===p)) c.cap=1;
  G.cities.push(c); G.cat[i]=c;
  G.imp[i]|=IMP_ROAD;
  killUnit(u);
  computeTerritory();
  c.prod = G.players[p].ai ? aiChooseProd(c) : {k:'u',id:'guerrero'};
  if(isH(p)){ HOOK.log('Fundada la ciudad de '+c.name+'.', c.x, c.y); }
  for(const uu of unitsAt(i)) if(uu.o===p) uu.home = uu.home<0 ? c.id : uu.home;
  updateVisibility();
  return c;
}

// ---------- nueva partida ----------
function newGame(opts){
  const sizes={pequeño:[48,32], mediano:[64,40], grande:[80,50]};
  const real = REAL_MAPS[opts.map] ? opts.map : null;
  const [W0,H0]=sizes[opts.map]||sizes.mediano;
  const scen = opts.scen && ESCENARIOS[opts.scen] ? ESCENARIOS[opts.scen] : null;
  const mapSel = scen ? scen.map : (REAL_MAPS[opts.map] ? opts.map : null);
  G={v:1, mapId:mapSel, seed:opts.seed||Math.floor(Math.random()*1e9), W:W0, H:H0, turn:0, human:0, diff:opts.diff||1, players:[], cities:[], units:[], nextId:1, wonders:{}, rel:[], met:[], peaceT:[], over:null, logs:[], scen:scen?opts.scen:null, mm:opts.mm||null, startTurn:1};
  generateMap();
  const W=G.W, H=G.H;
  const humans = (opts.humans && opts.humans.length) ? opts.humans : [{name:'', civ:opts.civ|0}];
  let civIds=humans.map(h=>h.civ|0);
  let pool=[...CIVS.keys()].filter(c=>!civIds.includes(c) && !CIVS[c].barb);
  if(scen){ const names=Object.keys(scen.civs); pool=names.map(nm=>CIVS.findIndex(c=>c.n===nm)).filter(c=>c>=0 && !civIds.includes(c)); }
  const n = scen ? civIds.length+pool.length : humans.length+(opts.rivals||4);
  if(scen){ while(pool.length) civIds.push(pool.shift()); }
  else if(real){
    // primero, civilizaciones cuyo origen histórico está dentro del mapa
    const inside=pool.filter(c=>{ const k=geoToCell(real,CIV_HOME[c][0],CIV_HOME[c][1]); return k>=0 && !G.void[k]; });
    const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=ri(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
    pool=shuffle(inside).concat(shuffle(pool.filter(c=>!inside.includes(c))));
    while(civIds.length<n) civIds.push(pool.shift());
  } else while(civIds.length<n){ civIds.push(pool.splice(ri(pool.length),1)[0]); }
  for(let p=0;p<n;p++){
    G.players.push({civ:civIds[p], ai:p>=humans.length, name:p<humans.length?(humans[p].name||''):'', gold:30, sci:0, research:-1, techs:new Uint8Array(TECHS.length), future:0, gov:'despotismo', nextGov:null, anarchy:0, rate:50, alive:1, nameIdx:0, score:0, qOk:0, qTot:0, qAsk:'', obj:'', nextQ:6});
  }
  const withBarb = opts.barb!==false && (typeof CONFIG==='undefined' || CONFIG.barbaros!==false);
  if(withBarb) G.players.push({civ:BARB_CIV, ai:true, barb:1, name:'', gold:0, sci:0, research:-1, techs:new Uint8Array(TECHS.length), future:0, gov:'despotismo', nextGov:null, anarchy:0, rate:0, alive:1, nameIdx:0, score:0});
  const NP=G.players.length;
  for(let a=0;a<NP;a++){ G.rel.push(new Array(NP).fill(0)); G.met.push(new Array(NP).fill(0)); G.peaceT.push(new Array(NP).fill(0)); }
  for(let a=0;a<NP;a++) G.met[a][a]=1;
  for(let a=0;a<NP;a++) for(let b=0;b<NP;b++) if(a!==b && (G.players[a].barb||G.players[b].barb)) G.rel[a][b]=1;
  G.att=Array.from({length:NP},()=>new Array(NP).fill(0));
  G.uat=new Array(W*H).fill(null); G.cat=new Array(W*H).fill(null); G.own=new Int8Array(W*H).fill(-1);
  G.expl={}; for(let p=0;p<humans.length;p++) G.expl[p]=new Uint8Array(W*H);
  G.explored=G.expl[0]; G.vis=new Uint8Array(W*H);
  if(scen){ setupScenario(opts.scen); for(const P of G.players) if(P.ai && !P.barb) aiPickResearch(G.players.indexOf(P)); switchHuman(0); updateContacts(); return; }
  // posiciones iniciales
  const contSize={}; for(let i=0;i<W*H;i++) if(G.cont[i]>=0) contSize[G.cont[i]]=(contSize[G.cont[i]]||0)+1;
  const good=i=>{ const t=G.ter[i]; return isLand(i) && (t===T_GRASS||t===T_PLAINS||t===T_HILLS||t===T_FOREST) && contSize[G.cont[i]]>=(real?25:1) && (real || G.cont[i]===G.mainCont); };
  const cand=[];
  for(let i=0;i<W*H;i++) if(good(i)) cand.push([i, siteScore(i)]);
  cand.sort((a,b)=>b[1]-a[1]);
  const starts=[];
  if(real){
    for(let p=0;p<n;p++){
      const home=geoToCell(real,CIV_HOME[civIds[p]][0],CIV_HOME[civIds[p]][1]);
      let best=-1, bv=-1e9;
      if(home>=0){
        const hx=ix(home), hy=iy(home);
        for(let dy=-9;dy<=9;dy++) for(let dx=-9;dx<=9;dx++){
          const x=hx+dx, y=hy+dy; if(!inMap(x,y)) continue; const i=idx(x,y);
          if(!good(i) || starts.some(s=>dist(ix(s),iy(s),x,y)<6)) continue;
          const v=siteScore(i)-dist(hx,hy,x,y)*4; if(v>bv){ bv=v; best=i; }
        }
      }
      if(best<0){ // sin origen en el mapa: el mejor sitio libre y alejado
        for(const [i,sc] of cand){ const d=starts.length?Math.min(...starts.map(s=>dist(ix(s),iy(s),ix(i),iy(i)))):99; if(d<8) continue; const v=sc+Math.min(d,20)*2; if(v>bv){ bv=v; best=i; } }
      }
      if(best<0) best=cand[ri(Math.min(50,cand.length))][0];
      starts.push(best);
    }
  } else {
    let minD=Math.floor(Math.min(W,H)/3.2);
    while(starts.length<n && minD>3){
      for(const [i] of cand){
        if(starts.length>=n) break;
        if(starts.every(s=>dist(ix(s),iy(s),ix(i),iy(i))>=minD)) starts.push(i);
      }
      if(starts.length<n){ starts.length=0; minD--; }
    }
  }
  for(let p=0;p<n;p++){
    const s=starts[p], x=ix(s), y=iy(s);
    newUnit('colono',p,x,y); newUnit('colono',p,x,y);
    if(G.expl[p]) for(let dy=-3;dy<=3;dy++) for(let dx=-3;dx<=3;dx++){ const xx=x+dx, yy=y+dy; if(inMap(xx,yy)) G.expl[p][idx(xx,yy)]=1; }
    const nb=neighbors(s).filter(isLand);
    const e=nb.length?nb[0]:s;
    newUnit('explorador',p,ix(e),iy(e));
    newUnit('guerrero',p,x,y);
  }
  G.turn=1;
  for(const P of G.players) if(P.ai && !P.barb) aiPickResearch(G.players.indexOf(P));
  switchHuman(0); updateContacts();
}

function siteScore(i){
  let s=0; const x=ix(i), y=iy(i);
  for(const [dx,dy] of CITY_RADIUS){
    const nx=x+dx, ny=y+dy; if(!inMap(nx,ny)) continue;
    const j=idx(nx,ny), yv=tileYield(j,null,j===i);
    const w=(Math.abs(dx)<=1&&Math.abs(dy)<=1)?1.3:1;
    s+=w*(yv.f*2.2+yv.p*1.4+yv.t*0.8);
  }
  const t=G.ter[i];
  if(t===T_HILLS) s+=4; if(t===T_GRASS||t===T_PLAINS) s+=2;
  if(neighbors(i).some(n=>!isLand(n))) s+=3; // costa
  if(G.river && G.river[i]) s+=4;
  return s;
}

// ---------- visibilidad ----------
function updateVisibility(){
  const p=G.human; G.vis.fill(0);
  const reveal=(x,y,r)=>{ for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ const nx=x+dx, ny=y+dy; if(inMap(nx,ny)){ const i=idx(nx,ny); G.vis[i]=1; G.explored[i]=1; } } };
  for(const u of G.units) if(u.o===p) reveal(u.x,u.y, (UNITS[u.t].ign||UNITS[u.t].naval||G.ter[idx(u.x,u.y)]===T_MOUNT)?2:1);
  for(const c of G.cities) if(c.o===p) reveal(c.x,c.y,2);
}
function updateContacts(){
  const n=G.players.length, pts=[];
  for(const u of G.units) pts.push([u.o,u.x,u.y]);
  for(const c of G.cities) pts.push([c.o,c.x,c.y]);
  for(let a=0;a<pts.length;a++) for(let b=a+1;b<pts.length;b++){
    const A=pts[a], B=pts[b]; if(A[0]===B[0] || G.met[A[0]][B[0]] || G.players[A[0]].barb || G.players[B[0]].barb) continue;
    if(dist(A[1],A[2],B[1],B[2])<=3){
      G.met[A[0]][B[0]]=G.met[B[0]][A[0]]=1;
      for(const [me,o] of [[A[0],B[0]],[B[0],A[0]]]){ if(G.players[o].barb || !isH(me)) continue; HOOK.log('Has contactado con los '+CIVS[G.players[o].civ].n+'.', B[1],B[2]); LOGP=me; HOOK.popup('Nuevo contacto','Tus exploradores han encontrado a los <b>'+CIVS[G.players[o].civ].n+'</b>. '+(G.rel[me][o]===1?'¡Estáis en guerra!':'De momento estáis en paz.')); }
    }
  }
}

// ---------- movimiento ----------
function canSail(p,i){
  if(G.void[i] || isLand(i)) return false;
  if(hasTech(p,'magnetismo')) return true;
  return hasTech(p,'navegacion') && neighbors(i).some(isLand);
}
function canEnter(p,i){ return isLand(i) || canSail(p,i); }
function sameRegion(p,a,b){ return G.cont[a]===G.cont[b] || hasTech(p,'navegacion'); }
function atWar(a,b){ return a!==b && G.rel[a][b]===1; }
function moveCost(u, from, to){
  if(!isLand(to) || !isLand(from)) return 3;
  if(UNITS[u.t].ign) return 1;
  if((G.imp[from]&IMP_ROAD || cityAt(from)) && (G.imp[to]&IMP_ROAD || cityAt(to))) return 1;
  return TERRAIN[G.ter[to]].mv*3;
}
function enemyAt(i, p){
  const us=unitsAt(i); if(us.length && us[0].o!==p) return us[0].o;
  const c=cityAt(i); if(c && c.o!==p) return c.o;
  return -1;
}
// devuelve: 'ok','attack','blocked','nomove'
function canEnterUnit(u,i){
  const U=UNITS[u.t];
  if(G.void[i]) return false;
  if(U.naval){
    if(isLand(i)){ const c=cityAt(i); return !!(c && c.o===u.o); }
    return U.coastal ? neighbors(i).some(isLand) : true;
  }
  return canEnter(u.o,i);
}
function tryMove(u, to){
  if(u.mv<=0) return 'nomove';
  const from=idx(u.x,u.y);
  if(!neighbors(from).includes(to)) return 'blocked';
  const ut=UNITS[u.t], naval=!!ut.naval;
  const e=enemyAt(to,u.o);
  if(e>=0){
    if(!atWar(u.o,e)) return 'blocked';
    const defs=unitsAt(to);
    if(defs.length){
      if(ut.a===0) return 'blocked';
      if(!naval && !isLand(from)) return 'blocked';
      if(!naval && !isLand(to) && defs.some(d=>UNITS[d.t].naval)) return 'blocked';
      attack(u,to); return 'attack';
    }
    if(ut.civil || naval || !isLand(to)) return 'blocked';
    captureCity(cityAt(to), u.o);
  } else if(!canEnterUnit(u,to)) return 'blocked';
  unplaceUnit(u);
  u.x=ix(to); u.y=iy(to);
  placeUnit(u);
  u.mv=Math.max(0,u.mv-(naval?3:moveCost(u,from,to)));
  u.fort=0; u.sleep=0; u.task=null;
  HOOK.moved(u,from,to);
  if(u.o===G.human) updateVisibility();
  return 'ok';
}

// ---------- combate ----------
function attackStrength(u){ const ut=UNITS[u.t]; return ut.a*(u.vet?1.5:1)*(u.mv<3?u.mv/3:1); }
function defenseStrength(u, i, att){
  const ut=UNITS[u.t]; let d=ut.d; if(d<=0) return 0;
  if(!isLand(i)) return UNITS[u.t].naval ? d*(u.vet?1.5:1) : (u.vet?1.5:1)*Math.min(d,2)*0.5;
  d*=TERRAIN[G.ter[i]].def;
  if(G.river && G.river[i]) d*=1.25;
  const c=cityAt(i);
  if(u.fort || c) d*=1.5;
  if(c && (c.b.murallas || ownsWonder(c.o,'granmuralla'))) d*= (att && UNITS[att.t].siege) ? 1.5 : 3;
  if(ut.pike && att && UNITS[att.t].mounted) d*=2;
  if(u.vet) d*=1.5;
  return d;
}
function bestDefender(i, att){
  let best=null, bv=-1;
  for(const u of unitsAt(i)){ const v=defenseStrength(u,i,att)*u.hp; if(v>bv){ bv=v; best=u; } }
  return best;
}
function battleOdds(att, i){
  const def=bestDefender(i,att); if(!def) return 1;
  const A=attackStrength(att), D=defenseStrength(def,i,att);
  if(D===0) return 1; if(A===0) return 0;
  const p=A/(A+D); let win=0;
  for(let k=0;k<40;k++){ let ha=att.hp, hd=def.hp; while(ha>0&&hd>0){ if(Math.random()<p) hd-=2; else ha-=2; } if(hd<=0) win++; }
  return win/40;
}
function attack(att, i){
  const def=bestDefender(i,att);
  const A=attackStrength(att), D=defenseStrength(def,i,att);
  att.mv=Math.max(0,att.mv-3); att.fort=0;
  let ha=att.hp, hd=def.hp;
  if(D>0){ const p=A/(A+D); while(ha>0&&hd>0){ if(Math.random()<p) hd-=2; else ha-=2; } } else hd=0;
  att.hp=Math.max(0,ha); def.hp=Math.max(0,hd);
  HOOK.combat(att,def,i,idx(att.x,att.y),hd<=0,att.hp,def.hp);
  const aName=CIVS[G.players[att.o].civ].adj, dName=CIVS[G.players[def.o].civ].adj;
  const x=ix(i), y=iy(i);
  if(hd<=0){
    const c=cityAt(i);
    const stack=unitsAt(i).slice();
    if(c){ killUnit(def); }
    else { for(const s of stack) killUnit(s); }
    if(!att.vet && Math.random()<0.4) att.vet=1;
    if(isH(att.o)) HOOK.log('⚔️ Tu '+UNITS[att.t].n+' ha vencido a un '+UNITS[def.t].n+' '+dName+(!c&&stack.length>1?' (y a '+(stack.length-1)+' unidades más)':'')+'.',x,y);
    if(isH(def.o)) HOOK.log('💀 Has perdido un '+UNITS[def.t].n+' ante un '+UNITS[att.t].n+' '+aName+'.',x,y);
    if(c && c.size>1 && UNITS[att.t].siege && Math.random()<0.3){ c.size--; }
  } else {
    killUnit(att);
    if(!def.vet && Math.random()<0.4) def.vet=1;
    if(isH(att.o)) HOOK.log('💀 Tu '+UNITS[att.t].n+' ha caído atacando a un '+UNITS[def.t].n+' '+dName+'.',x,y);
    if(isH(def.o)) HOOK.log('🛡️ Tu '+UNITS[def.t].n+' ha rechazado a un '+UNITS[att.t].n+' '+aName+'.',x,y);
  }
}
function captureCity(c, p){
  const old=c.o, i=idx(c.x,c.y);
  const loot=Math.floor(G.players[old].gold*0.25);
  G.players[old].gold-=loot; G.players[p].gold+=loot;
  if(c.size<=1){
    G.cities.splice(G.cities.indexOf(c),1); G.cat[i]=null;
    if(isH(p)) HOOK.log('🔥 Has arrasado '+c.name+'.',c.x,c.y);
    if(isH(old)) HOOK.log('🔥 '+c.name+' ha sido arrasada.',c.x,c.y);
  } else {
    c.size--; c.o=p; c.prod=null; c.sh=0; c.food=0; c.cap=0;
    for(const k of Object.keys(c.b)) if(Math.random()<0.35) delete c.b[k];
    c.prod = G.players[p].ai ? aiChooseProd(c) : {k:'u',id:'guerrero'};
    if(isH(p)){ HOOK.log('🏴 ¡Has conquistado '+c.name+'! Botín: '+loot+' de oro.',c.x,c.y); }
    if(isH(old)){ HOOK.log('🏴 Los '+CIVS[G.players[p].civ].n+' han conquistado '+c.name+'.',c.x,c.y); }
  }
  // unidades cuyo hogar era la ciudad pasan a no tener hogar
  for(const u of G.units) if(u.home===c.id && u.o===old) u.home=-1;
  // wonders cambian de dueño automáticamente (van con la ciudad)
  ensureCapital(old); ensureCapital(p);
  computeTerritory();
  checkElimination(old);
}
function ensureCapital(p){
  const cs=G.cities.filter(c=>c.o===p);
  if(cs.length && !cs.some(c=>c.cap)){ cs.sort((a,b)=>b.size-a.size); cs[0].cap=1; }
  for(const c of cs) if(c.cap && cs.filter(x=>x.cap).length>1 && c!==cs.find(x=>x.cap)) c.cap=0;
}
function checkElimination(p){
  const P=G.players[p]; if(!P.alive || P.barb) return;
  if(G.cities.some(c=>c.o===p)) return;
  if(G.turn<5 || G.units.some(u=>u.o===p && UNITS[u.t].settle)){ return; }
  P.alive=0;
  for(const u of G.units.slice()) if(u.o===p) killUnit(u);
  HOOK.log('☠️ La civilización '+CIVS[P.civ].adj+' ha sido destruida.');
  if(p!==G.human) HOOK.popup('Civilización destruida','Los <b>'+CIVS[P.civ].n+'</b> han desaparecido de la historia.');
}

// ---------- ciudades ----------
function ownsWonder(p, w){ const cid=G.wonders[w]; if(cid==null) return false; const c=G.cities.find(c=>c.id===cid); return !!(c && c.o===p); }
function cityHasWonder(c,w){ return G.wonders[w]===c.id; }
function maxSize(c){ return c.b.alcantarillado ? 40 : c.b.acueducto ? 16 : 8; }
function foodBox(size){ return 14 + size*6; }
function capitalOf(p){ return G.cities.find(c=>c.o===p && c.cap); }

function cityWork(c){
  // elige casillas a trabajar de forma automática
  const tiles=[]; const center=idx(c.x,c.y);
  for(const i of cityTiles(c)){
    if(i===center || G.void[i]) continue;
    if(G.own[i]!==c.o) continue;
    const us=unitsAt(i); if(us.length && us[0].o!==c.o) continue;
    tiles.push(i);
  }
  const P=G.players[c.o];
  const yields=tiles.map(i=>[i,tileYield(i,c.o,false)]);
  const cy=tileYield(center,c.o,true);
  let f=cy.f, p=cy.p, t=cy.t; const worked=[];
  const used=new Set();
  for(let k=0;k<c.size && k<yields.length;k++){
    let best=-1, bv=-1e9;
    const need=c.size*2+2;
    for(let j=0;j<yields.length;j++){
      if(used.has(j)) continue;
      const [ti,y]=yields[j];
      if(G.taken && G.taken[ti] && G.taken[ti]!==c.id) continue;
      const fw = f<need ? 3.2 : 1.4;
      const v=y.f*fw + y.p*2 + y.t*1.2;
      if(v>bv){ bv=v; best=j; }
    }
    if(best<0) break;
    used.add(best); const [ti,y]=yields[best];
    if(G.taken) G.taken[ti]=c.id;
    worked.push(ti); f+=y.f; p+=y.p; t+=y.t;
  }
  // especialistas si sobran ciudadanos
  const spec=c.size-worked.length;
  t+=spec*2;
  if(c.tr) for(const [cid,v] of c.tr){ if(G.cities.some(x=>x.id===cid)) t+=v; }
  if(cityHasWonder(c,'coloso')) t+=worked.filter(i=>tileYield(i,c.o,false).t>0).length+1;
  return {worked, f, p, t, spec};
}
function cityStats(c){
  const P=G.players[c.o], gov=GOVS[P.gov];
  const w=cityWork(c);
  // descontento
  const nCities=G.cities.filter(x=>x.o===c.o).length;
  let content=CONTENT_BASE - (G.diff>=2 && P.ai===false ? 1:0);
  let unhappy=Math.max(0,c.size-content) + Math.floor(nCities/10);
  let relief=0;
  if(c.b.templo) relief+=2; if(c.b.coliseo) relief+=3; if(c.b.catedral) relief+=3;
  if(ownsWonder(c.o,'jardines')) relief+=1; if(ownsWonder(c.o,'grancated')) relief+=2;
  if(gov.martial){ const mil=unitsAt(idx(c.x,c.y)).filter(u=>u.o===c.o && !UNITS[u.t].civil).length; relief+=Math.min(3,mil); }
  unhappy=Math.max(0,Math.min(c.size,unhappy-relief));
  const contentN=c.size-unhappy;
  const disorder = unhappy>contentN;
  // producción
  let prodMul=1; if(c.b.fabrica) prodMul+=0.5; if(c.b.central) prodMul+=0.25; if(cityHasWonder(c,'piramides')) prodMul+=0.25;
  if(P.ai) prodMul*= [1,1.1,1.25][G.diff]||1;
  let shields=Math.floor(w.p*prodMul);
  // mantenimiento de unidades
  const home=G.units.filter(u=>u.home===c.id && u.o===c.o);
  const upkeep=Math.max(0, home.length-gov.free);
  const settlers=home.filter(u=>UNITS[u.t].settle).length;
  // corrupción
  const cap=capitalOf(c.o);
  const d=cap ? dist(cap.x,cap.y,c.x,c.y) : 20;
  const corr = c.cap ? 0 : Math.floor(w.t * Math.min(0.75, gov.corr*d/28));
  let trade=w.t-corr;
  if(disorder){ shields=0; trade=0; }
  let sciRate=P.rate/100; if(P.gov==='anarquia') sciRate=0;
  let sci=Math.round(trade*sciRate), gold=trade-sci;
  let sMul=1; if(c.b.biblioteca) sMul+=0.5; if(c.b.universidad) sMul+=0.5; if(ownsWonder(c.o,'granbiblio')) sMul+=0.25;
  if(P.ai) sMul*=[1,1.1,1.2][G.diff]||1;
  let gMul=1; if(c.b.mercado) gMul+=0.5; if(c.b.banco) gMul+=0.5; if(c.b.bolsa) gMul+=0.5;
  sci=Math.floor(sci*sMul); gold=Math.floor(gold*gMul);
  const foodSurplus = w.f - c.size*2 - settlers;
  let bUp=0; for(const k in c.b) if(BUILDINGS[k]) bUp+=BUILDINGS[k].u;
  return {w, unhappy, content:contentN, disorder, shields, upkeep, net:shields-upkeep, corr, trade, sci, gold, foodSurplus, bUp};
}
function prodCost(item){
  if(!item) return 0;
  if(item.k==='u') return UNITS[item.id].c;
  if(item.k==='b') return BUILDINGS[item.id].c;
  if(item.k==='w') return WONDERS[item.id].c;
  return 0;
}
function prodName(item){
  if(!item) return 'Nada';
  if(item.k==='u') return UNITS[item.id].n;
  if(item.k==='b') return BUILDINGS[item.id].n;
  if(item.k==='w') return WONDERS[item.id].n;
  return 'Comercio (oro)';
}
function canBuild(c, item){
  const p=c.o;
  if(item.k==='g') return true;
  if(item.k==='u'){
    const U=UNITS[item.id]; if(!hasTech(p,U.t)) return false;
    if(U.naval && !neighbors(idx(c.x,c.y)).some(n=>!isLand(n)&&!G.void[n])) return false;
    if(U.ob && UNITS[U.ob] && hasTech(p,UNITS[U.ob].t)) return false;
    return true;
  }
  if(item.k==='b'){
    const B=BUILDINGS[item.id]; if(c.b[item.id]) return false;
    if(!hasTech(p,B.t)) return false; if(B.req && !c.b[B.req]) return false;
    return true;
  }
  if(item.k==='w'){
    const Wd=WONDERS[item.id]; if(G.wonders[item.id]!=null) return false;
    return hasTech(p,Wd.t);
  }
  return false;
}
function buildList(c){
  const out=[];
  for(const k of UNIT_KEYS){ const it={k:'u',id:k}; if(canBuild(c,it)) out.push(it); }
  for(const k of BLD_KEYS){ const it={k:'b',id:k}; if(canBuild(c,it)) out.push(it); }
  for(const k of WND_KEYS){ const it={k:'w',id:k}; if(canBuild(c,it)) out.push(it); }
  out.push({k:'g'});
  return out;
}
function buyCost(c){
  if(!c.prod || c.prod.k==='g') return 0;
  const rem=prodCost(c.prod)-c.sh; if(rem<=0) return 0;
  let cost=2*rem + Math.floor(rem*rem/20);
  if(c.prod.k==='w') cost*=2;
  if(c.sh===0) cost*=2;
  return cost;
}
function buyItem(c){
  const cost=buyCost(c), P=G.players[c.o];
  if(cost<=0 || P.gold<cost) return false;
  P.gold-=cost; c.sh=prodCost(c.prod); return true;
}

function processCity(c){
  const P=G.players[c.o];
  const st=cityStats(c);
  // crecimiento
  c.food+=st.foodSurplus;
  if(c.food>=foodBox(c.size)){
    if(c.size<maxSize(c)){
      c.size++; c.food = c.b.granero ? Math.floor(foodBox(c.size)/2) : 0;
    } else { c.food=foodBox(c.size); if(isH(c.o) && G.turn%8===0) HOOK.log(c.name+' necesita '+(c.size>=16?'un Alcantarillado':'un Acueducto')+' para crecer.',c.x,c.y); }
  } else if(c.food<0){
    const s=G.units.find(u=>u.home===c.id && UNITS[u.t].settle);
    if(s){ killUnit(s); if(isH(c.o)) HOOK.log('Un colono de '+c.name+' se ha disuelto por falta de comida.',c.x,c.y); c.food=0; }
    else if(c.size>1){ c.size--; c.food=0; if(isH(c.o)) HOOK.log('🍂 Hambruna en '+c.name+'.',c.x,c.y); }
    else c.food=0;
  }
  if(st.disorder && isH(c.o)) HOOK.log('😠 Desórdenes civiles en '+c.name+'. Construye un templo o reduce su tamaño.',c.x,c.y);
  // producción
  if(st.net<0){
    const u=G.units.filter(u=>u.home===c.id).pop();
    if(u){ killUnit(u); if(isH(c.o)) HOOK.log(c.name+' no puede mantener su '+UNITS[u.t].n+' y lo disuelve.',c.x,c.y); }
  } else {
    if(!c.prod) c.prod = P.ai ? aiChooseProd(c) : null;
    if(c.prod && c.prod.k==='g'){ P.gold+=Math.floor(st.net/2); }
    else if(c.prod){
      if(!canBuild(c,c.prod)){
        // algo cambió (otra civ terminó la maravilla, unidad obsoleta…)
        if(c.prod.k==='w' && isH(c.o)) HOOK.log('Otra civilización ha terminado '+WONDERS[c.prod.id].n+'. '+c.name+' debe elegir otra cosa.',c.x,c.y);
        if(c.prod.k==='u'){ const up=UNITS[c.prod.id].ob; c.prod = up && canBuild(c,{k:'u',id:up}) ? {k:'u',id:up} : null; }
        else c.prod=null;
        if(!c.prod) c.prod = P.ai ? aiChooseProd(c) : null;
      }
      if(c.prod){
        c.sh+=st.net;
        const cost=prodCost(c.prod);
        if(c.sh>=cost) completeItem(c);
      } else c.sh+=st.net;
    }
  }
  return st;
}
function completeItem(c){
  const P=G.players[c.o], it=c.prod, cost=prodCost(it);
  if(it.k==='u'){
    if(UNITS[it.id].settle){
      if(c.size<2){ return; }
      c.size--;
    }
    const u=newUnit(it.id,c.o,c.x,c.y,c.id);
    if(c.b.cuartel && !UNITS[it.id].civil) u.vet=1;
    c.sh-=cost;
    if(isH(c.o)){
      HOOK.log(c.name+' ha entrenado: '+UNITS[it.id].n+'.',c.x,c.y);
      const home=G.units.filter(x=>x.home===c.id).length;
      if(UNITS[it.id].settle || home>=GOVS[P.gov].free){ c.prod=null; HOOK.cityDone(c); }
    }
    if(P.ai) c.prod=aiChooseProd(c);
  } else if(it.k==='b'){
    c.b[it.id]=1; c.sh-=cost;
    if(isH(c.o)){ HOOK.log('🏛️ '+c.name+' ha construido: '+BUILDINGS[it.id].n+'.',c.x,c.y); }
    c.prod = P.ai ? aiChooseProd(c) : null;
    if(!P.ai) HOOK.cityDone(c);
  } else if(it.k==='w'){
    G.wonders[it.id]=c.id; c.sh-=cost;
    HOOK.log('🌟 Los '+CIVS[P.civ].n+' han completado '+WONDERS[it.id].n+' en '+c.name+'.',c.x,c.y);
    const wh=(typeof ENCICLO!=='undefined' && ENCICLO.wonder[it.id]) ? '<p class="hist">📜 '+ENCICLO.wonder[it.id]+'</p>' : '';
    if(isH(c.o)) HOOK.popup('¡Maravilla completada!','<b>'+WONDERS[it.id].n+'</b> se alza en '+c.name+'.<br>'+WONDERS[it.id].d+wh);
    else HOOK.popup('Maravilla del mundo','Los <b>'+CIVS[P.civ].n+'</b> han completado <b>'+WONDERS[it.id].n+'</b>.');
    if(it.id==='taller'){ const av=availableTechs(c.o); if(av.length){ grantTech(c.o, av[ri(av.length)]); } }
    if(it.id==='proyecto'){ endGame(isH(c.o)?'win_sci':'lose_sci', c.o); }
    c.prod = P.ai ? aiChooseProd(c) : null;
    if(!P.ai) HOOK.cityDone(c);
  }
}

// ---------- ciencia ----------
function techCost(p){
  const k=G.players[p].techs.reduce((a,b)=>a+b,0)+G.players[p].future;
  const m=G.players[p].ai ? 1 : [0.9,1,1.1][G.diff];
  return Math.round((22+10*k+1.1*k*k)*m);
}
function availableTechs(p){
  const P=G.players[p], out=[];
  TECHS.forEach((t,i)=>{ if(!P.techs[i] && t.pre.every(id=>P.techs[TECH_IDX[id]])) out.push(i); });
  return out;
}
function grantTech(p, ti){
  const P=G.players[p];
  P.techs[ti]=1;
  if(isH(p)){
    const unlocks=techUnlocks(TECHS[ti].id);
    const hist=(typeof ENCICLO!=='undefined' && ENCICLO.tech[TECHS[ti].id]) ? '<p class="hist">📜 '+ENCICLO.tech[TECHS[ti].id]+'</p>' : '';
    HOOK.popup('🔬 Nuevo descubrimiento','Tus sabios han descubierto <b>'+TECHS[ti].n+'</b>.'+(unlocks.length?'<br>Permite: '+unlocks.join(', ')+'.':'')+hist);
  }
  if(P.research===ti) P.research=-1;
}
function techUnlocks(id){
  const out=[];
  for(const k of UNIT_KEYS) if(UNITS[k].t===id) out.push(UNITS[k].n);
  for(const k of BLD_KEYS) if(BUILDINGS[k].t===id) out.push(BUILDINGS[k].n);
  for(const k of WND_KEYS) if(WONDERS[k].t===id) out.push(WONDERS[k].n+' (maravilla)');
  for(const k in GOVS) if(GOVS[k].t===id) out.push('gobierno: '+GOVS[k].n);
  return out;
}
function processResearch(p, sci){
  const P=G.players[p];
  P.sci+=sci;
  if(P.research<0){
    if(P.ai) aiPickResearch(p);
    else { const av=availableTechs(p); if(!av.length){ /* tecnología futura */ } }
  }
  let guard=0;
  while(P.sci>=techCost(p) && guard++<3){
    if(P.research>=0){ P.sci-=techCost(p); grantTech(p,P.research); P.research=-1; if(P.ai) aiPickResearch(p); }
    else if(!availableTechs(p).length){ P.sci-=techCost(p); P.future++; if(isH(p)) HOOK.log('🔭 Tecnología futura '+P.future+' descubierta.'); }
    else break;
  }
}

// ---------- gobierno ----------
function setGovernment(p, g){
  const P=G.players[p];
  if(P.gov===g || P.gov==='anarquia') return;
  P.nextGov=g; P.gov='anarquia'; P.anarchy=2;
  if(isH(p)) HOOK.log('Revolución: 2 turnos de anarquía antes de la '+GOVS[g].n+'.');
}

// ---------- diplomacia ----------
function militaryPower(p){
  let s=0; for(const u of G.units) if(u.o===p && !UNITS[u.t].civil) s+=UNITS[u.t].a+UNITS[u.t].d;
  return s;
}
function declareWar(a,b,depth){
  if(G.rel[a][b]===1) return;
  G.rel[a][b]=G.rel[b][a]=1; G.peaceT[a][b]=G.peaceT[b][a]=G.turn;
  if(G.att){ G.att[b][a]=(G.att[b][a]||0)-5; }
  if(!depth) G.players.forEach((P,c)=>{
    if(c===a||c===b||!P.alive||P.barb) return;
    if(G.rel[b][c]===2 && P.ai && G.rel[c][a]!==1 && Math.random()<0.7) declareWar(c,a,1);
    if(G.rel[a][c]===2 && G.rel[c][b]===2) breakAlliance(c,b);
  });
  if(G.players[a].barb||G.players[b].barb) return;
  if(isH(b)) HOOK.popup('⚔️ ¡Guerra!','Los <b>'+CIVS[G.players[a].civ].n+'</b> te han declarado la guerra.');
  else if(isH(a)) HOOK.log('Has declarado la guerra a los '+CIVS[G.players[b].civ].n+'.');
  else if(G.met[G.human][a]||G.met[G.human][b]) HOOK.log('Los '+CIVS[G.players[a].civ].n+' han declarado la guerra a los '+CIVS[G.players[b].civ].n+'.');
}
function makePeace(a,b){
  G.rel[a][b]=G.rel[b][a]=0; G.peaceT[a][b]=G.peaceT[b][a]=G.turn;
  if(isH(a)) HOOK.log('🕊️ Paz firmada con los '+CIVS[G.players[b].civ].n+'.');
  if(isH(b)) HOOK.log('🕊️ Paz firmada con los '+CIVS[G.players[a].civ].n+'.');
  if(!isH(a) && !isH(b) && (G.met[G.human][a]||G.met[G.human][b])) { LOGP=-1; HOOK.log('Los '+CIVS[G.players[a].civ].n+' y los '+CIVS[G.players[b].civ].n+' han firmado la paz.'); }

  // expulsar unidades de ciudades ajenas (no debería ocurrir) — nada
}
function proposePeace(from, to){
  // ¿acepta la IA 'to'?
  const turns=G.turn-G.peaceT[from][to];
  if(turns<8) return false;
  const pt=militaryPower(to), pf=militaryPower(from);
  return pt < pf*1.2 || Math.random()<0.25;
}

// ---------- puntuación ----------
function score(p){
  const P=G.players[p];
  let s=0;
  for(const c of G.cities) if(c.o===p) s+=c.size;
  s+=P.techs.reduce((a,b)=>a+b,0)*2 + P.future*5;
  for(const w in G.wonders){ if(ownsWonder(p,w)) s+=10; }
  return s;
}
function endGame(kind, p){
  if(G.over) return;
  G.over={kind, p, turn:G.turn};
  HOOK.gameOver(kind,p);
}
function checkVictory(){
  if(G.over) return;
  const hs=G.players.map((P,p)=>(!P.ai&&P.alive)?p:-1).filter(p=>p>=0);
  if(!hs.length){ endGame('lose_conquest'); return; }
  const alive=G.players.map((P,p)=>(P.alive&&!P.barb)?p:-1).filter(p=>p>=0);
  if(alive.length===1){ endGame(G.players[alive[0]].ai?'lose_conquest':'win_conquest',alive[0]); return; }
}

// ---------- fin de turno ----------
function processWorkers(p){
  const work={};
  for(const u of G.units){
    if(u.o!==p || !u.task) continue;
    const i=idx(u.x,u.y); const key=i+':'+u.task.k;
    work[key]=(work[key]||0)+1;
  }
  for(const key in work){
    const [is,k]=key.split(':'); const i=+is;
    const us=unitsAt(i).filter(u=>u.o===p && u.task && u.task.k===k);
    let prog=0; for(const u of us){ u.task.p+=work[key]>1?1:1; prog=Math.max(prog,u.task.p); }
    const total=us.reduce((a,u)=>a+u.task.p,0);
    const need=WORK_TURNS[k][G.ter[i]];
    if(total>=need){
      if(k==='road') G.imp[i]|=IMP_ROAD;
      if(k==='irr'){ G.imp[i]=(G.imp[i]|IMP_IRR)&~IMP_MINE; }
      if(k==='mine'){ G.imp[i]=(G.imp[i]|IMP_MINE)&~IMP_IRR; }
      for(const u of us) u.task=null;
      if(isH(p)) HOOK.log('Mejora terminada: '+({road:'camino',irr:'regadío',mine:'mina'})[k]+'.',ix(i),iy(i));
    }
  }
}
function canWork(u,k){
  const i=idx(u.x,u.y), t=G.ter[i];
  if(!UNITS[u.t].work || !isLand(i)) return false;
  if(cityAt(i) && k!=='road') return false;
  if(k==='road') return !(G.imp[i]&IMP_ROAD) && !cityAt(i);
  if(k==='irr') return CAN_IRR[t] && !(G.imp[i]&IMP_IRR) && ((G.river&&G.river[i]) || neighbors(i).some(n=>!isLand(n) || (G.imp[n]&IMP_IRR) || cityAt(n)) );
  if(k==='mine') return MINE_P[t]>0 && !(G.imp[i]&IMP_MINE);
  return false;
}
function endPlayerPhase(p){
  // investigación, oro y ciudades del jugador p
  const P=G.players[p]; if(!P.alive) return;
  if(P.gov==='anarquia'){ P.anarchy--; if(P.anarchy<=0){ P.gov=P.nextGov||'despotismo'; P.nextGov=null; if(isH(p)) HOOK.popup('Nuevo gobierno','Tu civilización adopta la <b>'+GOVS[P.gov].n+'</b>.'); } }
  const gmax=GOVS[P.gov].sciMax; if(P.rate>gmax && P.gov!=='anarquia') P.rate=gmax;
  processWorkers(p);
  let sci=0, gold=0, bUp=0;
  G.taken=new Int32Array(G.W*G.H);
  for(const c of G.cities.filter(c=>c.o===p)){ const st=processCity(c); sci+=st.sci; gold+=st.gold; bUp+=st.bUp; }
  G.taken=null;
  P.gold+=gold-bUp;
  if(P.gold<0){
    // vender un edificio
    const cs=G.cities.filter(c=>c.o===p && Object.keys(c.b).length);
    if(cs.length){ const c=cs[ri(cs.length)]; const ks=Object.keys(c.b).filter(k=>BUILDINGS[k] && BUILDINGS[k].u>0); if(ks.length){ const k=ks[ri(ks.length)]; delete c.b[k]; P.gold+=BUILDINGS[k].c; if(isH(p)) HOOK.log('💸 Sin oro: se ha vendido '+BUILDINGS[k].n+' en '+c.name+'.',c.x,c.y); } }
    if(P.gold<0) P.gold=0;
  }
  processResearch(p,sci);
  // curación y reinicio de movimientos
  for(const u of G.units){
    if(u.o!==p) continue;
    const full=UNITS[u.t].m*3;
    if(u.mv>=full && u.hp<10){ const inCity=!!cityAt(idx(u.x,u.y)); u.hp=Math.min(10,u.hp+(inCity?3:u.fort?2:1)); }
    u.mv=full;
  }
}
function empireSummary(p){
  let sci=0,gold=0,bUp=0;
  G.taken=new Int32Array(G.W*G.H);
  for(const c of G.cities) if(c.o===p){ const st=cityStats(c); sci+=st.sci; gold+=st.gold; bUp+=st.bUp; }
  G.taken=null;
  return {sci, gold, bUp, net:gold-bUp};
}

function endTurn(){
  if(G.over) return;
  const h=G.human;
  for(let p=0;p<G.players.length;p++){
    if(!G.players[p].ai || !G.players[p].alive) continue;
    try{ G.players[p].barb ? aiBarbarian(p) : aiTurn(p); }catch(e){ console.error('IA',p,e); }
  }
  try{ spawnBarbarians(); driftAttitudes(); }catch(e){ console.error(e); }
  for(let p=0;p<G.players.length;p++) endPlayerPhase(p);
  for(let p=0;p<G.players.length;p++) checkElimination(p);
  updateContacts();
  aiDiplomacy();
  G.turn++;
  const hs=humanList(); if(hs.length) switchHuman(hs[0]); else updateVisibility();
  checkVictory();
}

// ---------- caminos (A*) ----------
function findPath(u, target, opts){
  opts=opts||{};
  const start=idx(u.x,u.y); if(start===target) return [];
  const naval=!!UNITS[u.t].naval, sea=!naval && hasTech(u.o,'navegacion');
  if(!canEnterUnit(u,target) && !(opts.attack && enemyAt(target,u.o)>=0)) return null;
  if(!naval && !sea && G.cont[start]!==G.cont[target]) return null;
  const N=G.W*G.H, g=new Float32Array(N).fill(1e9), came=new Int32Array(N).fill(-1), closed=new Uint8Array(N);
  const heap=[]; const push=(i,f)=>{ heap.push([f,i]); let k=heap.length-1; while(k>0){ const pk=(k-1)>>1; if(heap[pk][0]<=heap[k][0]) break; [heap[pk],heap[k]]=[heap[k],heap[pk]]; k=pk; } };
  const pop=()=>{ const top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; let k=0; for(;;){ const l=2*k+1, r=l+1; let m=k; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===k) break; [heap[m],heap[k]]=[heap[k],heap[m]]; k=m; } } return top; };
  const tx=ix(target), ty=iy(target);
  g[start]=0; push(start, dist(u.x,u.y,tx,ty));
  let it=0;
  while(heap.length && it++<12000){
    const [,c]=pop(); if(closed[c]) continue; closed[c]=1;
    if(c===target) break;
    for(const n of neighbors(c)){
      if(closed[n]) continue;
      if(naval){ if(!canEnterUnit(u,n) && !(n===target && opts.attack)) continue; }
      else if(!isLand(n) && !(sea && canSail(u.o,n))) continue;
      if(n!==target){
        const e=enemyAt(n,u.o); if(e>=0) continue;
      } else {
        const e=enemyAt(n,u.o); if(e>=0 && !(opts.attack && atWar(u.o,e))) continue;
      }
      const ng=g[c]+(naval?1:moveCost(u,c,n)/3 + (isLand(n)?0.001:0.6));
      if(ng<g[n]){ g[n]=ng; came[n]=c; push(n, ng+dist(ix(n),iy(n),tx,ty)*0.34); }
    }
  }
  if(came[target]<0) return null;
  const path=[]; let c=target; while(c!==start){ path.push(c); c=came[c]; }
  return path.reverse();
}
// sigue un camino hasta agotar movimientos; devuelve true si llegó
function followGoto(u){
  let guard=0;
  while(u.mv>0 && u.gt>=0 && guard++<20){
    const target=u.gt;
    if(idx(u.x,u.y)===target){ u.gt=-1; return true; }
    const path=findPath(u,target,{attack:false});
    if(!path || !path.length){ u.gt=-1; return false; }
    const r=tryMove(u,path[0]);
    if(r!=='ok'){ if(r==='blocked') u.gt=-1; return false; }
    if(u.dead) return false;
  }
  if(u.gt>=0 && idx(u.x,u.y)===u.gt){ u.gt=-1; return true; }
  return false;
}

// ---------- guardado compacto ----------
function serialize(){
  const P=G.players.map(p=>[p.civ,p.ai?1:0,p.gold,p.sci,p.research,Array.from(p.techs).join(''),p.future,p.gov,p.nextGov||'',p.anarchy,p.rate,p.alive,p.nameIdx,p.barb?1:0,p.name||'',p.qOk||0,p.qTot||0,p.qAsk||'',p.obj||'',p.nextQ||0]);
  const C=G.cities.map(c=>[c.id,c.o,c.x,c.y,c.nc,c.size,c.food,c.sh,c.prod?(c.prod.k+(c.prod.id?':'+c.prod.id:'')):'',Object.keys(c.b).map(k=>BLD_KEYS.indexOf(k).toString(36)).join(''),c.cap,c.born,(c.tr||[]).map(r=>r[0]+':'+r[1]).join(',')]);
  const b36=(v,w)=>{ let s=Math.max(0,v).toString(36); while(s.length<w) s='0'+s; return s; };
  const U=G.units.map(u=>{
    let s=b36(UNIT_KEYS.indexOf(u.t),1)+u.o+b36(u.x,2)+b36(u.y,2)+b36(u.hp,1)+b36(u.mv,1)+b36((u.vet?1:0)|(u.fort?2:0)|(u.sleep?4:0)|(u.auto?8:0),1)+(u.home<0?'zzz':b36(u.home,3))+(u.gt<0?'zzz':b36(u.gt,3));
    if(u.task) s+=u.task.k[0]+b36(Math.min(35,u.task.p),1);
    return s;
  }).join(',');
  let imp=''; for(let i=0;i<G.imp.length;i++) imp+=G.imp[i];
  const hex=E=>{ let ex=''; for(let i=0;i<E.length;i+=4){ ex+=((E[i]|0)|((E[i+1]|0)<<1)|((E[i+2]|0)<<2)|((E[i+3]|0)<<3)).toString(16); } return ex; };
  const ex={}; for(const p in (G.expl||{})) ex[p]=hex(G.expl[p]);
  const obj={v:2,mp:G.mapId||'',s:G.seed,W:G.W,H:G.H,t:G.turn,d:G.diff,n:G.nextId,P,C,U,imp,ex,w:G.wonders,r:G.rel.map(r=>r.join('')),m:G.met.map(r=>r.join('')),pt:G.peaceT,o:G.over,h:G.human,sc:G.scen||'',mm:G.mm||'',st:G.startTurn||1,at:G.att};
  return JSON.stringify(obj);
}
function deserialize(str){
  const o=JSON.parse(str);
  G={v:2, mapId:o.mp||null, seed:o.s, W:o.W, H:o.H, turn:o.t, human:o.h||0, diff:o.d, nextId:o.n, players:[], cities:[], units:[], wonders:o.w||{}, over:o.o||null, logs:[], scen:o.sc||null, mm:o.mm||null, startTurn:o.st||1};
  generateMap();
  G.players=o.P.map(a=>({civ:a[0],ai:!!a[1],gold:a[2],sci:a[3],research:a[4],techs:Uint8Array.from(a[5].split('').map(Number)),future:a[6],gov:a[7],nextGov:a[8]||null,anarchy:a[9],rate:a[10],alive:a[11],nameIdx:a[12],score:0,barb:a[13]?1:0,name:a[14]||'',qOk:a[15]||0,qTot:a[16]||0,qAsk:a[17]||'',obj:a[18]||'',nextQ:a[19]||0}));
  // tecnologías añadidas en versiones posteriores
  for(const P of G.players) if(P.techs.length<TECHS.length){ const t=new Uint8Array(TECHS.length); t.set(P.techs); P.techs=t; }
  G.cities=o.C.map(a=>{ const b={}; String(a[9]||'').split('').forEach(ch=>{ const k=BLD_KEYS[parseInt(ch,36)]; if(k) b[k]=1; }); let prod=null; if(a[8]){ const [k,id]=a[8].split(':'); prod={k,id}; } const tr=String(a[12]||'').split(',').filter(Boolean).map(s=>s.split(':').map(Number)); return {id:a[0],o:a[1],x:a[2],y:a[3],nc:a[4],name:cityNameFromCode(a[4]),size:a[5],food:a[6],sh:a[7],prod,b,cap:a[10],born:a[11],tr}; });
  const p36=(s)=>parseInt(s,36);
  G.units=(o.U?o.U.split(','):[]).filter(Boolean).map(s=>{
    const fl=p36(s[8]);
    let task=null; if(s.length>15){ task={k:{r:'road',i:'irr',m:'mine'}[s[15]], p:p36(s[16])}; }
    return {id:G.nextId++, t:UNIT_KEYS[p36(s[0])], o:+s[1], x:p36(s.slice(2,4)), y:p36(s.slice(4,6)), hp:p36(s[6]), mv:p36(s[7]),
      vet:fl&1, fort:(fl>>1)&1, sleep:(fl>>2)&1, auto:(fl>>3)&1,
      home:s.slice(9,12)==='zzz'?-1:p36(s.slice(9,12)), gt:s.slice(12,15)==='zzz'?-1:p36(s.slice(12,15)), task, ai:null};
  });
  for(let i=0;i<G.imp.length;i++) G.imp[i]=+o.imp[i]||0;
  G.vis=new Uint8Array(G.W*G.H);
  const unhex=s=>{ const E=new Uint8Array(G.W*G.H); for(let k=0;k<s.length;k++){ const v=parseInt(s[k],16); for(let b=0;b<4;b++){ const i=k*4+b; if(i<E.length) E[i]=(v>>b)&1; } } return E; };
  G.expl={}; if(typeof o.ex==='string') G.expl[0]=unhex(o.ex); else for(const p in o.ex) G.expl[p]=unhex(o.ex[p]);
  G.rel=o.r.map(s=>s.split('').map(Number)); G.met=o.m.map(s=>s.split('').map(Number)); G.peaceT=o.pt;
  G.att=o.at||null; ensureAtt();
  rebuildIndex(); switchHuman(G.human);
}
