// Rendering: every screen as HTML built from game state. Screens: title, map,
// combat, reward, rest, shop, event, victory, defeat. Big type and strong
// contrast throughout so the game reads at screenshot size.

import { RARITY_COLORS, resolveCard } from './cards.js';
import { describeIntent, enemyArtSvg } from './enemies.js';
import { iconSvg } from './icons.js';
import { MAP_FLOORS, NODE_LABELS, nodeById, reachableNodeIds } from './map.js';
import { RELICS_BY_ID } from './relics.js';

const TYPE_STYLE = {
  attack: { label: 'Attack', hue: '#c8432b', deep: '#5e1f14' },
  skill: { label: 'Skill', hue: '#2b7a8c', deep: '#143d47' },
  power: { label: 'Power', hue: '#7a4a9e', deep: '#3c2350' },
};

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function cardHtml(instance, { action = '', arg = '', extraClass = '', keyHint = '' } = {}) {
  const card = resolveCard(instance);
  const style = TYPE_STYLE[card.type];
  const rarity = RARITY_COLORS[card.rarity];
  return `
  <button type="button" class="card ${extraClass}" data-action="${action}" data-arg="${arg}"
    style="--hue:${style.hue};--deep:${style.deep};--rarity:${rarity}"
    aria-label="${escapeHtml(card.name)}, cost ${card.cost}. ${escapeHtml(card.text)}">
    <span class="card-cost">${card.cost}</span>
    ${keyHint ? `<span class="card-key">${keyHint}</span>` : ''}
    <span class="card-name">${escapeHtml(card.name)}</span>
    <span class="card-art">${iconSvg(card.art, 'card-art-icon')}</span>
    <span class="card-type">${style.label} · ${card.rarity}</span>
    <span class="card-text">${escapeHtml(card.text)}</span>
  </button>`;
}

