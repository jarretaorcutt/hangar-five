// The hangar: a walk-in view of all five stations with the Sierra outside the door.
import { T, World, show, M, mat, box, cyl, slab, group, mesh, tube, torus, decal, textTex, canvasTex, isDark, tween, reduced, lerp } from './engine.js';
import { makeDrone, bench, tray, matTop, propDisc } from './models.js';
import { loadLand, makeLand } from './land.js';
import { $, h, bar, state, btn, CREDIT } from './ui.js';
import { STATIONS } from './data.js';
import { BAYS } from './catalog.js';

let W = null, night = null;
const PI = Math.PI;

function sky(night) {
  return new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new T.Color(night ? '#10233a' : '#2f86c2') }, b: { value: new T.Color(night ? '#d9805a' : '#dcebf0') }, c: { value: new T.Color(night ? '#5a4a66' : '#a9d0e4') } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b,c;void main(){float y=max(p.y,0.);vec3 k=mix(b,c,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.08,.6,y));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'
  }));
}
// Mountain ridges in layers, paler with distance.
function ridge(z, hgt, color, seed, w = 420, base = 0) {
  const n = 220, s = new T.Shape(); s.moveTo(-w / 2, base - 8);
  const f = x => { let y = 0, a = 1, q = seed; for (let o = 0; o < 6; o++) { y += a * Math.abs(Math.sin(x * .013 * 2 ** o + q)); a *= .52; q = q * 1.7 + 2.1; } return y / 1.9; };
  for (let i = 0; i <= n; i++) { const x = (i / n - .5) * w; s.lineTo(x, base + hgt * (.35 + .65 * f(x))); }
  s.lineTo(w / 2, base - 8);
  const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color, fog: false })); m.position.z = z; return m;
}
function snow(z, hgt, seed, color) { const m = ridge(z, hgt, color, seed); return m; }

