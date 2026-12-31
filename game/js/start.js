/* Loads the engine, then the game. An old browser gets the copies in old/ and readable style sheets first. */
(function () {
  'use strict';
  var L = GAME_LIST, own = ['words', 'save', 'face', 'ui', 'pad', 'hangar', 'work', 'stage', 'phone', 'play'].map(function (n) { return 'js/' + n + '.js'; }), say = document.getElementById('loading');
  function go() { GAME_LOAD(L.ENGINE.concat(['rig/record.js', 'rig/sound.js']).map(GAME_FILE).concat(own), function (ok) { if (!ok || !window.GAME_READY) say.textContent = 'A file did not load. Reload the page.'; }); }
  if (GAME_OLD) { document.documentElement.classList.add('old'); GAME_LOAD(['js/old-css.js'], function () { GAME_SHEETS().then(go); }); } else go();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn(e); }); });
})();
