// Relics: passive run-long bonuses, mostly won from elites and the shop.

export const RELIC_LIBRARY = [
  { id: 'ember_charm', name: 'Ember Charm', icon: 'flame', text: 'Start each combat with 1 Strength.' },
  { id: 'iron_locket', name: 'Iron Locket', icon: 'shield', text: 'Start each combat with 8 Block.' },
  { id: 'swift_boots', name: 'Swift Boots', icon: 'boot', text: 'Draw 2 extra cards on turn 1.' },
  { id: 'blood_ruby', name: 'Blood Ruby', icon: 'gem', text: 'Heal 4 HP after each combat.' },
  { id: 'greedy_coin', name: 'Greedy Coin', icon: 'coin', text: 'Gain 40% more gold from combat.' },
  { id: 'venom_vial', name: 'Venom Vial', icon: 'flask', text: 'Enemies start combat with 3 Poison.' },
  { id: 'heart_of_coal', name: 'Heart of Coal', icon: 'heart', text: '+14 Max HP. Heal 14 HP now.' },
  { id: 'sun_sigil', name: 'Sun Sigil', icon: 'sun', text: 'Gain 1 extra Energy on turn 1.' },
  { id: 'thorn_brace', name: 'Thorn Brace', icon: 'thorn', text: 'Attackers take 3 damage when they hit you.' },
  { id: 'phoenix_feather', name: 'Phoenix Feather', icon: 'feather', text: 'Once per run, survive death at 1 HP.' },
];

export const RELICS_BY_ID = Object.fromEntries(RELIC_LIBRARY.map((r) => [r.id, r]));

export function rollRelic(rng, ownedIds) {
  const options = RELIC_LIBRARY.filter((r) => !ownedIds.includes(r.id));
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)].id;
}
