/**
 * Articulated Paper-Cut & Stained-Glass Marionette Character & Hero Prop Rigs.
 * All joints use nested parent pivots with visible burnished brass rivets,
 * zero overlapping messy interior strokes, and grounded anatomical proportions.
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
 * Supports scale, rotation, glow, and optional jewel sparkle.
 */
export function drawCrown(ctx, tex, x, y, opts = {}) {
  const { scale = 1, rot = 0, glow = 0.15, shadow = true } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Back interior dark hollow rim (emphasizes "Mahkota Kosong")
  ctx.beginPath();
  ctx.ellipse(0, -10, 34, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#17110A";
  ctx.fill();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Rear crown spikes (darker burnished gold for 3D hollow depth)
  const backSpikes = [
    [-26, -12],
    [-21, -40],
    [-12, -20],
    [0, -48],
    [12, -20],
    [21, -40],
    [26, -12],
  ];
  drawStainedPoly(ctx, backSpikes, PALETTE.goldDeep, tex, {
    brightColor: PALETTE.gold,
    deepColor: "#4F3308",
    leadWidth: 2.4,
    sheen: 0.1,
    shadow: false,
  });

  // Front Gothic 5-spire crown body
  const frontPoly = [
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
  ];
  drawStainedPoly(ctx, frontPoly, PALETTE.gold, tex, {
    brightColor: PALETTE.goldBright,
    deepColor: PALETTE.goldDeep,
    leadWidth: 3.0,
    sheen: 0.34,
    glow,
    shadow,
    facets: [
      [[-36, -13], [36, -13]],
      [[-18, -13], [-18, -44]],
      [[0, -13], [0, -52]],
      [[18, -13], [18, -44]],
    ],
  });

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

  // Three stained-glass jewels on band (ruby, emerald, ruby)
  const gems = [
    [-20, -6.5, PALETTE.emeraldBright],
    [0, -6.5, PALETTE.rubyBright],
    [20, -6.5, PALETTE.emeraldBright],
  ];
  for (const [gx, gy, col] of gems) {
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
      { leadWidth: 1.8, sheen: 0.4, shadow: false }
    );
  }

  ctx.restore();
}

/**
 * Draw wooden marionette crucifix control bar with hanging taut strings.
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
      [-62, -7],
      [62, -7],
      [58, 7],
      [-58, 7],
    ],
    PALETTE.woodMid,
    null,
    { strokeWidth: 2.6, shadow: true }
  );
  // Perpendicular crosspiece (foreshortened)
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

  // Brass string-anchor rings & center rivet
  drawBrassRivet(ctx, 0, 0, 4.5);
  for (const ax of [-48, -22, 22, 48]) {
    drawBrassRivet(ctx, ax, 2, 2.8);
  }

  ctx.restore();
}

/**
 * Helper to draw a small bronze jester bell.
 */
