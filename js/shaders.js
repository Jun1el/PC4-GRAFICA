// Shaders GLSL propios (semana 11): cada material define su vertex y su fragment shader.
import * as THREE from 'three';

// ---------- Cielo: degradado + sol + estrellas procedurales ----------
export function crearMaterialCielo() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uNoche: { value: 0 },
      uSol: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
      uTiempo: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        // el cielo sigue a la cámara: se dibuja siempre al fondo
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uNoche;
      uniform vec3 uSol;
      uniform float uTiempo;
      varying vec3 vDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0);
        // colores de día y de noche (cenit y horizonte)
        vec3 cenitDia = vec3(0.24, 0.50, 0.86);
        vec3 horDia   = vec3(0.80, 0.88, 0.95);
        vec3 cenitNoc = vec3(0.01, 0.02, 0.06);
        vec3 horNoc   = vec3(0.08, 0.07, 0.16);
        float t = pow(max(h, 0.0), 0.55);
        vec3 dia = mix(horDia, cenitDia, t);
        vec3 noc = mix(horNoc, cenitNoc, t);
        vec3 col = mix(dia, noc, uNoche);

        // sol (de día) y luna (de noche) en la misma dirección
        float s = max(dot(d, normalize(uSol)), 0.0);
        col += vec3(1.0, 0.92, 0.75) * pow(s, 900.0) * 6.0 * (1.0 - uNoche);
        col += vec3(1.0, 0.85, 0.6) * pow(s, 12.0) * 0.25 * (1.0 - uNoche);
        col += vec3(0.85, 0.9, 1.0) * smoothstep(0.9993, 0.9996, s) * uNoche;

        // estrellas: celdas de una cuadrícula en la esfera
        vec3 celda = floor(d * 220.0);
        float e = hash(celda);
        float brillo = step(0.9975, e) * (0.6 + 0.4 * sin(uTiempo * 2.0 + e * 60.0));
        col += vec3(brillo) * uNoche * smoothstep(0.0, 0.25, d.y);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// ---------- Marcador de punto de interés: brillo de Fresnel pulsante ----------
export function crearMaterialMarcador(color = 0xffcf5a) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTiempo: { value: 0 },
      uActivo: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vVista;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vVista = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTiempo;
      uniform float uActivo;
      varying vec3 vNormal;
      varying vec3 vVista;
      void main() {
        float fres = pow(1.0 - abs(dot(vNormal, vVista)), 2.0);
        float pulso = 0.65 + 0.35 * sin(uTiempo * 3.0);
        float a = (0.35 + fres) * pulso * (0.8 + uActivo * 0.8);
        gl_FragColor = vec4(uColor * (1.0 + uActivo), a);
      }`,
  });
}

// ---------- Pantalla del osciloscopio: rejilla + onda senoidal ----------
export function crearMaterialOsciloscopio() {
  return new THREE.ShaderMaterial({
    uniforms: { uTiempo: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTiempo;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        vec3 col = vec3(0.02, 0.07, 0.04);
        // rejilla de 10 x 8 divisiones
        vec2 g = abs(fract(uv * vec2(10.0, 8.0)) - 0.5);
        float rej = step(0.47, max(g.x, g.y));
        col += vec3(0.0, 0.18, 0.08) * rej;
        // onda: y = 0.5 + A sin(2π f x - ω t)
        float y = 0.5 + 0.28 * sin(6.2831 * 2.5 * uv.x - uTiempo * 4.0);
        float y2 = 0.5 + 0.18 * sin(6.2831 * 5.0 * uv.x - uTiempo * 6.0 + 1.0);
        float l1 = smoothstep(0.018, 0.0, abs(uv.y - y));
        float l2 = smoothstep(0.014, 0.0, abs(uv.y - y2));
        col += vec3(0.25, 1.0, 0.45) * l1 + vec3(1.0, 0.85, 0.2) * l2 * 0.8;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// ---------- Plasma de la cámara de sputtering ----------
export function crearMaterialPlasma() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTiempo: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vVista;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vVista = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTiempo;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vVista;
      void main() {
        float ondas = sin(vPos.y * 18.0 - uTiempo * 5.0) * 0.5 + 0.5;
        ondas *= sin(atan(vPos.z, vPos.x) * 6.0 + uTiempo * 2.0) * 0.5 + 0.5;
        float fres = pow(1.0 - abs(dot(vNormal, vVista)), 1.5);
        vec3 col = mix(vec3(0.55, 0.2, 1.0), vec3(1.0, 0.45, 0.95), ondas);
        gl_FragColor = vec4(col, 0.25 + 0.55 * fres + 0.2 * ondas);
      }`,
  });
}
