"""Runs a class from the link to the report, the way a teacher and two students would, and a lesson inside a make-believe course system.

Serve the site folder, then run:  python tests/teach.py http://127.0.0.1:8707/
Needs Playwright for Python and Chrome. Pictures go to .claude/build/shots/teach-*.png when you add the word  pictures.

The course system in here is a fake: one page with an object called API that answers like SCORM 1.2 and writes down every call. It stands on localhost and the lesson on 127.0.0.1,
so for the browser they are two different sites, as they are in a real school.
"""
import base64, contextlib, io, json, re, sys, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
BASE = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8706/')
PICTURES = 'pictures' in sys.argv
BUILD = ROOT / '.claude' / 'build'
SHOTS = BUILD / 'shots'
SCORM = BUILD / 'scorm'
if (BUILD / 'slot.py').is_file():
    sys.path.insert(0, str(BUILD)); from slot import slot
else:
    slot = contextlib.nullcontext
CREDIT = 'Designed by Jarret A. Orcutt, instructional designer'
PAGES = ['class.html', 'report.html', 'lab-sheets.html', 'schools.html', 'grade.html']

FAKE = '''<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fake course system</title><style>html,body{height:100%;margin:0}iframe{width:100%;height:96%;border:0}</style></head>
<body><b>Fake course system for tests</b><script>
// Answers like SCORM 1.2 and keeps every call. ?student=a keeps one grade book for each student. ?mode=browse is a preview.
var q=new URLSearchParams(location.search),K='fake-scorm-'+(q.get('student')||'a'),D=JSON.parse(localStorage.getItem(K)||'{}'),CALLS=[],on=false,dirty={};
var READ=/^cmi\\.(core\\.(student_id|student_name|lesson_location|credit|lesson_status|entry|score\\.raw|score\\.min|score\\.max|total_time|lesson_mode)|suspend_data|launch_data)$/,WRITE=/^cmi\\.(core\\.(lesson_location|lesson_status|exit|session_time|score\\.raw|score\\.min|score\\.max)|suspend_data)$/;
function good(k,v){if(!WRITE.test(k))return false;if(/score/.test(k))return v!==''&&v>=0&&v<=100;if(/status/.test(k))return /^(passed|completed|failed|incomplete|browsed)$/.test(v);if(/exit/.test(k))return /^(time-out|suspend|logout|)$/.test(v);if(/time/.test(k))return /^\\d{2,4}:\\d\\d:\\d\\d(\\.\\d{1,2})?$/.test(v);if(/suspend/.test(k))return v.length<=4096;return true}
window.API={LMSInitialize:function(s){CALLS.push(['init',s]);if(on||s!=='')return'false';on=true;return'true'},
LMSGetValue:function(k){CALLS.push(['get',k]);if(!on||!READ.test(k))return'';if(k==='cmi.core.lesson_mode')return q.get('mode')||'normal';if(k==='cmi.core.credit')return'credit';return D[k]||(k==='cmi.core.lesson_status'?'not attempted':'')},
LMSSetValue:function(k,v){var ok=on&&typeof v==='string'&&good(k,v);CALLS.push(['set',k,v,ok]);if(ok)dirty[k]=v;return String(ok)},
LMSCommit:function(){CALLS.push(['commit']);Object.assign(D,dirty);dirty={};localStorage.setItem(K,JSON.stringify(D));return String(on)},
LMSFinish:function(){CALLS.push(['finish']);Object.assign(D,dirty);localStorage.setItem(K,JSON.stringify(D));on=false;return'true'},LMSGetLastError:function(){return'0'},LMSGetErrorString:function(){return''},LMSGetDiagnostic:function(){return''}};
</script><iframe src="scorm/index.html" allow="fullscreen; autoplay"></iframe></body></html>'''
SAMPLE = {'goal': 'Read a steel rule to one sixty-fourth of an inch.', 'time': '30 minutes', 'need': ['A steel rule', 'Five parts with a letter on each'], 'safety': ['Wear safety glasses.', 'Watch for sharp edges.'], 'steps': [f'Measure part {c}. Write it down: ______ in.' for c in 'ABCDEF'], 'check': ['Each number has a unit'], 'turnIn': 'This sheet.'}


