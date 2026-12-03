// Recorrido Virtual por la Facultad de Ciencias UNI — PC4 Computación Gráfica
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { construirMundo, matsNoche, animables, sinTerreno, detector } from './world.js';
import { construirEdificios, EDIFICIOS, SALAS, FC, BIB, PR, ubicar } from './edificios.js';
import { amoblar, casillerosPasillo } from './mobiliario.js';
import { colisionadores, suelos, alturaSuelo, rectsMapa, etiqueta, cerrarLotes, ESC } from './builder.js';
import { aplicarAnisotropia } from './textures.js';
import { crearMaterialMarcador } from './shaders.js';
import { POIS, PASOS } from './pois.js';

// ---------------- Renderizador, escena y cámara ----------------
const canvas = document.getElementById('escena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const escena = new THREE.Scene();
const colorNieblaDia = new THREE.Color(0xc9d9e6);
const colorNieblaNoche = new THREE.Color(0x0b0d18);
escena.fog = new THREE.Fog(colorNieblaDia.clone(), 80, 340);

// Cámara en perspectiva: fov, aspecto, near, far (como gluPerspective)
const camara = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 900);
const OJOS = 1.65;
camara.rotation.order = 'YXZ';
const controles = new PointerLockControls(camara, document.body);

// ---------------- Construcción ----------------
const estadoCarga = document.getElementById('estado-carga');
const { cielo, sol, hemi, lamparas } = construirMundo(escena);
const estatico = new THREE.Group();
escena.add(estatico);
estadoCarga.textContent = 'Construyendo la Facultad, la Biblioteca y el Pabellón R…';
construirEdificios(estatico);
// casilleros en el pasillo derecho del primer piso de la Facultad
// casilleros en el pasillo del primer piso, sin tapar puertas ni las escaleras
casillerosPasillo(estatico, -29.7, -12.4, FC.corr[0], +1, 0);
casillerosPasillo(estatico, -8.6, 25.6, FC.corr[0], +1, 0);
casillerosPasillo(estatico, -29.7, -14.2, FC.corr[1], -1, 0);
casillerosPasillo(estatico, -9.8, 14.1, FC.corr[1], -1, 0);
casillerosPasillo(estatico, 15.9, 23.2, FC.corr[1], -1, 0);
casillerosPasillo(estatico, 24.8, 29.7, FC.corr[1], -1, 0);
estadoCarga.textContent = 'Amoblando laboratorios y aulas…';
const interiores = await amoblar(estatico, SALAS.filter((s) => s.marco || s.tipo === 'aulaEscalonada'));
const nMallas = cerrarLotes(estatico);
aplicarAnisotropia(renderer);

// ---------------- Puntos de interés ----------------
for (const p of POIS) {
  if (!p.sala) { p.acerca = p.parada; continue; }
  const s = SALAS.find((x) => x.id === p.sala);
  p.y = s.y;
  if (s.tipo === 'aulaEscalonada') {
    p.acerca = [s.x1 - 1.6, s.z1 + 1.25];
    p.parada = [s.x1 - 1.6, s.z1 - 1.5];
    p.pos = [s.x1 - 2.0, s.z1 - 4.2];
    p.altura = 2.7;
    continue;
  }
  const { aMundo, D } = s.marco;
  p.acerca = aMundo(s.puertaU, -1.5);
  p.parada = aMundo(s.puertaU, s.paradaV ?? 1.2);
  p.pos = aMundo(s.puertaU, s.marcaV ?? Math.min(D * 0.55, 3.4));
  p.altura = 2.3;
}

const visitados = new Set();
const marcadores = POIS.map((poi) => {
  const mat = crearMaterialMarcador();
  const g = new THREE.Group();
  const rombo = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 8, 40), mat);
  aro.rotation.x = Math.PI / 2;
  g.add(rombo, aro);
  g.position.set(poi.pos[0], poi.y + poi.altura, poi.pos[1]);
  escena.add(g);
  const et = etiqueta(escena, poi.nombre, poi.pos[0], poi.y + poi.altura + 0.55, poi.pos[1], Math.min(poi.y === 0 && !poi.sala ? 4.2 : 2.8, 1.0 + poi.nombre.length * 0.085));
  return { poi, g, rombo, mat, et };
});

