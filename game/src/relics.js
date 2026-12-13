// Relics (run-long passives) and potions (one-shot combat tools).
// Hook names are read by combat.js / main.js at the matching moment.

export const RELIC_LIBRARY = [
  { id: 'ember-charm', name: 'Ember Charm', icon: 'flame', text: 'Start each combat with 1 Strength.', hook: 'combatStr', amt: 1 },
  { id: 'venom-vial', name: 'Venom Vial', icon: 'flask', text: 'Your first attack each combat applies 4 Poison.', hook: 'firstPoison', amt: 4 },
  { id: 'blood-ruby', name: 'Blood Ruby', icon: 'heart', text: 'Heal 3 HP after every victory.', hook: 'victoryHeal', amt: 3 },
  { id: 'stone-heart', name: 'Stone Heart', icon: 'stone', text: '+12 Max HP.', hook: 'maxHp', amt: 12 },
  { id: 'swift-boots', name: 'Swift Boots', icon: 'boot', text: 'Draw 1 extra card on turn 1.', hook: 'firstDraw', amt: 1 },
  { id: 'golden-tooth', name: 'Golden Tooth', icon: 'coin', text: 'Gain 40% more gold from battles.', hook: 'goldMult', amt: 1.4 },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'thorn', text: 'Start each combat with 3 Thorns.', hook: 'combatThorns', amt: 3 },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'feather', text: 'The first time you would die, revive at 30% HP.', hook: 'revive', amt: 0.3 },
  { id: 'war-banner', name: 'War Banner', icon: 'banner', text: 'Elites and the boss start Vulnerable 2.', hook: 'eliteVuln', amt: 2 },
  { id: 'energy-core', name: 'Energy Core', icon: 'bolt', text: '+1 Energy every turn. Foes hit 10% harder.', hook: 'energy', amt: 1 },
  { id: 'lucky-coin', name: 'Lucky Coin', icon: 'coin', text: 'Card rewards are likelier to be rare.', hook: 'rareBoost', amt: 12 },
  { id: 'iron-skin', name: 'Iron Skin', icon: 'shield', text: 'Start each combat with 8 Block.', hook: 'combatBlock', amt: 8 },
  { id: 'combo-bell', name: 'Combo Bell', icon: 'bolt', text: 'Every 4th card you play each turn, draw 1.', hook: 'comboDraw', amt: 1 },
  { id: 'mirror-shard', name: 'Mirror Shard', icon: 'mirror', text: 'PERFECT BLOCK also draws 1 card.', hook: 'perfectDraw', amt: 1 },
  { id: 'plague-censer', name: 'Plague Censer', icon: 'spore', text: 'All foes start combat with 3 Poison.', hook: 'venomStart', amt: 3 },
  { id: 'warding-sigil', name: 'Warding Sigil', icon: 'eye', text: 'Curses in your hand do not sting.', hook: 'curseWard', amt: 1 },
];

export const RELICS_BY_ID = Object.fromEntries(RELIC_LIBRARY.map((r) => [r.id, r]));

export function rollRelic(rng, owned) {
  const pool = RELIC_LIBRARY.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool) : null;
}

export const POTION_LIBRARY = [
  { id: 'fire', name: 'Fire Potion', icon: 'flame', text: 'Deal 20 damage to an enemy.', fx: { dmg: 20 }, target: true },
  { id: 'block', name: 'Stone Potion', icon: 'shield', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'strength', name: 'Rage Potion', icon: 'mask', text: 'Gain 3 Strength.', fx: { str: 3 } },
  { id: 'poison', name: 'Venom Flask', icon: 'flask', text: 'Apply 9 Poison to an enemy.', fx: { poison: 9 }, target: true },
  { id: 'heal', name: 'Elixir', icon: 'heart', text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'energy', name: 'Spark Draught', icon: 'bolt', text: 'Gain 2 Energy and draw 2.', fx: { energy: 2, draw: 2 } },
  { id: 'storm', name: 'Storm Flask', icon: 'arc', text: 'Deal 12 damage to ALL foes.', fx: { dmg: 12, aoe: 1 } },
  { id: 'moon', name: 'Moonwater', icon: 'moon', text: 'Gain 2 Dexterity and 10 Block.', fx: { dex: 2, block: 10 } },
];

export const POTIONS_BY_ID = Object.fromEntries(POTION_LIBRARY.map((p) => [p.id, p]));

export const ACHIEVEMENTS = [
  { id: 'first-blood', name: 'First Blood', text: 'Win your first battle.' },
  { id: 'elite-slayer', name: 'Elite Slayer', text: 'Defeat an elite.' },
  { id: 'untouchable', name: 'Untouchable', text: 'Win a battle taking no damage.' },
  { id: 'poisoner', name: 'Master Poisoner', text: 'Stack 20+ Poison on one enemy.' },
  { id: 'big-deck', name: 'Collector', text: 'Hold 20 cards in your deck.' },
  { id: 'rich', name: 'Dragon Hoard', text: 'Hold 300 gold at once.' },
  { id: 'tyrant-fall', name: 'Tyrantfall', text: 'Defeat the Ember Tyrant.' },
  { id: 'inferno-clear', name: 'Through the Fire', text: 'Clear the game on Inferno.' },
  { id: 'combo-5', name: 'Chain Reaction', text: 'Play 5 cards in one turn.' },
  { id: 'perfect-3', name: 'Untouchable Wall', text: 'Perfect-block 3 times in one combat.' },
  { id: 'witch-win', name: 'Ashes to Ashes', text: 'Win a run as the Ash Witch.' },
  { id: 'daily-clear', name: 'Daily Devotion', text: 'Clear a Daily Challenge.' },
];
