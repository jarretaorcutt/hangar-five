// The 3D engine: one renderer, many worlds. Each station builds a World and hands it to show().
import * as T from './vendor/three.min.js';
export { T };

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isDark = () => true;   // the site has one look, and it is dark
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pickOne = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let renderer, stage, canvas, labelBox, world = null, env = null, ok = false;
let dpr = Math.min(devicePixelRatio || 1, 2), slow = 0, W = 1, H = 1;
const ray = new T.Raycaster(), mouse = new T.Vector2();
const tweens = new Set();

export function boot(stageEl) {
  stage = stageEl; canvas = stage.querySelector('canvas'); labelBox = stage.querySelector('.labels');
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { stage.classList.add('nogl'); return false; }
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  env = makeEnv();
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();
  bindPointer();
  ok = true;
  renderer.setAnimationLoop(frame);
  return true;
}
export const has3d = () => ok;
/** The renderer, for a world that draws itself: a world with draw(renderer) does the whole picture. */
export const gl = () => renderer;
export const size = () => ({ W, H });

function resize() {
  W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
  renderer.setPixelRatio(world?.px ? Math.min(dpr, Math.sqrt(world.px / (W * H))) : dpr); renderer.setSize(W, H, false);
  if (world) { world.camera.aspect = W / H; world.camera.updateProjectionMatrix(); }
}

// Soft studio light for reflections: a pale room with three bright panels.
function makeEnv() {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.SphereGeometry(40, 24, 12), new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.34,.35,.36),vec3(.62,.74,.86),smoothstep(.35,.75,h));gl_FragColor=vec4(c,1.);}'
  })));
  const pane = (x, y, z, w, h, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  pane(0, 26, 6, 30, 12, 7); pane(-24, 12, 10, 10, 20, 4); pane(26, 9, -6, 8, 18, 3);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose();
  return t;
}

export class World {
  constructor({ r = 8, theta = .6, phi = 1.1, target = [0, 1, 0], minR = 2, maxR = 30, minPhi = .15, maxPhi = 1.5, thetaRange = null, fov = 38, bg = '#cfe0ea', fog = null, sun = 2.6, ambient = .55, shadow = 8, sunPos = [6, 11, 7], near = .05, far = 400, sunColor = '#fff3df' } = {}) {
    this.scene = new T.Scene();
    this.scene.background = new T.Color(bg);
    if (fog) this.scene.fog = new T.Fog(fog[0], fog[1], fog[2]);
    this.scene.environment = env; this.scene.environmentIntensity = ambient;
    this.camera = new T.PerspectiveCamera(fov, W / H, near, far);
    this.cam = { r, theta, phi, target: new T.Vector3(...target) };
    this.goal = { r, theta, phi, target: new T.Vector3(...target) };
    this.lim = { minR, maxR, minPhi, maxPhi, thetaRange };
    this.picks = []; this.labels = []; this.ticks = []; this.free = true; this.t = 0;
    const l = this.sun = new T.DirectionalLight(sunColor, sun);
    l.position.set(...sunPos); l.target.position.set(...target);
    l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .02;
    l.shadow.radius = 3;
    const c = l.shadow.camera; c.left = c.bottom = -shadow; c.right = c.top = shadow; c.near = .1; c.far = 80;
    this.scene.add(l, l.target);
  }
  add(...o) { this.scene.add(...o); return o[0]; }
  onTick(f) { this.ticks.push(f); return () => { const i = this.ticks.indexOf(f); if (i >= 0) this.ticks.splice(i, 1); }; }
  // Make an object clickable. The same action must also exist as a button in the panel.
  pickable(obj, fn, tip) { obj.userData.pick = fn; obj.userData.tip = tip; if (!this.picks.includes(obj)) this.picks.push(obj); return obj; }
  unpick(obj) { const i = this.picks.indexOf(obj); if (i >= 0) this.picks.splice(i, 1); }
  clearPicks() { this.picks.length = 0; }
  label(at, text, { cls = '', click = null, dy = 0, far = 1e9 } = {}) {
    const el = document.createElement(click ? 'button' : 'div');
    el.className = 'lbl ' + cls; el.textContent = text;
    if (click) { el.type = 'button'; el.tabIndex = -1; el.addEventListener('click', click); }
    const L = { el, at, dy, far, on: true, set(t) { el.textContent = t; }, remove: () => { el.remove(); const i = this.labels.indexOf(L); if (i >= 0) this.labels.splice(i, 1); } };
    this.labels.push(L); if (world === this) labelBox.append(el);
    return L;
  }
  clearLabels() { [...this.labels].forEach(l => l.remove()); }
  look({ r, theta, phi, target }, now = false) {
    const g = this.goal;
    if (r != null) g.r = r * this.fit();
    if (theta != null) {
      if (!now) { while (theta - this.cam.theta > Math.PI) theta -= 2 * Math.PI; while (theta - this.cam.theta < -Math.PI) theta += 2 * Math.PI; }
      g.theta = theta;
    }
    if (phi != null) g.phi = phi;
    if (target) g.target.set(...target);
    if (now || reduced) { this.cam.r = g.r; this.cam.theta = g.theta; this.cam.phi = g.phi; this.cam.target.copy(g.target); }
  }
  // Tall, narrow stages need the camera further back.
  fit() { const a = W / H; return a < 1.25 ? Math.min(2.1, 1.25 / a) : 1; }
}

