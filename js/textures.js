// ============================================================
//  PROCEDURAL PBR TEXTURES & 24 ILLUSTRATED PLACEHOLDER PHOTOS
//  Creates rich marble, wood parquet, plaster, wet asphalt,
//  cobblestone, chalkboards, signage, glow sprites, and art.
// ============================================================

import * as THREE from "../vendor/three.module.min.js";

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function createMarbleTexture(repeatX = 6, repeatY = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const rng = seededRandom(17);

  ctx.fillStyle = "#ece6dc";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile base variation
  const tileSize = 128;
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      const shade = 228 + Math.floor(rng() * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);

      // Soft organic veining per tile
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx * tileSize, ty * tileSize, tileSize, tileSize);
      ctx.clip();
      for (let v = 0; v < 4; v++) {
        ctx.strokeStyle = `rgba(155, 145, 130, ${0.09 + rng() * 0.14})`;
        ctx.lineWidth = 0.8 + rng() * 2.2;
        ctx.beginPath();
        let x = tx * tileSize + rng() * tileSize;
        let y = ty * tileSize;
        ctx.moveTo(x, y);
        for (let step = 0; step < 6; step++) {
          x += (rng() - 0.5) * 44;
          y += tileSize / 5;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Grout line
      ctx.strokeStyle = "rgba(150, 142, 130, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(tx * tileSize, ty * tileSize, tileSize, tileSize);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createParquetTexture(repeatX = 5, repeatY = 5) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const rng = seededRandom(42);
  ctx.fillStyle = "#8a6642";
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const plankW = 128;
  for (let row = 0; row < 512 / plankH; row++) {
    const offset = (row % 2) * (plankW / 2);
    for (let col = -1; col < 512 / plankW + 1; col++) {
      const x = col * plankW + offset;
      const y = row * plankH;
      const r = 132 + Math.floor(rng() * 34);
      const g = 92 + Math.floor(rng() * 24);
      const b = 56 + Math.floor(rng() * 18);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, plankW - 1, plankH - 1);

      // Wood grain streaks
      ctx.fillStyle = `rgba(60, 35, 18, ${0.06 + rng() * 0.1})`;
      for (let s = 0; s < 5; s++) {
        ctx.fillRect(x, y + rng() * plankH, plankW, 1 + rng() * 1.5);
      }
      ctx.strokeStyle = "rgba(42, 26, 14, 0.32)";
      ctx.strokeRect(x, y, plankW, plankH);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlasterTexture(baseHex = "#efe9de") {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d");
  const rng = seededRandom(baseHex.length * 91 + baseHex.charCodeAt(1));
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 450; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const rad = 4 + rng() * 18;
    const light = rng() > 0.5;
    ctx.fillStyle = light ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.028)";
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCobbleTexture(repeatX = 12, repeatY = 12) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const rng = seededRandom(101);
  ctx.fillStyle = "#262328";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 10;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const shade = 52 + Math.floor(rng() * 28);
      const warm = Math.floor(rng() * 12);
      ctx.fillStyle = `rgb(${shade + warm},${shade + Math.floor(warm * 0.6)},${shade + 4})`;
      const x = k * cw + off + 2;
      const y = r * rh + 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cw - 4, rh - 4, 6);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltTexture(repeatX = 1, repeatY = 20) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const rng = seededRandom(77);
  ctx.fillStyle = "#1c1f26";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const v = 22 + Math.floor(rng() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(rng() * 512, rng() * 512, 2, 2);
  }
  // Outer edge white lines
  ctx.fillStyle = "rgba(230,226,216,0.72)";
  ctx.fillRect(28, 0, 8, 512);
  ctx.fillRect(476, 0, 8, 512);
  // Center dashed warm-yellow line
  ctx.fillStyle = "rgba(240,198,108,0.85)";
  for (let y = 0; y < 512; y += 128) {
    ctx.fillRect(250, y + 16, 12, 68);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSpriteTexture(inner = "rgba(255,244,210,1)", outer = "rgba(255,200,120,0)") {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, inner.replace(",1)", ",0.55)"));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createSignTexture(title, subtitle = "", bg = "#1c1e26", fg = "#f3d8a0") {
  const c = makeCanvas(512, 192);
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 488, 168);
  ctx.fillStyle = fg;
  ctx.font = "600 40px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, subtitle ? 76 : 98);
  if (subtitle) {
    ctx.fillStyle = "rgba(248,242,231,0.78)";
    ctx.font = "500 22px -apple-system, sans-serif";
    ctx.fillText(subtitle, 256, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createChalkboardTexture() {
  const c = makeCanvas(512, 320);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1a201d";
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = "#8a623c";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 306);

  ctx.fillStyle = "#f2dfb3";
  ctx.font = "italic 600 38px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("~ Midnight Chai Stall ~", 256, 62);

  ctx.fillStyle = "rgba(245,240,228,0.88)";
  ctx.font = "22px -apple-system, sans-serif";
  ctx.textAlign = "left";
  const items = [
    ["Masala Chai", "Warm & Spiced"],
    ["Ginger Honey Tea", "Cozy Classic"],
    ["Cardamom Latte", "Sweet Cream"],
    ["New Year Special", "Free with Love ♥"],
  ];
  items.forEach(([name, note], i) => {
    const y = 122 + i * 44;
    ctx.fillText(name, 48, y);
    ctx.fillStyle = "#e4be7a";
    ctx.textAlign = "right";
    ctx.fillText(note, 464, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(245,240,228,0.88)";
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Illustrated Romantic Placeholder Artworks ----------
export function createArtworkCanvas(photo) {
  const w = 640;
  const h = 480;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");
  const [dark, mid, light] = photo.palette || ["#1c2434", "#c88a58", "#f6e5c8"];
  const rng = seededRandom(photo.id * 313 + 7);

  // Painterly sky/background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, dark);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, light);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft warm glow orb
  const gx = w * (0.28 + rng() * 0.44);
  const gy = h * (0.24 + rng() * 0.34);
  const orb = ctx.createRadialGradient(gx, gy, 10, gx, gy, 240);
  orb.addColorStop(0, "rgba(255,246,220,0.68)");
  orb.addColorStop(0.45, "rgba(255,212,150,0.22)");
  orb.addColorStop(1, "rgba(255,212,150,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Subtle art motif per photo
  ctx.save();
  switch (photo.art) {
    case "coffee":
    case "morning":
      ctx.fillStyle = "rgba(32,20,16,0.55)";
      ctx.fillRect(0, 340, w, 140);
      // Two warm cups with steam
      for (const cx of [250, 390]) {
        ctx.fillStyle = "#f5ebdc";
        ctx.beginPath();
        ctx.roundRect(cx - 40, 285, 80, 74, [8, 8, 22, 22]);
        ctx.fill();
        ctx.strokeStyle = "#f5ebdc";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx + 42, 320, 18, -1.2, 1.2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,248,232,0.55)";
        ctx.lineWidth = 4;
        for (let s = -1; s <= 1; s++) {
          ctx.beginPath();
          ctx.moveTo(cx + s * 16, 272);
          ctx.bezierCurveTo(cx + s * 16 - 12, 240, cx + s * 16 + 12, 210, cx + s * 16, 180);
          ctx.stroke();
        }
      }
      break;
    case "rain":
      // Umbrella & glowing bokeh rain streaks
      for (let i = 0; i < 90; i++) {
        const rx = rng() * w;
        const ry = rng() * h;
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 24);
        ctx.stroke();
      }
      drawCoupleSilhouette(ctx, 320, 420, 1.0);
      ctx.fillStyle = "#261d2b";
      ctx.beginPath();
      ctx.arc(320, 225, 118, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case "stars":
    case "moonwindow":
    case "lanterns":
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(255,246,214,${0.3 + rng() * 0.7})`;
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * 320, 1 + rng() * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (photo.art === "lanterns") {
        for (let i = 0; i < 16; i++) {
          const lx = 40 + rng() * 560;
          const ly = 50 + rng() * 260;
          ctx.fillStyle = "rgba(255,212,112,0.85)";
          ctx.beginPath();
          ctx.roundRect(lx - 10, ly - 13, 20, 26, 6);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "#fff1c7";
        ctx.beginPath();
        ctx.arc(465, 115, 42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(10,14,24,0.65)";
      ctx.fillRect(0, 360, w, 120);
      drawCoupleSilhouette(ctx, 320, 415, 0.92);
      break;
    case "beach":
    case "pier":
      // Sun reflection & gentle waves
      ctx.fillStyle = "#ffe8b8";
      ctx.beginPath();
      ctx.arc(320, 250, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(20,40,62,0.58)";
      ctx.fillRect(0, 285, w, 195);
      for (let y = 296; y < 440; y += 14) {
        ctx.fillStyle = "rgba(255,222,158,0.42)";
        const rw = 120 - (y - 296) * 0.4;
        ctx.fillRect(320 - rw / 2 + (rng() - 0.5) * 18, y, rw, 5);
      }
      drawCoupleSilhouette(ctx, 320, 430, 0.95);
      break;
    case "mountains":
    case "horizon":
    case "meadow":
      ctx.fillStyle = "rgba(24,32,36,0.52)";
      ctx.beginPath();
      ctx.moveTo(0, 360);
      ctx.lineTo(140, 210);
      ctx.lineTo(290, 310);
      ctx.lineTo(440, 185);
      ctx.lineTo(640, 340);
      ctx.lineTo(640, 480);
      ctx.lineTo(0, 480);
      ctx.closePath();
      ctx.fill();
      drawCoupleSilhouette(ctx, 320, 430, 0.88);
      break;
    case "fireworks":
      for (let b = 0; b < 5; b++) {
        const bx = 110 + b * 108;
        const by = 110 + (b % 2) * 58;
        const col = ["#ffe18c", "#ff9da8", "#ffd4a3", "#a8d8ff", "#fff0be"][b];
        for (let a = 0; a < 24; a++) {
          const ang = (a / 24) * Math.PI * 2;
          const len = 36 + rng() * 34;
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(12,15,24,0.68)";
      ctx.fillRect(0, 355, w, 125);
      drawCoupleSilhouette(ctx, 320, 425, 0.95);
      break;
    case "polaroids":
      for (let p = 0; p < 3; p++) {
        ctx.save();
        ctx.translate(185 + p * 135, 235 + (p === 1 ? -18 : 12));
        ctx.rotate((p - 1) * 0.14);
        ctx.fillStyle = "#faf3e8";
        ctx.fillRect(-62, -74, 124, 152);
        ctx.fillStyle = [dark, mid, "#8a6875"][p];
        ctx.fillRect(-52, -64, 104, 104);
        ctx.fillStyle = "rgba(255,232,190,0.65)";
        ctx.beginPath();
        ctx.arc(0, -12, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    default:
      // Warm soft bokeh lights + couple silhouette
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = `rgba(255,236,196,${0.12 + rng() * 0.3})`;
        ctx.beginPath();
        ctx.arc(rng() * w, rng() * 320, 6 + rng() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(16,14,20,0.48)";
      ctx.fillRect(0, 355, w, 125);
      drawCoupleSilhouette(ctx, 320, 428, 0.98);
      break;
  }
  ctx.restore();

  // Soft gallery vignette & subtle film grain feel
  const vig = ctx.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, 410);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Subtle cream matte watermark indicating placeholder slot
  ctx.fillStyle = "rgba(255,248,236,0.9)";
  ctx.font = "italic 600 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(photo.title, w / 2, h - 42);
  ctx.fillStyle = "rgba(255,235,196,0.68)";
  ctx.font = "500 13px -apple-system, sans-serif";
  ctx.fillText(`${photo.date}  ·  ${photo.location}  (Your photo goes here)`, w / 2, h - 18);

  return c;
}

function drawCoupleSilhouette(ctx, cx, groundY, scale = 1) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(18,14,20,0.88)";

  // Him (left)
  ctx.beginPath();
  ctx.arc(-28, -118, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-50, -98, 44, 102, 16);
  ctx.fill();

  // Her (right, slightly shorter, leaning close)
  ctx.beginPath();
  ctx.arc(22, -106, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -88);
  ctx.quadraticCurveTo(22, -96, 40, -88);
  ctx.lineTo(48, 4);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();

  // Holding hands heart glow
  ctx.fillStyle = "rgba(255,204,158,0.55)";
  ctx.beginPath();
  ctx.arc(-2, -46, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createPhotoTexture(photo, onRealLoaded) {
  const artCanvas = createArtworkCanvas(photo);
  const fallbackTex = new THREE.CanvasTexture(artCanvas);
  fallbackTex.colorSpace = THREE.SRGBColorSpace;
  const fallbackDataUrl = artCanvas.toDataURL("image/jpeg", 0.9);

  if (photo.useFile && photo.src) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      // Draw onto a capped canvas so EXIF orientation is guaranteed upright
      // AND GPU memory stays silky smooth on phones & laptops!
      const natW = img.naturalWidth || img.width || 800;
      const natH = img.naturalHeight || img.height || 800;
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      const cw = Math.max(1, Math.round(natW * scale));
      const ch = Math.max(1, Math.round(natH * scale));
      const canvas = makeCanvas(cw, ch);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#f6efe2";
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      if (onRealLoaded) onRealLoaded(tex, photo.src, natW / natH);
    };
    img.onerror = () => {
      // Keep graceful illustrated placeholder if file not found
    };
    img.src = photo.src;
  }
  return { texture: fallbackTex, dataUrl: fallbackDataUrl };
}
