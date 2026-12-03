// Mobiliario de cada tipo de sala y personas.
// Cada sala tiene un marco local: u = ancho (izquierda → derecha mirando desde la puerta), v = profundidad desde la puerta.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { TeapotGeometry } from 'three/addons/geometries/TeapotGeometry.js';
import { caja, plano, geoALote, agregarColisionador, agregarSuelo, etiqueta, letrero } from './builder.js';
import { M, animables } from './materiales.js';
import * as T from './textures.js';
import { crearMaterialOsciloscopio } from './shaders.js';

const G = 9.81;
let matOsc = null;
let geoMatraz = null;
const extras = { antesDeRender: [] };

// ------------------------------------------------------------------ personas (geometría con colores por vértice)
function parte(geo, color, mat4) {
  geo.applyMatrix4(mat4);
  const n = geo.attributes.position.count;
  const c = new THREE.Color(color);
  const cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo.index ? geo.toNonIndexed() : geo;
}
const PIELES = [0xc68a5e, 0xa8714a, 0xd9a07a, 0x8d5a3b];
const CAMISAS = [0x2e5e8c, 0x8c2e3a, 0x3f7f4a, 0xd9a441, 0x5b4a8c, 0xe6e6e6, 0x222222, 0x7a1f2b];
const PANTALONES = [0x2b3a55, 0x1f1f22, 0x4b4f56, 0x3a5a7a];
let semP = 7;
const rp = () => ((semP = (semP * 1664525 + 1013904223) >>> 0) / 4294967296);
const elegir = (arr) => arr[Math.floor(rp() * arr.length)];

// pose: 'parado' | 'sentado' | 'echado' | 'suelo'
export function persona(x, y, z, rotY, pose = 'parado', { camisa, pantalon, piel, gorra = false } = {}) {
  camisa ??= elegir(CAMISAS);
  pantalon ??= elegir(PANTALONES);
  piel ??= elegir(PIELES);
  const pelo = 0x1d1410;
  const partes = [];
  const m = new THREE.Matrix4();
  const B = (w, h, d, px, py, pz, col, rx = 0) => {
    m.makeRotationX(rx).setPosition(px, py, pz);
    partes.push(parte(new THREE.BoxGeometry(w, h, d), col, m.clone()));
  };
  const S = (r, px, py, pz, col, medio = false) => {
    m.makeTranslation(px, py, pz);
    partes.push(parte(new THREE.SphereGeometry(r, 10, 8, 0, Math.PI * 2, 0, medio ? Math.PI / 2 : Math.PI), col, m.clone()));
  };
  if (pose === 'parado') {
    B(0.15, 0.82, 0.17, -0.1, 0.41, 0, pantalon);
    B(0.15, 0.82, 0.17, 0.1, 0.41, 0, pantalon);
    B(0.44, 0.6, 0.24, 0, 1.12, 0, camisa);
    B(0.1, 0.58, 0.12, -0.28, 1.1, 0, camisa);
    B(0.1, 0.58, 0.12, 0.28, 1.1, 0, camisa);
    S(0.12, 0, 1.56, 0, piel);
    S(0.125, 0, 1.58, -0.01, pelo, true);
    if (gorra) B(0.27, 0.07, 0.3, 0, 1.68, 0.03, 0x1b2a4a);
  } else if (pose === 'sentado') {
    B(0.15, 0.15, 0.45, -0.1, 0.48, 0.2, pantalon);
    B(0.15, 0.15, 0.45, 0.1, 0.48, 0.2, pantalon);
    B(0.14, 0.46, 0.15, -0.1, 0.23, 0.42, pantalon);
    B(0.14, 0.46, 0.15, 0.1, 0.23, 0.42, pantalon);
    B(0.44, 0.6, 0.24, 0, 0.85, -0.02, camisa);
    B(0.1, 0.5, 0.12, -0.28, 0.82, 0.08, camisa, -0.5);
    B(0.1, 0.5, 0.12, 0.28, 0.82, 0.08, camisa, -0.5);
    S(0.12, 0, 1.29, -0.02, piel);
    S(0.125, 0, 1.31, -0.03, pelo, true);
  } else if (pose === 'suelo') {
    B(0.15, 0.14, 0.8, -0.1, 0.08, 0.38, pantalon);
    B(0.15, 0.14, 0.8, 0.1, 0.08, 0.38, pantalon);
    B(0.44, 0.6, 0.24, 0, 0.42, -0.05, camisa);
    B(0.1, 0.5, 0.12, -0.28, 0.35, 0.0, camisa, -0.4);
    B(0.1, 0.5, 0.12, 0.28, 0.35, 0.0, camisa, -0.4);
    S(0.12, 0, 0.86, -0.05, piel);
    S(0.125, 0, 0.88, -0.06, pelo, true);
  } else { // echado boca arriba sobre el pasto, a lo largo de z
    B(0.15, 0.15, 0.82, -0.1, 0.09, 0.45, pantalon);
    B(0.15, 0.15, 0.82, 0.1, 0.09, 0.45, pantalon);
    B(0.44, 0.22, 0.6, 0, 0.12, -0.25, camisa);
    B(0.1, 0.12, 0.55, -0.3, 0.08, -0.25, camisa);
    B(0.1, 0.12, 0.55, 0.3, 0.08, -0.25, camisa);
    S(0.12, 0, 0.13, -0.68, piel);
    // mochila como almohada
    B(0.32, 0.14, 0.24, 0, 0.07, -0.86, 0x333a44);
  }
  const g = mergeGeometries(partes, false);
  g.rotateY(rotY);
  g.translate(x, y, z);
  geoALote(g, M.persona);
}

