"""The shop planner.  python tests/planner.py [url] [wide|phone|link|print|words]
wide and phone: samples pass, place, move, turn, copy, delete, undo, save. link: sharing, and links that somebody has changed. print: the paper. words: a browser without 3D."""
import sys,os,json,base64
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','.claude','build'))
try:from slot import slot
except ImportError:
    from contextlib import nullcontext as slot
from playwright.sync_api import sync_playwright
A=sys.argv[1:];URL=next((a for a in A if a.startswith('http')),'http://127.0.0.1:8707/').rstrip('/')+'/planner.html';PART=[a for a in A if a in('wide','phone','link','print','words')] or ['wide','phone','link','print','words'];bad=[]
def ok(v,t):
    if not v:bad.append(t);print('  FAIL',t)
def shelves(q):   # open every group in the Add list, as a visitor does
    for d in q.locator('#add details:not([open]) summary').all()[::-1]:d.click()
def page(b,ph=False,**k):
    c=b.new_context(viewport={'width':390 if ph else 1360,'height':844 if ph else 820},has_touch=ph,is_mobile=ph,reduced_motion='reduce',**k);q=c.new_page();q.set_default_timeout(120000);q.er=[]
    q.on('pageerror',lambda e:q.er.append(str(e)[:300]));q.on('console',lambda m:q.er.append(m.text[:300]) if m.type=='error' else None);q.on('dialog',lambda d:(q.er.append('dialog '+d.message),d.dismiss()));q.goto(URL);q.wait_for_function('window.Shop');shelves(q);return q
plan=lambda q:json.loads(q.evaluate('JSON.stringify(Shop.plan)'))
code=lambda o:base64.urlsafe_b64encode((o if isinstance(o,str) else json.dumps(o)).encode()).decode().rstrip('=')
def end(q,t):
    ok(not q.er,f'{t} page errors {q.er[:3]}');ok(q.evaluate('document.documentElement.scrollWidth<=innerWidth'),t+' sideways scroll');q.context.close();print(t,'done')
