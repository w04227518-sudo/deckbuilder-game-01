// Enemy roster: six regular foes, two elites and the boss, each with its own
// intent pattern (attack / block / buff / debuff) and hand-drawn SVG body.

export const ENEMY_TYPES = {
  ash_imp: {
    name: 'Ash Imp', hp: [24, 30], tier: 'normal',
    moves: [
      { kind: 'attack', value: 6, weight: 5 },
      { kind: 'attack', value: 4, hits: 2, weight: 3 },
      { kind: 'buff', strength: 1, weight: 2 },
    ],
  },
  soot_hound: {
    name: 'Soot Hound', hp: [30, 38], tier: 'normal',
    moves: [
      { kind: 'attack', value: 8, weight: 5 },
      { kind: 'attack', value: 5, hits: 2, weight: 3 },
      { kind: 'debuff', weak: 1, weight: 2 },
    ],
  },
  cinder_cultist: {
    name: 'Cinder Cultist', hp: [34, 42], tier: 'normal',
    moves: [
      { kind: 'buff', strength: 2, weight: 3 },
      { kind: 'attack', value: 7, weight: 5 },
      { kind: 'block', value: 8, weight: 2 },
    ],
  },
  rust_golem: {
    name: 'Rust Golem', hp: [48, 58], tier: 'normal',
    moves: [
      { kind: 'attack', value: 11, weight: 4 },
      { kind: 'block', value: 12, weight: 3 },
      { kind: 'attack', value: 7, weight: 3, block: 6 },
    ],
  },
  venom_wisp: {
    name: 'Venom Wisp', hp: [26, 32], tier: 'normal',
    moves: [
      { kind: 'attack', value: 5, poisonPlayer: 2, weight: 4 },
      { kind: 'debuff', vulnerable: 1, weight: 3 },
      { kind: 'attack', value: 9, weight: 3 },
    ],
  },
  shard_knight: {
    name: 'Shard Knight', hp: [52, 62], tier: 'normal',
    moves: [
      { kind: 'attack', value: 9, weight: 4 },
      { kind: 'block', value: 10, weight: 3 },
      { kind: 'attack', value: 6, hits: 2, weight: 3 },
    ],
  },
  pyre_warden: {
    name: 'Pyre Warden', hp: [80, 90], tier: 'elite',
    moves: [
      { kind: 'attack', value: 13, weight: 4 },
      { kind: 'buff', strength: 2, weight: 2 },
      { kind: 'attack', value: 6, hits: 3, weight: 3 },
      { kind: 'block', value: 14, weight: 2 },
    ],
  },
  hollow_queen: {
    name: 'Hollow Queen', hp: [74, 84], tier: 'elite',
    moves: [
      { kind: 'attack', value: 10, poisonPlayer: 3, weight: 3 },
      { kind: 'debuff', weak: 2, weight: 2 },
      { kind: 'attack', value: 15, weight: 3 },
      { kind: 'buff', strength: 2, block: 8, weight: 2 },
    ],
  },
  ember_tyrant: {
    name: 'The Ember Tyrant', hp: [118, 118], tier: 'boss',
    moves: [
      { kind: 'attack', value: 12, weight: 4 },
      { kind: 'attack', value: 6, hits: 3, weight: 3 },
      { kind: 'buff', strength: 2, weight: 2 },
      { kind: 'attack', value: 17, weight: 2 },
      { kind: 'block', value: 18, weight: 2 },
      { kind: 'debuff', vulnerable: 2, weak: 1, weight: 2 },
    ],
  },
};

export function encounterFor(rng, floor, kind) {
  const roll = (list) => list[Math.floor(rng() * list.length)];
  if (kind === 'boss') return ['ember_tyrant'];
  if (kind === 'elite') return [roll(['pyre_warden', 'hollow_queen'])];
  const early = [['ash_imp'], ['ash_imp', 'ash_imp'], ['soot_hound'], ['venom_wisp'], ['cinder_cultist']];
  const mid = [['soot_hound', 'ash_imp'], ['rust_golem'], ['cinder_cultist', 'venom_wisp'], ['shard_knight'], ['venom_wisp', 'venom_wisp']];
  const late = [['shard_knight', 'ash_imp'], ['rust_golem', 'cinder_cultist'], ['shard_knight', 'venom_wisp'], ['soot_hound', 'soot_hound'], ['rust_golem', 'venom_wisp']];
  return roll(floor <= 2 ? early : floor <= 6 ? mid : late).slice();
}

