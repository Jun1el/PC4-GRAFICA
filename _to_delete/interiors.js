// Interiores: laboratorios y biblioteca del Pabellón R, equipos del CEMAT y luz del observatorio.
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { TeapotGeometry } from 'three/addons/geometries/TeapotGeometry.js';
import { caja, letrero, etiqueta, agregarColisionador } from './builder.js';
import { M, animables } from './world.js';
import * as T from './textures.js';
import { crearMaterialOsciloscopio, crearMaterialPlasma } from './shaders.js';

const G = 9.81;

function luzInterior(padre, x, y, z, intensidad = 22, techo = 3.59) {
  const l = new THREE.PointLight(0xfff3e2, intensidad, 0, 2);
  l.position.set(x, y, z);
  padre.add(l);
  // panel luminoso en el techo
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ color: 0xfffbf0 }));
  panel.rotation.x = Math.PI / 2;
  panel.position.set(x, techo, z);
  padre.add(panel);
  return l;
}

// Mesa: tablero + 4 patas. Devuelve el grupo.
function mesa(padre, x0, x1, z0, z1, alto = 0.9, matTablero = M.madera, colision = true) {
  const g = new THREE.Group();
  caja(g, x0, x1, alto - 0.05, alto, z0, z1, matTablero, {});
  const e = 0.05;
  [[x0 + e, z0 + e], [x1 - e, z0 + e], [x0 + e, z1 - e], [x1 - e, z1 - e]].forEach(([x, z]) =>
    caja(g, x - 0.03, x + 0.03, 0, alto - 0.05, z - 0.03, z + 0.03, M.metalOscuro, {}),
  );
  padre.add(g);
  if (colision) agregarColisionador(x0, x1, z0, z1);
  return g;
}

// Mesón de laboratorio con gabinete (macizo)
function meson(padre, x0, x1, z0, z1) {
  caja(padre, x0, x1, 0, 0.85, z0, z1, M.blanco, { colision: true });
  caja(padre, x0 - 0.03, x1 + 0.03, 0.85, 0.92, z0 - 0.03, z1 + 0.03, M.negro, {});
}

function silla(padre, x, z, rotY = 0) {
  const g = new THREE.Group();
  caja(g, -0.22, 0.22, 0.44, 0.5, -0.22, 0.22, M.metalOscuro, {});
  caja(g, -0.22, 0.22, 0.5, 0.95, 0.18, 0.22, M.metalOscuro, {});
  caja(g, -0.03, 0.03, 0, 0.44, -0.03, 0.03, M.metal, {});
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  padre.add(g);
}

