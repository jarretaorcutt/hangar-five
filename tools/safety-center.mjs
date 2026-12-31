/* Writes the safety center: safety.html, the question bank exam/safety-bank.js and the four practice tests exam/osha-*.js.
   The questions are the follow-up questions of the 33 safety lessons (extra/<lesson>.js). Change them there.
   Run it after tools/lesson.mjs:   node tools/safety-center.mjs   (--check only looks if the files are up to date)
   Designed by Jarret A. Orcutt, instructional designer. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { BAYS } from '../js/catalog.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = 'https://jarretaorcutt.github.io/hangar-five/', T = Object.fromEntries(BAYS.flatMap(b => b.lessons.map(l => [l.id, l.t])));
const R = s => fs.readFileSync(path.join(root, s), 'utf8').replace(/\r\n/g, '\n'), slug = t => t.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- the four classes. [lesson, topic of the class, questions on the test] ----------
const HAZ = ['whats-in-the-bottle', 'Hazard communication'], FOUR = n => [['con-falls', 'Focus Four: falls', n], ['con-shock', 'Focus Four: electrocution', n], ['con-struck', 'Focus Four: struck-by', n], ['con-caught', 'Focus Four: caught-in or between', n]];
const LEAD = [['lead-plan', 'Managing safety and health: find and fix'], ['lead-learn', 'Managing safety and health: learn from it']], BOTH = [['tight-space', 'Confined spaces', 1], ['hot-work', 'Welding, cutting and brazing', 1], ['body-work', 'Ergonomics', 1]];
const CLASSES = [
  { id: 'osha-10-construction', n: 'OSHA 10 construction', minutes: 30, who: 'For people who build, add on, change or tear down.', rule: 'Every 10-hour construction class covers these topics. The trainer adds at least two more, such as scaffolds, ladders or tools.',
    must: [['your-rights', 'Introduction to OSHA', 2], ...FOUR(3), ['con-gear', 'Protective gear', 2], ['con-dust', 'Health hazards in construction', 2], [...HAZ, 2]], more: [] },
  { id: 'osha-10-general-industry', n: 'OSHA 10 general industry', minutes: 30, who: 'For people who work in plants, shops and warehouses.', rule: 'Every 10-hour general industry class covers these topics. The trainer adds at least two more.',
    must: [['your-rights', 'Introduction to OSHA', 4], ['ladders-and-roofs', 'Walking and working surfaces, and falls', 4], ['get-out', 'Exits, emergency plans and fire', 3], ['live-parts', 'Electrical', 3], ['suit-up', 'Protective gear', 3], [...HAZ, 3]], more: [] },
  { id: 'osha-30-construction', n: 'OSHA 30 construction', minutes: 60, who: 'For people who lead on a building site.', rule: 'The class has 14 required hours, 12 elective hours with at least 6 topics, and 4 hours that the trainer picks.',
    must: [['your-rights', 'Introduction to OSHA', 2], ...LEAD.map(l => [...l, 2]), ...FOUR(3), ['con-gear', 'Protective gear', 2], ['con-dust', 'Health hazards in construction', 3], [...HAZ, 2], ['con-stairs', 'Stairways and ladders', 2]],
    more: [['con-scaffold', 'Scaffolds', 1], ['con-dig', 'Excavations', 1], ['con-crane', 'Cranes and hoists', 1], ['con-tools', 'Hand and power tools', 1], ['con-concrete', 'Concrete and masonry', 1], ['con-steel', 'Steel erection', 1], ['con-road', 'Vehicles, signs and barricades', 1], ['con-fire', 'Fire protection', 1], ...BOTH, ['forklift', 'Forklifts', 1], ['move-it', 'Materials handling', 1]] },
  { id: 'osha-30-general-industry', n: 'OSHA 30 general industry', minutes: 60, who: 'For people who lead in a plant, a shop or a warehouse.', rule: 'The class has 12 required hours, 10 elective hours with at least 5 topics, and 8 hours that the trainer picks.',
    must: [['your-rights', 'Introduction to OSHA', 3], ...LEAD.map(l => [...l, 3]), ['ladders-and-roofs', 'Walking and working surfaces, and falls', 3], ['get-out', 'Exits, emergency plans and fire', 3], ['live-parts', 'Electrical', 3], ['suit-up', 'Protective gear', 3], ['move-it', 'Materials handling', 3], [...HAZ, 3]],
    more: [['hazmat', 'Hazardous materials', 2], ['lockout', 'Lockout and tagout', 2], ['guards', 'Machine guarding', 2], ['forklift', 'Forklifts', 2], ['air-and-noise', 'Industrial hygiene', 1], ['blood', 'Bloodborne pathogens', 1], ...BOTH] }];
const TRADES = [['Heating and air service', ['ladders-and-roofs', 'live-parts', 'lockout', 'suit-up', 'whats-in-the-bottle', 'hot-work', 'tight-space', 'body-work']], ['Welding', ['hot-work', 'suit-up', 'con-fire', 'hazmat', 'air-and-noise', 'tight-space', 'live-parts', 'whats-in-the-bottle']], ['Electrical', ['con-shock', 'live-parts', 'lockout', 'con-falls', 'con-stairs', 'con-gear', 'con-tools']], ['Construction labor', ['your-rights', 'con-gear', 'con-falls', 'con-struck', 'con-caught', 'con-shock', 'con-dust', 'con-dig', 'con-road']], ['Shop or plant', ['your-rights', 'get-out', 'guards', 'lockout', 'forklift', 'live-parts', 'whats-in-the-bottle', 'air-and-noise', 'move-it']], ['Crew lead', ['lead-plan', 'lead-learn', 'your-rights', 'con-falls', 'con-caught', 'con-scaffold', 'con-crane', 'con-fire']]];

// ---------- the questions ----------
/** Steps whose question only makes sense beside the 3D picture. */
const PICTURE = new Set(('live-parts/read-the-cord ladders-and-roofs/the-way-down ladders-and-roofs/how-close-is-too-close con-dust/how-fast-is-the-day-full con-gear/dress-for-the-roof lead-learn/be-more-careful lead-learn/the-wrist lead-learn/tell-the-crew '
  + 'con-road/where-the-flagger-stands con-road/stay-off-the-edge con-dig/mark-it-before-you-dig forklift/she-wants-a-lift forklift/the-blind-corner guards/nine-feet-up-or-five guards/which-guard-fits guards/a-gap-for-a-finger guards/can-a-finger-reach-it con-tools/whose-drill-is-it '
  + 'con-steel/same-floor-other-number con-fire/if-it-burns-on-monday con-crane/somebody-else-says-stop con-crane/before-it-leaves-the-ground hazmat/where-the-vapor-goes hazmat/bad-neighbors hazmat/upwind-and-uphill').split(' '));
