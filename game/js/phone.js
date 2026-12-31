/* The phone in the player's pocket. It slides up over the game, shows what this job needs, and opens the real lesson in a page of its own (lesson.html).
   While it is open the picture of the game is gone from memory. js/in-phone.js tells it which steps are done. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var UI = w.GAME_UI, h = UI.h, btn = UI.btn, L = w.GAME_LEVEL, S = w.GAME_STAGE, box, screen, bar, frame = null, job = null, finish = null, state = {};
  function shut() { if (!frame) return; try { var c = frame.contentWindow; if (c.Rig && c.Rig.current && c.Rig.current.rig) c.Rig.current.rig.close(); } catch (e) { } frame.src = 'about:blank'; frame.remove(); frame = null; box.classList.remove('lesson'); }
  function done(slug, steps) { var k = GAME_SAVE.learned(slug), seen = GAME_SAVE.run.seen; return steps.filter(function (s) { return k[s] || seen[slug + '/' + s]; }); }
  function top(title) { bar.replaceChildren(h('b', {}, h('i', { class: 'g-wing', 'aria-hidden': 'true' }), 'Hangar Five'), h('span', {}, title || UI.$('#clock').textContent)); }

  /** The first screen: the job, its steps, and two ways on. */
  function home() {
    shut(); top(); var ok = done(job.slug, job.steps), left = job.steps.length - ok.length, ready = !left, all = {};
    Object.keys(L.lessons).forEach(function (s) { all[s] = Object.keys(GAME_SAVE.learned(s)).length; });
    var open = btn(ready ? 'Look at the steps again' : ok.length ? 'Go on with the lesson' : 'Open the lesson', function () { lesson(ready ? job.steps[0] : job.steps.filter(function (s) { return ok.indexOf(s) < 0; })[0]); }, ready ? '' : 'go', ready ? { 'data-lesson': '' } : { 'data-lesson': '', 'data-next': '' });
    screen.replaceChildren(h('div', { class: 'g-home' },
      h('div', {}, h('p', { class: 'g-buzz' }, job.look ? 'Your lessons' : 'For this job'), h('h2', {}, L.lessons[job.slug]), h('p', {}, ready ? 'You have done every step for this job. Put the phone away and do it for real.' : UI.name(job.buzz || 'These are the steps for this job.')),
        h('div', { class: 'g-row' }, open, job.look ? btn('Put the phone away', away, 'go', { 'data-away': '' }) : ready ? btn('Put the phone away', away, 'go', { 'data-away': '', 'data-next': '' }) : btn('I know this. Go to the aircraft', away, '', { 'data-skip': '' }))),
      h('div', {}, h('h3', {}, ok.length + ' of ' + job.steps.length + ' steps done'), h('ol', { class: 'g-steps' }, job.steps.map(function (s) { return h('li', { class: ok.indexOf(s) >= 0 ? 'ok' : '' }, L.steps[s], ok.indexOf(s) >= 0 ? h('small', {}, 'Done') : null); })),
        job.look ? h('div', { class: 'g-row' }, Object.keys(L.lessons).map(function (s) { return btn(L.lessons[s], function () { job = { slug: s, steps: need(s), look: true }; home(); }, s === job.slug ? 'on' : ''); })) : h('p', { class: 'small' }, 'Learned so far: ' + Object.keys(L.lessons).map(function (s) { return L.lessons[s] + ' ' + all[s]; }).join(', ') + '.'))));
    UI.focus(screen.querySelector('[data-next]') || screen.querySelector('[data-away]'));
  }
  /** Every step of one lesson that this level uses. */
  function need(slug) { var l = []; L.scenes.forEach(function (s) { s.beats.forEach(function (b) { if (b.phone === slug) l = l.concat(b.steps); }); }); return l; }
  /** The real lesson. Its page is a page of its own, so its picture and its memory go away with it. */
  function lesson(step) {
    S.close(); state = {}; var q = 'l=' + job.slug + '&steps=' + job.steps.join(',') + (S.simple ? '&rigq=-1' : '');
    ['rigq', 'rush', 'old', 'no3d'].forEach(function (k) { var v = new URLSearchParams(location.search).get(k); if (v !== null) q = q.replace(k === 'rigq' ? '&rigq=-1' : '~', '') + '&' + k + (v ? '=' + v : ''); });
    box.classList.add('lesson'); var back = btn('Back', home, 'small', { 'data-home': '' }), count = h('span', { class: 'g-count', role: 'status' }, 'The lesson is opening.');
    bar.replaceChildren(h('b', {}, h('i', { class: 'g-wing', 'aria-hidden': 'true' }), 'Hangar Five'), count, back); state.count = count;
    frame = h('iframe', { title: 'Lesson: ' + L.lessons[job.slug], src: 'lesson.html?' + q + '#' + step }); screen.replaceChildren(frame); frame.focus();
  }
  /** What the lesson page says: which steps are done, and when the last one is. */
  w.GAME_PHONE = function (m) {
    if (!job || !frame) return; if (m.done) { m.done.forEach(function (s) { GAME_SAVE.run.seen[m.slug + '/' + s] = 1; }); GAME_SAVE.put(); if (state.count) state.count.textContent = m.done.length + ' of ' + m.all + ' steps done'; }
    if (m.end) setTimeout(home, 0);
  };
  function away() { shut(); box.classList.remove('up'); document.body.classList.remove('phone-up'); var f = finish; finish = null; setTimeout(function () { if (!finish) { box.hidden = true; screen.replaceChildren(); } }, 320); if (f) f(); }
  w.GAME_PHONES = {
    get up() { return !!finish; }, back: function () { if (frame) home(); },
    /** Take the phone out. Resolves when it is put away. The caller builds the picture again. */
    open: function (j) {
      box = UI.$('#phone'); screen = box.querySelector('.g-screen'); bar = box.querySelector('.g-bar'); job = j || { slug: 'tool-control', steps: need('tool-control'), look: true };
      return new Promise(function (ok) { finish = ok; box.hidden = false; document.body.classList.add('phone-up'); w.GAME_SOUND('tick'); setTimeout(function () { box.classList.add('up'); }, 20); home(); });
    }
  };
})(window);