export function drawBronzeBell(ctx, x, y, r = 7.5, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
  gr.addColorStop(0, "#FFF3C4");
  gr.addColorStop(0.45, PALETTE.goldBright);
  gr.addColorStop(1, PALETTE.goldDeep);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Classic jester bell slit + pinhole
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
 * Origin (x, y) is at his feet center (FLOOR_Y or CATWALK_Y).
 * Returns world coordinates of key anchor points (hands, horn tip, hat bells) for strings/crown.
 */
export function drawJester(ctx, tex, x, y, pose = {}) {
  const {
    scale = 1,
    facing = 1, // 1 = right, -1 = left
    bow = 0, // 0..1 deep theatrical bow
    headTilt = 0,
    leftArm = -0.35, // shoulder angle rad
    leftForearm = -0.4,
    rightArm = 0.35,
    rightForearm = 0.35,
    hornSway = 0, // spring sway for floppy 3-horn cap
    grin = 0.7, // 0..1 cheeky smirk width
    blink = 0,
    crownOnHorn = false,
    crownSwing = 0,
    holdCrosses = false,
    crossTiltL = 0,
    crossTiltR = 0,
    breath = 0,
  } = pose;

  const anchors = {};
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // --- LEGS & CURLED POINTED JESTER SHOES (split emerald / ruby hose) ---
  // Back leg (emerald)
  drawStainedPoly(
    ctx,
    [
      [-18, -108],
      [-2, -108],
      [-6, -16],
      [-20, -16],
    ],
    PALETTE.emerald,
    tex,
    { brightColor: PALETTE.emeraldBright, deepColor: PALETTE.emeraldDeep, leadWidth: 2.8 }
  );
  // Front leg (ruby)
  drawStainedPoly(
    ctx,
    [
      [2, -108],
      [19, -108],
      [22, -16],
      [8, -16],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, deepColor: PALETTE.rubyDeep, leadWidth: 2.8 }
  );

  // Curled medieval poulaine shoes (grounded firmly at y = 0!)
  drawStainedPoly(
    ctx,
    [
      [-24, -18],
      [-4, -18],
      [-2, 0],
      [-38, 0],
      [-48, -12],
      [-40, -18],
      [-34, -8],
    ],
    PALETTE.rubyDeep,
    tex,
    { brightColor: PALETTE.ruby, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, -45, -14, 4.5, hornSway * 0.5);

  drawStainedPoly(
    ctx,
    [
      [6, -18],
      [26, -18],
      [44, -6],
      [54, -16],
      [46, -22],
      [38, -10],
      [28, 0],
      [4, 0],
    ],
    PALETTE.emeraldDeep,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, 51, -18, 4.5, -hornSway * 0.5);

  // --- WAIST PIVOT (for theatrical bow & breathing) ---
  ctx.save();
  ctx.translate(0, -106 + breath * 2.5);
  ctx.rotate(bow * 0.62);

  // Motley diamond-faceted doublet torso (split Ruby left / Emerald right)
  drawStainedPoly(
    ctx,
    [
      [-30, -96],
      [0, -98],
      [0, 6],
      [-24, 6],
    ],
    PALETTE.ruby,
    tex,
    {
      brightColor: PALETTE.rubyBright,
      deepColor: PALETTE.rubyDeep,
      leadWidth: 3.0,
      facets: [
        [[-27, -64], [0, -48]],
        [[-25, -28], [0, -48]],
        [[-24, -28], [0, -10]],
      ],
    }
  );
  drawStainedPoly(
    ctx,
    [
      [0, -98],
      [30, -96],
      [24, 6],
      [0, 6],
    ],
    PALETTE.emerald,
    tex,
    {
      brightColor: PALETTE.emeraldBright,
      deepColor: PALETTE.emeraldDeep,
      leadWidth: 3.0,
      facets: [
        [[27, -64], [0, -48]],
        [[25, -28], [0, -48]],
        [[24, -28], [0, -10]],
      ],
    }
  );

  // Jagged medieval motley belt tails
  for (let i = -2; i <= 2; i++) {
    const bx = i * 11;
    drawStainedPoly(
      ctx,
      [
        [bx - 7, -4],
        [bx + 7, -4],
        [bx, 24],
      ],
      i % 2 === 0 ? PALETTE.gold : i < 0 ? PALETTE.emerald : PALETTE.ruby,
      tex,
      { leadWidth: 2.2 }
    );
  }
  drawBrassRivet(ctx, 0, -2, 4.2);

  // --- BACK (LEFT) ARM ---
  ctx.save();
  ctx.translate(-26, -84);
  ctx.rotate(leftArm);
  drawStainedPoly(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [7, 50],
      [-7, 50],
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
      [-7, -4],
      [7, -4],
      [5, 44],
      [-5, 44],
    ],
    PALETTE.ruby,
    tex,
    { brightColor: PALETTE.rubyBright, leadWidth: 2.4 }
  );
  // Cut-paper gloved hand
  drawPaperPoly(
    ctx,
    [
      [-8, 40],
      [8, 40],
      [11, 56],
      [2, 62],
      [-9, 55],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.1 }
  );
  drawBrassRivet(ctx, 0, 0, 3.4);
  if (holdCrosses) {
    drawControlCross(ctx, 2, 58, { tilt: crossTiltL, scale: 0.92 });
  }
  const mL = ctx.getTransform();
  anchors.leftHand = { x: mL.e + mL.c * 58, y: mL.f + mL.d * 58 };
  ctx.restore();
  drawBrassRivet(ctx, -26, -84, 3.8);

  // --- JAGGED FOOL'S COLLAR (4 points with tiny gold bells) ---
  const collarPts = [
    [-42, -92],
    [-28, -68],
    [-16, -86],
    [0, -64],
    [16, -86],
    [28, -68],
    [42, -92],
    [24, -104],
    [-24, -104],
  ];
  drawStainedPoly(ctx, collarPts, PALETTE.gold, tex, {
    brightColor: PALETTE.goldBright,
    deepColor: PALETTE.goldDeep,
    leadWidth: 2.6,
    facets: [
      [[0, -102], [0, -65]],
      [[-20, -100], [-28, -70]],
      [[20, -100], [28, -70]],
    ],
  });
  drawBronzeBell(ctx, -28, -66, 4.2, hornSway * 0.4);
  drawBronzeBell(ctx, 0, -61, 4.6, -hornSway * 0.3);
  drawBronzeBell(ctx, 28, -66, 4.2, hornSway * 0.4);

  // --- HEAD & 3-HORN JESTER HOOD ---
  ctx.save();
  ctx.translate(0, -104);
  ctx.rotate(headTilt);

  // Cut-paper sly medieval face (sharp chin, expressive nose)
  drawPaperPoly(
    ctx,
    [
      [-20, -44],
      [20, -44],
      [24, -20],
      [14, 0],
      [0, 6],
      [-14, 0],
      [-23, -20],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.5 }
  );

  // Cheek shadow facets & sly eyes
  const eyeH = blink > 0.5 ? 0.8 : 4.2;
  ctx.fillStyle = PALETTE.lead;
  // Left & right slanted cunning eyes
  ctx.beginPath();
  ctx.ellipse(-8.5, -24, 4.8, eyeH, -0.18, 0, Math.PI * 2);
  ctx.ellipse(9.5, -24, 4.8, eyeH, 0.18, 0, Math.PI * 2);
  ctx.fill();
  if (blink <= 0.5) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(-7.5, -25, 1.5, 0, Math.PI * 2);
    ctx.arc(10.5, -25, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sharp arched eyebrows
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, -31);
  ctx.quadraticCurveTo(-8, -36, -2, -30);
  ctx.moveTo(3, -30);
  ctx.quadraticCurveTo(10, -36, 17, -31);
  ctx.stroke();

  // Cheeky theatrical grin
  ctx.strokeStyle = PALETTE.rubyDeep;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-10 * grin - 3, -10);
  ctx.quadraticCurveTo(1, -2 - grin * 3, 12 * grin + 4, -12);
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
      [-4, -42],
      [14, -56],
      [12, -24],
      [9, 4],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.6 }
  );
  drawBronzeBell(ctx, 15, -57, 6.8, -hornSway * 0.7);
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
    // Hollow crown dangling from the horn tip like a giant bell!
    ctx.save();
    ctx.translate(55, -43);
    ctx.rotate(0.32 + crownSwing);
    drawCrown(ctx, tex, 0, 26, { scale: 0.72, rot: Math.PI * 0.08, glow: 0.28 });
    ctx.restore();
  } else {
    drawBronzeBell(ctx, 56, -45, 7.4, -hornSway * 0.9);
  }
  const mH = ctx.getTransform();
  anchors.rightHornTip = { x: mH.e + mH.a * 55 + mH.c * -44, y: mH.f + mH.b * 55 + mH.d * -44 };
  ctx.restore();

  drawBrassRivet(ctx, 0, 4, 3.6);
  ctx.restore(); // end head

  // --- FRONT (RIGHT) ARM ---
  ctx.save();
  ctx.translate(26, -84);
  ctx.rotate(rightArm);
  drawStainedPoly(
    ctx,
    [
      [-9, -6],
      [9, -6],
      [7, 50],
      [-7, 50],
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
      [-7, -4],
      [7, -4],
      [5, 44],
      [-5, 44],
    ],
    PALETTE.emerald,
    tex,
    { brightColor: PALETTE.emeraldBright, leadWidth: 2.4 }
  );
  drawPaperPoly(
    ctx,
    [
      [-8, 40],
      [8, 40],
      [11, 56],
      [2, 62],
      [-9, 55],
    ],
    PALETTE.parchmentLight,
    tex,
    { strokeWidth: 2.1 }
  );
  drawBrassRivet(ctx, 0, 0, 3.4);
  if (holdCrosses) {
    drawControlCross(ctx, -2, 58, { tilt: crossTiltR, scale: 0.92 });
  }
  const mR = ctx.getTransform();
  anchors.rightHand = { x: mR.e + mR.c * 58, y: mR.f + mR.d * 58 };
  ctx.restore();
  drawBrassRivet(ctx, 26, -84, 3.8);

  ctx.restore(); // end waist
  ctx.restore(); // end root
  return anchors;
}

