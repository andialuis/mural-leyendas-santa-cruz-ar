#!/usr/bin/env python3
"""
Servidor HTTP local multihilo con tipos MIME explícitos para desarrollo WebAR y Service Worker (v2.20).
Evita el bug de Windows donde HKEY_CLASSES_ROOT\\.js asigna Content-Type 'text/plain' y bloquea sw.js,
y escucha exclusivamente en 127.0.0.1 por seguridad en redes Wi-Fi compartidas.
"""
import http.server
import os
import socketserver
import sys

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


class MuralARRequestHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".webmanifest": "application/manifest+json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".mp4": "video/mp4",
        ".wasm": "application/wasm",
        ".mind": "application/octet-stream",
    }

    def __init__(self, *args, **kwargs):
        try:
            super().__init__(*args, directory=ROOT_DIR, **kwargs)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass


class ThreadingLocalServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    host = "127.0.0.1"
    with ThreadingLocalServer((host, port), MuralARRequestHandler) as httpd:
        print(f"Servidor Mural AR v2.20 activo en http://{host}:{port}/ (MIME JS/PWA verificado)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")


if __name__ == "__main__":
    main()
