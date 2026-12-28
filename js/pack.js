/* A small file for a school's course system, made here in the browser. It is a SCORM 1.2 package, a format that Canvas, Moodle, Blackboard and Brightspace can import.
   The lesson itself is not in it. How the score gets from this site into the course:

     the course system                      the package (on the school's site)           grade.html (on this site)
     has an object called API      <----    index.html + course.js, finds API    <----   holds the lesson in a frame, on the same site as the lesson,
     and a grade book                       and writes the score with it                 reads window.Record there and sends a message up

   A browser does not let two sites look into each other, so the package cannot read the lesson. The two pages talk with postMessage. Both check who speaks and a word that only they know.
   No server of ours is asked. The package never asks the course system who the student is.

   Pack.make(lesson,{site})   {name, files:[{name,text}]}     Pack.zip(files)  the zip, as bytes

   Messages: {hangarfive: the word, n: a number, what, ...}. The answer has the same word and number.
     here                  grade.html is open. The answer: {ok, graded, had: what was kept for this student, why: 'browse', 'review' or ''}
     keep {text}           4,000 letters or less, for the next time this student opens it
     score {score}         0 to 100. The answer: {ok:true, kept} (kept: the number in the grade book) or {ok:false} */
(function (root) {
'use strict';

/** The script inside the package. It runs in the school's system, maybe years from now, and nobody can change it there. So it stands alone, does little, and trusts nothing to be there. */
function course(o) {
 var frame = document.querySelector('iframe'), line = document.getElementById('line'), own = null, api = null, open = false, here = false, began = Date.now(), word = '', a = new Uint8Array(18), i;
 crypto.getRandomValues(a); for (i = 0; i < a.length; i++) word += a[i].toString(36);
 /* the course system: an object called API in a window around this one, or around the one that opened it */
 function climb(w) { for (var n = 0; n < 500 && w; n++) { try { if (w.API) return w.API; } catch (e) { return null; } if (!w.parent || w.parent === w) return null; w = w.parent; } return null; }
 function find() { var f = climb(window); try { if (!f && window.opener) f = climb(window.opener); } catch (e) {} try { if (!f && window.top.opener) f = climb(window.top.opener); } catch (e) {} return f; }
 function get(k) { try { var v = api.LMSGetValue(k); return v === null || v === undefined ? '' : String(v); } catch (e) { return ''; } }
 function set(k, v) { try { return String(api.LMSSetValue(k, String(v))) === 'true'; } catch (e) { return false; } }
 function save() { try { return String(api.LMSCommit('')) === 'true'; } catch (e) { return false; } }
 function two(n) { return (n < 10 ? '0' : '') + n; }
 function time() { var s = Math.max(0, Math.round((Date.now() - began) / 1000)); return two(Math.min(9999, Math.floor(s / 3600))) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); }
 api = find(); if (api) try { open = String(api.LMSInitialize('')) === 'true'; } catch (e) {}
 var mode = open ? get('cmi.core.lesson_mode') : '', graded = open && mode !== 'browse' && mode !== 'review' && get('cmi.core.credit') !== 'no-credit', ended = /^(passed|completed|failed)$/;
 /* kept: the number that stands in the grade book. The best try counts */
 var old = get('cmi.core.score.raw'), kept = open && old !== '' && isFinite(old) && ended.test(get('cmi.core.lesson_status')) ? Math.round(Number(old)) : null;
 if (graded) { if (!ended.test(get('cmi.core.lesson_status'))) set('cmi.core.lesson_status', 'incomplete'); set('cmi.core.exit', 'suspend'); save(); }
 /* A teacher's preview counts for nothing. Without a word, some systems take a page that says nothing for finished */
 if (open && mode === 'browse' && /^(not attempted)?$/.test(get('cmi.core.lesson_status')) && set('cmi.core.lesson_status', 'browsed')) save();
 function score(d) {
  var n = Math.round(Number(d.score)); if (!graded || !open || typeof d.score !== 'number' || !(n >= 0 && n <= 100)) return { ok: false };
  if (kept !== null && kept >= n) return { ok: true, kept: kept };
  set('cmi.core.score.min', 0); set('cmi.core.score.max', 100); var good = set('cmi.core.score.raw', n) && set('cmi.core.lesson_status', 'completed'); set('cmi.core.session_time', time());
  if (!good || !save()) return { ok: false };
  kept = n; return { ok: true, kept: n };
 }
 var site = new URL(o.page).origin;
 window.addEventListener('message', function (e) {
  var d = e.data, r = { ok: true }; if (!d || d.hangarfive !== word || e.origin !== site || (e.source !== frame.contentWindow && (!own || e.source !== own))) return;
  if (!here) { here = true; if (open) line.hidden = true; }
  if (d.what === 'here') { r.graded = graded; r.had = graded ? get('cmi.suspend_data') : ''; r.why = mode === 'browse' || mode === 'review' ? mode : ''; }
  if (d.what === 'score') r = score(d);
  if (d.what === 'keep') r.ok = graded && open && typeof d.text === 'string' && d.text.length <= 4000 && set('cmi.suspend_data', d.text) && save();
  r.hangarfive = word; r.n = d.n; e.source.postMessage(r, site);
 });
 window.addEventListener('pagehide', function () { if (!open) return; if (graded) { set('cmi.core.session_time', time()); save(); } open = false; try { api.LMSFinish(''); } catch (e) {} });
 window.addEventListener('pageshow', function (e) { if (e.persisted) window.location.reload(); });
 function say(t, b, f) { line.hidden = false; line.firstChild.textContent = t; line.lastChild.textContent = b; line.lastChild.onclick = f; }
 var address = o.page + '#lesson=' + o.lesson + '&word=' + word + '&to=' + encodeURIComponent(window.location.origin);
 if (!open) say('There is no course around this page, so no score is sent.', 'OK', function () { line.hidden = true; });
 setTimeout(function () { if (!here) say('The lesson has not opened here. It needs the internet, and your school may block pages inside a course.', 'Open it in its own window', function () { own = window.open(address, '_blank'); line.hidden = !!own; }); }, 15000);
 frame.src = address;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CREDIT = 'Designed by Jarret A. Orcutt, instructional designer';
function make(lesson, { site }) {
 if (!/^[a-z0-9-]{1,40}$/.test(lesson?.id)) throw new Error('no such lesson'); if (!/^https?:\/\/.+\/$/.test(site)) throw new Error('the site has no address');
 const id = lesson.id, name = esc(lesson.t), o = { page: site + 'grade.html', lesson: id };
 const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="Jarret A. Orcutt">
<title>${name} | Hangar Five</title>
<style>
html,body{height:100%;margin:0;overflow:hidden;background:#12202b;color:#fff;font:16px/1.45 Verdana,sans-serif}
iframe{display:block;width:100%;height:100%;border:0}
#line{position:fixed;left:12px;right:12px;bottom:12px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;padding:12px 16px;background:#12202b;border:2px solid #fff}
#line[hidden]{display:none}
button{min-height:44px;padding:7px 15px;border:2px solid #fff;background:none;color:inherit;font:inherit;cursor:pointer}
</style>
</head>
<body>
<!-- Hangar Five. ${CREDIT}. This page opens the lesson on ${esc(site)} and gives the score to the course it stands in. -->
<iframe title="${name}" allow="fullscreen; autoplay" allowfullscreen></iframe>
<div id="line" role="status" hidden><span></span><button type="button"></button></div>
<noscript>This page needs JavaScript. <a href="${esc(site)}lessons/${id}.html" target="_blank" rel="noopener">${name}</a></noscript>
<script src="course.js"></script>
</body>
</html>
`;
 const script = `/* Hangar Five. ${CREDIT}. */\n(${course})(${JSON.stringify(o)});\n`;
 const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Hangar Five. ${CREDIT}. -->
<manifest identifier="hangarfive.${id}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="hangarfive">
    <organization identifier="hangarfive">
      <title>${name}</title>
      <item identifier="item-${id}" identifierref="page" isvisible="true">
        <title>${name}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="page" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <file href="course.js"/>
    </resource>
  </resources>
</manifest>
`;
 return { name: `hangar-five-${id}.zip`, files: [{ name: 'imsmanifest.xml', text: manifest }, { name: 'index.html', text: page }, { name: 'course.js', text: script }] };
}

/* ---------- a zip. Nothing in it is packed smaller, because these files are small already ---------- */
const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(files, when = new Date) {
 const enc = new TextEncoder, parts = [], list = [], day = Math.max(0, when.getFullYear() - 1980) << 9 | when.getMonth() + 1 << 5 | when.getDate(), hour = when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1; let at = 0;
 const head = (sign, fields) => { const b = new Uint8Array(4 + fields.reduce((n, [s]) => n + s, 0)), v = new DataView(b.buffer); v.setUint32(0, sign, true); let p = 4; for (const [s, x] of fields) { s === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += s; } return b; };
 for (const f of files) {
  const n = enc.encode(f.name), b = enc.encode(f.text), same = [[2, 20], [2, 0x0800], [2, 0], [2, hour], [2, day], [4, crc(b)], [4, b.length], [4, b.length], [2, n.length], [2, 0]];
  parts.push(head(0x04034b50, same), n, b); list.push(head(0x02014b50, [[2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n); at += 30 + n.length + b.length;
 }
 const size = list.reduce((n, b) => n + b.length, 0), all = [...parts, ...list, head(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], out = new Uint8Array(all.reduce((n, b) => n + b.length, 0)); let p = 0; for (const b of all) { out.set(b, p); p += b.length; } return out;
}
root.Pack = { make, zip };
})(window);
