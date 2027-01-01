// ===== Figuras: cabezas, peinados, manos y ropa con pliegues =====
// Superficie por rejilla con normales suaves. f(u,v)->[x,y,z]; u gira de +z hacia +x, v sube.
GB.prototype.sup=function(nu,nv,f,col=()=>[1,1,1]){
  const P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));
  const at=(i,j)=>P[lim(j,0,nv)*(nu+1)+i],ci=dist(P[0][0]+P[0][1],P[0][2],P[nu][0]+P[nu][1],P[nu][2])<1e-6,b=this.k,w=this.uv(16,.5,.5);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const l=at(i>0?i-1:ci?nu-1:0,j),r=at(i<nu?i+1:ci?1:nu,j),d=at(i,j-1),u=at(i,j+1),a=[r[0]-l[0],r[1]-l[1],r[2]-l[2]],c=[u[0]-d[0],u[1]-d[1],u[2]-d[2]];
    let n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];let m=Math.hypot(...n);const p=at(i,j);if(m<1e-9){n=[0,j>nv/2?1:-1,0];m=1;}const k=col(i/nu,j/nv,p,n.map(q=>q/m));this.vert(p[0],p[1],p[2],n[0]/m,n[1]/m,n[2]/m,w[0],w[1],k);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=b+j*(nu+1)+i;this.i.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1);}
};
const gau=(x,m,s)=>Math.exp(-((x-m)*(x-m))/(2*s*s)),TAU=Math.PI*2;
// Rasgos: man mandíbula, nar nariz, cej ceño, pom pómulos, gor mejillas, men mentón, edad, barba, lab labios, sep ojos
const RASGOS={
  h0:{},h1:{man:.92,nar:1.25,cej:1.2,barba:.5},h2:{man:.78,nar:.85,gor:.6,edad:.5},m0:{muj:1,man:.7,nar:.75,cej:.5,lab:1.4,barba:0},m1:{muj:1,man:.78,nar:.9,cej:.6,lab:1.2,barba:0,edad:.4,gor:.5},
  corvo:{man:.93,nar:1.15,cej:1.35,pom:1.4,barba:.75,cic:1},nevia:{muj:1,man:.8,nar:.95,cej:.7,lab:1.3,pom:1.3,barba:0,edad:.25},flavo:{man:.8,nar:1.45,cej:1.2,gor:.3,edad:1,barba:.35},clodio:{man:.8,nar:1.05,cej:1,pom:1.5,barba:.15,men:1.4,lab:1.2},
  corvoV:{man:.93,nar:1.2,cej:1.35,pom:1.4,barba:.6,cic:1,edad:1,gor:.3},neviaV:{muj:1,man:.82,nar:1.05,cej:.7,lab:1.1,pom:1.2,barba:0,edad:1,gor:.5},prisca:{muj:1,man:.76,nar:.9,cej:.65,lab:1.35,pom:1.4,barba:0},
  cesar:{man:.8,nar:1.3,cej:1.1,pom:1.7,barba:0,edad:1,men:1.2,ancho:.95},antonio:{man:1.1,nar:1.35,cej:1.4,gor:.8,barba:.45,men:1.4,ancho:1.06},octavio:{man:.78,nar:1.1,cej:.8,pom:1.4,barba:0,men:1.1,ancho:.96},octavioV:{man:.82,nar:1.15,cej:.9,pom:1.4,barba:0,edad:.35},
  milon:{man:1.12,nar:1.2,cej:1.7,gor:.7,barba:.55,men:1.5,ancho:1.08},ciceron:{man:.86,nar:1.5,cej:1.1,gor:.8,edad:.9,barba:.1},pompeyo:{man:1,nar:1.15,cej:.8,gor:1.5,edad:.7,barba:.1,ancho:1.07},fulvia:{muj:1,man:.74,nar:1,cej:.7,lab:1.25,pom:1.5,barba:0}
};
const PHI=u=>{const s=u*2-1;return Math.PI*Math.sign(s)*Math.pow(Math.abs(s),1.5);},THE=v=>Math.PI*(1-(v+.115*Math.sin(TAU*v)));
function puntoCabeza(ph,th,q,ex=0){
  const an=q.ancho||1,sx=Math.sin(th)*Math.sin(ph),sy=Math.cos(th),sz=Math.sin(th)*Math.cos(ph);let x=sx*(.083+ex)*an,y=sy*(.128+ex),z=sz*(.1+ex);
  const fr=suave(-.1,.45,sz),ax=Math.abs(x);
  if(y>0&&z<0)z*=1.13;if(y>0)x*=1.05;
  const ja=suave(.0,-.11,y);x*=1-ja*(1-.74*(.6+.4*(q.man||.86)))*(z<0?.5:1);if(z<0&&y<-.02)z*=1-ja*.45;
  z+=fr*(.013*(q.men||1)*gau(y,-.106,.018)*gau(x,0,.026)-.004*gau(y,-.082,.008)*gau(x,0,.03));          // mentón
  x+=Math.sign(x)*fr*.006*(q.pom||1)*gau(y,-.018,.018)*gau(ax,.055,.02);z+=fr*.006*(q.pom||1)*gau(y,-.014,.016)*gau(ax,.045,.016);
  x+=Math.sign(x)*.007*(q.gor||0)*gau(y,-.055,.028);
  z+=fr*.0075*(q.cej||1)*gau(y,.036,.009)*(1-.5*gau(x,0,.008))*suave(.075,.045,ax);                                       // cejas
  z-=fr*.0155*gau(y,.012,.0125)*gau(ax,.034,.0155);                                                       // cuencas
  if(z>0&&y<.034&&y>-.052){const t=lim((.03-y)/.062,0,1),pf=y<-.032?suave(-.047,-.033,y):1,w=.0072+.0085*t*t;z+=fr*(.007+.024*Math.pow(t,1.25))*(q.nar||1)*pf*gau(x,0,w);} // nariz
  z+=fr*(.007*gau(y,-.0605,.0052)+.0085*gau(y,-.073,.0056))*gau(x,0,.021)*(q.lab||1)-fr*.0055*gau(y,-.0665,.0022)*gau(x,0,.024);
  if(q.edad){z-=fr*.0028*q.edad*(gau(y,.062,.0024)+gau(y,.076,.0024))*suave(.06,.03,ax);const s=.02+(-.035-y)*.55;z-=fr*.004*q.edad*gau(ax,s,.0035)*suave(-.034,-.042,y)*suave(-.09,-.075,y);z-=fr*.003*q.edad*gau(y,-.008,.003)*gau(ax,.034,.013);}
  return [x,y+.135,z+.008];
}
const mu=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mzc=(a,b,t)=>[mez(a[0],b[0],t),mez(a[1],b[1],t),mez(a[2],b[2],t)];
function geoCabeza(g,q){
  const lab=q.muj?[.86,.42,.4]:[.84,.55,.5];
  g.sup(44,38,(u,v)=>puntoCabeza(PHI(u),THE(v),q),(u,v,p)=>{const x=p[0],ax=Math.abs(x),y=p[1]-.135,f=p[2]>.04?1:0;let c=[1,1,1];
    if(f){c=mzc(c,[1.04,.8,.76],.5*gau(y,-.025,.02)*gau(ax,.05,.018));c=mzc(c,[.66,.52,.5],.7*gau(y,.012,.011)*gau(ax,.034,.017));c=mzc(c,[1.02,.76,.7],.45*gau(y,-.03,.01)*gau(x,0,.012));
      c=mzc(c,lab,Math.min(1,1.25*gau(y,-.067,.0085)*gau(x,0,.0195)));c=mzc(c,[.3,.16,.15],Math.min(1,1.1*gau(y,-.0665,.0018)*gau(x,0,.0225)));c=mzc(c,[.45,.32,.3],.8*gau(y,-.0425,.003)*gau(ax,.0085,.004));
      const ce=.040+(ax-.034)*(q.muj?.22:.1)-Math.pow((ax-.036)/.024,2)*.004;c=mzc(c,q.edad>.8?[.62,.58,.54]:[.2,.14,.12],Math.min(1,(q.muj?1.1:1.5)*gau(y,ce,q.muj?.0026:.0042)*suave(.012,.018,ax)*suave(.062,.052,ax)));}
    if(q.barba){const b=q.barba*.55*suave(-.03,-.055,y)*(p[2]>-.02?1:0)*(1-gau(y,-.067,.008)*gau(x,0,.022));c=mzc(c,[.5,.46,.46],b);}
    if(q.edad)c=mu(c,1-.06*q.edad);if(q.cic&&x>0&&f)c=mzc(c,[1.15,.62,.58],Math.min(1,1.2*gau(x-.047-(y+.03)*.35,0,.0022)*suave(-.07,-.06,y)*suave(.012,.0,y)));return c;});
  for(const s of [-1,1]){const p=puntoCabeza(Math.atan2(s*.034,.1),1.48,q),ex=s*.034,ey=.147,ez=p[2]-.0065;
    g.sup(12,9,(u,v)=>{const a=(u-.5)*Math.PI,b=(v-.5)*Math.PI;return [ex+Math.sin(a)*Math.cos(b)*.0135,ey+Math.sin(b)*.0095,ez+Math.cos(a)*Math.cos(b)*.0125];},(u,v)=>{const d=Math.hypot((u-.5)*1.55,(v-.52)*1.0);return d<.09?[.05,.04,.04]:d<.21?[.13,.1,.08]:[.92,1.05,1.18];});
    // párpado superior
    g.sup(10,2,(u,v)=>{const a=(u-.5)*2.7;return [ex+Math.sin(a)*(.0148+v*.002),ey+Math.cos(a)*.0066+.0012+v*.0042,ez+Math.cos(a)*(.0138-v*.0035)+.0006];},(u,v)=>v<.4?[.24,.17,.15]:[.84,.74,.72]);
    // oreja
    g.sup(10,6,(u,v)=>{const a=u*TAU,r=Math.sin(v*Math.PI*.5+.0001);return [s*(.0835*(q.ancho||1)+Math.cos(v*Math.PI/2)*.012*(.6+.4*Math.sin(a))),.138+Math.sin(a)*.031*r-Math.cos(a)*.003,.0-(s)*Math.cos(a)*.017*r-.004*Math.sin(a)];},(u,v)=>v>.55&&v<.85?[1,.84,.8]:[.82,.62,.58]);}
  g.sup(14,5,(u,v)=>{const a=u*TAU,r=mez(q.muj?.056:.07,q.muj?.043:.052,suave(0,.6,v))+(v<.3?(.3-v)*.2:0);return [Math.sin(a)*r,-.075+v*.135,Math.cos(a)*r*.95-.012+v*.004];},(u,v)=>mu([1,.95,.93],v>.75?.72:.95));
}
// Peinados: capa sobre la cabeza, con mechones
const PEINADOS={corto:{al:.066,l:.013},flequillo:{al:.05,l:.017,fl:1},rizado:{al:.062,l:.022,riz:1},entradas:{al:.066,l:.011,ent:1},calvo:{al:.5,l:.009},copete:{al:.068,l:.016,cop:1},mono:{al:.064,l:.02,muj:1,mon:1},trenzas:{al:.066,l:.018,muj:1,tre:1},velo:{al:.06,l:.018,muj:1}};
function geoPelo(g,o,q={}){
  g.sup(46,30,(u,v)=>{const ph=PHI(u),th=THE(v),b=puntoCabeza(ph,th,q),y=b[1]-.135,a=Math.abs(ph);
    let lim_=a<.62?o.al+(o.ent?.03*gau(a,.42,.16):0):a<1.35?mez(o.al,-.012,suave(.62,1.0,a)):mez(-.012,o.muj?-.05:-.062,suave(1.35,1.9,a));if(o.al>.3)lim_=a<1.2?.5:mez(.5,.0,suave(1.2,1.5,a));if(o.al>.3&&y>.045)lim_=.5;if(o.fl&&a<.75)lim_+=Math.sin(ph*21)*.007;
    const m=suave(lim_-.006,lim_+.012,y),me=o.riz?Math.sin(ph*13+Math.sin(y*70)*2)*Math.sin(y*95+ph*4)*.005:Math.sin(ph*26+y*55+Math.sin(ph*7)*2)*.0022+Math.sin(ph*11+y*90)*.0013;
    let e=mez(-.02,o.l*(y>.05?1:.75)+me,m);if(o.cop)e+=.014*m*gau(a,0,.3)*suave(.05,.085,y);if(o.muj&&y>.05)e-=.004*gau(ph,0,.05)*m;const p=puntoCabeza(ph,th,{...q,cej:0,edad:0},e);return p;},
    (u,v)=>{const ph=PHI(u),y=Math.cos(THE(v))*.128;const s=o.riz?.8+.35*Math.sin(ph*13+Math.sin(y*70)*2)*Math.sin(y*95+ph*4):.86+.24*Math.sin(ph*26+y*55+Math.sin(ph*7)*2);return [s,s,s];});
  if(o.mon||o.tre){const n=o.tre?7:5;for(let k=0;k<n;k++)g.sup(24,7,(u,v)=>{const a=u*TAU,b=v*TAU,r=.012+.0+k*0;const R=.046-k*.007;return [Math.sin(a)*(R+Math.cos(b)*r),.17+Math.cos(a)*(R+Math.cos(b)*r)*.9,-.128-k*.0045+Math.sin(b)*r*-1];},(u,v)=>{const s=.8+.3*Math.sin(u*70+v*6+k);return [s,s,s];});}
  if(o.tre)for(const s of [-1,1])g.sup(26,7,(u,v)=>{const a=mez(-.35,1.75,u),b=v*TAU,r=.0095+.0022*Math.sin(u*46);const y=.215-.05*u;return [s*(Math.sin(a+.35)*(.1+Math.cos(b)*r)),y+Math.sin(b)*r*s,Math.cos(a+.35)*(.115+Math.cos(b)*r)-.012];},(u)=>{const k=.8+.35*Math.sin(u*46);return [k,k,k];});
}
// Mano con dedos algo cerrados (pivote en el codo, como el antebrazo)
function geoMano(g){
  g.sup(12,8,(u,v)=>{const a=u*TAU,y=-.255+v*.255,r=mez(.0265,.043,Math.pow(v,.8))+.006*gau(v,.72,.18);return [Math.sin(a)*r*.94,y,Math.cos(a)*r];},(u,v)=>mu([1,.97,.96],v>.95?.85:1));g.bola(0,0,0,.043,.044,.043,[1.05,1.05,1.05],16,7,5);
  g.bola(0,-.29,.004,.019,.043,.036,[1.06,1.03,1.02],16,9,7);
  for(let k=0;k<4;k++){const z=-.022+k*.0155,l=[.028,.033,.034,.03][k];g.bola(.002,-.328,z+.006,.0095,.018,.0088,[1.08,1.02,1],16,6,5);g.bola(.013,-.34+.002*k,z+.007,.018,.0088,.0085,[1.05,.97,.95],16,6,5);g.bola(.024,-.326,z+.007,.0085,l*.5,.0082,[1,.9,.88],16,6,5);}
  g.bola(.008,-.29,.04,.0105,.024,.0115,[1.08,1.02,1],16,6,5);g.bola(.019,-.316,.043,.0095,.019,.0098,[1.05,.97,.95],16,6,5);
}
// Ropa
const pli=(a,n,f)=>Math.sin(a*n+f)*.6+Math.sin(a*Math.round(n*.5+1)+f*2.1)*.4;
function geoTorso(g){g.sup(30,13,(u,v)=>{const a=u*TAU,s=Math.sin(a),c=Math.cos(a);const an=v<.82?mez(.158,.203,suave(0,.62,v)):mez(.203,.082,Math.pow(lim((v-.82)/.18,0,1),.8)),pr=v<.82?mez(.112,.135,suave(0,.55,v)):mez(.135,.08,suave(.82,1,v));const bl=.02*gau(v,.1,.07),fo=.0055*pli(a,11,v*3)*suave(.95,.6,v)+.004*Math.sin(v*17+s*4)*suave(.2,.45,v)*suave(.9,.7,v);const y=v*.49-(v>.82?Math.abs(s)*.03*suave(.82,1,v):0);return [s*(an+bl+fo),y,c*(pr+bl+fo)+(c>0?.012*gau(v,.62,.17):.006)];},
  (u,v)=>{const a=u*TAU,k=.86+.16*pli(a,11,v*3)*suave(1,.6,v)-.18*gau(v,.0,.05)-.1*gau(v,.16,.04);return [k,k,k];});}
