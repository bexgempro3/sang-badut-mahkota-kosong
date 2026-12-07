/**
 * Cathedral Hall Architecture, Rotating Rose Window, Banquet Table & Props,
 * Velvet Throne Curtain, and the Monumental 2.5D Folding Stained-Glass Triptych!
 */

import {
  PALETTE,
  STAGE_W,
  STAGE_H,
  FLOOR_Y,
  DAIS_Y,
  DAIS_STEP1_Y,
  TABLE_TOP_Y,
  CATWALK_Y,
} from "./palette.js";
import { mulberry32, projectHingedPanel, clamp } from "./math.js";
import {
  drawStainedPoly,
  drawPaperPoly,
  drawBrassRivet,
  drawLightShaft,
} from "./stainedGlass.js";

// Precomputed seeded dust motes (deterministic across all frames)
const DUST_MOTES = (() => {
  const rng = mulberry32(20261207);
  return Array.from({ length: 54 }, () => ({
    x0: rng() * STAGE_W,
    y0: 40 + rng() * (FLOOR_Y - 60),
    r: 1.2 + rng() * 2.8,
    vx: (rng() - 0.5) * 14,
    vy: -6 - rng() * 14,
    phase: rng() * Math.PI * 2,
    hue: rng() > 0.35 ? PALETTE.goldBright : rng() > 0.5 ? "#FF8FA3" : "#7DE8C4",
    alpha: 0.22 + rng() * 0.45,
  }));
})();

/**
 * Draw deep vaulted cathedral night backdrop + rotating pre-baked Rose Window + lancet arches.
 */
export function drawCathedralBackdrop(ctx, tex, t, opts = {}) {
  const {
    roseY = 230,
    roseScale = 0.88,
    roseGlow = 1.0,
    shaftAlpha = 0.16,
    parallaxX = 0,
  } = opts;

  // Deep nocturnal stone-indigo gradient spanning generous camera overscan
  const bg = ctx.createLinearGradient(0, -160, 0, STAGE_H + 160);
  bg.addColorStop(0, "#090B12");
  bg.addColorStop(0.45, PALETTE.voidMid);
  bg.addColorStop(0.85, "#15192A");
  bg.addColorStop(1, "#0B0D14");
  ctx.fillStyle = bg;
  ctx.fillRect(-320, -200, STAGE_W + 640, STAGE_H + 400);

  // Subtle side stained-glass lancet windows flanking the rose window
  const bayXs = [130, 310, 970, 1150];
  const bayCols = [PALETTE.cobalt, PALETTE.emerald, PALETTE.plum, PALETTE.ruby];
  ctx.save();
  ctx.translate(parallaxX * 0.35, 0);
  for (let i = 0; i < bayXs.length; i++) {
    const bx = bayXs[i];
    drawLancetWindow(ctx, tex, bx, 62, 116, 440, bayCols[i], 0.55 + 0.12 * Math.sin(t * 0.9 + i));
  }

  // Great Rotating Cathedral Rose Window centered high in the apse!
  ctx.save();
  ctx.translate(STAGE_W * 0.5, roseY);
  ctx.rotate(t * 0.026); // slow hypnotic 1.5 deg/s rotation
  const rw = tex.roseWindow.width * roseScale;
  ctx.globalAlpha = clamp(0.82 * roseGlow, 0.2, 1.0);
  ctx.drawImage(tex.roseWindow, -rw * 0.5, -rw * 0.5, rw, rw);
  ctx.restore();

  // Heavy Gothic vaulted stone ribs framing the apse
  drawStonePillars(ctx, tex, parallaxX * 0.55);

  // Volumetric stained-glass shafts pouring down from the rose & side lancets
  if (shaftAlpha > 0.005) {
    const breathe = 0.88 + 0.12 * Math.sin(t * 1.1);
    drawLightShaft(ctx, STAGE_W * 0.5, roseY - 40, 200, STAGE_W * 0.5, FLOOR_Y + 40, 520, PALETTE.amberGlow, shaftAlpha * breathe);
    drawLightShaft(ctx, 220, 120, 90, 390, FLOOR_Y + 30, 260, PALETTE.cobaltBright, shaftAlpha * 0.65 * breathe);
    drawLightShaft(ctx, 1060, 120, 90, 890, FLOOR_Y + 30, 260, PALETTE.rubyBright, shaftAlpha * 0.65 * breathe);
  }
  ctx.restore();
}

