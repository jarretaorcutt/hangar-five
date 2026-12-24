// Walkthroughs. The site drives itself: a hand moves to the real button, presses it, and a caption says why.
// It plays with a blank copy of the student's progress, so watching never earns a badge or an hour.
import { $, h, btn, setDemo } from './ui.js';
import { project, current, reduced, has3d, wait as pause0 } from './engine.js';
import { STATIONS } from './data.js';

const NAMES = { passport: 'Passport', teach: 'Teach', hangar: 'The hangar', ...Object.fromEntries(STATIONS.map(s => [s.id, s.n])) };
let run = null; class Stop extends Error { }
const raf = () => new Promise(r => requestAnimationFrame(r));
const all = () => [...document.querySelectorAll('#panel button, #hud button, #panel a')];
export const B = t => all().find(b => !b.disabled && b.getAttribute('role') !== 'tab' && b.textContent.trim().startsWith(t));
export const Tab = t => [...document.querySelectorAll('#panel [role=tab]')].find(b => b.textContent.includes(t));
export const S = s => document.querySelector(s);
// On a phone the scene and the lesson share the height, so give the room to whichever one the hand is about to use.
const look = async where => { if (document.body.dataset.look === where) return; document.body.dataset.look = where; if (innerWidth < 901) { await raf(); await raf(); } };
const res = t => typeof t === 'function' ? t() : typeof t === 'string' ? (B(t) || Tab(t)) : t;

// ---------- what a script can do ----------
export const g = {
  // Wait, but stop the clock while the viewer has it paused. "Next" cuts a wait short.
  async wait(ms, cut = true) { let left = ms, last = performance.now(); const r = run; while (left > 0) { await raf(); if (!r || r !== run || r.dead) throw new Stop(); const n = performance.now(); if (!r.paused) left -= Math.min(100, n - last); last = n; if (cut && r.skip) break; } },
  async until(f, max = 12000) { let t = 0, last = performance.now(); const r = run; while (!f()) { await raf(); if (!r || r !== run || r.dead) throw new Stop(); const n = performance.now(); t += Math.min(100, n - last); last = n; if (t > max) return false; } return true; },
  async find(t, max = 4000) { let e = null; await g.until(() => (e = res(t)), max); return e; },
  async slide(box, y, ms = 450) { const a = box.scrollTop; y = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, y)); if (reduced || Math.abs(y - a) < 4) { box.scrollTop = y; return; } let t = 0, last = performance.now(); while (t < ms) { await raf(); if (!run || run.dead) throw new Stop(); const n = performance.now(); t += Math.min(60, n - last); last = n; const k = Math.min(1, t / ms); box.scrollTop = a + (y - a) * (k * k * (3 - 2 * k)); } },
  // Bring something in the panel into view, near the top third.
  async show(t, at = .3) { const e = await g.find(t), box = $('#panel'); if (!e) return e; if (!box.contains(e)) { if ($('#hud').contains(e)) await look('scene'); return e; } await look('panel'); const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); if (at === .3 && r.top > b.top + 30 && r.bottom < b.bottom - (innerWidth < 901 ? 24 : 90)) return e; await g.slide(box, box.scrollTop + r.top - b.top - b.height * at); return e; },
  async to(x, y, ms = 620) { const r = run, a = [r.x, r.y]; if (reduced) ms = 1; let t = 0, last = performance.now(); while (t < ms) { await raf(); if (r !== run || r.dead) throw new Stop(); const n = performance.now(); t += Math.min(60, n - last); last = n; let k = Math.min(1, t / ms); k = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; r.x = a[0] + (x - a[0]) * k; r.y = a[1] + (y - a[1]) * k; r.hand.style.transform = `translate(${r.x}px,${r.y}px)`; } },
  async point(t, at) { const e = await g.show(t, at); if (!e) return null; const r = e.getBoundingClientRect(); await g.to(r.left + Math.min(r.width * .5, 150), r.top + Math.min(r.height * .55, 60)); return e; },
  async point3(at, ms) { await look('scene'); const [x, y] = project(typeof at === 'function' ? at() : at); await g.to(x, y, ms); },
  tap() { const r = run; if (!r) return; const el = r.ripple; el.getAnimations().forEach(a => a.cancel()); el.animate([{ transform: `translate(${r.x}px,${r.y}px) scale(.3)`, opacity: 1 }, { transform: `translate(${r.x}px,${r.y}px) scale(1.25)`, opacity: 0 }], { duration: 420, easing: 'ease-out' }); },
  async press(t, after = 350) { const e = await g.point(t); if (!e) return null; await g.wait(130, false); g.tap(); e.click(); await g.wait(after, false); return e; },
  async pick(sel, value) { const e = await g.point(() => S(sel)); if (!e) return; await g.wait(200, false); g.tap(); e.value = value; e.dispatchEvent(new Event('change')); await g.wait(400, false); },
  async drag(sel, v, ms = 900) { const e = await g.point(() => S(sel)); if (!e) return; const a = +e.value; for (let i = 1; i <= 24; i++) { e.value = a + (v - a) * i / 24; e.dispatchEvent(new Event('input')); const r = e.getBoundingClientRect(), k = (e.value - e.min) / (e.max - e.min); run.x = r.left + 8 + (r.width - 16) * k; run.y = r.top + r.height / 2; run.hand.style.transform = `translate(${run.x}px,${run.y}px)`; await g.wait(ms / 24, false); } },
  async type(sel, text) { const e = await g.point(() => S(sel)); if (!e) return; g.tap(); for (const c of String(text)) { e.value += c; await g.wait(110, false); } e.dispatchEvent(new Event('input')); },
  // Hold a button on the scene down until something is true.
  async hold(e, f, max = 9000) { if (!$('#panel').contains(e)) await look('scene'); const r = e.getBoundingClientRect(); await g.to(r.left + r.width / 2, r.top + r.height / 2, 350); e.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); await g.until(f, max); e.dispatchEvent(new PointerEvent('pointerup')); },
  async quiz(right, after = 500) { return g.press(() => [...document.querySelectorAll('#panel .ans button')].find(b => b.textContent.trim() === right.trim() || b.textContent.trim().startsWith(right.trim())), after); },
  get run() { return run; }
};

