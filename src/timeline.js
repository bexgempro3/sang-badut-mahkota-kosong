/**
 * Full 8-Shot Choreography locked to exact audio/subtitles.vtt timestamps (DUR = 85.00s),
 * single-source-of-truth EV audio-sync timeline, medium-native transitions,
 * and neutral-studio Asset QA renderer (renderAssetView).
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
import {
  clamp,
  lerp,
  invLerp,
  smoothstep,
  easeInOutCubic,
  easeOutCubic,
  easeOutBack,
  easeOutBounce,
  dampedOsc,
} from "./math.js";
import {
  drawStainedPoly,
  drawPaperPoly,
  drawBrassRivet,
  drawMarionetteString,
  drawGroundShadow,
  drawLightShaft,
} from "./stainedGlass.js";
import {
  drawCrown,
  drawBronzeBell,
  drawJester,
  drawKingPuppet,
  drawNoble,
  drawBrassShears,
} from "./puppets.js";
import {
  drawCathedralBackdrop,
  drawLancetWindow,
  drawCathedralFloor,
  drawThroneDais,
  drawVelvetCurtains,
  drawPopUpTriptychStage,
  drawBanquetTable,
  drawAmbientDust,
} from "./stage.js";

export const DUR = 85.0;

// Exact shot boundaries locked to audio/subtitles.vtt
export const SHOTS = Object.freeze({
  S1: [0.0, 11.25],
  S2: [11.25, 22.05],
  S3: [22.05, 30.55],
  S4: [30.55, 40.5],
  S5: [40.5, 50.85],
  S6: [50.85, 63.15],
  S7: [63.15, 72.7],
  S8: [72.7, 85.0],
});

/**
 * Single source of truth for all audio/visual action timestamps exported via window.EV.
 * Every visible key action and transition emits a matching EV entry handled in audio/mix.py.
 */
export const EV = [
  // S1: Slipping Crown
  { t: 5.87, type: "puppet_clack", v: 0.9, pan: 0.0 },
  { t: 8.65, type: "crown_drop", v: 1.0, pan: 0.08 },
  { t: 9.25, type: "crown_drop", v: 0.72, pan: 0.14 },
  { t: 9.72, type: "crown_drop", v: 0.48, pan: 0.19 },
  { t: 10.18, type: "jester_bell", v: 0.65, pan: 0.45 },
  { t: 11.0, type: "panel_wipe", v: 0.85, pan: 0.0 },

  // S2: Three Wolves at the Banquet
  { t: 17.3, type: "goblet_slam", v: 1.0, pan: -0.45 },
  { t: 18.9, type: "book_snap", v: 0.95, pan: 0.0 },
  { t: 19.05, type: "coin_clink", v: 0.8, pan: 0.04 },
  { t: 20.25, type: "potion_sizzle", v: 0.85, pan: 0.45 },
  { t: 21.75, type: "glass_shimmer", v: 0.8, pan: 0.0 },

  // S3: Oaths Behind Lies (Triptych + Shadow Puppets)
  { t: 22.8, type: "puppet_clack", v: 0.72, pan: -0.42 },
  { t: 23.5, type: "puppet_clack", v: 0.72, pan: 0.0 },
  { t: 24.2, type: "puppet_clack", v: 0.72, pan: 0.42 },
  { t: 25.55, type: "paper_rustle", v: 0.7, pan: 0.0 },
  { t: 27.4, type: "dagger_scrape", v: 0.9, pan: -0.42 },
  { t: 28.35, type: "coin_clink", v: 0.85, pan: 0.0 },
  { t: 29.2, type: "potion_sizzle", v: 0.75, pan: 0.42 },
  { t: 30.3, type: "shutter_slam", v: 1.0, pan: 0.0 },

  // S4: The "Risen" King
  { t: 30.85, type: "curtain_sweep", v: 0.95, pan: 0.0 },
  { t: 33.6, type: "wood_creak", v: 0.7, pan: -0.08 },
  { t: 34.4, type: "puppet_clack", v: 0.82, pan: 0.0 },
  { t: 36.75, type: "wood_creak", v: 0.8, pan: 0.1 },
  { t: 37.3, type: "puppet_clack", v: 0.85, pan: 0.08 },
  { t: 38.0, type: "string_glint", v: 0.75, pan: 0.15 },
  { t: 40.2, type: "whip_whoosh", v: 0.9, pan: 0.15 },

  // S5: The Loyalty Test (Panicked Evidence Toss -> 0.65s Silence before S6)
  { t: 41.1, type: "paper_rustle", v: 0.85, pan: -0.35 },
  { t: 43.4, type: "puppet_clack", v: 0.78, pan: 0.25 },
  { t: 44.2, type: "puppet_clack", v: 0.78, pan: 0.38 },
  { t: 45.65, type: "metal_clatter", v: 0.95, pan: 0.15 },
  { t: 47.0, type: "glass_clink", v: 0.9, pan: 0.3 },
  { t: 48.1, type: "scroll_toss", v: 0.85, pan: 0.22 },
  { t: 48.55, type: "coin_clink", v: 0.82, pan: 0.28 },

  // S6: SIGNATURE SHOT — Pop-Up Cathedral Reveal (after 50.25..50.90s silence drop!)
  { t: 50.92, type: "string_twang", v: 1.0, pan: 0.0 },
  { t: 52.8, type: "glass_shimmer", v: 0.88, pan: 0.0 },
  { t: 54.45, type: "hinge_fold", v: 1.0, pan: -0.38 },
  { t: 54.75, type: "hinge_fold", v: 1.0, pan: 0.38 },
  { t: 56.65, type: "jester_bell", v: 0.88, pan: 0.0 },
  { t: 58.35, type: "wood_creak", v: 0.85, pan: -0.22 },
  { t: 59.5, type: "jester_bell", v: 0.72, pan: -0.1 },
  { t: 60.45, type: "wood_creak", v: 0.85, pan: 0.24 },
  { t: 61.5, type: "jester_bell", v: 0.78, pan: 0.12 },

  // S7: Severed Strings (3 decisive SNIPs -> Collapse & Rolling Crown)
  { t: 63.75, type: "shear_snip", v: 1.0, pan: -0.18 },
  { t: 63.8, type: "string_snap", v: 0.95, pan: -0.15 },
  { t: 64.15, type: "puppet_collapse", v: 0.95, pan: -0.25 },
  { t: 64.6, type: "shear_snip", v: 1.0, pan: 0.0 },
  { t: 64.65, type: "string_snap", v: 0.95, pan: 0.04 },
  { t: 65.45, type: "shear_snip", v: 1.0, pan: 0.18 },
  { t: 65.5, type: "string_snap", v: 0.95, pan: 0.2 },
  { t: 66.85, type: "crown_drop", v: 0.92, pan: -0.1 },
  { t: 67.55, type: "crown_roll", v: 0.85, pan: 0.05 },
  { t: 67.9, type: "noble_tumble", v: 0.95, pan: 0.12 },
  { t: 68.75, type: "noble_tumble", v: 0.95, pan: 0.28 },
  { t: 69.55, type: "noble_tumble", v: 0.92, pan: 0.4 },
  { t: 69.85, type: "coin_clink", v: 0.85, pan: 0.22 },

  // S8: Crown on the Jester's Cap
  { t: 73.1, type: "crown_roll", v: 0.82, pan: -0.22 },
  { t: 74.55, type: "crown_chime", v: 0.9, pan: 0.0 },
  { t: 77.15, type: "jester_bell", v: 0.76, pan: 0.05 },
  { t: 78.45, type: "paper_rustle", v: 0.75, pan: 0.08 },
  { t: 78.95, type: "crown_chime", v: 0.95, pan: 0.12 },
  { t: 79.05, type: "jester_bell", v: 0.88, pan: 0.15 },
  { t: 81.2, type: "jester_bell", v: 0.72, pan: 0.0 },
  { t: 83.1, type: "panel_wipe", v: 0.85, pan: 0.0 },
];

/**
 * Apply motivated 2D camera transform around (cx, cy) with zoom & tiny roll.
 */
