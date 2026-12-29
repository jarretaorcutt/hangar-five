"""The drone flight: every mission can be finished clean, every rule is caught, and it draws at each quality level.

    python tests/flight.py [address]     needs a server at the address (default http://127.0.0.1:8706/)
"""
import sys
from playwright.sync_api import sync_playwright
AT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8706/'
bad = []
def ok(c, t):
    if not c: bad.append(t); print('FAILED', t)
JS = """async () => {
  const E = await import('./js/engine.js'), w = E.current(), f = w.fl, out = {}; let end = null; const e0 = f.onEnd; f.onEnd = (m, v, s) => { end = { id: m.id, v: { ...v } }; };
  const run = (n, dt = .05) => { for (let i = 0; i < n; i++) f.tick(dt); };
  const at = (x, y, z) => { f.p.set(x, y, z); f.v.set(0, 0, 0); };
  for (const id of ['tower', 'roof', 'cloud', 'heli']) {
    end = null; f.start(id); if (id === 'roof') f.approve(); const n = w.tg.length;
    for (const t of w.tg) { const q = t.g.position; for (let i = 0; i < 16 && !t.got; i++) { at(q.x, q.y, q.z); f.tick(.05); } if (id === 'heli' && w.heli.visible) { at(118, .3, 60); run(330); } }
    run(4); out[id] = { photos: f.ph, n, end };
  }
  const rule = (id, set, n = 4) => { f.start(id); set(); run(n); return Object.keys(f.vio); };
  out.high = rule('heli', () => at(96, 48, 40)); out.near = rule('tower', () => at(24, 60, 14)); out.base = rule('cloud', () => at(70, 24, 60)); out.classD = rule('roof', () => at(-62, 12, 45));
  out.hit = rule('tower', () => at(22.3, 10, 12.2)); out.far = rule('tower', () => at(22, 5, -120)); out.people = rule('roof', () => { f.approve(); const q = w.people[3].position; at(q.x, 2, q.z); });
  out.fast = rule('tower', () => { at(60, 12, 90); f.v.set(20, 0, 0); }, 1);
  out.yields = (() => { f.start('heli'); for (const t of w.tg.slice(0, 2)) for (let i = 0; i < 16; i++) { at(...t.g.position.toArray()); f.tick(.05); } for (let i = 0; i < 300; i++) { at(...w.heli.position.toArray()); f.tick(.05); } return Object.keys(f.vio); })();
  // each quality level draws a picture that is not blank
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 64; c.height = 48; f.start('tower'); run(3); w.paint(.02); out.look = {};
  for (const l of [2, 1, 0]) { w.look.level = l; E.snap(); const im = new Image(); im.src = E.snap(); await im.decode(); g.drawImage(im, 0, 0, 64, 48); const d = g.getImageData(0, 0, 64, 48).data; let a = 0, b = 0; for (let i = 0; i < d.length; i += 4) { a += d[i + 1]; b += d[i + 1] ** 2; } const n = d.length / 4; out.look[l] = [Math.round(a / n), Math.round(Math.sqrt(b / n - (a / n) ** 2))]; }
  w.look.level = matchMedia('(pointer:coarse)').matches ? 1 : 2; f.onEnd = e0; f.start('tower'); return out; }"""
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    for name, o in (('computer', dict(viewport={'width': 1366, 'height': 768})), ('phone', dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2))):
        q = b.new_context(**o).new_page(); er = []; q.on('pageerror', lambda e: er.append(str(e)[:300])); q.on('console', lambda m: m.type == 'error' and er.append(m.text[:300]))
        q.goto(AT + '#drone-test'); q.wait_for_selector('.jobs button', timeout=20000); q.wait_for_timeout(800); r = q.evaluate(JS); print(name, r['look'])
        for i in ('tower', 'roof', 'cloud', 'heli'):
            ok(r[i]['photos'] == r[i]['n'], f'{name}: {i} photos {r[i]}'); ok(r[i]['end'] and not r[i]['end']['v'], f'{name}: {i} was not a clean flight: {r[i]["end"]}')
        for k, v in dict(high='alt', base='alt', classD='d', hit='hit', far='see', people='ppl', fast='spd', yields='heli').items(): ok(v in r[k], f'{name}: rule {k} not caught: {r[k]}')
        ok('alt' not in r['near'], f'{name}: 600 feet beside the tower is allowed: {r["near"]}')
        for l, (a, s) in r['look'].items(): ok(25 < a < 225 and s > 12, f'{name}: picture at level {l} is blank: {a} {s}')
        if name == 'computer':
            P = "import('./js/engine.js').then(E=>E.current().fl.p.toArray())"; a = q.evaluate(P); q.keyboard.down('KeyW'); q.wait_for_timeout(700); q.keyboard.up('KeyW'); q.keyboard.down('ArrowUp'); q.wait_for_timeout(700); q.keyboard.up('ArrowUp'); c = q.evaluate(P)
            ok(c[1] > a[1] + .5 and c[2] < a[2] - .5, f'keys do not fly the drone: {a} {c}')
            for t in ('Weather', 'Fly the rules'): q.click(f'text="{t}"'); q.wait_for_timeout(900)
        ok(not er, f'{name}: errors {er}')
    b.close()
print(f'flight: {len(bad)} failed' if bad else 'flight: all passed'); sys.exit(bool(bad))
