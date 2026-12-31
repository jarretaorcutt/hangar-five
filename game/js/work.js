/* Work with your own hands: one kind of task for each `do` in js/words.js. The parts come from rig/gear/, the dragging from rig/hands.js.
   Everything that is done by dragging also has a button or a slider on the card, for a keyboard, a controller or a shaky hand.
   GAME_WORK(stage, beat, late) shows the card and resolves when the work is done. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var UI = w.GAME_UI, h = UI.h, btn = UI.btn;

  /** Set up before a task: things this level needs a little different from the lesson. */
  var BEFORE = {
    noNote: function (S) { hide(S, 'dragNote'); hide(S, 'pipe'); },
    noPaint: function (S) { S.H.paintC = paintOf(S); S.H.paintC.forEach(function (m) { m.visible = false; }); S.rig.shade(); }
  };
  var AFTER = {
    bend: function (S) { S.H.stage({ full: true, bent: true }); },
    home: function (S) { S.H.loose.visible = false; S.H.sock[10].visible = true; S.rig.shade(); },
    found: function (S) { S.H.mirror.visible = false; S.rig.shade(); return S.rig.fly({ at: [2.25, 2.25, -1.6], yaw: 8, pitch: 56, dist: 3.4 }); }
  };
  var ON = { setTwist: function (S, v) { S.H.setTwist(v); }, setTail: function (S, v) { S.H.setTail(v); }, look: function (S, v) { S.H.look(v); } };
  function hide(S, n) { var p = S.rig.part(n); if (p) { p.visible = false; S.put.push(function () { p.visible = true; }); } }
  /** The orange bead on nut C, on the nut and on the plate. */
  function paintOf(S) { var l = []; S.rig.part('spC').traverse(function (m) { var c = m.isMesh && (m.userData.rich || m.material).color; if (c && c.r > .8 && c.b < .1 && c.g < .5) l.push(m); }); return l; }

  /** A piece that sits in the model, on loan to the hand. It stands free in the world until the task is over. */
  function loan(S, name) {
    var p = S.rig.part(name), home = p.parent, pos = p.position.clone(), rot = p.rotation.clone(), size = p.scale.clone(); S.rig.world.attach(p); p.userData.keep = true;
    S.put.push(function () { home.add(p); p.position.copy(pos); p.rotation.copy(rot); p.scale.copy(size); }); return p;
  }
  function mid(S, n, up) { var v = S.rig.middle(n); return [v.x, v.y + (up || 0), v.z]; }

  /** What can be carried, and where it can go. */
  var TOOLS = {
    cap: function (S) { return { tool: S.H.cap, spots: S.H.capSpots, reach: .4, done: function () { S.H.cap.visible = false; S.H.capOn.visible = true; } }; },
    socket: function (S) { return { tool: S.H.loose, spots: { s8: S.H.slot(8), s10: S.H.slot(10), s13: S.H.slot(13) }, reach: .42 }; },
    wire: function (S) { return { tool: S.H.loose, spots: S.H.spots, reach: .5, done: function () { S.H.loose.visible = false; S.H.stage({ twist: 0 }); } }; },
    tag: function (S) { var t = loan(S, 'tags0'), a = mid(S, 'shadowAdj', .55), b = mid(S, 'tagOn', .3), c = mid(S, 'bdSquare', .3); return { tool: t, spots: { adj: [a[0], a[1], a[2] + .2], snips: b, square: [c[0], c[1], c[2] + .2] }, reach: .6 }; },
    paint: function (S) { var t = loan(S, 'spTube'), sp = {}; ['spA', 'spB', 'spC', 'spD'].forEach(function (n) { sp[n] = mid(S, n, .95); }); return { tool: t, spots: sp, reach: .7, done: function () { S.H.paintC.forEach(function (m) { m.visible = true; m.rotation.y = 0; }); straight(S); t.position.set(1.9, S.floor + .3, 3.1); } }; }
  };
  /** The new stripe on nut C runs on without a step. */
  function straight(S) { var nut = S.H.sp[2], on = S.H.paintC.filter(function (m) { var o = m; while (o) { if (o === nut) return true; o = o.parent; } return false; })[0]; if (on) on.parent.rotation.y = .1; S.rig.shade(); }

  /** The list of names under the picture's task. */
  function names(b, f, only) {
    var d = h('details', { class: 'g-names' }, h('summary', {}, 'Choose from a list'), h('div', {}, Object.keys(b.names).filter(function (k) { return !only || only(k); }).map(function (k) { return btn(b.names[k], function () { f(k); }, 'small', { 'data-k': k }); })));
    return d;
  }

  var DO = {
    slide: function (S, b, C, late) {
      return new Promise(function (ok) {
        var out = h('output', {}), show = function (v) { out.textContent = Number(v).toFixed(b.digits || 0) + ' ' + b.unit; }, r = h('input', { type: 'range', min: b.low, max: b.high, step: b.step, value: b.from, 'aria-label': b.label, 'data-slide': '' }), last = b.from;
        var turn = b.gear === 'torque' ? function (v) { S.H.set(v); } : b.on2 ? function (v) { ON[b.on2](S, v); } : function () { };
        r.addEventListener('input', function () { var v = +r.value; if (v !== last) { last = v; w.GAME_SOUND('tick'); } show(v); turn(v); S.rig.wake(200); }); show(b.from); turn(b.from);
        var less = btn('−', function () { r.value = +r.value - b.step; r.dispatchEvent(new Event('input')); }, 'step', { 'aria-label': 'Less' }), more = btn('+', function () { r.value = +r.value + b.step; r.dispatchEvent(new Event('input')); }, 'step', { 'aria-label': 'More' });
        var go = btn(b.button, function () {
          var v = +r.value; if (b.free) { GAME_SAVE.run[b.keep] = v; return ok(); }
          for (var i = 0; i < b.marks.length; i++) if (v <= b.marks[i][0] + 1e-9) { if (b.marks[i][1] === true) return ok(); C.wrong(b.marks[i][1]); return late(); }
        }, 'go', { 'data-go': '' });
        C.body.append(h('div', { class: 'g-range' }, h('span', {}, b.label), out), h('div', { class: 'g-slide' }, less, r, more), go); UI.focus(r);
      });
    },
    pick: function (S, b, C, late) {
      return new Promise(function (ok) {
        var over = false, take = function (n) { if (over) return; if (n === b.want) { over = true; off(); off2(); S.rig.mark && S.rig.mark('pick', [n]); ok(); } else { C.wrong(b.hints && b.hints[n] || b.hint); late(); } };
        var off = S.rig.on('pick', function (n, hit) { var l = [n].concat(hit && hit.all || []), k = l.filter(function (q) { return b.names[q]; })[0]; if (k) take(k); }), off2 = function () { S.can = null; };
        S.can = function (n) { return !!b.names[n]; }; var d = names(b, take); C.body.append(d); if (S.pad) { d.open = true; }
      });
    },
    order: function (S, b, C, late) {
      return new Promise(function (ok) {
        var n = 0, had = {}, take = function (k) { if (had[k]) return; if (k === b.want[n]) { had[k] = 1; n++; w.GAME_SOUND('click'); if (S.H.cardNo[k]) S.H.cardNo[k].set({ n: n }); S.rig.shade(); var q = C.body.querySelector('[data-k="' + k + '"]'); if (q) { q.disabled = true; q.prepend(n + '. '); } if (n === b.want.length) { off(); S.can = null; ok(); } } else { C.wrong(b.hint); late(); } };
        var off = S.rig.on('pick', function (k, hit) { var q = [k].concat(hit && hit.all || []).filter(function (x) { return b.names[x]; })[0]; if (q) take(q); }); S.can = function (k) { return !!b.names[k]; }; C.body.append(names(b, take));
      });
    },
    place: function (S, b, C, late) {
      if (b.tool === 'pick') return DO.takeOut(S, b, C, late);
      return new Promise(function (ok) {
        var T = TOOLS[b.tool](S), over = false, drop = function (k) { if (over) return; if (k === b.want) { over = true; car.off(); if (T.done) T.done(); S.rig.shade(); ok(); } else { C.wrong(b.hints[k]); late(); setTimeout(function () { if (!over && !S.closed) car.go(null); }, 700); } };
        var car = S.hands.carry(T.tool, { spots: T.spots, reach: T.reach, grip: b.grip || 'Drag me', drop: drop, locked: function () { return over; } }); S.put.push(function () { car.off(); }); S.car = car;
        C.body.append(names(b, function (k) { if (!over) car.go(k); }));
      });
    },
    /** Several things lie in the tray, and one of them has to go. */
    takeOut: function (S, b, C, late) {
      return new Promise(function (ok) {
        var over = false, cars = [], spot = [5.0, S.floor + .35, 2.9];
        Object.keys(b.pieces).forEach(function (n) {
          var p = loan(S, n), car = S.hands.carry(p, { spots: { out: spot }, reach: .7, grip: b.pieces[n], drop: function () { if (over) return; if (n === b.wantPiece) { over = true; cars.forEach(function (c) { c.off(); }); ok(); } else { C.wrong(b.hints[n]); late(); setTimeout(function () { if (!over && !S.closed) car.go(null); }, 700); } }, locked: function () { return over; } }); cars.push(car); S.put.push(function () { car.off(); }); if (n === b.wantPiece) S.car = car;
        });
        C.body.append(h('details', { class: 'g-names' }, h('summary', {}, 'Choose from a list'), h('div', {}, Object.keys(b.pieces).map(function (n, i) { return btn('Take out: ' + b.pieces[n], function () { if (!over) cars[i].go('out'); }, 'small', { 'data-k': n }); }))));
      });
    },
    turn: function (S, b, C, late) {
      return new Promise(function (ok) {
        var r = h('input', { type: 'range', min: 0, max: 1, step: .02, value: 0, 'aria-label': b.label, 'data-slide': '' }), v = 0, set = function (x) { v = x; S.H.turnDrag(x); r.value = x; };
        var knob = S.hands.turn('dialWrench', { axis: 'y', min: 0, max: 1, turns: .2, back: true, on: set, grip: 'Drag to turn' }); S.put.push(function () { knob.off(); });
        r.addEventListener('input', function () { knob.set(+r.value); });
        var go = btn(b.button, function () {
          if (v < .7) { C.wrong(b.early); return late(); } knob.off();
          var q = b.read; C.body.replaceChildren(h('p', { class: 'g-ask' }, q.q), h('div', { class: 'g-row' }, q.a.map(function (t, i) { return btn(t, function () { if (i === q.c) ok(); else { C.wrong(q.why); late(); } }, 'opt', { 'data-opt': i }); }))); UI.focus(C.body.querySelector('button'));
        }, 'go', { 'data-go': '' });
        C.body.append(h('div', { class: 'g-range' }, h('span', {}, b.label)), h('div', { class: 'g-slide' }, r), go); UI.focus(r);
      });
    },
    /** The pull on the click wrench. It clicks at .78 of the way. Past .92 it clicks again. */
    pull: function (S, b, C, late) {
      return new Promise(function (ok) {
        var r = h('input', { type: 'range', min: 0, max: 1, step: .01, value: 0, 'aria-label': b.label, 'data-slide': '' }), v = 0, clicked = false, spoiled = false, big = h('p', { class: 'g-click', 'aria-live': 'assertive' }), over = false;
        var sw = S.H.swing; sw.name = 'pullWrench'; sw.userData.part = 'pullWrench';
        function on(x) { v = x; r.value = x; if (x >= .78 && !clicked) { clicked = true; big.textContent = b.click; w.GAME_SOUND('click'); w.GAME_SOUND('tick'); } if (x > .93 && !spoiled) { spoiled = true; big.textContent = ''; C.wrong(b.over); late(); } if (x < .1) { clicked = spoiled = false; big.textContent = ''; } S.rig.shade(); }
        var knob = S.hands.turn('pullWrench', { axis: 'y', min: 0, max: 1, turns: .07, back: true, on: on, grip: 'Pull', travel: 420, locked: function () { return over; } }); S.put.push(function () { knob.off(); sw.rotation.y = 0; });
        r.addEventListener('input', function () { knob.set(+r.value); });
        var go = btn(b.button, function () { if (spoiled) { C.wrong(b.over); knob.set(0); return; } if (!clicked) { C.wrong(b.early); return late(); } over = true; knob.off(); ok(); }, 'go', { 'data-go': '' });
        C.body.append(big, h('div', { class: 'g-range' }, h('span', {}, b.label)), h('div', { class: 'g-slide' }, r), go); UI.focus(r);
      });
    },
    watch: function (S, b, C) {
      return new Promise(function (ok) {
        var go = btn(b.button, function () { ok(); }, 'go', { 'data-go': '' }), again = btn('Show me again', show, ''); C.body.append(go, again); UI.focus(go);
var sw = S.H.swing, gone = false, rig = S.rig; function show() { rig.go(1700, function (t) { sw.rotation.y = -.34 * t; }).then(function () { if (gone) return; w.GAME_SOUND('click'); rig.go(130, function (t) { sw.rotation.y = -.34 - .04 * t; }); }); } setTimeout(function () { if (!gone) show(); }, 700); S.put.push(function () { gone = true; rig.stop(); sw.rotation.y = 0; });
      });
    }
  };

  w.GAME_PICK = DO.pick;
  w.GAME_WORK = function (S, b, late) {
    if (b.before) BEFORE[b.before](S); var C = UI.card(b);
    return DO[b.do](S, b, C, late).then(function () { return b.after ? AFTER[b.after](S) : 0; }).then(function () { return b.do === 'watch' ? 0 : C.good(b.good); });
  };
})(window);
