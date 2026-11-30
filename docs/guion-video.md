# Guion sugerido para el video demo (3 a 4 minutos)

**Antes de grabar**
- Abrir la página publicada en GitHub Pages, o en local con `python -m http.server 8000`, en Chrome a pantalla completa (`F11`).
- Grabar con OBS Studio o con la Xbox Game Bar de Windows (`Win + Alt + R`).

| Tiempo | Qué mostrar | Qué decir (idea) |
|---|---|---|
| 0:00 – 0:15 | Pantalla de inicio | Curso, equipo y proyecto: recorrido virtual de la Facultad de Ciencias en Three.js. |
| 0:15 – 0:45 | **Recorrido libre**: desde la avenida, entrar por la Puerta 5 y cruzar el detector de metales | El control de seguridad: el arco cambia a verde y suena. Minimapa y fichas con `E`. |
| 0:45 – 1:30 | Entrar a la Facultad: hall con directorio, cafetín, Tienda de Willy y casilleros | Distribución real del primer piso. Personas con colores por vértice. |
| 1:30 – 2:30 | Bajar al sótano (laboratorios de Física) y subir a los pisos 2, 3 y 4: escuelas, labs de CC con el render a textura, CEC, labs de Química | Escalera con rampas: cada piso es una superficie y las colisiones dependen de la altura. Shaders, OBJ, tetera de Utah. |
| 2:30 – 3:00 | Edificio de la Biblioteca: sala de astronomía, sala de profesores y biblioteca | `InstancedMesh` para más de 3 000 libros. |
| 3:00 – 3:30 | Parque y Pabellón R: subir por la escalera exterior y entrar a un aula escalonada | Gradas como superficies caminables. |
| 3:30 – 3:45 | `N`: modo noche | Cielo con shader propio y ventanas encendidas con mapa emisivo. |
| 3:45 – 4:00 | `G` unos segundos y el repositorio de GitHub | Recorrido guiado automático; cierre. |

**Consejos**
- Para ir directo a un lugar durante la grabación, usar `T` (teletransporte).
- Si el video se graba en una laptop con poca GPU, conviene bajar la resolución de la ventana del navegador.
