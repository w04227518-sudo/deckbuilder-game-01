// Emberfall Descent — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program copies game/ and screenshots/ to
// the output directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally)
// and writes dossier.json there with the vendored make.fun library, exactly
// as the competition requires. Both runs write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 3-4 screenshots of at most 256 KiB each, a bounded game
// tree, and dossier text capped at 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`Emberfall Descent handed in: game/, screenshots/ and dossier.json written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused — ${err.message}`);
    console.error('Fix the named file (screenshot count/size, game tree caps) and run again locally before submitting.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
