// Texturas generadas por código con <canvas> (sin imágenes externas).
// Cada textura se envía a la GPU como CanvasTexture, el equivalente a glTexImage2D de la semana 12.
import * as THREE from 'three';

const todas = [];

// Generador pseudoaleatorio con semilla, para que las texturas salgan siempre iguales
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function aTextura(canvas, { repetir = true, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  todas.push(t);
  return t;
}

export function aplicarAnisotropia(renderer) {
  const max = renderer.capabilities.getMaxAnisotropy();
  todas.forEach((t) => (t.anisotropy = Math.min(8, max)));
}

function ruido(ctx, w, h, cantidad, alpha, semilla, claro = true) {
  const r = rng(semilla);
  for (let i = 0; i < cantidad; i++) {
    const v = claro ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}

export function texPasto() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#4f7a35';
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(7);
  for (let i = 0; i < 2600; i++) {
    const g = 90 + r() * 70;
    ctx.fillStyle = `rgba(${40 + r() * 40},${g},${30 + r() * 25},0.55)`;
    ctx.fillRect(r() * 256, r() * 256, 1, 2 + r() * 4);
  }
  return aTextura(c);
}

export function texVereda() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#b9b3a8';
  ctx.fillRect(0, 0, 256, 256);
  ruido(ctx, 256, 256, 3000, 0.25, 3, false);
  ruido(ctx, 256, 256, 1500, 0.25, 4, true);
  ctx.strokeStyle = 'rgba(70,65,60,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 128) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  return aTextura(c);
}

export function texAsfalto() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#3a3b3e';
  ctx.fillRect(0, 0, 256, 256);
  ruido(ctx, 256, 256, 5000, 0.18, 11, true);
  ctx.fillStyle = '#e9e3c8';
  ctx.fillRect(0, 124, 90, 8); // línea discontinua central
  return aTextura(c);
}

export function texLoseta(color1 = '#e8e2d6', color2 = '#d6cfc1') {
  const [c, ctx] = lienzo(256, 256);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 ? color1 : color2;
      ctx.fillRect(x * 64, y * 64, 64, 64);
    }
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  ruido(ctx, 256, 256, 800, 0.08, 21, false);
  return aTextura(c);
}

export function texPintura(color = '#efe9df', semilla = 5) {
  const [c, ctx] = lienzo(128, 128);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 128, 128);
  ruido(ctx, 128, 128, 600, 0.05, semilla, false);
  // zócalo inferior
  return aTextura(c);
}

