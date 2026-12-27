// ============================================================
//  MAIN GAME ORCHESTRATOR
//  Connects Museum -> Night Car Ride -> Festival & 4 Rides ->
//  Tea Stall Finale -> Interactive 3D Fireworks!
// ============================================================

import * as THREE from "../vendor/three.module.min.js";
import { GAME_CONFIG } from "./config.js";
import { AudioEngine } from "./audio.js";
import { ControlsManager } from "./controls.js";
import { createCharacter } from "./character.js";
import { buildMuseumScene } from "./museum.js";
import { buildCarRideScene } from "./carride.js";
import { buildFestivalScene } from "./festival.js";

// --- Renderer & Camera Setup ---
const canvas = document.getElementById("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 320);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Build Scenes & Audio ---
const audio = new AudioEngine();
const museum = buildMuseumScene(GAME_CONFIG);
const carRide = buildCarRideScene(GAME_CONFIG);
const festival = buildFestivalScene(GAME_CONFIG);

// Build our playable couple (mounted into museum & festival as needed)
const coupleGroup = new THREE.Group();
const herChar = createCharacter(GAME_CONFIG.couple.her, true);
const himChar = createCharacter(GAME_CONFIG.couple.him, false);
herChar.root.position.set(0.38, 0, 0);
himChar.root.position.set(-0.38, 0, 0.08);
coupleGroup.add(herChar.root, himChar.root);
museum.scene.add(coupleGroup);

// --- DOM References ---
const elTitle = document.getElementById("title-screen");
const elTitleHeading = document.getElementById("title-heading");
const elHud = document.getElementById("hud");
const elFade = document.getElementById("fade-curtain");
const elFlash = document.getElementById("flash-overlay");
const elChapter = document.getElementById("chapter-label");
const elChapterSub = document.getElementById("chapter-sub");
const elProgressPill = document.getElementById("progress-pill");
const elProgressText = document.getElementById("progress-text");
const elTwirlBtn = document.getElementById("btn-twirl");
const elObjective = document.getElementById("objective-text");
const elSceneCta = document.getElementById("btn-scene-cta");
const elInteract = document.getElementById("interact-prompt");
const elInteractLabel = document.getElementById("interact-label");
const elRideHud = document.getElementById("ride-hud");
const elRideTitle = document.getElementById("ride-title");
const elRideSub = document.getElementById("ride-subtitle");
const elRideAction = document.getElementById("btn-ride-action");
const elRideCam = document.getElementById("btn-ride-cam");
const elRideExit = document.getElementById("btn-ride-exit");
const elToast = document.getElementById("toast");
const elFwHint = document.getElementById("fireworks-hint");
const elDialogue = document.getElementById("dialogue-box");
const elDialogueSpeaker = document.getElementById("dialogue-speaker");
const elDialogueText = document.getElementById("dialogue-text");
const elDialogueNext = document.getElementById("btn-dialogue-next");
const elFinaleBanner = document.getElementById("finale-banner");

elTitleHeading.textContent = GAME_CONFIG.title;

// --- Game State ---
let started = false;
let currentChapter = "museum"; // "museum" | "carride" | "festival"
let activeRide = null;         // null | "ferris" | "coaster" | "swan"
let modalOpen = false;
let currentInteractable = null;
let currentPhotoId = 1;
let playerPos = museum.spawnPos.clone();
let playerHeading = Math.PI;
let stepAccum = 0;
let toastTimer = null;
let leanCloser = false;
let teaMode = false;
let speechIndex = 0;
let typeTimer = null;
let dialogueActive = false;
let finaleShown = false;
let transitioning = false;
let twirlTimer = 0;

function triggerTwirl() {
  if (!started || modalOpen || dialogueActive || activeRide || currentChapter === "carride") return;
  twirlTimer = 2.4;
  audio.playChime();
  showToast("Spinning Sufiya gently around ♥", 2000);
}
elTwirlBtn.addEventListener("click", triggerTwirl);
window.addEventListener("keydown", (e) => {
  if (document.activeElement?.tagName === "INPUT") return;
  if (e.code === "KeyT") triggerTwirl();
});

// Memory Album Grid
function openMemoryAlbum() {
  const grid = document.getElementById("album-grid");
  grid.innerHTML = "";
  const visitedCount = museum.getVisitedCount();
  document.getElementById("album-heading").textContent = `Our 25 Framed Memories (${visitedCount} / ${GAME_CONFIG.photos.length})`;
  museum.photoFrames.forEach((pf) => {
    const tile = document.createElement("button");
    tile.className = "album-tile" + (pf.visited ? "" : " locked");
    tile.title = pf.photo.title;
    const img = document.createElement("img");
    img.src = museum.photoDataUrls.get(pf.photo.id) || pf.photo.src;
    img.alt = pf.photo.title;
    const badge = document.createElement("span");
    badge.className = "album-badge";
    badge.textContent = pf.visited ? "♥" : `#${pf.photo.id}`;
    tile.appendChild(img);
    tile.appendChild(badge);
    tile.addEventListener("click", () => {
      closeModal("album-modal");
      openPhoto(pf.photo.id);
    });
    grid.appendChild(tile);
  });
  openModal("album-modal");
}
elProgressPill.addEventListener("click", () => {
  if (currentChapter === "museum") openMemoryAlbum();
});

// --- Helper: Toast & Fade Transition ---
function showToast(msg, duration = 2600) {
  elToast.textContent = msg;
  elToast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.add("hidden"), duration);
}

