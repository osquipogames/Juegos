// ===== Sonido: todo sintetizado en el navegador =====
let AC=null,SAL=null,MUS=null,ECO=null,AMB=null,RUI=null,volumen=.7,musica=true;
function abreSonido(){
  if(AC){if(AC.state==='suspended')AC.resume();return;}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();SAL=AC.createGain();SAL.gain.value=volumen;{const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;SAL.connect(c).connect(AC.destination);}MUS=AC.createGain();MUS.gain.value=.3;MUS.connect(SAL);AMB=AC.createGain();AMB.gain.value=1;AMB.connect(SAL);
    {const n=AC.sampleRate*1.5|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*.45;d[i]=y*Math.pow(1-i/n,3.2);}}const c=AC.createConvolver();c.buffer=b;ECO=AC.createGain();ECO.gain.value=.5;ECO.connect(c).connect(SAL);const e=AC.createGain();e.gain.value=.4;MUS.connect(e).connect(ECO);}
    RUI=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=RUI.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    creaAmbiente();compas();}catch(e){AC=null;}
}
function ruidoS(t,f0,f1,q,v,tipo='bandpass',d=0){if(!AC)return;const n=AC.currentTime+d,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=RUI;s.playbackRate.value=.8+Math.random()*.4;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(f).connect(g).connect(SAL);s.start(n,Math.random()*.5,t+.02);}
function tono(f,t,v,tipo='sine',f1,d=0,sal){if(!AC)return;const n=AC.currentTime+d,o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(f,n);if(f1)o.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(.0008,n);g.gain.exponentialRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(sal||SAL);o.start(n);o.stop(n+t+.02);}
function sonido(q){
  if(!AC)return;
  ({aire:()=>ruidoS(.16,700,2200,1.2,.12),golpe:()=>{tono(150,.13,.5,'sine',55);ruidoS(.09,1300,300,.8,.35);},corte:()=>{ruidoS(.14,4200,900,1,.3);tono(170,.12,.35,'sine',60);},
    parada:()=>{for(const f of [2100,3170,4630])tono(f,.5,.11,'triangle',f*.99);ruidoS(.05,6000,3000,.7,.3);},escudo:()=>{tono(230,.1,.35,'triangle',120);ruidoS(.07,1800,700,1.4,.3);},
    caida:()=>{tono(95,.22,.5,'sine',38);ruidoS(.2,600,160,.7,.3);},moneda:()=>{tono(1850,.12,.12,'triangle');tono(2480,.25,.12,'triangle',null,.06);},paso:()=>ruidoS(.05,900,350,.8,.045),casco:()=>{tono(190,.05,.12,'triangle',90);ruidoS(.04,1500,700,1.5,.07);},
    exito:()=>{[392,494,587,784].forEach((f,i)=>{tono(f,.5,.13,'triangle',null,i*.12);tono(f*2,.4,.04,'sine',null,i*.12);});},fallo:()=>{[330,294,247,196].forEach((f,i)=>tono(f,.5,.14,'triangle',null,i*.18));},
    tuba:()=>{for(const [f,d] of [[196,0],[196,.28],[294,.42]]){tono(f,.6,.13,'sawtooth',null,d);tono(f*1.005,.6,.08,'square',null,d);}},toque:()=>tono(660,.07,.06,'triangle'),fuego:()=>ruidoS(.5,500,900,.5,.12),agua:()=>ruidoS(.4,900,300,.8,.2),latigo:()=>{ruidoS(.08,2500,7000,1.5,.35);}
  })[q]?.();
}

// ---------- Ambiente: gente, río, viento, fuego, Circo y sucesos sueltos ----------
const LAZO={};
function lazo(n,tipo,f,q,lfo,prof){const r=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();r.buffer=RUI;r.loop=true;r.playbackRate.value=.6+Math.random()*.5;b.type=tipo;b.frequency.value=f;b.Q.value=q;g.gain.value=0;
  let s=r.connect(b);if(lfo){const t=AC.createGain(),o=AC.createOscillator(),p=AC.createGain();t.gain.value=1-prof;o.frequency.value=lfo;p.gain.value=prof;o.connect(p).connect(t.gain);o.start();s=s.connect(t);}
  s.connect(g).connect(AMB);r.start(0,Math.random());(LAZO[n]=LAZO[n]||[]).push(g);}
