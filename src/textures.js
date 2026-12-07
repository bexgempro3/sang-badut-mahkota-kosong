/**
 * Init-time procedural texture pre-bakers (offscreen <canvas> patterns & sprites).
 * Zero allocations happen during window.render(t).
 */

import { mulberry32 } from "./math.js";
import { PALETTE, STAGE_W, STAGE_H } from "./palette.js";

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function bakeGlassGrain() {
  const size = 256;
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = mulberry32(13471);

  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);

  // Subtle hand-blown cathedral glass striations
  for (let i = 0; i < 48; i++) {
    const y = rng() * size;
    const h = 4 + rng() * 14;
    const bright = rng() > 0.5;
    const grad = g.createLinearGradient(0, y, size, y + (rng() - 0.5) * 24);
    grad.addColorStop(0, "rgba(128,128,128,0)");
    grad.addColorStop(0.5, bright ? "rgba(255,250,235,0.22)" : "rgba(18,22,38,0.22)");
    grad.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = grad;
    g.fillRect(0, y, size, h);
  }

  // Mottled antique glass blotches
  for (let i = 0; i < 90; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 8 + rng() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const hi = rng() > 0.45;
    gr.addColorStop(0, hi ? "rgba(255,255,245,0.16)" : "rgba(15,18,32,0.18)");
    gr.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Tiny blown-glass seed bubbles
  for (let i = 0; i < 110; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.8 + rng() * 2.2;
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
  }
  return c;
}

function bakeParchmentGrain() {
  const size = 256;
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = mulberry32(99103);

  g.clearRect(0, 0, size, size);

  // Soft parchment warmth variation
  for (let i = 0; i < 70; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 38;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rng() > 0.5 ? "rgba(110,82,45,0.09)" : "rgba(255,248,225,0.09)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Fine cotton/linen paper fibers
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 4 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    g.strokeStyle = rng() > 0.5 ? "rgba(84,62,36,0.12)" : "rgba(255,250,235,0.14)";
    g.lineWidth = 0.6 + rng() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }

  // Subtle paper dust flecks
  for (let i = 0; i < 160; i++) {
    g.fillStyle = "rgba(68,48,28,0.14)";
    g.fillRect(rng() * size, rng() * size, 1.3, 1.3);
  }
  return c;
}

function bakeStoneGrain() {
  const size = 256;
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const rng = mulberry32(44219);

  g.clearRect(0, 0, size, size);
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 3 + rng() * 16;
    const h = 2 + rng() * 8;
    g.fillStyle = rng() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.09)";
    g.fillRect(x, y, w, h);
  }
  // Faint mortar lines
  g.strokeStyle = "rgba(10,12,18,0.22)";
  g.lineWidth = 1.2;
  for (let y = 0; y < size; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(size, y);
    g.stroke();
    const off = ((y / 32) % 2) * 32;
    for (let x = off; x < size; x += 64) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 32);
      g.stroke();
    }
  }
  return c;
}

/**
 * High-craft medieval cathedral Rose Window pre-rendered once at init (640x640).
 */
