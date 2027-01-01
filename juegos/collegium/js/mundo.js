// ===== Mundo: texturas, relieve, edificios y colisiones =====
const T = THREE, TAU_ = Math.PI*2, N = 144, PASO = 2*(LIM+5)/N, L0 = LIM+5;
let semilla = 58;
const az = () => { semilla = (semilla*1664525+1013904223)>>>0; return semilla/4294967296; };
const aze = (a,b)=>a+az()*(b-a), elige = a=>a[Math.floor(az()*a.length)];
const lim = (v,a,b)=>v<a?a:v>b?b:v, mez=(a,b,t)=>a+(b-a)*t;
const suave = (a,b,v)=>{v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const dist = (a,b,c,d)=>Math.hypot(a-c,b-d);
function dSeg(x,z,a,b){const vx=b[0]-a[0],vz=b[1]-a[1];const t=lim(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz),0,1);return Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t);}
function dPoli(x,z,p){let m=1e9;for(let i=0;i<p.length-1;i++)m=Math.min(m,dSeg(x,z,p[i],p[i+1]));return m;}
function dentro(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;}
const anchoRio = z=>17+13*Math.exp(-Math.pow((z-48)/34,2));

function alturaBruta(x,z){
  let h=0;
  for(const c of COLINAS){const r=Math.hypot((x-c.x)/c.rx,(z-c.z)/c.rz);if(r<1.35)h=Math.max(h,c.h*suave(1.35,.74,r));}
  const d=dPoli(x,z,RIO),w=anchoRio(z);
  if(d<w+9)h=mez(-6.5,h,suave(w-3,w+6,d));
  const ri=Math.hypot((x-ISLA.x)/ISLA.rx,(z-ISLA.z)/ISLA.rz);
  if(ri<1.7)h=Math.max(h,mez(0,-6.5,suave(1.05,1.6,ri)));
  return h;
}
const REJ=new Float32Array((N+1)*(N+1));
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)REJ[j*(N+1)+i]=alturaBruta(i*PASO-L0,j*PASO-L0);
function H(x,z){
  const u=lim((x+L0)/PASO,0,N-.001),v=lim((z+L0)/PASO,0,N-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*(N+1)+i;
  const h00=REJ[k],h10=REJ[k+1],h01=REJ[k+N+1],h11=REJ[k+N+2];
  return a+b<1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b);
}

// ---------- Colisiones: cajas giradas en una rejilla ----------
const CAJAS=[],REJC=new Map(),TC=12;
const clave=(i,j)=>i*1000+j;
function caja(x,z,hw,hd,r,y0,y1,ex){
  const b=Object.assign({x,z,hw,hd,c:Math.cos(r),s:Math.sin(r),r,y0,y1,sub:0,m:0},ex);CAJAS.push(b);
  const R=Math.hypot(hw,hd)+1;
  for(let i=Math.floor((x-R)/TC);i<=Math.floor((x+R)/TC);i++)for(let j=Math.floor((z-R)/TC);j<=Math.floor((z+R)/TC);j++){const k=clave(i,j);let l=REJC.get(k);if(!l)REJC.set(k,l=[]);l.push(b);}
  return b;
}
const VACIO=[];
const cerca=(x,z)=>REJC.get(clave(Math.floor(x/TC),Math.floor(z/TC)))||VACIO;
function techo(b,lx,lz){
  if(b.rampa)return b.y0+(b.y1-b.y0)*lim((b.hd-lz)/(2*b.hd),0,1);
  if(b.sub)return b.y1+b.sub*(b.eje?1-Math.abs(lx)/b.hw:1-Math.abs(lz)/b.hd);
  return b.y1;
}
let cajaSuelo=null;
function suelo(x,z,y){
  let g=H(x,z);cajaSuelo=null;
  for(const b of cerca(x,z)){
    const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<=b.hw&&Math.abs(lz)<=b.hd){const t=techo(b,lx,lz);if(y>=t-.7&&t>g){g=t;cajaSuelo=b;}}
  }
  return g;
}
let choque=null;
function empuja(p,r,y){
  choque=null;
  for(let k=0;k<2;k++)for(const b of cerca(p.x,p.z)){
    if(y+1.7<b.y0)continue;
    const dx=p.x-b.x,dz=p.z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)>b.hw+r||Math.abs(lz)>b.hd+r)continue;
    const cx=lim(lx,-b.hw,b.hw),cz=lim(lz,-b.hd,b.hd);
    if(y>=techo(b,cx,cz)-.7)continue;
    let nx,nz;
    if(cx===lx&&cz===lz){const px=b.hw-Math.abs(lx),pz=b.hd-Math.abs(lz);if(px<pz){nx=Math.sign(lx||1)*(b.hw+r);nz=lz;}else{nx=lx;nz=Math.sign(lz||1)*(b.hd+r);}}
    else{const ex=lx-cx,ez=lz-cz,d=Math.hypot(ex,ez);if(d>=r)continue;nx=cx+ex/d*r;nz=cz+ez/d*r;}
    p.x=b.x+nx*b.c+nz*b.s;p.z=b.z-nx*b.s+nz*b.c;choque=b;
  }
}
function solido(x,y,z){
  if(y<H(x,z))return true;
  for(const b of cerca(x,z)){
    if(y<b.y0||y>b.y1+b.sub)continue;
    const dx=x-b.x,dz=z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<b.hw&&Math.abs(lz)<b.hd&&y<techo(b,lx,lz))return true;
  }
  return false;
}
function despejado(ax,az_,bx,bz){
  const d=dist(ax,az_,bx,bz),n=Math.ceil(d/1.2);
  for(let i=1;i<n;i++){const t=i/n,x=mez(ax,bx,t),z=mez(az_,bz,t);if(H(x,z)<AGUA+1)return false;if(solido(x,H(x,z)+1.1,z))return false;}
  return true;
}
function libre(x,z,r=.8){
  for(let k=0;k<200;k++){const a=k*2.4,d=.35*Math.sqrt(k)*2,p={x:x+Math.cos(a)*d,z:z+Math.sin(a)*d},q={x:p.x,z:p.z},y=H(p.x,p.z);empuja(p,r,y);if(Math.abs(p.x-q.x)+Math.abs(p.z-q.z)<.01&&y>AGUA+1.5)return p;}
  return {x,z};
}

// ---------- Texturas pintadas ----------
function lienzo(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ruidoC(g,x,y,w,h,n,cols,a,t=6){for(let i=0;i<n;i++){g.globalAlpha=Math.random()*a;g.fillStyle=cols[i%cols.length];const s=1+Math.random()*t;g.fillRect(x+Math.random()*(w-s),y+Math.random()*(h-s),s,s*(.4+Math.random()));}g.globalAlpha=1;}
let CEL=512,movilG=false;const COLS=4,FILS=8;
// Mapa pintado: suelo (tex), máscara de empedrado y plano para la interfaz
const M2=2048, aPix=(v,s)=>(v+L0)/(2*L0)*s;
const PLAZAS=[[8,0,58,20],[-18,-20,14,8],[-160,125,26,26],[-112,44,20,10],[-92,326,26,8],[-190,-65,30,20],[-182,-215,36,28],[-178,-268,40,8],[100,-95,13,11],[-207,-215,12,24]];
function pintaSuelo(modo){
  const S=modo==='mapa'?1024:modo==='mascara'?(movilG?1024:2048):(movilG?2048:4096),c=lienzo(S,S),g=c.getContext('2d'),k=S/(2*L0),P=(x,z)=>[aPix(x,S),aPix(z,S)];
  const lin=(p,w,col)=>{g.strokeStyle=col;g.lineWidth=w*k;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...P(...q)):g.moveTo(...P(...q)));g.stroke();};
  const pol=(p,col)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...P(...q)):g.moveTo(...P(...q)));g.fill();};
  const msk=modo==='mascara',mp=modo==='mapa';
  g.fillStyle=msk?'#0000ff':mp?'#b9a97c':'#a59a62';g.fillRect(0,0,S,S);
  if(!msk&&!mp){ruidoC(g,0,0,S,S,9000,['#8a8a50','#b8a86c','#8d8a4e','#c2b07a'],.22,S/50);}
  pol(MURALLA,msk?'#000':mp?'#d8c69a':'#c4ac84');
  if(!msk&&!mp){g.save();g.beginPath();MURALLA.forEach((q,i)=>i?g.lineTo(...P(...q)):g.moveTo(...P(...q)));g.clip();ruidoC(g,0,0,S,S,9000,['#a98f68','#d4bf98','#b59d76','#99835e'],.25,S/70);
    for(const b of COLINAS){g.globalAlpha=.4;g.fillStyle='#8f9152';g.beginPath();g.ellipse(...P(b.x,b.z),b.rx*1.2*k,b.rz*1.2*k,0,0,7);g.fill();g.globalAlpha=1;}g.restore();}
  if(msk)for(const b of COLINAS){g.fillStyle='#000090';g.beginPath();g.ellipse(...P(b.x,b.z),b.rx*1.2*k,b.rz*1.2*k,0,0,7);g.fill();}
  if(mp)for(const b of COLINAS){g.fillStyle='rgba(140,110,60,.25)';g.beginPath();g.ellipse(...P(b.x,b.z),b.rx*1.15*k,b.rz*1.15*k,0,0,7);g.fill();}
  // río
  if(!msk){for(let j=0;j<S;j+=2){const z=j/k-L0;let x=0;for(let i=0;i<RIO.length-1;i++)if(z>=RIO[i][1]&&z<=RIO[i+1][1])x=mez(RIO[i][0],RIO[i+1][0],(z-RIO[i][1])/(RIO[i+1][1]-RIO[i][1]));const w=anchoRio(z)+(mp?2:5);g.fillStyle=mp?'#5d8a99':'#6f6440';g.fillRect(aPix(x-w,S),j,2*w*k,2);}
    g.fillStyle=mp?'#d8c69a':'#b7a06f';g.beginPath();g.ellipse(...P(ISLA.x,ISLA.z),ISLA.rx*1.15*k,ISLA.rz*1.15*k,0,0,7);g.fill();}
  // arena del circo
  if(!msk){g.fillStyle=mp?'#e6d3a0':'#dcc38c';g.fillRect(...P(-112,196),226*k,38*k);}
  for(const v of VIAS)if(!mp){if(!msk)lin(v.p,v.w+6,'rgba(120,104,76,.35)');}for(const q of PLAZAS)if(msk){g.fillStyle='#00ff00';g.fillRect(...P(q[0]-q[2],q[1]-q[3]),q[2]*2*k,q[3]*2*k);}for(const v of VIAS)if(!mp)lin(v.p,v.w+2.6,msk?'#00ff00':'#b5a88c');
  for(const v of VIAS)lin(v.p,v.w-(mp?0:.4),msk?'#ff0000':mp?'#f3ead0':'#908c86');
  for(const q of PLAZAS){if(msk)continue;g.fillStyle=mp?'#f6eed8':'#c9bea6';g.fillRect(...P(q[0]-q[2],q[1]-q[3]),q[2]*2*k,q[3]*2*k);}
  if(mp){lin([...MURALLA],3,'#6b5636');}
  if(!msk&&!mp)ruidoC(g,0,0,S,S,14000,['#5e5238','#e6d8b4'],.12,S/200);
  return c;
}

