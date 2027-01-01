// ===== Gente: figuras, animación, combate e inteligencia =====
class Grupo{ // muchas copias de una pieza en una sola llamada de dibujo
  constructor(geo,max){this.m=new T.InstancedMesh(geo,Grupo.mat,max);this.m.frustumCulled=false;this.m.castShadow=true;this.m.receiveShadow=false;this.m.setColorAt(0,new T.Color());this.max=max;this.k=0;escena.add(this.m);}
  pon(e,c){if(this.k>=this.max)return;e.toArray(this.m.instanceMatrix.array,this.k*16);const a=this.m.instanceColor.array,q=this.k*3;a[q]=c[0];a[q+1]=c[1];a[q+2]=c[2];this.k++;}
  fin(){this.m.count=this.k;this.m.visible=this.k>0;if(this.k){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true;}this.k=0;}
}
const PZ={}; // piezas
const BL=[1,1,1],pz=f=>{const g=new GB();f(g);return g.malla3();};
function creaPiezas(movil){
  Grupo.mat=new T.MeshLambertMaterial({vertexColors:true});Grupo.borde={value:.2};Grupo.bcol={value:new T.Color('#ffe2b8')};Grupo.mat.onBeforeCompile=q=>{q.uniforms.borde=Grupo.borde;q.uniforms.bcol=Grupo.bcol;q.vertexShader='varying vec3 vO;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');q.fragmentShader='uniform float borde;uniform vec3 bcol;varying vec3 vO;float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float rn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat pn=rn(vO*vec3(22.,9.,22.))*.6+rn(vO*70.)*.4;diffuseColor.rgb*=.8+.36*pn;float gl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(gl),diffuseColor.rgb,.86);').replace('#include <opaque_fragment>','float rb=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=bcol*rb*borde*(.35+diffuseColor.rgb);\n#include <opaque_fragment>');};
  const M=movil?70:110,osc=C('#2a1c14'),cuero=C('#5a3a22'),pon=(n,f,m=M)=>PZ[n]=new Grupo(pz(f),m);
  pon('torso',geoTorso);
  pon('falda',g=>geoFalda(g,.47,.168,.255,13));
  pon('larga',g=>geoFalda(g,.85,.168,.3,12));
  pon('cabeza',g=>{g.cil(0,-.1,0,.06,.055,.14,7,16,BL);g.bola(0,.12,.005,.1,.135,.115,BL,16,9,8);g.bola(0,.045,.035,.068,.06,.075,BL,16,7,5);g.cil(0,.075,.128,.02,.012,.06,5,16,BL);for(const q of [-1,1]){g.caja(q*.038,.125,.104,.026,.014,.012,16,osc);g.caja(q*.038,.147,.103,.036,.009,.014,16,C('#4a3020'));g.bola(q*.1,.11,-.005,.016,.032,.022,BL,16,5,4);}g.caja(0,.035,.104,.04,.009,.012,16,C('#9a5a48'));});
  pon('pelo',g=>{g.bola(0,.165,-.018,.112,.108,.12,BL,16,9,6);g.bola(0,.1,-.06,.1,.1,.075,BL,16,7,5);});
  pon('mono',g=>{g.bola(0,.16,-.015,.114,.112,.12,BL,16,9,6);g.bola(0,.13,-.14,.06,.06,.055,BL,16,7,5);g.bola(0,.08,-.05,.108,.12,.085,BL,16,7,5);});
  pon('brazo',g=>{g.bola(0,-.02,0,.062,.065,.062,BL,16,6,4);g.cil(0,-.29,0,.042,.056,.28,7,16,BL);},M*2);
  pon('manga',geoManga,M*2);
  pon('ante',g=>{g.bola(0,0,0,.044,.045,.044,BL,16,6,4);g.cil(0,-.24,0,.03,.045,.24,7,16,BL);g.bola(0,-.29,.01,.036,.058,.042,BL,16,6,4);},M*2);pon('mano',geoMano,60);
  if(!MOD_OK)for(const k in RASGOS)pon('c_'+k,g=>geoCabeza(g,RASGOS[k]),RASGOS[k]===RASGOS.h0||/^[hm]\d$/.test(k)?14:2);if(!MOD_OK)for(const k in PEINADOS)pon('p_'+k,g=>geoPelo(g,PEINADOS[k]),24);
  pon('parpado',g=>g.sup(10,5,(u,v)=>{const a=(u-.5)*2.9,b=(v-.5)*2.6;return [Math.sin(a)*Math.cos(b)*.0155,Math.sin(b)*.0115,Math.cos(a)*Math.cos(b)*.0148];},(u,v)=>v<.25?[.4,.3,.27]:[.9,.8,.78]),40);pon('boca',g=>g.sup(10,5,(u,v)=>{const a=(u-.5)*3,b=(v-.5)*3;return [Math.sin(a)*Math.cos(b)*.017,Math.sin(b)*.008,Math.cos(a)*Math.cos(b)*.007];},()=>[.28,.12,.11]),12);
  pon('paloma',geoPaloma,40);pon('ala',geoAla,80);
  pon('muslo',g=>{g.cil(0,-.43,0,.055,.085,.44,8,16,BL);},M*2);
  pon('pierna',geoPierna,M*2);
  pon('cinto',geoCinto);
  pon('toga',geoToga,40);
  pon('franja',g=>{g.sup(44,1,(u,v)=>{const a=u*TAU,h=1-v*.05,d=pli(a+h*1.1,9,.4)*.022*(.35+h)+.004,R=.315;return [Math.sin(a)*(R+d)*1.06,-1.275+v*.075,Math.cos(a)*(R*.84+d)+.004];});g.sup(26,2,(u,v)=>[mez(.215,-.215,u),mez(.1,-.3,u)-Math.sin(u*Math.PI)*.05+(v-.5)*.05+.03,.122+Math.sin(u*Math.PI)*.118]);},40);
  pon('manto',geoManto);
  pon('casco',g=>{g.bola(0,.17,-.005,.122,.125,.132,BL,16,10,7);g.cil(0,.1,0,.135,.125,.025,10,16,BL);g.cil(0,.28,0,.025,.012,.06,6,16,BL,true);g.bola(0,.37,-.03,.025,.07,.05,C('#8a2a1c'),16,5,4);for(const q of [-1,1])g.caja(q*.1,.0,.04,.02,.12,.08,16,BL);},50);
  pon('malla',g=>{g.cil(0,-.14,0,.225,.175,.18,10,16,[.75,.75,.75]);g.cil(0,.02,0,.175,.217,.36,10,16,BL);g.cil(0,.38,0,.217,.12,.12,10,16,BL,true);},50);
  pon('porra',g=>{g.en(0,0,0,0);const n=6;for(let i=0;i<n;i++){const a=mez(-.08,.5,i/n);g.bola(0,0,a+.07,.022+i*.004,.022+i*.004,.08,C('#7a5230'),16,5,3);}});
  pon('punal',g=>{g.caja(0,-.018,-.05,.034,.036,.11,16,C('#3a2416'));g.caja(0,-.02,.06,.09,.04,.018,16,C('#c9a24a'));g.caja(0,-.02,.07,.012,.045,.17,16,C('#d4dae0'));g.caja(0,-.012,.24,.01,.026,.05,16,C('#d4dae0'));},50);
  pon('espada',g=>{g.bola(0,0,-.09,.032,.032,.032,C('#e8dcc0'),16,6,4);g.caja(0,-.018,-.06,.034,.036,.12,16,C('#6a4428'));g.caja(0,-.03,.06,.1,.06,.025,16,C('#8a5a30'));g.caja(0,-.03,.08,.014,.06,.48,16,C('#dfe5ea'));g.caja(0,-.018,.56,.012,.036,.06,16,C('#dfe5ea'));},50);
  pon('antorcha',g=>{g.cil(0,0,0,.02,.02,.01,5,16,BL);g.caja(0,-.02,-.05,.04,.04,.55,16,C('#6a4428'));g.bola(0,0,.52,.05,.05,.06,C('#2a1c14'),16,5,4);},30);
  pon('escudo',geoEscudo,50);
  pon('anfora',g=>{anfora(g,0,-.3,0);},20);pon('cesta',g=>{g.cil(0,-.05,0,.17,.24,.2,9,16,C('#b8894a'));for(let i=0;i<7;i++)g.bola(Math.sin(i)*.12,.17,Math.cos(i)*.12,.07,.07,.07,C(['#c8432b','#d99a2b','#7a9a3a'][i%3]),16,5,4);},20);
  pon('rollo',g=>{g.cil(0,-.12,0,.035,.035,.24,7,16,C('#efe2c0'),true);},20);
  // caballo
  pon('caballo',geoCaballo,26);
  pon('montura',geoMontura,12);
  pon('pataA',geoPataA,100);pon('pataB',geoPataB,100);
  pon('cuadriga',g=>{for(let i=0;i<8;i++){const a=-1.75+i*.5,b=a+.5;const P=(t,y,r)=>[Math.sin(t)*r,y,Math.cos(t)*r];g.quad(P(a,.55,.5),P(b,.55,.5),P(b,1.3-Math.abs(b)*.13,.52),P(a,1.3-Math.abs(a)*.13,.52),16,BL);g.quad(P(b,.55,.48),P(a,.55,.48),P(a,1.28-Math.abs(a)*.13,.5),P(b,1.28-Math.abs(b)*.13,.5),16,C('#7a5230'));}g.caja(0,.5,-.1,.95,.08,.9,16,C('#7a5230'));g.caja(0,.52,1.4,.08,.08,2,16,C('#7a5230'));g.caja(0,1.0,2.6,2.6,.07,.08,16,C('#7a5230'));for(const q of [-.62,.62])ruedaG(g,q,.38,-.1,.38);},6);
  pon('carreta',g=>{const m=C('#9a6a3c');g.caja(0,.72,0,1.5,.12,2.6,16,m);for(const q of [-.75,.75])g.caja(q,.8,0,.08,.5,2.6,16,C('#7a5230'));for(const q of [-.9,.9])ruedaG(g,q,.55,0,.55);g.caja(0,.75,2.1,.1,.1,1.9,16,m);for(let i=0;i<8;i++)g.bola(-.35+(i%2)*.7,1.05+(i>5?.3:0),-.9+((i>>1)%3)*.85,.36,.28,.42,C(i%3?'#d8c49a':'#cbb488'),16,7,5);},2);
  pon('publico',geoPublico,430);
  pon('pergamino',g=>{g.caja(-.24,0,-.16,.48,.34,.32,16,C('#7a5230'));for(let i=0;i<5;i++)g.cil(-.4+i*.09,.1,0,.04,.04,.45,6,16,C('#efe2c0'),true);},12);
  pon('piedra',g=>{g.bola(0,0,0,.07,.06,.07,C('#8f8a80'),16,6,4);},20);
  pon('moneda',g=>{for(const a of [0,Math.PI]){g.en(0,0,0,a);g.quad([-.16,-.16,.02],[.16,-.16,.02],[.16,.16,.02],[-.16,.16,.02],16,C('#d9dde0'),C('#ffffff'));}},24);
}

