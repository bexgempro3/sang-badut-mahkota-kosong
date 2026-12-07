/**
 * Deterministic math, seeded PRNG (mulberry32), easing curves,
 * and 2.5D hinged stained-glass perspective helpers.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function invLerp(a, b, v) {
  if (Math.abs(b - a) < 1e-9) return 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(edge0, edge1, x) {
  const t = invLerp(edge0, edge1, x);
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInCubic(t) {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

export function easeOutBack(t, overshoot = 1.45) {
  const x = clamp(t, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function easeOutBounce(t) {
  let x = clamp(t, 0, 1);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

/**
 * Critically / lightly under-damped spring impulse for snappy marionette settle.
 * Returns 0 for dt <= 0, overshoots slightly, settles smoothly to 1.
 */
export function springSettle(dt, omega = 13.0, zeta = 0.55) {
  if (dt <= 0) return 0;
  const w = Math.max(0.1, omega);
  const z = clamp(zeta, 0.15, 0.98);
  const wd = w * Math.sqrt(1 - z * z);
  const env = Math.exp(-z * w * dt);
  return 1 - env * (Math.cos(wd * dt) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * dt));
}

/**
 * Damped oscillation around 0 triggered at t0 (ideal for bells, hanging hats, crown wobble).
 */
export function dampedOsc(dt, freqHz = 3.2, decay = 2.6) {
  if (dt <= 0) return 0;
  return Math.sin(dt * freqHz * Math.PI * 2) * Math.exp(-dt * decay);
}

/**
 * Compute 2.5D trapezoidal perspective projection of a vertical hinged door/panel.
 * side = -1 (hinged on left edge, swings forward toward viewer) or +1 (hinged on right edge).
 * angleRad = 0 (closed flat) .. 1.32 rad (wide open toward viewer).
 */
export function projectHingedPanel(hingeX, topY, botY, panelW, angleRad, side = -1) {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  // Perspective growth as the free edge swings closer to the viewer
  const persp = 1 + sinA * 0.24;
  const freeX = hingeX + (-side) * panelW * cosA;
  const midY = (topY + botY) * 0.5;
  const halfH = (botY - topY) * 0.5;
  const freeTopY = midY - halfH * persp;
  const freeBotY = midY + halfH * persp;
  return {
    hingeX,
    freeX,
    topY,
    botY,
    freeTopY,
    freeBotY,
    cosA,
    sinA,
    scaleX: Math.max(0.06, Math.abs(cosA)),
    persp,
  };
}
