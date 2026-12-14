# Guía de Contribución

¡Gracias por colaborar con el proyecto **Mural AR — Leyendas de Santa Cruz**!

## Flujo de desarrollo

1. Trabaja en una rama dedicada a partir de `main`.
2. Mantén el proyecto **100% libre de compilación obligatoria y sin dependencias externas de pago**.
3. Respeta la modularidad actual en `js/`:
   - `leyendas-data.js`: catálogo cultural de las 21 obras (`targetIndex: 0..20`).
   - `ar-components.js`: parche `preserveDrawingBuffer`, shader GLSL (`stacked-alpha`), partículas (`mural-aura`), proyector (`holo-projector`) y placas (`ar-plaque`).
   - `ar-characters-3d.js`: deformación 2.5D de los 22 recortes reales del mural (`assets/personajes_webp/`).
   - `frame-renderer.js`: marco conmemorativo Canvas 2D y escudo del Colegio Británico.
   - `photo-animator.js`: comunicación con el proxy seguro Cloudflare Worker y exportación JPG HD (`0.95`).
   - `app.js`: ciclo de vida MindAR, cambio de cámara, Estudio Selfie y bloqueo de privacidad.
4. Antes de abrir un Pull Request, ejecuta:
   ```bash
   npm test
   ```
5. Si modificas `index.html`, `css/styles.css` o `js/*.js`, actualiza el parámetro `?v=` de caché en `index.html`.
