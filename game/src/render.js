// render.js — every screen of Ashen Sigil as HTML: menu, branching map,
// combat arena with intent badges and the fanned hand, rewards, merchant,
// rest site, mysteries, deck view and the run's end. Art is inline SVG.

import { CARD_LIBRARY, cardDef, cardText } from './cards.js';
import { RELIC_LIBRARY, POTION_LIBRARY } from './enemies.js';
import { ROOM_ICONS, ROOM_NAMES, reachableFrom } from './mapgen.js';
import { intentDamage } from './combat.js';

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

export function cardHTML(card, opts = {}) {
  const def = cardDef(card);
  const style = opts.style ? ` style="${opts.style}"` : '';
  const cls = ['card', def.type, def.rarity, opts.cls || ''].join(' ');
  const gem = def.rarity === 'rare' ? '◆' : def.rarity === 'uncommon' ? '◇' : '';
  const key = opts.keyHint ? `<div class="keyhint">[${opts.keyHint}]</div>` : '';
  return `<div class="${cls}"${style} data-action="${opts.action || ''}" data-arg="${opts.arg ?? ''}"
    title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    <div class="raritygem" style="color:${def.rarity === 'rare' ? '#c9a24d' : '#5d8fb8'}">${gem}</div>
    <div class="cname">${esc(def.name)}${card.up ? '+' : ''}</div>
    <div class="cart" style="background:radial-gradient(circle at 50% 78%, ${def.art[1]}, ${def.art[0]} 72%)">${def.glyph}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${cardText(card)}</div>${key}</div>`;
}

function statusChips(fighter, isHero, combat) {
  const chips = [];
  const add = (cls, text) => chips.push(`<span class="status ${cls}">${text}</span>`);
  if (fighter.str) add('good', `💪 Strength ${fighter.str}`);
  if (isHero && combat.dex) add('good', `🪶 Dexterity ${combat.dex}`);
  if (fighter.vuln) add('bad', `💔 Vulnerable ${fighter.vuln}`);
  if (fighter.weak) add('bad', `🌀 Weak ${fighter.weak}`);
  if (fighter.poison) add('poison', `☠ Poison ${fighter.poison}`);
  if (isHero) {
    const p = combat.powers;
    if (p.strPerTurn) add('power', `❤ +${p.strPerTurn} Str/turn`);
    if (p.blockPerTurn) add('power', `🕯 +${p.blockPerTurn} Block/turn`);
    if (p.drawPerTurn) add('power', `🔮 +${p.drawPerTurn} Draw/turn`);
    if (p.energyPerTurn) add('power', `🌋 +${p.energyPerTurn} Energy/turn`);
    if (p.thorns) add('power', `🌵 Thorns ${p.thorns}`);
  }
  return `<div class="statusrow">${chips.join('')}</div>`;
}

export function heroSVG(size = 190) {
  return `<svg class="art" width="${size}" height="${size}" viewBox="0 0 200 200">
    <defs><radialGradient id="heroglow" cx="50%" cy="42%">
      <stop offset="0%" stop-color="#ffb35c" stop-opacity=".55"/>
      <stop offset="100%" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs>
    <circle cx="100" cy="96" r="92" fill="url(#heroglow)"/>
    <path d="M100 26 C64 40 52 84 56 176 L144 176 C148 84 136 40 100 26Z" fill="#3a2058"/>
    <path d="M100 26 C64 40 52 84 56 176 L100 176Z" fill="#4c2c72"/>
    <ellipse cx="100" cy="72" rx="27" ry="31" fill="#1c0f30"/>
    <circle cx="90" cy="70" r="4.5" fill="#ffd98a"/><circle cx="110" cy="70" r="4.5" fill="#ffd98a"/>
    <path d="M70 118 L130 118 L124 176 L76 176Z" fill="#2a1745"/>
    <circle cx="100" cy="132" r="13" fill="none" stroke="#ffb35c" stroke-width="3"/>
    <path d="M100 122 L108 140 L92 140Z" fill="#ffb35c"/>
    <path d="M138 104 L176 58 L184 66 L150 118Z" fill="#d9e6f2"/>
    <rect x="132" y="112" width="20" height="7" rx="3" fill="#c9a24d" transform="rotate(-38 142 115)"/>
    <circle cx="52" cy="128" r="15" fill="#ff9a3c" opacity=".9"/>
    <rect x="42" y="108" width="20" height="34" rx="5" fill="none" stroke="#c9a24d" stroke-width="3"/>
  </svg>`;
}

