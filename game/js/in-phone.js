/* Runs inside the lesson page in the phone. It keeps to the steps this job needs, takes away links that leave the game, and tells the game what is done.
   Done is what the lesson's own record (rig/record.js) and its play:answer event say. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), slug = q.get('l'), want = (q.get('steps') || '').split(',').filter(Boolean), root = document.documentElement, up = window.parent !== window && window.parent.GAME_PHONE, read = q.has('read');
  root.classList.add('in-phone'); if (read) root.classList.add('reading', 'text-only');
  if (window.GAME_OLD) { root.classList.add('old'); }
  /* A game controller works in here too. B goes back to the phone. */
  if (up) { window.GAME_LESSON = true; window.GAME_BACK = function () { window.parent.GAME_BACK(); }; (function () { var e = document.createElement('script'); e.src = 'js/pad.js'; document.body.append(e); })(); }
  var name = function (t) { return t.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  /* No link leaves the game. Its words stay. */
  function calm(box) { [].forEach.call(box.querySelectorAll('a[href]'), function (a) { if (a.getAttribute('href').charAt(0) !== '#') { a.removeAttribute('href'); a.removeAttribute('target'); a.classList.add('was-link'); } }); }
  calm(document); new MutationObserver(function (l) { l.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.matches('a[href]')) calm(n.parentNode || n); else calm(n); } }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a && a.getAttribute('href').charAt(0) !== '#') e.preventDefault(); }, true);
  var ok = {}, api = null, ids = [];
  function known() { try { Record.tries({ kind: 'lesson', ref: slug }).forEach(function (t) { t.items.forEach(function (i) { ok[i.id.split('/')[1]] = 1; }); }); } catch (e) { } }
  var left = function () { return want.filter(function (s) { return !ok[s]; }); };
  function tell() { if (up) up({ slug: slug, done: want.filter(function (s) { return ok[s]; }), left: left(), all: want.length }); }
  known();
  document.addEventListener('play:answer', function (e) { ok[String(e.detail.id).split('/')[1]] = 1; tell(); });
  var here = -1, moving = false;
  document.addEventListener('play:step', function (e) {
    here = e.detail.step; if (!want.length || moving || (!ids.length && !find())) return; var s = ids[here]; if (want.indexOf(s) >= 0) return tell();
    var n = left()[0]; setTimeout(function () { if (n) { moving = true; api.go(ids.indexOf(n)); moving = false; } else if (up) { api.go(ids.indexOf(want[want.length - 1])); up({ slug: slug, end: true, done: want, left: [], all: want.length }); } }, 0);
  });
  function find() { var c = window.Rig && Rig.current; if (!c || !c.api) return false; api = c.api; ids = c.L.stops.map(function (s) { return name(s.title); }); return true; }
  /* The last step this job needs: its Next button means that the player is ready. */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.onward'); if (b && !b.disabled && want.length && !left().length && up) { e.stopImmediatePropagation(); e.preventDefault(); up({ slug: slug, end: true, done: want, left: [], all: want.length }); } }, true);
  var n = 0, t = setInterval(function () { if (find()) { clearInterval(t); tell(); if (up) up({ slug: slug, ready: true }); } else if (++n > 240) { clearInterval(t); if (up) up({ slug: slug, ready: true, flat: true }); } }, 100);
})();
