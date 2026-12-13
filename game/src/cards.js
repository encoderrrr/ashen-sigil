// cards.js — the Ashen Sigil card library: every card the deck can hold,
// its cost, rarity, art and effect numbers. Upgrades override numbers.

export const CARD_LIBRARY = {
  // ---- starter deck ----
  'ember-slash': { name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'starter',
    glyph: '⚔', art: ['#7a2a12', '#e07a2e'], fx: { dmg: 6 }, up: { dmg: 9 },
    desc: 'Deal <b>{dmg}</b> damage.' },
  'ashen-ward': { name: 'Ashen Ward', cost: 1, type: 'skill', rarity: 'starter',
    glyph: '🛡', art: ['#274b5e', '#6fb7c9'], fx: { block: 5 }, up: { block: 8 },
    desc: 'Gain <b>{block}</b> Block.' },
  'kindle': { name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter',
    glyph: '✦', art: ['#5e3a12', '#f0b35c'], fx: { draw: 2 }, up: { draw: 3 },
    desc: 'Draw <b>{draw}</b> cards.' },

  // ---- common attacks ----
  'twin-fangs': { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common',
    glyph: '🦷', art: ['#4a2436', '#c25a7a'], fx: { dmg: 4, hits: 2 }, up: { dmg: 5 },
    desc: 'Deal <b>{dmg}</b> damage <b>{hits}</b> times.' },
  'sweeping-arc': { name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'common',
    glyph: '🌙', art: ['#2c2a5e', '#7a7ae0'], fx: { dmgAll: 7 }, up: { dmgAll: 10 },
    desc: 'Deal <b>{dmgAll}</b> damage to ALL enemies.' },
  'heavy-cleave': { name: 'Heavy Cleave', cost: 2, type: 'attack', rarity: 'common',
    glyph: '🪓', art: ['#4a3412', '#c98a3e'], fx: { dmg: 14 }, up: { dmg: 19 },
    desc: 'Deal <b>{dmg}</b> damage.' },
  'venom-dart': { name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common',
    glyph: '☠', art: ['#2a4a1e', '#7ab648'], fx: { dmg: 3, poison: 3 }, up: { dmg: 4, poison: 5 },
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{poison}</b> Poison.' },
  'pommel-rush': { name: 'Pommel Rush', cost: 1, type: 'attack', rarity: 'common',
    glyph: '💥', art: ['#5e2a12', '#e08a4e'], fx: { dmg: 7, draw: 1 }, up: { dmg: 9, draw: 2 },
    desc: 'Deal <b>{dmg}</b> damage. Draw <b>{draw}</b> card.' },
  'guard-breaker': { name: 'Guard Breaker', cost: 1, type: 'attack', rarity: 'common',
    glyph: '🔨', art: ['#3a3a4a', '#9a9ab8'], fx: { dmg: 8, vuln: 1 }, up: { dmg: 10, vuln: 2 },
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{vuln}</b> Vulnerable.' },
  'quick-jab': { name: 'Quick Jab', cost: 0, type: 'attack', rarity: 'common',
    glyph: '👊', art: ['#5e4a12', '#e0c35c'], fx: { dmg: 4 }, up: { dmg: 6 },
    desc: 'Deal <b>{dmg}</b> damage.' },

  // ---- common skills ----
  'iron-stance': { name: 'Iron Stance', cost: 1, type: 'skill', rarity: 'common',
    glyph: '🧱', art: ['#33334a', '#7a8ab8'], fx: { block: 8 }, up: { block: 11 },
    desc: 'Gain <b>{block}</b> Block.' },
  'sapping-hex': { name: 'Sapping Hex', cost: 1, type: 'skill', rarity: 'common',
    glyph: '🕸', art: ['#2a1e4a', '#8a6fd0'], fx: { weak: 2 }, up: { weak: 3 },
    desc: 'Apply <b>{weak}</b> Weak.' },
  'expose': { name: 'Expose', cost: 1, type: 'skill', rarity: 'common',
    glyph: '🎯', art: ['#5e1e2a', '#e05a6e'], fx: { vuln: 2 }, up: { vuln: 3 },
    desc: 'Apply <b>{vuln}</b> Vulnerable.' },
  'battle-breath': { name: 'Battle Breath', cost: 0, type: 'skill', rarity: 'common',
    glyph: '🌬', art: ['#1e4a4a', '#5cc9b8'], fx: { energy: 1, exhaustSelf: 1 },
    up: { energy: 2 }, desc: 'Gain <b>{energy}</b> Energy. Exhaust.' },
  'second-wind': { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common',
    glyph: '🍃', art: ['#1e4a2a', '#6ec97a'], fx: { block: 5, draw: 1 }, up: { block: 7, draw: 2 },
    desc: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.' },
  'toxic-cloud': { name: 'Toxic Cloud', cost: 1, type: 'skill', rarity: 'common',
    glyph: '☁', art: ['#2a4a1e', '#9ad65c'], fx: { poisonAll: 3 }, up: { poisonAll: 5 },
    desc: 'Apply <b>{poisonAll}</b> Poison to ALL enemies.' },

  // ---- uncommon ----
  'cinder-cyclone': { name: 'Cinder Cyclone', cost: 2, type: 'attack', rarity: 'uncommon',
    glyph: '🌀', art: ['#6e2a0e', '#f08a3c'], fx: { dmgAll: 9, vulnAll: 1 },
    up: { dmgAll: 12 }, desc: 'Deal <b>{dmgAll}</b> damage to ALL enemies. Apply <b>{vulnAll}</b> Vulnerable to ALL.' },
  'flurry-of-coals': { name: 'Flurry of Coals', cost: 2, type: 'attack', rarity: 'uncommon',
    glyph: '🔥', art: ['#6e1e0e', '#f06a2e'], fx: { dmg: 3, hits: 4 }, up: { dmg: 4 },
    desc: 'Deal <b>{dmg}</b> damage <b>{hits}</b> times.' },
  'soul-rend': { name: 'Soul Rend', cost: 2, type: 'attack', rarity: 'uncommon',
    glyph: '👻', art: ['#241a4a', '#7a6ae0'], fx: { dmg: 10, weak: 2, vuln: 1 },
    up: { dmg: 13, weak: 3 }, desc: 'Deal <b>{dmg}</b> damage. Apply <b>{weak}</b> Weak and <b>{vuln}</b> Vulnerable.' },
  'aegis-of-dawn': { name: 'Aegis of Dawn', cost: 2, type: 'skill', rarity: 'uncommon',
    glyph: '🌅', art: ['#6e4a12', '#f0c35c'], fx: { block: 14 }, up: { block: 18 },
    desc: 'Gain <b>{block}</b> Block.' },
  'forges-blessing': { name: "Forge's Blessing", cost: 1, type: 'skill', rarity: 'uncommon',
    glyph: '⚒', art: ['#4a2a12', '#e09a4e'], fx: { str: 2 }, up: { str: 3 },
    desc: 'Gain <b>{str}</b> Strength.' },
  'feather-step': { name: 'Feather Step', cost: 1, type: 'skill', rarity: 'uncommon',
    glyph: '🪶', art: ['#1e3a5e', '#6ea8e0'], fx: { dex: 2 }, up: { dex: 3 },
    desc: 'Gain <b>{dex}</b> Dexterity.' },
  'deep-draught': { name: 'Deep Draught', cost: 1, type: 'skill', rarity: 'uncommon',
    glyph: '🍵', art: ['#1e4a3a', '#5cc98a'], fx: { heal: 6, exhaustSelf: 1 }, up: { heal: 10 },
    desc: 'Heal <b>{heal}</b> HP. Exhaust.' },
  'tacticians-eye': { name: "Tactician's Eye", cost: 1, type: 'skill', rarity: 'uncommon',
    glyph: '👁', art: ['#3a1e5e', '#a87ae0'], fx: { draw: 3 }, up: { draw: 4 },
    desc: 'Draw <b>{draw}</b> cards.' },
  'ember-heart': { name: 'Ember Heart', cost: 2, type: 'power', rarity: 'uncommon',
    glyph: '❤', art: ['#6e1226', '#f04e6e'], fx: { strPerTurn: 1 }, up: { cost: 1 },
    desc: 'At the start of your turn, gain <b>{strPerTurn}</b> Strength.' },
  'thornmantle': { name: 'Thornmantle', cost: 1, type: 'power', rarity: 'uncommon',
    glyph: '🌵', art: ['#1e4a1e', '#6ec95c'], fx: { thorns: 3 }, up: { thorns: 5 },
    desc: 'Whenever an enemy hits you, it takes <b>{thorns}</b> damage.' },
  'wardens-vigil': { name: "Warden's Vigil", cost: 2, type: 'power', rarity: 'uncommon',
    glyph: '🕯', art: ['#4a3a12', '#e0c35c'], fx: { blockPerTurn: 4 }, up: { blockPerTurn: 6 },
    desc: 'At the start of your turn, gain <b>{blockPerTurn}</b> Block.' },

  // ---- rare ----
  'phoenix-verdict': { name: 'Phoenix Verdict', cost: 3, type: 'attack', rarity: 'rare',
    glyph: '🦅', art: ['#7a1e0e', '#ffb35c'], fx: { dmg: 26, exhaustSelf: 1 }, up: { dmg: 34 },
    desc: 'Deal <b>{dmg}</b> damage. Exhaust.' },
  'starfall-barrage': { name: 'Starfall Barrage', cost: 2, type: 'attack', rarity: 'rare',
    glyph: '☄', art: ['#1e1e5e', '#8a8af0'], fx: { dmgAll: 14 }, up: { dmgAll: 19 },
    desc: 'Deal <b>{dmgAll}</b> damage to ALL enemies.' },
  'executioners-mark': { name: "Executioner's Mark", cost: 1, type: 'attack', rarity: 'rare',
    glyph: '✚', art: ['#4a0e1e', '#e03e5c'], fx: { dmg: 9, vuln: 3 }, up: { dmg: 12, vuln: 4 },
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{vuln}</b> Vulnerable.' },
  'eternal-aegis': { name: 'Eternal Aegis', cost: 3, type: 'skill', rarity: 'rare',
    glyph: '✨', art: ['#5e4a12', '#ffe39a'], fx: { block: 22, draw: 2 }, up: { block: 28 },
    desc: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> cards.' },
  'heart-of-the-forge': { name: 'Heart of the Forge', cost: 3, type: 'power', rarity: 'rare',
    glyph: '🌋', art: ['#5e1408', '#f07a2e'], fx: { strPerTurn: 2, energyPerTurn: 1 },
    up: { cost: 2 }, desc: 'At the start of your turn, gain <b>{strPerTurn}</b> Strength and <b>{energyPerTurn}</b> Energy.' },
  'oracle-of-ashes': { name: 'Oracle of Ashes', cost: 2, type: 'power', rarity: 'rare',
    glyph: '🔮', art: ['#2a1450', '#b88af0'], fx: { drawPerTurn: 2 }, up: { drawPerTurn: 3 },
    desc: 'At the start of your turn, draw <b>{drawPerTurn}</b> extra cards.' },
  'plague-bloom': { name: 'Plague Bloom', cost: 2, type: 'skill', rarity: 'rare',
    glyph: '🌺', art: ['#3a4a12', '#b8e05c'], fx: { poisonAll: 7, weakAll: 2 },
    up: { poisonAll: 10 }, desc: 'Apply <b>{poisonAll}</b> Poison and <b>{weakAll}</b> Weak to ALL enemies.' },
};

export const REWARD_POOL = Object.keys(CARD_LIBRARY)
  .filter((id) => CARD_LIBRARY[id].rarity !== 'starter');

export function starterDeck() {
  return ['ember-slash', 'ember-slash', 'ember-slash', 'ember-slash', 'ember-slash',
    'ashen-ward', 'ashen-ward', 'ashen-ward', 'ashen-ward', 'kindle']
    .map((id) => ({ id, up: false }));
}

export function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.up || !base.up) return base;
  const fx = { ...base.fx };
  let cost = base.cost;
  for (const [k, v] of Object.entries(base.up)) {
    if (k === 'cost') cost = v; else fx[k] = v;
  }
  return { ...base, cost, fx };
}

export function cardText(card) {
  const def = cardDef(card);
  return def.desc.replace(/\{(\w+)\}/g, (_, k) => String(def.fx[k] ?? ''));
}

export function cardNeedsTarget(card) {
  const fx = cardDef(card).fx;
  return Boolean(fx.dmg || fx.poison || fx.weak || fx.vuln);
}