function creaAmbiente(){lazo('gente','bandpass',430,1.1,.37,.35);lazo('gente','bandpass',860,1.6,.61,.45);lazo('gente','bandpass',1500,2.2,1.3,.6);lazo('rio','lowpass',420,.4,.23,.3);lazo('rio','bandpass',1400,.7,.5,.5);lazo('viento','lowpass',260,.6,.11,.6);lazo('fuego','lowpass',700,.5,7.3,.45);lazo('circo','bandpass',620,.7,.5,.3);lazo('circo','bandpass',1250,.9,.83,.45);}
const nivel=(n,v)=>{for(const g of LAZO[n]||[])g.gain.setTargetAtTime(v,AC.currentTime,.6);};
// Voz de pregonero: una sierra pasada por dos formantes
const VOC={a:[730,1150],e:[480,1900],o:[480,860],i:[320,2300],u:[330,760]};
function voz(t0,f,dur,v,voc,sube=1){const n=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain(),vi=AC.createOscillator(),vg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,n);o.frequency.linearRampToValueAtTime(f*sube,n+dur);vi.frequency.value=5.3;vg.gain.value=f*.012;vi.connect(vg).connect(o.frequency);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.05);g.gain.setValueAtTime(v,n+dur*.7);g.gain.linearRampToValueAtTime(.0001,n+dur);
  for(const [k,F] of VOC[voc].entries()){const b=AC.createBiquadFilter(),q=AC.createGain();b.type='bandpass';b.frequency.value=F;b.Q.value=7;q.gain.value=k?.55:1;o.connect(b).connect(q).connect(g);}const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=2200;g.connect(l);l.connect(AMB);l.connect(ECO);o.start(n);vi.start(n);o.stop(n+dur+.05);vi.stop(n+dur+.05);}
