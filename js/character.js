// ============================================================
//  ARTICULATED 3D COUPLE CHARACTER BUILDER
//  Proportioned winter-date outfits (wool coats, knit scarves,
//  hairstyles, optional glasses, shoes, eyes/blush, tea cup),
//  with smooth walk/idle/sit/hold-hands/wave animation!
// ============================================================

import * as THREE from "../vendor/three.module.min.js";

function stdMat(color, roughness = 0.78, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function createCharacter(spec, isHer = false) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = stdMat(spec.skinTone || "#e0b090", 0.62, 0.02);
  const hairMat = stdMat(spec.hairColor || "#1f1714", 0.66, 0.06);
  const topMat = stdMat(spec.topColor || "#b84a62", 0.85, 0.02);
  const coatMat = stdMat(spec.coatColor || "#d9c2b2", 0.9, 0.02);
  const bottomMat = stdMat(spec.bottomColor || "#242936", 0.84, 0.02);
  const scarfMat = stdMat(spec.scarfColor || "#f2d6c4", 0.92, 0.01);
  const shoeMat = stdMat(spec.shoeColor || "#2d201a", 0.42, 0.12);

  // Subtle ground contact shadow disc
  const shadowGeo = new THREE.CircleGeometry(0.32, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  // --- Legs (pivoted at hip y = 0.82) ---
  const buildLeg = (xOff) => {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.82, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.30, 6, 12), bottomMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 12), bottomMat);
    shin.position.y = -0.17;
    shin.castShadow = true;
    knee.add(shin);

    // Boot / Shoe
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.24), shoeMat);
    shoe.position.set(0, -0.35, 0.05);
    shoe.castShadow = true;
    knee.add(shoe);

    hip.add(knee);
    return { hip, knee };
  };

  const legL = buildLeg(-0.105);
  const legR = buildLeg(0.105);
  body.add(legL.hip, legR.hip);

  // --- Torso (sweater + tailored open wool coat) ---
  const torso = new THREE.Group();
  torso.position.set(0, 0.82, 0);
  body.add(torso);

  const sweater = new THREE.Mesh(
    new THREE.CapsuleGeometry(isHer ? 0.165 : 0.185, 0.34, 8, 16),
    topMat
  );
  sweater.scale.set(1.08, 1, 0.78);
  sweater.position.y = 0.30;
  sweater.castShadow = true;
  torso.add(sweater);

  // Open coat left/right panels & back panel for silhouette realism
  const coatBack = new THREE.Mesh(new THREE.CylinderGeometry(isHer ? 0.19 : 0.21, isHer ? 0.27 : 0.23, isHer ? 0.74 : 0.68, 16, 1, true, Math.PI * 0.22, Math.PI * 1.56), coatMat);
  coatBack.material.side = THREE.DoubleSide;
  coatBack.position.y = isHer ? 0.22 : 0.24;
  coatBack.scale.set(1.06, 1, 0.84);
  coatBack.castShadow = true;
  torso.add(coatBack);

  // Coat lapels
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.03), coatMat);
    lapel.position.set(side * 0.095, 0.42, 0.14);
    lapel.rotation.z = side * -0.18;
    lapel.rotation.y = side * 0.24;
    torso.add(lapel);
  }

  // Cozy knit scarf around neck + draped tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.048, 10, 22), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 0.56, 0.01);
  scarfRing.castShadow = true;
  torso.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.30, 0.035), scarfMat);
  scarfTail.position.set(isHer ? 0.08 : -0.08, 0.40, 0.16);
  scarfTail.rotation.z = isHer ? 0.12 : -0.1;
  scarfTail.castShadow = true;
  torso.add(scarfTail);

  // --- Arms (pivoted at shoulder) ---
  const buildArm = (xOff) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOff, 0.50, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.38, 6, 12), coatMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), skinMat);
    hand.position.y = -0.45;
    shoulder.add(hand);

    return { shoulder, hand };
  };

  const shoulderX = isHer ? 0.22 : 0.245;
  const armL = buildArm(-shoulderX);
  const armR = buildArm(shoulderX);
  torso.add(armL.shoulder, armR.shoulder);

  // Tea cup prop (hidden until Tea Stall finale!)
  const teaCup = new THREE.Group();
  const cupMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.042, 0.095, 16),
    stdMat("#f4ede2", 0.35, 0.08)
  );
  const teaFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 14),
    stdMat("#9c5a2b", 0.2, 0.05)
  );
  teaFill.rotation.x = -Math.PI / 2;
  teaFill.position.y = 0.042;
  teaCup.add(cupMesh, teaFill);
  teaCup.position.set(0, -0.46, 0.08);
  teaCup.visible = false;
  (isHer ? armL.shoulder : armR.shoulder).add(teaCup);

  // --- Neck & Head ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 12), skinMat);
  neck.position.y = 0.59;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.74, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 20), skinMat);
  skull.scale.set(0.95, 1.06, 0.98);
  skull.castShadow = true;
  head.add(skull);

  // Subtle nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), skinMat);
  nose.position.set(0, -0.01, 0.148);
  nose.scale.set(0.9, 1.15, 1.1);
  head.add(nose);

  // Warm eyes + brows + gentle smile + rosy winter cheeks
  const eyeMat = new THREE.MeshStandardMaterial({ color: spec.eyeColor || "#1d1412", roughness: 0.14, metalness: 0.12 });
  const eyeShineMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const blushMat = new THREE.MeshBasicMaterial({ color: "#e58c8a", transparent: true, opacity: isHer ? 0.34 : 0.16 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 12), eyeMat);
    eye.position.set(s * 0.054, 0.025, 0.136);
    head.add(eye);
    // Tiny specular catchlight for lifelike warmth
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), eyeShineMat);
    shine.position.set(s * 0.054 + 0.007, 0.032, 0.154);
    head.add(shine);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.009, 0.01), hairMat);
    brow.position.set(s * 0.054, 0.062, 0.138);
    brow.rotation.z = s * -0.08;
    head.add(brow);

    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), blushMat);
    blush.position.set(s * 0.078, -0.02, 0.132);
    blush.rotation.y = s * 0.45;
    head.add(blush);
  }

  // Gentle smile curve
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.0055, 6, 12, Math.PI),
    stdMat("#8e4c4a", 0.5, 0)
  );
  smile.position.set(0, -0.046, 0.138);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // Optional Glasses
  if (spec.glasses) {
    const gMat = stdMat("#2c2522", 0.25, 0.65);
    for (const s of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 6, 18), gMat);
      rim.position.set(s * 0.054, 0.026, 0.149);
      head.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.006, 0.006), gMat);
    bridge.position.set(0, 0.03, 0.15);
    head.add(bridge);
  }

  // --- Hair ---
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairTop.position.set(0, 0.012, -0.008);
  hairTop.scale.set(1.0, 1.04, 1.04);
  hairTop.castShadow = true;
  head.add(hairTop);

  if (spec.hairStyle === "long_wavy") {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.32, 8, 16), hairMat);
    backHair.scale.set(1.12, 1, 0.68);
    backHair.position.set(0, -0.14, -0.095);
    backHair.castShadow = true;
    head.add(backHair);
    for (const s of [-1, 1]) {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.26, 6, 10), hairMat);
      strand.position.set(s * 0.135, -0.11, -0.01);
      strand.rotation.z = s * 0.12;
      head.add(strand);
    }
  } else if (spec.hairStyle === "ponytail") {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 6, 10), hairMat);
    tail.position.set(0, -0.08, -0.18);
    tail.rotation.x = 0.4;
    head.add(tail);
  } else if (spec.hairStyle === "bob") {
    // Soft shoulder-length short black hair framing cheeks & shoulders
    const backBob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.158, 0.188, 0.31, 20, 1, true, Math.PI * 0.18, Math.PI * 1.64),
      hairMat
    );
    backBob.material.side = THREE.DoubleSide;
    backBob.position.set(0, -0.095, -0.028);
    backBob.castShadow = true;
    head.add(backBob);
    for (const s of [-1, 1]) {
      const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.21, 6, 12), hairMat);
      sideLock.position.set(s * 0.142, -0.075, 0.015);
      sideLock.rotation.z = s * 0.1;
      sideLock.castShadow = true;
      head.add(sideLock);
      const curlTip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), hairMat);
      curlTip.position.set(s * 0.135, -0.19, 0.0);
      head.add(curlTip);
    }
    // Soft side-swept bangs
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), hairMat);
    bang.scale.set(1.45, 0.42, 0.72);
    bang.position.set(0.02, 0.11, 0.11);
    bang.rotation.z = -0.18;
    head.add(bang);
  } else if (spec.hairStyle === "wavy_short") {
    // Natural black wavy hair with textured sculpted crown & side waves
    const wavePositions = [
      [0, 0.155, 0.04, 0.085, 1.35, 0.55, 0.9],
      [-0.075, 0.14, 0.05, 0.068, 1.1, 0.6, 0.9],
      [0.08, 0.145, 0.03, 0.066, 1.05, 0.62, 0.85],
      [-0.11, 0.085, -0.03, 0.065, 0.8, 1.1, 0.9],
      [0.11, 0.085, -0.03, 0.065, 0.8, 1.1, 0.9],
      [-0.06, 0.13, -0.08, 0.078, 1.1, 0.7, 0.9],
      [0.06, 0.13, -0.08, 0.078, 1.1, 0.7, 0.9],
      [0.02, 0.165, -0.02, 0.072, 1.2, 0.55, 1.1],
    ];
    wavePositions.forEach(([x, y, z, r, sx, sy, sz], idx) => {
      const w = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), hairMat);
      w.position.set(x, y, z);
      w.scale.set(sx, sy, sz);
      w.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.22;
      w.castShadow = true;
      head.add(w);
    });
  } else if (spec.hairStyle === "curly") {
    for (let i = 0; i < 8; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), hairMat);
      const a = (i / 8) * Math.PI * 2;
      puff.position.set(Math.cos(a) * 0.08, 0.145, Math.sin(a) * 0.07);
      head.add(puff);
    }
  } else {
    // Short textured / quiff volume on front
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), hairMat);
    tuft.scale.set(1.4, 0.55, 0.9);
    tuft.position.set(0, 0.14, 0.055);
    tuft.rotation.x = -0.25;
    head.add(tuft);
  }

  root.scale.setScalar(spec.heightScale || 1.0);

  // --- Animation Helper ---
  const state = { phase: 0, lookPitch: 0, lookYaw: 0 };

  function update(dt, speedNorm, mode = "walk", t = 0) {
    // Subtle breathing
    const breath = Math.sin(t * 2.1 + (isHer ? 0.6 : 0)) * 0.008;
    torso.position.y = 0.82 + breath;

    if (mode === "sit") {
      body.position.y = -0.28;
      legL.hip.rotation.x = -1.42;
      legR.hip.rotation.x = -1.42;
      legL.knee.rotation.x = 1.42;
      legR.knee.rotation.x = 1.42;
      armL.shoulder.rotation.x = -0.45;
      armR.shoulder.rotation.x = -0.45;
      armL.shoulder.rotation.z = 0.08;
      armR.shoulder.rotation.z = -0.08;
      shadowDisc.visible = false;
    } else if (mode === "tea") {
      body.position.y = 0;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      // Hold steaming cup near chest with one hand, gentle tilt toward partner with other
      if (isHer) {
        armL.shoulder.rotation.x = -0.82 + Math.sin(t * 1.4) * 0.05;
        armL.shoulder.rotation.z = 0.22;
        armR.shoulder.rotation.x = -0.25;
        armR.shoulder.rotation.z = -0.18;
      } else {
        armR.shoulder.rotation.x = -0.82 + Math.sin(t * 1.4 + 0.8) * 0.05;
        armR.shoulder.rotation.z = -0.22;
        armL.shoulder.rotation.x = -0.25;
        armL.shoulder.rotation.z = 0.18;
      }
      shadowDisc.visible = true;
    } else if (mode === "twirl") {
      body.position.y = Math.abs(Math.sin(t * 6.5)) * 0.05;
      legL.hip.rotation.x = Math.sin(t * 6) * 0.18;
      legR.hip.rotation.x = -Math.sin(t * 6) * 0.18;
      armL.shoulder.rotation.x = -0.7;
      armR.shoulder.rotation.x = -0.7;
      armL.shoulder.rotation.z = -0.55;
      armR.shoulder.rotation.z = 0.55;
      shadowDisc.visible = true;
    } else if (mode === "cheer") {
      body.position.y = Math.abs(Math.sin(t * 5)) * 0.04;
      legL.hip.rotation.x = legR.hip.rotation.x = 0;
      legL.knee.rotation.x = legR.knee.rotation.x = 0;
      armL.shoulder.rotation.x = -2.6 + Math.sin(t * 6) * 0.18;
      armR.shoulder.rotation.x = -2.6 + Math.cos(t * 6) * 0.18;
      armL.shoulder.rotation.z = -0.28;
      armR.shoulder.rotation.z = 0.28;
      shadowDisc.visible = false;
    } else {
      body.position.y = 0;
      shadowDisc.visible = true;
      const move = Math.min(1, speedNorm);
      state.phase += dt * (move > 0.05 ? 7.4 * (0.55 + move * 0.65) : 1.5);
      const swing = Math.sin(state.phase) * 0.56 * move;

      legL.hip.rotation.x = swing;
      legR.hip.rotation.x = -swing;
      legL.knee.rotation.x = Math.max(0, -Math.sin(state.phase)) * 0.5 * move;
      legR.knee.rotation.x = Math.max(0, Math.sin(state.phase)) * 0.5 * move;

      // Subtle vertical bob when walking
      body.position.y = Math.abs(Math.cos(state.phase)) * 0.032 * move;

      // Holding hands on the inside! (Her left arm <-> His right arm reach softly inward)
      if (isHer) {
        armL.shoulder.rotation.x = -0.22 - swing * 0.22;
        armL.shoulder.rotation.z = -0.24;
        armR.shoulder.rotation.x = swing * 0.42;
        armR.shoulder.rotation.z = 0.06;
      } else {
        armR.shoulder.rotation.x = -0.22 + swing * 0.22;
        armR.shoulder.rotation.z = 0.24;
        armL.shoulder.rotation.x = -swing * 0.42;
        armL.shoulder.rotation.z = -0.06;
      }
    }

    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, state.lookPitch, 0.12);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, state.lookYaw, 0.12);
  }

  return {
    root,
    head,
    teaCup,
    setLook(yaw, pitch) {
      state.lookYaw = yaw;
      state.lookPitch = pitch;
    },
    setTeaVisible(v) {
      teaCup.visible = v;
    },
    update,
  };
}