// ---------- Constructor de geometría por trozos ----------
const _col=new T.Color(),cacheCol={};
function C(hex,f=1){const k=hex+f;if(cacheCol[k])return cacheCol[k];_col.set(hex);return cacheCol[k]=[_col.r*f,_col.g*f,_col.b*f];}
const mu3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
class GB{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.k=0;this.en(0,0,0,0);}
  en(x,y,z,r){this.x=x;this.y=y;this.z=z;this.co=Math.cos(r);this.si=Math.sin(r);return this;}
  vert(x,y,z,nx,ny,nz,u,v,col){this.p.push(this.x+x*this.co+z*this.si,this.y+y,this.z-x*this.si+z*this.co);this.n.push(nx*this.co+nz*this.si,ny,-nx*this.si+nz*this.co);this.u.push(u,v);this.c.push(col[0],col[1],col[2]);return this.k++;}
  uv(cell,u,v){if(cell>=100){cell-=100;u=1-u;}const m=.012;return [((cell%COLS)+m+u*(1-2*m))/COLS,1-(Math.floor(cell/COLS)+m+(1-v)*(1-2*m))/FILS];}
  // a,b,c,d: abajo-izq, abajo-der, arriba-der, arriba-izq (vistos desde fuera)
  quad(a,b,c,d,cell,col,col2,u1=1,v1=1){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;col2=col2||col;
    const q=(p,u,v,cc)=>{const w=this.uv(cell,u,v);return this.vert(p[0],p[1],p[2],nx,ny,nz,w[0],w[1],cc);};
    const i=q(a,0,0,col);q(b,u1,0,col);q(c,u1,v1,col2);q(d,0,v1,col2);this.i.push(i,i+1,i+2,i,i+2,i+3);
  }
  // superficie dividida en módulos para repetir la celda
  malla(a,b,c,d,mu,mv,cell,col){
    const nu=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/mu)),nv=Math.max(1,Math.round(Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/mv));
    const P=(u,v)=>[0,1,2].map(i=>mez(mez(a[i],b[i],u),mez(d[i],c[i],u),v));
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)this.quad(P(i/nu,j/nv),P((i+1)/nu,j/nv),P((i+1)/nu,(j+1)/nv),P(i/nu,(j+1)/nv),typeof cell==='function'?cell(i,j,nu,nv):cell,this.ao&&j===0?mu3(col,this.ao[0]):col,this.ao&&j===nv-1?mu3(col,this.ao[1]):col);
  }
  caras(cx,y0,cz,w,h,d){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y1=y0+h;return [
    [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],
    [[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]];}
  caja(cx,y0,cz,w,h,d,cell=16,col=[1,1,1],top,topCol){this.caras(cx,y0,cz,w,h,d).forEach((f,i)=>this.quad(...f,i===4&&top!=null?top:cell,i===4&&topCol?topCol:col));}
  cajaM(cx,y0,cz,w,h,d,mu,mv,cell,col,top=17,topCol){this.caras(cx,y0,cz,w,h,d).forEach((f,i)=>this.malla(...f,i===4?6:mu,i===4?6:mv,i===4?top:cell,i===4&&topCol?topCol:col));}
  cil(cx,y0,cz,r0,r1,h,seg=8,cell=16,col=[1,1,1],tapa=false,mod=1){
    const s=(r0-r1)/h;
    for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,id=[];
      for(const [an,u] of [[a,0],[b,1]])for(const [r,y,v] of [[r0,y0,0],[r1,y0+h,1]]){const w=this.uv(cell,u,v);id.push(this.vert(cx+Math.sin(an)*r,y,cz+Math.cos(an)*r,Math.sin(an),s,Math.cos(an),w[0],w[1],col));}
      this.i.push(id[0],id[2],id[3],id[0],id[3],id[1]);
      if(tapa){const w=this.uv(cell,.5,.5),q=[[0,0],[Math.sin(a)*r1,Math.cos(a)*r1],[Math.sin(b)*r1,Math.cos(b)*r1]].map(p=>this.vert(cx+p[0],y0+h,cz+p[1],0,1,0,w[0],w[1],col));this.i.push(...q);}}
  }
  bola(cx,cy,cz,rx,ry,rz,col,cell=17,sx=7,sy=5){
    const b=this.k;for(let j=0;j<=sy;j++)for(let i=0;i<=sx;i++){const t=j/sy*Math.PI,a=i/sx*Math.PI*2,n=[Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)],w=this.uv(cell,i/sx,1-j/sy),f=.72+.28*(n[1]+1)/2;this.vert(cx+n[0]*rx,cy+n[1]*ry,cz+n[2]*rz,n[0],n[1],n[2],w[0],w[1],[col[0]*f,col[1]*f,col[2]*f]);}
    for(let j=0;j<sy;j++)for(let i=0;i<sx;i++){const q=b+j*(sx+1)+i;this.i.push(q,q+sx+1,q+1,q+1,q+sx+1,q+sx+2);}
  }
  // tejado a dos aguas, cumbrera a lo largo de x (o de z si eje)
  tejado(w,d,y,s,al,col,cellP,colP,eje){
    if(eje){const co=this.co,si=this.si;this.co=Math.cos(Math.atan2(si,co)+Math.PI/2);this.si=Math.sin(Math.atan2(si,co)+Math.PI/2);this.tejado(d,w,y,s,al,col,cellP,colP);this.co=co;this.si=si;return;}
    const hw=w/2+al,hd=d/2+al,y0=y-s*al/(d/2);
    this.malla([-hw,y0,hd],[hw,y0,hd],[hw,y+s,0],[-hw,y+s,0],4,4,14,col);this.malla([hw,y0,-hd],[-hw,y0,-hd],[-hw,y+s,0],[hw,y+s,0],4,4,14,col);
    const o=C('#4a2f1c');this.quad([-hw,y0-.02,-hd],[hw,y0-.02,-hd],[hw,y0-.02,hd],[-hw,y0-.02,hd],16,o);
    for(const q of [1,-1]){const x=q*w/2,a=[x,y,q*d/2],b=[x,y,-q*d/2],c=[x,y+s,0],n=[q,0,0],i=this.k;[[a,0,0],[b,1,0],[c,.5,.5]].forEach(([p,u,v])=>{const t=this.uv(cellP,u,v);this.vert(p[0],p[1],p[2],n[0],0,0,t[0],t[1],colP);});this.i.push(i,i+1,i+2);}
  }
  malla3(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return mat?new T.Mesh(g,mat):g;}
}
const TROZO=120,trozos={};
const gb=(x,z)=>{const k=Math.floor((x+L0)/TROZO)+'_'+Math.floor((z+L0)/TROZO);return trozos[k]||(trozos[k]=new GB());};

// ---------- Piezas ----------
const MARMOL=C('#e9dfca'),TOBA=C('#c9b48e'),ESTUCO=C('#f0e8d8'),TEJA=C('#ffffff'),ROJO=C('#a83a28'),AZUL=C('#3c5a86'),OCRE=C('#d9a441');
const REVOCOS=['#f3e6cf','#e8c99a','#e2b184','#d99a78','#ecdcc0','#dcc7a4','#e6b9a0','#c98f6c','#f1dcae','#d8b48c'];
function columna(g,x,y,z,r,h,col=ESTUCO){g.caja(x,y,z,r*2.7,.25,r*2.7,16,col);g.cil(x,y+.25,z,r,r*.84,h-.65,8,16,col);g.cil(x,y+h-.4,z,r*.84,r*1.3,.2,8,16,col);g.caja(x,y+h-.2,z,r*2.8,.2,r*2.8,16,col);}
function mundo(x,z,r,lx,lz){const c=Math.cos(r),s=Math.sin(r);return [x+lx*c+lz*s,z-lx*s+lz*c];}
const EXC=[]; // zonas sin casas: x,z,hw,hd,r
const excl=(x,z,hw,hd,r=0)=>EXC.push([x,z,hw,hd,Math.cos(r),Math.sin(r)]);
function enExcl(x,z,m){for(const e of EXC){const dx=x-e[0],dz=z-e[1];if(Math.abs(dx*e[4]-dz*e[5])<e[2]+m&&Math.abs(dx*e[5]+dz*e[4])<e[3]+m)return true;}return false;}

