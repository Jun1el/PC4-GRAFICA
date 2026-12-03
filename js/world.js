// Exterior: cielo, luces, terreno, Av. Túpac Amaru, cerco, Puerta N.° 5 con control de seguridad,
// explanada, parque, árboles y faroles. Los edificios se construyen en edificios.js.
import * as THREE from 'three';
import { caja, muro, letrero, agregarColisionador, agregarRectMapa, geoALote } from './builder.js';
import { M, matsNoche, animables, crearMateriales } from './materiales.js';
import { crearMaterialCielo } from './shaders.js';
import { texVallas } from './textures.js';
import { persona } from './mobiliario.js';
import { FC, BIB, PR, huecosTerrenoFC } from './edificios.js';

export { M, matsNoche, animables };

// Zonas sin terreno a nivel 0 (edificios con sótano): el suelo lo dan sus losas
export const sinTerreno = [];
// Límites del campus
export const CAMPUS = { x0: -92, x1: 72, z0: -26, z1: 66 };
// Detector de metales (para el evento al cruzarlo)
export const detector = { x0: -9.95, x1: -8.45, z: 61, luz: null };

function piso(padre, x0, x1, z0, z1, y, material, escala = 2) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / escala, -pos.getZ(i) / escala);
  geoALote(g, material);
}

// Terreno con huecos donde están los sótanos
function terreno(padre) {
  const forma = new THREE.Shape();
  forma.moveTo(-300, -300); forma.lineTo(300, -300); forma.lineTo(300, 300); forma.lineTo(-300, 300); forma.lineTo(-300, -300);
  // en la forma, el eje y es -z del mundo
  const poligonos = [...huecosTerrenoFC().pol, [[BIB.x0, BIB.z0], [BIB.x1, BIB.z0], [BIB.x1, BIB.z1], [BIB.x0, BIB.z1]]];
  for (const pts of poligonos) {
    const h = new THREE.Path();
    pts.forEach(([x, z], i) => (i ? h.lineTo(x, -z) : h.moveTo(x, -z)));
    h.lineTo(pts[0][0], -pts[0][1]);
    forma.holes.push(h);
  }
  sinTerreno.push(...huecosTerrenoFC().rects, [BIB.x0, BIB.x1, BIB.z0, BIB.z1]);
  const g = new THREE.ShapeGeometry(forma);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 4, -pos.getZ(i) / 4);
  const m = new THREE.Mesh(g, M.pasto);
  m.receiveShadow = true;
  padre.add(m);
}

