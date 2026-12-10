/**
 * Animador IA de Recuerdos del Mural AR (Gemini Nano Banana 2.1 + Canvas 2D + Video/GIF)
 * Se comunica únicamente con el proxy seguro en Cloudflare Workers (sin claves en el cliente).
 */
(function () {
  "use strict";

  const WORKER_URL = "https://mural-gemini-animator.colegio-britanico-ar.workers.dev/animate";
  const LOOP_MS = 3200;

  const STYLES = {
    mural: {
      id: "mural",
      label: "Mural Cruceño",
      desc: "Pintura viva con pétalos de tajibo y luz tropical",
    },
    leyenda: {
      id: "leyenda",
      label: "Leyenda Mágica",
      desc: "Ilustración nocturna con bruma y luciérnagas doradas",
    },
    holograma: {
      id: "holograma",
      label: "Holograma 3D",
      desc: "Proyección futurista con haz escáner y destellos cian",
    },
  };

  function encodeImagePayload(sourceCanvas, maxDim = 768) {
    const srcW = sourceCanvas.width || 640;
    const srcH = sourceCanvas.height || 640;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(128, Math.round(srcW * scale));
    const dstH = Math.max(128, Math.round(srcH * scale));

    const tmp = document.createElement("canvas");
    tmp.width = dstW;
    tmp.height = dstH;
    const ctx = tmp.getContext("2d");
    ctx.drawImage(sourceCanvas, 0, 0, dstW, dstH);

    const dataUrl = tmp.toDataURL("image/jpeg", 0.86);
    const base64 = dataUrl.split(",")[1] || "";
    return { base64, mimeType: "image/jpeg", width: dstW, height: dstH };
  }

  function loadImageFromBase64(base64, mimeType) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("No se pudo decodificar la imagen generada."));
      img.src = `data:${mimeType || "image/png"};base64,${base64}`;
    });
  }

  async function requestStyledImage(sourceCanvas, styleId, title = "") {
    if (!STYLES[styleId]) throw new Error("Estilo de animación no reconocido.");
    const payload = encodeImagePayload(sourceCanvas, 768);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 50000);

    try {
      const resp = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          style: styleId,
          mimeType: payload.mimeType,
          imageBase64: payload.base64,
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
        throw new Error("Tiempo de espera agotado al generar con Gemini. Intenta nuevamente.");
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  function drawCoverImage(ctx, img, w, h, zoom = 1, panX = 0, panY = 0) {
    const iw = img.naturalWidth || img.width || w;
    const ih = img.naturalHeight || img.height || h;
    const baseScale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * baseScale;
    const dh = ih * baseScale;
    const dx = (w - dw) * 0.5 + panX;
    const dy = (h - dh) * 0.5 + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function renderStyleFrame(ctx, img, styleId, w, h, tLoop, drawFrameFn) {
    const tau = Math.PI * 2;
    const phase = tLoop * tau;
    ctx.clearRect(0, 0, w, h);

    if (styleId === "mural") {
      const zoom = 1.015 + 0.022 * (0.5 - 0.5 * Math.cos(phase));
      const panX = Math.sin(phase) * w * 0.008;
      const panY = Math.cos(phase) * h * 0.006;
      drawCoverImage(ctx, img, w, h, zoom, panX, panY);

      // Barrido cálido de sol cruceño
      ctx.save();
      const sweepX = ((tLoop * 1.4) % 1.4 - 0.2) * w;
      const sun = ctx.createLinearGradient(sweepX - w * 0.28, 0, sweepX + w * 0.28, h);
      sun.addColorStop(0, "rgba(251, 191, 36, 0)");
      sun.addColorStop(0.5, "rgba(254, 240, 138, 0.14)");
      sun.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Pétalos de tajibo amarillo y patujú rojo-esmeralda flotando en bucle perfecto
      const colors = ["#fbbf24", "#fde047", "#34d399", "#f97316", "#facc15"];
      for (let i = 0; i < 20; i++) {
        const speed = 1 + (i % 2);
        const prog = (tLoop * speed + i * 0.137) % 1;
        const px = ((i * 0.173 + 0.08) % 0.92 + 0.04) * w + Math.sin(phase + i * 1.7) * w * 0.03;
        const py = h * (1.06 - prog * 1.12);
        const r = Math.max(2.5, w * (0.006 + (i % 3) * 0.0025));
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(phase + i * 0.9);
        ctx.globalAlpha = 0.65 * Math.sin(prog * Math.PI);
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.35, r * 0.72, 0, 0, tau);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (styleId === "leyenda") {
      const zoom = 1.01 + 0.025 * Math.sin(phase * 0.5);
      drawCoverImage(ctx, img, w, h, zoom, 0, Math.sin(phase) * h * 0.006);

      ctx.save();
      // Bruma nocturna esmeralda en bordes
      const mist = ctx.createRadialGradient(
        w * (0.5 + 0.06 * Math.sin(phase)),
        h * 0.55,
        w * 0.18,
        w * 0.5,
        h * 0.55,
        Math.max(w, h) * 0.72
      );
      mist.addColorStop(0, "rgba(16, 185, 129, 0)");
      mist.addColorStop(0.7, `rgba(6, 78, 59, ${(0.16 + 0.08 * Math.sin(phase)).toFixed(3)})`);
      mist.addColorStop(1, "rgba(2, 6, 23, 0.34)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);

      // Luciérnagas doradas con halo
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 0.211 + 0.07) % 0.88 + 0.06) * w;
        const by = ((i * 0.317 + 0.09) % 0.82 + 0.09) * h;
        const fx = bx + Math.sin(phase + i * 1.3) * w * 0.055;
        const fy = by + Math.cos(phase * ((i % 2) + 1) + i * 0.8) * h * 0.045;
        const glow = 0.45 + 0.55 * Math.sin(phase * 2 + i * 1.9);
        const rad = Math.max(4, w * 0.015) * (0.75 + 0.5 * glow);
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, rad);
        g.addColorStop(0, `rgba(254, 249, 195, ${(0.95 * glow).toFixed(2)})`);
        g.addColorStop(0.4, `rgba(251, 191, 36, ${(0.55 * glow).toFixed(2)})`);
        g.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, rad, 0, tau);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // holograma
      const zoom = 1.01 + 0.012 * Math.sin(phase);
      drawCoverImage(ctx, img, w, h, zoom, Math.sin(phase * 3) * 1.2, 0);

      ctx.save();
      // Tinte sutil cian-esmeralda
      ctx.fillStyle = "rgba(6, 182, 212, 0.11)";
      ctx.fillRect(0, 0, w, h);

      // Líneas de escaneo holográfico horizontales en movimiento
      ctx.fillStyle = "rgba(103, 232, 249, 0.14)";
      const step = Math.max(4, Math.round(h / 95));
      const offset = Math.round(tLoop * step * 6) % step;
      for (let y = offset; y < h; y += step) {
        ctx.fillRect(0, y, w, 1);
      }

      // Haz láser ascendente de teletransporte
      const beamY = h * (1.05 - ((tLoop * 1.15) % 1.15));
      const beamH = Math.max(26, h * 0.09);
      const beamGrad = ctx.createLinearGradient(0, beamY - beamH, 0, beamY + beamH);
      beamGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
      beamGrad.addColorStop(0.5, "rgba(165, 243, 252, 0.55)");
      beamGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, beamY - beamH, w, beamH * 2);
      ctx.fillStyle = "rgba(236, 254, 255, 0.85)";
      ctx.fillRect(0, beamY - 1.5, w, 3);

      // Destellos cuánticos 2D junto al haz
      for (let i = 0; i < 16; i++) {
        const px = ((i * 0.193 + tLoop * 0.4 + 0.05) % 0.9 + 0.05) * w;
        const py = beamY + Math.sin(phase * 2 + i * 2.1) * beamH * 0.85;
        const sq = Math.max(3, Math.round(w * 0.01));
        ctx.fillStyle = i % 2 === 0 ? "rgba(103, 232, 249, 0.8)" : "rgba(52, 211, 153, 0.78)";
        ctx.fillRect(px, py, sq, sq);
      }
      ctx.restore();
    }

    if (typeof drawFrameFn === "function") {
      drawFrameFn(ctx, w, h);
    }
  }

  // Codificador GIF89a compacto sin dependencias (respaldo universal si MediaRecorder no está disponible)
  function encodeGifFromFrames(framesData, width, height, delayCs = 14) {
    const palette = [];
    for (let r = 0; r < 6; r++) {
      for (let g = 0; g < 6; g++) {
        for (let b = 0; b < 6; b++) {
          palette.push([r * 51, g * 51, b * 51]);
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const v = Math.round((i / 39) * 255);
      palette.push([v, v, v]);
    }

    function mapColor(r, g, b) {
      if (Math.abs(r - g) < 10 && Math.abs(g - b) < 10) {
        return 216 + Math.min(39, Math.round(((r + g + b) / 765) * 39));
      }
      return Math.round((r / 255) * 5) * 36 + Math.round((g / 255) * 5) * 6 + Math.round((b / 255) * 5);
    }

    function lzwEncode(indices) {
      const minCodeSize = 8;
      const clearCode = 256;
      const eoiCode = 257;
      const bytes = [minCodeSize];
      let curByte = 0;
      let curBits = 0;
      let outChunk = [];

      function pushBits(code, size) {
        curByte |= code << curBits;
        curBits += size;
        while (curBits >= 8) {
          outChunk.push(curByte & 0xff);
          if (outChunk.length === 255) {
            bytes.push(255, ...outChunk);
            outChunk = [];
          }
          curByte >>= 8;
          curBits -= 8;
        }
      }

      // Codificación LZW con emisión directa por píxel + tabla limpia reiniciada cada 120 códigos
      let dict = new Map();
      let nextCode = 258;
      let codeSize = 9;
      pushBits(clearCode, codeSize);

      let prefix = indices[0];
      for (let i = 1; i < indices.length; i++) {
        const k = indices[i];
        const key = (prefix << 8) | k;
        if (dict.has(key)) {
          prefix = dict.get(key);
        } else {
          pushBits(prefix, codeSize);
          if (nextCode < 4095) {
            dict.set(key, nextCode++);
            if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
          } else {
            pushBits(clearCode, codeSize);
            dict.clear();
            nextCode = 258;
            codeSize = 9;
          }
          prefix = k;
        }
      }
      pushBits(prefix, codeSize);
      pushBits(eoiCode, codeSize);
      if (curBits > 0) outChunk.push(curByte & 0xff);
      if (outChunk.length > 0) bytes.push(outChunk.length, ...outChunk);
      bytes.push(0);
      return bytes;
    }

    const out = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]; // GIF89a
    out.push(width & 0xff, (width >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff);
    out.push(0xf7, 0x00, 0x00); // GCT 256 colors
    for (let i = 0; i < 256; i++) {
      const c = palette[i];
      out.push(c[0], c[1], c[2]);
    }
    // NETSCAPE2.0 loop forever
    out.push(0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0x00, 0x00, 0x00);

    for (const rgba of framesData) {
      out.push(0x21, 0xf9, 0x04, 0x00, delayCs & 0xff, (delayCs >> 8) & 0xff, 0x00, 0x00);
      out.push(0x2c, 0x00, 0x00, 0x00, 0x00, width & 0xff, (width >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff, 0x00);
      const idx = new Uint8Array(width * height);
      for (let p = 0, q = 0; p < idx.length; p++, q += 4) {
        idx[p] = mapColor(rgba[q], rgba[q + 1], rgba[q + 2]);
      }
      const lzw = lzwEncode(idx);
      for (let j = 0; j < lzw.length; j++) out.push(lzw[j]);
    }
    out.push(0x3b);
    return new Blob([new Uint8Array(out)], { type: "image/gif" });
  }

  async function recordVideoBlob(canvas, renderAtProgressFn, durationMs = LOOP_MS, fps = 24) {
    if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
      return null;
    }
    const candidates = [
      { mime: "video/mp4;codecs=avc1", ext: "mp4" },
      { mime: "video/mp4", ext: "mp4" },
      { mime: "video/webm;codecs=vp9", ext: "webm" },
      { mime: "video/webm;codecs=vp8", ext: "webm" },
      { mime: "video/webm", ext: "webm" },
    ];
    const picked = candidates.find(
      (c) => typeof MediaRecorder.isTypeSupported !== "function" || MediaRecorder.isTypeSupported(c.mime)
    );
    if (!picked) return null;

    const stream = canvas.captureStream(fps);
    const chunks = [];
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: picked.mime, videoBitsPerSecond: 2_500_000 });
    } catch (_) {
      return null;
    }

    return new Promise((resolve) => {
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: picked.mime });
        resolve(blob.size > 0 ? { blob, mimeType: picked.mime, ext: picked.ext } : null);
      };
      recorder.onerror = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(null);
      };

      recorder.start(250);
      const start = performance.now();
      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / durationMs);
        renderAtProgressFn(progress);
        if (elapsed < durationMs) {
          requestAnimationFrame(step);
        } else {
          setTimeout(() => {
            if (recorder.state === "recording") recorder.stop();
          }, 80);
        }
      }
      requestAnimationFrame(step);
    });
  }

  async function exportAnimatedMedia({ canvas, styledImage, styleId, drawFrameFn }) {
    const renderAt = (prog) => {
      const ctx = canvas.getContext("2d");
      renderStyleFrame(ctx, styledImage, styleId, canvas.width, canvas.height, prog % 1, drawFrameFn);
    };

    const videoRes = await recordVideoBlob(canvas, renderAt, LOOP_MS, 24);
    if (videoRes) return videoRes;

    // Respaldo universal GIF89a (p. ej. navegadores sin MediaRecorder para canvas)
    const gifScale = Math.min(1, 300 / Math.max(canvas.width, canvas.height));
    const gw = Math.max(96, Math.round(canvas.width * gifScale));
    const gh = Math.max(96, Math.round(canvas.height * gifScale));
    const off = document.createElement("canvas");
    off.width = gw;
    off.height = gh;
    const octx = off.getContext("2d", { willReadFrequently: true });

    const frameCount = 18;
    const frames = [];
    for (let i = 0; i < frameCount; i++) {
      renderStyleFrame(octx, styledImage, styleId, gw, gh, i / frameCount, drawFrameFn);
      frames.push(octx.getImageData(0, 0, gw, gh).data);
    }
    const blob = encodeGifFromFrames(frames, gw, gh, 16);
    return { blob, mimeType: "image/gif", ext: "gif" };
  }

  function createAnimatedSession({ canvas, sourceCanvas, styledImage, styleId, getDrawFrameFn }) {
    const srcW = sourceCanvas.width || 540;
    const srcH = sourceCanvas.height || 960;
    const scale = Math.min(1, 720 / Math.max(srcW, srcH));
    canvas.width = Math.max(240, Math.round(srcW * scale));
    canvas.height = Math.max(240, Math.round(srcH * scale));

    let rafId = 0;
    let running = false;
    const startMs = performance.now();

    function frame(now) {
      if (!running) return;
      const tLoop = ((now - startMs) % LOOP_MS) / LOOP_MS;
      const ctx = canvas.getContext("2d");
      const frameFn = typeof getDrawFrameFn === "function" ? getDrawFrameFn() : null;
      renderStyleFrame(ctx, styledImage, styleId, canvas.width, canvas.height, tLoop, frameFn);
      rafId = requestAnimationFrame(frame);
    }

    return {
      start() {
        if (running) return;
        running = true;
        rafId = requestAnimationFrame(frame);
      },
      stop() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      },
      exportBlob() {
        const frameFn = typeof getDrawFrameFn === "function" ? getDrawFrameFn() : null;
        return exportAnimatedMedia({
          canvas,
          styledImage,
          styleId,
          drawFrameFn: frameFn,
        });
      },
    };
  }

  window.MURAL_PHOTO_ANIMATOR = {
    STYLES,
    requestStyledImage,
    createAnimatedSession,
  };
})();
