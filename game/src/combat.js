// Combat engine: turns, energy, block, statuses (Poison / Vulnerable /
// Weak / Strength / Dexterity / Thorns / Regen), enemy intents, potions and
// relic hooks. Mutations append to a log the UI turns into floating text,
// particles and sound. No DOM here — main.js paces the presentation.

import { resolveCard } from './cards.js';
import { ENEMIES, scaleHp } from './enemies.js';

const freshStatus = () => ({
  poison: 0, vuln: 0, weak: 0, str: 0, dex: 0, thorns: 0, regen: 0,
});

export function startCombat(run, enemyIds, kind, rng) {
  const foes = enemyIds.map((id, i) => {
    const def = ENEMIES[id];
    const hp = scaleHp(def.hp, kind === 'boss' ? 4 : run.floor, run.diff);
    return {
      uid: `${id}-${i}`, def, hp, maxHp: hp, block: 0,
      status: freshStatus(), intent: null, moveIdx: rng.int(0, def.moves.length - 1),
      enraged: false, summoned: false,
    };
  });
  const combat = {
    kind, foes, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    playerBlock: 0, playerStatus: freshStatus(),
    log: [], firstAttackDone: false, damageTaken: 0, over: false, won: false,
    combo: 0, bestCombo: 0, parryArmed: 0, perfectLastTurn: false,
    perfectThisTurn: false, venomBonus: 0, perfectBlocks: 0,
  };
  const has = (hook) => run.relics.some((r) => r.hook === hook);
  const amt = (hook) => (run.relics.find((r) => r.hook === hook) || {}).amt || 0;
  if (has('combatStr')) combat.playerStatus.str += amt('combatStr');
  if (has('combatThorns')) combat.playerStatus.thorns += amt('combatThorns');
  if (has('combatBlock')) combat.playerBlock += amt('combatBlock');
  if (has('energy')) combat.maxEnergy += amt('energy');
  if (has('eliteVuln') && (kind === 'elite' || kind === 'boss')) {
    for (const foe of foes) foe.status.vuln += amt('eliteVuln');
  }
  if (has('venomStart')) {
    for (const foe of foes) foe.status.poison += amt('venomStart');
  }
  // Hero passives: the Knight opens behind his shield; the Witch's poison
  // simply hurts more (applied at tick time in endPlayerTurn).
  if (run.hero !== 'witch') { combat.playerBlock += 4; combat.playerStatus.str += 1; }
  // Daily challenge: the whole mountain is angrier today.
  if (run.daily) for (const foe of foes) foe.status.str += 1;
  for (const foe of foes) rollIntent(combat, foe, rng);
  return combat;
}

export function rollIntent(combat, foe, rng) {
  const moves = foe.def.moves;
  foe.moveIdx = (foe.moveIdx + 1) % moves.length;
  if (rng.chance(0.25)) foe.moveIdx = rng.int(0, moves.length - 1);
  foe.intent = moves[foe.moveIdx];
  return foe.intent;
}

export function intentText(foe) {
  const m = foe.intent;
  if (!m) return '';
  const str = foe.status.str;
  switch (m.kind) {
    case 'atk': {
      const per = Math.max(0, m.dmg + str);
      return m.hits > 1 ? `${per} × ${m.hits}` : `${per}`;
    }
    case 'block': return `+${m.amt}`;
    case 'buff': return `+${m.str} Str`;
    case 'hex': return m.weak && m.vuln ? 'Hex' : m.weak ? 'Weaken' : 'Mark';
    case 'venom': return `${m.poison} Poison`;
    default: return '';
  }
}

