/* What the game remembers, on this device only: the place in the story, the name, the look and a few settings. Nothing is sent anywhere. */
(function (w) {
  'use strict';
  var KEY = 'hangar-five-game-1', live = null;
  function fresh() { return { v: 1, at: 0, name: '', look: { skin: 2, cut: 0, color: 0 }, way: '', clock: 0, wrong: 0, done: {}, seen: {}, guess: 0, log: [] }; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var box = read(); live = box.run ? Object.assign(fresh(), box.run) : fresh(); var set = Object.assign({ simple: 'auto', sound: 'on', big: false }, box.set || {});
  function put() { try { localStorage.setItem(KEY, JSON.stringify({ run: live, set: set })); } catch (e) { } }
  w.GAME_SAVE = {
    KEY: KEY, get run() { return live; }, set: set, put: put, get begun() { return live.at > 0; },
    restart: function () { var n = live.name, l = live.look; live = fresh(); live.name = n; live.look = l; put(); },
    /** One button takes everything away: this game, and what the three lessons remember about their steps. */
    erase: function () {
      live = fresh(); set.simple = 'auto'; set.sound = 'on'; set.big = false;
      try {
        localStorage.removeItem(KEY);
        GAME_LIST.SLUGS.forEach(function (s) { if (w.Record) Record.wipe({ kind: 'lesson', ref: s }); });
        ['hangar-five-play-1', 'hangar-five-course-1', 'hangar-five-dug-1'].forEach(function (k) { var o = JSON.parse(localStorage.getItem(k) || 'null'); if (o && typeof o === 'object') { GAME_LIST.SLUGS.forEach(function (s) { delete o[s]; }); localStorage.setItem(k, JSON.stringify(o)); } });
      } catch (e) { }
    },
    /** Steps of a lesson that this device has an answer for. */
    learned: function (slug) { var o = {}; try { Record.tries({ kind: 'lesson', ref: slug }).forEach(function (t) { t.items.forEach(function (i) { o[i.id.split('/')[1]] = 1; }); }); } catch (e) { } return o; }
  };
})(window);