function templo(x,z,w,d,r,o={}){
  const g=gb(x,z),pod=o.pod||2.6,hc=o.hc||6.5,y=o.y!=null?o.y:H(x,z),esc=pod*1.35;g.en(x,y,z,r);
  g.cajaM(0,-3,0,w,3+pod,d,4,3,12,TOBA,17,C('#d8cdb4'));caja(x,z,w/2,d/2,r,y-3,y+pod);
  const n=Math.round(pod/.33);for(let i=0;i<n;i++){const t=(n-i)/n;g.caja(0,-.5,d/2+esc*(i+.5)/n,w*.8,pod*t+.5,esc/n+.02,16,MARMOL);}
  const pe=mundo(x,z,r,0,d/2+esc/2);caja(pe[0],pe[1],w*.4,esc/2,r,y,y+pod,{rampa:1});
  const nc=o.nc||4,cr=Math.min(.55,w/nc*.2),cd=d*.58;
  const cel=mundo(x,z,r,0,-d*.16);g.cajaM(0,pod,-d*.16,w*.72,hc,cd,4,3.2,10,o.col||C('#f2e3c6'));caja(cel[0],cel[1],w*.36,cd/2,r,y+pod,y+pod+hc);
  g.quad([-1.4,pod,-d*.16+cd/2+.03],[1.4,pod,-d*.16+cd/2+.03],[1.4,pod+4.2,-d*.16+cd/2+.03],[-1.4,pod+4.2,-d*.16+cd/2+.03],15,C('#7a5a36'));
  const pon=(lx,lz)=>{columna(g,lx,pod,lz,cr,hc);const p=mundo(x,z,r,lx,lz);caja(p[0],p[1],cr,cr,r,y+pod,y+pod+hc);};
  for(let i=0;i<nc;i++){const lx=-w/2+cr*1.6+i*(w-cr*3.2)/(nc-1);pon(lx,d/2-cr*1.6);if((i===0||i===nc-1)&&d>12){pon(lx,d/2-3.6);if(o.lados){for(let q=d/2-6.8;q>-d/2+1;q-=3.4)pon(lx,q);}}}
  g.cajaM(0,pod+hc,0,w+.2,1.1,d+.2,6,3,16,MARMOL);g.caja(0,pod+hc+.35,0,w+.32,.35,d+.32,16,ROJO);
  const s=w*.22;g.tejado(d+.3,w+.3,pod+hc+1.1,s,.5,TEJA,19,C('#ffffff'),true);
  caja(x,z,w/2,d/2,r,y+pod+hc,y+pod+hc+1.1,{sub:s,eje:1});
  g.caja(0,pod+hc+1.1+s,d/2+.2,.9,1.3,.4,16,OCRE);for(const q of [-1,1])g.caja(q*w/2,pod+hc+1.1,d/2+.2,.6,1,.4,16,OCRE);
  excl(x,z,w/2+3,d/2+5,r);
}
function redondo(x,z,rd,nc,hc){
  const g=gb(x,z),y=H(x,z);g.en(x,y,z,0);g.cil(0,-1,0,rd+.6,rd+.6,1.6,20,12,TOBA,true);g.cil(0,-1,0,rd+.1,rd+.1,2.2,20,12,TOBA,true);
  caja(x,z,rd*.72,rd*.72,0,y-1,y+1.2);caja(x,z,rd*.72,rd*.72,.785,y-1,y+1.2);
  g.cil(0,1.2,0,rd*.62,rd*.62,hc,18,10,C('#f2e3c6'));caja(x,z,rd*.5,rd*.5,0,y+1.2,y+1.2+hc);caja(x,z,rd*.5,rd*.5,.785,y+1.2,y+1.2+hc);
  g.quad([-1,1.2,rd*.62+.04],[1,1.2,rd*.62+.04],[1,4.6,rd*.62+.04],[-1,4.6,rd*.62+.04],15,C('#7a5a36'));
  for(let i=0;i<nc;i++){const a=(i+.5)/nc*Math.PI*2,lx=Math.sin(a)*(rd-.4),lz=Math.cos(a)*(rd-.4);columna(g,lx,1.2,lz,.34,hc);caja(x+lx,z+lz,.32,.32,0,y+1.2,y+1.2+hc);}
  g.cil(0,1.2+hc,0,rd+.2,rd+.2,.7,20,16,MARMOL,true);g.cil(0,1.9+hc,0,rd+.7,.3,rd*.5,16,14,TEJA,true);caja(x,z,rd*.72,rd*.72,0,y+1.2+hc,y+2+hc,{sub:rd*.4});
  excl(x,z,rd+3,rd+3);
}
function basilica(x,z,w,d,r,pisos=2){
  const g=gb(x,z),y=H(x,z),h=pisos*5+1;g.en(x,y,z,r);
  g.cajaM(0,-1,0,w+1.2,1.4,d+1.2,5,2,12,TOBA,17,C('#d8cdb4'));caja(x,z,w/2+.6,d/2+.6,r,y-1,y+.4);
  g.caras(0,.4,0,w,h,d).forEach((f,i)=>i===4?g.malla(...f,6,6,17,TOBA):g.malla(...f,5,5.5,13,ESTUCO));caja(x,z,w/2,d/2,r,y,y+h+.4,{sub:3});
  g.caja(0,h+.1,0,w+.6,.5,d+.6,16,MARMOL);g.tejado(w,d,h+.4,3,.7,TEJA,12,ESTUCO);excl(x,z,w/2+2,d/2+2,r);
}
function copa(g,cx,cy,cz,rx,ry,rz,col){const b=g.k,sx=movilG?8:11,sy=movilG?5:8,f=cx*7+cz*3+rx*9;const pt=(i,j)=>{const t=j/sy*Math.PI,a=(i%sx)/sx*TAU_,q=j%sy?1+.16*Math.sin(a*3+f+t*4)+.1*Math.sin(a*5-f+t*7):1;return [Math.sin(t)*Math.sin(a)*q,Math.cos(t)*(1+.08*Math.sin(a*4+f)),Math.sin(t)*Math.cos(a)*q];};
  for(let j=0;j<=sy;j++)for(let i=0;i<=sx;i++){const p=pt(i,j),w=g.uv(17,i/sx,1-j/sy),k=.5+.62*(p[1]+1)/2+.14*Math.sin(i*2.3+j*3.1+f);g.vert(cx+p[0]*rx,cy+p[1]*ry,cz+p[2]*rz,p[0],p[1]*.8+.2,p[2],w[0],w[1],[col[0]*k,col[1]*k,col[2]*k*.95]);}
  for(let j=0;j<sy;j++)for(let i=0;i<sx;i++){const q=b+j*(sx+1)+i;g.i.push(q,q+sx+1,q+1,q+1,q+sx+1,q+sx+2);}
  const nh=movilG?14:46,S=Math.min(.34,.16+rx*.08);for(let i=0;i<nh;i++){const t=Math.acos(1-2*(i+.5)/nh),a=i*2.39996+f,n=[Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)],e=.98+.12*Math.sin(i*5.1),p=[cx+n[0]*rx*e,cy+n[1]*ry*e,cz+n[2]*rz*e],u=[Math.cos(a),.35*Math.sin(i*3),-Math.sin(a)],k=(.62+.6*(n[1]+1)/2)*(.86+.28*Math.abs(Math.sin(i*7.7))),c=[col[0]*k,col[1]*k,col[2]*k*.9],w=g.uv(16,.5,.5),h=g.k;for(const q of [[-S,0],[S,0],[S*.3*Math.sin(i),1.5*S]])g.vert(p[0]+u[0]*q[0]+n[0]*q[1]*.8,p[1]+u[1]*q[0]+(n[1]+.25)*q[1]*.7,p[2]+u[2]*q[0]+n[2]*q[1]*.8,n[0],n[1]*.7+.3,n[2],w[0],w[1],c);g.i.push(h,h+1,h+2,h+2,h+1,h);}}
function arbol(x,z,tipo,y0){
  const y=y0!=null?y0:H(x,z);if(y<AGUA+1.2)return;const g=gb(x,z);g.en(x,y,z,aze(0,6));
  if(tipo===0){const h=aze(6,9);g.cil(0,-.4,0,.32,.2,h+.4,6,17,C('#7a5a40'));const v=C(elige(['#4c6b35','#557539','#44622f']));copa(g,0,h+.7,0,2.6,1.1,2.4,v);copa(g,1.6,h+.3,.9,1.9,.85,1.7,v);copa(g,-1.5,h+.35,-.8,1.8,.8,1.9,v);if(!movilG){copa(g,.3,h+.25,-1.7,1.6,.7,1.4,v);copa(g,-.6,h+.3,1.6,1.6,.7,1.5,v);}for(const q of [-1,1])g.caja(q*.7,h-.7,q*.3,.14,1.3,.14,17,C('#7a5a40'));}
  else if(tipo===1){const h=aze(5,8);g.cil(0,-.3,0,.16,.13,1,5,17,C('#6b4c34'));copa(g,0,h*.5+.6,0,.8,h*.5,.8,C('#3a5434'));}
  else{const h=aze(1.6,2.4);g.cil(0,-.3,0,.18,.12,h+.4,5,17,C('#7b6a50'));const v=C(elige(['#7d8c56','#6d8049','#8a9660']));copa(g,0,h+.7,0,1.2,1,1.2,v);copa(g,.7,h+.35,.4,.85,.65,.85,v);copa(g,-.5,h+.3,-.6,.8,.6,.8,v);}
  if(tipo<2)caja(x,z,.25,.25,0,y-1,y+5);
}
function anfora(g,x,y,z,col=C('#b8653c')){g.cil(x,y,z,.06,.2,.35,6,17,col);g.cil(x,y+.35,z,.2,.07,.28,6,17,col);g.cil(x,y+.63,z,.07,.1,.14,6,17,col);}
function puesto(x,z,r,tipo){ // puesto de mercado
  const y=H(x,z),g=gb(x,z);g.en(x,y,z,r);
  puesto2(g,C(elige(['#ffffff','#e8d2a8','#d8a07c','#a9b7a0'])),tipo);
  caja(x,z,1.35,.6,r,y-.5,y+1);
}
function fuente(x,z,r){const y=H(x,z),g=gb(x,z);g.en(x,y,z,r);g.caja(0,-.3,0,2.4,1.1,1.8,12,TOBA,16,C('#5d8a94'));g.caja(0,.8,-.75,.5,.9,.35,12,MARMOL);g.caja(0,1.2,-.5,.1,.08,.4,16,C('#8a6a3c'));caja(x,z,1.2,.9,r,y-.5,y+.8);}
function altar(x,z,r){ // compitum
  const y=H(x,z),g=gb(x,z);g.en(x,y,z,r);g.caja(0,-.4,0,2.8,.7,1.7,12,TOBA);g.caja(0,.3,-.3,2.2,2.1,.8,16,C('#e8d2ae'));g.quad([-.8,.6,.11],[.8,.6,.11],[.8,2.1,.11],[-.8,2.1,.11],window.LAM?31:19,[1,1,1]);
  for(const q of [-1.05,1.05])g.cil(q,.3,.35,.1,.09,2.1,6,16,ESTUCO);g.caja(0,2.4,-.05,2.7,.18,1.4,16,MARMOL);g.en(x,y,z,r);g.tejado(2.6,1.3,2.58,.55,.12,TEJA,19,[1,1,1]);
  g.cil(0,-.4,1.7,.34,.3,1.25,8,12,TOBA,true);caja(x,z,1.4,.85,r,y-1,y+2.6);
}
function carro(x,z,r){const y=H(x,z),g=gb(x,z);g.en(x,y,z,r);const m=C('#c69a62');g.caja(0,.7,0,1.5,.12,2.6,15,m);for(const q of [-.75,.75])g.caja(q,.8,0,.08,.5,2.6,15,m);g.caja(0,.8,-1.3,1.5,.5,.08,15,m);
  for(const q of [-.9,.9])ruedaG(g,q,.62,0,.62);g.caja(0,.7,2,.1,.1,1.8,15,m);for(let i=0;i<4;i++)g.bola(-.35+(i%2)*.7,1.05,-.7+(i>>1)*.8,.38,.3,.42,C('#d8c49a'),17,6,4);caja(x,z,.9,1.4,r,y-1,y+1.3);}

