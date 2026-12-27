'use strict';
/* Cuna de Imperios — datos del juego (contenido original) */

const TERRAIN = [
  // f = comida, p = producción, t = comercio, mv = coste de movimiento, def = bonus defensivo
  {id:'ocean',    n:'Océano',    f:1,p:0,t:2,mv:99,def:1,   col:'#2b6cb0'},
  {id:'grass',    n:'Pradera',   f:2,p:0,t:0,mv:1, def:1,   col:'#6fb24a'},
  {id:'plains',   n:'Llanura',   f:1,p:1,t:0,mv:1, def:1,   col:'#b9b25a'},
  {id:'forest',   n:'Bosque',    f:1,p:2,t:0,mv:2, def:1.25,col:'#3f7d3a'},
  {id:'hills',    n:'Colinas',   f:1,p:0,t:0,mv:2, def:1.5, col:'#a08a55'},
  {id:'mountain', n:'Montañas',  f:0,p:1,t:0,mv:3, def:2,   col:'#8a8580'},
  {id:'desert',   n:'Desierto',  f:0,p:1,t:0,mv:1, def:1,   col:'#e2cf8c'},
  {id:'tundra',   n:'Tundra',    f:1,p:0,t:0,mv:1, def:1,   col:'#b7c4c0'},
];
const T_OCEAN=0,T_GRASS=1,T_PLAINS=2,T_FOREST=3,T_HILLS=4,T_MOUNT=5,T_DESERT=6,T_TUNDRA=7;

// Recursos especiales por terreno
const SPECIAL = [
  {n:'Peces',   ic:'🐟', f:2,p:0,t:0},
  {n:'Ganado',  ic:'🐄', f:1,p:1,t:0},
  {n:'Trigo',   ic:'🌾', f:2,p:0,t:0},
  {n:'Caza',    ic:'🦌', f:1,p:1,t:0},
  {n:'Carbón',  ic:'⚫', f:0,p:2,t:0},
  {n:'Oro',     ic:'💰', f:0,p:0,t:5},
  {n:'Oasis',   ic:'🌴', f:3,p:0,t:1},
  {n:'Pieles',  ic:'🦊', f:0,p:0,t:3},
];

// Mejoras (bits): 1 regadío, 2 mina, 4 camino
const IMP_IRR=1, IMP_MINE=2, IMP_ROAD=4;
const CAN_IRR  = [0,1,1,0,1,0,1,1];
const MINE_P   = [0,0,0,0,3,2,1,0];
const ROAD_T   = [0,1,1,0,0,0,1,0];
const WORK_TURNS = {
  road:[0,2,2,4,4,6,2,2],
  irr: [0,5,5,0,10,0,5,5],
  mine:[0,0,0,0,10,10,5,0],
};

