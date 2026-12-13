// Emberfall Descent v3 — game flow and input. Screens: poster title (two
// heroes, daily challenge, card codex) → map → rooms (combat / rest / shop /
// event) → rewards → the Ember Tyrant → Hall of Embers leaderboard.
// Mouse + keyboard throughout; the run auto-saves to localStorage.

import { makeRng, seedFromQuery } from './random.js';
import {
  starterDeck, rollCardRewards, resolveCard, cardNeedsTarget, makeCardInstance,
  HEROES, CURSE_IDS,
} from './cards.js';
import { encounterFor } from './enemies.js';
import { rollRelic, POTION_LIBRARY, POTIONS_BY_ID, ACHIEVEMENTS } from './relics.js';
import { generateMap, nodeById } from './map.js';
import { rollEvent } from './events.js';
import {
  startCombat, beginPlayerTurn, playCard, usePotion, endPlayerTurn, maxPoisonOnFoe,
} from './combat.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { buildShot } from './shots.js';

const stage = document.getElementById('stage');
const fxLayer = document.getElementById('fx');
const toastEl = document.getElementById('toast');
const SAVE_KEY = 'emberfall-descent-v3-save';
const ACH_KEY = 'emberfall-descent-achievements';
const BEST_KEY = 'emberfall-descent-best-runs';

export const G = {
  screen: 'title', run: null, combat: null, rng: makeRng(1),
  selCard: null, armedPotion: null, reward: null, shop: null, event: null,
  pickMode: null, pickReturn: null, deckReturn: null, msg: '',
  muted: false, hasSave: false, achGot: new Set(), busy: false,
  heroSel: 'knight', bestRuns: [],
};

try {
  G.achGot = new Set(JSON.parse(localStorage.getItem(ACH_KEY) || '[]'));
  G.hasSave = !!localStorage.getItem(SAVE_KEY);
  G.bestRuns = JSON.parse(localStorage.getItem(BEST_KEY) || '[]');
} catch { /* storage unavailable: play session-only */ }

export function recordRun(won) {
  const run = G.run;
  if (!run || run.recorded) return;
  run.recorded = true;
  const s = run.stats;
  const score = Math.max(0, Math.round(
    s.kills * 120 + s.elites * 400 + run.floor * 150 + run.gold
    + (won ? 2000 + run.hp * 12 : 0)
    + (run.diff === 'inferno' ? 800 : run.diff === 'blaze' ? 350 : 0)
    + (run.daily ? 500 : 0)));
  const entry = {
    score, hero: run.hero || 'knight', diff: run.diff, daily: !!run.daily,
    won, floor: Math.min(run.floor, 13),
    date: new Date().toISOString().slice(0, 10),
  };
  G.bestRuns = [...G.bestRuns, entry].sort((a, b) => b.score - a.score).slice(0, 10);
  try { localStorage.setItem(BEST_KEY, JSON.stringify(G.bestRuns)); } catch { /* ignore */ }
}

function draw() {
  stage.innerHTML = render(G);
}

let toastTimer = null;
export function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

export function award(id) {
  if (G.achGot.has(id)) return;
  G.achGot.add(id);
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  try { localStorage.setItem(ACH_KEY, JSON.stringify([...G.achGot])); } catch { /* ignore */ }
  if (def) { toast(`★ Achievement: ${def.name}`); sfx('achieve'); }
}

function save() {
  if (!G.run || G.screen === 'victory' || G.screen === 'defeat') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      run: G.run, screen: G.screen === 'combat' ? 'map' : G.screen,
    }));
    G.hasSave = true;
  } catch { /* ignore */ }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  G.hasSave = false;
}

