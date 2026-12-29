/**
 * Transformador Fotográfico IA (Gemini Nano Banana 2.1 + Marco Artesanal en JPG HD)
 * v2.22: Exportación directa en JPG HD (0.95), presupuesto de red 55 s frente a Worker 42 s, cancelación AbortSignal y liberación Canvas en iOS.
 * Se comunica únicamente con el proxy seguro en Cloudflare Workers (sin claves en el cliente).
 */
(function () {
  "use strict";

  const WORKER_URL = (typeof window !== "undefined" && typeof window.MURAL_WORKER_URL === "string" && window.MURAL_WORKER_URL.trim())
    ? window.MURAL_WORKER_URL.trim()
    : "https://mural-gemini-animator.colegio-britanico-ar.workers.dev/animate";

  const STYLES = Object.freeze({
    mural: {
      id: "mural",
      label: "Mural Cruceño",
      desc: "Pintura vibrante con flores de tajibo y luz tropical",
    },
    leyenda: {
      id: "leyenda",
      label: "Leyenda Mágica",
      desc: "Escena encantada con bruma esmeralda y luciérnagas doradas",
    },
    pixar: {
      id: "pixar",
      label: "Animación 3D Pixar",
      desc: "Estilo cinematográfico 3D estilizado con iluminación cálida",
    },
  });

  function releaseCanvas(canvas) {
    if (!canvas) return;
    canvas.width = 0;
    canvas.height = 0;
  }

  function encodeImagePayload(sourceCanvas, maxDim = 1600) {
    const srcW = sourceCanvas.width || 720;
    const srcH = sourceCanvas.height || 720;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(128, Math.round(srcW * scale));
    const dstH = Math.max(128, Math.round(srcH * scale));

    const tmp = document.createElement("canvas");
    tmp.width = dstW;
    tmp.height = dstH;
    try {
      const ctx = tmp.getContext("2d");
      if (!ctx) {
        throw new Error("No se pudo inicializar el lienzo 2D para codificar la foto.");
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(sourceCanvas, 0, 0, dstW, dstH);
      const dataUrl = tmp.toDataURL("image/jpeg", 0.94);
      const base64 = dataUrl.split(",")[1] || "";
      return { base64, mimeType: "image/jpeg", width: dstW, height: dstH };
    } finally {
      releaseCanvas(tmp);
    }
  }

  function loadImageFromBase64(base64, mimeType) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const cleanup = () => {
        img.onload = null;
        img.onerror = null;
      };
      img.onload = () => {
        cleanup();
        resolve(img);
      };
      img.onerror = () => {
        cleanup();
        reject(new Error("No se pudo decodificar la imagen generada."));
      };
      img.src = `data:${mimeType || "image/png"};base64,${base64}`;
    });
  }

  async function requestStyledImage(sourceCanvas, styleId, title = "", externalSignal = null) {
    if (!STYLES[styleId]) throw new Error("Estilo de imagen no reconocido.");
    if (externalSignal && externalSignal.aborted) {
      const abortErr = new Error("Transformación cancelada.");
      abortErr.name = "AbortError";
      abortErr.isCancelled = true;
      throw abortErr;
    }

    const payload = encodeImagePayload(sourceCanvas, 1600);
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 55000);

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const resp = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          style: styleId,
          mimeType: payload.mimeType,
          imageBase64: payload.base64,
          width: payload.width,
          height: payload.height,
          title,
        }),
      });
      const json = await resp.json().catch(() => null);
      if (!resp.ok || !json || !json.ok || !json.imageBase64) {
        const msg = (json && json.error) || `Error del servicio (${resp.status})`;
        throw new Error(msg);
      }
      const img = await loadImageFromBase64(json.imageBase64, json.mimeType);
      return { image: img, model: json.model || "gemini-nano-banana-2.1", styleId };
    } catch (err) {
      if (err && err.name === "AbortError") {
        if (externalSignal && externalSignal.aborted && !timedOut) {
          const cancelErr = new Error("Transformación cancelada.");
          cancelErr.name = "AbortError";
          cancelErr.isCancelled = true;
          throw cancelErr;
        }
        throw new Error("Tiempo de espera agotado al generar con Gemini. Intenta nuevamente.");
      }
      throw err;
    } finally {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    }
  }

  function drawCoverImage(ctx, img, w, h) {
    const iw = img.naturalWidth || img.width || w;
    const ih = img.naturalHeight || img.height || h;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  }

  /**
   * Compone la imagen transformada por IA a resolución HD con el marco artesanal
   * opcional y devuelve un Blob JPG nítido (sin degradación GIF), liberando el canvas temporal.
   */
  function renderStyledJpg({ sourceCanvas, styledImage, drawFrameFn }) {
    return new Promise((resolve, reject) => {
      const baseW = (sourceCanvas && sourceCanvas.width) || styledImage.naturalWidth || 1080;
      const baseH = (sourceCanvas && sourceCanvas.height) || styledImage.naturalHeight || 1440;
      const imgMax = Math.max(styledImage.naturalWidth || baseW, styledImage.naturalHeight || baseH);
      const targetMax = Math.max(baseW, baseH, Math.min(1600, imgMax));
      const scale = targetMax / Math.max(1, Math.max(baseW, baseH));
      const outW = Math.max(480, Math.round(baseW * scale));
      const outH = Math.max(480, Math.round(baseH * scale));

      const outCanvas = document.createElement("canvas");
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext("2d");
      if (!ctx) {
        releaseCanvas(outCanvas);
        reject(new Error("No se pudo inicializar el lienzo HD."));
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      drawCoverImage(ctx, styledImage, outW, outH);

      if (typeof drawFrameFn === "function") {
        drawFrameFn(ctx, outW, outH);
      }

      outCanvas.toBlob(
        (blob) => {
          releaseCanvas(outCanvas);
          if (!blob) {
            reject(new Error("No se pudo exportar la imagen JPG."));
            return;
          }
          resolve({ blob, mimeType: "image/jpeg", ext: "jpg", width: outW, height: outH });
        },
        "image/jpeg",
        0.95
      );
    });
  }

  window.MURAL_PHOTO_ANIMATOR = {
    STYLES,
    requestStyledImage,
    renderStyledJpg,
  };
})();
