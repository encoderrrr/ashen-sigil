// combat.js — turn-based card combat: energy, draw/discard/exhaust piles,
// block, Strength/Dexterity, Vulnerable/Weak/Poison, enemy intents that
// telegraph the coming hit, powers, potions and relic hooks.

import { cardDef } from './cards.js';
import { ENEMY_LIBRARY, POTION_LIBRARY } from './enemies.js';

export function shuffle(list, rand = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createCombat(run, enemyIds, roomType) {
  const enemies = enemyIds.map((id, i) => {
    const def = ENEMY_LIBRARY[id];
    const hp = def.hp[0] + Math.floor(Math.random() * (def.hp[1] - def.hp[0] + 1));
    return { key: 'enemy' + i, id, name: def.name, kind: def.kind, hue: def.hue,
      boss: Boolean(def.boss), hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0,
      poison: run.relics.includes('venom-vial') ? 4 : 0,
      pattern: def.pattern, patternIdx: Math.floor(Math.random() * def.pattern.length),
      intent: null, dead: false, hitFlash: 0 };
  });
  const combat = { roomType, enemies, hand: [], drawPile: shuffle(run.deck),
    discardPile: [], exhaustPile: [], energy: 0,
    maxEnergy: 3 + (run.relics.includes('ember-core') ? 1 : 0),
    block: run.relics.includes('iron-bell') ? 8 : 0,
    str: run.relics.includes('whetstone') ? 2 : 0,
    dex: run.relics.includes('silk-sash') ? 2 : 0,
    vuln: 0, vulnFresh: false, weak: 0, poison: 0,
    powers: { strPerTurn: 0, blockPerTurn: 0, drawPerTurn: 0, energyPerTurn: 0, thorns: 0 },
    turn: 0, over: null, log: [] };
  for (const enemy of enemies) rollIntent(enemy);
  logLine(combat, roomType === 'boss' ? 'The Hollow Cartographer unfolds.'
    : 'The reliquary stirs. Choose your cards.');
  return combat;
}

export function logLine(combat, text) {
  combat.log.unshift(text);
  combat.log = combat.log.slice(0, 5);
}

export function rollIntent(enemy) {
  enemy.intent = enemy.pattern[enemy.patternIdx % enemy.pattern.length];
}

export function intentDamage(combat, enemy) {
  const intent = enemy.intent;
  if (!intent || intent.act !== 'attack') return 0;
  let dmg = intent.dmg + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return dmg;
}

export function drawCards(combat, count) {
  let drawn = 0;
  while (drawn < count && combat.hand.length < 10) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = shuffle(combat.discardPile);
      combat.discardPile = [];
      logLine(combat, 'Discard pile shuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    drawn++;
  }
  return drawn;
}

export function startPlayerTurn(run, combat) {
  const events = [];
  combat.turn++;
  combat.block = 0;
  if (combat.poison > 0) {
    run.hp -= combat.poison;
    events.push({ kind: 'poison', who: 'hero', amount: combat.poison });
    logLine(combat, `Poison bites you for ${combat.poison}.`);
    combat.poison = Math.max(0, combat.poison - 1);
  }
  combat.energy = combat.maxEnergy + combat.powers.energyPerTurn;
  if (combat.powers.strPerTurn) combat.str += combat.powers.strPerTurn;
  if (combat.powers.blockPerTurn) combat.block += combat.powers.blockPerTurn;
  let draw = 5 + combat.powers.drawPerTurn;
  if (combat.turn === 1 && run.relics.includes('oracle-lens')) draw += 2;
  drawCards(combat, draw);
  logLine(combat, `<b>Turn ${combat.turn}</b> — ${combat.energy} Energy, hand of ${combat.hand.length}.`);
  checkCombatEnd(run, combat, events);
  return events;
}

function damageEnemy(run, combat, enemy, raw, events, pierce = false) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dmg -= absorbed;
    if (absorbed) events.push({ kind: 'blocked', who: enemy.key, amount: absorbed });
  }
  enemy.hp -= dmg;
  enemy.hitFlash = Date.now();
  events.push({ kind: 'dmg', who: enemy.key, amount: dmg });
  if (enemy.hp <= 0) {
    enemy.hp = 0; enemy.dead = true;
    events.push({ kind: 'die', who: enemy.key, amount: 0 });
    logLine(combat, `<b>${enemy.name}</b> crumbles to ash.`);
  }
  return dmg;
}