function withCamera(ctx, cx, cy, zoom, rot, drawFn) {
  ctx.save();
  ctx.translate(STAGE_W * 0.5, STAGE_H * 0.5);
  ctx.rotate(rot);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
  drawFn();
  ctx.restore();
}

/**
 * Draw medium-native vertical stained-glass lead-came shutter wipe.
 * p in [0..1]: 0.5 = completely closed across screen.
 */
function drawLeadCameWipe(ctx, tex, p) {
  const c = 1 - Math.abs(p * 2 - 1); // 0 -> 1 -> 0
  if (c <= 0.01) return;
  const w = easeInOutCubic(c) * (STAGE_W * 0.54);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -10 : STAGE_W + 10 - w;
    drawStainedPoly(
      ctx,
      [
        [x0, -10],
        [x0 + w, -10],
        [x0 + w, STAGE_H + 10],
        [x0, STAGE_H + 10],
      ],
      side < 0 ? PALETTE.rubyDeep : PALETTE.emeraldDeep,
      tex,
      {
        brightColor: side < 0 ? PALETTE.ruby : PALETTE.emerald,
        leadWidth: 6,
        facets: [
          [[x0 + w * 0.5, 0], [x0 + w * 0.5, STAGE_H]],
          [[x0, STAGE_H * 0.33], [x0 + w, STAGE_H * 0.33]],
          [[x0, STAGE_H * 0.66], [x0 + w, STAGE_H * 0.66]],
        ],
      }
    );
  }
}

/**
 * Draw pointed Gothic Lancet Arch Iris mask (for S2->S3 and S8 closing).
 * openness: 1 = fully open (no mask), 0 = tight ornamental frame around center.
 */
