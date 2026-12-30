"""The page where the pointer is a drone: flying, scanning by pointer, button, touch and keys, and less motion.

    python tests/fly.py [address] [folder for pictures]
"""
import sys
from playwright.sync_api import sync_playwright
AT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8706/'; ART = sys.argv[2] if len(sys.argv) > 2 else None; bad = []
def ok(c, t):
    if not c: bad.append(t); print('FAILED', t)
def shot(q, n): ART and q.screenshot(path=f'{ART}/{n}.png')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    def page(**o):
        q = b.new_context(**o).new_page(); q.er = []; q.on('pageerror', lambda e: q.er.append(str(e)[:300])); q.on('console', lambda m: m.type == 'error' and q.er.append(m.text[:300])); q.goto(AT + 'fly.html'); q.wait_for_function('window.Fly&&Fly.wing.ready', timeout=15000); return q
    def ring(q, i): return q.evaluate('i=>{const r=document.querySelectorAll(".leg .stage")[i].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}', i)
    q = page(viewport={'width': 1440, 'height': 860}); q.mouse.move(300, 300); q.wait_for_timeout(900); l = q.evaluate('[Fly.wing.lead.x,Fly.wing.lead.y]'); ok(abs(l[0] - 300) < 25 and abs(l[1] - 300) < 95, f'the drone does not follow the pointer: {l}')
    q.wait_for_timeout(900); q.mouse.move(620, 520, steps=6); shot(q, 'fly-1')
    for i in range(6):
        q.evaluate('i=>document.querySelectorAll(".leg")[i].scrollIntoView({behavior:"instant",block:"end"})', i); q.wait_for_timeout(250); x, y = ring(q, i); q.mouse.move(x, y, steps=8); q.wait_for_function(f'Fly.got==={i + 1}', timeout=4000)
        if i in (0, 3): q.wait_for_timeout(2300); q.mouse.move(x - 260, y + 60, steps=9); q.wait_for_timeout(150); shot(q, f'fly-{i + 2}')
    ok('All 6' in q.inner_text('.score'), 'no message at the end'); q.click('.score'); q.wait_for_timeout(1500); ok(q.evaluate('(()=>{const r=document.querySelector(".end").getBoundingClientRect();return r.top<innerHeight*.5})()'), 'the count does not lead to the swarm'); q.evaluate('document.querySelector(".end").scrollIntoView({behavior:"instant"})'); q.wait_for_timeout(1800); shot(q, 'fly-end')
    fps = q.evaluate('new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>1200?r(Math.round(n/1.2)):requestAnimationFrame(f)};f()})'); print('frames a second', fps); ok(q.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'the page scrolls sideways'); ok(not q.er, f'errors {q.er}')
    q.mouse.move(*q.evaluate('(()=>{const r=document.querySelector(".end .go").getBoundingClientRect();return [r.left+20,r.top+12]})()')); q.wait_for_timeout(300); q.mouse.down(); q.mouse.up(); q.wait_for_url('**/lessons.html', timeout=5000)
    q = page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2); q.wait_for_timeout(1200); x, y = ring(q, 0); q.touchscreen.tap(x, y); q.wait_for_function('Fly.got===1', timeout=4000); q.wait_for_timeout(1900); shot(q, 'fly-phone'); ok(q.evaluate('''(()=>{const s=document.querySelector(".score").getBoundingClientRect();return [...document.querySelectorAll(".leg .row a,.leg .row button")].every(b=>{const r=b.getBoundingClientRect();return r.bottom<s.top||r.top>s.bottom})})()'''), 'phone: the count covers a button'); ok(q.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'phone: the page scrolls sideways'); ok(not q.er, f'phone: errors {q.er}')
    q = page(viewport={'width': 1280, 'height': 800}, reduced_motion='reduce'); ok(not q.evaluate('document.documentElement.classList.contains("piloted")'), 'less motion: the normal pointer has to stay'); q.focus('[data-scan]'); q.keyboard.press('Enter'); q.wait_for_timeout(400); ok(q.evaluate('Fly.got') == 1, 'the button does not scan'); ok(q.inner_text('[data-scan] >> nth=0') == 'Next hologram', 'the scan button leads nowhere'); q.keyboard.press('Enter'); q.wait_for_timeout(500); ok(q.evaluate('Math.abs(document.querySelectorAll(".leg")[1].getBoundingClientRect().top)') < 80, 'Next hologram does not go to the second one'); ok(not q.er, f'less motion: errors {q.er}')
    b.close()
print(f'fly: {len(bad)} failed' if bad else 'fly: all passed'); sys.exit(bool(bad))
