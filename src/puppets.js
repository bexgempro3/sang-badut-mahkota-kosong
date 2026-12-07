/**
 * Articulated Paper-Cut & Stained-Glass Marionette Character & Hero Prop Rigs.
 *
 * Canvas 2D Y-down rotation convention (CRITICAL):
 *   A limb hanging straight down along (0, +L):
 *     +angle rotates CLOCKWISE  -> swings LEFT (-x)
 *     -angle rotates CCW        -> swings RIGHT (+x)
 *   Therefore for outward-opening natural arms:
 *     Left shoulder  (x < 0): leftArm  > 0 swings OUTWARD left
 *     Right shoulder (x > 0): rightArm < 0 swings OUTWARD right
 *   And to map world-up (0, -L) into a frame rotated by totalRot:
 *     local = (-Math.sin(totalRot) * L, -Math.cos(totalRot) * L)
 */

import { PALETTE } from "./palette.js";
import {
  drawStainedPoly,
  drawPaperPoly,
  drawBrassRivet,
  drawMarionetteString,
} from "./stainedGlass.js";

/**
 * Draw the Hollow Gothic Golden Crown (origin at center-bottom of crown band).
 */
export function drawCrown(ctx, tex, x, y, opts = {}) {
  const { scale = 1, rot = 0, glow = 0.16, shadow = true } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Back interior dark hollow rim (emphasizes "Mahkota Kosong")
  ctx.beginPath();
  ctx.ellipse(0, -10, 34, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#140E08";
  ctx.fill();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Rear crown spikes (darker burnished gold for 3D hollow depth)
  drawStainedPoly(
    ctx,
    [
      [-26, -12],
      [-21, -40],
      [-12, -20],
      [0, -48],
      [12, -20],
      [21, -40],
      [26, -12],
    ],
    PALETTE.goldDeep,
    tex,
    {
      brightColor: PALETTE.gold,
      deepColor: "#4F3308",
      leadWidth: 2.4,
      sheen: 0.12,
      shadow: false,
    }
  );

  // Front Gothic 5-spire crown body
  drawStainedPoly(
    ctx,
    [
      [-36, 0],
      [-39, -38],
      [-24, -22],
      [-18, -50],
      [-8, -26],
      [0, -58],
      [8, -26],
      [18, -50],
      [24, -22],
      [39, -38],
      [36, 0],
    ],
    PALETTE.gold,
    tex,
    {
      brightColor: PALETTE.goldBright,
      deepColor: PALETTE.goldDeep,
      leadWidth: 3.0,
      sheen: 0.36,
      glow,
      shadow,
      facets: [
        [[-36, -13], [36, -13]],
        [[-18, -13], [-18, -44]],
        [[0, -13], [0, -52]],
        [[18, -13], [18, -44]],
      ],
    }
  );

  // Spire tip golden pearls
  for (const [tx, ty] of [
    [-39, -40],
    [-18, -52],
    [0, -61],
    [18, -52],
    [39, -40],
  ]) {
    ctx.beginPath();
    ctx.arc(tx, ty, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Three stained-glass jewels on band
  for (const [gx, gy, col] of [
    [-20, -6.5, PALETTE.emeraldBright],
    [0, -6.5, PALETTE.rubyBright],
    [20, -6.5, PALETTE.emeraldBright],
  ]) {
    drawStainedPoly(
      ctx,
      [
        [gx, gy - 5.5],
        [gx + 5, gy],
        [gx, gy + 5.5],
        [gx - 5, gy],
      ],
      col,
      tex,
      { leadWidth: 1.8, sheen: 0.42, shadow: false }
    );
  }

  ctx.restore();
}

/**
 * Draw wooden marionette crucifix control bar with brass anchor eyelets.
 */
export function drawControlCross(ctx, x, y, opts = {}) {
  const { tilt = 0, scale = 1, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Main transverse timber beam
  drawPaperPoly(
    ctx,
    [
      [-64, -7],
      [64, -7],
      [60, 7],
      [-60, 7],
    ],
    PALETTE.woodMid,
    null,
    { strokeWidth: 2.6, shadow: true }
  );
  // Perpendicular crosspiece
  drawPaperPoly(
    ctx,
    [
      [-9, -24],
      [9, -24],
      [7, 22],
      [-7, 22],
    ],
    PALETTE.woodLight,
    null,
    { strokeWidth: 2.4, shadow: true }
  );

  drawBrassRivet(ctx, 0, 0, 4.5);
  for (const ax of [-50, -24, 24, 50]) {
    drawBrassRivet(ctx, ax, 2, 2.8);
  }
  ctx.restore();
}

/**
 * Small gleaming bronze jester bell.
 */
export function drawBronzeBell(ctx, x, y, r = 7.5, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
  gr.addColorStop(0, "#FFF4C8");
  gr.addColorStop(0.45, PALETTE.goldBright);
  gr.addColorStop(1, PALETTE.goldDeep);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-r * 0.65, r * 0.25);
  ctx.lineTo(r * 0.65, r * 0.25);
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, r * 0.25, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.lead;
  ctx.fill();
  ctx.restore();
}

/**
 * Draw Sang Badut (The Court Jester) — Hero Marionette Master.
 * Origin (x, y) is at feet center.
 * Convention: leftArm > 0 opens outward LEFT; rightArm < 0 opens outward RIGHT.
 * Returns exact local-stage anchor coordinates of his left/right control crosses!
 */
export function drawJester(ctx, tex, x, y, pose = {}) {
  const {
    scale = 1,
    facing = 1,
    bow = 0, // 0..1 deep theatrical bow
    headTilt = 0,
    leftArm = 0.28, // positive = outward left
    leftForearm = -0.22,
    rightArm = -0.28, // negative = outward right
    rightForearm = 0.22,
    hornSway = 0,
    grin = 0.8,
    blink = 0,
    crownOnHorn = false,
    crownSwing = 0,
    holdCrosses = false,
    crossTiltL = 0,
    crossTiltR = 0,
    breath = 0,
  } = pose;

  // Compute exact cross coordinates in parent stage space (for fanned golden strings in S6!)
  const waistY = -106 + breath * 2.5;
  const bowRad = bow * 0.56;
  const toParent = (lx, ly) => {
    // Rotate around waist (0, waistY) by bowRad, then scale & translate by (x, y)
    const rx = lx * Math.cos(bowRad) - ly * Math.sin(bowRad);
    const ry = lx * Math.sin(bowRad) + ly * Math.cos(bowRad) + waistY;
    return { x: x + rx * facing * scale, y: y + ry * scale };
  };
  const armEnd = (sx, sy, a1, a2, handLen = 58) => {
    const ex = sx - Math.sin(a1) * 48;
    const ey = sy + Math.cos(a1) * 48;
    const tot = a1 + a2;
    const hx = ex - Math.sin(tot) * handLen;
    const hy = ey + Math.cos(tot) * handLen;
    return toParent(hx, hy);
  };
  const anchors = {
    leftCross: armEnd(-26, -84, leftArm, leftForearm, 58),
    rightCross: armEnd(26, -84, rightArm, rightForearm, 58),
  };

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // --- LEGS & CURLED MEDIEVAL POULAINE SHOES (grounded firmly at y = 0) ---
  drawStainedPoly(
    ctx,
    [
      [-19, -108],
      [-2, -108],
      [-5, -16],
      [-21, -16],
    ],
    PALETTE.emerald,
    tex,
    {
      brightColor: PALETTE.emeraldBright,
      deepColor: PALETTE.emeraldDeep,
      leadWidth: 2.8,
      facets: [[[-19, -62], [-3, -62]]],
    }
  );
  drawStainedPoly(
    ctx,
    [
      [2, -108],
      [19, -108],
      [21, -16],
      [5, -16],
    ],
    PALETTE.ruby,
    tex,
    {
      brightColor: PALETTE.rubyBright,
      deepColor: PALETTE.rubyDeep,
      leadWidth: 2.8,
      facets: [[[3, -62], [19, -62]]],
    }
  );

  // Curled pointed shoes
  drawStainedPoly(
    ctx,
    [
      [-24, -18],
      [-4, -18],
      [-2, 0],
      [-38, 0],
      [-50, -13],
      [-42, -20],
      [-34, -8],
    ],
    PALETTE.rubyDeep,
    tex,
    { brightColor: PALETTE.ruby, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, -47, -15, 4.6, hornSway * 0.5);

  drawStainedPoly(
    ctx,
    [
      [4, -18],
      [24, -18],
      [44, -6],
      [56, -17],
      [48, -23],
      [38, -10],
      [28, 0],
      [2, 0],
    ],
    PALETTE.emeraldDeep,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, 52, -19, 4.6, -hornSway * 0.5);

  // --- WAIST PIVOT ---
  ctx.save();
  ctx.translate(0, waistY);
  ctx.rotate(bowRad);

  // --- LEFT ARM (drawn behind torso border, opens OUTWARD LEFT when leftArm > 0) ---
  ctx.save();
  ctx.translate(-26, -84);
  ctx.rotate(leftArm);
  drawStainedPoly(
    ctx,
    [
      [-10, -7],
      [10, -7],
      [8, 50],
      [-8, 50],
    ],
    PALETTE.emerald,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.6 }
  );
  ctx.translate(0, 48);
  ctx.rotate(leftForearm);
  drawStainedPoly(
    ctx,
    [
      [-8, -5],
      [8, -5],
      [6, 44],
      [-6, 44],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.5 }
  );
  // Pointed gold wrist cuff
  drawStainedPoly(
    ctx,
    [
      [-11, 36],
      [11, 36],
      [7, 45],
      [-7, 45],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.0 }
  );
  drawPaperPoly(
    ctx,
    [
      [-8, 43],
      [8, 43],
      [11, 58],
      [2, 64],
      [-9, 57],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.1 }
  );
  drawBrassRivet(ctx, 0, 0, 3.4);
  if (holdCrosses) {
    // Counter-rotate control cross so it stays nearly horizontal in world space!
    drawControlCross(ctx, 0, 58, { tilt: -(bowRad + leftArm + leftForearm) + crossTiltL, scale: 0.96 });
  }
  ctx.restore();

  // --- RIGHT ARM (opens OUTWARD RIGHT when rightArm < 0) ---
  ctx.save();
  ctx.translate(26, -84);
  ctx.rotate(rightArm);
  drawStainedPoly(
    ctx,
    [
      [-10, -7],
      [10, -7],
      [8, 50],
      [-8, 50],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.6 }
  );
  ctx.translate(0, 48);
  ctx.rotate(rightForearm);
  drawStainedPoly(
    ctx,
    [
      [-8, -5],
      [8, -5],
      [6, 44],
      [-6, 44],
    ],
    PALETTE.emerald,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.5 }
  );
  drawStainedPoly(
    ctx,
    [
      [-11, 36],
      [11, 36],
      [7, 45],
      [-7, 45],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.0 }
  );
  drawPaperPoly(
    ctx,
    [
      [-8, 43],
      [8, 43],
      [11, 58],
      [2, 64],
      [-9, 57],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.1 }
  );
  drawBrassRivet(ctx, 0, 0, 3.4);
  if (holdCrosses) {
    drawControlCross(ctx, 0, 58, { tilt: -(bowRad + rightArm + rightForearm) + crossTiltR, scale: 0.96 });
  }
  ctx.restore();

  // --- MOTLEY HARLEQUIN DOUBLET TORSO (Crisp tapered silhouette) ---
  drawStainedPoly(
    ctx,
    [
      [-32, -96],
      [0, -98],
      [0, 6],
      [-22, 6],
    ],
    PALETTE.ruby,
    tex,
    {
      brightColor: PALETTE.rubyBright,
      deepColor: PALETTE.rubyDeep,
      leadWidth: 3.0,
      facets: [
        [[-30, -66], [0, -48]],
        [[-26, -28], [0, -48]],
        [[-24, -28], [0, -10]],
      ],
    }
  );
  drawStainedPoly(
    ctx,
    [
      [0, -98],
      [32, -96],
      [22, 6],
      [0, 6],
    ],
    PALETTE.emerald,
    tex,
    {
      brightColor: PALETTE.emeraldBright,
      deepColor: PALETTE.emeraldDeep,
      leadWidth: 3.0,
      facets: [
        [[30, -66], [0, -48]],
        [[26, -28], [0, -48]],
        [[24, -28], [0, -10]],
      ],
    }
  );

  // Brass shoulder pivot rivets cleanly on top of doublet corners
  drawBrassRivet(ctx, -26, -84, 3.8);
  drawBrassRivet(ctx, 26, -84, 3.8);

  // Gold filigree belt & jagged harlequin peplum tails
  drawStainedPoly(
    ctx,
    [
      [-24, -10],
      [24, -10],
      [23, -1],
      [-23, -1],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.2 }
  );
  for (let i = -2; i <= 2; i++) {
    const bx = i * 10.5;
    drawStainedPoly(
      ctx,
      [
        [bx - 6.5, -1],
        [bx + 6.5, -1],
        [bx, 24],
      ],
      i % 2 === 0 ? PALETTE.gold : i < 0 ? PALETTE.emerald : PALETTE.ruby,
      tex,
      { leadWidth: 2.2 }
    );
  }
  drawBrassRivet(ctx, 0, -5, 4.0);

  // --- JAGGED FOOL'S COLLAR WITH BRONZE BELLS ---
  drawStainedPoly(
    ctx,
    [
      [-44, -92],
      [-30, -66],
      [-16, -85],
      [0, -62],
      [16, -85],
      [30, -66],
      [44, -92],
      [24, -104],
      [-24, -104],
    ],
    PALETTE.gold,
    tex,
    {
      brightColor: PALETTE.goldBright,
      deepColor: PALETTE.goldDeep,
      leadWidth: 2.6,
      facets: [
        [[0, -102], [0, -63]],
        [[-20, -100], [-30, -68]],
        [[20, -100], [30, -68]],
      ],
    }
  );
  drawBronzeBell(ctx, -30, -64, 4.4, hornSway * 0.4);
  drawBronzeBell(ctx, 0, -59, 4.8, -hornSway * 0.3);
  drawBronzeBell(ctx, 30, -64, 4.4, hornSway * 0.4);

  // Neck rivet neatly tucked on collar below chin!
  drawBrassRivet(ctx, 0, -96, 3.6);

  // --- SCULPTED GOTHIC HEAD & 3-HORN JESTER HOOD ---
  ctx.save();
  ctx.translate(0, -104);
  ctx.rotate(headTilt);

  // Pointed theatrical face silhouette with half-face chiaroscuro shading
  drawPaperPoly(
    ctx,
    [
      [-20, -44],
      [20, -44],
      [24, -22],
      [16, -4],
      [0, 5],
      [-16, -4],
      [-24, -22],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.5 }
  );
  // Subtle chiaroscuro shadow facet on left cheek (medieval woodcut relief)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-20, -44);
  ctx.lineTo(0, -44);
  ctx.lineTo(-2, -16);
  ctx.lineTo(0, 5);
  ctx.lineTo(-16, -4);
  ctx.lineTo(-24, -22);
  ctx.closePath();
  ctx.fillStyle = "rgba(138, 114, 78, 0.22)";
  ctx.fill();
  ctx.restore();

  // Expressive sly almond eyes + arched brows + sharp bridge nose
  const eyeH = blink > 0.5 ? 0.7 : 3.8;
  ctx.fillStyle = PALETTE.lead;
  ctx.beginPath();
  ctx.ellipse(-9, -24, 5.2, eyeH, -0.22, 0, Math.PI * 2);
  ctx.ellipse(9.5, -24, 5.2, eyeH, 0.22, 0, Math.PI * 2);
  ctx.fill();
  if (blink <= 0.5) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(-8, -25, 1.6, 0, Math.PI * 2);
    ctx.arc(10.5, -25, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-17, -30);
  ctx.quadraticCurveTo(-9, -37, -2, -29);
  ctx.moveTo(2, -29);
  ctx.quadraticCurveTo(10, -37, 18, -30);
  // Sharp theatrical nose
  ctx.moveTo(0, -28);
  ctx.lineTo(2.5, -16);
  ctx.lineTo(-2.5, -15);
  ctx.stroke();

  // Cheeky theatrical ruby smirk
  ctx.strokeStyle = PALETTE.rubyDeep;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-11 * grin - 3, -9);
  ctx.quadraticCurveTo(1, 0 - grin * 2, 12 * grin + 4, -11);
  ctx.stroke();

  // Hood cap base
  drawStainedPoly(
    ctx,
    [
      [-26, -34],
      [-12, -58],
      [12, -58],
      [26, -34],
      [16, -42],
      [0, -46],
      [-16, -42],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.8 }
  );

  // Left floppy horn (emerald)
  ctx.save();
  ctx.translate(-14, -52);
  ctx.rotate(-0.55 + hornSway * 0.25);
  drawStainedPoly(
    ctx,
    [
      [-8, 6],
      [-16, -36],
      [-46, -48],
      [-34, -22],
      [8, -6],
    ],
    PALETTE.emerald,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.7 }
  );
  drawBronzeBell(ctx, -48, -48, 7.2, hornSway * 0.8);
  ctx.restore();

  // Center upright crest horn (gold)
  ctx.save();
  ctx.translate(0, -56);
  ctx.rotate(hornSway * 0.16);
  drawStainedPoly(
    ctx,
    [
      [-9, 4],
      [-4, -40],
      [13, -52],
      [11, -22],
      [9, 4],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, 14, -53, 6.8, -hornSway * 0.7);
  ctx.restore();

  // Right floppy horn (ruby) — holds the Hollow Crown in S8!
  ctx.save();
  ctx.translate(14, -52);
  ctx.rotate(0.55 + hornSway * 0.3);
  drawStainedPoly(
    ctx,
    [
      [-8, -6],
      [34, -24],
      [54, -44],
      [20, -34],
      [8, 6],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.7 }
  );
  if (crownOnHorn) {
    ctx.save();
    ctx.translate(55, -43);
    ctx.rotate(0.32 + crownSwing);
    drawCrown(ctx, tex, 0, 26, { scale: 0.72, rot: Math.PI * 0.08, glow: 0.28 });
    ctx.restore();
  } else {
    drawBronzeBell(ctx, 56, -45, 7.4, -hornSway * 0.9);
  }
  ctx.restore();

  ctx.restore(); // end head
  ctx.restore(); // end waist
  ctx.restore(); // end root
  return anchors;
}

/**
 * Draw the Dead/Puppet King seated on the throne.
 */
export function drawKingPuppet(ctx, tex, x, y, pose = {}) {
  const {
    scale = 1,
    slump = 0,
    headDroop = 0,
    jawOpen = 0,
    pointArm = 0,
    scrollArm = 0,
    wearCrown = true,
    crownTilt = 0,
    crownOffsetX = 0,
    crownOffsetY = 0,
    stringAlpha = 0,
    stringVib = 0,
    t = 0,
  } = pose;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Seated royal robe skirt grounded on dais
  drawStainedPoly(
    ctx,
    [
      [-54, -74],
      [54, -74],
      [70, 0],
      [-70, 0],
    ],
    PALETTE.rubyDeep,
    tex,
    {
      brightColor: PALETTE.ruby,
      deepColor: "#330710",
      leadWidth: 3.4,
      facets: [
        [[-24, -74], [-30, 0]],
        [[24, -74], [30, 0]],
        [[-58, -34], [58, -34]],
      ],
    }
  );
  // Embroidered gold royal stole
  drawStainedPoly(
    ctx,
    [
      [-13, -74],
      [13, -74],
      [17, 0],
      [-17, 0],
    ],
    PALETTE.gold,
    tex,
    {
      brightColor: PALETTE.goldBright,
      leadWidth: 2.6,
      facets: [[[-14, -36], [14, -36]]],
    }
  );

  // Torso pivot
  ctx.save();
  ctx.translate(0, -70);
  ctx.rotate(slump * 0.48);

  // Broad royal crimson doublet with stained-glass diamond chest
  drawStainedPoly(
    ctx,
    [
      [-58, -116],
      [58, -116],
      [48, 6],
      [-48, 6],
    ],
    PALETTE.ruby,
    tex,
    {
      brightColor: PALETTE.rubyBright,
      deepColor: PALETTE.rubyDeep,
      leadWidth: 3.4,
      facets: [
        [[0, -116], [0, 6]],
        [[-52, -60], [52, -60]],
        [[-48, -114], [0, -60]],
        [[48, -114], [0, -60]],
      ],
    }
  );
  // Gold waist sash & royal medallion
  drawStainedPoly(
    ctx,
    [
      [-50, -12],
      [50, -12],
      [48, 4],
      [-48, 4],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.4 }
  );

  // White cut-paper ermine capelet with tailored scallops & spots
  drawPaperPoly(
    ctx,
    [
      [-60, -118],
      [60, -118],
      [66, -82],
      [34, -72],
      [0, -82],
      [-34, -72],
      [-66, -82],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.6 }
  );
  ctx.fillStyle = PALETTE.lead;
  for (const [ex, ey] of [
    [-44, -95],
    [-22, -89],
    [0, -96],
    [22, -89],
    [44, -95],
  ]) {
    ctx.beginPath();
    ctx.moveTo(ex, ey - 5);
    ctx.lineTo(ex + 3.2, ey + 5);
    ctx.lineTo(ex - 3.2, ey + 5);
    ctx.closePath();
    ctx.fill();
  }

  // --- LEFT ARM (lifts parchment royal decree cleanly outward-left in S5!) ---
  ctx.save();
  ctx.translate(-46, -96);
  // Positive rotation swings left arm OUTWARD left!
  ctx.rotate(0.18 + scrollArm * 0.95 + slump * 0.25);
  drawStainedPoly(
    ctx,
    [
      [-11, -8],
      [11, -8],
      [9, 58],
      [-9, 58],
    ],
    PALETTE.rubyDeep,
    tex,
    { brightColor: PALETTE.ruby, leadWidth: 2.8 }
  );
  ctx.translate(0, 56);
  ctx.rotate(0.15 + scrollArm * 0.72);
  drawPaperPoly(
    ctx,
    [
      [-8, -6],
      [8, -6],
      [9, 44],
      [-9, 44],
    ],
    PALETTE.parchment,
    tex,
    { strokeWidth: 2.3 }
  );
  if (scrollArm > 0.15) {
    ctx.save();
    ctx.translate(-6, 42);
    ctx.rotate(-1.25);
    drawPaperPoly(
      ctx,
      [
        [-28, -42],
        [28, -42],
        [30, 18],
        [-30, 18],
      ],
      PALETTE.parchmentLight,
      tex,
      { strokeWidth: 2.4 }
    );
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 2;
    for (let ly = -30; ly <= -4; ly += 8) {
      ctx.beginPath();
      ctx.moveTo(-18, ly);
      ctx.lineTo(18, ly);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(12, 6, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.rubyBright;
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }
  drawBrassRivet(ctx, 0, 0, 3.8);
  ctx.restore();
  drawBrassRivet(ctx, -46, -96, 4.2);

  // --- HEAD & HINGED NUTCRACKER JAW ---
  ctx.save();
  ctx.translate(0, -122);
  ctx.rotate(headDroop);

  // Sculpted bearded medieval royal face
  drawPaperPoly(
    ctx,
    [
      [-26, -54],
      [26, -54],
      [28, -18],
      [22, -4],
      [-22, -4],
      [-28, -18],
    ],
    PALETTE.parchment,
    tex,
    { strokeWidth: 2.7 }
  );
  // Subtle chiaroscuro cheek shading
  ctx.fillStyle = "rgba(120, 96, 62, 0.2)";
  ctx.fillRect(-25, -52, 24, 46);

  // Hollow blank staring eyes ("matanya hampa")
  for (const ex of [-11, 11]) {
    ctx.beginPath();
    ctx.ellipse(ex, -31, 6.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#F5F2EA";
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, -31, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.lead;
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-18, -39);
  ctx.lineTo(-4, -37);
  ctx.moveTo(4, -37);
  ctx.lineTo(18, -39);
  ctx.moveTo(0, -33);
  ctx.lineTo(2, -19);
  ctx.lineTo(-3, -18);
  ctx.stroke();

  if (jawOpen > 0.02) {
    ctx.fillStyle = PALETTE.lead;
    ctx.fillRect(-13, -10, 26, 6 + jawOpen * 12);
  }

  // Hinged Lower Jaw + White Paper-Cut Royal Beard
  ctx.save();
  ctx.translate(0, -8 + jawOpen * 11);
  drawPaperPoly(
    ctx,
    [
      [-24, -4],
      [24, -4],
      [28, 18],
      [14, 34],
      [0, 44],
      [-14, 34],
      [-28, 18],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.4 }
  );
  ctx.strokeStyle = PALETTE.parchmentShade;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.lineTo(-8, 28);
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 38);
  ctx.moveTo(10, 4);
  ctx.lineTo(8, 28);
  ctx.stroke();
  ctx.restore();

  // Nutcracker jaw rivets placed cleanly at outer jaw hinge corners
  drawBrassRivet(ctx, -20, -8, 2.8);
  drawBrassRivet(ctx, 20, -8, 2.8);

  if (wearCrown) {
    drawCrown(ctx, tex, crownOffsetX, -52 + crownOffsetY, {
      scale: 0.96,
      rot: crownTilt,
      glow: 0.16,
    });
  }
  ctx.restore(); // end head

  // --- RIGHT ARM (stiff accusing pointing puppet arm!) ---
  ctx.save();
  ctx.translate(46, -96);
  const shAng = -0.18 - pointArm * 1.25 + slump * 0.45;
  ctx.rotate(shAng);
  drawStainedPoly(
    ctx,
    [
      [-11, -8],
      [11, -8],
      [9, 60],
      [-9, 60],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.8 }
  );
  ctx.translate(0, 58);
  const elAng = 0.12 - pointArm * 0.25;
  ctx.rotate(elAng);
  drawStainedPoly(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [7, 46],
      [-7, 46],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.5 }
  );
  // Stiff gloved pointing hand
  drawPaperPoly(
    ctx,
    [
      [-8, 42],
      [8, 42],
      [10, 58],
      [4, 82],
      [-2, 82],
      [-2, 60],
      [-10, 56],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.3 }
  );
  drawBrassRivet(ctx, 0, 0, 3.8);

  // FIXED: World-up string vector (-sin(totalRot), -cos(totalRot)) goes STRAIGHT UP to ceiling!
  if (stringAlpha > 0.01) {
    const totalRot = slump * 0.48 + shAng + elAng;
    const upX = -Math.sin(totalRot) * 440;
    const upY = -Math.cos(totalRot) * 440;
    drawMarionetteString(ctx, 0, 44, upX, 44 + upY, {
      alpha: stringAlpha,
      vibAmp: stringVib,
      vibPhase: t * 55,
      width: 1.5,
    });
    drawBrassRivet(ctx, 0, 44, 2.8);
  }
  ctx.restore();
  drawBrassRivet(ctx, 46, -96, 4.2);

  ctx.restore(); // end torso
  ctx.restore();
}

/**
 * Draw one of the 3 Antagonist Nobles ("duke" | "cardinal" | "duchess").
 * Convention (facing = 1):
 *   armR < 0 swings right arm OUTWARD forward (in front of facing direction)
 *   armR > 0 swings right arm INWARD across chest (pious oath hand-on-heart!)
 */
export function drawNoble(ctx, tex, kind, x, y, pose = {}) {
  const {
    scale = 1,
    facing = 1,
    torsoLean = 0,
    headTilt = 0,
    hatWobble = 0,
    jawOpen = 0,
    armL = 0.18,
    armR = -0.18,
    forearmR = 0,
    collapse = 0,
    prop = null,
    shadowMode = false,
    stringAlpha = 0,
    t = 0,
  } = pose;

  const spec = {
    duke: { main: PALETTE.cobalt, bright: PALETTE.cobaltBright, deep: PALETTE.cobaltDeep, torsoW: 40 },
    cardinal: { main: PALETTE.plum, bright: PALETTE.plumBright, deep: PALETTE.plumDeep, torsoW: 34 },
    duchess: { main: PALETTE.venom, bright: PALETTE.venomBright, deep: PALETTE.venomDeep, torsoW: 27 },
  }[kind];

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  if (shadowMode) ctx.globalAlpha = 0.72;
  if (collapse > 0) {
    ctx.translate(collapse * 22, -collapse * 10);
    ctx.rotate(collapse * 1.18);
  }

  const colMain = shadowMode ? "#0D0F18" : spec.main;
  const colBright = shadowMode ? "#1A1E30" : spec.bright;
  const colDeep = shadowMode ? "#07080E" : spec.deep;
  const colPaper = shadowMode ? "#121521" : PALETTE.parchment;

  // --- LOWER ROBE / ARMORED GREAVES (grounded at y = 0) ---
  if (kind === "duke") {
    drawStainedPoly(
      ctx,
      [
        [-27, -92],
        [-4, -92],
        [-7, 0],
        [-31, 0],
      ],
      colDeep,
      tex,
      { brightColor: colMain, leadWidth: 2.8, facets: [[[-28, -46], [-5, -46]]] }
    );
    drawStainedPoly(
      ctx,
      [
        [4, -92],
        [27, -92],
        [31, 0],
        [7, 0],
      ],
      colMain,
      tex,
      { brightColor: colBright, leadWidth: 2.8, facets: [[[5, -46], [28, -46]]] }
    );
  } else {
    const skirtW = kind === "duchess" ? 45 : 49;
    drawStainedPoly(
      ctx,
      [
        [-spec.torsoW * 0.85, -96],
        [spec.torsoW * 0.85, -96],
        [skirtW, 0],
        [-skirtW, 0],
      ],
      colMain,
      tex,
      {
        brightColor: colBright,
        deepColor: colDeep,
        leadWidth: 3.0,
        facets: [
          [[-12, -96], [-20, 0]],
          [[12, -96], [20, 0]],
          [[-35, -44], [35, -44]],
        ],
      }
    );
  }

  // --- TORSO PIVOT ---
  ctx.save();
  ctx.translate(0, -94);
  ctx.rotate(torsoLean);

  // Back arm
  ctx.save();
  ctx.translate(-spec.torsoW * 0.82, -74);
  ctx.rotate(armL);
  drawStainedPoly(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [8, 66],
      [-8, 66],
    ],
    colDeep,
    tex,
    { brightColor: colMain, leadWidth: 2.5 }
  );
  if (!shadowMode) drawBrassRivet(ctx, 0, 0, 3.4);
  ctx.restore();

  // Distinct Sculpted Medieval Torso per Noble
  if (kind === "duke") {
    // Spiked armored pauldrons, gorget & faceted steel breastplate
    drawStainedPoly(
      ctx,
      [
        [-58, -86],
        [-36, -98],
        [36, -98],
        [58, -86],
        [38, 6],
        [-38, 6],
      ],
      colMain,
      tex,
      {
        brightColor: colBright,
        deepColor: colDeep,
        leadWidth: 3.2,
        facets: [
          [[0, -98], [0, 6]],
          [[-44, -46], [44, -46]],
          [[-36, -98], [0, -46]],
          [[36, -98], [0, -46]],
        ],
      }
    );
    if (!shadowMode) {
      // Riveted iron gorget collar
      drawStainedPoly(
        ctx,
        [
          [-28, -98],
          [28, -98],
          [22, -80],
          [0, -74],
          [-22, -80],
        ],
        "#6D7C94",
        tex,
        { brightColor: "#A6B6CC", leadWidth: 2.4 }
      );
    }
  } else if (kind === "cardinal") {
    // Liturgical plum mozzetta cape & golden embroidered stole
    drawStainedPoly(
      ctx,
      [
        [-46, -90],
        [46, -90],
        [52, 6],
        [-52, 6],
      ],
      colMain,
      tex,
      {
        brightColor: colBright,
        deepColor: colDeep,
        leadWidth: 3.1,
        facets: [
          [[-16, -90], [-18, 6]],
          [[16, -90], [18, 6]],
        ],
      }
    );
    if (!shadowMode) {
      drawStainedPoly(
        ctx,
        [
          [-11, -88],
          [11, -88],
          [13, 4],
          [-13, 4],
        ],
        PALETTE.gold,
        tex,
        { brightColor: PALETTE.goldBright, leadWidth: 2.2 }
      );
      // Crimson jeweled pectoral cross on chest
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.lineTo(0, -52);
      ctx.moveTo(-9, -68);
      ctx.lineTo(9, -68);
      ctx.stroke();
    }
  } else {
    // Duchess: dramatic Gothic lace-faceted Medici fan collar + tapered bodice
    drawStainedPoly(
      ctx,
      [
        [-52, -114],
        [-26, -128],
        [0, -98],
        [26, -128],
        [52, -114],
        [36, -74],
        [-36, -74],
      ],
      shadowMode ? "#0D0F18" : PALETTE.rubyDeep,
      tex,
      {
        brightColor: shadowMode ? "#1A1E30" : PALETTE.rubyBright,
        leadWidth: 2.6,
        facets: [
          [[-32, -122], [-12, -80]],
          [[32, -122], [12, -80]],
          [[-44, -98], [44, -98]],
        ],
      }
    );
    drawStainedPoly(
      ctx,
      [
        [-31, -86],
        [31, -86],
        [22, 6],
        [-22, 6],
      ],
      colMain,
      tex,
      {
        brightColor: colBright,
        deepColor: colDeep,
        leadWidth: 3.0,
        facets: [
          [[0, -86], [0, 6]],
          [[-28, -46], [28, -46]],
        ],
      }
    );
    if (!shadowMode) {
      // Gold & ruby choker gem at throat
      drawStainedPoly(
        ctx,
        [
          [0, -84],
          [7, -76],
          [0, -68],
          [-7, -76],
        ],
        PALETTE.rubyBright,
        tex,
        { leadWidth: 1.8 }
      );
    }
  }

  // FIXED: Neck pivot brass rivet placed neatly at collar/throat (y = -84), NEVER covering chin/mouth!
  if (!shadowMode) drawBrassRivet(ctx, 0, -84, 3.4);

  // --- HEAD & DISTINCTIVE MEDIEVAL HEADGEAR ---
  ctx.save();
  ctx.translate(0, -94);
  ctx.rotate(headTilt);

  if (kind === "duke") {
    // Heavy square stubborn jaw with dark goatee
    drawPaperPoly(
      ctx,
      [
        [-20, -42],
        [20, -42],
        [23, -10],
        [17, 2 + jawOpen * 9],
        [-17, 2 + jawOpen * 9],
        [-23, -10],
      ],
      colPaper,
      tex,
      { strokeWidth: 2.5 }
    );
  } else if (kind === "cardinal") {
    // Long pinched scheming aristocratic face
    drawPaperPoly(
      ctx,
      [
        [-17, -44],
        [17, -44],
        [19, -12],
        [8, 4 + jawOpen * 10],
        [-8, 4 + jawOpen * 10],
        [-19, -12],
      ],
      colPaper,
      tex,
      { strokeWidth: 2.5 }
    );
  } else {
    // Sharp aristocratic upturned cheekbones
    drawPaperPoly(
      ctx,
      [
        [-16, -44],
        [16, -44],
        [22, -22],
        [12, 1 + jawOpen * 8],
        [-12, 1 + jawOpen * 8],
        [-18, -20],
      ],
      colPaper,
      tex,
      { strokeWidth: 2.5 }
    );
  }

  if (!shadowMode) {
    // Subtle left-cheek chiaroscuro shading
    ctx.fillStyle = "rgba(116, 92, 60, 0.2)";
    ctx.fillRect(-16, -42, 16, 38);

    ctx.fillStyle = PALETTE.lead;
    ctx.beginPath();
    ctx.ellipse(-6, -24, 4.0, 2.9, 0.12, 0, Math.PI * 2);
    ctx.ellipse(9, -24, 4.0, 2.9, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-13, -31);
    ctx.lineTo(-2, -29);
    ctx.moveTo(4, -29);
    ctx.lineTo(15, -31);
    // Sharp nose line
    ctx.moveTo(1, -26);
    ctx.lineTo(3, -16);
    ctx.lineTo(-1, -15);
    ctx.stroke();

    if (jawOpen > 0.04) {
      ctx.fillStyle = PALETTE.lead;
      ctx.fillRect(-8, -9, 17, 3 + jawOpen * 9);
    } else {
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.lineTo(9, -8);
      ctx.stroke();
    }
  }

  // Headgear on separate wobbly pin
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(hatWobble);
  if (kind === "duke") {
    drawStainedPoly(
      ctx,
      [
        [-24, 6],
        [-22, -26],
        [0, -42],
        [22, -26],
        [24, 6],
        [14, -4],
        [-14, -4],
      ],
      shadowMode ? "#0D0F18" : "#5D6B82",
      tex,
      { brightColor: "#8FA0BA", deepColor: "#293242", leadWidth: 2.7 }
    );
    drawStainedPoly(
      ctx,
      [
        [-4, -38],
        [-22, -62],
        [4, -56],
        [16, -42],
      ],
      shadowMode ? "#0D0F18" : PALETTE.ruby,
      tex,
      { brightColor: PALETTE.rubyBright, leadWidth: 2.2 }
    );
  } else if (kind === "cardinal") {
    drawStainedPoly(
      ctx,
      [
        [-22, 6],
        [-26, -30],
        [0, -78],
        [26, -30],
        [22, 6],
      ],
      colMain,
      tex,
      {
        brightColor: colBright,
        deepColor: colDeep,
        leadWidth: 2.8,
        facets: [
          [[0, -76], [0, 6]],
          [[-24, -28], [24, -28]],
        ],
      }
    );
    if (!shadowMode) {
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, -10);
      ctx.moveTo(-12, -34);
      ctx.lineTo(12, -34);
      ctx.stroke();
    }
  } else {
    drawStainedPoly(
      ctx,
      [
        [-20, 6],
        [-28, -74],
        [14, 4],
      ],
      colMain,
      tex,
      { brightColor: colBright, leadWidth: 2.7 }
    );
    drawStainedPoly(
      ctx,
      [
        [-28, -72],
        [-58, -26],
        [-38, -20],
        [-22, -52],
      ],
      shadowMode ? "#0D0F18" : PALETTE.gold,
      tex,
      { brightColor: PALETTE.goldBright, leadWidth: 2.0 }
    );
  }
  ctx.restore(); // end headgear
  ctx.restore(); // end head

  // --- FRONT (RIGHT) ARM + HELD PROP ---
  ctx.save();
  ctx.translate(spec.torsoW * 0.78, -74);
  ctx.rotate(armR);
  drawStainedPoly(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [8, 44],
      [-8, 44],
    ],
    colMain,
    tex,
    { brightColor: colBright, leadWidth: 2.6 }
  );
  ctx.translate(0, 42);
  ctx.rotate(forearmR);
  drawStainedPoly(
    ctx,
    [
      [-8, -5],
      [8, -5],
      [7, 42],
      [-7, 42],
    ],
    colDeep,
    tex,
    { brightColor: colMain, leadWidth: 2.5 }
  );
  drawPaperPoly(
    ctx,
    [
      [-8, 38],
      [8, 38],
      [10, 54],
      [-7, 54],
    ],
    colPaper,
    tex,
    { strokeWidth: 2.0 }
  );
  if (!shadowMode) drawBrassRivet(ctx, 0, 0, 3.2);

  if (prop === "dagger") {
    drawStainedPoly(
      ctx,
      [
        [2, 46],
        [10, 46],
        [14, 108],
        [6, 118],
        [-2, 106],
      ],
      shadowMode ? "#0D0F18" : "#A9B8CC",
      tex,
      { brightColor: "#E8EFF8", leadWidth: 2.4 }
    );
    drawStainedPoly(
      ctx,
      [
        [-10, 44],
        [22, 44],
        [20, 52],
        [-8, 52],
      ],
      shadowMode ? "#0D0F18" : PALETTE.gold,
      tex,
      { leadWidth: 2.2 }
    );
  } else if (prop === "vial") {
    drawStainedPoly(
      ctx,
      [
        [-2, 44],
        [10, 44],
        [18, 66],
        [14, 78],
        [-6, 78],
        [-10, 66],
      ],
      shadowMode ? "#0D0F18" : "#3DE08B",
      tex,
      { brightColor: "#A6FFCE", leadWidth: 2.3, glow: shadowMode ? 0 : 0.25 }
    );
  } else if (prop === "sack") {
    drawStainedPoly(
      ctx,
      [
        [-8, 46],
        [12, 46],
        [26, 76],
        [18, 96],
        [-16, 96],
        [-24, 74],
      ],
      shadowMode ? "#0D0F18" : PALETTE.gold,
      tex,
      { brightColor: PALETTE.goldBright, leadWidth: 2.5 }
    );
  }

  // FIXED: World-up string vector (-sin(tot), -cos(tot)) goes STRAIGHT UP!
  if (stringAlpha > 0.01 && !shadowMode) {
    const tot = (collapse ? collapse * 1.18 : 0) + torsoLean + armR + forearmR;
    const ux = -Math.sin(tot) * 380;
    const uy = -Math.cos(tot) * 380;
    drawMarionetteString(ctx, 2, 44, 2 + ux, 44 + uy, {
      alpha: stringAlpha,
      vibAmp: Math.sin(t * 24) * 1.2,
      vibPhase: t * 35,
      width: 1.3,
    });
    drawBrassRivet(ctx, 2, 44, 2.5);
  }
  ctx.restore();
  if (!shadowMode) drawBrassRivet(ctx, spec.torsoW * 0.78, -74, 3.6);

  ctx.restore(); // end torso
  ctx.restore();
}

