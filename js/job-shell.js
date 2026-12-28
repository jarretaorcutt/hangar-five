/* The frame a big job stands in (js/work-order.js): the 3D stage, the card beside it, the papers, and what is kept.
   const J=Job.make({key,host,label,home});          null when this browser has no 3D. The job then says so in words
   J.card({where,title,body:[...],foot:[...]})       draws the card. The heading gets the focus when the title is new
   J.btn(words,f,cls)  J.h(tag,cls,html)  J.pick([[words,f,cls,mark]...])   buttons. J.pick draws them as a list of choices
   J.tell(words)       one line under the picture    J.say(words)  the same for a screen reader only
   J.paper(title,node) a sheet over everything       J.keep(state) / J.kept()  what is left when the page is loaded again
   J.taps({part:f})    a tap on a part does what its button does
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined&&x!==null)x instanceof Node?e.append(x):e.innerHTML=x;return e};
const btn=(words,f,cls='')=>{const b=h('button',cls,words);b.type='button';b.onclick=f;return b};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(list,r)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=list=>{const d=h('div','picks');for(const x of list){if(!x)continue;const [w,f,c,mark]=x,b=btn(w,f,c||'');if(mark)b.dataset.do=mark;d.append(b)}return d};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put(k,v){try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}}};
const ICON={out:'M5 12h14',in:'M12 5v14M5 12h14',home:'M4 11l8-7 8 7M7 10v9h10v-9'};

function make({key,host,label,home,look='shop'}){
 const Rig=window.Rig,q=new URLSearchParams(location.search),rush=q.has('rush');host.textContent='';host.classList.add('on');
 const stage=h('div','job-stage'),card=h('section','job-card'),head=h('div','job-head'),body=h('div','job-body'),foot=h('div','job-foot'),cap=h('p','job-tell'),live=h('p','sr'),tools=h('div','job-tools');
 cap.hidden=true;live.setAttribute('aria-live','polite');card.append(head,body,foot);stage.append(cap,tools);host.append(stage,card,live);
 let rig=null;try{rig=Rig?.open?.(stage,{look,label})||null}catch(e){console.warn(e)}
 if(rig){Rig.current={rig};rig.home=home}else stage.append(h('p','job-none','This browser cannot show the 3D picture. The job still works: every step has buttons.'));
 const wide=matchMedia('(min-width:900px)'),layout=()=>rig?.pad(wide.matches?{left:card.offsetWidth+36,right:16,top:16,bottom:46}:{left:0,right:0,top:6,bottom:30});wide.addEventListener('change',layout);new ResizeObserver(layout).observe(host);
 if(rig)for(const [name,k,f] of [['Zoom in','in',()=>rig.zoom(.8)],['Zoom out','out',()=>rig.zoom(1.25)],['Back to the view of this step','home',()=>rig.fly(J.view||home,700)]]){const b=btn(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`,f);b.ariaLabel=b.title=name;tools.append(b)}
 let was='',taps={};const strip=t=>String(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 rig?.on('pick',name=>{if(name&&taps[name]&&!J.busy)taps[name]()});rig?.on('hover',name=>rig.canvas.classList.toggle('can',!!(name&&taps[name])));
 const J={rig,h,btn,pick,rng,mix,rush,host,stage,busy:false,view:home,wide,
  /** Draw the card. On a phone the new message at its top comes into sight, unless `still` asks to stay. */
  card({where='',title,body:b=[],foot:f=[],still=false}){const top=body.scrollTop,same=was===title,in1=card.contains(document.activeElement);head.replaceChildren(h('p','where',where),h('h2','',title));head.lastChild.tabIndex=-1;body.replaceChildren(...b.flat().filter(Boolean));foot.replaceChildren(...f.flat().filter(Boolean));foot.hidden=!foot.childElementCount;body.scrollTop=same?top:0;
   if(!same||in1&&!card.contains(document.activeElement)){if(was)head.lastChild.focus({preventScroll:true});}if(was&&!wide.matches&&!(same&&still))host.scrollIntoView({block:'start'});const first=!was;was=title;layout();if(first&&rig)rig.jump?rig.jump(J.view):rig.fly(J.view,0)},
  say(t){live.textContent='';setTimeout(()=>live.textContent=strip(t),50)},
  tell(t){cap.innerHTML=t||'';cap.hidden=!t;if(t)J.say(t)},
  note:(t,kind='')=>t?h('p','job-note '+kind,t):null,
  /** Bring the message on the card into sight. */
  look(sel){body.querySelector(sel)?.scrollIntoView({block:'nearest'})},
  taps(map){taps=map||{}},
  fly(v,ms){J.view=v;return rig?rig.fly(v,rush?0:ms):Promise.resolve()},
  go:(ms,f)=>rig?rig.go(rush?0:ms,f):(f(1),Promise.resolve()),
  wait:ms=>new Promise(r=>setTimeout(r,rush?5:ms)),
  /** Run something slow with the card locked, so a second tap cannot start it twice. */
  async run(f){if(J.busy)return;J.busy=true;card.classList.add('busy');try{await f()}finally{J.busy=false;card.classList.remove('busy')}},
  paper(title,node){const d=h('dialog','job-paper'),x=btn('Close',()=>d.close(),'btn go');d.append(h('h2','',title),node,x);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d)d.close()});host.append(d);d.showModal();return d},
  keep:v=>store.put(key,v),kept:()=>store.get(key),
  range(label,o,on){const l=h('label','job-range'),v=h('b','',o.show(o.value)),i=h('input');i.type='range';Object.assign(i,{min:o.min,max:o.max,step:o.step});i.value=o.value;i.oninput=()=>{v.textContent=o.show(+i.value);on(+i.value)};l.append(h('span','',label),v,i);return l}};
 return J}
window.Job={make,h,btn,rng,mix};
})();