export function enemySVG(enemy, size = 190) {
  const hue = enemy.hue;
  const eyes = (x1, x2, y, color = '#ffe9a8') =>
    `<circle cx="${x1}" cy="${y}" r="6" fill="${color}"/><circle cx="${x2}" cy="${y}" r="6" fill="${color}"/>`;
  const bodies = {
    imp: `<path d="M100 44 C58 44 44 92 50 150 L150 150 C156 92 142 44 100 44Z" fill="${hue}"/>
      <path d="M62 52 L38 16 L76 34Z" fill="${hue}"/><path d="M138 52 L162 16 L124 34Z" fill="${hue}"/>
      ${eyes(80, 120, 92)}<path d="M76 126 Q100 142 124 126 L116 140 L108 128 L100 142 L92 128 L84 140Z" fill="#fff"/>
      <path d="M48 118 L16 146 L40 152Z" fill="${hue}"/><path d="M152 118 L184 146 L160 152Z" fill="${hue}"/>`,
    beast: `<ellipse cx="100" cy="118" rx="72" ry="48" fill="${hue}"/>
      ${[58, 84, 110, 136].map((x) => `<path d="M${x} 84 L${x - 8} 34 L${x + 16} 78Z" fill="#2a4a1e"/>`).join('')}
      <circle cx="150" cy="106" r="30" fill="${hue}"/>${eyes(142, 162, 98, '#fff')}
      <path d="M146 128 L156 146 L164 126Z" fill="#fff"/><path d="M132 130 L140 146 L148 128Z" fill="#fff"/>
      <rect x="52" y="152" width="16" height="30" fill="#2a4a1e"/><rect x="118" y="152" width="16" height="30" fill="#2a4a1e"/>`,
    wraith: `<path d="M100 22 C60 34 48 84 56 138 L72 118 L86 142 L100 120 L114 142 L128 118 L144 138 C152 84 140 34 100 22Z" fill="${hue}" opacity=".92"/>
      <ellipse cx="100" cy="70" rx="26" ry="30" fill="#2c1408"/>${eyes(89, 111, 66, '#ffb35c')}
      <ellipse cx="100" cy="92" rx="9" ry="13" fill="#12060a"/>
      <path d="M56 104 L18 84 L44 128Z" fill="${hue}"/><path d="M144 104 L182 84 L156 128Z" fill="${hue}"/>`,
    hag: `<path d="M100 40 C62 52 54 104 60 176 L140 176 C146 104 138 52 100 40Z" fill="#24402e"/>
      <circle cx="100" cy="76" r="30" fill="#9ac98a"/><path d="M70 62 Q100 22 130 62 L122 46 Q100 34 78 46Z" fill="#3a5e2e"/>
      ${eyes(88, 112, 74, '#1c2c14')}<path d="M86 96 Q100 104 114 94" stroke="#24402e" stroke-width="4" fill="none"/>
      <path d="M60 120 L24 158 L44 166 L68 138Z" fill="#9ac98a"/><circle cx="30" cy="162" r="10" fill="${hue}"/>
      <path d="M140 120 L168 92 L178 100 L152 136Z" fill="#9ac98a"/>`,
    golem: `<path d="M58 60 L142 60 L156 176 L44 176Z" fill="${hue}" opacity=".85"/>
      <path d="M58 60 L100 30 L142 60Z" fill="#c9f0fb"/>${eyes(82, 118, 92, '#123a4a')}
      <path d="M44 84 L12 140 L34 150 L56 110Z" fill="${hue}"/><path d="M156 84 L188 140 L166 150 L144 110Z" fill="${hue}"/>
      <path d="M74 176 L84 120 L100 150 L116 116 L128 176Z" fill="#e8fbff" opacity=".65"/>`,
    knight: `<path d="M64 84 L136 84 L146 176 L54 176Z" fill="#5e5a6e"/>
      <path d="M72 84 L72 40 Q100 22 128 40 L128 84Z" fill="${hue}"/>
      <rect x="80" y="56" width="40" height="8" rx="4" fill="#1c1a26"/>
      <path d="M100 24 L100 4 L126 12 L100 20Z" fill="#c22e3e"/>
      <circle cx="100" cy="122" r="17" fill="none" stroke="${hue}" stroke-width="4"/>
      <path d="M140 96 L178 44 L186 52 L154 110Z" fill="#d9e6f2"/>
      <path d="M58 96 L30 120 L44 160 L64 140Z" fill="#8a8496"/>`,
    warden: `<path d="M100 30 C58 44 46 96 52 176 L148 176 C154 96 142 44 100 30Z" fill="#3a1420"/>
      <ellipse cx="100" cy="74" rx="28" ry="32" fill="#180810"/>${eyes(89, 111, 72, '#ff7a5c')}
      <path d="M64 44 L44 10 L80 30Z" fill="${hue}"/><path d="M136 44 L156 10 L120 30Z" fill="${hue}"/>
      <path d="M142 108 L182 52 L190 62 L156 124Z" fill="#f0d9c9"/>
      <circle cx="100" cy="134" r="15" fill="none" stroke="${hue}" stroke-width="4"/>
      <path d="M100 122 L110 146 L90 146Z" fill="${hue}"/>`,
    boss: `<path d="M100 16 C50 30 36 92 44 180 L156 180 C164 92 150 30 100 16Z" fill="#2a1238"/>
      <ellipse cx="100" cy="66" rx="34" ry="38" fill="#f0e2c9"/>
      <circle cx="86" cy="62" r="7" fill="#1c0f30"/><circle cx="114" cy="62" r="7" fill="#1c0f30"/>
      <path d="M82 92 Q100 82 118 92" stroke="#1c0f30" stroke-width="4" fill="none"/>
      <path d="M60 30 L34 2 L76 20Z" fill="${hue}"/><path d="M140 30 L166 2 L124 20Z" fill="${hue}"/>
      <path d="M52 118 Q100 96 148 118 L140 162 Q100 142 60 162Z" fill="#e8d9b8"/>
      <path d="M100 108 L100 152" stroke="#8a6a3e" stroke-width="3"/>
      <path d="M66 128 Q84 120 94 128 M106 128 Q118 120 134 128" stroke="#8a6a3e" stroke-width="2.5" fill="none"/>
      <circle cx="100" cy="104" r="9" fill="${hue}"/>`,
  };
  return `<svg class="art" width="${size}" height="${size}" viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="94" fill="${hue}" opacity=".14"/>${bodies[enemy.kind] || bodies.imp}</svg>`;
}

