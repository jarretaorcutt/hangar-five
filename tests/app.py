"""The app: every file is saved, the site runs with no network, and the Windows download starts and stays inside its folder.

    python tests/app.py [address]
"""
import http.client, json, subprocess, sys, tempfile, time, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]; AT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8706/'; bad = []
def ok(c, t):
    if not c: bad.append(t); print('FAILED', t)
ok(subprocess.run([sys.executable, 'tools/app.py', '--check'], cwd=ROOT).returncode == 0, 'app-files.json is old')
m = json.loads((ROOT / 'manifest.webmanifest').read_text('utf8')); [ok((ROOT / i['src']).is_file(), 'no icon ' + i['src']) for i in m['icons']]
def tour(q, at, who):
    er = []; q.on('pageerror', lambda e: er.append(str(e)[:200]))
    q.goto(at + 'lessons.html'); ok(q.locator('.cred').count() == 125, f'{who}: 125 lessons on the page')
    q.goto(at + 'lessons/torque.html'); q.wait_for_function('window.Rig&&Rig.current', timeout=15000)
    q.goto(at + 'fly.html'); q.wait_for_function('window.Fly&&Fly.wing.ready', timeout=15000)
    q.goto(at + '#drone-test'); q.wait_for_selector('.jobs button', timeout=15000); q.wait_for_timeout(500); ok(not er, f'{who}: errors {er}')
with sync_playwright() as p, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11']); c = b.new_context(); q = c.new_page(); q.goto(AT + 'app.html'); q.click('#save'); q.wait_for_function('document.querySelector("#said").textContent.startsWith("Saved. ")', timeout=40000)
    n = q.evaluate('caches.open("hangar-five").then(c=>c.keys()).then(k=>k.length)'); want = len(json.loads((ROOT / 'app-files.json').read_text('utf8'))['files']); ok(n >= want, f'{n} of {want} files saved')
    c.set_offline(True); tour(q, AT, 'offline'); q.goto(AT + 'app.html'); q.click('#drop'); q.wait_for_function('document.querySelector("#said").textContent.includes("gone")'); ok(not q.evaluate('caches.has("hangar-five")'), 'the saved copy is still there'); c.close()
    subprocess.run([sys.executable, 'tools/app.py', '--zip', tmp], cwd=ROOT, check=True); z = zipfile.ZipFile(Path(tmp) / 'hangar-five.zip'); z.extractall(tmp); top = Path(tmp) / 'Hangar Five'
    ok(z.getinfo('Hangar Five/start-mac-linux.command').external_attr >> 16 & 0o111, 'the Mac file cannot be run'); ok(b'\r' not in (top / 'start-mac-linux.command').read_bytes(), 'the Mac file has Windows line ends'); ok(not [f for f in z.namelist() if '/tests/' in f or '.claude' in f or '/tools/' in f], 'the download holds files that do not belong')
    z.close()
    if sys.platform == 'win32':
        s = subprocess.Popen(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(top / 'app' / 'serve.ps1'), '-Port', '8790', '-Quiet'], stdout=subprocess.DEVNULL)
        try:
            for _ in range(40):
                try: h = http.client.HTTPConnection('localhost', 8790, timeout=5); h.request('GET', '/'); r = h.getresponse(); r.read(); break
                except OSError: time.sleep(.25)
            ok(r.status == 200, 'the download does not start')
            for u in ('/../LICENSE.txt', '/..%5CLICENSE.txt', '/%2e%2e/app/serve.ps1', '/C:/Windows/win.ini', '/C:%5CWindows%5Cwin.ini', '/nothing.html'):
                h = http.client.HTTPConnection('localhost', 8790, timeout=5); h.request('GET', u); r = h.getresponse(); r.read(); ok(r.status in (400, 403, 404), f'{u} gives {r.status}')
            tour(b.new_context().new_page(), 'http://localhost:8790/', 'download')
        finally: s.kill(); s.wait()
    b.close()
print(f'app: {len(bad)} failed' if bad else 'app: all passed'); sys.exit(bool(bad))
