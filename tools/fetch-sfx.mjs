#!/usr/bin/env node
/**
 * Fetch trimmed real CC0 / Public Domain sound clips into assets/sfx/ using tools/sfx.mjs.
 * Tries primary short English query first, then fallback queries; never fails the build
 * if a single clip is unavailable (audio/mix.py layers DSP seamlessly with or without each WAV).
 */

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const SPECS = [
  { out: "assets/sfx/amb_cathedral.wav", queries: ["room tone", "wind hall", "church ambient"], trim: "0:18", maxDur: 60 },
  { out: "assets/sfx/amb_fire.wav", queries: ["fireplace crackle", "fire crackle", "campfire"], trim: "0:16", maxDur: 60 },
  { out: "assets/sfx/wood_creak.wav", queries: ["door creak", "wood creak", "creak"], trim: "0:3.5", maxDur: 15 },
  { out: "assets/sfx/paper_rustle.wav", queries: ["paper rustle", "page turn", "paper"], trim: "0:2.0", maxDur: 12 },
  { out: "assets/sfx/metal_clatter.wav", queries: ["metal clatter", "metal drop", "metallic hit"], trim: "0:2.5", maxDur: 12 },
  { out: "assets/sfx/scissors_snip.wav", queries: ["scissors", "snip", "metal click"], trim: "0:1.2", maxDur: 10 },
  { out: "assets/sfx/coins.wav", queries: ["coins", "coin drop", "jingle"], trim: "0:2.2", maxDur: 12 },
];

fs.mkdirSync("assets/sfx", { recursive: true });

let ok = 0;
for (const s of SPECS) {
  let fetched = false;
  for (const q of s.queries) {
    try {
      execFileSync(
        "node",
        [
          "tools/sfx.mjs",
          "get",
          q,
          "--out",
          s.out,
          "--max-dur",
          String(s.maxDur),
          "--trim",
          s.trim,
        ],
        { stdio: "inherit" }
      );
      fetched = fs.existsSync(s.out) && fs.statSync(s.out).size > 2048;
      if (fetched) break;
    } catch (err) {
      console.warn(`[fetch-sfx] "${q}" failed for ${s.out}: ${err.message}`);
    }
  }
  if (fetched) ok++;
  else console.warn(`[fetch-sfx] WARNING: Could not download ${s.out}; audio/mix.py will synthesize DSP fallback.`);
}

console.log(`Fetched ${ok}/${SPECS.length} CC0 SFX clips into assets/sfx/`);