function pregon(v){const f=el([118,135,150,205,228]),p=el([['e','o'],['a','o','e'],['o','i','a'],['a','e'],['u','a','o']]);let t=0;p.forEach((q,i)=>{const d=i===p.length-1?.5+Math.random()*.4:.16+Math.random()*.1;voz(t,f*[1,1.12,1.25][Math.min(2,i)],d,v,q,i===p.length-1?.84:1.04);t+=d+.03;});}
function clamor(v=.3,t=1.8){if(!AC)return;const n=AC.currentTime;for(const [F,q] of [[560,.8],[1150,1.1],[2100,1.6]]){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=RUI;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(F*.8,n);b.frequency.linearRampToValueAtTime(F*1.25,n+t*.35);b.frequency.linearRampToValueAtTime(F*.85,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v*(F>2000?.3:.8),n+t*.3);g.gain.exponentialRampToValueAtTime(.0006,n+t);s.connect(b).connect(g);g.connect(AMB);g.connect(ECO);s.start(n,Math.random()*.8);s.stop(n+t+.05);}for(let i=0;i<4;i++)voz(Math.random()*t*.4,el([150,180,240,290]),.5+Math.random()*.5,v*.10,el(['a','e','o']),.92);}
const SUCESO={
  pregon:v=>pregon(.16*v),
  yunque:v=>{for(let i=0;i<4;i++){const d=i*.42+(i%2)*.05;for(const [f,a] of [[1720,.10],[2810,.07],[4150,.05]])tono(f,.38,a*v*(i%2?.5:1),'triangle',f*.995,d,AMB);ruidoS(.03,5000,2500,1,.10*v,'bandpass',d);}},
  perro:v=>{const n=1+(Math.random()*3|0),f=300+Math.random()*160;for(let i=0;i<n;i++){voz(i*.32,f,.13,.20*v,'a',.62);}},
  gallo:v=>{const f=560;voz(0,f,.14,.10*v,'i',1.15);voz(.2,f*1.2,.13,.10*v,'i',1.1);voz(.38,f*1.55,.7,.13*v,'i',.72);},
  pajaro:v=>{const f=2600+Math.random()*1500,n=3+(Math.random()*4|0);for(let i=0;i<n;i++)tono(f*(1+.12*(i%2)),.07,.035*v,'sine',f*(1.25-.2*(i%3)),i*.10,AMB);},
  grillo:v=>{const f=4100+Math.random()*500;for(let k=0;k<3;k++)for(let i=0;i<4;i++)tono(f,.028,.022*v,'sine',null,k*.55+i*.045,AMB);},
  cigarra:v=>{for(let i=0;i<26;i++)ruidoS(.03,5200,4700,9,.045*v*Math.sin(Math.PI*(i+1)/27),'bandpass',i*.045);},
  buho:v=>{tono(390,.28,.09*v,'sine',360,0,ECO);tono(375,.5,.10*v,'sine',335,.42,ECO);},
  trueno:v=>{const n=AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),t=3.2;s.buffer=RUI;s.loop=true;s.playbackRate.value=.35;b.type='lowpass';b.frequency.setValueAtTime(420,n);b.frequency.exponentialRampToValueAtTime(60,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.8*v,n+.08);g.gain.linearRampToValueAtTime(.25*v,n+.5);g.gain.linearRampToValueAtTime(.5*v,n+.9);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(b).connect(g).connect(AMB);s.start(n);s.stop(n+t+.1);},
  relincho:v=>{const f=720;for(let i=0;i<9;i++)voz(i*.075,f*(1.1-i*.05)*(i%2?1.08:.94),.07,.08*v,'e',.97);},
  risa:v=>{const f=el([190,250]);for(let i=0;i<5;i++)voz(i*.15,f*(1.2-i*.05),.09,.06*v,'a',.85);}
};
const reSuc={};let relSon=0,zonaS={};
function suceso(q,cada,v,dt){if(v<=.03)return;reSuc[q]=(reSuc[q]??Math.random()*cada)-dt;if(reSuc[q]<=0){reSuc[q]=cada*(.5+Math.random());SUCESO[q](v);}}
const FRAGUA=[[9,-62.5],[-150,146]];
function pasoSonido(dt){
  if(!AC||AC.state!=='running')return;relSon-=dt;const z=zonaS;
  if(relSon<=0){relSon=.35;const port=modo==='portada',x=port?0:J.x,zz=port?0:J.z,ci=Math.hypot(Math.max(0,Math.abs(x-5)-110),Math.max(0,Math.abs(zz-215)-24));let n=0;for(const h of GENTE)if(h.st!=='ko'&&dist(h.x,h.z,x,zz)<24)n++;
    const fo=suave(95,30,Math.hypot(x,zz)),rio=Math.max(0,dPoli(x,zz,RIO)-anchoRio(zz)),ci_=suave(330,210,Math.hypot(x,zz)),no=noche,al=J.y-H(J.x,J.z);
    z.dia=1-no;z.urb=port?.6:ci_;z.foro=fo;z.fr=port?0:Math.max(...FRAGUA.map(f=>suave(42,5,dist(f[0],f[1],x,zz))));z.carr=!!J.enCarrera;
    nivel('gente',(.05*Math.min(1,n/14)+.055*fo+.018*z.urb)*(1-.72*no)*(1-.4*clima.v));nivel('rio',.11*suave(38,0,rio));nivel('viento',.05+.07*(1-z.urb)+.10*suave(2,12,al)+.05*clima.v);nivel('circo',z.carr?.12:0);
    let fu=0;if(MI?.fuegos)for(const f of MI.fuegos)fu=Math.max(fu,suave(34,3,dist(f[0],f[1],x,zz)));if(no>.3)for(const [a] of ncA)fu=Math.max(fu,.35*suave(9,1.5,dist(a[0],a[2],x,zz)));if(J.arde>0)fu=1;nivel('fuego',.22*fu);
    AMB.gain.setTargetAtTime(modo==='dialogo'?.8:1.8,AC.currentTime,.4);MUS.gain.setTargetAtTime((modo==='dialogo'?.17:.3)*(J.combate>0?1:[1,1.6,2.3,1.15][actoL]),AC.currentTime,.5);}
  if(modo!=='juego')return;const seco=1-clima.v,c=1-z.urb;
  suceso('pregon',7,z.dia*Math.max(z.foro,z.urb*.55)*seco,dt);suceso('risa',16,z.urb*.7*seco,dt);suceso('yunque',5,z.fr*z.dia,dt);suceso('perro',26,.25+.5*noche*z.urb,dt);
  if(hora>4.8&&hora<7.5)suceso('gallo',13,.8,dt);suceso('pajaro',5,z.dia*(.25+.75*c)*seco,dt);if(actoL!==2)suceso('cigarra',11,z.dia*c*seco,dt);suceso('grillo',1.9,noche*(.35+.65*c)*seco,dt);suceso('buho',24,noche*(.4+.6*c),dt);
  if(clima.v>.6)suceso('trueno',15,.5+.5*Math.random(),dt);if(!z.carr)suceso('relincho',30,CABALLOS.some(q=>dist(q.x,q.z,J.x,J.z)<22)?.8:0,dt);if(z.carr)suceso('clamor',5,1,dt);
}
SUCESO.clamor=v=>clamor(.26*v,2.2);
// ---------- Música: cuatro actos, cuatro maneras ----------
// Cuerda pulsada (Karplus-Strong), doble flauta de lengüeta (tibia), trompa de guerra (cornu), pandero y sistro
const CUER={};
function cuerda(f,t,v,d=0){const k=f.toFixed(1);let b=CUER[k];if(!b){const R=AC.sampleRate,N=R/f|0,n=R*2.2|0;b=CUER[k]=AC.createBuffer(1,n,R);const x=b.getChannelData(0),l=new Float32Array(N);let y=0;for(let i=0;i<N;i++){y+=((Math.random()*2-1)-y)*.55;l[i]=y;}for(let i=0,p=0;i<n;i++){const q=(p+1)%N;x[i]=l[p]*1.6;l[p]=(l[p]*.5+l[q]*.5)*.9965;p=q;}}
  const n=AC.currentTime+d,s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.setValueAtTime(v,n);g.gain.setTargetAtTime(.0001,n+t*.6,t*.3);s.connect(g).connect(MUS);s.start(n);s.stop(n+Math.min(2.2,t*2));}