// ------------------------------------------------------------------ marco local
function local(padre, s) {
  const { aMundo, W, D, rotHaciaPuerta } = s.marco;
  const y = s.y;
  const cajaL = (u0, u1, y0, y1, v0, v1, mat, opt = {}) => {
    const [xa, za] = aMundo(u0, v0), [xb, zb] = aMundo(u1, v1);
    return caja(padre, xa, xb, y + y0, y + y1, za, zb, mat, opt);
  };
  const colL = (u0, u1, v0, v1, y0 = 0, y1 = 1.0) => {
    const [xa, za] = aMundo(u0, v0), [xb, zb] = aMundo(u1, v1);
    agregarColisionador(xa, xb, za, zb, y + y0, y + y1);
  };
  // plano sobre el muro del fondo mirando hacia la puerta
  const fondo = (u, yy, w, h, mat, v = D - 0.14) => {
    const [x, z] = aMundo(u, v);
    plano(x, y + yy, z, w, h, rotHaciaPuerta, mat);
  };
  // plano sobre un muro lateral (izquierdo u=0 o derecho u=W) mirando al centro
  const lateral = (lado, v, yy, w, h, mat) => {
    const u = lado === 'izq' ? 0.14 : W - 0.14;
    const [x, z] = aMundo(u, v);
    const U = s.marco.U;
    const n = lado === 'izq' ? U : [-U[0], -U[1]];
    plano(x, y + yy, z, w, h, Math.atan2(n[0], n[1]), mat);
  };
  const mundo = (u, v) => aMundo(u, v);
  const rotMira = (du, dv) => {
    // rotación Y para que algo mire en la dirección local (du, dv)
    const { U, V } = s.marco;
    const dx = U[0] * du + V[0] * dv, dz = U[1] * du + V[1] * dv;
    return Math.atan2(dx, dz);
  };
  const pasillo = (u0, u1) => u1 > s.puertaU - 1.1 && u0 < s.puertaU + 1.1; // ¿invade el pasillo de entrada?
  return { cajaL, colL, fondo, lateral, mundo, rotMira, pasillo, W, D, y };
}

function pizarraTexto(tipo) {
  return {
    fisica: ['F = m · a', 'T = 2π √(L / g)', '∮ E · dA = Q / ε₀'],
    mate: ['∫₀¹ x² dx = 1/3', 'lím (1 + 1/n)ⁿ = e', 'det(A − λI) = 0'],
    letras: ['Redacción y comunicación', 'Tesis · argumento · conclusión'],
    quimica: ['PV = nRT', '2H₂ + O₂ → 2H₂O', 'pH = −log [H⁺]'],
    cc: ['gl_Position = P · V · M · v', 'O(n log n)', 'f(x) = σ(Wx + b)'],
  }[tipo] || ['Computación Gráfica', 'Three.js · WebGL'];
}
const texPiz = new Map();
function matPizarra(tipo) {
  if (!texPiz.has(tipo)) texPiz.set(tipo, new THREE.MeshLambertMaterial({ map: T.texPizarra(pizarraTexto(tipo)), emissive: 0x202020 }));
  return texPiz.get(tipo);
}

function techoLuces(L, alto) {
  const { W, D, cajaL } = L;
  const nu = Math.max(1, Math.round(W / 5));
  for (let i = 0; i < nu; i++) {
    const u = (W * (i + 0.5)) / nu;
    cajaL(u - 0.6, u + 0.6, alto - 0.03, alto - 0.01, D / 2 - 0.15, D / 2 + 0.15, M.luzTecho);
  }
}

// ------------------------------------------------------------------ tipos de sala
function aula(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo, pasillo } = L;
  fondo(W / 2, 1.65, Math.min(W - 2, 6), 1.3, matPizarra(s.pizarra || 'mate'));
  cajaL(W / 2 - Math.min(W - 2, 6) / 2, W / 2 + Math.min(W - 2, 6) / 2, 0.95, 1.0, D - 0.3, D - 0.12, M.metalOscuro);
  // escritorio del profesor
  cajaL(W / 2 + 1.6, W / 2 + 3.0, 0, 0.76, D - 2.0, D - 1.3, M.madera, { colision: true });
  // carpetas en filas mirando a la pizarra
  for (let v = 1.4; v < D - 2.6; v += 1.15) {
    let bloque = null;
    for (let u = 0.9; u < W - 0.6; u += 0.95) {
      if (pasillo(u - 0.35, u + 0.35)) { if (bloque) { colL(bloque[0], bloque[1], v - 0.3, v + 0.55, 0, 0.8); bloque = null; } continue; }
      cajaL(u - 0.22, u + 0.22, 0, 0.45, v - 0.22, v + 0.22, M.metalOscuro);       // asiento
      cajaL(u - 0.22, u + 0.22, 0.45, 0.8, v - 0.24, v - 0.2, M.metalOscuro);      // respaldo
      cajaL(u - 0.3, u + 0.3, 0.7, 0.74, v + 0.18, v + 0.55, M.madera);           // paleta
      if (!bloque) bloque = [u - 0.32, u + 0.32]; else bloque[1] = u + 0.32;
    }
    if (bloque) colL(bloque[0], bloque[1], v - 0.3, v + 0.55, 0, 0.8);
  }
  techoLuces(L, s.alto);
}

function mesaL(L, u0, u1, v0, v1, alto = 0.9, mat = M.madera) {
  L.cajaL(u0, u1, alto - 0.05, alto, v0, v1, mat);
  for (const [u, v] of [[u0 + 0.06, v0 + 0.06], [u1 - 0.06, v0 + 0.06], [u0 + 0.06, v1 - 0.06], [u1 - 0.06, v1 - 0.06]])
    L.cajaL(u - 0.03, u + 0.03, 0, alto - 0.05, v - 0.03, v + 0.03, M.metalOscuro);
  L.colL(u0, u1, v0, v1, 0, alto);
}

