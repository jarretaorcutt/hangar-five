// Design a repair shop. The items, rules and drawings are in rig/gear/planner.js. This file is the page: choosing, moving, saving, sharing, printing.
const P = window.Rig.Planner, $ = s => document.querySelector(s), KEY = 'hangar-five-planner', { D } = P;
/** Make an element. Text is always text, also when it comes from a link. */
const h = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) if (v === null || v === undefined || v === false) continue; else if (k === 'on') e.addEventListener('click', v); else e.setAttribute(k, v === true ? '' : v); e.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return e; };
const btn = (t, f, a = {}) => h('button', { type: 'button', class: 'btn', on: f, ...a }, t), low = s => s[0].toLowerCase() + s.slice(1);

/* ---------- what this browser keeps ---------- */
const box = (() => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch { return {}; } })();
const read = s => { try { return P.unpack(s); } catch { return null; } };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(box)); } catch { } };
const line = s => String(s).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 60);
let plan = read(box.cur) || P.start('electronics', 'faults'), sel = -1, open = '', list = [], shared = false, view = null, drag = null, later = 0;
const past = [], next = [];

/* ---------- changing the plan ---------- */
const shot = () => P.pack(plan);
const was = () => { past.push(shot()); if (past.length > 80) past.shift(); next.length = 0; };
function changed(slow) { if (shared) { shared = false; if (box.cur) box.prev = box.cur; $('#note').replaceChildren(); earlier(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); } box.cur = shot(); store(); $('#link').hidden = true; draw(slow); }
function back(from, to) { if (!from.length) return; to.push(shot()); plan = P.unpack(from.pop()); sel = -1; fields(); changed(); }
/** The shop that was here before a shared one took its place. */
const earlier = () => { $('#earlier').hidden = !box.prev; };
const pick = i => { sel = i >= 0 && i < plan.i.length ? i : -1; draw(true); };
function nudge(dx, dz) { const it = plan.i[sel]; if (!it) return; was(); if (D[it.t].wall) { if (it.r % 2) dx = 0; else dz = 0; } it.x = Math.round((it.x + dx) * 2) / 2; it.z = Math.round((it.z + dz) * 2) / 2; P.settle(plan, it); changed(); }
/** A wall item goes to the next wall. Everything else makes a quarter turn. */
function turn() { const it = plan.i[sel]; if (!it) return; was(); if (D[it.t].wall) { const u = it.r % 2 ? it.z / plan.d : it.x / plan.w, r = (it.r + 1) % 4; it.r = r; it.x = r === 1 ? 0 : r === 3 ? plan.w : plan.w * u; it.z = r === 0 ? 0 : r === 2 ? plan.d : plan.d * u; wallFix(it, r); } else { it.r = (it.r + 1) % 4; P.settle(plan, it); } changed(); }
/** Keep a wall item on wall r, also near a corner. */
function wallFix(it, r) { const e = D[it.t].w / 2 + .6; if (r % 2) it.z = Math.min(plan.d - e, Math.max(e, it.z)); else it.x = Math.min(plan.w - e, Math.max(e, it.x)); P.settle(plan, it); }
function remove() { if (!plan.i[sel]) return; was(); const n = D[plan.i[sel].t].name; plan.i.splice(sel, 1); sel = -1; changed(); tell(`${n} is gone. Undo brings it back.`); $('#plan').focus({ preventScroll: true }); }
const hits = (a, b, e) => a[0] - e < b[1] && a[1] + e > b[0] && a[2] - e < b[3] && a[3] + e > b[2];
function add(t, from) {
  if (plan.i.length >= P.MOST) { tell(`A plan holds ${P.MOST} items at most.`); return; }
  was(); const q = D[t], c = from || plan.i[sel] || { x: plan.w / 2, z: plan.d / 2 }, tries = [];
  if (q.up) tries.push({ t, x: c.x, z: c.z, r: 0 }); else for (let x = 1; x < plan.w; x++) for (let z = 1; z < plan.d; z++) if (!q.wall || Math.min(x, z, plan.w - x, plan.d - z) <= 1) tries.push({ t, x, z, r: from ? from.r : 0 });
  tries.sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z));
  const free = e => tries.find(it => { P.settle(plan, it); const r = P.rect(it); return !plan.i.some(o => !D[o.t].up && hits(r, P.rect(o), e)); }), it = q.up ? P.settle(plan, tries[0]) : free(1) || free(0) || P.settle(plan, tries[0]);
  plan.i.push(it); sel = plan.i.length - 1; changed(); tell(`${q.name} is in the room. ${where(it)}`);
}
const where = it => { const [w, d] = P.dims(it); return `${P.ft(it.x - w / 2)} from the west wall, ${P.ft(it.z - d / 2)} from the north wall.`; };

