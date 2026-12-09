/**
 * Motor de Personajes 3D Animados del Oriente Boliviano (Three.js + A-Frame)
 * Construye 9 personajes escultóricos/articulados 100% en 3D real sin dependencias de pago.
 * Se usan tanto emergiendo de las pinturas del mural como en Modo Selfie / Foto 3D.
 */
(function () {
  "use strict";

  if (typeof AFRAME === "undefined") return;
  const THREE = AFRAME.THREE;

  const CHARACTER_CATALOG = [
    { id: "duende", label: "El Duende", targetIndex: 3, accent: "#fbbf24" },
    { id: "viudita", label: "La Viudita", targetIndex: 1, accent: "#a855f7" },
    { id: "carreton", label: "El Carretón", targetIndex: 0, accent: "#34d399" },
    { id: "jichi", label: "El Jichi", targetIndex: 2, accent: "#06b6d4" },
    { id: "guajojo", label: "El Guajojó", targetIndex: 4, accent: "#38bdf8" },
    { id: "angelito", label: "Angelito Chiquitano", targetIndex: 5, accent: "#fbbf24" },
    { id: "abuelo", label: "Abuelo Chiquitano", targetIndex: null, accent: "#ef4444" },
    { id: "tajibo", label: "Tajibo Dorado", targetIndex: 6, accent: "#facc15" },
    { id: "patuju", label: "Patujú y Saó", targetIndex: 7, accent: "#10b981" },
  ];

  const TARGET_TO_CHARACTER = {
    0: "carreton",
    1: "viudita",
    2: "jichi",
    3: "duende",
    4: "guajojo",
    5: "angelito",
    6: "tajibo",
    7: "patuju",
  };

  function matStd(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.55,
      metalness: opts.metalness ?? 0.12,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
    });
  }

  function matGlow(color, opacity = 0.85) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      side: THREE.DoubleSide,
    });
  }

  function makePedestalAura(accentHex) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.014, 10, 40),
      matGlow(accentHex, 0.65)
    );
    ring.rotation.x = Math.PI / 2;
    g.add(ring);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 32),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.005;
    g.add(disc);
    return { group: g, ring };
  }

  // 1. EL CARRETÓN DE LA OTRA VIDA
  function buildCarreton() {
    const root = new THREE.Group();
    const wood = matStd(0x5c2d12, { roughness: 0.72 });
    const darkWood = matStd(0x3b1a08, { roughness: 0.8 });
    const canopyMat = matStd(0xe2e8f0, {
      roughness: 0.4,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const ghostMat = matStd(0xcffafe, {
      emissive: 0x22d3ee,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.88,
    });

    const cart = new THREE.Group();
    cart.position.y = 0.16;

    // Plataforma
    const bed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.62), wood);
    cart.add(bed);

    // Barandas laterales
    [-0.19, 0.19].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.58), darkWood);
      rail.position.set(x, 0.07, 0);
      cart.add(rail);
    });

    // Yugo delantero
    [-0.08, 0.08].forEach((x) => {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 8), darkWood);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.set(x, -0.01, 0.42);
      cart.add(shaft);
    });

    // Arcos del toldo espectral
    for (let i = -1; i <= 1; i++) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.012, 8, 20, Math.PI), darkWood);
      hoop.position.set(0, 0.12, i * 0.22);
      cart.add(hoop);
    }
    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.52, 20, 1, true, -Math.PI / 2, Math.PI),
      canopyMat
    );
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.set(0, 0.12, -0.02);
    cart.add(canopy);

    // Ruedas de carreta con rayos giratorios
    const wheels = [];
    [-0.25, 0.25].forEach((x) => {
      const w = new THREE.Group();
      w.position.set(x, -0.02, -0.04);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 10, 24), darkWood);
      rim.rotation.y = Math.PI / 2;
      w.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 12), wood);
      hub.rotation.z = Math.PI / 2;
      w.add(hub);
      for (let s = 0; s < 6; s++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 6), wood);
        spoke.rotation.x = (s * Math.PI) / 3;
        w.add(spoke);
      }
      cart.add(w);
      wheels.push(w);
    });

    // Carretero fantasma al frente
    const driver = new THREE.Group();
    driver.position.set(0, 0.16, 0.22);
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 14), ghostMat);
    cloak.position.y = 0.04;
    driver.add(cloak);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), ghostMat);
    head.position.y = 0.17;
    driver.add(head);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.014, 18), darkWood);
    hatBrim.position.y = 0.205;
    driver.add(hatBrim);
    const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 16), darkWood);
    hatTop.position.y = 0.245;
    driver.add(hatTop);
    cart.add(driver);

    // Farol colgante luminoso
    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(0.18, 0.14, 0.32);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.08, 6), darkWood);
    chain.position.y = -0.04;
    lanternPivot.add(chain);
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 1), matGlow(0xfbbf24, 0.95));
    flame.position.y = -0.09;
    lanternPivot.add(flame);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), matGlow(0x34d399, 0.25));
    halo.position.y = -0.09;
    lanternPivot.add(halo);
    cart.add(lanternPivot);

    // Espíritus / neblina orbital
    const wisps = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), matGlow(0x67e8f9, 0.7));
      root.add(orb);
      wisps.push({ mesh: orb, phase: (i * Math.PI * 2) / 6 });
    }

    root.add(cart);
    const aura = makePedestalAura(0x34d399);
    aura.group.position.y = -0.06;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        cart.position.y = 0.16 + Math.sin(t * 2.2) * 0.035;
        cart.rotation.z = Math.sin(t * 1.6) * 0.035;
        wheels.forEach((w) => (w.rotation.x = t * 2.6));
        lanternPivot.rotation.z = Math.sin(t * 3.1) * 0.28;
        lanternPivot.rotation.x = Math.cos(t * 2.3) * 0.15;
        driver.rotation.y = Math.sin(t * 1.1) * 0.18;
        wisps.forEach((w) => {
          const a = t * 1.4 + w.phase;
          w.mesh.position.set(Math.cos(a) * 0.36, 0.18 + Math.sin(t * 2 + w.phase) * 0.14, Math.sin(a) * 0.36);
        });
        aura.ring.rotation.z = t * 0.6;
      },
    };
  }

  // 2. LA VIUDITA
  function buildViudita() {
    const root = new THREE.Group();
    const dressMat = matStd(0x111827, { roughness: 0.45, metalness: 0.2, emissive: 0x3b0764, emissiveIntensity: 0.28 });
    const veilMat = matStd(0x1e1b4b, { transparent: true, opacity: 0.58, side: THREE.DoubleSide, emissive: 0x6b21a8, emissiveIntensity: 0.3 });
    const skinMat = matStd(0xf1f5f9, { roughness: 0.35, emissive: 0x94a3b8, emissiveIntensity: 0.12 });
    const hairMat = matStd(0x09090b, { roughness: 0.6 });

    const body = new THREE.Group();

    // Falda amplia esculpida con LatheGeometry
    const pts = [
      new THREE.Vector2(0.24, -0.34),
      new THREE.Vector2(0.18, -0.12),
      new THREE.Vector2(0.08, 0.12),
      new THREE.Vector2(0.075, 0.26),
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), dressMat);
    body.add(skirt);

    // Cinturón dorado plateado
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.012, 8, 24), matStd(0xc084fc, { metalness: 0.5, emissive: 0x7e22ce, emissiveIntensity: 0.3 }));
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.11;
    body.add(sash);

    // Cabeza pálida y ojos luminosos
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 18), skinMat);
    head.position.y = 0.36;
    body.add(head);

    [-0.024, 0.024].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), matGlow(0xf43f5e, 0.95));
      eye.position.set(ex, 0.368, 0.068);
      body.add(eye);
    });

    // Cabello y velo flotante translúcido
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.084, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hair.position.set(0, 0.37, -0.01);
    hair.rotation.x = -0.2;
    body.add(hair);

    const veil = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 18, 1, true), veilMat);
    veil.position.set(0, 0.17, -0.06);
    veil.rotation.x = 0.18;
    body.add(veil);

    // Brazo derecho extendido sosteniendo farol colonial con llama violeta-dorada
    const armPivot = new THREE.Group();
    armPivot.position.set(0.09, 0.24, 0.02);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.22, 8), dressMat);
    arm.rotation.z = -1.15;
    arm.rotation.y = -0.45;
    arm.position.set(0.08, -0.02, 0.07);
    armPivot.add(arm);

    const lantern = new THREE.Group();
    lantern.position.set(0.17, -0.05, 0.14);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.08, 6, 1, true), matStd(0x27272a, { metalness: 0.7 }));
    cage.position.y = -0.06;
    lantern.add(cage);
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), matGlow(0xfbbf24, 0.98));
    flame.position.y = -0.06;
    lantern.add(flame);
    const flameGlow = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), matGlow(0xc084fc, 0.32));
    flameGlow.position.y = -0.06;
    lantern.add(flameGlow);
    armPivot.add(lantern);
    body.add(armPivot);

    // Brazo izquierdo
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.2, 8), dressMat);
    leftArm.position.set(-0.11, 0.16, 0.03);
    leftArm.rotation.z = 0.45;
    body.add(leftArm);

    // Fuegos fatuos orbitando
    const fireflies = [];
    for (let i = 0; i < 8; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), matGlow(i % 2 ? 0xc084fc : 0x34d399, 0.85));
      root.add(f);
      fireflies.push({ mesh: f, angle: (i * Math.PI * 2) / 8, h: -0.25 + i * 0.08 });
    }

    root.add(body);
    const aura = makePedestalAura(0xa855f7);
    aura.group.position.y = -0.35;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        body.position.y = Math.sin(t * 2.0) * 0.055;
        body.rotation.y = Math.sin(t * 0.85) * 0.25;
        veil.rotation.z = Math.sin(t * 1.9) * 0.08;
        armPivot.rotation.x = Math.sin(t * 1.8) * 0.1;
        lantern.rotation.z = Math.sin(t * 3.0) * 0.16;
        flame.scale.setScalar(0.9 + Math.sin(t * 9) * 0.15);
        fireflies.forEach((f, idx) => {
          const a = f.angle + t * 1.3;
          f.mesh.position.set(Math.cos(a) * 0.28, f.h + Math.sin(t * 2.5 + idx) * 0.05, Math.sin(a) * 0.28);
        });
        aura.ring.rotation.z = -t * 0.8;
      },
    };
  }

  // 3. EL JICHI (Guardián mitológico del agua)
  function buildJichi() {
    const root = new THREE.Group();
    const scaleMat = matStd(0x059669, { roughness: 0.28, metalness: 0.35, emissive: 0x0d9488, emissiveIntensity: 0.28 });
    const bellyMat = matStd(0x2dd4bf, { roughness: 0.35, emissive: 0x14b8a6, emissiveIntensity: 0.2 });
    const finMat = matStd(0xfbbf24, { roughness: 0.4, emissive: 0xd97706, emissiveIntensity: 0.25, side: THREE.DoubleSide });

    const serpent = new THREE.Group();
    // Espiral sinuosa 3D con TubeGeometry
    const curvePts = [];
    for (let i = 0; i <= 28; i++) {
      const p = i / 28;
      const angle = p * Math.PI * 3.1;
      const radius = 0.26 * (1 - p * 0.65);
      curvePts.push(new THREE.Vector3(Math.cos(angle) * radius, -0.28 + p * 0.64, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 56, 0.052, 12, false), scaleMat);
    serpent.add(tube);

    // Cresta dorsal dorada siguiendo la curva
    for (let i = 4; i < curvePts.length - 2; i += 2) {
      const pt = curvePts[i];
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 5), finMat);
      spine.position.copy(pt).add(new THREE.Vector3(0, 0.045, 0));
      serpent.add(spine);
    }

    // Cabeza de dragón-serpiente en la cima de la espiral
    const topPt = curvePts[curvePts.length - 1];
    const headGroup = new THREE.Group();
    headGroup.position.copy(topPt);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 16), scaleMat);
    skull.scale.set(1.05, 0.85, 1.35);
    headGroup.add(skull);

    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.13, 12), bellyMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.01, 0.11);
    headGroup.add(snout);

    // Ojos dorados luminosos y cuernos/barbas acuáticas
    [-0.05, 0.05].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), matGlow(0xfde047, 1));
      eye.position.set(ex, 0.032, 0.075);
      headGroup.add(eye);

      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.11, 6), finMat);
      crest.position.set(ex * 0.9, 0.07, -0.04);
      crest.rotation.x = -0.65;
      crest.rotation.z = ex > 0 ? -0.35 : 0.35;
      headGroup.add(crest);
    });
    serpent.add(headGroup);

    // Ondas concéntricas de agua en la base
    const ripples = [];
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.185, 32), matGlow(0x22d3ee, 0.7));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.32;
      root.add(ring);
      ripples.push({ mesh: ring, offset: r / 3 });
    }

    root.add(serpent);
    return {
      root,
      animate: (t) => {
        serpent.rotation.y = t * 0.75;
        serpent.position.y = Math.sin(t * 2.3) * 0.04;
        headGroup.rotation.x = Math.sin(t * 2.8) * 0.14;
        headGroup.rotation.y = Math.cos(t * 1.9) * 0.22;
        ripples.forEach((rp) => {
          const cycle = (t * 0.55 + rp.offset) % 1;
          const s = 0.8 + cycle * 1.4;
          rp.mesh.scale.set(s, s, 1);
          rp.mesh.material.opacity = (1 - cycle) * 0.72;
        });
      },
    };
  }

  // 4. EL DUENDE
  function buildDuende() {
    const root = new THREE.Group();
    const tunicMat = matStd(0x047857, { roughness: 0.5 });
    const sashMat = matStd(0xdc2626, { roughness: 0.45 });
    const skinMat = matStd(0xfdba74, { roughness: 0.45 });
    const strawMat = matStd(0xeab308, { roughness: 0.72, emissive: 0x713f12, emissiveIntensity: 0.12 });
    const bootMat = matStd(0x451a03, { roughness: 0.65 });

    const duende = new THREE.Group();

    // Botas puntiagudas y piernas
    [-0.06, 0.06].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.16, 10), bootMat);
      leg.position.set(lx, -0.22, 0);
      duende.add(leg);
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 10), bootMat);
      toe.rotation.x = Math.PI / 2.2;
      toe.position.set(lx, -0.29, 0.04);
      duende.add(toe);
    });

    // Túnica y faja roja
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.28, 16), tunicMat);
    torso.position.y = -0.02;
    duende.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.108, 0.045, 16), sashMat);
    belt.position.y = -0.04;
    duende.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.02), matStd(0xfbbf24, { metalness: 0.8 }));
    buckle.position.set(0, -0.04, 0.105);
    duende.add(buckle);

    // Cabeza traviesa y orejas puntiagudas
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 18), skinMat);
    head.position.y = 0.21;
    duende.add(head);

    [-0.095, 0.095].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.085, 8), skinMat);
      ear.position.set(ex, 0.215, 0);
      ear.rotation.z = ex > 0 ? -1.1 : 1.1;
      duende.add(ear);
    });

    [-0.032, 0.032].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), matGlow(0xfef08a, 1));
      eye.position.set(ex, 0.225, 0.085);
      duende.add(eye);
    });

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), matStd(0xf97316));
    nose.position.set(0, 0.205, 0.095);
    duende.add(nose);

    // Gran sombrero alón de saó
    const hat = new THREE.Group();
    hat.position.set(0, 0.285, 0);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.016, 26), strawMat);
    hat.add(brim);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.21, 20), strawMat);
    crown.position.y = 0.105;
    hat.add(crown);
    const hatRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.012, 8, 24), sashMat);
    hatRibbon.rotation.x = Math.PI / 2;
    hatRibbon.position.y = 0.018;
    hat.add(hatRibbon);
    duende.add(hat);

    // Brazos animados saludando y tocando flauta
    const rightArm = new THREE.Group();
    rightArm.position.set(0.11, 0.09, 0.02);
    const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.17, 10), tunicMat);
    rMesh.position.set(0.05, 0.05, 0.03);
    rMesh.rotation.z = -0.75;
    rightArm.add(rMesh);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), skinMat);
    hand.position.set(0.11, 0.1, 0.05);
    rightArm.add(hand);
    duende.add(rightArm);

    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.16, 10), tunicMat);
    leftArm.position.set(-0.12, 0.03, 0.04);
    leftArm.rotation.z = 0.55;
    duende.add(leftArm);

    // Chispas mágicas
    const sparkles = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), matGlow(0xfbbf24, 0.9));
      root.add(sp);
      sparkles.push({ mesh: sp, p: (i * Math.PI * 2) / 6 });
    }

    root.add(duende);
    const aura = makePedestalAura(0xfbbf24);
    aura.group.position.y = -0.32;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        duende.position.y = Math.abs(Math.sin(t * 3.2)) * 0.07;
        duende.rotation.y = Math.sin(t * 1.4) * 0.3;
        hat.rotation.z = -0.08 + Math.sin(t * 3.2) * 0.09;
        rightArm.rotation.z = Math.sin(t * 5.2) * 0.25;
        sparkles.forEach((s, i) => {
          const a = t * 2.1 + s.p;
          s.mesh.position.set(Math.cos(a) * 0.26, -0.05 + Math.sin(t * 3 + i) * 0.22, Math.sin(a) * 0.26);
          s.mesh.rotation.y = t * 3;
        });
        aura.ring.rotation.z = t;
      },
    };
  }

  // 5. EL GUAJOJÓ
  function buildGuajojo() {
    const root = new THREE.Group();
    const featherMat = matStd(0x78350f, { roughness: 0.72 });
    const breastMat = matStd(0xd6d3d1, { roughness: 0.75 });
    const branchMat = matStd(0x451a03, { roughness: 0.88 });

    // Rama chiquitana y luna creciente luminosa
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.56, 10), branchMat);
    branch.rotation.z = Math.PI / 2 - 0.14;
    branch.position.set(0, -0.18, -0.02);
    root.add(branch);

    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 8, 32, Math.PI * 1.25), matGlow(0x38bdf8, 0.65));
    moon.position.set(0, 0.12, -0.16);
    moon.rotation.z = 0.6;
    root.add(moon);

    const bird = new THREE.Group();
    bird.position.set(0, -0.02, 0.02);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 16), featherMat);
    torso.scale.set(0.95, 1.35, 0.9);
    bird.add(torso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), breastMat);
    chest.position.set(0, -0.01, 0.036);
    chest.scale.set(0.85, 1.1, 0.65);
    bird.add(chest);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), featherMat);
    head.position.set(0, 0.16, 0.02);
    bird.add(head);

    [-0.035, 0.035].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), matGlow(0xfacc15, 1));
      eye.position.set(ex, 0.175, 0.084);
      bird.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), matStd(0x020617));
      pupil.position.set(ex, 0.175, 0.101);
      bird.add(pupil);

      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.075, 6), featherMat);
      tuft.position.set(ex * 1.3, 0.24, 0);
      tuft.rotation.z = ex > 0 ? -0.45 : 0.45;
      bird.add(tuft);
    });

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 8), matStd(0x1f2937));
    beak.rotation.x = Math.PI / 1.8;
    beak.position.set(0, 0.15, 0.105);
    bird.add(beak);

    // Alas articuladas
    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.095, 0.08, 0);
    const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.028), featherMat);
    lWing.position.set(-0.11, -0.03, -0.02);
    lWing.rotation.z = 0.25;
    leftWingPivot.add(lWing);
    bird.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.095, 0.08, 0);
    const rWing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.028), featherMat);
    rWing.position.set(0.11, -0.03, -0.02);
    rWing.rotation.z = -0.25;
    rightWingPivot.add(rWing);
    bird.add(rightWingPivot);

    // Cola
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 8), featherMat);
    tail.position.set(0, -0.18, -0.06);
    tail.rotation.x = 0.35;
    bird.add(tail);

    // Lágrimas / notas luminosas flotando hacia el cielo
    const notes = [];
    for (let i = 0; i < 5; i++) {
      const note = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), matGlow(0x7dd3fc, 0.85));
      root.add(note);
      notes.push({ mesh: note, offset: i / 5 });
    }

    root.add(bird);
    return {
      root,
      animate: (t) => {
        const flap = Math.sin(t * 3.8) * 0.42;
        leftWingPivot.rotation.z = flap;
        rightWingPivot.rotation.z = -flap;
        bird.position.y = -0.02 + Math.sin(t * 1.9) * 0.025;
        head.rotation.y = Math.sin(t * 1.1) * 0.22;
        notes.forEach((n, idx) => {
          const cyc = (t * 0.4 + n.offset) % 1;
          n.mesh.position.set(Math.sin(t * 2 + idx) * 0.14, 0.18 + cyc * 0.34, 0.08);
          n.mesh.material.opacity = 1 - cyc;
        });
      },
    };
  }

  // 6. EL ANGELITO CHIQUITANO
  function buildAngelito() {
    const root = new THREE.Group();
    const robeMat = matStd(0x065f46, { roughness: 0.45, emissive: 0x047857, emissiveIntensity: 0.2 });
    const goldMat = matStd(0xfbbf24, { metalness: 0.65, roughness: 0.3, emissive: 0xd97706, emissiveIntensity: 0.2 });
    const wingMat = matStd(0xfffbeb, { roughness: 0.35, emissive: 0xfde68a, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    const skinMat = matStd(0xfed7aa, { roughness: 0.42 });

    const angel = new THREE.Group();

    // Túnica barroca verde-oro
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.16, 0.36, 20), robeMat);
    robe.position.y = -0.08;
    angel.add(robe);

    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.02), goldMat);
    stole.position.set(0, -0.08, 0.105);
    angel.add(stole);

    // Cabeza y aureola dorada
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 18), skinMat);
    head.position.y = 0.19;
    angel.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), matStd(0x451a03));
    hair.position.set(0, 0.2, -0.01);
    angel.add(hair);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.011, 10, 30), goldMat);
    halo.position.set(0, 0.31, -0.02);
    halo.rotation.x = Math.PI / 2.3;
    angel.add(halo);

    // Alas dobles doradas/blancas
    const lWing = new THREE.Group();
    lWing.position.set(-0.07, 0.09, -0.06);
    const lw1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.022), wingMat);
    lw1.position.set(-0.14, 0.05, -0.03);
    lw1.rotation.z = 0.32;
    lWing.add(lw1);
    angel.add(lWing);

    const rWing = new THREE.Group();
    rWing.position.set(0.07, 0.09, -0.06);
    const rw1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.022), wingMat);
    rw1.position.set(0.14, 0.05, -0.03);
    rw1.rotation.z = -0.32;
    rWing.add(rw1);
    angel.add(rWing);

    // Violín barroco chiquitano y arco móvil
    const violin = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.022), matStd(0x9a3412, { roughness: 0.4 }));
    violin.position.set(-0.06, 0.07, 0.12);
    violin.rotation.z = 0.55;
    violin.rotation.x = -0.3;
    angel.add(violin);

    const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 6), goldMat);
    bow.position.set(0.02, 0.07, 0.145);
    bow.rotation.z = Math.PI / 2.2;
    angel.add(bow);

    root.add(angel);
    const aura = makePedestalAura(0xfbbf24);
    aura.group.position.y = -0.32;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        angel.position.y = Math.sin(t * 2.1) * 0.05;
        const flap = Math.sin(t * 3.0) * 0.24;
        lWing.rotation.y = 0.2 + flap;
        rWing.rotation.y = -0.2 - flap;
        bow.position.x = 0.02 + Math.sin(t * 5.5) * 0.055;
        halo.rotation.z = t * 0.8;
        aura.ring.rotation.z = t * 0.7;
      },
    };
  }

  // 7. MÁSCARA Y DANZANTE DE ABUELO CHIQUITANO (Ideal para Selfies!)
  function buildAbuelo() {
    const root = new THREE.Group();
    const maskWood = matStd(0xd97706, { roughness: 0.45 });
    const beardMat = matStd(0xf8fafc, { roughness: 0.8 });
    const ponchoMat = matStd(0xb91c1c, { roughness: 0.6 });

    const abuelo = new THREE.Group();

    // Poncho ceremonial
    const poncho = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.32, 16), ponchoMat);
    poncho.position.y = -0.1;
    abuelo.add(poncho);

    // Máscara tallada de madera chiquitana
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), maskWood);
    mask.scale.set(0.95, 1.15, 0.72);
    mask.position.y = 0.16;
    abuelo.add(mask);

    // Cejas, bigote blanco tradicional y mejillas rosadas
    [-0.036, 0.036].forEach((x) => {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.014, 0.02), beardMat);
      brow.position.set(x, 0.21, 0.078);
      brow.rotation.z = x > 0 ? -0.2 : 0.2;
      abuelo.add(brow);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), matStd(0x111827));
      eye.position.set(x, 0.185, 0.078);
      abuelo.add(eye);

      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matStd(0xef4444));
      cheek.position.set(x * 1.45, 0.15, 0.068);
      abuelo.add(cheek);
    });

    // Nariz tallada, sonrisa festiva y bigote blanco tradicional
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), matStd(0xb45309));
    nose.position.set(0, 0.155, 0.088);
    abuelo.add(nose);

    const mustache = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.013, 8, 16, Math.PI), beardMat);
    mustache.position.set(0, 0.118, 0.082);
    abuelo.add(mustache);

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 8, 16, Math.PI), beardMat);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.105, 0.082);
    abuelo.add(smile);

    // Brazos danzantes con detalles dorados
    [-0.14, 0.14].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.18, 10), ponchoMat);
      arm.position.set(ax, -0.04, 0.03);
      arm.rotation.z = ax > 0 ? -0.58 : 0.58;
      abuelo.add(arm);
    });

    // Penacho festivo de plumas tricolores (rojo, dorado, verde)
    const crown = new THREE.Group();
    crown.position.set(0, 0.27, 0);
    const colors = [0xdc2626, 0xfbbf24, 0x059669, 0xfbbf24, 0xdc2626];
    colors.forEach((col, i) => {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.19, 8), matStd(col, { emissive: col, emissiveIntensity: 0.15 }));
      const ang = (i - 2) * 0.34;
      feather.position.set(Math.sin(ang) * 0.07, 0.07, -0.01);
      feather.rotation.z = -ang;
      crown.add(feather);
    });
    abuelo.add(crown);

    root.add(abuelo);
    const aura = makePedestalAura(0xef4444);
    aura.group.position.y = -0.28;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        abuelo.position.y = Math.abs(Math.sin(t * 3.0)) * 0.05;
        abuelo.rotation.z = Math.sin(t * 3.0) * 0.08;
        abuelo.rotation.y = Math.sin(t * 1.5) * 0.25;
        aura.ring.rotation.z = -t * 0.9;
      },
    };
  }

  // 8. EL TAJIBO DORADO (Árbol vivo con lluvia de flores doradas)
  function buildTajibo() {
    const root = new THREE.Group();
    const trunkMat = matStd(0x451a03, { roughness: 0.85 });
    const bloomColors = [0xfacc15, 0xfbbf24, 0xfde047];

    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.075, 0.36, 10), trunkMat);
    trunk.position.y = -0.14;
    tree.add(trunk);

    // Copa exuberante de racimos de flores amarillas
    const canopy = new THREE.Group();
    canopy.position.y = 0.12;
    const clusters = [
      [0, 0.14, 0, 0.15],
      [-0.14, 0.06, 0.06, 0.12],
      [0.14, 0.07, -0.04, 0.125],
      [0.03, 0.04, 0.14, 0.115],
      [-0.06, 0.05, -0.12, 0.11],
    ];
    clusters.forEach(([x, y, z, r], i) => {
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        matStd(bloomColors[i % bloomColors.length], { emissive: 0xca8a04, emissiveIntensity: 0.28, roughness: 0.45 })
      );
      puff.position.set(x, y, z);
      canopy.add(puff);
    });
    tree.add(canopy);
    root.add(tree);

    // Pétalos cayendo en espiral 3D
    const petals = [];
    for (let i = 0; i < 12; i++) {
      const petal = new THREE.Mesh(new THREE.CircleGeometry(0.018, 6), matGlow(0xfde047, 0.92));
      root.add(petal);
      petals.push({ mesh: petal, angle: (i * Math.PI * 2) / 12, offset: i / 12 });
    }

    const aura = makePedestalAura(0xfacc15);
    aura.group.position.y = -0.32;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        canopy.rotation.z = Math.sin(t * 1.8) * 0.05;
        canopy.rotation.y = Math.sin(t * 0.9) * 0.15;
        petals.forEach((p, idx) => {
          const cyc = (t * 0.32 + p.offset) % 1;
          const a = p.angle + t * 1.4;
          p.mesh.position.set(Math.cos(a) * 0.26, 0.22 - cyc * 0.52, Math.sin(a) * 0.26);
          p.mesh.rotation.set(t * 2 + idx, t * 1.5, 0);
        });
        aura.ring.rotation.z = t * 0.5;
      },
    };
  }

  // 9. PATUJÚ Y SOMBRERO DE SAÓ CRUCEÑO
  function buildPatuju() {
    const root = new THREE.Group();
    const hatMat = matStd(0xfef08a, { roughness: 0.65 });
    const greenMat = matStd(0x059669, { roughness: 0.45 });
    const whiteMat = matStd(0xffffff, { roughness: 0.3 });

    const group = new THREE.Group();

    // Sombrero de Saó flotante con cinta cruceña Verde-Blanco-Verde
    const hat = new THREE.Group();
    hat.position.set(0, 0.14, 0.04);
    hat.rotation.x = 0.22;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.015, 28), hatMat);
    hat.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.12, 22), hatMat);
    crown.position.y = 0.065;
    hat.add(crown);
    const bandG1 = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.117, 0.016, 22), greenMat);
    bandG1.position.y = 0.018;
    hat.add(bandG1);
    const bandW = new THREE.Mesh(new THREE.CylinderGeometry(0.113, 0.114, 0.014, 22), whiteMat);
    bandW.position.y = 0.032;
    hat.add(bandW);
    group.add(hat);

    // Flor de Patujú en 3D debajo (brácteas roja, amarilla y verde)
    const flower = new THREE.Group();
    flower.position.set(0, -0.18, 0);
    const patujuParts = [
      { ang: -0.4, col: 0x059669, h: 0.22 },
      { ang: -0.14, col: 0xfbbf24, h: 0.26 },
      { ang: 0.14, col: 0xdc2626, h: 0.28 },
      { ang: 0.4, col: 0xfbbf24, h: 0.21 },
    ];
    patujuParts.forEach((p) => {
      const bract = new THREE.Mesh(new THREE.ConeGeometry(0.036, p.h, 8), matStd(p.col, { emissive: p.col, emissiveIntensity: 0.22 }));
      bract.position.set(Math.sin(p.ang) * 0.07, p.h * 0.45, 0);
      bract.rotation.z = -p.ang;
      flower.add(bract);
    });
    group.add(flower);

    root.add(group);
    const aura = makePedestalAura(0x10b981);
    aura.group.position.y = -0.32;
    root.add(aura.group);

    return {
      root,
      animate: (t) => {
        hat.position.y = 0.14 + Math.sin(t * 2.2) * 0.035;
        hat.rotation.y = t * 0.7;
        flower.rotation.y = Math.sin(t * 1.4) * 0.22;
        aura.ring.rotation.z = t * 0.8;
      },
    };
  }

  const BUILDERS = {
    carreton: buildCarreton,
    viudita: buildViudita,
    jichi: buildJichi,
    duende: buildDuende,
    guajojo: buildGuajojo,
    angelito: buildAngelito,
    abuelo: buildAbuelo,
    tajibo: buildTajibo,
    patuju: buildPatuju,
  };

  function disposeGroup(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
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
        }
        if (this.instance && this.instance.root) {
          this.instance.root.scale.setScalar(this.data.scaleFactor);
        }
      },
      mountCharacter: function () {
        if (this.instance) {
          this.el.removeObject3D("mesh");
          disposeGroup(this.instance.root);
          this.instance = null;
        }
        const key = BUILDERS[this.data.character] ? this.data.character : "duende";
        this.instance = BUILDERS[key]();
        this.instance.root.scale.setScalar(this.data.scaleFactor);
        this.el.setObject3D("mesh", this.instance.root);
      },
      tick: function (time, delta) {
        if (!this.instance || !this.instance.animate) return;
        const dt = Math.min((delta || 16) / 1000, 0.05);
        this.elapsed += dt;
        this.instance.animate(this.elapsed, dt);
      },
      remove: function () {
        if (this.instance) {
          this.el.removeObject3D("mesh");
          disposeGroup(this.instance.root);
          this.instance = null;
        }
      },
    });
  }

  window.MURAL_AR_CHARACTERS = {
    catalog: CHARACTER_CATALOG,
    byTargetIndex: TARGET_TO_CHARACTER,
    getLabel: (id) => {
      const found = CHARACTER_CATALOG.find((c) => c.id === id);
      return found ? found.label : "Personaje 3D";
    },
  };
})();
