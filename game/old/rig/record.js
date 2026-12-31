var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
(function (root) {
    'use strict';
    var _a;
    const PRE = 'hangar-five-try-', META = 'hangar-five-record-1', DAY = 864e5, doc = root.document;
    const toured = false;
    let box = null;
    try {
        box = root.localStorage || null;
    }
    catch (_b) { }
    const get = k => { try {
        return box.getItem(k);
    }
    catch (_a) {
        return null;
    } }, put = (k, v) => { try {
        box.setItem(k, v);
        return true;
    }
    catch (_a) {
        return false;
    } }, drop = k => { try {
        box.removeItem(k);
    }
    catch (_a) { } };
    const keys = () => { const l = []; try {
        for (let i = 0; i < box.length; i++)
            l.push(String(box.key(i)));
    }
    catch (_a) { } return l; };
    const parse = s => { try {
        return JSON.parse(s);
    }
    catch (_a) {
        return null;
    } }, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const str = (v, n = 120) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '', num = (v, max) => Number.isFinite(v) && v > 0 ? Math.min(max, v) : 0, pct = v => Math.round(Math.min(100, Math.max(0, v)));
    const pair = (r, n, max) => { n = Math.round(num(n, max)); return [Math.min(n, Math.round(num(r, max))), n]; };
    const spot = p => { try {
        const s = JSON.stringify(obj(p));
        return s.length > 2 && s.length < 4000 ? JSON.parse(s) : undefined;
    }
    catch (_a) {
        return undefined;
    } };
    function item(x) { x = obj(x); const id = str(x.id); if (!id)
        return null; const i = { id, skill: str(x.skill, 40), ok: x.ok === true, tries: Math.max(1, Math.round(num(x.tries, 99))) }; if (Number.isInteger(x.pick) && x.pick >= 0 && x.pick < 20)
        i.pick = x.pick; if (x.now === true && !i.ok)
        i.now = true; return i; }
    const kindOf = k => typeof k === 'string' && /^[a-z]{2,12}$/.test(k) ? k : '';
    function clean(t) {
        var _a, _b;
        t = obj(t);
        if (typeof t.id !== 'string' || !/^[\w-]{1,60}$/.test(t.id) || !kindOf(t.kind))
            return null;
        const o = { id: t.id, kind: t.kind, ref: str(t.ref), title: str(t.title), of: Math.round(num(t.of, 2000)), start: num(t.start, 9e15), end: num(t.end, 9e15), used: Math.round(num(t.used, 36e4)), n: Math.round(num(t.n, 1e12)), items: [] }, seen = new Set, p = spot(t.place);
        for (const x of Array.isArray(t.items) ? t.items.slice(0, 2000) : []) {
            const i = item(x);
            if (i && !seen.has(i.id)) {
                seen.add(i.id);
                o.items.push(i);
            }
        }
        if (p)
            o.place = p;
        if (Number.isFinite(t.score))
            o.score = pct(t.score);
        if (t.left === true)
            o.left = true;
        if (t.part === true)
            o.part = o.left = true;
        if (t.old === true)
            o.old = true;
        if (t.sum) {
            const s = obj(t.sum), [right, done] = pair(s.right, s.done, 2000), m = pair((_a = s.more) === null || _a === void 0 ? void 0 : _a[0], (_b = s.more) === null || _b === void 0 ? void 0 : _b[1], 999);
            let room = done + m[1];
            o.sum = Object.assign(Object.assign({ right, done }, (s.more ? { more: m } : {})), { skills: Object.fromEntries(Object.entries(obj(s.skills)).slice(0, 300).map(([a, b]) => { const p = pair(b === null || b === void 0 ? void 0 : b[0], b === null || b === void 0 ? void 0 : b[1], room); room -= p[1]; return [str(a, 40), p]; }).filter(([, p]) => p[1])) });
        }
        return o;
    }
    const more = i => /\/more-\d+$/.test(i.id);
    const count = t => { var _a, _b, _c, _d, _e, _f, _g; const own = t.items.filter(i => !more(i)), dug = t.items.filter(more), right = (((_a = t.sum) === null || _a === void 0 ? void 0 : _a.right) || 0) + own.filter(i => i.ok).length, done = (((_b = t.sum) === null || _b === void 0 ? void 0 : _b.done) || 0) + own.length; return { right, done, score: t.part ? null : (_c = t.score) !== null && _c !== void 0 ? _c : (done ? pct(100 * right / done) : null), extra: { right: (((_e = (_d = t.sum) === null || _d === void 0 ? void 0 : _d.more) === null || _e === void 0 ? void 0 : _e[0]) || 0) + dug.filter(i => i.ok).length, done: (((_g = (_f = t.sum) === null || _f === void 0 ? void 0 : _f.more) === null || _g === void 0 ? void 0 : _g[1]) || 0) + dug.length } }; };
    const view = t => (Object.assign(Object.assign(Object.assign(Object.assign({}, t), { items: t.items.map(i => (Object.assign({}, i))) }), count(t)), { open: !t.end }));
    const T = new Map;
    let top = 0, saving = 'yes', gave = false;
    const order = (a, b) => a.n - b.n || a.start - b.start || (a.id < b.id ? -1 : 1), all = () => [...T.values()].sort(order), know = t => { if (t) {
        T.set(t.id, t);
        top = Math.max(top, t.n);
    } };
    function scan() { T.clear(); for (const k of keys())
        if (k.startsWith(PRE))
            know(clean(parse(get(k)))); gave = [...T.values()].some(t => t.sum && !t.old); }
    const real = t => !!t.end && !t.left;
    function join(a, b) {
        if (!b)
            return a;
        const size = t => { var _a; return t.items.length + (((_a = t.sum) === null || _a === void 0 ? void 0 : _a.done) || 0); }, [x, y] = (size(a) - size(b) || a.used - b.used || order(a, b)) <= 0 ? [a, b] : [b, a], m = Object.assign(Object.assign(Object.assign({}, x), y), { items: x.items.slice() }), at = new Map(x.items.map((i, k) => [i.id, k]));
        for (const i of y.items) {
            const k = at.get(i.id);
            if (k === undefined)
                m.items.push(i);
            else
                m.items[k] = Object.assign(Object.assign({}, m.items[k]), { tries: Math.max(m.items[k].tries, i.tries), skill: m.items[k].skill || i.skill });
        }
        const done = [x, y].filter(real).pop();
        if (done) {
            m.end = done.end;
            delete m.left;
        }
        else if (a.end || b.end) {
            m.end = Math.max(a.end, b.end);
            m.left = true;
        }
        if (!m.old && !a.sum !== !b.sum) {
            const [s, f] = a.sum ? [a, b] : [b, a];
            if (size(f) >= size(s))
                delete m.sum;
            else
                m.items = s.items.slice();
        }
        m.used = Math.max(a.used, b.used);
        m.n = Math.max(a.n, b.n);
        return m;
    }
    const fold = t => { var _a; const k = Object.assign({}, obj((_a = t.sum) === null || _a === void 0 ? void 0 : _a.skills)), { right, done, extra: e } = count(t); for (const i of t.items)
        if (i.skill) {
            const [r, n] = k[i.skill] || [0, 0];
            k[i.skill] = [r + i.ok, n + 1];
        } const _b = obj(t.place), { run } = _b, p = __rest(_b, ["run"]); return Object.assign(Object.assign(Object.assign(Object.assign({}, t), { items: [] }), (t.place ? { place: p } : {})), { sum: Object.assign(Object.assign({ right, done }, (e.done ? { more: [e.right, e.done] } : {})), { skills: k }) }); };
    function write(t) {
        know(t);
        const k = PRE + t.id, s = JSON.stringify(t), good = () => saving = gave ? 'full' : 'yes';
        if (put(k, s))
            return good();
        if (box)
            for (const o of all())
                if (o !== t && o.end && o.items.length) {
                    const f = fold(o);
                    if (put(PRE + o.id, JSON.stringify(f))) {
                        T.set(o.id, f);
                        gave = true;
                        if (put(k, s))
                            return good();
                    }
                }
        return saving = 'no';
    }
    const tick = () => { var _a; return ((_a = root.performance) === null || _a === void 0 ? void 0 : _a.now) ? root.performance.now() : Date.now(); };
    let mark = tick(), pool = 0;
    function beat(hidden = doc === null || doc === void 0 ? void 0 : doc.hidden) { const n = tick(), d = n - mark; mark = n; if (d > 0 && hidden !== true)
        pool += Math.min(d, 180000); }
    const spent = () => { beat(); const s = pool; pool = 0; return s / 1000; };
    const dated = d => d > 1.767e12 && d < Date.now() + DAY ? d : 0, when = t => dated(t.end > 1 ? t.end : t.start);
    const hear = {}, tell = (k, ...a) => { var _a; for (const f of (hear[k] || []).slice())
        try {
            f(...a);
        }
        catch (e) {
            (_a = root.console) === null || _a === void 0 ? void 0 : _a.error(e);
        } };
    const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9).padEnd(7, '0');
    let hand = null;
    const src = (_a = doc === null || doc === void 0 ? void 0 : doc.currentScript) === null || _a === void 0 ? void 0 : _a.src;
    let aid = null, warned = false;
    const bring = file => new Promise((ok, no) => { const s = doc.createElement('script'); s.src = src.replace(/record\.js.*$/, file); s.onload = ok; s.onerror = no; doc.head.append(s); });
    const help = f => { if (!src)
        return; aid !== null && aid !== void 0 ? aid : (aid = bring('after.js').then(() => root.After)); aid.then(f).catch(() => { }); };
    function live(t, saved, late) {
        let part = 0;
        const change = (f, more) => {
            if (saved && get(PRE + t.id) === null) {
                const { kind, ref, title, of, part: p } = t;
                t = clean({ kind, ref, title, of, part: p, id: uid(), start: Date.now() });
                saved = false;
                if (!more)
                    return false;
            }
            t = join(t, clean(parse(get(PRE + t.id))));
            if (!saved && !t.part && !T.has(t.id))
                for (const o of all())
                    if (o.kind === t.kind && o.ref === t.ref && !o.end)
                        shut(o);
            part += late ? 0 : spent();
            t = Object.assign(Object.assign({}, t), { used: t.used + Math.floor(part), n: ++top });
            part %= 1;
            f();
            saved = write(t) !== 'no';
            hand = me;
            if (!saved && !warned) {
                warned = true;
                help(A => A.warn());
            }
            return true;
        };
        const me = { get id() { return t.id; }, get data() { return view(T.get(t.id) || t); },
            answer(x) { x = item(x); if (!x)
                return me; let first = true, all = false; change(() => { first = !t.items.some(i => i.id === x.id); t.items = first ? [...t.items, x] : t.items.map(i => i.id === x.id ? Object.assign(Object.assign({}, i), { tries: Math.max(i.tries, x.tries) }) : i); if (t.part) {
                t.end = Math.max(Date.now(), t.start + 1);
                if (all = t.of > 0 && count(t).done >= t.of) {
                    delete t.part;
                    delete t.left;
                }
            } }, true); if (first)
                tell('answer', Object.assign({}, x), view(t)); if (all)
                tell('end', view(t)); tell('change'); return me; },
            place(p) { if (!saved && !count(t).done && !Object.values(obj(p)).some(v => v))
                return me; change(() => { t.place = spot(Object.assign(Object.assign({}, t.place), p)); }, true); tell('change'); return me; },
            end(o = {}) { if (t.part || real(t) && (o.left || !Object.keys(o).length) || !count(t).done && !Number.isFinite(o.score))
                return me; const ok = change(() => { t.end = Math.max(Date.now(), t.start + 1); for (const k of ['ref', 'title'])
                if (o[k] !== undefined)
                    t[k] = str(o[k]); if (o.place)
                t.place = spot(Object.assign(Object.assign({}, t.place), o.place)); if (Number.isFinite(o.score))
                t.score = pct(o.score); if (Number.isFinite(o.used))
                t.used = Math.round(num(o.used, 1e7)); if (Number.isFinite(o.of))
                t.of = Math.round(num(o.of, 2000)); if (o.left)
                t.left = true;
            else
                delete t.left; }); if (ok) {
                tell('end', view(t));
                tell('change');
            } return me; },
            pause() { if (saved && !t.end)
                change(() => { }); } };
        return me;
    }
    function shut(o) { if (count(o).done)
        write(Object.assign(Object.assign({}, o), { end: Math.max(o.start + 1, Math.min(Date.now(), o.start + o.used * 1000)), left: true }));
    else {
        T.delete(o.id);
        drop(PRE + o.id);
    } }
    const same = (t, q) => !q || (!q.kind || t.kind === q.kind) && (q.ref === undefined || q.ref === null || t.ref === q.ref) && (!q.ids || q.ids.includes(t.id));
    const stand = s => { const now = s.last.filter(Boolean).length / s.last.length; return { now, level: now < .6 ? 'weak' : s.seen > 2 && now >= .8 ? 'strong' : 'fair' }; };
    function skills(list = all(), of = i => i.skill, each = null) {
        var _a;
        const m = Object.create(null), add = (k, ok, id) => { if (!k)
            return; const s = m[k] || (m[k] = { right: 0, seen: 0, last: [], miss: [] }); s.seen++; if (ok)
            s.right++; s.last.push(ok); if (s.last.length > 5)
            s.last.shift(); if (id) {
            s.miss = s.miss.filter(x => x !== id);
            if (!ok)
                s.miss.push(id);
        } };
        for (const t of list) {
            each === null || each === void 0 ? void 0 : each(t, m);
            for (const [k, [r, n]] of Object.entries(((_a = t.sum) === null || _a === void 0 ? void 0 : _a.skills) || {}))
                for (let i = 0; i < n; i++)
                    add(k, i >= n - r);
            for (const i of t.items) {
                add(of(i), i.ok, i.id);
                if (i.now)
                    add(of(i), true, i.id);
            }
        }
        for (const k in m)
            Object.assign(m[k], stand(m[k]));
        return m;
    }
    function misses(kind, ref) {
        const l = all().filter(t => same(t, { kind, ref }));
        let k = l.length - 1;
        while (k >= 0 && !(real(l[k]) && l[k].items.length))
            k--;
        if (k < 0)
            return { all: [], left: [] };
        const bad = l[k].items.filter(i => !i.ok && !i.now && !more(i)).map(i => i.id), fixed = new Set(l.slice(k + 1).flatMap(t => t.items.filter(i => i.ok).map(i => i.id)));
        return { all: bad, left: bad.filter(id => !fixed.has(id)) };
    }
    const flat = t => JSON.stringify(Object.assign(Object.assign({}, clean(t)), { n: 0 }));
    const bare = t => { const c = clean(t); if (c && c.score !== undefined && c.score === count(Object.assign(Object.assign({}, c), { score: undefined })).score)
        delete c.score; return c; };
    function blend(lists) {
        const m = new Map;
        lists.forEach((list, k) => { let at = 0; list.map(bare).filter(Boolean).sort(order).forEach((t, i) => { at = Math.max(at, when(t)); const h = m.get(t.id); if (h) {
            h.t = join(h.t, t);
            h.at = Math.max(h.at, at);
        }
        else
            m.set(t.id, { t, at, k, i }); }); });
        return [...m.values()].sort((a, b) => a.at - b.at || a.k - b.k || a.i - b.i).map((x, i) => (Object.assign(Object.assign({}, x.t), { n: i + 1 })));
    }
    const sum = s => { let a = 0x811c9dc5, b = 0x9e3779b9; for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        a = Math.imul(a ^ c, 0x01000193);
        b = Math.imul(b ^ c, 0x5bd1e995) ^ b >>> 13;
    } return [a, b].map(n => (n >>> 0).toString(16).padStart(8, '0')).join(''); };
    const person = w => { w = obj(w); return { name: str(w.name, 60).trim(), class: str(w.class, 60).trim() }; }, meta = () => obj(parse(get(META)));
    let me2 = null;
    function save(list) {
        const head = JSON.stringify({ hangarfive: 'record', about: 'A study record from Hangar Five. Designed by Jarret A. Orcutt, instructional designer. Give it to your teacher.', v: 1, saved: Date.now(), who: list ? {} : api.who() }).slice(0, -1), l = (list ? list.map(bare) : all()).map(t => JSON.stringify(t));
        return `${head},\n"tries":[\n${l.join(',\n')}\n],\n"sum":"${sum(`${head},"tries":[${l.join(',')}]}`)}"}\n`;
    }
    function look(text) {
        if (typeof text !== 'string' || !text.trim())
            return { ok: false, why: 'This file is empty.' };
        const j = parse(text.replace(/^\uFEFF/, '').trim());
        if (!j || typeof j !== 'object')
            return { ok: false, why: 'This file is broken, or it was cut short.' };
        if (j.hangarfive !== 'record' || !Array.isArray(j.tries))
            return { ok: false, why: 'This is not a Hangar Five record.' };
        if (j.v > 1)
            return { ok: false, why: 'This record comes from a newer Hangar Five. Reload the page and try again.' };
        const { sum: s } = j, body = __rest(j, ["sum"]), seen = new Map;
        let bad = 0;
        for (const x of j.tries.slice(0, 20000)) {
            const t = clean(x);
            if (t && t.ref)
                seen.set(t.id, join(t, seen.get(t.id)));
            else
                bad++;
        }
        return { ok: true, who: person(j.who), saved: dated(j.saved), tries: [...seen.values()].sort(order), changed: sum(JSON.stringify(body)) !== s || bad > 0 };
    }
    function load(text) {
        const f = look(text);
        if (!f.ok)
            return f;
        let added = 0, grew = 0;
        for (const t of f.tries) {
            const h = T.get(t.id);
            if (!h)
                added++;
            else if (flat(join(t, h)) !== flat(h))
                grew++;
        }
        if (added || grew)
            for (const t of blend([all(), f.tries])) {
                const h = T.get(t.id);
                if (!h || h.n !== t.n || flat(h) !== flat(t))
                    write(t);
            }
        share(f.tries);
        const w = api.who();
        api.who({ name: w.name || f.who.name, class: w.class || f.who.class });
        tell('change');
        return { ok: true, added, grew, same: f.tries.length - added - grew, who: f.who, changed: f.changed };
    }
    const cutOut = (k, q) => { const d = parse(get(k)); if (!d || typeof d !== 'object')
        return; for (const x in d)
        if (!q || (q.ref === undefined || x === q.ref))
            if (x !== 'auto' && x !== 'still')
                delete d[x]; put(k, JSON.stringify(d)); };
    function forget(q) { if (!q || q.kind === 'lesson')
        for (const k of ['hangar-five-play-1', 'hangar-five-course-1'])
            cutOut(k, q); }
    function share(list) {
        const up = (k, f) => { const d = obj(parse(get(k))); f(d); put(k, JSON.stringify(d)); }, l = list.filter(t => t.kind === 'lesson' && t.ref);
        if (!l.length)
            return;
        up('hangar-five-play-1', d => { var _a; for (const t of l) {
            const s = obj(d[t.ref]), n = count(t);
            if (t.end && !t.left)
                d[t.ref] = Object.assign(Object.assign({}, s), { step: 0, done: true, first: Math.max(+s.first || 0, n.right), of: t.of || n.done });
            else if (!s.done && !t.end)
                d[t.ref] = Object.assign(Object.assign({}, s), { step: Math.max(+s.step || 0, Math.min(Math.round(num((_a = t.place) === null || _a === void 0 ? void 0 : _a.step, 99)), (t.of || 99) - 1)) });
        } });
        up('hangar-five-course-1', d => { for (const t of l)
            if (t.end && !t.left)
                d[t.ref] = Math.max(+d[t.ref] || 0, count(t).right || 1); });
    }
    const api = {
        begin(o) { hand === null || hand === void 0 ? void 0 : hand.pause(); spent(); return live(clean(Object.assign(Object.assign({}, o), { kind: kindOf(o === null || o === void 0 ? void 0 : o.kind) || 'other', id: uid(), start: Date.now(), end: 0, used: 0, n: 0, items: [], sum: null, score: null })), false); },
        late(id) { const t = T.get(id); return (t === null || t === void 0 ? void 0 : t.end) ? live(t, true, true) : null; },
        open(kind, ref) { const t = all().filter(t => !t.end && same(t, { kind, ref })).pop(); return t ? live(t, !!get(PRE + t.id)) : null; },
        tries: q => all().filter(t => same(t, q)).map(view),
        best(kind, ref) { const l = api.tries({ kind, ref }).filter(t => t.end && t.score !== null), f = l.filter(t => !t.left), p = f.length ? f : l; return p.length ? p.reduce((a, b) => b.score >= a.score ? b : a) : null; },
        last() { const t = all().filter(t => !t.end).pop(); return t ? view(t) : null; },
        skills, stand, misses, save, load, sum, blend: l => blend(l).map(view),
        read(text) { const f = look(text); return f.ok ? Object.assign(Object.assign({}, f), { tries: f.tries.map(view) }) : f; },
        who(w) { if (w) {
            me2 = person(w);
            if (put(META, JSON.stringify(Object.assign(Object.assign({}, meta()), { v: 1, who: me2 }))))
                me2 = null;
        } return me2 ? Object.assign({}, me2) : person(meta().who); },
        wipe(q) { const gone = all().filter(t => same(t, q)); for (const t of gone) {
            T.delete(t.id);
            drop(PRE + t.id);
        } if (!q) {
            for (const k of keys())
                if (k.startsWith(PRE))
                    drop(k);
            gave = false;
        } if (!(q === null || q === void 0 ? void 0 : q.ids))
            forget(q); tell('change'); },
        on(k, f) { (hear[k] || (hear[k] = [])).push(f); return () => { hear[k] = hear[k].filter(x => x !== f); }; },
        get saving() { return saving; },
        get blocked() { return !box || !keys().length; },
        file() { const d = new Date, two = n => String(n).padStart(2, '0'); return `hangar-five-${api.who().name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'record'}-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.txt`; },
        after(box, q) { help(A => A.put(box, q)); },
        download() { help(A => A.save()); },
        when
    };
    root.Record = api;
    scan();
    saving = !box || !put(META, JSON.stringify(meta())) ? 'no' : gave ? 'full' : 'yes';
    if (root.addEventListener) {
        root.addEventListener('storage', e => { if (e.key === null)
            scan();
        else if (e.key.startsWith(PRE)) {
            const t = clean(parse(e.newValue)), h = t && T.get(t.id);
            if (t)
                know(h ? join(h, t) : t);
            else if (!e.newValue)
                T.delete(e.key.slice(PRE.length));
        }
        else if (e.key !== META)
            return; tell('change'); });
        for (const k of ['pointerdown', 'keydown', 'wheel', 'scroll'])
            root.addEventListener(k, () => beat(), { passive: true, capture: true });
        doc === null || doc === void 0 ? void 0 : doc.addEventListener('visibilitychange', () => { if (doc.hidden) {
            beat(false);
            hand === null || hand === void 0 ? void 0 : hand.pause();
        }
        else
            mark = tick(); });
        root.addEventListener('pagehide', () => hand === null || hand === void 0 ? void 0 : hand.pause());
        root.addEventListener('pageshow', e => { if (e.persisted) {
            mark = tick();
            scan();
            tell('change');
        } });
    }
    if (typeof module === 'object' && module.exports)
        module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
