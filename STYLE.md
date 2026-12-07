# Style: Cathedral Stained Glass & Paper-Cut Marionette

## 1. Medium & Render Pipeline
- **Medium:** Hybrid Canvas 2D (`<canvas id="stage">`) + SVG/DOM Overlay (`<svg id="overlay">`)
- **Render Passes:**
  1. Init-time procedural offscreen `<canvas>` pre-bake (seeded `mulberry32` antique cathedral glass grain, parchment fiber tooth, hammered lead patina, limestone checkerboard tile, high-res rose-window mandala).
  2. Per-frame pure deterministic Canvas 2D pass (`1280x720`): cathedral night backdrop -> rose-window backlight & volumetric stained-glass shafts (`screen` blend) -> architectural midground / folding 2.5D hinged triptych panels -> cast ground shadows -> articulated paper-cut & stained-glass marionettes with taut golden strings & overhead wooden control crosses -> foreground parallax framing & suspended golden dust motes.
  3. Crisp SVG/DOM overlay pass (`1280x720`): Gothic lead-came corner proscenium filigree, illuminated serif title/end cards, and high-contrast VTT subtitle ribbon.
- **Resolution & Frame Rate:** `1280x720` @ `24 fps`
- **Visual Craft Standard:** Jewel-like backlit translucency inside crisp hand-soldered lead outlines paired with tactile cut-paper relief, brass hinge rivets at mechanical pivots, grounded stage shadows, and bold medieval silhouette clarity.

## 2. Color System
| Role | Hex | Usage & Coverage |
| :--- | :--- | :--- |
| Primary Background / Sky | `#0E1019` → `#1B2034` | Deep cathedral night void transitioning into backlit indigo stained-glass bays (~45% frame) |
| Shadow / Dark Anchor | `#11131A` | 2.5–4px lead-came outlines, hinged panel seams, grounded floor cast shadows (~20% frame) |
| Midtone / Structure | `#2C2F3E` / `#D8C7A4` | Limestone lancet pillars & checkerboard floor (`#2C2F3E`/`#1C1E29`); aged cut-paper faces, cuffs, and parchment scrolls (`#D8C7A4`) |
| Hero Subject | `#B81D3A` & `#1E6B52` | High-contrast ruby and emerald stained-glass motley, crimson throne drapery, high figure-ground separation |
| Secondary Cast Accents | `#244C82`, `#5F2468`, `#2D6B5E` | Cobalt iron, liturgical plum, and venomous teal glass panels distinguishing ensemble silhouettes |
| Focal Accent / Light | `#E3A72F` / `#F6D67A` | Burnished cathedral gold highlights, brass joint eyelets, sunlit marionette threads, metallic focal props (~8% frame) |
| Typography / Caption | `#F5ECD7` on `#0E1017` | Warm vellum ivory serif captions inside 85%-opaque obsidian ribbon framed by 1px `#E3A72F` hairline |

## 3. Surface, Material & Form Language
- **Geometry / Line Grammar:** Angular faceted stained-glass tessellation bound in thick `#11131A` lead cames; articulated paper-cut characters constructed from nested pivot groups joined by visible `#E3A72F` brass eyelet rivets (`r = 3–4px`) with no messy overlapping interior joint strokes.
- **Surface Finish & Texture:** Pre-baked procedural offscreen grain overlays (seeded glass seed-bubbles, subtle mottled jewel tint shifts across adjacent facets, diagonal white-gold specular glass bevel strokes, warm deckle-fiber tooth on parchment parts).
- **Scale & Detail Density:** Macro bold Gothic silhouettes and arch framing -> mid-scale glass facet partitions, velvet folds, articulated collars/crowns/props -> micro brass rivets, delicate taut gold strings (`1.2px` core + `3px` soft amber halo), tiny drifting incense motes.

## 4. Lighting, Value & Atmosphere
- **Key / Fill / Rim Setup:** Strong top-center / top-backlit cathedral light through stained glass creating translucent jewel luminance inside colored panels, paired with warm amber candle key (`#F6D67A`) from stage footlights and cool indigo fill (`#263354`) in stone recesses.
- **Depth & Atmosphere:** Layered depth separation across 4 planes (back rose window & cathedral shafts -> hinged triptych wall -> stage dais & puppet cast shadows -> foreground lead-came silhouette frame); diagonal colored volumetric shafts (`alpha 0.08–0.18`, `screen` blend) shift dynamically as hinged panels fold open.
- **Post-FX Restraint:** Soft radial vignette baked once at init, restrained additive light bloom strictly on sunlit gold/glass speculars, zero per-frame animated grain noise to keep H.264 compression razor-clean.

## 5. Camera & Composition Grammar
- **Lens / Framing Set:** 2D theatrical camera system (`x, y, zoom, rot`) simulating 24mm wide proscenium tableaux (`zoom = 1.0`), 50mm medium-tight character staging (`zoom = 1.35–1.65`), and 100mm macro inserts (`zoom = 2.2–2.7`) with layered depth parallax (`0.35x` far glass, `1.0x` stage, `1.25x` foreground frame).
- **Motion Feel:** Expressive marionette physics—snappy anticipation, slightly crisp hinge-spring overshoot (`easeOutBack` / critically damped spring) with `0.08–0.20s` joint lag, and smooth weighted camera glides (`easeInOutCubic`). Medium-native transitions: sliding lead-came stained-glass shutters, folding triptych panels, arched lancet irises, and match-on-action rolling props.

## 6. Typography & Subtitles
- **Fonts (Self-Hosted):** `Cinzel` (`assets/fonts/Cinzel.ttf`) for illuminated Gothic display titles; `EB Garamond` (`assets/fonts/EBGaramond.ttf` & `EBGaramond-Italic.ttf`) for captions and credits, verified via `await document.fonts.ready`.
- **Title & Caption Layout:** Opening title centered cleanly within the upper Gothic arch (`y = 88–180px`, letter-spaced `#F5ECD7` with `#E3A72F` filigree rule & soft dark halo); VTT subtitles pinned in safe bottom ribbon (`y = 632–692px`, max 2 lines, `23px`, >= `1.8s` readability, never overlapping active characters).

## 7. Acoustic Aesthetic
- **Spatial Character:** Vaulted stone cathedral hall (`room(size=0.52, mix=0.22, damp=0.55)`) giving metallic clatters, timber creaks, and bronze bells a crisp theatrical stone tail while keeping close-up narration intimate and dry-present.
- **Sonic Palette:** Hybrid blend of genuine CC0 location recordings (cathedral stone air, quiet fire crackle, heavy wooden hinge creak, paper rustle, metal clatter, scissor snip) layered with physical-modeling Python `dsp.py` resonators (hollow brass `modal()` rings, sparkling bronze jester bells, hardwood marionette joint clacks, Karplus-Strong `plucked()` taut strings). Smooth look-ahead ducking (`amount=0.50`) under narration with 1 deliberate pre-climax silence drop.
