// Hand-drawn SVG: small icons for cards/intents/map, and bold creature
// bodies for the knight and every foe. Flat shapes, thick silhouettes —
// readable at screenshot size.

const ICON_PATHS = {
  blade: 'M6 26 L22 6 L27 4 L26 10 L11 27 Z M5 21 L10 26 L7 29 L2 24 Z',
  shield: 'M16 3 L27 7 V16 C27 23 22 27 16 29 C10 27 5 23 5 16 V7 Z',
  dart: 'M4 28 L24 8 L28 4 L26 12 L10 26 Z M4 22 L9 27 L4 28 Z',
  fangs: 'M7 4 L12 4 L10 24 Z M20 4 L25 4 L22 24 Z',
  stone: 'M8 24 L6 12 L14 5 L25 8 L27 20 L20 27 Z',
  flame: 'M16 2 C20 9 26 12 26 19 A10 10 0 1 1 6 19 C6 13 11 10 12 5 C14 8 15 9 16 10 C15 7 15 4 16 2 Z',
  arc: 'M4 24 A14 14 0 0 1 28 10 L24 8 L28 2 L29 12 L20 10 A10 10 0 0 0 9 22 Z',
  fist: 'M9 28 V14 a3 3 0 0 1 6 0 V11 a3 3 0 0 1 6 0 v3 a3 3 0 0 1 5 2 l-2 8 a7 7 0 0 1 -7 5 h-3 a5 5 0 0 1 -5 -5 Z',
  heart: 'M16 28 C6 20 4 14 7 9 C10 5 15 6 16 10 C17 6 22 5 25 9 C28 14 26 20 16 28 Z',
  thorn: 'M16 2 L19 12 L28 8 L21 16 L29 20 L19 21 L22 30 L16 23 L10 30 L13 21 L3 20 L11 16 L4 8 L13 12 Z',
  spore: 'M10 12 a5 5 0 1 1 4 8 a5 5 0 1 1 -4 -8 Z M21 6 a4 4 0 1 1 3 6 a4 4 0 1 1 -3 -6 Z M20 20 a4 4 0 1 1 3 6 a4 4 0 1 1 -3 -6 Z',
  mask: 'M6 5 h20 v10 c0 8 -5 13 -10 15 C11 28 6 23 6 15 Z M11 13 a2.4 2.4 0 1 0 .1 0 Z M21 13 a2.4 2.4 0 1 0 .1 0 Z',
  boot: 'M10 3 h8 v12 l9 6 v6 H10 Z',
  flask: 'M13 3 h6 v5 l5 9 a7 7 0 0 1 -6 10 h-4 a7 7 0 0 1 -6 -10 l5 -9 Z',
  eye: 'M2 16 C8 7 24 7 30 16 C24 25 8 25 2 16 Z M16 11 a5 5 0 1 0 .1 0 Z',
  bolt: 'M18 2 L6 18 h7 L11 30 L25 12 h-8 Z',
  mirror: 'M16 3 a9 11 0 1 0 .1 0 Z M13 25 h6 l2 5 H11 Z',
  crown: 'M4 24 L3 10 L11 16 L16 6 L21 16 L29 10 L28 24 Z M5 27 h22 v3 H5 Z',
  coin: 'M16 4 a12 12 0 1 0 .1 0 Z M16 9 a7 7 0 1 0 .1 0 Z',
  feather: 'M26 3 C14 5 7 14 6 27 L4 29 L6 25 C5 13 13 4 26 3 Z',
  banner: 'M7 2 h3 v28 H7 Z M10 4 h15 l-4 6 4 6 H10 Z',
  sword: 'M23 3 l4 4 L13 21 l-4 -4 Z M9 19 l4 4 -6 6 -4 -4 Z',
  skull: 'M16 3 a11 10 0 0 1 11 10 c0 5 -3 7 -5 9 v5 h-12 v-5 C8 20 5 18 5 13 A11 10 0 0 1 16 3 Z M11 15 a2.6 2.6 0 1 0 .1 0 Z M21 15 a2.6 2.6 0 1 0 .1 0 Z',
  camp: 'M16 4 C19 10 24 12 24 18 a8 8 0 1 1 -16 0 C8 12 13 10 16 4 Z M4 29 L28 24 L29 28 L5 31 Z',
  shop: 'M6 10 L8 4 h16 l2 6 a4 4 0 0 1 -8 1 a4 4 0 0 1 -8 0 a4 4 0 0 1 -4 -1 Z M8 16 h16 v13 H8 Z',
  mystery: 'M11 9 a5 5 0 1 1 7 4 c-2 1 -2 2 -2 5 h-4 v-3 c0 -3 2 -4 3 -5 a2 2 0 1 0 -4 -1 Z M14 23 h4 v4 h-4 Z',
  drop: 'M16 3 C20 10 25 14 25 20 a9 9 0 1 1 -18 0 C7 14 12 10 16 3 Z',
  up: 'M16 3 L27 17 H20 V29 H12 V17 H5 Z',
  down: 'M16 29 L5 15 H12 V3 H20 V15 H27 Z',
  deck: 'M8 5 h15 v23 H8 Z M5 8 h3 v20 H5 Z',
  moon: 'M24 4 A13 13 0 1 0 28 22 A10.5 10.5 0 0 1 24 4 Z',
  chain: 'M13 6 a5 5 0 0 1 7 0 l3 3 a5 5 0 0 1 -7 7 l-1 -1 a5 5 0 0 0 1 -8 Z M19 26 a5 5 0 0 1 -7 0 l-3 -3 a5 5 0 0 1 7 -7 l1 1 a5 5 0 0 0 -1 8 Z',
  star: 'M16 2 L19.5 11.5 L29.5 12 L21.5 18.5 L24 28.5 L16 22.5 L8 28.5 L10.5 18.5 L2.5 12 L12.5 11.5 Z',
  book: 'M7 3 h18 v26 H7 Z M11 3 v26 M15 9 h6 M15 14 h6',
};

