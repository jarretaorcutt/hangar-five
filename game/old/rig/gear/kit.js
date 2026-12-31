(function () {
    'use strict';
    const T = THREE, Rig = window.Rig, PI = Math.PI, { V, mix, clamp } = Rig, TOP = 1.6;
    const GOLD = ['brass', { color: '#efc566', rough: .24, dirt: [0, 0, 0, 0], grain: [10, .004, .05, .02] }], TIN = ['copper', { color: '#d8d3cc', rough: .24, dirt: [0, 0, 0, 0] }], TAPE = ['cloth', { color: '#ece7d6' }], MAT = ['rubber', { color: '#27323a' }], WIRE = { red: '#c8282b', black: '#1b1d20', white: '#e8e6de', blue: '#2f62b5', yellow: '#e2b521', green: '#2f8a4b' }, INS = c => ['plastic', { color: WIRE[c] || c, rough: .36 }];
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    function skinOf(nu, nv, at, keep, flip) {
        const p = [], uv = [], ix = [];
        for (let i = 0; i <= nu; i++)
            for (let j = 0; j <= nv; j++) {
                const q = at(i / nu, j / nv);
                p.push(q[0], q[1], q[2]);
                uv.push(i / nu * 3, j / nv * 2);
            }
        const n = nv + 1;
        for (let i = 0; i < nu; i++)
            for (let j = 0; j < nv; j++) {
                if (keep && !keep((i + .5) / nu, (j + .5) / nv))
                    continue;
                const a = i * n + j, b = a + n;
                flip ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1);
            }
        const g = new T.BufferGeometry;
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        g.setIndex(ix);
        g.computeVertexNormals();
        const N = g.attributes.normal, A = g.attributes.position;
        for (let i = 0; i <= nu; i++) {
            const a = i * n, b = a + nv;
            if (Math.abs(A.getX(a) - A.getX(b)) + Math.abs(A.getY(a) - A.getY(b)) + Math.abs(A.getZ(a) - A.getZ(b)) < 1e-5) {
                const s = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
                N.setXYZ(a, s.x, s.y, s.z);
                N.setXYZ(b, s.x, s.y, s.z);
            }
        }
        return g;
    }
    const text = (g, s, x, y, px, c = '#16212b', o = {}) => { g.fillStyle = c; g.font = `${o.w || 700} ${px}px Inter,Arial,sans-serif`; g.textAlign = o.a || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    function live(w, h, draw, o = {}) { var _a, _b; let say = {}; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.MeshStandardMaterial(Object.assign({ map: t, roughness: .45 }, (o.glow ? { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: o.glow } : {}))); const paint = () => { g.clearRect(0, 0, w, h); draw(g, w, h, say); t.needsUpdate = true; }; paint(); (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) === null || _b === void 0 ? void 0 : _b.then(paint); return { m, set(v) { var _a; say = v; paint(); (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.wake(300); } }; }
    const bench = part => { const b = part('bench'); b.box(['wood', { axis: 'x' }], 13, .22, 6.4, 0, TOP - .11, 0, { r: .05 }); b.box(MAT, 12.2, .04, 5.6, 0, TOP + .015, 0, { r: .015 }); for (const x of [-6, 6])
        for (const z of [-2.8, 2.8])
            b.box(['powder', { color: '#3a454d' }], .28, TOP - .22, .28, x, (TOP - .22) / 2, z, { r: .04 }); for (const z of [-2.8, 2.8])
        b.box(['powder', { color: '#3a454d' }], 12, .2, .16, 0, .5, z, { r: .03 }); return b; };
    const stations = (part, S) => { Object.defineProperty(S, 'only', { enumerable: false, value: name => { var _a; for (const n in S)
            S[n].visible = n === name + 'Set'; (_a = Rig.current) === null || _a === void 0 ? void 0 : _a.rig.shade(); } }); return (name, x = 0, y = 0, z = 0) => { const s = part(name, x, TOP + .04 + y, z); s.group.userData.keep = true; S[name] = s.group; return s; }; };
    const titleBlock = (g, x, y, w, h, o = {}) => {
        const l = x - w, t = y - h, c = o.color || '#1d2a33', f = h / 5;
        g.save();
        g.strokeStyle = c;
        g.lineWidth = o.line || 2;
        g.strokeRect(l, t, w, h);
        for (const q of [2, 3.5]) {
            g.beginPath();
            g.moveTo(l, t + f * q);
            g.lineTo(x, t + f * q);
            g.stroke();
        }
        g.beginPath();
        g.moveTo(l + w * .68, t + f * 2);
        g.lineTo(l + w * .68, y);
        g.stroke();
        text(g, o.title || '', l + w * .03, t + f, f * .95, c, { w: 800 });
        text(g, 'Designed by J. A. Orcutt', l + w * .03, t + f * 2.75, f * .68, c);
        text(g, 'NO. ' + (o.no || 'H5-100'), l + w * .03, t + f * 4.25, f * .72, c);
        text(g, 'REV ' + (o.rev || 'A'), l + w * .71, t + f * 2.75, f * .8, c, { w: 800 });
        text(g, o.sheet || 'SHEET 1 OF 1', l + w * .71, t + f * 4.25, f * .5, c);
        g.restore();
    };
    Rig.Kit = { TOP, GOLD, TIN, TAPE, MAT, WIRE, INS, smooth, skinOf, text, live, bench, stations, titleBlock };
    Object.assign(Rig.PARTS || (Rig.PARTS = {}), { bench: ['Bench', 'A clean mat. Loose strands and dust cause faults.'] });
})();
