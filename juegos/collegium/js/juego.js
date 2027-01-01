// ===== Juego: estado, controles, cámara, misiones, actividades e interfaz =====
const $=i=>document.getElementById(i);
const TACTIL=matchMedia('(pointer:coarse)').matches||/[?&]tactil/.test(location.search);
const CLAVE='collegium_roma_1';
const nuevoG=()=>({v:1,dif:1,din:25,mis:0,banda:null,f:{},barrios:Object.fromEntries(BARRIOS.map(b=>[b.id,b.d])),lug:[],fich:[],den:[],armas:['puno'],arma:'puno',mej:{vida:0,fuerza:0,aguante:0,defensa:0},piedras:6,inf:0,favor:{plebe:0,senado:0},est:{vencidos:0,paradas:0,carreras:0,arena:0,recados:0,fuegos:0,ayudas:0,seg:0},pos:null,hora:9,nivelEnemigo:0});
let G=nuevoG(),J,modo='portada',camYaw=2.6,camPit=.22,camDist=5.4,tiempo=0,temblor=0,camPos=new T.Vector3();
window.modoActual=()=>modo;
let ajustes={sens:1,vol:.7,mus:true,cal:TACTIL?1:2,inv:false,ayu:true};
try{Object.assign(ajustes,JSON.parse(localStorage.getItem(CLAVE+'_aj')||'{}'));}catch(e){}
const guardaAj=()=>{try{localStorage.setItem(CLAVE+'_aj',JSON.stringify(ajustes));}catch(e){}};
function guarda(si){if(!J||modo==='portada')return;if(!J.enCarrera&&!J.nada)G.pos=[J.x,J.z,camYaw];G.hora=hora;try{localStorage.setItem(CLAVE,JSON.stringify(G));if(si)aviso('Partida guardada');}catch(e){if(si)aviso('Este navegador no deja guardar la partida');}}
function lee(){try{const q=JSON.parse(localStorage.getItem(CLAVE));if(q&&q.v===1){const n=nuevoG();return {...n,...q,mej:{...n.mej,...q.mej},est:{...n.est,...q.est},barrios:{...n.barrios,...q.barrios}};}}catch(e){}return null;}
const vidaMax=()=>100+G.mej.vida*25,agMax=()=>100+G.mej.aguante*25;

// ---------- Entrada ----------
const K={},IN={x:0,y:0,corre:false,ata:false,ataT:0,bloq:false,salta:false,saltaP:0,esq:0,acc:0,pie:0,cam:0};
const teclas={KeyW:'ar',ArrowUp:'ar',KeyS:'ab',ArrowDown:'ab',KeyA:'iz',KeyD:'de',ShiftLeft:'co',ShiftRight:'co'};
let fijado=false,sinFijar=false;
addEventListener('keydown',e=>{
  if(modo==='portada'||e.target.tagName==='INPUT')return;
  if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
  if(modo==='dialogo'){if(!e.repeat){if(['Space','Enter','KeyE'].includes(e.code))sigueDialogo();const n=+e.key;if(n>0&&ELE)eligeOp(n-1);}return;}
  if(e.repeat)return;K[e.code]=1;
  if(e.code==='Escape'||e.code==='KeyP'){modo==='menu'?cierraMenu():modo==='juego'&&abreMenu('mapa');return;}
  if(e.code==='KeyM'||e.code==='Tab'){modo==='menu'?cierraMenu():modo==='juego'&&abreMenu('mapa');return;}
  if(modo!=='juego')return;
  if(e.code==='Space'){IN.salta=true;IN.saltaP=.15;}if(e.code==='KeyE')IN.acc=.2;if(e.code==='KeyC'||e.code==='ControlLeft')IN.esq=.15;if(e.code==='KeyJ')ataPulsa();if(e.code==='KeyK')IN.fuerte=1;if(e.code==='KeyL')IN.bloq=true;if(e.code==='KeyF'||e.code==='KeyR')IN.pie=.2;if(e.code==='KeyQ')cambiaArma();if(/^Digit[1-4]$/.test(e.code))cambiaArma(+e.code[5]-1);
});
addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='Space')IN.salta=false;if(e.code==='KeyJ')ataSuelta();if(e.code==='KeyL')IN.bloq=false;});
addEventListener('blur',()=>{for(const k in K)K[k]=0;IN.bloq=IN.salta=false;IN.ata=false;soltarToques();});
function ataPulsa(){IN.ata=true;IN.ataT=0;}
function ataSuelta(){if(IN.ata&&IN.ataT<.28)IN.leve=1;IN.ata=false;}
const lz=$('lienzo');
document.addEventListener('pointerlockchange',()=>{fijado=document.pointerLockElement===lz;});document.addEventListener('pointerlockerror',()=>{sinFijar=true;});
function pideRaton(){if(TACTIL||fijado||sinFijar)return;try{const p=lz.requestPointerLock();if(p&&p.catch)p.catch(()=>{sinFijar=true;});}catch(e){sinFijar=true;}}
if(!TACTIL){
  lz.addEventListener('mousedown',e=>{if(modo!=='juego')return;abreSonido();if(!fijado&&!sinFijar){pideRaton();return;}if(e.button===0)ataPulsa();if(e.button===2)IN.bloq=true;});
  addEventListener('mouseup',e=>{if(e.button===0)ataSuelta();if(e.button===2)IN.bloq=false;});
  addEventListener('mousemove',e=>{if(modo!=='juego'||!(fijado||sinFijar))return;giraCam(e.movementX*.0024,e.movementY*.0022);});
  addEventListener('wheel',e=>{if(modo==='juego')camDist=lim(camDist+Math.sign(e.deltaY)*.6,2.8,11);},{passive:true});
}
addEventListener('contextmenu',e=>e.preventDefault());
function giraCam(dx,dy){camYaw-=dx*ajustes.sens;camPit=lim(camPit+dy*ajustes.sens*(ajustes.inv?-1:1),-.55,1.25);IN.cam=2.5;}
// táctil
let tJ=null,tC=null;const pal=$('palanca'),pom=$('pomo');
function soltarToques(){tJ=tC=null;IN.x=IN.y=0;IN.corre=false;pal.classList.remove('on');}
lz.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!TACTIL||modo!=='juego')return;abreSonido();try{lz.setPointerCapture(e.pointerId);}catch(_){}
  if(e.clientX<innerWidth*.45&&!tJ){tJ={id:e.pointerId,x:e.clientX,y:e.clientY};pal.style.left=e.clientX+'px';pal.style.top=e.clientY+'px';pal.classList.add('on');pom.style.transform='translate(-50%,-50%)';}else if(!tC)tC={id:e.pointerId,x:e.clientX,y:e.clientY};});
lz.addEventListener('pointermove',e=>{if(tJ&&e.pointerId===tJ.id){let dx=e.clientX-tJ.x,dy=e.clientY-tJ.y;const d=Math.hypot(dx,dy),R=52;IN.corre=d>R*1.12;if(d>R){dx*=R/d;dy*=R/d;}pom.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;pal.classList.toggle('corre',IN.corre);IN.x=dx/R;IN.y=-dy/R;if(Math.hypot(IN.x,IN.y)<.16)IN.x=IN.y=0;}else if(tC&&e.pointerId===tC.id){giraCam((e.clientX-tC.x)*.0062,(e.clientY-tC.y)*.005);tC.x=e.clientX;tC.y=e.clientY;}});
const finT=e=>{if(tJ&&e.pointerId===tJ.id){tJ=null;IN.x=IN.y=0;IN.corre=false;pal.classList.remove('on','corre');}if(tC&&e.pointerId===tC.id)tC=null;};lz.addEventListener('pointerup',finT);lz.addEventListener('pointercancel',finT);
const boton=(id,ab,ar)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();abreSonido();if(modo==='juego'){b.classList.add('ap');try{b.setPointerCapture(e.pointerId);}catch(_){}ab();}});const f=e=>{b.classList.remove('ap');ar&&ar();};b.addEventListener('pointerup',f);b.addEventListener('pointercancel',f);};
boton('bAta',ataPulsa,ataSuelta);boton('bBlo',()=>IN.bloq=true,()=>IN.bloq=false);boton('bEsq',()=>IN.esq=.15);boton('bSal',()=>{IN.salta=true;IN.saltaP=.15;},()=>IN.salta=false);boton('bAcc',()=>IN.acc=.2);boton('bPie',()=>IN.pie=.2);
$('arma').addEventListener('click',()=>{if(modo==='juego')cambiaArma();});$('bMenu').addEventListener('click',()=>{if(modo==='juego')abreMenu('mapa');});$('mini').addEventListener('click',()=>{if(modo==='juego')abreMenu('mapa');});
function cambiaArma(i){if(J.enCarrera)return;const n=i!=null?i:(G.armas.indexOf(G.arma)+1)%G.armas.length;if(!G.armas[n])return;G.arma=G.armas[n];ponArma();sonido('toque');}
function ponArma(){J.arma=G.arma==='puno'?null:G.arma;J.puno=!J.arma;$('arma').querySelector('b').textContent=ARMAS[G.arma].n;{const i=$('armaI'),k='o_'+G.arma;i.hidden=!IMG[k];if(IMG[k])i.src=IMG[k];}}

// ---------- Interfaz básica ----------
const AVI=$('avisos');let ultA='';
function aviso(t,brillo){if(t===ultA&&AVI.children.length)return;ultA=t;const d=document.createElement('p');d.textContent=t;if(brillo)d.className='b';AVI.append(d);while(AVI.children.length>3)AVI.firstChild.remove();setTimeout(()=>d.classList.add('f'),3600);setTimeout(()=>{d.remove();if(ultA===t)ultA='';},4200);}
function titular(a,b,c='',ms=2600){const t=$('titular');t.innerHTML='';for(const [e,x] of [['small',a],['h2',b],['p',c]])if(x){const n=document.createElement(e);n.textContent=x;t.append(n);}t.classList.add('on');clearTimeout(titular.q);titular.q=setTimeout(()=>t.classList.remove('on'),ms);}
const sacude=v=>{temblor=Math.max(temblor,v);};
let objTxt='';function objetivo(t,sub=''){const s=t+'|'+sub;if(s===objTxt)return;objTxt=s;$('objetivo').hidden=!t;$('objT').textContent=t;$('objS').textContent=sub;}
function dinero(n,q){G.din=Math.max(0,G.din+n);if(n>0)sonido('moneda');if(q!==0)aviso((n>0?'+':'−')+Math.abs(n)+' sestercios'+(q?' · '+q:''));}
function ficha(id){if(!G.fich.includes(id)){G.fich.push(id);aviso('Nueva tablilla: '+PERSONAJES_FICHA.find(p=>p.id===id).n,1);}}
function favor(o){if(!o)return;for(const k in o)G.favor[k]=lim(G.favor[k]+o[k],-100,100);const t=[];if(o.plebe)t.push((o.plebe>0?'↑':'↓')+' la plebe');if(o.senado)t.push((o.senado>0?'↑':'↓')+' el Senado');if(t.length)aviso('Tu fama cambia: '+t.join(', '));}

// ---------- Diálogos ----------
const ESCENA2={12:'l_apia',13:'l_foro',14:'l_foro',15:'l_subura_l',16:'l_teatro',17:'l_foro',18:'l_horrea',19:'l_foro',20:'l_boario_l',21:'l_isla',22:'l_circo',23:'l_curia'};
const escenaDe=n=>IMG['m'+n]?'m'+n:ESCENA2[n],FIC_IMG={p_clodio:'r_clodio',p_milon:'r_milon',p_ciceron:'r_ciceron',p_pompeyo:'r_pompeyo',p_fulvia:'r_fulvia',p_clelio:'r_clelio',p_birria:'r_birria',p_corvo:'r_corvo',p_cesar:'r_cesar',p_antonio:'r_antonio',p_bruto:'r_bruto',p_octavio:'r_octavio',p_augusto:'r_augusto',p_hortensia:'r_hortensia',p_agripa:'r_agripa',p_prisca:'r_prisca',p_proscrip:'m18',capena_l:'l_apia',bovilas:'l_apia',p_legion:'m0',p_collegia:'m8',p_policia:'l_subura_l'};
function laminaDe(q){const n=MI?MI.n:G.mis;if(q==='nar')return MI?escenaDe(n):null;if(q==='corvo')return n<12?'r_corvo':n<21?'corvo2':'corvoV';if(q==='octavio'&&n>20)return 'r_augusto';if(q==='nevia')return n<18?'r_nevia':'neviaV';return {Tabernero:'o_anfora',Herrero:'o_espada',Entrenador:'o_escudo'}[q]||(IMG['r_'+q]?'r_'+q:null);}
function ponLamina(k){const d=$('dialogo'),i=$('diP');d.classList.toggle('con',!!k);i.hidden=!k;if(k&&i.dataset.k!==k){i.src=IMG[k];i.dataset.k=k;}i.className=k?k[0]==='m'||k[0]==='l'?'esc':k[0]==='o'?'obj':'':'';}
let DIA=null,ELE=null;const ACT={};
function dialogo(l,fin,ops,x){modo='dialogo';document.exitPointerLock?.();soltarToques();DIA={l:l||[],i:-1,fin,ops,x};document.body.classList.add('habla');sigueDialogo(1);}
function sigueDialogo(){
  if(!DIA||ELE)return;if(DIA.i>=0){const t=$('diT');if(DIA.n<DIA.txt.length){DIA.n=DIA.txt.length;t.textContent=DIA.txt;return;}}
  DIA.i++;sonido('toque');
  if(DIA.i>=DIA.l.length){if(DIA.ops){ponOpciones();return;}const f=DIA.fin;cierraDialogo();f&&f();return;}
  const [q,t]=DIA.l[DIA.i];DIA.q=q;DIA.txt=t;DIA.n=0;$('dialogo').hidden=false;$('dialogo').classList.toggle('nar',q==='nar');$('diN').textContent=NOM[q]??q;ponLamina(laminaDe(q));$('diT').textContent='';$('diO').innerHTML='';$('diS').hidden=false;
  const h=q==='corvo'?J:ACT[q];if(h){DIA.foco=h;if(h!==J){J.yaw=Math.atan2(h.x-J.x,h.z-J.z);const d=dist(h.x,h.z,J.x,J.z);if(d<1.7){for(let k=0;k<12;k++){const a=J.yaw+Math.PI+(k%2?1:-1)*k*.28,q={x:h.x+Math.sin(a)*1.8,z:h.z+Math.cos(a)*1.8},w={...q};empuja(q,.36,J.y);if(dist(q.x,q.z,w.x,w.z)<.05){J.x=q.x;J.z=q.z;J.y=suelo(q.x,q.z,J.y+.5);J.yaw=Math.atan2(h.x-J.x,h.z-J.z);break;}}}if(!h.pose)h.yaw=Math.atan2(J.x-h.x,J.z-h.z);}}
}
function ponOpciones(){ELE=DIA.ops;ponLamina(null);$('dialogo').hidden=false;$('dialogo').classList.add('nar');$('diN').textContent='';$('diT').textContent=DIA.x||'';$('diS').hidden=true;$('diO').innerHTML='';ELE.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o.t;b.onclick=e=>{e.stopPropagation();eligeOp(i);};if(o.no){b.disabled=true;}$('diO').append(b);});}
function eligeOp(i){const o=ELE&&ELE[i];if(!o||o.no)return;const f=DIA.fin;ELE=null;cierraDialogo();if(o.fn)o.fn();else f&&f(o,i);}
function cierraDialogo(){DIA=null;ELE=null;$('dialogo').hidden=true;document.body.classList.remove('habla');modo='juego';for(const k in IN)if(typeof IN[k]==='boolean')IN[k]=false;pideRaton();}
$('dialogo').addEventListener('click',()=>{abreSonido();sigueDialogo();});

