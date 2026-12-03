// Edificios de varios pisos según el mapeo de la Facultad:
//  - Facultad de Ciencias: sótano + 4 pisos, escalera interior.
//  - Biblioteca de la FC (edificio blanco): sótano + 2 pisos.
//  - Pabellón R: 3 pisos de aulas escalonadas, escalera exterior y galerías.
import * as THREE from 'three';
import { caja, muro, losa, losaHuecos, escalera, huecoEscalera, ESC, letrero, agregarRectMapa, agregarColisionador, geoALote } from './builder.js';
import { persona } from './mobiliario.js';
import { M } from './materiales.js';

// ------------------------------------------------------------------ datos
// La Facultad es un solo edificio: el sótano y los pisos 1 y 2 son un bloque continuo, y los pisos 3 y 4
// se separan en dos torres (izquierda y derecha) con un espacio abierto al medio. Tiene dos escaleras
// interiores: una a la derecha, junto a la entrada, y otra al fondo de la parte izquierda, junto al cafetín
// y a la Tienda de Willy.
const ESC_DER = 'escA', ESC_IZQ = 'escB';
const escaleraSala = (x0, x1, id) => ({ lado: 'n', x0, x1, nombre: 'Escalera', tipo: 'escalera', puertaAncho: 3.4, escId: id });
export const FC = {
  id: 'fc', nombre: 'Facultad de Ciencias',
  x0: -30, x1: 30, z0: 22, z1: 40,
  corr: [29.5, 32.5],
  torres: [
    { id: 'izq', nombre: 'parte izquierda', x0: -30, x1: -8 },
    { id: 'der', nombre: 'parte derecha', x0: 8, x1: 30 },
  ],
  hueco: { x0: -8, x1: 8 }, // espacio abierto entre las torres en los pisos 3 y 4
  escaleras: [
    { id: ESC_DER, nombre: 'Escalera de la entrada (derecha)', cx: 10.5, cz: 24.8 },
    { id: ESC_IZQ, nombre: 'Escalera del fondo (izquierda)', cx: -27.5, cz: 24.8 },
  ],
  entrada: { x: 12, ancho: 3 },
  niveles: [
    { y: -3.5, nombre: 'Sótano' },
    { y: 0, nombre: 'Piso 1' },
    { y: 3.5, nombre: 'Piso 2' },
    { y: 7, nombre: 'Piso 3' },
    { y: 10.5, nombre: 'Piso 4' },
  ],
  nivelesTorre: 3, // desde este índice de nivel el edificio se separa en dos torres
  techo: 14,
  fachada: 'fachadaFC', uvFachada: [8, 7], colorMapa: '#bdb7ab',
  salas: [
    // Sótano: laboratorios de Física (izquierda y centro) y aulas de Ingeniería Física (derecha)
    [
      escaleraSala(-30, -25, ESC_IZQ),
      { lado: 'n', x0: -25, x1: -8, nombre: 'Laboratorio de Física I', tipo: 'labFisica', id: 'labFisica', pendulo: true },
      { lado: 's', x0: -30, x1: -8, nombre: 'Laboratorio de Física II', tipo: 'labFisica', optica: true },
      { lado: 'n', x0: -8, x1: 8, nombre: 'Laboratorio de Física III', tipo: 'labFisica' },
      { lado: 's', x0: -8, x1: 8, nombre: 'Depósito', tipo: 'deposito', puerta: false },
      escaleraSala(8, 13, ESC_DER),
      { lado: 'n', x0: 13, x1: 30, nombre: 'Aula de Ingeniería Física 1', tipo: 'aula', id: 'aulaIngFis', pizarra: 'fisica' },
      { lado: 's', x0: 8, x1: 19, nombre: 'Aula de Ingeniería Física 2', tipo: 'aula', pizarra: 'fisica' },
      { lado: 's', x0: 19, x1: 30, nombre: 'Aula de Ingeniería Física 3', tipo: 'aula', pizarra: 'fisica' },
    ],
    // Piso 1: cafetín y Tienda de Willy (izquierda), portones al medio, entrada y casilleros (derecha)
    [
      escaleraSala(-30, -25, ESC_IZQ),
      { lado: 'n', x0: -25, x1: -8, nombre: 'Cocina y almacén', tipo: 'deposito', puerta: false },
      { lado: 's', x0: -30, x1: -18, nombre: 'Cafetín', tipo: 'cafetin', id: 'cafetin' },
      { lado: 's', x0: -18, x1: -12, nombre: 'Tienda de Willy', tipo: 'tienda', id: 'willy', placa: false, paradaV: -0.8, marcaV: 2.2 },
      { lado: 's', x0: -12, x1: -8, nombre: 'Depósito', tipo: 'deposito', puerta: false },
      { lado: 'n', x0: -8, x1: 8, nombre: 'Almacén', tipo: 'deposito', puerta: false },
      { lado: 's', x0: -8, x1: 0, nombre: 'Depósito (portón)', tipo: 'deposito', puerta: false },
      { lado: 's', x0: 0, x1: 8, nombre: 'Depósito (portón)', tipo: 'deposito', puerta: false },
      escaleraSala(8, 13, ESC_DER),
      { lado: 'n', x0: 13, x1: 30, nombre: 'Depósito', tipo: 'deposito', puerta: false },
      { lado: 's', x0: 8, x1: 16, nombre: 'Hall de entrada', tipo: 'lobby', puertaAncho: 4, placa: false },
      { lado: 's', x0: 16, x1: 30, nombre: 'Depósito', tipo: 'deposito', puerta: false },
    ],
    // Piso 2: decanato, estadística, oficinas y SS.HH. (izquierda); direcciones de escuela (derecha)
    [
      escaleraSala(-30, -25, ESC_IZQ),
      { lado: 'n', x0: -25, x1: -14, nombre: 'Decanato', tipo: 'oficina', id: 'decanato' },
      { lado: 'n', x0: -14, x1: -8, nombre: 'Estadística', tipo: 'oficina' },
      { lado: 's', x0: -30, x1: -25, nombre: 'SS.HH. Varones', tipo: 'bano' },
      { lado: 's', x0: -25, x1: -20, nombre: 'SS.HH. Damas', tipo: 'bano' },
      { lado: 's', x0: -20, x1: -8, nombre: 'Oficinas administrativas', tipo: 'oficina' },
      { lado: 'n', x0: -8, x1: 8, nombre: 'Sala de reuniones', tipo: 'salaProfes' },
      { lado: 's', x0: -8, x1: 8, nombre: 'Secretaría académica', tipo: 'oficina' },
      escaleraSala(8, 13, ESC_DER),
      { lado: 'n', x0: 13, x1: 19, nombre: 'Escuela de Física', tipo: 'oficina', id: 'escFisica' },
      { lado: 'n', x0: 19, x1: 24.5, nombre: 'Escuela de Matemática', tipo: 'oficina', id: 'escMate' },
      { lado: 'n', x0: 24.5, x1: 30, nombre: 'Escuela de Química', tipo: 'oficina', id: 'escQuimica' },
      { lado: 's', x0: 8, x1: 19, nombre: 'Escuela de Ingeniería Física', tipo: 'oficina', id: 'escIngFis' },
      { lado: 's', x0: 19, x1: 30, nombre: 'Escuela de Ciencia de la Computación', tipo: 'oficina', id: 'escCC' },
    ],
    // Piso 3 (dos torres): Labs. de CC 1, 2 y 3 (derecha); Labs. 4 y 5 y salón del CEC (izquierda)
    [
      escaleraSala(-30, -25, ESC_IZQ),
      { lado: 'n', x0: -25, x1: -16.5, nombre: 'Laboratorio de CC 4', tipo: 'labCC' },
      { lado: 'n', x0: -16.5, x1: -8, nombre: 'Laboratorio de CC 5', tipo: 'labCC' },
      { lado: 's', x0: -30, x1: -8, nombre: 'CEC · Centro de Estudiantes de Ciencias', tipo: 'cec', id: 'cec' },
      escaleraSala(8, 13, ESC_DER),
      { lado: 'n', x0: 13, x1: 21.5, nombre: 'Laboratorio de CC 1', tipo: 'labCC', id: 'labCC', proyector: true },
      { lado: 'n', x0: 21.5, x1: 30, nombre: 'Laboratorio de CC 2', tipo: 'labCC' },
      { lado: 's', x0: 8, x1: 30, nombre: 'Laboratorio de CC 3', tipo: 'labCC' },
    ],
    // Piso 4 (dos torres): laboratorios de Química (derecha) y aulas (izquierda)
    [
      escaleraSala(-30, -25, ESC_IZQ),
      { lado: 'n', x0: -25, x1: -16.5, nombre: 'Aula 401', tipo: 'aula', id: 'aulas', pizarra: 'mate' },
      { lado: 'n', x0: -16.5, x1: -8, nombre: 'Aula 402', tipo: 'aula', pizarra: 'mate' },
      { lado: 's', x0: -30, x1: -19, nombre: 'Aula 403', tipo: 'aula', pizarra: 'mate' },
      { lado: 's', x0: -19, x1: -8, nombre: 'Aula 404', tipo: 'aula', pizarra: 'letras' },
      escaleraSala(8, 13, ESC_DER),
      { lado: 'n', x0: 13, x1: 21.5, nombre: 'Laboratorio de Química 1', tipo: 'labQuimica', id: 'labQuimica', tetera: true },
      { lado: 'n', x0: 21.5, x1: 30, nombre: 'Laboratorio de Química 2', tipo: 'labQuimica' },
      { lado: 's', x0: 8, x1: 30, nombre: 'Laboratorio de Química 3', tipo: 'labQuimica' },
    ],
  ],
};