async function build() {
  night = isDark();
  const w = new World({ r: 25, theta: .3, phi: 1.33, target: [0, 3.1, -2], minR: 14, maxR: 32, minPhi: .9, maxPhi: 1.46, thetaRange: [-.75, .85], fov: 42, bg: night ? '#1a2a3d' : '#cfe6f0', sun: night ? 2.0 : 3.6, ambient: night ? .34 : .62, shadow: 22, sunPos: [16, 20, -22], sunColor: night ? '#ffb088' : '#fff1d6', far: 900 });
  w.stiff = 2.6; w.sun.shadow.camera.far = 90;
  const dome = sky(night); w.add(dome);
  w.add(ridge(-170, 40, night ? '#6d5a6e' : '#a3c3d6', 1.3), ridge(-140, 30, night ? '#52465c' : '#7fa7bd', 4.1), ridge(-110, 19, night ? '#3c364a' : '#6d8a83', 7.7), ridge(-86, 9, night ? '#2e2a37' : '#a8a27c', 2.2));
  const playa = mesh(new T.PlaneGeometry(500, 170), new T.MeshStandardMaterial({ color: night ? '#6a5a55' : '#e2d2ae', roughness: 1 }), 0, -.06, -100, false); playa.rotation.x = -PI / 2; w.add(playa);
  // apron and taxi line
  const ap = mesh(new T.PlaneGeometry(60, 42), new T.MeshStandardMaterial({ color: night ? '#5e5f63' : '#a9aaa6', roughness: .9 }), 0, -.03, -34, false); ap.rotation.x = -PI / 2; w.add(ap);
  const ln = mesh(new T.PlaneGeometry(.35, 40), mat('#e8b320', .8), 0, -.01, -33, false); ln.rotation.x = -PI / 2; w.add(ln);
  // floor
  const f = mesh(new T.PlaneGeometry(44, 32), M.concrete(), 0, 0, 2, false); f.rotation.x = -PI / 2; w.add(f);
  for (const x of [-13.8, 13.8]) { const s = mesh(new T.PlaneGeometry(.16, 30), mat('#cf2027', .7), x, .012, 1, false); s.rotation.x = -PI / 2; w.add(s); }
  // arched ribs, skin and the door opening
  const R = 19.5, rib = mat(night ? '#8b98a1' : '#eef1f0', .5, .2), arc = (r, z, t) => { const m = mesh(new T.TorusGeometry(r, t, 6, 60, PI), rib, 0, 0, z); m.scale.y = .66; return m; };
  for (let z = -12; z <= 16; z += 4) { w.add(arc(R, z, .16), arc(R - 1.1, z, .1)); for (let i = 1; i < 16; i++) { const a = i / 16 * PI, b = (i + (i % 2 ? .5 : -.5)) / 16 * PI; const p = new T.Vector3(Math.cos(a) * R, Math.sin(a) * R * .66, z), q = new T.Vector3(Math.cos(b) * (R - 1.1), Math.sin(b) * (R - 1.1) * .66, z); const L = p.distanceTo(q), m = cyl(.05, .05, 1, rib); m.scale.y = L; m.position.copy(p).lerp(q, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize()); m.castShadow = false; w.add(m); } }
  const skin = new T.Mesh(new T.CylinderGeometry(R + .25, R + .25, 30, 60, 1, true, -PI / 2, PI), new T.MeshStandardMaterial({ color: night ? '#3f4d59' : '#dfe8ea', emissive: night ? '#1c2a36' : '#9fb4bd', emissiveIntensity: .55, roughness: .8, metalness: 0, side: T.BackSide })); skin.rotation.x = -PI / 2; skin.scale.z = .66; skin.position.set(0, 0, 2); w.add(skin);
  for (let i = 0; i < 4; i++) for (const x of [-7, 7]) { const z = -8 + i * 7; w.add(cyl(.02, .02, 2.2, M.black(), x, 11.1, z)); const sh = mesh(new T.ConeGeometry(.7, .5, 28, 1, true), new T.MeshStandardMaterial({ color: '#1a659a', side: T.DoubleSide, roughness: .4 }), x, 9.9, z); w.add(sh, mesh(new T.SphereGeometry(.24, 16, 12), new T.MeshBasicMaterial({ color: '#fff6df' }), x, 9.75, z, false)); if (night) { const L = new T.PointLight('#ffdfae', 60, 24, 1.8); L.position.set(x, 9.2, z); w.add(L); } }
  // door leaves, folded to the sides
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const d = group(slab(3, 9.6, .16, .04, mat(i % 2 ? '#e6eae8' : '#d3dad9', .55, .1)), box(2.4, 1.5, .06, new T.MeshStandardMaterial({ color: '#bfe0ee', roughness: .1, metalness: .3 }), 0, 1.7, .1)); d.position.set(s * (15.7 - i * .5), 4.8 - i * .5, -12.4 - i * .3); w.add(d); }

  // a light airplane on the apron
  w.add(plane());

  // hero drone on a turntable
  const stand = group(cyl(2.7, 2.8, .3, M.white(), 0, .15, 0, 64), cyl(2.72, 2.72, .05, M.red(), 0, .26, 0, 64)); stand.position.set(0, 0, 1); w.add(stand);
  const d = makeDrone(); d.scale.setScalar(.92); d.position.set(0, 2.6, 1); w.add(d);
  w.onTick((dt, t) => { d.position.y = 2.7 + Math.sin(t * 1.3) * .12; d.rotation.y = t * .16 + .6; d.rotation.z = Math.sin(t * .9) * .03; d.rotation.x = Math.cos(t * 1.1) * .03; d.userData.spin(dt, reduced ? 0 : 34); });

  // five stations
  const at = { pathways: [-10.4, 0, 4.6, .6], 'drone-test': [-11.2, 0, -1.8, .85], structures: [-6.4, 0, -8.6, .4], workshop: [0, 0, -7.8, 0], aircraft: [7.6, 0, -8.2, -.5], solder: [11.2, 0, -1.8, -.85], quality: [10.4, 0, 4.6, -.6] };
  const mk = { pathways: await mapTable(), 'drone-test': simBooth(), workshop: buildBench(), solder: solderBench(), quality: qualBench(), structures: sheetBench(), aircraft: engineStand() };
  for (const s of stops()) {
    const g = mk[s.id], [x, y, z, ry] = at[s.id]; g.position.set(x, y, z); g.rotation.y = ry; w.add(g);
    const open = () => fly(g, s.id); w.pickable(g, open, 'Open ' + s.n);
    w.label(new T.Vector3(x, 0, z), s.id === 'structures' ? 'Structures' : s.n, { cls: 'sta', click: open, dy: 4.7 });
  }
  function fly(g, id) { const p = g.position; w.look({ r: 9, theta: g.rotation.y, phi: 1.2, target: [p.x, 2.4, p.z] }); setTimeout(() => { const s = stops().find(s => s.id === id); if (s.href) location.href = s.href; else location.hash = id; }, reduced ? 0 : 620); }
  w.home = () => { w.look({ r: 25, theta: .3, phi: 1.33, target: [0, 3.1, -2] }, true); w.look({ r: 23, theta: 0, phi: 1.36, target: [innerWidth > 900 ? -3 : 0, 3.3, -2] }); w.touched = false; };
  w.onTick((dt, t) => { if (!w.touched && !reduced) w.goal.theta = Math.sin(t * .12) * .16; });
  return w;
}