const TECHS = [
  {id:'alfareria',   n:'Alfarería',        pre:[]},
  {id:'bronce',      n:'Bronce',           pre:[]},
  {id:'ceremonias',  n:'Ceremonias',       pre:[]},
  {id:'equitacion',  n:'Equitación',       pre:[]},
  {id:'arqueria',    n:'Arquería',         pre:[]},
  {id:'escritura',   n:'Escritura',        pre:[]},
  {id:'mamposteria', n:'Mampostería',      pre:[]},
  {id:'hierro',      n:'Hierro',           pre:['bronce']},
  {id:'rueda',       n:'Rueda',            pre:['equitacion']},
  {id:'moneda',      n:'Moneda',           pre:['bronce']},
  {id:'matematicas', n:'Matemáticas',      pre:['escritura','mamposteria']},
  {id:'monarquia',   n:'Monarquía',        pre:['ceremonias','escritura']},
  {id:'filosofia',   n:'Filosofía',        pre:['monarquia','moneda']},
  {id:'construccion',n:'Construcción',     pre:['mamposteria','moneda']},
  {id:'republica',   n:'República',        pre:['filosofia']},
  {id:'astronomia',  n:'Astronomía',       pre:['matematicas','filosofia']},
  {id:'feudalismo',  n:'Feudalismo',       pre:['monarquia','hierro']},
  {id:'caballeria',  n:'Caballería',       pre:['feudalismo','rueda']},
  {id:'monoteismo',  n:'Monoteísmo',       pre:['filosofia','construccion']},
  {id:'ingenieria',  n:'Ingeniería',       pre:['rueda','construccion']},
  {id:'universidad', n:'Universidad',      pre:['astronomia']},
  {id:'banca',       n:'Banca',            pre:['republica']},
  {id:'invencion',   n:'Invención',        pre:['ingenieria','universidad']},
  {id:'polvora',     n:'Pólvora',          pre:['invencion','hierro']},
  {id:'fisica',      n:'Física',           pre:['universidad']},
  {id:'metalurgia',  n:'Metalurgia',       pre:['polvora']},
  {id:'economia',    n:'Economía',         pre:['banca','universidad']},
  {id:'vapor',       n:'Máquina de vapor', pre:['fisica','invencion']},
  {id:'democracia',  n:'Democracia',       pre:['banca','invencion']},
  {id:'conscripcion',n:'Conscripción',     pre:['democracia','metalurgia']},
  {id:'industrializacion',n:'Industrialización',pre:['vapor','economia']},
  {id:'electricidad',n:'Electricidad',     pre:['metalurgia','fisica']},
  {id:'saneamiento', n:'Saneamiento',      pre:['industrializacion']},
  {id:'balistica',   n:'Balística',        pre:['conscripcion','industrializacion']},
  {id:'combustion',  n:'Combustión',       pre:['electricidad','industrializacion']},
  {id:'electronica', n:'Electrónica',      pre:['electricidad','democracia']},
  {id:'automovil',   n:'Automóvil',        pre:['combustion','balistica']},
  {id:'cohetes',     n:'Cohetería',        pre:['automovil','electronica']},
  {id:'navegacion',  n:'Navegación',       pre:['alfareria','bronce']},
  {id:'magnetismo',  n:'Magnetismo',       pre:['navegacion','fisica']},
];
const TECH_IDX = {}; TECHS.forEach((t,i)=>TECH_IDX[t.id]=i);

const UNITS = {
  colono:     {n:'Colono',      a:0, d:1, m:1, c:30, t:null,          ic:'⛺', civil:1, settle:1, work:1},
  trabajador: {n:'Trabajador',  a:0, d:0, m:1, c:20, t:null,          ic:'⛏️', civil:1, work:1},
  explorador: {n:'Explorador',  a:0, d:1, m:3, c:20, t:null,          ic:'🧭', civil:1, ign:1, ob:'husar'},
  guerrero:   {n:'Guerrero',    a:1, d:1, m:1, c:10, t:null,          ic:'🗡️', ob:'lancero'},
  arquero:    {n:'Arquero',     a:3, d:2, m:1, c:30, t:'arqueria',    ic:'🏹', ob:'mosquetero'},
  lancero:    {n:'Lancero',     a:1, d:2, m:1, c:20, t:'bronce',      ic:'🔱', ob:'piquero'},
  jinete:     {n:'Jinete',      a:2, d:1, m:2, c:20, t:'equitacion',  ic:'🐎', mounted:1, ob:'caballero'},
  carro:      {n:'Carro',       a:3, d:1, m:2, c:30, t:'rueda',       ic:'🐂', mounted:1, ob:'caballero'},
  espadachin: {n:'Espadachín',  a:4, d:2, m:1, c:40, t:'hierro',      ic:'⚔️', ob:'mosquetero'},
  catapulta:  {n:'Catapulta',   a:6, d:1, m:1, c:40, t:'matematicas', ic:'🎯', siege:1, ob:'canon'},
  piquero:    {n:'Piquero',     a:1, d:2, m:1, c:20, t:'feudalismo',  ic:'🛡️', pike:1, ob:'mosquetero'},
  caballero:  {n:'Caballero',   a:4, d:2, m:2, c:40, t:'caballeria',  ic:'🏇', mounted:1, ob:'husar'},
  mosquetero: {n:'Mosquetero',  a:3, d:3, m:1, c:30, t:'polvora',     ic:'💂', ob:'fusilero'},
  canon:      {n:'Cañón',       a:8, d:1, m:1, c:40, t:'metalurgia',  ic:'💣', siege:1, ob:'artilleria'},
  husar:      {n:'Húsar',       a:5, d:2, m:2, c:40, t:'conscripcion',ic:'🐴', mounted:1, ob:'tanque'},
  fusilero:   {n:'Fusilero',    a:5, d:4, m:1, c:40, t:'conscripcion',ic:'🎖️'},
  artilleria: {n:'Artillería',  a:10,d:1, m:1, c:50, t:'balistica',   ic:'💥', siege:1},
  tanque:     {n:'Tanque',      a:10,d:5, m:3, c:80, t:'automovil',   ic:'⚙️'},
  caravana:   {n:'Caravana',    a:0, d:1, m:1, c:40, t:'moneda',      ic:'🐪', civil:1, trade:1},
  trirreme:   {n:'Trirreme',    a:1, d:1, m:3, c:40, t:'navegacion',  ic:'⛵', naval:1, coastal:1, ob:'carabela'},
  carabela:   {n:'Carabela',    a:2, d:2, m:4, c:40, t:'magnetismo',  ic:'⛵', naval:1, ob:'fragata'},
  fragata:    {n:'Fragata',     a:4, d:2, m:4, c:50, t:'metalurgia',  ic:'⛵', naval:1, ob:'acorazado'},
  destructor: {n:'Destructor',  a:4, d:4, m:8, c:60, t:'combustion',  ic:'🚢', naval:1},
  acorazado:  {n:'Acorazado',   a:12,d:12,m:4, c:160,t:'electricidad',ic:'🚢', naval:1},
};
const UNIT_KEYS = Object.keys(UNITS);

