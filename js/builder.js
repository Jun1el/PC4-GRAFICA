// Utilidades de construcción:
//  - "lotes": la geometría estática se agrupa por material y al final se combina en una sola malla
//    por material (pocas llamadas de dibujo aunque haya miles de cajas).
//  - colisionadores con rango vertical (para edificios de varios pisos)
//  - superficies caminables (pisos, rampas de escalera, gradas) para saber a qué altura está el piso
//  - losas con hueco, muros con puertas, escalera en U, letreros y etiquetas
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { texLetrero, texEtiqueta } from './textures.js';

export const colisionadores = []; // {x0,x1,z0,z1,y0,y1}
export const suelos = [];         // {x0,x1,z0,z1,y, rampa?: {eje, desde, hasta, y0, y1}}
export const rectsMapa = [];      // para el minimapa exterior

// ---------------------------------------------------------------- lotes
const lotes = new Map(); // material -> [geometrías]

export function agregarALote(geo, material) {
  if (!lotes.has(material)) lotes.set(material, []);
  lotes.get(material).push(geo);
}

// Combina todas las geometrías de cada lote en una malla. Se llama una vez al final.
export function cerrarLotes(padre) {
  let n = 0;
  for (const [mat, geos] of lotes) {
    const g = mergeGeometries(geos, false);
    if (!g) { console.warn('lote no combinable', mat); continue; }
    const m = new THREE.Mesh(g, mat);
    m.castShadow = !mat.transparent;
    m.receiveShadow = true;
    if (mat.transparent) m.renderOrder = 2;
    padre.add(m);
    geos.forEach((x) => x.dispose());
    n++;
  }
  lotes.clear();
  return n;
}

// ---------------------------------------------------------------- colisiones y suelos
export function agregarColisionador(x0, x1, z0, z1, y0 = -1000, y1 = 1000) {
  colisionadores.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1 });
}

export function agregarSuelo(x0, x1, z0, z1, y, rampa = null) {
  suelos.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y, rampa });
}

export function alturaSuelo(s, x, z) {
  if (!s.rampa) return s.y;
  const { eje, desde, hasta, y0, y1 } = s.rampa;
  const v = eje === 'z' ? z : x;
  const t = THREE.MathUtils.clamp((v - desde) / (hasta - desde), 0, 1);
  return y0 + (y1 - y0) * t;
}

export function agregarRectMapa(x0, x1, z0, z1, color, etiqueta = null, tipo = 'edificio') {
  rectsMapa.push({ x0, x1, z0, z1, color, etiqueta, tipo });
}

// ---------------------------------------------------------------- cajas
// UV calculadas con la posición en el mundo (metros / escala) para que las texturas repetidas
// conserven su tamaño y las fachadas continúen entre tramos.
function geometriaCaja(x0, x1, y0, y1, z0, z1, eu, ev, uvLocal) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (!uvLocal) {
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let cara = 0; cara < 6; cara++)
      for (let k = 0; k < 4; k++) {
        const i = cara * 4 + k;
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        let u, v;
        if (cara < 2) { u = cara === 0 ? -z : z; v = y; }
        else if (cara < 4) { u = x; v = z; }
        else { u = cara === 4 ? x : -x; v = y; }
        uv.setXY(i, u / eu, v / ev);
      }
  }
  return g;
}

// Separa una geometría con grupos en una geometría por grupo (para usar un material por cara)
function porGrupo(g) {
  const ni = g.toNonIndexed();
  const res = [];
  for (const grp of g.groups) {
    const sub = new THREE.BufferGeometry();
    for (const nombre of ['position', 'normal', 'uv']) {
      const a = ni.attributes[nombre];
      const arr = a.array.slice(grp.start * a.itemSize, (grp.start + grp.count) * a.itemSize);
      sub.setAttribute(nombre, new THREE.BufferAttribute(arr, a.itemSize));
    }
    res.push([sub, grp.materialIndex]);
  }
  ni.dispose();
  return res;
}

