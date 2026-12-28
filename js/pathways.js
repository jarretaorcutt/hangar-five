// Career map: class -> jobs -> employers on real Northern Nevada terrain. Tower height is Reno median pay.
import { T, World, show, M, mat, box, cyl, slab, group, mesh, isDark, tween, click, good, reduced, has3d, glow } from './engine.js';
import { loadLand, makeLand } from './land.js';
import { h, p, btn, link, more, table, state, save, earn } from './ui.js';
import { CLASSES, JOBS, EMP, CREDS, STATIONS, SRC, CHECKED } from './data.js';

let W = null, towers = {}, pads = {}, pins = {}, routes = [], panel, cls = 'hse', job = 'assembler';
const money = n => '$' + n.toFixed(2), year = n => '$' + (Math.round(n * 2080 / 100) * 100).toLocaleString('en-US');
const stName = Object.fromEntries(STATIONS.map(s => [s.id, s.n]));

async function build() {
  await loadLand(); const dark = isDark();
  const w = new World({ r: 24, theta: 0, phi: .98, target: [0, .6, 1.6], minR: 9, maxR: 34, minPhi: .25, maxPhi: 1.42, thetaRange: [-1.3, 1.3], fov: 40, bg: dark ? '#1d3a52' : '#8fc3e0', ambient: .55, sun: 3.1, shadow: 15, sunPos: [-12, 14, -6] });
  const L = makeLand(13, .0004); L.mesh.position.set(0, .02, -3.4); w.add(L.mesh);
  w.add(slab(13.7, .5, L.D + .7, .2, mat('#12202b', .5), 0, -.26, -3.4)); w.add(slab(20, .4, 5.4, .2, mat(dark ? '#e4e9ea' : '#f7f8f7', .6), 0, -.31, 8.1 - .5));
  const floor = mesh(new T.PlaneGeometry(160, 160), mat(dark ? '#1a3449' : '#7db5d4', .95), 0, -.6, 0, false); floor.rotation.x = -Math.PI / 2; w.add(floor);
  for (const [n, lon, lat] of [['Reno', -119.98, 39.46], ['Carson City', -119.62, 39.06], ['Fallon', -118.78, 39.47], ['Hawthorne', -118.62, 38.52], ['Lake Tahoe', -120.03, 39.10], ['Pyramid Lake', -119.55, 40.05]]) { const q = L.place(lon, lat, .12); q.z -= 3.4; w.label(q, n, { cls: 'city', dy: n.includes('Lake') ? 0 : -.05 }); }
  for (const [k, e] of Object.entries(EMP)) {
    const q = L.place(...e.at); q.z -= 3.4; const hh = { snc: 2.1, drone: 3.1, ces: 1.5, guard: .95, click: 1.2, amentum: 1.2 }[k], g = group(cyl(.045, .02, hh, M.steel(), 0, hh / 2, 0), mesh(new T.SphereGeometry(.17, 20, 14), mat('#cf2027', .3), 0, hh, 0)); g.position.copy(q); w.add(g);
    pins[k] = { g, top: q.clone().setY(q.y + hh) }; w.pickable(g, () => { document.getElementById('emp-' + k)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); w.look({ r: 11, target: q.toArray() }); }, e.n);
    pins[k].lab = w.label(pins[k].top, e.n, { cls: 'red tiny', dy: .45 });
  }
  const jk = Object.keys(JOBS), jx = i => (i - (jk.length - 1) / 2) * 1.0;
  jk.forEach((k, i) => {
    const j = JOBS[k], H = j.pay ? j.pay / 11 : .7, g = group(slab(.66, H, .66, .08, mat('#b9c7cf', .45), 0, H / 2, 0)); g.position.set(jx(i), -.1, 6.4); w.add(g); g.children[0].material = g.children[0].material.clone();
    towers[k] = { g, H, m: g.children[0].material, top: new T.Vector3(jx(i), H, 6.4) }; w.pickable(g, () => pickJob(k), `${j.n}${j.pay ? ' ' + money(j.pay) : ''}`);
    towers[k].lab = w.label(towers[k].top, '', { dy: .42 });
  });
  Object.keys(CLASSES).forEach((k, i, a) => { const x = (i - (a.length - 1) / 2) * 1.06, g = group(cyl(.34, .38, .2, mat('#1a659a', .4), 0, .1, 0, 32)); g.position.set(x, -.1, 9.1); w.add(g); g.children[0].material = g.children[0].material.clone(); pads[k] = { g, m: g.children[0].material, top: new T.Vector3(x, .25, 9.1) }; w.pickable(g, () => pickClass(k), CLASSES[k].n); pads[k].lab = w.label(pads[k].top, CLASSES[k].n, { cls: 'sky', dy: .45 }); });
  w.onTick((dt, t) => routes.forEach(r => { r.u = (r.u + dt * r.v) % 1; const q = r.c.getPoint(r.u), d = r.c.getTangent(r.u); r.dot.position.copy(q); r.dot.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); }));
  return w;
}
function route(a, b, color, up, v) {
  const m = a.clone().lerp(b, .5); m.y = Math.max(a.y, b.y) + up; const c = new T.QuadraticBezierCurve3(a.clone(), m, b.clone()), mt = new T.MeshStandardMaterial({ color, roughness: .4, emissive: color, emissiveIntensity: .25 });
  const t = mesh(new T.TubeGeometry(c, 44, .045, 8), mt), dot = mesh(new T.ConeGeometry(.12, .42, 14), M.white()); W.add(t, dot); t.geometry.setDrawRange(0, 0); const n = t.geometry.index.count; tween(900, k => t.geometry.setDrawRange(0, Math.floor(n * k / 3) * 3));
  routes.push({ c, t, dot, u: Math.random(), v: reduced ? 0 : v });
}
function paint() {
  if (!W) return; routes.forEach(r => { W.scene.remove(r.t, r.dot); r.t.geometry.dispose(); }); routes = [];
  const js = CLASSES[cls].jobs, dark = '#12202b';
  for (const [k, x] of Object.entries(towers)) { const on = js.includes(k), me = k === job; x.m.color.set(me ? '#cf2027' : on ? '#1a659a' : '#c3cfd5'); x.lab.set(on || me ? `${JOBS[k].n} ${JOBS[k].pay ? money(JOBS[k].pay) : ''}` : ''); x.lab.on = on || me; x.lab.el.className = 'lbl ' + (me ? 'red' : 'sky'); }
  for (const [k, x] of Object.entries(pads)) { x.m.color.set(k === cls ? '#cf2027' : '#1a659a'); x.lab.on = k === cls; }
  for (const [k, x] of Object.entries(pins)) { const on = JOBS[job].emp.includes(k); x.lab.on = on; x.g.visible = on; }
  js.forEach(k => route(pads[cls].top, towers[k].top, k === job ? '#cf2027' : '#1a659a', .8, .3)); if (!js.includes(job)) route(pads[cls].top, towers[job].top, '#cf2027', .8, .3);
  JOBS[job].emp.forEach(k => route(towers[job].top, pins[k].top, '#ffffff', 2, .16));
}
function pickClass(k) { cls = k; job = CLASSES[k].jobs[0]; click(); draw(); paint(); }
function pickJob(k) { job = k; click(); draw(); paint(); document.getElementById('jobbox')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function draw() {
  const C = CLASSES[cls], J = JOBS[job], top = panel.scrollTop;
  const sel = h('select', { id: 'cls', onchange: e => pickClass(e.target.value) }, Object.entries(CLASSES).map(([k, c]) => h('option', { value: k, selected: k === cls }, c.n)));
  const jb = k => { const j = JOBS[k]; return h('button', { type: 'button', 'aria-pressed': String(k === job), onclick: () => pickJob(k) }, h('b', {}, j.n), h('span', {}, j.pay ? money(j.pay) : 'No local figure'), h('i', {}, j.also)); };
  panel.replaceChildren(
    h('h2', {}, 'Career map'), p('Pick the class you take now, or the one you want. The routes show where it can lead. Taller towers mean higher pay.'),
    h('label', { for: 'cls' }, 'My class'), sel,
    h('h3', {}, 'Say it the way the shop says it'),
    h('div', { class: 'tr' }, h('div', { class: 'small' }, 'In class you…'), h('div', { class: 'small' }, 'On an application, that is…'), C.tr.flatMap(([a, b, s]) => [h('div', {}, a), h('div', { class: 'b' }, b, s ? h('div', { class: 'small', style: 'font-weight:400' }, h('a', { href: '#' + s }, 'Practice it')) : null)])),
    h('h3', {}, 'Jobs this class leads to'), h('div', { class: 'jobs' }, C.jobs.map(jb), C.jobs.includes(job) ? null : jb(job)),
    h('div', { id: 'jobbox' }, h('h3', {}, J.n), p(J.does),
      h('div', { class: 'facts' }, J.pay ? [h('div', {}, h('b', {}, money(J.pay)), h('span', {}, 'an hour, the middle wage in Reno')), h('div', {}, h('b', {}, year(J.pay)), h('span', {}, 'a year, full time')), h('div', {}, h('b', {}, J.jobs.toLocaleString('en-US')), h('span', {}, 'of these jobs in the Reno area'))] : h('div', {}, h('b', {}, 'Varies'), h('span', {}, 'The government does not publish a Reno wage for drone pilots. Ask three local employers.'))),
      h('p', {}, h('b', {}, 'What it takes. '), J.need),
      job === 'assembler' ? h('div', { class: 'note' }, p('This is the fastest way in, and it pays the least of these jobs. Treat it as a first step. Test technicians in Reno earn about twice as much.')) : null,
      J.up ? h('p', {}, h('b', {}, 'Next step up: '), h('button', { type: 'button', class: 'btn', style: 'min-height:38px;padding:4px 12px', onclick: () => pickJob(J.up) }, JOBS[J.up].n)) : null,
      h('h4', {}, 'Credentials that help'), h('ul', {}, J.creds.map(c => h('li', {}, h('b', {}, CREDS[c].n), '. ', CREDS[c].w, CREDS[c].s ? [' ', h('a', { href: '#' + CREDS[c].s }, 'Get ready here')] : null))),
      h('h4', {}, 'Local employers to look at'), h('p', {}, h('a', { href: 'aerospace-employers.html' }, 'See employers in other states')), J.emp.map(k => { const e = EMP[k]; return h('div', { class: 'note', id: 'emp-' + k }, h('b', {}, `${e.n}, ${e.city}`), p(e.what), p(e.now), link('Open its site', e.url)); }),
      h('p', { class: 'small' }, 'A match means the work fits. It does not mean this employer has that job open today.')),
    h('div', { class: 'row' }, btn(state.cls === cls && state.job === job ? 'Saved to your passport' : 'Save this path', () => { state.cls = cls; state.job = job; earn('path', `${C.n} to ${J.n}`); save(); good(); draw(); }, 'go'), h('a', { href: '#' + (J.st[0]) }, `Start with the ${stName[J.st[0]].toLowerCase()}`)),
    h('h3', {}, 'Records, background checks and clearances'),
    p('Some of these jobs check your past. Know the rules before you count yourself out.'),
    more('Entry jobs with no clearance listed', p('The Production Technician I ad in Sparks asks for legal status to work with export-controlled items: a U.S. citizen, a green card holder, or certain protected people. The ad does not say a security clearance is required. The company may still run its own background check, so ask what it covers.')),
    more('Jobs that need a Secret clearance', p('The Test Technician II ad in Sparks asks for a Secret clearance and U.S. citizenship. An employer sponsors you. You cannot apply on your own.'), p('Reviewers look at the whole person: what happened, how long ago, and what you have done since. Tell the truth on every form. Hiding a record can hurt more than the record.'), p('One rule scares people off: a sentence of more than a year with at least a year served. That bar covers only the highest kinds of access, and it can be waived. Current illegal drug use blocks any clearance. Federal rules on marijuana differ from Nevada’s, so ask before you apply.'), link(SRC.sead[0], SRC.sead[1])),
    more('The drone pilot certificate', p('A drug conviction can let the FAA turn you down for up to one year after the final conviction. The rule does not list other kinds of convictions. The TSA also runs a security check on each applicant.'), link(SRC.r57[0], SRC.r57[1])),
    h('h3', {}, 'The whole map on one page'),
    more('Show every class, job, employer and credential', table(['Class', 'Jobs and Reno pay', 'Employers', 'Credentials'], Object.values(CLASSES).map(c => [c.n, c.jobs.map(k => `${JOBS[k].n}${JOBS[k].pay ? ' ' + money(JOBS[k].pay) : ''}`).join(', '), [...new Set(c.jobs.flatMap(k => JOBS[k].emp))].map(k => EMP[k].n).join(', '), [...new Set(c.jobs.flatMap(k => JOBS[k].creds.slice(0, 2)))].map(k => CREDS[k].n).join('; ')]))),
    h('p', { class: 'small' }, `Pay is the median for the Reno metro area, May 2025, from the `, link('Bureau of Labor Statistics', SRC.bls[1]), `. Half of workers earn more and half earn less. Employers and ads checked ${CHECKED}. Map pins are approximate. Class matches are this project’s suggestions, so check them with an advisor.`)
  );
  panel.scrollTop = top;
}
export async function enter(o) {
  panel = o.panel; if (state.cls && CLASSES[state.cls]) { cls = state.cls; job = JOBS[state.job] ? state.job : CLASSES[cls].jobs[0]; }
  draw(); if (!has3d()) return; W ||= await build(); show(W); W.look({ r: 24, theta: .5, phi: .8, target: [0, .6, 1.6] }, true); W.look({ r: 21.5, theta: 0, phi: .98, target: [0, .5, 1.5] }); paint();
  o.hud.append(h('p', { class: 'hint', style: 'margin:0' }, 'Drag to turn the map. Click a blue pad to change class, or a tower to see that job.'));
}
export const _t = { pickClass, pickJob, towers, pads, pins, get W() { return W; } };