// ------------------------------------------------------------------
// Laboratorio de Física General (x -20..-10)
// ------------------------------------------------------------------
function labFisica(p) {
  luzInterior(p, -15, 3.0, -1.5);
  // pizarra con fórmulas
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshLambertMaterial({ map: T.texPizarra(['T = 2π √(L / g)', 'ω = √(g / L)', 'F = m · a', 'E = h · ν']) }));
  piz.position.set(-15, 1.75, -5.84);
  p.add(piz);

  // --- Péndulo simple (rotación en z recalculada cada cuadro) ---
  const base = new THREE.Group();
  base.position.set(-17.5, 0, -4.4);
  caja(base, -0.9, 0.9, 0, 0.9, -0.4, 0.4, M.madera, {});
  caja(base, -0.75, -0.7, 0.9, 3.0, -0.03, 0.03, M.metal, {});
  caja(base, 0.7, 0.75, 0.9, 3.0, -0.03, 0.03, M.metal, {});
  caja(base, -0.75, 0.75, 2.95, 3.0, -0.03, 0.03, M.metal, {});
  p.add(base);
  agregarColisionador(-18.4, -16.6, -4.8, -4.0);
  const L = 1.4;
  const pivote = new THREE.Group();
  pivote.position.set(-17.5, 2.95, -4.4);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, L, 6), M.negro);
  hilo.position.y = -L / 2;
  const masa = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), M.metal);
  masa.position.y = -L;
  masa.castShadow = true;
  pivote.add(hilo, masa);
  p.add(pivote);
  const omega = Math.sqrt(G / L);
  animables.push((t) => {
    pivote.rotation.z = 0.35 * Math.cos(omega * t);
  });
  etiqueta(p, 'Péndulo · T = 2.37 s', -17.5, 3.35, -4.4, 2.2);

  // --- Banco óptico con láser ---
  mesa(p, -19.7, -18.5, -3.4, 2.2);
  caja(p, -19.2, -19.0, 0.9, 0.96, -3.3, 2.1, M.metalOscuro, {});
  caja(p, -19.25, -18.95, 0.96, 1.16, -3.25, -2.85, M.negro, {}); // láser
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 4.6, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 }));
  haz.rotation.x = Math.PI / 2;
  haz.position.set(-19.1, 1.06, -0.55);
  p.add(haz);
  [-1.9, -0.6, 0.7].forEach((z) => {
    const lente = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 8, 24), M.metalOscuro);
    lente.position.set(-19.1, 1.06, z);
    p.add(lente);
    const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), M.vidrio);
    vidrio.position.copy(lente.position);
    p.add(vidrio);
    caja(p, -19.13, -19.07, 0.96, 0.98, z - 0.02, z + 0.02, M.metal, {});
  });
  caja(p, -19.3, -18.9, 0.96, 1.36, 2.0, 2.04, M.blanco, {}); // pantalla
  const punto = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: 0xff3030 }));
  punto.position.set(-19.1, 1.06, 1.995);
  punto.rotation.y = Math.PI;
  p.add(punto);
  etiqueta(p, 'Banco óptico', -19.1, 1.8, -0.6, 1.6);

  // --- Osciloscopio ---
  mesa(p, -12.4, -10.4, -4.6, -3.0);
  const osc = new THREE.Group();
  caja(osc, -0.25, 0.25, 0, 0.42, -0.32, 0.32, M.metalOscuro, {});
  const matOsc = crearMaterialOsciloscopio();
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), matOsc);
  pantalla.position.set(-0.252, 0.23, 0);
  pantalla.rotation.y = -Math.PI / 2;
  osc.add(pantalla);
  osc.position.set(-11.2, 0.9, -3.8);
  p.add(osc);
  animables.push((t) => (matOsc.uniforms.uTiempo.value = t));
  etiqueta(p, 'Osciloscopio', -11.2, 1.75, -3.8, 1.6);

  // mesas de trabajo
  mesa(p, -13.2, -10.8, -1.8, -0.4);
  mesa(p, -13.2, -10.8, 0.6, 2.0);
  silla(p, -13.6, -1.1, Math.PI / 2);
  silla(p, -13.6, 1.3, Math.PI / 2);
  // multímetro y fuente
  caja(p, -12.6, -12.2, 0.9, 1.05, -1.3, -1.0, M.granate, {});
  caja(p, -11.8, -11.2, 0.9, 1.2, -1.4, -0.9, M.metalOscuro, {});
}

