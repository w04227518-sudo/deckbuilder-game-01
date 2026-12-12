// The card library: 26 original cards across attack / skill / power, three rarities.
// Effects are data; combat.js interprets them. `up` is merged over the base card when upgraded.

export const RARITY_COLORS = { starter: '#9aa7b4', common: '#e8e3d5', uncommon: '#6fd3e7', rare: '#ffc857' };

function card(id, name, cost, type, rarity, target, art, text, fx, upText, upFx) {
  return { id, name, cost, type, rarity, target, art, text, fx, upText, upFx: upFx || {} };
}

export const CARD_LIBRARY = [
  // --- starters ---
  card('ember_strike', 'Ember Strike', 1, 'attack', 'starter', 'enemy', 'flame',
    'Deal 6 damage.', { damage: 6 }, 'Deal 9 damage.', { damage: 9 }),
  card('ash_guard', 'Ash Guard', 1, 'skill', 'starter', 'none', 'shield',
    'Gain 5 Block.', { block: 5 }, 'Gain 8 Block.', { block: 8 }),
  card('spark_toss', 'Spark Toss', 0, 'attack', 'starter', 'enemy', 'spark',
    'Deal 3 damage. Draw 1 card.', { damage: 3, draw: 1 }, 'Deal 5 damage. Draw 1 card.', { damage: 5 }),

  // --- common attacks ---
  card('cinder_slash', 'Cinder Slash', 1, 'attack', 'common', 'enemy', 'blade',
    'Deal 8 damage.', { damage: 8 }, 'Deal 11 damage.', { damage: 11 }),
  card('twin_fangs', 'Twin Fangs', 1, 'attack', 'common', 'enemy', 'fangs',
    'Deal 4 damage twice.', { damage: 4, hits: 2 }, 'Deal 5 damage twice.', { damage: 5 }),
  card('venom_dart', 'Venom Dart', 1, 'attack', 'common', 'enemy', 'dart',
    'Deal 4 damage. Apply 3 Poison.', { damage: 4, poison: 3 }, 'Deal 6 damage. Apply 4 Poison.', { damage: 6, poison: 4 }),
  card('low_sweep', 'Low Sweep', 1, 'attack', 'common', 'enemy', 'wave',
    'Deal 5 damage. Apply 1 Weak.', { damage: 5, weak: 1 }, 'Deal 7 damage. Apply 2 Weak.', { damage: 7, weak: 2 }),
  card('shatter_blow', 'Shatter Blow', 2, 'attack', 'common', 'enemy', 'hammer',
    'Deal 14 damage.', { damage: 14 }, 'Deal 18 damage.', { damage: 18 }),
  card('ember_arc', 'Ember Arc', 1, 'attack', 'common', 'all', 'arc',
    'Deal 5 damage to ALL enemies.', { damage: 5 }, 'Deal 7 damage to ALL enemies.', { damage: 7 }),

  // --- common skills ---
  card('stone_skin', 'Stone Skin', 1, 'skill', 'common', 'none', 'stone',
    'Gain 8 Block.', { block: 8 }, 'Gain 11 Block.', { block: 11 }),
  card('quick_step', 'Quick Step', 0, 'skill', 'common', 'none', 'boot',
    'Gain 3 Block. Draw 1 card.', { block: 3, draw: 1 }, 'Gain 5 Block. Draw 1 card.', { block: 5 }),
  card('deep_breath', 'Deep Breath', 0, 'skill', 'common', 'none', 'wind',
    'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true }, 'Gain 2 Energy. Exhaust.', { energy: 2 }),
  card('smoke_veil', 'Smoke Veil', 1, 'skill', 'common', 'none', 'smoke',
    'Gain 6 Block. Apply 1 Weak to ALL enemies.', { block: 6, weakAll: 1 },
    'Gain 9 Block. Apply 1 Weak to ALL enemies.', { block: 9 }),
  card('field_tonic', 'Field Tonic', 1, 'skill', 'common', 'none', 'flask',
    'Heal 6 HP. Exhaust.', { heal: 6, exhaust: true }, 'Heal 10 HP. Exhaust.', { heal: 10 }),

  // --- uncommon ---
  card('kindled_rage', 'Kindled Rage', 1, 'power', 'uncommon', 'none', 'rage',
    'Gain 2 Strength.', { strength: 2 }, 'Gain 3 Strength.', { strength: 3 }),
  card('expose', 'Expose', 1, 'skill', 'uncommon', 'enemy', 'eye',
    'Apply 2 Vulnerable.', { vulnerable: 2 }, 'Apply 3 Vulnerable.', { vulnerable: 3 }),
  card('toxic_cloud', 'Toxic Cloud', 2, 'skill', 'uncommon', 'all', 'cloud',
    'Apply 4 Poison to ALL enemies.', { poison: 4 }, 'Apply 6 Poison to ALL enemies.', { poison: 6 }),
  card('flurry', 'Flurry of Coals', 2, 'attack', 'uncommon', 'enemy', 'coals',
    'Deal 3 damage 4 times.', { damage: 3, hits: 4 }, 'Deal 4 damage 4 times.', { damage: 4 }),
  card('guardian_stance', 'Guardian Stance', 2, 'power', 'uncommon', 'none', 'banner',
    'At the start of your turn, gain 4 Block.', { blockPerTurn: 4 },
    'At the start of your turn, gain 6 Block.', { blockPerTurn: 6 }),
  card('second_wind', 'Second Wind', 1, 'skill', 'uncommon', 'none', 'wind',
    'Draw 3 cards.', { draw: 3 }, 'Draw 4 cards.', { draw: 4 }),
  card('leeching_edge', 'Leeching Edge', 1, 'attack', 'uncommon', 'enemy', 'leech',
    'Deal 7 damage. Heal HP equal to unblocked damage.', { damage: 7, lifesteal: true },
    'Deal 10 damage. Heal HP equal to unblocked damage.', { damage: 10 }),
  card('mirror_wall', 'Mirror Wall', 2, 'skill', 'uncommon', 'none', 'mirror',
    'Gain 12 Block. Draw 1 card.', { block: 12, draw: 1 }, 'Gain 16 Block. Draw 1 card.', { block: 16 }),

  // --- rare ---
  card('inferno', 'Inferno', 3, 'attack', 'rare', 'all', 'inferno',
    'Deal 16 damage to ALL enemies. Apply 2 Vulnerable to ALL.', { damage: 16, vulnerableAll: 2 },
    'Deal 20 damage to ALL enemies. Apply 2 Vulnerable to ALL.', { damage: 20 }),
  card('phoenix_heart', 'Phoenix Heart', 2, 'power', 'rare', 'none', 'phoenix',
    'Gain 1 extra Energy each turn.', { energyPerTurn: 1 }, 'Gain 1 extra Energy each turn. Draw 1 card now.', { draw: 1 }),
  card('executioner', 'Executioner', 2, 'attack', 'rare', 'enemy', 'axe',
    'Deal 12 damage. Double damage if the enemy is below half HP.', { damage: 12, execute: true },
    'Deal 16 damage. Double damage if the enemy is below half HP.', { damage: 16 }),
  card('plague_bloom', 'Plague Bloom', 2, 'skill', 'rare', 'enemy', 'bloom',
    'Triple the enemy\u2019s Poison.', { triplePoison: true }, 'Triple the enemy\u2019s Poison. Draw 2 cards.', { draw: 2 }),
  card('aegis_of_dawn', 'Aegis of Dawn', 3, 'skill', 'rare', 'none', 'sun',
    'Gain 20 Block. Gain 1 Strength.', { block: 20, strength: 1 },
    'Gain 26 Block. Gain 2 Strength.', { block: 26, strength: 2 }),
];

export const CARDS_BY_ID = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));