// ---------- Marcas en el mundo ----------
const HACES=[];function creaHaces(){const g=new T.CylinderGeometry(1,1,1,20,1,true);for(let i=0;i<8;i++){const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#ffb52e')},a:{value:.6}},vertexShader:'varying float h;void main(){h=position.y+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c,pow(1.-h,2.2)*a);\n#include <colorspace_fragment>\n}'}));m.visible=false;m.frustumCulled=false;escena.add(m);HACES.push(m);}}
let nh=0;function haz(x,z,r,col='#ffb52e',h=7,y){if(nh>=8||dist(x,z,camara.position.x,camara.position.z)<r+.4)return;const m=HACES[nh++];m.visible=true;m.scale.set(r,h,r);m.position.set(x,(y??suelo(x,z,H(x,z)+2))+h/2-.1,z);m.material.uniforms.c.value.set(col);m.material.uniforms.a.value=(.5+.15*Math.sin(tiempo*4))*(1-noche*.6);}

// ---------- Jugador ----------
function creaJugador(){const L=aspecto('mio');Object.assign(L,{tela:C('#b08a52'),manto:C('#8f2a1e'),cinto:C('#4a2c18'),piel:C('#c48a62'),pelo:C('#241812'),esc:1.02,mono:0,larga:0,cara:'corvo',pei:'corto'});
  J={id:0,tipo:'corvo',bando:'mio',x:0,z:0,y:0,vy:0,yaw:0,vel:0,fase:0,reloj:0,sem:1,st:'quieto',t:0,p:pose0(),look:L,hp:100,hpm:100,ag:100,combate:0,armado:1,arma:null,puno:true};window.J=J;}
let combo=0,comboT=0;
function blanco(){let m=3.3,q=null;const ref=Math.hypot(IN.x,IN.y)>.2?dirEntrada():J.yaw;for(const o of GENTE){if(!golpeable(J,o)||Math.abs(o.y-J.y)>1.8)continue;if(o.bando==='civ'&&J.combate>0)continue;const d=dist(J.x,J.z,o.x,o.z),a=Math.abs(angDif(ref,Math.atan2(o.x-J.x,o.z-J.z)));const p=d+a*.75+(o.bando==='civ'?1.5:0);if(d<3.3&&p<m){m=p;q=o;}}return q;}
const dirEntrada=()=>Math.atan2(Math.sin(camYaw)*IN.y-Math.cos(camYaw)*IN.x,Math.cos(camYaw)*IN.y+Math.sin(camYaw)*IN.x);
function pasoJugador(dt){
  const h=J;h.reloj+=dt;h.t+=dt;h.hpm=vidaMax();h.inv=Math.max(0,(h.inv||0)-dt);h.combate=Math.max(0,h.combate-dt);h.vulnerable=0;G.ultGolpe=(G.ultGolpe??99)+dt;comboT-=dt;
  if(!TACTIL||K.usa){IN.x=(K.KeyD?1:0)-(K.KeyA?1:0);IN.y=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);const n=Math.hypot(IN.x,IN.y);if(n>1){IN.x/=n;IN.y/=n;}IN.corre=!!(K.ShiftLeft||K.ShiftRight);if(K.ArrowLeft)giraCam(-1.8*dt,0);if(K.ArrowRight)giraCam(1.8*dt,0);}
  if(h.arde>0){h.arde-=dt;if(h.st==='rueda'||h.nada||clima.v>.5)h.arde=0;else{h.hp=Math.max(1,h.hp-3.2*dt*(1-.11*alivio()));fuego(h.x+rnd(-.15,.15),h.y+rnd(.5,1.3),h.z+rnd(-.15,.15),.45);if(!G.pArde){G.pArde=1;aviso('¡Se te ha prendido la ropa! Rueda para apagarla',1);}}}
  if(IN.ata){IN.ataT+=dt;if(IN.ataT>=.28){IN.fuerte=1;IN.ata=false;}}
  for(const k of ['saltaP','esq','acc','pie','cam'])IN[k]=Math.max(0,IN[k]-dt);
  if(h.enCarrera)return;
  const mag=Math.min(1,Math.hypot(IN.x,IN.y)),dir=dirEntrada();
  if(h.st!=='bloq'&&!(IN.corre&&mag>.2)&&h.st!=='atk'&&h.st!=='trepa')h.ag=Math.min(agMax(),h.ag+(h.combate>0?17:26)*dt);
  if(h.combate<=0&&G.ultGolpe>7&&h.hp<h.hpm*.6)h.hp=Math.min(h.hpm*.6,h.hp+3.5*dt);
  if(h.kt>0){h.kt-=dt;mueve(h,h.kx,h.kz,dt);}
  if(h.monta){montado(h,mag,dir,dt);return;}
  if(h.st==='dolor'){h.vel=0;if(h.t>.3)h.st='quieto';else return;}
  if(h.st==='rueda'){const v=8.2*(1-h.t*.9);mueve(h,Math.sin(h.yaw)*v,Math.cos(h.yaw)*v,dt);if(h.t>.5)h.st='quieto';return;}
  if(h.st==='lanza'){h.vel=0;if(h.t>.25&&h.tiro){const q=h.tiro;tira(h,q.x,q.y,q.z,13+G.mej.fuerza*2);h.tiro=null;}if(h.t>.5)h.st='quieto';mueve(h,0,0,dt);return;}
  if(h.st==='trepa'){trepa(h,mag,dir,dt);return;}
  if(h.st==='atk'){const g=h.golpe;h.vel=0;if(h.t<g.imp){const o=h.obj;if(o&&o.st!=='ko'){const a=Math.atan2(o.x-h.x,o.z-h.z);h.yaw=gira(h.yaw,a,.35);const d=dist(h.x,h.z,o.x,o.z);if(d>1.15)mueve(h,Math.sin(a)*7.5,Math.cos(a)*7.5,dt);else mueve(h,0,0,dt);}else mueve(h,Math.sin(h.yaw)*2,Math.cos(h.yaw)*2,dt);}else mueve(h,0,0,dt);
    if(!h.dado&&h.t>=g.imp){h.dado=true;if(resuelve(h))sacude(g.tipo==='fuerte'?.22:.1);}if(IN.leve&&h.t>g.imp*.6){h.cola=1;IN.leve=0;}if(IN.esq>0&&h.t>g.imp){IN.esq=0;rueda(h,mag,dir);return;}if(h.t>=g.dur*(h.cola?.8:1)){h.st='quieto';comboT=.55;}else return;}
  // acciones
  if(IN.esq>0&&h.ag>14&&!h.nada){IN.esq=0;rueda(h,mag,dir);return;}
  if((IN.leve||h.cola||IN.fuerte)&&!h.nada&&!h.aire){const f=IN.fuerte;IN.leve=IN.fuerte=0;h.cola=0;if(h.ag>4){h.obj=blanco();if(!h.obj&&mag>.2)h.yaw=dir;if(comboT<=0)combo=0;golpea(h,f,combo);h.ag-=f?20:5.5;combo=f?0:(combo+1)%3;return;}aviso('Sin aliento: espera un momento');}
  if(IN.pie>0&&!h.nada){IN.pie=0;if(G.piedras>0){let m=26,q=null;for(const o of GENTE){if(!golpeable(J,o)||o.bando==='civ')continue;const d=dist(h.x,h.z,o.x,o.z),a=Math.abs(angDif(camYaw,Math.atan2(o.x-h.x,o.z-h.z)));if(a<.7&&d+a*9<m){m=d+a*9;q=o;}}G.piedras--;h.yaw=q?Math.atan2(q.x-h.x,q.z-h.z):camYaw;h.st='lanza';h.t=0;h.tiro=q?{x:q.x,y:q.y+1,z:q.z}:{x:h.x+Math.sin(camYaw)*16,y:h.y+.5,z:h.z+Math.cos(camYaw)*16};h.vel=0;return;}aviso('No te quedan piedras. Hay más en las fuentes');}
  if(IN.bloq&&h.ag>2&&!h.nada&&!h.aire){if(h.st!=='bloq'){h.st='bloq';h.t=0;}const o=blanco();h.yaw=gira(h.yaw,o?Math.atan2(o.x-h.x,o.z-h.z):camYaw,.3);h.vel=mag>.2?1.5:0;mueve(h,Math.sin(dir)*h.vel*mag,Math.cos(dir)*h.vel*mag,dt);h.fase+=h.vel*dt*2.5;return;}
  if(h.st==='bloq')h.st='quieto';
  // andar, correr, saltar
  let v=0;if(mag>.12){v=mag>.55?5.1:2.1;if(IN.corre&&h.ag>1){v=7.6;h.ag-=8*dt;}if(h.nada)v=2.2;h.yaw=gira(h.yaw,dir,1-Math.exp(-13*dt));}
  if(h.aire){h.vh=mez(h.vh||0,v,.06);v=h.vh;}else h.vh=v;
  if(IN.saltaP>0&&!h.aire&&!h.nada&&h.ag>6){IN.saltaP=0;h.vy=6.3;h.aire=true;h.y+=.05;h.ag-=5;}
  mueve(h,Math.sin(v>0?dir:h.yaw)*v,Math.cos(v>0?dir:h.yaw)*v,dt);h.vel=v;const f0=h.fase;h.fase+=v*dt*(v>3.5?1.72:2.5);if(!h.aire&&Math.floor(f0/3.14)!==Math.floor(h.fase/3.14)){sonido('paso');if(v>6)polvo(h.x,h.y+.05,h.z,1,undefined,.5);}
  if(h.aire&&h.st!=='salto'&&h.vy>-9){if(Math.abs(h.vy)>2||h.y>suelo(h.x,h.z,h.y)+1){h.st='salto';h.t=0;}}else if(!h.aire&&h.st==='salto')h.st='quieto';
  if(h.choca&&IN.salta&&mag>.2&&h.ag>8&&!h.nada){const b=h.choca,q=local(b,h.x,h.z);if(techo(b,lim(q[0],-b.hw,b.hw),lim(q[1],-b.hd,b.hd))-h.y>.75&&b.y1-H(h.x,h.z)<24){h.st='trepa';h.pared=b;h.vy=0;}}
}
const local=(b,x,z)=>{const dx=x-b.x,dz=z-b.z;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c];};
function trepa(h,mag,dir,dt){
  const b=h.pared,q=local(b,h.x,h.z),cx=lim(q[0],-b.hw,b.hw),cz=lim(q[1],-b.hd,b.hd),nx=cx-q[0],nz=cz-q[1],n=Math.hypot(nx,nz)||1,wx=(nx*b.c+nz*b.s)/n,wz=(-nx*b.s+nz*b.c)/n;
  h.yaw=gira(h.yaw,Math.atan2(wx,wz),.3);h.ag-=9*dt;h.vel=0;h.aire=false;
  if(!IN.salta||h.ag<=0||n>.9){h.st='salto';h.aire=true;h.vy=0;return;}
  const lado=Math.sin(angDif(Math.atan2(wx,wz),dir))*mag;h.y+=3.7*dt;const p={x:h.x+wz*lado*1.6*dt,z:h.z-wx*lado*1.6*dt};empuja(p,.36,h.y);h.x=p.x;h.z=p.z;
  const t=techo(b,cx,cz);if(h.y>=t-.55){h.y=t+.05;h.x+=wx*.85;h.z+=wz*.85;h.st='quieto';h.vy=0;polvo(h.x,h.y,h.z,4);}
}
function rueda(h,mag,dir){h.st='rueda';h.t=0;h.ag-=14;if(mag>.2)h.yaw=dir;h.inv=.3;sonido('aire');polvo(h.x,h.y+.1,h.z,4);}
function montado(h,mag,dir,dt){
  const c=h.monta,o=mag>.15?(IN.corre&&h.ag>1?13.5:8.6)*mag:0;c.reloj+=dt;c.vel=mez(c.vel,o,1-Math.exp(-(o>c.vel?1.6:2.6)*dt));if(IN.corre&&mag>.2)h.ag-=5*dt;
  if(mag>.15)c.yaw=gira(c.yaw,dir,1-Math.exp(-(4.2-c.vel*.12)*dt));const x0=c.x,z0=c.z;mueve(c,Math.sin(c.yaw)*c.vel,Math.cos(c.yaw)*c.vel,dt,.75);if(c.vel>3&&dist(x0,z0,c.x,c.z)<c.vel*dt*.4)c.vel*=.86;const f0=c.fase;c.fase+=c.vel*dt*(c.vel>7?1.15:2);if(Math.floor(f0/1.57)!==Math.floor(c.fase/1.57)&&c.vel>.5)sonido('casco');
  h.x=c.x;h.z=c.z;h.y=c.y+.52;h.yaw=c.yaw;h.vel=c.vel;
  if(c.vel>8)for(const q of GENTE)if(q.st!=='ko'&&!q.fijo&&!q.intocable&&dist(q.x,q.z,c.x+Math.sin(c.yaw),c.z+Math.cos(c.yaw))<1){q.st='dolor';q.t=-.6;q.kx=Math.sin(c.yaw)*6;q.kz=Math.cos(c.yaw)*6;q.kt=.25;sonido('golpe');if(q.bando==='civ')crimen(.4,'Has atropellado a un vecino');else if(golpeable(J,q))danar(q,12,J,true);}
  if(h.st==='atk'){if(!h.dado&&h.t>=h.golpe.imp){h.dado=true;resuelve(h);}if(h.t>=h.golpe.dur)h.st='quieto';}else if(IN.leve||IN.fuerte){IN.leve=IN.fuerte=0;golpea(h,false,0);}else h.st='quieto';
  if(IN.saltaP>0||c.nada){IN.saltaP=0;desmonta();}
}
function monta(c){J.monta=c;c.ocup=true;J.st='quieto';J.combate=0;sonido('casco');if(c.ajeno){crimen(.7,'Has robado un caballo');c.ajeno=false;}}
function desmonta(){const c=J.monta;if(!c)return;c.ocup=false;c.vel=0;J.monta=null;const p=libre(c.x+Math.cos(c.yaw)*1.3,c.z-Math.sin(c.yaw)*1.3,.4);J.x=p.x;J.z=p.z;J.y=suelo(p.x,p.z,c.y+1);J.st='quieto';}
function caida(c){const d=(c-11)*9;J.hp=Math.max(1,J.hp-d);sacude(.4);sonido('caida');J.st='dolor';J.t=-.3;}

// ---------- Cámara ----------
const _t=new T.Vector3();
function pasoCamara(dt){
  if(modo==='dialogo'&&DIA&&DIA.foco){const h=DIA.foco,lado=(h.id%2?1:-1)*.55;for(const [d,l] of [[2.5,lado*1.1],[2.2,-lado*1.1],[1.7,lado*.4],[1.15,0]]){const a=h.yaw+l,x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d,y=h.y+1.6*(h.look.esc||1);if(!solido(x,y,z)||d===1.15){camPos.lerp(_t.set(x,y,z),1-Math.exp(-7*dt));if(camPos.distanceTo(_t)>14)camPos.copy(_t);camara.position.copy(camPos);camara.lookAt(h.x,h.y+(innerHeight>innerWidth?1.2:1.06)*(h.look.esc||1),h.z);linterna.position.set(x+Math.cos(a)*.9,y+.7,z-Math.sin(a)*.9);linterna.intensity=.9+noche*3;break;}}camara.fov=innerHeight>innerWidth?48:40;camara.updateProjectionMatrix();return;}
  const car=J.enCarrera,vr=car?car.v:J.vel,fov=mez(camara.fov,62+lim((vr-5)*1.1,0,14)+(innerHeight>innerWidth?10:0),.08);if(Math.abs(fov-camara.fov)>.05){camara.fov=fov;camara.updateProjectionMatrix();}
  let D=camDist*(J.monta?1.35:1),al=1.62,x=J.x,y=J.y,z=J.z;
  if(car){D=9.5;al=2.6;x=car.x;y=0;z=car.z;camYaw=gira(camYaw,car.yaw,1-Math.exp(-3.4*dt));camPit=mez(camPit,.2,.05);}
  else if(IN.cam<=0&&J.vel>2&&(TACTIL||J.monta)&&IN.y>-.3)camYaw=gira(camYaw,J.yaw,1-Math.exp(-(J.monta?1.5:.75)*dt));
  if(J.combate>0&&!car)D*=1.12;
  const cp=Math.cos(camPit),fx=Math.sin(camYaw)*cp,fz=Math.cos(camYaw)*cp,fy=-Math.sin(camPit),hx=x+Math.cos(camYaw)*-.35*(car?0:1),hz=z+Math.sin(camYaw)*.35*(car?0:1),hy=y+al;
  let d=.4;for(;d<D;d+=.3)if(solido(hx-fx*(d+.3),hy-fy*(d+.3),hz-fz*(d+.3)))break;d=Math.min(d,D);
  pasoCamara.d=d<(pasoCamara.d||9)?d:mez(pasoCamara.d||d,d,1-Math.exp(-5*dt));d=pasoCamara.d;
  _t.set(hx-fx*d,Math.max(hy-fy*d,H(hx-fx*d,hz-fz*d)+.25),hz-fz*d);if(modo==='juego'&&camPos.distanceTo(_t)<30)camPos.lerp(_t,1-Math.exp(-22*dt));else camPos.copy(_t);
  camara.position.copy(camPos);if(temblor>.001){camara.position.x+=(Math.random()-.5)*temblor*.5;camara.position.y+=(Math.random()-.5)*temblor*.5;temblor*=Math.exp(-9*dt);}
  camara.lookAt(camara.position.x+fx,camara.position.y+fy,camara.position.z+fz);
}

