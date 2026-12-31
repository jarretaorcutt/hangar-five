(function () {
    'use strict';
    const T = THREE, Rig = window.Rig, PI = Math.PI, { form, V, mix, clamp } = Rig, G = Rig.Gear || (Rig.Gear = {});
    const { TOP, text, live, smooth, skinOf, bench, stations } = Rig.Kit;
    const FLAT = [-PI / 2, 0, 0], STEEL = ['steel', { color: '#cdd4d9', rough: .24, dirt: [0, 0, 0, 0] }], DARK = ['steel', { color: '#59626a', rough: .4 }], PRIMER = ['paint', { color: '#a2ab54' }], YEL = '#f2c21a', RUB = c => ['rubber', { color: c }], PL = c => ['plastic', { color: c, rough: .4 }], SKIN = ['paint', { color: '#d3d8da' }];
    const arc = (x, y, r, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const f = a + (b - a) * i / n; return [x + Math.cos(f) * r, y + Math.sin(f) * r]; });
    function bar(L, r1, r2, w, o = {}) {
        const g = o.g || 0, a1 = r1 + g, a2 = r2 + g, h = w + g, f1 = Math.asin(Math.min(1, h / a1)), f2 = Math.asin(Math.min(1, h / a2));
        let top = arc(0, L, a2, -PI / 2 + f2, PI * 1.5 - f2, 22);
        if (o.jaw) {
            const c = PI / 2 - .26, d = Math.asin(o.jaw / a2), i = [Math.cos(c), Math.sin(c)], n = [-i[1], i[0]], at = (u, v) => [u * i[0] + v * n[0], L + u * i[1] + v * n[1]];
            top = [...arc(0, L, a2, -PI / 2 + f2, c - d, 12), at(-o.jaw * .35, -o.jaw), at(-o.jaw * .8, -o.jaw * .4), at(-o.jaw * .8, o.jaw * .4), at(-o.jaw * .35, o.jaw), ...arc(0, L, a2, c + d, PI * 1.5 - f2, 12)];
        }
        return [...top, ...arc(0, 0, a1, PI / 2 + f1, PI * 2.5 - f1, 22)];
    }
    const move = (p, x, y, turn) => p.map(([a, b, r]) => turn ? [x + b, y - a, r || 0] : [x + a, y + b, r || 0]);
    const PLIER = [[-.52, -1.1, .2], [.52, -1.1, .2], [.3, .25, .15], [.16, 1.1, .1], [-.16, 1.1, .1], [-.3, .25, .15]];
    const hexa = (r, t = 0) => Array.from({ length: 6 }, (_, i) => [Math.cos(t + i * PI / 3) * r, Math.sin(t + i * PI / 3) * r]);
    function socket(k, mm, h = .86) {
        const r = mm * .021 + .095, low = Math.min(r, .31);
        k.lathe(STEEL, [[0, h * .42], [r, h * .42, .02], [r, h * .4, .03], [low, h * .32, .03], [low, 0, .03], [0, 0]], 0, 0, 0, { seg: 36 });
        k.plate(STEEL, arc(0, 0, r, 0, 2 * PI * 35 / 36, 35), h * .6, 0, h * .7, 0, { rot: FLAT, bevel: .025, holes: [hexa(mm * .0232)] });
        k.cyl(DARK, mm * .022, .02, 0, h * .43, 0, { bevel: .002 });
        return k;
    }
    const wrench = (k, L, s) => { k.plate(STEEL, bar(L, s * 1.32, s * 1.5, .1, { jaw: s * .74 }), .16, 0, 0, 0, { rot: FLAT, bevel: .035, holes: [Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? s * .78 : s * .88, a = i * PI / 12; return [Math.cos(a) * r, Math.sin(a) * r]; })] }); k.box(['steel', { color: '#aab2b8', rough: .5 }], .13, .02, L * .42, 0, .085, -L * .48, { r: .008 }); return k; };
    function ratchet(k) {
        k.plate(STEEL, arc(0, 0, .42, 0, 2 * PI * 35 / 36, 35), .36, 0, 0, 0, { rot: FLAT, bevel: .06 });
        k.cyl(DARK, .2, .05, 0, .2, 0, { bevel: .02, seg: 30 });
        k.box(DARK, .34, .06, .1, .1, .235, 0, { r: .025 });
        k.cyl(STEEL, .1, 1.5, 1, 0, 0, { axis: 'x', bevel: .02, seg: 22 });
        k.cyl(['steel', { color: '#9aa3aa', rough: .55 }], .17, 2.1, 2.75, 0, 0, { axis: 'x', bevel: .04, seg: 26 });
        for (let i = 0; i < 9; i++)
            k.ring(DARK, .168, .012, 1.95 + i * .2, 0, 0, { axis: 'x', thin: 6, seg: 26 });
        k.box(STEEL, .22, .24, .22, 0, -.28, 0, { r: .02 });
    }
    function extension(k, L) { k.cyl(STEEL, .12, L, L / 2, 0, 0, { axis: 'x', bevel: .02, seg: 22 }); k.cyl(STEEL, .2, .36, .18, 0, 0, { axis: 'x', bevel: .03, seg: 26 }); k.box(STEEL, .24, .2, .2, L + .08, 0, 0, { r: .02 }); k.cyl(['steel', { color: '#8b949b', rough: .6 }], .135, .3, .7, 0, 0, { axis: 'x', seg: 22, bevel: .02 }); }
    function driver(k, color, cross) { k.lathe(['plastic', { color, rough: .25 }], [[0, 0], [.14, 0, .08], [.21, -.16, .08], [.2, -.95, .08], [.13, -1.12, .05], [.17, -1.24, .04], [.1, -1.34, .02], [0, -1.34]], 0, 0, 0, { rot: [0, 0, PI / 2], seg: 20 }); k.cyl(STEEL, .062, 2, 2.3, 0, 0, { axis: 'x', bevel: .01, seg: 16 }); cross ? k.cyl(DARK, .02, .22, 3.38, 0, 0, { rot: [0, 0, -PI / 2], r2: .062, bevel: .004, seg: 14 }) : k.box(STEEL, .24, .03, .15, 3.38, 0, 0, { r: .008 }); }
    function pliers(k, color, cut) {
        for (const s of [1, -1]) {
            const j = cut ? [[0, .2, .02], [s * .3, .26, .1], [s * .27, .62, .12], [s * .03, .92, .03], [0, .9]] : [[0, .2, .02], [s * .26, .24, .1], [s * .15, .62, .1], [s * .055, 1.06, .03], [0, 1.06]];
            k.plate(STEEL, j, .2, 0, 0, 0, { rot: FLAT, bevel: .03 });
            k.tube(RUB(color), [V(s * .1, 0, -.06), V(s * .24, 0, .22), V(s * .4, 0, .6), V(s * .34, 0, 1.06)], d => .075 + .03 * Math.min(1, d * 3), { soft: true, seg: 12 });
        }
        k.cyl(DARK, .25, .24, 0, 0, -.16, { bevel: .04, seg: 30 });
        k.cyl(STEEL, .1, .27, 0, 0, -.16, { bevel: .03, seg: 20 });
    }
    const cloth = (k, color, s, seed = 0) => k.add(skinOf(26, 26, (u, v) => { const x = (u - .5) * s, z = (v - .5) * s * .8, q = 1 - .3 * Math.hypot(u - .5, v - .5); return [x * q + .05 * s * Math.sin(v * 9 + seed), .05 * s + .1 * s * Math.abs(Math.sin(u * 7 + seed + v * 3)) * Math.cos(v * 6 + seed) ** 2 + .06 * s * Math.sin(u * 13 + v * 11 + seed) ** 2, z * q + .05 * s * Math.sin(u * 8 + seed * 2)]; }, null, true), ['cloth', { color, side: T.DoubleSide }]);
    const loose = (k, x, z, a, s = 1) => { const q = k.at(x, .1 * s, z, [0, a, 0]); q.group.scale.setScalar(s); q.lathe(STEEL, [[0, .02], [.1, .02, .02], [.1, -.02], [.055, -.09, .01], [.05, -.42, .01], [0, -.44]], 0, 0, 0, { rot: [0, 0, PI / 2], seg: 18 }); for (let i = 0; i < 7; i++)
        q.ring(DARK, .05, .008, .14 + i * .04, 0, 0, { axis: 'x', thin: 5, seg: 14 }); return q; };
    const SOCK = [8, 10, 11, 12, 13, 14, 17], WR = [[2.35, .18], [2.5, .194], [2.65, .208], [2.8, .222], [2.95, .236], [3.1, .25]], WX = [-5.02, -4.42, -3.79, -3.12, -2.41, -1.66], WN = ['10', '11', '12', '13', '14', '17'];
    Rig.ToolControl = { DRAWER: { wrenches: 6, sockets: 7, drive: 3, drivers: 2, pliers: 2, all: 20 } };
    G['tool-control'] = () => {
        const S = {}, H = { S }, out = Rig.gear((k, part) => {
            const bn = bench(part);
            bn.group.userData.keep = true;
            H.bench = bn.group;
            const st = stations(part, S);
            {
                const s = st('drawerSet', .2, 0, 0), d = s.part('drawer'), red = ['gloss', { color: '#a9181f' }];
                d.box(red, 11.3, .1, 5.8, 0, .06, 0, { r: .03 });
                for (const z of [-2.82, 2.82])
                    d.box(red, 11.3, .82, .14, 0, .45, z, { r: .05 });
                for (const x of [-5.58, 5.58])
                    d.box(red, .14, .82, 5.5, x, .45, 0, { r: .05 });
                d.box(['aluminum', { color: '#c9d0d4' }], 10.6, .2, .2, 0, .62, 2.98, { r: .07 });
                d.box(PL(YEL), 11, .16, 5.5, 0, .2, 0, { r: .02 });
                const sx = i => -.95 + i * .94, wx = i => WX[i], holes = [];
                SOCK.forEach((m, i) => holes.push(arc(sx(i), 1.85, m * .021 + .155, 0, 2 * PI * 31 / 32, 31)));
                WR.forEach(([L, q], i) => holes.push(move(bar(L, q * 1.32, q * 1.5, .1, { g: .05 }), wx(i), -1.95)));
                holes.push(move(bar(3.75, .42, .17, .17, { g: .06 }), -.95, .72, 1), [[3.55, .42, .1], [5.2, .42, .1], [5.2, .95, .1], [3.55, .95, .1]], [[-1.25, -.32, .1], [1.95, -.32, .1], [1.95, .18, .1], [-1.25, .18, .1]], [[-1.25, -1.13, .12], [2.35, -1.13, .12], [2.35, -.6, .12], [-1.25, -.6, .12]], [[-1.25, -1.98, .12], [2.35, -1.98, .12], [2.35, -1.45, .12], [-1.25, -1.45, .12]], move(PLIER, 3.12, -1.05), move(PLIER, 4.5, -1.05));
                d.plate(['foam', { color: '#23272b' }], form.rect(11, 5.5, .05), .42, 0, .48, 0, { rot: FLAT, bevel: .02, holes });
                d.print(Rig.print(2200, 1100, (g, w, h) => { g.clearRect(0, 0, w, h); const X = x => (x + 5.5) * 200, Y = y => (2.75 - y) * 200; SOCK.forEach((m, i) => text(g, String(m), X(sx(i)), Y(1.22), 44, '#ffffff', { a: 'center', w: 800 })); WR.forEach((_, i) => text(g, WN[i], X(wx(i)), Y(-2.55), 38, '#ffffff', { a: 'center', w: 800 })); text(g, 'DRAWER 3', X(-5.2), Y(2.45), 48, '#ffffff', { w: 800 }); text(g, 'KIT 07', X(-5.2), Y(2.12), 34, '#c4ccd2'); text(g, 'Designed by J. A. Orcutt', X(5.3), Y(-2.58), 26, '#8e989f', { a: 'right' }); }, { transparent: true }), 11, 5.5, 0, .695, 0, FLAT);
                const y = .3;
                H.sock = {};
                SOCK.forEach((m, i) => { const p = s.part('sock' + m, sx(i), y, -1.85); p.group.userData.keep = true; socket(p, m); H.sock[m] = p.group; });
                WR.forEach(([L, q], i) => wrench(s.part('wr' + i, wx(i), .66, 1.95), L, q));
                ratchet(s.part('dRatchet', -.95, .7, -.72));
                extension(s.part('dExtS', 3.72, .62, -.685), 1.25);
                extension(s.part('dExtL', -1.12, .62, .07), 2.85);
                driver(s.part('dCross', -1.15, .66, .865), '#d8352c', true);
                driver(s.part('dFlat', -1.15, .66, 1.715), '#2668b8');
                pliers(s.part('dNose', 3.12, .66, 1.05), '#1f56a6');
                pliers(s.part('dCut', 4.5, .66, 1.05), '#c9302a', true);
                s.part('pocket10', sx(1), .29, -1.85).cyl(PL(YEL), .36, .02, 0, 0, 0, { bevel: .002, seg: 32 });
                H.slot = m => V(.2 + sx(SOCK.indexOf(m)), TOP + .04 + y, -1.85);
                const l = s.part('loose10');
                l.group.userData.keep = true;
                socket(l, 10);
                H.loose = l.group;
            }
            {
                const s = st('boardSet', .3, 0, -1.2), b = s.at(0, .1, 0, [-.1, 0, 0]), p = b.part('shadowBoard');
                p.box(['paint', { color: '#eef1f2' }], 9.6, 5.3, .14, 0, 2.75, 0, { r: .04 });
                for (const y of [.08, 5.42])
                    p.box(['aluminum', { color: '#9ba6ad' }], 9.8, .16, .26, 0, y, .02, { r: .05 });
                for (const x of [-4.85, 4.85])
                    p.box(['aluminum', { color: '#9ba6ad' }], .16, 5.5, .26, x, 2.75, .02, { r: .05 });
                for (const x of [-3.6, 3.6])
                    p.box(DARK, .3, .12, 2.6, x, .02, .5, { r: .04 });
                const X = [-3.75, -1.95, -.2, 1.6, 3.6], Y = 3.25, AW = [[-.2, -1.45, .15], [.2, -1.45, .15], [.13, .35, .12], [.44, .62, .12], [.48, .98, .1], [.24, 1.36, .08], [.08, 1.3, .03], [.13, .92, .04], [-.18, .84, .03], [-.2, 1.36, .06], [-.44, 1.22, .08], [-.46, .74, .06], [-.34, .5, .08], [-.13, .3, .12]], SN = [[-.62, -1.4, .12], [-.4, -1.46, .1], [-.06, -.1, .1], [.06, -.1, .1], [.4, -1.46, .1], [.62, -1.4, .12], [.3, .2, .15], [.2, .5, .1], [.12, 1.4, .05], [-.12, 1.4, .05], [-.2, .5, .1], [-.3, .2, .15]], SQ = [[-.6, -1.3], [-.28, -1.3], [-.28, 1], [.75, 1], [.75, 1.32], [-.6, 1.32]];
                const shapes = [[X[0], Y, [form.rect(.3, 2.7, .1, 0, -.15), form.rect(1.5, .5, .12, 0, 1.2)]], [X[1], Y, [form.rect(.3, 2.7, .1, 0, -.15), form.rect(1.2, .74, .1, 0, 1.15)]], [X[2], Y, [AW]], [X[3], Y, [SN]], [X[4], Y, [SQ]]];
                p.print(Rig.print(2000, 1100, (g, w, h) => {
                    g.clearRect(0, 0, w, h);
                    const Q = x => (x + 4.8) * w / 9.6, R = y => (5.4 - y) * h / 5.3, u = w / 9.6;
                    g.fillStyle = g.strokeStyle = '#1e5b9b';
                    g.lineJoin = 'round';
                    g.lineWidth = .12 * u;
                    for (const [x, y, l] of shapes)
                        for (const o of l) {
                            g.beginPath();
                            trace2(o).forEach(([a, c], i) => i ? g.lineTo(Q(x + a), R(y + c)) : g.moveTo(Q(x + a), R(y + c)));
                            g.closePath();
                            g.fill();
                            g.stroke();
                        }
                    g.lineWidth = .3 * u;
                    g.lineCap = 'round';
                    g.beginPath();
                    [[-3.4, .62], [-1.9, .62], [-1.9, 1.12], [-.5, 1.12], [-.5, .62], [1.4, .62]].forEach(([a, c], i) => i ? g.lineTo(Q(a), R(c)) : g.moveTo(Q(a), R(c)));
                    g.stroke();
                    ['HAMMER', 'MALLET', 'ADJ. WRENCH', 'SNIPS', 'SQUARE'].forEach((t, i) => text(g, t, Q(X[i]), R(1.52), 34, '#1b2a35', { a: 'center', w: 800 }));
                    text(g, 'SPEED HANDLE', Q(-1), R(.3), 30, '#1b2a35', { a: 'center', w: 800 });
                    text(g, 'NUMBER TAGS', Q(3.35), R(1.2), 30, '#1b2a35', { a: 'center', w: 800 });
                }, { transparent: true }), 9.6, 5.3, 0, 2.75, .075);
                const ha = b.part('bdHammer', X[0], Y, .32);
                ha.lathe(['wood', { color: '#c89a5e' }], [[0, 1.2], [.1, 1.2], [.09, .4, .1], [.14, -.6, .2], [.13, -1.45, .08], [0, -1.5]], 0, 0, 0, { seg: 18 });
                ha.cyl(STEEL, .22, .5, -.42, 1.2, 0, { axis: 'x', bevel: .05, seg: 28 });
                ha.box(STEEL, .6, .3, .3, 0, 1.2, 0, { r: .08 });
                ha.ball(STEEL, .24, .48, 1.2, 0, { seg: 24 });
                const ma = b.part('bdMallet', X[1], Y, .4);
                ma.lathe(['wood', { color: '#c89a5e' }], [[0, 1.2], [.11, 1.2], [.1, .4, .1], [.15, -.6, .2], [.14, -1.45, .08], [0, -1.5]], 0, 0, 0, { seg: 18 });
                ma.cyl(RUB('#24282b'), .36, 1.2, 0, 1.15, 0, { axis: 'x', bevel: .07, seg: 36 });
                const sq = b.part('bdSquare', X[4], Y, .13);
                sq.plate(STEEL, SQ.map(([a, c]) => [a, c, .02]), .06, 0, 0, 0, { bevel: .01 });
                sq.box(DARK, .34, 1.6, .2, -.44, -.5, 0, { r: .03 });
                const sp = b.part('bdSpeed', 0, 0, .26);
                sp.tube(STEEL, [[-3.4, .62, 0], [-1.9, .62, 0], [-1.9, 1.12, 0], [-.5, 1.12, 0], [-.5, .62, 0], [1.4, .62, 0]], .09, { bend: .2, seg: 14 });
                sp.cyl(PL('#c23a2e'), .16, .8, -1.2, 1.12, 0, { axis: 'x', bevel: .04, seg: 22 });
                sp.cyl(['wood', { color: '#8b5e34' }], .2, .7, -3.2, .62, 0, { axis: 'x', bevel: .08, seg: 22 });
                sp.box(STEEL, .26, .2, .2, 1.5, .62, 0, { r: .02 });
                for (const [n, x] of [['shadowAdj', X[2]], ['shadowSnips', X[3]]]) {
                    const q = b.part(n, x, Y, .09);
                    q.plate(PL('#1e5b9b'), n === 'shadowAdj' ? AW : SN, .02, 0, 0, 0, { bevel: .004 });
                    q.cyl(STEEL, .05, .24, -.02, .35, .1, { axis: 'z', bevel: .01, seg: 12 });
                }
                const tag = (q, n) => { q.cyl(['brass', { color: '#d9b25a', rough: .35 }], .33, .05, 0, -.3, 0, { axis: 'z', bevel: .012, seg: 40 }); q.ring(STEEL, .1, .016, 0, .03, 0, { axis: 'z', thin: 6, seg: 18 }); q.print(Rig.print(160, 160, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, n, w / 2, h / 2 + 4, 92, '#3a2a08', { a: 'center', w: 800 }); }, { transparent: true }), .5, .5, 0, -.3, .028); };
                tag(b.part('tagOn', X[3] - .02, Y + .28, .24), '14');
                for (let i = 0; i < 6; i++) {
                    const q = b.part('tags' + i, 2.35 + (i % 3) * .95, .88 - Math.floor(i / 3) * .02 - (i > 2 ? .0 : 0), .2);
                    if (i < 3)
                        tag(q, ['21', '22', '23'][i]);
                }
            }
            {
                const s = st('traySet', .5, 0, .2), t = s.part('tray'), g = PL('#2d5f86');
                t.box(g, 6.6, .1, 4.2, 0, .07, 0, { r: .04 });
                for (const z of [-2.06, 2.06])
                    t.box(g, 6.6, .85, .12, 0, .45, z, { r: .05 });
                for (const x of [-3.26, 3.26])
                    t.box(g, .12, .85, 4.1, x, .45, 0, { r: .05 });
                t.box(['foam', { color: '#24292d' }], 6.3, .16, 3.9, 0, .2, 0, { r: .03 });
                t.box(g, .08, .6, 3.9, 1.1, .42, 0, { r: .03 });
                const lid = t.at(0, .88, -2.1, [-1.92, 0, 0]);
                lid.box(['plastic', { color: '#9cc3d6', rough: .15 }], 6.6, .07, 4.1, 0, 0, 2.05, { r: .03 });
                for (const x of [-2.2, 2.2])
                    lid.box(DARK, .5, .16, .2, x, 0, 0, { r: .04 });
                ratchet(s.part('tRatchet', -2.65, .5, -1.2));
                const so = s.part('tSocket', -2.4, .28, -.05);
                socket(so, 10);
                const f = s.part('tLight', -2.7, .5, 1.2);
                f.cyl(['aluminum', { color: '#2b3035' }], .19, 2.2, 1.3, 0, 0, { axis: 'x', bevel: .04, seg: 28 });
                f.cyl(['aluminum', { color: '#2b3035' }], .3, .5, 2.6, 0, 0, { axis: 'x', bevel: .05, seg: 32 });
                f.cyl('lens', .25, .03, 2.87, 0, 0, { axis: 'x', bevel: .005, seg: 30 });
                f.cyl(RUB('#c23a2e'), .1, .06, .2, 0, 0, { axis: 'x', seg: 18 });
                const j = s.part('tJar', 2.2, .3, -.95);
                j.cyl(['glass', {}], .68, .8, 0, .42, 0, { bevel: .05, seg: 40 });
                for (let i = 0; i < 9; i++)
                    loose(j, Math.cos(i * 2.1) * .3 - .15, Math.sin(i * 2.1) * .32, i * 1.3, .8).group.position.y = .08 + (i % 3) * .12;
                j.cyl(PL('#e7e9ea'), .72, .18, 0, .9, 0, { bevel: .05, seg: 40 });
                const ke = s.part('tKeys', 2.15, .36, .95);
                ke.ring(STEEL, .3, .03, 0, .03, 0, { axis: 'y', thin: 8, seg: 36 });
                [[.2, ['brass', { color: '#d8b45c' }]], [1.5, STEEL], [2.7, ['brass', { color: '#c79a3e' }]]].forEach(([a, m], i) => { const q = ke.at(Math.cos(a) * .3, .03 + i * .02, -Math.sin(a) * .3, [0, a, 0]); q.plate(m, [...arc(.3, 0, .24, .5, 2 * PI - .5, 16), [.62, -.09], [.95, -.09], [1, -.02], [.94, .03], [.88, 0], [.82, .05], [.76, .01], [.7, .06], [.62, .09]], .04, 0, 0, 0, { rot: FLAT, bevel: .008, holes: [[.16, 0, .06]] }); });
                ke.box(PL('#2f8a4b'), .5, .09, .32, -.42, .04, .14, { r: .04, rot: [0, .4, 0] });
                const c = s.part('jobCard', 4.6, .05, .3, [0, -.12, 0]);
                c.box(['paper', { color: '#f4f1e6' }], 2, .03, 2.9, 0, 0, 0, { r: .01 });
                c.print(Rig.print(800, 1160, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, 'JOB CARD', 50, 80, 70, '#16212b', { w: 800 }); text(g, 'Open panel 12, left wing', 50, 170, 50); text(g, 'TAKE TO THE AIRCRAFT', 50, 290, 46, '#b5161c', { w: 800 }); ['Ratchet, 3/8 drive', 'Socket, 10 mm', 'Flashlight', 'Jar for the screws'].forEach((t, i) => { const y = 390 + i * 110; g.strokeStyle = '#16212b'; g.lineWidth = 5; g.strokeRect(52, y - 26, 50, 50); text(g, t, 130, y + 2, 54); }); text(g, 'ITEMS: 4', 50, 860, 60, '#16212b', { w: 800 }); text(g, 'Designed by J. A. Orcutt', 50, 1100, 36, '#5b6770'); }), 1.94, 2.82, 0, .018, 0, FLAT);
            }
            {
                const s = st('wingSet', .3, 0, 0), w = s.part('wing');
                for (const x of [-4, 4])
                    w.box(['foam', { color: '#31383d' }], .9, .3, 4.6, x, .12, 0, { r: .06 });
                w.box(PRIMER, 11.4, .07, 5.6, 0, .32, 0, { r: .02 });
                w.plate(SKIN, form.rect(11.6, 5.8, .08), .07, 0, 1.95, 0, { rot: FLAT, bevel: .015, holes: [form.rect(8.4, 3.5, .45, 0, .35), ...ringOf(8.4, 3.5, .35).map(([x, y]) => [x, y, .05])] });
                for (const z of [-2.8, 2.8])
                    w.box(SKIN, 11.5, 1.6, .07, 0, 1.13, z, { r: .02 });
                for (const x of [-5.7, 5.7])
                    w.box(SKIN, .07, 1.6, 5.6, x, 1.13, 0, { r: .02 });
                w.plate(PRIMER, [[-5.6, -.8], [5.6, -.8], [5.6, .76], [-5.6, .76]], .07, 0, 1.13, -2.35, { bevel: .01 });
                w.box(PRIMER, 11.2, .07, .35, 0, 1.86, -2.2, { r: .01 });
                const st1 = z => { w.box(PRIMER, 11.2, .42, .05, 0, .56, z, { r: .01 }); w.box(PRIMER, 11.2, .05, .28, 0, .76, z - .12, { r: .01 }); w.box(PRIMER, 11.2, .05, .28, 0, .38, z + .12, { r: .01 }); };
                st1(-.95);
                st1(.55);
                const rib = x => { w.plate(PRIMER, form.rect(4.6, 1.5, .05), .06, x, 1.1, 0, { rot: [0, PI / 2, 0], bevel: .01, holes: [[-1.25, .12, .42], [.15, .2, .36], [1.4, .12, .42]] }); w.box(PRIMER, .32, .05, 4.6, x + .13, 1.84, 0, { r: .01 }); };
                rib(-3.1);
                rib(3.3);
                const riv = [];
                for (const z of [-.95, .55])
                    for (let i = 0; i < 30; i++)
                        riv.push([-5.4 + i * .37, .79, z - .16, 0, 0, 0, 1, 1, 1]);
                for (let i = 0; i < 30; i++)
                    riv.push([-5.4 + i * .37, 1.55, -2.3, PI / 2, 0, 0, 1, 1, 1]);
                w.many(['aluminum', { color: '#b9b27a' }], new T.SphereGeometry(.045, 10, 6, 0, 2 * PI, 0, PI / 2), riv);
                const tube = ['aluminum', { color: '#cfd5d8', rough: .3 }], blue = ['aluminum', { color: '#2b5ca8', rough: .32 }], nut = (q, x) => { q.lathe(blue, [[0, .22], [.27, .22, .05], [.27, -.12, .04], [.2, -.2, .02], [0, -.2]], x, 0, 0, { rot: [0, 0, -PI / 2], seg: 6 }); q.cyl(blue, .17, .34, x + .36, 0, 0, { axis: 'x', seg: 22, bevel: .02 }); for (let i = 0; i < 5; i++)
                    q.ring(blue, .17, .014, x + .26 + i * .055, 0, 0, { axis: 'x', thin: 5, seg: 22 }); };
                [[-1.62, 1.42, 'lineTop'], [-.5, 1.05, 'lineOpen'], [.75, 1.25, 'lineLow']].forEach(([z, y, n], i) => { const q = s.part(n, 0, y, z), e = [1.3, .2, 1.5][i]; q.tube(tube, [[-5.3, 0, 0], [e - .6, 0, 0]], .13, { seg: 18 }); nut(q, e - .45); if (n === 'lineOpen')
                    q.cyl(PL('#0d1012'), .11, .02, e + .09, 0, 0, { axis: 'x', seg: 20, bevel: .002 }); for (const x of [-2.4, -.9])
                    q.sleeve(['rubber', { color: '#39424a' }], .2, .18, .07, x, 0, 0, { axis: 'x', seg: 20 }); });
                const cap = q => { q.sleeve(['plastic', { color: '#d5222a', rough: .35 }], .25, .42, .05, 0, 0, 0, { axis: 'x', seg: 30, bevel: .02 }); q.cyl(['plastic', { color: '#d5222a', rough: .35 }], .25, .07, .2, 0, 0, { axis: 'x', seg: 30, bevel: .02 }); q.box(['plastic', { color: '#d5222a', rough: .35 }], .05, .42, .2, .24, .24, 0, { r: .02 }); };
                cap(s.part('capTop', 1.33, 1.42, -1.62));
                cap(s.part('capLow', 1.53, 1.25, .75));
                const cl = s.part('capOn', .23, 1.05, -.5);
                cl.group.userData.keep = true;
                cap(cl);
                H.capOn = cl.group;
                const lo = s.part('cap');
                lo.group.userData.keep = true;
                cap(lo);
                H.cap = lo.group;
                H.capSpots = { open: V(.53, TOP + 1.09, -.5), low: V(1.83, TOP + 1.29, .75), hole: V(3.6, TOP + 1.3, .15) };
                const sock = s.part('lostSocket', 2.05, .52, -1.72);
                sock.group.userData.keep = true;
                H.lost = sock.group;
                const lie = sock.at(0, 0, 0, [0, .5, PI / 2]);
                socket(lie, 10);
                const ch = s.part('chips');
                ch.group.userData.keep = true;
                H.chips = ch.group;
                for (let i = 0; i < 34; i++) {
                    const x = -.3 + Math.sin(i * 2.4) * 1.5 * ((i % 7) / 7 + .2), z = -.1 + Math.cos(i * 3.1) * .3, q = ch.at(x + .6, .4, z, [0, i, 0]);
                    q.helix(['aluminum', { color: '#e6eaec', rough: .2 }], .035 + .012 * (i % 3), .06, 1.4 + (i % 4) * .5, .012, 0, 0, 0);
                }
                for (let i = 0; i < 3; i++)
                    ch.wire(['steel', { color: '#d9dee1' }], [V(1.3 + i * .3, .42, .15), V(1.5 + i * .3, .46, -.05), V(1.75 + i * .25, .42, .1 + i * .1)], .016, { seg: 6 });
                const mi = s.part('mirror', 1.15, 2.5, -.2);
                mi.group.userData.keep = true;
                H.mirror = mi.group;
                const face = live(700, 700, (g, W, h, q) => {
                    var _a;
                    const v = (_a = q.v) !== null && _a !== void 0 ? _a : 0, off = (v - 42) * 15;
                    g.save();
                    g.beginPath();
                    g.arc(W / 2, h / 2, W / 2, 0, 7);
                    g.clip();
                    g.fillStyle = '#4d5228';
                    g.fillRect(0, 0, W, h);
                    const Y = y => h / 2 + y - off;
                    const band = (y, H2, c) => { g.fillStyle = c; g.fillRect(0, Y(y), W, H2); };
                    band(-820, 330, '#8c9448');
                    band(-490, 26, '#c2ca78');
                    band(-464, 300, '#7c8440');
                    band(-164, 60, '#333718');
                    band(-104, 250, '#98a04c');
                    band(146, 34, '#c9d180');
                    band(180, 500, '#6d7438');
                    g.fillStyle = '#c9c184';
                    for (const y of [-660, -420, 220, 420])
                        for (let i = 0; i < 8; i++) {
                            g.beginPath();
                            g.arc(40 + i * 92, Y(y), 13, 0, 7);
                            g.fill();
                        }
                    const sx = W * .52, sy = Y(62);
                    g.fillStyle = 'rgba(20,22,8,.55)';
                    g.beginPath();
                    g.ellipse(sx + 20, sy + 66, 125, 20, 0, 0, 7);
                    g.fill();
                    const gr = g.createLinearGradient(0, sy - 62, 0, sy + 62);
                    gr.addColorStop(0, '#7e888f');
                    gr.addColorStop(.3, '#f5f8f9');
                    gr.addColorStop(.6, '#aeb7bd');
                    gr.addColorStop(1, '#5a636a');
                    g.fillStyle = gr;
                    g.beginPath();
                    g.roundRect(sx - 120, sy - 56, 130, 112, 14);
                    g.fill();
                    g.beginPath();
                    g.roundRect(sx + 4, sy - 64, 110, 128, 16);
                    g.fill();
                    g.fillStyle = '#23282c';
                    g.beginPath();
                    g.ellipse(sx + 108, sy, 20, 52, 0, 0, 7);
                    g.fill();
                    text(g, '10', sx - 58, sy + 4, 50, '#2c3338', { a: 'center', w: 800 });
                    const b = g.createRadialGradient(W / 2, h / 2, W * .12, W / 2, h / 2, W * .5);
                    b.addColorStop(0, 'rgba(255,248,214,.1)');
                    b.addColorStop(.5, 'rgba(10,12,6,.12)');
                    b.addColorStop(1, 'rgba(6,8,4,.88)');
                    g.fillStyle = b;
                    g.fillRect(0, 0, W, h);
                    g.restore();
                }, { glow: .5 });
                H.look = v => { var _a; H.angle = v; face.set({ v }); H.disc.rotation.x = -.75 + (v - 38) * .006; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
                const di = mi.at(0, 0, 0);
                di.group.userData.keep = true;
                H.disc = di.group;
                di.cyl(DARK, 1.06, .1, 0, 0, -.05, { axis: 'z', seg: 64, bevel: .03 });
                di.ring(STEEL, 1.03, .045, 0, 0, .01, { axis: 'z', seg: 64, thin: 10 });
                di.add(new T.CircleGeometry(1, 72), face.m, 0, 0, .012);
                mi.ball(STEEL, .13, 1.12, .02, -.02, { seg: 20 });
                mi.tube(STEEL, [V(1.12, .02, -.02), V(1.9, .3, -.15), V(3.4, .95, -.5)], .05, { soft: true, seg: 14 });
                mi.tube(RUB('#23282c'), [V(3.1, .82, -.43), V(4.6, 1.45, -.8)], .13, { soft: true, seg: 18 });
                const ho = s.part('handover');
                ho.group.userData.keep = true;
                H.hand = ho.group;
                const bag = ho.part('bag', -2.35, 1.99, 2.15, [0, .12, 0]);
                bag.box(['plastic', { color: '#e9eef0', rough: .15 }], 1.5, .24, 1, 0, .13, 0, { r: .11, s: 4 });
                for (let i = 0; i < 7; i++)
                    loose(bag, -.45 + (i % 4) * .28, -.2 + (i % 3) * .2, i * 1.7, .8).group.position.y = .09;
                bag.box(PL('#d5222a'), 1.5, .06, .1, 0, .16, -.48, { r: .02 });
                const bl = live(460, 220, (g, w, h, o) => { g.fillStyle = '#fff7d8'; g.fillRect(0, 0, w, h); text(g, 'PANEL 12', 24, 64, 64, '#16212b', { w: 800 }); text(g, o.t || '18 SCREWS', 24, 152, 56); });
                H.bagText = t => bl.set({ t });
                bag.print(bl.m, .95, .45, .02, .262, .15, FLAT);
                const ls = ho.part('looseScrews', .45, 1.99, 2.2);
                ls.group.userData.keep = true;
                H.screws = () => ls.group;
                [[0, 0, .4], [.42, .18, 2.1], [.2, -.28, 4.2], [.8, -.1, 5.3], [-.35, .22, 1.2]].forEach(([x, z, a]) => loose(ls, x, z, a, 1.15));
                const tt = ho.part('closedTray', 3.45, 1.99, 2.15);
                tt.box(PL('#2d5f86'), 1.9, .42, .95, 0, .22, 0, { r: .07 });
                tt.box(['plastic', { color: '#9cc3d6', rough: .15 }], 1.94, .1, .99, 0, .47, 0, { r: .04 });
                for (const x of [-.5, .5])
                    tt.box(DARK, .2, .22, .06, x, .4, .5, { r: .02 });
                tt.print(Rig.print(460, 160, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'KIT 07: 4 OF 4', w / 2, h / 2, 54, '#12222e', { a: 'center', w: 800 }); }, { transparent: true }), 1.5, .52, 0, .525, 0, FLAT);
                const pl = ho.part('placard', 4.95, 2, -.7, [0, -.12, 0]);
                pl.box(PL('#f3c623'), .95, 1.25, .06, 0, .68, 0, { r: .03, rot: [-.35, 0, 0] });
                pl.print(Rig.print(300, 400, (g, w, h) => { g.fillStyle = '#f3c623'; g.fillRect(0, 0, w, h); text(g, 'WORK', w / 2, 110, 80, '#16212b', { a: 'center', w: 800 }); text(g, 'OPEN', w / 2, 200, 80, '#16212b', { a: 'center', w: 800 }); text(g, 'Panel 12', w / 2, 310, 48, '#16212b', { a: 'center' }); }), .88, 1.17, 0, .69, .034, [-.35, 0, 0]);
                pl.box(DARK, .9, .06, .7, 0, .06, -.2, { r: .02 });
            }
            {
                const s = st('cardsSet', .6, 0, -.6), b = s.at(0, .1, 0, [-.12, 0, 0]), p = b.part('cardBoard');
                p.box(['gloss', { color: '#f3f5f5' }], 8.2, 5, .12, 0, 2.6, 0, { r: .03 });
                for (const y of [.08, 5.12])
                    p.box(['aluminum', { color: '#b4bdc2' }], 8.4, .18, .2, 0, y, .02, { r: .05 });
                for (const x of [-4.12, 4.12])
                    p.box(['aluminum', { color: '#b4bdc2' }], .18, 5.2, .2, x, 2.6, .02, { r: .05 });
                p.box(['aluminum', { color: '#b4bdc2' }], 3, .08, .45, 0, .12, .25, { r: .03 });
                for (const [x, c] of [[-.7, '#c8282b'], [.5, '#1f56a6']])
                    p.cyl(PL(c), .09, 1, x, .25, .28, { axis: 'x', bevel: .03, seg: 18 });
                for (const x of [-3, 3])
                    p.box(DARK, .3, .12, 2.4, x, 0, .4, { r: .04 });
                p.print(Rig.print(1600, 220, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, '10 mm SOCKET MISSING', w / 2, h / 2, 102, '#b5161c', { a: 'center', w: 800 }); }, { transparent: true }), 5.8, .8, 0, 4.5, .065);
                H.cardNo = {};
                [['cardSearch', 'SEARCH', 'with a light and a mirror', '#e7b63a', -2, 3.05], ['cardStop', 'STOP WORK', 'in the whole area', '#d8433a', 2, 3.05], ['cardWrite', 'WRITE IT DOWN', 'what, where, how searched', '#4b9a62', -2, 1.35], ['cardTell', 'TELL THE LEAD', 'right away', '#3b78b8', 2, 1.35]].forEach(([n, a, c, col, x, y]) => { const q = b.part(n, x, y, .1); q.box(['paper', { color: '#fbfaf4' }], 3.6, 1.45, .04, 0, 0, 0, { r: .015 }); const f = live(1080, 435, (g, w, h, o) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, 190, h); if (o.n)
                    text(g, String(o.n), 95, h / 2 + 8, 190, '#ffffff', { a: 'center', w: 800 }); text(g, a, 230, 165, 92, '#16212b', { w: 800 }); text(g, c, 232, 290, 56, '#46535c'); }); q.print(f.m, 3.56, 1.42, 0, 0, .023); for (const u of [-1.6, 1.6])
                    q.cyl(DARK, .11, .08, u, .58, .05, { axis: 'z', bevel: .02, seg: 22 }); H.cardNo[n] = f; });
            }
            {
                const s = st('inletSet', .6, -TOP - .04, 0), q = s.at(0, 3.25, 0), n = q.part('nacelle'), R0 = [PI / 2, 0, 0];
                n.lathe(['aluminum', { color: '#e2e6e8', rough: .16 }], [[2.16, .55], [2.2, 1.35, .16], [2.32, 1.62, .12], [2.5, 1.35, .16], [2.62, .75]], 0, 0, 0, { rot: R0, seg: 96 });
                n.lathe(['gloss', { color: '#eceff0' }], [[2.62, .75], [2.78, -.4, 1], [2.8, -2.6], [2.7, -2.7]], 0, 0, 0, { rot: R0, seg: 96 });
                const li = q.part('liner');
                li.lathe(['aluminum', { color: '#9ea8ad', rough: .5 }], [[2.12, -1.3], [2.16, .55]], 0, 0, 0, { rot: R0, seg: 96 });
                for (let i = 0; i < 4; i++)
                    li.ring(['aluminum', { color: '#7b868c', rough: .5 }], 2.125 + .008 * i, .012, 0, 0, -1 + i * .42, { axis: 'z', thin: 6, seg: 96 });
                q.cyl(PL('#0c0f11'), 2.1, .06, 0, 0, -1.32, { axis: 'z', seg: 64 });
                const fan = q.part('fan', 0, 0, -.55);
                fan.group.userData.keep = true;
                H.fan = fan.group;
                const blade = skinOf(16, 18, (u, v) => { const r = .55 + u * 1.54, tw = mix(.35, 1.12, Math.pow(u, .8)), c = mix(.36, .52, Math.sin(u * 2.4)), a = v * 2 * PI, x = Math.cos(a) * c * .5, t = Math.sin(a) * mix(.05, .02, u) * (1 + .5 * Math.cos(a)), cam = -.06 * (1 - (x / c * 2) ** 2), y = t + cam, sw = .05 * Math.sin(u * PI); return [x * Math.sin(tw) - y * Math.cos(tw) + sw, r, x * Math.cos(tw) + y * Math.sin(tw)]; });
                fan.many(['steel', { color: '#aab4bb', rough: .3, side: T.DoubleSide }], blade, Array.from({ length: 24 }, (_, i) => [0, 0, 0, 0, 0, i / 24 * 2 * PI, 1, 1, 1]));
                fan.cyl(DARK, .6, .5, 0, 0, 0, { axis: 'z', seg: 48, bevel: .02 });
                const sp = q.part('spinner', 0, 0, -.3);
                sp.lathe(['gloss', { color: '#22282d' }], [[0, 1.05, .0], [.2, .92, .3], [.48, .4, .4], [.62, 0, .05], [.6, -.1], [0, -.1]], 0, 0, 0, { rot: R0, seg: 56 });
                const pts = [];
                for (let i = 0; i <= 40; i++) {
                    const u = i / 40, a = u * 1.6 * 2 * PI, z = mix(.95, .12, u), r = z > .92 ? .19 : z > .4 ? mix(.49, .2, (z - .4) / .52) + .055 : mix(.6, .49, z / .4) + .025;
                    pts.push(V(Math.cos(a) * r, Math.sin(a) * r, z));
                }
                sp.tube(['gloss', { color: '#f4f4ee' }], pts, .03, { soft: true, seg: 8, steps: 90 });
                const pr = q.part('probe', .75, 2.02, .25);
                pr.box(STEEL, .1, .32, .22, 0, -.12, 0, { r: .04 });
                pr.cyl(STEEL, .05, .4, 0, -.28, .05, { axis: 'z', seg: 16, bevel: .015 });
                const rg = q.part('rag', -.95, -1.9, .12, [0, .4, -.42]);
                rg.group.userData.keep = true;
                H.rag = rg.group;
                cloth(rg, '#c0393d', 1.05, 2);
                s.box(['powder', { color: '#2f3f4b' }], .5, .9, .6, -1.3, .45, -1.6, { r: .06 });
                s.box(['powder', { color: '#2f3f4b' }], .5, .9, .6, 1.3, .45, -1.6, { r: .06 });
                s.box(['powder', { color: '#e0b02c' }], 3.8, .24, 3.2, 0, .14, -1.5, { r: .06 });
                const cv = s.part('inletCover', 4.35, 1.95, .4, [-.16, -.35, 0]);
                cv.cyl(['cloth', { color: '#c4222a' }], 1.85, .3, 0, 0, 0, { axis: 'z', seg: 72, bevel: .1 });
                cv.tube(['cloth', { color: '#8f171d' }], [V(-.5, .35, .16), V(-.35, .35, .42), V(.35, .35, .42), V(.5, .35, .16)], .06, { soft: true, seg: 10 });
                cv.print(Rig.print(900, 300, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'REMOVE', w / 2, 85, 120, '#ffffff', { a: 'center', w: 800 }); text(g, 'BEFORE FLIGHT', w / 2, 215, 104, '#ffffff', { a: 'center', w: 800 }); }, { transparent: true }), 2.7, .9, 0, -.6, .156);
            }
            {
                const s = st('rampSet', .8, -TOP - .04, 0), r = s.part('ramp');
                for (let i = 0; i < 2; i++)
                    for (let j = 0; j < 2; j++)
                        r.box(['concrete', { color: '#a9aca8' }], 4.95, .3, 4.95, (i - .5) * 5.04, .15, (j - .5) * 5.04, { r: .04 });
                r.box(RUB('#23272a'), 10, .24, 10, 0, .13, 0, { r: .02 });
                r.print(Rig.print(64, 1024, (g, w, h) => { g.fillStyle = '#e3b21d'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,120,110,.35)'; for (let i = 0; i < 60; i++)
                    g.fillRect((i * 37) % w, (i * 173) % h, 6, 9); }), .36, 9.9, -1.7, .304, 0, FLAT);
                const f = (n, x, z, a = 0) => s.part(n, x, .3, z, [0, a, 0]);
                const w = f('fWire', 1.6, 3.5);
                w.group.scale.setScalar(1.3);
                {
                    const p = [];
                    for (let i = 0; i <= 30; i++) {
                        const a = i / 30 * 5.4;
                        p.push(V(Math.cos(a) * (.34 + i * .004), .03 + Math.sin(i * .5) * .02, Math.sin(a) * (.26 + i * .003)));
                    }
                    p.push(V(.62, .06, -.1), V(.95, .04, .12));
                    for (const o of [0, PI])
                        w.tube(STEEL, p.map((q, i) => V(q.x + .027 * Math.cos(i * 1.6 + o), q.y + .03 + .027 * Math.sin(i * 1.6 + o), q.z)), .026, { soft: true, seg: 8, steps: 200 });
                }
                const b = f('fBolt', .1, 1.35, .6);
                b.lathe(STEEL, [[0, .2], [.23, .2, .03], [.23, 0, .02], [0, 0]], 0, .21, 0, { rot: [0, 0, PI / 2], seg: 6 });
                b.cyl(STEEL, .125, 1, .5, .21, 0, { axis: 'x', bevel: .02, seg: 22 });
                for (let i = 0; i < 9; i++)
                    b.ring(STEEL, .125, .014, .66 + i * .04, .21, 0, { axis: 'x', thin: 5, seg: 22 });
                const c = f('fStone', 2.5, -.9, .3);
                {
                    const g = new T.IcosahedronGeometry(.36, 1), P = g.attributes.position;
                    for (let i = 0; i < P.count; i++) {
                        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 1 + .26 * Math.sin(x * 9 + y * 7) * Math.cos(z * 8);
                        P.setXYZ(i, x * q * 1.2, y * q * .7, z * q);
                    }
                    g.computeVertexNormals();
                    c.add(g, ['concrete', { color: '#b7b9b2' }], 0, .2, 0);
                }
                cloth(f('fRag', .35, -3.1, .4), '#c23a36', 1.5, 1);
                const can = s.part('fodCan', 4.1, .3, -3.3);
                can.lathe(['gloss', { color: '#e6b41f' }], [[0, 1.9], [.86, 1.9, .05], [.86, 1.84], [.8, 1.8], [.74, 0, .05], [0, 0]], 0, 0, 0, { seg: 44 });
                can.lathe(['gloss', { color: '#22272b' }], [[0, 2.12], [.3, 2.12, .1], [.9, 1.96, .05], [.9, 1.86, .02], [0, 1.86]], 0, 0, 0, { seg: 44 });
                can.print(Rig.print(400, 260, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); text(g, 'FOD', w / 2, h / 2 + 6, 170, '#b5161c', { a: 'center', w: 800 }); }), .82, .53, 0, 1.05, .8, [-.03, 0, 0]);
            }
            {
                const s = st('formSet', .7, 0, -.3), b = s.at(0, .1, .6, [-.42, 0, 0]), p = b.part('clipboard');
                p.box(['wood', { color: '#8a5f3a' }], 5.4, 6.1, .12, 0, 3.05, -.06, { r: .06 });
                p.box(['paper', { color: '#fbfaf4' }], 5, 5.5, .03, 0, 2.85, .02, { r: .01 });
                p.box(STEEL, 2, .34, .16, 0, 5.85, .1, { r: .06 });
                p.cyl(STEEL, .14, 2.1, 0, 5.98, .2, { axis: 'x', bevel: .03, seg: 22 });
                s.box(DARK, 3.4, .2, .9, 0, .1, .75, { r: .05 });
                p.print(Rig.print(1500, 300, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'LOST TOOL REPORT', 40, 80, 86, '#16212b', { w: 800 }); text(g, 'Kit 07, drawer 3', 42, 170, 50, '#46535c'); text(g, 'Designed by J. A. Orcutt', w - 40, 170, 40, '#46535c', { a: 'right' }); g.fillStyle = '#16212b'; g.fillRect(40, 230, w - 80, 6); }, { transparent: true }), 4.9, .98, 0, 5.08, .04);
                [['rowItem', 'ITEM', 'Socket, 10 mm, 3/8 drive, mark K07'], ['rowPlace', 'LAST SEEN', 'Left wing, panel 12, 13:40'], ['rowSearch', 'SEARCHED', 'Looked around'], ['rowFound', 'FOUND?', 'No'], ['rowPlane', 'AIRCRAFT', 'H5-03, held on the ground']].forEach(([n, a, t], i) => { const q = b.part(n, 0, 4.12 - i * .84, .05); q.box(['paper', { color: i % 2 ? '#fbfaf4' : '#eef2f0' }], 4.8, .78, .02, 0, 0, 0, { r: .008 }); const f = live(1500, 244, (g, w, h, o) => { g.fillStyle = i % 2 ? '#fbfaf4' : '#eef2f0'; g.fillRect(0, 0, w, h); text(g, a, 40, 56, 46, '#5b6770', { w: 800 }); (o.t || [t]).forEach((x, j, l) => text(g, x, 40, l.length > 1 ? 122 + j * 66 : 160, l.length > 1 ? 56 : 72, '#1c3f8c', { w: 600 })); }); q.print(f.m, 4.76, .75, 0, 0, .012); if (n === 'rowSearch')
                    H.row = f; });
            }
        }, { scale: 1 });
        function trace2(o) { return form.trace(o, { closed: true }).map(p => [p.x, p.y]); }
        function ringOf(w, h, y0) { const l = [], W = w / 2 + .3, Q = h / 2 + .3; for (let i = 0; i < 11; i++)
            for (const s of [1, -1])
                l.push([-W + i * 2 * W / 10, y0 + s * Q]); for (let i = 1; i < 5; i++)
            for (const s of [1, -1])
                l.push([s * W, y0 - Q + i * 2 * Q / 5]); return l; }
        H.group = out;
        H.attach = rig => { for (const o of [H.loose, H.cap])
            rig.world.attach(o); };
        H.scene = (name, o = {}) => {
            var _a, _b;
            S.only(name);
            H.bench.visible = !['inlet', 'ramp'].includes(name);
            for (const m in H.sock)
                H.sock[m].visible = !(o.out || []).includes(+m);
            H.loose.visible = !!o.loose;
            H.loose.position.set(.1, TOP + .04, 3.02);
            H.loose.rotation.set(0, 0, 0);
            H.cap.visible = !!o.cap;
            H.cap.position.set(-.6, TOP + 2.35, 2.2);
            H.cap.rotation.set(0, 0, 0);
            H.capOn.visible = !!o.capped;
            H.chips.visible = !!o.chips;
            H.lost.visible = !!o.lost;
            H.mirror.visible = !!o.mirror;
            H.look((_a = o.angle) !== null && _a !== void 0 ? _a : 5);
            H.hand.visible = !!o.hand;
            for (const n in H.cardNo)
                H.cardNo[n].set({});
            H.row.set({});
            H.bagText();
            H.screws().scale.setScalar(1);
            H.chips.scale.setScalar(1);
            H.chips.position.y = 0;
            H.fan.rotation.z = 0;
            H.rag.visible = true;
            H.rag.position.set(-.95, -1.9, .12);
            (_b = Rig.current) === null || _b === void 0 ? void 0 : _b.rig.shade();
            return H;
        };
        return H;
    };
    Object.assign(Rig.PARTS || (Rig.PARTS = {}), {
        drawer: ['Foam drawer', 'Black foam on top, yellow below. An empty place shines yellow.'], pocket10: ['Empty pocket', 'The 10 mm socket lives here.'], loose10: ['10 mm socket', '3/8 inch drive.'],
        dRatchet: ['Ratchet', '3/8 inch drive.'], dExtS: ['Short extension', '3/8 inch drive.'], dExtL: ['Long extension', '3/8 inch drive.'], dCross: ['Cross-tip screwdriver', 'For screws with a cross slot.'], dFlat: ['Flat screwdriver', 'For screws with one slot.'], dNose: ['Long nose pliers', 'They hold small things.'], dCut: ['Side cutters', 'They cut wire.'],
        shadowBoard: ['Shadow board', 'Each tool has its outline painted behind it.'], bdHammer: ['Hammer', 'On its hook.'], bdMallet: ['Mallet', 'On its hook.'], bdSquare: ['Square', 'On its hook.'], bdSpeed: ['Speed handle', 'On its hook.'], shadowAdj: ['Adjustable wrench outline', 'No tool and no tag.'], shadowSnips: ['Snips outline', 'Tag 14 hangs here. Technician 14 has them.'], tagOn: ['Tag 14', 'It stands in for the tool.'],
        tray: ['Tote tray', 'It has a lid, so nothing falls out on the way.'], tRatchet: ['Ratchet in the tray', 'On the job card.'], tSocket: ['Socket in the tray', '10 mm. On the job card.'], tLight: ['Flashlight', 'On the job card.'], tJar: ['Screw jar', 'A lid that screws on. On the job card.'], tKeys: ['Keys', 'Somebody left their own keys here.'], jobCard: ['Job card', 'What the job needs.'],
        wing: ['Wing section', 'The access panel is off.'], lineTop: ['Top line', 'It has its cap.'], lineOpen: ['Middle line', 'Its end is open.'], lineLow: ['Front line', 'It has its cap.'], capTop: ['Red cap, top line', 'It keeps dirt out.'], capLow: ['Red cap, front line', 'It keeps dirt out.'], capOn: ['Red cap, middle line', 'It keeps dirt out.'], cap: ['Loose cap', 'Clean, and the right size.'], lostSocket: ['The lost socket', '10 mm, behind the stringer.'], chips: ['Drill chips', 'Sharp curls of aluminum.'], mirror: ['Inspection mirror', 'It looks around corners.'], handover: ['Work site', 'Panel 12, half done.'], bag: ['Bag of screws', 'Closed and marked with its panel.'], looseScrews: ['Loose screws', 'Five screws on the wing.'], closedTray: ['Closed tray', 'Counted, 4 of 4.'], placard: ['Sign', 'It says that the work is open.'],
        cardBoard: ['Status board', 'The whole crew can read it.'], cardSearch: ['Search card', 'SEARCH.'], cardStop: ['Stop card', 'STOP WORK.'], cardWrite: ['Write card', 'WRITE IT DOWN.'], cardTell: ['Tell card', 'TELL THE LEAD.'],
        nacelle: ['Inlet lip', 'Polished metal. Air turns in here.'], liner: ['Inlet wall', 'It must be clean and smooth.'], fan: ['Fan', '24 blades on this training engine.'], spinner: ['Spinner', 'The nose in the middle of the fan.'], probe: ['Inlet probe', 'It belongs here. It measures the air.'], rag: ['Shop towel', 'It does not belong here.'], inletCover: ['Inlet cover', 'Red, with a warning you cannot miss.'],
        ramp: ['Ramp', 'Concrete where aircraft park.'], fWire: ['Piece of safety wire', 'Nearest to you.'], fBolt: ['Bolt', 'A lost bolt.'], fStone: ['Broken concrete', 'It came out of a joint.'], fRag: ['Red shop towel', 'The wind moves it.'], fodCan: ['FOD can', 'It has a lid.'],
        clipboard: ['Lost tool report', 'This lesson has its own form.'], rowItem: ['Item', 'What is missing.'], rowPlace: ['Last seen', 'Where and when.'], rowSearch: ['Searched', 'How they looked for it.'], rowFound: ['Found', 'Yes or no.'], rowPlane: ['Aircraft', 'Which one, and that it is held.']
    });
    for (const m of SOCK)
        Rig.PARTS['sock' + m] = ['Socket ' + m + ' mm', '3/8 inch drive.'];
    WN.forEach((n, i) => Rig.PARTS['wr' + i] = ['Wrench ' + n + ' mm', 'Open at one end, a ring at the other.']);
    for (let i = 0; i < 6; i++)
        Rig.PARTS['tags' + i] = ['Number tag', 'Each technician has their own number.'];
})();