function geoFalda(g,l,r0,r1,n){const f=(u,v,d=0)=>{const a=u*TAU,h=1-v,R=mez(r0,r1,Math.pow(h,.85));const p=pli(a,n,1)*.03*h*(r1/.27)-d;return [Math.sin(a)*(R+p)*1.05,-l+v*(l+.045)+(v<.01?.012*Math.sin(a*n*.5):0),Math.cos(a)*(R*.86+p)];};
  g.sup(40,6,(u,v)=>f(u,v),(u,v)=>{const a=u*TAU,k=.84+.24*pli(a,n,1)*(1-v*.7)-(v<.12&&v>.02?.09:0)-.12*suave(.85,1,v);return [k,k,k];});g.sup(20,1,(u,v)=>f(1-u,v*.5,.012),()=>[.34,.32,.32]);}
function geoManga(g){g.tubo([[0,-.19,.002,.084,.086],[0,-.1,0,.078,.08],[0,-.02,0,.072,.075],[0,.035,0,.058,.064],[0,.06,0,.03,.04],[0,.066,0,.002,.002]],18,12,(u,v)=>{const k=.86+.2*pli(u*TAU,6,2)*(1-v)-(v<.06?.12:0);return [k,k,k];},.035);g.sup(12,1,(u,v)=>{const a=-u*TAU,R=.08;return [Math.sin(a)*R,-.188+v*.1,Math.cos(a)*R];},()=>[.4,.36,.35]);}
function geoManto(g){for(const l of [0,1])g.sup(26,9,(u,v)=>{const w=l?1-u:u,h=1-v,a=Math.PI+(w-.5)*mez(2.75,2.0,Math.pow(h,.6)),R=mez(.2,.3,Math.pow(h,.75))+.022*h*pli((w-.5)*6,5,.6)-l*.007;return [Math.sin(a)*R*1.08,-.8+v*.84+h*.2*Math.pow(Math.abs(w-.5)*2,4)-(1-h)*.09*Math.pow(Math.abs(w-.5)*2,2),Math.cos(a)*R*.86-.028*suave(0,.25,h)-.02*h];},(u,v)=>{const w=l?1-u:u,k=(l?.55:.88)+.26*pli((w-.5)*6,5,.6)*(1-v*.8);return [k,k,k];});
  // vuelta de tela al cuello y broche
  g.sup(28,8,(u,v)=>{const a=u*TAU,b=v*TAU,r=.021+.006*Math.sin(a*8+v*3),R=.13+.055*Math.abs(Math.sin(a));return [Math.sin(a)*(R+Math.cos(b)*r*1.2),.06+Math.sin(b)*r-.07*Math.pow(Math.max(0,Math.cos(a)),2)-.028*Math.abs(Math.sin(a)),Math.cos(a)*(R*.98+Math.cos(b)*r)+.004];},(u,v)=>{const k=.84+.25*Math.sin(u*TAU*7+v*5);return [k,k,k];});
  g.bola(-.07,.035,.16,.024,.024,.012,C('#d9a441'),16,8,6);}
