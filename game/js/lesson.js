/* Opens a real lesson page inside the phone of the game: lesson.html?l=torque&steps=set-the-wrench,where-the-hand-goes#set-the-wrench
   The page comes from ../lessons/ as it is. Only what belongs to the website around it stays away: its menu script, and links that would leave the game.
   An old browser gets the copies in old/ in place of the same scripts. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), slug = q.get('l'), wait = document.getElementById('wait');
  if (GAME_LIST.SLUGS.indexOf(slug) < 0) { wait.textContent = 'There is no such lesson here.'; return; }
  (GAME_OLD ? new Promise(function (ok) { GAME_LOAD(['js/old-css.js'], ok); }) : Promise.resolve()).then(function () { return fetch('../lessons/' + slug + '.html'); }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (s) {
    s = s.replace(/<source type="image\/avif"[^>]*>/g, '').replace(/<script type="module"[^>]*><\/script>/g, '').replace(/<link rel="(canonical|icon|preload)"[^>]*>/g, '').replace(/<meta (property|name)="(og|twitter):[^>]*>/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
    s = s.replace('<head>', '<head><script src="js/before.js"><\/script>');
    if (GAME_OLD) s = s.replace(/src="\.\.\/((?:vendor|rig|extra|course)\/[^"]+\.js)"/g, 'src="old/$1"');
    s = s.replace('</head>', '' + (document.querySelector('link[rel=icon]') || { outerHTML: '' }).outerHTML + '<link rel="stylesheet" href="css/lesson.css"></head>').replace('</body>', '<script src="js/in-phone.js"><\/script></body>');
    if (!GAME_OLD) return s;
    /* An old browser gets each sheet rewritten and inside the page, so the lesson finds its right size at once. */
    var sheets = []; s.replace(/<link rel="stylesheet" href="([^"]+)">/g, function (m, u) { sheets.push(u); });
    return Promise.all(sheets.map(function (u) { return GAME_SHEET_TEXT(new URL(u, location.href).href); })).then(function (l) { return s.replace(/<link rel="stylesheet" href="[^"]+">/g, function () { return '<style>' + l.shift() + '</style>'; }); });
  }).then(function (s) {
    document.open(); document.write(s); document.close();
  }).catch(function (e) { wait.textContent = 'The lesson did not open. Put the phone away and try again.'; console.warn(e); });
})();
