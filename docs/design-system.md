# WEB 12 · Sistema visual (Fase 1)

Referencia viva: abre `docs/sistema-visual.html` con el servidor local.

## Idea rectora

Un **diario lacrado** que se recorre de noche. La oscuridad es el lienzo; la luz
aparece solo donde hay algo que descubrir.

| Color | Significado | Uso |
|---|---|---|
| Violeta / lila | Ella | Cera de los sellos, flores, su nombre, mensajes |
| Verde | Él | Enredadera que une los capítulos, naturaleza, conexiones |
| Blanco cálido | Claridad | Texto de lectura |
| Dorado | Lo valioso | Pistas, aro del sello disponible, filetes, ornamentos |

Proporción en pantalla: ~75 % oscuros, ~8 % blanco, ~6 % lila, ~5 % verde,
~3 % violeta, ~2 % dorado. El dorado nunca se usa como relleno grande.

Reglas de contraste: el texto en violeta (#7651A5) o esmeralda (#287A58) no
alcanza AA sobre fondo oscuro; para texto se usan **lila** y **verde suave**.

## Tipografía

| Rol | Fuente | Notas |
|---|---|---|
| Display / títulos | Cormorant Garamond 300–500 | Itálica para el "12" y los textos de entrada |
| Interfaz | DM Sans 400–500 | Eyebrows en mayúsculas con tracking 0.34em |
| Manuscrita | Allura | Solo dedicatorias y su nombre. Nunca párrafos |

Tamaños fluidos con `clamp()` en `styles/main.css` (`--fs-*`).

## Componentes

| Componente | Clase | Propósito |
|---|---|---|
| Botón narrativo | `.btn-invite` | Comenzar, continuar. Filetes dorados que se alargan |
| Botón secundario | `.btn-line` / `.btn-line--her` | Volver, releer. Borde verde o lila al pasar |
| Enlace | `.btn-text` | Acciones discretas (reiniciar) |
| Botón de icono | `.icon-btn` | Música e índice. 44 px mínimo |
| Sello | `.seal[data-state]` | `locked` · `available` · `completed` |
| Enredadera | `.chapter-map__vine` | Indicador de progreso del índice |
| Pista | `.hint` | Información importante, siempre en dorado |
| Papel | `.paper`, `.paper--warm` | Tarjetas (oscuro) y carta (marfil) |
| Sobre | `.envelope` + `.is-open` | La solapa gira en 3D, la carta sube |
| Tarjeta | `.flip-card` + `.is-flipped` | Gira para revelar la otra cara |
| Fotografía | `.photo` | Tono dividido verde/violeta, viñeta, grano |
| Aviso | `.toast` | Mensajes breves, accesible (`role="status"`) |
| Marca provisional | `.editable` | Señala contenido que debes sustituir |

## Navegación

- **Índice = diario.** Sellos de cera en zigzag, unidos por una enredadera
  verde que crece hasta el último sello abierto. No hay barra de progreso.
- **Capítulos bloqueados** no muestran su nombre (ni siquiera en el HTML): se
  ve un trazo de tinta tachado. Al pulsarlos, el sello se resiste.
- **Botón Continuar** al final del índice, con el nombre del siguiente capítulo.
- **Portada de capítulo:** numeral romano en contorno dorado, título y la escena.

## Movimiento

| Nombre | Duración | Dónde |
|---|---|---|
| Emerger | 900 ms, blur → nítido | Entrada de textos, en orden |
| Velo | 1,1 s + 0,9 s | Cambio de escena, desde el punto pulsado |
| Crecer | curva con rebote | Hojas, sellos al pasar el dedo |
| Respirar | 3,2 s en bucle | Solo el sello disponible |
| Letra a letra | 1,4 s por glifo | Título del prólogo |

`prefers-reduced-motion`: se conservan el orden y los fundidos, sin
desplazamientos, desenfoques ni bucles. Dispositivos modestos
(≤4 núcleos, ≤4 GB o ahorro de datos) reciben menos partículas.

## Texturas

Generadas por `python/textures/paper.py` (ruido espectral FFT, tileable):

- `grain.png` — grano de película superpuesto a todo (64 KB).
- `paper-dark.webp` / `paper-warm.webp` — papel oscuro y marfil (~2 KB cada uno).

## Añadido en la Fase 2

| Pieza | Dónde | Propósito |
|---|---|---|
| Sobre de invitación | `.invite-envelope` (prólogo) | El lacre «12» respira; al romperlo la solapa gira y sale la invitación en papel marfil |
| Rombos de progreso | `.pips` (barra superior) | Siete rombos: dorado = disponible, lila = descubierto, brillo = capítulo actual |
| Panel de sonido | `.sound-panel` | Música (pausa/reproducir), volumen y silenciar todo |
| Portada de capítulo | `.chapter__head` | Numeral en contorno dorado que se recoge al entrar en la escena |
| Momento del sello | `.chapter__end` | El sello cae y se imprime; onda dorada; continuar o volver |
| Confirmación | `dialog.confirm` | Diálogo nativo en papel oscuro; el foco empieza en «Cancelar» |
| Escena provisional | `.provisional` | Marco discontinuo dorado: se ve claramente que no es definitiva |

Tipografías alojadas en `assets/fonts/` (variables, OFL, 162 KB en total).
