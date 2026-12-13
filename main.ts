// main.ts — hand-in program for Ashen Sigil (make.fun roguelike
// deckbuilder bounty). Copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit library, deterministically.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gate caps from the competition rules.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const target = join(out, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(here, name), target, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

// The dossier is built from this repository (game/ + screenshots/) with
// the kit's own library, unchanged, so the gate rebuilds identical bytes.
const dossier = buildDossier(here, CAPS);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`ashen sigil: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${out}`);