export function spawnEnemy(rng, typeId, floor) {
  const type = ENEMY_TYPES[typeId];
  const scale = type.tier === 'normal' ? Math.floor(floor * 0.5) : 0;
  const hp = type.hp[0] + Math.floor(rng() * (type.hp[1] - type.hp[0] + 1)) + scale;
  return {
    typeId, name: type.name, tier: type.tier,
    hp, maxHp: hp, block: 0,
    poison: 0, vulnerable: 0, weak: 0, strength: 0,
    intent: null, lastMoveKind: null, sameMoveStreak: 0,
  };
}

// Pick the next intent; the same move never repeats three turns in a row.
export function rollIntent(rng, enemy) {
  const moves = ENEMY_TYPES[enemy.typeId].moves;
  let total = 0;
  for (const m of moves) total += m.weight;
  for (let attempt = 0; attempt < 12; attempt++) {
    let roll = rng() * total;
    let chosen = moves[0];
    for (const m of moves) { roll -= m.weight; if (roll <= 0) { chosen = m; break; } }
    const key = `${chosen.kind}:${chosen.value || 0}:${chosen.hits || 1}`;
    if (key === enemy.lastMoveKind && enemy.sameMoveStreak >= 2 && attempt < 11) continue;
    enemy.sameMoveStreak = key === enemy.lastMoveKind ? enemy.sameMoveStreak + 1 : 1;
    enemy.lastMoveKind = key;
    enemy.intent = { ...chosen };
    return enemy.intent;
  }
  enemy.intent = { ...moves[0] };
  return enemy.intent;
}

// What the player reads above the enemy before committing to a turn.
export function describeIntent(enemy) {
  const move = enemy.intent;
  if (!move) return { icon: '?', label: 'Thinking', detail: '' };
  if (move.kind === 'attack') {
    let perHit = move.value + enemy.strength;
    if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
    const hits = move.hits || 1;
    return {
      icon: 'sword',
      label: hits > 1 ? `${perHit} × ${hits}` : `${perHit}`,
      detail: move.poisonPlayer ? `Attack + ${move.poisonPlayer} Poison` : 'Attack',
    };
  }
  if (move.kind === 'block') return { icon: 'shield', label: `${move.value}`, detail: 'Block' };
  if (move.kind === 'buff') return { icon: 'up', label: `+${move.strength || 0}`, detail: 'Gains Strength' };
  return { icon: 'hex', label: 'Hex', detail: 'Weakens you' };
}

