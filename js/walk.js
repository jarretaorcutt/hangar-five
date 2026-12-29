// Walk through three workplaces. The words, stops and hazards are data in rig/gear/places.js. This file shows them, in 3D and as a list.
import { BAYS } from './catalog.js';
const P = window.Rig?.Places, $ = s => document.querySelector(s), KEY = 'hangar-five-walk', Q = new URLSearchParams(location.search), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const has = new Map(BAYS.flatMap(b => b.lessons).map(l => [l.id, l.t]));
/** Make an element. Text is always text. `html` is only for the words of this site. */
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) if (v === null || v === undefined || v === false) continue; else if (k === 'on') e.addEventListener('click', v); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); e.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return e; };
const btn = (t, f, c = '', a = {}) => h('button', { type: 'button', class: 'btn ' + c, on: f, ...a }, t);

/* ---------- what this browser remembers ---------- */
const kept = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { } const out = {}; for (const id of P.order) { const q = o[id] || {}; out[id] = { seen: P[id].stops.map(s => s.id).filter(i => Array.isArray(q.seen) && q.seen.includes(i)), done: P[id].spots.map(s => s.id).filter(i => Array.isArray(q.done) && q.done.includes(i)) }; } return out; })();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { } };

let place = P[P.order.includes(Q.get('place')) ? Q.get('place') : 'hangar'], mode = 'tour', stop = null, spot = null, hall = null, scene = null, walker = null, tries = {}, opening = 0;
const mine = () => kept[place.id], done = id => mine().done.includes(id), found = () => place.spots.filter(s => s.bad && done(s.id)).length, bads = () => place.spots.filter(s => s.bad).length;
const cite = keys => h('p', { class: 'small' }, 'Source: ', keys.map((k, i) => [i ? '. ' : '', h('a', { href: P.src[k][1], rel: 'noopener', target: '_blank' }, P.src[k][0])]), '.');
const learn = id => has.has(id) ? h('p', {}, h('a', { class: 'btn', href: `lessons/${id}.html` }, 'Learn it: ' + has.get(id))) : h('p', { class: 'small' }, 'The lesson for this stop is not open yet.');

/* ---------- the words of a stop and of a check ---------- */
const about = (s, H) => [h(H, {}, 'Who works here'), h('p', { html: s.who }), h(H, {}, 'Their day'), h('p', { html: s.day }), h(H, {}, 'What it is'), h('p', { html: s.what }), cite(s.src), learn(s.lesson)];
function check(s, redraw) {
  const say = h('div', { 'aria-live': 'polite' }), box = h('div', {}, h('p', {}, s.see));
  const right = () => [h('p', {}, h('span', { class: 'mark ' + (s.bad ? 'bad' : 'ok') }, s.bad ? 'Hazard' : 'Fine as it is')), h('p', {}, s.why), h('div', { class: 'note' }, h('b', {}, 'The rule'), h('p', {}, s.rule)), s.bad ? h('p', {}, h('b', {}, 'Put right: '), s.fix) : null, cite([s.src])];
  if (done(s.id)) { box.append(...right().filter(Boolean)); return box; }
  const pick = bad => {
    if (bad !== s.bad) { tries[place.id + s.id] = 1; say.replaceChildren(h('div', { class: 'note no' }, h('b', {}, 'Look again.'), h('p', {}, s.hint))); return; }
    mine().done.push(s.id); keep(); scene && fix(s.id); hall && hall.wake(400); draw(); redraw?.();
  };
  box.append(h('div', { class: 'choice' }, btn('This is a hazard', () => pick(true)), btn('This is fine', () => pick(false))), say);
  if (tries[place.id + s.id]) say.append(h('div', { class: 'note no' }, h('b', {}, 'Look again.'), h('p', {}, s.hint)));
  return box;
}
const fix = id => { const q = scene.hot[id]; if (q) { q.bad.visible = !done(id); q.good.visible = done(id); hall.shade(); } };

