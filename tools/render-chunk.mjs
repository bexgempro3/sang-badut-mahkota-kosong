#!/usr/bin/env node
/**
 * Deterministic single-chunk Playwright -> FFmpeg renderer for GitHub Actions matrix jobs.
 * Renders frame range [startFrame, endFrame) for --chunk-index / --chunk-count into an MP4 segment.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { spawn } from "node:child_process";
import { loadPlaywright, openFilmPage, parseSize, startServer } from "./_page.mjs";

function parseArgs(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      const isBool = !next || next.startsWith("--");
      flags[k] = isBool ? true : next;
      if (!isBool) i++;
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

async function main() {
  const { flags, pos } = parseArgs(process.argv.slice(2));
  if (flags.help || !pos.length) {
    console.log(
      "Usage: node render-chunk.mjs <filmDir> --chunk-index <k> --chunk-count <N> " +
        "[--out chunk.mp4] [--fps 24] [--size 1280x720] [--crf 23] [--preset fast] [--dur sec] [--angle backend]"
    );
    process.exit(flags.help ? 0 : 2);
  }

  const filmDir = path.resolve(pos[0]);
  const chunkIndex = Number(flags["chunk-index"]);
  const chunkCount = Number(flags["chunk-count"]);
  const fps = Number(flags.fps || 24);
  const crf = String(flags.crf ?? 23);
  const preset = String(flags.preset || "fast");
  const { width, height } = parseSize(flags.size || "1280x720");
  const outPath = path.resolve(flags.out || `chunk_${String(chunkIndex).padStart(2, "0")}.mp4`);

  if (!Number.isInteger(chunkIndex) || !Number.isInteger(chunkCount) || chunkIndex < 0 || chunkIndex >= chunkCount) {
    throw new Error(`Invalid chunk-index=${chunkIndex} / chunk-count=${chunkCount}`);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const playwright = loadPlaywright(filmDir);
  const srv = await startServer(filmDir);
  const ctx = await openFilmPage(playwright, srv.url, {
    width,
    height,
    angle: flags.angle,
    query: flags.q || "",
  });

  try {
    let dur = flags.dur ? Number(flags.dur) : NaN;
    if (!Number.isFinite(dur) || dur <= 0) {
      dur = await ctx.page.evaluate(() => Number(window.DUR));
    }
    if (!Number.isFinite(dur) || dur <= 0) {
      throw new Error("Invalid duration (window.DUR must be > 0).");
    }

    const totalFrames = Math.max(1, Math.ceil(dur * fps));
    const perChunk = Math.ceil(totalFrames / chunkCount);
    const start = chunkIndex * perChunk;
    const end = Math.min(totalFrames, start + perChunk);

    if (start >= end) {
      console.log(`Chunk ${chunkIndex}/${chunkCount}: empty range (${start}..${end}), skipping.`);
      return;
    }

    const t0 = Date.now();
    console.log(
      `Chunk ${chunkIndex}/${chunkCount}: rendering frames [${start}, ${end}) ` +
        `(${end - start}/${totalFrames} frames @ ${fps}fps, ${width}x${height})`
    );

    const ff = spawn(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        String(fps),
        "-c:v",
        "mjpeg",
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        preset,
        "-crf",
        crf,
        "-pix_fmt",
        "yuv420p",
        "-r",
        String(fps),
        "-movflags",
        "+faststart",
        outPath,
      ],
      { stdio: ["pipe", "inherit", "inherit"] }
    );

    let ffErr = null;
    const closed = new Promise((resolve) => {
      ff.on("error", (e) => {
        ffErr = e;
        resolve(-1);
      });
      ff.on("close", (code) => resolve(code));
    });
    ff.stdin.on("error", () => {
      ffErr ??= new Error(`ffmpeg stdin closed early in chunk ${chunkIndex}`);
    });

    try {
      for (let f = start; f < end && !ffErr; f++) {
        await ctx.page.evaluate(async (sec) => {
          await window.render(sec);
        }, f / fps);
        if (ctx.getFatal()) throw ctx.getFatal();

        const buf = await ctx.page.screenshot({ type: "jpeg", quality: 95 });
        if (ffErr) break;
        if (!ff.stdin.write(buf)) {
          await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), closed]);
        }

        if ((f - start) % 40 === 0 || f === end - 1) {
          const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
          console.log(`[chunk ${chunkIndex}] ${f - start + 1}/${end - start} (${elapsed}s)`);
        }
      }
    } finally {
      ff.stdin.end();
      const code = await closed;
      if (ffErr || code !== 0) {
        throw ffErr || new Error(`ffmpeg exited with code ${code}`);
      }
    }

    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Chunk ${chunkIndex} done -> ${path.basename(outPath)} (${kb} KB, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  } finally {
    await ctx.close();
    await srv.close();
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