function fadeTo(fn) {
  if (transitioning) return;
  transitioning = true;
  elFade.classList.add("active");
  setTimeout(() => {
    fn();
    setTimeout(() => {
      elFade.classList.remove("active");
      transitioning = false;
    }, 120);
  }, 620);
}

function updateModalFlag() {
  modalOpen =
    !document.getElementById("photo-modal").classList.contains("hidden") ||
    !document.getElementById("booth-modal").classList.contains("hidden") ||
    !document.getElementById("guestbook-modal").classList.contains("hidden") ||
    !document.getElementById("album-modal").classList.contains("hidden") ||
    !document.getElementById("menu-modal").classList.contains("hidden");
}

function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
  updateModalFlag();
}
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
  updateModalFlag();
}

document.querySelectorAll("[data-close]").forEach((el) => {
  el.addEventListener("click", () => closeModal(el.dataset.close));
});

// --- Controls ---
const controls = new ControlsManager(canvas, () => {
  if (!started || modalOpen || dialogueActive) return;
  if (currentInteractable) triggerInteract(currentInteractable);
});

// Tap sky to launch custom firework after finale!
controls.onSkyTap = (sx, sy) => {
  if (currentChapter !== "festival" || !festival.isFinaleActive() || modalOpen || dialogueActive) return;
  const nx = (sx / window.innerWidth) * 2 - 1;
  const ny = -(sy / window.innerHeight) * 2 + 1;
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
  const target = new THREE.Vector3();
  ray.ray.at(58, target);
  if (target.y > 10) {
    festival.launchFirework(new THREE.Vector3(target.x, Math.min(44, target.y), Math.min(-34, target.z)));
  }
};

elInteract.addEventListener("click", () => {
  if (currentInteractable && !modalOpen && !dialogueActive) triggerInteract(currentInteractable);
});

