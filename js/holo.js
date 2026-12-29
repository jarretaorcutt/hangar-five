// The hologram engine. One canvas behind the page draws a contour backdrop and one hologram, in the .stage nearest the middle of the screen.
// Every lesson has a hologram in holo/<lesson>.bin, sampled from its own 3D parts. tools/holo/pack.py writes them.
const $$ = (s, e = document) => [...e.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const MAX = 34; const STRIDE = 12;
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// On a phone there is no slider: the model comes apart by itself, shows its names, turns, and goes back together, again and again. css/sentinel.css has the same line.
export const alone = matchMedia('(prefers-reduced-motion: no-preference) and (max-width: 760px),(prefers-reduced-motion: no-preference) and (max-height: 500px)');
const WHOLE = 1.3, MOVE = 2.8, HOLD = 4.6, ROUND = WHOLE + MOVE * 2 + HOLD, soft = v => { v = clamp(v, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };   // seconds
const thrifty = navigator.connection?.saveData, small = Math.min(innerWidth, innerHeight) < 700;

// ---------- files: js/holo-read.js unpacks them beside the page, so the page never waits ----------
let worker = null; const asked = {};
export const read = name => new Promise((ok, no) => {
  if (!worker) { worker = new Worker(new URL('./holo-read.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }) => { const all = asked[data.name]; delete asked[data.name]; for (const [y, n] of all) data.error ? n(new Error(data.error)) : y(data); }; worker.onerror = () => Object.values(asked).flat().forEach(q => q[1](new Error('no worker'))); }
  if (asked[name]) return asked[name].push([ok, no]);   // two parts of a page may want the same file
  asked[name] = [[ok, no]]; worker.postMessage(name);
});

// ---------- shaders ----------
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}`;
const SKY = `#version 300 es
precision highp float;out vec4 o;uniform vec2 r,m;uniform float t,s,lines;${NOISE}
void main(){vec2 u=gl_FragCoord.xy/r,p=(u-.5)*vec2(r.x/r.y,1.)*1.5+vec2(0.,-s);float q=n(p*1.3+t*.03),f=n(p*1.1+vec2(q*1.4,t*.02))*.65+n(p*2.6+q)*.28;
vec3 c=mix(vec3(.018,.022,.028),vec3(.075,.092,.112),smoothstep(.25,.85,f));float e=abs(fract(f*15.)-.5),w=smoothstep(.055,.0,e)*lines;c+=vec3(.55,.64,.72)*w*.055*smoothstep(.2,.7,f);
vec2 d=(u-m)*vec2(r.x/r.y,1.);c+=vec3(.16,.19,.22)*exp(-dot(d,d)*7.)*(.35+w);c+=(h(gl_FragCoord.xy)-.5)*.016;o=vec4(c,1.);}`;
// A and B are the model that goes and the one that comes. O: how far a part moves out, and its spin. C: the middle of the part, and the axis.
export const VS = `#version 300 es
precision highp float;in vec3 pA,nA,pB,nB;in vec2 iA,iB;uniform vec4 OA[${MAX}],CA[${MAX}],OB[${MAX}],CB[${MAX}];uniform float mx,ex,t,sz,gain,scan,born,glow,hue;uniform vec2 ra,rb,at,px,S,L;out vec4 v;
float h(float x){return fract(sin(x*12.9898)*43758.5453);}
vec3 rot(vec3 p,vec2 a){float s=sin(a.x),c=cos(a.x);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);s=sin(a.y);c=cos(a.y);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 turn(vec3 p,float ax,float a){float s=sin(a),c=cos(a);return ax<.5?vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c):ax<1.5?vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s):vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void part(inout vec3 p,inout vec3 n,vec4 O,vec4 C){if(O.w!=0.){float a=t*O.w*6.28318;p=C.xyz+turn(p-C.xyz,C.w,a);n=turn(n,C.w,a);}p+=O.xyz*ex;}
void main(){float k=h(float(gl_VertexID%7919)+.5),g=clamp(mx*1.6-k*.6,0.,1.);g=g*g*(3.-2.*g);vec3 a=pA,b=pB,na=nA,nb=nB;part(a,na,OA[int(iA.x)],CA[int(iA.x)]);part(b,nb,OB[int(iB.x)],CB[int(iB.x)]);
a=rot(a,ra);b=rot(b,rb);na=rot(na,ra);nb=rot(nb,rb);vec3 p=mix(a,b,g),N=normalize(mix(na,nb,g)+1e-4);float edge=mix(iA.y,iB.y,step(.5,g)),y=mix(pA.y,pB.y,g);
float w=sin(3.14159*g);p+=w*.42*vec3(sin(k*91.+p.y*3.),sin(k*57.+p.x*3.),sin(k*33.+p.z*3.));
float f=smoothstep(0.,1.,clamp((born*2.5-(y+1.)*.62-k*.22)*3.,0.,1.)),q=6.28318*h(k*71.);p=mix(vec3(cos(q)*(1.1+k),-1.05+.1*sin(q*3.),sin(q)*(1.1+k)),p,f);
float z=3.6/(3.6-min(p.z,2.6)),s=mix(S.x,S.y,g);gl_Position=vec4(at+p.xy*z*s*px,0.,1.);
float fr=1.-abs(N.z),bk=smoothstep(-.4,.2,N.z),dp=smoothstep(-1.1,.9,p.z);vec3 sp=.5+.5*cos(6.28318*(N.x*.55+N.y*.8+p.y*.35+dot(L,p.xy)*.5+t*.03+vec3(0.,.33,.67)));
vec3 col=mix(vec3(.80,.88,.95),sp*1.15,.05+.45*fr*fr+hue*.55);float lit=max(0.,dot(N,normalize(vec3(L*1.4,.9))));
float al=edge>.5?.72:(.05+.34*lit*lit*lit+.2*fr*fr);al*=mix(.3,1.,bk)*mix(.45,1.1,dp);float sw=exp(-pow((y-scan)*26.,2.));sw+=1.6*f*(1.-f)*step(.01,f);col=mix(col,vec3(1.),min(sw,1.));al+=sw*.6;
al*=(1.-.45*w)*mix(.12,1.,f)*gain;gl_PointSize=sz*z*(edge>.5?1.12:1.)*(1.+min(sw,1.)*.4);if(glow>0.){al=glow*mix(.4,1.,edge)*f*(1.-w*.6);gl_PointSize=sz*z;}v=vec4(col,al);}`;
export const FS = `#version 300 es
precision highp float;in vec4 v;out vec4 o;uniform float glow;void main(){float l=length(gl_PointCoord-.5),a=glow>0.?pow(max(0.,1.-l*2.),2.):smoothstep(.5,.16,l);o=vec4(v.rgb,v.a*a);}`;

/** A shader program, with its uniforms and its attributes. */
export function program(gl, a, b) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = gl.getUniformLocation(p, q); } return { p, u, at: Object.fromEntries(['pA', 'nA', 'iA', 'pB', 'nB', 'iB'].map(n => [n, gl.getAttribLocation(p, n)])) }; }
/** Reads the points of one buffer as model A or B. step 16 takes every 16th point. */
export function attach(gl, G, b, s, step) { gl.bindBuffer(gl.ARRAY_BUFFER, b); const q = STRIDE * step; for (const [n, c, k, norm, o] of [['p', 3, gl.SHORT, true, 0], ['n', 3, gl.BYTE, true, 6], ['i', 2, gl.UNSIGNED_BYTE, false, 9]]) { const l = G.at[n + s]; if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, k, norm, q, o); } }
/** Where every part goes when the model comes apart, and how it spins, as the shader wants it. */
export function spread(m) { const o = new Float32Array(MAX * 4), c = new Float32Array(MAX * 4); m.p.forEach((p, i) => { o.set([p[3], p[4], p[5], still ? 0 : p[7]], i * 4); c.set([p[0], p[1], p[2], p[6]], i * 4); }); return { o, c }; }

/** The names of the parts, with a line to each. names(el, null) hides them. */
export function nameTags() {
  const tags = new Map(), shown = new Set();
  const names = (el, m, R, s, show, ex, r) => {
    if (!m) { if (shown.delete(el)) tags.get(el).classList.remove('on'); return; }
    let box = tags.get(el); if (!box) { if (!show) return; box = document.createElement('div'); box.className = 'names'; box.setAttribute('aria-hidden', 'true'); el.append(box); tags.set(el, box); }
    if (box.of !== m) { box.of = m; box.replaceChildren(...m.l.map(([, n]) => { const a = document.createElement('i'), b = document.createElement('span'); b.textContent = n; a.append(document.createElement('u'), b); return a; })); box.wide = [...box.children].map(c => c.lastChild.offsetWidth); }
    box.classList.toggle('on', show); shown[show ? 'add' : 'delete'](el); if (!show || !m.l.length) return;
    const cx = r.width / 2, cy = r.height / 2, sy = Math.sin(R[0]), cy0 = Math.cos(R[0]), st = Math.sin(R[1]), ct = Math.cos(R[1]), most = r.width < 520 ? 4 : 7;
    const L = m.l.slice(0, most).map(([i], k) => { const p = m.p[i], x = p[0] + p[3] * ex, y = p[1] + p[4] * ex, z = p[2] + p[5] * ex, X = x * cy0 + z * sy, Z = -x * sy + z * cy0, Y = y * ct - Z * st, q = y * st + Z * ct, w = 3.6 / (3.6 - Math.min(q, 2.6)); return { k, x: cx + X * w * s, y: cy - Y * w * s, el: box.children[k] }; });
    const mid = L.reduce((a, l) => a + l.x, 0) / L.length; for (const side of [-1, 1]) { const g = L.filter(l => (l.x < mid ? -1 : 1) === side).sort((a, b) => a.y - b.y); let y = 6; for (const [n, l] of g.entries()) { l.ty = clamp(l.y - 34, y, r.height - 34 * (g.length - n)); y = l.ty + 34; const far = clamp(l.x + side * Math.max(46, s * .3), 6, r.width - 6); l.tx = side < 0 ? Math.max(2, far - box.wide[l.k]) : Math.min(far, r.width - box.wide[l.k] - 2); l.jx = side < 0 ? l.tx + box.wide[l.k] + 5 : l.tx - 5; } }
    for (const l of L) { const [u, b] = l.el.children, dx = l.jx - l.x, dy = l.ty + 13 - l.y; b.style.transform = `translate(${l.tx.toFixed(1)}px,${l.ty.toFixed(1)}px)`; u.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad) scaleX(${Math.hypot(dx, dy).toFixed(1)})`; }
    for (let k = most; k < box.children.length; k++) box.children[k].hidden = true;
  };
  names.shown = shown; return names;
}

