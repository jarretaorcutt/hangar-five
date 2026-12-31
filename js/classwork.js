// What the class page and the report page share: the list of work, the class link, the report and the CSV.
// Nothing here touches the page or the network. A report travels inside a link (after the #, which a browser never sends to a server) or in a file.
// Designed by Jarret A. Orcutt, instructional designer.
import { BAYS } from './catalog.js';

export const LESSONS = BAYS.flatMap(b => b.lessons.map(l => ({ ...l, key: l.id, bay: b.n, href: `lessons/${l.id}.html` })));
/** An exam shows up once its bank is there. The Part 107 test is older than the banks: it keeps one number, the best score. */
const BANKS = ['shop-ready', 'general', 'airframe', 'powerplant', 'osha-10-construction', 'osha-10-general-industry', 'osha-30-construction', 'osha-30-general-industry'];
export const EXAMS = [{ key: 'x.part107', id: 'part107', t: 'FAA Part 107 practice test', goal: '60 questions. Open the tab Mock test.', bay: 'Exams', href: './#drone-test', areas: {} }];
await Promise.all(BANKS.map(async id => {
  try { const { EXAM: e } = await import(`../exam/${id}.js`); EXAMS.push({ key: 'x.' + id, id, t: e.title, goal: `${e.pick} questions, ${e.minutes} minutes.`, bay: 'Exams', href: `exam.html?id=${id}`, areas: Object.fromEntries(Object.entries(e.areas).map(([k, a]) => [k, a[0]])) }); } catch { /* not built yet */ }
}));
EXAMS.sort((a, b) => a.t < b.t ? -1 : 1);
const ALL = new Map([...LESSONS, ...EXAMS].map(w => [w.key, w]));
export const find = key => ALL.get(key);
export const isExam = w => w.key.startsWith('x.');

