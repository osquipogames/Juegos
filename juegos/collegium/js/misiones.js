// ===== Historia principal (58-52 a. C.) =====
const NOM={corvo:'Corvo',nevia:'Nevia',flavo:'Tito Flavo',clodio:'Clodio',milon:'Milón',ciceron:'Cicerón',tiron:'Tirón',clelio:'Sexto Clelio',fulvia:'Fulvia',pompeyo:'Pompeyo',cobrador:'Cobrador',auriga:'Mozo de cuadra',birria:'Birria',pregon:'Pregonero',tabernero:'Posadero',nar:''};
const ES=(b)=>G.banda===b;
const BASE=[100,-93];
const MISIONES=[
{t:'El regreso',f:'Enero del 58 a. C.',en:[214,309],auto:1,premio:40,ficha:['p_corvo','p_legion'],
 pasos:[
  {t:'cine',l:[['nar','Has pasado seis años en las legiones de Pompeyo, en Oriente. Te prometieron tierras. Te dieron las gracias.'],['nar','Te llamas Marco Salvio, pero todos te llaman Corvo. Vuelves a Roma con una cicatriz, unas monedas y ninguna espada: dentro de la ciudad está prohibido llevarla.']]},
  {t:'ir',p:[150,216],r:9,x:'Entra en Roma por la Puerta Capena y sigue la calle',ayuda:'mover'},
  {t:'luchar',p:[146,206],b:'lad',c:['punos','punos'],x:'¡Dos ladrones atacan a un anciano! Defiéndelo',ayuda:'pelear',npc:{flavo:[152,200]}},
  {t:'hablar',q:'flavo',l:[['flavo','¡Por Hércules! Pegas como un legionario.'],['corvo','Lo era hasta hace un mes.'],['flavo','¿Corvo? ¡Soy Tito Flavo, el del cruce de la Subura! Te conocí cuando robabas higos.'],['flavo','Llévate mi caballo y ve a ver a Nevia, a la taberna. Está en apuros. Yo iré a mi paso.']],x:'Habla con el anciano'},
  {t:'montar',x:'Monta en el caballo de Flavo',p:[158,204]},
  {t:'ir',p:BASE,r:10,x:'Cabalga hasta la Subura. La línea del mapa te guía'},
  {t:'hablar',q:'nevia',l:[['nevia','¡Corvo! Has elegido un mal día. Vienen a cobrar por «proteger» mi taberna.'],['corvo','¿Protegerla de quién?'],['nevia','De ellos mismos, claro. En Roma no hay policía. Hay bandas.']],x:'Habla con Nevia, la tabernera'},
  {t:'luchar',p:[100,-99],b:'lad',c:['punos','maton','punos'],x:'Echa a los cobradores',ayuda:'bloquear'},
  {t:'hablar',q:'nevia',l:[['nevia','Tu cama sigue libre en el cuarto de arriba. Y el collegium del barrio necesita a alguien que sepa pelear.'],['corvo','Creía que el Senado había prohibido los collegia.'],['nevia','Y Clodio, el nuevo tribuno, dice que va a permitirlos. Habla con Flavo cuando quieras saber más.']],x:'Habla con Nevia'}],
 hist:'Los veteranos de Pompeyo esperaron tierras durante años: el Senado bloqueó el reparto y solo lo consiguieron en el 59 a. C., con César como cónsul. Corvo es inventado, pero su situación era muy común.'},

{t:'Los collegia han vuelto',f:'4 de enero del 58 a. C.',en:[95,-99],c:'flavo',premio:60,favor:{plebe:8},ficha:['p_clodio','p_collegia'],
 pasos:[
  {t:'cine',q:'flavo',l:[['flavo','¡Hoy es el día! Clodio propone su ley en el Foro: los collegia volverán a ser legales.'],['corvo','¿Y qué gana él con eso?'],['flavo','Miles de hombres organizados por barrios que le deben un favor. No es tonto. Pero nosotros recuperamos el altar, los banquetes y las fiestas. Acompáñame.']]},
  {t:'ir',p:[-22,-4],r:8,x:'Ve al Foro a escuchar a Clodio',npc:{clodio:[-33.5,-12.2,2]},publico:[-22,-8]},
  {t:'cine',q:'clodio',l:[['clodio','¡Ciudadanos! Los ricos tienen sus banquetes. ¿Por qué no podéis tener vosotros los vuestros?'],['clodio','¡Y desde hoy el trigo del Estado no os costará nada!'],['nar','La multitud ruge. Pero un grupo de esbirros pagados se abre paso a garrotazos.']]},
  {t:'luchar',p:[-14,2],b:'ric',c:['maton','maton','navajero','maton'],x:'Protege a la gente de los esbirros de los nobles',aliados:2},
  {t:'cine',q:'clodio',l:[['clodio','Tú. El de la cicatriz. ¿De qué barrio eres?'],['corvo','De la Subura.'],['clodio','Busca buenos hombres para tu collegium. Los voy a necesitar… y vosotros a mí.']]},
  {t:'barrio',id:'argileto',x:'Unos bandidos controlan el cruce del Argileto. Desafíalos junto al altar'},
  {t:'cine',l:[['nar','El altar de los Lares vuelve a tener flores. Cada barrio que controles te dará dinero y hombres.']]}],
 hist:'La ley de Clodio sobre los collegia es real y se aprobó el 4 de enero del 58 a. C. Cicerón contó después que Clodio reclutaba a la gente «barrio por barrio»… pero Cicerón era su enemigo, así que hay que leerlo con cuidado.'},

{t:'El trigo es del pueblo',f:'Febrero del 58 a. C.',en:[-150,132],c:'clelio',premio:90,favor:{plebe:12},
 pasos:[
  {t:'cine',q:'clelio',l:[['clelio','Soy Sexto Clelio, escriba de Clodio. Yo llevo las listas del trigo gratis.'],['clelio','Hay mercaderes que pierden dinero con la ley y quieren que el grano «se pierda» por el camino. Trae un carro del Emporio.']]},
  {t:'ir',p:[-190,286],r:9,x:'Ve al Emporio, en el puerto del Tíber'},
  {t:'escolta',de:[-190,286],a:[-160,150],x:'Escolta el carro hasta el Foro Boario',b:'ric',olas:[[.25,['maton','navajero']],[.55,['maton','hondero','maton']],[.85,['bruto','navajero']]]},
  {t:'cine',q:'clelio',l:[['clelio','Trescientos modios, ni uno menos. Hoy cenará pan media Subura.'],['corvo','¿Y quién lo paga?'],['clelio','Las provincias, amigo. Siempre pagan las provincias.']]}],
 hist:'Antes de Clodio, el Estado ya vendía trigo barato. Él lo hizo gratuito para los ciudadanos inscritos. Unos años después lo recibían unas 320 000 personas, y costaba una parte enorme del presupuesto público.'},

{t:'La casa de Cicerón',f:'Marzo del 58 a. C.',en:[-6,8],c:'pregon',premio:80,ficha:['p_ciceron'],
 pasos:[
  {t:'cine',q:'pregon',l:[['pregon','¡Cicerón ha huido de Roma! ¡Ejecutó a ciudadanos sin juicio y la ley de Clodio lo castiga con el exilio!'],['corvo','¿Y toda esa gente que sube al Palatino?'],['pregon','Van a su casa. Con antorchas.']]},
  {t:'ir',p:[44,80],r:9,x:'Sube al Palatino, a la casa de Cicerón',npc:{tiron:[49,76],clelio:[38,76]},fuego:[[52,88]],publico:[42,84]},
  {t:'elegir',q:'tiron',l:[['clelio','¡Corvo! Coge una antorcha. Que no quede piedra sobre piedra.'],['tiron','¡Por favor! Soy Tirón, el secretario de Cicerón. Ahí dentro hay libros que no existen en ningún otro lugar.']],x:'¿Qué haces?',ops:[{t:'Quemar la casa con los demás',f:{casa:'quema'},favor:{plebe:10,senado:-15}},{t:'Salvar los libros',f:{casa:'salva'},favor:{plebe:-5,senado:15}}]},
  {t:'recoger',si:()=>G.f.casa==='quema',ps:[[34,72],[56,80],[40,96],[60,98]],verbo:'Prender fuego',x:'Prende fuego en cuatro puntos de la finca',fuego:1},
  {t:'recoger',si:()=>G.f.casa==='salva',ps:[[34,72],[56,80],[40,96],[60,98]],verbo:'Coger los rollos',x:'Reúne las cajas de libros antes de que ardan',seg:100,pieza:'pergamino',fuego:1},
  {t:'luchar',si:()=>G.f.casa==='salva',p:[46,78],b:'clo',c:['maton','maton','navajero','bruto'],x:'Los hombres de Clodio te han visto. Defiéndete'},
  {t:'cine',si:()=>G.f.casa==='salva',q:'tiron',l:[['tiron','Cicerón sabrá quién ha hecho esto. No lo olvidará.'],['corvo','Dile que la próxima vez escriba menos y corra antes.']]},
  {t:'luchar',si:()=>G.f.casa==='quema',p:[46,78],b:'ric',c:['maton','escudero','navajero','maton'],x:'Llegan los esclavos armados de los vecinos',},
  {t:'cine',si:()=>G.f.casa==='quema',q:'clelio',l:[['clelio','Aquí Clodio levantará un templo a la Libertad.'],['corvo','¿Sobre las cenizas de la casa de otro?'],['clelio','Precisamente.']]}],
 hist:'Real: la casa fue saqueada y derribada, y Clodio dedicó parte del solar a la diosa Libertad para que Cicerón no pudiera recuperarlo. Lo recuperó en el 57 a. C. Tirón existió; se le atribuye un sistema de escritura rápida.'},

{t:'Dos ofertas',f:'Primavera del 57 a. C.',en:[108,-99],c:'nevia',premio:100,ficha:['p_milon','p_birria'],
 pasos:[
  {t:'cine',q:'nevia',l:[['nevia','Hay un tal Milón que ha comprado gladiadores. Dice que a Clodio solo se le para con sus mismas armas.'],['nevia','Los dos quieren hablar contigo. Te esperan en la Velia. Sí, los dos. A la vez. Suerte.']]},
  {t:'ir',p:[118,12],r:8,x:'Acude a la cita en la Vía Sacra',npc:{clodio:[112,16],milon:[123,8]}},
  {t:'elegir',q:'milon',l:[['clodio','Te di una ley, Corvo. Trigo, altares, barrios. ¿Qué te ha dado el Senado?'],['milon','Yo te ofrezco orden. Y pagar bien. Si Clodio sigue así, mandará el que tenga más garrotes.'],['corvo','Eso ya ocurre.']],x:'¿Con quién se alía tu collegium?',ops:[{t:'Con Clodio y la plebe',f:{},banda:'clo',favor:{plebe:20,senado:-20}},{t:'Con Milón y los senadores',f:{},banda:'mil',favor:{plebe:-20,senado:20}},{t:'Con nadie: la Subura es de la Subura',f:{},banda:'col',favor:{plebe:5,senado:5}}]},
  {t:'luchar',p:[118,12],b:()=>ES('clo')?'mil':'clo',c:['maton','escudero','navajero','maton','bruto'],x:'La reunión acaba como acaban todas en Roma',aliados:2},
  {t:'cine',l:[['nar','A partir de hoy, los barrios de tu bando no te atacarán. Los del contrario, sí. Si no te alías con nadie, todos los barrios pueden ser tuyos.']]}],
 hist:'En el 57 a. C. Roma tuvo dos grandes bandas políticas. Milón usaba gladiadores profesionales; Clodio, artesanos, libertos y esclavos organizados por barrios. Ninguno de los dos se fiaba de los jueces, y los dos impidieron votaciones a golpes.'},

{t:'El día del voto',f:'4 de agosto del 57 a. C.',en:[-128,-262],c:'pregon',premio:110,
 pasos:[
  {t:'cine',q:'pregon',l:[['pregon','¡Hoy se vota la vuelta de Cicerón! Han venido ciudadanos de toda Italia.'],['corvo','¿Y si alguien no quiere que se vote?'],['pregon','Entonces harán falta brazos en la entrada de los rediles.']]},
  {t:'defender',p:[-178,-268],r:15,seg:75,b:()=>ES('clo')?'ric':'clo',olas:[['maton','maton','navajero'],['hondero','maton','bruto'],['escudero','navajero','maton','hondero']],x:'Mantén abierta la entrada de las urnas',aliados:3,publico:[-178,-276]},
  {t:'cine',l:[['pregon','¡La ley está aprobada! ¡Cicerón puede volver!'],['nar','Los ciudadanos ricos han votado primero. Cuando llega el turno de los pobres, la decisión ya está tomada.']]}],
 hist:'La votación fue real y la protegieron los hombres de Milón. En esta asamblea se votaba por grupos según la riqueza: los más ricos votaban antes y pesaban más. Muchos ciudadanos pobres casi nunca llegaban a votar.'},

{t:'Un puñal en el teatro',f:'Otoño del 55 a. C.',en:[-186,-216],c:'pompeyo',premio:130,favor:{senado:8},ficha:['p_pompeyo','p_policia'],
 pasos:[
  {t:'cine',q:'pompeyo',l:[['pompeyo','Yo te conozco, soldado. Asia, sexta cohorte.'],['corvo','Me debes unas tierras, general.'],['pompeyo','Y tú aún me debes disciplina. Es la inauguración de mi teatro y hay un hombre con un puñal entre el público. Encuéntralo.']]},
  {t:'perseguir',de:[-200,-205],a:[-150,-78],luego:[-60,68],x:'¡Es ese! Persigue al hombre del puñal'},
  {t:'cine',l:[['nar','El hombre no dice quién le paga. En Roma, casi cualquiera podría ser.'],['nar','Pompeyo te envía una bolsa de monedas. De las tierras no dice nada.']]}],
 hist:'El teatro es real; este atentado es inventado. Lo que sí ocurrió ese año fue una pelea en unas elecciones que manchó de sangre la toga de Pompeyo. Al verla, su esposa Julia, hija de César, se desmayó.'},

{t:'Siete vueltas',f:'Septiembre del 54 a. C.',en:[126,215],c:'auriga',premio:150,favor:{plebe:10},
 pasos:[
  {t:'cine',q:'auriga',l:[['auriga','¡El auriga de los rojos se ha roto un brazo! Bueno, se lo han roto.'],['corvo','Yo llevaba carros de suministros en Siria.'],['auriga','Es igual, pero con cuatro caballos y todo el mundo intentando que vuelques. ¡Arriba!']]},
  {t:'carrera',x:'Queda entre los dos primeros',puesto:2},
  {t:'cine',l:[['nar','Durante una tarde, nadie en el Circo ha hablado de política. Mañana, sí.']]}],
 hist:'Las carreras tenían siete vueltas (aquí corres tres). Muchos aurigas eran esclavos o libertos: podían hacerse ricos y famosos, pero solían morir jóvenes.'},

{t:'Una ciudad sin cónsules',f:'Primavera del 53 a. C.',en:[95,-99],c:'flavo',premio:180,
 pasos:[
  {t:'cine',q:'flavo',l:[['flavo','Llevamos meses sin cónsules. Tantos sobornos y peleas que no hay forma de votar.'],['corvo','Entonces, ¿quién manda?'],['flavo','El que tiene la calle. Si queremos que la Subura aguante, necesitamos más barrios.']]},
  {t:'dominio',n:4,x:'Controla al menos 4 barrios'},
  {t:'cine',q:'flavo',l:[['flavo','Cuatro altares con nuestras flores. Hace seis años éramos tres viejos y una tabernera.'],['nevia','Una tabernera que lo pagaba todo.']]}],
 hist:'Es cierto: el año 53 a. C. empezó sin cónsules y no los hubo hasta julio. El 52 volvió a empezar igual. Muchos pedían ya que Pompeyo fuese dictador.'},

{t:'Sangre en la Vía Apia',clima:'niebla',f:'18 de enero del 52 a. C.',en:[186,284],c:'tabernero',premio:200,
 pasos:[
  {t:'cine',q:'tabernero',l:[['tabernero','Clodio vuelve de Aricia a caballo con unos treinta hombres. Y Milón ha salido por esta misma puerta con una caravana enorme.'],['corvo','Dos bandas. Un solo camino.'],['tabernero','Se van a cruzar junto a mi posada, en Bovilas.']]},
  {t:'ir',p:[322,341],r:12,x:'Corre por la Vía Apia hasta Bovilas',npc:{birria:[334,342]}},
  {t:'cine',q:'birria',l:[['nar','Los dos grupos ya casi se habían dejado atrás cuando empezó la pelea. Un gladiador llamado Birria ha herido a Clodio en el hombro.'],['nar','Sus hombres lo han metido en la posada. Fuera, ya nadie recuerda quién empezó.']]},
  {t:'luchar',p:[316,340],b:()=>ES('mil')?'clo':'mil',c:['maton','gladiador','navajero','escudero','maton','bruto'],x:'Sobrevive a la batalla de Bovilas',aliados:3},
  {t:'elegir',q:'birria',l:[['birria','Orden de Milón: sacarlo de la posada. Herido es más peligroso que muerto.'],['corvo','Eso ya no es una pelea. Es un asesinato.']],x:'Milón no está dispuesto a dejarlo vivo. ¿Qué haces?',ops:[{t:'Ponerte delante de la puerta',f:{apia:'puerta'},favor:{plebe:15,senado:-5}},{t:'Apartarte y recordar lo que has visto',f:{apia:'testigo'},favor:{senado:3}}]},
  {t:'luchar',si:()=>G.f.apia==='puerta',p:[320,341],b:'mil',c:['gladiador','gladiador'],x:'Aguanta contra los gladiadores de Milón'},
  {t:'cine',l:[['nar','Hagas lo que hagas, son demasiados. Publio Clodio muere en el camino que construyó su antepasado.'],['nar','Un senador que pasaba por allí recoge el cuerpo y lo lleva a Roma en su litera.']]}],
 hist:'Lo contó Asconio, un historiador muy fiable, un siglo después. Cicerón defendió que Clodio tendió una emboscada; Asconio dice que el encuentro fue casual, pero que Milón ordenó rematarlo.'},

{t:'Arde la Curia',f:'19 de enero del 52 a. C.',en:[6,6],c:'fulvia',premio:200,ficha:['p_fulvia','p_clelio'],
 pasos:[
  {t:'cine',q:'fulvia',l:[['fulvia','Mirad sus heridas, ciudadanos. ¡Miradlas bien! Esto es lo que hacen con quien defiende al pueblo.'],['nar','Sexto Clelio lleva el cuerpo a la Curia. La multitud amontona bancos, mesas y tablillas. Alguien acerca una antorcha.']]},
  {t:'elegir',l:[['nar','El edificio del Senado empieza a arder. Dentro quedan documentos. Fuera, hay gente atrapada entre la multitud y las llamas.']],fuego:[[-26,-26],[-14,-26],[-20,-30,6],[-27,-40,4],[-13,-42,4]],x:'¿Qué salvas?',ops:[{t:'Los documentos del Senado',f:{curia:'papeles'},favor:{senado:18}},{t:'A la gente atrapada',f:{curia:'gente'},favor:{plebe:18}}]},
  {t:'recoger',si:()=>G.f.curia==='papeles',ps:[[-30,-28],[-9,-28],[-32,-44],[-7,-46],[-20,-20]],verbo:'Salvar documentos',x:'Recoge los documentos',seg:80,pieza:'pergamino',fuego:1},
  {t:'recoger',si:()=>G.f.curia==='gente',ps:[[-30,-28],[-9,-28],[-32,-44],[-7,-46],[-20,-20]],verbo:'Ayudar a salir',x:'Saca a los vecinos atrapados',seg:80,gente:1,fuego:1},
  {t:'luchar',p:[4,4],b:()=>ES('clo')?'mil':'clo',c:['bruto','maton','escudero','navajero','hondero','maton'],x:'El Foro es un campo de batalla. Ábrete paso',aliados:3},
  {t:'cine',l:[['nar','La Curia Hostilia ha desaparecido. Pocas semanas después, el Senado toma una decisión nunca vista: nombrar a Pompeyo cónsul único.'],['nar','Con él entran en la ciudad los soldados.']]}],
 fin:()=>{G.f.quemada=1;},
 hist:'El incendio de la Curia es real y también quemó la basílica Porcia. El nuevo edificio lo empezó César. La Curia que hoy se ve en el Foro es una reconstrucción posterior.'},

{t:'El juicio de Milón',f:'8 de abril del 52 a. C.',en:[20,2],c:'ciceron',premio:300,
 pasos:[
  {t:'cine',q:'ciceron',soldados:1,l:[['ciceron','Tú estabas en Bovilas. Voy a defender a Milón y me tiemblan las manos, Corvo. Mira cuántos soldados.'],['corvo','Pompeyo dice que son para mantener el orden.'],['ciceron','Eso dicen siempre.']]},
  {t:'elegir',q:'ciceron',l:[['ciceron','El tribunal te llama. ¿Qué dirás?']],x:'Tu testimonio',ops:[{t:'La verdad: Clodio ya estaba herido e indefenso',f:{juicio:'verdad'},favor:{plebe:15,senado:5}},{t:'Que Milón se defendió de una emboscada',f:{juicio:'milon'},favor:{senado:15,plebe:-15}},{t:'Nada: en la Subura no se declara',f:{juicio:'silencio'},favor:{plebe:5}}]},
  {t:'cine',l:[['nar','Cicerón habla poco y mal, entre los gritos de la gente. El jurado vota: 38 contra 13. Milón es condenado al exilio.'],['nar','Pero alguien no quiere testigos. En la Subura, el altar vuelve a estar rodeado.']]},
  {t:'ir',p:BASE,r:14,x:'¡Vuelve a la Subura!'},
  {t:'defender',p:BASE,r:16,seg:100,b:()=>ES('mil')?'clo':'mil',olas:[['maton','maton','navajero','escudero'],['bruto','hondero','maton','navajero'],['gladiador','escudero','maton','hondero'],['gladiador','bruto','navajero']],x:'Defiende tu barrio. Por última vez',aliados:4},
  {t:'final'}],
 hist:'El juicio y el resultado son reales. Cicerón publicó después el discurso mejorado, «En defensa de Milón», y se lo envió al exilio. Milón respondió con ironía que menos mal que no lo había dicho así: de lo contrario, no estaría comiendo tan buenos salmonetes en Marsella.'}
];
function epilogo(){
  const l=[['nar','Las bandas no desaparecen. Solo cambian de amo. Y en la Galia, César mira hacia Roma.']];
  l.push(['nar',{clo:'Tu collegium lloró a Clodio como a uno de los suyos. Fulvia nunca olvidó quién estuvo a su lado.',mil:'Desde Marsella, Milón te mandó un ánfora de vino y una nota: «Aquí no hay barrios. Me aburro».',col:'No fuiste de nadie. En las tabernas todavía se dice: «La Subura es de la Subura».'}[G.banda]||'']);
  if(G.f.casa==='salva')l.push(['nar','Una mañana llegó un rollo desde el Palatino. Era una copia de un libro que habría ardido. Nevia lo usa para explicarle las letras a su hija.']);else l.push(['nar','Cicerón reconstruyó su casa con dinero público. Cada vez que pasas por delante, huele un poco a humo.']);
  l.push(['nar',{verdad:'Dijiste la verdad en el Foro. No sirvió para que hubiera paz, pero consta en acta.',milon:'Mentiste en el Foro. Nadie te lo reprochó. Eso fue lo peor.',silencio:'Callaste en el Foro. El barrio lo entendió; el tribunal, no.'}[G.f.juicio]||'']);
l.push(['nevia','¿Te vas a quedar ahí mirando el fuego? Hay que abrir la taberna, Corvo.'],['nar','Fin del primer acto. La historia de Corvo continúa cuando César cruza el Rubicón.']);return l;
}
const RUMORES=['«Dicen que Craso compra las casas mientras se están quemando. Baratas, claro».','«En el Palatino beben vino con miel. Aquí, posca: vinagre con agua. Y gracias».','«Mi vecino vive en el quinto piso. Tarda tanto en bajar que siempre llega tarde al incendio».','«César está en la Galia. Escribe cartas contando lo bien que lo hace».','«Los carros hacen un ruido por la noche… En la Subura no duerme nadie».','«Si te caes en el Tíber, no abras la boca. Allí acaba la Cloaca Máxima».','«Me han pedido el voto tres candidatos. Dos me han invitado a cenar».','«Hoy no se trabaja: es día nefasto. ¡Benditos sean los dioses!»','«Han pintado un “Vota a Milón” en mi pared. Lo he tapado con uno de lavandería».','«Un veterano sin tierras es un problema. Diez mil, un ejército».','«Las mujeres no votamos, pero anda que no mandamos», dice una vendedora.','«Al Senado se entra con toga y con abuelos importantes».'];