function arboles(padre, evitar, dentro = null, n = 150, semilla = 12345) {
  const troncoG = new THREE.CylinderGeometry(0.18, 0.25, 2.2, 7);
  troncoG.translate(0, 1.1, 0);
  const copaG = new THREE.IcosahedronGeometry(1.7, 0);
  copaG.translate(0, 3.5, 0);
  const troncos = new THREE.InstancedMesh(troncoG, M.troncos, n);
  const copas = new THREE.InstancedMesh(copaG, M.copas, n);
  troncos.castShadow = copas.castShadow = true;
  let s = semilla;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const [ax0, ax1, az0, az1] = dentro ?? [CAMPUS.x0 + 2, CAMPUS.x1 - 2, CAMPUS.z0 + 2, CAMPUS.z1 - 4];
  let i = 0, intentos = 0;
  while (i < n && intentos < 8000) {
    intentos++;
    const x = ax0 + r() * (ax1 - ax0), z = az0 + r() * (az1 - az0);
    if (evitar.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
    const k = 0.8 + r() * 0.6;
    e.set(0, r() * Math.PI * 2, 0);
    q.setFromEuler(e);
    m.compose(p.set(x, 0, z), q, sc.set(k, k * (0.85 + r() * 0.4), k));
    troncos.setMatrixAt(i, m);
    copas.setMatrixAt(i, m);
    copas.setColorAt(i, col.setHSL(0.25 + r() * 0.07, 0.4 + r() * 0.15, 0.34 + r() * 0.12));
    agregarColisionador(x - 0.3 * k, x + 0.3 * k, z - 0.3 * k, z + 0.3 * k, 0, 3);
    i++;
  }
  troncos.count = copas.count = i;
  padre.add(troncos, copas);
}

function farol(x, z, lamparas) {
  caja(null, x - 0.07, x + 0.07, 0, 4.2, z - 0.07, z + 0.07, M.metalOscuro, { colision: true });
  const mat = new THREE.MeshLambertMaterial({ color: 0xfff1cf, emissive: 0xffd88a, emissiveIntensity: 0.05 });
  lamparas.push(mat);
  geoALote(new THREE.SphereGeometry(0.28, 12, 8).translate(x, 4.35, z), mat);
}

function banca(x, z, rotY) {
  const g = [];
  const add = (w, h, d, px, py, pz, mat) => {
    const b = new THREE.BoxGeometry(w, h, d);
    b.translate(px, py, pz);
    b.rotateY(rotY);
    b.translate(x, 0, z);
    geoALote(b, mat);
  };
  add(1.8, 0.08, 0.5, 0, 0.45, 0, M.madera);
  add(1.8, 0.45, 0.06, 0, 0.75, -0.24, M.madera);
  add(0.08, 0.45, 0.45, -0.8, 0.22, 0, M.metalOscuro);
  add(0.08, 0.45, 0.45, 0.8, 0.22, 0, M.metalOscuro);
  const c = Math.abs(Math.sin(rotY)) > 0.5;
  agregarColisionador(x - (c ? 0.35 : 1), x + (c ? 0.35 : 1), z - (c ? 1 : 0.35), z + (c ? 1 : 0.35), 0, 1);
}

// ------------------------------------------------------------------ Puerta N.° 5 y control de seguridad
// Según las fotos: dos pilares altos rematados en arco, viga alta con las letras de la UNI, viga baja que une
// los cuatro pilares, rejas verdes con rombos a los costados, vallas metálicas, conos y pluma vehicular.
const ZP = 66; // línea del cerco

// Valla metálica de control de multitudes entre dos puntos (horizontal o vertical)
function valla(x0, z0, x1, z1) {
  const largo = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(largo / 2.2));
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    const xa = x0 + (x1 - x0) * a, za = z0 + (z1 - z0) * a, xb = x0 + (x1 - x0) * b, zb = z0 + (z1 - z0) * b;
    const ex = xa === xb ? 0.03 : 0, ez = za === zb ? 0.03 : 0;
    caja(null, Math.min(xa, xb) + (ex ? -ex : 0.04), Math.max(xa, xb) + (ex ? ex : -0.04), 0.12, 1.1, Math.min(za, zb) + (ez ? -ez : 0.04), Math.max(za, zb) + (ez ? ez : -0.04), M.rejaGris, { uv: [1, 1] });
    caja(null, Math.min(xa, xb) - 0.03, Math.max(xa, xb) + 0.03, 1.06, 1.12, Math.min(za, zb) - 0.03, Math.max(za, zb) + 0.03, M.galvanizado, {});
    for (const t of [0.08, 0.92]) {
      const x = xa + (xb - xa) * t, z = za + (zb - za) * t;
      caja(null, x - 0.04, x + 0.04, 0, 0.12, z - 0.35, z + 0.35, M.galvanizado, {});
    }
  }
  agregarColisionador(Math.min(x0, x1) - 0.05, Math.max(x0, x1) + 0.05, Math.min(z0, z1) - 0.05, Math.max(z0, z1) + 0.05, 0, 1.12);
}

function cono(x, z) {
  geoALote(new THREE.ConeGeometry(0.17, 0.62, 16).translate(x, 0.36, z), M.naranja);
  geoALote(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 16).translate(x, 0.42, z), M.blanco);
  caja(null, x - 0.22, x + 0.22, 0, 0.05, z - 0.22, z + 0.22, M.negro, {});
}

// pilar alto: dos patas (adelante y atrás) unidas arriba por un arco semicircular en el plano y-z
function pilarArco(padre, x) {
  const w = 0.9, z0 = ZP - 1.2, z1 = ZP + 1.2, alto = 8.6, pata = 0.5;
  caja(padre, x - w / 2, x + w / 2, 0, alto, z0, z0 + pata, M.concretoPortal, { colision: true });
  caja(padre, x - w / 2, x + w / 2, 0, alto, z1 - pata, z1, M.concretoPortal, { colision: true });
  caja(padre, x - w / 2 + 0.08, x + w / 2 - 0.08, 0, 7.0, z0 + pata, z1 - pata, M.concretoPortal, { colision: true }); // tabique entre patas
  const arco = new THREE.Shape();
  arco.moveTo(1.2, 0);
  arco.absarc(0, 0, 1.2, 0, Math.PI, false);
  arco.lineTo(-0.7, 0);
  arco.absarc(0, 0, 0.7, Math.PI, 0, true);
  arco.lineTo(1.2, 0);
  const g = new THREE.ExtrudeGeometry(arco, { depth: w, bevelEnabled: false, curveSegments: 24 });
  // la forma está en el plano x-y; se gira para que el arco quede en el plano z-y
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  g.translate(x, alto, ZP);
  geoALote(g, M.concretoPortal);
}