// ---------- Animación ----------
// pose: y,cabeceo,balanceo, torsoX,torsoY, bIzqX,bIzqZ,codoI, bDerX,bDerZ,codoD, pI,rodI,pD,rodD, cabX, abre, muñeca
const NP=18,pose0=()=>[0,0,0,0,0,.05,.12,-.2,.05,-.12,-.2,0,0,0,0,0,0,0];
function poseDe(h){
  const p=pose0(),t=h.fase,v=h.vel||0,s=Math.sin,k=h.st;
  if(v>.3&&!h.monta){const c=lim(v/6,0,1),am=.45+c*.55;p[11]=s(t)*am;p[13]=-s(t)*am;p[12]=Math.max(0,-Math.cos(t))*(.5+c*1.0)+.08;p[14]=Math.max(0,Math.cos(t))*(.5+c*1.0)+.08;p[5]=-s(t)*(.4+c*.5)+.0;p[8]=s(t)*(.4+c*.5);p[7]=-.25-c*1.1;p[10]=-.25-c*1.1;p[3]=c*.2;p[4]=s(t)*.12;p[0]=Math.abs(Math.cos(t))*.045*(1+c*.8)-.035-.03*c;p[2]=s(t)*.028*(1-c*.4);p[4]=s(t)*mez(.13,.26,c);p[15]=-c*.13;p[6]+=.04*c;p[9]-=.04*c;}
  else{const r=s(h.reloj*1.7+h.sem)*.02;p[3]=r;p[5]+=r;p[8]-=r;p[16]=.06;}
  if(h.armado&&k!=='atk'&&!h.monta){const c=h.combate>0?1:0;if(c){p[8]=-.75;p[10]=-1.0;p[5]=-.7;p[7]=-1.2;p[4]+=.25;if(v<.3){p[16]=.16;p[12]=.25;p[14]=.25;p[0]-=.03;}}}
  if(h.pose==='sermon'){p[8]=-1.9+s(h.reloj*2.1)*.5;p[9]=-.35;p[10]=-.5;p[5]=-.6;p[7]=-1.3;p[4]=s(h.reloj*.9)*.3;}
  if(h.pose==='aplaude'){p[5]=-2.5+s(h.reloj*9+h.sem)*.3;p[8]=-2.5-s(h.reloj*9+h.sem)*.3;p[7]=p[10]=-.5;p[0]=Math.abs(s(h.reloj*7+h.sem))*.09;}
  if(h.pose==='charla'){const g=Math.max(0,s(h.reloj*.5+h.sem*2));p[8]=-.25-g*.8+s(h.reloj*3+h.sem)*.15*g;p[10]=-.4-g*.7;p[9]-=.1*g;p[4]=s(h.reloj*.6+h.sem)*.08;p[15]=s(h.reloj*.9+h.sem)*.07;}
  if(h.pose==='hablar'){p[8]=-.7+s(h.reloj*3+h.sem)*.25;p[10]=-.9;}
  if(h.pose==='brazos'){p[5]=p[8]=-.55;p[6]=-.45;p[9]=.45;p[7]=p[10]=-1.7;}
  if(h.carga==='anfora'){p[5]=-2.9;p[6]=.2;p[7]=-.9;}else if(h.carga==='cesta'){p[5]=-.9;p[8]=-.9;p[7]=p[10]=-.9;p[6]=-.1;p[9]=.1;}
  const a=h.t;
  if(k==='atk'){const g=h.golpe,e=a<g.imp*.7?0:a<g.imp+.1?1:2;p[12]=p[14]=.25;
    p[0]=e===1?-.09:-.03;if(g.tipo==='fuerte'){if(e===0){p[0]=.03;p[8]=-2.9;p[5]=-2.4;p[7]=-1;p[10]=-1.3;p[3]=-.3;p[17]=-.4;}else if(e===1){p[8]=-.7;p[5]=-.6;p[7]=p[10]=-.15;p[3]=.6;p[17]=1.3;p[11]=-.7;p[13]=.5;}else{p[8]=-.5;p[3]=.3;p[17]=.8;}}
    else if(g.n===0){if(e===0){p[8]=-2.5;p[9]=-.6;p[10]=-1.3;p[4]=-.5;}else if(e===1){p[8]=-1.05;p[9]=.3;p[10]=-.1;p[4]=.6;p[3]=.25;p[17]=1.2;p[11]=-.55;p[13]=.45;}else{p[8]=-.6;p[4]=.3;}p[5]=-.6;p[7]=-1.3;}
    else if(g.n===1){if(h.puno){if(e===0){p[5]=-.8;p[7]=-2;p[4]=.6;}else if(e===1){p[5]=-1.55;p[7]=-.05;p[4]=-.6;p[13]=-.5;p[11]=.4;}p[8]=-.8;p[10]=-1.8;}else{if(e===0){p[8]=-1.3;p[9]=.9;p[10]=-1.1;p[4]=.9;}else if(e===1){p[8]=-1.45;p[9]=-.8;p[10]=-.1;p[4]=-.7;p[17]=1.2;p[13]=-.5;p[11]=.4;}p[5]=-.5;p[7]=-1.2;}}
    else{if(e===0){p[8]=.6;p[10]=-1.9;p[4]=-.7;p[17]=1;}else if(e===1){p[8]=-1.55;p[10]=0;p[4]=.7;p[3]=.35;p[17]=1.5;p[11]=-.8;p[13]=.6;}p[5]=-.4;p[7]=-1.2;}}
  else if(k==='bloq'){p[5]=-1.35;p[6]=-.35;p[7]=-1.0;p[8]=-1.4;p[9]=.3;p[10]=-1.3;p[3]=.1;p[12]=p[14]=.35;p[16]=.18;p[0]-=.05;}
  else if(k==='dolor'){p[3]=-.45;p[15]=-.4;p[5]=-.5;p[8]=-.4;p[6]=.7;p[9]=-.7;p[13]=.4;}
  else if(k==='rueda'){p[1]=a/.5*6.28;p[0]=-.45;p[3]=.9;p[11]=p[13]=-1.9;p[12]=p[14]=2.2;p[5]=p[8]=-1.2;p[7]=p[10]=-1.6;p[15]=.6;}
  else if(k==='ko'){const bo=h.id%2;if(a<.28){p[0]=-.36;p[3]=bo?.5:-.35;p[12]=p[14]=1.7;p[11]=p[13]=-.55;p[5]=p[8]=-.5;p[15]=bo?.5:-.5;p[1]=bo?.25:-.35;}
    else if(bo){p[1]=1.5;p[0]=-.8+.05*gau(a,.62,.06);p[5]=-2.7;p[6]=.5;p[7]=-.7;p[8]=.25;p[9]=-.5;p[10]=-.4;p[11]=.12;p[13]=-.5;p[14]=.9;p[16]=.12;p[15]=-.35;p[4]=.2;}else{p[1]=-1.5;p[0]=-.78+.06*gau(a,.62,.06);p[5]=-2.4;p[6]=.7;p[7]=-.5;p[8]=-.3;p[9]=-.9;p[11]=-.25;p[12]=.5;p[13]=-.75;p[14]=1.1;p[16]=.14;p[4]=-.15;}}
  else if(k==='trepa'){const f=h.reloj*6;p[5]=-2.6+s(f)*.45;p[8]=-2.6-s(f)*.45;p[7]=p[10]=-.5;p[11]=-.8-s(f)*.5;p[13]=-.8+s(f)*.5;p[12]=p[14]=1.3;p[15]=-.3;}
  else if(k==='salto'){p[11]=-.7;p[12]=1;p[13]=.3;p[14]=.6;p[5]=-.8;p[8]=-.8;p[6]=.6;p[9]=-.6;}
  else if(k==='lanza'){if(a<.25){p[8]=-2.8;p[10]=-1.5;p[4]=-.6;}else{p[8]=-1.1;p[10]=0;p[4]=.6;p[3]=.3;}}
  else if(k==='usa'){p[5]=-1.2+s(h.reloj*8)*.2;p[8]=-1.2-s(h.reloj*8)*.2;p[3]=.35;}
  if(h.monta){p[11]=p[13]=-1.25;p[12]=p[14]=1.15;p[16]=.55;p[0]=.62;if(k!=='atk'){p[5]=p[8]=-.75;p[7]=p[10]=-.6;p[3]=lim(v/14,0,.35);}}
  if(h.nada){p[0]=-.5;p[1]=.5;p[5]=-2+s(h.reloj*4);p[8]=-2-s(h.reloj*4);}
  return p;
}
const _e=new T.Euler(),MR=new T.Matrix4(),MP=new T.Matrix4(),MT=new T.Matrix4(),MA=new T.Matrix4(),MB=new T.Matrix4(),MC=new T.Matrix4(),MX=new T.Matrix4();
function hijo(out,pad,x,y,z,rx=0,ry=0,rz=0,s=1){MX.makeRotationFromEuler(_e.set(rx,ry,rz,'YXZ'));if(s!==1)MX.scale(_v3.set(s,s,s));MX.setPosition(x,y,z);out.multiplyMatrices(pad,MX);return out;}
const _v3=new T.Vector3(),IDN=new T.Matrix4();
const PIEL=['#d9a47c','#c98d68','#b87a55','#e0b08a','#9a6242','#a87048'],PELO=['#2a1c14','#3a2618','#4a3020','#1c1410','#6a4a2c','#8a8078'];
let ojoX=0,ojoZ=0;
function dibujaHumanoV(h,dt){
  const dc=Math.hypot(h.x-camara.position.x,h.z-camara.position.z,h.y-camara.position.y+1.5),cer=dc<(TACTIL?8:15)&&ajustes.cal>0||dc<4;
  const o=poseDe(h),p=h.p,r=1-Math.exp(-dt*(h.st==='atk'||h.st==='rueda'?26:h.st==='ko'?11:13));for(let i=0;i<NP;i++)p[i]+=(o[i]-p[i])*r;if(h.st==='rueda')p[1]=o[1];
  const L=h.look,s=L.esc||1;
  hijo(MR,IDN,h.x,h.y+(p[0]+.93)*s,h.z,p[1],h.yaw,p[2],s);
  // piernas
  for(const q of [1,-1]){const a=q>0?11:13;hijo(MA,MR,q*.09,0,0,p[a],0,q*p[16]);if(!L.larga&&!L.toga)PZ.muslo.pon(MA,L.piel);hijo(MB,MA,0,-.44,0,p[a+1]);PZ.pierna.pon(MB,L.piel);}
  if(L.larga){hijo(MA,MR,0,.05,0,(p[11]+p[13])*.2);PZ.larga.pon(MA,L.tela);}else{hijo(MA,MR,0,.05,0,h.monta?-.6:(p[11]+p[13])*.4);PZ.falda.pon(MA,L.tela);}
  hijo(MT,MR,0,.03,0,p[3],p[4],0);PZ.torso.pon(MT,L.tela);
  if(L.cinto)PZ.cinto.pon(MT,L.cinto);if(L.malla)PZ.malla.pon(MT,L.malla);
  if(L.manto){const vm=h.vel||0,ob=lim(vm*.075,0,.62)+(h.vy?lim(-h.vy*.09,-.2,.9):0)+Math.sin(h.reloj*(3+vm*1.3)+1)*(.018+lim(vm*.012,0,.075));h.mo=mez(h.mo||0,ob,1-Math.exp(-6*dt));hijo(MA,MT,0,.4,0,h.st==='ko'?.05:-p[3]*.75+h.mo,0,Math.sin(h.fase)*.035*Math.min(1,vm/3));PZ.manto.pon(MA,L.manto);}
  if(L.toga){hijo(MA,MT,0,.42,0);PZ.toga.pon(MA,L.toga);if(L.franja)PZ.franja.pon(MA,L.franja);}
  hijo(MC,MT,0,.492,0,p[15],h.cabY||0);if(cer){if(!L.cara)L.cara=L.mono?['m0','m1'][h.id%2]:['h0','h1','h2'][h.id%3];if(!L.pei)L.pei=L.mono?['mono','trenzas'][h.id%2]:['corto','flequillo','rizado','entradas','calvo','corto','flequillo'][h.id%7];PZ['c_'+L.cara].pon(MC,L.piel);if(!L.casco)PZ['p_'+L.pei].pon(MC,L.pelo);
    if(h.st==='ko'||(h.reloj*1+h.sem*3)%3.4<.13){const z=puntoCabeza(.329,1.48,RASGOS[L.cara])[2]-.0065;for(const s of [-1,1]){hijo(MA,MC,s*.034,.147,z);PZ.parpado.pon(MA,L.piel);}}
    if(h.pose==='hablar'||h.pose==='sermon'){const k=Math.abs(Math.sin(h.reloj*11)*Math.sin(h.reloj*4.3+1));if(k>.12){const z=puntoCabeza(0,THE(.24),RASGOS[L.cara])[2];MA.copy(MC);MA.multiply(MX.makeScale(1,k*1.15,1).setPosition(0,.0675,.1035+(RASGOS[L.cara].lab||1)*.0035));PZ.boca.pon(MA,L.piel);}}}
  else{PZ.cabeza.pon(MC,L.piel);if(!L.casco)(L.mono?PZ.mono:PZ.pelo).pon(MC,L.pelo);}
  if(L.casco)PZ.casco.pon(MC,L.casco);
  // brazos
  for(const q of [1,-1]){const a=q>0?5:8;hijo(MA,MT,q*.208,.375,0,p[a],0,p[a+1]);PZ.brazo.pon(MA,L.piel);PZ.manga.pon(MA,L.tela);hijo(MB,MA,0,-.28,0,p[a+2],0,0);if(cer&&q>0){}(cer?PZ.mano:PZ.ante).pon(MB,L.piel);
    if(q<0&&h.arma&&PZ[h.arma]&&!(modo==='dialogo'&&h===J)){hijo(MP,MB,0,-.29,.02,p[17]);PZ[h.arma].pon(MP,BL);if(h.arma==='antorcha'&&h.st!=='ko'){MP.multiply(MX.makeTranslation(0,0,.55));fuego(MP.elements[12],MP.elements[13],MP.elements[14],.55);}}
    if(q>0){if(h.escudo){hijo(MP,MB,.03,-.2,.05,0,.9);PZ.escudo.pon(MP,L.esc_col||BL);}else if(h.carga==='rollo'){hijo(MP,MB,0,-.3,.05);PZ.rollo.pon(MP,BL);}}}
  if(h.carga==='anfora'){hijo(MA,MT,.22,.72,-.02,0,0,-.5);PZ.anfora.pon(MA,BL);}else if(h.carga==='cesta'){hijo(MA,MT,0,.12,.36);PZ.cesta.pon(MA,BL);}
}
function dibujaCaballo(c,dt){
  const v=c.vel,t=c.fase,gal=v>7,A=v>.2?lim(.25+v*.05,0,.75):0,b=v>.2?Math.abs(Math.sin(t))*(gal?.12:.04):Math.sin(c.reloj*1.3)*.008;
  hijo(MR,IDN,c.x,c.y+b,c.z,gal?Math.sin(t)*.06:0,c.yaw,0);PZ.caballo.pon(MR,c.col);if(c.silla)PZ.montura.pon(MR,c.silla);
  const f=gal?[0,.5,2.7,3.2]:[0,Math.PI,Math.PI,0];[[.14,.52],[-.14,.52],[.14,-.5],[-.14,-.5]].forEach(([x,z],i)=>{const s=Math.sin(t+f[i]),k=Math.max(0,Math.cos(t+f[i]));hijo(MA,MR,x,1.02,z,s*A);PZ.pataA.pon(MA,c.col);hijo(MB,MA,0,-.46,0,(i<2?-1:1)*0+k*A*1.6);PZ.pataB.pon(MB,c.col);});
}

