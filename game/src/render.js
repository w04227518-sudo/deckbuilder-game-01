// Rendering: every screen as HTML built from game state. Screens: poster
// title, map, combat, reward, rest, shop, event, deck viewer, victory,
// defeat. Buttons carry data-action; main.js owns all state transitions.

import { resolveCard, cardNeedsTarget, CARD_LIBRARY, HEROES, makeCardInstance } from './cards.js';
import { intentText } from './combat.js';
import { icon, creature } from './icons.js';
import { POTIONS_BY_ID, ACHIEVEMENTS } from './relics.js';
import { reachableFrom, nodeById, FLOORS } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function topBar(G) {
  const run = G.run;
  if (!run) return '';
  const relics = run.relics.map((r) =>
    `<span class="relic-chip" title="${esc(r.text)}">${icon(r.icon, 15)} ${esc(r.name)}</span>`).join('');
  const potions = run.potions.map((pid, i) => {
    const p = POTIONS_BY_ID[pid];
    const armed = G.armedPotion === i ? ' armed' : '';
    return `<button class="potion-chip${armed}" data-action="potion" data-idx="${i}" title="${esc(p.text)}">${icon(p.icon, 15)} ${esc(p.name)}</button>`;
  }).join('');
  return `<div class="topbar">
    <span class="brand">${icon('flame', 20, '#ffb84d')} Emberfall Descent</span>
    <span class="stat">${run.hero === 'witch' ? '🌙 Ash Witch' : '🔥 Ember Knight'}${run.daily ? ' · ★ Daily' : ''}</span>
    <span class="stat">${icon('heart', 17, '#ff8a7a')} <span class="hp-now"><b>${run.hp}</b></span> / ${run.maxHp} HP</span>
    <span class="stat">${icon('coin', 17, '#ffd76a')} <b>${run.gold}</b> gold</span>
    <span class="stat">Floor <b>${Math.min(run.floor, FLOORS + 1)}</b> / ${FLOORS + 1}</span>
    <button class="pill" data-action="deck">${icon('deck', 15)} Deck (${run.deck.length})</button>
    <button class="pill" data-action="sound">Sound: ${G.muted ? 'off' : 'on'}</button>
    <span class="relic-row">${potions}${relics}</span>
  </div>`;
}