// ---------- the scripts: [what it says, what it does, in the short tour?] ----------
const fly = async (f, stop, max = 30000) => { // a simple autopilot for the drone
  const pilot = () => { if (!f.on) return; const t = f.w.tg.find(t => !t.got), p = f.p; if (!t) return; const q = t.g.position, dx = q.x - p.x, dz = q.z - p.z, s = Math.sin(f.yaw), c = Math.cos(f.yaw), fw = -s * dx - c * dz, st = c * dx - s * dz, k = 1 / Math.max(4, Math.hypot(fw, st)), up = Math.abs(q.y - p.y) > 9 && Math.hypot(dx, dz) < 9 ? .25 : 1; f.st.r = [st * k * up, fw * k * up]; f.st.l = [0, Math.max(-1, Math.min(1, (q.y - p.y) * .5))]; };
  await look('scene'); const off = f.w.onTick(pilot); try { await g.until(stop, max); } finally { off(); f.st.r = [0, 0]; f.st.l = [0, 0]; }
};
export const TOURS = {
  pathways: async () => [
    ['This map connects the class you take now to real jobs near Reno.', async () => { await g.wait(900); }, 1],
    ['Start with your class. This is machining.', async () => { await g.pick('#cls', 'machining'); }, 1],
    ['The routes light up. Each tower is a job, and a taller tower means higher pay.', async () => { const w = current(); if (has3d()) { w.look({ r: 15, theta: -.35, phi: 1.12, target: [-1, .8, 4] }); await g.wait(1500); await g.point3([0, 2.4, 6.4]); } }, 1],
    ['This part turns class words into job-ad words. Copy them into an application.', async () => { await g.point(() => S('.tr .b')); }, 1],
    ['Pick a job to see the pay, what it takes and who hires for it.', async () => { await g.press(() => document.querySelectorAll('.jobs button')[1]); if (has3d()) current().look({ r: 21, theta: 0, phi: .98, target: [0, .5, 1.5] }); await g.wait(500); await g.show(() => S('.facts'), .2); }, 1],
    ['These are the credentials that help, and the local employers to call.', async () => { await g.point(() => [...document.querySelectorAll('#jobbox h4')][0], .15); await g.wait(1100); await g.point(() => S('[id^=emp-]'), .3); }],
    ['Do you have a record? Read this part before you count yourself out.', async () => { await g.point(() => [...document.querySelectorAll('#panel h3')].find(x => x.textContent.startsWith('Records')), .2); }],
    ['Save the path. It goes to your passport, and you have a plan.', async () => { await g.press('Save this path'); }]
  ],
  'drone-test': async () => { const { _t: m } = await import('./coach.js'); return [
    ['To fly a drone for pay, you need the FAA Part 107 certificate. Learn the rules by flying them.', async () => { m.go('fly'); if (has3d()) { m.mission('tower'); m.f.start('tower'); } await g.wait(700); }, 1],
    ['Fly to each red ring and hold still to take the photo.', async () => { if (has3d()) await fly(m.f, () => m.f.ph >= 1, 14000); }, 1],
    ['Watch the bar on top. Near the tower, your limit goes up from 400 feet to 700.', async () => { if (has3d()) { const r = S('.hudbar').children[1].getBoundingClientRect(); g.to(r.left + r.width / 2, r.top + r.height / 2).catch(() => { }); await fly(m.f, () => m.f.p.y > 24, 14000); } }, 1],
    ['Next, charts. Each one is new, because the real test can show you charts you have never seen.', async () => { await g.press('Charts', 700); }],
    ['Read the lines and answer.', async () => { await g.point(() => S('#panel .q')); await g.wait(900); await g.quiz(m.q.opts.find(o => o.ok).t); }],
    ['Then the airspace rises off the paper, so you can see what the lines mean.', async () => { if (has3d()) await g.point3([0, 1, 0]); await g.wait(1800); }],
    ['Weather works the same way. Read the report, then make the call.', async () => { await g.press('Weather', 700); await g.point(() => S('.metar')); await g.wait(1100); await g.quiz(m.q.opts.find(o => o.ok).t); }],
    ['When you are ready, take a full 60-question practice test. It follows the FAA topic list.', async () => { await g.press('Mock test'); await g.point('Start the test'); }],
    ['Teachers get a full six-week class plan.', async () => { await g.press('Six-week class'); }]
  ]; },
  workshop: async () => { const { _t: m } = await import('./workshop.js'); return [
    ['Here you build a drone from a kit, in six sessions. Session 1 is the frame.', async () => { m.tab = 1; await g.wait(600); await g.press('Place the', 900); }, 1],
    ['Each step asks you to think. Which arm goes where?', async () => { for (let i = 0; i < 4; i++) { const q = S('#panel .q')?.textContent, bs = [...document.querySelectorAll('#panel .row .btn')].slice(0, 2); if (!q || bs.length < 2) break; await g.press(() => bs[0], 750); if (S('#panel .note.no') && S('#panel .q')?.textContent === q) await g.press(() => bs[1], 850); } }],
    ['Pull it apart to see every part and learn what each one does.', async () => { await g.press('Look inside', 1500); await g.drag('#ex', 100, 1300); }, 1],
    ['Click any part.', async () => { await g.press('Flight controller', 700); await g.press('GPS and compass', 700); }],
    ['In the bench test, the propellers come off first. That rule keeps your fingers.', async () => { m.jump(4, 0); await g.wait(500); await g.press('Take off', 700); await g.press('Take off', 900); }],
    ['Then you power each motor and check which way it turns. One of them is wrong.', async () => { m.jump(4, 3); await g.wait(500); for (let i = 0; i < 2; i++) { const b = await g.press('Spin ', 1500); if (!b) break; await g.press('Yes, it is right', 700); if (S('#panel .note.no')) { await g.press('No, it is backward', 700); await g.press('Swap any two', 700); break; } } }],
    ['Session 5 is the first hover. Hold to climb, and stay between the two rings.', async () => { m.jump(5, 2); await g.wait(500); const b = S('.hold .btn'); if (b) { const y = () => +S('.hudbar b')?.textContent, sec = () => +S('.hudbar')?.querySelectorAll('b')[1]?.textContent; await g.hold(b, () => y() > 3.3); for (let i = 0; i < 14 && sec() < 3; i++) { await g.until(() => y() < 3.7, 2500); await g.hold(b, () => y() > 4.1, 1500); } } }, 1],
    ['Last, repair. Something is broken. Run your tests before you touch a tool.', async () => { m.tab = 6; await g.wait(1700); await g.press('Look closely', 1100); await g.press('Use the meter', 900); }, 1],
    ['The tests point to the fix.', async () => { await g.quiz(m.now.fix, 900); }]
  ]; },
  solder: async () => { const { _t: m } = await import('./solder.js'); return [
    ['Soldering is often the first job in electronics. Heat the pin and the pad together.', async () => { m.go('joint'); await g.wait(400); await g.press('Iron on', 100); await g.until(() => m.W.state().st.T > 222, 9000); }, 1],
    ['Now feed solder into the joint and watch it climb the pin. Solder away first, then the iron.', async () => { await g.hold(B('Hold to feed'), () => m.W.state().st.v >= .92, 6000); await g.press('Iron off', 100); }, 1],
    ['It grades your joint and tells you why.', async () => { await g.until(() => S('#panel .note.yes, #panel .note.no'), 5000); await g.point(() => S('#panel .note.yes, #panel .note.no')); }, 1],
    ['Now you are the inspector. Look at the joint from every side and make the call.', async () => { await g.press('Inspect joints', 900); if (has3d()) current().look({ theta: 1.5, phi: 1.2 }); await g.wait(900); await g.press(() => S(`#panel .ans [data-t=${m.W.kind}]`), 900); }],
    ['Next, a wire harness. Strip the wire to a quarter inch.', async () => { await g.press('Build a harness', 800); await g.drag('#strip', 25, 900); await g.press('Strip it', 700); }],
    ['Pick the right slot on the crimp tool, then follow the wire list, pin by pin.', async () => { await g.press('22 to 20', 900); await g.press('Put it in', 600); await g.press('Hole 1', 700); await g.press('Hole 4', 900); }],
    ['Then find the fault. A beep means the path is good.', async () => { m.go('test'); await g.wait(700); const L = [[1, 4], [2, 1], [3, 6], [4, 2], [5, 5], [6, 3]]; await g.show(() => S('#panel [role=group]'), .06); for (let i = 0; i < 6; i++) for (const s of [0, 1]) { const f = () => document.querySelectorAll('#panel [role=group]')[s]?.querySelectorAll('button')[L[i][s] - 1]; if (i < 2) await g.press(f, 260); else { f()?.scrollIntoView({ block: 'nearest' }); f()?.click(); await g.wait(130, false); } } }, 1],
    ['Six checks, and the readings give you the answer.', async () => { await g.quiz(m.W.dbg().right(), 800); }, 1]
  ]; },
  quality: async () => { const { _t: m } = await import('./quality.js'); return [
    ['Quality techs prove a part is right before it flies. First, read the print.', async () => { m.go('print'); await g.wait(800); }, 1],
    ['Click the drawing to answer. The real part shows you what you found.', async () => { for (let i = 0; i < 3; i++) { const e = S(`.print [data-k=${m.W?.hunt() || ['rev', 'mat', 'len'][i]}]`); if (!e) break; await look('panel'); if (innerWidth < 901) e.scrollIntoView({ block: 'center', inline: 'center' }); const r = (e.querySelector('rect.hit') || e).getBoundingClientRect(); await g.to(r.left + r.width / 2, r.top + r.height / 2, 550); g.tap(); e.dispatchEvent(new Event('click')); await g.wait(1000); } }, 1],
    ['Now measure the part. Pick the right tool for the job.', async () => { await g.press('Measure', 700); await g.press(['thk', 'wall'].includes(m.W?.act?.()[0]) || !m.W ? 'Micrometer' : 'Dial caliper', 1300); }, 1],
    ['Read it to a thousandth of an inch and write it down.', async () => { if (!m.W) return; const [k, a] = m.W.act(); await g.point(() => S('#panel .print')); await g.wait(700); await g.type('#rd', a[k].toFixed(3)); await g.press('Write it down', 700); }, 1],
    ['Pass or fail? You make the call, and it goes on the inspection report.', async () => { if (!m.W) return; const [k, a] = m.W.act(), [n, t] = { thk: [.5, .005], wall: [.375, .005], hgt: [2.25, .01], wid: [2.5, .01], len: [4, .01] }[k]; await g.press(Math.abs(a[k] - n) <= t + 1e-9 ? 'It passes' : 'It fails', 800); }],
    ['Sometimes the right answer is to stop and ask.', async () => { await g.press('Make the call', 700); if (m.W) await g.press({ a: 'Accept', r: 'Reject', s: 'Stop and ask' }[m.W.ans], 900); }],
    ['Last, walk the shop floor. Ten things here would fail an audit.', async () => { await g.press('Walk the floor', 1500); }, 1],
    ['Look closer, then match the problem to the rule it breaks.', async () => { await g.press('Drone on the assembly', 1500); await g.press(() => S('#panel .ans [data-t=fod]'), 900); }, 1]
  ]; },
  passport: async () => { const { state, today } = await import('./ui.js'); const p = await import('./passport.js'); return [
    ['Your passport keeps score. Here is a made-up student as an example.', async () => { state.name = 'Example Student'; state.cls = 'machining'; state.job = 'quality'; for (const k of ['path', 'p-fly', 'b1', 'b2', 'b3', 's-joint', 's-inspect', 's-harness', 'q-print', 'q-measure', 'q-floor']) state.skills[k] = { on: today(), detail: '' }; state.log[today()] = { workshop: 9240, solder: 6120, quality: 7980, 'drone-test': 4500 }; state.real.push({ d: today(), a: 'Soldering and wiring', w: 'Soldered 20 practice joints, 17 passed', h: 2, c: 'Lab instructor' }, { d: today(), a: 'Measuring and inspection', w: 'Measured five parts with a real micrometer', h: 1.5, c: 'Shop lead' }); await p.enter({ panel: $('#panel') }); await g.wait(700); }, 1],
    ['Each badge tells you how to do the same thing for real.', async () => { await g.point(() => S('.badge.on')); }],
    ['These lines are ready for a job application. They say “simulator,” because honest wins.', async () => { await g.point(() => S('.resume'), .2); }],
    ['Your practice time counts by itself. Add the hours you do with real tools.', async () => { await g.point(() => S('#hours'), .08); await g.wait(1200); await g.point(() => S('#hr-w')); }, 1],
    ['When you are ready, share one clean page with an employer.', async () => { await g.point(() => S('#share .btn')); await g.wait(500); g.tap(); const r = await import('./record.js'); $('#panel').replaceChildren(r.mine()); $('#panel').scrollTop = 0; await g.wait(1600); }, 1]
  ]; },
  teach: async () => [
    ['This page is for teachers. Every station has a plan with a goal and something to turn in.', async () => { await g.point(() => S('.cols section'), .2); }],
    ['Here is what to buy, how many you need, and how to stay safe.', async () => { await g.point(() => [...document.querySelectorAll('#panel h3')].find(x => x.textContent.startsWith('What to have')), .1); }],
    ['The big-screen quiz lets the whole class play in teams.', async () => { await g.press('Start a big-screen quiz', 1800); await g.press(() => { const b = [...document.querySelectorAll('.big button')].find(b => b.textContent === 'Show the answer'); b?.scrollIntoView({ block: 'nearest' }); return b; }, 1600); [...document.querySelectorAll('.big button')].find(b => b.textContent === 'Close')?.click(); }]
  ]
};

