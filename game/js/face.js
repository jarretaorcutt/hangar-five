/* The picture on the badge. A plain drawing with no beard, no make-up and no question about it: any look goes with any name. */
(function (w) {
  'use strict';
  var HAIR = {
    short: ['<path d="M62 92c-6-40 14-60 38-60s46 18 38 60c-4-18-12-28-18-32-16 6-38 6-48 2-6 6-8 16-10 30z"/>', ''],
    bob: ['<path d="M60 88c-6-38 16-58 40-58s46 20 40 58c-6-14-12-22-18-28-14 6-36 8-46 2-8 6-12 14-16 26z"/>', '<path d="M56 84c0-40 20-56 44-56s44 16 44 56l4 48c-12 8-20 6-24 0V84H76v48c-6 6-14 8-24 0z"/>'],
    curly: ['<g><circle cx="68" cy="66" r="15"/><circle cx="80" cy="48" r="17"/><circle cx="101" cy="42" r="18"/><circle cx="121" cy="49" r="17"/><circle cx="133" cy="67" r="15"/></g>', ''],
    tail: ['<path d="M62 90c-6-40 14-60 38-60s46 20 38 60c-4-20-14-32-38-34-24 2-34 14-38 34z"/>', '<path d="M128 44c26 4 30 40 20 84-8 4-14 2-18-2 6-28 6-56-12-70z"/>'],
    bun: ['<circle cx="100" cy="22" r="15"/><path d="M62 90c-6-40 14-58 38-58s46 18 38 58c-4-20-14-32-38-34-24 2-34 14-38 34z"/>', ''],
    bald: ['', '']
  };
  w.GAME_FACE = function (look, SKIN, CUT, SUIT) {
    var skin = SKIN[look.skin], c = HAIR[CUT[look.cut][0]], suit = SUIT[look.color], hair = '#2a2422', e = document.createElement('div'); e.className = 'g-portrait';
    e.innerHTML = '<svg viewBox="0 0 200 220" aria-hidden="true"><rect width="200" height="220" fill="#0f161c"/><path d="M0 0h200v70L0 170z" fill="#8fd3ff" opacity=".1"/><g fill="' + hair + '">' + c[1] + '</g><path d="M84 126h32v34H84z" fill="' + skin + '"/><path d="M84 132c8 10 24 10 32 0v12c-10 8-22 8-32 0z" opacity=".18"/><path d="M22 220c0-46 30-58 60-64l18 16 18-16c30 6 60 18 60 64z" fill="' + suit + '"/><path d="M82 156l18 20-14 16-16-32zM118 156l-18 20 14 16 16-32z" fill="#0b1015" opacity=".35"/><path d="M99 176h3v44h-3z" fill="#0b1015" opacity=".4"/><ellipse cx="63" cy="98" rx="6" ry="10" fill="' + skin + '"/><ellipse cx="137" cy="98" rx="6" ry="10" fill="' + skin + '"/><path d="M64 86c0-34 16-48 36-48s36 14 36 48c0 32-16 56-36 56S64 118 64 86z" fill="' + skin + '"/><g fill="#14181b"><ellipse cx="86" cy="93" rx="4" ry="4.6"/><ellipse cx="114" cy="93" rx="4" ry="4.6"/></g><g fill="none" stroke="#14181b" stroke-width="3.4" stroke-linecap="round"><path d="M78 81c5-3 11-3 15-1M107 80c5-2 11-2 15 1" opacity=".75"/><path d="M89 121c7 5 15 5 22 0"/><path d="M100 97c-2 6-3 9 1 11" stroke-width="2.4" opacity=".4"/></g><g fill="' + hair + '">' + c[0] + '</g></svg>';
    return e;
  };
})(window);
