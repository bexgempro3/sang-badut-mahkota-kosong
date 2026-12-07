/**
 * Shared STYLE.md color system and parametric stage coordinates.
 * Single source of truth for all puppets, architecture, lighting, and overlays.
 */

export const STAGE_W = 1280;
export const STAGE_H = 720;

// Parametric elevation planes (prevent floating / clipping / subtitle collision)
export const FLOOR_Y = 588;
export const DAIS_Y = 516;
export const DAIS_STEP1_Y = 552;
export const TABLE_TOP_Y = 472;
export const CATWALK_Y = 248;
export const SAFE_SUBTITLE_TOP = 626;

export const PALETTE = Object.freeze({
  // Background / cathedral void
  voidDark: "#0E1019",
  voidMid: "#161B2E",
  voidBlue: "#1B2034",

  // Shadows & hand-soldered lead cames
  lead: "#11131A",
  leadHighlight: "#384057",

  // Masonry & aged paper-cut material
  stoneDark: "#1C1E29",
  stoneMid: "#2C2F3E",
  stoneLight: "#43485E",
  woodDark: "#2A1B14",
  woodMid: "#472E20",
  woodLight: "#6B4732",
  parchment: "#D8C7A4",
  parchmentLight: "#EDE0C4",
  parchmentShade: "#AD9A76",

  // Hero: Jester & Crimson Throne
  ruby: "#B81D3A",
  rubyBright: "#E33B59",
  rubyDeep: "#691022",
  emerald: "#1E6B52",
  emeraldBright: "#2FA37D",
  emeraldDeep: "#103D2E",

  // Nobles: distinct stained-glass silhouettes
  cobalt: "#244C82",
  cobaltBright: "#3E73B8",
  cobaltDeep: "#142A4A",

  plum: "#5F2468",
  plumBright: "#8C3D99",
  plumDeep: "#36123B",

  venom: "#2D6B5E",
  venomBright: "#459C89",
  venomDeep: "#183D35",

  // Focal gold leaf, crown, brass rivets, marionette strings
  gold: "#E3A72F",
  goldBright: "#F6D67A",
  goldDeep: "#996A14",
  amberGlow: "#FFB84D",

  // Typography / caption
  ivory: "#F5ECD7",
  ribbonBg: "rgba(14, 16, 23, 0.86)",
});
