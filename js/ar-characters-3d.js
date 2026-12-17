/**
 * Motor 2.5D de Personajes Reales del Mural (Three.js + A-Frame) — v2.22
 * - Prioriza WebP nativo en iOS Safari, Android Chrome y escritorio con fallback automático a PNG (ahorra ~8.3 MB en iPhone)
 * - Carga diferida bajo demanda al mostrarse el target o el Estudio Selfie (0 descargas bloqueantes en arranque)
 * - Geometrías auxiliares compartidas (chispas y pedestal) y soporte de prefers-reduced-motion
 */
(function () {
  "use strict";

  if (typeof AFRAME === "undefined") return;
  const THREE = AFRAME.THREE;

  const PNG_BASE = "./assets/personajes_png/";
  const WEBP_BASE = "./assets/personajes_webp/";
  const ASSET_VER = "?v=2.22";

  const CHARACTER_CATALOG = [
    { id: "duende", label: "El Duende", file: "05_duende.png", targetIndex: 3, accent: "#fbbf24", style: "mischief" },
    { id: "viudita", label: "La Viudita", file: "02_viudita.png", targetIndex: 1, accent: "#a855f7", style: "float" },
    { id: "carreton", label: "El Carretón", file: "01_carretonero.png", targetIndex: 0, accent: "#fb923c", style: "stride" },
    { id: "jichi", label: "El Jichi", file: "04_jichi.png", targetIndex: 2, accent: "#10b981", style: "serpent" },
    { id: "guajojo", label: "El Guajojó", file: "06_guajojo.png", targetIndex: 4, accent: "#38bdf8", style: "wing" },
    { id: "angelito", label: "Angelito Chiquitano", file: "11_angelito.png", targetIndex: 5, accent: "#fde047", style: "wing" },
    { id: "tajibo", label: "Tajibo Amarillo", file: "16_tajibo.png", targetIndex: 6, accent: "#facc15", style: "sway" },
    { id: "hospitalidad", label: "Ley del Cruceño", file: "22_hospitalidad.png", targetIndex: 7, accent: "#10b981", style: "pulse" },
    { id: "canoto", label: "Monumento a Cañoto", file: "14_canoto.png", targetIndex: 8, accent: "#2dd4bf", style: "hero" },
    { id: "chiriguano", label: "El Chiriguano", file: "13_chiriguano.png", targetIndex: 9, accent: "#f59e0b", style: "hero" },
    { id: "madre_india", label: "La Madre India", file: "15_madre_india.png", targetIndex: 10, accent: "#fb7185", style: "pulse" },
    { id: "tucan", label: "Tucán Toco", file: "17_tucan.png", targetIndex: 11, accent: "#fb923c", style: "wing" },
    { id: "abuelo", label: "Abuelo Chiquitano", file: "12_abuelo.png", targetIndex: 12, accent: "#ef4444", style: "dance" },
    { id: "paraba", label: "Paraba Azul", file: "18_paraba.png", targetIndex: 13, accent: "#3b82f6", style: "wing" },
    { id: "cruz_potenzada", label: "Cruz Potenzada", file: "19_cruz_potenzada.png", targetIndex: 14, accent: "#ef4444", style: "pulse" },
    { id: "cristo_redentor", label: "Cristo Redentor", file: "20_cristo_redentor.png", targetIndex: 15, accent: "#e2e8f0", style: "hero" },
    { id: "catedral", label: "Catedral San Lorenzo", file: "21_catedral.png", targetIndex: 16, accent: "#f97316", style: "hero" },
    { id: "mojon", label: "Mojón con Cara", file: "07_mojon.png", targetIndex: 17, accent: "#34d399", style: "pulse" },
    { id: "patuju", label: "Flor de Patujú", file: "10_patuju.png", targetIndex: 18, accent: "#10b981", style: "sway" },
    { id: "toborochi", label: "El Toborochi", file: "08_toborochi.png", targetIndex: 19, accent: "#f472b6", style: "sway" },
    { id: "bibosi", label: "Bibosi en Motacú", file: "09_bibosi.png", targetIndex: 20, accent: "#22c55e", style: "sway" },
    { id: "bohemio", label: "El Bohemio", file: "03_bohemio.png", targetIndex: null, accent: "#f43f5e", style: "mischief" },
  ];

  const TARGET_TO_CHARACTER = {
    0: "carreton",
    1: "viudita",
    2: "jichi",
    3: "duende",
    4: "guajojo",
    5: "angelito",
    6: "tajibo",
    7: "hospitalidad",
    8: "canoto",
    9: "chiriguano",
    10: "madre_india",
    11: "tucan",
    12: "abuelo",
    13: "paraba",
    14: "cruz_potenzada",
    15: "cristo_redentor",
    16: "catedral",
    17: "mojon",
    18: "patuju",
    19: "toborochi",
    20: "bibosi",
  };

  // Geometrías singleton compartidas (nunca se destruyen al desmontar instancias individuales)
  const SHARED_RING_GEO = new THREE.TorusGeometry(0.28, 0.009, 8, 36);
  const SHARED_DISC_GEO = new THREE.CircleGeometry(0.27, 28);
  const SHARED_SPARK_GEO = new THREE.SphereGeometry(0.011, 6, 6);
  const SHARED_GEOMETRIES = new Set([SHARED_RING_GEO, SHARED_DISC_GEO, SHARED_SPARK_GEO]);

  const textureLoader = new THREE.TextureLoader();
  const textureCache = new Map();

  /**
   * Carga WebP como formato primario universal (soportado por Safari iOS >= 14, Chrome, Edge y Firefox)
   * con respaldo automático al PNG original si el decodificador falla.
   */
  function loadMuralCutoutTexture(fileName, onReady) {
    const pngUrl = PNG_BASE + fileName + ASSET_VER;
    const webpUrl = WEBP_BASE + fileName.replace(/\.png$/i, ".webp") + ASSET_VER;
    let entry = textureCache.get(pngUrl);
    if (!entry) {
      entry = { texture: null, loaded: false, width: 1, height: 1, callbacks: [] };
      const applyLoadedTex = (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        loadedTex.anisotropy = 4;
        loadedTex.generateMipmaps = true;
        loadedTex.needsUpdate = true;
        entry.loaded = true;
        if (loadedTex.image) {
          entry.width = loadedTex.image.naturalWidth || loadedTex.image.width || 1;
          entry.height = loadedTex.image.naturalHeight || loadedTex.image.height || 1;
        }
        entry.callbacks.forEach((cb) => cb(entry));
        entry.callbacks = [];
      };
      const tex = textureLoader.load(
        webpUrl,
        applyLoadedTex,
        undefined,
        () => {
          const fbImg = new Image();
          fbImg.crossOrigin = "anonymous";
          fbImg.onload = () => {
            tex.image = fbImg;
            applyLoadedTex(tex);
          };
          fbImg.onerror = () => {
            entry.loaded = true;
            entry.callbacks.forEach((cb) => cb(entry));
            entry.callbacks = [];
          };
          fbImg.src = pngUrl;
        }
      );
      tex.colorSpace = THREE.SRGBColorSpace;
      entry.texture = tex;
      textureCache.set(pngUrl, entry);
    }

    if (onReady) {
      if (entry.loaded) {
        onReady(entry);
      } else {
        entry.callbacks.push(onReady);
      }
    }
    return entry;
  }

  function makePedestalAura(accentHex) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      SHARED_RING_GEO,
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = Math.PI / 2;
    g.add(ring);

    const disc = new THREE.Mesh(
      SHARED_DISC_GEO,
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.004;
    g.add(disc);
    return { group: g, ring };
  }

  function makeSparkleField(accentHex) {
    const group = new THREE.Group();
    const sparks = [];
    const goldMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.85,
    });
    const accentMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.8,
    });

    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(SHARED_SPARK_GEO, i % 2 === 0 ? goldMat : accentMat);
      const angle = (i / 12) * Math.PI * 2;
      const radius = 0.24 + (i % 3) * 0.08;
      const yBase = -0.25 + (i / 11) * 0.52;
      group.add(mesh);
      sparks.push({ mesh, angle, radius, yBase, speed: 0.55 + (i % 4) * 0.18, phase: i * 0.9 });
    }
    return { group, sparks };
  }

  function isReducedMotionPreferred() {
    if (window.MURAL_AR_UTILS && typeof window.MURAL_AR_UTILS.prefersReducedMotion === "function") {
      return window.MURAL_AR_UTILS.prefersReducedMotion();
    }
    return false;
  }

  /**
   * Construye el personaje 2.5D deformable con carga de textura bajo demanda (ensureTexture).
   */
  function buildCutoutCharacter(meta) {
    const root = new THREE.Group();
    const holder = new THREE.Group();
    root.add(holder);

    const SEG_X = 24;
    const SEG_Y = 32;

    const geomFront = new THREE.PlaneGeometry(0.68, 0.78, SEG_X, SEG_Y);
    const geomRim = geomFront.clone();
    const geomShadow = new THREE.PlaneGeometry(0.68, 0.78, 12, 16);

    let destroyed = false;
    let textureRequested = false;

    const matFront = new THREE.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
    });

    const rimColor = new THREE.Color(meta.accent || "#f59e0b").lerp(new THREE.Color(0x1f1408), 0.72);
    const matRim = new THREE.MeshBasicMaterial({
      color: rimColor,
      transparent: true,
      alphaTest: 0.06,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });

    const matShadow = new THREE.MeshBasicMaterial({
      color: 0x051114,
      transparent: true,
      alphaTest: 0.08,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const shadowMesh = new THREE.Mesh(geomShadow, matShadow);
    shadowMesh.position.set(0.016, -0.016, -0.032);
    shadowMesh.visible = false;
    holder.add(shadowMesh);

    const rimMeshBack = new THREE.Mesh(geomRim, matRim);
    rimMeshBack.position.set(0, 0, -0.012);
    rimMeshBack.visible = false;
    holder.add(rimMeshBack);

    const rimMeshMid = new THREE.Mesh(geomRim, matRim);
    rimMeshMid.position.set(0, 0, -0.006);
    rimMeshMid.visible = false;
    holder.add(rimMeshMid);

    const frontMesh = new THREE.Mesh(geomFront, matFront);
    frontMesh.position.set(0, 0, 0);
    frontMesh.visible = false;
    holder.add(frontMesh);

    let meshW = 0.68;
    let meshH = 0.78;
    let baseFront = Float32Array.from(geomFront.attributes.position.array);
    let baseShadow = Float32Array.from(geomShadow.attributes.position.array);

    const aura = makePedestalAura(meta.accent || "#fbbf24");
    aura.group.position.set(0, -meshH * 0.5 - 0.035, -0.01);
    root.add(aura.group);

    const sparkles = makeSparkleField(meta.accent || "#fbbf24");
    root.add(sparkles.group);

    function applyAspectRatio(imgW, imgH) {
      const ratio = imgW / Math.max(1, imgH);
      if (ratio >= 1.0) {
        meshW = 0.88;
        meshH = Math.max(0.48, meshW / ratio);
      } else {
        meshH = 0.86;
        meshW = Math.max(0.32, meshH * ratio);
      }

      const scaleX = meshW / 0.68;
      const scaleY = meshH / 0.78;

      const freshFront = new THREE.PlaneGeometry(meshW, meshH, SEG_X, SEG_Y);
      geomFront.attributes.position.copy(freshFront.attributes.position);
      geomFront.attributes.uv.copy(freshFront.attributes.uv);
      geomFront.computeBoundingBox();
      geomFront.computeBoundingSphere();
      baseFront = Float32Array.from(geomFront.attributes.position.array);
      freshFront.dispose();

      geomRim.attributes.position.copy(geomFront.attributes.position);
      geomRim.attributes.uv.copy(geomFront.attributes.uv);
      geomRim.computeBoundingBox();
      geomRim.computeBoundingSphere();

      const freshShadow = new THREE.PlaneGeometry(meshW, meshH, 12, 16);
      geomShadow.attributes.position.copy(freshShadow.attributes.position);
      geomShadow.attributes.uv.copy(freshShadow.attributes.uv);
      geomShadow.computeBoundingBox();
      geomShadow.computeBoundingSphere();
      baseShadow = Float32Array.from(geomShadow.attributes.position.array);
      freshShadow.dispose();

      aura.group.position.set(0, -meshH * 0.5 - 0.035, -0.01);
      aura.group.scale.set(Math.max(0.75, scaleX), 1, Math.max(0.75, scaleY * 0.9));
    }

    function revealCutoutMeshes() {
      shadowMesh.visible = true;
      rimMeshBack.visible = true;
      rimMeshMid.visible = true;
      frontMesh.visible = true;
    }

    function ensureTexture(onAspectUpdated) {
      if (textureRequested || destroyed) return;
      textureRequested = true;
      const textureEntry = loadMuralCutoutTexture(meta.file, (readyEntry) => {
        if (destroyed) return;
        applyAspectRatio(readyEntry.width, readyEntry.height);
        matFront.needsUpdate = true;
        matRim.needsUpdate = true;
        matShadow.needsUpdate = true;
        revealCutoutMeshes();
        if (typeof onAspectUpdated === "function") onAspectUpdated();
      });
      matFront.map = textureEntry.texture;
      matRim.map = textureEntry.texture;
      matShadow.map = textureEntry.texture;
      matFront.needsUpdate = true;
      matRim.needsUpdate = true;
      matShadow.needsUpdate = true;
      if (textureEntry.loaded) {
        revealCutoutMeshes();
        if (typeof onAspectUpdated === "function") onAspectUpdated();
      }
    }

    function animate(t, _dt, onAspectUpdated) {
      ensureTexture(onAspectUpdated);
      const motionScale = isReducedMotionPreferred() ? 0.2 : 1.0;

      const posFront = geomFront.attributes.position;
      const posRim = geomRim.attributes.position;
      const posShadow = geomShadow.attributes.position;
      const arrF = posFront.array;
      const arrR = posRim.array;
      const arrS = posShadow.array;

      const halfW = meshW * 0.5 || 0.34;
      const halfH = meshH * 0.5 || 0.39;
      const style = meta.style || "hero";

      for (let i = 0; i < arrF.length; i += 3) {
        const bx = baseFront[i];
        const by = baseFront[i + 1];
        const nx = bx / halfW;
        const ny = by / halfH;
        const v = ny * 0.5 + 0.5;

        const radial = Math.max(0, 1 - (nx * nx * 0.68 + (ny - 0.08) * (ny - 0.08) * 0.52));
        let dx = 0;
        let dy = 0;
        let dz = radial * 0.024;

        if (style === "serpent") {
          dz += Math.sin(nx * 3.6 - t * 3.0) * 0.028 * motionScale;
          dy += Math.sin(nx * 3.0 - t * 3.0) * 0.014 * motionScale;
        } else if (style === "wing") {
          const wingSpan = Math.pow(Math.abs(nx), 1.4);
          dz += wingSpan * Math.sin(t * 3.8) * 0.044 * motionScale;
          dy += wingSpan * Math.cos(t * 3.8) * 0.012 * motionScale;
        } else if (style === "float") {
          const cloakHem = Math.max(0, 1 - v * 1.25);
          dz += (cloakHem * Math.sin(t * 3.2 + nx * 2.6) * 0.034 + v * 0.016) * motionScale;
          dx += cloakHem * Math.sin(t * 2.4 + by * 3.6) * 0.01 * motionScale;
        } else if (style === "mischief") {
          dz += (radial * Math.sin(t * 2.6) * 0.018 + v * Math.sin(t * 2.0 + nx * 1.6) * 0.015) * motionScale;
          dx += Math.sin(t * 2.2 + v * 2.2) * 0.008 * v * motionScale;
        } else if (style === "stride") {
          dz += Math.sin(nx * 2.5 - t * 3.2) * 0.02 * motionScale;
          dy += Math.sin(nx * 2.2 + t * 3.8) * 0.01 * motionScale;
        } else if (style === "sway") {
          const topWeight = v * v;
          dx += topWeight * Math.sin(t * 1.7 + nx * 1.3) * 0.018 * motionScale;
          dz += topWeight * Math.cos(t * 1.5 + nx * 1.4) * 0.022 * motionScale;
        } else if (style === "dance") {
          const swing = Math.sin(t * 3.2 + ny * 2.0);
          dz += radial * 0.016 + Math.abs(nx) * swing * 0.02 * motionScale;
          dy += Math.abs(nx) * Math.sin(t * 3.2) * 0.009 * motionScale;
        } else {
          dz += radial * Math.sin(t * 1.9) * 0.015 * motionScale;
        }

        arrF[i] = bx + dx;
        arrF[i + 1] = by + dy;
        arrF[i + 2] = dz;

        arrR[i] = bx + dx;
        arrR[i + 1] = by + dy;
        arrR[i + 2] = dz * 0.85;
      }

      for (let i = 0; i < arrS.length; i += 3) {
        const bx = baseShadow[i];
        const by = baseShadow[i + 1];
        const nx = bx / halfW;
        arrS[i] = bx + Math.sin(t * 1.7 + by * 3.0) * 0.005 * motionScale;
        arrS[i + 1] = by;
        arrS[i + 2] = Math.sin(nx * 2.0 - t * 2.0) * 0.01 * motionScale;
      }

      posFront.needsUpdate = true;
      posRim.needsUpdate = true;
      posShadow.needsUpdate = true;

      if (style === "float") {
        holder.position.y = Math.sin(t * 1.7) * 0.022 * motionScale;
        holder.rotation.y = Math.sin(t * 1.0) * 0.11 * motionScale;
        holder.rotation.z = Math.sin(t * 1.4) * 0.02 * motionScale;
      } else if (style === "wing") {
        holder.position.y = Math.sin(t * 2.1) * 0.02 * motionScale;
        holder.rotation.y = Math.sin(t * 1.2) * 0.12 * motionScale;
        holder.rotation.x = Math.sin(t * 2.1) * 0.02 * motionScale;
      } else if (style === "mischief") {
        holder.position.y = Math.abs(Math.sin(t * 2.4)) * 0.02 * motionScale;
        holder.rotation.y = Math.sin(t * 1.6) * 0.13 * motionScale;
        holder.rotation.z = Math.sin(t * 2.4) * 0.025 * motionScale;
      } else if (style === "stride") {
        holder.position.y = Math.abs(Math.sin(t * 3.8)) * 0.016 * motionScale;
        holder.rotation.y = Math.sin(t * 1.15) * 0.1 * motionScale;
        holder.rotation.z = Math.sin(t * 3.8) * 0.018 * motionScale;
      } else if (style === "dance") {
        holder.position.y = Math.abs(Math.sin(t * 3.1)) * 0.02 * motionScale;
        holder.rotation.y = Math.sin(t * 1.5) * 0.12 * motionScale;
        holder.rotation.z = Math.sin(t * 3.1) * 0.025 * motionScale;
      } else if (style === "sway") {
        holder.position.y = Math.sin(t * 1.3) * 0.01 * motionScale;
        holder.rotation.y = Math.sin(t * 0.95) * 0.09 * motionScale;
        holder.rotation.z = Math.sin(t * 1.3) * 0.015 * motionScale;
      } else {
        holder.position.y = Math.sin(t * 1.5) * 0.014 * motionScale;
        holder.rotation.y = Math.sin(t * 1.0) * 0.1 * motionScale;
      }

      aura.ring.rotation.z = t * 0.85 * motionScale;
      aura.ring.material.opacity = 0.42 + 0.18 * Math.sin(t * 2.5) * motionScale;

      for (let i = 0; i < sparkles.sparks.length; i++) {
        const sp = sparkles.sparks[i];
        const a = sp.angle + t * sp.speed * motionScale;
        sp.mesh.position.set(
          Math.cos(a) * sp.radius,
          sp.yBase + Math.sin(t * 1.9 + sp.phase) * 0.05 * motionScale,
          Math.sin(a) * 0.12 + 0.04
        );
        const s = 0.65 + 0.45 * Math.sin(t * 3.4 + sp.phase) * motionScale;
        sp.mesh.scale.setScalar(s);
      }
    }

    return {
      root,
      animate,
      ensureTexture,
      getMeshWidth: () => meshW,
      dispose: () => {
        destroyed = true;
        geomFront.dispose();
        geomRim.dispose();
        geomShadow.dispose();
        matFront.dispose();
        matRim.dispose();
        matShadow.dispose();
      },
    };
  }

  function isEntityActivelyShown(el) {
    if (window.MURAL_AR_UTILS && typeof window.MURAL_AR_UTILS.isEntityActivelyShown === "function") {
      return window.MURAL_AR_UTILS.isEntityActivelyShown(el);
    }
    if (!el || !el.object3D) return false;
    let cur = el.object3D;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    const targetHost = typeof el.closest === "function" ? el.closest(".mural-target") : null;
    if (targetHost && targetHost.dataset.tracked !== "true") return false;
    return true;
  }

  function disposeGroup(group, instance) {
    if (instance && typeof instance.dispose === "function") {
      instance.dispose();
    }
    if (!group) return;
    const disposedGeos = new Set();
    const disposedMats = new Set();
    group.traverse((obj) => {
      if (obj.geometry && !SHARED_GEOMETRIES.has(obj.geometry) && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      }
    });
  }

  if (!AFRAME.components["ar-character-3d"]) {
    AFRAME.registerComponent("ar-character-3d", {
      schema: {
        character: { type: "string", default: "duende" },
        scaleFactor: { type: "number", default: 1.0 },
      },
      init: function () {
        this.instance = null;
        this.elapsed = 0;
        this.mountCharacter();
      },
      update: function (oldData) {
        if (!oldData || oldData.character !== this.data.character) {
          this.mountCharacter();
          if (this.instance && isEntityActivelyShown(this.el)) {
            this.instance.ensureTexture(() => {
              this.el.emit("mural-character-resized", null, false);
            });
          }
        }
        if (this.instance && this.instance.root) {
          this.instance.root.scale.setScalar(this.data.scaleFactor);
        }
      },
      mountCharacter: function () {
        if (this.instance) {
          this.el.removeObject3D("mesh");
          disposeGroup(this.instance.root, this.instance);
          this.instance = null;
        }
        const found =
          CHARACTER_CATALOG.find((c) => c.id === this.data.character) ||
          CHARACTER_CATALOG[0];
        this.instance = buildCutoutCharacter(found);
        this.instance.root.scale.setScalar(this.data.scaleFactor);
        this.el.setObject3D("mesh", this.instance.root);
      },
      tick: function (time, delta) {
        if (!this.instance || !this.instance.animate) return;
        if (!isEntityActivelyShown(this.el)) return;
        const dt = Math.min((delta || 16) / 1000, 0.05);
        this.elapsed += dt;
        this.instance.animate(this.elapsed, dt, () => {
          this.el.emit("mural-character-resized", null, false);
        });
      },
      remove: function () {
        if (this.instance) {
          this.el.removeObject3D("mesh");
          disposeGroup(this.instance.root, this.instance);
          this.instance = null;
        }
      },
    });
  }

  window.MURAL_AR_CHARACTERS = {
    catalog: CHARACTER_CATALOG,
    byTargetIndex: TARGET_TO_CHARACTER,
    preloadCharacter: (id) => {
      const found = CHARACTER_CATALOG.find((c) => c.id === id);
      if (found) loadMuralCutoutTexture(found.file);
    },
    getLabel: (id) => {
      const found = CHARACTER_CATALOG.find((c) => c.id === id);
      return found ? found.label : "Personaje 2.5D";
    },
    getMeta: (id) => CHARACTER_CATALOG.find((c) => c.id === id) || CHARACTER_CATALOG[0],
  };
})();
