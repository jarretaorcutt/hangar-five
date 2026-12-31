/* Plays level one, beat after beat, from js/words.js. The place in the story is saved at the start of every beat, so a reload comes back to it.
   window.GAME is for tests/game.py. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var UI = w.GAME_UI, h = UI.h, btn = UI.btn, $ = UI.$, L = w.GAME_LEVEL, S = w.GAME_STAGE, G = w.GAME_SAVE, beats = [], run = 0, walking = false, SKIN = ['#f1cfb5', '#dba982', '#b97f56', '#8a5636', '#5b3824'], CUT = [['short', 'Short'], ['bob', 'Bob'], ['curly', 'Curly'], ['tail', 'Tail'], ['bun', 'Bun'], ['bald', 'None']], SUIT = ['#3f5f78', '#dfe5e8', '#4a5560', '#5c7f8f'];
  L.scenes.forEach(function (s) { s.beats.forEach(function (b) { beats.push(Object.assign({ scene: s }, b)); }); });
  var R = function () { return G.run; }, STOP = {};
  function late() { R().wrong++; R().clock += L.late; clock(); G.put(); }
  function clock() { UI.clock(L.start - 5 + R().clock); }
  /** Where the player and Marlow are when beat i begins. */
  function placeAt(i) { var at = 'door', lead = 'meet'; for (var j = 0; j <= i; j++) { var b = beats[j]; if (b.on && b.on !== R().way) continue; if (b.lead) lead = b.lead; if (b.at) at = b.at; if (b.walk && j < i) at = b.walk; } return { at: at, lead: lead }; }

  /* ---------- the kinds of beats ---------- */
  var DO = {
    say: function (b, i) {
      var p = placeAt(i), lines = b.say.filter(function (l) { return !l[2] || l[2] === R().way; }), talk = lines.some(function (l) { return l[0] === 'lead'; });
      return show(function () { if (talk || S.mode !== 'work') hangar(p, []); }, !(S.mode === 'walk' || S.mode === 'work' && !talk)).then(function () { return lines.reduce(function (q, l) { return q.then(function () { if (l[0] === 'lead' && S.mode === 'walk') S.face(S.hangar.lead(p.lead)); return UI.say(l[0], l[1], L); }); }, Promise.resolve()); });
    },
    badge: function (b, i) { return show(function () { hangar(placeAt(i), []); }, S.mode !== 'walk').then(function () { return badge(b); }); },
    walk: function (b, i) {
      var p = placeAt(i); return show(function () { hangar(p, [{ id: 'goal', spot: b.walk, name: b.goal, verb: b.verb, use: function () { here && here(); } }]); S.hangar.goal(b.walk); var to = S.hangar.spots[b.walk].stand; S.face([to[0], 4.6, to[1]]); }, S.mode !== 'walk').then(function () {
        return new Promise(function (ok) { here = function () { here = null; setTimeout(ok, 350); }; go(b.goal, function () { S.walk.use('goal'); }, 'Take me there'); });
      }).then(function () { walking = false; S.hangar.goal(null); S.at = b.walk; });
    },
    sheet: function (b, i) { return show(function () { if (S.mode !== 'walk') hangar(placeAt(i), []); }, S.mode !== 'walk').then(function () { return new Promise(function (ok) { UI.paper([h('p', { class: 'g-tag' }, b.plane), h('h2', {}, b.title), h('ol', {}, b.rows.map(function (t) { return h('li', {}, t); })), btn(b.go, function () { ok(); }, 'go', { 'data-next': '' })]); }); }); },
    phone: function (b) { return GAME_PHONES.open({ slug: b.phone, steps: b.steps, buzz: b.buzz }).then(function () { return S.rig ? 0 : S.open(); }); },
    do: function (b) { return show(function () { S.workMode(b.gear, b.scene, b.view); }, true).then(function () { return GAME_WORK(S, b, late); }); },
    ask: function (b, i) { return show(function () { if (S.mode !== 'work') hangar(placeAt(i), []); }, !S.mode).then(function () { return new Promise(function (ok) { UI.ask(b.who || 'me', b.ask, L, b.a.map(function (t) { return { t: t }; }), function (k, no) { if (k === b.c) { w.GAME_SOUND('good'); ok(); } else { w.GAME_SOUND('bad'); no(b.why[k]); late(); } }); }); }); },
    turn: function (b, i) { return show(function () { hangar(placeAt(i), []); S.face(S.hangar.lead(placeAt(i).lead)); }, S.mode !== 'walk').then(function () { return new Promise(function (ok) { UI.ask(b.who, b.ask, L, b.options, function (k) { R().way = b.options[k].set; G.put(); ok(); }); }); }); },
    hunt: function (b, i) { return hunt(b, i); },
    entry: function (b, i) { return show(function () { hangar(placeAt(i), []); }, S.mode !== 'walk').then(function () { return entry(b); }); },
    sign: function (b, i) { return show(function () { hangar(placeAt(i), []); }, S.mode !== 'walk').then(function () { return sign(b); }); },
    pay: function (b, i) { return show(function () { hangar(placeAt(i), []); }, S.mode !== 'walk').then(function () { return pay(b); }); }
  };
  var here = null;
  /** The line at the top, with a button that does the walking. */
  function go(t, f, label) { walking = true; UI.goal(t, btn(label, function () { f(); S.walk.focus(); }, 'go', { 'data-walk': '' })); S.walk.pause(false); S.walk.focus(); }
  function hangar(p, things) { S.walkMode(p.at, p.lead, things); S.walk.pause(true); if (!things.length) S.hangar.goal(null); walking = false; var r = S.rig; r.pad({ left: 0, right: 0, top: 0, bottom: 0 }); }
  /** Change the picture. big: go dark for a moment. */
  function show(f, big) { var me = run; return S.open().then(function () { return big ? UI.dip(function () { UI.clear(); f(); return wait(60); }) : (UI.clear(), f()); }).then(function () { if (me !== run) throw STOP; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- the badge ---------- */
  function badge(b) {
    return new Promise(function (ok) {
      var r = R(), pic = h('div', { class: 'g-badge', 'aria-hidden': 'true' }), name = h('input', { type: 'text', maxlength: 14, value: r.name, placeholder: L.names[1], autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Your name on the badge' });
      name.addEventListener('input', function () { r.name = name.value.replace(/[<>{}]/g, '').trim(); draw(); });
      function choice(title, list, key, paint) { return h('div', { class: 'g-pick', role: 'group', 'aria-label': title }, h('h3', {}, title), h('div', { class: 'g-row' }, list.map(function (v, i) { var q = btn(paint ? '' : v[1], function () { r.look[key] = i; [].forEach.call(q.parentNode.children, function (c, j) { c.setAttribute('aria-pressed', String(j === i)); }); draw(); }, paint ? 'dot' : 'small', { 'aria-pressed': String(r.look[key] === i), 'aria-label': paint ? title + ' ' + (i + 1) : null }); if (paint) q.style.background = v; return q; }))); }
      function draw() { pic.replaceChildren(w.GAME_FACE(r.look, SKIN, CUT, SUIT), h('b', {}, r.name || L.names[1]), h('span', {}, 'New hire'), h('small', {}, 'Hangar Five')); }
      draw(); UI.paper([h('div', { class: 'g-two' }, pic, h('div', {}, h('h2', {}, b.title), h('p', {}, b.ask), h('div', { class: 'g-pick' }, h('h3', {}, 'Name'), name, h('div', { class: 'g-row' }, L.names.map(function (n) { return btn(n, function () { r.name = name.value = n; draw(); }, 'small', { 'data-name': n }); }))),
        choice('Skin', SKIN, 'skin', true), choice('Hair', CUT, 'cut'), choice('Coverall', SUIT, 'color', true), btn('Clip it on', function () { if (!r.name) r.name = L.names[1]; G.put(); ok(); }, 'go', { 'data-next': '' })))]);
    });
  }

  /* ---------- find the fault ---------- */
  function hunt(b, i) {
    var r = R(), p = placeAt(i), seen = r.done.hunt || (r.done.hunt = {});
    function round() {
      return show(function () {
        hangar(p, b.spots.filter(function (s) { return !seen[s.id]; }).map(function (s) { return { id: s.id, spot: s.at, name: s.name, verb: 'Look at: ' + s.name.replace(/^The /, 'the '), use: function () { here && here(s); } }; })); S.hangar.goal(null);
      }, S.mode !== 'walk').then(function () {
        return new Promise(function (ok) {
          here = function (s) { here = null; setTimeout(function () { ok(s); }, 350); };
          walking = true; S.walk.pause(false); var left = b.spots.filter(function (s) { return !seen[s.id]; });
          UI.goal(b.goal, h('div', { class: 'g-row' }, left.map(function (s) { return btn(s.name, function () { S.walk.use(s.id); S.walk.focus(); }, 'small', { 'data-spot': s.id }); }))); S.walk.focus();
        });
      }).then(function (s) { walking = false; p.at = s.at; return look(s).then(function (found) { return found ? 0 : round(); }); });
    }
    function look(s) {
      return show(function () { S.workMode(s.gear, s.scene, s.view); if (s.id === 'pin') { S.H.setNut(.6); S.H.nut.rotation.y = -.6 * S.H.TURN * 2 * Math.PI; } }, true).then(function () {
        return new Promise(function (ok) {
          var C = UI.card({ title: s.name, text: s.see, ask: 'What do you think?' });
          var say = function (bad) {
            if (bad !== s.bad) { C.wrong(s.wrong); late(); return; }
            seen[s.id] = 1; G.put(); if (!s.bad) return C.good(s.why).then(function () { ok(false); });
            w.GAME_SOUND('good'); var P = s.pick; C.body.parentNode.querySelector('.g-ask').textContent = P.ask; C.wrong(''); C.body.parentNode.querySelector('.g-note').hidden = true;
            GAME_PICK(S, P, C, late).then(function () { return S.rig.fly({ at: [1.75, 2.4, .35], yaw: -8, pitch: 38, dist: 4.4 }); }).then(function () { return C.good(b.good); }).then(function () { ok(true); });
          };
          C.body.append(h('div', { class: 'g-row' }, btn(b.no, function () { say(false); }, '', { 'data-fine': '' }), btn(b.yes, function () { say(true); }, '', { 'data-bad': '' })), btn(b.left, function () { ok(false); }, 'small', { 'data-leave': '' })); UI.focus(C.body.querySelector('button'));
        });
      });
    }
    return round();
  }

  /* ---------- the paper ---------- */
  function entry(b) {
    return new Promise(function (ok) {
      var n = 0, lines = b.rows.map(function (q) { return h('li', {}, h('b', {}, q.label), h('span', {}, '')); }), ask = h('div', {});
      function next() {
        if (n >= b.rows.length) { ask.replaceChildren(h('p', { class: 'g-note ok', role: 'status' }, b.good), btn('Next', function () { ok(); }, 'go', { 'data-next': '' })); w.GAME_SOUND('good'); return UI.focus(ask.querySelector('button')); }
        var q = b.rows[n], note = h('p', { class: 'g-note no', role: 'status', hidden: true }); lines.forEach(function (l, j) { l.classList.toggle('now', j === n); });
        ask.replaceChildren(h('p', { class: 'g-ask' }, q.label + ': ' + b.ask), h('div', { class: 'g-opts' }, q.a.map(function (t, k) { return btn(t, function (e) { if (k === q.c) { lines[n].lastChild.textContent = t; n++; next(); } else { note.hidden = false; note.textContent = q.why[k]; e.target.classList.add('no'); w.GAME_SOUND('bad'); late(); } }, 'opt', { 'data-opt': k }); })), note); UI.focus(ask.querySelector('button'));
      }
      UI.paper([h('h2', {}, b.title), h('ul', { class: 'g-lines' }, lines), h('p', { class: 'g-by' }, b.by + ': ', h('i', {}, R().name || 'New hire')), ask]); next();
    });
  }
  function sign(b) {
    return new Promise(function (ok) {
      var line = h('p', { class: 'g-by' }, 'Checked and signed: ', h('i', {}, '')), go = btn(b.button, function () {
        go.disabled = true; var l = [].slice.call(list.children), k = 0; (function tick() { if (k < l.length) { l[k++].classList.add('ok'); w.GAME_SOUND('tick'); return setTimeout(tick, 420); } line.lastChild.textContent = b.signed; line.classList.add('signed'); w.GAME_SOUND('good'); var n = btn('Next', function () { ok(); }, 'go', { 'data-next': '' }); go.replaceWith(n); UI.focus(n); })();
      }, 'go', { 'data-go': '' }), list = h('ul', { class: 'g-checks' }, b.rows.map(function (t) { return h('li', {}, t); }));
      UI.paper([h('h2', {}, b.title), h('p', {}, 'Marlow takes a flashlight and goes over your work, point by point.'), list, h('p', { class: 'g-by' }, 'Work done by: ', h('i', {}, R().name || 'New hire')), line, go]);
    });
  }
  function pay(b) {
    return new Promise(function () {
      var r = R(), rows = b.rows.concat(r.way === 'honest' ? [b.honest] : []), sum = rows.reduce(function (a, q) { return a + q[1]; }, 0); r.done.level = true; G.put(); w.GAME_SOUND('good');
      UI.paper([h('div', { class: 'g-two wide' }, h('div', {}, h('p', { class: 'g-tag' }, r.name + ', day one'), h('h2', {}, b.title), h('table', { class: 'g-pay' }, h('tbody', {}, rows.map(function (q) { return h('tr', {}, h('td', {}, q[0]), h('td', {}, String(q[1]))); }), h('tr', { class: 'sum' }, h('td', {}, 'Total'), h('td', {}, sum + ' ' + b.unit)))), h('p', { class: 'small' }, b.small + ' Wrong guesses today: ' + r.wrong + '. Each one cost ' + L.late + ' minutes and taught you something.'), h('blockquote', {}, UI.name(b.respect[r.way || 'honest']), h('small', {}, 'Marlow'))),
        h('div', {}, h('h3', {}, b.learned), h('ul', { class: 'g-checks' }, b.skills.map(function (q) { return h('li', { class: 'ok' }, q[1], h('small', {}, 'Lesson: ' + L.lessons[q[0]])); })), h('p', { class: 'small' }, L.practice),
          h('div', { class: 'g-hook' }, h('h3', {}, b.next.title), h('p', {}, b.next.t), h('p', { class: 'g-think' }, b.next.me), h('p', { class: 'small' }, b.next.end)),
          h('div', { class: 'g-row' }, btn('Play day one again', function () { G.restart(); location.reload(); }, 'go', { 'data-next': '', 'data-again': '' }), btn('To the title', function () { title(); }, ''))))]);
    });
  }

  /* ---------- the runner ---------- */
  function play(i) {
    var me = ++run; here = null; walking = false; if (GAME_PHONES.up) return; S.clean(); $('#title').hidden = true; $('#hud').hidden = false; document.body.classList.add('playing');
    while (i < beats.length && beats[i].on && beats[i].on !== R().way) i++;
    if (i >= beats.length) return; var b = beats[i]; R().at = i; G.put(); clock(); $('#scene-name').textContent = b.scene.title; GAME.beat = b; GAME.at = i;
    var kind = Object.keys(DO).filter(function (k) { return b[k] !== undefined && b[k] !== false && (k !== 'ask' || Array.isArray(b.a)) && (k !== 'turn' || b.turn === true); }), k = kind.indexOf('do') >= 0 ? 'do' : kind.indexOf('hunt') >= 0 ? 'hunt' : kind.indexOf('badge') >= 0 ? 'badge' : kind.indexOf('entry') >= 0 ? 'entry' : kind.indexOf('turn') >= 0 ? 'turn' : kind[0];
    DO[k](b, i).then(function () { if (me !== run) return; R().clock += 2 * (b.min || 0); R().at = i + 1; G.put(); play(i + 1); }).catch(function (e) { if (e === STOP) return; if (e && e.message === 'no3d') return no3d(); console.error(e); UI.toast('Something went wrong. Press Menu and then Start this part again.'); });
  }
  /** The phone from the button at the top. The game stands still and comes back to the same spot. */
  function pocket() { if (GAME_PHONES.up) return; var i = GAME.at, spot; run++; if (S.mode === 'walk' && S.walk) spot = { x: S.walk.body.x, z: S.walk.body.z, yaw: S.walk.body.yaw, pitch: S.walk.body.pitch }; S.clean(); UI.clear(); GAME_PHONES.open().then(function () { if (spot && !S.spot) S.spot = spot; play(i); }); }

  /* ---------- title, menu, no 3D ---------- */
  function title() {
    run++; UI.clear(); if (S.rig) S.close(); $('#hud').hidden = true; document.body.classList.remove('playing'); var t = $('#title'), on = G.begun, done = R().done.level; t.hidden = false;
    fill($('#start'), [on && !done ? btn('Go on', function () { start(R().at); }, 'go g-large', { 'data-next': '', 'data-goon': '' }) : btn(done ? 'Play it again' : 'Start day one', function () { if (done) G.restart(); start(0); }, 'go g-large', { 'data-next': '', 'data-start': '' }), on && !done ? btn('Start from the beginning', function () { G.restart(); start(0); }, 'g-large') : null, btn('Settings', menu, 'g-large')]); UI.focus($('#start').querySelector('button'));
  }
  function fill(e, kids) { e.replaceChildren.apply(e, kids.filter(Boolean)); }
  function start(i) { play(i); }
  function menu() {
    var m = $('#options'), open = m.hidden; if (!open) { m.hidden = true; m.replaceChildren(); return; } var s = G.set, back = document.activeElement;
    function tog(t, note, list, key, f) { return h('div', { class: 'g-pick', role: 'group', 'aria-label': t }, h('h3', {}, t), note ? h('p', { class: 'small' }, note) : null, h('div', { class: 'g-row' }, list.map(function (o) { return btn(o[1], function (e) { s[key] = o[0]; G.put(); [].forEach.call(e.target.parentNode.children, function (c) { c.setAttribute('aria-pressed', String(c === e.target)); }); if (f) f(); }, 'small', { 'aria-pressed': String(s[key] === o[0]), 'data-set': key + '-' + o[0] }); }))); }
    function close() { m.hidden = true; m.replaceChildren(); if (back && back.isConnected) UI.focus(back); }
    var erase = btn('Erase my progress', function () { if (!erase.sure) { erase.sure = true; erase.textContent = 'Press again to erase everything'; return; } run++; G.erase(); location.reload(); }, 'warn', { 'data-erase': '' });
    m.replaceChildren(h('div', { class: 'g-sheet' }, h('h2', {}, 'Menu'), h('div', { class: 'g-row' }, btn('Close', close, 'go', { 'data-next': '', 'data-close': '' }), document.body.classList.contains('playing') ? btn('Start this part again', function () { close(); S.clean(); var i = GAME.at; run++; S.close(); play(i); }, '') : null, document.body.classList.contains('playing') ? btn('To the title', function () { close(); title(); }, '') : null),
      tog('Picture', 'Simple is made for weak tablets. Auto picks for you: ' + (S.weak() ? 'simple' : 'full') + ' on this device.', [['auto', 'Auto'], ['on', 'Simple'], ['off', 'Full']], 'simple', function () { if (S.rig) { var i = GAME.at; run++; S.close(); if (document.body.classList.contains('playing')) play(i); } }),
      tog('Sound', 'You can read everything. The sound is extra.', [['on', 'On'], ['off', 'Off']], 'sound', sound), tog('Letters', '', [[false, 'Normal'], [true, 'Big']], 'big', letters),
      h('h3', {}, 'How to play'), h('ul', {}, ['Touch: your left thumb walks, your right thumb looks. Tap a spot to go there.', 'Mouse and keys: W A S D walks. Drag to look. E uses what is in front of you.', 'Controller: left stick walks, right stick looks, A uses, Y takes you there.', 'Every task has a button or a slider too. You never have to drag.'].map(function (t) { return h('li', {}, t); })),
      h('h3', {}, 'Your progress'), h('p', { class: 'small' }, 'It stays on this device. Nothing is sent anywhere. Erase takes away this game and your steps in its three lessons.'), erase, h('p', { class: 'small' }, L.credit + '. ' + L.practice), h('p', { class: 'small' }, h('a', { href: 'for-reviewers.html' }, 'For reviewers: all words, pictures and choices on one page'))));
    m.hidden = false; UI.focus(m.querySelector('[data-next]'));
  }
  function letters() { document.documentElement.classList.toggle('g-letters', !!G.set.big); }
  function sound() { if (!w.FrostSound) return; var on = G.set.sound === 'on'; try { FrostSound.setMuted(!on); FrostSound.ambient(on && document.body.classList.contains('playing') ? 'shop' : null); } catch (e) { } }
  /** No WebGL2: say so in plain words, and open the written lessons. */
  function no3d() {
    run++; UI.clear(); $('#hud').hidden = true; $('#title').hidden = true; var box = $('#no3d'); box.hidden = false; var page = h('div', { class: 'g-read' });
    box.replaceChildren(h('div', { class: 'g-sheet' }, h('h2', {}, 'This device cannot show the 3D picture'), h('p', {}, 'The game needs a part of the browser called WebGL2, and this browser does not have it. A newer browser on this device can fix that.'), h('p', {}, 'You can still learn the same work. Here are the three lessons of level one as text.'), h('div', { class: 'g-row' }, Object.keys(L.lessons).map(function (s) { return btn(L.lessons[s], function () { page.replaceChildren(h('iframe', { title: 'Written lesson: ' + L.lessons[s], src: 'lesson.html?l=' + s + '&read' + (w.GAME_OLD ? '&old' : '') })); }, 'go', { 'data-read': s }); }))), page);
  }
  w.GAME = { beats: beats, play: play, at: 0, beat: null, title: title, get run() { return R(); }, stage: S };
  w.GAME_WALKING = function () { return walking && $('#options').hidden && !GAME_PHONES.up; };
  w.GAME_MENU = menu; w.GAME_BACK = function () { if (!$('#options').hidden) menu(); else if (GAME_PHONES.up) GAME_PHONES.back(); };
  $('#phone-btn').addEventListener('click', pocket); $('#menu-btn').addEventListener('click', menu);
  S.foot = function () { w.GAME_SOUND('tick'); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#options').hidden) menu(); });
  addEventListener('pointerdown', function once() { removeEventListener('pointerdown', once); sound(); });
  letters(); document.documentElement.classList.toggle('simple', S.simple);
  if (!GAME_3D()) no3d(); else title(); w.GAME_READY = true;
})(window);
