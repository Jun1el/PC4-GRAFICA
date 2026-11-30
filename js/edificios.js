// Edificios de varios pisos según el mapeo de la Facultad:
//  - Facultad de Ciencias: sótano + 4 pisos, escalera interior.
//  - Biblioteca de la FC (edificio blanco): sótano + 2 pisos.
//  - Pabellón R: 3 pisos de aulas escalonadas, escalera exterior y galerías.
import * as THREE from 'three';
import { caja, muro, losa, escalera, huecoEscalera, ESC, letrero, agregarRectMapa, agregarColisionador, geoALote } from './builder.js';
import { M } from './materiales.js';

// ------------------------------------------------------------------ datos
export const FC = {
  id: 'fc', nombre: 'Facultad de Ciencias',
  x0: -24, x1: 24, z0: 22, z1: 40,
  hall: [-4, 4], corr: [29.5, 32.5],
  esc: { cx: 0, cz: 24.8 },
  niveles: [
    { y: -3.5, nombre: 'Sótano' },
    { y: 0, nombre: 'Piso 1' },
    { y: 3.5, nombre: 'Piso 2' },
    { y: 7, nombre: 'Piso 3' },
    { y: 10.5, nombre: 'Piso 4' },
  ],
  techo: 14,
  fachada: 'fachadaFC', uvFachada: [8, 7], colorMapa: '#bdb7ab',
  entrada: { x: 0, ancho: 3 },
  salas: [
    // Sótano: laboratorios de física y aulas de Ingeniería Física
    [
      { lado: 'n', x0: -24, x1: -14, nombre: 'Laboratorio de Física I', tipo: 'labFisica', id: 'labFisica', pendulo: true },
      { lado: 'n', x0: -14, x1: -4, nombre: 'Laboratorio de Física II', tipo: 'labFisica' },
      { lado: 's', x0: -24, x1: -4, nombre: 'Laboratorio de Física III', tipo: 'labFisica', optica: true },
      { lado: 'n', x0: 4, x1: 14, nombre: 'Aula de Ingeniería Física 1', tipo: 'aula', id: 'aulaIngFis', pizarra: 'fisica' },
      { lado: 'n', x0: 14, x1: 24, nombre: 'Aula de Ingeniería Física 2', tipo: 'aula', pizarra: 'fisica' },
      { lado: 's', x0: 4, x1: 14, nombre: 'Aula de Ingeniería Física 3', tipo: 'aula', pizarra: 'fisica' },
      { lado: 's', x0: 14, x1: 24, nombre: 'Depósito', tipo: 'deposito', puerta: false },
    ],
    // Piso 1: cafetín, tienda de Willy y casilleros
    [
      { lado: 'ns', x0: -24, x1: -4, nombre: 'Cafetín', tipo: 'cafetin', id: 'cafetin' },
      { lado: 's', x0: 4, x1: 10, nombre: 'Tienda de Willy', tipo: 'tienda', id: 'willy', placa: false, paradaV: -0.8, marcaV: 2.2 },
      { lado: 's', x0: 10, x1: 24, nombre: 'Depósito', tipo: 'deposito', puerta: false },
      { lado: 'n', x0: 4, x1: 24, nombre: 'Depósito', tipo: 'deposito', puerta: false },
    ],
    // Piso 2: baños, estadística, decanato y direcciones de escuela
    [
      { lado: 'n', x0: -24, x1: -14, nombre: 'Decanato', tipo: 'oficina', id: 'decanato' },
      { lado: 'n', x0: -14, x1: -4, nombre: 'Estadística', tipo: 'oficina' },
      { lado: 's', x0: -24, x1: -19, nombre: 'SS.HH. Varones', tipo: 'bano' },
      { lado: 's', x0: -19, x1: -14, nombre: 'SS.HH. Damas', tipo: 'bano' },
      { lado: 's', x0: -14, x1: -4, nombre: 'Oficinas administrativas', tipo: 'oficina' },
      { lado: 'n', x0: 4, x1: 10.67, nombre: 'Escuela de Física', tipo: 'oficina', id: 'escFisica' },
      { lado: 'n', x0: 10.67, x1: 17.33, nombre: 'Escuela de Matemática', tipo: 'oficina', id: 'escMate' },
      { lado: 'n', x0: 17.33, x1: 24, nombre: 'Escuela de Química', tipo: 'oficina', id: 'escQuimica' },
      { lado: 's', x0: 4, x1: 14, nombre: 'Escuela de Ingeniería Física', tipo: 'oficina', id: 'escIngFis' },
      { lado: 's', x0: 14, x1: 24, nombre: 'Escuela de Ciencia de la Computación', tipo: 'oficina', id: 'escCC' },
    ],
    // Piso 3: laboratorios de CC (1, 2, 3 a la derecha; 4 y 5 a la izquierda) y salón del CEC
    [
      { lado: 'n', x0: 4, x1: 14, nombre: 'Laboratorio de CC 1', tipo: 'labCC', id: 'labCC', proyector: true },
      { lado: 'n', x0: 14, x1: 24, nombre: 'Laboratorio de CC 2', tipo: 'labCC' },
      { lado: 's', x0: 4, x1: 24, nombre: 'Laboratorio de CC 3', tipo: 'labCC' },
      { lado: 'n', x0: -24, x1: -14, nombre: 'Laboratorio de CC 4', tipo: 'labCC' },
      { lado: 'n', x0: -14, x1: -4, nombre: 'Laboratorio de CC 5', tipo: 'labCC' },
      { lado: 's', x0: -24, x1: -4, nombre: 'CEC · Centro de Estudiantes de Ciencias', tipo: 'cec', id: 'cec' },
    ],
    // Piso 4: laboratorios de química a la derecha y aulas a la izquierda
    [
      { lado: 'n', x0: 4, x1: 14, nombre: 'Laboratorio de Química 1', tipo: 'labQuimica', id: 'labQuimica', tetera: true },
      { lado: 'n', x0: 14, x1: 24, nombre: 'Laboratorio de Química 2', tipo: 'labQuimica' },
      { lado: 's', x0: 4, x1: 24, nombre: 'Laboratorio de Química 3', tipo: 'labQuimica' },
      { lado: 'n', x0: -24, x1: -14, nombre: 'Aula 401', tipo: 'aula', id: 'aulas', pizarra: 'mate' },
      { lado: 'n', x0: -14, x1: -4, nombre: 'Aula 402', tipo: 'aula', pizarra: 'mate' },
      { lado: 's', x0: -24, x1: -14, nombre: 'Aula 403', tipo: 'aula', pizarra: 'mate' },
      { lado: 's', x0: -14, x1: -4, nombre: 'Aula 404', tipo: 'aula', pizarra: 'letras' },
    ],
  ],
};

