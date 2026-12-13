// shots.js — frozen ?shot= scenes for the entry screenshots: a mid-elite
// combat, the branching map, an elite reward, and the boss fight. Each is
// a real state of the game's own engine, dressed to show its systems.

import { rollIntent } from './combat.js';

function enrichRun(G, helpers) {
  helpers.newRun(20261213);
  G.run.hp = 58; G.run.maxHp = 84; G.run.gold = 214;
  G.run.deck.push(
    { id: 'cinder-cyclone', up: false }, { id: 'venom-dart', up: true },
    { id: 'forges-blessing', up: false }, { id: 'aegis-of-dawn', up: false },
    { id: 'twin-fangs', up: true }, { id: 'ember-heart', up: false },
    { id: 'toxic-cloud', up: false }, { id: 'heavy-cleave', up: true });
  for (const id of ['ember-core', 'iron-bell', 'oracle-lens', 'gilded-compass'])
    helpers.gainRelic(id);
  G.run.potions = ['fire-flask', 'healing-draught', null];
  // Mark a believable road climbed so far.
  let node = G.map.nodes.find((n) => n.floor === 0);
  for (let f = 0; f < 6 && node; f++) {
    node.done = true;
    G.currentNodeId = node.id;
    node = G.map.byId[node.next[0]];
  }
  G.floorLabel = '7 / 16';
  G.stats = { floors: 7, kills: 11 };
}

function dressCombat(G, { hand, draw, discard, exhaust, energy, block, str, dex,
  turn, log, powers }) {
  const combat = G.combat;
  combat.hand = hand;
  combat.drawPile = G.run.deck.slice(0, draw);
  combat.discardPile = G.run.deck.slice(0, discard);
  combat.exhaustPile = G.run.deck.slice(0, exhaust);
  combat.energy = energy;
  combat.block = block;
  combat.str = str; combat.dex = dex;
  combat.turn = turn;
  combat.log = log;
  if (powers) Object.assign(combat.powers, powers);
}

export function setupShot(G, name, helpers) {
  enrichRun(G, helpers);
  if (name === 'map') {
    G.screen = 'map';
    helpers.render();
    return;
  }
  if (name === 'reward') {
    G.reward = {
      title: '💀 Elite Felled',
      flavour: 'The Ashen Warden\'s hoard spills across the flagstones.',
      gold: 78, healed: 6, potion: 'swift-tonic',
      cards: [{ id: 'phoenix-verdict', up: false },
        { id: 'heart-of-the-forge', up: false },
        { id: 'plague-bloom', up: true }],
      relicChoices: ['venom-vial', 'cartographers-key'],
    };
    G.screen = 'reward';
    helpers.render();
    return;
  }
  if (name === 'boss') {
    G.run.hp = 41; G.run.gold = 96;
    helpers.gainRelic('venom-vial');
    helpers.gainRelic('whetstone');
    G.floorLabel = '16 / 16';
    helpers.startCombat('boss', ['the-hollow-cartographer']);
    const boss = G.combat.enemies[0];
    boss.hp = 121; boss.str = 3; boss.poison = 9; boss.vuln = 2; boss.block = 12;
    boss.patternIdx = 2; rollIntent(boss);
    dressCombat(G, {
      hand: [{ id: 'starfall-barrage', up: false }, { id: 'eternal-aegis', up: false },
        { id: 'executioners-mark', up: true }, { id: 'kindle', up: true },
        { id: 'soul-rend', up: false }, { id: 'battle-breath', up: false }],
      draw: 8, discard: 9, exhaust: 2, energy: 4, block: 14, str: 5, dex: 2, turn: 6,
      powers: { strPerTurn: 2, thorns: 3 },
      log: ['<b>Turn 6</b> — 4 Energy, hand of 6.',
        'Poison eats <b>The Hollow Cartographer</b> for 10.',
        'Played <b>Plague Bloom+</b>.',
        '<b>The Hollow Cartographer</b> gathers strength.'],
    });
    helpers.render();
    return;
  }
  // cover: mid-elite combat, three foes, every system on screen
  helpers.startCombat('elite', ['cinder-wraith', 'ashen-warden', 'gloam-imp']);
  const [wraith, warden, imp] = G.combat.enemies;
  wraith.hp = 19; wraith.poison = 4; wraith.vuln = 2; wraith.patternIdx = 0; rollIntent(wraith);
  warden.hp = 64; warden.str = 3; warden.block = 10; warden.patternIdx = 2; rollIntent(warden);
  imp.hp = 24; imp.weak = 1; imp.patternIdx = 2; rollIntent(imp);
  dressCombat(G, {
    hand: [{ id: 'cinder-cyclone', up: false }, { id: 'ember-slash', up: true },
      { id: 'aegis-of-dawn', up: false }, { id: 'venom-dart', up: true },
      { id: 'forges-blessing', up: false }, { id: 'kindle', up: false }],
    draw: 9, discard: 6, exhaust: 1, energy: 3, block: 9, str: 3, dex: 1, turn: 3,
    powers: { thorns: 3 },
    log: ['<b>Turn 3</b> — 4 Energy, hand of 6.',
      'Played <b>Toxic Cloud</b>.',
      '<b>Ashen Warden</b> gathers strength.',
      'Poison eats <b>Cinder Wraith</b> for 5.'],
  });
  helpers.render();
}
