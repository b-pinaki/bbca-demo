/* BBCA demo — drawn illustrations (inline SVG, no image files). */
window.BBCA_ART = (() => {

/* Simplified mark taken from the BBCA emblem's centre flower: for small sizes (header, tab, app icon). */
const MARK = `<circle cx="32" cy="32" r="31" fill="#f27925"/><circle cx="32" cy="32" r="29" fill="#a31d25"/><circle cx="32" cy="32" r="22.5" fill="#fff7e7"/>
  ${[0,45,90,135,180,225,270,315].map((a, i) => `<path d="M32 23 C36 19 36 12 32 7.5 C28 12 28 19 32 23Z" fill="${i % 2 ? '#c9252a' : '#a31d25'}" transform="rotate(${a} 32 32)"/>`).join('')}
  ${[22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5].map(a => `<path d="M32 26 C34.6 23.4 34.6 18.6 32 15.5 C29.4 18.6 29.4 23.4 32 26Z" fill="#f27925" transform="rotate(${a} 32 32)"/>`).join('')}
  <circle cx="32" cy="32" r="6" fill="#f27925"/><circle cx="32" cy="32" r="3.2" fill="#fff7e7"/>`;
const logo = (s = 40) => `<svg class="logo" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${MARK}</svg>`;
/* The full emblem (image file) for larger placements. */
const badge = (s = 96, cls = '') => `<img class="badge ${cls}" src="brand/bbca-logo.svg" width="${s}" height="${s}" alt="Basanta Bihar Cultural Association (BBCA) logo">`;

/* Hero: a Pujo pandal at dusk, kash flowers, a dhak, alpana on the ground */
const hero = () => {
  const lights = Array.from({ length: 23 }, (_, i) => {
    const x = 150 + i * 22.7, y = 158 + Math.sin(i / 22 * Math.PI) * -26 + 26;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${i % 3 ? '#ffd36b' : '#fff4c9'}"/>`;
  }).join('');
  const kash = (x, h, lean) => `<g transform="translate(${x} 560) rotate(${lean})">
      <path d="M0 0 C 2 -${h * .4} -2 -${h * .7} 0 -${h}" stroke="#c9b58a" stroke-width="2.4" fill="none"/>
      ${[0, 1, 2, 3, 4].map(k => `<ellipse cx="${(k % 2 ? 7 : -7)}" cy="-${h - 14 - k * 13}" rx="9" ry="20" fill="#fffaf0" opacity="${.92 - k * .1}" transform="rotate(${k % 2 ? 24 : -24} ${(k % 2 ? 7 : -7)} -${h - 14 - k * 13})"/>`).join('')}
      <ellipse cx="0" cy="-${h + 8}" rx="7" ry="18" fill="#ffffff"/>
    </g>`;
  const alpana = Array.from({ length: 9 }, (_, i) => {
    const cx = 60 + i * 90;
    return `<g transform="translate(${cx} 528)"><circle r="16" fill="none" stroke="#fff" stroke-width="3"/>
      ${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-26" rx="6" ry="11" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#fff"/></g>`;
  }).join('');
  return `<svg class="hero-art" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A Durga Puja pandal at dusk with kash flowers and a dhak drum">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e0d12"/><stop offset=".55" stop-color="#a31d25"/><stop offset="1" stop-color="#f0782a"/></linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#f27925"/></linearGradient>
    <linearGradient id="drum" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b2a12"/><stop offset=".45" stop-color="#b86a2c"/><stop offset="1" stop-color="#5a2210"/></linearGradient>
  </defs>
  <rect width="800" height="560" fill="url(#sky)"/>
  <circle cx="640" cy="92" r="34" fill="#fff4d6" opacity=".9"/>
  <path d="M0 330 Q 120 290 230 318 T 470 300 T 800 312 V560 H0Z" fill="#6e1218" opacity=".55"/>
  <path d="M0 360 L60 360 L60 300 L100 300 L100 350 L150 350 L150 280 L190 280 L190 360 L620 360 L620 290 L660 290 L660 340 L720 340 L720 270 L760 270 L760 360 L800 360 V560 H0Z" fill="#4a070c" opacity=".55"/>
  <!-- pandal -->
  <path d="M130 470 V200 Q400 90 670 200 V470 Z" fill="#fff6ea"/>
  <path d="M130 200 Q400 90 670 200 L670 222 Q400 116 130 222Z" fill="#a31d25"/>
  <path d="M400 470 V300" stroke="none"/>
  <path d="M250 470 V285 Q400 200 550 285 V470Z" fill="url(#glow)"/>
  <path d="M250 285 Q400 200 550 285" fill="none" stroke="#a31d25" stroke-width="10"/>
  <path d="M672 200 L672 470 L700 470 L700 214Z" fill="#e8d6c2"/>
  ${[170, 210, 590, 630].map(x => `<rect x="${x - 10}" y="230" width="20" height="240" fill="#f2e4d2"/><rect x="${x - 10}" y="230" width="6" height="240" fill="#fff"/>`).join('')}
  <!-- chandelier -->
  <path d="M400 214 V246" stroke="#7a5a1a" stroke-width="2"/>
  <path d="M362 258 Q400 300 438 258Z" fill="#ffe28a"/><path d="M372 258 Q400 284 428 258" fill="none" stroke="#fff" stroke-width="2"/>
  ${[-30, -15, 0, 15, 30].map(d => `<path d="M${400 + d} 262 v14" stroke="#fff" stroke-width="2"/><circle cx="${400 + d}" cy="280" r="3" fill="#fff"/>`).join('')}
  <!-- silhouette of an idol frame: a simple arch and halo, no figure -->
  <circle cx="400" cy="360" r="62" fill="none" stroke="#a31d25" stroke-width="6" opacity=".8"/>
  <circle cx="400" cy="360" r="46" fill="#fff6d0" opacity=".6"/>
  ${lights}
  <!-- ground -->
  <rect y="470" width="800" height="90" fill="#8f1016"/>
  <rect y="470" width="800" height="8" fill="#6d0a10"/>
  ${alpana}
  <!-- dhak -->
  <g transform="translate(690 470)">
    <ellipse cx="0" cy="62" rx="70" ry="10" fill="#3a0508" opacity=".5"/>
    <path d="M-56 -40 Q-64 10 -56 60 L56 60 Q64 10 56 -40Z" fill="url(#drum)"/>
    <ellipse cx="0" cy="-40" rx="56" ry="14" fill="#f3e6cc"/><ellipse cx="0" cy="-40" rx="56" ry="14" fill="none" stroke="#5a2210" stroke-width="3"/>
    ${[-40, -20, 0, 20, 40].map(x => `<path d="M${x} -27 L${x * .9} 58" stroke="#e8c98a" stroke-width="2"/>`).join('')}
    ${[-30, -14, 2, 18, 34].map((x, i) => `<ellipse cx="${x}" cy="${-82 - (i % 2) * 10}" rx="9" ry="34" fill="#fff" transform="rotate(${(x) / 2.4} ${x} -60)"/>`).join('')}
  </g>
  ${kash(40, 230, -6)}${kash(78, 270, 4)}${kash(112, 200, -2)}${kash(150, 160, 8)}${kash(560, 150, -8)}${kash(36, 140, 10)}
</svg>`;
};

const PAL = [
  ['#a31d25', '#f27925'], ['#3b1a6e', '#f6b73c'], ['#0f5c5a', '#f4e3c3'],
  ['#d6336c', '#ffd43b'], ['#f2f2f2', '#d9a21b'], ['#5b3a1e', '#e9d7b8']
];

const motifs = {
  pandal: (a, b) => `<path d="M20 100 V45 Q60 15 100 45 V100Z" fill="${b}"/><path d="M40 100 V62 Q60 46 80 62 V100Z" fill="#fff3c4"/>`,
  diya: (a, b) => `<path d="M30 78 Q60 104 90 78Z" fill="${b}"/><path d="M60 40 Q72 58 60 72 Q48 58 60 40Z" fill="#fff3c4"/><path d="M60 50 Q66 60 60 68 Q54 60 60 50Z" fill="#ff9f1c"/>`,
  conch: (a, b) => `<path d="M36 80 Q30 46 62 34 Q92 30 88 60 Q84 86 52 90Z" fill="#fffaf0"/><path d="M48 76 Q46 52 66 46" fill="none" stroke="${b}" stroke-width="4"/>`,
  flower: (a, b) => [0, 72, 144, 216, 288].map(r => `<ellipse cx="60" cy="40" rx="12" ry="20" fill="${b}" transform="rotate(${r} 60 62)"/>`).join('') + `<circle cx="60" cy="62" r="10" fill="#fff"/>`,
  lotus: (a, b) => `<path d="M60 88 Q40 70 44 44 Q58 56 60 88Z" fill="#fff"/><path d="M60 88 Q80 70 76 44 Q62 56 60 88Z" fill="#fff"/><path d="M60 88 Q52 60 60 34 Q68 60 60 88Z" fill="${b}"/><path d="M60 88 Q28 82 22 62 Q44 64 60 88Z" fill="#ffe3ec"/><path d="M60 88 Q92 82 98 62 Q76 64 60 88Z" fill="#ffe3ec"/>`,
  house: (a, b) => `<path d="M26 98 V58 L60 32 L94 58 V98Z" fill="${b}"/><rect x="50" y="70" width="20" height="28" fill="${a}"/><rect x="34" y="64" width="12" height="12" fill="#fff"/><rect x="74" y="64" width="12" height="12" fill="#fff"/>`,
  dhak: (a, b) => `<path d="M38 50 Q34 70 38 92 H82 Q86 70 82 50Z" fill="${b}"/><ellipse cx="60" cy="50" rx="22" ry="6" fill="#fff"/><ellipse cx="54" cy="30" rx="4" ry="16" fill="#fff"/><ellipse cx="66" cy="28" rx="4" ry="16" fill="#fff"/>`,
  meeting: (a, b) => `<rect x="24" y="64" width="72" height="10" rx="3" fill="${b}"/>${[34, 52, 70, 88].map(x => `<circle cx="${x - 2}" cy="50" r="7" fill="#fff"/><rect x="${x - 9}" y="57" width="14" height="10" rx="5" fill="#fff"/>`).join('')}`
};

/* A square art tile: gradient field + motif. seed changes rotation of the alpana ring. */
const tile = (motif = 'pandal', hue = 0, seed = 0, label = '') => {
  const [a, b] = PAL[hue % PAL.length];
  const id = `g${motif}${hue}${seed}`;
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${shade(a, seed % 2 ? -22 : 18)}"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#${id})"/>
    <g opacity=".18" transform="rotate(${seed * 23} 60 60)">${[0, 45, 90, 135, 180, 225, 270, 315].map(r => `<ellipse cx="60" cy="10" rx="5" ry="9" fill="#fff" transform="rotate(${r} 60 60)"/>`).join('')}</g>
    <g transform="translate(${(seed * 7) % 10 - 5} ${(seed * 5) % 8 - 4})">${(motifs[motif] || motifs.pandal)(a, b)}</g>
  </svg>`;
};

const shade = (hex, p) => {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + 255 * p / 100)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
};

const cover = (title, year, hue = 0) => {
  const [a, b] = PAL[hue % PAL.length];
  return `<svg viewBox="0 0 150 200" role="img" aria-label="Magazine cover">
    <rect width="150" height="200" fill="${a}"/>
    <rect x="8" y="8" width="134" height="184" fill="none" stroke="${b}" stroke-width="2"/>
    ${[0, 60, 120, 180, 240, 300].map(r => `<ellipse cx="75" cy="64" rx="9" ry="22" fill="${b}" opacity=".85" transform="rotate(${r} 75 92)"/>`).join('')}
    <circle cx="75" cy="92" r="12" fill="#fff"/>
    <text x="75" y="160" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Noto Serif Display, Noto Serif Bengali, Noto Serif Devanagari, serif">${title}</text>
    <text x="75" y="178" text-anchor="middle" fill="${b}" font-size="11" font-family="Noto Sans, Noto Sans Bengali, sans-serif">${year}</text>
  </svg>`;
};

/* Then and now: same lane, two eras */
const scene = (era) => {
  const old = era === 'then';
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${old ? 'The lane in the early years' : 'The lane today'}">
    <rect width="400" height="240" fill="${old ? '#e9dcc0' : '#cfe4f2'}"/>
    <rect y="180" width="400" height="60" fill="${old ? '#b89b6a' : '#6f6f73'}"/>
    ${old ? `
      <ellipse cx="320" cy="200" rx="60" ry="12" fill="#7aa0a0"/>
      ${[40, 360].map(x => `<path d="M${x} 180 Q${x + 6} 120 ${x + 2} 70" stroke="#6b4f2a" stroke-width="5" fill="none"/>${[0, 60, 120, 180, 240, 300].map(r => `<ellipse cx="${x + 2}" cy="52" rx="5" ry="24" fill="#4f7d3a" transform="rotate(${r} ${x + 2} 70)"/>`).join('')}`).join('')}
      <rect x="110" y="120" width="90" height="60" fill="#f3e7cf"/><path d="M104 122 L155 92 L206 122Z" fill="#a14a2a"/><rect x="146" y="146" width="18" height="34" fill="#6b4f2a"/>
      <rect x="230" y="132" width="60" height="48" fill="#efe1c4"/><path d="M226 134 L260 112 L294 134Z" fill="#a14a2a"/>`
    : `
      ${[[20, 70, 70], [100, 40, 80], [190, 60, 70], [270, 30, 110]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${180 - y}" fill="#f4efe8"/>${Array.from({ length: Math.floor((180 - y) / 26) }, (_, r) => [0, 1, 2].map(c => `<rect x="${x + 10 + c * (w - 20) / 3}" y="${y + 10 + r * 26}" width="${(w - 20) / 3 - 6}" height="14" fill="#9cc3dd"/>`).join('')).join('')}`).join('')}
      <rect x="0" y="206" width="400" height="4" fill="#fff" opacity=".7"/>
      <rect x="60" y="188" width="44" height="16" rx="5" fill="#a31d25"/><rect x="250" y="190" width="40" height="14" rx="5" fill="#23408e"/>
      <path d="M380 180 V110" stroke="#555" stroke-width="3"/><circle cx="380" cy="108" r="6" fill="#ffe28a"/>`}
  </svg>`;
};

return { logo, badge, hero, tile, cover, scene };
})();
