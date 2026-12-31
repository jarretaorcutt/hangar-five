/* Copies of the engine and of the three lessons in older JavaScript, for a browser from the time of Android 8.1.
   The real files stay the only source. A newer browser never loads these copies: see js/load.js.

   node game/tools/lower.mjs          write game/old/ again after an engine file or a lesson changed
   node game/tools/lower.mjs --check  only say if a copy is out of date. tests/game.py asks this

   It needs the TypeScript compiler that is already on the computer. It fetches nothing. */
import { createRequire } from 'module';
import { execSync } from 'child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(import.meta.url);
let ts; try { ts = require('typescript'); } catch (e) { ts = require(join(execSync('npm root -g').toString().trim(), 'typescript')); }
const { ENGINE, LESSON, SLUGS } = require('../js/list.js');
const files = [...new Set([...ENGINE, ...LESSON, ...SLUGS.flatMap(s => [`rig/gear/${s}.js`, `extra/${s}.js`, `course/play/${s}.js`])])];
let old = 0;
for (const f of files) {
  const src = readFileSync(join(root, f), 'utf8'), out = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.None, removeComments: true, alwaysStrict: false } }).outputText;
  const to = join(root, 'game', 'old', f);
  if (process.argv.includes('--check')) { if (!existsSync(to) || readFileSync(to, 'utf8') !== out) { console.log('out of date: game/old/' + f); old++; } continue; }
  mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, out);
}
console.log(files.length + ' files, ' + (old ? old + ' out of date' : 'all good')); process.exit(old ? 1 : 0);
