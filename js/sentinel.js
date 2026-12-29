// What makes the cards and the class window: the tilt, the light, a hologram on every card, and a class that opens as a hologram over its own card.
import { start, still, alone } from './holo.js';
import { cards as holograms } from './cards.js';
import { wing } from './wing.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const BASE = new URL('../', import.meta.url), pic = (id, k = 1) => new URL(`img/class/${id}-${k}.webp`, BASE).href;
export let holo = null;
export function sentinel() {
  // ---------- light and tilt ----------
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, near = new Set(), cards = new Map(); let hot = null, key = null, mid = null, sig = '', deck = null, holos = null, win = null;
  const seen = new IntersectionObserver(L => { for (const e of L) { if (e.isIntersecting) { near.add(e.target); sig = ''; } else near.delete(e.target); } }, { rootMargin: '200px' });
  const cardOf = el => cards.get(el) || (cards.set(el, { rx: 0, ry: 0, vx: 0, vy: 0, tx: 0, ty: 0 }), cards.get(el));
  if (fine && !still) document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.cred') || null; if (hot && hot !== el) { const c = cardOf(hot); c.tx = c.ty = 0; hot.classList.remove('hot'); } hot = el; if (!el) return;
    el.classList.add('hot'); const c = cardOf(el), r = el.getBoundingClientRect(); c.tx = (.5 - (e.clientY - r.top) / r.height) * 15; c.ty = ((e.clientX - r.left) / r.width - .5) * 19; el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  const onframe = (P, dt) => {
    const v = ((P.lx * 46 + P.ly * 20 + scrollY * .045) % 100).toFixed(1); if (v !== sig) { sig = v; for (const el of near) { el.style.setProperty('--f', v); el.style.setProperty('--gx', (P.lx * 100).toFixed(1)); } }
    if (!win?.open) holos?.frame(P, dt, hot || key || mid, el => cards.get(el));
    for (const [el, c] of cards) { c.vx = (c.vx + (c.tx - c.rx) * .13) * .74; c.vy = (c.vy + (c.ty - c.ry) * .13) * .74; c.rx += c.vx; c.ry += c.vy; el.style.setProperty('--rx', c.rx.toFixed(2) + 'deg'); el.style.setProperty('--ry', c.ry.toFixed(2) + 'deg'); if (el !== hot && Math.abs(c.rx) + Math.abs(c.ry) + Math.abs(c.vx) + Math.abs(c.vy) < .03) { cards.delete(el); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); } }
    if (deck && !still) { deck.style.setProperty('--ry', ((P.lx - .35) * 14).toFixed(1) + 'deg'); deck.style.setProperty('--x', holo.of($('.stage', win)).x.toFixed(2)); }
    return !win?.open && holos?.busy();
  };
  const sky = $('#sky'), home = sky.parentNode; const hero = $('.hero'), sign = $('.sign'); holo = start(sky, { picture: pic, onframe, first: hero });
  // the opening: the airfield, the aircraft and the swarm that writes the name
  if (hero && sign && !still && holo.gl() && !navigator.connection?.saveData) { const no = e => { console.warn('opening', e); document.documentElement.classList.remove('air'); holo.intro(null); }; document.documentElement.classList.add('air'); holo.intro({ draw: () => 0 }); Promise.all([import('./opening.js'), document.fonts.load('80px Michroma')]).then(([m]) => { const o = m.opening(holo.gl(), hero, sign); holo.opening = o; holo.intro(o); const b = $('.replay'); if (b) { b.hidden = false; b.onclick = () => o.again(); } }).catch(no); }
  const pal = holo.gl() ? wing(holo) : null; holo.wing = pal;
  $$('[data-light]').forEach(e => seen.observe(e)); const creds = $$('.cred'); holos = holograms(creds, { wake: holo.wake, picture: pic });
  // without a mouse, the card nearest the middle of the screen lights up. With the keyboard, the one you are on.
  if (!fine) { const pick = () => { let best = null, d = innerHeight * .3; for (const el of creds) { const r = el.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - innerHeight * .52); if (r.height && q < d) { d = q; best = el; } } if (best !== mid) { mid?.classList.remove('hot'); mid = best; mid?.classList.add('hot'); holo.wake(); } }; let w = 0; addEventListener('scroll', () => { clearTimeout(w); w = setTimeout(pick, 110); }, { passive: true }); pick(); }
  document.addEventListener('focusin', e => { const el = e.target.closest?.('.cred'); if (el && e.target.matches(':focus-visible')) { key = el; el.classList.add('hot'); holo.wake(); } }); document.addEventListener('focusout', () => { if (key && key !== mid && key !== hot) key.classList.remove('hot'); key = null; });

  // ---------- the class window ----------
  let all = null, back = null; const load = () => all ||= import('./catalog.js').then(({ BAYS }) => BAYS.flatMap((b, i) => b.lessons.map(l => ({ ...l, bay: b, i }))).map((l, n) => ({ ...l, no: n + 1 })));
  document.addEventListener('pointerover', load, { once: true, passive: true });
  const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const list = (t, L) => { const u = make(t); u.append(...L.map(x => make('li', '', x))); return u; };
  // Four steps from the lab, each with its name and what your hands do. A tap opens the class at that step.
  const inside = async id => {
    const { LAB } = await import('./lab.js'), g = LAB[id]; if (!g) return [];
    const u = make('ul', 'lab'); u.append(...g.map(([n, act, title, task, at]) => { const li = make('li'), a = make('a'), f = make('span', 'shot'), im = make('img'), t = make('span', 'say'); a.href = new URL(`lessons/${id}.html#${at}`, BASE); im.src = new URL(`img/lab/${id}-${n}.webp`, BASE); im.alt = ''; im.width = 800; im.height = 500; im.loading = 'lazy'; im.decoding = 'async'; f.append(im, make('i', '', `Step ${n}`), make('em', '', act)); t.append(make('b', '', title), make('span', '', task)); a.append(f, t); li.append(a); return li; }));
    return [make('h3', '', 'Inside the lab'), u];
  };
  async function open(id, from) {
    const L = await load(), l = L.find(x => x.id === id); if (!l) return location.assign(from.href);
    if (!win) {
      win = make('dialog', 'class-window'); win.setAttribute('aria-labelledby', 'cw-t');
      win.innerHTML = '<div class="cw-case" data-stage><div class="stage" data-size="1.02"></div><div class="deck" aria-hidden="true"><span class="ly l0"></span><span class="ly l1"></span><span class="ly l2"><canvas></canvas></span><span class="ly l3"></span></div><label class="pull"><span></span><input type="range" min="0" max="100" value="0" aria-label="Pull it apart"><span>Pull it apart</span></label></div><div class="cw-info"></div><button type="button" class="cw-x" aria-label="Close">×</button>';
      document.body.append(win); $('.cw-x', win).onclick = () => win.close(); deck = $('.deck', win);
      win.addEventListener('close', () => { home.prepend(sky); if (pal?.ready) document.body.append(pal.el); document.documentElement.classList.remove('open'); holo.only(null); back?.focus({ preventScroll: true }); });
    }
    const st = $('.stage', win), info = $('.cw-info', win), n = L[(l.no) % L.length], s = holo.of(st);
    st.dataset.h = id; s.yaw = s.tip = 0; $('.pull span', win).textContent = l.t; const rail = $('.pull input', win); rail.value = 0; s.x = 0; drawing(id);
    const h2 = make('h2', '', l.t); h2.id = 'cw-t'; h2.tabIndex = -1; const go = make('a', 'btn go', 'Open the class'); go.href = new URL(`lessons/${id}.html`, BASE); const nx = make('button', 'btn', 'Next class'); nx.type = 'button'; nx.onclick = () => open(n.id, go);
    const row = make('div', 'row'); row.append(go, nx); const lab = await inside(id);
    info.replaceChildren(make('p', 'small', `${l.bay.n}, class ${l.no} of ${L.length}`), h2, make('p', 'goal', l.goal), make('p', 'small', `${l.steps.length} steps. ${l.time}. Free, no account. Best on a computer, where you have room to explore in 3D. It works on a phone too.`), row, ...lab, make('h3', '', 'What you can do after'), list('ul', Object.values(l.skills)), make('h3', '', 'What you do'), list('ol', l.steps)); info.scrollTop = 0;
    if (!win.open) { back = from; win.showModal(); win.prepend(sky); if (pal?.ready) win.append(pal.el); document.documentElement.classList.add('open'); } holo.only(st); h2.focus({ preventScroll: true });
    // the card opens on its own once, so everybody sees what is inside
    if (!still && !alone.matches) { const mine = open.n = (open.n || 0) + 1, t0 = performance.now(); let hands = 0; rail.onpointerdown = rail.onkeydown = () => { hands = 1; }; const f = now => { if (hands || mine !== open.n || !win.open) return; const k = clamp((now - t0 - 1100) / 1600, 0, 1), e = k * k * (3 - 2 * k); s.x = e * .8; rail.value = e * 80; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  }
  // the middle layer of the card is the drawing from the class card
  const drawing = id => { const from = $(`.cred [data-lesson="${id}"] .plan canvas`), c = $('.l2 canvas', win), g = c.getContext('2d'); c.width = 300; c.height = 380; if (from?.classList.contains('in')) { const w = from.width / 3, k = Math.min(280 / w, 118 / from.height); for (let i = 0; i < 3; i++) g.drawImage(from, i * w, 0, w, from.height, 150 - w * k / 2, 10 + i * 122, w * k, from.height * k); } };
  document.addEventListener('click', e => { const a = e.target.closest?.('.cred a[data-lesson]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); open(a.dataset.lesson, a).catch(() => location.assign(a.href)); });
  return holo;
}