function drawGothicIris(ctx, openness, centerY = 355) {
  const o = clamp(openness, 0, 1);
  if (o >= 0.995) return;
  const rx = lerp(240, 960, easeInOutCubic(o));
  const ry = lerp(190, 740, easeInOutCubic(o));

  ctx.save();
  ctx.beginPath();
  ctx.rect(-20, -20, STAGE_W + 40, STAGE_H + 40);
  // Pointed Gothic arch cutout (counter-clockwise via evenodd)
  ctx.moveTo(640 - rx, centerY + ry);
  ctx.lineTo(640 - rx, centerY - ry * 0.15);
  ctx.quadraticCurveTo(640 - rx, centerY - ry * 0.88, 640, centerY - ry * 1.12);
  ctx.quadraticCurveTo(640 + rx, centerY - ry * 0.88, 640 + rx, centerY - ry * 0.15);
  ctx.lineTo(640 + rx, centerY + ry);
  ctx.closePath();

  ctx.fillStyle = PALETTE.voidDark;
  ctx.fill("evenodd");

  // Gold-lined lead arch rim
  ctx.beginPath();
  ctx.moveTo(640 - rx, centerY + ry);
  ctx.lineTo(640 - rx, centerY - ry * 0.15);
  ctx.quadraticCurveTo(640 - rx, centerY - ry * 0.88, 640, centerY - ry * 1.12);
  ctx.quadraticCurveTo(640 + rx, centerY - ry * 0.88, 640 + rx, centerY - ry * 0.15);
  ctx.lineTo(640 + rx, centerY + ry);
  ctx.closePath();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw scattered incriminating evidence props grounded on the stone floor (S5 & S7).
 */
function drawFloorEvidence(ctx, tex, t, opts = {}) {
  const { daggerT = 0, vialT = 0, scrollT = 0, baseX = 560 } = opts;

  // 1. Thrown Iron Dagger
  if (daggerT > 0) {
    const p = clamp(daggerT, 0, 1);
    const dx = lerp(740, baseX - 28, easeOutCubic(p));
    const dy = lerp(375, FLOOR_Y - 10, easeOutBounce(p)) - Math.sin(p * Math.PI) * 115 * (1 - p);
    const rot = lerp(-2.2, 0.24, easeOutCubic(p));
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(rot);
    drawStainedPoly(
      ctx,
      [
        [-32, -5],
        [24, -6],
        [44, 0],
        [24, 6],
        [-32, 5],
      ],
      "#A7B7CC",
      tex,
      { brightColor: "#EDF3FA", leadWidth: 2.2 }
    );
    drawStainedPoly(
      ctx,
      [
        [-36, -15],
        [-28, -15],
        [-28, 15],
        [-36, 15],
      ],
      PALETTE.gold,
      tex,
      { leadWidth: 2 }
    );
    ctx.restore();
    // Floor dust puff on landing
    if (p > 0.72 && p < 0.99) {
      const puff = (p - 0.72) / 0.27;
      ctx.save();
      ctx.globalAlpha = (1 - puff) * 0.45;
      ctx.fillStyle = PALETTE.parchment;
      ctx.beginPath();
      ctx.ellipse(baseX - 28, FLOOR_Y - 4, 14 + puff * 28, 6 + puff * 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 2. Thrown Glowing Green Poison Vial
  if (vialT > 0) {
    const p = clamp(vialT, 0, 1);
    const vx = lerp(1030, baseX + 106, easeOutCubic(p));
    const vy = lerp(370, FLOOR_Y - 12, easeOutBounce(p)) - Math.sin(p * Math.PI) * 130 * (1 - p);
    const rot = lerp(1.8, -1.15, easeOutCubic(p));
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(rot);
    drawStainedPoly(
      ctx,
      [
        [-6, -24],
        [6, -24],
        [15, -4],
        [12, 12],
        [-12, 12],
        [-15, -4],
      ],
      "#36D484",
      tex,
      { brightColor: "#A6FFCE", leadWidth: 2.2, glow: 0.28 }
    );
    ctx.restore();
    // Bubbling green puddle once landed
    if (p > 0.78) {
      const spread = smoothstep(0.78, 1.0, p);
      ctx.save();
      ctx.globalAlpha = 0.62 * spread;
      ctx.fillStyle = "#36D484";
      ctx.beginPath();
      ctx.ellipse(baseX + 124, FLOOR_Y + 2, 28 * spread, 7 * spread, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 3. Thrown Bribery Scroll & Scattered Gold Coins
  if (scrollT > 0) {
    const p = clamp(scrollT, 0, 1);
    const sx = lerp(890, baseX + 42, easeOutCubic(p));
    const sy = lerp(360, FLOOR_Y - 8, easeOutBounce(p)) - Math.sin(p * Math.PI) * 120 * (1 - p);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(lerp(-1.4, -0.18, easeOutCubic(p)));
    drawPaperPoly(
      ctx,
      [
        [-32, -12],
        [32, -12],
        [36, 10],
        [-28, 10],
      ],
      PALETTE.parchmentLight,
      tex,
      { strokeWidth: 2.1 }
    );
    ctx.beginPath();
    ctx.arc(14, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.rubyBright;
    ctx.fill();
    ctx.restore();

    // Scattered glittering gold coins on the tiles
    for (let i = 0; i < 6; i++) {
      const cp = clamp(p * 1.15 - i * 0.06, 0, 1);
      const cx = baseX - 40 + i * 38 + Math.sin(i * 3.1) * 14;
      const cy = lerp(420, FLOOR_Y + 4 + (i % 2) * 8, easeOutBounce(cp));
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7, 3.8, 0.1 * i, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.goldBright;
      ctx.fill();
      ctx.strokeStyle = PALETTE.lead;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
}

// ============================================================================
// SHOT RENDERERS S1 .. S8
// ============================================================================

function renderS1(ctx, tex, t) {
  const local = t - SHOTS.S1[0];
  // Slow cinematic pull-back from King framed cleanly below upper title card
  const pull = easeInOutCubic(invLerp(0.8, 7.6, local));
  const camZoom = lerp(1.12, 1.01, pull);
  const camX = 640;
  const camY = lerp(322, 355, pull);

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 248, roseScale: 0.9, shaftAlpha: 0.18 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.22 });
    drawThroneDais(ctx, tex, 640, { width: 420, showChair: true });

    // King's head droops sharply right at 5.87s!
    const droopP = easeOutBack(invLerp(5.75, 6.45, local), 1.3);
    const headDroop = lerp(0.06, 0.56, droopP) + dampedOsc(local - 5.87, 3.5, 4.2) * 0.08;
    const slump = easeInOutCubic(invLerp(5.8, 6.8, local)) * 0.24;

    // Crown tilts slowly on head (6.6..8.1s), then slips off and bounces down dais steps!
    const slipStart = 8.1;
    const crownOnHead = local < slipStart;
    const preTilt = smoothstep(6.4, 8.1, local) * 0.52;

    drawGroundShadow(ctx, 640, DAIS_Y + 4, 88, 16, 0.55);
    drawKingPuppet(ctx, tex, 640, DAIS_Y, {
      scale: 1.08,
      slump,
      headDroop,
      jawOpen: smoothstep(5.9, 6.4, local) * 0.35,
      wearCrown: crownOnHead,
      crownTilt: preTilt,
      crownOffsetX: preTilt * 24,
      crownOffsetY: preTilt * 6,
      t,
    });

    // Free-falling & bouncing Hollow Golden Crown!
    if (!crownOnHead) {
      const dt = local - slipStart;
      let cx = 674;
      let cy = 278;
      let crot = 0.52;

      if (dt < 0.55) {
        // Fall off head onto dais top (8.10 -> 8.65s)
        const u = dt / 0.55;
        cx = lerp(674, 738, u);
        cy = lerp(278, DAIS_Y - 4, u * u);
        crot = lerp(0.52, 1.95, u);
      } else if (dt < 1.15) {
        // Bounce 1 down to step 1 (8.65 -> 9.25s)
        const u = (dt - 0.55) / 0.6;
        cx = lerp(738, 792, u);
        cy = lerp(DAIS_Y - 4, DAIS_STEP1_Y - 4, u) - Math.sin(u * Math.PI) * 68;
        crot = lerp(1.95, 3.45, u);
      } else if (dt < 1.62) {
        // Bounce 2 onto floor (9.25 -> 9.72s)
        const u = (dt - 1.15) / 0.47;
        cx = lerp(792, 842, u);
        cy = lerp(DAIS_STEP1_Y - 4, FLOOR_Y - 6, u) - Math.sin(u * Math.PI) * 42;
        crot = lerp(3.45, 5.1, u);
      } else {
        // Final damped rock & wobble settle on stone chessboard floor
        const w = dt - 1.62;
        cx = 842 + Math.min(24, w * 18);
        cy = FLOOR_Y - 6 - Math.abs(dampedOsc(w, 2.8, 3.4)) * 12;
        crot = 5.1 + Math.min(1.18, w * 1.6) + dampedOsc(w, 2.4, 2.8) * 0.22;
      }
      drawGroundShadow(ctx, cx, Math.min(FLOOR_Y + 2, cy + 10), 34, 8, 0.48);
      drawCrown(ctx, tex, cx, cy, { scale: 0.96, rot: crot, glow: 0.22 });
    }

    drawAmbientDust(ctx, t, 1.0);
  });

  // Subtle ominous foreshadowing: a single ruby-emerald Jester Bell swings into bottom-right corner at 10.0s!
  if (local > 9.85) {
    const bellIn = easeOutBack(invLerp(9.85, 10.45, local), 1.3);
    const swing = dampedOsc(local - 10.15, 2.3, 1.6) * 0.24;
    ctx.save();
    ctx.translate(1285, 628);
    ctx.rotate(-0.42 + (1 - bellIn) * 0.8 + swing);
    drawStainedPoly(
      ctx,
      [
        [10, -24],
        [-128, -8],
        [-112, 22],
        [10, 26],
      ],
      PALETTE.ruby,
      tex,
      { brightColor: PALETTE.rubyBright, leadWidth: 3.2 }
    );
    drawBronzeBell(ctx, -132, 4, 15, swing * 1.4);
    ctx.restore();
  }

  // Opening fade-in (fast 0.28s) + outgoing vertical lead-came wipe
  if (local < 0.28) {
    ctx.fillStyle = `rgba(14,16,25,${(1 - local / 0.28).toFixed(3)})`;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }
  if (t > 10.95) {
    drawLeadCameWipe(ctx, tex, invLerp(10.95, 11.45, t));
  }
}

function renderS2(ctx, tex, t) {
  const local = t - SHOTS.S2[0]; // 11.25 .. 22.05 (10.8s)
  // Motivated lateral track from Iron Duke -> Gilded Cardinal -> Venom Duchess
  const track = easeInOutCubic(invLerp(0.8, 9.6, local));
  const camX = lerp(608, 672, track);
  const camY = 358;
  const camZoom = 1.05;

  // Action trigger local times (global 17.30, 18.90, 20.25)
  const dukeHit = t - 17.3;
  const cardHit = t - 18.9;
  const duchHit = t - 20.25;

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 196, roseScale: 0.72, shaftAlpha: 0.14, parallaxX: (camX - 640) * -0.5 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.16 });

    // Three nobles seated behind banquet table
    const idleBreath = Math.sin(t * 2.2) * 0.03;

    // 1. Iron Duke (Left — slams fist onto table at 17.30s!)
    const dukeWindup = smoothstep(16.75, 17.18, t) * (1 - smoothstep(17.18, 17.32, t));
    const dukeSlam = smoothstep(17.18, 17.34, t);
    const dukeArmR = -0.35 - dukeWindup * 1.45 + dukeSlam * 0.95 + dampedOsc(dukeHit, 5, 6) * 0.14;
    drawNoble(ctx, tex, "duke", 272, TABLE_TOP_Y + 92, {
      scale: 1.06,
      facing: 1,
      torsoLean: 0.06 + dukeSlam * 0.16 + idleBreath,
      headTilt: -0.05 + dukeSlam * 0.14,
      hatWobble: dampedOsc(dukeHit, 4.2, 3.2) * 0.25,
      jawOpen: clamp(Math.sin(t * 4.5) * 0.18 + (dukeHit > 0 && dukeHit < 0.7 ? 0.55 : 0), 0, 0.75),
      armR: dukeArmR,
      forearmR: dukeSlam * 0.35,
      t,
    });

    // 2. Gilded Cardinal (Center — slams gold tax ledger shut at 18.90s!)
    const cardSnap = smoothstep(18.72, 18.92, t);
    drawNoble(ctx, tex, "cardinal", 640, TABLE_TOP_Y + 96, {
      scale: 1.06,
      facing: 1,
      torsoLean: -0.04 + cardSnap * 0.18 - idleBreath,
      headTilt: 0.08 + cardSnap * 0.14,
      hatWobble: dampedOsc(cardHit, 3.8, 3.0) * 0.32,
      jawOpen: cardHit > -0.2 && cardHit < 0.8 ? 0.45 : 0.08,
      armL: 0.35 + cardSnap * 0.55,
      armR: -0.45 + cardSnap * 0.85,
      forearmR: -0.3,
      t,
    });

    // 3. Venom Duchess (Right — tilts smoking poison chalice at 20.25s!)
    const duchLift = smoothstep(19.65, 20.3, t);
    drawNoble(ctx, tex, "duchess", 1004, TABLE_TOP_Y + 92, {
      scale: 1.06,
      facing: -1,
      torsoLean: -0.04 + duchLift * 0.12 + idleBreath,
      headTilt: -0.1 + duchLift * 0.18,
      hatWobble: dampedOsc(duchHit, 3.2, 2.5) * 0.22,
      jawOpen: duchHit > 0 ? 0.25 : 0,
      armR: -0.2 - duchLift * 0.88,
      forearmR: -0.25 - duchLift * 0.3,
      prop: "vial",
      t,
    });

    // Banquet table & reactive physical props
    drawBanquetTable(ctx, tex, {
      gobletBounce: clamp(dukeHit * 1.4, 0, 1),
      wineSplash: clamp(dukeHit * 1.3, 0, 1),
      ledgerSnap: cardSnap,
      coinBurst: clamp(cardHit * 1.25, 0, 1),
      poisonSmoke: clamp((t - 19.7) * 0.55, 0.12, 1),
      t,
    });

    drawAmbientDust(ctx, t, 0.85);
  });

  if (t < 11.45) {
    drawLeadCameWipe(ctx, tex, invLerp(10.95, 11.45, t));
  }
  if (t > 21.65) {
    drawGothicIris(ctx, 1 - invLerp(21.65, 22.05, t), 350);
  }
}

function renderS3(ctx, tex, t) {
  const local = t - SHOTS.S3[0]; // 22.05 .. 30.55 (8.5s)
  const push = easeInOutCubic(invLerp(0.0, 8.0, local));
  const camZoom = lerp(1.0, 1.09, push);

  // Dark Gothic lead background behind the 3 tall stained-glass triptych bays
  ctx.fillStyle = PALETTE.voidDark;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  const panels = [
    { kind: "duke", cx: 230, color: PALETTE.cobalt, shadowProp: "dagger", actT: 27.4 },
    { kind: "cardinal", cx: 640, color: PALETTE.plum, shadowProp: "sack", actT: 28.35 },
    { kind: "duchess", cx: 1050, color: PALETTE.venom, shadowProp: "vial", actT: 29.2 },
  ];

  // Hand-on-heart oath phase (25.3s+) vs sinister shadow-puppet betrayal phase (26.9s+)
  const oathHand = easeOutBack(invLerp(25.25, 26.05, t), 1.2);
  const shadowRise = easeInOutCubic(invLerp(26.85, 28.1, t));

  withCamera(ctx, 640, 350, camZoom, 0, () => {
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i];
      const pw = 342;
      const ph = 556;
      const topY = 58;

      // 1. Glowing stained-glass lancet panel backing
      drawLancetWindow(ctx, tex, p.cx, topY, pw, ph, p.color, 0.85);

      // Clip interior of this lancet bay so shadows and figures sit cleanly inside!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p.cx - pw * 0.5, topY + ph);
      ctx.lineTo(p.cx - pw * 0.5, topY + pw * 0.45);
      ctx.quadraticCurveTo(p.cx - pw * 0.5, topY + 28, p.cx, topY);
      ctx.quadraticCurveTo(p.cx + pw * 0.5, topY + 28, p.cx + pw * 0.5, topY + pw * 0.45);
      ctx.lineTo(p.cx + pw * 0.5, topY + ph);
      ctx.closePath();
      ctx.clip();

      // Sweeping internal colored light shaft
      drawLightShaft(
        ctx,
        p.cx - 40 + Math.sin(t * 0.9 + i) * 35,
        topY,
        120,
        p.cx + 30,
        topY + ph,
        240,
        PALETTE.goldBright,
        0.16
      );

      // 2. GIANT TREACHEROUS SHADOW PUPPET projected onto back stained glass!
      const actP = easeOutBack(invLerp(p.actT - 0.5, p.actT + 0.35, t), 1.1);
      const shadowScale = lerp(1.12, 1.32, shadowRise);
      const shadowShiftX = lerp(0, i === 2 ? -56 : 56, shadowRise);
      drawNoble(ctx, tex, p.kind, p.cx + shadowShiftX, topY + ph + 34, {
        scale: shadowScale,
        facing: i === 2 ? -1 : 1,
        torsoLean: -0.14 * shadowRise,
        headTilt: -0.18 * shadowRise,
        armR: -0.35 - actP * 1.85,
        forearmR: -0.25 - actP * 0.45,
        prop: shadowRise > 0.1 ? p.shadowProp : null,
        shadowMode: true,
        t,
      });

      // 3. PIOUS OATH-SWEARING NOBLE in foreground (hand pressed solemnly across heart!)
      const jawPulse =
        Math.max(0, Math.sin((t - 22.6 - i * 0.55) * 9.5)) *
        (t < 26.8 ? 0.55 : 0.2);
      drawNoble(ctx, tex, p.kind, p.cx - (i === 2 ? -14 : 14), topY + ph + 38, {
        scale: 1.06,
        facing: i === 2 ? -1 : 1,
        torsoLean: 0.08 * oathHand,
        headTilt: 0.14 * oathHand,
        hatWobble: Math.sin(t * 3 + i) * 0.06,
        jawOpen: jawPulse,
        armL: 0.22,
        // Positive armR swings INWARD across chest, positive forearmR folds hand right onto heart!
        armR: lerp(-0.1, 0.72, oathHand),
        forearmR: lerp(0.1, 1.25, oathHand),
        t,
      });

      ctx.restore();
    }

    drawAmbientDust(ctx, t, 0.7);
  });

  // Incoming Gothic iris from S2
  if (t < 22.4) {
    drawGothicIris(ctx, invLerp(22.05, 22.4, t), 350);
  }
  // Outgoing 3-panel shutter slam into S4!
  if (t > 30.15) {
    const slam = easeInOutCubic(invLerp(30.15, 30.55, t));
    drawLeadCameWipe(ctx, tex, slam * 0.5);
  }
}

