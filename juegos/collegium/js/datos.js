// ===== Datos: mapa de Roma (simplificado, x = este, z = sur), barrios y tablillas =====
const LIM = 355, AGUA = -2.2;

const RIO = [[-332,-370],[-345,-250],[-335,-150],[-290,-60],[-240,10],[-222,60],[-206,115],[-207,170],[-215,220],[-235,300],[-250,370]];
const ISLA = {x:-233, z:48, rx:9, rz:27};

// Colinas: centro, radios y altura
const COLINAS = [
  {n:'Capitolio', x:-105,z:27,rx:30,rz:26,h:15},{n:'Arx',x:-98,z:-45,rx:26,rz:22,h:15},{n:'',x:-101,z:-8,rx:22,rz:34,h:9},
  {n:'Palatino',x:30,z:115,rx:62,rz:47,h:14},{n:'Aventino',x:-90,z:308,rx:66,rz:42,h:14},
  {n:'Celio',x:192,z:190,rx:62,rz:48,h:12},{n:'Esquilino',x:238,z:-38,rx:70,rz:76,h:11},
  {n:'Viminal',x:172,z:-172,rx:42,rz:56,h:9},{n:'Quirinal',x:48,z:-232,rx:42,rz:80,h:12},
  {n:'Janículo',x:-342,z:170,rx:32,rz:110,h:18}
];

const VIAS = [
  {n:'Vía Sacra',w:8,p:[[66,0],[105,8],[130,20],[185,30]]},
  {n:'Argileto',w:7,p:[[-6,-20],[-4,-56],[22,-68],[60,-76],[100,-95]]},
  {n:'Clivo Suburano',w:7,p:[[100,-95],[150,-108],[215,-100],[290,-95],[355,-95]]},
  {n:'Vicus Longus',w:6,p:[[100,-95],[112,-150],[115,-230],[110,-300],[105,-355]]},
  {n:'Alta Semita',w:6,p:[[-4,-56],[8,-130],[45,-225],[78,-300],[110,-300]]},
  {n:'Vía Flaminia',w:8,p:[[-44,-16],[-50,-62],[-75,-98],[-110,-150],[-122,-205],[-130,-355]]},
  {n:'Vicus Iugarius',w:6,p:[[-26,18],[-28,50],[-60,68],[-140,75],[-160,110]]},
  {n:'Vicus Tuscus',w:7,p:[[25,18],[25,50],[-25,72],[-60,95],[-85,125],[-120,142],[-160,135]]},
  {n:'Vía del Circo',w:7,p:[[-160,135],[-136,181],[135,181],[150,215]]},
  {n:'Clivo Público',w:7,p:[[-136,181],[-140,250],[135,250],[150,215]]},
  {n:'Vía Apia',w:8,p:[[150,215],[172,262],[200,300],[262,332],[355,346]]},
  {n:'Calle de las Carinas',w:6,p:[[130,20],[124,100],[128,150],[150,215]]},
  {n:'Clivo Palatino',w:6,p:[[66,0],[55,45],[40,95],[5,120]]},
  {n:'Clivo Capitolino',w:6,p:[[-50,18],[-54,32],[-74,42],[-90,8],[-100,-28]]},
  {n:'Clivo de Escauro',w:6,p:[[128,150],[190,175],[255,180],[300,172],[355,172]]},
  {n:'Clivo del Aventino',w:6,p:[[-140,250],[-120,285],[-118,325],[-60,330]]},
  {n:'Vía del Tíber',w:7,p:[[-160,110],[-160,185],[-183,248],[-190,275],[-190,338]]},
  {n:'Puente Emilio',w:7,p:[[-160,124],[-260,120],[-300,110],[-318,40]]},
  {n:'Puentes de la Isla',w:6,p:[[-140,75],[-185,56],[-233,48],[-275,42],[-318,40]]},
  {n:'Vía del Teatro',w:7,p:[[-110,-150],[-140,-165],[-250,-168]]},
  {n:'Vía de las Urnas',w:6,p:[[-122,-205],[-140,-255],[-240,-268],[-250,-168]]},
  {n:'Clivo del Esquilino',w:6,p:[[215,-100],[226,-30],[185,30]]},
  {n:'Vía de los jardines',w:6,p:[[226,-30],[290,-25],[290,-95]]},
  {n:'Callejón de la Subura',w:5,p:[[100,-95],[131,-52],[130,20]]},
  {n:'Clivo del Viminal',w:5,p:[[150,-108],[166,-170],[115,-230]]},
  {n:'Calle del Circo Flaminio',w:6,p:[[-75,-98],[-150,-82],[-205,-60],[-185,56]]}
];
const MURALLA = [[-196,92],[-150,46],[-138,-62],[-88,-104],[-32,-190],[-8,-300],[58,-336],[160,-328],[262,-250],[318,-120],[322,60],[318,210],[262,268],[196,302],[60,292],[-20,350],[-148,352],[-166,290],[-170,262],[-194,236]];
const PUERTAS = {'Vía Flaminia':'Puerta Fontinal','Vicus Longus':'Puerta Colina','Clivo Suburano':'Puerta Esquilina','Clivo de Escauro':'Puerta Celimontana','Vía Apia':'Puerta Capena','Puentes de la Isla':'Puerta Carmental','Vía del Tíber':'Puerta Trigémina'};

