// The employer finder: map, filters and list. Designed by Jarret A. Orcutt.
import { EMPLOYERS, TRADES, KINDS, STATES, MAP, project } from './employers.js';
import { BAYS } from './catalog.js';

const $ = id => document.getElementById(id);
const svg = $('map'), dots = $('dots'), list = $('list'), more = $('more'), form = $('filters');
const NS = 'http://www.w3.org/2000/svg', STEP = 20;
const spots = EMPLOYERS.map(e => ({ e, at: project(e.lat, e.lon, e.state), text: [e.name, e.city, STATES[e.state], e.state, e.what, KINDS[e.kind], ...e.jobs, ...e.trades.map(t => TRADES[t])].join(' ').toLowerCase() }))
  .sort((a, b) => STATES[a.e.state].localeCompare(STATES[b.e.state]) || a.e.name.localeCompare(b.e.name));
// A trade links to its lessons only when the catalog has some. Drones always have the workshop.
const learn = t => BAYS.some(b => b.id === t && b.lessons.length) ? `lessons.html#${t}` : t === 'drones' ? './#workshop' : '';
let picked = null, shown = STEP, focusAt = 0;

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const count = n => `${n} ${n === 1 ? 'employer' : 'employers'}`;

for (const [id, name] of Object.entries(STATES)) {
  if (id === 'DC') continue;
  form.state.append(new Option(`${name} (${EMPLOYERS.filter(e => e.state === id).length})`, id));
}

const start = new URLSearchParams(location.search);
if (STATES[start.get('state')]) form.state.value = start.get('state');
if (TRADES[start.get('trade')]) form.trade.value = start.get('trade');
form.q.value = start.get('q') || '';

function matches() {
  const state = form.state.value, trade = form.trade.value, words = form.q.value.toLowerCase().split(/\s+/).filter(Boolean);
  return spots.filter(s => (!state || s.e.state === state) && (!trade || s.e.trades.includes(trade)) && words.every(w => s.text.includes(w)));
}

/* The map */
function frame() {
  const land = form.state.value && svg.querySelector(`[data-st="${form.state.value}"]`);
  if (!land) return [0, 0, MAP.width, MAP.height];
  const b = land.getBBox(), ratio = MAP.width / MAP.height;
  let w = Math.max(b.width * 1.25, 700), h = Math.max(b.height * 1.25, 480);
  if (w / h > ratio) h = w / ratio; else w = h * ratio;
  return [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h];
}
function drawMap(found) {
  const box = frame(), px = box[2] / (svg.clientWidth || 800), near = 26 * px, groups = [];
  svg.setAttribute('viewBox', box.map(Math.round).join(' '));
  for (const land of svg.querySelectorAll('[data-st]')) land.classList.toggle('on', land.dataset.st === form.state.value);
  for (const s of found) {
    const g = groups.find(g => Math.hypot(g.x - s.at[0], g.y - s.at[1]) < near);
    if (g) g.all.push(s); else groups.push({ x: s.at[0], y: s.at[1], all: [s] });
  }
  groups.sort((a, b) => a.x - b.x);
  focusAt = Math.min(focusAt, Math.max(groups.length - 1, 0));
  dots.replaceChildren(...groups.map((g, i) => {
    const n = document.createElementNS(NS, 'g'), many = g.all.length > 1, first = g.all[0].e;
    const name = many ? `${count(g.all.length)} near ${first.city}, ${STATES[first.state]}` : `${first.name}, ${first.city}, ${STATES[first.state]}`;
    const on = !!picked && g.all.some(s => picked.has(s.e.id));
    n.setAttribute('role', 'button'); n.setAttribute('aria-label', name); n.setAttribute('aria-pressed', on);
    n.setAttribute('tabindex', i === focusAt ? 0 : -1); n.setAttribute('transform', `translate(${g.x} ${g.y}) scale(${px})`);
    if (on) n.classList.add('on');
    const add = (tag, a, text) => { const c = document.createElementNS(NS, tag); for (const k in a) c.setAttribute(k, a[k]); if (text) c.textContent = text; n.append(c); };
    add('title', {}, name);
    add('circle', { r: 15, class: 'hit' });
    add('circle', { r: many ? 10.5 : 6.5, class: 'dot' });
    if (many) add('text', { y: 4.2 }, g.all.length);
    n.pick = () => { focusAt = i; picked = on ? null : new Set(g.all.map(s => s.e.id)); shown = STEP; draw(); dots.children[focusAt]?.focus({ preventScroll: true }); if (picked && matchMedia('(max-width: 900px)').matches) $('results').scrollIntoView({ block: 'start' }); };
    return n;
  }));
}
dots.addEventListener('click', ev => { ev.stopPropagation(); ev.target.closest('[role=button]')?.pick(); });
dots.addEventListener('keydown', ev => {
  const all = [...dots.children], i = all.indexOf(ev.target.closest('[role=button]'));
  if (i < 0) return;
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); all[i].pick(); return; }
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[ev.key];
  if (to === undefined) return;
  ev.preventDefault();
  focusAt = (to + all.length) % all.length;
  all.forEach((n, k) => n.setAttribute('tabindex', k === focusAt ? 0 : -1));
  all[focusAt].focus();
});
$('land').addEventListener('click', ev => {
  const st = ev.target.dataset.st;
  if (st && st !== 'DC') { form.state.value = form.state.value === st ? '' : st; change(); }
});

