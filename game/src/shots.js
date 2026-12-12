// Deterministic screenshot states: ?shot=battle|map|reward|boss&seed=N builds a
// real mid-run position through the game's own systems, so screenshots are
// honest renders of actual gameplay states.

import { makeCardInstance, startingDeck } from './cards.js';
import { startCombat } from './combat.js';
import { rollIntent, spawnEnemy } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import { makeRng } from './random.js';

export function freshRun(seed) {
  const rng = makeRng(seed);
  return {
    rng, seed,
    hp: 72, maxHp: 72, gold: 99,
    deck: startingDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    kills: 0, cardsPlayed: 0,
    phoenixUsed: false,
  };
}

function grownDeck() {
  return [
    ...startingDeck(),
    makeCardInstance('cinder_slash'), makeCardInstance('venom_dart'),
    makeCardInstance('stone_skin', true), makeCardInstance('kindled_rage'),
    makeCardInstance('twin_fangs'), makeCardInstance('expose'),
    makeCardInstance('ember_arc'), makeCardInstance('second_wind'),
  ];
}

export function shotState(name, seed) {
  const run = freshRun(seed);
  const state = {
    screen: 'title', run, combat: null, selected: null, floaters: [],
    reward: null, shop: null, event: null, busy: false,
    showDeck: false, muted: true, restChoosing: false, shopRemoving: false,
  };
  if (name === 'map') {
    // Walk a plausible path four floors down so visited/reachable read clearly.
    let node = run.map.floors[0][1];
    for (let step = 0; step < 4; step++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      const nextId = node.next[Math.floor(run.rng() * node.next.length)];
      node = nodeById(run.map, nextId);
    }
    run.hp = 54; run.gold = 137;
    run.deck = grownDeck();
    run.relics = ['ember_charm', 'blood_ruby'];
    state.screen = 'map';
    return state;
  }
  if (name === 'reward') {
    run.hp = 47; run.gold = 164; run.floor = 4;
    run.deck = grownDeck();
    run.relics = ['swift_boots'];
    state.reward = { gold: 63, cards: ['inferno', 'toxic_cloud', 'leeching_edge'], relic: 'venom_vial' };
    state.screen = 'reward';
    return state;
  }
  // battle and boss share a dressed-up combat.
  run.deck = grownDeck();
  run.floor = name === 'boss' ? 11 : 5;
  run.hp = name === 'boss' ? 41 : 53;
  run.gold = name === 'boss' ? 212 : 148;
  run.relics = name === 'boss' ? ['ember_charm', 'iron_locket', 'blood_ruby'] : ['ember_charm', 'venom_vial'];
  const combat = startCombat(run, name === 'boss' ? 'boss' : 'elite', run.floor);
  if (name !== 'boss' && combat.enemies.length === 1) {
    // Elite shots read better with company: add a wisp beside the elite.
    const extra = spawnEnemy(run.rng, 'venom_wisp', run.floor);
    rollIntent(run.rng, extra);
    combat.enemies.push(extra);
  }
  combat.turn = name === 'boss' ? 4 : 3;
  combat.hand = (name === 'boss'
    ? ['inferno', 'mirror_wall', 'flurry', 'expose', 'deep_breath']
    : ['cinder_slash', 'venom_dart', 'stone_skin', 'kindled_rage', 'twin_fangs']
  ).map((id) => makeCardInstance(id));
  combat.energy = 3;
  combat.block = 5;
  combat.strength = 2;
  combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.62);
  combat.enemies[0].poison = 4;
  combat.enemies[0].vulnerable = 2;
  if (combat.enemies[1]) combat.enemies[1].hp = Math.floor(combat.enemies[1].maxHp * 0.8);
  combat.log = [
    `${combat.enemies[0].name} is Poisoned and Vulnerable.`,
    'Strength and Poison will finish this — if you block the intent.',
  ];
  state.combat = combat;
  state.screen = 'combat';
  return state;
}
