"""Plays the game by itself, from the door to payday, the way a person does: with taps, drags and clicks.

    python tests/game.py http://127.0.0.1:8000/            both runs, side by side
    python tests/game.py http://127.0.0.1:8000/ touch      1280 by 800, a finger, every lesson step, and the player says "Show me"
    python tests/game.py http://127.0.0.1:8000/ mouse      1366 by 768, a mouse, the lessons skipped, and the player fakes it first
    python tests/game.py http://127.0.0.1:8000/ simple     the copies for an old browser, the simple picture, walking by keyboard, and the message without WebGL2

Every run: no error in the console, no request to another server, the network off after the first load, a reload in the middle that comes back to the same place,
wrong answers that teach and cost time, words that fit on the screen, and one button that erases everything. Serve the repository's root folder first.
It needs Playwright for Python. CHROME=/path/to/chrome picks a browser. SHOTS=folder saves a picture of every beat. FROM=cap begins at that beat."""
import os, subprocess, sys, time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/').rstrip('/') + '/'
SHOTS = os.environ.get('SHOTS')
SEEN = 'e=>{const r=e.getBoundingClientRect();return r.width>1&&r.left>=-1&&r.right<=innerWidth+1}'


class Player:
    def __init__(self, p, mode):
        self.mode, self.touch, self.wrong, self.t0 = mode, mode == 'touch', 0, time.time()
        args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
        self.browser = p.chromium.launch(args=args, executable_path=os.environ.get('CHROME') or None)
        self.context = self.browser.new_context(viewport={'width': 1366, 'height': 768} if mode == 'mouse' else {'width': 1280, 'height': 800}, has_touch=self.touch, reduced_motion='reduce')
        self.errors, self.away = [], []
        self.lost = []
        self.context.on('requestfailed', lambda r: self.lost.append(r.url))
        host = urlparse(BASE).netloc
        self.context.on('request', lambda r: self.away.append(r.url) if r.url.startswith('http') and urlparse(r.url).netloc != host else None)
        self.page = self.context.new_page()
        self.page.set_default_timeout(25_000)
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.page.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' else None)
        self.query = '?rigq=-2&rush' + ('&old' if mode == 'simple' else '')

    # ---------- hands ----------
    def tap(self, where, force=False):
        e = self.page.locator(where).first if isinstance(where, str) else where
        e.wait_for(state='visible')
        e.scroll_into_view_if_needed()
        assert e.evaluate(SEEN), ('off the screen', where)
        e.tap() if self.touch else e.click()

    def drag(self, a, b):
        """From one point of the page to another, with a finger or with the mouse."""
        steps = 14
        way = [(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps) for i in range(steps + 1)]
        if self.touch:
            cdp = self.context.new_cdp_session(self.page)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': a[0], 'y': a[1]}]})
            for x, y in way[1:] + [way[-1]] * 2:
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y}]})
                self.page.wait_for_timeout(20)
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            self.page.wait_for_timeout(400)                 # the browser drops a tap that follows a drag at once
        else:
            self.page.mouse.move(*a)
            self.page.mouse.down()
            for q in way[1:] + [way[-1]] * 2:
                self.page.mouse.move(*q)
                self.page.wait_for_timeout(15)
            self.page.mouse.up()

    def slide(self, v):
        self.page.evaluate('v=>{const e=document.querySelector("[data-slide]");e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}', v)

    def spot(self, js):
        """Where a point of the 3D picture is on the page."""
        return self.page.evaluate('''js=>{const S=GAME.stage,r=S.rig,c=r.canvas.getBoundingClientRect();r.cam.updateMatrixWorld();const p=eval(js),q=(p.isVector3?p.clone():new THREE.Vector3(...p)).project(r.cam);return [c.left+(q.x+1)/2*c.width,c.top+(1-q.y)/2*c.height]}''', js)

    def note(self, want):
        n = self.page.locator('.g-note:visible').first
        n.wait_for()
        assert n.inner_text().strip(), ('a wrong answer says nothing', want)
        self.wrong += 1

    # ---------- the game ----------
    def state(self):
        return self.page.evaluate('({at:GAME.at,id:GAME.beat&&GAME.beat.id,run:JSON.parse(JSON.stringify(GAME.run))})')

    def open(self, first=False):
        self.page.goto(BASE + 'game/index.html' + self.query)
        self.page.wait_for_function('window.GAME_READY', timeout=60_000)
        if first:
            self.page.evaluate('navigator.serviceWorker.ready.then(()=>1)')
            self.page.wait_for_function('caches.keys().then(l=>l.some(k=>k.startsWith("hangar-five-game-")))', timeout=60_000)
            self.page.wait_for_function('!!navigator.serviceWorker.controller', timeout=60_000)
            self.context.set_offline(True)          # from here on there is no network at all
            self.page.reload()
            self.page.wait_for_function('window.GAME_READY', timeout=60_000)

    def leave(self, at):
        """Wait until the game went on."""
        try:
            self.page.wait_for_function('n=>GAME.at!==n', arg=at)
        except Exception:
            self.shot('stuck')
            raise AssertionError(('stuck', self.state()['id'], self.errors))

    def fits(self, where):
        bad = self.page.evaluate('''()=>[...document.querySelectorAll('#words,#card,#goal,#paper .g-sheet,#phone .g-case,.g-btn,.g-line')].filter(e=>e.offsetParent&&(r=>r.width>1&&(r.left<-1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2))(e.getBoundingClientRect())).map(e=>e.id||e.className+':'+e.textContent.slice(0,30))''')
        low = self.page.evaluate('''()=>[...document.querySelectorAll('#words,#card')].filter(e=>e.offsetParent&&(r=>r.bottom>innerHeight+1||r.top<0)(e.getBoundingClientRect())).map(e=>e.id)''')
        assert not bad and not low, ('does not fit on the screen', where, bad, low)
        small = self.page.evaluate('''()=>[...document.querySelectorAll('.g-btn')].filter(e=>e.offsetParent&&(r=>r.width>1&&(r.height<42||r.width<42))(e.getBoundingClientRect())).map(e=>e.textContent)''')
        assert not small, ('too small for a finger', where, small)

    def beat(self):
        b = self.page.evaluate('(b=>({id:b.id,kind:b.do||["hunt","badge","entry","sign","pay","turn","sheet","walk","phone","ask","say"].find(k=>b[k]),want:b.want,c:b.c,on:b.on,marks:b.marks,from:b.from,low:b.low,high:b.high,step:b.step,tool:b.tool,names:b.names&&Object.keys(b.names),read:b.read&&b.read.c,pieces:b.pieces&&Object.keys(b.pieces),wantPiece:b.wantPiece,steps:b.steps,rows:b.entry&&b.rows.map(r=>r.c),spots:b.spots,lines:b.say&&b.say.filter(l=>!l[2]||l[2]===GAME.run.way).length}))(GAME.beat)')
        at, was = self.state()['at'], self.wrong
        try:
            getattr(self, 'do_' + b['kind'])(b, at)
        except Exception:
            print('stopped at the beat:', b['id'], self.errors, flush=True)
            raise
        assert not self.errors, (b['id'], self.errors, self.lost)
        return b['id']

    def shot(self, name):
        if SHOTS:
            self.page.evaluate('GAME.stage.rig&&GAME.stage.rig.frame(0)')
            self.page.screenshot(path=f'{SHOTS}/{self.mode}-{name}.png')

    def do_say(self, b, at):
        for i in range(b['lines']):
            n = self.page.locator('#words [data-next]')
            n.wait_for()
            if i == 0:
                self.fits(b['id'])
                self.shot(b['id'])
            line = self.page.locator('.g-line').inner_text()
            assert '{' not in line and '—' not in line and '–' not in line, line
            self.tap(n)
            self.page.wait_for_function('([t,n])=>GAME.at!==n||document.querySelector(".g-line")?.textContent!==t', arg=[line, at])
        self.leave(at)

    def do_badge(self, b, at):
        self.page.locator('#paper input').wait_for()
        self.tap('[data-name=Riley]')
        self.fits('badge')
        self.shot('badge')
        self.tap('#paper [data-next]')
        self.leave(at)
        assert self.state()['run']['name'] == 'Riley'

    def do_walk(self, b, at):
        go = self.page.locator('[data-walk]')
        go.wait_for()
        self.fits(b['id'])
        self.shot(b['id'])
        if self.mode == 'simple' and b['id'] == 'meet':     # walk there with the keys
            z = self.page.evaluate('GAME.stage.walk.body.z')
            self.page.keyboard.down('w')
            self.page.wait_for_function('z=>GAME.stage.walk.body.z<z-2.5', arg=z)
            self.page.keyboard.up('w')
        self.tap(go)
        self.leave(at)

    def do_sheet(self, b, at):
        self.fits('sheet')
        self.tap('#paper [data-next]')
        self.leave(at)

    def do_phone(self, b, at):
        self.page.locator('#phone.up [data-lesson]').wait_for()
        self.fits(b['id'])
        self.shot(b['id'])
        assert self.page.evaluate('getComputedStyle(document.querySelector("#phone")).display') != 'none'
        if self.mode == 'mouse':
            self.tap('[data-skip]')
            return self.leave(at)
        self.lesson(b)
        self.tap('[data-away]')
        self.leave(at)

    def lesson(self, b):
        self.tap('[data-lesson]')
        assert self.page.evaluate('GAME.stage.rig===null&&!document.querySelector("#scene canvas")'), 'the picture of the game is still there while a lesson is open'
        inside = self.page.frame_locator('#phone iframe')
        inside.locator('.play-head h2').wait_for(timeout=60_000)
        frame = self.page.frames[-1]
        frame.wait_for_function('window.Rig&&Rig.current&&Rig.current.api')
        assert not frame.evaluate('[...document.querySelectorAll("a[href]")].filter(a=>a.getAttribute("href")[0]!=="#").length'), 'a link leads out of the lesson'
        for k, step in enumerate(b['steps']):
            frame.wait_for_function('''s=>{const c=Rig.current,t=c.L.stops[c.step];return t&&t.title.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===s&&!c.rig.flying&&c.api.task}''', arg=step, timeout=30_000)
            frame.evaluate('Rig.current.api.right()')
            frame.wait_for_function('Rig.current.api.score[Rig.current.step]!==null&&!Rig.current.busy', timeout=45_000)
            assert not self.errors, (step, self.errors, self.lost)
            if k == 1 and b['id'] == 'learn-torque':        # leave in the middle: what is done stays done
                self.tap('[data-home]')
                assert '2 of 5' in self.page.locator('.g-home h3').inner_text()
                self.tap('[data-lesson]')
                self.page.frame_locator('#phone iframe').locator('.play-head h2').wait_for(timeout=60_000)
                frame = self.page.frames[-1]
                frame.wait_for_function('window.Rig&&Rig.current&&Rig.current.api')
                continue
            self.page.wait_for_timeout(650)
            frame.locator('.onward').click()
        self.page.locator('#phone [data-away]').wait_for()
        n = len(b['steps'])
        assert f'{n} of {n}' in self.page.locator('.g-home h3').inner_text()

    def do_slide(self, b, at):
        self.page.locator('[data-slide]').wait_for()
        self.fits(b['id'])
        go = self.page.locator('[data-go]')
        if b['marks']:
            low = b['low']
            for top, word in b['marks']:
                if word is not True:
                    self.slide(max(low, b['low'] + int((min(top, b['high']) - b['low']) / b['step'] + 1e-6) * b['step']))
                    self.tap(go)
                    self.note(b['id'])
                else:
                    good = top
                low = top
            self.slide({'twist': 8, 'tail': .375, 'mirror': 42}.get(b['id'], good))
        else:
            self.slide(62)
        self.shot(b['id'])
        self.tap(go)
        self.onward(at)

    def onward(self, at):
        self.page.locator('#card .g-note.ok').wait_for()
        self.fits('good')
        self.tap('#card [data-next]')
        self.leave(at)

    def do_pick(self, b, at):
        self.page.locator('.g-names').wait_for()
        self.page.wait_for_timeout(200)
        self.fits(b['id'])
        self.shot(b['id'])
        self.tap('.g-names summary')
        for n in b['names']:
            if n != b['want']:
                self.tap(f'.g-names [data-k={n}]')
                self.note(b['id'])
        x, y = self.aim(b['want'])                         # the right one: on the part itself
        self.page.touchscreen.tap(x, y) if self.touch else self.page.mouse.click(x, y)
        self.onward(at)

    def aim(self, part):
        """A point of the page where this part is in front and no button lies over it."""
        q = self.page.evaluate('''n=>{const r=GAME.stage.rig,c=r.canvas,b=c.getBoundingClientRect(),bx=r.boxOf(n),l=[];r.cam.updateMatrixWorld();for(let i=0;i<1100;i++){const p=new THREE.Vector3(bx.min.x+(bx.max.x-bx.min.x)*Math.random(),bx.min.y+(bx.max.y-bx.min.y)*Math.random(),bx.min.z+(bx.max.z-bx.min.z)*Math.random()).project(r.cam),x=b.left+(p.x+1)/2*b.width,y=b.top+(1-p.y)/2*b.height;if(document.elementFromPoint(x,y)!==c)continue;const h=r.hit({clientX:x,clientY:y});if(h&&(h.name===n||(h.all||[]).includes(n)))return[x,y]}return null}''', part)
        assert q, ('nobody can tap this part from here', part)
        return q

    def do_order(self, b, at):
        self.page.locator('.g-names').wait_for()
        self.fits(b['id'])
        self.shot(b['id'])
        self.tap('.g-names summary')
        self.tap(f'.g-names [data-k={b["want"][1]}]')
        self.note(b['id'])
        for n in b['want'][:-1]:
            self.tap(f'.g-names [data-k={n}]')
        x, y = self.aim(b['want'][-1])
        self.page.touchscreen.tap(x, y) if self.touch else self.page.mouse.click(x, y)
        self.onward(at)

    def do_place(self, b, at):
        self.page.locator('.g-names').wait_for()
        self.page.wait_for_timeout(250)
        self.fits(b['id'])
        self.shot(b['id'])
        self.tap('.g-names summary')
        first = [k for k in (b['pieces'] or b['names']) if k != (b['wantPiece'] or b['want'])][0]
        self.tap(f'.g-names [data-k={first}]')
        self.note(b['id'])
        self.page.wait_for_timeout(1900)                    # it goes back to where it was
        self.tap('.g-names summary')                        # the list closes, so it covers nothing
        want = b['want']
        a, z = self.spot('S.rig.boxOf&&S.car.box().getCenter(new THREE.Vector3())'), self.spot(f'S.car.places()["{want}"]')
        self.drag(a, z)
        self.onward(at)

    def do_turn(self, b, at):
        if self.page.evaluate('GAME.beat.turn===true'):
            self.page.locator('#words [data-opt]').first.wait_for()
            self.fits('turn')
            self.shot('turn')
            self.tap(f'#words [data-opt="{1 if self.mode == "mouse" else 0}"]')
            return self.leave(at)
        self.page.locator('[data-slide]').wait_for()
        self.fits(b['id'])
        self.tap('[data-go]')
        self.note(b['id'])
        a = self.spot('S.rig.middle("dialWrench")')
        self.drag(a, (a[0] + 330, a[1]))
        assert self.page.evaluate('GAME.stage.H.dragNow') == 14, 'the dial wrench does not turn by hand'
        self.shot(b['id'])
        self.tap('[data-go]')
        self.tap('#card [data-opt="0"]')
        self.note(b['id'])
        self.tap(f'#card [data-opt="{b["read"]}"]')
        self.onward(at)

    def do_pull(self, b, at):
        self.page.locator('[data-slide]').wait_for()
        self.fits(b['id'])
        self.tap('[data-go]')
        self.note('too early')
        self.slide(1)
        self.note('too far')
        self.slide(0)
        for v in (.2, .4, .6, .8):
            self.slide(v)
        assert self.page.locator('.g-click').inner_text().strip(), 'no click'
        self.shot(b['id'])
        self.tap('[data-go]')
        self.onward(at)

    def do_watch(self, b, at):
        self.page.wait_for_timeout(600)
        self.shot(b['id'])
        self.tap('[data-go]')
        self.leave(at)

    def do_ask(self, b, at):
        self.page.locator('#words [data-opt]').first.wait_for()
        self.fits(b['id'])
        self.shot(b['id'])
        for i in range(3):
            if i != b['c']:
                self.tap(f'#words [data-opt="{i}"]')
                self.note(b['id'])
        self.fits(b['id'])
        self.tap(f'#words [data-opt="{b["c"]}"]')
        self.leave(at)

    def do_hunt(self, b, at):
        for s in b['spots']:
            self.page.locator(f'[data-spot={s["id"]}]').wait_for()
            self.fits('hunt')
            self.tap(f'[data-spot={s["id"]}]')
            self.page.locator('#card [data-bad]').wait_for()
            self.shot('hunt-' + s['id'])
            self.tap('[data-fine]' if s['bad'] else '[data-bad]')
            self.note(s['id'])
            self.fits(s['id'])
            self.tap('[data-bad]' if s['bad'] else '[data-fine]')
            if s['bad']:
                self.tap('.g-names summary')
                self.tap('.g-names [data-k=spA]')
                self.note('spA')
                x, y = self.aim('spC')
                self.page.touchscreen.tap(x, y) if self.touch else self.page.mouse.click(x, y)
            self.page.locator('#card .g-note.ok').wait_for()
            self.tap('#card [data-next]')
        self.leave(at)

    def do_entry(self, b, at):
        for i, c in enumerate(b['rows']):
            self.page.locator('#paper [data-opt]').first.wait_for()
            self.tap(f'#paper [data-opt="{(c + 1) % 3}"]')
            self.note('entry')
            self.fits('entry')
            self.tap(f'#paper [data-opt="{c}"]')
        self.shot('entry')
        self.tap('#paper [data-next]')
        self.leave(at)

    def do_sign(self, b, at):
        self.tap('#paper [data-go]')
        self.page.locator('.g-by.signed').wait_for()
        self.shot('sign')
        self.tap('#paper [data-next]')
        self.leave(at)

    # ---------- the checks around it ----------
    def back(self, at):
        """Close the page in the middle and come back."""
        was = self.state()
        self.open()
        assert self.page.locator('[data-goon]').is_visible(), 'no way back into the story after a reload'
        self.tap('[data-goon]')
        self.page.wait_for_function('n=>GAME.at===n&&GAME.beat', arg=was['at'])
        now = self.state()
        assert now['id'] == was['id'] and now['run']['name'] == was['run']['name'] and now['run']['clock'] == was['run']['clock'], (was, now)

    def pocket(self):
        """The phone from the button at the top, and back to the same spot."""
        self.page.locator('[data-walk]').wait_for()
        spot = 'JSON.stringify([GAME.stage.walk.body.x,GAME.stage.walk.body.z].map(v=>+v.toFixed(2)))'
        was = self.page.evaluate(spot)
        self.tap('#phone-btn')
        self.page.locator('#phone.up [data-lesson]').wait_for()
        self.page.evaluate('GAME.stage.close()')            # what a lesson does to the picture
        self.tap('[data-away]')
        self.page.locator('[data-walk]').wait_for()
        self.page.wait_for_timeout(300)
        assert self.page.evaluate(spot) == was, ('not the same spot', was, self.page.evaluate(spot))

    def level(self):
        self.open(first=True)
        assert 'Designed by Jarret A. Orcutt, instructional designer' in self.page.locator('#title').inner_text()
        self.fits('title')
        if self.mode == 'simple':                           # a game controller starts the game: button A on the title, and A again for Next
            self.page.evaluate('''()=>{const b=Array.from({length:17},()=>({pressed:false,value:0}));window.PAD={connected:true,axes:[0,0,0,0],buttons:b,mapping:'standard',index:0,id:'test'};navigator.getGamepads=()=>[PAD];dispatchEvent(new Event('gamepadconnected'))}''')
            for _ in range(2):
                self.page.evaluate("PAD.buttons[0].pressed=true")
                self.page.wait_for_timeout(120)
                self.page.evaluate("PAD.buttons[0].pressed=false")
                self.page.locator('#words [data-next]').wait_for()
                self.page.wait_for_timeout(250)
            assert self.page.locator('.g-line').inner_text() == self.page.evaluate("GAME.beats[0].say[1][1]"), 'the controller does not press the button'
            self.page.evaluate('navigator.getGamepads=()=>[]')
            self.page.evaluate('GAME.play(0)')
            self.page.wait_for_timeout(400)
        else:
            self.tap('[data-start]')
        first = os.environ.get('FROM')                      # begin at a later beat while you work on it
        if first:
            self.page.wait_for_function('GAME.beat')
            self.page.evaluate("([f,w])=>{GAME.run.way=w;GAME.run.name='Riley';GAME.play(GAME.beats.findIndex(b=>b.id===f))}", [first, 'fake' if self.mode == 'mouse' else 'honest'])
        done, jumps = [], {'to-crib', 'stripe', 'cards'}
        while True:
            self.page.wait_for_function('GAME.beat')
            s = self.state()
            if s['id'] == 'pay':
                break
            if s['id'] in jumps:
                jumps.discard(s['id'])
                self.back(s['at'])
                if s['id'] == 'to-crib':
                    self.pocket()
            done.append(self.beat())
        self.page.locator('.g-pay').wait_for()
        self.shot('pay')
        text, run = self.page.locator('#paper').inner_text(), self.state()['run']
        assert run['wrong'] == self.wrong and (first or self.wrong > 20), ('the wrong guesses were not counted', run['wrong'], self.wrong)
        assert run['way'] == ('fake' if self.mode == 'mouse' else 'honest') and ('Show me' in text) == (run['way'] == 'honest')
        assert first or ('fake-set' in done) == (run['way'] == 'fake')
        assert 'not a certificate' in text
        # one button erases it all
        self.page.evaluate('document.querySelector("#menu-btn").click()')
        self.fits('menu')
        self.tap('[data-erase]')
        self.page.evaluate('window.GAME_READY=false')
        self.tap('[data-erase]')
        self.page.wait_for_function('window.GAME_READY')
        left = self.page.evaluate('Object.entries(localStorage).filter(([k,v])=>/torque|tool-control|safety-wire|Riley/.test(v)||k==="hangar-five-game-1")')
        assert self.page.locator('[data-start]').is_visible() and not left, ('not erased', left)
        if self.mode == 'simple':
            self.others()
        assert not self.errors, self.errors
        assert not self.away, ('asked another server', self.away)
        print(f'good  {self.mode:7} {len(done)} beats, {self.wrong} wrong answers on purpose, network off, {time.time() - self.t0:.0f} s', flush=True)
        self.browser.close()

    def others(self):
        """No WebGL2: a clear message and the written lesson. And the page for reviewers."""
        self.page.goto(BASE + 'game/index.html?no3d')
        self.page.wait_for_function('window.GAME_READY')
        assert 'cannot show the 3D picture' in self.page.locator('#no3d').inner_text()
        for s in ('tool-control', 'torque', 'safety-wire'):
            self.tap(f'[data-read={s}]')
            inside = self.page.frame_locator('#no3d iframe')
            inside.locator('main h1').first.wait_for()
            assert len(inside.locator('main').inner_text()) > 3000, ('the written lesson is short', s)
        self.page.goto(BASE + 'game/for-reviewers.html')
        self.page.wait_for_function('window.GAME_REVIEW')
        text = self.page.locator('main').inner_text().replace('\u2019', "'")
        plain = lambda w: w.replace('\u2019', "'").replace('{name}', 'Sam').replace('{guess}', '(the number the player set)')
        words = self.page.evaluate('''()=>{const l=[],go=v=>{if(typeof v==='string'){if(/ /.test(v)&&v.length>12)l.push(v)}else if(v&&typeof v==='object')Object.values(v).forEach(go)};go(GAME_LEVEL.scenes);return l}''')
        lost = [w for w in words if plain(w) not in text]
        assert not lost, ('not on the page for reviewers', lost[:5])
        broken = self.page.evaluate('[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)')
        assert not broken, broken


def files():
    for tool in ('lower', 'files'):
        r = subprocess.run(['node', str(ROOT / 'game/tools' / f'{tool}.mjs'), '--check'], capture_output=True, text=True)
        assert r.returncode == 0, r.stdout + r.stderr


if __name__ == '__main__':
    modes = sys.argv[2:] or ['touch', 'mouse', 'simple']
    if len(modes) > 1:
        files()
        runs = [subprocess.Popen([sys.executable, __file__, BASE, m]) for m in modes]
        sys.exit(max([r.wait() for r in runs]))
    with sync_playwright() as p:
        Player(p, modes[0]).level()
