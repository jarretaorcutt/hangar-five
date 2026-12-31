"""Makes the pictures of the game from the game itself: the title, the icons and the pictures for the reviewers' page.

    python game/tools/pictures.py http://127.0.0.1:8000/          needs Playwright and Pillow. CHROME=/path/to/chrome picks a browser.
    python game/tools/pictures.py http://127.0.0.1:8000/ beats 0/3     only the first third, to make three parts side by side. ONLY=meet,back makes only these beats"""
import io, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/') + '/'
PART, OF = (map(int, sys.argv[3].split('/'))) if len(sys.argv) > 3 and '/' in sys.argv[3] else (0, 1)
WHAT = sys.argv[2:] or ['title', 'icon', 'beats']
OUT = Path(__file__).resolve().parent.parent / 'img'
OUT.mkdir(exist_ok=True)
ICON = '''<body style="margin:0;background:#07090b"><svg viewBox="0 0 512 512" width="512" height="512"><defs><radialGradient id="g" cx=".5" cy="1" r=".9"><stop stop-color="#1d3a4d"/><stop offset="1" stop-color="#07090b"/></radialGradient></defs><rect width="512" height="512" fill="url(#g)"/><path d="M96 384V260c0-96 72-150 160-150s160 54 160 150v124h-46V264c0-66-48-106-114-106s-114 40-114 106v120z" fill="#eaf3f8"/><path d="M186 384l40-150h60l40 150z" fill="#8fd3ff" opacity=".85"/></svg></body>'''


def save(png, name, size=None, q=82):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(OUT / name, quality=q, optimize=True)


with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], executable_path=os.environ.get('CHROME') or None)
    page = b.new_page(viewport={'width': 1600, 'height': 1000}, reduced_motion='reduce')
    page.set_default_timeout(60_000)
    if 'icon' in WHAT:
        page.set_viewport_size({'width': 512, 'height': 512})
        page.set_content(ICON)
        for n in (192, 512):
            save(page.screenshot(), f'icon-{n}.png', (n, n))
        page.set_viewport_size({'width': 1600, 'height': 1000})
    if 'title' in WHAT:
        page.goto(BASE + 'game/index.html?rigq=2')
        page.wait_for_function('window.GAME_READY')
        page.evaluate('''async()=>{const S=GAME.stage;document.querySelector('#title').hidden=true;await S.open();S.walkMode('door','meet',[]);S.walk.pause(true);S.hangar.goal(null);S.hangar.marlow('desk');S.rig.pad({left:0,right:0,top:0,bottom:0});S.walk.put({x:-5.5,z:25,yaw:-.02,pitch:.05});S.rig.canvas.style.zIndex=99}''')
        page.wait_for_timeout(1500)
        page.evaluate("document.querySelector('#hud').hidden=true;document.querySelector('.walk-ui')&&(document.querySelector('.walk-ui').style.display='none')")
        page.wait_for_timeout(9000)
        save(page.screenshot(), 'title.jpg', (1600, 1000), 80)
    if 'beats' in WHAT:
        page.set_viewport_size({'width': 1280, 'height': 800})
        page.goto(BASE + 'game/index.html?rigq=0')
        page.wait_for_function('window.GAME_READY')
        page.evaluate("GAME.run.name='Sam'")
        for k, (i, way) in enumerate(page.evaluate("GAME.beats.map(b=>[b.id,b.on||'honest'])")):
            if k % OF != PART or os.environ.get('ONLY') and i not in os.environ['ONLY'].split(','):
                continue
            if page.evaluate("k=>{const b=GAME.beats[k],a=GAME.beats[k-1];return !!(a&&a.do&&(Array.isArray(b.a)||b.say&&!b.say.some(l=>l[0]==='lead')))}", k):
                page.evaluate('k=>GAME.play(k)', k - 1)      # words that are said over the work before
                page.wait_for_timeout(1200)
            page.evaluate("([k,w])=>{GAME.run.way=w;GAME.run.done={};GAME.play(k)}", [k, way])
            page.wait_for_timeout(1500)
            page.evaluate('GAME.stage.rig&&GAME.stage.rig.frame(0)')
            save(page.screenshot(), f'beat-{i}.jpg', (800, 500), 72)
            if page.locator('#phone.up').count():
                page.reload()
                page.wait_for_function('window.GAME_READY')
        for s in () if PART else ('lines', 'pair', 'pin', 'nuts'):
            page.evaluate("()=>{GAME.run.done={};GAME.play(GAME.beats.findIndex(b=>b.hunt))}")
            page.locator(f'[data-spot]').first.wait_for()
            page.evaluate("s=>{const l=[...document.querySelectorAll('[data-spot]')];(l.find(e=>e.dataset.spot===s)||l[0]).click()}", s)
            page.locator('#card [data-bad]').wait_for()
            page.wait_for_timeout(1500)
            page.evaluate('GAME.stage.rig&&GAME.stage.rig.frame(0)')
            save(page.screenshot(), f'spot-{s}.jpg', (800, 500), 72)
    b.close()
