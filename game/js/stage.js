/* The one 3D picture of the game. It shows the hangar, or the part you work on, never both, and it goes away completely while a lesson is open in the phone.
   Rig.open (rig/stage.js) draws. Rig.walk (rig/gear/walker.js) walks. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var WEAK = /mali-?[t4]|adreno \(tm\) [2-5]\d\d|powervr|videocore|tegra|swiftshader|llvmpipe|software|basic render/i, guess = null;
  /** Is this a weak device? The chip tells by its name. Little memory tells too. */
  function weak() {
    if (guess !== null) return guess; var chip = '';
    try { var c = document.createElement('canvas').getContext('webgl2'), e = c && c.getExtension('WEBGL_debug_renderer_info'); chip = e ? String(c.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; var l = c && c.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (x) { }
    return guess = WEAK.test(chip) || navigator.deviceMemory && navigator.deviceMemory <= 2 || w.GAME_OLD || false;
  }
  /** Put the camera where the walker's eyes are. */
  function pose(p) {
    var c = S.rig.cam; c.position.set(p.x, p.y, p.z); c.rotation.set(p.pitch, p.yaw, 0); c.clearViewOffset(); c.fov = p.fov; c.near = .25; c.far = 220; c.updateProjectionMatrix(); c.updateMatrixWorld();
    var g = S.hangar && S.hangar.ring; if (g) { var t = performance.now() / 900; g.material.opacity = Rig.calm() ? .95 : .65 + .3 * Math.sin(t * 2); }
  }
  var S = {
    rig: null, hands: null, H: null, mode: '', put: [], floor: 0, can: null, closed: true, weak: weak,
    get simple() { var s = GAME_SAVE.set.simple; return s === 'on' || s === 'auto' && weak(); },
    open: function () {
      if (S.rig) return Promise.resolve();
      var host = document.getElementById('scene'), rig = Rig.open(host, { look: 'studio', wheel: true, quiet: true, label: 'The picture of the game. Every task also has buttons on the card.', canPoint: function (n) { return !!(S.can && S.can(n)); } }); if (!rig) return Promise.reject(new Error('no3d'));
      S.rig = rig; S.closed = false; Rig.current = { rig: rig }; S.hands = Rig.hands(rig); S.gears = {}; if (S.simple && !/[?&]rigq=/.test(location.search)) rig.level = -1;
      rig.on('frame', function (dt) { if (S.mode === 'walk' && S.walk) { var busy = S.walk.tick(dt || .001); if (busy) rig.wake(220); else pose(S.walk.eye); } });
      rig.on('lost', function () { UI.toast('The picture stopped. It comes back in a moment.'); });
      return window.GAME_OLD ? new Promise(function (ok) { setTimeout(ok, 320); }) : Promise.resolve();   // an old browser measures the room a little later
    },
    /** Take the whole picture away and give the memory back. */
    close: function () {
      if (!S.rig) return; S.closed = true; S.clean(); S.spot = S.mode === 'walk' && S.walk ? { x: S.walk.body.x, z: S.walk.body.z, yaw: S.walk.body.yaw, pitch: S.walk.body.pitch } : null;
      if (S.walk) { S.walk.dispose(); S.walk = null; } if (S.hangar) { S.hangar.dispose(); S.hangar = null; }
      S.rig.world.traverse(function (m) { if (m.isMesh) m.geometry.dispose(); }); for (var n in S.gears) S.gears[n].group.traverse(function (m) { if (m.isMesh) m.geometry.dispose(); });
      S.rig.stop(); S.rig.close(); S.rig = S.hands = S.H = null; S.gears = {}; S.skin = null; S.mode = ''; Rig.current = null; document.getElementById('scene').replaceChildren();
    },
    clean: function () { S.put.reverse().forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); S.put = []; S.can = null; S.car = null; },

    /** Stand in the hangar. at: a place. lead: where Marlow is. */
    walkMode: function (at, lead, things) {
      var rig = S.rig, first = S.mode !== 'walk'; S.clean();
      if (first) { S.drop(); S.deck(false); if (!S.hangar) S.hangar = GAME_HANGAR(S.simple); S.hangar.marlow(lead); rig.light(GAME_HANGAR.light); rig.add(S.hangar.group); rig.cam.rotation.order = 'YXZ'; } else S.hangar.marlow(lead);
      S.lead = lead; S.mode = 'walk'; var world = S.hangar.world(things || []);
      if (!S.walk) {
        var el = document.createElement('div'); el.className = 'g-walk'; document.getElementById('scene').append(el);
        S.walk = Rig.walk({ el: el, world: world, start: at || 'door', tip: ' ', label: 'The hangar. W A S D or the arrow keys walk. Drag to look.', fov: 62, wake: function () { if (S.rig) S.rig.wake(200); }, calm: function () { return Rig.calm(); }, on: { foot: function () { if (S.foot) S.foot(); } }, pose: pose });
      } else { S.walk.el.parentNode.hidden = false; S.walk.set(world); }
      if (at) { var s = S.hangar.spots[at], l = lead && S.near(at, lead) ? S.hangar.lead(lead) : s.look; if (first || S.at !== at) S.walk.put({ at: s.stand, look: l }); else S.walk.put({ x: S.walk.body.x, z: S.walk.body.z, look: l }); S.at = at; }
      if (S.spot) { S.walk.put(S.spot); S.spot = null; }
      rig.wake(600);
    },
    /** Does Marlow stand close enough to look at? */
    near: function (at, lead) { var a = S.hangar.spots[at].stand, b = S.hangar.lead(lead); return b && Math.hypot(a[0] - b[0], a[1] - b[2]) < 16; },
    /** Look at Marlow, or at a point. */
    face: function (p) { if (S.walk && p) S.walk.put({ x: S.walk.body.x, z: S.walk.body.z, look: p }); },

    /** Take the parts on the bench away, with the loose pieces that lie beside them. */
    drop: function () { var H = S.H; if (!H) return; S.rig.remove(H.group); [H.loose, H.cap].forEach(function (o) { if (o && o.parent) o.parent.remove(o); }); S.H = null; },
    /** What the work lies on when it is part of the aircraft: a dark skin panel with rivets and a line of light. */
    deck: function (on) {
      if (!on) { S.rig.scenery(null); return; }
      if (!S.skin) {
        var g = new THREE.Group(), k = Rig.kit(g), y = Rig.Kit.TOP + .02, l = []; k.box(['paint', { color: '#262e35', coat: [.5, .3] }], 34, .16, 17, .5, y - .09, -1, { r: .06 }); k.box(['paint', { color: '#1b2228', coat: [.5, .3] }], 34, 9, .3, .5, y + 3.5, -9.6, { r: .06 });
        for (var i = 0; i < 34; i++) l.push([-15.5 + i, y, 6.4], [-15.5 + i, y, -7.6]); k.many(['steel', { color: '#77848d', rough: .4 }], new THREE.SphereGeometry(.09, 10, 6, 0, 6.3, 0, 1.57), l);
        var glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(.75, 1.25, 1.7), toneMapped: false }), bar = function (W, H, x, Y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(W, H, .05), glow); m.position.set(x, Y, z); g.add(m); }; bar(30, .07, .5, y + .08, -9.4); bar(30, .05, .5, y + 5.4, -9.4); [-11, 12].forEach(function (x) { k.box(['paint', { color: '#323c44', coat: [.5, .3] }], .7, 9, 1, x, y + 3.5, -9.2, { r: .1 }); });
        S.skin = g;
      }
      S.rig.scenery(S.skin);
    },
    /** Put one part in front of you. */
    workMode: function (gear, scene, view) {
      var rig = S.rig; S.clean();
      if (S.mode === 'walk') { S.walk.pause(true); S.walk.el.parentNode.hidden = true; rig.remove(S.hangar.group); S.at = null; rig.cam.rotation.order = 'XYZ'; }
      if (S.mode !== 'work') rig.light(S.bench || 'studio');
      var H = S.gears[gear] || (S.gears[gear] = Rig.Gear[gear]());
      if (S.H !== H) { S.drop(); S.H = H; rig.add(H.group); H.attach(rig); }
      S.mode = 'work'; H.scene(scene[0], scene[1]); var crib = gear === 'tool-control' && scene[0] !== 'wing'; S.deck(!crib); if (S.rig.part('bench')) S.rig.part('bench').visible = crib; rig.settle(); S.floor = Rig.Kit.TOP + .04; rig.cam.fov = 28; rig.cam.updateProjectionMatrix(); S.aim(view);
    },
    aim: function (v) { var wide = innerWidth > 760; S.rig.pad(wide ? { left: 400, right: 0, bottom: 0, top: 0 } : { left: 0, right: 0, top: 50, bottom: Math.round(innerHeight * .46) }); S.rig.jump({ at: [v[0], v[1], v[2]], yaw: v[3], pitch: v[4], dist: v[5] * (wide ? 1.16 : 1) }); }
  };
  var UI = w.GAME_UI; w.GAME_STAGE = S;
})(window);
