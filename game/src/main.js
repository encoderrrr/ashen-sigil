// main.js — Ashen Sigil run flow: menu to map to rooms (fights, elites,
// merchant, rest, mysteries, treasure, boss), rewards and deck building,
// keyboard + mouse input, floating damage numbers and turn sequencing.

import { CARD_LIBRARY, REWARD_POOL, starterDeck, cardDef, cardNeedsTarget } from './cards.js';
import { ENCOUNTERS, RELIC_LIBRARY, POTION_LIBRARY, EVENT_LIBRARY } from './enemies.js';
import { generateRunMap, FLOORS } from './mapgen.js';
import { createCombat, startPlayerTurn, playCard, usePotion, beginEnemyPhase,
  enemyAct, finishEnemyPhase, shuffle } from './combat.js';
import { renderApp } from './render.js';
import { ensureAudio, startDrone, sfx, toggleMute } from './audio.js';
import { setupShot } from './shots.js';

const app = document.getElementById('app');
const fxLayer = document.getElementById('fx');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const G = {
  screen: 'menu', run: null, map: null, currentNodeId: null, combat: null,
  selected: null, reward: null, shop: null, event: null, treasure: null,
  overlay: null, overlayTitle: '', overlayCards: [], overlayAction: '',
  overlayDeckIdx: [], toast: null, banner: null, busy: false, muted: false,
  floorLabel: '—', stats: { floors: 0, kills: 0 }, afterOverlay: null,
};

function freshRun() {
  return { hp: 72, maxHp: 72, gold: 99, deck: starterDeck(),
    relics: [], potions: [null, null, null] };
}

export function newRun(seed) {
  G.run = freshRun();
  G.map = generateRunMap(seed);
  G.currentNodeId = null;
  G.combat = null; G.selected = null; G.overlay = null; G.toast = null;
  G.floorLabel = '1 / ' + (FLOORS + 1);
  G.stats = { floors: 0, kills: 0 };
  G.screen = 'map';
  render();
}

function render() { app.innerHTML = renderApp(G); }

function toast(text) {
  G.toast = text;
  render();
  setTimeout(() => { if (G.toast === text) { G.toast = null; render(); } }, 2600);
}

async function banner(text) {
  G.banner = text;
  render();
  await sleep(1050);
  G.banner = null;
}

const FLOAT_STYLE = {
  dmg: ['#ffd9d0', '-'], hurt: ['#ff6a55', '-'], blocked: ['#a8d8f0', '🛡'],
  block: ['#a8d8f0', '🛡+'], heal: ['#9af09a', '+'], poison: ['#c9f79b', '☠'],
  power: ['#d9b8ff', '⬆'], debuff: ['#d9b8ff', '🌀'], die: ['#ffd98a', '✦'],
};

function showEvents(events) {
  if (!events) return;
  for (const event of events) {
    if (event.kind === 'card') { sfx.card(); continue; }
    const el = document.getElementById('fighter-' + event.who);
    if (el && (event.kind === 'dmg' || event.kind === 'hurt')) {
      el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    }
    if (event.kind === 'dmg' || event.kind === 'die') sfx.hit();
    if (event.kind === 'hurt') sfx.hurt();
    if (event.kind === 'block' || event.kind === 'blocked') sfx.block();
    if (event.kind === 'poison') sfx.poison();
    if (event.kind === 'heal') sfx.heal();
    if (event.kind === 'power') sfx.power();
    if (event.kind === 'die') sfx.die();
    if (!el || !FLOAT_STYLE[event.kind]) continue;
    const [color, prefix] = FLOAT_STYLE[event.kind];
    const rect = el.getBoundingClientRect();
    const stage = document.getElementById('stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const num = document.createElement('div');
    num.className = 'floatnum';
    num.style.color = color;
    num.style.left = ((rect.left - stage.left) / scale + rect.width / scale / 2
      + (Math.random() * 46 - 23)) + 'px';
    num.style.top = ((rect.top - stage.top) / scale + 30) + 'px';
    num.textContent = event.kind === 'die' ? '✦ SLAIN' : prefix + event.amount;
    fxLayer.appendChild(num);
    setTimeout(() => num.remove(), 1100);
  }
}

function gainRelic(id) {
  if (!id || G.run.relics.includes(id)) return;
  G.run.relics.push(id);
  if (id === 'blood-ruby') { G.run.maxHp += 12; G.run.hp += 12; }
  if (id === 'miser-purse') G.run.gold += 150;
}

function randomRelic() {
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !G.run.relics.includes(id));
  return pool.length ? pick(pool) : null;
}