export function show(w) {
  if (!ok) { world = w; return; }
  if (world) { world.labels.forEach(l => l.el.remove()); world.exit?.(); }
  world = w; labelBox.replaceChildren(); canvas.style.cursor = '';
  if (!w) return;
  w.labels.forEach(l => labelBox.append(l.el));
  w.camera.aspect = W / H; w.camera.updateProjectionMatrix();
  hover = null; resize();
}
export const current = () => world;

export function tween(ms, f, done, curve = ease) {
  if (reduced) ms = Math.min(ms, 60);
  const t = { t: 0, ms, f, done, curve }; tweens.add(t); return t;
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const moveTo = (o, pos, ms = 600, rot = null) => new Promise(res => {
  const a = o.position.clone(), b = new T.Vector3(...(pos.isVector3 ? pos.toArray() : pos));
  const qa = o.quaternion.clone(), qb = rot ? new T.Quaternion().setFromEuler(new T.Euler(...rot)) : null;
  tween(ms, k => { o.position.lerpVectors(a, b, k); if (qb) o.quaternion.slerpQuaternions(qa, qb, k); }, res);
});

let last = performance.now();
const v = new T.Vector3();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), raw = now - last; last = now;
  if (!world || document.hidden) return;
  // Drop resolution on slow computers rather than dropping frames.
  if (raw > 34 && raw < 400) slow++; else slow = Math.max(0, slow - .5);
  if (slow > 45 && world.ease?.()) { slow = 0; if (world.px) resize(); }
  else if (slow > 45 && dpr > .75) { dpr = Math.max(.75, dpr - .35); slow = 0; resize(); }
  for (const t of [...tweens]) {
    t.t += dt * 1000; const k = clamp(t.t / t.ms, 0, 1); t.f(t.curve(k));
    if (k >= 1) { tweens.delete(t); t.done?.(); }
  }
  world.t += dt;
  for (const f of [...world.ticks]) f(dt, world.t);
  const c = world.cam, g = world.goal, s = 1 - Math.exp(-dt * (world.stiff || 5));
  if (world.free) {
    c.r += (g.r - c.r) * s; c.theta += (g.theta - c.theta) * s; c.phi += (g.phi - c.phi) * s; c.target.lerp(g.target, s);
    world.camera.position.set(c.target.x + c.r * Math.sin(c.phi) * Math.sin(c.theta), c.target.y + c.r * Math.cos(c.phi), c.target.z + c.r * Math.sin(c.phi) * Math.cos(c.theta));
    world.camera.lookAt(c.target);
  }
  world.draw ? world.draw(renderer) : renderer.render(world.scene, world.camera);
  world.camera.updateMatrixWorld();
  for (const l of world.labels) {
    if (l.at.isObject3D) l.at.getWorldPosition(v); else v.copy(l.at);
    v.y += l.dy; const d = v.distanceTo(world.camera.position); v.project(world.camera);
    const vis = l.on && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && d < l.far;
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    if (vis) { const t = l.el.textContent; if (l.wt !== t || l.ww !== W) { l.wt = t; l.ww = W; l.hw = l.el.offsetWidth / 2 + 4; } l.el.style.transform = `translate(${clamp((v.x + 1) * W / 2, l.hw, Math.max(l.hw, W - l.hw)).toFixed(1)}px,${((1 - v.y) * H / 2).toFixed(1)}px) translate(-50%,-50%)`; }
  }
}
// Where a 3D point is on the page, in screen pixels.
export function project(at, w = world) { const q = at.isObject3D ? at.getWorldPosition(new T.Vector3()) : new T.Vector3(...(at.isVector3 ? at.toArray() : at)); q.project(w.camera); const b = canvas.getBoundingClientRect(); return [b.left + (q.x + 1) * b.width / 2, b.top + (1 - q.y) * b.height / 2]; }
// For tests: draw one frame now and return the picture.
export function snap() { if (world) world.draw ? world.draw(renderer) : renderer.render(world.scene, world.camera); return canvas.toDataURL('image/jpeg', .8); }

