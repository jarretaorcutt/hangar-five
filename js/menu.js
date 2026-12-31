// One menu for the whole site. It unfolds from the name in the corner, one sheet after the other.
// Without this script the plain links in the header stay as they are.
// Designed by Jarret A. Orcutt, instructional designer.
const root = new URL('../', import.meta.url), here = location, head = document.querySelector('body>header'), brand = head?.querySelector('.brand');
const BENCH = [['./#drone-test', 'Drone pilot test'], ['./#workshop', 'Drone workshop'], ['./#solder', 'Solder and wire lab'], ['./#quality', 'Quality shop']];
const LIST = [['./', 'Front page'], ['lessons.html', 'All lessons'], ['manufacturing.html', 'Advanced manufacturing'], ['safety.html', 'Safety center'], ['./#drone-test=mock', 'Part 107 practice test'], ['drone-course.html', '16-week drone course'], ['./#pathways', 'Career map'], ['aerospace-jobs.html', 'Pay in every state'], ['./#hangar', '3D hangar'], ['', 'Practice benches', BENCH], ['lessons.html#big-job', 'Big jobs'], ['review.html', 'Review'], ['./#passport', 'Passport'], ['./#teach', 'Teach'], ['fly.html', 'Fly the cursor'], ['app.html', 'Get the app'], ['about.html', 'About'], ['accessibility.html', 'Accessibility']];
const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) e.setAttribute(a, v); e.append(...k); return e; };
const at = u => { const a = new URL(u, root), clean = p => p.replace(/index\.html$/, ''); return clean(a.pathname) === clean(here.pathname) && a.hash === here.hash; };

if (brand) {
  const url = u => new URL(u, root).href, sheet = (u, n) => el('a', { href: url(u) }, n);
  const box = el('nav', { id: 'menu', 'aria-label': 'Menu', hidden: '' }), seen = new Set(LIST.concat(BENCH).filter(x => x[0]).map(x => url(x[0])));
  // Links that only this page has come first.
  const own = [...head.querySelectorAll('.tools a')].filter(a => !seen.has(a.href) && !LIST.some(x => x[1] === a.textContent.trim()) && a.textContent.trim() !== 'Open the training').map(a => { const c = sheet(a.getAttribute('href'), a.textContent.trim()); c.href = a.href; c.className = 'own'; return c; });
  for (const [u, n, sub] of LIST) {
    if (!sub) { box.append(sheet(u, n)); continue; }
    const b = el('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu-benches' }, n), d = el('div', { id: 'menu-benches', hidden: '' }, ...sub.map(x => sheet(...x)));
    b.addEventListener('click', () => { const o = d.hidden; d.hidden = !o; b.setAttribute('aria-expanded', String(o)); deal(d); }); box.append(b, d);
  }
  box.firstChild.after(...own);
  const sound = head.querySelector('#sound'); if (sound) { const b = el('button', { type: 'button', class: 'snd' }, sound.textContent); b.addEventListener('click', () => { sound.click(); b.textContent = sound.textContent; }); box.append(b); }
  const deal = d => [...d.children].filter(c => c.matches('a,button')).forEach((c, i) => c.style.setProperty('--i', i));
  deal(box);
  const isOpen = () => !box.hidden, items = () => [...box.querySelectorAll('a,button')].filter(x => x.offsetParent);
  const set = (o, back) => { if (o === isOpen()) return; box.hidden = !o; brand.setAttribute('aria-expanded', String(o)); document.documentElement.classList.toggle('menu-open', o); if (o) { box.style.top = head.getBoundingClientRect().bottom + 'px'; box.querySelectorAll('a').forEach(a => at(a.href) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); const s = box.querySelector('#menu-benches [aria-current]'); if (s) { s.parentNode.hidden = false; s.parentNode.previousElementSibling.setAttribute('aria-expanded', 'true'); } } else if (back) brand.focus(); };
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