export function topBarHTML(G) {
  const run = G.run;
  const relics = run.relics.map((id) =>
    `<div class="relic" title="${esc(RELIC_LIBRARY[id].name)} — ${esc(RELIC_LIBRARY[id].desc)}">${RELIC_LIBRARY[id].glyph}</div>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion" data-action="potion" data-arg="${i}" title="${esc(POTION_LIBRARY[id].name)} — ${esc(POTION_LIBRARY[id].desc)}">${POTION_LIBRARY[id].glyph}</div>`
    : '<div class="potion empty">·</div>').join('');
  const hpPct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  return `<div class="topbar">
    <span class="brand">✦ Ashen Sigil</span>
    <span class="stat">❤ <b>${run.hp}</b>/${run.maxHp}
      <span class="hpbar"><span class="hpfill" style="display:block;width:${hpPct}%"></span></span></span>
    <span class="stat">🪙 <b>${run.gold}</b> gold</span>
    <span class="stat">🗺 Floor <b>${G.floorLabel}</b></span>
    <span class="relicrow">${relics}</span>
    <span class="spacer"></span>
    <span class="relicrow">${potions}</span>
    <button class="barbtn" data-action="deck">🂠 Deck (${run.deck.length})</button>
    <button class="barbtn" data-action="mute">${G.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

function backdrop() {
  return '<div class="arches"></div><div class="floor"></div>';
}

export function menuHTML(G) {
  return `${backdrop()}<div class="menu">
    <div class="sigil">✦</div>
    <h1 class="title">Ashen Sigil</h1>
    <div class="subtitle">A roguelike deckbuilder — climb the reliquary, forge your deck,<br>
      and face the Hollow Cartographer who mapped your grave.</div>
    <div class="howto">
      <div class="panel howcard"><b>🗺 Choose the road</b><br>Branching rooms:
        fights, elites, merchants, rest sites, mysteries and treasure — every
        road ends at the boss.</div>
      <div class="panel howcard"><b>🂠 Build the deck</b><br>Win cards, relics
        and potions. Thin the deck, upgrade the keepers, stack Poison,
        Vulnerable and Strength into plans.</div>
      <div class="panel howcard"><b>👁 Read the intent</b><br>Every enemy
        telegraphs its next move above its head. Block the big hit, punish
        the buff, end the turn when you mean it.</div>
    </div>
    <button class="btn" data-action="begin">Begin the climb</button>
    <div class="keys">Mouse: click cards &amp; enemies · Keys: 1–9 play card · E end turn · D deck · M mute</div>
  </div>`;
}

export function mapHTML(G) {
  const next = new Set(reachableFrom(G.map, G.currentNodeId));
  const edges = [];
  for (const node of G.map.nodes) for (const toId of node.next) {
    const to = G.map.byId[toId];
    const live = node.id === G.currentNodeId && next.has(toId)
      || (!G.currentNodeId && node.floor === 0);
    edges.push(`<line x1="${node.x}" y1="${node.y}" x2="${to.x}" y2="${to.y}"
      stroke="${live ? '#ffd98a' : 'rgba(180,150,220,.4)'}"
      stroke-width="${live ? 3.5 : 2}" stroke-dasharray="7 6"/>`);
  }
  const nodes = G.map.nodes.map((node) => {
    const cls = ['node', node.type, node.done ? 'done' : '',
      node.id === G.currentNodeId ? 'here' : '', next.has(node.id) ? 'next' : ''].join(' ');
    const label = node.type === 'boss' || next.has(node.id)
      ? `<span class="nlabel">${ROOM_NAMES[node.type]}</span>` : '';
    return `<div class="${cls}" style="left:${node.x}px;top:${node.y}px"
      data-action="${next.has(node.id) ? 'room' : ''}" data-arg="${node.id}"
      title="${ROOM_NAMES[node.type]} — floor ${node.floor + 1}">${ROOM_ICONS[node.type]}${label}</div>`;
  }).join('');
  return `${backdrop()}<div class="mapwrap">
    <svg width="1280" height="668" style="position:absolute;inset:0">${edges.join('')}</svg>
    ${nodes}
    <div class="maphead"><div class="big">The Ashen Reliquary</div>
      <div class="small">${G.currentNodeId
        ? 'The road forks. Glowing rooms are within reach — choose one.'
        : 'Every road ends at the Hollow Cartographer. Pick your first room.'}</div></div>
    <div class="panel maplegend"><b>The road ahead</b><br>
      ⚔ Fight &nbsp; 💀 Elite (relic!)<br>🔥 Rest &nbsp; 🪙 Merchant<br>
      ❔ Mystery &nbsp; 🎁 Treasure &nbsp; 👁 Boss</div>
  </div>`;
}

function intentHTML(combat, enemy) {
  if (enemy.dead) return '';
  const intent = enemy.intent;
  if (intent.act === 'attack') {
    const dmg = intentDamage(combat, enemy);
    const extra = [intent.hits > 1 ? `×${intent.hits}` : '',
      intent.vuln ? `+${intent.vuln}💔` : '', intent.poison ? `+${intent.poison}☠` : '']
      .filter(Boolean).join(' ');
    return `<div class="intent" title="Intent: attack">⚔ ${dmg}${extra ? ` <small>${extra}</small>` : ''}</div>`;
  }
  if (intent.act === 'defend')
    return `<div class="intent defend" title="Intent: defend">🛡 ${intent.block} <small>GUARD</small></div>`;
  if (intent.act === 'buff')
    return `<div class="intent buff" title="Intent: buff">⬆ +${intent.str} <small>STRENGTH</small></div>`;
  return `<div class="intent buff" title="Intent: hex">🌀 <small>HEX</small>${intent.weak ? ` ${intent.weak} Weak` : ''}${intent.vuln ? ` ${intent.vuln} Vuln` : ''}</div>`;
}

function hpHTML(fighter) {
  const pct = Math.max(0, Math.round(100 * fighter.hp / fighter.maxHp));
  return `<div class="hpwrap"><div class="hpbar2">
    <div class="hpfill2" style="width:${pct}%"></div>
    <div class="hptext">${fighter.hp} / ${fighter.maxHp}</div></div></div>`;
}

export function combatHTML(G) {
  const combat = G.combat;
  const run = G.run;
  const hero = { hp: run.hp, maxHp: run.maxHp, str: combat.str,
    vuln: combat.vuln, weak: combat.weak, poison: combat.poison };
  const selecting = G.selected !== null && G.selected !== undefined;
  const foes = combat.enemies.map((enemy, i) => `
    <div class="fighter ${enemy.dead ? 'dead' : ''} ${selecting && !enemy.dead ? 'targetable' : ''}"
      id="fighter-${enemy.key}" data-action="target" data-arg="${i}">
      ${intentHTML(combat, enemy)}
      ${enemySVG(enemy, enemy.boss ? 252 : 188)}
      <div class="shadow"></div>
      ${enemy.block > 0 ? `<div class="blockbadge">${enemy.block}</div>` : ''}
      <div class="name"${enemy.boss ? ' style="font-size:15.5px"' : ''}>${esc(enemy.name)}</div>
      ${hpHTML(enemy)}
      ${statusChips(enemy, false, combat)}
    </div>`).join('');
  const n = combat.hand.length;
  const hand = combat.hand.map((card, i) => {
    const def = cardDef(card);
    const rot = (i - (n - 1) / 2) * 3.4;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHTML(card, { action: 'card', arg: i, keyHint: i + 1,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1};margin:0 ${n > 6 ? -24 : -7}px`,
      cls: `${def.cost > combat.energy ? 'unplayable' : ''} ${G.selected === i ? 'selected' : ''}` });
  }).join('');
  const roomName = combat.roomType === 'boss' ? '👁 The Hollow Cartographer'
    : combat.roomType === 'elite' ? '💀 Elite — a relic guards this room'
    : `⚔ Floor ${G.floorLabel} — the reliquary stirs`;
  return `${backdrop()}<div class="arena">
    <div class="roomtag">${roomName} · Turn ${combat.turn}</div>
    <div class="combatlog">${combat.log.join('<br>')}</div>
    <div class="hero fighter" id="fighter-hero">
      ${heroSVG(196)}<div class="shadow"></div>
      ${combat.block > 0 ? `<div class="blockbadge">${combat.block}</div>` : ''}
      <div class="name">The Sigil-Bearer</div>
      ${hpHTML(hero)}
      ${statusChips(hero, true, combat)}
    </div>
    <div class="foes">${foes}</div>
    ${selecting ? '<div class="targethint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
    <div class="handbar">
      <div class="energyorb"><div><div class="enum">${combat.energy}/${combat.maxEnergy}</div>
        <div class="elabel">ENERGY</div></div></div>
      <div class="pile draw" data-action="pile" data-arg="draw" title="Draw pile">
        <div><div class="pnum">${combat.drawPile.length}</div><div class="plabel">🂠 DECK</div></div></div>
      <div class="hand">${hand || '<div style="color:#cbb489;font-size:18px;padding-bottom:70px">Hand empty — end the turn.</div>'}</div>
      <div class="pile discard" data-action="pile" data-arg="discard" title="Discard pile">
        <div><div class="pnum">${combat.discardPile.length}</div><div class="plabel">DISCARD</div></div></div>
      <div class="pile exhaust" data-action="pile" data-arg="exhaust" title="Exhaust pile">
        <div><div class="pnum">${combat.exhaustPile.length}</div><div class="plabel">EXHAUST</div></div></div>
      <button class="btn endturn" data-action="endturn" ${G.busy ? 'disabled' : ''}>End Turn ⏎</button>
    </div>
  </div>`;
}

