// ===== Cuerpos con esqueleto: una malla por tipo, muchas figuras en cada llamada =====
// Cada figura ocupa una fila de una textura: 13 huesos (3 puntos cada uno), 7 colores y 1 de gestos.
const MOD_OK=typeof MOD!=='undefined'&&typeof WebGL2RenderingContext!=='undefined'&&!/[?&]clasico/.test(location.search);
const HN=14,HW=52,HF=160,CM={cu:{},ca:{},pe:{},le:{}};let hTex,hDat,hFila=0,uHue={value:null};
const _bin={};function trozo(d){if(!_bin.b){const s=atob(MOD_B),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);_bin.b=b.buffer;}return new ({s:Int16Array,u:Uint16Array,b:Int8Array,B:Uint8Array}[d[2]])(_bin.b,d[0],d[1]);}
const aF=(d,k)=>{const a=trozo(d),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]*k;return f;};
const SK_CAB=`uniform highp sampler2D tH;attribute float fila;attribute vec4 bi,bw;attribute vec3 tin;attribute float mat;varying vec3 vTi;varying vec3 vCo;varying vec3 vO;flat varying float vMa;varying float vPa;flat varying vec4 vFr;
vec4 hq(int i){return texelFetch(tH,ivec2(i,int(fila+.5)),0);}
mat4 hue(){mat4 s=mat4(0.);float t=0.;for(int k=0;k<4;k++){float w=bw[k];if(w<=0.)continue;t+=w;int b=int(bi[k]+.5)*3;vec4 x=hq(b),y=hq(b+1),z=hq(b+2);s+=w*mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.);}return s*(1./t);}
`,SK_SUE=`uniform highp sampler2D tH;attribute float fila;attribute vec4 bi,bw;
vec4 hq(int i){return texelFetch(tH,ivec2(i,int(fila+.5)),0);}
mat4 hue(){mat4 s=mat4(0.);float t=0.;for(int k=0;k<4;k++){float w=bw[k];if(w<=0.)continue;t+=w;int b=int(bi[k]+.5)*3;vec4 x=hq(b),y=hq(b+1),z=hq(b+2);s+=w*mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.);}return s*(1./t);}
`;
function matCuerpo(map){
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,map:map||null});
  m.onBeforeCompile=q=>{q.uniforms.tH=uHue;q.uniforms.borde=Grupo.borde;q.uniforms.bcol=Grupo.bcol;
    q.vertexShader=SK_CAB+q.vertexShader.replace('#include <beginnormal_vertex>','mat4 HU=hue();vec3 objectNormal=mat3(HU)*normal;').replace('#include <begin_vertex>',`vec3 pp=position;vO=position;vMa=mat;vec4 ge=hq(${HN*3+8});vPa=ge.y;vFr=vec4(hq(${HN*3+9}).rgb,ge.z);
      ${map?'pp.y-=tin.g*ge.x*.0125;pp.z-=tin.g*ge.x*.004;vTi=mat<.5?hq('+HN*3+').rgb*1.1:ge.y>.5?hq('+HN*3+').rgb*.68:vec3(1.);vCo=vec3(1.);':'vTi=hq('+HN*3+'+int(mat+.5)).rgb;vCo=tin;'}
      vec3 transformed=(HU*vec4(pp,1.)).xyz;`);
    q.fragmentShader=`uniform float borde;uniform vec3 bcol;varying vec3 vTi;varying vec3 vCo;varying vec3 vO;flat varying float vMa;varying float vPa;flat varying vec4 vFr;uniform highp sampler2D tH;
float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float rn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+q.fragmentShader.replace('#include <color_fragment>',map?'if(vMa>.5&&vPa>.5)diffuseColor.rgb=vTi;else diffuseColor.rgb*=vTi;':`
      vec3 cb=vTi*vCo;float rs=1.;
      if(vMa>.5&&vMa<1.5||vMa>4.5){cb=(vMa>4.5&&vMa<5.5&&vFr.a>.5&&vCo.g<.42?vFr.rgb:vTi)*vCo.r;
        if(vMa>5.5&&vMa<6.5){vec3 r=vec3(atan(vO.x,vO.z)*34.,vO.y*118.,0.);r.x+=mod(floor(r.y),2.)*.5;vec2 c=fract(r.xy)-.5;float an=abs(length(c*vec2(1.,1.1))-.36),pw=fwidth(r.y);float k=mix(mix(1.25,.38,smoothstep(.05,.2,an)),.78,smoothstep(.35,.9,pw));cb*=k;}
        else{float pn=rn(vO*vec3(20.,7.,20.))*.6+rn(vO*60.)*.4;float d=length(fwidth(vO));float tr=mix(.5+.25*sin(vO.y*2600.)+.25*sin((vO.x+vO.z)*2600.),.5,smoothstep(.0006,.0022,d));cb*=(.84+.28*pn)*(.9+.2*tr);}
        cb*=1.-.28*smoothstep(.10,.06,vCo.g)*smoothstep(.02,.06,vCo.g);
        }
      if(vMa>1.5&&vMa<2.5)cb*=.8+.4*rn(vO*90.);
      if(vMa>2.5&&vMa<3.5)cb*=.86+.28*rn(vO*vec3(160.,40.,160.));
      diffuseColor.rgb*=cb;`).replace('#include <opaque_fragment>','float rb=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.8);outgoingLight+=bcol*rb*borde*(.16+diffuseColor.rgb*.9);\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'cuerpo'+(map?1:0);return m;
}
let matSombra;
class Cuerpos{
  constructor(d,mat,max){const g=new T.InstancedBufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k));
    A('position',d.p,3);A('normal',d.n,3);A('bi',d.i,4);A('bw',d.w,4);A('mat',d.m,1);A('tin',d.c,3);if(d.uv)A('uv',d.uv,2);g.setIndex(new T.BufferAttribute(d.t,1));
    this.f=new T.InstancedBufferAttribute(new Float32Array(max),1);this.f.setUsage(T.DynamicDrawUsage);g.setAttribute('fila',this.f);g.instanceCount=0;this.g=g;this.k=0;this.max=max;
    const m=this.m=new T.Mesh(g,mat);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=false;m.customDepthMaterial=matSombra;escena.add(m);}
  pon(f){if(this.k<this.max)this.f.array[this.k++]=f;}
  fin(){this.g.instanceCount=this.k;this.m.visible=this.k>0;if(this.k)this.f.needsUpdate=true;this.k=0;}
}
const leeMalla=d=>({p:aF(d.p,1/14000),n:aF(d.n,1/127),c:aF(d.c,1/255),m:aF(d.m,1),i:aF(d.i,1),w:aF(d.w,1/255),t:trozo(d.t)});
function normalesDe(p,t){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(t,1));g.computeVertexNormals();return g.attributes.normal.array;}
const JE={}; // por tipo de cuerpo: articulaciones e inversas de reposo
function creaModelos(movil){
  if(!MOD_OK)return;hDat=new Float32Array(HW*HF*4);hTex=new T.DataTexture(hDat,HW,HF,T.RGBAFormat,T.FloatType);hTex.minFilter=hTex.magFilter=T.NearestFilter;hTex.needsUpdate=true;uHue.value=hTex;
  matSombra=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});matSombra.onBeforeCompile=q=>{q.uniforms.tH=uHue;q.vertexShader=SK_SUE+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(hue()*vec4(position,1.)).xyz;');};
  const mt=matCuerpo(null),N=movil?16:34,F=movil?70:110;CM.mt=mt;
  for(const k in MOD.cu)CM.cu[k]=new Cuerpos(leeMalla(MOD.cu[k]),mt,/1$/.test(k)?F:N);for(const k in MOD.le)CM.le[k]=new Cuerpos(leeMalla(MOD.le[k]),mt,F);
  // cabezas de cerca
  const b=MOD.cab,bp=aF(b.p,1/14000),uv=aF(b.uv,1/65535),ma=aF(b.man,1/255),bi=aF(b.i,1).map(x=>x===1?13:x),bw=aF(b.w,1/255),bt=trozo(b.t),nv=bp.length/3,op=aF(MOD.ojo.p,1/127),ou=aF(MOD.ojo.uv,1/65535),ot=trozo(MOD.ojo.t),no=op.length/3;CM.base=bp;
  const pos=CM.pos={};for(const k in MOD.ca){const c=MOD.ca[k],d=aF(c.d,c.s/127),p=pos[k]=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)p[i]=bp[i]+d[i];}
  CM.cabeza=k=>{if(CM.ca[k])return CM.ca[k];const c=MOD.ca[k],p=pos[k],n=normalesDe(p,bt),tv=nv+no*2+8,o={p:new Float32Array(tv*3),n:new Float32Array(tv*3),c:new Float32Array(tv*3),m:new Float32Array(tv),i:new Float32Array(tv*4),w:new Float32Array(tv*4),uv:new Float32Array(tv*2),t:new Uint16Array(bt.length+ot.length*2+18)};
    o.p.set(p);o.n.set(n);o.uv.set(uv);o.i.set(bi);o.w.set(bw);o.t.set(bt);for(let i=0;i<nv;i++)o.c[i*3+1]=ma[i];let q=nv,t=bt.length;
    for(const s of [1,-1]){for(let i=0;i<no;i++){const j=q+i;o.p[j*3]=op[i*3]*c.R+c.ojo[0]*s;o.p[j*3+1]=op[i*3+1]*c.R+c.ojo[1];o.p[j*3+2]=op[i*3+2]*c.R+c.ojo[2];o.n.set(op.subarray(i*3,i*3+3),j*3);o.uv[j*2]=ou[i*2];o.uv[j*2+1]=ou[i*2+1];o.m[j]=1;o.i[j*4]=2;o.w[j*4]=1;}for(let i=0;i<ot.length;i++)o.t[t++]=ot[i]+q;q+=no;}
    for(let i=0;i<8;i++){const a=i/8*TAU;o.p.set([c.boca[0]+Math.sin(a)*.019,c.boca[1]-.004+Math.cos(a)*.009,c.boca[2]-.011-Math.abs(Math.sin(a))*.008],(q+i)*3);o.n[(q+i)*3+2]=1;o.uv[(q+i)*2]=o.uv[(q+i)*2+1]=.0675;o.m[q+i]=0;o.i[(q+i)*4]=2;o.w[(q+i)*4]=1;if(i>1){o.t[t++]=q;o.t[t++]=q+i;o.t[t++]=q+i-1;}}
    const im=new Image(),tx=new T.Texture(im);tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;im.onload=()=>{tx.needsUpdate=true;};im.src='data:image/webp;base64,'+MOD_TX[k];
    return CM.ca[k]=new Cuerpos(o,matCuerpo(tx),/^[hm]\d$/.test(k)?N:3);};
  for(const k in MOD.ca)CM.cabeza(k);
  // peinado ajustado a cada cráneo
  const PL={};CM.pelo=(e,c)=>{if(!MOD.pe[e])e=MOD.ca[c]&&/^(m\d|nevia|prisca|fulvia|hort)/.test(c)?'mono':'corto';const k=e+'_'+c;if(CM.pe[k])return CM.pe[k];const d=MOD.pe[e];let L=PL[e];
    if(!L){const p=aF(d.p,1/14000),n=aF(d.n,1/127),v=p.length/3,c1=trozo(d.c),cc=new Float32Array(v*3),i4=new Float32Array(v*4),w4=new Float32Array(v*4),b0=pos[d.b],ve=new Uint16Array(v*3);
      const ci=[];for(let j=0;j<nv;j++)if(b0[j*3+1]>.02)ci.push(j);
      for(let i=0;i<v;i++){cc[i*3]=cc[i*3+1]=cc[i*3+2]=c1[i]/170;i4[i*4]=2;w4[i*4]=1;const x=p[i*3],y=p[i*3+1],z=p[i*3+2];let a=9,b=9,c=9,ja=0,jb=0,jc=0;for(const j of ci){const X=b0[j*3]-x,Y=b0[j*3+1]-y,Z=b0[j*3+2]-z,q=X*X+Y*Y+Z*Z;if(q<a){c=b;jc=jb;b=a;jb=ja;a=q;ja=j;}else if(q<b){c=b;jc=jb;b=q;jb=j;}else if(q<c){c=q;jc=j;}}ve[i*3]=ja;ve[i*3+1]=jb;ve[i*3+2]=jc;}
      L=PL[e]={p,n,v,c:cc,i:i4,w:w4,m:new Float32Array(v).fill(3),t:trozo(d.t),ve,b0};}
    const p=new Float32Array(L.p),P=pos[c];for(let i=0;i<L.v;i++)for(let x=0;x<3;x++){let s=0;for(let q=0;q<3;q++){const j=L.ve[i*3+q]*3+x;s+=P[j]-L.b0[j];}p[i*3+x]+=s/3;}
    return CM.pe[k]=new Cuerpos({...L,p},mt,/^[hm]\d$/.test(c)?N:3);};
  // esqueletos
  const Y=new T.Vector3(0,-1,0),D=new T.Vector3(),Q=new T.Quaternion();
  for(const t in MOD.E){const E=MOD.E[t],o=JE[t]={E,inv:[]},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],bind=(j,h)=>{const m=new T.Matrix4();if(h){D.set(...sub(h,j)).normalize();Q.setFromUnitVectors(Y,D);m.makeRotationFromQuaternion(Q);}m.setPosition(...j);return m.invert();};
    o.inv=[bind(E.pelvis),bind(E.torso),bind(E.cabeza),bind(E.brI,E.anI),bind(E.brD,E.anD),bind(E.anI,E.manoI),bind(E.anD,E.manoD),bind(E.muI,E.piI),bind(E.muD,E.piD),bind(E.piI,E.pieI),bind(E.piD,E.pieD)];
    const le=(a,b)=>Math.hypot(...sub(a,b));o.hip=E.pelvis[1]+.014;o.hb=[sub(E.brI,E.torso),sub(E.brD,E.torso)];o.hc=sub(E.cabeza,E.torso);o.hm=[sub(E.muI,E.pelvis),sub(E.muD,E.pelvis)];o.lb=le(E.brI,E.anI);o.la=le(E.anI,E.manoI);o.lm=le(E.muI,E.piI);}
  const H=MOD.E.tunica;JE.manto=[new T.Matrix4().makeTranslation(-H.torso[0],-H.torso[1],-H.torso[2]),new T.Matrix4().makeTranslation(0,-H.torso[1]-.46,-H.torso[2])];
  escena.remove(PZ.publico.m);delete PZ.publico;MOD.pu.forEach((par,i)=>par.forEach((d,q)=>{const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(aF(d.p,1/14000),3));e.setAttribute('normal',new T.BufferAttribute(aF(d.n,1/127),3));e.setAttribute('color',new T.BufferAttribute(aF(d.c,1/255),3));e.setIndex(new T.BufferAttribute(trozo(d.t),1));PZ['pu'+i+(q?'p':'r')]=new Grupo(e,movil?180:300);}));
  PZ.cascoM=new Grupo(pz(geoCascoM),50);PZ.espada=new Grupo(pz(g=>geoHoja(g,.50,.0265)),50);PZ.lanza=new Grupo(pz(geoLanza),50);PZ.punal=new Grupo(pz(g=>geoHoja(g,.23,.022)),50);
}
// Gladio y puñal: hoja de doble filo con nervio, guarda de madera, puño de hueso y pomo
function geoHoja(g,l,an){const W=v=>v>.78?an*Math.sqrt(Math.max(0,1-Math.pow((v-.78)/.22,1.6))):an*(1-.12*Math.sin(v/.78*Math.PI)),G_=.0062;
  for(const s of [1,-1])g.sup(4,16,(u,v)=>{const t=(u*2-1)*s,w=W(v);return [s*G_*(1-Math.abs(t))*Math.min(1,w/an*1.4),-t*w,.055+v*l];},(u)=>{const k=Math.abs(u-.5)>.4?1.05:Math.abs(u-.5)<.1?.9:.68;return [k*.74,k*.78,k*.82];});
  const el=(z0,z1,rx,ry,c,ab=.0)=>g.sup(14,6,(u,v)=>{const a=-u*TAU,r=Math.pow(Math.sin(Math.PI*v),.5);return [Math.sin(a)*rx*r,Math.cos(a)*ry*r,mez(z0,z1,v)];},()=>c);
  el(.035,.066,.021,an*1.55,[.24,.13,.06]);el(-.098,-.050,.021,.025,[.24,.13,.06]);
  g.sup(12,20,(u,v)=>{const a=-u*TAU,r=.0135+.0022*Math.sin(v*Math.PI*8);return [Math.sin(a)*r,Math.cos(a)*r*1.12,mez(-.056,.042,v)];},(u,v)=>{const k=.85+.15*Math.sin(v*Math.PI*8);return [.66*k,.56*k,.38*k];});}
function geoLanza(g){const L=1.45,el=(z0,z1,r0,r1,c,n=8)=>g.sup(n,2,(u,v)=>{const a=-u*TAU,r=mez(r0,r1,v);return [Math.sin(a)*r,Math.cos(a)*r,mez(z0,z1,v)];},()=>c);
  el(-.75,L-.25,.0125,.0115,[.34,.20,.10]);el(-.84,-.74,.004,.014,[.34,.34,.35]);el(L-.30,L-.18,.0155,.010,[.36,.36,.38]);
  for(const s of [1,-1])g.sup(4,10,(u,v)=>{const t=(u*2-1)*s,w=.030*Math.pow(Math.sin(Math.PI*Math.min(1,.16+v*.84)),.8);return [s*.006*(1-Math.abs(t))*Math.min(1,w/.02),-t*w,L-.20+v*.24];},u=>{const k=Math.abs(u-.5)<.15?.92:.7;return [k*.72,k*.75,k*.8];});}
// Casco de tipo Montefortino: calota de bronce, guardanuca, carrilleras y botón con crin
function geoCascoM(g){const cy=.118,cz=.024,f=(u,v,e=0)=>{const a=u*TAU,c=Math.cos(a),s=Math.sin(a),b=v*Math.PI/2,lo=c>0?.022:-.03*(-c);const y=lo+(cy+.120-lo)*Math.sin(b),r=Math.pow(Math.cos(b),.62);return [s*(.0885+e)*r,y+e*Math.sin(b),cz+c*(.110+e)*r];};
  g.sup(36,12,(u,v)=>f(u,v),(u,v)=>{const k=v<.07?.7:v<.14?1.15:.92+.1*Math.sin(u*40)*Math.sin(v*30);return [k,k,k];});g.sup(24,6,(u,v)=>f(1-u,v,-.006),()=>[.35,.3,.25]);
  g.sup(36,2,(u,v)=>{const a=u*TAU,p=f(u,0),n=Math.max(0,-Math.cos(a)),d=.008+.045*n*n;return [p[0]+Math.sin(a)*d*v,p[1]+.004-v*(.004+.026*n),p[2]+Math.cos(a)*d*v];},()=>[1.1,1.1,1.1]);g.sup(36,2,(u,v)=>{const a=-u*TAU,p=f(1-u,0),n=Math.max(0,-Math.cos(a)),d=.008+.045*n*n;return [p[0]+Math.sin(a)*d*v,p[1]-.002-v*(.004+.026*n),p[2]+Math.cos(a)*d*v];},()=>[.6,.6,.6]);
  for(const s of [-1,1])for(const l of [0,1])g.sup(6,8,(u,v)=>{const w=l===(s>0?0:1)?u:1-u,h=1-v,an=.030*(1-.35*Math.pow(Math.abs(h-.45)*1.8,2));return [s*(.0885-h*h*.016-Math.abs(w-.5)*.004-(l?0:.003)),.115-h*.108,cz+.030+h*.022+(w-.5)*2*an];},(u,v)=>{const k=(u<.1||u>.9||v<.08)?1.2:l?.5:.95;return [k,k,k];});
  g.cil(0,cy+.115,cz,.016,.010,.022,8,16,BL,true);g.sup(14,9,(u,v)=>{const a=u*TAU,r=.020*Math.pow(Math.sin(Math.PI*Math.min(1,v*.93+.07)),.6)*(1+.16*Math.sin(a*6));return [Math.sin(a)*r,cy+.138+Math.sin(v*Math.PI*.62)*.075,cz-.006-v*v*.125+Math.cos(a)*r];},(u,v)=>{const k=.5+.5*Math.sin(u*TAU*6);return [.20+.06*k,.11+.04*k,.07+.03*k];});
}
const _ms=Array.from({length:HN},()=>new T.Matrix4()),_mw=new T.Matrix4(),MQ=new T.Matrix4();
function fila3(f,b,m,inv){if(inv)m=_mw.multiplyMatrices(m,inv);const e=m.elements,o=f*HW*4+b*12;const d=hDat;d[o]=e[0];d[o+1]=e[4];d[o+2]=e[8];d[o+3]=e[12];d[o+4]=e[1];d[o+5]=e[5];d[o+6]=e[9];d[o+7]=e[13];d[o+8]=e[2];d[o+9]=e[6];d[o+10]=e[10];d[o+11]=e[14];}
const CU_=[.36,.20,.11],BLA=[1,1,1];
function tinte(f,i,c){const o=(f*HW+HN*3+i)*4;hDat[o]=c[0];hDat[o+1]=c[1];hDat[o+2]=c[2];hDat[o+3]=1;}
const osc8=c=>[c[0]*.8,c[1]*.8,c[2]*.79];
const ESTM=['mono','trenzas'],ESTH=['corto','flequillo','rizado','entradas','calvo','corto','flequillo'];
function dibujaHumano(h,dt){
  if(!MOD_OK)return dibujaHumanoV(h,dt);if(hFila>=HF)return;
  const dc=Math.hypot(h.x-camara.position.x,h.z-camara.position.z,h.y-camara.position.y+1.5),cer=dc<(TACTIL?8:15)&&ajustes.cal>0||dc<4;
  const o=poseDe(h),p=h.p,r=1-Math.exp(-dt*(h.st==='atk'||h.st==='rueda'?26:h.st==='ko'?11:13));for(let i=0;i<NP;i++)p[i]+=(o[i]-p[i])*r;if(h.st==='rueda')p[1]=o[1];
  const L=h.look,s=L.esc||1,f=hFila++,muj=L.larga||L.mono,ti=L.toga?'toga':L.malla?'malla':muj?'mujer':'tunica',J_=JE[ti],I=J_.inv;
  if(!L.cara)L.cara=muj?['m0','m1'][h.id%2]:['h0','h1','h2'][h.id%3];if(!L.pei)L.pei=muj?ESTM[h.id%2]:ESTH[h.id%7];
  hijo(MR,IDN,h.x,h.y+(p[0]+J_.hip)*s,h.z,p[1],h.yaw,p[2],s);fila3(f,0,MR,I[0]);
  for(const q of [0,1]){const a=q?13:11,m=J_.hm[q];hijo(MA,MR,m[0],m[1],m[2],p[a],0,(q?-1:1)*(p[16]+.035));fila3(f,7+q,MA,I[7+q]);hijo(MB,MA,0,-J_.lm,0,p[a+1]);fila3(f,9+q,MB,I[9+q]);}
  hijo(MT,MR,0,.03,0,p[3],p[4],0);fila3(f,1,MT,I[1]);
  if(L.manto){const vm=h.vel||0,ob=lim(vm*.075,0,.62)+(h.vy?lim(-h.vy*.09,-.2,.9):0)+Math.sin(h.reloj*(3+vm*1.3)+1)*(.018+lim(vm*.012,0,.075));h.mo=mez(h.mo||0,ob,1-Math.exp(-6*dt));const k=muj?.93:1;hijo(MA,MT,0,muj?.0:0,0,0,0,0,k);fila3(f,12,MA,JE.manto[0]);hijo(MA,MT,0,.46*k,0,h.st==='ko'?.05:Math.max(-.06,-p[3]*.75+h.mo),0,Math.sin(h.fase)*.035*Math.min(1,vm/3),k);fila3(f,11,MA,JE.manto[1]);}
  hijo(MC,MT,J_.hc[0],J_.hc[1],J_.hc[2],p[15],h.cabY||0,0,1.07);fila3(f,2,MC);hijo(MA,MT,J_.hc[0],J_.hc[1],J_.hc[2],0,0,0,.99);fila3(f,13,MA);
  tinte(f,0,L.piel);tinte(f,1,L.toga?osc8(L.tela):L.tela);tinte(f,2,L.cinto||CU_);tinte(f,3,L.pelo);tinte(f,4,BLA);tinte(f,5,L.toga?osc8(L.toga):L.malla||L.tela);tinte(f,6,L.malla||L.tela);tinte(f,7,L.manto||L.tela);
  let bo=0;if(h.pose==='hablar'||h.pose==='sermon'){bo=Math.abs(Math.sin(h.reloj*11)*Math.sin(h.reloj*4.3+1));if(bo<.1)bo=0;}const g=(f*HW+HN*3+8)*4;hDat[g]=bo;hDat[g+1]=h.st==='ko'||(h.reloj*1+h.sem*3)%3.4<.13?1:0;hDat[g+2]=L.franja?1:0;
  if(L.franja){const q=(f*HW+HN*3+9)*4;hDat[q]=L.franja[0];hDat[q+1]=L.franja[1];hDat[q+2]=L.franja[2];}
  CM.cu[ti+(cer?0:1)].pon(f);if(L.manto)CM.cu.manto.pon(f);
  if(cer){CM.cabeza(L.cara).pon(f);if(!L.casco)CM.pelo(L.pei,L.cara).pon(f);}else CM.le[muj?'mono':L.pei==='calvo'&&!L.casco?'calvo':'corto'].pon(f);
  if(L.casco)PZ.cascoM.pon(MC,L.casco);
  for(const q of [0,1]){const a=q?8:5,m=J_.hb[q];hijo(MA,MT,m[0],m[1],m[2],p[a],0,p[a+1]+(q?-.13:.13));fila3(f,3+q,MA,I[3+q]);hijo(MB,MA,0,-J_.lb,0,p[a+2],0,0);fila3(f,5+q,MB,I[5+q]);
    if(q&&h.arma&&PZ[h.arma]&&!(modo==='dialogo'&&h===J)){{let w=p[17],wz=-.22;if(h.arma==='lanza'){h.lz=mez(h.lz??-1.4,h.combate>0||h.st==='atk'?1.35:-1.4,1-Math.exp(-8*dt));w=h.st==='ko'?0:h.lz;wz=-.1;}hijo(MP,MB,-.01,-J_.la,.0,w,wz);}PZ[h.arma].pon(MP,BL);if(h.arma==='antorcha'&&h.st!=='ko'){MP.multiply(MX.makeTranslation(0,0,.55));fuego(MP.elements[12],MP.elements[13],MP.elements[14],.55);}}
    if(!q){if(h.escudo){hijo(MP,MB,.055,-.16,.02,0,.9);PZ.escudo.pon(MP,L.esc_col||BL);}else if(h.carga==='rollo'){hijo(MP,MB,0,-J_.la,.0);PZ.rollo.pon(MP,BL);}}}
  if(h.carga==='anfora'){hijo(MA,MT,.22,.76,-.02,0,0,-.5);PZ.anfora.pon(MA,BL);}else if(h.carga==='cesta'){hijo(MA,MT,0,.12,.38);PZ.cesta.pon(MA,BL);}
}
const PIELP=PIEL.map(c=>C(c)).map(c=>[c[0],c[1],c[2]]);
function ponPublico(m,c,f){if(!MOD_OK){PZ.publico.pon(m,c);return;}const k=Math.floor(Math.abs(f)*977)%7,i=k<3?0:k<5?1:2;PZ['pu'+i+'r'].pon(m,c);PZ['pu'+i+'p'].pon(m,PIELP[Math.floor(Math.abs(f)*331)%PIELP.length]);}
function finCuerpos(){if(!MOD_OK)return;for(const g of ['cu','ca','pe','le'])for(const k in CM[g])CM[g][k].fin();hTex.needsUpdate=true;hFila=0;}
