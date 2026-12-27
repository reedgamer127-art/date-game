// ============================================================
//  SCENIC NIGHT CAR RIDE INTERLUDE
//  Detailed night drive from the Museum to the Winter Festival
//  with wet asphalt reflections, streaming streetlamps, city
//  skyline bokeh, glowing Ferris wheel rising on the horizon,
//  both characters seated inside, and switchable cameras!
// ============================================================

import * as THREE from "../vendor/three.module.min.js";
import { createAsphaltTexture, createGlowSpriteTexture, createSignTexture } from "./textures.js";
import { createCharacter } from "./character.js";

export function buildCarRideScene(config) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b1020");
  scene.fog = new THREE.FogExp2("#0f162a", 0.0085);

  const glowTex = createGlowSpriteTexture("rgba(255,222,155,1)", "rgba(255,180,90,0)");

  // --- Sky dome stars & moon ---
  const starGeo = new THREE.BufferGeometry();
  const sPos = [];
  for (let i = 0; i < 360; i++) {
    sPos.push((Math.random() - 0.5) * 260, 18 + Math.random() * 90, -10 - Math.random() * 240);
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#fff5dc", size: 0.7 })));

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#fff3d0" })
  );
  moon.position.set(-48, 44, -180);
  scene.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(28, 28, 1);
  scene.add(moonHalo);

  // --- Lighting ---
  scene.add(new THREE.HemisphereLight("#6f84b8", "#181a24", 0.65));

  // --- Moving Wet Highway Asphalt ---
  const roadTex = createAsphaltTexture(1, 24);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 300),
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.34, metalness: 0.25 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.z = -100;
  scene.add(road);

  // Side embankments / guardrails
  const grassMat = new THREE.MeshStandardMaterial({ color: "#11161f", roughness: 0.96 });
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(140, 300), grassMat);
    side.rotation.x = -Math.PI / 2;
    side.position.set(s * 76.5, -0.02, -100);
    scene.add(side);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.45, 300),
      new THREE.MeshStandardMaterial({ color: "#4e5563", roughness: 0.4, metalness: 0.7 })
    );
    rail.position.set(s * 6.8, 0.45, -100);
    scene.add(rail);
  }

  // --- Distant Illuminated City Skyline ---
  const skyline = new THREE.Group();
  for (let i = 0; i < 42; i++) {
    const bw = 3 + Math.random() * 6;
    const bh = 10 + Math.random() * 28;
    const bx = (Math.random() - 0.5) * 190;
    const bz = -140 - Math.random() * 55;
    if (Math.abs(bx) < 16) continue;
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bw),
      new THREE.MeshStandardMaterial({ color: "#141a2a", roughness: 0.9 })
    );
    bldg.position.set(bx, bh / 2, bz);
    skyline.add(bldg);
    // Warm lit window dots
    for (let w = 0; w < 6; w++) {
      const lit = new THREE.Mesh(
        new THREE.PlaneGeometry(0.65, 0.65),
        new THREE.MeshBasicMaterial({ color: Math.random() > 0.35 ? "#ffd899" : "#a8c7ff" })
      );
      lit.position.set(bx + (Math.random() - 0.5) * (bw * 0.7), 3 + Math.random() * (bh - 5), bz + bw / 2 + 0.05);
      skyline.add(lit);
    }
  }
  scene.add(skyline);

  // --- Distant Glowing Ferris Wheel Rising Ahead! ---
  const horizonWheel = new THREE.Group();
  horizonWheel.position.set(16, 18, -160);
  const wRim = new THREE.Mesh(
    new THREE.TorusGeometry(13, 0.38, 10, 48),
    new THREE.MeshBasicMaterial({ color: "#ffcf82" })
  );
  horizonWheel.add(wRim);
  const wRim2 = new THREE.Mesh(
    new THREE.TorusGeometry(9, 0.25, 8, 36),
    new THREE.MeshBasicMaterial({ color: "#ff9da8" })
  );
  horizonWheel.add(wRim2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bulb = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    bulb.position.set(Math.cos(a) * 13, Math.sin(a) * 13, 0.2);
    bulb.scale.set(3.5, 3.5, 1);
    horizonWheel.add(bulb);
  }
  scene.add(horizonWheel);

  // --- Looping Roadside Streetlamps, Trees & Festival Sign ---
  const props = [];
  const poleMat = new THREE.MeshStandardMaterial({ color: "#323845", roughness: 0.5, metalness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#1a2824", roughness: 0.9 });
  for (let i = 0; i < 18; i++) {
    const z = -i * 15;
    for (const s of [-1, 1]) {
      const grp = new THREE.Group();
      grp.position.set(s * 7.8, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 8), poleMat);
      pole.position.y = 3.1;
      grp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), poleMat);
      arm.position.set(-s * 0.9, 6.1, 0);
      grp.add(arm);
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, opacity: 0.82, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      glow.position.set(-s * 1.7, 5.9, 0);
      glow.scale.set(4.5, 4.5, 1);
      grp.add(glow);

      // Roadside pine tree nearby
      const tree = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5.2, 7), leafMat);
      tree.position.set(s * 4.5, 2.6, 3.5);
      grp.add(tree);

      scene.add(grp);
      props.push(grp);
    }
  }

  // Passing glowing highway sign: "Winter Festival →"
  const signGrp = new THREE.Group();
  signGrp.position.set(8.2, 0, -90);
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 8), poleMat);
  sPost.position.y = 2.1;
  signGrp.add(sPost);
  const sFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.8),
    new THREE.MeshBasicMaterial({ map: createSignTexture("Winter Festival →", "Straight Ahead · 2027", "#152b27", "#ffe49e") })
  );
  sFace.position.set(-1.4, 3.8, 0);
  signGrp.add(sFace);
  scene.add(signGrp);

  // --- Detailed Classic-Modern Open-Top Date Car ---
  const car = new THREE.Group();
  car.position.set(0, 0, 0);

  const bodyMat = new THREE.MeshStandardMaterial({ color: "#4d1f2b", roughness: 0.24, metalness: 0.68 }); // deep burgundy metallic!
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#d4d8e0", roughness: 0.18, metalness: 0.92 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: "#2b221e", roughness: 0.72 });

  // Chassis lower tub
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.62, 4.4), bodyMat);
  lower.position.y = 0.62;
  car.add(lower);

  // Sculpted hood & rear deck
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.24, 1.55), bodyMat);
  hood.position.set(0, 0.94, -1.38);
  car.add(hood);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.26, 0.98), bodyMat);
  trunk.position.set(0, 0.95, 1.66);
  car.add(trunk);

  // Cabin floor & leather seats
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 1.9), leatherMat);
  floor.position.set(0, 0.48, 0.25);
  car.add(floor);
  for (const sx of [-0.46, 0.46]) {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.76, 0.14), leatherMat);
    seatBack.position.set(sx, 1.0, 0.78);
    seatBack.rotation.x = -0.18;
    car.add(seatBack);
  }

  // Dashboard + steering wheel + warm instrument glow
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.34, 0.4), leatherMat);
  dash.position.set(0, 1.02, -0.58);
  car.add(dash);
  const gaugeGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.14),
    new THREE.MeshBasicMaterial({ color: "#8edbff" })
  );
  gaugeGlow.position.set(-0.46, 1.06, -0.37);
  car.add(gaugeGlow);
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 22), chromeMat);
  wheelRing.position.set(-0.46, 1.12, -0.3);
  wheelRing.rotation.x = -0.45;
  car.add(wheelRing);

  // Windshield frame + tinted glass
  const wsGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.94, 0.68),
    new THREE.MeshBasicMaterial({ color: "#b6cff2", transparent: true, opacity: 0.18, side: THREE.DoubleSide })
  );
  wsGlass.position.set(0, 1.38, -0.68);
  wsGlass.rotation.x = -0.38;
  car.add(wsGlass);
  const wsTop = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 0.07), chromeMat);
  wsTop.position.set(0, 1.69, -0.55);
  car.add(wsTop);
  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), chromeMat);
    pillar.position.set(s * 0.98, 1.38, -0.68);
    pillar.rotation.x = -0.38;
    car.add(pillar);
  }

  // Headlights + warm volumetric road beams
  const headlights = new THREE.PointLight("#ffe9be", 3.6, 40, 1.2);
  headlights.position.set(0, 1.1, -3.2);
  car.add(headlights);
  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 14),
      new THREE.MeshBasicMaterial({ color: "#fff6dc" })
    );
    hl.position.set(s * 0.72, 0.8, -2.22);
    hl.rotation.y = Math.PI;
    car.add(hl);
    const tl = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.14, 0.05),
      new THREE.MeshBasicMaterial({ color: "#ff3d4f" })
    );
    tl.position.set(s * 0.68, 0.84, 2.22);
    car.add(tl);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 15, 40, 1, true),
      new THREE.MeshBasicMaterial({
        color: "#ffefc7",
        transparent: true,
        opacity: 0.042,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    cone.rotation.x = Math.PI / 2;
    cone.position.set(s * 0.72, 0.65, -9.6);
    car.add(cone);

    const roadGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    roadGlow.position.set(s * 0.75, 0.15, -7.2);
    roadGlow.scale.set(5.2, 1.8, 1);
    car.add(roadGlow);
  }

  // Warm soft cabin dome light on both characters
  const cabinLight = new THREE.PointLight("#ffd6a1", 1.8, 5, 1.6);
  cabinLight.position.set(0, 2.2, 0.2);
  car.add(cabinLight);

  // Wheels
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: "#141518", roughness: 0.85 });
  for (const sx of [-1.06, 1.06]) {
    for (const sz of [-1.35, 1.35]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 18), tireMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(sx, 0.36, sz);
      car.add(w);
      wheels.push(w);
    }
  }

  // Couple seated inside! (Him driving on left, Her passenger on right)
  const him = createCharacter(config.couple.him, false);
  him.root.position.set(-0.46, 0.56, 0.42);
  him.root.rotation.y = Math.PI;
  car.add(him.root);

  const her = createCharacter(config.couple.her, true);
  her.root.position.set(0.46, 0.56, 0.44);
  her.root.rotation.y = Math.PI;
  car.add(her.root);

  scene.add(car);

  let progress = 0; // 0..1 across ~18 seconds
  const DURATION = 18;
  let camMode = 0; // 0=cinematic rear-side, 1=inside cabin, 2=hood hero view

  function reset() {
    progress = 0;
    horizonWheel.position.set(16, 18, -160);
    horizonWheel.scale.setScalar(1.0);
    signGrp.position.z = -90;
  }

  function cycleCam() {
    camMode = (camMode + 1) % 3;
    return ["Cinematic Follow", "Inside Cabin", "Front Hood View"][camMode];
  }

  function update(dt, t, camera, yawOffset = 0) {
    progress = Math.min(1, progress + dt / DURATION);
    const speed = 28;
    roadTex.offset.y += dt * (speed / 12.5);

    props.forEach((p) => {
      p.position.z += dt * speed;
      if (p.position.z > 18) p.position.z -= 270;
    });

    signGrp.position.z += dt * speed * 0.55;
    if (signGrp.position.z > 20) signGrp.position.z = -180;

    wheels.forEach((w) => {
      w.rotation.x -= dt * 12;
    });

    // Subtle gentle car suspension sway
    car.position.y = Math.sin(t * 7.5) * 0.015;
    car.position.x = Math.sin(t * 0.65) * 0.45;
    car.rotation.z = Math.sin(t * 0.65) * 0.01;

    // Horizon Ferris wheel gets bigger & spins
    horizonWheel.rotation.z = t * 0.14;
    horizonWheel.position.z = THREE.MathUtils.lerp(-165, -72, progress);
    horizonWheel.scale.setScalar(THREE.MathUtils.lerp(0.85, 1.45, progress));

    him.update(dt, 0, "sit", t);
    her.update(dt, 0, "sit", t);
    // She occasionally glances over at him warmly
    her.setLook(Math.sin(t * 0.45) * 0.32 - 0.15, -0.05);

    // Camera modes
    if (camMode === 0) {
      const a = yawOffset;
      camera.position.set(car.position.x + Math.sin(a) * 6.2, 3.0, Math.cos(a) * 6.8 + 1.0);
      camera.lookAt(car.position.x, 1.25, -4.5);
    } else if (camMode === 1) {
      camera.position.set(car.position.x + 0.42, 1.66, 0.32);
      camera.lookAt(car.position.x + Math.sin(yawOffset) * 8, 1.5, -12);
    } else {
      camera.position.set(car.position.x + 0.2, 1.55, -2.9);
      camera.lookAt(car.position.x, 1.25, 0.5);
    }

    return { progress, arrived: progress >= 1 };
  }

  return { scene, reset, cycleCam, update };
}
