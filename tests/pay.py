"""The state choice on the career map and the pay page: it follows, it is remembered, it works by keyboard, without 3D and on a phone.  python tests/pay.py [address]"""
import sys
from playwright.sync_api import sync_playwright
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8707').rstrip('/')
bad = []
def ok(t, x):
    print('ok  ' if x else 'BAD ', t)
    if not x: bad.append(t)
def page(b, w=1360, h=820, **k):
    q = b.new_context(viewport={'width': w, 'height': h}, **k).new_page()
    q.on('pageerror', lambda e: bad.append('page error ' + str(e)[:200])); q.on('console', lambda m: bad.append('console ' + m.text[:200]) if m.type == 'error' and 'WebGL' not in m.text else None)
    q.on('request', lambda r: bad.append('outside request ' + r.url) if not r.url.startswith((BASE, 'data:', 'blob:')) else None); return q
fits = lambda q: q.evaluate("document.documentElement.scrollWidth<=innerWidth")
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    q = page(b); q.goto(BASE + '/index.html#pathways'); q.wait_for_selector('#place'); q.wait_for_timeout(2500)
    ok('the map opens on the whole country', q.input_value('#place') == 'US' and '$22.04' in q.inner_text('.facts'))
    n = q.evaluate("import('/js/pathways.js').then(m=>[Object.keys(m._t.lands).length,m._t.pins.length,m._t.towers.testtech.H])"); ok(f'52 lands, many pins {n}', n[0] == 52 and n[1] > 60)
    q.focus('#place'); q.keyboard.type('Ohio'); q.keyboard.press('Enter'); q.wait_for_timeout(1200)
    ok('the keyboard picks Ohio and keeps the focus', q.input_value('#place') == 'OH' and q.evaluate("document.activeElement.id") == 'place')
    ok('the pay follows', '$22.58' in q.inner_text('.facts') and '10,670' in q.inner_text('.facts'))
    ok('the employers follow', q.evaluate("[...document.querySelectorAll('[id^=emp-] > b')].every(x=>x.textContent.endsWith(', OH'))&&!!document.querySelector('[id^=emp-]')"))
    m = q.evaluate("import('/js/pathways.js').then(m=>[m._t.towers.testtech.H,m._t.pins.length])"); ok(f'towers and pins follow {m}', m[0] != n[2] and 0 < m[1] < 20)
    q.evaluate("import('/js/pathways.js').then(m=>{m._t.pickPlace('DC');m._t.pickJob('assembler')})"); q.wait_for_timeout(600)
    ok('a missing wage says so', 'no published wage' in q.inner_text('.facts')); ok('a place with no employer says so', 'have not confirmed an employer' in q.inner_text('#jobbox'))
    q.evaluate("import('/js/pathways.js').then(m=>m._t.pickJob('pilot'))"); ok('the drone pilot has no wage', 'does not publish a wage' in q.inner_text('.facts'))
    q.reload(); q.wait_for_selector('#place'); ok('the choice is remembered', q.input_value('#place') == 'DC')
    q.goto(BASE + '/aerospace-jobs.html'); q.wait_for_selector('body.ready'); ok('the pay page has the same choice', q.input_value('#place') == 'DC')
    q.focus('#place'); q.keyboard.type('Texas'); q.keyboard.press('Enter'); q.wait_for_timeout(200)
    ok('the pay page follows', 'Texas' in q.inner_text('#said') and q.locator('#pays td.here:visible').count() == 28 and 'state=TX' in q.get_attribute('#near', 'href'))
    q.select_option('#job', 'drafter'); q.click('#all'); ok('all 51 places in order', q.locator('#rank tbody tr').count() == 51 and 'No published figure' in q.inner_text('#rank tbody tr:last-child'))
    q.goto(BASE + '/aerospace-jobs-reno.html'); q.click('main a.btn.go'); q.wait_for_selector('body.ready'); ok('the Reno page leads to Nevada', q.input_value('#place') == 'NV'); q.context.close()
    q = page(b, 375, 812, has_touch=True, is_mobile=True)
    for u in ('/index.html#pathways', '/aerospace-jobs.html?state=OH', '/aerospace-jobs-reno.html'):
        q.goto(BASE + u); q.wait_for_timeout(1500); ok('fits a phone ' + u, fits(q))
    q.context.close()
    q = page(b, java_script_enabled=False); q.goto(BASE + '/aerospace-jobs.html'); ok('without JavaScript: the table is there, the pickers are not', q.locator('#pays tbody tr:visible').count() == 14 and not q.locator('.pick:visible').count() and '$38.40' in q.inner_text('#pays')); q.context.close()
    b.close()
    b = p.chromium.launch(channel='chrome', args=['--disable-gpu', '--disable-3d-apis']); q = page(b); q.goto(BASE + '/index.html#pathways'); q.wait_for_selector('#place'); q.select_option('#place', 'AK'); ok('without 3D the panel works', 'Alaska' in q.inner_text('.facts')); b.close()
print('\n'.join(bad) or 'all good'); sys.exit(bool(bad))
