// ===== Adornos: caballo, puestos, estatuas, ganado, Foro y clima =====
const uMojado={value:0};
// Tubo a lo largo de una línea en el plano YZ. pts: [x, y, z, radio x, radio perpendicular]
GB.prototype.tubo=function(pts,nu=12,nv=14,col,ondas=0){
  const n=pts.length-1,cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),P=(v,k)=>{const s=lim(v,0,1)*n,i=Math.min(n-1,s|0),t=s-i,q=j=>pts[lim(j,0,n)][k];return cr(q(i-1),q(i),q(i+1),q(i+2),t);};
  this.sup(nu,nv,(u,v)=>{const a=u*TAU,e=.01;let ty=P(v+e,1)-P(v-e,1),tz=P(v+e,2)-P(v-e,2);const m=Math.hypot(ty,tz)||1;ty/=m;tz/=m;const o=1+ondas*Math.sin(a*5+v*14),rx=Math.max(.0005,P(v,3))*o,rn=Math.max(.0005,P(v,4))*o,s=Math.sin(a)*rx,c=Math.cos(a)*rn;return [P(v,0)+s,P(v,1)-tz*c,P(v,2)+ty*c];},col);
};
const sombreaY=(a,b)=>(u,v,p)=>{const k=mez(.62,1.06,suave(a,b,p[1]));return [k,k,k];};
function geoCaballo(g){
  const osc=[.16,.12,.1];
  // tronco, de la grupa al pecho
  g.tubo([[0,1.26,-.93,.02,.02],[0,1.27,-.88,.15,.19],[0,1.25,-.68,.265,.3],[0,1.2,-.4,.262,.3],[0,1.15,-.08,.27,.305],[0,1.17,.24,.25,.315],[0,1.22,.48,.235,.32],[0,1.24,.68,.18,.25],[0,1.24,.78,.02,.03]],18,22,(u,v,p)=>{const k=mez(.55,1.05,suave(.84,1.3,p[1]))+.05*Math.sin(p[2]*9);return [k,k,k];});
  // ancas y hombros
  for(const s of [-1,1]){g.bola(s*.13,1.17,-.56,.155,.27,.25,[.95,.95,.95],16,12,8);g.bola(s*.12,1.14,.5,.13,.26,.19,[.95,.95,.95],16,12,8);}
  // cuello y cabeza
  g.tubo([[0,1.2,.5,.17,.27],[0,1.42,.68,.135,.235],[0,1.66,.84,.1,.175],[0,1.88,.95,.082,.135],[0,2.02,1.01,.07,.1]],14,14,(u,v,p)=>{const k=mez(.78,1.05,suave(1.2,1.9,p[1]));return [k,k,k];});
  g.tubo([[0,2.06,.9,.02,.02],[0,2.04,.96,.085,.1],[0,1.97,1.1,.092,.125],[0,1.87,1.25,.068,.088],[0,1.77,1.39,.056,.066],[0,1.71,1.47,.055,.056],[0,1.68,1.51,.012,.014]],14,16,(u,v)=>{const k=v>.72?mez(1,.42,suave(.72,.95,v)):1;return [k,k*.97,k*.95];});
  for(const s of [-1,1]){g.tubo([[s*.045,2.04,.95,.026,.02],[s*.052,2.12,.945,.027,.014],[s*.05,2.21,.965,.003,.003]],8,5,()=>[.85,.8,.78]);g.bola(s*.084,1.995,1.1,.014,.019,.023,[.07,.05,.04],16,8,6);g.bola(s*.082,2.015,1.1,.016,.01,.03,[.8,.78,.76],16,6,4);g.bola(s*.045,1.745,1.455,.012,.013,.014,[.1,.07,.07],16,6,4);}
  // crin y cola
  for(let i=0;i<13;i++){const t=i/12,y=mez(1.5,2.12,t),z=mez(.46,.9,t),l=.2+.06*Math.sin(i*2.3);g.tubo([[0,y+.03,z+.02,.02,.03],[.055,y-.01,z+.0,.022,.04],[.105,y-l*.55,z-.03,.018,.036],[.112,y-l,z-.045,.004,.008]],6,6,()=>mu(osc,1+.35*Math.sin(i*1.7)));}
  g.tubo([[0,2.1,.97,.03,.03],[.012,2.05,1.08,.03,.026],[.0,1.96,1.17,.006,.008]],6,6,()=>osc);
  g.tubo([[0,1.34,-.88,.035,.035],[0,1.28,-1.02,.05,.055],[0,1.02,-1.09,.07,.075],[0,.74,-1.07,.06,.065],[0,.52,-1.04,.008,.01]],10,12,(u)=>mu(osc,1+.4*Math.sin(u*40)),.12);
  // brida
  const cu=C('#4a2a18');for(const [v0,y,z,r,rn] of [[0,1.845,1.285,.066,.084],[1,1.99,1.07,.097,.125]])g.tubo([[0,y+.006,z-.012,r,rn],[0,y-.006,z+.012,r,rn]],14,2,()=>cu);for(const s of [-1,1])g.caja(s*.088,1.9,1.17,.008,.02,.2,16,cu);
  for(let i=1;i<g.p.length;i+=3)if(g.p[i]>1.42)g.p[i]=1.42+(g.p[i]-1.42)*.8;
}
function geoMontura(g){ // manta y silla romana de cuatro cuernos
  g.sup(18,8,(u,v)=>{const a=(u-.5)*3.5,z=-.36+v*.68;return [Math.sin(a)*.287,1.155+Math.cos(a)*.318*(1)-.0,z*-1];},(u,v)=>{const e=u<.06||u>.94||v<.08||v>.92;return e?[1.7,1.5,.9]:[.95+.1*Math.sin(u*30),.95,.95];});
  const c=C('#6a4024');g.sup(12,8,(u,v)=>{const a=(u-.5)*2.1,z=.2-v*.42;return [Math.sin(a)*.3,1.17+Math.cos(a)*.335+.03*Math.pow(Math.abs(v-.5)*2,3),z];},()=>c);
  for(const s of [-1,1])for(const z of [-.2,.18])g.tubo([[s*.13,1.44,z,.03,.03],[s*.15,1.54,z*1.1,.026,.026],[s*.14,1.59,z*1.12,.004,.004]],8,5,()=>C('#7a4c2a'));
}
function geoPataA(g){g.tubo([[0,-.5,0,.052,.056],[0,-.4,-.0,.058,.066],[0,-.2,.0,.082,.105],[0,.0,.0,.095,.14],[0,.1,0,.03,.04]],10,10,(u,v)=>{const k=mez(.72,.98,v);return [k,k,k];});}
function geoPataB(g){g.bola(0,0,.006,.054,.062,.062,[.78,.77,.76],16,9,6);g.tubo([[0,-.52,.02,.052,.056],[0,-.46,.01,.045,.05],[0,-.42,.0,.05,.055],[0,-.22,0,.032,.038],[0,-.02,0,.045,.05]],10,10,(u,v)=>{const k=mez(.5,.8,v);return [k,k,k];});g.cil(0,-.585,.03,.068,.053,.085,12,16,C('#2a1f18'),true);}

