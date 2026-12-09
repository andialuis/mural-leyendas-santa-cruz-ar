# Carpeta `/assets/` — Recursos Ya Compilados y Listos

Esta carpeta **ya viene lista para funcionar** sin pasos previos obligatorios:

1. **`targets.mind`** *(Ya incluido — 5.01 MB)*
   - Compilado real con **8 obras del mural** en el siguiente orden (`targetIndex`):
     - `0`: El Carretón de la Otra Vida
     - `1`: La Viudita
     - `2`: El Jichi
     - `3`: El Duende
     - `4`: El Guajojó
     - `5`: El Angelito Chiquitano
     - `6`: El Tajibo Amarillo
     - `7`: Ley del Cruceño: La Hospitalidad
   - Si deseas agregar más obras o recompilar desde cero, usa el compilador gratuito de MindAR (`https://hiukim.github.io/mind-ar-js-doc/tools/compile`) con las fotos de `targets_referencia/` o `../01_MATERIAL_REORDENADO/02_FOTOS_OBRAS_MURAL/_MEJORADAS_HD/`.

2. **`animacion.mp4` y `videos/target_0.mp4` .. `target_7.mp4`** *(Ya incluidos)*
   - Videos optimizados para carga rápida móvil (`H.264`, `yuv420p`, `30 fps`, `+faststart`, audio AAC) correspondientes a cada una de las 8 obras detectadas.

3. **`targets_referencia/`** *(Ya incluido)*
   - Imágenes limpias de las 8 obras compiladas: puedes abrirlas en pantalla para probar la detección AR con tu celular desde tu escritorio antes de ir al mural físico.

4. **`modelo.glb`** *(Opcional — Alternativa 3D)*
   - Si prefieres proyectar un modelo 3D glTF binario sobre alguna obra, colócalo aquí y descomenta `<a-gltf-model>` en `index.html`.
