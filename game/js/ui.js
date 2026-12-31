/* The page over the picture: the line at the top, the words at the bottom, the work card, the phone and the paper. Text is always text, never code.
   A controller or a keyboard reaches every button: js/pad.js moves the focus. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  function h(tag, a) {
    var e = document.createElement(tag), kids = [].slice.call(arguments, 2); a = a || {};
    Object.keys(a).forEach(function (k) { var v = a[k]; if (v === null || v === undefined || v === false) return; if (k === 'on') e.addEventListener('click', v); else e.setAttribute(k, v === true ? '' : v); });
    kids.flat(9).forEach(function (q) { if (q !== null && q !== undefined && q !== false) e.append(q); }); return e;
  }
  function btn(t, f, c, a) { return h('button', Object.assign({ type: 'button', class: 'g-btn ' + (c || ''), on: function (e) { w.GAME_SOUND('click'); f(e); } }, a || {}), t); }
  w.GAME_SOUND = function (k) { if (GAME_SAVE.set.sound !== 'on' || !w.FrostSound) return; try { if (FrostSound[k]) FrostSound[k](); } catch (e) { } };
  var UI = {
    h: h, btn: btn, $: $,
    name: function (t) { return t.replace(/\{name\}/g, GAME_SAVE.run.name || 'New hire').replace(/\{guess\}/g, GAME_SAVE.run.guess || 60); },
    /** Put the focus on the button that leads on, so that Enter and the controller work at once. */
    focus: function (e) { if (!e) return; try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } },
    clear: function () { ['#words', '#card', '#paper'].forEach(function (s) { var e = $(s); e.hidden = true; e.replaceChildren(); }); document.body.classList.remove('has-card', 'has-paper', 'has-words'); UI.goal(null); },
    /** The line at the top left: what to do now. go is the button that takes you there. */
    goal: function (t, go) { var e = $('#goal'); e.replaceChildren(); e.hidden = !t; if (t) { e.append(h('p', {}, h('small', {}, 'Now'), t)); if (go) e.append(go); } },
    /** What somebody says. Resolves when the player goes on. */
    say: function (who, text, L) {
      return new Promise(function (ok) {
        var box = $('#words'), next = btn('Next', function () { ok(); }, 'go', { 'data-next': '' }); box.className = 'g-words ' + who; box.hidden = false; document.body.classList.add('has-words');
        box.replaceChildren(h('div', { class: 'g-face', 'aria-hidden': 'true' }), h('div', { class: 'g-said', 'aria-live': 'polite' }, h('p', { class: 'g-who' }, L.who[who]), h('p', { class: 'g-line' }, UI.name(text))), next); UI.focus(next);
      });
    },
    /** A question with buttons. opts [{t}]. pick(i, note) may write a note and keep the question open. */
    ask: function (who, text, L, opts, pick) {
      var box = $('#words'), note = h('p', { class: 'g-note', role: 'status', hidden: true }); box.className = 'g-words asks ' + who; box.hidden = false; document.body.classList.add('has-words');
      var list = h('div', { class: 'g-opts' }, opts.map(function (o, i) { return btn(o.t, function (e) { pick(i, function (t) { note.hidden = false; note.textContent = t; e.target.classList.add('no'); }); }, 'opt', { 'data-opt': i }); }));
      box.replaceChildren(h('div', { class: 'g-face', 'aria-hidden': 'true' }), h('div', { class: 'g-said' }, h('p', { class: 'g-who' }, L.who[who]), h('p', { class: 'g-line' }, UI.name(text)), note), list); UI.focus(list.querySelector('button'));
    },
    /** The card at the left while you work with your hands. */
    card: function (b, parts) {
      var c = $('#card'); c.hidden = false; document.body.classList.add('has-card');
      var note = h('p', { class: 'g-note', role: 'status', hidden: true }), body = h('div', { class: 'g-do' }, parts || []);
      c.replaceChildren(h('h2', { tabindex: '-1' }, b.title), h('p', {}, UI.name(b.text || '')), b.ask ? h('p', { class: 'g-ask' }, b.ask) : null, body, note);
      return {
        body: body, wrong: function (t) { note.hidden = false; note.className = 'g-note no'; note.textContent = t; w.GAME_SOUND('bad'); },
        /** Done right. Resolves when the player goes on. */
        good: function (t) { w.GAME_SOUND('good'); note.hidden = false; note.className = 'g-note ok'; note.textContent = t; return new Promise(function (ok) { var n = btn('Next', function () { ok(); }, 'go', { 'data-next': '' }); body.replaceChildren(n); UI.focus(n); }); }
      };
    },
    paper: function (kids) { var p = $('#paper'); p.hidden = false; document.body.classList.add('has-paper'); p.replaceChildren(h('div', { class: 'g-sheet' }, kids)); p.scrollTop = 0; UI.focus(p.querySelector('[data-next],button,input')); return p; },
    clock: function (min) { var H = Math.floor(min / 60), M = min % 60, e = $('#clock'); e.textContent = (H % 12 || 12) + ':' + (M < 10 ? '0' : '') + M + (H % 24 < 12 ? ' a.m.' : ' p.m.'); },
    /** A short line that comes and goes by itself. */
    toast: function (t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(UI.t); UI.t = setTimeout(function () { e.classList.remove('on'); }, 3600); },
    /** Dark for a moment, while the picture changes. */
    dip: function (f) { var e = $('#dip'); e.classList.add('on'); return new Promise(function (r) { setTimeout(r, w.Rig && Rig.calm && Rig.calm() ? 30 : 190); }).then(f).then(function (v) { requestAnimationFrame(function () { e.classList.remove('on'); }); return v; }, function (x) { e.classList.remove('on'); throw x; }); }
  };
  w.GAME_UI = UI;
})(window);
