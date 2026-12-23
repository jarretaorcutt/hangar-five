// Shared models: the training drone, benches, tools and people-scale props.
import { T, M, mat, box, cyl, sph, torus, slab, group, tube, mesh, decal, textTex, canvasTex, rshape } from './engine.js';

const PI = Math.PI;

// ---------- propeller ----------
// dir 1 = turns clockwise seen from above, -1 = counterclockwise. The blade is a real twisted airfoil.
export function makeProp(dir = 1, R = 1.12, color = '#23272b') {
  const N = 26, C = 7, pos = [], idx = [];
  for (let s = 0; s < 2; s++) for (let i = 0; i <= N; i++) {
    const u = i / N, r = .1 + u * (R - .1);
    const chord = .1 + .19 * Math.sin(PI * Math.min(1, u * .92 + .1)) ** .8 * (1 - .45 * u) - (u > .93 ? (u - .93) * 1.6 : 0);
    const tw = (.62 - .46 * u), sweep = .05 * Math.sin(u * PI) - .06 * u * u;
    for (let j = 0; j <= C; j++) {
      const v = j / C - .42, th = .021 * (1 - u * .6) * Math.sin(PI * Math.min(1, j / C * .85 + .12));
      const x = v * chord + sweep, y = (s ? -th * .35 : th) + .035 * (.25 - (v - .1) ** 2) * (1 - u * .5);
      pos.push(r, y * Math.cos(tw) + x * Math.sin(tw), (x * Math.cos(tw) - y * Math.sin(tw)) * dir);
    }
  }
  const W = C + 1, S = (N + 1) * W;
  for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) {
    const a = s * S + i * W + j, b = a + 1, c = a + W, d = c + 1, f = (s === 0) === (dir === 1);
    f ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.MeshPhysicalMaterial({ color, roughness: .34, clearcoat: .6, side: T.DoubleSide });
  const tip = new T.MeshStandardMaterial({ color: dir === 1 ? '#cf2027' : '#f1f2ef', roughness: .4, side: T.DoubleSide });
  const b1 = mesh(g, m), b2 = mesh(g, m); b2.rotation.y = PI;
  const o = group(b1, b2, cyl(.15, .15, .1, mat(color, .4), 0, .01, 0), cyl(.06, .06, .12, M.steel(), 0, .02, 0));
  for (const k of [0, PI]) { const t = box(.05, .012, .1, tip, 0, 0, 0); const h = group(t); t.position.set(R - .09, .012, 0); h.rotation.y = k; o.add(h); }
  o.userData.dir = dir;
  return o;
}
export function propDisc(R = 1.12) {
  const d = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshBasicMaterial({ color: '#30363b', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })); d.rotation.x = -PI / 2; return d;
}

// ---------- motor ----------
export function makeMotor(dir = 1) {
  const g = new T.Group(), bell = new T.Group();
  g.add(cyl(.3, .32, .07, M.darkAlu(), 0, .035, 0));
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = box(.05, .17, .1, M.copper()); c.position.set(Math.cos(a) * .2, .16, Math.sin(a) * .2); c.rotation.y = -a; g.add(c); }
  g.add(cyl(.13, .13, .2, M.darkAlu(), 0, .16, 0));
  const ring = new T.Mesh(new T.CylinderGeometry(.33, .33, .2, 40, 1, true), new T.MeshStandardMaterial({ color: '#22262a', metalness: .8, roughness: .32, side: T.DoubleSide })); ring.position.y = .2; ring.castShadow = true;
  bell.add(ring, torus(.33, .012, dir === 1 ? M.red() : M.white(), 0, .3, 0).rotateX(PI / 2), torus(.33, .01, M.alu(), 0, .1, 0).rotateX(PI / 2));
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, s = box(.29, .035, .07, M.darkAlu()); s.position.set(Math.cos(a) * .19, .31, Math.sin(a) * .19); s.rotation.y = -a; bell.add(s); }
  bell.add(cyl(.085, .1, .07, M.darkAlu(), 0, .33, 0), cyl(.035, .035, .3, M.steel(), 0, .46, 0));
  const nut = cyl(.075, .085, .09, dir === 1 ? mat('#cf2027', .3, .7) : M.alu(), 0, .5, 0, 6); nut.visible = false;
  bell.add(nut); g.add(bell); g.userData = { bell, dir, nut };
  for (let i = -1; i < 2; i++) g.add(tube([[-.28, .05, i * .05], [-.45, .03, i * .05], [-.62, .05, i * .045]], .016, mat('#202327', .6)));
  return g;
}