// ---------------- Física del jugador: suelo y colisiones ----------------
const RADIO = 0.33, PASO = 0.6;
let pies = 0, vy = 0;

function alturaPiso(x, z, p) {
  let mejor = -Infinity;
  if (!sinTerreno.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) mejor = 0;
  for (const s of suelos) {
    if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
    const h = alturaSuelo(s, x, z);
    if (h <= p + PASO && h > mejor) mejor = h;
  }
  return mejor;
}

function colisiona(x, z, p = pies) {
  const y0 = p + 0.35, y1 = p + 1.8;
  for (const c of colisionadores) {
    if (x > c.x0 - RADIO && x < c.x1 + RADIO && z > c.z0 - RADIO && z < c.z1 + RADIO && y1 > c.y0 && y0 < c.y1) return true;
  }
  return false;
}

const teclas = {};
function mover(dt) {
  const vel = (teclas.ShiftLeft || teclas.ShiftRight ? 8 : 4.2) * dt;
  let ad = 0, la = 0;
  if (teclas.KeyW || teclas.ArrowUp) ad += 1;
  if (teclas.KeyS || teclas.ArrowDown) ad -= 1;
  if (teclas.KeyD || teclas.ArrowRight) la += 1;
  if (teclas.KeyA || teclas.ArrowLeft) la -= 1;
  const p = camara.position;
  if (ad || la) {
    const len = Math.hypot(ad, la);
    ad /= len; la /= len;
    // forward en el plano XZ y right = forward × up (como en la clase Camara de la semana 10)
    const f = new THREE.Vector3();
    camara.getWorldDirection(f);
    f.y = 0;
    f.normalize();
    const r = new THREE.Vector3().crossVectors(f, camara.up).normalize();
    const dx = (f.x * ad + r.x * la) * vel, dz = (f.z * ad + r.z * la) * vel;
    // cada eje por separado, para deslizarse por las paredes; no se avanza si el piso de destino es un vacío
    const ok = (x, z) => !colisiona(x, z) && alturaPiso(x, z, pies) > pies - 3;
    if (ok(p.x + dx, p.z)) p.x += dx;
    if (ok(p.x, p.z + dz)) p.z += dz;
  }
  // altura: subir escalones/rampas al instante, bajar pegado al piso o caer con gravedad
  const suelo = alturaPiso(p.x, p.z, pies);
  if (suelo >= pies - 0.45) { pies = suelo; vy = 0; }
  else {
    vy -= 9.8 * dt;
    pies = Math.max(suelo, pies + vy * dt);
    if (pies === suelo) vy = 0;
  }
  p.y = pies + OJOS;
}

function colocar(x, y, z) {
  pies = y;
  vy = 0;
  camara.position.set(x, y + OJOS, z);
}

function mirarHacia(x, y, z) {
  const dx = x - camara.position.x, dz = z - camara.position.z, dy = y - camara.position.y;
  camara.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), 0, 'YXZ');
}

// ---------------- Interfaz ----------------
const $ = (id) => document.getElementById(id);
const ui = {
  inicio: $('inicio'), hud: $('hud'), aviso: $('aviso'), lugar: $('hud-lugar'), visitados: $('hud-visitados'),
  panel: $('panel'), tele: $('teletransporte'), ayuda: $('ayuda'), lista: $('lista-lugares'),
  tourBarra: $('tour-barra'), tourTexto: $('tour-texto'), continuar: $('panel-continuar'), cuenta: $('panel-cuenta'),
  minimapa: $('minimapa'), toast: $('toast'),
};
const ctxMapa = ui.minimapa.getContext('2d');
let modalAbierto = null;
let poiCercano = null;

