// Fichas de los puntos de interés. La ubicación de los que están dentro de una sala
// se calcula a partir de la sala (campo "sala"); los exteriores tienen posición fija.
const F = {
  comoLlegar: ['FC-UNI – Cómo llegar a la Facultad', 'https://fc.uni.edu.pe/en/nosotros/contacto/como-llegar-a-la-facultad/'],
  historia: ['FC-UNI – Historia de la Facultad', 'https://fc.uni.edu.pe/en/?p=3125'],
  gaceta: ['Gaceta Historia UNI N.° 20 (agosto 2025): "Facultad de Ciencias en la UNI, 65 años"', 'https://press.uni.edu.pe/index.php/historiauni/catalog/download/68/59/175?inline=1'],
  fisica: ['FC-UNI – Escuela de Física', 'https://fc.uni.edu.pe/en/pregrado/fisica/'],
  mate: ['FC-UNI – Escuela de Matemática', 'https://fc.uni.edu.pe/en/pregrado/matematica/'],
  quimica: ['FC-UNI – Escuela de Química', 'https://fc.uni.edu.pe/en/pregrado/quimica/'],
  ingfis: ['FC-UNI – Escuela de Ingeniería Física', 'https://fc.uni.edu.pe/en/pregrado/ingenieria-fisica/'],
  cc: ['FC-UNI – Escuela de Ciencia de la Computación', 'https://fc.uni.edu.pe/en/pregrado/ciencia-de-la-computacion/'],
  oauni: ['FC-UNI – Observatorio Astronómico OA-UNI', 'https://fc.uni.edu.pe/en/investigacion/observatorio-oauni/'],
  inicio: ['Facultad de Ciencias UNI (portal)', 'https://fc.uni.edu.pe/en/'],
  rpp: ['RPP: postulante trepó la reja de la puerta N.° 5 (2023)', 'https://rpp.pe/lima/actualidad/al-estilo-del-hombre-arana-postulante-llego-tarde-a-examen-de-admision-e-intento-ingresar-trepando-las-rejas-noticia-1533791'],
};

