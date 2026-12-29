# Guía de Adaptación para Otros Colegios, Museos o Ciudades

El **motor de software WebAR** de este proyecto (`js/`, `css/`, `index.html`, `sw.js`, `scripts/`) tiene licencia **MIT** y puede reutilizarse para dar vida con Realidad Aumentada a cualquier mural escolar, exposición cultural o galería patrimonial.

> [!IMPORTANT]
> **Exclusión obligatoria (Ley N.º 548 — Bolivia):**  
> Los **videos y voces de estudiantes** (`assets/videos/alpha/*.mp4`), el **Escudo Oficial del Colegio Británico** (`assets/escudo-cb.png`) y las **fotografías/recortes de las obras** (`assets/galeria/`, `assets/personajes_png/`, `assets/personajes_webp/`, `assets/targets.mind`, `assets/og-invitacion.jpg`) **NO** están bajo licencia MIT. Al adaptar este proyecto para otra institución, reemplázalos íntegramente por material propio autorizado.

## Pasos para reutilizar el motor en tu proyecto

1. **Prepara tus imágenes y compila `assets/targets.mind`:**
   - Reúne las fotografías frontales de tus obras (formato JPG optimizado en `assets/galeria/`).
   - Compila el archivo `assets/targets.mind` usando el compilador oficial de **MindAR Image Tracking** (manteniendo el orden de `targetIndex: 0..N-1`).
2. **Actualiza el catálogo cultural (`js/leyendas-data.js`):**
   - Sustituye los títulos, descripciones, categorías y autores de cada entrada conservando la correspondencia exacta con cada `targetIndex` de tu `targets.mind`.
   - Reemplaza los recortes en `assets/personajes_webp/` y `assets/personajes_png/` y los íconos institucionales (`assets/icon-*.png`, `assets/escudo-cb.png`).
3. **Configura tu propio endpoint de transformación IA (opcional):**
   - `js/photo-animator.js` acepta una URL personalizada en tiempo de ejecución sin editar el módulo: define `window.MURAL_WORKER_URL = "https://tu-worker.workers.dev/animate";` antes de cargar `photo-animator.js` (o reemplaza el valor por defecto en `WORKER_URL`).
   - Recuerda nunca exponer claves de Gemini/Vertex AI en el cliente; usa siempre un proxy serverless.
4. **Actualiza metadatos y rutas de despliegue:**
   - Ajusta `manifest.webmanifest`, `robots.txt`, `sitemap.xml` y `sw.js` con tu propia URL de GitHub Pages o dominio.
5. **Ejecuta la suite de calidad antes de publicar:**
   ```bash
   npm test
   ```
   Valida sintaxis JS, integridad de CSP/SHA-256, `manifest.webmanifest`, ausencia de activos huérfanos y escaneo básico de secretos.
