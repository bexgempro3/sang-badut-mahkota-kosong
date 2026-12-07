#!/usr/bin/env python3
"""
Event-synced 3-stem stereo audio mixer for "Sang Badut & Mahkota Kosong".
Combines:
  1. Narration (vo): Gemini TTS Indonesian narration at LEAD_IN = 0.35s
  2. Hybrid Foley (fx): Real CC0 recordings (assets/sfx/*.wav) layered with
     custom physical-modeling Python DSP (hollow brass crown modal rings,
     bronze jester bells, hardwood nutcracker clacks, Karplus-Strong plucked strings,
     heavy pop-up triptych wooden hinges, and stained-glass chimes) locked to window.EV
  3. Living Cathedral Ambience (amb): Vaulted stone room tone + gentle hearth crackle +
     intermittent medieval hall timber creaks, ducked smoothly under vo, with a
     deliberate 0.65s pre-climax silence drop at 50.25..50.90s right before S6!
"""

import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.abspath("tools"))
from dsp import (
    SR,
    add,
    bp,
    brown,
    bus,
    compress,
    duck,
    env_ar,
    env_exp,
    fade,
    hp,
    limit,
    load_wav,
    lp,
    make_rng,
    modal,
    noise,
    norm,
    pink,
    plucked,
    room,
    samples,
    saturate,
    save_wav,
    stereo_wide,
    sweep,
    swept_bp,
    time_axis,
)

LEAD_IN = 0.35  # Must match --offset-sec passed to vtt.mjs
SILENCE_START = 50.25
SILENCE_END = 50.90


def try_load_cc0(filename: str, pitch: float = 1.0, max_sec: float | None = None) -> np.ndarray | None:
    path = os.path.join("assets", "sfx", filename)
    if not os.path.exists(path):
        return None
    try:
        sig = load_wav(path, target_sr=SR, mono=True, pitch=pitch)
        if max_sec is not None and len(sig) > samples(max_sec):
            sig = sig[: samples(max_sec)]
        return fade(hp(sig, 70.0), 0.008, 0.035)
    except Exception:
        return None


def mix_layers(*parts: tuple[np.ndarray | None, float]) -> np.ndarray:
    valid = [(np.asarray(p, dtype=np.float64), g) for p, g in parts if p is not None and len(p) > 0]
    if not valid:
        return np.zeros(samples(0.1), dtype=np.float64)
    n = max(len(p) for p, _ in valid)
    out = np.zeros(n, dtype=np.float64)
    for p, g in valid:
        out[: len(p)] += p * g
    return out


# ---------------------------------------------------------------------------
# Physical-Modeling + Hybrid CC0 Event Sound Builders
# ---------------------------------------------------------------------------

def sfx_crown_drop(rng: np.random.Generator) -> np.ndarray:
    p = rng.uniform(0.95, 1.06)
    exc = hp(noise(0.025, rng), 900.0) * env_exp(0.025, 0.004)
    brass = norm(
        modal(
            exc,
            [
                (422 * p, 0.52, 1.0),
                (894 * p, 0.36, 0.72),
                (1485 * p, 0.24, 0.52),
                (2310 * p, 0.14, 0.34),
                (3420 * p, 0.08, 0.20),
            ],
            tail_sec=1.35,
        )
    )
    thud = norm(sweep(np.linspace(165 * p, 58 * p, samples(0.12))) * env_exp(0.12, 0.032))
    cc0 = try_load_cc0("metal_clatter.wav", pitch=rng.uniform(0.92, 1.08), max_sec=0.8)
    return fade(norm(mix_layers((brass, 0.9), (thud, 0.35), (cc0, 0.55))), 0.002, 0.06)


def sfx_crown_roll(rng: np.random.Generator) -> np.ndarray:
    dur = 1.65
    t = time_axis(dur)
    # Periodic metallic wobble-taps decelerating slightly as hollow crown rolls across limestone
    env = env_ar(dur, 0.08, 0.45) * (0.55 + 0.45 * np.sin(2.0 * np.pi * (5.5 - 1.6 * t / dur) * t) ** 2)
    scrape = bp(pink(dur, rng), 700, 3200) * env
    ring = norm(
        modal(
            scrape * 0.25,
            [(430, 0.25, 0.8), (910, 0.18, 0.6), (1540, 0.12, 0.4)],
            tail_sec=0.7,
        )
    )[: len(t)]
    cc0 = try_load_cc0("metal_clatter.wav", pitch=rng.uniform(0.85, 0.96), max_sec=1.3)
    return fade(norm(mix_layers((ring, 0.8), (scrape, 0.35), (cc0, 0.4))), 0.02, 0.18)