export const POIS = [
  // ---------------------------------------------------------------- exterior
  {
    id: 'puerta5', nombre: 'Puerta N.° 5', categoria: 'Ingreso al campus',
    pos: [0, 67.6], y: 0, altura: 3.4, parada: [-9.2, 67.6],
    html: `
      <p>La Facultad de Ciencias está en el campus principal de la UNI, en el Rímac. Se entra por la <b>Puerta N.° 5</b> de la
      Av. Túpac Amaru, en el cruce con Honorio Delgado.</p>
      <div class="dato">
        <b>Dirección</b><span>Av. Túpac Amaru N.° 210, Rímac</span>
        <b>Transporte</b><span>Metropolitano, Ruta B, paradero Honorio Delgado</span>
        <b>Vehículos</b><span>Solo entran por esta puerta (carril derecho, con pluma)</span>
        <b>Requisito</b><span>DNI vigente</span>
      </div>
      <p>La portada tiene dos pilares altos rematados en arco, la viga con las letras <b>UNIVERSIDAD NACIONAL DE INGENIERÍA</b> y rejas verdes
      con rombos a los costados. Los vehículos entran por el centro, donde está la pluma; los peatones entran por la izquierda, por el control de seguridad.</p>`,
    fuentes: [F.comoLlegar],
  },
  {
    id: 'control', nombre: 'Control de seguridad', categoria: 'Puerta N.° 5',
    pos: [-9.2, 59.4], y: 0, altura: 3.3, parada: [-9.2, 63.6],
    html: `
      <p>Antes de entrar al campus se pasa por un pequeño <b>control</b>: un <b>detector de metales</b> tipo arco y personal de seguridad
      junto a la caseta.</p>
      <p>Cuando cruzas el arco, la luz de arriba cambia de rojo a verde y suena un pitido.</p>
      <div class="curso">Del curso: el arco detecta el paso comparando la posición de la cámara en dos cuadros seguidos. La luz es un
      material con <code>emissive</code> que cambia de color.</div>`,
    fuentes: [F.rpp],
  },
  {
    id: 'fc', nombre: 'Facultad de Ciencias', categoria: 'Edificio principal',
    pos: [0, 44.2], y: 0, altura: 2.9, parada: [0, 48],
    html: `
      <p>Unos 20 m después del control, cruzando el área verde por un camino recto, está el edificio de la <b>Facultad de Ciencias</b>:
      concreto a la vista, ventanas corridas y paneles rojizos. Tiene un <b>sótano y cuatro pisos</b>, unidos por una escalera en U en el hall central.</p>
      <ul>
        <li><b>6 de agosto de 1960</b>: la Ley N.° 13417 crea la Facultad de Ciencias Físicas y Matemáticas.</li>
        <li><b>1983</b>: la Ley N.° 23733 crea la actual <b>Facultad de Ciencias</b>.</li>
        <li>Carreras: Física, Matemática, Química, Ingeniería Física (1999) y Ciencia de la Computación (2009).</li>
        <li>En 2025 cumplió <b>65 años</b>.</li>
      </ul>
      <p>Al costado (a la derecha) está el edificio blanco de la <b>Biblioteca</b>. Por la izquierda se llega al <b>parque</b> y al <b>Pabellón R</b>.</p>`,
    fuentes: [F.historia, F.gaceta],
  },
  {
    id: 'parque', nombre: 'Parque', categoria: 'Áreas verdes',
    pos: [-44, 37.5], y: 0, altura: 2.6, parada: [-44, 44.2],
    html: `
      <p>Entre la Facultad y el Pabellón R hay un <b>parque</b> grande donde los estudiantes se echan a descansar en el pasto entre clase y clase,
      almuerzan o se juntan a estudiar.</p>
      <p>El camino del centro lleva al norte, hasta la escalera exterior del Pabellón R.</p>
      <div class="curso">Del curso: los árboles son un <code>InstancedMesh</code>: una sola geometría dibujada muchas veces con distinta matriz de transformación.</div>`,
    fuentes: [],
  },
  {
    id: 'pabellonR', nombre: 'Pabellón R', categoria: 'Edificio de aulas',
    pos: [-50.6, 4.2], y: 0, altura: 3.0, parada: [-50.4, 8],
    html: `
      <p>El <b>Pabellón R</b> está un poco alejado de la Facultad y de la Biblioteca. Tiene <b>3 pisos</b> y solo aulas.</p>
      <ul>
        <li>La <b>escalera está por fuera</b> del edificio, en una torre al extremo este.</li>
        <li>A cada piso se entra por una galería exterior.</li>
        <li>Las aulas son grandes, con <b>mesas escalonadas</b> y <b>pizarra de tiza</b>.</li>
      </ul>
      <p>La historia de la Facultad cuenta que el Pabellón R se empezó a construir a mediados de los años 70 y que entonces se trasladaron allí laboratorios y la biblioteca.</p>`,
    fuentes: [F.gaceta],
  },
  {
    id: 'aulaR', nombre: 'Aula escalonada del Pabellón R', categoria: 'Pabellón R · Piso 2', sala: 'aulaR',
    html: `
      <p>Un aula típica del Pabellón R: <b>siete gradas</b>, cada una con su mesa corrida y su banca, que suben hacia el fondo para que todos vean la
      <b>pizarra de tiza</b>.</p>
      <div class="curso">Del curso: cada grada es una superficie caminable a otra altura. El jugador sube porque, en cada cuadro, se calcula la altura del
      piso debajo de la cámara y se mueve a ella (se pueden subir escalones de hasta 0.6 m).</div>`,
    fuentes: [],
  },

  // ---------------------------------------------------------------- Facultad: piso 1
  {
    id: 'hallFC', nombre: 'Hall · Directorio', categoria: 'Facultad · Piso 1',
    pos: [1.8, 35.5], y: 0, altura: 2.3, parada: [0, 37.5],
    html: `
      <p>Desde el hall se sube y se baja por la escalera central. Así está repartido el edificio:</p>
      <div class="dato">
        <b>Piso 4</b><span>Derecha: laboratorios de Química · Izquierda: aulas (sobre todo de Matemática)</span>
        <b>Piso 3</b><span>Derecha: Labs. de CC 1, 2 y 3 · Izquierda: Labs. 4 y 5 y el salón del CEC</span>
        <b>Piso 2</b><span>Decanato, Estadística, direcciones de las escuelas y SS.HH.</span>
        <b>Piso 1</b><span>Cafetín, Tienda de Willy y casilleros</span>
        <b>Sótano</b><span>Laboratorios de Física y aulas de Ingeniería Física</span>
      </div>
      <p>No hay un edificio por escuela: todas comparten este edificio.</p>`,
    fuentes: [],
  },
  {
    id: 'cafetin', nombre: 'Cafetín', categoria: 'Facultad · Piso 1', sala: 'cafetin',
    html: `
      <p>Ocupa toda el ala izquierda del primer piso. Venden <b>menú</b> (entrada y segundo), y junto a la entrada hay una fila de
      <b>microondas</b> para calentar la comida que uno trae.</p>
      <div class="curso">Del curso: las personas son geometrías simples combinadas en una sola malla con colores por vértice
      (<code>vertexColors</code>). Todas se dibujan con una sola llamada.</div>`,
    fuentes: [],
  },
  {
    id: 'willy', nombre: 'Tienda de Willy', categoria: 'Facultad · Piso 1', sala: 'willy',
    html: `
      <p>La <b>tiendita de Willy</b>, un clásico de la Facultad: snacks, gaseosas y golosinas para aguantar hasta la siguiente clase.</p>`,
    fuentes: [],
  },
  {
    id: 'casilleros', nombre: 'Casilleros', categoria: 'Facultad · Piso 1',
    pos: [16, 31], y: 0, altura: 2.3, parada: [12, 31],
    html: `
      <p>El pasillo derecho del primer piso está lleno de <b>casilleros</b> para dejar la mochila, la bata o los materiales.</p>
      <div class="curso">Del curso: toda la pared de casilleros es una caja con una sola textura (un casillero de 1 m × 2 m) que se repite gracias a sus
      coordenadas UV calculadas en metros.</div>`,
    fuentes: [],
  },

  // ---------------------------------------------------------------- sótano
  {
    id: 'labFisica', nombre: 'Laboratorios de Física', categoria: 'Facultad · Sótano', sala: 'labFisica',
    html: `
      <p>En el sótano están los <b>laboratorios de Física</b>. Desde sus inicios la Facultad tuvo laboratorios de Física General, de Física
      Intermedia y Avanzada, de Electrónica y de Semiconductores.</p>
      <ul>
        <li><b>Péndulo simple</b> de L = 1.4 m que oscila con su periodo real, T = 2π√(L/g) ≈ 2.37 s.</li>
        <li><b>Osciloscopios</b> cuya pantalla es un <i>fragment shader</i> que dibuja ondas senoidales.</li>
        <li>Fuentes y multímetros en las mesas de trabajo.</li>
      </ul>`,
    fuentes: [F.gaceta, F.fisica],
  },
  {
    id: 'aulaIngFis', nombre: 'Aulas de Ingeniería Física', categoria: 'Facultad · Sótano', sala: 'aulaIngFis',
    html: `
      <p>En el sótano también se dictan clases de <b>Ingeniería Física</b>, la carrera creada en 1999 (Resolución Rectoral N.° 0598).
      Combina la formación en física con la ingeniería.</p>`,
    fuentes: [F.historia, F.ingfis],
  },

  // ---------------------------------------------------------------- piso 2
  {
    id: 'decanato', nombre: 'Decanato', categoria: 'Facultad · Piso 2', sala: 'decanato',
    html: `
      <p>En el segundo piso están el <b>Decanato</b>, la oficina de Estadística, las direcciones de las cinco escuelas y los servicios higiénicos.</p>
      <ul>
        <li>Posgrado: <b>8 maestrías</b> y doctorados en Física y Química, financiados por PROCIENCIA.</li>
        <li>Equipos: difractómetro de rayos X, espectrómetro de fluorescencia de rayos X y cromatógrafo de gases con espectrómetro de masas (GC-MS).</li>
        <li>Por convenio, tiene acceso al reactor nuclear RP-10 de Huarangal.</li>
      </ul>`,
    fuentes: [F.gaceta],
  },
  {
    id: 'escFisica', nombre: 'Escuela de Física', categoria: 'Facultad · Piso 2', sala: 'escFisica',
    html: `
      <p>Forma profesionales en física teórica y aplicada: estado sólido, física nuclear y de partículas, óptica, láseres y espectroscopía.
      Su página lista <b>34 docentes</b>. Posgrado: maestrías en Física, Física Médica y Energía Nuclear, y doctorado en Física.</p>`,
    fuentes: [F.fisica, F.gaceta],
  },
  {
    id: 'escMate', nombre: 'Escuela de Matemática', categoria: 'Facultad · Piso 2', sala: 'escMate',
    html: `
      <p>Sus seis líneas de investigación son optimización; álgebra, geometría y topología; probabilidad y procesos estocásticos; ecuaciones
      diferenciales y sistemas dinámicos; análisis numérico; y análisis y teoría de números. Su página lista <b>40 docentes</b>.</p>`,
    fuentes: [F.mate],
  },
  {
    id: 'escQuimica', nombre: 'Escuela de Química', categoria: 'Facultad · Piso 2', sala: 'escQuimica',
    html: `
      <p>Áreas: química analítica e instrumentación, orgánica, inorgánica y fisicoquímica. Sus egresados dirigen laboratorios de análisis,
      control de calidad e I+D. La sección de Química empezó en 1969. Su página lista <b>32 docentes</b>.</p>`,
    fuentes: [F.quimica, F.historia],
  },
  {
    id: 'escIngFis', nombre: 'Escuela de Ingeniería Física', categoria: 'Facultad · Piso 2', sala: 'escIngFis',
    html: `<p>Creada el <b>8 de febrero de 1999</b>. Es una de las cinco carreras de la Facultad.</p>`,
    fuentes: [F.historia, F.ingfis],
  },
  {
    id: 'escCC', nombre: 'Escuela de Ciencia de la Computación', categoria: 'Facultad · Piso 2', sala: 'escCC',
    html: `
      <p>Creada el <b>3 de noviembre de 2009</b> (Resolución Rectoral N.° 1481), es la carrera más reciente de la Facultad. Forma profesionales que desarrollan
      técnicas computacionales y diseñan sistemas a partir de fundamentos matemáticos y de algoritmos. Su página lista <b>20 docentes</b>.</p>
      <div class="curso">El curso de Computación Gráfica, para el que se hizo este recorrido, es de esta escuela.</div>`,
    fuentes: [F.cc, F.historia],
  },

  // ---------------------------------------------------------------- piso 3
  {
    id: 'labCC', nombre: 'Laboratorios de CC', categoria: 'Facultad · Piso 3', sala: 'labCC',
    html: `
      <p>En el tercer piso, a la derecha, están los <b>laboratorios de CC 1, 2 y 3</b>. A la izquierda están los laboratorios 4 y 5 y el salón del CEC.</p>
      <p>La pantalla del Lab. 1 muestra una <b>segunda escena 3D en vivo</b>: un cubo que gira con sus ejes. Primero se dibuja en un <code>WebGLRenderTarget</code> y luego se usa como textura.</p>
      <div class="curso">Del curso: los monitores muestran el vertex shader de la semana 11:
      <code>gl_Position = projection * view * model * vec4(position, 1.0)</code>.</div>`,
    fuentes: [F.cc],
  },
  {
    id: 'cec', nombre: 'CEC · Centro de Estudiantes', categoria: 'Facultad · Piso 3', sala: 'cec',
    html: `
      <p>El salón del <b>Centro de Estudiantes de Ciencias (CEC-UNI)</b>, la representación estudiantil de la Facultad: periódico mural, sillones
      y mesa de ping-pong.</p>`,
    fuentes: [F.inicio],
  },

  // ---------------------------------------------------------------- piso 4
  {
    id: 'labQuimica', nombre: 'Laboratorios de Química', categoria: 'Facultad · Piso 4', sala: 'labQuimica',
    html: `
      <p>En el cuarto piso, a la derecha, están los <b>laboratorios de Química</b>: mesones con matraces, una campana extractora y la tabla periódica.</p>
      <div class="curso">Del curso: los matraces son la malla <code>models/matraz.obj</code> (v / vn / f), cargada con <code>OBJLoader</code> como el lector de
      .obj de la semana 10. La tetera es la tetera de Utah que usamos en clase.</div>`,
    fuentes: [F.quimica],
  },
  {
    id: 'aulas', nombre: 'Aulas del piso 4', categoria: 'Facultad · Piso 4', sala: 'aulas',
    html: `
      <p>A la izquierda del cuarto piso están las <b>aulas</b>. En su mayoría se dictan cursos de <b>Matemática</b> y algunos de letras.</p>`,
    fuentes: [],
  },

  // ---------------------------------------------------------------- edificio de la Biblioteca
  {
    id: 'salaProfes', nombre: 'Sala de Profesores', categoria: 'Edificio de la Biblioteca · Piso 1', sala: 'salaProfes',
    html: `
      <p>El edificio blanco junto a la Facultad tiene <b>dos pisos y un sótano</b>. Su frente izquierdo tiene aletas inclinadas, paneles rojos y una mampara de vidrio;
      en el lado derecho está el <b>Centro de Investigación de la Facultad de Ciencias</b>, con su esquina de vidrio.</p>
      <ul>
        <li>En el primer piso, a la izquierda, está la <b>sala de profesores</b>.</li>
        <li>A la derecha hay laboratorios de Química y aulas.</li>
      </ul>`,
    fuentes: [],
  },
  {
    id: 'astronomia', nombre: 'Sala de Astronomía', categoria: 'Edificio de la Biblioteca · Sótano', sala: 'astronomia',
    html: `
      <p>En el sótano hay laboratorios de Física y de Ingeniería Física, y un espacio de <b>astronomía</b>.</p>
      <p>La Facultad tiene además el <b>Observatorio Astronómico OA-UNI</b>, un proyecto con el Instituto Geofísico del Perú. Su telescopio se
      instaló el 9 de enero de 2015 y se usa para fotometría, espectroscopía, polarimetría y exoplanetas, y en las prácticas de los cursos de astronomía.</p>`,
    fuentes: [F.oauni],
  },
  {
    id: 'biblioteca', nombre: 'Biblioteca de la Facultad', categoria: 'Edificio de la Biblioteca · Piso 2', sala: 'biblioteca',
    html: `
      <p>La <b>biblioteca</b> está en el segundo piso, a la izquierda. A la derecha hay aulas y laboratorios de Química y Física.</p>
      <p>En la vitrina está el libro <i>50 años de la Facultad de Ciencias</i> (2010).</p>
      <div class="curso">Del curso: los libros de los estantes son un solo <code>InstancedMesh</code> con una matriz por libro.</div>`,
    fuentes: [F.gaceta],
  },
];