const BUILDINGS = {
  cuartel:       {n:'Cuartel',          c:30, u:1, t:null,               d:'Las unidades nuevas salen veteranas (+50 %).'},
  granero:       {n:'Granero',          c:40, u:1, t:'alfareria',        d:'Conserva la mitad de la comida al crecer.'},
  templo:        {n:'Templo',           c:30, u:1, t:'ceremonias',       d:'+2 ciudadanos contentos.'},
  murallas:      {n:'Murallas',         c:60, u:0, t:'mamposteria',      d:'Defensa ×3 (×1,5 frente a asedio).'},
  biblioteca:    {n:'Biblioteca',       c:60, u:1, t:'escritura',        d:'+50 % de ciencia.'},
  mercado:       {n:'Mercado',          c:60, u:1, t:'moneda',           d:'+50 % de oro.'},
  coliseo:       {n:'Coliseo',          c:70, u:2, t:'construccion',     d:'+3 ciudadanos contentos.'},
  acueducto:     {n:'Acueducto',        c:80, u:1, t:'construccion',     d:'Permite crecer por encima de 8.'},
  catedral:      {n:'Catedral',         c:100,u:2, t:'monoteismo',       d:'+3 ciudadanos contentos.'},
  universidad:   {n:'Universidad',      c:120,u:2, t:'universidad',      d:'+50 % de ciencia.', req:'biblioteca'},
  banco:         {n:'Banco',            c:100,u:2, t:'banca',            d:'+50 % de oro.', req:'mercado'},
  bolsa:         {n:'Bolsa',            c:140,u:3, t:'economia',         d:'+50 % de oro.', req:'banco'},
  fabrica:       {n:'Fábrica',          c:160,u:3, t:'industrializacion',d:'+50 % de producción.'},
  central:       {n:'Central eléctrica',c:140,u:2, t:'electricidad',     d:'+25 % de producción.', req:'fabrica'},
  alcantarillado:{n:'Alcantarillado',   c:120,u:2, t:'saneamiento',      d:'Permite crecer por encima de 16.', req:'acueducto'},
};
const BLD_KEYS = Object.keys(BUILDINGS);

