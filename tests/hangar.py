"""The menu, the 3D hangar, the drone that follows the mouse and the lab cards.  python tests/hangar.py [url]
On a computer, a phone and a phone on its side: every bench opens, the picture is big enough to use, and nothing runs off the screen."""
import sys, os, re, json
from playwright.sync_api import sync_playwright
BASE = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8706/')
bad = []
def ok(x, words): x or bad.append(words)
BENCH = ['Career map', 'Drone pilot test', 'Assembly and structures', 'Drone workshop', 'Aircraft', 'Solder and wire lab', 'Quality shop']
GO = {'Career map': '#pathways', 'Drone pilot test': '#drone-test', 'Assembly and structures': 'lessons.html#structures', 'Drone workshop': '#workshop', 'Aircraft': 'lessons.html#aircraft', 'Solder and wire lab': '#solder', 'Quality shop': '#quality'}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    def page(name, w, h, touch=False):
        q = b.new_context(viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch).new_page(); q.on('pageerror', lambda e: bad.append(f'{name}: {e}')); q.on('console', lambda m: m.type == 'error' and bad.append(f'{name}: {m.text}')); return q
    side = 'document.documentElement.scrollWidth-innerWidth'
    # every page has the menu, and every link in it leads to a page that is there
    pages = [f for f in os.listdir('.') if f.endswith('.html') and '<header' in open(f, encoding='utf8').read()] + ['lessons/torque.html']
    ok(all('js/menu.js' in open(f, encoding='utf8').read() for f in pages), 'menu: a page has no menu')
    q = page('menu', 390, 780, True); links = set()
    for f in ('', 'lessons.html', 'class.html', 'about.html', 'lessons/torque.html'):
        q.goto(BASE + f); q.wait_for_selector('.brand[aria-expanded=false]'); ok(not q.locator('.tools').is_visible() and not q.locator('body>header>nav:not(#menu)').first.is_visible() if q.locator('body>header>nav').count() else True, f'menu {f}: the old links are still in the header')
        q.tap('.brand'); q.wait_for_selector('#menu a'); ok(q.locator('.brand').get_attribute('aria-expanded') == 'true', f'menu {f}: does not say that it is open'); T = []; n = q.locator('#menu button[aria-expanded]').count(); ok(n == 9, f'menu {f}: {n} groups, not five schools and four more')
        for k in range(n):
            g = q.locator('#menu button[aria-expanded]').nth(k)
            if g.get_attribute('aria-expanded') == 'false': g.tap()
            q.wait_for_timeout(120); q.wait_for_function("document.querySelector('#menu').getAnimations({subtree:true}).every(a=>a.playState!=='running')"); ok(q.locator('#menu button[aria-expanded=true]').count() == 1, f'menu {f}: more than one group is open')
            r = q.evaluate("[...document.querySelectorAll('#menu a,#menu button')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [e.textContent,e.href||'',r.left>=0&&r.right<=innerWidth+1&&r.height>=44]})"); ok(all(x[2] for x in r), f'menu {f}: too small or off the screen'); links |= {x[1] for x in r if x[1]}; now = [x[0] for x in r]; ok(len(now) == len(set(now)), f'menu {f}: a name twice {now}'); T += now
        ok({'Front page', 'All lessons', 'Aircraft Mechanic School', 'Engines and propellers', 'Mechanic Airframe practice test', '3D hangar', 'Passport', 'Teach', 'Career map', 'Quality shop', 'FAA Part 107 practice test', '16-week drone course', 'Accessibility'} <= set(T), f'menu {f}: {T}'); ok(q.evaluate(side) <= 0, f'menu {f}: scrolls sideways')
        q.tap('.brand') if f else q.keyboard.press('Escape'); q.wait_for_timeout(100)
    for u in links:
        p, _, i = u.partition('#')
        if i and p.endswith('.html'): ok(f'id="{i}"' in q.request.get(p).text(), f'menu: {u} leads to no place on the page')
    for u in {u.split('#')[0] for u in links}: ok(q.request.get(u).ok, f'menu: {u} is not there')
    q.close(); q = page('menu keys', 1366, 768); q.goto(BASE + 'lessons.html'); q.wait_for_selector('.brand[aria-expanded]'); q.focus('.brand'); q.keyboard.press('Enter'); ok(q.evaluate('document.activeElement.textContent') == 'Front page', 'menu: the keyboard does not get in'); q.keyboard.press('ArrowDown'); q.keyboard.press('ArrowDown'); ok(q.evaluate('document.activeElement.textContent') == 'Drone School', 'menu: the arrow keys do nothing'); q.keyboard.press('Escape'); ok(not q.locator('#menu').is_visible() and q.evaluate("document.activeElement.className") == 'brand', 'menu: Escape does not go back to the name'); q.close()
    # the hangar
    for name, w, h, touch in (('computer', 1366, 768, False), ('phone', 390, 780, True), ('small phone', 360, 640, True), ('phone on its side', 780, 360, True)):
        q = page('hangar ' + name, w, h, touch); q.goto(BASE + '#hangar'); q.wait_for_selector('.dock a'); q.wait_for_function("import('./js/engine.js').then(m=>m.current()?.stops?.length===7)", timeout=30000); q.wait_for_timeout(900)
        r = q.evaluate("(()=>{const r=document.querySelector('#stage canvas').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect(),s=[...document.querySelectorAll('.dock a')].map(a=>a.getBoundingClientRect().height);return [r.width/innerWidth,(d.top-r.top)/innerHeight,Math.min(...s),d.bottom-innerHeight]})()"); ok(r[0] > .99 and r[1] > .48 and r[2] >= 60 and r[3] < 1, f'hangar {name}: the picture is too small or covered {r}'); ok(q.evaluate(side) <= 0, f'hangar {name}: scrolls sideways')
        ok([x.strip() for x in q.locator('.dock b').all_inner_texts()] == BENCH, f'hangar {name}: the benches'); shot = q.evaluate("import('./js/engine.js').then(async m=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d'),i=new Image;i.src=m.snap();await i.decode();g.drawImage(i,0,0,64,64);const d=g.getImageData(0,0,64,64).data;let s=0,n=0;for(let k=0;k<d.length;k+=4){const v=d[k]+d[k+1]+d[k+2];s+=v;n+=v>330}return [s/4096/3,n/4096]})"); ok(12 < shot[0] < 150 and shot[1] > .004, f'hangar {name}: the picture is black or white {shot}')
        if not touch: ok(all(0 < x < w for x in q.evaluate("import('./js/engine.js').then(m=>{const w=m.current();return w.stops.map(s=>m.project([s.x,2.6,s.z],w)[0])})")), f'hangar {name}: a bench starts off the screen')
        for i, n in enumerate(BENCH):
            a = q.locator('.dock a').nth(i)
            if touch and not i: q.evaluate("document.querySelector('.dock').scrollTo({left:400,behavior:'instant'})"); q.wait_for_timeout(500)   # the first card is in front already: swipe away and back
            if touch: q.evaluate("i=>{const d=document.querySelector('.dock'),c=d.children[i];d.scrollTo({left:c.offsetLeft-d.clientWidth/2+c.offsetWidth/2,behavior:'instant'})}", i); q.wait_for_timeout(500); ok(q.locator('.dock a.on b').all_inner_texts() == [n], f'hangar {name}: a swipe to {n} does not walk there')
            elif i in (0, 4): a.hover(); q.wait_for_timeout(200); ok(q.locator('.dock a.on').count() == 1, f'hangar {name}: hover does nothing')
            if name == 'small phone' and i % 3: continue
            a.tap() if touch else a.click(); q.wait_for_function('u=>location.href.endsWith(u)', arg=GO[n], timeout=9000); q.wait_for_selector('#panel h2' if GO[n][0] == '#' else '.bay h2'); q.goto(BASE + '#hangar'); q.wait_for_selector('.dock a', state='visible'); q.wait_for_function("import('./js/engine.js').then(m=>m.current()?.stops?.length===7)", timeout=30000)
        # a tap on the bench itself, with that bench in front on a phone
        if touch: q.evaluate("(()=>{const d=document.querySelector('.dock'),c=d.children[3];d.scrollTo({left:c.offsetLeft-d.clientWidth/2+c.offsetWidth/2,behavior:'instant'})})()")
        else: q.locator('.dock a').nth(3).hover()   # the camera walks to the bench whose card the mouse rests on
        q.wait_for_timeout(1500); x, y = q.evaluate("import('./js/engine.js').then(m=>{const w=m.current(),s=w.stops[3];return m.project([s.x,2.6,s.z],w)})"); (q.touchscreen.tap if touch else q.mouse.click)(x, y); q.wait_for_function("location.hash.length>1&&location.hash!=='#hangar'||/lessons/.test(location.href)", timeout=5000)
        # and a station on this screen shows its picture and its page
        q.goto(BASE + '#workshop'); q.wait_for_selector('#panel h2'); q.wait_for_timeout(300); r = q.evaluate("(()=>{const a=document.querySelector('#stage').getBoundingClientRect(),b=document.querySelector('#side').getBoundingClientRect();return [a.width,a.height,b.width,b.height]})()"); ok(r[0] > 300 and r[1] > 240 and r[2] > 260 and r[3] > 200, f'station {name}: too small {r}'); q.close()
    # the drone that follows the mouse
    q = page('drone', 1366, 768); q.goto(BASE); q.wait_for_selector('.stage.lit', timeout=20000) if False else q.wait_for_timeout(1500); q.mouse.move(300, 300); q.mouse.move(500, 400, steps=5); W = "import('./js/sentinel.js').then(m=>m.holo.wing)"; q.wait_for_function(W + '.then(w=>w?.ready)', timeout=15000)
    q.mouse.move(900, 300, steps=8); q.wait_for_timeout(1500); d = q.evaluate(W + '.then(w=>Math.hypot(w.b.x-900,w.b.y-300))'); ok(d < 220, f'drone: does not follow, {d}'); a = q.evaluate(W + '.then(w=>w.hits)'); [q.mouse.move(120 + i * 60 % 700, 560 + i * 37 % 120) or q.wait_for_timeout(120) for i in range(18)]; ok(q.evaluate(W + '.then(w=>w.hits)') > a, 'drone: bounces off nothing')
    # it never gets in the way of a click
    ok(q.evaluate("getComputedStyle(document.querySelector('.wing')).pointerEvents") == 'none', 'drone: takes clicks'); q.close(); q = page('drone touch', 390, 780, True); q.goto(BASE); q.wait_for_timeout(1500); ok(not q.locator('.wing').count() or not q.locator('.wing').is_visible(), 'drone: shows on a phone')
    # the lab cards: four for every class, each with a picture, and each address opens that step
    ids = q.evaluate("import('./js/catalog.js').then(m=>m.BAYS.flatMap(b=>b.lessons.map(l=>l.id)))"); L = q.evaluate("import('./js/lab.js').then(m=>m.LAB)"); ok(sorted(L) == sorted(ids), 'lab: a class is missing')
    for k, v in L.items():
        ok(len(v) == 4 and all(all(x) for x in v), f'lab {k}: {len(v)} cards'); html = open(f'lessons/{k}.html', encoding='utf8').read()
        for n, act, title, task, at in v: ok(os.path.getsize(f'img/lab/{k}-{n}.webp') > 4000 if os.path.exists(f'img/lab/{k}-{n}.webp') else False, f'lab {k}-{n}: no picture'); ok(f'id="read-{at}"' in html, f'lab {k}: no step {at}')
    q.evaluate("import('./js/sentinel.js').then(m=>{if(m.holo.opening)m.holo.opening.T=99})"); q.locator('a[data-lesson=weather]').tap(); q.wait_for_selector('.class-window .lab a'); ok(q.locator('.lab a').count() == 4, 'lab: not four cards'); ok(not q.locator('.class-window .pull').is_visible() and not q.locator('.class-window .deck').is_visible(), 'class on a phone: the slider or the plates show'); G = "async v=>{const s=(await import('./js/sentinel.js')).holo.of(document.querySelector('.class-window .stage')),n=()=>!!document.querySelector('.class-window .names.on');for(let i=0;i<500;i++){if(v?s.x>.95&&n():s.x<.05&&!n())return true;await new Promise(r=>setTimeout(r,40))}return false}"; ok(all(q.evaluate(G, v) for v in (1, 0, 1)), 'class on a phone: the parts do not come apart, go back and come apart again'); a = q.locator('.lab a').nth(1); a.scroll_into_view_if_needed(); q.wait_for_function("[...document.querySelectorAll('.lab img')].slice(0,2).every(i=>i.naturalWidth===800)"); t = a.locator('b').inner_text(); a.tap(); q.wait_for_function('window.Rig&&Rig.current&&Rig.current.api', timeout=40000); q.wait_for_timeout(1500); ok(t in q.locator('.play').inner_text(), f'lab: the card does not open its step, {t}')
    b.close()
print('\n'.join(bad) or 'The menu, the hangar, the drone and the lab cards: all checks passed.'); sys.exit(1 if bad else 0)
