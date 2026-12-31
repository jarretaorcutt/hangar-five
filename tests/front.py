"""The front page, the page with all lessons and the class window.  python tests/front.py [url]
Checks the holograms of every class, the way in and out of the 3D stations, a computer without WebGL, reduced motion, the keyboard and a phone."""
import sys, json
from playwright.sync_api import sync_playwright
BASE = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8706/')
bad = []
def ok(x, words): x or bad.append(words)
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    def page(name, **k):
        c = b.new_context(viewport=k.pop('viewport', {'width': 1366, 'height': 768}), **k); q = c.new_page()
        q.on('pageerror', lambda e: bad.append(f'{name}: {e}')); q.on('console', lambda m: m.type == 'error' and bad.append(f'{name}: {m.text}')); return q
    skip = lambda q: q.evaluate("(async()=>{const h=(await import('./js/sentinel.js')).holo;for(let i=0;i<400&&!h.opening?.T;i++)await new Promise(r=>setTimeout(r,25));if(h.opening)h.opening.T=99})()")
    side = 'document.documentElement.scrollWidth-innerWidth'
    # the front page
    q = page('front'); q.goto(BASE)
    # the opening: it starts, the hologram waits for it, the swarm writes the name, and it plays again
    ok(q.locator('.sign').inner_text().split() == ['HANGAR', 'FIVE'], 'opening: no name in the page'); o = lambda s: q.evaluate("async s=>{const h=(await import('./js/sentinel.js')).holo;for(let i=0;i<400&&!h.opening?.T;i++)await new Promise(r=>setTimeout(r,25));return new Function('o','return '+s)(h.opening)}", s)
    ok(0 < o('o.T') < 17, 'opening: does not start'); ok(not q.locator('.hero .stage.lit').count(), 'opening: the hologram does not wait'); ok(200 < o('o.name.spots') <= 550, 'opening: too few drones in the name'); o('o.T=20.2'); q.wait_for_selector('.hero.flown .stage.lit'); q.wait_for_timeout(600); q.click('.replay'); ok(o('o.T') < 2, 'opening: does not play again'); skip(q); q.wait_for_timeout(200)
    ok(q.locator('#home .cred').count() == 15, 'front: not 15 classes'); ok(q.evaluate('performance.getEntriesByType("resource").every(r=>!/three|main\\.js/.test(r.name))'), 'front: the 3D stations load with the front page')
    ids = q.evaluate("[...document.querySelectorAll('.cred a')].map(a=>a.dataset.lesson)"); ok(len(set(ids)) == 15, 'front: a class twice')
    cards, ids = ids, q.evaluate("import('./js/catalog.js').then(m=>m.BAYS.flatMap(b=>b.lessons.map(l=>l.id)))"); ok(len(ids) == 125, 'front: not 125 lessons in the catalog')
    r = q.evaluate("""async ids=>{const w=new Worker('js/holo-read.js',{type:'module'}),out={};for(const id of ids)for(const n of [id,id+'-2',id+'-c'])out[n]=await new Promise(r=>{w.onmessage=e=>r(e.data);w.postMessage(n)}).then(m=>m.error||[m.n,m.data.byteLength/12,m.p?.length||0,(m.f||[1]).every(x=>x>0&&x<9)]);return out}""", ids)
    for i in ids: ok(r[i][0] == 28000 == r[i][1] and 0 < r[i][2] < 35 and r[i][3], f'hologram {i}: {r[i]}'); ok(r[i + '-2'][0] == 68000 == r[i + '-2'][1], f'hologram {i}-2: {r[i + "-2"]}'); ok(r[i + '-c'][0] == 12000 == r[i + '-c'][1], f'card hologram {i}: {r[i + "-c"]}')
    ids = cards
    # the cards: each one loads its hologram when it comes near, lights up and names its parts
    got = lambda: q.evaluate("performance.getEntriesByType('resource').filter(r=>/-c\\.bin/.test(r.name)).length"); ok(got() < 12, f'cards: {got()} holograms load before anybody scrolls'); ok(not q.locator('.film').count(), 'cards: the old film is still there')
    c = q.locator('.cred:has([data-lesson=drone-build])'); c.scroll_into_view_if_needed(); c.locator('.view').hover(); q.wait_for_selector('.cred.hot .names.on span'); ok('Battery' in c.locator('.names').inner_text(), 'cards: no names of parts')
    ok(c.locator('.view canvas').evaluate("c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>30;return n}") > 400, 'cards: an empty hologram')
    q.evaluate("document.documentElement.style.scrollBehavior='auto'")
    for i in ids: q.locator(f'#home .cred:has([data-lesson={i}])').scroll_into_view_if_needed(); q.wait_for_selector(f'#home .cred:has([data-lesson={i}]) .plan canvas.in', timeout=9000)
    # steady: with six cards and with more than six on the screen every hologram moves, and none of them jumps from one frame to the next
    for u, w, h, least in (('', 1832, 1000, 3), ('lessons.html', 1832, 1900, 7)):
        s = page(f'steady {h}', viewport={'width': w, 'height': h}); s.goto(BASE + u); u or skip(s); s.wait_for_selector('.stage.lit'); s.evaluate("document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.querySelector('.cred').getBoundingClientRect().top+scrollY-110)"); s.wait_for_function("[...document.querySelectorAll('.cred')].slice(0,3).every(c=>c.querySelector('.plan canvas.in')||!c.querySelector('.plan').offsetParent)"); s.wait_for_timeout(3500)
        for hover in (0, 1):
            if hover: s.locator('.cred').nth(1).hover(); s.wait_for_timeout(1500)
            r = s.evaluate("""async()=>{const L=[...document.querySelectorAll('.cred')].filter(c=>{const r=c.getBoundingClientRect();return Math.min(innerHeight,r.bottom)-Math.max(0,r.top)>r.height*.2}),t=document.createElement('canvas');t.width=64;t.height=48;const g=t.getContext('2d',{willReadFrequently:true}),grab=c=>{g.clearRect(0,0,64,48);g.drawImage(c.querySelector('.view canvas'),0,0,64,48);return g.getImageData(0,0,64,48).data.filter((_,i)=>i%4===3)};
                const last=L.map(grab),out=L.map(()=>0);for(let n=0;n<70;n++){await new Promise(requestAnimationFrame);L.forEach((c,i)=>{const a=grab(c);let s=0,q=0;for(let k=0;k<a.length;k++){s+=Math.abs(a[k]-last[i][k]);q+=a[k]}out[i]=Math.max(out[i],s/(q||1));last[i]=a})}return out.map(x=>+x.toFixed(3))}""")
            ok(len(r) >= least and all(0 < x < .8 for x in r), f'steady {h}, hover {hover}: a hologram jumps or stands still {r}'); print('steady', h, 'hover', hover, r)
        s.close()
    # the class window
    a = q.locator('#home a[data-lesson=turbine]'); a.scroll_into_view_if_needed(); a.click(); q.wait_for_selector('.class-window[open]'); ok(q.locator('.class-window h2').inner_text() == 'Turbine engine and borescope', 'window: wrong class'); ok(q.locator('.class-window .btn.go').get_attribute('href').endswith('lessons/turbine.html'), 'window: wrong link')
    q.wait_for_selector('.class-window .names.on span', timeout=9000); ok('Fan cowl' in q.locator('.class-window .names').inner_text(), 'window: the parts have no names')
    q.click('text=Next class'); q.wait_for_function("document.querySelector('.class-window h2').textContent!=='Turbine engine and borescope'"); q.keyboard.press('Escape'); q.wait_for_function("!document.querySelector('.class-window').open&&document.querySelector('body>#sky')"); ok(q.evaluate("document.activeElement.dataset.lesson") == 'turbine', 'window: the focus does not come back')
    # a click with Ctrl still opens the lesson in a tab of its own
    with q.context.expect_page() as t: a.click(modifiers=['Control'])
    ok('lessons/turbine' in t.value.url or t.value.wait_for_url('**/lessons/turbine.html') is None, 'front: Ctrl and click'); t.value.close()
    # into the stations and back
    q.evaluate("location.hash='passport'"); q.wait_for_selector('#panel h2:has-text("Passport")'); ok(not q.locator('#home').is_visible(), 'stations: the front page still shows'); q.click('.brand'); q.click('#menu a >> nth=0'); q.wait_for_selector('#home', state='visible'); q.wait_for_timeout(300); ok(not q.locator('#side').is_visible(), 'front: the station still shows'); q.close()
    for h, w in (('hangar', '#hero h1'), ('teach', '#panel h2'), ('about', '#panel h2')): q = page('#' + h); q.goto(BASE + '#' + h); q.wait_for_selector(w); ok(not q.locator('#home').is_visible(), f'#{h}: the front page shows'); q.close()
    # all lessons: progress, and a hologram that follows the list
    q = page('lessons'); q.goto(BASE + 'lessons.html'); q.evaluate("localStorage.setItem('hangar-five-play-1',JSON.stringify({charts:{done:1,first:12,of:14},weather:{step:3}}))"); q.reload(); q.wait_for_selector('.stage.lit'); ok(q.locator('.cred .done').count() == 1 and '12 of 14' in q.locator('.done small').inner_text(), 'lessons: a finished class does not show'); ok('Continue' in q.locator('#next').inner_text(), 'lessons: no way to continue')
    q.evaluate("document.querySelector('[data-lesson=harness]').scrollIntoView({block:'center'})"); q.wait_for_function("document.querySelector('.hold-stage .stage').dataset.h!=='charts'"); q.close()
    # a phone, no WebGL, reduced motion
    q = page('phone', viewport={'width': 360, 'height': 740}, is_mobile=True, has_touch=True)
    for u in ('', 'lessons.html'): q.goto(BASE + u); u or skip(q); u and q.locator('.cred').first.scroll_into_view_if_needed(); q.wait_for_selector('.stage.lit' if not u else '.plan canvas.in'); ok(q.evaluate(side) <= 0, f'phone {u or "front"}: scrolls sideways')
    q.locator('a[data-lesson=charts]').tap(); q.wait_for_selector('.class-window[open]'); ok(q.evaluate("document.querySelector('.class-window').scrollWidth-innerWidth") <= 0, 'phone window: scrolls sideways'); ok(not q.evaluate("performance.getEntriesByType('resource').some(r=>/-2\\.bin/.test(r.name))"), 'phone: loads the big holograms'); q.close()
    # a hologram file that is refused twice, or dropped once, comes in anyway; one that is not there is asked for once
    c = b.new_context(viewport={'width': 1366, 'height': 768}); asks = {}
    def refuse(r):
        n = r.request.url.split('/')[-1].split('?')[0]; i = asks[n] = asks.get(n, 0) + 1
        r.fulfill(status=404) if n == 'weather-c.bin' else r.abort() if n == 'drone-build.bin' and i == 1 else r.fulfill(status=503) if n != 'drone-build.bin' and i < 3 else r.continue_()
    c.route('**/holo/*.bin*', refuse); q = c.new_page(); q.goto(BASE); skip(q); q.wait_for_timeout(1500)
    ok(asks.get('drone-build.bin') == 2 and q.locator('.hero .stage.lit').count() == 1, f'refused: the hologram beside the name does not come back, {asks}')
    q.locator('.cred').first.scroll_into_view_if_needed(); q.wait_for_timeout(5000); some = {n: i for n, i in asks.items() if n.endswith('-c.bin')}
    ok(some and all(i == (1 if n == 'weather-c.bin' else 3) for n, i in some.items()), f'refused: cards are not asked for again, {some}')
    blank = q.evaluate("[...document.querySelectorAll('.cred')].filter(c=>{const r=c.getBoundingClientRect(),v=c.querySelector('.view canvas');if(r.top<0||r.bottom>innerHeight||!v||c.querySelector('a').dataset.lesson==='weather')return 0;const d=v.getContext('2d').getImageData(0,0,v.width,v.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>40;return n<200}).map(c=>c.querySelector('a').dataset.lesson)")
    ok(not blank, f'refused: blank cards {blank}'); print('refused', some, 'blank', blank); c.close()
    q = page('no WebGL'); q.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}"); q.goto(BASE); q.wait_for_selector('.noholo'); ok(q.evaluate("getComputedStyle(document.querySelector('.sign')).color") != 'rgba(0, 0, 0, 0)', 'no WebGL: no name'); ok('img/class' in q.evaluate("document.querySelector('.hero .stage').style.backgroundImage"), 'no WebGL: no picture instead'); ok(q.locator('.view.flat').count() == 15, 'no WebGL: cards without a picture'); q.close()
    q = page('reduced motion', reduced_motion='reduce'); q.goto(BASE); q.wait_for_selector('.stage.lit'); q.wait_for_timeout(1500); ok(q.evaluate("getComputedStyle(document.querySelector('.sign')).color") != 'rgba(0, 0, 0, 0)' and not q.evaluate("!!document.querySelector('.air')"), 'reduced motion: the opening runs'); n = q.evaluate("new Promise(r=>{let n=0;const f=requestAnimationFrame;window.requestAnimationFrame=g=>{n++;return f(g)};setTimeout(()=>r(n),1000)})"); ok(n < 10, f'reduced motion: still draws, {n} times a second'); q.close()
    q = b.new_context(java_script_enabled=False).new_page(); q.goto(BASE); ok(q.locator('#home h1').is_visible() and q.locator('#home .cred a').first.get_attribute('href') == 'lessons/charts.html', 'no JavaScript: no list of classes'); b.close()
print('\n'.join(bad) or 'The front page: all checks passed.'); sys.exit(1 if bad else 0)