def sfx_crown_chime(rng: np.random.Generator) -> np.ndarray:
    p = rng.uniform(0.98, 1.04)
    exc = hp(noise(0.015, rng), 1500.0) * env_exp(0.015, 0.003)
    ring = norm(
        modal(
            exc,
            [
                (528 * p, 0.85, 1.0),
                (1056 * p, 0.62, 0.65),
                (1584 * p, 0.44, 0.48),
                (2640 * p, 0.30, 0.35),
                (3960 * p, 0.18, 0.22),
            ],
            tail_sec=1.9,
        )
    )
    return fade(ring, 0.002, 0.12)


def sfx_jester_bell(rng: np.random.Generator) -> np.ndarray:
    # Shimmering tiny medieval bronze jester bells (cluster of 3 micro-jingles 25-55ms apart)
    total = np.zeros(samples(1.1), dtype=np.float64)
    for k in range(3):
        p = rng.uniform(0.92, 1.12)
        exc = hp(noise(0.008, rng), 2400.0) * env_exp(0.008, 0.0018)
        bell = norm(
            modal(
                exc,
                [
                    (2640 * p, 0.34, 1.0),
                    (4180 * p, 0.24, 0.78),
                    (5920 * p, 0.16, 0.52),
                    (7480 * p, 0.10, 0.32),
                ],
                tail_sec=0.85,
            )
        )
        off = int(round((k * rng.uniform(0.03, 0.06)) * SR))
        end = min(len(total), off + len(bell))
        total[off:end] += bell[: end - off] * (1.0 - k * 0.22)
    return fade(norm(total), 0.002, 0.08)


def sfx_puppet_clack(rng: np.random.Generator) -> np.ndarray:
    p = rng.uniform(0.90, 1.10)
    click = hp(noise(0.012, rng), 1400.0) * env_exp(0.012, 0.0022)
    wood = norm(
        modal(
            click,
            [
                (640 * p, 0.048, 1.0),
                (1380 * p, 0.026, 0.65),
                (2740 * p, 0.014, 0.38),
            ],
            tail_sec=0.22,
        )
    )
    return fade(norm(mix_layers((wood, 0.9), (click, 0.45))), 0.001, 0.025)


def sfx_puppet_collapse(rng: np.random.Generator) -> np.ndarray:
    out = np.zeros(samples(0.85), dtype=np.float64)
    for k, dt in enumerate([0.0, 0.11, 0.24, 0.39]):
        c = sfx_puppet_clack(rng)
        s = int(dt * SR)
        e = min(len(out), s + len(c))
        out[s:e] += c[: e - s] * (1.0 - k * 0.18)
    thud = norm(sweep(np.linspace(115, 42, samples(0.24))) * env_exp(0.24, 0.065))
    return fade(norm(mix_layers((out, 0.85), (thud, 0.55))), 0.003, 0.08)


def sfx_noble_tumble(rng: np.random.Generator) -> np.ndarray:
    thud = norm(sweep(np.linspace(125, 38, samples(0.28))) * env_exp(0.28, 0.07))
    clack = sfx_puppet_collapse(rng)
    paper = try_load_cc0("paper_rustle.wav", pitch=rng.uniform(0.88, 1.08), max_sec=0.55)
    metal = try_load_cc0("metal_clatter.wav", pitch=rng.uniform(0.85, 1.05), max_sec=0.45)
    return fade(norm(mix_layers((thud, 0.75), (clack, 0.65), (paper, 0.45), (metal, 0.35))), 0.004, 0.09)


def sfx_hinge_fold(rng: np.random.Generator) -> np.ndarray:
    # Monumental 2.5D stained-glass triptych doors swinging open on heavy brass/wood hinges!
    dur = 2.65
    t = time_axis(dur)
    f_curve = 210.0 + 260.0 * np.sin(np.pi * t / dur) + 45.0 * np.sin(14.0 * t)
    groan = swept_bp(pink(dur, rng), f_curve, bw_ratio=0.18) * env_ar(dur, 0.12, 0.65)
    # Stick-slip resonant creak harmonics
    creak_osc = sweep(190.0 + 135.0 * np.sin(np.pi * t / dur) + 18.0 * np.sin(24.0 * t)) * env_ar(dur, 0.15, 0.6)
    wood_body = lp(saturate(creak_osc * 0.55, 2.2), 1400.0) * (0.4 + 0.6 * np.abs(np.sin(6.5 * t)))
    # Air whoosh as giant stained-glass leaves sweep air
    whoosh = swept_bp(brown(dur, rng), [140.0, 420.0, 180.0], bw_ratio=0.45) * env_ar(dur, 0.25, 0.8)
    cc0 = try_load_cc0("wood_creak.wav", pitch=rng.uniform(0.82, 0.96), max_sec=2.5)
    return fade(norm(mix_layers((cc0, 0.85), (groan, 0.55), (wood_body, 0.32), (whoosh, 0.45))), 0.02, 0.22)