function actualizarVisitados() {
  ui.visitados.textContent = `Lugares visitados: ${visitados.size} / ${POIS.length}`;
  [...ui.lista.querySelectorAll('button')].forEach((b) => b.classList.toggle('visitado', visitados.has(b.dataset.id)));
}
function abrirModal(el) {
  cerrarModal(false);
  modalAbierto = el;
  el.classList.remove('oculto');
  if (controles.isLocked) controles.unlock();
}
function cerrarModal(relock = true) {
  if (!modalAbierto) return;
  modalAbierto.classList.add('oculto');
  modalAbierto = null;
  ui.continuar.classList.add('oculto');
  if (relock && !tour.activo) controles.lock();
}
function mostrarPOI(poi) {
  $('panel-categoria').textContent = poi.categoria;
  $('panel-titulo').textContent = poi.nombre;
  $('panel-cuerpo').innerHTML = poi.html;
  $('panel-fuentes').innerHTML = poi.fuentes.length
    ? '<b>Fuentes:</b> ' + poi.fuentes.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ')
    : '<b>Fuente:</b> descripción de estudiantes de la Facultad.';
  visitados.add(poi.id);
  actualizarVisitados();
  abrirModal(ui.panel);
}
let toastT = 0;
function toast(html, seg = 2.6) {
  ui.toast.innerHTML = html;
  ui.toast.classList.remove('oculto');
  toastT = seg;
}
document.querySelectorAll('[data-cerrar]').forEach((b) =>
  b.addEventListener('click', () => {
    if (tour.activo && modalAbierto === ui.panel) return tour.siguiente();
    cerrarModal();
  }),
);

// Teletransporte agrupado por edificio
const grupos = {};
POIS.forEach((poi) => {
  const g = poi.categoria.split(' · ')[0];
  (grupos[g] ||= []).push(poi);
});
for (const [g, lista] of Object.entries(grupos)) {
  const h = document.createElement('h3');
  h.textContent = g;
  ui.lista.appendChild(h);
  lista.forEach((poi) => {
    const b = document.createElement('button');
    b.textContent = poi.nombre + (poi.categoria.includes(' · ') ? ` (${poi.categoria.split(' · ')[1]})` : '');
    b.dataset.id = poi.id;
    b.addEventListener('click', () => { teletransportar(poi); cerrarModal(); });
    ui.lista.appendChild(b);
  });
}
actualizarVisitados();

function teletransportar(poi) {
  colocar(poi.parada[0], poi.y, poi.parada[1]);
  zPrevia = poi.parada[1];
  mirarHacia(poi.pos[0], poi.y + poi.altura - 0.7, poi.pos[1]);
}