export const BIB = {
  id: 'bib', nombre: 'Edificio de la Biblioteca',
  x0: 38, x1: 66, z0: 24, z1: 40,
  hall: [49, 55], corr: [30.5, 33],
  esc: { cx: 52, cz: 26.8 },
  niveles: [
    { y: -3.5, nombre: 'Sótano' },
    { y: 0, nombre: 'Piso 1' },
    { y: 3.5, nombre: 'Piso 2' },
  ],
  techo: 7,
  fachada: 'fachadaBib', uvFachada: [4, 4], colorMapa: '#f1f1ee',
  entrada: { x: 52, ancho: 3 },
  salas: [
    [
      { lado: 'n', x0: 38, x1: 49, nombre: 'Laboratorio de Ingeniería Física', tipo: 'labFisica', optica: true },
      { lado: 's', x0: 38, x1: 49, nombre: 'Laboratorio de Física', tipo: 'labFisica' },
      { lado: 'n', x0: 55, x1: 66, nombre: 'Sala de Astronomía', tipo: 'astronomia', id: 'astronomia' },
      { lado: 's', x0: 55, x1: 66, nombre: 'Laboratorio de Física', tipo: 'labFisica' },
    ],
    [
      { lado: 'ns', x0: 38, x1: 49, nombre: 'Sala de Profesores', tipo: 'salaProfes', id: 'salaProfes' },
      { lado: 'n', x0: 55, x1: 66, nombre: 'Laboratorio de Química', tipo: 'labQuimica' },
      { lado: 's', x0: 55, x1: 66, nombre: 'Aula B-101', tipo: 'aula', pizarra: 'quimica' },
    ],
    [
      { lado: 'ns', x0: 38, x1: 49, nombre: 'Biblioteca de la Facultad', tipo: 'biblioteca', id: 'biblioteca' },
      { lado: 'n', x0: 55, x1: 66, nombre: 'Laboratorio de Química y Física', tipo: 'labQuimica' },
      { lado: 's', x0: 55, x1: 66, nombre: 'Aula B-201', tipo: 'aula', pizarra: 'fisica' },
    ],
  ],
};