/**
 * Draw ornate medieval foreground Brass Shears (for S7's 3 decisive SNIPs!).
 */
export function drawBrassShears(ctx, tex, x, y, opts = {}) {
  const { openAngle = 0.4, rot = -0.25, scale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  ctx.save();
  ctx.rotate(-openAngle * 0.55);
  drawStainedPoly(
    ctx,
    [
      [-12, -10],
      [158, -14],
      [186, -2],
      [-12, 8],
    ],
    "#8D9BB0",
    tex,
    { brightColor: "#EBF2FA", deepColor: "#424B5C", leadWidth: 3.0 }
  );
  drawStainedPoly(
    ctx,
    [
      [-115, -22],
      [-6, -12],
      [-6, 4],
      [-110, -4],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 3.0 }
  );
  ctx.beginPath();
  ctx.ellipse(-132, -22, 26, 20, -0.2, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(openAngle * 0.55);
  drawStainedPoly(
    ctx,
    [
      [-12, -8],
      [186, 2],
      [158, 14],
      [-12, 10],
    ],
    "#7A889E",
    tex,
    { brightColor: "#DCE6F2", deepColor: "#363E4D", leadWidth: 3.0 }
  );
  drawStainedPoly(
    ctx,
    [
      [-110, 4],
      [-6, -4],
      [-6, 12],
      [-115, 22],
    ],
    PALETTE.goldDeep,
    tex,
    { brightColor: PALETTE.gold, leadWidth: 3.0 }
  );
  ctx.beginPath();
  ctx.ellipse(-132, 22, 26, 20, 0.2, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();

  drawBrassRivet(ctx, 0, 0, 8.5);
  ctx.restore();
}