function drawCards(combat, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, rng) {
  combat.turn++;
  combat.energy = combat.maxEnergy;
  combat.playerBlock = combat.turn === 1 ? combat.playerBlock : 0;
  combat.combo = 0;
  combat.perfectLastTurn = combat.perfectThisTurn;
  if (combat.perfectThisTurn && combat.turn > 1) {
    combat.energy += 1;
    combat.log.push({ type: 'perfectEnergy', target: 'player', amt: 1 });
  }
  combat.perfectThisTurn = false;
  const st = combat.playerStatus;
  if (st.regen > 0) {
    run.hp = Math.min(run.maxHp, run.hp + st.regen);
    combat.log.push({ type: 'heal', target: 'player', amt: st.regen });
  }
  if (st.poison > 0) {
    run.hp -= st.poison;
    combat.damageTaken += st.poison;
    combat.log.push({ type: 'poisonTick', target: 'player', amt: st.poison });
    st.poison = Math.max(0, st.poison - 1);
  }
  const extra = combat.turn === 1
    ? (run.relics.find((r) => r.hook === 'firstDraw') || {}).amt || 0 : 0;
  drawCards(combat, 5 + extra, rng);
  checkEnd(run, combat);
}

function damageFoe(run, combat, foe, raw, source) {
  if (foe.hp <= 0) return 0;
  let dmg = raw;
  if (source === 'card' && foe.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  combat.log.push({
    type: dealt > 0 ? 'hit' : 'blocked', target: foe.uid, amt: dealt,
    blocked, big: dealt >= 18,
  });
  if (foe.def.id === 'tyrant' && !foe.enraged && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
    // Phase two: the furnace cracks open — strength, a wall of slag, and
    // the floor itself starts to burn (thorns on the Tyrant).
    foe.enraged = true;
    foe.status.str += 3;
    foe.status.thorns += 3;
    foe.block += 14;
    combat.log.push({ type: 'enrage', target: foe.uid });
  }
  return dealt;
}

function damagePlayer(run, combat, raw, attacker, rng) {
  let dmg = raw;
  const hadBlock = combat.playerBlock > 0;
  const blocked = Math.min(combat.playerBlock, dmg);
  combat.playerBlock -= blocked;
  dmg -= blocked;
  if (dmg > 0) {
    run.hp -= dmg;
    combat.damageTaken += dmg;
  }
  // PERFECT BLOCK: a real attack swallowed whole by your block. Pays out
  // energy next turn, arms Riposte, and cashes any Perfect Parry.
  const perfect = dmg === 0 && raw >= 5 && hadBlock && attacker;
  if (perfect && !combat.perfectThisTurn) {
    combat.perfectThisTurn = true;
    combat.perfectBlocks += 1;
    combat.log.push({ type: 'perfect', target: 'player', amt: blocked });
    if (combat.parryArmed > 0 && rng) {
      drawCards(combat, 2 * combat.parryArmed, rng);
      combat.parryArmed = 0;
    }
    if (run.relics.some((r) => r.hook === 'perfectDraw') && rng) drawCards(combat, 1, rng);
  }
  combat.log.push({
    type: dmg > 0 ? 'playerHit' : 'blocked', target: 'player', amt: dmg, blocked,
    big: dmg >= 15,
  });
  if (attacker && combat.playerStatus.thorns > 0 && attacker.hp > 0) {
    damageFoe(run, combat, attacker, combat.playerStatus.thorns, 'thorns');
  }
  return dmg;
}

export function playCard(run, combat, handIdx, targetUid, rng) {
  const inst = combat.hand[handIdx];
  if (!inst) return false;
  const card = resolveCard(inst);
  if (card.type === 'curse') return false;
  if (card.cost > combat.energy) return false;
  combat.energy -= card.cost;
  const comboBefore = combat.combo;
  combat.combo += 1;
  combat.bestCombo = Math.max(combat.bestCombo, combat.combo);
  if (combat.combo >= 4 && combat.combo % 4 === 0
    && run.relics.some((r) => r.hook === 'comboDraw')) {
    drawCards(combat, 1, rng);
    combat.log.push({ type: 'comboDraw', target: 'player' });
  }
  combat.hand.splice(handIdx, 1);
  const fx = card.fx;
  const st = combat.playerStatus;
  const targets = fx.aoe
    ? combat.foes.filter((f) => f.hp > 0)
    : combat.foes.filter((f) => f.uid === targetUid && f.hp > 0);
  const fallback = combat.foes.find((f) => f.hp > 0);
  const aimed = targets.length ? targets : (fallback ? [fallback] : []);

  if (fx.dmg || fx.dmgPerPoison) {
    for (const foe of aimed) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        let per = (fx.dmg || 0) + st.str + (fx.dmgPerPoison ? foe.status.poison : 0)
          + (fx.comboDmg ? fx.comboDmg * comboBefore : 0)
          + (fx.riposte && combat.perfectLastTurn ? fx.riposte : 0);
        if (st.weak > 0) per = Math.floor(per * 0.75);
        damageFoe(run, combat, foe, Math.max(0, per), 'card');
      }
    }
    if (!combat.firstAttackDone) {
      combat.firstAttackDone = true;
      const vial = run.relics.find((r) => r.hook === 'firstPoison');
      if (vial && aimed[0] && aimed[0].hp > 0) {
        aimed[0].status.poison += vial.amt;
        combat.log.push({ type: 'poison', target: aimed[0].uid, amt: vial.amt });
      }
    }
  }
  for (const foe of aimed) {
    if (foe.hp <= 0) continue;
    if (fx.poison) {
      const amt = fx.poison + combat.venomBonus;
      foe.status.poison += amt;
      combat.log.push({ type: 'poison', target: foe.uid, amt });
    }
    if (fx.vuln) foe.status.vuln += fx.vuln;
    if (fx.weak) foe.status.weak += fx.weak;
    if (fx.doublePoison && foe.status.poison > 0) {
      foe.status.poison *= 2;
      combat.log.push({ type: 'poison', target: foe.uid, amt: foe.status.poison });
    }
  }
  if (fx.block || fx.blockPerCard) {
    const gained = (fx.block || 0) + (fx.blockPerCard || 0) * combat.hand.length + st.dex;
    combat.playerBlock += Math.max(0, gained);
    combat.log.push({ type: 'block', target: 'player', amt: Math.max(0, gained) });
  }
  if (fx.str) st.str += fx.str;
  if (fx.dex) st.dex += fx.dex;
  if (fx.thorns) st.thorns += fx.thorns;
  if (fx.regen) st.regen += fx.regen;
  if (fx.parry) combat.parryArmed += fx.parry;
  if (fx.venomAura) combat.venomBonus += fx.venomAura;
  if (fx.gold) {
    run.gold += fx.gold;
    combat.log.push({ type: 'gold', target: 'player', amt: fx.gold });
  }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(combat, fx.draw, rng);
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    combat.log.push({ type: 'heal', target: 'player', amt: fx.heal });
  }
  if (fx.self) {
    run.hp -= fx.self;
    combat.damageTaken += fx.self;
    combat.log.push({ type: 'playerHit', target: 'player', amt: fx.self, blocked: 0 });
  }
  if (card.type === 'power' || fx.exhaust) combat.exhaustPile.push(inst);
  else combat.discard.push(inst);
  combat.log.push({ type: 'played', card: card.name });
  checkEnd(run, combat);
  return true;
}