function ruedaG(g,x,y,z,r){const m=C('#7a5636'),h=C('#4a4440'),n=movilG?14:20,A=(a,R,X)=>[X,y+Math.cos(a)*R,z+Math.sin(a)*R];for(let i=0;i<n;i++){const a=i/n*TAU_,b=(i+1)/n*TAU_,w=.045,q=r*.84;g.quad(A(a,r,x+w),A(b,r,x+w),A(b,r,x-w),A(a,r,x-w),16,h);g.quad(A(b,r,x+w),A(a,r,x+w),A(a,q,x+w),A(b,q,x+w),16,m);g.quad(A(a,r,x-w),A(b,r,x-w),A(b,q,x-w),A(a,q,x-w),16,m);g.quad(A(b,q,x+w),A(a,q,x+w),A(a,q,x-w),A(b,q,x-w),16,mu3(m,.6));}
  for(let i=0;i<8;i++){const a=i/8*TAU_,s=Math.sin(a+Math.PI/2)*.028,c=Math.cos(a+Math.PI/2)*.028,o=(R,k,X)=>[X,y+Math.cos(a)*R+c*k,z+Math.sin(a)*R+s*k];for(const X of [.022,-.022]){const p=[o(.05,-1,x+X),o(.05,1,x+X),o(r*.86,1,x+X),o(r*.86,-1,x+X)];g.quad(...(X>0?p.reverse():p),16,m);}}
  for(const q of [-1,1])g.bola(x+q*.05,y,z,.05,.085,.085,h,16,8,5);}
const ESPECIAL=[C('#ffffff'),C('#fff4e0'),C('#ffeccc')];
function insula(x,z,w,d,r,pisos,o={}){
  const g=gb(x,z);let y0=1e9;for(const a of [-1,0,1])for(const b of [-1,0,1]){const p=mundo(x,z,r,a*w/2,b*d/2);y0=Math.min(y0,H(p[0],p[1]));}
  const y=mez(y0,H(x,z),.5),hp=3.1,hb=3.7,h=hb+(pisos-1)*hp;g.en(x,y,z,r);
  const col=C(elige(REVOCOS)),col2=az()<.35?C(elige(REVOCOS)):col,tienda=o.tienda??.6;
  const es=c=>c===3?3:az()<.5?c+100:c,V=[],cb=()=>{const t=az();return es(t<tienda*.42?elige([0,0,20]):t<tienda*.75?elige([1,22]):t<tienda*.75+.19?elige([2,21]):elige([3,23,23]));},maderas=az()<.3,pv=az()<.3?24:4,cu=(i,j)=>{const t=az(),c=maderas?(t<.7?8:26):t<.32?pv:t<.56?5:t<.68?6:t<.77?7:t<.84?25:t<.9?26:t<.95?27:pisos>3?9:4;V.push([i,j,c]);return es(c);};
  g.caras(0,y0-y-1.5,0,w,1.5+(y-y0)+.02,d).forEach((f,i)=>i<4&&g.malla(...f,4,3,elige([28,10,30]),TOBA));
  g.ao=[.74,1];g.caras(0,0,0,w,hb,d).forEach((f,i)=>i<4&&g.malla(...f,4,9,cb,col));g.ao=[pisos>2?.82:.95,.62];
  let VF=[];if(pisos>1)g.caras(0,hb,0,w,h-hb,d).forEach((f,i)=>{if(i<4){V.length=0;g.malla(...f,3.8,hp,cu,col2);if(i===0)VF=V.slice();}});g.ao=null;
  if(VF.length){const nu=Math.max(1,Math.round(w/3.8)),mw=w/nu,ma=C('#8a6440'),pi=C(window.LAM?'#6e543a':'#e2d4ba');for(const [i,j,c] of VF){const x=-w/2+(i+.5)*mw,yb=hb+(j+1-186/256)*hp;if([4,5,24,25,27].includes(c)){g.caja(x,c===25?yb+.1:yb-.1,d/2+.09,mw*.43,.1,.2,16,pi);if(!movilG){g.caja(x,yb+1.42,d/2+.05,mw*.42,.15,.13,16,ma);if(c===5&&!window.LAM)for(const q of [-1,1]){g.caja(x+q*mw*.185,yb+.05,d/2+.2,.05,1.4,.4,15,C('#a87c50'));}if(c===4&&az()<.3)for(let k=0;k<3;k++)g.bola(x-.4+k*.4,yb+.12,d/2+.16,.2,.17,.14,C(elige(['#5f7a3c','#7a8a44','#4e6a36'])),17,5,3);}}else if(c===9&&!movilG)g.caja(x,hb+j*hp+.36,d/2+.1,mw*.94,.09,.22,16,pi);}}
  if(!movilG){const ex=d>w,La=ex?d:w,Pr=(ex?w:d)/2+.24,nn=Math.round(La/1.5);for(let i=0;i<nn;i++)for(const q of [-1,1]){const l=-La/2+(i+.5)*La/nn;g.caja(ex?q*Pr:l,h-.3,ex?l:q*Pr,ex?.55:.11,.13,ex?.11:.55,16,C('#5a3c24'));}}
  if(pisos>2)g.caja(0,hb-.12,0,w+.28,.2,d+.28,16,C('#8a6a48'));
  const eje=d>w,s=Math.min(w,d)*.19;
  if(az()<.8||pisos<3){g.tejado(w,d,h,s,.55,C('#ffffff',aze(.82,1)),7,col2,eje);caja(x,z,w/2,d/2,r,y0-2,y+h,{sub:s,eje:eje?1:0,casa:1});}
  else{g.quad([-w/2,h-.02,d/2],[w/2,h-.02,d/2],[w/2,h-.02,-d/2],[-w/2,h-.02,-d/2],17,C('#c7a98a'));for(const q of [-1,1]){g.caja(0,h,q*(d/2-.12),w,.55,.24,16,col2);g.caja(q*(w/2-.12),h,0,.24,.55,d,16,col2);}caja(x,z,w/2,d/2,r,y0-2,y+h,{casa:1});if(az()<.6){g.caja(-w/4,h,0,3,2.4,3,7,col2,14);const p=mundo(x,z,r,-w/4,0);caja(p[0],p[1],1.5,1.5,r,y+h,y+h+2.4);}for(let i=0;i<3;i++)g.bola(w/4,h+.4,-d/4+i*1.2,.35,.5,.35,C('#5b7a3a'),17,5,3);}
  // balcón, toldo
  if(pisos>2&&az()<.55){const by=hb+hp*(az()<.5?0:1),bw=Math.min(w*.7,6);if(by+2<h){g.caja(0,by,d/2+.55,bw,.14,1.1,15,C('#c99a68'));for(let i=0;i<=5;i++)g.caja(-bw/2+i*bw/5,by+.14,d/2+1.05,.07,.8,.07,16,C('#6a4628'));g.caja(0,by+.9,d/2+1.05,bw,.09,.1,16,C('#7a5230'));for(const q of [-1,1])g.caja(q*bw*.4,by-.5,d/2+.3,.12,.5,.12,16,C('#5a3a20'));}}
  if(az()<.45*tienda+.05){toldo(g,elige([2.6,3.2,3.8]),d/2,C(elige(['#ffffff','#ecd6a8','#c9b9a0','#d8b49a'])));}
  if(0){const t=C(elige(['#ffffff','#ecd6a8','#c9b9a0']));g.quad([-1.6,2.35,d/2+1.3],[1.6,2.35,d/2+1.3],[1.6,3,d/2+.02],[-1.6,3,d/2+.02],18,t);g.quad([1.6,2.33,d/2+1.3],[-1.6,2.33,d/2+1.3],[-1.6,2.98,d/2+.02],[1.6,2.98,d/2+.02],18,t);}
  if(az()<.3)for(let i=0;i<3;i++)anfora(g,w/2-1-.45*i,0,d/2+.35);
}
function toldo(g,w,z,t){const n=5,y=k=>3.05-.5*k-.28*Math.sin(k*Math.PI)*.5,pz=k=>z+.02+1.5*k;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;g.quad([-w/2,y(b),pz(b)],[w/2,y(b),pz(b)],[w/2,y(a),pz(a)],[-w/2,y(a),pz(a)],18,t);g.quad([w/2,y(b)-.03,pz(b)],[-w/2,y(b)-.03,pz(b)],[-w/2,y(a)-.03,pz(a)],[w/2,y(a)-.03,pz(a)],18,mu3(t,.5));}
  const m=Math.round(w/.4);for(let i=0;i<m;i++){const x=-w/2+i*w/m,q=w/m,h=.2+.07*(i%2);g.quad([x,y(1)-h,pz(1)],[x+q,y(1)-h,pz(1)],[x+q,y(1),pz(1)],[x,y(1),pz(1)],16,i%2?mu3(C('#a8483a'),t[0]):mu3(C('#eadfc6'),t[0]));}for(const q of [-1,1]){g.caja(q*(w/2-.06),.0,z+1.46,.06,2.5,.06,16,C('#6a4a2c'));}}
function domus(x,z,w,d,r){
  const g=gb(x,z);let y0=1e9;for(const a of [-1,0,1])for(const b of [-1,0,1]){const p=mundo(x,z,r,a*w/2,b*d/2);y0=Math.min(y0,H(p[0],p[1]));}
  const y=mez(y0,H(x,z),.6),h=4.6,iw=w*.34,id=d*.34,yo=h+1.7,yi=h+.5;g.en(x,y,z,r);const col=C(elige(['#f6ead2','#f0d9b0','#efe2cc','#e8c8a2']));
  g.caras(0,y0-y-1.5,0,w,1.52+y-y0,d).forEach((f,i)=>i<4&&g.malla(...f,4,3,10,TOBA));
  g.ao=[.74,.7];g.caras(0,0,0,w,yo-.2,d).forEach((f,i)=>i<4&&g.malla(...f,5,9,(a,b,n)=>i===0&&a===n>>1?2:az()<.25?23:az()<.5?111:11,col));
  g.ao=null;const pq=mu3(C('#eadcc0'),1);for(const q of [-1.7,1.7])columna(g,q,0,d/2+1.25,.2,3.5,pq);g.caja(0,-.1,d/2+.8,4.6,.22,1.7,12,TOBA);g.caja(0,3.5,d/2+.75,4.5,.3,1.6,16,pq);g.quad([-2.3,3.8,d/2+1.6],[2.3,3.8,d/2+1.6],[1.6,4.35,d/2],[-1.6,4.35,d/2],14,TEJA);
  const W=w/2+.4,D=d/2+.4,A=iw/2,B=id/2;
  for(const q of [[[-W,yo,D],[W,yo,D],[A,yi,B],[-A,yi,B]],[[W,yo,-D],[-W,yo,-D],[-A,yi,-B],[A,yi,-B]],[[W,yo,D],[W,yo,-D],[A,yi,-B],[A,yi,B]],[[-W,yo,-D],[-W,yo,D],[-A,yi,B],[-A,yi,-B]]])g.malla(...q,4,4,14,TEJA);
  g.caja(0,yo-.35,0,w+.5,.3,d+.5,16,C('#8a5a3a'));
  g.quad([-A,yi-.05,B],[A,yi-.05,B],[A,yi-.05,-B],[-A,yi-.05,-B],17,C('#7a8a4a'));g.quad([-A*.5,yi,B*.5],[A*.5,yi,B*.5],[A*.5,yi,-B*.5],[-A*.5,yi,-B*.5],16,C('#4e8290'));
  for(const a of [-1,1])for(const b of [-1,1])g.bola(a*A*.75,yi+.35,b*B*.75,.5,.6,.5,C('#4c6b35'),17,5,3);
  caja(x,z,w/2,d/2,r,y0-2,y+yo-.3,{casa:1});
}

