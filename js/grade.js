/* grade.html: a lesson inside a school's course. The package from js/pack.js stands around this page and passes the score on to the grade book.
   The lesson runs in a frame on the same site, so this page may read its window.Record. Only the score and the open work of this one lesson go up. No name does. */
(function () {
'use strict';
const q = new URLSearchParams(location.hash.slice(1)), slug = /^[a-z0-9-]{1,40}$/.test(q.get('lesson') || '') ? q.get('lesson') : '', word = q.get('word') || '', to = /^https?:\/\/[^/]+$/.test(q.get('to') || '') ? q.get('to') : '*';
const frame = document.querySelector('iframe'), bar = document.getElementById('bar'), text = bar.querySelector('span'), R = window.Record, outer = window.parent !== window ? window.parent : window.opener;
const say = t => { text.textContent = t; bar.hidden = false; }; bar.querySelector('button').onclick = () => { bar.hidden = true; };
if (!slug || !word || !outer) return;   // somebody opened the page by itself. What it is stands on it
document.body.classList.add('on');

let n = 0; const open = new Map;
addEventListener('message', e => { const d = e.data; if (e.source !== outer || to !== '*' && e.origin !== to || !d || d.hangarfive !== word) return; const f = open.get(d.n); if (f) { open.delete(d.n); f(d); } });
const ask = o => new Promise((ok, no) => { const k = ++n; open.set(k, ok); outer.postMessage({ hangarfive: word, n: k, ...o }, to); setTimeout(() => { if (open.delete(k)) no(new Error('no answer')); }, 8000); });

/* Two students can share one computer. The course system keeps a mark and the open work for each student, so the work of the one before never counts for the next. */
const KEY = 'hangar-five-course-owner-' + slug, mine = { get() { try { return localStorage.getItem(KEY); } catch { return null; } }, put(v) { try { localStorage.setItem(KEY, v); } catch { } } };
let graded = false, owner = '';
function settle(had) {
 const cut = had.indexOf('\n'), mark = cut < 0 ? had : had.slice(0, cut), was = mine.get(); owner = /^[a-z0-9]{8,40}$/.test(mark) ? mark : Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('');
 if (was && was !== owner) R.wipe({ kind: 'lesson', ref: slug }); mine.put(owner);
 if (cut > 0) { const f = R.read(had.slice(cut + 1)); if (f.ok) R.load(R.save(f.tries.filter(t => t.kind === 'lesson' && t.ref === slug))); }
 if (cut > 0) keep(R); else ask({ what: 'keep', text: owner }).catch(() => { });
}
function keep(rec) { const t = rec.tries({ kind: 'lesson', ref: slug }).filter(t => !t.part).at(-1); if (!t) return; const s = owner + '\n' + rec.save([t]); if (s.length <= 4000) ask({ what: 'keep', text: s }).catch(() => { }); }
async function send(score) {
 let r = null; for (const wait of [0, 3000, 8000]) { if (wait) await new Promise(f => setTimeout(f, wait)); try { r = await ask({ what: 'score', score }); } catch { r = null; } if (r?.ok) break; }
 say(r?.ok ? r.kept > score ? `This try: ${score} percent. Your course keeps your best score, ${r.kept} percent.` : `Your score, ${score} percent, is in your course.` : `Your score is ${score} percent, but your course did not take it. Take a picture of this screen and show your teacher.`);
}
/* The lesson page has its own Record. Each time the frame opens a page, listen to the one in it. */
frame.addEventListener('load', () => {
 let rec = null; try { rec = frame.contentWindow.Record; } catch { } if (!rec?.on || !graded) return; let soon = 0;
 rec.on('end', t => { if (t.kind === 'lesson' && t.ref === slug && !t.part && !t.left && t.score !== null) send(t.score); });
 rec.on('change', () => { clearTimeout(soon); soon = setTimeout(() => keep(rec), 400); });
});
(async () => {
 let a = null; try { a = await ask({ what: 'here' }); } catch { }
 graded = a?.graded === true; if (graded) settle(typeof a.had === 'string' ? a.had : ''); else say(a?.why ? 'You opened this as a preview, so no score is sent.' : 'There is no course around this page, so no score is sent.');
 frame.src = `lessons/${slug}.html`;
})();
})();
