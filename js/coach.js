// Part 107 coach: fly the rules, charts, weather, practice, mock test, class plan.
import { show, current, has3d, good, bad, click, shuffle } from './engine.js';
import { h, p, btn, link, more, table, bar, state, save, earn, toast, copy, CREDIT } from './ui.js';
import { chartQ, metarQ, practiceQ, mockTest } from './exam.js';
import { Q, AREAS } from './questions.js';
import { SRC, CHECKED } from './data.js';
import { MISSIONS, Flight } from './flight.js';
import { ChartTable } from './airspace.js';

const TABS = [['fly', 'Fly the rules'], ['chart', 'Charts'], ['wx', 'Weather'], ['practice', 'Practice'], ['mock', 'Mock test'], ['cohort', 'Six-week class']];
let tab = 'fly', panel, hud, body, F = null, C = null, mock = null, clock = 0, area = 'all', mission = 'tower';
const S = () => state.stats, bump = k => { S()[k] = (S()[k] || 0) + 1; save(); return S()[k]; };
const flight = () => F ||= new Flight(), chartT = () => C ||= new ChartTable();
const add = (...k) => body.append(...k.flat(9).filter(x => x != null && x !== false && x !== ''));
const rule = s => /^(48|71|89|91|107)\.\d/.test(s) ? link('Read rule ' + s, `https://www.law.cornell.edu/cfr/text/14/${s}`) : h('span', {}, 'Source: ' + s);

// ---------- one question ----------
let lastQ = null;
function ask(q, done) {
  lastQ = q;
  const out = h('div', {}), box = h('div', { class: 'ans' }), after = h('div', { 'aria-live': 'polite' });
  const bs = q.opts.map(o => { const b = h('button', { type: 'button', onclick: () => {
    bs.forEach((x, i) => { x.disabled = true; if (q.opts[i].ok) x.className = 'yes'; }); if (!o.ok) b.className = 'no'; o.ok ? good() : bad();
    if (q.id) { const m = state.missed; if (o.ok) { if (m[q.id] > 1) m[q.id]--; else delete m[q.id]; } else m[q.id] = (m[q.id] || 0) + 1; save(); }
    after.append(h('div', { class: 'note ' + (o.ok ? 'yes' : 'no') }, h('b', {}, o.ok ? 'Right.' : 'Not this time.'), o.no ? p(o.no) : null, p(q.why), h('p', { class: 'small' }, rule(q.src))));
    const nx = h('div', { class: 'row' }); after.append(nx); done(o.ok, nx, q);
    nx.querySelector('button')?.focus({ preventScroll: true });
  } }, o.t); return b; });
  box.append(...bs); if (q.media) out.append(q.media); out.append(h('p', { class: 'q' }, q.q), box, after); return out;
}