export function rewardHTML(G) {
  const reward = G.reward;
  const cards = reward.cards.map((card, i) =>
    cardHTML(card, { action: 'reward-card', arg: i })).join('');
  const relics = (reward.relicChoices || []).map((id, i) => `
    <div class="panel ware" data-action="reward-relic" data-arg="${i}">
      <div class="wic">${RELIC_LIBRARY[id].glyph}</div><b>${esc(RELIC_LIBRARY[id].name)}</b>
      <br>${esc(RELIC_LIBRARY[id].desc)}</div>`).join('');
  return `${backdrop()}<div class="sheet">
    <h2>${reward.title}</h2>
    <div class="flavour">${reward.flavour}</div>
    <div class="lootline"><span>🪙 <b>+${reward.gold}</b> gold</span>
      ${reward.potion ? `<span>${POTION_LIBRARY[reward.potion].glyph} <b>${esc(POTION_LIBRARY[reward.potion].name)}</b></span>` : ''}
      ${reward.healed ? `<span>❤ <b>+${reward.healed}</b> HP</span>` : ''}</div>
    ${relics ? `<div class="flavour">Choose a relic:</div><div class="wares">${relics}</div>` : ''}
    ${cards ? `<div class="flavour">Add a card to your deck (${G.run.deck.length} cards) — or skip to keep it lean:</div>
      <div class="rewardrow">${cards}</div>` : ''}
    <button class="btn ghost" data-action="reward-skip">${cards || relics ? 'Skip — back to the map' : 'Back to the map'}</button>
  </div>`;
}