export function texMadera() {
  const [c, ctx] = lienzo(256, 64);
  ctx.fillStyle = '#8a5a35';
  ctx.fillRect(0, 0, 256, 64);
  const r = rng(9);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(${60 + r() * 30},${35 + r() * 20},20,${0.25 + r() * 0.3})`;
    ctx.lineWidth = 1 + r() * 2;
    ctx.beginPath();
    const y = r() * 64;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(80, y + r() * 8 - 4, 170, y + r() * 8 - 4, 256, y + r() * 6 - 3);
    ctx.stroke();
  }
  return aTextura(c);
}

// Fachada: 2 x 2 módulos de 4 m x 3.5 m (una ventana por módulo). Devuelve el color y un mapa emisivo
// en el que algunas ventanas quedan encendidas de noche.
export function texFachada(base = '#c9b9a3', marco = '#efe7da', vidrio = '#5d7f99', semilla = 1) {
  const MW = 256, MH = 224, W = MW * 2, H = MH * 2;
  const [c, ctx] = lienzo(W, H);
  const [ce, cte] = lienzo(W, H);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  ruido(ctx, W, H, 5000, 0.12, semilla, false);
  ruido(ctx, W, H, 2400, 0.1, semilla + 1, true);
  cte.fillStyle = '#000';
  cte.fillRect(0, 0, W, H);
  const r = rng(semilla * 13 + 7);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const ox = i * MW, oy = j * MH;
      const vx = ox + 36, vy = oy + 46, vw = 184, vh = 120;
      ctx.fillStyle = marco;
      ctx.fillRect(vx - 8, vy - 8, vw + 16, vh + 16);
      const grad = ctx.createLinearGradient(0, vy, 0, vy + vh);
      grad.addColorStop(0, '#9fc1d8');
      grad.addColorStop(1, vidrio);
      ctx.fillStyle = grad;
      ctx.fillRect(vx, vy, vw, vh);
      ctx.fillStyle = marco;
      ctx.fillRect(vx + vw / 2 - 3, vy, 6, vh);
      ctx.fillRect(vx, vy + vh * 0.62, vw, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(ox, oy + MH - 14, MW, 14);
      if (r() < 0.7) {
        cte.fillStyle = r() < 0.5 ? '#ffd79a' : '#fff1d8';
        cte.fillRect(vx, vy, vw, vh);
        cte.fillStyle = '#000';
        cte.fillRect(vx + vw / 2 - 3, vy, 6, vh);
        cte.fillRect(vx, vy + vh * 0.62, vw, 5);
      }
    }
  return { map: aTextura(c), emisivo: aTextura(ce) };
}

// Muro perimetral con rejas
export function texReja() {
  const [c, ctx] = lienzo(256, 128);
  ctx.fillStyle = '#d8d0c2';
  ctx.fillRect(0, 64, 256, 64);
  ruido(ctx, 256, 64, 600, 0.15, 31, false);
  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = '#2f2f33';
  for (let x = 4; x < 256; x += 16) ctx.fillRect(x, 0, 4, 64);
  ctx.fillRect(0, 4, 256, 4);
  ctx.fillRect(0, 56, 256, 6);
  ctx.fillStyle = '#7a1f2b';
  ctx.fillRect(0, 62, 256, 6);
  return aTextura(c);
}

// Letrero de texto (devuelve textura no repetida)
export function texLetrero(lineas, { ancho = 1024, alto = 256, fondo = '#7a1f2b', color = '#ffffff', borde = '#f6efe4', tam = 92, subtam = 46 } = {}) {
  const [c, ctx] = lienzo(ancho, alto);
  if (fondo) {
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, ancho, alto);
  }
  if (borde) {
    ctx.strokeStyle = borde;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, ancho - 28, alto - 28);
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ls = Array.isArray(lineas) ? lineas : [lineas];
  const total = ls.length;
  ls.forEach((t, i) => {
    const s = i === 0 ? tam : subtam;
    ctx.font = `${i === 0 ? 700 : 500} ${s}px "Segoe UI", system-ui, sans-serif`;
    // interlineado según el tamaño de letra (centrado vertical del bloque)
    const lh = Math.min(Math.max(tam, subtam) * 1.25, (alto - 40) / total);
    const y = alto / 2 + (i - (total - 1) / 2) * lh;
    // reducir si no entra
    let tamReal = s;
    while (ctx.measureText(t).width > ancho - 70 && tamReal > 12) {
      tamReal -= 4;
      ctx.font = `${i === 0 ? 700 : 500} ${tamReal}px "Segoe UI", system-ui, sans-serif`;
    }
    ctx.fillText(t, ancho / 2, y);
  });
  return aTextura(c, { repetir: false });
}

// Etiqueta flotante (sprite) con fondo redondeado
export function texEtiqueta(texto) {
  const [c, ctx] = lienzo(512, 128);
  ctx.font = '600 46px "Segoe UI", system-ui, sans-serif';
  const w = Math.min(500, ctx.measureText(texto).width + 60);
  const x = (512 - w) / 2;
  ctx.fillStyle = 'rgba(20,16,20,0.82)';
  const r = 26;
  ctx.beginPath();
  ctx.moveTo(x + r, 20);
  ctx.arcTo(x + w, 20, x + w, 108, r);
  ctx.arcTo(x + w, 108, x, 108, r);
  ctx.arcTo(x, 108, x, 20, r);
  ctx.arcTo(x, 20, x + w, 20, r);
  ctx.fill();
  ctx.strokeStyle = '#ffcf5a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let s = 46;
  while (ctx.measureText(texto).width > w - 40 && s > 16) {
    s -= 2;
    ctx.font = `600 ${s}px "Segoe UI", system-ui, sans-serif`;
  }
  ctx.fillText(texto, 256, 65);
  return aTextura(c, { repetir: false });
}

// Pizarra con fórmulas escritas con tiza
export function texPizarra(lineas) {
  const [c, ctx] = lienzo(1024, 512);
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#23372b';
  ctx.fillRect(18, 18, 988, 476);
  ruido(ctx, 1024, 512, 4000, 0.06, 41, true);
  ctx.fillStyle = 'rgba(240,240,230,0.92)';
  ctx.font = 'italic 54px "Segoe Print", "Comic Sans MS", cursive';
  lineas.forEach((t, i) => ctx.fillText(t, 70, 110 + i * 92));
  return aTextura(c, { repetir: false });
}

// Mural de ecuaciones para el IMCA
export function texMural() {
  const [c, ctx] = lienzo(1024, 512);
  const g = ctx.createLinearGradient(0, 0, 1024, 512);
  g.addColorStop(0, '#203a5c');
  g.addColorStop(1, '#5c2034');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  const r = rng(77);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.arc(r() * 1024, r() * 512, 20 + r() * 160, 0, Math.PI * 2);
    ctx.stroke();
  }
  // espiral áurea sencilla
  ctx.strokeStyle = 'rgba(255,207,90,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let t = 0; t < 18; t += 0.05) {
    const rr = 2 * Math.exp(0.18 * t);
    const x = 820 + rr * Math.cos(t), y = 260 + rr * Math.sin(t);
    t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  const ecuaciones = [
    ['e^(iπ) + 1 = 0', 60, 90, 54],
    ['∇ · E = ρ / ε₀', 380, 150, 44],
    ['ζ(s) = Σ 1/nˢ', 70, 220, 50],
    ['min f(x)  s.a.  g(x) ≤ 0', 80, 320, 40],
    ['P(A|B) = P(B|A)P(A)/P(B)', 330, 400, 38],
    ['ẋ = f(x, t)', 90, 460, 44],
    ['a² + b² = c²', 520, 270, 42],
    ['IMCA', 640, 110, 86],
  ];
  ctx.fillStyle = '#f6efe4';
  ecuaciones.forEach(([t, x, y, s]) => {
    ctx.font = `${t === 'IMCA' ? 800 : 500} ${s}px "Cambria Math", "Times New Roman", serif`;
    ctx.fillText(t, x, y);
  });
  return aTextura(c, { repetir: false });
}

// Pantalla de monitor con código
export function texCodigo() {
  const [c, ctx] = lienzo(512, 320);
  ctx.fillStyle = '#10141c';
  ctx.fillRect(0, 0, 512, 320);
  const lineas = [
    ['#version 330 core', '#7fa7ff'],
    ['in vec3 position;', '#e6e6e6'],
    ['uniform mat4 projection;', '#ffcf5a'],
    ['uniform mat4 view;', '#ffcf5a'],
    ['uniform mat4 model;', '#ffcf5a'],
    ['void main() {', '#e6e6e6'],
    ['  gl_Position = projection *', '#9be39b'],
    ['     view * model *', '#9be39b'],
    ['     vec4(position, 1.0);', '#9be39b'],
    ['}', '#e6e6e6'],
  ];
  ctx.font = '22px Consolas, "Courier New", monospace';
  lineas.forEach(([t, col], i) => {
    ctx.fillStyle = '#56607a';
    ctx.fillText(String(i + 1).padStart(2, ' '), 12, 34 + i * 28);
    ctx.fillStyle = col;
    ctx.fillText(t, 52, 34 + i * 28);
  });
  return aTextura(c, { repetir: false });
}

// Tabla periódica simplificada (primeros 18 elementos)
export function texTablaPeriodica() {
  const [c, ctx] = lienzo(1024, 512);
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#7a1f2b';
  ctx.font = '700 40px "Segoe UI", sans-serif';
  ctx.fillText('Tabla periódica (períodos 1–3)', 40, 60);
  const el = [
    ['H', 1, 1], ['He', 1, 18],
    ['Li', 2, 1], ['Be', 2, 2], ['B', 2, 13], ['C', 2, 14], ['N', 2, 15], ['O', 2, 16], ['F', 2, 17], ['Ne', 2, 18],
    ['Na', 3, 1], ['Mg', 3, 2], ['Al', 3, 13], ['Si', 3, 14], ['P', 3, 15], ['S', 3, 16], ['Cl', 3, 17], ['Ar', 3, 18],
  ];
  const colores = { 1: '#f2a7a0', 2: '#f7cf8c', 13: '#bde0a8', 14: '#a8d5e0', 15: '#a8bce0', 16: '#c7b0e0', 17: '#e0b0d2', 18: '#d8d8d8' };
  el.forEach(([s, p, g], i) => {
    const x = 40 + (g - 1) * 53, y = 90 + (p - 1) * 130;
    ctx.fillStyle = colores[g] || '#ddd';
    ctx.fillRect(x, y, 50, 120);
    ctx.strokeStyle = '#444';
    ctx.strokeRect(x, y, 50, 120);
    ctx.fillStyle = '#222';
    ctx.font = '16px sans-serif';
    ctx.fillText(String(i + 1), x + 5, y + 20);
    ctx.font = '700 26px sans-serif';
    ctx.fillText(s, x + 8, y + 70);
  });
  return aTextura(c, { repetir: false });
}

// Portada del libro de los 50 años
export function texLibro() {
  const [c, ctx] = lienzo(256, 352);
  ctx.fillStyle = '#7a1f2b';
  ctx.fillRect(0, 0, 256, 352);
  ctx.strokeStyle = '#ffcf5a';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 228, 324);
  ctx.fillStyle = '#ffcf5a';
  ctx.textAlign = 'center';
  ctx.font = '800 96px Georgia, serif';
  ctx.fillText('50', 128, 150);
  ctx.font = '600 26px Georgia, serif';
  ctx.fillText('años de la', 128, 200);
  ctx.fillText('Facultad de', 128, 236);
  ctx.fillText('Ciencias', 128, 272);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('1960 – 2010', 128, 316);
  return aTextura(c, { repetir: false });
}

// Casilleros metálicos (cada repetición = 1 m de ancho x 2 m de alto, 3 columnas x 4 filas)
export function texCasilleros() {
  const [c, ctx] = lienzo(192, 256);
  const colores = ['#2f5d8a', '#2f5d8a', '#2f5d8a'];
  for (let col = 0; col < 3; col++)
    for (let fila = 0; fila < 4; fila++) {
      const x = col * 64, y = fila * 64;
      ctx.fillStyle = colores[col];
      ctx.fillRect(x, y, 64, 64);
      ctx.strokeStyle = '#1b3550';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, 60, 60);
      ctx.fillStyle = '#1b3550';
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 16, y + 10 + k * 5, 32, 2); // rejilla de ventilación
      ctx.fillStyle = '#c9ced4';
      ctx.fillRect(x + 50, y + 30, 5, 12); // chapa
    }
  return aTextura(c);
}

// Pizarra de menú del cafetín
export function texMenu() {
  const [c, ctx] = lienzo(512, 640);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#1f2a22';
  ctx.fillRect(16, 16, 480, 608);
  ctx.fillStyle = '#ffcf5a';
  ctx.textAlign = 'center';
  ctx.font = '700 64px "Segoe Print", "Comic Sans MS", cursive';
  ctx.fillText('MENÚ', 256, 96);
  ctx.font = '500 30px "Segoe Print", "Comic Sans MS", cursive';
  ctx.fillStyle = '#f4f1ea';
  ['Entrada', '· Sopa del día', '· Papa a la huancaína', '', 'Segundo', '· Arroz con pollo', '· Lomo saltado', '· Tallarines verdes', '', 'Refresco: chicha morada'].forEach((t, i) => {
    ctx.textAlign = t.startsWith('·') ? 'left' : 'center';
    ctx.fillText(t, t.startsWith('·') ? 70 : 256, 160 + i * 44);
  });
  return aTextura(c, { repetir: false });
}

// Estante de golosinas y productos (tienda)
export function texProductos() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#e9e2d4';
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(55);
  for (let fila = 0; fila < 4; fila++) {
    ctx.fillStyle = '#8a5a35';
    ctx.fillRect(0, fila * 64 + 58, 256, 6);
    let x = 4;
    while (x < 250) {
      const w = 10 + r() * 18, h = 20 + r() * 30;
      ctx.fillStyle = `hsl(${Math.floor(r() * 360)},70%,${45 + r() * 20}%)`;
      ctx.fillRect(x, fila * 64 + 58 - h, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x + 2, fila * 64 + 58 - h + 4, w - 4, 4);
      x += w + 3;
    }
  }
  return aTextura(c);
}

// Planisferio celeste para la sala de astronomía
export function texPlanisferio() {
  const [c, ctx] = lienzo(512, 512);
  ctx.fillStyle = '#0d1430';
  ctx.fillRect(0, 0, 512, 512);
  const r = rng(91);
  ctx.strokeStyle = 'rgba(150,170,255,0.35)';
  for (let k = 1; k <= 4; k++) {
    ctx.beginPath(); ctx.arc(256, 256, k * 55, 0, Math.PI * 2); ctx.stroke();
  }
  for (let a = 0; a < 12; a++) {
    ctx.beginPath(); ctx.moveTo(256, 256); ctx.lineTo(256 + 230 * Math.cos(a * Math.PI / 6), 256 + 230 * Math.sin(a * Math.PI / 6)); ctx.stroke();
  }
  for (let i = 0; i < 380; i++) {
    const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 230;
    const s = r() < 0.08 ? 3 : 1.4;
    ctx.fillStyle = `rgba(255,255,${200 + r() * 55},${0.6 + r() * 0.4})`;
    ctx.beginPath(); ctx.arc(256 + rad * Math.cos(ang), 256 + rad * Math.sin(ang), s, 0, Math.PI * 2); ctx.fill();
  }
  // Cruz del Sur (estilizada)
  ctx.strokeStyle = 'rgba(255,207,90,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(330, 140); ctx.lineTo(330, 210); ctx.moveTo(305, 170); ctx.lineTo(352, 178); ctx.stroke();
  ctx.fillStyle = '#ffcf5a';
  ctx.font = '600 20px sans-serif';
  ctx.fillText('Cruz del Sur', 300, 235);
  ctx.font = '700 26px sans-serif';
  ctx.fillText('Cielo austral', 20, 40);
  return aTextura(c, { repetir: false });
}

// Periódico mural / tablero de corcho
export function texCorcho() {
  const [c, ctx] = lienzo(512, 320);
  ctx.fillStyle = '#b98a57';
  ctx.fillRect(0, 0, 512, 320);
  ruido(ctx, 512, 320, 3000, 0.2, 61, false);
  const r = rng(62);
  for (let i = 0; i < 9; i++) {
    const x = 20 + (i % 3) * 165 + r() * 20, y = 20 + Math.floor(i / 3) * 100 + r() * 10;
    ctx.save();
    ctx.translate(x + 60, y + 40);
    ctx.rotate((r() - 0.5) * 0.15);
    ctx.fillStyle = ['#fff8c4', '#ffffff', '#cde8ff', '#ffd6e0'][i % 4];
    ctx.fillRect(-60, -40, 120, 80);
    ctx.fillStyle = '#555';
    for (let k = 0; k < 4; k++) ctx.fillRect(-48, -24 + k * 14, 70 + r() * 25, 4);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(0, -36, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return aTextura(c, { repetir: false });
}

// Reja verde con rombos (Puerta 5). Una repetición = 2 m x 2.6 m.
export function texRejaVerde() {
  const [c, ctx] = lienzo(256, 320);
  ctx.clearRect(0, 0, 256, 320);
  ctx.strokeStyle = '#1e5a3c';
  ctx.lineCap = 'square';
  ctx.lineWidth = 7;
  for (let k = -320; k < 576; k += 64) {
    ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + 320, 320); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(k + 320, 0); ctx.lineTo(k, 320); ctx.stroke();
  }
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 306);
  ctx.fillStyle = '#1e5a3c';
  ctx.fillRect(0, 150, 256, 12);
  return aTextura(c);
}

// Fachada de la Facultad: concreto con ventanas corridas (2 pisos x 8 m por repetición) y paneles rojizos
export function texFachadaFC(semilla = 11) {
  const W = 512, H = 448, PM = 64; // 64 px por metro
  const [c, ctx] = lienzo(W, H);
  const [ce, cte] = lienzo(W, H);
  ctx.fillStyle = '#d6d3cb';
  ctx.fillRect(0, 0, W, H);
  ruido(ctx, W, H, 7000, 0.1, semilla, false);
  ruido(ctx, W, H, 3000, 0.1, semilla + 1, true);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  for (let y = 0; y < H; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } // marcas del encofrado
  cte.fillStyle = '#000';
  cte.fillRect(0, 0, W, H);
  const r = rng(semilla * 7);
  for (let piso = 0; piso < 2; piso++) {
    const oy = piso * 224; // en el canvas el piso de arriba va primero
    const y0 = oy + 224 - 2.6 * PM, y1 = oy + 224 - 1.0 * PM; // ventana corrida entre 1.0 m y 2.6 m
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#41505c');
    g.addColorStop(1, '#26313a');
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, W, y1 - y0);
    ctx.fillStyle = 'rgba(160,190,210,0.25)';
    ctx.fillRect(0, y0 + 4, W, 10);
    ctx.fillStyle = '#2a2a2a';
    for (let x = 0; x <= W; x += PM * 1.0) ctx.fillRect(x - 3, y0, 6, y1 - y0);
    ctx.fillRect(0, y0 + (y1 - y0) * 0.35, W, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, oy + 224 - 2.6 * PM - 8, W, 8); // sombra de la viga
    // ventanas encendidas de noche, por tramos
    for (let x = 0; x < W; x += PM) {
      if (r() < 0.65) { cte.fillStyle = r() < 0.5 ? '#ffe2b0' : '#f4f6ff'; cte.fillRect(x + 3, y0, PM - 6, y1 - y0); }
    }
    // panel de ladrillo caravista al inicio del módulo (según fotos)
    dibujarLadrillos(ctx, 0, oy + 224 - 3.0 * PM, 1.4 * PM, 2.7 * PM, PM, semilla + piso);
    cte.fillStyle = '#000';
    cte.fillRect(0, oy + 224 - 3.0 * PM, 1.4 * PM, 2.7 * PM);
  }
  return { map: aTextura(c), emisivo: aTextura(ce) };
}

// Revestimiento blanco con bruñas horizontales (edificio de la Biblioteca). Repetición de 4 m x 4 m.
export function texBlancoBrunado() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#ecebe6';
  ctx.fillRect(0, 0, 256, 256);
  ruido(ctx, 256, 256, 1500, 0.05, 71, false);
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  for (let y = 0; y < 256; y += 38.4) ctx.fillRect(0, y, 256, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  ctx.fillRect(127, 0, 2, 256);
  return aTextura(c);
}

// Mampara de vidrio con parantes. Repetición de 2.4 m x 3.5 m.
export function texMampara() {
  const [c, ctx] = lienzo(192, 280);
  const [ce, cte] = lienzo(192, 280);
  const g = ctx.createLinearGradient(0, 0, 192, 280);
  g.addColorStop(0, '#3c4c5a');
  g.addColorStop(0.5, '#56697a');
  g.addColorStop(1, '#2c3843');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 192, 280);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(70, 0); ctx.lineTo(10, 280); ctx.lineTo(-40, 280); ctx.fill();
  ctx.fillStyle = '#1d2226';
  for (const x of [0, 96, 192]) ctx.fillRect(x - 4, 0, 8, 280);
  for (const y of [0, 92, 280]) ctx.fillRect(0, y - 4, 192, 8);
  cte.fillStyle = '#000';
  cte.fillRect(0, 0, 192, 280);
  cte.fillStyle = '#ffe9c4';
  cte.fillRect(4, 96, 88, 180);
  cte.fillRect(100, 4, 88, 84);
  return { map: aTextura(c), emisivo: aTextura(ce) };
}

// Valla metálica de barrotes verticales (transparente entre barrotes). Repetición de 1 m x 1 m.
export function texVallas() {
  const [c, ctx] = lienzo(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#c3c7cb';
  for (let x = 4; x < 128; x += 14) ctx.fillRect(x, 0, 4, 128);
  ctx.fillRect(0, 0, 128, 8);
  ctx.fillRect(0, 120, 128, 8);
  return aTextura(c);
}

// Ladrillo caravista rojo. Repetición de 1 m x 1 m (4 ladrillos por hilada, 12 hiladas).
function dibujarLadrillos(ctx, x0, y0, w, h, pxM, semilla) {
  const r = rng(semilla);
  const bw = pxM / 4, bh = pxM / 12;
  ctx.fillStyle = '#d9cfc2'; // mortero
  ctx.fillRect(x0, y0, w, h);
  for (let fila = 0, y = y0; y < y0 + h; fila++, y += bh) {
    const desf = fila % 2 ? bw / 2 : 0;
    for (let x = x0 - desf; x < x0 + w; x += bw) {
      const l = 36 + r() * 10;
      ctx.fillStyle = `hsl(${6 + r() * 6},${48 + r() * 12}%,${l}%)`;
      const xa = Math.max(x0, x + 1.5), xb = Math.min(x0 + w, x + bw - 1.5);
      if (xb > xa) ctx.fillRect(xa, y + 1.5, xb - xa, Math.min(bh - 3, y0 + h - y - 1.5));
    }
  }
}
export function texLadrillo() {
  const [c, ctx] = lienzo(256, 256);
  dibujarLadrillos(ctx, 0, 0, 256, 256, 256, 91);
  return aTextura(c);
}

// Fachada del Pabellón R (según fotos): marco de concreto blanco con muros de ladrillo caravista y
// ventanas altas. Repetición de 8 m x 8 m (2 tramos x 2 pisos de 4 m).
export function texFachadaLadrillo(semilla = 21) {
  const PM = 48, W = 8 * PM, H = 8 * PM;
  const [c, ctx] = lienzo(W, H);
  const [ce, cte] = lienzo(W, H);
  cte.fillStyle = '#000';
  cte.fillRect(0, 0, W, H);
  ctx.fillStyle = '#eeece6';
  ctx.fillRect(0, 0, W, H);
  ruido(ctx, W, H, 4000, 0.06, semilla, false);
  const r = rng(semilla * 3);
  for (let piso = 0; piso < 2; piso++)
    for (let tramo = 0; tramo < 2; tramo++) {
      const ox = tramo * 4 * PM, oy = piso * 4 * PM; // oy: parte alta del piso en el canvas
      const yBase = oy + 4 * PM; // nivel del piso
      // ladrillo entre la columna (0.4 m) y hasta 2.6 m de altura
      dibujarLadrillos(ctx, ox + 0.4 * PM, yBase - 2.6 * PM, 3.6 * PM, 2.6 * PM, PM, semilla + piso * 2 + tramo);
      // ventana alta con rejas entre 2.6 y 3.3 m
      if (r() < 0.75) {
        const vx = ox + 0.9 * PM, vw = 2.6 * PM, vy = yBase - 3.3 * PM, vh = 0.7 * PM;
        ctx.fillStyle = '#39424a';
        ctx.fillRect(vx, vy, vw, vh);
        ctx.fillStyle = '#d8d8d4';
        for (let x = vx; x <= vx + vw; x += vw / 6) ctx.fillRect(x - 1.5, vy, 3, vh);
        if (r() < 0.7) { cte.fillStyle = '#ffe6b8'; cte.fillRect(vx + 2, vy + 2, vw - 4, vh - 4); }
      } else {
        dibujarLadrillos(ctx, ox + 0.4 * PM, yBase - 3.3 * PM, 3.6 * PM, 0.7 * PM, PM, semilla + 9);
      }
      // viga blanca (3.3–4 m) y sombra bajo ella
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(ox, yBase - 3.3 * PM, 4 * PM, 3);
    }
  return { map: aTextura(c), emisivo: aTextura(ce) };
}

// Persianas enrollables blancas (laboratorios). Repetición de 1.2 m de ancho x 2 m de alto.
export function texPersianas() {
  const [c, ctx] = lienzo(96, 160);
  ctx.fillStyle = '#e6e8ea';
  ctx.fillRect(0, 0, 96, 160);
  ruido(ctx, 96, 160, 300, 0.05, 81, false);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 0, 3, 160);
  ctx.fillRect(0, 0, 96, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(92, 0, 4, 160); // rendija de luz
  return aTextura(c);
}

// Gabinetes blancos de mesón de laboratorio: repetición de 1 m de ancho x 3.5 m de alto
// (solo los 0.85 m inferiores tienen puertas y cajones).
export function texGabinete() {
  const PM = 64, H = 3.5 * PM;
  const [c, ctx] = lienzo(PM, H);
  ctx.fillStyle = '#f1f2f0';
  ctx.fillRect(0, 0, PM, H);
  const y0 = H - 0.85 * PM;
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(0, H - 0.08 * PM, PM, 0.08 * PM); // zócalo
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, y0 + 2, PM / 2 - 3, 0.75 * PM);
  ctx.strokeRect(PM / 2 + 1, y0 + 2, PM / 2 - 3, 0.75 * PM);
  ctx.fillStyle = '#8f9499';
  ctx.fillRect(PM / 2 - 8, y0 + 10, 3, 14);
  ctx.fillRect(PM / 2 + 5, y0 + 10, 3, 14);
  return aTextura(c);
}

// Portón metálico enrollable gris (volumen bajo del patio)
export function texPorton() {
  const [c, ctx] = lienzo(256, 192);
  ctx.fillStyle = '#7d8a90';
  ctx.fillRect(0, 0, 256, 192);
  for (let y = 0; y < 192; y += 8) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, y, 256, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y + 2, 256, 1);
  }
  ctx.fillStyle = '#5d686d';
  ctx.fillRect(0, 0, 6, 192); ctx.fillRect(250, 0, 6, 192);
  ctx.fillRect(120, 178, 16, 6);
  return aTextura(c, { repetir: false });
}

// Adoquines circulares (patio)
export function texAdoquin() {
  const [c, ctx] = lienzo(256, 256);
  ctx.fillStyle = '#8f8b84';
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(303);
  for (let y = 16; y < 256; y += 30)
    for (let x = (y / 30) % 2 ? 16 : 31; x < 256; x += 30) {
      const g = 165 + r() * 35;
      ctx.fillStyle = `rgb(${g},${g - 4},${g - 10})`;
      ctx.beginPath(); ctx.ellipse(x, y, 12 + r() * 2, 11 + r() * 2, r() * 3, 0, Math.PI * 2); ctx.fill();
    }
  return aTextura(c);
}

// Toldo a rayas rojas y blancas (terraza del cafetín)
export function texToldo() {
  const [c, ctx] = lienzo(256, 64);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#f3efe8' : '#a3172b';
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  return aTextura(c, { repetir: false });
}
