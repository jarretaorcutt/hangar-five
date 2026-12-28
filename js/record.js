// The training record a student can hand to an employer. All of it travels inside the link. Nothing is stored anywhere.
import { h, p, btn, link, table, state, timeBy, hm, copy, today, CREDIT } from './ui.js';
import { SKILLS, STATIONS, JOBS } from './data.js';
import { LESSONS, finished } from './lessons-done.js';
export const onWeb = () => !window.claude && /^https?:$/.test(location.protocol);
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }, isDay = s => /^20\d\d-[01]\d-[0-3]\d$/.test(s), str = (s, n) => String(s ?? '').slice(0, n);
export function pack() { const t = timeBy(); return { v: 1, n: state.name.trim(), g: state.job, on: today(), s: Object.fromEntries(Object.entries(state.skills).filter(([k]) => SKILLS[k]).map(([k, x]) => [k, x.on])), t: Object.fromEntries(Object.entries(t).map(([k, s]) => [k, Math.round(s / 60)])), r: state.real, l: finished() }; }
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
export const shareLink = () => location.href.split('#')[0] + '#record=' + enc(pack());
// A link can be edited by anyone, so check every field before showing it.
function clean(o) {
  if (!o || typeof o !== 'object') throw new Error('bad record'); const num = x => Math.max(0, Math.min(100000, +x || 0));
  return { l: Object.fromEntries(Object.entries(o.l && typeof o.l === 'object' ? o.l : {}).filter(([k, x]) => Object.hasOwn(LESSONS, k) && Array.isArray(x)).map(([k, x]) => { const of = Math.min(40, Math.round(num(x[1]))); return [k, [Math.min(of, Math.round(num(x[0]))), of]]; })), n: str(o.n, 80), g: Object.hasOwn(JOBS, o.g) ? o.g : '', on: isDay(o.on) ? o.on : '', s: Object.fromEntries(Object.entries(o.s || {}).filter(([k, d]) => Object.hasOwn(SKILLS, k) && isDay(d))), t: Object.fromEntries(STATIONS.map(s => [s.id, num(o.t?.[s.id])])), r: (Array.isArray(o.r) ? o.r : []).slice(0, 200).filter(x => x && isDay(x.d)).map(x => ({ d: x.d, a: str(x.a, 60), w: str(x.w, 200), h: Math.min(24, num(x.h)), c: str(x.c, 100) })) };
}
export const asText = (o = clean(pack())) => [`TRAINING RECORD: ${o.n || 'Name not given'}`, o.g ? `Goal: ${JOBS[o.g].n}` : '', '', `Simulator practice: ${hm(Object.values(o.t).reduce((a, b) => a + b, 0) * 60)}`, ...STATIONS.filter(s => o.t[s.id]).map(s => `- ${s.n}: ${hm(o.t[s.id] * 60)}`), '', `Hands-on practice: ${+o.r.reduce((a, x) => a + x.h, 0).toFixed(2)} hours`, ...o.r.map(x => `- ${x.d}: ${x.w} (${x.a}), ${x.h} hours${x.c ? `. Can confirm: ${x.c}` : ''}`), '', ...(Object.keys(o.l).length ? ['3D lessons finished', ...Object.entries(o.l).map(([k, [a, b]]) => `- ${LESSONS[k].t}: ${a} of ${b} steps right the first time`), ''] : []), 'Skills practiced', ...Object.entries(o.s).map(([k, d]) => `- ${SKILLS[k].r}, ${d}`), '', 'This record was kept by the student. It is not a license or a certificate.', CREDIT + '.'].join('\n');
export function view(o, own) {
  const sim = Object.values(o.t).reduce((a, b) => a + b, 0) * 60, real = +o.r.reduce((a, x) => a + x.h, 0).toFixed(2), sk = Object.entries(o.s);
  return h('div', { class: 'rec' }, h('p', { class: 'small', style: 'margin-top:0' }, 'Training record' + (o.on ? `, ${day(o.on)}` : '')), h('h1', {}, o.n || 'Name not given'), o.g ? h('p', { style: 'font-size:19px' }, `Working toward: ${JOBS[o.g].n}`) : null,
    h('div', { class: 'facts' }, h('div', {}, h('b', {}, hm(sim)), h('span', {}, 'practicing in the simulator')), h('div', {}, h('b', {}, `${real} hr`), h('span', {}, 'hands-on, logged by the student')), h('div', {}, h('b', {}, String(sk.filter(([k]) => k !== 'path').length)), h('span', {}, `skill${sk.filter(([k]) => k !== 'path').length === 1 ? '' : 's'} finished in the simulator`))),
    h('h3', {}, 'Skills practiced'), sk.length ? h('div', { class: 'cols' }, STATIONS.map(s => { const got = s.skills.filter(k => o.s[k]); return got.length ? h('section', {}, h('h4', {}, s.n), h('ul', {}, got.map(k => h('li', {}, SKILLS[k].r, h('span', { class: 'small' }, ` ${day(o.s[k])}`)))), o.t[s.id] ? h('p', { class: 'small' }, `${hm(o.t[s.id] * 60)} of practice`) : null) : null; })) : p('None yet.'),
    Object.keys(o.l).length ? [h('h3', {}, '3D lessons finished'), h('ul', {}, Object.entries(o.l).map(([k, [a, b]]) => h('li', {}, h('b', {}, LESSONS[k].t), `. ${LESSONS[k].goal} `, h('span', { class: 'small' }, `${a} of ${b} steps right the first time.`))))] : null,
    h('h3', {}, 'Hands-on hours'), o.r.length ? table(['Date', 'What', 'Area', 'Hours', 'Can confirm it'], o.r.map(x => [day(x.d), x.w, x.a, String(x.h), x.c || 'No one listed'])) : p('None logged yet.'),
    h('h3', {}, 'For the person hiring'), h('ul', {}, h('li', {}, 'The student kept this record, and no one has verified it. It is not a license or a certificate.'), h('li', {}, 'The simulator counts time only while a person is active. Hands-on hours are typed in by the student.'), h('li', {}, 'The best check is a short one: ask them to read a print, measure a part or fix a joint in front of you.')),
    h('p', { class: 'small' }, 'Made with Hangar Five. ' + CREDIT + '. ', h('a', { href: '#about' }, 'What it is and why it exists')));
}
export const mine = () => view(clean(pack()), true);
export async function enter({ panel, data }) {
  let o = null, own = !data; try { o = clean(data ? dec(data) : pack()); } catch { }
  if (!o) { panel.replaceChildren(h('h2', {}, 'This record link is not complete'), p('Ask the student to copy the link again and send the whole thing.')); return; }
  panel.replaceChildren(h('div', { class: 'row noprint', style: 'margin-top:0' }, own ? h('a', { href: '#passport' }, 'Back to my passport') : null, onWeb() ? btn('Print or save as PDF', () => print()) : null, btn('Copy as text', () => copy(asText(o)))), view(o, own));
}