/**
 * Draw the Dead/Puppet King seated on the throne (origin at throne seat base center).
 * Supports slumped dead pose, stiffly raised puppet pointing pose, hinged nutcracker jaw,
 * scroll decree in left hand, and visible marionette string attachment points.
 */
export function drawKingPuppet(ctx, tex, x, y, pose = {}) {
  const {
    scale = 1,
    slump = 0, // 0 = upright stiff puppet, 1 = slumped sideways/forward
    headDroop = 0, // rad
    jawOpen = 0, // 0..1 nutcracker jaw hinge gap
    pointArm = 0, // 0 = resting, 1 = raised pointing accusatorily right
    scrollArm = 0, // 0 = down, 1 = holding up parchment decree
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

  // Seated royal robe skirt & boots grounded on dais
  drawStainedPoly(
    ctx,
    [
      [-52, -74],
      [52, -74],
      [68, 0],
      [-68, 0],
    ],
    PALETTE.rubyDeep,
    tex,
    {
      brightColor: PALETTE.ruby,
      deepColor: "#330710",
      leadWidth: 3.4,
      facets: [
        [[-22, -74], [-28, 0]],
        [[22, -74], [28, 0]],
        [[-56, -34], [56, -34]],
      ],
    }
  );
  // Gold central stole trim
  drawStainedPoly(
    ctx,
    [
      [-12, -74],
      [12, -74],
      [16, 0],
      [-16, 0],
    ],
    PALETTE.gold,
    tex,
    { brightColor: PALETTE.goldBright, leadWidth: 2.6 }
  );

  // Torso pivot (slumps in S1 & S7!)
  ctx.save();
  ctx.translate(0, -70);
  ctx.rotate(slump * 0.48);

  // Broad royal ermine mantle & crimson doublet
  drawStainedPoly(
    ctx,
    [
      [-56, -116],
      [56, -116],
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
        [[-52, -62], [52, -62]],
        [[-48, -114], [0, -62]],
        [[48, -114], [0, -62]],
      ],
    }
  );

  // White cut-paper ermine capelet with black ermine spots
  drawPaperPoly(
    ctx,
    [
      [-58, -118],
      [58, -118],
      [64, -84],
      [26, -74],
      [0, -82],
      [-26, -74],
      [-64, -84],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.6 }
  );
  ctx.fillStyle = PALETTE.lead;
  for (const [ex, ey] of [
    [-42, -96],
    [-20, -90],
    [0, -96],
    [20, -90],
    [42, -96],
  ]) {
    ctx.beginPath();
    ctx.moveTo(ex, ey - 5);
    ctx.lineTo(ex + 3, ey + 5);
    ctx.lineTo(ex - 3, ey + 5);
    ctx.closePath();
    ctx.fill();
  }

  // --- LEFT ARM (holds parchment royal decree in S5) ---
  ctx.save();
  ctx.translate(-46, -96);
  ctx.rotate(0.28 - scrollArm * 1.15 + slump * 0.3);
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
  ctx.rotate(-0.35 - scrollArm * 0.55);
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
    // Unrolled royal parchment decree with red wax seal!
    ctx.save();
    ctx.translate(4, 42);
    ctx.rotate(0.5);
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
    // Faux Gothic script lines & ruby wax seal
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
  ctx.translate(0, -120);
  ctx.rotate(headDroop);

  // Upper paper-cut bearded royal face
  drawPaperPoly(
    ctx,
    [
      [-26, -54],
      [26, -54],
      [28, -14],
      [20, -4],
      [-20, -4],
      [-28, -14],
    ],
    PALETTE.parchment,
    tex,
    { strokeWidth: 2.7 }
  );

  // Hollow blank staring eyes ("matanya hampa")
  for (const ex of [-11, 11]) {
    ctx.beginPath();
    ctx.ellipse(ex, -30, 6.2, 4.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#F5F2EA";
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Tiny hollow pinprick pupils
    ctx.beginPath();
    ctx.arc(ex, -30, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.lead;
    ctx.fill();
  }
  // Stern furrowed eyebrows & straight bridge nose
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-18, -38);
  ctx.lineTo(-4, -36);
  ctx.moveTo(4, -36);
  ctx.lineTo(18, -38);
  ctx.moveTo(0, -32);
  ctx.lineTo(2, -19);
  ctx.lineTo(-3, -18);
  ctx.stroke();

  // Dark mouth interior visible when nutcracker jaw drops!
  if (jawOpen > 0.02) {
    ctx.fillStyle = PALETTE.lead;
    ctx.fillRect(-13, -10, 26, 6 + jawOpen * 12);
  }

  // Hinged Lower Jaw + White Paper-Cut Royal Beard!
  ctx.save();
  ctx.translate(0, -8 + jawOpen * 11);
  drawPaperPoly(
    ctx,
    [
      [-24, -4],
      [24, -4],
      [28, 18],
      [14, 34],
      [0, 42],
      [-14, 34],
      [-28, 18],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.4 }
  );
  // Stylized beard facet grooves
  ctx.strokeStyle = PALETTE.parchmentShade;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.lineTo(-8, 28);
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 36);
  ctx.moveTo(10, 4);
  ctx.lineTo(8, 28);
  ctx.stroke();
  ctx.restore();

  // Visible brass nutcracker jaw rivets
  drawBrassRivet(ctx, -18, -8, 3.0);
  drawBrassRivet(ctx, 18, -8, 3.0);

  // Crown seated atop King's head (optional; detaches when dropped!)
  if (wearCrown) {
    drawCrown(ctx, tex, crownOffsetX, -52 + crownOffsetY, {
      scale: 0.96,
      rot: crownTilt,
      glow: 0.16,
    });
  }

  drawBrassRivet(ctx, 0, -2, 4.2);
  ctx.restore(); // end head

  // --- RIGHT ARM (stiff accusing pointing puppet arm!) ---
  let wristWorldX = 0;
  let wristWorldY = 0;
  ctx.save();
  ctx.translate(46, -96);
  // Shoulder raises smoothly up and right
  const shAng = -0.25 - pointArm * 1.18 + slump * 0.45;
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
  const elAng = 0.25 - pointArm * 0.35;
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
  // Stiff gloved pointing hand (extended index finger!)
  drawPaperPoly(
    ctx,
    [
      [-8, 42],
      [8, 42],
      [10, 58],
      [4, 82], // long accusing index finger!
      [-2, 82],
      [-2, 60],
      [-10, 56],
    ],
    PALETTE.ivory,
    tex,
    { strokeWidth: 2.3 }
  );
  drawBrassRivet(ctx, 0, 0, 3.8);

  // Compute local coordinates for taut marionette string attached to wrist
  const wristLocalX = 0;
  const wristLocalY = 44;
  if (stringAlpha > 0.01) {
    // Draw golden string rising straight upward in world-aligned direction
    const totalRot = slump * 0.48 + shAng + elAng;
    const upX = Math.sin(totalRot) * 420;
    const upY = -Math.cos(totalRot) * 420;
    drawMarionetteString(ctx, wristLocalX, wristLocalY, wristLocalX + upX, wristLocalY + upY, {
      alpha: stringAlpha,
      vibAmp: stringVib,
      vibPhase: t * 55,
      width: 1.5,
    });
    // Small brass eyelet on wrist
    drawBrassRivet(ctx, wristLocalX, wristLocalY, 2.8);
  }
  wristWorldX = wristLocalX;
  wristWorldY = wristLocalY;
  ctx.restore();
  drawBrassRivet(ctx, 46, -96, 4.2);

  ctx.restore(); // end torso
  ctx.restore();
  return { wristWorldX, wristWorldY };
}