// ---------- Sandbox: infamia, dinero, barrios ----------
function crimen(n,t){G.inf=Math.min(5,G.inf+n);J.visto=0;if(t)aviso(t+'. Sube tu infamia');}
function alGolpear(o){if(o.bando==='civ'){crimen(.6,'Has golpeado a un inocente');asusta(o.x,o.z,16);}else{if(o.bando==='tri')crimen(.25);asusta(o.x,o.z,9,3);}if(o.bando!=='civ')for(const q of GENTE)if(q.bando===o.bando&&dist(q.x,q.z,o.x,o.z)<16)q.bronca=true;}
function alVencer(o,de){
  G.est.vencidos++;if(o.bando==='civ'){o.levanta=9;if(de===J)crimen(1);return;}
  if(de===J||Math.random()<.5){const n=Math.round(rnd(2,7)*(o.c?.fu?2:1));G.din+=n;sonido('moneda');flota(o,'+'+n);}
  if(o.bando==='tri'&&de===J)crimen(.5);if(Math.random()<.25)G.piedras=Math.min(12,G.piedras+1);
}
const FLO=[];function flota(o,t){const e=document.createElement('i');e.textContent=t;$('flota').append(e);FLO.push({e,x:o.x,y:o.y+1.9,z:o.z,t:1.1});}
function rival(b){return G.banda==='clo'?b==='mil':G.banda==='mil'?b==='clo':false;}
const aliado=b=>b==='mio'||b===G.banda;
const barrioDe=(x,z)=>{let m=95,q=null;for(const b of BARRIOS){const d=dist(x,z,b.x,b.z);if(d<m){m=d;q=b;}}return q;};
let nVida=0,relRenta=0,relEv=100,relTri=0,barAct=null,DEN=[],eventos=null;
function ambiente(dt){
  G.est.seg+=dt;relRenta+=dt;if(relRenta>60){relRenta=0;const n=BARRIOS.filter(b=>G.barrios[b.id]==='mio').length;if(n)dinero(4+n*7,'cuotas del collegium');}
  // infamia
  if(G.inf>0){const vis=GENTE.some(h=>h.bando==='tri'&&h.st!=='ko'&&dist(h.x,h.z,J.x,J.z)<26);J.visto=vis?0:(J.visto||0)+dt;if(J.visto>9)G.inf=Math.max(0,G.inf-dt*.09);
    const niv=Math.floor(G.inf);relTri-=dt;if(niv>=1&&relTri<=0&&!MI?.e?.sinTri&&!J.enCarrera&&!ACTI){relTri=niv>3?14:22;const van=GENTE.filter(h=>h.bando==='tri'&&h.st!=='ko').length;if(van<niv+1){const p=puntoLejos(30,48);if(p){for(let i=0;i<Math.min(3,1+(niv>>1));i++)luchador('tri',niv>3?'escudero':'maton',p.x+i,p.z,{bronca:true,vista:70});if(niv===1)aviso('Los hombres de los triunviros te buscan');}}}}
  if(G.arma==='espada'&&J.st==='atk'&&J.t<dt*1.5&&dentro(J.x,J.z,MURALLA)&&GENTE.some(h=>h.bando==='civ'&&dist(h.x,h.z,J.x,J.z)<18)&&G.inf<2)crimen(.12,'¡Un gladio dentro del pomerium!');
  // vecinos
  nVida-=dt;if(nVida<=0){nVida=.4;const LE=TACTIL?78:95;for(let i=GENTE.length-1;i>=0;i--){const h=GENTE[i];if(h.fuera||(!h.fijo&&!h.mision&&dist(h.x,h.z,J.x,J.z)>LE+(h.ia==='lucha'?25:0)))GENTE.splice(i,1);}
    const noct=noche>.5,tope=Math.round((TACTIL?[14,20,28]:[16,30,42])[ajustes.cal]*(noct?.45:1)*(J.enCarrera?.2:1));let civ=GENTE.filter(h=>h.bando==='civ'&&!h.fijo).length;
    for(let k=0;k<4&&civ<tope;k++){const p=puntoLejos(primera?6:34,LE-12);if(!p)break;civ++;const r=Math.random(),rico=zona(p.x,p.z)==='rica'||dist(p.x,p.z,0,0)<60,t=r<.36?'mujer':rico&&r<.62?'senador':r<.55?'ciudadano':'civ';persona(t,p.x,p.z,{ia:'pasea',nodo:p.n,ant:-1,carga:t==='mujer'&&Math.random()<.35?'cesta':t==='civ'&&Math.random()<.28?'anfora':null,y:H(p.x,p.z)});}primera=false;
    // patrullas de banda
    const b=barrioDe(J.x,J.z);if(b&&!ACTI&&!(MI&&MI.lucha)){const d=G.barrios[b.id],n=GENTE.filter(h=>h.patrulla&&h.st!=='ko').length;if(d!=='mio'&&n<3&&Math.random()<.12){const p=puntoLejos(32,60);if(p)for(let i=0;i<2;i++)luchador(d,el(['maton','navajero','maton','bruto']),p.x+i*1.2,p.z,{patrulla:true,nodo:p.n,ant:-1,bronca:rival(d)||d==='lad'&&noct,vista:15});}
      else if(d==='mio'&&n<2&&Math.random()<.05){const p=puntoLejos(32,55);if(p)luchador('mio','maton',p.x,p.z,{patrulla:true,nodo:p.n,ant:-1,vista:18});}}
    for(const l of LUGARES)if(!G.lug.includes(l.id)&&dist(J.x,J.z,l.x,l.z)<l.r+3){G.lug.push(l.id);sonido('exito');titular('Lugar descubierto',l.n,G.lug.length+' de '+LUGARES.length+' · léelo en Tablillas');G.din+=10;}
    for(const c of CABALLOS)if(c.temp&&!c.ocup&&dist(c.x,c.z,J.x,J.z)>150)c.fuera=true;
  }
  for(let i=0;i<DEN.length;i++){const d=DEN[i];if(G.den.includes(i))continue;const q=dist(J.x,J.z,d.x,d.z);if(q<75){hijo(MA,IDN,d.x,d.y+1+Math.sin(tiempo*2+i)*.1,d.z,0,tiempo*2.4,0,1.5);PZ.moneda.pon(MA,BL);if(q<1.3&&Math.abs(J.y-d.y)<2.2){G.den.push(i);sonido('exito');dinero(25,0);aviso('Denario de tejado '+G.den.length+' de '+DEN.length+' (+25 sestercios)',1);}}}
  if(!MI&&!ACTI&&!EV){relEv-=dt;if(relEv<=0){relEv=rnd(75,130);eventoAzar();}}
  if(EV)EV.paso(dt);
}
let primera=true;
function puntoLejos(a,b){for(let k=0;k<30;k++){const n=NOD[Math.random()*NOD.length|0],d=dist(n.x,n.z,J.x,J.z);if(d>a&&d<b&&H(n.x,n.z)>-1&&!solido(n.x,H(n.x,n.z)+1,n.z)&&!(d<45&&Math.abs(angDif(camYaw,Math.atan2(n.x-J.x,n.z-J.z)))<.6&&a>20))return {x:n.x,z:n.z,n:NOD.indexOf(n)};}return null;}
function derrota(){
  anotaFallo();
  J.st='ko';J.t=0;sonido('fallo');modo='derrota';document.exitPointerLock?.();soltarToques();
  setTimeout(()=>{$('derrota').hidden=false;$('dMot').textContent=MI?'La misión continúa desde el último paso.'+(ajustes.ayu?G.cai.v<6?' Esta vez los rivales pegarán menos y aguantarán menos.':'':'')+(G.cai.v>=2?' Consejo: levanta la guardia cuando vayan a golpear y gasta tus sestercios en el entrenador o el herrero.':''):'Tus amigos te han llevado a la taberna de Nevia. Has perdido la mitad de lo que llevabas encima (como mucho, 60 sestercios).';},1500);
}
$('bLev').addEventListener('click',()=>{$('derrota').hidden=true;modo='juego';G.inf=0;for(const h of GENTE)if((h.ia==='lucha'&&!h.fijo&&!h.sigue)||h.bronca)h.fuera=true;limpia();J.st='quieto';J.p=pose0();J.hp=vidaMax();J.ag=agMax();if(J.monta)desmonta();J.enCarrera=null;
  if(ACTI)ACTI.fin?.(false);ACTI=null;if(EV){EV.fin?.();EV=null;}
  if(MI){const p=MI.ck||[J.x,J.z];pon(p[0],p[1]);iniPaso(true);}else{G.din-=Math.min(60,Math.round(G.din/2));pon(108,-91);}pideRaton();});
const limpia=()=>{for(let i=GENTE.length-1;i>=0;i--)if(GENTE[i].fuera)GENTE.splice(i,1);};
function pon(x,z,yaw){const p=libre(x,z);J.x=p.x;J.z=p.z;J.y=suelo(p.x,p.z,H(p.x,p.z)+.5);J.vy=0;if(yaw!=null){J.yaw=yaw;camYaw=yaw;}camPos.set(1e4,0,0);primera=true;nVida=0;}

// ---------- Misiones ----------
let MI=null; // {m,i,e,ck}
const val=v=>typeof v==='function'?v():v;
function empiezaMision(i){
  const m=MISIONES[i];if(!m)return;if(EV){EV.fin?.();EV=null;}MI={m,n:i,i:-1,e:{},ck:[J.x,J.z],gente:[]};if(i===12&&!G.f.a1)G.f.a1=G.banda;if(m.hora)hora=m.hora;if(m.clima)ponClima(m.clima,200);aplicaEpoca();if(i>=23)curiaRota();titular(INICIO_ACTO[i]?INICIO_ACTO[i]+' · '+m.f:m.f,m.t,'Misión '+(i+1)+' de '+MISIONES.length,INICIO_ACTO[i]&&i?4200:2600);sonido('tuba');G.nivelEnemigo=i<12?i:11+(i-11)*.75;andamio.visible=i<6;sigPaso();
}
function sigPaso(){const m=MI.m;do{MI.i++;}while(m.pasos[MI.i]&&m.pasos[MI.i].si&&!m.pasos[MI.i].si());if(!m.pasos[MI.i]){acabaMision();return;}MI.ck=[J.x,J.z];iniPaso();}
function npcM(id,p,y,ex={}){if(ACT[id]&&GENTE.includes(ACT[id])&&!ACT[id].base){const o=ACT[id],l=libre(p[0],p[1]);if(dist(o.x,o.z,l.x,l.z)>3&&dist(o.x,o.z,J.x,J.z)>25){o.x=l.x;o.z=l.z;o.y=H(l.x,l.z);}return o;}
  const l=y!=null?{x:p[0],z:p[1]}:libre(p[0],p[1]);const h=persona(RETR[id]?.t||'civ',l.x,l.z,{look:{...aspecto(RETR[id]?.t||'civ'),...(RETR[id]?.l||{})},fijo:true,intocable:true,neutro:true,mira:true,mision:true,nom:id,y:y!=null?y:H(l.x,l.z),...ex});ACT[id]=h;if(MI)MI.gente.push(h);return h;}