// --- Chapter Switching ---
function enterChapter(chapter, opts = {}) {
  currentChapter = chapter;
  activeRide = null;
  teaMode = false;
  dialogueActive = false;
  herChar.setTeaVisible(false);
  himChar.setTeaVisible(false);
  elDialogue.classList.add("hidden");
  elFinaleBanner.classList.add("hidden");
  elRideHud.classList.add("hidden");
  elSceneCta.classList.add("hidden");
  elFwHint.classList.add("hidden");
  currentInteractable = null;
  elInteract.classList.add("hidden");
  controls.touchInteractBtn.classList.add("hidden");

  if (chapter === "museum") {
    audio.setMood("museum");
    museum.scene.add(coupleGroup);
    playerPos.copy(museum.spawnPos);
    playerHeading = Math.PI;
    controls.camYaw = 0; // Look straight past the couple into the rotunda & North Wing!
    controls.camPitch = 0.22;
    controls.camDist = 5.0;
    controls.setTouchVisible(true);
    elChapter.textContent = "The Museum";
    elProgressPill.classList.remove("hidden");
    elTwirlBtn.classList.remove("hidden");
    elProgressText.textContent = `${museum.getVisitedCount()} / ${GAME_CONFIG.photos.length}`;
    elObjective.textContent = "Walk through all 4 wings & view all 25 memories together";
  } else if (chapter === "carride") {
    audio.setMood("carride");
    carRide.reset();
    controls.camYaw = 0;
    controls.setTouchVisible(false);
    elChapter.textContent = "The Night Drive";
    elChapterSub.textContent = "Heading to the Starlight Festival";
    elProgressPill.classList.add("hidden");
    elTwirlBtn.classList.add("hidden");
    elObjective.textContent = "Enjoy the drive together — drag to look around";
    elRideHud.classList.remove("hidden");
    elRideTitle.textContent = "Scenic Drive to the Festival";
    elRideSub.textContent = "Drag to look around · Switch camera anytime";
    elRideAction.classList.add("hidden");
    elRideCam.classList.remove("hidden");
    elRideExit.textContent = "Arrive Now →";
  } else if (chapter === "festival") {
    audio.setMood("festival");
    festival.scene.add(coupleGroup);
    playerPos.copy(opts.spawnAtTea ? festival.teaSpot : festival.spawnPos);
    playerHeading = Math.PI;
    controls.camYaw = 0; // Look straight forward into the glowing festival plaza!
    controls.camPitch = 0.2;
    controls.camDist = 6.2;
    controls.setTouchVisible(true);
    elChapter.textContent = "Starlight Festival";
    elChapterSub.textContent = "Rides, Lantern Lake & Tea Stall";
    elProgressPill.classList.remove("hidden");
    elTwirlBtn.classList.remove("hidden");
    elProgressText.textContent = `${festival.getRidesVisited()} / 4 rides`;
    elObjective.textContent = "Explore rides together, then follow the fireflies to the Tea Stall";
    if (opts.spawnAtTea) {
      setTimeout(() => beginTeaStallSequence(), 500);
    }
  }
}

// --- Photo Viewer Lightbox ---
function openPhoto(id) {
  currentPhotoId = id;
  const photo = GAME_CONFIG.photos.find((p) => p.id === id);
  if (!photo) return;
  const img = document.getElementById("photo-img");
  img.src = museum.photoDataUrls.get(id) || "";
  img.classList.remove("zoomed");
  document.getElementById("photo-date").textContent = photo.date;
  document.getElementById("photo-location").textContent = photo.location;
  document.getElementById("photo-title").textContent = photo.title;
  document.getElementById("photo-caption").textContent = photo.caption;

  const count = museum.markVisited(id);
  elProgressText.textContent = `${count} / ${GAME_CONFIG.photos.length}`;
  audio.playChime();
  openModal("photo-modal");

  if (count === 3) {
    elSceneCta.textContent = "Ready for the Car Ride to the Festival →";
    elSceneCta.classList.remove("hidden");
    showToast("You can keep viewing every photo or take the car anytime! ♥");
  }
  if (count === GAME_CONFIG.photos.length) {
    showToast("Every memory visited! Head to the South Exit for our drive ✨", 3800);
  }
}

document.getElementById("btn-photo-prev").addEventListener("click", () => {
  const prev = currentPhotoId <= 1 ? GAME_CONFIG.photos.length : currentPhotoId - 1;
  openPhoto(prev);
});
document.getElementById("btn-photo-next").addEventListener("click", () => {
  const next = currentPhotoId >= GAME_CONFIG.photos.length ? 1 : currentPhotoId + 1;
  openPhoto(next);
});
document.getElementById("btn-photo-zoom").addEventListener("click", () => {
  document.getElementById("photo-img").classList.toggle("zoomed");
});
document.getElementById("photo-img").addEventListener("click", (e) => {
  e.target.classList.toggle("zoomed");
});

elSceneCta.addEventListener("click", () => {
  if (currentChapter === "museum") {
    fadeTo(() => enterChapter("carride"));
  } else if (currentChapter === "festival") {
    playerPos.copy(festival.teaSpot);
    beginTeaStallSequence();
  }
});

// --- Guestbook ---
document.getElementById("btn-guestbook-save").addEventListener("click", () => {
  const val = document.getElementById("guestbook-input").value.trim();
  const saved = document.getElementById("guestbook-saved");
  if (!val) return;
  saved.textContent = `Saved: “${val}” — sealed for 2027 ♥`;
  saved.classList.remove("hidden");
  audio.playChime();
});

// --- Couple Photo Booth (Real Rendered Polaroid Keepsake!) ---
let boothFilter = "warm";
const boothCanvas = document.getElementById("booth-canvas");
const bCtx = boothCanvas.getContext("2d");