export function usePotion(run, combat, potion, targetUid, rng) {
  const fx = potion.fx;
  const foe = combat.foes.find((f) => f.uid === targetUid && f.hp > 0)
    || combat.foes.find((f) => f.hp > 0);
  if (fx.dmg && fx.aoe) {
    for (const f of combat.foes.filter((x) => x.hp > 0)) damageFoe(run, combat, f, fx.dmg, 'potion');
  } else if (fx.dmg && foe) damageFoe(run, combat, foe, fx.dmg, 'potion');
  if (fx.poison && foe) {
    foe.status.poison += fx.poison;
    combat.log.push({ type: 'poison', target: foe.uid, amt: fx.poison });
  }
  if (fx.block) combat.playerBlock += fx.block;
  if (fx.str) combat.playerStatus.str += fx.str;
  if (fx.dex) combat.playerStatus.dex += fx.dex;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(combat, fx.draw, rng);
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    combat.log.push({ type: 'heal', target: 'player', amt: fx.heal });
  }
  combat.log.push({ type: 'potion', card: potion.name });
  checkEnd(run, combat);
}

export function endPlayerTurn(run, combat, rng) {
  // Curses sting on the way out — unless a relic wards them.
  const warded = run.relics.some((r) => r.hook === 'curseWard');
  if (!warded) {
    for (const inst of combat.hand) {
      const card = resolveCard(inst);
      if (card.type !== 'curse') continue;
      const sting = card.fx.curseEnd;
      if (sting === 'self2') {
        run.hp -= 2; combat.damageTaken += 2;
        combat.log.push({ type: 'curse', target: 'player', amt: 2, card: card.name });
      } else if (sting === 'weak1') {
        combat.playerStatus.weak += 1;
        combat.log.push({ type: 'curse', target: 'player', amt: 0, card: card.name });
      } else if (sting === 'poison2') {
        combat.playerStatus.poison += 2;
        combat.log.push({ type: 'curse', target: 'player', amt: 0, card: card.name });
      }
    }
    checkEnd(run, combat);
    if (combat.over) return;
  }
  combat.discard.push(...combat.hand);
  combat.hand = [];
  const pst = combat.playerStatus;
  if (pst.vuln > 0) pst.vuln--;
  if (pst.weak > 0) pst.weak--;

  for (const foe of combat.foes) {
    if (foe.hp <= 0 || combat.over) continue;
    const st = foe.status;
    if (st.poison > 0) {
      const tick = st.poison + (run.hero === 'witch' ? 1 : 0);
      foe.hp -= tick;
      combat.log.push({ type: 'poisonTick', target: foe.uid, amt: tick });
      st.poison = Math.max(0, st.poison - 1);
      if (foe.hp <= 0) { checkEnd(run, combat); continue; }
    }
    foe.block = 0;
    const m = foe.intent;
    if (m) {
      if (m.kind === 'atk') {
        for (let h = 0; h < (m.hits || 1); h++) {
          let per = m.dmg + st.str;
          if (st.weak > 0) per = Math.floor(per * 0.75);
          if (run.relics.some((r) => r.hook === 'energy')) per = Math.ceil(per * 1.1);
          if (run.diff === 'inferno') per = Math.ceil(per * 1.08);
          damagePlayer(run, combat, Math.max(0, per), foe, rng);
          if (run.hp <= 0) break;
        }
      } else if (m.kind === 'block') {
        foe.block += m.amt;
        combat.log.push({ type: 'block', target: foe.uid, amt: m.amt });
      } else if (m.kind === 'buff') {
        st.str += m.str;
        combat.log.push({ type: 'buff', target: foe.uid, amt: m.str });
      } else if (m.kind === 'hex') {
        if (m.weak) pst.weak += m.weak;
        if (m.vuln) pst.vuln += m.vuln;
        combat.log.push({ type: 'hex', target: 'player' });
      } else if (m.kind === 'venom') {
        pst.poison += m.poison;
        combat.log.push({ type: 'poison', target: 'player', amt: m.poison });
      }
    }
    if (st.vuln > 0) st.vuln--;
    if (st.weak > 0) st.weak--;
    rollIntent(combat, foe, rng);
    checkEnd(run, combat);
  }
  if (!combat.over) beginPlayerTurn(run, combat, rng);
}

export function checkEnd(run, combat) {
  if (combat.over) return;
  if (run.hp <= 0) {
    const feather = run.relics.find((r) => r.hook === 'revive' && !run.revived);
    if (feather) {
      run.revived = true;
      run.hp = Math.max(1, Math.round(run.maxHp * feather.amt));
      combat.log.push({ type: 'revive', target: 'player', amt: run.hp });
      return;
    }
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    return;
  }
  if (combat.foes.every((f) => f.hp <= 0)) {
    combat.over = true;
    combat.won = true;
  }
}

export function maxPoisonOnFoe(combat) {
  return Math.max(0, ...combat.foes.map((f) => f.status.poison));
}