const RETR_=0,RETR={cesar:{t:'senador',l:{cara:'cesar',pei:'entradas',pelo:C('#8a8078'),piel:C('#d0a07c'),franja:C('#7a1f3a')}},metelo:{t:'senador',l:{cara:'metelo',pei:'corto',pelo:C('#4a3a2c')}},antonio:{t:'ciudadano',l:{cara:'antonio',pei:'rizado',toga:C('#ddd3bf'),franja:C('#7a1f3a'),pelo:C('#2a1a10'),piel:C('#c08058'),esc:1.06}},octavio:{t:'ciudadano',l:{cara:'octavio',pei:'flequillo',toga:C('#ece2cc'),franja:C('#6e1f4a'),pelo:C('#b08a50'),piel:C('#e0b48e'),esc:.97}},agripa:{t:'civ',l:{cara:'agripa',pei:'corto',tela:C('#8a4a36'),manto:C('#3c4a5a'),pelo:C('#3a2618'),esc:1.05}},bruto:{t:'senador',l:{cara:'bruto',pei:'flequillo',pelo:C('#2e2018')}},artemidoro:{t:'civ',l:{cara:'artemidoro',pei:'filosofo',tela:C('#e6dcc6'),manto:C('#6a7a86'),pelo:C('#9a9288')}},hortensia:{t:'mujer',l:{cara:'hortensia',pei:'trenzas',tela:C('#6a3f64'),manto:C('#d8c49a'),pelo:C('#4a2e1a'),piel:C('#d9a47c')}},prisca:{t:'mujer',l:{cara:'prisca',pei:'mono',tela:C('#a8562f'),manto:null,pelo:C('#2e180e'),piel:C('#c98d68')}},cinna:{t:'civ',l:{cara:'cinna',pei:'calvo',tela:C('#8f7a5e'),cinto:C('#3a2416')}},nevia:{t:'mujer',l:{cara:'nevia',pei:'mono',tela:C('#3f6a5a'),manto:null,pelo:C('#3a1c10'),piel:C('#c98d68')}},flavo:{t:'civ',l:{cara:'flavo',pei:'entradas',tela:C('#d9a02b'),pelo:C('#c9c2b8'),cinto:C('#5a3a22')}},clodio:{t:'ciudadano',l:{cara:'clodio',pei:'rizado',toga:C('#e6dcc6'),pelo:C('#2a1a10'),franja:C('#8a2a3a')}},milon:{t:'ciudadano',l:{cara:'milon',pei:'corto',toga:C('#ddd3bf'),pelo:C('#4a3524'),esc:1.07,franja:C('#6e1f4a')}},ciceron:{t:'senador',l:{cara:'ciceron',pei:'entradas',pelo:C('#a49a8e')}},tiron:{t:'civ',l:{tela:C('#d8d0bc'),pelo:C('#5a3a20')}},clelio:{t:'civ',l:{tela:C('#a02e22'),manto:C('#4a3a2c'),pelo:C('#1c1410')}},fulvia:{t:'mujer',l:{cara:'fulvia',pei:'trenzas',tela:C('#2e2a2c'),manto:C('#4a4044'),pelo:C('#241410')}},pompeyo:{t:'senador',l:{cara:'pompeyo',pei:'copete',pelo:C('#8f8478'),esc:1.04}},auriga:{t:'civ',l:{tela:C('#b5382a')}},birria:{t:'gla',l:{esc:1.14}},pregon:{t:'civ',l:{tela:C('#e0cfae'),manto:C('#3c5a86')}},tabernero:{t:'civ',l:{tela:C('#8a6a4a')}}};
function publico(p,n=TACTIL?9:14,pose){for(let i=0;i<n;i++){const a=rnd(0,6.28),r=rnd(2,7),q=libre(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);const h=persona(el(['civ','mujer','ciudadano','civ']),q.x,q.z,{fijo:false,mision:true,pose:pose||(Math.random()<.4?'aplaude':'brazos')});h.yaw=rnd(0,6.28);const f=ACT.clodio||ACT.fulvia;if(f&&GENTE.includes(f)&&dist(f.x,f.z,h.x,h.z)<30)h.yaw=Math.atan2(f.x-h.x,f.z-h.z);MI&&MI.gente.push(h);}}
function banda_(b,cl,p,ex={}){const nj=MI&&MI.m.pasos[MI.i]?.jf;if(nj)ex={nj,...ex};return cl.map((c,i)=>{const a=i*2.4,r=1.5+Math.sqrt(i)*1.6;return luchador(b,c,p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,{bronca:true,mision:true,vista:60,...ex});});}
function aliados(n){const hay=GENTE.filter(h=>h.sigue&&h.st!=='ko').length;for(let i=hay;i<n;i++){const p=libre(J.x+rnd(-3,3),J.z+rnd(-3,3));luchador('mio',i%3===2?'escudero':'maton',p.x,p.z,{sigue:true,mision:true,vista:26,bronca:true});}if(n>hay)aviso('Hombres de tu collegium vienen contigo');}
const vivos=l=>l.filter(h=>h.st!=='ko'&&GENTE.includes(h)).length;
function iniPaso(rep){const s=MI.m.pasos[MI.i];MI.e={t:0};MI.lucha=false;MI.fuegos=s.fuego&&s.fuego!==1?s.fuego:s.fuego===1?MI.fuegos:null;if(s.npc)for(const k in s.npc)npcM(k,s.npc[k],s.npc[k][2],s.npc[k][2]?{pose:'sermon'}:{});if(s.publico&&!rep)publico(s.publico);if(s.aliados)aliados(s.aliados);if(s.ayuda)ayuda(s.ayuda);objetivo(s.x||'');(PASOS[s.t].ini||(()=>{}))(s,MI.e);guarda();}
function gana(){MI&&(MI.e.hecho=true);}
const cercaDe=(p,r)=>dist(J.x,J.z,p[0],p[1])<r;
let META=null; // destino para el mapa y la ruta
const PASOS={
  cine:{ini(s,e){if(s.soldados)for(let i=0;i<10;i++){const p=libre(-30+i*8,i%2?14:-13);persona('sol',p.x,p.z,{fijo:true,intocable:true,neutro:true,mision:true,arma:'espada',escudo:1,look:{...aspecto('sol'),esc_col:C('#a83226')}});}dialogo(s.l,gana);}},
  ir:{ini(s,e){e.s=s.seg||0;if(s.carga)J.carga=s.carga;},paso(s,e,dt){if(s.seg){e.s-=dt*(G.dif===0?.7:1)*(1-.08*alivio());objetivo(s.x,Math.max(0,Math.ceil(e.s))+' s');if(e.s<=0){anotaFallo();aviso('No has llegado a tiempo. Inténtalo otra vez');if(J.monta)desmonta();pon(...MI.ck);iniPaso(true);return;}}META={x:s.p[0],z:s.p[1]};haz(s.p[0],s.p[1],Math.min(s.r,4));if(cercaDe(s.p,s.r)){e.hecho=true;if(s.carga)J.carga=null;}}},
  hablar:{paso(s,e){const h=ACT[s.q];META={x:h.x,z:h.z};haz(h.x,h.z,.8,'#ffd97a',4);if(cercaDe([h.x,h.z],2.6)&&modo==='juego'&&!e.v){accion('Hablar con '+NOM[s.q],()=>{e.v=1;if(J.monta)desmonta();dialogo(s.l,gana);});}}},
  montar:{ini(s,e){e.c=caballo(s.p[0],s.p[1],{mio:true});},paso(s,e){META=e.c;haz(e.c.x,e.c.z,1.2);if(J.monta)e.hecho=true;}},
  luchar:{ini(s,e){MI.lucha=true;e.g=banda_(val(s.b),val(s.c),s.p);},paso(s,e){const n=vivos(e.g);objetivo(s.x,'Quedan '+n);META=masCerca(e.g);if(META&&dist(J.x,J.z,META.x,META.z)>18)haz(META.x,META.z,2,'#ff5a3a');if(!n)e.hecho=true;}},
  barrio:{paso(s,e){const b=BARRIOS.find(q=>q.id===s.id);META={x:b.ax,z:b.az};haz(b.ax,b.az,2);if(G.barrios[s.id]==='mio')e.hecho=true;}},
  dominio:{paso(s,e){const n=BARRIOS.filter(b=>G.barrios[b.id]==='mio').length;let m=1e9;for(const b of BARRIOS)if(!aliado(G.barrios[b.id])){const d=dist(J.x,J.z,b.x,b.z);if(d<m){m=d;META={x:b.ax,z:b.az};}}if(META)haz(META.x,META.z,2);objetivo(s.x,n+' de '+s.n+' · los altares de tu aliado no cuentan');if(n>=s.n||m>1e8)e.hecho=true;}},
  recoger:{ini(s,e){e.p=s.ps.map(q=>libre(q[0],q[1]));e.k=e.p.map(()=>0);e.s=s.seg||0;if(s.gente)e.gs=e.p.map(p=>{const h=persona(el(['mujer','civ']),p.x,p.z,{fijo:true,intocable:true,neutro:true,mision:true,pose:'aplaude'});return h;});if(!MI.fuegos)MI.fuegos=[];if(s.apaga)MI.fuegos=e.p.map(p=>[p.x+.9,p.z,0]);},
    paso(s,e,dt){let q=0,m=1e9;if(s.seg){e.s-=dt*(G.dif===0?.7:1)*(1-.08*alivio());if(e.s<=0){anotaFallo();aviso('¡Demasiado tarde! Inténtalo otra vez');e.gs?.forEach(h=>h.fuera=true);MI.fuegos=MI.fuegos.filter(f=>!f.n);iniPaso(true);return;}}
      e.p.forEach((p,i)=>{if(e.k[i]>=1){q++;return;}const d=dist(J.x,J.z,p.x,p.z);haz(p.x,p.z,1);if(s.pieza){hijo(MA,IDN,p.x,H(p.x,p.z),p.z,0,i);PZ[s.pieza].pon(MA,BL);}if(d<m){m=d;META=p;}if(d<2.2&&Math.abs(J.y-H(p.x,p.z))<2.5)accionMant(s.verbo,dt,1.1,()=>{e.k[i]=1;sonido(s.fuego&&!s.seg?'fuego':'moneda');if(s.apaga){MI.fuegos=MI.fuegos.filter(f=>dist(f[0],f[1],p.x+.9,p.z)>.1);sonido('agua');}if(s.verbo==='Prender fuego')MI.fuegos.push([p.x,p.z,0]);if(e.gs){const h=e.gs[i];h.fijo=false;h.pose=null;h.miedo=8;h.mx=p.x;h.mz=p.z-4;}});});
      objetivo(s.x,q+' de '+e.p.length+(s.seg?' · '+Math.ceil(e.s)+' s':''));if(q===e.p.length)e.hecho=true;}},
  escolta:{ini(s,e){MI.lucha=true;e.r=ruta(...s.de,...s.a);e.L=0;for(let i=1;i<e.r.length;i++)e.L+=dist(e.r[i-1].x,e.r[i-1].z,e.r[i].x,e.r[i].z);e.x=e.r[0].x;e.z=e.r[0].z;e.i=1;e.d=0;e.o=0;e.g=[];e.vida=100;e.yaw=0;e.cab={x:e.x,z:e.z,y:0,yaw:0,vel:0,fase:0,reloj:0,col:C('#8a6a4a'),tiro:1};},
    paso(s,e,dt){const j=dist(J.x,J.z,e.x,e.z);let am=0;for(const h of e.g)if(h.st!=='ko'&&GENTE.includes(h)){const d=dist(h.x,h.z,e.x,e.z);if(d<15)am++;if(d<3)e.vida-=dt*1.6;}
      const para=am>0||j>24;const p=e.r[e.i];e.cab.reloj+=dt;if(!para&&p){const d=dist(e.x,e.z,p.x,p.z),v=2.7;const a=Math.atan2(p.x-e.x,p.z-e.z);e.yaw=gira(e.yaw,a,1-Math.exp(-3*dt));e.x+=Math.sin(a)*v*dt;e.z+=Math.cos(a)*v*dt;e.d+=v*dt;e.cab.vel=v;e.cab.fase+=v*dt*2;if(d<1)e.i++;}else e.cab.vel=0;
      const y=suelo(e.x,e.z,H(e.x,e.z)+.5);hijo(MA,IDN,e.x,y,e.z,0,e.yaw);PZ.carreta.pon(MA,BL);e.cab.x=e.x+Math.sin(e.yaw)*2.6;e.cab.z=e.z+Math.cos(e.yaw)*2.6;e.cab.y=H(e.cab.x,e.cab.z);e.cab.yaw=e.yaw;dibujaCaballo(e.cab,dt);
      const f=e.d/e.L;if(s.olas[e.o]&&f>s.olas[e.o][0]){const q=s.olas[e.o++][1],w=e.r[Math.min(e.r.length-1,e.i+1)];e.g.push(...banda_(val(s.b),q,[w.x+rnd(-3,3),w.z+rnd(-3,3)]));aviso('¡Emboscada! Aléjalos del carro',1);}
      META={x:e.x,z:e.z};if(j>18)haz(e.x,e.z,2);objetivo(s.x,'Camino: '+Math.min(100,Math.round(f*100))+' % · Carro: '+Math.max(0,Math.round(e.vida))+' %'+(j>24?' · ¡Acércate!':''));
      if(e.vida<=0){anotaFallo();aviso('Han destrozado el carro. Vuelve a intentarlo');for(const h of e.g)h.fuera=true;pon(s.de[0],s.de[1]);iniPaso(true);}else if(e.i>=e.r.length)e.hecho=true;}},
  defender:{ini(s,e){MI.lucha=true;e.g=[];e.o=MI.ola&&MI.ola.i===MI.i?MI.ola.o:0;e.prox=2;} /* tras caer se sigue desde la oleada alcanzada */,paso(s,e,dt){e.prox-=dt;if(e.o<s.olas.length&&e.prox<=0){e.prox=s.seg/s.olas.length;const a=rnd(0,6.28);const p=nodoCerca(s.p[0]+Math.cos(a)*30,s.p[1]+Math.sin(a)*30);e.g.push(...banda_(val(s.b),s.olas[(MI.ola={i:MI.i,o:e.o}).o],[NOD[p].x,NOD[p].z],{casa:{x:s.p[0],z:s.p[1]}}));e.o++;if(e.o>1)J.hp=Math.min(vidaMax(),J.hp+vidaMax()*.25);aviso('¡Oleada '+e.o+' de '+s.olas.length+'!',1);sonido('tuba');}
      for(const h of e.g)if(!h.obj)h.casa={x:s.p[0],z:s.p[1]};const n=vivos(e.g),d=dist(J.x,J.z,...s.p);haz(s.p[0],s.p[1],s.r,'#ffb52e',2.2);META=n?masCerca(e.g):{x:s.p[0],z:s.p[1]};if(!n&&e.o)e.prox=Math.min(e.prox,2.5);
      if(d>s.r+22){e.lejos=(e.lejos||0)+dt;if(e.lejos>9){aviso('Has abandonado el puesto. Vuelve a empezar');for(const h of e.g)h.fuera=true;pon(...s.p);iniPaso(true);return;}}else e.lejos=0;objetivo(s.x,(d>s.r+22?'¡Vuelve a tu puesto! · ':'')+'Oleada '+Math.max(1,e.o)+' de '+s.olas.length+' · Quedan '+n);if(e.o>=s.olas.length&&!n)e.hecho=true;}},
  perseguir:{ini(s,e){const p=libre(...s.de);const h=e.h=persona('lad',p.x,p.z,{mision:true,arma:'punal',armado:1,bando:'lad',neutro:true,intocable:true,yaw:0});h.look.manto=C('#2e2a28');const r1=ruta(...s.de,...s.a),r2=ruta(...s.a,...s.luego);e.r=[...r1,...r2.slice(1)];e.i=1;e.ini=1.4;},
    paso(s,e,dt){const h=e.h,d=dist(J.x,J.z,h.x,h.z);META=h;haz(h.x,h.z,.8,'#ff5a3a',6);if(e.fuga){}else{e.ini-=dt;if(e.ini<0){const p=e.r[e.i];if(p){const v=lim(5.5+(12-d)*.09,4.6,6.6);anda(h,p.x,p.z,v,dt);h.st='quieto';if(dist(h.x,h.z,p.x,p.z)<1.6)e.i++;}else h.vel=0;}
      if(d<2){e.fuga=1;h.neutro=h.intocable=false;h.bronca=true;h.ia='lucha';h.clase='navajero';h.c=CLASES.navajero;h.hp=h.hpm=55;h.vista=60;aviso('¡Lo tienes! Redúcelo',1);}
      if(d>75){aviso('Se te ha escapado. Inténtalo otra vez');h.fuera=true;pon(s.de[0]+10,s.de[1]-4);iniPaso(true);return;}}
      objetivo(s.x,e.fuga?'Redúcelo':'Distancia: '+Math.round(d)+' m');if(e.fuga&&h.st==='ko')e.hecho=true;}},
  carrera:{ini(s,e){empiezaCarrera(q=>{if(q<=s.puesto)e.hecho=true;else{anotaFallo();aviso('Hay que quedar entre los dos primeros. ¡Otra vez!');iniPaso(true);}});}},
  elegir:{ini(s,e){dialogo(s.l,o=>{Object.assign(G.f,o.f||{});if(o.banda){G.banda=o.banda;relaciones();}favor(o.favor);gana();},s.ops,s.x);}},
  final:{ini(s,e){dialogo(s.ultimo?epilogoFinal():epilogo(),()=>{if(s.ultimo)G.acabado=1;gana();});}}
};
const masCerca=l=>{let m=1e9,q=null;for(const h of l)if(h.st!=='ko'){const d=dist(J.x,J.z,h.x,h.z);if(d<m){m=d;q=h;}}return q;};
function relaciones(){for(const h of GENTE)if(h.patrulla)h.bronca=rival(h.bando);}
function pasoMision(dt){
  if(!MI){const m=MISIONES[G.mis];if(m){let c=m.c&&npcInicio(m);const p=c?[c.x,c.z]:m.en;META=META||{x:p[0],z:p[1]};if(!ACTI&&!EV){objetivo(m.t,'Ve al punto dorado para seguir la historia'+(m.c?': '+NOM[m.c]:''));if(dist(J.x,J.z,...p)<90)haz(p[0],p[1],1.1);if(cercaDe(p,2.8))accion(m.c?'Hablar con '+NOM[m.c]:'Empezar',()=>{if(J.monta)desmonta();empiezaMision(G.mis);});}}else if(!ACTI&&!EV)objetivo('');return;}
  if(ACTI)return;const s=MI.m.pasos[MI.i];MI.e.t+=dt;if(MI.fuegos)for(const f of MI.fuegos){if(dist(f[0],f[1],J.x,J.z)<70)hoguera(f[0],(f[2]||0)+H(f[0],f[1])+.2,f[1],1.6,dt);if(!f[2]&&dist(f[0],f[1],J.x,J.z)<1.2&&J.inv<=0){J.hp=Math.max(5,J.hp-9*dt);}}
  if(!MI.e.hecho&&PASOS[s.t].paso)PASOS[s.t].paso(s,MI.e,dt);if(MI&&MI.e.hecho)sigPaso();
}
let ini_=null;function npcInicio(m){if(ini_&&ini_.m===m&&GENTE.includes(ini_.h))return ini_.h;if(!m.c)return null;const h=(['nevia','flavo','prisca'].includes(m.c)&&ACT[m.c]&&GENTE.includes(ACT[m.c]))?ACT[m.c]:npcM(m.c,m.en);ini_={m,h};return h;}
function acabaMision(){
  const {m,n,gente}=MI;J.carga=null;for(const h of GENTE)if(h.mision&&!h.base){h.mision=false;if(h.sigue)h.sigue=G.escolta&&h.pagado;if(h.fijo&&h.nom!==undefined){h.fijo=false;h.ia='pasea';h.pose=null;h.nodo=null;h.lento=1;}else if(h.fijo){h.fijo=false;h.fuera=dist(h.x,h.z,J.x,J.z)>40;h.ia='pasea';}else if(h.ia!=='lucha'){h.ia='pasea';h.pose=null;h.nodo=null;}else if(h.bando==='mio'&&!h.sigue){h.patrulla=true;h.nodo=null;}}
  if(m.fin)m.fin();MI=null;META=null;ini_=null;G.mis=n+1;G.din+=m.premio;favor(m.favor);(m.ficha||[]).forEach(ficha);J.hp=vidaMax();andamio.visible=G.mis<7;sonido('exito');G.inf=0;guarda();colocaFijos();
  if(m.fin)curiaRota();
  resumen(m);
}
function resumen(m){modo='menu';document.exitPointerLock?.();soltarToques();$('rF').textContent=m.f;{const k=escenaDe(MISIONES.indexOf(m));$('rI').hidden=!k;if(k)$('rI').src=IMG[k];}$('rT').textContent=m.t;$('rP').textContent='+'+m.premio+' sestercios';$('rH').textContent=m.hist;$('rN').textContent=G.acabado&&G.mis>=MISIONES.length?'Has terminado la historia. La ciudad sigue siendo tuya: quedan barrios, carreras, tejados y tablillas.':MISIONES[G.mis]?'Siguiente: '+MISIONES[G.mis].t+', '+MISIONES[G.mis].f:'';$('resumen').hidden=false;}
$('rS').addEventListener('click',()=>{$('resumen').hidden=true;modo='juego';pideRaton();});
let ruina=null;function curiaRota(){const n=MI?MI.n:G.mis;if(ruina&&n>=23){ruina.visible=false;return;}if(ruina||!G.f.quemada||n>=23)return;const g=new GB();g.en(-20,0,-37,0);g.cajaM(0,1.2,-1,15.3,8.2,18.3,4,4,10,C('#5a4c42'));g.caja(0,9.4,-1,14,3.9,17,16,C('#241c18'));for(let i=0;i<6;i++){g.caja(-6+i*2.4,9,-6+i*2,.4,rnd(3,6),.4,15,C('#2a1c14'));}g.quad([-1.6,1.2,8.2],[1.6,1.2,8.2],[1.6,6,8.2],[-1.6,6,8.2],16,C('#120c0a'));const m=g.malla3(matCiudad);m.castShadow=true;escena.add(m);ruina=m;}