export function startingDeck() {
  return [
    'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
    'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
    'spark_toss', 'spark_toss',
  ].map((id) => makeCardInstance(id));
}

let instanceCounter = 0;
export function makeCardInstance(id, upgraded = false) {
  return { uid: ++instanceCounter, id, upgraded };
}

// A card instance resolved to displayable / playable numbers.
export function resolveCard(instance) {
  const base = CARDS_BY_ID[instance.id];
  const fx = instance.upgraded ? { ...base.fx, ...base.upFx } : { ...base.fx };
  return {
    ...base,
    uid: instance.uid,
    upgraded: instance.upgraded,
    name: instance.upgraded ? `${base.name}+` : base.name,
    text: instance.upgraded ? base.upText : base.text,
    fx,
  };
}

export function rollCardRewards(rng, count, elite = false) {
  const pool = CARD_LIBRARY.filter((c) => c.rarity !== 'starter');
  const weights = elite
    ? { common: 35, uncommon: 45, rare: 20 }
    : { common: 60, uncommon: 32, rare: 8 };
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    let roll = rng() * 100;
    let rarity = 'common';
    for (const [r, w] of Object.entries(weights)) {
      roll -= w;
      if (roll <= 0) { rarity = r; break; }
    }
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (!options.length) continue;
    chosen.push(options[Math.floor(rng() * options.length)].id);
  }
  return chosen;
}