export const LAYOUT = [ // seen from above, nose toward -z. The common "X" pattern: front right and rear left turn counterclockwise.
  { k: 'fr', n: 'front right', x: 1, z: -1, dir: -1 }, { k: 'rl', n: 'rear left', x: -1, z: 1, dir: -1 },
  { k: 'fl', n: 'front left', x: -1, z: -1, dir: 1 }, { k: 'rr', n: 'rear right', x: 1, z: 1, dir: 1 }
];
const ARM = 2.05, IN = .52;

function plate(w, d, th, holes) {
  const s = rshape(w, d, .3);
  holes.forEach(([x, y, a, b]) => { const h = new T.Path(); if (b) { const r = .06; h.moveTo(x - a / 2 + r, y - b / 2); h.lineTo(x + a / 2 - r, y - b / 2); h.quadraticCurveTo(x + a / 2, y - b / 2, x + a / 2, y - b / 2 + r); h.lineTo(x + a / 2, y + b / 2 - r); h.quadraticCurveTo(x + a / 2, y + b / 2, x + a / 2 - r, y + b / 2); h.lineTo(x - a / 2 + r, y + b / 2); h.quadraticCurveTo(x - a / 2, y + b / 2, x - a / 2, y + b / 2 - r); h.lineTo(x - a / 2, y - b / 2 + r); h.quadraticCurveTo(x - a / 2, y - b / 2, x - a / 2 + r, y - b / 2); } else h.absarc(x, y, a, 0, PI * 2, true); s.holes.push(h); });
  const g = new T.ExtrudeGeometry(s, { depth: th, bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 12 }); g.rotateX(-PI / 2); g.translate(0, -th / 2, 0);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .55, uv.getY(i) * .55);
  return mesh(g, M.carbon());
}
const bolt = (x, y, z) => group(cyl(.045, .045, .04, M.darkAlu(), x, y, z, 16), cyl(.02, .02, .045, M.black(), x, y + .001, z, 6));

export function makeArm(front) {
  const g = new T.Group();
  const s = new T.Shape(); s.moveTo(-.1, -.17); s.lineTo(ARM - .35, -.1); s.quadraticCurveTo(ARM - .2, -.3, ARM, -.33); s.absarc(ARM, 0, .33, -PI / 2, PI / 2, false); s.quadraticCurveTo(ARM - .2, .3, ARM - .35, .1); s.lineTo(-.1, .17); s.closePath();
  for (const [a, b] of [[.55, .9], [1.02, 1.32]]) { const h = new T.Path(); h.moveTo(a, -.055); h.lineTo(b, -.045); h.lineTo(b, .045); h.lineTo(a, .055); h.closePath(); s.holes.push(h); }
  const geo = new T.ExtrudeGeometry(s, { depth: .09, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }); geo.rotateX(-PI / 2); geo.translate(0, -.045, 0);
  g.add(mesh(geo, M.carbon()));
  if (front) for (const x of [1.42, 1.54]) g.add(box(.07, .104, .25, M.red(), x, 0, 0));
  return g;
}