function labFisica(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, fondo, pasillo, mundo, rotMira } = L;
  fondo(W / 2, 1.65, Math.min(W - 2, 5), 1.3, matPizarra('fisica'));
  matOsc ??= crearMaterialOsciloscopio();
  // mesas de trabajo en dos bloques
  let k = 0;
  for (let v = 1.6; v < D - 2.2; v += 2.2) {
    for (const [u0, u1] of [[0.8, W / 2 - 1.3], [W / 2 + 1.3, W - 0.8]]) {
      if (u1 - u0 < 1.2) continue;
      mesaL(L, u0, u1, v, v + 1.0);
      // equipos sobre la mesa
      cajaL(u0 + 0.2, u0 + 0.55, 0.9, 1.05, v + 0.3, v + 0.6, M.granate);           // multímetro
      cajaL(u0 + 0.8, u0 + 1.3, 0.9, 1.2, v + 0.25, v + 0.75, M.metalOscuro);        // fuente
      if (k++ % 2 === 0 && u1 - u0 > 2) {
        cajaL(u1 - 0.8, u1 - 0.25, 0.9, 1.28, v + 0.25, v + 0.75, M.metalOscuro);    // osciloscopio
        const [x, z] = mundo(u1 - 0.525, v + 0.245);
        plano(x, s.y + 1.09, z, 0.44, 0.28, rotMira(0, -1), matOsc);
      }
    }
  }
  if (s.pendulo) {
    const u = 1.6, v = D - 1.2;
    cajaL(u - 0.8, u + 0.8, 0, 0.9, v - 0.4, v + 0.4, M.madera, { colision: true });
    cajaL(u - 0.7, u - 0.65, 0.9, 3.0, v - 0.03, v + 0.03, M.metal);
    cajaL(u + 0.65, u + 0.7, 0.9, 3.0, v - 0.03, v + 0.03, M.metal);
    cajaL(u - 0.7, u + 0.7, 2.95, 3.0, v - 0.03, v + 0.03, M.metal);
    const L1 = 1.4;
    const pivote = new THREE.Group();
    const [x, z] = mundo(u, v);
    pivote.position.set(x, s.y + 2.95, z);
    pivote.rotation.y = Math.atan2(-s.marco.U[1], s.marco.U[0]);
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, L1, 6), M.negro);
    hilo.position.y = -L1 / 2;
    const masa = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), M.metal);
    masa.position.y = -L1;
    pivote.add(hilo, masa);
    padre.add(pivote);
    const w = Math.sqrt(G / L1);
    animables.push((t) => (pivote.rotation.z = 0.35 * Math.cos(w * t)));
    etiqueta(padre, 'Péndulo · T = 2.37 s', x, s.y + 3.25, z, 2.2);
  }
  if (s.optica) {
    // banco óptico con láser a lo largo del muro izquierdo
    const u = 0.75;
    mesaL(L, 0.3, 1.2, 1.4, D - 0.6);
    cajaL(u - 0.08, u + 0.08, 0.9, 0.95, 1.5, D - 0.7, M.metalOscuro);
    cajaL(u - 0.15, u + 0.15, 0.95, 1.15, 1.5, 1.9, M.negro);
    cajaL(u - 0.008, u + 0.008, 1.05, 1.066, 1.9, D - 0.8, new THREE.MeshBasicMaterial({ color: 0xff2020 }));
    for (let v = 2.6; v < D - 1; v += 1.3) cajaL(u - 0.12, u + 0.12, 0.95, 1.2, v - 0.015, v + 0.015, M.vidrio);
  }
  techoLuces(L, s.alto);
}

function labCC(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo, mundo, rotMira, pasillo } = L;
  if (s.proyector) {
    // escena secundaria dibujada en una textura (render target)
    const rt = new THREE.WebGLRenderTarget(768, 480, { samples: 4 });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const esc2 = new THREE.Scene();
    esc2.background = new THREE.Color(0x10141c);
    const cam2 = new THREE.PerspectiveCamera(50, 768 / 480, 0.1, 100);
    cam2.position.set(3, 2.4, 4);
    cam2.lookAt(0, 0, 0);
    esc2.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 2.2);
    dl.position.set(3, 5, 2);
    esc2.add(dl);
    const cubo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), [0xe74c3c, 0x2ecc71, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c].map((c) => new THREE.MeshLambertMaterial({ color: c })));
    esc2.add(cubo, new THREE.AxesHelper(2.2), new THREE.GridHelper(6, 12, 0x445066, 0x2a3242));
    const eje = new THREE.Vector3(1, 1, 0).normalize();
    animables.push((t, dt) => cubo.rotateOnAxis(eje, dt * 0.9)); // rotación acumulada (MovingCube, semana 11)
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.12), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false }));
    const [x, z] = mundo(W / 2, D - 0.14);
    pant.position.set(x, s.y + 1.85, z);
    pant.rotation.y = s.marco.rotHaciaPuerta;
    padre.add(pant);
    etiqueta(padre, 'Render a textura en vivo', x, s.y + 3.05, z, 2.6);
    let cuadro = 0;
    const cx = mundo(W / 2, D / 2);
    extras.antesDeRender.push((renderer, camara) => {
      if (Math.abs(camara.position.y - 1.65 - s.y) > 2 || Math.hypot(camara.position.x - cx[0], camara.position.z - cx[1]) > 18 || cuadro++ % 2) return;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      renderer.render(esc2, cam2);
      renderer.setRenderTarget(prev);
    });
  } else {
    fondo(W / 2, 1.65, Math.min(W - 2, 4), 1.3, M.blanco);
  }
  for (let v = 1.5; v < D - 1.8; v += 1.5) {
    for (const [u0, u1] of [[0.6, W / 2 - 1.2], [W / 2 + 1.2, W - 0.6]]) {
      if (u1 - u0 < 1.2) continue;
      mesaL(L, u0, u1, v, v + 0.7, 0.76);
      for (let u = u0 + 0.6; u < u1 - 0.4; u += 1.2) {
        cajaL(u - 0.04, u + 0.04, 0.76, 0.95, v + 0.5, v + 0.56, M.negro);
        cajaL(u - 0.3, u + 0.3, 0.95, 1.31, v + 0.52, v + 0.56, M.negro);
        const [x, z] = mundo(u, v + 0.515);
        plano(x, s.y + 1.13, z, 0.56, 0.32, rotMira(0, -1), M.codigo);
        cajaL(u - 0.22, u + 0.22, 0.76, 0.78, v + 0.1, v + 0.28, M.metalOscuro);
        cajaL(u - 0.2, u + 0.2, 0, 0.46, v - 0.55, v - 0.15, M.tela); // silla
      }
    }
  }
  techoLuces(L, s.alto);
}

async function cargarMatraz() {
  if (geoMatraz) return geoMatraz;
  try {
    const obj = await new OBJLoader().loadAsync('models/matraz.obj');
    geoMatraz = obj.children[0].geometry;
  } catch (e) {
    console.warn('No se pudo cargar models/matraz.obj', e);
  }
  return geoMatraz;
}

