/**
 * Mural AR — Componentes y Shaders A-Frame / Three.js (v2.22)
 * - Utilidades compartidas (safeRoundRect, isHierarchyVisible, VideoTexture cache, prefersReducedMotion)
 * - Shader GLSL: stacked-alpha (holograma + teletransporte 2D con reloj autónomo desacoplado)
 * - Componentes 3D: mural-aura (textura compartida), holo-projector y ar-plaque (carga diferida en VRAM)
 */
(function () {
  "use strict";

  function isHierarchyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  function isEntityActivelyShown(el) {
    if (!el || !el.object3D || !isHierarchyVisible(el.object3D)) return false;
    if (typeof el.closest === "function") {
      const targetHost = el.closest(".mural-target");
      if (targetHost && targetHost.dataset.tracked !== "true") return false;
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

  const reducedMotionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  const activeHoloMaterials = new Set();
  let holoBeamStartMs = 0;
  let lastHoloTickTime = -1;

  function triggerHoloTeleport() {
    holoBeamStartMs = performance.now();
  }

  function computeHoloBeamProgress() {
    if (prefersReducedMotion()) return 1.25;
    if (holoBeamStartMs <= 0) return 1.25;
    const elapsedTeleport = Math.max(0.0, performance.now() - holoBeamStartMs - 180.0);
    return Math.min(1.25, Math.max(0.0, elapsedTeleport / 2050.0));
  }

  function syncHoloUniforms(timeMs) {
    if (activeHoloMaterials.size === 0 || timeMs === lastHoloTickTime) return;
    lastHoloTickTime = timeMs;
    const sec = (timeMs || 0) * 0.001;
    const beamProg = computeHoloBeamProgress();
    activeHoloMaterials.forEach((mat) => {
      if (mat && mat.uniforms) {
        if (mat.uniforms.uTime) mat.uniforms.uTime.value = sec;
        if (mat.uniforms.uBeam) mat.uniforms.uBeam.value = beamProg;
      }
    });
  }

  function enableContinuousAutofocus(streamOrTrack) {
    if (!streamOrTrack) return;
    const track =
      typeof streamOrTrack.getVideoTracks === "function"
        ? streamOrTrack.getVideoTracks()[0]
        : streamOrTrack;
    if (!track || typeof track.getCapabilities !== "function" || typeof track.applyConstraints !== "function") {
      return;
    }
    try {
      const caps = track.getCapabilities();
      if (caps && Array.isArray(caps.focusMode) && caps.focusMode.includes("continuous")) {
        track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
      }
    } catch (_) {}
  }

  // Mejora de nitidez para MindAR: solicita HD 720p (1280x720) + autoenfoque continuo en lugar de VGA 640x480 por defecto.
  if (
    typeof navigator !== "undefined" &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function" &&
    !navigator.mediaDevices.__muralHdPatched
  ) {
    const origGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async function (constraints) {
      if (
        constraints &&
        constraints.video &&
        typeof constraints.video === "object" &&
        !constraints.video.width &&
        !constraints.video.height
      ) {
        const hdConstraints = Object.assign({}, constraints, {
          video: Object.assign({ width: { ideal: 1280 }, height: { ideal: 720 } }, constraints.video),
        });
        try {
          const hdStream = await origGetUserMedia(hdConstraints);
          enableContinuousAutofocus(hdStream);
          return hdStream;
        } catch (_) {
          // Respaldo transparente a las restricciones originales si el dispositivo es antiguo
        }
      }
      const fallbackStream = await origGetUserMedia(constraints);
      enableContinuousAutofocus(fallbackStream);
      return fallbackStream;
    };
    navigator.mediaDevices.__muralHdPatched = true;
  }

  window.MURAL_AR_UTILS = {
    isHierarchyVisible,
    isEntityActivelyShown,
    safeRoundRect,
    triggerHoloTeleport,
    prefersReducedMotion,
    enableContinuousAutofocus,
  };

  if (typeof AFRAME === "undefined") return;
  const THREE = AFRAME.THREE;

  // Parche para A-Frame 1.5.0: setupRenderer() omite reenviar preserveDrawingBuffer: true a THREE.WebGLRenderer.
  // Forzamos preserveDrawingBuffer: true únicamente sobre el canvas principal (.a-canvas) para capturas seguras en iOS Safari / Metal.
  if (typeof HTMLCanvasElement !== "undefined" && !HTMLCanvasElement.prototype.__muralPreservePatched) {
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (
        (type === "webgl" || type === "webgl2" || type === "experimental-webgl") &&
        this.classList &&
        this.classList.contains("a-canvas")
      ) {
        attrs = Object.assign({}, attrs || {}, { preserveDrawingBuffer: true });
      }
      return origGetContext.call(this, type, attrs);
    };
    HTMLCanvasElement.prototype.__muralPreservePatched = true;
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

  let sharedAuraSpriteTex = null;
  function getAuraSpriteTexture() {
    if (sharedAuraSpriteTex) return sharedAuraSpriteTex;
    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext("2d");
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }
    sharedAuraSpriteTex = new THREE.CanvasTexture(spriteCanvas);
    return sharedAuraSpriteTex;
  }

  let sharedConeTex = null;
  function getHoloConeTexture() {
    if (sharedConeTex) return sharedConeTex;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      const grad = g.createLinearGradient(0, 256, 0, 0);
      grad.addColorStop(0.0, "rgba(34, 211, 238, 0.36)");
      grad.addColorStop(0.28, "rgba(52, 211, 153, 0.12)");
      grad.addColorStop(0.75, "rgba(34, 211, 238, 0.0)");
      grad.addColorStop(1.0, "rgba(34, 211, 238, 0.0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 256);
    }
    sharedConeTex = new THREE.CanvasTexture(c);
    sharedConeTex.colorSpace = THREE.SRGBColorSpace;
    return sharedConeTex;
  }

  // 1. Shader Stacked-Alpha Holograma + Teletransporte (compatible iOS Safari + Android Chrome)
  // Mitad superior (v: 0.502..0.998) = RGB | Mitad inferior (v: 0.002..0.498) = Máscara Alpha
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

              float scanWave = 0.87 + 0.13 * sin(vUv.y * 175.0 - uTime * 8.5);
              float holoFlicker = 0.93 + 0.07 * sin(uTime * 19.0 + sin(uTime * 6.0));
              vec3 holoCyan = vec3(0.20, 0.93, 1.0);
              vec3 holoEmerald = vec3(0.35, 0.96, 0.76);
              float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + vUv.y * 4.5);
              vec3 holoTint = mix(holoCyan, holoEmerald, pulse * 0.45);

              float beamY = clamp(uBeam, 0.0, 1.25);
              float materialized = 1.0 - smoothstep(beamY - 0.07, beamY + 0.025, vUv.y);
              float beamDist = abs(vUv.y - beamY);
              float beamActive = step(beamY, 1.14);
              float beamCore = exp(-beamDist * 40.0) * beamActive;
              float beamGlow = exp(-beamDist * 15.0) * beamActive;
              float ringSpan = smoothstep(0.46, 0.14, abs(vUv.x - 0.5)) * beamActive;
              float airRing = exp(-beamDist * 55.0) * ringSpan * 0.45;
              float sparkNoise = hash12(vec2(floor(vUv.x * 54.0), floor(vUv.y * 104.0 - uTime * 24.0)));
              float quant = step(0.74, sparkNoise) * exp(-beamDist * 20.0) * beamActive;

              float innerRim = smoothstep(0.18, 0.52, rawA) * (1.0 - smoothstep(0.55, 0.90, rawA));
              vec3 matCol = rgb * scanWave;
              matCol = mix(matCol, mix(matCol, holoTint, 0.38), 0.20);
              matCol = mix(matCol, matCol + holoTint * 0.42, innerRim);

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

  // Sistema ligero de escena para mantener actualizados los uniforms GLSL de stacked-alpha sin depender de holo-projector
  if (!AFRAME.systems["holo-uniform-clock"]) {
    AFRAME.registerSystem("holo-uniform-clock", {
      tick: function (time) {
        syncHoloUniforms(time);
      },
    });
  }

  // 2. Componente 3D 'mural-aura': partículas doradas y esmeraldas con textura compartida
  if (!AFRAME.components["mural-aura"]) {
    AFRAME.registerComponent("mural-aura", {
      schema: {
        count: { type: "int", default: 42 },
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

        const mat = new THREE.PointsMaterial({
          size: 0.055,
          map: getAuraSpriteTexture(),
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
        if (!this.points || !timeDelta || !isEntityActivelyShown(this.el)) return;
        if (prefersReducedMotion()) return;
        const dt = Math.min(timeDelta / 1000, 0.05);
        const pos = this.points.geometry.attributes.position;
        for (let i = 0; i < this.data.count; i++) {
          let y = pos.getY(i) + this.speeds[i] * dt;
          const x = pos.getX(i) + Math.sin(time * 0.0015 + i) * 0.0008;
          if (y > 0.72) y = -0.68;
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      },
      remove: function () {
        if (!this.points) return;
        this.el.removeObject3D("mesh");
        if (this.points.geometry) this.points.geometry.dispose();
        if (this.points.material) this.points.material.dispose();
        this.points = null;
      },
    });
  }

  // 2b. Proyector holográfico 3D en base
  if (!AFRAME.components["holo-projector"]) {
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
        syncHoloUniforms(time);
        const sec = (time || 0) * 0.001;
        const beamProg = computeHoloBeamProgress();
        if (!prefersReducedMotion()) {
          this.outerRing.rotation.z = sec * 1.1;
          this.innerRing.rotation.z = -sec * 1.65;
          this.coneMesh.rotation.y = sec * 0.35;
        }
        this.coneMesh.material.opacity = beamProg < 1.12 ? 0.82 : 0.42 + 0.12 * Math.sin(sec * 3.0);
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

  // 3. Componente 3D 'ar-plaque': placa artesanal en Canvas HD con generación diferida bajo demanda (ahorra ~20.5 MB VRAM al iniciar)
  if (!AFRAME.components["ar-plaque"]) {
    AFRAME.registerComponent("ar-plaque", {
      schema: {
        title: { type: "string", default: "Mural Santa Cruz" },
        tag: { type: "string", default: "LEYENDA" },
      },
      init: function () {
        this.plaqueTex = null;
        this.plaqueCanvas = null;
        this.onObjSet = null;
        this.targetHost = typeof this.el.closest === "function" ? this.el.closest(".mural-target") : null;
        this.onTargetLost = () => this.disposePlaqueTexture();
        if (this.targetHost) {
          this.targetHost.addEventListener("targetLost", this.onTargetLost);
        }
      },
      disposePlaqueTexture: function () {
        if (this.onObjSet) {
          this.el.removeEventListener("object3dset", this.onObjSet);
          this.onObjSet = null;
        }
        const mesh = this.el.getObject3D("mesh");
        if (mesh && mesh.material && mesh.material.map === this.plaqueTex) {
          mesh.material.map = null;
          mesh.material.needsUpdate = true;
        }
        if (this.plaqueTex) {
          this.plaqueTex.dispose();
          this.plaqueTex = null;
        }
        if (this.plaqueCanvas) {
          this.plaqueCanvas.width = 0;
          this.plaqueCanvas.height = 0;
          this.plaqueCanvas = null;
        }
      },
      buildPlaqueTexture: function () {
        if (this.plaqueTex) return;
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 248;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const bgGrad = ctx.createLinearGradient(0, 0, 1024, 248);
        bgGrad.addColorStop(0, "rgba(18, 42, 34, 0.94)");
        bgGrad.addColorStop(1, "rgba(42, 22, 12, 0.94)");
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        safeRoundRect(ctx, 10, 10, 1004, 228, 40);
        ctx.fill();

        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        safeRoundRect(ctx, 22, 22, 980, 204, 30);
        ctx.stroke();

        const stripeX = 42;
        const stripeW = 14;
        ctx.fillStyle = "#059669";
        ctx.fillRect(stripeX, 42, stripeW, 54);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(stripeX, 96, stripeW, 54);
        ctx.fillStyle = "#059669";
        ctx.fillRect(stripeX, 150, stripeW, 54);

        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        safeRoundRect(ctx, 76, 38, 370, 46, 23);
        ctx.fill();

        ctx.fillStyle = "#451a03";
        ctx.font = "800 25px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.tag.toUpperCase(), 261, 61);

        ctx.fillStyle = "#fffbeb";
        ctx.font = '700 48px Georgia, "Times New Roman", serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(this.data.title, 78, 152, 870);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        this.plaqueCanvas = canvas;
        this.plaqueTex = tex;

        const applyTex = () => {
          const mesh = this.el.getObject3D("mesh");
          if (mesh && mesh.material) {
            mesh.material.map = tex;
            mesh.material.transparent = true;
            mesh.material.needsUpdate = true;
          }
        };

        if (this.el.getObject3D("mesh")) {
          applyTex();
        } else {
          this.onObjSet = () => applyTex();
          this.el.addEventListener("object3dset", this.onObjSet, { once: true });
        }
      },
      tick: function () {
        if (this.plaqueTex) return;
        if (!isEntityActivelyShown(this.el)) return;
        this.buildPlaqueTexture();
      },
      remove: function () {
        if (this.targetHost && this.onTargetLost) {
          this.targetHost.removeEventListener("targetLost", this.onTargetLost);
        }
        this.disposePlaqueTexture();
      },
    });
  }
})();