export const PR = {
  id: 'pr', nombre: 'Pabellón R',
  x0: -80, x1: -50, z0: -14, z1: 0,
  galeria: 2.5,
  esc: { cx: -48, cz: -1.1 },
  niveles: [
    { y: 0, nombre: 'Piso 1' },
    { y: 4, nombre: 'Piso 2' },
    { y: 8, nombre: 'Piso 3' },
  ],
  techo: 12,
  colorMapa: '#cdb59b',
};

export const EDIFICIOS = [FC, BIB, PR];

// Todas las salas con su rectángulo absoluto (para zonas, minimapa y muebles)
export const SALAS = [];

// ------------------------------------------------------------------ marco local de una sala
// u: a lo ancho (de izquierda a derecha mirando desde la puerta), v: profundidad desde la puerta.
function marcoSala(s) {
  let o, U, V, W, D;
  if (s.puertaLado === 'z+') { // puerta en el muro sur de la sala, se entra mirando al norte
    o = [s.x0, s.z1]; U = [1, 0]; V = [0, -1]; W = s.x1 - s.x0; D = s.z1 - s.z0;
  } else if (s.puertaLado === 'z-') { // puerta en el muro norte, se entra mirando al sur
    o = [s.x1, s.z0]; U = [-1, 0]; V = [0, 1]; W = s.x1 - s.x0; D = s.z1 - s.z0;
  } else if (s.puertaLado === 'x+') { // abierta hacia el este, se entra mirando al oeste
    o = [s.x1, s.z1]; U = [0, -1]; V = [-1, 0]; W = s.z1 - s.z0; D = s.x1 - s.x0;
  } else { // 'x-': abierta hacia el oeste, se entra mirando al este
    o = [s.x0, s.z0]; U = [0, 1]; V = [1, 0]; W = s.z1 - s.z0; D = s.x1 - s.x0;
  }
  const aMundo = (u, v) => [o[0] + U[0] * u + V[0] * v, o[1] + U[1] * u + V[1] * v];
  // rotación Y para que un plano (normal +z) mire hacia la puerta (-V)
  const rotHaciaPuerta = Math.atan2(-V[0], -V[1]);
  return { W, D, aMundo, rotHaciaPuerta, U, V };
}

// ------------------------------------------------------------------ edificio con pasillo central
// Salas, pasillo y muros interiores de un nivel. alas: tramos [x0, x1] con pasillo central;
// hall: [h0, h1] si hay un hall entre las alas (para abrir las salas "ns" hacia él).
function generarSalas(padre, E, i, y, alto, alas, hall) {
  const [h0, h1] = hall ?? [NaN, NaN];
  const [c0, c1] = E.corr;
  const izq = (a, b) => (hall ? a < h0 : b <= (E.x0 + E.x1) / 2);
  const alaId = () => undefined;
  const salas = E.salas[i];
  const muros = new Map();
  const agregarMuro = (eje, fijo, a, b, huecos = []) => {
    const k = `${eje}|${fijo.toFixed(2)}|${Math.min(a, b).toFixed(2)}|${Math.max(a, b).toFixed(2)}`;
    if (!muros.has(k)) muros.set(k, { eje, fijo, a, b, huecos });
    else muros.get(k).huecos.push(...huecos);
  };
  for (const ala of alas) {
    const [a, b] = ala;
    const deAla = salas.filter((s) => s.x0 >= a - 0.01 && s.x1 <= b + 0.01);
    const ns = deAla.filter((s) => s.lado === 'ns').map((s) => [s.x0, s.x1]).sort((p, q) => p[0] - q[0]);
    // tramos de pasillo (el ala menos las salas abiertas)
    const tramos = [];
    let cur = a;
    for (const [p, q] of ns) { if (p > cur) tramos.push([cur, p]); cur = Math.max(cur, q); }
    if (cur < b) tramos.push([cur, b]);
    for (const [p, q] of tramos) {
      const puertasN = deAla.filter((s) => s.lado === 'n' && s.puerta !== false && (s.x0 + s.x1) / 2 > p && (s.x0 + s.x1) / 2 < q).map((s) => [(s.x0 + s.x1) / 2, s.puertaAncho ?? 1.3, y, y + (s.puertaAncho ? 2.6 : 2.3)]);
      const puertasS = deAla.filter((s) => s.lado === 's' && s.puerta !== false && (s.x0 + s.x1) / 2 > p && (s.x0 + s.x1) / 2 < q).map((s) => [(s.x0 + s.x1) / 2, s.puertaAncho ?? 1.3, y, y + (s.puertaAncho ? 2.6 : 2.3)]);
      agregarMuro('x', c0, p, q, puertasN);
      agregarMuro('x', c1, p, q, puertasS);
    }
    for (const s of deAla) {
      const [za, zb] = s.lado === 'n' ? [E.z0, c0] : s.lado === 's' ? [c1, E.z1] : [E.z0, E.z1];
      for (const x of [s.x0, s.x1]) {
        if (Math.abs(x - E.x0) < 0.01 || Math.abs(x - E.x1) < 0.01) continue;
        if (!hall && (Math.abs(x - a) < 0.01 || Math.abs(x - b) < 0.01)) continue; // extremos del ala: muro exterior
        const haciaHall = Math.abs(x - h0) < 0.01 || Math.abs(x - h1) < 0.01;
        const hs = s.lado === 'ns' && haciaHall ? [[(c0 + c1) / 2, c1 - c0 + 3, y, y + 2.7]] : [];
        agregarMuro('z', x, za, zb, hs);
      }
    }
    // pasillos y salas para el minimapa y las zonas
    for (const [p, q] of tramos) SALAS.push({ edificio: E.id, nivel: i, y, nombre: 'Pasillo', tipo: 'pasillo', x0: p, x1: q, z0: c0, z1: c1 });
    for (const s of deAla) {
      const [za, zb] = s.lado === 'n' ? [E.z0, c0] : s.lado === 's' ? [c1, E.z1] : [E.z0, E.z1];
      const puertaLado = s.lado === 'n' ? 'z+' : s.lado === 's' ? 'z-' : izq(a, b) ? 'x+' : 'x-';
      const sala = { ...s, edificio: E.id, ala: alaId(a, b), nivel: i, y, alto, x0: s.x0, x1: s.x1, z0: za, z1: zb, puertaLado };
      sala.marco = marcoSala(sala);
      // en las salas abiertas, la "puerta" es la abertura hacia el hall, a la altura del pasillo
      sala.puertaU = s.lado === 'ns' ? (puertaLado === 'x+' ? E.z1 - (c0 + c1) / 2 : (c0 + c1) / 2 - E.z0) : sala.marco.W / 2;
      SALAS.push(sala);
      // placa con el nombre sobre la puerta
      if (s.puerta !== false && s.placa !== false) {
        const cx = (s.x0 + s.x1) / 2;
        const op = { ancho: 768, alto: 128, tam: 64, fondo: '#2b2b30', borde: '#ffcf5a' };
        const yp = s.puertaAncho ? y + 2.9 : y + 2.62;
        if (s.lado === 'n') letrero(padre, [s.nombre], cx, yp, c0 + 0.14, 2.6, 0.42, 0, op);
        else if (s.lado === 's') letrero(padre, [s.nombre], cx, yp, c1 - 0.14, 2.6, 0.42, Math.PI, op);
        else {
          const xh = izq(a, b) ? h0 + 0.14 : h1 - 0.14;
          letrero(padre, [s.nombre], xh, y + 2.95, (c0 + c1) / 2, 3.4, 0.5, izq(a, b) ? Math.PI / 2 : -Math.PI / 2, op);
        }
      }
    }
  }
  for (const m of muros.values()) muro(padre, m.eje, m.fijo, m.a, m.b, y, y + alto, M.pintura, { grosor: 0.2, huecos: m.huecos });
}