// ---------- Partículas ----------
const PMAX=900,PART=[];let pGeo,pPts;
function creaParticulas(){
  const c=lienzo(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  pGeo=new T.BufferGeometry();pGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(PMAX*3),3));pGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(PMAX*4),4));pGeo.setAttribute('tam',new T.BufferAttribute(new Float32Array(PMAX),1));
  pPts=new T.Points(pGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:new T.CanvasTexture(c)},e:{value:600}},vertexShader:'attribute float tam;attribute vec4 color;varying vec4 c;uniform float e;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=tam*e/-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 c;uniform sampler2D m;void main(){gl_FragColor=c*vec4(1.,1.,1.,texture2D(m,gl_PointCoord).a);\n#include <colorspace_fragment>\n}'}));pPts.frustumCulled=false;escena.add(pPts);
}
function chispa(x,y,z,vx,vy,vz,vida,tam,col,al=.8,g=0,cr=0){if(PART.length<PMAX)PART.push({x,y,z,vx,vy,vz,vida,v0:vida,tam,col,al,g,cr});}
function polvo(x,y,z,n,col=C('#d8c49a'),f=1){for(let i=0;i<n;i++)chispa(x,y,z,(Math.random()-.5)*3*f,Math.random()*1.6*f,(Math.random()-.5)*3*f,.4+Math.random()*.4,.25*f,col,.55,0,.8);}
function impacto(x,y,z,met){for(let i=0;i<7;i++)chispa(x,y,z,(Math.random()-.5)*5,Math.random()*3.5,(Math.random()-.5)*5,.25+Math.random()*.2,met?.07:.12,met?C('#ffe9a0'):C('#fff4e0'),1,9);polvo(x,y,z,4);}
const FUE=C('#ff8a2a'),FU2=C('#ffc850'),HUM=C('#3a3530');
function fuego(x,y,z,s){if(Math.random()<.55)chispa(x+(Math.random()-.5)*.12*s,y,z+(Math.random()-.5)*.12*s,0,1.1*s+.3,0,.35+Math.random()*.25,.32*s,Math.random()<.5?FUE:FU2,.85,0,-.4);}
function hoguera(x,y,z,s,dt){const n=dt*26;for(let i=0;i<n||Math.random()<n-i;i++){if(i>6)break;chispa(x+(Math.random()-.5)*s,y,z+(Math.random()-.5)*s,0,1.5+Math.random()*1.8,0,.5+Math.random()*.5,.8*s*.7,Math.random()<.5?FUE:FU2,.8,0,-.5);}if(Math.random()<dt*7)chispa(x,y+1.5,z,.4,2,.2,2.6,1.4,HUM,.4,0,1);}
function pintaParticulas(dt){
  const P=pGeo.attributes.position.array,K=pGeo.attributes.color.array,S=pGeo.attributes.tam.array;let k=0;
  for(let i=PART.length-1;i>=0;i--){const q=PART[i];q.vida-=dt;if(q.vida<=0){PART[i]=PART[PART.length-1];PART.pop();continue;}q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.tam+=q.cr*dt*q.tam;}
  for(const q of PART){P[k*3]=q.x;P[k*3+1]=q.y;P[k*3+2]=q.z;K[k*4]=q.col[0];K[k*4+1]=q.col[1];K[k*4+2]=q.col[2];K[k*4+3]=q.al*Math.min(1,q.vida/q.v0*1.6);S[k]=Math.max(.02,q.tam);k++;}
  pGeo.setDrawRange(0,k);for(const a of ['position','color','tam'])pGeo.attributes[a].needsUpdate=true;
}