function geoToga(g){
  g.sup(44,14,(u,v)=>{const a=u*TAU,h=1-v,R=mez(.215,.315,Math.pow(h,.8))-.1*suave(.9,1,v),d=pli(a+h*1.1,9,.4)*.022*(.35+h);return [Math.sin(a)*(R+d)*1.06,-1.27+v*1.36-Math.abs(Math.sin(a))*.045*suave(.9,1,v)-.03*suave(.95,.9,v)*suave(.8,.95,v),Math.cos(a)*(R*.84+d)+.004];},(u,v)=>{const a=u*TAU,h=1-v,k=.86+.22*pli(a+h*1.1,9,.4)-(v>.95?.15:0);return [k,k,k];});
  // sinus: el gran pliegue que cruza el pecho del hombro izquierdo a la cadera derecha
  const si=(u,v,d)=>{const t=u,q=Math.sin(t*Math.PI),x=mez(.2,-.27,t),y=mez(.115-v*.02,-.16-v*.3,Math.pow(t,1.15))-q*(.02+v*.23),o=Math.sin(v*TAU*4.5+t*1.5)*(.006+.014*q);return [x,y,mez(.05,.03,t)+q*(.185+v*.035)+o-d];};
  g.sup(30,26,(u,v)=>si(1-u,1-v,0),(u,v)=>{const s=.86+.2*Math.sin((1-v)*TAU*4.5+(1-u)*1.5);return [s,s,s];});g.sup(16,8,(u,v)=>si(u,1-v,.012),()=>[.6,.58,.55]);
  g.bola(.17,.055,-.01,.1,.06,.125,[.95,.95,.95],16,12,8);for(let k=0;k<3;k++)g.sup(5,8,(u,v)=>[.15+u*.045+k*.03,-.62+v*.68,-.17-Math.sin(u*Math.PI)*.03],(u)=>{const s=.75+.3*Math.sin(u*Math.PI);return [s,s,s];});
}
function geoPierna(g){g.sup(12,9,(u,v)=>{const a=u*TAU,y=-.41+v*.41,r=mez(.034,.054,suave(0,.75,v))+.011*gau(v,.66,.17)*(Math.cos(a)<0?1.25:.25);return [Math.sin(a)*r*.95,y,Math.cos(a)*r-.004];});g.bola(0,.004,.008,.053,.055,.056,[1.02,.98,.96],16,8,6);
  const cu=C('#6a4428'),su=C('#3f2614');g.bola(0,-.432,.045,.037,.028,.105,[1.02,.97,.95],16,9,6);g.caja(0,-.468,.045,.088,.018,.235,16,su);for(const [y,z,l] of [[-.44,.02,.055],[-.435,.065,.05],[-.445,.1,.045]])g.bola(0,y+.012,z,l*.8,.023,.0095,cu,16,8,5);for(let k=0;k<4;k++)g.sup(12,1,(u,v)=>{const a=u*TAU,r=.0405+k*.0018;return [Math.sin(a)*r,-.4+k*.042+v*.013,Math.cos(a)*r-.004];},()=>cu);}