function construirBloque(padre, E) {
  const yBase = E.niveles[0].y;
  const fach = M[E.fachada];
  const [h0, h1] = E.hall;
  const [c0, c1] = E.corr;
  const ext = (cara) => {
    const a = [M.pintura, M.pintura, M.pintura, M.pintura, M.pintura, M.pintura];
    a[cara] = fach;
    return a;
  };
  // muros exteriores, del sótano al techo (la fachada solo se ve sobre el suelo)
  muro(padre, 'x', E.z1, E.x0, E.x1, yBase, E.techo + 0.6, ext(4), { uv: E.uvFachada, huecos: [[E.entrada.x, E.entrada.ancho, 0, 3]] });
  muro(padre, 'x', E.z0, E.x0, E.x1, yBase, E.techo + 0.6, ext(5), { uv: E.uvFachada });
  muro(padre, 'z', E.x0, E.z0, E.z1, yBase, E.techo + 0.6, ext(1), { uv: E.uvFachada });
  muro(padre, 'z', E.x1, E.z0, E.z1, yBase, E.techo + 0.6, ext(0), { uv: E.uvFachada });
  // techo
  caja(padre, E.x0 - 0.2, E.x1 + 0.2, E.techo, E.techo + 0.3, E.z0 - 0.2, E.z1 + 0.2, [M.techo, M.techo, M.techo, M.cielorraso, M.techo, M.techo], {});
  agregarRectMapa(E.x0, E.x1, E.z0, E.z1, E.colorMapa, E.nombre === 'Facultad de Ciencias' ? 'FC' : 'Biblioteca');
  // terreno excavado: el sótano no tiene pasto encima
  const hueco = huecoEscalera(E.esc.cx, E.esc.cz);
  const ys = E.niveles.map((n) => n.y);

  E.niveles.forEach((nivel, i) => {
    const y = nivel.y;
    const ySig = i + 1 < ys.length ? ys[i + 1] : E.techo;
    const alto = ySig - 0.25 - y; // altura libre
    // losa del piso (el primer nivel no tiene hueco de escalera)
    losa(padre, E.x0, E.x1, E.z0, E.z1, y, i === 0 ? M.losaGris : M.losa, { hueco: i === 0 ? null : hueco });
    generarSalas(padre, E, i, y, alto, [[E.x0, h0], [h1, E.x1]], E.hall);
    SALAS.push({ edificio: E.id, nivel: i, y, nombre: 'Hall y escalera', tipo: 'hall', x0: h0, x1: h1, z0: E.z0, z1: E.z1 });
    // fluorescentes del pasillo
    for (let x = E.x0 + 3; x < E.x1 - 1; x += 6)
      caja(padre, x - 0.6, x + 0.6, y + alto - 0.03, y + alto - 0.01, (c0 + c1) / 2 - 0.15, (c0 + c1) / 2 + 0.15, M.luzTecho, {});
    // letrero del piso frente a la escalera
    const n = nivel.nombre.toUpperCase();
    letrero(padre, [n, E.nombre.toUpperCase()], E.esc.cx, y + 2.85, hueco[3] + 1.45, 2.6, 0.62, 0, { ancho: 768, alto: 184, tam: 86, subtam: 34, fondo: '#7a1f2b' });
  });

  // escalera interior
  escalera(padre, E.esc.cx, E.esc.cz, ys, { matPeldano: M.peldano, matMuro: M.pintura, matBaranda: M.pintura }, { baseMuros: yBase, topeMuros: E.techo });

  // gradas y alero de la entrada
  const ex = E.entrada.x;
  caja(padre, ex - 3, ex + 3, 3.3, 3.55, E.z1, E.z1 + 2.4, M.concreto, {});
  caja(padre, ex - 2.9, ex - 2.7, 0, 3.3, E.z1 + 2.1, E.z1 + 2.3, M.metalOscuro, { colision: true });
  caja(padre, ex + 2.7, ex + 2.9, 0, 3.3, E.z1 + 2.1, E.z1 + 2.3, M.metalOscuro, { colision: true });
}