export function cardHtml(inst, opts = {}) {
  const card = resolveCard(inst);
  const classes = ['card', card.type, card.rarity];
  if (opts.playable) classes.push('playable');
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.pickable) classes.push('pickable');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-idx="${opts.idx}" role="button" tabindex="0"` : '';
  return `<div class="${classes.join(' ')}" ${attrs}>
    <div class="cost">${card.cost}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
    <h4>${esc(card.name)}</h4>
    <div class="art">${icon(card.icon, 52, '#ffe9b8')}</div>
    <div class="type-line">${card.type} · ${card.rarity}</div>
    <div class="text">${esc(card.text)}</div>
    ${opts.price !== undefined ? `<div class="price">${icon('coin', 16, '#ffd76a')} ${opts.price}</div>` : ''}
  </div>`;
}

const DIFFS = [
  { id: 'ember', name: 'Ember', text: 'The intended descent. Fair foes, the Tyrant awaits.' },
  { id: 'blaze', name: 'Blaze', text: 'Tougher foes on every floor. Richer pride, same Tyrant.' },
  { id: 'inferno', name: 'Inferno', text: 'The toughest foes, hitting harder still. For legends.' },
];

export function titleScreen(G) {
  const ach = ACHIEVEMENTS.map((a) =>
    `<span class="ach${G.achGot.has(a.id) ? ' got' : ''}" title="${esc(a.text)}">${G.achGot.has(a.id) ? '★' : '☆'} ${esc(a.name)}</span>`).join('');
  const sel = G.heroSel || 'knight';
  const heroCards = Object.values(HEROES).map((h) => `
    <button class="hero-card${sel === h.id ? ' selected' : ''}" data-action="hero" data-id="${h.id}">
      ${creature(h.art, h.hue, 'hero-pick-art')}
      <h3>${esc(h.name.replace('the ', 'The '))}</h3>
      <p>${esc(h.blurb)}</p>
      <span class="hero-pick-tag">${sel === h.id ? '★ CHOSEN' : 'Click to choose'}</span>
    </button>`).join('');
  const embers = Array.from({ length: 26 }, (_, i) =>
    `<span class="ember-dot" style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.7}s;animation-duration:${5 + (i % 5)}s"></span>`).join('');
  return `<div class="poster">
    <div class="ember-rain" aria-hidden="true">${embers}</div>
    <div class="kicker">A roguelike deckbuilder · two heroes · daily challenge</div>
    <h1>EMBERFALL<br>DESCENT</h1>
    <p class="tagline">Twelve floors down, a furnace god is waiting. Forge a deck from
    <b>58 cards</b>, chain <b>COMBOS</b>, land <b>PERFECT BLOCKS</b>, dodge curses —
    and topple <b>the Ember Tyrant</b>.</p>
    <div class="hero-row">${heroCards}
      <div class="hero-card tyrant-card">${creature('tyrant', '#e23b2e', 'hero-pick-art')}
        <h3>The Ember Tyrant</h3>
        <p>168 HP. Enrages at half health: +3 Strength, slag armor, burning thorns.</p>
        <span class="hero-pick-tag foe-tag">THE BOSS</span></div>
    </div>
    <div class="diff-row">
      ${DIFFS.map((d) => `<button class="diff-card" data-action="start" data-diff="${d.id}">
        <h3>${icon('flame', 19, '#ffb84d')} ${d.name}</h3><p>${d.text}</p></button>`).join('')}
      <button class="diff-card daily-card" data-action="daily">
        <h3>${icon('star', 19, '#ffd76a')} Daily Challenge</h3>
        <p>Today's seeded descent. Same map for everyone — foes hit with +1 Strength.</p></button>
    </div>
    ${G.hasSave ? `<button class="big-btn" data-action="continue">Continue your descent</button>` : ''}
    <button class="ghost-btn" data-action="codex">${icon('book', 18)} Card Codex (58)</button>
    <div class="feature-strip">
      <span class="feature"><b>58</b> cards + curses</span>
      <span class="feature"><b>2</b> heroes</span>
      <span class="feature"><b>16</b> foes + boss</span>
      <span class="feature"><b>16</b> relics</span>
      <span class="feature"><b>8</b> potions</span>
      <span class="feature"><b>12</b> events</span>
      <span class="feature"><b>12</b> achievements</span>
    </div>
    <p class="howto">Click a glowing room to descend. In combat, click a card (or press
    <b>1–9</b>), then click a target. Chain cards to build your <b>COMBO</b>; swallow a whole
    attack with Block for a <b>PERFECT BLOCK</b> (+1 Energy next turn, arms Riposte).
    The badge above each enemy shows its exact next move. <b>Space</b> ends your turn.
    Your run auto-saves after every room.</p>
    <div class="ach-grid">${ach}</div>
  </div>`;
}

export function codexScreen(G) {
  const groups = ['common', 'uncommon', 'rare', 'curse'].map((rarity) => {
    const cards = CARD_LIBRARY.filter((c) => c.rarity === rarity)
      .map((c) => cardHtml(makeCardInstance(c.id))).join('');
    return `<h3 class="codex-head">${rarity.toUpperCase()} (${CARD_LIBRARY.filter((c) => c.rarity === rarity).length})</h3>
      <div class="deck-grid">${cards}</div>`;
  }).join('');
  return `<div class="screen-head"><h2>Card Codex</h2>
  <p>All 58 cards — every one upgradeable at a shrine. Curses are unplayable: purge them or suffer.</p></div>
  ${groups}
  <div class="center-actions"><button class="big-btn" data-action="title">Back to title</button></div>`;
}

