/* =====================================================================
   CUNA DE IMPERIOS — AJUSTES PARA EL PROFESORADO
   Edita este archivo (con el Bloc de notas, por ejemplo) antes de
   volver a comprimir la carpeta y subirla a Moodle.
   ===================================================================== */
const CONFIG = {
  // Acontecimientos históricos con preguntas de opción múltiple
  preguntas: true,
  // Cada cuántos turnos aparece una pregunta (mínimo y máximo)
  turnosEntrePreguntas: [7, 12],

  // Bárbaros que aparecen y atacan a partir del turno indicado
  barbaros: true,
  turnoInicioBarbaros: 20,

  // Objetivos que hay que cumplir para que Moodle marque la actividad como completada.
  // Posibles: ciudad1, ciudades5, ciudades10, poblacion20, monarquia, filosofia,
  // navegacion, republica, maravilla, contacto3, ruta, alianza, preguntas5,
  // preguntas15, turnos100
  objetivosObligatorios: ['ciudades5', 'filosofia', 'preguntas5'],

  // Nota que se envía a Moodle (0-100):
  //  'objetivos'  -> porcentaje de objetivos obligatorios cumplidos
  //  'preguntas'  -> porcentaje de preguntas acertadas
  //  'puntuacion' -> puntuación del jugador frente a la mejor civilización
  nota: 'objetivos',

  // Permitir partidas con varios jugadores humanos (por turnos o por correspondencia)
  multijugador: true,
};