def sfx_wood_creak(rng: np.random.Generator) -> np.ndarray:
    cc0 = try_load_cc0("wood_creak.wav", pitch=rng.uniform(0.95, 1.18), max_sec=0.85)
    dur = 0.72
    t = time_axis(dur)
    synth = swept_bp(pink(dur, rng), 290.0 + 180.0 * np.sin(np.pi * t / dur), bw_ratio=0.22) * env_ar(dur, 0.04, 0.25)
    return fade(norm(mix_layers((cc0, 0.8), (synth, 0.55))), 0.01, 0.08)


def sfx_string_twang(rng: np.random.Generator, freq: float = 329.6) -> np.ndarray:
    twang1 = plucked(1.35, freq * rng.uniform(0.98, 1.02), decay=0.9965, brightness=0.78, rng=rng)
    twang2 = plucked(1.1, freq * 2.01, decay=0.994, brightness=0.85, rng=rng)
    return fade(norm(mix_layers((twang1, 0.9), (twang2, 0.35))), 0.001, 0.14)


def sfx_shear_snip(rng: np.random.Generator) -> np.ndarray:
    # Razor-sharp metallic brass scissor SNIP!
    p = rng.uniform(0.95, 1.07)
    scrape = swept_bp(hp(noise(0.065, rng), 2200.0), [3200.0 * p, 6400.0 * p], bw_ratio=0.25) * env_ar(0.065, 0.008, 0.03)
    snap_exc = hp(noise(0.012, rng), 2600.0) * env_exp(0.012, 0.0018)
    blade = norm(
        modal(
            snap_exc,
            [(3120 * p, 0.055, 1.0), (5480 * p, 0.035, 0.75), (8240 * p, 0.02, 0.45)],
            tail_sec=0.18,
        )
    )
    cc0 = try_load_cc0("scissors_snip.wav", pitch=p, max_sec=0.35)
    return fade(norm(mix_layers((blade, 0.9), (scrape, 0.55), (cc0, 0.7))), 0.001, 0.025)


def sfx_string_snap(rng: np.random.Generator) -> np.ndarray:
    f = rng.choice([330.0, 392.0, 494.0])
    tw = plucked(0.55, f, decay=0.992, brightness=0.85, rng=rng) * env_exp(0.55, 0.14)
    whip = swept_bp(pink(0.28, rng), [750.0, 3400.0], bw_ratio=0.32) * env_ar(0.28, 0.01, 0.14)
    return fade(norm(mix_layers((tw, 0.8), (whip, 0.65))), 0.002, 0.05)


def sfx_goblet_slam(rng: np.random.Generator) -> np.ndarray:
    thud = norm(sweep(np.linspace(135, 44, samples(0.22))) * env_exp(0.22, 0.055))
    ring = sfx_crown_drop(rng)[: samples(0.75)]
    splash = bp(pink(0.32, rng), 1100, 4600) * env_ar(0.32, 0.02, 0.18)
    return fade(norm(mix_layers((thud, 0.95), (ring, 0.65), (splash, 0.35))), 0.002, 0.06)


def sfx_book_snap(rng: np.random.Generator) -> np.ndarray:
    slap = bp(noise(0.055, rng), 320, 2600) * env_exp(0.055, 0.011)
    thump = norm(sweep(np.linspace(150, 52, samples(0.16))) * env_exp(0.16, 0.04))
    paper = try_load_cc0("paper_rustle.wav", pitch=rng.uniform(0.9, 1.05), max_sec=0.35)
    return fade(norm(mix_layers((slap, 0.9), (thump, 0.8), (paper, 0.5))), 0.001, 0.04)