function statusPills(entity, isPlayer = false) {
  const pills = [];
  if (entity.block > 0) pills.push(`<span class="pill pill-block">${iconSvg('shield')} ${entity.block}</span>`);
  if (entity.poison > 0) pills.push(`<span class="pill pill-poison">${iconSvg('drop')} Poison ${entity.poison}</span>`);
  if (entity.vulnerable > 0) pills.push(`<span class="pill pill-vuln">${iconSvg('eye')} Vulnerable ${entity.vulnerable}</span>`);
  if (entity.weak > 0) pills.push(`<span class="pill pill-weak">${iconSvg('hex')} Weak ${entity.weak}</span>`);
  if (entity.strength > 0) pills.push(`<span class="pill pill-str">${iconSvg('up')} Strength ${entity.strength}</span>`);
  if (isPlayer && entity.blockPerTurn) pills.push(`<span class="pill pill-block">${iconSvg('banner')} +${entity.blockPerTurn} Block/turn</span>`);
  return pills.length ? `<div class="pills">${pills.join('')}</div>` : '';
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

function topBar(state) {
  const run = state.run;
  const relics = run.relics.map((id) => {
    const relic = RELICS_BY_ID[id];
    return `<span class="relic-chip" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.text)}">${iconSvg(relic.icon)} ${escapeHtml(relic.name)}</span>`;
  }).join('');
  return `
  <header class="topbar">
    <div class="brand">${iconSvg('flame')} Emberfall Descent</div>
    <div class="top-stat hp-stat">${iconSvg('heart')} <b>${run.hp}</b> / ${run.maxHp} HP</div>
    <div class="top-stat gold-stat">${iconSvg('coin')} <b>${run.gold}</b> gold</div>
    <div class="top-stat">Floor <b>${Math.min(run.floor + 1, MAP_FLOORS + 1)}</b> / ${MAP_FLOORS + 1}</div>
    <button type="button" class="top-btn" data-action="toggle-deck">${iconSvg('deck')} Deck (${run.deck.length})</button>
    <button type="button" class="top-btn" data-action="toggle-mute">${state.muted ? 'Sound: off' : 'Sound: on'}</button>
    <div class="relic-row">${relics || '<span class="relic-none">No relics yet — elites drop them</span>'}</div>
  </header>`;
}

function deckOverlay(state) {
  if (!state.showDeck) return '';
  const cards = state.run.deck.map((instance) => cardHtml(instance, { extraClass: 'card-mini' })).join('');
  return `<div class="overlay" data-action="toggle-deck"><div class="overlay-panel">
    <h2>Your deck (${state.run.deck.length} cards)</h2>
    <div class="deck-grid">${cards}</div>
    <p class="hint">Click anywhere or press Esc to close.</p>
  </div></div>`;
}

function titleScreen(state) {
  return `
  <main class="screen title-screen">
    <div class="title-embers" aria-hidden="true">${'<span></span>'.repeat(14)}</div>
    <p class="title-kicker">A ROGUELIKE DECKBUILDER</p>
    <h1>Emberfall<br>Descent</h1>
    <p class="title-sub">The mountain burned. Its heart still beats below.<br>
      Build a deck, read every enemy's intent, and descend 11 floors to face the Ember Tyrant.</p>
    <div class="title-cards" aria-hidden="true">
      ${cardHtml({ uid: -1, id: 'inferno', upgraded: false }, { extraClass: 'title-card tilt-l' })}
      ${cardHtml({ uid: -2, id: 'kindled_rage', upgraded: false }, { extraClass: 'title-card' })}
      ${cardHtml({ uid: -3, id: 'aegis_of_dawn', upgraded: false }, { extraClass: 'title-card tilt-r' })}
    </div>
    <button type="button" class="big-btn" data-action="start-run">Begin the Descent</button>
    <div class="howto">
      <div><b>Play cards</b><span>Click a card, or press 1–9. Targeted cards then ask for an enemy.</span></div>
      <div><b>Read intents</b><span>The badge above each enemy shows exactly what it will do next.</span></div>
      <div><b>End turn</b><span>Space / Enter, or the End Turn button. Block expires each turn.</span></div>
      <div><b>Grow stronger</b><span>Win cards, relics and upgrades. Poison, Vulnerable and Strength stack.</span></div>
    </div>
  </main>`;
}

const NODE_ICONS = { battle: 'sword', elite: 'skull', rest: 'campfire', shop: 'shop', event: 'question', boss: 'crown' };

function mapScreen(state) {
  const run = state.run;
  const reachable = new Set(reachableNodeIds(run));
  // The road runs left to right: 11 floors of rooms, then the throne.
  const W = 1160, H = 440;
  const xFor = (floor) => 58 + floor * ((W - 116) / MAP_FLOORS);
  const pos = (node) => ({
    x: xFor(node.floor),
    y: (0.2 + node.column * 0.3 + (node.x - 0.5) * 0.06) * H,
  });
  let lines = '';
  for (const floor of run.map.floors) {
    for (const node of floor) {
      for (const nextId of node.next) {
        const next = nodeById(run.map, nextId);
        const a = pos(node), b = pos(next);
        const travelled = node.visited && next.visited;
        lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${travelled ? 'travelled' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const node of [...run.map.floors.flat(), run.map.boss]) {
    const p = pos(node);
    const isReachable = reachable.has(node.id);
    const isCurrent = run.currentNodeId === node.id;
    const cls = ['map-node', `node-${node.kind}`,
      node.visited ? 'visited' : '', isReachable ? 'reachable' : '', isCurrent ? 'current' : ''].join(' ');
    nodes += `
      <button type="button" class="${cls}" data-action="choose-node" data-arg="${node.id}"
        ${isReachable ? '' : 'disabled'}
        style="left:${(p.x / W) * 100}%;top:${(p.y / H) * 100}%"
        aria-label="${NODE_LABELS[node.kind]} on floor ${node.floor + 1}${isReachable ? ', reachable' : ''}">
        ${iconSvg(NODE_ICONS[node.kind], 'node-icon')}
        <span class="node-label">${NODE_LABELS[node.kind]}</span>
      </button>`;
  }
  return `
  <main class="screen map-screen">
    <h2 class="screen-title">Choose your path down</h2>
    <p class="screen-sub">Glowing rooms are reachable. The crown at the far right is the Ember Tyrant — every road ends there.</p>
    <div class="map-board" style="aspect-ratio:${W}/${H}">
      <svg viewBox="0 0 ${W} ${H}" class="map-lines" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      ${Object.entries(NODE_LABELS).map(([kind, label]) =>
        `<span>${iconSvg(NODE_ICONS[kind])} ${label}</span>`).join('')}
    </div>
  </main>`;
}

function enemyHtml(state, enemy, index) {
  const intent = describeIntent(enemy);
  const selected = state.selected !== null;
  const floaters = state.floaters.filter((f) => f.who === 'enemy' && f.index === index);
  const dead = enemy.hp <= 0;
  return `
  <div class="enemy ${dead ? 'enemy-dead' : ''} ${selected && !dead ? 'enemy-targetable' : ''} ${state.shakeEnemy === index ? 'enemy-shake' : ''}"
       data-action="target-enemy" data-arg="${index}" role="button" tabindex="-1"
       aria-label="${escapeHtml(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} HP, intends: ${intent.detail} ${intent.label}">
    ${dead ? '' : `<div class="intent intent-${intent.icon}" title="Next move: ${intent.detail}">
      ${iconSvg(intent.icon, 'intent-icon')}<b>${intent.label}</b><span>${intent.detail}</span>
    </div>`}
    <div class="enemy-body">${enemyArtSvg(enemy.typeId)}</div>
    <div class="enemy-name">${escapeHtml(enemy.name)}${enemy.tier === 'elite' ? ' ★' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
    ${statusPills(enemy)}
    ${floaters.map((f) => `<span class="floater floater-${f.cls}" style="left:${38 + (f.id % 3) * 14}%">${escapeHtml(f.text)}</span>`).join('')}
  </div>`;
}

function combatScreen(state) {
  const run = state.run;
  const combat = state.combat;
  const playerFloaters = state.floaters.filter((f) => f.who === 'player');
  const hand = combat.hand.map((instance, i) => {
    const card = resolveCard(instance);
    const afford = card.cost <= combat.energy && !state.busy;
    return cardHtml(instance, {
      action: 'play-card', arg: String(i), keyHint: String(i + 1),
      extraClass: `${afford ? '' : 'card-unaffordable'} ${state.selected === i ? 'card-selected' : ''}`,
    });
  }).join('');
  const logLines = combat.log.slice(-4).map((line) => `<div>${escapeHtml(line)}</div>`).join('');
  return `
  <main class="screen combat-screen">
    <div class="combat-head">
      <span class="combat-kind">${combat.kind === 'boss' ? 'FINAL BOSS' : combat.kind === 'elite' ? 'ELITE BATTLE' : 'BATTLE'} · Turn ${combat.turn}</span>
      <span class="combat-hint">${state.selected !== null
        ? 'Now click an enemy (or press its number). Esc cancels.'
        : 'Click a card or press 1–9 · Space ends your turn'}</span>
    </div>
    <section class="battlefield">
      <div class="hero ${state.shakeHero ? 'hero-shake' : ''}">
        <div class="hero-art">${heroSvg()}</div>
        <div class="enemy-name">You, the Ember Knight</div>
        ${hpBar(run.hp, run.maxHp, 'hero-hp')}
        ${statusPills(combat, true)}
        ${playerFloaters.map((f) => `<span class="floater floater-${f.cls}">${escapeHtml(f.text)}</span>`).join('')}
      </div>
      <div class="enemies">${combat.enemies.map((e, i) => enemyHtml(state, e, i)).join('')}</div>
    </section>
    <section class="hand-row">
      <div class="pile pile-draw" title="Draw pile">${iconSvg('deck', 'pile-icon')}<b>${combat.drawPile.length}</b><span>Draw</span></div>
      <div class="energy-orb" title="Energy: spend it to play cards">
        <b>${combat.energy}</b><span>/ ${combat.maxEnergy}</span><em>Energy</em>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end your turn.</p>'}</div>
      <div class="turn-controls">
        <button type="button" class="end-turn" data-action="end-turn" ${state.busy ? 'disabled' : ''}>End Turn ▸</button>
        <div class="pile pile-discard" title="Discard pile"><b>${combat.discardPile.length}</b><span>Discard</span></div>
      </div>
    </section>
    <aside class="combat-log">${logLines}</aside>
  </main>`;
}

function heroSvg() {
  return `<svg viewBox="0 0 128 160" class="enemy-art" aria-hidden="true">
    <path d="M64 6 Q84 30 78 52 L50 52 Q44 30 64 6 Z" fill="#ff7847"/>
    <path d="M64 20 Q76 36 72 52 L56 52 Q52 36 64 20 Z" fill="#ffd23e"/>
    <path d="M40 52 L88 52 L96 124 L32 124 Z" fill="#3d4e63"/>
    <path d="M40 52 L64 66 L88 52 L92 124 L36 124 Z" fill="#4a5f7a"/>
    <circle cx="64" cy="88" r="13" fill="#ffb347"/><circle cx="64" cy="88" r="6" fill="#fff3d6"/>
    <path d="M32 62 L14 108 L28 114 L40 80 Z" fill="#2e3a4a"/>
    <path d="M96 62 L112 40 L120 46 L102 78 Z" fill="#2e3a4a"/>
    <path d="M108 18 L118 8 L122 44 L112 48 Z" fill="#cfd8e3"/>
    <path d="M44 124 L40 152 L56 152 L62 130 L68 152 L84 152 L84 124 Z" fill="#2e3a4a"/>
    <rect x="52" y="42" width="24" height="8" rx="4" fill="#16202c"/>
    <circle cx="58" cy="46" r="2.6" fill="#ffd23e"/><circle cx="70" cy="46" r="2.6" fill="#ffd23e"/>
  </svg>`;
}

function rewardScreen(state) {
  const reward = state.reward;
  const relic = reward.relic ? RELICS_BY_ID[reward.relic] : null;
  return `
  <main class="screen reward-screen">
    <h2 class="screen-title">Victory!</h2>
    <p class="screen-sub">You claim <b class="gold-text">${reward.gold} gold</b>${relic
      ? ` and the relic <b>${escapeHtml(relic.name)}</b> (${escapeHtml(relic.text)})` : ''}.
      Add one card to your deck, or skip.</p>
    <div class="choice-row">
      ${reward.cards.map((id, i) => cardHtml({ uid: -10 - i, id, upgraded: false },
        { action: 'take-reward-card', arg: String(i), extraClass: 'card-choice', keyHint: String(i + 1) })).join('')}
    </div>
    <button type="button" class="big-btn secondary" data-action="skip-reward">Skip — take no card</button>
  </main>`;
}

function restScreen(state) {
  const run = state.run;
  const heal = Math.floor(run.maxHp * 0.3);
  const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.upgraded);
  return `
  <main class="screen rest-screen">
    <h2 class="screen-title">${iconSvg('campfire')} A quiet ember shrine</h2>
    <p class="screen-sub">Rest and heal, or spend the calm sharpening one card forever.</p>
    <div class="choice-row">
      <button type="button" class="panel-btn" data-action="rest-heal">
        <b>Rest</b><span>Heal ${heal} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + heal)})</span>
      </button>
      <button type="button" class="panel-btn" data-action="rest-upgrade" ${upgradable.length ? '' : 'disabled'}>
        <b>Upgrade a card</b><span>Choose one card below to improve permanently</span>
      </button>
    </div>
    ${state.restChoosing ? `<div class="deck-grid deck-grid-small">
      ${upgradable.map(({ c, i }) => cardHtml(c, { action: 'upgrade-card', arg: String(i), extraClass: 'card-mini' })).join('')}
    </div>` : ''}
  </main>`;
}

function shopScreen(state) {
  const shop = state.shop;
  const run = state.run;
  const cardOffers = shop.cards.map((offer, i) => `
    <div class="shop-offer">
      ${cardHtml({ uid: -20 - i, id: offer.id, upgraded: false }, { extraClass: 'card-choice' })}
      <button type="button" class="buy-btn" data-action="buy-card" data-arg="${i}"
        ${offer.sold || run.gold < offer.price ? 'disabled' : ''}>
        ${offer.sold ? 'Sold' : `Buy · ${offer.price} gold`}</button>
    </div>`).join('');
  const relic = shop.relic ? RELICS_BY_ID[shop.relic.id] : null;
  return `
  <main class="screen shop-screen">
    <h2 class="screen-title">${iconSvg('shop')} The Ash Merchant</h2>
    <p class="screen-sub">“Gold for power, knight. You have <b class="gold-text">${run.gold} gold</b>.”</p>
    <div class="choice-row">${cardOffers}</div>
    <div class="choice-row shop-services">
      ${relic ? `<button type="button" class="panel-btn" data-action="buy-relic"
          ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
          <b>${iconSvg(relic.icon)} ${escapeHtml(relic.name)}</b>
          <span>${escapeHtml(relic.text)}</span>
          <span class="price">${shop.relic.sold ? 'Sold' : `${shop.relic.price} gold`}</span>
        </button>` : ''}
      <button type="button" class="panel-btn" data-action="shop-heal" ${run.gold < 40 || run.hp >= run.maxHp ? 'disabled' : ''}>
        <b>Hot meal</b><span>Heal 18 HP</span><span class="price">40 gold</span>
      </button>
      <button type="button" class="panel-btn" data-action="shop-remove" ${run.gold < 60 || run.deck.length <= 5 ? 'disabled' : ''}>
        <b>Burn a card</b><span>Remove one card from your deck</span><span class="price">60 gold</span>
      </button>
    </div>
    ${state.shopRemoving ? `<div class="deck-grid deck-grid-small">
      ${run.deck.map((c, i) => cardHtml(c, { action: 'remove-card', arg: String(i), extraClass: 'card-mini' })).join('')}
    </div>` : ''}
    <button type="button" class="big-btn" data-action="leave-shop">Leave the shop</button>
  </main>`;
}

function eventScreen(state) {
  const event = state.event;
  return `
  <main class="screen event-screen">
    <h2 class="screen-title">${iconSvg('question')} ${escapeHtml(event.title)}</h2>
    <p class="event-text">${escapeHtml(event.text)}</p>
    ${event.result
      ? `<p class="event-result">${escapeHtml(event.result)}</p>
         <button type="button" class="big-btn" data-action="leave-event">Continue down</button>`
      : `<div class="choice-column">
          ${event.choices.map((choice, i) => `
            <button type="button" class="panel-btn wide" data-action="event-choice" data-arg="${i}">
              <b>${escapeHtml(choice.label)}</b><span>${escapeHtml(choice.detail)}</span>
            </button>`).join('')}
        </div>`}
  </main>`;
}

function endScreen(state) {
  const run = state.run;
  const won = state.screen === 'victory';
  return `
  <main class="screen end-screen">
    <p class="title-kicker">${won ? 'THE MOUNTAIN QUIETS' : 'THE EMBERS CLAIM ANOTHER'}</p>
    <h1 class="end-title">${won ? 'Victory!' : 'You Fell'}</h1>
    <p class="title-sub">${won
      ? 'The Ember Tyrant crumbles to warm ash. Dawn reaches the valley again — because of your deck.'
      : `Your descent ends on floor ${Math.min(run.floor + 1, MAP_FLOORS + 1)}. The mountain keeps your cards. Shuffle up and try a new build.`}</p>
    <div class="run-stats">
      <div><b>${run.kills}</b><span>Enemies slain</span></div>
      <div><b>${run.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div>
      <div><b>${run.relics.length}</b><span>Relics found</span></div>
      <div><b>${run.gold}</b><span>Gold held</span></div>
    </div>
    <button type="button" class="big-btn" data-action="start-run">New Descent</button>
  </main>`;
}

export function renderApp(state) {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, victory: endScreen, defeat: endScreen,
  };
  const showBar = state.run && state.screen !== 'title';
  return `${showBar ? topBar(state) : ''}${(screens[state.screen] || titleScreen)(state)}${deckOverlay(state)}`;
}