// ---------- Acción contextual ----------
let ACC=null,mant=0,mantV=null;function accion(t,fn){if(!ACC)ACC={t,fn};}
function accionMant(t,dt,seg,fn){ACC={t:'Mantén: '+t,m:1};const p=K.KeyE||$('bAcc').classList.contains('ap');if(p&&J.st!=='dolor'){J.st='usa';mant+=dt/seg;mantV=1;if(mant>=1){mant=0;J.st='quieto';fn();}}else{if(J.st==='usa')J.st='quieto';mant=0;}}

// ---------- Personajes fijos, tiendas y puntos ----------
const PUNTOS_=[];const punto=(x,z,r,txt,fn,ico,cond)=>PUNTOS_.push({x,z,r,txt,fn,ico,cond});
// Paso del tiempo: canas, relevo en el barrio y nombres de los bandos
function aplicaEpoca(){
  const n=MI?MI.n:G.mis,e=epocaDe(n);actoL=n<12?0:n<18?1:n<21?2:3;BANDAS.clo.n=NBANDO[e][0];BANDAS.mil.n=NBANDO[e][1];
  const c=(a,b,t)=>mzc(C(a),C(b),lim(t,0,1)),t=n<12?0:n<18?.3+(n-12)*.05:n<21?.68:.95;J.look.pelo=c('#241812','#c2bab0',t);J.look.cara=n<12?'corvo':n<18?'corvo':'corvoV';J.look.pei=n<21?'corto':'entradas';
  RETR.nevia.l.pelo=c('#3a1c10','#d2ccc4',n<12?0:t+.05);RETR.nevia.l.cara=n<18?'nevia':'neviaV';RETR.flavo.l.pelo=C('#d8d2ca');RETR.prisca.l.pelo=c('#2e180e','#8a7a6e',n<21?0:.12);
  RETR.octavio.l.cara=n<22?'octavio':'octavioV';for(const k of ['nevia','flavo','prisca']){const h=ACT[k];if(h&&h.base)Object.assign(h.look,RETR[k].l);}
}
function colocaFijos(){
  aplicaEpoca();for(const [id,x,z,si] of [['nevia',111,-91,1],['flavo',93,-95,G.mis>=1&&G.mis<15],['prisca',G.mis<15?89:93,G.mis<15?-91:-95,G.mis>=12]]){const h=ACT[id];if(h&&GENTE.includes(h)&&h.base){const p=libre(x,z);if(!si){h.fuera=true;limpia();continue;}if(dist(h.x,h.z,p.x,p.z)>2.5){h.x=p.x;h.z=p.z;}continue;}
    for(const q of GENTE)if(q.nom===id)q.fuera=true;limpia();if(!si)continue;const p=libre(x,z);ACT[id]=persona(RETR[id].t,p.x,p.z,{look:{...aspecto(RETR[id].t),...RETR[id].l},fijo:true,intocable:true,neutro:true,mira:true,base:true,nom:id,y:H(p.x,p.z)});}
}
function puntosFijos(){
  const comida=()=>{const c=[...['Pan con queso','Guiso de garbanzos','Empanada de cerdo']];dialogo([['Tabernero',el(RUMORES_E[epocaDe(G.mis)])]],null,[{t:'Comer algo y curarte (8 sestercios)',no:G.din<8,fn(){dinero(-8,el(c));J.hp=vidaMax();sonido('exito');}},{t:'Dormir hasta '+(hora>5&&hora<17?'la noche':'la mañana')+' (5 sestercios)',no:G.din<5||!!MI,fn(){dinero(-5,0);hora=hora>5&&hora<17?20.5:7.5;J.hp=vidaMax();J.ag=agMax();G.inf=Math.max(0,G.inf-2);aviso('Has descansado. Tu infamia baja');guarda();}},{t:'Llevar un recado (ganas dinero)',no:!!MI||!!ACTI,fn:recado},{t:'Adiós',fn(){}}],'¿Qué va a ser?');};
  for(const [x,z] of [[112,-89],[-168,120],[-98,336],[204,190],[158,232],[218,-116],[-300,99],[12,-15]])punto(x,z,3,'Taberna: comer, dormir, recados',comida,'t');
  const forja=()=>{const o=(id,p)=>({t:(ARMAS[id].n)+' ('+p+' sestercios)'+(G.armas.includes(id)?' · ya lo tienes':''),no:G.armas.includes(id)||G.din<p,fn(){dinero(-p,ARMAS[id].n);G.armas.push(id);G.arma=id;ponArma();sonido('exito');}});dialogo([['Herrero','Yo no pregunto para qué. Y tú no me digas que era para cortar queso.']],null,[o('porra',30),o('punal',70),o('espada',190),{t:'12 piedras de honda (6 sestercios)',no:G.din<6||G.piedras>=12,fn(){dinero(-6,'piedras');G.piedras=12;}},{t:'Adiós',fn(){}}],'Llevar un gladio dentro de la ciudad da mala fama.');};
  punto(9,-62.5,3,'Herrero: comprar armas',forja,'h');punto(-150,146,3,'Herrero: comprar armas',forja,'h');
  punto(-186,116,3.4,'Entrenador de gladiadores',()=>{const ps=[45,90,160,260],o=(k,n,d)=>{const v=G.mej[k];return {t:n+' ('+(v>3?'al máximo':ps[v]+' sestercios')+') · '+d,no:v>3||G.din<ps[v],fn(){dinero(-ps[v],n);G.mej[k]++;J.hp=vidaMax();sonido('exito');aviso(n+' mejorada',1);}};};dialogo([['Entrenador','Los nobles pagan por verte sangrar. Yo cobro por que no lo hagas.']],null,[o('vida','Salud','más vida'),o('fuerza','Fuerza','golpes más fuertes'),o('aguante','Aguante','corres y trepas más'),o('defensa','Defensa','recibes menos daño'),{t:'Combatir en la arena',no:!!MI,fn:arena},{t:'Adiós',fn(){}}],'¿Qué quieres entrenar?');},'e');
  punto(108,215,5,'Circo Máximo: correr una carrera',()=>dialogo([['Mozo de cuadra','Tres vueltas, cuatro carros y ninguna regla escrita.']],null,[{t:'Correr (inscripción: 10 sestercios)',no:G.din<10||!!MI,fn(){dinero(-10,0);empiezaCarrera(q=>{const p=[0,120,50,15,0][q];if(p)dinero(p,'premio');});}},{t:'Ahora no',fn(){}}],'¿Te atreves?'),'c',()=>G.mis>1);
  for(const [x,z] of [[118,-101],[166,226],[-132,-190],[-140,112],[296,176],[-118,300],[-296,60]]){caballo(x,z,{alq:true});punto(x,z,3,'Establo: alquilar un caballo (10)',()=>{if(G.din<10){aviso('No te llega el dinero');return;}const c=CABALLOS.find(c=>!c.ocup&&dist(c.x,c.z,x,z)<7)||caballo(x,z);dinero(-10,'caballo');c.alq=false;monta(c);setTimeout(()=>{if(!CABALLOS.some(c=>c.alq&&dist(c.x,c.z,x,z)<7))caballo(x,z,{alq:true});},30000);},'s',()=>!J.monta);}
  for(const b of BARRIOS){punto(b.fx,b.fz,2.6,'Beber y coger piedras',()=>{J.hp=Math.min(vidaMax(),J.hp+20);G.piedras=Math.max(G.piedras,8);sonido('agua');aviso('Agua fresca de la fuente. Tienes '+G.piedras+' piedras');},null,()=>(J.hp<vidaMax()||G.piedras<8)&&!(EV&&EV.cubo));
    punto(b.ax,b.az,4.6,'',()=>altarBarrio(b),null,()=>!ACTI&&!(MI&&MI.lucha));}
}
function altarBarrio(b){
  const d=G.barrios[b.id];
  if(d==='mio')dialogo([['nar','El altar de los Lares de '+b.n+'. Alguien ha dejado flores y un poco de vino.']],null,[{t:'Hacer una ofrenda y calmar los ánimos (15 sestercios)',no:G.din<15,fn(){dinero(-15,0);G.inf=0;J.hp=vidaMax();aviso('Los vecinos hablan bien de ti. Infamia a cero',1);}},{t:'Llamar a dos hombres (20 sestercios)',no:G.din<20||GENTE.filter(h=>h.sigue&&h.st!=='ko').length>=3,fn(){dinero(-20,0);G.escolta=1;for(let i=0;i<2;i++){const p=libre(J.x+2,J.z+i*2);luchador('mio',i?'escudero':'maton',p.x,p.z,{sigue:true,pagado:true,vista:24,bronca:true});}}},{t:'Guardar la partida',fn(){guarda(1);}},{t:'Marcharse',fn(){}}],'Este barrio es de tu collegium.');
  else if(aliado(d))dialogo([['Vecino','Aquí mandan amigos tuyos. No te metas en líos.']]);
  else if(MI&&!['barrio','dominio'].includes(MI.m.pasos[MI.i].t))aviso('Termina antes la misión');
  else if(!MI&&G.mis<2)aviso('Todavía no tienes hombres para esto');
  else dialogo([['nar','Este cruce lo controla: '+BANDAS[d].n+'.']],null,[{t:'Desafiar a la banda',fn(){conquista(b);}},{t:'Todavía no',fn(){}}],'Si ganas, '+b.n+' será de tu collegium y te dará dinero cada minuto.');
}

