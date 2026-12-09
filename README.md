# Mural AR — Leyendas de Santa Cruz (Colegio Británico)

Aplicación web de **Realidad Aumentada por Reconocimiento de Imágenes (Image Tracking)** 100% gratuita y open source, construida con **HTML5, CSS3, Vanilla JavaScript, A-Frame 1.5.0, Three.js y MindAR 1.2.5**.

> **Estado:** **Lista para usar (v2.4).** Incluye `assets/targets.mind` compilado con **8 obras reales del mural**, **9 personajes 3D animados en tiempo real** (`js/ar-characters-3d.js`), Estudio Foto/Selfie 3D con arrastre táctil, marco artesanal del Oriente boliviano, **8 videos AR** (`assets/videos/target_0.mp4` .. `target_7.mp4`), galería visual de **21 obras** en `assets/galeria/`, museo cultural y contador global de accesos.

---

## Características Principales (v2.4)

- **Personajes 3D que cobran vida (`ar-character-3d`):**
  - **En el Mural:** Al enfocar cualquiera de las 8 zonas compiladas, el personaje correspondiente (**El Carretón Fantasma**, **La Viudita**, **El Jichi**, **El Duende**, **El Guajojó**, **Angelito Chiquitano**, **Tajibo Dorado** o **Patujú y Saó**) emerge en 3D frente a la pintura con iluminación, partículas y placa artesanal, con botón para alternar al **Video Estudiantil**.
  - **En Modo Foto / Selfie 3D (`#companion-btn` / `#companion-dock`):** Invoca a cualquiera de los **9 personajes 3D** (incluyendo al **Abuelo Chiquitano**) junto a ti (con activación automática al girar a cámara selfie), arrástralo con un dedo, ajusta su tamaño o rótalo 360° para posar en tu foto o selfie.
- **Marco Artesanal del Oriente Boliviano:** Madera tallada de tajibo/urundel, ribete terracota, guarda tejida chiquitana/guaraní, 4 esquineros con **Cruz Potenzada cruceña**, cinta **Verde-Blanco-Verde** y **Flor de Patujú** en la cartela.
- **Tarjeta Cultural en Vivo (`#live-info-card`) y Museo de las 21 Obras (`#story-drawer`):** Filtros por categorías (**Todas (21)**, **Leyendas (9)**, **Monumentos (3)**, **Símbolos y Tradición (6)** y **Flora y Fauna (3)**) con fotografía HD y significado simbólico (`¿Qué representa esta imagen?`).
- **Contador Global de Accesos (`#visit-pill`):** Registra visitas en tiempo real mediante API JSON gratuita (Abacus + respaldo CountAPI + almacenamiento local offline).
- **Cámara Dual y Fotografía Conmemorativa:** Alternancia real entre cámara trasera y frontal (`selfie-mirror`), render síncrono WebGL para captura fiable en móviles y botón nativo para compartir (`navigator.share`).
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
- `js/ar-characters-3d.js`: Motor procedural Three.js/A-Frame con los 9 personajes 3D animados del Oriente boliviano.
- `js/app.js`: Shaders (`chromakey`), placas 3D (`ar-plaque`), cambio de cámara trasera/selfie, Estudio Selfie 3D, contador de accesos y marco artesanal Canvas.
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
