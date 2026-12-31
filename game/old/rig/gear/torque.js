(function () {
    'use strict';
    const T = THREE, Rig = window.Rig, PI = Math.PI, { form, V, mix, clamp } = Rig, G = Rig.Gear || (Rig.Gear = {});
    const { TOP, text, live, smooth, bench, stations } = Rig.Kit;
    const U = 2.6, FLAT = [-PI / 2, 0, 0], CLEAN = { dirt: [0, 0, 0, 0] }, CAD = ['steel', Object.assign({ color: '#d3c78e', rough: .34 }, CLEAN)], CRES = ['steel', Object.assign({ color: '#ccd3d8', rough: .24 }, CLEAN)], ALU = ['aluminum', { color: '#b9c7d6', rough: .36 }], STEEL = ['steel', Object.assign({ color: '#c3cad0', rough: .26 }, CLEAN)], DARK = ['steel', { color: '#4c555c', rough: .42 }], BLOCK = ['aluminum', { color: '#97a2aa', rough: .42 }], PLATE = ['aluminum', { color: '#c6ced3', rough: .38 }], RUB = c => ['rubber', { color: c }], PL = c => ['plastic', { color: c, rough: .4 }];
    const M = Rig.Torque = { d: .25, dry: .2, oil: .133, min: 50, max: 70, top: 100, drag: 14, aim: 60, clamp: (t, k = .2) => t / (k * .25), L: 10, E: 2, want: 100, crow: (t, l, e) => t * l / (l + e), STACK: .5, WASH: .063, THREAD: .469 };
    const arc = (x, y, r, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const f = a + (b - a) * i / n; return [x + Math.cos(f) * r, y + Math.sin(f) * r]; }), round = (r, n = 36) => arc(0, 0, r, 0, 2 * PI * (n - 1) / n, n - 1), hexa = (r, t = 0) => Array.from({ length: 6 }, (_, i) => [Math.cos(t + i * PI / 3) * r, Math.sin(t + i * PI / 3) * r]);
    const thread = (k, m, R, L, pitch, r) => { const n = Math.round(L / pitch), p = []; for (let i = 0; i <= n * 12; i++) {
        const a = i / 12 * 2 * PI;
        p.push(V(Math.cos(a) * R, i / (n * 12) * L, -Math.sin(a) * R));
    } k.tube(m, p, r !== null && r !== void 0 ? r : pitch * .36, { soft: true, seg: 5, steps: n * 14 }); return k; };
    function mark(k, m, kind, top, s = 1) { const bar = (x, z, a, l = .3) => k.box(m, l * s, .035 * s, .06 * s, x * s, top, z * s, { r: .012 * s, rot: [0, a, 0] }); if (kind === 'steel')
        for (const a of [0, PI / 3, -PI / 3])
            bar(0, 0, a, .44); if (kind === 'cres')
        bar(0, 0, 0, .36); if (kind === 'alu')
        for (const x of [-.34, .34])
            bar(x, 0, 0, .22); if (kind === 'close')
        for (let i = 0; i < 3; i++) {
            const a = PI / 2 + i * 2 * PI / 3 + PI / 3;
            k.box(m, .42 * s, .035 * s, .055 * s, Math.cos(a) * .12 * s, top, -Math.sin(a) * .12 * s, { r: .012 * s, rot: [0, a + PI / 2, 0] });
        } }
    function bolt(k, m, o = {}) {
        var _a, _b, _c, _d;
        const d = ((_a = o.d) !== null && _a !== void 0 ? _a : .25) * U, g = ((_b = o.grip) !== null && _b !== void 0 ? _b : .4375) * U, t = ((_c = o.thread) !== null && _c !== void 0 ? _c : M.THREAD) * U, af = ((_d = o.af) !== null && _d !== void 0 ? _d : .4375) * U, h = d * .6, R = af / Math.sqrt(3);
        k.lathe(m, [[0, h], [R * .84, h, .03], [R, h * .8, .02], [R, .05, .02], [R * .9, .02], [0, .02]], 0, 0, 0, { seg: 6 });
        k.cyl(m, af * .49, .03, 0, .012, 0, { bevel: .008, seg: 40 });
        mark(k, m, o.mark || 'steel', h + .005, af / 1.14);
        k.cyl(m, d / 2, g, 0, -g / 2, 0, { bevel: .004, seg: 32 });
        k.cyl(m, d * .44, t, 0, -g - t / 2, 0, { bevel: .05, seg: 28 });
        const q = k.at(0, -g - t + .05, 0);
        thread(q, m, d * .44, t - .08, U / 28);
        if (o.head)
            for (const a of [PI / 2, PI / 6, -PI / 6]) {
                const x = Math.sin(a) * af / 2, z = Math.cos(a) * af / 2;
                for (const s of [1, -1])
                    k.cyl(PL('#16191b'), .05, .02, x * s, h * .5, z * s, { rot: [PI / 2, 0, -a], bevel: .001, seg: 14 });
            }
        if (o.shank)
            for (const s of [1, -1])
                k.cyl(PL('#16191b'), .055, .03, 0, -g - t * .8, d * .475 * s, { axis: 'z', bevel: .001, seg: 14 });
        return k;
    }
    const washer = (k, m = CAD, d = .25) => k.plate(m, round(d * U), M.WASH * U, 0, 0, 0, { rot: FLAT, bevel: .012, holes: [[0, 0, d * U * .53]] });
    function nut(k, kind, s = 1) {
        const af = .4375 * U * s, R = af / Math.sqrt(3), d = .25 * U * s / 2, hole = [[0, 0, d]], m = kind === 'lock' || kind === 'castle' || kind === 'shear' ? CAD : STEEL, hx = (h, y) => k.plate(m, hexa(R), h, 0, y + h / 2, 0, { rot: FLAT, bevel: .035 * s, holes: hole });
        const inside = (h) => { for (let y = .05 * s; y < h - .02; y += U * s / 28)
            k.ring(m, d, .018 * s, 0, y, 0, { axis: 'y', thin: 5, seg: 26 }); };
        if (kind === 'plain') {
            hx(.22 * U * s, 0);
            inside(.22 * U * s);
        }
        if (kind === 'lock') {
            hx(.2 * U * s, 0);
            k.sleeve(m, af * .46, .12 * U * s, af * .46 - d * 1.1, 0, .255 * U * s, 0, { seg: 44, bevel: .03 * s });
            k.sleeve(PL('#2f6fb4'), d * 1.32, .05 * U * s, d * .4, 0, .29 * U * s, 0, { seg: 40, bevel: .01 * s });
            inside(.24 * U * s);
        }
        if (kind === 'castle' || kind === 'shear') {
            const lo = (kind === 'castle' ? .19 : .09) * U * s, up = (kind === 'castle' ? .1 : .085) * U * s;
            hx(lo, 0);
            const ap = af / 2 * .985, sw = .045 * U * s, bi = d * 1.03, be = Math.asin(sw / bi);
            for (let i = 0; i < 6; i++) {
                const c = i * PI / 3, p = (g, t) => [Math.cos(g) * ap - Math.sin(g) * t, Math.sin(g) * ap + Math.cos(g) * t], o = [p(c - PI / 6, sw), [Math.cos(c) * R * .95, Math.sin(c) * R * .95], p(c + PI / 6, -sw), ...arc(0, 0, bi, c + PI / 6 - be, c - PI / 6 + be, 6)];
                k.plate(m, o, up, 0, lo + up / 2 - .005, 0, { rot: FLAT, bevel: .02 * s });
            }
            inside(lo);
        }
        return k;
    }
    function clicker(k, H, parts) {
        const hd = parts('Head'), sh = parts('Shaft'), gr = parts('Grip'), en = parts('End');
        hd.plate(STEEL, round(.5), .42, 0, 0, 0, { rot: FLAT, bevel: .07 });
        hd.cyl(DARK, .26, .06, 0, .23, 0, { seg: 32, bevel: .02 });
        hd.box(DARK, .42, .07, .12, .12, .28, 0, { r: .03 });
        hd.box(STEEL, .28, .34, .28, 0, -.36, 0, { r: .025 });
        hd.box(STEEL, .7, .32, .32, .72, 0, 0, { r: .08 });
        hd.cyl(DARK, .09, .4, 1.0, 0, 0, { bevel: .02, seg: 20 });
        sh.cyl(STEEL, .2, 3.9, 3.05, 0, 0, { axis: 'x', seg: 36, bevel: .03 });
        const face = Rig.print(1200, 130, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#12181c'; for (let i = 0; i <= 12; i++) {
            const x = 20 + i * 96;
            g.fillRect(x - 3, h * .52, 6, h * .48);
            if (i < 12)
                g.fillRect(x + 46, h * .74, 4, h * .26);
            if (i % 2 === 0)
                text(g, String(30 + i * 10), x, h * .27, 46, '#12181c', { a: 'center', w: 800 });
        } }, { transparent: true });
        sh.print(face, 3, .325, 4.05 - .35, .203, .0, FLAT);
        gr.group.userData.keep = true;
        H.grip = gr.group;
        const roll = gr.at();
        roll.group.userData.keep = true;
        H.roll = roll.group;
        roll.sleeve(STEEL, .27, .42, .06, .21, 0, 0, { axis: 'x', seg: 40, bevel: .02 });
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * 2 * PI;
            roll.box(DARK, .16, .008, .018, .09, Math.cos(a) * .27, Math.sin(a) * .27, { r: .002, rot: [a, 0, 0] });
            roll.print(Rig.print(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, String(i), w / 2, h / 2 + 3, 58, '#12181c', { a: 'center', w: 800 }); }, { transparent: true }), .15, .15, .28, Math.cos(a) * .274, Math.sin(a) * .274, [a - PI / 2, 0, 0]);
        }
        roll.cyl(['steel', { color: '#5a646b', rough: .55 }], .31, 2.2, 1.55, 0, 0, { axis: 'x', seg: 40, bevel: .05 });
        for (let i = 0; i < 14; i++)
            roll.ring(DARK, .31, .016, .62 + i * .14, 0, 0, { axis: 'x', thin: 6, seg: 34 });
        en.group.userData.keep = true;
        H.lock = en.group;
        en.cyl(RUB('#1c2125'), .29, .34, 0, 0, 0, { axis: 'x', seg: 36, bevel: .05 });
        for (let i = 0; i < 16; i++) {
            const a = i / 16 * 2 * PI;
            en.box(RUB('#1c2125'), .3, .03, .03, 0, Math.cos(a) * .29, Math.sin(a) * .29, { r: .01, rot: [a, 0, 0] });
        }
        H.set = v => { var _a; H.setting = v; const x = 2.25 + (v - 30) * .024; H.grip.position.x = x; H.lock.position.x = x + 2.86; H.roll.rotation.x = -(v % 10) / 10 * 2 * PI; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
    }
    G.torque = () => {
        const S = {}, H = { S }, out = Rig.gear((k, part) => {
            bench(part);
            const st = stations(part, S);
            {
                const s = st('headsSet', .4, 0, 0);
                s.box(BLOCK, 10.6, .7, 2.6, 0, .35, 0, { r: .07 });
                [['hdSteel', CAD, 'steel'], ['hdAlu', ALU, 'alu'], ['hdCres', CRES, 'cres'], ['hdClose', CAD, 'close'], ['hdPlain', ['steel', { color: '#8d949a', rough: .5 }], 'none']].forEach(([n, m, mk], i) => { const q = s.part(n, (i - 2) * 2.05, .72, -.1); bolt(q, m, { d: .375, af: .5625, grip: .2, thread: .05, mark: mk }); s.print(Rig.print(96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'ABCDE'[i], w / 2, h / 2 + 4, 84, '#14202a', { a: 'center', w: 800 }); }, { transparent: true }), .5, .5, (i - 2) * 2.05, .705, .98, FLAT); });
                s.part('headCard', 0, .02, 2.15).print(Rig.print(1500, 260, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, 'DRAWING NOTE 4: corrosion-resistant steel bolt, AN type', 40, 90, 46, '#16212b', { w: 800 }); text(g, 'Designed by J. A. Orcutt', 40, 190, 36, '#5b6770'); }), 6.2, 1.07, 0, .02, 0, FLAT);
            }
            {
                const s = st('numberSet', .5, 0, 0), rows = [['bnShort', { grip: .4375, shank: true }], ['bnGood', { grip: .4375 }], ['bnFat', { d: .3125, af: .5, grip: .5 }], ['bnHead', { grip: .4375, head: true }]];
                rows.forEach(([n, o], i) => { const z = -2.2 + i * 1.47, q = s.part(n, -1.7, .62, z, [-1, 0, PI / 2]); bolt(q, CAD, o); s.box(BLOCK, .5, .32, .8, .15, .14, z, { r: .04 }); s.box(BLOCK, .5, .32, .8, -1.2, .14, z, { r: .04 }); s.print(Rig.print(96, 96, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, '1234'[i], w / 2, h / 2 + 4, 74, '#16212b', { a: 'center', w: 800 }); }), .5, .5, -3, .02, z, FLAT); });
                const c = s.part('partNote', 3.4, .03, .2);
                c.box(['paper', { color: '#f4f1e6' }], 3.8, .03, 4.4, 0, 0, 0, { r: .01 });
                c.print(Rig.print(1140, 1320, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, 'BOLT NEEDED', 60, 90, 56, '#5b6770', { w: 800 }); text(g, 'AN4-7A', 60, 230, 190, '#b5161c', { w: 800 }); [['AN', 'Air Force and Navy standard'], ['4', 'shank, sixteenths of an inch'], ['-7', 'length code, grip 0.438 in.'], ['A', 'no hole in the shank']].forEach(([a, b], i) => { const y = 450 + i * 150; g.fillStyle = '#d6d1be'; g.fillRect(60, y + 72, 1020, 3); text(g, a, 60, y, 92, '#16212b', { w: 800 }); text(g, b, 300, y + 4, 52, '#16212b', { w: 600 }); }); text(g, 'H before the dash: hole in the head', 60, 1090, 50, '#16212b', { w: 600 }); text(g, 'Designed by J. A. Orcutt', 60, 1240, 38, '#5b6770'); }), 3.7, 4.28, 0, .018, 0, FLAT);
            }
            {
                const s = st('jointSet', .4, .1, 0), q = s.at(0, 0, 0), y0 = 3.05, W = 4.4;
                const cut = (n, m, y, h) => { const p = q.part(n), R = .265 * U / 2, o = [[-W / 2, 0], [-R, 0], ...arc(0, 0, R, PI, 0, 18), [R, 0], [W / 2, 0], [W / 2, 2.1], [-W / 2, 2.1]]; p.plate(m, o, h, 0, y, 0, { rot: FLAT, bevel: .012 }); return p; }, t = M.STACK / 2 * U;
                cut('plateTop', ['aluminum', { color: '#b7c2c9', rough: .4 }], y0 - t / 2, t);
                cut('plateLow', ['aluminum', { color: '#93a7b8', rough: .4 }], y0 - t * 1.5 - .006, t);
                for (const x of [-1.75, 1.75])
                    q.box(DARK, .5, y0 - 2 * t - .05, 1.1, x, (y0 - 2 * t - .05) / 2, -1.4, { r: .05 });
                q.box(DARK, 4.6, .12, 2, 0, .05, -1.1, { r: .04 });
                const ws = q.part('jWasher', 0, y0 - 2 * t - M.WASH * U / 2 - .01, 0);
                washer(ws);
                const nt = q.part('jNut', 0, y0 - 2 * t - M.WASH * U - .02, 0, [PI, 0, 0]);
                nt.group.userData.keep = true;
                H.jNut = nt.group;
                nut(nt, 'lock');
                const b = q.part('jBolt', 0, y0 + .01, 0);
                const m = CAD, af = .4375 * U, h = .25 * U * .6, R = af / Math.sqrt(3);
                b.lathe(m, [[0, h], [R * .84, h, .03], [R, h * .8, .02], [R, .05, .02], [R * .9, .02], [0, .02]], 0, 0, 0, { seg: 6 });
                mark(b, m, 'steel', h + .005, af / 1.14);
                const sh = b.at();
                sh.group.userData.keep = true;
                sh.cyl(['steel', Object.assign({ color: '#e6dca8', rough: .3 }, CLEAN)], .25 * U / 2, 1, 0, -.5, 0, { bevel: .003, seg: 36 });
                H.shank = sh.group;
                const th = b.at();
                th.group.userData.keep = true;
                H.thr = th.group;
                const tl = M.THREAD * U;
                th.cyl(m, .25 * U * .44, tl, 0, -tl / 2, 0, { bevel: .05, seg: 30 });
                const tt = th.at(0, -tl + .05, 0);
                thread(tt, m, .25 * U * .44, tl - .08, U / 28);
                const bad = q.part('badThread');
                bad.group.userData.keep = true;
                H.bad = bad.group;
                bad.sleeve(['plastic', { color: '#ff4a2e', glow: true, emissiveIntensity: .7 }], .25 * U / 2 + .035, 1, .02, 0, -.5, 0, { seg: 40, bevel: .001 });
                const dim = live(520, 900, (g, w, h, o) => { var _a, _b; g.clearRect(0, 0, w, h); const a = 30, b = a + ((_a = o.g) !== null && _a !== void 0 ? _a : .4375) / .9 * 820, c = a + M.STACK / .9 * 820; g.strokeStyle = g.fillStyle = '#ffd257'; g.lineWidth = 7; g.beginPath(); g.moveTo(40, a); g.lineTo(200, a); g.moveTo(40, b); g.lineTo(200, b); g.moveTo(110, a); g.lineTo(110, b); g.stroke(); text(g, 'GRIP', 225, (a + b) / 2 - 26, 52, '#ffd257', { w: 800 }); text(g, ((_b = o.g) !== null && _b !== void 0 ? _b : .4375).toFixed(3), 225, (a + b) / 2 + 30, 58, '#ffd257', { w: 800 }); g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(0, c); g.lineTo(200, c); g.stroke(); }, {});
                dim.m.transparent = true;
                const dp = q.part('gripMark', 3.15, y0 - .45 * U + .095, .05);
                dp.group.userData.keep = true;
                H.dim = dp.group;
                dp.print(dim.m, 1.35, .9 * U * 900 / 820, 0, 0, 0);
                H.setGrip = g => { var _a; H.gripNow = g; H.shank.scale.y = g * U; H.thr.position.y = -g * U; const lo = Math.min(M.STACK, g + M.THREAD), bd = Math.max(0, M.STACK - g); H.badIn = bd; H.bad.visible = bd > .002; H.bad.position.y = y0 - g * U; H.bad.scale.y = Math.max(.001, bd * U); H.washers = Math.max(0, g - M.STACK); dim.set({ g }); (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
                const sc = q.part('meter', -3.55, 1.75, .2, [0, .3, 0]);
                sc.group.userData.keep = true;
                H.meter = sc.group;
                sc.box('plastic', 2.7, 2.5, .2, 0, 0, 0, { r: .1 });
                const mf = live(660, 600, (g, w, h, o) => { g.fillStyle = '#0c1a22'; g.fillRect(0, 0, w, h); text(g, 'TORQUE', 40, 60, 46, '#8fd6ea', { w: 800 }); text(g, String(Math.round(o.t || 0)), 40, 165, 130, '#ffffff', { w: 800 }); text(g, 'in-lb', 360, 185, 56, '#cfe0e6'); text(g, o.oil ? 'CLAMP, OILED' : 'CLAMP, DRY', 40, 325, 46, o.oil ? '#ffb454' : '#8df0b4', { w: 800 }); text(g, Math.round((o.c || 0) / 5) * 5 > 999 ? (Math.round(o.c / 5) * 5).toLocaleString('en-US') : String(Math.round((o.c || 0) / 5) * 5), 40, 435, 130, o.oil ? '#ffb454' : '#8df0b4', { w: 800 }); text(g, 'lb', 470, 455, 56, '#cfe0e6'); text(g, 'Training part', 40, 550, 36, '#7d97a3'); }, { glow: .5 });
                sc.print(mf.m, 2.45, 2.23, 0, 0, .11);
                const mk = (y, dir) => [-.95, .95].map(x => { const a = q.at(x, y, .55); a.group.userData.keep = true; a.cyl(['plastic', { color: '#ffb12e', glow: true, emissiveIntensity: .7 }], .085, 1, 0, .5 * dir, 0, { bevel: .01, seg: 18 }); a.lathe(['plastic', { color: '#ffb12e', glow: true, emissiveIntensity: .7 }], dir > 0 ? [[0, 0], [.22, .42], [0, .42]].reverse().map(p => p) : [[0, 0], [.22, -.42], [0, -.42]], 0, 0, 0, { seg: 22 }); return a.group; });
                H.arrows = [...mk(y0 + .08, 1), ...mk(y0 - 2 * t - .12, -1)];
                H.tight = (t, oil) => { var _a; H.torque = t; H.load = M.clamp(t, oil ? M.oil : M.dry); mf.set({ t, c: H.load, oil }); const e = H.load / 2000; for (const a of H.arrows) {
                    a.visible = H.meter.visible && e > .01;
                    a.scale.set(.55 + e * .6, .3 + e * 1.1, .55 + e * .6);
                } H.shank.scale.y = H.gripNow * U * (1 + .0 * e); H.jNut.rotation.y = t * .02; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
            {
                const s = st('stackSet', .6, 0, 0), j = s.part('stPlates', 2.3, 0, -.4);
                j.box(DARK, 3.4, .5, 2.6, 0, .25, 0, { r: .06 });
                j.plate(PLATE, form.rect(3, 2.3, .06), .65, 0, .85, 0, { rot: FLAT, bevel: .03 });
                j.plate(['aluminum', { color: '#93a7b8', rough: .4 }], form.rect(3, 2.3, .06), .65, 0, 1.51, 0, { rot: FLAT, bevel: .03, holes: [[0, 0, .35]] });
                j.cyl(PL('#101416'), .34, .02, 0, 1.19, 0, { bevel: .001, seg: 30 });
                const rg = s.part('stRag', -2.9, .03, 1.35, [0, .3, 0]);
                for (let i = 0; i < 3; i++)
                    rg.box(['cloth', { color: '#e9e4d4' }], 1.7 - i * .06, .09, 1.25 - i * .05, i * .03, .05 + i * .09, 0, { r: .04 });
                const bo = s.part('stBolt', -.1, .45, 1.75, [.5, 0, PI / 2]);
                bolt(bo, CAD, { grip: .5625 });
                const wa = s.part('stWasher', -2.6, .1, -1.2);
                washer(wa);
                const nu = s.part('stNut', -.5, .02, -1.35);
                nut(nu, 'lock');
                const pl = s.at(2.3, 1.84, -.4);
                H.placed = {};
                const a = pl.part('inBolt');
                a.group.userData.keep = true;
                const ab = a.at(0, -1.31, 0, [PI, 0, 0]);
                bolt(ab, CAD, { grip: .5625 });
                const b = pl.part('inWasher', 0, .085, 0);
                b.group.userData.keep = true;
                washer(b);
                const c = pl.part('inNut', 0, .17, 0);
                c.group.userData.keep = true;
                nut(c, 'lock');
                H.placed = { stBolt: a.group, stWasher: b.group, stNut: c.group };
                H.stLoose = { stBolt: bo.group, stWasher: wa.group, stNut: nu.group, stRag: rg.group };
                for (const n in H.stLoose)
                    H.stLoose[n].userData.keep = true;
                H.put = n => { var _a; if (H.placed[n]) {
                    H.placed[n].visible = true;
                    H.stLoose[n].visible = false;
                } (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
            {
                const s = st('nutsSet', .4, 0, 0);
                s.box(BLOCK, 9.6, .3, 3.2, 0, .15, 0, { r: .06 });
                [['ntCastle', 'castle', 'A'], ['ntLock', 'lock', 'B'], ['ntShear', 'shear', 'C'], ['ntPlain', 'plain', 'D']].forEach(([n, kd, l], i) => { const x = (i - 1.5) * 2.35, q = s.part(n, x, .31, -.25, [0, .25, 0]); nut(q, kd, 1.35); s.print(Rig.print(96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, l, w / 2, h / 2 + 4, 84, '#14202a', { a: 'center', w: 800 }); }, { transparent: true }), .5, .5, x, .306, 1.15, FLAT); });
                const p = s.part('ntPin', .2, .13, 2.35, [0, .1, 0]);
                p.tube(STEEL, [V(-1.2, 0, .045), V(.75, 0, .045), V(1.02, 0, .18), V(1.3, 0, .0), V(1.02, 0, -.18), V(.75, 0, -.045), V(-1.4, 0, -.045)], .045, { soft: true, seg: 10, steps: 90 });
            }
            {
                const s = st('dragSet', -.6, 0, .2);
                const f = s.part('drBlock');
                f.box(DARK, 2.4, .9, 2.2, 0, .45, 0, { r: .07 });
                f.box(PLATE, 2, .3, 1.9, 0, 1.05, 0, { r: .04 });
                const bt = s.part('drBolt', 0, 1.2, 0, [PI, 0, 0]);
                bolt(bt, CAD, { grip: .02, thread: .62 });
                const w = s.part('dialWrench', 0, 1.72, 0);
                w.group.userData.keep = true;
                H.dial = w.group;
                w.cyl(STEEL, .72, 1.0, 0, .15, 0, { seg: 44, bevel: .05 });
                w.cyl(STEEL, .42, .4, 0, .8, 0, { seg: 36, bevel: .04 });
                w.box(STEEL, .9, .5, .62, .35, 1.2, 0, { r: .12 });
                w.cyl(STEEL, .17, 3.7, 2.5, 1.2, 0, { axis: 'x', seg: 28, bevel: .03 });
                w.cyl(RUB('#20262b'), .3, 1.9, 5.1, 1.2, 0, { axis: 'x', seg: 34, bevel: .08 });
                for (let i = 0; i < 8; i++)
                    w.ring(RUB('#20262b'), .3, .022, 4.4 + i * .2, 1.2, 0, { axis: 'x', thin: 6, seg: 28 });
                w.cyl(DARK, 1.06, .36, 1.75, 1.45, 0, { seg: 64, bevel: .06 });
                w.ring('chrome', 1.02, .05, 1.75, 1.63, 0, { axis: 'y', thin: 10, seg: 64 });
                const df = live(700, 700, (g, W, h, o) => { const c = W / 2, v = o.v || 0; g.fillStyle = '#f7f7f2'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); const A = x => (-225 + x / 30 * 270) * PI / 180; for (let i = 0; i <= 30; i++) {
                    const a = A(i), l = i % 5 ? 22 : 44;
                    g.strokeStyle = '#16212b';
                    g.lineWidth = i % 5 ? 5 : 9;
                    g.beginPath();
                    g.moveTo(c + Math.cos(a) * (c - 28), c + Math.sin(a) * (c - 28));
                    g.lineTo(c + Math.cos(a) * (c - 28 - l), c + Math.sin(a) * (c - 28 - l));
                    g.stroke();
                    if (i % 5 === 0)
                        text(g, String(i), c + Math.cos(a) * (c - 112), c + Math.sin(a) * (c - 112), 58, '#16212b', { a: 'center', w: 800 });
                } text(g, 'in-lb', c, c + 150, 54, '#5b6770', { a: 'center' }); const a = A(v); g.strokeStyle = '#c8282b'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(c - Math.cos(a) * 60, c - Math.sin(a) * 60); g.lineTo(c + Math.cos(a) * (c - 70), c + Math.sin(a) * (c - 70)); g.stroke(); g.fillStyle = '#16212b'; g.beginPath(); g.arc(c, c, 24, 0, 7); g.fill(); }, { glow: .12 });
                w.add(new T.CircleGeometry(.98, 64), df.m, 1.75, 1.64, 0, [-PI / 2, 0, -.0]);
                const nn = s.part('drNut', 0, 1.32, 0);
                nn.group.userData.keep = true;
                nut(nn, 'lock');
                H.drNut = nn.group;
                H.turnDrag = v => { var _a; H.dragAt = v; const d = v < .04 ? v / .04 * 13 : 13.4 + .6 * Math.sin(v * 40); H.dragNow = v < .01 ? 0 : (v > .7 ? 14 : d); df.set({ v: H.dragNow }); H.drNut.rotation.y = -v * 1.25; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
            {
                const s = st('wrenchSet', -2.4, 0, .4), f = s.part('fixture');
                f.box(DARK, 2.6, .5, 2.6, 0, .25, 0, { r: .08 });
                f.box(PLATE, 2, .4, 2, 0, .68, 0, { r: .05 });
                const nq = s.part('fxNut', 0, .9, 0);
                nut(nq, 'lock');
                const sk = s.part('fxSocket', 0, 1.42, 0);
                sk.cyl(STEEL, .66, 1, 0, 0, 0, { seg: 44, bevel: .05 });
                sk.cyl(DARK, .67, .12, 0, .2, 0, { seg: 44, bevel: .02 });
                const w = s.at(0, 2.25, 0);
                w.group.userData.keep = true;
                H.swing = w.group;
                clicker(w, H, n => { const p = w.part('wr' + n + '2'); return p; });
                H.wrenchY = TOP + .04 + 2.25;
                const pipe = s.part('pipe', 4.2, .27, -2.1, [0, .06, 0]);
                pipe.sleeve(['galv', {}], .26, 4.2, .05, 0, 0, 0, { axis: 'x', seg: 32, bevel: .01 });
                s.box(RUB('#2f3a41'), .5, 1.7, .7, 4.9, .85, 0, { r: .06 });
                const nt = s.part('dragNote', 2.7, .03, 1.75, [0, -.06, 0]);
                nt.box(['paper', { color: '#f4f1e6' }], 2.6, .02, 1.3, 0, 0, 0, { r: .005 });
                nt.print(Rig.print(900, 450, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, 'Wanted: 60 in-lb', 50, 110, 80, '#16212b', { w: 800 }); text(g, 'Drag on this nut: 14', 50, 230, 70, '#b5161c', { w: 800 }); text(g, 'Wrench set to: ____', 50, 350, 70, '#16212b'); }), 2.54, 1.27, 0, .012, 0, FLAT);
            }
            {
                const s = st('crowSet', -.2, 0, 0), z = -.6;
                const w = s.part('cwWrench', -1.2, .5, z);
                w.plate(STEEL, round(.42), .34, 0, 0, 0, { rot: FLAT, bevel: .06 });
                w.box(STEEL, .6, .26, .26, .6, 0, 0, { r: .07 });
                w.cyl(STEEL, .15, 2.8, 2.1, 0, 0, { axis: 'x', seg: 30, bevel: .02 });
                w.cyl(['steel', { color: '#5a646b', rough: .55 }], .25, 2.1, 4.35, 0, 0, { axis: 'x', seg: 36, bevel: .05 });
                for (let i = 0; i < 13; i++)
                    w.ring(DARK, .25, .014, 3.45 + i * .14, 0, 0, { axis: 'x', thin: 6, seg: 30 });
                w.cyl(RUB('#1c2125'), .23, .3, 5.55, 0, 0, { axis: 'x', seg: 30, bevel: .05 });
                const c = s.part('cwFoot', -1.2, .16, z);
                {
                    const R = .5, X = -.9, d = .36;
                    c.plate(CRES, [...arc(0, 0, .36, -PI / 2, PI / 2, 14), [-.55, .26], ...arc(X, 0, R, .55, PI - .0 - .62, 14), [X - .18, d * .9], [X + .02, d], [X + .16, 0], [X + .02, -d], [X - .18, -d * .9], ...arc(X, 0, R, PI + .62, 2 * PI - .55, 14), [-.55, -.26]], .26, 0, 0, 0, { rot: FLAT, bevel: .03 });
                }
                const nq = s.part('cwNut', -2.14, .02, z);
                nq.box(PLATE, 2, .04, 1.9, -.1, 0, 0, { r: .01 });
                nut(nq.at(0, .02, 0, [0, PI / 6, 0]), 'plain', .6);
                const dm = live(1800, 560, (g, w, h) => { g.clearRect(0, 0, w, h); const X = x => (x + 3.4) * 200; g.strokeStyle = '#ffd257'; g.lineWidth = 5; const d = (a, b, y, t) => { g.beginPath(); g.moveTo(X(a), 20); g.lineTo(X(a), y + 20); g.moveTo(X(b), 20); g.lineTo(X(b), y + 20); g.moveTo(X(a), y); g.lineTo(X(b), y); g.stroke(); for (const [x, s] of [[X(a), 1], [X(b), -1]]) {
                    g.fillStyle = '#ffd257';
                    g.beginPath();
                    g.moveTo(x, y);
                    g.lineTo(x + 20 * s, y - 9);
                    g.lineTo(x + 20 * s, y + 9);
                    g.fill();
                } text(g, t, (X(a) + X(b)) / 2, y + 44, 56, '#ffd257', { a: 'center', w: 800 }); }; d(-1.2, 3.2, 150, 'L  10 in.'); d(-2.14, -1.2, 150, 'E  2 in.'); });
                dm.m.transparent = true;
                dm.m.depthWrite = false;
                s.print(dm.m, 9, 2.8, 1.1, .012, 1.35, FLAT);
                const sc = s.part('cwScreen', 1.5, 1.02, -2.35, [-.42, 0, 0]);
                sc.box('plastic', 6.4, 1.95, .16, 0, 0, 0, { r: .08 });
                const f = live(1500, 440, (g, w, h, o) => { g.fillStyle = '#0c1a22'; g.fillRect(0, 0, w, h); text(g, 'SETTING = T × L ÷ (L + E)', 40, 70, 60, '#8fd6ea', { w: 800 }); text(g, '100 × 10 ÷ (10 + 2)', 40, 180, 76, '#ffffff', { w: 800 }); const y = o.y || 0; text(g, 'Set ' + y + ', and the nut gets', 40, 300, 62, '#cfe0e6'); text(g, y ? (y * 12 / 10).toFixed(0) + ' in-lb' : '', w - 40, 310, 110, o.ok ? '#8df0b4' : '#ffb454', { a: 'right', w: 800 }); text(g, 'Wanted at the nut: 100', 40, 385, 50, '#7d97a3'); }, { glow: .5 });
                sc.print(f.m, 6.2, 1.82, 0, 0, .085);
                H.setCrow = y => { var _a; H.crowNow = y; f.set({ y, ok: Math.abs(y * 1.2 - 100) < 1.3 }); (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
            {
                const s = st('flangeSet', .7, 0, 0), f = s.part('cover');
                f.cyl(DARK, 3, .45, 0, .23, 0, { seg: 96, bevel: .05 });
                f.cyl(['rubber', { color: '#7d5a3c' }], 2.75, .07, 0, .48, 0, { seg: 96, bevel: .01 });
                f.cyl(['aluminum', { color: '#c3cbd0', rough: .36 }], 2.7, .38, 0, .7, 0, { seg: 96, bevel: .06 });
                f.cyl(['aluminum', { color: '#b3bcc2', rough: .4 }], 1.15, .5, 0, 1.02, 0, { seg: 72, bevel: .12 });
                f.cyl(DARK, .6, .12, 0, 1.3, 0, { seg: 6, bevel: .04 });
                H.fl = {};
                'ABCDEF'.split('').forEach((l, i) => { const a = PI / 2 - i * PI / 3, x = Math.cos(a) * 1.74, z = -Math.sin(a) * 1.74, q = s.part('fl' + l, x, .89, z, [0, i * .4, 0]); q.cyl(CAD, .42, .05, 0, .025, 0, { seg: 36, bevel: .01 }); bolt(q.at(0, .05, 0), CAD, { d: .22, af: .36, grip: .05, thread: .05 }); s.print(Rig.print(96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, l, w / 2, h / 2 + 4, 88, '#14202a', { a: 'center', w: 800 }); }, { transparent: true }), .44, .44, Math.cos(a) * 2.41, .895, -Math.sin(a) * 2.41, FLAT); const r = s.at(x, .93, z); r.group.userData.keep = true; r.ring(['plastic', { color: '#5cf0a0', glow: true, emissiveIntensity: .7 }], .52, .045, 0, 0, 0, { axis: 'y', thin: 8, seg: 44 }); H.fl['fl' + l] = r.group; });
                const ln = live(1080, 1080, (g, w, h, o) => { g.clearRect(0, 0, w, h); const P = l => { const i = 'ABCDEF'.indexOf(l), a = PI / 2 - i * PI / 3; return [w / 2 + Math.cos(a) * 348, h / 2 - Math.sin(a) * 348]; }; (o.l || []).forEach((l, i, A) => { if (!i)
                    return; const [a, b] = P(A[i - 1]), [c, d] = P(l), n = Math.hypot(c - a, d - b), u = (c - a) / n, v = (d - b) / n, p = [c - u * 105, d - v * 105]; g.strokeStyle = g.fillStyle = 'rgba(20,120,80,.95)'; g.lineWidth = 11; g.beginPath(); g.moveTo(a + u * 105, b + v * 105); g.lineTo(p[0] - u * 20, p[1] - v * 20); g.stroke(); g.beginPath(); g.moveTo(p[0] + u * 16, p[1] + v * 16); g.lineTo(p[0] - u * 30 - v * 20, p[1] - v * 30 + u * 20); g.lineTo(p[0] - u * 30 + v * 20, p[1] - v * 30 - u * 20); g.fill(); }); });
                ln.m.transparent = true;
                ln.m.depthWrite = false;
                const lp = s.part('flPath', 0, 1.62, 0);
                lp.group.userData.keep = true;
                lp.print(ln.m, 5.4, 5.4, 0, 0, 0, FLAT);
                H.path = l => { var _a; ln.set({ l }); for (const n in H.fl)
                    H.fl[n].visible = l.includes(n[2]); (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
            {
                const s = st('stripeSet', .5, 0, 0), p = s.part('spPlate');
                p.box(PLATE, 10, .4, 2.8, 0, .2, 0, { r: .06 });
                const Y = ['gloss', { color: '#ff7a1a', rough: .5 }];
                H.sp = [];
                [['spA', .15, 0], ['spB', .5, 0], ['spC', -.1, .42], ['spD', .3, 0]].forEach(([n, a, off], i) => {
                    const q = s.part(n, (i - 1.5) * 2.4, .4, 0), w = q.at(0, .08, 0);
                    washer(w, CAD, .25);
                    const b = q.at(0, 1.35, 0);
                    b.cyl(CAD, .28, 1.1, 0, -.55, 0, { seg: 26, bevel: .05 });
                    thread(b.at(0, -.5, 0), CAD, .28, .46, U / 28);
                    const nn = q.at(0, .165, 0, [0, a, 0]);
                    nn.group.userData.keep = true;
                    nut(nn, 'lock', 1);
                    H.sp.push(nn.group);
                    const bead = (k2, y0, pts, r) => k2.tube(Y, pts.map(v => V(...v)), r, { soft: true, seg: 10 });
                    const st = nn.at(0, 0, 0, [0, -a + off, 0]);
                    bead(st, 0, [[0, .78, .33], [.01, .8, .48], [0, .72, .56], [0, .5, .63], [.01, .2, .64], [0, .03, .64]], .06);
                    const lo = q.at();
                    bead(lo, 0, [[0, .17, .6], [.01, .19, .66], [0, .08, .74], [.01, .03, .86], [0, .03, 1.12]], .06);
                    s.print(Rig.print(96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'ABCD'[i], w / 2, h / 2 + 4, 84, '#14202a', { a: 'center', w: 800 }); }, { transparent: true }), .46, .46, (i - 1.5) * 2.4 - .85, .405, 1.02, FLAT);
                });
                const t = s.part('spTube', 1.9, .24, 2.35, [0, .2, 0]);
                t.cyl(['aluminum', { color: '#e9ecee' }], .24, 1.5, 0, 0, 0, { axis: 'x', seg: 30, bevel: .05 });
                t.cyl(PL('#ff7a1a'), .13, .45, -.95, 0, 0, { axis: 'x', seg: 24, bevel: .04 });
                t.box(['aluminum', { color: '#e9ecee' }], .2, .05, .56, .76, 0, 0, { r: .02 });
            }
            {
                const s = st('overSet', .6, 0, 0);
                s.box(BLOCK, 7.4, .2, 4, 0, .1, 0, { r: .05 });
                const one = (n, z) => { const q = s.part(n, -1.8, .82, z, [.5, 0, PI / 2]); for (const x of [-1.2, 1.0])
                    s.box(DARK, .3, .42, .9, x, .4, z, { r: .04 }); return q; };
                bolt(one('ovNew', -1), CAD, { grip: .5625 });
                const q = one('ovBad', 1), d = .25 * U, m = CAD, af = .4375 * U, h = d * .6, R = af / Math.sqrt(3), g = .5625 * U;
                q.lathe(m, [[0, h], [R * .84, h, .03], [R, h * .8, .02], [R, .05, .02], [R * .9, .02], [0, .02]], 0, 0, 0, { seg: 6 });
                mark(q, m, 'steel', h + .005, af / 1.14);
                q.cyl(m, d / 2, g, 0, -g / 2, 0, { bevel: .004, seg: 32 });
                q.lathe(m, [[0, 0], [d * .44, 0], [d * .44, -.12], [d * .36, -.36, .3], [d * .35, -.44, .3], [d * .44, -.72, .2], [d * .44, -1.36, .05], [0, -1.36]], 0, -g, 0, { seg: 30 });
                for (let i = 0, y = -.05; i < 13; i++) {
                    const w = y > -.7 && y < -.12;
                    q.ring(m, d * (w ? mix(.44, .36, Math.sin((-.12 - y) / .58 * PI)) : .44), .03, 0, -g + y, 0, { axis: 'y', thin: 5, seg: 28 });
                    y -= w ? .125 : .093;
                }
                s.print(Rig.print(1400, 150, (g, w, h) => { g.fillStyle = '#f3f1e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#16212b'; for (let i = 0; i <= 20; i++)
                    g.fillRect(20 + i * 68 - 2, 0, 4, i % 4 ? 40 : 78); for (let i = 0; i <= 5; i++)
                    text(g, String(i / 2), 24 + i * 272, 115, 44, '#16212b', { a: i ? 'center' : 'left', w: 800 }); }), 5.35, .573, .87, .206, 0, FLAT);
            }
        }, { scale: 1 });
        H.group = out;
        H.attach = () => { };
        H.scene = (name, o = {}) => {
            var _a, _b, _c, _d, _e;
            S.only(name);
            H.meter.visible = !!o.meter;
            H.dim.visible = !o.meter;
            H.setGrip((_a = o.grip) !== null && _a !== void 0 ? _a : .5625);
            H.tight(o.t || 0, o.oil);
            if (!o.meter)
                for (const a of H.arrows)
                    a.visible = false;
            for (const n in H.placed)
                H.placed[n].visible = false;
            for (const n in H.stLoose)
                H.stLoose[n].visible = true;
            H.dial.rotation.y = .35;
            H.turnDrag((_b = o.drag) !== null && _b !== void 0 ? _b : 0);
            H.set((_c = o.set) !== null && _c !== void 0 ? _c : 30);
            H.swing.rotation.set(0, 0, 0);
            H.setCrow((_d = o.crow) !== null && _d !== void 0 ? _d : 100);
            H.path(o.path || []);
            (_e = Rig.current) === null || _e === void 0 ? void 0 : _e.rig.shade();
            return H;
        };
        return H;
    };
    Object.assign(Rig.PARTS || (Rig.PARTS = {}), {
        hdSteel: ['Head A', 'A raised cross.'], hdAlu: ['Head B', 'Two raised dashes.'], hdCres: ['Head C', 'One raised dash.'], hdClose: ['Head D', 'A triangle.'], hdPlain: ['Head E', 'No mark at all.'], headCard: ['Drawing note', 'What the job asks for.'],
        bnShort: ['Bolt 1', 'A hole through the end of the shank.'], bnGood: ['Bolt 2', 'No holes.'], bnFat: ['Bolt 3', 'A thicker shank.'], bnHead: ['Bolt 4', 'Holes through the head.'], partNote: ['Part number', 'How to read it.'],
        plateTop: ['Upper plate', '0.250 inch thick, cut open.'], plateLow: ['Lower plate', '0.250 inch thick, cut open.'], jWasher: ['Washer', '0.063 inch thick.'], jNut: ['Nut', 'A self-locking nut.'], jBolt: ['Bolt', 'Smooth grip above, threads below.'], badThread: ['Threads in the hole', 'They cut into the plate.'], gripMark: ['Grip length', 'The smooth part of the shank.'], meter: ['Meter', 'Torque in, clamp force out.'],
        stPlates: ['Two plates', 'The hole is deburred.'], stRag: ['Clean cloth', 'No lint.'], stBolt: ['Bolt', 'AN4 with the right grip.'], stWasher: ['Washer', 'It goes under the part you turn.'], stNut: ['Self-locking nut', 'A nylon ring grips the thread.'], inBolt: ['Bolt in the hole', 'From below here, so you can see the nut.'], inWasher: ['Washer in place', 'Under the nut.'], inNut: ['Nut in place', 'Run down by hand first.'],
        ntCastle: ['Nut A', 'Tall, with slots on top.'], ntLock: ['Nut B', 'A blue nylon ring inside.'], ntShear: ['Nut C', 'Thin, with slots on top.'], ntPlain: ['Nut D', 'A plain hexagon.'], ntPin: ['Cotter pin', 'It goes through a hole in the bolt.'],
        drBlock: ['Test block', 'It holds the bolt still.'], drBolt: ['Bolt', 'Its thread is clean and dry.'], dialWrench: ['Dial torque wrench', 'It shows the torque while you turn.'], drNut: ['Self-locking nut', 'Not down on the washer yet.'],
        fixture: ['Fixture', 'It holds the work still.'], fxNut: ['Nut', 'Ready for its last turn.'], fxSocket: ['Socket', 'It fits the nut.'], wrHead2: ['Head', 'The ratchet and the drive.'], wrShaft2: ['Shaft', 'It carries the long scale.'], wrGrip2: ['Hand grip', 'The line in the middle is where the hand pulls.'], wrEnd2: ['Lock ring', 'It holds the setting.'], pipe: ['Length of pipe', 'It was lying on the bench.'], dragNote: ['Your notes', 'What you measured.'],
        cwWrench: ['Torque wrench', 'Ten inches from drive to hand.'], cwFoot: ['Crowfoot', 'An open wrench end on a square drive.'], cwNut: ['Nut', 'A socket cannot get onto it.'], cwScreen: ['Calculator', 'It shows what reaches the nut.'],
        cover: ['Round cover', 'With a gasket below it.'], flA: ['Bolt A', 'At the top.'], flB: ['Bolt B', 'One step clockwise from A.'], flC: ['Bolt C', 'Two steps clockwise from A.'], flD: ['Bolt D', 'Straight across from A.'], flE: ['Bolt E', 'Straight across from B.'], flF: ['Bolt F', 'Straight across from C.'],
        spPlate: ['Plate', 'Four finished joints.'], spA: ['Nut A', 'Look at the paint.'], spB: ['Nut B', 'Look at the paint.'], spC: ['Nut C', 'Look at the paint.'], spD: ['Nut D', 'Look at the paint.'], spTube: ['Torque stripe', 'A paste that dries hard.'],
        ovNew: ['New bolt', 'Even threads, full thickness.'], ovBad: ['Overtorqued bolt', 'Thin in the middle of its thread.']
    });
})();