// ---------- Aspectos ----------
const el=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a);
function aspecto(tipo){
  const L={piel:C(el(PIEL)),pelo:C(el(PELO)),tela:C(el(['#cdbb98','#b89a70','#d8ccb4','#a88a64','#8f7a5e','#c9a884'])),cinto:C('#5a3a22'),esc:rnd(.95,1.04)};
  if(tipo==='mujer'){L.mono=1;L.larga=1;L.pei=el(['mono','trenzas']);L.esc=rnd(.9,.96);L.tela=C(el(['#b85a48','#6a8a86','#d8a45a','#8a6a8a','#c9b48a','#5a7a9a','#e0cfae']));if(Math.random()<.5)L.manto=C(el(['#e8dcc4','#8a3a2c','#4a6a5a','#d0a860']));}
  else if(tipo==='senador'){L.tela=C('#f2ece0');L.toga=C('#e8dfcb');L.franja=C('#6e1f4a');L.pelo=C(el(['#8a8078','#5a4a3a','#b0a89c']));}
  else if(tipo==='ciudadano'){L.tela=C('#e8dfcc');L.toga=C(el(['#e0d5bf','#d2c4a6','#e6dcc8']));}
  else if(tipo==='clo'){L.tela=C(el(['#b5382a','#a02e22','#c24a36']));L.cinto=C('#2e1e14');}
  else if(tipo==='mil'){L.tela=C(el(['#3f6ca8','#345a90','#4f7cb8']));L.cinto=C('#2e1e14');}
  else if(tipo==='tri'){L.tela=C('#8d8f92');L.cinto=C('#3a2a1c');}
  else if(tipo==='lad'){L.tela=C(el(['#5e5040','#6d5a42','#4d4438']));}
  else if(tipo==='ric'){L.tela=C(el(['#7a4a86','#6a3f74']));}
  else if(tipo==='caz'){L.tela=C(el(['#3a3436','#4a4042']));L.manto=C('#2a2426');}
  else if(tipo==='lic'){L.tela=C('#e2d8c2');L.manto=C('#a8443a');}
  else if(tipo==='agu'){L.tela=C(el(['#4a7a86','#5a8690']));}
  else if(tipo==='tur'){L.tela=C(el(['#8a6a4a','#a08458','#6e5a44','#9a7a60']));}
  else if(tipo==='mio'){L.tela=C(el(['#d9a02b','#c98f22','#e0b04a']));}
  else if(tipo==='gla'){L.tela=C(el(['#c9b48a','#8a3a2c','#5a6a5a']));L.cinto=C('#c9a24a');L.casco=C('#b8944a');L.esc=1.08;}
  else if(tipo==='sol'){L.tela=C('#a83226');L.malla=C('#9aa2aa');L.casco=C('#c09a50');L.esc=1.03;}
  return L;
}
const CLASES={
  maton:{hp:42,d:8,v:4.3,cad:1.5,arma:'porra'},navajero:{hp:36,d:10,v:5,cad:1.15,arma:'punal'},bruto:{hp:85,d:15,v:3.7,cad:2.1,arma:'porra',esc:1.13,fu:1},
  escudero:{hp:62,d:11,v:4,cad:1.6,arma:'espada',escudo:1},gladiador:{hp:120,d:16,v:4.6,cad:1.25,arma:'espada',escudo:1,fu:1},soldado:{hp:95,d:15,v:4.5,cad:1.3,arma:'espada',escudo:1},
  hondero:{hp:30,d:7,v:4.4,cad:2.6,arma:'punal',tira:1},punos:{hp:34,d:6,v:4.4,cad:1.3,arma:null},
  lancero:{hp:56,d:13,v:4.1,cad:1.9,arma:'lanza',lejos:2.35},tea:{hp:42,d:8,v:4.7,cad:1.5,arma:'antorcha',quema:1},capitan:{hp:125,d:15,v:4.5,cad:1.35,arma:'espada',escudo:1,fu:1,jefe:1}
};
const GENTE=[],CABALLOS=[],TIROS=[];let nid=1;
function persona(tipo,x,z,ex={}){
  const y=ex.y!=null?ex.y:H(x,z);const h={id:nid++,tipo,x,z,y,vy:0,yaw:rnd(0,6.28),vel:0,fase:rnd(0,6),reloj:0,sem:rnd(0,9),st:'quieto',t:0,p:pose0(),look:aspecto(ex.look||tipo),bando:ex.bando||'civ',hp:30,hpm:30,combate:0,cd:rnd(.4,1.4),...ex};
  h.y=suelo(x,z,y+1);h.look=typeof ex.look==='object'?ex.look:h.look;GENTE.push(h);return h;
}
function luchador(bando,clase,x,z,ex={}){
  const c=CLASES[clase],p=libre(x,z);const h=persona(bando,p.x,p.z,{bando,clase,arma:c.arma,escudo:c.escudo,armado:1,puno:!c.arma,ia:'lucha',casa:{x:p.x,z:p.z},...ex});
  const f=(1+(G.nivelEnemigo||0)*.07)*(bando==='mio'?1:1-.09*alivio());h.hp=h.hpm=Math.round(c.hp*f*(ex.vida||1)*(DIF[G.dif].hp));h.c=c;if(c.esc)h.look.esc*=c.esc;if(c.escudo)h.look.esc_col=C(BANDAS[bando]?.c||'#888');if(ex.casco||c.jefe)h.look.casco=C('#b8944a');if(c.jefe){h.look.manto=C(BANDAS[bando]?.c||'#6a2a20');h.look.esc*=1.06;h.nj=ex.nj||'El jefe de la banda';}return h;
}
const DIF=[{n:'Fácil',hp:.75,d:.55},{n:'Normal',hp:1,d:.85},{n:'Difícil',hp:1.25,d:1.2}];

