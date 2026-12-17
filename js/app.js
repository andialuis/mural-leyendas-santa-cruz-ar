/**
 * Mural AR — Orquestador de Interfaz, Cámara y Captura Segura
 * MindAR v1.2.5 + A-Frame v1.5.0 + Museo 21 Obras + Estudio Selfie 2.5D + Privacidad Estudiantil
 * 100% Vanilla JavaScript, gratuito y sin dependencias de pago.
 */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const CONFIG = Object.freeze({
    appVersion: "2.22",
    abacusEndpoint: "https://abacus.jasoncameron.dev",
    abacusNamespace: "colegio-britanico-scz/mural-leyendas-ar",
    targetsMindUrl: "./assets/targets.mind?v=2.22",
    muralLat: -17.763312,
    muralLng: -63.173242,
    muralMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=-17.763312,-63.173242",
    maxCaptureDpr: 2,
    jpegQuality: 0.95,
    scaleMin: 0.42,
    scaleMax: 2.35,
    scaleStep: 0.14,
    defaultWorldScaleRatio: 0.44,
  });

  function safeStorageGet(storage, key) {
    try {
      return storage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(storage, key, value) {
    try {
      storage.setItem(key, value);
    } catch (_) {}
  }

  function safeStorageRemove(storage, key) {
    try {
      storage.removeItem(key);
    } catch (_) {}
  }

  const sceneEl = document.getElementById("ar-scene");
  const muralVideo = document.getElementById("mural-video");
  const arVideoPlanes = Array.from(document.querySelectorAll(".ar-video-plane"));
  const targetEntities = Array.from(document.querySelectorAll(".mural-target"));

  // Elementos HUD / Overlay
  const hudEl = document.getElementById("hud");
  const loadingOverlay = document.getElementById("loading-overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const loadingProgressWrap = document.getElementById("loading-progress-wrap");
  const loadingProgressFill = document.getElementById("loading-progress-fill");
  const retryBtn = document.getElementById("retry-btn");
  const openCatalogFallback = document.getElementById("open-catalog-fallback");
  const directionsFallbackLink = document.getElementById("directions-fallback-link");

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
  const soundAlertBtn = document.getElementById("sound-alert-btn");
  const torchBtn = document.getElementById("torch-btn");
  const companionBtn = document.getElementById("companion-btn");
  const switchCamBtn = document.getElementById("switch-cam-btn");
  const catalogBtn = document.getElementById("catalog-btn");

  // Tarjeta viva contextual
  const liveInfoCard = document.getElementById("live-info-card");
  const liveCardThumb = document.getElementById("live-card-thumb");
  const legendPillTag = document.getElementById("legend-pill-tag");
  const liveCardTitle = document.getElementById("live-card-title");
  const liveCardMeaning = document.getElementById("live-card-meaning");
  const liveReadMoreBtn = document.getElementById("live-read-more-btn");
  const livePoseBtn = document.getElementById("live-pose-btn");
  const toggleWallMediaBtn = document.getElementById("toggle-wall-media-btn");
  const minimizeLiveCard = document.getElementById("minimize-live-card");

  // Estudio Selfie / Foto 3D
  const dragStage = document.getElementById("drag-stage");
  const companionRig = document.getElementById("companion-rig");
  const companionCharacter = document.getElementById("companion-character");
  const companionDock = document.getElementById("companion-dock");
  const companionChips = document.getElementById("companion-chips");
  const charScaleDownBtn = document.getElementById("char-scale-down");
  const charScaleUpBtn = document.getElementById("char-scale-up");
  const charRotateBtn = document.getElementById("char-rotate-btn");
  const charResetBtn = document.getElementById("char-reset-btn");
  const closeCompanionBtn = document.getElementById("close-companion-btn");
  const poseDistanceGuide = document.getElementById("pose-distance-guide");
  const poseZoneFrame = document.getElementById("pose-zone-frame");
  const poseDistanceText = document.getElementById("pose-distance-text");

  const activeLegendPill = document.getElementById("active-legend-pill");
  const pillTagMini = document.getElementById("pill-tag-mini");
  const legendPillTitle = document.getElementById("legend-pill-title");

  const captureBtn = document.getElementById("capture-btn");
  const shutterLockIcon = document.getElementById("shutter-lock-icon");
  const captureCaption = document.getElementById("capture-caption");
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
  const drawerPoseBtn = document.getElementById("drawer-pose-btn");
  const openMapsLink = document.getElementById("open-maps-link");
  const locateDistanceBtn = document.getElementById("locate-distance-btn");
  const geoDistanceBadge = document.getElementById("geo-distance-badge");
  const drawerMeaning = document.getElementById("drawer-meaning");
  const drawerSummary = document.getElementById("drawer-summary");
  const drawerAuthors = document.getElementById("drawer-authors");
  const drawerCharacters = document.getElementById("drawer-characters");

  // Modal Previsualización y Transformador IA (JPG HD)
  const previewModal = document.getElementById("preview-modal");
  const capturedPreview = document.getElementById("captured-preview");
  const animateLoadingBadge = document.getElementById("animate-loading-badge");
  const animateLoadingText = document.getElementById("animate-loading-text");
  const resetStaticBtn = document.getElementById("reset-static-btn");
  const animateStyleButtons = Array.from(document.querySelectorAll(".animate-style-btn"));
  const frameToggleCheckbox = document.getElementById("frame-toggle-checkbox");
  const downloadBtn = document.getElementById("download-btn");
  const shareBtn = document.getElementById("share-btn");
  const retakeBtn = document.getElementById("retake-btn");
  const closePreviewBtn = document.getElementById("close-preview-btn");
  const aiConsentModal = document.getElementById("ai-consent-modal");
  const aiConsentAccept = document.getElementById("ai-consent-accept");
  const aiConsentCancel = document.getElementById("ai-consent-cancel");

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
  let wallShowVideo = false;
  let companionActive = false;
  let companionCharId = "duende";
  let companionNorm = { nx: 0.54, ny: -0.22 };
  let companionScale = 1.0;
  let companionRotY = -8;
  let lastDrawerTrigger = null;
  let lastPreviewTrigger = null;
  let pausedByVisibility = false;
  let activeAnimationStyle = null;
  let isGeneratingAnimation = false;
  let targetTransitionToken = 0;
  let previewAbortController = null;
  let cancelAiConsentFn = null;
  let isTorchOn = false;
  let cameraFailed = false;
  let loadingPct = 14;
  const styledImageCache = new Map();
  const styledExportCache = new Map();

  function releaseCanvasMemory(canvas) {
    if (!canvas) return;
    canvas.width = 0;
    canvas.height = 0;
  }

  function syncBackgroundInert() {
    const consentOpen = Boolean(aiConsentModal && !aiConsentModal.classList.contains("hidden"));
    const previewOpen = Boolean(previewModal && !previewModal.classList.contains("hidden"));
    const drawerOpen = Boolean(storyDrawer && !storyDrawer.classList.contains("hidden"));
    const anyModalOpen = consentOpen || previewOpen || drawerOpen;

    if (hudEl) {
      hudEl.inert = anyModalOpen;
      if (anyModalOpen) hudEl.setAttribute("aria-hidden", "true");
      else hudEl.removeAttribute("aria-hidden");
    }
    if (previewModal) {
      previewModal.inert = consentOpen;
      if (consentOpen) previewModal.setAttribute("aria-hidden", "true");
      else previewModal.removeAttribute("aria-hidden");
    }
  }

  function getFocusableInDialog(dialogEl) {
    if (!dialogEl) return [];
    return Array.from(
      dialogEl.querySelectorAll(
        'button:not([disabled]):not(.hidden), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((node) => {
      if (node.closest(".hidden")) return false;
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
  }

  function trapFocusInDialog(e, dialogEl) {
    if (e.key !== "Tab" || !dialogEl || dialogEl.classList.contains("hidden")) return false;
    const focusables = getFocusableInDialog(dialogEl);
    if (!focusables.length) return false;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (!dialogEl.contains(document.activeElement) || document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (!dialogEl.contains(document.activeElement) || document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
    return true;
  }

  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), duration);
  }

  function syncSoundAlertVisibility() {
    const info = getLegendByTarget(activeTargetIndex);
    const hasSpokenAudio = !!(info && info.isStackedAlpha);
    const shouldPrompt = isTargetVisible && wallShowVideo && hasSpokenAudio && muralVideo.muted;
    if (soundAlertBtn) soundAlertBtn.classList.toggle("hidden", !shouldPrompt);
    soundBtn.classList.toggle("needs-audio", shouldPrompt);
  }

  function updateSoundUI() {
    const muted = muralVideo.muted;
    iconMuted.classList.toggle("hidden", !muted);
    iconUnmuted.classList.toggle("hidden", muted);
    soundBtn.classList.toggle("active", !muted);
    syncSoundAlertVisibility();
  }

  function updatePlayPauseUI() {
    const paused = muralVideo.paused;
    iconPause.classList.toggle("hidden", paused);
    iconPlay.classList.toggle("hidden", !paused);
  }

  async function playVideoWithMuteFallback(videoEl) {
    if (!videoEl) return;
    try {
      await videoEl.play();
    } catch (_) {
      videoEl.muted = true;
      updateSoundUI();
      videoEl.play().catch(() => {});
    }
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

  function resizeVideoPlanesForMetadata() {
    if (!muralVideo.videoWidth || !muralVideo.videoHeight) return;
    const activeInfo = getLegendByTarget(activeTargetIndex);
    const isStacked = !!(activeInfo && activeInfo.isStackedAlpha);
    const displayH = isStacked ? muralVideo.videoHeight / 2 : muralVideo.videoHeight;
    const ratio = displayH / muralVideo.videoWidth;
    let planeW = ratio > 1.25 ? 0.72 : 0.94;
    let planeH = planeW * ratio;
    if (planeH > 1.18) {
      planeH = 1.18;
      planeW = planeH / ratio;
    }
    const activeTargetEl = document.getElementById(`mural-target-${activeTargetIndex}`);
    const activePlane = activeTargetEl ? activeTargetEl.querySelector(".ar-video-plane") : null;
    const planesToResize = activePlane ? [activePlane] : arVideoPlanes;
    planesToResize.forEach((plane) => {
      plane.setAttribute("width", planeW.toFixed(4));
      plane.setAttribute("height", planeH.toFixed(4));
    });
  }

  muralVideo.addEventListener("loadedmetadata", resizeVideoPlanesForMetadata);

  fetch(CONFIG.targetsMindUrl, { method: "HEAD" })
    .then((res) => {
      if (!res.ok) openCatalogFallback.classList.remove("hidden");
    })
    .catch(() => openCatalogFallback.classList.remove("hidden"));

  sceneEl.addEventListener("loaded", () => {
    arSystem = sceneEl.systems["mindar-image-system"];
  });

  function getWebcamVideoElement() {
    const videos = Array.from(document.querySelectorAll("video"));
    return videos.find((v) => v.id !== "mural-video" && v.srcObject) || null;
  }

  function getActiveCameraTrack() {
    const camVideo = (arSystem && arSystem.video) || getWebcamVideoElement();
    if (!camVideo || !camVideo.srcObject || typeof camVideo.srcObject.getVideoTracks !== "function") {
      return null;
    }
    return camVideo.srcObject.getVideoTracks()[0] || null;
  }

  function syncTorchAvailability() {
    if (!torchBtn) return;
    const track = getActiveCameraTrack();
    let supportsTorch = false;
    if (track && !isFrontCamera && typeof track.getCapabilities === "function") {
      try {
        const caps = track.getCapabilities();
        supportsTorch = Boolean(caps && caps.torch);
      } catch (_) {
        supportsTorch = false;
      }
    }
    if (!supportsTorch) {
      isTorchOn = false;
      torchBtn.classList.remove("active");
      torchBtn.setAttribute("aria-pressed", "false");
    }
    torchBtn.classList.toggle("hidden", !supportsTorch);
  }

  async function setTorchEnabled(enable, silent = false) {
    if (!torchBtn) return;
    const track = getActiveCameraTrack();
    if (!track || typeof track.applyConstraints !== "function") {
      isTorchOn = false;
      torchBtn.classList.remove("active");
      torchBtn.setAttribute("aria-pressed", "false");
      return;
    }
    try {
      await track.applyConstraints({ advanced: [{ torch: Boolean(enable) }] });
      isTorchOn = Boolean(enable);
      torchBtn.classList.toggle("active", isTorchOn);
      torchBtn.setAttribute("aria-pressed", String(isTorchOn));
      if (!silent) {
        showToast(isTorchOn ? "Linterna encendida para iluminar el mural" : "Linterna apagada");
      }
    } catch (_) {
      isTorchOn = false;
      torchBtn.classList.remove("active");
      torchBtn.setAttribute("aria-pressed", "false");
      if (!silent) showToast("La linterna no está disponible en esta cámara");
    }
  }

  if (torchBtn) {
    torchBtn.addEventListener("click", () => {
      setTorchEnabled(!isTorchOn, false);
    });
  }

  const loadingProgressInterval = setInterval(() => {
    if (!loadingProgressFill || loadingOverlay.classList.contains("hidden")) {
      clearInterval(loadingProgressInterval);
      return;
    }
    loadingPct = Math.min(90, loadingPct + Math.max(2, (92 - loadingPct) * 0.16));
    loadingProgressFill.style.width = `${loadingPct.toFixed(0)}%`;
  }, 260);

  function syncWebcamVideoLayer() {
    const camVideo = (arSystem && arSystem.video) || getWebcamVideoElement();
    if (!camVideo) return;
    camVideo.style.zIndex = "0";
    camVideo.setAttribute("aria-hidden", "true");
    camVideo.classList.toggle("selfie-mirror", isFrontCamera);
    if (
      camVideo.srcObject &&
      window.MURAL_AR_UTILS &&
      typeof window.MURAL_AR_UTILS.enableContinuousAutofocus === "function"
    ) {
      window.MURAL_AR_UTILS.enableContinuousAutofocus(camVideo.srcObject);
    }
    syncTorchAvailability();
  }

  sceneEl.addEventListener("arReady", () => {
    cameraFailed = false;
    document.body.classList.remove("virtual-studio-mode");
    clearInterval(loadingProgressInterval);
    if (loadingProgressFill) loadingProgressFill.style.width = "100%";
    syncWebcamVideoLayer();
    loadingOverlay.classList.add("fade-out");
    setTimeout(() => loadingOverlay.classList.add("hidden"), 450);
  });

  sceneEl.addEventListener("arError", () => {
    cameraFailed = true;
    clearInterval(loadingProgressInterval);
    if (loadingProgressWrap) loadingProgressWrap.classList.add("hidden");
    const spinner = loadingOverlay.querySelector(".spinner");
    if (spinner) spinner.classList.add("hidden");
    overlayTitle.textContent = "Activa la cámara o explora el Museo Digital";
    overlayMessage.textContent =
      "Asegúrate de usar HTTPS y otorgar permiso de cámara. Mientras tanto, puedes explorar las 21 obras y posar sus personajes en el Estudio Virtual 3D.";
    retryBtn.classList.remove("hidden");
    openCatalogFallback.classList.remove("hidden");
    if (directionsFallbackLink) directionsFallbackLink.classList.remove("hidden");
    syncScanningVisibility();
  });

  retryBtn.addEventListener("click", () => {
    safeStorageSet(sessionStorage, "mural_ar_skip_hit", "1");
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
    const reloadSkip = safeStorageGet(sessionStorage, "mural_ar_skip_hit") === "1";
    safeStorageRemove(sessionStorage, "mural_ar_skip_hit");
    const sessionCounted = safeStorageGet(sessionStorage, "mural_ar_session_counted") === "1";
    const skipHit = reloadSkip || sessionCounted;

    const action = skipHit ? "get" : "hit";
    const endpoint = `${CONFIG.abacusEndpoint}/${action}/${CONFIG.abacusNamespace}`;

    let count = null;
    try {
      const data = await fetchJsonWithTimeout(endpoint, 4000);
      if (data && typeof data.value === "number" && Number.isFinite(data.value)) {
        count = data.value;
        safeStorageSet(sessionStorage, "mural_ar_session_counted", "1");
        safeStorageSet(localStorage, "mural_ar_local_visits", String(count));
      }
    } catch (_) {
      // Respaldo local offline sin mezclar servicios externos
    }

    if (count === null) {
      const cached = parseInt(safeStorageGet(localStorage, "mural_ar_local_visits") || "0", 10);
      const safeCached = Number.isFinite(cached) ? cached : 0;
      count = skipHit ? Math.max(1, safeCached) : safeCached + 1;
      safeStorageSet(sessionStorage, "mural_ar_session_counted", "1");
      safeStorageSet(localStorage, "mural_ar_local_visits", String(count));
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
  // Animación de Aparición 3D en Muro + Estudio Selfie + Bloqueo Privacidad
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
      dur: 520,
      easing: "easeOutCubic",
    });

    const charEl = targetEl.querySelector(".ar-wall-character");
    if (charEl) {
      charEl.removeAttribute("animation__popz");
      charEl.setAttribute("position", "0 -0.02 0.01");
      charEl.setAttribute("animation__popz", {
        property: "position",
        from: "0 -0.02 0.01",
        to: "0 -0.02 0.10",
        dur: 600,
        easing: "easeOutCubic",
      });
    }

    const glow = targetEl.querySelector(".ar-glow-frame");
    if (glow) {
      glow.removeAttribute("animation__pulse");
      glow.setAttribute("visible", "false");
    }
  }

  function showLiveContextFor(info) {
    liveCardThumb.src = info.imagen;
    legendPillTag.textContent = info.categoria;
    pillTagMini.textContent = info.categoria;
    liveCardTitle.textContent = info.titulo;
    legendPillTitle.textContent = info.titulo;
    liveCardMeaning.textContent = info.queRepresenta;

    if (companionActive) {
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
    } else if (liveCardMinimized) {
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.remove("hidden");
    } else {
      activeLegendPill.classList.add("hidden");
      liveInfoCard.classList.remove("hidden");
    }
  }

  let spotlightTex = null;
  function getSpotlightTexture() {
    if (spotlightTex) return spotlightTex;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const rad = g.createRadialGradient(128, 128, 8, 128, 128, 124);
    rad.addColorStop(0, "rgba(103, 232, 249, 0.56)");
    rad.addColorStop(0.45, "rgba(34, 211, 238, 0.24)");
    rad.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, 256, 256);
    spotlightTex = new THREE.CanvasTexture(c);
    spotlightTex.colorSpace = THREE.SRGBColorSpace;
    return spotlightTex;
  }

  function ensureStudentSpotlight(targetEl, show) {
    const stage = targetEl && targetEl.querySelector(".ar-stage");
    if (!stage) return;
    let spot = stage.querySelector(".ar-student-spotlight");
    if (!spot && show) {
      spot = document.createElement("a-entity");
      spot.className = "ar-student-spotlight";
      spot.setAttribute("position", "0 0.02 0.015");
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.35),
        new THREE.MeshBasicMaterial({
          map: getSpotlightTexture(),
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        })
      );
      spot.setObject3D("mesh", mesh);
      spot.setAttribute("animation__breathe", {
        property: "scale",
        from: "0.94 0.94 1",
        to: "1.06 1.06 1",
        dir: "alternate",
        dur: 2100,
        loop: true,
        easing: "easeInOutSine",
      });
      stage.appendChild(spot);
    }
    if (spot) spot.setAttribute("visible", String(!!show));

    let holoEl = stage.querySelector(".ar-holo-emitter");
    if (!holoEl && show) {
      holoEl = document.createElement("a-entity");
      holoEl.className = "ar-holo-emitter";
      holoEl.setAttribute("position", "0 -0.49 0.05");
      holoEl.setAttribute("holo-projector", "");
      stage.appendChild(holoEl);
    }
    if (holoEl) holoEl.setAttribute("visible", String(!!show));
  }

  function isStudentHologramVisible() {
    const info = getLegendByTarget(activeTargetIndex);
    if (isTargetVisible && wallShowVideo && info && info.isStackedAlpha) {
      return true;
    }
    return targetEntities.some((el) => {
      const idx = Number(el.dataset.targetIndex || 0);
      const item = getLegendByTarget(idx);
      if (!item || !item.isStackedAlpha) return false;
      const vidEl = el.querySelector(".ar-video-plane");
      const objVis = vidEl && vidEl.object3D ? vidEl.object3D.visible : false;
      const parentVis = el.object3D ? el.object3D.visible : false;
      return Boolean(vidEl && vidEl.getAttribute("visible") === "true" && objVis && parentVis);
    });
  }

  function syncCaptureLockUI() {
    const locked = isStudentHologramVisible();
    if (captureBtn) {
      captureBtn.classList.toggle("is-locked", locked);
      captureBtn.setAttribute("aria-disabled", String(locked));
      captureBtn.setAttribute(
        "aria-label",
        locked
          ? "Captura bloqueada mientras se muestra el holograma de un estudiante"
          : "Tomar fotografía con Realidad Aumentada"
      );
    }
    if (shutterLockIcon) shutterLockIcon.classList.toggle("hidden", !locked);
    if (captureCaption) {
      captureCaption.textContent = locked ? "Foto deshabilitada con estudiantes" : "Capturar Foto / Selfie";
      captureCaption.classList.toggle("is-locked", locked);
    }
  }

  function syncWallTargetMediaMode(targetEl) {
    if (!targetEl) return;
    const charEl = targetEl.querySelector(".ar-wall-character");
    const vidEl = targetEl.querySelector(".ar-video-plane");
    const targetIdx =
      targetEl.dataset && targetEl.dataset.targetIndex !== undefined
        ? Number(targetEl.dataset.targetIndex)
        : activeTargetIndex;
    const info = getLegendByTarget(targetIdx);
    const hasWallVideo = Boolean(info && info.videoSrc);
    const isStacked = !!(info && info.isStackedAlpha);

    if (!hasWallVideo && wallShowVideo) {
      wallShowVideo = false;
    }

    if (charEl) charEl.setAttribute("visible", String(!wallShowVideo));
    if (vidEl) {
      vidEl.setAttribute(
        "material",
        isStacked
          ? "shader: stacked-alpha; src: #mural-video; transparent: true;"
          : "shader: flat; src: #mural-video; transparent: true; alphaTest: 0.02;"
      );
      vidEl.setAttribute("visible", String(wallShowVideo && hasWallVideo));
    }
    if (wallShowVideo && isStacked && window.MURAL_AR_UTILS) {
      window.MURAL_AR_UTILS.triggerHoloTeleport();
    }
    ensureStudentSpotlight(targetEl, wallShowVideo && isStacked);
    if (toggleWallMediaBtn) {
      toggleWallMediaBtn.classList.toggle("hidden", !hasWallVideo);
      if (hasWallVideo) {
        toggleWallMediaBtn.textContent = wallShowVideo
          ? "Ver Personaje del Mural"
          : isStacked
            ? "Ver Holograma (sin fondo)"
            : "Ver Animación";
      }
    }
    playPauseBtn.classList.toggle("hidden", !wallShowVideo || !isTargetVisible || !hasWallVideo);
    updateSoundUI();
    resizeVideoPlanesForMetadata();
    syncCaptureLockUI();
  }

  function syncScanningVisibility() {
    const hide = isTargetVisible || companionActive || cameraFailed;
    scanningOverlay.classList.toggle("is-hidden", hide);
  }

  function syncPoseGuideUI() {
    if (!poseDistanceGuide) return;
    const showGuide = companionActive && !cameraFailed;
    poseDistanceGuide.classList.toggle("hidden", !showGuide);
    if (!showGuide) return;

    const charOnLeft = companionNorm.nx < 0;
    if (poseZoneFrame) {
      poseZoneFrame.classList.toggle("side-left", !charOnLeft);
      poseZoneFrame.classList.toggle("side-right", charOnLeft);
    }
    if (poseDistanceText) {
      if (isFrontCamera) {
        poseDistanceText.textContent = "Selfie (~1 m) • Ubícate a la par en el recuadro";
      } else if (companionScale > 1.28) {
        poseDistanceText.textContent = "Ideal: 2.5–3.0 m • Alinea tus pies con la línea verde";
      } else if (companionScale < 0.78) {
        poseDistanceText.textContent = "Ideal: 1.4–1.8 m • Alinea tus pies con la línea verde";
      } else {
        poseDistanceText.textContent = "Ideal: 2.0–2.5 m • Alinea tus pies con la base del personaje";
      }
    }
  }

  function getCompanionProjection() {
    const cam = sceneEl && sceneEl.camera;
    const near = cam && cam.near ? cam.near : 10;
    const fovDeg = cam && cam.fov ? cam.fov : 45;
    const aspect =
      cam && cam.aspect ? cam.aspect : window.innerWidth / Math.max(1, window.innerHeight);
    const depth = Math.max(220, near * 24);
    const visibleH = 2 * depth * Math.tan((fovDeg * Math.PI) / 360);
    const visibleW = visibleH * aspect;
    return { depth, visibleW, visibleH };
  }

  function applyCompanionTransform() {
    if (!companionRig || !companionCharacter) return;
    const { depth, visibleW, visibleH } = getCompanionProjection();
    const posX = companionNorm.nx * (visibleW * 0.42);
    const posY = companionNorm.ny * (visibleH * 0.36);
    const comp = companionCharacter.components && companionCharacter.components["ar-character-3d"];
    const meshW =
      comp && comp.instance && typeof comp.instance.getMeshWidth === "function"
        ? comp.instance.getMeshWidth()
        : 0.72;
    const baseScale = Math.min(
      visibleH * CONFIG.defaultWorldScaleRatio,
      (visibleW * 0.52) / Math.max(0.36, meshW)
    );
    const worldScale = baseScale * companionScale;

    companionRig.setAttribute("position", `${posX.toFixed(2)} ${posY.toFixed(2)} ${(-depth).toFixed(2)}`);
    companionRig.setAttribute("rotation", `0 ${companionRotY.toFixed(1)} 0`);
    companionCharacter.setAttribute(
      "ar-character-3d",
      `character: ${companionCharId}; scaleFactor: ${worldScale.toFixed(2)}`
    );
    syncPoseGuideUI();
  }

  function renderCompanionChips() {
    if (!companionChips || !window.MURAL_AR_CHARACTERS) return;
    companionChips.innerHTML = "";
    window.MURAL_AR_CHARACTERS.catalog.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-chip";
      btn.dataset.char = item.id;
      btn.textContent = item.label;
      const isActive = item.id === companionCharId;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
      btn.addEventListener("click", () => {
        companionCharId = item.id;
        applyCompanionTransform();
        renderCompanionChips();
        if (companionActive) {
          trackingDot.classList.add("found");
          trackingLabel.textContent = `AR: ${item.label}`;
        }
        showToast(`${item.label} del mural en escena`);
      });
      companionChips.appendChild(btn);
    });
  }

  function getDefaultCompanionPose() {
    if (cameraFailed) return { nx: 0, ny: -0.1 };
    const isLandscape = window.innerWidth > window.innerHeight;
    if (isLandscape) {
      return { nx: isFrontCamera ? 0.34 : 0.38, ny: isFrontCamera ? -0.14 : -0.2 };
    }
    return { nx: isFrontCamera ? 0.5 : 0.54, ny: isFrontCamera ? -0.14 : -0.22 };
  }

  function setCompanionActive(active, preferredCharId = null) {
    companionActive = !!active;
    if (preferredCharId) companionCharId = preferredCharId;
    if (companionActive) {
      if (cameraFailed) {
        document.body.classList.add("virtual-studio-mode");
        loadingOverlay.classList.remove("fade-out");
        loadingOverlay.classList.add("hidden");
      }
      if (wallShowVideo) {
        wallShowVideo = false;
        muralVideo.pause();
        const activeEl = document.getElementById(`mural-target-${activeTargetIndex}`);
        if (activeEl) syncWallTargetMediaMode(activeEl);
      }
      if (companionRig) companionRig.setAttribute("visible", "true");
      const defaults = getDefaultCompanionPose();
      companionNorm.nx = defaults.nx;
      companionNorm.ny = defaults.ny;
      companionScale = 1.0;
      companionRotY = -8;
      applyCompanionTransform();
      renderCompanionChips();
    } else if (cameraFailed) {
      document.body.classList.remove("virtual-studio-mode");
      loadingOverlay.classList.remove("hidden", "fade-out");
    }
    if (companionRig) companionRig.setAttribute("visible", String(companionActive));
    if (companionDock) companionDock.classList.toggle("hidden", !companionActive);
    if (dragStage) dragStage.classList.toggle("hidden", !companionActive);
    if (companionBtn) companionBtn.classList.toggle("active", companionActive);
    syncScanningVisibility();
    syncPoseGuideUI();
    syncCaptureLockUI();

    if (companionActive) {
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
      if (soundAlertBtn) soundAlertBtn.classList.add("hidden");
      const label = window.MURAL_AR_CHARACTERS ? window.MURAL_AR_CHARACTERS.getLabel(companionCharId) : "Personaje del Mural";
      trackingDot.classList.add("found");
      trackingLabel.textContent = cameraFailed ? `Estudio 3D: ${label}` : `AR: ${label}`;
    } else if (isTargetVisible) {
      const info = getLegendByTarget(activeTargetIndex);
      trackingDot.classList.add("found");
      trackingLabel.textContent = info.titulo;
      showLiveContextFor(info);
      syncSoundAlertVisibility();
    } else {
      trackingDot.classList.remove("found");
      trackingLabel.textContent = cameraFailed ? "Modo Museo sin cámara" : "Buscando mural...";
    }
  }

  if (companionBtn) {
    companionBtn.addEventListener("click", () => {
      const mapChar = window.MURAL_AR_CHARACTERS && window.MURAL_AR_CHARACTERS.byTargetIndex;
      const defaultChar = isTargetVisible && mapChar ? mapChar[activeTargetIndex] || "duende" : companionCharId;
      setCompanionActive(!companionActive, defaultChar);
    });
  }

  function resetCompanionPose(announce = true) {
    const defaults = getDefaultCompanionPose();
    companionNorm.nx = defaults.nx;
    companionNorm.ny = defaults.ny;
    companionScale = 1.0;
    companionRotY = -8;
    applyCompanionTransform();
    if (announce) showToast("Tamaño y ubicación a la par restablecidos");
  }

  if (closeCompanionBtn) closeCompanionBtn.addEventListener("click", () => setCompanionActive(false));
  if (charScaleDownBtn) {
    charScaleDownBtn.addEventListener("click", () => {
      companionScale = Math.max(CONFIG.scaleMin, companionScale - CONFIG.scaleStep);
      applyCompanionTransform();
    });
  }
  if (charScaleUpBtn) {
    charScaleUpBtn.addEventListener("click", () => {
      companionScale = Math.min(CONFIG.scaleMax, companionScale + CONFIG.scaleStep);
      applyCompanionTransform();
    });
  }
  if (charRotateBtn) {
    charRotateBtn.addEventListener("click", () => {
      companionRotY = (companionRotY + 45) % 360;
      applyCompanionTransform();
    });
  }
  if (charResetBtn) {
    charResetBtn.addEventListener("click", () => resetCompanionPose(true));
  }

  if (dragStage) {
    const activePointers = new Map();
    let prevPinchDist = 0;
    let prevPinchAngle = 0;
    let reanchorSinglePointer = false;
    let tapCandidate = { time: 0, x: 0, y: 0, moved: false };
    let lastTapCompletedAt = 0;

    function getTwoPointerMetrics() {
      const pts = Array.from(activePointers.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      return {
        dist: Math.hypot(dx, dy),
        angle: Math.atan2(dy, dx),
      };
    }

    dragStage.addEventListener("pointerdown", (e) => {
      if (!companionActive) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        dragStage.setPointerCapture(e.pointerId);
      } catch (_) {}

      if (activePointers.size === 1) {
        reanchorSinglePointer = false;
        tapCandidate = { time: performance.now(), x: e.clientX, y: e.clientY, moved: false };
      } else if (activePointers.size === 2) {
        reanchorSinglePointer = false;
        tapCandidate.moved = true;
        const m = getTwoPointerMetrics();
        prevPinchDist = m.dist;
        prevPinchAngle = m.angle;
      }
    });

    dragStage.addEventListener("pointermove", (e) => {
      if (!companionActive || !activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        if (reanchorSinglePointer) {
          reanchorSinglePointer = false;
          return;
        }
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        if (Math.hypot(e.clientX - tapCandidate.x, e.clientY - tapCandidate.y) > 14) {
          tapCandidate.moved = true;
        }
        companionNorm.nx = Math.max(
          -0.92,
          Math.min(0.92, companionNorm.nx + (dx / Math.max(320, window.innerWidth)) * 2.2)
        );
        companionNorm.ny = Math.max(
          -0.82,
          Math.min(0.82, companionNorm.ny - (dy / Math.max(480, window.innerHeight)) * 2.5)
        );
        applyCompanionTransform();
      } else if (activePointers.size === 2) {
        const m = getTwoPointerMetrics();
        if (prevPinchDist > 8 && m.dist > 8) {
          const ratio = m.dist / prevPinchDist;
          companionScale = Math.max(
            CONFIG.scaleMin,
            Math.min(CONFIG.scaleMax, companionScale * ratio)
          );
          let deltaRad = m.angle - prevPinchAngle;
          if (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
          if (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
          companionRotY = (companionRotY + (deltaRad * 180) / Math.PI) % 360;
          applyCompanionTransform();
        }
        prevPinchDist = m.dist;
        prevPinchAngle = m.angle;
      }
    });

    const endPointer = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      const prevCount = activePointers.size;
      const wasSingle = prevCount === 1;
      activePointers.delete(e.pointerId);
      if (activePointers.size === 2) {
        const m = getTwoPointerMetrics();
        prevPinchDist = m.dist;
        prevPinchAngle = m.angle;
      } else {
        prevPinchDist = 0;
        if (prevCount >= 2 && activePointers.size === 1) {
          reanchorSinglePointer = true;
          tapCandidate.moved = true;
        }
      }

      if (wasSingle && e.type === "pointerup" && !tapCandidate.moved) {
        const now = performance.now();
        if (now - tapCandidate.time < 260) {
          if (now - lastTapCompletedAt < 320) {
            resetCompanionPose(true);
            lastTapCompletedAt = 0;
          } else {
            lastTapCompletedAt = now;
          }
        }
      }
    };

    dragStage.addEventListener("pointerup", endPointer);
    dragStage.addEventListener("pointercancel", endPointer);
  }

  window.addEventListener("resize", () => {
    if (companionActive) applyCompanionTransform();
  });
  if (companionCharacter) {
    companionCharacter.addEventListener("mural-character-resized", () => {
      if (companionActive) applyCompanionTransform();
    });
  }

  function attachTargetListeners(el, idx) {
    el.addEventListener("targetFound", async () => {
      const myToken = ++targetTransitionToken;
      targetEntities.forEach((other) => {
        if (other !== el) other.dataset.tracked = "false";
      });
      el.dataset.tracked = "true";
      activeTargetIndex = idx;
      isTargetVisible = true;
      if (companionActive) setCompanionActive(false);
      const info = getLegendByTarget(idx);

      syncScanningVisibility();
      trackingDot.classList.add("found");
      trackingLabel.textContent = info.titulo;
      syncWallTargetMediaMode(el);

      animateStageIn(el);
      showLiveContextFor(info);

      if (info && info.videoSrc) {
        const versionedSrc = info.videoSrc.includes("?")
          ? info.videoSrc
          : `${info.videoSrc}?v=${CONFIG.appVersion}`;
        if (muralVideo.dataset.activeTarget !== String(idx) || !muralVideo.getAttribute("src").includes("?v=")) {
          muralVideo.dataset.activeTarget = String(idx);
          muralVideo.src = versionedSrc;
          muralVideo.load();
        }
        if (wallShowVideo) {
          await playVideoWithMuteFallback(muralVideo);
          if (myToken !== targetTransitionToken || !isTargetVisible || activeTargetIndex !== idx) {
            muralVideo.pause();
            updatePlayPauseUI();
            return;
          }
        }
      } else {
        muralVideo.pause();
      }
      updatePlayPauseUI();
    });

    el.addEventListener("targetLost", () => {
      el.dataset.tracked = "false";
      if (activeTargetIndex !== idx) return;
      targetTransitionToken++;
      isTargetVisible = false;
      ensureStudentSpotlight(el, false);
      const vidEl = el.querySelector(".ar-video-plane");
      if (vidEl) vidEl.setAttribute("visible", "false");
      syncScanningVisibility();
      if (!companionActive) {
        trackingDot.classList.remove("found");
        trackingLabel.textContent = "Buscando mural...";
      }
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
      playPauseBtn.classList.add("hidden");
      muralVideo.pause();
      updatePlayPauseUI();
      updateSoundUI();
      syncCaptureLockUI();
    });
  }

  targetEntities.forEach((el) => {
    attachTargetListeners(el, Number(el.dataset.targetIndex || 0));
  });

  if (toggleWallMediaBtn) {
    toggleWallMediaBtn.addEventListener("click", async () => {
      wallShowVideo = !wallShowVideo;
      const activeEl = document.getElementById(`mural-target-${activeTargetIndex}`);
      syncWallTargetMediaMode(activeEl);
      if (wallShowVideo && isTargetVisible) {
        await playVideoWithMuteFallback(muralVideo);
      } else {
        muralVideo.pause();
      }
      updatePlayPauseUI();
    });
  }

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
  if (livePoseBtn) {
    livePoseBtn.addEventListener("click", () => {
      const mapChar = window.MURAL_AR_CHARACTERS && window.MURAL_AR_CHARACTERS.byTargetIndex;
      const charId = (mapChar && mapChar[activeTargetIndex]) || "duende";
      setCompanionActive(true, charId);
      const label = window.MURAL_AR_CHARACTERS
        ? window.MURAL_AR_CHARACTERS.getLabel(charId)
        : "Personaje del Mural";
      showToast(`Posando a la par de ${label} (2.0–2.5 m)`);
    });
  }

  playPauseBtn.addEventListener("click", async () => {
    if (muralVideo.paused) {
      await muralVideo.play().catch(() => {});
    } else {
      muralVideo.pause();
    }
    updatePlayPauseUI();
  });

  async function toggleStudentAudio(forceUnmute = false) {
    muralVideo.muted = forceUnmute ? false : !muralVideo.muted;
    updateSoundUI();
    if (!muralVideo.muted && isTargetVisible) {
      await muralVideo.play().catch(() => {});
    }
    showToast(muralVideo.muted ? "Sonido silenciado" : "Sonido activado");
  }

  soundBtn.addEventListener("click", () => toggleStudentAudio(false));
  if (soundAlertBtn) {
    soundAlertBtn.addEventListener("click", () => toggleStudentAudio(true));
  }

  // =========================================================================
  // Cambio Real de Cámara (Trasera <-> Frontal / Selfie)
  // =========================================================================
  async function acquireCameraStream(targetFacing, previousDeviceId) {
    const hdResolution = { width: { ideal: 1280 }, height: { ideal: 720 } };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { exact: targetFacing }, ...hdResolution },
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
            video: { deviceId: { exact: preferred.deviceId }, ...hdResolution },
          });
          return { stream, switched: true };
        }
      } catch (_) {}

      const fallbackStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: targetFacing, ...hdResolution },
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

    let acquiredStream = null;
    let createdVideo = null;

    try {
      if (isTorchOn) {
        await setTorchEnabled(false, true);
      }
      const oldVideo = (arSystem && arSystem.video) || getWebcamVideoElement();
      const oldTrack = oldVideo && oldVideo.srcObject ? oldVideo.srcObject.getVideoTracks()[0] : null;
      const oldDeviceId = oldTrack && oldTrack.getSettings ? oldTrack.getSettings().deviceId : null;

      isTargetVisible = false;
      targetTransitionToken++;
      scanningOverlay.classList.remove("is-hidden");
      trackingDot.classList.remove("found");
      trackingLabel.textContent = "Buscando mural...";
      liveInfoCard.classList.add("hidden");
      activeLegendPill.classList.add("hidden");
      playPauseBtn.classList.add("hidden");
      muralVideo.pause();
      updatePlayPauseUI();
      syncCaptureLockUI();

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
      acquiredStream = result.stream;
      const effectiveFront = result.switched ? nextIsFront : isFrontCamera;

      const newVideo = document.createElement("video");
      createdVideo = newVideo;
      newVideo.setAttribute("autoplay", "");
      newVideo.setAttribute("muted", "");
      newVideo.setAttribute("playsinline", "");
      newVideo.setAttribute("webkit-playsinline", "");
      newVideo.setAttribute("aria-hidden", "true");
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

      if (typeof arSystem._startAR !== "function") {
        throw new Error("MindAR _startAR no disponible");
      }
      await arSystem._startAR();
      isFrontCamera = effectiveFront;
      switchCamBtn.classList.toggle("active", isFrontCamera);
      syncWebcamVideoLayer();
      acquiredStream = null;
      createdVideo = null;

      if (isFrontCamera && !companionActive) {
        const mapChar = window.MURAL_AR_CHARACTERS && window.MURAL_AR_CHARACTERS.byTargetIndex;
        setCompanionActive(true, (mapChar && mapChar[activeTargetIndex]) || "duende");
      } else {
        syncScanningVisibility();
        syncPoseGuideUI();
      }

      if (result.switched) {
        showToast(isFrontCamera ? "Modo selfie con personaje del mural activado" : "Cámara trasera activada");
      } else {
        showToast("Solo se detectó una cámara disponible en este dispositivo");
      }
    } catch (_) {
      if (acquiredStream) {
        try {
          acquiredStream.getTracks().forEach((t) => t.stop());
        } catch (__) {}
      }
      if (createdVideo) {
        try {
          createdVideo.srcObject = null;
          createdVideo.remove();
        } catch (__) {}
        if (arSystem && arSystem.video === createdVideo) {
          arSystem.video = null;
        }
      }
      if (arSystem && !arSystem.controller && typeof arSystem.start === "function") {
        try {
          arSystem.start();
        } catch (__) {}
      }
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
    if (drawerPoseBtn) {
      drawerPoseBtn.textContent = `Posar en 3D con «${item.titulo}»`;
    }
    drawerMeaning.textContent = item.queRepresenta;
    drawerSummary.textContent = item.historia;
    drawerAuthors.textContent = item.autores;
    drawerCharacters.textContent = item.personajes;

    Array.from(legendTabs.children).forEach((btn) => {
      const isActive = btn.dataset.id === item.id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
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
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => renderDrawerItem(item));
      legendTabs.appendChild(btn);
    });

    if (filtered.length > 0) {
      const keepCurrent = filtered.find((i) => selectedCatalogItem && i.id === selectedCatalogItem.id);
      renderDrawerItem(keepCurrent || filtered[0]);
    }
  }

  Array.from(categoryFilters.querySelectorAll(".filter-chip")).forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.classList.contains("active")));
    chip.addEventListener("click", () => {
      Array.from(categoryFilters.children).forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("active");
      chip.setAttribute("aria-pressed", "true");
      buildFilteredTabs(chip.dataset.group);
    });
  });

  function openStoryDrawer(item = null) {
    if (storyDrawer.classList.contains("hidden") && document.activeElement instanceof HTMLElement) {
      lastDrawerTrigger = document.activeElement;
    }
    const chosen = item || (isTargetVisible ? getLegendByTarget(activeTargetIndex) : catalog[0]);
    if (chosen) {
      selectedCatalogItem = chosen;
      Array.from(categoryFilters.children).forEach((c) => {
        const isAll = c.dataset.group === "Todas";
        c.classList.toggle("active", isAll);
        c.setAttribute("aria-pressed", String(isAll));
      });
      buildFilteredTabs("Todas");
      renderDrawerItem(chosen);
    }
    storyDrawer.classList.remove("hidden");
    syncBackgroundInert();
    requestAnimationFrame(() => {
      if (closeDrawerBtn) closeDrawerBtn.focus();
    });
  }

  function closeStoryDrawer() {
    storyDrawer.classList.add("hidden");
    syncBackgroundInert();
    if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === "function" && lastDrawerTrigger.isConnected) {
      lastDrawerTrigger.focus();
    }
    lastDrawerTrigger = null;
  }

  catalogBtn.addEventListener("click", () => openStoryDrawer());
  openCatalogFallback.addEventListener("click", () => openStoryDrawer(catalog[0]));
  drawerBackdrop.addEventListener("click", closeStoryDrawer);
  closeDrawerBtn.addEventListener("click", closeStoryDrawer);
  if (drawerPoseBtn) {
    drawerPoseBtn.addEventListener("click", () => {
      const targetIdx =
        selectedCatalogItem && selectedCatalogItem.targetIndex !== undefined
          ? selectedCatalogItem.targetIndex
          : activeTargetIndex;
      const mapChar = window.MURAL_AR_CHARACTERS && window.MURAL_AR_CHARACTERS.byTargetIndex;
      const charId = (mapChar && mapChar[targetIdx]) || "duende";
      closeStoryDrawer();
      setCompanionActive(true, charId);
      const label = window.MURAL_AR_CHARACTERS
        ? window.MURAL_AR_CHARACTERS.getLabel(charId)
        : "Personaje 2.5D";
      showToast(`Posando con ${label} en 3D`);
    });
  }

  function computeHaversineMeters(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  if (locateDistanceBtn) {
    locateDistanceBtn.addEventListener("click", () => {
      if (!("geolocation" in navigator)) {
        showToast("Tu navegador no soporta GPS; usa «Abrir ruta en Google Maps»");
        return;
      }
      locateDistanceBtn.disabled = true;
      locateDistanceBtn.textContent = "Ubicando GPS...";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          locateDistanceBtn.disabled = false;
          locateDistanceBtn.textContent = "Actualizar distancia";
          const uLat = pos.coords.latitude;
          const uLng = pos.coords.longitude;
          const meters = computeHaversineMeters(uLat, uLng, CONFIG.muralLat, CONFIG.muralLng);
          let badgeText = "";
          if (meters <= 90) {
            badgeText = `¡Estás junto al muro! (~${Math.max(5, Math.round(meters))} m)`;
            showToast("¡Ya estás frente al mural del Colegio Británico!");
          } else if (meters < 1000) {
            badgeText = `A ~${Math.round(meters / 10) * 10} m del mural`;
            showToast(`${badgeText} • Toca «Abrir ruta en Google Maps»`);
          } else {
            const km = (meters / 1000).toFixed(1).replace(".", ",");
            badgeText = `A ${km} km del mural`;
            showToast(`Estás a ${km} km del mural del Colegio Británico`);
          }
          if (geoDistanceBadge) {
            geoDistanceBadge.textContent = badgeText;
            geoDistanceBadge.classList.remove("hidden");
          }
          const directRoute = `https://www.google.com/maps/dir/?api=1&origin=${uLat.toFixed(6)},${uLng.toFixed(6)}&destination=${CONFIG.muralLat},${CONFIG.muralLng}&travelmode=driving`;
          if (openMapsLink) openMapsLink.href = directRoute;
          if (directionsFallbackLink) directionsFallbackLink.href = directRoute;
        },
        () => {
          locateDistanceBtn.disabled = false;
          locateDistanceBtn.textContent = "Ver mi distancia (GPS)";
          showToast("Permiso de ubicación no otorgado; abre la ruta directo en Google Maps", 3400);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }

  // =========================================================================
  // Captura Fotográfica Combinada + Marco Institucional + IA Gemini (JPG HD)
  // =========================================================================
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

  function getActiveFrameTitle() {
    if (companionActive && window.MURAL_AR_CHARACTERS) {
      return `Con ${window.MURAL_AR_CHARACTERS.getLabel(companionCharId)} • Mural AR`;
    }
    const info = getLegendByTarget(activeTargetIndex);
    if (isTargetVisible) return info.titulo;
    return "Mural Leyendas de Santa Cruz";
  }

  function drawOptionalFrame(ctx, outW, outH) {
    if (window.MURAL_FRAME && typeof window.MURAL_FRAME.draw === "function") {
      window.MURAL_FRAME.draw(ctx, outW, outH, getActiveFrameTitle());
    }
  }

  function resetActiveStyle(keepModalOpen = true) {
    activeAnimationStyle = null;
    if (keepModalOpen && capturedPreview) capturedPreview.classList.remove("hidden");
  }

  function clearAnimationCaches() {
    styledExportCache.forEach((entry) => {
      if (entry && entry.url) URL.revokeObjectURL(entry.url);
    });
    styledExportCache.clear();
    styledImageCache.clear();
  }

  function setAnimateLoading(show, text = "Transformando foto en HD con IA...") {
    if (animateLoadingText) animateLoadingText.textContent = text;
    if (animateLoadingBadge) animateLoadingBadge.classList.toggle("hidden", !show);
    animateStyleButtons.forEach((btn) => {
      btn.disabled = !!show;
    });
    downloadBtn.disabled = !!show;
    shareBtn.disabled = !!show;
  }

  function syncPreviewAnimationUI() {
    animateStyleButtons.forEach((btn) => {
      const active = btn.dataset.style === activeAnimationStyle;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (resetStaticBtn) resetStaticBtn.classList.toggle("hidden", !activeAnimationStyle);
    downloadBtn.textContent = "Descargar Foto HD (JPG)";
  }

  function hasAiConsent() {
    return safeStorageGet(localStorage, "mural_ai_consent") === "1";
  }

  function askAiConsent() {
    if (hasAiConsent()) return Promise.resolve(true);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        cancelAiConsentFn = null;
        aiConsentModal.classList.add("hidden");
        aiConsentAccept.removeEventListener("click", onAccept);
        aiConsentCancel.removeEventListener("click", onCancel);
        aiConsentModal.removeEventListener("keydown", onKey);
        syncBackgroundInert();
        if (ok) safeStorageSet(localStorage, "mural_ai_consent", "1");
        resolve(ok);
      };
      const onAccept = () => finish(true);
      const onCancel = () => finish(false);
      const onKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        } else if (e.key === "Tab") {
          e.stopPropagation();
          trapFocusInDialog(e, aiConsentModal);
        }
      };
      cancelAiConsentFn = () => finish(false);
      aiConsentAccept.addEventListener("click", onAccept);
      aiConsentCancel.addEventListener("click", onCancel);
      aiConsentModal.addEventListener("keydown", onKey);
      aiConsentModal.classList.remove("hidden");
      syncBackgroundInert();
      requestAnimationFrame(() => aiConsentAccept.focus());
    });
  }

  async function renderStyledJpgPreview(styleId) {
    if (!rawBaseCanvas || !window.MURAL_PHOTO_ANIMATOR) return null;
    const cached = styledImageCache.get(styleId);
    if (!cached) return null;

    const cacheKey = `${styleId}|${frameToggleCheckbox.checked}`;
    let exported = styledExportCache.get(cacheKey);
    if (!exported) {
      const res = await window.MURAL_PHOTO_ANIMATOR.renderStyledJpg({
        sourceCanvas: rawBaseCanvas,
        styledImage: cached.image,
        drawFrameFn: frameToggleCheckbox.checked ? drawOptionalFrame : null,
      });
      const url = URL.createObjectURL(res.blob);
      exported = { ...res, url };
      styledExportCache.set(cacheKey, exported);
    }

    if (capturedPreview && previewModal && !previewModal.classList.contains("hidden")) {
      capturedPreview.src = exported.url;
      capturedPreview.classList.remove("hidden");
    }
    return exported;
  }

  async function activateAnimatedStyle(styleId) {
    if (!rawBaseCanvas || !window.MURAL_PHOTO_ANIMATOR || isGeneratingAnimation) return;
    if (activeAnimationStyle === styleId && styledImageCache.has(styleId)) return;

    const animator = window.MURAL_PHOTO_ANIMATOR;
    const styleInfo = animator.STYLES[styleId];
    if (!styleInfo) return;

    if (!styledImageCache.has(styleId)) {
      isGeneratingAnimation = true;
      const accepted = await askAiConsent();
      isGeneratingAnimation = false;
      if (!accepted) {
        showToast("Tu foto no se envió");
        return;
      }
      if (!rawBaseCanvas || previewModal.classList.contains("hidden")) return;
    }

    if (previewAbortController) {
      previewAbortController.abort();
    }
    const localAbort = new AbortController();
    previewAbortController = localAbort;

    isGeneratingAnimation = true;
    setAnimateLoading(true, `Creando "${styleInfo.label}" con Gemini...`);

    try {
      if (!styledImageCache.has(styleId)) {
        const info = getLegendByTarget(activeTargetIndex);
        const contextTitle = isTargetVisible
          ? info.titulo
          : companionActive && window.MURAL_AR_CHARACTERS
            ? window.MURAL_AR_CHARACTERS.getLabel(companionCharId)
            : "";
        const resImg = await animator.requestStyledImage(
          rawBaseCanvas,
          styleId,
          contextTitle,
          localAbort.signal
        );
        if (localAbort.signal.aborted || !rawBaseCanvas || previewModal.classList.contains("hidden")) {
          return;
        }
        styledImageCache.set(styleId, resImg);
      }

      if (localAbort.signal.aborted || !rawBaseCanvas || previewModal.classList.contains("hidden")) return;

      activeAnimationStyle = styleId;
      await renderStyledJpgPreview(styleId);
      syncPreviewAnimationUI();
      showToast(`Foto JPG "${styleInfo.label}" lista`);
    } catch (err) {
      if (err && err.isCancelled) return;
      if (localAbort.signal.aborted) return;
      syncPreviewAnimationUI();
      showToast((err && err.message) || "No se pudo transformar la imagen; intenta nuevamente", 3500);
    } finally {
      if (previewAbortController === localAbort) {
        previewAbortController = null;
        isGeneratingAnimation = false;
        setAnimateLoading(false);
      }
    }
  }

  async function getActiveExportAsset() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    if (!activeAnimationStyle || !styledImageCache.has(activeAnimationStyle)) {
      return lastCapturedBlob && lastCapturedUrl
        ? {
            blob: lastCapturedBlob,
            url: lastCapturedUrl,
            filename: `Mural_Santa_Cruz_AR_${timestamp}.jpg`,
            mimeType: "image/jpeg",
            isStyled: false,
          }
        : null;
    }

    const exported = await renderStyledJpgPreview(activeAnimationStyle);
    if (!exported) return null;
    return {
      blob: exported.blob,
      url: exported.url,
      filename: `Mural_Santa_Cruz_${activeAnimationStyle}_${timestamp}.jpg`,
      mimeType: "image/jpeg",
      isStyled: true,
    };
  }

  async function renderPreviewWithOptionalFrame() {
    if (!rawBaseCanvas) return;
    if (activeAnimationStyle && styledImageCache.has(activeAnimationStyle)) {
      await renderStyledJpgPreview(activeAnimationStyle);
      syncPreviewAnimationUI();
      return;
    }

    const outW = rawBaseCanvas.width;
    const outH = rawBaseCanvas.height;

    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = outW;
    finalCanvas.height = outH;
    const ctx = finalCanvas.getContext("2d");
    if (!ctx) {
      releaseCanvasMemory(finalCanvas);
      showToast("No se pudo preparar la vista previa");
      return;
    }
    ctx.drawImage(rawBaseCanvas, 0, 0);

    if (frameToggleCheckbox.checked) {
      drawOptionalFrame(ctx, outW, outH);
    }

    finalCanvas.toBlob(
      (blob) => {
        releaseCanvasMemory(finalCanvas);
        if (!blob) {
          showToast("No se pudo generar la imagen");
          return;
        }
        if (lastCapturedUrl) URL.revokeObjectURL(lastCapturedUrl);
        lastCapturedBlob = blob;
        lastCapturedUrl = URL.createObjectURL(blob);
        capturedPreview.src = lastCapturedUrl;

        const testFile = new File([blob], "mural-ar-santa-cruz.jpg", { type: "image/jpeg" });
        const canShareFiles =
          typeof navigator.share === "function" &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [testFile] });

        shareBtn.classList.toggle("hidden", !canShareFiles);
        syncPreviewAnimationUI();
        const wasHidden = previewModal.classList.contains("hidden");
        if (wasHidden && document.activeElement instanceof HTMLElement) {
          lastPreviewTrigger = document.activeElement;
        }
        previewModal.classList.remove("hidden");
        syncBackgroundInert();
        if (wasHidden) {
          requestAnimationFrame(() => {
            if (closePreviewBtn) closePreviewBtn.focus();
          });
        }
      },
      "image/jpeg",
      CONFIG.jpegQuality
    );
  }

  if (window.MURAL_FRAME && typeof window.MURAL_FRAME.onCrestLoad === "function") {
    window.MURAL_FRAME.onCrestLoad(() => {
      styledExportCache.forEach((entry) => {
        if (entry && entry.url) URL.revokeObjectURL(entry.url);
      });
      styledExportCache.clear();
      if (rawBaseCanvas && previewModal && !previewModal.classList.contains("hidden") && frameToggleCheckbox.checked) {
        renderPreviewWithOptionalFrame();
      }
    });
  }

  function captureARPhoto() {
    if (isStudentHologramVisible()) {
      syncCaptureLockUI();
      showToast(
        "No se permiten fotos con los hologramas de estudiantes. Toca «Ver Personaje del Mural».",
        3800
      );
      return;
    }

    const webcamVideo = getWebcamVideoElement();
    const arCanvas = sceneEl.canvas;
    const hasLiveWebcam = Boolean(webcamVideo && webcamVideo.videoWidth);
    const allowVirtualStudioCapture = !hasLiveWebcam && companionActive && cameraFailed;

    if ((!hasLiveWebcam && !allowVirtualStudioCapture) || !arCanvas) {
      showToast("La cámara aún se está iniciando");
      return;
    }

    captureFlash.classList.remove("flash-active");
    void captureFlash.offsetWidth;
    captureFlash.classList.add("flash-active");

    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxCaptureDpr);
    const outW = Math.max(arCanvas.width, Math.round(window.innerWidth * dpr));
    const outH = Math.max(arCanvas.height, Math.round(window.innerHeight * dpr));

    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = outW;
    baseCanvas.height = outH;
    const ctx = baseCanvas.getContext("2d");
    if (!ctx) {
      releaseCanvasMemory(baseCanvas);
      showToast("Memoria gráfica insuficiente; intenta nuevamente");
      return;
    }

    if (hasLiveWebcam) {
      const mirrorVideo = isFrontCamera || isElementMirrored(webcamVideo);
      drawCover(ctx, webcamVideo, webcamVideo.videoWidth, webcamVideo.videoHeight, outW, outH, mirrorVideo);
    } else {
      const studioGrad = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.34,
        Math.min(outW, outH) * 0.06,
        outW * 0.5,
        outH * 0.5,
        Math.max(outW, outH) * 0.78
      );
      studioGrad.addColorStop(0, "#065f46");
      studioGrad.addColorStop(0.45, "#022c22");
      studioGrad.addColorStop(1, "#020617");
      ctx.fillStyle = studioGrad;
      ctx.fillRect(0, 0, outW, outH);
    }

    if (sceneEl.renderer && sceneEl.object3D && sceneEl.camera) {
      sceneEl.renderer.render(sceneEl.object3D, sceneEl.camera);
    }
    drawCover(ctx, arCanvas, arCanvas.width, arCanvas.height, outW, outH, isElementMirrored(arCanvas));

    if (previewAbortController) {
      previewAbortController.abort();
      previewAbortController = null;
    }
    isGeneratingAnimation = false;
    resetActiveStyle();
    clearAnimationCaches();
    if (rawBaseCanvas && rawBaseCanvas !== baseCanvas) {
      releaseCanvasMemory(rawBaseCanvas);
    }
    rawBaseCanvas = baseCanvas;
    renderPreviewWithOptionalFrame();
  }

  captureBtn.addEventListener("click", captureARPhoto);
  frameToggleCheckbox.addEventListener("change", renderPreviewWithOptionalFrame);

  animateStyleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateAnimatedStyle(btn.dataset.style);
    });
  });

  if (resetStaticBtn) {
    resetStaticBtn.addEventListener("click", () => {
      resetActiveStyle();
      renderPreviewWithOptionalFrame();
      showToast("Mostrando foto original");
    });
  }

  downloadBtn.addEventListener("click", async () => {
    const asset = await getActiveExportAsset();
    if (!asset || !asset.url) return;
    const link = document.createElement("a");
    link.href = asset.url;
    link.download = asset.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(asset.isStyled ? "Foto artística JPG guardada" : "Foto JPG guardada en tu dispositivo");
  });

  shareBtn.addEventListener("click", async () => {
    if (typeof navigator.share !== "function") return;
    const asset = await getActiveExportAsset();
    if (!asset || !asset.blob) return;
    const file = new File([asset.blob], asset.filename, { type: asset.mimeType });
    try {
      await navigator.share({
        title: "Mural Leyendas de Santa Cruz AR",
        text: asset.isStyled
          ? "¡Mira mi foto estilo IA del mural del Colegio Británico!"
          : "¡Mira el mural del Colegio Británico en Realidad Aumentada!",
        files: [file],
      });
    } catch (err) {
      if (err && err.name !== "AbortError") {
        showToast("No se pudo compartir; usa Descargar");
      }
    }
  });

  function closePreview() {
    if (cancelAiConsentFn) {
      cancelAiConsentFn();
    }
    if (previewAbortController) {
      previewAbortController.abort();
      previewAbortController = null;
    }
    isGeneratingAnimation = false;
    resetActiveStyle(false);
    clearAnimationCaches();
    if (lastCapturedUrl) {
      URL.revokeObjectURL(lastCapturedUrl);
      lastCapturedUrl = null;
    }
    if (capturedPreview) {
      capturedPreview.removeAttribute("src");
    }
    lastCapturedBlob = null;
    setAnimateLoading(false);
    previewModal.classList.add("hidden");
    if (rawBaseCanvas) {
      releaseCanvasMemory(rawBaseCanvas);
      rawBaseCanvas = null;
    }
    syncBackgroundInert();
    if (lastPreviewTrigger && typeof lastPreviewTrigger.focus === "function" && lastPreviewTrigger.isConnected) {
      lastPreviewTrigger.focus();
    }
    lastPreviewTrigger = null;
  }

  retakeBtn.addEventListener("click", closePreview);
  closePreviewBtn.addEventListener("click", closePreview);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      if (aiConsentModal && !aiConsentModal.classList.contains("hidden")) {
        trapFocusInDialog(e, aiConsentModal);
        return;
      }
      if (!previewModal.classList.contains("hidden")) {
        trapFocusInDialog(e, previewModal);
        return;
      }
      if (!storyDrawer.classList.contains("hidden")) {
        trapFocusInDialog(e, storyDrawer);
        return;
      }
    }
    if (e.key !== "Escape") return;
    if (aiConsentModal && !aiConsentModal.classList.contains("hidden")) {
      if (cancelAiConsentFn) cancelAiConsentFn();
      return;
    }
    if (!previewModal.classList.contains("hidden")) {
      closePreview();
      return;
    }
    if (!storyDrawer.classList.contains("hidden")) {
      closeStoryDrawer();
    }
  });

  function pauseForBackground() {
    if (pausedByVisibility) return;
    pausedByVisibility = true;
    if (isTorchOn) {
      setTorchEnabled(false, true);
    }
    if (!muralVideo.paused) {
      muralVideo.pause();
      updatePlayPauseUI();
    }
    if (arSystem && arSystem.controller && typeof arSystem.pause === "function") {
      try {
        arSystem.pause(false);
      } catch (_) {}
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseForBackground();
      return;
    }
    if (!pausedByVisibility) return;
    pausedByVisibility = false;
    if (arSystem && arSystem.controller && typeof arSystem.unpause === "function" && !isSwitchingCamera) {
      try {
        arSystem.unpause();
      } catch (_) {}
    }
    if (wallShowVideo && isTargetVisible) {
      muralVideo.play().catch(() => {});
      updatePlayPauseUI();
    }
  });

  window.addEventListener("pagehide", pauseForBackground);

  buildFilteredTabs("Todas");
  updateSoundUI();

  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(`./sw.js?v=${CONFIG.appVersion}`).catch(() => {});
    });
  }
});
