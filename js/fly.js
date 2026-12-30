// The page where the pointer is a drone. It flies to where you point, scans a hologram when it passes the ring, and gains a wingman for each one.
// Designed by Jarret A. Orcutt, instructional designer.
import { start, read, program, attach, spread, still, MAX } from './holo.js';
import { VS, TS, FS } from './wing.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), root = document.documentElement;
const pic = id => new URL(`../img/class/${id}-1.webp`, import.meta.url).href, holo = start($('#sky'), { picture: pic }); root.classList.add('live');
const legs = $$('.leg[data-part]'), score = $('.score'), pin = $('.pin'), end = $('.leg.end'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches; let got = 0;

// ---------- scanning ----------
const opening = new Map();
function scan(leg) {
  if (leg.classList.contains('got')) return; leg.classList.add('got'); got++; const s = holo.of($('.stage', leg)); if (still) { s.x = .85; holo.wake(); } else opening.set(s, 0);
  score.dataset.n = got; const all = got === legs.length, go = all ? 'See your swarm' : 'Next hologram'; score.textContent = all ? `All ${got} scanned. ${go}` : `${got} of ${legs.length} scanned. ${go}`; for (const l of legs) if (l.classList.contains('got')) $('[data-scan]', l).textContent = go;
  if (wing) { wing.join(); wing.burst(48); } if (got === legs.length) end.classList.add('full');
}
// After a scan the same button, and the count at the bottom, lead to the next hologram that is still waiting.
function onward(i) { const l = [...legs.slice(i + 1), ...legs.slice(0, i + 1)].find(x => !x.classList.contains('got')) || end; l.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); }
const here = () => legs.reduce((b, l, i) => { const d = Math.abs(l.getBoundingClientRect().top); return d < b[1] ? [i, d] : b; }, [0, 1e9])[0];
score.onclick = () => onward(here()); new IntersectionObserver(L => score.classList.toggle('home', L.at(-1).isIntersecting), { threshold: .4 }).observe(end);
for (const [i, leg] of legs.entries()) $('[data-scan]', leg).onclick = () => { if (leg.classList.contains('got')) return onward(i); if (wing && !still) { const r = $('.stage', leg).getBoundingClientRect(); wing.to(r.left + r.width / 2, r.top + r.height / 2, 1.2); setTimeout(() => scan(leg), 650); } else scan(leg); };