// ---------- Actividades ----------
let ACTI=null,EV=null;
function conquista(b){
  const d=G.barrios[b.id],n=BARRIOS.filter(q=>G.barrios[q.id]==='mio').length,ol=[['maton','navajero'],['maton','maton','navajero'],['bruto','navajero','maton']];if(n>2)ol[1].push('hondero');if(n>4)ol[2].push('escudero');if(G.mis<2)ol.splice(2,1);
  for(const h of GENTE)if(h.patrulla&&h.bando===d)h.bronca=true;aliados(Math.min(2,1+(n>>1)));let o=0,g=[],esp=1;sonido('tuba');titular(BANDAS[d].n,'La lucha por '+b.n);
  ACTI={paso(dt){const v=vivos(g);META=v?masCerca(g):{x:b.x,z:b.z};haz(b.ax,b.az,2.4,BANDAS[d].c);if(!v){esp-=dt;if(esp<=0){if(o>=ol.length){G.barrios[b.id]='mio';ACTI=null;sueltaAliados();sonido('exito');titular('Barrio conquistado',b.n,'Los vecinos dejan flores en el altar');G.din+=50;favor({plebe:4});guarda();return;}esp=1.6;const a=b.r+(o-1)*1.1,p=NOD[nodoCerca(b.x+Math.sin(a)*22,b.z+Math.cos(a)*22)];g=banda_(d,ol[o++],[p.x,p.z],{casa:{x:b.x,z:b.z}});}}
    objetivo('Derrota a la banda de '+b.n,'Oleada '+Math.max(1,o)+' de '+ol.length+' · Quedan '+vivos(g));if(dist(J.x,J.z,b.x,b.z)>62){aviso('Has huido. El barrio sigue en sus manos');this.fin();ACTI=null;}},fin(){for(const h of g)h.fuera=true;sueltaAliados();}};
}
function sueltaAliados(){for(const h of GENTE)if(h.sigue&&!h.pagado&&!(MI&&MI.lucha)){h.sigue=false;h.mision=false;h.patrulla=true;h.nodo=null;}}
function recado(){
  const l=LUGARES.filter(q=>{const d=dist(J.x,J.z,q.x,q.z);return d>110&&d<330;}),q=el(l),p=libre(q.x,q.z);const r=ruta(J.x,J.z,p.x,p.z);let L=0;for(let i=1;i<r.length;i++)L+=dist(r[i-1].x,r[i-1].z,r[i].x,r[i].z);let s=Math.round(L/5.2+14);const pr=Math.round(12+L*.09);J.carga='rollo';aviso('Entrega el rollo antes de que se acabe el tiempo');
  ACTI={paso(dt){s-=dt;META=p;haz(p.x,p.z,2);objetivo('Lleva el recado a: '+q.n,Math.ceil(s)+' s · '+pr+' sestercios');if(dist(J.x,J.z,p.x,p.z)<4){J.carga=null;ACTI=null;G.est.recados++;dinero(pr,'recado entregado');sonido('exito');favor({plebe:1});}else if(s<=0){J.carga=null;ACTI=null;aviso('Has llegado tarde. No hay paga');sonido('fallo');}},fin(){J.carga=null;}};
}
function arena(){
  const ol=[['maton','maton'],['navajero','navajero','bruto'],['escudero','escudero'],['bruto','hondero','navajero'],['gladiador','gladiador']],c=[-162,134];let o=0,g=[],esp=1.2;pon(c[0],c[1]);publico([c[0]-1,c[1]+3],12,'aplaude');for(const h of GENTE)if(h.pose==='aplaude'){const a=rnd(0,6.28);const p=libre(c[0]+Math.cos(a)*11,c[1]+Math.sin(a)*11);h.x=p.x;h.z=p.z;h.fijo=true;h.intocable=true;h.neutro=true;h.mision=false;h.yaw=Math.atan2(c[0]-h.x,c[1]-h.z);h.arena=1;}titular('Foro Boario','La arena','Cinco combates. Puedes plantarte cuando quieras alejándote');sonido('tuba');
  const fin=()=>{for(const h of [...g])h.fuera=true;for(const h of GENTE)if(h.arena){h.fijo=false;h.pose=null;h.ia='pasea';h.nodo=null;h.arena=0;h.intocable=h.neutro=false;}};
  ACTI={paso(dt){haz(c[0],c[1],10,'#ffd97a',1.4);const v=vivos(g);META={x:c[0],z:c[1]};if(!v){esp-=dt;if(esp<=0){if(o){dinero(12+o*9,'combate '+o);J.hp=Math.min(vidaMax(),J.hp+25);}if(o>=ol.length){fin();ACTI=null;G.est.arena++;sonido('exito');titular('Victoria','Campeón del Foro Boario');dinero(80,'premio final');favor({plebe:5});return;}esp=2.2;g=banda_('gla',ol[o++],[c[0]+5,c[1]-4],{casco:o>1});}}
    objetivo('Vence en la arena','Combate '+Math.max(1,o)+' de '+ol.length);if(dist(J.x,J.z,...c)>26){fin();ACTI=null;aviso('Te has retirado de la arena');}},fin};
}
function eventoAzar(){
  const mios=BARRIOS.filter(b=>G.barrios[b.id]==='mio'&&b.id!=='subura');const r=Math.random();
  if(r<.3&&mios.length&&G.mis>4){const b=el(mios),d=G.banda==='clo'?'mil':G.banda==='mil'?'clo':el(['clo','mil']);let s=100,g=null;aviso('¡'+BANDAS[d].n+' ataca '+b.n+'!',1);sonido('tuba');
    EV={x:b.x,z:b.z,paso(dt){const c=dist(J.x,J.z,b.x,b.z)<34;if(!c&&!g)s-=dt;META={x:b.x,z:b.z};haz(b.x,b.z,3,BANDAS[d].c);if(c&&!g)g=banda_(d,['maton','navajero','bruto','maton'],[b.x,b.z]);objetivo('Defiende '+b.n,g?'Quedan '+vivos(g):Math.ceil(s)+' s para llegar');if(g&&!vivos(g)){EV=null;dinero(40,'barrio defendido');sonido('exito');favor({plebe:2});}else if(s<=0||(g&&dist(J.x,J.z,b.x,b.z)>70)){G.barrios[b.id]=d;this.fin();EV=null;aviso('Has perdido '+b.n);sonido('fallo');guarda();}},fin(){g&&g.forEach(h=>h.fuera=true);}};return;}
  const p=puntoLejos(35,70);if(!p)return;
  if(r<.68){const v=persona(el(['mujer','ciudadano']),p.x,p.z,{mision:true,fijo:true,intocable:true,neutro:true,pose:'aplaude',y:H(p.x,p.z)});const g=banda_('lad',['navajero','punos',...(G.mis>4?['maton']:[])],[p.x,p.z]);let s=80;aviso('¡Socorro! Están robando a alguien cerca',1);
    EV={x:p.x,z:p.z,paso(dt){s-=dt;META=p;haz(p.x,p.z,1.6,'#ff5a3a');objetivo('Ayuda a la víctima del robo','Quedan '+vivos(g)+' ladrones');if(!vivos(g)){this.fin();EV=null;G.est.ayudas++;dinero(18,'agradecimiento');favor({plebe:3});}else if(s<=0||dist(J.x,J.z,p.x,p.z)>110){this.fin();EV=null;g.forEach(h=>h.fuera=true);}},fin(){v.fijo=false;v.mision=false;v.pose=null;v.ia='pasea';v.intocable=v.neutro=false;v.nodo=null;}};return;}
  // incendio: agua de la fuente
  const cs=PUESTAS.filter(o=>{const d=dist(o.x,o.z,J.x,J.z);return d>18&&d<70&&dentro(o.x,o.z,MURALLA);});if(!cs.length)return;const o=el(cs),b=BARRIOS.reduce((a,q)=>dist(q.fx,q.fz,o.x,o.z)<dist(a.fx,a.fz,o.x,o.z)?q:a);if(dist(b.fx,b.fz,o.x,o.z)>85)return;
  const fs=[[-1,1],[1,1],[1,-1]].map(([i,j])=>{const lx=i*(o.hw+1),lzz=j*(o.hd+1);const q=libre(o.x+lx*o.c+lzz*o.s,o.z-lx*o.s+lzz*o.c);return {x:q.x,z:q.z,v:1};});let s=110,agua_=0;aviso('¡Fuego en una ínsula! Coge agua en la fuente del cruce',1);sonido('tuba');
  EV={x:o.x,z:o.z,cubo:1,paso(dt){s-=dt;const v=fs.filter(f=>f.v>0);for(const f of v)hoguera(f.x,H(f.x,f.z)+.3,f.z,2,dt);J.carga=agua_?'anfora':null;if(!agua_){META={x:b.fx,z:b.fz};haz(b.fx,b.fz,1.4,'#6ac0e8');if(dist(J.x,J.z,b.fx,b.fz)<3)accion('Llenar el ánfora',()=>{agua_=3;sonido('agua');});}else{const f=v.reduce((a,q)=>!a||dist(J.x,J.z,q.x,q.z)<dist(J.x,J.z,a.x,a.z)?q:a,null);if(f){META=f;haz(f.x,f.z,1.4,'#ff5a3a');if(dist(J.x,J.z,f.x,f.z)<3.4)accion('Echar agua',()=>{f.v=0;agua_--;sonido('agua');for(let i=0;i<14;i++)chispa(f.x,H(f.x,f.z)+1,f.z,rnd(-1,1),2,rnd(-1,1),1,.8,C('#e0e4e6'),.5,0,.6);});}}
    objetivo('Apaga el incendio',v.length+(v.length===1?' foco':' focos')+' · '+Math.ceil(s)+' s · '+(agua_?'llevas agua':'busca agua en la fuente'));
    if(!v.length){this.fin();EV=null;G.est.fuegos++;favor({plebe:5});dialogo(G.mis>8?[['Vecina','¡Agua, por fin alguien con agua! Los dioses te lo paguen, Corvo.'],['corvo','Con que lo pague el casero, me conformo.']]:[['Agente de Craso','Lástima. Mi amo, Marco Craso, iba a comprar el edificio por cuatro monedas mientras ardía.'],['corvo','Pues dile a tu amo que hoy no hay rebajas.']],()=>dinero(35,'los vecinos te lo agradecen'));}else if(s<=0){this.fin();EV=null;aviso(G.mis>8?'La ínsula se ha perdido. Mañana alguien comprará barato el solar':'La ínsula se ha perdido. Craso ya ha comprado el solar');sonido('fallo');}},fin(){J.carga=null;}};
}

// ---------- Carreras ----------
let CAR=null;const PL=74,PERI=r=>4*PL+2*Math.PI*r;
function pista(s,r){s=((s%1)+1)%1;let d=s*PERI(r);if(d<2*PL)return [-PL+d,215+r,Math.PI/2];d-=2*PL;const m=Math.PI*r;if(d<m){const a=d/r;return [PL+Math.sin(a)*r,215+Math.cos(a)*r,Math.PI/2+a];}d-=m;if(d<2*PL)return [PL-d,215-r,-Math.PI/2];d-=2*PL;const a=d/r;return [-PL-Math.sin(a)*r,215-Math.cos(a)*r,-Math.PI/2+a];}
function avance(x,z){const r=9,P=PERI(r),q=z-215;if(Math.abs(x)<=PL)return q>0?(x+PL)/P:(2*PL+Math.PI*r+(PL-x))/P;if(x>PL){const a=Math.atan2(x-PL,q);return (2*PL+a*r)/P;}const a=Math.atan2(-PL-x,-q);return (4*PL+Math.PI*r+a*r)/P;}
function empiezaCarrera(fin){
  if(J.monta)desmonta();for(const h of GENTE)if(!h.fijo)h.fuera=true;limpia();const cs=['#b5382a','#f2ece0','#c8523e','#ddd3bf'];
  CAR={t:-3.6,fin,vueltas:3,c:[0,1,2,3].map(i=>{const [x,z,y]=pista(-.02-(i%2)*.022,6+i*2.6);return {x,z,yaw:y,v:0,s:0,ant:avance(x,z)-1,prog:avance(x,z)-1,r:6+i*2.6,col:C(cs[i]),ph:i,yo:i===2,ag:100,cab:[0,1,2,3].map(k=>({x:0,z:0,y:0,yaw:0,vel:0,fase:k*.7+i,reloj:k,col:C(el(['#7a4a2c','#4a2e1e','#a8764a','#d8cbb2','#2e211a']))})),au:{id:i+1,look:{...aspecto('civ'),tela:C(cs[i]),cinto:C('#4a2c18')},p:pose0(),reloj:0,sem:i,st:'quieto',t:0,vel:0,fase:0,monta:0}};})};
  const yo=CAR.c[2];J.enCarrera=yo;camYaw=yo.yaw;camPos.set(1e4,0,0);J.ag=agMax();titular('Circo Máximo','Tres vueltas','Dirige con la palanca o A y D · Atacar: látigo');sonido('tuba');ACTI=CAR.acti={paso:pasoCarrera,fin(){CAR=null;J.enCarrera=null;}};
  if(!CAR.pub){PUB.length=0;for(const s of [-1,1])for(let k=1;k<4;k++)for(let i=0;i<(TACTIL?40:69);i++)PUB.push([rnd(-105,115),1.36+k*1.05,215+s*(20+k*1.9-.57),s>0?Math.PI:0,C(el(['#cdbb98','#e8dfcc','#b85a48','#d9a02b','#6a8a86','#f2ece0','#8f7a5e'])),rnd(0,6)]);}
}
const PUB=[];
function pasoCarrera(dt){
  const R=CAR;R.t+=dt;const li=[...R.c].sort((a,b)=>b.prog-a.prog),yo=J.enCarrera;const an=Math.ceil(-R.t);if(R.t<0&&an<=3&&an!==R.an){R.an=an;sonido('toque');titular('',String(an),'',900);}if(R.t>=0&&!R.sal){R.sal=1;sonido('tuba');titular('','¡Mappa abajo!','',1200);}
  for(const c of R.c){
    if(R.t>0){if(c.yo){let v=18.2;const gi=lim(-IN.x,-1,1);if(IN.leve||IN.fuerte||IN.ata||K.KeyW&&K.ShiftLeft){if((IN.leve||IN.fuerte)&&c.ag>10){c.ag-=13;c.imp=1.1;sonido('latigo');}IN.leve=IN.fuerte=0;IN.ata=false;}c.imp=Math.max(0,(c.imp||0)-dt);if(c.imp>0)v+=5;if(IN.y<-.4)v=9;c.ag=Math.min(100,c.ag+7*dt);J.ag=c.ag*agMax()/100;v-=Math.abs(gi)*1.6;c.v=mez(c.v,v,1-Math.exp(-(v>c.v?.8:2)*dt));c.yaw+=gi*(1.75-c.v*.022)*dt;}
      else{const goma=lim((yo.prog-c.prog)*14,-2.4,2.6),cur=Math.abs(c.x)>PL-8;const v=(cur?16.6:19.2)+goma+Math.sin(R.t*.5+c.ph*2)*1.1+[0,-.3,0,.2][c.ph]+(G.dif-1)*.7-.3*alivio();c.v=mez(c.v,v,1-Math.exp(-.9*dt));const r=c.r+Math.sin(R.t*.31+c.ph)*1.2,s=c.prog+8/PERI(r),q=pista(s,r),a=Math.atan2(q[0]-c.x,q[1]-c.z);c.yaw=gira(c.yaw,a,1-Math.exp(-4*dt));}
      c.x+=Math.sin(c.yaw)*c.v*dt;c.z+=Math.cos(c.yaw)*c.v*dt;
      const golpe=f=>{if(c.v>10){if(c.yo){sacude(.4);sonido('escudo');J.ag=0;}polvo(c.x,.5,c.z,8);}c.v*=f;};
      const q=c.z-215;if(Math.abs(q)>16.4){c.z=215+Math.sign(q)*16.4;const a=q>0?(Math.sin(c.yaw)>0?Math.PI/2:-Math.PI/2):(Math.sin(c.yaw)>0?Math.PI/2:-Math.PI/2);c.yaw=gira(c.yaw,a,.25);if(!c.muro)golpe(.72);c.muro=1;}else c.muro=0;
      if(c.x>107)c.x=107,golpe(.8);if(c.x<-108)c.x=-108,golpe(.8);if(Math.abs(c.x)<PL+.5&&Math.abs(c.z-215)<3.1){c.z=215+(Math.sign(c.z-215)||1)*3.1;c.yaw=gira(c.yaw,Math.sin(c.yaw)>0?Math.PI/2:-Math.PI/2,.25);if(!c.sp)golpe(.72);c.sp=1;}else c.sp=0;
      const p=avance(c.x,c.z);let d=p-c.ant;d-=Math.round(d);c.ant+=d;c.prog=c.ant;if(c.prog>=R.vueltas&&!c.fin){c.fin=++R.lleg||(R.lleg=1);}}
    // choques entre carros
    for(const o of R.c)if(o!==c){const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);if(d<2.7&&d>0){const e=(2.7-d)/d*.5;c.x-=dx*e;c.z-=dz*e;o.x+=dx*e;o.z+=dz*e;if(c.yo&&Math.random()<.1){sonido('golpe');sacude(.1);}}}
    const sx=Math.sin(c.yaw),cx=Math.cos(c.yaw);hijo(MA,IDN,c.x-sx*1.6,0,c.z-cx*1.6,0,c.yaw);PZ.cuadriga.pon(MA,c.col);
    c.cab.forEach((h,k)=>{const l=(k-1.5)*.68;h.x=c.x+sx*1.25+cx*l;h.z=c.z+cx*1.25-sx*l;h.yaw=c.yaw;h.vel=c.v;h.reloj+=dt;h.fase+=c.v*dt*1.05;dibujaCaballo(h,dt);});
    const a=c.au;a.x=c.x-sx*1.7;a.z=c.z-cx*1.7;a.y=.56;a.yaw=c.yaw;a.reloj+=dt;a.pose='brazos';if(c.yo)a.look=J.look;dibujaHumano(a,dt);if(c.v>8&&Math.random()<.5)chispa(c.x-sx*2.6+rnd(-.8,.8),.2,c.z-cx*2.6,0,.6,0,.9,.7,C('#e0c894'),.45,0,1);
  }
  J.x=yo.x;J.z=yo.z;J.y=0;J.vel=0;for(const p of PUB){hijo(MA,IDN,p[0],p[1]+Math.abs(Math.sin(tiempo*6+p[5]))*.12,p[2],0,p[3]);ponPublico(MA,p[4],p[5]);}
  if(Math.random()<dt*.9)ruidoS(1.2,500,900,.5,.09);
  const pu=li.indexOf(yo)+1;objetivo('Vuelta '+lim(Math.floor(yo.prog)+1,1,3)+' de 3','Vas '+['1.º','2.º','3.º','4.º'][pu-1]+' · Látigo: '+Math.round(yo.ag)+' %');META=null;
  if(yo.fin){const q=yo.fin,f=R.fin;CAR=null;ACTI=null;J.enCarrera=null;pon(112,206,-1.5);G.est.carreras++;titular('Llegada',['¡Victoria!','Segundo puesto','Tercer puesto','Último puesto'][q-1]);sonido(q<3?'exito':'fallo');f(q);}
}

// ---------- Ayudas ----------
const AYU={mover:TACTIL?'Palanca izquierda: andar (empújala más allá del borde para correr). Arrastra por la derecha: mirar.':'WASD: moverse · Ratón: mirar · Mayús: correr · Espacio: saltar',pelear:TACTIL?'Espada: golpear. Mantenla pulsada: golpe fuerte. La flecha curva: esquivar.':'Clic: golpear · Mantener clic: golpe fuerte · C: esquivar',bloquear:TACTIL?'Mantén el escudo para bloquear. Si lo pulsas justo antes del golpe, los dejas aturdidos.':'Clic derecho o L: bloquear. Si lo haces justo antes del golpe, los dejas aturdidos'};
function ayuda(k){const a=$('ayuda');a.textContent=AYU[k];a.classList.add('on');clearTimeout(ayuda.q);ayuda.q=setTimeout(()=>a.classList.remove('on'),11000);}

