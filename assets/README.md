# Carpeta `/assets/` — Recursos Compilados en Producción (`v2.22`)

Todos los activos de esta carpeta están verificados por `npm test` (`scripts/verify_project.mjs`) sin archivos huérfanos:

1. **`targets.mind`**
   - Compilación multi-target de MindAR con las **21 obras reales del mural (`targetIndex: 0..20`)**.
   - Para recompilar desde cero, utiliza el compilador gratuito de MindAR (`https://hiukim.github.io/mind-ar-js-doc/tools/compile`) respetando el orden `targetIndex: 0..20` documentado en `../README.md` y `../js/leyendas-data.js`.

2. **`videos/alpha/target_{0,2,4,5,6,7,16}_alpha.mp4`** *(7 hologramas estudiantiles)*
   - Videos `H.264` *stacked-alpha* (mitad superior RGB + mitad inferior máscara alfa RVM ResNet50, `30 fps`, `+faststart`, audio AAC normalizado a `-14 LUFS`) para las 7 obras con presentación oral estudiantil:
     - `target_0_alpha.mp4`: El Carretón de la Otra Vida
     - `target_2_alpha.mp4`: El Jichi
     - `target_4_alpha.mp4`: El Guajojó
     - `target_5_alpha.mp4`: El Angelito Chiquitano
     - `target_6_alpha.mp4`: El Tajibo Amarillo
     - `target_7_alpha.mp4`: Ley del Cruceño: La Hospitalidad
     - `target_16_alpha.mp4`: Catedral Basílica Menor de San Lorenzo

3. **`personajes_webp/*.webp` y `personajes_png/*.png`** *(22 recortes reales del mural)*
   - Los 22 elementos artísticos extraídos del mural (21 obras + *El Bohemio Trasnochador*), cargados bajo demanda en formato primario WebP transparente (`~1,2 MB` total) con respaldo automático a PNG.

4. **`galeria/01..21.jpg`** *(21 miniaturas HD)*
   - Fotografías optimizadas de cada panel del mural para la tarjeta contextual en vivo y el Museo Digital interactivo.

5. **Identidad institucional, PWA y Open Graph**
   - `escudo-cb.png`: Escudo Oficial del Colegio Británico empleado en la cartela del marco fotográfico.
   - `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`: Íconos PWA institucionales separados por propósito (`any` y `maskable`).
   - `og-invitacion.jpg`: Imagen previa (`1200×630`) para enlaces compartidos en WhatsApp, Facebook y redes sociales.
