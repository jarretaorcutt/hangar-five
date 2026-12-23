// Fly-the-rules simulator. 1 unit = 10 feet. The site is made up, and the airspace is drawn smaller than real life.
import { T, World, M, mat, box, cyl, slab, group, mesh, clamp, hum, good, bad, beep, isDark, reduced, tube, lerp } from './engine.js';
import { makeDrone } from './models.js';
import { h, btn } from './ui.js';
const F = 10, PI = Math.PI;

export const MISSIONS = [
  { id: 'tower', n: 'Inspect the tower', brief: 'The radio tower is 300 feet tall. Take three photos: one low, one at the top antenna, and one from above.', learn: 'Near a structure, your height limit is 400 feet above its top. You must stay within 400 feet of it to use that rule.', start: [22, 60] },
  { id: 'roof', n: 'Survey the hospital roof', brief: 'The hospital sits inside Class D airspace next to the airport. Take three photos of the roof.', learn: 'Get approval before you cross the line. Here the approval has a 200-foot limit. Stay away from people below.', start: [-30, 92], approval: true },
  { id: 'cloud', n: 'Check the canal under low clouds', brief: 'The cloud base is 700 feet above the ground. Follow the canal and take four photos.', learn: 'Stay 500 feet below clouds. 700 − 500 = 200 feet, so 200 is your limit today.', start: [70, 70], ceil: 700 },
  { id: 'heli', n: 'Give way to a helicopter', brief: 'You are mapping a field. Take four photos. A medical helicopter may come through.', learn: 'Drones yield to every other aircraft. Go low, move away, or land. Do it early.', start: [96, 40] }
];
const TOWER = [22, 12], HOSP = [-62, 30], AIR = [-110, 20], DR = 78;