function puerta5(padre, lamparas) {
  // pilares altos, pilares bajos y vigas
  for (const x of [-5.3, 5.3]) pilarArco(padre, x);
  for (const x of [-13.4, 13.4]) caja(padre, x - 0.45, x + 0.45, 0, 6.9, ZP - 0.45, ZP + 0.45, M.concretoPortal, { colision: true });
  caja(padre, -4.85, 4.85, 7.0, 8.3, ZP - 0.4, ZP + 0.4, M.concretoPortal, {});    // viga alta con letras
  caja(padre, -13.9, 13.9, 5.3, 6.0, ZP - 0.35, ZP + 0.35, M.concretoPortal, {});  // viga baja
  caja(padre, -4.85, 4.85, 6.0, 7.0, ZP - 0.05, ZP + 0.05, M.blanco, {});          // panel blanco bajo la viga
  const opLetras = { ancho: 2048, alto: 128, tam: 104, fondo: null, borde: null, color: '#6a1622' };
  letrero(padre, ['UNIVERSIDAD NACIONAL DE INGENIERÍA'], 0, 7.65, ZP + 0.42, 9.2, 0.62, 0, opLetras);
  letrero(padre, ['UNIVERSIDAD NACIONAL DE INGENIERÍA'], 0, 7.65, ZP - 0.42, 9.2, 0.62, Math.PI, opLetras);
  letrero(padre, ['PUERTA 5'], 13.4, 4.2, ZP + 0.46, 0.85, 0.3, 0, { ancho: 256, alto: 90, tam: 60, fondo: null, borde: null, color: '#2b2b30' });

  // rejas verdes con rombos: derecha cerrada, izquierda con una hoja abierta para el paso peatonal
  caja(padre, 5.75, 12.95, 0, 2.6, ZP - 0.06, ZP + 0.06, M.rejaVerde, { colision: true, uv: [2, 2.6] });
  caja(padre, -12.95, -10.4, 0, 2.6, ZP - 0.06, ZP + 0.06, M.rejaVerde, { colision: true, uv: [2, 2.6] });
  caja(padre, -7.9, -5.75, 0, 2.6, ZP - 0.06, ZP + 0.06, M.rejaVerde, { colision: true, uv: [2, 2.6] });
  caja(padre, -12.9, -10.6, 0, 2.6, ZP + 0.25, ZP + 0.37, M.rejaVerde, { uv: [2, 2.6] }); // hoja corrida sobre la parte fija
  for (const x of [-10.4, -7.9]) caja(padre, x - 0.08, x + 0.08, 0, 2.7, ZP - 0.1, ZP + 0.1, M.verdeReja, {});

  // pisos: pista central (vehicular) y veredas peatonales
  piso(padre, -4.8, 4.8, 54, 69.5, 0.03, M.asfalto, 4);
  piso(padre, -13.4, -4.8, 56, 66, 0.032, M.vereda, 2);
  piso(padre, 4.8, 13.4, 56, 66, 0.032, M.vereda, 2);
  for (const x of [-4.9, 4.9]) caja(padre, x - 0.12, x + 0.12, 0, 0.14, 56, 69.4, M.amarilloVia, {}); // sardineles amarillos
  caja(padre, -4.8, 4.8, 0.035, 0.045, 64.9, 65.2, M.amarilloVia, {});

  // --- control peatonal (lado izquierdo): vallas, detector de metales, caseta y vigilante ---
  const cx = -9.2;
  valla(cx - 1.0, 57.6, cx - 1.0, 60.7);
  valla(cx - 1.0, 61.3, cx - 1.0, 65.7);
  valla(cx + 1.0, 57.6, cx + 1.0, 60.7);
  valla(cx + 1.0, 61.3, cx + 1.0, 65.7);
  valla(cx + 1.05, 65.0, -4.95, 65.0);       // cierra el paso hacia la pista
  caja(padre, cx - 1.05, cx - 0.75, 0, 2.25, 60.7, 61.3, M.blanco, { colision: true });
  caja(padre, cx + 0.75, cx + 1.05, 0, 2.25, 60.7, 61.3, M.blanco, { colision: true });
  caja(padre, cx - 1.05, cx + 1.05, 2.25, 2.5, 60.7, 61.3, M.blanco, {});
  const luz = new THREE.MeshLambertMaterial({ color: 0x222222, emissive: 0xff3030, emissiveIntensity: 0.6 });
  detector.luz = luz;
  detector.x0 = cx - 0.75; detector.x1 = cx + 0.75; detector.z = 61;
  geoALote(new THREE.BoxGeometry(0.5, 0.1, 0.12).translate(cx, 2.55, 61.32), luz);
  letrero(padre, ['DETECTOR DE METALES'], cx, 2.38, 61.32, 1.9, 0.2, 0, { ancho: 768, alto: 80, tam: 52, fondo: '#2b2b30' });
  [[cx - 1.6, 66.9], [cx + 1.6, 66.9], [cx + 2.3, 64.2], [-3.6, 67.5], [-2.2, 67.5], [-0.8, 67.5], [3.6, 63.0]].forEach(([x, z]) => cono(x, z));
  // caseta de seguridad (beige, a la izquierda, como en la foto)
  const mc = [M.fachadaCaseta, M.fachadaCaseta, M.techo, M.techo, M.fachadaCaseta, M.fachadaCaseta];
  caja(padre, -17.4, -13.9, 0, 2.8, 57.4, 62.6, mc, { colision: true, uv: [6, 5.4] });
  caja(padre, -17.7, -13.6, 2.8, 3.0, 57.1, 62.9, M.techo, {});
  letrero(padre, ['SEGURIDAD'], -13.88, 2.25, 60, 2, 0.4, Math.PI / 2, { ancho: 512, alto: 100, tam: 64, fondo: '#1b2a4a' });
  persona(-11.4, 0, 60.2, Math.PI / 2, 'parado', { camisa: 0x1b2a4a, pantalon: 0x1b1b22, gorra: true }); // vigilante
  agregarColisionador(-11.7, -11.1, 59.9, 60.5, 0, 1.8);
  persona(-12.2, 0, 63.4, Math.PI / 2 + 0.6, 'parado', { camisa: 0x1b2a4a, pantalon: 0x1b1b22, gorra: true });
  agregarColisionador(-12.5, -11.9, 63.1, 63.7, 0, 1.8);

  // --- pluma vehicular (rayas rojas y blancas) ---
  caja(padre, -4.6, -4.2, 0, 1.2, 63.3, 63.7, M.amarilloVia, { colision: true });
  for (let k = 0; k < 9; k++) {
    const x0 = -4.2 + k * 0.94;
    caja(padre, x0, x0 + 0.94, 0.98, 1.1, 63.45, 63.55, k % 2 ? M.blanco : M.granate, {});
  }
  agregarColisionador(-4.6, 4.8, 63.35, 63.65, 0.9, 1.15);
  // la pista también se cierra a peatones con vallas antes de la pluma
  valla(-4.75, 64.4, -0.6, 64.4);
  valla(0.6, 64.4, 4.75, 64.4);
  farol(-15, 64.5, lamparas);
  farol(15, 64.5, lamparas);
}