/* ---------- drawing ---------- */
const tell = t => { say = t; hand(); }; let say = '';
function hand() {
  const it = plan.i[sel], c = $('#held'), had = c.contains(document.activeElement) ? document.activeElement.dataset.k : '';
  const b = (k, t, l, f, off) => btn(t, f, { 'data-k': k, 'aria-label': l, title: l, disabled: off });
  c.replaceChildren(h('p', { role: 'status' }, it ? [h('b', {}, D[it.t].name), say || where(it)] : say || 'Nothing is chosen.'), ...(it ? [b('w', '←', 'Move west', () => nudge(-.5, 0)), b('n', '↑', 'Move north', () => nudge(0, -.5)), b('s', '↓', 'Move south', () => nudge(0, .5)), b('e', '→', 'Move east', () => nudge(.5, 0)), b('t', 'Turn', D[it.t].wall ? 'Move to the next wall' : 'Turn', turn), b('c', 'Copy', 'Add one more like this', () => add(it.t, it)), b('x', 'Remove', 'Remove', remove)] : []), b('u', 'Undo', 'Undo', () => back(past, next), !past.length), b('r', 'Redo', 'Redo', () => back(next, past), !next.length));
  say = ''; if (had) c.querySelector(`[data-k="${had}"]:not(:disabled)`)?.focus();
}
const marks = () => { const q = list.find(c => c.id === open); return { sel, bad: q && !drag ? q.items : [], line: q && !drag ? q.line : null, held: drag?.on ? drag.i : -1 }; };
function paint() { const e = $('#plan'), r = e.getBoundingClientRect(); if (r.width > 2) { e.innerHTML = P.svg(plan, { ...marks(), px: Math.min(r.width / (plan.w + 4), r.height / (plan.d + 4)) }); } view && view.set(plan, marks()); }
function draw(keep) { if (!keep) { clearTimeout(later); measure(); } paint(); hand(); counts(); }
function measure() {
  list = P.checks(plan); const use = list.filter(q => q.ok !== null), good = use.filter(q => q.ok).length; $('#score').textContent = good === use.length ? `All ${good} checks pass` : `${good} of ${use.length} checks pass`;
  const c = $('#checks'), had = c.contains(document.activeElement) ? document.activeElement.closest('details')?.dataset.check : '';
  c.dataset.good = good; c.dataset.of = use.length;
  c.replaceChildren(...list.map(q => { const src = s => s[1] ? h('a', { href: s[1], target: '_blank', rel: 'noopener' }, s[0]) : s[0], e = h('details', { 'data-check': q.id, 'data-ok': String(q.ok), class: q.ok ? 'ok' : q.ok === false ? 'no' : '', open: open === q.id }, h('summary', {}, h('span', { class: 'mark' }, q.ok ? 'OK' : q.ok === false ? 'Fix' : 'Skip'), h('span', {}, h('b', {}, q.t), h('span', {}, q.say))), h('div', { class: 'in' }, q.ok === false && q.ask ? h('p', {}, h('b', {}, q.ask)) : null, h('p', {}, q.why), h('p', { class: 'small' }, 'Source: ', src(q.src), q.src2 ? ['. ', src(q.src2)] : null, '.')));
    e.querySelector('summary').addEventListener('click', ev => { ev.preventDefault(); open = open === q.id ? '' : q.id; for (const d of c.children) d.open = d.dataset.check === open; paint(); }); return e; }));
  if (had) c.querySelector(`[data-check="${had}"] summary`)?.focus({ preventScroll: true });
}
function counts() {
  const n = P.parts(plan); for (const b of document.querySelectorAll('#add [data-add]')) { const q = n.find(q => q.t === b.dataset.add); b.lastChild.textContent = q ? q.n : ''; }
  $('#parts').replaceChildren(partsTable(n));
}
const partsTable = n => n.length ? h('table', {}, h('thead', {}, h('tr', {}, ['On plan', 'Item', 'Size', 'Count'].map(t => h('th', { scope: 'col' }, t)))), h('tbody', {}, n.map(q => h('tr', { 'data-part': q.t }, h('td', {}, q.code), h('td', {}, q.name), h('td', {}, q.size), h('td', {}, String(q.n)))))) : h('p', {}, 'The room is empty.');

