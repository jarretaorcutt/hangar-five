/* Writes game/files.js: every file the game needs without internet, and a short name for this set of files. sw.js reads it.
   node game/tools/files.mjs     run it after any change to the game, to the engine or to one of the three lessons
   node game/tools/files.mjs --check */
import { createRequire } from 'module';
import { createHash } from 'crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'fs';
import { dirname, join, posix } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), { ENGINE, LESSON, SLUGS } = createRequire(import.meta.url)('../js/list.js');
const set = new Set(), add = f => { if (existsSync(join(root, f)) && statSync(join(root, f)).isFile()) set.add(f); else console.log('not there: ' + f); }, read = f => readFileSync(join(root, f), 'utf8');
[...ENGINE, 'rig/record.js', 'rig/sound.js', 'css/fonts.css', 'css/site.css', 'css/sentinel.css', 'rig/rig.css'].forEach(add);
for (const s of SLUGS) { const f = `lessons/${s}.html`; add(f); for (const m of read(f).matchAll(/<(?:script|img|source|link)[^>]*?(?:src|href)="(\.\.\/[^"#?]+\.(?:js|css|png|jpe?g|webp|svg|woff2))"/g)) { const g = posix.join('lessons', m[1]); if (g !== 'js/menu.js') add(g); } }
for (const f of [...set].filter(f => f.endsWith('.css'))) for (const m of read(f).matchAll(/url\(['"]?(?!data:|#)([^)'"]+)['"]?\)/g)) add(posix.join(posix.dirname(f), m[1]));
const walk = d => readdirSync(join(root, d)).forEach(n => { const f = d + '/' + n; if (statSync(join(root, f)).isDirectory()) { if (n !== 'tools') walk(f); } else if (!/^(sw\.js|files\.js|README\.md)$/.test(n)) set.add(f); }); walk('game');
const list = [...set].sort(), sum = createHash('sha256'); let size = 0; for (const f of list) { const b = readFileSync(join(root, f)); size += b.length; sum.update(f).update(b); }
const out = `/* Written by tools/files.mjs. ${list.length} files, ${(size / 1048576).toFixed(2)} MB. */\nself.GAME_FILES = { name: 'hangar-five-game-${sum.digest('hex').slice(0, 10)}', files: ${JSON.stringify(list.map(f => f.startsWith('game/') ? f.slice(5) : '../' + f), null, 1)} };\n`, to = join(root, 'game/files.js');
if (process.argv.includes('--check')) { const same = existsSync(to) && readFileSync(to, 'utf8') === out; console.log(same ? 'all good' : 'out of date: game/files.js'); process.exit(same ? 0 : 1); }
writeFileSync(to, out); console.log(`${list.length} files, ${(size / 1048576).toFixed(2)} MB`);