def sfx_coin_clink(rng: np.random.Generator) -> np.ndarray:
    cc0 = try_load_cc0("coins.wav", pitch=rng.uniform(0.94, 1.08), max_sec=0.9)
    synth = np.zeros(samples(0.75), dtype=np.float64)
    for k in range(5):
        p = rng.uniform(0.88, 1.16)
        exc = hp(noise(0.006, rng), 3200.0) * env_exp(0.006, 0.0015)
        c = norm(modal(exc, [(4820 * p, 0.11, 1.0), (7410 * p, 0.07, 0.7), (9850 * p, 0.04, 0.4)], tail_sec=0.32))
        s = int(k * rng.uniform(0.045, 0.095) * SR)
        e = min(len(synth), s + len(c))
        synth[s:e] += c[: e - s] * (1.0 - k * 0.12)
    return fade(norm(mix_layers((cc0, 0.8), (synth, 0.75))), 0.002, 0.06)


def sfx_potion_sizzle(rng: np.random.Generator) -> np.ndarray:
    dur = 0.95
    fizz = hp(noise(dur, rng), 2600.0) * env_ar(dur, 0.06, 0.45)
    bubbles = bp(pink(dur, rng), 420, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * time_axis(dur))) * env_ar(dur, 0.08, 0.4)
    return fade(norm(mix_layers((fizz, 0.72), (bubbles, 0.55))), 0.01, 0.12)


def sfx_glass_shimmer(rng: np.random.Generator) -> np.ndarray:
    out = np.zeros(samples(1.4), dtype=np.float64)
    notes = [880.0, 1108.7, 1318.5, 1760.0]
    for i, f in enumerate(notes):
        exc = hp(noise(0.012, rng), 1800.0) * env_exp(0.012, 0.003)
        ch = norm(modal(exc, [(f, 0.42, 1.0), (f * 2.01, 0.24, 0.45)], tail_sec=1.1))
        s = int(i * 0.065 * SR)
        e = min(len(out), s + len(ch))
        out[s:e] += ch[: e - s] * 0.7
    return fade(norm(out), 0.01, 0.18)


def sfx_paper_rustle(rng: np.random.Generator) -> np.ndarray:
    cc0 = try_load_cc0("paper_rustle.wav", pitch=rng.uniform(0.92, 1.12), max_sec=0.65)
    dur = 0.48
    synth = swept_bp(pink(dur, rng), [950.0, 2400.0, 1100.0], bw_ratio=0.45) * env_ar(dur, 0.03, 0.22)
    return fade(norm(mix_layers((cc0, 0.85), (synth, 0.5))), 0.008, 0.07)


def sfx_dagger_scrape(rng: np.random.Generator) -> np.ndarray:
    dur = 0.58
    t = time_axis(dur)
    f = np.linspace(1950.0, 3650.0, len(t))
    ring = swept_bp(hp(noise(dur, rng), 1600.0), f, bw_ratio=0.14) * env_ar(dur, 0.03, 0.22)
    steel = modal(ring * 0.2, [(2480, 0.16, 0.8), (4120, 0.10, 0.6)], tail_sec=0.45)[: len(t)]
    return fade(norm(mix_layers((ring, 0.75), (steel, 0.65))), 0.008, 0.08)


def sfx_shutter_slam(rng: np.random.Generator) -> np.ndarray:
    thud = norm(sweep(np.linspace(140, 36, samples(0.32))) * env_exp(0.32, 0.08))
    rattle = sfx_glass_shimmer(rng)[: samples(0.6)] * 0.45
    cc0 = try_load_cc0("metal_clatter.wav", pitch=0.78, max_sec=0.55)
    return fade(norm(mix_layers((thud, 1.0), (rattle, 0.45), (cc0, 0.55))), 0.002, 0.1)


def sfx_curtain_sweep(rng: np.random.Generator) -> np.ndarray:
    dur = 1.35
    cloth = swept_bp(pink(dur, rng), [320.0, 1150.0, 480.0], bw_ratio=0.48) * env_ar(dur, 0.12, 0.48)
    rings = sfx_coin_clink(rng)[: samples(0.75)] * 0.35
    return fade(norm(mix_layers((cloth, 0.9), (rings, 0.35))), 0.02, 0.18)


def sfx_panel_wipe(rng: np.random.Generator) -> np.ndarray:
    dur = 0.52
    whoosh = swept_bp(pink(dur, rng), [240.0, 920.0, 280.0], bw_ratio=0.45) * env_ar(dur, 0.06, 0.22)
    chime = sfx_glass_shimmer(rng)[: samples(0.52)] * 0.35
    return fade(norm(mix_layers((whoosh, 0.85), (chime, 0.4))), 0.01, 0.08)


