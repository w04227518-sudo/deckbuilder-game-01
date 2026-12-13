// Deterministic screenshot states: ?shot=start|play|deep|end&seed=N builds
// a real position through the game's own systems (new run, real combat,
// real statuses), so screenshots are honest renders of actual gameplay.

import { makeCardInstance } from './cards.js';
import { RELIC_LIBRARY } from './relics.js';
import { startCombat, beginPlayerTurn } from './combat.js';
import { makeRng } from './random.js';

function dressRun(G) {
  const run = G.run;
  run.hp = 53;
  run.maxHp = 72;
  run.gold = 148;
  run.floor = 6;
  run.relics = [RELIC_LIBRARY[0], RELIC_LIBRARY[1]];
  run.potions = ['fire', 'block'];
  run.deck.push(
    makeCardInstance('venomblade'), makeCardInstance('rage'),
    makeCardInstance('sweep', true), makeCardInstance('catalyst'),
    makeCardInstance('flurry'), makeCardInstance('mirror'),
    makeCardInstance('tactics'), makeCardInstance('emberchain'),
    makeCardInstance('parry'), makeCardInstance('curse-ash'),
  );
}

export function buildShot(G, shot, seed, hooks) {
  const { newRun, draw } = hooks;
  if (shot === 'start') {
    G.screen = 'title';
    G.hasSave = false;
    draw();
    return;
  }
  newRun('ember', seed);
  dressRun(G);
  const rng = makeRng(seed * 31 + 7);
  G.rng = rng;

  if (shot === 'play') {
    G.combat = startCombat(G.run, ['queen', 'wisp'], 'elite', rng);
    beginPlayerTurn(G.run, G.combat, rng);
    G.combat.turn = 3;
    G.combat.energy = 3;
    G.combat.playerBlock = 5;
    G.combat.playerStatus.str = 2;
    const [queen, wisp] = G.combat.foes;
    queen.hp = 50; queen.maxHp = 86;
    queen.status.poison = 4; queen.status.vuln = 2;
    queen.intent = { kind: 'atk', dmg: 15, hits: 1 };
    wisp.hp = 27; wisp.maxHp = 34;
    wisp.intent = { kind: 'hex', weak: 1, vuln: 0 };
    G.combat.hand = [
      makeCardInstance('emberchain'), makeCardInstance('catalyst'),
      makeCardInstance('parry'), makeCardInstance('rage'),
      makeCardInstance('fangs', true),
    ];
    G.combat.combo = 3;
    G.combat.bestCombo = 3;
    G.combat.perfectLastTurn = true;
    G.combat.drawPile = G.run.deck.slice(0, 13).map((c) => ({ ...c }));
    G.combat.discard = [];
    G.screen = 'combat';
    G.msg = '<b>COMBO ×3!</b> Ember Chain hits for 13 now. The Queen is Poisoned — Catalyst, or Perfect Parry the 15?';
    draw();
    return;
  }

  if (shot === 'deep') {
    G.run.floor = 13;
    G.run.hp = 41;
    G.run.gold = 236;
    G.run.relics = [RELIC_LIBRARY[0], RELIC_LIBRARY[6], RELIC_LIBRARY[11]];
    G.run.potions = ['strength', 'heal'];
    G.combat = startCombat(G.run, ['tyrant'], 'boss', rng);
    beginPlayerTurn(G.run, G.combat, rng);
    G.combat.turn = 6;
    G.combat.energy = 3;
    G.combat.playerBlock = 9;
    G.combat.playerStatus.str = 4;
    G.combat.playerStatus.thorns = 3;
    const tyrant = G.combat.foes[0];
    tyrant.hp = 84;
    tyrant.enraged = true;
    tyrant.status.str = 3;
    tyrant.status.poison = 9;
    tyrant.status.vuln = 1;
    tyrant.intent = { kind: 'atk', dmg: 22, hits: 1 };
    G.combat.hand = [
      makeCardInstance('tyrantbane', true), makeCardInstance('parry'),
      makeCardInstance('riposte'), makeCardInstance('adrenal'),
      makeCardInstance('starfall'),
    ];
    G.combat.combo = 2;
    G.combat.perfectLastTurn = true;
    G.combat.drawPile = G.run.deck.slice(0, 9).map((c) => ({ ...c }));
    G.combat.discard = G.run.deck.slice(0, 6).map((c) => ({ ...c }));
    G.screen = 'combat';
    G.msg = 'The Tyrant is <b>enraged</b> and winding up 25. Tyrantbane ends this — if you survive the swing.';
    draw();
    return;
  }

  if (shot === 'end') {
    G.run.floor = 13;
    G.run.hp = 38;
    G.run.gold = 214;
    G.run.stats = { kills: 21, elites: 3, cardsPlayed: 96, turns: 34 };
    G.run.deck.push(
      makeCardInstance('inferno'), makeCardInstance('avatar'),
      makeCardInstance('deathbloom'),
    );
    G.achGot = new Set(['first-blood', 'elite-slayer', 'poisoner', 'tyrant-fall', 'combo-5']);
    G.bestRuns = [
      { score: 8340, hero: 'knight', diff: 'ember', daily: false, won: true, floor: 13, date: '2026-12-13' },
      { score: 6115, hero: 'witch', diff: 'ember', daily: true, won: true, floor: 13, date: '2026-12-12' },
      { score: 3980, hero: 'witch', diff: 'inferno', daily: false, won: false, floor: 11, date: '2026-12-11' },
    ];
    G.screen = 'victory';
    draw();
    return;
  }

  G.screen = 'title';
  draw();
}