export function newRun(diff, seed, hero = G.heroSel || 'knight', daily = false) {
  G.rng = makeRng(seed);
  const heroDef = HEROES[hero] || HEROES.knight;
  G.run = {
    hp: heroDef.hp, maxHp: heroDef.hp, gold: 99,
    deck: starterDeck(hero), relics: [], potions: [],
    floor: 1, map: generateMap(G.rng), currentNode: null, diff, seed,
    hero, daily, revived: false, recorded: false,
    stats: { kills: 0, elites: 0, cardsPlayed: 0, turns: 0 },
  };
  G.combat = null;
  G.selCard = null;
  G.armedPotion = null;
  G.screen = 'map';
  G.msg = '';
  draw();
  save();
}

function gainRelic(relic) {
  if (!relic) return;
  G.run.relics.push(relic);
  if (relic.hook === 'maxHp') {
    G.run.maxHp += relic.amt;
    G.run.hp += relic.amt;
  }
  toast(`Relic gained: ${relic.name}`);
}

function gainPotion(potion) {
  if (!potion) return false;
  if (G.run.potions.length >= 3) { toast('Potion belt full (3)'); return false; }
  G.run.potions.push(potion.id);
  return true;
}

function checkRunAchievements() {
  if (G.run.deck.length >= 20) award('big-deck');
  if (G.run.gold >= 300) award('rich');
}

/* ---------------- rooms ---------------- */

function enterNode(id) {
  const node = nodeById(G.run.map, id);
  if (!node) return;
  G.run.currentNode = id;
  G.run.floor = node.floor;
  node.done = true;
  sfx('click');
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startFight(node.kind);
  } else if (node.kind === 'rest') {
    G.screen = 'rest'; draw(); save();
  } else if (node.kind === 'shop') {
    openShop();
  } else if (node.kind === 'event') {
    G.event = rollEvent(G.rng);
    G.screen = 'event'; draw(); save();
  }
}

function startFight(kind) {
  const foes = encounterFor(G.rng, kind, G.run.floor);
  G.combat = startCombat(G.run, foes, kind, G.rng);
  G.selCard = null;
  G.armedPotion = null;
  G.screen = 'combat';
  G.msg = kind === 'boss'
    ? 'The furnace breathes. <b>Block the 22</b> — or end it before it lands.'
    : kind === 'elite'
      ? 'An elite. It hits hard and drops a <b>relic</b>.'
      : 'Read the intent badges, then spend your energy.';
  beginPlayerTurn(G.run, G.combat, G.rng);
  G.run.stats.turns += 1;
  draw();
  playLog();
}

function openShop() {
  const rareBoost = (G.run.relics.find((r) => r.hook === 'rareBoost') || {}).amt || 0;
  const cards = rollCardRewards(G.rng, 3, rareBoost).map((inst) => {
    const card = resolveCard(inst);
    const base = card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 55;
    return { inst, price: Math.round(base * (0.9 + G.rng.next() * 0.3)), sold: false };
  });
  G.shop = {
    cards,
    relic: rollRelic(G.rng, G.run.relics.map((r) => r.id)),
    relicPrice: 160, relicSold: false,
    potion: G.rng.pick(POTION_LIBRARY), potionPrice: 45, potionSold: false,
  };
  G.screen = 'shop';
  draw();
  save();
}

function afterRoom() {
  G.combat = null;
  G.selCard = null;
  G.armedPotion = null;
  G.screen = 'map';
  checkRunAchievements();
  draw();
  save();
}

