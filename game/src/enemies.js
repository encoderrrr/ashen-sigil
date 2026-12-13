// enemies.js — foes of the reliquary, their intent patterns, plus the
// relic, potion and event libraries the run can discover.

export const ENEMY_LIBRARY = {
  'gloam-imp': { name: 'Gloam Imp', hp: [24, 30], kind: 'imp', hue: '#8a5ce0',
    pattern: [{ act: 'attack', dmg: 6 }, { act: 'attack', dmg: 8 },
      { act: 'debuff', weak: 1 }, { act: 'attack', dmg: 5, hits: 2 }] },
  'thornback': { name: 'Thornback', hp: [34, 42], kind: 'beast', hue: '#6ec95c',
    pattern: [{ act: 'defend', block: 8 }, { act: 'attack', dmg: 9 },
      { act: 'attack', dmg: 11 }, { act: 'defend', block: 10 }] },
  'cinder-wraith': { name: 'Cinder Wraith', hp: [28, 36], kind: 'wraith', hue: '#f08a3c',
    pattern: [{ act: 'attack', dmg: 7, vuln: 1 }, { act: 'attack', dmg: 10 },
      { act: 'buff', str: 2 }, { act: 'attack', dmg: 6, hits: 2 }] },
  'mire-hag': { name: 'Mire Hag', hp: [40, 48], kind: 'hag', hue: '#5cc98a',
    pattern: [{ act: 'debuff', weak: 2 }, { act: 'attack', dmg: 8, poison: 2 },
      { act: 'attack', dmg: 12 }, { act: 'buff', str: 2 }] },
  'glass-golem': { name: 'Glass Golem', hp: [52, 62], kind: 'golem', hue: '#8ad6f0',
    pattern: [{ act: 'attack', dmg: 12 }, { act: 'defend', block: 14 },
      { act: 'attack', dmg: 8, hits: 2 }, { act: 'attack', dmg: 15 }] },
  'bell-knight': { name: 'Bell Knight', hp: [58, 68], kind: 'knight', hue: '#e0c35c',
    pattern: [{ act: 'attack', dmg: 10, vuln: 1 }, { act: 'defend', block: 12 },
      { act: 'attack', dmg: 7, hits: 3 }, { act: 'buff', str: 2 }] },
  'ashen-warden': { name: 'Ashen Warden', hp: [86, 96], kind: 'warden', hue: '#f0604e', elite: true,
    pattern: [{ act: 'attack', dmg: 13 }, { act: 'buff', str: 3 },
      { act: 'attack', dmg: 8, hits: 2 }, { act: 'defend', block: 16 }] },
  'the-hollow-cartographer': { name: 'The Hollow Cartographer', hp: [168, 168],
    kind: 'boss', hue: '#c95ce0', boss: true,
    pattern: [{ act: 'attack', dmg: 14, vuln: 1 }, { act: 'debuff', weak: 2 },
      { act: 'attack', dmg: 9, hits: 3 }, { act: 'buff', str: 3 },
      { act: 'attack', dmg: 20 }, { act: 'defend', block: 20 }] },
};

export const ENCOUNTERS = {
  early: [['gloam-imp'], ['thornback'], ['gloam-imp', 'gloam-imp'],
    ['cinder-wraith'], ['thornback', 'gloam-imp']],
  mid: [['mire-hag'], ['cinder-wraith', 'gloam-imp'], ['glass-golem'],
    ['thornback', 'cinder-wraith'], ['mire-hag', 'gloam-imp']],
  late: [['bell-knight'], ['glass-golem', 'cinder-wraith'], ['mire-hag', 'thornback'],
    ['bell-knight', 'gloam-imp'], ['glass-golem', 'mire-hag']],
  elite: [['ashen-warden'], ['bell-knight', 'cinder-wraith'], ['glass-golem', 'mire-hag']],
  boss: [['the-hollow-cartographer']],
};