// ---------- tabs ----------
function fly() {
  const done = S().fly ||= {}; const m = MISSIONS.find(x => x.id === mission), res = h('div', { 'aria-live': 'polite' });
  add(p('Fly a drone at a made-up site near a made-up airport. The rules are real, and the bar at the top shows your limit as you move.'),
    h('div', { class: 'jobs' }, MISSIONS.map(x => h('button', { type: 'button', 'aria-pressed': String(x.id === mission), onclick: () => { mission = x.id; click(); draw(); } }, h('b', {}, x.n), h('span', {}, done[x.id] ? 'Clean flight' : '')))),
    h('h3', {}, m.n), p(m.brief), h('div', { class: 'note' }, h('b', {}, 'The rule'), p(m.learn)));
  if (!has3d()) { add(p('Flying needs 3D graphics, which this browser has turned off. Use the Charts, Weather and Practice tabs here.')); return; }
  const appr = m.approval ? btn('Ask for airspace approval', e => { f.approve(); e.currentTarget.disabled = true; e.currentTarget.textContent = 'Approved to 200 feet'; toast('Approved in Class D, up to 200 feet.'); }) : null;
  const f = flight(); hud.replaceChildren(); f.mount(hud, (mm, vio, sec) => {
    const v = Object.values(vio); if (!v.length) { good(); done[mm.id] = true; save(); if (MISSIONS.every(x => done[x.id])) earn('p-fly', 'Four clean flights'); } else bad();
    res.replaceChildren(h('div', { class: 'note ' + (v.length ? 'no' : 'yes') }, h('b', {}, v.length ? 'Photos done, but you broke a rule' : 'Clean flight'), v.length ? h('ul', {}, v.map(t => h('li', {}, t))) : p(`All photos taken in ${sec} seconds with no broken rules.`)), h('div', { class: 'row' }, btn('Fly it again', () => start()), !v.length && MISSIONS.find(x => !done[x.id]) ? btn('Next mission', () => { mission = MISSIONS.find(x => !done[x.id]).id; draw(); }, 'go') : null)); res.scrollIntoView({ block: 'nearest' });
  }, (vio, msg) => { if (msg) toast(msg); const v = Object.values(vio); res.replaceChildren(v.length ? h('div', { class: 'note no' }, h('b', {}, 'Rule broken'), h('ul', {}, v.map(t => h('li', {}, t))), p('Finish for practice, or start over for a clean flight.')) : ''); });
  const start = () => { res.replaceChildren(); if (appr) { appr.disabled = false; appr.textContent = 'Ask for airspace approval'; } f.start(mission); document.activeElement?.blur?.(); };
  add(h('div', { class: 'row' }, btn('Start over', start, 'go'), appr), res,
    h('h4', {}, 'Controls'), table(['Move', 'Keys', 'Touch'], [['Up and down', 'W and S', 'Left stick'], ['Turn', 'A and D', 'Left stick'], ['Forward, back, sideways', 'Arrow keys', 'Right stick'], ['Go faster', 'Hold Shift', '']]),
    h('p', { class: 'small' }, 'Fly into each red ring and hold for half a second to take the photo. The rings show heights above the ground. The airspace is drawn much smaller than real life.'));
  show(f.w); start();
}
function chart() {
  const n = h('p', { class: 'small' }), slot = h('div'); const count = () => n.textContent = `${Math.min(S().charts || 0, 10)} of 10 answered right for your passport. Every chart is new.`; count();
  add(p('Since October 26, 2026, the FAA test can show chart pictures that are not in the printed book. So every chart here is one you have never seen.'), n, slot);
  const next = () => { const q = chartQ(); if (has3d()) { show(chartT().w); C.set(q.chart); } slot.replaceChildren(ask(q, (ok, nx) => { if (ok && bump('charts') === 10) earn('p-chart', 'Ten charts read right'); count(); if (has3d()) C.raise(); nx.append(btn('Next chart', next, 'go')); })); };
  next(); hud.replaceChildren(h('p', { class: 'hint', style: 'margin:0' }, 'Answer, and the airspace rises off the paper. Heights are stretched 8 times so you can see them. Drag to look around.'));
  add(more('How to read the lines', table(['You see', 'It means'], [['Solid blue circle', 'Class B, around the busiest airports. Approval needed.'], ['Solid magenta circle', 'Class C. Read the two numbers for the top and bottom.'], ['Dashed blue circle', 'Class D. Starts at the ground. The number in the box is the top.'], ['Dashed magenta circle', 'Class E that starts at the ground. Approval needed at an airport.'], ['Soft magenta band', 'Class E starts 700 feet above the ground inside it.'], ['Big number, small number', 'The maximum elevation figure for that block.'], ['Two numbers by a tower', 'Top one is above sea level. The one in parentheses is above the ground.']])));
}
function wx() {
  const n = h('p', { class: 'small' }), slot = h('div'); const count = () => n.textContent = `${Math.min(S().wx || 0, 10)} of 10 calls right for your passport.`; count();
  add(p('Read the report the way pilots get it. Then make the call. The sky in the scene matches the report.'), n, slot);
  const sky = (q, s) => { if (has3d()) { flight().scene({ ...q.wx, show: s }); if (current() !== F.w) show(F.w); } };
  const next = () => { const q = metarQ(); sky(q, false); slot.replaceChildren(ask(q, (ok, nx) => { if (ok && bump('wx') === 10) earn('p-wx', 'Ten weather calls right'); count(); sky(q, true); nx.append(btn('Next report', next, 'go')); })); };
  next(); add(more('How to read a report', table(['Part', 'Example', 'Means'], [['Station', 'KRNO', 'Reno'], ['Time', '051755Z', 'Day 5, 17:55 Zulu'], ['Wind', '24012G20KT', 'From 240 degrees at 12 knots, gusts to 20'], ['Visibility', '10SM', '10 statute miles'], ['Sky', 'BKN035', 'Broken clouds 3,500 feet above the ground'], ['Temperature', '08/M02', '8 degrees, dew point 2 below zero, in Celsius'], ['Pressure', 'A3012', '30.12 inches of mercury']])));
}
function practice() {
  const slot = h('div'), weak = () => Object.keys(state.missed).length;
  const sel = h('select', { id: 'area', onchange: e => { area = e.target.value; next(); } }, [['all', 'Everything, mixed'], ...Object.entries(AREAS).map(([k, [n]]) => [k, n]), ['weak', `Ones I missed (${weak()})`]].map(([v, t]) => h('option', { value: v, selected: v === area }, t)));
  add(p(`${Q.length} written questions, plus charts and weather reports that never repeat. A wrong choice shows you why it is wrong. Miss a written question and it comes back under “Ones I missed” until you get it right.`), h('label', { for: 'area' }, 'Topic'), sel, slot);
  const next = () => { sel.lastChild.textContent = `Ones I missed (${weak()})`; const q = practiceQ(area, state.missed); if (!q) { slot.replaceChildren(h('div', { class: 'note yes' }, h('b', {}, 'Nothing here'), p('You have no missed questions waiting. Pick another topic.'))); return; } slot.replaceChildren(ask(q, (ok, nx) => { bump('done'); if (ok) bump('right'); nx.append(btn('Next question', next, 'go')); })); };
  next(); scenery();
}
const mmss = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function mockTab() {
  scenery(); clearInterval(clock);
  if (!mock) {
    add(p('60 questions in two hours. You need 70 percent, which is 42 right. No hints until the end.'), table(['Topic', 'On this test', 'On the real test'], Object.values(AREAS).map(([n, k, pc]) => [n, k === 1 ? '1 question' : `${k} questions`, `${pc}%`])),
      S().best ? p(h('b', {}, `Your best score: ${S().best}%`)) : null, h('div', { class: 'row' }, btn('Start the test', () => { mock = { qs: mockTest(), i: 0, a: {}, flag: {}, end: Date.now() + 7200e3 }; draw(); }, 'go')),
      h('p', { class: 'small' }, 'These questions were written for this site. They follow the FAA topic list and the shares in force since September 29, 2025, but they are not FAA questions. The real test adds 5 trial questions that do not count. Stay on this page until you finish, because a refresh clears the test.')); return;
  }
  if (mock.done) return results();
  const t = h('b', { class: 'mono' }), q = mock.qs[mock.i], tick = () => { const s = Math.max(0, Math.round((mock.end - Date.now()) / 1000)); t.textContent = mmss(s); if (!s) finish(); }; tick(); clock = setInterval(tick, 1000);
  const move = i => { mock.i = i; draw(); panel.scrollTop = 0; }, left = () => mock.qs.length - Object.keys(mock.a).length;
  add(h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, `Question ${mock.i + 1} of 60`), t), bar(Object.keys(mock.a).length / 60, 'Questions answered'), q.media, h('p', { class: 'q' }, q.q),
    h('div', { class: 'ans' }, q.opts.map((o, j) => h('button', { type: 'button', 'aria-pressed': String(mock.a[mock.i] === j), style: mock.a[mock.i] === j ? 'border-color:var(--ink);background:var(--wash)' : '', onclick: () => { mock.a[mock.i] = j; click(); draw(); } }, o.t))),
    h('div', { class: 'row' }, btn('Back', () => move(mock.i - 1), '', { disabled: mock.i === 0 }), btn(mock.flag[mock.i] ? 'Remove mark' : 'Mark for later', () => { mock.flag[mock.i] = !mock.flag[mock.i]; draw(); }), mock.i < 59 ? btn('Next', () => move(mock.i + 1), 'go') : null),
    more('See all questions', h('div', { style: 'display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:8px 0' }, mock.qs.map((_, i) => h('button', { type: 'button', 'aria-label': `Question ${i + 1}${mock.a[i] != null ? ', answered' : ''}${mock.flag[i] ? ', marked' : ''}`, style: `min-height:36px;padding:0;border:2px solid ${mock.flag[i] ? 'var(--tag)' : 'var(--line)'};background:${mock.a[i] != null ? 'var(--wash)' : 'none'};font-weight:${i === mock.i ? 700 : 400}`, onclick: () => move(i) }, i + 1)))),
    h('div', { class: 'row' }, btn(left() ? `Finish with ${left()} blank` : 'Finish and score', finish, left() ? '' : 'go')));
}
function finish() { clearInterval(clock); mock.done = true; mock.ok = mock.qs.map((q, i) => mock.a[i] != null && !!q.opts[mock.a[i]].ok); const pc = mock.pc = Math.round(mock.ok.filter(Boolean).length / 60 * 100); mock.qs.forEach((q, i) => { if (q.id && !mock.ok[i]) state.missed[q.id] = (state.missed[q.id] || 0) + 1; }); S().best = Math.max(S().best || 0, pc); save(); pc >= 70 ? (good(), earn('p-mock', `${pc}% on a 60-question practice test`)) : bad(); if (tab === 'mock') { draw(); panel.scrollTop = 0; } }
function results() {
  const r = mock.ok.filter(Boolean).length; add(h('p', { class: 'num' }, `${mock.pc}%`), p(`${r} of 60 right. ${mock.pc >= 70 ? 'That would pass.' : `You need 42. You were ${42 - r} short.`} ${mock.pc >= 70 && mock.pc < 85 ? 'Aim for 85 or better before you pay for the real one.' : ''}`),
    table(['Topic', 'Right'], Object.entries(AREAS).map(([k, [n]]) => { const ix = mock.qs.map((q, i) => i).filter(i => mock.qs[i].a === k); return [n, `${ix.filter(i => mock.ok[i]).length} of ${ix.length}`]; })),
    h('div', { class: 'row' }, btn('Take a new test', () => { mock = null; draw(); }, 'go'), btn('Practice what I missed', () => { area = 'weak'; go('practice'); })), h('h3', {}, 'What you missed'), mock.qs.map((q, i) => mock.ok[i] ? null : more(`${i + 1}. ${q.q}`, q.media, p('You picked: ', mock.a[i] != null ? q.opts[mock.a[i]].t : 'nothing'), mock.a[i] != null ? p(q.opts[mock.a[i]].no) : null, p(h('b', {}, 'Right answer: ' + q.opts.find(o => o.ok).t)), p(q.why), h('p', { class: 'small' }, rule(q.src)))));
}