function gainPotion(id) {
  const slot = G.run.potions.indexOf(null);
  if (slot < 0 || !id) return false;
  G.run.potions[slot] = id;
  return true;
}

function randomRewardCards(count) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const rarity = CARD_LIBRARY[id].rarity;
    const weight = rarity === 'rare' ? 1 : rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < weight; i++) weighted.push(id);
  }
  const chosen = new Set();
  while (chosen.size < Math.min(count, REWARD_POOL.length)) chosen.add(pick(weighted));
  return [...chosen].map((id) => ({ id, up: Math.random() < 0.12 }));
}

export function startCombat(roomType, enemyIds) {
  G.combat = createCombat(G.run, enemyIds, roomType);
  G.selected = null;
  G.screen = 'combat';
  const events = startPlayerTurn(G.run, G.combat);
  render();
  showEvents(events);
}

function encounterFor(node) {
  if (node.type === 'boss') return ENCOUNTERS.boss[0];
  if (node.type === 'elite') return pick(ENCOUNTERS.elite);
  const tier = node.floor < 5 ? 'early' : node.floor < 10 ? 'mid' : 'late';
  return pick(ENCOUNTERS[tier]);
}

export function enterNode(nodeId) {
  const node = G.map.byId[nodeId];
  if (!node) return;
  G.currentNodeId = nodeId;
  node.done = true;
  G.floorLabel = (node.floor + 1) + ' / ' + (FLOORS + 1);
  G.stats.floors = Math.max(G.stats.floors, node.floor + 1);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type, encounterFor(node));
  } else if (node.type === 'shop') {
    G.shop = makeShop();
    G.screen = 'shop'; render();
  } else if (node.type === 'rest') {
    G.screen = 'rest'; render();
  } else if (node.type === 'event') {
    G.event = { def: pick(EVENT_LIBRARY), result: null };
    G.screen = 'event'; render();
  } else if (node.type === 'treasure') {
    const relic = randomRelic();
    const gold = 45 + Math.floor(Math.random() * 55);
    G.run.gold += gold;
    if (relic) gainRelic(relic);
    G.treasure = { relic: relic || 'miser-purse', gold };
    sfx.coin();
    G.screen = 'treasure'; render();
  }
}

function makeShop() {
  const priceOf = (card) => ({ common: 48, uncommon: 78, rare: 150 }[CARD_LIBRARY[card.id].rarity]
    + Math.floor(Math.random() * 16));
  return {
    cards: randomRewardCards(5).map((card) => ({ card, price: priceOf(card), sold: false })),
    relic: randomRelic(), relicPrice: 165, relicSold: false,
    potion: pick(Object.keys(POTION_LIBRARY)), potionPrice: 52, potionSold: false,
    removePrice: 75, removeSold: false,
  };
}

function combatWon() {
  const combat = G.combat;
  G.stats.kills += combat.enemies.filter((e) => e.dead).length;
  if (combat.roomType === 'boss') {
    G.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  let gold = combat.roomType === 'elite'
    ? 55 + Math.floor(Math.random() * 35) : 18 + Math.floor(Math.random() * 24);
  if (G.run.relics.includes('gilded-compass')) gold = Math.floor(gold * 1.4);
  G.run.gold += gold;
  let healed = 0;
  if (G.run.relics.includes('pilgrims-flask')) {
    healed = Math.min(6, G.run.maxHp - G.run.hp);
    G.run.hp += healed;
  }
  let potion = null;
  if (Math.random() < 0.42) {
    const candidate = pick(Object.keys(POTION_LIBRARY));
    if (gainPotion(candidate)) potion = candidate;
  }
  const choices = G.run.relics.includes('cartographers-key') ? 4 : 3;
  G.reward = {
    title: combat.roomType === 'elite' ? '💀 Elite Felled' : '⚔ Victory',
    flavour: combat.roomType === 'elite'
      ? 'The warden\'s hoard spills across the flagstones.'
      : 'Ash settles. The road climbs on.',
    gold, healed, potion,
    cards: randomRewardCards(choices),
    relicChoices: combat.roomType === 'elite'
      ? shuffle(Object.keys(RELIC_LIBRARY).filter((id) => !G.run.relics.includes(id))).slice(0, 2)
      : [],
  };
  G.combat = null;
  G.screen = 'reward';
  sfx.coin();
  render();
}

function combatLost() {
  G.stats.kills += G.combat.enemies.filter((e) => e.dead).length;
  G.screen = 'defeat';
  sfx.defeat();
  render();
}

function afterCombatCheck() {
  if (!G.combat || !G.combat.over) return false;
  if (G.combat.over === 'won') setTimeout(combatWon, 750);
  else setTimeout(combatLost, 750);
  return true;
}

function clickCard(handIdx) {
  if (G.busy || !G.combat || G.combat.over) return;
  const card = G.combat.hand[handIdx];
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > G.combat.energy) { toast('Not enough Energy for ' + def.name + '.'); return; }
  const living = G.combat.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(card) && living.length > 1) {
    G.selected = G.selected === handIdx ? null : handIdx;
    sfx.select();
    render();
    return;
  }
  const targetIdx = G.combat.enemies.findIndex((e) => !e.dead);
  resolvePlay(handIdx, targetIdx);
}

