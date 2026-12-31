(function () {
    'use strict';
    const T = typeof THREE === 'undefined' ? null : THREE, Rig = window.Rig || (window.Rig = {}), PI = Math.PI, { sin, cos, abs, min, max } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
    if (!T || !Rig.form)
        return;
    const V = Rig.V, ASK = new URLSearchParams(location.search).get('rigq'), HOLD = ASK !== null;
    const DAY = { dir: [-.42, .8, .5], key: ['#fff1da', 3.4], hemi: ['#cfe3f4', '#8d8f86', .75], env: .75, exposure: .9, fog: null, reach: 46, top: 120 };
    const SKY = `uniform sampler2D n;uniform vec3 sun;varying vec3 d;
 float fb(vec2 p){float v=0.,a=.54;mat2 r=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*texture2D(n,p).b;p=r*p+.31;a*=.46;}return v;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sun),0.);
 vec3 c=mix(vec3(.66,.79,.93),vec3(.2,.44,.85),smoothstep(0.,.25,y));c=mix(c,vec3(.04,.15,.47),smoothstep(.1,.9,y));c+=vec3(1.,.88,.68)*(pow(s,1800.)*20.+pow(s,60.)*.16+pow(s,7.)*.07);
 vec2 p=v.xz/(y+.1)*.15;p+=.1*vec2(texture2D(n,p*.4).b,texture2D(n,p*.4+.43).b);float q=fb(p),q2=fb(p+normalize(sun.xz)*.05),o=smoothstep(.56,.72,q)*smoothstep(.01,.12,v.y);
 c=mix(c,mix(vec3(.62,.69,.79),vec3(1.25,1.22,1.16),clamp(.55+(q-q2)*6.,0.,1.)),o*.85);
 if(v.y<0.)c=mix(c,vec3(.45,.46,.42),smoothstep(0.,-.04,v.y));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
    function open(el, o = {}) {
        if (!Rig.finish || !Rig.pace || !Rig.noise)
            return null;
        let R;
        try {
            R = new T.WebGLRenderer({ antialias: !Rig.able, powerPreference: 'high-performance' });
        }
        catch (_a) {
            return null;
        }
        const canvas = R.domElement, scene = new T.Scene, cam = new T.PerspectiveCamera(o.fov || 64, 1, o.near || .12, 1600), world = new T.Group, post = Rig.finish(R);
        canvas.className = 'hall-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        el.prepend(canvas);
        cam.rotation.order = 'YXZ';
        scene.add(world);
        R.debug.checkShaderErrors = /^(127\.|localhost$)/.test(location.hostname);
        R.toneMapping = T.ACESFilmicToneMapping;
        R.shadowMap.enabled = true;
        R.shadowMap.type = T.PCFSoftShadowMap;
        R.shadowMap.autoUpdate = false;
        const sun = new T.DirectionalLight('#fff', 1), hemi = new T.HemisphereLight('#fff', '#888', .5);
        sun.castShadow = true;
        sun.shadow.bias = -.0006;
        sun.shadow.normalBias = .035;
        sun.shadow.radius = 2.4;
        scene.add(sun, sun.target, hemi);
        const sky = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { n: { value: Rig.noise()[0] }, sun: { value: V(0, 1, 0) } }, fragmentShader: SKY, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p.xyww;}' }));
        sky.frustumCulled = false;
        sky.renderOrder = -10;
        scene.add(sky);
        let L = Object.assign({}, DAY), W = 1, HH = 1, raf = 0, last = 0, left = 0, gone = false, dead = false, sx = 1e9, sz = 1e9, tick = null, env = null, seen = true, fence = null;
        const softener = Rig.able ? new T.PMREMGenerator(R) : null, g = R.getContext();
        const chip = (() => { try {
            const e = g.getExtension('WEBGL_debug_renderer_info');
            return e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
        }
        catch (_a) {
            return '';
        } })();
        const steps = () => Rig.pace.ladder({ dots: devicePixelRatio, area: W * HH, chip, plain: !Rig.able }), pace = Rig.pace(steps(), { hold: HOLD });
        let at = HOLD ? [clamp(+ASK || 0, -2, 3), 1] : pace.at;
        function use() {
            var _a;
            const q = Rig.pace.look(at, pace.strong);
            if (post) {
                post.level = q.level;
                post.samples = q.samples;
                post.crisp = q.crisp;
            }
            if (sun.shadow.mapSize.x !== q.shadow) {
                sun.shadow.mapSize.set(q.shadow, q.shadow);
                (_a = sun.shadow.map) === null || _a === void 0 ? void 0 : _a.dispose();
                sun.shadow.map = null;
            }
            sun.castShadow = at[0] >= 0;
            R.setPixelRatio(min(devicePixelRatio || 1, 2) * at[1]);
            R.setSize(W, HH, false);
            sx = 1e9;
        }
        function size() { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2)
            return; W = Math.round(r.width); HH = Math.round(r.height); if (!HOLD) {
            pace.fit(steps());
            at = pace.at;
        } cam.aspect = W / HH; cam.updateProjectionMatrix(); use(); H.wake(200); }
        function light(v = {}) { L = Object.assign(Object.assign({}, L), v); sun.color.set(L.key[0]); sun.intensity = L.key[1]; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; scene.environmentIntensity = L.env; R.toneMappingExposure = L.exposure; scene.fog = L.fog ? new T.Fog(...L.fog) : null; sky.material.uniforms.sun.value.set(...L.dir).normalize(); sx = 1e9; H.wake(); }
        function shade(x, z, force) {
            if (!force && Math.hypot(x - sx, z - sz) < L.reach * .12)
                return;
            sx = x;
            sz = z;
            const d = V(...L.dir).normalize(), c = sun.shadow.camera, r = L.reach, st = r / 256;
            sun.target.position.set(Math.round(x / st) * st, 0, Math.round(z / st) * st);
            sun.position.copy(sun.target.position).addScaledVector(d, L.top / d.y);
            sun.target.updateMatrixWorld();
            c.left = c.bottom = -r;
            c.right = c.top = r;
            c.near = .05;
            c.far = L.top / d.y + 60;
            c.updateProjectionMatrix();
            R.shadowMap.needsUpdate = true;
        }
        function lookFrom(p) {
            if (!softener || gone || at[0] < -1)
                return;
            const c = new T.WebGLCubeRenderTarget(96, { type: T.HalfFloatType }), q = new T.CubeCamera(.3, 900, c), i = hemi.intensity;
            q.position.set(...p);
            scene.environment = null;
            hemi.intensity = i * 2.1;
            shade(p[0], p[2], true);
            q.update(R, scene);
            hemi.intensity = i;
            env === null || env === void 0 ? void 0 : env.dispose();
            env = softener.fromCubemap(c.texture);
            c.dispose();
            scene.environment = env.texture;
            sx = 1e9;
            H.spot = p;
            H.wake();
        }
        function draw() {
            scene.updateMatrixWorld();
            if (at[0] < -1)
                return;
            if (at[0] >= 0 && post && !post.off) {
                post.render(scene, cam, 1.3);
            }
            else {
                R.setRenderTarget(null);
                R.render(scene, cam);
                R.shadowMap.needsUpdate = false;
            }
        }
        function frame(now) {
            raf = 0;
            if (dead || gone || !seen)
                return;
            const ms = last ? now - last : 0;
            last = now;
            const late = !!fence && g.clientWaitSync(fence, 0, 0) === g.TIMEOUT_EXPIRED;
            if (fence) {
                g.deleteSync(fence);
                fence = null;
            }
            const busy = tick ? tick(min(.05, (ms || 16) / 1000)) : false;
            shade(...(H.focus ? H.focus() : [cam.position.x - sin(cam.rotation.y) * L.reach * .45, cam.position.z - cos(cam.rotation.y) * L.reach * .45]));
            draw();
            try {
                fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
            }
            catch (_a) { }
            if (!HOLD && pace.frame(ms, now, { late })) {
                at = pace.at;
                use();
            }
            if (busy)
                left = now + 160;
            if (busy || now < left)
                raf = requestAnimationFrame(frame);
            else
                last = 0;
        }
        const H = { scene, cam, world, canvas, renderer: R, focus: null, light, shade: () => { sx = 1e9; H.wake(); }, look: lookFrom, tick: f => { tick = f; },
            wake(ms = 120) { left = max(left, performance.now() + ms); if (!raf && !dead && !gone && seen) {
                raf = requestAnimationFrame(frame);
            } },
            stats() { let meshes = 0, tris = 0; const see = (o, on) => { if (!on || !o.visible)
                return; if (o.isMesh && o !== sky) {
                meshes++;
                const q = o.geometry;
                tris += (q.index ? q.index.count : q.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
            } o.children.forEach(c => see(c, true)); }; see(scene, true); return { meshes, triangles: Math.round(tris), level: at[0] }; },
            still() { shade(...(H.focus ? H.focus() : [0, 0]), true); draw(); return canvas.toDataURL('image/jpeg', .86); },
            dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); env === null || env === void 0 ? void 0 : env.dispose(); post === null || post === void 0 ? void 0 : post.dispose(); R.dispose(); canvas.remove(); } };
        canvas.addEventListener('webglcontextlost', e => { var _a, _b; e.preventDefault(); gone = true; cancelAnimationFrame(raf); raf = 0; fence = null; (_a = sun.shadow.map) === null || _a === void 0 ? void 0 : _a.dispose(); sun.shadow.map = null; post === null || post === void 0 ? void 0 : post.again(); env = scene.environment = null; (_b = o.lost) === null || _b === void 0 ? void 0 : _b.call(o); });
        canvas.addEventListener('webglcontextrestored', () => { var _a; gone = false; use(); if (H.spot)
            lookFrom(H.spot); (_a = o.back) === null || _a === void 0 ? void 0 : _a.call(o); H.wake(400); });
        const ro = new ResizeObserver(size), io = new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; if (seen)
            H.wake(); });
        ro.observe(el);
        io.observe(el);
        size();
        light();
        return H;
    }
    function sheet(size = 2048) {
        var _a, _b;
        const pages = [], W = [];
        const page = () => { const c = document.createElement('canvas'); c.width = c.height = size; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const p = { g: c.getContext('2d'), t, x: 0, y: 0, row: 0, m: new T.MeshStandardMaterial({ map: t, roughness: .55 }), glow: null }; pages.push(p); return p; };
        const S = { pages, add(w, h, draw, key) {
                if (key) {
                    const q = W.find(q => q.key === key);
                    if (q)
                        return q;
                }
                w = min(size, Math.ceil(w));
                h = min(size, Math.ceil(h));
                let p = pages.at(-1) || page();
                if (p.x + w > size) {
                    p.x = 0;
                    p.y += p.row + 4;
                    p.row = 0;
                }
                if (p.y + h > size)
                    p = page();
                const it = { p, x: p.x, y: p.y, w, h, draw, key, uv: [(p.x + .5) / size, 1 - (p.y + h - .5) / size, (p.x + w - .5) / size, 1 - (p.y + .5) / size] };
                p.x += w + 4;
                p.row = max(p.row, h);
                W.push(it);
                paint(it);
                return it;
            },
            dispose() { var _a; for (const p of pages) {
                p.t.dispose();
                p.m.dispose();
                (_a = p.glow) === null || _a === void 0 ? void 0 : _a.dispose();
            } } };
        const paint = it => { const g = it.p.g; g.save(); g.beginPath(); g.rect(it.x, it.y, it.w, it.h); g.clip(); g.translate(it.x, it.y); g.clearRect(0, 0, it.w, it.h); it.draw(g, it.w, it.h); g.restore(); it.p.t.needsUpdate = true; };
        (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) === null || _b === void 0 ? void 0 : _b.then(() => W.forEach(paint));
        return S;
    }
    const FONT = '"Saira Condensed","Arial Narrow",Arial,sans-serif';
    const write = (g, s, x, y, px, c = '#12202b', o = {}) => { const f = p => `${o.w || 700} ${p}px ${o.mono ? '"B612 Mono",Consolas,monospace' : FONT}`; g.font = f(px); if (o.max) {
        const w = g.measureText(s).width;
        if (w > o.max)
            g.font = f(px * o.max / w);
    } g.fillStyle = c; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    const flat = (c, words, ink = '#fff', o = {}) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); if (o.edge) {
        g.strokeStyle = o.edge;
        g.lineWidth = h * .05;
        g.strokeRect(h * .06, h * .06, w - h * .12, h - h * .12);
    } const l = [].concat(words), n = l.length; l.forEach((s, i) => write(g, s, w / 2, h * (i + .5 + (n > 1 ? .0 : 0.02)) / n * (n > 1 ? .86 : 1) + (n > 1 ? h * .07 : 0), h * (n > 1 ? .72 / n : .62), ink, { max: w * .9 })); };
    function kit(group, S) {
        const k = Rig.kit(group), big = k.box, cy = k.cyl, at = k.at;
        k.sheet = S;
        k.box = (m, w, h, d, x, y, z, o = {}) => big(m, w, h, d, x, y, z, Object.assign({ r: min(.05, min(w, h, d) * .16), s: 1 }, o));
        k.slab = (m, w, h, d, x, y, z, rot) => k.add(block(w, h, d), m, x, y, z, rot);
        k.cyl = (m, r, h, x, y, z, o = {}) => cy(m, r, h, x, y, z, Object.assign({ seg: r < .06 ? 8 : r < .2 ? 12 : r < .7 ? 20 : 32, steps: 1, bevel: min(.03, r * .15, h * .15) }, o));
        k.rod = (m, a, b, r, o = {}) => k.tube(m, [a, b], r, Object.assign({ seg: o.seg || (r < .05 ? 6 : 10) }, o));
        k.at = (x = 0, y = 0, z = 0, rot) => { const q = at(x, y, z, typeof rot === 'number' ? [0, rot, 0] : rot); return kit(q.group, S); };
        k.print = (w, h, x, y, z, rot, draw, o = {}) => { const px = o.px || 110, it = S.add(w * px, h * px, draw, o.key), g = new T.PlaneGeometry(w, h), u = g.attributes.uv, [a, b, c, d] = it.uv; for (let i = 0; i < 4; i++)
            u.setXY(i, u.getX(i) ? c : a, u.getY(i) ? d : b); let m = it.p.m; if (o.glow)
            m = it.p.glow || (it.p.glow = new T.MeshStandardMaterial({ map: it.p.t, emissive: '#fff', emissiveMap: it.p.t, emissiveIntensity: .75, roughness: .3 })); const q = k.add(g, m, x, y, z, typeof rot === 'number' ? [0, rot, 0] : rot); q.castShadow = false; return q; };
        return k;
    }
    const blocks = new Map, block = (w, h, d) => { const key = [w, h, d].join(); if (!blocks.has(key))
        blocks.set(key, new T.BoxGeometry(w, h, d)); return blocks.get(key); };
    function hull(nu, nv, at, keep) {
        const q = Rig.Kit.skinOf(nu, nv, at, keep), p = q.attributes.position, n = q.attributes.normal;
        q.computeBoundingBox();
        const c = q.boundingBox.getCenter(V());
        let s = 0;
        for (let i = 0; i < p.count; i++)
            s += (p.getX(i) - c.x) * n.getX(i) + (p.getY(i) - c.y) * n.getY(i);
        return s < 0 ? Rig.Kit.skinOf(nu, nv, at, keep, true) : q;
    }
    function body(list) {
        const f = (z, i) => { let a = 0; while (a < list.length - 2 && z > list[a + 1][0])
            a++; const p = j => list[clamp(j, 0, list.length - 1)], A = p(a), B = p(a + 1), t = clamp((z - A[0]) / (B[0] - A[0]), 0, 1), h = B[0] - A[0], m0 = (B[i] - p(a - 1)[i]) / (B[0] - p(a - 1)[0] || 1) * h, m1 = (p(a + 2)[i] - A[i]) / (p(a + 2)[0] - A[0] || 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * A[i] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * B[i] + (t3 - t2) * m1; };
        const z0 = list[0][0], z1 = list.at(-1)[0], pt = (z, a, out = 0) => { const c = cos(a), s = sin(a), n = f(z, 5), w = max(.01, f(z, 2)), u = max(.01, s >= 0 ? f(z, 3) : f(z, 4)), e = 2 / n; return [(w + out) * Math.sign(c) * abs(c) ** e, f(z, 1) + (u + out) * Math.sign(s) * abs(s) ** e, z]; };
        return { f, pt, z0, z1, skin: (nu = 40, nv = 28, from = z0, to = z1, keep) => hull(nu, nv, (u, v) => pt(mix(from, to, u), v * PI * 2), keep),
            patch: (za, zb, a0, a1, out = .02, nu = 10, nv = 8) => hull(nu, nv, (u, v) => pt(mix(za, zb, u), mix(a0, a1, v), out)) };
    }
    const foil = (t, th = .12, cam = .02) => { const a = t * PI * 2, x = .5 + .5 * cos(a), y = 5 * th * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4); return [x, cam * 4 * x * (1 - x) + (t < .5 ? y : -y)]; };
    function wing(secs, o = {}) {
        const n = secs.length - 1, up = o.up || [0, 1, 0], nv = o.nv || 20;
        return hull(o.nu || n * 3, nv, (u, v) => { var _a; const s = min(n - 1e-6, u * n), i = Math.floor(s), t = s - i, A = secs[i], B = secs[i + 1], c = mix(A[1], B[1], t) * (o.tip && u > .96 ? 1 - (u - .96) * o.tip : 1), [a, h] = foil(v, o.th || .12, (_a = o.cam) !== null && _a !== void 0 ? _a : .02), p = A[0].map((q, j) => mix(q, B[0][j], t)); return [p[0] + up[0] * h * c, p[1] + up[1] * h * c, p[2] - a * c]; });
    }
    const INK = '#12202b', SKYB = '#1a659a', TAG = '#cf2027', P = { frame: ['powder', { color: '#4a555c' }], grey: ['powder', { color: '#8b959b' }], light: ['paint', { color: '#dfe3e4' }], white: ['paint', { color: '#eef0ee' }], dark: ['powder', { color: '#262d33' }], red: ['gloss', { color: '#c3201f' }], yellow: ['paint', { color: '#e9b61d' }], blue: ['paint', { color: SKYB }], green: ['paint', { color: '#0e7a55' }], orange: ['paint', { color: '#e0651a' }],
        top: ['wood', { color: '#c39a66' }], mat: ['rubber', { color: '#2c6f7d' }], black: ['plastic', { color: '#1b1f23' }], rubber: 'rubber', card: ['paper', { color: '#b78c5b' }], steel: 'steel', alu: 'aluminum', chrome: 'chrome', cloth: ['cloth', { color: '#2f4a66' }], led: ['paint', { color: '#ffffff', glow: '#fdfbf4', emissiveIntensity: 1.5 }], glow: c => ['plastic', { color: c, glow: c, emissiveIntensity: 1.6 }] };
    const G = {}, SIZE = {};
    const def = (name, size, f) => { SIZE[name] = size; G[name] = (k, o = {}) => f(k, o); };
    def('bench', [6, 2.5, 3], (k, { w = 6, d = 2.5, top = 'top', shelf = true, lamp = true, drawers = true, mat = false, h = 3 } = {}) => {
        for (const x of [-1, 1])
            for (const z of [-1, 1])
                k.box(P.frame, .17, h - .15, .17, x * (w / 2 - .15), (h - .15) / 2, z * (d / 2 - .15));
        k.slab(P.frame, w - .3, .14, .1, 0, .6, -d / 2 + .15);
        for (const x of [-1, 1]) {
            k.slab(P.frame, .1, .14, d - .3, x * (w / 2 - .15), .6, 0);
            k.slab(P.frame, .1, .14, d - .3, x * (w / 2 - .15), h - .24, 0);
        }
        k.slab(P.frame, w - .3, .16, .1, 0, h - .24, d / 2 - .15);
        k.box(P[top] || top, w, .14, d, 0, h - .07, 0, { r: .03 });
        if (mat) {
            k.box(P.mat, w - .8, .02, d - .35, 0, h + .01, .05, { r: .008 });
            k.cyl(P.steel, .035, .03, -w / 2 + .55, h + .03, d / 2 - .28);
        }
        if (drawers) {
            const x = w / 2 - .95;
            k.box(P.grey, 1.3, 1.5, d - .35, x, h - 1.05, 0);
            for (let i = 0; i < 3; i++) {
                k.box(P.light, 1.2, .44, .05, x, h - .55 - i * .48, d / 2 - .16);
                k.slab(P.dark, .5, .05, .06, x, h - .45 - i * .48, d / 2 - .12);
            }
        }
        if (shelf) {
            for (const x of [-1, 1])
                k.slab(P.frame, .12, 2.6, .12, x * (w / 2 - .12), h + 1.3, -d / 2 + .12);
            k.box(P.light, w - .1, .08, 1, 0, h + 1.55, -d / 2 + .5);
            k.slab(P.dark, w - .6, .16, .14, 0, h + .35, -d / 2 + .12);
            for (let x = -w / 2 + .7; x < w / 2 - .4; x += .6)
                k.slab(P.white, .24, .12, .02, x, h + .35, -d / 2 + .2);
            if (lamp) {
                k.slab(P.light, w - .3, .12, .5, 0, h + 2.55, -d / 2 + .65);
                k.slab(P.led, w - .5, .02, .36, 0, h + 2.48, -d / 2 + .65);
                for (const x of [-1, 1])
                    k.slab(P.frame, .08, .08, .7, x * (w / 2 - .12), h + 2.6, -d / 2 + .4);
            }
        }
    });
    def('stool', [1.6, 1.6, 2.6], k => { for (let i = 0; i < 5; i++) {
        const a = i * PI * .4;
        k.rod(P.dark, [0, .32, 0], [sin(a) * .95, .2, cos(a) * .95], .055);
        k.cyl(P.black, .1, .09, sin(a) * .95, .1, cos(a) * .95, { axis: 'x' });
    } k.cyl(P.chrome, .08, 1.6, 0, 1.1, 0); k.cyl(P.cloth, .68, .26, 0, 2.05, 0, { bevel: .1 }); k.box(P.cloth, 1.15, .85, .18, 0, 2.95, -.62, { r: .09 }); k.rod(P.dark, [0, 2, -.3], [0, 2.9, -.68], .05); k.ring(P.chrome, .72, .035, 0, 1, 0, { seg: 20, thin: 5 }); });
    const screen = (k, w, h, x, y, z, rot, draw, key) => { const s = k.at(x, y, z, rot); s.box(P.black, w + .12, h + .12, .1, 0, 0, 0, { r: .03 }); s.print(w, h, 0, 0, .053, 0, draw, { glow: 1, px: 130, key }); return s; };
    const page = (title, rows, o = {}) => (g, w, h) => { g.fillStyle = o.bg || '#10222e'; g.fillRect(0, 0, w, h); g.fillStyle = o.bar || SKYB; g.fillRect(0, 0, w, h * .16); write(g, title, w * .04, h * .085, h * .1, '#fff', { a: 'left', max: w * .9 }); rows.forEach((r, i) => { const y = h * (.27 + i * (.68 / rows.length)); write(g, r[0], w * .05, y, h * .075, o.ink || '#dbe7ee', { a: 'left', w: 600, max: w * .6 }); if (r[1])
        write(g, r[1], w * .95, y, h * .08, r[2] || '#7fe0b8', { a: 'right', max: w * .4 }); }); };
    def('desk', [5, 2.5, 2.5], (k, o) => { k.box(P.top, 5, .12, 2.5, 0, 2.44, 0); for (const x of [-2.35, 2.35])
        k.box(P.frame, .12, 2.38, 2.2, x, 1.19, 0); k.slab(P.frame, 4.6, 1.2, .06, 0, 1.6, -1); k.cyl(P.black, .35, .04, 0, 2.52, -.55); k.slab(P.black, .12, .6, .08, 0, 2.8, -.6); screen(k, 1.9, 1.1, 0, 3.35, -.5, 0, o.draw || page('WORK ORDER H5-208', [['Item', '5 of 9'], ['Torque', 'sign'], ['Inspector', 'open', '#ffc857']]), o.key || 'desk'); k.box(P.black, 1.35, .05, .45, 0, 2.53, .3, { r: .02 }); k.box(P.black, .2, .07, .32, .95, 2.54, .32, { r: .03 }); });
    def('table', [6, 2.5, 2.5], (k, { w = 6, d = 2.5, h = 2.5 } = {}) => { k.box(P.light, w, .12, d, 0, h - .06, 0); for (const x of [-1, 1]) {
        k.rod(P.dark, [x * (w / 2 - .4), h - .1, -d / 2 + .3], [x * (w / 2 - .4), .02, -d / 2 + .3], .05);
        k.rod(P.dark, [x * (w / 2 - .4), h - .1, d / 2 - .3], [x * (w / 2 - .4), .02, d / 2 - .3], .05);
        k.rod(P.dark, [x * (w / 2 - .4), .5, -d / 2 + .3], [x * (w / 2 - .4), .5, d / 2 - .3], .04);
    } });
    const BIN = [];
    const binShape = () => { if (!BIN[0]) {
        const t = .02, l = [[block(.62, t, .9), [0, t / 2, 0]], [block(t, .38, .9), [-.3, .19, 0]], [block(t, .38, .9), [.3, .19, 0]], [block(.62, .38, t), [0, .19, -.44]], [block(.62, .2, t), [0, .1, .44]]];
        BIN[0] = Rig.form.merge(l.map(([g, p]) => [g, new T.Matrix4().makeTranslation(...p)]));
    } return BIN[0]; };
    def('shelf', [4, 1.5, 6.5], (k, { w = 4, h = 6.5, fill = 'bins', rows = 4, color = 'blue' } = {}) => {
        for (const x of [-1, 1])
            for (const z of [-1, 1])
                k.slab(P.frame, .1, h, .1, x * (w / 2 - .05), h / 2, z * .68);
        for (let i = 0; i < rows; i++) {
            const y = .4 + i * (h - .8) / (rows - 1);
            k.slab(P.light, w, .08, 1.45, 0, y, 0);
            if (i === rows - 1 && fill !== 'box')
                continue;
            if (fill === 'bins') {
                const n = Math.floor((w - .2) / .68);
                for (let j = 0; j < n; j++)
                    k.add(binShape(), P[(i + j) % 5 ? color : 'yellow'], (j - (n - 1) / 2) * .68, y + .04, .2);
            }
            else
                for (let j = 0; j < Math.floor(w / 1.2); j++)
                    k.box(P.card, 1, .6 + ((i * 3 + j * 5) % 4) * .12, 1.1, (j - (Math.floor(w / 1.2) - 1) / 2) * 1.2, y + .36 + ((i * 3 + j * 5) % 4) * .06, 0, { r: .015 });
        }
    });
    def('chest', [2.6, 1.6, 3.4], (k, { color = 'red' } = {}) => { k.box(P[color], 2.5, 2.5, 1.5, 0, 1.75, 0); for (let i = 0; i < 6; i++) {
        const y = .8 + i * .38;
        k.box(P[color], 2.35, .33, .05, 0, y, .76, { r: .02 });
        k.slab(P.chrome, 2.2, .045, .05, 0, y + .11, .8);
    } k.box(P.rubber, 2.5, .06, 1.5, 0, 3.04, 0); for (const x of [-1, 1])
        for (const z of [-1, 1])
            k.cyl(P.black, .22, .12, x, .22, z * .55, { axis: 'x' }); k.rod(P.chrome, [1.32, 2.6, -.5], [1.32, 2.6, .5], .04); });
    const wrenchLine = (L, w) => [[-w * .35, -L / 2 + w, .01], [-w * .35, L / 2 - w, .01], [-w, L / 2 - w * .6, .02], [-w * .9, L / 2 + w * .4, .02], [-w * .42, L / 2 + w * .5, .02], [-w * .42, L / 2 - w * .2, .02], [w * .42, L / 2 - w * .2, .02], [w * .42, L / 2 + w * .5, .02], [w * .9, L / 2 + w * .4, .02], [w, L / 2 - w * .6, .02], [w * .35, L / 2 - w, .01], [w * .35, -L / 2 + w, .01], [w * .9, -L / 2 + w * .3, .03], [w * .6, -L / 2 - w * .6, .03], [-w * .6, -L / 2 - w * .6, .03], [-w * .9, -L / 2 + w * .3, .03]];
    def('toolboard', [6, 1, 6.6], (k, { missing = true, legs = true } = {}) => {
        if (legs) {
            for (const x of [-2.8, 2.8]) {
                k.box(P.frame, .16, 6.4, .16, x, 3.2, -.35);
                k.box(P.frame, .16, .12, 1.1, x, .06, -.05);
            }
            k.box(P.frame, 5.6, .12, .12, 0, .9, -.35);
        }
        k.box(P.dark, 5.9, 4.1, .12, 0, 4.3, -.25);
        const y0 = 4.3, z = -.18, sh = (g, x, y, rot = 0) => { const m = k.add(g, P.yellow, x, y, z, [0, 0, rot]); m.scale.set(1.12, 1.05, .2); m.castShadow = false; }, R = Rig.form;
        for (let i = 0; i < 8; i++) {
            const L = .62 + i * .1, w = .055 + i * .009, x = -2.5 + i * .36, g = R.plate(wrenchLine(L, w), .05, { bevel: .012, segs: 1, steps: 2 });
            sh(g, x, 5.4);
            k.add(g, P.chrome, x, 5.4, z + .05);
        }
        for (let i = 0; i < 6; i++) {
            const x = .75 + i * .36, L = .5 + i * .07;
            const h = R.lathe([[0, .42], [.075, .4, .03], [.06, .2, .02], [.085, .05, .03], [.03, 0, .01], [0, 0]], { seg: 10, steps: 1 });
            if (missing && i === 3) {
                k.slab(P.yellow, .16, .44, .012, x, 5.62, z);
                k.slab(P.yellow, .05, L, .012, x, 5.4 - L / 2, z);
                k.print(.34, .5, x, 5.1, z + .02, 0, flat('#fff', ['OUT', 'TO', 'J. R.'], TAG), { key: 'chit', px: 180 });
                continue;
            }
            k.slab(P.yellow, .16, .46, .012, x, 5.62, z);
            k.slab(P.yellow, .05, L + .04, .012, x, 5.4 - L / 2, z);
            k.add(h, i % 2 ? P.red : P.black, x, 5.4, z + .09);
            k.cyl(P.steel, .022, L, x, 5.4 - L / 2, z + .09);
        }
        for (let i = 0; i < 3; i++) {
            const x = -2.2 + i * .75, g = R.plate([[-.05, -.55, .03], [.05, -.55, .03], [.05, .35, .02], [.28, .35, .05], [.28, .52, .05], [-.24, .56, .05], [-.24, .32, .05], [-.05, .35, .02]], .09, { bevel: .02, segs: 1, steps: 2 });
            sh(g, x, 3.55);
            k.add(g, i === 1 ? P.black : P.steel, x, 3.55, z + .07);
        }
        for (let i = 0; i < 4; i++) {
            const x = .25 + i * .62;
            for (const s of [-1, 1]) {
                const g = R.plate([[-.045, -.45, .03], [.045, -.45, .03], [.05, .05, .03], [.03, .42, .02], [-.03, .42, .02], [-.05, .05, .03]], .06, { bevel: .015, segs: 1, steps: 2 });
                sh(g, x + s * .07, 3.6, s * .13);
                k.add(g, i < 2 ? P.blue : P.red, x + s * .07, 3.6, z + .06 + .02 * s, [0, 0, s * .13]);
            }
            k.cyl(P.steel, .05, .12, x, 3.68, z + .07, { axis: 'z' });
        }
        {
            const T0 = k.at(2.55, 4.05, z + .09, [0, 0, 0]);
            T0.cyl(P.chrome, .05, 1.7, 0, 0, 0);
            T0.cyl(P.black, .075, .5, 0, -.7, 0);
            T0.cyl(P.chrome, .12, .16, 0, .9, 0, { axis: 'z' });
            k.slab(P.yellow, .2, 1.95, .012, 2.55, 4.05, z);
        }
        k.slab(P.frame, 5.8, .06, .35, 0, 2.62, -.05);
        for (let i = 0; i < 14; i++)
            k.cyl(P.chrome, .055 + i * .006, .16, -2.5 + i * .36, 2.73, -.02);
        k.box(P.dark, 4.2, .5, .08, 0, 6.62, -.25);
        k.print(4, .42, 0, 6.62, -.2, 0, flat(INK, 'TOOL CONTROL. EVERY SHADOW FILLED.'), { key: 'tc' });
    });
    const sign = (k, c, words, w, h, x, y, z, rot, ink = '#fff') => k.print(w, h, x, y, z, rot, flat(c, words, ink, { edge: '#ffffff' }), { key: [c, words, w].join() });
    def('extinguisher', [1.2, .8, 5], (k, { y = 2.4 } = {}) => { k.box(P.light, .5, .12, .08, 0, y + .75, -.32); k.lathe(P.red, [[0, 1.32], [.09, 1.32, .02], [.11, 1.18, .05], [.29, 1.02, .14], [.29, .03, .05], [0, 0]], 0, y, 0, { seg: 24, steps: 2 }); k.cyl(P.steel, .07, .18, 0, y + 1.4, 0); k.slab(P.black, .09, .05, .5, 0, y + 1.55, .12); k.slab(P.black, .09, .04, .44, 0, y + 1.44, .14, [.18, 0, 0]); k.cyl(P.white, .07, .05, .09, y + 1.38, .06, { axis: 'z' }); k.wire(P.black, [[-.07, y + 1.38, 0], [-.3, y + 1.2, .03], [-.33, y + .6, .04], [-.31, y + .28, .05]], .035, { steps: 12 }); k.cyl(P.black, .055, .24, -.31, y + .2, .05, { r2: .035 }); k.print(.34, .42, 0, y + .6, .296, 0, flat('#f4f4f0', ['ABC', 'DRY', 'CHEMICAL'], TAG), { key: 'abc', px: 200 }); sign(k, TAG, ['FIRE', 'EXTINGUISHER'], 1.15, .62, 0, 5.15, -.36, 0); });
    def('eyewash', [1.6, 1.6, 3.5], k => { k.cyl(P.green, .42, .06, 0, .03, 0); k.cyl(P.green, .1, 2.9, 0, 1.5, 0); k.lathe(P.green, [[.62, 3.16, .03], [.55, 2.98, .08], [.12, 2.86, .05], [.1, 2.86], [.1, 2.92], [.5, 3.04, .06], [.57, 3.16, .02], [.62, 3.16]], 0, 0, .35, { seg: 28, steps: 2 }); k.rod(P.green, [0, 2.75, 0], [0, 2.9, .35], .08); for (const s of [-1, 1]) {
        k.cyl(P.chrome, .045, .25, s * .16, 3.1, .35);
        k.cyl(P.yellow, .075, .1, s * .16, 3.24, .35);
    } k.slab(P.yellow, .42, .5, .03, .82, 3.12, .4, [-.3, 0, 0]); k.rod(P.steel, [.5, 2.95, .35], [.82, 2.95, .4], .025); k.rod(P.steel, [0, 2.4, -.1], [0, 2.4, -.75], .06); sign(k, '#0b6b57', ['EMERGENCY', 'EYEWASH'], 1.4, .75, 0, 5, -.72, 0); });
    def('solvent', [3.6, 1.5, 5.4], (k, { open = false } = {}) => { const c = P.yellow; k.box(c, 3.6, 5.1, 1.5, 0, 2.75, 0, { r: .04 }); for (const s of [-1, 1]) {
        k.box(c, 1.74, 4.85, .06, s * .88, 2.75, .77, { r: .02 });
        k.slab(P.dark, .06, .55, .1, s * .14, 2.9, .82);
        k.cyl(P.steel, .1, .04, s * 1.81, .75, 0, { axis: 'x' });
    } for (const x of [-1, 1])
        k.slab(P.dark, .2, .2, 1.2, x * 1.5, .1, 0); k.print(3, .95, 0, 4.35, .805, 0, flat('#e9b61d', ['FLAMMABLE', 'KEEP FIRE AWAY'], '#a5161b'), { key: 'flam' }); });
    def('battery', [3, 1.6, 5.4], (k, { door = true } = {}) => { k.box(P.grey, 3, 5.2, 1.55, 0, 2.75, 0, { r: .04 }); for (const x of [-1.3, 1.3])
        k.slab(P.dark, .18, .16, 1.3, x, .08, 0); for (const s of [-1, 1]) {
        k.box(P.light, 1.42, 4.9, .05, s * .73, 2.75, .79, { r: .02 });
        k.slab(P.dark, .06, .5, .09, s * .13, 2.8, .84);
        for (let i = 0; i < 5; i++)
            k.slab(P.dark, .8, .045, .02, s * .73, .6 + i * .12, .82);
    } k.print(2.5, .85, 0, 4.45, .822, 0, flat(TAG, ['LITHIUM BATTERIES', 'STORE COOL AND DRY']), { key: 'bat' }); k.cyl(P.steel, .2, .8, .9, 5.7, -.2); k.print(.8, .42, .73, 3.55, .822, 0, flat('#fff', ['CHARGE ONLY', 'WHILE WATCHED'], TAG), { key: 'bat2' }); });
    def('ragcan', [1.4, 1.4, 1.9], k => { k.cyl(P.red, .62, 1.45, 0, .85, 0, { r2: .66 }); k.cyl(P.dark, .6, .12, 0, .07, 0); k.lathe(P.red, [[0, 1.86], [.5, 1.8, .1], [.7, 1.62, .05], [.7, 1.56], [0, 1.56]], 0, 0, 0, { seg: 24, steps: 1 }); k.slab(P.black, .4, .05, .3, 0, .14, .7); k.rod(P.steel, [-.68, .2, .1], [-.7, 1.6, -.2], .03); k.print(.85, .5, 0, .95, .655, 0, flat('#c3201f', ['OILY WASTE', 'CLOSE THE LID']), { key: 'oily' }); });
    def('cylinder', [.9, .9, 5], (k, { cap = true, color = 'green', words = 'OXYGEN' } = {}) => { k.lathe(P[color], [[0, 4.42], [.1, 4.42], [.13, 4.25, .05], [.38, 3.95, .2], [.38, .03, .05], [0, 0]], 0, 0, 0, { seg: 24, steps: 2 }); if (cap)
        k.lathe(P.grey, [[0, 4.98], [.13, 4.96, .06], [.16, 4.4, .02], [.16, 4.36], [0, 4.36]], 0, 0, 0, { seg: 16, steps: 1 });
    else {
        k.cyl(P.chrome, .07, .35, 0, 4.55, 0);
        k.cyl(['brass'], .09, .16, 0, 4.66, 0);
        k.cyl(P.dark, .15, .05, 0, 4.82, 0);
        k.cyl(['brass'], .05, .18, 0, 4.62, .13, { axis: 'z' });
    } k.print(.5, .7, 0, 3.1, .385, 0, flat('#fff', words, INK), { key: 'cyl' + words }); });
    def('rack2', [2.4, 1.3, 4], k => { for (const x of [-1.1, 1.1])
        k.slab(P.frame, .12, 4, .12, x, 2, -.5); k.slab(P.frame, 2.3, .12, 1.1, 0, .08, 0); for (const y of [1.6, 3.3]) {
        k.slab(P.frame, 2.3, .14, .1, 0, y, -.5);
        k.tube(P.steel, [[-1.1, y, -.4], [-1, y - .03, .44], [0, y - .06, .47], [1, y - .03, .44], [1.1, y, -.4]], .025, { bend: .1, seg: 5 });
    } });
    const LADDER = (k, h = 6) => { const w = t => mix(1.05, .7, t); for (const s of [-1, 1])
        k.rod(P.orange, [s * w(0), 0, 0], [s * w(1), h, 0], .075, { seg: 6 }); for (let i = 1; i < h; i++) {
        const t = i / h;
        k.slab(P.alu, w(t) * 2 - .1, .07, .3, 0, i, 0);
    } k.box(P.orange, 1.7, .14, .5, 0, h, 0); };
    def('ladder', [2.4, 3.4, 6], (k, { h = 6 } = {}) => { const a = .2; const f = k.at(0, 0, h * sin(a), [-a, 0, 0]); LADDER(f, h); const b = k.at(0, 0, -h * sin(a), [a, 0, 0]); for (const s of [-1, 1])
        b.rod(P.orange, [s * 1.05, 0, 0], [s * .7, h, 0], .06, { seg: 6 }); for (let i = 1; i < h; i += 2)
        b.rod(P.alu, [-1, i, 0], [1, i, 0], .04, { seg: 6 }); for (const s of [-1, 1])
        k.rod(P.steel, [s * .86, 3, .62], [s * .86, 3, -.62], .03, { seg: 5 }); });
    def('folded', [2.4, .8, 6], (k, { h = 6 } = {}) => { LADDER(k, h); for (const s of [-1, 1])
        k.rod(P.orange, [s * 1.05, .1, -.16], [s * .7, h, -.12], .06, { seg: 6 }); for (let i = 1; i < h; i += 2)
        k.rod(P.alu, [-1, i, -.16], [1, i, -.16], .04, { seg: 6 }); });
    def('cone', [1, 1, 1.6], k => { k.box(P.black, 1, .09, 1, 0, .045, 0); k.lathe(P.orange, [[0, 1.62], [.08, 1.6, .02], [.37, .09], [0, .09]], 0, 0, 0, { seg: 16, steps: 1 }); k.lathe(P.white, [[.17, 1.25], [.262, .75]], 0, 0, 0, { seg: 16 }); });
    def('pallet', [4, 3.4, 3.4], (k, { boxes = true } = {}) => { const w = ['wood', { color: '#b99a6b' }]; for (const z of [-1.5, 0, 1.5])
        k.slab(w, 4, .3, .28, 0, .22, z); for (let i = 0; i < 7; i++)
        k.slab(w, .44, .07, 3.3, -1.78 + i * .593, .41, 0); for (const x of [-1.7, 0, 1.7])
        k.slab(w, .5, .07, 3.3, x, .035, 0); if (boxes)
        for (const [x, y, z, a, b, c] of [[-.95, .98, -.75, 1.8, 1.05, 1.55], [.95, .98, -.75, 1.8, 1.05, 1.55], [-.95, .98, .8, 1.8, 1.05, 1.5], [.95, .98, .8, 1.8, 1.05, 1.5], [-.8, 1.98, -.1, 2, .92, 2.2], [1, 1.88, 0, 1.4, .72, 1.9]]) {
            k.box(P.card, a, b, c, x, y, z, { r: .02 });
            k.slab(['paper', { color: '#d6bd8d' }], .2, .012, c, x, y + b / 2, z);
        } });
    def('carton', [1.6, 1.4, 1.2], (k, { h = 1.2 } = {}) => { k.box(P.card, 1.6, h, 1.4, 0, h / 2, 0, { r: .02 }); k.slab(['paper', { color: '#d6bd8d' }], .2, .012, 1.4, 0, h, 0); k.print(.7, .42, .2, h * .55, .706, 0, flat('#f7f7f2', ['H5 STORES', 'QTY 40'], INK), { key: 'ctn' }); });
    def('compressor', [4.6, 2.2, 5], k => {
        const c = P.blue;
        k.lathe(c, [[0, 2], [.55, 1.96, .3], [.92, 1.6, .4], [.92, -1.6, .4], [.55, -1.96, .3], [0, -2]], 0, 1.7, 0, { seg: 28, steps: 2, axis: 'x' });
        for (const x of [-1.3, 1.3])
            for (const z of [-.6, .6])
                k.slab(c, .25, 1, .12, x, .5, z);
        k.box(P.dark, 3, .12, 1.5, 0, 2.68, 0);
        k.cyl(P.grey, .42, 1.1, -.95, 3.2, 0, { axis: 'x' });
        for (let i = 0; i < 5; i++)
            k.cyl(P.grey, .46, .03, -1.35 + i * .2, 3.2, 0, { axis: 'x' });
        k.box(P.dark, .9, .7, .9, .7, 3.1, 0);
        for (const s of [-1, 1]) {
            const h = k.at(.7 + s * .22, 3.4, 0, [0, 0, -s * .42]);
            for (let i = 0; i < 7; i++)
                h.box(P.dark, .42, .05, .7, 0, .12 + i * .11, 0, { r: .015 });
            h.box(P.grey, .36, .14, .62, 0, .95, 0);
        }
        k.cyl(P.dark, .85, .16, .95, 3.35, .72, { axis: 'z' });
        k.ring(P.orange, .86, .05, .95, 3.35, .72, { axis: 'z', seg: 28, thin: 6 });
        k.cyl(P.white, .17, .07, 1.7, 2.75, .5, { axis: 'z' });
        k.cyl(['brass'], .05, .35, 1.3, 2.8, .2);
        k.cyl(['brass'], .06, .2, 0, .66, 0);
        k.rod(['brass'], [0, .6, 0], [0, .6, 1], .03);
        k.wire(P.black, [[-1.8, 2.3, .3], [-2.2, 1.6, .5], [-2.1, .3, .8]], .05, { steps: 10 });
    });
    def('grinder', [2.4, 1.7, 4.2], (k, { fixed = true } = {}) => {
        k.box(P.dark, 1.3, .12, 1.2, 0, .06, 0);
        k.box(P.grey, .55, 2.9, .5, 0, 1.5, 0);
        k.box(P.dark, 1, .12, .9, 0, 3, 0);
        k.cyl(P.grey, .36, 1.2, 0, 3.45, 0, { axis: 'x' });
        for (const s of [-1, 1]) {
            k.cyl(['castIron', { color: '#8c8f8f' }], .42, .16, s * .88, 3.45, 0, { axis: 'x' });
            k.lathe(P.dark, [[.48, .14, .02], [.48, -.14, .02], [.12, -.14], [.12, -.16], [.51, -.16], [.51, .16], [.12, .16], [.12, .14], [.48, .14]], s * .88, 3.45, 0, { seg: 24, steps: 1, from: .95, arc: PI * 1.42, rot: [0, 0, -PI / 2] });
            const gap = fixed || s < 0 ? .025 : .2;
            k.box(P.steel, .42, .07, .32, s * .88, 3.36, .42 + gap + .16);
            k.rod(P.steel, [s * .66, 3.3, .5], [s * .66, 3.2, .1], .04);
            k.slab(P.dark, .3, .2, .04, s * .88, 3.45 + .43 + (fixed || s < 0 ? .03 : .17), .27, [-.7, 0, 0]);
            const e = k.at(s * .88, 4.05, .5, [-.55, 0, 0]);
            e.box(['smoked'], .55, .45, .03, 0, 0, 0, { r: .01 });
        }
        for (const s of [-1, 1])
            k.cyl(s > 0 ? P.red : P.green, .05, .05, s * .1, 2.75, .27, { axis: 'z' });
    });
    def('teststand', [3, 2.6, 6], k => {
        const f = P.dark;
        for (const x of [-1.4, 1.4])
            for (const z of [-1.2, 1.2])
                k.slab(f, .14, 5.7, .14, x, 3, z);
        k.box(f, 3, .16, 2.6, 0, 5.85, 0);
        k.box(f, 3, .3, 2.6, 0, .3, 0);
        k.slab(P.grey, .04, 5.2, 2.3, -1.44, 3, 0);
        k.slab(P.grey, .04, 5.2, 2.3, 1.44, 3, 0);
        const pane = (y, h, c, fn) => { k.box(c, 2.62, h - .05, .12, 0, y, 1.18, { r: .02 }); fn === null || fn === void 0 ? void 0 : fn(y); };
        pane(5.3, .75, P.light, y => { k.print(1.05, .55, -.6, y, 1.246, 0, (g, w, h) => { g.fillStyle = '#07160f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c4a35'; g.lineWidth = 1; for (let i = 1; i < 8; i++) {
            g.beginPath();
            g.moveTo(w * i / 8, 0);
            g.lineTo(w * i / 8, h);
            g.moveTo(0, h * i / 8);
            g.lineTo(w, h * i / 8);
            g.stroke();
        } g.strokeStyle = '#61ffb0'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= w; i++) {
            const v = sin(i / w * PI * 6);
            g.lineTo(i, h / 2 - v * h * .32);
        } g.stroke(); }, { key: 'scope', glow: 1, px: 150 }); for (let i = 0; i < 8; i++)
            k.cyl(P.dark, .055, .06, .25 + i % 4 * .26, y + .14 - (i > 3 ? .3 : 0), 1.26, { axis: 'z' }); });
        pane(4.55, .65, P.light, y => k.print(2.2, .42, 0, y, 1.246, 0, page('DC SUPPLY', [['28.00 V', '1.42 A']], { bg: '#111' }), { key: 'psu', glow: 1, px: 120 }));
        pane(3.8, .75, P.grey, y => { for (let i = 0; i < 10; i++)
            k.cyl(['brass'], .045, .08, -1.05 + i * .23, y + .12, 1.27, { axis: 'z' }); for (let i = 0; i < 10; i++)
            k.cyl(i % 3 ? P.black : P.red, .05, .08, -1.05 + i * .23, y - .14, 1.27, { axis: 'z' }); });
        k.box(P.light, 2.9, .12, 1.7, 0, 2.95, 1.3);
        pane(2.1, 1.4, P.grey);
        pane(1, .7, P.grey);
        for (let i = 0; i < 9; i++)
            k.slab(P.dark, 2, .03, .02, 0, .8 + i * .05, 1.25);
        k.cyl(P.red, .13, .1, 1.15, 3.35, 1.27, { axis: 'z' });
        k.box(P.alu, 1.2, .5, .8, .2, 3.26, 1.5, { r: .04 });
        k.wire(P.black, [[-.8, 3.7, 1.3], [-.75, 3.3, 1.7], [-.35, 3.2, 1.6]], .045, { steps: 12 });
        k.wire(P.blue, [[-.55, 3.7, 1.3], [-.55, 3.25, 1.75], [-.35, 3.3, 1.5]], .03, { steps: 12 });
    });
    def('panel', [2.4, .5, 6.2], (k, { words = 'PANEL A' } = {}) => { k.box(P.grey, 2, 3.2, .42, 0, 4.4, 0); k.box(P.light, 1.8, 3, .05, 0, 4.4, .23, { r: .02 }); k.slab(P.dark, .1, .35, .06, .78, 4.4, .27); k.print(1.3, .7, 0, 5.3, .262, 0, flat('#f2b705', ['DANGER', 'ELECTRICAL PANEL'], INK), { key: 'dng' }); k.print(.7, .26, 0, 4.75, .262, 0, flat(INK, words), { key: words }); for (const x of [-.5, .5])
        k.rod(P.steel, [x, 6, 0], [x, 8.6, 0], .06); });
    def('outlet', [.6, .2, 3.4], k => { k.box(P.light, .5, .75, .12, 0, 3.5, 0); for (const y of [3.32, 3.66])
        k.slab(P.white, .26, .22, .02, 0, y, .065); for (const y of [3.32, 3.66])
        for (const x of [-.05, .05])
            k.slab(P.black, .018, .08, .01, x, y + .02, .078); k.rod(P.steel, [0, 3.8, 0], [0, 8, 0], .04, { seg: 6 }); });
    def('post', [.5, .5, 10.5], k => { k.box(P.light, .34, 11.4, .34, 0, 5.7, 0, { r: .03 }); k.slab(P.dark, .5, .06, .5, 0, .03, 0); for (const s of [0, PI])
        for (const y of [3.4, 4.1]) {
            const q = k.at(0, y, 0, s);
            q.slab(P.white, .24, .4, .02, 0, 0, .18);
            for (const e of [-.09, .09])
                for (const x of [-.05, .05])
                    q.slab(P.black, .018, .08, .01, x, e, .195);
        } });
    def('light', [4, 1.2, .4], (k, { y = 11 } = {}) => { k.box(P.white, 4, .2, 1.2, 0, y, 0, { r: .04 }); k.slab(P.led, 3.8, .02, 1, 0, y - .11, 0); for (const x of [-1.6, 1.6])
        k.rod(P.steel, [x, y + .1, 0], [x, y + 1, 0], .015, { seg: 4 }); });
    const EXIT = (g, w, h) => { g.fillStyle = '#0b6b57'; g.fillRect(0, 0, w, h); write(g, 'EXIT', w / 2, h * .54, h * .86, '#fff', { max: w * .86 }); };
    def('exit', [3.4, .4, 7], k => { const f = P.frame; for (const x of [-1.65, 1.65])
        k.box(f, .18, 7.1, .42, x, 3.55, 0); k.box(f, 3.5, .18, .42, 0, 7.12, 0); k.box(['paint', { color: '#b9c4c9' }], 3.1, 6.95, .16, 0, 3.5, 0, { r: .02 }); k.box(P.chrome, 2.5, .2, .12, 0, 3.35, .2, { r: .04 }); for (const x of [-1.1, 1.1])
        k.box(P.dark, .24, .32, .16, x, 3.35, .14); k.box(['smoked'], .7, 1.2, .18, .8, 5.1, 0, { r: .02 }); k.box(P.dark, 1.7, .8, .2, 0, 7.85, .08); k.print(1.55, .66, 0, 7.85, .19, 0, EXIT, { key: 'exit', glow: 1 }); });
    def('rollup', [10, .8, 10], (k, { w = 10, h = 10, open = .2 } = {}) => { const f = P.frame; for (const s of [-1, 1])
        k.box(f, .25, h + .2, .5, s * (w / 2 + .1), h / 2, 0); k.box(f, w + .6, 1.1, 1, 0, h + .55, .05); const n = Math.ceil(h * (1 - open) / .5); for (let i = 0; i < n; i++)
        k.box(P.light, w, .47, .1, 0, h - .24 - i * .5, 0, { r: .04 }); k.box(P.dark, w, .16, .2, 0, h - n * .5 + .05, 0); k.slab(P.yellow, .14, 3, .3, -w / 2 - .1, 1.5, .28); k.slab(P.yellow, .14, 3, .3, w / 2 + .1, 1.5, .28); });
    let MESH = null;
    const mesh = () => { if (MESH)
        return MESH; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (const [a, b, d, e] of [[0, 64, 64, 0], [64, 0, 128, 64], [128, 64, 64, 128], [64, 128, 0, 64]]) {
        g.moveTo(a, b);
        g.lineTo(d, e);
    } g.stroke(); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return MESH = new T.MeshStandardMaterial({ color: '#7f8a90', metalness: .6, roughness: .4, alphaMap: t, alphaTest: .32, side: T.DoubleSide }); };
    const fence = (k, w, h, x, y, z, ry = 0) => { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++)
        u.setXY(i, u.getX(i) * w / .28, u.getY(i) * h / .28); const m = k.add(g, mesh(), x, y, z, [0, ry, 0]); m.castShadow = false; return m; };
    def('cage', [10, 7, 8], (k, { w = 10, d = 7, h = 8, words = 'PARTS. GOOD STOCK ONLY', color = SKYB, shut = false } = {}) => {
        const f = P.frame, p = (x, z) => k.slab(f, .18, h, .18, x, h / 2, z);
        for (const x of [-w / 2 + .09, w / 2 - .09])
            for (const z of [-d / 2 + .09, d / 2 - .09])
                p(x, z);
        p(-1.7, d / 2 - .09);
        p(1.7, d / 2 - .09);
        for (const y of [.15, h - .1]) {
            for (const z of [-d / 2 + .09, d / 2 - .09])
                if (y > 1 || z < 0)
                    k.slab(f, w, .14, .14, 0, y, z);
            for (const x of [-w / 2 + .09, w / 2 - .09])
                k.slab(f, .14, .14, d, x, y, 0);
        }
        fence(k, w, h, 0, h / 2, -d / 2 + .09);
        for (const s of [-1, 1]) {
            fence(k, d, h, s * (w / 2 - .09), h / 2, 0, PI / 2);
            fence(k, w / 2 - 1.75, h, s * (w / 4 + .84), h / 2, d / 2 - .09);
        }
        fence(k, 3.4, h - 7, 0, h - (h - 7) / 2, d / 2 - .09);
        const g = k.at(-1.6, 0, d / 2 - .05, shut ? 0 : -1.1);
        for (const x of [.05, 3.1])
            g.slab(f, .1, 6.8, .1, x, 3.45, 0);
        for (const y of [.1, 3.4, 6.8])
            g.slab(f, 3.1, .1, .1, 1.57, y, 0);
        fence(g, 3, 6.7, 1.57, 3.45, 0);
        for (let i = 0; i < Math.floor((w - 1) / 4.1); i++)
            G.shelf(k.at(-w / 2 + 2.5 + i * 4.15, 0, -d / 2 + 1.05), { w: 4, h: 6.4 });
        G.shelf(k.at(-w / 2 + 1.05, 0, .4, PI / 2), { w: 3.4, h: 6.4, fill: 'box' });
        k.print(min(w - 1, 4.6), .62, -w / 4 - .7 + (w < 9 ? .8 : 0), h - .75, d / 2 + .02, 0, flat(color, words), { key: words });
    });
    def('quarantine', [4, 1.8, 6.4], k => {
        const r = P.red;
        k.box(r, 4, .14, 1.7, 0, .2, 0);
        k.box(r, 4, .14, 1.7, 0, 6.2, 0);
        for (const x of [-1.93, 1.93])
            for (const z of [-.78, .78])
                k.slab(r, .14, 6.2, .14, x, 3.2, z);
        for (const y of [2.1, 3.9])
            k.slab(P.light, 3.8, .07, 1.5, 0, y, 0);
        fence(k, 4, 6, 0, 3.2, -.8);
        for (const s of [-1, 1]) {
            fence(k, 1.7, 6, s * 1.94, 3.2, 0, PI / 2);
            fence(k, 1.9, 5.9, s * .97, 3.2, .84);
            k.slab(r, .08, 5.9, .08, s * .06, 3.2, .86);
        }
        k.box(['brass'], .26, .3, .12, 0, 3.2, .95);
        const tag = (x, y, z) => k.print(.42, .62, x, y, z, 0, flat(TAG, ['HOLD', 'DO NOT', 'USE']), { key: 'hold', px: 170 });
        k.box(P.alu, 1.1, .5, .8, -1, 2.4, 0);
        tag(-1, 2.45, .42);
        k.cyl(P.steel, .35, .6, .9, 2.45, 0);
        tag(.9, 2.45, .42);
        k.box(P.green, 1.2, .12, .8, -.9, 4, .1);
        tag(-.8, 4.35, .3);
        k.box(P.card, 1.1, .7, .9, .9, 4.3, 0, { r: .02 });
        tag(.9, 4.3, .47);
        k.box(P.alu, 2.2, .16, .6, 0, .42, 0);
        k.print(3.6, .6, 0, 6.65, .8, 0, flat(TAG, 'QUARANTINE. PARTS ON HOLD'), { key: 'qua' });
    });
    def('layup', [8, 4, 3], k => { k.box(['paint', { color: '#e6e8e6' }], 8, .2, 4, 0, 2.9, 0); for (const x of [-3.6, 3.6])
        for (const z of [-1.6, 1.6])
            k.box(P.frame, .2, 2.8, .2, x, 1.4, z); k.slab(P.frame, 7.2, .12, .12, 0, .6, -1.6); k.slab(P.frame, 7.2, .12, .12, 0, .6, 1.6); const p = hull(16, 8, (u, v) => [(u - .5) * 4.6, 3.02 + .35 * sin(u * PI) * sin(v * PI), (v - .5) * 2.4]); const m = k.add(p, ['cloth', { color: '#1e2226', rough: .45 }], 0, .02, 0); m.material.side = T.DoubleSide; k.cyl(['cloth', { color: '#23282c', rough: .5 }], .24, 3.4, -3.3, 3.25, 0, { axis: 'z' }); k.cyl(['cloth', { color: '#d9dccf' }], .2, 3, 3.4, 3.2, 0, { axis: 'z' }); k.cyl(P.white, .17, .4, 2.6, 3.2, 1.4); k.cyl(P.yellow, .09, .7, 2.1, 3.1, -1.2, { axis: 'x' }); });
    def('brake', [5, 2.6, 4.6], k => { const c = P.green; for (const s of [-1, 1]) {
        k.box(c, .4, 3.8, 1.5, s * 2.2, 1.9, 0);
        k.rod(P.steel, [s * 2.45, 2.6, .3], [s * 2.45, 4.7, 1], .05);
        k.ball(P.black, .12, s * 2.45, 4.7, 1, { seg: 10 });
    } k.box(c, 4.2, 1.2, .4, 0, 2.3, 0); k.box(P.steel, 4.1, .16, .8, 0, 3, -.1); for (let i = 0; i < 8; i++)
        k.box(P.steel, .46, .42, .55, -1.75 + i * .5, 3.35, .02, { r: .03 }); k.box(c, 4.4, .6, .35, 0, 2.75, .5); k.slab(P.alu, 3.4, .02, 1.6, 0, 3.12, -1); });
    const blade = (R, c = .16) => hull(10, 12, (u, v) => { const r = mix(.09, R, u), ch = c * (.55 + 1.1 * sin(min(1, u * 1.25 + .12) * PI * .62)) * (u > .93 ? 1 - (u - .93) * 9 : 1), b = mix(.55, .2, u), [a, h] = foil(v, .11, .04), q = (a - .35) * ch, y = h * ch; return [r, y * cos(b) + q * sin(b), q * cos(b) - y * sin(b)]; });
    def('drone', [3, 3, 1.4], (k, { spin = false, crack = false, loose = false, battery = true, bare = false, only = '' } = {}) => {
        const car = ['plastic', { color: '#24282c', rough: .4 }], y = .95, cam = () => { const c = k.at(loose ? .09 : 0, y - .12, -.5, loose ? [.5, .15, .42] : [0, 0, 0]); c.cyl(P.dark, .09, .1, 0, .02, 0); c.box(P.light, .3, .24, .26, 0, -.16, 0, { r: .06 }); c.cyl(P.black, .09, .14, 0, -.16, -.17, { axis: 'z' }); c.cyl(['glass'], .07, .02, 0, -.16, -.245, { axis: 'z' }); if (loose)
            k.wire(P.orange, [[.05, y - .02, -.42], [.24, y - .3, -.5], [.2, y - .55, -.58]], .018, { steps: 8 }); };
        const blades = (x, z, d) => { const b = [x * 1.02, y + .12, z * 1.02], hurt = crack && x > 0 && z > 0; for (const s of [0, PI]) {
            const m = k.add(blade(hurt && s ? .42 : .72, .13), hurt ? ['plastic', { color: '#5b2320' }] : car, b[0], y + .4, b[2], [0, s + .5 * x * z + .4, 0]);
            if (d < 0)
                m.scale.z = -1;
            if (hurt && s)
                m.rotation.z = -.12;
        } };
        if (only === 'camera')
            return cam();
        if (only === 'prop')
            return blades(1, 1, 1);
        k.box(car, .62, .045, 1.02, 0, y, 0, { r: .02 });
        k.box(car, .62, .045, 1.02, 0, y + .24, 0, { r: .02 });
        for (const x of [-.26, .26])
            for (const z of [-.42, 0, .42])
                k.cyl(P.alu, .022, .24, x, y + .12, z);
        k.box(P.green, .36, .03, .36, 0, y + .05, 0);
        if (battery) {
            k.box(['plastic', { color: '#d9dde0' }], .4, .24, .86, 0, y + .4, 0, { r: .03 });
            for (const z of [-.24, .24])
                k.slab(P.black, .44, .27, .07, 0, y + .395, z);
            k.print(.34, .2, 0, y + .523, 0, [-PI / 2, 0, 0], flat(SKYB, ['6S 22.2 V']), { key: '6s', px: 260 });
        }
        for (const [x, z, d] of [[-1, -1, 1], [1, -1, -1], [1, 1, 1], [-1, 1, -1]]) {
            const a = [x * .24, y + .12, z * .32], b = [x * 1.02, y + .12, z * 1.02];
            k.rod(car, a, b, .05, { seg: 10 });
            k.cyl(P.alu, .12, .04, b[0], y + .19, b[2]);
            k.cyl(['plastic', { color: '#17191c' }], .13, .13, b[0], y + .28, b[2]);
            k.cyl(['copper'], .115, .05, b[0], y + .25, b[2]);
            k.cyl(P.alu, .03, .1, b[0], y + .39, b[2]);
            if (spin)
                k.cyl(['glass', { clear: .13 }], .72, .012, b[0], y + .41, b[2], { seg: 28, bevel: 0 }).castShadow = false;
            else if (!(bare && x > 0 && z > 0))
                blades(x, z, d);
            k.cyl(x < 0 ? P.red : P.green, .03, .03, x * .9, y + .18, z * .9);
        }
        for (const s of [-1, 1]) {
            k.tube(car, [[s * .2, y, 0], [s * .5, .06, -.02]], .03, { seg: 7 });
            k.tube(P.black, [[s * .5, .05, -.6], [s * .5, .05, .6]], .045, { seg: 7 });
        }
        if (!bare)
            cam();
        k.cyl(P.white, .17, .07, 0, y + .75, .3);
        k.cyl(car, .03, .3, 0, y + .56, .3);
    });
    def('dronestand', [4, 4, 3.4], k => { k.cyl(P.dark, 1.1, .1, 0, .05, 0); k.cyl(P.frame, .14, 2.1, 0, 1.1, 0); k.box(P.top, 3.2, .12, 2.2, 0, 2.2, 0); k.box(P.mat, 3, .02, 2, 0, 2.27, 0, { r: .008 }); G.drone(k.at(0, 2.28, 0, .3), {}); });
    const FUSE = body([[-13.1, 4.15, .62, .6, .75, 2.2], [-12.7, 4.2, 1.15, .8, 1.05, 2.6], [-11.4, 4.2, 1.62, 1.02, 1.35, 2.9], [-9, 4.2, 1.76, 1.12, 1.52, 3], [-7.7, 4.2, 1.8, 1.55, 1.6, 3], [-6.1, 4.2, 1.82, 2.82, 1.62, 3.1], [-2.4, 4.2, 1.8, 2.82, 1.55, 3.1], [.4, 4.3, 1.62, 2.3, 1.35, 2.8], [2.6, 4.45, 1.3, 1.6, 1.1, 2.5], [7, 4.7, .78, 1, .72, 2.3], [11.2, 4.95, .3, .6, .42, 2.1], [13, 5.05, .08, .35, .28, 2]]);
    def('airplane', [36, 27, 9], (k, { cowl = true, color = ['paint', { color: '#eff1f0', coat: [.7, .12] }], band = ['paint', { color: SKYB, coat: [.7, .12] }], glassy = true } = {}) => {
        const z0 = cowl ? -13.1 : -9.1, white = color, fz = -9.1;
        k.add(FUSE.skin(cowl ? 52 : 44, 32, z0, 13), white);
        if (!cowl) {
            k.add(Rig.form.plate(Array.from({ length: 24 }, (_, i) => { const p = FUSE.pt(fz, i / 24 * PI * 2, -.02); return [p[0], p[1]]; }), .05, { bevel: 0 }), P.steel, 0, 0, fz);
        }
        const pane = ['smoked', { color: '#22313b', clear: .86, rough: .05 }], a = PI / 2;
        k.add(FUSE.patch(-7.55, -6.15, a - 1.02, a + 1.02, .025, 12, 20), pane);
        for (const s of [0, 1]) {
            const f = (p, q) => s ? [p, q] : [PI - q, PI - p];
            k.add(FUSE.patch(-5.7, -3.7, ...f(.5, .93), .025), pane);
            k.add(FUSE.patch(-3.4, -1.5, ...f(.5, .92), .025), pane);
            k.add(FUSE.patch(-1.2, .6, ...f(.55, .95), .025), pane);
            k.add(FUSE.patch(cowl ? -12.4 : -9, 11.6, ...f(-.02, .14), .018, 40, 3), band);
            k.add(FUSE.patch(cowl ? -12.4 : -9, 11.2, ...f(.2, .25), .018, 40, 2), ['paint', { color: TAG, coat: [.7, .12] }]);
            k.add(FUSE.patch(-5.95, -5.9, ...f(-.9, .95), .012, 2, 12), P.dark);
            k.add(FUSE.patch(-2.65, -2.6, ...f(-.9, .95), .012, 2, 12), P.dark);
        }
        for (const s of [-1, 1]) {
            k.add(wing([[[s * .4, 6.85, -6.2], 5.35], [[s * 8.5, 7.05, -6.2], 5.35], [[s * 17.4, 7.32, -5.75], 3.75], [[s * 18, 7.4, -5.5], 3.1]].map(([p, c]) => [[p[0], p[1], p[2] + c], c]), { nu: 18, nv: 28, tip: 8 }), white);
            k.slab(P.dark, 7.2, .02, .02, s * 5.1, 7.16, -2.35, [0, 0, s * .025]);
            k.slab(P.dark, 7.2, .02, .02, s * 12.4, 7.37, -2.6, [0, s * -.1, s * .035]);
            k.rod(white, [s * 1.75, 3.2, -4.7], [s * 8.2, 6.85, -4.55], .16, { seg: 10 });
            k.tube(white, [[s * 1.3, 2.9, -1.7], [s * 2.6, 1.9, -1.75], [s * 4, .95, -1.8]], .13, { bend: .8, seg: 10 });
            wheel(k.at(s * 4.2, .72, -1.8), .72);
            k.cyl(s < 0 ? P.red : P.green, .07, .2, s * 18.05, 7.4, -4, { axis: 'z' });
            k.add(wing([[[s * .1, 5.15, 9.6], 3.6], [[s * 5.6, 5.2, 10.4], 2.5]].map(([p, c]) => [[p[0], p[1], p[2] + c], c]), { nu: 8, nv: 18, th: .09, cam: 0 }), white);
            k.slab(P.dark, 5.2, .02, .02, s * 2.8, 5.33, 11.5, [0, s * -.04, 0]);
        }
        k.add(wing([[[0, 5.1, 7.4], 5.7], [[0, 6, 9], 4.3], [[0, 9.5, 11.2], 2.3]].map(([p, c]) => [[p[0], p[1], p[2] + c], c]), { up: [1, 0, 0], nu: 12, nv: 18, th: .08, cam: 0 }), white);
        k.add(wing([[[.0, 5.9, 11.6], 1.75], [[0, 9.3, 12.3], 1.25]].map(([p, c]) => [[p[0], p[1], p[2] + c], c]), { up: [1, 0, 0], nu: 6, nv: 14, th: .12, cam: 0 }), band);
        k.rod(P.chrome, [0, 3, -10.6], [0, 1.4, -11], .12);
        k.slab(P.alu, .12, 1, .12, .35, 1.1, -11);
        wheel(k.at(0, .6, -11.1), .6);
        k.cyl(P.steel, .025, 1.6, 0, 7.9, -1, { rot: [.35, 0, 0] });
        k.ball(P.red, .12, 0, 9.7, 12.4, { seg: 10 });
        if (cowl) {
            for (const s of [-1, 1])
                k.ball(P.black, .33, s * .62, 4.35, -12.95, { seg: 14 });
            prop(k.at(0, 4.15, -13.2));
        }
        for (const s of [-1, 1])
            k.print(3.4, .95, s * (FUSE.f(5.6, 2) + .03), 4.72, 5.6, [0, s * PI / 2 + (s > 0 ? .115 : -.115), 0], (g, w, h) => { g.fillStyle = '#eff1f0'; g.fillRect(0, 0, w, h); write(g, 'H5-TRAINER', w / 2, h / 2, h * .72, INK, { max: w * .94 }); }, { key: 'reg' });
    });
    const wheel = (k, r) => { k.lathe(P.rubber, [[r * .55, .2, .04], [r * .9, .24, .1], [r, .12, .1], [r, -.12, .1], [r * .9, -.24, .1], [r * .55, -.2, .04], [r * .55, .2]], 0, 0, 0, { seg: 28, steps: 2, axis: 'x' }); k.lathe(P.alu, [[0, .14], [r * .3, .14, .02], [r * .52, .18, .02], [r * .55, -.18, .02], [r * .3, -.1], [0, -.1]], 0, 0, 0, { seg: 20, steps: 1, axis: 'x' }); k.cyl(P.steel, r * .62, .05, .0, 0, 0, { axis: 'x' }); };
    const prop = k => { for (const s of [0, PI]) {
        const m = k.add(blade(3.1, .62), ['paint', { color: '#2a2f33', rough: .35 }], 0, 0, 0, [0, 0, 0]);
        m.rotation.set(-PI / 2, 0, 0);
        const q = k.at(0, 0, 0, [0, 0, s + .9]);
        q.group.add(m);
        const t = q.slab(P.yellow, .32, .32, .05, 2.9, 0, 0);
        t.scale.z = .8;
        t.visible = false;
    } k.lathe(['paint', { color: SKYB, coat: [.7, .1] }], [[0, 1], [.2, .85, .1], [.45, .35, .2], [.5, 0], [0, 0]], 0, 0, .1, { seg: 28, rot: [-PI / 2, 0, 0] }); };
    Rig.Hall = { open, sheet, kit, write, flat, page, screen, sign, fence, hull, body, wing, foil, blade, wheel, prop, binShape, block, FUSE, P, gear: G, size: SIZE, INK, SKYB, TAG, DAY };
})();
