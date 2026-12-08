/* =============================================================
   WEB 12 · content.js
   ÚNICO lugar donde viven los textos, enlaces y recursos.
   Para cambiar una frase, cámbiala aquí y en ningún otro sitio.

   Convención:
     { value: "…", editable: true }  → texto PROVISIONAL. En pantalla
                                       aparece marcado como "editable".
                                       Cuando escribas el tuyo, deja
                                       solo el texto: "Mi frase".
     null                            → contenido que todavía no existe
                                       (la interfaz lo oculta o desactiva).
   ============================================================= */

export const CONTENT = {
  meta: {
    title: "WEB 12",
    recipient: "Niña Caramelo",
  },

  /* ---- Pantalla de inicio --------------------------------------- */
  home: {
    firstVisitCta: "Abrir la invitación",
    returnCta: "Continuar",
    returnNote: "{chapter} te espera",          // {chapter} se sustituye solo
    allDoneNote: "Todos los sellos están abiertos",
    soundHint: "Con sonido, si puedes",
  },

  /* ---- Prólogo: la invitación ------------------------------------ */
  prologue: {
    envelopeTo: "Para",
    recipient: "Niña Caramelo",
    envelopeHint: "Rompe el lacre",
    eyebrow: "Una invitación",
    // Invitación inicial (texto definitivo). Cada elemento de `text` es un párrafo.
    greeting: "Para mi",
    text: [
      "Quería preparar algo diferente/curioso para ti.",
      "Un pequeño lugar donde pudiera reunir algunos detalles, palabras, recuerdos y sorpresas que he querido compartir contigo.",
      "No todo está a simple vista. Algunas cosas tendrás que descubrirlas, otras tendrán que abrirse y quizá encuentres alguna que te haga recordar un momento especial.",
      "Preparé cada capítulo con una intención. No hay afán por terminarlo ni una manera correcta de recorrerlo. Quiero que lo disfrutes, que tengas curiosidad por lo que viene y que te permitas sorprenderte un poquito.",
      "Así que, niña caramelo, esta pequeña aventura es para ti.",
    ],
    closing: "¿Empezamos?",
    signature: "— Niño Crocante",
    cta: "Comenzar",
  },

  /* ---- Diario (índice) -------------------------------------------- */
  journal: {
    eyebrow: "Índice",
    title: "El diario",
    lead: { value: "Sigue la enredadera. Ella sabe hasta dónde has llegado.", editable: true },
    progress: "{n} de {total} sellos descubiertos",
    continueLabel: "Continuar",
    allDone: "Todos los sellos están abiertos",
    prologueLink: "Releer la invitación",
    closingLink: "Ir al final",
    resetLabel: "Empezar de nuevo",
    status: {
      locked: "Sellado",
      available: "Te espera",
      completed: "Descubierto",
    },
    lockedMessage: "Este sello todavía no se abre.",
  },

  /* ---- Capítulos ---------------------------------------------------
     Títulos del brief. "icon" = grabado del sello al completarlo.
     El contenido propio de cada capítulo se añadirá en su fase. */
  chapters: [
    { id: "ch1", numeral: "I",   title: "Las cosas que florecen",  icon: "flower" },
    { id: "ch2", numeral: "II",  title: "Un pequeño compañero",    icon: "cloud"  },
    { id: "ch3", numeral: "III", title: "Lo que quedó pendiente",  icon: "ticket" },
    { id: "ch4", numeral: "IV",  title: "Todo lo que querías conocer de mí", icon: "card" },
    { id: "ch5", numeral: "V",   title: "El significado del 12",   icon: "twelve" },
    { id: "ch6", numeral: "VI",  title: "Siempre conectados",      icon: "pin"    },
    { id: "ch7", numeral: "VII", title: "Lo que quería decirte",   icon: "letter" },
  ],

  /* ---- Capítulo I · Las cosas que florecen -------------------------
     La dedicatoria acompaña al ramo físico: la escribes tú. */
  ch1: {
    intro: "Antes de que llegue el ramo, deja que crezca uno aquí.",
    start: "Sembrar la semilla",
    hint: "Toca la tierra para sembrar",
    dedicationEyebrow: "Para ti",
    // Dedicatoria del ramo (texto definitivo). Cada elemento es un párrafo.
    dedication: [
      "Quería regalarte flores porque sí, porque pensé en ti y porque considero que mereces recibir cosas bonitas.",
      "Eres una niña muy aplicada, inteligente y valiente. Admiro la dedicación que pones en las cosas que haces, la manera en que afrontas tus días y esa capacidad que tienes de seguir adelante incluso cuando las cosas no son tan sencillas.",
      "Eres hermosa, por dentro y por fuera, y tienes muchas otras cualidades que quizá no te digo tan seguido como debería.",
      "Ojalá estas flores puedan recordarte lo especial que eres y lo bonito que es encontrar a alguien como tú.",
      "No necesitas una ocasión especial para merecer flores. A veces simplemente hace falta pensar en alguien y querer alegrarle un poquito el día.",
    ],
    replay: "Verla crecer de nuevo",
    canvasLabel: "Un ramo de lirios violeta crece y se abre",
  },

  /* ---- Capítulo II · Un pequeño compañero ---------------------------
     Representación original y alusiva: una constelación, no imágenes de
     la serie. Las pistas y el acertijo hablan del personaje; el mensaje
     final y la frase de la entrega son tuyos. */
  ch2: {
    intro: "Esta vez la pista no está en la tierra. Está en el cielo.",
    instruction: "Aparta las nubes para descubrir quién viaja entre ellas.",
    cloudLabel: "Apartar la nube {n}",
    cluesTitle: "Pistas",
    clues: [
      "Tiene seis patas y ninguna prisa.",          // nube 1 → patas
      "Lleva una flecha dibujada en la frente.",    // nube 2 → cabeza
      "Le bastan dos palabras para despegar.",      // nube 3 → lomo y cola
    ],
    riddle: {
      question: "¿Qué le dirías para que despegue?",
      placeholder: "Escribe las dos palabras",
      submit: "Decírselo",
      // Se comparan sin mayúsculas, tildes, espacios ni signos.
      answers: ["yip yip"],
      wrong: "Las nubes no se mueven todavía.",
      hints: ["Son dos palabras iguales.", "Cada una tiene tres letras y empieza por «y»."],
      reveal: "Ver la respuesta",
      revealed: "Era «yip yip».",
    },
    name: "Appa",
    nameEyebrow: "Quien viaja entre las nubes",
    // Mensaje sobre Appa (texto definitivo). Cada elemento de `message` es un párrafo.
    messageTitle: "Un pequeño compañero para ti. ☁️",
    message: [
      "Hay compañeros que hacen que cualquier aventura sea un poquito mejor, que están ahí para acompañarte en los viajes y que, sin importar lo lejos que vayan, siempre encuentran el camino de regreso.",
      "Por eso pensé en Appa.",
      "Quizá no pueda volar ni llevarte sobre sus lomos por el cielo, pero espero que pueda acompañarte en algunos momentos, hacerte sonreír y convertirse en un pequeño compañero de aventuras.",
      "Ahora tendrá una nueva persona a quien acompañar y cuidar.",
      "Espero que le des un lugarcito especial.",
    ],
    gift: "Y bueno, no podía dejar que Appa se quedara sin conocer a su nueva compañera de aventuras. Así que ahora es tuyo. Cuídalo mucho, otey?",
    // Foto TUYA del peluche para la revelación (opcional). No uses imágenes
    // de la serie: GitHub Pages es público.
    photo: null,          // p. ej. "assets/images/appa.webp"
    photoAlt: "Appa, el peluche",
    skyLabel: "Cielo nocturno con nubes y una constelación escondida",
  },

  /* ---- Capítulo III · Lo que quedó pendiente ------------------------
     Hechos del brief: la deuda de un vaso de palomitas, una camiseta,
     una tarjeta y el estreno que no se pudo compartir. Todo lo que diga
     algo en tu nombre queda editable. */
  ch3: {
    ticket: {
      eyebrow: "Entrada",
      film: "Spider-Man: Brand New Day",
      show: "Función de estreno",
      fields: [["Sala", "—"], ["Fila", "—"], ["Asiento", "—"]],
      status: "Función pendiente",
      stub: "Talón",
      tearHint: "Desliza el talón para entrar",
      tearButton: "Cortar el talón",
    },
    intro: "El estreno llegó, pero la función se quedó esperando.",
    roomLead: "En la sala quedaron tres cosas pendientes.",
    next: "Siguiente",
    reelLabel: "Pendiente {n} de {total}",
    popcorn: {
      title: "La deuda",
      lead: "Un vaso de palomitas sigue sin pagarse.",
      action: "Hacer palomitas",
      progress: "{n} de {total}",
      voucherTitle: "Vale por un vaso de palomitas",
      voucherNote: "Por aquel vaso de palomitas pendiente, no te preocupes. La deuda queda saldada hoy. Corre por cuenta de Niño Crocante. 🍿",
      claim: "Guardar el vale",
      claimed: "Vale guardado",
    },
    shirt: {
      title: "La camiseta",
      lead: "Estaba preparada para ese día.",
      action: "Desdoblarla",
      // Texto de la camiseta (definitivo): título, párrafos y frase final.
      captionTitle: "Un estreno, dos camisetas y un plan pendiente. 🎬",
      caption: [
        "Recuerdas que habías propuesto que fuéramos vestidos igual para el estreno de la película?",
        "Me pareció una idea muy bonita y quise hacerla realidad. Por eso preparé una camiseta para cada uno, pensando en ese pequeño detalle que nos haría compartir algo más ese día.",
        "Al final, por diferentes circunstancias, no pudimos llevar a cabo ese plan como lo habíamos imaginado.",
        "Pero eso no significa que la idea haya dejado de gustarme ni que haya olvidado aquel pequeño plan.",
        "Así que las camisetas siguen teniendo su historia y, quién sabe, quizá todavía podamos encontrar la ocasión para usarla juntos.",
      ],
      captionClosing: "Porque algunos planes merecen una segunda oportunidad.",
      photo: null,          // p. ej. "assets/images/camiseta.webp"
      photoAlt: "La camiseta",
    },
    card: {
      title: "La tarjeta",
      lead: "También esperaba su momento.",
      action: "Abrir la tarjeta",
      // La tarjeta es solo una carita con forma de Spider-Man (dibujo SVG
      // original y alusivo, no una imagen de la película). Sin texto.
      face: true,
      faceAlt: "Una carita con forma de Spider-Man",
      text: null,
      photo: null,
      photoAlt: "La tarjeta",
    },
    finale: {
      eyebrow: "Fin de la función",
      title: "La función sigue pendiente",
      // Mensaje de cierre (definitivo): título, párrafos, frase final y firma.
      textTitle: "Y así queda esta pequeña historia... 🎬",
      text: [
        "Algunas cosas no salieron como las habíamos imaginado. El estreno, las camisetas y ese plan de compartir la película juntos tuvieron que esperar.",
        "Pero hay detalles que siguen teniendo sentido incluso cuando los planes cambian.",
        "Las palomitas ya tienen dueño, las camisetas todavía esperan su estreno y esta pequeña historia aún tiene una parte pendiente.",
        "Quizá algún día podamos recuperar ese plan y añadirle un recuerdo bonito.",
        "Por ahora, quería que supieras que no olvidé aquella idea y que me hizo ilusión prepararla para nosotros.",
      ],
      closing: "Fin de este capítulo, pero no de los planes pendientes.",
      signoff: "Con cariño,",
      signature: "Niño Crocante. 💜",
    },
  },

  /* ---- Capítulo IV · Todo lo que querías conocer de mí -------------
     Aquí SOLO van textos de interfaz. Sus preguntas y tus respuestas NO
     están en este archivo: van cifradas en scripts/data/ch4-sellado.js
     (GitHub Pages es público). Para cambiarlas, edita el JSON privado
     (research/preguntas/respuestas/capitulo4.privado.json) y vuelve a
     sellarlo: node tools/sellar-capitulo-04.mjs <json> */
  ch4: {
    lock: {
      eyebrow: "Este capítulo está sellado",
      // Cómo sabrá ella la palabra (sin escribirla: el código es público).
      text: "Pista: la palabra es el nombre que lleva el sobre de la invitación.",
      label: "Palabra",
      placeholder: "Escribe la palabra",
      submit: "Romper el sello",
      working: "Abriendo…",
      wrong: "Esa no es la palabra. Inténtalo de nuevo.",
      empty: "Escribe la palabra primero.",
      unsupported: "Este navegador no puede abrir el sello. Prueba con otro más reciente.",
      provisional: "Sellado con una palabra de PRUEBA: vuelve a sellarlo con la tuya antes de publicar.",
    },
    // Introducción (texto definitivo): título y párrafos.
    introTitle: "Las preguntas que quedaron pendientes.",
    intro: [
      "Hay cosas que se quedan dando vueltas en la cabeza, conversaciones que no terminan y preguntas que, por alguna razón, nunca llegamos a responder.",
      "Cuando recién nos estábamos conociendo, hubo muchas preguntas que compartimos. Algunas encontraron su respuesta, otras quedaron olvidadas entre conversaciones y unas cuantas todavía esperan su momento.",
      "Quise volver a ellas porque creo que merecen un espacio. No para cambiar lo que ya pasó, sino para conocer un poquito más de aquello que quizás nos faltó descubrir.",
      "Aquí encontrarás algunas de esas preguntas. Tómate tu tiempo, porque hay respuestas que merecen ser leídas con calma.",
      "Y quién sabe, quizás entre todas encuentres alguna cuya respuesta llevabas esperando desde hace tiempo.",
    ],
    instruction: "Elige un legajo para abrirlo.",
    bundleEyebrow: "Legajo {numeral}",
    bundleProgress: "{n} de {total}",
    bundleDone: "{total} de {total} ✦",
    bundleLabel: "Legajo {numeral}: {title}. {n} de {total} respondidas",
    back: "Volver a la mesa",
    cardLabel: "Tarjeta {n} de {total}",
    stateClosed: "Cerrada",
    stateOpen: "Abierta",
    stateAnswered: "Respondida",
    questionEyebrow: "Me preguntaste",
    thenEyebrow: "Entonces te dije",
    answerEyebrow: "Mi respuesta",
    reveal: "Leer mi respuesta",
    later: "Guardar para después",
    close: "Cerrar",
    save: "Guardar la tarjeta",
    progress: "{n} de {total} respondidas",
    finaleEyebrow: "Todas respondidas",
    // El mensaje final va dentro del contenido sellado ("finale").
    finaleMissing: { value: "Aquí irá tu mensaje final (campo «finale» del JSON privado).", editable: true },
  },

  /* ---- Capítulo V · El significado del 12 ---------------------------
     Las tres operaciones son del brief. Su significado (la fecha o el
     acontecimiento de cada una) y el porqué del nombre los escribes tú. */
  ch5: {
    intro: "El 12 se puede formar de muchas maneras. Tres de ellas guardan algo.",
    instruction: "Une dos fragmentos del calendario que juntos sumen 12.",
    tileLabel: "Fragmento {n}",
    wrong: "Esos dos no suman 12.",
    progress: "{n} de {total} descubiertas",
    pairs: [
      {
        a: 3, b: 9,
        label: null,     // p. ej. una fecha corta, "3 · 9", si quieres mostrarla
        meaning: "Representa las fechas de las dos citas que tenía planeadas contigo.",
      },
      {
        a: 6, b: 6,
        label: null,
        meaning: "Representa el mes y el año de tu nacimiento.",
      },
      {
        a: 4, b: 8,
        label: null,
        meaning: "Representa el mes y el año de mi nacimiento.",
      },
    ],
    // Fragmentos que no forman 12 con ningún otro (dan algo de juego).
    // Elige números que no completen 12 con los de arriba ni entre sí.
    decoys: [5, 10],
    whyEyebrow: "Por qué WEB 12",
    // Por qué WEB 12 (texto definitivo). Cada elemento es un párrafo.
    why: [
      "El significado del 12 es que reúne tres coincidencias que tienen un significado especial para nosotros.",
      "Lo bonito es que, aunque cada suma representa algo diferente, todas llegan al mismo número.",
      "El 12 termina siendo una pequeña conexión entre tres cosas: los momentos que quería compartir contigo, el día en que llegaste al mundo y el día en que llegué yo.",
      "No es solamente un número que se repite, sino una forma curiosa de reunir un poquito de nuestras historias en uno solo.",
    ],
    compositionLabel: "Las tres sumas que forman el 12",
  },

  /* ---- Capítulo VI · Siempre conectados -----------------------------
     Presentación de Mamaster GPS, la app Android que hiciste.
     La descripción, el propósito y las capturas son tuyos.
     DESCARGA: el botón y el QR solo aparecen si download.url es un
     enlace https. Si lo dejas en null, ambos quedan desactivados.
     El QR se genera en el navegador a partir de esa misma URL, así que
     al cambiar el enlace el QR cambia solo. */
  ch6: {
    intro: "Esta vez el regalo no se envuelve: se instala.",
    connect: {
      instruction: "Mantén pulsado para unir los dos puntos.",
      button: "Conectar",
      holding: "Buscando señal…",
      connected: "Conectados",
      tapHint: "Mantén pulsado un momento",
      mapLabel: "Mapa con dos puntos que se conectan",
    },
    app: {
      eyebrow: "Aplicación Android",
      name: "Mamaster GPS",
      tagline: "Para que nunca tengas que volver a preguntarte en que hueco estoy",
      description: "Mamaster GPS es un pequeño sistema de localización creado para que puedas saber dónde estoy y seguir mis movimientos desde tu dispositivo.",
      purposeTitle: "¿Para qué sirve?",
      purpose: "Sirve para que puedas ubicarme en tiempo real, consultar dónde me encuentro y tener una referencia de mi ubicación cuando lo necesites.",
      // Representación ilustrada mientras no haya capturas reales.
      mockNote: "Ilustración, no es una captura de la app",
      // Capturas REALES de la app, p. ej. ["assets/images/app/1.webp", …]
      screenshots: [],
      screenshotAlt: "Captura de Mamaster GPS {n}",
      screenshotsPending: "Capturas pendientes",
    },
    download: {
      title: "Instálala",
      qrHint: "Escanéalo con el móvil Android",
      qrLabel: "Código QR para descargar Mamaster GPS",
      button: "Descargar el APK",
      unavailable: "Descarga pendiente: el enlace todavía no está listo",
      note: "Android pedirá permiso para instalar aplicaciones de origen desconocido.",
      // Enlace facilitado en el brief. Los enlaces directos de MediaFire
      // (downloadNNNN.mediafire.com/…) suelen caducar: si deja de
      // funcionar, sustitúyelo por uno estable (p. ej. GitHub Releases).
      url: "https://download1514.mediafire.com/t3svcx7cnhsgJeLr3VvPIQL09jN0xzDirn276r5C6KEXcX1Ry91Xg9861w_TJnhTTxvNse29mWs9TfncTl2KDz_8FOCL_WL-7XmGLJcqjgeghRtCDrAdCeNGJUqdGfULlJZcMTAakMS4MiC7Hag-q6QkmkztpWTjc4l1bjcwP8oK/tohoc6z7ih5zeri/app-debug.apk",
    },
  },

  /* ---- Capítulo VII · Lo que quería decirte -------------------------
     El cierre. La carta, el mensaje, el secreto y la sorpresa son
     TUYOS: aquí solo hay huecos marcados como editables.
     Recorrido: transición → carta → capítulo secreto (clave de la tinta
     invisible + lámpara violeta) → mensaje final → sorpresa en persona. */
  ch7: {
    transition: {
      lines: ["Seis sellos abiertos.", "Falta el último."],
      skip: "Saltar",
    },
    envelope: {
      to: "Para",
      hint: "Rompe el lacre",
    },
    letter: {
      date: null,       // sin fecha ni lugar (pon un texto si lo quieres)
      greeting: "Para mi Niña Caramelo.",
      // Un elemento por párrafo: añade o quita los que necesites.
      body: [
        "Si llegaste hasta aquí, probablemente ya hayas recorrido todos los pequeños rincones que preparé para ti.",
        "Quería reunir algunas cosas que me hacía ilusión compartir contigo. Recuerdos, curiosidades, preguntas, detalles y pequeñas ocurrencias que, por separado, quizás no parezcan demasiado, pero que para mí tenían un significado especial.",
        "A veces pienso en lo rápido que pasan las cosas. En todas esas experiencias que todavía nos gustaría vivir, las conversaciones que dejamos a medias, las preguntas que olvidamos responder y los pequeños momentos que, sin darnos cuenta, terminan convirtiéndose en recuerdos.",
        "Supongo que por eso me gusta tanto preparar estas cosas. Me hace ilusión imaginarte descubriendo cada detalle, encontrar una manera diferente de compartir algo contigo o simplemente tener un motivo para sacarte una sonrisa.",
        "También quiero que sepas que disfruto mucho de las cosas sencillas. Saber cómo estuvo tu día, escuchar alguna de tus historias, conocer lo que te interesa o descubrir algo nuevo de ti. A veces no hace falta que ocurra nada extraordinario para que un momento sea especial.",
        "Sé que no siempre he sabido hacer las cosas de la mejor manera. He tenido errores, cosas que pude haber expresado diferente y momentos en los que mis buenas intenciones no necesariamente terminaron siendo suficientes. No quiero ignorar eso ni hacer como si no hubiera ocurrido. Hay cosas que también me corresponde aprender y mejorar.",
        "Pero, entre tantas cosas, hay algo que sí quería hacer: compartir contigo un poquito de lo que soy, de lo que pienso y de todas esas pequeñas ideas que se me ocurren cuando quiero preparar algo para alguien que me importa.",
        "No sé qué detalles recordarás más de este recorrido, cuáles te habrán hecho reír o cuáles te habrán parecido curiosos. Tampoco necesitas quedarte con todo. Me basta con que hayas podido disfrutarlo a tu manera.",
        "Gracias por dedicarle un ratito de tu tiempo a este pequeño proyecto, por cada conversación, cada experiencia y cada recuerdo que ha terminado formando parte de estas páginas.",
        "Espero que encuentres algo bonito al recordar este recorrido, así como yo encontré algo bonito al prepararlo.",
      ],
      closing: "Con cariño,",
      signature: "Tu Niño Crocante.",
      // Posdata que conecta la carta con la pista física en tinta invisible.
      postscript: "P. D.: No todo lo que quería dejarte está escrito a simple vista. Hay unas palabras escondidas que esperan ser descubiertas.",
      readLabel: "Carta leída",
    },
    secret: {
      eyebrow: "Capítulo secreto",
      title: "Lo que no se ve",
      lead: "Este sello solo se abre con lo que encontraste bajo la luz violeta.",
      placeholder: "Escribe lo que encontraste",
      submit: "Abrir el sello",
      wrong: "El sello no reconoce esa palabra.",
      // La clave coincide con lo que escribas en tinta invisible en la
      // pista física. Se compara sin mayúsculas, tildes, espacios ni
      // signos. Puedes aceptar varias.
      answers: ["te quiero"],
      lampHint: "Mueve la luz sobre el papel",
      lampButton: "Encender la lámpara",
      found: "Lo encontraste",
      message: "Aún no se ha entregado el último detalle.",
      paperLabel: "Papel con un mensaje escrito en tinta invisible",
    },
    message: {
      eyebrow: "Lo que quería decirte",
      text: "Mi Niña Caramelo, preparé cada pequeño detalle con mucha ilusión, porque me gusta encontrar maneras de hacerte sonreír, compartir contigo cosas bonitas y crear recuerdos que algún día podamos mirar con cariño. Gracias por ser parte de ellos.",
    },
    // No describas aquí la sorpresa: el código es público.
    surprise: {
      eyebrow: "Una última cosa",
      text: 'Hay algo más que quería compartir contigo, pero esta vez preferí hacerlo de una manera "diferente".',
    },
  },

  /* ---- Al completar un capítulo ------------------------------------ */
  chapterEnd: {
    eyebrow: "Sello descubierto",
    next: "Continuar",
    toJournal: "Volver al diario",
    toClosing: "Ir al final",
    revisit: "Ya descubriste este capítulo",
  },

  /* ---- Cierre ------------------------------------------------------ */
  closing: {
    eyebrow: "Fin del diario",
    title: { value: "Gracias por llegar hasta aquí", editable: true },
    // Texto de cierre (definitivo). Cada elemento es un párrafo.
    text: [
      "Gracias por acompañarme en este pequeño recorrido, Niña Caramelo. Espero que entre sus páginas hayas encontrado detalles que te hicieran sonreír y que guardes un pedacito de este regalo con el mismo cariño con el que lo preparé para ti.",
      "Por ahora me despido, pero te prometo que, mientras tenga la oportunidad, seguiré buscando pequeñas maneras de compartir contigo momentos bonitos y hacerte sonreír.",
    ],
    toJournal: "Volver al diario",
    toHome: "Volver al inicio",
  },

  /* ---- Reinicio ---------------------------------------------------- */
  reset: {
    title: "¿Empezar de nuevo?",
    body: "Se borrará el progreso guardado en este dispositivo: los sellos abiertos y todo lo descubierto en cada capítulo. No se puede deshacer.",
    confirm: "Sí, borrar el progreso",
    cancel: "Cancelar",
    done: "El diario vuelve a estar sellado.",
  },

  /* ---- Música y sonido --------------------------------------------- */
  audio: {
    // Ruta relativa a un archivo AUTORIZADO, p. ej. "assets/audio/tema.mp3".
    // Mientras sea null no se reproduce música y el panel lo indica.
    src: null,
    title: null,
    panelTitle: "Sonido",
    musicLabel: "Música",
    noMusic: "Sin archivo",
    volumeLabel: "Volumen",
    muteLabel: "Silenciar todo",
    unmuteLabel: "Activar sonido",
  },
};

/* Utilidad: rellena {claves} en una plantilla. */
export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
