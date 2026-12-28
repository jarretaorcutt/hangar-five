// lab-sheets.html: one printed page for each lesson, from Extra[slug].sheet in extra/<slug>.js. A lesson without one is left out.
// lab-sheets.html#harness shows one sheet. Designed by Jarret A. Orcutt, instructional designer.
import { h, p, btn } from './ui.js';
import { LESSONS } from './classwork.js';
const out = document.getElementById('out'), pick = document.getElementById('pick');
const load = src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = ok; document.head.append(s); });
for (const w of LESSONS) await load(`extra/${w.id}.js`);
const list = LESSONS.map(w => ({ w, s: window.Extra?.[w.id]?.sheet })).filter(x => x.s && Array.isArray(x.s.steps));
/** These words are our own, and they may have <b>. Everything else in them is shown as text. */
const rich = t => String(t).split(/(<b>.*?<\/b>)/).map(x => x.startsWith('<b>') ? h('b', {}, plain(x.slice(3, -4))) : plain(x)), plain = t => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&deg;/g, '°');
const items = (l, tag = 'ul', cls = '') => h(tag, { class: cls }, [].concat(l || []).map(t => h('li', {}, h('span', {}, rich(t)))));
const sheet = ({ w, s }) => h('article', { class: 'sheet', id: w.id }, h('div', { class: 'sheetTop' }, h('div', {}, h('p', { class: 'small' }, `Hangar Five lab sheet. ${w.bay}`), h('h2', {}, w.t)), h('p', { class: 'sheetTime' }, s.time)),
  h('p', { class: 'who' }, ['Name', 'Partner', 'Date'].map(t => h('span', {}, t))), h('p', { class: 'goal' }, h('b', {}, 'Goal: '), rich(s.goal)),
  h('div', { class: 'sheetTwo' }, h('section', {}, h('h3', {}, 'You need'), items(s.need)), h('section', { class: 'safe' }, h('h3', {}, 'Safety first'), items(s.safety))),
  h('h3', {}, 'Do this'), items(s.steps, 'ol'), h('div', { class: 'sheetTwo' }, h('section', {}, h('h3', {}, 'Check your work'), items(s.check, 'ul', 'boxes')), h('section', {}, h('h3', {}, 'Turn in'), p(rich(s.turnIn)), h('p', { class: 'sign' }, h('span', {}, 'Teacher saw it done')))),
  h('footer', {}, 'Designed by Jarret A. Orcutt, instructional designer. jarretaorcutt.github.io/hangar-five'));
function draw() {
  const one = list.find(x => '#' + x.w.id === location.hash), show = one ? [one] : list;
  pick.replaceChildren(...(list.length ? [h('p', {}, h('b', {}, `${list.length} ${list.length === 1 ? 'sheet' : 'sheets'}. `), list.length > 1 ? 'Pick one, or print them all.' : ''), h('div', { class: 'row' }, btn(one ? 'Print this sheet' : list.length === 1 ? 'Print the sheet' : 'Print all sheets', () => print(), 'go'), one && list.length > 1 ? h('a', { class: 'btn', href: '#all' }, 'Show all sheets') : null), h('ul', { class: 'sheetList' }, list.map(({ w }) => h('li', {}, h('a', { href: '#' + w.id, 'aria-current': w === one?.w ? 'true' : null }, w.t))))] : [p('There is no lab sheet yet. Come back soon.')]));
  out.replaceChildren(...show.map(sheet)); [...out.children].forEach(fit); document.documentElement.dataset.ready = String(show.length);
}
/** The biggest letters, from 10.5 down to 8.5 points, with which the sheet fits on one letter page with half-inch margins. */
function fit(el) {
  const copy = el.cloneNode(true); copy.removeAttribute('id'); copy.classList.add('paper'); copy.setAttribute('aria-hidden', 'true'); out.append(copy); let fs = 10.5;
  for (; fs > 8.5; fs -= .25) { copy.style.setProperty('--fs', fs + 'pt'); if (copy.getBoundingClientRect().height <= 9.8 * 96) break; }
  copy.remove(); el.style.setProperty('--fs', fs + 'pt');
}
await Promise.all(['400 16px B612', '700 16px B612', '700 16px "Saira Condensed"'].map(f => document.fonts.load(f))).catch(() => { });
addEventListener('hashchange', () => { draw(); pick.scrollIntoView(); }); draw();
