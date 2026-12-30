"""The course file for Canvas, Moodle, Blackboard and Brightspace.  python tests/course.py
Reads course-file/hangar-five-course.imscc the way the course systems do. The rules come from the public import code of Moodle (backup/cc) and Canvas (lib/cc/importer/standard).
It checks the outline, every link, every page, and that each question still has the right answer and the right reasons of the site."""
import json, re, subprocess, sys, zipfile
from pathlib import Path
from lxml import etree, html
ROOT = Path(__file__).resolve().parent.parent; FILE = ROOT / 'course-file/hangar-five-course.imscc'; SITE = 'https://jarretaorcutt.github.io/hangar-five/'
bad = []
def ok(x, words): x or bad.append(words)
CP, QT = {'c': 'http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1', 'lom': 'http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource'}, {'q': 'http://www.imsglobal.org/xsd/ims_qtiasiv1p2'}
r = subprocess.run(['node', 'tools/course.mjs', '--check'], cwd=ROOT, capture_output=True, text=True, encoding='utf8'); ok(r.returncode == 0, 'the course file is out of date: ' + (r.stdout + r.stderr)[-300:])
z = zipfile.ZipFile(FILE); names = z.namelist(); ok(z.testzip() is None, 'the zip is broken'); ok(names[0] == 'imsmanifest.xml', 'the manifest is not first'); ok(len(names) == len(set(names)), 'a name comes twice')
ok(all(re.fullmatch(r'[a-z0-9_./-]+', n) for n in names), 'a file name that some systems cannot read')
raw = z.read('imsmanifest.xml'); m = etree.fromstring(raw)
# Moodle looks for this in the first 1,024 letters. Without it, it does not know the file.
ok('xmlns=http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1' in re.sub(r'[\s"\']', '', raw[:1024].decode()).lower(), 'Moodle would not recognize the file')
res = {e.get('identifier'): e for e in m.iterfind('.//c:resource', CP)}; ids = [e.get('identifier') for e in m.iter() if e.get('identifier')]; ok(len(ids) == len(set(ids)), 'an identifier comes twice')
listed = [f.get('href') for e in res.values() for f in e.iterfind('c:file', CP)]; ok(set(listed) == set(names) - {'imsmanifest.xml'}, f'files and manifest do not match: {set(listed) ^ (set(names) - {"imsmanifest.xml"})}')

# the outline, as Canvas makes modules and Moodle makes sections
rooted = m.findall('.//c:organization/c:item', CP); ok(len(rooted) == 1, 'more than one root'); boxes = rooted[0].findall('c:item', CP); ok(len(boxes) == 7 and not any(b.get('identifierref') for b in boxes), f'{len(boxes)} parts, wanted 7')
title = lambda e: e.findtext('c:title', namespaces=CP); used = [i.get('identifierref') for i in rooted[0].iter('{%s}item' % CP['c']) if i.get('identifierref')]
ok(set(used) == set(res), f'not in the outline: {set(res) - set(used)}  not in the file: {set(used) - set(res)}'); ok(len(used) == len(set(used)), 'something is in the outline twice')
lessons = [i for b in boxes for i in b.findall('c:item', CP) if not i.get('identifierref')]; ok(len(lessons) == 35, f'{len(lessons)} lessons')
for l in lessons: ok([i.get('identifierref')[0] for i in l.findall('c:item', CP)] == list('plqs'), f'{title(l)}: wanted page, 3D lesson, quiz, lab sheet')
hidden = [k for k, e in res.items() if e.findtext('.//lom:intendedEndUserRole/lom:value', namespaces=CP) == 'Instructor']; ok(hidden == ['p_guide'], f'only the teacher guide is for teachers, not {hidden}')

# pages: nothing that a course system takes out, and every link goes somewhere
def there(u):
    p, _, h = u[len(SITE):].partition('#'); f = ROOT / (p or 'index.html'); return f.is_file() and (not h or p in ('', 'lab-sheets.html', 'class.html') )
for n in (n for n in names if n.endswith('.html')):
    t = z.read(n).decode('utf8'); d = html.fromstring(t.encode()); ok(not d.xpath('//script|//iframe|//details|//form|//link|//*[@onclick]'), f'{n}: has parts that Moodle takes out'); ok(len(d.xpath('//h1')) == 1, f'{n}: needs one h1'); ok('Jarret A. Orcutt' in t, f'{n}: no author')
    ok(not re.search(r'undefined|null|NaN|\[object|[—–]|&amp;(amp|lt|deg)', re.sub(r'<style>.*?</style>', '', t, flags=re.S)), f'{n}: a word that should not be there')
    for a in d.xpath('//a'): ok(a.get('target') == '_blank' and (not a.get('href').startswith(SITE) or there(a.get('href'))), f'{n}: link {a.get("href")}')
    for i in d.xpath('//img'): ok('web/' + i.get('src') in names and i.get('alt'), f'{n}: picture {i.get("src")}')