const WONDERS = {
  coloso:      {n:'Coloso',              c:160, t:'bronce',      d:'+1 comercio en cada casilla con comercio de esta ciudad.'},
  jardines:    {n:'Jardines Colgantes',  c:200, t:'alfareria',   d:'+1 ciudadano contento en todas tus ciudades.'},
  piramides:   {n:'Pirámides',           c:180, t:'mamposteria', d:'+25 % de producción en esta ciudad.'},
  granbiblio:  {n:'Gran Biblioteca',     c:220, t:'filosofia',   d:'+25 % de ciencia en todas tus ciudades.'},
  granmuralla: {n:'Gran Muralla',        c:240, t:'ingenieria',  d:'Efecto de murallas en todas tus ciudades.'},
  grancated:   {n:'Gran Catedral',       c:300, t:'monoteismo',  d:'+2 ciudadanos contentos en todas tus ciudades.'},
  taller:      {n:'Taller del Inventor', c:400, t:'invencion',   d:'Concede una tecnología al instante.'},
  proyecto:    {n:'Proyecto Estelar',    c:1000,t:'cohetes',     d:'¡Victoria científica al completarlo!'},
};
const WND_KEYS = Object.keys(WONDERS);

const GOVS = {
  despotismo: {n:'Despotismo', t:null,        corr:1.0, free:3, bonus:0, penalty:1, martial:1, sciMax:60},
  monarquia:  {n:'Monarquía',  t:'monarquia', corr:0.7, free:3, bonus:0, penalty:0, martial:1, sciMax:70},
  republica:  {n:'República',  t:'republica', corr:0.45,free:0, bonus:1, penalty:0, martial:0, sciMax:80},
  democracia: {n:'Democracia', t:'democracia',corr:0.2, free:0, bonus:1, penalty:0, martial:0, sciMax:90},
  anarquia:   {n:'Anarquía',   t:null,        corr:1.5, free:3, bonus:0, penalty:1, martial:0, sciMax:0},
};

