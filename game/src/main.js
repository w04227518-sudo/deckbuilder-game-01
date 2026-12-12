// Emberfall Descent — game flow: title → map → rooms (combat / rest / shop /
// event) → rewards → the Ember Tyrant. Input is mouse + keyboard throughout.

import { isMuted, setMuted, sfx } from './audio.js';
import { makeCardInstance, resolveCard, rollCardRewards } from './cards.js';
import {
  actEnemy, beginPlayerTurn, combatGoldReward, endPlayerTurn, hasRelic,
  livingEnemies, playCard, startCombat,
} from './combat.js';
import { rollEvent } from './events.js';
import { nodeById, reachableNodeIds } from './map.js';
import { randInt } from './random.js';
import { RELICS_BY_ID, rollRelic } from './relics.js';
import { renderApp } from './render.js';
import { freshRun, shotState } from './shots.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let state = {
  screen: 'title', run: null, combat: null, selected: null, floaters: [],
  reward: null, shop: null, event: null, busy: false,
  showDeck: false, muted: false, restChoosing: false, shopRemoving: false,
  shakeEnemy: -1, shakeHero: false,
};
let floaterId = 0;

function render() {
  app.innerHTML = renderApp(state);
  const run = state.run;
  status.textContent = run
    ? `${state.screen}. HP ${run.hp} of ${run.maxHp}, ${run.gold} gold, deck of ${run.deck.length}.`
    : 'Emberfall Descent title screen.';
}

function newRun() {
  const seed = (Date.now() % 2147483647) || 1;
  state = {
    ...state, screen: 'map', run: freshRun(seed), combat: null, selected: null,
    floaters: [], reward: null, shop: null, event: null, busy: false,
    showDeck: false, restChoosing: false, shopRemoving: false,
  };
  sfx.select();
  render();
}

function gainRelic(relicId) {
  if (!relicId || state.run.relics.includes(relicId)) return;
  state.run.relics.push(relicId);
  if (relicId === 'heart_of_coal') {
    state.run.maxHp += 14;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 14);
  }
}

// Show one batch of combat events: floaters, a shake, a sound, then settle.
async function showEvents(events, pause = 620) {
  if (!events.length) { render(); return; }
  state.floaters = events
    .filter((e) => e.who === 'enemy' || e.who === 'player')
    .map((e) => ({ ...e, id: ++floaterId }));
  const hurtEnemy = events.find((e) => e.who === 'enemy' && (e.cls === 'damage' || e.cls === 'slain'));
  state.shakeEnemy = hurtEnemy ? hurtEnemy.index : -1;
  state.shakeHero = events.some((e) => e.who === 'player' && e.cls === 'hurt');
  if (events.some((e) => e.cls === 'hurt')) sfx.hurt();
  else if (hurtEnemy) sfx.hit();
  else if (events.some((e) => e.cls === 'poison')) sfx.poison();
  else if (events.some((e) => e.cls === 'block')) sfx.block();
  render();
  await sleep(pause);
  state.floaters = [];
  state.shakeEnemy = -1;
  state.shakeHero = false;
  render();
}

function enterNode(node) {
  const run = state.run;
  node.visited = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  state.restChoosing = false;
  state.shopRemoving = false;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    state.combat = startCombat(run, node.kind, node.floor);
    state.selected = null;
    state.screen = 'combat';
  } else if (node.kind === 'rest') {
    state.screen = 'rest';
  } else if (node.kind === 'shop') {
    state.shop = buildShop();
    state.screen = 'shop';
  } else if (node.kind === 'event') {
    state.event = { ...rollEvent(run.rng), result: null };
    state.screen = 'event';
  }
  render();
}

function buildShop() {
  const run = state.run;
  const cards = rollCardRewards(run.rng, 3, run.floor >= 5).map((id) => ({
    id, sold: false,
    price: { common: 45, uncommon: 75, rare: 130 }[resolveCard(makeCardInstance(id)).rarity]
      + randInt(run.rng, -6, 10),
  }));
  const relicId = rollRelic(run.rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: 150, sold: false } : null,
  };
}

