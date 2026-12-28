"""Plays the big job, The Work Order, with real clicks.
   python .claude/build/slot.py python tests/jobs.py http://127.0.0.1:8707/ [shots=FOLDER]
The job runs the right way and once with mistakes, on a wide screen and on a phone. Then random taps, after which the job must still be finishable.
Fails on a page error, on a button that is missing, on a job that cannot be finished, and on a wrong score."""
import sys,os
from pathlib import Path
from playwright.sync_api import sync_playwright
A=sys.argv[1:];BASE=next((a for a in A if a.startswith('http')),'http://127.0.0.1:8707/');SHOTS=next((a[6:] for a in A if a.startswith('shots=')),None);FAILS=[];ERR=[]
def ok(c,t):
    print(('  ok    ' if c else '  FAIL  ')+t)
    if not c:FAILS.append(t)
COMMON='''window.PLAY={dos:()=>[...document.querySelectorAll('#job .job-card [data-do]')].filter(b=>!b.disabled).map(b=>b.dataset.do),
 tap(k){const b=document.querySelector(`#job .job-card [data-do="${k}"]`);if(!b)throw Error('no button '+k+' among '+PLAY.dos());b.click()},
 set(i,v){const r=document.querySelectorAll('#job .job-range input')[i];r.value=v;r.dispatchEvent(new Event('input'))},
 async free(){for(let i=0;i<400&&JOB.busy;i++)await new Promise(r=>setTimeout(r,5))},
 async solve(max=400){for(let i=0;i<max;i++){await PLAY.free();if(JOB.s.done)return i;const k=PLAY.next();if(!k)throw Error('stuck at step '+JOB.s.op+' with '+PLAY.dos()+' '+JSON.stringify(JOB.s));PLAY.tap(k)}throw Error('not done after '+max+': '+PLAY.dos()+' '+JSON.stringify(JOB.s))},
 async mess(n,seed){const r=Job.rng(seed);for(let i=0;i<n;i++){await PLAY.free();if(JOB.s.done)return;for(const e of document.querySelectorAll('#job .job-range input'))if(r()<.4){e.value=+e.min+Math.floor(r()*(e.max-e.min+1));e.dispatchEvent(new Event('input'))}for(const e of document.querySelectorAll('#job select'))if(r()<.5){e.selectedIndex=Math.floor(r()*e.options.length);e.dispatchEvent(new Event('change'))}const d=PLAY.dos().filter(k=>k!=='papers'&&!/^ncr-/.test(k)&&!/^pick-/.test(k));if(d.length)PLAY.tap(d[Math.floor(r()*d.length)])}}};'''
WO='''PLAY.next=()=>{const s=JOB.s,A=JOB.answers(),d=PLAY.dos(),has=k=>d.includes(k),one=(...l)=>l.find(has),end=()=>one('sign','next');
 if(has('send')){for(const k in A.form){const e=document.querySelector(`[data-do="ncr-${k}"]`);e.value=A.form[k];e.dispatchEvent(new Event('change'))}return'send'}
 if(has('board'))return'board';const f='fix'+s.fix.length;if(s.ncr===4&&has(f))return f;
 if(has('op8'))return'op'+s.op;
 if(s.op===0)return s.rev==='C'?end():'revC';
 if(s.op===1){if(has('pack0')||has('pack1')||has('pack2')){const k=Object.keys(A.packs)[s.line??Object.keys(A.packs).findIndex(k=>s.kit[k]===undefined)];return'pack'+A.packs[k]}return one('to0')||end()}
 if(s.op===2)return one('cup','tape','sleeve','ground','newstrap','strap','rh')||end();
 if(s.op===3)return one('card','cardscrews','j1','bond')||(has('sign')&&!(s.card&&s.cs&&s.j1&&s.bond)&&one('openlid'))||end()||one('openlid');
 if(s.op===4){const j=[1,2,3,4].map(i=>'e'+i).find(has);if(has('newsolder'))return'newsolder';if(has('rejoin'))return'rejoin';if(has('wipe'))return'wipe';if(j){PLAY.set(0,1);PLAY.set(1,3);return j}return one('to3','to1','openlid')||end()}
 if(s.op===5){if(has('ok')){const at=['joints','wires','j1','card','bond','screws','tools'][s.spot??['joints','wires','j1','card','bond','screws','tools'].findIndex(k=>!s.marks[k])];return JOB.troubleAt(at)?'no':'ok'}return one('redo','to3','to4','openlid')||end()}
 if(s.op===6){const n=A.ring.map(i=>'n'+i).find(has);if(n){PLAY.set(0,12);return n}return one('to3','stake','gasket','lid','drv'+A.good,'reclose','stripes')||end()}
 if(s.op===7)return one('to3','redo','trace','bond','ins','func')||end();
 return one('finish')||d.find(k=>!['traveler','papers','sign'].includes(k))};'''
def launch(p):
    for o in ({'channel':'chrome','args':['--use-angle=d3d11']},{'channel':'chrome'},{}):
        try:return p.chromium.launch(**o)
        except Exception as e:x=e
    raise x
def page(b,size,q,phone=False):
    c=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=phone,is_mobile=phone,reduced_motion='reduce');g=c.new_page()
    g.on('pageerror',lambda e:ERR.append(q+': '+str(e)[:500]));g.on('console',lambda m:ERR.append(q+': '+m.text[:400]) if m.type=='error' else None);g.goto(BASE+q)
    g.wait_for_function('window.JOB&&JOB.s!==undefined',timeout=60000);g.evaluate(COMMON+WO);return g