// ---------- Relaciones ----------
// Ayuda tras caer: cada derrota en una misión la suaviza un poco (hasta 5 veces; en Difícil, la mitad)
const alivio=()=>MI&&ajustes.ayu&&G.cai&&G.cai.n===MI.n?Math.min(5,G.cai.v)*(G.dif===2?.5:1):0;
function anotaFallo(){if(!MI)return;G.cai=G.cai&&G.cai.n===MI.n?{n:MI.n,v:G.cai.v+1}:{n:MI.n,v:1};guarda();}
const GR={clo:['mil','mio'],mil:['clo','mio'],tri:[],ric:['mio'],lad:['mio'],gla:['mio'],sol:['mio'],mio:['clo','mil','lad','gla','tri','sol','ric']};
function hostil(a,b){ // ¿ataca a a b?
  if(a===b||a.bando===b.bando||b.st==='ko'||b.bando==='civ'||a.bando==='civ'||b.neutro||a.neutro)return false;
  if(a.amigo&&b.amigo)return false;
  const jA=a===J||a.bando==='mio'||a.amigo,jB=b===J||b.bando==='mio'||b.amigo;
  if(jA&&jB)return false;
  if(jB)return !!a.bronca;if(jA)return !!b.bronca;
  return (GR[a.bando]||[]).includes(b.bando);
}
function golpeable(a,b){if(a===b||b.st==='ko'||b.intocable)return false;if(a===J)return !(b.bando==='mio'||b.amigo||b.neutro);return hostil(a,b)||(b===J&&a.bronca);}