function renderS4(ctx, tex, t) {
  const local = t - SHOTS.S4[0]; // 30.55 .. 40.50 (9.95s)
  // Low-angle heroic push-in toward the "Risen" King!
  const push = easeInOutCubic(invLerp(1.6, 8.8, local));
  const camZoom = lerp(1.04, 1.42, push);
  const camX = lerp(640, 668, push);
  const camY = lerp(356, 336, push);

  // Velvet curtain sweeps wide open right at 30.85s ("Lalu tirai beludru terbuka")
  const curtainOpen = easeOutCubic(invLerp(30.8, 32.75, t));
  const curtainSway = dampedOsc(t - 32.2, 1.4, 1.2);

  // Accusing stiff puppet arm rises slowly right at 36.65s!
  const pointArm = easeOutBack(invLerp(36.65, 38.4, t), 0.7);
  // Nutcracker jaw clacks during "Sang Raja duduk tegak" and "menghakimi"
  const jawOpen =
    clamp(
      Math.max(0, Math.sin((t - 34.3) * 10)) * smoothstep(34.1, 34.5, t) * (1 - smoothstep(35.3, 35.6, t)) +
        Math.max(0, Math.sin((t - 37.2) * 9)) * smoothstep(37.1, 37.4, t) * (1 - smoothstep(38.6, 39.0, t)),
      0,
      0.85
    );
  // Subtle golden marionette string glints in amber sunbeam above wrist!
  const stringAlpha = smoothstep(37.2, 38.2, t) * 0.85;

  // Outgoing whip-pan shift right onto S5!
  const whip = easeInOutCubic(invLerp(40.15, 40.5, t)) * 340;

  withCamera(ctx, camX + whip, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 224, roseScale: 0.92, shaftAlpha: 0.22 * curtainOpen + 0.05 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.24 * curtainOpen });
    drawThroneDais(ctx, tex, 640, { width: 420, showChair: true });

    drawGroundShadow(ctx, 640, DAIS_Y + 4, 88, 16, 0.56);
    drawKingPuppet(ctx, tex, 640, DAIS_Y, {
      scale: 1.1,
      slump: 0, // chillingly stiff upright!
      headDroop: 0.02 * Math.sin(t * 1.8),
      jawOpen,
      pointArm,
      wearCrown: true,
      stringAlpha,
      stringVib: smoothstep(37.8, 38.4, t) * 1.4,
      t,
    });

    // Dramatic amber spotlight beam flares behind throne as curtain parts
    if (curtainOpen > 0.1) {
      drawLightShaft(ctx, 640, 80, 180 * curtainOpen, 640, FLOOR_Y + 20, 460 * curtainOpen, PALETTE.amberGlow, 0.18 * curtainOpen);
    }

    drawAmbientDust(ctx, t, 1.0);
    drawVelvetCurtains(ctx, tex, curtainOpen, curtainSway);
  });
}

