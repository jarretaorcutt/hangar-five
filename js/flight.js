// Fly-the-rules simulator. 1 unit = 10 feet. The site is made up, and the airspace is drawn smaller than real life.
import { T, M, box, cyl, group, mesh, clamp, hum, good, bad, beep, reduced, lerp } from './engine.js';
import { buildWorld, TOWER, HOSP, AIR, DR } from './flight-world.js';
import { h, btn } from './ui.js';
const F = 10, PI = Math.PI;

export const MISSIONS = [
  { id: 'tower', n: 'Inspect the tower', brief: 'The radio tower is 300 feet tall. Take three photos: one low, one at the top antenna, and one from above.', learn: 'Near a structure, your height limit is 400 feet above its top. You must stay within 400 feet of it to use that rule.', start: [22, 60] },
  { id: 'roof', n: 'Survey the hospital roof', brief: 'The hospital sits inside Class D airspace next to the airport. Take three photos of the roof.', learn: 'Get approval before you cross the line. Here the approval has a 200-foot limit. Stay away from people below.', start: [-30, 92], approval: true },
  { id: 'cloud', n: 'Check the canal under low clouds', brief: 'The cloud base is 700 feet above the ground. Follow the canal and take four photos.', learn: 'Stay 500 feet below clouds. 700 − 500 = 200 feet, so 200 is your limit today.', start: [70, 70], ceil: 700 },
  { id: 'heli', n: 'Give way to a helicopter', brief: 'You are mapping a field. Take four photos. A medical helicopter may come through.', learn: 'Drones yield to every other aircraft. Go low, move away, or land. Do it early.', start: [96, 40] }
];

export class Flight {
  constructor() { this.w = buildWorld(); this.w.fl = this; this.keys = {}; this.st = { l: [0, 0], r: [0, 0] }; this.on = false; this.w.onTick(dt => { this.tick(dt); this.w.paint(dt); }); this.w.exit = () => { this.on = false; hum.stop(); }; }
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
    T3.forEach((q, i) => { const g = group(mesh(new T.TorusGeometry(1.35, .13, 12, 40), new T.MeshBasicMaterial({ color: new T.Color(2.3, .10, .07) }), 0, 0, 0, false), box(.7, .45, .35, M.white()), cyl(.14, .14, .4, M.black(), 0, 0, 0)); g.children[2].rotation.x = PI / 2; g.position.set(...q); w.add(g); const s = mesh(new T.CylinderGeometry(.025, .025, q[1], 6), new T.MeshBasicMaterial({ color: '#cf2027', transparent: true, opacity: .5 }), 0, -q[1] / 2, 0, false); g.add(s); w.tg.push({ g, hold: 0, got: false, lab: w.label(g, `Photo ${i + 1}, ${q[1] * F} ft`, { cls: 'red', dy: 2.1 }) }); });
    this.cam = null; this.on = true;
  }
  // Scenes with no pilot input: a slow look at the site, or today's weather over it.
  scene(wx = null) {
    const w = this.w; this.on = false; hum.stop(); w.tg.forEach(t => { w.scene.remove(t.g); t.lab.remove(); }); w.tg = []; w.heli.visible = false; w.wall.visible = w.dLab.on = false; w.pilot.position.set(8, 0, 34); w.pad.position.set(6, 0, 32);
    this.wxLab?.forEach(l => l.remove()); this.wxLab = []; const top = wx ? Math.min(400, Math.max(0, wx.base - 500)) / F : 16; w.clouds.visible = !!wx; w.weather(wx ? wx.vis : null);
    if (wx) { const k = Math.max(1, wx.base / 420); w.clouds.scale.setScalar(k); w.clouds.position.y = wx.base / F - 70 * k;
      this.wxLab.push(w.label(new T.Vector3(TOWER[0], 32, TOWER[1]), 'Tower, 300 feet', { cls: 'red' })); if (wx.show) this.wxLab.push(w.label(w.d, wx.vis < 3 ? 'Stay on the ground' : top > .5 ? `Highest you may go: ${Math.round(top * F)} feet` : 'Stay on the ground', { cls: 'sky', dy: 2 })); }
    this.calm = !wx; let a = this.ra ?? .4, y = this.ry ?? .4; const go = wx ? (wx.show && wx.vis >= 3 ? top : .4) : 16;
    this.idleTick = dt => { a += dt * (reduced ? 0 : .035); y += (Math.max(.45, go) - y) * Math.min(1, dt * 1.1); this.ra = a; this.ry = y; const d = w.d; d.position.set(6, y + Math.sin(a * 24) * .06, 32); d.rotation.set(0, -.3, 0); d.userData.spin(dt, y > .6 || go > 1 ? 40 : 0); w.ring.position.set(6, .12, 32); const R = wx ? 62 : 25; w.camera.position.set(14 + Math.sin(a) * R, wx ? 9 : y + 5, 24 + Math.cos(a) * R); w.camera.lookAt(wx ? 13 : 9, wx ? 20 : y - 1, wx ? 22 : 29); w.light(14, 22); };
  }
  // After the last photo: the drone levels out and holds its place, and the camera goes slowly around it.
  rest() {
    const w = this.w, d = w.d, at = this.p.clone(), c = w.camera.position, dx = c.x - at.x, dz = c.z - at.z, y0 = at.y + .15; let a = Math.atan2(dx, dz), R = Math.hypot(dx, dz), up = c.y - at.y, t = 0; const s = Math.sin(this.yaw), k = Math.cos(this.yaw), eye = new T.Vector3(at.x - s * 5, at.y + .2, at.z - k * 5);
    this.idleTick = dt => { t += dt; const e = Math.min(1, dt * 1.2); a += dt * (reduced ? 0 : .12 * Math.min(1, t / 2)); R += (8.5 - R) * e; up += (3 - up) * e; eye.lerp(at, e); d.rotation.x *= 1 - e; d.rotation.z *= 1 - e; d.position.y = y0 + Math.sin(t * 1.3) * .06; d.userData.spin(dt, 40);
      w.camera.position.set(at.x + Math.sin(a) * R, Math.max(1, at.y + up), at.z + Math.cos(a) * R); w.camera.lookAt(eye); };
  }
  fair() { const w = this.w; this.calm = false; this.idleTick = null; this.wxLab?.forEach(l => l.remove()); this.wxLab = []; w.clouds.position.y = 0; w.clouds.scale.setScalar(1); w.weather(null); }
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
    const want = new T.Vector3(this.p.x + s * 6.6, this.p.y + 2.7, this.p.z + c * 6.6); if (!this.cam) this.cam = want.clone(); this.cam.lerp(want, 1 - Math.exp(-dt * 4)); w.camera.position.copy(this.cam); w.camera.lookAt(this.p.x - s * 5, this.p.y + .2, this.p.z - c * 5); w.light(this.p.x - s * 22, this.p.z - c * 22); w.dust(dt, this.p.x, this.p.y, this.p.z, fly);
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
    if (this.ph === w.tg.length && !this.done && !(m.id === 'heli' && w.heli.visible)) { this.done = true; this.on = false; hum.stop(); this.hPh.b.textContent = `${this.ph}/${w.tg.length}`; this.rest(); this.onEnd(m, this.vio, Math.round(this.time)); }
  }
}
