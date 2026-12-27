'use strict';
/* Conexión SCORM 1.2 con Moodle (con copia de seguridad en el navegador) */
const SCORM = {
  api:null, ok:false, student:'local', name:'', start:Date.now(), warned:false,
  findAPI(win){
    let tries=0;
    while(win && !win.API && win.parent && win.parent!==win && tries<12){ win=win.parent; tries++; }
    return win && win.API ? win.API : null;
  },
  init(){
    try{
      this.api = this.findAPI(window) || (window.opener ? this.findAPI(window.opener) : null);
    }catch(e){ this.api=null; }
    if(!this.api) return false;
    try{
      const r=this.api.LMSInitialize('');
      this.ok = (r===true || r==='true');
    }catch(e){ this.ok=false; }
    if(this.ok){
      const st=this.get('cmi.core.lesson_status');
      if(!st || st==='not attempted') this.set('cmi.core.lesson_status','incomplete');
      this.student=this.get('cmi.core.student_id')||'moodle';
      this.name=this.get('cmi.core.student_name')||'';
      this.set('cmi.core.score.min','0'); this.set('cmi.core.score.max','100');
      this.commit();
    }
    return this.ok;
  },
  get(k){ if(!this.ok) return ''; try{ return String(this.api.LMSGetValue(k)||''); }catch(e){ return ''; } },
  set(k,v){ if(!this.ok) return false; try{ const r=this.api.LMSSetValue(k,String(v)); return r===true||r==='true'; }catch(e){ return false; } },
  commit(){ if(!this.ok) return; try{ this.api.LMSCommit(''); }catch(e){} },
  sessionTime(){
    const s=Math.floor((Date.now()-this.start)/1000);
    const h=Math.floor(s/3600), m=Math.floor(s%3600/60), ss=s%60;
    return String(h).padStart(4,'0')+':'+String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');
  },
  finish(){
    if(!this.ok) return;
    this.set('cmi.core.session_time', this.sessionTime());
    this.set('cmi.core.exit', (G && G.over) ? '' : 'suspend');
    this.commit();
    try{ this.api.LMSFinish(''); }catch(e){}
    this.ok=false;
  },
  key(){ return 'cunaImperios_'+this.student; },
  stamp(){ const d=new Date(); return [d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':'); },
  // registra una respuesta a una pregunta de historia (cmi.interactions de SCORM 1.2)
  interaction(id, response, correct, ok){
    if(!this.ok) return;
    const n=parseInt(this.get('cmi.interactions._count')||'0',10)||0, k='cmi.interactions.'+n+'.';
    this.set(k+'id', id); this.set(k+'type','choice'); this.set(k+'time', this.stamp());
    this.set(k+'student_response', response); this.set(k+'correct_responses.0.pattern', correct);
    this.set(k+'result', ok?'correct':'wrong'); this.set(k+'weighting','1');
    this.commit();
  },
};
// jugador cuyo progreso se envía a Moodle
function scormPlayer(){ if(!G) return 0; if(G.mm==='corr') return G.human; const hs=G.players.map((P,p)=>!P.ai?p:-1).filter(p=>p>=0); return hs.length?hs[0]:0; }
function reportProgress(){
  if(!SCORM.ok || !G || typeof OBJETIVOS==='undefined') return;
  const p=scormPlayer(), P=G.players[p]; if(!P) return;
  const req=(CFG.objetivosObligatorios||[]).filter(id=>OBJETIVOS.some(o=>o.id===id));
  OBJETIVOS.forEach((o,k)=>{ const done=objDone(p,o.id); const b='cmi.objectives.'+k+'.'; SCORM.set(b+'id',o.id); SCORM.set(b+'status', done?'completed':'incomplete'); SCORM.set(b+'score.raw', done?'100':'0'); SCORM.set(b+'score.min','0'); SCORM.set(b+'score.max','100'); });
  let raw;
  if(CFG.nota==='objetivos' && req.length) raw=100*req.filter(id=>objDone(p,id)).length/req.length;
  else if(CFG.nota==='preguntas') raw=P.qTot?100*P.qOk/P.qTot:0;
  else { let best=1; G.players.forEach((Q,i)=>{ if(Q.alive&&!Q.barb) best=Math.max(best,score(i)); }); raw=100*score(p)/best; }
  SCORM.set('cmi.core.score.raw', String(Math.round(clamp(raw,0,100))));
  const allReq = req.length ? req.every(id=>objDone(p,id)) : false;
  if(allReq || G.over) SCORM.set('cmi.core.lesson_status','completed');
}

// formato: <modo><turno>|<datos>   modo B = base64, U = UTF-16
function packSave(){
  const json=serialize();
  let data=LZString.compressToBase64(json), mode='B';
  if(data.length>3990){ data=LZString.compressToUTF16(json); mode='U'; }
  return mode+G.turn+'|'+data;
}
function unpackSave(s){
  if(!s || s.length<3) return null;
  const bar=s.indexOf('|'); if(bar<0) return null;
  const mode=s[0], turn=+s.slice(1,bar), data=s.slice(bar+1);
  const json = mode==='U' ? LZString.decompressFromUTF16(data) : LZString.decompressFromBase64(data);
  if(!json) return null;
  return {turn, json};
}
function saveGame(){
  if(!G) return;
  const s=packSave();
  try{ localStorage.setItem(SCORM.key(), s); }catch(e){}
  if(SCORM.ok){
    const ok=SCORM.set('cmi.suspend_data', s);
    if(!ok && !SCORM.warned){
      SCORM.warned=true;
      HOOK.log('⚠️ La partida es demasiado grande para guardarse en Moodle. Se guarda en este navegador; usa Menú › Exportar para llevarla a otro equipo.');
    }
    SCORM.set('cmi.core.lesson_location', 'turno '+G.turn);
    reportProgress();
    SCORM.commit();
  }
}
function loadSaved(){
  let a=null, b=null;
  if(SCORM.ok) a=unpackSave(SCORM.get('cmi.suspend_data'));
  try{ b=unpackSave(localStorage.getItem(SCORM.key())); }catch(e){}
  const best = a && b ? (b.turn>a.turn ? b : a) : (a||b);
  return best;
}
function clearSaved(){
  try{ localStorage.removeItem(SCORM.key()); }catch(e){}
  if(SCORM.ok){ SCORM.set('cmi.suspend_data',''); SCORM.commit(); }
}
