// The hologram on every class card. One hidden WebGL canvas draws the cards that are on the screen, one under the other,
// and each card copies its own part of it into a plain canvas. So a card scrolls with the page, and 30 cards need one WebGL context.
// A card asks for its file, holo/<lesson>-c.bin, shortly before it comes on the screen.
import { VS, FS, MAX, read, program, attach, spread, nameTags, still } from './holo.js';
const N = 12000, ROOM = 5, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function cards(list, { wake, picture }) {
  let gl = null; const sheet = document.createElement('canvas'); sheet.width = sheet.height = 4;
  try { gl = window.DecompressionStream && sheet.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true }); } catch { /* the pictures stand in */ }
  const flat = () => { gl = null; for (const c of list) { const v = c.querySelector('.view'); v.style.backgroundImage = `url(${picture(c.querySelector('a').dataset.lesson)})`; v.classList.add('flat'); } };
  let G; if (gl) try { G = program(gl, VS, FS); } catch (e) { console.warn(e); gl = null; }
  if (!gl) { flat(); return { frame() { }, busy: () => false }; }
  sheet.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
  const D = Math.min(devicePixelRatio || 1, 1.75), all = new Map(), names = nameTags(), size = new ResizeObserver(L => { for (const e of L) { const c = all.get(e.target.closest('.cred')); if (c) { c.w = 0; c.flatDone = false; } } wake(); });
  for (const el of list) {
    const id = el.querySelector('a').dataset.lesson, view = el.querySelector('.view'), cv = view.querySelector('canvas'), three = el.querySelector('.plan canvas');
    all.set(el, { el, id, view, cv, g: cv.getContext('2d'), three, state: 0, on: false, born: 0, ex: 0, turn: 0, w: 0, h: 0 }); size.observe(view);
  }
  const ask = c => {
    if (c.state) return; c.state = 1;
    read(c.id + '-c').then(m => { const s = spread(m); c.m = m; c.o = s.o; c.c = s.c; c.b = gl && gl.createBuffer(); if (!gl) return; gl.bindBuffer(gl.ARRAY_BUFFER, c.b); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW); m.data = null; c.state = 2; wake(); }, e => { console.warn('hologram', e); c.state = 3; });
  };
  const near = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { ask(all.get(e.target)); near.unobserve(e.target); } }, { rootMargin: '420px 0px' });
  const seen = new IntersectionObserver(L => { for (const e of L) { const c = all.get(e.target); c.on = e.isIntersecting; if (!c.on) names(c.view, null); } wake(); }, { threshold: .12 });
  for (const el of all.keys()) { near.observe(el); seen.observe(el); }

  // one model in one cell of the sheet: x, y, w, h in pixels, from the top left
  function put(c, x, y, w, h, R, s, o) {
    const u = G.u, H = sheet.height; gl.viewport(x, H - y - h, w, h); gl.scissor(x, H - y - h, w, h);
    gl.uniform4fv(u.OA, c.o); gl.uniform4fv(u.CA, c.c); gl.uniform4fv(u.OB, c.o); gl.uniform4fv(u.CB, c.c); attach(gl, G, c.b, 'A', 1); attach(gl, G, c.b, 'B', 1);
    gl.uniform2fv(u.ra, R); gl.uniform2fv(u.rb, R); gl.uniform2f(u.S, s, s); gl.uniform2f(u.px, 2 / w, 2 / h); gl.uniform2f(u.at, 0, o.y || 0); gl.uniform2f(u.L, o.lx || 0, o.ly || 0); gl.uniform1f(u.mx, 1); gl.uniform1f(u.ex, o.ex || 0); gl.uniform1f(u.t, o.t || 0); gl.uniform1f(u.born, o.born ?? 1); gl.uniform1f(u.scan, o.scan ?? 9); gl.uniform1f(u.hue, o.hue || 0);
    gl.uniform1f(u.glow, 0); gl.uniform1f(u.sz, o.dot); gl.uniform1f(u.gain, o.gain); gl.drawArrays(gl.POINTS, 0, N);
    if (o.glow) { attach(gl, G, c.b, 'A', 12); attach(gl, G, c.b, 'B', 12); gl.uniform1f(u.glow, o.glow); gl.uniform1f(u.sz, o.dot * 15); gl.drawArrays(gl.POINTS, 0, N / 12); }
  }
  const begin = (w, h) => { if (sheet.width < w) sheet.width = w; if (sheet.height < h) sheet.height = h; gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE); gl.useProgram(G.p); };
  // the three small views, drawn once: from the front, from the side and from above
  function plan(c) {
    c.flatDone = true; const r = c.three?.getBoundingClientRect(); if (!r?.width) return; const w = Math.round(c.three.clientWidth * D), h = Math.round(c.three.clientHeight * D), k = Math.floor(w / 3); c.three.width = w; c.three.height = h; begin(w, h);
    const s = Math.min(k * .4 / Math.max(c.m.f[0], .3), h * .4 / Math.max(c.m.f[1], .3), h * .5) * .92; [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]].forEach((R, i) => put(c, i * k, 0, k, h, R, s, { dot: 1.15 * D, gain: .62, t: 0 }));
    const g = c.three.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(sheet, 0, 0, w, h, 0, 0, w, h); c.three.classList.add('in');
  }
  let turn = 0, t = 0;
  return {
    busy: () => [...all.values()].some(c => c.on && (c.state === 1 || c.state === 2 && (c.born < 1 || !c.flatDone))),
    /** Draws the card that is lit and up to four others. With more on the screen, they take turns. */
    frame(P, dt, hot, tilt) {
      if (!gl) return; t += still ? 0 : dt; const L = []; let lit = null;
      for (const c of all.values()) if (c.on && c.state === 2) { c.wait = (c.wait || 0) + dt; c.el === hot ? lit = c : L.push(c); }
      if (!lit && !L.length) return; const todo = L.find(c => !c.flatDone) || (lit && !lit.flatDone ? lit : null); if (todo) plan(todo);
      const some = lit ? [lit] : []; for (let i = 0; i < Math.min(L.length, ROOM - some.length); i++) some.push(L[(turn + i) % L.length]); turn = L.length ? (turn + Math.min(L.length, ROOM - (lit ? 1 : 0))) % L.length : 0;
      let W = 0, H = 0; for (const c of some) { if (!c.w) { c.cw = c.view.clientWidth; c.ch = c.view.clientHeight; c.w = Math.max(2, Math.round(c.cw * D)); c.h = Math.max(2, Math.round(c.ch * D)); c.cv.width = c.w; c.cv.height = c.h; } c.y = H; H += c.h; W = Math.max(W, c.w); }
      begin(W, H);
      for (const c of some) {
        const is = c === lit, step = Math.min(.12, c.wait), m = c.m; c.wait = 0; c.born = still ? 1 : Math.min(1, c.born + step / 1.5); const want = is && !still ? 1 : 0; c.ex += (want - c.ex) * Math.min(1, step * 4.2); if (Math.abs(want - c.ex) < .002) c.ex = want; c.hue = (c.hue || 0) + ((is ? 1 : 0) - (c.hue || 0)) * (still ? 1 : Math.min(1, step * 6)); c.turn += still ? 0 : step * (is ? .1 : .16);
        const k = tilt(c.el), R = [m.v[0] + Math.sin(c.turn * 1.6 + c.y * .01) * .42 + (k ? k.ry * .03 : 0), clamp(m.v[1] - (k ? k.rx * .02 : 0), -1.3, 1.3)], e = c.ex, w = m.f[0] + (m.f[2] - m.f[0]) * e, h = m.f[1] + (m.f[3] - m.f[1]) * e, s = Math.min(c.cw * .455 / w, c.ch * .43 / h), near = clamp(s / Math.min(c.cw * .455 / m.f[0], c.ch * .43 / m.f[1]), .5, 1);
        put(c, 0, c.y, c.w, c.h, R, s * D, { ex: e, t, born: c.born, lx: P.lx * 2 - 1, ly: 1 - P.ly * 2, hue: c.hue, scan: is ? ((t * .5) % 1.6) * 1.6 - 1.2 : 9, dot: clamp(c.cw / 300, .85, 1.35) * D * 1.5 * (.45 + .55 * near), gain: (.92 + c.hue * .3) * (.4 + .6 * near), glow: (.03 + c.hue * .02) * near });
        c.g.globalCompositeOperation = 'copy'; names(c.view, m, R, s, is && e > .45 && c.cw > 230, e, { width: c.cw, height: c.ch });
      }
      for (const c of some) c.g.drawImage(sheet, 0, c.y, c.w, c.h, 0, 0, c.w, c.h);
    }
  };
}