// ---------------- Recorrido guiado (ruta 3D con escaleras) ----------------
const ED = {
  escA: { esc: FC.escaleras[0], niveles: FC.niveles, corr: FC.corr, edificio: 'fc' },
  escB: { esc: FC.escaleras[1], niveles: FC.niveles, corr: FC.corr, edificio: 'fc' },
  bib: { ...BIB, edificio: 'bib' }, pr: { ...PR, edificio: 'pr' },
};
function construirRuta() {
  const ruta = [];
  let y = 0;
  const nivel = { fc: 1, bib: 1, pr: 0 }; // nivel actual en cada edificio (las dos escaleras de la FC lo comparten)
  const poiPorId = Object.fromEntries(POIS.map((p) => [p.id, p]));
  const push = (x, yy, z, parada = null) => ruta.push({ p: new THREE.Vector3(x, yy, z), parada });
  push(POIS[0].parada[0], 0, POIS[0].parada[1]);
  for (const paso of PASOS) {
    if (paso.ir) push(paso.ir[0], y, paso.ir[1]);
    else if (paso.parada) {
      const poi = poiPorId[paso.parada];
      y = poi.y;
      push(poi.acerca[0], y, poi.acerca[1]);
      push(poi.parada[0], y, poi.parada[1], poi);
      push(poi.acerca[0], y, poi.acerca[1]);
    } else if (paso.escalera) {
      const E = ED[paso.escalera];
      const { cx, cz } = E.esc;
      const zs = cz + ESC.tramo / 2, zn = cz - ESC.tramo / 2;
      const ys = E.niveles.map((n) => n.y);
      const zc = E.corr ? (E.corr[0] + E.corr[1]) / 2 : null;
      let k = nivel[E.edificio];
      if (zc !== null) push(cx, ys[k], zc);
      while (k !== paso.a) {
        const yk = ys[k];
        if (paso.a > k) {
          const h = ys[k + 1] - yk;
          [[cx - 0.75, yk, zs + 0.6], [cx - 0.75, yk, zs], [cx - 0.75, yk + h / 2, zn], [cx, yk + h / 2, zn - 0.7], [cx + 0.75, yk + h / 2, zn], [cx + 0.75, yk + h, zs], [cx + 0.75, yk + h, zs + 0.6]].forEach((q) => push(...q));
          k++;
        } else {
          const h = yk - ys[k - 1];
          [[cx + 0.75, yk, zs + 0.6], [cx + 0.75, yk, zs], [cx + 0.75, yk - h / 2, zn], [cx, yk - h / 2, zn - 0.7], [cx - 0.75, yk - h / 2, zn], [cx - 0.75, yk - h, zs], [cx - 0.75, yk - h, zs + 0.6]].forEach((q) => push(...q));
          k--;
        }
      }
      nivel[E.edificio] = k;
      y = ys[k];
      if (zc !== null) push(cx, y, zc);
    }
  }
  return ruta;
}
const RUTA = construirRuta();

const tour = {
  activo: false, i: 0, esperando: false, restante: 0,
  iniciar() {
    this.activo = true;
    this.i = 0;
    this.esperando = false;
    const p0 = RUTA[0].p;
    colocar(p0.x, p0.y, p0.z);
    camara.rotation.set(0, 0, 0, 'YXZ');
    ui.tourBarra.classList.remove('oculto');
    ui.inicio.classList.add('oculto');
    ui.hud.classList.remove('oculto');
    if (controles.isLocked) controles.unlock();
  },
  detener() {
    this.activo = false;
    ui.tourBarra.classList.add('oculto');
    cerrarModal(false);
    mostrarInicio();
  },
  siguiente() {
    this.esperando = false;
    cerrarModal(false);
    this.i++;
  },
  actualizar(dt) {
    if (!this.activo) return;
    if (this.esperando) {
      this.restante -= dt;
      ui.cuenta.textContent = `(${Math.max(0, Math.ceil(this.restante))})`;
      if (this.restante <= 0) this.siguiente();
      return;
    }
    if (this.i >= RUTA.length) {
      ui.tourTexto.textContent = 'Recorrido completado · ¡Gracias por visitar la FC-UNI!';
      this.activo = false;
      setTimeout(() => this.detener(), 3500);
      return;
    }
    const nodo = RUTA[this.i];
    const p = camara.position;
    const actual = new THREE.Vector3(p.x, pies, p.z);
    const delta = nodo.p.clone().sub(actual);
    const d = delta.length();
    const paso = 4.6 * dt;
    // orientación: hacia donde camina, o hacia el marcador en una parada
    const dh = Math.hypot(delta.x, delta.z);
    let yaw = dh > 0.05 ? Math.atan2(-delta.x, -delta.z) : camara.rotation.y;
    let pitch = dh > 0.05 ? Math.atan2(delta.y, dh) * 0.5 : -0.05;
    if (nodo.parada && d < 1.6) {
      const q = nodo.parada;
      const mx = q.pos[0] - p.x, mz = q.pos[1] - p.z;
      yaw = Math.atan2(-mx, -mz);
      pitch = Math.atan2(q.y + q.altura - 0.6 - p.y, Math.hypot(mx, mz) + 0.01);
    }
    let dy = yaw - camara.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    camara.rotation.y += dy * Math.min(1, dt * 4);
    camara.rotation.x += (pitch - camara.rotation.x) * Math.min(1, dt * 3);
    if (d <= paso) {
      colocar(nodo.p.x, nodo.p.y, nodo.p.z);
      if (nodo.parada) {
        mostrarPOI(nodo.parada);
        ui.continuar.classList.remove('oculto');
        this.esperando = true;
        this.restante = 12;
        const n = RUTA.slice(0, this.i + 1).filter((r) => r.parada).length;
        ui.tourTexto.textContent = `Recorrido guiado · ${n} / ${POIS.length}: ${nodo.parada.nombre}`;
      } else this.i++;
    } else {
      actual.addScaledVector(delta, paso / d);
      colocar(actual.x, actual.y, actual.z);
    }
  },
};
ui.continuar.addEventListener('click', () => tour.siguiente());
$('tour-salir').addEventListener('click', () => tour.detener());