function geoPaloma(g){g.bola(0,.09,0,.05,.05,.1,C('#8f96a0'),16,8,6);g.bola(0,.16,.085,.03,.034,.034,C('#5f6f7a'),16,7,5);g.caja(0,.152,.115,.012,.01,.03,16,C('#d8a060'));g.caja(0,.09,-.13,.06,.012,.1,16,C('#6a7078'));for(const q of [-1,1])g.caja(q*.018,0,.01,.008,.05,.008,16,C('#c86a50'));}
function geoAla(g){for(const s of [1,-1])g.quad(...(s>0?[[0,0,-.06],[0,0,.06],[.17,0,.01],[.15,0,-.07]]:[[0,-.002,.06],[0,-.002,-.06],[.15,-.002,-.07],[.17,-.002,.01]]),16,C('#aab0b8'),C('#5a6068'));}
function geoCinto(g){g.sup(30,3,(u,v)=>{const a=u*TAU,r=v>.01&&v<.99?.009:0;return [Math.sin(a)*(.189+r),-.02+v*.062,Math.cos(a)*(.149+r)+.006];});g.sup(12,4,(u,v)=>{const a=u*TAU,q=v*TAU;return [Math.sin(a)*(.027+Math.cos(q)*.006),.011+Math.cos(a)*(.027+Math.cos(q)*.006),.17+Math.sin(q)*-.006];},()=>[1.9,1.9,1.6]);g.caja(.03,-.13,.163,.034,.14,.012,16,[.9,.9,.9]);}
function geoEscudo(g){const R=.37,f=(u,v)=>{const a=u*TAU,r=R*v;return [Math.sin(a)*r,Math.cos(a)*r*-1,.075*(1-v*v)+(v>.93?.012:0)];};
  g.sup(32,10,(u,v)=>f(u,v),(u,v)=>{if(v>.92)return [1.5,1.25,.7];if(v>.8&&v<.86)return [1.7,1.45,.95];const k=(.86+.18*Math.sin(u*40)*Math.sin(v*23))*(v<.35?.85:1);return Math.abs(Math.sin(u*TAU*2))>.86&&v>.34&&v<.74?[k*1.9,k*1.6,k*1.1]:[k,k,k];});
  g.sup(32,3,(u,v)=>{const p=f(1-u,v);return [p[0],p[1],p[2]-.014];},()=>C('#6a4a2c'));g.bola(0,0,.08,.095,.095,.06,C('#c9a24a'),16,12,8);}
function geoPublico(g){g.sup(12,5,(u,v)=>{const a=u*TAU,r=mez(.19,v>.85?.1:.2,suave(.7,1,v));return [Math.sin(a)*r,v*.52,Math.cos(a)*r*.72+.015*pli(a,6,1)*(1-v)];},(u,v)=>{const k=.8+.25*pli(u*TAU,6,1);return [k,k,k];});
  for(const s of [-1,1]){g.bola(s*.09,.05,.2,.085,.085,.24,[.9,.9,.9],16,7,5);g.bola(s*.09,-.17,.4,.05,.24,.055,C('#c98d68'),16,6,5);g.bola(s*.23,.62,.05,.055,.2,.06,[1,1,1],16,6,5);g.bola(s*.25,.86,.09,.035,.13,.035,C('#c98d68'),16,6,5);}
  g.bola(0,.62,0,.05,.1,.05,C('#c08058'),16,6,4);g.bola(0,.75,.01,.083,.115,.1,C('#d09a74'),16,9,7);g.bola(0,.745,.11,.014,.02,.02,C('#c08a64'),16,5,4);g.bola(0,.79,-.015,.092,.092,.105,C('#3a2416'),16,9,6);}