def sfx_whip_whoosh(rng: np.random.Generator) -> np.ndarray:
    dur = 0.38
    return fade(norm(swept_bp(pink(dur, rng), [260.0, 1650.0, 320.0], bw_ratio=0.4) * env_ar(dur, 0.04, 0.18)), 0.005, 0.05)


def sfx_glass_clink(rng: np.random.Generator) -> np.ndarray:
    p = rng.uniform(0.95, 1.08)
    exc = hp(noise(0.01, rng), 2000.0) * env_exp(0.01, 0.002)
    g = norm(modal(exc, [(1840 * p, 0.28, 1.0), (3520 * p, 0.18, 0.7), (5680 * p, 0.10, 0.4)], tail_sec=0.65))
    return fade(g, 0.002, 0.06)


def build_event_sound(ev: dict, rng: np.random.Generator) -> np.ndarray | None:
    tp = ev.get("type", "")
    dispatch = {
        "puppet_clack": sfx_puppet_clack,
        "crown_drop": sfx_crown_drop,
        "crown_roll": sfx_crown_roll,
        "crown_chime": sfx_crown_chime,
        "jester_bell": sfx_jester_bell,
        "panel_wipe": sfx_panel_wipe,
        "goblet_slam": sfx_goblet_slam,
        "book_snap": sfx_book_snap,
        "coin_clink": sfx_coin_clink,
        "potion_sizzle": sfx_potion_sizzle,
        "glass_shimmer": sfx_glass_shimmer,
        "paper_rustle": sfx_paper_rustle,
        "scroll_toss": sfx_paper_rustle,
        "dagger_scrape": sfx_dagger_scrape,
        "shutter_slam": sfx_shutter_slam,
        "curtain_sweep": sfx_curtain_sweep,
        "wood_creak": sfx_wood_creak,
        "string_glint": lambda r: sfx_string_twang(r, 523.25) * 0.65,
        "whip_whoosh": sfx_whip_whoosh,
        "metal_clatter": sfx_crown_drop,
        "glass_clink": sfx_glass_clink,
        "string_twang": lambda r: sfx_string_twang(r, 293.66),
        "hinge_fold": sfx_hinge_fold,
        "shear_snip": sfx_shear_snip,
        "string_snap": sfx_string_snap,
        "puppet_collapse": sfx_puppet_collapse,
        "noble_tumble": sfx_noble_tumble,
    }
    fn = dispatch.get(tp)
    return fn(rng) if fn else None


# ---------------------------------------------------------------------------
# Living Medieval Cathedral Stereo Ambience Bed
# ---------------------------------------------------------------------------

