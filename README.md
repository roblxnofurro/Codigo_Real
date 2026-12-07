# WEB 12

Experiencia narrativa interactiva por capítulos. Sitio estático (HTML, CSS, JS
modernos) pensado para GitHub Pages. Sin backend, sin dependencias de pago,
sin servicios externos: hasta las tipografías van incluidas.

> Estado: **Fase 9: entrega.** El prólogo, los siete capítulos y el cierre
> están terminados y probados ([`docs/pruebas-fase-8.md`](docs/pruebas-fase-8.md)).
> Falta tu contenido personal (tabla «Contenido personal pendiente»).
> **No está publicado.** Antes de publicarlo, lee «Antes de publicar».

## Ver en local

Los módulos JavaScript no funcionan abriendo `index.html` con doble clic
(`file://`). Desde la carpeta del proyecto:

```powershell
python python/tools/serve.py
```

y abre <http://127.0.0.1:8012/>. Hoja del sistema visual:
<http://127.0.0.1:8012/docs/sistema-visual.html>. Laboratorio floral
(ramo o flor suelta; tiempo, ángulos, apertura, densidad):
<http://127.0.0.1:8012/docs/flor-laboratorio.html>.

Para comprobar que funciona como en GitHub Pages (dentro de un subdirectorio):

```powershell
python python/tools/serve.py 8013 --subdir web-12
```

y abre <http://127.0.0.1:8013/web-12/>.

## Publicar en GitHub Pages

> Hazlo solo cuando el contenido personal esté listo. GitHub Pages es
> **público**: cualquiera con el enlace puede ver la web y leer su código,
> incluidas la clave y el mensaje secreto del capítulo VII.

1. Crea un repositorio en GitHub (puede llamarse `web-12`).
2. Desde la carpeta del proyecto (la rama local se llama `master`):

   ```powershell
   git add .
   git commit -m "WEB 12"
   git branch -M main
   git remote add origin https://github.com/USUARIO/web-12.git
   git push -u origin main
   ```

3. En GitHub, ve a **Settings → Pages → Build and deployment**. Elige
   **Deploy from a branch**, rama `main` y carpeta `/ (root)`, y guarda.
4. Al cabo de uno o dos minutos la web estará en
   `https://USUARIO.github.io/web-12/`.
5. Ábrela en un móvil real y haz el recorrido completo. Escanea también el
   QR del capítulo VI.

El archivo `.nojekyll` ya está incluido, así que Pages publica los archivos
tal cual. Todas las rutas son relativas, así que la web funciona dentro de
cualquier subdirectorio.

### Antes de publicar

- [ ] Sustituye todos los textos marcados «EDITABLE» (tabla de abajo).
- [ ] Cambia la clave provisional `ch7.secret.answers` («violeta») por la
      palabra que escribas en la pista física.
- [ ] Comprueba que el enlace del APK sigue funcionando, o sustitúyelo por
      uno estable.
- [ ] No subas fotos ni textos que no quieras hacer públicos.
- [ ] Haz el recorrido en `serve.py 8013 --subdir web-12` sin errores.

## Recorrido

| Ruta | Pantalla | Acceso |
|---|---|---|
| `#/` | Inicio (WEB 12) | Siempre. Primera visita → «Abrir la invitación»; después → «Continuar» |
| `#/prologo` | Sobre lacrado e invitación | Siempre. «Comenzar» activa la música y abre el Capítulo I |
| `#/diario` | Índice de sellos | Tras el prólogo |
| `#/capitulo/N` | Capítulo N (1–7) | Si está disponible o completado; si no, vuelve al diario |
| `#/final` | Cierre | Con los siete capítulos completados |

## Estructura

