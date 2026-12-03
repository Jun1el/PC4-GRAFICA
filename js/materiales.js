// Materiales compartidos. Casi todos son MeshLambertMaterial: iluminación difusa de Lambert (semana 12).
import * as THREE from 'three';
import * as T from './textures.js';

export const M = {};
export const matsNoche = []; // fachadas cuyas ventanas se encienden de noche
export const animables = []; // funciones (t, dt) que se ejecutan en cada cuadro

const lambert = (o) => new THREE.MeshLambertMaterial(o);
// Materiales interiores: un poco de emisión simula la luz de los fluorescentes y la luz rebotada
const interior = (o, e = 0x5c5a54) => new THREE.MeshLambertMaterial({ emissive: e, ...o });

function fachada(base, marco, vidrio, semilla) {
  const t = T.texFachada(base, marco, vidrio, semilla);
  const m = lambert({ map: t.map, emissiveMap: t.emisivo, emissive: 0xffffff, emissiveIntensity: 0 });
  matsNoche.push(m);
  return m;
}

export function crearMateriales() {
  M.pasto = lambert({ map: T.texPasto() });
  M.vereda = lambert({ map: T.texVereda() });
  M.asfalto = lambert({ map: T.texAsfalto() });
  M.reja = lambert({ map: T.texReja(), alphaTest: 0.5, side: THREE.DoubleSide });
  M.concreto = lambert({ map: T.texPintura('#a9a49b', 8) });
  M.techo = lambert({ map: T.texPintura('#8d877d', 9) });

  M.pintura = interior({ map: T.texPintura('#efe8dc', 5) });
  M.pinturaCrema = interior({ map: T.texPintura('#e9dcc4', 15) });
  M.pinturaBlanca = interior({ map: T.texPintura('#f4f4f2', 6) });
  M.cielorraso = interior({ map: T.texPintura('#f4f4f2', 7) }, 0x9a978f);
  M.pisoInterior = interior({ map: T.texLoseta() });
  M.pisoGris = interior({ map: T.texLoseta('#c9ccd0', '#bfc3c8') });
  M.pisoRojo = interior({ map: T.texLoseta('#b0705a', '#9e6250') });
  M.losa = [M.cielorraso, M.cielorraso, M.pisoInterior, M.cielorraso, M.cielorraso, M.cielorraso];
  M.losaGris = [M.cielorraso, M.cielorraso, M.pisoGris, M.cielorraso, M.cielorraso, M.cielorraso];
  M.losaRoja = [M.concreto, M.concreto, M.pisoRojo, M.concreto, M.concreto, M.concreto];
  M.peldano = interior({ map: T.texPintura('#b9b2a5', 12) });

  M.madera = interior({ map: T.texMadera() }, 0x2a2018);
  M.granate = lambert({ color: 0x7a1f2b });
  M.azul = lambert({ color: 0x1f4e8c });
  M.metal = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.35 });
  M.metalOscuro = lambert({ color: 0x3b3f46 });
  M.negro = lambert({ color: 0x1b1b1e });
  M.blanco = interior({ color: 0xf2f2ef });
  M.vidrio = new THREE.MeshPhysicalMaterial({ color: 0xcfe8f5, transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  M.puerta = lambert({ color: 0x5b3b25 });
  M.troncos = lambert({ color: 0x6b4a2f });
  M.copas = lambert({ color: 0xffffff });
  M.planta = lambert({ color: 0x4f8a36 });
  M.tela = interior({ color: 0x2e5e8c }, 0x101820);
  M.telaRoja = interior({ color: 0x8c2e3a }, 0x1a0c0e);
  M.pizarra = lambert({ color: 0x23372b });
  M.casilleros = interior({ map: T.texCasilleros() }, 0x101820);
  M.productos = interior({ map: T.texProductos() }, 0x2a2a2a);
  M.codigo = new THREE.MeshBasicMaterial({ map: T.texCodigo() });
  M.luzTecho = new THREE.MeshBasicMaterial({ color: 0xfffbf0 });
  M.persona = new THREE.MeshLambertMaterial({ vertexColors: true });

  // Facultad: concreto con ventanas corridas y paneles rojizos (según fotos)
  const tfc = T.texFachadaFC(11);
  M.fachadaFC = lambert({ map: tfc.map, emissiveMap: tfc.emisivo, emissive: 0xffffff, emissiveIntensity: 0 });
  matsNoche.push(M.fachadaFC);
  // Biblioteca: revestimiento blanco con bruñas, mampara de vidrio y paneles rojos
  M.fachadaBib = lambert({ map: T.texBlancoBrunado() });
  const tm = T.texMampara();
  M.mampara = lambert({ map: tm.map, emissiveMap: tm.emisivo, emissive: 0xffffff, emissiveIntensity: 0 });
  matsNoche.push(M.mampara);
  M.blancoMate = lambert({ color: 0xe9e8e3 });
  M.rojoPanel = lambert({ color: 0x8e2f2c });
  M.terracota = lambert({ color: 0xb0533a });
  M.concretoFC = lambert({ map: T.texPintura('#b9b3a7', 13) });
  // Puerta 5
  M.concretoPortal = lambert({ map: T.texPintura('#c7bfae', 14) });
  M.rejaVerde = lambert({ map: T.texRejaVerde(), alphaTest: 0.5, side: THREE.DoubleSide });
  M.verdeReja = lambert({ color: 0x1e5a3c });
  M.naranja = lambert({ color: 0xff6a1a });
  M.amarilloVia = lambert({ color: 0xf2c218 });
  M.galvanizado = lambert({ color: 0xb8bcc0 });
  // Pabellón R: concreto blanco con ladrillo caravista y ventanas altas (según fotos)
  const tr = T.texFachadaLadrillo(21);
  M.fachadaR = lambert({ map: tr.map, emissiveMap: tr.emisivo, emissive: 0xffffff, emissiveIntensity: 0 });
  matsNoche.push(M.fachadaR);
  M.ladrillo = lambert({ map: T.texLadrillo() });
  // fachadas de las alas hacia el patio de la Facultad (según fotos: concreto blanco y ladrillo)
  const tp = T.texFachadaLadrillo(33);
  M.fachadaPatioFC = lambert({ map: tp.map, emissiveMap: tp.emisivo, emissive: 0xffffff, emissiveIntensity: 0 });
  matsNoche.push(M.fachadaPatioFC);
  M.porton = lambert({ map: T.texPorton() });
  M.adoquin = lambert({ map: T.texAdoquin() });
  M.toldo = lambert({ map: T.texToldo(), side: THREE.DoubleSide });
  M.agua = lambert({ color: 0x8fc9df });
  M.floresMoradas = lambert({ color: 0x7b4fb8 });
  M.concretoBlanco = lambert({ map: T.texPintura('#eceae4', 17) });
  // laboratorios de Química (según fotos)
  M.persiana = interior({ map: T.texPersianas() }, 0xb8b8b4);
  M.gabinete = interior({ map: T.texGabinete() }, 0x55554f);
  M.encimera = interior({ color: 0x5d6166 }, 0x151515);
  M.acero = new THREE.MeshStandardMaterial({ color: 0xb9bdc1, metalness: 0.6, roughness: 0.35 });
  M.estufa = interior({ color: 0x3f7fd0 }, 0x101828);
  M.balonVerde = lambert({ color: 0x3f6f5a });
  M.balonGris = lambert({ color: 0x8c9196 });
  M.termo = interior({ color: 0xe8e6df }, 0x303030);
  M.termoAzul = interior({ color: 0x6f9fb0 }, 0x102028);
  M.fachadaCiudad = fachada('#9c968e', '#c8c2b8', '#3e5468', 6);
  M.fachadaCaseta = fachada('#e8e1d3', '#ffffff', '#4f6c86', 3);
}
