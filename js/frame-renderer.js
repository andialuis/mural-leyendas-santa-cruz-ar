/**
 * Mural AR — Renderizador de Marco Artesanal del Oriente Boliviano (Canvas 2D)
 * Dibuja la moldura fina en madera de tajibo/mara, guarda geométrica chiquitana,
 * medallones con Cruz Potenzada, Escudo Oficial del Colegio Británico y Flor de Patujú.
 */
(function () {
  "use strict";

  const escudoCrestImg = new Image();
  escudoCrestImg.crossOrigin = "anonymous";
  escudoCrestImg.src = "./assets/escudo-cb.png?v=2.21";

  function safeRoundRect(ctx, x, y, w, h, r) {
    if (window.MURAL_AR_UTILS && typeof window.MURAL_AR_UTILS.safeRoundRect === "function") {
      window.MURAL_AR_UTILS.safeRoundRect(ctx, x, y, w, h, r);
      return;
    }
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const radius = Math.min(r, w * 0.5, h * 0.5);
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawCruzPotenzada(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    const arm = r * 0.34;
    const tip = r * 0.62;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.moveTo(-arm * 0.48, -arm * 0.48);
      ctx.lineTo(-arm * 0.48, -r * 0.72);
      ctx.lineTo(-tip, -r * 0.72);
      ctx.lineTo(-tip, -r);
      ctx.lineTo(tip, -r);
      ctx.lineTo(tip, -r * 0.72);
      ctx.lineTo(arm * 0.48, -r * 0.72);
      ctx.lineTo(arm * 0.48, -arm * 0.48);
    }
    ctx.closePath();
    const goldGrad = ctx.createLinearGradient(-r, -r, r, r);
    goldGrad.addColorStop(0, "#fef08a");
    goldGrad.addColorStop(0.5, "#f59e0b");
    goldGrad.addColorStop(1, "#b45309");
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = Math.max(0.8, r * 0.075);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#059669";
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = Math.max(0.6, r * 0.045);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-r * 0.06, -r * 0.06, r * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(236, 253, 245, 0.8)";
    ctx.fill();
    ctx.restore();
  }

  function drawPatujuMotif(ctx, cx, cy, size) {
    const petals = [
      { angle: -0.52, c0: "#065f46", c1: "#34d399", len: size * 0.82 },
      { angle: -0.26, c0: "#b45309", c1: "#fde047", len: size * 0.98 },
      { angle: 0.0, c0: "#991b1b", c1: "#ef4444", len: size * 1.12 },
      { angle: 0.26, c0: "#d97706", c1: "#fde047", len: size * 0.96 },
      { angle: 0.52, c0: "#047857", c1: "#34d399", len: size * 0.78 },
    ];
    ctx.save();
    ctx.translate(cx, cy);
    petals.forEach((p) => {
      ctx.save();
      ctx.rotate(p.angle);
      const grad = ctx.createLinearGradient(0, 0, 0, -p.len);
      grad.addColorStop(0, p.c0);
      grad.addColorStop(0.6, p.c1);
      grad.addColorStop(1, "#fef9c3");
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-size * 0.16, -p.len * 0.52, 0, -p.len);
      ctx.quadraticCurveTo(size * 0.16, -p.len * 0.52, 0, 0);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(40, 16, 4, 0.45)";
      ctx.lineWidth = Math.max(0.7, size * 0.032);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -p.len * 0.12);
      ctx.lineTo(0, -p.len * 0.82);
      ctx.strokeStyle = "rgba(255, 251, 235, 0.35)";
      ctx.lineWidth = Math.max(0.5, size * 0.02);
      ctx.stroke();
      ctx.restore();
    });
    ctx.beginPath();
    ctx.ellipse(0, size * 0.04, size * 0.17, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#059669";
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = Math.max(0.7, size * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerFiligree(ctx, x, y, dirX, dirY, len) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dirX, dirY);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.72)";
    ctx.lineWidth = Math.max(1.0, len * 0.04);
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, len * 0.85);
    ctx.quadraticCurveTo(0, 0, len * 0.85, 0);
    ctx.stroke();

    ctx.strokeStyle = "rgba(52, 211, 153, 0.6)";
    ctx.lineWidth = Math.max(0.8, len * 0.028);
    ctx.beginPath();
    ctx.moveTo(len * 0.14, len * 0.62);
    ctx.quadraticCurveTo(len * 0.14, len * 0.14, len * 0.62, len * 0.14);
    ctx.stroke();

    [
      [len * 0.17, len * 0.17, len * 0.085],
      [len * 0.32, len * 0.1, len * 0.055],
      [len * 0.1, len * 0.32, len * 0.055],
    ].forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(253, 224, 71, 0.88)";
      ctx.fill();
    });
    ctx.restore();
  }

  function drawWovenDiamond(ctx, cx, cy, halfW, halfH, paletteIdx) {
    const fills = ["#059669", "#eab308", "#c2410c", "#fef3c7"];
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.fillStyle = fills[paletteIdx % fills.length];
    ctx.fill();
    ctx.strokeStyle = "rgba(254, 243, 199, 0.45)";
    ctx.lineWidth = Math.max(0.6, halfW * 0.1);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0.9, Math.min(halfW, halfH) * 0.25), 0, Math.PI * 2);
    ctx.fillStyle = paletteIdx % 2 === 0 ? "#fef9c3" : "#064e3b";
    ctx.fill();
  }

  function drawArtisanalOrienteFrame(ctx, outW, outH, frameTitle = "Mural Leyendas de Santa Cruz") {
    const minDim = Math.min(outW, outH);
    const frameW = Math.max(8, Math.round(minDim * 0.022));
    const innerPad = frameW;
    const medCenter = frameW * 0.56;
    const medRadius = frameW * 0.48;

    // 1. Sombra interior sutil
    ctx.save();
    const shadowSize = Math.max(4, Math.round(frameW * 0.36));
    const shadows = [
      [0, innerPad, 0, innerPad + shadowSize, innerPad, innerPad, outW - innerPad * 2, shadowSize, 0.4],
      [0, outH - innerPad, 0, outH - innerPad - shadowSize, innerPad, outH - innerPad - shadowSize, outW - innerPad * 2, shadowSize, 0.44],
      [innerPad, 0, innerPad + shadowSize, 0, innerPad, innerPad, shadowSize, outH - innerPad * 2, 0.3],
      [outW - innerPad, 0, outW - innerPad - shadowSize, 0, outW - innerPad - shadowSize, innerPad, shadowSize, outH - innerPad * 2, 0.3],
    ];
    shadows.forEach(([x0, y0, x1, y1, rx, ry, rw, rh, alpha]) => {
      const sh = ctx.createLinearGradient(x0, y0, x1, y1);
      sh.addColorStop(0, `rgba(12, 6, 2, ${alpha})`);
      sh.addColorStop(1, "rgba(12, 6, 2, 0)");
      ctx.fillStyle = sh;
      ctx.fillRect(rx, ry, rw, rh);
    });
    ctx.restore();

    // 2. Moldura fina de madera de tajibo/mara
    const woodGrad = ctx.createLinearGradient(0, 0, outW, outH);
    woodGrad.addColorStop(0, "#2f1306");
    woodGrad.addColorStop(0.35, "#5c270d");
    woodGrad.addColorStop(0.65, "#743414");
    woodGrad.addColorStop(1, "#331406");
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, outW, frameW);
    ctx.fillRect(0, outH - frameW, outW, frameW);
    ctx.fillRect(0, frameW, frameW, outH - frameW * 2);
    ctx.fillRect(outW - frameW, frameW, frameW, outH - frameW * 2);

    const bandInset = Math.round(frameW * 0.22);
    const bandThick = Math.max(3, frameW - bandInset * 2);
    ctx.fillStyle = "#1b0b04";
    ctx.fillRect(frameW, bandInset, outW - frameW * 2, bandThick);
    ctx.fillRect(frameW, outH - frameW + bandInset, outW - frameW * 2, bandThick);
    ctx.fillRect(bandInset, frameW, bandThick, outH - frameW * 2);
    ctx.fillRect(outW - frameW + bandInset, frameW, bandThick, outH - frameW * 2);

    ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
    ctx.lineWidth = Math.max(0.8, frameW * 0.055);
    ctx.strokeRect(frameW * 0.1, frameW * 0.1, outW - frameW * 0.2, outH - frameW * 0.2);

    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = Math.max(0.7, frameW * 0.042);
    ctx.strokeRect(bandInset, bandInset, outW - bandInset * 2, outH - bandInset * 2);
    ctx.strokeRect(frameW - bandInset, frameW - bandInset, outW - (frameW - bandInset) * 2, outH - (frameW - bandInset) * 2);

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = Math.max(0.9, frameW * 0.06);
    ctx.strokeRect(Math.max(1, frameW - 0.5), Math.max(1, frameW - 0.5), outW - Math.max(2, frameW * 2 - 1), outH - Math.max(2, frameW * 2 - 1));

    // 3. Guarda geométrica tejida chiquitana/guaraní
    const step = Math.max(10, Math.round(bandThick * 1.48));
    const diamondR = bandThick * 0.34;
    const cornerClearance = medCenter + medRadius + diamondR * 1.6;

    const hCount = Math.max(2, Math.floor(Math.max(0, outW - cornerClearance * 2) / step) + 1);
    const hStartX = (outW - (hCount - 1) * step) / 2;
    for (let i = 0; i < hCount; i++) {
      const x = hStartX + i * step;
      drawWovenDiamond(ctx, x, frameW * 0.5, diamondR * 1.1, diamondR * 0.82, i);
      drawWovenDiamond(ctx, x, outH - frameW * 0.5, diamondR * 1.1, diamondR * 0.82, i + 1);
      if (i < hCount - 1) {
        const mx = x + step * 0.5;
        ctx.fillStyle = "rgba(251, 191, 36, 0.72)";
        ctx.beginPath();
        ctx.arc(mx, frameW * 0.5, Math.max(0.8, diamondR * 0.19), 0, Math.PI * 2);
        ctx.arc(mx, outH - frameW * 0.5, Math.max(0.8, diamondR * 0.19), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const vCount = Math.max(2, Math.floor(Math.max(0, outH - cornerClearance * 2) / step) + 1);
    const vStartY = (outH - (vCount - 1) * step) / 2;
    for (let j = 0; j < vCount; j++) {
      const y = vStartY + j * step;
      drawWovenDiamond(ctx, frameW * 0.5, y, diamondR * 0.82, diamondR * 1.1, j + 2);
      drawWovenDiamond(ctx, outW - frameW * 0.5, y, diamondR * 0.82, diamondR * 1.1, j + 3);
      if (j < vCount - 1) {
        const my = y + step * 0.5;
        ctx.fillStyle = "rgba(251, 191, 36, 0.72)";
        ctx.beginPath();
        ctx.arc(frameW * 0.5, my, Math.max(0.8, diamondR * 0.19), 0, Math.PI * 2);
        ctx.arc(outW - frameW * 0.5, my, Math.max(0.8, diamondR * 0.19), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Filigranas doradas en esquinas internas
    const filLen = Math.round(frameW * 1.25);
    const filOff = frameW + Math.round(frameW * 0.24);
    drawCornerFiligree(ctx, filOff, filOff, 1, 1, filLen);
    drawCornerFiligree(ctx, outW - filOff, filOff, -1, 1, filLen);
    drawCornerFiligree(ctx, filOff, outH - filOff, 1, -1, filLen);
    drawCornerFiligree(ctx, outW - filOff, outH - filOff, -1, -1, filLen);

    // 5. Medallones esquineros con Cruz Potenzada cruceña
    [
      [medCenter, medCenter],
      [outW - medCenter, medCenter],
      [medCenter, outH - medCenter],
      [outW - medCenter, outH - medCenter],
    ].forEach(([cx, cy]) => {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
      ctx.shadowBlur = Math.max(2, Math.round(frameW * 0.24));
      ctx.beginPath();
      ctx.arc(cx, cy, medRadius, 0, Math.PI * 2);
      const medGrad = ctx.createRadialGradient(cx - medRadius * 0.25, cy - medRadius * 0.25, 1, cx, cy, medRadius);
      medGrad.addColorStop(0, "#5c270d");
      medGrad.addColorStop(1, "#260f05");
      ctx.fillStyle = medGrad;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = Math.max(1.0, frameW * 0.068);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, medRadius * 0.8, 0, Math.PI * 2);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = Math.max(0.7, frameW * 0.042);
      ctx.stroke();

      drawCruzPotenzada(ctx, cx, cy, medRadius * 0.62);
      ctx.restore();
    });

    // 6. Cartela inferior esbelta con Escudo Oficial del Colegio Británico
    const sideMargin = Math.round(frameW * 1.32);
    const cardW = outW - sideMargin * 2;
    const cardH = Math.max(28, Math.min(Math.round(outH * 0.058), Math.round(outW * 0.125)));
    const cardX = sideMargin;
    const cardY = outH - frameW - cardH - Math.max(4, Math.round(frameW * 0.34));
    const cardR = Math.round(cardH * 0.22);

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
    ctx.shadowBlur = Math.max(3, Math.round(frameW * 0.42));
    ctx.shadowOffsetY = Math.max(1, Math.round(cardH * 0.05));

    const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    cardGrad.addColorStop(0, "rgba(3, 38, 30, 0.90)");
    cardGrad.addColorStop(0.62, "rgba(6, 68, 52, 0.88)");
    cardGrad.addColorStop(1, "rgba(42, 20, 8, 0.92)");
    ctx.fillStyle = cardGrad;
    ctx.beginPath();
    safeRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
    ctx.fill();
    ctx.restore();

    ctx.save();
    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
    borderGrad.addColorStop(0, "#d97706");
    borderGrad.addColorStop(0.5, "#fef08a");
    borderGrad.addColorStop(1, "#d97706");
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = Math.max(1.0, outW * 0.0022);
    ctx.beginPath();
    safeRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
    ctx.stroke();

    ctx.strokeStyle = "rgba(254, 243, 199, 0.26)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    safeRoundRect(ctx, cardX + 2.5, cardY + 2.5, cardW - 5, cardH - 5, Math.max(3, cardR - 2));
    ctx.stroke();

    drawWovenDiamond(ctx, cardX + cardW * 0.5, cardY, Math.max(3, cardH * 0.085), Math.max(2.5, cardH * 0.068), 1);
    ctx.restore();

    // Cinta tricolor de Santa Cruz
    const ribbonW = Math.max(4, Math.round(cardW * 0.015));
    const ribbonX = cardX + Math.round(cardH * 0.18);
    const ribbonY = cardY + Math.round(cardH * 0.16);
    const ribbonH = cardH - Math.round(cardH * 0.32);
    const segH = ribbonH / 3;
    ctx.save();
    ctx.beginPath();
    safeRoundRect(ctx, ribbonX, ribbonY, ribbonW, ribbonH, ribbonW * 0.35);
    ctx.clip();
    ctx.fillStyle = "#059669";
    ctx.fillRect(ribbonX, ribbonY, ribbonW, segH);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(ribbonX, ribbonY + segH, ribbonW, segH);
    ctx.fillStyle = "#059669";
    ctx.fillRect(ribbonX, ribbonY + segH * 2, ribbonW, segH + 1);
    ctx.restore();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    safeRoundRect(ctx, ribbonX, ribbonY, ribbonW, ribbonH, ribbonW * 0.35);
    ctx.stroke();

    // Escudo oficial del Colegio Británico en medalla de respaldo luminoso
    let textStartX = ribbonX + ribbonW + Math.round(cardH * 0.2);
    if (escudoCrestImg.complete && escudoCrestImg.naturalWidth > 0) {
      const crestRatio = escudoCrestImg.naturalWidth / escudoCrestImg.naturalHeight;
      const crestH = Math.round(cardH * 0.74);
      const crestW = Math.max(10, Math.round(crestH * crestRatio));
      const padC = Math.max(2, Math.round(cardH * 0.06));
      const crestX = textStartX;
      const crestY = cardY + (cardH - crestH) * 0.5;

      ctx.save();
      ctx.fillStyle = "rgba(255, 251, 235, 0.94)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
      ctx.lineWidth = Math.max(0.8, outW * 0.0016);
      ctx.beginPath();
      safeRoundRect(ctx, crestX - padC, crestY - padC * 0.6, crestW + padC * 2, crestH + padC * 1.2, padC * 1.4);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(escudoCrestImg, crestX, crestY, crestW, crestH);
      ctx.restore();

      textStartX = crestX + crestW + padC + Math.round(cardH * 0.16);
    }

    // Flor de Patujú botánica a la derecha
    const patujuSize = Math.round(cardH * 0.42);
    const patujuX = cardX + cardW - Math.round(cardH * 0.42);
    const patujuY = cardY + cardH * 0.72;
    drawPatujuMotif(ctx, patujuX, patujuY, patujuSize);

    // Tipografía editorial proporcional
    const maxTextW = Math.max(40, patujuX - patujuSize * 0.85 - textStartX);
    const titleFontSize = Math.max(8, Math.round(Math.min(outW * 0.025, cardH * 0.34)));
    const subFontSize = Math.max(6, Math.round(titleFontSize * 0.65));

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = Math.max(1, Math.round(titleFontSize * 0.2));
    ctx.fillStyle = "#fffbeb";
    ctx.font = `700 ${titleFontSize}px Georgia, "Palatino Linotype", "Times New Roman", serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(frameTitle, textStartX, cardY + cardH * 0.36, maxTextW);

    ctx.shadowBlur = 1;
    ctx.fillStyle = "#fde68a";
    ctx.font = `600 ${subFontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText("Colegio Británico • Santa Cruz • Mural AR", textStartX, cardY + cardH * 0.72, maxTextW);
    ctx.restore();
  }

  window.MURAL_FRAME = {
    draw: drawArtisanalOrienteFrame,
    onCrestLoad: (cb) => {
      if (typeof cb !== "function") return;
      if (escudoCrestImg.complete && escudoCrestImg.naturalWidth > 0) {
        cb();
        return;
      }
      escudoCrestImg.addEventListener("load", cb, { once: true });
    },
  };
})();