// Barrios con su compitum (altar de los Lares del cruce)
const BARRIOS = [
  {id:'subura',n:'Subura',x:92,z:-84,d:'mio'},
  {id:'argileto',n:'Argileto',x:16,z:-78,d:'lad'},
  {id:'velia',n:'Velia',x:143,z:30,d:'mil'},
  {id:'esquilino',n:'Esquilino',x:226,z:-112,d:'clo'},
  {id:'quirinal',n:'Quirinal',x:34,z:-236,d:'mil'},
  {id:'viminal',n:'Viminal',x:127,z:-240,d:'clo'},
  {id:'boario',n:'Foro Boario',x:-146,z:122,d:'clo'},
  {id:'aventino',n:'Aventino',x:-106,z:330,d:'clo'},
  {id:'celio',n:'Celio',x:196,z:187,d:'mil'},
  {id:'palatino',n:'Palatino',x:28,z:104,d:'mil'},
  {id:'capena',n:'Puerta Capena',x:162,z:224,d:'mil'},
  {id:'transtiber',n:'Transtíber',x:-308,z:96,d:'clo'}
];
const BANDAS = {
  mio:{n:'Tu collegium',c:'#d9a02b'}, clo:{n:'Banda de Clodio',c:'#c43a2a'},
  mil:{n:'Banda de Milón',c:'#3d6fb0'}, tri:{n:'Hombres de los triunviros',c:'#8a8f98'},
  lad:{n:'Ladrones',c:'#7a5a3a'}, ric:{n:'Esbirros de la nobleza',c:'#7a4a86'}, gla:{n:'Luchadores',c:'#9a7a3a'}, sol:{n:'Soldados de Pompeyo',c:'#7c8790'}
};