// Caja por sus límites. material puede ser uno o un arreglo de 6 (+x,-x,+y,-y,+z,-z).
// Por defecto va a un lote (estática). colision=true agrega un colisionador con el rango Y de la caja.
export function caja(padre, x0, x1, y0, y1, z0, z1, material, { escala = 1, uv = null, colision = false, uvLocal = false, malla = false, sombra = true } = {}) {
  [x0, x1] = [Math.min(x0, x1), Math.max(x0, x1)];
  [y0, y1] = [Math.min(y0, y1), Math.max(y0, y1)];
  [z0, z1] = [Math.min(z0, z1), Math.max(z0, z1)];
  const eu = uv ? uv[0] : escala, ev = uv ? uv[1] : escala;
  const g = geometriaCaja(x0, x1, y0, y1, z0, z1, eu, ev, uvLocal);
  if (colision) agregarColisionador(x0, x1, z0, z1, y0, y1);
  if (malla) {
    // malla independiente (para objetos que se animan)
    g.translate(-(x0 + x1) / 2, -(y0 + y1) / 2, -(z0 + z1) / 2);
    const m = new THREE.Mesh(g, material);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = sombra;
    m.receiveShadow = true;
    padre.add(m);
    return m;
  }
  if (Array.isArray(material)) {
    for (const [sub, idx] of porGrupo(g)) agregarALote(sub, material[idx]);
    g.dispose();
  } else {
    agregarALote(g.index ? g.toNonIndexed() : g, material);
  }
  return null;
}

// Cualquier geometría ya posicionada en el mundo, al lote
export function geoALote(geo, material) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.uv) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  }
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  agregarALote(g, material);
}

// Plano vertical con UV locales (pantallas, carteles que comparten textura)
export function plano(x, y, z, ancho, alto, rotY, material) {
  const g = new THREE.PlaneGeometry(ancho, alto);
  g.rotateY(rotY);
  g.translate(x, y, z);
  geoALote(g, material);
}

// ---------------------------------------------------------------- muros
// Muro alineado a un eje, desde y=base hasta y=tope, con huecos [centro, ancho, yInf, ySup].
// eje 'x': muro en z = fijo, recorre x. eje 'z': muro en x = fijo, recorre z.
export function muro(padre, eje, fijo, desde, hasta, base, tope, mats, { grosor = 0.25, huecos = [], uv = null, escala = 1, colision = true } = {}) {
  const a0 = Math.min(desde, hasta), a1 = Math.max(desde, hasta);
  const hs = huecos.map(([c, w, yi, ys]) => [Math.max(a0, c - w / 2), Math.min(a1, c + w / 2), yi ?? base, ys ?? base + 2.2]);
  // franjas horizontales entre los bordes de todos los huecos; en cada franja, el muro es el
  // complemento vertical de las aberturas que la cubren (permite una puerta por piso en la misma posición)
  const cortes = [...new Set([a0, a1, ...hs.flatMap(([p, q]) => [p, q])])].filter((v) => v >= a0 && v <= a1).sort((p, q) => p - q);
  const tramos = [];
  for (let k = 0; k < cortes.length - 1; k++) {
    const p0 = cortes[k], p1 = cortes[k + 1];
    if (p1 - p0 < 0.005) continue;
    const m = (p0 + p1) / 2;
    const ab = hs.filter(([p, q]) => m > p && m < q).map(([, , yi, ys]) => [yi, ys]).sort((u, v) => u[0] - v[0]);
    let y = base;
    for (const [yi, ys] of ab) {
      if (yi > y) tramos.push([p0, p1, y, yi]);
      y = Math.max(y, ys);
    }
    if (y < tope) tramos.push([p0, p1, y, tope]);
  }
  const g2 = grosor / 2;
  for (const [p0, p1, y0, y1] of tramos) {
    if (p1 - p0 < 0.01 || y1 - y0 < 0.01) continue;
    if (eje === 'x') caja(padre, p0, p1, y0, y1, fijo - g2, fijo + g2, mats, { colision, uv, escala });
    else caja(padre, fijo - g2, fijo + g2, y0, y1, p0, p1, mats, { colision, uv, escala });
  }
}

