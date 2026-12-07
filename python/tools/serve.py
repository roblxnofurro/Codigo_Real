"""
WEB 12 — Servidor local de desarrollo.

Igual que `python -m http.server`, pero:
  - sin caché: cada cambio en CSS o JS se ve al recargar;
  - con cola de conexiones amplia (el servidor estándar solo admite 5 en
    espera y rechaza peticiones cuando el navegador carga muchos módulos);
  - tipos MIME correctos para módulos JS, fuentes y WebP en Windows;
  - opción --subdir para simular GitHub Pages (https://usuario.github.io/repo/).

Solo escucha en tu equipo (127.0.0.1).

Uso (desde la carpeta del proyecto):
    python python/tools/serve.py                      # http://127.0.0.1:8012/
    python python/tools/serve.py 9000                 # otro puerto
    python python/tools/serve.py 8013 --subdir web-12 # http://127.0.0.1:8013/web-12/
"""

import argparse
import posixpath
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]


class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


class Handler(SimpleHTTPRequestHandler):
    subdir = ""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
        ".webp": "image/webp",
        ".json": "application/json",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def translate_path(self, path):
        if self.subdir:
            p = unquote(urlsplit(path).path)
            prefix = f"/{self.subdir}"
            if p == prefix:
                # Igual que Pages: /repo → /repo/
                return str(ROOT / "__redirect__")
            if not p.startswith(prefix + "/"):
                return str(ROOT / "__fuera_del_subdirectorio__")
            path = p[len(prefix):]
        return super().translate_path(path)

    def send_head(self):
        if self.subdir and unquote(urlsplit(self.path).path) == f"/{self.subdir}":
            self.send_response(301)
            self.send_header("Location", f"/{self.subdir}/")
            self.end_headers()
            return None
        return super().send_head()


def main() -> None:
    ap = argparse.ArgumentParser(description="Servidor local de WEB 12")
    ap.add_argument("port", nargs="?", type=int, default=8012)
    ap.add_argument("--subdir", default="", help="simula GitHub Pages bajo /SUBDIR/")
    args = ap.parse_args()

    subdir = posixpath.normpath(args.subdir.strip("/")) if args.subdir else ""
    handler = partial(type("H", (Handler,), {"subdir": subdir}), directory=str(ROOT))
    with Server(("127.0.0.1", args.port), handler) as httpd:
        base = f"http://127.0.0.1:{args.port}/{subdir + '/' if subdir else ''}"
        print(f"WEB 12 en {base}  (Ctrl+C para detener)", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    main()
