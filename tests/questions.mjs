// Checks the Part 107 question bank.  node tests/questions.mjs
import { readFileSync } from 'node:fs';
import { Q, AREAS } from '../js/questions.js';

const LEAST = { r: 80, a: 40, w: 24, l: 14, o: 45 }, SHARES = { r: [29, 48], a: [12, 20], w: [3, 5], l: [1, 2], o: [15, 25] }, MOST_LONGEST = 45;
const bad = [], check = (ok, msg) => { if (!ok) bad.push(msg); };
const text = x => typeof x === 'string' && x.trim().length > 0, plain = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const isReason = (x, choice) => text(x) && x.trim().length >= 20 && !/^(wrong|no|incorrect|not right)[.!]?$/i.test(x.trim()) && plain(x) !== plain(choice);

// counts and shares
for (const [k, n] of Object.entries(LEAST)) { const c = Q.filter(q => q[0] === k).length; check(c >= n, `area ${k}: ${c} questions, needs ${n}`); }
check(Q.length >= 200, `only ${Q.length} questions, needs 200`);
for (const [k, s] of Object.entries(SHARES)) check(AREAS[k]?.[1] === s[0] && AREAS[k]?.[2] === s[1], `the share of area ${k} changed`);

// each question
const seen = new Map(); let longest = 0;
Q.forEach((e, i) => {
  const [a, q, o, why, src, no] = e, at = `question ${i} (${String(q).slice(0, 50)})`;
  check(a in LEAST, `${at}: unknown area ${a}`); check(text(q), `${at}: no text`); check(text(why), `${at}: no explanation`); check(text(src), `${at}: no source`);
  if (!Array.isArray(o) || o.length !== 3 || !o.every(text)) { bad.push(`${at}: needs three choices`); return; }
  check(new Set(o.map(plain)).size === 3, `${at}: two choices are the same`);
  check(Array.isArray(no) && no.length === 2, `${at}: needs two reasons`);
  [1, 2].forEach(j => check(isReason(no?.[j - 1], o[j]), `${at}: no reason for “${o[j]}”`)); check(no?.[0] !== no?.[1], `${at}: both reasons are the same`);
  const k = plain(q); check(!seen.has(k), `${at}: same as question ${seen.get(k)}`); seen.set(k, i);
  if (o[0].length > Math.max(o[1].length, o[2].length)) longest++;
  check(!/[—–]/.test(JSON.stringify(e)), `${at}: has a long dash`);
});
// nearly the same question: the same words in another order, with the same right answer
const bag = q => [...new Set(plain(q[1] + ' ' + q[2][0]).split(' '))].sort().join(' '), bags = new Map();
Q.forEach((q, i) => { const b = bag(q); check(!bags.has(b), `question ${i} repeats question ${bags.get(b)}`); bags.set(b, i); });
const pc = longest / Q.length * 100; check(pc <= MOST_LONGEST, `the right answer is the longest in ${pc.toFixed(1)} percent, most allowed is ${MOST_LONGEST}`);

// charts and weather reports that are made fresh: run the real code with a stand-in for the page
const el = () => ({ innerHTML: '', append() {} });
globalThis.__t = { Q, AREAS, h: el, rand: (a, b) => a + Math.random() * (b - a), pickOne: a => a[Math.floor(Math.random() * a.length)], shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
const code = 'const {Q,AREAS,h,rand,pickOne,shuffle}=globalThis.__t;\n' + readFileSync(new URL('../js/exam.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
const { chartQ, metarQ, fixed, mockTest } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const once = (q, name) => {
  check(q.opts.length === 3 && q.opts.filter(o => o.ok).length === 1, `${name}: needs three choices and one right: ${q.q}`); check(new Set(q.opts.map(o => o.t)).size === 3, `${name}: two choices are the same: ${q.q}`);
  q.opts.forEach(o => check(o.ok || isReason(o.no, o.t), `${name}: no reason for “${o.t}”`)); check(text(q.src) && text(q.why), `${name}: no source or explanation: ${q.q}`); check(!/undefined|NaN/.test(JSON.stringify([q.q, q.why, q.opts])), `${name}: broken text: ${q.q}`);
};
for (let i = 0; i < 4000; i++) { once(chartQ(), 'chart'); once(metarQ(), 'weather report'); }
const spot = [0, 0, 0];
Q.forEach((q, i) => { for (let n = 0; n < 30; n++) { const f = fixed(i); once(f, `question ${i}`); spot[f.opts.findIndex(o => o.ok)]++; f.opts.forEach(o => { const j = q[2].indexOf(o.t); check(o.ok ? j === 0 : o.no === q[5][j - 1], `question ${i}: the reason does not match the choice`); }); } });
const all = spot[0] + spot[1] + spot[2]; check(spot.every(n => n / all > .3 && n / all < .37), `places of the right answer are uneven: ${spot}`);
const m = mockTest(); check(m.length === 60 && Object.entries(SHARES).every(([k, [n]]) => m.filter(q => q.a === k).length === n), 'the mock test does not have the right shares'); check(new Set(m.filter(q => q.id).map(q => q.id)).size === m.filter(q => q.id).length, 'the mock test repeats a question');

const out = [...new Set(bad)]; console.log(out.slice(0, 60).join('\n') || `Ready: ${Q.length} questions (${Object.keys(LEAST).map(k => k + ' ' + Q.filter(q => q[0] === k).length).join(', ')}), a reason for each wrong choice, right answer longest in ${pc.toFixed(1)} percent.`);
process.exit(out.length ? 1 : 0);