def tile_loop(sig: np.ndarray, total_n: int, xfade_sec: float = 0.6) -> np.ndarray:
    if len(sig) >= total_n:
        return sig[:total_n].copy()
    xf = min(len(sig) // 4, samples(xfade_sec))
    step = max(1, len(sig) - xf)
    out = np.zeros(total_n, dtype=np.float64)
    pos = 0
    while pos < total_n:
        chunk = sig.copy()
        if pos > 0 and xf > 1:
            w = np.linspace(0.0, 1.0, xf)
            chunk[:xf] *= w
        end = min(total_n, pos + len(chunk))
        avail = end - pos
        if pos + step < total_n and xf > 1 and avail > xf:
            w = np.linspace(1.0, 0.0, xf)
            chunk[len(chunk) - xf :] *= w
        out[pos:end] += chunk[:avail]
        pos += step
    return out


def build_living_ambience(dur: float, rng: np.random.Generator) -> np.ndarray:
    n = samples(dur)
    t = time_axis(dur)

    # Base vaulted stone cathedral air (warm brown/pink hall resonance)
    air_l = lp(hp(brown(dur, rng), 35.0), 420.0) * 0.55 + bp(pink(dur, rng), 180.0, 950.0) * 0.18
    air_r = lp(hp(brown(dur, rng), 35.0), 420.0) * 0.55 + bp(pink(dur, rng), 180.0, 950.0) * 0.18
    # Slow breathing cathedral airflow swell
    swell = 0.78 + 0.22 * np.sin(2.0 * np.pi * 0.09 * t)
    bed = np.stack([air_l * swell, air_r * (0.78 + 0.22 * np.cos(2.0 * np.pi * 0.07 * t))], axis=1)

    # Layer genuine CC0 cathedral room tone if fetched
    cc0_hall = try_load_cc0("amb_cathedral.wav", pitch=0.95)
    if cc0_hall is not None and len(cc0_hall) > samples(2.0):
        tiled = lp(hp(tile_loop(norm(cc0_hall), n), 65.0), 2600.0)
        bed += stereo_wide(tiled, delay_ms=17.0) * 0.42

    # Layer subtle warm torch / fireplace crackle across the hall
    cc0_fire = try_load_cc0("amb_fire.wav", pitch=1.0)
    if cc0_fire is not None and len(cc0_fire) > samples(2.0):
        tiled_fire = lp(hp(tile_loop(norm(cc0_fire), n), 220.0), 3800.0)
        bed += stereo_wide(tiled_fire, delay_ms=23.0) * 0.24

    # Subtle musical medieval court drone (very quiet warm D2/A2 cathedral pedal tone, breathing gently)
    drone = (
        0.55 * sweep(73.42, dur)
        + 0.35 * sweep(110.0, dur)
        + 0.16 * sweep(146.83, dur) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.12 * t))
    )
    drone = lp(drone, 480.0) * 0.16 * env_ar(dur, 1.5, 2.4)
    bed += stereo_wide(drone, delay_ms=14.0)

    # Intermittent subtle medieval hall life (distant wood settle, faint bell shimmer)
    for ts in [4.2, 13.8, 25.0, 35.2, 44.5, 61.8, 75.8]:
        if ts < dur - 2.0:
            c = lp(sfx_wood_creak(rng), 900.0) * 0.14
            add(bed, c, at_sec=ts, gain=1.0, pan=rng.uniform(-0.55, 0.55))

    # Deliberate dramatic 0.65s pre-climax silence dip right before S6's string twang (50.25..50.90s)!
    dip = np.ones(n, dtype=np.float64)
    s0 = int(round((SILENCE_START - 0.12) * SR))
    s1 = int(round(SILENCE_START * SR))
    e0 = int(round(SILENCE_END * SR))
    e1 = int(round((SILENCE_END + 0.08) * SR))
    if 0 <= s0 < s1 < e0 < e1 <= n:
        dip[s0:s1] = np.linspace(1.0, 0.04, s1 - s0)
        dip[s1:e0] = 0.04
        dip[e0:e1] = np.linspace(0.04, 1.0, e1 - e0)
    bed *= dip[:, None]

    return fade(bed, 0.35, 1.6)


def main() -> None:
    with open("audio/events.json", "r", encoding="utf-8") as f:
        ev_data = json.load(f)
    dur = float(ev_data["dur"])
    events = ev_data["ev"]

    rng = make_rng(1429)
    vo = bus(dur)
    fx = bus(dur)

    # 1. Narration voice stem (compressed for consistent presence)
    narr = compress(load_wav("audio/narration.wav", target_sr=SR, mono=True), threshold=0.26, ratio=3.0)
    add(vo, narr, at_sec=LEAD_IN, gain=0.96, pan=0.0)

    # 2. Event-locked hybrid foley stem
    matched = 0
    unmatched = []
    for e in events:
        sig = build_event_sound(e, rng)
        if sig is None:
            unmatched.append(e.get("type"))
            continue
        matched += 1
        pan = float(e.get("pan", rng.uniform(-0.3, 0.3)))
        vol = float(e.get("v", 1.0)) * 0.58
        add(fx, sig, at_sec=float(e["t"]), gain=vol, pan=pan)

    if unmatched:
        raise RuntimeError(f"Unmatched EV types in audio/mix.py: {sorted(set(unmatched))}")

    # Cathedral vaulted stone reverb glues all foley naturally into the room
    fx = room(fx, size=0.52, mix=0.22, predelay=0.018, damp=0.55, seed=19)

    # 3. Living stereo ambience smoothly ducked under narration
    amb_raw = build_living_ambience(dur, rng)
    amb = duck(amb_raw * 0.25, vo, amount=0.50, threshold=0.02, hold=0.22, smooth=0.18)

    mix = limit(vo + fx + amb, ceiling=0.94)
    save_wav("audio/mix.wav", mix, SR)

    db = lambda b: 20.0 * np.log10(float(np.sqrt(np.mean(b**2))) + 1e-9)
    print(f"events {matched}/{len(events)} | vo {db(vo):.1f}dB | fx {db(fx):.1f}dB | amb {db(amb):.1f}dB")


if __name__ == "__main__":
    main()