export function makeBattery() {
  const g = new T.Group();
  g.add(slab(.72, .5, 1.5, .08, mat('#174f86', .5), 0, 0, 0));
  g.add(decal(.66, 1.3, canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#f1f2ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#cf2027'; c.fillRect(0, 0, w, 96); c.fillStyle = '#fff'; c.font = '700 60px "Saira Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('LiPo 4S', w / 2, 68); c.fillStyle = '#12202b'; c.font = '700 74px "Saira Condensed",sans-serif'; c.fillText('14.8 V', w / 2, 200); c.font = '600 44px "Saira Condensed",sans-serif'; c.fillText('5000 mAh', w / 2, 270); c.font = '600 32px "Saira Condensed",sans-serif'; c.fillText('Do not crush', w / 2, 370); c.fillText('Do not overcharge', w / 2, 414); }), 0, .256, 0));
  g.add(tube([[.06, .05, .74], [.08, .1, .95], [.12, .16, 1.1]], .035, M.red()), tube([[-.06, .05, .74], [-.06, .1, .95], [.0, .16, 1.1]], .035, M.black()));
  g.add(slab(.24, .15, .26, .03, M.yellow(), .06, .17, 1.2));
  return g;
}

export function makeBoard(kind) {
  const g = new T.Group();
  if (kind === 'pdb') {
    g.add(slab(.8, .045, .8, .05, M.pcbBlack(), 0, 0, 0));
    for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(box(.12, .012, .09, M.gold(), x * .28, .028, z * .2), box(.12, .012, .09, M.gold(), x * .28, .028, z * .32)); g.add(cyl(.035, .035, .05, M.gold(), x * .35, 0, z * .35 * 1.02, 14)); }
    g.add(box(.16, .012, .12, M.gold(), -.1, .028, .33), box(.16, .012, .12, M.gold(), .1, .028, .33), slab(.2, .08, .2, .02, M.black(), 0, .06, -.05));
    g.add(decal(.3, .1, textTex('POWER', { w: 256, h: 84, font: '700 60px "Saira Condensed",sans-serif' }), 0, .026, .18));
  } else if (kind === 'esc') {
    g.add(slab(.52, .09, .24, .03, mat('#24282c', .45, .1), 0, 0, 0), box(.3, .012, .16, M.alu(), .02, .05, 0));
    for (const i of [-1, 0, 1]) g.add(tube([[.25, 0, i * .06], [.4, 0, i * .055], [.55, 0, i * .05]], .016, mat('#202327', .6)));
    g.add(tube([[-.25, 0, .05], [-.42, .01, .06], [-.58, .03, .05]], .022, M.red()), tube([[-.25, 0, -.05], [-.42, .01, -.06], [-.58, .03, -.05]], .022, M.black()));
  } else if (kind === 'fc') {
    g.add(slab(.62, .06, .62, .04, mat('#d9a92a', .95), 0, -.1, 0), slab(.6, .15, .66, .05, M.white(), 0, 0, 0));
    g.add(decal(.42, .46, canvasTex(256, 280, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#cf2027'; c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w - 40, 120); c.lineTo(w / 2 + 28, 120); c.lineTo(w / 2 + 28, 190); c.lineTo(w / 2 - 28, 190); c.lineTo(w / 2 - 28, 120); c.lineTo(40, 120); c.fill(); c.fillStyle = '#12202b'; c.font = '700 54px "Saira Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('FRONT', w / 2, 250); }), 0, .079, 0));
    for (let i = 0; i < 5; i++) g.add(box(.075, .06, .05, M.black(), -.2 + i * .1, .02, .34));
  } else if (kind === 'gps') {
    g.add(cyl(.17, .17, .025, M.black(), 0, -.62, 0), cyl(.03, .03, .6, M.carbon(), 0, -.3, 0), cyl(.27, .29, .1, mat('#26292d', .4), 0, .02, 0, 36));
    g.add(decal(.3, .3, canvasTex(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 10); c.lineTo(96, 60); c.lineTo(74, 60); c.lineTo(74, 104); c.lineTo(54, 104); c.lineTo(54, 60); c.lineTo(32, 60); c.fill(); }), 0, .073, 0));
  } else if (kind === 'rx') {
    g.add(slab(.36, .08, .24, .02, mat('#2f3439', .5), 0, 0, 0), box(.1, .02, .1, M.alu(), .05, .05, 0));
    g.add(tube([[-.15, .02, .1], [-.3, .05, .3], [-.5, .3, .42]], .012, M.black()), tube([[.15, .02, .1], [.3, .05, .3], [.5, .3, .42]], .012, M.black()));
    g.add(cyl(.022, .022, .3, M.white(), -.55, .42, .46), cyl(.022, .022, .3, M.white(), .55, .42, .46));
  } else if (kind === 'rid') {
    g.add(slab(.4, .13, .28, .04, mat('#e9eceb', .5), 0, 0, 0), decal(.34, .2, textTex('REMOTE\nID', { w: 256, h: 150, font: '700 62px "Saira Condensed",sans-serif', color: '#12202b' }), 0, .068, 0));
    g.userData.led = mesh(new T.SphereGeometry(.022, 10, 8), new T.MeshStandardMaterial({ color: '#0a5', emissive: '#19e07a', emissiveIntensity: 1.5 }), .15, .07, .1, false); g.add(g.userData.led);
  }
  return g;
}
export function makeLegs() {
  const g = new T.Group(), m = mat('#2a2e32', .5, .2);
  for (const x of [-1, 1]) { for (const z of [-.42, .42]) g.add(tube([[x * .45, 0, z], [x * .62, -.42, z * 1.12], [x * .8, -.92, z * 1.2]], .045, m, 14)); const r = cyl(.055, .055, 1.75, m, x * .8, -.95, 0); r.rotation.x = PI / 2; g.add(r); for (const z of [-.87, .87]) { const f = cyl(.085, .085, .2, M.rubber(), x * .8, -.95, z); f.rotation.x = PI / 2; g.add(f); } }
  return g;
}
export function makeCamera() {
  const g = group(slab(.3, .3, .3, .06, mat('#2a2e32', .4, .3), 0, 0, 0)); const l = cyl(.1, .1, .1, M.black(), 0, 0, -.18); l.rotation.x = PI / 2; const e = cyl(.07, .07, .11, new T.MeshPhysicalMaterial({ color: '#0b2540', roughness: .05, clearcoat: 1, metalness: .4 }), 0, 0, -.185); e.rotation.x = PI / 2; g.add(l, e); return g;
}

// Every part with the place it belongs. y = 0 is the middle of the bottom plate.
export function droneParts() {
  const P = {};
  const put = (k, o, pos, rot = [0, 0, 0], away = [0, 1, 0]) => { o.position.set(...pos); o.rotation.set(...rot); o.userData.home = { pos, rot, away }; o.userData.part = k; P[k] = o; return o; };
  const bottom = new T.Group(); bottom.add(plate(1.7, 1.9, .07, [[0, .05, .5, .42], [0, .68, .16], [0, -.62, .16]])); put('bottom', bottom, [0, 0, 0]);
  const top = new T.Group(); top.add(plate(1.5, 1.7, .06, [[0, .58, .7, .16], [-.52, 0, .12, .7], [.52, 0, .12, .7]]));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { top.add(cyl(.05, .05, .42, M.red(), x * .6, -.24, z * .7, 6)); top.add(bolt(x * .6, .05, z * .7)); }
  put('top', top, [0, .56, 0]);
  put('legs', makeLegs(), [0, -.05, 0], [0, 0, 0], [0, -1, 0]);
  for (const a of LAYOUT) {
    const yaw = Math.atan2(-a.z, a.x), c = Math.cos(yaw), s = -Math.sin(yaw);
    const arm = makeArm(a.z < 0); for (const q of [[.05, .1], [.05, -.1], [.28, .08], [.28, -.08]]) arm.add(bolt(q[0], .07, q[1]));
    put('arm-' + a.k, arm, [c * IN, .09, s * IN], [0, yaw, 0], [a.x * .7, .15, a.z * .7]);
    const mx = c * (IN + ARM), mz = s * (IN + ARM);
    put('motor-' + a.k, makeMotor(a.dir), [mx, .14, mz], [0, yaw, 0], [a.x * .35, 1, a.z * .35]);
    put('esc-' + a.k, makeBoard('esc'), [c * (IN + .72), .2, s * (IN + .72)], [0, yaw, 0], [a.x * .5, .7, a.z * .5]);
    put('prop-' + a.k, makeProp(a.dir), [mx, .6, mz], [0, yaw + .5, 0], [a.x * .3, 1.3, a.z * .3]);
  }
  put('pdb', makeBoard('pdb'), [0, .1, 0], [0, 0, 0], [0, .8, 0]);
  put('fc', makeBoard('fc'), [0, .76, -.05], [0, 0, 0], [0, 1.3, 0]);
  put('gps', makeBoard('gps'), [0, 1.24, -.62], [0, 0, 0], [0, 1.4, -.8]);
  put('rx', makeBoard('rx'), [0, .64, .52], [0, 0, 0], [0, 1, .9]);
  put('rid', makeBoard('rid'), [-.42, .66, .1], [0, PI / 2, 0], [-.9, 1, 0]);
  put('battery', makeBattery(), [0, -.33, .05], [0, 0, 0], [0, -1.4, 0]);
  put('camera', makeCamera(), [0, -.22, -.98], [.12, 0, 0], [0, -.3, -1.2]);
  return P;
}
export function makeDrone() {
  const parts = droneParts(), g = new T.Group(); for (const o of Object.values(parts)) g.add(o);
  const spinners = LAYOUT.map(a => { const d = propDisc(); d.position.y = .02; d.visible = false; parts['prop-' + a.k].add(d); parts['motor-' + a.k].userData.nut.visible = true; return { a, prop: parts['prop-' + a.k], bell: parts['motor-' + a.k].userData.bell, disc: d }; });
  g.userData = { parts, spinners, spin(dt, speed) { spinners.forEach(s => { const w = -s.a.dir * speed * dt; s.prop.rotation.y += w; s.bell.rotation.y += w; s.disc.visible = Math.abs(speed) > 14; }); } };
  return g;
}

// ---------- furniture ----------
export function bench(w = 8, d = 4, top = '#c69b63', o = {}) {
  const g = new T.Group();
  g.add(slab(w, .22, d, .08, mat(top, .55), 0, -.11, 0, .2));
  const leg = mat(o.leg || '#2c3e4c', .45, .35);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(.18, 3, .18, leg, x * (w / 2 - .35), -1.7, z * (d / 2 - .35)));
  g.add(box(w - .9, .14, .1, leg, 0, -2.6, -(d / 2 - .35)), box(w - .7, .3, .08, leg, 0, -.4, d / 2 - .35), box(w - .7, .3, .08, leg, 0, -.4, -(d / 2 - .35)));
  return g;
}
// A painted shop wall with its name on it, a window row and a floor.
export function room(w, name, { band = '#1d6fa5', wall = '#f0eee8', z = -7, y = -3.2, wide = 46, high = 16 } = {}) {
  const f = mesh(new T.PlaneGeometry(wide * 1.6, 60), M.concrete(), 0, y, 0, false); f.rotation.x = -PI / 2; w.add(f);
  const b = mesh(new T.PlaneGeometry(wide * 1.6, high), mat(wall, .9), 0, y + high / 2, z, false); w.add(b);
  const s = mesh(new T.PlaneGeometry(wide * 1.6, 4.6), mat(band, .7), 0, y + 2.3, z + .02, false); w.add(s);
  const t = textTex(name, { w: 2048, h: 256, font: '700 210px "Saira Condensed",sans-serif', color: '#ffffff' });
  const d = decal(17, 2.12, t, 0, y + 6.5, z + .06, 0); d.material.color.set(band); d.castShadow = false; w.add(d);
  for (const x of [-15, 15]) { w.add(mesh(new T.PlaneGeometry(6.4, 4.4), new T.MeshBasicMaterial({ color: '#d9eefb' }), x, y + 8.4, z + .05, false)); for (const q of [-3.2, 0, 3.2]) w.add(box(.16, 4.6, .16, M.white(), x + q, y + 8.4, z + .1)); for (const q of [-2.2, 0, 2.2]) w.add(box(6.6, .16, .16, M.white(), x, y + 8.4 + q, z + .1)); }
}
export const tray = (w, d, color = '#3b4750') => { const g = new T.Group(), m = mat(color, .7); g.add(slab(w, .06, d, .1, m, 0, .03, 0)); g.add(box(w, .16, .05, m, 0, .1, d / 2), box(w, .16, .05, m, 0, .1, -d / 2), box(.05, .16, d, m, w / 2, .1, 0), box(.05, .16, d, m, -w / 2, .1, 0)); return g; };
export const matTop = (w, d, color = '#1f6f78') => { const t = canvasTex(512, 320, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * W / 16, 0); c.lineTo(i * W / 16, H); c.stroke(); } for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(0, i * H / 10); c.lineTo(W, i * H / 10); c.stroke(); } }); const g = group(slab(w, .04, d, .12, mat(color, .85), 0, .02, 0)); g.add(decal(w - .2, d - .2, t, 0, .045, 0)); return g; };
