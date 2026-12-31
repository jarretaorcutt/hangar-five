/* Runs first on every page of the game. It finds out how old the browser is, and fills in the small things an old one does not have. A new browser keeps its own.
   window.GAME_OLD is true when the browser cannot read today's JavaScript. Then the pages load the copies in old/. */
(function (w) {
  'use strict';
  var old = false; try { new Function('var a={};return a?.b??1')(); } catch (e) { old = true; }
  if (/[?&]old(&|$)/.test(location.search)) old = true;   // ?old tries the copies in a new browser
  w.GAME_OLD = old;
  function add(o, k, f) { if (!o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); }
  if (typeof globalThis === 'undefined') w.globalThis = w;
  function at(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }
  add(Array.prototype, 'at', at); add(String.prototype, 'at', at);
  add(Array.prototype, 'flat', function (d) { d = d === undefined ? 1 : d; return this.reduce(function (a, v) { return a.concat(Array.isArray(v) && d >= 1 ? v.flat(d - 1) : [v]); }, []); });
  add(Array.prototype, 'flatMap', function (f, t) { return this.map(f, t).flat(); });
  add(Object, 'fromEntries', function (l) { var o = {}; Array.from(l).forEach(function (p) { o[p[0]] = p[1]; }); return o; });
  add(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  add(Promise.prototype, 'finally', function (f) { return this.then(function (v) { return Promise.resolve(f()).then(function () { return v; }); }, function (e) { return Promise.resolve(f()).then(function () { throw e; }); }); });
  add(Element.prototype, 'replaceChildren', function () { this.textContent = ''; this.append.apply(this, arguments); });
  add(Element.prototype, 'toggleAttribute', function (n, on) { if (on === undefined) on = !this.hasAttribute(n); if (on) this.setAttribute(n, ''); else this.removeAttribute(n); return on; });
  if (w.CanvasRenderingContext2D) add(CanvasRenderingContext2D.prototype, 'roundRect', function (x, y, W, H, r) { r = Array.isArray(r) ? r[0] : r || 0; r = Math.min(r, W / 2, H / 2); this.moveTo(x + r, y); this.arcTo(x + W, y, x + W, y + H, r); this.arcTo(x + W, y + H, x, y + H, r); this.arcTo(x, y + H, x, y, r); this.arcTo(x, y, x + W, y, r); this.closePath(); });
  /** It looks at the size five times a second and after every turn of the tablet. That is enough for a picture. */
  if (!w.ResizeObserver) {
    var all = [], timer = 0, look = function () { all.slice().forEach(function (o) { var l = []; o.on.forEach(function (q) { var r = q.el.getBoundingClientRect(); if (r.width !== q.w || r.height !== q.h) { q.w = r.width; q.h = r.height; l.push({ target: q.el, contentRect: r }); } }); if (l.length) o.f(l, o); }); };
    w.ResizeObserver = function (f) { this.f = f; this.on = []; all.push(this); if (!timer) { timer = setInterval(look, 200); addEventListener('resize', look); } };
    w.ResizeObserver.prototype = { observe: function (el) { this.on.push({ el: el, w: -1, h: -1 }); requestAnimationFrame(look); }, unobserve: function (el) { this.on = this.on.filter(function (q) { return q.el !== el; }); }, disconnect: function () { this.on = []; all = all.filter(function (o) { return o !== this; }, this); } };
  }
  /** Load scripts one after the other. f(true) at the end, f(false) when one did not come. */
  w.GAME_LOAD = function (list, f) { var left = list.length, bad = false; list.forEach(function (s) { var e = document.createElement('script'); e.src = s; e.async = false; e.onload = e.onerror = function (v) { if (v.type === 'error') bad = true; if (!--left) f(!bad); }; document.head.appendChild(e); }); };
  w.GAME_FILE = function (p) { return (old ? 'old/' : '../') + p; };
  /** Is there WebGL2? */
  w.GAME_3D = function () { if (/[?&]no3d(&|$)/.test(location.search)) return false; try { var c = document.createElement('canvas').getContext('webgl2'), e = c && c.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return !!c; } catch (e2) { return false; } };

  /* Two calls that a browser from 2017 gets wrong, done in smaller steps: color and depth copied in one go, and a drawing sent straight into an sRGB texture. */
  if (old && window.WebGL2RenderingContext) (function (P) {
    var blit = P.blitFramebuffer, sub = P.texSubImage2D;
    P.blitFramebuffer = function (a, b, c, d, e, f, g, h, mask, how) { if (mask & this.COLOR_BUFFER_BIT) blit.call(this, a, b, c, d, e, f, g, h, this.COLOR_BUFFER_BIT, how); };
    var store = P.texStorage2D, SRGB = 0x8C43, plain = new WeakMap(), bound = function (g) { return g.getParameter(g.TEXTURE_BINDING_2D); };
    P.texStorage2D = function (t, levels, format, W, H) {
      if (t !== this.TEXTURE_2D || format !== SRGB) return store.apply(this, arguments);
      plain.set(bound(this), true); for (var i = 0; i < levels; i++) this.texImage2D(t, i, SRGB, Math.max(1, W >> i), Math.max(1, H >> i), 0, this.RGBA, this.UNSIGNED_BYTE, null);
      this.texParameteri(t, this.TEXTURE_MAX_LEVEL, levels - 1);
    };
    P.texSubImage2D = function (t, l, x, y, fmt, type, from) {
      if (arguments.length !== 7 || !(from instanceof HTMLCanvasElement)) return sub.apply(this, arguments);
      var W = from.width, H = from.height, c = from.getContext('2d'); if (!c) return sub.apply(this, arguments);
      var dots = new Uint8Array(c.getImageData(0, 0, W, H).data.buffer);
      if (t === this.TEXTURE_2D && !x && !y && plain.has(bound(this))) return this.texImage2D(t, l, SRGB, W, H, 0, fmt, type, dots);
      return sub.call(this, t, l, x, y, W, H, fmt, type, dots);
    };
  })(WebGL2RenderingContext.prototype);
})(window);