// ---------- Monumentos ----------
function monumentos(){
  templo(-112,25,24,26,0,{pod:3.2,hc:8,nc:6,lados:1,col:C('#f0ddb8')});
  templo(-98,-52,12,17,Math.PI*.5,{});
  templo(-40,33,13,20,Math.PI,{nc:4});templo(38,34,15,22,Math.PI,{nc:6,lados:1});
  templo(-95,302,18,24,0,{nc:6,lados:1});templo(-178,103,9,13,Math.PI/2,{nc:4,hc:5.5});
  templo(-233,66,8,11,Math.PI,{hc:4.6,pod:1.6,y:0});
  redondo(-178,148,7,14,6.5);redondo(62,33,5.5,12,5);
  basilica(27,-38,40,15,0);basilica(-3,36,34,13,0);
  // Curia
  {const x=-20,z=-37,g=gb(x,z);g.en(x,0,z,0);g.cajaM(0,-1,0,16,2.2,21,4,3,12,TOBA);caja(x,z,8,10.5,0,-1,1.2);g.cajaM(0,1.2,-1,15,10,18,4,5,10,C('#fff0d8'));caja(x,z-1,7.5,9,0,1.2,11.2,{sub:3.2,eje:1});g.tejado(18,15,11.2,3.2,.5,TEJA,12,C('#ecd9b8'),true);
    g.quad([-1.6,1.2,8.04],[1.6,1.2,8.04],[1.6,6,8.04],[-1.6,6,8.04],15,C('#8a6a3c'));for(let i=0;i<4;i++)g.caja(0,-.2,10.6+i*.45,9,1.2-i*.3,.46,16,MARMOL);caja(x,z+11.4,4.5,1,0,0,1.2,{rampa:1});for(const q of [-5,5])columna(g,q,1.2,9.4,.35,5);excl(x,z,9,13);}
  // Rostra
  {const x=-34,z=-12,g=gb(x,z);g.en(x,0,z,Math.PI/2);g.cajaM(0,0,0,12,2,4.5,4,2,12,TOBA);caja(x,z,6,2.25,Math.PI/2,0,2);for(let i=0;i<5;i++){g.cil(-4.6+i*2.3,.8,2.3,.22,.22,.5,6,16,C('#7a6a3a'),true);g.caja(-4.6+i*2.3,.85,2.8,.28,.35,1,16,C('#8a7434'));}for(let i=0;i<4;i++)g.caja(0,0,-2.4-i*.45,5,1.6-i*.4,.46,16,MARMOL);const p=mundo(x,z,Math.PI/2,0,-3.2);caja(p[0],p[1],2.5,1,Math.PI/2+Math.PI,0,2,{rampa:1});excl(x,z,5,8);}
  // Tabulario
  {const x=-69,z=-4,g=gb(x,z);g.en(x,0,z,Math.PI/2);g.cajaM(0,-1,0,46,8,10,5,4,10,TOBA);g.caras(0,7,0,46,5.5,10).forEach((f,i)=>i===4?g.malla(...f,6,6,17,TOBA):g.malla(...f,5,5.5,13,ESTUCO));g.tejado(46,10,12.5,2.4,.6,TEJA,12,ESTUCO);caja(x,z,23,5,Math.PI/2,-1,12.5,{sub:2.4});excl(x,z,8,25);}
  domus(88,27,20,16,0);excl(88,27,11,9);domus(80,-16,14,11,0);excl(80,-16,8,7);
  // Circo Máximo
  {for(const s of [-1,1])for(let k=0;k<4;k++){const z=215+s*(20+k*1.9),h=1.3+k*1.05;for(let i=0;i<8;i++){const x=-98+i*26,g=gb(x,z);g.en(x,0,z,0);g.cajaM(0,0,0,25.4,h,1.95,6.4,3,15,C('#f0d6b0'),15,C('#f4dcb8'));}caja(5,z,115,.97,0,-1,h);}
    for(let i=0;i<9;i++){const z=199+i*4,g=gb(-116,z);g.en(-116,0,z,Math.PI/2);g.caja(0,0,0,.5,4.4,4,16,ESTUCO);if(i<8){g.caja(-2,3.4,0,3.6,1,4,16,ESTUCO);g.caja(-2,0,-1.9,3.5,3.4,.15,15,C('#7a5a36'));}}caja(-116,215,2,18,0,-1,4.4);
    const g=gb(0,215);g.en(0,0,215,0);g.cajaM(0,-.5,0,140,1.6,3,5,2,12,MARMOL);caja(0,215,70,1.5,0,-1,1.1);
    for(const q of [-1,1]){for(const [a,b] of [[0,-.8],[0,.8],[.9,0]])g.cil(q*(72.4+a),0,b,.55,.12,4.2,8,16,OCRE);caja(q*72.6,215,1.2,1.2,0,0,3);}
    for(let i=0;i<7;i++)g.bola(-24+i*1.1,3.4,0,.32,.45,.32,ESTUCO,16,6,5);g.caja(-20.7,2.7,0,8,.2,.5,16,MARMOL);for(const q of [-24.4,-17])g.cil(q,1.1,0,.18,.18,1.6,6,16,MARMOL);
    for(const q of [-50,20,48]){g.caja(q,1.1,0,1.4,1.2,1.4,12,MARMOL);estatua(g,q,2.3,0,C('#b08d3e'));}excl(0,215,125,31);}
  // Teatro de Pompeyo
  {const cx=-234,cz=-215;for(let k=0;k<7;k++){const r=15+k*3.6,h=1.6+k*1.9;for(let i=0;i<12;i++){const a=Math.PI+(i+.5)/12*Math.PI,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,g=gb(x,z);g.en(x,0,z,a);const w=2*r*Math.tan(Math.PI/24)+.5;g.caja(0,0,0,w,h,3.7,k===6?12:16,C('#e6dcc4'));if(k===6)g.malla([-w/2,0,1.9],[w/2,0,1.9],[w/2,h,1.9],[-w/2,h,1.9],5,5,13,ESTUCO);caja(x,z,w/2,1.85,a,-1,h);}}
    templo(-262,-215,8,9,Math.PI/2,{pod:13.2,hc:4.5,nc:4});
    const g=gb(-226,-215);g.en(-226,0,-215,Math.PI/2);g.cajaM(0,0,3,52,13,5,5,4.4,13,ESTUCO);g.caja(0,0,-1.5,40,1.3,4,15,C('#c9a06a'));caja(-223,-215,26,2.5,Math.PI/2,-1,13);caja(-227.5,-215,20,2,Math.PI/2,-1,1.3);g.tejado(52,5,13,1.2,.4,TEJA,12,ESTUCO);
    for(const s of [-1,1])for(let i=0;i<15;i++){const x=-214+i*4.6,z=-215+s*30,q=gb(x,z);q.en(x,0,z,0);columna(q,0,0,0,.32,4.4);caja(x,z,.32,.32,0,0,4.4);if(i<14){q.caja(2.3,4.4,-s*0+s*1.5,4.7,.5,4,16,MARMOL,14,TEJA);}}
    for(const s of [-1,1]){const g2=gb(-182,-215+s*33.5);g2.en(-182,0,-215+s*33.5,0);g2.cajaM(0,0,0,65,4.6,.6,5,4.6,11,C('#f0d9b0'));caja(-182,-215+s*33.5,32.5,.3,0,-1,4.6);}
    for(let i=0;i<10;i++)arbol(-206+i*6,-215+(i%2?11:-11),1);excl(-222,-215,82,42);}
  // Rediles de voto
  for(let i=0;i<9;i++){const x=-204+i*6.5,z=-292,g=gb(x,z);g.en(x,0,z,0);g.caja(0,.4,0,.08,.08,32,16,C('#8a6238'));g.caja(0,.95,0,.08,.08,32,16,C('#8a6238'));for(let k=0;k<7;k++)g.caja(0,0,-15.6+k*5.2,.14,1.15,.14,16,C('#6a4628'));caja(x,z,.12,16,0,0,1.1);}excl(-178,-290,36,24);
  // Emporio
  {const x=-206,z=300,g=gb(x,z);g.en(x,0,z,Math.PI/2);g.caras(0,-1,0,62,7,13).forEach((f,i)=>i===4||g.malla(...f,5,6,13,C('#e2c79c')));for(let i=0;i<5;i++){g.en(x,0,z-25+i*12.5,0);g.tejado(13,12.4,6,2.4,.3,TEJA,7,C('#e2c79c'));}caja(x,z,31,6.5,Math.PI/2,-1,6);excl(x,z,9,34);}
  // Posada de Bovilas
  insula(326,322,18,11,Math.PI*0,2,{tienda:.9});excl(326,326,16,14);
  // Murallas y puertas
  const puertas=[];
  for(let i=0;i<MURALLA.length-1;i++){const a=MURALLA[i],b=MURALLA[i+1],L=dist(...a,...b),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);let cortes=[];
    for(const v of VIAS)for(let j=0;j<v.p.length-1;j++){const c=v.p[j],d=v.p[j+1],D=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]);if(!D)continue;const t=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/D,u=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/D;if(t>0&&t<1&&u>=0&&u<1){const se=Math.abs(D)/(L*dist(...c,...d));cortes.push([t*L,(v.w/2+1.2)/Math.max(.45,se),v]);}}
    cortes.sort((p,q)=>p[0]-q[0]);let s=0;const tramo=(s0,s1)=>{const n=Math.max(1,Math.round((s1-s0)/16));for(let k=0;k<n;k++){const m=mez(s0,s1,(k+.5)/n),w=(s1-s0)/n,x=mez(a[0],b[0],m/L),z=mez(a[1],b[1],m/L),g=gb(x,z);let y=1e9;for(const q of [-.5,0,.5]){y=Math.min(y,H(mez(a[0],b[0],(m+q*w)/L),mez(a[1],b[1],(m+q*w)/L)));}y=Math.max(y,-1);g.en(x,y,z,r);g.cajaM(0,-2,0,w+.1,10,3.4,5,4,10,C('#d6c49c'));for(const e of [-1.5,1.5])for(let q=0;q<w/2.4;q++)g.caja(-w/2+q*2.4+.7,8,e,1.2,.9,.4,10,C('#d6c49c'));caja(x,z,w/2,1.7,r,y-3,y+8);}};
    for(const [p,hw,v] of cortes){tramo(s,p-hw);s=p+hw;const x=mez(a[0],b[0],p/L),z=mez(a[1],b[1],p/L),y=H(x,z),g=gb(x,z);puertas.push({x,z,n:PUERTAS[v.n]||'Puerta'});
      for(const q of [-1,1]){g.en(x,y,z,r);g.cajaM(q*(hw+2.2),-2,0,4.6,13.5,6,4.6,4,10,C('#cdb98e'));const m=mundo(x,z,r,q*(hw+2.2),0);caja(m[0],m[1],2.3,3,r,y-2,y+11.5);}
      g.en(x,y,z,r);g.cajaM(0,6,0,hw*2,3.6,4.4,4,3.6,10,C('#d6c49c'));caja(x,z,hw,2.2,r,y+6,y+9.6);for(let k=0;k<7;k++){const a1=Math.PI*k/7,a2=Math.PI*(k+1)/7;for(const e of [2.21,-2.21])for(const f of [e]){const P=t=>[-Math.cos(t)*hw,6-1.6+Math.sin(t)*1.6,f];const A=[P(a1)[0],6,f],B=[P(a2)[0],6,f];e>0?g.quad(P(a1),P(a2),B,A,16,C('#cdb98e')):g.quad(P(a2),P(a1),A,B,16,C('#cdb98e'));}}}
    tramo(s,L);}
  // Puentes
  for(const [x0,x1,z0,z1,w] of [[-188,-227,122.8,121.3,8],[-192,-224,54,49.5,6],[-242,-268,47,43.4,6]]){const x=(x0+x1)/2,z=(z0+z1)/2,L=dist(x0,z0,x1,z1)+6,r=Math.atan2(-(z1-z0),x1-x0),g=gb(x,z);g.en(x,0,z,r);
    g.cajaM(0,-1.1,0,L,1.3,w,5,1.3,12,TOBA,28,C('#d8d2c8'));caja(x,z,L/2,w/2,r,-1.1,.2);for(const q of [-1,1]){g.caja(0,.2,q*(w/2-.2),L,.85,.4,12,TOBA);const m=mundo(x,z,r,0,q*(w/2-.2));caja(m[0],m[1],L/2,.2,r,0,1.05);}
    const n=Math.round(L/13);for(let i=0;i<n;i++){g.cajaM(-L/2+(i+.5)*L/n,-7,0,3,6,w+1.6,3,3,10,TOBA);}}
}
function estatua(g,x,y,z,col){g.cil(x,y,z,.26,.2,.95,7,16,col);g.cil(x,y+.95,z,.24,.27,.6,7,16,col);g.bola(x,y+1.78,z,.14,.17,.15,col,16,6,5);g.caja(x+.32,y+1.35,z+.25,.1,.1,.6,16,col);g.caja(x-.32,y+.85,z,.1,.65,.12,16,col);}