// ---------------------------------------------------------------- losas
// Losa (de yTope - espesor a yTope) con un hueco rectangular opcional; registra su superficie caminable.
export function losa(padre, x0, x1, z0, z1, yTope, mats, { espesor = 0.25, hueco = null, caminable = true } = {}) {
  const rects = [];
  if (!hueco) rects.push([x0, x1, z0, z1]);
  else {
    const [hx0, hx1, hz0, hz1] = hueco;
    if (hz0 > z0) rects.push([x0, x1, z0, hz0]);
    if (hz1 < z1) rects.push([x0, x1, hz1, z1]);
    if (hx0 > x0) rects.push([x0, hx0, hz0, hz1]);
    if (hx1 < x1) rects.push([hx1, x1, hz0, hz1]);
  }
  for (const [a, b, c, d] of rects) {
    caja(padre, a, b, yTope - espesor, yTope, c, d, mats, { escala: 1.2 });
    if (caminable) agregarSuelo(a, b, c, d, yTope);
  }
}

// Losa con varios huecos rectangulares que no se superponen en x
export function losaHuecos(padre, x0, x1, z0, z1, yTope, mats, huecos = [], op = {}) {
  const hs = huecos.filter(Boolean).sort((a, b) => a[0] - b[0]);
  let cur = x0;
  for (const h of hs) {
    if (h[0] > cur) losa(padre, cur, h[0], z0, z1, yTope, mats, op);
    losa(padre, h[0], h[1], z0, z1, yTope, mats, { ...op, hueco: [h[0], h[1], h[2], h[3]] });
    cur = h[1];
  }
  if (cur < x1) losa(padre, cur, x1, z0, z1, yTope, mats, op);
}