/* ---------- the plan under a mouse, a finger or keys ---------- */
const feet = e => { const s = $('#plan svg'), m = s.getScreenCTM(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
const moveTo = (i, x, z) => { const it = plan.i[i]; it.x = Math.round(x * 2) / 2; it.z = Math.round(z * 2) / 2; P.settle(plan, it); };
{
  const e = $('#plan');
  e.addEventListener('pointerdown', ev => { if (ev.button) return; const f = feet(ev), l = P.under(plan, ...f), held = l.includes(sel); if (ev.pointerType === 'touch' && !held) { drag = { tap: l[0] ?? -1, x: ev.clientX, y: ev.clientY }; return; } const i = held ? sel : l[0] ?? -1; if (i < 0) { pick(-1); return; } if (i !== sel) { sel = i; draw(true); } const it = plan.i[i]; drag = { i, dx: it.x - f[0], dz: it.z - f[1], x: ev.clientX, y: ev.clientY, from: shot(), next: held && l.length > 1 ? l[(l.indexOf(sel) + 1) % l.length] : i }; try { e.setPointerCapture(ev.pointerId); } catch { } });
  // A finger on the chosen item moves it. Anywhere else it scrolls the page.
  e.addEventListener('touchstart', ev => { if (ev.touches.length === 1 && P.under(plan, ...feet(ev.touches[0])).includes(sel)) ev.preventDefault(); }, { passive: false });
  e.addEventListener('pointermove', ev => { if (!drag || drag.i === undefined) { if (ev.pointerType === 'mouse' && !drag) e.classList.toggle('over', P.under(plan, ...feet(ev)).length > 0); return; } if (!drag.on && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 5) return; drag.on = true; e.classList.add('drag'); const f = feet(ev); moveTo(drag.i, f[0] + drag.dx, f[1] + drag.dz); paint(); });
  const up = ev => { const d = drag; drag = null; e.classList.remove('drag'); if (!d) return; if (d.i === undefined) { if (ev.type === 'pointerup' && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 9) pick(d.tap); return; } if (d.on) { past.push(d.from); next.length = 0; changed(); } else if (d.next !== d.i) pick(d.next); };
  e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('keydown', ev => { if (ev.altKey) return; const k = ev.key.toLowerCase(), n = plan.i.length, s = ev.shiftKey ? 5 : .5; if (ev.ctrlKey || ev.metaKey) { if (k === 'z') { ev.shiftKey ? back(next, past) : back(past, next); ev.preventDefault(); } return; }
    if (k === '.' || k === '>') n && pick((sel + 1) % n); else if (k === ',' || k === '<') n && pick((sel - 1 + n) % n); else if (k === 'escape') pick(-1); else if (sel < 0) return; else if (k === 'arrowleft') nudge(-s, 0); else if (k === 'arrowright') nudge(s, 0); else if (k === 'arrowup') nudge(0, -s); else if (k === 'arrowdown') nudge(0, s); else if (k === 'r') turn(); else if (k === 'delete' || k === 'backspace') remove(); else return; ev.preventDefault(); });
  new ResizeObserver(() => paint()).observe(e);
}

/* ---------- 3D ---------- */
const flat = t => { $('#room').classList.remove('open'); $('#room .wait').textContent = t; };
function room() {
  if (view !== null || $('#main').dataset.show === 'plan') return;
  let from = '';
  view = P.view?.($('#room'), { lost: () => flat('The picture stopped. The plan still works.'), back: () => $('#room').classList.add('open'), pick, move: (i, x, z, last) => { if (last) { past.push(from); next.length = 0; from = ''; drag = null; changed(); return; } if (!from) { from = shot(); drag = { on: true, i }; } moveTo(i, x, z); paint(); } }) || false;
  if (!view) { flat('This browser cannot show 3D. The plan works without it.'); for (const b of document.querySelectorAll('.cam')) b.hidden = true; return; }
  $('#room').classList.add('open'); document.fonts?.ready.then(paint);
}
const cam = { left: () => view.turn(-.4), right: () => view.turn(.4), in: () => view.zoom(.8), out: () => view.zoom(1.25) };
for (const b of document.querySelectorAll('.cam button')) b.addEventListener('click', () => view && cam[b.dataset.c]());
const show = v => { $('#main').dataset.show = v; for (const b of $('#views').children) b.setAttribute('aria-pressed', String(b.dataset.v === v)); room(); paint(); };
for (const b of $('#views').children) b.addEventListener('click', () => show(b.dataset.v));

/* ---------- the fields ---------- */
$('#kind').append(...Object.entries(P.KINDS).map(([k, q]) => h('option', { value: k }, q.n)));
$('#starts').append(...[['faults', 'A shop with mistakes'], ['done', 'A finished example'], ['empty', 'An empty room']].map(([k, t]) => btn(t, () => { was(); const n = plan.n; plan = P.start(plan.k, k); plan.n = n; sel = -1; open = ''; fields(); changed(); tell(`${t}. Undo brings your shop back.`); }, { 'data-start': k })));
$('#starts').append(btn('My earlier shop', () => { const q = read(box.prev); if (!q) return; was(); plan = q; delete box.prev; sel = -1; open = ''; fields(); changed(); earlier(); }, { id: 'earlier' })); earlier();
$('#add').append(...Object.entries(P.GROUPS).map(([g, t], i) => h('details', { open: i === 0 }, h('summary', {}, t), h('div', { class: 'stack' }, Object.values(D).filter(q => q.group === g).map(q => { const b = btn([h('span', {}, q.name), h('b', {}, '')], () => add(q.t), { 'data-add': q.t }); return b; })))));
function fields() { $('#kind').value = plan.k; $('#wide').value = plan.w; $('#deep').value = plan.d; $('#name').value = plan.n; }
$('#kind').addEventListener('change', e => { was(); plan.k = e.target.value; changed(); });
for (const [id, k] of [['#wide', 'w'], ['#deep', 'd']]) $(id).addEventListener('change', e => { const v = Math.round(+e.target.value); if (!Number.isFinite(v) || !e.target.value) { fields(); return; } was(); const old = plan[k], c = Math.min(P.SIZE[1], Math.max(P.SIZE[0], v)); for (const it of plan.i) if (D[it.t].wall && it.r === (k === 'w' ? 3 : 2)) it[k === 'w' ? 'x' : 'z'] += c - old; plan[k] = c; plan.i.forEach(it => P.settle(plan, it)); fields(); changed(); });
$('#name').addEventListener('input', e => { plan.n = line(e.target.value); if (!shared) { box.cur = shot(); store(); } $('#link').hidden = true; });
$('#name').addEventListener('change', () => changed(true));
$('#who').value = line(box.who || ''); $('#who').addEventListener('input', e => { box.who = line(e.target.value); store(); });

/* ---------- link and paper ---------- */
$('#share').addEventListener('click', async () => { const u = $('#url'); u.value = location.href.split('#')[0] + '#shop=' + shot(); $('#link').hidden = false; u.focus(); u.select(); let ok = false; try { await navigator.clipboard.writeText(u.value); ok = true; } catch { } $('#copied').textContent = ok ? 'The link is copied. Paste it into a message.' : 'Copy the link from the field.'; });
function sheet() {
  const use = list.filter(q => q.ok !== null), cell = (t, v) => h('div', {}, h('small', {}, t), h('b', {}, v)), one = h('div', { class: 'p1' });
  one.innerHTML = P.svg(plan, { paper: true, px: 15 }); one.append(h('div', { class: 'block' }, cell('Shop', plan.n || P.KINDS[plan.k].n), cell('Shop designer', box.who || '\u00a0'), cell('Date', new Date().toLocaleDateString('en-US')), cell('Planning tool', 'Designed by J. A. Orcutt'), ));
  const two = h('div', { class: 'p2' }, h('div', {}, h('h2', {}, 'Parts list'), partsTable(P.parts(plan)), h('p', {}, `${P.KINDS[plan.k].n}. Room ${plan.w} by ${plan.d} feet. One thin square is 1 foot.`)), h('div', {}, h('h2', {}, `Check list: ${use.filter(q => q.ok).length} of ${use.length} pass`), h('table', {}, h('tbody', {}, use.map(q => h('tr', {}, h('td', {}, q.ok ? 'OK' : 'Fix'), h('td', {}, h('b', {}, q.t + '. '), q.say), h('td', {}, q.src[0]))))), h('p', {}, 'Practice plan. It is not a permit and no one has approved it. Designed by J. A. Orcutt.')));
  $('#sheet').replaceChildren(one, two);
}
addEventListener('beforeprint', sheet); $('#print').addEventListener('click', () => { sheet(); print(); });

/* ---------- a shop that came with a link ---------- */
function fromLink() {
  const m = /^#shop=(.*)$/.exec(location.hash); if (!m) return; const q = read(m[1]), had = box.cur;
  if (!q) { $('#note').replaceChildren(h('div', { class: 'note no' }, h('span', {}, 'This link is not complete. Ask for it again and copy all of it.'))); return; }
  plan = q; shared = true; sel = -1; open = ''; past.length = next.length = 0; fields(); draw();
  $('#note').replaceChildren(h('div', { class: 'note' }, h('span', {}, 'This shop came with a link.' + (had ? ' Your own shop is still saved.' : '')), had ? btn('Back to my shop', () => { shared = false; plan = read(had) || P.start('electronics', 'faults'); sel = -1; history.replaceState(null, '', location.pathname + location.search); $('#note').replaceChildren(); fields(); draw(); }) : null));
}
addEventListener('hashchange', fromLink);
fields(); show(innerWidth <= 900 ? 'plan' : 'both'); draw(); fromLink();
window.Shop = { get plan() { return plan; }, get sel() { return sel; }, get list() { return list; }, get view() { return view; }, pick };