// ---------- Decorado ----------
const ENS=C('#ffffff');
function figuraPiedra(g,x,y,z,r,col,ras,brazo=1){ // estatua con toga
  const a=g.c.length;g.en(x,y+1.32,z,r);geoToga(g);g.en(x,y+1.42,z,r);geoCabeza(g,ras);geoPelo(g,PEINADOS.flequillo,ras);g.en(x,y,z,r);
  if(brazo)g.tubo([[-.2,1.3,.02,.055,.055],[-.24,1.14,.16,.05,.05],[-.25,1.22,.36,.04,.04],[-.25,1.3,.5,.036,.05],[-.25,1.33,.58,.01,.012]],9,10);
  for(const s of [-.1,.1])g.bola(s,.03,.12,.05,.05,.13,[1,1,1],16,8,5);
  for(let i=a;i<g.c.length;i+=3){const k=lim((g.c[i]+g.c[i+1]+g.c[i+2])/3,.35,1.05);g.c[i]=col[0]*k;g.c[i+1]=col[1]*k;g.c[i+2]=col[2]*k;}
}
function pedestal(g,x,y,z,r,h,w=1.1){g.en(x,y,z,r);g.caja(0,-.3,0,w+.5,.55,w+.5,12,TOBA);g.caja(0,.25,0,w,h-.5,w,12,MARMOL);g.caja(0,h-.28,0,w+.28,.28,w+.28,16,MARMOL);g.caja(0,.25,0,w+.2,.14,w+.2,16,MARMOL);g.caja(0,h*.38,w/2+.01,w*.7,h*.28,.03,16,C('#b9a888'));}
const hueco_=(x,z,r)=>{const y=H(x,z);if(y<-.5)return false;const p={x,z};empuja(p,r,y);if(dist(p.x,p.z,x,z)>.03)return false;for(const v of VIAS)if(dPoli(x,z,v.p)<v.w/2+r*.7)return false;return true;};
function estatuaEn(x,z,r,h=1.9,col='#d8cfbc',i=0){if(!hueco_(x,z,.9))return;const y=H(x,z),g=gb(x,z);pedestal(g,x,y,z,r,h);if(movilG){g.en(x,y,z,r);estatua(g,0,h,0,C(col));}else figuraPiedra(g,x,y+h,z,r,C(col),RASGOS[['h1','ciceron','h2','pompeyo'][i%4]],i%3!==1);caja(x,z,.8,.8,r,y-1,y+h);}
function columnaHonor(x,z){if(!hueco_(x,z,1))return;const y=H(x,z),g=gb(x,z);pedestal(g,x,y,z,0,1.9,1.5);g.en(x,y,z,0);g.cil(0,1.9,0,.5,.42,7.2,16,12,ESTUCO,false);g.cil(0,1.9,0,.68,.52,.35,16,16,MARMOL);g.cil(0,8.95,0,.42,.72,.5,16,16,MARMOL,true);g.caja(0,9.4,0,1.5,.3,1.5,16,MARMOL);
  for(const q of [3.6,5.4,7.2])for(const s of [-1,1]){g.caja(0,q,s*.62,.3,.3,.5,16,C('#9a7a3a'));g.caja(s*.62,q,0,.5,.3,.3,16,C('#9a7a3a'));}
  if(movilG)estatua(g,0,9.7,0,C('#c09a48'));else figuraPiedra(g,x,y+9.7,z,0,C('#c8a04a'),RASGOS.h1);caja(x,z,1,1,0,y-1,y+9.6);}