/**
 * Draw a tall pointed Gothic stained-glass lancet window with diamond lead-came lattice.
 */
export function drawLancetWindow(ctx, tex, cx, topY, w, h, colorHex, glow = 0.6) {
  const hw = w * 0.5;
  const archH = w * 0.58;
  const botY = topY + h;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - hw, botY);
  ctx.lineTo(cx - hw, topY + archH);
  ctx.quadraticCurveTo(cx - hw, topY + archH * 0.22, cx, topY);
  ctx.quadraticCurveTo(cx + hw, topY + archH * 0.22, cx + hw, topY + archH);
  ctx.lineTo(cx + hw, botY);
  ctx.closePath();

  const gr = ctx.createLinearGradient(cx, topY, cx, botY);
  gr.addColorStop(0, PALETTE.goldBright);
  gr.addColorStop(0.28, colorHex);
  gr.addColorStop(0.85, "#15192B");
  gr.addColorStop(1, "#0B0D14");
  ctx.globalAlpha = clamp(glow, 0.2, 1);
  ctx.fillStyle = gr;
  ctx.fill();

  ctx.save();
  ctx.clip();
  if (tex?.glassPattern) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = tex.glassPattern;
    ctx.fillRect(cx - hw, topY, w, h);
    ctx.globalCompositeOperation = "source-over";
  }
  // Diamond quarry lead-came grid inside lancet
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.2;
  const step = 36;
  for (let y = topY - w; y < botY + w; y += step) {
    ctx.beginPath();
    ctx.moveTo(cx - hw, y);
    ctx.lineTo(cx + hw, y + w);
    ctx.moveTo(cx + hw, y);
    ctx.lineTo(cx - hw, y + w);
    ctx.stroke();
  }
  ctx.restore();

  // Outer thick stone & lead arch mullion
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.stoneLight;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawStonePillars(ctx, tex, shiftX = 0) {
  const pillars = [-40, 218, 412, 868, 1062, 1320];
  ctx.save();
  ctx.translate(shiftX, 0);
  for (const px of pillars) {
    const w = 36;
    const gr = ctx.createLinearGradient(px - w * 0.5, 0, px + w * 0.5, 0);
    gr.addColorStop(0, "#141724");
    gr.addColorStop(0.35, PALETTE.stoneMid);
    gr.addColorStop(0.7, "#1E2232");
    gr.addColorStop(1, "#0D0F18");
    ctx.fillStyle = gr;
    ctx.fillRect(px - w * 0.5, -140, w, FLOOR_Y + 180);
    if (tex?.stonePattern) {
      ctx.fillStyle = tex.stonePattern;
      ctx.fillRect(px - w * 0.5, -140, w, FLOOR_Y + 180);
    }
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 3;
    ctx.strokeRect(px - w * 0.5, -140, w, FLOOR_Y + 180);
  }
  ctx.restore();
}

/**
 * Draw perspective checkerboard stone cathedral floor grounded at FLOOR_Y.
 * Reflects subtle stained-glass jewel caustics!
 */