const HUECOS=new Map(),PUESTAS=[];
function cabe(x,z,w,d,r){
  if(Math.abs(x)>LIM-8||Math.abs(z)>LIM-8)return false;
  const hw=w/2,hd=d/2,pts=[];for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1])pts.push(mundo(x,z,r,a*hw,b*hd));
  let mi=1e9,ma=-1e9;
  for(const p of pts){const h=H(p[0],p[1]);mi=Math.min(mi,h);ma=Math.max(ma,h);if(enExcl(p[0],p[1],.6))return false;if(dPoli(p[0],p[1],MURALLA)<4.4)return false;const dr=dPoli(p[0],p[1],RIO);if(dr<anchoRio(p[1])+8)return false;for(const v of VIAS)if(dPoli(p[0],p[1],v.p)<v.w/2+.9)return false;}
  if(ma-mi>6.5)return false;
  const R=Math.hypot(hw,hd),c=Math.cos(r),s=Math.sin(r);
  for(const o of PUESTAS){const dx=o.x-x,dz=o.z-z;if(Math.hypot(dx,dz)>R+o.R+2)continue;
    let sep=false;for(const [ax,azz] of [[c,-s],[s,c],[o.c,-o.s],[o.s,o.c]]){const pr=(q,hw,hd,c,s)=>hw*Math.abs(c*ax-s*azz)+hd*Math.abs(s*ax+c*azz);if(Math.abs(dx*ax+dz*azz)>pr(0,hw,hd,c,s)+pr(0,o.hw,o.hd,o.c,o.s)+1.5){sep=true;break;}}
    if(!sep)return false;}
  PUESTAS.push({x,z,hw,hd,c,s,R});return true;
}
function zona(x,z){let m='pop';if(!dentro(x,z,MURALLA)){if(x<-262)return z>0?'trans':'campo';return 'campo';}
  if(dist(x,z,30,115)<75)return 'rica';if(dist(x,z,-103,0)<60)return 'rica';if(dist(x,z,238,-20)<45)return 'rica';if(dist(x,z,110,-105)<75||dist(x,z,20,-80)<50)return 'subura';return m;}