def shot(g,name):
    if SHOTS and ('phone' in name or 'mistakes' in name):g.wait_for_timeout(350);g.evaluate('JOB.rig?.frame?.()');Path(SHOTS).mkdir(parents=True,exist_ok=True);g.screenshot(path=str(Path(SHOTS)/f'{name}.png'))
def click(g,k):
    b=g.locator(f'#job .job-card [data-do="{k}"]').first;b.scroll_into_view_if_needed(timeout=5000);b.click(timeout=8000);g.wait_for_function('!JOB.busy',timeout=20000)
def play(g,tag,max=420):
    """The right way, with real clicks, one button after the other."""
    log=[]
    for i in range(max):
        g.wait_for_function('!JOB.busy',timeout=20000)
        if g.evaluate('JOB.s.done'):return i
        k=g.evaluate('PLAY.next()')
        if not k:raise Exception('stuck: '+str(g.evaluate('PLAY.dos()')))
        if SHOTS:shot(g,f'{tag}-{i:03}-{k}')
        click(g,k);log.append(k)
    raise Exception('not finished: '+' '.join(log[-40:]))
def wide_ok(g,what):ok(g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),what+': nothing sticks out sideways')

def work_order(b,size,phone):
    n='phone' if phone else 'wide';Q='work-order.html?rush&run=';print('The Work Order,',n)
    for run in ((4,5,6,7) if not phone else (5,)):
        g=page(b,size,Q+str(run),phone);play(g,f'wo-{n}-{run}');ok(g.evaluate('JOB.score()')==100 and not g.evaluate('JOB.s.slips.length'),f'run {run} ({g.evaluate("JOB.answers().defect")}): the right way ends with 100, {g.evaluate("JOB.s.clock")} min {g.evaluate("JOB.s.slips")}');wide_ok(g,'report')
        shot(g,f'wo-{n}-{run}-report');ok('Designed by Jarret A. Orcutt' in g.inner_text('.job-card'),'the credit is on the report')
        if run==5:
            s=g.evaluate("JOB.rig.stats()");ok(s.get('triangles',0)<450000 and s.get('meshes',s.get('calls',0))<=300,f'the picture stays light: {s}')
            g.reload();g.wait_for_function('window.JOB&&JOB.s');ok(g.evaluate('JOB.s.done'),'the report is still there after a reload')
        g.context.close()
    # with mistakes: each one has to come back later, and be put right
    g=page(b,size,Q+'5',phone);g.evaluate("""async()=>{const A=JOB.answers(),t=async(...l)=>{for(const k of l){await PLAY.free();PLAY.tap(k)}},bad=k=>[0,1,2].find(i=>i!==A.packs[k]&&JOB.D.packs[Object.keys(A.packs).indexOf(k)][i]);
      await t('revB','sign','next');for(const k in A.packs)await t('pack'+bad(k));await t('sign','next','sign','next','card','cardscrews','j1','bond','sign','next');PLAY.set(0,0);await t('e1','e2','e3','e4','traveler','op6','stake','gasket','lid','drv'+(1-A.good));PLAY.set(0,9);await t('n1','n2','n3','n4','n5','n6','n7','n8','stripes','sign','next')}""")
    d=g.evaluate('PLAY.dos()');ok('func' in d or 'redo' in d,'the test step opens with a badly built box');shot(g,f'wo-{n}-mistakes');t=g.evaluate('JOB.trouble()');ok(len(t)>=6,f'the box remembers its mistakes: {t}')
    if 'func' in d:click(g,'func');ok(not g.evaluate("JOB.s.tests.func.ok"),'power on fails')
    g.reload();g.wait_for_function('window.JOB&&JOB.s');ok(g.evaluate('JOB.trouble()')==t,'a reload keeps the box as it was');g.evaluate(COMMON+WO)
    i=play(g,f'wo-{n}-fix');ok(g.evaluate('JOB.trouble().length')==0,f'it was put right in {i} more taps');s=g.evaluate('JOB.score()');ok(s<=50,f'the score shows it: {s}');shot(g,f'wo-{n}-mistakes-report');wide_ok(g,'report with mistakes');g.context.close()
    g=page(b,size,Q+'1&rigq=-2',phone)
    for seed in range(1,25 if not phone else 7):
        try:g.evaluate('async n=>{JOB.start(n);await PLAY.mess(130,n*31);await PLAY.solve()}',seed);z=g.evaluate('JOB.trouble()');good=not z
        except Exception as e:good=False;z=str(e)[:900]
        if not good:ok(False,f'random taps, run {seed}: {z}')
    ok(True,'random taps were tried');g.context.close()

def main():
    with sync_playwright() as p:
        b=launch(p)
        for size,phone in (((1360,820),False),((390,844),True)):
            try:work_order(b,size,phone)
            except Exception as e:ok(False,f'The Work Order: {str(e)[:1200]}')
        b.close()
    for e in dict.fromkeys(ERR):ok(False,'page error '+e)
    print(f'\n{len(FAILS)} problems' if FAILS else '\nThe Work Order plays from start to finish.');sys.exit(bool(FAILS))
if __name__=='__main__':main()