export function shopHTML(G) {
  const shop = G.shop;
  const items = shop.cards.map((item, i) => `
    <div class="shopitem ${item.sold ? 'sold' : ''}">
      ${cardHTML(item.card, { action: 'shop-card', arg: i })}
      <div class="price ${G.run.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div></div>`).join('');
  const ware = (kind, glyph, name, desc, price, sold) => `
    <div class="panel ware" data-action="shop-${kind}" style="${sold ? 'opacity:.35;pointer-events:none' : ''}">
      <div class="wic">${glyph}</div><b>${esc(name)}</b><br>${esc(desc)}
      <div class="price ${G.run.gold < price ? 'cant' : ''}">🪙 ${price}</div></div>`;
  return `${backdrop()}<div class="sheet">
    <h2>🪙 The Ash Merchant</h2>
    <div class="flavour">"Coin for cards, traveller. The boss accepts neither."
      &nbsp;·&nbsp; Your purse: <b style="color:#ffd98a">🪙 ${G.run.gold}</b></div>
    <div class="shopgrid">${items}</div>
    <div class="wares">
      ${shop.relic ? ware('relic', RELIC_LIBRARY[shop.relic].glyph,
        RELIC_LIBRARY[shop.relic].name, RELIC_LIBRARY[shop.relic].desc, shop.relicPrice, shop.relicSold) : ''}
      ${shop.potion ? ware('potion', POTION_LIBRARY[shop.potion].glyph,
        POTION_LIBRARY[shop.potion].name, POTION_LIBRARY[shop.potion].desc, shop.potionPrice, shop.potionSold) : ''}
      ${ware('remove', '✂', 'Card Removal', 'The merchant burns one card from your deck.', shop.removePrice, shop.removeSold)}
    </div>
    <button class="btn ghost" data-action="leave">Leave the stall</button>
  </div>`;
}

