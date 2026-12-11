# Mural AR — Leyendas de Santa Cruz (Colegio Británico)

Aplicación web de **Realidad Aumentada por Reconocimiento de Imágenes (Image Tracking)** 100% gratuita y open source, construida con **HTML5, CSS3, Vanilla JavaScript, A-Frame 1.5.0, Three.js y MindAR 1.2.5**.

> **Estado:** **Lista para usar (v2.13).** Incluye la animación IA de fotos en 3 estilos (**Mural Cruceño**, **Leyenda Mágica** y **Holograma 3D**) con **Gemini Nano Banana 2.1** detrás de un **Cloudflare Worker proxy** protegido (origen obligatorio, límite de 6 animaciones por IP cada 10 minutos y tope diario global, ambos configurables), **aviso de privacidad antes del primer envío de una foto** y página [`privacidad.html`](privacidad.html). Incluye `assets/targets.mind` compilado con **8 obras reales del mural**, **15 personajes reales en relieve 2.5D** cargados en **WebP transparente** (`assets/personajes_webp/*.webp` con respaldo PNG), **6 presentaciones estudiantiles en holograma con teletransporte** (`assets/videos/alpha/target_*_alpha.mp4`), scripts locales (`js/vendor/`), portada Open Graph (`assets/og-cover.jpg`) y `manifest.webmanifest`.

---

## Características Principales (v2.13)

- **Personajes Reales del Mural que Cobran Vida (`ar-character-3d`, Relieve 2.5D):**
  - **En el Mural:** Al enfocar cualquiera de las 8 zonas compiladas, el recorte PNG real pintado por los estudiantes (**El Carretón**, **La Viudita**, **El Jichi**, **El Duende**, **El Guajojó**, **Angelito Chiquitano**, **Tajibo Amarillo** o **Flor de Patujú**) emerge frente a la pintura con curvatura escultórica 2.5D, sombra sobre la pared, deformación orgánica, chispas y placa artesanal.
  - **Estudiantes en Holograma con Teletransporte (RVM ResNet50 + Audio Limpio + Alerta de Audio):** Pulsa **«Ver Holograma (sin fondo)»** para materializar a los estudiantes del Colegio Británico con un haz de teletransporte ascendente, líneas holográficas sutiles y anillo proyector en la base (recorte ResNet50, entradas/salidas recortadas, audio normalizado a `-14 LUFS`, e indicador táctil **«Audio en silencio · Toca para escuchar a los estudiantes»**).
  - **En Modo Foto / Selfie (`#companion-btn` / `#companion-dock`):** Invoca cualquiera de los **15 personajes reales del mural** (incluyendo **Abuelo Chiquitano**, **El Bohemio**, **Mojón con Cara**, **El Toborochi**, **El Chiriguano**, **El Cañoto** y **La Madre India**) junto a ti (autoactivado al pasar a cámara selfie), arrástralo con un dedo, ajusta su tamaño o rótalo para tu foto o selfie.
- **Marco Artesanal del Oriente Boliviano (refinado en v2.13):** Moldura de madera de tajibo/mara más fina (deja más espacio a la foto), filetes dorados y esmeralda, guarda tejida chiquitana/guaraní con hilos dorados, filigranas con brotes de tajibo en las 4 esquinas interiores, 4 medallones en relieve con **Cruz Potenzada cruceña**, y una cartela esbelta con cinta **Verde-Blanco-Verde** y **Flor de Patujú** botánica de 5 brácteas.
- **Interfaz compacta en pantallas pequeñas (v2.13):** En móviles de ≤400 px de ancho o ≤700 px de alto la tarjeta de la obra, el selector de personajes y el botón de captura se reducen; en el modo selfie se oculta la tarjeta de la obra. En 320×568 el espacio libre para ver la cámara pasó del 37 % al 60 % (con obra detectada) y del 19 % al 62 % (modo selfie).
- **Tarjeta Cultural en Vivo (`#live-info-card`) y Museo de las 21 Obras (`#story-drawer`):** Filtros por categorías (**Todas (21)**, **Leyendas (9)**, **Monumentos (3)**, **Símbolos y Tradición (6)** y **Flora y Fauna (3)**) con fotografía HD y significado simbólico (`¿Qué representa esta imagen?`).
- **Contador Global de Accesos (`#visit-pill`):** Registra una visita por sesión mediante Abacus API JSON gratuita con almacenamiento local offline (sin mezclar servicios ni inflar recargas).
- **Cámara Dual, Fotografía y Animación IA en 3 Estilos:** Alternancia real entre cámara trasera y frontal (`selfie-mirror`), render síncrono WebGL, exportación rápida en JPEG (`0.92`) y estudio **Animar foto con IA Gemini** (`js/photo-animator.js` + Worker proxy `mural-gemini-animator.colegio-britanico-ar.workers.dev`) para convertir la foto en **Mural Cruceño**, **Leyenda Mágica** o **Holograma 3D** con descarga/compartición en video (`MP4`/`WebM`) o `GIF` (`navigator.share`).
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

- `index.html`: Escena A-Frame + MindAR (8 entidades `.mural-target`), HUD táctil, visor en vivo y museo cultural.
- `css/styles.css`: Diseño móvil *glassmorphism*, retícula de escaneo, barras de ecualización y chips de categoría.
- `js/leyendas-data.js`: Base cultural de las 21 obras del mural (significados, historias, autores, categorías y rutas multimedia).
- `js/ar-characters-3d.js`: Motor 2.5D Three.js/A-Frame que carga los 15 recortes PNG reales del mural (`assets/personajes_png/`) y los anima en relieve con sombra y partículas.
- `js/app.js`: Shaders GLSL (`stacked-alpha` para video estudiantil sin fondo y `chromakey`), placas 3D (`ar-plaque`), cambio de cámara trasera/selfie, Estudio Selfie, contador de accesos y marco artesanal Canvas.
- `assets/`: `targets.mind`, `animacion.mp4`, `personajes_png/` (15 PNG reales del mural), `videos/alpha/` (6 MP4 stacked-alpha sin fondo), `videos/target_0..7.mp4`, `galeria/01..21.jpg` y `targets_referencia/`.
- `generar_qr.py` e `INICIAR_SERVIDOR_LOCAL.bat`: Utilidades para pruebas locales y generación de QR imprimible.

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
