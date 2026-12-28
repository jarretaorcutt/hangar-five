// report.html: reads the reports of one student or a whole class. They are read here, in this browser, and kept nowhere.
// A report comes from outside. clean() in classwork.js checks every field, and this page only ever writes it as text, never as HTML.
// Designed by Jarret A. Orcutt, instructional designer.
import { h, p, btn, table } from './ui.js';
import { LESSONS, find, isExam, stepCode, readAny, merge, keysOf, nameOf, weakSkills, weakAreas, scoreRows, stepRows, csv, day, download } from './classwork.js';
const out = document.getElementById('out'), told = document.getElementById('told'), box = document.getElementById('paste'), pickFile = document.getElementById('files');
let list = [], sample = false;
const many = (n, a, b) => `${n} ${n === 1 ? a : b}`, pct = (a, n) => Math.round(100 * a / n);

function tell(sum, bad) {
  const w = []; if (sum.new) w.push(`${many(sum.new, 'report', 'reports')} added.`); if (sum.newer) w.push(`${many(sum.newer, 'student has', 'students have')} a newer report. It took the place of the old one.`); if (sum.older) w.push(`${many(sum.older, 'report is', 'reports are')} older than what you have, so nothing changed.`);
  told.replaceChildren(...(w.length ? [p(w.join(' '))] : []), ...[...new Set(bad)].map(t => h('p', { class: 'note no' }, t, bad.filter(x => x === t).length > 1 ? ` (${bad.filter(x => x === t).length} times)` : '')));
}
function add(texts) {
  if (sample) { list = []; sample = false; } const sum = { new: 0, newer: 0, older: 0 }, bad = [];
  for (const [name, t] of texts) { const r = readAny(t); for (const x of r.good) { if (list.length >= 500) { bad.push('This page holds 500 reports. The rest were left out.'); break; } sum[merge(list, x)]++; } bad.push(...r.bad.map(b => name ? `${name}: ${b}` : b)); }
  list.sort((a, b) => a.name.localeCompare(b.name)); tell(sum, bad); draw(); return sum.new + sum.newer;
}
async function files(fs) {
  const texts = [], bad = []; for (const f of [...fs].slice(0, 500)) { if (/\.zip$/i.test(f.name)) { bad.push(`${f.name}: open the zip first, then choose the files in it.`); continue; } if (f.size > 1e6) { bad.push(`${f.name}: this is too big for a report.`); continue; } texts.push([f.name, await f.text()]); }
  add(texts); for (const b of bad) told.append(h('p', { class: 'note no' }, b));
}