// ---------- Movimiento ----------
function mueve(h,vx,vz,dt,r=.36){
  h.x+=vx*dt;h.z+=vz*dt;h.x=lim(h.x,-LIM,LIM);h.z=lim(h.z,-LIM,LIM);empuja(h,r,h.y);h.choca=choque;
  const g=suelo(h.x,h.z,h.y+.05);
  if(h.y>g+.45||h.vy>0){h.vy-=17*dt;h.y+=h.vy*dt;if(h.y<=g&&h.vy<=0){const c=-h.vy;h.y=g;h.vy=0;h.aire=false;if(c>11&&h===J)caida(c);if(c>5)polvo(h.x,h.y,h.z,5);}else h.aire=true;}
  else{h.y=h.y<g?Math.min(g,h.y+Math.max(.03,(g-h.y)*14*dt)):g;h.vy=0;h.aire=false;}
  h.nada=false;if(g<AGUA-1.05&&h.y<AGUA-1.05){h.y=AGUA-1.05;h.nada=true;h.vy=0;h.aire=false;}
}
const gira=(a,b,k)=>{let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;return a+d*k;};
const angDif=(a,b)=>{let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;return d;};
function anda(h,x,z,v,dt){ // va a un punto; busca camino si hay obstáculos
  const d=dist(h.x,h.z,x,z);if(d<.25){h.vel=0;return d;}
  h.rt=(h.rt||0)-dt;let tx=x,tz=z;
  if(h.rt<=0){h.rt=rnd(.8,1.3);h.dir=d<34&&despejado(h.x,h.z,x,z);if(!h.dir){if(!h.cam||!h.cam.length||dist(h.cx,h.cz,x,z)>9){h.cam=ruta(h.x,h.z,x,z);h.cx=x;h.cz=z;}while(h.cam.length>1&&despejado(h.x,h.z,h.cam[1].x,h.cam[1].z)&&dist(h.x,h.z,h.cam[1].x,h.cam[1].z)<30)h.cam.shift();}}
  if(!h.dir&&h.cam&&h.cam.length){while(h.cam.length>1&&dist(h.x,h.z,h.cam[0].x,h.cam[0].z)<1.6)h.cam.shift();tx=h.cam[0].x;tz=h.cam[0].z;}
  const a=Math.atan2(tx-h.x,tz-h.z);h.yaw=gira(h.yaw,a,1-Math.exp(-9*dt));const x0=h.x,z0=h.z;mueve(h,Math.sin(a)*v,Math.cos(a)*v,dt);
  if(dist(x0,z0,h.x,h.z)<v*dt*.25){h.atasco=(h.atasco||0)+dt;if(h.atasco>.5){const q=(h.id%2?1:-1)*1.4;mueve(h,Math.sin(a+q)*v,Math.cos(a+q)*v,dt);if(h.atasco>1.4){h.atasco=0;h.rt=0;h.cam=null;}}}else h.atasco=0;
  h.vel=v;h.fase+=v*dt*(v>3.5?1.75:2.5);return d;
}

