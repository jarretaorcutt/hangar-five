// Small DOM helpers and saved progress. No framework.
for (const k of ['append', 'replaceChildren']) { const f = Element.prototype[k]; Element.prototype[k] = function (...a) { return f.apply(this, a.flat(9).filter(x => x != null && x !== false && x !== '')); }; }
export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && typeof v !== 'string' && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(x => x != null && x !== false));
  return el;
}
/** The credit. It stands on every page, print and record. tests/release.py checks that it is there. */
export const CREDIT = 'Designed by Jarret A. Orcutt, instructional designer';
export const p = (...t) => h('p', {}, ...t);
export const btn = (text, onclick, cls = '', props = {}) => h('button', { type: 'button', class: 'btn ' + cls, onclick, ...props }, text);
export const link = (text, href) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
export const bar = (v, label) => h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': Math.round(v * 100), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label }, h('i', { style: `width:${Math.round(v * 100)}%` }));
export const more = (title, ...kids) => h('details', {}, h('summary', {}, title), ...kids);
export const table = (head, rows, cls = 'stack') => h('div', { class: 'scroll' }, h('table', { class: cls }, h('thead', {}, h('tr', {}, head.map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', { 'data-l': head[i] }, c)))))));
export const seg = (id, label, opts, value, on) => h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', id: `${id}-${v}`, 'aria-pressed': String(v === value), onclick: e => { [...e.currentTarget.parentNode.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); on(v); } }, t)));

let toastT;
export function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
export async function copy(text, done = 'Copied.') {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { const a = h('textarea', { style: 'position:fixed;opacity:0' }); a.value = text; document.body.append(a); a.select(); try { document.execCommand('copy'); toast(done); } catch { toast('Copy was blocked. Select the text and copy it by hand.'); } a.remove(); }
}

// ---------- progress, kept on this device ----------
const KEY = 'hangar-five-v1';
const blank = () => ({ skills: {}, stats: {}, missed: {}, cls: '', job: '', name: '', log: {}, real: [] });
export let state = blank();
try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
const subs = new Set();
export const onChange = f => { subs.add(f); return () => subs.delete(f); };
// A walkthrough plays with a blank copy, so it can never add badges or hours.
let kept = null; export const inDemo = () => !!kept;
export function setDemo(on) { if (on && !kept) { kept = state; state = blank(); } else if (!on && kept) { state = kept; kept = null; } subs.forEach(f => f()); }
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Practice time: whole seconds for each day and station.
export function addTime(id, s) { if (kept) return; const day = state.log[today()] ||= {}; day[id] = (day[id] || 0) + s; }
export const timeBy = () => { const o = {}; for (const d of Object.values(state.log)) for (const [k, s] of Object.entries(d)) o[k] = (o[k] || 0) + s; return o; };
export const hm = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr ${m % 60} min`; };
export function persist() { if (!kept) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } }
export function save() { if (!kept) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } subs.forEach(f => f()); }
export function earn(id, detail = '') {
  const first = !state.skills[id];
  state.skills[id] = { on: state.skills[id]?.on || today(), detail };
  save(); if (first && !kept) toast('Added to your passport.'); return first;
}
export const exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(state))));
export function importCode(c) {
  const o = JSON.parse(decodeURIComponent(escape(atob(c.trim()))));
  if (!o || typeof o !== 'object' || typeof o.skills !== 'object') throw new Error('bad code');
  const b = blank(); for (const k of Object.keys(b)) if (o[k] != null && typeof o[k] === typeof b[k] && Array.isArray(o[k]) === Array.isArray(b[k])) b[k] = o[k];
  state = b; save();
}
export function resetAll() { state = blank(); save(); }