function renderS5(ctx, tex, t) {
  const local = t - SHOTS.S5[0]; // 40.50 .. 50.85 (10.35s)
  // Incoming whip-pan settle -> subtle parallax shift across chaotic courtroom!
  const whipIn = (1 - easeOutCubic(invLerp(40.5, 40.85, t))) * -260;
  const pan = easeInOutCubic(invLerp(0.5, 9.2, local));
  const camX = lerp(624, 668, pan) + whipIn;
  const camY = 358;
  const camZoom = lerp(1.06, 1.12, pan);

  // Deliberate comedic freeze-tension in the final 0.65s (50.25..50.85s) before snap-cut!
  const freezeFactor = 1 - smoothstep(50.15, 50.32, t);
  const panicWave = Math.sin(t * 11.5) * freezeFactor;

  const decreeLift = easeOutBack(invLerp(40.85, 41.7, t), 1.1);
  const pointPanic = easeOutCubic(invLerp(43.2, 43.9, t));

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 204, roseScale: 0.78, shaftAlpha: 0.16, parallaxX: (camX - 640) * -0.4 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.18 });

    // Left elevated dais holding the accusing Puppet King!
    drawThroneDais(ctx, tex, 246, { width: 320, showChair: true });
    drawGroundShadow(ctx, 246, DAIS_Y + 4, 78, 15, 0.54);
    drawKingPuppet(ctx, tex, 246, DAIS_Y, {
      scale: 0.98,
      slump: 0,
      headDroop: 0.05,
      jawOpen: 0.35 * Math.abs(Math.sin(t * 6)) * freezeFactor,
      pointArm: 0.92,
      scrollArm: decreeLift,
      wearCrown: true,
      stringAlpha: 0.42,
      t,
    });

    // Right floor: 3 Panicked Nobles pointing fingers at each other & tossing evidence!
    const throwDuke = invLerp(45.3, 46.15, t);
    const throwDuch = invLerp(46.6, 47.45, t);
    const throwCard = invLerp(47.7, 48.6, t);

    // Duke (front-left of noble cluster)
    drawGroundShadow(ctx, 738, FLOOR_Y + 4, 52, 11, 0.52);
    drawNoble(ctx, tex, "duke", 738, FLOOR_Y, {
      scale: 0.96,
      facing: -1,
      torsoLean: -0.18 + panicWave * 0.06,
      headTilt: -0.15 + pointPanic * 0.25,
      hatWobble: panicWave * 0.28,
      jawOpen: 0.55 * freezeFactor,
      armL: -0.7 * pointPanic,
      armR: -0.2 - pointPanic * 1.1 + throwDuke * 0.85,
      forearmR: -0.35,
      prop: throwDuke < 0.25 ? "dagger" : null,
      t,
    });

    // Cardinal (center of noble cluster, pointing furiously at Duchess!)
    drawGroundShadow(ctx, 898, FLOOR_Y + 4, 52, 11, 0.52);
    drawNoble(ctx, tex, "cardinal", 898, FLOOR_Y, {
      scale: 0.98,
      facing: 1,
      torsoLean: 0.14 - panicWave * 0.07,
      headTilt: -0.12,
      hatWobble: -panicWave * 0.36,
      jawOpen: 0.65 * freezeFactor,
      armL: -0.6 * pointPanic,
      armR: -0.35 - pointPanic * 1.05 + throwCard * 0.9,
      forearmR: -0.2,
      prop: throwCard < 0.25 ? "sack" : null,
      t,
    });

    // Duchess (far right, pointing furiously back at Duke & tossing poison vial!)
    drawGroundShadow(ctx, 1054, FLOOR_Y + 4, 48, 11, 0.52);
    drawNoble(ctx, tex, "duchess", 1054, FLOOR_Y, {
      scale: 0.96,
      facing: -1,
      torsoLean: -0.12 + panicWave * 0.05,
      headTilt: 0.14,
      hatWobble: panicWave * 0.3,
      jawOpen: 0.45 * freezeFactor,
      armL: -0.5 * pointPanic,
      armR: -0.25 - pointPanic * 1.15 + throwDuch * 0.95,
      forearmR: -0.3,
      prop: throwDuch < 0.25 ? "vial" : null,
      t,
    });

    // Incriminating evidence piling up on the chessboard floor!
    drawFloorEvidence(ctx, tex, t, {
      daggerT: invLerp(45.45, 46.25, t),
      vialT: invLerp(46.75, 47.55, t),
      scrollT: invLerp(47.85, 48.7, t),
      baseX: 545,
    });

    drawAmbientDust(ctx, t, 0.9);
  });
}

function renderS6(ctx, tex, t) {
  // =========================================================================
  // SIGNATURE SHOT: THE POP-UP CATHEDRAL REVEAL (50.85 .. 63.15s)
  // Macro vibrating golden string -> Pull-back -> 2.5D Hinged Triptych Unfold
  // -> Sang Badut revealed working BOTH the King & the 3 Nobles on strings!
  // =========================================================================
  const local = t - SHOTS.S6[0];

  // 1. Continuous dramatic camera choreography:
  // 50.85..52.10: Tight macro on vibrating gold thread above King's wrist
  // 52.10..54.50: Pull back to frame full stained-glass cathedral screen
  // 54.50..59.00: Pull wide & crane slightly up as monumental doors unfold!
  const pull1 = easeInOutCubic(invLerp(1.15, 3.65, local));
  const crane2 = easeInOutCubic(invLerp(3.65, 8.2, local));
  const camZoom = lerp(lerp(2.28, 1.06, pull1), 0.95, crane2);
  const camX = lerp(708, 640, pull1);
  const camY = lerp(lerp(362, 360, pull1), 342, crane2);

  // Monumental 2.5D Pop-Up Triptych Fold: 54.40s .. 57.55s!
  const foldRaw = invLerp(54.4, 57.55, t);
  const foldProgress = clamp(
    easeInOutCubic(foldRaw) + dampedOsc(t - 57.55, 2.2, 4.5) * 0.035,
    0,
    1
  );

  // Dual puppeteering motion once revealed (57.5s .. 63.15s)
  const pupL = Math.sin((t - 57.4) * 3.1) * smoothstep(56.4, 58.2, t);
  const pupR = Math.sin((t - 58.6) * 3.8) * smoothstep(58.8, 60.2, t);
  const stringVib = dampedOsc(t - 50.92, 16, 2.2) * 9.5;

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 200, roseScale: 0.85, shaftAlpha: 0.14 });
    drawCathedralFloor(ctx, tex, {
      causticShift: Math.sin(foldProgress * Math.PI * 0.5) * 140,
      causticAlpha: 0.24 + foldProgress * 0.14,
    });

    // MONUMENTAL 2.5D FOLDING STAINED-GLASS TRIPTYCH + SANG BADUT ON CATWALK BEHIND IT!
    let jesterAnchors = null;
    drawPopUpTriptychStage(ctx, tex, t, foldProgress, () => {
      // Sang Badut standing proudly on the elevated wooden catwalk (full 3-horn cap unclipped!)
      const appear = easeOutBack(invLerp(54.8, 56.6, t), 1.1);
      const yLift = (1 - appear) * 44;
      jesterAnchors = drawJester(ctx, tex, 640, CATWALK_Y + 12 + yLift, {
        scale: 0.70,
        facing: 1,
        bow: 0.04,
        headTilt: Math.sin(t * 2.4) * 0.12,
        hornSway: Math.sin(t * 4.2) * 0.42 + pupL * 0.32,
        // Wide confident puppeteer stance: left arm OUT left (+), right arm OUT right (-)
        leftArm: 0.88 + pupL * 0.22,
        leftForearm: -0.35 + pupL * 0.16,
        rightArm: -0.88 + pupR * 0.24,
        rightForearm: 0.35 - pupR * 0.18,
        grin: 1.0,
        holdCrosses: true,
        crossTiltL: pupL * 0.38,
        crossTiltR: pupR * 0.42,
        breath: Math.sin(t * 2.6),
      });
    });

    // Throne dais & Puppet King directly below left control cross!
    drawThroneDais(ctx, tex, 640, { width: 380, showChair: true });
    drawGroundShadow(ctx, 640, DAIS_Y + 4, 82, 15, 0.54);
    drawKingPuppet(ctx, tex, 640, DAIS_Y, {
      scale: 0.96,
      slump: 0,
      headDroop: pupL * 0.18,
      jawOpen: Math.max(0, pupL) * 0.65,
      pointArm: 0.85 + pupL * 0.28,
      wearCrown: true,
      // During macro intro (before fold opens) show single taut vertical golden string going UP;
      // once doors unfold, fan strings directly from Sang Badut's live control crosses!
      stringAlpha: 1 - smoothstep(54.5, 55.6, t),
      stringVib,
      t,
    });

    // Three Nobles flanking the dais — VISIBLY PULLED BY SANG BADUT'S RIGHT CONTROL CROSS!
    const nobleDance = smoothstep(58.5, 60.2, t);
    const nWave = Math.sin(t * 4.2) * nobleDance;

    drawGroundShadow(ctx, 210, FLOOR_Y + 4, 46, 10, 0.5);
    drawNoble(ctx, tex, "duke", 210, FLOOR_Y, {
      scale: 0.88,
      facing: 1,
      torsoLean: nWave * 0.14,
      headTilt: -nWave * 0.18,
      hatWobble: nWave * 0.32,
      armR: -0.62 - Math.abs(nWave) * 0.65,
      forearmR: -0.2,
      stringAlpha: 0,
      t,
    });

    drawGroundShadow(ctx, 976, FLOOR_Y + 4, 46, 10, 0.5);
    drawNoble(ctx, tex, "cardinal", 976, FLOOR_Y, {
      scale: 0.88,
      facing: -1,
      torsoLean: -nWave * 0.14,
      headTilt: nWave * 0.2,
      hatWobble: -nWave * 0.38,
      armR: -0.62 - Math.abs(nWave) * 0.65,
      forearmR: -0.2,
      stringAlpha: 0,
      t,
    });

    drawGroundShadow(ctx, 1114, FLOOR_Y + 4, 42, 10, 0.5);
    drawNoble(ctx, tex, "duchess", 1114, FLOOR_Y, {
      scale: 0.86,
      facing: -1,
      torsoLean: nWave * 0.12,
      headTilt: -nWave * 0.16,
      hatWobble: nWave * 0.3,
      armR: -0.66 - Math.abs(nWave) * 0.6,
      forearmR: -0.2,
      stringAlpha: 0,
      t,
    });

    // Sweeping sunlit golden puppet strings anchored DIRECTLY to Sang Badut's live Left & Right Crosses!
    if (foldProgress > 0.25 && jesterAnchors) {
      const sa = smoothstep(0.25, 0.72, foldProgress) * 0.86;
      const cl = jesterAnchors.leftCross;
      const cr = jesterAnchors.rightCross;

      // Left control cross -> Puppet King's crown & pointing wrist + Duke's raised gauntlet
      drawMarionetteString(ctx, cl.x - 24, cl.y, 268, FLOOR_Y - 118, { alpha: sa * 0.88, width: 1.35 });
      drawMarionetteString(ctx, cl.x, cl.y, 636, DAIS_Y - 222, { alpha: sa, width: 1.45 });
      drawMarionetteString(ctx, cl.x + 26, cl.y, 756, DAIS_Y - 156, { alpha: sa, vibAmp: stringVib * 0.2, vibPhase: t * 40, width: 1.5 });
      // Right control cross -> Cardinal's raised wrist/mitre & Duchess's raised wrist/hennin!
      drawMarionetteString(ctx, cr.x - 22, cr.y, 922, FLOOR_Y - 120, { alpha: sa * 0.92, width: 1.35 });
      drawMarionetteString(ctx, cr.x + 6, cr.y, 976, FLOOR_Y - 240, { alpha: sa * 0.82, width: 1.25 });
      drawMarionetteString(ctx, cr.x + 28, cr.y, 1062, FLOOR_Y - 118, { alpha: sa * 0.9, width: 1.35 });
    }

    drawAmbientDust(ctx, t, 1.15, foldProgress * 28);
  });
}

