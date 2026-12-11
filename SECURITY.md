# Política de Seguridad y Privacidad

Este proyecto educativo opera sin claves ni secretos en el repositorio público de GitHub:

1. **Sin secretos en cliente:** La clave de Gemini (`GEMINI_API_KEY`) vive únicamente cifrada como *Secret* en Cloudflare Workers (`mural-gemini-animator`), detrás de control estricto de `Origin`, tope diario global y límite por IP en `RATE_KV`.
2. **Protección de menores:** El disparador de fotografías (`captureARPhoto` en `js/app.js`) bloquea automáticamente toda captura mientras se muestre un holograma estudiantil en pantalla (`isStudentHologramVisible()`).
3. **Verificación automatizada:** Todo *push* o *pull request* ejecuta `npm test` (`scripts/verify_project.mjs`), que incluye escaneo de patrones de credenciales y validación del bloqueo de privacidad.

## Cómo reportar una vulnerabilidad o solicitar retiro de imagen

No abras un *issue* público con datos sensibles ni credenciales. Comunícate directamente con la dirección o docencia del **Colegio Británico (Santa Cruz de la Sierra, Bolivia)** para atención prioritaria.
