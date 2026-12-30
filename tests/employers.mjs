// Checks the employer list and its page.  node tests/employers.mjs   Add --links to open every careers link once.
import fs from 'node:fs';
import { EMPLOYERS, TRADES, KINDS, STATES, project } from '../js/employers.js';

const html = fs.readFileSync(new URL('../aerospace-employers.html', import.meta.url), 'utf8');
const problems = [], bad = (e, why) => problems.push(`${e.id || e.name}: ${why}`);

// The outlines on the page, back to rings of points.
const land = {};
for (const [, st, d] of html.matchAll(/<path data-st="(\w\w)" d="([^"]+)"/g)) {
  land[st] = d.split('z').filter(Boolean).map(ring => {
    const n = ring.match(/-?\d+/g).map(Number), pts = [[n[0], n[1]]];
    for (let i = 2; i < n.length; i += 2) pts.push([pts.at(-1)[0] + n[i], pts.at(-1)[1] + n[i + 1]]);
    return pts;
  });
}
const inside = ([x, y], rings) => rings.reduce((odd, r) => {
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd;
  return odd;
}, false);
const gap = ([x, y], rings) => Math.min(...rings.flatMap(r => r.map((a, i) => {
  const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
})));
const COAST = 10; // map units, about 3 miles, because the outline is simplified at the shore

if (Object.keys(land).length !== 51) problems.push(`the map has ${Object.keys(land).length} outlines, not 51`);
if (EMPLOYERS.length < 150) problems.push(`only ${EMPLOYERS.length} employers`);
const ids = new Set(), places = new Set();
for (const e of EMPLOYERS) {
  for (const k of ['id', 'name', 'city', 'state', 'kind', 'what', 'careers', 'source', 'checked']) if (typeof e[k] !== 'string' || !e[k].trim()) bad(e, `${k} is missing`);
  if (ids.has(e.id)) bad(e, 'the id is used twice'); ids.add(e.id);
  const place = `${e.name}|${e.city}|${e.state}`; if (places.has(place)) bad(e, 'the same place is listed twice'); places.add(place);
  if (!STATES[e.state]) bad(e, 'unknown state');
  if (!KINDS[e.kind]) bad(e, 'unknown kind');
  if (!e.trades?.length || e.trades.some(t => !TRADES[t])) bad(e, 'the trades are wrong');
  if (!e.jobs?.length || e.jobs.some(j => !j.trim())) bad(e, 'the jobs are missing');
  if (!/^\d{4}-\d\d-\d\d$/.test(e.checked) || isNaN(new Date(e.checked))) bad(e, 'the date is wrong');
  for (const k of ['careers', 'source']) { let u; try { u = new URL(e[k]); } catch { } if (u?.protocol !== 'https:') bad(e, `${k} is not an https link`); }
  if (!/[.]$/.test(e.what)) bad(e, 'the sentence has no period');
  if (/[\u2013\u2014]|\S@\S/.test(JSON.stringify(e))) bad(e, 'a dash or an email address is in the text');
  if (!Number.isFinite(e.lat) || !Number.isFinite(e.lon)) bad(e, 'no coordinates');
  else if (land[e.state]) { const at = project(e.lat, e.lon, e.state); if (!inside(at, land[e.state]) && gap(at, land[e.state]) > COAST) bad(e, `the point is outside ${e.state}`); }
}
const states = new Set(EMPLOYERS.map(e => e.state));
if (states.size < 50) problems.push(`only ${states.size} states`);
for (const t in TRADES) if (EMPLOYERS.filter(e => e.trades.includes(t)).length < 25) problems.push(`fewer than 25 places for ${t}`);
// The page says the numbers in words, so they must follow the list.
for (const [, n, s] of html.matchAll(/(\d+) places in (\d+) states/g)) if (+n !== EMPLOYERS.length || +s !== states.size) problems.push(`the page says ${n} places in ${s} states`);
for (const [, n] of html.matchAll(/map of (\d+) U\.S\./g)) if (+n !== EMPLOYERS.length) problems.push(`the page says ${n} employers`);
if (/<script(?![^>]*(src=|ld\+json))/.test(html)) problems.push('an inline script is on the page');
if (/<(script|link|img)[^>]+(src|href)="https?:(?!\/\/jarretaorcutt\.github\.io)/.test(html)) problems.push('the page loads something from another site');
const map = html.match(/<svg id="map"[\s\S]*?<\/svg>/)[0].length;
if (map > 120000) problems.push(`the map is ${map} bytes`);

if (process.argv.includes('--links')) {
  const links = [...new Set(EMPLOYERS.map(e => e.careers))], open = async () => {
    for (let u; (u = links.pop());) {
      try {
        const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }, signal: AbortSignal.timeout(30000) });
        if ([401, 403, 429].includes(r.status)) console.log(`refuses scripts (${r.status}): ${u}`);
        else if (!r.ok) problems.push(`careers link answers ${r.status}: ${u}`);
      } catch (err) { problems.push(`careers link does not open (${err.cause?.code || err.name}): ${u}`); }
    }
  };
  await Promise.all(Array.from({ length: 6 }, open));
}
console.log(`${EMPLOYERS.length} employers, ${states.size} states, map ${Math.round(map / 1000)} KB`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('ok');
