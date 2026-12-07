# Capítulo I · Las cosas que florecen — Análisis y storyboard

## 1. Análisis de la referencia

Fuente: la captura proporcionada (pestaña «Lily Point-Lines», servida en
`127.0.0.1`). El vídeo del Reel no es accesible sin sesión; si llegan
fotogramas del crecimiento, este análisis se ampliará.

**Qué se ve:**

| Rasgo | Observación | Cómo lo traducimos |
|---|---|---|
| Especie | Lirio tipo *stargazer*: 6 tépalos (3 externos + 3 internos), puntas agudas, curvados hacia atrás | Geometría 3D de tépalo con columna vertebral que se curva y se enrosca hacia atrás |
| Relleno | El pétalo no es una mancha: son cientos de trazos finos que van de la base a la punta y convergen | Líneas de relleno a lo largo del tépalo (u = posición lateral, t = base→punta) |
| Bordes | Halo de filamentos cortos y claros que salen del contorno: aspecto «peludo», luminoso | Filamentos de borde con mezcla aditiva (`lighter`) |
| Moteado | Puntos oscuros concentrados en la mitad interior, a ambos lados de una franja central | Motas con distribución sesgada hacia la base, que evitan la franja |
| Franja central | Banda clara que recorre cada tépalo | Mezcla de color por gaussiana sobre u |
| Estambres | Filamentos largos que se abren hacia fuera, anteras alargadas en la punta, pistilo central | 6 filamentos + anteras + pistilo con estigma trilobulado |
| Botones | Capullos alargados, cerrados, más verdes | Estado de apertura 0 del mismo tépalo, con color verdoso |
| Tallos | Haces de líneas paralelas finas, no un trazo sólido | Haz de 9 líneas con ligera dispersión |
| Movimiento | Estelas grises horizontales: los puntos *viajan* hasta su sitio | Las motas llegan desde la izquierda dejando una estela tenue |

**Diferencias deliberadas con la referencia (brief):** sin rojo ni rosa.
Tépalos lavanda → violeta → morado profundo; garganta verdosa (el verde de
él en el corazón de la flor de ella); anteras en el dorado de la paleta en
lugar de naranja; tallos y hojas en tres verdes.

No se reutiliza código de la referencia: la implementación es propia.

## 2. Técnica

```
Python (local, una vez)                      Navegador (cada visita)
──────────────────────────                   ─────────────────────────────
lily.py   tépalo 3D paramétrico ─┐            bloom-scene.js  línea de tiempo
          5 fotogramas clave      ├─► JSON ──► lily-renderer   interpola apertura,
stem.py   tallo y hojas 2D      ─┘            plant-renderer  proyecta 3D→2D,
build.py  vista previa PNG                                    dibuja por lotes
```

- Python calcula **toda la geometría**: cada tépalo en 5 estados de apertura
  (0, 0.25, 0.5, 0.75, 1) con la misma topología, para que el navegador
  solo interpole.
- El navegador elige la rotación de cada flor (un solo lirio sirve para
  todo el ramo con orientaciones distintas), ordena por profundidad y dibuja
  en Canvas 2D agrupando trazos por color (≈30 llamadas por fotograma).
- Dispositivos modestos: la mitad de trazos, densidad de píxeles 1,25 y sin
  balanceo final. Movimiento reducido: la flor aparece ya abierta.

## 3. Storyboard (una flor, ≈16 s)

| # | Tiempo | Etapa | Qué ocurre | Intención |
|---|---|---|---|---|
| 1 | 0,0–1,2 s | Fondo | La oscuridad se abre en una viñeta violeta muy tenue | Silencio antes de empezar |
| 2 | 1,2–2,6 s | Semilla | Un punto de luz dorada late en la base y vira a verde | Algo pequeño que empieza |
| 3 | 2,4–6,0 s | Tallo | El haz de líneas sube desde la semilla, cada línea a su ritmo | Crecer no es instantáneo |
| 4 | 4,6–7,2 s | Hojas | Dos hojas se despliegan desde el tallo, primero el nervio, luego el relleno | Ramificación orgánica |
| 5 | 6,0–7,8 s | Botón | En la punta aparece un capullo cerrado, verdoso | La promesa |
| 6 | 7,8–12,8 s | Apertura | Los tépalos externos se separan primero; los internos después; se curvan hacia atrás | El momento central |
| 7 | 9,5–12,8 s | Color | El capullo pasa del verde al lavanda y al violeta mientras se abre | Verde (él) que se vuelve violeta (ella) |
| 8 | 11,2–14,2 s | Detalles | Crecen los estambres, aparecen las anteras doradas; las motas llegan con su estela; brotan los filamentos del borde | La flor se llena de vida |
| 9 | 14,2 s → | Reposo | Un balanceo apenas perceptible; aparece la dedicatoria | Calma; el regalo |

En el ramo completo (tras la aprobación) las etapas 3–8 se escalonan entre
varias flores y botones para formar el ramo.

## 4. Parámetros ajustables (laboratorio)

`docs/flor-laboratorio.html` permite recorrer la línea de tiempo, forzar la
apertura, girar la flor (giro, inclinación, guiñada), cambiar la densidad y
la velocidad. Los valores elegidos se trasladan a `bloom-scene.js` y a
`python/flowers/lily.py`.

## 5. El ramo (aprobada la flor)

Composición en `python/flowers/bouquet.py`; vista previa en
`docs/storyboard/lily-bouquet.png`.

| Flor | Apertura | Retraso | Notas |
|---|---|---|---|
| centro | abierta | 0 s | la mayor, delante del grupo alto |
| izquierda | abierta | 0,7 s | se inclina hacia fuera |
| derecha | casi abierta | 1,3 s | |
| frente | abierta | 2,0 s | la más baja y la más cercana |
| botón alto | cerrado | 1,0 s | de perfil, sigue su tallo |
| botón entreabierto | 0,30 | 1,6 s | |
| botón bajo | cerrado | 2,3 s | sale hacia la derecha |

Recorrido (≈18 s): la luz aparece en el **atado**. Los siete tallos crecen
desde ahí, hacia sus flores y hacia los extremos cortados. Después se anudan
las vueltas de hilo dorado, se despliegan las hojas por altura, aparecen los
botones y las flores se abren una tras otra según su retraso. En reposo cada
tallo se mece con su propia fase (no en equipos modestos ni con movimiento
reducido).

Decisiones:
- El eje del lirio apunta hacia quien mira. Las flores abiertas se inclinan
  unos -30° y los botones unos -75°, para verse de perfil. Además, cada cabeza
  gira en pantalla según la dirección de su tallo (`lean`).
- Los botones conservan parte del verde, no muestran estambres ni motas y se
  siguen alargando mientras las flores se abren.
- Los pétalos tienen un velo de color algo más denso que en el prototipo,
  para que las flores que se solapan se distingan.
- Rendimiento: unos 45–60 fps durante la apertura en escritorio. La densidad
  ligera dibuja la mitad de las líneas.