function resolvePlay(handIdx, targetIdx) {
  const events = playCard(G.run, G.combat, handIdx, targetIdx);
  G.selected = null;
  render();
  showEvents(events);
  afterCombatCheck();
}

async function endTurn() {
  if (G.busy || !G.combat || G.combat.over) return;
  G.busy = true;
  G.selected = null;
  beginEnemyPhase(G.run, G.combat);
  await banner('Enemy Turn');
  render();
  for (const enemy of G.combat.enemies) {
    if (enemy.dead || G.combat.over) continue;
    await sleep(560);
    const events = enemyAct(G.run, G.combat, enemy);
    render();
    showEvents(events);
    if (afterCombatCheck()) { G.busy = false; return; }
  }
  finishEnemyPhase(G.run, G.combat);
  await sleep(320);
  const events = startPlayerTurn(G.run, G.combat);
  G.busy = false;
  if (afterCombatCheck()) { render(); return; }
  await banner('Your Turn');
  render();
  showEvents(events);
  sfx.turn();
}

function openDeckOverlay(title, cards, action = '', deckIdx = []) {
  G.overlay = true;
  G.overlayTitle = title;
  G.overlayCards = cards;
  G.overlayAction = action;
  G.overlayDeckIdx = deckIdx;
  render();
}

function sortedDeck() {
  return G.run.deck.map((card, i) => ({ card, i }))
    .sort((a, b) => CARD_LIBRARY[a.card.id].name.localeCompare(CARD_LIBRARY[b.card.id].name));
}

