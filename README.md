# Mural AR — Leyendas de Santa Cruz (Colegio Británico)

[![CI Calidad WebAR](https://github.com/andialuis/mural-leyendas-santa-cruz-ar/actions/workflows/ci.yml/badge.svg)](https://github.com/andialuis/mural-leyendas-santa-cruz-ar/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-059669.svg)](LICENSE)

Aplicación web de **Realidad Aumentada por Reconocimiento de Imágenes (Image Tracking)** 100% gratuita y open source, construida con **HTML5, CSS3, Vanilla JavaScript, A-Frame 1.5.0, Three.js y MindAR 1.2.5**.

> **Estado:** **Lista para usar (v2.17).** Incluye las **ediciones maestras seleccionadas de las 19 tomas estudiantiles** (cortes limpios sin bloopers ni pausas vacías, empalme con nombres en Angelito y cierre grupal en Hospitalidad, corte maestro 32s en El Jichi, reemplazo de Toma Alterna 1 más estable en El Guajojó y combinación limpia de Britany + Natasha en El Carretón, además de estabilización de arranque en frío y caché-busting `?v=2.17`), transformación IA de fotos en 3 estilos (**Mural Cruceño**, **Leyenda Mágica** y **Animación 3D Pixar**) exportada directamente en **JPG de alta resolución** (`0.95`, sin compresión GIF) con **Gemini Nano Banana 2.1** detrás de un **Cloudflare Worker proxy** protegido, **bloqueo automático de captura mientras se muestran hologramas de estudiantes**, **aviso de privacidad antes del primer envío** y página [`privacidad.html`](privacidad.html). Incluye `assets/targets.mind` compilado con **las 21 obras reales del mural**, **22 recortes reales en relieve 2.5D** cargados en **WebP transparente** (`assets/personajes_webp/*.webp` con respaldo PNG), **7 presentaciones estudiantiles en holograma** (`assets/videos/alpha/target_{0,2,4,5,6,7,16}_alpha.mp4`), marco fino con el **Escudo Oficial del Colegio Británico** (`assets/escudo-cb.png`), scripts locales (`js/vendor/`), integración CI con GitHub Actions, [`404.html`](404.html), [`robots.txt`](robots.txt), [`sitemap.xml`](sitemap.xml) y `manifest.webmanifest`.

---

## Características Principales (v2.14)

- **Las 21 Obras del Mural Cobran Vida en AR (`targets.mind` + `ar-character-3d`, Relieve 2.5D):**
  - **En el Mural:** Al enfocar cualquiera de las **21 obras pintadas por los estudiantes** (leyendas, monumentos históricos como **Cañoto**, **Chiriguano**, **Madre India**, **Cristo Redentor**, **Catedral de San Lorenzo**, **Cruz Potenzada**, **Paraba Azul**, **Tucán Toco**, **Tajibo**, **Patujú**, **Bibosi**, etc.), su recorte real emerge en relieve 2.5D frente a la pared con curvatura escultórica, sombra proyectada, chispas doradas y placa artesanal.
  - **Estudiantes en Holograma con Teletransporte (RVM ResNet50 + Audio Limpio + Bloqueo de Captura):** En las obras con exposición oral (**El Carretón**, **El Jichi**, **El Guajojó**, **El Angelito**, **El Tajibo**, **Hospitalidad** y **Catedral de San Lorenzo**), pulsa **«Ver Holograma (sin fondo)»** para materializar a los estudiantes con haz ascendente de teletransporte, audio normalizado (`-14 LUFS`) e indicador **«Audio en silencio · Toca para escuchar a los estudiantes»**. Por privacidad escolar, **el disparador de fotos se bloquea automáticamente** mientras haya un holograma estudiantil en pantalla.
  - **En Modo Foto / Selfie con Guía de Distancia (`#pose-distance-guide`):** Invoca cualquiera de los **22 elementos reales del mural** con escala equilibrada junto a la persona, recuadro visual de ubicación (**«Párate aquí»**) e indicador de distancia ideal (`1.5–2.0 m` en cámara trasera o `~1 m` en selfie), además de arrastre táctil, zoom (`-`/`+`) y rotación.
- **Marco Fino del Oriente Boliviano con Escudo del Colegio Británico (v2.14):** Moldura esbelta de madera tallada (`~2.2%`) que prioriza la fotografía, guarda chiquitana/guaraní, 4 medallones con **Cruz Potenzada**, **Escudo Oficial del Colegio Británico** en medalla luminosa dentro de la cartela inferior, cinta **Verde-Blanco-Verde** y **Flor de Patujú**.
- **Estilos Artísticos IA en JPG HD (v2.14):** Exporta tanto la foto original con marco como los 3 estilos Gemini (**Mural Cruceño**, **Leyenda Mágica** y **Animación 3D Pixar**) directamente en **JPG de alta calidad (`0.95`)** via `js/photo-animator.js` y el Worker `mural-gemini-animator.colegio-britanico-ar.workers.dev`.
- **Interfaz compacta en pantallas pequeñas:** En móviles ≤400 px de ancho o ≤700 px de alto la UI se compacta dejando 60–74% de visor libre.
- **Tarjeta Cultural en Vivo (`#live-info-card`) y Museo de las 21 Obras (`#story-drawer`):** Filtros por categorías (**Todas (21)**, **Leyendas (9)**, **Monumentos (3)**, **Símbolos y Tradición (6)** y **Flora y Fauna (3)**) con fotografía HD y significado simbólico (`¿Qué representa esta imagen?`).
- **Contador Global de Accesos (`#visit-pill`):** Registra una visita por sesión mediante Abacus API JSON con respaldo local offline.
- **Modo Museo sin Cámara / Fallback:** Si el usuario deniega el permiso de cámara o abre la web en un entorno sin cámara, la experiencia sigue 100% utilizable desde el catálogo interactivo.

---

## Obras Reconocidas Automáticamente en `targets.mind`

| `targetIndex` | Obra del Mural | Contenido AR Reproducido |
|---|---|---|
| `0` | El Carretón de la Otra Vida | Presentación estudiantil (Britany Franco y Natasha Suárez) |
| `1` | La Viudita | Animación artística de La Viudita |
| `2` | El Jichi | Presentación estudiantil (José Nicolás) |
| `3` | El Duende | Animación artística de El Duende |
| `4` | El Guajojó | Presentación estudiantil (Brenda Alvarado) |
| `5` | El Angelito Chiquitano | Presentación estudiantil (Sara Aranda, Benjamín Suárez y Teo Saucedo) |
| `6` | El Tajibo Amarillo | Presentación estudiantil (Diana Salinas) |
| `7` | Ley del Cruceño: La Hospitalidad | Presentación estudiantil (Sara Álvarez y Samantha Torres) |

---

## Estructura del Proyecto

- `index.html`, `404.html`, `privacidad.html`: Escena A-Frame + MindAR (`21` entidades `.mural-target`), página de error 404 para GitHub Pages y política de privacidad.
- `css/styles.css`: Diseño móvil *glassmorphism*, retícula de escaneo, guía `#pose-distance-guide`, modo compacto para pantallas pequeñas y modal JPG HD.
- `js/leyendas-data.js`: Base cultural de las 21 obras (`targetIndex: 0..20`, significados, historias, autores y rutas).
- `js/ar-components.js`: Componentes Three.js/A-Frame (`mural-aura` con textura compartida, `holo-projector`, `ar-plaque`) y shaders GLSL (`stacked-alpha`, `chromakey`).
- `js/ar-characters-3d.js`: Motor 2.5D que carga los 22 recortes reales del mural (`assets/personajes_webp/` con respaldo `personajes_png/`).
- `js/frame-renderer.js`: Renderizador Canvas 2D del marco fino del Oriente Boliviano y el Escudo Oficial del Colegio Británico.
- `js/photo-animator.js`: Cliente del proxy seguro Cloudflare Worker y exportador JPG HD (`0.95`).
- `js/app.js`: Orquestador de cámara dual, detección MindAR, Estudio Selfie (`1.5–2.0 m`), contador de accesos y candado de privacidad.
- `scripts/verify_project.mjs` y `.github/workflows/ci.yml`: Suite de verificación automatizada (`npm test`) y CI continuo en GitHub Actions.
- `assets/`: `targets.mind` (21 obras), `escudo-cb.*`, `personajes_png/` y `personajes_webp/` (22 elementos), `videos/alpha/` (7 MP4 sin fondo), `galeria/01..21.jpg` y `targets_referencia/`.
- `generar_qr.py` e `INICIAR_SERVIDOR_LOCAL.bat`: Utilidades para pruebas locales y QR imprimible.

---

## Cómo Probarla Ahora Mismo (en 1 Clic en PC)

1. Haz doble clic en **`INICIAR_SERVIDOR_LOCAL.bat`** (abrirá `http://localhost:8080`).
2. Acepta el permiso de cámara web (o explora el botón **Explorar Museo** sin cámara).
3. Abre en tu celular o imprime cualquiera de las imágenes de **`assets/targets_referencia/`** (por ejemplo `00_El_Carreton_de_la_Otra_Vida.jpg`) y muéstrala frente a la cámara.

---

## Cómo Probarla en Celular por Wi-Fi (HTTPS Obligatorio)

Los navegadores móviles (`iOS Safari` y `Android Chrome`) exigen HTTPS para acceder a la cámara:
1. Ejecuta `INICIAR_SERVIDOR_LOCAL.bat` (puerto `8080`).
2. En otra terminal ejecuta:
   ```bash
   npx cloudflared tunnel --url http://localhost:8080
   ```
3. Abre la URL `https://....trycloudflare.com` en tu teléfono y apunta a la pantalla o directamente al mural del colegio.

---

## Despliegue Gratis Definitivo (GitHub Pages o Vercel) y QR

### GitHub Pages
1. Sube todo el contenido de `06_WEB_AR_MURAL/` a un repositorio de GitHub (`main` / raíz).
2. Activa **Settings → Pages → Deploy from branch (`main` / `/ (root)`)**.
3. Abre la URL HTTPS generada (por ejemplo `https://andialuis.github.io/mural-leyendas-santa-cruz-ar/`).

### Vercel
1. Ejecuta `npx vercel --prod` dentro de `06_WEB_AR_MURAL/` o importa el repositorio en [vercel.com](https://vercel.com).

### Generar el Código QR para el Mural
Ejecuta en esta carpeta pasando tu URL publicada:
```bash
python generar_qr.py https://tu-url-publicada.github.io/mural-leyendas-santa-cruz-ar/
```
Se generará `QR_Mural_AR.png` en alta resolución listo para imprimir y colocar junto al mural.
