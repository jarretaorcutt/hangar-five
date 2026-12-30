// The pay page: the numbers of one state next to the country, and one job in every state. Designed by Jarret A. Orcutt.
import { JOBS } from './data.js';
import { GROUPS, figure } from './wages.js';
import { STATES } from './employers.js';
import { PLACES, inPlace, money, num, place, setPlace, employersFor, listUrl } from './places.js';

const $ = id => document.getElementById(id), sel = $('place'), jobs = $('job'), TEN = 10;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const cell = (label, ...x) => { const c = el('td', {}, ...x); c.dataset.l = label; return c; };
const payText = f => f.pay ? `${money(f.pay)} an hour` : 'No published figure';
const jobText = f => f.jobs != null ? num(f.jobs) : f.gap === 'unread' ? 'Not read yet' : 'No published figure';
let all = false;

for (const [k, n] of Object.entries(PLACES)) sel.append(new Option(n, k));
for (const k of Object.keys(GROUPS)) jobs.append(new Option(JOBS[k].n, k));
const ask = new URLSearchParams(location.search).get('state')?.toUpperCase();
sel.value = STATES[ask] ? ask : place(); jobs.value = 'aircraft';

function here() {
  const p = sel.value, us = p === 'US', where = PLACES[p], heads = document.querySelectorAll('#pays th.here');
  heads[0].textContent = where; heads[1].textContent = `Jobs in ${inPlace(p)}`; heads.forEach(x => { x.hidden = us; });
  let none = 0;
  for (const r of document.querySelectorAll('#pays tr[data-job]')) {
    const f = figure(p, r.dataset.job), c = r.querySelectorAll('.here'); if (!f.pay && GROUPS[r.dataset.job]) none++;
    [payText(f), jobText(f)].forEach((t, i) => { c[i].hidden = us; c[i].textContent = us ? '' : t; c[i].dataset.l = heads[i].textContent; });
  }
  $('pays').classList.toggle('two', !us);
  $('said').textContent = us ? 'The table shows the whole country.' : `The table now shows ${inPlace(p)} next to the whole country.${none ? ` ${none} of the 13 jobs ${none === 1 ? 'has' : 'have'} no published pay there.` : ''}`;
  const near = $('near'); near.href = us || p === 'DC' ? 'aerospace-employers.html' : `aerospace-employers.html?state=${p}`; near.textContent = us || p === 'DC' ? 'Open the employer map' : `Open the employers in ${where}`;
}
function rank() {
  const k = jobs.value, L = Object.keys(STATES).map(s => ({ s, ...figure(s, k) })).sort((a, b) => (b.pay || 0) - (a.pay || 0) || STATES[a.s].localeCompare(STATES[b.s])), me = sel.value;
  const shown = L.filter((x, i) => all || i < TEN || x.s === me), missing = L.filter(x => !x.pay).length;
  document.querySelector('#rank tbody').replaceChildren(...shown.map(x => {
    const n = employersFor(k, x.s).length, r = el('tr', { className: x.s === me ? 'me' : '' }, cell('State', el('b', { textContent: STATES[x.s] })), cell('Middle pay', payText(x)), cell('Number of jobs', jobText(x)), cell('Employers we list', n ? el('a', { href: listUrl(k, x.s), textContent: `${n} in ${STATES[x.s]}` }) : 'None yet'));
    return r;
  }));
  $('ranksaid').textContent = `The whole country: ${payText(figure('US', k))}.${missing ? ` ${missing} ${missing === 1 ? 'place has' : 'places have'} no published pay for this job.` : ''}`;
  $('all').hidden = false; $('all').textContent = all ? `Show the top ${TEN}` : `Show all ${L.length}`; $('all').setAttribute('aria-expanded', String(all));
}
sel.addEventListener('change', () => { setPlace(sel.value); const u = new URL(location.href); u.searchParams.delete('state'); history.replaceState(null, '', u); here(); rank(); });
jobs.addEventListener('change', rank);
$('all').addEventListener('click', () => { all = !all; rank(); });
document.body.classList.add('ready'); here(); rank();