function brasero(x,z){if(!hueco_(x,z,.5))return;const y=H(x,z),g=gb(x,z);g.en(x,y,z,0);for(let i=0;i<3;i++){const a=i*2.094;g.tubo([[Math.sin(a)*.3,0,Math.cos(a)*.3,.02,.02],[Math.sin(a)*.16,.5,Math.cos(a)*.16,.018,.018],[Math.sin(a)*.24,.95,Math.cos(a)*.24,.02,.02]],6,5,()=>C('#3a3230'));}g.cil(0,.88,0,.16,.36,.2,14,16,C('#4a3e36'));g.cil(0,1.04,0,.33,.33,.02,14,16,C('#1c1210'),true);caja(x,z,.28,.28,0,y-1,y+1);ANTORCHAS.push([x,y+1.12,z]);}
function banco(x,z,r){if(!hueco_(x,z,.7))return;const y=H(x,z),g=gb(x,z);g.en(x,y,z,r);g.caja(0,.38,0,2,.14,.55,12,MARMOL);for(const s of [-.7,.7])g.caja(s,-.1,0,.28,.5,.45,12,TOBA);caja(x,z,1,.27,r,y-1,y+.5);}
function maceta(x,z){if(!hueco_(x,z,.5))return;const y=H(x,z),g=gb(x,z);g.en(x,y,z,0);g.cil(0,0,0,.24,.36,.55,12,17,C('#b8653c'));g.cil(0,.5,0,.4,.4,.09,12,17,C('#a8552f'),true);copa(g,0,1.25,0,.5,.75,.5,C('#4f6b38'));caja(x,z,.3,.3,0,y-1,y+1.1);}
function cesto(g,x,y,z,cs,s=1){g.cil(x,y,z,.2*s,.28*s,.24*s,11,15,C('#d0a468'));g.cil(x,y+.22*s,z,.3*s,.3*s,.035,11,16,C('#8a6236'));for(let i=0;i<(movilG?6:13);i++){const a=i*2.4,r=.052*Math.sqrt(i)*s;g.bola(x+Math.sin(a)*r,y+(.27+.07*(1-i/13))*s,z+Math.cos(a)*r,.07*s,.065*s,.07*s,C(cs[i%cs.length]),17,7,5);}}
function caballete(g,w,d,h){for(const s of [-1,1]){g.caja(s*(w/2-.15),0,0,.09,h,d*.85,15,C('#a47c50'));}g.caja(0,h-.02,0,w,.08,d,15,C('#d8b98a'));g.caja(0,h*.45,-d*.3,w-.3,.06,.1,15,C('#a47c50'));}
function buey(x,z,r,col){const y=H(x,z),g=gb(x,z),a=g.c.length;g.en(x,y,z,r);
  g.tubo([[0,1.02,-.98,.02,.02],[0,1.04,-.9,.2,.24],[0,1.0,-.5,.31,.36],[0,.95,0,.35,.4],[0,1.0,.45,.3,.4],[0,1.04,.72,.2,.3],[0,1.04,.86,.03,.04]],14,16,sombreaY(.6,1.2));
  g.tubo([[0,1.1,.62,.17,.27],[0,1.17,.92,.14,.2],[0,1.2,1.1,.11,.14]],12,8);g.tubo([[0,1.34,1.02,.03,.03],[0,1.26,1.12,.13,.14],[0,1.1,1.32,.1,.11],[0,.95,1.48,.085,.085],[0,.9,1.54,.015,.015]],12,12,(u,v)=>v>.8?[.45,.38,.36]:[1,1,1]);
  for(const s of [-1,1]){g.tubo([[s*.1,1.34,1.08,.035,.035],[s*.28,1.4,1.1,.03,.03],[s*.36,1.56,1.14,.004,.004]],7,7,()=>[1.5,1.4,1.2]);g.bola(s*.19,1.24,1.04,.09,.035,.045,[.85,.8,.78],16,7,5);g.bola(s*.115,1.2,1.24,.015,.02,.02,[.08,.06,.05],16,6,4);for(const q of [-.68,.5])g.tubo([[s*.18,0,q,.06,.07],[s*.18,.12,q,.045,.05],[s*.18,.45,q,.055,.06],[s*.18,.8,q,.1,.14]],8,8,(u,v)=>v<.12?[.25,.2,.18]:[.85,.85,.85]);}
  g.tubo([[0,1.16,-.94,.025,.025],[0,.8,-1.03,.018,.018],[0,.45,-1.0,.04,.04],[0,.34,-1,.005,.005]],6,8,(u,v)=>v>.6?[.3,.25,.2]:[.9,.9,.9]);
  const c=C(col);for(let i=a;i<g.c.length;i+=3){g.c[i]*=c[0];g.c[i+1]*=c[1];g.c[i+2]*=c[2];}caja(x,z,.38,1.1,r,y-1,y+1.3);}
