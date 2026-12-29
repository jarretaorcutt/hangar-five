"""Plays the big job Grounded with real clicks.
   python .claude/build/slot.py python tests/grounded.py http://127.0.0.1:8707/ [wide|phone] [right] [mistakes] [random] [cases=gear,brakes] [shots=FOLDER]
right: all cases the right way. mistakes: every case with each wrong turn, then put right. random: random taps, after which the job must still be finishable.
Without words it does everything. Fails on a page error, a missing button, a case that cannot be finished, or a wrong score."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
A=sys.argv[1:];BASE=next((a for a in A if a.startswith('http')),'http://127.0.0.1:8707/');SHOTS=next((a[6:] for a in A if a.startswith('shots=')),None);FAILS=[];ERR=[]
ALL='gear brakes power mags compression controls fuel rivets corrosion static'.split();KEYS=next((a[6:].split(',') for a in A if a.startswith('cases=')),ALL);PARTS=[a for a in A if a in('right','mistakes','random')] or ['right','mistakes','random'];SIZES=[a for a in A if a in('wide','phone')] or ['wide','phone']
def ok(c,t):
    print(('  ok    ' if c else '  FAIL  ')+t,flush=True)
    if not c:FAILS.append(t)
COMMON='''window.PLAY={dos:()=>[...document.querySelectorAll('#job .job-card [data-do]')].filter(b=>!b.disabled).map(b=>b.dataset.do),
 tap(k){const b=document.querySelector(`#job .job-card [data-do="${k}"]`);if(!b)throw Error('no button '+k+' among '+PLAY.dos());b.click()},
 set(i,v){const r=document.querySelectorAll('#job .job-range input')[i];r.value=v;r.dispatchEvent(new Event('input'))},
 async free(){for(let i=0;i<400&&JOB.busy;i++)await new Promise(r=>setTimeout(r,5))},
 async solve(max=400){for(let i=0;i<max;i++){await PLAY.free();if(JOB.s.done)return i;const k=PLAY.next();if(!k)throw Error('stuck at step '+JOB.s.op+' with '+PLAY.dos()+' '+JSON.stringify(JOB.s));PLAY.tap(k)}throw Error('not done after '+max+': '+PLAY.dos()+' '+JSON.stringify(JOB.s))},
 async mess(n,seed){const r=Job.rng(seed);for(let i=0;i<n;i++){await PLAY.free();if(JOB.s.done)return;for(const e of document.querySelectorAll('#job .job-range input'))if(r()<.4){e.value=+e.min+Math.floor(r()*(e.max-e.min+1));e.dispatchEvent(new Event('input'))}for(const e of document.querySelectorAll('#job select'))if(r()<.5){e.selectedIndex=Math.floor(r()*e.options.length);e.dispatchEvent(new Event('change'))}const d=PLAY.dos().filter(k=>k!=='papers'&&!/^ncr-/.test(k)&&!/^pick-/.test(k));if(d.length)PLAY.tap(d[Math.floor(r()*d.length)])}}};'''
GR='''PLAY.next=()=>{const s=JOB.s,d=PLAY.dos(),has=k=>d.includes(k),C=JOB.CASES.find(c=>c.k===s.at),q=s.cases[s.at];
 if(!s.at)return has('finish')?'finish':'case-'+JOB.CASES.find(c=>!s.cases[c.k]?.done).k;if(q.done)return has('finish')?'finish':'hangar';
 if(q.stage==='check'){if(has('safe'))return'safe';const p=C.ids.find(i=>!q.seen.includes(i));return p?'chk-'+p:'cause'}
 if(q.stage==='cause')return JOB.proven()?'cause-'+C.right:'back';if(q.stage==='fix')return has('swap')?'back':has('fix-new')?'fix-new':'back';if(q.stage==='op')return'op';
 if(q.stage==='log'){for(const k of['what','date','who']){const e=document.querySelector(`[data-do="log-${k}"]`);e.value='0';e.dispatchEvent(new Event('change'))}return'enter'}return'rel-ok'};'''
def launch(p):
    for o in ({'channel':'chrome','args':['--use-angle=d3d11']},{'channel':'chrome'},{}):
        try:return p.chromium.launch(**o)
        except Exception as e:x=e
    raise x
def page(b,size,q,phone=False):
    c=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=phone,is_mobile=phone,reduced_motion='reduce');g=c.new_page()
    g.on('pageerror',lambda e:ERR.append(q+': '+str(e)[:500]));g.on('console',lambda m:ERR.append(q+': '+m.text[:400]) if m.type=='error' else None);g.goto(BASE+q)
    g.wait_for_function('window.JOB&&JOB.s!==undefined',timeout=60000);g.evaluate(COMMON+GR);return g
def shot(g,name):
    if SHOTS:g.wait_for_timeout(350);g.evaluate('JOB.rig?.frame?.()');Path(SHOTS).mkdir(parents=True,exist_ok=True);g.screenshot(path=str(Path(SHOTS)/f'{name}.png'))
def click(g,k):
    b=g.locator(f'#job .job-card [data-do="{k}"]').first;b.scroll_into_view_if_needed(timeout=5000);b.click(timeout=8000);g.wait_for_function('!JOB.busy',timeout=20000)
def wide_ok(g,what):ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),what+': nothing sticks out sideways')

def fits(g,k):
    r=g.evaluate("(()=>{const c=document.querySelector('#job .job-card').getBoundingClientRect();return [Math.round(c.left),Math.round(c.right),innerWidth]})()");return r[0]>=-1 and r[1]<=r[2]+1
def right(b,size,phone,n):
    print('Grounded,',n,'the right way',flush=True);g=page(b,size,'grounded.html?rush&run=3',phone)
    ok(g.evaluate("JOB.CASES.length===10&&JOB.CASES.every(c=>Object.values(c.checks).some(x=>x[3]==='proof')&&c.causes.some(x=>x[0]===c.right)&&!c.fixes[0][4])"),'ten cases, each with a check that proves its cause');shot(g,f'gr-{n}-0-hangar')
    for c in KEYS:
        i=0
        while True:
            g.wait_for_function('!JOB.busy',timeout=20000);at=g.evaluate('JOB.s.at');k='case-'+c if not at else g.evaluate('PLAY.next()')
            if at and g.evaluate('JOB.s.cases[JOB.s.at].done'):break
            if i>30 or not k:raise Exception(f'{c}: stuck with '+str(g.evaluate('PLAY.dos()')))
            click(g,k);shot(g,f'gr-{n}-{c}-{i:02}-{k}');i+=1
            if at and k.startswith('chk-') and SHOTS is None and g.evaluate("JOB.rig.stats().meshes")>300:ok(False,f'{c}: more than 300 meshes')
        s=g.evaluate("JOB.rig.stats()");z=g.evaluate(f"JOB.score('{c}')");ok(z==100 and fits(g,c),f"{c}: {z} points in {i} taps, {s.get('triangles')} triangles, {s.get('meshes')} meshes");ok(s.get('triangles',0)<450000 and s.get('meshes',0)<=300,c+': the picture stays light') if s.get('triangles',0)>=450000 or s.get('meshes',0)>300 else None
        click(g,'finish' if g.evaluate("PLAY.dos().includes('finish')") else 'hangar')
    if len(KEYS)==10:ok(g.evaluate('JOB.s.done&&JOB.total()')==100,'all ten faults: 100 points and back in service')
    else:click(g,'stop')
    shot(g,f'gr-{n}-report');wide_ok(g,'report');ok('Designed by Jarret A. Orcutt' in g.inner_text('.job-card'),'the credit is on the report')
    g.reload();g.wait_for_function('window.JOB&&JOB.s');ok(g.evaluate('JOB.s.done'),'the report is still there after a reload');g.context.close()
def mistakes(b,size,phone,n):
    print('Grounded,',n,'with mistakes',flush=True);g=page(b,size,'grounded.html?rush&run=5',phone)
    for c in KEYS:
        q=f'JOB.s.cases["{c}"]';C=g.evaluate(f"(()=>{{const c=JOB.CASES.find(x=>x.k==='{c}');return{{right:c.right,wrong:c.causes.filter(x=>x[0]!==c.right).map(x=>[x[0],x[4]]),bad:c.fixes.filter(f=>f[4]).map(f=>f[0]),risky:c.ids.filter(i=>c.checks[i][5]),plain:c.ids.filter(i=>!c.checks[i][5]&&c.checks[i][3]!=='proof'),proof:c.ids.filter(i=>c.checks[i][3]==='proof')}}}})()");bad=[]
        def must(js,t):
            if not g.evaluate(js):bad.append(t)
        click(g,'case-'+c)
        if C['risky']:click(g,'chk-'+C['risky'][0]);must(f"{q}.slips.length===1&&{q}.seen.length===0",'an unsafe check was not stopped')
        cost=0
        for w,m in C['wrong']:
            click(g,'cause');click(g,'cause-'+w);click(g,'swap');click(g,'op');cost+=m;must(f"{q}.stage==='check'&&!{q}.fixed&&{q}.cost==={cost}",f'{w}: the wrong part must cost and change nothing')
        shot(g,f'gr-{n}-{c}-swap');k=g.evaluate('JSON.stringify(JOB.s)');g.reload();g.wait_for_function('window.JOB&&JOB.s');must(f"JSON.stringify(JOB.s)==={__import__('json').dumps(k)}",'a reload changed the case');g.evaluate(COMMON+GR)
        click(g,'cause');click(g,'cause-'+C['right']);must(f"!{q}.proved",'proof was given without a check')
        for f in C['bad']:click(g,'fix-'+f);must(f"{q}.stage==='fix'&&!{q}.fixed",f'{f}: a wrong repair was taken')
        shot(g,f'gr-{n}-{c}-badfix');click(g,'fix-new');click(g,'skip');must(f"{q}.stage==='op'",'the operational check could be skipped');click(g,'op');click(g,'enter');must(f"{q}.stage==='log'",'an empty entry was taken')
        for w in ('1','2'):
            for f in('what','date','who'):g.select_option(f'[data-do="log-{f}"]',w)
            click(g,'enter');must(f"{q}.stage==='log'",'a wrong entry was taken')
        shot(g,f'gr-{n}-{c}-badlog');click(g,g.evaluate('PLAY.next()'));click(g,'rel-I');click(g,'rel-T');must(f"!{q}.done",'a wrong person returned it');click(g,'rel-ok');z=g.evaluate(f"JOB.score('{c}')");must(f"{q}.done",'not finished')
        if z>40:bad.append('score too high')
        shot(g,f'gr-{n}-{c}-closed');ok(not bad,f"{c}: every wrong turn is caught, and it ends with {z} points {'; '.join(bad)}");click(g,'finish' if g.evaluate("PLAY.dos().includes('finish')") else 'hangar')
    if len(KEYS)<10:click(g,'stop');ok('stays grounded' in g.inner_text('.job-card'),'open faults keep the aircraft on the ground');click(g,'resume')
    else:l=g.evaluate("[...document.querySelectorAll('#job .job-card a[href^=lessons]')].map(a=>a.getAttribute('href'))");ok(len(l)==11,f'the report names a lesson for each weak spot: {len(l)}')
    shot(g,f'gr-{n}-mistakes-end');wide_ok(g,'the end');g.context.close()
def random(b,size,phone,n):
    print('Grounded,',n,'random taps',flush=True);g=page(b,size,'grounded.html?rush&run=1&rigq=-2',phone);N=12 if not phone else 6;good=0
    for seed in range(1,N+1):
        try:g.evaluate("async n=>{JOB.start(n);await PLAY.mess(160,n*37);if(document.querySelector('[data-do=resume]'))PLAY.tap('resume');await PLAY.solve(700)}",seed);good+=1
        except Exception as e:ok(False,f'random taps, run {seed}: {str(e)[:900]}')
    ok(good==N,f'{good} of {N} runs could be finished after 160 random taps');g.context.close()
def main():
    with sync_playwright() as p:
        b=launch(p)
        for n in SIZES:
            for part in PARTS:
                try:globals()[part](b,(390,844) if n=='phone' else (1360,820),n=='phone',n)
                except Exception as e:ok(False,f'{n} {part}: {str(e)[:1200]}')
        b.close()
    for e in dict.fromkeys(ERR):ok(False,'page error '+e)
    print(f'\n{len(FAILS)} problems' if FAILS else '\nGrounded plays from start to finish.');sys.exit(bool(FAILS))
if __name__=='__main__':main()
