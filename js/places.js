// The places a student can pick, and who does the work there. The career map and the pay page share it. Designed by Jarret A. Orcutt.
import { EMPLOYERS, STATES } from './employers.js';
import { JOBS } from './data.js';
import { state, save } from './ui.js';

export const PLACES = { US: 'Whole country', ...Object.fromEntries(Object.entries(STATES).sort((a, b) => a[1].localeCompare(b[1]))) };
/** The name inside a sentence: "in the whole country", "in Ohio", "in the District of Columbia". */
export const inPlace = p => p === 'US' ? 'the whole country' : p === 'DC' ? 'the District of Columbia' : STATES[p];
export const money = n => '$' + n.toFixed(2);
export const year = n => '$' + (Math.round(n * 2080 / 100) * 100).toLocaleString('en-US');
export const num = n => n.toLocaleString('en-US');

/** The choice stays on this device, with the rest of the passport. The site never looks up where a student is. */
export const place = () => PLACES[state.place] ? state.place : 'US';
export const setPlace = p => { state.place = PLACES[p] ? p : 'US'; save(); };

/** Employers for one job in one place. The ones whose own pages name such a job come first. */
export function employersFor(job, p = 'US') {
  const { trades, kinds, say } = JOBS[job].find, re = say && new RegExp(say, 'i');
  const named = e => re ? re.test(e.jobs.join(' ')) : false;
  return EMPLOYERS.filter(e => (p === 'US' || e.state === p) && (trades ? e.trades.some(t => trades.includes(t)) : kinds.includes(e.kind)))
    .map(e => ({ e, named: named(e) }))
    .sort((a, b) => b.named - a.named || (p === 'US' ? 0 : a.e.name.localeCompare(b.e.name)));
}
/** The same list on the employer page. */
export const listUrl = (job, p) => { const q = new URLSearchParams(), t = JOBS[job].find.trades; if (p !== 'US' && p !== 'DC') q.set('state', p); if (t) q.set('trade', t[0]); return 'aerospace-employers.html' + (q.size ? '?' + q : ''); };
