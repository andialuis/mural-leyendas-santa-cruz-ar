# Mural AR — Leyendas de Santa Cruz (Colegio Británico)

Aplicación web de **Realidad Aumentada por Reconocimiento de Imágenes (Image Tracking)** 100% gratuita y open source, construida con **HTML5, CSS3, Vanilla JavaScript, A-Frame 1.5.0, Three.js y MindAR 1.2.5**.

> **Estado:** **Lista para usar (v2.3.3).** Incluye `assets/targets.mind` compilado con **8 obras reales del mural**, **8 videos AR optimizados** (`assets/videos/target_0.mp4` .. `target_7.mp4` + `assets/animacion.mp4`), galería visual de **21 obras** en `assets/galeria/`, efectos 3D en vivo, museo cultural con significados, cámara selfie dual y contador global de accesos.

---

## Características Principales (v2.3.3)

- **Image Tracking Multi-Objetivo (8 zonas del mural):** Al enfocar cualquiera de los 8 sectores compilados, aparece una puesta en escena AR con animación de entrada (`easeOutBack`), marco luminoso pulsante, partículas flotantes 3D (`mural-aura`) y una placa flotante renderizada en Canvas HD (`ar-plaque`, compatible con tildes y `ñ`).
- **Tarjeta Cultural en Vivo (`#live-info-card`):** Muestra el título, autores estudiantiles, resumen de **qué representa la obra** y acceso rápido a **"Historia completa"**.
- **Museo Cultural de las 21 Obras (`#story-drawer`):** Catálogo filtrable por categorías (**Todas (21)**, **Leyendas (9)**, **Monumentos (3)**, **Símbolos y Tradición (6)** y **Flora y Fauna (3)**) con fotografía HD, personajes, significado simbólico (`¿Qué representa esta imagen?`) e historia completa.
- **Contador Global de Accesos (`#visit-pill`):** Registra y muestra las visitas al mural en tiempo real mediante API JSON gratuita (Abacus + respaldo CountAPI + almacenamiento local si no hay conexión).
- **Cámara Dual y Fotografía Conmemorativa:** Alternancia real entre cámara trasera y frontal (con espejo `.selfie-mirror` para selfies) y captura en Canvas HD combinando cámara + capa WebGL 3D + marco conmemorativo del Colegio Británico, con descarga directa y botón nativo para compartir (`navigator.share`).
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
- `js/app.js`: Shaders (`chromakey`), componentes 3D (`mural-aura`, `ar-plaque`), cambio de cámara trasera/selfie, contador de accesos y compositor de fotografía Canvas.
- `assets/`: `targets.mind`, `animacion.mp4`, `videos/target_0..7.mp4`, `galeria/01..21.jpg` y `targets_referencia/`.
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
