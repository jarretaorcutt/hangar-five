(function (root) {
    'use strict';
    const doc = root.document, BLOCK = /(<\/?(?:p|div|ul|ol|li|dl|dt|dd|h[1-6]|table|thead|tbody|tr|td|th|section|figure|figcaption|hr|br)\b[^>]*>)/i;
    const lang = () => String(doc && doc.documentElement && doc.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    const table = () => { const l = lang(); return l === 'en' ? null : root.WORDS && root.WORDS[l] || null; };
    function numbers(text, nums) {
        const find = /\d+(?:,\d{3})*(?:\.\d+)?/g;
        let out = '', at = 0, m;
        while ((m = find.exec(text))) {
            let i = m.index;
            const end = i + m[0].length, before = text[i - 1] || '', further = text[i - 2] || '', after = text[end] || '';
            if (/[A-Za-z#_&]/.test(before) || /[A-Za-z]/.test(after) || /[-\u2010-\u2013]/.test(before) && /[A-Za-z]/.test(further))
                continue;
            if (/[-\u2212]/.test(before) && /^[\s(]?$/.test(further))
                i--;
            nums.push(text.slice(i, end));
            out += text.slice(at, i) + `{${nums.length}}`;
            at = end;
        }
        return out + text.slice(at);
    }
    const NAME = /\b(?:R|HFO|HFC|HCFC|CFC|HC)-\d[\dA-Za-z]*(?:\([A-Z]\))?/, BOX = /<span class="whole"[^>]*>([^<]*)<\/span>/g;
    function whole(el, later) {
        if (!doc || !el)
            return el;
        const fix = t => { if (!NAME.test(t.data) || !t.parentElement || t.parentElement.closest('.whole,svg,script,style,textarea,option'))
            return; let m; while ((m = NAME.exec(t.data))) {
            const a = m.index ? t.splitText(m.index) : t, b = doc.createElement('span');
            t = a.splitText(m[0].length);
            b.className = 'whole';
            b.style.whiteSpace = 'nowrap';
            a.replaceWith(b);
            b.append(a);
        } };
        const walk = n => { if (n.nodeType === 3)
            return fix(n); if (n.nodeType !== 1)
            return; const w = doc.createTreeWalker(n, 4), l = []; while (w.nextNode())
            if (w.currentNode.data.includes('-'))
                l.push(w.currentNode); l.forEach(fix); };
        walk(el);
        if (later && root.MutationObserver)
            new root.MutationObserver(l => { for (const m of l)
                m.addedNodes.forEach(walk); }).observe(el, { childList: true, subtree: true });
        return el;
    }
    function lift(text) {
        text = text.replace(BOX, '$1');
        const nums = [], holds = {};
        const key = text.replace(/\s+/g, ' ').trim().split(/(<[^>]*>)/).map((p, i) => { if (!(i % 2))
            return numbers(p, nums); const t = /^<([a-z][a-z0-9]*)(\s[^>]*?)?(\/?)>$/i.exec(p); if (!t)
            return p; (holds[t[1]] || (holds[t[1]] = [])).push(t[2] || ''); return `<${t[1]}${t[3]}>`; }).join('');
        return { key, nums, holds };
    }
    const back = (say, l) => { const at = {}; return say.replace(/\{(\d+)\}/g, (m, n) => { var _a; return (_a = l.nums[n - 1]) !== null && _a !== void 0 ? _a : m; }).replace(/<([a-z][a-z0-9]*)(\/?)>/gi, (m, t, end) => { const n = at[t] = (at[t] || 0) + 1; return `<${t}${(l.holds[t] || [])[n - 1] || ''}${end}>`; }); };
    const words = key => /[A-Za-z\u00c0-\u024f]{2}/.test(key.replace(/<[^>]*>|&#?\w+;|\{\d+\}/g, ' '));
    let log = null, memo = new Map, held = null;
    function one(piece, tab) {
        const l = lift(piece);
        if (!words(l.key))
            return piece;
        if (log) {
            const e = log.get(l.key);
            if (e)
                e.n++;
            else
                log.set(l.key, { say: piece.replace(/\s+/g, ' ').trim(), at: T.at, n: 1 });
        }
        if (!tab)
            return piece;
        const say = tab[l.key];
        if (typeof say !== 'string' || !say) {
            T.miss.add(l.key);
            return piece;
        }
        return /^\s*/.exec(piece)[0] + back(say, l) + /\s*$/.exec(piece)[0];
    }
    function T(text, slots) {
        if (typeof text !== 'string' || !text)
            return text;
        const tab = table();
        let out = text;
        if (tab || log) {
            if (held !== tab || memo.size > 3000) {
                memo = new Map;
                held = tab;
            }
            out = log ? undefined : memo.get(text);
            if (out === undefined) {
                out = text.split(BLOCK).map((p, i) => i % 2 ? p : one(p, tab)).join('');
                memo.set(text, out);
            }
        }
        return slots ? out.replace(/\{([a-z]\w*)\}/gi, (m, k) => k in slots ? slots[k] : m) : out;
    }
    T.at = '';
    T.miss = new Set;
    T.whole = whole;
    if (doc && doc.addEventListener)
        doc.addEventListener('DOMContentLoaded', () => whole(doc.querySelector('main')));
    T.key = text => String(text).split(BLOCK).filter((p, i) => !(i % 2)).map(p => lift(p).key).filter(words);
    T.collect = () => log || (log = new Map);
    if (root.location && /[?&]words\b/.test(root.location.search))
        T.collect();
    if (typeof module !== 'undefined' && module.exports)
        module.exports = T;
    else
        root.T = T;
})(typeof window !== 'undefined' ? window : globalThis);