// Laboratorio de Química (según fotos): persianas blancas en el muro de ventanas, mesones blancos con
// encimera gris y estantes de reactivos, balones de gas, refrigeradoras de acero, armarios blancos,
// estufa de secado azul, termos de nitrógeno líquido, bancos de madera y mesa de trabajo con sillas negras.
async function labQuimica(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo, lateral, mundo } = L;
  const gab = (u0, u1, v0, v1) => {
    cajaL(u0, u1, 0, 0.86, v0, v1, M.gabinete, { colision: true, uv: [1, 3.5] });
    cajaL(u0 - 0.02, u1 + 0.02, 0.86, 0.92, v0 - 0.02, v1 + 0.02, M.encimera);
  };
  // estante abierto de reactivos sobre un mesón: dos parantes y tres repisas
  const estante = (u0, u1, v0, v1) => {
    for (const u of [u0, u1 - 0.04]) cajaL(u, u + 0.04, 0.92, 2.1, v0, v1, M.blanco);
    for (const y of [1.3, 1.7, 2.06]) cajaL(u0, u1, y, y + 0.03, v0, v1, M.blanco);
  };
  // muro de ventanas (fondo): persianas y mesón corrido
  fondo(W / 2, 2.0, W - 0.6, 2.0, M.persiana);
  gab(0.3, W - 0.3, D - 0.75, D - 0.12);
  // muro izquierdo: mesón largo con estante de reactivos encima
  gab(0.12, 0.8, 1.2, D - 0.9);
  estante(0.12, 0.45, 1.3, D - 1.0);
  // islas centrales con su estante
  for (const [u0, u1] of [[1.9, W / 2 - 1.3], [W / 2 + 1.3, W - 2.2]]) {
    if (u1 - u0 < 1) continue;
    gab(u0, u1, 2.4, 3.5);
    estante(u0 + 0.1, u1 - 0.1, 2.85, 3.05);
    // banco de madera junto a la isla
    for (let u = u0 + 0.5; u < u1; u += 1.2) {
      const [x, z] = mundo(u, 3.95);
      geoALote(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 16).translate(x, s.y + 0.68, z), M.madera);
      geoALote(new THREE.CylinderGeometry(0.03, 0.05, 0.66, 6).translate(x, s.y + 0.33, z), M.negro);
    }
  }
  // muro derecho: refrigeradoras de acero, armario blanco y cabina de balanza
  cajaL(W - 0.85, W - 0.12, 0, 1.8, 0.9, 1.7, M.acero, { colision: true });
  cajaL(W - 0.85, W - 0.12, 0, 1.85, 1.8, 2.6, M.acero, { colision: true });
  cajaL(W - 0.75, W - 0.12, 0, 2.1, 2.8, 4.0, M.blanco, { colision: true });
  cajaL(W - 0.8, W - 0.12, 0, 0.9, 4.3, 5.6, M.gabinete, { colision: true, uv: [1, 3.5] });
  cajaL(W - 0.8, W - 0.12, 0.9, 1.5, 4.4, 5.5, M.vidrio);
  lateral('der', 1.75, 2.45, 1.7, 0.85, new THREE.MeshLambertMaterial({ map: T.texTablaPeriodica(), emissive: 0x202020 }));
  // estufa de secado (puerta azul) sobre el mesón del fondo
  cajaL(W - 2.6, W - 1.8, 0.92, 1.62, D - 0.72, D - 0.18, M.blanco);
  cajaL(W - 2.55, W - 2.05, 1.0, 1.55, D - 0.74, D - 0.72, M.estufa);
  // balones de gas con reguladores, junto al mesón izquierdo
  for (const [u, mat] of [[1.15, M.balonVerde], [1.6, M.balonGris]]) {
    const [x, z] = mundo(u, D - 1.25);
    geoALote(new THREE.CylinderGeometry(0.12, 0.12, 1.25, 16).translate(x, s.y + 0.63, z), mat);
    geoALote(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, s.y + 1.25, z), mat);
    caja(null, x - 0.05, x + 0.05, s.y + 1.36, s.y + 1.5, z - 0.05, z + 0.05, M.metal, {});
  }
  colL(0.95, 1.8, D - 1.45, D - 1.05, 0, 1.5);
  // termos de nitrógeno líquido cerca de la entrada
  for (const [u, v, r, h, mat] of [[1.0, 0.8, 0.24, 0.62, M.termo], [1.55, 1.0, 0.2, 0.55, M.termoAzul]]) {
    const [x, z] = mundo(u, v);
    geoALote(new THREE.CylinderGeometry(r, r, h, 18).translate(x, s.y + h / 2, z), mat);
    geoALote(new THREE.CylinderGeometry(r * 0.45, r * 0.55, 0.12, 14).translate(x, s.y + h + 0.06, z), M.azul);
  }
  colL(0.7, 1.8, 0.55, 1.25, 0, 0.8);
  // mesa de trabajo con sillas negras
  if (W >= 9) {
    mesaL(L, W - 3.3, W - 1.9, 1.0, 1.9, 0.76, M.negro);
    for (const v of [1.15, 1.75]) {
      cajaL(W - 3.85, W - 3.45, 0.44, 0.5, v - 0.2, v + 0.2, M.negro);   // asiento
      cajaL(W - 3.85, W - 3.8, 0.5, 0.95, v - 0.2, v + 0.2, M.negro);    // respaldo
      for (const [du, dv] of [[0.03, -0.17], [0.37, -0.17], [0.03, 0.17], [0.37, 0.17]])
        cajaL(W - 3.85 + du - 0.015, W - 3.85 + du + 0.015, 0, 0.44, v + dv - 0.015, v + dv + 0.015, M.negro);
    }
  }
  // letreros: salida y botiquín
  letreroL(padre, s, 'izq', 0.6, 2.35, ['SALIDA ←'], { fondo: '#1f8a4c', tam: 90 }, 0.7, 0.24);
  letreroL(padre, s, 'der', 2.2, 2.25, ['+ BOTIQUÍN'], { fondo: '#ffffff', color: '#c0392b', borde: '#c0392b', tam: 80 }, 0.6, 0.2);
  // matraces (malla OBJ models/matraz.obj) con líquidos de colores sobre los mesones
  const geo = await cargarMatraz();
  const colores = [0x3fa7ff, 0xff5a8a, 0x7be36b, 0xffc93f, 0xb56bff, 0x45e0d0];
  const pos = [];
  for (let v = 1.8; v < D - 1.5; v += 1.3) pos.push([0.6, v]);
  for (let u = 1.2; u < W - 3; u += 1.6) pos.push([u, D - 0.45]);
  pos.forEach(([u, v], i) => {
    const [x, z] = mundo(u, v);
    if (geo) {
      const g = geo.clone();
      g.scale(0.38, 0.38, 0.38);
      g.translate(x, s.y + 0.92, z);
      geoALote(g, M.vidrio);
    }
    const liq = new THREE.CylinderGeometry(0.06, 0.108, 0.1, 16);
    liq.translate(x, s.y + 0.975, z);
    geoALote(liq, matLiquido(colores[i % colores.length]));
  });
  if (s.tetera) {
    const [x, z] = mundo(W / 2 + 2.0, 2.95);
    const tetera = new THREE.Mesh(new TeapotGeometry(0.12, 10), new THREE.MeshStandardMaterial({ color: 0xc9d3dc, metalness: 0.3, roughness: 0.35 }));
    tetera.position.set(x, s.y + 1.01, z);
    padre.add(tetera);
    etiqueta(padre, 'Tetera de Utah', x, s.y + 2.45, z, 1.5);
    const [xm, zm] = mundo(0.6, 3.0);
    etiqueta(padre, 'Matraz · models/matraz.obj', xm, s.y + 2.45, zm, 2.6);
    const [xb, zb] = mundo(W / 2 - 2.2, 2.95);
    burbujas(padre, xb, s.y, zb);
    gente(L, W / 2 + 2.0, 4.0, 0, -1, 'parado', { camisa: 0xf4f4f4 }); // alguien con bata
  }
  techoLuces(L, s.alto);
}

