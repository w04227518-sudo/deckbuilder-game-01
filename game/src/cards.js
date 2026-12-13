// The card library: 58 original cards (v3 added a second hero's starters,
// combo / parry cards and three curses). Effects are plain data; combat.js
// interprets them. `up` overrides fields when a card is upgraded at a shrine.
// fx keys: dmg/hits (per hit), aoe (hit everyone), block, poison, vuln, weak,
// str, dex, draw, energy, heal, thorns, regen, self (lose HP), exhaust,
// gold, doublePoison, dmgPerPoison, blockPerCard, comboDmg (extra damage per
// card already played this turn), parry (arm a perfect-block payoff),
// riposte (bonus damage after a perfect block), venomAura (your Poison
// applications gain +N), curseEnd (a curse's end-of-turn sting).

const C = (id, name, cost, type, rarity, icon, fx, up, text) =>
  ({ id, name, cost, type, rarity, icon, fx, up: up || {}, text });

export const CARD_LIBRARY = [
  // --- starter & commons ---
  C('slash', 'Cinder Slash', 1, 'attack', 'common', 'blade', { dmg: 7 }, { dmg: 10 }, 'Deal 7 damage.'),
  C('guard', 'Ash Guard', 1, 'skill', 'common', 'shield', { block: 6 }, { block: 9 }, 'Gain 6 Block.'),
  C('dart', 'Venom Dart', 1, 'attack', 'common', 'dart', { dmg: 4, poison: 3 }, { dmg: 5, poison: 5 }, 'Deal 4 damage. Apply 3 Poison.'),
  C('fangs', 'Twin Fangs', 1, 'attack', 'common', 'fangs', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }, 'Deal 4 damage twice.'),
  C('skin', 'Stone Skin', 1, 'skill', 'common', 'stone', { block: 8 }, { block: 12 }, 'Gain 8 Block.'),
  C('ember', 'Ember Toss', 0, 'attack', 'common', 'flame', { dmg: 4 }, { dmg: 7 }, 'Deal 4 damage.'),
  C('sweep', 'Sweeping Arc', 1, 'attack', 'common', 'arc', { dmg: 5, aoe: 1 }, { dmg: 8, aoe: 1 }, 'Deal 5 damage to ALL enemies.'),
  C('brace', 'Brace', 1, 'skill', 'common', 'shield', { block: 5, draw: 1 }, { block: 8, draw: 1 }, 'Gain 5 Block. Draw 1 card.'),
  C('jab', 'Needle Jab', 0, 'attack', 'common', 'dart', { dmg: 3, vuln: 1 }, { dmg: 4, vuln: 2 }, 'Deal 3 damage. Apply 1 Vulnerable.'),
  C('shove', 'Shove', 1, 'attack', 'common', 'fist', { dmg: 6, weak: 1 }, { dmg: 9, weak: 2 }, 'Deal 6 damage. Apply 1 Weak.'),
  C('kindle', 'Kindle', 1, 'skill', 'common', 'flame', { energy: 1, draw: 1, exhaust: 1 }, { energy: 2, draw: 1, exhaust: 1 }, 'Gain 1 Energy. Draw 1. Exhaust.'),
  C('salve', 'Field Salve', 1, 'skill', 'common', 'heart', { heal: 6, exhaust: 1 }, { heal: 10, exhaust: 1 }, 'Heal 6 HP. Exhaust.'),
  C('spikes', 'Briar Coat', 1, 'skill', 'common', 'thorn', { thorns: 3, block: 4 }, { thorns: 5, block: 6 }, 'Gain 4 Block and 3 Thorns this combat.'),
  C('lunge', 'Flame Lunge', 2, 'attack', 'common', 'blade', { dmg: 13 }, { dmg: 18 }, 'Deal 13 damage.'),
  C('wall', 'Basalt Wall', 2, 'skill', 'common', 'stone', { block: 15 }, { block: 20 }, 'Gain 15 Block.'),
  C('cloud', 'Spore Cloud', 1, 'skill', 'common', 'spore', { poison: 2, aoe: 1 }, { poison: 4, aoe: 1 }, 'Apply 2 Poison to ALL enemies.'),
  // --- uncommons ---
  C('rage', 'Kindled Rage', 1, 'power', 'uncommon', 'mask', { str: 2 }, { str: 3 }, 'Gain 2 Strength.'),
  C('footwork', 'Ashen Footwork', 1, 'power', 'uncommon', 'boot', { dex: 2 }, { dex: 3 }, 'Gain 2 Dexterity.'),
  C('venomblade', 'Venom Blade', 1, 'attack', 'uncommon', 'blade', { dmg: 6, poison: 4 }, { dmg: 8, poison: 6 }, 'Deal 6 damage. Apply 4 Poison.'),
  C('catalyst', 'Catalyst', 1, 'skill', 'uncommon', 'flask', { doublePoison: 1, exhaust: 1 }, { doublePoison: 1, exhaust: 1, cost: 0 }, 'Double an enemy\'s Poison. Exhaust.'),
  C('flurry', 'Ember Flurry', 2, 'attack', 'uncommon', 'arc', { dmg: 3, hits: 4 }, { dmg: 4, hits: 4 }, 'Deal 3 damage 4 times.'),
  C('drain', 'Soul Drain', 1, 'attack', 'uncommon', 'heart', { dmg: 7, heal: 3 }, { dmg: 10, heal: 5 }, 'Deal 7 damage. Heal 3 HP.'),
  C('bulwark', 'Bulwark', 1, 'skill', 'uncommon', 'shield', { blockPerCard: 2, block: 3 }, { blockPerCard: 3, block: 4 }, 'Gain 3 Block, +2 per card in hand.'),
  C('hexmark', 'Hex Mark', 1, 'skill', 'uncommon', 'eye', { vuln: 2, weak: 2 }, { vuln: 3, weak: 3 }, 'Apply 2 Vulnerable and 2 Weak.'),
  C('adrenal', 'Adrenaline', 0, 'skill', 'uncommon', 'bolt', { energy: 1, draw: 2, exhaust: 1 }, { energy: 1, draw: 3, exhaust: 1 }, 'Gain 1 Energy. Draw 2. Exhaust.'),
  C('regen', 'Phoenix Blood', 1, 'power', 'uncommon', 'flame', { regen: 2 }, { regen: 3 }, 'Heal 2 HP at the start of each turn.'),
  C('reckless', 'Reckless Pyre', 2, 'attack', 'uncommon', 'flame', { dmg: 20, self: 4 }, { dmg: 27, self: 4 }, 'Deal 20 damage. Lose 4 HP.'),
  C('mirror', 'Mirror Stance', 1, 'skill', 'uncommon', 'mirror', { block: 7, thorns: 2, draw: 1 }, { block: 10, thorns: 3, draw: 1 }, 'Gain 7 Block, 2 Thorns. Draw 1.'),
  C('poisonrain', 'Poison Rain', 2, 'attack', 'uncommon', 'spore', { dmg: 6, poison: 3, aoe: 1 }, { dmg: 9, poison: 4, aoe: 1 }, 'Deal 6 damage and 3 Poison to ALL.'),
  C('tactics', 'Battle Tactics', 1, 'skill', 'uncommon', 'eye', { draw: 3 }, { draw: 4 }, 'Draw 3 cards.'),
  C('ironwill', 'Iron Will', 2, 'power', 'uncommon', 'stone', { dex: 1, str: 1, block: 6 }, { dex: 2, str: 2, block: 8 }, 'Gain 1 Strength, 1 Dexterity, 6 Block.'),
  C('execute', 'Executioner', 2, 'attack', 'uncommon', 'blade', { dmg: 10, dmgPerPoison: 1 }, { dmg: 14, dmgPerPoison: 1 }, 'Deal 10 damage, +1 per Poison on target.'),
  // --- rares ---
  C('inferno', 'Inferno', 3, 'attack', 'rare', 'flame', { dmg: 16, aoe: 1, vuln: 1 }, { dmg: 22, aoe: 1, vuln: 2 }, 'Deal 16 damage to ALL. Apply 1 Vulnerable.'),
  C('avatar', 'Ember Avatar', 3, 'power', 'rare', 'mask', { str: 3, dex: 2, regen: 1 }, { str: 4, dex: 3, regen: 2, cost: 2 }, 'Gain 3 Strength, 2 Dexterity, 1 Regen.'),
  C('thornlord', 'Thornlord', 2, 'power', 'rare', 'thorn', { thorns: 6 }, { thorns: 9 }, 'Gain 6 Thorns.'),
  C('deathbloom', 'Death Bloom', 2, 'skill', 'rare', 'spore', { poison: 8, aoe: 1, exhaust: 1 }, { poison: 12, aoe: 1, exhaust: 1 }, 'Apply 8 Poison to ALL. Exhaust.'),
  C('phoenix', 'Phoenix Rebirth', 2, 'skill', 'rare', 'heart', { heal: 16, exhaust: 1 }, { heal: 24, exhaust: 1 }, 'Heal 16 HP. Exhaust.'),
  C('storm', 'Blade Storm', 3, 'attack', 'rare', 'arc', { dmg: 5, hits: 6 }, { dmg: 6, hits: 6 }, 'Deal 5 damage 6 times.'),
  C('overcharge', 'Overcharge', 0, 'skill', 'rare', 'bolt', { energy: 2, draw: 2, self: 3, exhaust: 1 }, { energy: 3, draw: 2, self: 3, exhaust: 1 }, 'Gain 2 Energy. Draw 2. Lose 3 HP. Exhaust.'),
  C('tyrantbane', 'Tyrantbane', 2, 'attack', 'rare', 'crown', { dmg: 18, vuln: 2 }, { dmg: 25, vuln: 3 }, 'Deal 18 damage. Apply 2 Vulnerable.'),
  // --- v3: Ash Witch starters + combo / parry tech ---
  C('hexbolt', 'Hex Bolt', 1, 'attack', 'common', 'moon', { dmg: 5, weak: 1 }, { dmg: 7, weak: 2 }, 'Deal 5 damage. Apply 1 Weak.'),
  C('wardveil', 'Ward Veil', 1, 'skill', 'common', 'shield', { block: 4, poison: 2 }, { block: 6, poison: 4 }, 'Gain 4 Block. Apply 2 Poison.'),
  C('emberchain', 'Ember Chain', 1, 'attack', 'common', 'chain', { dmg: 4, comboDmg: 3 }, { dmg: 5, comboDmg: 4 }, 'Deal 4 damage, +3 per card played this turn. COMBO.'),
  C('quickstep', 'Quickstep', 0, 'skill', 'common', 'boot', { block: 3, draw: 1 }, { block: 5, draw: 1 }, 'Gain 3 Block. Draw 1. Build the combo.'),
  C('parry', 'Perfect Parry', 1, 'skill', 'uncommon', 'shield', { block: 8, parry: 1 }, { block: 11, parry: 1 }, 'Gain 8 Block. If you PERFECT BLOCK, draw 2.'),
  C('riposte', 'Riposte', 1, 'attack', 'uncommon', 'blade', { dmg: 6, riposte: 8 }, { dmg: 8, riposte: 11 }, 'Deal 6 damage. +8 if you perfect-blocked last turn.'),
  C('soulfire', 'Soulfire', 2, 'attack', 'uncommon', 'flame', { dmg: 9, aoe: 1, self: 2 }, { dmg: 13, aoe: 1, self: 2 }, 'Deal 9 damage to ALL. Lose 2 HP.'),
  C('bloodpact', 'Blood Pact', 0, 'skill', 'uncommon', 'heart', { energy: 2, draw: 1, self: 4, exhaust: 1 }, { energy: 2, draw: 2, self: 4, exhaust: 1 }, 'Gain 2 Energy. Draw 1. Lose 4 HP. Exhaust.'),
  C('venomheart', 'Venom Heart', 1, 'power', 'uncommon', 'flask', { venomAura: 1 }, { venomAura: 2 }, 'Your Poison applications apply +1 more.'),
  C('gilded', 'Gilded Strike', 1, 'attack', 'uncommon', 'coin', { dmg: 8, gold: 15 }, { dmg: 11, gold: 25 }, 'Deal 8 damage. Gain 15 gold.'),
  C('ashstorm', 'Ash Storm', 2, 'attack', 'uncommon', 'arc', { dmg: 7, aoe: 1, weak: 1 }, { dmg: 10, aoe: 1, weak: 1 }, 'Deal 7 damage and 1 Weak to ALL.'),
  C('starfall', 'Starfall', 3, 'attack', 'rare', 'star', { dmg: 7, hits: 2, aoe: 1 }, { dmg: 9, hits: 2, aoe: 1 }, 'Deal 7 damage twice to ALL enemies.'),
  C('thornnova', 'Thorn Nova', 2, 'skill', 'rare', 'thorn', { block: 10, thorns: 4, draw: 1 }, { block: 14, thorns: 6, draw: 2 }, 'Gain 10 Block, 4 Thorns. Draw 1.'),
  C('secondwind', 'Second Wind', 2, 'skill', 'rare', 'heart', { heal: 10, draw: 2, exhaust: 1 }, { heal: 14, draw: 3, exhaust: 1 }, 'Heal 10 HP. Draw 2. Exhaust.'),
  C('pyreheart', 'Pyre Heart', 2, 'power', 'rare', 'flame', { str: 2, regen: 2, thorns: 2 }, { str: 3, regen: 3, thorns: 3 }, 'Gain 2 Strength, 2 Regen, 2 Thorns.'),
  // --- curses: dead weight with teeth. Purge them, or suffer. ---
  C('curse-ash', 'Ashen Curse', 9, 'curse', 'curse', 'skull', { curseEnd: 'self2' }, {}, 'CURSE. Unplayable. End of turn: lose 2 HP.'),
  C('curse-chains', 'Heavy Chains', 9, 'curse', 'curse', 'chain', { curseEnd: 'weak1' }, {}, 'CURSE. Unplayable. End of turn: gain 1 Weak.'),
  C('curse-wound', 'Smoldering Wound', 9, 'curse', 'curse', 'flame', { curseEnd: 'poison2' }, {}, 'CURSE. Unplayable. End of turn: gain 2 Poison.'),
];

