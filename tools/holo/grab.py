"""Makes the raw hologram of a lesson: opens the lesson in Chrome, goes to a step and samples 96,000 points from its parts.
  python tools/holo/grab.py <url of the site> <raw folder> <lesson>:<step>[:<only these parts>][:!<leave out this name>][:*  every mesh is a part] ...
Then run tools/holo/pack.py <raw folder>, which writes holo/<lesson>.bin."""
import sys, json, os
from playwright.sync_api import sync_playwright
SITE,OUT=sys.argv[1].rstrip('/'),sys.argv[2];os.makedirs(OUT,exist_ok=True);JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'grab.js'),encoding='utf8').read();JS=JS[JS.index('\n')+1:]
if 1:
 with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11'])
  for a in sys.argv[3:]:
   s,i,*o=a.split(':');q=b.new_page(viewport={'width':880,'height':1200})
   try:
    q.goto(f'{SITE}/lessons/{s}.html?rush');q.wait_for_function('window.Rig&&Rig.current&&Rig.current.api',timeout=40000);q.evaluate(f'Rig.current.api.go({int(i)-1})');q.wait_for_function('!Rig.current.rig.flying',timeout=20000);q.wait_for_timeout(500)
    if q.evaluate('!!Rig.current.api.task'):q.evaluate('Rig.current.api.right()');q.wait_for_timeout(300);q.wait_for_function('!Rig.current.busy',timeout=60000);q.wait_for_timeout(500)
    r=q.evaluate(JS,{'n':96000,'only':next((x for x in o if x[0] not in '!*'),None),'not':next((x[1:] for x in o if x[0]=='!'),None),'split':'*' in o});json.dump(r,open(f'{OUT}/{s}.json','w'));print(s,len(r['parts']),'parts',r['tris'],'|',', '.join(x[1] for x in r['parts'])[:230],flush=True)
   except Exception as e:print('FAIL',s,str(e)[:160],flush=True)
   q.close()
  b.close()
