// The hangar at night: seven benches under their own light, a drone in the middle, an airplane on the ramp outside the door.
// Designed by Jarret A. Orcutt, instructional designer.
import { T, World, show, M, mat, box, cyl, slab, group, mesh, tube, torus, decal, textTex, canvasTex, tween, reduced, gl, has3d } from './engine.js';
import { makeDrone, bench, tray, matTop } from './models.js';
import { bake } from './bake.js';
import { Room, mirrorFloor, beam, lit } from './hub-look.js';
import { loadLand, makeLand } from './land.js';
import { $, h, bar, state, btn, CREDIT } from './ui.js';
import { STATIONS } from './data.js';
import { BAYS } from './catalog.js';

let W = null;
const PI = Math.PI, small = matchMedia('(pointer:coarse)').matches;

function sky() {
  return new T.Mesh(new T.SphereGeometry(300, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
void main(){vec3 d=normalize(p);float y=max(d.y,0.),x=d.x*.5+.5;vec3 low=mix(vec3(.20,.42,.62),vec3(.95,.45,.26),smoothstep(.35,.62,x));vec3 k=mix(low,vec3(.05,.13,.25),smoothstep(0.,.17,y));k=mix(k,vec3(.008,.016,.035),smoothstep(.1,.5,y));
vec3 g=floor(d*170.);float s=h(g);k+=vec3(.8,.9,1.)*step(.9975,s)*smoothstep(.05,.3,y)*fract(s*7919.)*1.4;gl_FragColor=vec4(k,1.);}` }));
}
// Mountain ridges in layers, paler with distance.
function ridge(z, hgt, color, seed, w = 420) {
  const n = 260, s = new T.Shape(); s.moveTo(-w / 2, -8);
  const f = x => { let y = 0, a = 1, q = seed; for (let o = 0; o < 7; o++) { y += a * Math.abs(Math.sin(x * .013 * 2 ** o + q)); a *= .52; q = q * 1.7 + 2.1; } return y / 1.9; };
  for (let i = 0; i <= n; i++) { const x = (i / n - .5) * w; s.lineTo(x, hgt * (.35 + .65 * f(x))); }
  s.lineTo(w / 2, -8); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color })); m.position.z = z; return m;
}
const AT = { pathways: [-10.4, 4.6, .6], 'drone-test': [-11.2, -1.8, .85], structures: [-6.4, -8.6, .4], workshop: [0, -7.8, 0], aircraft: [7.6, -8.2, -.5], solder: [11.2, -1.8, -.85], quality: [10.4, 4.6, -.6] };

async function build() {
  const w = new World({ r: 24, theta: .2, phi: 1.33, target: [0, 3.4, -2], minR: 6, maxR: 34, minPhi: .9, maxPhi: 1.5, thetaRange: [-1.1, 1.1], fov: 42, bg: '#05080b', sun: 1.5, ambient: .16, shadow: 21, sunPos: [7, 26, 17], sunColor: '#dcecff', far: 900 });
  w.stiff = 2.4; w.sun.shadow.camera.far = 90;
  w.add(sky(), ridge(-170, 40, '#22405a', 1.3), ridge(-140, 30, '#142a3d', 4.1), ridge(-110, 19, '#0b1926', 7.7), ridge(-86, 9, '#060e15', 2.2));
  const out = group(), flat = (a, b, m, x, y, z) => { const o = mesh(new T.PlaneGeometry(a, b), m, x, y, z, false); o.rotation.x = -PI / 2; return o; };
  for (const x of [-15, 0]) out.add(mesh(new T.SphereGeometry(.18, 10, 8), lit(7, 6.4, 5), x, 5.4, -30, false), cyl(.05, .05, 5.4, mat('#39444d', .5, .5), x, 2.7, -30, 8));
  if (!small) { const L = new T.PointLight('#ffe9c8', 260, 30, 1.8); L.position.set(-6, 6, -20); w.add(L); }
  out.add(flat(500, 170, mat('#1a2026', 1), 0, -.08, -100), flat(64, 60, mat('#2a3037', .85), 0, -.05, -43), flat(.3, 56, lit(1.5, 1.05, .25), 0, -.02, -41));
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) out.add(mesh(new T.SphereGeometry(.13, 10, 8), lit(.5, 2.4, 6), s * 15, .18, -18 - i * 9, false));
  for (const x of [-34, -30, 29, 34, 40]) out.add(mesh(new T.SphereGeometry(.22, 10, 8), lit(6, 3.4, 1.4), x, 1.5, -80 - x * .3, false));
  w.add(bake(out));
  const floor = mirrorFloor(44, 34); floor.position.set(0, 0, 2); w.add(floor);

  // the arch: dark steel, and every other rib carries a line of light
  const R = 19.5, steel = mat('#4b5964', .42, .75), hall = group(), arc = (r, z, t, m) => { const o = mesh(new T.TorusGeometry(r, t, 8, 72, PI), m, 0, 0, z); o.scale.y = .66; return o; }, glowing = lit(1.5, 2.9, 4.2);
  for (let n = 0, z = -12; z <= 16; z += 4, n++) {
    hall.add(arc(R, z, .15, steel), arc(R - 1.1, z, .09, steel)); if (n % 2 === 0) hall.add(arc(R - 1.24, z, .035, glowing));
    for (let i = 1; i < 16; i++) { const a = i / 16 * PI, b = (i + (i % 2 ? .5 : -.5)) / 16 * PI, p = new T.Vector3(Math.cos(a) * R, Math.sin(a) * R * .66, z), q = new T.Vector3(Math.cos(b) * (R - 1.1), Math.sin(b) * (R - 1.1) * .66, z), m = cyl(.05, .05, 1, steel, 0, 0, 0, 8); m.scale.y = p.distanceTo(q); m.position.copy(p).lerp(q, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize()); hall.add(m); }
  }
  for (let i = 1; i < 12; i++) { const a = i / 12 * PI; hall.add(box(.12, .12, 28, steel, Math.cos(a) * (R + .05), Math.sin(a) * (R + .05) * .66, 2)); }
  for (const s of [-1, 1]) { hall.add(box(.07, .05, 28, glowing, s * 14.2, .03, 2)); for (let i = 0; i < 3; i++) { const d = group(slab(3, 9.6, .16, .04, mat(i % 2 ? '#39444d' : '#2f3a43', .5, .5)), box(2.4, 1.5, .06, mat('#7fb6cf', .1, .6), 0, 1.7, .1)); d.position.set(s * (15.7 - i * .5), 4.8 - i * .5, -12.4 - i * .3); hall.add(d); } }
  const skin = new T.Mesh(new T.CylinderGeometry(R + .25, R + .25, 30, 72, 1, true, -PI / 2, PI), new T.MeshStandardMaterial({ color: '#1b242c', roughness: .7, metalness: .35, side: T.BackSide })); skin.rotation.x = -PI / 2; skin.scale.z = .66; skin.position.set(0, 0, 2); hall.add(skin);
  bake(hall).traverse(o => { o.castShadow = false; }); w.add(hall, bake(plane()));

  // the drone on its stand
  const stand = group(cyl(2.7, 2.9, .3, mat('#1d262e', .35, .6), 0, .15, 0, 72), cyl(2.3, 2.3, .02, mat('#0c1116', .2, .5), 0, .31, 0, 72)); for (const r of [2.5, 2.78]) stand.add(mesh(new T.TorusGeometry(r, .022, 8, 96).rotateX(PI / 2), glowing, 0, .315, 0, false)); bake(stand); stand.position.z = 1; w.add(stand);
  const d = makeDrone(), sp = d.userData.spinners; bake(d, sp.flatMap(q => [q.prop, q.bell])); sp.forEach(q => { bake(q.prop, [q.disc]); bake(q.bell); }); d.scale.setScalar(.98); w.add(d);
  const cone = beam(2.6, 9.4, '#8fd3ff', .8); cone.position.set(0, 5, 1); w.add(cone);
  let up = 0; w.onTick((dt, t) => { up += ((w.at === -1 ? 0 : 7.5) - up) * Math.min(1, dt * 2.2); cone.visible = up < 1; d.position.set(0, 2.75 + up + Math.sin(t * 1.3) * .12, 1); d.rotation.set(Math.cos(t * 1.1) * .03, t * .16 + .6, Math.sin(t * .9) * .03); d.userData.spin(dt, reduced ? 0 : 34); w.room.u.t.value = t; });

  // seven benches, each under its own lamp
  const mk = { pathways: await mapTable(), 'drone-test': simBooth(), workshop: buildBench(), solder: solderBench(), quality: qualBench(), structures: sheetBench(), aircraft: engineStand() };
  w.stops = stops().map((s, i) => {
    const g = bake(mk[s.id], mk[s.id].userData.keep || []), [x, z, ry] = AT[s.id], lamp = group(cyl(.9, 1.05, .16, mat('#2b353e', .4, .7), 0, 10, 0, 40), cyl(.8, .8, .02, lit(3.2, 3.6, 4), 0, 9.91, 0, 40), cyl(.03, .03, 3, M.black(), 0, 11.4, 0, 8)); g.position.set(x, 0, z); g.rotation.y = ry; bake(lamp); lamp.position.set(x, 0, z); lamp.traverse(o => { o.castShadow = false; });
    const b = beam(3.9, 9.8, '#bfe3ff', .55), ring = mesh(new T.TorusGeometry(3.9, .03, 6, 90).rotateX(PI / 2), lit(.5, 1.3, 2), x, .03, z, false); b.position.set(x, 4.95, z); w.add(g, lamp, b, ring);
    const S = { ...s, i, x, z, ry, b, ring }, open = () => { pick(i); setTimeout(() => { if (s.href) location.href = s.href; else location.hash = s.id; }, reduced ? 0 : 650); };
    w.pickable(g, open, 'Open ' + s.n); S.label = w.label(new T.Vector3(x, 0, z), s.n, { cls: 'sta', click: open, dy: s.id === 'drone-test' || s.id === 'workshop' ? 6.9 : 5.6 }); S.label.el.dataset.n = i + 1; return S;
  });
  w.sun.intensity = 2.9;

  w.room = new Room(); const back = w.scene; w.floor = floor; w.beams = w.stops.map(s => s.b);
  let n = 0; w.draw = r => { n++; if (w.room.level) { if (w.room.level > 1 || small) (small && n % 2) || floor.draw(r, back, w.camera, .3); w.room.draw(r, back, w.camera); } else r.render(back, w.camera); };
  w.px = small ? 1.1e6 : 2.6e6;   // most dots drawn in one picture
  w.ease = () => { if (w.px > 8e5) { w.px *= .62; return true; } if (!w.room.level) return false; if (!--w.room.level || !small) floor.off(); return true; };
  w.home = now => { mark(-1); w.touched = false; const tall = tallness(w); w.look({ r: (tall ? 21 : 25.5) / w.fit(), theta: 0, phi: tall ? 1.42 : 1.38, target: [!tall && innerWidth > 1100 ? -.6 : 0, tall ? 4.2 : 3.2, tall ? -3 : -2] }, now); };
  w.onTick((dt, t) => { if (!w.touched && w.at === -1 && !reduced) w.goal.theta = Math.sin(t * .12) * .14; for (const s of w.stops) { const k = s.i === w.at ? 1 : 0, m = s.b.material.uniforms.k; m.value += ((k ? 1.5 : .55) - m.value) * Math.min(1, dt * 5); s.ring.material.color.setRGB(.5 + k * 1.6, 1.3 + k * 2.4, 2 + k * 3); } });
  return w;
}
/** A tall screen gets a wider lens, so a phone sees the room and not a slice of it. */
const tallness = w => { const s = $('#stage'), t = s.clientHeight > s.clientWidth; w.camera.fov = t ? 62 : 42; w.camera.updateProjectionMatrix(); return t; };
const mark = i => { if (W) W.at = i; W?.stops?.forEach(s => { s.label.el.classList.toggle('on', s.i === i); s.label.wt = null; }); document.querySelectorAll('#hero .dock a').forEach((a, n) => a.classList.toggle('on', n === i)); };
/** Walk up to one bench. */
function pick(i) { if (!W?.stops || W.at === i) return; const s = W.stops[i], t = tallness(W); mark(i); W.look({ r: (t ? 12.5 : 10.5) / W.fit(), theta: s.ry * (Math.abs(s.x) > 11 ? 1.2 : .85), phi: 1.22, target: [s.x, t ? 2.3 : 2.5, s.z] }); }

function legsTable(w, d, top = '#eef0ee') { const g = bench(w, d, top); g.position.y = 2.9; g.traverse(o => { if (o.isMesh && o.position.y < -1) { o.scale.y = .9; } }); return group(g); }
async function mapTable() {
  await loadLand(); const g = legsTable(5, 4.6, '#dfe5e6'), L = makeLand(3.7, .00017, 1150, 3); L.mesh.position.y = 2.94; g.add(L.mesh, slab(4.1, .06, 4.5, .05, mat('#12202b', .4), 0, 2.93, 0));
  const pts = [[-119.8, 39.53], [-119.77, 39.16], [-118.72, 39.42], [-118.63, 38.53]].map(p => L.place(...p));
  pts.forEach((p, i) => { p.y += 2.96; g.add(cyl(.03, .012, .7, M.red(), p.x, p.y + .35, p.z), mesh(new T.SphereGeometry(.09, 16, 12), M.red(), p.x, p.y + .72, p.z)); if (i) { const a = pts[0].clone().setY(pts[0].y + .72), b = p.clone().setY(p.y + .72), m = a.clone().lerp(b, .5); m.y += .7; g.add(mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 24, .02, 6), M.white())); } });
  g.userData.keep = [L.mesh]; return g;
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
  const d = makeDrone(); d.scale.setScalar(.5); d.position.set(0, 3.45, .1); d.rotation.y = .5; for (const k in d.userData.parts) if (k.startsWith('prop')) d.userData.parts[k].visible = false; d.userData.parts.top.position.y += 1.2; d.userData.parts.fc.position.y += 2.1; d.userData.parts.gps.position.y += 2.6; bake(d); g.add(d);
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
const ORDER = Object.keys(AT), stops = () => [...STATIONS, ...BAYS.filter(b => ['structures', 'aircraft'].includes(b.id) && b.lessons.length).map(b => ({ id: b.id, n: b.n, d: b.d, href: 'lessons.html#' + b.id }))].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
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
/** The airplane outside, in its own light. */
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

export async function enter() {
  const done = s => s.skills.filter(k => state.skills[k]).length / s.skills.length, all = stops();
  const dock = h('div', { class: 'dock', role: 'list', 'aria-label': 'The benches' }, all.map((s, i) => h('div', { role: 'listitem' }, h('a', { href: s.href || '#' + s.id }, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, s.n), h('span', {}, s.d), h('em', {}, 'Open'), s.skills ? bar(done(s), s.n + ' progress') : null))));
  $('#hero').replaceChildren(
    h('div', { class: 'say' }, h('h1', {}, 'The 3D hangar'), h('p', {}, 'Pick a bench and practice.'), h('div', { class: 'row' }, btn('Take the two-minute tour', () => import('./tour.js').then(m => m.start(STATIONS.map(s => s.id).concat('passport'), true))), h('a', { class: 'btn go', href: 'lessons.html' }, 'See all lessons')), h('p', { class: 'small' }, CREDIT)),
    dock);
  // Swiping the cards walks the hangar. A tap on a card opens it.
  const cards = [...dock.querySelectorAll('a')], mid = () => { const c = dock.getBoundingClientRect(), x = c.left + c.width / 2; let b = 0, m = 1e9; cards.forEach((a, i) => { const r = a.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x); if (d < m) { m = d; b = i; } }); return b; };
  dock.addEventListener('scroll', () => { if (dock.scrollWidth > dock.clientWidth + 8) pick(dock.scrollLeft < 8 ? 0 : dock.scrollLeft > dock.scrollWidth - dock.clientWidth - 8 ? cards.length - 1 : mid()); }, { passive: true });
  cards.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(i); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) pick(i); }); });
  dock.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') W?.home?.(); });
  if (!has3d()) return;
  if (!W) { const b = await build(); W ||= b; }
  if (location.hash.slice(1) && location.hash !== '#hangar') return;
  show(W); W.at = -1; W.home(true); if (!reduced) { const g = W.cam; g.r *= 1.35; g.theta = .5; }
}
let turn = 0; addEventListener('resize', () => { clearTimeout(turn); turn = setTimeout(() => { if (W && document.body.dataset.view === 'hangar') { const i = W.at; if (i < 0) W.home(); else { W.at = -2; pick(i); } } }, 150); });