// ------------------------------------------------------------------
// Laboratorio de Química (x -10..0)
// ------------------------------------------------------------------
async function labQuimica(p) {
  luzInterior(p, -5, 3.0, -1.5);
  meson(p, -9.85, -8.85, -5.0, 1.8);
  meson(p, -1.15, -0.15, -5.0, 1.8);
  // tabla periódica
  const tabla = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshLambertMaterial({ map: T.texTablaPeriodica() }));
  tabla.position.set(-5, 2.0, -5.84);
  p.add(tabla);
  // campana extractora
  caja(p, -3.6, -1.4, 0, 0.9, -5.85, -5.0, M.blanco, { colision: true });
  caja(p, -3.6, -1.4, 2.0, 2.7, -5.85, -5.0, M.blanco, {});
  caja(p, -3.6, -3.5, 0.9, 2.0, -5.85, -5.0, M.blanco, {});
  caja(p, -1.5, -1.4, 0.9, 2.0, -5.85, -5.0, M.blanco, {});
  const vidrioC = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), M.vidrio);
  vidrioC.position.set(-2.5, 1.45, -5.0);
  p.add(vidrioC);
  caja(p, -2.9, -2.1, 2.7, 3.6, -5.6, -5.2, M.metal, {}); // ducto
  etiqueta(p, 'Campana extractora', -2.5, 3.05, -4.9, 2.0);
  // GC-MS
  caja(p, -8.6, -6.6, 0, 0.8, -5.8, -5.0, M.blanco, { colision: true });
  caja(p, -8.5, -7.4, 0.8, 1.5, -5.7, -5.1, M.blanco, {});
  caja(p, -7.3, -6.7, 0.8, 1.25, -5.7, -5.1, new THREE.MeshLambertMaterial({ color: 0xd9dde2 }), {});
  const pantGC = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ map: T.texCodigo() }));
  pantGC.position.set(-7.95, 1.2, -5.09);
  p.add(pantGC);
  etiqueta(p, 'GC-MS', -7.6, 2.05, -5.1, 1.2);

  // Matraces (malla OBJ) con líquidos de colores
  const colores = [0x3fa7ff, 0xff5a8a, 0x7be36b, 0xffc93f, 0xb56bff, 0x45e0d0];
  try {
    const obj = await new OBJLoader().loadAsync('models/matraz.obj');
    const geo = obj.children[0].geometry;
    const vidrio = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
    const posiciones = [
      [-9.35, -4.2], [-9.35, -3.2], [-9.35, -1.6], [-9.35, 0.2], [-0.65, -3.8], [-0.65, -2.2], [-0.65, 1.0],
    ];
    posiciones.forEach(([x, z], i) => {
      const m = new THREE.Mesh(geo, vidrio);
      m.position.set(x, 0.92, z);
      m.scale.setScalar(0.38);
      m.renderOrder = 2;
      p.add(m);
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.108, 0.1, 20), new THREE.MeshLambertMaterial({ color: colores[i % colores.length], transparent: true, opacity: 0.85 }));
      liq.position.set(x, 0.92 + 0.055, z);
      p.add(liq);
    });
    etiqueta(p, 'Matraz (models/matraz.obj)', -9.35, 1.75, -2.4, 2.4);
  } catch (e) {
    console.warn('No se pudo cargar el OBJ del matraz', e);
  }

  // Vasos con burbujas (sistema de partículas)
  const nBurbujas = 60;
  const vasos = [[-0.65, -0.6], [-9.35, 1.2]];
  vasos.forEach(([x, z], k) => {
    const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.24, 20, 1, true), M.vidrio);
    vaso.position.set(x, 1.04, z);
    p.add(vaso);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.16, 20), new THREE.MeshLambertMaterial({ color: k ? 0x7be36b : 0x3fa7ff, transparent: true, opacity: 0.7 }));
    liq.position.set(x, 1.0, z);
    p.add(liq);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(nBurbujas * 3);
    for (let i = 0; i < nBurbujas; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.12;
      pos[i * 3 + 1] = Math.random() * 0.16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.85 }));
    pts.position.set(x, 0.92, z);
    p.add(pts);
    animables.push((t, dt) => {
      for (let i = 0; i < nBurbujas; i++) {
        let y = pos[i * 3 + 1] + dt * (0.05 + (i % 5) * 0.02);
        if (y > 0.16) y = 0;
        pos[i * 3 + 1] = y;
      }
      geo.attributes.position.needsUpdate = true;
    });
  });

  // La tetera de Utah (homenaje a la semana 10)
  const tetera = new THREE.Mesh(new TeapotGeometry(0.12, 10), new THREE.MeshStandardMaterial({ color: 0xc9d3dc, metalness: 0.3, roughness: 0.35 }));
  tetera.position.set(-0.65, 1.01, -1.4);
  tetera.rotation.y = -Math.PI / 2;
  tetera.castShadow = true;
  p.add(tetera);
  etiqueta(p, 'Tetera de Utah', -0.65, 1.55, -1.4, 1.5);
  silla(p, -8.3, -2.5, -Math.PI / 2);
  silla(p, -1.7, -2.5, Math.PI / 2);
}

