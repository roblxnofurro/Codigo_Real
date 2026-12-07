"""
WEB 12 · Composición del ramo (Capítulo I).

Todo el ramo se decide aquí: dónde nace cada flor, su tamaño, cuánto se
abre, hacia dónde mira, cuándo empieza a crecer y qué hojas lleva.
Después:  python python/flowers/build.py

Unidades: 1 = largo de un pétalo. El atado está en TIE; los tallos se
cruzan ahí y se abren por debajo, como un ramo atado a mano.

Campos de cada flor
  top     (x, y)  punta del tallo, donde nace la flor
  size    escala de la flor (1 = la del prototipo)
  open    apertura final: 1 abierta · 0.25 entreabierta · <0.12 botón
  view    (inclinación, guiñada, giro) en grados. Inclinación -30: la flor
          mira de frente; -75: de perfil, como un botón. Además, cada flor
          se inclina en pantalla siguiendo la dirección de su tallo.
  delay   segundos de retraso respecto a la primera flor
  z       orden de dibujo (mayor = delante)
  bow     arqueo lateral del tallo
  leaves  [(altura 0–1 en el tallo, lado ±1, largo, ancho, caída°)]
"""

TIE = (0.0, 0.62)

FLOWERS = [
    dict(name="centro", top=(0.04, 2.34), size=1.15, open=1.00,
         view=(-30, 8, 8), delay=0.0, z=5, bow=0.04,
         leaves=[(0.47, +1, 0.52, 0.064, 55), (0.62, -1, 0.44, 0.058, 48)]),
    dict(name="izquierda", top=(-0.86, 1.98), size=1.00, open=1.00,
         view=(-24, -16, 4), delay=0.7, z=3, bow=-0.10,
         leaves=[(0.36, -1, 0.70, 0.070, 70), (0.55, +1, 0.40, 0.052, 40)]),
    dict(name="derecha", top=(0.90, 2.08), size=1.00, open=0.96,
         view=(-30, 18, -4), delay=1.3, z=4, bow=0.10,
         leaves=[(0.37, +1, 0.70, 0.070, 70)]),
    dict(name="frente", top=(-0.22, 1.55), size=0.92, open=0.90,
         view=(-50, -6, -6), delay=2.0, z=6, bow=-0.05,
         leaves=[(0.52, -1, 0.42, 0.056, 50)]),
    dict(name="boton-alto", top=(-0.40, 2.86), size=1.00, open=0.03,
         view=(-76, 0, 20), delay=1.0, z=1, bow=-0.06,
         leaves=[(0.70, -1, 0.36, 0.048, 40)]),
    dict(name="boton-entreabierto", top=(0.56, 2.72), size=0.95, open=0.30,
         view=(-58, 12, 10), delay=1.6, z=2, bow=0.06,
         leaves=[(0.66, +1, 0.38, 0.050, 42)]),
    dict(name="boton-bajo", top=(1.18, 1.62), size=0.92, open=0.04,
         view=(-74, 0, -15), delay=2.3, z=0, bow=0.10,
         leaves=[(0.55, -1, 0.40, 0.050, 50)]),
]

# Separación de los extremos cortados bajo el atado y largo bajo él.
BASE_SPREAD = 0.30
BASE_DROP = 0.0
