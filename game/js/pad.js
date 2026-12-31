/* A game controller and the arrow keys move the focus from button to button. The lesson page in the phone loads this file as well.
   Cross or left stick: next button. A: press it. On a slider left and right change the value. B: back, for the page that wants it. While you walk, js/play.js leaves the stick to rig/gear/walker.js. */
(function (w) {
  'use strict';
  var was = {}, held = 0;
  function seen(e) { var r = e.getBoundingClientRect(); return !e.disabled && r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden],[inert]'); }
  function list() { var top = document.querySelector('[data-top]:not([hidden])') || document; return [].filter.call(top.querySelectorAll('button,input,summary,a[href],[tabindex="0"]:not(canvas):not(.walk)'), seen); }
  function move(dx, dy) {
    var a = document.activeElement, l = list(); if (!l.length) return; if (!a || l.indexOf(a) < 0) return go(document.querySelector('[data-next]') && seen(document.querySelector('[data-next]')) ? document.querySelector('[data-next]') : l[0]);
    if (dx && a.type === 'range') { var v = +a.value + dx * (+a.step || 1); a.value = v; a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    var r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, best = null, d = 1e9;
    l.forEach(function (e) { if (e === a) return; var q = e.getBoundingClientRect(), u = q.left + q.width / 2 - x, v = q.top + q.height / 2 - y, along = u * dx + v * dy, off = Math.abs(u * dy) + Math.abs(v * dx); if (along < 4) return; var n = along + off * 2.2; if (n < d) { d = n; best = e; } });
    if (best) go(best);
  }
  function go(e) { document.documentElement.classList.add('by-pad'); e.focus(); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }
  addEventListener('pointerdown', function () { document.documentElement.classList.remove('by-pad'); }, true);
  addEventListener('keydown', function (e) { var a = document.activeElement; if (w.GAME_WALKING && w.GAME_WALKING()) return; var k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!k || e.altKey || e.ctrlKey || a && (/^(TEXTAREA|SELECT|CANVAS)$/.test(a.tagName) || a.type === 'range' && k[0] || a.type === 'text' && k[0])) return; if (w.GAME_LESSON) return; e.preventDefault(); move(k[0], k[1]); });
  function loop() {
    requestAnimationFrame(loop); if (!navigator.getGamepads || document.hidden) return; var g = [].slice.call(navigator.getGamepads()).filter(function (q) { return q && q.connected; })[0]; if (!g) return;
    var frame = document.querySelector('#phone iframe'); if (frame) return;   // the page in the phone listens by itself
    var on = function (i) { return !!(g.buttons[i] && g.buttons[i].pressed); }, walking = w.GAME_WALKING && w.GAME_WALKING(), t = performance.now(), x = (on(15) ? 1 : 0) - (on(14) ? 1 : 0), y = (on(13) ? 1 : 0) - (on(12) ? 1 : 0);
    if (!walking) { if (!x && Math.abs(g.axes[0] || 0) > .6) x = Math.sign(g.axes[0]); if (!y && Math.abs(g.axes[1] || 0) > .6) y = Math.sign(g.axes[1]); }
    if (x || y) { if (t > held) { move(x, y); held = t + (held ? 160 : 380); } } else held = 0;
    if (on(0) && !was.a && !walking) { var a = document.activeElement; if (a && a !== document.body && a.click) a.click(); else move(0, 1); }
    if (walking && on(3) && !was.y) { var b = document.querySelector('#goal button'); if (b) b.click(); }
    if (on(1) && !was.b && w.GAME_BACK) w.GAME_BACK();
    if (on(9) && !was.s && w.GAME_MENU) w.GAME_MENU();
    was = { a: on(0), b: on(1), y: on(3), s: on(9) };
  }
  var on = false; addEventListener('gamepadconnected', function () { if (!on) { on = true; loop(); } });
})(window);