const w = { console }; w.window = w; vm.createContext(w); const NEED = {}; for (const c of CLASSES) for (const [s, , n] of [...c.must, ...c.more]) NEED[s] = Math.max(NEED[s] || 0, n * 2);
const plain = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'), pool = [], hit = new Set;
for (const s of Object.keys(NEED)) {
  vm.runInContext(R(`extra/${s}.js`), w); if (!T[s]) throw new Error(s + ' is not in the catalog');
  for (const [t, st] of Object.entries(w.Extra[s].stops)) { const k = s + '/' + slug(t); if (PICTURE.has(k)) { hit.add(k); continue; }
    for (const q of st.more || []) if (q.not) pool.push({ a: s, q: plain(q.q), o: q.a.map(plain), c: q.c, not: q.not.map((r, i) => i === q.c ? '' : plain(r)), why: plain(q.why), src: st.src, lesson: s }); }
}
if (hit.size !== PICTURE.size) throw new Error('step not found: ' + [...PICTURE].filter(k => !hit.has(k)));
// The right answer must not be the longest too often. The questions where it stands out most stay in the lessons.
const lead = q => q.o[q.c].length / Math.max(...q.o.filter((_, i) => i !== q.c).map(o => o.length)), left = s => pool.filter(q => q.a === s).length;
for (const q of pool.filter(q => lead(q) > 1).sort((a, b) => lead(b) - lead(a))) { if (pool.filter(q => lead(q) > 1).length / pool.length <= .45) break; if (left(q.a) > Math.max(6, NEED[q.a])) pool.splice(pool.indexOf(q), 1); }
// The place of the right answer goes 1, 2, 3 in turn. The page mixes them again.
const Q = pool.map((q, i) => { const others = [0, 1, 2].filter(k => k !== q.c), at = i % 3, ord = [...others]; ord.splice(at, 0, q.c); return { ...q, o: ord.map(k => q.o[k]), not: ord.map(k => q.not[k]), c: at }; });
const S = {}; for (const q of Q) for (const [id] of q.src) { const s = w.Sources[id]; if (!s) throw new Error('no source ' + id); S[id] = { title: s.title, short: s.short, by: s.by, ...(Number.isInteger(s.year) ? { year: s.year } : {}), url: s.url }; }
const out = {}, HEAD = '// Written by tools/safety-center.mjs. Designed by Jarret A. Orcutt, instructional designer.\n';
out['exam/safety-bank.js'] = HEAD + `export const SOURCES=${JSON.stringify(S, null, 1)};\nexport const Q=[\n${Q.map(q => JSON.stringify(q)).join(',\n')}\n];\n`;
for (const c of CLASSES) { const l = [...c.must, ...c.more], pick = l.reduce((n, x) => n + x[2], 0);
  const E = { id: c.id, title: c.n, short: c.n, intro: 'See what you know before your class. This is a practice test made by this site. It does not give you an OSHA card. The card comes from a class with an OSHA-authorized trainer.', pick, minutes: c.minutes, pass: 70, areas: Object.fromEntries(l.map(([s, n, k]) => [s, [n, k]])), about: 'The topics follow the OSHA outreach program. This site chose the number of questions, the time and the passing score. Each question names the rule or the guide it comes from.' };
  out[`exam/${c.id}.js`] = HEAD + `import {SOURCES as S,Q as ALL} from './safety-bank.js';\nexport const EXAM=${JSON.stringify(E, null, 1)};\nexport const Q=ALL.filter(q=>q.a in EXAM.areas),SOURCES=Object.fromEntries(Object.entries(S).filter(([id])=>Q.some(q=>q.src.some(s=>s[0]===id))));\n`; }

