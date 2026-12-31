// One menu for the whole site. It unfolds from the name in the corner, one sheet after the other.
// Without this script the plain links in the header stay as they are.
// Designed by Jarret A. Orcutt, instructional designer.
import { SCHOOLS } from './schools.js';
const root = new URL('../', import.meta.url), here = location, head = document.querySelector('body>header'), brand = head?.querySelector('.brand');
const LIST = [['./', 'Front page'], ['lessons.html', 'All lessons'],
  // every school folds open to its own courses and practice tests
  ...SCHOOLS.map(s => [s.page, s.n, [[s.page, `The whole school, ${s.count} lessons`], ...s.courses.map(([id, n]) => [`${s.page}#${id}`, n]), ...s.tests.map(([u, n]) => [u, /test/i.test(n) ? n : n + ' practice test'])]]),
  ['', 'Practice', [['./#hangar', '3D hangar'], ['lessons.html#big-job', 'Big jobs'], ['./#drone-test', 'Drone pilot test'], ['./#workshop', 'Drone workshop'], ['./#solder', 'Solder and wire lab'], ['./#quality', 'Quality shop'], ['fly.html', 'Fly the cursor'], ['review.html', 'Review'], ['./#passport', 'Passport']]],
  ['', 'Find work', [['./#pathways', 'Career map'], ['aerospace-jobs.html', 'Pay in every state'], ['aerospace-employers.html', 'Find an employer'], ['manufacturing.html', 'Manufacturing pathways'], ['safety.html', 'Safety center']]],
  ['', 'Teach', [['./#teach', 'Lesson plans and class tools'], ['drone-course.html', '16-week drone course'], ['course-file.html', 'Course file for Canvas or Moodle'], ['schools.html', 'Use it at your school'], ['lab-sheets.html', 'Lab sheets']]],
  ['', 'About', [['about.html', 'About Hangar Five'], ['app.html', 'Get the app'], ['accessibility.html', 'Accessibility']]]];
const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) e.setAttribute(a, v); e.append(...k); return e; };
const at = u => { const a = new URL(u, root), clean = p => p.replace(/index\.html$/, ''); return clean(a.pathname) === clean(here.pathname) && a.hash === here.hash; };

if (brand) {
  const url = u => new URL(u, root).href, sheet = (u, n) => el('a', { href: url(u) }, n);
  const box = el('nav', { id: 'menu', 'aria-label': 'Menu', hidden: '' }), seen = new Set(LIST.flatMap(x => [x, ...(x[2] || [])]).filter(x => x[0]).map(x => url(x[0]))), folds = [];
  // Links that only this page has come first.
  const own = [...head.querySelectorAll('.tools a')].filter(a => !seen.has(a.href) && !LIST.some(x => x[1] === a.textContent.trim() || x[2]?.some(y => y[1] === a.textContent.trim())) && a.textContent.trim() !== 'Open the training').map(a => { const c = sheet(a.getAttribute('href'), a.textContent.trim()); c.href = a.href; c.className = 'own'; return c; });
  for (const [u, n, sub] of LIST) {
    if (!sub) { box.append(sheet(u, n)); continue; }
    const id = 'menu-' + folds.length, b = el('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id }, n), d = el('div', { id, hidden: '' }, ...sub.map(x => sheet(...x))), f = { b, d, u };
    f.set = o => { d.hidden = !o; b.setAttribute('aria-expanded', String(o)); if (o) deal(d); }; folds.push(f);
    // one group is open at a time, and the one you open stays under your finger
    b.addEventListener('click', () => { const o = d.hidden, y = b.getBoundingClientRect().top; for (const x of folds) x.set(x === f && o); box.scrollTop += b.getBoundingClientRect().top - y; if (o) d.scrollIntoView({ block: 'nearest' }); }); box.append(b, d);
  }
  box.firstChild.after(...own);
  const sound = head.querySelector('#sound'); if (sound) { const b = el('button', { type: 'button', class: 'snd' }, sound.textContent); b.addEventListener('click', () => { sound.click(); b.textContent = sound.textContent; }); box.append(b); }
  const deal = d => [...d.children].filter(c => c.matches('a,button')).forEach((c, i) => c.style.setProperty('--i', i));
  deal(box);
  const isOpen = () => !box.hidden, items = () => [...box.querySelectorAll('a,button')].filter(x => x.offsetParent);
  const set = (o, back) => { if (o === isOpen()) return; box.hidden = !o; brand.setAttribute('aria-expanded', String(o)); document.documentElement.classList.toggle('menu-open', o); if (o) { box.style.top = head.getBoundingClientRect().bottom + 'px'; box.querySelectorAll('a').forEach(a => at(a.href) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); const f = folds.find(f => f.u && [here.href, ...[...head.querySelectorAll('.tools a')].map(a => a.href)].some(h => h.split('#')[0] === url(f.u))) || folds.find(f => f.d.querySelector('[aria-current]')); for (const x of folds) x.set(x === f); } else if (back) brand.focus(); };
  brand.setAttribute('role', 'button'); brand.setAttribute('aria-haspopup', 'true'); brand.setAttribute('aria-expanded', 'false'); brand.setAttribute('aria-controls', 'menu'); brand.setAttribute('aria-label', 'Hangar Five menu');
  brand.append(el('i', { class: 'fold', 'aria-hidden': 'true' })); head.after(box); document.documentElement.classList.add('menu');
  brand.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); set(!isOpen()); if (isOpen() && !e.detail) items()[0].focus(); });
  brand.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); set(true); items()[0].focus(); } });
  box.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  box.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const L = items(), i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length].focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); set(false, true); } }, true);
  addEventListener('pointerdown', e => { if (isOpen() && !box.contains(e.target) && !brand.contains(e.target)) set(false); }, true);
  box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget) && !brand.contains(e.relatedTarget)) set(false); });
  addEventListener('hashchange', () => set(false)); addEventListener('resize', () => { if (isOpen()) box.style.top = head.getBoundingClientRect().bottom + 'px'; });
}