async function finishCombat() {
  const run = state.run;
  const combat = state.combat;
  state.busy = false;
  state.selected = null;
  if (!combat.won) {
    state.screen = 'defeat';
    sfx.defeat();
    render();
    return;
  }
  run.kills += combat.enemies.length;
  if (hasRelic(run, 'blood_ruby')) run.hp = Math.min(run.maxHp, run.hp + 4);
  if (combat.kind === 'boss') {
    state.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  const gold = combatGoldReward(run, combat);
  run.gold += gold;
  const relic = combat.kind === 'elite' ? rollRelic(run.rng, run.relics) : null;
  if (relic) gainRelic(relic);
  state.reward = { gold, cards: rollCardRewards(run.rng, 3, combat.kind === 'elite'), relic };
  state.screen = 'reward';
  sfx.victory();
  sfx.gold();
  render();
}

async function playHandCard(handIndex, targetIndex = null) {
  const combat = state.combat;
  if (state.busy || !combat || combat.over) return;
  const instance = combat.hand[handIndex];
  if (!instance) return;
  const card = resolveCard(instance);
  if (card.cost > combat.energy) { sfx.select(); return; }
  if (card.target === 'enemy' && targetIndex === null) {
    const living = livingEnemies(combat);
    if (living.length > 1) {
      state.selected = state.selected === handIndex ? null : handIndex;
      sfx.select();
      render();
      return;
    }
    targetIndex = combat.enemies.indexOf(living[0]);
  }
  state.selected = null;
  state.busy = true;
  state.run.cardsPlayed += 1;
  sfx.playCard();
  const events = playCard(state.run, combat, handIndex, targetIndex ?? 0);
  await showEvents(events, 480);
  state.busy = false;
  if (combat.over) await finishCombat();
  else render();
}

async function endTurn() {
  const combat = state.combat;
  if (state.busy || !combat || combat.over) return;
  state.busy = true;
  state.selected = null;
  await showEvents(endPlayerTurn(state.run, combat), 560);
  if (combat.over) { await finishCombat(); return; }
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    await showEvents(actEnemy(state.run, combat, enemy), 640);
    if (combat.over) { await finishCombat(); return; }
  }
  await showEvents(beginPlayerTurn(state.run, combat), 320);
  state.busy = false;
  if (combat.over || state.run.hp <= 0) { combat.over = true; combat.won = false; await finishCombat(); return; }
  render();
}

function backToMap() {
  state.screen = 'map';
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  render();
}

const actions = {
  'start-run': () => newRun(),
  'toggle-deck': () => { state.showDeck = !state.showDeck; render(); },
  'toggle-mute': () => { state.muted = !state.muted; setMuted(state.muted); render(); },
  'choose-node': (arg) => {
    if (!reachableNodeIds(state.run).includes(arg)) return;
    sfx.select();
    enterNode(nodeById(state.run.map, arg));
  },
  'play-card': (arg) => playHandCard(Number(arg)),
  'target-enemy': (arg) => {
    if (state.selected !== null) playHandCard(state.selected, Number(arg));
  },
  'end-turn': () => endTurn(),
  'take-reward-card': (arg) => {
    const id = state.reward.cards[Number(arg)];
    if (id) state.run.deck.push(makeCardInstance(id));
    sfx.gold();
    backToMap();
  },
  'skip-reward': () => backToMap(),
  'rest-heal': () => {
    const run = state.run;
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    backToMap();
  },
  'rest-upgrade': () => { state.restChoosing = true; render(); },
  'upgrade-card': (arg) => {
    const card = state.run.deck[Number(arg)];
    if (card) card.upgraded = true;
    sfx.gold();
    backToMap();
  },
  'buy-card': (arg) => {
    const offer = state.shop.cards[Number(arg)];
    if (!offer || offer.sold || state.run.gold < offer.price) return;
    state.run.gold -= offer.price;
    offer.sold = true;
    state.run.deck.push(makeCardInstance(offer.id));
    sfx.gold();
    render();
  },
  'buy-relic': () => {
    const offer = state.shop.relic;
    if (!offer || offer.sold || state.run.gold < offer.price) return;
    state.run.gold -= offer.price;
    offer.sold = true;
    gainRelic(offer.id);
    sfx.gold();
    render();
  },
  'shop-heal': () => {
    if (state.run.gold < 40) return;
    state.run.gold -= 40;
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + 18);
    sfx.gold();
    render();
  },
  'shop-remove': () => { state.shopRemoving = true; render(); },
  'remove-card': (arg) => {
    if (state.run.gold < 60) return;
    state.run.gold -= 60;
    state.run.deck.splice(Number(arg), 1);
    state.shopRemoving = false;
    sfx.gold();
    render();
  },
  'leave-shop': () => backToMap(),
  'event-choice': (arg) => {
    const choice = state.event.choices[Number(arg)];
    if (!choice) return;
    state.event.result = choice.apply(state.run);
    if (state.run.hp <= 0) state.run.hp = 1;
    sfx.select();
    render();
  },
  'leave-event': () => backToMap(),
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el.dataset.arg);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.showDeck) state.showDeck = false;
    else state.selected = null;
    render();
    return;
  }
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    newRun();
    return;
  }
  if (state.screen === 'reward' && /^[1-3]$/.test(event.key)) {
    actions['take-reward-card'](String(Number(event.key) - 1));
    return;
  }
  if (state.screen !== 'combat' || state.busy) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (state.selected !== null && event.key === 'Enter') {
      const first = state.combat.enemies.findIndex((e) => e.hp > 0);
      if (first >= 0) playHandCard(state.selected, first);
    } else {
      endTurn();
    }
    return;
  }
  if (/^[1-9]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    if (state.selected !== null) playHandCard(state.selected, index);
    else playHandCard(index);
  }
});

// Boot: a ?shot= state for screenshots, otherwise the title screen.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed')) || 7;
  state = { ...state, ...shotState(shot, seed) };
  setMuted(true);
}
render();