function renderS7(ctx, tex, t) {
  const local = t - SHOTS.S7[0]; // 63.15 .. 72.70 (9.55s)
  // Medium-tight 2-plane composition: Brass Shears foreground + collapsing puppets midground
  const camZoom = lerp(1.14, 1.04, easeInOutCubic(invLerp(0.0, 8.5, local)));
  const camX = lerp(632, 656, easeInOutCubic(invLerp(0.0, 8.5, local)));
  const camY = lerp(346, 376, easeInOutCubic(invLerp(2.5, 8.5, local)));

  // Three exact SNIP timestamps!
  const snips = [63.75, 64.6, 65.45];
  const cut1 = t >= snips[0];
  const cut2 = t >= snips[1];
  const cut3 = t >= snips[2];

  // Collapse reactions right after each cut
  const kingSlump = easeOutBack(invLerp(63.82, 64.65, t), 0.7);
  const dukeFall = easeOutBounce(invLerp(67.6, 68.55, t));
  const cardFall = easeOutBounce(invLerp(68.45, 69.35, t));
  const duchFall = easeOutBounce(invLerp(69.25, 70.15, t));

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 204, roseScale: 0.82, shaftAlpha: 0.16 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.22 });

    // Dais on left-center with slumping Puppet King
    drawThroneDais(ctx, tex, 310, { width: 320, showChair: true });
    drawGroundShadow(ctx, 310, DAIS_Y + 4, 80, 15, 0.54);
    drawKingPuppet(ctx, tex, 310, DAIS_Y, {
      scale: 0.98,
      slump: kingSlump,
      headDroop: lerp(0.02, 0.78, kingSlump),
      jawOpen: kingSlump * 0.75,
      pointArm: lerp(0.9, 0.0, kingSlump),
      wearCrown: t < 66.55,
      crownTilt: kingSlump * 0.55,
      t,
    });

    // Evidence already strewn across the floor beneath the nobles!
    drawFloorEvidence(ctx, tex, t, { daggerT: 1, vialT: 1, scrollT: 1, baseX: 785 });

    // Three Nobles tumbling into a comedic paper-cut heap atop their own evidence!
    drawGroundShadow(ctx, 735, FLOOR_Y + 4, 62, 12, 0.52);
    drawNoble(ctx, tex, "duke", 735 + dukeFall * 14, FLOOR_Y + dukeFall * 8, {
      scale: 0.94,
      facing: 1,
      collapse: dukeFall,
      hatWobble: dukeFall * 0.65,
      jawOpen: 0.6,
      armR: -0.9 + dukeFall * 1.4,
      t,
    });

    drawGroundShadow(ctx, 880, FLOOR_Y + 4, 62, 12, 0.52);
    drawNoble(ctx, tex, "cardinal", 880 - cardFall * 22, FLOOR_Y + cardFall * 12, {
      scale: 0.94,
      facing: -1,
      collapse: cardFall * 0.92,
      hatWobble: -cardFall * 0.85,
      jawOpen: 0.7,
      armR: -0.8 + cardFall * 1.3,
      t,
    });

    drawGroundShadow(ctx, 1020, FLOOR_Y + 4, 58, 12, 0.52);
    drawNoble(ctx, tex, "duchess", 1020 - duchFall * 34, FLOOR_Y + duchFall * 10, {
      scale: 0.92,
      facing: -1,
      collapse: duchFall * 0.86,
      hatWobble: duchFall * 0.75,
      jawOpen: 0.5,
      armR: -0.7 + duchFall * 1.2,
      t,
    });

    // Hollow Golden Crown tumbles off King (66.55s) and rolls right across the foreground into S8!
    if (t >= 66.55) {
      const dt = t - 66.55;
      let cx = 345;
      let cy = DAIS_Y - 195;
      let crot = 0.6;
      if (dt < 0.35) {
        const u = dt / 0.35;
        cx = lerp(345, 420, u);
        cy = lerp(DAIS_Y - 195, DAIS_Y - 6, u * u);
        crot = lerp(0.6, 2.2, u);
      } else if (dt < 0.85) {
        const u = (dt - 0.35) / 0.5;
        cx = lerp(420, 515, u);
        cy = lerp(DAIS_Y - 6, FLOOR_Y - 8, u) - Math.sin(u * Math.PI) * 58;
        crot = lerp(2.2, 4.4, u);
      } else {
        // Rolling smoothly left-to-right across the foreground floor (angle = dist / R)!
        const rollDist = (dt - 0.85) * 165;
        cx = 515 + rollDist;
        cy = FLOOR_Y - 8;
        crot = 4.4 + rollDist / 34;
      }
      drawGroundShadow(ctx, cx, Math.min(FLOOR_Y + 4, cy + 10), 34, 8, 0.5);
      drawCrown(ctx, tex, cx, cy, { scale: 0.96, rot: crot, glow: 0.24 });
    }

    // 3 Vertical Foreground Golden Strings being SNIPPED sequentially!
    const stringXs = [430, 565, 700];
    const cuts = [cut1, cut2, cut3];
    for (let i = 0; i < 3; i++) {
      const sx = stringXs[i];
      if (!cuts[i]) {
        const vib = Math.sin(t * 24 + i * 2) * 1.8;
        drawMarionetteString(ctx, sx, 0, sx, 680, { alpha: 0.92, vibAmp: vib, vibPhase: t * 40, width: 2.0 });
      } else {
        const dt = t - snips[i];
        // Upper severed end whips rapidly upward with curling recoil!
        const recoilY = Math.max(-40, 260 - easeOutCubic(clamp(dt * 1.9, 0, 1)) * 310);
        const whipSag = dampedOsc(dt, 9.0, 3.8) * 34;
        if (recoilY > 0) {
          drawMarionetteString(ctx, sx, 0, sx + whipSag * 0.4, recoilY, { alpha: 0.85 * Math.exp(-dt * 0.8), sag: whipSag, width: 1.8 });
        }
        // Lower severed end flutters downward
        const fallY = 275 + easeInOutCubic(clamp(dt * 0.9, 0, 1)) * 360;
        drawMarionetteString(ctx, sx - whipSag * 0.3, fallY, sx, Math.min(FLOOR_Y + 20, fallY + 180), {
          alpha: 0.72 * Math.exp(-dt * 0.7),
          sag: -whipSag * 0.5,
          width: 1.6,
        });
        // Golden metallic spark burst right at the snip point!
        if (dt < 0.35) {
          const sp = dt / 0.35;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + i;
            const d = sp * 48;
            ctx.globalAlpha = 1 - sp;
            ctx.fillStyle = PALETTE.goldBright;
            ctx.beginPath();
            ctx.arc(sx + Math.cos(a) * d, 265 + Math.sin(a) * d, 3.5 * (1 - sp), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }

    drawAmbientDust(ctx, t, 1.05);
  });

  // FOREGROUND ORNATE BRASS SHEARS gliding across the 3 strings (enters 63.2s, exits 66.4s)
  if (t < 66.8) {
    const enter = easeOutCubic(invLerp(63.15, 63.55, t));
    const exit = easeInOutCubic(invLerp(65.75, 66.65, t));
    // Target X tracks pixel-perfectly onto screen positions of strings 0, 1, 2!
    let shearX = 322;
    if (t < 64.15) shearX = lerp(180, 322, enter);
    else if (t < 65.0) shearX = lerp(322, 474, easeInOutCubic(invLerp(64.1, 64.52, t)));
    else shearX = lerp(474, 628, easeInOutCubic(invLerp(64.95, 65.38, t)));
    shearX -= exit * 480;

    // Blade opening: anticipates wide open right before each SNIP, snaps sharply to 0 at snip!
    let openAng = 0.42;
    for (const st of snips) {
      if (Math.abs(t - st) < 0.36) {
        if (t < st) {
          openAng = lerp(0.18, 0.62, smoothstep(st - 0.34, st - 0.06, t));
        } else {
          openAng = lerp(0.0, 0.38, smoothstep(st, st + 0.22, t));
        }
      }
    }
    drawBrassShears(ctx, tex, shearX, 268 + exit * 120, { openAngle: openAng, rot: -0.08, scale: 1.08 });
  }
}