const NODE_STYLE = {
  battle: { icon: 'sword', label: 'BATTLE', fill: '#3a2412', ring: '#a8742c' },
  elite: { icon: 'skull', label: 'ELITE', fill: '#3d1420', ring: '#e23b2e' },
  rest: { icon: 'camp', label: 'REST', fill: '#2e2410', ring: '#ffb84d' },
  shop: { icon: 'shop', label: 'SHOP', fill: '#14302a', ring: '#3f9d74' },
  event: { icon: 'mystery', label: 'MYSTERY', fill: '#241a3d', ring: '#9b7ede' },
  boss: { icon: 'crown', label: 'BOSS', fill: '#4d130d', ring: '#ff5a3c' },
};

export function mapScreen(G) {
  const run = G.run;
  const open = new Set(reachableFrom(run.map, run.currentNode));
  const W = 1240, H = 470;
  const xFor = (floor) => 70 + (floor - 1) * ((W - 190) / FLOORS);
  const yFor = (lane) => 95 + lane * 140;
  const pos = (node) => node.kind === 'boss'
    ? [W - 70, yFor(1)] : [xFor(node.floor), yFor(node.lane)];
  let edges = '';
  let nodes = '';
  const all = [...run.map.columns.flat(), run.map.boss];
  for (const node of all) {
    const [x1, y1] = pos(node);
    for (const nextId of node.next) {
      const target = nodeById(run.map, nextId);
      const [x2, y2] = pos(target);
      const traveled = node.done && target.done;
      const live = node.id === run.currentNode || (!run.currentNode && node.floor === 1);
      edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
        stroke="${traveled ? '#ffd76a' : live && open.has(nextId) ? '#ffb84d' : '#5a3a20'}"
        stroke-width="${traveled || (live && open.has(nextId)) ? 4 : 2.5}"
        stroke-dasharray="${traveled ? '0' : '7 7'}" opacity="${traveled ? 1 : 0.8}"/>`;
    }
  }
  for (const node of all) {
    const [x, y] = pos(node);
    const st = NODE_STYLE[node.kind];
    const isOpen = open.has(node.id);
    const isCurrent = node.id === run.currentNode;
    const r = node.kind === 'boss' ? 52 : 42;
    nodes += `<g class="map-node${isOpen ? ' open' : ''}" ${isOpen ? `data-action="node" data-id="${node.id}"` : ''}>
      ${isOpen ? `<circle cx="${x}" cy="${y}" r="${r + 9}" fill="none" stroke="#ffb84d" stroke-width="2" opacity=".55">
        <animate attributeName="r" values="${r + 5};${r + 13};${r + 5}" dur="1.6s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values=".7;.25;.7" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}
      <circle class="node-ring" cx="${x}" cy="${y}" r="${r}" fill="${node.done ? '#241408' : st.fill}"
        stroke="${isCurrent ? '#ffd76a' : st.ring}" stroke-width="${isCurrent ? 5 : 3}"
        opacity="${node.done && !isCurrent ? 0.55 : 1}"/>
      <g transform="translate(${x - 17},${y - 24}) scale(1.06)" opacity="${node.done && !isCurrent ? 0.6 : 1}">
        ${icon(st.icon, 34, node.done ? '#a88a63' : '#ffe9b8').replace('<svg', '<svg x="0" y="0"')}
      </g>
      <text x="${x}" y="${y + 30}" text-anchor="middle" font-size="13" font-weight="800"
        fill="${node.done ? '#a88a63' : '#f3e7d3'}" letter-spacing="1">${st.label}</text>
    </g>`;
  }
  return `${topBar(G)}
  <div class="screen-head">
    <h2>Choose your path down</h2>
    <p>Glowing rooms are reachable. The crown at the far right is the Ember Tyrant — every road ends there.</p>
  </div>
  <div class="panel map-wrap">
    <svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Descent map">${edges}${nodes}</svg>
  </div>
  <div class="legend">
    <span>${icon('sword', 17)} Battle</span><span>${icon('skull', 17)} Elite</span>
    <span>${icon('camp', 17)} Rest</span><span>${icon('shop', 17)} Shop</span>
    <span>${icon('mystery', 17)} Mystery</span><span>${icon('crown', 17)} BOSS</span>
  </div>`;
}

function statusChips(st, block) {
  const chips = [];
  if (block > 0) chips.push(`<span class="chip block">${icon('shield', 14)} ${block}</span>`);
  if (st.str) chips.push(`<span class="chip str">${icon('up', 13)} Strength ${st.str}</span>`);
  if (st.dex) chips.push(`<span class="chip good">${icon('boot', 13)} Dexterity ${st.dex}</span>`);
  if (st.thorns) chips.push(`<span class="chip good">${icon('thorn', 13)} Thorns ${st.thorns}</span>`);
  if (st.regen) chips.push(`<span class="chip good">${icon('heart', 13)} Regen ${st.regen}</span>`);
  if (st.poison) chips.push(`<span class="chip poison">${icon('drop', 13)} Poison ${st.poison}</span>`);
  if (st.vuln) chips.push(`<span class="chip vuln">${icon('eye', 13)} Vulnerable ${st.vuln}</span>`);
  if (st.weak) chips.push(`<span class="chip weak">${icon('down', 13)} Weak ${st.weak}</span>`);
  return chips.join('');
}

function intentHtml(foe) {
  const m = foe.intent;
  if (!m || foe.hp <= 0) return '<div class="intent calm">—</div>';
  const label = { atk: 'Attack', block: 'Block', buff: 'Buff', hex: 'Hex', venom: 'Venom' }[m.kind];
  const ic = { atk: 'sword', block: 'shield', buff: 'up', hex: 'eye', venom: 'drop' }[m.kind];
  const cls = m.kind === 'atk' || m.kind === 'venom' ? '' : m.kind === 'hex' ? ' hex' : ' calm';
  return `<div class="intent${cls}">${icon(ic, 19)} ${esc(intentText(foe))} <small>${label}</small></div>`;
}

export function combatScreen(G) {
  const run = G.run;
  const combat = G.combat;
  const title = combat.kind === 'boss' ? 'THE EMBER TYRANT'
    : combat.kind === 'elite' ? 'ELITE BATTLE' : 'BATTLE';
  const aiming = G.selCard !== null || G.armedPotion !== null;
  const foes = combat.foes.map((foe) => {
    const pct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
    const targetable = aiming && foe.hp > 0;
    return `<div class="fighter foe${foe.hp <= 0 ? ' dead' : ''}${targetable ? ' targetable' : ''}"
        data-uid="${foe.uid}" ${targetable ? `data-action="target" data-id="${foe.uid}"` : ''}>
      ${intentHtml(foe)}
      <div>${creature(foe.def.art, foe.def.hue)}</div>
      <div class="fighter-name">${esc(foe.def.name)}${combat.kind === 'elite' ? ' <span class="elite-star">★</span>' : ''}</div>
      <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
        <div class="hptext">${Math.max(0, foe.hp)} / ${foe.maxHp}</div></div>
      <div class="status-row">${statusChips(foe.status, foe.block)}</div>
    </div>`;
  }).join('');
  const heroPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const heroDef = HEROES[run.hero] || HEROES.knight;
  const hand = combat.hand.map((inst, i) => {
    const card = resolveCard(inst);
    const curse = card.type === 'curse';
    return cardHtml(inst, {
      action: curse ? null : 'card', idx: i, keyHint: i + 1,
      playable: !curse && card.cost <= combat.energy,
      unaffordable: curse || card.cost > combat.energy,
      selected: G.selCard === i,
    });
  }).join('');
  const comboPips = Array.from({ length: 5 }, (_, i) =>
    `<span class="combo-pip${combat.combo > i ? ' lit' : ''}"></span>`).join('');
  const hint = G.selCard !== null
    ? 'Choose a target — or press Esc to cancel.'
    : G.armedPotion !== null
      ? 'Choose a target for the potion — or click it again to cancel.'
      : 'Click a card or press 1–9 · Space ends your turn';
  return `${topBar(G)}
  <div class="combat-head"><h2>${title} · Turn ${combat.turn}</h2><span class="hint">${hint}</span></div>
  <div class="arena" id="arena">
    <div class="fighters">
      <div class="fighter hero" data-uid="player">
        <div class="combo-meter" title="Cards played this turn. Combo cards scale with it.">
          <span class="combo-label">COMBO ×${combat.combo}</span>${comboPips}
          ${combat.perfectLastTurn ? '<span class="perfect-tag">PERFECT BLOCK!</span>' : ''}
        </div>
        <div>${creature(heroDef.art, heroDef.hue)}</div>
        <div class="fighter-name">You, ${esc(heroDef.name)}</div>
        <div class="hpbar"><div class="hpfill hero-fill" style="width:${heroPct}%"></div>
          <div class="hptext">${Math.max(0, run.hp)} / ${run.maxHp}</div></div>
        <div class="status-row">${statusChips(combat.playerStatus, combat.playerBlock)}</div>
      </div>
      ${foes}
    </div>
    <div class="combat-msg">${G.msg || ''}</div>
  </div>
  <div class="hand-zone">
    <div class="pile"><span class="pile-n">${combat.drawPile.length}</span><span class="pile-l">DRAW</span></div>
    <div class="energy-orb"><span class="e-n">${combat.energy}<span style="font-size:20px">/${combat.maxEnergy}</span></span><span class="e-l">ENERGY</span></div>
    <div class="hand">${hand || '<p style="color:#cbb28c;font-size:18px">No cards in hand.</p>'}</div>
    <div class="side-piles">
      <button class="end-turn" data-action="end-turn">End Turn ▶</button>
      <div class="pile" style="height:82px"><span class="pile-n" style="font-size:26px">${combat.discard.length}</span><span class="pile-l">DISCARD</span></div>
    </div>
  </div>`;
}

export function rewardScreen(G) {
  const r = G.reward;
  const cards = r.cards.map((inst, i) =>
    cardHtml(inst, { action: 'reward-card', idx: i, playable: true })).join('');
  const extra = [
    r.gold ? `<span class="feature">${icon('coin', 18, '#ffd76a')} <b>${r.gold}</b> gold</span>` : '',
    r.relic ? `<span class="feature">${icon(r.relic.icon, 18, '#ffd76a')} Relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</span>` : '',
    r.potion ? `<span class="feature">${icon(r.potion.icon, 18, '#a8ecc8')} Potion: <b>${esc(r.potion.name)}</b></span>` : '',
  ].join('');
  return `${topBar(G)}
  <div class="screen-head"><h2>Victory!</h2>
  <p>The way down is clear. Take one card for your deck — or skip and stay lean.</p></div>
  <div class="feature-strip">${extra}</div>
  <div class="reward-row">${cards}</div>
  <div class="center-actions"><button class="ghost-btn" data-action="reward-skip">Skip card</button></div>`;
}

export function restScreen(G) {
  const run = G.run;
  const healAmt = Math.round(run.maxHp * 0.3);
  return `${topBar(G)}
  <div class="screen-head"><h2>Rest Shrine</h2>
  <p>A brazier of calm blue flame. The descent can wait a moment.</p></div>
  <div class="choice-row">
    <button class="choice-card" data-action="rest-heal">
      <h3>${icon('camp', 21, '#ffb84d')} Rest</h3>
      <p>Heal ${healAmt} HP (30% of max). You are at ${run.hp} / ${run.maxHp}.</p></button>
    <button class="choice-card" data-action="rest-upgrade">
      <h3>${icon('up', 21, '#ffb84d')} Forge</h3>
      <p>Upgrade a card in your deck — bigger numbers, same cost, forever.</p></button>
    <button class="choice-card" data-action="rest-remove">
      <h3>${icon('flame', 21, '#ffb84d')} Purge</h3>
      <p>Burn a card out of your deck. A lean deck draws its best cards more often.</p></button>
  </div>`;
}

export function pickCardScreen(G) {
  const mode = G.pickMode;
  const titles = {
    upgrade: ['Choose a card to upgrade', 'Upgraded cards keep their cost and hit harder.'],
    remove: ['Choose a card to remove', 'It leaves your deck for the rest of the run.'],
    'shop-remove': ['Choose a card to remove', 'The Ash Merchant burns it for 60 gold.'],
  };
  const [title, sub] = titles[mode] || titles.upgrade;
  const cards = G.run.deck.map((inst, i) => {
    const dim = mode === 'upgrade' && inst.up;
    return `<div style="${dim ? 'opacity:.4' : ''}">${cardHtml(inst, {
      action: dim ? null : 'pick-card', idx: i, pickable: !dim,
    })}</div>`;
  }).join('');
  return `${topBar(G)}
  <div class="screen-head"><h2>${title}</h2><p>${sub}</p></div>
  <div class="deck-grid">${cards}</div>
  <div class="center-actions"><button class="ghost-btn" data-action="pick-cancel">Cancel</button></div>`;
}

export function shopScreen(G) {
  const run = G.run;
  const shop = G.shop;
  const cards = shop.cards.map((item, i) => item.sold
    ? `<div class="card" style="opacity:.35"><h4>Sold</h4><div class="text">The merchant nods.</div></div>`
    : cardHtml(item.inst, { action: 'shop-card', idx: i, playable: run.gold >= item.price, unaffordable: run.gold < item.price, price: item.price })).join('');
  const relic = shop.relic && !shop.relicSold
    ? `<button class="choice-card" data-action="shop-relic" ${run.gold < shop.relicPrice ? 'disabled' : ''}>
        <h3>${icon(shop.relic.icon, 21, '#ffd76a')} ${esc(shop.relic.name)}</h3>
        <p>${esc(shop.relic.text)}</p><p class="price" style="color:#ffd76a;font-weight:900">${shop.relicPrice} gold</p></button>`
    : '';
  const potion = shop.potion && !shop.potionSold
    ? `<button class="choice-card" data-action="shop-potion" ${run.gold < shop.potionPrice ? 'disabled' : ''}>
        <h3>${icon(shop.potion.icon, 21, '#a8ecc8')} ${esc(shop.potion.name)}</h3>
        <p>${esc(shop.potion.text)}</p><p style="color:#ffd76a;font-weight:900">${shop.potionPrice} gold</p></button>`
    : '';
  return `${topBar(G)}
  <div class="screen-head"><h2>The Ash Merchant</h2>
  <p>"Cards, relics, potions — everything a doomed knight needs. You have <b>${run.gold} gold</b>."</p></div>
  <div class="reward-row">${cards}</div>
  <div class="choice-row">${relic}${potion}
    <button class="choice-card" data-action="shop-remove" ${run.gold < 60 ? 'disabled' : ''}>
      <h3>${icon('flame', 21, '#ffb84d')} Card Removal</h3>
      <p>Burn one card from your deck.</p><p style="color:#ffd76a;font-weight:900">60 gold</p></button>
  </div>
  <div class="center-actions"><button class="big-btn" data-action="leave">Leave shop</button></div>`;
}

export function eventScreen(G) {
  const ev = G.event;
  const choices = ev.choices.map((c, i) => {
    const cost = c.fx.gold && c.fx.gold < 0 ? -c.fx.gold : 0;
    const disabled = cost > G.run.gold;
    return `<button class="choice-card" data-action="event-choice" data-idx="${i}" ${disabled ? 'disabled' : ''}>
      <h3>${esc(c.label)}</h3><p>${esc(c.detail)}${disabled ? ' (not enough gold)' : ''}</p></button>`;
  }).join('');
  return `${topBar(G)}
  <div class="screen-head"><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p></div>
  <div class="choice-row">${choices}</div>`;
}

export function deckScreen(G) {
  const cards = G.run.deck.map((inst) => cardHtml(inst)).join('');
  return `${topBar(G)}
  <div class="screen-head"><h2>Your Deck (${G.run.deck.length})</h2>
  <p>Every card you will draw from, in the order you collected them.</p></div>
  <div class="deck-grid">${cards}</div>
  <div class="center-actions"><button class="big-btn" data-action="deck-close">Back</button></div>`;
}

export function endScreen(G) {
  const run = G.run;
  const s = run.stats;
  const won = G.screen === 'victory';
  const score = Math.max(0, Math.round(
    s.kills * 120 + s.elites * 400 + run.floor * 150 + run.gold
    + (won ? 2000 + run.hp * 12 : 0)
    + (run.diff === 'inferno' ? 800 : run.diff === 'blaze' ? 350 : 0)));
  const grade = !won ? '—' : score >= 7000 ? 'S' : score >= 5800 ? 'A'
    : score >= 4600 ? 'B' : score >= 3400 ? 'C' : 'D';
  const ach = ACHIEVEMENTS.filter((a) => G.achGot.has(a.id))
    .map((a) => `<span class="ach got">★ ${esc(a.name)}</span>`).join('');
  return `<div class="end-screen ${won ? 'win' : 'lose'}">
    <div class="kicker" style="letter-spacing:6px;color:#e88a4a;font-weight:800">${won ? 'THE FURNACE GOES DARK' : 'THE DESCENT CLAIMS ANOTHER'}</div>
    <h2>${won ? 'TYRANT SLAIN!' : 'YOU DIED'}</h2>
    ${won ? `<div class="grade-medal">${grade}</div>` : `<div style="margin:10px auto">${creature('hero', '#44506b')}</div>`}
    <p style="font-size:19px;color:#e8d5b5;max-width:700px;margin:8px auto">
      ${won
        ? 'The Ember Tyrant cracks like a cooling kiln. Dawn, for the first time in years, reaches the bottom of the world.'
        : `You fell on floor ${Math.min(run.floor, FLOORS + 1)}. The embers keep what they catch — but the next knight starts wiser.`}
    </p>
    <div class="run-stats">
      <span class="feature"><span>SCORE</span><b>${score.toLocaleString()}</b></span>
      <span class="feature"><span>FLOOR</span><b>${Math.min(run.floor, FLOORS + 1)} / ${FLOORS + 1}</b></span>
      <span class="feature"><span>KILLS</span><b>${s.kills}</b></span>
      <span class="feature"><span>ELITES</span><b>${s.elites}</b></span>
      <span class="feature"><span>CARDS PLAYED</span><b>${s.cardsPlayed}</b></span>
      <span class="feature"><span>DECK SIZE</span><b>${run.deck.length}</b></span>
      <span class="feature"><span>DIFFICULTY</span><b>${esc(run.diff)}</b></span>
    </div>
    <div class="ach-grid">${ach}</div>
    ${leaderboardHtml(G, score)}
    <button class="big-btn" data-action="again">Descend again</button>
    <button class="ghost-btn" data-action="title">Title screen</button>
  </div>`;
}

export function leaderboardHtml(G, highlightScore = null) {
  const rows = (G.bestRuns || []).slice(0, 5);
  if (!rows.length) return '';
  const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
  const body = rows.map((r, i) => `<tr class="${highlightScore !== null && r.score === highlightScore ? 'lb-you' : ''}">
    <td>${medals[i]}</td><td><b>${r.score.toLocaleString()}</b></td>
    <td>${esc(r.hero === 'witch' ? 'Ash Witch' : 'Ember Knight')}</td>
    <td>${esc(r.diff)}${r.daily ? ' · Daily' : ''}</td>
    <td>${r.won ? 'TYRANT SLAIN' : `Fell on floor ${r.floor}`}</td>
    <td>${esc(r.date || '')}</td></tr>`).join('');
  return `<div class="leaderboard"><h3>${icon('crown', 20, '#ffd76a')} Hall of Embers — your best descents</h3>
    <table><thead><tr><th></th><th>Score</th><th>Hero</th><th>Mode</th><th>Fate</th><th>Date</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

export function render(G) {
  switch (G.screen) {
    case 'title': return titleScreen(G);
    case 'map': return mapScreen(G);
    case 'combat': return combatScreen(G);
    case 'reward': return rewardScreen(G);
    case 'rest': return restScreen(G);
    case 'pick': return pickCardScreen(G);
    case 'shop': return shopScreen(G);
    case 'event': return eventScreen(G);
    case 'deck': return deckScreen(G);
    case 'codex': return codexScreen(G);
    case 'victory':
    case 'defeat': return endScreen(G);
    default: return titleScreen(G);
  }
}

export { cardNeedsTarget };