export function restHTML(G) {
  return `${backdrop()}<div class="sheet">
    <h2>🔥 Rest Site</h2>
    <div class="flavour">A brazier of blue flame. The reliquary holds its breath.
      You are at <b style="color:#ffd98a">${G.run.hp}/${G.run.maxHp} HP</b>.</div>
    <div class="choicecol">
      <div class="panel choice" data-action="rest-heal"><b>Rest</b> — heal 30% of max HP
        <small>Wake mended: +${Math.floor(G.run.maxHp * 0.3)} HP</small></div>
      <div class="panel choice" data-action="rest-upgrade"><b>Smith</b> — upgrade a card
        <small>Choose a card from your deck to sharpen forever</small></div>
    </div>
  </div>`;
}

export function eventHTML(G) {
  const event = G.event;
  const choices = event.def.choices.map((choice, i) => {
    const can = choice.can(G.run);
    return `<div class="panel choice" data-action="${can ? 'event-choice' : ''}" data-arg="${i}"
      style="${can ? '' : 'opacity:.45'}"><b>${esc(choice.label)}</b>
      <small>${esc(choice.small)}${can ? '' : ' — not possible now'}</small></div>`;
  }).join('');
  return `${backdrop()}<div class="sheet">
    <h2>${event.def.glyph} ${esc(event.def.title)}</h2>
    <div class="flavour">${esc(event.def.text)}</div>
    ${event.result ? `<div class="panel choice" style="width:640px">${esc(event.result)}</div>
      <button class="btn" data-action="leave">Back to the map</button>`
      : `<div class="choicecol">${choices}</div>`}
  </div>`;
}

