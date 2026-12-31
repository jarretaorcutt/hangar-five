/* Makes the site's style sheets readable for a browser from the time of Android 8.1. It loads each sheet, writes a few new words in old ones, and puts the result in the page. A new browser never runs this file. */
(function (w) {
  'use strict';
  /** Split at commas that stand outside of brackets. */
  function parts(s) { var l = [], d = 0, a = ''; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { l.push(a.trim()); a = ''; } else a += c; } l.push(a.trim()); return l; }
  /** Put f(what stands in the brackets) in place of name(...). The innermost one first. */
  function call(s, name, f) { for (var n = 0; n < 9999; n++) { var i = s.lastIndexOf(name + '('); if (i < 0) break; if (i && /[\w-]/.test(s[i - 1])) { s = s.slice(0, i) + '\u0001' + s.slice(i); s = s.replace('\u0001' + name + '(', '\u0001' + name[0] + '\u0002' + name.slice(1) + '('); continue; } var d = 0, j = i + name.length; for (; j < s.length; j++) { if (s[j] === '(') d++; if (s[j] === ')' && !--d) break; } s = s.slice(0, i) + f(s.slice(i + name.length + 1, j)) + s.slice(j + 1); } return s.replace(/\u0001|\u0002/g, ''); }
  var plain = function (v) { return /^-?[\d.]+(px|em|rem)?$/.test(v); };
  w.GAME_OLD_CSS = function (s) {
    s = s.replace(/\/\*[\s\S]*?\*\//g, '');
    s = call(s, 'clamp', function (a) { return 'calc(' + parts(a)[1] + ')'; });
    s = call(s, 'min', function (a) { var p = parts(a), k = p.filter(plain)[0]; return k || 'calc(' + p[0] + ')'; });
    s = call(s, 'max', function (a) { var p = parts(a), k = p.filter(plain)[0]; return k || 'calc(' + p[0] + ')'; });
    s = s.replace(/:is\(|:where\(/g, ':-webkit-any(').replace(/:focus-visible/g, ':focus').replace(/(\d)[sdl]v([hw])/g, '$1v$2');
    s = s.replace(/([;{])\s*inset:([^;}!]+)/g, function (m, a, v) { var p = v.trim().split(/\s+(?![^(]*\))/); return a + 'top:' + p[0] + ';right:' + (p[1] || p[0]) + ';bottom:' + (p[2] || p[0]) + ';left:' + (p[3] || p[1] || p[0]); });
    s = s.replace(/([;{])\s*(margin|padding)-(inline|block):([^;}]+)/g, function (m, a, k, d, v) { var p = v.trim().split(/\s+(?![^(]*\))/), n = d === 'inline' ? ['left', 'right'] : ['top', 'bottom']; return a + k + '-' + n[0] + ':' + p[0] + ';' + k + '-' + n[1] + ':' + (p[1] || p[0]); });
    /* A gap between things in a row is margin here. In a grid it is grid-gap. */
    s = s.replace(/([^{}]+)\{([^{}]*)\}/g, function (m, sel, body) {
      var g = /(?:^|;)\s*gap:([^;}]+)/.exec(body); if (!g) return m; var v = g[1].trim().split(/\s+/), row = v[1] || v[0], out = sel + '{' + body + ';grid-gap:' + g[1] + '}';
      if (/display:(inline-)?flex/.test(body)) { var side = /flex-direction:column|flex-flow:column/.test(body) ? 'margin-top:' + v[0] : 'margin-left:' + row; out += parts(sel.replace(/^[;\s]+/, '')).map(function (q) { return q + '>*+*'; }).join(',') + '{' + side + '}'; }
      return out;
    });
    return s;
  };
  /** Swap one sheet. The addresses in it stay right, because they are made whole first. */
  w.GAME_SHEET = function (link) {
    return fetch(link.href).then(function (r) { return r.text(); }).then(function (s) {
      var e = document.createElement('style'); e.textContent = w.GAME_OLD_CSS(s).replace(/url\((['"]?)(?!data:|#)([^)'"]+)\1\)/g, function (m, q, u) { return 'url("' + new URL(u, link.href).href + '")'; });
      link.parentNode.insertBefore(e, link); link.remove();
    }).catch(function () { });
  };
  w.GAME_SHEETS = function () { return Promise.all([].slice.call(document.querySelectorAll('link[rel=stylesheet]')).map(w.GAME_SHEET)); };
})(window);