function combatWon() {
  const run = G.run;
  const kind = G.combat.kind;
  run.stats.kills += G.combat.foes.length;
  if (kind === 'elite') { run.stats.elites += 1; award('elite-slayer'); }
  award('first-blood');
  if (G.combat.damageTaken === 0) award('untouchable');
  const heal = 3 + ((run.relics.find((r) => r.hook === 'victoryHeal') || {}).amt || 0);
  run.hp = Math.min(run.maxHp, run.hp + heal);
  if (kind === 'boss') {
    award('tyrant-fall');
    if (run.diff === 'inferno') award('inferno-clear');
    if (run.hero === 'witch') award('witch-win');
    if (run.daily) award('daily-clear');
    recordRun(true);
    G.screen = 'victory';
    clearSave();
    draw();
    sfx('win');
    confetti();
    return;
  }
  let gold = kind === 'elite' ? G.rng.int(45, 65) : G.rng.int(16, 30);
  const mult = (run.relics.find((r) => r.hook === 'goldMult') || {}).amt || 1;
  gold = Math.round(gold * mult);
  run.gold += gold;
  const rareBoost = ((run.relics.find((r) => r.hook === 'rareBoost') || {}).amt || 0)
    + (kind === 'elite' ? 18 : 0);
  G.reward = {
    cards: rollCardRewards(G.rng, 3, rareBoost),
    gold,
    relic: kind === 'elite' ? rollRelic(G.rng, run.relics.map((r) => r.id)) : null,
    potion: G.rng.chance(0.4) ? G.rng.pick(POTION_LIBRARY) : null,
  };
  if (G.reward.relic) gainRelic(G.reward.relic);
  if (G.reward.potion) gainPotion(G.reward.potion);
  G.screen = 'reward';
  sfx('gold');
  draw();
  save();
}

function combatLost() {
  recordRun(false);
  G.screen = 'defeat';
  clearSave();
  draw();
  sfx('lose');
}

/* ---------------- fx presentation ---------------- */