links = [etree.fromstring(z.read(n)) for n in names if n.startswith('l_')]; ok(len(links) == 36 and all(there(l.find('{*}url').get('href')) for l in links), 'a link to a lesson that is not there')

# questions: read them as Moodle does, and compare them with the questions on the site
SRC = r'''import fs from 'node:fs';import vm from 'node:vm';const at=f=>import('file:///'+process.cwd().replace(/\\/g,'/')+'/'+f);const w={console};w.window=w;vm.createContext(w);const O=[];
for(const f of fs.readdirSync('extra')){vm.runInContext(fs.readFileSync('extra/'+f,'utf8'),w);for(const e of Object.values(w.Extra[f.slice(0,-3)].stops))for(const q of e.more||[])O.push([q.q,q.a[q.c],q.a,q.not,q.why,'q_'+f.slice(0,-3)])}
for(const q of (await at('js/questions.js')).Q)O.push([q[1],q[2][0],q[2],['',...q[5]],q[3],'x_part107']);for(const [f,n] of [['general','x_general'],['shop-ready','x_shop']])for(const q of (await at(`exam/${f}.js`)).Q)O.push([q.q,q.o[q.c],q.o,q.not,q.why,n]);console.log(JSON.stringify(O))'''
plain = lambda t: ' '.join(html.fromstring('<p>' + t + '</p>').text_content().split()) if t.strip() else ''
esc = lambda t: re.sub(r'&(?!\w+;)', '&amp;', t); site = {(o[5], plain(esc(o[0]))): o for o in json.loads(subprocess.run(['node', '--input-type=module', '-e', SRC], cwd=ROOT, capture_output=True, text=True, encoding='utf8', check=True).stdout)}
total, seen, place = 0, {}, [0, 0, 0]; quizzes = [n for n in names if n[0] in 'qx']; ok(len(quizzes) == 42, f'{len(quizzes)} quizzes')
for n in quizzes:
    d = etree.fromstring(z.read(n)); X = lambda e, p: e.xpath(p, namespaces=QT); items = X(d, '/q:questestinterop/q:assessment/q:section/q:item'); name = n.split('/')[0]; test = re.sub(r'_[abc]$', '', name) if name[0] == 'x' else name
    ok(len(items) == (10 if name[0] == 'q' else 40 if test == 'x_shop' else 60), f'{name}: {len(items)} questions')
    for it in items:
        total += 1; q = plain(X(it, 'string(q:presentation/q:material/q:mattext)')); o = site.get((test, q)); ok(o, f'{name}: not on the site: {q[:60]}'); ok((test, q) not in seen, f'{name}: also in {seen.get((test, q))}: {q[:60]}'); seen[test, q] = name
        if not o: continue
        fb = {f.get('ident'): plain(X(f, 'string(q:flow_mat/q:material/q:mattext)')) for f in X(it, 'q:itemfeedback')}; ans = [(l.get('ident'), plain(X(l, 'string(q:material/q:mattext)'))) for l in X(it, './/q:response_label')]; why = {plain(esc(a)): plain(esc(r)) for a, r in zip(o[2], o[3])}
        cond = X(it, 'q:resprocessing/q:respcondition'); right = [X(c, 'string(q:conditionvar/q:varequal)') for c in cond if X(c, 'string(q:setvar)') == '100']; general = [X(c, 'string(q:displayfeedback/@linkrefid)') for c in cond if c.get('continue').lower() == 'yes']
        ok(len(ans) == 3 and sorted(t for _, t in ans) == sorted(why), f'{name}: the choices changed: {q[:60]}'); ok(len(right) == 1 and dict(ans).get(right[0]) == plain(esc(o[1])), f'{name}: wrong answer key: {q[:60]}'); ok(general == ['general_fb'] and fb['general_fb'].startswith(plain(esc(o[4]))), f'{name}: no reason: {q[:60]}')
        for i, t in ans: ok(fb.get(i + '_fb') == (why[t] if i != right[0] else 'That is right.'), f'{name}: wrong feedback for “{t}”: {q[:60]}')
        place[[i for i, _ in ans].index(right[0])] += 1
ok(min(place) / total > .27, f'the right answer is in one place too often: {place}')
# what the page about the file says
page = (ROOT / 'course-file.html').read_text('utf8') if (ROOT / 'course-file.html').is_file() else ''; ok(f'{total} questions' in page and '35 lessons' in page and '7 practice tests' in page, f'course-file.html does not say 35 lessons, 7 practice tests, {total} questions'); ok(FILE.stat().st_size < 3e6, 'the file is too big')
print('\n'.join(bad[:40]) or f'The course file: 35 lessons, {len(quizzes)} quizzes, {total} questions (right answer first, second, third: {place}), {len(names)} files. All checks passed.'); sys.exit(1 if bad else 0)
