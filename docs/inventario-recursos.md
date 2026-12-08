# WEB 12 · Inventario de recursos

Todo lo que publica el sitio está en este repositorio. No hay CDN, analítica,
fuentes remotas ni servicios de pago. El único enlace externo es el del APK
(`ch6.download.url`), que se abre solo si la persona pulsa el botón o escanea
el QR.

## Recursos publicados (`assets/`)

| Archivo | Tamaño | Origen | Licencia |
|---|---|---|---|
| `fonts/cormorant-garamond.woff2` | 37 KB | Google Fonts, subconjunto latino | SIL OFL 1.1 |
| `fonts/cormorant-garamond-italic.woff2` | 38 KB | Google Fonts, subconjunto latino | SIL OFL 1.1 |
| `fonts/dm-sans.woff2` | 61 KB | Google Fonts, subconjunto latino | SIL OFL 1.1 |
| `fonts/allura-400.woff2` | 26 KB | Google Fonts, subconjunto latino | SIL OFL 1.1 |
| `fonts/LICENSES.md` | 1 KB | Autores y licencia de cada tipografía | — |
| `icons/favicon.svg` | 0,3 KB | Dibujado para el proyecto | Propio |
| `images/textures/grain.webp` | 40 KB | Generado por `python/textures/paper.py` | Propio |
| `images/textures/paper-dark.webp` | 2 KB | Generado por `python/textures/paper.py` | Propio |
| `images/textures/paper-warm.webp` | 2 KB | Generado por `python/textures/paper.py` | Propio |
| `images/textures/grain.png` | 63 KB | Versión anterior del grano. **Ya no se usa** (se conserva) | Propio |
| `flowers/lily.json` | 243 KB (98 KB con gzip) | Generado por `python/flowers/build.py` | Propio |
| `flowers/plant-bouquet.json` | 37 KB | Generado por `python/flowers/build.py` | Propio |
| `flowers/plant-single.json` | 7 KB | Generado por `python/flowers/build.py` | Propio |
| `audio/cancion.mp3` | 20 MB (22 min 49 s, 122 kbps) | Canción elegida por el autor; una sola vuelta de su archivo `Song.mp3`, que la repetía durante una hora | La que tenga la grabación original: el autor responde de su uso |

## Recursos dibujados en código

Ninguno de estos es una imagen copiada. Todos son originales y se pueden editar:

- **Flores (capítulo I):** geometría procedural dibujada en `<canvas>` por
  `scripts/flowers/`.
- **Appa (capítulo II):** silueta SVG original y alusiva en `chapter-02.js`. No
  copia arte de la serie.
- **Sellos de lacre e iconos:** SVG en `scripts/ui/seal.js`.
- **Mapa GPS e ilustración del teléfono (capítulo VI):** SVG en
  `chapter-06.js`. La ilustración está marcada como tal.
- **Código QR:** se genera en el navegador con `scripts/lib/qr.js`, una
  implementación propia de ISO/IEC 18004 sin dependencias.
- **Efectos de sonido:** se sintetizan con Web Audio en `scripts/audio.js`. No
  hay archivos de sonido.

## Herramientas locales (no se publican como código ejecutable)

| Herramienta | Requisitos |
|---|---|
| `python/textures/paper.py` | Python 3, numpy, Pillow (`python/requirements.txt`) |
| `python/flowers/*.py` | Python 3, numpy, Pillow |
| `python/tools/serve.py` | Python 3 (solo biblioteca estándar) |

## Enlaces externos

| Dónde | Enlace | Estado |
|---|---|---|
| `ch6.download.url` | Página de descarga de MediaFire de `app-debug.apk` (94,8 MB) | Facilitada el 8-12-2026. Más estable que el enlace directo; depende de que el archivo siga en MediaFire |
| `fonts/LICENSES.md` | https://openfontlicense.org | Solo como referencia de texto |

## Archivos que se conservan aunque no se usan

- `scripts/chapters/placeholder.js`: era la escena provisional de las fases 4
  a 7. Ningún capítulo la importa ya.
- `assets/images/textures/grain.png`: la sustituyó `grain.webp`.

No se han borrado. Puedes quitarlos cuando quieras.