// Letrero pequeño sobre un muro lateral de la sala
function letreroL(padre, s, lado, v, y, lineas, op, w, h) {
  const { aMundo, W, U } = s.marco;
  const u = lado === 'izq' ? 0.13 : W - 0.13;
  const [x, z] = aMundo(u, v);
  const n = lado === 'izq' ? U : [-U[0], -U[1]];
  letrero(padre, lineas, x, s.y + y, z, w, h, Math.atan2(n[0], n[1]), { ancho: 512, alto: 170, borde: null, ...op });
}
const liquidos = new Map();
function matLiquido(c) {
  if (!liquidos.has(c)) liquidos.set(c, new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.15 }));
  return liquidos.get(c);
}
function burbujas(padre, x, y, z) {
  const vaso = new THREE.CylinderGeometry(0.09, 0.08, 0.24, 20, 1, true);
  vaso.translate(x, y + 1.04, z);
  geoALote(vaso, M.vidrio);
  const liq = new THREE.CylinderGeometry(0.085, 0.078, 0.16, 20);
  liq.translate(x, y + 1.0, z);
  geoALote(liq, matLiquido(0x3fa7ff));
  const n = 60;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 0.12; pos[i * 3 + 1] = Math.random() * 0.16; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.85 }));
  pts.position.set(x, y + 0.92, z);
  padre.add(pts);
  animables.push((t, dt) => {
    for (let i = 0; i < n; i++) { let yy = pos[i * 3 + 1] + dt * (0.05 + (i % 5) * 0.02); if (yy > 0.16) yy = 0; pos[i * 3 + 1] = yy; }
    g.attributes.position.needsUpdate = true;
  });
}

function oficina(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo, lateral, mundo, rotMira } = L;
  const uc = W / 2;
  cajaL(uc - 0.9, uc + 0.9, 0, 0.76, D - 2.3, D - 1.5, M.madera, { colision: true });          // escritorio
  cajaL(uc - 0.3, uc + 0.3, 0.76, 1.1, D - 1.75, D - 1.7, M.negro);                             // monitor
  cajaL(uc - 0.25, uc + 0.25, 0, 1.1, D - 1.2, D - 0.75, M.tela, { colision: true });          // sillón
  for (const du of [-0.5, 0.5]) cajaL(uc + du - 0.22, uc + du + 0.22, 0, 0.46, D - 3.3, D - 2.9, M.telaRoja); // sillas de visita
  cajaL(0.12, 0.55, 0, 2.0, 1.0, Math.min(D - 0.5, 3.5), M.madera, { colision: true });        // estante
  const titulo = s.nombre.replace('Escuela de ', 'Dirección de la Escuela de ');
  const ancho = Math.min(W - 1.2, 3.6);
  const [x, z] = mundo(uc, D - 0.14);
  letrero(padre, s.id === 'decanato' ? ['DECANATO', 'Facultad de Ciencias · UNI'] : [titulo.toUpperCase()], x, s.y + 2.25, z, ancho, ancho * 0.22, s.marco.rotHaciaPuerta, { ancho: 1024, alto: 224, fondo: '#7a1f2b', tam: s.id === 'decanato' ? 96 : 60, subtam: 44 });
  const [xp, zp] = mundo(W - 0.6, 0.8);
  geoALote(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 10).translate(xp, s.y + 0.25, zp), M.granate);
  geoALote(new THREE.IcosahedronGeometry(0.4, 0).translate(xp, s.y + 0.85, zp), M.planta);
  gente(L, uc, D - 1.0, 0, -1, 'sentado');
  techoLuces(L, s.alto);
}
// persona() recibe (x, y, z, rot, pose): adaptador para llamarla con el marco local
function gente(L, u, v, du, dv, pose, op) {
  const [x, z] = L.mundo(u, v);
  persona(x, L.y, z, L.rotMira(du, dv), pose, op);
}

function bano(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL } = L;
  cajaL(0.12, 0.7, 0, 0.85, 0.9, 3.4, M.blanco, { colision: true });                // lavatorios
  cajaL(0.12, 0.14, 1.2, 2.0, 0.9, 3.4, new THREE.MeshLambertMaterial({ color: 0xbfd6e0, emissive: 0x30383c })); // espejo
  const nc = Math.max(2, Math.floor((W - 0.4) / 1.2));
  for (let i = 0; i <= nc; i++) {
    const u = 0.2 + (i * (W - 0.4)) / nc;
    cajaL(u - 0.03, u + 0.03, 0.15, 2.0, D - 1.6, D - 0.12, M.azul, { colision: true });
  }
  for (let i = 0; i < nc; i++) {
    const u0 = 0.2 + (i * (W - 0.4)) / nc;
    cajaL(u0 + 0.1, u0 + (W - 0.4) / nc - 0.1, 0.15, 2.0, D - 1.62, D - 1.58, M.azul, { colision: true });
  }
  techoLuces(L, s.alto);
}