// ------------------------------------------------------------------
// Laboratorio de Cómputo (x 0..10) con proyector renderizado a textura
// ------------------------------------------------------------------
function labComputo(p) {
  luzInterior(p, 5, 3.0, -1.5);
  const matCodigo = new THREE.MeshBasicMaterial({ map: T.texCodigo() });
  const filas = [-4.2, -2.6, -1.0, 0.6];
  filas.forEach((z) => {
    [[0.6, 3.6], [6.4, 9.4]].forEach(([x0, x1]) => {
      mesa(p, x0, x1, z - 0.35, z + 0.35, 0.76);
      [x0 + 0.75, x1 - 0.75].forEach((x) => {
        caja(p, x - 0.04, x + 0.04, 0.76, 0.95, z - 0.12, z - 0.06, M.negro, {});
        caja(p, x - 0.3, x + 0.3, 0.95, 1.31, z - 0.12, z - 0.08, M.negro, {});
        const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), matCodigo);
        pant.position.set(x, 1.13, z - 0.075);
        p.add(pant);
        caja(p, x - 0.22, x + 0.22, 0.76, 0.78, z + 0.02, z + 0.18, M.metalOscuro, {}); // teclado
        silla(p, x, z + 0.65, 0);
      });
    });
  });

  // Escena secundaria que se dibuja en una textura (render target)
  const rt = new THREE.WebGLRenderTarget(768, 480, { samples: 4 });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const escena2 = new THREE.Scene();
  escena2.background = new THREE.Color(0x10141c);
  const cam2 = new THREE.PerspectiveCamera(50, 768 / 480, 0.1, 100);
  cam2.position.set(3, 2.4, 4);
  cam2.lookAt(0, 0, 0);
  escena2.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dl = new THREE.DirectionalLight(0xffffff, 2.2);
  dl.position.set(3, 5, 2);
  escena2.add(dl);
  const cubo = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.4, 1.4),
    [0xe74c3c, 0x2ecc71, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c].map((c) => new THREE.MeshLambertMaterial({ color: c })),
  );
  escena2.add(cubo);
  escena2.add(new THREE.AxesHelper(2.2));
  escena2.add(new THREE.GridHelper(6, 12, 0x445066, 0x2a3242));
  animables.push((t, dt) => {
    // rotación acumulada, como MovingCube (semana 11)
    cubo.rotateOnAxis(new THREE.Vector3(1, 1, 0).normalize(), dt * 0.9);
  });
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.12), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false }));
  pantalla.position.set(5, 1.95, -5.83);
  p.add(pantalla);
  caja(p, 3.2, 6.8, 3.0, 3.1, -5.85, -5.75, M.metalOscuro, {});
  caja(p, 4.75, 5.25, 3.25, 3.45, -1.25, -0.85, M.blanco, {}); // proyector
  caja(p, 4.97, 5.03, 3.45, 3.6, -1.08, -1.02, M.metal, {});
  etiqueta(p, 'Render a textura en vivo', 5, 3.3, -5.6, 2.6);

  let cuadro = 0;
  return {
    antesDeRender(renderer, camara) {
      // solo se actualiza cuando la cámara está cerca, para ahorrar GPU
      const d = Math.hypot(camara.position.x - 5, camara.position.z + 1.5);
      if (d > 30 || cuadro++ % 2) return;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      renderer.render(escena2, cam2);
      renderer.setRenderTarget(prev);
    },
  };
}

// ------------------------------------------------------------------
// Biblioteca (x 10..20): libros con InstancedMesh
// ------------------------------------------------------------------
function biblioteca(p) {
  luzInterior(p, 15, 3.0, -1.5);
  const estantes = [
    // [x0, x1, z0, z1, orientación del lomo] ('x' = libros a lo largo de z)
    [10.12, 10.55, -5.7, 2.7, 'z'],
    [19.45, 19.88, -5.7, 2.7, 'z'],
    [10.8, 19.2, -5.88, -5.45, 'x'],
  ];
  const niveles = [0.08, 0.5, 0.92, 1.34, 1.76];
  const geoLibro = new THREE.BoxGeometry(1, 1, 1);
  geoLibro.translate(0, 0.5, 0);
  const max = 2600;
  const libros = new THREE.InstancedMesh(geoLibro, new THREE.MeshLambertMaterial(), max);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  let n = 0;
  let s = 99;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  estantes.forEach(([x0, x1, z0, z1, eje]) => {
    caja(p, x0, x1, 0, 2.2, z0, z1, M.madera, { colision: true, sombra: false });
    niveles.forEach((y) => {
      const largo = eje === 'z' ? z1 - z0 : x1 - x0;
      const fondo = eje === 'z' ? x1 - x0 : z1 - z0;
      let c = 0.05;
      while (c < largo - 0.08 && n < max) {
        const ancho = 0.025 + r() * 0.045;
        const alto = 0.24 + r() * 0.13;
        if (r() < 0.06) { c += 0.12; continue; } // huecos
        const prof = fondo * (0.65 + r() * 0.2);
        if (eje === 'z') {
          const x = x0 < 15 ? x1 + 0.005 - prof / 2 : x0 - 0.005 + prof / 2;
          m4.makeScale(prof, alto, ancho).setPosition(x, y, z0 + c + ancho / 2);
        } else {
          m4.makeScale(ancho, alto, prof).setPosition(x0 + c + ancho / 2, y, z1 + 0.005 - prof / 2);
        }
        libros.setMatrixAt(n, m4);
        col.setHSL(r(), 0.35 + r() * 0.35, 0.25 + r() * 0.3);
        libros.setColorAt(n, col);
        n++;
        c += ancho + 0.004;
      }
    });
  });
  libros.count = n;
  p.add(libros);
  // mesas de lectura
  [[11.3, 13.3], [16.7, 18.7]].forEach(([x0, x1]) => {
    mesa(p, x0, x1, -3.0, -0.4, 0.76);
    silla(p, (x0 + x1) / 2 - 0.5, -3.4, 0);
    silla(p, (x0 + x1) / 2 + 0.5, -3.4, 0);
    silla(p, (x0 + x1) / 2 - 0.5, 0.0, Math.PI);
    silla(p, (x0 + x1) / 2 + 0.5, 0.0, Math.PI);
  });
  // vitrina con el libro de los 50 años
  caja(p, 14.3, 15.7, 0, 1.0, -5.3, -4.6, M.madera, { colision: true });
  const vitrina = caja(p, 14.35, 15.65, 1.0, 1.7, -5.25, -4.65, M.vidrio, { sombra: false });
  vitrina.renderOrder = 3;
  const libro = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.47), new THREE.MeshLambertMaterial({ map: T.texLibro() }));
  libro.position.set(15, 1.3, -4.9);
  libro.rotation.x = -0.2;
  p.add(libro);
  etiqueta(p, '"50 años de la Facultad de Ciencias"', 15, 2.15, -4.9, 3);
  return n;
}

