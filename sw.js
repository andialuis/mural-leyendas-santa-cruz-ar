/**
 * Service Worker PWA — Mural AR Leyendas de Santa Cruz (Colegio Británico) v2.22
 * - Precarga resiliente del núcleo HTML/CSS/JS/iconos para apertura instantánea y Museo Digital offline.
 * - Estrategia Network-First en navegación HTML (recibe despliegues nuevos al instante) con respaldo seguro.
 * - Estrategia Cache-First en activos estáticos versionados/inmutables (targets.mind, vendors, recortes WebP/PNG y galería),
 *   evitando re-descargas silenciosas (~8,5 MB) en datos móviles 4G.
 * - Respuesta HTTP 503 garantizada ante fallos de red sin caché (jamás resuelve undefined en respondWith).
 * - Excluye estrictamente peticiones Range / videos .mp4 (compatibilidad iOS Safari 206 Partial Content) y APIs externas.
 */
"use strict";

const CACHE_NAME = "mural-ar-scz-v2.22b";

const CRITICAL_SHELL = [
  "./",
  "./index.html",
  "./css/styles.css?v=2.22",
  "./js/leyendas-data.js?v=2.22",
  "./js/app.js?v=2.22",
];

const CORE_ASSETS = [
  ...CRITICAL_SHELL,
  "./privacidad.html",
  "./404.html",
  "./manifest.webmanifest?v=2.22",
  "./js/vendor/aframe.min.js?v=1.5.0",
  "./js/vendor/mindar-image-aframe.prod.js?v=1.2.5",
  "./js/ar-components.js?v=2.22",
  "./js/ar-characters-3d.js?v=2.22",
  "./js/frame-renderer.js?v=2.22",
  "./js/photo-animator.js?v=2.22",
  "./assets/escudo-cb.png?v=2.22",
  "./assets/icon-192.png?v=2.22",
  "./assets/icon-512.png?v=2.22",
  "./assets/icon-maskable-192.png?v=2.22",
  "./assets/icon-maskable-512.png?v=2.22",
];

function offlineFallbackResponse(isHtml = false) {
  if (isHtml) {
    return new Response(
      "<!DOCTYPE html><html lang='es'><meta charset='UTF-8'><title>Sin conexión • Mural AR</title><body style='background:#020617;color:#f8fafc;font-family:sans-serif;padding:24px;text-align:center'><h1>Sin conexión a Internet</h1><p>Reconecta tus datos móviles o Wi-Fi para cargar el Mural AR del Colegio Británico.</p></body></html>",
      {
        status: 503,
        statusText: "Service Unavailable",
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }
  return new Response("Offline", {
    status: 503,
    statusText: "Service Unavailable",
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function isCacheFirstAsset(url) {
  if (url.search.includes("v=")) return true;
  const p = url.pathname;
  return (
    p.includes("/js/vendor/") ||
    p.includes("/assets/personajes_webp/") ||
    p.includes("/assets/personajes_png/") ||
    p.includes("/assets/galeria/") ||
    p.endsWith("/targets.mind")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(CRITICAL_SHELL);
        const extras = CORE_ASSETS.filter((u) => !CRITICAL_SHELL.includes(u));
        await Promise.allSettled(
          extras.map(async (assetUrl) => {
            const res = await fetch(assetUrl, { cache: "reload" });
            if (res && res.ok) {
              await cache.put(assetUrl, res);
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return Promise.resolve(true);
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" && req.method !== "HEAD") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Nunca interceptar streams de video o solicitudes HTTP Range (obligatorio para <video> en iOS Safari)
  if (req.headers.has("range") || url.pathname.endsWith(".mp4")) return;

  if (req.method === "HEAD") {
    event.respondWith(
      caches.match(url.href).then((cached) => {
        if (cached) {
          return new Response(null, { status: 200, headers: cached.headers });
        }
        return fetch(req).catch(() => offlineFallbackResponse(false));
      })
    );
    return;
  }

  // 1. Navegación HTML: Network-First con respaldo en caché y respuesta 503 garantizada
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(req, copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(req);
          if (exact) return exact;
          const noQuery = await caches.match(req, { ignoreSearch: true });
          if (noQuery) return noQuery;
          const indexHit = (await caches.match("./index.html")) || (await caches.match("./"));
          return indexHit || offlineFallbackResponse(true);
        })
    );
    return;
  }

  // 2. Activos versionados e inmutables: Cache-First estricto (0 re-descargas en 4G)
  if (isCacheFirstAsset(url)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              const copy = res.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(req, copy))
                .catch(() => {});
            }
            return res;
          })
          .catch(async () => {
            const fallbackHit = await caches.match(req, { ignoreSearch: true });
            return fallbackHit || offlineFallbackResponse(false);
          });
      })
    );
    return;
  }

  // 3. Otros recursos GET del mismo origen sin versión: Network-First con respaldo offline seguro
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(req, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
        return hit || offlineFallbackResponse(false);
      })
  );
});
