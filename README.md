# Recorrido Virtual · Facultad de Ciencias UNI

**PC4 · Computación Gráfica · Universidad Nacional de Ingeniería**

Página web con un recorrido 3D en primera persona por la **Facultad de Ciencias de la UNI**, hecho con **Three.js**.

Se entra por la **Puerta N.° 5** (portada con pilares en arco, letras de la UNI y rejas verdes), se pasa el **control de seguridad** (detector de metales y vigilante) y, unos 20 m más adelante por un camino entre áreas verdes, se llega a la Facultad. El recorrido incluye:

- **Edificio de la Facultad de Ciencias** (sótano + 4 pisos, escalera central):
  - Sótano: laboratorios de Física y aulas de Ingeniería Física.
  - Piso 1: cafetín, Tienda de Willy y casilleros.
  - Piso 2: Decanato, Estadística, direcciones de las escuelas y SS.HH.
  - Piso 3: a la derecha los laboratorios de CC 1, 2 y 3; a la izquierda los laboratorios 4 y 5 y el salón del CEC.
  - Piso 4: a la derecha los laboratorios de Química; a la izquierda las aulas.
- **Edificio blanco de la Biblioteca** (sótano + 2 pisos):
  - Sótano: laboratorios de Física e Ingeniería Física, y la sala de Astronomía.
  - Piso 1: sala de profesores, laboratorio de Química y aula.
  - Piso 2: biblioteca, laboratorio y aula.
- **Parque**, con gente descansando en el pasto.
- **Pabellón R** (3 pisos): solo aulas escalonadas con pizarra de tiza; la escalera es exterior y se entra por galerías.

Hay **25 puntos de interés** con fichas informativas.

> **Demo:** `https://<usuario>.github.io/<repositorio>/` (reemplazar después de publicar)
> **Video:** `<enlace al video>`

---

## Cómo ejecutarlo

El proyecto no necesita compilación ni `npm install`. Three.js ya está incluido en `vendor/`.

Hay que abrirlo **con un servidor local**, porque los módulos ES no cargan si se abre el `index.html` con doble clic (`file://`).

```bash
# Desde la carpeta PC4
python -m http.server 8000
# y abrir http://localhost:8000 en Chrome, Edge o Firefox
```

En VS Code también funciona la extensión **Live Server** (clic derecho en `index.html` → *Open with Live Server*).

## Publicarlo en GitHub Pages

1. Crear un repositorio en GitHub (por ejemplo `recorrido-fc-uni`) y subir **el contenido de esta carpeta**:
   ```bash
   cd PC4
   git init
   git add .
   git commit -m "Recorrido virtual Facultad de Ciencias UNI"
   git branch -M main
   git remote add origin https://github.com/<usuario>/recorrido-fc-uni.git
   git push -u origin main
   ```
2. En el repositorio, ir a **Settings → Pages**.
3. En *Build and deployment*, elegir **Source: Deploy from a branch**, rama `main` y carpeta `/ (root)`, y guardar.
4. En uno o dos minutos la página queda en `https://<usuario>.github.io/recorrido-fc-uni/`.

El archivo `.nojekyll` ya está incluido para que GitHub sirva todos los archivos tal cual.

## Controles

| Tecla | Acción |
|---|---|
| `W A S D` / flechas | Caminar (`Shift` para correr) |
| Mouse | Mirar (clic en la escena para capturar el mouse) |
| `E` | Abrir la ficha del lugar cercano (rombos dorados) |
| `T` | Teletransportarse a cualquiera de los 25 lugares |
| `G` | Recorrido guiado automático por todos los lugares |
| `N` | Alternar día y noche |
| `H` | Ayuda |
| `Esc` | Pausa / soltar el mouse |

Para cambiar de piso, camina por la escalera del hall: se sube por la mitad izquierda y se baja por la derecha. En el Pabellón R la escalera está afuera, en el extremo este.

El **recorrido guiado** también se puede iniciar desde la pantalla de inicio y funciona sin teclado: camina solo, sube y baja escaleras y se detiene en cada lugar. Es útil para grabar el video y para pantallas táctiles.

## Conceptos del curso aplicados

