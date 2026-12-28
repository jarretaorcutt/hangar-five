// The review page: one new question on each step a student missed before, on the day it is due.
import { plan, DAYS } from './review.js';
import { BAYS } from './catalog.js';
const R = window.Record, main = document.getElementById('main'), lessons = Object.fromEntries(BAYS.flatMap(b => b.lessons.map(l => [l.id, l])));
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) k.startsWith('on') ? e[k] = v : v === true ? e.setAttribute(k, '') : v != null && v !== false && e.setAttribute(k, v); e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
/** The words of a lesson come from this site's own files, and a few carry bold type. */
const words = (tag, o, html) => { const e = el(tag, o); e.innerHTML = html; return e; };
const btn = (t, f, go) => el('button', { type: 'button', class: go ? 'btn go' : 'btn', onclick: f }, t), day = t => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const slug = t => String(t).toLowerCase().replace(/<[^>]+>|['’]/g, '').replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const put = (...x) => { main.replaceChildren(...x.flat().filter(Boolean), el('p', { class: 'by' }, 'Designed by Jarret A. Orcutt, instructional designer.')); scrollTo(0, 0); main.querySelector('h1,legend')?.focus(); };
const load = id => window.Extra?.[id] ? Promise.resolve() : new Promise(ok => { const s = el('script', { src: `extra/${id}.js` }); s.onload = s.onerror = ok; document.head.append(s); });
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** The question of a step, or null when that lesson has changed since. */
const question = x => { const s = window.Extra?.[x.lesson]?.stops, t = s && Object.keys(s).find(t => slug(t) === x.step), m = t && s[t].more; return m?.length ? { ...x, t, q: m[x.level % m.length || 0] } : null; };

async function start() {
  const all = R ? plan(R.tries()).filter(x => lessons[x.lesson]) : [], due = all.filter(x => x.due <= Date.now());
  const list = l => el('ul', {}, l.slice(0, 12).map(x => el('li', {}, el('a', { href: `lessons/${x.lesson}.html#${x.step}` }, lessons[x.lesson].steps.find(t => slug(t) === x.step) || x.step), `, ${lessons[x.lesson].t}`)));
  if (due.length) put(el('h1', { tabindex: -1 }, 'Review'), el('p', { class: 'lead' }, `${due.length} ${due.length === 1 ? 'step is' : 'steps are'} ready for you. You missed ${due.length === 1 ? 'it' : 'them'} before, so here is a new question on each.`), el('div', { class: 'row' }, btn('Start', () => run(due.slice(0, 15)), true)), list(due));
  else if (all.length) put(el('h1', { tabindex: -1 }, 'Nothing is due today'), el('p', { class: 'lead' }, `Your next review is ${day(all[0].due)}.`), el('p', {}, `A step you missed comes back after ${DAYS.slice(0, -1).join(', ')} and ${DAYS.at(-1)} days. You can also do these steps again now.`), list(all), el('div', { class: 'row' }, btn('Review early', () => run(all.slice(0, 15))), el('a', { class: 'btn go', href: 'lessons.html' }, 'All lessons')));
  else put(el('h1', { tabindex: -1 }, 'Review'), el('p', { class: 'lead' }, 'Nothing to review yet. When you miss a step in a lesson, a new question on it comes back here days later.'), el('div', { class: 'row' }, el('a', { class: 'btn go', href: 'lessons.html' }, 'All lessons')));
}
async function run(list) {
  await Promise.all([...new Set(list.map(x => x.lesson))].map(load)); list = mix(list.map(question).filter(Boolean)); if (!list.length) { location.href = 'lessons.html'; return; }
  let at = 0, right = 0; const rec = R.begin({ kind: 'review', ref: 'review', title: 'Review', of: list.length });
  const show = () => {
    const x = list[at], q = x.q, order = mix(q.a.map((_, i) => i)), slot = el('div'), field = el('fieldset', {}, words('legend', { tabindex: -1 }, q.q)); let pick;
    const check = btn('Check', () => { const ok = pick === q.c; right += ok; rec.answer({ id: x.id, skill: x.skill, ok, tries: 1, pick });
      field.querySelectorAll('label').forEach((l, j) => { l.classList.toggle('right', order[j] === q.c); l.classList.toggle('wrong', order[j] === pick && !ok); l.querySelector('input').disabled = true; });
      const next = btn(at + 1 < list.length ? 'Next' : 'Finish', () => { at++; at < list.length ? show() : over(); }, true);
      slot.replaceChildren(el('div', { class: 'tell', role: 'status' }, ok ? words('p', {}, '<b>Right.</b> ' + q.why) : [words('p', {}, '<b>Not this one.</b> ' + q.not[pick]), words('p', {}, '<b>The answer:</b> ' + q.a[q.c].replace(/\.?$/, '. ') + q.why)], el('p', {}, el('a', { href: `lessons/${x.lesson}.html#${x.step}` }, 'Do this step again in 3D'))), el('div', { class: 'row' }, next)); next.focus({ preventScroll: true }); slot.scrollIntoView({ block: 'nearest' }); }, true); check.disabled = true;
    field.append(...order.map(i => el('label', { class: 'opt' }, el('input', { type: 'radio', name: 'q', onchange: () => { pick = i; check.disabled = false; } }), words('span', {}, q.a[i])))); slot.append(el('div', { class: 'row' }, check));
    put(el('div', { class: 'qtop' }, el('b', {}, `Review ${at + 1} of ${list.length}`), el('span', {}, lessons[x.lesson].t)), field, slot);
  };
  const over = () => { rec.end(); put(el('h1', { tabindex: -1 }, `${right} of ${list.length} right`), el('p', { class: 'lead' }, 'What you got right comes back later. What you missed comes back tomorrow.'), el('div', { class: 'row' }, el('a', { class: 'btn go', href: 'lessons.html' }, 'All lessons'))); };
  show();
}
start();
