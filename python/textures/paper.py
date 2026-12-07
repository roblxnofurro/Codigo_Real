"""
WEB 12 — Generador de texturas de papel (Fase 1).

Genera texturas *repetibles sin costuras* (tileables) para el sistema visual:

  assets/images/textures/grain.webp      Grano fino blanco con alfa (WebP sin pérdida). Se superpone
                                         a toda la interfaz oscura (película).
  assets/images/textures/paper-dark.webp Papel oscuro verdoso, para tarjetas,
                                         sobres y marcos.
  assets/images/textures/paper-warm.webp Papel marfil cálido, para la carta final
                                         y piezas que deben "leerse" en papel.

Técnica:
  - Ruido espectral (1/f^beta) generado en el dominio de frecuencia con FFT.
    Como la FFT es periódica, el resultado se repite sin costuras.
  - Fibras: trazos curvos cortos dibujados con envoltura (wrap) en los bordes.

Uso:
    python python/textures/paper.py
"""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "images" / "textures"
RNG = np.random.default_rng(12)  # semilla fija: resultados reproducibles


def spectral_noise(size: int, beta: float) -> np.ndarray:
    """Ruido tileable con espectro 1/f^beta, normalizado a [0, 1]."""
    white = RNG.standard_normal((size, size))
    f = np.fft.fftfreq(size)
    fx, fy = np.meshgrid(f, f)
    radius = np.sqrt(fx**2 + fy**2)
    radius[0, 0] = 1.0
    spectrum = np.fft.fft2(white) / radius**beta
    spectrum[0, 0] = 0
    field = np.real(np.fft.ifft2(spectrum))
    field -= field.min()
    field /= field.max()
    return field


def fibers(size: int, count: int, color: tuple[int, int, int], alpha: int,
           length: tuple[int, int]) -> Image.Image:
    """Capa RGBA con fibras curvas. Las fibras que cruzan un borde se repiten
    en el lado opuesto para conservar el tileado."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    for _ in range(count):
        x, y = RNG.uniform(0, size, 2)
        angle = RNG.uniform(0, math.tau)
        steps = int(RNG.integers(*length))
        bend = RNG.normal(0, 0.06)
        a = int(alpha * RNG.uniform(0.35, 1.0))
        pts = []
        for _ in range(steps):
            pts.append((x, y))
            angle += bend
            x += math.cos(angle) * 1.6
            y += math.sin(angle) * 1.6
        for ox in (-size, 0, size):
            for oy in (-size, 0, size):
                draw.line([(px + ox, py + oy) for px, py in pts],
                          fill=(*color, a), width=1)
    return layer


def make_grain(size: int = 256) -> None:
    fine = spectral_noise(size, beta=0.15)
    alpha = (np.clip((fine - 0.5) * 2.4 + 0.5, 0, 1) * 34).astype(np.uint8)
    rgba = np.dstack([np.full((size, size), 255, np.uint8)] * 3 + [alpha])
    # WebP sin pérdida: un 37 % menos que PNG con los mismos píxeles
    Image.fromarray(rgba, "RGBA").save(OUT / "grain.webp", "WEBP", lossless=True, method=6)


def make_paper(name: str, size: int, base: tuple[int, int, int],
               mottle_amp: float, fiber_color: tuple[int, int, int],
               fiber_alpha: int, fiber_count: int) -> None:
    mottle = spectral_noise(size, beta=1.6) - 0.5        # manchas amplias
    tooth = spectral_noise(size, beta=0.35) - 0.5         # diente del papel
    shade = mottle * mottle_amp + tooth * mottle_amp * 0.45
    rgb = np.clip(np.array(base, float)[None, None, :] * (1 + shade[..., None]),
                  0, 255).astype(np.uint8)
    img = Image.fromarray(rgb, "RGB").convert("RGBA")
    img.alpha_composite(fibers(size, fiber_count, fiber_color, fiber_alpha, (6, 26)))
    img = img.filter(ImageFilter.GaussianBlur(0.35)).convert("RGB")
    img.save(OUT / name, "WEBP", quality=82, method=6)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    make_grain()
    make_paper("paper-dark.webp", 512, base=(24, 30, 27), mottle_amp=0.38,
               fiber_color=(131, 185, 154), fiber_alpha=22, fiber_count=260)
    make_paper("paper-warm.webp", 512, base=(236, 229, 216), mottle_amp=0.07,
               fiber_color=(150, 128, 96), fiber_alpha=30, fiber_count=240)
    for p in sorted(OUT.iterdir()):
        print(f"{p.relative_to(ROOT)}  {p.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
