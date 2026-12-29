// Page shell: routes on the hash, loads one station at a time, and keeps the practice clock.
import { boot, show, setMuted, isDark, hum } from './engine.js';
import { $, h, btn, state, onChange, addTime, persist, inDemo, today, hm } from './ui.js';
import { STATIONS } from './data.js';
import { BAYS } from './catalog.js';

const LOAD = {
  hangar: () => import('./hub.js'), pathways: () => import('./pathways.js'), 'drone-test': () => import('./coach.js'),
  workshop: () => import('./workshop.js'), solder: () => import('./solder.js'), quality: () => import('./quality.js'),
  passport: () => import('./passport.js'), teach: () => import('./teach.js'), about: () => import('./about.js'), record: () => import('./record.js')
};
const NAMES = { hangar: 'Hangar Five', passport: 'Passport', teach: 'Teach', about: 'About', record: 'Training record', ...Object.fromEntries(STATIONS.map(s => [s.id, s.n])) };
const panel = $('#panel'), hud = $('#hud'), isStation = id => STATIONS.some(s => s.id === id);
const BAY = { solder: 'electrical', quality: 'quality', workshop: 'drones', 'drone-test': 'drones' };
$('#nav').append(...STATIONS.map(s => h('a', { class: 'sta-link', href: '#' + s.id }, s.n)));
boot($('#stage'));
let mod = null, going = 0, view = '';
async function go() {
  // A shared training record travels inside the link: #record=...
  const [raw, ...rest] = location.hash.slice(1).split('='), id = LOAD[raw] ? raw : 'hangar', data = rest.join('=');
  const n = ++going;
  // The front page is not a station: leave the one that is open.
  if (document.body.dataset.view === 'home') { mod?.leave?.(); mod = null; hum.stop(); show(null); view = 'home'; hud.replaceChildren(); panel.replaceChildren(); document.body.className = ''; return; }
  mod?.leave?.(); mod = null; hum.stop(); hud.replaceChildren(); panel.replaceChildren(h('p', { class: 'small' }, 'Opening…'));
  view = document.body.dataset.view = id; document.body.classList.toggle('page', id !== 'hangar' && !isStation(id));
  document.querySelectorAll('header a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#nav [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  document.body.classList.toggle('theme-night', isDark()); guide();
  try {
    await document.fonts?.load?.('700 80px "Saira Condensed"').catch(() => { });
    const m = await LOAD[id](); if (n !== going) return;
    panel.replaceChildren(); panel.scrollTop = 0; mod = m; await m.enter({ panel, hud, stage: $('#stage'), data });
    if (n === going) dispatchEvent(new CustomEvent('hf-ready', { detail: id }));
  } catch (e) { console.error(e); if (n === going) panel.replaceChildren(h('h2', {}, NAMES[id]), h('p', {}, 'This station did not load. Refresh the page to try again.')); }
}
addEventListener('hashchange', go); addEventListener('hf-reload', go);
$('#sound').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') === 'true'; setMuted(on); e.currentTarget.setAttribute('aria-pressed', String(!on)); e.currentTarget.textContent = on ? 'Sound off' : 'Sound on'; });
const count = () => { const k = Object.keys(state.skills).length; $('#pass').textContent = k ? `Passport ${k}` : 'Passport'; };
onChange(count); count();

// ---------- practice clock: runs only while someone is really using a station ----------
const clock = h('span', { class: 'small' });
const total = () => Object.values(state.log[today()] || {}).reduce((a, b) => a + b, 0);
const tellTime = () => { const s = total(); clock.textContent = s >= 60 ? `${hm(s)} of practice today` : 'Practice time is on'; };
function guide() { if (!isStation(view)) return; const id = view; $('#guide').replaceChildren(btn('Show me how', () => import('./tour.js').then(m => m.start([id]))), clock, BAYS.find(b => b.id === BAY[id])?.lessons.length ? h('a', { href: 'lessons.html#' + BAY[id] }, '3D lessons') : null); tellTime(); }
let touched = 0, since = 0; for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(t, e => { if (e.isTrusted) touched = Date.now(); }, { passive: true, capture: true });
setInterval(() => { if (document.hidden || inDemo() || !isStation(view) || Date.now() - touched > 120e3) return; addTime(view, 1); if (++since % 15 === 0) { persist(); tellTime(); } }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); }); addEventListener('pagehide', persist);

window.claude?.hot?.ready ? window.claude.hot.ready(go) : go();
export { show };
