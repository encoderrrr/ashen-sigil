// mapgen.js — grows the branching reliquary map: walkers climb from the
// gate to the boss, their paths merge into rooms, then room types are dealt.

export const FLOORS = 15;
export const ROOM_ICONS = { fight: '⚔', elite: '💀', rest: '🔥', shop: '🪙',
  event: '❔', treasure: '🎁', boss: '👁' };
export const ROOM_NAMES = { fight: 'Fight', elite: 'Elite', rest: 'Rest site',
  shop: 'Merchant', event: 'Mystery', treasure: 'Treasure', boss: 'THE BOSS' };

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function generateRunMap(seed) {
  const rand = rng(seed || Math.floor(Math.random() * 1e9));
  const nodes = new Map();
  const key = (floor, col) => floor + ':' + col;
  const addNode = (floor, col) => {
    const k = key(floor, col);
    if (!nodes.has(k)) nodes.set(k, { id: k, floor, col, type: 'fight',
      next: new Set(), x: 0, y: 0, done: false });
    return nodes.get(k);
  };
  // Four walkers climb, drifting sideways, weaving the branching paths.
  for (let w = 0; w < 4; w++) {
    let col = 1 + Math.floor(rand() * 5);
    let prev = addNode(0, col);
    for (let floor = 1; floor < FLOORS; floor++) {
      col = Math.max(0, Math.min(6, col + Math.floor(rand() * 3) - 1));
      const node = addNode(floor, col);
      prev.next.add(node.id);
      prev = node;
    }
  }
  const boss = { id: 'boss', floor: FLOORS, col: 3, type: 'boss',
    next: new Set(), x: 0, y: 0, done: false };
  nodes.set('boss', boss);
  for (const node of nodes.values())
    if (node.floor === FLOORS - 1) node.next.add('boss');
  assignRoomTypes([...nodes.values()], rand);
  layoutNodes([...nodes.values()], rand);
  return { nodes: [...nodes.values()].map((n) => ({ ...n, next: [...n.next] })),
    byId: Object.fromEntries([...nodes.values()]
      .map((n) => [n.id, { ...n, next: [...n.next] }])) };
}

function assignRoomTypes(nodes, rand) {
  for (const node of nodes) {
    if (node.type === 'boss') continue;
    const f = node.floor;
    if (f === 0) node.type = 'fight';
    else if (f === FLOORS - 1) node.type = 'rest';
    else if (f === 7) node.type = rand() < 0.72 ? 'treasure' : 'event';
    else {
      const roll = rand();
      if (f >= 4 && roll < 0.15) node.type = 'elite';
      else if (roll < 0.30) node.type = 'event';
      else if (roll < 0.42) node.type = 'rest';
      else if (roll < 0.52) node.type = 'shop';
      else node.type = 'fight';
    }
  }
  // Guarantee at least two elites and one shop on every map.
  const mid = nodes.filter((n) => n.floor >= 4 && n.floor <= FLOORS - 3);
  const ensure = (type, count) => {
    let have = nodes.filter((n) => n.type === type).length;
    for (const node of mid) {
      if (have >= count) break;
      if (node.type === 'fight') { node.type = type; have++; }
    }
  };
  ensure('elite', 2);
  ensure('shop', 1);
}

function layoutNodes(nodes, rand) {
  for (const node of nodes) {
    node.x = 252 + node.col * 129 + (node.type === 'boss' ? 0 : (rand() - 0.5) * 26);
    node.y = 622 - node.floor * 32.5;
    if (node.type === 'boss') { node.x = 640; node.y = 622 - FLOORS * 32.5 - 4; }
  }
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.floor === 0).map((n) => n.id);
  return map.byId[currentId].next;
}