function cec(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo } = L;
  fondo(W / 2 - 4, 1.7, 3.4, 2.1, new THREE.MeshLambertMaterial({ map: T.texCorcho(), emissive: 0x202020 }));
  const [x, z] = L.mundo(W / 2 + 3, D - 0.14);
  letrero(padre, ['CEC', 'Centro de Estudiantes de Ciencias'], x, s.y + 2.05, z, 4.4, 1.3, s.marco.rotHaciaPuerta, { ancho: 1024, alto: 300, fondo: '#1f4e8c', tam: 150, subtam: 52 });
  // sillones alrededor de una mesa de centro
  const uc = W / 2 - 4.5, vc = D / 2 + 0.5;
  cajaL(uc - 0.6, uc + 0.6, 0, 0.42, vc - 0.4, vc + 0.4, M.madera, { colision: true });
  cajaL(uc - 1.4, uc + 1.4, 0, 0.45, vc + 1.0, vc + 1.8, M.telaRoja, { colision: true });
  cajaL(uc - 1.4, uc + 1.4, 0.45, 0.9, vc + 1.6, vc + 1.8, M.telaRoja);
  cajaL(uc - 2.4, uc - 1.6, 0, 0.45, vc - 1.0, vc + 0.8, M.telaRoja, { colision: true });
  gente(L, uc - 0.5, vc + 1.35, 0, -1, 'sentado');
  gente(L, uc + 0.6, vc + 1.35, 0, -1, 'sentado');
  gente(L, uc - 2.0, vc - 0.2, 1, 0, 'sentado');
  // mesa de ping-pong
  const up = W / 2 + 4.5, vp = D / 2;
  cajaL(up - 1.37, up + 1.37, 0.72, 0.76, vp - 0.76, vp + 0.76, new THREE.MeshLambertMaterial({ color: 0x1f6e4a }));
  cajaL(up - 0.02, up + 0.02, 0.76, 0.92, vp - 0.8, vp + 0.8, M.blanco);
  cajaL(up - 1.2, up + 1.2, 0, 0.72, vp - 0.05, vp + 0.05, M.metalOscuro);
  L.colL(up - 1.4, up + 1.4, vp - 0.8, vp + 0.8, 0, 0.8);
  gente(L, up - 1.9, vp, 1, 0, 'parado');
  gente(L, up + 1.9, vp, -1, 0, 'parado');
  techoLuces(L, s.alto);
}

// Cafetín (primer piso, parte izquierda): barra y cocina en el muro oeste, menú, microondas y mesas.
// El muro del fondo (fachada sur) está abierto a su terraza con toldo, frente a la pileta.
function cafetin(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, lateral, mundo } = L;
  // barra y cocina a lo largo del muro derecho (oeste)
  cajaL(W - 2.3, W - 1.6, 0, 1.05, 0.9, D - 0.6, M.granate, { colision: true });
  cajaL(W - 2.35, W - 1.55, 1.05, 1.1, 0.85, D - 0.55, M.madera);
  cajaL(W - 0.6, W - 0.12, 0, 0.9, 0.5, D - 0.4, M.metal, { colision: true });
  cajaL(W - 0.45, W - 0.12, 1.6, 2.4, 0.5, D - 0.4, M.blanco);
  lateral('der', 3.0, 1.75, 1.4, 1.75, new THREE.MeshLambertMaterial({ map: T.texMenu(), emissive: 0x303030 }));
  const [xm, zm] = mundo(W - 0.5, 3.0);
  etiqueta(padre, 'Menú del día', xm, s.y + 2.85, zm, 2.0);
  gente(L, W - 1.05, 2.2, -1, 0, 'parado', { camisa: 0xffffff });
  gente(L, W - 1.05, 5.0, -1, 0, 'parado', { camisa: 0xffffff });
  // fila de microondas en el muro izquierdo, para calentar el táper
  cajaL(0.12, 0.7, 0, 0.9, 1.0, 4.6, M.blanco, { colision: true });
  for (let v = 1.2; v < 4.4; v += 0.85) cajaL(0.15, 0.6, 0.9, 1.22, v, v + 0.6, M.metalOscuro);
  // mesas de 4
  let n = 0;
  for (const v of [1.7, 4.3])
    for (const u of [2.4, W - 3.6]) {
      if (L.pasillo(u - 1.1, u + 1.1)) continue;
      cajaL(u - 0.6, u + 0.6, 0.72, 0.76, v - 0.4, v + 0.4, M.madera);
      cajaL(u - 0.05, u + 0.05, 0, 0.72, v - 0.05, v + 0.05, M.metalOscuro);
      for (const du of [-0.35, 0.35]) for (const dv of [-0.7, 0.7]) cajaL(u + du - 0.18, u + du + 0.18, 0, 0.45, v + dv - 0.18, v + dv + 0.18, M.metalOscuro);
      colL(u - 0.8, u + 0.8, v - 0.95, v + 0.95, 0, 0.8);
      if (n++ % 2 === 0) { gente(L, u - 0.35, v - 0.75, 0, 1, 'sentado'); gente(L, u + 0.35, v + 0.75, 0, -1, 'sentado'); }
    }
  techoLuces(L, s.alto);
}

function tienda(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, fondo, lateral, mundo } = L;
  // mostrador que da al pasillo
  cajaL(0.2, W - 1.3, 0, 1.0, 1.1, 1.75, M.granate, { colision: true });
  cajaL(0.15, W - 1.25, 1.0, 1.05, 1.05, 1.8, M.madera);
  cajaL(0.2, W - 1.3, 1.05, 1.35, 1.2, 1.65, M.vidrio);
  // estantes con productos
  fondo(W / 2, 1.3, W - 0.6, 2.2, M.productos);
  lateral('izq', 3.6, 1.3, 2.6, 2.2, M.productos);
  lateral('der', 4.6, 1.3, 2.2, 2.2, M.productos);
  cajaL(W - 1.0, W - 0.2, 0, 1.9, D - 2.5, D - 1.6, new THREE.MeshLambertMaterial({ color: 0xc0392b, emissive: 0x200808 }), { colision: true }); // congeladora
  gente(L, W / 2 - 0.5, 2.6, 0, -1, 'parado', { camisa: 0xd9a441 });
  // fotocopiadora: aquí también sacan copias
  cajaL(0.3, 1.3, 0, 1.0, D - 2.4, D - 1.6, M.blanco, { colision: true });
  cajaL(0.35, 1.25, 1.0, 1.12, D - 2.35, D - 1.65, M.metalOscuro);
  cajaL(0.4, 1.2, 1.12, 1.15, D - 2.3, D - 1.7, M.vidrio);
  const [x, z] = mundo(W / 2, -0.14);
  letrero(padre, ['TIENDA DE WILLY', 'snacks · golosinas · COPIAS'], x, s.y + 2.72, z, 3.6, 0.7, s.marco.rotHaciaPuerta, { ancho: 1024, alto: 214, fondo: '#d9a441', color: '#3a1f0a', borde: '#7a1f2b', tam: 92, subtam: 44 });
  techoLuces(L, s.alto);
}

