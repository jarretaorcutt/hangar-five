/* The hangar of level one, in feet: dark graphite, white, and light. x is east, z is toward the big door, y is up. The aircraft stands with its nose toward you.
   window.GAME_HANGAR(simple) gives {group, light, lights, world(things), marlow(place), goal(id), spots, dispose}. The furniture and the aircraft come from rig/gear/hall.js, Marlow from rig/gear/folk.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var PI = Math.PI;
  /** Where the player stands, and what they look at. stand is on the floor, look is a point in the air. */
  var SPOTS = {
    door: { stand: [2, 27], look: [0, 5, 0] },
    meet: { stand: [3, 17.6], look: [3, 5.2, 13] },
    nose: { stand: [2.2, 15.4], look: [-1.8, 5.1, 12.6] },
    crib: { stand: [-20, 9.6], look: [-25.5, 3.6, 9.6] },
    wing: { stand: [11, -4.6], look: [9.4, 7.2, .4] },
    desk: { stand: [20.6, 11.4], look: [25, 3.4, 11.4] },
    'h-lines': { stand: [11, -4.6], look: [9.4, 7.2, .4] },
    'h-pair': { stand: [4.2, 10.2], look: [1.1, 4.4, 9.4] },
    'h-pin': { stand: [5.8, 5.4], look: [2.6, 4, 2.2] },
    'h-nuts': { stand: [-4.2, 10.2], look: [-1.1, 4.4, 9.2] }
  };
  /** Marlow: x, z and the heading. 0 looks toward the big door. */
  var LEAD = { meet: [3, 13, 0], nose: [-1.8, 12.6, .95], crib2: [-22.4, 13.2, 2.5], desk: [23.4, 15.4, -2.2] };

  /** A soft cone of light in the air. */
  function beam(r, h, color, k, top) {
    var o = new THREE.Mesh(new THREE.CylinderGeometry(top || r * .13, r, h, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, k: { value: k } },
      vertexShader: 'varying float y;varying vec3 n,e;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform vec3 c;uniform float k;varying float y;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*pow(f,2.4)*(.03+.20*y*y*y)*k,1.);}' }));
    o.castShadow = false; o.renderOrder = 5; o.raycast = function () { }; return o;
  }
  var glow = function (r, g, b) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false }); };
  var INK = ['paint', { color: '#1b2126', rough: .6 }], WHITE = ['paint', { color: '#dfe5e8', coat: [.6, .16] }], GRAPH = ['paint', { color: '#2b343b', coat: [.6, .2] }], EDGE = ['steel', { color: '#7d8a93', rough: .35 }];

  /** The open front of the airplane: a plain flat engine on its mount. */
  function engine(k) {
    var P = Rig.Hall.P, s, i;
    k.box(['aluminum', { color: '#aab4bb', rough: .42 }], 1.5, 1.05, 2.5, 0, 0, -1.7, { r: .14 });
    for (s = -1; s < 2; s += 2) for (i = 0; i < 2; i++) { var q = k.at(s * .78, .02, -1.1 - i * 1.15); q.cyl(['aluminum', { color: '#8c979f', rough: .5 }], .4, .8, s * .32, 0, 0, { axis: 'x', seg: 24 }); for (var j = 0; j < 5; j++) q.cyl(['aluminum', { color: '#c4ccd1', rough: .4 }], .53, .045, s * (.05 + j * .15), 0, 0, { axis: 'x', seg: 24 }); q.cyl(GRAPH, .44, .22, s * .84, 0, 0, { axis: 'x', seg: 24 }); q.tube(['steel', { color: '#8d7d6c', rough: .5 }], [[s * .5, -.42, 0], [s * .5, -.85, .15], [s * .2, -1.05, .7]], .1, { bend: .2, seg: 10 }); }
    for (s = -1; s < 2; s += 2) for (i = -1; i < 2; i += 2) k.rod ? k.rod(P.steel, [s * .62, i * .42, -.6], [s * 1.02, i * .7, .06], .07, { seg: 10 }) : 0;
    k.cyl(EDGE, .62, .3, 0, .02, -3.05, { axis: 'z', seg: 32 }); k.box(GRAPH, .9, .5, .5, 0, .78, -1.1, { r: .08 });
    k.box(WHITE, .52, .34, .06, 1.02, .28, -.18, { r: .03 });
    Rig.Hall.prop(k.at(0, 0, -3.3));
  }

  w.GAME_HANGAR = function (simple) {
    var H = Rig.Hall, G = H.gear, root = new THREE.Group(), sheet = H.sheet(), k = H.kit(root, sheet), solids = [], own = [], hold = function (o) { own.push(o); return o; };
    function near(x, z, wx, wz, h) { solids.push({ box: [x - wx / 2, x + wx / 2, z - wz / 2, z + wz / 2], y: [0, h || 8] }); }
    /* ---------- the hall: ribs of light in the dark ---------- */
    var white = hold(glow(1.6, 1.75, 1.9)), blue = hold(glow(.5, .95, 1.5)), dim = hold(glow(.26, .4, .52)), ribs = simple ? [-20, -4, 12] : [-24, -12, 0, 12, 24];
    ribs.forEach(function (z) {
      var pts = [], n = simple ? 14 : 26; for (var i = 0; i <= n; i++) { var a = PI * i / n; pts.push([Math.cos(a) * 34, 1 + Math.pow(Math.sin(a), .8) * 25, z]); }
      k.tube(INK, pts, .5, { bend: 0, seg: 6, steps: n * 2 });
      var line = new THREE.Mesh(hold(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0] * .982, p[1] - .42, p[2]); })), n * 2, .085, 4)), white); root.add(line);
    });
    k.box(INK, 74, 30, .5, 0, 15, -31, { r: .02 }); [-34, 34].forEach(function (x) { k.box(INK, .5, 14, 62, x + (x > 0 ? 1.4 : -1.4), 7, 0, { r: .02 }); });
    k.box(INK, 74, 30, .5, 0, 15, 31, { r: .02 });
    /* the big door at the back, with daylight in its seams */
    for (var i = 0; i < 6; i++) { k.box(GRAPH, 7.6, 17, .3, -20 + i * 8, 8.7, -30.5, { r: .04 }); var seam = new THREE.Mesh(hold(new THREE.PlaneGeometry(.12, 16.6)), i % 2 ? dim : blue); seam.position.set(-16 + i * 8, 8.7, -30.3); if (i < 5) root.add(seam); }
    k.print(20, 2.4, 0, 21, -30.6, 0, function (g, W, HH) { g.clearRect(0, 0, W, HH); H.write(g, 'HANGAR FIVE', W / 2, HH / 2, HH * .8, '#dfeaf2', { max: W }); }, { px: 40, key: 'big', clear: true });
    /* white lines on the floor */
    var paint = hold(new THREE.MeshBasicMaterial({ color: '#8fa3b0', transparent: true, opacity: .34, depthWrite: false })), flat = function (x, z, W, D) { var q = new THREE.Mesh(hold(new THREE.PlaneGeometry(W, D)), paint); q.rotation.x = -PI / 2; q.position.set(x, .02, z); q.raycast = function () { }; root.add(q); };
    [-18, 18].forEach(function (x) { flat(x, 0, .3, 54); }); [-26, 27].forEach(function (z) { flat(0, z, 36, .3); });

    /* ---------- the aircraft ---------- */
    var pl = k.at(0, 0, 0, PI), print = pl.print; pl.print = function () { };   // the sign of the engine's airplane says something else and leans the wrong way
    G.airplane(pl, { cowl: false, color: WHITE, band: ['paint', { color: '#3a464f', coat: [.7, .12] }] }); pl.print = print; engine(pl.at(0, 4.25, -9.1));
    [-1, 1].forEach(function (s) { pl.print(3.5, 1.02, s * (H.FUSE.f ? H.FUSE.f(5.6, 2) + .035 : 1.1), 4.72, 5.6, [0, s * PI / 2 + (s > 0 ? -.115 : .115), 0], function (g, W, HH) { g.fillStyle = '#dfe5e8'; g.fillRect(0, 0, W, HH); H.write(g, 'H5-03', W / 2, HH / 2, HH * .84, '#12181d', { max: W * .94 }); }, { key: 'reg2' }); });
    near(0, 1, 3.8, 24, 6); near(0, 11.4, 2.6, 4, 6); near(-4.2, 1.8, 1, 1.7, 2); near(4.2, 1.8, 1, 1.7, 2); near(0, -11, 11, 4, 5);
    /* panel 12: an open hole under the left wing, and the steps to it. With the nose this way the left wing is on your right. */
    var hole = new THREE.Mesh(hold(new THREE.PlaneGeometry(2.6, 1.3)), hold(new THREE.MeshBasicMaterial({ color: '#04070a' }))); hole.rotation.x = PI / 2; hole.position.set(9.6, 6.62, 2.4); root.add(hole);
    G.ladder(k.at(9.6, 0, -.6, PI), {}); near(9.6, -.6, 2.4, 3.2, 6);

    /* ---------- the tool crib on the left ---------- */
    G.toolboard(k.at(-30, 0, 9.6, PI / 2), {}); near(-30, 9.6, 1.4, 6, 7);
    G.bench(k.at(-25.6, 0, 9.6, PI / 2), {}); near(-25.6, 9.6, 2.7, 6, 3.2);
    G.chest(k.at(-27, 0, 3.6, PI / 2), {}); near(-27, 3.6, 1.8, 2.8, 3.4);
    G.shelf(k.at(-30, 0, 17, PI / 2), {}); near(-30, 17, 1.7, 4, 6.5);
    k.print(6, 1, -32.4, 10.6, 9.6, [0, PI / 2, 0], function (g, W, HH) { g.clearRect(0, 0, W, HH); H.write(g, 'TOOL CRIB', W / 2, HH / 2, HH * .8, '#dfeaf2', { max: W }); }, { px: 60, key: 'crib', clear: true });
    /* ---------- the desk on the right ---------- */
    G.desk(k.at(25.6, 0, 11.4, -PI / 2), {}); near(25.6, 11.4, 2.7, 5, 3); G.stool(k.at(23, 0, 9, 0), {}); near(23, 9, 1.4, 1.4, 2.6);
    k.print(6, 1, 32.4, 10.6, 11.4, [0, -PI / 2, 0], function (g, W, HH) { g.clearRect(0, 0, W, HH); H.write(g, 'PAPERWORK', W / 2, HH / 2, HH * .8, '#dfeaf2', { max: W }); }, { px: 60, key: 'desk', clear: true });
    /* ---------- things that belong in a hangar ---------- */
    if (!simple) { G.compressor(k.at(27, 0, -16, -PI / 2), {}); G.cylinder && G.rack2 && G.rack2(k.at(-30, 0, -8, PI / 2), {}); }
    near(27, -16, 2.6, 5, 5); near(-30, -8, 1.6, 2.6, 4);
    G.extinguisher(k.at(-31.4, 0, 22, PI / 2), {}); near(-31.4, 22, 1.2, 1.4, 5); G.exit(k.at(31.6, 0, 22, -PI / 2), {});
    [[-20, -14], [20, -14], [-20, 22], [20, 22]].forEach(function (p) { G.cone(k.at(p[0], 0, p[1]), {}); near(p[0], p[1], 1, 1, 1.6); });

    Rig.fuse(root);
    root.traverse(function (q) { if (q.isMesh && q.material && q.material.transparent) q.castShadow = false; });
    /* Light is the only color here. The furniture gives up most of its own: a copy of each paint, so the parts on the bench keep theirs. */
    var gray = new Map(), hsl = {};
    root.traverse(function (q) {
      var m = q.material; if (!q.isMesh || !m || Array.isArray(m) || !m.color || !m.isMeshStandardMaterial) return; if (!gray.has(m)) { m.color.getHSL(hsl); var o = m; if (hsl.s > .16) { o = hold(m.clone()); if (m.clearcoat && hsl.h < .06) o.color.set('#8fd3ff'); else o.color.setHSL(.56, .1, Math.min(.72, hsl.l * (hsl.h < .2 ? 1.25 : .8))); } gray.set(m, o); } q.material = gray.get(m);
    });

    /* ---------- cones of light over the places that count ---------- */
    var air = new THREE.Group(); air.userData.keep = true; root.add(air);
    [[0, 6, 9, 24, .55], [-25, 9.6, 5, 15, .6], [25, 11.4, 5, 15, .6], [9.6, -1, 4, 13, .35]].forEach(function (b, i) { if (simple && i > 2) return; var o = beam(b[2], b[3], '#bfe2ff', b[4]); hold(o.geometry); hold(o.material); o.position.set(b[0], b[3] / 2, b[1]); air.add(o); });

    /* ---------- where to go: a ring of light on the floor ---------- */
    var mark = new THREE.Group(); mark.userData.keep = true; mark.visible = false; root.add(mark);
    var ring = new THREE.Mesh(hold(new THREE.RingGeometry(1.05, 1.25, 40)), hold(new THREE.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .95, depthWrite: false, toneMapped: false }))); ring.rotation.x = -PI / 2; ring.position.y = .06; mark.add(ring);
    var ring2 = new THREE.Mesh(ring.geometry, ring.material); ring2.rotation.x = -PI / 2; ring2.position.y = .05; ring2.scale.setScalar(.6); mark.add(ring2);
    var post = beam(1.15, 7, '#8fd3ff', 1.1, 1.15); hold(post.geometry); hold(post.material); post.rotation.x = PI; post.position.y = 3.5; mark.add(post);
    mark.traverse(function (q) { q.raycast = function () { }; });

    /* ---------- Marlow ---------- */
    var man = new THREE.Group(); man.userData.keep = true; root.add(man); man.visible = false;
    function marlow(place) {
      if (!man.children.length) man.add(Rig.Gear.person({ sit: false, fine: simple ? .3 : 1, pose: 'hips', color: '#dfe5e8', pants: '#2b343b', skin: '#a9744f', hair: '#c9ced2', cut: 'short', look: [0, 0] }));
      var p = LEAD[place]; man.visible = !!p; if (p) { man.position.set(p[0], 0, p[1]); man.rotation.y = p[2]; }
      if (man.box) solids.splice(solids.indexOf(man.box), 1); man.box = p ? { at: [p[0], p[1]], r: .8, y: [0, 6] } : null; if (man.box) solids.push(man.box);
    }
    return {
      group: root, spots: SPOTS, marlow: marlow, ring: ring, pillar: post,
      goal: function (id) { var s = SPOTS[id]; mark.visible = !!s; if (s) mark.position.set(s.stand[0], 0, s.stand[1]); },
      lead: function (place) { var p = LEAD[place]; return p ? [p[0], 5.2, p[1]] : null; },
      /** The place as Rig.walk wants it. things: [{id, spot, name, verb, use}] */
      world: function (things) {
        return {
          rooms: [{ id: 'hangar', name: 'The hangar', box: [-34, 34, -30, 30.6], h: 26 }], floors: [{ box: [-34, 34, -30, 30.6], y: 0 }], walls: [], solids: solids.slice(),
          stops: Object.keys(SPOTS).map(function (id) { return { id: id, name: id, at: SPOTS[id].stand, look: SPOTS[id].look }; }),
          things: things.map(function (t) { var s = SPOTS[t.spot]; return { id: t.id, name: t.name, verb: t.verb, at: s.look, stand: s.stand, reach: 7, use: t.use }; })
        };
      },
      dispose: function () { own.forEach(function (o) { if (o.dispose) o.dispose(); }); if (sheet.dispose) sheet.dispose(); root.traverse(function (q) { if (q.isMesh && (q.userData.own || q.geometry)) q.geometry.dispose(); }); }
    };
  };
  w.GAME_HANGAR.light = { sky: '#0a1119', haze: '#121b23', env: .7, exposure: 1.08, key: ['#eaf4ff', 2.6, -.35, 1.25, .7], rim: ['#a9d8ff', 1.1, 1, .5, -.95], hemi: ['#c4dcec', '#1a2127', .62], floor: '#171d22', mirror: .7 };
})(window);