const CIVS = [
  {n:'Íberos',      adj:'íbero',     col:'#d64545', cities:['Sagunto','Ullastret','Edeta','Kelin','Ilici','Castulo','Iltirta','Arse','Basti','Cástulo Alto','Ikalesken','Urso','Indika','Kese','Laie','Ausa']},
  {n:'Romanos',     adj:'romano',    col:'#8e44ad', cities:['Roma','Capua','Ostia','Ravena','Antium','Veyes','Pompeya','Tarento','Neápolis','Arretium','Mediolanum','Verona','Brundisium','Aquilea','Genua','Placentia']},
  {n:'Egipcios',    adj:'egipcio',   col:'#e0a100', cities:['Menfis','Tebas','Heliópolis','Abydos','Sais','Tanis','Elefantina','Bubastis','Hermópolis','Edfu','Asiut','Dendera','Kom Ombo','Buto','Amarna','Esna']},
  {n:'Griegos',     adj:'griego',    col:'#2e86de', cities:['Atenas','Esparta','Corinto','Tebas','Argos','Delfos','Olimpia','Micenas','Rodas','Mileto','Éfeso','Siracusa','Megara','Eretria','Calcis','Pilos']},
  {n:'Cartagineses',adj:'cartaginés',col:'#16a085', cities:['Cartago','Útica','Hadrumeto','Leptis','Hipona','Cartago Nova','Gades','Malaca','Panormo','Motia','Tharros','Ebusus','Lixus','Tingis','Thapsus','Kerkouane']},
  {n:'Celtas',      adj:'celta',     col:'#27ae60', cities:['Alesia','Bibracte','Gergovia','Numancia','Lutecia','Avaricum','Cenabum','Vesontio','Durocortorum','Tolosa','Burdigala','Lugdunum','Manching','Hallstatt','La Tène','Camulodunum']},
  {n:'Persas',      adj:'persa',     col:'#c0392b', cities:['Persépolis','Pasargada','Susa','Ecbatana','Babilonia','Sardes','Bactra','Gordión','Rayy','Merv','Kandahar','Hamadán','Ctesifonte','Tarso','Arbela','Gaza']},
  {n:'Chinos',      adj:'chino',     col:'#f39c12', cities:["Chang'an",'Luoyang','Linzi','Handan','Xianyang','Anyang','Nanjing','Kaifeng','Chengdu','Hangzhou','Suzhou','Yangzhou','Wuchang','Jinan','Taiyuan','Datong']},
];
CIVS.push(
  {n:'Vikingos',    adj:'vikingo',    col:'#5d8aa8', cities:['Kaupang','Hedeby','Birka','Uppsala','Ribe','Trondheim','Roskilde','Jelling','Sigtuna','Bergen','Lund','Aarhus','Oslo','Skiringssal','Jomsborg','Tønsberg']},
  {n:'Mongoles',    adj:'mongol',     col:'#4a6fa5', cities:['Karakórum','Janbalic','Sarai','Almalik','Bujará','Samarcanda','Otrar','Urgench','Tabriz','Kashgar','Avarga','Erdene Zuu','Ordu-Baliq','Khovd','Hohhot','Kharkhorin']},
  {n:'Aztecas',     adj:'azteca',     col:'#2e9e5b', cities:['Tenochtitlan','Texcoco','Tlacopan','Tlatelolco','Cholula','Tula','Xochimilco','Coyoacán','Chalco','Azcapotzalco','Tlaxcala','Culhuacán','Iztapalapa','Malinalco','Teotihuacán','Tepeaca']},
  {n:'Incas',       adj:'inca',       col:'#d4a017', cities:['Cuzco','Machu Picchu','Vilcabamba','Ollantaytambo','Quito','Cajamarca','Pisac','Huánuco Pampa','Tumbes','Vitcos','Choquequirao','Pachacámac','Chan Chan','Sacsayhuamán','Jauja','Tiahuanaco']},
  {n:'Mayas',       adj:'maya',       col:'#1abc9c', cities:['Tikal','Palenque','Copán','Calakmul','Chichén Itzá','Uxmal','Mayapán','Tulum','Yaxchilán','Caracol','Cobá','Bonampak','Quiriguá','Dos Pilas','Piedras Negras','El Mirador']},
  {n:'Japoneses',   adj:'japonés',    col:'#e74c3c', cities:['Kioto','Nara','Edo','Osaka','Kamakura','Nagasaki','Sendai','Hiroshima','Kagoshima','Nagoya','Kanazawa','Hakata','Himeji','Matsue','Sakai','Kokura']},
  {n:'Mauryas',     adj:'maurya',     col:'#ff9f43', cities:['Pataliputra','Taxila','Ujjain','Vidisha','Kausambi','Mathura','Varanasi','Sanchi','Tosali','Suvarnagiri','Rajagriha','Vaishali','Sravasti','Ayodhya','Kanchipuram','Madurai']},
  {n:'Zulúes',      adj:'zulú',       col:'#a0522d', cities:['Ulundi','KwaBulawayo','Nobamba','Dukuza','Mgungundlovu','Ondini','Nodwengu','Esikhawini','Mahlabathini','Eshowe','Nongoma','Melmoth','Babanango','Isandlwana','Gingindlovu','Hlobane']},
  {n:'Babilonios',  adj:'babilonio',  col:'#b8860b', cities:['Babilonia','Ur','Uruk','Nippur','Lagash','Kish','Eridu','Larsa','Sippar','Borsippa','Isin','Mari','Ebla','Akkad','Umma','Kutha']},
  {n:'Fenicios',    adj:'fenicio',    col:'#9b59b6', cities:['Tiro','Sidón','Biblos','Arwad','Beirut','Ugarit','Sarepta','Akko','Kition','Amrit','Trípoli','Marathus','Simyra','Achziv','Dor','Jaffa']},
  {n:'Hititas',     adj:'hitita',     col:'#7f8c8d', cities:['Hattusa','Kanesh','Kussara','Nerik','Sapinuwa','Tarhuntassa','Karkemish','Alalakh','Samuha','Zippalanda','Arinna','Ankuwa','Kizzuwatna','Purushanda','Malatya','Sarissa']},
  {n:'Bizantinos',  adj:'bizantino',  col:'#6c3483', cities:['Constantinopla','Tesalónica','Nicea','Trebisonda','Antioquía','Esmirna','Adrianópolis','Ravena','Mistrás','Nicomedia','Cesarea','Dyrrachium','Atalia','Sinope','Calcedonia','Amorio']},
  {n:'Árabes',      adj:'árabe',      col:'#27ae60', cities:['La Meca','Medina','Damasco','Bagdad','Basora','Kufa','Fustat','Alepo','Mosul','Taif','Saná','Mascate','Yeda','Raqqa','Samarra','Kairuán']},
  {n:'Andalusíes',  adj:'andalusí',   col:'#16a085', cities:['Córdoba','Sevilla','Granada','Toledo','Zaragoza','Almería','Málaga','Valencia','Badajoz','Murcia','Jaén','Mérida','Lisboa','Denia','Tudela','Calatayud']},
  {n:'Astures',     adj:'astur',      col:'#2874a6', cities:['Oviedo','Cangas de Onís','Pravia','Gijón','León','Astorga','Covadonga','Lugo','Santiago','Burgos','Zamora','Avilés','Villaviciosa','Tineo','Llanes','Ribadesella']},
  {n:'Francos',     adj:'franco',     col:'#3498db', cities:['Aquisgrán','París','Reims','Soissons','Orleans','Tours','Metz','Colonia','Maguncia','Tréveris','Worms','Ruan','Lyon','Verdún','Laon','Poitiers']},
  {n:'Aksumitas',   adj:'aksumita',   col:'#ca6f1e', cities:['Aksum','Adulis','Yeha','Matara','Qohaito','Coloe','Lalibela','Debre Damo','Gondar','Harar','Zeila','Avalites','Meroe','Napata','Dongola','Soba']},
  {n:'Navarros',    adj:'navarro',    col:'#b03a48', cities:['Pamplona','Nájera','Estella','Tudela','Olite','Sangüesa','Viana','Puente la Reina','Tafalla','Roncesvalles','Leire','Logroño','Calahorra','Jaca','Ujué','Lumbier']},
  {n:'Bárbaros',    adj:'bárbaro',    col:'#3a3a3a', barb:1, cities:['Campamento bárbaro','Guarida','Fortín','Aldea saqueada']}
);
const BARB_CIV=CIVS.findIndex(c=>c.barb);
CIVS[6].col='#6d4c41'; CIVS[7].col='#ff7f50';
// colores de los jugadores en la partida (siempre distintos entre sí)
const PLAYER_COLORS=['#d83c3c','#3a74d8','#e8b923','#9b4fc4','#1fae8c','#ee7d2a','#e35ea8','#d9d9d9'];
const PLAYER_DARK  =['#8e1f1f','#1f4590','#a57d0f','#5e2a7e','#0f6b55','#9e4c12','#94336b','#8a8a8a'];
const BARB_COL='#4a4540';
function colorOf(p){ return (typeof G!=='undefined' && G && G.players && G.players[p] && G.players[p].barb) ? BARB_COL : PLAYER_COLORS[p%8]; }
function yearNum(t){ t=Math.max(0,t-1); let y=-4000; const steps=[[75,50],[75,20],[100,5],[100,2],[1000,1]]; for(const [n,s] of steps){ const k=Math.min(t,n); y+=k*s; t-=k; if(t<=0) break; } return y; }
function turnForYear(y){ let best=1, bd=1e9; for(let t=1;t<1500;t++){ const d=Math.abs(yearNum(t)-y); if(d<bd){ bd=d; best=t; } if(yearNum(t)>y) break; } return best; }
// lugar de origen histórico de cada civilización [latitud, longitud]
const CIV_HOME=[[39.5,-0.6],[41.9,12.5],[30.0,31.2],[38.0,23.7],[36.8,10.2],[47.0,3.5],[30.0,52.9],[34.3,108.9],
  [59.3,18.0],[47.2,102.8],[19.4,-99.1],[-13.5,-72.0],[17.2,-89.6],[35.0,135.8],[25.6,85.1],[-28.3,31.4],
  [32.5,44.4],[33.3,35.2],[40.0,34.6],[41.0,29.0],[21.4,39.8],[37.9,-4.8],[43.4,-5.8],[50.8,6.1],[14.1,38.7],[42.81,-1.64],[0,0]];
const CONTENT_BASE = 4;
