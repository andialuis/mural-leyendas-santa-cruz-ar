/**
 * Base de Datos Cultural Completa — Mural Colegio Británico Santa Cruz
 * Incluye las 21 obras espaciales del mural (9 leyendas + 12 obras culturales/monumentos).
 * targetIndex (0..7) mapea directamente a ./assets/targets.mind compilado.
 */
window.MURAL_LEYENDAS = [
  {
    id: "OBR-17",
    orden: 17,
    targetIndex: 0,
    videoSrc: "./assets/videos/alpha/target_0_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/17_carreton.jpg",
    titulo: "El Carretón de la Otra Vida",
    grupo: "Leyendas",
    categoria: "Leyenda Tradicional",
    autores: "Britany Franco y Natasha Suárez (Promoción)",
    personajes: "El Carretonero Esqueleto, Bueyes Esqueléticos, Almas en pena",
    queRepresenta:
      "Representa las antiguas creencias nocturnas de Santa Cruz y sirve como advertencia moral frente a los excesos y el peligro de deambular solo a altas horas de la madrugada.",
    historia:
      "Ambientada en la Santa Cruz de calles de arena sin luz eléctrica, cuenta la tradición que tras la medianoche —especialmente en noches ventosas de surazo— se escucha el tétrico chirrido de una carreta de madera tirada por bueyes esqueléticos. Conducido por la muerte o el demonio con látigo blanco y cargado de huesos, aparece para llevarse las almas de moribundos o trasnochadores.",
    narracion:
      "El Carretón de la Otra Vida, pintado por Britany Franco y Natasha Suárez. Representa las creencias tradicionales de Santa Cruz de la Sierra: cuenta la leyenda que tras la medianoche un carretón fantasmal tirado por bueyes esqueléticos recorre las calles oscuras recogiendo almas descarriadas."
  },
  {
    id: "OBR-15",
    orden: 15,
    targetIndex: 1,
    videoSrc: "./assets/videos/target_1.mp4",
    isStackedAlpha: false,
    imagen: "./assets/galeria/15_viudita.jpg",
    titulo: "La Viudita",
    grupo: "Leyendas",
    categoria: "Leyenda Urbana",
    autores: "Estudiante autora (Colegio Británico)",
    personajes: "La Viudita (espectro velado), El Bohemio Trasnochador",
    queRepresenta:
      "Simboliza la sanción popular contra la bohemia excesiva, la infidelidad y el abuso del alcohol, preservando la memoria de los antiguos corredores coloniales cruceños.",
    historia:
      "En el Casco Viejo de los siglos XIX y XX, el espectro de una mujer vestida de luto riguroso con manto y velo negro aparecía pasada la medianoche ante hombres trasnochadores y ebrios. Tras seducirlos para que la sigan hasta las afueras o el cementerio, alzaba su velo revelando una espeluznante calavera.",
    narracion:
      "La Viudita. Relato urbano del Casco Viejo cruceño. Representa una advertencia para los hombres bohemios y trasnochadores: la figura velada de negro los atrae por los corredores iluminados por faroles hasta mostrar su rostro de calavera."
  },
  {
    id: "OBR-14",
    orden: 14,
    targetIndex: 2,
    videoSrc: "./assets/videos/alpha/target_2_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/14_jichi.jpg",
    titulo: "El Jichi",
    grupo: "Leyendas",
    categoria: "Mito Ecológico",
    autores: "José Nicolás (3 meses de trabajo)",
    personajes: "El Jichi (Serpiente Colosal Guardiana del Agua)",
    queRepresenta:
      "Encarna la ética ancestral indígena de respeto y protección al agua dulce, los ríos, lagunas y humedales (curichis) del Oriente Boliviano.",
    historia:
      "En la cosmovisión chiquitana, guaraní y moxeña, el Jichi es una descomunal serpiente acuática (inspirada en la sicurí o anaconda de más de 12 metros) que habita desde el río Mamoré hasta el Río Grande y el Piraí. Mientras la comunidad cuida el agua, el Jichi garantiza que nunca se seque; si contaminan la fuente, se marcha y sobreviene la sequía.",
    narracion:
      "El Jichi, pintado por José Nicolás. Simboliza al espíritu guardián del agua que une la historia del Beni y Santa Cruz. Su presencia nos enseña a respetar y proteger nuestras lagunas, curichis y ríos."
  },
  {
    id: "OBR-13",
    orden: 13,
    targetIndex: 3,
    videoSrc: "./assets/videos/target_3.mp4",
    isStackedAlpha: false,
    imagen: "./assets/galeria/13_duende.jpg",
    titulo: "El Duende",
    grupo: "Leyendas",
    categoria: "Leyenda Folclórica",
    autores: "Estudiante autor (Colegio Británico)",
    personajes: "El Duende del Sombrero de Saó",
    queRepresenta:
      "Exalta el icónico sombrero tejido de palma de saó y advierte a los niños sobre los riesgos de alejarse hacia el monte o patios solitarios durante la hora de la siesta.",
    historia:
      "Personaje mítico de estatura pequeña vestido con túnica blanca y un gigantesco sombrero de saó que oculta por completo su rostro. Se le atribuyen travesuras en quintas y barrios cruceños: esconder objetos, trenzar las crines de los caballos, lanzar piedritas y silbar para atraer a los niños hacia la espesura.",
    narracion:
      "El Duende cruceño. Envuelto en una túnica blanca bajo un enorme sombrero de saó, este pícaro espíritu silba a la hora de la siesta para recordarle a los niños no alejarse solos hacia el monte."
  },
  {
    id: "OBR-16",
    orden: 16,
    targetIndex: 4,
    videoSrc: "./assets/videos/alpha/target_4_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/16_guajojo.jpg",
    titulo: "El Guajojó",
    grupo: "Leyendas",
    categoria: "Leyenda Chiquitana",
    autores: "Brenda Alvarado (Promoción)",
    personajes: "Ave Nocturna Guajojó, Doncella Chiquitana, Cacique Chamán",
    queRepresenta:
      "Representa la belleza oculta de la naturaleza selvática y el lamento eterno de un amor puro truncado o no correspondido.",
    historia:
      "Cuenta la tradición chiquitana que la hija de un poderoso cacique se enamoró de un joven humilde. Al enterarse, el padre ordenó asesinar en secreto al muchacho. Cuando la doncella descubrió el crimen y amenazó con revelarlo, el padre chamán usó su magia para transformarla en ave nocturna; antes de perder la voz, gritó el nombre de su amado: «¡Guajojó!».",
    narracion:
      "El Guajojó, pintado por Brenda Alvarado. Esta imagen representa el canto misterioso y melancólico en la selva de Santa Cruz, nacido de la triste historia de una doncella transformada en ave tras perder a su amor."
  },
  {
    id: "OBR-06",
    orden: 6,
    targetIndex: 5,
    videoSrc: "./assets/videos/alpha/target_5_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/06_angelito.jpg",
    titulo: "El Angelito Chiquitano",
    grupo: "Símbolos y Tradición",
    categoria: "Arte Misional",
    autores: "Sara Aranda, Benjamín Suárez y Teo Saucedo (Pre-Promoción)",
    personajes: "Querubín Barroco Mestizo de Chiquitos",
    queRepresenta:
      "Es un símbolo de fe, protección, artesanía viva y sincretismo cultural entre el arte barroco europeo y la sensibilidad indígena chiquitana.",
    historia:
      "Proviene de las Misiones Jesuíticas de Chiquitos (siglos XVII y XVIII), cuyos templos fueron declarados Patrimonio Cultural de la Humanidad por la UNESCO. Los maestros talladores indígenas crearon ángeles con rostro de niño mestizo y alas policromadas vibrantes en madera tallada.",
    narracion:
      "El Angelito Chiquitano, presentado por Sara Aranda, Benjamín Suárez y Teo Saucedo. Es una artesanía típica de Bolivia que representa a un ángel con cara de niño y alas de colores, símbolo de fe, protección y tradición cultural."
  },
  {
    id: "OBR-01",
    orden: 1,
    targetIndex: 6,
    videoSrc: "./assets/videos/alpha/target_6_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/01_tajibo.jpg",
    titulo: "El Tajibo Amarillo",
    grupo: "Flora y Fauna",
    categoria: "Flora Emblemática",
    autores: "Diana Salinas y compañera",
    personajes: "Tajibo Amarillo en Floración",
    queRepresenta:
      "Representa la biodiversidad, la renovación estacional del paisaje urbano cruceño y la riqueza natural de las tierras bajas.",
    historia:
      "El tajibo amarillo (Handroanthus chrysanthus) es uno de los árboles más queridos de Santa Cruz y la Chiquitania. Durante la estación seca pierde sus hojas y florece de manera explosiva, alfombrando las avenidas y aceras con pétalos de oro.",
    narracion:
      "El Tajibo Amarillo, pintado por Diana Salinas. Este árbol emblemático representa la biodiversidad y la riqueza cultural y natural que distingue a Santa Cruz."
  },
  {
    id: "OBR-11",
    orden: 11,
    targetIndex: 7,
    videoSrc: "./assets/videos/alpha/target_7_alpha.mp4",
    isStackedAlpha: true,
    imagen: "./assets/galeria/11_hospitalidad.jpg",
    titulo: "Ley del Cruceño: La Hospitalidad",
    grupo: "Símbolos y Tradición",
    categoria: "Identidad Cultural",
    autores: "Sara Álvarez, Samantha Torres y compañera (Pre-Promoción)",
    personajes: "Verso de Rómulo Gómez Vaca",
    queRepresenta:
      "Sintetiza el valor cardinal de la sociedad cruceña: la amabilidad, el trato fraterno y la acogida generosa a quienes llegan desde cualquier lugar.",
    historia:
      "La célebre frase «Es ley del cruceño la hospitalidad» proviene del poema «Desde mi Umbral» del poeta cruceño Rómulo Gómez Vaca. Con el paso del tiempo se convirtió en el lema más representativo de la identidad y apertura de Santa Cruz.",
    narracion:
      "La Ley del Cruceño es la Hospitalidad, presentada por Sara Álvarez y Samantha Torres. Significa que en Santa Cruz es fundamental ser amables y hacer sentir bienvenidos a quienes llegan."
  },
  {
    id: "OBR-18",
    orden: 18,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/18_mojon_con_cara.jpg",
    titulo: "El Mojón con Cara",
    grupo: "Leyendas",
    categoria: "Leyenda Colonial",
    autores: "2 estudiantes autoras (Colegio Británico)",
    personajes: "El Galán Paciente, Madero de Cuchi Tallado",
    queRepresenta:
      "Simboliza la constancia, la paciencia en el amor y la memoria histórica del centro antiguo de Santa Cruz.",
    historia:
      "Inmortalizada por Hernando Sanabria Fernández, relata que en el siglo XVIII (esquina Republiquetas y René Moreno) un joven humilde esperaba cada día a su amada junto a un grueso poste esquinero de madera de cuchi llamado «mojón». La madre de la joven exclamaba furiosa «¡Ya está ahí ese mojón con cara!», mientras el enamorado talló con cuchillo un rostro en el tronco antes de huir con ella.",
    narracion:
      "El Mojón con Cara. Leyenda romántica de la Santa Cruz colonial sobre un joven enamorado que esperaba a su amada junto a un poste de madera de cuchi donde talló un rostro humano."
  },
  {
    id: "OBR-19",
    orden: 19,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/19_patuju.jpg",
    titulo: "La Flor del Patujú",
    grupo: "Leyendas",
    categoria: "Leyenda y Flor Patria",
    autores: "Estudiantes del Colegio Británico",
    personajes: "La Niña Patujú, Flor Tricolor",
    queRepresenta:
      "Es Flor Nacional de Bolivia y emblema de la Amazonía y tierras bajas; simboliza la unidad nacional (rojo, amarillo y verde) y la defensa de la selva.",
    historia:
      "Cuenta la tradición amazónica que una niña llamada Patujú se extravió en el monte y sobrevivió bebiendo el agua fresca acumulada en las hojas selváticas. Exhausta, se recostó en el follaje y la Madre Naturaleza la transformó en la vibrante flor tricolor (Heliconia rostrata) para acompañar eternamente a los caminantes.",
    narracion:
      "La Flor del Patujú. Flor nacional de Bolivia que une el rojo, amarillo y verde en su forma natural y evoca la leyenda amazónica de la niña convertida en símbolo de la selva."
  },
  {
    id: "OBR-20",
    orden: 20,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/20_toborochi.jpg",
    titulo: "El Toborochi",
    grupo: "Leyendas",
    categoria: "Mito Guaraní",
    autores: "Estudiantes del Colegio Británico",
    personajes: "Araverá («Destello en el cielo»), Chinu Tumpa (Colibrí)",
    queRepresenta:
      "Árbol símbolo de Santa Cruz que encarna la protección maternal, el refugio frente a la adversidad y la belleza que florece incluso en la sequía.",
    historia:
      "Según el mito guaraní, la princesa Araverá, esposa del dios Colibrí (Chinu Tumpa), esperaba al niño destinado a derrotar a los espíritus malignos Aña. Perseguida por cielo y tierra, se refugió en el vientre hueco de un árbol botella de toborochi. Allí dio a luz a su hijo salvador, y cada invierno su espíritu brota en flores rosadas.",
    narracion:
      "El Toborochi, árbol insignia de Santa Cruz. En su tronco abultado se refugió la doncella guaraní Araverá, cuyo espíritu florece en millones de pétalos rosados cada invierno."
  },
  {
    id: "OBR-21",
    orden: 21,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/21_bibosi_motacu.jpg",
    titulo: "El Bibosi en Motacú",
    grupo: "Leyendas",
    categoria: "Leyenda Romántica",
    autores: "3 estudiantes autores (Colegio Británico)",
    personajes: "El Árbol Bibosi y la Palmera Motacú",
    queRepresenta:
      "Metáfora oriental del amor fiel, la unión indisoluble y el apoyo mutuo que vence cualquier obstáculo social o temporal.",
    historia:
      "Inspirada en el fenómeno botánico donde una higuera silvestre (bibosi) abraza y envuelve a una esbelta palmera motacú. La leyenda narra que dos jóvenes de distinto estrato social huyeron al monte frente al rechazo de sus padres y murieron estrechados en un abrazo eterno, renaciendo unidos en estas dos plantas inseparables.",
    narracion:
      "El Bibosi en Motacú. Símbolo cruceño del amor eterno, nacido de dos jóvenes amantes que juraron no separarse jamás y renacieron abrazados en la selva."
  },
  {
    id: "OBR-02",
    orden: 2,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/02_canoto.jpg",
    titulo: "Monumento a Cañoto",
    grupo: "Monumentos",
    categoria: "Monumento Histórico",
    autores: "Estudiante autor (Colegio Británico)",
    personajes: "José Manuel Baca «Cañoto»",
    queRepresenta:
      "Homenajea la valentía libertaria, el ingenio popular y la «guerra musical» con guitarra y coplas durante la Independencia de Santa Cruz.",
    historia:
      "Obra original del escultor David Paz Ramos (1975) ubicada en el Primer Anillo. Retrata a José Manuel Baca («Cañoto», 1790–1854), poeta, músico y guerrillero patriota que combatía a las tropas realistas con fusil en la espalda y guitarra en mano, componiendo versos satíricos por la libertad.",
    narracion:
      "Monumento a Cañoto. Rinde tributo al héroe, guerrillero y trovador cruceño José Manuel Baca, quien luchó por la independencia con su fusil y su guitarra."
  },
  {
    id: "OBR-03",
    orden: 3,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/03_chiriguano.jpg",
    titulo: "Monumento al Chiriguano",
    grupo: "Monumentos",
    categoria: "Monumento Histórico",
    autores: "Benjamín Suárez y Sara Aranda",
    personajes: "Cacique Guerrero Guaraní-Chiriguano",
    queRepresenta:
      "Simboliza la indomable bravura, dignidad y resistencia histórica del pueblo guaraní frente al Imperio Incaico y la colonización.",
    historia:
      "Escultura monumental creada por David Paz Ramos en 1976, situada en la rotonda del Segundo Anillo y Av. Grigotá. Muestra al cacique de pie en actitud vigía y defensiva, portando arco largo, flecha y pectoral circular.",
    narracion:
      "Monumento al Chiriguano. Escultura emblemática de Santa Cruz que exalta el coraje y la resistencia histórica del pueblo guaraní."
  },
  {
    id: "OBR-04",
    orden: 4,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/04_madre_india.jpg",
    titulo: "Monumento a la Madre India",
    grupo: "Monumentos",
    categoria: "Monumento Histórico",
    autores: "Estudiantes del Colegio Británico",
    personajes: "Madre Indígena Ayoreo y su Hijo",
    queRepresenta:
      "Rinde tributo a la fortaleza, ternura y protección incondicional de las madres de los pueblos indígenas de las tierras bajas orientales.",
    historia:
      "Inaugurada el 24 de septiembre de 1978 por David Paz Ramos en el Segundo Anillo y Av. El Trompillo. El escultor se inspiró en una escena real que presenció en la Plaza 24 de Septiembre, cuando un niño ayoreo asustado corrió a refugiarse en el abrazo protector de su madre.",
    narracion:
      "Monumento a la Madre India, obra de David Paz Ramos. Representa la ternura, la firmeza y el instinto protector de la mujer indígena oriental."
  },
  {
    id: "OBR-05",
    orden: 5,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/05_tucan.jpg",
    titulo: "El Tucán Toco",
    grupo: "Flora y Fauna",
    categoria: "Fauna Silvestre",
    autores: "Estudiantes del Colegio Británico",
    personajes: "Tucán Toco (Ramphastos toco)",
    queRepresenta:
      "Representa la exuberante avifauna tropical de Santa Cruz (Amboró, Chiquitania y Pantanal) y el compromiso con su conservación.",
    historia:
      "El tucán toco destaca por su enorme pico naranja brillante con punta negra y ojo azul intenso. En el mural aparece majestuoso sobre los colores verde, blanco y verde de la bandera cruceña.",
    narracion:
      "El Tucán Toco. Ave insignia de los bosques orientales que simboliza la colorida biodiversidad de la fauna cruceña."
  },
  {
    id: "OBR-07",
    orden: 7,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/07_mascaras.jpg",
    titulo: "Máscaras de los Abuelos Chiquitanos",
    grupo: "Símbolos y Tradición",
    categoria: "Folclore Chiquitano",
    autores: "2 estudiantes autoras (Colegio Británico)",
    personajes: "Los «Abuelos» (Piyomacas)",
    queRepresenta:
      "Representa el respeto alegre a los ancianos, la sátira festiva y la continuidad de las danzas rituales y el Cabildo Indigenal chiquitano.",
    historia:
      "Durante las fiestas patronales de San José, Santiago, San Ignacio y Concepción, los danzantes llamados «Abuelos» salen a las calles con máscaras talladas en madera pintadas en blanco, rojo y negro y cascabeles de semillas (panchorries) en los tobillos, bailando al compás de la chovena.",
    narracion:
      "Las Máscaras de los Abuelos Chiquitanos. Símbolo festivo del folclore misional de Chiquitos, llenas de picardía, música y respeto hacia los mayores."
  },
  {
    id: "OBR-08",
    orden: 8,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/08_paraba.jpg",
    titulo: "La Paraba Azul y Amarilla • Colegio Británico",
    grupo: "Flora y Fauna",
    categoria: "Identidad Institucional y Fauna",
    autores: "2 estudiantes autores (Colegio Británico)",
    personajes: "Guacamayo Ara ararauna y Emblema Escolar",
    queRepresenta:
      "Une la identidad educativa del Colegio Británico con la protección de las parabas amazónicas y el orgullo regional cruceño.",
    historia:
      "Este panel fusiona la tipografía oficial «Colegio Británico» con cintas roja y azul marino junto al imponente perfil de la paraba azul y amarilla sobre la bandera cruceña.",
    narracion:
      "La Paraba Azul y Amarilla junto al emblema del Colegio Británico. Simboliza la unión entre la comunidad educativa, el respeto por las aves bolivianas y la identidad de Santa Cruz."
  },
  {
    id: "OBR-09",
    orden: 9,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/09_cruz_potenzada.jpg",
    titulo: "La Cruz Potenzada",
    grupo: "Símbolos y Tradición",
    categoria: "Símbolo Heráldico",
    autores: "Estudiantes del Colegio Británico",
    personajes: "Cruz Potenzada Roja de Santa Cruz",
    queRepresenta:
      "Emblema heráldico central del Escudo de Armas cruceño; sus brazos rematados en T representan los cuatro puntos cardinales y la historia fundacional.",
    historia:
      "Presente desde el escudo histórico de la ciudad, la Cruz Potenzada da nombre a la máxima condecoración departamental de Santa Cruz (Orden Dr. Andrés Ibáñez en el Grado de Cruz Potenzada).",
    narracion:
      "La Cruz Potenzada. Símbolo heráldico rojo presente en el Escudo de Armas y máxima insignia cívica del departamento de Santa Cruz."
  },
  {
    id: "OBR-10",
    orden: 10,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/10_cristo_redentor.jpg",
    titulo: "Monumento al Cristo Redentor",
    grupo: "Símbolos y Tradición",
    categoria: "Patrimonio Cívico-Religioso",
    autores: "2 estudiantes autores (Colegio Británico)",
    personajes: "Cristo Redentor de Santa Cruz",
    queRepresenta:
      "Representa la acogida con brazos abiertos, la fe cristiana y el punto de encuentro histórico de los grandes cabildos ciudadanos cruceños.",
    historia:
      "Esculpido en bronce por el artista boliviano Emiliano Luján e inaugurado en 1961 en la rotonda de la Av. Monseñor Rivero y Segundo Anillo con motivo del IV Congreso Eucarístico Nacional. Fue declarado Patrimonio Cultural Religioso de Bolivia en 2013.",
    narracion:
      "Monumento al Cristo Redentor. Ícono de fe, paz y encuentro ciudadano declarado Patrimonio Cultural Religioso de Bolivia."
  },
  {
    id: "OBR-12",
    orden: 12,
    targetIndex: null,
    videoSrc: "./assets/animacion.mp4",
    imagen: "./assets/galeria/12_catedral.jpg",
    titulo: "Catedral Basílica Menor de San Lorenzo",
    grupo: "Símbolos y Tradición",
    categoria: "Patrimonio Arquitectónico",
    autores: "Lucía Cárdenas (Promoción)",
    personajes: "Catedral Metropolitana de Santa Cruz",
    queRepresenta:
      "Representa la historia, la fe y la identidad arquitectónica del corazón histórico cruceño en la Plaza 24 de Septiembre.",
    historia:
      "Proyectada en ladrillo visto por el arquitecto francés Philippe Bertrés a mediados del siglo XIX y consagrada a inicios del XX bajo el impulso de Monseñor Santistevan, resguarda el Museo de Arte Sacro y valiosa platería de las misiones jesuíticas.",
    narracion:
      "Catedral Basílica Menor de San Lorenzo, pintada por Lucía Cárdenas. Significa la historia, la fe y la identidad cultural frente a la Plaza 24 de Septiembre."
  }
];