// ---------------- Día y noche ----------------
let noche = 0, nocheObjetivo = 0;
function aplicarNoche(n) {
  cielo.material.uniforms.uNoche.value = n;
  sol.intensity = THREE.MathUtils.lerp(2.6, 0.35, n);
  sol.color.setRGB(THREE.MathUtils.lerp(1, 0.6, n), THREE.MathUtils.lerp(0.95, 0.7, n), THREE.MathUtils.lerp(0.86, 1, n));
  hemi.intensity = THREE.MathUtils.lerp(1.15, 0.35, n);
  escena.fog.color.copy(colorNieblaDia).lerp(colorNieblaNoche, n);
  matsNoche.forEach((m) => (m.emissiveIntensity = n * 0.9));
  lamparas.forEach((m) => (m.emissiveIntensity = 0.05 + n * 1.6));
}

// ---------------- Detector de metales ----------------
let zPrevia = 67.6, luzDetector = 0, audio = null;
function pitido() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 1320;
    g.gain.setValueAtTime(0.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.35);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.36);
  } catch (e) { /* sin audio */ }
}
function revisarDetector() {
  const { x, z } = camara.position;
  if (pies < 0.5 && x > detector.x0 && x < detector.x1 && ((zPrevia > detector.z && z <= detector.z) || (zPrevia < detector.z && z >= detector.z))) {
    luzDetector = 2.2;
    detector.luz.emissive.set(0x30ff60);
    pitido();
    toast('✔ <b>Control de seguridad</b>: pasaste el detector de metales');
  }
  zPrevia = z;
}

// ---------------- Teclado y bloqueo del mouse ----------------
document.addEventListener('keydown', (e) => {
  teclas[e.code] = true;
  if (e.repeat || ui.hud.classList.contains('oculto')) return;
  switch (e.code) {
    case 'KeyE':
      if (modalAbierto === ui.panel) tour.activo ? tour.siguiente() : cerrarModal();
      else if (poiCercano && !modalAbierto) mostrarPOI(poiCercano);
      break;
    case 'KeyT':
      if (!tour.activo) modalAbierto === ui.tele ? cerrarModal() : abrirModal(ui.tele);
      break;
    case 'KeyH':
      modalAbierto === ui.ayuda ? cerrarModal() : abrirModal(ui.ayuda);
      break;
    case 'KeyN':
      nocheObjetivo = nocheObjetivo > 0.5 ? 0 : 1;
      break;
    case 'KeyG':
      tour.activo ? tour.detener() : tour.iniciar();
      break;
    case 'Escape':
      if (tour.activo) tour.detener();
      else if (modalAbierto) cerrarModal();
      break;
  }
});
document.addEventListener('keyup', (e) => (teclas[e.code] = false));