// ------------------------------------------------------------------
// Hall del Pabellón R
// ------------------------------------------------------------------
function hall(p) {
  luzInterior(p, -9, 3.3, 6.5, 22);
  luzInterior(p, 9, 3.3, 6.5, 22);
  letrero(p, ['PABELLÓN R · PRIMER PISO', '← Física General · Química     |     Cómputo · Biblioteca →'], 0, 1.95, 3.12, 3.6, 0.9, 0, { ancho: 1400, alto: 350, fondo: '#2b2b30', tam: 76, subtam: 48, borde: '#ffcf5a' });
  [[-15, 'LAB. FÍSICA GENERAL'], [-5, 'LAB. QUÍMICA'], [5, 'LAB. CÓMPUTO'], [15, 'BIBLIOTECA']].forEach(([x, t]) =>
    letrero(p, [t], x, 3.0, 3.12, 2.2, 0.36, 0, { ancho: 900, alto: 150, tam: 80 }),
  );
  // bancas del hall
  [[-9, 8.6], [9, 8.6]].forEach(([x, z]) => {
    caja(p, x - 1.2, x + 1.2, 0, 0.45, z - 0.3, z + 0.3, M.madera, { colision: true });
  });
  // macetas
  [[-18.8, 8.8], [18.8, 8.8], [-18.8, 4.2], [18.8, 4.2]].forEach(([x, z]) => {
    const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 12), M.granate);
    maceta.position.set(x, 0.25, z);
    const planta = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), M.planta);
    planta.position.set(x, 0.85, z);
    p.add(maceta, planta);
    agregarColisionador(x - 0.35, x + 0.35, z - 0.35, z + 0.35);
  });
}