function anchorFor(uid) {
  const el = stage.querySelector(`[data-uid="${uid}"] .creature`)
    || stage.querySelector(`[data-uid="${uid}"]`);
  if (!el) return [innerWidth / 2, innerHeight / 2];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

function floatText(uid, text, cls = '') {
  const [x, y] = anchorFor(uid);
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 50 - 25)}px`;
  el.style.top = `${y - 30}px`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function burst(uid, color, n = 14) {
  const [x, y] = anchorFor(uid);
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'particle';
    el.style.background = color;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const ang = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 110;
    el.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    el.style.setProperty('--dy', `${Math.sin(ang) * dist - 30}px`);
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }
}

function confetti() {
  const colors = ['#ffb84d', '#e23b2e', '#7be3ae', '#ffd76a', '#9b7ede'];
  for (let i = 0; i < 90; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.background = colors[i % colors.length];
    el.style.left = `${Math.random() * 100}vw`;
    el.style.animationDelay = `${Math.random() * 0.9}s`;
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }
}

function playLog() {
  if (!G.combat) return;
  const entries = G.combat.log.splice(0);
  for (const e of entries) {
    if (e.type === 'hit') {
      floatText(e.target, `-${e.amt}`, e.big ? 'big' : '');
      burst(e.target, '#ffb84d', e.big ? 22 : 12);
      const foeEl = stage.querySelector(`[data-uid="${e.target}"]`);
      if (foeEl) { foeEl.classList.add('flash'); setTimeout(() => foeEl.classList.remove('flash'), 380); }
      if (e.big) {
        const arena = document.getElementById('arena');
        if (arena) { arena.classList.add('shake'); setTimeout(() => arena.classList.remove('shake'), 400); }
        sfx('bigHit');
      } else sfx('hit');
    } else if (e.type === 'playerHit') {
      floatText('player', `-${e.amt}`, 'bad');
      burst('player', '#ff8a7a', 12);
      sfx('hurt');
    } else if (e.type === 'blocked') {
      floatText(e.target, 'Blocked', 'good');
      sfx('block');
    } else if (e.type === 'block') {
      floatText(e.target, `+${e.amt} Block`, 'good');
      sfx('block');
    } else if (e.type === 'poison' || e.type === 'poisonTick') {
      floatText(e.target, `${e.amt} Poison`, 'poison');
      burst(e.target, '#a8e063', 10);
      sfx('poison');
    } else if (e.type === 'heal') {
      floatText(e.target, `+${e.amt} HP`, 'good');
      sfx('heal');
    } else if (e.type === 'enrage') {
      floatText(e.target, 'ENRAGED!', 'bad big');
      burst(e.target, '#e23b2e', 34);
      toast('PHASE TWO: the Tyrant enrages — +3 Strength, slag armor, burning thorns!');
      sfx('bigHit');
    } else if (e.type === 'revive') {
      floatText('player', 'REBORN!', 'good big');
      toast('The Phoenix Feather burns — you rise again!');
      sfx('win');
    } else if (e.type === 'buff') {
      floatText(e.target, `+${e.amt} Str`, 'bad');
    } else if (e.type === 'hex') {
      floatText('player', 'Hexed!', 'bad');
      sfx('poison');
    } else if (e.type === 'perfect') {
      floatText('player', 'PERFECT BLOCK!', 'good big');
      burst('player', '#7be3ae', 26);
      const arena = document.getElementById('arena');
      if (arena) { arena.classList.add('perfect-flash'); setTimeout(() => arena.classList.remove('perfect-flash'), 500); }
      sfx('achieve');
    } else if (e.type === 'perfectEnergy') {
      floatText('player', '+1 Energy', 'good');
    } else if (e.type === 'curse') {
      floatText('player', e.card + ' stings!', 'bad');
      sfx('poison');
    } else if (e.type === 'gold') {
      floatText('player', `+${e.amt} gold`, 'good');
      sfx('gold');
    } else if (e.type === 'comboDraw') {
      floatText('player', 'COMBO! Draw 1', 'good');
    }
  }
  if (G.combat && maxPoisonOnFoe(G.combat) >= 20) award('poisoner');
  if (G.combat && G.combat.bestCombo >= 5) award('combo-5');
  if (G.combat && G.combat.perfectBlocks >= 3) award('perfect-3');
}

function afterCombatAction() {
  draw();
  playLog();
  if (G.combat && G.combat.over) {
    const won = G.combat.won;
    setTimeout(() => { if (won) combatWon(); else combatLost(); }, 650);
  }
}

/* ---------------- actions ---------------- */

function tryPlayCard(idx, targetUid) {
  const inst = G.combat.hand[idx];
  if (!inst) return;
  const card = resolveCard(inst);
  if (card.type === 'curse') { toast('Curses are unplayable — purge it at a shrine'); return; }
  if (card.cost > G.combat.energy) { toast('Not enough energy'); return; }
  if (cardNeedsTarget(card) && !targetUid) {
    G.selCard = idx;
    G.armedPotion = null;
    sfx('click');
    draw();
    return;
  }
  G.selCard = null;
  if (playCard(G.run, G.combat, idx, targetUid, G.rng)) {
    G.run.stats.cardsPlayed += 1;
    sfx(card.type === 'power' ? 'power' : 'card');
    G.msg = `You play <b>${card.name}</b>.`;
    afterCombatAction();
  }
}

function applyEventFx(fx) {
  const run = G.run;
  const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`+${fx.heal} HP`); }
  if (fx.healFull) { run.hp = run.maxHp; notes.push('fully healed'); }
  if (fx.self) { run.hp -= fx.self; notes.push(`-${fx.self} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp = Math.min(run.hp, run.maxHp); notes.push(`${fx.maxHp} Max HP`); }
  if (fx.potion) for (let i = 0; i < fx.potion; i++) gainPotion(G.rng.pick(POTION_LIBRARY));
  if (fx.potionId) gainPotion(POTIONS_BY_ID[fx.potionId]);
  if (fx.relic) gainRelic(rollRelic(G.rng, run.relics.map((r) => r.id)));
  if (fx.rareCard) {
    const rare = rollCardRewards(G.rng, 3, 1000).find((c) => resolveCard(c).rarity === 'rare')
      || rollCardRewards(G.rng, 1, 100)[0];
    run.deck.push(rare);
    notes.push(`gained ${resolveCard(rare).name}`);
  }
  if (fx.randomCards) {
    for (const c of rollCardRewards(G.rng, fx.randomCards)) run.deck.push(c);
    notes.push(`+${fx.randomCards} cards`);
  }
  if (fx.curse) {
    for (let i = 0; i < fx.curse; i++) {
      const curse = makeCardInstance(G.rng.pick(CURSE_IDS));
      run.deck.push(curse);
      notes.push(`cursed: ${resolveCard(curse).name}`);
    }
  }
  if (fx.upgradeRandom) {
    for (let i = 0; i < fx.upgradeRandom; i++) {
      const plain = run.deck.filter((c) => !c.up);
      if (plain.length) {
        const pick = G.rng.pick(plain);
        pick.up = true;
        notes.push(`upgraded ${resolveCard(pick).name}`);
      }
    }
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const idx = G.rng.int(0, run.deck.length - 1);
    notes.push(`lost ${resolveCard(run.deck[idx]).name}`);
    run.deck.splice(idx, 1);
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) { toast('Not enough gold to bet'); return false; }
    if (G.rng.chance(0.5)) { run.gold += fx.gamble * 2; notes.push(`won ${fx.gamble * 2} gold!`); sfx('gold'); }
    else { run.gold -= fx.gamble; notes.push('the cinders take your bet'); }
  }
  if (notes.length) toast(notes.join(' · '));
  if (run.hp <= 0) { combatLost(); return true; }
  checkRunAchievements();
  return true;
}

