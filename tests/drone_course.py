"""The 16-week drone course file and its two pages.  python tests/drone_course.py
Reads course-file/drone-course.imscc the way the course systems do, and checks the outline, the links, the charts, the answer keys and the points."""
import json, re, subprocess, sys, zipfile
from pathlib import Path
from lxml import etree, html
ROOT = Path(__file__).resolve().parent.parent; SITE = 'https://jarretaorcutt.github.io/hangar-five/'; bad = []
def ok(x, words): x or bad.append(words)
r = subprocess.run(['node', 'tools/course.mjs', '--check'], cwd=ROOT, capture_output=True, text=True, encoding='utf8'); ok(r.returncode == 0, 'out of date: ' + (r.stdout + r.stderr)[-300:])
z = zipfile.ZipFile(ROOT / 'course-file/drone-course.imscc'); names = z.namelist(); ok(z.testzip() is None and names[0] == 'imsmanifest.xml' and len(names) == len(set(names)), 'the zip is broken')
C = {'c': 'http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1', 'lom': 'http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource'}; Q = {'q': 'http://www.imsglobal.org/xsd/ims_qtiasiv1p2'}
m = etree.fromstring(z.read('imsmanifest.xml')); ids = [e.get('identifier') for e in m.iter() if e.get('identifier')]; ok(len(ids) == len(set(ids)), 'an identifier comes twice')
res = {e.get('identifier'): e for e in m.iterfind('.//c:resource', C)}; ok({f.get('href') for e in res.values() for f in e.iterfind('c:file', C)} == set(names) - {'imsmanifest.xml'}, 'files and manifest do not match')
boxes = m.find('.//c:organization/c:item', C).findall('c:item', C); titles = [b.findtext('c:title', namespaces=C) for b in boxes]; ok(len(boxes) == 17 and [t.split(':')[0] for t in titles[1:]] == [f'Week {i}' for i in range(1, 17)], f'the weeks: {titles}')
used = [i.get('identifierref') for i in m.iter('{%s}item' % C['c']) if i.get('identifierref')]; ok(sorted(used) == sorted(res), f'outline and file differ: {set(used) ^ set(res)}')
ok([k for k, e in res.items() if e.findtext('.//lom:intendedEndUserRole/lom:value', namespaces=C) == 'Instructor'] == ['p_guide'], 'only the teacher guide is for teachers')
def there(u): p = re.split('[#?]', u[len(SITE):])[0]; return (ROOT / (p or 'index.html')).is_file()
for n in (n for n in names if n.endswith('.html')):
    t = z.read(n).decode('utf8'); d = html.fromstring(t.encode()); ok(len(d.xpath('//h1')) == 1 and 'Jarret A. Orcutt' in t and not d.xpath('//script|//iframe|//form'), f'{n}: heading, author or a part Moodle takes out')
    ok(not re.search(r'undefined|null|NaN|\[object|[—–]|&amp;(amp|lt|deg|#)', re.sub(r'<style>.*?</style>', '', t, flags=re.S)), f'{n}: a word that should not be there')
    for a in d.xpath('//a'): ok(a.get('target') == '_blank' and (not a.get('href').startswith(SITE) or there(a.get('href'))), f'{n}: link {a.get("href")}')
links = [etree.fromstring(z.read(n)).find('{*}url').get('href') for n in names if n.startswith('l_')]; ok(len(links) == 16 and all(map(there, links)), f'{len(links)} links')
quizzes = [n for n in names if n[0] in 'qx']; ok(len(quizzes) == 16, f'{len(quizzes)} quizzes'); charts = json.loads((ROOT / 'tools/chart-questions.json').read_text('utf8')); total = 0
for n in quizzes:
    d = etree.fromstring(z.read(n)); items = d.xpath('//q:item', namespaces=Q); total += len(items); ok(len(items) == (60 if n[0] == 'x' else 10), f'{n}: {len(items)} questions'); pics = 0
    for it in items:
        s = lambda p: it.xpath(p, namespaces=Q); text = s('string(q:presentation/q:material/q:mattext)'); right = [s(f'string(.//q:respcondition[{i + 1}]//q:varequal)') for i, c in enumerate(s('.//q:respcondition')) if c.xpath('string(q:setvar)', namespaces=Q) == '100']; ok(len(right) == 1, f'{n}: no single right answer')
        ans = {l.get('ident'): l.xpath('string(q:material/q:mattext)', namespaces=Q) for l in s('.//q:response_label')}; ok(len(set(ans.values())) == 3, f'{n}: not three different choices: {text[:50]}')
        g = re.search(r'charts/([ab]\d+\.webp)', text)
        if g:
            pics += 1; ok((ROOT / 'course-file/charts' / g[1]).is_file(), f'no picture {g[1]}'); q = charts[g[1][0]][int(g[1][1:-5]) - 1]; ok(ans[right[0]] == q['o'][q['c']], f'{g[1]}: wrong answer key')
    if n[0] == 'x': ok(pics == 10, f'{n}: {pics} charts')
for f in ('drone-course.html', 'skills-check.html'):
    t = (ROOT / f).read_text('utf8'); d = html.fromstring(t.encode()); ok(len(d.xpath('//h1')) == 1 and not re.search(r'undefined|NaN|[—–]', t), f'{f}: words'); own = {e.get('id') for e in d.xpath('//*[@id]')}
    for a in d.xpath('//a/@href'):
        if a.startswith('http'): continue
        p, _, h = a.partition('#'); ok((ROOT / (p or f)).exists(), f'{f}: link {a}'); ok(not h or p not in ('', 'skills-check.html') or h in (own if p in ('', f) else {e.get('id') for e in html.parse(str(ROOT / p)).xpath('//*[@id]')}), f'{f}: no place {a}')
print('\n'.join(bad[:40]) or f'The drone course: 16 weeks, {len(quizzes)} quizzes, {total} questions, 20 charts, {len(names)} files. All checks passed.'); sys.exit(1 if bad else 0)
