"""Plays The Shift with real clicks.
   python .claude/build/slot.py python tests/shift.py http://127.0.0.1:8707/ [electrical|quality|drones|structures|aircraft|shift] [seeds=3,8] [only=JOB] [shots=FOLDER]
A bay plays each of its jobs, wide and phone: once right, and once with every wrong move first, with a reload in the middle. More seeds run without pictures of the screen.
`shift` plays whole shifts: clock in, a role, a mixed shift, a reload, the report, and all 24 jobs through the page's own buttons.
Fails on a page error, on sideways scroll, on a wrong move without a reason, on a wrong count, and on a job that cannot be finished."""
import sys,re
from pathlib import Path
from playwright.sync_api import sync_playwright
A=sys.argv[1:];BASE=next((a for a in A if a.startswith('http')),'http://127.0.0.1:8707/');opt=lambda n,d=None:next((a[len(n)+1:] for a in A if a.startswith(n+'=')),d)
BAYS=['electrical','quality','drones','structures','aircraft'];WHAT=[a for a in A if a in BAYS+['shift']] or BAYS+['shift'];SHOTS=opt('shots');SEEDS=[int(x) for x in opt('seeds','3,8,21,34').split(',')];ONLY=opt('only');FAILS=[];ERR=[];LAST=''
def ok(c,t):
    if not c:FAILS.append(t);print('  FAIL  '+t)
def launch(p):
    for o in ({'channel':'chrome','args':['--use-angle=d3d11']},{'channel':'chrome'},{}):
        try:return p.chromium.launch(**o)
        except Exception as e:x=e
    raise x
def page(b,phone,q=''):
    c=b.new_context(viewport={'width':390,'height':844} if phone else {'width':1360,'height':820},has_touch=phone,is_mobile=phone,reduced_motion='reduce');g=c.new_page()
    g.on('pageerror',lambda e:ERR.append(LAST+' '+str(e)[:400]));g.on('console',lambda m:ERR.append(LAST+' '+m.text[:500]) if m.type=='error' else None);g.goto(BASE+'shift.html?rush'+q);ready(g);return g
def ready(g):g.wait_for_function('window.JOB&&JOB.s&&!JOB.busy&&document.querySelector("#job [data-do]")',timeout=60000)
def free(g):g.wait_for_function('!JOB.busy',timeout=40000)
def slide(g,v):g.evaluate('v=>{const r=document.querySelector("#job .job-range input");r.value=v;r.dispatchEvent(new Event("input"))}',v)
def click(g,k):
    free(g);b=g.locator(f'#job .job-card [data-do="{k}"]').first
    try:b.scroll_into_view_if_needed(timeout=4000);b.click(timeout=6000)
    except Exception as e:raise Exception(f'{LAST}: no button {k} among '+str(g.evaluate('[...document.querySelectorAll("#job [data-do]")].map(b=>b.dataset.do+(b.disabled?"*":""))'))) from None
    free(g)
def do(g,m):
    if len(m)>1:slide(g,m[1])
    click(g,m[0])
def side(g,t):ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),t+': something sticks out sideways')
def shot(g,n):
    if SHOTS:g.wait_for_timeout(450);Path(SHOTS).mkdir(parents=True,exist_ok=True);g.evaluate('scrollTo(0,document.querySelector("#job").offsetTop)');g.wait_for_timeout(250);g.screenshot(path=str(Path(SHOTS)/(n+'.png')))
def play(g,t,wrong=False,reload=False,pics=False,end=lambda g:g.evaluate('JOB.s.jobs[JOB.ids[0]]')):
    """One job, from its first step to the board."""
    seen=set();n=0;steps=g.evaluate('JOB.stages.length');half=False
    for i in range(90):
        if not g.evaluate('JOB.s.at'):return n,steps
        st,won,kind=g.evaluate('(()=>{const m=JOB.s.jobs[JOB.s.at];return[m.st,m.won,JOB.stages[m.st].kind]})()')
        if wrong and not won:
            bad=[b for b in g.evaluate('JOB.wrong()') if (st,str(b),g.evaluate('JOB.s.jobs[JOB.s.at].i')) not in seen]
            if bad:
                if (st,)not in seen:seen.add((st,));n+=1
                do(g,bad[0]);seen.add((st,str(bad[0]),g.evaluate('JOB.s.jobs[JOB.s.at].i')));note=g.evaluate('document.querySelector("#job .job-note.bad")?.textContent||""');ok(len(note)>15,f'{t} step {st+1}: the wrong move {bad[0]} has no reason');ok(not g.evaluate('JOB.s.jobs[JOB.s.at].won'),f'{t} step {st+1}: a wrong move {bad[0]} won')
                if SHOTS and len(seen)==2:shot(g,f'{t}-x')
                side(g,t);continue
        if pics and not won and ('p',st)not in seen:seen.add(('p',st));shot(g,f'{t}-{st+1}a')
        m=g.evaluate('JOB.next()')
        if pics and not won and len(m)>1:slide(g,m[1])
        do(g,m)
        if pics and not won and g.evaluate('JOB.s.at&&JOB.s.jobs[JOB.s.at].won'):shot(g,f'{t}-{st+1}b')
        if reload and not half and i>=2 and g.evaluate('!!JOB.s.at'):
            half=True;a=g.evaluate('JSON.stringify(JOB.s)');g.reload();ready(g);ok(a==g.evaluate('JSON.stringify(JOB.s)'),t+': the reload lost something')
        side(g,t)
    raise Exception(t+': not finished. '+str(g.evaluate('JSON.stringify(JOB.s)')))
