/**
 * Cathedral stained-glass, cut-paper relief, brass hinge rivets,
 * and volumetric light-shaft rendering primitives.
 */

import { PALETTE } from "./palette.js";

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shiftHex(hex, delta) {
  const [r, g, b] = hexToRgb(hex);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + delta)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

function tracePoly(ctx, pts) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function polyBounds(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY, cx: (minX + maxX) * 0.5, cy: (minY + maxY) * 0.5, w: maxX - minX, h: maxY - minY };
}

/**
 * Draw a jewel-lit stained-glass polygon with internal backlit gradient,
 * antique blown-glass grain, diagonal specular sheen, optional facet lines,
 * and heavy hand-soldered lead-came border.
 */
export function drawStainedPoly(ctx, pts, baseColor, tex, opts = {}) {
  if (!pts || pts.length < 3) return;
  const {
    leadWidth = 3.2,
    brightColor = null,
    deepColor = null,
    sheen = 0.22,
    facets = null, // optional array of [[x1,y1],[x2,y2]] internal lead lines
    glow = 0.0,
    shadow = false,
  } = opts;

  const b = polyBounds(pts);
  const hi = brightColor || shiftHex(baseColor, 48);
  const lo = deepColor || shiftHex(baseColor, -44);

  ctx.save();
  if (shadow) {
    ctx.shadowColor = "rgba(7, 8, 13, 0.58)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
  }
  tracePoly(ctx, pts);

  // Translucent jewel radial gradient (backlit center, richer outer rim)
  const rad = Math.max(12, Math.hypot(b.w, b.h) * 0.65);
  const gr = ctx.createRadialGradient(
    b.cx - b.w * 0.14,
    b.cy - b.h * 0.18,
    rad * 0.06,
    b.cx,
    b.cy,
    rad
  );
  gr.addColorStop(0, hi);
  gr.addColorStop(0.55, baseColor);
  gr.addColorStop(1, lo);
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Clip interior for glass texture, bevel sheen & facet lead lines
  ctx.save();
  tracePoly(ctx, pts);
  ctx.clip();

  if (tex?.glassPattern) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = tex.glassPattern;
    ctx.fillRect(b.minX - 2, b.minY - 2, b.w + 4, b.h + 4);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  // Diagonal cathedral light specular streak
  if (sheen > 0) {
    const sg = ctx.createLinearGradient(b.minX, b.minY, b.maxX, b.maxY);
    sg.addColorStop(0, `rgba(255, 248, 224, ${sheen * 1.15})`);
    sg.addColorStop(0.28, `rgba(255, 248, 224, ${sheen * 0.25})`);
    sg.addColorStop(0.42, "rgba(255,255,255,0)");
    sg.addColorStop(0.68, `rgba(246, 214, 122, ${sheen * 0.3})`);
    sg.addColorStop(1, "rgba(10,12,20,0.28)");
    ctx.fillStyle = sg;
    ctx.fillRect(b.minX, b.minY, b.w, b.h);
  }

  // Optional internal leaded facet bars
  if (facets && facets.length) {
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = Math.max(1.6, leadWidth * 0.68);
    ctx.lineCap = "round";
    for (const [p1, p2] of facets) {
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
    }
  }

  // Subtle backlit additive pulse
  if (glow > 0) {
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = `rgba(246, 214, 122, ${glow})`;
    ctx.fillRect(b.minX, b.minY, b.w, b.h);
    ctx.globalCompositeOperation = "source-over";
  }

  ctx.restore();

  // Outer heavy lead-came outline
  tracePoly(ctx, pts);
  ctx.strokeStyle = PALETTE.lead;
  ctx.lineWidth = leadWidth;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Thin metallic lead highlight along top-left
  ctx.strokeStyle = "rgba(215, 226, 250, 0.14)";
  ctx.lineWidth = 0.9;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a cut-paper puppet element (faces, hands, parchment collars, scrolls)
 * with warm paper shading, subtle fiber grain, paper-drop shadow, and ink border.
 */
export function drawPaperPoly(ctx, pts, baseColor, tex, opts = {}) {
  if (!pts || pts.length < 3) return;
  const {
    strokeWidth = 2.2,
    shadow = true,
    shadeBottom = true,
  } = opts;
  const b = polyBounds(pts);

  ctx.save();
  if (shadow) {
    ctx.shadowColor = "rgba(8, 9, 14, 0.52)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 2.5;
    ctx.shadowOffsetY = 4;
  }

  tracePoly(ctx, pts);
  const gr = ctx.createLinearGradient(b.minX, b.minY, b.minX, b.maxY);
  gr.addColorStop(0, shiftHex(baseColor, 16));
  gr.addColorStop(0.65, baseColor);
  gr.addColorStop(1, shadeBottom ? shiftHex(baseColor, -26) : baseColor);
  ctx.fillStyle = gr;
  ctx.fill();
  ctx.shadowColor = "transparent";

  if (tex?.parchmentPattern) {
    ctx.save();
    tracePoly(ctx, pts);
    ctx.clip();
    ctx.fillStyle = tex.parchmentPattern;
    ctx.fillRect(b.minX, b.minY, b.w, b.h);
    ctx.restore();
  }

  if (strokeWidth > 0) {
    tracePoly(ctx, pts);
    ctx.strokeStyle = PALETTE.lead;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Burnished brass eyelet rivet marking a mechanical marionette hinge pivot.
 */
export function drawBrassRivet(ctx, x, y, r = 3.6) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r + 1.1, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.lead;
  ctx.fill();

  const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  gr.addColorStop(0, PALETTE.goldBright);
  gr.addColorStop(0.55, PALETTE.gold);
  gr.addColorStop(1, PALETTE.goldDeep);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = gr;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = "#3E290A";
  ctx.fill();
  ctx.restore();
}

/**
 * Draw a backlit stained-glass volumetric light shaft using additive screen blending.
 */
export function drawLightShaft(ctx, xTop, yTop, wTop, xBot, yBot, wBot, colorHex, alpha = 0.14) {
  if (alpha <= 0.002) return;
  const [r, g, b] = hexToRgb(colorHex);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const gr = ctx.createLinearGradient(xTop, yTop, xBot, yBot);
  gr.addColorStop(0, `rgba(${r},${g},${b},${alpha * 1.25})`);
  gr.addColorStop(0.55, `rgba(${r},${g},${b},${alpha * 0.55})`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.moveTo(xTop - wTop * 0.5, yTop);
  ctx.lineTo(xTop + wTop * 0.5, yTop);
  ctx.lineTo(xBot + wBot * 0.5, yBot);
  ctx.lineTo(xBot - wBot * 0.5, yBot);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw a taut or gently bowed sunlit golden marionette string from (x0,y0) to (x1,y1).
 * vibAmp > 0 draws a vibrating plucked string!
 */
export function drawMarionetteString(ctx, x0, y0, x1, y1, opts = {}) {
  const { alpha = 0.72, sag = 0, vibAmp = 0, vibPhase = 0, width = 1.25 } = opts;
  if (alpha <= 0.01) return;
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const offset = sag + (vibAmp > 0 ? Math.sin(vibPhase) * vibAmp : 0);

  ctx.save();
  ctx.lineCap = "round";

  // Soft warm amber candlelight glow along string
  ctx.strokeStyle = `rgba(246, 214, 122, ${alpha * 0.34})`;
  ctx.lineWidth = width * 3.1;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx + nx * offset, my + ny * offset, x1, y1);
  ctx.stroke();

  // Razor-crisp bright gold silk core
  ctx.strokeStyle = `rgba(255, 240, 190, ${alpha})`;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx + nx * offset, my + ny * offset, x1, y1);
  ctx.stroke();

  ctx.restore();
}

/**
 * Grounding contact shadow ellipse beneath characters and props on the stone floor.
 */
export function drawGroundShadow(ctx, cx, cy, rx, ry, alpha = 0.52) {
  ctx.save();
  const gr = ctx.createRadialGradient(cx, cy, rx * 0.1, cx, cy, rx);
  gr.addColorStop(0, `rgba(7, 8, 14, ${alpha})`);
  gr.addColorStop(0.7, `rgba(7, 8, 14, ${alpha * 0.55})`);
  gr.addColorStop(1, "rgba(7, 8, 14, 0)");
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