// ------------------------------------------------------------------ Facultad
export function huecosTerrenoFC() {
  const E = FC;
  return { pol: [[[E.x0, E.z0], [E.x1, E.z0], [E.x1, E.z1], [E.x0, E.z1]]], rects: [[E.x0, E.x1, E.z0, E.z1]] };
}

function construirFC(padre) {
  const E = FC;
  const ys = E.niveles.map((n) => n.y);
  const yBase = ys[0];
  const yT = ys[E.nivelesTorre];          // piso desde el que se separan las torres
  const fach = M[E.fachada];
  const [c0, c1] = E.corr;
  const zc = (c0 + c1) / 2;
  const H = E.hueco;
  const ext = (cara, f = fach) => {
    const a = [M.pintura, M.pintura, M.pintura, M.pintura, M.pintura, M.pintura];
    a[cara] = f;
    return a;
  };
  const tope = E.techo + 0.6;
  // fachadas sur y norte: torres completas y la parte central solo hasta el piso 2 (con parapeto)
  const huecosSur = [[E.entrada.x, E.entrada.ancho, 0, 3], [-24, 8, 0, 2.6]]; // entrada y abertura del cafetín a su terraza
  for (const [z, cara] of [[E.z1, 4], [E.z0, 5]]) {
    const hs = cara === 4 ? huecosSur : [];
    muro(padre, 'x', z, E.x0, H.x0, yBase, tope, ext(cara), { uv: E.uvFachada, huecos: hs.filter(([c]) => c < H.x0) });
    muro(padre, 'x', z, H.x0, H.x1, yBase, yT + 0.6, ext(cara, M.fachadaPatioFC), { uv: [8, 7] });
    muro(padre, 'x', z, H.x1, E.x1, yBase, tope, ext(cara), { uv: E.uvFachada, huecos: hs.filter(([c]) => c > H.x1) });
  }
  muro(padre, 'z', E.x0, E.z0, E.z1, yBase, tope, ext(1), { uv: E.uvFachada });
  muro(padre, 'z', E.x1, E.z0, E.z1, yBase, tope, ext(0), { uv: E.uvFachada });
  // caras de las torres hacia el espacio abierto (pisos 3 y 4): concreto blanco y ladrillo, como en las fotos
  muro(padre, 'z', H.x0, E.z0, E.z1, yT, tope, ext(0, M.fachadaPatioFC), { uv: [8, 7] });
  muro(padre, 'z', H.x1, E.z0, E.z1, yT, tope, ext(1, M.fachadaPatioFC), { uv: [8, 7] });
  // techos de las torres y techo-azotea de la parte central
  for (const T of E.torres) {
    caja(padre, T.x0 - 0.2, T.x1 + 0.2, E.techo, E.techo + 0.3, E.z0 - 0.2, E.z1 + 0.2, [M.concretoBlanco, M.concretoBlanco, M.techo, M.cielorraso, M.concretoBlanco, M.concretoBlanco], {});
    caja(padre, T.x0 < 0 ? T.x0 + 6 : T.x1 - 9, T.x0 < 0 ? T.x0 + 9 : T.x1 - 6, E.techo + 0.3, E.techo + 2.4, 27, 30, M.ladrillo, {}); // volumen de ladrillo
    agregarRectMapa(T.x0, T.x1, E.z0, E.z1, E.colorMapa, T.x0 < 0 ? 'FC' : 'FC');
  }
  agregarRectMapa(H.x0, H.x1, E.z0, E.z1, '#d9cfc2', null);

  // escaleras interiores (sótano → piso 4)
  const huecos = E.escaleras.map((q) => huecoEscalera(q.cx, q.cz));
  for (const q of E.escaleras)
    escalera(padre, q.cx, q.cz, ys, { matPeldano: M.peldano, matMuro: M.pintura, matBaranda: M.pintura }, { baseMuros: yBase, topeMuros: E.techo });

  ys.forEach((y, i) => {
    const ySig = i + 1 < ys.length ? ys[i + 1] : E.techo;
    const alto = ySig - 0.25 - y;
    const torres = i >= E.nivelesTorre;
    const mat = i === 0 ? M.losaGris : M.losa;
    if (!torres) {
      losaHuecos(padre, E.x0, E.x1, E.z0, E.z1, y, mat, i === 0 ? [] : huecos);
      generarSalas(padre, E, i, y, alto, [[E.x0, E.x1]], null);
    } else {
      // azotea de la parte central (techo del piso 2), no caminable
      if (i === E.nivelesTorre) caja(padre, H.x0, H.x1, y - 0.25, y, E.z0, E.z1, [M.cielorraso, M.cielorraso, M.techo, M.cielorraso, M.cielorraso, M.cielorraso], {});
      for (const T of E.torres) losaHuecos(padre, T.x0, T.x1, E.z0, E.z1, y, mat, huecos.filter((h) => h[0] > T.x0 && h[1] < T.x1));
      generarSalas(padre, E, i, y, alto, E.torres.map((T) => [T.x0, T.x1]), null);
    }
    // fluorescentes del pasillo
    for (let x = E.x0 + 3; x < E.x1 - 1; x += 6) {
      if (torres && x > H.x0 - 0.7 && x < H.x1 + 0.7) continue;
      caja(padre, x - 0.6, x + 0.6, y + alto - 0.03, y + alto - 0.01, zc - 0.15, zc + 0.15, M.luzTecho, {});
    }
    // letrero del piso en cada escalera
    for (const q of E.escaleras)
      letrero(padre, [E.niveles[i].nombre.toUpperCase()], q.cx, y + 2.85, q.cz + ESC.tramo / 2 + 1.45, 2.0, 0.45, 0, { ancho: 512, alto: 116, tam: 80, fondo: '#7a1f2b', borde: null });
  });

  // alero de la entrada (derecha)
  const ex = E.entrada.x;
  caja(padre, ex - 3, ex + 3, 3.3, 3.55, E.z1, E.z1 + 2.4, M.concretoBlanco, {});
  caja(padre, ex - 2.9, ex - 2.7, 0, 3.3, E.z1 + 2.1, E.z1 + 2.3, M.concretoBlanco, { colision: true });
  caja(padre, ex + 2.7, ex + 2.9, 0, 3.3, E.z1 + 2.1, E.z1 + 2.3, M.concretoBlanco, { colision: true });
  letrero(padre, ['FACULTAD DE CIENCIAS'], ex, 3.42, E.z1 + 2.42, 5.6, 0.22, 0, { ancho: 1400, alto: 56, tam: 44, fondo: '#eceae4', borde: null, color: '#7a1f2b' });
  letrero(padre, ['DIRECTORIO', 'Piso 4 · Der.: Labs. de Química · Izq.: Aulas', 'Piso 3 · Der.: Labs. de CC 1–3 · Izq.: Labs. 4–5, CEC', 'Piso 2 · Izq.: Decanato, SS.HH. · Der.: Escuelas', 'Piso 1 · Izq.: Cafetín, Tienda de Willy · Der.: Entrada', 'Sótano · Labs. de Física · Der.: Ing. Física'],
    E.entrada.x - 3.87, 1.75, 36.4, 2.6, 1.7, Math.PI / 2, { ancho: 1024, alto: 670, fondo: '#2b2b30', borde: '#ffcf5a', tam: 84, subtam: 40 });

  // portones grises de la parte central (piso 1, fachada sur), como en la foto
  for (const xc of [-4, 4]) {
    const g = new THREE.PlaneGeometry(3.6, 2.8);
    g.translate(xc, 1.4, E.z1 + 0.14);
    geoALote(g, M.porton);
  }

  // terraza del cafetín (frente de la parte izquierda): muro bajo de ladrillo, toldo a rayas y mesas
  const T0 = { x0: -29.5, x1: -18.5, z0: E.z1 + 0.13, z1: 43.4 };
  losa(padre, T0.x0, T0.x1, T0.z0, T0.z1, 0.06, M.losaRoja, { espesor: 0.06 });
  caja(padre, T0.x0, T0.x1, 0, 0.9, T0.z1, T0.z1 + 0.22, M.ladrillo, { colision: true });
  caja(padre, T0.x0 - 0.22, T0.x0, 0, 0.9, T0.z0, T0.z1 + 0.22, M.ladrillo, { colision: true });
  caja(padre, T0.x1, T0.x1 + 0.22, 0, 0.9, T0.z0, 41.6, M.ladrillo, { colision: true }); // entrada lateral por el este
  for (const x of [T0.x0 + 0.1, T0.x1 - 0.1]) caja(padre, x - 0.05, x + 0.05, 0.9, 2.45, T0.z1 + 0.05, T0.z1 + 0.15, M.metalOscuro, {});
  const fondoT = T0.z1 - T0.z0 + 0.3, caida = 0.5;
  const toldo = new THREE.BoxGeometry(T0.x1 - T0.x0 + 0.6, 0.04, fondoT);
  toldo.rotateX(Math.atan2(caida, fondoT));
  toldo.translate((T0.x0 + T0.x1) / 2, 2.8, (T0.z0 + T0.z1) / 2 + 0.1);
  geoALote(toldo, M.toldo);
  caja(padre, T0.x0 - 0.3, T0.x1 + 0.3, 2.25, 2.58, T0.z1 + 0.25, T0.z1 + 0.3, M.toldo, { uvLocal: true });
  for (const x of [-26.5, -21.5]) {
    const z = 41.8;
    caja(padre, x - 0.5, x + 0.5, 0.78, 0.82, z - 0.45, z + 0.45, M.granate, {});
    caja(padre, x - 0.05, x + 0.05, 0.06, 0.78, z - 0.05, z + 0.05, M.metalOscuro, {});
    agregarColisionador(x - 0.55, x + 0.55, z - 0.5, z + 0.5, 0, 0.85);
    persona(x - 0.85, 0.06, z, Math.PI / 2, 'sentado');
    persona(x + 0.85, 0.06, z, -Math.PI / 2, 'sentado');
  }

  // pileta octogonal frente al cafetín, con adoquines y jardineras de flores moradas
  const [fx, fz] = [-24, 50];
  const g = new THREE.PlaneGeometry(10, 9);
  g.rotateX(-Math.PI / 2);
  g.translate(fx, 0.032, fz);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let k = 0; k < pos.count; k++) uv.setXY(k, pos.getX(k) / 2.5, -pos.getZ(k) / 2.5);
  geoALote(g, M.adoquin);
  const borde = new THREE.CylinderGeometry(1.55, 1.55, 0.55, 8, 1, true);
  borde.translate(fx, 0.275, fz);
  geoALote(borde, M.concretoBlanco);
  const bordeIn = new THREE.CylinderGeometry(1.4, 1.4, 0.5, 8, 1, true);
  bordeIn.scale(-1, 1, 1);
  bordeIn.translate(fx, 0.25, fz);
  geoALote(bordeIn, M.agua);
  const corona = new THREE.RingGeometry(1.38, 1.57, 8, 1, Math.PI / 2);
  corona.rotateX(-Math.PI / 2);
  corona.translate(fx, 0.551, fz);
  geoALote(corona, M.concretoBlanco);
  geoALote(new THREE.CylinderGeometry(1.4, 1.4, 0.04, 8).translate(fx, 0.12, fz), M.agua);
  agregarColisionador(fx - 1.5, fx + 1.5, fz - 1.5, fz + 1.5, 0, 0.6);
  for (const [x0, x1] of [[-28.8, -26.6], [-21.4, -19.2]]) {
    caja(padre, x0, x1, 0, 0.45, 46.2, 53.8, M.concretoBlanco, { colision: true });
    for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.7) for (let z = 46.5; z < 53.6; z += 0.7)
      geoALote(new THREE.IcosahedronGeometry(0.36, 0).translate(x, 0.65, z), (Math.round((x + z) * 10) % 3) ? M.planta : M.floresMoradas);
  }
  agregarRectMapa(fx - 5, fx + 5, fz - 4.5, fz + 4.5, '#b9b3a6', null, 'camino');
}

