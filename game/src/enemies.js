// Enemy roster: 10 regular foes, 3 elites and the Ember Tyrant. Each foe has
// a move list; combat.js picks intents from it so the badge above the enemy
// always tells the truth. `art` keys into the SVG bodies in icons.js.

const E = (id, name, hp, art, hue, moves, blurb) =>
  ({ id, name, hp, art, hue, moves, blurb });

const atk = (dmg, hits = 1) => ({ kind: 'atk', dmg, hits });
const blk = (amt) => ({ kind: 'block', amt });
const buff = (str) => ({ kind: 'buff', str });
const hex = (weak = 0, vuln = 0) => ({ kind: 'hex', weak, vuln });
const venom = (poison) => ({ kind: 'venom', poison });

export const ENEMIES = {
  slime: E('slime', 'Cinder Slime', 30, 'slime', '#e2703a', [atk(6), atk(8), blk(6)], 'It jiggles with stolen fire.'),
  wisp: E('wisp', 'Venom Wisp', 26, 'wisp', '#7bc96f', [venom(3), atk(5), hex(1)], 'A green light that hates you.'),
  cultist: E('cultist', 'Ash Cultist', 38, 'cultist', '#9b7ede', [buff(2), atk(7), atk(9)], 'Chanting makes it stronger. Kill it fast.'),
  hound: E('hound', 'Magma Hound', 34, 'hound', '#d9534f', [atk(5, 2), atk(10), atk(5, 2)], 'Two bites, always two bites.'),
  golem: E('golem', 'Basalt Golem', 52, 'golem', '#8a8f98', [atk(12), blk(10), atk(12)], 'Slow, patient, very hard.'),
  spider: E('spider', 'Glass Spider', 28, 'spider', '#b8c7d9', [atk(4, 3), venom(2), atk(8)], 'Its legs ring like bells.'),
  wraith: E('wraith', 'Hollow Wraith', 40, 'wraith', '#6f7fb8', [hex(0, 2), atk(11), atk(7)], 'It marks you, then it collects.'),
  imp: E('imp', 'Spark Imp', 24, 'imp', '#f2b04a', [atk(6), atk(6), buff(1)], 'Small, loud, on fire.'),
  knight: E('knight', 'Fallen Knight', 56, 'knight', '#7a8699', [atk(10), blk(12), atk(7, 2)], 'It remembers every duel it lost.'),
  bloom: E('bloom', 'Corpse Bloom', 44, 'bloom', '#c96f9b', [venom(4), blk(8), atk(9)], 'Sweet smell. Terrible pollen.'),
  moth: E('moth', 'Ember Moth', 32, 'wisp', '#f2b04a', [atk(4, 2), hex(1, 1), atk(9)], 'It only wants the light. Your light.'),
  acolyte: E('acolyte', 'Cinder Acolyte', 46, 'cultist', '#d96f32', [buff(2), venom(3), atk(11)], 'The Tyrant\'s youngest, angriest priest.'),
  // elites
  queen: E('queen', 'Hollow Queen', 86, 'queen', '#c9a227', [atk(15), hex(2), atk(8, 2), buff(2)], 'She collects crowns and grudges.'),
  brute: E('brute', 'Obsidian Brute', 105, 'brute', '#5b4a68', [atk(18), atk(9, 2), blk(14), buff(2)], 'A mountain that learned to swing.'),
  serpent: E('serpent', 'Ember Serpent', 92, 'serpent', '#d96f32', [venom(5), atk(13), atk(6, 3)], 'Every scale is a coal.'),
  // boss
  tyrant: E('tyrant', 'THE EMBER TYRANT', 168, 'tyrant', '#e23b2e',
    [atk(16), atk(9, 2), hex(1, 1), atk(22), blk(16), buff(2)],
    'The furnace at the bottom of the world.'),
};

const BATTLE_SETS = [
  ['slime'], ['wisp', 'imp'], ['cultist'], ['hound'], ['slime', 'wisp'],
  ['spider'], ['golem'], ['imp', 'imp'], ['wraith'], ['bloom'],
  ['knight'], ['hound', 'wisp'], ['cultist', 'slime'], ['spider', 'imp'],
  ['golem', 'wisp'], ['knight', 'imp'], ['bloom', 'spider'], ['wraith', 'cultist'],
  ['moth', 'moth'], ['acolyte'], ['moth', 'spider'], ['acolyte', 'imp'],
];
const ELITE_SETS = [['queen'], ['brute'], ['serpent'], ['queen', 'wisp']];

export function encounterFor(rng, kind, floor) {
  if (kind === 'boss') return ['tyrant'];
  if (kind === 'elite') return rng.pick(ELITE_SETS).slice();
  const tier = floor <= 3 ? BATTLE_SETS.slice(0, 6)
    : floor <= 7 ? BATTLE_SETS.slice(4, 13)
    : BATTLE_SETS.slice(9);
  return rng.pick(tier).slice();
}

export function scaleHp(base, floor, diff) {
  const mult = diff === 'inferno' ? 1.12 : diff === 'blaze' ? 1.0 : 0.88;
  return Math.round(base * mult * (1 + Math.max(0, floor - 4) * 0.03));
}
