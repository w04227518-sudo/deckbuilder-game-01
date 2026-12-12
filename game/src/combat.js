// Combat engine: turns, energy, block, statuses (Poison / Vulnerable / Weak /
// Strength), enemy intents and relic hooks. Pure state transitions — render.js
// draws the result and main.js paces the animations. Every mutation returns
// "events" so the UI can float damage numbers where they happened.

import { makeCardInstance, resolveCard } from './cards.js';
import { encounterFor, rollIntent, spawnEnemy } from './enemies.js';
import { shuffle } from './random.js';

export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const MAX_HAND = 10;

export function hasRelic(run, id) { return run.relics.includes(id); }

export function startCombat(run, kind, floor) {
  const enemyIds = encounterFor(run.rng, floor, kind);
  const combat = {
    kind,
    floor,
    turn: 0,
    enemies: enemyIds.map((id) => spawnEnemy(run.rng, id, floor)),
    drawPile: shuffle(run.rng, run.deck.map((c) => makeCardInstance(c.id, c.upgraded))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: BASE_ENERGY,
    block: 0,
    strength: 0,
    weak: 0,
    vulnerable: 0,
    poison: 0,
    blockPerTurn: 0,
    energyPerTurn: 0,
    log: [],
    over: false,
    won: false,
  };
  if (hasRelic(run, 'ember_charm')) combat.strength += 1;
  if (hasRelic(run, 'iron_locket')) combat.block += 8;
  if (hasRelic(run, 'venom_vial')) for (const e of combat.enemies) e.poison += 3;
  for (const enemy of combat.enemies) rollIntent(run.rng, enemy);
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function drawCards(run, combat, count, events = []) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= MAX_HAND) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      events.push({ who: 'system', text: 'Discard shuffled into deck', cls: 'info' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
  return events;
}

export function beginPlayerTurn(run, combat, firstTurn = false) {
  const events = [];
  combat.turn += 1;
  // Poison ticks before anything else; block expires as your new turn begins.
  if (combat.poison > 0) {
    damagePlayer(run, combat, combat.poison, events, true);
    combat.poison -= 1;
  }
  if (!firstTurn) combat.block = 0;
  if (combat.blockPerTurn) combat.block += combat.blockPerTurn;
  combat.maxEnergy = BASE_ENERGY + combat.energyPerTurn;
  combat.energy = combat.maxEnergy;
  if (firstTurn && hasRelic(run, 'sun_sigil')) combat.energy += 1;
  let draw = HAND_SIZE;
  if (firstTurn && hasRelic(run, 'swift_boots')) draw += 2;
  drawCards(run, combat, draw, events);
  combat.log.push(`— Turn ${combat.turn} —`);
  return events;
}

function damageEnemy(run, combat, enemy, rawAmount, events, { ignoreBlock = false, source = 'card' } = {}) {
  const index = combat.enemies.indexOf(enemy);
  let amount = rawAmount;
  if (source === 'card' && enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  let blocked = 0;
  if (!ignoreBlock && enemy.block > 0) {
    blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    amount -= blocked;
  }
  enemy.hp -= amount;
  events.push({
    who: 'enemy', index,
    text: amount > 0 ? `-${amount}` : 'Blocked',
    cls: source === 'poison' ? 'poison' : amount > 0 ? 'damage' : 'blocked',
  });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    events.push({ who: 'enemy', index, text: 'Slain!', cls: 'slain' });
    combat.log.push(`${enemy.name} is slain.`);
  }
  return amount;
}

export function damagePlayer(run, combat, rawAmount, events, ignoreBlock = false) {
  let amount = rawAmount;
  if (!ignoreBlock && combat.vulnerable > 0) amount = Math.floor(amount * 1.5);
  let blocked = 0;
  if (!ignoreBlock && combat.block > 0) {
    blocked = Math.min(combat.block, amount);
    combat.block -= blocked;
    amount -= blocked;
  }
  run.hp -= amount;
  events.push({
    who: 'player',
    text: amount > 0 ? `-${amount}` : 'Blocked',
    cls: ignoreBlock ? 'poison' : amount > 0 ? 'hurt' : 'blocked',
  });
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix_feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = 1;
      combat.log.push('The Phoenix Feather burns — you survive at 1 HP!');
      events.push({ who: 'player', text: 'Phoenix Feather!', cls: 'heal' });
    } else {
      run.hp = 0;
    }
  }
  return amount;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function checkCombatEnd(run, combat) {
  if (run.hp <= 0) { combat.over = true; combat.won = false; return true; }
  if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; return true; }
  return false;
}