// ------------------------------------------------------------------ Pabellón R
function construirPabellonR(padre) {
  const E = PR;
  const fach = M.fachadaR;
  const ys = E.niveles.map((n) => n.y);
  const aulas = [[-80, -65], [-65, -50]];
  const zg = E.z1 + E.galeria; // borde exterior de la galería
  const ext = (cara) => {
    const a = [M.pinturaCrema, M.pinturaCrema, M.concretoBlanco, M.concretoBlanco, M.pinturaCrema, M.pinturaCrema];
    a[cara] = fach;
    return a;
  };
  // muros exteriores norte, oeste y este
  muro(padre, 'x', E.z0, E.x0, E.x1, 0, E.techo + 0.6, ext(5), { uv: [8, 8] });
  muro(padre, 'z', E.x0, E.z0, E.z1, 0, E.techo + 0.6, ext(1), { uv: [8, 8] });
  muro(padre, 'z', E.x1, E.z0, E.z1, 0, E.techo + 0.6, ext(0), { uv: [8, 8] });
  agregarRectMapa(E.x0, E.x1, E.z0, zg, E.colorMapa, 'Pab. R');
  // techo (cubre también la galería)
  caja(padre, E.x0 - 0.3, E.x1 + 0.3, E.techo, E.techo + 0.35, E.z0 - 0.3, zg + 0.3, [M.concretoBlanco, M.concretoBlanco, M.techo, M.concretoBlanco, M.concretoBlanco, M.concretoBlanco], {});
  // volumen de ladrillo sobre el techo (como el de las fotos)
  caja(padre, -70, -67, E.techo + 0.35, E.techo + 2.6, -9, -6, M.ladrillo, {});

  ys.forEach((y, i) => {
    const ySig = i + 1 < ys.length ? ys[i + 1] : E.techo;
    const alto = ySig - 0.3 - y;
    // losa de las aulas y de la galería
    if (i > 0) {
      losa(padre, E.x0, E.x1, E.z0, E.z1, y, M.losa, { espesor: 0.3 });
      losa(padre, E.x0, E.x1 + 0.0, E.z1, zg, y, M.losaRoja, { espesor: 0.35 });
      // tramo de galería que llega a la escalera
      losa(padre, E.x1, E.esc.cx + 1.5, ESC.tramo / 2 + E.esc.cz, zg, y, M.losaRoja, { espesor: 0.3 });
      // baranda de la galería
      // parapetos macizos de concreto blanco (según fotos)
      caja(padre, E.x0, E.esc.cx + 1.65, y - 0.35, y + 1.0, zg - 0.15, zg, M.concretoBlanco, { colision: true });
      caja(padre, E.x0 - 0.15, E.x0, y - 0.35, y + 1.0, E.z1, zg, M.concretoBlanco, { colision: true });
      caja(padre, E.esc.cx + 1.5, E.esc.cx + 1.65, y - 0.35, y + 1.0, E.esc.cz + ESC.tramo / 2, zg, M.concretoBlanco, { colision: true });
    } else {
      losa(padre, E.x0, E.x1, E.z0, E.z1, 0.02, M.losa, { espesor: 0.02 });
      losa(padre, E.x0, E.esc.cx + 1.5, E.z1, zg, 0.03, M.losaRoja, { espesor: 0.03 });
    }
    // columnas de la galería
    for (let x = E.x0; x <= E.x1 + 0.1; x += 7.5) caja(padre, x - 0.22, x + 0.22, y, ySig, zg - 0.5, zg - 0.06, M.concretoBlanco, { colision: true });
    // muro sur (hacia la galería) con una puerta por aula, cerca del frente (este)
    const puertas = aulas.map(([a, b]) => [b - 1.6, 1.5, y, y + 2.5]);
    muro(padre, 'x', E.z1, E.x0, E.x1, y, ySig, ext(4), { uv: [8, 8], huecos: puertas });
    // muro entre aulas
    muro(padre, 'z', -65, E.z0, E.z1, y, y + alto, M.pinturaCrema, { grosor: 0.25 });
    if (i === ys.length - 1) caja(padre, E.x0, E.x1, y + alto, ySig, E.z0, E.z1, M.cielorraso, {});
    aulas.forEach(([a, b], k) => {
      const nombre = `Aula R-${i + 1}0${k + 1}`;
      letrero(padre, [nombre], b - 1.6, y + 2.85, E.z1 + 0.14, 1.9, 0.42, 0, { ancho: 512, alto: 112, tam: 64, fondo: '#2b2b30', borde: '#ffcf5a' });
      SALAS.push({ edificio: 'pr', nivel: i, y, nombre, tipo: 'aulaEscalonada', x0: a, x1: b, z0: E.z0, z1: E.z1, id: i === 1 && k === 1 ? 'aulaR' : undefined, alto });
    });
    SALAS.push({ edificio: 'pr', nivel: i, y, nombre: 'Galería', tipo: 'pasillo', x0: E.x0, x1: E.esc.cx + 1.5, z0: E.z1, z1: zg });
  });
  // escalera exterior
  escalera(padre, E.esc.cx, E.esc.cz, ys, { matPeldano: M.concretoBlanco, matMuro: M.concretoBlanco, matBaranda: M.concretoBlanco }, { baseMuros: 0, topeMuros: E.techo - 2, exterior: true });
  letrero(padre, ['PABELLÓN R'], -65, 10.2, zg + 0.02, 8, 1.2, 0, { ancho: 1024, alto: 160, tam: 110, fondo: '#7a1f2b' });
}