// ------------------------------------------------------------------ parque
function parque(padre, lamparas) {
  // caminos
  piso(padre, -74, -34, 42.4, 46.5, 0.025, M.vereda, 2);   // borde sur, sigue a la explanada
  piso(padre, -52, -48, 2.5, 42.4, 0.025, M.vereda, 2);    // hacia el Pabellón R
  piso(padre, -74, -34, 23.5, 27, 0.025, M.vereda, 2);     // cruce este-oeste
  agregarRectMapa(-74, -34, 4, 42.4, '#5c8a3e', 'Parque', 'parque');
  agregarRectMapa(-52, -48, 2.5, 42.4, '#8d877b', null, 'camino');
  agregarRectMapa(-74, -34, 23.5, 27, '#8d877b', null, 'camino');
  agregarRectMapa(-74, -34, 42.4, 46.5, '#8d877b', null, 'camino');
  // bancas a lo largo de los caminos
  for (const x of [-68, -60, -44, -38]) { banca(x, 22.6, Math.PI); banca(x, 27.9, 0); }
  for (const z of [10, 17, 33, 38]) { banca(-53.0, z, Math.PI / 2); banca(-47.0, z, -Math.PI / 2); }
  // gente descansando
  const gente = [
    [-62, 15, 0.4, 'echado'], [-58.5, 12.5, 1.9, 'echado'], [-40, 34, -0.6, 'echado'], [-66, 34, 2.5, 'echado'],
    [-42, 13, 0.3, 'suelo'], [-41, 14.6, Math.PI + 0.3, 'suelo'], [-43.1, 14.4, 2.0, 'suelo'],
    [-61, 36, -1.0, 'suelo'], [-59.8, 37.2, 2.4, 'suelo'],
    [-68, 22.25, Math.PI, 'sentado'], [-44, 28.25, 0, 'sentado'], [-53.35, 17, Math.PI / 2, 'sentado'],
    [-46.6, 33, -Math.PI / 2, 'sentado'], [-38.6, 22.25, Math.PI, 'sentado'],
    [-40.6, 47.6, Math.PI / 2, 'parado'], [-39.6, 47.8, -Math.PI / 2, 'parado'],
  ];
  gente.forEach(([x, z, r, p]) => persona(x, 0, z, r, p));
  // árboles del parque
  arboles(padre, [[-54, -46, 0, 48], [-76, -26, 21.5, 29], [-76, -26, 40.5, 48], [-64, -56, 10, 18], [-45, -36, 10, 17], [-43, -37, 31, 37], [-69, -63, 31, 37], [-64, -57, 34, 39]], [-73, -35, 5, 41], 45, 777);
  [[-50, 8], [-50, 20], [-50, 34], [-62, 28.6], [-40.5, 28.8], [-62, 47.2], [-40, 47.2]].forEach(([x, z]) => farol(x + (x === -50 ? -2.4 : 0), z, lamparas));
}