/**
 * Draw one of the 3 Antagonist Nobles ("duke" | "cardinal" | "duchess").
 * Origin (x, y) is at feet center (or waist when seated behind banquet table).
 */
export function drawNoble(ctx, tex, kind, x, y, pose = {}) {
  const {
    scale = 1,
    facing = 1,
    torsoLean = 0,
    headTilt = 0,
    hatWobble = 0,
    jawOpen = 0,
    armL = 0.15,
    armR = -0.15,
    forearmR = 0,
    collapse = 0, // 0..1 tangled tumble onto floor in S7
    prop = null, // "goblet" | "ledger" | "chalice" | "dagger" | "vial" | "scroll"
    shadowMode = false, // true = dark backlit silhouette for S3 shadow-puppet gag!
    stringAlpha = 0,
    t = 0,
  } = pose;

  const spec = {
    duke: {
      main: PALETTE.cobalt,
      bright: PALETTE.cobaltBright,
      deep: PALETTE.cobaltDeep,
      trim: "#7F8FA6",
      torsoW: 40,
      height: 192,
    },
    cardinal: {
      main: PALETTE.plum,
      bright: PALETTE.plumBright,
      deep: PALETTE.plumDeep,
      trim: PALETTE.gold,
      torsoW: 34,
      height: 198,
    },
    duchess: {
      main: PALETTE.venom,
      bright: PALETTE.venomBright,
      deep: PALETTE.venomDeep,
      trim: PALETTE.rubyBright,
      torsoW: 27,
      height: 188,
    },
  }[kind];

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  if (shadowMode) {
    // Project dramatic dark stained-glass shadow puppet onto back glass!
    ctx.globalAlpha = 0.72;
  }

  // Collapse rotation (for S7 comedic heap)
  if (collapse > 0) {
    ctx.translate(collapse * 22, -collapse * 10);
    ctx.rotate(collapse * 1.18);
  }

  const colMain = shadowMode ? "#0D0F18" : spec.main;
  const colBright = shadowMode ? "#1A1E30" : spec.bright;
  const colDeep = shadowMode ? "#07080E" : spec.deep;
  const colPaper = shadowMode ? "#121521" : PALETTE.parchment;

  // --- LOWER ROBE / ARMORED LEGS (grounded cleanly at y = 0) ---
  if (kind === "duke") {
    // Heavy angular armored greaves
    drawStainedPoly(
      ctx,
      [
        [-26, -92],
        [-4, -92],
        [-6, 0],
        [-30, 0],
      ],
      colDeep,
      tex,
      { brightColor: colMain, leadWidth: 2.8 }
    );
    drawStainedPoly(
      ctx,
      [
        [4, -92],
        [26, -92],
        [30, 0],
        [6, 0],
      ],
      colMain,
      tex,
      { brightColor: colBright, leadWidth: 2.8 }
    );
  } else {
    // Tall faceted Gothic robe/gown
    const skirtW = kind === "duchess" ? 44 : 48;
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
          [[-34, -44], [34, -44]],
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

  // Torso body (distinct silhouette per noble!)
  if (kind === "duke") {
    // Broad jagged spiked pauldrons & steel breastplate
    drawStainedPoly(
      ctx,
      [
        [-54, -84],
        [-34, -96],
        [34, -96],
        [54, -84],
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
          [[0, -96], [0, 6]],
          [[-44, -46], [44, -46]],
          [[-34, -96], [0, -46]],
          [[34, -96], [0, -46]],
        ],
      }
    );
  } else if (kind === "cardinal") {
    // Rich liturgical plum cape & golden cross stole
    drawStainedPoly(
      ctx,
      [
        [-44, -90],
        [44, -90],
        [50, 6],
        [-50, 6],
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
          [-10, -88],
          [10, -88],
          [12, 4],
          [-12, 4],
        ],
        PALETTE.gold,
        tex,
        { brightColor: PALETTE.goldBright, leadWidth: 2.2 }
      );
    }
  } else {
    // Duchess: dramatic high Medici-Gothic fan collar + tapered bodice
    drawStainedPoly(
      ctx,
      [
        [-48, -112],
        [-24, -124],
        [0, -100],
        [24, -124],
        [48, -112],
        [34, -76],
        [-34, -76],
      ],
      shadowMode ? "#0D0F18" : PALETTE.rubyDeep,
      tex,
      {
        brightColor: shadowMode ? "#1A1E30" : PALETTE.rubyBright,
        leadWidth: 2.6,
        facets: [
          [[-28, -118], [-12, -82]],
          [[28, -118], [12, -82]],
        ],
      }
    );
    drawStainedPoly(
      ctx,
      [
        [-30, -86],
        [30, -86],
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
  }

  // --- HEAD & DISTINCTIVE MEDIEVAL HEADGEAR ---
  ctx.save();
  ctx.translate(0, -92);
  ctx.rotate(headTilt);

  // Face silhouette
  if (kind === "duke") {
    // Heavy square stubborn jaw
    drawPaperPoly(
      ctx,
      [
        [-20, -42],
        [20, -42],
        [23, -10],
        [18, 2 + jawOpen * 9],
        [-18, 2 + jawOpen * 9],
        [-23, -10],
      ],
      colPaper,
      tex,
      { strokeWidth: 2.5 }
    );
  } else if (kind === "cardinal") {
    // Long pinched scheming face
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
    // Sharp aristocratic upturned profile
    drawPaperPoly(
      ctx,
      [
        [-16, -44],
        [16, -44],
        [22, -22],
        [12, 0 + jawOpen * 8],
        [-12, 0 + jawOpen * 8],
        [-18, -20],
      ],
      colPaper,
      tex,
      { strokeWidth: 2.5 }
    );
  }

  if (!shadowMode) {
    // Expressive eyes & mouth clack
    ctx.fillStyle = PALETTE.lead;
    ctx.beginPath();
    ctx.ellipse(-6, -24, 3.8, 2.8, 0.1, 0, Math.PI * 2);
    ctx.ellipse(9, -24, 3.8, 2.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -31);
    ctx.lineTo(-2, -29);
    ctx.moveTo(4, -29);
    ctx.lineTo(14, -31);
    ctx.stroke();

    if (jawOpen > 0.04) {
      ctx.fillStyle = PALETTE.lead;
      ctx.fillRect(-8, -9, 17, 3 + jawOpen * 9);
    } else {
      ctx.beginPath();
      ctx.moveTo(-7, -8);
      ctx.lineTo(9, -9);
      ctx.stroke();
    }
  }

  // Headgear on separate wobbly pin!
  ctx.save();
  ctx.translate(0, -40);
  ctx.rotate(hatWobble);
  if (kind === "duke") {
    // Visored iron barbute helm with ruby plume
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
    // Towering pointed Gothic mitre with gold cross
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
    // Tall pointed Gothic hennin cone with trailing veil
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

  if (!shadowMode) drawBrassRivet(ctx, 0, -2, 3.5);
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

  // Held prop locked directly inside hand pivot!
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
  } else if (prop === "goblet") {
    drawStainedPoly(
      ctx,
      [
        [-12, 22],
        [16, 22],
        [10, 44],
        [5, 46],
        [12, 56],
        [-8, 56],
        [-1, 46],
        [-6, 44],
      ],
      PALETTE.gold,
      tex,
      { brightColor: PALETTE.goldBright, leadWidth: 2.3 }
    );
  }

  // Visible puppet strings attached to noble's wrist in S6/S7!
  if (stringAlpha > 0.01 && !shadowMode) {
    const tot = (collapse ? collapse * 1.18 : 0) + torsoLean + armR + forearmR;
    const ux = Math.sin(tot) * 380;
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
 * openAngle: 0 (snapped shut) .. 0.65 (wide open anticipation).
 */
export function drawBrassShears(ctx, tex, x, y, opts = {}) {
  const { openAngle = 0.4, rot = -0.25, scale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Upper blade + handle ring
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
  // Brass handle arm & finger loop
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

  // Lower blade + handle ring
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

  // Heavy central brass pivot screw
  drawBrassRivet(ctx, 0, 0, 8.5);
  ctx.restore();
}
