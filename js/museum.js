// ============================================================
//  GRAND MULTI-WING 3D MUSEUM (24 FRAMED MEMORIES)
//  Central Marble Rotunda + 4 Distinct Architectural Wings +
//  Volumetric Spotlight Cones, Benches, Sculptures, Plants,
//  Guestbook Desk, Dust Motes & Grand Exit Doors.
// ============================================================

import * as THREE from "../vendor/three.module.min.js";
import {
  createMarbleTexture,
  createParquetTexture,
  createPlasterTexture,
  createSignTexture,
  createPhotoTexture,
  createGlowSpriteTexture,
} from "./textures.js";

export function buildMuseumScene(config) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#101420");
  scene.fog = new THREE.FogExp2("#141926", 0.012);

  const WALL_H = 5.6;
  const marbleTex = createMarbleTexture(10, 10);
  const parquetTex = createParquetTexture(6, 4);
  const goldMat = new THREE.MeshStandardMaterial({ color: "#c99f54", roughness: 0.28, metalness: 0.82 });
  const darkBrassMat = new THREE.MeshStandardMaterial({ color: "#5e4a2b", roughness: 0.42, metalness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#f1e9db", roughness: 0.55, metalness: 0.04 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#5c3e26", roughness: 0.62, metalness: 0.06 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: "#6b2434", roughness: 0.92, metalness: 0.02 });
  const glowTex = createGlowSpriteTexture("rgba(255,232,175,1)", "rgba(255,190,100,0)");

  // --- Lighting (warm, intimate, realistic gallery ambiance) ---
  const hemi = new THREE.HemisphereLight("#fff3dc", "#2a2d3a", 0.92);
  scene.add(hemi);

  const skylightLight = new THREE.DirectionalLight("#cfd9f5", 0.68);
  skylightLight.position.set(4, 16, 2);
  skylightLight.castShadow = true;
  skylightLight.shadow.mapSize.set(1024, 1024);
  skylightLight.shadow.camera.left = -26;
  skylightLight.shadow.camera.right = 26;
  skylightLight.shadow.camera.top = 26;
  skylightLight.shadow.camera.bottom = -26;
  scene.add(skylightLight);

  const rotundaWarm = new THREE.PointLight("#ffdba3", 2.4, 24, 1.3);
  rotundaWarm.position.set(0, 4.4, 0);
  scene.add(rotundaWarm);

  // Subtle wing warm fill lights
  const wingLights = [
    [0, 4.3, -16, "#ffe4ba"],
    [16, 4.3, 0, "#fff0d6"],
    [-16, 4.3, 0, "#ffdcb0"],
    [0, 4.3, 16, "#ffd29e"],
  ];
  wingLights.forEach(([x, y, z, col]) => {
    const l = new THREE.PointLight(col, 1.9, 22, 1.4);
    l.position.set(x, y, z);
    scene.add(l);
  });

  // --- Floors ---
  const rotundaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.22, metalness: 0.08 })
  );
  rotundaFloor.rotation.x = -Math.PI / 2;
  rotundaFloor.receiveShadow = true;
  scene.add(rotundaFloor);

  // Brass compass inlay rings in rotunda center
  for (const r of [2.1, 3.8, 5.8]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.06, r + 0.06, 64), goldMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008;
    scene.add(ring);
  }

  // Wing floors (warm herringbone wood parquet)
  const wingFloorMat = new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.36, metalness: 0.05 });
  const addWingFloor = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wingFloorMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.002, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  addWingFloor(10, 16, 0, -16); // North
  addWingFloor(16, 10, 16, 0);  // East
  addWingFloor(16, 10, -16, 0); // West
  addWingFloor(10, 16, 0, 16);  // South

  // Soft runner carpet down South Gallery leading to Exit
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 15.2),
    new THREE.MeshStandardMaterial({ color: "#5e2030", roughness: 0.92 })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.01, 15.8);
  runner.receiveShadow = true;
  scene.add(runner);

  // --- Helper: wall segment with baseboard & crown molding ---
  const addWall = (x, z, length, thickness, rotY, mat) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(length, WALL_H, thickness), mat);
    wall.position.y = WALL_H / 2;
    wall.receiveShadow = true;
    wall.castShadow = false;
    g.add(wall);

    // Baseboard
    const base = new THREE.Mesh(new THREE.BoxGeometry(length + 0.02, 0.24, thickness + 0.06), trimMat);
    base.position.y = 0.12;
    g.add(base);

    // Crown molding
    const crown = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.22, thickness + 0.12), trimMat);
    crown.position.y = WALL_H - 0.11;
    g.add(crown);
    scene.add(g);
  };

  // Wing wall materials
  const rotundaWallMat = new THREE.MeshStandardMaterial({ map: createPlasterTexture("#ebe4d8"), roughness: 0.88 });
  const wingMats = config.museumWings.map(
    (w) => new THREE.MeshStandardMaterial({ map: createPlasterTexture(w.wallColor), roughness: 0.86 })
  );

  // Rotunda corner walls (leaving 5.6m doorways on N, S, E, W — actually 10m wide wings with pillars!)
  // Side cheeks framing each wing entrance
  const cheekCoords = [
    [-6.5, -8, 3, 0], [6.5, -8, 3, 0],
    [-6.5, 8, 3, 0], [6.5, 8, 3, 0],
    [-8, -6.5, 3, Math.PI / 2], [-8, 6.5, 3, Math.PI / 2],
    [8, -6.5, 3, Math.PI / 2], [8, 6.5, 3, Math.PI / 2],
  ];
  cheekCoords.forEach(([x, z, len, ry]) => addWall(x, z, len, 0.45, ry, rotundaWallMat));

  // Decorative brass-capped doorway columns
  [
    [-5, -8], [5, -8], [-5, 8], [5, 8],
    [-8, -5], [-8, 5], [8, -5], [8, 5],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, WALL_H, 16), trimMat);
    col.position.set(cx, WALL_H / 2, cz);
    col.castShadow = true;
    scene.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.2, 16), goldMat);
    cap.position.set(cx, WALL_H - 0.14, cz);
    scene.add(cap);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.25, 16), goldMat);
    plinth.position.set(cx, 0.125, cz);
    scene.add(plinth);
  });

  // North Wing walls (0, -16)
  addWall(-5, -16, 16, 0.4, Math.PI / 2, wingMats[0]);
  addWall(5, -16, 16, 0.4, Math.PI / 2, wingMats[0]);
  addWall(0, -24, 10.4, 0.4, 0, wingMats[0]);

  // East Wing walls (16, 0)
  addWall(16, -5, 16, 0.4, 0, wingMats[1]);
  addWall(16, 5, 16, 0.4, 0, wingMats[1]);
  addWall(24, 0, 10.4, 0.4, Math.PI / 2, wingMats[1]);

  // West Wing walls (-16, 0)
  addWall(-16, -5, 16, 0.4, 0, wingMats[2]);
  addWall(-16, 5, 16, 0.4, 0, wingMats[2]);
  addWall(-24, 0, 10.4, 0.4, Math.PI / 2, wingMats[2]);

  // South Gallery walls (0, 16)
  addWall(-5, 16, 16, 0.4, Math.PI / 2, wingMats[3]);
  addWall(5, 16, 16, 0.4, Math.PI / 2, wingMats[3]);
  addWall(0, 24, 10.4, 0.4, 0, wingMats[3]);

  // --- Ceilings & Central Glass Skylight ---
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#e8e0d2", roughness: 0.9, side: THREE.DoubleSide });
  const addCeil = (w, d, x, z, mat = ceilMat) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    c.rotation.x = Math.PI / 2;
    c.position.set(x, WALL_H, z);
    scene.add(c);
  };
  addCeil(10.4, 16.4, 0, -16);
  addCeil(16.4, 10.4, 16, 0);
  addCeil(16.4, 10.4, -16, 0);
  addCeil(10.4, 16.4, 0, 16, new THREE.MeshStandardMaterial({ color: "#1d2430", roughness: 0.9, side: THREE.DoubleSide }));

  // Rotunda border ceiling + glowing night glass skylight
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: "#1b2842", side: THREE.DoubleSide })
  );
  skyPanel.rotation.x = Math.PI / 2;
  skyPanel.position.y = WALL_H + 1.2;
  scene.add(skyPanel);
  // Skylight frame beams
  for (let i = -2; i <= 2; i++) {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 0.12), darkBrassMat);
    bx.position.set(0, WALL_H + 0.08, i * 2.4);
    scene.add(bx);
    const bz = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 10.2), darkBrassMat);
    bz.position.set(i * 2.4, WALL_H + 0.08, 0);
    scene.add(bz);
  }
  // Rotunda perimeter skylight soffits
  addCeil(16.4, 3.2, 0, -6.5);
  addCeil(16.4, 3.2, 0, 6.5);
  addCeil(3.2, 10, -6.5, 0);
  addCeil(3.2, 10, 6.5, 0);

  // Subtle stars visible in the skylight
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 65; i++) {
    starPos.push((Math.random() - 0.5) * 9.5, WALL_H + 1.1, (Math.random() - 0.5) * 9.5);
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#fff4d6", size: 0.1 })));

  // --- Central Rotunda Centerpiece Sculpture (Intertwined Rings + Velvet Bench) ---
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.08, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: 0.35 })
  );
  pedestal.position.set(0, 0.55, 0);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  scene.add(pedestal);

  const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 24), goldMat);
  pedTop.position.set(0, 1.12, 0);
  scene.add(pedTop);

  const sculpture = new THREE.Group();
  sculpture.position.set(0, 2.05, 0);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.075, 16, 48), goldMat);
  ring1.rotation.y = 0.5;
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.075, 16, 48),
    new THREE.MeshStandardMaterial({ color: "#d89298", roughness: 0.25, metalness: 0.65 })
  );
  ring2.position.x = 0.22;
  ring2.rotation.x = 0.7;
  ring2.rotation.y = -0.6;
  sculpture.add(ring1, ring2);
  scene.add(sculpture);

  // Subtle brass stanchion posts around centerpiece
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.82, 10), goldMat);
    post.position.set(Math.cos(a) * 1.95, 0.41, Math.sin(a) * 1.95);
    scene.add(post);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    ball.position.set(Math.cos(a) * 1.95, 0.84, Math.sin(a) * 1.95);
    scene.add(ball);
  }

  // --- Decorative Benches ---
  const addBench = (x, z, rotY = 0) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.rotation.y = rotY;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.74), velvetMat);
    cushion.position.y = 0.48;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    b.add(cushion);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.09, 0.8), woodMat);
    frame.position.y = 0.38;
    b.add(frame);
    for (const lx of [-0.95, 0.95]) {
      for (const lz of [-0.28, 0.28]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.38, 0.09), woodMat);
        leg.position.set(lx, 0.19, lz);
        leg.castShadow = true;
        b.add(leg);
      }
    }
    scene.add(b);
  };
  addBench(0, -16, Math.PI / 2);
  addBench(16, 0, 0);
  addBench(-16, 0, 0);

  // --- Potted Indoor Trees ---
  const potMat = new THREE.MeshStandardMaterial({ color: "#dcd2c4", roughness: 0.5 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#3d5e43", roughness: 0.82 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#57402e", roughness: 0.92 });
  const addPlant = (x, z, scale = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.30, 0.65, 16), potMat);
    pot.position.y = 0.325;
    pot.castShadow = true;
    g.add(pot);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.35, 8), trunkMat);
    trunk.position.y = 1.2;
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 2) * 0.08, 1), leafMat);
      const a = (i / 6) * Math.PI * 2;
      puff.position.set(Math.cos(a) * 0.25, 1.7 + (i % 3) * 0.22, Math.sin(a) * 0.25);
      puff.castShadow = true;
      g.add(puff);
    }
    scene.add(g);
  };
  [
    [-6.6, -6.6, 1.0], [6.6, -6.6, 1.05], [-6.6, 6.6, 0.95], [6.6, 6.6, 1.0],
    [-3.6, -22.5, 0.85], [3.6, -22.5, 0.85],
    [22.5, -3.5, 0.85], [22.5, 3.5, 0.85],
    [-22.5, -3.5, 0.85], [-22.5, 3.5, 0.85],
  ].forEach(([x, z, s]) => addPlant(x, z, s));

  // --- Directional Wing Signage Plaques above Doorways ---
  const addSign = (text, sub, x, y, z, rotY, bg = "#1c1f28") => {
    const tex = createSignTexture(text, sub, bg, "#efd295");
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.1),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    scene.add(board);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.22, 0.06), goldMat);
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;
    frame.translateZ(-0.04);
    scene.add(frame);
  };
  addSign("Where It Started", "North Wing · 6 Memories", 0, 4.5, -7.65, 0);
  addSign("Little Adventures", "East Wing · 6 Memories", 7.65, 4.5, 0, -Math.PI / 2);
  addSign("Golden Hours", "West Wing · 6 Memories", -7.65, 4.5, 0, Math.PI / 2);
  addSign("Towards Tomorrow", "South Gallery · Exit to Car", 0, 4.5, 7.65, Math.PI, "#1a2434");

  // Wing end-wall title quotes (North Wing end wall holds Featured Centerpiece Photo #25!)
  addSign("“Side by side", "is my favorite place.”", 23.72, 2.8, 0, -Math.PI / 2, "#1f2a23");
  addSign("“You turned ordinary", "days into gold.”", -23.72, 2.8, 0, Math.PI / 2, "#2b211b");

  // --- Place All 25 Framed Photos (24 Wing Frames + Grand North Focal Portrait #25!) ---
  const photoFrames = [];
  const photoDataUrls = new Map();

  // Compute exact wall mount position for each (wing, slot 0..5) or featured centerpiece
  const getMount = (photo) => {
    if (photo.featured) {
      return { x: 0, z: -23.72, rotY: 0, y: 2.55, w: 3.1, h: 3.65 };
    }
    const slot = (photo.id - 1) % 6;
    const side = slot < 3 ? -1 : 1;
    const idx = slot % 3;
    const d = [-11.5, -16.0, -20.5][idx];
    if (photo.wing === 0) {
      return { x: side * 4.76, z: d, rotY: side === -1 ? Math.PI / 2 : -Math.PI / 2, y: 2.35, w: 2.45, h: 2.45 };
    }
    if (photo.wing === 1) {
      const px = [11.5, 16.0, 20.5][idx];
      return { x: px, z: side * 4.76, rotY: side === -1 ? 0 : Math.PI, y: 2.35, w: 2.45, h: 2.45 };
    }
    if (photo.wing === 2) {
      const px = [-11.5, -16.0, -20.5][idx];
      return { x: px, z: side * 4.76, rotY: side === -1 ? 0 : Math.PI, y: 2.35, w: 2.45, h: 2.45 };
    }
    const pz = [11.5, 16.0, 20.5][idx];
    return { x: side * 4.76, z: pz, rotY: side === -1 ? Math.PI / 2 : -Math.PI / 2, y: 2.35, w: 2.45, h: 2.45 };
  };

  config.photos.forEach((photo) => {
    const mount = getMount(photo);
    const group = new THREE.Group();
    group.position.set(mount.x, mount.y, mount.z);
    group.rotation.y = mount.rotY;

    // Ornate bevelled square-ish museum frame + cream mat (zero stretching for portrait OR landscape!)
    const frameW = mount.w;
    const frameH = mount.h;
    const outer = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.28, frameH + 0.28, 0.14), goldMat);
    outer.castShadow = true;
    group.add(outer);

    // Cream museum mat
    const matBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW + 0.08, frameH + 0.08),
      new THREE.MeshBasicMaterial({ color: "#f6efe2" })
    );
    matBoard.position.z = 0.075;
    group.add(matBoard);

    // Artwork / Real Photo Plane — auto-resized to exact aspect ratio when loaded!
    const innerMaxW = frameW - 0.18;
    const innerMaxH = frameH - 0.18;
    const artMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(innerMaxW, innerMaxH), artMat);
    artPlane.position.z = 0.084;
    group.add(artPlane);

    const { texture, dataUrl } = createPhotoTexture(photo, (realTex, url, aspect) => {
      artMat.map = realTex;
      artMat.needsUpdate = true;
      photoDataUrls.set(photo.id, url);
      if (aspect && isFinite(aspect)) {
        // Fit photo cleanly inside (innerMaxW x innerMaxH) preserving exact aspect ratio!
        const boxAspect = innerMaxW / innerMaxH;
        let sx = 1;
        let sy = 1;
        if (aspect > boxAspect) {
          sy = boxAspect / aspect;
        } else {
          sx = aspect / boxAspect;
        }
        artPlane.scale.set(sx, sy, 1);
      }
    });
    artMat.map = texture;
    photoDataUrls.set(photo.id, dataUrl);

    // Brass plaque + visited status heart orb beneath frame
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.03), darkBrassMat);
    plaque.position.set(0, -frameH / 2 - 0.28, 0.05);
    group.add(plaque);

    const gemMat = new THREE.MeshBasicMaterial({ color: photo.featured ? "#f0c878" : "#687082" });
    const statusGem = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), gemMat);
    statusGem.position.set(0.64, -frameH / 2 - 0.28, 0.07);
    group.add(statusGem);

    // Overhead spotlight housing + soft volumetric beam cone
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.22, 10), darkBrassMat);
    lamp.position.set(0, frameH / 2 + 0.52, 0.9);
    lamp.rotation.x = 0.65;
    group.add(lamp);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#fff1c7" })
    );
    bulb.position.set(0, frameH / 2 + 0.45, 0.84);
    group.add(bulb);

    const coneGeo = new THREE.ConeGeometry(photo.featured ? 1.85 : 1.45, photo.featured ? 3.2 : 2.5, 20, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: "#ffe4b0",
      transparent: true,
      opacity: photo.featured ? 0.09 : 0.065,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, 0.55, 0.52);
    cone.rotation.x = 0.34;
    group.add(cone);

    // Warm halo glow sprite on photo
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, opacity: photo.featured ? 0.42 : 0.26, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    halo.position.set(0, frameH / 2 + 0.45, 0.85);
    halo.scale.set(photo.featured ? 2.1 : 1.4, photo.featured ? 2.1 : 1.4, 1);
    group.add(halo);

    scene.add(group);

    // World position standing slightly in front of frame for interaction
    const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), mount.rotY);
    photoFrames.push({
      photo,
      group,
      statusGem,
      visited: false,
      standPos: new THREE.Vector3(mount.x, 0, mount.z).addScaledVector(normal, 2.2),
      wallPos: new THREE.Vector3(mount.x, mount.y, mount.z),
    });
  });

  // --- Guestbook Desk in South Gallery ---
  const deskGroup = new THREE.Group();
  deskGroup.position.set(2.9, 0, 21.8);
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.72), woodMat);
  deskBase.position.y = 0.5;
  deskBase.castShadow = true;
  deskGroup.add(deskBase);
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.08, 0.44),
    new THREE.MeshStandardMaterial({ color: "#f2e7d2", roughness: 0.8 })
  );
  book.position.set(0, 1.04, 0);
  book.rotation.y = -0.18;
  deskGroup.add(book);
  const deskLamp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  deskLamp.position.set(0, 1.35, 0);
  deskLamp.scale.set(1.8, 1.8, 1);
  deskGroup.add(deskLamp);
  scene.add(deskGroup);

  // --- Grand South Exit Doors (lead to the Car Ride!) ---
  const exitGroup = new THREE.Group();
  exitGroup.position.set(0, 0, 23.65);
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.6),
    new THREE.MeshBasicMaterial({ color: "#ffdca0" })
  );
  doorGlow.position.y = 1.8;
  exitGroup.add(doorGlow);

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.9, 0.25), goldMat);
  doorFrame.position.set(0, 1.95, -0.05);
  exitGroup.add(doorFrame);
  // Inner glow overlay over frame
  doorGlow.position.z = -0.2;
  doorGlow.rotation.y = Math.PI;
  scene.add(exitGroup);

  // Add front-facing glowing exit arch on South inner wall
  const exitPortal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.4),
    new THREE.MeshBasicMaterial({ color: "#f7cb82", side: THREE.DoubleSide })
  );
  exitPortal.position.set(0, 1.7, 23.62);
  scene.add(exitPortal);
  const exitHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  exitHalo.position.set(0, 2.0, 23.0);
  exitHalo.scale.set(5.6, 5.6, 1);
  scene.add(exitHalo);
  addSign("To Our Car →", "Next Stop: The Festival", 0, 4.35, 23.5, Math.PI, "#1a2232");

  // --- Floating Golden Dust Motes ---
  const moteCount = 120;
  const moteGeo = new THREE.BufferGeometry();
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 44;
    motePositions[i * 3 + 1] = 0.6 + Math.random() * 4.4;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
  }
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: "#ffe4b2",
      size: 0.14,
      transparent: true,
      opacity: 0.55,
      map: glowTex,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(motes);

  // --- Collision Bounds (exact walkable cross shape, zero clipping!) ---
  function clampToWalkable(pos) {
    const r = 0.65;
    const x = pos.x;
    const z = pos.z;

    // Inside central rotunda [-7.3, 7.3] x [-7.3, 7.3]
    const inRotunda = Math.abs(x) <= 7.3 && Math.abs(z) <= 7.3;
    const inNorth = Math.abs(x) <= 4.1 && z <= -7.0 && z >= -22.9;
    const inSouth = Math.abs(x) <= 4.1 && z >= 7.0 && z <= 22.9;
    const inEast = Math.abs(z) <= 4.1 && x >= 7.0 && x <= 22.9;
    const inWest = Math.abs(z) <= 4.1 && x <= -7.0 && x >= -22.9;

    if (!(inRotunda || inNorth || inSouth || inEast || inWest)) {
      // Snap cleanly to nearest valid corridor
      if (Math.abs(z) > Math.abs(x)) {
        pos.x = THREE.MathUtils.clamp(x, -4.1, 4.1);
        pos.z = THREE.MathUtils.clamp(z, -22.9, 22.9);
      } else {
        pos.z = THREE.MathUtils.clamp(z, -4.1, 4.1);
        pos.x = THREE.MathUtils.clamp(x, -22.9, 22.9);
      }
    }

    // Keep out of central pedestal sculpture
    const distCenter = Math.hypot(pos.x, pos.z);
    if (distCenter < 2.25) {
      const ang = Math.atan2(pos.z, pos.x);
      pos.x = Math.cos(ang) * 2.25;
      pos.z = Math.sin(ang) * 2.25;
    }

    // Keep slightly away from corners of rotunda plants
    return r;
  }

  function getWingName(pos) {
    if (pos.z < -8) return { name: "The Museum", sub: "North Wing · Where It Started" };
    if (pos.x > 8) return { name: "The Museum", sub: "East Wing · Little Adventures" };
    if (pos.x < -8) return { name: "The Museum", sub: "West Wing · Golden Hours" };
    if (pos.z > 8) return { name: "The Museum", sub: "South Gallery · Towards Tomorrow" };
    return { name: "The Museum", sub: "Grand Rotunda · 4 Wings" };
  }

  function getVisitedCount() {
    return photoFrames.filter((p) => p.visited).length;
  }

  function markVisited(id) {
    const pf = photoFrames.find((p) => p.photo.id === id);
    if (pf && !pf.visited) {
      pf.visited = true;
      pf.statusGem.material.color.set("#ff8ea1");
    }
    return getVisitedCount();
  }

  function findNearestInteractable(playerPos) {
    let best = null;
    let bestDist = 3.2;

    for (const pf of photoFrames) {
      const d = playerPos.distanceTo(pf.standPos);
      if (d < bestDist) {
        bestDist = d;
        best = { type: "photo", label: `View · ${pf.photo.title}`, photo: pf.photo, id: pf.photo.id };
      }
    }

    const deskDist = playerPos.distanceTo(new THREE.Vector3(2.3, 0, 21.0));
    if (deskDist < 2.6 && deskDist < bestDist) {
      bestDist = deskDist;
      best = { type: "guestbook", label: "Sign 2027 Guestbook" };
    }

    const exitDist = playerPos.distanceTo(new THREE.Vector3(0, 0, 22.0));
    if (exitDist < 3.4) {
      best = { type: "museum_exit", label: "Head to the Car → Festival" };
    }
    return best;
  }

  function update(dt, t) {
    sculpture.rotation.y = t * 0.25;
    sculpture.position.y = 2.05 + Math.sin(t * 1.1) * 0.08;
    const arr = motes.geometry.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      arr[i * 3 + 1] += Math.sin(t * 0.6 + i) * dt * 0.06;
      if (arr[i * 3 + 1] > 5.0) arr[i * 3 + 1] = 0.6;
    }
    motes.geometry.attributes.position.needsUpdate = true;
    exitHalo.material.opacity = 0.56 + Math.sin(t * 2.5) * 0.16;
  }

  return {
    scene,
    photoFrames,
    photoDataUrls,
    clampToWalkable,
    getWingName,
    getVisitedCount,
    markVisited,
    findNearestInteractable,
    update,
    spawnPos: new THREE.Vector3(0, 0, 5.2),
  };
}