function renderS8(ctx, tex, t) {
  const local = t - SHOTS.S8[0]; // 72.70 .. 85.00 (12.3s)
  // Symmetrical slow pull-back under the glowing Rose Window (mirror of S1!)
  const pull = easeInOutCubic(invLerp(0.8, 9.6, local));
  const camZoom = lerp(1.26, 1.0, pull);
  const camX = 640;
  const camY = lerp(420, 355, pull);

  // Crown rolls in from left (72.70 -> 74.55s), bumps gently against Jester's curled shoe!
  const rollP = easeOutCubic(invLerp(72.7, 74.55, t));
  const wobble = dampedOsc(t - 74.55, 2.8, 2.6) * (t > 74.55 && t < 76.2 ? 1 : 0);

  // Jester bends & scoops crown (76.2 -> 77.6s), flicks it onto right jester horn (78.4 -> 78.95s)!
  const bendP = smoothstep(76.0, 76.85, t) * (1 - smoothstep(77.2, 78.0, t));
  const flickP = smoothstep(78.2, 78.6, t) * (1 - smoothstep(78.8, 79.35, t));
  const crownOnHorn = t >= 78.95;
  const bowP = easeInOutCubic(invLerp(80.35, 81.85, t));

  withCamera(ctx, camX, camY, camZoom, 0, () => {
    drawCathedralBackdrop(ctx, tex, t, { roseY: 238, roseScale: 0.94, roseGlow: 1.12, shaftAlpha: 0.22 });
    drawCathedralFloor(ctx, tex, { causticAlpha: 0.28 });
    drawThroneDais(ctx, tex, 640, { width: 420, showChair: false });

    // Sang Badut center stage on the stone floor in warm rose-window spotlight!
    drawGroundShadow(ctx, 640, FLOOR_Y + 4, 72, 14, 0.55);
    const jPose = {
      scale: 1.14,
      facing: 1,
      bow: bendP * 0.58 + bowP * 0.88,
      headTilt: -0.06 + Math.sin(t * 2.1) * 0.08 + flickP * -0.24 + bowP * 0.14,
      hornSway:
        Math.sin(t * 2.6) * 0.18 +
        dampedOsc(t - 78.95, 2.6, 1.3) * 0.45 +
        dampedOsc(t - 80.9, 2.0, 1.5) * 0.25,
      // Sweeping outward theatrical flourish arms (leftArm > 0 left, rightArm < 0 right!)
      leftArm: 0.42 + bowP * 0.95,
      leftForearm: -0.22 - bowP * 0.35,
      rightArm: -0.42 - bendP * 0.55 - flickP * 1.55 - bowP * 0.82,
      rightForearm: 0.22 - flickP * 0.35 + bowP * 0.35,
      grin: 1.0,
      blink: (t > 77.7 && t < 77.84) || (t > 81.9 && t < 82.04) ? 1 : 0,
      crownOnHorn,
      crownSwing: dampedOsc(t - 78.95, 2.4, 0.9) * 0.52 + Math.sin(t * 2.2) * 0.09,
      breath: Math.sin(t * 2.4),
    };
    drawJester(ctx, tex, 640, FLOOR_Y, jPose);

    // Free Hollow Crown before it lands on Sang Badut's horn tip at 78.95s!
    if (!crownOnHorn) {
      let cx, cy, crot;
      if (t < 76.85) {
        // Rolling in to stop cleanly right beside Jester's shoe
        const dist = rollP * 435;
        cx = 135 + dist;
        cy = FLOOR_Y - 8 - Math.abs(wobble) * 7;
        crot = dist / 34 + wobble * 0.26;
      } else if (t < 78.35) {
        // Scooped up smoothly in Jester's hand
        const u = easeInOutCubic(invLerp(76.85, 78.35, t));
        cx = lerp(570, 694, u);
        cy = lerp(FLOOR_Y - 8, 412, u);
        crot = lerp(0.18, -0.35, u);
      } else {
        // Graceful theatrical toss arc right onto the tip of his floppy right horn!
        const u = invLerp(78.35, 78.95, t);
        cx = lerp(694, 728, u);
        cy = lerp(412, 232, u) - Math.sin(u * Math.PI) * 110;
        crot = lerp(-0.35, Math.PI * 2.12, u);
      }
      if (t < 76.95) drawGroundShadow(ctx, cx, FLOOR_Y + 2, 34, 8, 0.48);
      drawCrown(ctx, tex, cx, cy, { scale: 0.88, rot: crot, glow: 0.26 });
    }

    drawAmbientDust(ctx, t, 1.2);
  });

  // Closing Gothic stained-glass shutter iris framing the TAMAT emblem (82.65 -> 85.00s)
  if (t > 82.65) {
    const closeP = invLerp(82.65, 84.3, t);
    // Soft theatrical veil behind closing credit emblem (keeps warm rose glow, never pure black)
    ctx.fillStyle = `rgba(11, 13, 21, ${(0.56 * smoothstep(0.0, 0.85, closeP)).toFixed(3)})`;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    drawGothicIris(ctx, lerp(1.0, 0.22, closeP), 352);
  }
}