// Hand-drawn SVG bodies (original shapes, no emoji, no borrowed art).
const BODIES = {
  ash_imp: `<path d="M60 118 L38 150 L52 152 L66 128 L74 152 L88 150 L68 118 Z" fill="#5b3a2e"/>
    <ellipse cx="64" cy="88" rx="34" ry="40" fill="#a34d2d"/>
    <path d="M34 58 Q18 30 8 34 Q20 58 30 70 Z" fill="#7c3a22"/><path d="M94 58 Q110 30 120 34 Q108 58 98 70 Z" fill="#7c3a22"/>
    <circle cx="50" cy="82" r="7" fill="#ffd23e"/><circle cx="78" cy="82" r="7" fill="#ffd23e"/>
    <circle cx="50" cy="82" r="3" fill="#20130c"/><circle cx="78" cy="82" r="3" fill="#20130c"/>
    <path d="M44 106 Q64 120 84 106 L78 116 L70 108 L64 118 L58 108 L50 116 Z" fill="#fff3d6"/>
    <path d="M30 92 Q8 104 12 128 L26 122 Q24 106 34 100 Z" fill="#8a4226"/><path d="M98 92 Q120 104 116 128 L102 122 Q104 106 94 100 Z" fill="#8a4226"/>`,
  soot_hound: `<ellipse cx="64" cy="102" rx="46" ry="30" fill="#3c3f4a"/>
    <path d="M96 84 L126 66 L120 92 L132 96 L104 112 Z" fill="#2c2f38"/>
    <path d="M100 70 L96 44 L114 60 Z" fill="#2c2f38"/><path d="M84 74 L76 50 L94 62 Z" fill="#343845"/>
    <circle cx="112" cy="82" r="5" fill="#ff7847"/><path d="M118 96 L126 104 L114 104 Z" fill="#e8e3d5"/>
    <rect x="34" y="122" width="10" height="30" rx="4" fill="#2c2f38"/><rect x="82" y="122" width="10" height="30" rx="4" fill="#2c2f38"/>
    <path d="M20 92 Q2 76 8 58 Q22 72 30 84 Z" fill="#343845"/>
    <path d="M44 84 Q64 74 84 84 L78 96 Q64 88 50 96 Z" fill="#ff7847" opacity=".55"/>`,
  cinder_cultist: `<path d="M64 18 L96 150 L32 150 Z" fill="#4a2c4f"/>
    <path d="M64 18 L84 150 L44 150 Z" fill="#5d3866"/>
    <circle cx="64" cy="58" r="20" fill="#2a1a30"/>
    <circle cx="57" cy="56" r="4" fill="#ffb347"/><circle cx="71" cy="56" r="4" fill="#ffb347"/>
    <path d="M64 78 L64 118" stroke="#ffb347" stroke-width="4" stroke-linecap="round"/>
    <circle cx="64" cy="96" r="9" fill="none" stroke="#ffb347" stroke-width="4"/>
    <path d="M38 104 Q18 96 14 76 L28 74 Q30 90 42 94 Z" fill="#4a2c4f"/><path d="M90 104 Q110 96 114 76 L100 74 Q98 90 86 94 Z" fill="#4a2c4f"/>
    <circle cx="16" cy="70" r="7" fill="#ff7847"/><circle cx="112" cy="70" r="7" fill="#ff7847"/>`,
  rust_golem: `<rect x="34" y="52" width="60" height="66" rx="10" fill="#7a5a44"/>
    <rect x="42" y="24" width="44" height="34" rx="8" fill="#8a6a50"/>
    <rect x="50" y="38" width="10" height="6" fill="#ffd23e"/><rect x="68" y="38" width="10" height="6" fill="#ffd23e"/>
    <rect x="8" y="56" width="24" height="62" rx="10" fill="#6b4e39"/><rect x="96" y="56" width="24" height="62" rx="10" fill="#6b4e39"/>
    <rect x="40" y="118" width="18" height="34" rx="6" fill="#5d4230"/><rect x="70" y="118" width="18" height="34" rx="6" fill="#5d4230"/>
    <circle cx="64" cy="84" r="13" fill="#ff7847"/><circle cx="64" cy="84" r="6" fill="#ffd23e"/>
    <path d="M38 60 L52 74 M90 60 L76 74" stroke="#4c3626" stroke-width="5" stroke-linecap="round"/>`,
  venom_wisp: `<path d="M64 14 Q102 52 96 96 Q92 132 64 148 Q36 132 32 96 Q26 52 64 14 Z" fill="#3f7d4e" opacity=".92"/>
    <path d="M64 34 Q88 62 84 94 Q80 120 64 130 Q48 120 44 94 Q40 62 64 34 Z" fill="#57a866"/>
    <circle cx="52" cy="82" r="6" fill="#eaffd0"/><circle cx="76" cy="82" r="6" fill="#eaffd0"/>
    <circle cx="52" cy="82" r="2.6" fill="#14301c"/><circle cx="76" cy="82" r="2.6" fill="#14301c"/>
    <ellipse cx="64" cy="104" rx="8" ry="11" fill="#1d4428"/>
    <circle cx="38" cy="118" r="5" fill="#9fe870"/><circle cx="92" cy="112" r="4" fill="#9fe870"/><circle cx="84" cy="46" r="4" fill="#9fe870"/>`,
  shard_knight: `<path d="M64 12 L84 44 L80 118 L48 118 L44 44 Z" fill="#5d6b7d"/>
    <path d="M64 12 L84 44 L64 58 L44 44 Z" fill="#7d8ea3"/>
    <rect x="52" y="40" width="24" height="7" rx="3" fill="#ffd23e"/>
    <path d="M30 58 L48 66 L44 124 L26 112 Z" fill="#46536a"/><path d="M98 58 L80 66 L84 124 L102 112 Z" fill="#46536a"/>
    <path d="M104 30 L112 96 L104 96 L98 40 Z" fill="#cfd8e3"/><path d="M92 92 L116 92 L116 100 L92 100 Z" fill="#8a6a3b"/>
    <path d="M48 118 L44 152 L58 152 L62 124 L66 152 L80 152 L80 118 Z" fill="#46536a"/>
    <circle cx="64" cy="84" r="10" fill="#6fd3e7"/>`,
  pyre_warden: `<path d="M64 8 Q92 44 88 84 L40 84 Q36 44 64 8 Z" fill="#ff7847"/>
    <path d="M64 28 Q82 54 78 84 L50 84 Q46 54 64 28 Z" fill="#ffb347"/>
    <path d="M34 84 L94 84 L104 152 L24 152 Z" fill="#5b3a2e"/>
    <rect x="24" y="98" width="80" height="10" fill="#3c261c"/>
    <circle cx="52" cy="66" r="5" fill="#20130c"/><circle cx="76" cy="66" r="5" fill="#20130c"/>
    <path d="M14 92 L34 98 L30 140 L10 132 Z" fill="#7c4a34"/><path d="M114 92 L94 98 L98 140 L118 132 Z" fill="#7c4a34"/>
    <circle cx="64" cy="124" r="12" fill="#ffd23e"/><circle cx="64" cy="124" r="6" fill="#ff7847"/>`,
  hollow_queen: `<path d="M64 34 L104 152 L24 152 Z" fill="#2e3a4a"/>
    <path d="M64 34 L86 152 L42 152 Z" fill="#3d4e63"/>
    <circle cx="64" cy="52" r="19" fill="#d9e2ec"/>
    <path d="M46 40 L40 16 L56 30 L64 10 L72 30 L88 16 L82 40 Z" fill="#ffc857"/>
    <circle cx="57" cy="50" r="3.6" fill="#16202c"/><circle cx="71" cy="50" r="3.6" fill="#16202c"/>
    <path d="M56 66 Q64 61 72 66" stroke="#16202c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M40 96 Q16 88 12 64 L26 60 Q28 80 44 86 Z" fill="#2e3a4a"/><path d="M88 96 Q112 88 116 64 L102 60 Q100 80 84 86 Z" fill="#2e3a4a"/>
    <circle cx="64" cy="104" r="9" fill="#6fd3e7"/>`,
  ember_tyrant: `<path d="M20 60 Q4 22 22 8 Q34 34 40 52 Z" fill="#3c261c"/><path d="M108 60 Q124 22 106 8 Q94 34 88 52 Z" fill="#3c261c"/>
    <ellipse cx="64" cy="92" rx="42" ry="52" fill="#8a3324"/>
    <ellipse cx="64" cy="108" rx="26" ry="34" fill="#a34d2d"/>
    <circle cx="48" cy="66" r="7" fill="#ffd23e"/><circle cx="80" cy="66" r="7" fill="#ffd23e"/>
    <circle cx="48" cy="66" r="3" fill="#20130c"/><circle cx="80" cy="66" r="3" fill="#20130c"/>
    <path d="M40 90 Q64 106 88 90 L82 104 L72 94 L64 108 L56 94 L46 104 Z" fill="#fff3d6"/>
    <path d="M24 84 Q2 100 8 132 L24 126 Q20 104 32 96 Z" fill="#6e2a1e"/><path d="M104 84 Q126 100 120 132 L104 126 Q108 104 96 96 Z" fill="#6e2a1e"/>
    <path d="M64 16 Q78 34 72 48 L56 48 Q50 34 64 16 Z" fill="#ff7847"/><path d="M64 28 Q72 38 68 48 L60 48 Q56 38 64 28 Z" fill="#ffd23e"/>
    <circle cx="64" cy="126" r="11" fill="#ffd23e"/><circle cx="64" cy="126" r="5" fill="#ff7847"/>`,
};

export function enemyArtSvg(typeId) {
  return `<svg viewBox="0 0 128 160" class="enemy-art" aria-hidden="true">${BODIES[typeId] || BODIES.ash_imp}</svg>`;
}