// Lugares que se descubren al acercarse. t = tablilla histórica
const LUGARES = [
  {id:'foro',n:'Foro romano',x:8,z:0,r:20,t:'El corazón de la República. Aquí se votaban leyes, se celebraban juicios al aire libre, se hacían negocios y hasta combates de gladiadores. En el siglo I a. C. casi todo era de toba y ladrillo revestido: la Roma de mármol llegó después, con Augusto.'},
  {id:'curia',n:'Curia Hostilia',x:-20,z:-22,r:9,t:'La sede principal del Senado. Sila la amplió hacia el 80 a. C. Ardió el 19 de enero del 52 a. C., cuando la multitud usó sus bancos como pira para el cuerpo de Clodio.'},
  {id:'rostra',n:'Los Rostra',x:-14,z:-10,r:6,t:'La tribuna de los oradores. Debe su nombre a los espolones (rostra) de barcos enemigos que la decoraban desde el 338 a. C.'},
  {id:'capitolio',n:'Templo de Júpiter',x:-112,z:46,r:13,t:'El templo más importante de Roma. Se quemó en el 83 a. C. y el nuevo se inauguró en el 69 a. C. Aquí terminaban los desfiles triunfales de los generales.'},
  {id:'tabulario',n:'Tabulario',x:-56,z:-2,r:7,t:'Gran edificio público del 78 a. C. que cierra el Foro por el oeste. Tradicionalmente se cree que guardaba el archivo del Estado, aunque hoy se discute.'},
  {id:'castor',n:'Templo de Cástor',x:38,z:18,r:8,t:'Desde sus escaleras se hablaba al pueblo y se repartían votos. En el 58 a. C. Clodio lo usó como fortaleza y almacén de armas de su banda.'},
  {id:'vesta',n:'Templo de Vesta',x:58,z:22,r:9,t:'Templo redondo donde las seis vestales cuidaban el fuego sagrado de Roma. Si se apagaba, era una señal terrible para la ciudad.'},
  {id:'subura_l',n:'La Subura',x:112,z:-104,r:14,t:'El barrio popular más famoso: ruidoso, abarrotado y peligroso. Se vivía en ínsulas, bloques de pisos de alquiler. Los de arriba eran los más baratos… y los peores en un incendio. Julio César nació en este barrio.'},
  {id:'circo',n:'Circo Máximo',x:96,z:215,r:16,t:'Las carreras de carros eran el gran espectáculo de Roma. En esta época las gradas eran sobre todo de madera. Las vueltas se contaban con siete huevos, y las facciones más antiguas eran la roja y la blanca; verdes y azules llegaron más tarde.'},
  {id:'boario_l',n:'Foro Boario',x:-158,z:148,r:12,t:'El mercado de ganado, junto al puerto del Tíber. Aquí se celebró, en el 264 a. C., el primer combate de gladiadores del que tenemos noticia, durante un funeral.'},
  {id:'hercules',n:'Templo de Hércules',x:-172,z:150,r:9,t:'Templo redondo de finales del siglo II a. C. Es el edificio de mármol más antiguo de Roma que sigue en pie. ¡Puedes visitarlo hoy!'},
  {id:'emilio',n:'Puente Emilio',x:-207,z:122,r:12,t:'El primer puente de piedra de Roma, terminado en el 142 a. C. Hoy solo queda un arco en medio del río, y los romanos lo llaman Ponte Rotto, «puente roto».'},
  {id:'isla',n:'Isla Tiberina',x:-233,z:48,r:11,t:'Aquí se alzaba el templo de Esculapio, dios de la medicina, donde los enfermos dormían esperando curarse. El puente Fabricio, del 62 a. C., sigue en uso más de 2000 años después.'},
  {id:'horrea',n:'Emporio',x:-190,z:300,r:14,t:'El puerto fluvial. Barcazas arrastradas desde Ostia traían trigo, vino y aceite. Desde el 58 a. C., por una ley de Clodio, el trigo se repartía gratis a los ciudadanos inscritos.'},
  {id:'diana',n:'Templo de Diana',x:-92,z:324,r:11,t:'En el Aventino, la colina de la plebe. Según la tradición, los plebeyos se retiraron aquí para exigir derechos, y así nacieron los tribunos de la plebe.'},
  {id:'palatino_l',n:'Casas del Palatino',x:44,z:84,r:12,t:'La colina de los ricos. Cicerón pagó 3,5 millones de sestercios por su casa. Clodio, su enemigo, vivía justo al lado.'},
  {id:'teatro',n:'Teatro de Pompeyo',x:-212,z:-215,r:16,t:'El primer teatro de piedra de Roma, inaugurado en el 55 a. C. Estaba mal visto construir teatros permanentes, así que Pompeyo puso un templo de Venus en lo alto de las gradas. Aquí murió Julio César en el 44 a. C.'},
  {id:'saepta',n:'Los Rediles (Saepta)',x:-178,z:-262,r:14,t:'Recinto de votaciones del Campo de Marte. Los ciudadanos esperaban en pasillos vallados, como ovejas: por eso se llamaba ovile, «redil». Los votos de los más ricos contaban más. Las mujeres y los esclavos no votaban.'},
  {id:'capena_l',n:'Puerta Capena',x:196,z:296,r:13,t:'Desde aquí salía la Vía Apia hacia el sur, empezada en el 312 a. C. por el censor Apio Claudio, antepasado de Clodio.'},
  {id:'bovilas',n:'Posada de Bovilas',x:326,z:340,r:14,t:'Pueblo a unos 17 km de Roma (en el juego está mucho más cerca). En una posada de este lugar murió Publio Clodio el 18 de enero del 52 a. C.'}
];