function tibia(f,t,v,d=0){const n=AC.currentTime+d,o=AC.createOscillator(),p=AC.createOscillator(),b=AC.createBiquadFilter(),c=AC.createBiquadFilter(),g=AC.createGain(),vi=AC.createOscillator(),vg=AC.createGain();o.type='sawtooth';p.type='square';o.frequency.setValueAtTime(f*.97,n);o.frequency.linearRampToValueAtTime(f,n+.06);p.frequency.value=f*1.003;vi.frequency.value=5.1;vg.gain.setValueAtTime(0,n);vg.gain.linearRampToValueAtTime(f*.008,n+t*.6);vi.connect(vg).connect(o.frequency);b.type='bandpass';b.frequency.value=Math.min(2600,f*3.2);b.Q.value=1.1;c.type='lowpass';c.frequency.value=2400;
  g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.05);g.gain.setValueAtTime(v*.85,n+t*.75);g.gain.linearRampToValueAtTime(.0001,n+t);const q=AC.createGain();q.gain.value=.35;o.connect(b);p.connect(q).connect(b);b.connect(c).connect(g).connect(MUS);for(const w of [o,p,vi]){w.start(n);w.stop(n+t+.03);}}
function trompa(f,t,v,d=0){const n=AC.currentTime+d,g=AC.createGain(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(300,n);b.frequency.linearRampToValueAtTime(1500,n+.12);b.frequency.linearRampToValueAtTime(700,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.08);g.gain.setValueAtTime(v,n+t*.7);g.gain.linearRampToValueAtTime(.0001,n+t);for(const k of [1,1.004]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.connect(b);o.start(n);o.stop(n+t+.03);}b.connect(g).connect(MUS);}
const pandero=(v,gr_=1,d=0)=>{tono(gr_?92:150,.24,v,'sine',gr_?48:95,d,MUS);ruidoS(.06,gr_?700:2400,gr_?250:1500,.8,v*.16,'bandpass',d);};
const sistro=(v,d=0)=>{for(const f of [5200,6900,8300])tono(f,.07,v,'triangle',null,d,MUS);};
// escala en semitonos desde la nota base; p = duración del tiempo en ms
const MODOS=[{b:220,e:[0,1,3,5,7,8,10],p:235,n:'lira'},{b:146.83,e:[0,2,3,5,7,9,10],p:205,n:'marcha'},{b:196,e:[0,1,3,5,6,8,10],p:300,n:'duelo'},{b:174.61,e:[0,2,4,6,7,9,11],p:210,n:'paz'}];
let com=0,frase=[],mot=null,modoM=-1;
const nota=(M,g)=>M.b*Math.pow(2,(M.e[((g%7)+7)%7]+12*Math.floor(g/7))/12);
function motivo(){let g=el([0,2,4,7]);const l=[];for(let i=0;i<8;i++){l.push(i===0||Math.random()<.62?g:null);g=lim(g+el([-2,-1,-1,1,1,2,3]),-2,10);}return l;}
function frases(){ // forma A A' B A'' para que se reconozca la melodía
  const A=motivo(),B=motivo(),v=[...A];v[7]=0;v[6]=1;const w=[...A];w[5]=w[5]==null?4:w[5]+1;w[7]=4;return [...A,...w,...B,...v];}
function compas(){
  let es=240;
  try{if(AC&&musica&&!document.hidden&&AC.state==='running'){const ac=typeof actoL==='number'?actoL:0,M=MODOS[ac];if(modoM!==ac){modoM=ac;mot=null;com=0;}
    const lucha=window.J&&J.combate>0&&modo==='juego',jefe=lucha&&!$('jefe').hidden,i=com%32;es=lucha?(jefe?165:188):M.p*(noche>.6?1.2:1);if(!mot||(com%64===0))mot=frases();const q=mot[i];
    if(lucha){const p=com%16;
      if([0,3,6,8,11,14].includes(p))pandero(p%8===0?.55:.36,1);if(p%4===2)pandero(.22,0);if(jefe&&p%2)pandero(.15,0);
      if(p%2===0)cuerda(nota(M,[0,0,4,0,1,0,4,2][p/2])/2,.35,.42);if(p===0&&com%32===0)trompa(M.b/2,1.1,.16),trompa(M.b*.75,1.1,.10);if(p===8)trompa(nota(M,1)/2,.7,.13);
      if(com%32>=16&&q!=null&&p%2===0)tibia(nota(M,q+(jefe?7:0)),.3,.10);if(ac===3&&p%4===0)sistro(.02);}
    else if(M.n==='lira'){if(q!=null&&com%64<48)cuerda(nota(M,q),1.2,.5);if(i%8===0)cuerda(M.b/2,2,.42);if(i%16===12)cuerda(nota(M,4)/2,1.4,.25);}
    else if(M.n==='marcha'){const p=com%8;if(p===0)pandero(.20);if(p===3||p===6)pandero(.10,0);if(i%4===0)cuerda(nota(M,[0,4,3,4][(i/4)%4])/1,.9,.36);if(com%64>=16&&q!=null&&i%2===0)tibia(nota(M,q)*2,.42,.085);if(com%128===0)trompa(M.b,1.5,.07),trompa(M.b*1.5,1.2,.05,.5);}
    else if(M.n==='duelo'){if(i%16===0){tibia(M.b/2,4.4,.075);tibia(nota(M,i?4:2)/2,4.2,.045,.3);}if(i%16===8)pandero(.16);if(com%96<64&&q!=null&&i%3!==1)tibia(nota(M,Math.min(7,q)),.75,.07);if(i%8===5)cuerda(nota(M,2)/2,1.8,.25);}
    else{const ar=[0,4,7,9,7,4,2,4];cuerda(nota(M,ar[i%8]+[0,0,3,1][(i/8)|0]),.9,i%4?.22:.34);if(i%8===0)cuerda(M.b/2,2,.35);if(com%96>=32&&q!=null&&i%2===0){tibia(nota(M,q)*2,.46,.06);tibia(nota(M,q-2)*2,.46,.035);}if(i%8===4)sistro(.012);}
    com++;}}catch(e){}
  setTimeout(compas,es);
}