function damageHero(run, combat, raw, events) {
  let dmg = raw;
  if (combat.block > 0) {
    const absorbed = Math.min(combat.block, dmg);
    combat.block -= absorbed; dmg -= absorbed;
    if (absorbed) events.push({ kind: 'blocked', who: 'hero', amount: absorbed });
  }
  if (dmg > 0) {
    run.hp -= dmg;
    events.push({ kind: 'hurt', who: 'hero', amount: dmg });
  }
  return dmg;
}

function attackValue(combat, base, target) {
  let dmg = base + combat.str;
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (target && target.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function playCard(run, combat, handIdx, targetIdx) {
  const card = combat.hand[handIdx];
  if (!card || combat.over) return null;
  const def = cardDef(card);
  if (def.cost > combat.energy) return null;
  const fx = def.fx;
  const target = combat.enemies[targetIdx] && !combat.enemies[targetIdx].dead
    ? combat.enemies[targetIdx] : combat.enemies.find((e) => !e.dead);
  const events = [{ kind: 'card', who: 'hero', amount: 0 }];
  combat.energy -= def.cost;
  combat.hand.splice(handIdx, 1);
  if (fx.dmg && target) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && !target.dead; h++)
      damageEnemy(run, combat, target, attackValue(combat, fx.dmg, target), events);
  }
  if (fx.dmgAll) for (const enemy of combat.enemies)
    if (!enemy.dead) damageEnemy(run, combat, enemy, attackValue(combat, fx.dmgAll, enemy), events);
  if (fx.block) {
    combat.block += fx.block + combat.dex;
    events.push({ kind: 'block', who: 'hero', amount: fx.block + combat.dex });
  }
  if (fx.draw) drawCards(combat, fx.draw);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.str) combat.str += fx.str;
  if (fx.dex) combat.dex += fx.dex;
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    events.push({ kind: 'heal', who: 'hero', amount: fx.heal });
  }
  if (target && fx.poison) { target.poison += fx.poison;
    events.push({ kind: 'poison', who: target.key, amount: fx.poison }); }
  if (fx.poisonAll) for (const e of combat.enemies) if (!e.dead) e.poison += fx.poisonAll;
  if (target && fx.vuln) target.vuln += fx.vuln;
  if (fx.vulnAll) for (const e of combat.enemies) if (!e.dead) e.vuln += fx.vulnAll;
  if (target && fx.weak) target.weak += fx.weak;
  if (fx.weakAll) for (const e of combat.enemies) if (!e.dead) e.weak += fx.weakAll;
  for (const key of ['strPerTurn', 'blockPerTurn', 'drawPerTurn', 'energyPerTurn', 'thorns'])
    if (fx[key]) { combat.powers[key] += fx[key];
      events.push({ kind: 'power', who: 'hero', amount: fx[key] }); }
  if (def.type === 'power' || fx.exhaustSelf) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  logLine(combat, `Played <b>${def.name}${card.up ? '+' : ''}</b>.`);
  checkCombatEnd(run, combat, events);
  return events;
}