export const BIB = {
  id: 'bib', nombre: 'Edificio de la Biblioteca',
  x0: 32, x1: 60, z0: 24, z1: 40,
  hall: [43, 49], corr: [30.5, 33],
  esc: { cx: 46, cz: 26.8 },
  niveles: [
    { y: -3.5, nombre: 'Sótano' },
    { y: 0, nombre: 'Piso 1' },
    { y: 3.5, nombre: 'Piso 2' },
  ],
  techo: 7,
  fachada: 'fachadaBib', uvFachada: [4, 4], colorMapa: '#f1f1ee',
  entrada: { x: 46, ancho: 3 },
  salas: [
    [
      { lado: 'n', x0: 32, x1: 43, nombre: 'Laboratorio de Ingeniería Física', tipo: 'labFisica', optica: true },
      { lado: 's', x0: 32, x1: 43, nombre: 'Laboratorio de Física', tipo: 'labFisica' },
      { lado: 'n', x0: 49, x1: 60, nombre: 'Sala de Astronomía', tipo: 'astronomia', id: 'astronomia' },
      { lado: 's', x0: 49, x1: 60, nombre: 'Laboratorio de Física', tipo: 'labFisica' },
    ],
    [
      { lado: 'ns', x0: 32, x1: 43, nombre: 'Sala de Profesores', tipo: 'salaProfes', id: 'salaProfes' },
      { lado: 'n', x0: 49, x1: 60, nombre: 'Laboratorio de Química', tipo: 'labQuimica' },
      { lado: 's', x0: 49, x1: 60, nombre: 'Aula B-101', tipo: 'aula', pizarra: 'quimica' },
    ],
    [
      { lado: 'ns', x0: 32, x1: 43, nombre: 'Biblioteca de la Facultad', tipo: 'biblioteca', id: 'biblioteca' },
      { lado: 'n', x0: 49, x1: 60, nombre: 'Laboratorio de Química y Física', tipo: 'labQuimica' },
      { lado: 's', x0: 49, x1: 60, nombre: 'Aula B-201', tipo: 'aula', pizarra: 'fisica' },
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
    const salas = E.salas[i];
    const muros = new Map();
    const agregarMuro = (eje, fijo, a, b, huecos = []) => {
      const k = `${eje}|${fijo.toFixed(2)}|${Math.min(a, b).toFixed(2)}|${Math.max(a, b).toFixed(2)}`;
      if (!muros.has(k)) muros.set(k, { eje, fijo, a, b, huecos });
      else muros.get(k).huecos.push(...huecos);
    };
    for (const ala of [[E.x0, h0], [h1, E.x1]]) {
      const [a, b] = ala;
      const deAla = salas.filter((s) => s.x0 >= a - 0.01 && s.x1 <= b + 0.01);
      const ns = deAla.filter((s) => s.lado === 'ns').map((s) => [s.x0, s.x1]).sort((p, q) => p[0] - q[0]);
      // tramos de pasillo (el ala menos las salas abiertas)
      const tramos = [];
      let cur = a;
      for (const [p, q] of ns) { if (p > cur) tramos.push([cur, p]); cur = Math.max(cur, q); }
      if (cur < b) tramos.push([cur, b]);
      for (const [p, q] of tramos) {
        const puertasN = deAla.filter((s) => s.lado === 'n' && s.puerta !== false && (s.x0 + s.x1) / 2 > p && (s.x0 + s.x1) / 2 < q).map((s) => [(s.x0 + s.x1) / 2, 1.3, y, y + 2.3]);
        const puertasS = deAla.filter((s) => s.lado === 's' && s.puerta !== false && (s.x0 + s.x1) / 2 > p && (s.x0 + s.x1) / 2 < q).map((s) => [(s.x0 + s.x1) / 2, 1.3, y, y + 2.3]);
        agregarMuro('x', c0, p, q, puertasN);
        agregarMuro('x', c1, p, q, puertasS);
      }
      for (const s of deAla) {
        const [za, zb] = s.lado === 'n' ? [E.z0, c0] : s.lado === 's' ? [c1, E.z1] : [E.z0, E.z1];
        for (const x of [s.x0, s.x1]) {
          if (Math.abs(x - E.x0) < 0.01 || Math.abs(x - E.x1) < 0.01) continue;
          const haciaHall = Math.abs(x - h0) < 0.01 || Math.abs(x - h1) < 0.01;
          const hs = s.lado === 'ns' && haciaHall ? [[(c0 + c1) / 2, c1 - c0 + 3, y, y + 2.7]] : [];
          agregarMuro('z', x, za, zb, hs);
        }
      }
      // pasillos y salas para el minimapa y las zonas
      for (const [p, q] of tramos) SALAS.push({ edificio: E.id, nivel: i, y, nombre: 'Pasillo', tipo: 'pasillo', x0: p, x1: q, z0: c0, z1: c1 });
      for (const s of deAla) {
        const [za, zb] = s.lado === 'n' ? [E.z0, c0] : s.lado === 's' ? [c1, E.z1] : [E.z0, E.z1];
        const puertaLado = s.lado === 'n' ? 'z+' : s.lado === 's' ? 'z-' : a < h0 ? 'x+' : 'x-';
        const sala = { ...s, edificio: E.id, nivel: i, y, alto, x0: s.x0, x1: s.x1, z0: za, z1: zb, puertaLado };
        sala.marco = marcoSala(sala);
        // en las salas abiertas, la "puerta" es la abertura hacia el hall, a la altura del pasillo
        sala.puertaU = s.lado === 'ns' ? (puertaLado === 'x+' ? E.z1 - (c0 + c1) / 2 : (c0 + c1) / 2 - E.z0) : sala.marco.W / 2;
        SALAS.push(sala);
        // placa con el nombre sobre la puerta
        if (s.puerta !== false && s.placa !== false) {
          const cx = (s.x0 + s.x1) / 2;
          const op = { ancho: 768, alto: 128, tam: 64, fondo: '#2b2b30', borde: '#ffcf5a' };
          if (s.lado === 'n') letrero(padre, [s.nombre], cx, y + 2.62, c0 + 0.14, 2.6, 0.42, 0, op);
          else if (s.lado === 's') letrero(padre, [s.nombre], cx, y + 2.62, c1 - 0.14, 2.6, 0.42, Math.PI, op);
          else {
            const xh = a < h0 ? h0 + 0.14 : h1 - 0.14;
            letrero(padre, [s.nombre], xh, y + 2.95, (c0 + c1) / 2, 3.4, 0.5, a < h0 ? Math.PI / 2 : -Math.PI / 2, op);
          }
        }
      }
    }
    for (const m of muros.values()) muro(padre, m.eje, m.fijo, m.a, m.b, y, y + alto, M.pintura, { grosor: 0.2, huecos: m.huecos });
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

// ------------------------------------------------------------------ Pabellón R
function construirPabellonR(padre) {
  const E = PR;
  const fach = M.fachadaR;
  const ys = E.niveles.map((n) => n.y);
  const aulas = [[-80, -65], [-65, -50]];
  const zg = E.z1 + E.galeria; // borde exterior de la galería
  const ext = (cara) => {
    const a = [M.pinturaCrema, M.pinturaCrema, M.pinturaCrema, M.pinturaCrema, M.pinturaCrema, M.pinturaCrema];
    a[cara] = fach;
    return a;
  };
  // muros exteriores norte, oeste y este
  muro(padre, 'x', E.z0, E.x0, E.x1, 0, E.techo + 0.6, ext(5), { uv: [8, 8] });
  muro(padre, 'z', E.x0, E.z0, E.z1, 0, E.techo + 0.6, ext(1), { uv: [8, 8] });
  muro(padre, 'z', E.x1, E.z0, E.z1, 0, E.techo + 0.6, ext(0), { uv: [8, 8] });
  agregarRectMapa(E.x0, E.x1, E.z0, zg, E.colorMapa, 'Pab. R');
  // techo (cubre también la galería)
  caja(padre, E.x0 - 0.3, E.x1 + 0.3, E.techo, E.techo + 0.35, E.z0 - 0.3, zg + 0.3, [M.techo, M.techo, M.techo, M.concreto, M.techo, M.techo], {});

  ys.forEach((y, i) => {
    const ySig = i + 1 < ys.length ? ys[i + 1] : E.techo;
    const alto = ySig - 0.3 - y;
    // losa de las aulas y de la galería
    if (i > 0) {
      losa(padre, E.x0, E.x1, E.z0, E.z1, y, M.losa, { espesor: 0.3 });
      losa(padre, E.x0, E.x1 + 0.0, E.z1, zg, y, M.losaRoja, { espesor: 0.3 });
      // tramo de galería que llega a la escalera
      losa(padre, E.x1, E.esc.cx + 1.5, ESC.tramo / 2 + E.esc.cz, zg, y, M.losaRoja, { espesor: 0.3 });
      // baranda de la galería
      caja(padre, E.x0, E.esc.cx + 1.5, y, y + 1.0, zg - 0.12, zg, M.concreto, { colision: true });
      caja(padre, E.x0 - 0.12, E.x0, y, y + 1.0, E.z1, zg, M.concreto, { colision: true });
      caja(padre, E.esc.cx + 1.5, E.esc.cx + 1.62, y, y + 1.0, E.esc.cz + ESC.tramo / 2, zg, M.concreto, { colision: true });
    } else {
      losa(padre, E.x0, E.x1, E.z0, E.z1, 0.02, M.losa, { espesor: 0.02 });
      losa(padre, E.x0, E.esc.cx + 1.5, E.z1, zg, 0.03, M.losaRoja, { espesor: 0.03 });
    }
    // columnas de la galería
    for (let x = E.x0; x <= E.x1 + 0.1; x += 7.5) caja(padre, x - 0.2, x + 0.2, y, ySig, zg - 0.45, zg - 0.05, M.concreto, { colision: true });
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
  escalera(padre, E.esc.cx, E.esc.cz, ys, { matPeldano: M.concreto, matMuro: M.concreto, matBaranda: M.concreto }, { baseMuros: 0, topeMuros: E.techo - 2, muroNorte: true });
  caja(padre, E.esc.cx - 1.7, E.esc.cx + 1.7, E.techo - 2, E.techo - 1.7, E.esc.cz - 3.0, zg, M.techo, {});
  letrero(padre, ['PABELLÓN R'], -65, 10.2, zg + 0.02, 8, 1.2, 0, { ancho: 1024, alto: 160, tam: 110, fondo: '#7a1f2b' });
}

// ------------------------------------------------------------------ detalles de fachada (según fotos)
// Facultad: concreto a la vista, ventanas corridas, paneles rojizos y aleros horizontales en cada piso.
function decoFC(padre) {
  const E = FC;
  // aleros / vigas que marcan cada piso (caras norte y sur)
  for (const y of [3.5, 7, 10.5]) {
    caja(padre, E.x0 - 0.35, E.x1 + 0.35, y - 0.08, y + 0.22, E.z1, E.z1 + 0.45, M.concretoFC, {});
    caja(padre, E.x0 - 0.35, E.x1 + 0.35, y - 0.08, y + 0.22, E.z0 - 0.45, E.z0, M.concretoFC, {});
  }
  // alero largo del primer piso, como en la foto
  caja(padre, E.x0 - 0.4, E.x1 + 0.4, 3.2, 3.5, E.z1, E.z1 + 1.5, M.concretoFC, {});
  // paneles rojizos sobresalientes en algunos tramos del primer y del tercer piso
  for (const x of [-21, -13, -6.5, 6.5, 13, 21]) {
    caja(padre, x - 0.8, x + 0.8, 0.25, 3.15, E.z1 + 0.12, E.z1 + 0.26, M.terracota, {});
    if (Math.abs(x) > 10) caja(padre, x - 0.8, x + 0.8, 7.3, 10.3, E.z1 + 0.12, E.z1 + 0.26, M.terracota, {});
  }
  for (const z of [26, 36]) {
    caja(padre, E.x0 - 0.26, E.x0 - 0.12, 0.25, 3.15, z - 0.8, z + 0.8, M.terracota, {});
    caja(padre, E.x1 + 0.12, E.x1 + 0.26, 0.25, 3.15, z - 0.8, z + 0.8, M.terracota, {});
  }
  // letras sobre la entrada
  letrero(padre, ['FACULTAD DE CIENCIAS'], 0, 4.1, E.z1 + 0.47, 8.5, 0.6, 0, { ancho: 1400, alto: 100, tam: 84, fondo: null, borde: null, color: '#7a1f2b' });
}

// Biblioteca: a la izquierda, aletas inclinadas, paneles rojos y mampara de vidrio;
// a la derecha, el Centro de Investigación con su esquina de vidrio y letras grises.
function decoBIB(padre) {
  const E = BIB;
  const zf = E.z1 + 0.13; // cara exterior del muro sur
  // aletas inclinadas
  for (let i = 0; i < 4; i++) {
    const x = 33.4 + i * 1.85;
    const g = new THREE.BoxGeometry(0.75, 7.7, 1.6);
    g.rotateZ(0.17);
    g.translate(x, 3.6, zf + 0.8);
    geoALote(g, M.blancoMate);
    agregarColisionador(x - 0.75, x + 0.75, zf, zf + 1.6, 0, 7);
  }
  // zócalo rojo y mampara de vidrio sobre él
  caja(padre, 39.6, 44.4, 0, 2.7, zf, zf + 0.15, M.rojoPanel, { colision: true });
  caja(padre, 39.6, 44.4, 2.7, 6.9, zf, zf + 0.1, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, 39.4, 44.6, 2.6, 2.75, zf, zf + 1.0, M.blancoMate, {}); // losa del balcón
  caja(padre, 39.4, 44.6, 2.75, 3.75, zf + 0.95, zf + 1.0, M.galvanizado, {}); // baranda
  // vidrio sobre la entrada
  caja(padre, 44.4, 47.6, 3.0, 6.9, zf, zf + 0.08, M.mampara, { uv: [2.4, 3.5] });
  // paneles rojos en la fachada oeste
  for (const z of [27.5, 34]) caja(padre, E.x0 - 0.25, E.x0 - 0.12, 3.6, 6.2, z - 1.8, z + 1.8, M.rojoPanel, {});
  caja(padre, E.x0 - 0.25, E.x0 - 0.12, 0, 2.2, 36, 40, M.rojoPanel, {});
  // esquina de vidrio del Centro de Investigación (sudeste)
  caja(padre, 55.4, E.x1 + 0.24, 0, 6.9, zf, zf + 0.12, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, E.x1 + 0.12, E.x1 + 0.24, 0, 6.9, 33.4, zf, M.mampara, { uv: [2.4, 3.5] });
  caja(padre, 55.2, E.x1 + 0.3, 6.9, 7.35, zf - 0.2, zf + 0.35, M.blancoMate, {});
  letrero(padre, ['Centro de Investigación', 'de la Facultad de Ciencias'], 51.2, 4.6, zf + 0.06, 6.4, 1.4, 0, { ancho: 1280, alto: 280, tam: 92, subtam: 92, fondo: null, borde: null, color: '#5f6366' });
  letrero(padre, ['BIBLIOTECA · FACULTAD DE CIENCIAS'], 46, 3.43, zf + 2.42, 5.6, 0.22, 0, { ancho: 1400, alto: 56, tam: 44, fondo: '#d9d9d6', borde: null, color: '#5f6366' });
}

export function construirEdificios(padre) {
  construirBloque(padre, FC);
  construirBloque(padre, BIB);
  construirPabellonR(padre);
  decoFC(padre);
  decoBIB(padre);
  // directorio del hall (piso 1)
  letrero(padre, ['DIRECTORIO', 'Piso 4 · Labs. de Química · Aulas', 'Piso 3 · Labs. de CC 1–5 · CEC', 'Piso 2 · Decanato · Escuelas · SS.HH.', 'Piso 1 · Cafetín · Tienda de Willy · Casilleros', 'Sótano · Labs. de Física · Ing. Física'],
    FC.hall[0] + 0.13, 1.75, 37.2, 2.6, 1.7, Math.PI / 2, { ancho: 1024, alto: 670, fondo: '#2b2b30', borde: '#ffcf5a', tam: 84, subtam: 44 });
}

// Utilidad: en qué edificio y nivel está un punto (x, pies, z)
export function ubicar(x, y, z) {
  for (const E of EDIFICIOS) {
    const z1 = E.id === 'pr' ? E.z1 + E.galeria : E.z1;
    const x1 = E.id === 'pr' ? E.esc.cx + 1.5 : E.x1;
    if (x > E.x0 && x < x1 && z > E.z0 && z < z1) {
      let nivel = 0;
      E.niveles.forEach((n, i) => { if (y >= n.y - 0.6) nivel = i; });
      return { E, nivel };
    }
  }
  return null;
}