def bay(b,name):
    global LAST
    for phone in (False,True):
        g=page(b,phone);w='phone' if phone else 'wide';ids=[i for i in g.evaluate('JOB.ids') if g.evaluate('i=>JOB.bays[i]',i)==name and (not ONLY or i in ONLY.split(','))]
        for i in ids:
            for k,seed in enumerate(SEEDS if not phone else SEEDS[:2]):
                wrong=k%2==1;t=LAST=f'{i}-{w}-{seed}';before=len(FAILS)+len(ERR)
                try:
                    g.evaluate('a=>JOB.only(...a)',[i,seed]);ready(g);free(g);n,steps=play(g,t,wrong,wrong and k==1,bool(SHOTS) and k==0)
                    slips=g.evaluate('i=>JOB.s.jobs[i].slips.length',i);ok(slips==n,f'{t}: {slips} steps counted, {n} were wrong');ok(g.evaluate('JOB.s.jobs[JOB.s.ids[0]].done'),t+': not done')
                    if g.evaluate('!!JOB.rig'):
                        x=g.evaluate('JOB.rig.stats()');ok(x['triangles']<450000 and x['meshes']<300,f'{t}: too heavy {x}')
                except Exception as e:ok(False,f'{t}: {str(e)[:600]}');g.context.close();g=page(b,phone)
                print(('  ok    ' if len(FAILS)+len(ERR)==before else '  BAD   ')+f'{t}: {steps if "steps" in dir() else "?"} steps, '+('every wrong move first' if wrong else 'right the first time'))
        g.context.close()
def shift(b):
    global LAST
    for phone in (False,True):
        w='phone' if phone else 'wide'
        for run,role in ((5,'mix'),(6,'asm'),(7,'mech')) if not phone else ((8,'drone'),(9,'all')):
            LAST=t=f'shift-{w}-{role}';g=page(b,phone,f'&run={run}');shot(g,t+'-in') if run in(5,8) else None;click(g,'role-'+role);want=24 if role=='all' else 6;ok(g.evaluate('new Set(JOB.s.ids).size')==want,f'{t}: not {want} different jobs')
            if role=='mix':ok(g.evaluate('new Set(JOB.s.ids.map(i=>JOB.bays[i])).size')==5,t+': not all five bays')
            missed=0;shot(g,t+'-board')
            for k in range(want):
                m=g.evaluate('JOB.next()');do(g,m);LAST=f'{t} {g.evaluate("JOB.s.at")}';n,_=play(g,LAST,wrong=k==1,reload=k==2);missed+=n>0
                if k==3:g.reload();ready(g);ok(g.evaluate('Object.values(JOB.s.jobs).filter(j=>j.done).length')==4,t+': the reload on the board lost a job')
                side(g,t)
            click(g,'close');side(g,t);shot(g,t+'-report');text=g.inner_text('#job');ok(missed==1 and f'{want-1} of {want}' in text.replace('\n',' '),f'{t}: the report counts wrong');ok(g.locator('#job .job-body a[href^="lessons/"]').count()>=1,t+': no lesson link')
            for h in g.eval_on_selector_all('#job .job-body a[href^="lessons/"]','l=>l.map(a=>a.href)'):ok(g.request.get(h).ok,'dead link '+h)
            ok(g.evaluate('JOB.score()')==round(100*(want-1)/want),t+': wrong score');rec=g.evaluate('JSON.stringify(Object.entries(localStorage))');ok('shift/' in rec,t+': nothing in the record')
            g.reload();ready(g);ok('Clock out' in g.inner_text('#job'),t+': the report is gone after a reload');click(g,'again');ok(g.evaluate('!JOB.s.ids'),t+': no new shift');print(f'  ok    {t}: {want} jobs, report and record' if not FAILS else f'  done  {t}');g.context.close()
with sync_playwright() as p:
    b=launch(p)
    for w in WHAT:
        print(w)
        try:shift(b) if w=='shift' else bay(b,w)
        except Exception as e:ok(False,f'{LAST}: {str(e)[:700]}')
    b.close()
for e in dict.fromkeys(ERR):print('  ERROR '+e)
print(f'{len(FAILS)} failures, {len(set(ERR))} errors');sys.exit(bool(FAILS or ERR))