// ---------- the drone ----------
let wing = null;
function drones(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null; let P, T, buf = null, m = null, W = 0, H = 0, D = 1, lost = false; const mk = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); return b; };
  try { P = program(gl, VS, FS); T = program(gl, TS, FS); } catch (e) { console.warn(e); return null; } canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; root.classList.remove('piloted'); pin.classList.remove('on'); });
  const N = still ? 0 : 420, dust = new Float32Array(N * 4), dv = new Float32Array(N * 2), tb = mk(dust), td = gl.getAttribLocation(T.p, 'd'); let next = 0;
  const lead = { x: innerWidth * .3, y: innerHeight * .75, vx: 0, vy: 0, r: 0, p: 0 }, crew = [], goal = { x: lead.x, y: lead.y - 40 }; let hold = 0, t = 0;
  read('drone-build').then(x => { m = { ...x, ...spread(x) }; for (let i = 0; i < MAX; i++) if (still) m.o[i * 4 + 3] = 0; buf = mk(x.data); api.ready = true; pilot(); });
  const spray = (x, y, n, s) => { for (let k = 0; k < n && N; k++) { const i = next++ % N, a = Math.random() * 6.283, q = s * (.3 + Math.random()); dust.set([x, y, 1, Math.random()], i * 4); dv[i * 2] = Math.cos(a) * q; dv[i * 2 + 1] = Math.sin(a) * q + s * .2; } };
  const fly = (b, gx, gy, k, c, dt) => { const ax = (gx - b.x) * k - b.vx * c, ay = (gy - b.y) * k - b.vy * c; b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * dt; b.y += b.vy * dt; const q = Math.min(1, dt * 9); b.r += (clamp(b.vx * -.00085, -.75, .75) - b.r) * q; b.p += (clamp(b.vy * -.0006, -.4, .4) - b.p) * q; };
  const api = { lead, crew, ready: false, to(x, y, s = 0) { if (s) hold = s; else if (hold > 0) return; goal.x = x; goal.y = y; if (still) { lead.x = x; lead.y = y; } }, join() { crew.push({ x: Math.random() < .5 ? -80 : innerWidth + 80, y: Math.random() * innerHeight, vx: 0, vy: 0, r: 0, p: 0 }); }, burst(n) { spray(lead.x, lead.y, n, 330); },
    draw(dt) {
      if (lost || !m) return; if (W !== innerWidth || H !== innerHeight) { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 1.5); canvas.width = W * D; canvas.height = H * D; gl.viewport(0, 0, canvas.width, canvas.height); }
      t += still ? 0 : dt; hold -= dt; const n = Math.max(1, Math.ceil(dt / .012)); if (!still) for (let i = 0; i < n; i++) fly(lead, goal.x, goal.y + Math.sin(t * 2.1) * 3, 150, 17, dt / n);
      const big = Math.min(78, 42 + W * .025), v = Math.hypot(lead.vx, lead.vy), full = end.getBoundingClientRect().top < H * .55 && crew.length === legs.length;
      crew.forEach((b, i) => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2) + 1, a = t * .7 + i / crew.length * 6.283, R = Math.min(W * .43, 560), gx = full ? W / 2 + Math.cos(a) * R : lead.x + s * r * big * 1.25, gy = full ? H * .4 + Math.sin(a) * Math.min(H * .34, R * .7) : lead.y + r * big * .62 + Math.sin(t * 1.7 + i * 2) * 5; if (still) { b.x = gx; b.y = gy; } else for (let k = 0; k < n; k++) fly(b, gx, gy, 46 - r * 5, 10.5, dt / n); });
      if (v > 160) spray(lead.x, lead.y + 8, Math.min(5, v / 320), 26); let any = false; for (let i = 0; i < N; i++) { const q = i * 4; if (dust[q + 2] <= 0) continue; any = true; dust[q + 2] = Math.max(0, dust[q + 2] - dt * 1.15); dv[i * 2] *= 1 - dt * 2.2; dv[i * 2 + 1] *= 1 - dt * 2.2; dust[q] += dv[i * 2] * dt; dust[q + 1] += dv[i * 2 + 1] * dt; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
      if (any) { gl.useProgram(T.p); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dust); gl.enableVertexAttribArray(td); gl.vertexAttribPointer(td, 4, gl.FLOAT, false, 0, 0); gl.uniform2f(T.u.px, 2 / W, 2 / H); gl.uniform1f(T.u.sz, 4.2 * D); gl.drawArrays(gl.POINTS, 0, N); gl.disableVertexAttribArray(td); }
      const u = P.u; gl.useProgram(P.p); gl.uniform4fv(u.OA, m.o); gl.uniform4fv(u.CA, m.c); gl.uniform2f(u.px, 2 / W, 2 / H); gl.uniform1f(u.t, t); const one = (b, size, step, sz, gain, yaw) => { attach(gl, P, buf, 'A', step); gl.uniform2f(u.at, b.x * 2 / W - 1, 1 - b.y * 2 / H); gl.uniform3f(u.att, b.r, .5 + b.p, yaw); gl.uniform1f(u.S, size); gl.uniform1f(u.sz, sz * D); gl.uniform1f(u.gain, gain); gl.drawArrays(gl.POINTS, 0, Math.floor(m.n / step)); };
      crew.forEach((b, i) => one(b, big * .58, 14, 1.35, .95, .5 + i)); one(lead, big, 4, 1.45, 1, .6 + lead.vx * .0004);
    } }; return api;
}
wing = drones($('#wing'));

// ---------- pointer, touch and keys ----------
function pilot() { if (fine && !still) root.classList.add('piloted'); score.hidden = false; }
const inside = (e, r) => r.width && Math.hypot(e.x - r.left - r.width / 2, e.y - r.top - r.height / 2) < 78;
addEventListener('pointermove', e => { if (!wing) return; if (e.pointerType === 'mouse') { pin.classList.toggle('on', root.classList.contains('piloted')); pin.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; pin.classList.toggle('link', !!e.target.closest?.('a,button')); } const over = e.target.closest?.('a,button'); wing.to(e.clientX, e.clientY - (over ? 74 : e.pointerType === 'mouse' ? 0 : 60)); }, { passive: true });
addEventListener('pointerdown', e => { wing?.to(e.clientX, e.clientY - (e.target.closest?.('a,button') ? 74 : 0)); if (wing && !e.target.closest?.('a,button')) wing.burst(26); }, { passive: true });
root.addEventListener('pointerleave', () => pin.classList.remove('on'));
document.addEventListener('focusin', e => { if (!wing || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(); wing.to(r.left + r.width / 2, r.top - 46); });
let last = performance.now(), raf = 0; function loop(now) {
  raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; wing?.draw(dt);
  for (const [s, k] of opening) { const v = Math.min(1, k + dt / 1.5); s.x = v * v * (3 - 2 * v) * .85; v < 1 ? opening.set(s, v) : opening.delete(s); }
  if (wing?.ready && !still) for (const leg of legs) if (!leg.classList.contains('got') && inside(wing.lead, $('.stage', leg).getBoundingClientRect())) scan(leg);
}
raf = requestAnimationFrame(loop); if (!holo.gl()) for (const l of legs) l.classList.add('still');
window.Fly = { wing, holo, get got() { return got; } };