const actions = {
  begin() { ensureAudio(); startDrone(); newRun(); },
  room(arg) { ensureAudio(); enterNode(arg); },
  card(arg) { ensureAudio(); clickCard(Number(arg)); },
  target(arg) {
    if (G.selected === null || G.busy) return;
    resolvePlay(G.selected, Number(arg));
  },
  endturn() { ensureAudio(); endTurn(); },
  potion(arg) {
    if (G.screen !== 'combat' || G.busy) { toast('Potions are for combat.'); return; }
    const events = usePotion(G.run, G.combat, Number(arg));
    render(); showEvents(events); afterCombatCheck();
  },
  deck() {
    const sorted = sortedDeck();
    openDeckOverlay(`Your Deck — ${G.run.deck.length} cards`,
      sorted.map((s) => s.card), '', sorted.map((s) => s.i));
  },
  pile(arg) {
    const piles = { draw: ['Draw Pile (shuffled order hidden)', shuffle(G.combat.drawPile)],
      discard: ['Discard Pile', G.combat.discardPile],
      exhaust: ['Exhaust Pile', G.combat.exhaustPile] };
    const [title, cards] = piles[arg];
    openDeckOverlay(`${title} — ${cards.length} cards`, cards);
  },
  'close-overlay'() { G.overlay = null; render(); },
  'upgrade-card'(arg) {
    const deckIdx = G.overlayDeckIdx[Number(arg)];
    G.run.deck[deckIdx].up = true;
    G.overlay = null;
    sfx.power();
    toast(CARD_LIBRARY[G.run.deck[deckIdx].id].name + ' upgraded!');
    G.screen = 'map';
    render();
  },
  'remove-card'(arg) {
    const deckIdx = G.overlayDeckIdx[Number(arg)];
    const [gone] = G.run.deck.splice(deckIdx, 1);
    G.overlay = null;
    sfx.coin();
    toast(CARD_LIBRARY[gone.id].name + ' burned from your deck.');
    render();
  },
  'reward-card'(arg) {
    const card = G.reward.cards[Number(arg)];
    G.run.deck.push(card);
    G.reward.cards = [];
    sfx.power();
    toast(CARD_LIBRARY[card.id].name + ' added to your deck (' + G.run.deck.length + ' cards).');
    if (!G.reward.relicChoices.length) { G.screen = 'map'; }
    render();
  },
  'reward-relic'(arg) {
    const id = G.reward.relicChoices[Number(arg)];
    gainRelic(id);
    G.reward.relicChoices = [];
    sfx.power();
    toast(RELIC_LIBRARY[id].name + ' claimed!');
    if (!G.reward.cards.length) G.screen = 'map';
    render();
  },
  'reward-skip'() { G.screen = 'map'; render(); },
  leave() { G.screen = 'map'; render(); },
  'shop-card'(arg) {
    const item = G.shop.cards[Number(arg)];
    if (item.sold) return;
    if (G.run.gold < item.price) { toast('Not enough gold.'); return; }
    G.run.gold -= item.price;
    item.sold = true;
    G.run.deck.push(item.card);
    sfx.coin();
    toast(CARD_LIBRARY[item.card.id].name + ' added to your deck.');
    render();
  },
  'shop-relic'() {
    if (G.shop.relicSold || !G.shop.relic) return;
    if (G.run.gold < G.shop.relicPrice) { toast('Not enough gold.'); return; }
    G.run.gold -= G.shop.relicPrice;
    G.shop.relicSold = true;
    gainRelic(G.shop.relic);
    sfx.power(); render();
  },
  'shop-potion'() {
    if (G.shop.potionSold) return;
    if (G.run.gold < G.shop.potionPrice) { toast('Not enough gold.'); return; }
    if (!gainPotion(G.shop.potion)) { toast('Your potion belt is full.'); return; }
    G.run.gold -= G.shop.potionPrice;
    G.shop.potionSold = true;
    sfx.coin(); render();
  },
  'shop-remove'() {
    if (G.shop.removeSold) return;
    if (G.run.gold < G.shop.removePrice) { toast('Not enough gold.'); return; }
    G.run.gold -= G.shop.removePrice;
    G.shop.removeSold = true;
    const sorted = sortedDeck();
    openDeckOverlay('Choose a card to burn from your deck',
      sorted.map((s) => s.card), 'remove-card', sorted.map((s) => s.i));
  },
  'rest-heal'() {
    const healed = Math.min(Math.floor(G.run.maxHp * 0.3), G.run.maxHp - G.run.hp);
    G.run.hp += healed;
    sfx.heal();
    toast('You wake mended. +' + healed + ' HP.');
    G.screen = 'map'; render();
  },
  'rest-upgrade'() {
    const plain = G.run.deck.map((card, i) => ({ card, i })).filter((s) => !s.card.up);
    if (!plain.length) { toast('Every card is already upgraded.'); return; }
    openDeckOverlay('Choose a card to upgrade',
      plain.map((s) => s.card), 'upgrade-card', plain.map((s) => s.i));
  },
  'event-choice'(arg) {
    const choice = G.event.def.choices[Number(arg)];
    const give = { relic: () => { const id = randomRelic(); if (id) gainRelic(id); } };
    G.event.result = choice.apply(G.run, give);
    if (G.run.hp <= 0) { G.run.hp = 1; G.event.result += ' You crawl onward at 1 HP.'; }
    sfx.coin();
    render();
  },
  mute() { G.muted = toggleMute(); render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || !el.dataset.action) return;
  const action = actions[el.dataset.action];
  if (action) action(el.dataset.arg);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (G.overlay) actions['close-overlay']();
    else if (G.selected !== null) { G.selected = null; render(); }
    return;
  }
  if (G.screen === 'menu' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault(); actions.begin(); return;
  }
  if (event.key === 'm' || event.key === 'M') { actions.mute(); return; }
  if (!G.run) return;
  if (event.key === 'd' || event.key === 'D') {
    if (G.overlay) actions['close-overlay'](); else actions.deck();
    return;
  }
  if (G.screen !== 'combat' || G.overlay) return;
  if (/^[1-9]$/.test(event.key)) clickCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault(); endTurn();
  }
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1.6);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// Frozen screenshot scenes (?shot=cover|map|reward|boss) and a playtest hook.
const shot = new URLSearchParams(location.search).get('shot');
G.run = freshRun();
if (shot) setupShot(G, shot, { newRun, startCombat, render, gainRelic });
else render();

window.__sigil = { G, newRun, enterNode, startCombat, clickCard, endTurn, actions };