// ---------- Golpes ----------
const ARMAS={puno:{n:'Puños',d:9,al:1.35,v:1.12},porra:{n:'Garrote',d:15,al:1.75,v:1},punal:{n:'Puñal',d:14,al:1.5,v:1.3},espada:{n:'Gladio',d:23,al:1.95,v:.96},lanza:{n:'Lanza',d:14,al:2.9,v:.9},antorcha:{n:'Antorcha',d:10,al:1.7,v:1}};
function golpea(h,fuerte,n=0){
  const ar=ARMAS[h.arma]||ARMAS.puno,ve=(h===J?1:.72)*ar.v;
  h.st='atk';h.t=0;h.golpe=fuerte?{tipo:'fuerte',imp:.42/ve,dur:.78/ve,n:3}:{tipo:'leve',imp:(n===2?.24:.17)/ve,dur:(n===2?.55:.4)/ve,n};if(h!==J)h.golpe.imp+=.22,h.golpe.dur+=.3;h.dado=false;h.combate=5;
}
function resuelve(h){
  const ar=ARMAS[h.arma]||ARMAS.puno,f=h.golpe.tipo==='fuerte',al=ar.al+(f?.35:0)+(h.monta?.9:0);let dio=false;sonido('aire');
  const base=h===J?ar.d*(1+G.mej.fuerza*.18):h.c?.d||6,dm=base*(f?1.9:h.golpe.n===2?1.4:1);
  const objs=h===J?GENTE:[J,...GENTE];
  for(const o of objs){if(!golpeable(h,o)||Math.abs(o.y-h.y)>1.9)continue;const d=dist(h.x,h.z,o.x,o.z);if(d>al+.35)continue;const a=Math.atan2(o.x-h.x,o.z-h.z);if(d>.6&&Math.abs(angDif(h.yaw,a))>(f?1.25:1))continue;
    if(danar(o,dm,h,f))dio=true;if(h!==J)break;}
  return dio;
}
function danar(o,d,de,fuerte){
  if(o.st==='ko'||o.st==='rueda'||o.inv>0)return false;const met=ARMAS[de.arma]&&de.arma==='espada';
  const a=Math.atan2(de.x-o.x,de.z-o.z),frente=Math.abs(angDif(o.yaw,a))<1.35;
  if(o.st==='bloq'&&frente){
    if(o===J&&o.t<.24){sonido('parada');impacto(mez(o.x,de.x,.5),o.y+1.3,mez(o.z,de.z,.5),true);de.st='dolor';de.t=-.7;de.vulnerable=1.2;aviso('¡Parada perfecta!',1);G.est.paradas++;sacude(.12);return false;}
    if(o===J)J.ag=Math.max(0,J.ag-d*.8);sonido('escudo');impacto(mez(o.x,de.x,.5),o.y+1.2,mez(o.z,de.z,.5),true);if(de===J&&!fuerte&&!G.pGuardia){G.pGuardia=1;aviso('Está cubierto: rompe su guardia con un golpe fuerte',1);}if(!fuerte||(o===J&&J.ag>5))return false;if(de===J){o.st='dolor';o.t=-.5;o.vulnerable=1;}d*=.5;}
  if(o!==J&&de!==J&&de.bando!=='mio')d*=1;if(o===J){d*=(1+Math.max(0,(G.nivelEnemigo||0)-11)*.045)*(de.animo?1.2:1)*(de.duda>0?.7:1);if(de.c?.quema&&o.st!=='bloq'){J.arde=2.4;sonido('fuego');}d*=DIF[G.dif].d*(1-G.mej.defensa*.1)*(1-.11*alivio());sacude(.25);G.ultGolpe=0;}
  if(o.vulnerable>0){d*=1.6;}
  o.hp-=d;o.combate=6;sonido(met?'corte':'golpe');impacto(o.x,o.y+1.2,o.z,met);
  const k=fuerte?2.4:1;o.kx=-Math.sin(a)*k*2.2;o.kz=-Math.cos(a)*k*2.2;o.kt=.2;
  if(de===J)alGolpear(o,d);if(o!==J&&de===J)o.bronca=o.bando!=='civ';
  if(o.hp<=0){cae(o,de);return true;}
  const aguante=o.c?.fu&&!fuerte&&Math.random()<.6;if((o!==J||!o.monta)&&!aguante&&!(o===J&&o.st==='atk'&&!fuerte&&Math.random()<.5)){o.st='dolor';o.t=fuerte?-.18:0;}
  return true;
}
function cae(o,de){
  o.hp=0;o.st='ko';o.t=0;o.vel=0;o.monta=null;sonido('caida');polvo(o.x,o.y+.2,o.z,8);
  if(o===J){derrota();return;}
  if(o.c?.jefe){for(const h of GENTE)if(h.bando===o.bando&&h.st!=='ko'&&dist(h.x,h.z,o.x,o.z)<30){h.animo=0;h.duda=9;h.st='dolor';h.t=-.7;}aviso('Ha caído '+(o.nj||'su jefe').replace(/^El /,'el ')+'. Los suyos dudan',1);}
  if(de===J||de.bando==='mio')alVencer(o,de);if(o.alCaer)o.alCaer(o);
}
function tira(h,tx,ty,tz,d){const D=Math.max(1,dist(h.x,h.z,tx,tz)),v=17,t=D/v;TIROS.push({x:h.x+Math.sin(h.yaw)*.5,y:h.y+1.55,z:h.z+Math.cos(h.yaw)*.5,vx:(tx-h.x)/t,vz:(tz-h.z)/t,vy:(ty-h.y-1.55)/t+.5*12*t,de:h,d,v:3});sonido('aire');}
function pasoTiros(dt){for(let i=TIROS.length-1;i>=0;i--){const q=TIROS[i];q.vy-=12*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.v-=dt;let f=q.v<0||solido(q.x,q.y,q.z);if(!f)for(const o of q.de===J?GENTE:[J,...GENTE])if(golpeable(q.de,o)&&Math.abs(o.y+.95-q.y)<1&&dist(o.x,o.z,q.x,q.z)<.55){danar(o,q.d,q.de,false);f=true;break;}if(f){polvo(q.x,q.y,q.z,3);TIROS.splice(i,1);}else{MX.makeTranslation(q.x,q.y,q.z);PZ.piedra.pon(MX,BL);}}}