// ------------------------------------------------------------------ detalles de fachada (según fotos)
// Facultad: concreto a la vista, ventanas corridas, paneles rojizos y aleros horizontales en cada piso.
function decoFC(padre) {
  const E = FC;
  // aleros que marcan cada piso (caras norte y sur)
  for (const y of [3.5, 7, 10.5]) {
    const tramos = y < 7 ? [[E.x0, E.x1]] : E.torres.map((T) => [T.x0, T.x1]);
    for (const [a, b] of tramos) {
      caja(padre, a - 0.35, b + 0.35, y - 0.08, y + 0.22, E.z1, E.z1 + 0.45, M.concretoFC, {});
      caja(padre, a - 0.35, b + 0.35, y - 0.08, y + 0.22, E.z0 - 0.45, E.z0, M.concretoFC, {});
    }
  }
  // paneles de ladrillo caravista
  for (const x of [-12, 19, 26]) caja(padre, x - 0.8, x + 0.8, 0.25, 3.15, E.z1 + 0.12, E.z1 + 0.26, M.ladrillo, {});
  for (const x of [-26, -19, -12, 12, 19, 26]) caja(padre, x - 0.8, x + 0.8, 7.3, 10.3, E.z1 + 0.12, E.z1 + 0.26, M.ladrillo, {});
  for (const z of [26, 36]) {
    caja(padre, E.x0 - 0.26, E.x0 - 0.12, 0.25, 3.15, z - 0.8, z + 0.8, M.ladrillo, {});
    caja(padre, E.x1 + 0.12, E.x1 + 0.26, 0.25, 3.15, z - 0.8, z + 0.8, M.ladrillo, {});
  }
}