/**
 * Pure deterministic master frame renderer: renders exact frame at time t (seconds).
 */
export function renderFrame(ctx, tex, t) {
  const sec = clamp(Number(t) || 0, 0, DUR);
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);

  if (sec < SHOTS.S1[1]) renderS1(ctx, tex, sec);
  else if (sec < SHOTS.S2[1]) renderS2(ctx, tex, sec);
  else if (sec < SHOTS.S3[1]) renderS3(ctx, tex, sec);
  else if (sec < SHOTS.S4[1]) renderS4(ctx, tex, sec);
  else if (sec < SHOTS.S5[1]) renderS5(ctx, tex, sec);
  else if (sec < SHOTS.S6[1]) renderS6(ctx, tex, sec);
  else if (sec < SHOTS.S7[1]) renderS7(ctx, tex, sec);
  else renderS8(ctx, tex, sec);

  // Subtle baked cathedral vignette
  ctx.drawImage(tex.vignette, 0, 0);
}

/**
 * Neutral studio Asset QA renderer for out/lookdev/plan.json ("assets" sheets).
 * Lets us inspect every character rig, pivot rivet, and folding stage view cleanly!
 */
export function renderAssetView(ctx, tex, asset, view) {
  // Clean neutral slate studio cyclorama with metric grid
  const bg = ctx.createRadialGradient(640, 320, 60, 640, 360, 740);
  bg.addColorStop(0, "#2A2F42");
  bg.addColorStop(1, "#141722");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Subtle ground reference plane & alignment crosshair
  ctx.strokeStyle = "rgba(245, 236, 215, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, FLOOR_Y);
  ctx.lineTo(1200, FLOOR_Y);
  ctx.moveTo(640, 60);
  ctx.lineTo(640, 660);
  ctx.stroke();

  if (asset === "jester") {
    drawGroundShadow(ctx, 640, FLOOR_Y + 4, 88, 16, 0.5);
    if (view === "front") {
      drawJester(ctx, tex, 640, FLOOR_Y, { scale: 1.55, leftArm: 0.36, rightArm: -0.36, grin: 0.9, hornSway: 0.1 });
    } else if (view === "action-strings") {
      drawJester(ctx, tex, 640, FLOOR_Y, {
        scale: 1.44,
        leftArm: 0.86,
        leftForearm: -0.32,
        rightArm: -0.86,
        rightForearm: 0.32,
        holdCrosses: true,
        crossTiltL: 0.22,
        crossTiltR: -0.22,
        hornSway: 0.4,
      });
    } else if (view === "bow") {
      drawJester(ctx, tex, 640, FLOOR_Y, {
        scale: 1.48,
        bow: 0.85,
        leftArm: 1.25,
        rightArm: -1.15,
        crownOnHorn: true,
        crownSwing: 0.25,
      });
    } else {
      // detail-head close-up
      drawJester(ctx, tex, 640, 860, { scale: 2.55, leftArm: 0.35, rightArm: -0.35, crownOnHorn: true, grin: 1.0, headTilt: -0.06 });
    }
  } else if (asset === "king-puppet") {
    if (view === "seated") {
      drawThroneDais(ctx, tex, 640, { width: 420, showChair: true });
      drawKingPuppet(ctx, tex, 640, DAIS_Y, { scale: 1.22, wearCrown: true });
    } else if (view === "pointing") {
      drawThroneDais(ctx, tex, 640, { width: 420, showChair: true });
      drawKingPuppet(ctx, tex, 640, DAIS_Y, {
        scale: 1.22,
        pointArm: 1.0,
        scrollArm: 0.95,
        jawOpen: 0.65,
        stringAlpha: 0.9,
      });
    } else if (view === "slumped") {
      drawThroneDais(ctx, tex, 640, { width: 420, showChair: true });
      drawKingPuppet(ctx, tex, 640, DAIS_Y, {
        scale: 1.22,
        slump: 0.9,
        headDroop: 0.62,
        jawOpen: 0.5,
        wearCrown: false,
      });
      drawCrown(ctx, tex, 760, FLOOR_Y - 6, { scale: 1.1, rot: 0.45 });
    } else {
      // detail-crown macro
      drawGroundShadow(ctx, 640, 480, 140, 26, 0.5);
      drawCrown(ctx, tex, 640, 470, { scale: 3.4, rot: 0, glow: 0.25 });
    }
  } else if (asset === "nobles") {
    if (view === "duke") {
      drawGroundShadow(ctx, 640, FLOOR_Y + 4, 80, 14, 0.5);
      drawNoble(ctx, tex, "duke", 640, FLOOR_Y, { scale: 1.55, armR: -0.8, prop: "dagger" });
    } else if (view === "cardinal") {
      drawGroundShadow(ctx, 640, FLOOR_Y + 4, 80, 14, 0.5);
      drawNoble(ctx, tex, "cardinal", 640, FLOOR_Y, { scale: 1.52, armR: -0.75, prop: "sack", jawOpen: 0.4 });
    } else if (view === "duchess") {
      drawGroundShadow(ctx, 640, FLOOR_Y + 4, 76, 14, 0.5);
      drawNoble(ctx, tex, "duchess", 640, FLOOR_Y, { scale: 1.52, facing: -1, armR: -0.85, prop: "vial" });
    } else {
      // lineup all three + shadow puppet preview
      drawNoble(ctx, tex, "duke", 320, FLOOR_Y, { scale: 1.22, facing: 1, prop: "dagger" });
      drawNoble(ctx, tex, "cardinal", 640, FLOOR_Y, { scale: 1.22, facing: 1, prop: "sack" });
      drawNoble(ctx, tex, "duchess", 960, FLOOR_Y, { scale: 1.22, facing: -1, prop: "vial" });
    }
  } else if (asset === "stage") {
    if (view === "closed-throne") {
      drawCathedralBackdrop(ctx, tex, 2.0);
      drawCathedralFloor(ctx, tex);
      drawPopUpTriptychStage(ctx, tex, 2.0, 0.0, null);
      drawThroneDais(ctx, tex, 640);
    } else if (view === "half-fold") {
      drawCathedralBackdrop(ctx, tex, 55.8);
      drawCathedralFloor(ctx, tex, { causticShift: 80, causticAlpha: 0.3 });
      drawPopUpTriptychStage(ctx, tex, 55.8, 0.48, () => {
        drawJester(ctx, tex, 640, CATWALK_Y + 12, { scale: 0.7, leftArm: 0.85, rightArm: -0.85, holdCrosses: true });
      });
      drawThroneDais(ctx, tex, 640);
    } else if (view === "open-catwalk") {
      drawCathedralBackdrop(ctx, tex, 59.5);
      drawCathedralFloor(ctx, tex, { causticShift: 140, causticAlpha: 0.36 });
      drawPopUpTriptychStage(ctx, tex, 59.5, 1.0, () => {
        drawJester(ctx, tex, 640, CATWALK_Y + 12, { scale: 0.7, leftArm: 0.88, leftForearm: -0.32, rightArm: -0.88, rightForearm: 0.32, holdCrosses: true });
      });
      drawThroneDais(ctx, tex, 640);
    } else {
      // rose-window detail
      ctx.drawImage(tex.roseWindow, 320, 40, 640, 640);
    }
  }

  // Crisp studio asset/view badge in top-left corner
  ctx.fillStyle = "rgba(12,14,22,0.82)";
  ctx.fillRect(24, 24, 430, 42);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(24, 24, 430, 42);
  ctx.fillStyle = PALETTE.ivory;
  ctx.font = "600 19px 'Cinzel', serif";
  ctx.fillText(`${asset.toUpperCase()}  —  ${view}`, 38, 51);
}