// ---------- Menú ----------
const PEST={mapa:'Mapa',barrios:'Barrios',tablillas:'Tablillas',ajustes:'Ajustes'};let pest='mapa',mz_=1.4,mc=[0,0],marca=null;
function abreMenu(p){guarda();modo='menu';document.exitPointerLock?.();soltarToques();$('menu').hidden=false;pinta(p);}
function cierraMenu(){$('menu').hidden=true;modo='juego';guardaAj();pideRaton();}
$('mX').addEventListener('click',cierraMenu);
function pinta(p){
  pest=p;const n=$('mNav');n.innerHTML='';for(const k in PEST){const b=document.createElement('button');b.textContent=PEST[k];b.setAttribute('aria-pressed',k===p);b.onclick=()=>pinta(k);n.append(b);}
  $('mD').textContent=G.din+' sestercios';const c=$('mC');c.scrollTop=0;c.className=p;
  if(p==='mapa'){c.innerHTML='<canvas id="gran" aria-label="Mapa de Roma"></canvas><p id="mLey"></p>';$('mLey').textContent=(TACTIL?'Arrastra para mover y pellizca para ampliar. Toca':'Arrastra para mover, rueda para ampliar. Haz clic en')+' un punto para marcar tu destino.';mc=[J.x,J.z];eventosMapa();pintaMapa();}
  if(p==='barrios'){c.innerHTML='<div class="fama"><div><span>La plebe</span><b id="fP"></b></div><div><span>El Senado</span><b id="fS"></b></div><div><span>Tu alianza</span><b id="fB"></b></div></div><ul id="lB"></ul><h3>Tu carrera</h3><p id="lE"></p>';const f=v=>v>60?'Te adora':v>25?'Te aprecia':v>-10?'Te ignora':v>-40?'Desconfía':'Te odia';$('fP').textContent=f(G.favor.plebe);$('fS').textContent=f(G.favor.senado);$('fB').textContent=G.banda==='col'?'Independiente':ALIADO[epocaDe(G.mis)][G.banda]||'Ninguna';
    for(const b of BARRIOS){const li=document.createElement('li'),d=BANDAS[G.barrios[b.id]];li.innerHTML='<i></i><b></b><span></span>';li.children[0].style.background=d.c;li.children[1].textContent=b.n;li.children[2].textContent=d.n;$('lB').append(li);}
    const e=G.est;$('lE').textContent=`Misiones: ${Math.min(G.mis,MISIONES.length)} de ${MISIONES.length}. Rivales vencidos: ${e.vencidos}. Paradas perfectas: ${e.paradas}. Denarios de tejado: ${G.den.length} de ${DEN.length}. Carreras: ${e.carreras}. Arena: ${e.arena}. Recados: ${e.recados}. Incendios apagados: ${e.fuegos}. Robos evitados: ${e.ayudas}.`;}
  if(p==='tablillas'){c.innerHTML='';const s=(t,l,k)=>{const h=document.createElement('h3');h.textContent=t;c.append(h);for(const q of l){const v=k(q),d=document.createElement('details');d.innerHTML='<summary></summary><p></p>';d.firstChild.textContent=v?q.n:'Sin descubrir';d.lastChild.textContent=v?q.t:'Explora la ciudad o avanza en la historia.';if(!v)d.className='no';const ki=v&&(q.img||FIC_IMG[q.id]||(IMG['l_'+q.id]?'l_'+q.id:null));if(ki)d.addEventListener('toggle',()=>{if(d.open&&!d.querySelector('img')){const i=new Image();i.src=IMG[ki];i.alt='';d.lastChild.prepend(i);}});c.append(d);}};s('Lugares: '+G.lug.length+' de '+LUGARES.length,LUGARES,q=>G.lug.includes(q.id));s('Personas y sociedad: '+G.fich.length+' de '+PERSONAJES_FICHA.length,PERSONAJES_FICHA,q=>G.fich.includes(q.id));s('Lo que ocurrió de verdad',MISIONES.slice(0,G.mis).map((m,i)=>({n:m.t+' · '+m.f,t:m.hist,img:escenaDe(i)})),()=>1);
    const h=document.createElement('p');h.className='nota';h.textContent='El plano está simplificado: las distancias son mucho más cortas y algunos edificios están girados. Las casas corrientes son imaginarias.';c.append(h);}
  if(p==='ajustes'){c.innerHTML=`<label>Volumen<input id="aV" type="range" min="0" max="1" step=".05"></label><label>Música<input id="aM" type="checkbox"></label><label>Sensibilidad de la cámara<input id="aS" type="range" min=".4" max="2.2" step=".1"></label><label>Invertir cámara vertical<input id="aI" type="checkbox"></label><label>Dificultad<select id="aD"><option value="0">Fácil</option><option value="1">Normal</option><option value="2">Difícil</option></select></label><label>Ayuda tras cada derrota<input id="aY" type="checkbox"></label><label>Calidad gráfica<select id="aC"><option value="0">Baja (más fluido)</option><option value="1">Media</option><option value="2">Alta</option></select></label><h3>Controles</h3><p id="aT"></p><div class="bs"><button id="aG">Guardar partida</button><button id="aP">Volver a la portada</button></div>`;
    const u=(i,k,f)=>{const e=$(i),t=e.type==='checkbox';t?e.checked=ajustes[k]:e.value=ajustes[k];e.oninput=()=>{ajustes[k]=t?e.checked:+e.value;f&&f();guardaAj();};};u('aV','vol',()=>{volumen=ajustes.vol;if(SAL)SAL.gain.value=volumen;});u('aM','mus',()=>musica=ajustes.mus);u('aS','sens');u('aI','inv');u('aY','ayu');u('aC','cal',calidad);$('aD').value=G.dif;$('aD').oninput=()=>{G.dif=+$('aD').value;};
    $('aT').textContent=TACTIL?'Palanca a la izquierda para andar; empújala al borde para correr. Arrastra por la derecha para mirar. Espada: golpear (mantener: golpe fuerte). Escudo: bloquear. Flecha curva: esquivar. Flecha arriba: saltar; mantenla contra una pared para trepar. Piedra: lanzar. Mano: hablar, montar, usar.':'WASD: moverse. Ratón o flechas izquierda y derecha: cámara. Mayús: correr. Espacio: saltar; mantenlo contra una pared para trepar. Clic o J: golpear (mantener o K: golpe fuerte). Clic derecho o L: bloquear. C: esquivar. F: lanzar piedra. Q o 1-4: cambiar de arma. E: hablar, montar, usar. M: mapa.';
    $('aG').onclick=()=>guarda(1);$('aP').onclick=()=>{guarda();location.reload();};}
}
const ICO={t:['#8c5a2a','T'],h:['#444','H'],e:['#6a3f74','E'],c:['#b5382a','C'],s:['#5a7a3a','S']};
function pintaMapa(){
  const c=$('gran');if(!c)return;const r=c.parentElement.clientWidth,al=Math.max(240,c.parentElement.clientHeight-44),dp=Math.min(2,devicePixelRatio||1);c.width=r*dp;c.height=al*dp;c.style.height=al+'px';const g=c.getContext('2d');g.scale(dp,dp);const esc=Math.min(r,al)/(2*L0)*mz_;mc[0]=lim(mc[0],-L0,L0);mc[1]=lim(mc[1],-L0,L0);
  const X=x=>(x-mc[0])*esc+r/2,Y=z=>(z-mc[1])*esc+al/2;c._inv=(px,py)=>[(px-r/2)/esc+mc[0],(py-al/2)/esc+mc[1]];c._e=esc;g.fillStyle='#2a1d17';g.fillRect(0,0,r,al);g.drawImage(planoMapa,X(-L0),Y(-L0),2*L0*esc,2*L0*esc);
  for(const b of BARRIOS){g.globalAlpha=.26;g.fillStyle=BANDAS[G.barrios[b.id]].c;g.beginPath();g.arc(X(b.x),Y(b.z),46*esc,0,7);g.fill();g.globalAlpha=1;}
  const rt=META||marca;if(rt){const p=ruta(J.x,J.z,rt.x,rt.z);g.strokeStyle='#a3271b';g.lineWidth=3.5;g.setLineDash([7,5]);g.beginPath();g.moveTo(X(J.x),Y(J.z));p.forEach(q=>g.lineTo(X(q.x),Y(q.z)));g.stroke();g.setLineDash([]);}
  g.textAlign='center';g.textBaseline='middle';for(const p of PUNTOS_)if(p.ico&&(!p.cond||p.cond()||p.ico==='s')){const [co,t]=ICO[p.ico];g.fillStyle=co;g.beginPath();g.arc(X(p.x),Y(p.z),8,0,7);g.fill();g.fillStyle='#fff';g.font='700 10px "Alegreya Sans",sans-serif';g.fillText(t,X(p.x),Y(p.z)+.5);}
  const txt=(t,x,y,col,f)=>{g.font=f;g.lineWidth=3.5;g.strokeStyle='rgba(255,246,224,.9)';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y);};
  for(const l of LUGARES)if(G.lug.includes(l.id)&&mz_>1.9)txt(l.n,X(l.x),Y(l.z)-12,'#5a2a1c','600 12px "Alegreya Sans",sans-serif');for(const b of BARRIOS)txt(b.n,X(b.x),Y(b.z)+(mz_>1.9?16:0),'#2a1610','700 '+(mz_>1.6?15:12)+'px "Alegreya Sans",sans-serif');
  if(rt){g.fillStyle='#e0a93b';g.strokeStyle='#3a1a10';g.lineWidth=2;g.beginPath();g.moveTo(X(rt.x),Y(rt.z)-11);g.lineTo(X(rt.x)+8,Y(rt.z));g.lineTo(X(rt.x),Y(rt.z)+11);g.lineTo(X(rt.x)-8,Y(rt.z));g.closePath();g.fill();g.stroke();}
  flecha(g,X(J.x),Y(J.z),camYaw,9);
}
function flecha(g,x,y,a,s){g.save();g.translate(x,y);g.rotate(Math.PI-a);g.fillStyle='#fff';g.strokeStyle='#8c1f14';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-s*1.3);g.lineTo(s*.85,s);g.lineTo(0,s*.5);g.lineTo(-s*.85,s);g.closePath();g.fill();g.stroke();g.restore();}
function eventosMapa(){const c=$('gran'),P=new Map();let mv=0,d0=0;c.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);mv=0;c.setPointerCapture(e.pointerId);d0=0;});
  c.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.abs(dx)+Math.abs(dy);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const [a,b]=[...P.values()],d=dist(...a,...b);if(d0)mz_=lim(mz_*d/d0,1,6);d0=d;}else{mc[0]-=dx/c._e;mc[1]-=dy/c._e;}pintaMapa();});
  const f=e=>{if(P.size===1&&mv<8&&e.type==='pointerup'){const r=c.getBoundingClientRect(),[x,z]=c._inv(e.clientX-r.left,e.clientY-r.top);marca=marca&&dist(marca.x,marca.z,x,z)<14?null:{x:lim(x,-LIM,LIM),z:lim(z,-LIM,LIM)};pintaMapa();}P.delete(e.pointerId);d0=0;};c.addEventListener('pointerup',f);c.addEventListener('pointercancel',f);c.addEventListener('wheel',e=>{e.preventDefault();mz_=lim(mz_*(e.deltaY<0?1.18:.85),1,6);pintaMapa();},{passive:false});}
addEventListener('resize',()=>{talla();if(modo==='menu'&&pest==='mapa')pintaMapa();});

// ---------- Marcador y minimapa ----------
let relMini=0,rutaM=[],relRuta=0;const MN=$('mini'),mg=MN.getContext('2d');
function marcador(dt){
  {let q=null,m=32;if(modo==='juego')for(const h of GENTE)if(h.c?.jefe&&h.st!=='ko'&&h.bando!=='mio'&&h.combate>0){const d=dist(h.x,h.z,J.x,J.z);if(d<m){m=d;q=h;}}const e=$('jefe');if(e.hidden===!!q)e.hidden=!q;if(q){e.firstChild.textContent=q.nj;e.lastChild.firstChild.style.width=Math.max(0,q.hp/q.hpm*100)+'%';}}
  $('vida').style.width=J.hp/vidaMax()*100+'%';$('aliento').style.width=lim(J.ag/agMax(),0,1)*100+'%';$('din').textContent=G.din;$('pie').textContent=G.piedras;
  const n=Math.ceil(G.inf-.02);if(marcador.n!==n){marcador.n=n;$('infamia').hidden=n<=0;$('infN').textContent='Infamia '+n+' de 5';$('infamia').style.setProperty('--n',n);}
  document.body.classList.toggle('grave',J.hp<vidaMax()*.28&&J.st!=='ko');
  const a=$('acc'),b=$('bAcc');if(ACC){a.hidden=TACTIL&&false;a.innerHTML='';if(!TACTIL){const k=document.createElement('kbd');k.textContent='E';a.append(k);}a.append(ACC.t);b.hidden=!TACTIL;$('mant').style.width=mant*100+'%';}else{a.hidden=true;b.hidden=true;mant=0;$('mant').style.width=0;if(J.st==='usa')J.st='quieto';}
  for(let i=FLO.length-1;i>=0;i--){const f=FLO[i];f.t-=dt;f.y+=dt;_t.set(f.x,f.y,f.z).project(camara);if(f.t<=0||_t.z>1){f.e.remove();FLO.splice(i,1);continue;}f.e.style.transform=`translate(${(_t.x*.5+.5)*innerWidth}px,${(-_t.y*.5+.5)*innerHeight}px)`;f.e.style.opacity=Math.min(1,f.t*2);}
  const o=objVista();const ev=$('rival');if(o){ev.hidden=false;_t.set(o.x,o.y+2.15*(o.look.esc||1),o.z).project(camara);ev.style.transform=`translate(${(_t.x*.5+.5)*innerWidth}px,${(-_t.y*.5+.5)*innerHeight}px)`;ev.firstElementChild.style.width=o.hp/o.hpm*100+'%';ev.classList.toggle('ojo',o.st==='atk'&&!o.dado);}else ev.hidden=true;
  relMini-=dt;relRuta-=dt;const D=META||marca;if(relRuta<=0){relRuta=1.2;rutaM=D?ruta(J.x,J.z,D.x,D.z):[];if(marca&&!META&&dist(J.x,J.z,marca.x,marca.z)<8){marca=null;aviso('Has llegado a la marca');}}
  if(relMini>0)return;relMini=.066;const S=MN.width,k=1024/(2*L0),es=S/(J.monta?170:115);mg.save();mg.clearRect(0,0,S,S);mg.beginPath();mg.arc(S/2,S/2,S/2-2,0,7);mg.clip();mg.fillStyle='#b9a97c';mg.fillRect(0,0,S,S);mg.translate(S/2,S/2);mg.rotate(camYaw-Math.PI);mg.scale(es,es);mg.translate(-J.x,-J.z);
  mg.drawImage(planoMapa,-L0,-L0,2*L0,2*L0);const p=(x,z,r,c)=>{mg.fillStyle=c;mg.beginPath();mg.arc(x,z,r/es,0,7);mg.fill();};
  if(rutaM.length){mg.strokeStyle='#c02a1a';mg.lineWidth=5/es;mg.lineJoin='round';mg.beginPath();mg.moveTo(J.x,J.z);let i0=0,m0=1e9;rutaM.forEach((q,i)=>{const d=dist(q.x,q.z,J.x,J.z);if(d<m0&&i<rutaM.length-1){m0=d;i0=i;}});rutaM.slice(Math.min(i0+1,rutaM.length-1)).forEach(q=>mg.lineTo(q.x,q.z));mg.stroke();}
  for(const q of PUNTOS_)if(q.ico&&dist(q.x,q.z,J.x,J.z)<100)p(q.x,q.z,7,ICO[q.ico][0]);for(const b of BARRIOS)if(dist(b.x,b.z,J.x,J.z)<110)p(b.ax,b.az,8,BANDAS[G.barrios[b.id]].c);
  for(const h of GENTE)if(h.st!=='ko'){if(h.bando==='mio')p(h.x,h.z,5,'#ffcf40');else if(h.ia==='lucha'&&hostil(h,J))p(h.x,h.z,6,'#e8200c');}
  mg.restore();if(D){const a=Math.atan2(D.x-J.x,D.z-J.z)-camYaw,d=Math.min(S/2-13,dist(D.x,D.z,J.x,J.z)*es);const x=S/2-Math.sin(a)*d,y=S/2-Math.cos(a)*d;mg.fillStyle='#ffc23a';mg.strokeStyle='#3a1a10';mg.lineWidth=3;mg.beginPath();mg.moveTo(x,y-12);mg.lineTo(x+9,y);mg.lineTo(x,y+12);mg.lineTo(x-9,y);mg.closePath();mg.fill();mg.stroke();}
  flecha(mg,S/2,S/2,Math.PI+J.yaw-camYaw,11);
}
function objVista(){let m=11,q=null;for(const o of GENTE){if(o.ia!=='lucha'||o.st==='ko'||!hostil(o,J))continue;const d=dist(J.x,J.z,o.x,o.z)+Math.abs(angDif(camYaw,Math.atan2(o.x-J.x,o.z-J.z)))*2+(o===J.obj?-3:0);if(d<m){m=d;q=o;}}if(q&&Math.abs(angDif(camYaw,Math.atan2(q.x-camara.position.x,q.z-camara.position.z)))>1)return null;return q;}

