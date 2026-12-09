/**
 * Mural AR — Arquitectura WebAR Senior
 * MindAR v1.2.5 + A-Frame v1.5.0 + Partículas 3D + Placas Canvas HD + Museo 21 Obras
 * 100% Vanilla JavaScript, gratuito y sin dependencias de pago.
 */

if (typeof AFRAME !== "undefined") {
  // 1. Shader opcional Chroma Key para videos MP4 con fondo verde sólido
  if (!AFRAME.shaders.chromakey) {
    AFRAME.registerShader("chromakey", {
      schema: {
        src: { type: "map" },
        color: { default: { x: 0.05, y: 0.85, z: 0.15 }, type: "vec3", is: "uniform" },
        threshold: { default: 0.35, type: "number", is: "uniform" },
      },
      init: function (data) {
        const texture = new THREE.VideoTexture(data.src);
        texture.minFilter = THREE.LinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        this.material = new THREE.ShaderMaterial({
          transparent: true,
          uniforms: {
            tex: { value: texture },
            keyColor: { value: new THREE.Color(data.color.x, data.color.y, data.color.z) },
            threshold: { value: data.threshold },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D tex;
            uniform vec3 keyColor;
            uniform float threshold;
            varying vec2 vUv;
            void main() {
              vec4 c = texture2D(tex, vUv);
              if (length(c.rgb - keyColor) < threshold) discard;
              gl_FragColor = c;
            }
          `,
        });
      },
    });
  }

  // 2. Componente 3D 'mural-aura': partículas doradas y esmeraldas flotando en 3D alrededor del mural
  if (!AFRAME.components["mural-aura"]) {
    AFRAME.registerComponent("mural-aura", {
      schema: {
        count: { type: "int", default: 65 },
      },
      init: function () {
        const count = this.data.count;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        this.speeds = new Float32Array(count);

        const cGold = new THREE.Color("#fbbf24");
        const cEmerald = new THREE.Color("#34d399");

        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 1.25;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 1.35;
          positions[i * 3 + 2] = 0.04 + Math.random() * 0.24;
          this.speeds[i] = 0.08 + Math.random() * 0.16;
          const col = i % 2 === 0 ? cGold : cEmerald;
          colors[i * 3] = col.r;
          colors[i * 3 + 1] = col.g;
          colors[i * 3 + 2] = col.b;
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));

        // Textura circular suave sin dependencias externas
        const spriteCanvas = document.createElement("canvas");
        spriteCanvas.width = 64;
        spriteCanvas.height = 64;
        const sctx = spriteCanvas.getContext("2d");
        const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 64, 64);

        const spriteTex = new THREE.CanvasTexture(spriteCanvas);
        const mat = new THREE.PointsMaterial({
          size: 0.055,
          map: spriteTex,
          vertexColors: true,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        this.points = new THREE.Points(geom, mat);
        this.el.setObject3D("mesh", this.points);
      },
      tick: function (time, timeDelta) {
        if (!this.points || !timeDelta) return;
        const dt = Math.min(timeDelta / 1000, 0.05);
        const pos = this.points.geometry.attributes.position;
        for (let i = 0; i < this.data.count; i++) {
          let y = pos.getY(i) + this.speeds[i] * dt;
          let x = pos.getX(i) + Math.sin(time * 0.0015 + i) * 0.0008;
          if (y > 0.72) y = -0.68;
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      },
      remove: function () {
        this.el.removeObject3D("mesh");
      },
    });
  }

  // 3. Componente 3D 'ar-plaque': genera placa 3D en Canvas HD con tildes y eñes nítidas
  if (!AFRAME.components["ar-plaque"]) {
    AFRAME.registerComponent("ar-plaque", {
      schema: {
        title: { type: "string", default: "Mural Santa Cruz" },
        tag: { type: "string", default: "LEYENDA" },
      },
      init: function () {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 240;
        const ctx = canvas.getContext("2d");

        // Fondo glass oscuro redondeado
        ctx.fillStyle = "rgba(7, 17, 26, 0.88)";
        ctx.beginPath();
        ctx.roundRect(12, 12, 1000, 216, 42);
        ctx.fill();

        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 6;
        ctx.stroke();

        // Insignia superior dorada
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.roundRect(52, 36, 360, 48, 24);
        ctx.fill();

        ctx.fillStyle = "#0f172a";
        ctx.font = "800 26px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.tag.toUpperCase(), 232, 60);

        // Título principal con tildes nativas perfectas
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 50px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.title, 54, 150, 920);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;

        const mesh = this.el.getObject3D("mesh");
        if (mesh && mesh.material) {
          mesh.material.map = tex;
          mesh.material.transparent = true;
          mesh.material.needsUpdate = true;
        } else {
          this.el.addEventListener("object3dset", () => {
            const m = this.el.getObject3D("mesh");
            if (m && m.material) {
              m.material.map = tex;
              m.material.transparent = true;
              m.material.needsUpdate = true;
            }
          });
        }
      },
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const sceneEl = document.getElementById("ar-scene");
  const muralVideo = document.getElementById("mural-video");
  const arVideoPlanes = Array.from(document.querySelectorAll(".ar-video-plane"));
  const targetEntities = Array.from(document.querySelectorAll(".mural-target"));

  // Elementos HUD / Overlay
  const loadingOverlay = document.getElementById("loading-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const retryBtn = document.getElementById("retry-btn");
  const openCatalogFallback = document.getElementById("open-catalog-fallback");

  const scanningOverlay = document.getElementById("scanning-overlay");
  const trackingDot = document.getElementById("tracking-dot");
  const trackingLabel = document.getElementById("tracking-label");
  const visitPill = document.getElementById("visit-pill");
  const accessCountEl = document.getElementById("access-count");

  const playPauseBtn = document.getElementById("play-pause-btn");
  const iconPause = document.getElementById("icon-pause");
  const iconPlay = document.getElementById("icon-play");
  const soundBtn = document.getElementById("sound-btn");
  const iconMuted = document.getElementById("icon-muted");
  const iconUnmuted = document.getElementById("icon-unmuted");
  const switchCamBtn = document.getElementById("switch-cam-btn");
  const catalogBtn = document.getElementById("catalog-btn");

  // Tarjeta viva contextual
  const liveInfoCard = document.getElementById("live-info-card");
  const liveCardThumb = document.getElementById("live-card-thumb");
  const legendPillTag = document.getElementById("legend-pill-tag");
  const liveCardTitle = document.getElementById("live-card-title");
  const liveCardMeaning = document.getElementById("live-card-meaning");
  const liveReadMoreBtn = document.getElementById("live-read-more-btn");
  const minimizeLiveCard = document.getElementById("minimize-live-card");

  const activeLegendPill = document.getElementById("active-legend-pill");
  const pillTagMini = document.getElementById("pill-tag-mini");
  const legendPillTitle = document.getElementById("legend-pill-title");

  const captureBtn = document.getElementById("capture-btn");
  const captureFlash = document.getElementById("capture-flash");
  const toastEl = document.getElementById("toast");

  // Drawer Cultural (21 obras)
  const storyDrawer = document.getElementById("story-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const closeDrawerBtn = document.getElementById("close-drawer-btn");
  const drawerCategory = document.getElementById("drawer-category");
  const drawerTitle = document.getElementById("drawer-title");
  const categoryFilters = document.getElementById("category-filters");
  const legendTabs = document.getElementById("legend-tabs");
  const drawerImage = document.getElementById("drawer-image");
  const drawerArBadge = document.getElementById("drawer-ar-badge");
  const drawerMeaning = document.getElementById("drawer-meaning");
  const drawerSummary = document.getElementById("drawer-summary");
  const drawerAuthors = document.getElementById("drawer-authors");
  const drawerCharacters = document.getElementById("drawer-characters");

  // Modal Previsualización
  const previewModal = document.getElementById("preview-modal");
  const capturedPreview = document.getElementById("captured-preview");
  const frameToggleCheckbox = document.getElementById("frame-toggle-checkbox");
  const downloadBtn = document.getElementById("download-btn");
  const shareBtn = document.getElementById("share-btn");
  const retakeBtn = document.getElementById("retake-btn");
  const closePreviewBtn = document.getElementById("close-preview-btn");

  const catalog = Array.isArray(window.MURAL_LEYENDAS) ? window.MURAL_LEYENDAS : [];

  let arSystem = null;
  let isFrontCamera = false;
  let isSwitchingCamera = false;
  let isTargetVisible = false;
  let activeTargetIndex = 0;
  let currentGroupFilter = "Todas";
  let selectedCatalogItem = catalog[0] || null;
  let rawBaseCanvas = null;
  let lastCapturedBlob = null;
  let lastCapturedUrl = null;
  let toastTimer = null;
  let liveCardMinimized = false;
  let currentAccessCount = null;

  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), duration);
  }

  function updateSoundUI() {
    const muted = muralVideo.muted;
    iconMuted.classList.toggle("hidden", !muted);
    iconUnmuted.classList.toggle("hidden", muted);
    soundBtn.classList.toggle("active", !muted);
  }

  function updatePlayPauseUI() {
    const paused = muralVideo.paused;
    iconPause.classList.toggle("hidden", paused);
    iconPlay.classList.toggle("hidden", !paused);
  }

  function getLegendByTarget(idx) {
    return (
      catalog.find((item) => item.targetIndex === idx) ||
      catalog[0] || {
        targetIndex: idx,
        titulo: "Mural Leyendas de Santa Cruz",
        categoria: "Colegio Británico",
        autores: "Estudiantes del Colegio Británico",
        personajes: "Folclore cruceño",
        queRepresenta: "Expresión artística estudiantil de la identidad cruceña.",
        historia: "Obra pintada en el muro exterior del Colegio Británico.",
        narracion: "Mural Leyendas de Santa Cruz del Colegio Británico.",
        imagen: "./assets/galeria/17_carreton.jpg",
      }
    );
  }

  // Autoajustar el plano <a-video> manteniendo relación de aspecto sin desbordar el marco
  muralVideo.addEventListener("loadedmetadata", () => {
    if (muralVideo.videoWidth && muralVideo.videoHeight) {
      const ratio = muralVideo.videoHeight / muralVideo.videoWidth;
      let planeW = 0.94;
      let planeH = planeW * ratio;
      if (planeH > 1.12) {
        planeH = 1.12;
        planeW = planeH / ratio;
      }
      arVideoPlanes.forEach((plane) => {
        plane.setAttribute("width", planeW.toFixed(4));
        plane.setAttribute("height", planeH.toFixed(4));
      });
    }
  });

  // Fallback si no existe targets.mind o falla cámara
  fetch("./assets/targets.mind", { method: "HEAD" })
    .then((res) => {
      if (!res.ok) openCatalogFallback.classList.remove("hidden");
    })
    .catch(() => openCatalogFallback.classList.remove("hidden"));

  sceneEl.addEventListener("loaded", () => {
    arSystem = sceneEl.systems["mindar-image-system"];
  });

  function syncWebcamVideoLayer() {
    const camVideo = (arSystem && arSystem.video) || getWebcamVideoElement();
    if (!camVideo) return;
    camVideo.style.zIndex = "0";
    camVideo.classList.toggle("selfie-mirror", isFrontCamera);
  }

  sceneEl.addEventListener("arReady", () => {
    syncWebcamVideoLayer();
    loadingOverlay.classList.add("fade-out");
    setTimeout(() => loadingOverlay.classList.add("hidden"), 450);
  });

  sceneEl.addEventListener("arError", () => {
    const spinner = loadingOverlay.querySelector(".spinner");
    if (spinner) spinner.classList.add("hidden");
    overlayTitle.textContent = "Activa la cámara o explora el Museo Digital";
    overlayMessage.textContent =
      "Asegúrate de usar HTTPS y otorgar permiso de cámara. Mientras tanto, puedes explorar todas las 21 obras del mural.";
    retryBtn.classList.remove("hidden");
    openCatalogFallback.classList.remove("hidden");
  });

  retryBtn.addEventListener("click", () => {
    try {
      sessionStorage.setItem("mural_ar_skip_hit", "1");
    } catch (_) {}
    window.location.reload();
  });

  // =========================================================================
  // Contador Global de Accesos (100% Gratuito, CORS + Respaldo Local)
  // =========================================================================
  async function fetchJsonWithTimeout(url, timeoutMs = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function initAccessCounter() {
    if (!accessCountEl) return;
    let skipHit = false;
    try {
      skipHit = sessionStorage.getItem("mural_ar_skip_hit") === "1";
      sessionStorage.removeItem("mural_ar_skip_hit");
    } catch (_) {}

    const action = skipHit ? "get" : "hit";
    const endpoints = [
      `https://abacus.jasoncameron.dev/${action}/colegio-britanico-scz/mural-leyendas-ar`,
      `https://countapi.mileshilliard.com/api/v1/${action}/colegio_britanico_scz_mural_leyendas_ar`,
    ];

    let count = null;
    for (const url of endpoints) {
      try {
        const data = await fetchJsonWithTimeout(url, 4000);
        if (data && typeof data.value === "number" && Number.isFinite(data.value)) {
          count = data.value;
          break;
        }
      } catch (_) {
        // Intentar siguiente respaldo
      }
    }

    if (count === null) {
      try {
        const cached = parseInt(localStorage.getItem("mural_ar_local_visits") || "0", 10);
        const safeCached = Number.isFinite(cached) ? cached : 0;
        count = skipHit ? Math.max(1, safeCached) : safeCached + 1;
        localStorage.setItem("mural_ar_local_visits", String(count));
      } catch (_) {
        count = 1;
      }
    } else {
      try {
        localStorage.setItem("mural_ar_local_visits", String(count));
      } catch (_) {}
    }

    currentAccessCount = count;
    accessCountEl.textContent = count.toLocaleString("es-BO");
  }

  if (visitPill) {
    visitPill.addEventListener("click", () => {
      const label =
        currentAccessCount !== null
          ? `Accesos registrados al Mural AR: ${currentAccessCount.toLocaleString("es-BO")}`
          : "Cargando contador de accesos...";
      showToast(label);
    });
  }

  initAccessCounter();

  // =========================================================================
  // Animaciones 3D y Tarjeta Contextual en targetFound / targetLost
  // =========================================================================
  function animateStageIn(targetEl) {
    const stage = targetEl.querySelector(".ar-stage");
    if (!stage) return;
    stage.removeAttribute("animation__pop");
    stage.setAttribute("scale", "0.01 0.01 0.01");
    stage.setAttribute("animation__pop", {
      property: "scale",
      from: "0.01 0.01 0.01",
      to: "1 1 1",
      dur: 560,
      easing: "easeOutBack",
    });

    const glow = targetEl.querySelector(".ar-glow-frame");
    if (glow) {
      glow.setAttribute("animation__pulse", {
        property: "material.opacity",
        from: 0.16,
        to: 0.36,
        dir: "alternate",
        dur: 1600,
        loop: true,
        easing: "easeInOutSine",
      });
    }
  }

  function showLiveContextFor(info) {
    liveCardThumb.src = info.imagen;
    legendPillTag.textContent = info.categoria;
    pillTagMini.textContent = info.categoria;
    liveCardTitle.textContent = info.titulo;
    legendPillTitle.textContent = info.titulo;
    liveCardMeaning.textContent = info.queRepresenta;

    if (liveCardMinimized) {
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.remove("hidden");
    } else {
      activeLegendPill.classList.add("hidden");
      liveInfoCard.classList.remove("hidden");
    }
  }

  function attachTargetListeners(el, idx) {
    el.addEventListener("targetFound", async () => {
      activeTargetIndex = idx;
      isTargetVisible = true;
      const info = getLegendByTarget(idx);

      scanningOverlay.classList.add("is-hidden");
      trackingDot.classList.add("found");
      trackingLabel.textContent = info.titulo;
      playPauseBtn.classList.remove("hidden");

      animateStageIn(el);
      showLiveContextFor(info);

      const desiredSrc = info.videoSrc || "./assets/animacion.mp4";
      if (muralVideo.dataset.activeTarget !== String(idx)) {
        muralVideo.dataset.activeTarget = String(idx);
        muralVideo.src = desiredSrc;
        muralVideo.load();
      }

      try {
        await muralVideo.play();
      } catch (_) {
        muralVideo.muted = true;
        updateSoundUI();
        muralVideo.play().catch(() => {});
      }
      updatePlayPauseUI();
    });

    el.addEventListener("targetLost", () => {
      if (activeTargetIndex !== idx) return;
      isTargetVisible = false;
      scanningOverlay.classList.remove("is-hidden");
      trackingDot.classList.remove("found");
      trackingLabel.textContent = "Buscando mural...";
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
      playPauseBtn.classList.add("hidden");
      muralVideo.pause();
      updatePlayPauseUI();
    });
  }

  targetEntities.forEach((el) => {
    attachTargetListeners(el, Number(el.dataset.targetIndex || 0));
  });

  minimizeLiveCard.addEventListener("click", () => {
    liveCardMinimized = true;
    liveInfoCard.classList.add("hidden");
    if (isTargetVisible) activeLegendPill.classList.remove("hidden");
  });

  activeLegendPill.addEventListener("click", () => {
    liveCardMinimized = false;
    openStoryDrawer(getLegendByTarget(activeTargetIndex));
  });

  liveReadMoreBtn.addEventListener("click", () => openStoryDrawer(getLegendByTarget(activeTargetIndex)));

  playPauseBtn.addEventListener("click", async () => {
    if (muralVideo.paused) {
      await muralVideo.play().catch(() => {});
    } else {
      muralVideo.pause();
    }
    updatePlayPauseUI();
  });

  soundBtn.addEventListener("click", async () => {
    muralVideo.muted = !muralVideo.muted;
    updateSoundUI();
    if (!muralVideo.muted && isTargetVisible) {
      await muralVideo.play().catch(() => {});
    }
    showToast(muralVideo.muted ? "Sonido silenciado" : "Sonido activado");
  });

  async function acquireCameraStream(targetFacing, previousDeviceId) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { exact: targetFacing } },
      });
      return { stream, switched: true };
    } catch (_) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cams = devices.filter((d) => d.kind === "videoinput");
        const labelPattern =
          targetFacing === "user" ? /front|user|selfie|frontal|facetime/i : /back|rear|environment|trasera|main/i;
        const preferred =
          cams.find((d) => d.deviceId && d.deviceId !== previousDeviceId && labelPattern.test(d.label || "")) ||
          cams.find((d) => d.deviceId && d.deviceId !== previousDeviceId);
        if (preferred) {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { deviceId: { exact: preferred.deviceId } },
          });
          return { stream, switched: true };
        }
      } catch (_) {
        // Ignorar errores de enumerateDevices y pasar al fallback seguro
      }

      const fallbackStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: targetFacing },
      });
      return { stream: fallbackStream, switched: false };
    }
  }

  async function switchCameraFacing() {
    if (!arSystem) {
      showToast("La cámara aún se está iniciando");
      return;
    }
    if (isSwitchingCamera) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("Este navegador no permite cambiar de cámara");
      return;
    }

    isSwitchingCamera = true;
    switchCamBtn.disabled = true;
    const nextIsFront = !isFrontCamera;
    const targetFacing = nextIsFront ? "user" : "environment";
    showToast(nextIsFront ? "Activando cámara frontal (selfie)..." : "Activando cámara trasera...");

    try {
      const oldVideo = (arSystem && arSystem.video) || getWebcamVideoElement();
      const oldTrack = oldVideo && oldVideo.srcObject ? oldVideo.srcObject.getVideoTracks()[0] : null;
      const oldDeviceId = oldTrack && oldTrack.getSettings ? oldTrack.getSettings().deviceId : null;

      // Restablecer estado visual activo antes de reiniciar el rastreador MindAR
      isTargetVisible = false;
      scanningOverlay.classList.remove("is-hidden");
      trackingDot.classList.remove("found");
      trackingLabel.textContent = "Buscando mural...";
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
      playPauseBtn.classList.add("hidden");
      muralVideo.pause();
      updatePlayPauseUI();

      // Liberar el sensor físico actual (obligatorio en iOS Safari y Android antes de abrir la otra cámara)
      if (arSystem.controller) {
        try {
          arSystem.stop();
        } catch (_) {
          if (oldVideo && oldVideo.srcObject) oldVideo.srcObject.getTracks().forEach((t) => t.stop());
          if (oldVideo) oldVideo.remove();
        }
      } else if (oldVideo) {
        if (oldVideo.srcObject) oldVideo.srcObject.getTracks().forEach((t) => t.stop());
        oldVideo.remove();
      }

      const result = await acquireCameraStream(targetFacing, oldDeviceId);
      const effectiveFront = result.switched ? nextIsFront : isFrontCamera;

      const newVideo = document.createElement("video");
      newVideo.setAttribute("autoplay", "");
      newVideo.setAttribute("muted", "");
      newVideo.setAttribute("playsinline", "");
      newVideo.setAttribute("webkit-playsinline", "");
      newVideo.muted = true;
      newVideo.style.position = "absolute";
      newVideo.style.top = "0px";
      newVideo.style.left = "0px";
      newVideo.style.zIndex = "0";
      if (effectiveFront) newVideo.classList.add("selfie-mirror");

      const container = arSystem.container || sceneEl.parentNode || document.body;
      container.appendChild(newVideo);
      arSystem.video = newVideo;

      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Video metadata timeout")), 8000);
        newVideo.addEventListener(
          "loadedmetadata",
          () => {
            clearTimeout(timer);
            newVideo.setAttribute("width", String(newVideo.videoWidth));
            newVideo.setAttribute("height", String(newVideo.videoHeight));
            resolve();
          },
          { once: true }
        );
        newVideo.srcObject = result.stream;
        newVideo.play().catch(() => {});
      });

      isFrontCamera = effectiveFront;
      switchCamBtn.classList.toggle("active", isFrontCamera);
      await arSystem._startAR();
      syncWebcamVideoLayer();

      if (result.switched) {
        showToast(isFrontCamera ? "Modo selfie activado" : "Cámara trasera activada");
      } else {
        showToast("Solo se detectó una cámara disponible en este dispositivo");
      }
    } catch (_) {
      showToast("No se pudo cambiar de cámara; verifica permisos");
    } finally {
      isSwitchingCamera = false;
      switchCamBtn.disabled = false;
    }
  }

  switchCamBtn.addEventListener("click", switchCameraFacing);

  // =========================================================================
  // Museo Interactivo de las 21 Obras
  // =========================================================================
  function renderDrawerItem(item) {
    selectedCatalogItem = item;
    drawerCategory.textContent = item.categoria;
    drawerTitle.textContent = item.titulo;
    drawerImage.src = item.imagen;
    drawerArBadge.classList.toggle("hidden", item.targetIndex === null || item.targetIndex === undefined);
    drawerMeaning.textContent = item.queRepresenta;
    drawerSummary.textContent = item.historia;
    drawerAuthors.textContent = item.autores;
    drawerCharacters.textContent = item.personajes;

    Array.from(legendTabs.children).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.id === item.id);
    });
  }

  function buildFilteredTabs(groupName) {
    currentGroupFilter = groupName;
    const filtered =
      groupName === "Todas" ? catalog : catalog.filter((item) => item.grupo === groupName);

    legendTabs.innerHTML = "";
    filtered.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "legend-tab-btn";
      btn.dataset.id = item.id;
      btn.textContent = item.titulo;
      btn.addEventListener("click", () => renderDrawerItem(item));
      legendTabs.appendChild(btn);
    });

    if (filtered.length > 0) {
      const keepCurrent = filtered.find((i) => selectedCatalogItem && i.id === selectedCatalogItem.id);
      renderDrawerItem(keepCurrent || filtered[0]);
    }
  }

  Array.from(categoryFilters.querySelectorAll(".filter-chip")).forEach((chip) => {
    chip.addEventListener("click", () => {
      Array.from(categoryFilters.children).forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      buildFilteredTabs(chip.dataset.group);
    });
  });

  function openStoryDrawer(item = null) {
    const chosen = item || (isTargetVisible ? getLegendByTarget(activeTargetIndex) : catalog[0]);
    if (chosen) {
      selectedCatalogItem = chosen;
      // Restablecer filtro a Todas para asegurar visibilidad de la obra elegida
      Array.from(categoryFilters.children).forEach((c) => {
        c.classList.toggle("active", c.dataset.group === "Todas");
      });
      buildFilteredTabs("Todas");
      renderDrawerItem(chosen);
    }
    storyDrawer.classList.remove("hidden");
  }

  function closeStoryDrawer() {
    storyDrawer.classList.add("hidden");
  }

  catalogBtn.addEventListener("click", () => openStoryDrawer());
  openCatalogFallback.addEventListener("click", () => openStoryDrawer(catalog[0]));
  drawerBackdrop.addEventListener("click", closeStoryDrawer);
  closeDrawerBtn.addEventListener("click", closeStoryDrawer);

  // =========================================================================
  // Captura Fotográfica Combinada + Marco Institucional
  // =========================================================================
  function getWebcamVideoElement() {
    const videos = Array.from(document.querySelectorAll("video"));
    return videos.find((v) => v.id !== "mural-video" && v.srcObject) || null;
  }

  function isElementMirrored(el) {
    const tf = getComputedStyle(el).transform;
    if (!tf || tf === "none") return false;
    const match = tf.match(/^matrix\(([^,]+),/);
    return match ? parseFloat(match[1]) < 0 : false;
  }

  function drawCover(ctx, source, srcW, srcH, dstW, dstH, mirrorX = false) {
    const srcRatio = srcW / srcH;
    const dstRatio = dstW / dstH;
    let sx = 0, sy = 0, sWidth = srcW, sHeight = srcH;

    if (srcRatio > dstRatio) {
      sWidth = srcH * dstRatio;
      sx = (srcW - sWidth) / 2;
    } else if (srcRatio < dstRatio) {
      sHeight = srcW / dstRatio;
      sy = (srcH - sHeight) / 2;
    }

    ctx.save();
    if (mirrorX) {
      ctx.translate(dstW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, sx, sy, sWidth, sHeight, 0, 0, dstW, dstH);
    ctx.restore();
  }

  function renderPreviewWithOptionalFrame() {
    if (!rawBaseCanvas) return;
    const outW = rawBaseCanvas.width;
    const outH = rawBaseCanvas.height;

    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = outW;
    finalCanvas.height = outH;
    const ctx = finalCanvas.getContext("2d");
    ctx.drawImage(rawBaseCanvas, 0, 0);

    if (frameToggleCheckbox.checked) {
      const border = Math.max(14, Math.round(outW * 0.022));
      const footerH = Math.max(88, Math.round(outH * 0.088));

      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = border;
      ctx.strokeRect(border / 2, border / 2, outW - border, outH - border);

      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = Math.max(3, Math.round(border * 0.2));
      ctx.strokeRect(border * 1.15, border * 1.15, outW - border * 2.3, outH - border * 2.3);

      ctx.fillStyle = "rgba(6, 78, 59, 0.92)";
      ctx.fillRect(border, outH - footerH - border, outW - border * 2, footerH);

      const info = getLegendByTarget(activeTargetIndex);
      const titleFontSize = Math.max(20, Math.round(outW * 0.032));
      const subFontSize = Math.max(14, Math.round(outW * 0.022));

      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${titleFontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.fillText(
        isTargetVisible ? info.titulo : "Mural Leyendas de Santa Cruz",
        border * 2,
        outH - border - footerH * 0.62
      );

      ctx.fillStyle = "#fbbf24";
      ctx.font = `600 ${subFontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(
        "Colegio Británico • Experiencia WebAR",
        border * 2,
        outH - border - footerH * 0.28
      );
    }

    finalCanvas.toBlob(
      (blob) => {
        if (!blob) {
          showToast("No se pudo generar la imagen");
          return;
        }
        if (lastCapturedUrl) URL.revokeObjectURL(lastCapturedUrl);
        lastCapturedBlob = blob;
        lastCapturedUrl = URL.createObjectURL(blob);
        capturedPreview.src = lastCapturedUrl;

        const testFile = new File([blob], "mural-ar-santa-cruz.png", { type: "image/png" });
        const canShareFiles =
          typeof navigator.share === "function" &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [testFile] });

        shareBtn.classList.toggle("hidden", !canShareFiles);
        previewModal.classList.remove("hidden");
      },
      "image/png",
      0.95
    );
  }

  function captureARPhoto() {
    const webcamVideo = getWebcamVideoElement();
    const arCanvas = sceneEl.canvas;

    if (!webcamVideo || !webcamVideo.videoWidth || !arCanvas) {
      showToast("La cámara aún se está iniciando");
      return;
    }

    captureFlash.classList.remove("flash-active");
    void captureFlash.offsetWidth;
    captureFlash.classList.add("flash-active");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const outW = Math.max(arCanvas.width, Math.round(window.innerWidth * dpr));
    const outH = Math.max(arCanvas.height, Math.round(window.innerHeight * dpr));

    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = outW;
    baseCanvas.height = outH;
    const ctx = baseCanvas.getContext("2d");

    const mirrorVideo = isFrontCamera || isElementMirrored(webcamVideo);
    drawCover(ctx, webcamVideo, webcamVideo.videoWidth, webcamVideo.videoHeight, outW, outH, mirrorVideo);
    drawCover(ctx, arCanvas, arCanvas.width, arCanvas.height, outW, outH, isElementMirrored(arCanvas));

    rawBaseCanvas = baseCanvas;
    renderPreviewWithOptionalFrame();
  }

  captureBtn.addEventListener("click", captureARPhoto);
  frameToggleCheckbox.addEventListener("change", renderPreviewWithOptionalFrame);

  downloadBtn.addEventListener("click", () => {
    if (!lastCapturedUrl) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const link = document.createElement("a");
    link.href = lastCapturedUrl;
    link.download = `Mural_Santa_Cruz_AR_${timestamp}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast("Foto guardada en tu dispositivo");
  });

  shareBtn.addEventListener("click", async () => {
    if (!lastCapturedBlob || typeof navigator.share !== "function") return;
    const file = new File([lastCapturedBlob], "Mural_Santa_Cruz_AR.png", { type: "image/png" });
    try {
      await navigator.share({
        title: "Mural Leyendas de Santa Cruz AR",
        text: "¡Mira el mural del Colegio Británico en Realidad Aumentada!",
        files: [file],
      });
    } catch (err) {
      if (err && err.name !== "AbortError") {
        showToast("No se pudo compartir; usa Descargar Foto");
      }
    }
  });

  function closePreview() {
    previewModal.classList.add("hidden");
  }

  retakeBtn.addEventListener("click", closePreview);
  closePreviewBtn.addEventListener("click", closePreview);

  buildFilteredTabs("Todas");
  updateSoundUI();
});