function renderBoothPolaroid(showHearts = false) {
  const w = boothCanvas.width;
  const h = boothCanvas.height;
  bCtx.fillStyle = "#faf4e9";
  bCtx.fillRect(0, 0, w, h);

  // Inner photo frame gradient matching chosen filter
  const presets = {
    warm: ["#3c222e", "#b86b5e", "#f7d49c"],
    polaroid: ["#322038", "#c47c94", "#f8dce4"],
    golden: ["#2b211a", "#c78e44", "#ffe8a8"],
    mono: ["#181a20", "#555a66", "#d8dce4"],
  };
  const [c1, c2, c3] = presets[boothFilter] || presets.warm;
  const g = bCtx.createLinearGradient(0, 44, w, 540);
  g.addColorStop(0, c1);
  g.addColorStop(0.58, c2);
  g.addColorStop(1, c3);
  bCtx.fillStyle = g;
  bCtx.fillRect(36, 40, w - 72, 520);

  // Bokeh fairy lights behind couple
  for (let i = 0; i < 28; i++) {
    const bx = 55 + ((i * 73) % (w - 110));
    const by = 70 + ((i * 97) % 290);
    const r = 10 + (i % 4) * 7;
    bCtx.fillStyle = boothFilter === "mono" ? "rgba(255,255,255,0.2)" : "rgba(255,235,180,0.32)";
    bCtx.beginPath();
    bCtx.arc(bx, by, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Stylized warm couple portrait silhouette inside booth
  bCtx.save();
  bCtx.translate(w / 2, 545);
  // Him
  bCtx.fillStyle = boothFilter === "mono" ? "#1e2026" : "#253140";
  bCtx.beginPath();
  bCtx.roundRect(-130, -230, 128, 236, 44);
  bCtx.fill();
  bCtx.fillStyle = boothFilter === "mono" ? "#b8bcc4" : GAME_CONFIG.couple.him.skinTone;
  bCtx.beginPath();
  bCtx.arc(-62, -280, 56, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.fillStyle = boothFilter === "mono" ? "#1a1c20" : GAME_CONFIG.couple.him.hairColor;
  bCtx.beginPath();
  bCtx.arc(-62, -296, 56, Math.PI, 0);
  bCtx.fill();

  // Her leaning close
  bCtx.fillStyle = boothFilter === "mono" ? "#3c3e45" : GAME_CONFIG.couple.her.topColor;
  bCtx.beginPath();
  bCtx.roundRect(0, -206, 120, 212, 42);
  bCtx.fill();
  bCtx.fillStyle = boothFilter === "mono" ? "#262830" : GAME_CONFIG.couple.her.hairColor;
  bCtx.beginPath();
  bCtx.ellipse(58, -220, 62, 86, 0.08, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.fillStyle = boothFilter === "mono" ? "#c8ccd2" : GAME_CONFIG.couple.her.skinTone;
  bCtx.beginPath();
  bCtx.arc(54, -252, 50, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.fillStyle = boothFilter === "mono" ? "#262830" : GAME_CONFIG.couple.her.hairColor;
  bCtx.beginPath();
  bCtx.arc(56, -264, 52, Math.PI, 0);
  bCtx.fill();

  // Cute tiny smiles & eyes
  bCtx.fillStyle = "#1c1412";
  bCtx.beginPath();
  bCtx.arc(-78, -284, 5, 0, Math.PI * 2);
  bCtx.arc(-44, -284, 5, 0, Math.PI * 2);
  bCtx.arc(38, -256, 4.5, 0, Math.PI * 2);
  bCtx.arc(70, -256, 4.5, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.strokeStyle = "#8a4242";
  bCtx.lineWidth = 3.5;
  bCtx.beginPath();
  bCtx.arc(-61, -266, 14, 0.2, Math.PI - 0.2);
  bCtx.stroke();
  bCtx.beginPath();
  bCtx.arc(54, -239, 13, 0.2, Math.PI - 0.2);
  bCtx.stroke();
  bCtx.restore();

  if (showHearts) {
    bCtx.fillStyle = boothFilter === "mono" ? "#f0f0f0" : "#ff8fa3";
    bCtx.font = "36px serif";
    bCtx.textAlign = "center";
    bCtx.fillText("♥", w / 2, 165);
  }

  // Polaroid bottom handwriting caption
  bCtx.fillStyle = "#2b2420";
  bCtx.font = "italic 600 28px Georgia, serif";
  bCtx.textAlign = "center";
  bCtx.fillText(`${GAME_CONFIG.couple.him.name} & ${GAME_CONFIG.couple.her.name}`, w / 2, 622);
  bCtx.fillStyle = "#7a685c";
  bCtx.font = "500 18px -apple-system, sans-serif";
  bCtx.fillText(`Starlight Festival · New Year's ${GAME_CONFIG.year}`, w / 2, 662);
}

document.querySelectorAll("#booth-filters .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#booth-filters .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    boothFilter = chip.dataset.filter;
    renderBoothPolaroid(true);
  });
});

document.getElementById("btn-booth-snap").addEventListener("click", () => {
  const cd = document.getElementById("booth-countdown");
  const dlBtn = document.getElementById("btn-booth-download");
  cd.classList.remove("hidden");
  let n = 3;
  cd.textContent = n;
  const step = () => {
    n--;
    if (n > 0) {
      cd.textContent = n;
      setTimeout(step, 650);
    } else {
      cd.classList.add("hidden");
      audio.playShutter();
      elFlash.classList.add("flash");
      setTimeout(() => elFlash.classList.remove("flash"), 260);
      renderBoothPolaroid(true);
      dlBtn.classList.remove("hidden");
      showToast("Captured! Save your Polaroid keepsake ♥");
    }
  };
  setTimeout(step, 650);
});

document.getElementById("btn-booth-download").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = `our-festival-polaroid-${GAME_CONFIG.year}.png`;
  a.href = boothCanvas.toDataURL("image/png");
  a.click();
});

// --- Festival Ride Controls ---
function startRide(ride) {
  activeRide = ride;
  leanCloser = false;
  festival.markRideVisited(ride);
  elProgressText.textContent = `${festival.getRidesVisited()} / 4 rides`;
  controls.setTouchVisible(ride === "swan");
  elRideHud.classList.remove("hidden");
  elRideExit.textContent = "Exit Ride";
  elRideCam.classList.add("hidden");
  elRideAction.classList.add("hidden");
  coupleGroup.visible = false;

  if (ride === "ferris") {
    elRideTitle.textContent = "Grand Ferris Wheel";
    elRideSub.textContent = "Drag to enjoy the 360° city & festival lights";
    elRideAction.textContent = "Lean Closer ♥";
    elRideAction.classList.remove("hidden");
    showToast("Rising above the festival lights together…");
  } else if (ride === "coaster") {
    elRideTitle.textContent = "Starlight Roller Coaster";
    elRideSub.textContent = "Hold on tight — front-row night view!";
    showToast("Here we go! Hands up! ✨");
  } else if (ride === "swan") {
    elRideTitle.textContent = "Cupid Swan Boat";
    elRideSub.textContent = "Steer with WASD / Arrows or Joystick · Collect glowing hearts";
    showToast("Steer gently around the lantern lagoon ♥");
  }
}

function exitRide() {
  if (currentChapter === "carride") {
    fadeTo(() => enterChapter("festival"));
    return;
  }
  activeRide = null;
  coupleGroup.visible = true;
  elRideHud.classList.add("hidden");
  controls.setTouchVisible(true);
  if (festival.getRidesVisited() >= 1 && !festival.isFinaleActive()) {
    elSceneCta.textContent = "Head to the Tea Stall for Midnight →";
    elSceneCta.classList.remove("hidden");
  }
}

elRideExit.addEventListener("click", exitRide);
elRideCam.addEventListener("click", () => {
  if (currentChapter === "carride") {
    showToast(`Camera: ${carRide.cycleCam()}`, 1600);
  }
});
elRideAction.addEventListener("click", () => {
  leanCloser = !leanCloser;
  elRideAction.textContent = leanCloser ? "Sitting Back" : "Lean Closer ♥";
  showToast(leanCloser ? "She rests her head on your shoulder ♥" : "Watching the twinkling skyline");
});

// --- Tea Stall Finale & Synchronized Fireworks ---
function beginTeaStallSequence() {
  if (dialogueActive || finaleShown) return;
  teaMode = true;
  dialogueActive = true;
  speechIndex = 0;
  elInteract.classList.add("hidden");
  elSceneCta.classList.add("hidden");
  controls.setTouchVisible(false);
  elChapter.textContent = "The Tea Stall";
  elChapterSub.textContent = "Midnight Toast & Fireworks";
  elObjective.textContent = "Share warm tea together as the new year begins";

  // Position couple warmly facing each other & the lakeside sky
  playerPos.copy(festival.teaSpot);
  coupleGroup.position.copy(playerPos);
  coupleGroup.rotation.y = 0;
  herChar.root.position.set(0.55, 0, 0);
  herChar.root.rotation.y = -0.35;
  himChar.root.position.set(-0.55, 0, 0);
  himChar.root.rotation.y = 0.35;
  herChar.setTeaVisible(true);
  himChar.setTeaVisible(true);

  audio.setMood("teastall");
  audio.playTeaClink();

  elDialogue.classList.remove("hidden");
  elDialogueSpeaker.textContent = GAME_CONFIG.couple.him.name;
  showSpeechLine();
}

function showSpeechLine() {
  const line = GAME_CONFIG.newYearSpeech[speechIndex];
  // Sync lakeside countdown clock cleanly with dialogue beats!
  const clockTimes = ["11:59:57", "11:59:58", "11:59:59", "12:00:00 ✨"];
  festival.setClock(clockTimes[Math.min(speechIndex, clockTimes.length - 1)], speechIndex >= 3 ? "HAPPY NEW YEAR 2027" : "COUNTDOWN TO 2027");
  clearInterval(typeTimer);
  elDialogueText.textContent = "";
  let i = 0;
  typeTimer = setInterval(() => {
    elDialogueText.textContent += line[i] || "";
    i++;
    if (i >= line.length) {
      clearInterval(typeTimer);
      // Trigger GRAND FIREWORKS the instant the New Year speech hits!
      if (speechIndex >= GAME_CONFIG.newYearSpeech.length - 2 && !festival.isFinaleActive()) {
        festival.setClock("2027", "TUSHAR ♥ SUFIYA");
        audio.playCelebrationSwell();
        festival.startFireworksFinale((intensity) => audio.playFireworkBurst(intensity));
        elFwHint.classList.remove("hidden");
      }
    }
  }, 28);
  elDialogueNext.textContent =
    speechIndex === GAME_CONFIG.newYearSpeech.length - 1 ? "Watch the Fireworks ✨" : "Continue";
}

elDialogueNext.addEventListener("click", () => {
  if (speechIndex < GAME_CONFIG.newYearSpeech.length - 1) {
    speechIndex++;
    showSpeechLine();
  } else {
    elDialogue.classList.add("hidden");
    dialogueActive = false;
    finaleShown = true;
    if (!festival.isFinaleActive()) {
      audio.playCelebrationSwell();
      festival.startFireworksFinale((intensity) => audio.playFireworkBurst(intensity));
    }
    elFwHint.classList.remove("hidden");
    elFinaleBanner.classList.remove("hidden");
    herChar.root.rotation.y = Math.PI * 0.92;
    himChar.root.rotation.y = -Math.PI * 0.92;
  }
});

document.getElementById("btn-finale-explore").addEventListener("click", () => {
  elFinaleBanner.classList.add("hidden");
  teaMode = false;
  herChar.setTeaVisible(false);
  himChar.setTeaVisible(false);
  herChar.root.position.set(0.38, 0, 0);
  himChar.root.position.set(-0.38, 0, 0.08);
  herChar.root.rotation.y = 0;
  himChar.root.rotation.y = 0;
  playerHeading = Math.PI;
  controls.camYaw = 0;
  controls.camPitch = 0.08;
  controls.camDist = 6.0;
  controls.setTouchVisible(true);
  elObjective.textContent = "Happy New Year 2027 · Keep watching or explore freely!";
  showToast("Tap anywhere in the sky to launch fireworks! ✨");
});

document.getElementById("btn-finale-replay").addEventListener("click", () => {
  finaleShown = false;
  fadeTo(() => enterChapter("museum"));
});

// --- Dispatch Interaction ---
function triggerInteract(item) {
  if (item.type === "photo") {
    openPhoto(item.id);
  } else if (item.type === "guestbook") {
    openModal("guestbook-modal");
  } else if (item.type === "museum_exit") {
    fadeTo(() => enterChapter("carride"));
  } else if (item.type === "ferris") {
    startRide("ferris");
  } else if (item.type === "coaster") {
    startRide("coaster");
  } else if (item.type === "swan") {
    startRide("swan");
  } else if (item.type === "booth") {
    festival.markRideVisited("booth");
    elProgressText.textContent = `${festival.getRidesVisited()} / 4 rides`;
    renderBoothPolaroid(false);
    document.getElementById("btn-booth-download").classList.add("hidden");
    openModal("booth-modal");
  } else if (item.type === "teastall") {
    beginTeaStallSequence();
  }
}

// --- Top Bar Buttons & Menu ---
document.getElementById("btn-audio").addEventListener("click", (e) => {
  audio.init();
  const muted = audio.toggleMute();
  e.currentTarget.classList.toggle("muted", muted);
  e.currentTarget.textContent = muted ? "♪̸" : "♪";
});
document.getElementById("btn-chapters").addEventListener("click", () => openModal("menu-modal"));
document.getElementById("volume-slider").addEventListener("input", (e) => {
  audio.setVolume(Number(e.target.value) / 100);
});
document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.jump;
    closeModal("menu-modal");
    if (target === "teastall") {
      fadeTo(() => enterChapter("festival", { spawnAtTea: true }));
    } else {
      fadeTo(() => enterChapter(target));
    }
  });
});

