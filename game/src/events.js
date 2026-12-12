// Mystery-room events: a short story beat with two or three real trade-offs.

import { makeCardInstance, rollCardRewards, CARDS_BY_ID } from './cards.js';
import { RELICS_BY_ID, rollRelic } from './relics.js';

function heal(run, amount) {
  const healed = Math.min(amount, run.maxHp - run.hp);
  run.hp += healed;
  return healed;
}

export const EVENT_LIBRARY = [
  {
    id: 'ember_shrine',
    title: 'The Ember Shrine',
    text: 'A shrine of banked coals hums with old heat. An inscription reads: "Give, and be given."',
    choices: [
      {
        label: 'Offer 40 gold', detail: 'Heal 16 HP and gain 4 Max HP.',
        apply(run) {
          if (run.gold < 40) return 'Your purse is too light. The coals dim, unimpressed.';
          run.gold -= 40; run.maxHp += 4;
          return `Warmth floods you. Healed ${heal(run, 16)} HP, +4 Max HP.`;
        },
      },
      {
        label: 'Take the coals', detail: 'Gain 55 gold, lose 7 HP.',
        apply(run) {
          run.gold += 55; run.hp = Math.max(1, run.hp - 7);
          return 'You scoop up glowing coals. They sell well; your hands remember.';
        },
      },
      { label: 'Walk on', detail: 'Nothing happens.', apply: () => 'You leave the shrine to its humming.' },
    ],
  },
  {
    id: 'trapped_spirit',
    title: 'The Trapped Spirit',
    text: 'A wisp of blue fire rattles inside a rusted lantern. "Free me, knight, and I will teach you a burning secret."',
    choices: [
      {
        label: 'Break the lantern', detail: 'Lose 6 HP, gain a random uncommon or rare card.',
        apply(run) {
          run.hp = Math.max(1, run.hp - 6);
          const [id] = rollCardRewards(run.rng, 1, true);
          run.deck.push(makeCardInstance(id));
          return `The spirit laughs and vanishes. You learned ${CARDS_BY_ID[id].name}!`;
        },
      },
      {
        label: 'Sell the lantern', detail: 'Gain 70 gold.',
        apply(run) { run.gold += 70; return 'The Ash Merchant pays well for haunted lanterns.'; },
      },
    ],
  },
  {
    id: 'old_forge',
    title: 'The Old Forge',
    text: 'An abandoned forge still holds its heat. Your blade could take an edge here — or your armor a patch.',
    choices: [
      {
        label: 'Sharpen a card', detail: 'Upgrade a random card in your deck.',
        apply(run) {
          const options = run.deck.filter((c) => !c.upgraded);
          if (!options.length) return 'Every card already gleams. The forge sighs.';
          const card = options[Math.floor(run.rng() * options.length)];
          card.upgraded = true;
          return `${CARDS_BY_ID[card.id].name} is upgraded!`;
        },
      },
      {
        label: 'Patch your armor', detail: 'Heal 14 HP.',
        apply(run) { return `You mend and rest. Healed ${heal(run, 14)} HP.`; },
      },
    ],
  },
  {
    id: 'gamblers_ash',
    title: "The Gambler's Ash",
    text: 'A soot-covered gambler fans three charred cards. "One of these is fortune, knight. Pick, if you dare."',
    choices: [
      {
        label: 'Pick a card', detail: '50%: gain 90 gold. 50%: lose 9 HP.',
        apply(run) {
          if (run.rng() < 0.5) { run.gold += 90; return 'Fortune! The gambler pays out 90 gold, grinning.'; }
          run.hp = Math.max(1, run.hp - 9);
          return 'The card bursts into flame. It costs you 9 HP and your dignity.';
        },
      },
      { label: 'Refuse', detail: 'Keep your gold and your eyebrows.', apply: () => '"Coward," the gambler shrugs, shuffling ash.' },
    ],
  },
  {
    id: 'relic_cache',
    title: 'The Sunken Cache',
    text: 'Beneath a cracked floor tile, something glints — a relic of a knight who descended before you.',
    choices: [
      {
        label: 'Pry it open', detail: 'Gain a random relic, lose 8 HP to the trap.',
        apply(run) {
          const relicId = rollRelic(run.rng, run.relics);
          run.hp = Math.max(1, run.hp - 8);
          if (!relicId) { run.gold += 60; return 'Only gold remains: +60. The trap still bites.'; }
          run.relics.push(relicId);
          if (relicId === 'heart_of_coal') { run.maxHp += 14; heal(run, 14); }
          return `You claim the ${RELICS_BY_ID[relicId].name}! The trap costs 8 HP.`;
        },
      },
      { label: 'Leave it', detail: 'The dead keep their things.', apply: () => 'You step over the tile, carefully.' },
    ],
  },
];

export function rollEvent(rng) {
  return EVENT_LIBRARY[Math.floor(rng() * EVENT_LIBRARY.length)];
}
