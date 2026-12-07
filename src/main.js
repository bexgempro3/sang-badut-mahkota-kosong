/**
 * Entry orchestrator for "Sang Badut & Mahkota Kosong".
 * Exposes the exact Cinecode Page Contract:
 *   window.DUR, window.EV, window.render(t), window.renderAsset(asset, view), window.READY = true
 */

import { STAGE_W, STAGE_H } from "./palette.js";
import { createTextures } from "./textures.js";
import { createOverlay, parseVtt } from "./overlay.js";
import { DUR, EV, renderFrame, renderAssetView } from "./timeline.js";

async function boot() {
  const canvas = document.getElementById("stage");
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  const ctx = canvas.getContext("2d", { alpha: false });

  const svgEl = document.getElementById("overlay");
  const overlay = createOverlay(svgEl);

  // 1. Pre-bake all procedural textures & sprites once at init
  const tex = createTextures(ctx);

  // 2. Load VTT subtitles (non-fatal if absent during isolated preview)
  let cues = [];
  try {
    const res = await fetch("./audio/subtitles.vtt", { cache: "no-store" });
    if (res.ok) cues = parseVtt(await res.text());
  } catch (err) {
    console.warn("VTT load skipped:", err);
  }

  // 3. Ensure self-hosted fonts finish loading before marking READY
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // 4. Expose deterministic Cinecode page contract
  window.DUR = DUR;
  window.EV = EV;

  window.render = (t) => {
    const sec = Number(t) || 0;
    overlay.setVisibleForAssetQA(false);
    renderFrame(ctx, tex, sec);
    overlay.update(sec, cues, DUR);
  };

  window.renderAsset = (asset, view) => {
    overlay.setVisibleForAssetQA(true);
    renderAssetView(ctx, tex, String(asset), String(view));
  };

  // Render initial frame at t=0 and signal readiness
  window.render(0);
  window.READY = true;
}

boot().catch((err) => {
  console.error("Boot failed:", err);
  throw err;
});