// ---------- Bucle ----------
let pr=1,malos=0,relFps=0,cuadros=0;
function calidad(){const q=ajustes.cal;pr=[.7,1.1,TACTIL?1.6:1.5][q];const s=q>0;if(rend.shadowMap.enabled!==s){rend.shadowMap.enabled=s;escena.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});}sol.castShadow=s;talla();}
function talla(){rend.setPixelRatio(Math.min(devicePixelRatio||1,pr));rend.setSize(innerWidth,innerHeight);camara.aspect=innerWidth/innerHeight;camara.updateProjectionMatrix();if(pPts)pPts.material.uniforms.e.value=innerHeight*Math.min(devicePixelRatio||1,pr)*.85;}
function paso(dt){
  tiempo+=dt;nh=0;for(const h of HACES)h.visible=false;
  if(modo==='portada'){hora=17.6;const a=tiempo*.035+2.2;const x=Math.sin(a)*96-8,z=Math.cos(a)*96+6;camara.position.set(x,40+Math.sin(tiempo*.05)*5,z);camara.lookAt(-14,6,0);cielo.position.copy(camara.position);J.x=0;J.z=0;ambPortada(dt);luces(0,0,tiempo);pintaParticulas(dt);finPiezas();return;}
  const act=modo==='juego'||modo==='derrota';
  if(act){hora=(hora+dt/42)%24;META=null;ACC=null;mantV=0;fichas=GENTE.filter(h=>h.obj===J&&h.st==='atk').length;
    if(modo==='juego'){pasoJugador(dt);if(ACTI)ACTI.paso(dt);pasoMision(dt);if(modo==='juego'){ambiente(dt);
      if(!J.enCarrera&&!J.monta)for(const c of CABALLOS)if(!c.ocup&&!c.alq&&!ACC&&dist(c.x,c.z,J.x,J.z)<2.4)accion('Montar a caballo',()=>monta(c));
      if(!ACC&&!J.enCarrera&&J.combate<=0)for(const p of PUNTOS_)if(dist(p.x,p.z,J.x,J.z)<p.r&&(!p.cond||p.cond())&&Math.abs(J.y-H(p.x,p.z))<2.5){let t=p.txt;if(!t){const b=BARRIOS.find(b=>b.ax===p.x&&b.az===p.z);t='Altar de '+b.n;}accion(t,()=>{if(J.monta)desmonta();p.fn();});break;}
      if(ACC&&!ACC.m&&IN.acc>0){IN.acc=0;const f=ACC.fn;f();}else if(IN.acc>0&&!ACC&&J.monta&&!K.KeyW){IN.acc=0;desmonta();}}}
    for(const h of [...GENTE])pasoPersona(h,dt);separa();pasoTiros(dt);}
  else if(modo==='dialogo'){for(const h of GENTE){h.reloj+=dt;h.vel=0;if(h.st==='ko')h.t+=0;}J.reloj+=dt;J.vel=0;if(DIA&&DIA.i>=0&&DIA.n<DIA.txt?.length){DIA.n=Math.min(DIA.txt.length,DIA.n+dt*55);$('diT').textContent=DIA.txt.slice(0,DIA.n|0);}if(DIA&&DIA.foco&&!DIA.foco.pose&&DIA.q!=='nar'&&!DIA.foco.monta){DIA.foco.pose='hablar';DIA.hb=DIA.foco;}if(DIA&&DIA.hb&&DIA.hb!==DIA.foco){DIA.hb.pose=null;DIA.hb=null;}if(MI?.fuegos)for(const f of MI.fuegos)if(dist(f[0],f[1],J.x,J.z)<70)hoguera(f[0],(f[2]||0)+H(f[0],f[1])+.2,f[1],1.6,dt);}
  if(modo!=='dialogo'){if(J.pose==='hablar')J.pose=null;for(const h of GENTE)if(h.pose==='hablar')h.pose=null;}
  // dibujo de figuras visibles
  camara.updateMatrixWorld();const LE=TACTIL?72:95,cx=camara.position.x,cz=camara.position.z,fx=Math.sin(camYaw),fz=Math.cos(camYaw);
  if(!J.enCarrera)dibujaHumano(J,dt);for(const h of GENTE){const dx=h.x-cx,dz=h.z-cz,d=Math.hypot(dx,dz);if(d>LE||(d>9&&modo==='juego'&&(dx*fx+dz*fz)/d<.1))continue;dibujaHumano(h,dt);}
  for(let i=CABALLOS.length-1;i>=0;i--){const c=CABALLOS[i];if(c.fuera){CABALLOS.splice(i,1);continue;}c.reloj+=dt;if(!c.ocup)c.vel=0;if(dist(c.x,c.z,cx,cz)<LE)dibujaCaballo(c,dt);}
  if(noche>.4&&!J.enCarrera)for(const b of BARRIOS)if(dist(b.x,b.z,J.x,J.z)<60)fuego(b.ax+Math.sin(b.r)*1.7,H(b.ax,b.az)+1.1,b.az+Math.cos(b.r)*1.7,.8);
  Grupo.borde.value=mez(.3,.1,noche);Grupo.bcol.value.copy(sol.color).lerp(hemi.color,.35);pasoSonido(dt);if(act||modo==='dialogo'){pasoAmbiente(dt);pasoClima(dt);pasoSol(dt);if(modo==='juego')pasoCorros(dt);}
  linterna.intensity=noche*11;linterna.position.set(J.x+Math.sin(J.yaw)*.6,J.y+2.3,J.z+Math.cos(J.yaw)*.6);
  pasoCamara(dt);cielo.position.copy(camara.position);luces(J.x,J.z,tiempo);pintaParticulas(dt);finPiezas();if(act||modo==='dialogo')marcador(dt);
}
const finPiezas=()=>{for(const k in PZ)PZ[k].fin();finCuerpos();};
function ambPortada(dt){if(GENTE.length<26)for(let i=0;i<26;i++){let n;do{n=NOD[Math.random()*NOD.length|0];}while(dist(n.x,n.z,0,0)>50);persona(el(['mujer','civ','senador','ciudadano']),n.x,n.z,{ia:'pasea',nodo:NOD.indexOf(n),ant:-1});}for(const h of GENTE){pasoPersona(h,dt);dibujaHumano(h,dt);}}
let ant=0,pausaB=false;
function bucle(t){requestAnimationFrame(bucle);if(pausaB)return;const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;if(modo==='menu'||modo==='portada'){return;}paso(dt);rend.render(escena,camara);
  relFps+=dt;cuadros++;if(relFps>3&&modo==='juego'){const f=cuadros/relFps;relFps=0;cuadros=0;if(f<23&&++malos>=2&&ajustes.cal>0){malos=0;ajustes.cal--;calidad();aviso('Se ha bajado la calidad gráfica para ir más fluido');}}else if(relFps>3){relFps=0;cuadros=0;}}
let linterna;const LUCES=[];
// ---------- Ambiente: antorchas, humo y palomas ----------
const NIDOS=[[-6,6],[30,6],[-160,130],[100,-96],[-112,48],[-92,328],[-182,-215],[150,222],[215,-104],[-186,-66]],PALO=[];let relAnt=0,ncA=[];
function pasoAmbiente(dt){
  relAnt-=dt;if(relAnt<=0){relAnt=.4;ncA=ANTORCHAS.map(a=>[a,dist(a[0],a[2],camara.position.x,camara.position.z)]).filter(q=>q[1]<48).sort((a,b)=>a[1]-b[1]).slice(0,14);}
  if(noche>.25)for(const [a] of ncA)if(Math.random()<.6)fuego(a[0],a[1],a[2],.6);
  LUCES.forEach((l,i)=>{const q=ncA[i];if(q&&noche>.05){l.position.set(q[0][0],q[0][1]+.25,q[0][2]);l.intensity=noche*(15+2.5*Math.sin(tiempo*11+i*2)+1.5*Math.sin(tiempo*23+i))*suave(48,34,q[1]);}else l.intensity=0;});
  if(ajustes.cal>0&&Math.random()<dt*5){const h=HUMOS[Math.random()*HUMOS.length|0];if(dist(h[0],h[2],camara.position.x,camara.position.z)<130)for(let i=0;i<3;i++)chispa(h[0],h[1]+i*.8,h[2],.55+Math.random()*.2,1+Math.random()*.3,.15,5+Math.random()*2,.9,C('#8f8a84'),.17*(1-noche*.6),0,.32);}
  if(ajustes.cal===0)return;const nd=TACTIL?10:18;
  while(PALO.length<nd)PALO.push({st:'no',t:Math.random()*3,s:Math.random()*9});
  for(const p of PALO){p.t-=dt;
    if(p.st==='no'){if(p.t<=0&&noche<.5){p.t=3;let m=null;for(const n of NIDOS)if(dist(n[0],n[1],J.x,J.z)<62&&dist(n[0],n[1],J.x,J.z)>9)m=n;if(m){const x=m[0]+rnd(-6,6),z=m[1]+rnd(-6,6);if(!solido(x,H(x,z)+.4,z)){Object.assign(p,{st:'suelo',x,z,y:H(x,z),yaw:rnd(0,6),t:rnd(1,4)});}}}continue;}
    const d=dist(p.x,p.z,J.x,J.z);if(d>85){p.st='no';continue;}
    if(p.st==='suelo'){if(d<5.5||GENTE.some(h=>h.vel>2.5&&dist(h.x,h.z,p.x,p.z)<3)){p.st='vuela';p.t=rnd(9,14);p.yaw=Math.atan2(p.x-J.x,p.z-J.z)+rnd(-.7,.7);p.vy=3.4;if(d<8)sonido('aire');}else if(p.t<=0){p.yaw+=rnd(-1.2,1.2);p.t=rnd(.6,2.4);p.a=Math.random()<.5?.8:0;}if(p.a>0){p.a-=dt;const v=.6*dt,x=p.x+Math.sin(p.yaw)*v,z=p.z+Math.cos(p.yaw)*v;if(!solido(x,p.y+.3,z)){p.x=x;p.z=z;p.y=suelo(x,z,p.y+.3);}}
      const pi=Math.max(0,Math.sin(tiempo*7+p.s*3))*(p.a>0?.15:.55);hijo(MA,IDN,p.x,p.y,p.z,pi,p.yaw);PZ.paloma.pon(MA,BL);for(const q of [1,-1]){hijo(MB,MA,q*.03,.11,-.01,0,q>0?0:Math.PI,q>0?-1.35:-1.35,.8);PZ.ala.pon(MB,BL);}}
    else{p.vy=mez(p.vy,p.y>H(p.x,p.z)+15?.0:2.2,dt);p.yaw+=Math.sin(tiempo*.7+p.s)*dt*.7;p.x+=Math.sin(p.yaw)*8*dt;p.z+=Math.cos(p.yaw)*8*dt;p.y+=p.vy*dt;const al=Math.sin(tiempo*26+p.s)*.95;hijo(MA,IDN,p.x,p.y,p.z,-.25,p.yaw);PZ.paloma.pon(MA,BL);for(const q of [1,-1]){hijo(MB,MA,q*.03,.11,-.01,0,q>0?0:Math.PI,al);PZ.ala.pon(MB,BL);}if(p.t<=0)p.st='no',p.t=rnd(2,9);}}
}
async function arranca(){
  // carga las láminas antes de pintar la ciudad
  const L={};await Promise.all(Object.keys(IMG).filter(k=>!/^(m\d|l_|r_|o_|corvo|nevia|portada)/.test(k)).map(async k=>{try{const i=new Image();i.src=IMG[k];await i.decode();L[k]=i;}catch(e){}}));if(L.yeso&&L.baseb)window.LAM=L;try{await document.fonts.load('20px Forum');}catch(e){}
  $('bolsaI').src=IMG.o_bolsa;$('piedraI').src=IMG.o_piedras;
  creaEscena(TACTIL);creaPiezas(TACTIL);creaModelos(TACTIL);creaParticulas();creaHaces();creaLluvia(TACTIL);linterna=new T.PointLight('#ffb060',0,16,1.6);escena.add(linterna);for(let i=0;i<(TACTIL?2:5);i++){const l=new T.PointLight('#ff9a48',0,17,1.5);escena.add(l);LUCES.push(l);}creaJugador();
  const al=CAJAS.filter(b=>b.casa&&b.y1-H(b.x,b.z)>9);for(let i=0;i<24;i++){const b=al[Math.floor((i+.5)*al.length/24)];DEN.push({x:b.x,z:b.z,y:suelo(b.x,b.z,99)});}
  puntosFijos();volumen=ajustes.vol;musica=ajustes.mus;calidad();
  const s=lee();$('carga').hidden=true;$('inicio').hidden=false;if(s){$('bCon').hidden=false;$('bCon').querySelector('small').textContent=s.mis>=MISIONES.length?'Historia terminada · ciudad libre':'Misión '+(s.mis+1)+': '+MISIONES[s.mis].t;$('bNue').classList.add('sec');}
  $('bCon').onclick=()=>{G=s;entra();};$('bNue').onclick=()=>{if(s&&!$('bNue').dataset.ok){$('bNue').dataset.ok=1;$('bNue').textContent='¿Borrar la partida y empezar?';return;}G=nuevoG();G.dif=+$('sDif').value;entra(true);};requestAnimationFrame(bucle);
}
function entra(nueva){
  abreSonido();$('portada').hidden=true;$('hud').hidden=false;document.body.classList.add('jugando');if(TACTIL)document.body.classList.add('tactil');GENTE.length=0;modo='juego';ponArma();andamio.visible=G.mis<7;curiaRota();colocaFijos();J.hp=vidaMax();J.ag=agMax();hora=G.hora;
  if(nueva||G.mis===0){pon(222,316,Math.PI+.75);J.yaw=camYaw;empiezaMision(0);}else{pon(...(G.pos||[108,-91,0]));pideRaton();}
}
addEventListener('visibilitychange',()=>{if(document.hidden){guarda();if(modo==='juego'&&!J.enCarrera)abreMenu('mapa');}});setInterval(()=>{if(modo==='juego')guarda();},20000);
// Para pruebas automáticas
window.JUEGO={get G(){return G;},get J(){return J;},get MI(){return MI;},get ACTI(){return ACTI;},get EV(){return EV;},IN,K,GENTE,get META(){return META;},paso(dt,n=1){for(let i=0;i<n;i++)paso(dt);},pausa(v){pausaB=v;},foto(){rend.render(escena,camara);return lz.toDataURL('image/jpeg',.86);},entra,pon,get DIA(){return DIA;},sigueDialogo,eligeOp,get ELE(){return ELE;},empiezaMision,dialogo,arena,recado,conquista,eventoAzar,empiezaCarrera,set hora(v){hora=v;},get hora(){return hora;},get modo(){return modo;},set modo(v){modo=v;},set cam(v){[camYaw,camPit]=v;},info:()=>rend.info.render};
$('portada').style.setProperty('--foto','url('+IMG.portada+')');setTimeout(arranca,60);