/** Starts the engine. pictures(id) gives the picture to show where there is no WebGL. */
export function start(canvas, { picture, onframe, first } = {}) {
  const P = { x: innerWidth * .6, y: innerHeight * .35, lx: .6, ly: .35 }, state = new WeakMap(), of = el => state.get(el) || (state.set(el, { yaw: 0, tip: 0, x: 0, drag: 0 }), state.get(el));
  addEventListener('pointermove', e => { P.x = e.clientX; P.y = e.clientY; }, { passive: true });
  // drag to turn, on any stage
  document.addEventListener('pointerdown', e => { const el = e.target.closest?.('.stage'); if (!el) return; const s = of(el); s.drag = 1; s.px = e.clientX; s.py = e.clientY; el.setPointerCapture(e.pointerId); const move = v => { s.yaw += (v.clientX - s.px) * .009; if (v.pointerType === 'mouse') s.tip = clamp(s.tip + (v.clientY - s.py) * .006, -.9, .9); s.px = v.clientX; s.py = v.clientY; wake(); }, end = () => { s.drag = 0; el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); }; el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  document.addEventListener('input', e => { const x = e.target.closest?.('.pull input'); if (x) { of(x.closest('[data-stage]').querySelector('.stage')).x = x.value / 100; wake(); } });
  let gl = null; try { gl = window.DecompressionStream && canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch { /* the pictures stand in */ }
  let stages = [], only = null, W = 1, H = 1, D = 1, raf = 0, last = 0, t = 0, run = true;
  const flat = () => { document.documentElement.classList.add('noholo'); for (const el of stages) if (picture) el.style.backgroundImage = `url(${picture(el.dataset.h)})`; };
  const api = { P, of, wake: () => wake(), refresh() { stages = $$('.stage'); if (!gl) flat(); wake(); }, only(el) { only = el; api.refresh(); }, load: id => gl ? model(id) : null, stop() { run = false; cancelAnimationFrame(raf); raf = 0; }, go() { if (!run) { run = true; last = performance.now(); wake(); } }, get fps() { return fps; }, get now() { return cur; } };
  let fps = 60, dirty = 2; const wake = () => { dirty = 2; if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  // ---------- models ----------
  const models = {}, model = id => models[id] ||= { state: 0, ask() { if (this.state) return this; this.state = 1; read(id).then(m => { Object.assign(this, { ...m, ...spread(m), base: put(m.data), data: null, state: 2 }); wake(); }, e => { console.warn('hologram', e); this.state = 3; }); return this; }, more() { if (this.state !== 2 || this.rich) return; this.rich = 1; read(id + '-2').then(m => { this.extra = put(m.data); this.nx = m.n; this.fade = 0; this.rich = 2; wake(); }, () => { }); } };
  const put = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  let round = null, A, B, quad, cur = null, was = null, mx = 1, ex = 0, born = 0, rich = !thrifty && !small, cap = small ? 1.75 : 1.6;
  const setup = () => { A = program(gl, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', SKY); B = program(gl, VS, FS); quad = put(new Float32Array([-1, -1, 3, -1, -1, 3])); A.at = gl.getAttribLocation(A.p, 'p'); };
  if (gl) try { setup(); } catch (e) { console.warn(e); gl = null; }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl && flat(); gl = null; });
  const size = () => { D = Math.min(devicePixelRatio || 1, cap); W = innerWidth; H = innerHeight; canvas.width = W * D; canvas.height = H * D; gl.viewport(0, 0, canvas.width, canvas.height); };
  const bind = (b, s, step) => attach(gl, B, b, s, step);

  const tags = nameTags();

  // ---------- one picture ----------
  function draw(dt) {
    if (W !== innerWidth || H !== innerHeight || !canvas.width || D !== Math.min(devicePixelRatio || 1, cap)) size();
    gl.disable(gl.BLEND); gl.useProgram(A.p); for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(A.at); gl.vertexAttribPointer(A.at, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(A.u.r, canvas.width, canvas.height); gl.uniform2f(A.u.m, P.lx, 1 - P.ly); gl.uniform1f(A.u.t, t); gl.uniform1f(A.u.lines, intro && !only ? 1 - (intro.near?.() ?? 1) * .9 : 1); gl.uniform1f(A.u.s, scrollY / H * .22); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(A.at);
    let best = null, bd = 1e9; for (const el of only ? [only] : stages) { const r = el.r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - H / 2); if (r.width && r.bottom > -40 && r.top < H + 40 && d < bd) { bd = d; best = el; } }
    for (const el of [...tags.shown]) if (el !== best) tags(el, null);
    // the opening of the front page: the hologram beside the name waits until the swarm is there
    const show = intro && !only ? intro.draw({ W, H, D, P, t, dt }) : 1;
    if (!best) return false; const s = of(best), next = model(best.dataset.h).ask();
    if (first?.contains(best) && show <= 0) { if (next.state === 2 && !warm) { warm = true; gl.useProgram(B.p); gl.uniform1f(B.u.gain, 0); gl.uniform1f(B.u.sz, 1); bind(next.base, 'A', 1); bind(next.base, 'B', 1); gl.drawArrays(gl.POINTS, 0, 64); next.more(); } return true; }
    if (next.state === 2 && next !== cur) { was = cur || next; if (!cur) { born = still ? 1 : 0; mx = 1; } else mx = still ? 1 : 0; cur = next; best.classList.add('lit'); }
    if (!cur) return true;
    mx = Math.min(1, mx + dt / 1.15); born = Math.min(1, born + dt / 1.9); if (mx === 1) was = cur;
    if (alone.matches) { if (s !== round) { round = s; s.c = 0; } if (!s.drag && born === 1) s.c = (s.c + dt) % ROUND; s.x = (soft((s.c - WHOLE) / MOVE) - soft((s.c - WHOLE - MOVE - HOLD) / MOVE)); s.go = Math.sin(s.c / ROUND * 6.28318) * .6; } else if (s.go) { s.go = s.x = 0; }
    const r = best.r, far = only ? 0 : clamp((bd - H * .26) / (H * .42), 0, 1), want = Math.max(s.x, far * .8); ex += (want - ex) * (still ? 1 : Math.min(1, dt * 3.4)); if (Math.abs(want - ex) < .002) ex = want;
    const look = m => [m.v[0] + s.yaw + (s.go || 0) + (still ? 0 : Math.sin(t * .22) * .34) + (P.lx - .5) * .22, clamp(m.v[1] + s.tip + (P.ly - .5) * .18, -1.4, 1.4)];
    const fit = m => { const e = clamp(ex, 0, 1), w = m.f[0] + (m.f[2] - m.f[0]) * e, h = m.f[1] + (m.f[3] - m.f[1]) * e; return Math.min(r.width * .47 / w, r.height * .47 / h) * (alone.matches ? .9 : +best.dataset.size || 1); };
    const a = was, b = cur, sa = fit(a), sb = fit(b), Rb = look(b), u = B.u;
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.useProgram(B.p); gl.uniform4fv(u.OA, a.o); gl.uniform4fv(u.CA, a.c); gl.uniform4fv(u.OB, b.o); gl.uniform4fv(u.CB, b.c);
    gl.uniform1f(u.mx, mx); gl.uniform1f(u.ex, ex); gl.uniform1f(u.t, t); gl.uniform1f(u.born, born); gl.uniform1f(u.scan, still ? 9 : ((t * .24) % 1.9) * 1.5 - 1.1); gl.uniform2f(u.S, sa, sb); gl.uniform2fv(u.ra, look(a)); gl.uniform2fv(u.rb, Rb); gl.uniform2f(u.at, (r.left + r.width / 2) / W * 2 - 1, 1 - (r.top + r.height / 2) / H * 2); gl.uniform2f(u.px, 2 / W, 2 / H); gl.uniform2f(u.L, P.lx * 2 - 1, 1 - P.ly * 2);
    const seen = 1 - far * .85, dot = clamp(sb * Math.max(b.f[0], b.f[1]) / 300, .72, 1.55) * D, both = a.extra && b.extra; if (rich && mx === 1 && born > .6) b.more();
    if (b.extra) b.fade = Math.min(1, (b.fade || 0) + dt / .9); const full = both ? Math.min(a === b ? 1 : a.fade, b.fade) : 0;
    bind(a.base, 'A', 1); bind(b.base, 'B', 1); gl.uniform1f(u.glow, 0); gl.uniform1f(u.sz, dot * (1.75 - .35 * full)); gl.uniform1f(u.gain, seen * (1 - .12 * full)); gl.drawArrays(gl.POINTS, 0, 28000);
    if (full && seen > .5) { bind(a.extra, 'A', 1); bind(b.extra, 'B', 1); gl.uniform1f(u.gain, seen * .8 * full); gl.uniform1f(u.sz, dot * 1.3); gl.drawArrays(gl.POINTS, 0, Math.min(a.nx, b.nx)); }
    // a soft light around the lines
    bind(a.base, 'A', 16); bind(b.base, 'B', 16); gl.uniform1f(u.glow, .021 * seen); gl.uniform1f(u.sz, dot * 34); gl.drawArrays(gl.POINTS, 0, 1750);
    tags(best, b, Rb, sb, ex > .3 && s.x > (alone.matches ? .5 : .2) && mx > .8 && far < .3, ex, r); return true;
  }
  let slow = 0, seenStage = true, tick = 0;
  function loop(now) {
    raf = 0; if (!run) return; const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; t += still ? 0 : dt; const k = still ? 1 : 1 - Math.pow(.91, dt * 60); P.lx += (P.x / innerWidth - P.lx) * k; P.ly += (P.y / innerHeight - P.ly) * k; tick++;
    if (gl && !document.hidden && (seenStage || tick % 2)) {
      seenStage = draw(dt);
      // a slow computer gets fewer pixels first, then fewer points
      if (gap < 200) { fps += (1000 / Math.max(gap, 1) - fps) * .05; slow = fps < 42 ? slow + 1 : 0; if (slow > 50) { slow = 0; fps = 60; if (cap > 1) cap = Math.max(1, cap - .35); else rich = false; } }
    }
    const more = onframe?.(P, dt); if (!still || more || dirty-- > 0 || Object.values(models).some(m => m.state === 1)) raf = requestAnimationFrame(loop);
  }
  if (still) for (const e of ['scroll', 'resize', 'pointermove']) addEventListener(e, wake, { passive: true });
  let intro = null, warm = false; api.gl = () => gl; api.intro = v => { intro = v; };
  api.refresh(); return api;
}