// ---------- Inteligencia ----------
let fichas=0;
function piensaLucha(h,dt){
  h.tb=(h.tb||0)-dt;
  if(h.tb<=0||(h.obj&&h.obj.st==='ko')){h.tb=rnd(.35,.6);let m=h.vista||24,q=null;for(const o of [J,...GENTE]){if(!hostil(h,o)||o.enCarrera)continue;const d=dist(h.x,h.z,o.x,o.z)+(o===J?-1.5:0)+Math.abs(o.y-h.y)*.6;if(d<m){m=d;q=o;}}h.obj=q;}
  const o=h.obj;
  if(!o){h.combate=Math.max(0,h.combate-dt);
    if(h.sigue){const d=dist(h.x,h.z,J.x,J.z);if(d>45&&!h.fijo){const p=libre(J.x-Math.sin(camYaw)*-9,J.z-Math.cos(camYaw)*-9);h.x=p.x;h.z=p.z;h.y=H(p.x,p.z);}else if(d>3.6+h.id%3)anda(h,J.x+Math.sin(h.id*2)*2,J.z+Math.cos(h.id*2)*2,d>9?7.2:d>5?5:2.4,dt);else h.vel=0;}
    else if(h.patrulla)pasea(h,dt);else if(h.casa&&dist(h.x,h.z,h.casa.x,h.casa.z)>2.5)anda(h,h.casa.x,h.casa.z,1.6,dt);else h.vel=0;return;}
  h.combate=3;const d=dist(h.x,h.z,o.x,o.z),a=Math.atan2(o.x-h.x,o.z-h.z),al=h.c.lejos||1.55;h.duda=Math.max(0,(h.duda||0)-dt);h.cd-=dt*(h.duda>0?.45:h.animo?1.2:1);
  if(h.c.jefe&&(h.ta=(h.ta||0)-dt)<=0){h.ta=1;for(const q of GENTE)if(q!==h&&q.bando===h.bando&&q.st!=='ko'&&q.ia==='lucha')q.animo=dist(q.x,q.z,h.x,h.z)<14?1:0;}
  if(h.c.tira&&d>4.5&&d<19&&h.cd<=0&&despejado(h.x,h.z,o.x,o.z)){h.yaw=a;h.st='lanza';h.t=0;h.cd=h.c.cad+rnd(0,1);h.tiro=o;return;}
  if(h.c.tira&&d>6&&d<16){h.vel=0;h.yaw=gira(h.yaw,a,.15);return;}
  const alto=Math.abs(o.y-h.y)>2;
  if(alto&&d<4){h.vel=0;h.yaw=gira(h.yaw,a,.1);if(h.cd<=0){h.st='lanza';h.t=0;h.cd=2.5;h.tiro=o;}return;}
  if(d>4){anda(h,o.x,o.z,(d>9?1.15:1)*h.c.v*(h.sigue?1.25:1),dt);return;}
  h.yaw=gira(h.yaw,a,1-Math.exp(-9*dt));
  const puede=o!==J||fichas<Math.max(1,(G.dif===0?1:G.dif===1?2:3)-(alivio()>=2?1:0));
  if(h.cd<=0&&puede){if(d>al){mueve(h,Math.sin(a)*h.c.v,Math.cos(a)*h.c.v,dt);h.vel=h.c.v;h.fase+=h.c.v*dt*1.75;if(o===J)fichas++;}else{golpea(h,h.c.fu&&Math.random()<.4,Math.random()*3|0);h.cd=h.c.cad+rnd(0,.7);h.vel=0;if(o===J)fichas++;}}
  else{const q=h.id%2?1:-1,b=a+q*1.5+(d<(h.c.lejos?2.9:2.3)?q*(h.c.lejos&&d<2?1.5:.9):d>3.4?-q*.7:0),v=h.c.lejos&&d<2?2.6:1.7;mueve(h,Math.sin(b)*v,Math.cos(b)*v,dt);h.vel=v;h.fase+=v*dt*2.5;if(h.escudo&&d<3&&Math.random()<dt*(.8+(G.nivelEnemigo>11?.5:0)+(h.clase==='soldado'?.5:0))){h.st='bloq';h.t=0;h.bl=rnd(.5,1.1);}}
}
function pasea(h,dt){
  if(h.nodo==null){h.nodo=nodoCerca(h.x,h.z);h.ant=-1;}
  const n=NOD[h.nodo],of=((h.id*7)%5-2)*.55,d=dist(h.x,h.z,n.x+of,n.z-of);
  if(d<1.8){const a=n.a.filter(q=>q!==h.ant),s=a.length?el(a):h.ant;h.ant=h.nodo;h.nodo=s<0?h.nodo:s;if(Math.random()<.04&&h.bando==='civ'){h.espera=rnd(2,7);}}
  if(h.espera>0){h.espera-=dt;h.vel=0;return;}
  const m=NOD[h.nodo],a=Math.atan2(m.x+of-h.x,m.z-of-h.z);h.yaw=gira(h.yaw,a,1-Math.exp(-6*dt));const v=h.paso||(h.paso=rnd(1.2,1.8)),x0=h.x,z0=h.z;mueve(h,Math.sin(a)*v,Math.cos(a)*v,dt);
  if(dist(x0,z0,h.x,h.z)<v*dt*.3){h.atasco=(h.atasco||0)+dt;if(h.atasco>.4)mueve(h,Math.sin(a+1.3)*v,Math.cos(a+1.3)*v,dt);if(h.atasco>3){h.atasco=0;h.nodo=null;}}else h.atasco=0;h.vel=v;h.fase+=v*dt*2.6;
}
function huye(h,dt){h.miedo-=dt;const a=Math.atan2(h.x-h.mx,h.z-h.mz);h.yaw=gira(h.yaw,a,.2);mueve(h,Math.sin(h.yaw)*5,Math.cos(h.yaw)*5,dt);if(h.choca)h.yaw+=1.2;h.vel=5;h.fase+=5*dt*1.75;if(h.miedo<=0){h.nodo=null;if(h.corro){h.corro=null;h.ia='pasea';}}}
function asusta(x,z,r,t=5){for(const h of GENTE)if(h.bando==='civ'&&!h.fijo&&h.st!=='ko'&&dist(x,z,h.x,h.z)<r){h.miedo=t+Math.random()*2;h.mx=x;h.mz=z;h.pose=null;}}
function pasoPersona(h,dt){
  h.reloj+=dt;h.t+=dt;h.inv=Math.max(0,(h.inv||0)-dt);h.vulnerable=Math.max(0,(h.vulnerable||0)-dt);
  if(h.kt>0){h.kt-=dt;mueve(h,h.kx,h.kz,dt);}
  switch(h.st){
    case 'ko':h.vel=0;if(h.aire||h.y>suelo(h.x,h.z,h.y+.05)+.1)mueve(h,0,0,dt);if(h.levanta&&h.t>h.levanta){h.st='quieto';h.hp=h.hpm;h.miedo=6;h.mx=J.x;h.mz=J.z;}else if(!h.levanta&&h.t>(h.queda||14)&&!h.fijo)h.fuera=true;return;
    case 'dolor':h.vel=0;if(h.t>.36)h.st='quieto';return;
    case 'atk':h.vel=0;{const g=h.golpe;if(!h.dado&&h.t>=g.imp){h.dado=true;resuelve(h);}if(h.t<g.imp&&h.obj)h.yaw=gira(h.yaw,Math.atan2(h.obj.x-h.x,h.obj.z-h.z),.08);if(h.t>=g.dur)h.st='quieto';}return;
    case 'bloq':h.vel=0;if(h.t>(h.bl||.8))h.st='quieto';return;
    case 'lanza':h.vel=0;if(h.t>.27&&h.tiro){tira(h,h.tiro.x,h.tiro.y+1,h.tiro.z,h.c.d);h.tiro=null;}if(h.t>.6)h.st='quieto';return;
  }
  if(h.guion&&h.guion(h,dt)===true)return;
  if(h.miedo>0&&!h.fijo){huye(h,dt);return;}
  if(h.ia==='lucha')piensaLucha(h,dt);else if(h.ia==='pasea')pasea(h,dt);else{h.vel=0;if(h.mira&&dist(h.x,h.z,J.x,J.z)<6)h.yaw=gira(h.yaw,Math.atan2(J.x-h.x,J.z-h.z),.08);mueve(h,0,0,dt);}
}
function separa(){for(let i=0;i<GENTE.length;i++){const a=GENTE[i];if(a.st==='ko')continue;for(let j=i;j<GENTE.length+0;j++){const b=j===i?J:GENTE[j];if(b.st==='ko'||a===b)continue;const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>.7||Math.abs(dz)>.7||Math.abs(a.y-b.y)>1.4)continue;const d=Math.hypot(dx,dz)||.01,m=b.monta?1:.62;if(d<m){const e=(m-d)/d*.5;if(!a.fijo){a.x-=dx*e;a.z-=dz*e;}if(b!==J&&!b.fijo){b.x+=dx*e;b.z+=dz*e;}else if(b===J&&!b.monta&&!b.enCarrera){b.x+=dx*e*.6;b.z+=dz*e*.6;}}}}}
function caballo(x,z,ex={}){const p=libre(x,z,1);const c={x:p.x,z:p.z,y:H(p.x,p.z),vy:0,yaw:rnd(0,6),vel:0,fase:0,reloj:rnd(0,9),col:C(el(['#7a4a2c','#4a2e1e','#a8764a','#c9b79a','#2e211a'])),silla:C(el(['#a83a28','#3c5a86','#d9a441'])),...ex};CABALLOS.push(c);return c;}