export function drawCathedralFloor(ctx, tex, opts = {}) {
  const { causticShift = 0, causticAlpha = 0.2 } = opts;
  ctx.save();
  const floorTop = FLOOR_Y - 26;
  const floorH = STAGE_H - floorTop + 180;

  // Base dark limestone slab
  const fg = ctx.createLinearGradient(0, floorTop, 0, STAGE_H + 80);
  fg.addColorStop(0, "#191C28");
  fg.addColorStop(0.45, "#232738");
  fg.addColorStop(1, "#0D0F17");
  ctx.fillStyle = fg;
  ctx.fillRect(-320, floorTop, STAGE_W + 640, floorH);

  // Perspective chessboard tiles
  const rows = 5;
  const cols = 18;
  const vpX = STAGE_W * 0.5;
  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const y0 = floorTop + Math.pow(t0, 1.35) * 195;
    const y1 = floorTop + Math.pow(t1, 1.35) * 195;
    const spread0 = 0.72 + t0 * 0.68;
    const spread1 = 0.72 + t1 * 0.68;
    for (let c = -2; c < cols + 2; c++) {
      const u0 = (c / cols - 0.5) * 2 * 960;
      const u1 = ((c + 1) / cols - 0.5) * 2 * 960;
      const x00 = vpX + u0 * spread0;
      const x10 = vpX + u1 * spread0;
      const x11 = vpX + u1 * spread1;
      const x01 = vpX + u0 * spread1;

      const isLight = (r + c) % 2 === 0;
      ctx.fillStyle = isLight ? "rgba(56, 61, 82, 0.52)" : "rgba(17, 19, 28, 0.72)";
      ctx.beginPath();
      ctx.moveTo(x00, y0);
      ctx.lineTo(x10, y0);
      ctx.lineTo(x11, y1);
      ctx.lineTo(x01, y1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(12, 14, 22, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // Colored stained-glass floor caustics (sweep dynamically when S6 doors fold!)
  if (causticAlpha > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const spots = [
      [STAGE_W * 0.5 + causticShift, FLOOR_Y + 12, 230, 38, PALETTE.amberGlow],
      [STAGE_W * 0.34 - causticShift * 0.6, FLOOR_Y + 20, 150, 28, PALETTE.rubyBright],
      [STAGE_W * 0.66 + causticShift * 0.6, FLOOR_Y + 20, 150, 28, PALETTE.emeraldBright],
    ];
    for (const [cx, cy, rx, ry, col] of spots) {
      const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      gr.addColorStop(0, col);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = causticAlpha;
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (tex?.stonePattern) {
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = tex.stonePattern;
    ctx.fillRect(-320, floorTop, STAGE_W + 640, floorH);
    ctx.globalAlpha = 1;
  }

  // Ground horizon rim
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-320, floorTop);
  ctx.lineTo(STAGE_W + 320, floorTop);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw the stepped stone & crimson-carpeted Royal Throne Dais + Gothic Throne Chair.
 */
export function drawThroneDais(ctx, tex, centerX = STAGE_W * 0.5, opts = {}) {
  const { width = 420, showChair = true } = opts;
  const hw = width * 0.5;
  ctx.save();

  // Lower step (FLOOR_Y -> DAIS_STEP1_Y)
  drawStainedPoly(
    ctx,
    [
      [centerX - hw - 44, DAIS_STEP1_Y],
      [centerX + hw + 44, DAIS_STEP1_Y],
      [centerX + hw + 58, FLOOR_Y],
      [centerX - hw - 58, FLOOR_Y],
    ],
    PALETTE.stoneMid,
    tex,
    { brightColor: PALETTE.stoneLight, deepColor: PALETTE.stoneDark, leadWidth: 3.2, sheen: 0.08 }
  );

  // Upper dais platform (DAIS_STEP1_Y -> DAIS_Y)
  drawStainedPoly(
    ctx,
    [
      [centerX - hw, DAIS_Y],
      [centerX + hw, DAIS_Y],
      [centerX + hw + 18, DAIS_STEP1_Y],
      [centerX - hw - 18, DAIS_STEP1_Y],
    ],
    PALETTE.stoneMid,
    tex,
    { brightColor: PALETTE.stoneLight, deepColor: PALETTE.stoneDark, leadWidth: 3.2, sheen: 0.1 }
  );

  // Central ruby royal carpet runner cascading down both steps
  drawStainedPoly(
    ctx,
    [
      [centerX - 64, DAIS_Y],
      [centerX + 64, DAIS_Y],
      [centerX + 86, FLOOR_Y + 24],
      [centerX - 86, FLOOR_Y + 24],
    ],
    PALETTE.rubyDeep,
    tex,
    {
      brightColor: PALETTE.ruby,
      deepColor: "#2C050D",
      leadWidth: 2.6,
      facets: [
        [[centerX - 54, DAIS_Y], [centerX - 72, FLOOR_Y + 24]],
        [[centerX + 54, DAIS_Y], [centerX + 72, FLOOR_Y + 24]],
      ],
    }
  );
  // Gold carpet trim lines
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(centerX - 54, DAIS_Y + 2);
  ctx.lineTo(centerX - 72, FLOOR_Y + 22);
  ctx.moveTo(centerX + 54, DAIS_Y + 2);
  ctx.lineTo(centerX + 72, FLOOR_Y + 22);
  ctx.stroke();

  if (showChair) {
    // Towering Gothic spiked timber & gold throne seat back
    drawStainedPoly(
      ctx,
      [
        [centerX - 76, DAIS_Y - 224],
        [centerX - 56, DAIS_Y - 266],
        [centerX - 38, DAIS_Y - 236],
        [centerX, DAIS_Y - 296],
        [centerX + 38, DAIS_Y - 236],
        [centerX + 56, DAIS_Y - 266],
        [centerX + 76, DAIS_Y - 224],
        [centerX + 72, DAIS_Y],
        [centerX - 72, DAIS_Y],
      ],
      PALETTE.woodMid,
      tex,
      {
        brightColor: PALETTE.woodLight,
        deepColor: PALETTE.woodDark,
        leadWidth: 3.4,
        sheen: 0.14,
        facets: [
          [[centerX - 52, DAIS_Y - 210], [centerX - 52, DAIS_Y]],
          [[centerX + 52, DAIS_Y - 210], [centerX + 52, DAIS_Y]],
        ],
      }
    );
    // Crimson cushion back inlaid inside throne
    drawStainedPoly(
      ctx,
      [
        [centerX - 48, DAIS_Y - 208],
        [centerX, DAIS_Y - 246],
        [centerX + 48, DAIS_Y - 208],
        [centerX + 48, DAIS_Y - 56],
        [centerX - 48, DAIS_Y - 56],
      ],
      PALETTE.rubyDeep,
      tex,
      { brightColor: PALETTE.ruby, leadWidth: 2.6 }
    );
    // Brass armrest finials
    drawBrassRivet(ctx, centerX - 74, DAIS_Y - 84, 6.2);
    drawBrassRivet(ctx, centerX + 74, DAIS_Y - 84, 6.2);
  }
  ctx.restore();
}

/**
 * Draw heavy crimson velvet theater curtains parting over the throne (S4).
 * openProgress: 0 (closed) .. 1 (swept wide open to left & right).
 */
export function drawVelvetCurtains(ctx, tex, openProgress, sway = 0) {
  const p = clamp(openProgress, 0, 1);
  const gapHalf = p * 540;

  for (const side of [-1, 1]) {
    const innerX = STAGE_W * 0.5 + side * gapHalf;
    const outerX = side < 0 ? -180 : STAGE_W + 180;
    const width = Math.abs(outerX - innerX);
    if (width < 8) continue;

    ctx.save();
    const pleats = 4;
    for (let i = 0; i < pleats; i++) {
      const f0 = i / pleats;
      const f1 = (i + 1) / pleats;
      const x0 = innerX + side * width * f0;
      const x1 = innerX + side * width * f1;
      const wave = Math.sin(sway * 3 + i * 1.4) * (8 * (1 - p * 0.4));
      drawStainedPoly(
        ctx,
        [
          [x0, -40],
          [x1, -40],
          [x1 + wave, STAGE_H + 40],
          [x0 + wave * 1.25, STAGE_H + 40],
        ],
        i % 2 === 0 ? PALETTE.rubyDeep : "#4A0A17",
        tex,
        {
          brightColor: PALETTE.ruby,
          deepColor: "#26040B",
          leadWidth: 2.6,
          sheen: 0.14,
        }
      );
    }

    // Gold tasseled edge trim along inner curtain seam
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(innerX, -40);
    ctx.lineTo(innerX + sway * 10, STAGE_H + 40);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draw the Monumental 2.5D Folding Stained-Glass Triptych Wall + Puppeteer Catwalk behind it!
 * foldProgress: 0 (closed solid stained-glass wall behind throne) .. 1 (wide open like a pop-up altarpiece!).
 * drawBehindFn: callback invoked between the rear timber catwalk and the folding stained-glass doors
 * so Sang Badut stands convincingly BEHIND the glowing glass doors as they unfold!
 */
export function drawPopUpTriptychStage(ctx, tex, t, foldProgress, drawBehindFn) {
  const f = clamp(foldProgress, 0, 1);
  const angleRad = f * 1.24; // opens ~71 degrees outward toward camera!
  const wallTopY = 58;
  const wallBotY = DAIS_Y + 4;
  const halfSpan = 286; // each folding door is 286px wide (total 572px central cathedral screen)
  const leftHingeX = STAGE_W * 0.5 - halfSpan;
  const rightHingeX = STAGE_W * 0.5 + halfSpan;

  // 1. REVEALED INTERIOR RECESS (Shadowed Puppeteer Timber Catwalk!)
  if (f > 0.01) {
    ctx.save();
    // Clip cleanly inside triptych width while giving headroom for Sang Badut's 3-horn cap!
    ctx.beginPath();
    ctx.rect(leftHingeX, wallTopY - 52, halfSpan * 2, wallBotY - wallTopY + 62);
    ctx.clip();

    // Warm backlit amber workshop atmosphere behind stained glass
    const bg = ctx.createRadialGradient(
      STAGE_W * 0.5,
      CATWALK_Y - 50,
      30,
      STAGE_W * 0.5,
      CATWALK_Y,
      380
    );
    bg.addColorStop(0, "rgba(246, 214, 122, 0.34)");
    bg.addColorStop(0.5, "rgba(44, 30, 22, 0.92)");
    bg.addColorStop(1, "#0C0E16");
    ctx.fillStyle = bg;
    ctx.fillRect(leftHingeX, wallTopY - 52, halfSpan * 2, wallBotY - wallTopY + 62);

    // Timber truss beams & pulleys overhead
    ctx.strokeStyle = PALETTE.woodMid;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(leftHingeX, wallTopY + 24);
    ctx.lineTo(rightHingeX, wallTopY + 24);
    ctx.moveTo(leftHingeX + 60, wallTopY + 24);
    ctx.lineTo(leftHingeX + 160, CATWALK_Y);
    ctx.moveTo(rightHingeX - 60, wallTopY + 24);
    ctx.lineTo(rightHingeX - 160, CATWALK_Y);
    ctx.stroke();

    // Wooden puppeteer catwalk platform at CATWALK_Y
    drawStainedPoly(
      ctx,
      [
        [leftHingeX, CATWALK_Y],
        [rightHingeX, CATWALK_Y],
        [rightHingeX, CATWALK_Y + 24],
        [leftHingeX, CATWALK_Y + 24],
      ],
      PALETTE.woodMid,
      tex,
      { brightColor: PALETTE.woodLight, deepColor: PALETTE.woodDark, leadWidth: 3.2, sheen: 0.08 }
    );
    // Low catwalk wooden railing posts
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 4;
    for (let rx = leftHingeX + 40; rx <= rightHingeX - 40; rx += 80) {
      ctx.beginPath();
      ctx.moveTo(rx, CATWALK_Y);
      ctx.lineTo(rx, CATWALK_Y - 42);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(leftHingeX, CATWALK_Y - 40);
    ctx.lineTo(rightHingeX, CATWALK_Y - 40);
    ctx.stroke();

    // Render Sang Badut & his puppet control crosses on the catwalk!
    if (drawBehindFn) drawBehindFn();

    ctx.restore();
  }

  // 2. MONUMENTAL 2.5D HINGED STAINED-GLASS DOORS (Left & Right leaves!)
  drawFoldingGlassLeaf(ctx, tex, leftHingeX, wallTopY, wallBotY, halfSpan, angleRad, -1, t);
  drawFoldingGlassLeaf(ctx, tex, rightHingeX, wallTopY, wallBotY, halfSpan, angleRad, 1, t);

  // Heavy outer Gothic arch framing posts + visible brass barrel hinges!
  for (const hx of [leftHingeX, rightHingeX]) {
    drawStainedPoly(
      ctx,
      [
        [hx - 14, wallTopY - 12],
        [hx + 14, wallTopY - 12],
        [hx + 14, wallBotY],
        [hx - 14, wallBotY],
      ],
      PALETTE.stoneMid,
      tex,
      { brightColor: PALETTE.stoneLight, deepColor: PALETTE.stoneDark, leadWidth: 3.2 }
    );
    // 3 big brass hinge barrels along each vertical seam
    for (const hy of [wallTopY + 56, (wallTopY + wallBotY) * 0.5, wallBotY - 56]) {
      drawBrassRivet(ctx, hx, hy, 6.8);
    }
  }

  // Sweeping colored volumetric light shafts cast by the opening stained-glass doors!
  if (f > 0.05) {
    const sweep = Math.sin(angleRad) * 180;
    drawLightShaft(ctx, leftHingeX + 40, wallTopY + 80, 110, leftHingeX - sweep, FLOOR_Y + 40, 260, PALETTE.rubyBright, 0.14 * f);
    drawLightShaft(ctx, rightHingeX - 40, wallTopY + 80, 110, rightHingeX + sweep, FLOOR_Y + 40, 260, PALETTE.emeraldBright, 0.14 * f);
    drawLightShaft(ctx, STAGE_W * 0.5, wallTopY + 40, 160 * f, STAGE_W * 0.5, FLOOR_Y + 40, 420 * f, PALETTE.amberGlow, 0.18 * f);
  }
}

function drawFoldingGlassLeaf(ctx, tex, hingeX, topY, botY, panelW, angleRad, side, t) {
  const proj = projectHingedPanel(hingeX, topY, botY, panelW, angleRad, side);

  // Helper mapping normalized leaf coords (u in [0..1] from hinge to free edge, v in [0..1] top to bottom)
  // into 2.5D projected screen space!
  const mapPt = (u, v) => {
    const x = proj.hingeX + (proj.freeX - proj.hingeX) * u;
    const yt = proj.topY + (proj.freeTopY - proj.topY) * u;
    const yb = proj.botY + (proj.freeBotY - proj.botY) * u;
    return [x, yt + (yb - yt) * v];
  };

  ctx.save();

  // Visible 3D lead-and-timber thickness bevel edge when folded open
  if (proj.sinA > 0.06) {
    const thick = (-side) * (10 * proj.sinA);
    drawStainedPoly(
      ctx,
      [
        [proj.freeX, proj.freeTopY],
        [proj.freeX + thick, proj.freeTopY + 4],
        [proj.freeX + thick, proj.freeBotY - 4],
        [proj.freeX, proj.freeBotY],
      ],
      PALETTE.goldDeep,
      tex,
      { brightColor: PALETTE.gold, leadWidth: 2.2 }
    );
  }

  // Outer stained-glass panel backing frame
  const quad = [mapPt(0, 0), mapPt(1, 0), mapPt(1, 1), mapPt(0, 1)];
  drawStainedPoly(ctx, quad, PALETTE.voidBlue, tex, {
    brightColor: "#293352",
    deepColor: "#0D101B",
    leadWidth: 4.5,
    sheen: 0.16,
    shadow: true,
  });

  // Rich subdivided stained-glass mosaic panes inside the folding leaf!
  const rows = 4;
  const cols = 3;
  const mosaicCols =
    side < 0
      ? [PALETTE.ruby, PALETTE.gold, PALETTE.cobalt, PALETTE.emerald]
      : [PALETTE.emerald, PALETTE.gold, PALETTE.plum, PALETTE.ruby];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u0 = 0.06 + (c / cols) * 0.88;
      const u1 = 0.06 + ((c + 1) / cols) * 0.88;
      const v0 = 0.05 + (r / rows) * 0.9;
      const v1 = 0.05 + ((r + 1) / rows) * 0.9;
      const col = mosaicCols[(r + c) % mosaicCols.length];
      const panePts = [mapPt(u0, v0), mapPt(u1, v0), mapPt(u1, v1), mapPt(u0, v1)];
      drawStainedPoly(ctx, panePts, col, tex, {
        leadWidth: 2.6,
        sheen: 0.24 + 0.08 * Math.sin(t * 1.4 + r + c),
        glow: 0.08 * proj.cosA,
        facets: [[mapPt(u0, v0), mapPt(u1, v1)]],
      });
    }
  }

  // Glowing golden seam edge where the two leaves meet when closed
  if (angleRad < 0.3) {
    const seamGlow = (1 - angleRad / 0.3) * (0.45 + 0.35 * Math.sin(t * 6));
    ctx.strokeStyle = `rgba(246, 214, 122, ${seamGlow})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(proj.freeX, proj.freeTopY);
    ctx.lineTo(proj.freeX, proj.freeBotY);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw Medieval Banquet Table & Props (S2) strictly grounded to TABLE_TOP_Y.
 */
export function drawBanquetTable(ctx, tex, propsState = {}) {
  const {
    gobletBounce = 0, // 0..1
    wineSplash = 0,
    ledgerSnap = 0, // 0 = open, 1 = slammed shut
    coinBurst = 0, // 0..1
    poisonSmoke = 0, // 0..1
    t = 0,
  } = propsState;

  ctx.save();
  // Heavy carved oak banquet table legs & ruby velvet cloth
  drawStainedPoly(
    ctx,
    [
      [110, TABLE_TOP_Y],
      [1170, TABLE_TOP_Y],
      [1190, FLOOR_Y + 34],
      [90, FLOOR_Y + 34],
    ],
    PALETTE.woodDark,
    tex,
    { brightColor: PALETTE.woodMid, leadWidth: 3.6 }
  );

  // Draped royal tablecloth with gold Gothic embroidery
  drawStainedPoly(
    ctx,
    [
      [118, TABLE_TOP_Y],
      [1162, TABLE_TOP_Y],
      [1146, TABLE_TOP_Y + 86],
      [1000, TABLE_TOP_Y + 72],
      [850, TABLE_TOP_Y + 88],
      [640, TABLE_TOP_Y + 70],
      [430, TABLE_TOP_Y + 88],
      [280, TABLE_TOP_Y + 72],
      [134, TABLE_TOP_Y + 86],
    ],
    PALETTE.rubyDeep,
    tex,
    {
      brightColor: PALETTE.ruby,
      leadWidth: 3.0,
      facets: [
        [[430, TABLE_TOP_Y], [430, TABLE_TOP_Y + 86]],
        [[850, TABLE_TOP_Y], [850, TABLE_TOP_Y + 86]],
      ],
    }
  );

  // Solid tabletop surface edge (strictly at TABLE_TOP_Y!)
  drawStainedPoly(
    ctx,
    [
      [96, TABLE_TOP_Y - 14],
      [1184, TABLE_TOP_Y - 14],
      [1184, TABLE_TOP_Y + 8],
      [96, TABLE_TOP_Y + 8],
    ],
    PALETTE.woodLight,
    tex,
    { brightColor: "#8A5E42", deepColor: PALETTE.woodDark, leadWidth: 3.2 }
  );

  // --- PROP 1 (Left — Duke): Bouncing Goblet & Ruby Wine Splash ---
  const gx = 328;
  const gy = TABLE_TOP_Y - 14 - Math.abs(Math.sin(gobletBounce * Math.PI)) * 28;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(gobletBounce * 0.42);
  drawStainedPoly(
    ctx,
    [
      [-16, -42],
      [16, -42],
      [10, -18],
      [4, -14],
      [14, 0],
      [-14, 0],
      [-4, -14],
      [-10, -18],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.5 }
  );
  ctx.restore();
  if (wineSplash > 0.02) {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.2 + i * 0.1);
      const dist = wineSplash * (24 + (i % 3) * 18);
      const dx = gx + Math.cos(a) * dist;
      const dy = TABLE_TOP_Y - 52 + Math.sin(a) * dist + wineSplash * wineSplash * 34;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.8 * (1 - wineSplash * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.rubyBright;
      ctx.fill();
      ctx.strokeStyle = PALETTE.lead;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // --- PROP 2 (Center — Cardinal): Heavy Gold Tax Ledger & Flying Coins ---
  const lx = 640;
  const ly = TABLE_TOP_Y - 14;
  drawStainedPoly(
    ctx,
    [
      [lx - 58, ly - 20],
      [lx + 58, ly - 20],
      [lx + 64, ly],
      [lx - 64, ly],
    ],
    PALETTE.plumDeep,
    tex,
    { brightColor: PALETTE.plum, leadWidth: 2.6 }
  );
  // Hinged top cover slamming shut!
  const lidAng = (1 - ledgerSnap) * 1.15;
  ctx.save();
  ctx.translate(lx - 58, ly - 20);
  ctx.rotate(-lidAng);
  drawStainedPoly(
    ctx,
    [
      [0, -10],
      [116, -10],
      [116, 2],
      [0, 2],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.6 }
  );
  ctx.restore();

  if (coinBurst > 0.02) {
    for (let i = 0; i < 6; i++) {
      const spread = (i - 2.5) * 26;
      const cx = lx + spread * coinBurst;
      const cy = ly - 24 - Math.sin(coinBurst * Math.PI) * (46 + (i % 3) * 18);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.5, 4.5 + 3 * Math.abs(Math.cos(coinBurst * 8 + i)), 0.3 * i, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.goldBright;
      ctx.fill();
      ctx.strokeStyle = PALETTE.lead;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  // --- PROP 3 (Right — Duchess): Smoking Poison Chalice ---
  const px = 948;
  const py = TABLE_TOP_Y - 14;
  drawStainedPoly(
    ctx,
    [
      [px - 15, py - 46],
      [px + 15, py - 46],
      [px + 8, py - 20],
      [px + 13, py],
      [px - 13, py],
      [px - 8, py - 20],
    ],
    PALETTE.venomBright,
    tex,
    { brightColor: "#75E6C8", leadWidth: 2.5, glow: 0.25 }
  );
  // Rising emerald-violet poison vapor curls
  if (poisonSmoke > 0.02) {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const p = (poisonSmoke * 1.2 + i * 0.18) % 1;
      const sx = px + Math.sin(p * 6 + i + t * 2) * 16;
      const sy = py - 52 - p * 110;
      const sr = 8 + p * 16;
      ctx.globalAlpha = (1 - p) * 0.42 * Math.min(1, poisonSmoke * 2);
      ctx.fillStyle = i % 2 === 0 ? "#5EE8A8" : PALETTE.plumBright;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw continuous floating cathedral dust/incense motes driven deterministically by t.
 */
export function drawAmbientDust(ctx, t, alphaScale = 1.0, windX = 0) {
  if (alphaScale <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const m of DUST_MOTES) {
    const x = (((m.x0 + (m.vx + windX) * t + Math.sin(t * 0.9 + m.phase) * 18) % STAGE_W) + STAGE_W) % STAGE_W;
    const y = (((m.y0 + m.vy * t) % (FLOOR_Y - 40)) + (FLOOR_Y - 40)) % (FLOOR_Y - 40) + 30;
    const twinkle = 0.55 + 0.45 * Math.sin(t * 2.4 + m.phase);
    ctx.globalAlpha = m.alpha * twinkle * alphaScale;
    ctx.fillStyle = m.hue;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
