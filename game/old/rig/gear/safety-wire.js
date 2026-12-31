(function () {
    'use strict';
    const Rig = window.Rig, PI = Math.PI, { V } = Rig, G = Rig.Gear || (Rig.Gear = {});
    const { TOP, text, bench, stations } = Rig.Kit;
    const FLAT = [-PI / 2, 0, 0], D = PI / 180, CLEAN = { dirt: [0, 0, 0, 0] }, CAD = ['steel', Object.assign({ color: '#d3c78e', rough: .34 }, CLEAN)], STEEL = ['steel', Object.assign({ color: '#c3cad0', rough: .26 }, CLEAN)], WIRE = ['steel', Object.assign({ color: '#e6ecef', rough: .22 }, CLEAN)], DARK = ['steel', { color: '#4c555c', rough: .42 }], BLOCK = ['aluminum', { color: '#97a2aa', rough: .42 }], PLATE = ['aluminum', { color: '#b9c2c8', rough: .4 }], HOLE = ['plastic', { color: '#101416', rough: .8 }], RUB = c => ['rubber', { color: c }], PL = c => ['plastic', { color: c, rough: .4 }];
    const M = Rig.SafetyWire = { wire: .032, gap: 1, pitch: 1 / 28, tpi: 8, low: 50, high: 70, line: .6, space: 4, per: n => (n - 1) * 4 };
    const arc = (x, y, r, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const f = a + (b - a) * i / n; return [x + Math.cos(f) * r, y + Math.sin(f) * r]; }), round = (r, n = 36) => arc(0, 0, r, 0, 2 * PI * (n - 1) / n, n - 1), hexa = r => Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * r, Math.sin(i * PI / 3) * r]);
    const lab = (k, l, x, y, z, s = .5) => k.print(Rig.print(96, 96, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, l, w / 2, h / 2 + 4, 84, '#14202a', { a: 'center', w: 800 }); }, { transparent: true }), s, s, x, y, z, FLAT);
    const P = (x, z, r, a, y) => V(x + Math.cos(a * D) * r, y, z - Math.sin(a * D) * r);
    const thread = (k, m, R, L, pitch, r) => { const n = Math.max(1, Math.round(L / pitch)), p = []; for (let i = 0; i <= n * 12; i++) {
        const a = i / 12 * 2 * PI;
        p.push(V(Math.cos(a) * R, i / (n * 12) * L, -Math.sin(a) * R));
    } k.tube(m, p, r !== null && r !== void 0 ? r : pitch * .36, { soft: true, seg: 5, steps: n * 14 }); };
    function head(k, u, m = CAD) {
        const af = .4375 * u, h = .18 * u, R = af / Math.sqrt(3);
        k.lathe(m, [[0, h], [R * .84, h, .012 * u], [R, h * .82, .008 * u], [R, .02 * u, .008 * u], [R * .9, .008 * u], [0, .008 * u]], 0, 0, 0, { seg: 6 });
        for (let i = 0; i < 6; i++) {
            const a = i * 60 * D;
            k.cyl(HOLE, .034 * u, .004 * u, Math.cos(a) * af * .5, h * .5, -Math.sin(a) * af * .5, { rot: [0, a, PI / 2], bevel: .0005 * u, seg: 18 });
        }
        for (const a of [0, PI / 3, -PI / 3])
            k.box(m, .16 * u, .01 * u, .02 * u, 0, h + .002 * u, 0, { r: .004 * u, rot: [0, a, 0] });
    }
    const washer = (k, u, x, z, y = 0) => k.plate(STEEL, round(.25 * u), .05 * u, x, y + .025 * u, z, { rot: FLAT, bevel: .006 * u, holes: [[0, 0, .13 * u]] });
    function twine(pts, n, r, a0 = 0) { const c = new THREE.CatmullRomCurve3(pts), N = Math.max(8, Math.ceil(n * 13)), A = [], B = []; for (let i = 0; i <= N; i++) {
        const t = i / N, p = c.getPointAt(t), d = c.getTangentAt(t), s = V(0, 1, 0).cross(d).normalize(), u = d.clone().cross(s), a = a0 + t * n * 2 * PI, x = Math.cos(a) * r, y = Math.sin(a) * r;
        A.push(p.clone().addScaledVector(s, x).addScaledVector(u, y));
        B.push(p.clone().addScaledVector(s, -x).addScaledVector(u, -y));
    } return [A, B]; }
    const strand = (k, m, p, r) => k.tube(m, p, r, { soft: true, seg: 6, steps: Math.round(p.length * 1.6) });
    function lace(k, o) {
        var _a;
        const { u, xs, z = 0, y, side = 1, tpi = 8, slack, stop, tail, m = WIRE } = o, r = ((_a = o.wire) !== null && _a !== void 0 ? _a : M.wire) / 2 * u, ap = .4375 * u / 2, Rc = .4375 * u / Math.sqrt(3) + r * .8, q = (x, rr, a, yy = y) => P(x, z, rr, a * side, yy), out = ap + r * 3.4, S = [[], []];
        const over = (x, L, far) => { const c = far ? [210, 150, 90] : [270, 330, 30]; for (const a of c)
            L.push(slack ? q(x, Rc * (a === c[1] ? .55 : .86), a, y + .15 * u) : q(x, Rc, a, y - .012 * u)); };
        xs.forEach((x, i) => {
            if (!i) {
                S[0].push(q(x, ap + r * 1.5, 240, y));
                S[1].push(q(x, ap + r * 1.5, 240, y - r * .4));
            }
            S[0].push(q(x, ap * .9, 240), q(x, 0, 0), q(x, ap * .9, 60));
            over(x, S[1], !i);
            S[1].push(q(x, ap + r * 1.4, 62, y - r));
            const last = i === xs.length - 1;
            if (last && !tail)
                return;
            const from = q(x, out, 60), to = last ? null : q(xs[i + 1], out, 240);
            if (!last) {
                const mid = from.clone().lerp(to, .5);
                if (slack)
                    mid.add(V(0, .05 * u, .14 * u * side));
                const len = from.distanceTo(to) / u, t = twine(slack ? [from, mid, to] : [from, to], Math.round(len * tpi / 2 * 2) / 2, r * 1.02, PI / 2);
                S[0].push(...t[0]);
                S[1].push(...t[1]);
            }
        });
        if (stop) {
            S[0].splice(S[0].length - 3);
            S[1].splice(S[1].length - 4);
        }
        if (tail) {
            const x = xs[xs.length - 1], t = tails(u, x, z, y, side, tail, tpi);
            S[0].push(...t[0]);
            S[1].push(...t[1]);
        }
        for (const p of S)
            strand(k, m, p, r);
    }
    function tails(u, x, z, y, side, tail, tpi = 8) { const r = M.wire / 2 * u, ap = .4375 * u / 2, out = ap + r * 3.4, q = (rr, a, yy = y) => P(x, z, rr, a * side, yy); return tail === 'bent' ? twine([q(out, 60), q(out + .07 * u, 66), q(out + .075 * u, 82, y - .03 * u), q(out + .05 * u, 100, y - .075 * u), q(out + .03 * u, 116, y - .11 * u)], 2, r * 1.02, PI / 2) : twine([q(out, 60), q(out + tail * u, 60)], Math.max(.5, Math.round(tail * tpi / 2 * 2) / 2), r * 1.02, PI / 2); }
    function castle(k, u, m = CAD) {
        const af = .4375 * u, R = af / Math.sqrt(3), ap = af / 2 * .985, d = .125 * u, lo = .19 * u, up = .1 * u, sw = .045 * u, bi = d * 1.04, be = Math.asin(sw / bi), q = k.at(0, 0, 0, [0, PI / 6, 0]);
        q.plate(m, hexa(R), lo, 0, lo / 2, 0, { rot: FLAT, bevel: .013 * u, holes: [[0, 0, bi]] });
        for (let i = 0; i < 6; i++) {
            const c = i * PI / 3, p = (g, t) => [Math.cos(g) * ap - Math.sin(g) * t, Math.sin(g) * ap + Math.cos(g) * t], o = [p(c - PI / 6, sw), [Math.cos(c) * R * .95, Math.sin(c) * R * .95], p(c + PI / 6, -sw), ...arc(0, 0, bi, c + PI / 6 - be, c - PI / 6 + be, 6)];
            q.plate(m, o, up, 0, lo + up / 2 - .003 * u, 0, { rot: FLAT, bevel: .008 * u });
        }
    }
    const HY = .232;
    function stud(k, u, m = CAD) { k.cyl(m, .112 * u, .36 * u, 0, .17 * u, 0, { bevel: .02 * u, seg: 32 }); const t = k.at(0, .2 * u, 0); thread(t, m, .112 * u, .12 * u, u / 28); k.cyl(HOLE, .038 * u, .247 * u, 0, HY * u, 0, { axis: 'x', bevel: .002 * u, seg: 20 }); k.box(PL('#c8282b'), .2 * u, .004 * u, .014 * u, 0, .351 * u, 0, { r: .0015 * u }); }
    function cotter(k, u, kind, m = STEEL) {
        const r = .016 * u, a = .219 * u, h = HY * u, b = .125 * u, t = .352 * u, flat = kind === 'around', v = (x, y, z = 0) => flat ? V(x, h + z, y - h) : V(x, y, z), eye = [v(-a * .9, h - r), v(-a - .05 * u, h - r * 2.4), v(-a - .11 * u, h - r * 2), v(-a - .135 * u, h), v(-a - .11 * u, h + r * 2), v(-a - .05 * u, h + r * 2.4), v(-a * .9, h + r)], one = [v(-b, h + r), v(b, h + r)], two = [v(-b, h - r), v(b, h - r)];
        if (flat) {
            const c = a + r * 1.1, go = s => [V(c - .02 * u, h, s * r), V(c + .004 * u, h, s * .045 * u), P(0, 0, .4375 * u / Math.sqrt(3) + r, -30 * s, h), P(0, 0, c, -52 * s, h), P(0, 0, c + .004 * u, -70 * s, h)];
            one.push(...go(1));
            two.push(...go(-1));
        }
        if (kind === 'up') {
            one.push(v(b + .022 * u, h + .012 * u), v(b + .034 * u, h + .05 * u), v(b + .03 * u, t - .012 * u), v(b - .0 * u, t + r * 1.05), v(b * .55, t + r * 1.1), v(0, t + r * 1.05));
            two.push(v(a - .03 * u, h - r), v(a + r * .9, h - .03 * u), v(a + r * 1.15, h - .08 * u), v(a + r * 1.1, .1 * u), v(a + r * 1.05, .045 * u));
        }
        if (kind === 'bad') {
            one.push(v(b + .04 * u, h + .012 * u), v(b + .075 * u, h + .06 * u), v(b + .06 * u, t + .03 * u), v(b * .3, t + .075 * u), v(-b, t + .06 * u), v(-a - .12 * u, t + .02 * u));
            two.push(v(a - .01 * u, h - r), v(a + .05 * u, h - .02 * u), v(a + .085 * u, h - .09 * u), v(a + .07 * u, .08 * u), v(a + .075 * u, .015 * u), v(a + .15 * u, r));
        }
        k.tube(m, [...one].reverse().concat([...eye].reverse(), two), r, { soft: true, seg: 9, steps: 150 });
    }
    function glasses(k, { lens, frame, shield, round: rd }) {
        const o = [[-.5, .28], [.5, .3], [.56, .1], [.42, -.28], [-.2, -.34], [-.5, -.12]], c = Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * 2 * PI) * .46, Math.sin(i / 30 * 2 * PI) * .42]);
        for (const s of [-1, 1]) {
            const l = rd ? c : o.map(([x, y]) => [x * s, y]);
            if (!rd && s < 0)
                l.reverse();
            const q = k.at(s * .64, .42, 0, [-.12, 0, 0]);
            q.plate(lens, l, .03, 0, 0, 0, { bevel: .008 });
            q.tube(frame, [...l, l[0]].map(([x, y]) => V(x * 1.02, y * 1.02, 0)), .035, { soft: !!rd, seg: 8, steps: 80, bend: .08 });
            k.tube(frame, [V(s * 1.2, .6, -.02), V(s * 1.24, .6, -.4), V(s * 1.22, .58, -1.7), V(s * 1.18, .34, -2.2)], .042, { soft: true, seg: 8, steps: 40 });
            if (shield)
                k.plate(lens, [[0, -.24], [.85, -.1], [.85, .26], [0, .28]], .03, s * 1.23, .4, -.03, { rot: [0, PI / 2, 0], bevel: .008 });
        }
        k.tube(frame, [V(-.2, .55, 0), V(0, .62, .05), V(.2, .55, 0)], .04, { soft: true, seg: 8, steps: 20 });
    }
    function spool(k, m, r, name, size, col) {
        k.cyl(PL('#20282e'), .92, .09, 0, .05, 0, { seg: 60, bevel: .02 });
        k.cyl(PL('#20282e'), .42, 1.15, 0, .6, 0, { seg: 40, bevel: .01 });
        for (let i = 0, n = Math.floor(.98 / (r * 2.05)); i < n; i++)
            k.ring(m, .72, r, 0, .13 + i * r * 2.05, 0, { axis: 'y', thin: 6, seg: 48 });
        k.cyl(PL('#20282e'), .92, .09, 0, 1.18, 0, { seg: 60, bevel: .02 });
        k.tube(m, [V(.72, .8, .1), V(.9, .7, .5), V(1.1, .35, .9), V(1.0, .06, 1.25)], r, { soft: true, seg: 6, steps: 30 });
        k.add(new THREE.CircleGeometry(.84, 60), Rig.print(420, 420, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 92); text(g, size, w / 2, 205, 104, '#16212b', { a: 'center', w: 800 }); text(g, 'inch', w / 2, 276, 46, '#16212b', { a: 'center' }); text(g, name, w / 2, 336, 44, '#16212b', { a: 'center', w: 800 }); }), 0, 1.23, 0, FLAT);
    }
    G['safety-wire'] = () => {
        const S = {}, H = { S }, out = Rig.gear((k, part) => {
            bench(part);
            const st = stations(part, S);
            const keep = q => { q.group.userData.keep = true; return q; };
            {
                const u = 4.2, s = st('pairSet', .4, .05, 0), y0 = .75, A = -u / 2, B = u / 2;
                H.u = u;
                const c = s.part('swCover');
                c.box(DARK, 8.4, .42, 4.6, 0, .2, 0, { r: .1 });
                c.box(RUB('#7d5a3c'), 8.1, .06, 4.3, 0, .44, 0, { r: .02 });
                c.box(PLATE, 8.2, .3, 4.4, 0, .6, 0, { r: .1 });
                c.print(Rig.print(900, 90, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, 'COVER H5-31   Designed by J. A. Orcutt', 20, 48, 44, '#3b464d', { w: 700 }); }, { transparent: true }), 3.6, .36, 2, .752, 1.9, FLAT);
                lab(c, 'A', A - 1.35, .753, 0, .55);
                lab(c, 'B', B + 1.45, .753, .4, .55);
                for (const x of [A, B]) {
                    washer(c, u, x, 0, y0);
                    c.cyl(CAD, .122 * u, .3 * u, x, y0 + .02 * u, 0, { bevel: .004 * u, seg: 30 });
                }
                const wy = y0 + .05 * u;
                H.bolt = {};
                for (const [n, x] of [['swA', A], ['swB', B]]) {
                    const q = keep(s.part(n, x, wy, 0));
                    head(q, u);
                    H.bolt[n] = q.group;
                }
                H.boltY = wy;
                const y = wy + .09 * u;
                H.tw = {};
                for (const t of [0, 2, 4, 6, 8, 10, 12, 14, 16]) {
                    const q = keep(s.part('swTwist'));
                    lace(q, { u, xs: [A, B], y, tpi: t, stop: true });
                    if (t === 0) { }
                    H.tw[t] = q.group;
                }
                const f = keep(s.part('swWire'));
                lace(f, { u, xs: [A, B], y });
                H.full = f.group;
                H.tail = {};
                for (let i = 1; i <= 8; i++) {
                    const q = keep(s.part('swTail'));
                    for (const p of tails(u, B, 0, y, 1, i / 8))
                        strand(q, WIRE, p, M.wire / 2 * u);
                    H.tail[i] = q.group;
                }
                const b = keep(s.part('swTail'));
                for (const p of tails(u, B, 0, y, 1, 'bent'))
                    strand(b, WIRE, p, M.wire / 2 * u);
                H.bent = b.group;
                const l = keep(s.part('swEnd'));
                for (const p of twine([V(-.55, .12, 0), V(.5, .12, 0)], 1.5, .07, 0))
                    strand(l, WIRE, p, .067);
                l.box(PL('#ffd257'), .42, .06, .42, .68, .12, 0, { r: .03 });
                H.loose = l.group;
                const w = (a, yy, r) => P(.4 + A, 0, r, a, TOP + .04 + .05 + yy);
                H.spots = { far: w(60, y, 1.28), near: w(-60, y, 1.28), top: V(.4 + A, TOP + .09 + wy + .2 * u, 0) };
            }
            {
                const u = 2.5, s = st('dirsSet', .4, .05, 0);
                H.dir = {};
                [['drL', -2.75, -1, '1'], ['drR', 2.55, 1, '2']].forEach(([n, x, side, l]) => {
                    const p = s.part(n, x, 0, -.1);
                    p.box(DARK, 4.7, .36, 3.3, 0, .18, 0, { r: .08 });
                    p.box(PLATE, 4.6, .24, 3.2, 0, .46, 0, { r: .08 });
                    lab(p, l, -1.95, .583, 1.2, .6);
                    p.print(Rig.print(500, 170, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#8f1d20'; g.lineWidth = 13; g.beginPath(); g.arc(85, 85, 52, .6, -1.2 - .0, false); g.stroke(); const a = .6; g.save(); g.translate(85 + Math.cos(-1.2) * 52, 85 + Math.sin(-1.2) * 52); g.restore(); g.beginPath(); g.arc(85, 85, 1, 0, 7); g.fill(); g.save(); g.translate(85 + Math.cos(a) * 52, 85 + Math.sin(a) * 52); g.rotate(a - PI / 2); g.beginPath(); g.moveTo(30, 0); g.lineTo(-10, -26); g.lineTo(-10, 26); g.fill(); g.restore(); text(g, 'loosens', 165, 90, 72, '#8f1d20', { w: 800 }); }, { transparent: true }), 1.7, .58, .95, .584, 1.2, FLAT);
                    const o = H.dir[n] = { heads: [] };
                    for (const X of [-u / 2, u / 2]) {
                        washer(p, u, X, 0, .58);
                        const q = keep(p.at(X, .58 + .05 * u, 0));
                        head(q, u);
                        o.heads.push(q.group);
                    }
                    const w = keep(p.at());
                    lace(w, { u, xs: [-u / 2, u / 2], y: .58 + .14 * u, side, tail: 'bent' });
                    o.wire = w.group;
                    const z = keep(p.at());
                    lace(z, { u, xs: [-u / 2, u / 2], y: .58 + .14 * u, side, tail: 'bent', slack: true });
                    o.slack = z.group;
                });
            }
            {
                const s = st('wiresSet', .5, 0, 0);
                [['wrS32', WIRE, .032, 'STAINLESS', '0.032', '#8b98a1'], ['wrS20', WIRE, .020, 'STAINLESS', '0.020', '#8b98a1'], ['wrCu', ['copper', { rough: .3 }], .020, 'COPPER', '0.020', '#e0b321'], ['wrAl', ['aluminum', { color: '#9db8dc', rough: .35 }], .032, 'ALUMINUM', '0.032', '#3f78c4']].forEach(([n, m, r, a, b, c], i) => { spool(s.part(n, (i - 1.5) * 2.35, 0, -1.15), m, r * 1.1, a, b, c); });
                const o = s.part('wrOld', 2.7, .09, 1.75);
                for (const p of twine([V(-1.2, 0, .3), V(-.6, .05, -.12), V(.05, .02, .16), V(.6, .04, -.2), V(1.2, 0, .1)], 6, .045))
                    strand(o, ['steel', { color: '#a9a79c', rough: .5 }], p, .043);
                const j = s.part('wrCard', -1.5, .02, 1.75);
                j.box(['paper', { color: '#f4f1e6' }], 4.6, .02, 1.75, 0, 0, 0, { r: .005 });
                j.print(Rig.print(1380, 520, (g, w, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, w, h); text(g, 'JOB CARD: cover H5-31', 40, 75, 66, '#16212b', { w: 800 }); text(g, 'Steel bolts, 1 inch apart', 40, 180, 58, '#16212b'); text(g, 'Hole in each head: 0.070 inch', 40, 275, 58, '#b5161c', { w: 800 }); text(g, 'Double twist', 40, 370, 58, '#16212b'); text(g, 'Designed by J. A. Orcutt', 40, 465, 38, '#5b6770'); }), 4.55, 1.71, 0, .012, 0, FLAT);
            }
            {
                const s = st('traySet', .5, 0, 0), g1 = ['glass', { color: '#e9f6fb', opacity: .42 }], eye = {};
                const a = keep(s.part('eyShield', -2.9, .05, -.7, [0, .5, 0]));
                glasses(a, { lens: g1, frame: PL('#2f6fb4'), shield: true });
                const b = keep(s.part('eyPlain', .2, .05, -.7, [0, .5, 0]));
                glasses(b, { lens: g1, frame: ['steel', Object.assign({ color: '#b98f45', rough: .3 }, CLEAN)], round: true });
                const c = keep(s.part('eySun', 3.3, .05, -.7, [0, .5, 0]));
                glasses(c, { lens: ['gloss', { color: '#1b2327' }], frame: PL('#15191c') });
                H.eye = { eyShield: a.group, eyPlain: b.group, eySun: c.group };
                const t = H.tool = {}, T4 = (n, x, z, ry) => { const q = keep(s.part(n, x, .03, z, [0, ry, 0])); t[n] = q.group; return q; };
                {
                    const q = T4('tlTorque', -.6, -2.35, 0);
                    q.cyl(STEEL, .24, .24, -2.1, .24, 0, { seg: 36, bevel: .03 });
                    q.cyl(DARK, .13, .05, -2.1, .38, 0, { seg: 28, bevel: .01 });
                    q.box(STEEL, .5, .17, .17, -1.75, .24, 0, { r: .05 });
                    q.cyl(STEEL, .1, 2, -.6, .24, 0, { axis: 'x', seg: 26, bevel: .02 });
                    q.cyl(DARK, .165, 1.35, 1.05, .24, 0, { axis: 'x', seg: 32, bevel: .03 });
                    for (let i = 0; i < 9; i++)
                        q.ring(DARK, .165, .01, .5 + i * .13, .24, 0, { axis: 'x', thin: 6, seg: 26 });
                    q.cyl(RUB('#1c2125'), .155, .2, 1.84, .24, 0, { axis: 'x', seg: 28, bevel: .03 });
                }
                {
                    const q = T4('tlSpool', 3.9, -1.9, 0);
                    const z = q.at();
                    spool(z, WIRE, .035, 'STAINLESS', '0.032', '#8b98a1');
                    q.group.scale.setScalar(.72);
                }
                {
                    const q = T4('tlTwister', 1.4, .75, .05);
                    for (const e of [-1, 1]) {
                        q.plate(STEEL, [[-2.05, 0], [-2.02, .09 * e], [-1.4, .24 * e], [-1.05, .25 * e], [-1.0, .0]].map(p => p).sort(() => 0), .2, 0, .2, 0, { rot: FLAT, bevel: .02 });
                        q.tube(STEEL, [V(-1.2, .2, .05 * e), V(-.75, .2, .26 * e), V(0, .2, .42 * e), V(.9, .2, .38 * e), V(1.5, .2, .16 * e)], .085, { soft: true, seg: 12, steps: 50 });
                    }
                    q.cyl(DARK, .22, .28, -1.18, .2, 0, { seg: 36, bevel: .03 });
                    q.cyl(STEEL, .055, 2.3, .35, .2, 0, { axis: 'x', seg: 16, bevel: .01 });
                    const p = [];
                    for (let i = 0; i <= 90; i++) {
                        const f = i / 90 * 2 * PI * 5;
                        p.push(V(-.6 + i / 90 * 1.9, .2 + Math.cos(f) * .06, Math.sin(f) * .06));
                    }
                    q.tube(DARK, p, .022, { soft: true, seg: 6, steps: 130 });
                    q.sleeve(STEEL, .2, .26, .06, 1.42, .2, 0, { axis: 'x', seg: 36, bevel: .02 });
                    q.cyl(DARK, .16, .42, 2.0, .2, 0, { axis: 'x', seg: 32, bevel: .05 });
                    for (let i = 0; i < 14; i++) {
                        const a = i / 14 * 2 * PI;
                        q.box(DARK, .34, .018, .018, 2.0, .2 + Math.cos(a) * .16, Math.sin(a) * .16, { r: .005, rot: [a, 0, 0] });
                    }
                    q.cyl(STEEL, .05, .5, 1.65, .2, 0, { axis: 'x', seg: 16, bevel: .01 });
                }
                {
                    const q = T4('tlCut', -2.6, 1.6, .25);
                    for (const e of [-1, 1]) {
                        const o = [[-.95, .015 * e], [-.8, .17 * e], [-.35, .25 * e], [.02, .16 * e], [.02, .0]];
                        q.plate(STEEL, e > 0 ? o.reverse() : o, .2, 0, .2, 0, { rot: FLAT, bevel: .025 });
                        q.tube(RUB('#c8282b'), [V(.02, .2, -.06 * e), V(.4, .2, -.24 * e), V(1.0, .2, -.36 * e), V(1.75, .2, -.28 * e)], .105, { soft: true, seg: 14, steps: 44 });
                    }
                    q.cyl(DARK, .15, .27, -.08, .2, 0, { seg: 32, bevel: .03 });
                }
                const f = keep(s.at(-2.3, .2, 1.5));
                f.cyl(WIRE, .045, .32, 0, 0, 0, { axis: 'x', seg: 10, bevel: .005 });
                H.chip = f.group;
            }
            {
                const u = .66, s = st('rowSet', .3, .05, 0), c = s.part('rwRail');
                c.box(DARK, 12, .3, 2.5, 0, .15, 0, { r: .06 });
                c.box(PLATE, 11.9, .24, 2.4, 0, .4, 0, { r: .06 });
                const X = i => (i - 2) * M.space * u, k2 = 1.72, y = .52 + .14 * u * k2;
                H.row = {};
                H.rowB = [];
                for (let i = 0; i < 5; i++) {
                    const q = s.part('rwB' + (i + 1), X(i), .52, 0);
                    washer(q, u * k2, 0, 0);
                    head(q.at(0, .05 * u * k2, 0), u * k2);
                    lab(c, String(i + 1), X(i), .523, .95, .42);
                }
                c.print(Rig.print(1600, 120, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#8f1d20'; g.lineWidth = 5; for (let i = 0; i < 4; i++) {
                    const a = 12 + i * 394, b = a + 394;
                    g.beginPath();
                    g.moveTo(a, 20);
                    g.lineTo(a, 100);
                    g.moveTo(b, 20);
                    g.lineTo(b, 100);
                    g.moveTo(a, 60);
                    g.lineTo(a + 130, 60);
                    g.moveTo(b - 130, 60);
                    g.lineTo(b, 60);
                    g.stroke();
                    text(g, '4 in.', (a + b) / 2, 63, 50, '#8f1d20', { a: 'center', w: 800 });
                } }, { transparent: true }), 1600 / 394 * M.space * u, 1600 / 394 * M.space * u * 120 / 1600, X(2) - .0, .523, -.85, FLAT);
                for (let n = 2; n <= 5; n++) {
                    const q = keep(s.part('rwWire'));
                    lace(q, { u: u * k2, xs: Array.from({ length: n }, (_, i) => X(i)), y, tpi: 8, tail: 'bent', wire: .027 });
                    H.row[n] = q.group;
                }
                H.rowX = X;
            }
            {
                const u = 2.35, s = st('samplesSet', .5, .02, .1);
                [['smA', { side: 1, slack: true, tail: 'bent' }, 'A'], ['smB', { side: 1, tail: .95 }, 'B'], ['smC', { side: -1, tail: 'bent' }, 'C'], ['smD', { side: 1, tail: 'bent' }, 'D']].forEach(([n, o, l], i) => { const p = s.part(n, (i % 2 - .5) * 5, 0, (i > 1 ? 1 : -1) * 1.5); p.box(DARK, 4.7, .24, 2.75, 0, .12, 0, { r: .06 }); p.box(PLATE, 4.6, .2, 2.65, 0, .32, 0, { r: .06 }); lab(p, l, -2.02, .424, .98, .56); for (const X of [-u / 2, u / 2]) {
                    washer(p, u, X, 0, .42);
                    head(p.at(X, .42 + .05 * u, 0), u);
                } lace(p, Object.assign({ u, xs: [-u / 2, u / 2], y: .42 + .14 * u }, o)); });
            }
            {
                const u = 6.4, s = st('castleSet', .5, .02, .1), c = s.part('csPlate');
                c.box(DARK, 5.6, .6, 4.4, 0, .3, 0, { r: .1 });
                c.box(PLATE, 5.4, .3, 4.2, 0, .72, 0, { r: .08 });
                washer(c, u, 0, 0, .87);
                const y = .87 + .05 * u;
                const b = s.part('csBolt', 0, y, 0);
                stud(b, u);
                H.TURN = .18;
                const n = keep(s.part('csNut', 0, y, 0));
                castle(n.at(0, 0, 0, [0, H.TURN * M.line * 2 * PI, 0]), u);
                H.nut = n.group;
                const p = keep(s.part('csPin', 0, y, 0));
                cotter(p, u, 'up');
                H.pin = p.group;
                const f = keep(s.part('csFree', .2, -1.22, 2.75));
                f.tube(STEEL, [V(1.55, 1.5 + .1, 0), V(-.3, 1.5 + .1, 0), V(-.62, 1.5 + .24, 0), V(-1.0, 1.5 + .2, 0), V(-1.15, 1.5, 0), V(-1.0, 1.5 - .2, 0), V(-.62, 1.5 - .24, 0), V(-.3, 1.5 - .1, 0), V(1.2, 1.5 - .1, 0)], .1, { soft: true, seg: 10, steps: 90 });
                H.free = f.group;
            }
            {
                const u = 5, s = st('pinsSet', .45, .02, .1), c = s.part('pnPlate');
                c.box(DARK, 10.6, .4, 3.6, 0, .2, 0, { r: .08 });
                c.box(PLATE, 10.5, .24, 3.5, 0, .5, 0, { r: .08 });
                [['pnA', 'up', 'A'], ['pnB', 'bad', 'B'], ['pnC', 'around', 'C']].forEach(([n, kd, l], i) => { const x = (i - 1) * 3.45, q = s.part(n, x, .62, -.2); washer(q, u, 0, 0); const w = q.at(0, .05 * u, 0); stud(w, u); castle(w, u); cotter(w, u, kd); lab(c, l, x - .9, .623, 1.35, .56); });
            }
            {
                const s = st('buckleSet', .4, 0, .2), y = 1.35, p = u => u / 28 * 2.6;
                const pi = p(1);
                for (const x of [-5.6, 5.6]) {
                    const q = s.part('tbPost' + (x < 0 ? 'L' : 'R'), x, 0, 0);
                    q.box(DARK, .9, .18, 1.8, 0, .09, 0, { r: .04 });
                    q.box(DARK, .4, 1.7, .7, 0, .9, 0, { r: .08 });
                    q.cyl(STEEL, .3, .5, 0, y, 0, { axis: 'x', seg: 32, bevel: .04 });
                }
                const b = keep(s.part('tbBarrel', 0, y, 0));
                b.lathe(['brass', { rough: .3 }], [[0, 2.75], [.3, 2.75, .03], [.33, 2.55, .05], [.34, 1.4, .2], [.42, .7, .3], [.44, .25, .05], [.44, -.25, .05], [.42, -.7, .3], [.34, -1.4, .2], [.33, -2.55, .05], [.3, -2.75, .03], [0, -2.75]], 0, 0, 0, { rot: [0, 0, -PI / 2], seg: 44 });
                b.cyl(HOLE, .12, .9, 0, 0, 0, { bevel: .005, seg: 26 });
                for (const e of [-1, 1])
                    b.box(HOLE, .55, .1, .09, e * 2.5, .29, 0, { r: .01 });
                H.barrel = b.group;
                H.term = {};
                for (const [n, e] of [['tbL', -1], ['tbR', 1]]) {
                    const q = keep(s.part(n, 0, y, 0)), z = q.at(e * 2.75, 0, 0, [0, 0, e > 0 ? -PI / 2 : PI / 2]);
                    const m = ['steel', Object.assign({ color: '#cdd5da', rough: .28 }, CLEAN)];
                    z.cyl(m, .19, 2.1, 0, -1.03, 0, { bevel: .02, seg: 28 });
                    const h = z.at(0, -2.05, 0);
                    thread(h, m, .19, 2.0, pi, .033);
                    z.cyl(m, .245, 1.5, 0, .78, 0, { bevel: .05, seg: 32 });
                    const cb = [];
                    for (let j = 0; j < 6; j++) {
                        const a0 = j / 6 * 2 * PI, L = 2.6, pts = [];
                        for (let i = 0; i <= 26; i++) {
                            const a = a0 + i / 26 * 2 * PI * 3.2;
                            pts.push(V(Math.cos(a) * .085, 1.48 + i / 26 * L, Math.sin(a) * .085));
                        }
                        z.tube(['steel', { color: '#aeb8be', rough: .35 }], pts, .045, { soft: true, seg: 6, steps: 40 });
                    }
                    z.cyl(['steel', { color: '#aeb8be', rough: .35 }], .05, 2.6, 0, 2.78, 0, { seg: 10, bevel: .005 });
                    H.term[n] = { g: q.group, e };
                }
                for (const [n, e] of [['tbClipL', -1], ['tbClipR', 1]]) {
                    const q = keep(s.part(n, 0, y, 0));
                    q.tube(WIRE, [V(e * 1.0, .27, 0), V(e * 2.5, .27, 0), V(e * 2.82, .27, 0), V(e * 3.02, .34, 0), V(e * 3.0, .47, 0), V(e * 2.75, .48, 0), V(e * 1.6, .46, 0), V(e * .8, .5, 0), V(e * .35, .54, 0), V(e * .12, .5, 0), V(e * .05, .36, 0), V(e * .06, .1, 0)], .04, { soft: true, seg: 9, steps: 110 });
                    H['clip' + (e < 0 ? 'L' : 'R')] = q.group;
                }
                H.setThreads = v => { var _a; H.threads = v; for (const n in H.term)
                    H.term[n].g.position.x = H.term[n].e * v * pi; H.barrel.rotation.x = -(v - 2) * 2 * PI; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
            }
        }, { scale: 1 });
        H.group = out;
        H.attach = rig => rig.world.attach(H.loose);
        const shade = () => { var _a; return (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); };
        H.stage = (o = {}) => { for (const n in H.tw)
            H.tw[n].visible = +n === o.twist; H.full.visible = !!o.full; for (const n in H.tail)
            H.tail[n].visible = +n === o.tail; H.bent.visible = !!o.bent; shade(); };
        H.loosen = v => { H.turned = v; H.gap = v * M.pitch; const b = H.bolt.swA; b.position.y = H.boltY + H.gap * H.u; shade(); };
        H.setTwist = v => { H.tpi = v; H.stage({ twist: v }); };
        H.setTail = v => { H.tailIn = v; H.stage({ full: true, tail: Math.round(v * 8) }); };
        H.setRow = n => { H.rowN = n; for (const i in H.row)
            H.row[i].visible = +i === n; shade(); };
        H.setNut = v => { H.nutAt = v; H.torque = M.low - 10 + v * 40; shade(); };
        H.scene = (name, o = {}) => {
            var _a, _b, _c, _d, _e;
            S.only(name);
            H.loosen(0);
            H.bolt.swA.rotation.y = H.bolt.swB.rotation.y = 0;
            H.stage(o);
            if (o.holes)
                H.bolt.swB.rotation.y = o.holes * D;
            H.tpi = (_a = o.twist) !== null && _a !== void 0 ? _a : 8;
            H.tailIn = ((_b = o.tail) !== null && _b !== void 0 ? _b : 3) / 8;
            H.loose.visible = !!o.loose;
            H.loose.position.set(1.6, TOP + .95, 3.0);
            H.loose.rotation.set(0, .25, 0);
            for (const n in H.dir) {
                const d = H.dir[n];
                d.wire.visible = true;
                d.slack.visible = false;
                for (const h of d.heads)
                    h.rotation.y = 0;
            }
            for (const n in H.eye)
                H.eye[n].visible = !o.job || n === 'eyShield';
            for (const n in H.tool)
                H.tool[n].visible = o.job || n === 'tlCut';
            H.chip.visible = false;
            H.chip.position.set(-2.3 - 1.1, .2, 1.5);
            H.setRow((_c = o.row) !== null && _c !== void 0 ? _c : 2);
            H.setNut((_d = o.nut) !== null && _d !== void 0 ? _d : 0);
            H.nut.rotation.y = 0;
            H.pin.visible = !!o.pin;
            H.free.visible = !o.pin;
            H.setThreads((_e = o.threads) !== null && _e !== void 0 ? _e : 2);
            H.clipL.visible = H.clipR.visible = !!o.clips;
            shade();
            return H;
        };
        return H;
    };
    Object.assign(Rig.PARTS || (Rig.PARTS = {}), {
        swCover: ['Cover', 'Two bolts hold it.'], swA: ['Bolt A', 'Its head is drilled.'], swB: ['Bolt B', 'Its head is drilled.'], swTwist: ['Safety wire', 'Two strands, twisted.'], swWire: ['Safety wire', 'From A to B.'], swTail: ['Pigtail', 'The twisted end of the wire.'], swEnd: ['Wire end', 'Drag it.'],
        drL: ['Pair 1', 'Follow the wire from head to head.'], drR: ['Pair 2', 'Follow the wire from head to head.'],
        wrS32: ['Stainless, 0.032', 'Steel that does not rust.'], wrS20: ['Stainless, 0.020', 'The same steel, thinner.'], wrCu: ['Copper, 0.020', 'Soft. It breaks easily.'], wrAl: ['Aluminum, 0.032', 'Light and soft.'], wrOld: ['Piece of old wire', 'It came off this cover.'], wrCard: ['Job card', 'What this job needs.'],
        eyShield: ['Safety glasses with side shields', 'Closed at the sides.'], eyPlain: ['Reading glasses', 'Open at the sides.'], eySun: ['Sunglasses', 'Dark, and open at the sides.'], tlTorque: ['Torque wrench', 'It tightens to a number.'], tlSpool: ['New wire', 'Stainless, 0.032 inch.'], tlTwister: ['Wire twister pliers', 'Pull the knob and the pliers spin.'], tlCut: ['Cutters', 'They cut the pigtail.'],
        rwRail: ['Rail', 'Five bolts, 4 inches apart.'], rwB1: ['Bolt 1', ''], rwB2: ['Bolt 2', ''], rwB3: ['Bolt 3', ''], rwB4: ['Bolt 4', ''], rwB5: ['Bolt 5', ''], rwWire: ['One wire', 'It joins the bolts.'],
        smA: ['Pair A', 'Look at the loop, the wire and the end.'], smB: ['Pair B', 'Look at the loop, the wire and the end.'], smC: ['Pair C', 'Look at the loop, the wire and the end.'], smD: ['Pair D', 'Look at the loop, the wire and the end.'],
        csPlate: ['Joint', 'A moving joint of the training part.'], csBolt: ['Bolt end', 'The red line shows where the hole runs.'], csNut: ['Castle nut', 'Six slots.'], csPin: ['Cotter pin', 'Through nut and bolt.'], csFree: ['New cotter pin', 'Waiting for its hole.'],
        pnPlate: ['Test plate', 'Three finished nuts.'], pnA: ['Nut A', 'Follow both prongs.'], pnB: ['Nut B', 'Follow both prongs.'], pnC: ['Nut C', 'Follow both prongs.'],
        tbBarrel: ['Barrel', 'Turn it, and both ends move.'], tbL: ['Left terminal', 'Left-hand thread.'], tbR: ['Right terminal', 'Right-hand thread.'], tbClipL: ['Lock clip', 'One for each end.'], tbClipR: ['Lock clip', 'One for each end.'], tbPostL: ['Holder', 'It holds the cable.'], tbPostR: ['Holder', 'It holds the cable.']
    });
})();