// ---------------------------------------------------------------- escalera en U
// Núcleo de escalera de 3 m de ancho. Los tramos suben hacia el norte (-z) por la mitad oeste,
// giran en un descanso y vuelven hacia el sur por la mitad este. Se llega/sale por el lado sur.
// niveles: alturas de los pisos que conecta, de abajo hacia arriba.
export const ESC = { ancho: 3, tramo: 2.8, descanso: 1.4 };
export function huecoEscalera(cx, cz) {
  return [cx - 1.5, cx + 1.5, cz - ESC.tramo / 2 - ESC.descanso, cz + ESC.tramo / 2];
}
export function escalera(padre, cx, cz, niveles, mats, { muros = true, baseMuros = null, topeMuros = null, muroNorte = false, exterior = false, ladoParapeto = 'este' } = {}) {
  const { matPeldano, matMuro, matBaranda } = mats;
  const zs = cz + ESC.tramo / 2, zn = cz - ESC.tramo / 2, zd = zn - ESC.descanso;
  const nPel = 10;
  for (let k = 0; k < niveles.length - 1; k++) {
    const y = niveles[k], h = niveles[k + 1] - y, hm = y + h / 2;
    // tramo A (oeste, sube al norte)
    for (let i = 0; i < nPel; i++) {
      const za = zs - (i * ESC.tramo) / nPel, zb = zs - ((i + 1) * ESC.tramo) / nPel;
      const yt = y + ((i + 1) * (h / 2)) / nPel;
      caja(padre, cx - 1.5, cx - 0.05, yt - 0.35, yt, zb, za, matPeldano, { escala: 1 });
    }
    agregarSuelo(cx - 1.5, cx - 0.05, zn, zs, y, { eje: 'z', desde: zs, hasta: zn, y0: y, y1: hm });
    // descanso
    caja(padre, cx - 1.5, cx + 1.5, hm - 0.25, hm, zd, zn, matPeldano, {});
    agregarSuelo(cx - 1.5, cx + 1.5, zd, zn, hm);
    // tramo B (este, sube al sur)
    for (let i = 0; i < nPel; i++) {
      const za = zn + (i * ESC.tramo) / nPel, zb = zn + ((i + 1) * ESC.tramo) / nPel;
      const yt = hm + ((i + 1) * (h / 2)) / nPel;
      caja(padre, cx + 0.05, cx + 1.5, yt - 0.35, yt, za, zb, matPeldano, {});
    }
    agregarSuelo(cx + 0.05, cx + 1.5, zn, zs, hm, { eje: 'z', desde: zn, hasta: zs, y0: hm, y1: y + h });
  }
  const yBase = niveles[0], yTop = niveles[niveles.length - 1];
  // muro divisorio entre tramos (impide saltar de un tramo al otro)
  caja(padre, cx - 0.06, cx + 0.06, yBase, yTop + 1.0, zn, zs, matBaranda, { colision: true });
  // pasamanos sobre el muro divisorio
  // baranda en el último piso, sobre el tramo que ya no sube
  caja(padre, cx - 1.5, cx - 0.05, yTop, yTop + 1.0, zs - 0.06, zs + 0.06, matBaranda, { colision: true });
  // en el nivel más bajo no se puede caminar bajo el tramo B (la cabeza chocaría con su parte inferior)
  agregarColisionador(cx + 0.05, cx + 1.5, zd, zs - 1.2, yBase, yBase + 0.9);
  if (muros) {
    const b = baseMuros ?? yBase, t = topeMuros ?? yTop + 3;
    const xOeste = [cx - 1.65, cx - 1.5], xEste = [cx + 1.5, cx + 1.65];
    if (!exterior) {
      caja(padre, ...xOeste, b, t, zd, zs, matMuro, { colision: true, uv: [8, 7] });
      caja(padre, ...xEste, b, t, zd, zs, matMuro, { colision: true, uv: [8, 7] });
      if (muroNorte) caja(padre, cx - 1.65, cx + 1.65, b, t, zd - 0.15, zd, matMuro, { colision: true, uv: [8, 7] });
    } else {
      // escalera exterior (según fotos): muro completo del lado del edificio y parapetos macizos
      // de concreto que siguen la pendiente del tramo del otro lado. Bajo tierra (y < 0) todo es muro.
      const xPar = ladoParapeto === 'este' ? xEste : xOeste;
      const xMuro = ladoParapeto === 'este' ? xOeste : xEste;
      caja(padre, ...xMuro, b, t, zd, zs, matMuro, { colision: true, uv: [8, 7] });
      agregarColisionador(xPar[0], xPar[1], zd, zs, b, t);
      agregarColisionador(cx - 1.65, cx + 1.65, zd - 0.15, zd, b, t);
      const yS = Math.max(b, Math.min(0, t));
      if (b < 0) {
        caja(padre, ...xPar, b, yS, zd, zs, matMuro, {});
        caja(padre, cx - 1.65, cx + 1.65, b, yS, zd - 0.15, zd, matMuro, {});
      }
      for (let k = 0; k < niveles.length - 1; k++) {
        const y = niveles[k], h = niveles[k + 1] - y, hm = y + h / 2;
        if (y < 0) continue;
        // parapeto inclinado: sigue al tramo B (lado este) o al tramo A (lado oeste)
        const [zA, yA, zB, yB] = ladoParapeto === 'este' ? [zn, hm, zs, y + h] : [zs, y, zn, hm];
        const f = new THREE.Shape();
        f.moveTo(-zA, yA - 0.45);
        f.lineTo(-zB, yB - 0.45);
        f.lineTo(-zB, yB + 1.0);
        f.lineTo(-zA, yA + 1.0);
        f.lineTo(-zA, yA - 0.45);
        const g = new THREE.ExtrudeGeometry(f, { depth: 0.15, bevelEnabled: false });
        g.rotateY(Math.PI / 2);
        g.translate(xPar[0], 0, 0);
        geoALote(g, matMuro);
        // parapetos del descanso
        caja(padre, ...xPar, hm - 0.45, hm + 1.0, zd - 0.15, zn, matMuro, {});
        caja(padre, cx - 1.65, cx + 1.65, hm - 0.45, hm + 1.0, zd - 0.15, zd, matMuro, {});
      }
    }
  }
}

// ---------------------------------------------------------------- letreros y etiquetas
export function letrero(padre, lineas, x, y, z, ancho, alto, rotY = 0, opciones = {}) {
  const tex = texLetrero(lineas, opciones);
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: opciones.fondo === null });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  padre.add(m);
  return m;
}

export function etiqueta(padre, texto, x, y, z, ancho = 3.2) {
  const mat = new THREE.SpriteMaterial({ map: texEtiqueta(texto), depthWrite: false, toneMapped: false });
  const s = new THREE.Sprite(mat);
  s.scale.set(ancho, ancho / 4, 1);
  s.position.set(x, y, z);
  s.renderOrder = 5;
  padre.add(s);
  return s;
}