function mostrarInicio() {
  ui.inicio.classList.remove('oculto');
  ui.hud.classList.add('oculto');
}
$('btn-libre').addEventListener('click', () => controles.lock());
$('btn-guiado').addEventListener('click', () => tour.iniciar());
controles.addEventListener('lock', () => {
  ui.inicio.classList.add('oculto');
  ui.hud.classList.remove('oculto');
  if (modalAbierto) cerrarModal(false);
});
controles.addEventListener('unlock', () => {
  setTimeout(() => { if (!modalAbierto && !tour.activo && !controles.isLocked) mostrarInicio(); }, 0);
});
canvas.addEventListener('click', () => {
  if (!controles.isLocked && !modalAbierto && !tour.activo && !ui.hud.classList.contains('oculto')) controles.lock();
});

// ---------------- Minimapa ----------------
function dibujarMinimapa(ub) {
  const c = ctxMapa;
  const S = 220;
  c.clearRect(0, 0, S, S);
  let esc, cx, cz;
  if (ub) { // plano del piso actual del edificio
    const E = ub.E;
    const ancho = Math.max(E.x1 - E.x0, (E.z1 - E.z0) + 8) + 6;
    esc = S / ancho;
    cx = (E.x0 + (E.id === 'pr' ? E.esc.cx + 1.5 : E.x1)) / 2;
    cz = (E.z0 + E.z1) / 2;
  } else { esc = S / 175; cx = -10; cz = 20; }
  const M2 = (x, z) => [S / 2 + (x - cx) * esc, S / 2 + (z - cz) * esc];
  c.fillStyle = noche > 0.5 ? '#141a14' : '#2f4a26';
  c.fillRect(0, 0, S, S);
  if (ub) {
    const salas = SALAS.filter((s) => s.edificio === ub.E.id && s.nivel === ub.nivel);
    for (const s of salas) {
      const [x0, z0] = M2(s.x0, s.z0), [x1, z1] = M2(s.x1, s.z1);
      c.fillStyle = s.tipo === 'pasillo' || s.tipo === 'hall' ? '#cfc6b6' : s.tipo === 'deposito' ? '#77736c' : '#e9dcc4';
      c.fillRect(x0, z0, x1 - x0, z1 - z0);
      c.strokeStyle = '#3a342c';
      c.lineWidth = 1;
      c.strokeRect(x0, z0, x1 - x0, z1 - z0);
      if (s.tipo !== 'pasillo' && s.tipo !== 'hall' && s.tipo !== 'deposito') {
        c.fillStyle = '#1d1b1a';
        c.font = '600 7px system-ui';
        c.textAlign = 'center';
        const nombre = s.nombre.replace('Laboratorio', 'Lab.').replace('Escuela de ', 'Esc. ').replace('CEC · Centro de Estudiantes de Ciencias', 'CEC').replace('Ciencia de la Computación', 'CC');
        const palabras = nombre.split(' ');
        const mitad = Math.ceil(palabras.length / 2);
        const l1 = palabras.length > 2 ? palabras.slice(0, mitad).join(' ') : nombre;
        const l2 = palabras.length > 2 ? palabras.slice(mitad).join(' ') : '';
        c.fillText(l1, (x0 + x1) / 2, (z0 + z1) / 2 + (l2 ? -1 : 3));
        if (l2) c.fillText(l2, (x0 + x1) / 2, (z0 + z1) / 2 + 8);
      }
    }
    if (ub.E.hueco && ub.nivel >= ub.E.nivelesTorre) {
      const [x0, z0] = M2(ub.E.hueco.x0, ub.E.z0), [x1, z1] = M2(ub.E.hueco.x1, ub.E.z1);
      c.fillStyle = noche > 0.5 ? '#141a14' : '#2f4a26'; c.fillRect(x0, z0, x1 - x0, z1 - z0);
      c.fillStyle = '#e9dcc4'; c.font = '600 7px system-ui'; c.textAlign = 'center';
      c.fillText('(abierto)', (x0 + x1) / 2, (z0 + z1) / 2 + 3);
    }
    for (const esc of ub.E.escaleras ? ub.E.escaleras : ub.E.esc ? [ub.E.esc] : []) {
      const { cx: ex, cz: ez } = esc;
      const [x0, z0] = M2(ex - 1.5, ez - 2.8), [x1, z1] = M2(ex + 1.5, ez + 1.4);
      c.fillStyle = '#9b8f7c';
      c.fillRect(x0, z0, x1 - x0, z1 - z0);
      c.fillStyle = '#1d1b1a';
      c.font = '600 7px system-ui';
      c.textAlign = 'center';
      c.fillText('esc.', (x0 + x1) / 2, (z0 + z1) / 2 + 3);
    }
    c.fillStyle = 'rgba(20,16,20,0.8)';
    c.fillRect(0, S - 22, S, 22);
    c.fillStyle = '#ffcf5a';
    c.font = '700 11px system-ui';
    c.textAlign = 'center';
    c.fillText(`${ub.E.nombre} · ${ub.E.niveles[ub.nivel].nombre}`, S / 2, S - 7);
  } else {
    for (const r of rectsMapa) {
      const [x0, z0] = M2(r.x0, r.z0), [x1, z1] = M2(r.x1, r.z1);
      c.fillStyle = r.color;
      c.fillRect(x0, z0, x1 - x0, z1 - z0);
      if (r.etiqueta) {
        c.fillStyle = '#1d1b1a';
        c.font = '600 8px system-ui';
        c.textAlign = 'center';
        c.fillText(r.etiqueta, (x0 + x1) / 2, (z0 + z1) / 2 + 3);
      }
    }
  }
  for (const poi of POIS) {
    if (ub && Math.abs(poi.y - ub.E.niveles[ub.nivel].y) > 0.5) continue;
    if (!ub && poi.y !== 0) continue;
    const [x, z] = M2(poi.pos[0], poi.pos[1]);
    c.fillStyle = visitados.has(poi.id) ? '#3cb371' : '#ffcf5a';
    c.beginPath(); c.arc(x, z, 2.8, 0, Math.PI * 2); c.fill();
  }
  const [px, pz] = M2(camara.position.x, camara.position.z);
  const f = new THREE.Vector3();
  camara.getWorldDirection(f);
  c.save();
  c.translate(px, pz);
  c.rotate(Math.atan2(f.z, f.x));
  c.fillStyle = '#ff4d5e';
  c.strokeStyle = '#fff';
  c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(7, 0); c.lineTo(-5, 4.5); c.lineTo(-3, 0); c.lineTo(-5, -4.5); c.closePath();
  c.fill(); c.stroke();
  c.restore();
}