// --- Start Button ---
document.getElementById("btn-start").addEventListener("click", () => {
  audio.init();
  audio.playChime();
  started = true;
  elTitle.classList.remove("visible");
  elHud.classList.remove("hidden");
  enterChapter("museum");
});

// --- Main Loop ---
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  // Gentle title background showcase orbiting the museum rotunda
  if (!started) {
    museum.update(dt, elapsed);
    const a = elapsed * 0.14;
    camera.position.set(Math.sin(a) * 6.8, 3.0, Math.cos(a) * 6.8);
    camera.lookAt(0, 1.85, -3);
    herChar.update(dt, 0, "walk", elapsed);
    himChar.update(dt, 0, "walk", elapsed);
    renderer.render(museum.scene, camera);
    return;
  }

  if (currentChapter === "carride") {
    const res = carRide.update(dt, elapsed, camera, controls.camYaw);
    if (res.arrived && !transitioning) {
      fadeTo(() => enterChapter("festival"));
    }
    renderer.render(carRide.scene, camera);
    return;
  }

  const activeScene = currentChapter === "museum" ? museum.scene : festival.scene;
  if (currentChapter === "museum") museum.update(dt, elapsed);
  else festival.update(dt, elapsed, activeRide);

  // --- Camera & Movement for Rides / Tea Finale / Walking ---
  if (currentChapter === "festival" && activeRide === "ferris") {
    const gPos = festival.getFerrisGondolaWorldPos();
    const viewPos = gPos.clone().add(new THREE.Vector3(0, leanCloser ? -0.35 : -0.15, 0));
    camera.position.lerp(viewPos, 0.12);
    const lookDist = 28;
    const lx = camera.position.x + Math.sin(controls.camYaw) * Math.cos(controls.camPitch) * lookDist;
    const ly = camera.position.y + Math.sin(controls.camPitch) * lookDist * 0.65 - 2;
    const lz = camera.position.z + Math.cos(controls.camYaw) * Math.cos(controls.camPitch) * lookDist;
    camera.lookAt(lx, ly, lz);
    elInteract.classList.add("hidden");
  } else if (currentChapter === "festival" && activeRide === "coaster") {
    const pose = festival.getCoasterPose();
    camera.position.copy(pose.pos).add(new THREE.Vector3(0, 1.65, 0));
    camera.lookAt(pose.look.x, pose.look.y + 1.2, pose.look.z);
    elInteract.classList.add("hidden");
  } else if (currentChapter === "festival" && activeRide === "swan") {
    const inp = controls.sample();
    const res = festival.steerSwanBoat(inp, dt);
    if (res.justCollected) {
      audio.playChime();
      showToast(`Collected heart lantern ${res.boatHearts} / ${res.total} ♥`, 1800);
    }
    const pose = festival.getSwanBoatPose();
    const back = new THREE.Vector3(-Math.sin(pose.angle) * 6.5, 3.6, -Math.cos(pose.angle) * 6.5);
    camera.position.lerp(pose.pos.clone().add(back), 0.1);
    camera.lookAt(pose.pos.x, pose.pos.y + 0.8, pose.pos.z);
    elInteract.classList.add("hidden");
  } else if (teaMode) {
    herChar.update(dt, 0, "tea", elapsed);
    himChar.update(dt, 0, "tea", elapsed);
    // Cinematic warm framing looking past the couple toward the steaming tea stall & fireworks sky
    const targetCam = festival.isFinaleActive()
      ? new THREE.Vector3(0, 2.35, -19.2)
      : new THREE.Vector3(0.45, 2.05, -21.2);
    camera.position.lerp(targetCam, 0.045);
    const targetLook = festival.isFinaleActive()
      ? new THREE.Vector3(0, 12.0, -48)
      : new THREE.Vector3(0, 1.55, -28.0);
    camera.lookAt(targetLook);
  } else {
    // Manual third-person walking holding hands!
    const inp = modalOpen ? { x: 0, y: 0, mag: 0, sprint: false } : controls.sample();
    const speed = inp.sprint ? 6.8 : 4.25;
    if (inp.mag > 0.05) {
      const forward = new THREE.Vector3(-Math.sin(controls.camYaw), 0, -Math.cos(controls.camYaw));
      const right = new THREE.Vector3(Math.cos(controls.camYaw), 0, -Math.sin(controls.camYaw));
      const moveDir = new THREE.Vector3()
        .addScaledVector(forward, -inp.y)
        .addScaledVector(right, inp.x)
        .normalize();

      playerPos.addScaledVector(moveDir, speed * inp.mag * dt);
      const desiredHeading = Math.atan2(moveDir.x, moveDir.z);
      let diff = desiredHeading - playerHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerHeading += diff * Math.min(1, dt * 10);

      stepAccum += dt * (inp.sprint ? 1.5 : 1);
      if (stepAccum > 0.42) {
        stepAccum = 0;
        audio.playFootstep(currentChapter === "museum" ? "marble" : "cobble");
      }
    }

    if (currentChapter === "museum") {
      museum.clampToWalkable(playerPos);
      const wing = museum.getWingName(playerPos);
      elChapterSub.textContent = wing.sub;
    } else {
      festival.clampToWalkable(playerPos);
    }

    coupleGroup.position.copy(playerPos);
    if (twirlTimer > 0) {
      twirlTimer = Math.max(0, twirlTimer - dt);
      coupleGroup.rotation.y = playerHeading;
      herChar.root.rotation.y = twirlTimer * Math.PI * 2.5;
      himChar.root.rotation.y = -0.25;
      herChar.update(dt, 0, "twirl", elapsed);
      himChar.update(dt, 0, "walk", elapsed);
    } else {
      herChar.root.rotation.y = 0;
      himChar.root.rotation.y = 0;
      coupleGroup.rotation.y = playerHeading;
      herChar.update(dt, inp.mag * (inp.sprint ? 1.2 : 1), "walk", elapsed);
      himChar.update(dt, inp.mag * (inp.sprint ? 1.2 : 1), "walk", elapsed);
    }

    // Smooth camera orbit follow
    const camOffset = new THREE.Vector3(
      Math.sin(controls.camYaw) * Math.cos(controls.camPitch) * controls.camDist,
      Math.sin(controls.camPitch) * controls.camDist + 1.45,
      Math.cos(controls.camYaw) * Math.cos(controls.camPitch) * controls.camDist
    );
    const desiredCam = playerPos.clone().add(camOffset);
    // Keep camera inside museum ceiling
    if (currentChapter === "museum") {
      desiredCam.y = Math.min(desiredCam.y, 4.95);
    }
    camera.position.lerp(desiredCam, 0.14);
    camera.lookAt(playerPos.x, playerPos.y + 1.45, playerPos.z);

    // Contextual interact prompt
    let near =
      currentChapter === "museum"
        ? museum.findNearestInteractable(playerPos)
        : festival.findNearestInteractable(playerPos);
    if (near && near.type === "teastall" && finaleShown) {
      near = null;
    }
    currentInteractable = near;
    if (near && !modalOpen) {
      elInteract.classList.remove("hidden");
      elInteractLabel.textContent = near.label;
      if (controls.isTouch) controls.touchInteractBtn.classList.remove("hidden");
    } else {
      elInteract.classList.add("hidden");
      controls.touchInteractBtn.classList.add("hidden");
    }
  }

  renderer.render(activeScene, camera);
}

animate();