function buildWorld() {
  const dark = isDark(), w = new World({ bg: dark ? '#d59a72' : '#bfe0ee', fog: [dark ? '#d59a72' : '#cfe6ee', 200, 760], sun: 3.2, ambient: .7, shadow: 60, sunPos: [70, 90, 50], fov: 58, near: .1, far: 1500 });
  w.free = false; w.noZoom = true; w.sun.shadow.camera.far = 300;
  const g = new T.PlaneGeometry(1400, 1400, 140, 140); g.rotateX(-PI / 2); const pa = g.attributes.position, col = new Float32Array(pa.count * 3), c = new T.Color();
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z), k = clamp((r - 230) / 260, 0, 1); let y = 0, a = 1; for (let o = 0; o < 5; o++) { y += a * Math.abs(Math.sin(x * .011 * 2 ** o + o * 1.7) * Math.cos(z * .013 * 2 ** o + o)); a *= .5; } pa.setY(i, k * k * y * 95); c.set(k > .5 ? '#a08d66' : '#d8c79c').lerp(new T.Color('#8d9a68'), .25 + .25 * Math.sin(x * .05) * Math.cos(z * .04)); if (pa.getY(i) > 72) c.set('#eef1f0'); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const land = mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: false }), 0, 0, 0, false); w.add(land);
  // sagebrush
  const im = new T.InstancedMesh(new T.IcosahedronGeometry(.55, 0), mat('#7f8c62', 1), 1500), m4 = new T.Matrix4(); for (let i = 0; i < 1500; i++) { const a = Math.random() * 7, r = 14 + Math.sqrt(Math.random()) * 215, s = .4 + Math.random() * .9; m4.makeScale(s, s * .7, s).setPosition(Math.cos(a) * r, .1, Math.sin(a) * r); im.setMatrixAt(i, m4); } im.castShadow = true; w.add(im);
  // tower: a lattice mast 300 feet tall
  const t = new T.Group(), red = mat('#cf2027', .5), wh = mat('#f4f4f1', .5); for (let s = 0; s < 10; s++) { const m = s % 2 ? wh : red, y = s * 3; for (const [x, z] of [[-.45, -.45], [.45, -.45], [0, .5]]) t.add(cyl(.07, .07, 3, m, x, y + 1.5, z, 8)); for (const [a, b] of [[[-.45, -.45], [.45, -.45]], [[.45, -.45], [0, .5]], [[0, .5], [-.45, -.45]]]) t.add(tube([[a[0], y, a[1]], [b[0], y + 3, b[1]]], .045, m, 1)); }
  t.add(cyl(.05, .05, 1.6, M.white(), 0, 29.3, 0), mesh(new T.SphereGeometry(.28, 12, 10), new T.MeshBasicMaterial({ color: '#ff3b30' }), 0, 30, 0, false)); for (const y of [22, 25]) { const d = mesh(new T.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2.6), M.white(), .7, y, .2); d.rotation.z = -PI / 2; t.add(d); } for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; t.add(tube([[0, 27, 0], [Math.cos(a) * 15, 0, Math.sin(a) * 15]], .03, M.steel(), 1)); }
  t.position.set(TOWER[0], 0, TOWER[1]); w.add(t);
  // hospital
  const hp = group(box(13, 4.6, 9, mat('#f0eee6', .7), 0, 2.3, 0), box(6, 2.4, 6, mat('#dfe5e6', .7), -2, 5.8, 0), box(13.4, .3, 9.4, mat('#8f9aa0', .7), 0, 4.7, 0)); for (let i = 0; i < 4; i++) hp.add(box(1.6, .9, 1.4, M.alu(), 3 + (i % 2) * 2.1, 5.2, -2 + Math.floor(i / 2) * 3)); for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) hp.add(box(.9, .75, .05, mat('#2d5f80', .1, .4), -5.6 + x * 1.4, 1 + y * 1.35, 4.53)); hp.add(box(2, .5, .1, M.red(), 0, 4, 4.58), box(.5, 2, .1, M.red(), 0, 4, 4.58)); hp.position.set(HOSP[0], 0, HOSP[1]); w.add(hp);
  const lot = mesh(new T.PlaneGeometry(18, 9), mat('#70757a', .95), HOSP[0] + 1, .04, HOSP[1] + 11, false); lot.rotation.x = -PI / 2; w.add(lot); for (let i = 0; i < 7; i++) w.add(slab(.7, .5, 1.6, .2, mat(['#cf2027', '#1a659a', '#f1f2ef', '#3b4750'][i % 4], .35, .3), HOSP[0] - 6 + i * 2.1, .35, HOSP[1] + 13));
  const people = []; for (let i = 0; i < 9; i++) { const q = group(cyl(.11, .13, .4, mat(['#1a659a', '#cf2027', '#f0b81c', '#2a7a5e'][i % 4], .8), 0, .3, 0, 10), mesh(new T.SphereGeometry(.09, 10, 8), mat('#a87a58', .8), 0, .58, 0)); q.position.set(HOSP[0] - 6 + i * 1.5, 0, HOSP[1] + 8.2 + Math.random() * 1.4); w.add(q); people.push(q); }
  // airport and Class D wall
  const rw = mesh(new T.PlaneGeometry(7, 120), mat('#4b5054', .95), AIR[0], .05, AIR[1], false); rw.rotation.x = -PI / 2; w.add(rw); for (let i = -5; i <= 5; i++) { const s = mesh(new T.PlaneGeometry(.35, 5), M.white(), AIR[0], .07, AIR[1] + i * 10, false); s.rotation.x = -PI / 2; w.add(s); }
  w.add(cyl(.9, 1.1, 7, M.white(), AIR[0] + 13, 3.5, AIR[1] - 8), cyl(1.9, 1.4, 1.7, mat('#285a78', .1, .5), AIR[0] + 13, 7.8, AIR[1] - 8, 8), cyl(2, 2, .2, M.white(), AIR[0] + 13, 8.7, AIR[1] - 8, 8));
  const wall = new T.Mesh(new T.CylinderGeometry(DR, DR, 60, 90, 1, true), new T.MeshBasicMaterial({ color: '#1d4f91', transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false })); wall.position.set(AIR[0], 30, AIR[1]); w.add(wall);
  for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, s = box(4.6, .5, .4, mat('#1d4f91', .6), AIR[0] + Math.cos(a) * DR, .4, AIR[1] + Math.sin(a) * DR); s.rotation.y = -a + PI / 2; w.add(s); }
  w.dLab = w.label(new T.Vector3(AIR[0] + DR * .93, 13, AIR[1] + DR * .36), 'Class D starts here', { cls: 'sky' });
  // canal and field
  w.add(tube([[60, 0, 110], [66, 0, 60], [80, 0, 20], [76, 0, -30], [90, 0, -90]], 1.5, mat('#3b86ab', .15), 60)).scale.y = .05;
  for (let i = 0; i < 9; i++) { const f = mesh(new T.PlaneGeometry(36, 2.4), mat(i % 2 ? '#8ba05c' : '#a3b36c', 1), 128, .05, 18 + i * 3.4, false); f.rotation.x = -PI / 2; w.add(f); }
  // clouds
  const cl = new T.Group(), cm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .93 }); for (let i = 0; i < 46; i++) { const b = new T.Group(), n = 5; for (let k = 0; k < n; k++) { const s = mesh(new T.SphereGeometry(6 + Math.random() * 6, 14, 10), cm, k * 7 - 14 + Math.random() * 4, Math.random() * 3 + 5, Math.random() * 9, false); s.scale.y = .55; b.add(s); } const a = Math.random() * 7, r = Math.sqrt(Math.random()) * 190; b.position.set(60 + Math.cos(a) * r, 70, Math.sin(a) * r); cl.add(b); } w.add(cl);
  const heli = group(mesh(new T.SphereGeometry(1, 20, 14), mat('#f4f4f1', .3)), cyl(.18, .3, 3.6, M.red(), 0, .2, -2.4), box(.1, 1.1, .7, M.red(), 0, .7, -4.1), cyl(.08, .08, .7, M.black(), 0, 1.2, 0)); heli.children[0].scale.set(.9, .95, 1.5); heli.children[1].rotation.x = PI / 2; const rot = group(box(9, .05, .32, M.black()), box(.32, .05, 9, M.black())); rot.position.y = 1.55; heli.add(rot, mesh(new T.SphereGeometry(.85, 16, 12), mat('#1b3b4e', .05, .5), 0, .12, .75)); for (const s of [-1, 1]) heli.add(box(.1, .1, 3, M.black(), s * .75, -1.1, 0)); heli.scale.setScalar(1.5); w.add(heli);
  // pilot, pad and drone
  const pilot = group(cyl(.16, .2, .75, mat('#cf2027', .8), 0, .62, 0, 12), mesh(new T.SphereGeometry(.15, 14, 10), mat('#a87a58', .8), 0, 1.15, 0), mesh(new T.SphereGeometry(.17, 14, 8, 0, PI * 2, 0, PI / 2), M.white(), 0, 1.18, 0), box(.4, .1, .25, M.black(), 0, .75, -.28), cyl(.07, .07, .5, mat('#26343f', .9), -.1, .1, 0), cyl(.07, .07, .5, mat('#26343f', .9), .1, .1, 0)); const pad = group(cyl(1.3, 1.3, .06, mat('#1a659a', .7), 0, .06, 0, 40), cyl(1.05, 1.05, .07, M.white(), 0, .06, 0, 40), cyl(.85, .85, .08, mat('#1a659a', .7), 0, .06, 0, 40)); w.add(pilot, pad);
  const d = makeDrone(); d.scale.setScalar(.2); w.add(d); w.d = d;
  const ring = new T.Mesh(new T.RingGeometry(.5, .62, 40), new T.MeshBasicMaterial({ color: '#cf2027', side: T.DoubleSide, transparent: true, opacity: .8, depthWrite: false })); ring.rotation.x = -PI / 2; w.add(ring);
  Object.assign(w, { heli, rot, clouds: cl, people, wall, pilot, pad, ring, tg: [], vio: {} });
  return w;
}