export function icon(name, size = 20, color = 'currentColor') {
  const path = ICON_PATHS[name] || ICON_PATHS.flame;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="${path}" fill="${color}"/></svg>`;
}

// Creature bodies. Each returns inner SVG for a 200x200 viewBox, drawn in
// the foe's hue with dark outlines and glowing eyes.
function eyes(x1, x2, y, r = 5, color = '#ffd76a') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

const BODIES = {
  hero: (c) => `
    <path d="M100 18 C112 44 128 56 128 82 a28 30 0 1 1 -56 0 C72 56 88 44 100 18 Z" fill="#f59a3c"/>
    <path d="M100 44 C107 60 115 66 115 80 a15 16 0 1 1 -30 0 C85 66 93 60 100 44 Z" fill="#ffd76a"/>
    <path d="M62 92 L138 92 L148 176 L118 176 L112 132 L88 132 L82 176 L52 176 Z" fill="#44506b"/>
    <path d="M62 92 L138 92 L142 118 L58 118 Z" fill="#55648a"/>
    <circle cx="100" cy="128" r="13" fill="#ffb84d"/><circle cx="100" cy="128" r="7" fill="#ffe1a8"/>
    <path d="M138 96 L176 44 L186 50 L156 108 Z" fill="#dfe7f2"/>
    <path d="M52 100 L30 150 L46 158 L64 118 Z" fill="#3a4560"/>`,
  witch: (c) => `
    <path d="M100 6 L138 74 L62 74 Z" fill="#3a2450"/>
    <ellipse cx="100" cy="78" rx="58" ry="13" fill="#2c1a40"/>
    <path d="M82 52 L118 52 L114 72 L86 72 Z" fill="#c9a227"/>
    <circle cx="100" cy="102" r="26" fill="#e9d8c8"/>
    <path d="M74 96 C66 130 70 150 60 176 L84 176 C82 148 84 124 88 106 Z M126 96 C134 130 130 150 140 176 L116 176 C118 148 116 124 112 106 Z" fill="#5b3a7d"/>
    ${eyes(90, 110, 100, 4.5, '#7bc96f')}
    <path d="M90 116 Q100 123 110 116" stroke="#5b3a4a" stroke-width="4" fill="none"/>
    <path d="M100 126 L148 182 L52 182 Z" fill="${c}"/>
    <path d="M100 126 L124 182 L76 182 Z" fill="#8f5fb8"/>
    <path d="M140 132 L176 96 L184 104 L152 146 Z" fill="#3a2450"/>
    <circle cx="180" cy="92" r="12" fill="#a8e063"/><circle cx="176" cy="88" r="4" fill="#e4ffc8"/>
    <circle cx="100" cy="146" r="8" fill="#a8e063"/>`,
  slime: (c) => `
    <path d="M34 168 C30 104 58 58 100 58 C142 58 170 104 166 168 Z" fill="${c}"/>
    <path d="M52 160 C50 118 68 88 92 80 C70 96 60 124 62 160 Z" fill="#ffffff" opacity=".28"/>
    ${eyes(80, 120, 116, 7, '#2b1503')}<ellipse cx="100" cy="140" rx="12" ry="8" fill="#2b1503"/>
    <path d="M100 58 C104 40 116 34 122 22 C126 38 120 50 112 60 Z" fill="#ffb84d"/>`,
  wisp: (c) => `
    <path d="M100 14 C132 62 146 96 146 128 a46 46 0 1 1 -92 0 C54 96 68 62 100 14 Z" fill="${c}"/>
    <path d="M100 52 C118 82 126 102 126 124 a26 26 0 1 1 -52 0 C74 102 82 82 100 52 Z" fill="#d8f7c8" opacity=".75"/>
    ${eyes(86, 114, 118, 6, '#173d10')}<ellipse cx="100" cy="140" rx="8" ry="11" fill="#173d10"/>
    <circle cx="62" cy="84" r="6" fill="#b9ec9f"/><circle cx="140" cy="70" r="5" fill="#b9ec9f"/><circle cx="146" cy="150" r="6" fill="#b9ec9f"/>`,
  cultist: (c) => `
    <path d="M100 22 L140 84 L152 178 L48 178 L60 84 Z" fill="${c}"/>
    <path d="M100 22 L140 84 L128 90 L100 44 L72 90 L60 84 Z" fill="#6d55b8"/>
    <circle cx="100" cy="78" r="24" fill="#e8ddff"/>${eyes(91, 109, 76, 4, '#3a2a6b')}
    <path d="M90 94 Q100 88 110 94" stroke="#3a2a6b" stroke-width="4" fill="none"/>
    <path d="M140 110 L172 70 L180 78 L152 124 Z" fill="#4a3a7d"/>
    <circle cx="176" cy="64" r="11" fill="#b79cff"/>`,
  hound: (c) => `
    <path d="M36 128 L52 84 L96 72 L150 84 L168 116 L156 142 L120 150 L118 178 L98 178 L94 152 L62 152 L58 178 L40 178 Z" fill="${c}"/>
    <path d="M150 84 L186 66 L192 92 L168 116 Z" fill="#b83a34"/>
    <path d="M52 84 L40 50 L66 68 Z M84 74 L82 40 L102 64 Z" fill="#8f2b26"/>
    ${eyes(166, 166, 88, 5)}<path d="M172 104 l6 12 l6 -12 l6 10" stroke="#fff" stroke-width="4" fill="none"/>
    <path d="M36 128 C18 118 14 96 24 78 C34 94 40 108 44 122 Z" fill="#f59a3c"/>`,
  golem: (c) => `
    <path d="M58 60 L142 60 L156 110 L146 178 L116 178 L110 138 L90 138 L84 178 L54 178 L44 110 Z" fill="${c}"/>
    <path d="M58 60 L100 40 L142 60 L134 84 L66 84 Z" fill="#a7adb8"/>
    ${eyes(84, 116, 72, 5, '#ffb84d')}
    <path d="M44 96 L16 150 L38 162 L56 122 Z M156 96 L184 150 L162 162 L144 122 Z" fill="#767d89"/>
    <path d="M84 104 L100 118 L92 140 M116 100 L106 124" stroke="#565d68" stroke-width="5" fill="none"/>
    <circle cx="100" cy="122" r="9" fill="#ffb84d"/>`,
  spider: (c) => `
    <path d="M64 108 L24 78 M62 126 L16 122 M64 144 L28 170 M136 108 L176 78 M138 126 L184 122 M136 144 L172 170" stroke="#7d90a8" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="44" ry="40" fill="${c}"/>
    <circle cx="100" cy="86" r="26" fill="#9fb4c9"/>
    ${eyes(88, 112, 84, 6, '#e23b2e')}<circle cx="76" cy="96" r="4" fill="#e23b2e"/><circle cx="124" cy="96" r="4" fill="#e23b2e"/>
    <path d="M88 104 l5 14 l6 -12 l6 12 l5 -14" stroke="#33404f" stroke-width="4" fill="none"/>`,
  wraith: (c) => `
    <path d="M100 16 C136 16 154 48 154 92 L154 172 L136 150 L120 174 L100 150 L80 174 L64 150 L46 172 L46 92 C46 48 64 16 100 16 Z" fill="${c}" opacity=".92"/>
    <ellipse cx="100" cy="74" rx="30" ry="34" fill="#dfe6ff"/>
    ${eyes(88, 112, 70, 6, '#1d2748')}<ellipse cx="100" cy="96" rx="8" ry="13" fill="#1d2748"/>
    <path d="M52 110 L20 140 L34 152 L58 130 Z M148 110 L180 140 L166 152 L142 130 Z" fill="#55639c"/>`,
  imp: (c) => `
    <path d="M64 66 L40 30 L78 48 Z M136 66 L160 30 L122 48 Z" fill="#c97e24"/>
    <circle cx="100" cy="84" r="38" fill="${c}"/>
    <path d="M72 118 L128 118 L138 176 L62 176 Z" fill="#d98a2b"/>
    ${eyes(86, 114, 80, 6, '#4a2403')}<path d="M84 102 Q100 114 116 102 L110 112 L100 104 L90 112 Z" fill="#4a2403"/>
    <path d="M138 128 C162 118 170 96 162 76 C176 94 172 126 148 142 Z" fill="#f59a3c"/>`,
  knight: (c) => `
    <path d="M66 44 h68 v34 l-34 22 l-34 -22 Z" fill="${c}"/>
    <path d="M78 66 h44" stroke="#141a24" stroke-width="9"/>
    <path d="M100 44 C104 26 118 18 128 8 C130 26 122 40 110 48 Z" fill="#d9534f"/>
    <path d="M58 108 L142 108 L152 178 L48 178 Z" fill="#5d6a80"/>
    <path d="M58 108 L142 108 L146 132 L54 132 Z" fill="#74839c"/>
    <path d="M142 112 L182 60 L192 68 L158 128 Z" fill="#cfd9e6"/>
    <path d="M30 104 h34 v52 c0 14 -8 22 -17 26 c-9 -4 -17 -12 -17 -26 Z" fill="#46536a"/>`,
  bloom: (c) => `
    <path d="M100 178 C96 140 96 116 100 92 L112 92 C108 120 108 148 112 178 Z" fill="#4d7a4a"/>
    <g fill="${c}">
      <ellipse cx="100" cy="34" rx="17" ry="30"/><ellipse cx="58" cy="56" rx="16" ry="28" transform="rotate(-52 58 56)"/>
      <ellipse cx="142" cy="56" rx="16" ry="28" transform="rotate(52 142 56)"/>
      <ellipse cx="66" cy="94" rx="15" ry="25" transform="rotate(-105 66 94)"/>
      <ellipse cx="134" cy="94" rx="15" ry="25" transform="rotate(105 134 94)"/>
    </g>
    <circle cx="100" cy="70" r="27" fill="#f2d06b"/>${eyes(90, 110, 66, 5, '#5b3a05')}
    <ellipse cx="100" cy="84" rx="9" ry="7" fill="#5b3a05"/>
    <path d="M96 150 C70 138 54 146 42 164 C64 168 84 164 96 156 Z M108 158 C132 146 150 152 160 168 C140 174 120 170 108 164 Z" fill="#5d8f57"/>`,
  queen: (c) => `
    <path d="M66 52 L62 18 L84 38 L100 12 L116 38 L138 18 L134 52 Z" fill="${c}"/>
    <circle cx="100" cy="74" r="27" fill="#f0e9dc"/>${eyes(89, 111, 72, 4, '#2b2110')}
    <path d="M88 92 Q100 84 112 92" stroke="#2b2110" stroke-width="4" fill="none"/>
    <path d="M100 100 L146 178 L54 178 Z" fill="#3c4257"/>
    <path d="M100 100 L122 178 L78 178 Z" fill="#4c546e"/>
    <path d="M66 118 L34 152 L48 164 L76 136 Z M134 118 L166 152 L152 164 L124 136 Z" fill="#31374a"/>
    <circle cx="100" cy="126" r="8" fill="#e23b2e"/>`,
  brute: (c) => `
    <path d="M46 76 L154 76 L168 178 L124 178 L116 140 L84 140 L76 178 L32 178 Z" fill="${c}"/>
    <circle cx="100" cy="58" r="30" fill="#6e5a80"/>
    <path d="M72 44 L52 16 L84 32 Z M128 44 L148 16 L116 32 Z" fill="#d8cfc0"/>
    ${eyes(88, 112, 56, 5, '#ff5a3c')}<path d="M84 76 h32 l-6 10 h-20 Z" fill="#2e2438"/>
    <path d="M46 92 L12 156 L38 168 L58 122 Z M154 92 L188 156 L162 168 L142 122 Z" fill="#4c3d5c"/>
    <circle cx="100" cy="112" r="11" fill="#ff7a3c"/>`,
  serpent: (c) => `
    <path d="M28 172 C60 140 44 116 76 100 C108 84 128 96 128 70 L156 70 C156 118 118 122 92 138 C66 154 70 168 92 176 Z" fill="${c}"/>
    <path d="M118 44 L172 34 L178 62 L140 84 L116 74 Z" fill="#e8834a"/>
    <path d="M172 48 L196 40 M172 56 L194 60" stroke="#e23b2e" stroke-width="5" stroke-linecap="round"/>
    ${eyes(148, 148, 54, 6, '#2b1503')}
    <path d="M128 44 L116 16 L140 34 Z M146 40 L142 12 L160 32 Z" fill="#ffb84d"/>
    <path d="M52 150 a10 10 0 0 1 16 6 M84 124 a10 10 0 0 1 16 4" stroke="#a34a1d" stroke-width="6" fill="none"/>`,
  tyrant: (c) => `
    <path d="M58 40 L44 4 L78 28 Z M142 40 L156 4 L122 28 Z" fill="#2b1a16"/>
    <path d="M64 34 h72 v40 l-36 26 l-36 -26 Z" fill="#3a2320"/>
    ${eyes(84, 116, 58, 6, '#ffcf4d')}
    <path d="M80 84 h40 l-8 12 h-24 Z" fill="#ff7a3c"/>
    <path d="M48 108 L152 108 L166 182 L34 182 Z" fill="${c}"/>
    <path d="M48 108 L152 108 L158 140 L42 140 Z" fill="#b82a20"/>
    <circle cx="100" cy="146" r="17" fill="#ffd76a"/><circle cx="100" cy="146" r="9" fill="#fff3cf"/>
    <path d="M48 116 L10 168 L34 180 L60 142 Z M152 116 L190 168 L166 180 L140 142 Z" fill="#8f1f16"/>
    <path d="M70 108 C76 88 88 80 100 66 C112 80 124 88 130 108 Z" fill="#f59a3c"/>`,
};

export function creature(art, hue, cls = '') {
  const body = (BODIES[art] || BODIES.slime)(hue || '#e2703a');
  return `<svg class="creature ${cls}" viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
}
