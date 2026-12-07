/**
 * Crisp SVG/DOM Overlay:
 * - Gothic lead-came proscenium corner filigree
 * - Illuminated opening title card (S1) & closing emblem (S8)
 * - WebVTT parser and high-contrast serif subtitle ribbon in safe bottom zone
 */

import { clamp, smoothstep } from "./math.js";

function parseVttTime(str) {
  const m = String(str).trim().match(/(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  const hh = m[1] ? Number(m[1]) : 0;
  const mm = Number(m[2]);
  const ss = Number(m[3]);
  return hh * 3600 + mm * 60 + ss;
}

export function parseVtt(raw) {
  const cues = [];
  const blocks = String(raw || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/);
  for (const b of blocks) {
    const lines = b.trim().split("\n").filter(Boolean);
    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx < 0) continue;
    const [a, c] = lines[arrowIdx].split("-->");
    const text = lines
      .slice(arrowIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (!text) continue;
    cues.push({
      start: parseVttTime(a),
      end: parseVttTime(c),
      text,
    });
  }
  return cues;
}

export function createOverlay(svgEl) {
  svgEl.innerHTML = `
    <defs>
      <linearGradient id="goldTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFF5D6"/>
        <stop offset="48%" stop-color="#E3A72F"/>
        <stop offset="100%" stop-color="#AD7816"/>
      </linearGradient>
      <filter id="titleDrop" x="-12%" y="-12%" width="124%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#07080D" flood-opacity="0.92"/>
      </filter>
    </defs>

    <!-- Gothic Lead-Came Corner Proscenium Filigree -->
    <g id="proscenium" opacity="0.92">
      <!-- Outer hairline cathedral border -->
      <rect x="14" y="14" width="1252" height="692" rx="4" fill="none" stroke="#11131A" stroke-width="6"/>
      <rect x="18" y="18" width="1244" height="684" rx="2" fill="none" stroke="#E3A72F" stroke-opacity="0.42" stroke-width="1.2"/>
      <!-- 4 Corner stained-glass trefoil brackets -->
      <g stroke="#11131A" stroke-width="3" stroke-linejoin="round">
        <path d="M14,14 L108,14 L84,30 L34,30 L30,84 L14,108 Z" fill="#181C2B"/>
        <path d="M1266,14 L1172,14 L1196,30 L1246,30 L1250,84 L1266,108 Z" fill="#181C2B"/>
        <path d="M14,706 L108,706 L84,690 L34,690 L30,636 L14,612 Z" fill="#181C2B"/>
        <path d="M1266,706 L1172,706 L1196,690 L1246,690 L1250,636 L1266,612 Z" fill="#181C2B"/>
      </g>
      <!-- Corner ruby/emerald jewel studs -->
      <circle cx="28" cy="28" r="5" fill="#B81D3A" stroke="#E3A72F" stroke-width="1.4"/>
      <circle cx="1252" cy="28" r="5" fill="#1E6B52" stroke="#E3A72F" stroke-width="1.4"/>
      <circle cx="28" cy="692" r="5" fill="#1E6B52" stroke="#E3A72F" stroke-width="1.4"/>
      <circle cx="1252" cy="692" r="5" fill="#B81D3A" stroke="#E3A72F" stroke-width="1.4"/>
    </g>

    <!-- Illuminated Opening Title Card (S1 upper arch negative space) -->
    <g id="openingTitle" opacity="0" filter="url(#titleDrop)">
      <rect x="190" y="24" width="900" height="98" rx="6" fill="rgba(12,14,22,0.78)" stroke="#E3A72F" stroke-opacity="0.62" stroke-width="1.5"/>
      <line x1="240" y1="42" x2="1040" y2="42" stroke="#E3A72F" stroke-opacity="0.55" stroke-width="1"/>
      <text x="640" y="79" text-anchor="middle" font-family="'Cinzel', serif" font-weight="700" font-size="33" letter-spacing="3.5" fill="url(#goldTextGrad)">SANG BADUT &amp; MAHKOTA KOSONG</text>
      <text x="640" y="107" text-anchor="middle" font-family="'EB Garamond', serif" font-style="italic" font-size="18.5" letter-spacing="2.2" fill="#F5ECD7" fill-opacity="0.92">Sebuah Satir Kaca Patri Abad Pertengahan</text>
      <line x1="330" y1="116" x2="950" y2="116" stroke="#E3A72F" stroke-opacity="0.45" stroke-width="1"/>
    </g>

    <!-- Closing Credit Card (S8 inside Gothic iris) -->
    <g id="closingTitle" opacity="0" filter="url(#titleDrop)">
      <rect x="330" y="274" width="620" height="156" rx="8" fill="rgba(12,14,22,0.88)" stroke="#E3A72F" stroke-width="1.8"/>
      <rect x="338" y="282" width="604" height="140" rx="4" fill="none" stroke="#E3A72F" stroke-opacity="0.35" stroke-width="1"/>
      <text x="640" y="328" text-anchor="middle" font-family="'Cinzel', serif" font-weight="700" font-size="22" letter-spacing="6" fill="#E3A72F">— TAMAT —</text>
      <text x="640" y="372" text-anchor="middle" font-family="'Cinzel', serif" font-weight="700" font-size="28" letter-spacing="3.5" fill="url(#goldTextGrad)">SANG BADUT &amp; MAHKOTA KOSONG</text>
      <text x="640" y="405" text-anchor="middle" font-family="'EB Garamond', serif" font-style="italic" font-size="18" letter-spacing="1.5" fill="#F5ECD7" fill-opacity="0.88">Takhta boleh kosong, sandiwara tetap berjalan.</text>
    </g>

    <!-- Safe-Zone VTT Subtitle Ribbon (bottom y = 634..692) -->
    <g id="subtitleGroup" opacity="0">
      <rect id="subBg" x="190" y="636" width="900" height="50" rx="6" fill="rgba(12,14,22,0.86)" stroke="#E3A72F" stroke-opacity="0.62" stroke-width="1.3"/>
      <text id="subText" x="640" y="669" text-anchor="middle" font-family="'EB Garamond', serif" font-weight="600" font-size="25.5" letter-spacing="0.4" fill="#F5ECD7"></text>
    </g>
  `;

  const elProscenium = svgEl.querySelector("#proscenium");
  const elOpenTitle = svgEl.querySelector("#openingTitle");
  const elCloseTitle = svgEl.querySelector("#closingTitle");
  const elSubGroup = svgEl.querySelector("#subtitleGroup");
  const elSubBg = svgEl.querySelector("#subBg");
  const elSubText = svgEl.querySelector("#subText");

  function setVisibleForAssetQA(isAssetMode) {
    elProscenium.setAttribute("opacity", isAssetMode ? "0" : "0.92");
    elOpenTitle.setAttribute("opacity", "0");
    elCloseTitle.setAttribute("opacity", "0");
    elSubGroup.setAttribute("opacity", "0");
  }

  function update(t, cues, dur) {
    elProscenium.setAttribute("opacity", "0.92");

    // Opening title card: cleanly readable 0.45s .. 5.20s (4.75s hold)
    const openIn = smoothstep(0.35, 1.05, t);
    const openOut = 1 - smoothstep(4.65, 5.35, t);
    const openAlpha = clamp(openIn * openOut, 0, 1);
    elOpenTitle.setAttribute("opacity", openAlpha.toFixed(3));
    const openY = (1 - openIn) * -14;
    elOpenTitle.setAttribute("transform", `translate(0, ${openY.toFixed(1)})`);

    // Closing emblem card: enters cleanly 82.85s .. 85.00s
    const closeAlpha = smoothstep(dur - 2.25, dur - 1.45, t);
    elCloseTitle.setAttribute("opacity", closeAlpha.toFixed(3));

    // Active VTT subtitle cue
    let active = null;
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      if (t >= c.start - 0.04 && t <= c.end + 0.08) {
        active = c;
        break;
      }
    }

    if (active && closeAlpha < 0.35) {
      const fadeIn = smoothstep(active.start - 0.04, active.start + 0.14, t);
      const fadeOut = 1 - smoothstep(active.end - 0.08, active.end + 0.08, t);
      const a = clamp(fadeIn * fadeOut, 0, 1);
      elSubGroup.setAttribute("opacity", a.toFixed(3));
      elSubText.textContent = active.text;

      // Dynamically size ribbon box cleanly to text length with generous safe padding
      const estW = clamp(active.text.length * 13.4 + 66, 320, 1080);
      elSubBg.setAttribute("x", String(Math.round(640 - estW * 0.5)));
      elSubBg.setAttribute("width", String(Math.round(estW)));
    } else {
      elSubGroup.setAttribute("opacity", "0");
    }
  }

  return { update, setVisibleForAssetQA };
}