function lugarActual(ub) {
  const { x, z } = camara.position;
  if (ub) {
    const s = SALAS.find((q) => q.edificio === ub.E.id && q.nivel === ub.nivel && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && q.tipo !== 'hall');
    let sala = s ? s.nombre : 'Hall y escalera';
    return `${ub.E.nombre} · ${ub.E.niveles[ub.nivel].nombre} · ${sala}`;
  }
  if (z > 66) return 'Av. Túpac Amaru · frente a la Puerta N.° 5';
  if (z > 56 && x > -10 && x < 10) return 'Puerta N.° 5 · Control de seguridad';
  if (x > -76 && x < -34 && z > 3 && z < 47) return 'Parque';
  if (z > 40 && z < 56) return 'Explanada de la Facultad';
  return 'Campus UNI';
}

// ---------------- Bucle principal ----------------
window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const reloj = new THREE.Timer();
let t = 0, acumMapa = 0;
function cuadro(ahora) {
  reloj.update(ahora);
  const dt = Math.min(reloj.getDelta(), 0.05);
  t += dt;
  if (controles.isLocked && !modalAbierto) mover(dt);
  tour.actualizar(dt);
  revisarDetector();
  if (luzDetector > 0) { luzDetector -= dt; if (luzDetector <= 0) detector.luz.emissive.set(0xff3030); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) ui.toast.classList.add('oculto'); }

  if (Math.abs(noche - nocheObjetivo) > 0.001) {
    noche += Math.sign(nocheObjetivo - noche) * Math.min(Math.abs(nocheObjetivo - noche), dt * 0.8);
    aplicarNoche(noche);
  }
  cielo.position.copy(camara.position);
  cielo.material.uniforms.uTiempo.value = t;

  // marcadores: giran y flotan; el más cercano en el mismo piso se resalta
  poiCercano = null;
  let dMin = Infinity;
  for (const m of marcadores) {
    m.rombo.rotation.y = t * 1.5;
    m.g.position.y = m.poi.y + m.poi.altura + Math.sin(t * 2 + m.poi.pos[0]) * 0.07;
    m.mat.uniforms.uTiempo.value = t;
    m.mat.uniforms.uActivo.value = 0;
    const mismoPiso = Math.abs(pies - m.poi.y) < 1.4;
    const d = Math.hypot(camara.position.x - m.poi.pos[0], camara.position.z - m.poi.pos[1]);
    if (mismoPiso && d < 4.2 && d < dMin) { dMin = d; poiCercano = m.poi; }
    m.et.material.opacity = mismoPiso ? THREE.MathUtils.clamp(1.4 - d / 22, 0, 1) * THREE.MathUtils.clamp((d - 1.2) / 2.5, 0, 1) : 0;
    m.g.visible = mismoPiso || Math.abs(pies - m.poi.y) < 3;
  }
  if (poiCercano) marcadores.find((m) => m.poi === poiCercano).mat.uniforms.uActivo.value = 1;
  if (poiCercano && !modalAbierto && !tour.activo) {
    ui.aviso.innerHTML = `<kbd>E</kbd> Ver información: <b>${poiCercano.nombre}</b>`;
    ui.aviso.classList.remove('oculto');
  } else ui.aviso.classList.add('oculto');

  animables.forEach((f) => f(t, dt));

  acumMapa += dt;
  if (acumMapa > 0.1) {
    acumMapa = 0;
    const ub = ubicar(camara.position.x, pies, camara.position.z);
    dibujarMinimapa(ub);
    ui.lugar.textContent = lugarActual(ub);
  }
  interiores.antesDeRender(renderer, camara);
  renderer.render(escena, camara);
  requestAnimationFrame(cuadro);
}

