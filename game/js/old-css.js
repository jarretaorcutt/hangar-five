/* Makes the site's style sheets readable for a browser from the time of Android 8.1. It loads each sheet, writes a few new words in old ones, and puts the result in the page. A new browser never runs this file. */
(function (w) {
  'use strict';
  /** Split at commas that stand outside of brackets. */
  function parts(s) { var l = [], d = 0, a = ''; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { l.push(a.trim()); a = ''; } else a += c; } l.push(a.trim()); return l; }
  /** Put f(what stands in the brackets) in place of name(...). The innermost one first. */
  function call(s, name, f) { for (var n = 0; n < 9999; n++) { var i = s.lastIndexOf(name + '('); if (i < 0) break; if (i && /[\w-]/.test(s[i - 1])) { s = s.slice(0, i) + '\u0001' + s.slice(i); s = s.replace('\u0001' + name + '(', '\u0001' + name[0] + '\u0002' + name.slice(1) + '('); continue; } var d = 0, j = i + name.length; for (; j < s.length; j++) { if (s[j] === '(') d++; if (s[j] === ')' && !--d) break; } s = s.slice(0, i) + f(s.slice(i + name.length + 1, j)) + s.slice(j + 1); } return s.replace(/\u0001|\u0002/g, ''); }
  /** a:is(b,c) becomes ab and ac. :not(a,b) becomes :not(a):not(b). */
  function open(q) {
    var i = q.lastIndexOf(':is('), no = i < 0, d = 0, j; if (no) { var m = /:not\((?=[^()]*(?:\([^()]*\)[^()]*)*,)/.exec(q); if (!m) return [q]; i = m.index; }
    for (j = i + (no ? 4 : 3); j < q.length; j++) { if (q[j] === '(') d++; if (q[j] === ')' && !--d) break; }
    var a = q.slice(0, i), z = q.slice(j + 1), l = parts(q.slice(i + (no ? 5 : 4), j)); if (no) return parts(q.slice(i + 5, j)).length < 2 ? [q] : open(a + l.map(function (x) { return ':not(' + x + ')'; }).join('') + z);
    return [].concat.apply([], l.map(function (x) { return open(/^[a-z*]/i.test(x) && a && !/[\s>+~(]$/.test(a) ? x + a : a + x + z); }));
  }
  var plain = function (v) { return /^-?[\d.]+(px|em|rem)?$/.test(v); };
  w.GAME_OLD_CSS = function (s) {
    s = s.replace(/\/\*[\s\S]*?\*\//g, '');
    s = call(s, 'clamp', function (a) { return 'calc(' + parts(a)[1] + ')'; });
    s = call(s, 'min', function (a) { var p = parts(a), k = p.filter(plain)[0]; return k || 'calc(' + p[0] + ')'; });
    s = call(s, 'max', function (a) { var p = parts(a), k = p.filter(plain)[0]; return k || 'calc(' + p[0] + ')'; });
    s = s.replace(/:where\(/g, ':is(').replace(/:focus-visible/g, ':focus').replace(/(\d)[sdl]v([hw])/g, '$1v$2');
    s = s.replace(/([;{])\s*inset:([^;}!]+)/g, function (m, a, v) { var p = v.trim().split(/\s+(?![^(]*\))/); return a + 'top:' + p[0] + ';right:' + (p[1] || p[0]) + ';bottom:' + (p[2] || p[0]) + ';left:' + (p[3] || p[1] || p[0]); });
    s = s.replace(/([;{])\s*(margin|padding)-(inline|block):([^;}]+)/g, function (m, a, k, d, v) { var p = v.trim().split(/\s+(?![^(]*\))/), n = d === 'inline' ? ['left', 'right'] : ['top', 'bottom']; return a + k + '-' + n[0] + ':' + p[0] + ';' + k + '-' + n[1] + ':' + (p[1] || p[0]); });
    /* One word that it does not know makes it drop the whole rule. So the part of the rule with that word goes, and the rest stays. */
    s = s.replace(/([^{};]+)\{([^{}]*)\}/g, function (m, sel, body) { if (!/:has\(|:is\(|:not\([^)]*,/.test(sel)) return m; var l = [].concat.apply([], parts(sel).filter(function (q) { return q.indexOf(':has(') < 0; }).map(open)); return l.length ? l.join(',') + '{' + body + '}' : ''; });
    /* Two places for one color in a gradient become two entries. */
    s = s.replace(/(#[0-9a-f]{3,8}|rgba?\([^)]*\)|var\([^)]*\)|transparent) (-?[\d.]+(?:%|px)?) (-?[\d.]+(?:%|px)?)(?=\s*[,)])/g, '$1 $2,$1 $3');
    /* A gap between things in a row is margin here. In a grid it is grid-gap. */
    s = s.replace(/([^{}]+)\{([^{}]*)\}/g, function (m, sel, body) {
      var g = /(?:^|;)\s*gap:([^;}]+)/.exec(body); if (!g) return m; var v = g[1].trim().split(/\s+/), row = v[1] || v[0], out = sel + '{' + body + ';grid-gap:' + g[1] + '}';
      if (/display:(inline-)?flex/.test(body)) { var side = /flex-direction:column|flex-flow:column/.test(body) ? 'margin-top:' + v[0] : 'margin-left:' + row; out += parts(sel.replace(/^[;\s]+/, '')).map(function (q) { return q + '>*+*'; }).join(',') + '{' + side + '}'; }
      return out;
    });
    return s;
  };
  /** The rewritten text of one sheet. Its addresses are made whole. */
  w.GAME_SHEET_TEXT = function (href) {
    return fetch(href).then(function (r) { return r.text(); }).then(function (s) { return w.GAME_OLD_CSS(s).replace(/url\((['"]?)(?!data:|#)([^)'"]+)\1\)/g, function (m, q, u) { return 'url("' + new URL(u, href).href + '")'; }); });
  };
  /** Swap one sheet. The addresses in it stay right, because they are made whole first. */
  w.GAME_SHEET = function (link) {
    return w.GAME_SHEET_TEXT(link.href).then(function (s) {
      var e = document.createElement('style'); e.textContent = s;
      link.parentNode.insertBefore(e, link); link.remove();
    }).catch(function () { });
  };
  w.GAME_SHEETS = function () { return Promise.all([].slice.call(document.querySelectorAll('link[rel=stylesheet]')).map(w.GAME_SHEET)); };
})(window);
