"""The three workplaces in walk.html.  python tests/places.py [url] [hangar|factory|flightline] [wide|phone|words]
Goes to every stop and answers every check with buttons, taps and keys. Fails on page errors, sideways scroll and a picture that is too heavy."""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','.claude','build'))
try:from slot import slot
except ImportError:
    from contextlib import nullcontext as slot
from playwright.sync_api import sync_playwright
A=sys.argv[1:];URL=next((a for a in A if a.startswith('http')),'http://127.0.0.1:8707/').rstrip('/')+'/'
PL=[a for a in A if a in('hangar','factory','flightline')] or ['hangar','factory','flightline'];MODES=[a for a in A if a in('wide','phone','words')] or ['wide','phone','words']
SIZE={'wide':(1360,820),'phone':(390,844),'words':(1360,820)};bad=[]
def ok(v,t):
    if not v:bad.append(t);print('  FAIL',t)
def run(b,pl,mode):
    ph=mode=='phone';w,h=SIZE[mode];c=b.new_context(viewport={'width':w,'height':h},has_touch=ph,is_mobile=ph,reduced_motion='reduce');q=c.new_page();er=[];n=f'{pl} {mode}'
    q.on('pageerror',lambda e:er.append(str(e)[:300]));q.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None)
    if mode=='words':q.add_init_script("HTMLCanvasElement.prototype.getContext=(f=>function(t,...a){return /webgl/.test(t)?null:f.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)")
    q.goto(f'{URL}walk.html?place={pl}');q.wait_for_function("window.Walk&&(Walk.walker||Walk.hall===false)",timeout=90000)
    stops=q.evaluate('Walk.place.stops.map(s=>s.id)');spots=q.evaluate('Walk.place.spots.map(s=>[s.id,s.bad])');ok(8<=len(stops)<=10,n+' number of stops');ok(sum(x[1] for x in spots)==6,n+' six hazards')
    press=(lambda s:q.locator(s).first.tap()) if ph else (lambda s:q.locator(s).first.click())
    done=lambda:int(q.get_attribute('#card','data-done'))
    side=lambda t:ok(q.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'{n} sideways scroll, {t}')
    if mode=='words':
        ok('cannot show 3D' in q.inner_text('#view'),n+' says that 3D is missing')
        for i in stops:
            q.click(f'#list [data-stop="{i}"] summary');ok(len(q.inner_text(f'#list [data-stop="{i}"]'))>200,f'{n} words of {i}')
        for i,hz in spots:
            d=q.locator(f'[data-check="{i}"]');d.get_by_text('This is fine' if hz else 'This is a hazard').click();ok('Look again' in d.inner_text(),f'{n} wrong answer at {i}');d.get_by_text('This is a hazard' if hz else 'This is fine').click();ok('The rule' in d.inner_text() and d.locator('a[href^=https]').count()>=1,f'{n} rule at {i}')
        ok(done()==10,n+' all checks in words')
    else:
        # every stop: buttons in the picture, or the N key
        q.focus('.walk') if not ph else None
        for k in range(1,len(stops)+1):
            want=stops[k%len(stops)]
            if ph:press('.walk-next')
            else:q.keyboard.press('n')
            try:q.wait_for_function(f"Walk.walker.at&&Walk.walker.at.id==='{want}'&&!Walk.walker.busy&&location.hash==='#{want}'",timeout=15000)
            except Exception:ok(False,f'{n} stop {want}');continue
            ok(q.evaluate("(s=>Math.hypot(Walk.walker.body.x-s.at[0],Walk.walker.body.z-s.at[1])<2.6)(Walk.walker.at)"),f'{n} stands at {want}')
        ok(q.evaluate('Walk.kept[Walk.place.id].seen.length')==len(stops),n+' remembers stops')
        # the list of places
        press('.walk-go');press(f'.walk-list [data-stop="{stops[3]}"]');q.wait_for_function(f"location.hash==='#{stops[3]}'",timeout=15000);side('tour')
        # the hunt
        press('#card .seg button:nth-child(2)')
        for k,(i,hz) in enumerate(spots):
            if ph:press(f'[data-spot="{i}"]')
            else:q.focus(f'[data-spot="{i}"]');q.keyboard.press('Enter')
            try:q.wait_for_function(f"document.querySelector('#card h2').textContent===Walk.place.spots.find(s=>s.id==='{i}').name&&!Walk.walker.busy",timeout=15000)
            except Exception:ok(False,f'{n} reach {i}');continue
            q.wait_for_timeout(120)
            ok(q.evaluate(f"(s=>Math.hypot(Walk.walker.body.x-s.at[0],Walk.walker.body.z-s.at[2])<=s.reach+1)(Walk.scene.world.things.find(s=>s.id==='{i}'))"),f'{n} close to {i}')
            yes,no=('This is a hazard','This is fine') if hz else ('This is fine','This is a hazard')
            hit=lambda t:(q.locator('#card').get_by_text(t).tap() if ph else (q.locator('#card').get_by_text(t).focus(),q.keyboard.press('Enter')))
            hit(no);ok('Look again' in q.inner_text('#card') and done()==k,f'{n} hint at {i}');hit(yes);ok(done()==k+1 and 'The rule' in q.inner_text('#card'),f'{n} answer at {i}')
            if hz:ok(q.evaluate(f"!Walk.scene.hot['{i}'].bad.visible&&Walk.scene.hot['{i}'].good.visible"),f'{n} {i} is put right in 3D')
            press('#card .btn:text-is("All checks")')
        ok('You found all 6' in q.inner_text('#card'),n+' end of the hunt');side('hunt')
        s=q.evaluate('Walk.hall.stats()');ok(s['meshes']<=300 and s['triangles']<=450000,f'{n} weight {s}');print(' ',n,s)
        if not ph:
            q.focus('.walk');a=q.evaluate('[Walk.walker.body.x,Walk.walker.body.z,Walk.walker.body.yaw]');q.keyboard.down('ArrowLeft');q.wait_for_timeout(500);q.keyboard.up('ArrowLeft');q.keyboard.down('w');q.wait_for_timeout(700);q.keyboard.up('w');z=q.evaluate('[Walk.walker.body.x,Walk.walker.body.z,Walk.walker.body.yaw]');ok(a[2]!=z[2] and abs(a[0]-z[0])+abs(a[1]-z[1])>.3,n+' arrows and W')
        q.reload();q.wait_for_function('window.Walk&&Walk.walker',timeout=90000);ok(q.evaluate('Walk.kept[Walk.place.id].done.length')==10,n+' remembers the hunt')
    for u in set(q.eval_on_selector_all('main a[href^="lessons/"]','l=>l.map(a=>a.href)')):ok(q.request.get(u).ok,n+' dead link '+u)
    if mode=='words':er[:]=[x for x in er if 'Error creating WebGL context' not in x] # three.js says so when a browser has no WebGL, which this part causes
    ok(not er,f'{n} page errors {er[:3]}');side('end');c.close();print(n,'done')
with slot():
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11'])
        for pl in PL:
            for m in MODES:run(b,pl,m)
        b.close()
print('FAILED '+str(len(bad)) if bad else 'places ok: '+', '.join(PL)+' / '+', '.join(MODES));sys.exit(bool(bad))