| Concepto | Semana | Dónde está |
|---|---|---|
| Cámara en perspectiva (`fov`, aspecto, `near`, `far`), como `gluPerspective` | 9 y 11 | `js/main.js`: `PerspectiveCamera(70, aspect, 0.1, 900)` |
| Cámara en primera persona con yaw/pitch; `forward` y `right = forward × up` | 10 | `js/main.js`: función `mover()` |
| Transformaciones de modelo (traslación, rotación, escala) y animación acumulada | 10 y 11 | Péndulo, goniómetro, cúpula, marcadores y cubo del proyector |
| Lectura de mallas **OBJ** (`v`, `vn`, `f`) | 10 | `models/matraz.obj` cargado con `OBJLoader` (lab. de Química) |
| La tetera de Utah | 10 | Lab. de Química (`TeapotGeometry`) |
| **Shaders GLSL** propios (vertex + fragment, `uniform`, `varying`) | 11 | `js/shaders.js`: cielo con estrellas, marcadores, osciloscopio y plasma |
| **Texturas** y coordenadas **UV** | 12 | `js/textures.js`: todas las texturas se generan en `<canvas>`; `js/builder.js` calcula las UV en metros |
| Iluminación **difusa de Lambert** | 12 | `MeshLambertMaterial` en edificios y muebles, sol direccional con sombras y luces puntuales |
| Render a textura (`WebGLRenderTarget`) | extra | Proyector del laboratorio de Cómputo |
| Instanciación (`InstancedMesh`) | extra | Más de 2 000 libros de la biblioteca y los árboles del campus |
| Edificios de varios pisos: colisiones con rango de altura y superficies caminables (pisos, rampas de escalera, gradas) | extra | `js/builder.js`: `escalera()`, `losa()`; `js/main.js`: `alturaPiso()`, `colisiona()` |
| Lotes de geometría: miles de cajas combinadas por material con `mergeGeometries` | extra | `js/builder.js`: `cerrarLotes()` |
| Personas con colores por vértice (`vertexColors`), todas en una malla | extra | `js/mobiliario.js`: `persona()` |

## Estructura

```
PC4/
├── index.html            Página, HUD y paneles
├── css/style.css         Estilos de la interfaz
├── js/
│   ├── main.js           Renderizador, cámara, física del jugador, HUD, minimapa por piso y recorrido guiado
│   ├── world.js          Exterior: terreno, avenida, cerco, Puerta 5 con control, explanada y parque
│   ├── edificios.js      Facultad, Biblioteca y Pabellón R: pisos, salas, muros, losas y escaleras
│   ├── mobiliario.js     Muebles de cada tipo de sala y personas
│   ├── builder.js        Lotes de geometría, colisionadores, suelos, muros, losas, escalera en U y letreros
│   ├── materiales.js     Materiales compartidos (Lambert)
│   ├── textures.js       Texturas procedurales en canvas
│   ├── shaders.js        Shaders GLSL propios
│   └── pois.js           Fichas de los 25 lugares y pasos del recorrido guiado
├── models/matraz.obj     Malla OBJ generada por torno
├── tools/generar_matraz.py   Script en Python que genera el OBJ
├── vendor/three/         Three.js r187 (licencia MIT)
└── docs/guion-video.md   Guion sugerido para el video demo
```

## Lugares del recorrido

1. **Exterior:** Puerta N.° 5 · Control de seguridad · Facultad de Ciencias (fachada) · Parque · Pabellón R
2. **Facultad, piso 1:** Hall y directorio · Cafetín · Tienda de Willy · Casilleros
3. **Facultad, sótano:** Laboratorios de Física · Aulas de Ingeniería Física
4. **Facultad, piso 2:** Decanato · las cinco escuelas (Física, Matemática, Química, Ingeniería Física, Ciencia de la Computación)
5. **Facultad, piso 3:** Laboratorios de CC · CEC
6. **Facultad, piso 4:** Laboratorios de Química · Aulas
7. **Biblioteca:** Sala de Astronomía (sótano) · Sala de Profesores (piso 1) · Biblioteca (piso 2)
8. **Pabellón R:** Aula escalonada (piso 2)

> **Nota:** la distribución de los ambientes sigue la descripción de estudiantes de la Facultad. La Puerta 5 y las fachadas de la Facultad y de la Biblioteca (con el Centro de Investigación) se modelaron a partir de fotos. Las medidas y la decoración interior son aproximadas. Los datos históricos de cada ficha provienen de fuentes públicas de la UNI, citadas en la propia ficha.

## Fuentes

- Facultad de Ciencias UNI: historia, escuelas, IMCA, Observatorio y cómo llegar — https://fc.uni.edu.pe/en/
- Descripción de la distribución de los edificios: integrantes del equipo.
- *Gaceta Historia UNI* N.° 20 (agosto 2025), "Facultad de Ciencias en la UNI: 65 años" — https://press.uni.edu.pe/index.php/historiauni/catalog/download/68/59/175?inline=1
- CEMAT-UNI — https://cemat.uni.edu.pe/

## Créditos

- [Three.js](https://threejs.org) r187, licencia MIT (incluido en `vendor/three`).
- Texturas, modelos y shaders hechos para este proyecto; no se usan imágenes externas.

**Integrantes:** _(completar)_