/* The list */
function card({ e }) {
  const trades = el('p', { className: 'trades' }, el('b', { textContent: 'Trades: ' }));
  for (const t of e.trades) {
    const to = learn(t);
    trades.append(to ? el('a', { href: to, textContent: `${TRADES[t]} lessons` }) : el('span', { textContent: TRADES[t] }), ' ');
  }
  const name = el('h3', { textContent: e.name });
  const go = el('a', { className: 'btn', href: e.careers, textContent: 'Official jobs page', rel: 'noopener' });
  go.setAttribute('aria-label', `Official jobs page of ${e.name}, ${e.city}`);
  const from = el('a', { href: e.source, textContent: 'the page we read', rel: 'noopener' });
  from.setAttribute('aria-label', `The page we read about ${e.name}, ${e.city}`);
  const day = new Date(`${e.checked}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return el('li', {}, name,
    el('p', { className: 'where', textContent: `${e.city}, ${STATES[e.state]}. ${KINDS[e.kind]}.` }),
    el('p', { textContent: e.what }),
    el('p', {}, el('b', { textContent: 'Kinds of jobs: ' }), `${e.jobs.join('; ')}.`),
    ...(e.note ? [el('p', { className: 'rule', textContent: e.note })] : []),
    trades,
    el('p', { className: 'links' }, go, el('span', { className: 'small' }, `Checked ${day}: `, from)));
}
function draw() {
  let found = matches();
  if (picked && !found.some(s => picked.has(s.e.id))) picked = null;
  drawMap(found);
  if (picked) found = found.filter(s => picked.has(s.e.id));
  const place = STATES[form.state.value];
  $('results').textContent = count(found.length) + (picked ? ` near ${found[0].e.city}` : place ? ` in ${place}` : '');
  $('empty').hidden = found.length > 0;
  $('empty').textContent = place && !EMPLOYERS.some(e => e.state === form.state.value)
    ? `We have not confirmed an employer in ${place} yet. That does not mean there are none. Try a state next to it.`
    : 'Nothing matches all your choices. Take one choice away.';
  list.replaceChildren(...found.slice(0, shown).map(card));
  more.hidden = found.length <= shown;
  more.textContent = `Show ${Math.min(STEP, found.length - shown)} more`;
  $('clear').hidden = !(picked || form.state.value || form.trade.value || form.q.value);
}
function change() {
  picked = null; shown = STEP; focusAt = 0;
  const p = new URLSearchParams();
  for (const k of ['state', 'trade', 'q']) if (form[k].value.trim()) p.set(k, form[k].value.trim());
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
  draw();
}
form.addEventListener('input', change);
form.addEventListener('submit', ev => ev.preventDefault());
$('clear').addEventListener('click', () => { form.reset(); change(); form.q.focus({ preventScroll: true }); });
more.addEventListener('click', () => { const at = shown; shown += STEP; draw(); list.children[at]?.querySelector('a')?.focus(); });
let wide = 0;
new ResizeObserver(() => { if (svg.clientWidth !== wide) { wide = svg.clientWidth; drawMap(matches()); } }).observe(svg);
document.body.classList.add('ready');
draw();
