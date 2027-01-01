// ===== Actos II, III y IV: de César a Augusto (49-27 a. C.) =====
Object.assign(NOM,{cesar:'Julio César',metelo:'Metelo',antonio:'Marco Antonio',octavio:'Octavio',agripa:'Agripa',bruto:'Bruto',artemidoro:'Artemidoro',hortensia:'Hortensia',prisca:'Prisca',cinna:'Cinna, el zapatero'});
Object.assign(BANDAS,{sol:{n:'Soldados',c:'#7c8790'},caz:{n:'Cazadores de proscritos',c:'#3a3436'},lic:{n:'Lictores',c:'#a8443a'},tur:{n:'La turba',c:'#8a6a4a'},agu:{n:'Ladrones de agua',c:'#4a7a86'}});
for(const b of ['caz','lic','tur','agu']){GR[b]=['mio'];GR.mio.push(b);}
const INICIO_ACTO={0:'Acto I · Las bandas',12:'Acto II · César',18:'Acto III · Los triunviros',21:'Acto IV · Augusto'};
// Bandos de cada época: 'clo' y 'mil' cambian de nombre con la historia
const epocaDe=n=>n<12?0:n<18?1:2;
const NBANDO=[['Banda de Clodio','Banda de Milón'],['Partidarios de César','Partidarios de Pompeyo'],['Hombres de Marco Antonio','Hombres de Octavio']];
const ALIADO=[{clo:'Clodio',mil:'Milón'},{clo:'César',mil:'Pompeyo'},{clo:'Marco Antonio',mil:'Octavio'}];
const FUENTES4=[[96,-88],[20,-80],[140,34],[-148,118]];
MISIONES.push(
{t:'La suerte está echada',clima:'lluvia',f:'17 de enero del 49 a. C.',en:[95,-99],c:'flavo',premio:200,ficha:['p_cesar','p_prisca'],
 pasos:[
  {t:'cine',q:'flavo',l:[['nar','Han pasado tres años. Corvo tiene ya canas y dirige el collegium. Prisca, la hija de Nevia, lleva las cuentas.'],['flavo','¡César ha cruzado el Rubicón con sus soldados! Y Pompeyo, que iba a pararlo con solo dar una patada en el suelo, se marcha de Roma.'],['corvo','¿Quién queda para defender la ciudad?'],['prisca','Nosotros. Como siempre.']]},
  {t:'ir',p:[126,86],r:9,x:'Ve a la calle de las Carinas: la gente huye',npc:{tiron:[122,90]}},
  {t:'cine',q:'tiron',l:[['tiron','¡Corvo! Los senadores se van por la Vía Apia. Han salido tan deprisa que se han olvidado el tesoro del Estado.'],['tiron','Llevo en el carro los libros de Cicerón. Con tanto saqueador, no pasaremos de la primera esquina.'],['corvo','Otra vez tus libros.']]},
  {t:'escolta',de:[126,90],a:[172,262],x:'Escolta el carro hasta la salida de la ciudad',b:'lad',olas:[[.2,['maton','navajero']],[.5,['hondero','lancero','navajero']],[.8,['bruto','tea','navajero','maton']]]},
  {t:'cine',l:[['tiron','¿Y tú? ¿No te vas?'],['corvo','Los ricos tienen casas en el campo. Nosotros tenemos la Subura.']]}],
 hist:'César cruzó el Rubicón hacia el 10 u 11 de enero, y Pompeyo dejó Roma el 17. El historiador Dion Casio y el propio César cuentan que el tesoro se quedó en la ciudad. La frase «la suerte está echada» la transmite Suetonio; según Plutarco, la dijo en griego.'},

{t:'El tesoro de Saturno',f:'Abril del 49 a. C.',en:[-14,16],c:'pregon',premio:210,
 pasos:[
  {t:'cine',q:'pregon',l:[['pregon','César quiere abrir el tesoro del templo de Saturno para pagar la guerra. Y un tribuno, Metelo, se ha puesto delante de la puerta.'],['corvo','¿Un hombre solo contra un ejército?'],['pregon','Dice que la ley está de su parte.']]},
  {t:'ir',p:[-36,13],r:7,x:'Acércate al templo de Saturno',npc:{metelo:[-40,14.5],cesar:[-33,11]},publico:[-28,8]},
  {t:'elegir',q:'metelo',l:[['metelo','¡La ley prohíbe tocar este dinero!'],['cesar','Las armas y las leyes no tienen la misma época. Cuando acabe la guerra, podrás hablar cuanto quieras.'],['cesar','Apártate, Metelo. Me cuesta más decirlo que hacerlo.'],['nar','La Subura te mira. Tienes que decidir de qué lado está tu collegium en esta guerra.']],x:'¿Con quién estás?',ops:[{t:'Con César: abrid paso',f:{a2:'clo'},banda:'clo',favor:{plebe:15,senado:-15}},{t:'Con Metelo y Pompeyo: la ley es la ley',f:{a2:'mil'},banda:'mil',favor:{plebe:-10,senado:20}},{t:'Con nadie: no es nuestra guerra',f:{a2:'col'},banda:'col',favor:{plebe:5}}]},
  {t:'luchar',si:()=>!ES('mil'),p:[-26,6],b:()=>ES('clo')?'mil':'lad',c:['maton','lancero','capitan','navajero','maton'],jf:'El jefe de los revoltosos',x:'Hay pelea en el Foro. Defiéndete',aliados:2},
  {t:'luchar',si:()=>ES('mil'),p:[-32,10],b:'sol',c:['soldado','lancero','capitan','lancero'],jf:'Centurión de César',x:'Resiste junto a Metelo',aliados:2},
  {t:'cine',l:[['nar','Al final, Metelo se aparta. César manda romper las puertas y se lleva el oro. A partir de hoy, la guerra la paga la República.']]}],
 hist:'El episodio es real y lo cuenta Plutarco. Metelo invocó la ley y César lo amenazó de muerte. César presumía de defender los derechos de los tribunos… y unas semanas después amenazaba a uno.'},

{t:'Barricadas en el Foro',f:'Otoño del 47 a. C.',en:[95,-99],c:'flavo',premio:230,ficha:['p_antonio'],
 pasos:[
  {t:'cine',q:'flavo',l:[['flavo','Pompeyo ha muerto en Egipto y César sigue lejos. Aquí manda Marco Antonio. Y aquí nadie puede pagar el alquiler.'],['prisca','El tribuno Dolabela promete borrar las deudas. Sus hombres han levantado barricadas y torres de madera en el Foro.'],['flavo','El Senado ha llamado a los soldados. Va a acabar mal, muchacho.']]},
  {t:'ir',p:[4,4],r:10,x:'Ve al Foro',publico:[2,0]},
  {t:'elegir',l:[['nar','Hay vecinos tuyos en las barricadas. Se oyen botas por la Vía Sacra.']],x:'¿Qué haces?',ops:[{t:'Reforzar las barricadas',f:{deudas:'barricada'},favor:{plebe:15,senado:-10}},{t:'Sacar a los vecinos antes de que lleguen',f:{deudas:'vecinos'},favor:{plebe:8,senado:3}}]},
  {t:'recoger',si:()=>G.f.deudas==='barricada',ps:[[52,-10],[54,8],[-44,10],[2,-22]],verbo:'Reforzar la barricada',x:'Refuerza las barricadas'},
  {t:'recoger',si:()=>G.f.deudas==='vecinos',ps:[[52,-10],[50,12],[-44,10],[2,-22],[24,10]],verbo:'Convencer de que se vaya',x:'Saca a los vecinos del Foro',seg:85,gente:1},
  {t:'luchar',p:[46,0],b:'sol',jf:'Centurión de Marco Antonio',c:['lancero','soldado','capitan','soldado','lancero'],x:'¡Los soldados de Antonio cargan! Ábrete paso',aliados:3},
  {t:'cine',l:[['nar','El Foro queda en silencio. Las crónicas hablan de ochocientos muertos.'],['nar','Tito Flavo cae enfermo ese invierno. Muere en su cama, cosa rara en Roma. Su funeral lo paga el collegium: flautistas, vino y un nombre grabado en piedra.'],['prisca','Decía que por eso existíamos. Para que nadie se fuera solo.']]}],
 hist:'Dolabela propuso anular deudas y alquileres, y la multitud levantó barricadas y torres de madera en el Foro. El resumen de la obra de Tito Livio da la cifra de 800 muertos. Pagar los funerales de sus miembros era una de las funciones principales de los collegia.'},

{t:'Cuatro triunfos',f:'Septiembre del 46 a. C.',en:[95,-99],c:'prisca',premio:240,favor:{plebe:6},
 pasos:[
  {t:'cine',q:'prisca',l:[['prisca','César celebra cuatro desfiles triunfales. Hay banquetes, luchas, una jirafa… y ladrones de toda Italia. Se han llevado la caja del collegium.'],['corvo','¿La del funeral de tu madre y el mío?'],['prisca','Esa. El ladrón está en el Foro, viendo el desfile. Con nuestro dinero.']]},
  {t:'ir',p:[10,0],r:9,x:'Busca al ladrón en el desfile del Foro',publico:[0,-4],npc:{cesar:[-33.5,-12.2,2]}},
  {t:'perseguir',de:[14,8],a:[100,-95],luego:[115,-230],x:'¡Allí! Persigue al ladrón de la caja'},
  {t:'cine',l:[['prisca','¡Corvo! Olvida la caja. César ha prohibido los collegia, menos los más antiguos. Los soldados vienen a cerrar el altar.'],['corvo','Clodio nos los devolvió y su amigo nos los quita.']]},
  {t:'ir',p:[100,-95],r:15,x:'Vuelve corriendo a la Subura'},
  {t:'recoger',ps:[[94,-90],[110,-103],[86,-103],[116,-90]],verbo:'Esconder las figuras',x:'Esconde los objetos sagrados del altar',seg:60,pieza:'pergamino'},
  {t:'cine',l:[['nar','Cuando llegan los soldados, encuentran a una tabernera sirviendo vino y a un viejo barriendo. Del collegium, ni rastro.'],['corvo','¿Viejo?']]}],
 hist:'César celebró cuatro triunfos en 46 a. C. (Galia, Egipto, Ponto y África), y es verdad que trajo la primera jirafa vista en Roma. Suetonio dice que disolvió todos los collegia menos los más antiguos. La fecha exacta no es segura.'},

{t:'Los idus de marzo',clima:'niebla',f:'15 de marzo del 44 a. C.',en:[-16,8],c:'artemidoro',premio:260,ficha:['p_bruto'],
 pasos:[
  {t:'cine',q:'artemidoro',l:[['artemidoro','Tú corres más que yo. Soy Artemidoro, maestro de griego. Doy clase en casa de gente importante, y oigo cosas.'],['artemidoro','Dale este rollo a César. Que lo lea él, y que lo lea ya. Va camino del teatro de Pompeyo: allí se reúne hoy el Senado.'],['corvo','¿Qué pone?'],['artemidoro','Nombres.']]},
  {t:'ir',p:[-184,-216],r:7,seg:110,carga:'rollo',x:'Lleva el aviso a César, junto al teatro de Pompeyo',npc:{cesar:[-180,-218]},publico:[-176,-212]},
  {t:'cine',q:'cesar',l:[['corvo','¡César! Léelo ahora. Es importante.'],['cesar','Todos los que me dan un papel dicen lo mismo.'],['nar','César guarda el rollo en la mano izquierda, junto con los demás, y entra en la sala. No llega a abrirlo.'],['nar','Al poco rato se oyen gritos. Los senadores salen corriendo.']]},
  {t:'luchar',p:[-176,-210],b:'gla',jf:'El maestro de gladiadores',c:['gladiador','lancero','capitan','gladiador'],x:'Los gladiadores de Décimo Bruto cierran el paso. Sal de ahí'},
  {t:'elegir',q:'bruto',npc:{bruto:[-170,-206]},l:[['bruto','¡Ciudadanos, el tirano ha muerto! ¡Sois libres!'],['nar','Nadie aplaude. Las tiendas cierran. Tres esclavos se llevan a César en una litera.']],x:'¿Qué haces?',ops:[{t:'Escuchar a Bruto',f:{idus:'bruto'},favor:{senado:15,plebe:-10}},{t:'Acompañar a los tres esclavos hasta su casa',f:{idus:'litera'},favor:{plebe:15,senado:-5}}]},
  {t:'cine',l:[['corvo','Lo tenía en la mano. Solo tenía que leerlo.']]}],
 hist:'Según Plutarco, Artemidoro de Cnido entregó de verdad un aviso por escrito y César no llegó a leerlo. También son reales los gladiadores de Décimo Bruto y los tres esclavos de la litera. Que lo llevase Corvo es inventado.'},

{t:'El funeral de César',f:'20 de marzo del 44 a. C.',en:[95,-99],c:'prisca',premio:270,
 pasos:[
  {t:'cine',q:'prisca',l:[['prisca','César ha dejado en su testamento trescientos sestercios para cada ciudadano. Hoy lo entierran y habla Marco Antonio.'],['corvo','Entonces hoy no será un entierro.']]},
  {t:'ir',p:[-22,-4],r:9,x:'Ve al Foro a oír a Marco Antonio',npc:{antonio:[-33.5,-12.2,2]},publico:[-22,-8],fuego:[[46,-6],[48,-3],[44,-3]]},
  {t:'cine',q:'antonio',fuego:[[46,-6],[48,-3],[44,-3]],l:[['antonio','¡Este era el hombre que os quería como a hijos! ¡Y mirad su ropa!'],['nar','La gente rompe bancos y mesas y quema el cuerpo allí mismo. Después corre con antorchas a buscar a los culpables.'],['prisca','¡Corvo! Van a por Cinna, el zapatero. Se llama igual que uno de los enemigos de César. ¡Se han equivocado de Cinna!']]},
  {t:'ir',p:[131,-50],r:10,x:'Corre a casa del zapatero, en la Subura',npc:{cinna:[133,-47]}},
  {t:'defender',p:[131,-52],r:14,seg:70,b:'tur',olas:[['maton','tea','navajero'],['bruto','hondero','tea','maton'],['tea','bruto','navajero','tea','hondero']],x:'Protege a Cinna de la turba',aliados:3},
  {t:'cine',q:'cinna',l:[['cinna','Yo solo hago sandalias. Ni siquiera voto.'],['corvo','Hoy basta con tener un nombre.']]}],
 hist:'El zapatero es inventado, pero el error fue real y acabó peor: la multitud mató al poeta Helvio Cinna porque lo confundió con otro Cinna, enemigo de César. El discurso exacto de Antonio no se conserva; el famoso es de Shakespeare.'},

{t:'Las listas',clima:'lluvia',f:'Diciembre del 43 a. C.',en:[86,-101],c:'tiron',premio:290,hora:20.5,ficha:['p_octavio','p_proscrip'],
 pasos:[
  {t:'cine',q:'tiron',l:[['nar','Marco Antonio, Lépido y Octavio, el heredero de César, se han repartido el poder. Octavio tiene veinte años. En el Foro cuelgan listas de nombres.'],['tiron','Son proscritos. Cualquiera puede matarlos y cobrar. Mi señor, Cicerón, está en la lista.'],['prisca','Hay vecinos escondidos en media ciudad. Si los sacamos por el puerto, Sexto Pompeyo los recoge con sus barcos.'],['prisca','Y si nos cogen, iremos a la lista con ellos.']]},
  {t:'elegir',q:'prisca',l:[['prisca','¿Qué hacemos, Corvo?']],x:'Es delito ayudar a un proscrito',ops:[{t:'Sacarlos de Roma',f:{listas:'ayuda'},favor:{plebe:10,senado:15}},{t:'Cerrar la puerta y no hacer preguntas',f:{listas:'nada'},favor:{senado:-10}}]},
  {t:'recoger',si:()=>G.f.listas==='ayuda',ps:[[16,-62],[-20,68],[-118,140]],verbo:'Llamar a la puerta',x:'Avisa a los escondidos. No hay prisa, pero sé discreto',gente:1},
  {t:'escolta',si:()=>G.f.listas==='ayuda',de:[-160,150],a:[-190,285],x:'Lleva el carro con los proscritos al puerto',b:'caz',jf:'El cazador de recompensas',olas:[[.2,['navajero','lancero']],[.5,['escudero','hondero','navajero']],[.8,['capitan','lancero','navajero']]]},
  {t:'luchar',si:()=>G.f.listas==='nada',p:[100,-99],b:'caz',jf:'El cazador de recompensas',c:['navajero','lancero','capitan','bruto','navajero'],x:'Los cazadores acusan a Nevia para quedarse la taberna. Échalos'},
  {t:'cine',l:[['nar','El 7 de diciembre, los soldados alcanzan a Cicerón cerca de su casa de la costa. Marco Antonio ordena exponer sus restos en la tribuna desde la que hablaba.'],['tiron','Le quemaron la casa, lo desterraron y ahora esto. Pero tengo sus cartas, Corvo. Todas. Y pienso publicarlas.']]}],
 hist:'Las proscripciones son reales: se pagaba por cada muerto y los bienes se subastaban. Apiano habla de unos 300 senadores y 2000 caballeros. Sexto Pompeyo rescató a muchos por mar. Gracias a Tirón, entre otros, conservamos las cartas de Cicerón.'},

{t:'La voz de Hortensia',f:'42 a. C.',en:[46,82],c:'hortensia',premio:300,ficha:['p_hortensia'],
 pasos:[
  {t:'cine',q:'hortensia',l:[['hortensia','Los triunviros quieren que mil cuatrocientas mujeres paguemos su guerra. Ningún abogado se atreve a defendernos.'],['hortensia','Mi padre fue el mejor orador de Roma. Hablaré yo. Pero alguien tiene que ayudarnos a llegar a la tribuna.'],['corvo','¿Habéis pedido ayuda a sus familias?'],['hortensia','A Fulvia, la mujer de Antonio. Nos ha cerrado la puerta.']]},
  {t:'ir',p:[-20,-8],r:8,x:'Adelántate al Foro y despeja el camino',npc:{hortensia:[-29,-9]},publico:[-20,-10]},
  {t:'defender',p:[-22,-8],r:13,seg:70,b:'lic',jf:'El lictor mayor',olas:[['maton','maton','maton'],['lancero','escudero','lancero'],['capitan','bruto','lancero','maton']],x:'Los lictores quieren echarlas. Que no lleguen a la tribuna',aliados:2},
  {t:'cine',q:'hortensia',l:[['hortensia','¿Por qué hemos de pagar impuestos, si no tenemos cargos, ni honores, ni mando?'],['nar','La gente protesta contra los lictores y pide que la dejen hablar. Al día siguiente, los triunviros rebajan la lista de 1400 mujeres a 400.'],['prisca','Tendrían que habernos dejado hablar antes.']]}],
 hist:'Hortensia existió y su discurso se leía todavía más de un siglo después. Lo cuenta Apiano, que escribió su propia versión de sus palabras. Los triunviros intentaron echar a las mujeres con los lictores, pero el público protestó. Tu ayuda es inventada.'},

{t:'Hambre',f:'Otoño del 40 a. C.',en:[106,-88],c:'nevia',premio:310,
 pasos:[
  {t:'cine',q:'nevia',l:[['nevia','Sexto Pompeyo bloquea los barcos del trigo. El pan cuesta lo que un anillo.'],['nevia','Y en el Foro Boario hay un almacén lleno. El dueño espera a que suba más.'],['corvo','Pues no va a subir más.']]},
  {t:'ir',p:[-156,128],r:10,x:'Ve al Foro Boario'},
  {t:'luchar',p:[-156,124],b:'ric',jf:'El capataz del almacén',c:['lancero','bruto','capitan','navajero','lancero'],x:'Vence a los guardias del almacén',aliados:2},
  {t:'recoger',ps:[[-148,112],[-166,112],[-172,132],[-146,136],[-160,142]],verbo:'Repartir el trigo',x:'Reparte los sacos entre los vecinos'},
  {t:'ir',p:[6,2],r:9,x:'Se oyen gritos en el Foro. Ve a ver',npc:{octavio:[10,-3],antonio:[14,-5]},publico:[2,4]},
  {t:'elegir',q:'octavio',l:[['nar','La multitud apedrea a Octavio. Está casi solo y no retrocede. Marco Antonio llega con soldados.'],['octavio','¡Dejadme hablar! ¡El trigo volverá!'],['nar','Una piedra le da en el hombro. El siguiente que levanta el brazo es un chico de tu barrio.']],x:'¿Qué haces?',ops:[{t:'Ponerte delante de Octavio',f:{hambre:'octavio'},favor:{senado:12,plebe:-8}},{t:'Llevarte de allí a los tuyos',f:{hambre:'barrio'},favor:{plebe:12}}]},
  {t:'luchar',p:[4,2],b:()=>G.f.hambre==='octavio'?'tur':'sol',c:()=>G.f.hambre==='octavio'?['maton','tea','bruto','hondero','maton']:['lancero','soldado','lancero','hondero','soldado'],x:'Empieza la carga. Aguanta',aliados:3},
  {t:'cine',l:[['prisca','Antonio y Octavio se odian, pero se han vuelto a repartir el mundo. Oriente para uno, Occidente para el otro.'],['corvo','¿Y la Subura?'],['prisca','Para nosotros. Como siempre.']]}],
 hist:'El bloqueo de Sexto Pompeyo y los motines por hambre fueron reales. Apiano cuenta que la multitud apedreó a Octavio en el Foro y que Marco Antonio lo sacó de allí por la fuerza, con muchos muertos. El almacén es inventado.'},

{t:'Agua para la Subura',f:'33 a. C.',en:[-146,128],c:'agripa',premio:320,favor:{plebe:15},ficha:['p_agripa'],
 pasos:[
  {t:'cine',q:'agripa',l:[['agripa','Me llamo Agripa. He sido cónsul y he ganado batallas, y ahora me encargo de las cloacas. Alguien tiene que hacerlo.'],['corvo','En veinticinco años eres el primero que me habla de tuberías y no de enemigos.'],['agripa','Quiero agua limpia en cada cruce. Pero hay quien la desvía y la vende. Tú conoces los barrios.']]},
  {t:'recoger',ps:FUENTES4,verbo:'Reparar la tubería',x:'Repara la tubería en cuatro cruces'},
  {t:'luchar',p:[-146,118],b:'agu',jf:'El ladrón del agua',c:['bruto','navajero','capitan','hondero','lancero','bruto'],x:'Los que venden el agua no están contentos',aliados:2},
  {t:'cine',l:[['nar','Agripa recorre la gran cloaca en barca, de punta a punta, hasta el Tíber. Abre baños gratuitos y cientos de fuentes.'],['nevia','Agua limpia en la puerta. Y yo ya con las rodillas así. Podían haberse dado prisa.']]}],
 hist:'Agripa fue edil en el 33 a. C., aunque ya había sido cónsul. Reparó acueductos, limpió las cloacas y, según Plinio, abrió cientos de fuentes y 170 baños gratuitos. También era política: Octavio necesitaba el apoyo de Roma contra Antonio.'},

{t:'Una reina y dos generales',f:'32-31 a. C.',en:[-6,8],c:'pregon',premio:340,ficha:['p_cleopatra'],
 pasos:[
  {t:'cine',q:'pregon',l:[['pregon','¡Octavio ha leído en público el testamento de Marco Antonio! ¡Quiere que lo entierren en Egipto, junto a Cleopatra!'],['corvo','¿Y cómo ha conseguido un testamento cerrado?'],['pregon','Eso no lo pone en el anuncio.'],['prisca','La guerra se la declaran a ella, no a él. Así nadie tiene que decir «guerra civil».']]},
  {t:'elegir',l:[['nar','Toda Italia tiene que jurar fidelidad a Octavio. En los barrios, los veteranos de Antonio y los de Octavio ya se miran las manos.']],x:'¿Qué hará tu collegium?',ops:[{t:'Jurar por Octavio',f:{a4:'mil'},banda:'mil',favor:{senado:15}},{t:'Seguir fiel a Marco Antonio',f:{a4:'clo'},banda:'clo',favor:{plebe:8,senado:-15}},{t:'No jurar por nadie',f:{a4:'col'},banda:'col',favor:{plebe:10,senado:-5}}]},
  {t:'luchar',p:[2,4],b:()=>ES('mil')?'clo':'mil',jf:'Un viejo centurión',c:['soldado','lancero','capitan','soldado','hondero','lancero'],x:'Los veteranos llegan a las manos',aliados:3},
  {t:'ir',p:[92,212],r:12,x:'¡Humo en el Circo Máximo! Los libertos protestan por un impuesto'},
  {t:'recoger',ps:[[84,206],[60,224],[30,205],[96,222],[10,222]],verbo:'Apagar el fuego',x:'Apaga el incendio del Circo',seg:95,apaga:1},
  {t:'cine',l:[['nar','El 2 de septiembre del 31 a. C., la flota de Agripa vence en Accio. Un año después mueren Marco Antonio y Cleopatra. Egipto pasa a manos de Octavio.'],['corvo','Ya no queda nadie contra quien luchar.'],['prisca','Eso es lo que me da miedo.']]}],
 hist:'Lo del testamento es real, pero solo conocemos la versión de Octavio, así que hay que desconfiar. Dion Casio cuenta que en el 31 a. C. ardió buena parte del Circo y que se culpó a los libertos, que protestaban por un impuesto.'},

{t:'Augusto',clima:'sol',f:'16 de enero del 27 a. C.',en:[95,-99],c:'prisca',premio:500,ficha:['p_augusto'],
 pasos:[
  {t:'cine',q:'prisca',l:[['prisca','Han cerrado las puertas del templo de Jano: hay paz en todo el mundo. Y hoy el Senado se reúne en la Curia nueva.'],['corvo','Yo vi arder la vieja.'],['prisca','Ya lo sé. Me lo has contado cien veces. Vamos.']]},
  {t:'ir',p:[-20,-20],r:8,x:'Ve al Foro, ante la nueva Curia',npc:{octavio:[-20,-23.5],agripa:[-16.5,-22.5]},publico:[-20,-14]},
  {t:'cine',q:'octavio',soldados:1,l:[['octavio','Devuelvo la República al Senado y al pueblo de Roma.'],['nar','Los senadores le ruegan que se quede con las provincias, con las legiones y con el mando. Él acepta, como si le costara.'],['nar','Le dan un nombre nuevo, casi sagrado: Augusto.'],['corvo','Tiene todos los poderes de César y ninguno de sus títulos.'],['octavio','Te conozco. El de la cicatriz. En la Subura aún hay hombres armados que no son míos.']]},
  {t:'ir',p:BASE,r:14,x:'Vuelve a la Subura'},
  {t:'defender',p:BASE,r:16,seg:100,b:()=>ES('clo')?'mil':'clo',jf:'El último jefe de la calle',olas:[['maton','lancero','navajero','maton'],['bruto','hondero','tea','tea'],['soldado','lancero','soldado','hondero'],['capitan','gladiador','lancero','navajero']],x:'Las últimas bandas sin amo quieren el barrio',aliados:4},
  {t:'elegir',q:'prisca',l:[['prisca','Se han ido. Creo que esta vez es de verdad.'],['prisca','Mañana vendrán los hombres de Augusto a por las armas del collegium. ¿Qué les digo?']],x:'La última decisión de Corvo',ops:[{t:'Que se las lleven. Basta ya',f:{fin:'paz'},favor:{senado:15,plebe:5}},{t:'Que no hay armas. Y enterrarlas bajo el altar',f:{fin:'altar'},favor:{plebe:20,senado:-10}}]},
  {t:'final',ultimo:1}],
 hist:'El 13 de enero del 27 a. C. Octavio «devolvió» sus poderes, y el 16 recibió el nombre de Augusto. Para él, había restaurado la República; para muchos historiadores, ahí empieza el Imperio. Gobernó hasta el 14 d. C.'}
);
function epilogoFinal(){
  const f=G.f,l=[['nar','Corvo colgó el manto rojo en un clavo de la taberna y ya no volvió a descolgarlo.']];
  l.push(['nar',{ayuda:'De vez en cuando, algún senador al que nadie recordaba haber invitado cruzaba media Roma para beber el vino malo de Nevia. Eran los que habían salido vivos por el puerto.',nada:'Nunca habló de las listas. Pero cada diciembre dejaba una lámpara encendida en la puerta que no quiso abrir.'}[f.listas]||'']);
  if(f.casa==='salva')l.push(['nar','Tirón vivió casi cien años y publicó las cartas de Cicerón. En una hay una mancha de humo. Dicen que la sacó de una casa en llamas un hombre con una cicatriz.']);
  l.push(['nar',{clo:'Los que habían sido fieles a Marco Antonio aprendieron a no decir su nombre. En la Subura se decía «el general», y todos sabían cuál.',mil:'Augusto recordó quién había jurado. Al barrio nunca le faltó trigo. Tampoco le faltaron ojos que lo vigilaran.',col:'Nadie del collegium había jurado nada. Los funcionarios lo apuntaron en una tablilla. Prisca se encargó de que la tablilla se perdiera.'}[G.banda]||'']);
  l.push(['nar',{paz:'Fundieron las espadas y, con el hierro, hicieron los herrajes de la puerta nueva.',altar:'Debajo del altar hay algo envuelto en un manto viejo. Los niños dicen que es un tesoro.'}[f.fin]||'']);
  l.push(['nar','Años después, Augusto dividió la ciudad en barrios y repartió altares para los cruces. Junto a los Lares de siempre había ahora un dios nuevo: el espíritu del propio Augusto.'],['nar','Hubo por fin guardia de noche contra los incendios. Hubo agua, trigo y paz. Lo que no hubo fue nadie a quien votar de verdad.'],['prisca','Corvo, los niños quieren que les cuentes lo de la Curia.'],['corvo','¿Otra vez?'],['prisca','Desde el principio.'],['corvo','Pues veréis. Yo volvía de Oriente, con una cicatriz y sin espada…']);
  return l.filter(q=>q[1]);
}
PERSONAJES_FICHA.push(
  {id:'p_cesar',n:'Cayo Julio César',t:'REAL. General y político. Conquistó la Galia, ganó la guerra civil a Pompeyo y fue nombrado dictador vitalicio. Reformó el calendario: el nuestro viene del suyo. Lo mataron en los idus de marzo del 44 a. C. Escribió su propia versión de sus guerras, así que hay que leerla con cuidado.'},
  {id:'p_antonio',n:'Marco Antonio',t:'REAL. Mano derecha de César y, después, triunviro. Se casó con Fulvia y más tarde con Octavia, hermana de Octavio. En Oriente se alió con Cleopatra. Perdió la guerra contra Octavio y murió en el 30 a. C.'},
  {id:'p_bruto',n:'Bruto y Casio',t:'REALES. Encabezaron la conjura contra César, en la que participaron unos sesenta senadores. Querían salvar la República, pero no tenían un plan para el día siguiente. Murieron en Filipos en el 42 a. C.'},
  {id:'p_octavio',n:'Octavio',t:'REAL. Sobrino nieto e hijo adoptivo de César. Tenía 18 años cuando lo heredó. Los historiadores suelen llamarlo Octaviano hasta el 27 a. C.'},
  {id:'p_proscrip',n:'Las proscripciones',t:'REAL. Listas públicas de enemigos a los que cualquiera podía matar a cambio de una recompensa. Las usó primero Sila (82 a. C.) y después los triunviros (43 a. C.). Servían para eliminar rivales y para conseguir dinero.'},
  {id:'p_hortensia',n:'Hortensia',t:'REAL. Hija del famoso orador Hortensio. En el 42 a. C. defendió en el Foro a las mujeres ricas contra un impuesto de guerra. Es una de las pocas romanas de las que sabemos que habló en público ante las autoridades.'},
  {id:'p_agripa',n:'Marco Vipsanio Agripa',t:'REAL. De familia poco conocida, fue el mejor general de Octavio y venció en Accio. Construyó acueductos, baños y el primer Panteón. El que hoy visitamos es una reconstrucción posterior, pero conserva su nombre en la fachada.'},
  {id:'p_cleopatra',n:'Cleopatra VII',t:'REAL. Última reina de Egipto. Hablaba varias lenguas y gobernó un reino riquísimo. Casi todo lo que se cuenta de ella lo escribieron sus enemigos romanos.'},
  {id:'p_augusto',n:'¿República o Imperio?',t:'REAL. Con Augusto siguieron existiendo el Senado, los cónsules y las elecciones, pero él controlaba el ejército, el dinero y los cargos importantes. A este sistema lo llamamos Principado.'},
  {id:'p_prisca',n:'Prisca',t:'INVENTADA. Hija de Nevia. Sabe leer y lleva las cuentas del collegium. Muchas mujeres de la plebe trabajaban y dirigían negocios; las conocemos sobre todo por sus lápidas.'}
);
const RUMORES_E=[RUMORES,
 ['«César ha cambiado el calendario. Este año ha durado quince meses. El casero ha cobrado los quince».','«He visto una jirafa. Un camello con manchas, te lo juro».','«Pompeyo ganaba siempre… hasta que perdió».','«Mi primo está con César y mi hermano con Pompeyo. En casa comemos por turnos».','«Dictador de por vida, dicen. ¿De por la vida de quién?»','«Con tanta guerra, ya no quedan ni panaderos».'],
 ['«Tres hombres mandan en el mundo y ninguno sabe lo que cuesta el pan».','«No preguntes por el vecino del segundo. Está en la lista».','«Dicen que Cleopatra se bebió una perla. Aquí bebemos posca».','«Agripa se ha metido en la cloaca en barca. Eso es un político».','«Lépido también mandaba. ¿Quién? Pues eso».','«Ahora hay agua en la fuente todo el día. Ya no sé de qué quejarme».','«Octavio, Octaviano, César, Augusto… Que se decida».']];
