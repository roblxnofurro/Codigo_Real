"""
WEB 12 · Tallo y hojas (plano 2D de la composición, y hacia arriba).

El tallo es un haz de líneas finas que siguen una curva de Bézier con un
leve balanceo en S; las hojas son lanceoladas, con un nervio central y líneas
de relleno que van de la base a la punta, como en la referencia.
Unidades: 1 = largo de un tépalo.
"""

from __future__ import annotations

import math

import numpy as np


def bezier(p0, p1, p2, p3, t):
    t = np.asarray(t, float)[:, None]
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3


def bezier_d(p0, p1, p2, p3, t):
    t = np.asarray(t, float)[:, None]
    return 3 * ((1 - t) ** 2) * (p1 - p0) + 6 * (1 - t) * t * (p2 - p1) + 3 * t ** 2 * (p3 - p2)


class StemCurve:
    def __init__(self, base=(0.0, 0.0), top=(0.06, 1.75), sway=0.10):
        b, t = np.array(base, float), np.array(top, float)
        h = t[1] - b[1]
        self.p = [b,
                  b + np.array([sway * 0.9, h * 0.33]),
                  b + np.array([-sway * 1.1 + (t[0] - b[0]) * 0.5, h * 0.70]),
                  t]

    def at(self, s):
        return bezier(*self.p, s)

    def tangent(self, s):
        d = bezier_d(*self.p, s)
        return d / np.linalg.norm(d, axis=-1, keepdims=True)


class TiedStem:
    """Tallo de ramo: tramo recto bajo el atado y curva libre por encima.

    base (abajo) → tie (punto de atado, donde se cruzan todos los tallos)
    → top (donde nace la flor). Por encima del atado, la curva sale con la
    misma dirección que traía y se arquea hacia su flor.
    Parametrizado por longitud de arco, así s ∈ [0, 1] avanza uniforme.
    """

    def __init__(self, base, tie, top, bow=0.0, samples=400):
        b, k, t = (np.array(v, float) for v in (base, tie, top))
        d = (k - b) / (np.linalg.norm(k - b) + 1e-9)
        reach = np.linalg.norm(t - k)
        side = np.array([-(t - k)[1], (t - k)[0]]) / (reach + 1e-9)
        p1 = k + d * reach * 0.35
        p2 = k + (t - k) * 0.65 + side * bow
        n1 = max(8, int(samples * np.linalg.norm(k - b) / (np.linalg.norm(k - b) + reach)))
        low = b + (k - b) * np.linspace(0, 1, n1, endpoint=False)[:, None]
        high = bezier(k, p1, p2, t, np.linspace(0, 1, samples - n1))
        pts = np.vstack([low, high])
        seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
        self.arc = np.concatenate([[0], np.cumsum(seg)]) / seg.sum()
        self.pts = pts
        self.tie_s = float(self.arc[n1])

    def at(self, s):
        s = np.atleast_1d(np.asarray(s, float))
        return np.stack([np.interp(s, self.arc, self.pts[:, 0]),
                         np.interp(s, self.arc, self.pts[:, 1])], axis=1)

    def tangent(self, s):
        s = np.atleast_1d(np.asarray(s, float))
        e = 1e-3
        d = self.at(np.clip(s + e, 0, 1)) - self.at(np.clip(s - e, 0, 1))
        return d / np.linalg.norm(d, axis=-1, keepdims=True)


def build_stem(curve, n_lines=9, n_pts=44, seed=5, width=1.0):
    rng = np.random.default_rng(seed)
    s = np.linspace(0, 1, n_pts)
    mid = curve.at(s)
    tan = curve.tangent(s)
    nrm = np.stack([-tan[:, 1], tan[:, 0]], axis=1)
    half = (0.018 * (1 - s) + 0.009 * s) * width             # se afina hacia arriba
    lines, offsets = [], []
    for i, k in enumerate(np.linspace(-1, 1, n_lines)):
        jitter = rng.normal(0, 0.12, n_pts).cumsum() * 0.02
        jitter -= np.linspace(jitter[0], jitter[-1], n_pts)   # extremos fijos
        off = (k + jitter) * half
        lines.append(mid + nrm * off[:, None])
        offsets.append(float(k))
    top = mid[-1]
    angle = math.degrees(math.atan2(tan[-1][1], tan[-1][0]))
    return {"lines": np.array(lines), "offsets": offsets, "top": top, "topAngle": angle}


def build_leaf(curve, attach: float, side: int, length=0.62, width=0.075,
               droop=55.0, spread=48.0, n_lines=9, n_pts=22, seed=0):
    rng = np.random.default_rng(seed)
    base = curve.at([attach])[0]
    stan = curve.tangent([attach])[0]
    a0 = math.atan2(stan[1], stan[0]) - side * math.radians(spread)
    s = np.linspace(0, 1, n_pts)
    # El nervio se curva hacia abajo (hacia el lado de la hoja) al alejarse.
    ang = a0 - side * math.radians(droop) * s ** 1.7
    ds = length / (n_pts - 1)
    x = base[0] + np.concatenate([[0], np.cumsum(np.cos(ang[:-1]) * ds)])
    y = base[1] + np.concatenate([[0], np.cumsum(np.sin(ang[:-1]) * ds)])
    mid = np.stack([x, y], axis=1)
    nrm = np.stack([-np.sin(ang), np.cos(ang)], axis=1)
    w = width * np.sin(np.pi * s ** 0.8) ** 0.9
    lines, vs = [], []
    for v in np.linspace(-1, 1, n_lines):
        wob = 0.08 * np.sin(s * 9 + rng.uniform(0, 6)) * abs(v)
        lines.append(mid + nrm * (w * (v + wob))[:, None])
        vs.append(float(v))
    return {"attach": float(attach), "side": side, "lines": np.array(lines), "v": vs}
