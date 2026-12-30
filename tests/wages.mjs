// Checks the pay numbers, the pay page and the way jobs are matched to employers.  node tests/wages.mjs
import fs from 'node:fs';
import { PAY, WAGES, GROUPS, UNREAD, figure } from '../js/wages.js';
import { JOBS, CLASSES } from '../js/data.js';
import { EMPLOYERS, STATES, TRADES, KINDS } from '../js/employers.js';
import { OUTLINES } from '../js/us-map.js';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), problems = [], bad = x => problems.push(x), money = n => '$' + n.toFixed(2);
const jobs = Object.keys(GROUPS), places = ['US', ...Object.keys(STATES)];

// Every job has a wage group, but the drone pilot has none.
if (Object.keys(JOBS).filter(k => k !== 'pilot').sort().join() !== [...jobs].sort().join()) bad('the jobs and the wage groups do not match');
if (GROUPS.pilot || figure('US', 'pilot').pay) bad('the drone pilot must not have a wage');
if (places.length !== 52 || Object.keys(PAY).sort().join() !== [...places].sort().join()) bad('a state is missing from the pay numbers');

// Gaps are known by name. A new gap, or a number where there was a gap, must be looked at by a person.
const GAPS = { assembler: 'AK DC HI', cnc: 'AK DC HI', drafter: 'AK DC HI MT', mechatronics: 'AR DC DE HI KS RI SD UT VT WV WY', aircraft: 'DC' };
const FAR = ['WA cnc 51.88']; // far from the country, and read again on the official page
let wages = 0, counts = 0;
for (const j of jobs) {
  const none = places.filter(p => !figure(p, j).pay).sort().join(' '); if (none !== (GAPS[j] || '')) bad(`${j}: no wage in "${none}", expected "${GAPS[j] || ''}"`);
  const us = figure('US', j); if (!us.pay || !us.jobs) bad(`${j}: no national number`);
  let sum = 0;
  for (const p of places) {
    const f = figure(p, j);
    if (f.pay != null) { wages++; if (!(f.pay > 12 && f.pay < 90) || Math.abs(f.pay * 100 - Math.round(f.pay * 100)) > 1e-6) bad(`${p} ${j}: the wage ${f.pay} is wrong`); if ((f.pay < us.pay * .5 || f.pay > us.pay * 1.8) && !FAR.includes(`${p} ${j} ${f.pay}`)) bad(`${p} ${j}: ${f.pay} is far from the country, ${us.pay}`); }
    if (f.jobs != null) { counts++; if (!Number.isInteger(f.jobs) || f.jobs < 30 || f.jobs % 10) bad(`${p} ${j}: the count ${f.jobs} is wrong`); if (p !== 'US') sum += f.jobs; }
    else if (!f.gap) bad(`${p} ${j}: a missing count has no reason`);
    else if ((f.gap === 'unread') !== !!UNREAD[j]?.includes(p)) bad(`${p} ${j}: the reason for the gap is wrong`);
  }
  // The states add up to about the whole country, or a column was read wrong.
  if (!UNREAD[j]?.length && (sum > us.jobs * 1.03 || sum < us.jobs * .85)) bad(`${j}: the states add up to ${sum}, the country has ${us.jobs}`);
}
// Numbers read by hand from the official pages.
for (const [p, j, pay, n] of [['US', 'aircraft', 38.4, 138090], ['US', 'testtech', 37.59, 95130], ['US', 'assembler', 22.04, 246970], ['US', 'it', 29.74, 717190], ['NV', 'it', 27.82, null]]) { const f = figure(p, j); if (f.pay !== pay || n && f.jobs !== n) bad(`${p} ${j}: ${f.pay} and ${f.jobs}, expected ${pay} and ${n}`); }
if (!/^\w+ \d{4}$/.test(WAGES.release) || !/^\w+ \d+, \d{4}$/.test(WAGES.checked)) bad('the release month or the date is missing');
for (const s of [WAGES.bls[1], WAGES.pay[1], WAGES.api[1], ...jobs.map(j => GROUPS[j].onet)]) if (!/^https:\/\/(www\.bls\.gov|www\.onetonline\.org)\//.test(s)) bad(`${s} is not an official source`);

// The page without JavaScript says the same as the data.
const html = read('aerospace-jobs.html');
for (const j of jobs) { const row = html.match(new RegExp(`<tr data-job="${j}">.*?</tr>`))?.[0] || '', [pay, n] = PAY.US[j]; if (!row.includes(`>${money(pay)} an hour<`) || !row.includes(`>${n.toLocaleString('en-US')}<`)) bad(`the page row for ${j} is wrong`); }
if (!/<tr data-job="pilot">.*?No published figure/.test(html)) bad('the page must say that drone pilots have no published figure');
if (!html.includes(WAGES.release) || !html.includes(WAGES.checked)) bad('the page does not name the release and the date');
if (!html.includes(`${EMPLOYERS.length} places in ${new Set(EMPLOYERS.map(e => e.state)).size} states`)) bad('the page counts the employers wrong');
const old = read('aerospace-jobs-reno.html'), canon = '<link rel="canonical" href="https://jarretaorcutt.github.io/hangar-five/aerospace-jobs.html">';
if (!old.includes(canon) || !html.includes(canon)) bad('a canonical link is wrong');
if (!/<a [^>]*href="aerospace-jobs\.html"/.test(old)) bad('the Reno page has no link to the new page');
for (const [f, t] of [['aerospace-jobs.html', html], ['aerospace-jobs-reno.html', old]]) { if (/[\u2013\u2014]/.test(t)) bad(`${f}: a long dash`); if (/<script(?![^>]*(src=|ld\+json))/.test(t)) bad(`${f}: an inline script`); for (const [, u] of t.matchAll(/href="(?!https?:|data:|mailto:)([^"#?]+)[^"]*"/g)) if (!u.endsWith('/') && !fs.existsSync(new URL('../' + u, import.meta.url))) bad(`${f}: ${u} is not a file`); }

// Each job finds employers, and the map has every state.
for (const [k, J] of Object.entries(JOBS)) {
  const f = J.find; if (!f || !(f.trades?.every(t => TRADES[t]) || f.loose && f.kinds?.every(t => KINDS[t]))) { bad(`${k}: the employer match is wrong`); continue; }
  const list = EMPLOYERS.filter(e => f.trades ? e.trades.some(t => f.trades.includes(t)) : f.kinds.includes(e.kind)); if (list.length < 25) bad(`${k}: only ${list.length} employers`);
  if (f.say && !list.some(e => new RegExp(f.say, 'i').test(e.jobs.join(' ')))) bad(`${k}: no employer names this job`);
}
for (const [k, c] of Object.entries(CLASSES)) for (const j of c.jobs) if (!JOBS[j]) bad(`${k}: unknown job ${j}`);
for (const s in STATES) if (!OUTLINES[s]?.length) bad(`${s} has no outline`);
if (/Abaris|\bReno\b/.test(read('js/data.js') + read('js/pathways.js'))) bad('Reno or a school is still named in the career map');

console.log(`${wages} wages and ${counts} counts of ${places.length * jobs.length}, ${Object.values(UNREAD).flat().length} counts not read yet`);
console.log(problems.length ? problems.join('\n') : 'ok'); process.exit(problems.length ? 1 : 0);