```
index.html                  Documento único: barra superior, #app, velo, avisos
styles/
  fonts.css                 @font-face de las tipografías locales
  main.css                  Tokens (colores, tipos, tiempos), base, tipografía
  components.css            Botones, sellos, papel, sobre, tarjeta, foto, audio
  animations.css            Keyframes, velo, movimiento reducido
  screens.css               Composición de cada escena
scripts/
  app.js                    Orquestador: rutas, barra, panel de sonido
  navigation.js             Rutas con hash (#/…)
  progress.js               Progreso en localStorage (validado) y preferencias
  audio.js                  Música persistente + efectos sintetizados
  data/content.js           TODOS los textos y enlaces editables
  screens/                  home, journal, chapter-shell, closing
  chapters/                 prologue, chapter-01…07, registry
                            (placeholder.js ya no se usa; se conserva)
  lib/qr.js                 Generador de códigos QR (propio, sin dependencias)
  ui/                       dom, feedback (aviso, velo, confirmación), seal, chapter-map
  fx/dust.js                Motas de luz del inicio
  flowers/                  lily-renderer, plant-renderer, bloom-scene (TIMELINE)
python/
  textures/paper.py         Genera las texturas de papel y grano
  flowers/                  lily.py (pétalos 3D), stem.py (tallos y hojas),
                            bouquet.py (composición del ramo), build.py
  tools/serve.py            Servidor local sin caché (y simulación de Pages)
assets/
  fonts/                    Tipografías (OFL) + LICENSES.md
  images/textures/          Texturas generadas (grain.webp, paper-*.webp;
                            grain.png ya no se usa)
  icons/favicon.svg
  flowers/                  Geometría generada (lily.json, plant-bouquet.json, plant-single.json)
  audio/                    (vacío) aquí irá el archivo de música autorizado
docs/
  design-system.md          Decisiones del sistema visual
  sistema-visual.html       Hoja de referencia interactiva
  storyboard-floral.md      Análisis de referencias y storyboard de la flor
  flor-laboratorio.html     Laboratorio de ajuste del ramo y de la flor
  storyboard/               Vistas previas generadas por build.py
  pruebas-fase-8.md         Informe de pruebas
  inventario-recursos.md    Inventario de recursos, orígenes y licencias
.nojekyll                   Publica en Pages sin procesar con Jekyll
```

## Editar contenido

Todo texto vive en `scripts/data/content.js`. Los valores
`{ value: "…", editable: true }` son provisionales y se ven marcados en
pantalla; sustitúyelos por un texto simple (`"Mi frase"`) cuando escribas
el definitivo.

### Contenido personal pendiente (marcado «EDITABLE» en pantalla)

| Capítulo | Campo en `content.js` | Qué va ahí |
|---|---|---|
| I | `ch1.dedication` | Dedicatoria del ramo |
| II | `ch2.message`, `ch2.gift` | Mensaje sobre Apa y frase de la entrega del peluche |
| II | `ch2.photo` | Foto tuya del peluche para la revelación (opcional) |
| II | `ch2.riddle` | Acertijo y respuestas aceptadas (por defecto «yip yip») |
| III | `ch3.ticket.fields` | Sala, fila y asiento de la entrada (hoy «—») |
| III | `ch3.popcorn.voucherNote` | Condiciones de la deuda de las palomitas |
| III | `ch3.shirt.caption`, `ch3.shirt.photo` | Texto y foto opcional de la camiseta |
| III | `ch3.card.text`, `ch3.card.photo` | Lo que dice la tarjeta, o una foto de ella |
| III | `ch3.finale.text` | Mensaje con el que cierra el capítulo |
| IV | `ch4.cards[].question`, `ch4.cards[].answer` | Sus preguntas reales y tus respuestas. Añade o quita elementos para cambiar el número de tarjetas |
| IV | `ch4.finale.text` | Mensaje con el que cierra el capítulo |
| V | `ch5.pairs[].meaning` | Qué significa cada suma (3 + 9, 6 + 6, 4 + 8) |
| V | `ch5.pairs[].label` | Fecha corta opcional que acompaña a cada suma (hoy `null`, oculta) |
| V | `ch5.why` | Por qué la web se llama WEB 12 |
| V | `ch5.decoys` | Hojas que no forman pareja (5 y 10); elige números que no sumen 12 con ninguna otra |
| VI | `ch6.app.description`, `ch6.app.purpose`, `ch6.app.tagline` | Descripción definitiva, propósito y frase de la app |
| VI | `ch6.app.screenshots` | Capturas reales (rutas a imágenes); sin ellas se muestra una ilustración marcada como tal |
| VI | `ch6.download.url` | Enlace del APK. Con un `https://` válido se activan el botón y el QR; con `null`, ambos quedan desactivados |
| VII | `ch7.letter.*` | La carta: fecha, saludo, párrafos (`body`, uno por elemento), despedida y firma |
| VII | `ch7.letter.postscript` | Posdata que remite a la pista física en tinta invisible |
| VII | `ch7.secret.answers` | ⚠ Clave PROVISIONAL «violeta»: cámbiala por la palabra que escribas en tinta invisible |
| VII | `ch7.secret.message` | Mensaje secreto que revela la lámpara violeta |
| VII | `ch7.message.text` | Tu mensaje personal final |
| VII | `ch7.surprise.text` | Frase que anuncia la sorpresa en persona (sin describirla: el código es público) |
| Cierre | `closing.title`, `closing.text` | Título y texto de la pantalla final |

Las fotos van en `assets/images/` y se indican con su ruta relativa
(por ejemplo `"assets/images/camiseta.webp"`). Recuerda que GitHub Pages es
público: no subas nada que no quieras que cualquiera con el enlace pueda ver.

## Música