export const RELIC_LIBRARY = {
  'ember-core': { name: 'Ember Core', glyph: '🔶', desc: 'Gain 1 extra Energy each turn.' },
  'iron-bell': { name: 'Iron Bell', glyph: '🔔', desc: 'Start each combat with 8 Block.' },
  'pilgrims-flask': { name: "Pilgrim's Flask", glyph: '🍶', desc: 'Heal 6 HP after each combat.' },
  'gilded-compass': { name: 'Gilded Compass', glyph: '🧭', desc: 'Gain 40% more gold from fights.' },
  'whetstone': { name: 'Whetstone', glyph: '🗡', desc: 'Start each combat with 2 Strength.' },
  'silk-sash': { name: 'Silk Sash', glyph: '🎀', desc: 'Start each combat with 2 Dexterity.' },
  'oracle-lens': { name: 'Oracle Lens', glyph: '🔍', desc: 'Draw 2 extra cards on turn 1.' },
  'blood-ruby': { name: 'Blood Ruby', glyph: '♦', desc: 'Raise max HP by 12 and heal 12.' },
  'venom-vial': { name: 'Venom Vial', glyph: '🧪', desc: 'Enemies start combat with 4 Poison.' },
  'miser-purse': { name: "Miser's Purse", glyph: '👛', desc: 'Gain 150 gold now.' },
  'phoenix-feather': { name: 'Phoenix Feather', glyph: '🪶', desc: 'Once per run, revive at 30% HP instead of dying.' },
  'cartographers-key': { name: "Cartographer's Key", glyph: '🗝', desc: 'Card rewards offer 4 choices instead of 3.' },
};

export const POTION_LIBRARY = {
  'healing-draught': { name: 'Healing Draught', glyph: '🧴', desc: 'Heal 20 HP.' },
  'might-elixir': { name: 'Might Elixir', glyph: '💪', desc: 'Gain 3 Strength this combat.' },
  'stone-skin': { name: 'Stone Skin', glyph: '🪨', desc: 'Gain 14 Block.' },
  'fire-flask': { name: 'Fire Flask', glyph: '🍾', desc: 'Deal 18 damage to a random enemy.' },
  'swift-tonic': { name: 'Swift Tonic', glyph: '⚡', desc: 'Gain 2 Energy and draw 2 cards.' },
};

export const EVENT_LIBRARY = [
  { id: 'shrine', title: 'The Drowned Shrine', glyph: '⛩',
    text: 'A shrine kneels in black water. Coins glint beneath the surface, and something beneath them glints back.',
    choices: [
      { label: 'Offer 40 gold', small: 'Heal 18 HP', can: (r) => r.gold >= 40,
        apply: (r) => { r.gold -= 40; r.hp = Math.min(r.maxHp, r.hp + 18); return 'Warmth floods your limbs. (+18 HP)'; } },
      { label: 'Reach into the water', small: 'Gain a relic, lose 9 HP', can: () => true,
        apply: (r, give) => { r.hp -= 9; give.relic(); return 'Cold fingers close around your wrist — then let go. (-9 HP, +relic)'; } },
      { label: 'Walk away', small: 'Nothing happens', can: () => true,
        apply: () => 'The water settles. The glinting stops.' },
    ] },
  { id: 'cartographer', title: 'The Lost Cartographer', glyph: '🗺',
    text: '"My map ends where yours begins," croaks a figure of folded parchment. "Trade me a memory of the road."',
    choices: [
      { label: 'Trade a card away', small: 'Remove a random card, gain 90 gold', can: (r) => r.deck.length > 5,
        apply: (r) => { const i = Math.floor(Math.random() * r.deck.length);
          const [gone] = r.deck.splice(i, 1); r.gold += 90;
          return `The parchment figure folds your ${gone.id.replace(/-/g, ' ')} into itself. (+90 gold)`; } },
      { label: 'Buy a sketch of the deep', small: 'Pay 60 gold, upgrade a random card', can: (r) => r.gold >= 60,
        apply: (r) => { r.gold -= 60; const plain = r.deck.filter((c) => !c.up);
          if (plain.length) plain[Math.floor(Math.random() * plain.length)].up = true;
          return 'The sketch shows your own hands, surer than before. (card upgraded)'; } },
      { label: 'Refuse the trade', small: 'Nothing happens', can: () => true,
        apply: () => '"Then the road keeps you," it sighs, and folds away.' },
    ] },
  { id: 'forge', title: 'The Sleeping Forge', glyph: '⚒',
    text: 'Embers breathe in a forge no smith has tended for a century. The anvil is warm. The hammer is waiting.',
    choices: [
      { label: 'Reforge a card', small: 'Upgrade 2 random cards', can: () => true,
        apply: (r) => { const plain = r.deck.filter((c) => !c.up);
          for (let n = 0; n < 2 && plain.length; n++)
            plain.splice(Math.floor(Math.random() * plain.length), 1)[0].up = true;
          return 'Sparks write new names along the edges. (2 cards upgraded)'; } },
      { label: 'Melt down the slag', small: 'Gain 110 gold', can: () => true,
        apply: (r) => { r.gold += 110; return 'The slag runs gold. (+110 gold)'; } },
      { label: 'Rest by the embers', small: 'Heal 12 HP', can: () => true,
        apply: (r) => { r.hp = Math.min(r.maxHp, r.hp + 12); return 'You dream of a door with your name on it. (+12 HP)'; } },
    ] },
];