// ---------- the player ----------
const HAND = '<svg viewBox="0 0 34 42" width="34" height="42"><path d="M3 2v30l7.500-6.500 5.200 12.500 6-2.500-5.200-12.300 10-.7z" fill="#fff" stroke="#12202b" stroke-width="2.600" stroke-linejoin="round"/></svg>';
export async function goTo(id) { run.at = id; if (location.hash === '#' + id) { dispatchEvent(new Event('hf-reload')); } else location.hash = id; await new Promise((ok, no) => { const f = e => { if (e.detail !== id) return; removeEventListener('hf-ready', f); ok(); }; addEventListener('hf-ready', f); setTimeout(() => { removeEventListener('hf-ready', f); no(new Error('slow')); }, 60000); }); if (!run || run.dead) throw new Stop(); }
export function open() { // hand, ripple and shield; the player and the film both use this
  const hand = h('div', { id: 'hand', 'aria-hidden': 'true' }), ripple = h('div', { id: 'ripple', 'aria-hidden': 'true' }); hand.innerHTML = HAND;
  run = { x: innerWidth * .55, y: innerHeight * .5, hand, ripple, paused: false, skip: false, dead: false, at: '' }; hand.style.transform = `translate(${run.x}px,${run.y}px)`; document.body.append(ripple, hand); document.body.classList.add('touring'); setDemo(true); return run;
}
export function close() { const r = run; if (!r) return; r.dead = true; run = null; r.size?.disconnect(); removeEventListener('hashchange', r.nav); removeEventListener('keydown', r.key, true); for (const e of [r.hand, r.ripple, r.shield, r.bar]) e?.remove(); document.querySelector('.big')?.remove(); document.body.classList.remove('touring'); delete document.body.dataset.look; setDemo(false); }
export async function start(ids, quick = false) {
  if (run) return; const back = document.activeElement, r = open(), text = h('p', { 'aria-live': 'polite' }, 'Starting…'), where = h('span', { class: 'small' }), fill = h('i'); let jump = false;
  const play = btn('Pause', () => { r.paused = !r.paused; play.textContent = r.paused ? 'Play' : 'Pause'; }), next = btn('Next', () => { r.skip = true; if (r.paused) play.click(); }), sect = ids.length > 1 ? btn('Next section', () => { jump = r.skip = true; if (r.paused) play.click(); }) : null, mine = btn('Try it yourself', () => finish(), 'go');
  r.shield = h('div', { id: 'shield', onclick: () => { if (!r.paused) play.click(); } }); r.bar = h('div', { id: 'tour', role: 'dialog', 'aria-label': 'Walkthrough' }, h('div', { class: 'bar' }, fill), text, h('div', { class: 'row' }, play, next, sect, mine, where)); document.body.append(r.shield, r.bar); r.size = new ResizeObserver(() => document.body.style.setProperty('--cap', r.bar.offsetHeight + 'px')); r.size.observe(r.bar); next.focus({ preventScroll: true });
  r.nav = () => { if (location.hash.slice(1) !== r.at) finish(false); }; addEventListener('hashchange', r.nav); r.key = e => { if (e.key === 'Escape') { e.preventDefault(); finish(); } }; addEventListener('keydown', r.key, true);
  let over = false; const finish = (reload = true) => { if (over) return; over = true; close(); if (reload) dispatchEvent(new Event('hf-reload')); back?.isConnected && back.focus?.({ preventScroll: true }); };
  try {
    for (const [n, id] of ids.entries()) {
      jump = false; if (!(ids.length === 1 && location.hash === '#' + id && n === 0) || id === 'passport') await goTo(id); else await g.wait(200);
      const steps = (await TOURS[id]()).filter(s => !quick || s[2]);
      for (const [i, [say, act]] of steps.entries()) {
        if (jump) break; r.skip = false; text.textContent = say; where.textContent = `${NAMES[id]}, ${i + 1} of ${steps.length}`; fill.style.width = `${(n + (i + 1) / steps.length) / ids.length * 100}%`;
        const t0 = performance.now(), need = Math.max(2200, say.split(' ').length * 330);
        try { await act(); } catch (e) { if (e instanceof Stop) throw e; console.error('walkthrough step', id, i, e); }
        await g.wait(Math.max(700, need - (performance.now() - t0))); if (reduced) { r.skip = false; await g.until(() => r.skip, 6e5); }
      }
    }
    if (over) return; fill.style.width = '100%'; text.textContent = ids.length > 1 ? 'That is the whole site. Pick a station and start.' : 'Now it is your turn. Nothing you just saw counted, so your progress starts with you.'; where.textContent = ''; play.remove(); next.remove(); sect?.remove(); mine.focus({ preventScroll: true });
    if (ids.length > 1) mine.onclick = () => { location.hash = 'hangar'; };
  } catch (e) { if (!(e instanceof Stop)) { console.error(e); finish(); } }
}