colocar(-9.2, 0, 67.6);
camara.rotation.set(0.05, 0, 0, 'YXZ');
estadoCarga.textContent = `Listo · ${POIS.length} lugares · ${SALAS.filter((s) => s.tipo !== 'pasillo' && s.tipo !== 'hall').length} ambientes · ${interiores.nLibros} libros`;
$('btn-libre').disabled = false;
$('btn-guiado').disabled = false;
requestAnimationFrame(cuadro);

// Acceso desde la consola (pruebas y grabación del video)
window.__recorrido = {
  camara, escena, renderer, POIS, RUTA, SALAS, tour, teletransportar, mirarHacia, colocar, colisiona, alturaPiso, mostrarPOI, cerrarModal,
  caminar: (yaw, seg, correr = false) => {
    camara.rotation.set(0, yaw, 0, 'YXZ');
    teclas.KeyW = true; teclas.ShiftLeft = correr;
    for (let k = 0; k < seg * 60; k++) mover(1 / 60);
    teclas.KeyW = false; teclas.ShiftLeft = false;
    return { x: +camara.position.x.toFixed(2), pies: +pies.toFixed(2), z: +camara.position.z.toFixed(2) };
  },
  setNoche: (v) => { noche = nocheObjetivo = v; aplicarNoche(v); },
  info: () => ({ colisionadores: colisionadores.length, suelos: suelos.length, mallas: nMallas, llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
};