def main(p):
    browser = p.chromium.launch(channel='chrome')
    errors = []
    def context(**k):
        c = browser.new_context(viewport={'width': 1360, 'height': 820}, accept_downloads=True, reduced_motion='reduce', **k)
        c.on('page', watch); return c
    def watch(page):
        page.on('pageerror', lambda e: errors.append(f'{page.url[:80]}: {e}'))
        page.on('console', lambda m: errors.append(f'{page.url[:80]}: {m.text}') if m.type == 'error' and 'ERR_FILE_NOT_FOUND' not in m.text and '404' not in m.text else None)   # an exam or a sheet that is not built yet
        page.on('request', lambda r: errors.append(f'asks another site: {r.url}') if not re.match(r'(data:|blob:|http://(127\.0\.0\.1|localhost)[:/])', r.url) else None)

    # ---------- the teacher picks work ----------
    staff = context(); t = staff.new_page(); t.goto(BASE + 'class.html'); t.wait_for_selector('.pickRow')
    lessons = t.evaluate("import('/js/catalog.js').then(m=>m.BAYS.flatMap(b=>b.lessons))"); first = lessons[0] if not any(l['id'] == 'harness' for l in lessons) else next(l for l in lessons if l['id'] == 'harness'); slug = first['id']
    assert 'Pick at least one' in t.locator('.linkCard').inner_text()
    t.check(f'input[value={slug}]'); t.check('input[value="x.part107"]'); t.fill('#cname', 'Period 3 <b>&'); t.fill('#cdue', '2027-01-15')
    link = t.locator('.linkCard input').input_value(); assert link.startswith(BASE + 'class.html#list=') and 'due=2027-01-15' in link, link
    assert t.locator('.cardName').inner_text() == 'Period 3 <b>&'
    assert t.evaluate("(l)=>{const q=QR.make(l);return q.size>20&&document.querySelectorAll('.qrBox svg path').length===2}", link)
    t.locator('.qrBox').screenshot(path=str(SHOTS / 'teach-qr.png')) if PICTURES else None

    # ---------- two students do it. The answers go through window.Record, the way rig/play.js writes them ----------
    def student(name, wrong, end=True):
        c = context(); s = c.new_page(); s.goto(link); s.wait_for_selector('.work li')
        assert s.locator('h1').inner_text() == 'Period 3 <b>&' and s.locator('.work li').count() == 2 and 'Not started' in s.locator('.work').inner_text() and 'January 15' in s.locator('.due').inner_text()
        assert not s.locator('.pickRow').count()
        s.evaluate('''async([slug,wrong,end])=>{const {BAYS}=await import('/js/catalog.js'),l=BAYS.flatMap(b=>b.lessons).find(l=>l.id===slug),k=Object.keys(l.skills),{stepCode}=await import('/js/classwork.js');
          const name=t=>t.toLowerCase().replace(/<[^>]+>|['’]/g,'').replace(/&amp;/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),r=Record.begin({kind:'lesson',ref:slug,title:l.t,of:l.tasks});
          l.steps.slice(0,end?99:4).forEach((s,i)=>r.answer({id:slug+'/'+name(s),skill:k[Math.min(k.length-1,Math.floor(i*k.length/l.steps.length))],ok:!wrong.includes(i),tries:wrong.includes(i)?3:1}));if(end)r.end();
          localStorage.setItem('hangar-five-v1',JSON.stringify({stats:{best:73}}))}''', [slug, wrong, end])
        s.reload(); s.wait_for_selector('.work li'); s.fill('#sname', name) if name else None
        return s
    n = len(first['steps'])
    a = student('=HYPERLINK("http://x")<img src=x onerror=alert(1)>', [0, 2]); said = a.locator('.work').inner_text()
    assert f'{round(100 * (n - 2) / n)} percent right the first time' in said and 'Best score: 73 percent' in said, said
    a.click('text=Make my report link'); report_a = a.locator('#rlink').input_value(); assert '/report.html#r=' in report_a and len(report_a) < 3000, len(report_a)
    b = student('Ana Núñez', [2], end=False); assert f'4 of {first["tasks"]} steps answered' in b.locator('.work').inner_text()
    with b.expect_download() as d: b.click('text=Save it as a file')
    file_b = Path(d.value.path()); assert d.value.suggested_filename.startswith('hangar-five-report-ana-nunez-'), d.value.suggested_filename
    with b.expect_download() as d2: b.evaluate('Record.download()')
    study = Path(d2.value.path()).read_text('utf8')
    if PICTURES: a.evaluate('scrollTo(0,0)'); shot(a, 'student')

    # ---------- the teacher reads them ----------
    r = staff.new_page(); r.on('dialog', lambda x: errors.append('a report ran code')); r.goto(BASE + 'report.html'); r.wait_for_selector('#add')
    r.fill('#paste', f'Hi! Here is mine:\n{report_a}\nThanks'); r.click('#add'); r.wait_for_selector('.student')
    assert r.locator('.student img').count() == 0 and '<img' in r.locator('.student h2').inner_text()
    rows = r.locator('.student table').first.locator('tbody tr').all_inner_texts(); assert len(rows) == n and 'No, 3 tries' in rows[0] and 'Yes' in rows[1] and 'No, 3 tries' in rows[2], rows[:3]
    r.set_input_files('#files', {'name': 'b.txt', 'mimeType': 'text/plain', 'buffer': file_b.read_bytes()}); r.wait_for_function("document.querySelectorAll('.student').length===2")
    grid = r.locator('.grid').inner_text(); assert 'Ana Núñez' in grid and 'Started' in grid and '73%' in grid, grid
    step3 = r.locator('#out section:not(.student) tbody tr').nth(2).inner_text(); assert '0 of 2' in step3 and 'Ana' in step3, step3
    assert r.locator('text=Skills that need another lesson').count() == 1
    r.fill('#paste', report_a); r.click('#add'); r.wait_for_timeout(200); assert r.locator('.student').count() == 2   # the same report again
    for sel, rows_want in (('Save the scores', 3), ('Save every step', None)):
        with r.expect_download() as d: r.click(f'text={sel}')
        import csv as C
        got = list(C.reader(io.StringIO(Path(d.value.path()).read_text('utf-8-sig')))); assert len({len(x) for x in got}) == 1 and (not rows_want or len(got) == rows_want), got[:3]
        assert not any(c[:1] in '=+-@' for x in got for c in x if c), 'a cell could run as a formula'
    if PICTURES: r.evaluate("document.querySelectorAll('details').forEach(d=>d.open=false);scrollTo(0,0)"); shot(r, 'report')

    # ---------- broken and hostile reports ----------
    pay = json.loads(base64.urlsafe_b64decode(report_a.split('#r=')[1] + '=' * (-len(report_a.split('#r=')[1]) % 4)))
    def paste(x): r.click('text=Clear the page') if r.locator('text=Clear the page').count() else None; r.fill('#paste', x if isinstance(x, str) else json.dumps(x)); r.click('#add'); r.wait_for_timeout(150); return r.locator('main').inner_text()
    assert 'not complete' in paste(report_a[:-40]); assert 'not a Hangar Five report' in paste('hello') and 'not a Hangar Five report' in paste('{"a":1}') and 'not a Hangar Five report' in paste('[]')
    bad = json.loads(json.dumps(pay)); bad['work'][0]['steps'] = re.sub('-', '+', bad['work'][0]['steps']); assert 'changed or damaged' in paste(bad)
    evil = {'hangarfive': 'report', 'v': 1, 'id': {}, 'name': ['x'], 'cls': None, 'made': 'x', 'list': ['__proto__', 'constructor', 5, slug], 'skills': {'__proto__': [1, 2, 3], 'zz-01': [1, 1, 1]}, 'work': [None, 5, {'k': '__proto__'}, {'k': 'constructor'}, {'k': slug, 'end': 1, 'score': 1e99, 'used': -5, 'tries': 'NaN', 'on': 1e30, 'steps': '<script> zzzz+1 ' + 'a' * 9000}, {'k': 'x.part107', 'end': 1, 'best': -4, 'score': 900}]}
    said = paste(evil); assert 'NaN' not in said and 'undefined' not in said and '100%' in said and 'left out' in said, said
    assert first['t'] in paste(study), 'the study file of a lesson does not open'

    # ---------- an exam with a bank, when one is there: answered on its own page, then reported ----------
    e = context().new_page(); e.goto(BASE + 'class.html'); e.wait_for_selector('.pickRow')
    for ex in [k for k in e.evaluate("[...document.querySelectorAll('.pickRow input')].map(x=>x.value)") if k.startswith('x.') and k != 'x.part107']:
        e.goto('about:blank'); e.goto(BASE + f'class.html#list={ex}&name=Exam'); e.locator('.work a').click(); e.click('text=Take the test'); e.locator('.exam .opt input, fieldset input').first.check()
        e.click('text=Finish the test'); e.click('text=Finish anyway'); e.click('text=Back to your class list'); e.wait_for_selector('.work li.done')
        e.click('text=Make my report link'); said = paste(e.locator('#rlink').input_value()); areas = r.locator('.student table tbody tr').count(); assert areas > 1 and 'Skills that need another lesson' in said and 'changed or damaged' not in said, (ex, said)

    # ---------- the made-up class, and print ----------
    r.click('text=Clear the page'); r.click('#sample'); r.wait_for_selector('.student'); assert 'made up' in r.locator('#out').inner_text() and r.locator('.student').count() == 6
    if PICTURES: shot(r, 'class')
    r.pdf(path=str(SHOTS / 'teach-report.pdf')) if PICTURES else None

    # ---------- lab sheets: a sample sheet, a lesson without a sheet, and one page each ----------
    l = staff.new_page()
    cat = (ROOT / 'js/catalog.js').read_text('utf8') + "\nBAYS[0].lessons.push({id:'sample-sheet',t:'Read a steel rule',goal:'',time:'',steps:[],tasks:0,skills:{}},{id:'no-such-lesson',t:'Nothing here',goal:'',time:'',steps:[],tasks:0,skills:{}});"
    l.route('**/js/catalog.js', lambda x: x.fulfill(body=cat, content_type='text/javascript'))
    l.route('**/extra/sample-sheet.js', lambda x: x.fulfill(body='window.Extra=Object.assign(window.Extra||{},{"sample-sheet":{sheet:' + json.dumps(SAMPLE) + '}});', content_type='text/javascript'))
    l.goto(BASE + 'lab-sheets.html'); l.wait_for_selector('html[data-ready]', state='attached'); names = l.locator('.sheet h2').all_inner_texts(); assert 'Read a steel rule' in names and 'Nothing here' not in names, names
    l.emulate_media(media='print'); assert all(l.locator('.sheet h2').nth(i).is_visible() for i in range(len(names))), 'a printed sheet has no title'; l.emulate_media(media='null')
    assert all(CREDIT in x for x in l.locator('.sheet').all_inner_texts())
    pdf = l.pdf(prefer_css_page_size=True); (SHOTS / 'teach-sheets.pdf').write_bytes(pdf) if PICTURES else None; pages = len(re.findall(rb'/Type\s*/Page[^s]', pdf)); assert pages == len(names), f'{len(names)} sheets print on {pages} pages'
    l.goto(BASE + 'lab-sheets.html#sample-sheet'); l.wait_for_function("document.querySelectorAll('.sheet').length===1")

    # ---------- the course file ----------
    t.bring_to_front(); t.select_option('#csco', slug)
    with t.expect_download() as d: t.click('text=Make the lesson file')
    assert d.value.suggested_filename == f'hangar-five-{slug}.zip'; z = zipfile.ZipFile(d.value.path()); assert z.testzip() is None and sorted(z.namelist()) == ['course.js', 'imsmanifest.xml', 'index.html'], z.namelist()
    ns = {'c': 'http://www.imsproject.org/xsd/imscp_rootv1p1p2', 'a': 'http://www.adlnet.org/xsd/adlcp_rootv1p2'}; m = ET.fromstring(z.read('imsmanifest.xml'))
    res = m.find('.//c:resource', ns); item = m.find('.//c:item', ns); org = m.find('c:organizations', ns)
    assert m.find('.//c:schemaversion', ns).text == '1.2' and res.get('{%s}scormtype' % ns['a']) == 'sco' and item.get('identifierref') == res.get('identifier') and org.get('default') == org.find('c:organization', ns).get('identifier')
    assert res.get('href') == 'index.html' and {f.get('href') for f in res.findall('c:file', ns)} == {'index.html', 'course.js'} and 'https://jarretaorcutt.github.io/hangar-five/grade.html' in z.read('course.js').decode()
    # The same file again, but for this server.
    SCORM.mkdir(parents=True, exist_ok=True)
    for f in t.evaluate("([s,site])=>import('/js/classwork.js').then(m=>Pack.make(m.find(s),{site}).files)", [slug, BASE]): (SCORM / f['name']).write_text(f['text'], 'utf8')
    (BUILD / 'scorm-fake.html').write_text(FAKE, 'utf8'); lms = BASE.replace('127.0.0.1', 'localhost') + '.claude/build/scorm-fake.html'
    school = context()
    def visit(q=''):
        x = school.new_page(); x.goto(lms + q); x.wait_for_function('typeof CALLS!=="undefined"&&CALLS.length>3'); fr = None
        for _ in range(120):
            fr = next((f for f in x.frames if f'/lessons/{slug}.html' in f.url), None)
            if fr and fr.evaluate('!!(window.Rig&&Rig.current&&Rig.current.api)'): break
            x.wait_for_timeout(250)
        assert fr, 'the lesson did not open inside the course'; x.wait_for_timeout(500); return x, fr
    do = '''([slug,wrong,upto])=>{const r=Record.open('lesson',slug)||Record.begin({kind:'lesson',ref:slug,title:Rig.current.L.title,of:Rig.current.L.stops.length});Rig.current.L.stops.slice(0,upto).forEach((s,i)=>r.answer({id:slug+'/'+Rig.slug(s.title),skill:Extra[slug].stops[s.title].skill,ok:!wrong.includes(i),tries:wrong.includes(i)?2:1}));if(upto>90)r.end()}'''
    book = "JSON.parse(localStorage.getItem('fake-scorm-'+(q.get('student')||'a')))"
    x, fr = visit(); assert x.evaluate("CALLS.filter(c=>c[0]==='init').length") == 1
    assert fr.evaluate('innerHeight') > 700, 'the lesson is cut off inside the course'
    fr.evaluate(do, [slug, [1], 5]); x.wait_for_function(f"({book}['cmi.suspend_data']||'').includes('/')"); g = x.evaluate(book); assert g['cmi.core.lesson_status'] == 'incomplete' and 'cmi.core.score.raw' not in g, g
    if PICTURES: x.screenshot(path=str(SHOTS / 'teach-scorm.png'))
    x.close()
    x, fr = visit('?student=b'); assert fr.evaluate(f"Record.tries({{kind:'lesson',ref:'{slug}'}}).length") == 0, 'the work of student a counts for student b'
    fr.evaluate(do, [slug, [], 3]); x.wait_for_function(f"({book}['cmi.suspend_data']||'').includes('/')"); x.close()
    x, fr = visit(); assert fr.evaluate(f"Record.open('lesson','{slug}').data.items.length") == 5, 'student a cannot go on'
    fr.evaluate(do, [slug, [1], 99]); x.wait_for_function(f"{book}['cmi.core.score.raw']"); g = x.evaluate(book); want = str(round(100 * (n - 1) / n)); assert g['cmi.core.score.raw'] == want and g['cmi.core.lesson_status'] == 'completed', g
    assert x.evaluate("CALLS.filter(c=>c[0]==='set'&&!c[3])") == [] and not x.evaluate("CALLS.some(c=>/student/.test(c[1]))"), 'a call the course system would refuse, or a question about the student'
    top = next(f for f in x.frames if '/grade.html' in f.url); assert f'{want} percent, is in your course' in top.locator('#bar').inner_text()
    fr.evaluate(f"()=>{{const r=Record.begin({{kind:'lesson',ref:'{slug}',title:'x',of:2}});r.answer({{id:'{slug}/a',ok:false}});r.answer({{id:'{slug}/b',ok:true}});r.end()}}"); x.wait_for_timeout(700); assert x.evaluate(book)['cmi.core.score.raw'] == want and 'keeps your best score' in top.locator('#bar').inner_text(); x.close()
    x, fr = visit('?student=c&mode=browse'); fr.evaluate(do, [slug, [], 99]); x.wait_for_timeout(700); g = x.evaluate(book) or {}; assert g.get('cmi.core.lesson_status') == 'browsed' and 'cmi.core.score.raw' not in g, g; x.close()

    # ---------- every page: the credit, the head, no scripts inside, nothing too wide, light and dark ----------
    for size, tag in (((1360, 820), 'wide'), ((390, 844), 'phone')):
        for scheme in ('light', 'dark'):
            c = context(color_scheme=scheme); q = c.new_page(); q.set_viewport_size({'width': size[0], 'height': size[1]})
            for f in PAGES + [link[len(BASE):]]:
                q.goto('about:blank'); q.goto(BASE + f); q.wait_for_timeout(500); who = (f[:20], tag, scheme)
                assert CREDIT in q.locator('body').inner_text(), who
                assert q.evaluate("document.querySelector('meta[name=author]').content==='Jarret A. Orcutt'&&!!document.querySelector('link[rel=canonical]')&&![...document.scripts].some(s=>!s.src)"), who
                over = q.evaluate('document.documentElement.scrollWidth-innerWidth'); assert over <= 0, (*who, f'{over}px too wide')
                if PICTURES: shot(q, f'{"list" if "list=" in f else f[:-5]}-{tag}-{scheme}')
            if tag == 'phone':
                q.goto(BASE + 'report.html'); q.click('#sample'); q.wait_for_selector('.student'); assert q.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0
                if PICTURES: shot(q, f'made-up-phone-{scheme}')
            c.close()
    assert not errors, '\n'.join(errors[:10])
    browser.close(); print('teach: all passed.', slug, 'link', len(link), 'report link', len(report_a), 'letters')


def shot(page, name):
    SHOTS.mkdir(parents=True, exist_ok=True); page.screenshot(path=str(SHOTS / f'teach-{name}.png'), full_page=True)


with slot():
    with sync_playwright() as p: main(p)
