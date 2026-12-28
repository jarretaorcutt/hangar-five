// What comes back, and when. A step missed in a lesson returns after 1 day, then 3, 7 and 21, as long as the answer is right.
export const DAYS = [1, 3, 7, 21], DAY = 864e5;
/** Every step that was missed: {id:'harness/one-bad-strand', lesson, step, skill, level, at, due}. Works on Record.tries(). */
export function plan(tries) {
  const m = {};
  for (const t of [...tries].sort((a, b) => a.n - b.n)) {
    if (t.kind !== 'lesson' && t.kind !== 'review') continue;
    for (const i of t.items || []) {
      const [lesson, step, extra] = String(i.id).split('/'), id = lesson + '/' + step, at = t.end || t.start || 0; if (!step || extra) continue;
      if (t.kind === 'review') { if (m[id]) { m[id].level = i.ok ? m[id].level + 1 : 0; m[id].at = at; } }
      else if (!i.ok) m[id] = { id, lesson, step, skill: i.skill, level: 0, at };
    }
  }
  return Object.values(m).filter(x => x.level < DAYS.length).map(x => ({ ...x, due: x.at + DAYS[x.level] * DAY })).sort((a, b) => a.due - b.due);
}
