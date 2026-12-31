// Career map: class -> jobs -> employers on a map of the United States. Tower height is the middle pay in the place the student picks.
import { T, World, show, M, mat, slab, group, cyl, mesh, tween, click, good, reduced, has3d, size } from './engine.js';
import { h, p, btn, link, more, table, state, save, earn } from './ui.js';
import { CLASSES, JOBS, CREDS, STATIONS, SRC, CHECKED } from './data.js';
import { MAP, STATES, project } from './employers.js';
import { OUTLINES } from './us-map.js';
import { PAY, WAGES, GROUPS, figure } from './wages.js';
import { PLACES, inPlace, money, year, num, place, setPlace, employersFor, listUrl } from './places.js';

let W = null, towers = {}, pads = {}, lands = {}, pins = [], routes = [], edge = null, panel, cls = 'hse', job = 'assembler';
const stName = Object.fromEntries(STATIONS.map(s => [s.id, s.n]));
const RED = '#e0383e', BLUE = '#1f7ab8', IDLE = '#33454f', NONE = '#3a3d40', LIFT = .7, TOP = .3, SHOWN = 6;
const small = () => size().W < 560;

// ---------- the map in scene units ----------
const K = 15 / MAP.width, OX = MAP.width / 2, OZ = MAP.height / 2, MZ = -2.1;
const at = ([x, y]) => [(x - OX) * K, (y - OZ) * K + MZ];
const height = pay => pay ? pay / 11 : .28;