const actions = {
  hero(el) {
    G.heroSel = el.dataset.id || 'knight';
    sfx('click');
    draw();
  },
  start(el) { sfx('click'); newRun(el.dataset.diff || 'ember', seedFromQuery(), G.heroSel, false); },
  daily() {
    sfx('click');
    const now = new Date();
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    newRun('blaze', seed, G.heroSel, true);
    toast('Daily Challenge: same mountain for everyone today');
  },
  codex() { G.screen = 'codex'; sfx('click'); draw(); },
  continue() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (data && data.run) {
        G.run = data.run;
        G.rng = makeRng((G.run.seed || 1) + G.run.floor * 7919);
        G.screen = 'map';
        draw();
        toast('Descent resumed');
        return;
      }
    } catch { /* fall through */ }
    toast('No saved run found');
  },
  again() {
    newRun(G.run ? G.run.diff : 'ember', Math.floor(Math.random() * 1e9),
      G.run ? G.run.hero : G.heroSel, false);
  },
  title() { G.screen = 'title'; G.run = null; G.combat = null; draw(); },
  sound() {
    G.muted = !G.muted;
    setMuted(G.muted);
    draw();
  },
  deck() { G.deckReturn = G.screen; G.screen = 'deck'; sfx('click'); draw(); },
  'deck-close'() { G.screen = G.deckReturn || 'map'; draw(); },
  node(el) { enterNode(el.dataset.id); },
  card(el) { tryPlayCard(Number(el.dataset.idx), null); },
  target(el) {
    const uid = el.dataset.id;
    if (G.selCard !== null) { tryPlayCard(G.selCard, uid); return; }
    if (G.armedPotion !== null) {
      const pid = G.run.potions[G.armedPotion];
      G.run.potions.splice(G.armedPotion, 1);
      G.armedPotion = null;
      usePotion(G.run, G.combat, POTIONS_BY_ID[pid], uid, G.rng);
      sfx('potion');
      afterCombatAction();
    }
  },
  potion(el) {
    const idx = Number(el.dataset.idx);
    if (G.screen !== 'combat' || !G.combat) { toast('Potions are for combat'); return; }
    const potion = POTIONS_BY_ID[G.run.potions[idx]];
    if (G.armedPotion === idx) { G.armedPotion = null; draw(); return; }
    if (potion.target) {
      G.armedPotion = idx;
      G.selCard = null;
      sfx('click');
      draw();
      return;
    }
    G.run.potions.splice(idx, 1);
    usePotion(G.run, G.combat, potion, null, G.rng);
    sfx('potion');
    afterCombatAction();
  },
  'end-turn'() {
    if (!G.combat || G.combat.over) return;
    G.selCard = null;
    G.armedPotion = null;
    endPlayerTurn(G.run, G.combat, G.rng);
    G.run.stats.turns += 1;
    G.msg = `Turn ${G.combat.turn}. The intents have changed — read them again.`;
    afterCombatAction();
  },
  'reward-card'(el) {
    const inst = G.reward.cards[Number(el.dataset.idx)];
    G.run.deck.push(inst);
    toast(`Added ${resolveCard(inst).name} to your deck`);
    sfx('card');
    afterRoom();
  },
  'reward-skip'() { afterRoom(); },
  'rest-heal'() {
    const amt = Math.round(G.run.maxHp * 0.3);
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + amt);
    toast(`Rested: +${amt} HP`);
    sfx('heal');
    afterRoom();
  },
  'rest-upgrade'() { G.pickMode = 'upgrade'; G.pickReturn = 'rest'; G.screen = 'pick'; draw(); },
  'rest-remove'() { G.pickMode = 'remove'; G.pickReturn = 'rest'; G.screen = 'pick'; draw(); },
  'pick-card'(el) {
    const idx = Number(el.dataset.idx);
    if (G.pickMode === 'upgrade') {
      G.run.deck[idx].up = true;
      toast(`Upgraded ${resolveCard(G.run.deck[idx]).name}`);
      sfx('power');
      afterRoom();
    } else if (G.pickMode === 'remove') {
      const [gone] = G.run.deck.splice(idx, 1);
      toast(`Burned ${resolveCard(gone).name}`);
      sfx('card');
      afterRoom();
    } else if (G.pickMode === 'shop-remove') {
      G.run.gold -= 60;
      const [gone] = G.run.deck.splice(idx, 1);
      toast(`Burned ${resolveCard(gone).name}`);
      G.screen = 'shop';
      draw();
      save();
    }
  },
  'pick-cancel'() { G.screen = G.pickReturn || 'map'; draw(); },
  'shop-card'(el) {
    const item = G.shop.cards[Number(el.dataset.idx)];
    if (item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price;
    item.sold = true;
    G.run.deck.push(item.inst);
    toast(`Bought ${resolveCard(item.inst).name}`);
    sfx('gold');
    checkRunAchievements();
    draw();
    save();
  },
  'shop-relic'() {
    if (G.shop.relicSold || G.run.gold < G.shop.relicPrice) return;
    G.run.gold -= G.shop.relicPrice;
    G.shop.relicSold = true;
    gainRelic(G.shop.relic);
    sfx('gold');
    draw();
    save();
  },
  'shop-potion'() {
    if (G.shop.potionSold || G.run.gold < G.shop.potionPrice) return;
    if (!gainPotion(G.shop.potion)) return;
    G.run.gold -= G.shop.potionPrice;
    G.shop.potionSold = true;
    sfx('potion');
    draw();
    save();
  },
  'shop-remove'() {
    if (G.run.gold < 60) return;
    G.pickMode = 'shop-remove';
    G.pickReturn = 'shop';
    G.screen = 'pick';
    draw();
  },
  leave() { afterRoom(); },
  'event-choice'(el) {
    const choice = G.event.choices[Number(el.dataset.idx)];
    sfx('click');
    if (applyEventFx(choice.fx)) afterRoom();
  },
};

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, ev);
});

document.addEventListener('keydown', (ev) => {
  if (G.screen === 'combat' && G.combat && !G.combat.over) {
    if (ev.key >= '1' && ev.key <= '9') {
      const idx = Number(ev.key) - 1;
      if (idx < G.combat.hand.length) tryPlayCard(idx, null);
    } else if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      actions['end-turn']();
    } else if (ev.key === 'Escape') {
      G.selCard = null;
      G.armedPotion = null;
      draw();
    }
  } else if (ev.key === 'Escape' && G.screen === 'deck') {
    actions['deck-close']();
  }
});

/* ---------------- boot ---------------- */

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  buildShot(G, shot, seedFromQuery(), { newRun, draw, startFight, enterNode });
} else {
  draw();
}

export { makeCardInstance };