function legsTable(w, d, top = '#eef0ee') { const g = bench(w, d, top); g.position.y = 2.9; g.traverse(o => { if (o.isMesh && o.position.y < -1) { o.scale.y = .9; } }); return group(g); }
async function mapTable() {
  await loadLand(); const g = legsTable(5, 4.6, '#dfe5e6'), L = makeLand(3.7, .00017); L.mesh.position.y = 2.94; g.add(L.mesh, slab(4.1, .06, 4.5, .05, mat('#12202b', .4), 0, 2.93, 0));
  const pts = [[-119.8, 39.53], [-119.77, 39.16], [-118.72, 39.42], [-118.63, 38.53]].map(p => L.place(...p));
  pts.forEach((p, i) => { p.y += 2.96; g.add(cyl(.03, .012, .7, M.red(), p.x, p.y + .35, p.z), mesh(new T.SphereGeometry(.09, 16, 12), M.red(), p.x, p.y + .72, p.z)); if (i) { const a = pts[0].clone().setY(pts[0].y + .72), b = p.clone().setY(p.y + .72), m = a.clone().lerp(b, .5); m.y += .7; g.add(mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 24, .02, 6), M.white())); } });
  return g;
}
function simBooth() {
  const g = legsTable(5, 3, '#274c63');
  const scr = canvasTex(1024, 560, (c, W, H) => {
    c.fillStyle = '#f3ecd3'; c.fillRect(0, 0, W, H); c.fillStyle = '#dfe3b4'; c.beginPath(); c.ellipse(760, 160, 300, 190, .4, 0, 7); c.fill(); c.fillStyle = '#e6cf9d'; c.beginPath(); c.ellipse(820, 120, 150, 90, .4, 0, 7); c.fill();
    c.strokeStyle = '#a02a6c'; c.lineWidth = 7; c.beginPath(); c.arc(420, 300, 210, 0, 7); c.stroke(); c.lineWidth = 7; c.beginPath(); c.arc(420, 300, 110, 0, 7); c.stroke(); c.strokeStyle = '#1d4f91'; c.setLineDash([22, 14]); c.beginPath(); c.arc(840, 380, 110, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = '#1d4f91';
    for (const [x, y] of [[420, 300], [840, 380]]) { c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 14, y + 14); c.lineTo(x + 14, y - 14); c.stroke(); }
    c.font = '700 44px "Saira Condensed",sans-serif'; c.fillText('84', 555, 215); c.fillText('SFC', 545, 258); c.fillRect(545, 220, 62, 4);
  });
  const s = group(slab(4.4, 2.6, .16, .06, M.black()), mesh(new T.PlaneGeometry(4.15, 2.35), new T.MeshBasicMaterial({ map: scr }), 0, 0, .09, false)); s.position.set(0, 4.75, -.8); g.add(s, box(.4, .9, .2, M.black(), 0, 3.2, -.85), slab(1.6, .1, .9, .1, M.black(), 0, 2.98, -.7));
  const c = group(slab(1.7, .24, 1, .16, mat('#eceeec', .4)), cyl(.05, .05, .4, M.black(), -.45, .3, 0), cyl(.05, .05, .4, M.black(), .45, .3, 0), cyl(.13, .13, .08, M.red(), -.45, .5, 0), cyl(.13, .13, .08, M.red(), .45, .5, 0)); c.position.set(0, 3.05, .75); g.add(c); return g;
}
function buildBench() {
  const g = legsTable(7.2, 3.2, '#c69b63'); const m = matTop(4.6, 2.6, '#1f6f78'); m.position.y = 2.9; g.add(m);
  const d = makeDrone(); d.scale.setScalar(.5); d.position.set(0, 3.45, .1); d.rotation.y = .5; for (const k in d.userData.parts) if (k.startsWith('prop')) d.userData.parts[k].visible = false; d.userData.parts.top.position.y += 1.2; d.userData.parts.fc.position.y += 2.1; d.userData.parts.gps.position.y += 2.6; g.add(d);
  const t = tray(1.6, 1.3); t.position.set(2.7, 2.9, .2); g.add(t); for (let i = 0; i < 9; i++) g.add(cyl(.05, .05, .1, M.steel(), 2.2 + (i % 3) * .45, 3.0, -.15 + Math.floor(i / 3) * .3, 8));
  const pb = mesh(new T.PlaneGeometry(7, 2.6), canvasPeg(), 0, 4.7, -1.55); g.add(pb); for (let i = 0; i < 6; i++) { const x = -2.7 + i * 1.05; g.add(cyl(.07, .07, .55, i % 2 ? M.red() : M.yellow(), x, 5.1, -1.45), cyl(.025, .025, .7, M.steel(), x, 4.5, -1.45)); } return g;
}
const canvasPeg = () => new T.MeshStandardMaterial({ roughness: .8, map: canvasTex(64, 64, c => { c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#8d8778'; c.beginPath(); c.arc(32, 32, 6, 0, 7); c.fill(); }, { repeat: [28, 10] }) });
function solderBench() {
  const g = legsTable(5.4, 3, '#dfe3e1'); const m = matTop(4.4, 2.4, '#2a7a5e'); m.position.y = 2.9; g.add(m);
  const st = group(slab(1.1, .9, 1.1, .08, mat('#2c3e4c', .4)), decal(.8, .4, textTex('650°F', { w: 256, h: 128, color: '#ff6b5e', font: '700 92px "Saira Condensed",sans-serif', bg: '#101418' }), 0, .12, .56, 0)); st.position.set(-1.6, 3.4, -.5); g.add(st);
  const iron = group(cyl(.1, .13, 1, M.blue(), 0, 0, 0), cyl(.05, .05, .5, M.steel(), 0, -.72, 0), mesh(new T.ConeGeometry(.045, .25, 16), M.copper(), 0, -1.08, 0)); iron.children[2].rotation.x = PI; iron.position.set(.55, 3.95, .2); iron.rotation.z = -.7; iron.rotation.x = .25; g.add(iron);
  const pc = group(slab(1.5, .08, 1.05, .06, M.pcb())); for (let i = 0; i < 24; i++) pc.add(cyl(.035, .035, .1, M.gold(), -.6 + (i % 8) * .17, 0, -.3 + Math.floor(i / 8) * .3, 10)); pc.position.set(-.1, 3.05, .35); g.add(pc);
  const ring = torus(.55, .07, M.white(), 1.5, 5.1, .1); ring.rotation.x = 1.1; const lens = mesh(new T.CircleGeometry(.52, 32), M.glass(), 1.5, 5.1, .1, false); lens.rotation.x = 1.1 - PI / 2 + PI / 2; g.add(ring, lens, tube([[2.2, 2.9, -.9], [2.3, 4.5, -.9], [2.1, 5.4, -.5], [1.7, 5.2, -.2]], .05, M.alu())); return g;
}
function qualBench() {
  const g = legsTable(5.2, 3.2, '#3a4148'); g.add(slab(3.6, .5, 2.3, .06, mat('#23272b', .22, .1), 0, 3.15, 0));
  const pt = group(slab(1.5, .22, .9, .06, M.alu()), slab(.3, 1, .9, .05, M.alu(), -.6, .5, 0), cyl(.24, .24, .5, M.alu(), .35, .3, 0), cyl(.12, .12, .52, M.black(), .35, .3, 0)); pt.position.set(-.3, 3.52, 0); pt.rotation.y = .4; g.add(pt);
  const mic = group(torus(.42, .07, M.darkAlu(), 0, 0, 0, PI * 1.25), cyl(.09, .09, .7, M.alu(), .75, 0, 0)); mic.children[1].rotation.z = PI / 2; mic.children[0].rotation.z = PI * .85; mic.position.set(1.15, 3.55, .5); mic.rotation.x = -PI / 2; g.add(mic);
  const hg = group(slab(.7, .14, .7, .05, M.steel(), 0, .07, 0), box(.12, 2, .14, M.steel(), 0, 1.1, -.15), slab(.4, .3, .3, .05, M.red(), 0, 1.3, -.08), box(.6, .05, .08, M.steel(), .35, 1.2, .02)); hg.position.set(-1.35, 3.4, -.55); g.add(hg); return g;
}
/** The five stations, and the two bays that are lessons only. */
const stops = () => [...STATIONS, ...BAYS.filter(b => ['structures', 'aircraft'].includes(b.id) && b.lessons.length).map(b => ({ id: b.id, n: b.n, d: b.d, href: 'lessons.html#' + b.id }))];
function sheetBench() {
  const g = legsTable(5.4, 3, '#c69b63'); const m = matTop(4.6, 2.4, '#3a4148'); m.position.y = 2.9; g.add(m);
  const a = slab(2.9, .06, 1.5, .03, M.alu(), -.5, 3.05, .1), b = slab(1.7, .06, 1.5, .03, mat('#8fae7a', .5, .2), .75, 3.12, .1); a.rotation.y = b.rotation.y = .12; g.add(a, b);
  for (let i = 0; i < 6; i++) for (const x of [.15, .5]) { const X = x - .02, Z = -.45 + i * .22; g.add(i % 3 === 1 ? cyl(.06, .06, .5, mat('#c98a2b', .4, .3), X, 3.36, Z, 12) : mesh(new T.SphereGeometry(.05, 12, 8, 0, PI * 2, 0, PI / 2), M.alu(), X, 3.15, Z)); }
  const gun = group(cyl(.2, .2, 1.1, M.steel()), cyl(.12, .16, .4, M.steel(), 0, .72, 0), cyl(.08, .08, .5, M.black(), 0, 1.1, 0), slab(.26, .9, .36, .08, M.red(), .42, -.35, 0)); gun.children[3].rotation.z = .35; gun.rotation.z = PI / 2; gun.rotation.y = .5; gun.position.set(-1.35, 3.2, .85); g.add(gun);
  g.add(slab(.5, .4, .7, .04, M.steel(), 2.05, 3.12, .8)); const bay = group(); for (let i = 0; i < 4; i++) { const r = mesh(new T.TorusGeometry(1.5, .06, 8, 40, PI), M.alu(), 0, 0, i * -.55); bay.add(r); } const skin = new T.Mesh(new T.CylinderGeometry(1.56, 1.56, 1.8, 40, 1, true, -PI / 2, PI * .55), new T.MeshStandardMaterial({ color: '#a9bd96', roughness: .5, metalness: .25, side: T.DoubleSide })); skin.rotation.x = -PI / 2; skin.position.z = -.82; bay.add(skin); bay.scale.setScalar(.9); bay.position.set(0, 2.95, -.4); g.add(bay); return g;
}
function engineStand() {
  const g = group(), e = group(), prof = (l, m) => { const x = mesh(new T.LatheGeometry(l.map(p => new T.Vector2(...p)), 48), m); x.material.side = T.DoubleSide; return x; };
  e.add(prof([[1.5, 0], [1.62, .12], [1.62, 1.1], [1.45, 1.9], [1.36, 1.9], [1.4, 1.1], [1.42, .1]], mat('#e9ecea', .35, .1)), prof([[1.62, .6], [1.63, .62], [1.63, .8], [1.62, .82]], mat('#1a659a', .4)), prof([[.95, 1.5], [.8, 2.3], [.95, 2.9], [.7, 3.6], [.5, 4.1]], M.darkAlu()), prof([[.72, 3.3], [.66, 4], [.42, 4.5]], M.steel()), mesh(new T.ConeGeometry(.3, .6, 28).rotateX(PI), M.black(), 0, -.12, 0));
  for (let i = 0; i < 22; i++) { const b = slab(.26, .03, 1.1, .012, M.steel()); const q = group(b); b.position.z = .82; b.rotation.z = .6; q.rotation.y = i / 22 * PI * 2; q.position.y = .32; e.add(q); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; e.add(tube([[Math.cos(a) * .98, 1.7, Math.sin(a) * .98], [Math.cos(a + .3) * 1.02, 2.4, Math.sin(a + .3) * 1.02], [Math.cos(a + .1) * .9, 3.3, Math.sin(a + .1) * .9]], .035, i % 2 ? M.copper() : M.steel())); }
  e.rotation.x = -PI / 2; e.position.set(0, 3.1, 2); g.add(e);
  const y = mat('#e8b320', .5); for (const z of [1.1, -1.4]) g.add(tube([[-1.5, .35, z], [-1.5, 2, z], [-.95, 2.35, z]], .1, y), tube([[1.5, .35, z], [1.5, 2, z], [.95, 2.35, z]], .1, y), box(3.2, .16, .2, y, 0, .4, z)); for (const x of [-1.5, 1.5]) { g.add(box(.2, .16, 2.9, y, x, .4, -.15)); for (const z of [1.1, -1.4]) { const w = cyl(.2, .2, .14, M.rubber(), x, .2, z); w.rotation.z = PI / 2; g.add(w); } }
  return g;
}
function plane() {
  const g = new T.Group(), wh = new T.MeshPhysicalMaterial({ color: '#f5f6f4', roughness: .3, clearcoat: .8 }), bl = mat('#1a659a', .35);
  const prof = [[0, -4.6], [.12, -4.2], [.42, -2.6], [.78, -.6], [.86, .8], [.76, 2.2], [.5, 3], [.28, 3.35], [0, 3.4]].map(p => new T.Vector2(...p));
  const fus = mesh(new T.LatheGeometry(prof, 32), wh); fus.rotation.x = PI / 2; g.add(fus);
  const st = mesh(new T.CylinderGeometry(.875, .8, 1.4, 32, 1, true), bl); st.rotation.x = PI / 2; st.position.z = .9; st.scale.set(1.0, 1, 1.0); g.add(st);
  const cab = mesh(new T.SphereGeometry(.82, 28, 18, 0, PI * 2, 0, PI / 2), new T.MeshPhysicalMaterial({ color: '#284c60', roughness: .06, clearcoat: 1, metalness: .3 }), 0, .45, .6); cab.scale.set(.86, 1, 1.7); g.add(cab);
  const wing = mesh(wingGeo(11.5, 1.55), wh, 0, 1.28, .5); g.add(wing); for (const s of [-1, 1]) { g.add(slab(1.1, .1, 1.6, .05, M.red(), s * 5.25, 1.29, .5)); const strut = cyl(.05, .05, 3, wh, s * 1.55, .42, .5); strut.rotation.z = -s * 1.02; g.add(strut); }
  g.add(mesh(wingGeo(3.8, .95), wh, 0, .16, -4)); const fin = new T.Shape(); fin.moveTo(0, 0); fin.lineTo(1.4, 0); fin.lineTo(1.45, 1.75); fin.lineTo(.85, 1.8); fin.closePath(); const fm = mesh(new T.ExtrudeGeometry(fin, { depth: .1, bevelSize: .02, bevelThickness: .02 }), bl, .05, .12, -3.25); fm.rotation.y = PI / 2; fm.position.x = -.05; g.add(fm);
  for (const [x, z] of [[-1.15, .2], [1.15, .2], [0, 2.4]]) { const t = cyl(.3, .3, .2, M.rubber(), x, -1.25, z); t.rotation.z = PI / 2; g.add(t, tube([[x * .3, -.5, z - .1], [x * .8, -.9, z], [x, -1.25, z]], .05, wh)); }
  const pr = group(box(2.5, .16, .05, M.black())); pr.position.z = 3.45; pr.rotation.z = .5; g.add(pr, mesh(new T.ConeGeometry(.2, .4, 20).rotateX(PI / 2), M.red(), 0, 0, 3.55));
  g.position.set(-7.5, 1.62, -26); g.rotation.y = .65; g.scale.setScalar(1.05); return g;
}
const wingGeo = (span, chord) => { const s = new T.Shape(); s.moveTo(-chord * .35, 0); s.bezierCurveTo(-chord * .3, .16, chord * .1, .16, chord * .65, .01); s.lineTo(chord * .65, -.01); s.bezierCurveTo(chord * .1, -.05, -chord * .3, -.07, -chord * .35, 0); const g = new T.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -span / 2); g.rotateY(PI / 2); return g; };

export async function enter({ stage }) {
  const done = s => s.skills.filter(k => state.skills[k]).length / s.skills.length;
  $('#hero').replaceChildren(
    h('div', { class: 'say' }, h('h1', {}, 'Train for aerospace and drone jobs'), h('p', {}, 'Learn drones, electronics, aircraft work and quality inspection by doing it in 3D. Pick a bench and start.'), h('div', { class: 'row' }, btn('Take the two-minute tour', () => import('./tour.js').then(m => m.start(STATIONS.map(s => s.id).concat('passport'), true))), h('a', { class: 'btn go', href: 'lessons.html' }, 'See all lessons'), h('a', { class: 'btn', href: 'demo.html' }, 'Five-minute demo')), h('p', { class: 'small', style: 'color:inherit' }, CREDIT + '. Free to use. ', h('a', { href: '#about' }, 'Why I built it'))),
    h('div', { class: 'rail' }, stops().map(s => h('a', { href: s.href || '#' + s.id }, h('b', {}, s.n), h('span', {}, s.d), s.skills ? bar(done(s), s.n + ' progress') : null)))
  );
  if (!W || night !== isDark()) { W?.clearLabels(); W = await build(); }
  if (location.hash.slice(1) && location.hash !== '#hangar') return;
  show(W); W.home();
}
