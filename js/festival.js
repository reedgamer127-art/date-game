// ============================================================
//  NIGHT WINTER FESTIVAL + 4 COUPLE ATTRACTIONS + TEA STALL
//  + SYNCHRONIZED 3D FIREWORKS FINALE
//  - Grand Ferris Wheel (panoramic gondola ride)
//  - Starlight Roller Coaster (full 3D spline track POV ride)
//  - Cupid Swan Boat Ride (manual steering on lantern lagoon!)
//  - Couple Photo Booth (countdown flash & downloadable Polaroid)
//  - Cozy Tea Stall (steaming cups, New Year speech, fireworks!)
// ============================================================

import * as THREE from "../vendor/three.module.min.js";
import {
  createCobbleTexture,
  createGlowSpriteTexture,
  createSignTexture,
  createChalkboardTexture,
} from "./textures.js";

export function buildFestivalScene(config) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0c1222");
  scene.fog = new THREE.FogExp2("#10172b", 0.0082);

  const glowWarm = createGlowSpriteTexture("rgba(255,226,158,1)", "rgba(255,175,85,0)");
  const glowRose = createGlowSpriteTexture("rgba(255,168,186,1)", "rgba(255,110,145,0)");
  const glowCool = createGlowSpriteTexture("rgba(165,215,255,1)", "rgba(90,150,255,0)");

  // --- Lighting ---
  const hemi = new THREE.HemisphereLight("#7d92c4", "#241d1c", 0.72);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight("#c8d6f6", 0.52);
  moonLight.position.set(-28, 38, -24);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.left = -45;
  moonLight.shadow.camera.right = 45;
  moonLight.shadow.camera.top = 45;
  moonLight.shadow.camera.bottom = -45;
  scene.add(moonLight);

  // Dynamic sky flash light for fireworks illuminating the whole ground & couple!
  const fwLight = new THREE.PointLight("#ffd699", 0, 110, 1.1);
  fwLight.position.set(0, 32, -38);
  scene.add(fwLight);

  // --- Starry Sky & Crescent Moon ---
  const starGeo = new THREE.BufferGeometry();
  const sPos = [];
  for (let i = 0; i < 650; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 135;
    sPos.push(
      Math.cos(theta) * Math.sin(phi) * r,
      Math.cos(phi) * r + 8,
      Math.sin(theta) * Math.sin(phi) * r
    );
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#fff6de", size: 0.9 })));

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#fff1c7" })
  );
  moon.position.set(-55, 48, -95);
  scene.add(moon);

  // --- Ground (Cobblestone plaza surrounded by snowy/dark winter meadow) ---
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshStandardMaterial({ color: "#141c24", roughness: 0.96 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  const cobbleTex = createCobbleTexture(16, 16);
  const plaza = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 70),
    new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.56, metalness: 0.08 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0, -4);
  plaza.receiveShadow = true;
  scene.add(plaza);

  // Distant reflective fireworks backdrop lake behind Tea Stall (z < -34)
  const backLake = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 75),
    new THREE.MeshStandardMaterial({ color: "#0d1b2d", roughness: 0.14, metalness: 0.62 })
  );
  backLake.rotation.x = -Math.PI / 2;
  backLake.position.set(0, 0.01, -72);
  scene.add(backLake);

  // Wooden lakeside railing behind Tea Stall
  const woodMat = new THREE.MeshStandardMaterial({ color: "#5e4028", roughness: 0.78 });
  const darkIron = new THREE.MeshStandardMaterial({ color: "#2d323e", roughness: 0.42, metalness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#d6ad63", roughness: 0.28, metalness: 0.82 });

  for (let x = -30; x <= 30; x += 3) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), woodMat);
    post.position.set(x, 0.52, -33.6);
    scene.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(60.4, 0.12, 0.22), woodMat);
  topRail.position.set(0, 1.02, -33.6);
  scene.add(topRail);

  // Opposite shoreline promenade band so city buildings feel grounded above the lake!
  const farShore = new THREE.Mesh(
    new THREE.BoxGeometry(190, 0.9, 10),
    new THREE.MeshStandardMaterial({ color: "#151a28", roughness: 0.85 })
  );
  farShore.position.set(0, 0.25, -100);
  scene.add(farShore);
  // Warm subtle waterfront lights reflecting along the opposite bank
  for (let lx = -68; lx <= 68; lx += 11) {
    const shoreGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowWarm, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    shoreGlow.position.set(lx, 1.35, -95.2);
    shoreGlow.scale.set(5.5, 2.2, 1);
    scene.add(shoreGlow);
  }

  // --- Distant City Skyline silhouette across the back lake ---
  for (let i = 0; i < 36; i++) {
    const bw = 4 + Math.random() * 8;
    const bh = 8 + Math.random() * 24;
    const bx = -80 + i * 4.6 + (Math.random() - 0.5) * 2;
    const bz = -105 - Math.random() * 25;
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bw),
      new THREE.MeshStandardMaterial({ color: "#111626", roughness: 0.9 })
    );
    b.position.set(bx, bh / 2, bz);
    scene.add(b);
    for (let w = 0; w < 4; w++) {
      const lit = new THREE.Mesh(
        new THREE.PlaneGeometry(0.7, 0.7),
        new THREE.MeshBasicMaterial({ color: Math.random() > 0.35 ? "#ffda99" : "#9dc0ff" })
      );
      lit.position.set(bx + (Math.random() - 0.5) * bw * 0.6, 2 + Math.random() * (bh - 3.5), bz + bw / 2 + 0.05);
      scene.add(lit);
    }
  }

  // --- Overhead Catenary Fairy String Lights crisscrossing the promenade ---
  const lightBulbGeo = new THREE.SphereGeometry(0.09, 6, 6);
  const bulbWarmMat = new THREE.MeshBasicMaterial({ color: "#ffe5a8" });
  const addStringLights = (p1, p2, count = 10, sag = 0.75) => {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const p = new THREE.Vector3().lerpVectors(p1, p2, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      pts.push(p);
      if (i > 0 && i < count) {
        const bulb = new THREE.Mesh(lightBulbGeo, bulbWarmMat);
        bulb.position.copy(p);
        scene.add(bulb);
        if (i % 2 === 0) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: i % 4 === 0 ? glowRose : glowWarm,
              opacity: 0.42,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          sp.position.copy(p);
          sp.scale.set(0.95, 0.95, 1);
          scene.add(sp);
        }
      }
    }
    const wire = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: "#2b292f" })
    );
    scene.add(wire);
  };

  // String-light poles down main avenue leading straight to Tea Stall
  for (let z = 18; z >= -24; z -= 8.4) {
    for (const s of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), darkIron);
      pole.position.set(s * 6.4, 2.6, z);
      pole.castShadow = true;
      scene.add(pole);
    }
    addStringLights(new THREE.Vector3(-6.4, 5.1, z), new THREE.Vector3(6.4, 5.1, z), 9, 0.8);
  }
  addStringLights(new THREE.Vector3(-6.4, 5.1, 18), new THREE.Vector3(-6.4, 5.1, -24), 16, 0.4);
  addStringLights(new THREE.Vector3(6.4, 5.1, 18), new THREE.Vector3(6.4, 5.1, -24), 16, 0.4);

  // Welcome Festival Entrance Arch at spawn (0, 0, 20.5) — readable from BOTH sides (no mirroring!)
  const arch = new THREE.Group();
  arch.position.set(0, 0, 20.5);
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.4, 0.45), woodMat);
    col.position.set(s * 4.8, 2.7, 0);
    arch.add(col);
  }
  const archTex = createSignTexture("Starlight Winter Festival", "Rides · Lantern Lake · Tea Stall", "#241926", "#ffe39f");
  const archBoard = new THREE.Mesh(new THREE.BoxGeometry(8.9, 1.85, 0.14), woodMat);
  archBoard.position.set(0, 4.9, 0);
  arch.add(archBoard);
  const archFront = new THREE.Mesh(new THREE.PlaneGeometry(8.7, 1.72), new THREE.MeshBasicMaterial({ map: archTex }));
  archFront.position.set(0, 4.9, 0.08);
  arch.add(archFront);
  const archBack = new THREE.Mesh(new THREE.PlaneGeometry(8.7, 1.72), new THREE.MeshBasicMaterial({ map: archTex }));
  archBack.position.set(0, 4.9, -0.08);
  archBack.rotation.y = Math.PI;
  arch.add(archBack);
  scene.add(arch);

  // --- Cozy Decorative Food Kiosks & Twinkle-Lit Pine Trees ---
  const addKiosk = (x, z, rotY, color, title, sub) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 2.1), woodMat);
    base.position.y = 0.6;
    base.castShadow = true;
    g.add(base);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 1.1, 4),
      new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.2;
    g.add(roof);
    for (const sx of [-1.45, 1.45]) {
      for (const sz of [-0.85, 0.85]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), woodMat);
        post.position.set(sx, 1.3, sz);
        g.add(post);
      }
    }
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.8),
      new THREE.MeshBasicMaterial({ map: createSignTexture(title, sub, "#261c22", "#ffe0a3") })
    );
    sign.position.set(0, 2.55, 1.02);
    g.add(sign);
    const glow = new THREE.PointLight("#ffd696", 1.5, 10, 1.6);
    glow.position.set(0, 2.1, 0.4);
    g.add(glow);
    scene.add(g);
  };
  addKiosk(-11.8, 1.2, Math.PI / 2, "#8c2f3b", "Hot Cocoa", "Marshmallows & Cream");
  addKiosk(12.4, 2.8, -Math.PI / 2, "#2f5e6e", "Churros", "Cinnamon Sugar");
  addKiosk(12.4, -10.8, -Math.PI / 2, "#7e3b68", "Cotton Candy", "Spun Clouds");

  // Pine trees with twinkle light dots
  const pineMat = new THREE.MeshStandardMaterial({ color: "#1d382b", roughness: 0.88 });
  const addPine = (x, z, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 8), woodMat);
    trunk.position.y = 0.7;
    g.add(trunk);
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.7 - i * 0.38, 2.3, 8), pineMat);
      c.position.y = 2.0 + i * 1.25;
      c.castShadow = true;
      g.add(c);
    }
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const rad = 1.15 - (k % 3) * 0.25;
      const dot = new THREE.Mesh(lightBulbGeo, bulbWarmMat);
      dot.position.set(Math.cos(ang) * rad, 1.9 + (k % 3) * 1.1, Math.sin(ang) * rad);
      g.add(dot);
    }
    scene.add(g);
  };
  [
    [-11, 24, 1.1], [11, 24, 1.0], [-28, 2, 1.25], [28, 2, 1.2],
    [-28, -24, 1.3], [28, -26, 1.15], [-10, -29, 1.05], [10, -29, 1.05],
    [-24, 24, 1.15], [25, 22, 1.1],
  ].forEach(([x, z, s]) => addPine(x, z, s));

  // Gentle plaza park benches
  const addParkBench = (x, z, rotY) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.6), woodMat);
    seat.position.y = 0.45;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.08), woodMat);
    back.position.set(0, 0.78, -0.26);
    g.add(back);
    for (const sx of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.55), darkIron);
      leg.position.set(sx, 0.225, 0);
      g.add(leg);
    }
    scene.add(g);
  };
  addParkBench(-4.8, 12, Math.PI / 2);
  addParkBench(4.8, 12, -Math.PI / 2);
  addParkBench(-4.8, -14, Math.PI / 2);
  addParkBench(4.8, -14, -Math.PI / 2);

  // ============================================================
  //  ATTRACTION 1: GRAND FERRIS WHEEL (-18, 0, -14)
  // ============================================================
  const ferrisBase = new THREE.Group();
  ferrisBase.position.set(-19, 0, -15);
  ferrisBase.rotation.y = 0.42;

  const R = 11.2;
  const hubY = 13.8;
  // Twin A-frame support legs
  for (const side of [-1.8, 1.8]) {
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 15.2, 8), darkIron);
      leg.position.set(s * 3.8, 7.0, side);
      leg.rotation.z = s * 0.46;
      leg.castShadow = true;
      ferrisBase.add(leg);
    }
  }
  const hubGlow = new THREE.PointLight("#ffcf87", 2.8, 32, 1.4);
  hubGlow.position.set(0, hubY, 2.5);
  ferrisBase.add(hubGlow);

  // Rotating wheel assembly
  const ferrisRotor = new THREE.Group();
  ferrisRotor.position.set(0, hubY, 0);
  ferrisBase.add(ferrisRotor);

  const rimMat = new THREE.MeshBasicMaterial({ color: "#ffd58c" });
  const rimMat2 = new THREE.MeshBasicMaterial({ color: "#ff99ab" });
  for (const rz of [-1.1, 1.1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.18, 10, 48), rimMat);
    rim.position.z = rz;
    ferrisRotor.add(rim);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(R * 0.65, 0.11, 8, 36), rimMat2);
    innerRim.position.z = rz;
    ferrisRotor.add(innerRim);
  }

  const gondolas = [];
  const gondolaColors = ["#c95f76", "#5f8ac9", "#d4a459", "#6ba68e"];
  const numGondolas = 12;
  for (let i = 0; i < numGondolas; i++) {
    const ang = (i / numGondolas) * Math.PI * 2;
    // Spokes
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.11, R * 2, 0.08), darkIron);
    spoke.rotation.z = ang;
    ferrisRotor.add(spoke);

    // Light bulb on rim
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: i % 2 ? glowRose : glowWarm, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    sp.position.set(Math.cos(ang) * R, Math.sin(ang) * R, 1.25);
    sp.scale.set(2.1, 2.1, 1);
    ferrisRotor.add(sp);

    // Swinging Gondola cabin
    const gPivot = new THREE.Group();
    gPivot.position.set(Math.cos(ang) * R, Math.sin(ang) * R, 0);
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.35, 1.9),
      new THREE.MeshStandardMaterial({ color: gondolaColors[i % 4], roughness: 0.4, metalness: 0.2 })
    );
    cab.position.y = -0.95;
    gPivot.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 2.1), goldMat);
    roof.position.y = -0.05;
    gPivot.add(roof);
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.52, 1.45),
      new THREE.MeshBasicMaterial({ color: "#ffe7b5", transparent: true, opacity: 0.65 })
    );
    win.position.y = -0.78;
    gPivot.add(win);
    ferrisRotor.add(gPivot);
    gondolas.push(gPivot);
  }

  // Boarding sign
  const fwSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.15),
    new THREE.MeshBasicMaterial({ map: createSignTexture("Grand Ferris Wheel", "Panoramic City View", "#221a2a", "#ffe199") })
  );
  fwSign.position.set(0, 3.2, 4.6);
  ferrisBase.add(fwSign);
  scene.add(ferrisBase);

  const ferrisInteractPos = new THREE.Vector3(-14.2, 0, -10.8);

  // ============================================================
  //  ATTRACTION 2: STARLIGHT ROLLER COASTER (20, 0, -16)
  // ============================================================
  const coasterOrigin = new THREE.Vector3(20, 0, -16);
  const coasterPts = [
    new THREE.Vector3(-7, 2.5, 10),   // Station straight
    new THREE.Vector3(-7, 2.5, 2),    // Lift base
    new THREE.Vector3(-7, 15.5, -9),  // Lift crest!
    new THREE.Vector3(-1, 16.5, -14), // Top turn
    new THREE.Vector3(8, 3.0, -11),   // Steep drop!
    new THREE.Vector3(11, 9.5, -1),   // Airtime hill
    new THREE.Vector3(8, 2.8, 9),     // Banked curve
    new THREE.Vector3(0, 6.2, 13),    // Bunny hop
  ].map((p) => p.add(coasterOrigin));

  const coasterCurve = new THREE.CatmullRomCurve3(coasterPts, true, "catmullrom", 0.5);
  const trackGeo = new THREE.TubeGeometry(coasterCurve, 180, 0.22, 8, true);
  const trackMesh = new THREE.Mesh(
    trackGeo,
    new THREE.MeshStandardMaterial({ color: "#e8b474", emissive: "#784824", emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.72 })
  );
  scene.add(trackMesh);

  // Glowing side neon rail strip & support pillars
  const railPts = coasterCurve.getPoints(180);
  const supportMat = new THREE.MeshStandardMaterial({ color: "#2d3548", roughness: 0.5, metalness: 0.65 });
  for (let i = 0; i < railPts.length; i += 8) {
    const p = railPts[i];
    if (p.y > 0.6) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, p.y, 6), supportMat);
      col.position.set(p.x, p.y / 2, p.z);
      scene.add(col);
    }
    if (i % 16 === 0) {
      const glowOrb = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: i % 32 === 0 ? glowCool : glowRose, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      glowOrb.position.set(p.x, p.y + 0.55, p.z);
      glowOrb.scale.set(1.8, 1.8, 1);
      scene.add(glowOrb);
    }
  }

  // Coaster car
  const coasterCar = new THREE.Group();
  const cBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.9, 2.8),
    new THREE.MeshStandardMaterial({ color: "#c94258", roughness: 0.25, metalness: 0.6 })
  );
  cBody.position.y = 0.6;
  coasterCar.add(cBody);
  const cHeadlight = new THREE.PointLight("#fff0d4", 2.2, 16, 1.5);
  cHeadlight.position.set(0, 1.0, 1.8);
  coasterCar.add(cHeadlight);
  scene.add(coasterCar);

  const coasterSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.15),
    new THREE.MeshBasicMaterial({ map: createSignTexture("Starlight Coaster", "Front-Row Night Thrill", "#172033", "#a8d8ff") })
  );
  coasterSign.position.set(10.9, 3.2, -3.5);
  coasterSign.rotation.y = -0.62;
  scene.add(coasterSign);
  const coasterInteractPos = new THREE.Vector3(11.6, 0, -3.8);

  // ============================================================
  //  ATTRACTION 3: CUPID SWAN BOAT LAGOON (-17, 0, 14)
  // ============================================================
  const lakeCenter = new THREE.Vector3(-17, 0, 14);
  const lakeRadius = 9.2;
  const lakeWater = new THREE.Mesh(
    new THREE.CircleGeometry(lakeRadius, 48),
    new THREE.MeshStandardMaterial({ color: "#122b42", roughness: 0.12, metalness: 0.68 })
  );
  lakeWater.rotation.x = -Math.PI / 2;
  lakeWater.position.set(lakeCenter.x, 0.04, lakeCenter.z);
  scene.add(lakeWater);

  // Stone rim border around lagoon
  const lakeRim = new THREE.Mesh(
    new THREE.RingGeometry(lakeRadius - 0.15, lakeRadius + 0.55, 48),
    new THREE.MeshStandardMaterial({ color: "#58565d", roughness: 0.8 })
  );
  lakeRim.rotation.x = -Math.PI / 2;
  lakeRim.position.set(lakeCenter.x, 0.08, lakeCenter.z);
  scene.add(lakeRim);

  // Floating Lotus Lanterns & Collectible Glowing Heart Orbs on Lake
  const lakeLanterns = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const r = 3.2 + (i % 2) * 3.1;
    const l = new THREE.Group();
    l.position.set(lakeCenter.x + Math.cos(a) * r, 0.12, lakeCenter.z + Math.sin(a) * r);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshBasicMaterial({ color: "#ff9eb0" })
    );
    l.add(orb);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowRose, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    glow.scale.set(1.5, 1.5, 1);
    l.add(glow);
    scene.add(l);
    lakeLanterns.push({ group: l, baseAng: a, r, collected: false });
  }

  // White Cupid Swan Boat (steerable!)
  const swanBoat = new THREE.Group();
  swanBoat.position.set(lakeCenter.x + 4.8, 0.12, lakeCenter.z);
  const hull = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.75, 1.35, 8, 16),
    new THREE.MeshStandardMaterial({ color: "#f6f2eb", roughness: 0.3 })
  );
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.05, 1.0, 0.52);
  hull.position.y = 0.22;
  swanBoat.add(hull);
  const neck = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.14, 10, 20, Math.PI * 0.9),
    new THREE.MeshStandardMaterial({ color: "#faf6ef", roughness: 0.3 })
  );
  neck.position.set(0, 0.78, 1.05);
  neck.rotation.y = Math.PI / 2;
  swanBoat.add(neck);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: "#e88b55", roughness: 0.4 })
  );
  beak.position.set(0, 1.24, 1.6);
  beak.rotation.x = Math.PI / 2;
  swanBoat.add(beak);
  const boatLight = new THREE.PointLight("#ffd6e0", 1.2, 8, 1.8);
  boatLight.position.set(0, 1.1, 0.2);
  swanBoat.add(boatLight);
  scene.add(swanBoat);

  const swanSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.1),
    new THREE.MeshBasicMaterial({ map: createSignTexture("Cupid Swan Boats", "Steer on Lantern Lake", "#182838", "#ffc2cf") })
  );
  swanSign.position.set(-7.6, 2.5, 12.2);
  swanSign.rotation.y = 0.75;
  scene.add(swanSign);
  const swanInteractPos = new THREE.Vector3(-8.2, 0, 13.0);

  // ============================================================
  //  ATTRACTION 4: GLOWING COUPLE PHOTO BOOTH (13, 0, 11)
  // ============================================================
  const booth = new THREE.Group();
  booth.position.set(13.5, 0, 11.5);
  booth.rotation.y = -0.65;
  const boothBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.0, 2.1),
    new THREE.MeshStandardMaterial({ color: "#5e2432", roughness: 0.55 })
  );
  boothBody.position.y = 1.5;
  boothBody.castShadow = true;
  booth.add(boothBody);
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 2.15),
    new THREE.MeshStandardMaterial({ color: "#8c2c3c", roughness: 0.9 })
  );
  curtain.position.set(0, 1.15, 1.07);
  booth.add(curtain);
  const boothMarquee = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.72),
    new THREE.MeshBasicMaterial({ map: createSignTexture("Photo Booth", "Keep Tonight Forever", "#2b1620", "#ffe4a8") })
  );
  boothMarquee.position.set(0, 2.6, 1.08);
  booth.add(boothMarquee);
  // Marquee glow bulbs
  for (let i = -3; i <= 3; i++) {
    const b = new THREE.Mesh(lightBulbGeo, bulbWarmMat);
    b.position.set(i * 0.36, 3.05, 1.08);
    booth.add(b);
  }
  const boothLight = new THREE.PointLight("#ffd6a8", 2.0, 10, 1.6);
  boothLight.position.set(0, 2.3, 2.0);
  booth.add(boothLight);
  scene.add(booth);
  const boothInteractPos = new THREE.Vector3(11.6, 0, 13.0);

  // ============================================================
  //  FINALE: COZY LAKESIDE TEA STALL (angled beside open lake view!)
  // ============================================================
  const teaStall = new THREE.Group();
  teaStall.position.set(-5.8, 0, -28.4);
  teaStall.rotation.y = 0.38;

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.12, 1.8), woodMat);
  counter.position.y = 0.56;
  counter.castShadow = true;
  teaStall.add(counter);

  for (const sx of [-2.4, 2.4]) {
    for (const sz of [-0.8, 0.8]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 0.18), woodMat);
      p.position.set(sx, 1.6, sz);
      p.castShadow = true;
      teaStall.add(p);
    }
  }
  const teaRoof = new THREE.Mesh(
    new THREE.BoxGeometry(6.1, 0.25, 3.2),
    new THREE.MeshStandardMaterial({ color: "#4a2c22", roughness: 0.85 })
  );
  teaRoof.position.y = 3.28;
  teaRoof.rotation.x = 0.12;
  teaStall.add(teaRoof);

  // Chalkboard menu
  const menuBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.9),
    new THREE.MeshBasicMaterial({ map: createChalkboardTexture() })
  );
  menuBoard.position.set(0, 2.15, -0.75);
  teaStall.add(menuBoard);

  // Brass Samovar / Kettle & Stacked Ceramic Cups
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.52, 16), goldMat);
  kettle.position.set(-1.35, 1.38, 0.15);
  teaStall.add(kettle);
  for (let c = 0; c < 4; c++) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.065, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: "#f5eee2", roughness: 0.3 })
    );
    cup.position.set(1.2 + (c % 2) * 0.22, 1.19 + Math.floor(c / 2) * 0.14, 0.2);
    teaStall.add(cup);
  }

  // Warm tea stall glow bulbs
  for (let bx = -2.4; bx <= 2.4; bx += 0.8) {
    const bulb = new THREE.Mesh(lightBulbGeo, bulbWarmMat);
    bulb.position.set(bx, 3.05, 1.45);
    teaStall.add(bulb);
  }
  const teaLight = new THREE.PointLight("#ffc878", 3.4, 18, 1.4);
  teaLight.position.set(0, 2.5, 1.2);
  teaStall.add(teaLight);

  // Rising steam curl sprites above the brass kettle
  const steamParticles = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowWarm, color: "#fff7ec", opacity: 0.22, depthWrite: false })
    );
    s.position.set(-1.35, 1.7 + i * 0.16, 0.15);
    s.scale.set(0.45, 0.45, 1);
    teaStall.add(s);
    steamParticles.push({ sprite: s, phase: i * 0.4 });
  }

  // Subtle glowing floor beacon leading to Tea Stall
  const teaBeacon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowWarm, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  teaBeacon.position.set(0, 4.3, 0);
  teaBeacon.scale.set(3.2, 3.2, 1);
  teaStall.add(teaBeacon);

  // Warm glowing lakeside lantern light right on the viewing spot
  const viewLamp = new THREE.PointLight("#ffd696", 2.4, 16, 1.4);
  viewLamp.position.set(0, 2.8, -26.5);
  scene.add(viewLamp);

  scene.add(teaStall);
  const teaInteractPos = new THREE.Vector3(-1.4, 0, -26.2);

  // --- Live Glowing Midnight Countdown Clock Board by the Lake ---
  const clockCanvas = document.createElement("canvas");
  clockCanvas.width = 512;
  clockCanvas.height = 192;
  const clockCtx = clockCanvas.getContext("2d");
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;
  let lastClockStr = "";
  function drawClock(text, sub = "MIDNIGHT BY THE LAKE") {
    if (text === lastClockStr) return;
    lastClockStr = text;
    clockCtx.fillStyle = "#121726";
    clockCtx.fillRect(0, 0, 512, 192);
    clockCtx.strokeStyle = "#e4be7a";
    clockCtx.lineWidth = 6;
    clockCtx.strokeRect(10, 10, 492, 172);
    clockCtx.fillStyle = "#e4be7a";
    clockCtx.font = "600 18px -apple-system, sans-serif";
    clockCtx.textAlign = "center";
    clockCtx.fillText(sub, 256, 46);
    clockCtx.fillStyle = "#fff5d6";
    clockCtx.font = "700 68px Georgia, serif";
    clockCtx.fillText(text, 256, 128);
    clockTex.needsUpdate = true;
  }
  drawClock("11:59:55");
  const clockStand = new THREE.Group();
  clockStand.position.set(6.2, 0, -29.8);
  clockStand.rotation.y = -0.35;
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.0, 10), darkIron);
  cPole.position.y = 1.5;
  clockStand.add(cPole);
  const cBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.28), new THREE.MeshBasicMaterial({ map: clockTex }));
  cBoard.position.set(0, 3.1, 0.08);
  clockStand.add(cBoard);
  scene.add(clockStand);

  // --- Soft Falling Winter Snow / Starlight Flakes ---
  const snowCount = 260;
  const snowGeo = new THREE.BufferGeometry();
  const snowArr = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowArr[i * 3] = (Math.random() - 0.5) * 76;
    snowArr[i * 3 + 1] = Math.random() * 24;
    snowArr[i * 3 + 2] = (Math.random() - 0.5) * 76 - 6;
  }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowArr, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      color: "#fff8eb",
      size: 0.28,
      transparent: true,
      opacity: 0.62,
      map: glowWarm,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(snowPoints);

  // --- Rising Golden Wish Lanterns over the Lake (during Finale!) ---
  const wishLanterns = [];
  for (let i = 0; i < 18; i++) {
    const wl = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.22, 0.52, 8),
      new THREE.MeshBasicMaterial({ color: "#ffd27d", transparent: true, opacity: 0.88 })
    );
    wl.add(box);
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowWarm, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    sp.scale.set(1.6, 1.6, 1);
    wl.add(sp);
    wl.position.set((Math.random() - 0.5) * 44, -4 - Math.random() * 14, -40 - Math.random() * 28);
    wl.visible = false;
    scene.add(wl);
    wishLanterns.push({ group: wl, speed: 1.2 + Math.random() * 0.9, sway: Math.random() * 6.28 });
  }

  // --- Golden Guiding Firefly Trail leading down plaza to Tea Stall ---
  const guideGeo = new THREE.BufferGeometry();
  const guideCount = 30;
  const gPos = new Float32Array(guideCount * 3);
  for (let i = 0; i < guideCount; i++) {
    const t = i / (guideCount - 1);
    gPos[i * 3] = Math.sin(t * Math.PI * 3) * 1.1;
    gPos[i * 3 + 1] = 0.65 + Math.sin(t * Math.PI * 5) * 0.25;
    gPos[i * 3 + 2] = THREE.MathUtils.lerp(12, -25, t);
  }
  guideGeo.setAttribute("position", new THREE.BufferAttribute(gPos, 3));
  const guideDots = new THREE.Points(
    guideGeo,
    new THREE.PointsMaterial({
      color: "#ffd98a",
      size: 0.36,
      transparent: true,
      opacity: 0.42,
      map: glowWarm,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(guideDots);

  // ============================================================
  //  3D SYNCHRONIZED FIREWORKS ENGINE
  // ============================================================
  const fireworks = [];
  const fwColors = [
    new THREE.Color("#ffd77a"),
    new THREE.Color("#ff8fa3"),
    new THREE.Color("#96d4ff"),
    new THREE.Color("#ffc07a"),
    new THREE.Color("#d9a3ff"),
    new THREE.Color("#a8f5d0"),
  ];

  let onFireworkSound = null;
  function launchFirework(customTarget = null) {
    const startX = customTarget ? customTarget.x + (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 58;
    const startZ = customTarget ? customTarget.z : -46 - Math.random() * 24;
    const targetY = customTarget ? THREE.MathUtils.clamp(customTarget.y, 16, 46) : 22 + Math.random() * 20;
    const col = fwColors[Math.floor(Math.random() * fwColors.length)];
    const style = Math.random(); // <0.25 heart, <0.55 willow, else chrysanthemum

    const rocket = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 6, 6),
      new THREE.MeshBasicMaterial({ color: "#fff2c6" })
    );
    rocket.position.set(startX, 2, startZ);
    scene.add(rocket);

    fireworks.push({
      phase: "rise",
      mesh: rocket,
      vx: customTarget ? (customTarget.x - startX) * 0.7 : (Math.random() - 0.5) * 3,
      vy: 26 + Math.random() * 10,
      targetY,
      col,
      style,
    });
  }

  function burstFirework(fw) {
    scene.remove(fw.mesh);
    const origin = fw.mesh.position.clone();
    const isHeart = fw.style < 0.24;
    const isWillow = fw.style >= 0.24 && fw.style < 0.52;
    const count = isHeart ? 96 : isWillow ? 110 : 128;

    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      if (isHeart) {
        const a = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        velocities.push(new THREE.Vector3(hx * 0.72, hy * 0.72, (Math.random() - 0.5) * 2.2));
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = (isWillow ? 8 : 13) + Math.random() * 7;
        velocities.push(
          new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd,
            Math.sin(phi) * Math.sin(theta) * spd
          )
        );
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: isHeart ? "#ff8ca8" : fw.col,
      size: isWillow ? 0.95 : 1.15,
      transparent: true,
      opacity: 1,
      map: glowWarm,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    fwLight.color.copy(isHeart ? new THREE.Color("#ff99b8") : fw.col);
    fwLight.position.set(origin.x, origin.y, origin.z + 8);
    fwLight.intensity = 4.6;

    if (onFireworkSound) onFireworkSound(isHeart ? 1.15 : 0.95);

    fireworks.push({
      phase: "burst",
      points,
      velocities,
      age: 0,
      life: isWillow ? 3.2 : 2.35,
      drag: isWillow ? 0.96 : 0.975,
      gravity: isWillow ? 4.8 : 6.2,
    });
  }

  let finaleActive = false;
  let finaleTimer = 0;
  let ridesVisited = new Set();

  function startFireworksFinale(soundCb) {
    onFireworkSound = soundCb;
    finaleActive = true;
    finaleTimer = 0;
    // Opening grand salvo!
    for (let i = 0; i < 4; i++) {
      setTimeout(() => launchFirework(), i * 320);
    }
  }

  function updateFireworks(dt) {
    fwLight.intensity = Math.max(0, fwLight.intensity - dt * 5.2);

    if (finaleActive) {
      finaleTimer -= dt;
      if (finaleTimer <= 0) {
        launchFirework();
        if (Math.random() > 0.55) launchFirework();
        finaleTimer = 0.72 + Math.random() * 0.65;
      }
    }

    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      if (fw.phase === "rise") {
        fw.mesh.position.x += fw.vx * dt;
        fw.mesh.position.y += fw.vy * dt;
        if (fw.mesh.position.y >= fw.targetY) {
          fireworks.splice(i, 1);
          burstFirework(fw);
        }
      } else {
        fw.age += dt;
        if (fw.age >= fw.life) {
          scene.remove(fw.points);
          fw.points.geometry.dispose();
          fw.points.material.dispose();
          fireworks.splice(i, 1);
          continue;
        }
        const arr = fw.points.geometry.attributes.position.array;
        for (let k = 0; k < fw.velocities.length; k++) {
          const v = fw.velocities[k];
          v.multiplyScalar(fw.drag);
          v.y -= fw.gravity * dt;
          arr[k * 3] += v.x * dt;
          arr[k * 3 + 1] += v.y * dt;
          arr[k * 3 + 2] += v.z * dt;
        }
        fw.points.geometry.attributes.position.needsUpdate = true;
        fw.points.material.opacity = Math.max(0, 1 - fw.age / fw.life);
      }
    }
  }

  // --- Collision & Interactables ---
  function clampToWalkable(pos) {
    pos.x = THREE.MathUtils.clamp(pos.x, -26.5, 26.5);
    pos.z = THREE.MathUtils.clamp(pos.z, -27.2, 23.0);

    // Keep out of swan lagoon water when walking
    const dx = pos.x - lakeCenter.x;
    const dz = pos.z - lakeCenter.z;
    const dLake = Math.hypot(dx, dz);
    if (dLake < lakeRadius + 0.85) {
      const ang = Math.atan2(dz, dx);
      pos.x = lakeCenter.x + Math.cos(ang) * (lakeRadius + 0.85);
      pos.z = lakeCenter.z + Math.sin(ang) * (lakeRadius + 0.85);
    }
  }

  function findNearestInteractable(pos) {
    const candidates = [
      { type: "ferris", label: "Ride Grand Ferris Wheel", pos: ferrisInteractPos, radius: 4.2 },
      { type: "coaster", label: "Ride Starlight Coaster", pos: coasterInteractPos, radius: 4.4 },
      { type: "swan", label: "Steer Cupid Swan Boat", pos: swanInteractPos, radius: 4.2 },
      { type: "booth", label: "Enter Couple Photo Booth", pos: boothInteractPos, radius: 3.6 },
      { type: "teastall", label: "Order Warm Tea Together", pos: teaInteractPos, radius: 4.6 },
    ];
    let best = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = pos.distanceTo(c.pos);
      if (d < c.radius && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  // Swan boat steering state
  let boatAngle = 0.2;
  let boatHearts = 0;
  function steerSwanBoat(input, dt) {
    boatAngle -= input.x * dt * 1.9;
    const thrust = -input.y * 4.4 * dt;
    swanBoat.position.x += Math.sin(boatAngle) * thrust;
    swanBoat.position.z += Math.cos(boatAngle) * thrust;

    const dx = swanBoat.position.x - lakeCenter.x;
    const dz = swanBoat.position.z - lakeCenter.z;
    const d = Math.hypot(dx, dz);
    const maxR = lakeRadius - 1.65;
    if (d > maxR) {
      const ang = Math.atan2(dz, dx);
      swanBoat.position.x = lakeCenter.x + Math.cos(ang) * maxR;
      swanBoat.position.z = lakeCenter.z + Math.sin(ang) * maxR;
    }
    swanBoat.rotation.y = boatAngle;

    let justCollected = false;
    for (const lan of lakeLanterns) {
      if (!lan.collected && swanBoat.position.distanceTo(lan.group.position) < 2.2) {
        lan.collected = true;
        lan.group.visible = false;
        boatHearts++;
        justCollected = true;
      }
    }
    return { boatHearts, total: lakeLanterns.length, justCollected };
  }

  // Ride animation state
  let coasterT = 0;
  let ferrisAngle = 0;

  function update(dt, t, activeRide = null) {
    // Rotate Ferris Wheel gently & keep gondolas upright!
    ferrisAngle += dt * (activeRide === "ferris" ? 0.14 : 0.11);
    ferrisRotor.rotation.z = ferrisAngle;
    gondolas.forEach((g) => {
      g.rotation.z = -ferrisAngle;
    });

    // Advance Roller Coaster train smoothly along spline
    coasterT = (coasterT + dt * (activeRide === "coaster" ? 0.088 : 0.052)) % 1;
    const cp = coasterCurve.getPointAt(coasterT);
    const ct = coasterCurve.getTangentAt(coasterT);
    coasterCar.position.copy(cp);
    coasterCar.lookAt(cp.clone().add(ct));

    // Gentle bob on lake lanterns & swan boat
    lakeLanterns.forEach((lan, i) => {
      lan.group.position.y = 0.12 + Math.sin(t * 2.1 + i) * 0.06;
    });
    swanBoat.position.y = 0.12 + Math.sin(t * 1.8) * 0.05;

    // Tea kettle steam curl
    steamParticles.forEach((st) => {
      const life = ((t * 0.65 + st.phase) % 1);
      st.sprite.position.y = 1.65 + life * 1.45;
      st.sprite.position.x = -1.35 + Math.sin(t * 2 + st.phase * 4) * 0.14;
      st.sprite.material.opacity = (1 - life) * 0.28;
      st.sprite.scale.setScalar(0.32 + life * 0.55);
    });

    // Highlight Tea Stall guiding fireflies brightly after at least 1 ride
    guideDots.material.opacity = ridesVisited.size > 0 ? 0.65 + Math.sin(t * 2.5) * 0.2 : 0.34;
    teaBeacon.material.opacity = (ridesVisited.size > 0 ? 0.65 : 0.36) + Math.sin(t * 2.2) * 0.16;

    // Gentle drifting snow / starlight flakes
    const sArr = snowPoints.geometry.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      sArr[i * 3 + 1] -= dt * (0.75 + (i % 5) * 0.12);
      sArr[i * 3] += Math.sin(t * 0.6 + i) * dt * 0.22;
      if (sArr[i * 3 + 1] < 0) sArr[i * 3 + 1] = 24;
    }
    snowPoints.geometry.attributes.position.needsUpdate = true;

    // Rise golden wish lanterns once Finale starts
    if (finaleActive) {
      wishLanterns.forEach((wl) => {
        wl.group.visible = true;
        wl.group.position.y += dt * wl.speed;
        wl.group.position.x += Math.sin(t * 0.7 + wl.sway) * dt * 0.35;
        if (wl.group.position.y > 42) {
          wl.group.position.y = 1.5;
          wl.group.position.x = (Math.random() - 0.5) * 44;
        }
      });
    }

    updateFireworks(dt);
  }

  function getFerrisGondolaWorldPos() {
    const p = new THREE.Vector3();
    gondolas[0].getWorldPosition(p);
    return p;
  }

  return {
    scene,
    clampToWalkable,
    findNearestInteractable,
    steerSwanBoat,
    startFireworksFinale,
    launchFirework,
    markRideVisited: (r) => ridesVisited.add(r),
    getRidesVisited: () => ridesVisited.size,
    getFerrisGondolaWorldPos,
    getCoasterPose: () => ({
      pos: coasterCar.position.clone(),
      look: coasterCurve.getPointAt((coasterT + 0.03) % 1),
    }),
    getSwanBoatPose: () => ({
      pos: swanBoat.position.clone(),
      angle: boatAngle,
    }),
    isFinaleActive: () => finaleActive,
    setClock: drawClock,
    update,
    spawnPos: new THREE.Vector3(0, 0, 17.5),
    teaSpot: new THREE.Vector3(0.4, 0, -26.4),
  };
}