// ---------- pointer ----------
let hover = null; const pts = new Map(); let drag = null, pinch = 0;
function hitAt(e, list) {
  const b = canvas.getBoundingClientRect();
  mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
  ray.setFromCamera(mouse, world.camera);
  if (!list.length) return null;
  for (const h of ray.intersectObjects(list, true)) {
    let o = h.object, vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false;
    if (!vis) continue;
    while (o && !o.userData.pick) o = o.parent;
    if (o) return { obj: o, point: h.point, uv: h.uv, raw: h.object };
  }
  return null;
}
export const rayTo = plane => ray.ray.intersectPlane(plane, new T.Vector3());
function setHover(h) {
  if (hover === h) return;
  if (hover) glow(hover, 0);
  hover = h; canvas.style.cursor = h ? 'pointer' : '';
  if (h) glow(h, 1);
  const tip = stage.querySelector('.tip');
  tip.textContent = h?.userData.tip || ''; tip.hidden = !h?.userData.tip;
}
export function glow(o, k, color = '#ffffff') {
  o.traverse(m => {
    if (!m.isMesh || !m.material?.emissive || m.userData.noglow) return;
    if (k && !m.userData.glowMat) { m.userData.baseMat = m.material; m.userData.glowMat = m.material.clone(); }
    if (k) { m.material = m.userData.glowMat; m.material.emissive.set(color); m.material.emissiveIntensity = .16 * k; m.material.emissiveMap = null; }
    else if (m.userData.baseMat) { m.material = m.userData.baseMat; m.userData.glowMat = null; m.userData.baseMat = null; }
  });
}
function bindPointer() {
  canvas.addEventListener('pointerdown', e => {
    if (!world) return;
    canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, e);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); drag = null; return; }
    const hit = hitAt(e, world.picks);
    const own = world.onDown?.(hit, e);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, hit, own, moved: false };
  });
  canvas.addEventListener('pointermove', e => {
    if (!world) return;
    if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      zoom(pinch / d); pinch = d; return;
    }
    const tip = stage.querySelector('.tip'), b = stage.getBoundingClientRect();
    tip.style.transform = `translate(${Math.min(e.clientX - b.left + 14, W - 190)}px,${e.clientY - b.top + 16}px)`;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
      if (drag.own) { hitAt(e, []); world.onDrag?.(dx, dy, e, drag); return; }
      if (!world.free || !drag.moved) return;
      const g = world.goal, l = world.lim;
      g.theta -= dx * .006; g.phi = clamp(g.phi - dy * .005, l.minPhi, l.maxPhi);
      if (l.thetaRange) g.theta = clamp(g.theta, l.thetaRange[0], l.thetaRange[1]);
      world.touched = true;
    } else if (e.pointerType === 'mouse') { const h = hitAt(e, world.picks); setHover(h ? h.obj : null); world.onHover?.(h); }
  });
  const up = e => {
    pts.delete(e.pointerId); if (!world || !drag) return;
    const d = drag; drag = null;
    if (d.own) { world.onUp?.(d, e); return; }
    if (!d.moved && d.hit) d.hit.obj.userData.pick?.(d.hit);
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { pts.delete(e.pointerId); if (drag?.own) world?.onUp?.(drag, e); drag = null; });
  canvas.addEventListener('pointerleave', () => { if (!drag) setHover(null); });
  canvas.addEventListener('wheel', e => { if (!world?.free || world.noZoom) return; e.preventDefault(); zoom(1 + clamp(e.deltaY, -120, 120) * .0011); }, { passive: false });
}
function zoom(k) { if (!world?.free) return; const g = world.goal, f = world.fit(); g.r = clamp(g.r * k, world.lim.minR, world.lim.maxR * f); }

