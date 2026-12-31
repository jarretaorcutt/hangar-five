(function () {
    'use strict';
    const WARN = 'Practice here, not on flight hardware. A crimp tool can crush a finger, trimmed wire can hit your eye, and a wire tester uses enough voltage to kill. Do the real work only with training, eye protection and a supervisor with you.';
    const CREDIT = 'Designed by Jarret A. Orcutt, instructional designer';
    const Rig = window.Rig, STOP = {}, KEY = 'hangar-five-play-1', COURSE = 'hangar-five-course-1';
    addEventListener('unhandledrejection', e => { if (e.reason === STOP)
        e.preventDefault(); });
    const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls)
        e.className = cls; if (html !== undefined)
        e.innerHTML = html; return e; }, btn = (cls, html, f) => { const b = h('button', cls, html); b.type = 'button'; if (f)
        b.onclick = f; return b; };
    const store = { get(k) { try {
            return JSON.parse(localStorage.getItem(k)) || {};
        }
        catch (_a) {
            return {};
        } }, put(k, v) { try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (_a) { } } };
    const T = (t, s) => window.T ? window.T(t, s) : s && typeof t === 'string' ? t.replace(/\{([a-z]\w*)\}/gi, (m, k) => k in s ? s[k] : m) : t;
    const nameOf = n => { var _a, _b; return T(((_b = (_a = Rig.PARTS) === null || _a === void 0 ? void 0 : _a[n]) === null || _b === void 0 ? void 0 : _b[0]) || String(n).replace(/([A-Z])/g, ' $1').toLowerCase()); }, lower = t => t.replace(/^[A-Z](?=[a-z])/, m => m.toLowerCase()), list = x => x === undefined || x === null ? [] : [].concat(x), text = (x, c) => { const v = typeof x === 'function' ? x(c) : x || ''; return Array.isArray(v) ? v.map(t => T(t)) : T(v); };
    const slug = t => String(t).toLowerCase().replace(/<[^>]+>|['’]/g, '').replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    Rig.slug = slug;
    const num = (v, d = 0) => { const [a, b] = (d < 0 ? String(Math.round(v * 10 ** d) / 10 ** d) : v.toFixed(d)).replace(/^-(?=0*\.?0*$)/, '').split('.'); return a.replace(/^-/, '−').replace(/\B(?=(\d{3})+$)/g, ',') + (b ? '.' + b : ''); };
    Rig.num = num;
    const rush = /[?&]rush\b/.test(location.search);
    const ICON = { back: 'M15 5l-7 7 7 7', in: 'M12 5v14M5 12h14', out: 'M5 12h14', home: 'M4 11l8-7 8 7M7 10v9h10v-9', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', next: 'M5 6l6 6-6 6M13 6l6 6-6 6', down: 'M6 9l6 6 6-6', dots: 'M5.5 11.4a.6.6 0 100 1.2.6.6 0 000-1.2zM12 11.4a.6.6 0 100 1.2.6.6 0 000-1.2zM18.5 11.4a.6.6 0 100 1.2.6.6 0 000-1.2z', pause: 'M8 5v14M16 5v14', go: 'M7 4l13 8-13 8z', see: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', air: 'M3 8h11a3 3 0 10-3-3M3 12h15a3 3 0 11-3 3M3 16h8a3 3 0 11-3 3' }, svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
    const gap = (n, a, b) => n ? Math.round(n[a]) - Math.round(n[b]) : undefined;
    Rig.gap = gap;
    let lb = null;
    const pound = (c, n) => { var _a; if (!n || !(n.head - n.suction > 4) || !Rig.fluid)
        return undefined; if ((lb === null || lb === void 0 ? void 0 : lb.n) !== n || lb.s !== n.suctionT + n.liquidT)
        lb = { n, s: n.suctionT + n.liquidT, loop: Rig.fluid(((_a = c.L) === null || _a === void 0 ? void 0 : _a.fluid) || 'R-410A').loop(n) }; return lb.loop; };
    const READ = { suction: ['Suction pressure', 'suction', 0, 'psig', 'low'], head: ['Head pressure', 'head', 0, 'psig', 'high'], superheat: ['Superheat', (c, n) => (n === null || n === void 0 ? void 0 : n.on) === false ? undefined : gap(n, 'suctionT', 'evap'), 0, '°F', 'low'], subcool: ['Subcooling', (c, n) => (n === null || n === void 0 ? void 0 : n.on) === false ? undefined : gap(n, 'seenCond', 'liquidT'), 0, '°F', 'high'], suctionT: ['Suction line', 'suctionT', 0, '°F', 'low'], liquidT: ['Liquid line', 'liquidT', 0, '°F', 'high'], discharge: ['Discharge line', 'discharge', 0, '°F', 'high'], evap: ['Coil boils at', 'evap', 0, '°F', 'low'], cond: ['Condenses at', 'seenCond', 0, '°F', 'high'], supply: ['Supply air', 'supply', 0, '°F', ''], split: ['Air drop', 'split', 0, '°F', ''], amps: ['Compressor', 'amps', 1, 'amps', ''], tons: ['Cooling', 'tons', 1, 'tons', ''], outdoor: ['Outdoor air', 'outdoor', 0, '°F', ''], indoor: ['Indoor air', 'indoor', 0, '°F', ''], ratio: ['Compression ratio', 'ratio', 1, 'to 1', ''],
        wet: ['Indoor wet bulb', 'wet', 0, '°F', ''], btuh: ['Cooling', 'btuh', -2, 'Btu/h', ''], watts: ['Compressor power', 'watts', 0, 'watts', ''], power: ['Power, fans too', (c, n) => (n === null || n === void 0 ? void 0 : n.eer) ? n.btuh / n.eer : undefined, 0, 'watts', ''], eer: ['EER', (c, n) => (n === null || n === void 0 ? void 0 : n.eer) ? Math.round(n.btuh / 100) * 100 / Math.round(n.btuh / n.eer) : undefined, 1, '', ''], cfm: ['Airflow', (c, n) => { var _a, _b, _c; return (_a = n === null || n === void 0 ? void 0 : n.cfm) !== null && _a !== void 0 ? _a : ((n === null || n === void 0 ? void 0 : n.air) === undefined ? undefined : 400 * (((_c = (_b = c.sys) === null || _b === void 0 ? void 0 : _b.state) === null || _c === void 0 ? void 0 : _c.tons) || 3) * n.air); }, 0, 'cfm', ''],
        flash: ['Flashed to vapor', (c, n) => pound(c, n) && pound(c, n).four.share * 100, 0, '%', 'low'], poundIn: ['Heat a pound picks up', (c, n) => { var _a; return (_a = pound(c, n)) === null || _a === void 0 ? void 0 : _a.shown.picks; }, 0, 'Btu', 'low'], poundWork: ['Heat of compression', (c, n) => { var _a; return (_a = pound(c, n)) === null || _a === void 0 ? void 0 : _a.shown.work; }, 0, 'Btu', ''], poundOut: ['Heat a pound gives off', (c, n) => { var _a; return (_a = pound(c, n)) === null || _a === void 0 ? void 0 : _a.shown.gives; }, 0, 'Btu', 'high'] };
    Rig.READ = READ;
    const reader = (c, L) => (k, n) => {
        var _a, _b, _c;
        if (n === void 0) { n = ((_a = c.sys) === null || _a === void 0 ? void 0 : _a.shown) || ((_b = c.sys) === null || _b === void 0 ? void 0 : _b.now); }
        const r = ((_c = L.reads) === null || _c === void 0 ? void 0 : _c[k]) || READ[k];
        if (!r)
            return null;
        const v = typeof r[1] === 'function' ? r[1](c, n) : n === null || n === void 0 ? void 0 : n[r[1]], vac = r[3] === 'psig' && v < -.4;
        const text = v === undefined || v === null || Number.isNaN(v) ? '' : typeof v === 'string' ? T(v) : vac ? num(-v * 2.036, v > -4.9 ? 1 : 0) : num(v, r[2]);
        return { name: r[0], unit: !/\d/.test(text) ? '' : vac ? 'in. Hg vacuum' : r[3], side: r[4] || '', digits: r[2], v, text };
    };
    const edge = (t, c) => {
        if (!t.text)
            return {};
        if (typeof t.side === 'function')
            return { cls: t.side(t.v, c) || '' };
        if (/°F/.test(t.unit) && typeof t.v === 'number')
            return Rig.heat && !/superheat|subcool|drop|rise|range|approach|difference/i.test(t.name) ? { color: '#' + Rig.heat(t.v).getHexString() } : {};
        return /psi|hg|micron/i.test(t.unit + ' ' + t.text) ? { cls: t.side } : {};
    };
    const nums = t => (String(t).replace(/<[^>]+>/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const stands = (L, i) => { var _a, _b; const r = { set: {} }; for (const s of L.stops.slice(0, i + 1)) {
        const v = s.scene || {};
        Object.assign(r, Object.assign(Object.assign({}, v), { set: Object.assign(Object.assign({}, r.set), v.set) }));
    } r.tags = Object.assign({}, (_b = (_a = L.stops[i]) === null || _a === void 0 ? void 0 : _a.scene) === null || _b === void 0 ? void 0 : _b.tags); return r; };
    function bare(L) {
        var _a;
        const nil = new Proxy(() => { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : nil, set: () => true, apply: () => nil, construct: () => nil }), own = { L, data: {}, rig: nil, sys: null }, yard = Rig.place;
        Rig.place = () => nil;
        try {
            L.build(new Proxy(own, { get: (o, k) => k in o ? o[k] : nil }));
        }
        catch (e) {
            console.warn(e);
        }
        finally {
            Rig.place = yard;
        }
        return ((_a = own.sys) === null || _a === void 0 ? void 0 : _a.now) && own.sys.set ? own : null;
    }
    function under(L, on, home) {
        var _a;
        if (!((_a = Rig.deep) === null || _a === void 0 ? void 0 : _a.read) || !(home || document.getElementById('flat')))
            return;
        let c;
        const own = () => c === undefined ? c = bare(L) : c;
        Rig.deep.read({ L, h, num, on, home, sys: title => { const o = own(), i = L.stops.findIndex(s => s.title === title); if (o && title !== undefined)
                o.sys.set(stands(L, i).set, 0); return o === null || o === void 0 ? void 0 : o.sys; }, reading: (k, n) => { const o = own(); return o && reader(o, L)(k, n); } });
    }
    Rig.bare = bare;
    const flat = hash => { var _a; const m = /^#([a-z0-9-]+)/.exec(hash || ''), d = m && document.getElementById('flat-' + m[1]); if (!d)
        return; for (let e = d; e; e = e.parentElement)
        if (e.localName === 'details')
            e.open = true; d.scrollIntoView({ block: 'start' }); (_a = d.querySelector('summary')) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    Rig.under = under;
    Rig.unfold = flat;
    let knobs = 0;
    function open(host, L, first) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        host.classList.add('on', 'framed');
        host.classList.remove('off', 'deeper', 'sheet', 'full', 'told');
        const face = host.querySelector('.play-wait picture');
        host.textContent = '';
        if (!host.dataset.whole) {
            host.dataset.whole = 1;
            (_b = (_a = window.T) === null || _a === void 0 ? void 0 : _a.whole) === null || _b === void 0 ? void 0 : _b.call(_a, host, true);
        }
        const stage = h('div', 'play-stage'), pane = h('div', 'play-view'), room = h('div', 'play-room'), soon = h('p', 'play-wait');
        soon.append(h('span', '', T('Loading the 3D lesson.')));
        if (face)
            soon.prepend(face);
        pane.append(room);
        stage.append(pane);
        host.append(stage, soon);
        const rig = Rig.open(room, { look: L.look || 'studio', label: T('3D view for {title}. Arrow keys turn it, plus and minus zoom, Home resets.', { title: T(L.title) }), wheel: 'focus', canPoint: n => !!n && ((task === null || task === void 0 ? void 0 : task.kind) === 'pick' || (task === null || task === void 0 ? void 0 : task.kind) === 'order' || free()) });
        if (!rig) {
            host.classList.remove('on', 'framed');
            host.classList.add('off');
            host.innerHTML = `<p class="play-none">${T(document.getElementById('flat') ? 'Your browser cannot show the 3D version of this lesson. The written lesson below teaches the same things, and the deeper page of each step is under it.' : 'Your browser cannot show the 3D version of this lesson. The written lesson below teaches the same things.')}</p>`;
            return null;
        }
        const top = h('div', 'play-top'), bar = h('ol', 'play-bar'), card = h('div', 'play-card'), tools = h('div', 'play-tools'), reads = h('dl', 'play-reads'), cap = h('p', 'play-tell'), live = h('p', 'play-live'), low = h('div', 'play-low'), hint = h('p', 'play-hint', T(matchMedia('(pointer:coarse)').matches ? 'Drag to turn. Pinch to zoom.' : 'Drag to turn. Scroll to zoom.')), place = btn('play-at', `<span class="at"></span><span class="all">${T('All steps')}</span>` + svg('down'), () => steps.open ? steps.shut(true) : steps.all()), menu = h('div', 'play-steps');
        rig.host = stage;
        bar.setAttribute('aria-label', T('Steps'));
        cap.setAttribute('aria-live', 'polite');
        live.setAttribute('aria-live', 'polite');
        cap.hidden = true;
        reads.hidden = true;
        menu.hidden = true;
        menu.id = 'steps-' + (++knobs);
        place.setAttribute('aria-controls', menu.id);
        place.setAttribute('aria-expanded', 'false');
        top.append(h('p', 'play-name', T(L.title)), place, bar, menu);
        low.append(reads, cap);
        const nameEl = top.firstChild, named = () => { nameEl.style.fontSize = ''; if (nameEl.clientWidth) {
            const w = nameEl.clientWidth - parseFloat(getComputedStyle(nameEl).paddingRight), r = document.createRange();
            r.selectNodeContents(nameEl);
            const k = w / r.getBoundingClientRect().width;
            if (k < 1)
                nameEl.style.fontSize = Math.max(.74, .98 * k - .01) + 'rem';
        } };
        pane.append(hint);
        stage.append(top, tools, low, h('p', 'play-by', CREDIT));
        host.append(card, live);
        const tidy = [], hear = (on, e, f, o) => { on.addEventListener(e, f, o); tidy.push(() => on.removeEventListener(e, f, o)); };
        rig.on('close', () => { ++run; hold(); deep === null || deep === void 0 ? void 0 : deep.leave(); for (const f of tidy.splice(0))
            f(); if (host.contains(stage)) {
            host.classList.remove('framed', 'told', 'few', 'crowd');
            for (const k of ['--pic', '--full'])
                host.style.removeProperty(k);
        } });
        const up = rig.on('frame', () => { up(); soon.remove(); });
        const saved = store.get(KEY)[L.slug] || {}, score = L.stops.map(() => null), ends = [];
        let at = -1, run = 0, task = null, auto = !rig.calm && store.get(KEY).auto !== false, timer = null, state = {}, done = saved.done || false;
        const free = () => !task || task.solved;
        const kind = /^bench(?!-layout$)/.test(L.slug) ? 'bench' : 'lesson', idOf = i => L.slug + '/' + slug(L.stops[i].title), extra = i => { var _a, _b, _c, _d; return (_c = (_b = (_a = window.Extra) === null || _a === void 0 ? void 0 : _a[L.slug]) === null || _b === void 0 ? void 0 : _b.stops) === null || _c === void 0 ? void 0 : _c[(_d = L.stops[i]) === null || _d === void 0 ? void 0 : _d.title]; };
        let rec = null;
        const Rec = window.Record, many = L.stops.length, asks = L.stops.map(s => ['pick', 'order', 'ask', 'slide', 'turn', 'place'].some(k => s[k])), stepOf = id => L.stops.findIndex((s, k) => idOf(k) === id);
        const dug = new Set, show = l => { for (const x of l || []) {
            const i = stepOf(x.id);
            if (i >= 0)
                score[i] = x.ok;
            else if (/\/more-\d$/.test(x.id))
                dug.add(x.id);
        } };
        let over = false, result = null, drill = false, hunt = false, gaps = false, linked = false, known = 0;
        const begin = part => { var _a; over = drill = !!part; hunt = gaps = false; known = 0; rec = ((_a = Rec === null || Rec === void 0 ? void 0 : Rec.begin) === null || _a === void 0 ? void 0 : _a.call(Rec, Object.assign({ kind, ref: L.slug, title: L.title, of: asks.filter(Boolean).length }, (part ? { part: true } : {})))) || null; };
        const open = i => asks[i] && score[i] === null && i >= known, left = () => L.stops.map((s, i) => i).filter(open), missed = k => { var _a; return (((_a = Rec === null || Rec === void 0 ? void 0 : Rec.misses) === null || _a === void 0 ? void 0 : _a.call(Rec, kind, L.slug)[k]) || []).map(stepOf).filter(i => i >= 0); };
        const from = i => { for (let k = 0; k < many; k++)
            if (open((i + k) % many))
                return (i + k) % many; return i; };
        const ahead = () => { var _a, _b, _c; return gaps ? (_b = (_a = left().find(i => i > at)) !== null && _a !== void 0 ? _a : left().find(i => i !== at)) !== null && _b !== void 0 ? _b : many : hunt ? (_c = missed('left').find(i => i > at)) !== null && _c !== void 0 ? _c : many : linked && from(at) > at + 1 ? from(at) : at + 1; };
        const keep = () => { if (over)
            return; const looks = rec && !rec.data.items.length; if (looks && done)
            return; const step = from(at), d = store.get(KEY); if (looks && !step && !d[L.slug])
            return; d[L.slug] = Object.assign(Object.assign({}, d[L.slug]), { step, done, half: undefined, wait: pend.size ? [...pend] : undefined }); store.put(KEY, d); if (!looks)
            rec === null || rec === void 0 ? void 0 : rec.place({ step, of: many }); };
        const pend = new Set;
        const halfway = () => { if (over || drill)
            return; const d = store.get(KEY); pend.add(at); d[L.slug] = Object.assign(Object.assign({}, d[L.slug]), { half: at, wait: [...pend] }); store.put(KEY, d); };
        const again = () => { var _a; const t = (_a = Rec === null || Rec === void 0 ? void 0 : Rec.tries) === null || _a === void 0 ? void 0 : _a.call(Rec, { kind, ref: L.slug }).filter(t => !t.open && !t.left && t.items.length).pop(); begin(true); show(t === null || t === void 0 ? void 0 : t.items); result = t ? { first: t.right, of: t.done } : Number.isFinite(saved.first) ? { first: saved.first, of: saved.of } : null; const l = missed('left'); for (const i of missed('all'))
            if (!l.includes(i))
                score[i] = true; };
        rec = ((_c = Rec === null || Rec === void 0 ? void 0 : Rec.open) === null || _c === void 0 ? void 0 : _c.call(Rec, kind, L.slug)) || null;
        const was = rec === null || rec === void 0 ? void 0 : rec.data;
        if (was) {
            show(was.items);
            if (was.old)
                known = Math.min(((_d = was.place) === null || _d === void 0 ? void 0 : _d.step) || 0, many - 1);
        }
        else
            begin();
        for (const i of was && Array.isArray(saved.wait) ? saved.wait : [])
            if (asks[i] && score[i] === false) {
                score[i] = null;
                pend.add(i);
            }
        const shout = (k, detail) => host.dispatchEvent(new CustomEvent('play:' + k, { bubbles: true, detail })), answer = a => { rec === null || rec === void 0 ? void 0 : rec.answer(a); shout('answer', a); };
        const c = { rig, data: {}, L, get step() { return at; },
            alive: id => id === run, now: () => { var _a; return (_a = c.sys) === null || _a === void 0 ? void 0 : _a.now; },
            tag(p, html, o) { const t = rig.tag(p, html, Object.assign({ clear: true }, o)); (c._t || (c._t = [])).push(t); return t; }, mark: (k, p) => rig.mark(k, p),
            tell(t) { cap.innerHTML = T(t || ''); cap.hidden = !t; if (t && !spoke) {
                spoke = true;
                layout(true);
            } }, set: (v, ms = 900) => c.sys.set(v, ms), scene: v => apply(v) };
        let swift = false, quick = 0;
        const waits = new Set, setSwift = v => { swift = rig.swift = v; quick = 0; if (v)
            for (const f of [...waits])
                f(); };
        const guard = id => ({ fly: (v, ms) => { const walk = (task === null || task === void 0 ? void 0 : task.walks) && !task.solved && !c.busy; return rig.fly(walk ? frame(v) : view(v), ms).then(() => { var _a; if (id !== run)
                throw STOP; if (walk)
                (_a = task === null || task === void 0 ? void 0 : task.ring) === null || _a === void 0 ? void 0 : _a.call(task); }); },
            wait: ms => new Promise((res, rej) => { let t; const end = () => { clearTimeout(t); waits.delete(end); id === run ? res() : rej(STOP); }; if (swift && quick++ < 300)
                return end(); waits.add(end); t = setTimeout(end, swift ? 0 : rush ? Math.min(ms, 30) : rig.calm ? Math.min(ms, 900) : ms); }),
            go: (ms, f, w) => rig.go(ms, t => { if (id === run)
                f(t); }, w).then(() => { if (id !== run)
                throw STOP; }) });
        const only = (id, ends) => {
            var _a;
            const own = guard(id), here = () => { if (id !== run)
                throw STOP; }, soft = p => { p.catch(() => { }); return p; };
            let late = null, talks = false;
            const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b), flush = () => { if (late) {
                const a = late;
                late = null;
                c.set(...a);
            } };
            const undoes = v => { const k = Object.keys(v || {}); return !!ends && !!before && !talks && k.length > 0 && k.every(q => same(v[q], before[q])) && k.some(q => !same(mine[q], before[q])); }, mine = ends && Object.assign({}, (_a = c.sys) === null || _a === void 0 ? void 0 : _a.state);
            if (ends)
                ends.back = () => (late === null || late === void 0 ? void 0 : late[0]) || null;
            for (const k of ['fly', 'wait', 'go']) {
                const f = own[k];
                own[k] = (...a) => { here(); talks = false; if (k === 'wait' && late)
                    a = [0];
                else
                    flush(); return soft(f(...a)); };
            }
            for (const k of ['tag', 'mark', 'tell', 'scene'])
                own[k] = (...a) => { here(); flush(); if (k === 'tell' && a[0])
                    talks = true; return c[k](...a); };
            own.set = (...a) => { here(); flush(); if (undoes(a[0])) {
                late = a;
                return Promise.resolve();
            } talks = false; return soft(Promise.resolve(c.set(...a)).then(r => { here(); return r; })); };
            return new Proxy(c, { get: (t, k) => Object.hasOwn(own, k) ? own[k] : t[k], set: (t, k, v) => { t[k] = v; return true; } });
        };
        const view = v => typeof v === 'function' ? v(c) : v, quiet = p => Promise.resolve(p).catch(e => { if (e !== STOP)
            console.error(e); }), nap = ms => new Promise(r => setTimeout(r, ms));
        const speak = t => { live.textContent = ''; setTimeout(() => live.textContent = t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), 60); };
        const addr = (i, part) => '#' + (L.at ? L.at + '/' : '') + slug(L.stops[i].title) + (part ? '/' + part : ''), write = (a, how = 'replaceState') => { try {
            history[how](null, '', a || (L.at ? '#' + L.at : location.pathname + location.search));
        }
        catch (_a) { } };
        let put = false, ours = 0;
        function asked(hash) { hash = String(hash || ''); if (L.at) {
            if (!hash.startsWith(`#${L.at}/`))
                return null;
            hash = '#' + hash.slice(L.at.length + 2);
        } const m = /^#([a-z0-9-]+)(?:\/(deeper|more-(\d)))?$/.exec(hash), i = m ? L.stops.findIndex(s => slug(s.title) === m[1]) : -1; return i < 0 ? null : { i, part: deep && m[2] || '', n: m[3] - 1 }; }
        function lay(part) { const a = addr(at, part); if (location.hash === a)
            return; if (put)
            write(a);
        else {
            write(a, 'pushState');
            put = location.hash === a;
        } }
        function lift(gone) { var _a; if (put) {
            put = false;
            ours = performance.now() + 900;
            history.back();
        }
        else if (!gone && ((_a = asked(location.hash)) === null || _a === void 0 ? void 0 : _a.part))
            write(addr(at)); }
        function find(hash, again) {
            const a = asked(hash);
            if (performance.now() < ours) {
                ours = 0;
                if (a && a.i !== at)
                    write('');
                return true;
            }
            if (!again)
                put = false;
            if (!a) {
                deep === null || deep === void 0 ? void 0 : deep.shut();
                return false;
            }
            const show = () => a.part ? a.part === 'deeper' ? deep.open(a.i) : deep.more(a.i, a.n) : deep === null || deep === void 0 ? void 0 : deep.shut();
            if (a.i === at && !ended)
                show();
            else
                go(a.i, a.part ? show : undefined, { link: true });
            host.scrollIntoView({ block: wide.matches && host.offsetHeight < innerHeight - 4 ? 'nearest' : 'start' });
            return true;
        }
        const tags = {};
        function apply(v, ms) {
            var _a;
            if (!v)
                return;
            const S = c.sys;
            Object.assign(state, Object.assign(Object.assign({}, v), { set: Object.assign(Object.assign({}, state.set), v.set), tags: Object.assign(Object.assign({}, state.tags), v.tags) }));
            if (S) {
                if (v.set)
                    S.set(v.set, ms !== null && ms !== void 0 ? ms : 900);
                if (v.open !== undefined && v.open !== S.opened)
                    S.open(v.open, ms !== null && ms !== void 0 ? ms : 700);
                if (v.xray !== undefined && v.xray !== S.xrayed)
                    S.xray(v.xray, ms !== null && ms !== void 0 ? ms : 700);
                if (v.air !== undefined) {
                    S.breeze(v.air);
                    S.airy = v.air;
                }
                if ('only' in v)
                    S.only(v.only);
            }
            if (v.apart !== undefined)
                rig.apart(v.apart, ms !== null && ms !== void 0 ? ms : 900);
            if (v.hide)
                rig.show(v.hide, false);
            if (v.show)
                rig.show(v.show, true);
            if (v.read !== undefined)
                readouts(v.read);
            if ('mark' in v)
                rig.mark('want', v.mark || []);
            if (v.tags)
                for (const k in v.tags) {
                    (_a = tags[k]) === null || _a === void 0 ? void 0 : _a.remove();
                    delete tags[k];
                    const w = v.tags[k];
                    if (w)
                        tags[k] = Array.isArray(w) ? rig.tag(k, w[0], { side: true }) : rig.tag(k, w, { clear: true });
                }
            paintTools();
        }
        const sum = i => stands(L, i);
        let shown = [];
        function readouts(keys) { var _a; shown = list(keys); reads.hidden = !shown.length; reads.dataset.n = shown.length; reads.textContent = ''; for (const k of shown) {
            const r = ((_a = L.reads) === null || _a === void 0 ? void 0 : _a[k]) || READ[k];
            if (!r)
                continue;
            const d = h('div');
            d.dataset.k = k;
            d.append(h('dt', '', T(r[0])), h('dd', '', '<b></b> <small></small>'));
            reads.append(d);
        } fill(); if (!drawing && !seat())
            layout(true); }
        const reading = reader(c, L);
        let blind = new Set;
        function secrets(s) {
            const out = new Set(list(s.blank)), q = s.ask;
            if (!q)
                return out;
            const all = text(q.a, c).map(nums), given = nums(text(q.q, c) + ' ' + text(s.say, c)), own = all[q.c].filter(n => !given.includes(n) && !all.some((l, i) => i !== q.c && l.includes(n)));
            if (own.length)
                for (const k of shown) {
                    const t = reading(k);
                    if (t && own.includes(nums(t.text)[0]))
                        out.add(k);
                }
            return out;
        }
        function fill(n) {
            var _a, _b;
            if (n === void 0) { n = ((_a = c.sys) === null || _a === void 0 ? void 0 : _a.shown) || ((_b = c.sys) === null || _b === void 0 ? void 0 : _b.now); }
            for (const d of reads.children) {
                const k = d.dataset.k, t = reading(k, n), dark = blind.has(k), b = d.querySelector('b'), e = dark ? {} : edge(t, c);
                let u = dark ? '' : T(t.unit), say = dark ? '?' : t.text || '–';
                const own = !u && /^([−-]?[\d.,]+) (\D+)$/.exec(say);
                if (own)
                    [, say, u] = own;
                if (b.textContent !== say) {
                    b.textContent = say;
                    b.className = dark ? 'wait' : '';
                    b.title = dark ? T('You will see this after your answer.') : '';
                }
                if (b.nextElementSibling.textContent !== u) {
                    b.nextElementSibling.textContent = u;
                    b.nextElementSibling.className = u.length > 5 ? 'own' : '';
                }
                d.toggleAttribute('data-words', say.length > 14 && !/\d/.test(say));
                const cls = e.cls || '';
                if (d.className !== cls)
                    d.className = cls;
                if (d.dataset.edge !== (e.color || '')) {
                    d.dataset.edge = e.color || '';
                    e.color ? d.style.setProperty('--edge', e.color) : d.style.removeProperty('--edge');
                }
            }
        }
        c.refresh = () => fill();
        let filled = 0;
        rig.on('frame', () => { const now = performance.now(); if (shown.length && now - filled > 240) {
            filled = now;
            fill();
        } });
        const keys = {};
        let more = null, dots = null;
        function tool(k, icon, label, f, on, into = tools) {
            label = T(label);
            let b = keys[k];
            if (!b) {
                b = keys[k] = btn('tool-' + k, '', () => b.run());
                into.append(b);
            }
            b.run = f;
            const now = icon + label;
            if (b.dataset.now !== now) {
                b.dataset.now = now;
                b.innerHTML = svg(icon) + `<span>${label}</span>`;
                b.title = label;
            }
            if (on !== undefined)
                b.setAttribute('aria-pressed', !!on);
        }
        const fold = open => { more.classList.toggle('open', open); dots.setAttribute('aria-expanded', open); };
        function paintTools() {
            const S = c.sys, full = document.fullscreenElement === host;
            if (S) {
                tool('see', 'see', 'See inside', () => { const v = !S.xrayed; S.open(v); S.xray(v); paintTools(); }, S.xrayed);
                tool('air', 'air', 'Show air', () => { S.breeze(!S.airy); S.airy = !S.airy; paintTools(); }, S.airy);
            }
            if (!more) {
                more = h('div', 'play-more');
                more.id = 'tools-' + (++knobs);
                dots = btn('dots', svg('dots') + `<span>${T('More')}</span>`, () => fold(!more.classList.contains('open')));
                dots.title = T('More');
                dots.setAttribute('aria-controls', more.id);
                dots.setAttribute('aria-expanded', 'false');
                tools.append(dots, more);
            }
            const put = (k, icon, label, f, on) => tool(k, icon, label, f, on, more);
            put('pause', rig.paused ? 'go' : 'pause', rig.paused ? 'Play motion' : 'Pause motion', () => { const d = store.get(KEY); d.still = rig.pause(); store.put(KEY, d); paintTools(); fold(false); });
            put('in', 'in', 'Zoom in', () => rig.zoom(.8));
            put('out', 'out', 'Zoom out', () => rig.zoom(1.25));
            put('home', 'home', 'Reset view', () => { rig.fly(rig.home, 700); fold(false); });
            if (host.requestFullscreen)
                put('full', 'full', full ? 'Exit full screen' : 'Full screen', () => { fold(false); full ? document.exitFullscreen() : host.requestFullscreen().catch(() => { }); });
            put('auto', 'next', 'Auto next', () => setAuto(!auto), auto);
            keys.auto.classList.add('auto');
        }
        function setAuto(v) { var _a; auto = v; const d = store.get(KEY); d.auto = auto; store.put(KEY, d); (_a = foot.querySelector('.auto:not(.again)')) === null || _a === void 0 ? void 0 : _a.setAttribute('aria-pressed', auto); paintTools(); if (!auto)
            hold(); }
        hear(document, 'pointerdown', e => { if ((more === null || more === void 0 ? void 0 : more.classList.contains('open')) && !tools.contains(e.target))
            fold(false); }, true);
        hear(document, 'keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || !(more === null || more === void 0 ? void 0 : more.classList.contains('open')))
            return; e.preventDefault(); fold(false); dots.focus(); });
        hear(document, 'fullscreenchange', paintTools);
        const wide = matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px)');
        let edges = { left: 0, right: 0, top: 0, bottom: 0 };
        const pad = (p, hold) => { edges = p; rig.pad(p, hold); };
        function layout(hold) {
            var _a;
            const d = deep === null || deep === void 0 ? void 0 : deep.pad();
            if (wide.matches) {
                const low = innerHeight <= 500;
                pad({ roof: 0, left: (_a = d === null || d === void 0 ? void 0 : d.left) !== null && _a !== void 0 ? _a : (parseFloat(getComputedStyle(host).getPropertyValue('--card')) || card.offsetWidth) + 36, right: low ? 56 : 68, top: low ? 8 : 44, bottom: Math.max(reads.hidden ? 10 : reads.offsetHeight + 22, spoke ? 62 : 0) }, hold);
                return;
            }
            let seen = pic;
            if (d && d.under > 150) {
                const room = d.under - pane.offsetTop, low = reads.hidden ? 0 : reads.offsetHeight, both = room - low >= 190;
                host.classList.toggle('few', !both);
                seen = Math.round(Rig.clamp(room - (both ? low : 0), 120, full));
            }
            else if (!d)
                host.classList.remove('few');
            if (pic && host.style.getPropertyValue('--pic') !== seen + 'px')
                host.style.setProperty('--pic', seen + 'px');
            pad({ roof: 0, left: 0, right: 0, top: 6, bottom: full - seen + (spoke ? 44 : 4) }, hold);
        }
        let full = 0, pic = 0, drawing = false, home = false, spoke = false;
        function seat() {
            if (wide.matches) {
                if (full) {
                    full = pic = 0;
                    host.style.removeProperty('--pic');
                    host.style.removeProperty('--full');
                    rig.measure();
                }
                return false;
            }
            const H = document.documentElement.clientHeight, told = host.classList.contains('told'), tall = Math.round(Rig.clamp(H * .56, 250, 620)), least = Math.round(Rig.clamp(H * .41, 210, 360));
            if (tall !== full) {
                full = tall;
                host.style.setProperty('--full', full + 'px');
                rig.measure();
            }
            const strips = stage.offsetHeight - pane.offsetHeight, above = home ? parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 : Math.max(0, Math.min(H * .35, host.getBoundingClientRect().top)), end = told && (body.querySelector('.dig-row') || body.querySelector('.why')), left = feet => Math.round(H - above - strips - Math.max(0, card.offsetTop - stage.offsetHeight) - (end || body).getBoundingClientRect().bottom + card.getBoundingClientRect().top - (end ? 14 : 0) - (feet || !low ? foot.offsetHeight : 0)), low = H < 620;
            card.classList.remove('tight', 'bare', 'lean', 'fine');
            card.classList.add('gauge');
            let v = left(true);
            if (end && v < H * .4) {
                card.classList.add('tight');
                v = left(true);
                if (v < H * .36 && !review) {
                    card.classList.add('bare');
                    v = left(true);
                }
            }
            if (!told && (v < H * .4 || body.querySelector('.range')))
                v = left();
            card.classList.remove('gauge');
            host.classList.toggle('crowd', !told && !low && v < least);
            v = Rig.clamp(v, least, full);
            if (v > pic && v - pic < 26 && pic && (told || !body.querySelector('.range')))
                v = pic;
            if (v !== pic) {
                pic = v;
                host.style.setProperty('--pic', v + 'px');
            }
            layout(true);
            return true;
        }
        const by = y => { if (Math.abs(y) > 2)
            scrollBy({ top: y, behavior: rig.calm ? 'auto' : 'smooth' }); };
        function soonAt() { const up = Math.max(0, host.getBoundingClientRect().top); return { up, move: pic - pane.offsetHeight - up, lid: stage.offsetHeight - pane.offsetHeight + pic }; }
        function seeCard() { if (wide.matches)
            return; const { up, move, lid } = soonAt(); by(up + Math.min(0, card.getBoundingClientRect().top + move - lid)); }
        const backUp = () => { if (!wide.matches)
            return; const r = host.getBoundingClientRect(), under = r.bottom - innerHeight, bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; if (r.top < -4 || under > 4 && r.top - under >= bar - 4)
            host.scrollIntoView({ block: host.offsetHeight < innerHeight - 4 ? 'end' : 'start', behavior: rig.calm ? 'auto' : 'smooth' }); };
        function reveal(first, last = first) {
            if (!(first === null || first === void 0 ? void 0 : first.isConnected) || (deep === null || deep === void 0 ? void 0 : deep.page))
                return;
            if (wide.matches)
                return inCard(first, last);
            const { up, move, lid } = soonAt(), H = document.documentElement.clientHeight, knob = body.querySelector('.range'), floor = H - ((H < 620 || host.classList.contains('crowd')) && !host.classList.contains('told') ? 0 : foot.offsetHeight) - (!host.classList.contains('told') && knob && !knob.contains(first) ? knob.offsetHeight : 0);
            const end = last.getBoundingClientRect().bottom + move + 10 - floor, room = first.getBoundingClientRect().top + move - 8 - lid;
            by(up + (end > 0 || room < 0 ? Math.min(Math.max(0, end), room) : 0));
            home = true;
        }
        function inCard(first, last) {
            const box = [body, card].find(e => e.scrollHeight - e.clientHeight > 2 && /auto|scroll/.test(getComputedStyle(e).overflowY));
            if (!box)
                return;
            const r = box.getBoundingClientRect(), knob = body.querySelector('.range'), floor = r.bottom - (knob && !knob.contains(first) && getComputedStyle(knob).position === 'sticky' ? knob.offsetHeight : 0);
            const end = last.getBoundingClientRect().bottom + 8 - floor, room = first.getBoundingClientRect().top - 6 - r.top;
            if (end > 0 || room < 0)
                box.scrollBy({ top: Math.min(Math.max(0, end), room), behavior: rig.calm ? 'auto' : 'smooth' });
        }
        hear(wide, 'change', () => { if (!fit())
            layout(true); const s = L.stops[at]; if (s && !free() && !c.busy && !(deep === null || deep === void 0 ? void 0 : deep.away))
            Promise.resolve(rig.fly(frame(s.view || L.view), 500)).then(() => { var _a; return (_a = task === null || task === void 0 ? void 0 : task.ring) === null || _a === void 0 ? void 0 : _a.call(task); }); const w = body.querySelector('.why'); if (w)
            reveal(w); });
        let last = '';
        const ro = new ResizeObserver(() => { var _a; const now = host.clientWidth + ' ' + (wide.matches ? host.clientHeight : document.documentElement.clientHeight); if (now === last)
            return; last = now; named(); if (!fit())
            layout(true); (_a = task === null || task === void 0 ? void 0 : task.ring) === null || _a === void 0 ? void 0 : _a.call(task); });
        ro.observe(host);
        tidy.push(() => ro.disconnect());
        const head = h('div', 'play-head'), body = h('div', 'play-body'), foot = h('div', 'play-foot');
        card.append(head, body, foot);
        let titleEl;
        function paintBar() { bar.textContent = ''; place.hidden = at < 0; place.firstChild.textContent = T(`Step ${at + 1} of ${many}`); place.setAttribute('aria-label', T('All steps')); L.stops.forEach((s, i) => { const li = h('li'), b = btn(mark(i), `<span>${i + 1}</span>`, () => jump(i)); b.setAttribute('aria-label', T(`Step ${i + 1} of ${L.stops.length}`) + ': ' + T(s.title) + (score[i] === null ? '' : ', ' + T('finished'))); if (i === at)
            b.setAttribute('aria-current', 'step'); li.append(b); bar.append(li); }); }
        const mark = i => score[i] === true ? 'first' : score[i] === false ? 'later' : '';
        function jump(i, part, n) {
            steps.shut();
            const show = part && (() => part === 'deeper' ? deep.open(i) : deep.more(i, n)), here = i === at && !ended;
            if (here && show)
                return show();
            if (here && (deep === null || deep === void 0 ? void 0 : deep.away))
                return deep.shut();
            go(i, show, { fast: show ? 1 : 700 });
        }
        const steps = (() => {
            let one = -1, off = -1, over = -1, wait = 0;
            const row = i => {
                const x = extra(i), s = L.stops[i], parts = h('div', 'step-parts'), g = h('div', 'step-row' + (i === at ? ' now' : '')), b = btn('step-go ' + mark(i), `<i>${i + 1}</i><span>${T(s.title)}</span>`, () => jump(i));
                if (i === at)
                    b.setAttribute('aria-current', 'step');
                if (score[i] !== null)
                    b.setAttribute('aria-label', `${i + 1}. ${T(s.title)}, ${T('finished')}`);
                g.append(b);
                if (deep && (x === null || x === void 0 ? void 0 : x.deep))
                    parts.append(btn('step-part', '<span>' + T('Go deeper') + '</span>', () => jump(i, 'deeper')));
                if (deep)
                    ((x === null || x === void 0 ? void 0 : x.more) || []).forEach((m, n) => parts.append(btn('step-part' + (dug.has(idOf(i) + '/more-' + (n + 1)) ? ' had' : ''), '<span>' + T(n ? 'Another question' : 'One more question') + '</span>', () => jump(i, 'more', n))));
                if (parts.children.length)
                    g.append(parts);
                return g;
            };
            const self = { open: false,
                put(rows, whole) { clearTimeout(wait); touched = true; hold(); menu.textContent = ''; menu.classList.toggle('whole', whole); menu.append(...rows); menu.hidden = false; self.open = whole; place.setAttribute('aria-expanded', whole); },
                all() { if (!wide.matches && (deep === null || deep === void 0 ? void 0 : deep.page))
                    deep.shut(); one = -1; menu.style.left = ''; self.put(L.stops.map((s, i) => row(i)), true); const b = menu.querySelector('[aria-current]') || menu.querySelector('button'); b.focus({ preventScroll: true }); menu.scrollTop = b.parentElement.offsetTop - 60; },
                peek(i, li) { over = i; if (self.open)
                    return; clearTimeout(wait); if (off !== i)
                    off = -1; if (one === i || off === i)
                    return; wait = setTimeout(() => { one = i; self.put([row(i)], false); const w = top.clientWidth; menu.style.left = Math.max(0, Math.min(li.offsetLeft - 8, w - menu.offsetWidth)) + 'px'; }, one < 0 ? 140 : 40); },
                away() { off = over = -1; if (self.open)
                    return; clearTimeout(wait); wait = setTimeout(() => self.shut(), 260); },
                shut(back) { clearTimeout(wait); off = over; one = -1; if (menu.hidden)
                    return; const had = menu.contains(document.activeElement); menu.hidden = true; self.open = false; place.setAttribute('aria-expanded', 'false'); if (back || had)
                    place.focus({ preventScroll: true }); } };
            bar.addEventListener('pointerover', e => { const li = e.target.closest('li'); if (li && e.pointerType === 'mouse')
                self.peek([...bar.children].indexOf(li), li); });
            for (const e of [bar, menu]) {
                e.addEventListener('pointerleave', v => v.pointerType === 'mouse' && self.away());
            }
            menu.addEventListener('pointerenter', () => clearTimeout(wait));
            hear(document, 'pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !place.contains(e.target) && !bar.contains(e.target))
                self.shut(); }, true);
            hear(document, 'keydown', e => { if (e.key !== 'Escape' || e.defaultPrevented || menu.hidden)
                return; e.preventDefault(); self.shut(self.open); });
            menu.addEventListener('focusout', e => { if (self.open && e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== place)
                self.shut(); });
            return self;
        })();
        const words = t => t.replace(/<[^>]+>/g, ' ').split(/\s+/).length;
        let touched = false, review = false, watch = null;
        function hold() { var _a; clearTimeout(timer); timer = null; watch === null || watch === void 0 ? void 0 : watch.disconnect(); watch = null; (_a = foot.querySelector('.onward')) === null || _a === void 0 ? void 0 : _a.classList.remove('count'); }
        let feet = {};
        function footer(ready, ms) {
            hold();
            const to = ahead();
            let { back, mid, skip, n } = feet;
            if ((n === null || n === void 0 ? void 0 : n.parentElement) !== foot || feet.review !== review) {
                foot.textContent = '';
                back = btn('back', svg('back') + `<span>${T('Back')}</span>`, () => go(at - 1));
                skip = btn('passby', '', e => { if (e.detail)
                    hot = { t: performance.now(), x: e.clientX, y: e.clientY }; go(ahead(), null, { fast: 800 }); });
                n = btn('onward', '', () => { hold(); go(ahead()); });
                fresh();
                if (review)
                    mid = btn('auto again', T('Try it again'), () => go(at, undefined, { ask: true }));
                else {
                    mid = btn('auto', T('Auto next'), () => setAuto(!auto));
                    mid.title = T('Move on by itself after each answer');
                    mid.setAttribute('aria-label', mid.title);
                }
                foot.append(back, mid, skip, n);
                feet = { back, mid, skip, n, review };
            }
            const say = to > at + 1 && to < many && linked ? T('Go to step {n}', { n: to + 1 }) : T(to >= many ? 'Finish' : 'Continue');
            if (n.textContent !== say)
                n.textContent = say;
            const by = T(to >= many ? 'Finish' : 'Next step');
            if (skip.textContent !== by)
                skip.textContent = by;
            if (!review)
                mid.setAttribute('aria-pressed', auto);
            back.disabled = at <= 0;
            if (n.disabled === !!ready)
                fresh();
            n.disabled = !ready;
            host.classList.toggle('told', !!ready);
            if (ready && ms && auto && !touched)
                count(n, ms);
            return n;
        }
        function count(n, ms) {
            const last = body.querySelector('.dig-row') || body.querySelector('.why'), start = () => { hold(); n.style.setProperty('--wait', ms + 'ms'); requestAnimationFrame(() => timer && n.classList.add('count')); timer = setTimeout(() => { timer = null; go(ahead()); }, ms); };
            if (!last || typeof IntersectionObserver !== 'function')
                return start();
            watch = new IntersectionObserver(l => { if (l[l.length - 1].isIntersecting)
                start(); }, { threshold: .6, rootMargin: wide.matches ? '0px' : `${-Math.round(stage.offsetHeight - pane.offsetHeight + pic)}px 0px ${-foot.offsetHeight}px 0px` });
            watch.observe(last);
        }
        function fit() { var _a, _b; (_b = (_a = window.T) === null || _a === void 0 ? void 0 : _a.whole) === null || _b === void 0 ? void 0 : _b.call(_a, card); card.classList.remove('aside'); if (seat())
            return true; const over = () => body.scrollHeight - body.clientHeight > 2; card.classList.remove('tight', 'bare', 'lean', 'fine'); if (innerWidth >= 900 && body.querySelector('.realWarn') && over())
            card.classList.add('aside'); for (const k of ['tight', 'lean', 'fine'])
            if (body.querySelector('.dig') && over())
                card.classList.add(k); return false; }
        for (const e of ['pointerdown', 'wheel', 'keydown'])
            hear(host, e, ev => { var _a, _b; if (e !== 'wheel' || ev.target !== rig.canvas)
                learned(); if ((_b = (_a = ev.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '.onward'))
                return; touched = true; if (timer || watch)
                hold(); }, { passive: true });
        hear(host, 'focusin', ev => { var _a, _b; if ((_b = (_a = ev.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '.dig')) {
            touched = true;
            hold();
        } });
        const TOLD = 'hangar-five-hint';
        let old = setTimeout(learned, 9000);
        function learned() { clearTimeout(old); hint.classList.add('gone'); try {
            sessionStorage.setItem(TOLD, 1);
        }
        catch (_a) { } }
        tidy.push(() => clearTimeout(old));
        try {
            if (sessionStorage.getItem(TOLD))
                learned();
        }
        catch (_k) { }
        let slid = false;
        hear(rig.canvas, 'wheel', () => { if (slid)
            return; slid = true; clearTimeout(old); hint.textContent = T('Right-drag to slide the picture.'); hint.classList.remove('gone'); old = setTimeout(() => hint.classList.add('gone'), 5000); }, { passive: true });
        let hot = null;
        for (const [k, v] of [['keydown', true], ['pointerdown', false]])
            hear(document, k, () => host.classList.toggle('keys', v), { capture: true, passive: true });
        const same = e => !!hot && performance.now() - hot.t < 2500 && Math.hypot(e.clientX - hot.x, e.clientY - hot.y) < (e.pointerType === 'touch' ? 20 : 7), eat = e => { e.preventDefault(); e.stopPropagation(); };
        for (const k of ['pointerdown', 'mousedown', 'pointerup', 'mouseup'])
            hear(host, k, e => { var _a, _b; if (same(e) && !((_b = (_a = e.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '.passby')))
                eat(e); }, { capture: true });
        hear(host, 'click', e => { if (!e.detail || !same(e))
            return; eat(e); const t = performance.now(); if (t - hot.t < 180 || ended)
            return; hot.t = t; go(ahead(), null, { fast: 800 }); }, { capture: true });
        hear(host, 'pointermove', e => { if (e.pointerType === 'mouse' && hot && !same(e))
            hot = null; }, { passive: true });
        let tap = null, new0 = 0;
        const fresh = () => { new0 = performance.now(); };
        card.addEventListener('click', e => { if (!e.detail)
            return; const t = performance.now(); if (tap && t - tap.t < 600 && new0 >= tap.t && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 44) {
            e.preventDefault();
            e.stopPropagation();
            return;
        } tap = { t, x: e.clientX, y: e.clientY }; }, true);
        hear(host, 'pointerdown', e => { if (!card.contains(e.target))
            tap = null; }, true);
        const shows = (v, b) => { const l = []; if (b.isVector3)
            l.push(b);
        else
            for (let i = 0; i < 8; i++)
                l.push([i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z]); const p = rig.sees(v, l); if (p.includes(null))
            return null; const x = p.map(q => q[0]), y = p.map(q => q[1]), r = b.isVector3 ? 20 : 0; return [Math.min(...x) - r, Math.min(...y) - r, Math.max(...x) + r, Math.max(...y) + r]; };
        const long = r => Math.max(r[2] - r[0], r[3] - r[1]);
        function frame(v) {
            var _a, _b;
            const n = !review && ((_a = task === null || task === void 0 ? void 0 : task.needs) === null || _a === void 0 ? void 0 : _a.call(task));
            v = view(v);
            if (!((_b = ((n === null || n === void 0 ? void 0 : n.any) || (n === null || n === void 0 ? void 0 : n.all))) === null || _b === void 0 ? void 0 : _b.length))
                return v;
            const e = Object.assign(Object.assign({}, rig.solve(v)), { exact: true }), [W, H] = rig.size(), F = [edges.left + 6, edges.top + 6, W - edges.right - 6, H - edges.bottom - 6], A = [F[2] - F[0], F[3] - F[1]], near = e.dist / (n.zoom || 1.5), far = e.dist * (n.far || 1.7), see = n.see || (wide.matches ? 30 : 26), yaw = e.yaw * Math.PI / 180, p = e.pitch * Math.PI / 180, mid = (l, i) => (Math.min(...l.map(r => r[i])) + Math.max(...l.map(r => r[i + 2]))) / 2, start = e.dist;
            if (Math.min(...A) < 60)
                return v;
            let all = n.all, was = null;
            if (n.any) {
                const best = n.any.map(b => { const r = shows(e, b); return r ? Math.min(Math.min(r[2], F[2]) - Math.max(r[0], F[0]), Math.min(r[3], F[3]) - Math.max(r[1], F[1])) : -1e9; });
                all = [n.any[best.indexOf(Math.max(...best))]];
            }
            for (let k = 0; k < 12; k++) {
                const l = all.map(b => shows(e, b));
                if (l.includes(null)) {
                    if (e.dist >= far)
                        return k > 1 ? e : v;
                    e.dist = Math.min(far, e.dist * 1.25);
                    continue;
                }
                if (!was)
                    was = [0, 1].map(i => Rig.clamp(mid(l, i), F[i], F[i + 2]));
                const lo = [-1e9, -1e9], hi = [1e9, 1e9];
                for (const r of l)
                    for (const i of [0, 1]) {
                        const q = Math.min(r[i + 2] - r[i], 90);
                        lo[i] = Math.max(lo[i], F[i] + q - r[i + 2]);
                        hi[i] = Math.min(hi[i], F[i + 2] - q - r[i]);
                    }
                const fits = Math.min(...[0, 1].map(i => { const need = lo[i] - hi[i] + A[i]; return need > 0 ? A[i] / need : 9; }));
                let grow = 1;
                for (let i = 0; i < l.length; i++) {
                    if (!all[i].isVector3)
                        grow = Math.max(grow, see / long(l[i]));
                    else
                        for (let j = n.from || 0; j < i; j++)
                            if (all[j].isVector3)
                                grow = Math.max(grow, 34 / Math.max(4, Math.hypot(l[i][0] - l[j][0], l[i][1] - l[j][1])));
                }
                const to = Rig.clamp(e.dist / Math.min(grow, fits * .98), near, far);
                if (k < 8 && Math.abs(to / e.dist - 1) > .03) {
                    e.dist = to;
                    continue;
                }
                const [dx, dy] = [0, 1].map(i => lo[i] > hi[i] ? (lo[i] + hi[i]) / 2 : Rig.clamp(e.dist < start * .97 ? was[i] - mid(l, i) : 0, lo[i], hi[i]));
                if (Math.hypot(dx, dy) < 1.5)
                    return k ? e : v;
                const u = 2 * e.dist * Math.tan(rig.cam.fov * Math.PI / 360) / H;
                e.x += (-dx * Math.cos(yaw) - dy * Math.sin(yaw) * Math.sin(p)) * u;
                e.z += (dx * Math.sin(yaw) - dy * Math.cos(yaw) * Math.sin(p)) * u;
                e.y += dy * Math.cos(p) * u;
            }
            return e;
        }
        let ended = false, playing = null, quietly = false;
        let calls = 0, leaving = false, before = null, due = null;
        const packed = () => { const l = new Set; rig.world.traverse(o => { if (!o.visible)
            l.add(o); }); return l; };
        let away = null;
        async function go(i, then, how = {}) {
            var _a, _b, _c;
            if (i < 0)
                return;
            held = null;
            const call = ++calls;
            hold();
            if (c.busy && !(deep === null || deep === void 0 ? void 0 : deep.away) && !quietly) {
                const at = rig.view();
                leaving = true;
                setSwift(true);
                await Promise.race([playing, nap(700)]);
                setSwift(false);
                leaving = false;
                if (call !== calls)
                    return;
                rig.jump(at);
            }
            const had = card.contains(document.activeElement) || bar.contains(document.activeElement), prev = at, cut = (deep === null || deep === void 0 ? void 0 : deep.leave()) || c.busy || !free();
            c.busy = quietly = false;
            setSwift(false);
            linked = !!how.link;
            if (i >= many)
                return finish();
            told = () => { };
            const onward = i === at + 1 && at >= 0 && !linked;
            if (done && !over && !onward && i > 0 && !(rec === null || rec === void 0 ? void 0 : rec.data.items.length))
                again();
            if (over && !drill)
                begin(true);
            if (drill)
                hunt = missed('all').includes(i);
            const id = ++run, s = L.stops[i], here = rig.view();
            review = !how.ask && score[i] !== null && !(drill && missed('left').includes(i));
            ended = false;
            at = i;
            if (window.T)
                window.T.at = `${L.slug}: ${s.title}`;
            undo();
            rig.stop();
            c.tell('');
            rig.mark('good', []);
            rig.mark('bad', []);
            rig.mark('want', []);
            Object.assign(c, guard(id));
            for (const t of c._t || [])
                t.remove();
            c._t = [];
            if (review)
                setSwift(true);
            drawing = true;
            spoke = false;
            before = null;
            blind.clear();
            state.tags = {};
            away = packed();
            host.classList.remove('told');
            const next = onward && !cut && !review ? Object.assign({ only: null }, s.scene) : Object.assign({ open: false, xray: false, air: false, read: [], only: null }, sum(i));
            if (due)
                next.set = Object.assign(Object.assign({}, due), next.set);
            due = null;
            for (const k in tags)
                if (!((_a = next.tags) === null || _a === void 0 ? void 0 : _a[k])) {
                    tags[k].remove();
                    delete tags[k];
                }
            apply(next, onward && !cut && !review ? undefined : 500);
            if (!linked) {
                keep();
                if (!put && asked(location.hash))
                    write('');
            }
            shout('step', { step: i, id: idOf(i) });
            const begun = (_b = s.start) === null || _b === void 0 ? void 0 : _b.call(s, c);
            quiet(begun);
            fill();
            (_c = begun === null || begun === void 0 ? void 0 : begun.then) === null || _c === void 0 ? void 0 : _c.call(begun, () => { if (id === run)
                fill(); }, () => { });
            paintBar();
            task = make(s);
            topic(`Step ${i + 1} of ${many}`, s.title);
            card.classList.remove('tight', 'bare', 'lean', 'fine');
            body.classList.remove('goes');
            body.textContent = '';
            if (!i && kind === 'lesson')
                body.append(h('p', 'realWarn', T(document.body.dataset.warn || WARN)));
            body.append(h('div', 'say', text(s.say, c)));
            if (task) {
                body.append(task.el);
                task.el.hidden = review;
            }
            else
                body.append(...list(deep === null || deep === void 0 ? void 0 : deep.after(i)));
            teach();
            if (task && !review) {
                blind = secrets(s);
                fill();
            }
            fresh();
            footer(!task || review);
            if (had || onward || linked)
                titleEl.focus({ preventScroll: true });
            card.scrollTop = 0;
            body.scrollTop = 0;
            const top = (!wide.matches || innerHeight <= 500) && prev >= 0;
            if (top)
                home = true;
            drawing = false;
            if (!fit())
                layout();
            if (top)
                host.scrollIntoView({ block: 'start', behavior: rig.calm ? 'auto' : 'smooth' });
            else if (prev >= 0)
                backUp();
            quiet((async () => { var _a, _b, _c; await c.fly(frame(s.view || L.view), (_a = how.fast) !== null && _a !== void 0 ? _a : (onward && !cut ? undefined : 800)); (_b = s.arrive) === null || _b === void 0 ? void 0 : _b.call(s, c); fill(); if (held)
                held.there = true;
            else
                (_c = task === null || task === void 0 ? void 0 : task.arrive) === null || _c === void 0 ? void 0 : _c.call(task); if (review && !await recall(id, here))
                return go(i, then, Object.assign(Object.assign({}, how), { ask: true })); then === null || then === void 0 ? void 0 : then(); if (!task && s.play && !(deep === null || deep === void 0 ? void 0 : deep.away))
                act(s, id); })());
        }
        const learnFace = on => { card.classList.toggle('learning', on); host.classList.toggle('learning', on); };
        let held = null;
        const taught = new Set(), teaches = !rush || /[?&]learn\b/.test(location.search);
        function teach() {
            var _a;
            learnFace(false);
            const t = task && !review && teaches && ((_a = extra(at)) === null || _a === void 0 ? void 0 : _a.first);
            if (!t)
                return;
            const box = h('div', 'learnFirst', `<p class="cue">${T('Learn this first')}</p>${T(t)}`), got = btn('got', T('Got it. Ask me'), () => { askNow(); const q = body.querySelector('.say'); q.tabIndex = -1; q.focus({ preventScroll: true }); seeCard(); });
            box.append(got);
            body.querySelector('.say').before(box);
            const back = btn('reread', T('Read it again'), () => { if ((task === null || task === void 0 ? void 0 : task.solved) || c.busy)
                return; held = { again: true }; learnFace(true); body.scrollTop = card.scrollTop = 0; fit(); goesOn(); got.focus({ preventScroll: true }); seeCard(); });
            head.querySelector('.where').after(back);
            if (taught.has(at))
                return;
            held = {};
            learnFace(true);
        }
        function askNow() { var _a; if (!held)
            return; const { there, again } = held; held = null; taught.add(at); learnFace(false); fresh(); body.scrollTop = card.scrollTop = 0; if (there && !again)
            (_a = task === null || task === void 0 ? void 0 : task.arrive) === null || _a === void 0 ? void 0 : _a.call(task); fit(); goesOn(); }
        function act(s, id, after) { const ends = {}; c.busy = true; playing = quiet((async () => { var _a; try {
            if (s.play)
                await s.play(only(id, ends));
        }
        catch (e) {
            if (e === STOP || id !== run)
                throw e;
            console.error(e);
        } due = ((_a = ends.back) === null || _a === void 0 ? void 0 : _a.call(ends)) || due; c.busy = false; fill(); if (!leaving)
            after === null || after === void 0 ? void 0 : after(); })()); }
        async function recall(id, here) {
            let ok = false;
            quietly = true;
            await Promise.race([quiet((async () => { await task.recall(); ok = task.solved; await playing; })()), nap(900)]);
            if (id !== run)
                throw STOP;
            quietly = false;
            setSwift(false);
            if (!ok || c.busy)
                return false;
            const end = rig.view();
            rig.jump(here);
            rig.fly(end);
            return true;
        }
        async function settle() {
            if (!c.busy)
                return true;
            const id = run, here = rig.view();
            setSwift(true);
            await Promise.race([playing, nap(700)]);
            if (id !== run)
                return false;
            setSwift(false);
            const end = rig.view();
            rig.jump(here);
            rig.fly(end);
            return !c.busy;
        }
        function topic(where, title) { head.innerHTML = `<p class="where">${T(where)}</p>`; titleEl = h('h2', '', T(title)); titleEl.tabIndex = -1; head.append(titleEl); return titleEl; }
        let undo = () => { }, told = () => { };
        const goOn = (box, ready = () => true) => { const born = performance.now(); box.setAttribute('aria-keyshortcuts', 'Enter'); box.addEventListener('keydown', e => { var _a; if (e.key !== 'Enter' || e.target !== box || e.repeat || !ready() || performance.now() - born < 700)
            return; e.preventDefault(); (_a = foot.querySelector('.onward:not(:disabled)')) === null || _a === void 0 ? void 0 : _a.click(); }); };
        function right(first) {
            const s = L.stops[at], id = run, again = quietly, had = card.contains(document.activeElement);
            task.solved = true;
            undo();
            undo = () => { };
            blind.clear();
            fill();
            if (!again) {
                touched = false;
                if (score[at] === null || drill && first)
                    score[at] = first;
                pend.delete(at);
                if (!over)
                    left().length ? keep() : seal();
                paintBar();
            }
            rig.mark('want', []);
            const box = h('div', 'why'), yes = `<p class="yes">${T((drill && !again ? first : score[at]) ? 'Right.' : 'That is it.')}</p>`, under = list(deep === null || deep === void 0 ? void 0 : deep.after(at)), why = () => text(s.why, c), plays = !!s.play && !again;
            box.tabIndex = -1;
            box.innerHTML = yes;
            task.el.replaceWith(box);
            let read = false;
            goOn(box, () => read && !c.busy);
            const show = () => { if (read)
                return; read = true; box.innerHTML = yes + why(); box.after(...under); c.tell(''); footer(true); fit(); }, look = always => { if (!again && (always || !touched) && id === run)
                reveal(box, body.querySelector('.dig-row') || box); };
            told = () => { if (id === run)
                show(); };
            if (!plays) {
                if (!(again && s.play))
                    show();
                if (!again) {
                    if (had)
                        box.focus({ preventScroll: true });
                    else
                        speak(yes + ' ' + why());
                    backUp();
                }
                look();
            }
            else {
                const w = h('div', 'watch', `<span>${T(L.watch || 'Watch the machine.')}</span>`);
                w.append(btn('', T('Show me why'), async () => { await settle(); if (id !== run)
                    return; told(); if (box.isConnected) {
                    box.focus({ preventScroll: true });
                    look(true);
                } }));
                box.append(w);
                footer(false);
                fit();
                if (had)
                    box.focus({ preventScroll: true });
                speak(yes);
                if (!wide.matches) {
                    home = true;
                    by(soonAt().up);
                    seeCard();
                }
                else
                    backUp();
            }
            act(s, id, () => { const was = read; told(); if (again)
                return; if (plays && !(deep === null || deep === void 0 ? void 0 : deep.away) && !was) {
                speak(why());
                if (had && document.activeElement === document.body)
                    box.focus({ preventScroll: true });
            } look(); if (!(deep === null || deep === void 0 ? void 0 : deep.on))
                footer(true, 1600 + words(why()) * 260); });
        }
        function make(s, id = idOf(at), done = right) {
            var _a, _b, _c, _d, _e, _f;
            const box = h('div', 'task'), note = h('p', 'note'), skill = (_a = extra(at)) === null || _a === void 0 ? void 0 : _a.skill;
            note.setAttribute('aria-live', 'polite');
            let miss = !drill && !over && id === idOf(at) && pend.has(at) ? 1 : 0, tries = miss;
            const own = id === idOf(at), press = (ok, pick) => quietly || answer(Object.assign(Object.assign(Object.assign({ id }, (s.skill || skill ? { skill: s.skill || skill } : {})), { ok: ok && !miss, tries: ++tries }), (pick >= 0 ? { pick } : {})));
            const wrong = (t, parts, pick) => { press(false, pick); miss++; if (own)
                halfway(); note.innerHTML = t; note.className = 'note no'; if (parts) {
                rig.mark('bad', parts);
                setTimeout(() => rig.mark('bad', []), 1300);
            } reveal(note); }, ok = pick => { press(true, pick); done(miss === 0); }, off = () => (task === null || task === void 0 ? void 0 : task.solved) || (deep === null || deep === void 0 ? void 0 : deep.away) || !!held;
            const lead = (k, t) => box.append(h('p', 'play-do ' + k, T(t))), isIt = n => T('That is the {part}.', { part: lower(nameOf(n)) });
            if (s.pick || s.order) {
                const p = s.pick || s.order, seq = !!s.order, want = list(p.want), got = [], walks = seq && /\.fly\(/.test(String(p.on || ''));
                lead('tap', p.ask);
                const names = p.list || [...new Set([...L.stops.flatMap(q => q.pick ? list(q.pick.want).slice(0, 1) : []), ...want])];
                const chips = seq ? h('ol', 'chips') : null;
                if (chips) {
                    want.forEach((_, i) => chips.append(h('li', '', `<span>${i + 1}</span>`)));
                    box.append(chips);
                }
                const tried = n => {
                    var _a, _b, _c;
                    if ((task === null || task === void 0 ? void 0 : task.solved) || !n)
                        return;
                    if (seq) {
                        const next = want[got.length];
                        if (got.includes(n))
                            return;
                        if (n !== next) {
                            wrong(T((_a = p.hints) === null || _a === void 0 ? void 0 : _a[n]) || isIt(n) + ' ' + T(p.hint || 'What comes next?'), [n]);
                            if (miss > 1)
                                rig.mark('want', [next]);
                            return;
                        }
                        got.push(n);
                        drop(n);
                        (_b = p.on) === null || _b === void 0 ? void 0 : _b.call(p, n, c);
                        chips.children[got.length - 1].innerHTML = nameOf(n);
                        chips.children[got.length - 1].className = 'ok';
                        note.textContent = '';
                        note.className = 'note';
                        rig.mark('want', []);
                        rig.mark('good', got);
                        if (got.length < want.length)
                            speak(`${nameOf(n)}, ${got.length} / ${want.length}`);
                        if (got.length === want.length) {
                            rig.mark('good', []);
                            ok();
                        }
                        return;
                    }
                    if (want.includes(n)) {
                        rig.mark('good', [n]);
                        setTimeout(() => rig.mark('good', []), 1500);
                        ok();
                    }
                    else {
                        wrong((T((_c = p.hints) === null || _c === void 0 ? void 0 : _c[n]) || isIt(n)) + ' ' + T(p.hint || ''), [n]);
                        if (miss > 1) {
                            rig.mark('want', want.slice(0, 1));
                            note.innerHTML += ' ' + T('It is outlined in yellow now.');
                        }
                    }
                };
                const d = h('details', 'names', `<summary>${T('Choose from a list instead')}</summary>`), g = h('div');
                for (const n of [...names].sort((a, b) => nameOf(a) < nameOf(b) ? -1 : 1))
                    g.append(btn('', nameOf(n), () => tried(n)));
                d.append(g);
                box.append(note, d);
                let live = false;
                const rings = {}, drop = n => { var _a; (_a = rings[n]) === null || _a === void 0 ? void 0 : _a.remove(); delete rings[n]; }, ring = () => { if (!live || (deep === null || deep === void 0 ? void 0 : deep.away))
                    return; const v = rig.view(true); for (const n of want.slice(got.length)) {
                    const b = rig.boxOf(n), r = b.isEmpty() ? null : shows(v, b), small = !!r && long(r) < 14;
                    if (small && !rings[n])
                        rings[n] = rig.tag(n, '', { cls: 'spot', bare: true });
                    else if (!small)
                        drop(n);
                } };
                return { kind: seq ? 'order' : 'pick', el: box, walks, tried, pass: ok, needs: () => ({ [seq ? 'all' : 'any']: (walks ? want.slice(got.length, got.length + 1) : want).map(n => rig.boxOf(n)).filter(b => !b.isEmpty()), see: 14, zoom: 1.25, far: seq && !walks ? 2.4 : 1.7 }), rings, drop, ring, wanted: () => seq ? want.slice(got.length, got.length + 1) : want,
                    arrive() { if (!seq || (deep === null || deep === void 0 ? void 0 : deep.away))
                        return; live = true; ring(); undo = () => { live = false; for (const n in rings)
                        drop(n); undo = () => { }; }; }, recall() { var _a; if (seq)
                        for (const n of want)
                            (_a = p.on) === null || _a === void 0 ? void 0 : _a.call(p, n, c); ok(); }, best: under => under.find(n => seq ? n === want[got.length] : want.includes(n)), other: n => seq && n !== want[got.length] && want.includes(n) && !got.includes(n) ? n : null };
            }
            if (s.ask) {
                const q = s.ask, said = text(q.why, c) || [];
                lead('ask', text(q.q, c));
                const g = h('div', 'answers');
                text(q.a, c).forEach((a, i) => { const b = btn('', a, () => { if (b.ariaDisabled === 'true')
                    return; if (i === q.c) {
                    b.classList.add('right');
                    ok(i);
                }
                else {
                    b.setAttribute('aria-disabled', 'true');
                    b.classList.add('wrong');
                    wrong(said[i] || T('Not that one. Look again.'), null, i);
                } }); g.append(b); });
                box.append(g, note);
                const pass = () => ok(q.c);
                return { kind: 'ask', el: box, pass, recall: pass };
            }
            if (s.slide || s.turn) {
                const q = s.slide || s.turn, min = (_b = q.min) !== null && _b !== void 0 ? _b : 0, max = (_c = q.max) !== null && _c !== void 0 ? _c : 1, start = (_d = (typeof q.from === 'function' ? q.from(c) : q.from)) !== null && _d !== void 0 ? _d : min;
                lead(s.turn ? 'turn' : 'slide', q.ask);
                const lab = h('label', 'range'), out = h('output'), r = h('input');
                r.type = 'range';
                r.min = min;
                r.max = max;
                r.step = q.step || (max - min) / 100;
                r.value = start;
                lab.htmlFor = r.id = 'knob-' + (++knobs);
                r.setAttribute('aria-label', T(q.label));
                out.setAttribute('aria-hidden', 'true');
                lab.append(h('span', '', T(q.label)), out, r);
                box.append(lab, note);
                let late = null, knob = null;
                const digits = (_e = q.digits) !== null && _e !== void 0 ? _e : (q.step < 1 || max <= 1 ? 2 : 0), show = v => { out.textContent = q.show ? T(q.show(v)) : `${num(+v, digits)}${q.unit ? ' ' + T(q.unit) : ''}`; r.setAttribute('aria-valuetext', out.textContent); r.style.setProperty('--p', (100 * (v - min) / ((max - min) || 1)).toFixed(1) + '%'); }, take = v => { var _a, _b; if (!before && ((_a = c.sys) === null || _a === void 0 ? void 0 : _a.state))
                    before = Object.assign({}, c.sys.state); show(v); if (q.key)
                    c.sys.set({ [q.key]: v }, 160); (_b = q.on) === null || _b === void 0 ? void 0 : _b.call(q, v, c); fill(); rig.shade(); }, good = v => { var _a; return q.goal(v, (_a = c.sys) === null || _a === void 0 ? void 0 : _a.now, c); };
                const moved = v => { var _a; v = +v; take(v); clearTimeout(late); if (task === null || task === void 0 ? void 0 : task.solved)
                    return; note.classList.add('old'); late = setTimeout(() => { if ((task === null || task === void 0 ? void 0 : task.el) !== box || task.solved)
                    return; const g = good(v); if (g === true) {
                    ends[at] = v;
                    ok();
                }
                else {
                    note.className = 'note';
                    note.innerHTML = typeof g === 'string' ? T(g) : '';
                    if (g)
                        reveal(note);
                } }, rush && rig.calm ? 40 : (_a = q.settle) !== null && _a !== void 0 ? _a : 420); };
                r.oninput = () => { knob === null || knob === void 0 ? void 0 : knob.set(+r.value, true); moved(r.value); };
                show(start);
                const aim = () => {
                    const hit = v => { if (v === undefined || v === null)
                        return false; r.value = v; knob === null || knob === void 0 ? void 0 : knob.set(+r.value, true); take(+r.value); return good(+r.value) === true; }, t0 = performance.now();
                    if (hit(ends[at]) || hit(typeof q.best === 'function' ? q.best(c) : q.best) || hit(max) || hit(min))
                        return true;
                    for (let n = 2; (max - min) / n >= +r.step / 2; n *= 2)
                        for (let k = 1; k < n; k += 2) {
                            if (hit(min + (max - min) * k / n))
                                return true;
                            if (performance.now() - t0 > 450)
                                return false;
                        }
                    return false;
                };
                const solve = () => { const a = +r.value, was = swift; setSwift(true); const there = aim(), b = +r.value; setSwift(was); if (!there) {
                    ok();
                    return false;
                } r.value = a; knob === null || knob === void 0 ? void 0 : knob.set(a, true); take(a); return rig.go(1400, t => { r.value = a + (b - a) * t; knob === null || knob === void 0 ? void 0 : knob.set(+r.value, true); moved(r.value); }).then(() => true); };
                return { kind: s.turn ? 'turn' : 'slide', el: box, pass: ok, solve, aim, needs: () => { if (!q.part)
                        return null; const b = rig.boxOf(q.part); return { all: [b.isEmpty() ? rig.middle(q.part) : b] }; }, recall() { if (aim()) {
                        ends[at] = +r.value;
                        ok();
                    } }, arrive() { if (!q.part)
                        return; const hands = c.hands || (c.hands = Rig.hands(rig)); knob = hands.turn(q.part, { axis: q.axis, min, max, turns: q.turns, back: q.back, value: +r.value, locked: off, tag: q.tag, on: v => { r.value = v; moved(v); } }); undo = () => { knob.off(); undo = () => { }; }; } };
            }
            if (s.place) {
                const q = s.place;
                lead('drag', q.ask);
                const tool = q.tool(c), start = tool.position.clone(), stored = away, hands = c.hands || (c.hands = Rig.hands(rig)), drop = k => { var _a; if (k === q.want) {
                    car.off();
                    ok();
                }
                else {
                    wrong(T(((_a = q.hints) === null || _a === void 0 ? void 0 : _a[k]) || q.hint || 'Not there. Try another spot.'));
                    setTimeout(() => { if (!(task === null || task === void 0 ? void 0 : task.solved))
                        car.go(null); }, 900);
                } };
                const car = hands.carry(tool, { spots: typeof q.spots === 'function' ? q.spots(c) : q.spots, reach: q.reach, px: q.px, home: q.home, grip: q.grip, tag: q.tag, turn: q.turn, near: k => { var _a; note.textContent = k ? T('Let go: {spot}', { spot: T((_a = q.names) === null || _a === void 0 ? void 0 : _a[k]) || nameOf(k) }) : ''; note.className = 'note'; }, move: q.move, drop, locked: off });
                undo = () => { var _a, _b; const open = !me.solved; car.off(); undo = () => { }; if (open) {
                    tool.position.copy(q.home ? new THREE.Vector3(...q.home) : start);
                    (_a = q.turn) === null || _a === void 0 ? void 0 : _a.call(q, null, tool);
                    (_b = q.move) === null || _b === void 0 ? void 0 : _b.call(q, tool);
                    if (stored === null || stored === void 0 ? void 0 : stored.has(tool))
                        tool.visible = false;
                    rig.shade();
                } };
                const d = h('details', 'names', `<summary>${T('Choose from a list instead')}</summary>`), g = h('div');
                for (const k in (typeof q.spots === 'function' ? q.spots(c) : q.spots))
                    g.append(btn('', T((_f = q.names) === null || _f === void 0 ? void 0 : _f[k]) || nameOf(k), () => { if (!task.solved)
                        car.go(k); }));
                d.append(g);
                box.append(note, d);
                const solve = () => car.go(q.want), me = { kind: 'place', el: box, solve, recall: solve, tool, places: () => car.places(), needs: () => ({ all: [car.box() || tool.position.clone(), ...Object.values(car.places())], from: 1 }) };
                return me;
            }
            return null;
        }
        function near(e, far, take) { var _a; for (const r of far)
            for (let k = 0; k < 8; k++) {
                const a = k * Math.PI / 4, n = take(((_a = rig.hit({ clientX: e.clientX + Math.cos(a) * r, clientY: e.clientY + Math.sin(a) * r })) === null || _a === void 0 ? void 0 : _a.all) || []);
                if (n)
                    return n;
            } return null; }
        function close(e, names, r, ring) {
            const c = rig.canvas.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top, v = rig.view(true);
            let best = null, far = r;
            for (const n of names) {
                const b = rig.boxOf(n);
                if (b.isEmpty())
                    continue;
                const q = shows(v, ring ? rig.middle(n) : b);
                if (!q || !ring && long(q) > 46)
                    continue;
                const d = ring ? Math.hypot((q[0] + q[2]) / 2 - x, (q[1] + q[3]) / 2 - y) : Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3]));
                if (d <= far) {
                    far = d;
                    best = n;
                }
            }
            return best;
        }
        const whole = l => { var _a; const r = [...l]; for (const n of l)
            for (let p = (_a = rig.part(n)) === null || _a === void 0 ? void 0 : _a.parent; p; p = p.parent) {
                const k = p.userData.part;
                if (k && !r.includes(k))
                    r.push(k);
            } return r; };
        rig.on('pick', (n, hit, e) => {
            if (!held && ((task === null || task === void 0 ? void 0 : task.kind) === 'pick' || (task === null || task === void 0 ? void 0 : task.kind) === 'order') && !task.solved && !(deep === null || deep === void 0 ? void 0 : deep.away)) {
                const best = l => task.best(whole(l)), touch = (e === null || e === void 0 ? void 0 : e.pointerType) === 'touch', look = (...a) => e ? near(e, ...a) : null;
                task.tried(e && close(e, Object.keys(task.rings), touch ? 24 : 18, true) || best((hit === null || hit === void 0 ? void 0 : hit.all) || []) || task.other(n) || e && close(e, task.wanted(), touch ? 16 : 9) || look(touch ? [8, 15] : [4, 8], best) || n || look(touch ? [15, 26] : [8, 14], l => best(l) || l[0]));
                return;
            }
            about(n || (e === null || e === void 0 ? void 0 : e.pointerType) === 'touch' && near(e, [9, 18], l => l[0]) || null);
        });
        let tip = null;
        function about(n) { var _a; tip === null || tip === void 0 ? void 0 : tip.remove(); tip = null; clearTimeout(about.t); if (!n || !((_a = Rig.PARTS) === null || _a === void 0 ? void 0 : _a[n]))
            return; const [a, b] = Rig.PARTS[n]; tip = rig.tag(n, `<b>${T(a)}</b><em>${T(b)}</em>`, { cls: 'tip', dy: -26, raw: true }); tip.top = true; speak(`${T(a)}. ${T(b)}`); about.t = setTimeout(() => { tip === null || tip === void 0 ? void 0 : tip.remove(); tip = null; }, 9000); }
        function seal() { over = done = true; rec === null || rec === void 0 ? void 0 : rec.end(); const l = score.filter(v => v !== null), r = result = { first: l.filter(Boolean).length, of: l.length }, d = store.get(KEY); d[L.slug] = Object.assign({ step: 0, done: true }, r); store.put(KEY, d); const p = store.get(COURSE); p[L.slug] = Math.max(p[L.slug] || 0, 1); store.put(COURSE, p); dispatchEvent(new Event('pageshow')); shout('end', r); }
        const goesOn = () => body.classList.toggle('goes', body.scrollHeight - body.clientHeight - body.scrollTop > 6);
        body.addEventListener('scroll', goesOn, { passive: true });
        const visit = l => { if (!l.length)
            return; const g = h('div', 'answers' + (l.length > 5 ? ' many' : '')); for (const i of l)
            g.append(btn('', T(L.stops[i].title), () => go(i, undefined, { ask: true }))); body.append(g); };
        const restart = () => { score.fill(null); pend.clear(); dug.clear(); ends.length = 0; result = null; begin(); go(0); };
        const nextLesson = cls => { const nx = document.querySelector('.turns a:last-child'); if (!nx || !/\.html$/.test(nx.getAttribute('href')) || L.next === false)
            return; const a = h('a', cls, T('Next lesson')); a.href = nx.getAttribute('href'); foot.append(a); };
        function finish() {
            var _a, _b, _c, _d;
            held = null;
            learnFace(false);
            if (!over && !left().length)
                seal();
            ++run;
            hold();
            undo();
            c.tell('');
            for (const k in tags) {
                tags[k].remove();
                delete tags[k];
            }
            for (const t of c._t || [])
                t.remove();
            c._t = [];
            if (due) {
                (_a = c.sys) === null || _a === void 0 ? void 0 : _a.set(due, 600);
                due = null;
            }
            blind.clear();
            host.classList.add('told');
            home = true;
            review = false;
            ended = true;
            touched = true;
            fresh();
            card.classList.remove('tight', 'bare', 'lean', 'fine');
            foot.textContent = '';
            task = null;
            const l = left();
            if (!over) {
                gaps = true;
                topic('Not finished yet', l.length === 1 ? 'One step has no answer yet' : `${l.length} steps have no answer yet`);
                body.innerHTML = `<p class="say">${T('The lesson is finished, with a score, when every step has an answer. What you answered so far is kept.')}</p>`;
                visit(l);
                nextLesson('words');
                foot.append(btn('onward', T('Go to step {n}', { n: l[0] + 1 }), () => go(l[0])));
                paintBar();
                titleEl.focus({ preventScroll: true });
                fit();
                goesOn();
                seeCard();
                return;
            }
            if (drill && (rec === null || rec === void 0 ? void 0 : rec.data.items.some(x => stepOf(x.id) >= 0))) {
                const all = missed('all').length, rest = missed('left'), best = (_c = (_b = Rec === null || Rec === void 0 ? void 0 : Rec.tries) === null || _b === void 0 ? void 0 : _b.call(Rec, { kind, ref: L.slug }).filter(t => !t.open && !t.left).pop()) === null || _c === void 0 ? void 0 : _c.score;
                topic('Practice', !all ? 'That was practice' : rest.length ? 'Getting there' : 'Every miss is fixed');
                body.innerHTML = (all ? `<p class="tallyPlay">${T('<b>{n} of {of}</b> missed steps fixed', { n: all - rest.length, of: all })}</p>` : '') + (Number.isFinite(best) ? `<p class="say">${T('Practice does not change your lesson score. It is still {n}%. For a new score, go through the whole lesson again.', { n: best })}</p>` : '');
                if (rest.length)
                    body.append(h('p', 'play-do', T('Still to fix')));
                visit(rest);
            }
            else {
                topic('Lesson finished', L.done || 'You ran the whole thing.');
                body.innerHTML = (result ? `<p class="tallyPlay">${T(`<b>${result.first} of ${result.of}</b> on the first try`)}</p>` : '') + text(L.end, c) + `<p class="realWarn">${T(document.body.dataset.warn || WARN)}</p>`;
                const miss = score.map((v, i) => v === false ? i : -1).filter(i => i >= 0);
                if (miss.length)
                    body.append(h('p', 'play-do', T('Worth another look')));
                visit(miss);
            }
            body.append(h('p', 'play-made', CREDIT + '.'));
            body.append(...list(deep === null || deep === void 0 ? void 0 : deep.pages()), h('p', 'say', T('Now it is yours. Turn it, zoom in, and tap any part to see what it is.')));
            const go2 = [...document.querySelectorAll('.shop a')].map(x => { const a = h('a', '', T(x.textContent)); a.href = x.href; return a; });
            if (go2.length) {
                const p = h('p', 'say', T('Now do it on a real one, with your teacher. Lab sheet:') + ' ');
                go2.forEach((a, i) => p.append(i ? ', ' : '', a));
                body.append(p);
            }
            (_d = Rec === null || Rec === void 0 ? void 0 : Rec.after) === null || _d === void 0 ? void 0 : _d.call(Rec, body, { kind, ref: L.slug });
            foot.append(btn('back words', T('Start over'), restart));
            nextLesson('onward');
            paintBar();
            titleEl.focus({ preventScroll: true });
            body.scrollTop = 0;
            fit();
            goesOn();
            seeCard();
            rig.fly(view(L.view) || { part: rig.world, yaw: -20, pitch: 14 });
        }
        const deep = ((_e = window.Extra) === null || _e === void 0 ? void 0 : _e[L.slug]) && Rig.deep ? Rig.deep({ c, L, rig, host, stage, card, head, body, foot, state, h, btn, svg, num, slug, idOf, extra, text, nameOf, reading, apply, sum, make, topic, addr, hold, speak, layout, fit, seeCard, reveal, footer, fresh, go, ahead, free, wide, rush, view, quiet, list, dug, settle, lay, lift, hear, goOn, get at() { return at; },
            halt() { const was = !!c.busy; ++run; rig.stop(); c.busy = false; Object.assign(c, guard(run)); c.tell(''); if (was)
                told(); return was; }, solo: () => only(run) }) : null;
        L.build(c);
        (_g = (_f = c.sys) === null || _f === void 0 ? void 0 : _f.on) === null || _g === void 0 ? void 0 : _g.call(_f, 'change', n => fill(n));
        c.api = { go, finish, score, find, deep, settle, get task() { return task; }, right: () => { askNow(); return (task === null || task === void 0 ? void 0 : task.solve) ? task.solve() : task === null || task === void 0 ? void 0 : task.pass(); }, get held() { return !!held; }, ready: () => askNow() };
        if ((_h = store.get(KEY).still) !== null && _h !== void 0 ? _h : rig.calm)
            rig.pause(true);
        paintTools();
        if (!seat())
            layout();
        rig.jump(view(L.view) || { part: rig.world, yaw: -20, pitch: 14 });
        const half = asks[saved.half] && (score[saved.half] === false || pend.has(saved.half)) ? saved.half : null, stop = half !== null && half !== void 0 ? half : from(Math.max(0, Math.min(many - 1, Math.floor(+(was ? (_j = was.place) === null || _j === void 0 ? void 0 : _j.step : saved.done ? 0 : saved.step) || 0))));
        if (first && find(first)) {
            c.linked = true;
            return c;
        }
        if (was ? was.items.length || stop : stop) {
            topic('Welcome back', 'Pick up where you left off?');
            body.innerHTML = `<p class="say">${T('You stopped at step {n}: {title}.', { n: stop + 1, title: T(L.stops[stop].title) }).replace(/([?!.])\.$/, '$1')}</p>`;
            foot.textContent = '';
            host.classList.add('told');
            foot.append(btn('back words', T('Start over'), restart), btn('onward', T('Continue'), () => go(stop, undefined, half === null ? {} : { ask: true })));
            paintBar();
            fit();
        }
        else
            go(0);
        return c;
    }
    Rig.play = open;
    Rig.lesson = L => {
        const start = () => {
            const host = document.querySelector(`[data-play="${L.slug}"]`);
            if (!host)
                return;
            try {
                Rig.current = open(host, L, location.hash);
            }
            catch (e) {
                console.error(e);
                Rig.open = () => null;
                Rig.current = open(host, L);
            }
            under(L, !!Rig.current);
            if (!Rig.current)
                flat(location.hash);
            const main = document.querySelector('.lesson main');
            if (Rig.current && main) {
                const root = document.documentElement, box = h('div', 'read-on'), b = h('button', 'btn', T('Read this lesson as text')), show = () => { root.classList.add('reading'); box.remove(); };
                b.type = 'button';
                b.onclick = () => { show(); main.scrollIntoView(); };
                box.append(h('p', '', T('Lessons work best on a computer, where you have room to explore in 3D. They work on a phone too.')), b);
                main.prepend(box);
                root.classList.add('in-3d');
                const see = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && main.contains(e) && !root.classList.contains('reading')) {
                    show();
                    e.scrollIntoView();
                } };
                see();
                addEventListener('hashchange', see);
            }
            const to = again => { if (Rig.current)
                Rig.current.api.find(location.hash, again);
            else
                flat(location.hash); };
            addEventListener('hashchange', () => to());
            document.addEventListener('click', e => { var _a, _b; const a = (_b = (_a = e.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, 'a[href^="#"]'); if (a && a.hash === location.hash && a.hash.length > 1 && !e.defaultPrevented)
                to(true); });
        };
        document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
    };
})();