function biblioteca(padre, s, libros) {
  const L = local(padre, s);
  const { W, D, cajaL, mundo } = L;
  // estantes: al fondo, a los costados y dos estantes dobles
  const estantes = [
    [0.15, W - 0.15, D - 0.55, D - 0.12],
    [0.12, 0.55, 2.2, D - 0.6],
    [W - 0.55, W - 0.12, 2.2, D - 0.6],
    [1.6, W / 2 - 1.4, D - 3.2, D - 2.6],
    [W / 2 + 1.4, W - 1.6, D - 3.2, D - 2.6],
  ];
  for (const [u0, u1, v0, v1] of estantes) {
    cajaL(u0, u1, 0, 2.2, v0, v1, M.madera, { colision: true });
    libros.push({ s, u0, u1, v0, v1 });
  }
  for (const [u0, u1] of [[1.4, W / 2 - 1.4], [W / 2 + 1.4, W - 1.4]]) {
    if (u1 - u0 < 1.2) continue;
    for (const v of [2.4, 4.8]) {
      mesaL(L, u0, u1, v, v + 1.1, 0.76);
      for (let u = u0 + 0.5; u < u1 - 0.3; u += 0.9) {
        cajaL(u - 0.2, u + 0.2, 0, 0.46, v - 0.55, v - 0.15, M.tela);
        cajaL(u - 0.2, u + 0.2, 0, 0.46, v + 1.25, v + 1.65, M.tela);
      }
    }
  }
  gente(L, 2.3, 2.0, 0, 1, 'sentado');
  gente(L, W - 3.2, 4.4, 0, 1, 'sentado');
  // vitrina con el libro de los 50 años
  const uc = s.puertaU, v = D - 4.4;
  cajaL(uc - 0.7, uc + 0.7, 0, 1.0, v - 0.35, v + 0.35, M.madera, { colision: true });
  cajaL(uc - 0.65, uc + 0.65, 1.0, 1.7, v - 0.3, v + 0.3, M.vidrio);
  const [x, z] = mundo(uc, v);
  const libro = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.47), new THREE.MeshLambertMaterial({ map: T.texLibro(), emissive: 0x303030 }));
  libro.position.set(x, s.y + 1.3, z);
  libro.rotation.y = s.marco.rotHaciaPuerta;
  padre.add(libro);
  etiqueta(padre, '"50 años de la Facultad de Ciencias"', x, s.y + 2.15, z, 3);
  techoLuces(L, s.alto);
}

// Libros: un solo InstancedMesh para todos los estantes
function crearLibros(padre, lista) {
  const max = 4000;
  const g = new THREE.BoxGeometry(1, 1, 1);
  g.translate(0, 0.5, 0);
  const libros = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ emissive: 0x202020 }), max);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  let n = 0, sem = 99;
  const r = () => ((sem = (sem * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (const { s, u0, u1, v0, v1 } of lista) {
    const [xa, za] = s.marco.aMundo(u0, v0), [xb, zb] = s.marco.aMundo(u1, v1);
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), z0 = Math.min(za, zb), z1 = Math.max(za, zb);
    const largoX = x1 - x0 > z1 - z0; // eje mayor del estante
    for (const yN of [0.08, 0.5, 0.92, 1.34, 1.76]) {
      const largo = largoX ? x1 - x0 : z1 - z0, fondo = largoX ? z1 - z0 : x1 - x0;
      let c = 0.05;
      while (c < largo - 0.08 && n < max) {
        const ancho = 0.025 + r() * 0.045, alto = 0.24 + r() * 0.13;
        if (r() < 0.06) { c += 0.12; continue; }
        const prof = Math.min(0.3, fondo * 0.8);
        if (largoX) m4.makeScale(ancho, alto, prof).setPosition(x0 + c + ancho / 2, s.y + yN, (z0 + z1) / 2);
        else m4.makeScale(prof, alto, ancho).setPosition((x0 + x1) / 2, s.y + yN, z0 + c + ancho / 2);
        libros.setMatrixAt(n, m4);
        col.setHSL(r(), 0.35 + r() * 0.35, 0.28 + r() * 0.3);
        libros.setColorAt(n, col);
        n++;
        c += ancho + 0.004;
      }
    }
  }
  libros.count = n;
  padre.add(libros);
  return n;
}

function salaProfes(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, colL, fondo } = L;
  const uc = W / 2, v0 = D * 0.55, v1 = D - 2.0;
  cajaL(uc - 1.0, uc + 1.0, 0.72, 0.77, v0, v1, M.madera);
  cajaL(uc - 0.9, uc + 0.9, 0, 0.72, v0 + 0.1, v1 - 0.1, M.madera);
  colL(uc - 1.6, uc + 1.6, v0 - 0.2, v1 + 0.2, 0, 0.9);
  for (let v = v0 + 0.4; v < v1 - 0.2; v += 0.8) {
    cajaL(uc - 1.5, uc - 1.1, 0, 0.9, v - 0.2, v + 0.2, M.tela);
    cajaL(uc + 1.1, uc + 1.5, 0, 0.9, v - 0.2, v + 0.2, M.tela);
  }
  gente(L, uc - 1.3, v0 + 1.2, 1, 0, 'sentado', { camisa: 0xe6e6e6 });
  gente(L, uc + 1.3, v0 + 2.8, -1, 0, 'sentado', { camisa: 0x4b4f56 });
  cajaL(0.12, 0.6, 0, 2.0, 2.0, 2.0 + 6, M.casilleros, { colision: true, uv: [1, 2] });
  cajaL(W - 1.4, W - 0.12, 0, 0.9, D - 1.0, D - 0.12, M.madera, { colision: true }); // cafetera
  cajaL(W - 1.2, W - 0.9, 0.9, 1.3, D - 0.6, D - 0.3, M.metal);
  fondo(uc, 1.7, 3, 1.2, M.blanco);
  techoLuces(L, s.alto);
}

