# WEB 12 · Informe de pruebas (Fase 8)

Fecha: 7 de diciembre de 2026.
Entorno: navegador Chromium integrado, servidor local en `127.0.0.1:8013`
sirviendo el sitio dentro de `/web-12/` (igual que una página de proyecto de
GitHub Pages), con el almacenamiento vacío al empezar.

## 1. Pruebas funcionales: recorrido completo

| Paso | Resultado |
|---|---|
| Rutas bloqueadas sin prólogo (`#/capitulo/3`, `#/final`, `#/diario`, `#/capitulo/99`) | ✅ Vuelven al inicio |
| Inicio → «Abrir la invitación» → sobre → «Comenzar» | ✅ Prólogo guardado, entra en el Capítulo I |
| Capítulo II bloqueado mientras el I no está completo | ✅ Redirige al diario |
| I · ramo: sembrar y esperar la floración | ✅ Completo en ~22 s |
| Diario tras el I | ✅ I «Descubierto», II «Te espera», III–VII «Sellado» con el título oculto |
| II · tres nubes y acertijo («appa» falla; «¡Yip, yip!» acierta) | ✅ |
| III · talón, 64 palomitas, vale, camiseta, tarjeta y final | ✅ |
| IV · dos tarjetas, recarga a mitad, las otras dos | ✅ El estado parcial sobrevive a la recarga |
| V · pareja falsa 5 + 10 rechazada; 3 + 9, 6 + 6, 4 + 8 | ✅ |
| VI · conectar con teclado (mantener Espacio) y llegar a la descarga | ✅ |
| VII · transición, carta, palabra incorrecta, «  VIOLETA » y lámpara | ✅ |
| Final, inicio («Todos los sellos están abiertos») y diario 7/7 | ✅ |

## 2. Persistencia

| Caso | Resultado |
|---|---|
| Progreso parcial dentro de un capítulo tras recargar | ✅ |
| `localStorage` manipulado (VII y III completos sin el I, id inventado) | ✅ Se descarta: no aparece ningún sello falso |
| `localStorage` con JSON roto | ✅ Empieza de cero, sin errores |
| «Empezar de nuevo» → Cancelar | ✅ No borra; el foco vuelve al botón |
| «Empezar de nuevo» → Confirmar | ✅ Borra, vuelve al inicio y avisa «El diario vuelve a estar sellado» |

## 3. Móvil (375 × 812)

Las 11 pantallas (inicio, prólogo, diario, capítulos I–VII y final): ninguna
tiene desbordamiento horizontal (`scrollWidth` = 375 en todas). Los elementos
que quedan fuera de la pantalla lo hacen a propósito y están recortados (las
nubes apartadas, la tapa de la tarjeta abierta y el halo de la lámpara).

**Corregido:**
- Los botones de texto («Verla crecer de nuevo», «Volver al inicio»…) medían
  23 px de alto; ahora miden 44 px.
- Los puntos de la bobina del capítulo III medían 30 px; ahora tienen una
  zona táctil de 44 px.

## 4. Accesibilidad

- **Encabezados:** un único `h1` en cada pantalla y `h2`/`h3` en orden.
- **Controles:** ningún botón ni enlace sin nombre accesible, y todos los
  campos tienen su etiqueta.
- **Imágenes y gráficos:** todas las imágenes tienen `alt`, y los gráficos
  decorativos están ocultos para lectores de pantalla.
- **Foco y avisos:** al cambiar de pantalla, el foco va al título, y las
  regiones `aria-live` anuncian el progreso y los mensajes.
- **Alternativas al gesto:**
  - capítulo VI: mantener pulsado también funciona con el teclado (Espacio
    o Intro) y con un clic de lector de pantalla;
  - capítulo VII: la lámpara tiene un botón que barre el papel sola.
- **Contraste WCAG**, medido en los pares de colores usados:
  - texto principal 16,8:1, secundario 7,6:1, dorado 8,3:1, lila 7,8:1 y
    verde 8,4:1 sobre el fondo carbón;
  - texto de la carta 12,2:1 sobre papel.
- **Corregido:** la etiqueta de estado de las tarjetas del capítulo IV
  tenía un contraste de 3,5:1; ahora es de 5,5:1 y un poco más grande.
- **Corregido:** el capítulo II no respetaba «reducir movimiento» (hacía
  desplazamientos suaves y esperas largas). Ahora sí. El resto de capítulos
  ya lo hacía.
- **Limitación:** este navegador de pruebas no permite emular
  `prefers-reduced-motion`, así que esa parte se revisó leyendo el código.

## 5. Rendimiento

- **Bucles de animación:** solo el polvo de la pantalla de inicio anima de
  forma continua (59 fotogramas por segundo), y se detiene al salir. Ninguna
  pantalla deja un bucle activo al cambiar de pantalla.
- **Ramo del capítulo I:** 45–61 fps durante la apertura (medido en la
  Fase 3).
- **Peso del recorrido completo:** 38 archivos y 741 KB sin comprimir.
  GitHub Pages sirve con gzip; por ejemplo, `lily.json` pasa de 243 KB a
  98 KB, y solo se descarga al abrir el Capítulo I.
- **Corregido:** el grano de la interfaz pasa de `grain.png` (65 KB) a
  `grain.webp` (41 KB) sin pérdida, con los mismos píxeles. El generador
  (`python/textures/paper.py`) ya produce el WebP.

## 6. Consola

No hay errores de la aplicación en todo el recorrido. El único 404 es
`/favicon.ico` en la raíz del servidor de pruebas, fuera de la carpeta del
sitio; WEB 12 declara su propio icono (`assets/icons/favicon.svg`).

## 7. GitHub Pages

- **Rutas:** todas son relativas (no hay ninguna que empiece por `/`), así
  que funcionan dentro de `https://usuario.github.io/repositorio/`.
- **Nombres de archivo:** todos en minúsculas. Pages distingue mayúsculas y
  minúsculas; Windows no.
- **Navegación:** se hace con `#`, así que no hace falta un `404.html`.
- **`.nojekyll`:** añadido, para que Pages publique los archivos tal cual.
- **Comprobado en `/web-12/`:** los 38 recursos responden 200.

## Pendiente de tu parte (no son errores)

- **Tu contenido:** el contenido personal sigue siendo provisional (tabla
  del README).
- **Clave del capítulo VII:** es la provisional «violeta» y debe coincidir
  con la pista en tinta invisible.
- **Enlace del APK:** es un enlace directo de MediaFire, que puede caducar.
- **Música:** no hay archivo de música autorizado (`audio.src` = `null`).
- **Prueba en un móvil real:** conviene repetir el recorrido en un teléfono
  real (Android e iPhone) una vez publicado.