export function treasureHTML(G) {
  const relic = G.treasure.relic;
  return `${backdrop()}<div class="sheet">
    <h2>🎁 Treasure</h2>
    <div class="flavour">A reliquary within the reliquary. The lid sighs open.</div>
    <div class="wares"><div class="panel ware" style="width:300px">
      <div class="wic">${RELIC_LIBRARY[relic].glyph}</div>
      <b>${esc(RELIC_LIBRARY[relic].name)}</b><br>${esc(RELIC_LIBRARY[relic].desc)}</div></div>
    <div class="lootline"><span>🪙 <b>+${G.treasure.gold}</b> gold</span></div>
    <button class="btn" data-action="leave">Take it all</button>
  </div>`;
}

export function deckOverlayHTML(G) {
  const cards = G.overlayCards.map((card, i) =>
    cardHTML(card, { action: G.overlayAction || '', arg: i })).join('');
  return `<div class="overlay"><h2>${esc(G.overlayTitle)}</h2>
    <div class="deckgrid">${cards || '<div>No cards here.</div>'}</div>
    <button class="btn ghost" data-action="close-overlay">Close (Esc)</button></div>`;
}

export function endHTML(G) {
  const won = G.screen === 'victory';
  return `${backdrop()}<div class="sheet">
    <div class="panel endcard">
      <h2>${won ? '👁 The Map Is Yours' : '💀 The Reliquary Keeps You'}</h2>
      <div class="flavour">${won
        ? 'The Hollow Cartographer folds, page by page, into a map of somewhere kinder. The sigil cools. Dawn, at last, is a place you can walk to.'
        : 'Your cards scatter like leaves. Somewhere above, a parchment hand draws a small new room — and labels it with your name.'}</div>
      <div class="stats">
        Floors climbed <b>${G.stats.floors}</b> · Foes felled <b>${G.stats.kills}</b><br>
        Deck <b>${G.run.deck.length} cards</b> · Relics <b>${G.run.relics.length}</b> ·
        Gold <b>🪙 ${G.run.gold}</b> · HP <b>${G.run.hp}/${G.run.maxHp}</b>
      </div>
      <button class="btn" data-action="begin">Climb again — new run</button>
    </div>
  </div>`;
}

export function renderApp(G) {
  let body = '';
  if (G.screen === 'menu') body = menuHTML(G);
  else if (G.screen === 'map') body = topBarHTML(G) + mapHTML(G);
  else if (G.screen === 'combat') body = topBarHTML(G) + combatHTML(G);
  else if (G.screen === 'reward') body = topBarHTML(G) + rewardHTML(G);
  else if (G.screen === 'shop') body = topBarHTML(G) + shopHTML(G);
  else if (G.screen === 'rest') body = topBarHTML(G) + restHTML(G);
  else if (G.screen === 'event') body = topBarHTML(G) + eventHTML(G);
  else if (G.screen === 'treasure') body = topBarHTML(G) + treasureHTML(G);
  else body = topBarHTML(G) + endHTML(G);
  if (G.overlay) body += deckOverlayHTML(G);
  if (G.toast) body += `<div class="toast">${esc(G.toast)}</div>`;
  if (G.banner) body += `<div class="turnbanner">${esc(G.banner)}</div>`;
  return body;
}

export { CARD_LIBRARY };
