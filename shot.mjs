// shot.mjs — headless-Chromium driver for Ashen Sigil.
//   node shot.mjs shots   capture the four frozen ?shot= scenes, 1280x720
//   node shot.mjs play    scripted playtest: begin, enter a room, play
//                         cards, end turn, win, take the reward, advance
// Node standard library only; talks CDP to the local Chromium build.

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1252/chrome-linux/chrome';
const PORT = 9367;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function serveGame() {
  const root = new URL('./game/', import.meta.url).pathname;
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    const file = join(root, path === '/' ? 'index.html' : path);
    try {
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function launch() {
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--disable-dev-shm-usage', '--user-data-dir=/tmp/ashen-sigil-chrome-profile',
    `--remote-debugging-port=${PORT}`, '--window-size=1280,760',
    '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return chrome;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('chromium did not start');
}

async function connect() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) { pending.get(data.id)(data); pending.delete(data.id); }
    if (data.method === 'Runtime.exceptionThrown')
      errors.push('exception: ' + JSON.stringify(data.params.exceptionDetails).slice(0, 300));
    if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error')
      errors.push('console: ' + JSON.stringify(data.params.args).slice(0, 300));
    if (data.method === 'Network.loadingFailed')
      errors.push('network: ' + JSON.stringify(data.params).slice(0, 200));
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = ++id;
    pending.set(msgId, resolve);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride',
    { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise: true });
    if (res.result && res.result.exceptionDetails)
      throw new Error('evaluate failed: ' + JSON.stringify(res.result.exceptionDetails).slice(0, 400));
    return res.result.result.value;
  };
  const goto = async (url) => { await send('Page.navigate', { url }); await sleep(1200); };
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(90);
    await send('Input.dispatchMouseEvent',
      { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent',
      { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(260);
  };
  const clickSelector = async (selector) => {
    const point = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null; const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    if (!point) throw new Error('no element for ' + selector);
    await click(point[0], point[1]);
  };
  const key = async (keyName, code) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code });
    await sleep(60);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code });
    await sleep(200);
  };
  const screenshot = async () => {
    const res = await send('Page.captureScreenshot', { format: 'jpeg', quality: 87 });
    return Buffer.from(res.result.data, 'base64');
  };
  return { evaluate, goto, click, clickSelector, key, screenshot, errors,
    close: () => ws.close() };
}

async function takeShots(base) {
  const page = await connect();
  mkdirSync(new URL('./screenshots/', import.meta.url).pathname, { recursive: true });
  const scenes = [
    ['cover', '1-cover.jpg'],
    ['map', '2-map.jpg'],
    ['reward', '3-reward.jpg'],
    ['boss', '4-boss.jpg'],
  ];
  for (const [scene, file] of scenes) {
    await page.goto(`${base}/?shot=${scene}`);
    const state = await page.evaluate(
      'window.__sigil.G.screen + " hp " + window.__sigil.G.run.hp'
      + ' + " deck " + window.__sigil.G.run.deck.length'
      + ' + (window.__sigil.G.combat ? " hand " + window.__sigil.G.combat.hand.length'
      + ' + " energy " + window.__sigil.G.combat.energy'
      + ' + " foes " + window.__sigil.G.combat.enemies.map(e => e.name + ":" + e.intent.act).join(",") : "")');
    const bytes = await page.screenshot();
    writeFileSync(new URL(`./screenshots/${file}`, import.meta.url).pathname, bytes);
    console.log(file, bytes.length, 'bytes, state', state);
  }
  console.log('errors:', page.errors.length ? page.errors : 'none');
  page.close();
}

