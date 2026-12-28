// What this browser knows about the 3D lessons: which are finished, the skills they gave, and what comes back for review.
import { BAYS } from './catalog.js';
import { plan } from './review.js';
export const LESSONS = Object.fromEntries(BAYS.flatMap(b => b.lessons.map(l => [l.id, { ...l, bay: b.n }])));
export const SKILL = Object.fromEntries(Object.values(LESSONS).flatMap(l => Object.entries(l.skills)));
const note = () => { try { return JSON.parse(localStorage.getItem('hangar-five-play-1')) || {}; } catch { return {}; } };
/** {slug: [right the first time, of]} for every finished lesson. */
export const finished = () => Object.fromEntries(Object.entries(note()).filter(([k, x]) => Object.hasOwn(LESSONS, k) && x?.done).map(([k, x]) => [k, [+x.first || 0, +x.of || LESSONS[k].tasks]]));
export const skillsNow = () => window.Record ? Object.fromEntries(Object.entries(window.Record.skills()).filter(([k]) => Object.hasOwn(SKILL, k))) : {};
export const due = () => window.Record ? plan(window.Record.tries()).filter(x => Object.hasOwn(LESSONS, x.lesson) && x.due <= Date.now()).length : 0;