function landOf(st) {
  const shapes = OUTLINES[st].map(r => { const s = new T.Shape(); for (let i = 0; i < r.length; i += 2) { const [x, z] = at([r[i], r[i + 1]]); i ? s.lineTo(x, -z) : s.moveTo(x, -z); } s.closePath(); return s; });
  const g = new T.ExtrudeGeometry(shapes, { depth: TOP, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const m = mesh(g, new T.MeshStandardMaterial({ color: IDLE, roughness: .55, metalness: .1, emissive: '#0b2a3b', emissiveIntensity: .6 }));
  const line = []; for (const r of OUTLINES[st]) for (let i = 0, n = r.length; i < n; i += 2) line.push(...[i, (i + 2) % n].flatMap(k => { const [x, z] = at([r[k], r[k + 1]]); return [x, TOP + .008, z]; }));
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(line, 3));
  const l = new T.LineSegments(lg, edge ||= new T.LineBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .55 })), o = group(m, l);
  g.computeBoundingBox(); const b = g.boundingBox;
  // The middle of the biggest piece, for the label and the camera.
  const big = OUTLINES[st][0]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < big.length; i += 2) { x0 = Math.min(x0, big[i]); x1 = Math.max(x1, big[i]); y0 = Math.min(y0, big[i + 1]); y1 = Math.max(y1, big[i + 1]); }
  const [mx, mz] = at([(x0 + x1) / 2, (y0 + y1) / 2]);
  return { o, m: m.material, mid: new T.Vector3(mx, TOP + LIFT, mz), deep: (y1 - y0) * K / 2, big: Math.min(3.4, Math.max(1, 3 / Math.max(b.max.x - b.min.x, b.max.z - b.min.z))) };
}
async function build() {
  const w = new World({ r: 24, theta: 0, phi: .92, target: [0, .4, 1.8], minR: 6, maxR: 36, minPhi: .2, maxPhi: 1.42, thetaRange: [-1.3, 1.3], fov: 40, bg: '#0a141c', fog: ['#0a141c', 34, 62], ambient: .5, sun: 2.6, shadow: 14, sunPos: [-9, 15, 6], sunColor: '#e6f4ff' });
  const floor = mesh(new T.PlaneGeometry(160, 160), mat('#0d1c27', .95), 0, -.42, 0, false); floor.rotation.x = -Math.PI / 2; w.add(floor);
  w.add(slab(15.8, .34, 11, .25, mat('#122532', .5, .2), 0, -.38, MZ), slab(15.8, .34, 5.2, .25, mat('#16242e', .5, .2), 0, -.38, 7.75));
  for (const st of Object.keys(STATES)) {
    const L = lands[st] = landOf(st); w.add(L.o);
    w.pickable(L.o, () => pickPlace(st === place() ? 'US' : st), STATES[st]);
  }
  lands.lab = w.label(new T.Vector3(), '', { cls: 'pale', dy: .5 }); lands.lab.on = false;
  const jk = Object.keys(JOBS), jx = i => (i - (jk.length - 1) / 2) * 1.06;
  jk.forEach((k, i) => {
    const s = slab(.66, 1, .66, .08, new T.MeshStandardMaterial({ color: IDLE, roughness: .35, metalness: .15 }), 0, .5, 0), g = group(s); g.position.set(jx(i), -.05, 6.4); w.add(g);
    towers[k] = { g, s, m: s.material, H: 1, top: new T.Vector3(jx(i), 1, 6.4) }; w.pickable(g, () => pickJob(k), JOBS[k].n);
    towers[k].lab = w.label(towers[k].top, '', { dy: .42 });
  });
  Object.keys(CLASSES).forEach((k, i, a) => { const x = (i - (a.length - 1) / 2) * 1.1, m = new T.MeshStandardMaterial({ color: BLUE, roughness: .4 }), g = group(cyl(.34, .38, .2, m, 0, .1, 0, 32)); g.position.set(x, -.05, 9.1); w.add(g); pads[k] = { g, m, top: new T.Vector3(x, .3, 9.1) }; w.pickable(g, () => pickClass(k), CLASSES[k].n); pads[k].lab = w.label(pads[k].top, CLASSES[k].n, { cls: 'sky', dy: .45 }); });
  w.onTick(dt => routes.forEach(r => { r.u = (r.u + dt * r.v) % 1; const q = r.c.getPoint(r.u), d = r.c.getTangent(r.u); r.dot.position.copy(q); r.dot.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); }));
  return w;
}
function route(a, b, color, up, v, thin = .045) {
  const m = a.clone().lerp(b, .5); m.y = Math.max(a.y, b.y) + up; const c = new T.QuadraticBezierCurve3(a.clone(), m, b.clone()), mt = new T.MeshStandardMaterial({ color, roughness: .4, emissive: color, emissiveIntensity: .45 });
  const t = mesh(new T.TubeGeometry(c, 44, thin, 8), mt), dot = mesh(new T.ConeGeometry(.12, .42, 14), M.white()); W.add(t, dot); t.geometry.setDrawRange(0, 0); const n = t.geometry.index.count; tween(900, k => t.geometry.setDrawRange(0, Math.floor(n * k / 3) * 3));
  routes.push({ c, t, dot, u: Math.random(), v: reduced ? 0 : v });
}
/** One pin for each employer of the chosen job. Towns that share a spot fan out a little. */
let stem, head, pinMat, pinLow;
function setPins(list, now) {
  for (const q of pins) { W.unpick(q.g); W.scene.remove(q.g); q.lab?.remove(); } pins = [];
  stem ||= new T.CylinderGeometry(.018, .012, 1, 8); head ||= new T.SphereGeometry(.105, 16, 12); pinMat ||= mat('#ff6a5e', .3, 0, { emissive: '#e0383e', emissiveIntensity: .55 }); pinLow ||= mat('#dfeaf0', .5);
  const k = now === 'US' ? 1 : 1.3, seen = [], L = lands[now], named = list.slice(0, small() ? 3 : SHOWN).map(q => q.e).sort((a, b) => a.lat - b.lat);
  list.forEach(({ e }, i) => {
    let [x, z] = at(project(e.lat, e.lon, e.state)); if (L) { x = L.mid.x + (x - L.mid.x) * L.big; z = L.mid.z + (z - L.mid.z) * L.big; }
    const row = named.indexOf(e), twins = seen.filter(s => Math.hypot(s[0] - x, s[1] - z) < .12).length; seen.push([x, z]);
    if (twins) { const a = twins * 2.4; x += Math.cos(a) * .17; z += Math.sin(a) * .17; }
    // In one state the pins to the north stand taller, so the names do not cover each other.
    const y = TOP + (L ? LIFT : 0), H = L ? (row < 0 ? .5 : .7 + row * (small() ? .85 : .46)) : .42 + (i % 3) * .16, g = group(mesh(stem, pinLow, 0, H / 2, 0, false), mesh(head, pinMat, 0, H, 0)); g.children[0].scale.y = H; g.children[1].scale.setScalar(k); g.position.set(x, y, z); g.children.forEach(c => c.userData.keep = true); W.add(g);
    W.pickable(g, () => now === 'US' ? pickPlace(e.state, e.id) : toCard(e.id), `${e.name}, ${e.city}`);
    const q = { g, top: new T.Vector3(x, y + H, z), id: e.id }; pins.push(q);
    if (L && row >= 0) q.lab = W.label(q.top, e.name, { cls: 'red tiny', dy: .3 });
  });
}
function paint() {
  if (!W) return; routes.forEach(r => { W.scene.remove(r.t, r.dot); r.t.geometry.dispose(); }); routes = [];
  const js = CLASSES[cls].jobs, now = place(), all = employersFor(job, now);
  for (const [k, x] of Object.entries(towers)) {
    const on = js.includes(k), me = k === job, { pay } = figure(now, k), to = height(pay), from = x.H; x.H = to; x.top.y = to;
    tween(500, t => { const H = from + (to - from) * t; x.s.scale.y = H; x.s.position.y = H / 2; });
    x.m.color.set(me ? RED : on ? BLUE : IDLE); x.m.transparent = !pay; x.m.opacity = pay ? 1 : .4; x.g.userData.tip = `${JOBS[k].n}${pay ? ' ' + money(pay) : ''}`;
    x.lab.set(on || me ? `${JOBS[k].n} ${pay ? money(pay) : 'no figure'}` : ''); x.lab.on = me || on && !small(); x.lab.dy = me ? 1.35 : .42; x.lab.el.className = 'lbl ' + (me ? 'red' : 'sky');
  }
  for (const [k, x] of Object.entries(pads)) { x.m.color.set(k === cls ? RED : BLUE); x.lab.on = k === cls; }
  // The brighter the state, the higher the pay for the chosen job.
  const pays = Object.keys(STATES).map(s => figure(s, job).pay).filter(Boolean), lo = Math.min(...pays), hi = Math.max(...pays), a = new T.Color('#12405a'), b = new T.Color('#5cc8ee');
  for (const st of Object.keys(STATES)) {
    const L = lands[st], { pay } = figure(st, job), me = st === now; L.o.scale.set(me ? L.big : 1, 1, me ? L.big : 1); L.o.position.set(me ? L.mid.x * (1 - L.big) : 0, me ? LIFT : 0, me ? L.mid.z * (1 - L.big) : 0); L.o.userData.tip = `${STATES[st]}${pay ? ' ' + money(pay) : ''}`;
    if (me) L.m.color.set('#f3f8fb'); else if (pay) L.m.color.copy(a).lerp(b, (pay - lo) / (hi - lo || 1)); else L.m.color.set(NONE);
    L.m.emissive.set(me ? '#3a6f8c' : pay ? '#0b2a3b' : '#000000');
  }
  setPins(all, now);
  js.forEach(k => route(pads[cls].top, towers[k].top, k === job ? RED : BLUE, .8, .3)); if (!js.includes(job)) route(pads[cls].top, towers[job].top, RED, .8, .3);
  // From the tower to the employers: all that carry a name in one state, or a few across the country.
  const ends = now !== 'US' ? pins.filter(q => q.lab) : [...pins].sort((p, q) => p.top.x - q.top.x).filter((_, i, l) => i % Math.max(1, Math.ceil(l.length / 6)) === 0);
  ends.forEach(q => route(towers[job].top, q.top, '#dff2ff', 1.5, .16, .022));
  const L = lands[now]; lands.lab.on = !!L; if (L) { lands.lab.at.copy(L.mid); lands.lab.at.z += L.deep * L.big + .35; lands.lab.set(all.length ? STATES[now] : `${STATES[now]}: no employer listed`); lands.lab.dy = -.3; }
}
function aim(first) {
  if (!W) return; const L = lands[place()];
  if (!L) W.look({ r: 21, theta: 0, phi: .8, target: [0, .2, 1.75] }, first);
  else W.look({ r: 18.5, theta: 0, phi: .84, target: [(L.mid.x + towers[job].top.x) * .3, .5, 1.5 + L.mid.z * .12] }, first);
}
const toCard = id => { const c = document.getElementById('emp-' + id); if (!c) return; c.closest('details')?.setAttribute('open', ''); c.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); };
function pickPlace(p, id) { setPlace(p); click(); draw(); paint(); aim(); if (id) toCard(id); }
function pickClass(k) { cls = k; job = CLASSES[k].jobs[0]; click(); draw(); paint(); aim(); }
function pickJob(k) { job = k; click(); draw(); paint(); aim(); document.getElementById('jobbox')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

// ---------- the panel ----------
/** The pay cards of one job in the chosen place. A gap is named, and the national figure stands next to it. */
function facts() {
  const now = place(), us = figure('US', job), f = figure(now, job), where = inPlace(now), card = (b, s) => h('div', {}, h('b', {}, b), h('span', {}, s));
  if (!GROUPS[job]) return [h('div', { class: 'facts' }, card('No figure', 'The government does not publish a wage for drone pilots as their own group.')), p('Ask three drone companies what they pay. Write down the number and the kind of flying.')];
  const count = (g, w) => g.jobs != null ? card(num(g.jobs), `of these jobs in ${w}`) : card(g.gap === 'unread' ? 'Not read yet' : 'No figure', g.gap === 'unread' ? `We have not read the number of jobs in ${w} yet.` : `There is no published number of jobs for ${w}.`);
  return [
    h('div', { class: 'facts' }, f.pay ? [card(money(f.pay), `an hour, the middle wage in ${where}`), card(year(f.pay), 'a year, full time')] : card('No figure', `There is no published wage for this job in ${where}.`), count(f, where)),
    now === 'US' ? null : p('The whole country: ', h('b', {}, money(us.pay)), ' an hour', f.pay ? (f.pay === us.pay ? '. That is the same.' : `. ${PLACES[now]} pays ${money(Math.abs(f.pay - us.pay))} ${f.pay > us.pay ? 'more' : 'less'}. Rent and prices differ too, so compare both.`) : '.')
  ];
}
const card = ({ e, named }) => h('div', { class: 'note', id: 'emp-' + e.id }, h('b', {}, `${e.name}, ${e.city}, ${e.state}`), p(e.what), named ? p('Kinds of jobs: ', e.jobs.join('; '), '.') : null, e.note ? p(e.note) : null, link('Open its jobs page', e.careers));
function hires() {
  const now = place(), J = JOBS[job], all = employersFor(job, now), loose = J.find.loose, where = inPlace(now);
  // For the whole country, show places from different states first.
  let first = all.slice(0, SHOWN), rest = all.slice(SHOWN); if (now === 'US') { const seen = new Set(); first = all.filter(x => !seen.has(x.e.state) && seen.add(x.e.state)).slice(0, SHOWN); rest = []; }
  return [
    h('h4', {}, now === 'US' ? 'Employers to look at' : `Employers to look at in ${where}`),
    all.length ? p(loose ? `These ${all.length === 1 ? 'is a place that does' : 'are places that do'} aerospace work. Their pages did not name this job for us, so look for it on each jobs page.`.replace('These is', 'This is') : now === 'US' ? `We list ${all.length} places in ${new Set(all.map(x => x.e.state)).size} states that do this kind of work. Here are ${first.length} of them. Pick a state to see the ones near you.` : `We list ${all.length} ${all.length === 1 ? 'place' : 'places'} here that ${all.length === 1 ? 'does' : 'do'} this kind of work.`)
      : p(`We have not confirmed an employer for this job in ${where} yet. That does not mean there are none. Try a state next to it.`),
    first.map(card), rest.length ? more(`Show ${rest.length} more`, rest.map(card)) : null,
    h('p', {}, h('a', { href: all.length ? listUrl(job, now) : 'aerospace-employers.html' }, all.length && now !== 'US' ? `See ${PLACES[now]} on the employer map` : 'See every employer on the map')),
    h('p', { class: 'small' }, 'A match means the work fits. It does not mean this employer has that job open today.')
  ];
}

function draw() {
  const C = CLASSES[cls], J = JOBS[job], top = panel.scrollTop, now = place(), where = inPlace(now), had = document.activeElement?.id;
  const sel = h('select', { id: 'cls', onchange: e => pickClass(e.target.value) }, Object.entries(CLASSES).map(([k, c]) => h('option', { value: k, selected: k === cls }, c.n)));
  const spot = h('select', { id: 'place', onchange: e => pickPlace(e.target.value) }, Object.entries(PLACES).map(([k, n]) => h('option', { value: k, selected: k === now }, n)));
  const jb = k => { const j = JOBS[k], { pay } = figure(now, k); return h('button', { type: 'button', 'aria-pressed': String(k === job), onclick: () => pickJob(k) }, h('b', {}, j.n), h('span', {}, pay ? money(pay) : 'No figure'), h('i', {}, j.also)); };
  panel.replaceChildren(
    h('h2', {}, 'Career map'), p('Pick the class you take now, or the one you want. The routes show where it can lead. Taller towers mean higher pay in the place you pick.'),
    h('label', { for: 'place' }, 'Where'), spot,
    h('label', { for: 'cls' }, 'My class'), sel,
    h('h3', {}, 'Say it the way the shop says it'),
    h('div', { class: 'tr' }, h('div', { class: 'small' }, 'In class you…'), h('div', { class: 'small' }, 'On an application, that is…'), C.tr.flatMap(([a, b, s]) => [h('div', {}, a), h('div', { class: 'b' }, b, s ? h('div', { class: 'small', style: 'font-weight:400' }, h('a', { href: '#' + s }, 'Practice it')) : null)])),
    h('h3', {}, 'Jobs this class leads to'), h('p', { class: 'small' }, `Middle pay for an hour of work in ${where}.`), h('div', { class: 'jobs' }, C.jobs.map(jb), C.jobs.includes(job) ? null : jb(job)),
    h('div', { id: 'jobbox' }, h('h3', {}, J.n), p(J.does),
      facts(),
      h('p', {}, h('b', {}, 'What it takes. '), J.need),
      job === 'assembler' ? h('div', { class: 'note' }, p(`This is one of the fastest ways in, and the pay is low next to the other jobs here. Treat it as a first step. Across the country, the middle wage of a test technician is ${money(figure('US', 'testtech').pay)} an hour.`)) : null,
      J.up ? h('p', {}, h('b', {}, 'Next step up: '), h('button', { type: 'button', class: 'btn', style: 'min-height:38px;padding:4px 12px', onclick: () => pickJob(J.up) }, JOBS[J.up].n)) : null,
      h('h4', {}, 'Credentials that help'), h('ul', {}, J.creds.map(c => h('li', {}, h('b', {}, CREDS[c].n), '. ', CREDS[c].w, (CREDS[c].go || (CREDS[c].s ? [['#' + CREDS[c].s, 'Get ready here']] : [])).map(([u, t], i) => [i ? ', ' : ' ', h('a', { href: u }, t)])))),
      hires()),
    h('div', { class: 'row' }, btn(state.cls === cls && state.job === job ? 'Saved to your passport' : 'Save this path', () => { state.cls = cls; state.job = job; earn('path', `${C.n} to ${J.n}`); save(); good(); draw(); }, 'go'), h('a', { href: '#' + (J.st[0]) }, `Start with the ${stName[J.st[0]].toLowerCase()}`)),
    h('h3', {}, 'Records, background checks and clearances'),
    p('Some of these jobs check your past. Know the rules before you count yourself out.'),
    more('Entry jobs with no clearance listed', p('One real example is an ad for a Production Technician I in Sparks, Nevada. It asks for legal status to work with export-controlled items: a U.S. citizen, a green card holder, or certain protected people. The ad does not say a security clearance is required. The company may still run its own background check, so ask what it covers.')),
    more('Jobs that need a Secret clearance', p('One real example is an ad for a Test Technician II in Sparks, Nevada. It asks for a Secret clearance and U.S. citizenship. An employer sponsors you. You cannot apply on your own.'), p('Reviewers look at the whole person: what happened, how long ago, and what you have done since. Tell the truth on every form. Hiding a record can hurt more than the record.'), p('One rule scares people off: a sentence of more than a year with at least a year served. That bar covers only the highest kinds of access, and it can be waived. Current illegal drug use blocks any clearance. Federal rules on marijuana differ from the rules in many states, so ask before you apply.'), link(SRC.sead[0], SRC.sead[1])),
    more('The drone pilot certificate', p('A drug conviction can let the FAA turn you down for up to one year after the final conviction. The rule does not list other kinds of convictions. The TSA also runs a security check on each applicant.'), link(SRC.r57[0], SRC.r57[1])),
    h('h3', {}, 'The whole map on one page'),
    more('Show every class, job and credential', p(`Pay is for ${where}. `, h('a', { href: 'aerospace-jobs.html' }, 'See the pay in every state')), table(['Class', 'Jobs and middle pay', 'Credentials'], Object.values(CLASSES).map(c => [c.n, c.jobs.map(k => `${JOBS[k].n}${figure(now, k).pay ? ' ' + money(figure(now, k).pay) : ' (no figure)'}`).join(', '), [...new Set(c.jobs.flatMap(k => JOBS[k].creds.slice(0, 2)))].map(k => CREDS[k].n).join('; ')]))),
    h('p', { class: 'small' }, `Pay is the median, ${WAGES.release}, from the `, link('Bureau of Labor Statistics', WAGES.bls[1]), `. Half of workers earn more and half earn less. It covers every industry, not only aerospace. ${GROUPS[job] ? `The government’s name for this group is “${GROUPS[job].name}.” ` : ''}`, GROUPS[job] ? link('Check the pay in each state', GROUPS[job].onet) : null, ` Pay checked ${WAGES.checked}. Job ads about clearances checked ${CHECKED}. Pins mark the town, not the street. Alaska and Hawaii are not in their true place or size. State outlines: U.S. Census Bureau. Class matches are this project’s suggestions, so check them with an advisor.`)
  );
  panel.scrollTop = top; if (had === 'cls' || had === 'place') document.getElementById(had)?.focus({ preventScroll: true });
}
export async function enter(o) {
  panel = o.panel; if (state.cls && CLASSES[state.cls]) { cls = state.cls; job = JOBS[state.job] ? state.job : CLASSES[cls].jobs[0]; }
  draw(); if (!has3d()) return; W ||= await build(); show(W); W.look({ r: 25, theta: .45, phi: .75, target: [0, .4, 1.8] }, true); paint(); aim();
  o.hud.append(h('p', { class: 'hint', style: 'margin:0' }, 'Click a state, a tower or a pad. A brighter state pays more for this job. Gray has no published figure.'));
}
export const _t = { pickClass, pickJob, pickPlace, towers, pads, lands, get pins() { return pins; }, get W() { return W; } };