function astronomia(padre, s) {
  const L = local(padre, s);
  const { W, D, cajaL, fondo, mundo } = L;
  fondo(W / 2, 1.7, 2.2, 2.2, new THREE.MeshLambertMaterial({ map: T.texPlanisferio(), emissive: 0x303030 }));
  // telescopio en trípode
  const [x, z] = mundo(W / 2 + 2.4, D - 2.2);
  const g = new THREE.Group();
  g.position.set(x, s.y, z);
  for (let k = 0; k < 3; k++) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.3, 6), M.metalOscuro);
    pata.position.set(Math.cos((k * 2 * Math.PI) / 3) * 0.25, 0.6, Math.sin((k * 2 * Math.PI) / 3) * 0.25);
    pata.rotation.z = Math.cos((k * 2 * Math.PI) / 3) * 0.35;
    pata.rotation.x = -Math.sin((k * 2 * Math.PI) / 3) * 0.35;
    g.add(pata);
  }
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.1, 20), M.blanco);
  tubo.position.y = 1.4;
  tubo.rotation.z = 0.9;
  g.add(tubo);
  padre.add(g);
  agregarColisionador(x - 0.4, x + 0.4, z - 0.4, z + 0.4, s.y, s.y + 2);
  animables.push((t) => (g.rotation.y = Math.sin(t * 0.2) * 0.8));
  // maquetas de planetas
  const planetas = [[0.25, 0xf2c14e], [0.08, 0x9e9e9e], [0.12, 0xe0b080], [0.13, 0x3f7fd0], [0.1, 0xc0502a]];
  planetas.forEach(([r, c], i) => {
    const [px, pz] = mundo(1.0 + i * 0.7, D - 0.6);
    geoALote(new THREE.SphereGeometry(r, 16, 12).translate(px, s.y + 1.1 + r, pz), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.1 }));
  });
  cajaL(0.3, 4.2, 0, 1.1, D - 0.9, D - 0.3, M.madera, { colision: true });
  techoLuces(L, s.alto);
}

// ------------------------------------------------------------------ casilleros del pasillo (piso 1, ala derecha)
export function casillerosPasillo(padre, x0, x1, zMuro, haciaZ, y, evitar = []) {
  const prof = 0.45;
  const za = haciaZ > 0 ? zMuro + 0.1 : zMuro - 0.1 - prof, zb = za + prof;
  let cur = x0;
  const tramos = [];
  for (const [a, b] of evitar) { if (a > cur) tramos.push([cur, a]); cur = b; }
  if (cur < x1) tramos.push([cur, x1]);
  for (const [a, b] of tramos) caja(padre, a, b, y, y + 2.0, za, zb, M.casilleros, { colision: true, uv: [1, 2] });
}

// ------------------------------------------------------------------ aula escalonada (Pabellón R)
function aulaEscalonada(padre, s) {
  const { x0: a, x1: b, z0, z1, y } = s;
  const plat = b - 3.2; // borde de la zona plana del frente
  const nGradas = 7;
  for (let k = 1; k <= nGradas; k++) {
    const xe = plat - (k - 1) * 1.5, xw = k === nGradas ? a : plat - k * 1.5;
    const h = 0.18 * k;
    caja(padre, xw, xe, y, y + h, z0, z1, [M.madera, M.madera, M.pisoRojo, M.madera, M.madera, M.madera], {});
    agregarSuelo(xw, xe, z0, z1, y + h);
    {
      // mesa corrida y banca en el borde de la grada
      const zA = z0 + 0.6, zB = z1 - 2.3;
      caja(padre, xe - 0.55, xe - 0.1, y + h + 0.72, y + h + 0.77, zA, zB, M.madera, {});
      caja(padre, xe - 0.5, xe - 0.45, y + h, y + h + 0.72, zA, zB, M.madera, {});
      caja(padre, xe - 1.25, xe - 0.9, y + h + 0.42, y + h + 0.47, zA, zB, M.madera, {});
      caja(padre, xe - 1.1, xe - 1.05, y + h, y + h + 0.42, zA, zB, M.metalOscuro, {});
      agregarColisionador(xe - 1.3, xe - 0.08, zA, zB, y + h, y + h + 0.8);
    }
  }
  // pizarra de tiza en el muro este
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), matPizarra(s.nivel === 1 ? 'mate' : 'fisica'));
  piz.position.set(b - 0.14, y + 1.85, (z0 + z1) / 2 - 1);
  piz.rotation.y = -Math.PI / 2;
  padre.add(piz);
  caja(padre, b - 0.3, b - 0.13, y + 0.95, y + 1.0, (z0 + z1) / 2 - 5.5, (z0 + z1) / 2 + 3.5, M.metalOscuro, {});
  caja(padre, b - 2.4, b - 1.4, y, y + 0.8, (z0 + z1) / 2 - 1.5, (z0 + z1) / 2 + 0.5, M.madera, { colision: true }); // pupitre del profesor
  for (let x = a + 2; x < b; x += 4) caja(padre, x - 0.6, x + 0.6, y + s.alto - 0.03, y + s.alto - 0.01, (z0 + z1) / 2 - 0.15, (z0 + z1) / 2 + 0.15, M.luzTecho, {});
  // algunos alumnos
  if (s.id === 'aulaR') {
    for (let k = 2; k <= 6; k += 2) {
      const xe = plat - (k - 1) * 1.5, h = 0.18 * k;
      for (let zz = z0 + 1.5; zz < z1 - 3; zz += 3.2) persona(xe - 1.05, y + h + 0.02, zz + (k % 4), Math.PI / 2, 'sentado');
    }
    persona(b - 2.6, y, (z0 + z1) / 2 + 1.5, Math.PI / 2 + Math.PI, 'parado', { camisa: 0x4b4f56 });
  }
}

// ------------------------------------------------------------------ entrada
export async function amoblar(padre, salas) {
  const libros = [];
  for (const s of salas) {
    switch (s.tipo) {
      case 'aula': aula(padre, s); break;
      case 'labFisica': labFisica(padre, s); break;
      case 'labCC': labCC(padre, s); break;
      case 'labQuimica': await labQuimica(padre, s); break;
      case 'oficina': oficina(padre, s); break;
      case 'bano': bano(padre, s); break;
      case 'cec': cec(padre, s); break;
      case 'cafetin': cafetin(padre, s); break;
      case 'tienda': tienda(padre, s); break;
      case 'biblioteca': biblioteca(padre, s, libros); break;
      case 'salaProfes': salaProfes(padre, s); break;
      case 'astronomia': astronomia(padre, s); break;
      case 'aulaEscalonada': aulaEscalonada(padre, s); break;
    }
  }
  if (matOsc) animables.push((t) => (matOsc.uniforms.uTiempo.value = t));
  const nLibros = crearLibros(padre, libros);
  return { nLibros, antesDeRender: (r, c) => extras.antesDeRender.forEach((f) => f(r, c)) };
}
