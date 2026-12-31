// The exam page: practice with a reason after each answer, or a timed test that tells you at the end. exam.html?id=general
// The banks are exam/<id>.js. Work is kept in this browser: finished tries in rig/record.js, an open test under hangar-five-exam-<id>.
const IDS=['shop-ready','general','airframe','powerplant','osha-10-construction','osha-10-general-industry','osha-30-construction','osha-30-general-industry'],id=IDS.find(x=>x===new URLSearchParams(location.search).get('id'))||IDS[0],main=document.getElementById('main'),KEY='hangar-five-exam-'+id;
const {EXAM,Q,SOURCES}=await import(`../exam/${id}.js`),{BAYS}=await import('./catalog.js'),lessons=Object.fromEntries(BAYS.flatMap(b=>b.lessons.map(l=>[l.id,l.t]))),R=window.Record;if(id.startsWith('osha'))document.body.dataset.holo='forklift';
const h=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(o))k.startsWith('on')?e[k]=v:v===true?e.setAttribute(k,''):v!==false&&v!==undefined&&e.setAttribute(k,v);e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e};
const btn=(t,f,c='btn')=>h('button',{type:'button',class:c,onclick:f},t),keep=v=>{try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch{}},open=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},key=i=>Q[i].a+'-'+i;
/** Questions they missed before come first in practice, then the ones they have not seen. */
/** The three places in a new order. "Both of them" or "none" comes last. */
const places=i=>{const o=mix([0,1,2]),end=k=>/^(both|all|none|neither)\b/i.test(Q[i].o[k]);return o.sort((a,b)=>end(a)-end(b))};
const seen=()=>{const m={};try{for(const t of (R?.tries({kind:'exam',ref:id})||[]).slice().sort((a,b)=>a.n-b.n))for(const x of t.items||[])m[x.id]=x.ok}catch{}return m};
const draw=(only,practice)=>{const m=practice?seen():{};return Object.entries(EXAM.areas).filter(([a])=>!only||a===only).flatMap(([a,[,n]])=>{const all=mix(Q.map((q,i)=>i).filter(i=>Q[i].a===a)).sort((x,y)=>rank(m,x)-rank(m,y));return all.slice(0,only?Math.min(20,all.length):n)})},rank=(m,i)=>m[key(i)]===false?0:m[key(i)]===undefined?1:2;
let timer=0,rec=null;
const put=(...x)=>{clearInterval(timer);main.replaceChildren(...x.flat().filter(Boolean),h('p',{class:'by'},'Designed by Jarret A. Orcutt, instructional designer. ',h('a',{href:'https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE'},'Terms of use'),'.'));scrollTo(0,0);main.querySelector('h1,legend')?.focus()};
const cite=q=>h('p',{class:'small'},'Source: ',q.src.map(([s,w],i)=>[i?', ':'',h('a',{href:SOURCES[s].url},SOURCES[s].short||SOURCES[s].title),w?', '+w:'']).flat(),'.'),lesson=q=>q.lesson&&lessons[q.lesson]?h('p',{},'Learn it by hand: ',h('a',{href:`lessons/${q.lesson}.html`},lessons[q.lesson]),'.'):null;
const back=()=>{const p=new URLSearchParams(location.search);return /^[\w.-]+\.html(#.*)?$/.test(p.get('back')||'')?p.get('back'):null};

function start(){
 const was=open(),best=R?.best?.('exam',id);document.title=`${EXAM.title}: practice exam | Hangar Five`;
 put(h('h1',{tabindex:-1},EXAM.title),h('p',{class:'lead'},EXAM.intro),h('p',{},`This is practice. It does not give you a certificate, and it is not ${id.startsWith('osha')?'an OSHA':'an FAA'} test.`),
  best&&best.score!==undefined?h('p',{},`Your best test here: ${best.score} percent.`):null,
  h('div',{class:'row'},was?.pick?.length?btn('Continue your test',()=>test(was),'btn go'):null,btn(was?.pick?.length?'Start a new test':'Take the test',()=>test({pick:mix(draw()),ans:{},flag:{},left:EXAM.minutes*60}),was?.pick?.length?'btn':'btn go'),btn('Practice with reasons',()=>practice(draw(null,true)))),
  h('p',{class:'small'},`The test has ${EXAM.pick} questions and ${EXAM.minutes} minutes. ${EXAM.pass} percent passes. The bank has ${Q.length} questions.`),
  h('h2',{},'Practice one subject'),h('table',{},h('tbody',{},Object.entries(EXAM.areas).map(([a,[n,k]])=>h('tr',{},h('td',{},n),h('td',{},`${k} on the test`),h('td',{},btn('Practice',()=>practice(draw(a,true)))))))),h('p',{class:'small'},EXAM.about))}

/** The three choices, in an order of their own. done(pick) runs on every choice. */
function card(i,order,pick,done,locked){const q=Q[i];return h('fieldset',{},h('legend',{tabindex:-1},q.q),order.map(k=>h('label',{class:'opt'+(locked&&k===q.c?' right':locked&&k===pick?' wrong':'')},h('input',{type:'radio',name:'q',checked:k===pick,disabled:!!locked,onchange:()=>done(k)}),h('span',{},q.o[k]))))}
const reason=(q,k)=>h('div',{class:'tell',role:'status'},k===q.c?h('p',{},h('b',{},'Right. '),q.why):[h('p',{},h('b',{},k===undefined?'You left this one open. ':'Not this one. '),k===undefined?'':q.not[k]),h('p',{},h('b',{},'The answer: '),q.o[q.c].replace(/\.?$/,'. '),q.why)],cite(q),lesson(q));

function practice(list){
 list=mix(list);let at=0,right=0;rec=R?.begin({kind:'exam',ref:id,title:EXAM.title+', practice',of:list.length,part:true});
 const show=()=>{const i=list[at],order=places(i),bar=h('div',{class:'qtop'},h('b',{},`Practice ${at+1} of ${list.length}`),h('span',{},EXAM.areas[Q[i].a][0]),h('span',{},`${right} right`)),slot=h('div'),box=h('div');
  const chosen=k=>{const ok=k===Q[i].c;right+=ok;rec?.answer({id:key(i),skill:id+'-'+Q[i].a,ok,tries:1,pick:k});box.replaceChildren(card(i,order,k,()=>{},true));slot.replaceChildren(reason(Q[i],k),h('div',{class:'row'},btn(at+1<list.length?'Next question':'Finish',()=>{at++;at<list.length?show():over()},'btn go')));slot.querySelector('button').focus({preventScroll:true});slot.scrollIntoView({block:'nearest'})};
  let pick;const check=btn('Check',()=>pick===undefined?0:chosen(pick),'btn go');check.disabled=true;box.append(card(i,order,undefined,k=>{pick=k;check.disabled=false}));slot.append(h('div',{class:'row'},check));put(bar,box,slot,h('p',{},btn('Stop practicing',over,'btn')))};
 const over=()=>{rec?.end({left:true});put(h('h1',{tabindex:-1},'Practice done'),h('p',{class:'lead'},`${right} right. Questions you missed come back first next time.`),h('div',{class:'row'},btn('Practice again',()=>practice(draw(null,true)),'btn go'),btn('Back to the exam',start)))};
 show()}

function test(s){
 s.order=s.order||s.pick.map(places);s.at=s.at||0;const clock=h('b',{'aria-label':'Time left'}),paint=()=>{const m=Math.max(0,s.left);clock.textContent=`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
 const run=()=>{let end=Date.now()+s.left*1000;timer=setInterval(()=>{s.left=Math.round((end-Date.now())/1000);paint();if(s.left%5===0)keep(s);if(s.left<=0)grade(s)},1000)};
 const show=()=>{const i=s.pick[s.at],n=s.pick.length,left=()=>n-Object.keys(s.ans).length,open=h('span',{},`${left()} open`);
  put(h('div',{class:'qtop'},h('span',{},`Question ${s.at+1} of ${n}`),open,clock),card(i,s.order[s.at],s.ans[s.at],k=>{s.ans[s.at]=k;keep(s);const d=main.querySelectorAll('.dots button')[s.at];d.classList.add('has');open.textContent=`${left()} open`}),
   h('div',{class:'row'},s.at?btn('Back',()=>{s.at--;show()}):null,s.at<n-1?btn('Next',()=>{s.at++;show()},'btn go'):null,btn(s.flag[s.at]?'Remove the flag':'Flag for later',()=>{s.flag[s.at]=!s.flag[s.at];keep(s);show()}),btn('Finish the test',()=>ask(left()),'btn')),
   h('div',{class:'dots',role:'group','aria-label':'All questions'},s.pick.map((_,j)=>h('button',{type:'button',class:(s.ans[j]!==undefined?'has ':'')+(s.flag[j]?'flag':''),'aria-label':`Question ${j+1}${s.ans[j]!==undefined?', answered':''}${s.flag[j]?', flagged':''}`,'aria-current':j===s.at?'true':false,onclick:()=>{s.at=j;show()}},String(j+1)))));paint();run();keep(s)};
 const ask=left=>left?put(h('h1',{tabindex:-1},`${left} ${left===1?'question is':'questions are'} still open`),h('p',{},'An open question counts as wrong.'),h('div',{class:'row'},btn('Go back',()=>{s.at=Math.max(0,s.pick.findIndex((_,j)=>s.ans[j]===undefined));show()},'btn go'),btn('Finish anyway',()=>grade(s)))):grade(s);
 show()}

function grade(s){
 clearInterval(timer);keep(null);const n=s.pick.length,ok=s.pick.map((i,j)=>s.ans[j]===Q[i].c),right=ok.filter(Boolean).length,score=Math.round(right/n*100),by={};
 const t=R?.begin({kind:'exam',ref:id,title:EXAM.title,of:n});s.pick.forEach((i,j)=>{const b=by[Q[i].a]=by[Q[i].a]||[0,0];b[1]++;b[0]+=ok[j];t?.answer({id:key(i),skill:id+'-'+Q[i].a,ok:ok[j],tries:1,pick:s.ans[j]})});t?.end({score});
 const weak=Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])[0],to=back();
 put(h('h1',{tabindex:-1},`${score} percent`),h('p',{class:'lead'},score>=EXAM.pass?`You passed this practice test. ${right} of ${n} right.`:`${right} of ${n} right. This practice test needs ${EXAM.pass} percent.`),
  right<n?h('p',{},`Work on this first: ${EXAM.areas[weak[0]][0]}.`):null,
  h('div',{class:'row'},right<n?btn('Practice the weak subject',()=>practice(draw(weak[0],true)),'btn go'):null,btn('New test',()=>test({pick:mix(draw()),ans:{},flag:{},left:EXAM.minutes*60})),to?h('a',{class:'btn',href:to},'Back to your class list'):null),
  h('h2',{},'By subject'),h('table',{},h('tbody',{},Object.entries(by).map(([a,[r,m]])=>h('tr',{},h('td',{},EXAM.areas[a][0]),h('td',{},`${r} of ${m}`))))),
  right<n?h('h2',{},'What you missed'):null,s.pick.map((i,j)=>ok[j]?null:h('div',{class:'miss'},h('h3',{},Q[i].q),s.ans[j]!==undefined?h('p',{},'You chose: ',Q[i].o[s.ans[j]]):null,reason(Q[i],s.ans[j]))))}
start();