export function usePotion(run, combat, slot) {
  const id = run.potions[slot];
  if (!id || !combat || combat.over) return null;
  const events = [];
  const living = combat.enemies.filter((e) => !e.dead);
  if (id === 'healing-draught') {
    run.hp = Math.min(run.maxHp, run.hp + 20);
    events.push({ kind: 'heal', who: 'hero', amount: 20 });
  } else if (id === 'might-elixir') combat.str += 3;
  else if (id === 'stone-skin') { combat.block += 14;
    events.push({ kind: 'block', who: 'hero', amount: 14 }); }
  else if (id === 'fire-flask' && living.length)
    damageEnemy(run, combat, living[Math.floor(Math.random() * living.length)], 18, events);
  else if (id === 'swift-tonic') { combat.energy += 2; drawCards(combat, 2); }
  run.potions[slot] = null;
  logLine(combat, `Drank <b>${POTION_LIBRARY[id].name}</b>.`);
  checkCombatEnd(run, combat, events);
  return events;
}

// The enemy phase, one foe at a time so the player can watch intents land.
export function beginEnemyPhase(run, combat) {
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.weak > 0) combat.weak--;
  logLine(combat, '<b>Enemy turn</b> — intents come due.');
}

export function enemyAct(run, combat, enemy) {
  const events = [];
  if (enemy.dead || combat.over) return events;
  enemy.block = 0;
  if (enemy.poison > 0) {
    damageEnemy(run, combat, enemy, enemy.poison, events, true);
    logLine(combat, `Poison eats <b>${enemy.name}</b> for ${enemy.poison}.`);
    enemy.poison = Math.max(0, enemy.poison - 1);
    if (enemy.dead) { checkCombatEnd(run, combat, events); return events; }
  }
  const intent = enemy.intent;
  if (intent.act === 'attack') {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dealt = damageHero(run, combat, intentDamage(combat, enemy), events);
      if (dealt > 0 && combat.powers.thorns > 0)
        damageEnemy(run, combat, enemy, combat.powers.thorns, events);
      if (run.hp <= 0 || enemy.dead) break;
    }
    if (intent.vuln) { combat.vuln += intent.vuln; combat.vulnFresh = true; }
    if (intent.poison) combat.poison += intent.poison;
    logLine(combat, `<b>${enemy.name}</b> strikes.`);
  } else if (intent.act === 'defend') {
    enemy.block += intent.block;
    events.push({ kind: 'block', who: enemy.key, amount: intent.block });
    logLine(combat, `<b>${enemy.name}</b> raises its guard.`);
  } else if (intent.act === 'buff') {
    enemy.str += intent.str;
    events.push({ kind: 'power', who: enemy.key, amount: intent.str });
    logLine(combat, `<b>${enemy.name}</b> gathers strength.`);
  } else if (intent.act === 'debuff') {
    if (intent.weak) combat.weak += intent.weak;
    if (intent.vuln) { combat.vuln += intent.vuln; combat.vulnFresh = true; }
    events.push({ kind: 'debuff', who: 'hero', amount: 0 });
    logLine(combat, `<b>${enemy.name}</b> hexes you.`);
  }
  enemy.patternIdx++;
  rollIntent(enemy);
  checkCombatEnd(run, combat, events);
  return events;
}

export function finishEnemyPhase(run, combat) {
  for (const enemy of combat.enemies) {
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
  }
  if (combat.vuln > 0) {
    if (combat.vulnFresh) combat.vulnFresh = false;
    else combat.vuln--;
  }
}

export function checkCombatEnd(run, combat, events = []) {
  if (combat.over) return combat.over;
  if (run.hp <= 0) {
    const feather = run.relics.indexOf('phoenix-feather');
    if (feather >= 0) {
      run.relics.splice(feather, 1);
      run.hp = Math.ceil(run.maxHp * 0.3);
      events.push({ kind: 'heal', who: 'hero', amount: run.hp });
      logLine(combat, 'The <b>Phoenix Feather</b> burns — you rise again!');
      return null;
    }
    run.hp = 0;
    combat.over = 'lost';
    return 'lost';
  }
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = 'won';
    return 'won';
  }
  return null;
}