/* ---------- the card beside the picture ---------- */
const state = s => done(s.id) ? h('span', { class: 'mark ' + (s.bad ? 'bad' : 'ok') }, s.bad ? 'Hazard' : 'Fine') : h('span', { class: 'mark' }, 'Not checked');
const goSpot = s => { mode = 'hunt'; spot = s; if (walker) walker.use(s.id); else draw(); };
const nextSpot = () => { const l = place.spots, i = spot ? l.indexOf(spot) : -1; return [...l.slice(i + 1), ...l.slice(0, i + 1)].find(s => !done(s.id)); };
function card() {
  const tabs = h('div', { class: 'seg', role: 'group', 'aria-label': 'What to do here' }, ['tour', 'hunt'].map(m => h('button', { type: 'button', 'aria-pressed': String(mode === m), on: () => { mode = m; spot = null; draw(); $('#card').scrollTop = 0; } }, m === 'tour' ? 'Tour' : `Safety hunt ${found()} of ${bads()}`)));
  if (mode === 'tour') {
    const i = place.stops.indexOf(stop);
    return [tabs, h('p', { class: 'count' }, `Stop ${i + 1} of ${place.stops.length}. You have seen ${mine().seen.length}.`), h('h2', {}, stop.name), i === 0 ? h('p', {}, place.lead) : null, ...about(stop, 'h3'), h('div', { class: 'row' }, btn(i + 1 < place.stops.length ? 'Next stop' : 'Start the safety hunt', () => i + 1 < place.stops.length ? visit(place.stops[i + 1]) : (mode = 'hunt', spot = null, draw()), 'go', { 'data-next': '' }))];
  }
  if (spot) { const n = nextSpot(); return [tabs, h('p', { class: 'count' }, `${mine().done.length} of ${place.spots.length} things checked.`), h('h2', {}, spot.name), check(spot), h('div', { class: 'row' }, n && done(spot.id) ? btn('Check the next thing', () => goSpot(n), 'go', { 'data-next': '' }) : null, btn('All checks', () => { spot = null; draw(); }))]; }
  const all = mine().done.length === place.spots.length;
  return [tabs, h('h2', {}, all ? `You found all ${bads()} hazards` : 'Find six hazards'), h('p', {}, all ? 'Now look around your own shop with the same eyes. When you see a hazard, tell the person in charge.' : `Walk around and look closely. There are ${place.spots.length} things to check. Six are hazards. Four are right.`), h('ul', { class: 'checks' }, place.spots.map(s => h('li', {}, h('button', { type: 'button', 'data-spot': s.id, on: () => goSpot(s) }, s.name, state(s))))), h('div', { class: 'row' }, !all ? btn('Take me to the next one', () => goSpot(nextSpot()), 'go', { 'data-next': '' }) : null, mine().done.length ? btn('Start this hunt again', () => { mine().done = []; tries = {}; keep(); place.spots.forEach(s => scene && fix(s.id)); spot = null; draw(); words(); }) : null)];
}
function draw() { const c = $('#card'), had = c.contains(document.activeElement); c.replaceChildren(...card().filter(Boolean)); if (had) c.focus({ preventScroll: true }); for (const b of $('#places').children) b.setAttribute('aria-pressed', String(b.dataset.place === place.id)); c.dataset.done = mine().done.length; words.marks?.(); }

/* ---------- everything as a list ---------- */
function words() {
  const marks = [];
  $('#list').replaceChildren(h('p', {}, h('b', {}, place.name + '. '), place.lead), h('h3', {}, 'The stops'), ...place.stops.map((s, i) => h('details', { 'data-stop': s.id }, h('summary', {}, `${i + 1}. ${s.name}`), h('div', {}, about(s, 'h4')))),
    h('h3', {}, 'The safety hunt'), ...place.spots.map(s => { const box = h('div', { class: 'spot', 'data-check': s.id }), put = () => { box.dataset.is = done(s.id); box.replaceChildren(h('h4', {}, s.name), check(s)); }; put(); marks.push(() => { if (box.dataset.is !== String(done(s.id))) put(); }); return box; }));
  words.marks = () => marks.forEach(f => f());
}

/* ---------- going places ---------- */
const arrive = s => { stop = s; mode = 'tour'; spot = null; if (!mine().seen.includes(s.id)) { mine().seen.push(s.id); keep(); } history.replaceState(null, '', `?${new URLSearchParams({ ...Object.fromEntries(Q), place: place.id })}#${s.id}`); draw(); $('#card').scrollTop = 0; };
const visit = s => walker ? walker.visit(s.id) : arrive(s);
const flat = t => { const v = $('#view'); v.classList.remove('open'); v.querySelector('.wait').textContent = t; };
async function open(id, at) {
  const mineNow = ++opening; place = P[id]; spot = null; mode = 'tour'; stop = place.stops.find(s => s.id === at) || place.stops[0]; words(); arrive(stop);
  walker?.dispose(); walker = null; if (scene) { hall.world.remove(scene.group); scene.dispose(); scene = null; }
  if (hall === null) hall = window.Rig.Hall?.open($('#view'), { lost: () => flat('The picture stopped. The words still work.'), back: () => $('#view').classList.add('open') }) || false;
  if (!hall) { flat('This browser cannot show 3D. The words beside and below work without it.'); return; }
  $('#view').classList.remove('open'); $('#view .wait').textContent = `Opening the ${place.short.toLowerCase()}.`; await document.fonts?.ready; await new Promise(r => setTimeout(r, 40)); if (mineNow !== opening) return;
  scene = P.build(id); hall.world.add(scene.group); hall.light(scene.light); place.spots.forEach(s => fix(s.id)); hall.look(scene.spot);
  const cam = hall.cam, lens = () => cam.aspect < .8 ? 80 : cam.aspect < 1.2 ? 70 : 62;
  walker = window.Rig.walk({ el: $('#view'), world: scene.world, start: stop.id, fov: lens, wake: () => hall.wake(), calm, label: `Walk through the ${place.short.toLowerCase()}`, pose: p => { cam.position.set(p.x, p.y, p.z); cam.rotation.set(p.pitch, p.yaw, 0); if (Math.abs(cam.fov - p.fov) > .01) { cam.fov = p.fov; cam.updateProjectionMatrix(); } }, on: { stop: s => arrive(place.stops.find(q => q.id === s.id)), use: g => { mode = 'hunt'; spot = place.spots.find(q => q.id === g.id); draw(); $('#card').scrollTop = 0; } } });
  hall.tick(dt => walker ? walker.tick(dt) : false); $('#view').classList.add('open'); hall.wake(600);
}
$('#places').append(...P.order.map(id => h('button', { type: 'button', 'data-place': id, on: () => { if (place.id !== id || !walker) open(id); } }, P[id].short)));
addEventListener('hashchange', () => { const s = place.stops.find(q => q.id === location.hash.slice(1)); if (s && s !== stop) visit(s); });
open(place.id, location.hash.slice(1));
window.Walk = { get place() { return place; }, get hall() { return hall; }, get walker() { return walker; }, get scene() { return scene; }, get kept() { return kept; }, open };