// ------------------------------------------------------------------
// CEMAT (x 34..52, z -18..4)
// ------------------------------------------------------------------
function cemat(p) {
  luzInterior(p, 40, 3.2, -9, 16, 4.19);
  luzInterior(p, 47, 3.2, -6, 14, 4.19);

  // Difractómetro de rayos X: gabinete con goniómetro que gira (θ – 2θ)
  caja(p, 42.5, 45.5, 0, 0.9, -17.6, -15.6, M.blanco, { colision: true });
  caja(p, 42.5, 45.5, 2.0, 2.3, -17.6, -15.6, M.blanco, {});
  caja(p, 42.5, 42.6, 0.9, 2.0, -17.6, -15.6, M.blanco, {});
  caja(p, 45.4, 45.5, 0.9, 2.0, -17.6, -15.6, M.blanco, {});
  caja(p, 42.5, 45.5, 0.9, 2.0, -17.6, -17.5, M.blanco, {});
  const vf = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.1), M.vidrio);
  vf.position.set(44, 1.45, -15.6);
  p.add(vf);
  const gonio = new THREE.Group();
  gonio.position.set(44, 1.4, -16.7);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 32), M.metalOscuro);
  disco.rotation.x = Math.PI / 2;
  gonio.add(disco);
  const brazoFuente = new THREE.Group();
  const brazoDetector = new THREE.Group();
  const tuboRX = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.12), M.granate);
  tuboRX.position.x = -0.42;
  brazoFuente.add(tuboRX);
  const detector = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.1), M.metal);
  detector.position.x = 0.4;
  brazoDetector.add(detector);
  const muestra = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.12), M.negro);
  gonio.add(brazoFuente, brazoDetector, muestra);
  p.add(gonio);
  animables.push((t) => {
    const theta = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.4));
    brazoFuente.rotation.z = -theta;
    brazoDetector.rotation.z = theta;
  });
  etiqueta(p, 'Difractómetro de rayos X', 44, 2.75, -15.4, 2.6);

  // Espectrómetro de fluorescencia de rayos X
  caja(p, 47, 49.2, 0, 1.0, -17.6, -16.2, new THREE.MeshLambertMaterial({ color: 0xdfe3e8 }), { colision: true });
  caja(p, 47.2, 48.6, 1.0, 1.25, -17.4, -16.4, M.metalOscuro, {});
  etiqueta(p, 'Fluorescencia de rayos X', 48.1, 1.85, -16.2, 2.4);

  // Cámara de sputtering con plasma (shader)
  caja(p, 47.6, 49.4, 0, 0.95, -8.9, -7.1, M.metalOscuro, { colision: true });
  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 32, 1, true), M.vidrio);
  campana.position.set(48.5, 1.4, -8);
  const cupulaVidrio = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.vidrio);
  cupulaVidrio.position.set(48.5, 1.85, -8);
  const matPlasma = crearMaterialPlasma();
  const plasma = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 20), matPlasma);
  plasma.position.set(48.5, 1.35, -8);
  plasma.renderOrder = 4;
  const luzPlasma = new THREE.PointLight(0xb36bff, 3, 4, 2);
  luzPlasma.position.copy(plasma.position);
  p.add(campana, cupulaVidrio, plasma, luzPlasma);
  caja(p, 49.6, 50.4, 0, 1.1, -8.4, -7.6, M.metal, { colision: true }); // bomba de vacío
  animables.push((t) => {
    matPlasma.uniforms.uTiempo.value = t;
    luzPlasma.intensity = 2.5 + Math.sin(t * 7) * 0.6;
  });
  etiqueta(p, 'Sputtering (cámara de vacío)', 48.5, 2.75, -8, 2.8);

  // Microscopio electrónico
  const col = new THREE.Group();
  col.position.set(38.5, 0, -15.8);
  [[0.55, 0.9], [0.38, 0.5], [0.3, 0.45], [0.22, 0.4], [0.16, 0.3]].reduce((y, [rad, h]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 24), y === 0 ? M.metalOscuro : M.blanco);
    c.position.y = y + h / 2;
    c.castShadow = true;
    col.add(c);
    return y + h;
  }, 0);
  p.add(col);
  agregarColisionador(37.9, 39.1, -16.4, -15.2);
  mesa(p, 37.2, 39.8, -14.2, -13.4, 0.76);
  const pantME = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ map: T.texCodigo() }));
  pantME.position.set(38.5, 1.18, -13.82);
  caja(p, 38.18, 38.82, 0.96, 1.4, -13.9, -13.86, M.negro, {});
  caja(p, 38.46, 38.54, 0.76, 0.96, -13.95, -13.88, M.negro, {});
  p.add(pantME);
  etiqueta(p, 'Microscopio electrónico', 38.5, 2.95, -15.8, 2.4);

  // mesones al sur con instrumentos
  meson(p, 38, 50, 2.9, 3.85);
  [39, 41.5, 44, 46.5, 49].forEach((x, i) => caja(p, x - 0.3, x + 0.3, 0.92, 1.2 + (i % 2) * 0.15, 3.1, 3.6, i % 2 ? M.metalOscuro : M.blanco, {}));
}

function observatorio(p) {
  const l = new THREE.PointLight(0xc9d6ff, 10, 0, 2);
  l.position.set(30, 3.2, -42);
  p.add(l);
}

export async function construirInteriores(escena) {
  const p = new THREE.Group();
  escena.add(p);
  hall(p);
  labFisica(p);
  await labQuimica(p);
  const computo = labComputo(p);
  const nLibros = biblioteca(p);
  const g = new THREE.Group();
  p.add(g);
  cemat(g);
  observatorio(p);
  return { antesDeRender: computo.antesDeRender, nLibros };
}