// ---------- materials ----------
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const mat = (color, rough = .6, metal = 0, extra = {}) => memo(`${color}|${rough}|${metal}|${JSON.stringify(extra)}`, () => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
export const canvasTex = (w, h, draw, { srgb = true, repeat = null } = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
export const M = {
  alu: () => mat('#c9ced2', .32, .95), darkAlu: () => mat('#5b6268', .38, .9), steel: () => mat('#aab0b5', .24, 1),
  black: () => mat('#16191c', .55, .1), rubber: () => mat('#1b1d1f', .92, 0), white: () => mat('#f1f2ef', .5, 0),
  red: () => mat('#cf2027', .42, .05), blue: () => mat('#1e66a8', .42, .1), yellow: () => mat('#f0b81c', .45, .05),
  copper: () => mat('#c8773a', .28, 1), gold: () => mat('#e3b341', .25, 1), solder: () => mat('#d7dadc', .16, 1),
  pcb: () => mat('#14503f', .5, .1), pcbBlack: () => mat('#17191d', .42, .2),
  carbon: () => memo('carbon', () => new T.MeshPhysicalMaterial({
    color: '#ffffff', roughness: .42, metalness: .35, clearcoat: .7, clearcoatRoughness: .18,
    map: canvasTex(64, 64, (g) => { g.fillStyle = '#1a1c1f'; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = (x + y) % 4; g.fillStyle = o < 2 ? '#2b2e32' : '#131518'; g.fillRect(x * 16, y * 16, 15, 15); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 4; i++) o < 2 ? g.fillRect(x * 16, y * 16 + i * 4, 15, 1) : g.fillRect(x * 16 + i * 4, y * 16, 1, 15); } }, { repeat: [5, 5] })
  })),
  concrete: () => memo('concrete', () => new T.MeshStandardMaterial({
    roughness: .38, metalness: .02, color: '#ffffff',
    map: canvasTex(512, 512, g => {
      g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) { const s = Math.random() * 26; g.fillStyle = `rgba(${Math.random() < .5 ? '255,250,240' : '90,84,76'},${Math.random() * .035})`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, s, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(80,74,66,.4)'; g.lineWidth = 1.5; g.strokeRect(0, 0, 512, 512);
    }, { repeat: [8, 8] })
  })),
  glass: () => memo('glass', () => new T.MeshPhysicalMaterial({ color: '#dff1f6', roughness: .05, metalness: 0, transparent: true, opacity: .28, clearcoat: 1 }))
};