// ---------- one class, on the page ----------
const mark = a => a ? a.ok ? h('span', { class: 'yes' }, 'Yes') : h('span', { class: 'no' }, `No, ${many(a.tries, 'try', 'tries')}`) : h('span', { class: 'none' }, 'No answer');
const stateOf = x => !x ? 'Not started' : x.score !== null ? `${x.score}%` : x.end ? 'Done' : 'Started';
function summary() {
  const keys = keysOf(list);
  return [h('h2', {}, list.length === 1 ? 'Overview' : `The class: ${list.length} students`), h('div', { class: 'scroll' }, h('table', { class: 'grid' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Student'), keys.map(k => h('th', { scope: 'col' }, find(k).t)))), h('tbody', {}, list.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, h('a', { href: `#student-${i + 1}` }, nameOf(r, i))), keys.map(k => h('td', { class: r.work[k]?.end ? '' : 'none' }, r.list.includes(k) ? stateOf(r.work[k]) : 'Not on the list'))))))),
    h('p', { class: 'small' }, 'For a lesson, the number is the percent of steps that were right the first time, on the last finished try.')];
}
function needs() {
  const rows = []; for (const k of keysOf(list)) { const w = find(k);
    for (const [s, can] of Object.entries(w.skills || {})) { const has = list.filter(r => r.skills[s]), weak = list.map((r, i) => [r, i]).filter(([r]) => r.skills[s] && weakSkills(r).includes(s)); if (weak.length) rows.push({ can, w, weak, of: has.length }); }
    if (isExam(w)) for (const [a, can] of Object.entries(w.areas)) { const has = list.filter(r => r.work[k]?.areas[a]), weak = list.map((r, i) => [r, i]).filter(([r]) => weakAreas(r, w).includes(a)); if (weak.length) rows.push({ can, w, weak, of: has.length }); } }
  rows.sort((a, b) => b.weak.length / b.of - a.weak.length / a.of || b.weak.length - a.weak.length);
  return [h('h2', {}, 'Skills that need another lesson'), rows.length ? table(['Skill', 'From', 'Students', 'Who'], rows.map(x => [x.can, h('a', { href: x.w.href }, x.w.t), `${x.weak.length} of ${x.of}`, x.weak.map(([r, i]) => nameOf(r, i)).join(', ')])) : p('None. Every skill they practiced stands at 60 percent or better.'), h('p', { class: 'small' }, 'A skill is on this list when fewer than 60 percent of the student’s last five answers on it were right the first time. A few answers can put it there, so ask the student too.')];
}
function steps() {
  return [h('h2', {}, 'Step by step'), keysOf(list).filter(k => !isExam(find(k))).map(k => { const w = find(k), had = list.map((r, i) => [r.work[k], nameOf(r, i)]).filter(([x]) => x && Object.keys(x.steps).length); if (!had.length) return null;
    return h('section', {}, h('h3', {}, w.t), table(['Step', 'Right the first time', 'Who missed it'], w.steps.map((s, n) => { const c = stepCode(s), a = had.filter(([x]) => x.steps[c]), ok = a.filter(([x]) => x.steps[c].ok).length; return [`${n + 1}. ${s}`, a.length ? h('span', { class: 'meterLine' }, `${ok} of ${a.length}`, h('i', { 'aria-hidden': 'true' }, h('b', { style: `width:${pct(ok, a.length)}%` }))) : 'No answers', a.filter(([x]) => !x.steps[c].ok).map(([, who]) => who).join(', ')]; }))); })];
}
function one(r, i) {
  const weak = keysOf([r]).flatMap(k => { const w = find(k); return [...weakSkills(r).filter(s => w.skills?.[s]).map(s => [w.skills[s], w]), ...weakAreas(r, w).map(a => [w.areas[a], w])]; }), notes = [r.changed ? 'This report was changed or damaged after it was made. Ask the student for a new one.' : '', r.unknown ? `${many(r.unknown, 'piece', 'pieces')} of work in it could not be found on this site and was left out.` : ''].filter(Boolean);
  return h('section', { class: 'student', id: `student-${i + 1}` }, h('h2', {}, nameOf(r, i)), h('p', { class: 'small' }, [r.cls, r.made ? `Report made ${day(r.made)}` : 'No date'].filter(Boolean).join('. ') + '.'), notes.map(t => h('p', { class: 'note no' }, t)),
    weak.length ? [h('h3', {}, 'Work on this next'), h('ul', {}, weak.map(([t, w]) => h('li', {}, t + '. ', h('a', { href: w.href }, w.t))))] : null,
    r.list.map(k => { const w = find(k), x = r.work[k]; if (!x) return h('details', {}, h('summary', {}, `${w.t}: not started`), p('There is no answer yet.'));
      const facts = [x.used ? `${Math.max(1, Math.round(x.used / 60))} minutes` : '', x.tries > 1 && x.first !== null ? `${x.tries} finished tries: first ${x.first}%, best ${x.best}%` : '', x.on ? day(x.on) : ''].filter(Boolean).join('. ');
      return h('details', { open: list.length === 1 }, h('summary', {}, `${w.t}: ${stateOf(x)}`), facts ? h('p', { class: 'small' }, facts + '.') : null, x.moved ? h('p', { class: 'small' }, `${many(x.moved, 'answer belongs', 'answers belong')} to a step that has changed since.`) : null,
        isExam(w) ? Object.keys(x.areas).length ? table(['Subject', 'Right'], Object.entries(x.areas).map(([a, [q, n]]) => [w.areas[a], `${q} of ${n}`])) : p('This test keeps only the best score.') : table(['Step', 'Right the first time'], w.steps.map((s, n) => [`${n + 1}. ${s}`, mark(x.steps[stepCode(s)])]))); }));
}
function draw() {
  const stamp = day(Date.now()); document.body.classList.toggle('has', list.length > 0);
  if (!list.length) { out.replaceChildren(); return; }
  out.replaceChildren(...[sample ? h('p', { class: 'note' }, h('b', {}, 'This class is made up.'), ' It shows how the page works. Your own reports take its place.') : null,
    h('div', { class: 'row noprint' }, btn('Print', () => print(), 'go'), btn('Save the scores (CSV)', () => download(`hangar-five-scores-${stamp}.csv`, csv(scoreRows(list)), 'text/csv;charset=utf-8')), btn('Save every step (CSV)', () => download(`hangar-five-steps-${stamp}.csv`, csv(stepRows(list)), 'text/csv;charset=utf-8')), btn('Clear the page', () => { list = []; sample = false; told.replaceChildren(p('The page is empty again.')); if (location.hash) history.replaceState(null, '', location.pathname); draw(); })),
    summary(), needs(), list.length > 1 ? steps() : null, h('h2', {}, list.length === 1 ? 'Every step' : 'One student at a time'), list.map(one), h('p', { class: 'small' }, 'This is practice. The report does not prove who did the work, and it is not a certificate.')].flat(9).filter(Boolean));
}
/** A class to try the page with. The same one every time. */
function madeUp() {
  const work = LESSONS.slice(0, 3), names = ['Student A', 'Student B', 'Student C', 'Student D', 'Student E', 'Student F']; let seed = 7; const dice = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  list = names.map((name, i) => { const r = { id: '', name, cls: 'Made-up class', made: Date.now() - i * 36e5, list: work.map(w => w.key), work: {}, skills: {}, unknown: 0, changed: false };
    work.forEach((w, n) => { if (i === 5 && n) return; const half = i === 4, steps = {}; let ok = 0, all = 0; w.steps.forEach((s, j) => { if (half && j > w.steps.length / 2) return; const good = dice() < (j % 5 === 3 ? .4 : .82); steps[stepCode(s)] = { ok: good, tries: good ? 1 : 2 + Math.floor(dice() * 2) }; all++; ok += good; }); const s = half ? null : pct(ok, all); r.work[w.key] = { end: !half, of: w.tasks, used: 700 + Math.round(dice() * 900), on: r.made, tries: 1, score: s, first: s, best: s, steps, areas: {}, moved: 0, n: all }; for (const k of Object.keys(w.skills)) { const now = Math.round(dice() * 4 + 1) * 20; r.skills[k] = { right: Math.round(now / 20), seen: 5, now }; } }); return r; });
  sample = true; told.replaceChildren(); draw();
}

document.getElementById('add').onclick = () => { if (!box.value.trim()) { told.replaceChildren(h('p', { class: 'note no' }, 'Paste a report link first.')); return; } if (add([['', box.value]])) box.value = ''; };
document.getElementById('choose').onclick = () => pickFile.click(); pickFile.onchange = () => { files(pickFile.files); pickFile.value = ''; };
document.getElementById('sample').onclick = madeUp;
for (const id of ['add', 'choose', 'sample']) document.getElementById(id).disabled = false;   // on a slow computer they wait until this page can answer
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); document.body.classList.add('over'); } }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('over'); });
addEventListener('drop', e => { document.body.classList.remove('over'); if (e.dataTransfer?.files.length) { e.preventDefault(); files(e.dataTransfer.files); } });
let shut = []; addEventListener('beforeprint', () => { shut = [...out.querySelectorAll('details:not([open])')]; shut.forEach(d => { d.open = true; }); }); addEventListener('afterprint', () => shut.forEach(d => { d.open = false; }));
const fromLink = () => { if (/^#r=/.test(location.hash)) add([['', location.hash]]); }; addEventListener('hashchange', fromLink); fromLink();