export function playCard(run, combat, handIndex, targetIndex = 0) {
  const events = [];
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return events;
  const card = resolveCard(instance);
  if (card.cost > combat.energy) return events;
  const targets = card.target === 'all'
    ? livingEnemies(combat)
    : card.target === 'enemy'
      ? [combat.enemies[targetIndex]].filter((e) => e && e.hp > 0)
      : [];
  if (card.target === 'enemy' && !targets.length) return events;

  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  const fx = card.fx;
  combat.log.push(`You play ${card.name}.`);

  if (fx.damage) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        if (enemy.hp <= 0) continue;
        let base = fx.damage + combat.strength;
        if (combat.weak > 0) base = Math.floor(base * 0.75);
        if (fx.execute && enemy.hp * 2 < enemy.maxHp) base *= 2;
        const dealt = damageEnemy(run, combat, enemy, base, events);
        if (fx.lifesteal && dealt > 0) {
          run.hp = Math.min(run.maxHp, run.hp + dealt);
          events.push({ who: 'player', text: `+${dealt}`, cls: 'heal' });
        }
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (fx.poison) { enemy.poison += fx.poison; events.push({ who: 'enemy', index: combat.enemies.indexOf(enemy), text: `Poison ${enemy.poison}`, cls: 'poison' }); }
    if (fx.vulnerable) { enemy.vulnerable += fx.vulnerable; events.push({ who: 'enemy', index: combat.enemies.indexOf(enemy), text: 'Vulnerable', cls: 'debuff' }); }
    if (fx.weak) { enemy.weak += fx.weak; events.push({ who: 'enemy', index: combat.enemies.indexOf(enemy), text: 'Weak', cls: 'debuff' }); }
    if (fx.triplePoison) {
      enemy.poison *= 3;
      events.push({ who: 'enemy', index: combat.enemies.indexOf(enemy), text: `Poison ${enemy.poison}!`, cls: 'poison' });
    }
  }
  if (fx.weakAll) for (const e of livingEnemies(combat)) e.weak += fx.weakAll;
  if (fx.vulnerableAll) for (const e of livingEnemies(combat)) e.vulnerable += fx.vulnerableAll;
  if (fx.block) { combat.block += fx.block; events.push({ who: 'player', text: `+${fx.block} Block`, cls: 'block' }); }
  if (fx.strength) { combat.strength += fx.strength; events.push({ who: 'player', text: `+${fx.strength} Strength`, cls: 'buff' }); }
  if (fx.blockPerTurn) combat.blockPerTurn += fx.blockPerTurn;
  if (fx.energyPerTurn) { combat.energyPerTurn += fx.energyPerTurn; combat.energy += fx.energyPerTurn; }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ who: 'player', text: `+${healed} HP`, cls: 'heal' });
  }
  if (fx.draw) drawCards(run, combat, fx.draw, events);

  if (fx.exhaust || card.type === 'power') combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  checkCombatEnd(run, combat);
  return events;
}

// Discard the hand and tick down the player's own debuffs.
export function endPlayerTurn(run, combat) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vulnerable > 0) combat.vulnerable -= 1;
  // Enemy block expires as their turn begins; poison bites first.
  const events = [];
  for (const enemy of livingEnemies(combat)) {
    enemy.block = 0;
    if (enemy.poison > 0) {
      damageEnemy(run, combat, enemy, enemy.poison, events, { ignoreBlock: true, source: 'poison' });
      enemy.poison -= 1;
    }
  }
  checkCombatEnd(run, combat);
  return events;
}

// One enemy performs the intent it telegraphed, then rolls its next one.
export function actEnemy(run, combat, enemy) {
  const events = [];
  if (enemy.hp <= 0 || combat.over) return events;
  const move = enemy.intent || { kind: 'attack', value: 5 };
  const index = combat.enemies.indexOf(enemy);
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      let perHit = move.value + enemy.strength;
      if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
      const dealt = damagePlayer(run, combat, perHit, events);
      combat.log.push(`${enemy.name} hits you for ${dealt}.`);
      if (dealt > 0 && hasRelic(run, 'thorn_brace')) {
        damageEnemy(run, combat, enemy, 3, events, { ignoreBlock: true, source: 'thorns' });
      }
      if (run.hp <= 0 || enemy.hp <= 0) break;
    }
    if (move.poisonPlayer && run.hp > 0) {
      combat.poison += move.poisonPlayer;
      events.push({ who: 'player', text: `Poison ${combat.poison}`, cls: 'poison' });
    }
    if (move.block) enemy.block += move.block;
  } else if (move.kind === 'block') {
    enemy.block += move.value;
    events.push({ who: 'enemy', index, text: `+${move.value} Block`, cls: 'block' });
    combat.log.push(`${enemy.name} braces behind ${move.value} Block.`);
  } else if (move.kind === 'buff') {
    enemy.strength += move.strength || 0;
    if (move.block) enemy.block += move.block;
    events.push({ who: 'enemy', index, text: `+${move.strength || 0} Strength`, cls: 'buff' });
    combat.log.push(`${enemy.name} grows stronger.`);
  } else if (move.kind === 'debuff') {
    if (move.weak) combat.weak += move.weak;
    if (move.vulnerable) combat.vulnerable += move.vulnerable;
    events.push({ who: 'player', text: move.vulnerable ? 'Vulnerable!' : 'Weakened!', cls: 'debuff' });
    combat.log.push(`${enemy.name} hexes you.`);
  }
  if (enemy.weak > 0) enemy.weak -= 1;
  if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
  if (enemy.hp > 0) rollIntent(run.rng, enemy);
  checkCombatEnd(run, combat);
  return events;
}

export function combatGoldReward(run, combat) {
  const base = combat.kind === 'boss' ? 0
    : combat.kind === 'elite' ? 55 + Math.floor(run.rng() * 25)
      : 18 + Math.floor(run.rng() * 14) + combat.floor * 2;
  return hasRelic(run, 'greedy_coin') ? Math.floor(base * 1.4) : base;
}