// ---------- shape helpers ----------
export const mesh = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
export const box = (w, h, d, m, x, y, z) => mesh(memo(`b${w}|${h}|${d}`, () => new T.BoxGeometry(w, h, d)), m, x, y, z);
export const cyl = (r1, r2, h, m, x, y, z, seg = 28) => mesh(memo(`c${r1}|${r2}|${h}|${seg}`, () => new T.CylinderGeometry(r1, r2, h, seg)), m, x, y, z);
export const sph = (r, m, x, y, z) => mesh(memo(`s${r}`, () => new T.SphereGeometry(r, 24, 16)), m, x, y, z);
export const torus = (r, t, m, x, y, z, arc = Math.PI * 2) => mesh(memo(`t${r}|${t}|${arc}`, () => new T.TorusGeometry(r, t, 12, 40, arc)), m, x, y, z);
export function rshape(w, d, r) {
  const s = new T.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
// A slab with rounded corners, lying flat, centred on its own middle.
export const slab = (w, h, d, r, m, x = 0, y = 0, z = 0, bevel = .15) => {
  const g = memo(`r${w}|${h}|${d}|${r}|${bevel}`, () => { const b = Math.min(h, w, d) * bevel; const g = new T.ExtrudeGeometry(rshape(w - b * 2, d - b * 2, Math.max(.001, r - b)), { depth: h - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + b, 0); return g; });
  return mesh(g, m, x, y, z);
};
export const group = (...c) => { const g = new T.Group(); if (c.length) g.add(...c); return g; };
export const tube = (pts, r, m, seg = 40) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new T.Vector3(...p))), seg, r, 10, false), m);
export const decal = (w, h, tex, x, y, z, rx = -Math.PI / 2, ry = 0, rz = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 })); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.receiveShadow = true; o.userData.noglow = true; return o; };
export const textTex = (text, { w = 512, h = 128, font = '700 84px "Saira Condensed", sans-serif', color = '#fff', bg = null, align = 'center' } = {}) => canvasTex(w, h, g => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = color; g.font = font; g.textAlign = align; g.textBaseline = 'middle';
  text.split('\n').forEach((t, i, a) => g.fillText(t, align === 'center' ? w / 2 : 12, h / 2 + (i - (a.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.05));
});
export const disposeWorld = w => { w.scene.traverse(o => { o.geometry && !o.userData.keep && o.geometry.dispose?.(); }); cache.clear(); };

// ---------- sound (short, quiet, off until the first click) ----------
let ac = null; export let muted = false; export const setMuted = m => { muted = m; if (m) hum.stop(); };
const ctx = () => { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { } return ac; };
export function beep(f = 880, ms = 120, type = 'sine', vol = .06) {
  if (muted || !ctx()) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + ms / 1000); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000);
}
export const good = () => { beep(660, 110); setTimeout(() => beep(990, 160), 90); };
export const bad = () => beep(170, 220, 'triangle', .09);
export const click = () => beep(1500, 30, 'square', .02);
export const hum = {
  n: null, set(f, vol = .02) {
    if (muted || !ctx()) return;
    if (!this.n) { const o = ac.createOscillator(), o2 = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'sawtooth'; l.type = 'lowpass'; l.frequency.value = 900; g.gain.value = 0; o.connect(l); o2.connect(l); l.connect(g).connect(ac.destination); o.start(); o2.start(); this.n = { o, o2, g }; }
    this.n.o.frequency.setTargetAtTime(f, ac.currentTime, .05); this.n.o2.frequency.setTargetAtTime(f * 1.013, ac.currentTime, .05); this.n.g.gain.setTargetAtTime(vol, ac.currentTime, .06);
  }, stop() { if (this.n) { const n = this.n; this.n = null; n.g.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => { n.o.stop(); n.o2.stop(); }, 300); } }
};
