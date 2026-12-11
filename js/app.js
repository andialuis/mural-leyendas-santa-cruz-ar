/**
 * Mural AR — Arquitectura WebAR Senior
 * MindAR v1.2.5 + A-Frame v1.5.0 + Partículas 3D + Placas Canvas HD + Museo 21 Obras
 * 100% Vanilla JavaScript, gratuito y sin dependencias de pago.
 */

if (typeof AFRAME !== "undefined") {
  function isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  function safeRoundRect(ctx, x, y, w, h, r) {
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

  const sharedVideoTextures = new WeakMap();
  function getSharedVideoTexture(videoEl) {
    if (videoEl && sharedVideoTextures.has(videoEl)) {
      return sharedVideoTextures.get(videoEl);
    }
    const tex = new THREE.VideoTexture(videoEl);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    if (videoEl) sharedVideoTextures.set(videoEl, tex);
    return tex;
  }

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

  // Control global de efectos holográficos y teletransporte en shader stacked-alpha
  const activeHoloMaterials = new Set();
  let holoBeamStartMs = 0;

  function triggerHoloTeleport() {
    holoBeamStartMs = performance.now();
  }

  // 1b. Shader Stacked-Alpha Holograma + Teletransporte (compatible iOS Safari + Android Chrome)
  // Top half (v: 0.502..0.998) = RGB estudiantes | Bottom half (v: 0.002..0.498) = Mascara Alpha
  if (!AFRAME.shaders["stacked-alpha"]) {
    AFRAME.registerShader("stacked-alpha", {
      schema: {
        src: { type: "map" },
      },
      init: function (data) {
        const videoEl =
          typeof data.src === "string"
            ? document.querySelector(data.src)
            : data.src && data.src.tagName === "VIDEO"
              ? data.src
              : document.getElementById("mural-video");
        const texture = getSharedVideoTexture(videoEl);
        this.material = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            tex: { value: texture },
            uTime: { value: 0 },
            uBeam: { value: 1.25 },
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
            uniform float uTime;
            uniform float uBeam;
            varying vec2 vUv;

            float sampleAlpha(vec2 uv) {
              vec2 c = vec2(clamp(uv.x, 0.002, 0.998), clamp(0.002 + uv.y * 0.496, 0.002, 0.496));
              return texture2D(tex, c).r;
            }

            float hash12(vec2 p) {
              vec3 p3 = fract(vec3(p.xyx) * 0.1031);
              p3 += dot(p3, p3.yzx + 33.33);
              return fract((p3.x + p3.y) * p3.z);
            }

            void main() {
              vec2 uvRgb = vec2(clamp(vUv.x, 0.002, 0.998), clamp(0.502 + vUv.y * 0.496, 0.502, 0.998));
              vec3 rgb = texture2D(tex, uvRgb).rgb;
              float rawA = sampleAlpha(vUv);
              float alpha = smoothstep(0.18, 0.72, rawA);

              // Borde holográfico cian-esmeralda alrededor de la silueta
              float d1x = 0.0055;
              float d1y = 0.0028;
              float nearA = max(
                max(sampleAlpha(vUv + vec2(d1x, 0.0)), sampleAlpha(vUv - vec2(d1x, 0.0))),
                max(sampleAlpha(vUv + vec2(0.0, d1y)), sampleAlpha(vUv - vec2(0.0, d1y)))
              );
              float d2x = 0.0115;
              float d2y = 0.0058;
              float wideA = max(
                max(sampleAlpha(vUv + vec2(d2x, d2y)), sampleAlpha(vUv + vec2(-d2x, d2y))),
                max(sampleAlpha(vUv + vec2(d2x, -d2y)), sampleAlpha(vUv - vec2(d2x, d2y)))
              );
              float halo = clamp(max(nearA * 0.88, wideA * 0.56) - alpha, 0.0, 1.0);

              // Escaneo horizontal y líneas sutiles de holograma sin sacrificar rostros ni camisas
              float scanWave = 0.87 + 0.13 * sin(vUv.y * 175.0 - uTime * 8.5);
              float holoFlicker = 0.93 + 0.07 * sin(uTime * 19.0 + sin(uTime * 6.0));
              vec3 holoCyan = vec3(0.20, 0.93, 1.0);
              vec3 holoEmerald = vec3(0.35, 0.96, 0.76);
              float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + vUv.y * 4.5);
              vec3 holoTint = mix(holoCyan, holoEmerald, pulse * 0.45);

              // Teletransporte ascendente horizontal (beamY barre de 0.0 a 1.18 en ~2.05s)
              float beamY = clamp(uBeam, 0.0, 1.25);
              float materialized = 1.0 - smoothstep(beamY - 0.07, beamY + 0.025, vUv.y);
              float beamDist = abs(vUv.y - beamY);
              float beamActive = step(beamY, 1.14);
              float beamCore = exp(-beamDist * 40.0) * beamActive;
              float beamGlow = exp(-beamDist * 15.0) * beamActive;
              // Haz de proyección horizontal sutil extendido en el aire al teletransportar
              float ringSpan = smoothstep(0.46, 0.14, abs(vUv.x - 0.5)) * beamActive;
              float airRing = exp(-beamDist * 55.0) * ringSpan * 0.45;
              // Destellos 2D cuánticos sobre el haz (sin columnas verticales)
              float sparkNoise = hash12(vec2(floor(vUv.x * 54.0), floor(vUv.y * 104.0 - uTime * 24.0)));
              float quant = step(0.74, sparkNoise) * exp(-beamDist * 20.0) * beamActive;

              // Materializado: tono real + líneas holográficas + tinte cian y borde luminoso
              float innerRim = smoothstep(0.18, 0.52, rawA) * (1.0 - smoothstep(0.55, 0.90, rawA));
              vec3 matCol = rgb * scanWave;
              matCol = mix(matCol, mix(matCol, holoTint, 0.38), 0.20);
              matCol = mix(matCol, matCol + holoTint * 0.42, innerRim);

              // Fantasma holográfico pre-materialización encima del haz horizontal
              float ghostScan = 0.30 + 0.70 * (0.5 + 0.5 * sin(vUv.y * 125.0 - uTime * 14.0));
              vec3 ghostCol = holoCyan * (0.68 + 0.32 * ghostScan);

              float bodyMask = mix(alpha * 0.34 * ghostScan, alpha * 0.92 * holoFlicker, materialized);
              float beamAlpha = max(airRing, (beamCore * 0.98 + beamGlow * 0.56 + quant * 0.75) * max(alpha, halo * 0.85));
              float outAlpha = max(bodyMask, max(halo * 0.60 * mix(0.45, 1.0, materialized), beamAlpha));
              if (outAlpha < 0.03) discard;

              vec3 baseCol = mix(ghostCol, matCol, materialized);
              vec3 finalCol = mix(holoTint * 0.98, baseCol, smoothstep(0.05, 0.50, alpha));
              finalCol += vec3(0.84, 0.99, 1.0) * ((beamCore * 1.15 + beamGlow * 0.42 + quant * 0.90) * max(alpha, halo) + airRing * 1.1);
              gl_FragColor = vec4(finalCol, clamp(outAlpha, 0.0, 1.0));
            }
          `,
        });
        activeHoloMaterials.add(this.material);
      },
      remove: function () {
        if (this.material) {
          activeHoloMaterials.delete(this.material);
          this.material.dispose();
          this.material = null;
        }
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
        if (!this.points || !timeDelta || !isHierarchyVisible(this.el.object3D)) return;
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

  // 2b. Proyector holográfico 3D en base + reloj uniforme para teletransporte GLSL
  if (!AFRAME.components["holo-projector"]) {
    let coneTex = null;
    function getHoloConeTexture() {
      if (coneTex) return coneTex;
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 256;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 256, 0, 0);
      grad.addColorStop(0.0, "rgba(34, 211, 238, 0.36)");
      grad.addColorStop(0.28, "rgba(52, 211, 153, 0.12)");
      grad.addColorStop(0.75, "rgba(34, 211, 238, 0.0)");
      grad.addColorStop(1.0, "rgba(34, 211, 238, 0.0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 256);
      coneTex = new THREE.CanvasTexture(c);
      coneTex.colorSpace = THREE.SRGBColorSpace;
      return coneTex;
    }

    AFRAME.registerComponent("holo-projector", {
      init: function () {
        const group = new THREE.Group();
        const tiltX = Math.PI / 2 - 0.18;

        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.30, 0.012, 8, 40),
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
        );
        outerRing.rotation.x = tiltX;
        group.add(outerRing);

        const innerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.20, 0.009, 8, 32),
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
        );
        innerRing.rotation.x = tiltX;
        innerRing.position.y = 0.012;
        group.add(innerRing);

        const baseDisc = new THREE.Mesh(
          new THREE.CircleGeometry(0.29, 32),
          new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            transparent: true,
            opacity: 0.20,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
        );
        baseDisc.rotation.x = -tiltX;
        group.add(baseDisc);

        const coneMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.20, 0.86, 32, 1, true),
          new THREE.MeshBasicMaterial({
            map: getHoloConeTexture(),
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
        );
        coneMesh.position.y = 0.44;
        group.add(coneMesh);

        this.outerRing = outerRing;
        this.innerRing = innerRing;
        this.coneMesh = coneMesh;
        this.root = group;
        this.el.setObject3D("mesh", group);
      },
      tick: function (time) {
        if (!this.root || !isHierarchyVisible(this.el.object3D)) return;
        const sec = (time || 0) * 0.001;
        this.outerRing.rotation.z = sec * 1.1;
        this.innerRing.rotation.z = -sec * 1.65;
        this.coneMesh.rotation.y = sec * 0.35;

        const elapsedTeleport = holoBeamStartMs > 0 ? Math.max(0.0, performance.now() - holoBeamStartMs - 180.0) : -1;
        const beamProg =
          holoBeamStartMs > 0 ? Math.min(1.25, Math.max(0.0, elapsedTeleport / 2050.0)) : 1.25;
        const pulse = beamProg < 1.12 ? 0.82 : 0.42 + 0.12 * Math.sin(sec * 3.0);
        this.coneMesh.material.opacity = pulse;

        activeHoloMaterials.forEach((mat) => {
          if (mat && mat.uniforms) {
            if (mat.uniforms.uTime) mat.uniforms.uTime.value = sec;
            if (mat.uniforms.uBeam) mat.uniforms.uBeam.value = beamProg;
          }
        });
      },
      remove: function () {
        if (!this.root) return;
        this.el.removeObject3D("mesh");
        this.root.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
        this.root = null;
      },
    });
  }

  // 3. Componente 3D 'ar-plaque': placa artesanal en Canvas HD con Cruz Potenzada y tildes nítidas
  if (!AFRAME.components["ar-plaque"]) {
    AFRAME.registerComponent("ar-plaque", {
      schema: {
        title: { type: "string", default: "Mural Santa Cruz" },
        tag: { type: "string", default: "LEYENDA" },
      },
      init: function () {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 248;
        const ctx = canvas.getContext("2d");

        // Fondo madera tallada y verde selva
        const bgGrad = ctx.createLinearGradient(0, 0, 1024, 248);
        bgGrad.addColorStop(0, "rgba(18, 42, 34, 0.94)");
        bgGrad.addColorStop(1, "rgba(42, 22, 12, 0.94)");
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        safeRoundRect(ctx, 10, 10, 1004, 228, 40);
        ctx.fill();

        // Doble ribete artesanal (terracota + dorado)
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        safeRoundRect(ctx, 22, 22, 980, 204, 30);
        ctx.stroke();

        // Detalle lateral bandera cruceña (verde - blanco - verde)
        const stripeX = 42;
        const stripeW = 14;
        ctx.fillStyle = "#059669";
        ctx.fillRect(stripeX, 42, stripeW, 54);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(stripeX, 96, stripeW, 54);
        ctx.fillStyle = "#059669";
        ctx.fillRect(stripeX, 150, stripeW, 54);

        // Insignia superior dorada con textura cálida
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        safeRoundRect(ctx, 76, 38, 370, 46, 23);
        ctx.fill();

        ctx.fillStyle = "#451a03";
        ctx.font = "800 25px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.tag.toUpperCase(), 261, 61);

        // Título principal con tipografía serif elegante y tildes nítidas
        ctx.fillStyle = "#fffbeb";
        ctx.font = '700 48px Georgia, "Times New Roman", serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.title, 78, 152, 870);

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
  const soundAlertBtn = document.getElementById("sound-alert-btn");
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

  const escudoCrestImg = new Image();
  escudoCrestImg.crossOrigin = "anonymous";
  escudoCrestImg.src = "./assets/escudo-cb.png";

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
  // Coordenadas normalizadas en pantalla (-0.85..0.85 horizontal, -0.75..0.75 vertical)
  let companionNorm = { nx: 0.36, ny: -0.1 };
  let companionScale = 1.0;
  let companionRotY = -14;
  let lastDrawerTrigger = null;
  let lastPreviewTrigger = null;
  let pausedByVisibility = false;
  let activeAnimationStyle = null;
  let isGeneratingAnimation = false;
  const styledImageCache = new Map();
  const styledExportCache = new Map();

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
    arVideoPlanes.forEach((plane) => {
      plane.setAttribute("width", planeW.toFixed(4));
      plane.setAttribute("height", planeH.toFixed(4));
    });
  }

  muralVideo.addEventListener("loadedmetadata", resizeVideoPlanesForMetadata);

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
    camVideo.setAttribute("aria-hidden", "true");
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
      const reloadSkip = sessionStorage.getItem("mural_ar_skip_hit") === "1";
      sessionStorage.removeItem("mural_ar_skip_hit");
      const sessionCounted = sessionStorage.getItem("mural_ar_session_counted") === "1";
      skipHit = reloadSkip || sessionCounted;
    } catch (_) {}

    const action = skipHit ? "get" : "hit";
    const endpoint = `https://abacus.jasoncameron.dev/${action}/colegio-britanico-scz/mural-leyendas-ar`;

    let count = null;
    try {
      const data = await fetchJsonWithTimeout(endpoint, 4000);
      if (data && typeof data.value === "number" && Number.isFinite(data.value)) {
        count = data.value;
        try {
          sessionStorage.setItem("mural_ar_session_counted", "1");
          localStorage.setItem("mural_ar_local_visits", String(count));
        } catch (_) {}
      }
    } catch (_) {
      // Usar respaldo local sin mezclar contadores de servicios distintos
    }

    if (count === null) {
      try {
        const cached = parseInt(localStorage.getItem("mural_ar_local_visits") || "0", 10);
        const safeCached = Number.isFinite(cached) ? cached : 0;
        count = skipHit ? Math.max(1, safeCached) : safeCached + 1;
        sessionStorage.setItem("mural_ar_session_counted", "1");
        localStorage.setItem("mural_ar_local_visits", String(count));
      } catch (_) {
        count = 1;
      }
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

    const charEl = targetEl.querySelector(".ar-wall-character");
    if (charEl) {
      charEl.removeAttribute("animation__popz");
      charEl.setAttribute("position", "0 -0.04 0.02");
      charEl.setAttribute("animation__popz", {
        property: "position",
        from: "0 -0.04 0.02",
        to: "0 -0.04 0.34",
        dur: 680,
        easing: "easeOutBack",
      });
    }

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
    const info = getLegendByTarget(activeTargetIndex);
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
    if (wallShowVideo && isStacked) {
      triggerHoloTeleport();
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
    const hide = isTargetVisible || companionActive;
    scanningOverlay.classList.toggle("is-hidden", hide);
  }

  function syncPoseGuideUI() {
    if (!poseDistanceGuide) return;
    poseDistanceGuide.classList.toggle("hidden", !companionActive);
    if (!companionActive) return;

    const charOnLeft = companionNorm.nx < 0;
    if (poseZoneFrame) {
      poseZoneFrame.classList.toggle("side-left", !charOnLeft);
      poseZoneFrame.classList.toggle("side-right", charOnLeft);
    }
    if (poseDistanceText) {
      if (isFrontCamera) {
        poseDistanceText.textContent = "Selfie (~1 m) • Ubícate en el recuadro verde";
      } else if (companionScale > 1.24) {
        poseDistanceText.textContent = "Ideal: 2.0–2.5 m • O reduce el personaje (-)";
      } else if (companionScale < 0.78) {
        poseDistanceText.textContent = "Ideal: 1.0–1.5 m • O agranda el personaje (+)";
      } else {
        poseDistanceText.textContent = "Ideal: 1.5–2.0 m • Párate en el recuadro verde";
      }
    }
  }

  function getCompanionProjection() {
    const cam = sceneEl && sceneEl.camera;
    const near = cam && cam.near ? cam.near : 10;
    const fovDeg = cam && cam.fov ? cam.fov : 45;
    const aspect =
      cam && cam.aspect ? cam.aspect : window.innerWidth / Math.max(1, window.innerHeight);
    // Posicionar siempre bien adentro del rango [near, far] calibrado por MindAR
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
    // Proporción equilibrada junto a personas a 1.5-2 m (~30-34% de la altura útil)
    const worldScale = visibleH * 0.38 * companionScale;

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
      btn.classList.toggle("active", item.id === companionCharId);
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

  function setCompanionActive(active, preferredCharId = null) {
    companionActive = !!active;
    if (preferredCharId) companionCharId = preferredCharId;
    if (companionActive) {
      if (wallShowVideo) {
        wallShowVideo = false;
        muralVideo.pause();
        const activeEl = document.getElementById(`mural-target-${activeTargetIndex}`);
        if (activeEl) syncWallTargetMediaMode(activeEl);
      }
      companionNorm.nx = isFrontCamera ? 0.38 : 0.34;
      companionNorm.ny = -0.1;
      applyCompanionTransform();
      renderCompanionChips();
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
      trackingLabel.textContent = `AR: ${label}`;
    } else if (isTargetVisible) {
      const info = getLegendByTarget(activeTargetIndex);
      trackingDot.classList.add("found");
      trackingLabel.textContent = info.titulo;
      showLiveContextFor(info);
      syncSoundAlertVisibility();
    } else {
      trackingDot.classList.remove("found");
      trackingLabel.textContent = "Buscando mural...";
    }
  }

  if (companionBtn) {
    companionBtn.addEventListener("click", () => {
      const mapChar = window.MURAL_AR_CHARACTERS && window.MURAL_AR_CHARACTERS.byTargetIndex;
      const defaultChar = isTargetVisible && mapChar ? mapChar[activeTargetIndex] || "duende" : companionCharId;
      setCompanionActive(!companionActive, defaultChar);
    });
  }

  if (closeCompanionBtn) closeCompanionBtn.addEventListener("click", () => setCompanionActive(false));
  if (charScaleDownBtn) {
    charScaleDownBtn.addEventListener("click", () => {
      companionScale = Math.max(0.55, companionScale - 0.12);
      applyCompanionTransform();
    });
  }
  if (charScaleUpBtn) {
    charScaleUpBtn.addEventListener("click", () => {
      companionScale = Math.min(1.65, companionScale + 0.12);
      applyCompanionTransform();
    });
  }
  if (charRotateBtn) {
    charRotateBtn.addEventListener("click", () => {
      companionRotY = (companionRotY + 45) % 360;
      applyCompanionTransform();
    });
  }

  // Arrastre táctil con 1 dedo mapeado 1:1 en pantalla para ubicar el personaje 3D
  if (dragStage) {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    dragStage.addEventListener("pointerdown", (e) => {
      if (!companionActive) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dragStage.setPointerCapture(e.pointerId);
    });
    dragStage.addEventListener("pointermove", (e) => {
      if (!dragging || !companionActive) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      companionNorm.nx = Math.max(-0.92, Math.min(0.92, companionNorm.nx + (dx / Math.max(320, window.innerWidth)) * 2.2));
      companionNorm.ny = Math.max(-0.82, Math.min(0.82, companionNorm.ny - (dy / Math.max(480, window.innerHeight)) * 2.5));
      applyCompanionTransform();
    });
    const endDrag = () => {
      dragging = false;
    };
    dragStage.addEventListener("pointerup", endDrag);
    dragStage.addEventListener("pointercancel", endDrag);
  }

  window.addEventListener("resize", () => {
    if (companionActive) applyCompanionTransform();
  });

  function attachTargetListeners(el, idx) {
    el.addEventListener("targetFound", async () => {
      if (companionActive) setCompanionActive(false);
      activeTargetIndex = idx;
      isTargetVisible = true;
      const info = getLegendByTarget(idx);

      syncScanningVisibility();
      trackingDot.classList.add("found");
      trackingLabel.textContent = info.titulo;
      syncWallTargetMediaMode(el);

      animateStageIn(el);
      showLiveContextFor(info);

      if (info && info.videoSrc) {
        if (muralVideo.dataset.activeTarget !== String(idx)) {
          muralVideo.dataset.activeTarget = String(idx);
          muralVideo.src = info.videoSrc;
          muralVideo.load();
        }
        if (wallShowVideo) {
          try {
            await muralVideo.play();
          } catch (_) {
            muralVideo.muted = true;
            updateSoundUI();
            muralVideo.play().catch(() => {});
          }
        }
      } else {
        muralVideo.pause();
      }
      updatePlayPauseUI();
    });

    el.addEventListener("targetLost", () => {
      if (activeTargetIndex !== idx) return;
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
        try {
          await muralVideo.play();
        } catch (_) {
          muralVideo.muted = true;
          updateSoundUI();
          muralVideo.play().catch(() => {});
        }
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
      syncCaptureLockUI();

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
    if (storyDrawer.classList.contains("hidden") && document.activeElement instanceof HTMLElement) {
      lastDrawerTrigger = document.activeElement;
    }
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
    requestAnimationFrame(() => {
      if (closeDrawerBtn) closeDrawerBtn.focus();
    });
  }

  function closeStoryDrawer() {
    storyDrawer.classList.add("hidden");
    if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === "function" && lastDrawerTrigger.isConnected) {
      lastDrawerTrigger.focus();
    }
    lastDrawerTrigger = null;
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
    ctx.lineWidth = Math.max(1.1, r * 0.075);
    ctx.stroke();

    // Joya central esmeralda con brillo sutil
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#059669";
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = Math.max(0.8, r * 0.045);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-r * 0.06, -r * 0.06, r * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(236, 253, 245, 0.8)";
    ctx.fill();
    ctx.restore();
  }

  function drawPatujuMotif(ctx, cx, cy, size) {
    // Cinco brácteas estilizadas en abanico con el tricolor del Patujú (rojo, amarillo, verde)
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
      ctx.lineWidth = Math.max(0.9, size * 0.032);
      ctx.stroke();

      // Nervadura central luminosa
      ctx.beginPath();
      ctx.moveTo(0, -p.len * 0.12);
      ctx.lineTo(0, -p.len * 0.82);
      ctx.strokeStyle = "rgba(255, 251, 235, 0.35)";
      ctx.lineWidth = Math.max(0.6, size * 0.02);
      ctx.stroke();
      ctx.restore();
    });
    // Cáliz botánico con relieve
    ctx.beginPath();
    ctx.ellipse(0, size * 0.04, size * 0.17, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#059669";
    ctx.fill();
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = Math.max(0.9, size * 0.03);
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerFiligree(ctx, x, y, dirX, dirY, len) {
    // Filigrana dorada interior + pequeño brote floral de tajibo abrazando la esquina de la foto
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dirX, dirY);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.72)";
    ctx.lineWidth = Math.max(1.4, len * 0.04);
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, len * 0.85);
    ctx.quadraticCurveTo(0, 0, len * 0.85, 0);
    ctx.stroke();

    ctx.strokeStyle = "rgba(52, 211, 153, 0.6)";
    ctx.lineWidth = Math.max(1, len * 0.028);
    ctx.beginPath();
    ctx.moveTo(len * 0.14, len * 0.62);
    ctx.quadraticCurveTo(len * 0.14, len * 0.14, len * 0.62, len * 0.14);
    ctx.stroke();

    // Tres pétalos dorados de tajibo en el vértice
    const petals = [
      [len * 0.17, len * 0.17, len * 0.085],
      [len * 0.32, len * 0.1, len * 0.055],
      [len * 0.1, len * 0.32, len * 0.055],
    ];
    petals.forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(253, 224, 71, 0.88)";
      ctx.fill();
    });
    ctx.restore();
  }

  function drawWovenDiamond(ctx, cx, cy, halfW, halfH, paletteIdx) {
    const fills = ["#059669", "#eab308", "#c2410c", "#fef3c7"];
    const fill = fills[paletteIdx % fills.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(254, 243, 199, 0.45)";
    ctx.lineWidth = Math.max(0.8, halfW * 0.1);
    ctx.stroke();

    // Punto central tejido en contraste
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.2, Math.min(halfW, halfH) * 0.25), 0, Math.PI * 2);
    ctx.fillStyle = paletteIdx % 2 === 0 ? "#fef9c3" : "#064e3b";
    ctx.fill();
  }

  function drawArtisanalOrienteFrame(ctx, outW, outH) {
    const minDim = Math.min(outW, outH);
    // Marco fino y elegante (~2.2% del lado menor) para dar todo el protagonismo a la foto
    const frameW = Math.max(8, Math.round(minDim * 0.022));
    const innerPad = frameW;
    const medCenter = frameW * 0.56;
    const medRadius = frameW * 0.48;

    // 1. Sombra interior sutil para sensación de profundidad de marco tallado
    ctx.save();
    const shadowSize = Math.max(4, Math.round(frameW * 0.36));
    const topSh = ctx.createLinearGradient(0, innerPad, 0, innerPad + shadowSize);
    topSh.addColorStop(0, "rgba(12, 6, 2, 0.40)");
    topSh.addColorStop(1, "rgba(12, 6, 2, 0)");
    ctx.fillStyle = topSh;
    ctx.fillRect(innerPad, innerPad, outW - innerPad * 2, shadowSize);

    const botSh = ctx.createLinearGradient(0, outH - innerPad, 0, outH - innerPad - shadowSize);
    botSh.addColorStop(0, "rgba(12, 6, 2, 0.44)");
    botSh.addColorStop(1, "rgba(12, 6, 2, 0)");
    ctx.fillStyle = botSh;
    ctx.fillRect(innerPad, outH - innerPad - shadowSize, outW - innerPad * 2, shadowSize);

    const leftSh = ctx.createLinearGradient(innerPad, 0, innerPad + shadowSize, 0);
    leftSh.addColorStop(0, "rgba(12, 6, 2, 0.30)");
    leftSh.addColorStop(1, "rgba(12, 6, 2, 0)");
    ctx.fillStyle = leftSh;
    ctx.fillRect(innerPad, innerPad, shadowSize, outH - innerPad * 2);

    const rightSh = ctx.createLinearGradient(outW - innerPad, 0, outW - innerPad - shadowSize, 0);
    rightSh.addColorStop(0, "rgba(12, 6, 2, 0.30)");
    rightSh.addColorStop(1, "rgba(12, 6, 2, 0)");
    ctx.fillStyle = rightSh;
    ctx.fillRect(outW - innerPad - shadowSize, innerPad, shadowSize, outH - innerPad * 2);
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

    // Banda interior donde se teje la guarda chiquitana
    const bandInset = Math.round(frameW * 0.22);
    const bandThick = Math.max(3, frameW - bandInset * 2);
    ctx.fillStyle = "#1b0b04";
    ctx.fillRect(frameW, bandInset, outW - frameW * 2, bandThick);
    ctx.fillRect(frameW, outH - frameW + bandInset, outW - frameW * 2, bandThick);
    ctx.fillRect(bandInset, frameW, bandThick, outH - frameW * 2);
    ctx.fillRect(outW - frameW + bandInset, frameW, bandThick, outH - frameW * 2);

    // Filetes metálicos dorados y línea esmeralda interior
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

    // 3. Guarda geométrica tejida chiquitana/guaraní proporcionada al grosor del marco
    const step = Math.max(10, Math.round(bandThick * 1.48));
    const diamondR = bandThick * 0.34;
    const cornerClearance = medCenter + medRadius + diamondR * 1.6;

    const hSpan = Math.max(0, outW - cornerClearance * 2);
    const hCount = Math.max(2, Math.floor(hSpan / step) + 1);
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

    const vSpan = Math.max(0, outH - cornerClearance * 2);
    const vCount = Math.max(2, Math.floor(vSpan / step) + 1);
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

    // 4. Filigranas doradas delicadas abrazando las 4 esquinas internas
    const filLen = Math.round(frameW * 1.25);
    const filOff = frameW + Math.round(frameW * 0.24);
    drawCornerFiligree(ctx, filOff, filOff, 1, 1, filLen);
    drawCornerFiligree(ctx, outW - filOff, filOff, -1, 1, filLen);
    drawCornerFiligree(ctx, filOff, outH - filOff, 1, -1, filLen);
    drawCornerFiligree(ctx, outW - filOff, outH - filOff, -1, -1, filLen);

    // 5. Medallones esquineros con Cruz Potenzada cruceña
    const corners = [
      [medCenter, medCenter],
      [outW - medCenter, medCenter],
      [medCenter, outH - medCenter],
      [outW - medCenter, outH - medCenter],
    ];
    corners.forEach(([cx, cy]) => {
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

    // Doble filete dorado elegante + remate superior central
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

    // Cinta tricolor de Santa Cruz (Verde - Blanco - Verde)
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

    // Flor de Patujú botánica a la derecha de la cartela
    const patujuSize = Math.round(cardH * 0.42);
    const patujuX = cardX + cardW - Math.round(cardH * 0.42);
    const patujuY = cardY + cardH * 0.72;
    drawPatujuMotif(ctx, patujuX, patujuY, patujuSize);

    // Tipografía editorial proporcional (sin desbordes en pantallas angostas)
    const info = getLegendByTarget(activeTargetIndex);
    const companionLabel =
      companionActive && window.MURAL_AR_CHARACTERS
        ? `Con ${window.MURAL_AR_CHARACTERS.getLabel(companionCharId)} • Mural AR`
        : null;
    const frameTitle = isTargetVisible ? info.titulo : companionLabel || "Mural Leyendas de Santa Cruz";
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
    ctx.fillText(
      "Colegio Británico • Santa Cruz • Mural AR",
      textStartX,
      cardY + cardH * 0.72,
      maxTextW
    );
    ctx.restore();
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
    try {
      return localStorage.getItem("mural_ai_consent") === "1";
    } catch (_) {
      return false;
    }
  }

  function askAiConsent() {
    if (hasAiConsent()) return Promise.resolve(true);
    return new Promise((resolve) => {
      const finish = (ok) => {
        aiConsentModal.classList.add("hidden");
        aiConsentAccept.removeEventListener("click", onAccept);
        aiConsentCancel.removeEventListener("click", onCancel);
        aiConsentModal.removeEventListener("keydown", onKey);
        if (ok) {
          try {
            localStorage.setItem("mural_ai_consent", "1");
          } catch (_) {}
        }
        resolve(ok);
      };
      const onAccept = () => finish(true);
      const onCancel = () => finish(false);
      const onKey = (e) => {
        // Evita que los atajos globales (Escape/Tab) actúen sobre el modal de fondo
        e.stopPropagation();
        if (e.key === "Escape") finish(false);
        else trapFocusInDialog(e, aiConsentModal);
      };
      aiConsentAccept.addEventListener("click", onAccept);
      aiConsentCancel.addEventListener("click", onCancel);
      aiConsentModal.addEventListener("keydown", onKey);
      aiConsentModal.classList.remove("hidden");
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
        drawFrameFn: frameToggleCheckbox.checked ? drawArtisanalOrienteFrame : null,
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
        const resImg = await animator.requestStyledImage(rawBaseCanvas, styleId, contextTitle);
        styledImageCache.set(styleId, resImg);
      }

      if (!rawBaseCanvas || previewModal.classList.contains("hidden")) return;

      activeAnimationStyle = styleId;
      await renderStyledJpgPreview(styleId);
      syncPreviewAnimationUI();
      showToast(`Foto JPG "${styleInfo.label}" lista`);
    } catch (err) {
      syncPreviewAnimationUI();
      showToast((err && err.message) || "No se pudo transformar la imagen; intenta nuevamente", 3500);
    } finally {
      isGeneratingAnimation = false;
      setAnimateLoading(false);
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
    ctx.drawImage(rawBaseCanvas, 0, 0);

    if (frameToggleCheckbox.checked) {
      drawArtisanalOrienteFrame(ctx, outW, outH);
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
        if (wasHidden) {
          requestAnimationFrame(() => {
            if (closePreviewBtn) closePreviewBtn.focus();
          });
        }
      },
      "image/jpeg",
      0.95
    );
  }

  escudoCrestImg.addEventListener("load", () => {
    styledExportCache.forEach((entry) => {
      if (entry && entry.url) URL.revokeObjectURL(entry.url);
    });
    styledExportCache.clear();
    if (rawBaseCanvas && previewModal && !previewModal.classList.contains("hidden") && frameToggleCheckbox.checked) {
      renderPreviewWithOptionalFrame();
    }
  });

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

    // Render síncrono en el mismo frame antes de leer el buffer WebGL (garantiza captura 3D en iOS/Android)
    if (sceneEl.renderer && sceneEl.object3D && sceneEl.camera) {
      sceneEl.renderer.render(sceneEl.object3D, sceneEl.camera);
    }
    drawCover(ctx, arCanvas, arCanvas.width, arCanvas.height, outW, outH, isElementMirrored(arCanvas));

    resetActiveStyle();
    clearAnimationCaches();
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
    resetActiveStyle();
    clearAnimationCaches();
    setAnimateLoading(false);
    previewModal.classList.add("hidden");
    rawBaseCanvas = null;
    if (lastPreviewTrigger && typeof lastPreviewTrigger.focus === "function" && lastPreviewTrigger.isConnected) {
      lastPreviewTrigger.focus();
    }
    lastPreviewTrigger = null;
  }

  retakeBtn.addEventListener("click", closePreview);
  closePreviewBtn.addEventListener("click", closePreview);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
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
    if (!previewModal.classList.contains("hidden")) closePreview();
    if (!storyDrawer.classList.contains("hidden")) closeStoryDrawer();
  });

  function pauseForBackground() {
    if (pausedByVisibility) return;
    pausedByVisibility = true;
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
});