// ---------- small checks. Everything from a link or a file goes through them ----------
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
/** One line of plain text. Control letters and the ones that turn the writing direction around are taken out. */
export const line = (v, n = 60) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const int = (v, max) => Number.isFinite(v) && v > 0 ? Math.min(max, Math.round(v)) : 0;
const score = v => Number.isFinite(v) ? Math.round(Math.min(100, Math.max(0, v))) : null;
const date = v => Number.isFinite(v) && v > 1.767e12 && v < Date.now() + 864e5 ? v : 0;   // a school computer can have a wrong clock. Then there is no date
const pair = v => { const n = int(v?.[1], 999); return [Math.min(n, int(v?.[0], 999)), n]; };
export const isDay = s => /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s);
/** The name of a step in an address and in a record. The same as in rig/play.js. */
const slug = t => String(t).toLowerCase().replace(/<[^>]+>|['’]/g, '').replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Four letters that stand for a step, so a report stays short enough for a link. */
export const code = s => { let a = 0x811c9dc5; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0; return (a % 1679616).toString(36).padStart(4, '0'); };
export const stepCode = title => code(slug(title));

// ---------- the class link: class.html#list=harness,x.part107&name=Period+3&due=2027-01-15 ----------
export function classLink(base, { keys, name, due }) {
  const q = [`list=${keys.join(',')}`]; if (name) q.push('name=' + encodeURIComponent(name)); if (due) q.push('due=' + due);
  return `${base}#${q.join('&')}`;
}
export function readClass(hash) {
  const q = new URLSearchParams(hash.replace(/^#/, '')); if (!q.has('list')) return null;
  const asked = [...new Set(q.get('list').split(','))].filter(Boolean).slice(0, 200), keys = asked.filter(k => ALL.has(k)), due = q.get('due') || '';
  return { keys, lost: asked.length - keys.length, name: line(q.get('name') || ''), due: isDay(due) ? due : '' };
}

// ---------- the report of one student ----------
const more = i => /\/more-\d+$/.test(i.id), whole = t => !t.open && !t.left;
/** The last finished try of one thing, or the one they are in the middle of. */
function pick(tries, kind, ref) {
  const all = tries.filter(t => t.kind === kind && t.ref === ref && !t.part), done = all.filter(whole), t = done.at(-1) || all.filter(t => t.done).at(-1);
  return t ? { t, ended: done.length > 0, tries: Math.max(1, done.length), first: done[0]?.score ?? null, best: done.length ? Math.max(...done.map(x => x.score ?? 0)) : null } : null;
}
export function workOf(key, tries, part107 = null) {
  const w = find(key); if (!w) return null;
  if (key === 'x.part107') return part107 === null ? null : { k: key, end: 1, best: part107, score: part107 };
  const p = pick(tries, isExam(w) ? 'exam' : 'lesson', w.id); if (!p) return null; const { t } = p;
  const o = { k: key, end: p.ended ? 1 : 0, of: t.of, used: t.used, on: t.end || t.start, tries: p.tries };
  if (p.ended) Object.assign(o, { score: t.score, first: p.first, best: p.best });
  if (isExam(w)) { o.areas = {}; for (const i of t.items) { const a = i.skill.slice(w.id.length + 1); if (!a) continue; const x = o.areas[a] ||= [0, 0]; x[1]++; if (i.ok) x[0]++; } }
  else o.steps = t.items.filter(i => !more(i)).map(i => code(i.id.split('/')[1] || '') + (i.ok ? '+' : '-') + i.tries).join(' ');
  return o;
}
/** R is window.Record. Only the work on the list goes in, and nothing else this browser knows. */
export function makeReport({ keys, name, cls, id, part107, tries, skills }) {
  const work = keys.map(k => workOf(k, tries, part107)).filter(Boolean), sk = {};
  for (const k of keys) for (const s of Object.keys(find(k)?.skills || {})) if (skills[s]) sk[s] = [skills[s].right, skills[s].seen, Math.round(100 * skills[s].now)];
  return seal({ hangarfive: 'report', v: 1, id, name: line(name), cls: line(cls), made: Date.now(), list: keys, work, skills: sk });
}
const body = r => { const { sum, ...b } = r; return JSON.stringify(b); };
const seal = r => ({ ...r, sum: window.Record.sum(body(r)) });
export const asFile = r => JSON.stringify(r, null, 1) + '\n';
export const pack = r => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(r)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));

/** A report from outside, made safe. Anybody can write one by hand, so only known work, known skills and plain numbers get through. */
export function clean(r) {
  r = obj(r); if (r.hangarfive !== 'report' || !Array.isArray(r.work)) return null;
  const o = { id: /^[\w-]{1,40}$/.test(r.id) ? r.id : '', name: line(r.name), cls: line(r.cls), made: date(r.made), list: [], work: {}, skills: {}, unknown: 0, changed: r.sum !== window.Record.sum(body(r)) };
  o.list = [...new Set((Array.isArray(r.list) ? r.list.slice(0, 200) : []).filter(k => typeof k === 'string' && ALL.has(k)))];
  for (const raw of r.work.slice(0, 200)) {
    const x = obj(raw), w = typeof x.k === 'string' ? ALL.get(x.k) : null; if (!w) { o.unknown++; continue; } if (Object.hasOwn(o.work, w.key)) continue;
    const y = { end: x.end === 1, of: int(x.of, 999), used: int(x.used, 36e4), on: date(x.on), tries: Math.max(1, int(x.tries, 99)), score: score(x.score), first: score(x.first), best: score(x.best), steps: {}, areas: {}, moved: 0 };
    if (isExam(w)) for (const [a, v] of Object.entries(obj(x.areas)).slice(0, 40)) { if (Object.hasOwn(w.areas, a)) { const p = pair(v); if (p[1]) y.areas[a] = p; } }
    else {
      const known = new Set(w.steps.map(stepCode)); let right = 0, n = 0;
      for (const m of (typeof x.steps === 'string' ? x.steps.slice(0, 4000) : '').matchAll(/(?:^| )([a-z0-9]{4})([+-])(\d{1,2})(?= |$)/g)) { if (y.steps[m[1]]) continue; n++; if (m[2] === '+') right++; if (known.has(m[1])) y.steps[m[1]] = { ok: m[2] === '+', tries: Math.max(1, +m[3]) }; else y.moved++; }
      if (n && y.end) y.score = Math.round(100 * right / n);   // the answers decide, not the number somebody wrote beside them
      y.n = n;
    }
    if (!y.end) y.score = y.first = y.best = null;
    if (!o.list.includes(w.key)) o.list.push(w.key); o.work[w.key] = y;
  }
  for (const k of o.list) for (const s of Object.keys(find(k).skills || {})) { const v = obj(r.skills)[s]; if (Object.hasOwn(obj(r.skills), s) && Array.isArray(v)) { const [right, seen] = pair(v), now = score(v[2]); if (seen && now !== null) o.skills[s] = { right, seen, now }; } }
  return o;
}

const LINK = /#r=([\w-]+)/g;
/** Everything a teacher can paste or drop: report links, also many in one text, a report file, or the study file a lesson saves. */
export function readAny(text) {
  const good = [], bad = [], say = 'This is not a Hangar Five report.';
  if (typeof text !== 'string' || !text.trim()) return { good, bad: ['This is empty.'] }; if (text.length > 5e6) return { good, bad: ['This is too big for a report.'] };
  const links = [...text.matchAll(LINK)].slice(0, 1000);
  for (const [, s] of links) { let r = null; try { r = clean(unpack(s)); } catch { /* cut short */ } r ? good.push(r) : bad.push('A link is not complete. Ask the student to copy the whole link again.'); }
  if (links.length) return { good, bad };
  let j = null; try { j = JSON.parse(text.replace(/^\uFEFF/, '').trim()); } catch { return { good, bad: [say] }; }
  if (obj(j).hangarfive === 'record') {
    const f = window.Record.read(text); if (!f.ok) return { good, bad: [f.why] };
    const keys = [...ALL.keys()].filter(k => f.tries.some(t => 'x.' + t.ref === k && t.kind === 'exam' || t.ref === k && t.kind === 'lesson')), r = clean(makeReport({ keys, name: f.who.name, cls: f.who.class, id: '', part107: null, tries: f.tries, skills: window.Record.skills(f.tries) }));
    r.made = f.saved; r.changed = f.changed; return { good: [r], bad };
  }
  const r = clean(j); return r ? { good: [r], bad } : { good, bad: [say] };
}
/** One student handed in twice: the newer report stays. A computer can be shared, so the name counts too. */
export function merge(list, r) {
  const who = x => x.id ? x.id + '|' + x.name.toLowerCase() : x.name ? '|' + x.name.toLowerCase() + '|' + x.cls.toLowerCase() : null, i = who(r) === null ? -1 : list.findIndex(x => who(x) === who(r));
  if (i < 0) { list.push(r); return 'new'; } if (r.made >= list[i].made) { list[i] = r; return 'newer'; } return 'older';
}

// ---------- what a skill needs. The same line the lesson engine draws: under 60 of 100 in the last five answers ----------
export const WEAK = 60;
export const weakSkills = r => Object.entries(r.skills).filter(([, s]) => s.now < WEAK).map(([k]) => k);
export const weakAreas = (r, w) => Object.entries(r.work[w.key]?.areas || {}).filter(([, [a, n]]) => 100 * a / n < WEAK).map(([k]) => k);

// ---------- CSV ----------
/** A cell that starts like a formula could run in a spreadsheet, so it gets a ' in front. */
const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && typeof v !== 'number') s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = rows => '\uFEFF' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
export const day = t => { if (!t) return ''; const d = new Date(t), two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
export const nameOf = (r, i) => r.name || `No name ${i + 1}`;
export const keysOf = list => [...ALL.keys()].filter(k => list.some(r => r.list.includes(k)));
export const scoreRows = list => { const keys = keysOf(list); return [['Student', 'Class', 'Report made', ...keys.map(k => find(k).t + ' (percent)'), 'Needs another lesson'], ...list.map((r, i) => [nameOf(r, i), r.cls, day(r.made), ...keys.map(k => r.work[k]?.score ?? ''), keysOf([r]).flatMap(k => [...weakSkills(r).filter(s => find(k).skills?.[s]).map(s => find(k).skills[s]), ...weakAreas(r, find(k)).map(a => find(k).areas[a])]).join('; ')])]; };
export const stepRows = list => [['Student', 'Class', 'Work', 'Finished', 'Date', 'Minutes', 'Step', 'Right the first time', 'Tries on this step'], ...list.flatMap((r, i) => keysOf([r]).flatMap(k => {
  const w = find(k), x = r.work[k], who = [nameOf(r, i), r.cls, w.t]; if (!x) return [[...who, 'not started', '', '', '', '', '']];
  const base = [...who, x.end ? 'yes' : 'no', day(x.on), x.used ? Math.round(x.used / 60) : ''];
  if (isExam(w)) return Object.keys(x.areas).length ? Object.entries(x.areas).map(([a, [q, n]]) => [...base, w.areas[a], `${q} of ${n}`, '']) : [[...base, 'Best score', x.score ?? '', '']];
  return w.steps.map(s => { const a = x.steps[stepCode(s)]; return [...base, s, a ? a.ok ? 'yes' : 'no' : 'no answer', a ? a.tries : '']; });
}))];
export function download(name, text, type) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); }
export const safeName = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
