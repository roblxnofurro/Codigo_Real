"""
WEB 12 · Geometría procedural del lirio.

Cada tépalo es una superficie 3D paramétrica P(t, u):
  t ∈ [0, 1]   base → punta (a lo largo de la "columna" del tépalo)
  u ∈ [-1, 1]  borde izquierdo → borde derecho

La columna se integra como una curva en el plano radial del tépalo:
su ángulo respecto al eje de la flor crece a lo largo de t (curvatura) y con
la apertura, de modo que el tépalo pasa de vertical (capullo) a enroscado
hacia atrás (flor abierta). La sección transversal se ahueca alrededor del
eje cuando está cerrado y se ondula en el borde cuando se abre.

Para cada uno de los 5 fotogramas clave de apertura se generan, con la misma
topología:
  - líneas de relleno (base → punta) en distintas posiciones laterales u,
  - filamentos del borde (raíz y punta),
  - motas,
  - estambres (filamento + antera) y pistilo (estilo + estigma).

El navegador interpola entre fotogramas clave; nunca calcula geometría.
Sistema de coordenadas de la cabeza: eje de la flor = +z.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np

KEYFRAMES = [0.0, 0.25, 0.5, 0.75, 1.0]


@dataclass
class TepalSpec:
    kind: str          # "outer" (sépalo) | "inner" (pétalo)
    phi: float         # azimut en grados
    length: float
    width: float
    a_closed: float    # ángulo base con el eje, cerrado (grados)
    a_open: float      # ángulo base con el eje, abierto
    bend_open: float   # curvatura total hacia atrás, abierto
    seed: int


def smooth(x: float) -> float:
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


# ---------------------------------------------------------------------------
# Tépalo
# ---------------------------------------------------------------------------

class Tepal:
    """Superficie de un tépalo para una apertura dada."""

    def __init__(self, spec: TepalSpec, openness: float, n_spine: int = 96):
        self.spec = spec
        self.o = openness
        rng = np.random.default_rng(spec.seed)
        # Variación individual (misma en todos los fotogramas: semilla fija).
        self.jit_a = rng.uniform(-3, 3)
        self.jit_bend = rng.uniform(-10, 10)
        self.jit_phi = rng.uniform(-4, 4)
        self.wave_phase = rng.uniform(0, math.tau)
        self.twist = rng.uniform(-0.25, 0.25)

        o = openness
        eo = smooth(o)
        phi = math.radians(spec.phi + self.jit_phi)
        self.phi = phi
        self.radial = np.array([math.cos(phi), math.sin(phi), 0.0])
        self.tangential = np.array([-math.sin(phi), math.cos(phi), 0.0])

        a0 = math.radians(lerp(spec.a_closed, spec.a_open, eo) + self.jit_a * eo)
        bend = math.radians(lerp(3, spec.bend_open + self.jit_bend, o ** 1.25))
        # Punta del capullo hacia el eje: el botón cerrado es alargado y afilado.
        tip_close = math.radians(lerp(30, 0, smooth(o * 1.5)))

        ts = np.linspace(0, 1, n_spine)
        ang = a0 + bend * ts ** 1.6 - tip_close * ts ** 3
        ds = spec.length / (n_spine - 1)
        r = np.concatenate([[0.0], np.cumsum(np.sin(ang[:-1]) * ds)])
        z = np.concatenate([[0.0], np.cumsum(np.cos(ang[:-1]) * ds)])
        r += 0.035  # los tépalos nacen a un pequeño radio del eje
        self.ts, self.ang, self.r, self.z = ts, ang, r, z

    def _spine(self, t):
        t = np.asarray(t, float)
        r = np.interp(t, self.ts, self.r)
        z = np.interp(t, self.ts, self.z)
        a = np.interp(t, self.ts, self.ang)
        pos = r[..., None] * self.radial + z[..., None] * np.array([0, 0, 1.0])
        tan = (np.sin(a)[..., None] * self.radial + np.cos(a)[..., None] * np.array([0, 0, 1.0]))
        return pos, tan

    def width(self, t):
        t = np.asarray(t, float)
        base = np.sin(np.pi * np.clip(t, 0, 1) ** 0.72) ** 0.85 * (1 - 0.18 * t)
        claw = np.clip(t / 0.08, 0, 1) ** 0.5          # uña estrecha en la base
        return self.spec.width * base * (0.35 + 0.65 * claw)

    def point(self, t, u):
        """P(t, u) → (…, 3)."""
        t = np.asarray(t, float)
        u = np.asarray(u, float)
        pos, tan = self._spine(t)
        # Dirección lateral con un leve giro a lo largo del tépalo.
        tw = self.twist * t * self.o
        lat = (np.cos(tw)[..., None] * self.tangential
               + np.sin(tw)[..., None] * np.cross(tan, self.tangential))
        n_in = np.cross(tan, lat)                       # apunta hacia el eje
        n_in /= np.linalg.norm(n_in, axis=-1, keepdims=True)
        w = self.width(t)
        o = self.o
        # Ahuecado: envuelve el eje cerrado; casi plano (y algo vuelto) abierto.
        cup = lerp(0.55, -0.10, smooth(o)) * w * u ** 2
        # Ondulación del borde, solo al abrirse.
        wave = 0.10 * w * np.sin(20 * t + self.wave_phase) * np.abs(u) ** 4 * o
        # Cerrado, los tépalos son más estrechos (se superponen menos).
        wscale = lerp(0.55, 1.0, smooth(o * 1.2))
        return (pos
                + (u * w * wscale)[..., None] * lat
                + (cup + wave)[..., None] * n_in)


# ---------------------------------------------------------------------------
# Generación de trazos
# ---------------------------------------------------------------------------

def tepal_specs() -> list[TepalSpec]:
    specs = []
    for k in range(3):
        specs.append(TepalSpec("outer", k * 120 + 0, 1.00, 0.25, 6, 42, 158, 100 + k))
        specs.append(TepalSpec("inner", k * 120 + 60, 0.95, 0.31, 5, 34, 136, 200 + k))
    return specs


def fill_params(n_lines: int, n_pts: int):
    # Más líneas cerca del centro (franja) y de los bordes: u con leve sesgo.
    s = np.linspace(-1, 1, n_lines)
    u = np.sign(s) * np.abs(s) ** 0.9 * 0.97
    t = np.linspace(0.02, 0.995, n_pts) ** 0.92
    return u, t


def hair_params(rng, n: int):
    t = rng.uniform(0.07, 0.985, n)
    side = rng.choice([-1.0, 1.0], n)
    length = rng.uniform(0.35, 1.0, n) * (1 - 0.35 * t)
    lift = rng.normal(0, 0.35, n)          # componente fuera del plano
    fwd = rng.normal(0.15, 0.25, n)        # hacia la punta
    return t, side, length, lift, fwd


def speck_params(rng, n: int):
    t = 0.07 + 0.62 * rng.beta(1.6, 3.2, n)
    side = rng.choice([-1.0, 1.0], n)
    u = side * rng.uniform(0.14, 0.82, n)
    size = rng.uniform(0.5, 1.0, n)
    pale = (rng.uniform(0, 1, n) < 0.18).astype(float)   # papilas claras
    return t, u, size, pale


def build_tepal(spec: TepalSpec, n_lines=26, n_pts=12, n_hairs=110, n_specks=96):
    rng = np.random.default_rng(spec.seed * 7 + 1)
    fu, ft = fill_params(n_lines, n_pts)
    ht, hside, hlen, hlift, hfwd = hair_params(rng, n_hairs)
    st, su, ssize, spale = speck_params(rng, n_specks)

    frames = {"fill": [], "hairs": [], "speckles": []}
    for o in KEYFRAMES:
        tep = Tepal(spec, o)
        # Relleno: (líneas, puntos, 3)
        U, T = np.meshgrid(fu, ft, indexing="ij")
        fill = tep.point(T, U)
        frames["fill"].append(fill)

        # Filamentos de borde: raíz en el borde, dirección hacia fuera del contorno.
        root = tep.point(ht, hside)
        inner = tep.point(ht, hside * 0.86)
        out = root - inner
        out /= np.linalg.norm(out, axis=-1, keepdims=True) + 1e-9
        ahead = tep.point(np.minimum(ht + 0.02, 1), hside) - root
        ahead /= np.linalg.norm(ahead, axis=-1, keepdims=True) + 1e-9
        normal = np.cross(out, ahead)
        normal /= np.linalg.norm(normal, axis=-1, keepdims=True) + 1e-9
        direction = out + hfwd[:, None] * ahead + hlift[:, None] * normal
        direction /= np.linalg.norm(direction, axis=-1, keepdims=True)
        L = spec.width * 0.16 * hlen
        tip = root + direction * L[:, None]
        frames["hairs"].append(np.stack([root, tip], axis=1))

        frames["speckles"].append(tep.point(st, su))

    return {
        "kind": spec.kind,
        "phi": spec.phi,
        "fillLines": n_lines,
        "fillPts": n_pts,
        "fillU": fu,
        "fillT": ft,
        "fill": frames["fill"],
        "hairT": ht,
        "hairs": frames["hairs"],
        "speckT": st,
        "speckS": ssize,
        "speckPale": spale,
        "speckles": frames["speckles"],
    }


def radial_curve(phi_deg, length, a0, bend, n, z0=0.03, r0=0.0):
    """Curva en el plano radial (filamentos, estilo)."""
    phi = math.radians(phi_deg)
    radial = np.array([math.cos(phi), math.sin(phi), 0.0])
    ts = np.linspace(0, 1, n)
    ang = math.radians(a0) + math.radians(bend) * ts ** 1.4
    ds = length / (n - 1)
    r = r0 + np.concatenate([[0.0], np.cumsum(np.sin(ang[:-1]) * ds)])
    z = z0 + np.concatenate([[0.0], np.cumsum(np.cos(ang[:-1]) * ds)])
    pts = r[:, None] * radial + z[:, None] * np.array([0, 0, 1.0])
    tan = np.sin(ang)[:, None] * radial + np.cos(ang)[:, None] * np.array([0, 0, 1.0])
    return pts, tan, radial


def build_stamens(n_fil_pts=16):
    stamens = []
    rng = np.random.default_rng(31)
    for k in range(6):
        phi = k * 60 + 30 + rng.uniform(-6, 6)
        length = 0.70 + rng.uniform(-0.04, 0.04)
        fil_frames, anther_frames = [], []
        for o in KEYFRAMES:
            eo = smooth(o)
            pts, tan, radial = radial_curve(phi, lerp(0.30, length, eo),
                                            lerp(2, 18, eo), lerp(4, 38, eo), n_fil_pts)
            fil_frames.append(pts)
            # Antera versátil: segmento transversal en la punta.
            tangential = np.array([-radial[1], radial[0], 0.0])
            tip = pts[-1]
            a_len = lerp(0.05, 0.10, eo)
            tilt = 0.35 * tan[-1]
            ant = np.array([tip + (s * a_len) * (tangential + tilt) for s in np.linspace(-0.5, 0.5, 6)])
            anther_frames.append(ant)
        stamens.append({"fil": fil_frames, "anther": anther_frames})

    # Pistilo: estilo central algo más largo, estigma de tres lóbulos.
    style_frames, stigma_frames = [], []
    for o in KEYFRAMES:
        eo = smooth(o)
        pts, tan, radial = radial_curve(15, lerp(0.34, 0.80, eo), lerp(1, 9, eo), lerp(2, 14, eo), 18, r0=0.0)
        style_frames.append(pts)
        tip = pts[-1]
        lobes = []
        for j in range(3):
            a = math.radians(j * 120)
            d = np.array([math.cos(a), math.sin(a), 0.6])
            d /= np.linalg.norm(d)
            lobes.append(np.array([tip, tip + d * lerp(0.012, 0.035, eo)]))
        stigma_frames.append(np.concatenate(lobes))
    return stamens, {"style": style_frames, "stigma": stigma_frames}


def build_head(density: float = 1.0) -> dict:
    tepals = [build_tepal(s,
                          n_lines=max(10, int(26 * density)),
                          n_hairs=max(30, int(110 * density)),
                          n_specks=max(30, int(96 * density)))
              for s in tepal_specs()]
    stamens, pistil = build_stamens()
    return {"keyframes": KEYFRAMES, "tepals": tepals, "stamens": stamens, "pistil": pistil}
