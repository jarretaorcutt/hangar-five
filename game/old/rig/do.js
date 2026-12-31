(function (root) {
    'use strict';
    const Rig = root.Rig = root.Rig || {}, T = (t, s) => root.T ? root.T(t, s) : s && typeof t === 'string' ? t.replace(/\{([a-z]\w*)\}/gi, (m, k) => k in s ? s[k] : m) : t;
    function mix(list) { let s = 7; for (const c of JSON.stringify(list))
        s = (s * 31 + c.charCodeAt(0)) >>> 0; const a = list.map((x, i) => i); for (let i = a.length - 1; i > 0; i--) {
        s = (s * 1103515245 + 12345) >>> 0;
        const j = (s >>> 8) % (i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    } if (a.length > 1 && a.every((x, i) => x === i))
        a.push(a.shift()); return a; }
    const press = (h, cls, words, f) => { const b = h('button', cls, words); b.type = 'button'; b.onclick = f; return b; };
    const no = e => { e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); };
    let count = 0;
    const KIND = {
        sort(d, h, say, done) {
            const list = mix(d.items).map(i => d.items[i]), card = h('p', 'do-card'), row = h('div', 'do-bins'), dots = h('p', 'do-left');
            let at = 0, first = 0, miss = false;
            row.style.setProperty('--n', d.bins.length);
            const show = () => { card.textContent = ''; card.className = 'do-card'; void card.offsetWidth; if (at < list.length) {
                card.innerHTML = T(list[at][0]);
                card.classList.add('in');
            }
            else {
                card.remove();
                dots.remove();
                done(first, list.length);
            } dots.textContent = T('{n} of {m}', { n: Math.min(at + 1, list.length), m: list.length }); };
            const bins = d.bins.map((name, k) => { const b = press(h, 'do-bin', `<b>${T(name)}</b>`, () => { if (at >= list.length)
                return; if (list[at][1] !== k) {
                miss = true;
                no(card);
                say(T('Not there. Try the other one.'));
                return;
            } if (!miss)
                first++; miss = false; b.append(h('span', '', T(list[at][0]))); say(T('Right.')); at++; show(); if (at >= list.length)
                for (const x of bins)
                    x.disabled = true; }); row.append(b); return b; });
            show();
            return [dots, card, row];
        },
        order(d, h, say, done) {
            const line = h('ol', 'do-line'), pool = h('div', 'do-pool');
            let at = 0, first = 0, miss = false;
            for (const i of mix(d.items)) {
                const b = press(h, 'do-chip', T(d.items[i]), () => { if (d.items[i] !== d.items[at]) {
                    miss = true;
                    no(b);
                    say(T('Not yet. Something comes before that.'));
                    return;
                } if (!miss)
                    first++; miss = false; line.append(h('li', '', T(d.items[i]))); const next = b.nextElementSibling || b.previousElementSibling; b.remove(); next === null || next === void 0 ? void 0 : next.focus({ preventScroll: true }); at++; say(T('Right.')); if (at === d.items.length) {
                    pool.remove();
                    done(first, at);
                } });
                pool.append(b);
            }
            return [line, pool];
        },
        match(d, h, say, done) {
            const grid = h('div', 'do-pairs'), left = h('div'), right = h('div');
            let pick = null, got = 0, first = 0, miss = false;
            const lefts = d.pairs.map((p, i) => { const b = press(h, 'do-chip', T(p[0]), () => { for (const x of lefts)
                x.setAttribute('aria-pressed', x === b); pick = i; say(''); }); b.setAttribute('aria-pressed', 'false'); left.append(b); return b; });
            for (const i of mix(d.pairs)) {
                const b = press(h, 'do-chip', T(d.pairs[i][1]), () => {
                    if (pick === null) {
                        say(T('First tap one on the left.'));
                        return;
                    }
                    if (d.pairs[pick][1] !== d.pairs[i][1]) {
                        miss = true;
                        no(b);
                        say(T('Those two do not belong together.'));
                        return;
                    }
                    if (!miss)
                        first++;
                    miss = false;
                    got++;
                    for (const x of [lefts[pick], b]) {
                        x.disabled = true;
                        x.classList.add('hit');
                        x.prepend(h('i', '', String(got)));
                    }
                    lefts[pick].setAttribute('aria-pressed', 'false');
                    pick = null;
                    say(T('Right.'));
                    const next = lefts.find(x => !x.disabled);
                    if (next)
                        next.focus({ preventScroll: true });
                    else
                        done(first, got);
                });
                right.append(b);
            }
            grid.append(left, right);
            return [grid];
        },
        guess(d, h, say, done) {
            const box = h('div', 'do-scale'), r = h('input'), lab = h('label', '', `<span>${T('Your guess')}</span> `), o = h('b'), n = ((String(d.step).split('.')[1]) || '').length, unit = d.unit ? (/^[°%]/.test(d.unit) ? '' : ' ') + T(d.unit) : '', text = v => (+v).toFixed(n) + unit, far = v => (v - d.min) / (d.max - d.min) * 100;
            r.type = 'range';
            r.min = d.min;
            r.max = d.max;
            r.step = d.step;
            r.value = far(d.answer) > 50 ? d.min : d.max;
            lab.htmlFor = r.id = 'do-guess-' + (++count);
            r.setAttribute('aria-label', T('Your guess'));
            lab.append(o);
            const see = () => { o.textContent = text(r.value); r.setAttribute('aria-valuetext', text(r.value)); r.style.setProperty('--p', far(r.value) + '%'); };
            r.oninput = see;
            see();
            const ends = h('p', 'do-ends', `<span>${text(d.min)}</span><span>${text(d.max)}</span>`), go = press(h, 'do-go', T('Check my guess'), () => { const near = Math.abs(r.value - d.answer) < d.step / 2, pin = h('p', 'do-pin', `<b>${text(d.answer)}</b>`), x = far(d.answer); pin.style.setProperty('--x', x / 100); if (x > 80)
                pin.classList.add('end'); if (x < 20)
                pin.classList.add('start'); box.append(pin); r.disabled = true; go.remove(); done(near ? 1 : 0, 1, (near ? T('Right.') : T('It is {v}.', { v: text(d.answer) }).replace(/\.\.$/, '.')) + ' ' + T(d.why || '')); });
            box.append(r, ends);
            return [lab, box, go];
        }
    };
    Rig.task = (d, h) => {
        const k = Object.keys(KIND).find(k => k in d);
        if (!k)
            return null;
        const el = h('div', 'tray deep-do do-' + k);
        const start = focus => {
            var _a;
            const said = h('p', 'do-said'), say = t => { said.textContent = t; };
            said.setAttribute('role', 'status');
            el.classList.remove('done');
            const again = () => { const b = press(h, 'do-again', T('Do it again'), () => start(true)); el.append(b); };
            const parts = KIND[k](d, h, say, (first, all, words) => { el.classList.add('done'); say(words || (first === all ? T('All {n} right the first time.', { n: all }) : T('Done. {a} of {n} right the first time.', { a: first, n: all }))); again(); });
            el.replaceChildren(h('h3', '', T(d[k])), ...parts, said);
            if (focus)
                (_a = el.querySelector('button,input')) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
        };
        start();
        return el;
    };
    Rig.task.check = d => {
        const bad = [], k = Object.keys(KIND).find(k => k in d);
        if (!k)
            return ['the "do" is none of the four'];
        const twice = a => new Set(a).size !== a.length;
        if (k === 'sort') {
            if (d.items.some(i => !(i[1] in d.bins)))
                bad.push('a card has no place to go');
            for (const n in d.bins)
                if (!d.items.some(i => i[1] === +n))
                    bad.push(`nothing goes to "${d.bins[n]}"`);
            if (twice(d.items.map(i => i[0])))
                bad.push('a card is there twice');
        }
        if (k === 'order' && (d.items.length < 3 || twice(d.items)))
            bad.push('the steps are too few or there twice');
        if (k === 'match' && (d.pairs.length < 3 || d.pairs.some(p => p.length !== 2 || !p[1]) || twice(d.pairs.map(p => p[0])) || twice(d.pairs.map(p => p[1]))))
            bad.push('the pairs are not clear');
        if (k === 'guess') {
            const n = (d.answer - d.min) / d.step;
            if (!(d.answer > d.min && d.answer < d.max) || Math.abs(n - Math.round(n)) > 1e-6)
                bad.push('the answer cannot be set on the slider');
        }
        return bad;
    };
})(typeof window !== 'undefined' ? window : globalThis);