def work(b,ph):
    t='phone' if ph else 'wide';q=page(b,ph);press=(lambda s:q.locator(s).first.tap()) if ph else (lambda s:q.locator(s).first.click())
    ok(any(x['ok'] is False for x in json.loads(q.evaluate('JSON.stringify(Shop.list)'))),t+' the first shop has mistakes')
    for k in('electronics','drone','metal','aircraft'):
        q.select_option('#kind',k);press('[data-start=done]');q.wait_for_timeout(300);g,o=(q.get_attribute('#checks','data-'+x) for x in('good','of'));ok(g==o and int(g)>9,f'{t} finished {k} passes {g} of {o}')
        press('[data-start=faults]');q.wait_for_timeout(200);ok(int(q.get_attribute('#checks','data-good'))<=int(q.get_attribute('#checks','data-of'))-3,f'{t} mistakes in {k}')
        if not ph:q.wait_for_timeout(500);s=q.evaluate('Shop.view.stats()');ok(s['meshes']<=300 and s['triangles']<=450000,f'{t} {k} weight {s}');print(' ',k,s)
    q.select_option('#kind','electronics');press('[data-start=empty]');n=len(plan(q)['i']);press('[data-add=bench]');it=plan(q)['i'];ok(len(it)==n+1 and it[-1]['t']=='bench',t+' add')
    a=plan(q)['i'][-1];press('#held [data-k=e]');press('#held [data-k=s]');z=plan(q)['i'][-1];ok(z['x']-a['x']==.5 and z['z']-a['z']==.5,t+' move with buttons')
    press('#held [data-k=t]');ok(plan(q)['i'][-1]['r']==(a['r']+1)%4,t+' turn');press('#held [data-k=c]');ok(len(plan(q)['i'])==n+2,t+' copy');press('#held [data-k=x]');ok(len(plan(q)['i'])==n+1,t+' delete')
    press('#held [data-k=u]');ok(len(plan(q)['i'])==n+2,t+' undo');press('#held [data-k=r]');ok(len(plan(q)['i'])==n+1,t+' redo')
    # drag on the plan
    i=len(plan(q)['i'])-1;q.locator('#plan').scroll_into_view_if_needed();q.wait_for_timeout(100)
    pos=lambda x,y:q.evaluate('([x,y])=>{const s=document.querySelector("#plan svg"),p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return[p.x,p.y]}',[x,y]);a=plan(q)['i'][i];p1=pos(a['x'],a['z']);p2=pos(a['x']+6,a['z']+4)
    if ph:
        q.touchscreen.tap(*p1);ok(q.evaluate('Shop.sel')==i,t+' tap chooses');s=q.context.new_cdp_session(q);P=lambda x:[{'x':x[0],'y':x[1]}];s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(p1)})
        for f in(.3,.6,1):s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P([p1[0]+(p2[0]-p1[0])*f,p1[1]+(p2[1]-p1[1])*f])})
        s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:q.mouse.move(*p1);q.mouse.down();q.mouse.move(p1[0]+20,p1[1]+10);q.mouse.move(*p2,steps=4);q.mouse.up();ok(q.evaluate('Shop.sel')==i,t+' click chooses')
    z=plan(q)['i'][i];ok(abs(z['x']-a['x']-6)<=1 and abs(z['z']-a['z']-4)<=1,f'{t} drag {a} {z}')
    if not ph:   # keys only
        q.focus('#plan');q.keyboard.press('.');s=q.evaluate('Shop.sel');q.keyboard.press(',');ok(q.evaluate('Shop.sel')!=s,'keys choose');q.evaluate(f'Shop.pick({i})');q.keyboard.press('ArrowLeft');ok(plan(q)['i'][i]['x']==z['x']-.5,'arrow key moves');q.keyboard.press('r');ok(plan(q)['i'][i]['r']==(z['r']+1)%4,'R turns');q.keyboard.press('Delete');ok(len(plan(q)['i'])==i,'Delete removes');q.keyboard.press('Control+z');ok(len(plan(q)['i'])==i+1,'Control Z')
        press('[data-add=tools]');k=q.evaluate('Shop.sel');r=plan(q)['i'][k]['r'];seen={r}
        for _ in range(3):q.click('#held [data-k=t]');seen.add(plan(q)['i'][k]['r'])
        ok(len(seen)==4,f'a wall item goes to all four walls {seen}')
    q.evaluate('Shop.pick(-1)');press('[data-check=needs] summary');ok(q.locator('[data-check=needs] .in').is_visible() and 'Source' in q.inner_text('[data-check=needs]'),t+' a check opens')
    q.fill('#wide','500');q.keyboard.press('Tab');ok(plan(q)['w']==100,t+' width stops at 100');ok(all(0<=x['x']<=100 for x in plan(q)['i']),t+' items inside')
    q.fill('#name','Test shop');q.keyboard.press('Tab');want=plan(q);press('[data-v=room]');q.wait_for_function('Shop.view',timeout=60000);q.wait_for_timeout(500);press('[data-v=plan]');q.reload();q.wait_for_function('window.Shop');ok(plan(q)==want,t+' saved in the browser');end(q,t)
