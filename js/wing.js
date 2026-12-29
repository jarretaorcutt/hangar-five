// The small drone beside the pointer. It follows, and it bounces off what it meets: words, buttons, cards and the drones that write the name.
// Its canvas is only as big as the drone and its sparks, and moves with it, so it costs almost nothing. Without a mouse it stays away.
import { read, program, attach, spread, still, MAX } from './holo.js';
export const VS = `#version 300 es
precision highp float;in vec3 pA,nA;in vec2 iA;uniform vec4 OA[${MAX}],CA[${MAX}];uniform vec2 at,px;uniform vec3 att;uniform float S,t,sz,gain;out vec4 v;
vec3 turn(vec3 p,float ax,float a){float s=sin(a),c=cos(a);return ax<.5?vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c):ax<1.5?vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s):vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void main(){int i=int(iA.x);vec3 p=pA,n=nA;if(OA[i].w!=0.){float a=t*OA[i].w*6.28318*2.;p=CA[i].xyz+turn(p-CA[i].xyz,CA[i].w,a);n=turn(n,CA[i].w,a);}
p=turn(p,1.,att.z);n=turn(n,1.,att.z);p=turn(p,2.,att.x);n=turn(n,2.,att.x);p=turn(p,0.,att.y);n=turn(n,0.,att.y);float z=3.6/(3.6-p.z);gl_Position=vec4(at+p.xy*z*S*px,0.,1.);
float fr=1.-abs(n.z);vec3 sp=.5+.5*cos(6.28318*(n.x*.55+n.y*.8+p.y*.35+t*.05+vec3(0.,.33,.67)));vec3 c=mix(vec3(.86,.94,1.),sp*1.25,.15+.5*fr);float a=(iA.y>.5?.85:.10+.3*fr*fr)*gain*smoothstep(-1.4,.6,p.z+.5);gl_PointSize=sz*z;v=vec4(c*a,a*.8);}`;
export const TS = `#version 300 es
precision highp float;in vec4 d;uniform vec2 px;uniform float sz;out vec4 v;void main(){gl_Position=vec4(d.x*px.x-1.,1.-d.y*px.y,0.,1.);gl_PointSize=sz*(.6+d.z*1.1);float a=d.z*d.z*.75;v=vec4((.5+.5*cos(6.28318*(d.w+vec3(0.,.33,.67))))*a+a*.35,a*.4);}`;
export const FS = `#version 300 es
precision highp float;in vec4 v;out vec4 o;void main(){o=v*smoothstep(.5,.12,length(gl_PointCoord-.5));}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HARD = '.btn,.replay,.pull span,.cw-x,header .brand,header a:not(.brand),h1,h2,h3,.home-end a', SOFT = '.cred,.shots li,.lab a';
const SIZE = 300, SPAN = 34, R = 19;   // the canvas, the drone and how close it comes, in pixels

/** Starts the drone. holo gives the letters of the name: holo.opening.spots() and holo.opening.knock(x, y). */
export function wing(holo) {
  if (still || !matchMedia('(hover: hover) and (pointer: fine)').matches || navigator.connection?.saveData) return null;
  const cv = document.createElement('canvas'); cv.className = 'wing'; cv.setAttribute('aria-hidden', 'true'); const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  let P, T; try { P = program(gl, VS, FS); T = program(gl, TS, FS); } catch (e) { console.warn(e); return null; }
  const D = Math.min(devicePixelRatio || 1, 1.5), buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); return b; }; cv.width = cv.height = SIZE * D; gl.viewport(0, 0, cv.width, cv.height);
  const N = 160, dust = new Float32Array(N * 4), out = new Float32Array(N * 4), dv = new Float32Array(N * 2), tb = buf(out), td = gl.getAttribLocation(T.p, 'd'); let m = null, mb = null, next = 0, t = 0, last = 0, raf = 0, lost = false;
  const b = { x: -60, y: innerHeight * .4, vx: 0, vy: 0, r: 0, p: 0 }, goal = { x: 0, y: 0 }, api = { b, goal, hits: 0, ready: false, el: cv, on: false }; let walls = [], old = 0, stuck = 0, ghost = 0;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.remove(); });
  const spray = (n, s) => { for (let k = 0; k < n; k++) { const i = next++ % N, a = Math.random() * 6.283, q = s * (.3 + Math.random()); dust.set([b.x, b.y, 1, Math.random()], i * 4); dv[i * 2] = Math.cos(a) * q; dv[i * 2 + 1] = Math.sin(a) * q; } };
  // where everything is. Words are as wide as their letters, not as wide as their line
  const range = document.createRange(), measure = now => {
    old = now; const root = document.querySelector('dialog[open]') || document, was = new Map(walls.map(w => [w.el, w])), H = innerHeight; walls = [];
    for (const el of root.querySelectorAll(HARD + ',' + SOFT)) { const soft = el.matches(SOFT); let r = el.getBoundingClientRect(); if (!r.width || r.bottom < -60 || r.top > H + 60) continue; if (/^H\d$/.test(el.tagName)) { range.selectNodeContents(el); r = range.getBoundingClientRect(); } if (getComputedStyle(el).visibility === 'hidden') continue; walls.push({ el, soft, l: r.left, t: r.top, r: r.right, b: r.bottom, in: was.get(el)?.in }); }
  };
  const hit = (nx, ny, deep, keep) => { b.x += nx * deep; b.y += ny * deep; const v = b.vx * nx + b.vy * ny; if (v >= 0) return; b.vx -= (1 + keep) * v * nx; b.vy -= (1 + keep) * v * ny; if (v < -70) { api.hits++; spray(Math.min(16, 4 + -v / 60), 60 + Math.min(170, -v * .3)); b.r = clamp(b.r + nx * .5, -.9, .9); b.p = clamp(b.p + ny * .35, -.6, .6); } };
  const bump = (w, dt) => {
    const x = clamp(b.x, w.l, w.r), y = clamp(b.y, w.t, w.b), dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy), inside = d === 0;
    if (w.soft) { if (d > R + 6) w.in = 0; else if (!w.in && !inside) { w.in = 1; hit(dx / d, dy / d, R + 6 - d, .75); } else w.in = 1; return false; }   // a card gives one bounce, then lets it in
    if (d >= R) return false; if (inside) { const e = [b.x - w.l, w.r - b.x, b.y - w.t, w.b - b.y], k = e.indexOf(Math.min(...e)); hit(k === 0 ? -1 : k === 1 ? 1 : 0, k === 2 ? -1 : k === 3 ? 1 : 0, e[k] + R, .5); } else hit(dx / d, dy / d, R - d, .72); return true;
  };
  // a place inside a word or a button is no place for a drone: it waits beside it
  const free = () => { let x = goal.x + 24, y = goal.y - 26; for (const w of walls) if (!w.soft && x > w.l - R && x < w.r + R && y > w.t - R && y < w.b + R) { const e = [x - w.l, w.r - x, y - w.t, w.b - y], k = e.indexOf(Math.min(...e)); if (k === 0) x = w.l - R - 3; else if (k === 1) x = w.r + R + 3; else if (k === 2) y = w.t - R - 3; else y = w.b + R + 3; } return [clamp(x, 24, innerWidth - 24), clamp(y, 24, innerHeight - 24)]; };
  function step(dt) {
    const [gx, gy] = free(), n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; let touch = false; ghost -= dt;
    for (let i = 0; i < n; i++) {
      b.vx += ((gx - b.x) * 58 - b.vx * 9.5) * h; b.vy += ((gy + Math.sin(t * 2.3) * 3 - b.y) * 58 - b.vy * 9.5) * h; const v = Math.hypot(b.vx, b.vy); if (v > 2100) { b.vx *= 2100 / v; b.vy *= 2100 / v; } b.x += b.vx * h; b.y += b.vy * h;
      if (ghost <= 0) { for (const w of walls) if (bump(w, h)) touch = true; const L = holo.opening?.spots?.(); if (L && !document.querySelector('dialog[open]')) { let best = null, bd = (R - 3) ** 2; for (const s of L) { const dx = b.x - s[0], dy = b.y - s[1] + scrollY, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [dx, dy, s]; } } if (best) { const d = Math.sqrt(bd) || 1, v0 = Math.hypot(b.vx, b.vy); hit(best[0] / d, best[1] / d, R - 3 - d, .7); touch = true; if (v0 > 90) holo.opening.knock(best[2][0], best[2][1] - scrollY, Math.min(1, v0 / 700)); } } }
    }
    // something stands in the way for good: fly over it
    stuck = touch && Math.hypot(gx - b.x, gy - b.y) > 30 ? stuck + dt : 0; if (stuck > .45) { ghost = .5; stuck = 0; }
    const q = Math.min(1, dt * 8); b.r += (clamp(b.vx * -.0011, -.8, .8) - b.r) * q; b.p += (clamp(b.vy * -.0008, -.45, .45) - b.p) * q; if (Math.hypot(b.vx, b.vy) > 260 && Math.random() < .5) spray(1, 18);
  }
  function draw(dt) {
    const ox = b.x - SIZE / 2, oy = b.y - SIZE / 2; cv.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`; let any = false;
    for (let i = 0; i < N; i++) { const q = i * 4; if (dust[q + 2] > 0) { any = true; dust[q + 2] = Math.max(0, dust[q + 2] - dt * 1.5); dv[i * 2] *= 1 - dt * 2.4; dv[i * 2 + 1] *= 1 - dt * 2.4; dust[q] += dv[i * 2] * dt; dust[q + 1] += dv[i * 2 + 1] * dt; } const x = dust[q] - ox, y = dust[q + 1] - oy, e = clamp((SIZE / 2 - Math.max(Math.abs(x - SIZE / 2), Math.abs(y - SIZE / 2))) / 40, 0, 1); out[q] = x; out[q + 1] = y; out[q + 2] = dust[q + 2] * e; out[q + 3] = dust[q + 3]; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
    if (any) { gl.useProgram(T.p); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, out); gl.enableVertexAttribArray(td); gl.vertexAttribPointer(td, 4, gl.FLOAT, false, 0, 0); gl.uniform2f(T.u.px, 2 / SIZE, 2 / SIZE); gl.uniform1f(T.u.sz, 3.6 * D); gl.drawArrays(gl.POINTS, 0, N); gl.disableVertexAttribArray(td); }
    const u = P.u; gl.useProgram(P.p); gl.uniform4fv(u.OA, m.o); gl.uniform4fv(u.CA, m.c); gl.uniform2f(u.px, 2 / SIZE, 2 / SIZE); gl.uniform1f(u.t, t); attach(gl, P, mb, 'A', 2); gl.uniform2f(u.at, 0, 0); gl.uniform3f(u.att, b.r, .5 + b.p, .6 + b.vx * .0004); gl.uniform1f(u.S, SPAN); gl.uniform1f(u.sz, 1.3 * D); gl.uniform1f(u.gain, 1.15); gl.drawArrays(gl.POINTS, 0, Math.floor(m.n / 2));
  }
  const loop = now => { raf = 0; if (lost || !api.on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!document.hidden) { t += dt; if (now - old > 160) measure(now); step(dt); draw(dt); } raf = requestAnimationFrame(loop); };
  const go = () => { if (!m || raf || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); };
  const show = v => { api.on = v; cv.classList.toggle('on', v); if (v) go(); };
  let asked = false; addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; goal.x = e.clientX; goal.y = e.clientY; if (!asked) { asked = true; b.x = e.clientX < innerWidth / 2 ? -50 : innerWidth + 50; b.y = e.clientY - 120; read('drone-build-c').then(x => { m = { ...x, ...spread(x) }; mb = buf(x.data); document.body.append(cv); api.ready = true; show(true); }, () => { }); return; } if (m && !api.on) show(true);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => m && show(false)); addEventListener('scroll', () => { old = 0; }, { passive: true, capture: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && api.on) { b.vy -= 260; spray(8, 120); } }, { passive: true });
  return api;
}
