"""Draws the chart pictures for the graded Part 107 tests in the course file, with their questions.

    python tools/charts.py [address]      writes course-file/charts/*.webp and tools/chart-questions.json

The pictures come from js/exam.js, the same maker the site's own practice test uses. The places are made up.
It runs once. Run it again only when you want new charts, then run node tools/course.mjs. Designed by Jarret A. Orcutt, instructional designer."""
import io, json, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]; AT = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8707/'; OUT = ROOT / 'course-file/charts'; EACH = 10
MAKE = '''async([seed,n])=>{let a=seed;Math.random=()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const m=await import('/js/exam.js');await document.fonts.load('700 20px "Saira Condensed"');await document.fonts.load('500 20px "Saira Condensed"');document.body.replaceChildren();document.body.style.cssText='margin:0;background:#fff;padding:0';
 const kinds={},out=[];for(let i=0;i<4000&&out.length<n;i++){const q=m.chartQ(),k=q.q.replace(/[A-Z][a-z]+ ?[A-Z]?[a-z]*|[\\d,]+/g,'').slice(0,45);const c=q.chart,ty=c.cy>250?c.cy-66:c.cy+34,hit=(x,y,w,h)=>c.sx-12<x+w&&c.sx+88>x&&c.sy-14<y+h&&c.sy+14>y;if((kinds[k]||0)>=2||q.opts.length!==3||hit(c.cx-92,ty-16,184,54)||hit(c.cx-16,c.cy-16,32,32)||hit(c.ox-12,c.oy-28,75,42))continue;kinds[k]=(kinds[k]||0)+1;
  const s=q.media.querySelector('svg');s.id='c'+out.length;s.style.cssText='display:block;width:960px;height:705px';document.body.append(s);out.push({q:q.q,o:q.opts.map(x=>x.t),not:q.opts.map(x=>x.ok?'':x.no),c:q.opts.findIndex(x=>x.ok),why:q.why,src:q.src})}return out}'''
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); all_ = {}; OUT.mkdir(parents=True, exist_ok=True)
    for form, seed in (('a', 2026), ('b', 1207)):
        t = b.new_page(viewport={'width': 960, 'height': 800}); t.goto(AT + 'accessibility.html'); l = t.evaluate(MAKE, [seed, EACH]); assert len(l) == EACH, len(l)
        for i, q in enumerate(l):
            q['pic'] = f'{form}{i + 1}.webp'; Image.open(io.BytesIO(t.locator(f'#c{i}').screenshot())).convert('RGB').save(OUT / q['pic'], quality=82, method=6)
        all_[form] = l; t.close()
    b.close()
(ROOT / 'tools/chart-questions.json').write_text(json.dumps(all_, ensure_ascii=False, indent=1) + '\n', 'utf8', newline='\n'); print('wrote', sum(map(len, all_.values())), 'charts,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB')
