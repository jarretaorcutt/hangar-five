"""What has to be true before Hangar Five is published. Run it from anywhere:  python tests/release.py
It reads the files and opens nothing on the web. It takes a few seconds. tests/play.py plays the lessons."""
import hashlib
import json, re, subprocess, sys
from html.parser import HTMLParser
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
CREDIT = 'Designed by Jarret A. Orcutt, instructional designer'
bad = []
def check(ok, words):
    if not ok: bad.append(words)
read = lambda p: (ROOT / p).read_text('utf8')
tracked = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
files = [f for f in tracked if f and (ROOT / f).is_file()]
code = [f for f in files if f.endswith(('.js', '.mjs', '.html', '.css', '.md', '.cff', '.yml', '.xml', '.toml')) or f == 'LICENSE']
own = [f for f in code if not f.startswith(('vendor/', 'js/vendor/', 'tests/'))]

# The name on it. Google's own check file has to stay exactly as Google made it.
pages = [f for f in files if f.endswith('.html') and not f.startswith('google')]
for f in pages:
    t = read(f)
    check(CREDIT in t, f'{f}: the credit is missing')
    check('<meta name="author" content="Jarret A. Orcutt">' in t, f'{f}: no author in the head')
    check('http-equiv' not in t and not re.search(r'<script(?![^>]*\bsrc=)(?![^>]*ld\+json)', t), f'{f}: a script inside the page, which netlify.toml does not allow')
for f in ('js/ui.js', 'rig/play.js'): check(CREDIT in read(f), f'{f}: the credit is missing')
check((ROOT / 'googlea0e80dc8b314f52e.html').is_file(), 'the Google check file is gone')
check('All rights reserved' in read('LICENSE') and 'Jarret A. Orcutt' in read('LICENSE'), 'LICENSE: the terms or the name are missing')
check('Orcutt' in read('CITATION.cff') and 'Orcutt' in read('README.md'), 'the citation or the README does not name the author')

# Both sites live on one address, so a saved name of the other one would mix up progress.
for f in own:
    t = read(f)
    if f.startswith(('rig/', 'js/', 'course/', 'extra/', 'lessons/')): check('frostline' not in t.lower(), f'{f}: still names the other site')
    check(not any(hashlib.sha256(w.encode()).hexdigest()[:16] == 'be3f98e97d4658c3' for w in set(re.findall(r'\b[A-Z]{4}\b', t))), f'{f}: names a school that must not be named')
    check(not re.search(r'[\w.]+@(gmail|reconnect180)\.', t), f'{f}: a private address')

# The practice test has the shares the testing company published: PSI bulletin, September 29, 2025, page 4.
q = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {pathToFileURL} from 'node:url';const m=await import(pathToFileURL(process.argv[1]));console.log(JSON.stringify([m.AREAS,Object.values(m).find(Array.isArray)]))", str(ROOT / 'js/questions.js')], capture_output=True, text=True, encoding='utf8', check=True).stdout)
areas, bank = q
want = {'r': (29, 48), 'a': (12, 20), 'w': (3, 5), 'l': (1, 2), 'o': (15, 25)}
check({k: tuple(v[1:3]) for k, v in areas.items()} == want, f'the practice test has the wrong shares: {areas}')
check(sum(v[1] for v in areas.values()) == 60, 'the practice test does not have 60 questions')
kind = [next((x for x in (e if isinstance(e, list) else e.values()) if x in want), None) for e in bank]
for k, (n, _) in want.items(): check(kind.count(k) >= n, f'only {kind.count(k)} questions for area {k}, and the test needs {n}')

# Every link inside the site leads somewhere.
class Links(HTMLParser):
    def __init__(s): super().__init__(); s.out, s.ids = [], set()
    def handle_starttag(s, tag, a):
        a = dict(a); s.ids.add(a.get('id'))
        for k in ('href', 'src'):
            if a.get(k): s.out.append(a[k])
for f in pages:
    p = Links(); p.feed(read(f))
    for l in p.out:
        if re.match(r'(https?:|data:|mailto:|#|$)', l): continue
        l = l.split('#')[0].split('?')[0]; to = ROOT / l[len('/hangar-five/'):] if l.startswith('/hangar-five/') else (ROOT / f).parent / l   # 404.html has to work from any depth
        check((to / 'index.html' if to.is_dir() else to).is_file(), f'{f}: {l} leads nowhere')
site = read('sitemap.xml')
for f in pages:
    if f not in ('index.html', '404.html'): check(f'/hangar-five/{f}<' in site, f'{f}: not in sitemap.xml')

# The lessons: the written page is up to date, and every step has a source, a skill and one more question.
r = subprocess.run(['node', str(ROOT / 'tools/lesson.mjs'), '--check'], capture_output=True, text=True)
check(r.returncode == 0, 'run node tools/lesson.mjs: ' + r.stdout.strip() + r.stderr.strip()[-300:])
for f in (f for f in files if f.startswith('extra/')):
    d = json.loads(subprocess.run(['node', '-e', f'globalThis.window=globalThis;require({json.dumps(str(ROOT / f))});console.log(JSON.stringify([Extra,Sources,Skills]))'], capture_output=True, text=True, encoding='utf8', check=True).stdout)
    for lesson in d[0].values():
        for title, s in lesson['stops'].items():
            check(s.get('src') and s.get('skill') in d[2] and s.get('more'), f'{f}, {title}: a source, a skill or the follow-up is missing')
            for m in s['more']: check(len(m['a']) == len(m['not']) and m['not'][m['c']] == '' and all(n for i, n in enumerate(m['not']) if i != m['c']), f'{f}, {title}: the reasons do not fit the answers')
            for i, _ in s['src'] + s.get('deep', {}).get('src', []) + [x for m in s['more'] for x in m['src']]: check(i in d[1], f'{f}, {title}: unknown source {i}')
for f in files:
    if f.endswith(('.js', '.mjs')) and not f.startswith(('js/vendor/', 'vendor/', 'tests/')):
        x = subprocess.run(['node', '--check', str(ROOT / f)], capture_output=True, text=True); check(x.returncode == 0, f'{f}: {x.stderr[:200]}')

print('\n'.join(bad) or f'Ready: {len(pages)} pages, {len(bank)} test questions, all checks passed.')
sys.exit(1 if bad else 0)