function corral(x,z,w,d){const y=H(x,z);for(const [cx,cz,l,r] of [[0,d/2,w,0],[0,-d/2,w,0],[w/2,0,d,Math.PI/2],[-w/2,0,d,Math.PI/2]]){const g=gb(x+cx,z+cz);g.en(x+cx,y,z+cz,r);for(const h of [.4,.8,1.15])g.caja(0,h,0,l,.09,.06,15,C('#b08a5c'));const n=Math.round(l/1.8);for(let i=0;i<=n;i++)g.cil(-l/2+i*l/n,-.2,0,.07,.06,1.5,7,15,C('#9a744a'));caja(x+cx,z+cz,l/2,.08,r,y-1,y+1.25);}}
function adornos(){
  // Foro: hileras de estatuas, columnas honoríficas, braseros, bancos y macetas
  [[6,-24],[15,-24],[24,-24],[33,-24],[42,-24]].forEach(([x,z],i)=>estatuaEn(x,z,0,1.8,i%2?'#d8cfbc':'#a8894a',i));
  [[-14,24],[-5,24],[5,24],[14,24]].forEach(([x,z],i)=>estatuaEn(x,z,Math.PI,1.8,i%2?'#a8894a':'#d8cfbc',i+1));
  columnaHonor(-27,-16);columnaHonor(47,12);columnaHonor(-112,50);
  for(const [x,z] of [[-50,12],[-12,-22],[2,-21],[30,19],[56,10],[-16,20],[-122,46],[-102,46],[88,-88],[112,-99]])brasero(x,z);
  for(const [x,z,r] of [[10,-20.5,0],[20,-20.5,0],[29,-20.5,0],[-9,20.5,Math.PI],[0,20.5,Math.PI],[9,20.5,Math.PI],[-194,-236,Math.PI],[-180,-236,Math.PI],[-194,-194,0]])banco(x,z,r);
  for(const [x,z] of [[-48,18],[46,-20],[-118,44],[-106,44],[70,10],[70,-9],[-200,-226],[-200,-204],[-176,-226],[-176,-204]])maceta(x,z);
  for(const [x,z,r,t] of [[28,15,Math.PI,'pan'],[37,-17,0,'tela'],[-19,15.5,Math.PI,'fruta'],[55,-16,0,'anf'],[18,16,Math.PI,'tela'],[3,-17.5,0,'fruta']])if(hueco_(x,z,1.3))puesto(x,z,r,t);
  // Foro Boario: ganado
  for(const [x,z] of [[-141,103],[-139,150],[-176,122]])if(hueco_(x,z,3)){corral(x,z,7.5,6);buey(x-1.8,z-.6,.5,'#c9a47a');buey(x+1.6,z+.9,2.6,'#8a5a3a');if(!movilG)buey(x+.6,z-1.7,4.4,'#e2d6c2');}
  // estatuas y braseros junto a los templos
  estatuaEn(-106,328,0,1.9,'#a8894a',2);estatuaEn(-84,328,0,1.9,'#d8cfbc',3);brasero(-100,330);estatuaEn(-196,-215,Math.PI/2,2.2,'#c8a04a',1);
}
// Toldo y género de los puestos
function puesto2(g,t,tipo){
  caballete(g,2.7,1,.92);g.quad([-1.33,.12,.52],[1.33,.12,.52],[1.33,.93,.52],[-1.33,.93,.52],17,mu3(t,.75),t);for(let i=0;i<7;i++)g.quad([-1.33+i*.38,.1,.525+.02*(i%2)],[-1.33+i*.38+.05,.1,.53],[-1.33+i*.38+.05,.93,.53],[-1.33+i*.38,.93,.525],17,mu3(t,.5));
  for(const a of [-1.4,1.4])for(const b of [-.95,.95])g.cil(a,-.1,b,.045,.04,b>0?2.25:2.7,7,15,C('#8a6238'));
  const n=6,P=k=>[mez(2.62,2.12,k)-.13*Math.sin(k*Math.PI),mez(-1.1,1.25,k)];for(let i=0;i<n;i++){const [y0,z0]=P(i/n),[y1,z1]=P((i+1)/n);g.quad([-1.6,y1,z1],[1.6,y1,z1],[1.6,y0,z0],[-1.6,y0,z0],18,t);g.quad([1.6,y1-.02,z1],[-1.6,y1-.02,z1],[-1.6,y0-.02,z0],[1.6,y0-.02,z0],18,mu3(t,.55));}
  for(let i=0;i<8;i++){const x=-1.6+i*.4;g.quad([x,2.12-.2-.06*(i%2),1.25],[x+.4,2.12-.2-.06*(i%2),1.25],[x+.4,2.12,1.25],[x,2.12,1.25],16,i%2?C('#a8483a'):C('#eadfc6'));}
  const cs={fruta:[['#b8402c','#c85a34'],['#d99a2b','#e0b04a'],['#7a9a3a','#8fae4a'],['#6a3a5a','#4a2a4a']],pan:[['#c98d4b','#d9a566']],anf:[['#5f6a34','#7a7a3a']]}[tipo];
  if(cs){for(let i=0;i<4;i++)cesto(g,-.98+i*.65,.95,.1,cs[i%cs.length]);cesto(g,-1.75,0,.5,cs[0],1.25);cesto(g,1.8,0,.35,cs[cs.length-1],1.25);}
  if(tipo==='tela'){const q=['#9a3a2c','#3c5a86','#d0a048','#e2d6bc','#5a7a58','#6a3a5a'];for(let i=0;i<6;i++)for(let k=0;k<2+(i%2);k++)g.tubo([[-1.1+i*.44,1.03+k*.13,-.3,.085,.065],[-1.1+i*.44,1.03+k*.13,.3,.085,.065]],8,2,()=>C(q[(i+k*2)%6]));for(let i=0;i<4;i++)g.quad([-1.2+i*.62,1.3,-.9],[-1.2+i*.62+.5,1.3,-.9],[-1.2+i*.62+.5,2.45,-.94],[-1.2+i*.62,2.45,-.94],17,mu3(C(q[(i+1)%6]),.8),C(q[(i+1)%6]));}
  if(tipo==='armas'){for(let i=0;i<5;i++){const x=-1+i*.48;g.caja(x,.94,.02,.05,.025,.56,16,C('#c8ced4'));g.caja(x,.93,-.28,.16,.04,.04,16,C('#8a6a3a'));g.caja(x,.93,-.38,.035,.035,.18,16,C('#5a3a20'));}for(const s of [-.7,.7]){g.cil(s,1.35,-.93,.34,.34,.02,14,16,C('#9a3a2c'));g.bola(s,1.7,-.88,.34,.34,.05,C('#9a3a2c'),16,14,8);g.bola(s,1.7,-.84,.08,.08,.06,C('#c9a24a'),16,8,6);}}
  if(tipo==='anf'||tipo==='fruta')for(let i=0;i<3;i++)anfora(g,-1.95-.12*i,0,-.55+i*.42);
}
// Gradas del Circo: podio pintado, barandilla, escaleras, postes y banderolas
function gradas2(){
  for(const s of [-1,1]){const z0=215+s*18.95;for(let i=0;i<8;i++){const x=-98+i*26,g=gb(x,z0);g.en(x,0,z0,s>0?Math.PI:0);g.malla([-12.7,0,.06],[12.7,0,.06],[12.7,1.34,.06],[-12.7,1.34,.06],3.2,1.34,31,C('#ffffff'));g.caja(0,1.3,.02,25.4,.1,.22,16,MARMOL);
      for(let k=0;k<11;k++)g.cil(-12.5+k*2.5,1.38,.02,.035,.03,.75,6,15,C('#a47c50'));g.caja(0,2.08,.02,25.4,.07,.07,15,C('#b08a5c'));
      for(let k=0;k<8;k++){g.caja(12.2,k*.53,-1+(-k)*.95+.5,1.5,.28+.53,.5,12,C('#d8c6a4'));}
      const zt=215+s*27.2,gt=gb(x,zt);gt.en(x,0,zt,s>0?Math.PI:0);for(const q of [-8,0,8]){gt.cil(q,0,0,.08,.06,8.4,7,15,C('#8a6238'));const c=C((i+q/8)%2?'#a8382a':'#eee4cc');for(let m=0;m<4;m++)gt.quad([q+m*.35,7.1-m*.05,.05+.06*Math.sin(m*1.7)],[q+(m+1)*.35,7.1-m*.05,.05+.06*Math.sin(m*1.7+1.7)],[q+(m+1)*.35,8.2-m*.12,.05+.06*Math.sin(m*1.7+1.7)],[q+m*.35,8.2-m*.1,.05+.06*Math.sin(m*1.7)],17,mu3(c,m%2?.85:1));for(let m=0;m<4;m++)gt.quad([q+(m+1)*.35,7.1-m*.05,.045+.06*Math.sin(m*1.7+1.7)],[q+m*.35,7.1-m*.05,.045+.06*Math.sin(m*1.7)],[q+m*.35,8.2-m*.1,.045+.06*Math.sin(m*1.7)],[q+(m+1)*.35,8.2-m*.12,.045+.06*Math.sin(m*1.7+1.7)],17,mu3(c,m%2?.75:.9));}
      gt.malla([12.7,0,-.1],[-12.7,0,-.1],[-12.7,4.6,-.1],[12.7,4.6,-.1],4,4.6,8,ENS);}}
}