export class Flight {
  constructor() { this.w = buildWorld(); this.keys = {}; this.st = { l: [0, 0], r: [0, 0] }; this.on = false; this.w.onTick(dt => this.tick(dt)); this.w.exit = () => { this.on = false; hum.stop(); }; }
  mount(hud, onEnd, onNote) {
    this.onEnd = onEnd; this.onNote = onNote;
    const cell = (id, t) => { const b = h('b', {}, '0'), d = h('div', {}, b, t); this[id] = { b, d }; return d; };
    const mk = side => { const i = h('i'), s = h('div', { class: 'stick ' + side, 'aria-hidden': 'true' }, i); const mv = e => { const r = s.getBoundingClientRect(), k = r.width / 2; let x = (e.clientX - r.left - k) / k, y = (e.clientY - r.top - k) / k; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.st[side] = [x, -y]; }; s.addEventListener('pointerdown', e => { s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', e => { if (s.hasPointerCapture(e.pointerId)) mv(e); }); const up = () => { this.st[side] = [0, 0]; }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); this['k' + side] = i; return s; };
    hud.append(h('div', { class: 'hudbar' }, cell('hAlt', 'feet above ground'), cell('hLim', 'height limit here'), cell('hSpd', 'miles per hour'), cell('hDist', 'feet from you'), cell('hPh', 'photos')), mk('l'), mk('r'));
    if (!this.bound) { this.bound = true; const k = v => e => { if (!this.on || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const c = e.code; if (/^(Key[WASD]|Arrow|Shift)/.test(c)) { this.keys[c] = v; if (/^Arrow/.test(c)) e.preventDefault(); } }; addEventListener('keydown', k(1)); addEventListener('keyup', k(0)); addEventListener('blur', () => { this.keys = {}; }); }
  }
  start(id) {
    this.fair();
    const m = this.m = MISSIONS.find(x => x.id === id), w = this.w, [x, z] = m.start; this.approved = false; this.vio = {}; this.time = 0; this.keys = {}; this.done = false; this.heliT = -1; this.ph = 0; this.grace = 0;
    this.p = new T.Vector3(x, .3, z); this.v = new T.Vector3(); this.yaw = { tower: 0, roof: .5, cloud: 0, heli: -1.2 }[id]; this.yv = 0; this.home = new T.Vector3(x, 0, z);
    w.pilot.position.set(x + 2.2, 0, z + 1.8); w.pad.position.set(x, 0, z); w.clouds.visible = !!m.ceil; w.heli.visible = false; w.wall.visible = w.dLab.on = id === 'roof'; w.tg.forEach(t => { w.scene.remove(t.g); t.lab.remove(); }); w.tg = [];
    const T3 = { tower: [[TOWER[0] + 3, 8, TOWER[1] + 6], [TOWER[0] + 2, 26, TOWER[1] + 5], [TOWER[0], 52, TOWER[1] + 4]], roof: [[HOSP[0] + 5, 11, HOSP[1] - 1], [HOSP[0] - 2, 13, HOSP[1] - 1], [HOSP[0] - 6, 10, HOSP[1] - 3]], cloud: [[66, 10, 50], [78, 14, 18], [77, 12, -18], [83, 9, -46]], heli: [[116, 14, 22], [140, 14, 22], [140, 14, 42], [116, 14, 42]] }[id];
    T3.forEach((q, i) => { const g = group(mesh(new T.TorusGeometry(1.35, .13, 12, 40), new T.MeshStandardMaterial({ color: '#cf2027', emissive: '#cf2027', emissiveIntensity: .5 }), 0, 0, 0, false), box(.7, .45, .35, M.white()), cyl(.14, .14, .4, M.black(), 0, 0, 0)); g.children[2].rotation.x = PI / 2; g.position.set(...q); w.add(g); const s = mesh(new T.CylinderGeometry(.04, .04, q[1], 6), new T.MeshBasicMaterial({ color: '#cf2027', transparent: true, opacity: .5 }), 0, -q[1] / 2, 0, false); g.add(s); w.tg.push({ g, hold: 0, got: false, lab: w.label(g, `Photo ${i + 1}, ${q[1] * F} ft`, { cls: 'red', dy: 2.1 }) }); });
    this.cam = null; this.on = true;
  }
  // Scenes with no pilot input: a slow look at the site, or today's weather over it.
  scene(wx = null) {
    const w = this.w; this.on = false; hum.stop(); w.tg.forEach(t => { w.scene.remove(t.g); t.lab.remove(); }); w.tg = []; w.heli.visible = false; w.wall.visible = w.dLab.on = false; w.pilot.position.set(8, 0, 34); w.pad.position.set(6, 0, 32);
    this.wxLab?.forEach(l => l.remove()); this.wxLab = []; const top = wx ? Math.min(400, Math.max(0, wx.base - 500)) / F : 16; w.clouds.visible = !!wx; const bg = isDark() ? '#d59a72' : '#cfe6ee';
    if (wx) { const k = Math.max(1, wx.base / 420); w.clouds.scale.setScalar(k); w.clouds.position.y = wx.base / F - 70 * k; const far = Math.max(150, wx.vis * 528); w.scene.fog.near = far * .12; w.scene.fog.far = far; w.camera.far = 6000; w.camera.updateProjectionMatrix(); if (wx.vis < 3) w.scene.background.set('#c9ced0'), w.scene.fog.color.set('#c9ced0'); else w.scene.background.set(bg), w.scene.fog.color.set(bg);
      this.wxLab.push(w.label(new T.Vector3(TOWER[0], 32, TOWER[1]), 'Tower, 300 feet', { cls: 'red' })); if (wx.show) this.wxLab.push(w.label(w.d, wx.vis < 3 ? 'Stay on the ground' : top > .5 ? `Highest you may go: ${Math.round(top * F)} feet` : 'Stay on the ground', { cls: 'sky', dy: 2 })); }
    let a = .4, y = .4; const go = wx ? (wx.show && wx.vis >= 3 ? top : .4) : 16;
    this.idleTick = dt => { a += dt * (reduced ? 0 : .035); y += (Math.max(.45, go) - y) * Math.min(1, dt * 1.1); const d = w.d; d.position.set(6, y + Math.sin(a * 24) * .06, 32); d.rotation.set(0, -.3, 0); d.userData.spin(dt, y > .6 || go > 1 ? 40 : 0); w.ring.position.set(6, .12, 32); const R = wx ? 62 : 25; w.camera.position.set(14 + Math.sin(a) * R, wx ? 9 : y + 5, 24 + Math.cos(a) * R); w.camera.lookAt(wx ? 13 : 9, wx ? 20 : y - 1, wx ? 22 : 29); w.sun.position.set(60, 90, 70); w.sun.target.position.set(14, 0, 22); };
  }
  fair() { const w = this.w, bg = isDark() ? '#d59a72' : '#cfe6ee'; this.idleTick = null; this.wxLab?.forEach(l => l.remove()); this.wxLab = []; w.clouds.position.y = 0; w.clouds.scale.setScalar(1); w.scene.fog.near = 200; w.scene.fog.far = 760; w.scene.fog.color.set(bg); w.scene.background.set(isDark() ? '#d59a72' : '#bfe0ee'); }
  approve() { this.approved = true; good(); }
  limit() {
    const p = this.p, m = this.m; let L = 400; const dT = Math.hypot(p.x - TOWER[0], p.z - TOWER[1]) * F; if (dT < 400) L = 700; const dH = Math.max(0, Math.hypot(p.x - HOSP[0], p.z - HOSP[1]) * F - 60); if (dH < 400) L = Math.max(L, 480);
    if (m.ceil) L = Math.min(L, m.ceil - 500); if (this.approved && this.inD()) L = Math.min(L, 200); return L;
  }
  inD() { return this.m.id === 'roof' && Math.hypot(this.p.x - AIR[0], this.p.z - AIR[1]) < DR; }
  flag(k, text) { this.grace = 1.6; if (!this.vio[k]) { this.vio[k] = text; bad(); this.onNote(this.vio); } }
  tick(dt) {
    const w = this.w; w.rot.rotation.y += dt * 26; if (!this.on) { this.idleTick?.(dt); return; } const K = this.keys, S = this.st, ax = (a, b, s) => clamp((K[a] || 0) - (K[b] || 0) + s, -1, 1);
    const thr = ax('KeyW', 'KeyS', S.l[1]), yaw = ax('KeyD', 'KeyA', S.l[0]), fwd = ax('ArrowUp', 'ArrowDown', S.r[1]), str = ax('ArrowRight', 'ArrowLeft', S.r[0]), boost = K.ShiftLeft || K.ShiftRight ? 2.2 : 1;
    this.kl.style.transform = `translate(${yaw * 34}px,${-thr * 34}px)`; this.kr.style.transform = `translate(${str * 34}px,${-fwd * 34}px)`;
    this.yv += (yaw * 1.7 - this.yv) * Math.min(1, dt * 6); this.yaw -= this.yv * dt; const s = Math.sin(this.yaw), c = Math.cos(this.yaw), sp = 7.4 * boost;
    const tx = (-s * fwd + c * str) * sp, tz = (-c * fwd - s * str) * sp, ty = thr * 4.6 * (this.p.y < 1 && thr < 0 ? .5 : 1), a = Math.min(1, dt * 2.1); this.v.x += (tx - this.v.x) * a; this.v.z += (tz - this.v.z) * a; this.v.y += (ty - this.v.y) * Math.min(1, dt * 3.5);
    if (this.p.y <= .3 && thr <= 0) { this.v.x *= .8; this.v.z *= .8; } this.p.addScaledVector(this.v, dt); if (this.p.y < .3) { this.p.y = .3; this.v.y = 0; } const lim = 200; this.p.x = clamp(this.p.x, -lim, lim); this.p.z = clamp(this.p.z, -lim, lim);
    // solid things push back
    for (const [x, z, r, top] of [[TOWER[0], TOWER[1], 1.1, 30], [HOSP[0], HOSP[1], 8, 7]]) { const dx = this.p.x - x, dz = this.p.z - z, q = Math.hypot(dx, dz); if (q < r && this.p.y < top) { if (top < 10 && this.p.y > 5.5) this.p.y = top; else { this.p.x = x + dx / q * r; this.p.z = z + dz / q * r; this.flag('hit', 'You touched a structure. Keep space around it.'); } } }
    const d = w.d; d.position.copy(this.p).y += .15; const lf = -s * this.v.x - c * this.v.z, ls = c * this.v.x - s * this.v.z; d.rotation.set(-lf * .028, this.yaw, -ls * .028, 'YXZ'); const fly = this.p.y > .35 || thr > 0; d.userData.spin(dt, fly ? 40 : 6); hum.set(fly ? 120 + Math.abs(thr) * 30 + Math.hypot(lf, ls) * 5 : 60, fly ? .012 : .004);
    w.ring.position.set(this.p.x, .12, this.p.z); w.ring.scale.setScalar(1 + this.p.y * .02);
    // camera
    const want = new T.Vector3(this.p.x + s * 6.6, this.p.y + 2.7, this.p.z + c * 6.6); if (!this.cam) this.cam = want.clone(); this.cam.lerp(want, 1 - Math.exp(-dt * 4)); w.camera.position.copy(this.cam); w.camera.lookAt(this.p.x - s * 5, this.p.y + .2, this.p.z - c * 5); w.sun.position.set(this.p.x + 60, 90, this.p.z + 45); w.sun.target.position.set(this.p.x, 0, this.p.z);
    this.check(dt);
  }
  check(dt) {
    const w = this.w, p = this.p, m = this.m, alt = Math.max(0, (p.y - .3) * F), mph = Math.hypot(this.v.x, this.v.z) * F * .6818, dist = Math.hypot(p.x - this.home.x, p.z - this.home.z) * F, L = this.limit(); this.time += dt; this.grace -= dt;
    const over = alt > L + 3; if (over) this.flag('alt', m.ceil ? 'You were too close to the clouds. Stay 500 feet below them.' : this.approved && this.inD() ? 'You went above your approved height of 200 feet.' : 'You went above your height limit.');
    if (mph > 100) this.flag('spd', 'You went faster than 100 miles per hour.'); const far = dist > 1500; if (far) this.flag('see', 'You flew too far to see your drone well. This trainer uses 1,500 feet.');
    const inD = this.inD(); if (inD && !this.approved && alt > 1) this.flag('d', 'You entered Class D without approval.');
    if (m.id === 'roof' && alt > 2) for (const q of w.people) if (Math.hypot(p.x - q.position.x, p.z - q.position.z) < 1.1) this.flag('ppl', 'You flew over people. Go around them.');
    this.hAlt.b.textContent = Math.round(alt); this.hAlt.d.className = over ? 'bad' : ''; this.hLim.b.textContent = L; this.hSpd.b.textContent = Math.round(mph); this.hSpd.d.className = mph > 100 ? 'bad' : ''; this.hDist.b.textContent = Math.round(dist).toLocaleString('en-US'); this.hDist.d.className = far ? 'bad' : ''; this.hPh.b.textContent = `${this.ph}/${w.tg.length}`;
    for (const t of w.tg) { t.g.children[0].lookAt(w.camera.position); if (t.got) continue; if (t.g.position.distanceTo(p) < 2.6) { t.hold += dt; if (t.hold > .5) { t.got = true; this.ph++; beep(1400, 60); t.g.visible = false; t.lab.on = false; } } else t.hold = 0; }
    if (m.id === 'heli') {
      if (this.heliT < 0 && this.ph >= 2) { this.heliT = 0; w.heli.visible = true; this.onNote(this.vio, 'Helicopter coming from the north at 250 feet. Give way now.'); beep(520, 400, 'square', .04); }
      if (this.heliT >= 0 && w.heli.visible) { this.heliT += dt; const k = this.heliT / 13; w.heli.position.set(lerp(110, 146, k), lerp(26, 15, Math.sin(clamp(k, 0, 1) * PI)), lerp(-110, 190, k)); w.heli.rotation.y = Math.atan2(36, 300); w.heli.rotation.x = .1; const near = w.heli.position.distanceTo(p) * F; if (near < 420 && alt > 50) this.flag('heli', `You were ${Math.round(near)} feet from the helicopter and still up high. Get low and move away sooner.`); if (k > 1) { w.heli.visible = false; this.passed = true; } }
    }
    if (this.ph === w.tg.length && !this.done && !(m.id === 'heli' && w.heli.visible)) { this.done = true; this.on = false; hum.stop(); this.onEnd(m, this.vio, Math.round(this.time)); }
  }
}
