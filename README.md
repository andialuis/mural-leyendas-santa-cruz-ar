# Mural AR — Leyendas de Santa Cruz (Colegio Británico)

[![CI Calidad WebAR](https://github.com/andialuis/mural-leyendas-santa-cruz-ar/actions/workflows/ci.yml/badge.svg)](https://github.com/andialuis/mural-leyendas-santa-cruz-ar/actions/workflows/ci.yml)
[![Licencia Código: MIT](https://img.shields.io/badge/Código-MIT-059669.svg)](LICENSE)

Aplicación web de **Realidad Aumentada por Reconocimiento de Imágenes (*Image Tracking*)** 100 % gratuita y open source, construida con **HTML5, CSS3, Vanilla JavaScript, A-Frame 1.5.0, Three.js y MindAR 1.2.5** para el mural exterior del **Colegio Británico** (Santa Cruz de la Sierra, Bolivia).

> **Estado:** **Producción verificada (`v2.22`).** Reconoce las **21 obras reales del mural (`targetIndex: 0..20`)**, anima **22 recortes reales en relieve 2.5D** cargados bajo demanda en **WebP transparente** (compatible con iOS Safari, Android Chrome y escritorio, con respaldo PNG), incluye **Service Worker PWA offline (`sw.js`) con estrategia Cache-First sin re-descargas en 4G**, **gestos multitáctiles (*pinch-to-zoom*, giro a dos dedos, re-anclaje suave y doble toque)**, **salto directo «Posar en 3D con esta obra» desde el Museo con Estudio Virtual 3D incluso sin cámara**, **linterna nocturna inteligente (`#torch-btn`)**, cabecera móvil de 2 filas sin colisiones desde `320 px`, proyecta **7 presentaciones estudiantiles en holograma con teletransporte** (`RVM ResNet50` + audio normalizado a `-14 LUFS`), aplica **bloqueo automático de captura fotográfica** mientras hay hologramas de estudiantes en pantalla (protección Ley N.º 548), incorpora `Content-Security-Policy` (CSP), accesibilidad **WCAG 2.2 AA**, `preserveDrawingBuffer: true` real en WebGL, marco fino con el **Escudo Oficial del Colegio Británico** e integración opcional con **Gemini** en JPG HD (`0.95`) detrás de un proxy **Cloudflare Workers + Durable Objects SQLite** (`v2.22`).

---

## Características Principales (`v2.22`)

- **Reconocimiento AR de las 21 Obras del Mural (`targets.mind` + `ar-character-3d` 2.5D):**
  - Al enfocar cualquiera de las **21 obras pintadas por los estudiantes**, su recorte real emerge del muro en relieve 2.5D con curvatura escultórica, sombra proyectada, chispas doradas y placa artesanal generada bajo demanda en VRAM (`ar-plaque`).
  - **Carga diferida inteligente y WebP universal:** En el arranque se descargan `0` texturas de personajes; cada recorte WebP (`~45 KB`) y su placa HD se cargan únicamente al detectar esa obra o al seleccionarla en el Estudio Selfie (ahorrando `~8,3 MB` de datos móviles en iPhone/Android).
- **7 Hologramas Estudiantiles sin Fondo + Candado de Privacidad (Ley N.º 548):**
  - En las 7 obras con exposición oral (`targetIndex: 0, 2, 4, 5, 6, 7 y 16`), el botón **«Ver Holograma (sin fondo)»** materializa a los estudiantes mediante el shader GLSL `stacked-alpha` con haz de teletransporte y audio limpio (`-14 LUFS`).
  - Mientras un holograma estudiantil está activo, el obturador (`#capture-btn`) se bloquea automáticamente con candado visual y aviso explicativo.
- **Estudio Foto / Selfie 2.5D con Guía de Distancia (`#pose-distance-guide`):**
  - Permite posar con cualquiera de los **22 elementos del mural** en cámara trasera (`1,5–2,0 m`) o frontal/selfie (`~1 m`), con recuadro visual **«Párate aquí»**, arrastre táctil, escala (`-`/`+`), rotación y liberación garantizada de `MediaStream` al alternar cámaras.
- **Marco Artesanal del Oriente Boliviano + Transformación IA en JPG HD (`0.95`):**
  - Moldura esbelta (`~2,2 %`) en madera de tajibo/mara, guarda tejida chiquitana/guaraní, medallones con **Cruz Potenzada**, **Escudo Oficial del Colegio Británico** y **Flor de Patujú**.
  - Tres estilos artísticos opcionales con Gemini (**Mural Cruceño**, **Leyenda Mágica** y **Animación 3D Pixar**) con consentimiento informado previo, cancelación inmediata por `AbortController` y liberación explícita de memoria de `<canvas>` en iOS.
- **Seguridad, Accesibilidad WCAG 2.2 AA y Modo Museo sin Cámara:**
  - Política `Content-Security-Policy` declarativa en `index.html`, `privacidad.html` y `404.html` (con hash SHA-256 exacto), aislamiento modal `inert` para lectores de pantalla, objetivos táctiles `>= 28–44 px`, soporte de `prefers-reduced-motion` y catálogo completo utilizable incluso sin cámara.

---

## Catálogo Completo de las 21 Obras en `targets.mind` (`0..20`)

| `targetIndex` | Panel Mural | Obra del Mural | Categoría | Experiencia AR en Muro |
|---:|---:|---|---|---|
| `0` | 17 | **El Carretón de la Otra Vida** | Leyenda Tradicional | Relieve 2.5D + Holograma estudiantil (Britany Franco y Natasha Suárez) |
| `1` | 15 | **La Viudita** | Leyenda Urbana | Relieve 2.5D (La Viudita; + El Bohemio en Estudio Selfie) |
| `2` | 14 | **El Jichi** | Mito Ecológico | Relieve 2.5D + Holograma estudiantil (José Nicolás) |
| `3` | 13 | **El Duende** | Leyenda Folclórica | Relieve 2.5D (El Duende del Sombrero de Saó) |
| `4` | 16 | **El Guajojó** | Leyenda Chiquitana | Relieve 2.5D + Holograma estudiantil (Brenda Alvarado) |
| `5` | 06 | **El Angelito Chiquitano** | Arte Misional | Relieve 2.5D + Holograma estudiantil (Sara Aranda, Benjamín Suárez y Teo Saucedo) |
| `6` | 01 | **El Tajibo Amarillo** | Flora Emblemática | Relieve 2.5D + Holograma estudiantil (Diana Salinas) |
| `7` | 11 | **Ley del Cruceño: La Hospitalidad** | Identidad Cultural | Relieve 2.5D + Holograma estudiantil (Sara Álvarez y Samantha Torres) |
| `8` | 02 | **Monumento a Cañoto** | Monumento Histórico | Relieve 2.5D (José Manuel Baca «Cañoto», obra de David Paz Ramos) |
| `9` | 03 | **Monumento al Chiriguano** | Monumento Histórico | Relieve 2.5D (Guerrero guaraní, obra de David Paz Ramos) |
| `10` | 04 | **Monumento a la Madre India** | Monumento Histórico | Relieve 2.5D (Maternidad indígena, obra de David Paz Ramos) |
| `11` | 05 | **El Tucán Toco** | Fauna del Oriente | Relieve 2.5D (*Ramphastos toco* con animación de vuelo) |
| `12` | 07 | **Máscaras de los Abuelos Chiquitanos** | Tradición / Folclore | Relieve 2.5D (Danza tradicional chiquitana) |
| `13` | 08 | **La Paraba Azul y Amarilla** | Identidad Institucional | Relieve 2.5D (*Ara ararauna* + emblema Colegio Británico) |
| `14` | 09 | **La Cruz Potenzada** | Símbolo Cruceño | Relieve 2.5D (Emblema heráldico de Santa Cruz) |
| `15` | 10 | **Monumento al Cristo Redentor** | Hito Histórico | Relieve 2.5D (Escultura de Emiliano Luján, 1961) |
| `16` | 12 | **Catedral Basílica Menor de San Lorenzo** | Patrimonio Religioso | Relieve 2.5D + Holograma estudiantil (Lucía Cárdenas) |
| `17` | 18 | **El Mojón con Cara** | Leyenda Costumbrista | Relieve 2.5D (Poste colonial tallado en madera de cuchi) |
| `18` | 19 | **La Flor del Patujú** | Flora Patria | Relieve 2.5D (*Heliconia rostrata*, D.S. N.º 22482) |
| `19` | 20 | **El Toborochi** | Mito Guaraní | Relieve 2.5D (*Ceiba speciosa*, leyenda de Araverá) |
| `20` | 21 | **El Bibosi en Motacú** | Leyenda de la Campiña | Relieve 2.5D (Simbiosis del bibosi y la palmera motacú) |

---

## Arquitectura de Archivos

- `index.html`, `privacidad.html`, `404.html`: Escena WebAR (`21` targets), política de privacidad transparente (4 claves técnicas documentadas) y página 404 portátil para GitHub Pages, servidor local o Vercel.
- `css/styles.css`: Diseño *mobile-first* con fallbacks `vh`/`dvh`, objetivos táctiles WCAG 2.2 AA, `:focus-visible` y modo compacto para pantallas pequeñas.
- `js/leyendas-data.js`: Catálogo cultural e histórico verificado de las 21 obras (`targetIndex: 0..20`).
- `js/ar-components.js`: Parche `preserveDrawingBuffer: true` para A-Frame 1.5.0, shader GLSL `stacked-alpha` con reloj autónomo, `mural-aura`, `holo-projector` y `ar-plaque` con carga diferida.
- `js/ar-characters-3d.js`: Motor 2.5D con carga WebP bajo demanda, respaldo PNG y geometrías compartidas.
- `js/frame-renderer.js`: Renderizador Canvas 2D del marco artesanal fino y Escudo Oficial del Colegio Británico.
- `js/photo-animator.js`: Cliente del proxy Cloudflare Worker con cancelación `AbortSignal` y liberación de memoria Canvas.
- `js/app.js`: Orquestador de cámara dual segura, detección multi-target con token anti-carrera, aislamiento modal `inert`, Estudio Selfie y candado de privacidad.
- `scripts/verify_project.mjs` y `.github/workflows/ci.yml`: Suite CI sin dependencias externas (`npm test`) que valida sintaxis JS/Worker, CSP + SHA-256, `renderer` A-Frame, 0 activos huérfanos, 0 secretos, integridad `.git/` y cláusula Ley N.º 548.

---

## Ejecución Local y Pruebas

### 1. Servidor local en PC (`127.0.0.1:8080`)
Haz doble clic en **`INICIAR_SERVIDOR_LOCAL.bat`** (ejecuta `scripts/dev_server.py` multihilo en `127.0.0.1:8080` con MIME JS/PWA verificado para Service Worker en Windows) o ejecuta:
```bash
python scripts/dev_server.py 8080
```

### 2. Prueba en teléfono móvil por HTTPS
```bash
npx cloudflared tunnel --url http://localhost:8080
```

### 3. Ejecutar suite de verificación de calidad
```bash
npm test
```

### 4. Generar código QR imprimible
```bash
python generar_qr.py https://andialuis.github.io/mural-leyendas-santa-cruz-ar/
```

---

## Reutilización y adaptación para otras instituciones

¿Quieres usar este motor WebAR para otro mural escolar, museo o exposición patrimonial? Consulta la guía paso a paso en [`ADAPTACION.md`](ADAPTACION.md) *(solo el código tiene licencia MIT; reemplaza los activos multimedia por material propio autorizado)*.

---

## Licencia y Protección de Menores (Ley N.º 548)

El **código fuente de software** de esta aplicación se distribuye bajo licencia **MIT** ([`LICENSE`](LICENSE)). Los **videos y voces de estudiantes**, el **Escudo Oficial del Colegio Británico** y las **fotografías/recortes de las obras artísticas** están **excluidos de la licencia MIT** y mantienen todos sus derechos reservados para uso educativo institucional conforme a la **Ley N.º 548 (Código Niña, Niño y Adolescente de Bolivia)**.