// ---------- class plan ----------
export const COHORT = [
  ['Rules', 'Read rules 107.12 to 107.51 together, out loud. Rules are almost half of the test.', 'Practice: Rules, 60 questions', 'Fly “Inspect the tower” clean', 'Each person teaches one rule back in 60 seconds.'],
  ['Airspace and charts', 'Trace Class B, C, D, E and G on a printed chart of your area.', 'Charts: 10 right', 'Fly “Survey the hospital roof” clean', 'Pairs pick a real address and decide if approval is needed.'],
  ['Weather', 'Decode the live report from your nearest airport every morning.', 'Weather: 10 right', 'Fly “Check the canal under low clouds” clean', 'Go or no-go: the class votes, then defends it.'],
  ['Weight, power and batteries', 'Weigh a real drone with and without a payload.', 'Practice: Loading, until none are missed', 'Workshop sessions 1 to 4', 'Predict how hover time changes with load, then test it.'],
  ['Operations and crew', 'Write a one-page preflight checklist and a crew briefing.', 'Practice: Operations, 40 questions', 'Fly “Give way to a helicopter” clean', 'Run an emergency drill: lost link, flyaway, medical helicopter.'],
  ['Test week', 'Fix weak topics. Bring photo ID details and test bookings.', 'Two mock tests, 85 percent or better', 'Real hover practice with a certificated pilot', 'Book the FAA test before class ends.']
];
function cohort() {
  scenery(); add(p('A plan for a group of 8 to 15 people. Meet twice a week for 90 minutes: one night on ideas, one night hands-on. Home practice is 20 minutes a day on this site.'),
    COHORT.map((c, i) => h('div', {}, h('h3', {}, `Week ${i + 1}: ${c[0]}`), h('ul', {}, h('li', {}, h('b', {}, 'In class: '), c[1]), h('li', {}, h('b', {}, 'On this site: '), c[2]), h('li', {}, h('b', {}, 'Hands-on: '), c[3]), h('li', {}, h('b', {}, 'Group: '), c[4])))),
    h('h3', {}, 'Booking the real test'), h('ol', {}, h('li', {}, 'Make an account in the FAA’s IACRA system and get your FAA tracking number.'), h('li', {}, 'Book the Unmanned Aircraft General, Small test at an approved test center. Check the current price when you book.'), h('li', {}, 'Bring government photo ID.'), h('li', {}, 'After you pass, finish the application in IACRA. The TSA runs a security check before the certificate is issued.')),
    h('div', { class: 'note' }, h('b', {}, 'Watch the January dates'), p('No one can book or take an FAA knowledge test on January 23, 24 or 25, 2027. A new booking system opens January 26. Tests already booked will carry over.'), link(SRC.atca[0], SRC.atca[1])),
    h('p', {}, link(SRC.faa[0], SRC.faa[1])), h('div', { class: 'row' }, btn('Copy the plan', () => copy(`Hangar Five. ${CREDIT}.\n\n` + COHORT.map((c, i) => `Week ${i + 1}: ${c[0]}\n- In class: ${c[1]}\n- On the site: ${c[2]}\n- Hands-on: ${c[3]}\n- Group: ${c[4]}`).join('\n\n'))), h('a', { href: '#teach' }, 'More teaching plans')), h('p', { class: 'small' }, `Test facts checked ${CHECKED}.`));
}
/** The quiet site behind the text. It keeps going from one question to the next and never starts over. */
const scenery = () => { if (!has3d() || (F?.calm && current() === F.w)) return; flight().fair(); F.scene(); if (current() !== F.w) show(F.w); };
const RUN = { fly, chart, wx, practice, mock: mockTab, cohort };
function draw() {
  clearInterval(clock); if (F) F.on = false; hud.replaceChildren(); body = h('div', {}); const y = panel.scrollTop;
  panel.replaceChildren(h('h2', {}, 'Drone pilot test'), p('The FAA Part 107 certificate lets you fly for pay. This coach gets you ready for the test.'), h('div', { class: 'tabs', role: 'tablist' }, TABS.map(([k, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === tab), onclick: () => go(k) }, n))), body);
  RUN[tab](); panel.scrollTop = y;
}
function go(k) { tab = k; click(); draw(); panel.scrollTop = 0; }
/** #drone-test=mock opens the practice test at once. Any tab name works. */
export async function enter(o) { panel = o.panel; hud = o.hud; if (Object.hasOwn(RUN, o.data)) tab = o.data; draw(); }
export function leave() { clearInterval(clock); if (F) F.on = false; }
export const _t = { go, get q() { return lastQ; }, get f() { return F; }, get c() { return C; }, mission: m => { mission = m; go('fly'); } };