// ---------- the page ----------
const les = s => `<a href="lessons/${s}.html">${T[s]}</a>`, away = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, nrs = n => away(`https://www.leg.state.nv.us/nrs/nrs-618.html#NRS618Sec${n}`, 'NRS 618.' + n), rows = l => `<ul class="tp">${l.map(([s, n]) => `<li>${les(s)} <span>${n}</span></li>`).join('')}</ul>`;
const main = `<main id="main">
<h1>Safety center</h1>
<p class="lead">Learn to stay safe at work by doing it in 3D. Study for an OSHA 10 or OSHA 30 class, or pick your trade. ${Object.keys(NEED).length} lessons, all free.</p>
<p><b>These lessons get you ready. They do not give you a card.</b> The card comes from a class with an OSHA-authorized trainer. ${away('https://www.osha.gov/training/outreach', 'Find a class at osha.gov')}.</p>
<nav class="bays" aria-label="Classes">${CLASSES.map(c => `<a href="#${c.id}">${c.n}</a>`).join('')}<a href="#trade">By trade</a></nav>
<h2>Which class do you need?</h2>
<p>OSHA 10 is for workers. OSHA 30 is for people who lead. Construction and general industry are different cards. Ask the employer which one they want before you sign up.</p>
<p>Some states ask for a card by law. In Nevada, a construction worker needs OSHA 10 for construction within 15 days of being hired, and a supervisor needs OSHA 30. The law: ${nrs(957)}, ${nrs(960)} and ${nrs(983)}.</p>
${CLASSES.map(c => `<section id="${c.id}">
<h2>${c.n}</h2>
<p>${c.who} ${c.rule}</p>
<p><a class="btn go" href="exam.html?id=${c.id}">Take the practice test</a></p>
${c.more.length ? '<h3>Required topics</h3>\n' : ''}${rows(c.must)}${c.more.length ? `\n<h3>Elective topics</h3>\n${rows(c.more)}` : ''}
</section>`).join('\n')}
<section id="trade">
<h2>Safety for your trade</h2>
${TRADES.map(([n, l]) => `<h3>${n}</h3>\n<p>${l.map(les).join(', ')}.</p>`).join('\n')}
</section>
<p class="small">Class hours and topics: OSHA’s 2024 procedures for ${away('https://www.osha.gov/sites/default/files/OTP_Construction_Procedures_2024.pdf', 'construction')} and ${away('https://www.osha.gov/sites/default/files/OTP_General_Industry_Procedures_2024.pdf', 'general industry')}. The hours belong to the class with a trainer. OSHA did not make or approve these lessons.</p>
<p class="by">Designed by Jarret A. Orcutt, instructional designer. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>. <a href="accessibility.html">Accessibility</a>.</p>
</main>`;
const acc = R('accessibility.html'), was = [/<title>([^<]+)/.exec(acc)[1], /name="description" content="([^"]+)/.exec(acc)[1]];
out['safety.html'] = acc.replaceAll(was[0], 'Safety center: free OSHA 10 and OSHA 30 study lessons in 3D').replaceAll(was[1], 'Free 3D safety lessons and practice tests to get ready for an OSHA 10 or OSHA 30 class, in construction and general industry. No account.').replaceAll('accessibility.html">', 'safety.html">').replace('data-holo="drone-build"', 'data-holo="forklift"').replace('</head>', '<style>.bays{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 8px}section{scroll-margin-top:80px}.tp{list-style:none;padding:0}.tp li{margin:0 0 10px}.tp span{display:block;opacity:.75;font-size:.92em}</style>\n</head>').replace(/<main[\s\S]*<\/main>/, () => main);
let old = 0; for (const [f, t] of Object.entries(out)) { const p = path.join(root, f), now = fs.existsSync(p) ? R(f) : ''; if (now === t) continue; old++; if (process.argv.includes('--check')) console.log(f + ' is out of date'); else fs.writeFileSync(p, t); }
console.log(`${Q.length} safety questions, right answer longest in ${Math.round(100 * Q.filter(q => lead(q) > 1).length / Q.length)}%, fewest in a topic ${Math.min(...Object.keys(NEED).map(left))}`); process.exit(old && process.argv.includes('--check') ? 1 : 0);
