// Mystery-room events: a short story beat with real trade-offs. Each choice
// is data; main.js applies the effect keys to the run.

export const EVENT_LIBRARY = [
  {
    id: 'shrine', title: 'The Weeping Shrine',
    text: 'A stone knight weeps molten tears into a basin. The tears look… drinkable. Probably.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP', fx: { heal: 18 } },
      { label: 'Bottle the tears', detail: 'Gain a random potion and 30 gold', fx: { potion: 1, gold: 30 } },
      { label: 'Pray for strength', detail: 'Upgrade a random card', fx: { upgradeRandom: 1 } },
    ],
  },
  {
    id: 'forge', title: 'The Abandoned Forge',
    text: 'The bellows still breathe. Something in the coals glitters, and the anvil is warm.',
    choices: [
      { label: 'Work the anvil', detail: 'Upgrade a random card, lose 6 HP', fx: { upgradeRandom: 1, self: 6 } },
      { label: 'Dig in the coals', detail: 'Gain 70 gold, lose 8 HP', fx: { gold: 70, self: 8 } },
      { label: 'Leave it be', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'gambler', title: 'The Ash Gambler',
    text: '"Double or nothing, knight?" A figure of cinders shuffles burning cards.',
    choices: [
      { label: 'Bet 50 gold', detail: '50%: win 110 gold. 50%: lose your bet', fx: { gamble: 50 } },
      { label: 'Buy a marked card', detail: 'Pay 40 gold, gain a rare card', fx: { gold: -40, rareCard: 1 } },
      { label: 'Walk away', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'library', title: 'The Sunken Library',
    text: 'Shelves spiral into dark water. One book is chained open, whispering your name.',
    choices: [
      { label: 'Read the whispering book', detail: 'Gain a rare card, lose 10 Max HP', fx: { rareCard: 1, maxHp: -10 } },
      { label: 'Study tactics', detail: 'Gain 2 random cards', fx: { randomCards: 2 } },
      { label: 'Burn it for warmth', detail: 'Heal 12 HP', fx: { heal: 12 } },
    ],
  },
  {
    id: 'merchant-ghost', title: 'The Ghost Merchant',
    text: '"Everything must go," sighs a translucent shopkeeper. "I died with inventory."',
    choices: [
      { label: 'Buy his whole stock', detail: 'Pay 90 gold, gain a relic', fx: { gold: -90, relic: 1 } },
      { label: 'Buy a potion crate', detail: 'Pay 35 gold, gain 2 potions', fx: { gold: -35, potion: 2 } },
      { label: 'Haggle', detail: 'Gain 25 gold', fx: { gold: 25 } },
    ],
  },
  {
    id: 'altar', title: 'Altar of Embers',
    text: 'An altar demands a tithe of blood or gold. The flame leans toward you, curious.',
    choices: [
      { label: 'Offer blood', detail: 'Lose 12 HP, gain a relic', fx: { self: 12, relic: 1 } },
      { label: 'Offer gold', detail: 'Pay 80 gold, heal to full', fx: { gold: -80, healFull: 1 } },
      { label: 'Refuse', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'mushrooms', title: 'The Singing Mushrooms',
    text: 'A ring of mushrooms harmonises in a minor key. They look delicious. They look poisonous. Both.',
    choices: [
      { label: 'Eat the red ones', detail: 'Heal 14 HP', fx: { heal: 14 } },
      { label: 'Eat the green ones', detail: 'Gain a Venom Flask and a card', fx: { potionId: 'poison', randomCards: 1 } },
      { label: 'Sing along', detail: 'Upgrade a random card', fx: { upgradeRandom: 1 } },
    ],
  },
  {
    id: 'mirror', title: 'The Mirror Knight',
    text: 'Your reflection steps out of a cracked mirror, sword raised — then lowers it, thoughtful.',
    choices: [
      { label: 'Trade techniques', detail: 'Remove a random card, gain a rare card', fx: { removeRandom: 1, rareCard: 1 } },
      { label: 'Spar with yourself', detail: 'Lose 8 HP, upgrade 2 random cards', fx: { self: 8, upgradeRandom: 2 } },
      { label: 'Bow and pass', detail: 'Gain 20 gold', fx: { gold: 20 } },
    ],
  },
];

export function rollEvent(rng) {
  return rng.pick(EVENT_LIBRARY);
}