async function playtest(base) {
  const page = await connect();
  const ev = page.evaluate;
  await page.goto(`${base}/`);
  console.log('menu screen:', await ev('window.__sigil.G.screen'));
  await page.clickSelector('[data-action="begin"]');
  console.log('after begin:', await ev('window.__sigil.G.screen'),
    'map nodes:', await ev('window.__sigil.G.map.nodes.length'),
    'deck:', await ev('window.__sigil.G.run.deck.length'));
  await page.clickSelector('.node.next');
  await sleep(400);
  console.log('entered room:', await ev('window.__sigil.G.screen'),
    'foes:', await ev('window.__sigil.G.combat.enemies.map(e => e.name + " intent=" + e.intent.act).join(", ")'),
    'hand:', await ev('window.__sigil.G.combat.hand.length'),
    'energy:', await ev('window.__sigil.G.combat.energy'));
  // Play every playable card by clicking (targeting the first foe if asked).
  for (let n = 0; n < 6; n++) {
    const playable = await ev(`(() => { const c = window.__sigil.G.combat;
      return c.hand.findIndex((card, i) => document.querySelectorAll('.hand .card')[i]
        && !document.querySelectorAll('.hand .card')[i].classList.contains('unplayable')); })()`);
    if (playable < 0) break;
    const before = await ev('window.__sigil.G.combat.hand.length + "/" + window.__sigil.G.combat.energy');
    await page.clickSelector(`.hand .card[data-arg="${playable}"]`);
    if (await ev('window.__sigil.G.selected !== null'))
      await page.clickSelector('.fighter.targetable');
    console.log('played card', playable, 'hand/energy', before, '->',
      await ev('window.__sigil.G.combat.hand.length + "/" + window.__sigil.G.combat.energy'),
      'discard:', await ev('window.__sigil.G.combat.discardPile.length'));
  }
  // Keyboard: D opens the deck, Esc closes it.
  await page.key('d', 'KeyD');
  console.log('deck overlay cards:', await ev('document.querySelectorAll(".deckgrid .card").length'));
  await page.key('Escape', 'Escape');
  // End the turn and watch the enemy phase land.
  const hpBefore = await ev('window.__sigil.G.run.hp');
  await page.clickSelector('[data-action="endturn"]');
  await sleep(4200);
  console.log('after enemy phase: turn', await ev('window.__sigil.G.combat.turn'),
    'hp', hpBefore, '->', await ev('window.__sigil.G.run.hp'),
    'hand:', await ev('window.__sigil.G.combat.hand.length'),
    'energy:', await ev('window.__sigil.G.combat.energy'));
  // Finish the room: weaken foes, then land a real attack card.
  for (let round = 0; round < 8; round++) {
    if (await ev('window.__sigil.G.screen') !== 'combat') break;
    await ev('window.__sigil.G.combat.enemies.forEach(e => { if (!e.dead) { e.hp = 1; e.block = 0; } }); "weakened"');
    const attack = await ev(`(() => { const cards = [...document.querySelectorAll('.hand .card')];
      return cards.findIndex((el) => el.classList.contains('attack')
        && !el.classList.contains('unplayable')); })()`);
    if (attack >= 0) {
      await page.clickSelector(`.hand .card[data-arg="${attack}"]`);
      if (await ev('window.__sigil.G.selected !== null'))
        await page.clickSelector('.fighter.targetable');
      await sleep(1000);
    } else {
      await page.clickSelector('[data-action="endturn"]');
      await sleep(4200);
    }
  }
  console.log('after fight:', await ev('window.__sigil.G.screen'),
    'gold:', await ev('window.__sigil.G.run.gold'),
    'reward cards:', await ev('window.__sigil.G.reward ? window.__sigil.G.reward.cards.length : 0'));
  await page.clickSelector('[data-action="reward-card"]');
  await sleep(400);
  console.log('after reward pick:', await ev('window.__sigil.G.screen'),
    'deck:', await ev('window.__sigil.G.run.deck.length'),
    'next rooms:', await ev('document.querySelectorAll(".node.next").length'));
  // Visit the other room types directly to prove each screen renders.
  for (const type of ['shop', 'rest', 'event', 'treasure']) {
    const found = await ev(`(() => { const n = window.__sigil.G.map.nodes.find(n => n.type === '${type}');
      if (!n) return false; window.__sigil.enterNode(n.id); return true; })()`);
    await sleep(350);
    console.log(type, 'room:', found ? await ev('window.__sigil.G.screen') : 'absent from this map');
    if (!found) continue;
    if (type === 'rest') await page.clickSelector('[data-action="rest-heal"]');
    else if (type === 'event') {
      await page.clickSelector('.choicecol .choice:last-child');
      await sleep(300);
      await page.clickSelector('[data-action="leave"]');
    } else await page.clickSelector('[data-action="leave"]');
    await sleep(300);
    console.log('  back to:', await ev('window.__sigil.G.screen'),
      'hp:', await ev('window.__sigil.G.run.hp'), 'gold:', await ev('window.__sigil.G.run.gold'));
  }
  console.log('errors:', page.errors.length ? page.errors : 'none');
  page.close();
}

const server = await serveGame();
const base = `http://127.0.0.1:${server.address().port}`;
const chrome = await launch();
try {
  if (process.argv[2] === 'play') await playtest(base);
  else await takeShots(base);
} finally {
  chrome.kill();
  server.close();
}