Copia un archivo **autorizado** en `assets/audio/` y escribe su ruta en
`CONTENT.audio.src` (por ejemplo `"assets/audio/tema.mp3"`). Sin archivo, la
experiencia funciona igual y el panel de sonido lo indica. Nada suena antes
de que la persona pulse un botón.

## Progreso

- Se guarda en `localStorage` bajo `web12:progress:v1`; las preferencias de
  sonido, en `web12:prefs:v1` (sobreviven al reinicio).
- El orden es estricto y se valida al cargar.
- «Empezar de nuevo» (al pie del diario) pide confirmación.
- No es un sistema de seguridad: cualquiera puede leer el código publicado.

## Cómo está hecho un capítulo

Cada `scripts/chapters/chapter-0N.js` exporta `{ mount(stage, ctx) }` y
devuelve una función de limpieza. El capítulo llama a `ctx.complete()` solo
cuando se cumplen sus condiciones, y `ctx.state` guarda su estado interno
entre visitas. Los capítulos se cargan bajo demanda desde `registry.js`. Ver
`scripts/screens/chapter-shell.js`.

## Regenerar texturas

```powershell
python -m pip install -r python/requirements.txt
python python/textures/paper.py
```

## Regenerar las flores

Las flores no son imágenes: Python genera su geometría (líneas, motas y
filamentos de cada pétalo en cinco grados de apertura) y el navegador la
dibuja y anima en un `<canvas>`.

```powershell
python python/flowers/build.py
```

- Composición del ramo (posición, tamaño, apertura, ángulo, retraso y hojas
  de cada flor): `python/flowers/bouquet.py`.
- Forma de los pétalos: `python/flowers/lily.py` (`TepalSpec`, número de líneas).
- Colores: rampas `CENTER`/`EDGE` en `build.py` (vista previa) y en
  `RAMP_CENTER`/`RAMP_EDGE` en `scripts/flowers/lily-renderer.js` (navegador).
- Ritmo de la animación: `TIMELINE` en `scripts/flowers/bloom-scene.js`
  (tiempos de la primera flor; las demás suman su `delay`).
- Dedicatoria del Capítulo I: `CONTENT.ch1.dedication` en `scripts/data/content.js`.

## Código QR

El QR del capítulo VI se genera en el navegador con `scripts/lib/qr.js`
(implementación propia de la norma, sin dependencias) a partir de
`ch6.download.url`. Al cambiar el enlace, el QR cambia solo: no hay que
regenerar ninguna imagen. Comprueba siempre el QR final escaneándolo con
un móvil antes de publicar.

## La pista en tinta invisible (capítulo VII)

1. Escribe en la pista física, con un rotulador de tinta invisible, la
   palabra que abrirá el capítulo secreto.
2. Pon esa misma palabra en `ch7.secret.answers` (se compara sin
   mayúsculas, tildes, espacios ni signos; admite varias).
3. Ella la revela con una luz ultravioleta, la escribe en la web y, con
   la lámpara violeta digital, descubre el mensaje de `ch7.secret.message`.

Recuerda que el código de GitHub Pages es público: la clave y el mensaje
secreto pueden leerse en `content.js`. Sirve como juego, no como
protección.

## Recursos y licencias

Las tipografías tienen licencia SIL OFL 1.1. Las texturas, las flores, las
ilustraciones SVG, el QR y los efectos de sonido los genera el propio
proyecto. Inventario completo, con tamaños y orígenes, en
[`docs/inventario-recursos.md`](docs/inventario-recursos.md).

## Pruebas

En la Fase 8 se hizo el recorrido completo desde cero dentro de `/web-12/`.
Se probaron la persistencia (incluido un `localStorage` manipulado o roto),
la vista móvil a 375 px, la accesibilidad (encabezados, nombres, contraste,
alternativas al gesto), el rendimiento y la consola. Todo salió bien. Detalle
y correcciones en [`docs/pruebas-fase-8.md`](docs/pruebas-fase-8.md).

**Limitaciones:**
- «Reducir movimiento» se revisó leyendo el código, porque el navegador de
  pruebas no lo emula.
- Falta una prueba en móviles reales (Android e iPhone).

## Posibles mejoras

- **APK estable:** subirlo a GitHub Releases, en una versión firmada de
  publicación en lugar de `app-debug`. El enlace de MediaFire puede caducar.
- **Música:** añadir un archivo de música autorizado (`audio.src`).
- **Capturas de la app:** usar capturas reales en el capítulo VI.
- **Privacidad:** si quieres que el contenido no sea legible en el código
  público, cifrarlo con una contraseña, o publicar desde un repositorio
  privado con Pages de pago.
- **Rendimiento:** reducir la precisión de `lily.json` para que pese menos.
- **Limpieza:** retirar `placeholder.js` y `grain.png`, que ya no se usan.
- **Tarjeta para compartir:** una imagen `og:image` para cuando se comparta
  el enlace.