// ------------------------------------------------------------------ mundo
export function construirMundo(escena) {
  crearMateriales();
  M.flores = new THREE.MeshLambertMaterial({ color: 0xd94f8a });
  M.rejaGris = new THREE.MeshLambertMaterial({ map: texVallas(), alphaTest: 0.5, side: THREE.DoubleSide });
  const mundo = new THREE.Group();
  escena.add(mundo);

  // cielo con shader propio
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), crearMaterialCielo());
  cielo.frustumCulled = false;
  cielo.renderOrder = -10;
  escena.add(cielo);

  // luces
  const hemi = new THREE.HemisphereLight(0xd7e8ff, 0x8a8a78, 1.15);
  escena.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff2dc, 2.6);
  sol.position.set(45, 80, 35);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  Object.assign(sol.shadow.camera, { left: -100, right: 100, top: 100, bottom: -100, near: 10, far: 240 });
  sol.target.position.set(-10, 0, 20);
  sol.position.set(35, 80, 55);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.04;
  escena.add(sol, sol.target);
  cielo.material.uniforms.uSol.value.copy(sol.position).sub(sol.target.position).normalize();

  terreno(mundo);

  // avenida y ciudad
  piso(mundo, -300, 300, 66, 69.5, 0.02, M.vereda, 2);
  piso(mundo, -300, 300, 69.5, 86, 0.02, M.asfalto, 4);
  piso(mundo, -300, 300, 86, 89, 0.02, M.vereda, 2);
  letrero(mundo, ['AV. TÚPAC AMARU'], 18, 2.6, 68.2, 4, 0.8, Math.PI, { fondo: '#1f5a3a', tam: 120, borde: '#ffffff' });
  caja(mundo, 17.95, 18.05, 0, 2.2, 68.15, 68.25, M.metalOscuro, {});
  agregarColisionador(-300, 300, 68.6, 70);
  for (let k = -6; k <= 6; k++) {
    const x0 = k * 26 - 10, alto = 8 + ((((k * 7919) % 5) + 5) % 5) * 3.5;
    caja(mundo, x0, x0 + 20, 0, alto, 92, 110, [M.fachadaCiudad, M.fachadaCiudad, M.techo, M.techo, M.fachadaCiudad, M.fachadaCiudad], { uv: [8, 7] });
  }

  // cerco perimetral
  const { x0, x1, z0, z1 } = CAMPUS;
  muro(mundo, 'x', z1, x0, x1, 0, 2.4, M.reja, { grosor: 0.2, huecos: [[0, 27.7, 0, 2.4]], uv: [4, 2.4] });
  muro(mundo, 'x', z0, x0, x1, 0, 2.4, M.reja, { grosor: 0.2, uv: [4, 2.4] });
  muro(mundo, 'z', x0, z0, z1, 0, 2.4, M.reja, { grosor: 0.2, uv: [4, 2.4] });
  muro(mundo, 'z', x1, z0, z1, 0, 2.4, M.reja, { grosor: 0.2, uv: [4, 2.4] });

  const lamparas = [];
  puerta5(mundo, lamparas);

  // ~20 m desde el control hasta la Facultad: área verde con un camino recto a la entrada (según la foto)
  piso(mundo, -10.4, -8.0, 50, 57.6, 0.03, M.vereda, 2);
  piso(mundo, -13.4, -8, 50, 52.4, 0.031, M.vereda, 2);
  piso(mundo, -13.4, -10.6, 45, 52.4, 0.03, M.vereda, 2);   // camino recto a la entrada (izquierda)
  piso(mundo, -34, 68, 42.4, 45, 0.028, M.vereda, 2);   // vereda frente a la Facultad y la Biblioteca
  piso(mundo, 4.8, 70, 54, 59, 0.03, M.asfalto, 4);      // vía interna hacia el este
  piso(mundo, 50.6, 53.4, 45, 54, 0.03, M.vereda, 2);    // de la vía a la Biblioteca
  agregarRectMapa(-10.4, -8, 50, 57.6, '#8d877b', null, 'camino');
  agregarRectMapa(-13.4, -8, 50, 52.4, '#8d877b', null, 'camino');
  agregarRectMapa(-13.4, -10.6, 45, 52.4, '#8d877b', null, 'camino');
  agregarRectMapa(-34, 68, 42.4, 45, '#8d877b', null, 'camino');
  agregarRectMapa(-4.8, 4.8, 54, 66, '#55585e', null, 'camino');
  agregarRectMapa(4.8, 70, 54, 59, '#55585e', null, 'camino');
  agregarRectMapa(-13.4, -4.8, 56, 66, '#6f7aa0', null, 'control');
  // jardineras con flores a los lados del camino
  for (const [x0, x1, z0, z1] of [[-18.2, -14.2, 46.2, 49.2], [-9.8, -5.8, 46.2, 49.2]]) {
    caja(mundo, x0, x1, 0, 0.3, z0, z1, M.concreto, {});
    for (let x = x0 + 0.5; x < x1; x += 0.9) for (let z = z0 + 0.5; z < z1; z += 0.9)
      geoALote(new THREE.IcosahedronGeometry(0.38, 0).translate(x, 0.55, z), (Math.round(x * 3 + z) % 3) ? M.planta : M.flores);
  }
  [[-14, 53.4], [-10, 53.4], [-14, 45.6], [-10, 45.6], [32.5, 45.8], [36, 45.8], [-21, 45.8], [-7, 55.5]].forEach(([x, z]) => farol(x, z, lamparas));
  [[-20.5, 47.5, Math.PI / 2], [4.5, 47.5, -Math.PI / 2]].forEach(([x, z, r]) => banca(x, z, r));
  // estudiantes en el área verde de la entrada
  persona(-3, 0, 48, 0.5, 'suelo'); persona(-2, 0, 49.2, Math.PI + 0.4, 'suelo');
  persona(9, 0, 48.6, -1.2, 'echado');
  persona(-20.15, 0, 47.5, Math.PI / 2, 'sentado');
  persona(15, 0, 43.8, -Math.PI / 2, 'parado');
  persona(-6, 0, 53.4, Math.PI / 2, 'parado');
  arboles(mundo, [[-11, 2, 49, 58], [-22, -4, 44, 53.5], [4, 72, 53, 60], [-36, 70, 40, 45.6], [-4, 0, 46.5, 50.5], [3, 10.5, 46.5, 50], [17, 31, 44, 56]], [-26, 30, 46, 53.4], 16, 3131);

  parque(mundo, lamparas);
  // frente del Pabellón R
  piso(mundo, -82, -46, 2.5, 5, 0.026, M.vereda, 2);

  // árboles del resto del campus
  arboles(mundo, [
    [-33, 33, 19, 54], [35, 69, 21, 48], [-84, -43, -18, 6], [-20, 20, 40, 70], [-36, 72, 40, 60],
    [-76, -33, 3, 49], [-200, 200, 62, 200],
  ], null, 100, 4242);

  return { mundo, cielo, sol, hemi, lamparas };
}