// ---------- Corrillos de gente ----------
const CORROS=[[-8,-6],[10,7],[32,-7],[38,8],[-36,6],[52,-3],[-16,10],[-112,54],[-152,132],[104,-90],[-96,330],[-190,-222]];let relCorro=0;
function pasoCorros(dt){
  relCorro-=dt;if(relCorro>0||J.enCarrera||noche>.55||clima.v>.5)return;relCorro=1.1;const max=TACTIL?[3,6,9][ajustes.cal]:[6,12,18][ajustes.cal];let n=GENTE.filter(h=>h.corro).length;
  for(const c of CORROS){if(n>=max)break;const d=dist(c[0],c[1],J.x,J.z);if(d<11||d>70||c.t>tiempo||GENTE.some(h=>h.corro===c))continue;if(MI&&MI.lucha&&d<30)continue;c.t=tiempo+50;const k=2+(Math.random()*2.4|0);for(let i=0;i<k;i++){const a=i/k*TAU+c[0],p=libre(c[0]+Math.sin(a)*.85,c[1]+Math.cos(a)*.85,.3),h=persona(el(['ciudadano','senador','civ','mujer']),p.x,p.z,{pose:'charla',corro:c});h.yaw=Math.atan2(c[0]-h.x,c[1]-h.z);n++;}}
}