// Recorrido guiado: pasos en orden. 'subir'/'bajar' usan la escalera del edificio indicado.
export const PASOS = [
  { parada: 'puerta5' },
  { parada: 'control' },
  { ir: [-9.2, 57] },
  { ir: [-9.2, 51.2] },
  { ir: [-1, 51.2] },
  { parada: 'fc' },
  { ir: [0, 41.5] },
  { parada: 'hallFC' },
  { parada: 'cafetin' },
  { ir: [3, 31] },
  { parada: 'willy' },
  { parada: 'casilleros' },
  { escalera: 'fc', a: 0 },
  { parada: 'labFisica' },
  { parada: 'aulaIngFis' },
  { escalera: 'fc', a: 2 },
  { parada: 'decanato' },
  { parada: 'escFisica' },
  { parada: 'escMate' },
  { parada: 'escQuimica' },
  { parada: 'escCC' },
  { parada: 'escIngFis' },
  { escalera: 'fc', a: 3 },
  { parada: 'labCC' },
  { parada: 'cec' },
  { escalera: 'fc', a: 4 },
  { parada: 'labQuimica' },
  { parada: 'aulas' },
  { escalera: 'fc', a: 1 },
  { ir: [0, 37] },
  { ir: [0, 44.5] },
  { ir: [46, 44.5] },
  { ir: [46, 36] },
  { parada: 'salaProfes' },
  { escalera: 'bib', a: 0 },
  { parada: 'astronomia' },
  { escalera: 'bib', a: 2 },
  { parada: 'biblioteca' },
  { escalera: 'bib', a: 1 },
  { ir: [46, 36] },
  { ir: [46, 44.5] },
  { ir: [-26, 44.5] },
  { parada: 'parque' },
  { ir: [-50, 44] },
  { ir: [-50, 9] },
  { parada: 'pabellonR' },
  { ir: [-48.75, 2.2] },
  { escalera: 'pr', a: 1 },
  { ir: [-48.5, 1.25] },
  { parada: 'aulaR' },
];