// Biblioteca: a la izquierda, aletas inclinadas, paneles rojos y mampara de vidrio;
// a la derecha, el Centro de Investigación con su esquina de vidrio y letras grises.
function decoBIB(padre) {
  const E = BIB;
  const zf = E.z1 + 0.13; // cara exterior del muro sur
  const X = (x) => x + E.x0 - 32; // coordenadas relativas al borde oeste del edificio
  // aletas inclinadas
  for (let i = 0; i < 4; i++) {
    const x = X(33.4) + i * 1.85;
    const g = new THREE.BoxGeometry(0.75, 7.7, 1.6);
    g.rotateZ(0.17);
    g.translate(x, 3.6, zf + 0.8);
    geoALote(g, M.blancoMate);
    agregarColisionador(x - 0.75, x + 0.75, zf, zf + 1.6, 0, 7);
  }
  // zócalo rojo y mampara de vidrio sobre él
  caja(padre, X(39.6), X(44.4), 0, 2.7, zf, zf + 0.15, M.rojoPanel, { colision: true });
  caja(padre, X(39.6), X(44.4), 2.7, 6.9, zf, zf + 0.1, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, X(39.4), X(44.6), 2.6, 2.75, zf, zf + 1.0, M.blancoMate, {}); // losa del balcón
  caja(padre, X(39.4), X(44.6), 2.75, 3.75, zf + 0.95, zf + 1.0, M.galvanizado, {}); // baranda
  // vidrio sobre la entrada
  caja(padre, X(44.4), X(47.6), 3.0, 6.9, zf, zf + 0.08, M.mampara, { uv: [2.4, 3.5] });
  // paneles rojos en la fachada oeste
  for (const z of [27.5, 34]) caja(padre, E.x0 - 0.25, E.x0 - 0.12, 3.6, 6.2, z - 1.8, z + 1.8, M.rojoPanel, {});
  caja(padre, E.x0 - 0.25, E.x0 - 0.12, 0, 2.2, 36, 40, M.rojoPanel, {});
  // esquina de vidrio del Centro de Investigación (sudeste)
  caja(padre, X(55.4), E.x1 + 0.24, 0, 6.9, zf, zf + 0.12, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, E.x1 + 0.12, E.x1 + 0.24, 0, 6.9, 33.4, zf, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, X(55.2), E.x1 + 0.3, 6.9, 7.35, zf - 0.2, zf + 0.35, M.blancoMate, {});
  letrero(padre, ['Centro de Investigación', 'de la Facultad de Ciencias'], X(51.2), 4.6, zf + 0.06, 6.4, 1.4, 0, { ancho: 1280, alto: 280, tam: 92, subtam: 92, fondo: null, borde: null, color: '#5f6366' });
  letrero(padre, ['BIBLIOTECA · FACULTAD DE CIENCIAS'], E.entrada.x, 3.43, zf + 2.42, 5.6, 0.22, 0, { ancho: 1400, alto: 56, tam: 44, fondo: '#d9d9d6', borde: null, color: '#5f6366' });
}

export function construirEdificios(padre) {
  construirFC(padre);
  construirBloque(padre, BIB);
  construirPabellonR(padre);
  decoFC(padre);
  decoBIB(padre);
}

// Utilidad: en qué edificio y nivel está un punto (x, pies, z)
export function ubicar(x, y, z) {
  for (const E of EDIFICIOS) {
    const z1 = E.id === 'pr' ? E.z1 + E.galeria : E.z1;
    const x1 = E.id === 'pr' ? E.esc.cx + 1.5 : E.x1;
    if (E.id === 'fc' && y > FC.niveles[FC.nivelesTorre].y - 0.6 && x > FC.hueco.x0 && x < FC.hueco.x1) continue;
    if (x > E.x0 && x < x1 && z > E.z0 && z < z1) {
      let nivel = 0;
      E.niveles.forEach((n, i) => { if (y >= n.y - 0.6) nivel = i; });
      return { E, nivel };
    }
  }
  return null;
}