function edifica(x,z,r,frente){
  const zo=zona(x,z);
  if(zo==='campo'){if(az()<.8)return false;const w=aze(9,13),d=aze(8,11);if(!cabe(x,z,w,d,r))return false;insula(x,z,w,d,r,elige([1,2]),{tienda:.2});return true;}
  if(zo==='rica'){const w=aze(15,20),d=aze(13,17);if(cabe(x,z,w,d,r)){domus(x,z,w,d,r);return true;}const w2=aze(9,12),d2=aze(8,11);if(cabe(x,z,w2,d2,r)){insula(x,z,w2,d2,r,elige([1,2]),{tienda:.2});return true;}return false;}
  let w=aze(11,17),d=aze(9.5,13.5);if(!cabe(x,z,w,d,r)){w=aze(7,9.5);d=aze(7,9);if(!cabe(x,z,w,d,r))return false;}
  insula(x,z,w,d,r,zo==='subura'?elige([3,4,4,5]):zo==='trans'?elige([1,2,2,3]):elige([2,3,3,4]),{tienda:frente?.9:.25});return true;
}
const PUNTOS={};
function ciudad(){
  // zonas libres
  excl(8,0,60,21);excl(-160,125,27,30);excl(100,-95,14,12);excl(-190,-65,26,16);excl(-92,326,24,8);
  for(const b of BARRIOS)excl(b.x,b.z,6.5,6.5);
  monumentos();
  // mobiliario de los barrios
  for(const b of BARRIOS){let m=1e9,pv;for(const v of VIAS)for(let i=0;i<v.p.length-1;i++){const d=dSeg(b.x,b.z,v.p[i],v.p[i+1]);if(d<m){m=d;const a=v.p[i],c=v.p[i+1],t=lim(((b.x-a[0])*(c[0]-a[0])+(b.z-a[1])*(c[1]-a[1]))/((c[0]-a[0])**2+(c[1]-a[1])**2),0,1);pv=[mez(a[0],c[0],t),mez(a[1],c[1],t)];}}
    const r=Math.atan2(pv[0]-b.x,pv[1]-b.z);b.r=r;const at=mundo(b.x,b.z,r,0,-3.4);b.ax=at[0];b.az=at[1];altar(at[0],at[1],r);const f=mundo(b.x,b.z,r,-4.2,-2);fuente(f[0],f[1],r);b.fx=f[0];b.fz=f[1];}
  puesto(112,-89,-.6,'pan');puesto(88,-103,2.2,'fruta');puesto(107,-104,Math.PI,'tela');
  puesto(-150,104,0,'fruta');puesto(-143,140,-1.2,'anf');puesto(-168,120,1.5,'pan');puesto(9,-62.5,-.2,'armas');puesto(-150,146,2.6,'armas');
  puesto(-10,14,Math.PI,'tela');puesto(12,-15,0,'pan');puesto(44,-14,0,'fruta');puesto(152,205,-1.8,'fruta');puesto(158,232,-2,'pan');puesto(-98,336,3,'fruta');puesto(204,190,3.3,'pan');puesto(218,-116,.3,'anf');puesto(-300,99,1,'fruta');
  // casas a lo largo de las vías
  for(const v of VIAS)for(let i=0;i<v.p.length-1;i++){const a=v.p[i],b=v.p[i+1],L=dist(...a,...b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
    for(const lado of [1,-1]){const nx=-dz*lado,nz=dx*lado,r=Math.atan2(-nx,-nz);for(let s=3;s<L-2;s+=az()<.5?3:4.5){const o=v.w/2+aze(7,8.6);edifica(a[0]+dx*s+nx*o,a[1]+dz*s+nz*o,r,true);}
      for(let s=6;s<L-4;s+=6){const o=v.w/2+aze(21,25);edifica(a[0]+dx*s+nx*o,a[1]+dz*s+nz*o,r+Math.PI,false);}}}
  for(let i=0;i<2600;i++){const x=aze(-330,330),z=aze(-330,330);const zo=zona(x,z);if(zo==='campo'||(zo==='trans'&&az()<.6))continue;let m=1e9,r=0;for(const v of VIAS)for(let j=0;j<v.p.length-1;j++){const d=dSeg(x,z,v.p[j],v.p[j+1]);if(d<m){m=d;r=Math.atan2(v.p[j+1][0]-v.p[j][0],v.p[j+1][1]-v.p[j][1])+Math.PI/2;}}edifica(x,z,r,false);}
  // árboles y detalles
  const vacio=(x,z,m)=>{if(H(x,z)<-.5||enExcl(x,z,m*.5)||dPoli(x,z,MURALLA)<4)return false;for(const v of VIAS)if(dPoli(x,z,v.p)<v.w/2+1.2)return false;for(const o of PUESTAS)if(dist(x,z,o.x,o.z)<o.R+m)return false;return true;};
  for(let i=0;i<2600;i++){const x=aze(-350,350),z=aze(-350,350),zo=zona(x,z);if(zo!=='campo'&&az()<.45)continue;if(vacio(x,z,1.2))arbol(x,z,zo==='rica'?elige([0,1,1]):zo==='campo'?elige([0,0,1,2,2]):elige([0,1,2]));}
  for(let i=0;i<70;i++){const v=elige(VIAS),j=Math.floor(az()*(v.p.length-1)),t=az(),a=v.p[j],b=v.p[j+1],L=dist(...a,...b),q=az()<.5?1:-1,o=v.w/2-.2,x=mez(a[0],b[0],t)-(b[1]-a[1])/L*o*q,z=mez(a[1],b[1],t)+(b[0]-a[0])/L*o*q;if(H(x,z)<-.5||dPoli(x,z,MURALLA)<8||solido(x,H(x,z)+.8,z))continue;if(Math.abs(x+207)<30&&z<140&&z>30)continue;const r=Math.atan2(b[0]-a[0],b[1]-a[1]);if(az()<.35)carro(x,z,r);else{const g=gb(x,z);g.en(x,H(x,z),z,r);for(let k=0;k<4;k++)anfora(g,0,0,k*.45);}}
  const g=gb(8,0);for(const [x,z] of [[-8,10],[20,12],[52,-12],[-46,-8],[30,-14]]){g.en(x,0,z,x);if(movilG){g.caja(0,0,0,1.4,2.2,1.4,12,MARMOL);estatua(g,0,2.2,0,C('#9a8040'));}else{pedestal(g,x,0,z,x,2.2,1.2);figuraPiedra(g,x,2.2,z,x,C('#a8894a'),RASGOS.milon);}caja(x,z,.7,.7,x,0,4);}
  for(const q of [[-150,-70],[-200,-75],[-215,-120],[-160,-130],[-300,-250],[-90,-260]]){for(let i=0;i<5;i++)if(vacio(q[0]+i*4,q[1],1))arbol(q[0]+i*4,q[1],i%2);}
}

// ---------- Detalles de calle ----------
const ANTORCHAS=[],HUMOS=[];
function detalles(){
  const rayo=(x,z,dx,dz,y)=>{for(let d=2;d<11;d+=.4){const X=x+dx*d,Z=z+dz*d;if(solido(X,y,Z))return d;}return 0;};
  for(const v of VIAS)for(let i=0;i<v.p.length-1;i++){const a=v.p[i],b=v.p[i+1],L=dist(...a,...b),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;for(let s=6;s<L-4;s+=9+az()*6){const x=a[0]+ux*s,z=a[1]+uz*s,zo=zona(x,z),y=H(x,z);if(zo==='campo')continue;
    const d1=rayo(x,z,nx,nz,y+2.3),d2=rayo(x,z,-nx,-nz,y+2.3);
    if((d1||d2)&&az()<.62){const q=d1&&(!d2||az()<.5)?1:-1,d=(q>0?d1:d2)-.34,X=x+nx*q*d,Z=z+nz*q*d,g=gb(X,Z);g.en(X,y,Z,Math.atan2(-nx*q,-nz*q));g.caja(0,2.0,-.06,.08,.5,.08,16,C('#2e221a'));g.cil(0,2.35,.08,.05,.09,.28,7,16,C('#4a3420'));ANTORCHAS.push([X-nx*q*.08,y+2.68,Z-nz*q*.08]);}
    if((zo==='subura'||zo==='pop')&&az()<(zo==='subura'?.6:.22)){const h=5.4+az()*2.6,e1=rayo(x,z,nx,nz,y+h),e2=rayo(x,z,-nx,-nz,y+h);if(e1&&e2){const w=e1+e2,mx=x+nx*(e1-e2)/2,mz=z+nz*(e1-e2)/2,g=gb(mx,mz),n=8,ca=t=>-.55*Math.sin(t*Math.PI);g.en(mx,y+h,mz,Math.atan2(-nz,nx));for(let k=0;k<n;k++){const t=k/n,t2=(k+1)/n,p=q=>-w/2+q*w;g.quad([p(t),ca(t)-.018,.0],[p(t2),ca(t2)-.018,0],[p(t2),ca(t2)+.012,0],[p(t),ca(t)+.012,0],16,C('#4a3a28'));g.quad([p(t2),ca(t2)-.018,-.005],[p(t),ca(t)-.018,-.005],[p(t),ca(t)+.012,-.005],[p(t2),ca(t2)+.012,-.005],16,C('#4a3a28'));}
        for(let t=.14;t<.84;t+=.1+az()*.06){const pw=.5+az()*.7,ph=.7+az()*.8,c=C(elige(['#e2d6bc','#a84a38','#c89a4e','#5e7a8a','#d8c4a0','#7a8a5e','#8a5a6a'])),x0=-w/2+t*w,yt=ca(t+.02);for(let k=0;k<4;k++){const f=q=>.06*Math.sin(q*2.2+t*30),xa=x0+k*pw/4,xb=xa+pw/4,m=k%2?.82:1;g.quad([xa,yt-ph,f(k)],[xb,yt-ph,f(k+1)],[xb,yt,0],[xa,yt,0],17,mu3(c,m*.92),mu3(c,m));g.quad([xb,yt-ph,f(k+1)-.01],[xa,yt-ph,f(k)-.01],[xa,yt,-.01],[xb,yt,-.01],17,mu3(c,m*.8),mu3(c,m*.86));}t+=pw/w;}}}
  }}
  const cs=CAJAS.filter(b=>b.casa);for(let i=0;i<70;i++){const b=cs[Math.floor((i+.5)*cs.length/70)];HUMOS.push([b.x+b.hw*.3,b.y1+b.sub+.3,b.z]);const g=gb(b.x,b.z);g.en(b.x+b.hw*.3,b.y1+b.sub*.5,b.z,b.r);g.caja(0,-.3,0,.6,1.1+b.sub*.5,.6,29,C('#e0c8b0'));}
  // matas de hierba en bordes y descampados
  for(let i=0;i<(movilG?900:3800);i++){let x,z;if(az()<.55){const v=elige(VIAS),j=Math.floor(az()*(v.p.length-1)),t=az(),a=v.p[j],b=v.p[j+1],L=dist(...a,...b),q=az()<.5?1:-1,o=v.w/2+aze(1.5,3);x=mez(a[0],b[0],t)-(b[1]-a[1])/L*o*q;z=mez(a[1],b[1],t)+(b[0]-a[0])/L*o*q;}else{x=aze(-345,345);z=aze(-345,345);}const y=H(x,z);if(y<-1||solido(x,y+.2,z)||enExcl(x,z,-2))continue;let ok=true;for(const v of VIAS)if(dPoli(x,z,v.p)<v.w/2+1.3){ok=false;break;}if(!ok)continue;
    const g=gb(x,z);g.en(x,y-.03,z,az()*6);const c=C(elige(['#8a8a4c','#a89a58','#6e7a40','#b8a868'])),n=movilG?4:7;for(let k=0;k<n;k++){const a=k*2.4,r=.05+k*.03,h=.22+az()*.3,X=Math.sin(a)*r,Z=Math.cos(a)*r,l=.1+az()*.12;g.quad([X-.025,0,Z],[X+.025,0,Z],[X+Math.sin(a)*l+.004,h,Z+Math.cos(a)*l],[X+Math.sin(a)*l-.004,h,Z+Math.cos(a)*l],16,mu3(c,.6),mu3(c,1.15));}}
}
// ---------- Red de caminos ----------
const NOD=[];
function red(){
  const pon=(x,z,v)=>{NOD.push({x,z,v,a:[]});return NOD.length-1;};const une=(a,b)=>{if(a!==b&&!NOD[a].a.includes(b)){NOD[a].a.push(b);NOD[b].a.push(a);}};
  VIAS.forEach((v,iv)=>{let ant=-1;for(let i=0;i<v.p.length-1;i++){const a=v.p[i],b=v.p[i+1],n=Math.max(1,Math.round(dist(...a,...b)/9));for(let k=i?1:0;k<=n;k++){const q=pon(mez(a[0],b[0],k/n),mez(a[1],b[1],k/n),iv);if(ant>=0)une(ant,q);ant=q;}}});
  const pl=[];for(const p of [[-46,2],[-46,-9],[-40,14],[-20,0],[0,0],[20,0],[40,0],[58,-6],[-6,-14],[25,12],[-24,12]])pl.push(pon(...p,99));
  for(let i=0;i<NOD.length;i++)for(let j=i+1;j<NOD.length;j++){const a=NOD[i],b=NOD[j];if(a.v===b.v&&a.v!==99)continue;const d=dist(a.x,a.z,b.x,b.z);if(d<(a.v===99||b.v===99?24:7)&&despejado(a.x,a.z,b.x,b.z))une(i,j);}
}
const nodoCerca=(x,z)=>{let m=1e9,q=0;for(let i=0;i<NOD.length;i++){const d=dist(x,z,NOD[i].x,NOD[i].z);if(d<m){m=d;q=i;}}return q;};
function ruta(x0,z0,x1,z1){
  const a=nodoCerca(x0,z0),b=nodoCerca(x1,z1),g=new Map([[a,0]]),de=new Map(),ab=[a],ce=new Set();
  while(ab.length){let mi=0,mf=1e9;for(let i=0;i<ab.length;i++){const n=NOD[ab[i]],f=g.get(ab[i])+dist(n.x,n.z,NOD[b].x,NOD[b].z);if(f<mf){mf=f;mi=i;}}const n=ab.splice(mi,1)[0];if(n===b)break;ce.add(n);
    for(const m of NOD[n].a){if(ce.has(m))continue;const c=g.get(n)+dist(NOD[n].x,NOD[n].z,NOD[m].x,NOD[m].z);if(c<(g.get(m)??1e9)){g.set(m,c);de.set(m,n);if(!ab.includes(m))ab.push(m);}}}
  const p=[{x:x1,z:z1}];let q=b;while(q!=null){p.unshift({x:NOD[q].x,z:NOD[q].z});q=de.get(q);}return p;
}

// ---------- Escena ----------
let escena,camara,rend,sol,hemi,cielo,agua,matCiudad,planoMapa;
function creaEscena(movil){
  movilG=movil;CEL=movil?320:512;
  escena=new T.Scene();camara=new T.PerspectiveCamera(62,1,.12,900);
  rend=new T.WebGLRenderer({canvas:document.getElementById('lienzo'),antialias:!movil,powerPreference:'high-performance'});
  rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.toneMapping=T.ACESFilmicToneMapping;rend.toneMappingExposure=1.15;
  escena.fog=new T.Fog('#cfd8dc',90,movil?330:470);
  hemi=new T.HemisphereLight('#d8e6f2','#c8a880',1.5);escena.add(hemi);
  sol=new T.DirectionalLight('#fff0d0',3);sol.castShadow=true;const q=movil?34:52;Object.assign(sol.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:260});sol.shadow.mapSize.set(movil?1024:2048,movil?1024:2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;escena.add(sol,sol.target);
  // relieve
  const pos=new Float32Array((N+1)*(N+1)*3),uv=new Float32Array((N+1)*(N+1)*2),idx=[];
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const k=j*(N+1)+i;pos[k*3]=i*PASO-L0;pos[k*3+1]=REJ[k];pos[k*3+2]=j*PASO-L0;uv[k*2]=i/N;uv[k*2+1]=1-j/N;if(i<N&&j<N){idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const tm=new T.CanvasTexture(pintaSuelo('suelo'));tm.colorSpace=T.SRGBColorSpace;tm.anisotropy=4;const ms=new T.CanvasTexture(pintaSuelo('mascara')),dp=texDetalle(1),dt=texDetalle(0);
  const mat=new T.MeshLambertMaterial({map:tm}),dl=texDetalle(2),dg=texDetalle(3);window.uCielo={value:new T.Color('#a8c4d0')};mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{masc:{value:ms},dp:{value:dp},dt:{value:dt},dl:{value:dl},dg:{value:dg},cie:uCielo,mojado:uMojado});s.fragmentShader='uniform sampler2D masc,dp,dt,dl,dg;uniform vec3 cie;uniform float mojado;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 mk=texture2D(masc,vMapUv).rgb;float lo=texture2D(dt,vMapUv*11.).r,lo2=texture2D(dt,vMapUv.yx*27.+.3).r;
    vec3 ti=mix(texture2D(dt,vMapUv*150.).rgb,texture2D(dt,vMapUv.yx*61.).rgb,.4),hi=mix(texture2D(dg,vMapUv*140.).rgb,texture2D(dg,vMapUv.yx*47.).rgb,.35);
    vec3 pi=texture2D(dp,vMapUv*150.).rgb*(.86+.3*lo2),lo3=texture2D(dl,vMapUv*138.).rgb*(.88+.24*lo2);
    float ca=smoothstep(.42,.58,mk.r),ac=smoothstep(.35,.6,mk.g+mk.r)*(1.-ca),hb=clamp(mk.b*1.4+(lo-.56)*2.6*step(.1,mk.b),0.,1.)*(1.-max(ca,ac));
    float bord=1.-abs(clamp((mk.r-.2)/.6,0.,1.)*2.-1.);
    vec3 de=mix(ti,hi*1.12,hb);de=mix(de,lo3*1.02,ac);de=mix(de,pi*1.06,ca);diffuseColor.rgb*=de*1.62*(1.-.42*bord*step(.05,mk.g+mk.r));
    float su=smoothstep(.5,.66,lo2)*ca*.35;diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.62,.48),su);diffuseColor.rgb*=1.-mojado*.38;charco=max(.22*mojado*max(ca,ac),smoothstep(.655-.13*mojado,.69-.1*mojado,lo)*max(ca,mojado*ac))*smoothstep(${window.LAM?'.6,.8':'.2,.45'},1.-pi.r);`).replace('void main() {','float charco=0.;\nvoid main() {').replace('#include <opaque_fragment>','float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.2);outgoingLight=mix(outgoingLight,mix(outgoingLight*.5,cie*.8,.2+.75*fr),charco*.8);\n#include <opaque_fragment>');};
  const ter=new T.Mesh(g,mat);ter.receiveShadow=true;escena.add(ter);
  const lejos=new T.Mesh(new T.RingGeometry(L0-1,1400,48,1),new T.MeshLambertMaterial({color:'#9a9560'}));lejos.geometry=new T.PlaneGeometry(3000,3000);lejos.rotation.x=-Math.PI/2;lejos.position.y=-6.6;escena.add(lejos);
  // agua
  agua=new T.Mesh(new T.PlaneGeometry(190,800,1,1),new T.ShaderMaterial({uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0},luz:{value:1},cie:{value:new T.Color('#a8c4d0')},sd:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color()}}]),fog:true,
    vertexShader:'varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:'varying vec3 w;uniform float t,luz;uniform vec3 cie,sd,sc;\n#include <fog_pars_fragment>\nvec2 ola(vec2 p,vec2 d,float f,float v,float a){return d*cos(dot(p,d)*f+t*v)*a;}void main(){vec2 p=w.xz;vec2 q=ola(p,vec2(.8,.6),.9,1.1,.07)+ola(p,vec2(-.5,.86),1.7,1.7,.05)+ola(p,vec2(.2,-.98),3.1,2.3,.035)+ola(p+sin(p.yx*.7),vec2(-.95,.3),5.3,3.1,.028);float dq=length(cameraPosition-w);q*=1./(1.+dq*.035);q+=.03*vec2(sin(p.x*.13+p.y*.21+t*.5),cos(p.y*.17-p.x*.09+t*.4));vec3 n=normalize(vec3(q.x,1.,q.y)),v=normalize(cameraPosition-w);float f=.04+.96*pow(1.-max(dot(v,n),0.),4.);vec3 c=mix(vec3(.09,.135,.085)+.02*sin(p.y*.05+p.x*.11),cie*vec3(.62,.74,.8),clamp(f*1.1,0.,1.));float e=max(dot(reflect(-v,n),normalize(sd)),0.);c+=sc*(pow(e,180.)*1.6+pow(e,18.)*.12);gl_FragColor=vec4(c*luz,1.);\n#include <fog_fragment>\ngl_FragColor.rgb*=mix(1.,.86,vFogDepth/470.);\n#include <colorspace_fragment>\n}'}));
  agua.rotation.x=-Math.PI/2;agua.position.set(-268,AGUA,0);escena.add(agua);
  // cielo
  cielo=new T.Mesh(new T.SphereGeometry(800,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{arr:{value:new T.Color()},hor:{value:new T.Color()},sd:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color()},t:{value:0},noche:{value:0}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 d;uniform vec3 arr,hor,sd,sc;uniform float t,noche;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,arr,pow(y,.55));float s=max(dot(v,sd),0.);c+=sc*(pow(s,500.)*3.+pow(s,9.)*.28);vec2 p=v.xz/(y+.14)*1.25+t*.008;p+=.35*vec2(n(p*1.7),n(p*1.7+9.));float k=n(p)*.5+n(p*2.1+3.)*.26+n(p*4.3)*.14+n(p*9.)*.07+n(p*18.)*.03;vec2 so=normalize(sd.xz+.001)*.16;float k2=n(p+so)*.5+n(p*2.1+3.+so*2.)*.26+n(p*4.3+so*4.)*.14;float lu=clamp((k-k2+.06)*4.5+.45,0.,1.);float ta=smoothstep(.47,.72,k)*smoothstep(.015,.22,y);vec3 nu=mix(mix(arr,hor,.55)*.78,mix(vec3(1.),sc,.35)*1.02,lu);nu+=sc*pow(s,6.)*.35*(1.-ta);c=mix(c,nu*(1.-noche*.86),ta*.88);float ci=n(vec2(p.x*.6,p.y*3.4)+4.)*n(p*1.3);c=mix(c,vec3(1.)*(1.-noche*.9),smoothstep(.3,.6,ci)*.22*smoothstep(.08,.4,y));if(noche>.3){vec2 q=floor(v.xz/(y+.3)*130.);c+=step(.9965,h(q))*noche*y*1.4;}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));
  escena.add(cielo);
  const [atl,emi]=pintaAtlas();matCiudad=new T.MeshLambertMaterial({map:atl,vertexColors:true,emissiveMap:emi,emissive:'#ffffff',emissiveIntensity:0,side:T.FrontSide});if(!movil){matCiudad.bumpMap=atl;matCiudad.bumpScale=2.2;}
  ciudad();detalles();gradas2();adornos();red();
  for(const k in trozos){const m=trozos[k].malla3(matCiudad);m.castShadow=m.receiveShadow=true;escena.add(m);trozos[k]=null;}
  // andamios del teatro (hasta el 55 a. C.)
  const an=new GB();for(let i=0;i<9;i++)for(let y=0;y<3;y++){const z=-239+i*6;an.en(-219.4,0,z,0);an.cil(0,0,0,.08,.08,14,5,16,C('#8a6238'));an.caja(0,4*(y+1),3,.9,.1,6,15,C('#c69a62'));}window.andamio=an.malla3(matCiudad);escena.add(andamio);
  // plano
  planoMapa=pintaSuelo('mapa');const c=planoMapa.getContext('2d'),k=1024/(2*L0);for(const o of PUESTAS){c.save();c.translate((o.x+L0)*k,(o.z+L0)*k);c.transform(o.c,-o.s,o.s,o.c,0,0);c.fillStyle='#b98a5c';c.fillRect(-o.hw*k,-o.hd*k,2*o.hw*k,2*o.hd*k);c.restore();}
  for(const b of CAJAS)if(!b.casa&&b.hw*b.hd>14&&!b.rampa&&b.hw<30&&b.hd<30){c.save();c.translate((b.x+L0)*k,(b.z+L0)*k);c.transform(b.c,-b.s,b.s,b.c,0,0);c.fillStyle='#8c3a2a';c.fillRect(-b.hw*k,-b.hd*k,2*b.hw*k,2*b.hd*k);c.restore();}
}
let hora=9;
const PAL=[[0,'#0a1226','#1c2740','#5a6a9a',.35,.5],[5,'#16213f','#5a4a5a','#7a7aa0',.4,.55],[6.4,'#4f74ac','#f2a368','#ff9a52',2.3,.85],[9,'#4f8fcf','#dbe3e0','#fff0d0',2.9,1.5],[15,'#4a8acb','#e2e4d8','#ffeec8',3,1.5],[17.2,'#4f7cb4','#eec28e','#ffc27a',2.9,1.2],[18.7,'#4a5f96','#f28e4e','#ff8238',2.5,.85],[20,'#1c2748','#7a4f5a','#8080a8',.5,.6],[24,'#0a1226','#1c2740','#5a6a9a',.35,.5]];
const _a=new T.Color(),_b=new T.Color();let noche=0;
function luces(px,pz,t){
  let i=0;while(PAL[i+1][0]<hora)i++;const a=PAL[i],b=PAL[i+1],k=(hora-a[0])/(b[0]-a[0]),mc=n=>_a.set(a[n]).lerp(_b.set(b[n]),k);
  noche=1-suave(.5,1.5,mez(a[4],b[4],k));
  const u=cielo.material.uniforms;u.arr.value.copy(mc(1));u.hor.value.copy(mc(2));escena.fog.color.copy(mc(2));u.sc.value.copy(mc(3));sol.color.copy(u.sc.value);sol.intensity=mez(a[4],b[4],k);hemi.intensity=mez(a[5],b[5],k)*1.38;u.t.value=t;u.noche.value=noche;
  const dia=hora>5.6&&hora<19.4,an=dia?(hora-5.6)/13.8*Math.PI:((hora+4.6)%24)/10.2*Math.PI,sx=Math.cos(an),sy=Math.max(.22,Math.sin(an));u.sd.value.set(sx,sy,.45).normalize();if(!dia)u.sd.value.set(sx,.6,.5).normalize();
  const paso=2,qx=Math.round(px/paso)*paso,qz=Math.round(pz/paso)*paso;sol.target.position.set(qx,H(qx,qz),qz);sol.position.copy(sol.target.position).addScaledVector(u.sd.value,120);
  agua.material.uniforms.t.value=t;agua.material.uniforms.luz.value=mez(1,.25,noche);agua.material.uniforms.cie.value.copy(u.hor.value);agua.material.uniforms.sd.value.copy(u.sd.value);agua.material.uniforms.sc.value.copy(u.sc.value);if(typeof matiza==='function'&&gotas)matiza();uCielo.value.copy(u.hor.value).lerp(u.arr.value,.4);matCiudad.emissiveIntensity=noche*1.1;
}