const PERSONAJES_FICHA = [
  {id:'p_clodio',n:'Publio Clodio Pulcro',t:'REAL. Noble de la poderosa familia Claudia que se hizo adoptar por un plebeyo para poder ser tribuno de la plebe (58 a. C.). Legalizó los collegia, repartió trigo gratis y organizó bandas que dominaban las calles. Para unos, defensor del pueblo; para otros, un agitador.'},
  {id:'p_milon',n:'Tito Annio Milón',t:'REAL. Tribuno en el 57 a. C. Respondió a Clodio con su propia banda, en la que había gladiadores. Aspiraba a ser cónsul. Condenado en el 52 a. C., se exilió en Masalia (Marsella).'},
  {id:'p_ciceron',n:'Marco Tulio Cicerón',t:'REAL. Abogado, orador y cónsul en el 63 a. C. Clodio logró su exilio en el 58 a. C. por haber ejecutado a ciudadanos sin juicio. Sus discursos y cartas son una fuente básica… pero ¡ojo!, escribía contra sus enemigos.'},
  {id:'p_pompeyo',n:'Cneo Pompeyo Magno',t:'REAL. El general más famoso del momento. En el 60 a. C. se alió con César y Craso (el «primer triunvirato»). En el 52 a. C. fue nombrado cónsul único para acabar con el caos.'},
  {id:'p_fulvia',n:'Fulvia',t:'REAL. Esposa de Clodio. Mostró en público las heridas de su marido y movilizó a la multitud. Más tarde se casó con Marco Antonio y fue una de las romanas más influyentes en política.'},
  {id:'p_clelio',n:'Sexto Clelio',t:'REAL. Escriba y mano derecha de Clodio. Dirigió a la multitud que llevó el cuerpo a la Curia. Fue condenado por ello.'},
  {id:'p_birria',n:'Eudamo y Birria',t:'REALES. Dos gladiadores famosos de la banda de Milón. Según el historiador Asconio, Birria hirió a Clodio en el hombro.'},
  {id:'p_collegia',n:'Los collegia',t:'REAL. Asociaciones de vecinos o de gente del mismo oficio. Organizaban banquetes, funerales y el culto a los Lares del cruce (compitum). El Senado prohibió muchas en el 64 a. C.; Clodio las volvió a permitir en el 58 a. C. y las usó como fuerza política.'},
  {id:'p_legion',n:'Los veteranos',t:'REAL. Desde Mario, muchos ciudadanos pobres se alistaban. Al licenciarse esperaban tierras, que el Senado se resistía a dar. Muchos volvían a Roma sin oficio y con experiencia de combate.'},
  {id:'p_policia',n:'Una ciudad sin policía',t:'REAL. Con cerca de un millón de habitantes, Roma no tenía policía. Los triunviros capitales vigilaban con unos pocos esclavos públicos, y llevar armas en el recinto sagrado (pomerium) estaba prohibido. Quien tenía dinero pagaba su propia banda.'},
  {id:'p_corvo',n:'Corvo, Nevia y Flavo',t:'INVENTADOS. Marco Salvio Corvo, la tabernera Nevia, el viejo Tito Flavo y tu collegium de la Subura no existieron, pero sí hubo miles de personas como ellos, de las que apenas quedan noticias.'}
];
