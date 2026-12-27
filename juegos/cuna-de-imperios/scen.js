'use strict';
/* Cuna de Imperios — escenarios históricos
   Ciudades: [nombre, latitud, longitud, tamaño, edificios]. El primer nombre de cada civilización es su capital. */
const TECH_ANTIGUA=['alfareria','bronce','ceremonias','equitacion','arqueria','escritura','mamposteria','hierro','rueda','moneda','matematicas','monarquia','filosofia','construccion','navegacion'];
const TECH_MEDIEVAL=TECH_ANTIGUA.concat(['republica','astronomia','feudalismo','caballeria','monoteismo','ingenieria']);

const ESCENARIOS = {
  roma218: {
    n:'El Mediterráneo en el 218 a. C.', map:'europa', year:-218,
    d:'Comienza la Segunda Guerra Púnica. Roma y Cartago luchan por el dominio del Mediterráneo, mientras los reinos helenísticos, los íberos y los celtas observan. ¿Repetirás la historia o la cambiarás?',
    wars:[['Romanos','Cartagineses']],
    civs:{
      'Romanos':{gov:'republica', techs:TECH_ANTIGUA.concat(['republica']), army:['lancero','espadachin','espadachin','arquero','catapulta','trirreme'],
        cities:[['Roma',41.9,12.5,8,['murallas','templo','mercado','granero']],['Capua',41.08,14.25,5,['templo']],['Neápolis',40.85,14.27,4,[]],['Tarento',40.47,17.24,4,['murallas']],['Brundisium',40.63,17.94,3,[]],['Arretium',43.46,11.88,3,[]],['Placentia',45.05,9.69,2,[]],['Genua',44.4,8.93,2,[]]]},
      'Cartagineses':{gov:'republica', techs:TECH_ANTIGUA.concat(['republica','astronomia']), army:['espadachin','jinete','jinete','arquero','trirreme','trirreme'],
        cities:[['Cartago',36.85,10.33,8,['murallas','templo','mercado','biblioteca']],['Cartago Nova',37.6,-0.98,5,['murallas']],['Útica',37.06,10.06,4,['templo']],['Gades',36.53,-6.29,4,['mercado']],['Hadrumeto',35.83,10.64,4,[]],['Malaca',36.72,-4.42,3,[]],['Leptis',32.64,14.29,3,[]],['Ebusus',38.91,1.43,2,[]]]},
      'Griegos':{gov:'monarquia', techs:TECH_ANTIGUA.concat(['astronomia']), army:['lancero','lancero','arquero','trirreme'],
        cities:[['Pela',40.76,22.52,5,['templo']],['Atenas',37.98,23.73,6,['templo','biblioteca','murallas']],['Siracusa',37.07,15.29,5,['murallas']],['Corinto',37.9,22.88,4,[]],['Esparta',37.07,22.43,3,[]],['Rodas',36.43,28.22,4,['mercado']]]},
      'Egipcios':{gov:'monarquia', techs:TECH_ANTIGUA.concat(['astronomia']), army:['lancero','arquero','carro','trirreme'], wonders:['piramides','granbiblio'],
        cities:[['Alejandría',31.2,29.9,8,['biblioteca','mercado','templo']],['Menfis',29.85,31.25,6,['templo','granero']],['Cirene',32.82,21.86,3,[]],['Pelusio',31.04,32.55,2,[]]]},
      'Íberos':{gov:'despotismo', techs:['alfareria','bronce','ceremonias','equitacion','arqueria','escritura','mamposteria','hierro','moneda'], army:['guerrero','arquero','jinete'],
        cities:[['Cástulo',38.03,-3.63,3,[]],['Edeta',39.63,-0.6,3,[]],['Ilici',38.27,-0.7,3,[]],['Iltirta',41.62,0.62,2,[]],['Kese',41.12,1.25,2,[]]]},
      'Celtas':{gov:'despotismo', techs:['alfareria','bronce','ceremonias','equitacion','arqueria','mamposteria','hierro','rueda'], army:['guerrero','espadachin','jinete'],
        cities:[['Bibracte',46.93,4.04,3,[]],['Gergovia',45.71,3.12,3,[]],['Alesia',47.54,4.5,2,[]],['Lutecia',48.85,2.35,2,[]],['Numancia',41.81,-2.44,2,['murallas']]]},
    }
  },
  iberia711: {
    n:'La Península Ibérica en el 711', map:'iberia', year:711,
    d:'Los ejércitos omeyas acaban de cruzar el estrecho y el reino visigodo se ha derrumbado. Al-Ándalus se extiende por casi toda la Península, mientras en las montañas del norte resisten astures y vascones, y al otro lado de los Pirineos vigilan los francos.',
    wars:[['Andalusíes','Astures']],
    civs:{
      'Andalusíes':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['espadachin','jinete','jinete','arquero','caballero'],
        cities:[['Córdoba',37.88,-4.78,6,['templo','mercado','murallas']],['Sevilla',37.39,-5.98,5,['mercado']],['Toledo',39.86,-4.02,5,['murallas','templo']],['Mérida',38.92,-6.34,4,['templo']],['Zaragoza',41.65,-0.88,4,['murallas']],['Valencia',39.47,-0.38,3,[]],['Málaga',36.72,-4.42,3,[]],['Lisboa',38.72,-9.14,3,[]],['Granada',37.18,-3.6,2,[]]]},
      'Astures':{gov:'monarquia', techs:TECH_MEDIEVAL.filter(t=>t!=='republica'), army:['lancero','arquero','colono'],
        cities:[['Cangas de Onís',43.35,-5.13,2,['murallas']]]},
      'Navarros':{gov:'despotismo', techs:TECH_MEDIEVAL.filter(t=>!['republica','caballeria','astronomia'].includes(t)), army:['lancero','arquero','colono'],
        cities:[['Pamplona',42.81,-1.64,2,['murallas']]]},
      'Francos':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['caballero','espadachin','lancero'],
        cities:[['Tolosa',43.6,1.44,4,['murallas','templo']],['Burdeos',44.84,-0.58,3,[]],['Narbona',43.18,3.0,2,[]]]},
    }
  },
  europa1000: {
    n:'Europa en el año 1000', map:'europa', year:1000,
    d:'El califato de Córdoba vive su esplendor, el Imperio bizantino domina el Mediterráneo oriental, los vikingos recorren los mares del norte y los reinos cristianos peninsulares empiezan a crecer. Comienza la Plena Edad Media.',
    wars:[['Andalusíes','Astures']],
    civs:{
      'Andalusíes':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['espadachin','caballero','caballero','arquero','trirreme'],
        cities:[['Córdoba',37.88,-4.78,9,['templo','mercado','biblioteca','murallas','granero']],['Sevilla',37.39,-5.98,6,['mercado']],['Toledo',39.86,-4.02,6,['murallas']],['Zaragoza',41.65,-0.88,5,['murallas']],['Valencia',39.47,-0.38,4,[]],['Almería',36.84,-2.46,4,['mercado']],['Málaga',36.72,-4.42,4,[]],['Badajoz',38.88,-6.97,3,[]],['Murcia',37.98,-1.13,3,[]],['Lisboa',38.72,-9.14,4,[]],['Granada',37.18,-3.6,3,[]]]},
      'Astures':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['caballero','lancero','arquero'],
        cities:[['León',42.6,-5.57,4,['murallas','templo']],['Oviedo',43.36,-5.85,3,[]],['Astorga',42.46,-6.06,2,[]],['Zamora',41.5,-5.75,3,['murallas']],['Santiago',42.88,-8.54,3,['templo']],['Burgos',42.34,-3.7,3,[]]]},
      'Navarros':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['caballero','lancero'],
        cities:[['Pamplona',42.81,-1.64,4,['murallas']],['Nájera',42.42,-2.73,2,[]],['Jaca',42.57,-0.55,2,[]]]},
      'Francos':{gov:'monarquia', techs:TECH_MEDIEVAL, army:['caballero','caballero','piquero','arquero'],
        cities:[['Aquisgrán',50.78,6.08,5,['templo','murallas']],['París',48.85,2.35,5,['templo']],['Colonia',50.94,6.96,5,[]],['Maguncia',50.0,8.27,4,[]],['Reims',49.26,4.03,3,[]],['Orleans',47.9,1.9,3,[]],['Tours',47.39,0.69,3,[]],['Lyon',45.76,4.84,3,[]],['Barcelona',41.39,2.17,3,['murallas']]]},
      'Bizantinos':{gov:'monarquia', techs:TECH_MEDIEVAL.concat(['universidad']), army:['caballero','piquero','arquero','trirreme','trirreme'], wonders:['grancated'],
        cities:[['Constantinopla',41.01,28.97,10,['murallas','templo','mercado','biblioteca','granero']],['Tesalónica',40.64,22.94,6,['murallas']],['Nicea',40.43,29.72,4,[]],['Esmirna',38.42,27.14,4,[]],['Antioquía',36.2,36.16,4,[]],['Trebisonda',41.0,39.72,3,[]],['Atenas',37.98,23.73,3,[]],['Bari',41.12,16.87,3,[]],['Adrianópolis',41.68,26.56,3,[]]]},
      'Vikingos':{gov:'despotismo', techs:TECH_ANTIGUA.concat(['feudalismo','astronomia']), army:['espadachin','espadachin','trirreme','trirreme'],
        cities:[['Roskilde',55.64,12.08,3,[]],['Hedeby',54.49,9.57,3,[]],['Birka',59.33,17.54,2,[]],['Uppsala',59.86,17.64,3,['templo']],['Nidaros',63.43,10.4,2,[]],['Dublín',53.35,-6.26,2,[]]]},
      'Árabes':{gov:'monarquia', techs:TECH_MEDIEVAL.concat(['universidad']), army:['caballero','espadachin','arquero','trirreme'],
        cities:[['El Cairo',30.05,31.24,8,['templo','mercado','biblioteca','murallas']],['Bagdad',33.31,44.37,7,['biblioteca','mercado']],['Damasco',33.51,36.29,5,['templo']],['Jerusalén',31.78,35.22,4,['templo']],['Alepo',36.2,37.16,4,[]],['Mosul',36.34,43.13,3,[]],['Kairuán',35.68,10.1,4,[]],['Palermo',38.12,13.36,4,[]]]},
    }
  },
};
