(function () {
    'use strict';
    var _a;
    const NEW = 'https://github.com/jarretaorcutt/hangar-five/issues/new', SITE = 'https://jarretaorcutt.github.io/hangar-five/';
    const KIND = { law: 'Law', government: 'Government', standard: 'Standard', maker: 'Manufacturer', research: 'Research', book: 'Book', trade: 'Trade', school: 'School' };
    const T = (t, s) => window.T ? window.T(t, s) : s ? t.replace(/\{([a-z]\w*)\}/gi, (m, k) => k in s ? s[k] : m) : t;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls)
        e.className = cls; if (text !== undefined)
        e.textContent = text; return e; };
    const plain = t => String(t || '').replace(/<\/(p|li|h\d|div)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
    const known = src => (src || []).map(s => [].concat(s)).map(([id, at]) => { var _a; return [(_a = window.Sources) === null || _a === void 0 ? void 0 : _a[id], at || '']; }).filter(([s]) => s);
    const short = s => s.short || (/^(.{8,60}?): /.exec(s.title) || [])[1] || s.title;
    const HOME = (((_a = document.currentScript) === null || _a === void 0 ? void 0 : _a.src) || '').replace(/rig\/cite\.js.*$/, '');
    function out(href, text, cls) { const own = !/^[a-z]+:/i.test(href), a = el('a', (own ? '' : 'out') + (cls ? ' ' + cls : ''), text); a.href = own ? HOME + href : href; a.target = '_blank'; a.rel = 'noopener'; a.append(el('span', 'sr', ' (' + T('opens in a new tab') + ')')); return a; }
    function page(at) { var _a; const own = (_a = document.querySelector('link[rel=canonical]')) === null || _a === void 0 ? void 0 : _a.href, here = location.protocol === 'file:' ? SITE : location.origin + location.pathname; return (own || here) + (at ? '#' + at : ''); }
    const place = ({ where, at }) => [plain(where), document.documentElement.lang && !/^en/i.test(document.documentElement.lang) ? `(${document.documentElement.lang})` : '', page(at)].filter(Boolean).join(' ');
    const name = () => { var _a; return ((_a = document.querySelector('.play-name,h1')) === null || _a === void 0 ? void 0 : _a.textContent.trim()) || document.title.split('|')[0].trim(); };
    function tell(o = {}) { const q = new URLSearchParams({ template: 'mistake.yml', title: `Mistake: ${name()}${o.where ? ', ' + plain(o.where) : ''}`.slice(0, 120), where: place(o).slice(0, 400) }); if (o.says)
        q.set('says', plain(o.says).slice(0, 1500)); return NEW + '?' + q; }
    const note = (o = {}) => `Something may be wrong on Hangar Five.\n\nWhere: ${name()}. ${place(o)}\n${o.says ? `\nIt says:\n${plain(o.says)}\n` : ''}\nWhat is right:\n\nWhere I saw that:\n`;
    async function copy(text) {
        var _a;
        try {
            await navigator.clipboard.writeText(text);
            return true;
        }
        catch (_b) { }
        const t = el('textarea');
        t.value = text;
        t.readOnly = true;
        t.style.cssText = 'position:fixed;left:-99em;top:0';
        document.body.append(t);
        const was = document.activeElement;
        t.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        }
        catch (_c) { }
        t.remove();
        (_a = was === null || was === void 0 ? void 0 : was.focus) === null || _a === void 0 ? void 0 : _a.call(was, { preventScroll: true });
        return ok;
    }
    function wrong(o = {}) {
        const now = () => typeof o === 'function' ? o() : o, p = el('p', 'cite-tell', T('Something wrong?') + ' '), a = out(tell(now()), T('Tell us')), b = el('button', '', T('Copy this')), said = el('span', 'cite-said');
        a.title = T('Opens a form on GitHub with this page filled in. Nothing is sent until you press the button there.');
        b.type = 'button';
        b.title = T('No GitHub account? Copy it and give it to your teacher.');
        said.setAttribute('role', 'status');
        a.addEventListener('pointerdown', () => a.href = tell(now()));
        a.addEventListener('focus', () => a.href = tell(now()));
        b.onclick = async () => { var _a; const text = note(now()); if (await copy(text)) {
            b.textContent = T('Copied');
            said.textContent = ' ' + T('Paste it in a message to your teacher.');
        }
        else if (!((_a = p.nextElementSibling) === null || _a === void 0 ? void 0 : _a.matches('.cite-text'))) {
            const t = el('textarea', 'cite-text');
            t.readOnly = true;
            t.rows = 5;
            t.value = text;
            t.setAttribute('aria-label', T('Copy this text'));
            p.after(t);
            t.select();
        } setTimeout(() => b.textContent = T('Copy this'), 4000); };
        p.append(a, ' ', b, said);
        return p;
    }
    const able = id => { var _a, _b; const can = (_b = (_a = window.Skills) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.can; return can ? el('p', 'cite-skill', T('Skill') + ': ' + T(can) + '.') : null; };
    const whole = t => String(t).split(/(\bR-\d\w*)/).map((x, i) => i % 2 ? el('span', 'cite-nb', x) : x);
    function line({ src, skill, where, at, says } = {}) {
        const box = el('div', 'cite'), list = known(src), can = able(skill);
        if (list.length) {
            const p = el('p', 'cite-src', (list.length > 1 ? T('Sources') : T('Source')) + ': ');
            list.forEach(([s, at], i) => { if (i)
                p.append('; '); const n = short(s); p.append(s.url ? out(s.url, n) : el('cite', '', n)); if (at)
                p.append(...whole(', ' + T(at))); });
            p.append('.');
            box.append(p);
        }
        if (can)
            box.append(can);
        box.append(wrong(() => ({ where, at, says: typeof says === 'function' ? says() : says })));
        return box;
    }
    function list(src) {
        const ul = el('ul', 'cite-list');
        for (const [s, at] of known(src)) {
            const li = el('li', s.kind || ''), by = [s.by, s.edition, !`${s.by} ${s.edition}`.includes(s.year) && s.year, !s.url && s.isbn && 'ISBN ' + s.isbn].filter(Boolean).join(', '), kind = s.label ? s.label[0].toUpperCase() + s.label.slice(1) : KIND[s.kind];
            li.append(s.url ? out(s.url, s.title) : el('cite', '', s.title));
            if (at)
                li.append(...whole(', ' + T(at)));
            li.append('. ');
            if (by)
                li.append(el('span', 'by', by + '. '));
            if (kind)
                li.append(el('span', 'kind', T(kind)));
            ul.append(li);
        }
        return ul.children.length ? ul : null;
    }
    window.Cite = { line, list, able, tell, note, wrong, known, short, KIND };
})();
