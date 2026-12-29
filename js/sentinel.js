// What makes the cards and the class window: the security film, the tilt, the light, and a class that opens as a hologram over its own card.
import { start, still } from './holo.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PI = Math.PI;
const BASE = new URL('../', import.meta.url), pic = (id, k = 1) => new URL(`img/class/${id}-${k}.webp`, BASE).href;
// The film: fine line rosettes, like the ones on a passport. One pattern for each bay, drawn once; the light only shifts its color.
const SPEC = ['#9fd8ff', '#b9f7d8', '#fff3b8', '#ffc0a8', '#f3b2ff', '#a9b8ff', '#9fd8ff'];
function film(n) {
  const c = document.createElement('canvas'), W = 600, H = 840; c.width = W; c.height = H; const g = c.getContext('2d'), s = g.createLinearGradient(0, 0, W, H * .4); SPEC.forEach((x, i) => s.addColorStop(i / 6, x)); g.strokeStyle = s; g.lineWidth = 1.4; g.scale(1, 1);
  const line = (a, b, d, f) => { for (let i = a; i <= b; i += d) { const [x, y] = f(i); g[i === a ? 'moveTo' : 'lineTo'](x * 2, y * 2); } }; g.beginPath();
  for (let k = 0; k < 26; k++) line(0, 180, 1, a => { const t = a / 90 * PI, r = (66 + k * 1.1) * (1 + .3 * Math.sin(n * t + k * .12) * Math.cos(k * .05)); return [200 + r * Math.cos(t), 196 + r * Math.sin(t)]; });
  for (let k = 0; k < 16; k++) line(-4, 304, 6, x => [x, 18 + k * 3 + 9 * Math.sin(x / 300 * PI * n + k * .35)]);
  for (let k = 0; k < 20; k++) line(-4, 304, 6, x => [x, 330 + k * 4 + 11 * Math.sin(x / 300 * PI * (n - 1) + k * .3)]);
  g.stroke(); return new Promise(r => c.toBlob(b => r(`url(${URL.createObjectURL(b)})`)));
}
const ROSE = [5, 7, 6, 9, 8], films = [], dress = async (el, i) => { el.style.setProperty('--film', await (films[i] ||= film(ROSE[i % 5]))); };
export let holo = null;
export function sentinel() {
  // ---------- light and tilt ----------
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches, near = new Set(), cards = new Map(); let hot = null, sig = '', deck = null;
  const seen = new IntersectionObserver(L => { for (const e of L) { if (e.isIntersecting) { dress(e.target, +e.target.dataset.film || 0); near.add(e.target); sig = ''; } else near.delete(e.target); } }, { rootMargin: '200px' });
  const cardOf = el => cards.get(el) || (cards.set(el, { rx: 0, ry: 0, vx: 0, vy: 0, tx: 0, ty: 0 }), cards.get(el));
  if (fine && !still) document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.cred') || null; if (hot && hot !== el) { const c = cardOf(hot); c.tx = c.ty = 0; hot.classList.remove('hot'); } hot = el; if (!el) return;
    el.classList.add('hot'); const c = cardOf(el), r = el.getBoundingClientRect(); c.tx = (.5 - (e.clientY - r.top) / r.height) * 15; c.ty = ((e.clientX - r.left) / r.width - .5) * 19;
  }, { passive: true });
  const onframe = (P, dt) => {
    const v = ((P.lx * 46 + P.ly * 20 + scrollY * .045) % 100).toFixed(1); if (v !== sig) { sig = v; for (const el of near) { el.style.setProperty('--f', v); el.style.setProperty('--gx', (P.lx * 100).toFixed(1)); } }
    for (const [el, c] of cards) { c.vx = (c.vx + (c.tx - c.rx) * .13) * .74; c.vy = (c.vy + (c.ty - c.ry) * .13) * .74; c.rx += c.vx; c.ry += c.vy; el.style.setProperty('--rx', c.rx.toFixed(2) + 'deg'); el.style.setProperty('--ry', c.ry.toFixed(2) + 'deg'); if (el !== hot && Math.abs(c.rx) + Math.abs(c.ry) + Math.abs(c.vx) + Math.abs(c.vy) < .03) { cards.delete(el); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); } }
    if (deck && !still) { deck.style.setProperty('--ry', ((P.lx - .35) * 14).toFixed(1) + 'deg'); deck.style.setProperty('--x', holo.of($('.stage', win)).x.toFixed(2)); }
  };
  const sky = $('#sky'), home = sky.parentNode; holo = start(sky, { picture: pic, onframe }); $$('[data-film]').forEach(e => seen.observe(e));

  // ---------- a card under the pointer shows its own hologram in its bay ----------
  let wait = 0; const swap = a => { const bay = a.closest('.bay'), st = bay && $('.stage', bay); if (!st || !bay.classList.contains('home-bay') || st.dataset.h === a.dataset.lesson) return; st.dataset.h = a.dataset.lesson; const n = $('.pull span', bay); if (n) n.textContent = $('b', a).textContent; };
  if (fine) document.addEventListener('pointerover', e => { const a = e.target.closest?.('.cred [data-lesson]'); clearTimeout(wait); if (a) { holo.load(a.dataset.lesson)?.ask(); wait = setTimeout(() => swap(a), 140); } });
  document.addEventListener('focusin', e => { const a = e.target.closest?.('.cred [data-lesson]'); if (a) swap(a); });

  // ---------- the class window ----------
  let all = null, win = null, back = null; const load = () => all ||= import('./catalog.js').then(({ BAYS }) => BAYS.flatMap((b, i) => b.lessons.map(l => ({ ...l, bay: b, i }))).map((l, n) => ({ ...l, no: n + 1 })));
  document.addEventListener('pointerover', load, { once: true, passive: true });
  const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const list = (t, L) => { const u = make(t); u.append(...L.map(x => make('li', '', x))); return u; };
  async function open(id, from) {
    const L = await load(), l = L.find(x => x.id === id); if (!l) return location.assign(from.href);
    if (!win) {
      win = make('dialog', 'class-window'); win.setAttribute('aria-labelledby', 'cw-t');
      win.innerHTML = '<div class="cw-case" data-stage><div class="stage" data-size="1.02"></div><div class="deck" aria-hidden="true"><span class="ly l0"></span><span class="ly l1"><img alt=""></span><span class="ly l2 film"></span><span class="ly l3"></span></div><label class="pull"><span></span><input type="range" min="0" max="100" value="0" aria-label="Pull it apart"><span>Pull it apart</span></label></div><div class="cw-info"></div><button type="button" class="cw-x" aria-label="Close">×</button>';
      document.body.append(win); $('.cw-x', win).onclick = () => win.close(); deck = $('.deck', win);
      win.addEventListener('close', () => { home.prepend(sky); document.documentElement.classList.remove('open'); holo.only(null); back?.focus({ preventScroll: true }); });
    }
    const st = $('.stage', win), info = $('.cw-info', win), n = L[(l.no) % L.length], s = holo.of(st);
    st.dataset.h = id; s.yaw = s.tip = 0; $('.pull span', win).textContent = l.t; const rail = $('.pull input', win); rail.value = 0; s.x = 0; $('.l1 img', win).src = pic(id); dress(deck, l.i);
    const h2 = make('h2', '', l.t); h2.id = 'cw-t'; h2.tabIndex = -1; const go = make('a', 'btn go', 'Open the class'); go.href = new URL(`lessons/${id}.html`, BASE); const nx = make('button', 'btn', 'Next class'); nx.type = 'button'; nx.onclick = () => open(n.id, go);
    const row = make('div', 'row'); row.append(go, nx); const three = make('div', 'three'); for (const k of [1, 2, 3]) { const im = make('img'); im.src = pic(id, k); im.alt = ''; im.width = 720; im.height = 507; im.loading = 'lazy'; im.onerror = () => im.remove(); three.append(im); }
    info.replaceChildren(make('p', 'small', `${l.bay.n}, class ${l.no} of ${L.length}`), h2, make('p', 'goal', l.goal), make('p', 'small', `${l.steps.length} steps. ${l.time}. Free, no account.`), row, three, make('h3', '', 'What you can do after'), list('ul', Object.values(l.skills)), make('h3', '', 'What you do'), list('ol', l.steps)); info.scrollTop = 0;
    if (!win.open) { back = from; win.showModal(); win.prepend(sky); document.documentElement.classList.add('open'); } holo.only(st); h2.focus({ preventScroll: true });
    // the card opens on its own once, so everybody sees what is inside
    if (!still) { const mine = open.n = (open.n || 0) + 1, t0 = performance.now(); let hands = 0; rail.onpointerdown = rail.onkeydown = () => { hands = 1; }; const f = now => { if (hands || mine !== open.n || !win.open) return; const k = clamp((now - t0 - 1100) / 1600, 0, 1), e = k * k * (3 - 2 * k); s.x = e * .8; rail.value = e * 80; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  }
  document.addEventListener('click', e => { const a = e.target.closest?.('.cred a[data-lesson]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); open(a.dataset.lesson, a).catch(() => location.assign(a.href)); });
  return holo;
}
