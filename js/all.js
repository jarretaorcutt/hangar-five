// The page with all lessons: one hologram that stays, and turns into the class you are reading about.
import { sentinel } from './sentinel.js';
const holo = sentinel(), st = document.querySelector('.hold-stage .stage'), name = document.querySelector('.hold-stage .pull span'), cards = [...document.querySelectorAll('.cred a')]; document.documentElement.classList.add('live');
let was = null, hand = 0, wait = 0; const set = a => { if (!a || a === was) return; was?.closest('.cred').classList.remove('now'); was = a; a.closest('.cred').classList.add('now'); st.dataset.h = a.dataset.lesson; name.textContent = a.querySelector('b').textContent; };
const read = () => { if (Date.now() < hand) return; const at = innerHeight * (innerWidth < 761 ? .62 : .42); let best = null, d = 1e9; for (const a of cards) { const r = a.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - at); if (q < d) { d = q; best = a; } } set(best); };
addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(read, 90); }, { passive: true });
document.addEventListener('pointerover', e => { const a = e.pointerType === 'mouse' && e.target.closest?.('.cred a'); if (a) { hand = Date.now() + 900; set(a); } });
document.addEventListener('focusin', e => { const a = e.target.closest?.('.cred a'); if (a) { hand = Date.now() + 900; set(a); } });
read(); holo.refresh();
