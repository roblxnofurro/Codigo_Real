"""
WEB 12 · Construye los recursos florales.

  assets/flowers/lily.json          cabeza de lirio, 5 fotogramas de apertura
  assets/flowers/plant-single.json  tallo y hojas del prototipo de una flor
  assets/flowers/plant-bouquet.json ramo: tallos atados, hojas y flores (bouquet.py)
  docs/storyboard/lily-keyframes.png  vista previa de la apertura (control)
  docs/storyboard/lily-plant.png      vista previa de la planta completa

Coordenadas cuantizadas a enteros (×1000) para un JSON compacto que
GitHub Pages sirve comprimido.

Uso:
    python python/flowers/build.py
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lily import build_head  # noqa: E402
from stem import StemCurve, TiedStem, build_leaf, build_stem  # noqa: E402
import bouquet as B  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "flowers"
DOCS = ROOT / "docs" / "storyboard"
SCALE = 1000


def q(a) -> list[int]:
    return np.rint(np.asarray(a, float) * SCALE).astype(int).ravel().tolist()


def r3(a) -> list[float]:
    return [round(float(x), 3) for x in np.asarray(a).ravel()]


# ---------------------------------------------------------------------------
# Exportación
# ---------------------------------------------------------------------------

def export_head(head: dict) -> dict:
    return {
        "version": 1,
        "scale": SCALE,
        "keyframes": head["keyframes"],
        "tepals": [{
            "kind": t["kind"],
            "phi": t["phi"],
            "fillLines": t["fillLines"],
            "fillPts": t["fillPts"],
            "fillU": r3(t["fillU"]),
            "fillT": r3(t["fillT"]),
            "fill": [q(f) for f in t["fill"]],
            "hairT": r3(t["hairT"]),
            "hairs": [q(f) for f in t["hairs"]],
            "speckT": r3(t["speckT"]),
            "speckS": r3(t["speckS"]),
            "speckPale": [int(x) for x in t["speckPale"]],
            "speckles": [q(f) for f in t["speckles"]],
        } for t in head["tepals"]],
        "stamens": [{"fil": [q(f) for f in s["fil"]], "anther": [q(f) for f in s["anther"]]}
                    for s in head["stamens"]],
        "pistil": {"style": [q(f) for f in head["pistil"]["style"]],
                   "stigma": [q(f) for f in head["pistil"]["stigma"]]},
    }


def leaf_json(l, stem_i=0):
    return {"stem": stem_i, "attach": l["attach"], "side": l["side"], "pts": int(l["lines"].shape[1]),
            "v": l["v"], "lines": [q(x) for x in l["lines"]]}


def stem_json(st, tie_s=None):
    return {"lines": [q(l) for l in st["lines"]], "pts": int(st["lines"].shape[1]),
            "offsets": st["offsets"], "top": r3(st["top"]), "topAngle": round(st["topAngle"], 2),
            "tieS": None if tie_s is None else round(tie_s, 4)}


def head_extent(f, top_angle):
    """Caja aproximada que ocupa la flor alrededor de la punta del tallo."""
    x, y = f["top"]
    if f["open"] < 0.5:                       # botón: se alarga en la dirección del tallo
        a = math.radians(top_angle)
        L = 0.62 * f["size"]
        tx, ty = x + math.cos(a) * L, y + math.sin(a) * L
        w = 0.14 * f["size"]
        return min(x, tx) - w, max(x, tx) + w, min(y, ty) - w, max(y, ty) + w
    r = 0.78 * f["size"] * (0.40 + 0.60 * f["open"])
    return x - r, x + r, y - 0.5 * r, y + 1.1 * r


def build_bouquet() -> dict:
    rng = np.random.default_rng(12)
    tie = np.array(B.TIE, float)
    stems, leaves, flowers, raw_st, raw_lv = [], [], [], [], []
    for i, f in enumerate(B.FLOWERS):
        dx = f["top"][0] - tie[0]
        bx = tie[0] - np.sign(dx) * B.BASE_SPREAD * min(1.0, abs(dx)) + rng.normal(0, 0.03)
        by = B.BASE_DROP + rng.uniform(0, 0.05)
        curve = TiedStem((bx, by), tie, f["top"], bow=f["bow"])
        st = build_stem(curve, n_lines=7, seed=20 + i, width=0.85)
        stems.append(stem_json(st, curve.tie_s))
        raw_st.append(st)
        for k, (a, side, length, width, droop) in enumerate(f["leaves"]):
            lv = build_leaf(curve, a, side, length=length, width=width, droop=droop, seed=40 + i * 5 + k)
            leaves.append(leaf_json(lv, i))
            raw_lv.append(lv)
        tilt, yaw, roll = f["view"]
        # La flor se inclina en pantalla como su tallo (los botones del todo).
        lean = (st["topAngle"] - 90.0) * (1.0 if f["open"] < 0.5 else 0.7)
        flowers.append({"name": f["name"], "stem": i, "size": f["size"], "open": f["open"],
                        "tilt": tilt, "yaw": yaw, "roll": roll, "lean": round(lean, 2),
                        "delay": f["delay"], "z": f["z"]})
    # Límites de la composición (tallos, hojas y flores)
    pts = np.vstack([s["lines"].reshape(-1, 2) for s in raw_st] + [l["lines"].reshape(-1, 2) for l in raw_lv])
    boxes = np.array([head_extent(f, st["topAngle"]) for f, st in zip(B.FLOWERS, raw_st)])
    bounds = [float(min(pts[:, 0].min(), boxes[:, 0].min())), float(min(0.0, pts[:, 1].min())),
              float(max(pts[:, 0].max(), boxes[:, 1].max())), float(max(pts[:, 1].max(), boxes[:, 3].max()))]
    return {
        "version": 1, "scale": SCALE,
        "tie": r3(tie), "bounds": r3(bounds),
        "stems": stems, "leaves": leaves, "flowers": flowers,
        "_raw": {"stems": raw_st, "leaves": raw_lv},
    }


def build_plant() -> dict:
    curve = StemCurve(top=(0.06, 1.75), sway=0.10)
    stem = build_stem(curve)
    leaves = [
        build_leaf(curve, 0.30, side=+1, length=0.66, width=0.080, droop=60, seed=1),
        build_leaf(curve, 0.52, side=-1, length=0.56, width=0.070, droop=50, seed=2),
    ]
    return {
        "version": 1,
        "scale": SCALE,
        "tie": None,
        "bounds": [-0.85, 0.0, 0.95, 2.95],
        "stems": [stem_json(stem)],
        "leaves": [leaf_json(l) for l in leaves],
        "flowers": [{"name": "prototipo", "stem": 0, "size": 1.0, "open": 1.0,
                     "tilt": -32, "yaw": 10, "roll": 14, "lean": 0, "delay": 0.0, "z": 0}],
        "_raw": {"stem": stem, "leaves": leaves},
    }


# ---------------------------------------------------------------------------
# Vista previa (mismo modelo de color y proyección que el navegador)
# ---------------------------------------------------------------------------

def rot(tilt, yaw, roll):
    t, y, r = map(math.radians, (tilt, yaw, roll))
    Rz = np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, math.cos(t), -math.sin(t)], [0, math.sin(t), math.cos(t)]])
    Ry = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    return Ry @ Rx @ Rz


def mix(a, b, k):
    return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


CENTER = [(0.0, "#6E8F79"), (0.22, "#C9B2E4"), (1.0, "#E4D6F3")]
EDGE = [(0.0, "#3B2550"), (0.30, "#7651A5"), (0.80, "#9E7CC9"), (1.0, "#C7AEE2")]


def ramp(stops, t):
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1:
            return mix(hexrgb(c0), hexrgb(c1), (t - t0) / (t1 - t0 + 1e-9))
    return hexrgb(stops[-1][1])


def petal_color(t, u, green=0.0):
    stripe = math.exp(-(u / 0.15) ** 2)
    c = mix(ramp(EDGE, t), ramp(CENTER, t), stripe)
    return mix(c, hexrgb("#7FA88A"), green)


def draw_head(draw, head, kf, R, cx, cy, s, alpha=150):
    def proj(p):
        v = p @ R.T
        f = 4.0 / (4.0 - v[..., 2])
        return np.stack([cx + v[..., 0] * s * f, cy - v[..., 1] * s * f], -1), v[..., 2]

    order = []
    for t in head["tepals"]:
        _, z = proj(t["fill"][kf])
        order.append((float(z.mean()), t))
    order.sort(key=lambda x: x[0])
    green = 1 - head["keyframes"][kf]
    for _, t in order:
        P, _ = proj(t["fill"][kf])
        for li, u in enumerate(t["fillU"]):
            for j in range(t["fillPts"] - 1):
                c = petal_color(t["fillT"][j], u, green * 0.8)
                draw.line([tuple(P[li, j]), tuple(P[li, j + 1])], fill=(*c, alpha), width=2)
        S, _ = proj(t["speckles"][kf])
        for (x, y), pale in zip(S, t["speckPale"]):
            col = (205, 182, 230, 200) if pale else (43, 26, 58, 220)
            draw.ellipse([x - 2, y - 2, x + 2, y + 2], fill=col)
        H, _ = proj(t["hairs"][kf])
        for a, b in H:
            draw.line([tuple(a), tuple(b)], fill=(236, 226, 248, 120), width=1)
    if head["keyframes"][kf] > 0.4:
        for st in head["stamens"]:
            F, _ = proj(st["fil"][kf])
            draw.line([tuple(p) for p in F], fill=(169, 201, 178, 230), width=2)
            A, _ = proj(st["anther"][kf])
            draw.line([tuple(p) for p in A], fill=(198, 168, 107, 255), width=6)
        Sx, _ = proj(head["pistil"]["style"][kf])
        draw.line([tuple(p) for p in Sx], fill=(131, 185, 154, 255), width=3)


def preview(head, plant):
    DOCS.mkdir(parents=True, exist_ok=True)
    ss = 2
    # Fotogramas clave
    W, H = 1500 * ss, 420 * ss
    im = Image.new("RGB", (W, H), (10, 12, 11))
    d = ImageDraw.Draw(im, "RGBA")
    R = rot(tilt=-28, yaw=8, roll=10)
    for i in range(len(head["keyframes"])):
        draw_head(d, head, i, R, cx=(150 + i * 300) * ss, cy=250 * ss, s=150 * ss)
    im.resize((W // ss, H // ss), Image.LANCZOS).save(DOCS / "lily-keyframes.png", optimize=True)

    # Planta completa
    W, H = 700 * ss, 1000 * ss
    im = Image.new("RGB", (W, H), (10, 12, 11))
    d = ImageDraw.Draw(im, "RGBA")
    s = 300 * ss
    ox, oy = W / 2, H - 70 * ss

    def P2(a):
        return [(ox + x * s, oy - y * s) for x, y in a]

    raw = plant["_raw"]
    greens = [(24, 61, 50, 200), (40, 122, 88, 210), (131, 185, 154, 160)]
    for k, line in enumerate(raw["stem"]["lines"]):
        d.line(P2(line), fill=greens[k % 3], width=2)
    for leaf in raw["leaves"]:
        for k, line in enumerate(leaf["lines"]):
            c = greens[1] if abs(leaf["v"][k]) < 0.01 else greens[0 if k % 2 else 2]
            d.line(P2(line), fill=c, width=2)
    top = raw["stem"]["top"]
    draw_head(d, head, len(head["keyframes"]) - 1, rot(-35, 10, 15),
              cx=ox + top[0] * s, cy=oy - top[1] * s, s=s * 0.62)
    im.resize((W // ss, H // ss), Image.LANCZOS).save(DOCS / "lily-plant.png", optimize=True)


def preview_bouquet(head, bq):
    ss = 2
    x0, y0, x1, y1 = bq["bounds"]
    s = 260 * ss
    pad = 40 * ss
    W, H = int((x1 - x0) * s + 2 * pad), int((y1 - y0) * s + 2 * pad)
    im = Image.new("RGB", (W, H), (10, 12, 11))
    d = ImageDraw.Draw(im, "RGBA")
    ox, oy = pad - x0 * s, H - pad + y0 * s

    def P2(a):
        return [(ox + x * s, oy - y * s) for x, y in a]

    greens = [(24, 61, 50, 200), (40, 122, 88, 210), (131, 185, 154, 160)]
    raw = bq["_raw"]
    for leaf in raw["leaves"]:
        for k, line in enumerate(leaf["lines"]):
            c = greens[1] if abs(leaf["v"][k]) < 0.01 else greens[0 if k % 2 else 2]
            d.line(P2(line), fill=c, width=2)
    for st in raw["stems"]:
        for k, line in enumerate(st["lines"]):
            d.line(P2(line), fill=greens[k % 3], width=2)
    nk = len(head["keyframes"]) - 1
    for f in sorted(bq["flowers"], key=lambda f: f["z"]):
        top = raw["stems"][f["stem"]]["top"]
        kf = int(round(f["open"] * nk))
        draw_head(d, head, kf, rot(f["tilt"], f["yaw"], f["roll"]),
                  cx=ox + top[0] * s, cy=oy - top[1] * s, s=s * 0.62 * f["size"] * (0.6 + 0.4 * f["open"]))
    im.resize((W // ss, H // ss), Image.LANCZOS).save(DOCS / "lily-bouquet.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    head = build_head()
    plant = build_plant()

    data = export_head(head)
    (OUT / "lily.json").write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    pdata = {k: v for k, v in plant.items() if k != "_raw"}
    (OUT / "plant-single.json").write_text(json.dumps(pdata, separators=(",", ":")), encoding="utf-8")
    preview(head, plant)
    bq = build_bouquet()
    bdata = {k: v for k, v in bq.items() if k != "_raw"}
    (OUT / "plant-bouquet.json").write_text(json.dumps(bdata, separators=(",", ":")), encoding="utf-8")
    preview_bouquet(head, bq)

    for p in [OUT / "lily.json", OUT / "plant-single.json", OUT / "plant-bouquet.json",
              DOCS / "lily-keyframes.png", DOCS / "lily-plant.png", DOCS / "lily-bouquet.png"]:
        print(f"{p.relative_to(ROOT)}  {p.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