export const CURSE_IDS = ['curse-ash', 'curse-chains', 'curse-wound'];

export const CARDS_BY_ID = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));

export function resolveCard(inst) {
  const base = CARDS_BY_ID[inst.id];
  if (!inst.up) return { ...base, fx: base.fx, up: false };
  const fx = { ...base.fx, ...base.up };
  const cost = fx.cost !== undefined ? fx.cost : base.cost;
  delete fx.cost;
  return { ...base, fx, cost, up: true, name: base.name + '+' };
}

export function makeCardInstance(id, up = false) {
  return { id, up };
}

export function starterDeck(hero = 'knight') {
  if (hero === 'witch') {
    return [
      ...Array.from({ length: 4 }, () => makeCardInstance('hexbolt')),
      ...Array.from({ length: 4 }, () => makeCardInstance('wardveil')),
      makeCardInstance('dart'),
      makeCardInstance('cloud'),
      makeCardInstance('quickstep'),
    ];
  }
  return [
    ...Array.from({ length: 5 }, () => makeCardInstance('slash')),
    ...Array.from({ length: 4 }, () => makeCardInstance('guard')),
    makeCardInstance('dart'),
    makeCardInstance('fangs'),
  ];
}

export const HEROES = {
  knight: {
    id: 'knight', name: 'the Ember Knight', art: 'hero', hue: '#44506b', hp: 78,
    blurb: '78 HP. Starts combat with 4 Block and 1 Strength. Honest steel, honest fire.',
  },
  witch: {
    id: 'witch', name: 'the Ash Witch', art: 'witch', hue: '#7a4a9e', hp: 60,
    blurb: '60 HP. Her Poison ticks for +1. Hexes, veils and slow green death.',
  },
};

const REWARD_POOL = CARD_LIBRARY.filter(
  (c) => !['slash', 'guard', 'hexbolt', 'wardveil'].includes(c.id) && c.type !== 'curse');

export function rollCardRewards(rng, count = 3, rareBoost = 0) {
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted([
      ['common', 58], ['uncommon', 32], ['rare', 10 + rareBoost],
    ]);
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const card = rng.pick(pool);
    used.add(card.id);
    picks.push(makeCardInstance(card.id));
  }
  return picks;
}

export function cardNeedsTarget(card) {
  const fx = card.fx;
  return !fx.aoe && (fx.dmg || fx.poison || fx.vuln || fx.weak || fx.doublePoison);
}