// ---------- Clima ----------
const clima={v:0,ob:0,t:100,niebla:0,obN:0};let gotas,sonLluvia=null;
function creaLluvia(movil){
  const n=movil?600:1700,p=new Float32Array(n*6),f=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*26,y=Math.random()*14,z=Math.random()*26;for(let k=0;k<2;k++){p.set([x,y,z],i*6+k*3);f[i*2+k]=k;}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('f',new T.BufferAttribute(f,1));
  gotas=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},c:{value:new T.Vector3()},a:{value:0}},vertexShader:'attribute float f;uniform float t;uniform vec3 c;varying float q;void main(){vec3 p=position;p.y-=t*15.;p.x+=t*1.6;p=mod(p-c+vec3(13.,5.,13.),vec3(26.,14.,26.))+c-vec3(13.,5.,13.);p+=vec3(-.06,.62,0.)*f;q=f;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float a;varying float q;void main(){gl_FragColor=vec4(.8,.86,.92,a*(.95-.75*q));}'}));gotas.frustumCulled=false;gotas.visible=false;escena.add(gotas);
}
function ponClima(q,fijo=140){clima.ob=q==='lluvia'?1:0;clima.obN=q==='niebla'?1:0;clima.t=fijo;}
function pasoClima(dt){
  clima.t-=dt;if(clima.t<=0){const r=Math.random();ponClima(r<.2?'lluvia':r<.36?'niebla':'sol',r<.36?rnd(70,130):rnd(150,300));}
  clima.v+=lim(clima.ob-clima.v,-dt*.09,dt*.09);clima.niebla+=lim(clima.obN-clima.niebla,-dt*.06,dt*.06);
  gotas.visible=clima.v>.25&&modo!=='portada';if(gotas.visible){const u=gotas.material.uniforms;u.t.value=tiempo%1000;u.c.value.copy(camara.position);u.a.value=suave(.25,.9,clima.v)*mez(.75,.4,noche);
    for(let i=0;i<(TACTIL?1:3);i++){const a=Math.random()*6.28,d=1+Math.random()*9,x=camara.position.x+Math.sin(camYaw)*6+Math.sin(a)*d,z=camara.position.z+Math.cos(camYaw)*6+Math.cos(a)*d;chispa(x,suelo(x,z,J.y+1)+.04,z,0,.9,0,.16,.09,C('#c8d4dc'),.5*clima.v,6);}}
  if(AC&&!sonLluvia){const r=AC.createBufferSource(),f=AC.createBiquadFilter();sonLluvia=AC.createGain();r.buffer=RUI;r.loop=true;f.type='highpass';f.frequency.value=1500;sonLluvia.gain.value=0;r.connect(f).connect(sonLluvia).connect(SAL);r.start();}if(sonLluvia)sonLluvia.gain.value=clima.v*.07;
}
// Luz propia de cada acto: [sol, cielo, intensidad del sol, intensidad ambiente]
const ACTO_LUZ=[['#ffffff','#ffffff',1,1],['#ffdcb8','#ffeedd',1.02,.96],['#d2dcf0','#ccd6ea',.74,.98],['#fff6e4','#f4f8ff',1.12,1.06]];let actoL=0;
const _g1=new T.Color(),_g2=new T.Color();
function matiza(){
  const a=ACTO_LUZ[actoL],u=cielo.material.uniforms,v=clima.v,n=clima.niebla,gr=_g1.set('#8d979f').multiplyScalar(mez(1,.16,noche));
  sol.color.multiply(_g2.set(a[0]));hemi.color.set('#d8e6f2').multiply(_g2.set(a[1]));sol.intensity*=a[2]*(1-.84*v)*(1-.55*n);hemi.intensity*=a[3]*(1-.16*v)*(1+.12*n);
  u.hor.value.lerp(gr,v*.85);u.arr.value.lerp(gr,v*.8);u.sc.value.multiplyScalar(1-v*.95);if(actoL===2){u.hor.value.lerp(gr,.22);u.arr.value.lerp(gr,.25);}const cl=_g2.copy(u.hor.value).lerp(_g1.set('#ddd6c6').multiplyScalar(mez(1,.16,noche)),.5);u.hor.value.lerp(cl,n);u.arr.value.lerp(cl,n*.75);
  escena.fog.color.copy(u.hor.value);const le=TACTIL?330:470;escena.fog.near=mez(mez(90,22,v),2,n);escena.fog.far=mez(mez(le,190,v),120,n);uMojado.value=v;
}
// Resplandor del sol cuando se ve de frente
const _sv=new T.Vector3();let brillo=0;
function pasoSol(dt){const e=$('sol');const sd=cielo.material.uniforms.sd.value;_sv.copy(sd).multiplyScalar(500).add(camara.position).project(camara);let ob=0;if(_sv.z<1&&Math.abs(_sv.x)<1.3&&Math.abs(_sv.y)<1.3&&noche<.3){ob=1;const c=camara.position;for(let d=2;d<70;d+=2.5)if(solido(c.x+sd.x*d,c.y+sd.y*d,c.z+sd.z*d)){ob=0;break;}}
  ob*=(1-clima.v)*(1-clima.niebla*.5)*suave(.95,.3,sd.y);brillo=mez(brillo,ob,1-Math.exp(-6*dt));e.style.opacity=brillo.toFixed(2);if(brillo>.01)e.style.transform=`translate(${(_sv.x*.5+.5)*innerWidth}px,${(-_sv.y*.5+.5)*innerHeight}px)`;}