def link(b):
    q=page(b);q.select_option('#kind','metal');q.click('[data-start=done]');q.fill('#name','A <b>shop</b>');q.fill('#who','Private Name');q.click('#share');u=q.input_value('#url');ok('#shop=' in u,'link made');raw=u.split('#shop=')[1];ok('Private' not in base64.urlsafe_b64decode(raw+'='*(-len(raw)%4)).decode(),'the link has no student name');want=plan(q);end(q,'make a link')
    q=page(b);q.click('[data-add=chest]');own=plan(q);q.goto('about:blank');q.goto(u);q.wait_for_function('window.Shop');ok(plan(q)==want,'the link opens the same shop');ok(q.input_value('#name')=='A <b>shop</b>','the name stays text');q.click('#note button');ok(plan(q)==own,'back to my shop')
    q.goto('about:blank');q.goto(u);q.wait_for_function('window.Shop');shelves(q);q.click('[data-add=chest]');q.reload();q.wait_for_function('window.Shop');ok(len(plan(q)['i'])==len(want['i'])+1,'a changed shared shop is saved');q.click('#earlier');ok(plan(q)==own,'my earlier shop is kept');end(q,'open a link')
    evil=[code({'k':'__proto__','w':1e9,'d':-5,'n':'<img src=x onerror=alert(1)>\u202e'+'x'*500,'i':[['__proto__',1,1,1],[0,1e99,-7,99],[0,'a',None,{}],[999,1,1,1],{'t':'constructor','x':1},{'t':'bench','x':3,'z':3,'r':1.7},None,'x']+[[0,5,5,0]]*500}),code([]),code('null'),code('{"i":'),code({'i':{'length':1e9}}),'%%%','A'*20000,'']
    for k,e in enumerate(evil):
        q=page(b);q.goto('about:blank');q.goto(URL+'#shop='+e);q.wait_for_function('window.Shop');p=plan(q);ok(p['k'] in('electronics','drone','metal','aircraft') and 16<=p['w']<=100 and 16<=p['d']<=100 and len(p['n'])<=60 and len(p['i'])<=90 and all(0<=i['x']<=p['w'] and 0<=i['z']<=p['d'] and i['r'] in(0,1,2,3) for i in p['i']),f'changed link {k} is cleaned')
        ok(q.locator('main img, #plan img, #plan script').count()==0,f'changed link {k} adds nothing to the page');q.evaluate("dispatchEvent(new Event('beforeprint'))");ok(q.locator('#sheet img[src=x]').count()==0,f'changed link {k} adds nothing to the paper');end(q,f'changed link {k}')
def paper(b):
    q=page(b);q.click('[data-start=done]');q.fill('#name','North shop');q.fill('#who','A Student');q.evaluate('window.print=()=>{window.asked=1}');q.click('#print');ok(q.evaluate('window.asked')==1,'the print window opens');q.emulate_media(media='print');s=q.inner_text('#sheet');ok(all(x in s for x in('North shop','A Student','Shop designer','Designed by J. A. Orcutt','Parts list','Static safe bench','Check list')),'the paper has every part');ok(not q.locator('header').is_visible() and q.locator('#sheet svg').is_visible(),'only the plan is on paper')
    n=plan(q)['i'];ok(q.locator('#sheet [data-part=static] td').last.inner_text()==str(sum(i['t']=='static' for i in n)),'the count is right');d=q.pdf(prefer_css_page_size=True);c=d.count(b'/Type /Page')-d.count(b'/Type /Pages');ok(2<=c<=3,f'{c} sheets of paper');q.emulate_media(media='screen');end(q,'print')
def words(b):
    q=page(b);q.context.add_init_script("HTMLCanvasElement.prototype.getContext=(f=>function(t,...a){return /webgl/.test(t)?null:f.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)");q.reload();q.wait_for_function('window.Shop')
    q.click('[data-v=room]');q.wait_for_function("/cannot show 3D/.test(document.querySelector('#main').innerText)",timeout=60000);q.click('[data-v=plan]');q.click('[data-start=done]');n=len(plan(q)['i']);q.click('[data-add=bench]');q.click('#held [data-k=e]');q.click('#held [data-k=t]');ok(len(plan(q)['i'])==n+1,'without 3D items can be added');q.click('#held [data-k=x]');ok(len(plan(q)['i'])==n,'without 3D items can be deleted')
    q.er[:]=[x for x in q.er if 'Error creating WebGL context' not in x] # three.js says so when a browser has no WebGL, which this part causes
    end(q,'words')
with slot():
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11'])
        for x in PART:{'wide':lambda:work(b,False),'phone':lambda:work(b,True),'link':lambda:link(b),'print':lambda:paper(b),'words':lambda:words(b)}[x]()
        b.close()
print('FAILED '+str(len(bad)) if bad else 'planner ok: '+', '.join(PART));sys.exit(bool(bad))