function bakeRoseWindow() {
  const size = 640;
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  const cx = size * 0.5;
  const cy = size * 0.5;
  const R = size * 0.46;

  // Outer backlit glow
  const outerGlow = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.06);
  outerGlow.addColorStop(0, "rgba(246, 214, 122, 0.34)");
  outerGlow.addColorStop(0.55, "rgba(184, 29, 58, 0.22)");
  outerGlow.addColorStop(0.85, "rgba(36, 76, 130, 0.14)");
  outerGlow.addColorStop(1, "rgba(14, 16, 25, 0)");
  g.fillStyle = outerGlow;
  g.fillRect(0, 0, size, size);

  // Base stained-glass disc
  const discGrad = g.createRadialGradient(cx, cy, 0, cx, cy, R);
  discGrad.addColorStop(0, "#F6D67A");
  discGrad.addColorStop(0.22, "#B81D3A");
  discGrad.addColorStop(0.52, "#244C82");
  discGrad.addColorStop(0.78, "#1E6B52");
  discGrad.addColorStop(1, "#141826");
  g.fillStyle = discGrad;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();

  const petals = 12;
  const ringColors = [PALETTE.rubyBright, PALETTE.cobaltBright, PALETTE.emeraldBright, PALETTE.gold, PALETTE.plumBright];

  // Outer scalloped trefoil ring
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2;
    const a1 = ((i + 1) / petals) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;

    // Outer petal lancet
    const colOuter = ringColors[i % ringColors.length];
    g.save();
    g.beginPath();
    g.moveTo(cx + Math.cos(a0) * R * 0.52, cy + Math.sin(a0) * R * 0.52);
    g.lineTo(cx + Math.cos(a0 + 0.04) * R * 0.86, cy + Math.sin(a0 + 0.04) * R * 0.86);
    g.quadraticCurveTo(
      cx + Math.cos(am) * R * 0.99,
      cy + Math.sin(am) * R * 0.99,
      cx + Math.cos(a1 - 0.04) * R * 0.86,
      cy + Math.sin(a1 - 0.04) * R * 0.86
    );
    g.lineTo(cx + Math.cos(a1) * R * 0.52, cy + Math.sin(a1) * R * 0.52);
    g.closePath();

    const pg = g.createRadialGradient(cx + Math.cos(am) * R * 0.72, cy + Math.sin(am) * R * 0.72, 4, cx, cy, R);
    pg.addColorStop(0, PALETTE.goldBright);
    pg.addColorStop(0.28, colOuter);
    pg.addColorStop(1, "#121521");
    g.fillStyle = pg;
    g.fill();
    g.strokeStyle = PALETTE.lead;
    g.lineWidth = 5.5;
    g.stroke();

    // Jewel medallion inside outer petal
    const mx = cx + Math.cos(am) * R * 0.77;
    const my = cy + Math.sin(am) * R * 0.77;
    g.beginPath();
    g.arc(mx, my, R * 0.095, 0, Math.PI * 2);
    g.fillStyle = i % 2 === 0 ? PALETTE.gold : PALETTE.rubyBright;
    g.fill();
    g.strokeStyle = PALETTE.lead;
    g.lineWidth = 4;
    g.stroke();

    // Inner bright gem core
    g.beginPath();
    g.arc(mx, my, R * 0.042, 0, Math.PI * 2);
    g.fillStyle = PALETTE.ivory;
    g.globalAlpha = 0.75;
    g.fill();
    g.globalAlpha = 1;

    // Inner teardrop petal
    g.beginPath();
    g.moveTo(cx + Math.cos(a0) * R * 0.19, cy + Math.sin(a0) * R * 0.19);
    g.lineTo(cx + Math.cos(a0 + 0.03) * R * 0.48, cy + Math.sin(a0 + 0.03) * R * 0.48);
    g.quadraticCurveTo(
      cx + Math.cos(am) * R * 0.55,
      cy + Math.sin(am) * R * 0.55,
      cx + Math.cos(a1 - 0.03) * R * 0.48,
      cy + Math.sin(a1 - 0.03) * R * 0.48
    );
    g.lineTo(cx + Math.cos(a1) * R * 0.19, cy + Math.sin(a1) * R * 0.19);
    g.closePath();
    g.fillStyle = i % 2 === 0 ? PALETTE.emeraldBright : PALETTE.ruby;
    g.fill();
    g.strokeStyle = PALETTE.lead;
    g.lineWidth = 4.5;
    g.stroke();
    g.restore();
  }

  // Concentric heavy stone & lead tracery rings
  for (const [rad, lw] of [
    [R * 0.99, 10],
    [R * 0.53, 7],
    [R * 0.21, 6],
  ]) {
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.strokeStyle = PALETTE.lead;
    g.lineWidth = lw;
    g.stroke();
  }

  // Central golden rosette sun
  const centerG = g.createRadialGradient(cx, cy, 4, cx, cy, R * 0.2);
  centerG.addColorStop(0, "#FFF6D6");
  centerG.addColorStop(0.5, PALETTE.goldBright);
  centerG.addColorStop(1, PALETTE.goldDeep);
  g.fillStyle = centerG;
  g.beginPath();
  g.arc(cx, cy, R * 0.19, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = PALETTE.lead;
  g.lineWidth = 5;
  g.stroke();

  // Inner 6-point leaded star
  g.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = i % 2 === 0 ? R * 0.17 : R * 0.075;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  g.fillStyle = PALETTE.rubyBright;
  g.fill();
  g.strokeStyle = PALETTE.lead;
  g.lineWidth = 3;
  g.stroke();

  return c;
}

function bakeVignette() {
  const c = makeCanvas(STAGE_W, STAGE_H);
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(
    STAGE_W * 0.5,
    STAGE_H * 0.45,
    STAGE_H * 0.34,
    STAGE_W * 0.5,
    STAGE_H * 0.5,
    STAGE_W * 0.72
  );
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(0.7, "rgba(10,12,20,0.22)");
  gr.addColorStop(1, "rgba(8,9,15,0.72)");
  g.fillStyle = gr;
  g.fillRect(0, 0, STAGE_W, STAGE_H);
  return c;
}

export function createTextures(ctx) {
  const glassCanvas = bakeGlassGrain();
  const parchmentCanvas = bakeParchmentGrain();
  const stoneCanvas = bakeStoneGrain();
  const roseWindow = bakeRoseWindow();
  const vignette = bakeVignette();

  return {
    glassPattern: ctx.createPattern(glassCanvas, "repeat"),
    parchmentPattern: ctx.createPattern(parchmentCanvas, "repeat"),
    stonePattern: ctx.createPattern(stoneCanvas, "repeat"),
    roseWindow,
    vignette,
  };
}
