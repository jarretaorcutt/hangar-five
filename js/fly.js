// The page where the pointer is a drone. It flies to where you point, scans a hologram when it passes the ring, and gains a wingman for each one.
// Designed by Jarret A. Orcutt, instructional designer.
import { start, read, program, attach, spread, still, MAX } from './holo.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), root = document.documentElement;
const pic = id => new URL(`../img/class/${id}-1.webp`, import.meta.url).href, holo = start($('#sky'), { picture: pic }); root.classList.add('live');
const legs = $$('.leg[data-part]'), score = $('.score'), pin = $('.pin'), end = $('.leg.end'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches; let got = 0;

// ---------- scanning ----------
const opening = new Map();
function scan(leg) {
  if (leg.classList.contains('got')) return; leg.classList.add('got'); got++; const s = holo.of($('.stage', leg)); if (still) { s.x = .85; holo.wake(); } else opening.set(s, 0);
  score.dataset.n = got; score.textContent = got < legs.length ? `${got} of ${legs.length} scanned` : 'All scanned. Your swarm is complete.'; const b = $('[data-scan]', leg), mine = document.activeElement === b; b.textContent = 'Scanned'; if (mine) $('a', leg).focus({ preventScroll: true }); b.disabled = true;
  if (wing) { wing.join(); wing.burst(48); } if (got === legs.length) end.classList.add('full');
}
for (const leg of legs) $('[data-scan]', leg).onclick = () => { if (wing && !still) { const r = $('.stage', leg).getBoundingClientRect(); wing.to(r.left + r.width / 2, r.top + r.height / 2, 1.2); setTimeout(() => scan(leg), 650); } else scan(leg); };

// ---------- the drone ----------
const VS = `#version 300 es
precision highp float;in vec3 pA,nA;in vec2 iA;uniform vec4 OA[${MAX}],CA[${MAX}];uniform vec2 at,px;uniform vec3 att;uniform float S,t,sz,gain;out vec4 v;
vec3 turn(vec3 p,float ax,float a){float s=sin(a),c=cos(a);return ax<.5?vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c):ax<1.5?vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s):vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void main(){int i=int(iA.x);vec3 p=pA,n=nA;if(OA[i].w!=0.){float a=t*OA[i].w*6.28318*2.;p=CA[i].xyz+turn(p-CA[i].xyz,CA[i].w,a);n=turn(n,CA[i].w,a);}
p=turn(p,1.,att.z);n=turn(n,1.,att.z);p=turn(p,2.,att.x);n=turn(n,2.,att.x);p=turn(p,0.,att.y);n=turn(n,0.,att.y);float z=3.6/(3.6-p.z);gl_Position=vec4(at+p.xy*z*S*px,0.,1.);
float fr=1.-abs(n.z);vec3 sp=.5+.5*cos(6.28318*(n.x*.55+n.y*.8+p.y*.35+t*.05+vec3(0.,.33,.67)));vec3 c=mix(vec3(.86,.94,1.),sp*1.25,.15+.5*fr);float a=(iA.y>.5?.85:.10+.3*fr*fr)*gain*smoothstep(-1.4,.6,p.z+.5);gl_PointSize=sz*z;v=vec4(c*a,a*.8);}`;
const TS = `#version 300 es
precision highp float;in vec4 d;uniform vec2 px;uniform float sz;out vec4 v;void main(){gl_Position=vec4(d.x*px.x-1.,1.-d.y*px.y,0.,1.);gl_PointSize=sz*(.6+d.z*1.1);float a=d.z*d.z*.75;v=vec4((.5+.5*cos(6.28318*(d.w+vec3(0.,.33,.67))))*a+a*.35,a*.4);}`;
const FS = `#version 300 es
precision highp float;in vec4 v;out vec4 o;void main(){o=v*smoothstep(.5,.12,length(gl_PointCoord-.5));}`;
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
