/* Writes lessons/<slug>.html from the lesson itself (course/play/<slug>.js and extra/<slug>.js), so the written version always says the same as the 3D version.
   Run it after you change a lesson:   node tools/lesson.mjs
   With --check it changes nothing and fails when a page is out of date. */
import zlib from 'node:zlib';
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';import {SCHOOLS} from './school-list.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n'),SITE='https://jarretaorcutt.github.io/hangar-five/';
/** The bays and their lessons, in the order a student takes them. A lesson shows up once its two files are there. */
const BAYS=[
 {id:'drones',n:'Drones',d:'Fly for pay, build and repair.',jobs:'Drone pilot, drone technician',station:'workshop',lessons:['charts','weather','flight-rules','airport-ops','drone-build','firmware','remote-id','drone-faults','survey','thermal','drone-business']},
 {id:'electrical',n:'Electrical bench',d:'Solder, wire and test.',jobs:'Electronics assembler, test technician, avionics',station:'solder',lessons:['electricity','schematics','static','soldering','surface-mount','harness','box-test']},
 {id:'structures',n:'Assembly and structures',d:'Fasten, rivet, seal and laminate.',jobs:'Structures and composite technician',station:'hangar',lessons:['tool-control','torque','safety-wire','rivets','sealant','composites']},
 {id:'quality',n:'Quality',d:'Read it, measure it, decide.',jobs:'Inspector, machinist, CNC operator',station:'quality',lessons:['blueprint','tolerances','measuring','first-article','nonconformance']},
 {id:'aircraft',n:'Aircraft',d:'Systems, inspection and the logbook.',jobs:'Aircraft mechanic',station:'hangar',lessons:['how-it-flies','ground-handling','weight-balance','hydraulics','turbine','corrosion']},
 {id:'powerplant',n:'Engines and propellers',d:'Piston engines, turbines and the systems that keep them running.',jobs:'Aircraft mechanic',station:'hangar',lessons:['piston','cylinders','turbine-types','engine-inspection','engine-gauges','engine-fire','engine-electrical','oil','ignition','fuel-metering','cooling','bleed-air','exhaust','propeller']},
 {id:'airframe',n:'Airframe',d:'The structure of an aircraft and every system in it.',jobs:'Aircraft mechanic',station:'hangar',lessons:['sheet-metal','flight-controls','airframe-inspection','landing-gear','cabin-air','flight-instruments','avionics','fuel-system','aircraft-power','wiring-faults','ice-rain','fire-protection','helicopter','water-waste','wood-fabric','aircraft-windows','tube-welding']},
 {id:'controls',n:'Controls and power',d:'Run motors, valves and drives.',jobs:'Maintenance technician, controls technician, industrial mechanic',station:'workshop',lessons:['motor-control','plc','sensors','pneumatics','drives','networks']},
 {id:'machining',n:'Machine shop and CNC',d:'Turn, mill and program.',jobs:'Machinist, CNC operator, CNC programmer',station:'quality',lessons:['bench-layout','lathe','mill','metals','cnc-mill','cnc-lathe','cam']},
 {id:'robotics',n:'Robots and vision',d:'Teach robots and cameras.',jobs:'Robotics technician, machine vision technician',station:'workshop',lessons:['robot-arm','robot-program','robot-cell','cobot','vision','scan-3d','vision-guided']},
 {id:'plant',n:'The plant floor',d:'Work safe, keep it running.',jobs:'Production technician, quality technician, maintenance technician',station:'hangar',lessons:['maintenance','line','spc','tracking','digital-twin','design-to-make']},
 {id:'safety',n:'Safety at work',d:'Know your rights, find the danger, fix it.',jobs:'Every job in a plant, a shop or a warehouse',station:'hangar',lessons:['your-rights','get-out','suit-up','guards','lockout','live-parts','ladders-and-roofs','forklift','move-it','body-work','whats-in-the-bottle','hazmat','hot-work','tight-space','air-and-noise','blood','lead-learn','lead-plan']},
 {id:'site-safety',n:'Construction safety',d:'Falls, power, trenches and lifts on a building site.',jobs:'Every job on a building site',station:'hangar',lessons:['con-falls','con-shock','con-struck','con-caught','con-gear','con-dust','con-stairs','con-scaffold','con-dig','con-crane','con-tools','con-concrete','con-steel','con-road','con-fire']}].filter(b=>b.lessons.some(s=>fs.existsSync(path.join(fileURLToPath(import.meta.url),'../../course/play',s+'.js'))));
const there=s=>['course/play/','extra/'].every(d=>fs.existsSync(path.join(root,d+s+'.js'))),ALL=BAYS.flatMap(b=>b.lessons.filter(there).map(s=>[s,b])),args=process.argv.slice(2),only=args.filter(a=>!a.startsWith('--')),bayOf=Object.fromEntries(ALL),schoolOf=Object.fromEntries(SCHOOLS.flatMap(s=>s.courses.flatMap(c=>c.lessons.map(l=>[l,[s,c]]))));
{const l=SCHOOLS.flatMap(s=>s.courses.flatMap(c=>c.lessons)),bad=[...l.filter((x,i)=>l.indexOf(x)!==i||!bayOf[x]),...ALL.map(x=>x[0]).filter(x=>!schoolOf[x])];if(bad.length)throw new Error('tools/school-list.mjs: twice, not there or in no school: '+bad)}
/** What a page needs that the lesson does not say stands in extra/<slug>.js as Extra[slug].page: {gear:[files in rig/gear],goal,time,warn,facts:{numbers its reasons quote},note}. */
const esc=t=>String(t).replace(/&(?!\w+;|#)/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),plain=t=>t.replace(/<[^>]+>/g,''),slugOf=t=>String(t).toLowerCase().replace(/<[^>]+>|['’]/g,'').replace(/&amp;/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const CREDIT='Designed by Jarret A. Orcutt, instructional designer';
function load(slug){
 const any=()=>new Proxy(function(){},{get:(t,k)=>k in t?t[k]:k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:any(),apply:()=>any(),construct:()=>any(),set:(t,k,v)=>(t[k]=v,true)}),mock=o=>new Proxy(o,{get:(t,k)=>k in t?t[k]:any()});
 const w={console,window:null};w.window=w;vm.createContext(w);vm.runInContext(read(`extra/${slug}.js`),w,{filename:`extra/${slug}.js`});
 const o=w.Extra[slug].page;if(!o?.gear||!o.goal)throw new Error(`extra/${slug}.js has no page:{gear,goal,time}`);let L;const H=mock({...o.facts});
 w.Rig=mock({...o.facts,Harness:o.facts||{},Gear:new Proxy({},{get:()=>()=>H}),PARTS:{},lesson:l=>L=l});w.THREE=any();
 vm.runInContext(read(`course/play/${slug}.js`),w,{filename:`course/play/${slug}.js`});
 const c=mock({data:{},L});try{L.build?.(c)}catch(e){throw new Error(`${slug}: build does not run without 3D: ${e.message}`)}return{o,L,c,x:w.Extra[slug],S:w.Sources,K:w.Skills,PARTS:o.gear.map(g=>read(`rig/gear/${g}.js`)).join('\n'),NAMES:names(o.gear,any)}}
/** The names of the parts, also the ones that a model file makes in a loop. The model file runs without 3D for this. */
function names(gear,any){const P={};for(const g of gear){const w={console:any()};w.window=w;w.document=any();w.THREE=any();w.Rig=new Proxy({Gear:{},PARTS:P},{get:(t,k)=>k in t?t[k]:any()});vm.createContext(w);try{vm.runInContext(read(`rig/gear/${g}.js`),w)}catch(e){console.error(`names of ${g}: ${e.message}`)}}return P}
const text=(v,c)=>typeof v==='function'?v(c):v||'';
function page(slug){
 const {o,L,c,x,S,K,PARTS,NAMES}=load(slug),bay=bayOf[slug]||BAYS.find(b=>b.lessons.includes(slug)),name=n=>plain(String(NAMES[n]?.[0]||''))||(new RegExp(`\\b${n}:\\['([^']+)'`).exec(PARTS)||[])[1]||n,url=`${SITE}lessons/${slug}.html`,title=`${L.title}: free 3D lesson`,warn=o.warn||/const WARN='([^']+)'/.exec(read('rig/play.js'))[1];
 const src=l=>`<ul class="cite-list">${l.map(([id,at])=>`<li><a href="${S[id].url}">${esc(S[id].title)}</a>, ${esc(at)}. <span class="by">${esc(S[id].by)}.</span></li>`).join('')}</ul>`,line=(l,k)=>`<div class="cite">${l?.length?`<p class="cite-src">Source: ${l.map(([id,at])=>`<a href="${S[id].url}">${esc(S[id].short)}</a>, ${esc(at)}`).join('; ')}.</p>`:''}${k?`<p class="cite-skill">Skill: ${esc(K[k].can)}.</p>`:''}</div>`;
 const task=s=>{const p=s.pick||s.order||s.slide||s.place||s.turn;
  if(s.ask)return[text(s.ask.q,c),`<ol class="abc">${text(s.ask.a,c).map(a=>`<li>${a}</li>`).join('')}</ol>`,text(s.ask.a,c)[s.ask.c]];
  if(s.pick){const w=[].concat(p.want)[0],l=p.list||[];return[p.ask.replace(/^Tap /,'Choose ').replace('Turn them, zoom in, and tap','Choose'),l.length?`<ul>${l.map(n=>`<li>${name(n)}</li>`).join('')}</ul>`:'',name(w)]}
  if(s.order)return[p.ask.replace(/^Tap/,'Put'),`<ul>${[...p.want].sort().map(n=>`<li>${name(n)}</li>`).join('')}</ul>`,p.want.map(name).join(', then ')];
  if(s.place)return[p.ask.replace(/^Drag (.+) to (?:its|where it is) (\w+)\.$/,(m,a,b)=>`Where does ${a} go?`),`<ul>${Object.values(p.names).map(n=>`<li>${n}</li>`).join('')}</ul>`,p.names[p.want]];
  const val=v=>{let t;try{t=p.show?.(v)}catch{}return typeof t==='string'&&t&&!/object|undefined|NaN/.test(t)?t:`${p.digits>=0&&typeof v==='number'?v.toFixed(p.digits).replace(/\B(?=(\d{3})+(\.|$))(?<!\.\d*)/g,','):v} ${p.unit||''}`.trim()};
  return[p.ask,`<p class="small">${p.label}: from ${val(p.min)} to ${val(p.max)}</p>`,val(p.best)]};
 const steps=L.stops.map((s,i)=>{const [q,list,ans]=task(s);return`<section class="step" id="read-${slugOf(s.title)}"><h3><span>${i+1}</span> ${s.title}</h3>${text(s.say,c)}<p class="turn"><b>${q}</b></p>${list}<details><summary>Show the answer</summary><p><b>${ans.replace(/\.$/,'')}.</b></p>${text(s.why,c)}</details></section>`}).join('\n');
 const D=L.stops.filter(s=>x.stops[s.title]?.deep),deep=D.map(s=>{const e=x.stops[s.title],p=e.deep;return`<details id="flat-${slugOf(s.title)}"><summary><b>${p.title}</b> <span>${s.title}</span></summary><div class="flat-page"><div class="say">${p.say}</div><div class="flat-live"></div>${[['job','On the job'],['rule','The rule']].filter(([k])=>p[k]).map(([k,n])=>`<div class="deep-note ${k}"><h3>${n}</h3><p>${p[k]}</p></div>`).join('')}${(e.more||[]).map(m=>`<div class="flat-more"><h3>One more question</h3><p>${m.q}</p><ol>${m.a.map(a=>`<li>${a}</li>`).join('')}</ol><details><summary>Show the answer</summary><p><b>${m.a[m.c]}.</b> ${m.why}</p>${line(m.src,m.skill||e.skill)}</details></div>`).join('')}<div class="deep-src"><h3>Where this comes from</h3>${src(p.src)}${line(null,p.skill||e.skill)}</div></div></details>`}).join('\n');
 const extra=Object.keys(x.stops).filter(t=>!L.stops.some(s=>s.title===t));if(extra.length)throw new Error(`extra/${slug}.js has pages for steps that do not exist: ${extra}`);
 const data={'@context':'https://schema.org','@type':['LearningResource','WebPage'],name:L.title,description:o.goal,url,inLanguage:'en-US',isAccessibleForFree:true,learningResourceType:'Interactive 3D lesson',teaches:[...new Set(Object.values(x.stops).map(e=>K[e.skill].can))],author:{'@type':'Person',name:'Jarret A. Orcutt',jobTitle:'Instructional designer',url:'https://jarretaorcutt.github.io/'},copyrightHolder:{'@type':'Person',name:'Jarret A. Orcutt'},creditText:CREDIT,license:'https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE',isPartOf:{'@type':'WebSite',name:'Hangar Five',url:SITE}};
 const js=f=>`<script src="../${f}"></script>`,used=[...new Set(Object.values(x.stops).flatMap(e=>[...(e.src||[]),...(e.deep?.src||[]),...(e.more||[]).flatMap(m=>m.src||[])]).map(r=>r[0]))];
 return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="author" content="Jarret A. Orcutt">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="${esc(o.goal)} Free, in 3D, with every rule cited.">
<link rel="canonical" href="${url}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 48 32%27%3E%3Cpath d=%27M2 30V18C2 8 12 2 24 2s22 6 22 16v12h-7V19c0-6-6-10-15-10S9 13 9 19v11z%27 fill=%27%2312202b%27/%3E%3Cpath d=%27M14 30v-9h20v9z%27 fill=%27%23cf2027%27/%3E%3C/svg%3E">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hangar Five">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(o.goal)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="../fonts/HankenGrotesk.woff2" as="font" type="font/woff2" crossorigin>
${['css/fonts','css/site','css/page','rig/rig','rig/play','rig/cite','rig/deep',...(o.chart?['rig/chart']:[]),'css/lesson'].map(f=>`<link rel="stylesheet" href="../${f}.css">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(data)}</script>
${js('rig/record.js')}
${js('rig/words.js')}
</head>
<body class="doc lesson has-play"${o.warn?` data-warn="${esc(o.warn)}"`:''}>
<a class="skip" href="#main">Skip to the written lesson</a>
<header><a class="brand" href="../"><svg viewBox="0 0 48 32" aria-hidden="true"><path d="M2 30V18C2 8 12 2 24 2s22 6 22 16v12h-7V19c0-6-6-10-15-10S9 13 9 19v11z" fill="currentColor"/><path d="M14 30v-9h20v9z" fill="var(--tag)"/></svg>Hangar Five</a><div class="tools"><a href="../${schoolOf[slug][0].page}#${schoolOf[slug][1].id}">${schoolOf[slug][0].n}</a><a href="../lessons.html#${bay.id}">All lessons</a></div></header>
<section class="play" data-play="${slug}" aria-label="${esc(L.title)} in 3D"><p class="play-wait"><picture><source type="image/avif" srcset="../img/class/${slug}-1.avif"><img src="../img/class/${slug}-1.webp" width="720" height="507" alt=""></picture><span>Loading the 3D lesson.</span></p><noscript><p class="play-none">The 3D lesson needs JavaScript. Everything it teaches is written out below.</p></noscript></section>
<main id="main">
<h1>${L.title}</h1>
<p class="lead">${o.goal}</p>
<p class="small">${L.stops.length} steps. ${o.time}. Free, no account.</p>
<p class="realWarn">${warn}</p>
<h2>The lesson in writing</h2>
<p>The same steps as in 3D, for paper or for a computer that cannot show the picture.</p>
${steps}
<section class="flat" id="flat"><h2>Go deeper</h2><p>One more page on ${D.length} steps of the 3D lesson. Open a drawer to read it.</p>
${deep}
</section>
<h2>Where the numbers come from</h2>
<ul>${used.map(id=>`<li><a href="${S[id].url}">${esc(S[id].title)}</a>. ${esc(S[id].by)}.</li>`).join('')}</ul>
<p>${o.note||'Your shop’s drawing and the maker’s instructions come first. When they ask for something else, follow them.'}</p>
<p class="by">${CREDIT}. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>. <a href="../accessibility.html">Accessibility</a>.</p>
</main>
${['vendor/three','rig/skin','rig/form','rig/post','rig/pace','rig/stage','rig/hands',...(o.chart?['rig/chart']:[]),...o.gear.map(g=>'rig/gear/'+g),'rig/cite','rig/do','rig/deep','extra/'+slug,'rig/play','course/play/'+slug,'rig/sound'].map(f=>js(f+'.js')).join('\n')}
<script type="module" src="../js/menu.js"></script>
</body>
</html>
`}
let old=0;const put=(f,now)=>{const had=fs.existsSync(path.join(root,f))?read(f):'';if(now===had)return;if(args.includes('--check')){console.log('OUT OF DATE',f);old++}else{fs.writeFileSync(path.join(root,f),now);console.log('wrote',f)}};
for(const [slug] of ALL)if(!only.length||only.includes(slug))put(`lessons/${slug}.html`,page(slug));
// The list every other page reads: js/catalog.js
if(!only.length)put('js/catalog.js',`// Written by tools/lesson.mjs. The bays, their lessons and the steps of each lesson.\nexport const BAYS = ${JSON.stringify(BAYS.map(({lessons,...b})=>({...b,lessons:lessons.filter(there).map(s=>{const {o,L,x,K}=load(s);return{id:s,t:L.title,goal:o.goal,time:o.time,steps:L.stops.map(p=>p.title),tasks:L.stops.filter(p=>p.ask||p.pick||p.order||p.slide||p.place||p.turn).length,skills:Object.fromEntries([...new Set(Object.values(x.stops).map(e=>e.skill))].map(k=>[k,K[k].can]))}})})),null,1)};\n`);
// The short list for the menu: js/schools.js
if(!only.length)put('js/schools.js',`// Written by tools/lesson.mjs from tools/school-list.mjs. The schools with their courses and practice tests, for the menu.\nexport const SCHOOLS = ${JSON.stringify(SCHOOLS.map(s=>({n:s.n,page:s.page,count:s.courses.reduce((n,c)=>n+c.lessons.length,0),courses:s.courses.map(c=>[c.id,c.n]),tests:s.tests.map(t=>[t[0],t[1]])})),null,1)};\n`);
// The class card, on the front page and on the page with all lessons. js/sentinel.js moves the light on it and opens the class window.
const photo=(f,w,h,more='')=>`<picture><source type="image/avif" srcset="${f}.avif"><img src="${f}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt=""${more}></picture>`;
const inside=s=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(root,'holo',s+'-c.bin'))),h=JSON.parse(b.subarray(4,4+b.readUInt32LE(0)));return{parts:h.p.length,names:h.l.map(l=>l[1])}};
const card=x=>{const h=inside(x.s),n=h.names.slice(0,4);return`<li class="cred"><a href="lessons/${x.s}.html" data-lesson="${x.s}" data-of="${x.n}"><span class="rim"><span class="face"><span class="view" aria-hidden="true"><i class="pad"></i><canvas></canvas></span><span class="plan" aria-hidden="true"><canvas></canvas></span><span class="tx"><b>${esc(x.t)}</b><span>${esc(x.g)}</span>${n.length>1?`<span class="in"><em>Inside</em> ${esc(n.join(', '))}</span>`:''}<small><i class="bar" aria-hidden="true">${'<i></i>'.repeat(x.n)}</i>${x.n} steps. ${esc(x.m)}.</small></span><span class="light"></span><span class="seal" aria-hidden="true"><i></i><b>${x.no}</b></span><span class="glare"></span></span></span></a></li>`};
const stage=(id,name)=>`<div class="stage" data-h="${id}" role="img" aria-label="A hologram from the class ${esc(name)}. Drag to turn it."></div>`,pull=name=>`<label class="pull"><span>${esc(name)}</span><input type="range" min="0" max="100" value="0" aria-label="Pull it apart"><span>Pull it apart</span></label>`;
// lessons.html: every bay, lesson, exam and big job on one page. js/lessons-page.js adds the student's own progress.
const MORE=[['exam.html?id=osha-10-construction','exam/osha-10-construction.js','OSHA 10 construction practice','Exam','20 questions a try on the topics of the class.'],['exam.html?id=osha-10-general-industry','exam/osha-10-general-industry.js','OSHA 10 general industry practice','Exam','20 questions a try on the topics of the class.'],['exam.html?id=osha-30-construction','exam/osha-30-construction.js','OSHA 30 construction practice','Exam','40 questions a try, for people who lead.'],['exam.html?id=osha-30-general-industry','exam/osha-30-general-industry.js','OSHA 30 general industry practice','Exam','40 questions a try, for people who lead.'],['exam.html?id=shop-ready','exam/shop-ready.js','Shop ready','Exam','40 questions on prints, solder, wire, torque and measuring.'],['./#drone-test','js/questions.js','FAA Part 107 practice','Exam','60 questions a try, with fresh charts and weather.'],['exam.html?id=general','exam/general.js','Mechanic General practice','Exam','60 questions a try on the FAA General subjects.'],['exam.html?id=airframe','exam/airframe.js','Mechanic Airframe practice','Exam','100 questions a try on the FAA Airframe subjects.'],['exam.html?id=powerplant','exam/powerplant.js','Mechanic Powerplant practice','Exam','100 questions a try on the FAA Powerplant subjects.'],['work-order.html','work-order.html','The Work Order','Big job','Build one flight box from the traveler to the sign-off.'],['grounded.html','grounded.html','Grounded','Big job','One aircraft, ten hidden faults. Prove each cause.'],['shift.html','shift.html','The Shift','Big job','24 short jobs for drones, wiring, structures, quality and aircraft.'],['demo.html','demo.html','Five-minute demo','Look around','One step from each of five lessons. For a first look or a visit.'],['walk.html','walk.html','Walk through the workplace','Look around','An aircraft hangar, an electronics factory and a drone flight line.'],['aerospace-employers.html','aerospace-employers.html','Find an employer','Look around','A map of employers across the United States, by trade and state.'],['planner.html','planner.html','Design a repair shop','Look around','Lay out benches, tools and safety in 3D.']];
if(!only.length){const info=ALL.map(([s,b])=>{const {o,L}=load(s);return{s,b,t:L.title,g:o.goal,m:o.time,n:L.stops.length}}).map((x,i)=>({...x,no:i+1})),of=Object.fromEntries(info.map(x=>[x.s,x])),count=s=>s.courses.reduce((n,c)=>n+c.lessons.length,0),icon=/<link rel="icon"[^>]+>/.exec(read('about.html'))[0],logo=/<a class="brand"[\s\S]*?<\/a>/.exec(read('about.html'))[0];
const frame=({file,title,og,desc,list,data,face,main})=>put(file,`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="author" content="Jarret A. Orcutt">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE+file}">
${icon}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Hangar Five">
<meta property="og:title" content="${og}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE+file}">
<meta property="og:image" content="${SITE}img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="fonts/Michroma.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/HankenGrotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/page.css">
<link rel="stylesheet" href="css/lessons.css">
<link rel="stylesheet" href="css/sentinel.css">
<link rel="modulepreload" href="js/sentinel.js">
<link rel="modulepreload" href="js/holo.js">
<link rel="modulepreload" href="js/cards.js">
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body class="doc all">
<canvas id="sky" aria-hidden="true"></canvas>
<a class="skip" href="#main">Skip to the lessons</a>
<header>${logo}<div class="tools">${file==='lessons.html'?'':'<a href="lessons.html">All lessons</a>'}<a href="review.html">Review</a><a href="./#passport">Passport</a><a href="./#teach">Teach</a></div></header>
<main id="main">
<div class="deckwrap" data-stage><div class="hold-stage">${stage(face.s,face.t)}${pull(face.t)}</div>
<div class="lists">
${main}
</div></div>
<p class="by">${CREDIT}. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>. <a href="accessibility.html">Accessibility</a>.</p>
</main>
<script src="rig/record.js"></script>
<script src="js/lessons-page.js"></script>
<script type="module" src="js/all.js"></script>
<script type="module" src="js/menu.js"></script>
</body>
</html>
`);
const itemList=(name,l)=>({'@type':'ItemList',name,numberOfItems:l.length,itemListElement:l.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.t,url:`${SITE}lessons/${x.s}.html`}))}),jarret={'@type':'Person',name:'Jarret A. Orcutt'};
frame({file:'lessons.html',title:'All lessons: free 3D aerospace, manufacturing and safety training | Hangar Five',og:'All lessons on Hangar Five',desc:`${info.length} free 3D lessons in drones, electronics, aircraft, manufacturing, robots, quality and job safety. Designed by Jarret A. Orcutt.`,data:{'@context':'https://schema.org',...itemList('Hangar Five lessons',info),author:jarret},face:info[0],main:`<h1>All lessons</h1>
<p class="lead">You learn each job by doing it in 3D. Start anywhere, or pick a school.</p>
<p id="next" class="next" hidden></p>
<nav class="pick-bay" aria-label="Bays">${SCHOOLS.map(s=>{const l=BAYS.filter(b=>info.some(x=>x.b===b&&schoolOf[x.s][0]===s));return`<div><a class="to" href="${s.page}">${s.n}</a><p>${l.filter(b=>info.filter(x=>x.b===b).every((x,i)=>i||schoolOf[x.s][0]===s)).map(b=>`<a href="#${b.id}">${b.n}</a>`).join('')}</p></div>`}).join('')}</nav>
${BAYS.map((b,i)=>{const l=info.filter(x=>x.b===b);return l.length?`<section class="bay" id="${b.id}"><h2>${b.n}</h2><p>${b.d} <span class="small">Jobs: ${b.jobs.toLowerCase()}.</span></p><ol class="creds" data-light>${l.map(card).join('')}</ol></section>`:''}).join('\n')}
${['Exam','Big job','Look around'].map(k=>{const l=MORE.filter(m=>m[3]===k&&fs.existsSync(path.join(root,m[1])));return l.length?`<section class="bay" id="${k.toLowerCase().replace(' ','-')}"><h2>${{Exam:'Exams',['Big job']:'Big jobs',['Look around']:'Look around'}[k]}</h2>${k==='Exam'?'<p>These are practice exams. They do not give you a certificate.</p>':''}<ul class="lessonList">${l.map(m=>`<li><a href="${m[0]}"><b>${m[2]}</b><span>${m[4]}</span></a></li>`).join('')}</ul></section>`:''}).join('\n')}`});
// a page for every school: its courses, its practice tests and what else belongs to it
const plainList=l=>`<ul class="lessonList">${l.map(([h,n,d])=>`<li><a href="${h}"><b>${n}</b><span>${d}</span></a></li>`).join('')}</ul>`;
for(const s of SCHOOLS){const l=s.courses.flatMap(c=>c.lessons.map(x=>of[x])),desc=`${s.say} ${l.length} free 3D lessons and practice tests, no account.`;
frame({file:s.page,title:`${s.n}: ${l.length} free 3D lessons | Hangar Five`,og:`${s.n} on Hangar Five`,desc,face:of[s.face],data:{'@context':'https://schema.org','@type':'Course',name:s.n,description:s.say,url:SITE+s.page,inLanguage:'en-US',isAccessibleForFree:true,provider:{'@type':'Organization',name:'Hangar Five',url:SITE},author:jarret,creditText:CREDIT,hasPart:s.courses.map(c=>itemList(c.n,c.lessons.map(x=>of[x]))),hasCourseInstance:{'@type':'CourseInstance',courseMode:'online',courseWorkload:`PT${Math.round(l.reduce((n,x)=>n+(+/\d+/.exec(x.m)?.[0]||0),0)/60)}H`},offers:{'@type':'Offer',price:'0',priceCurrency:'USD',category:'Free'}},
main:`<nav class="switch" aria-label="Schools">${SCHOOLS.map(x=>`<a href="${x.page}"${x===s?' aria-current="page"':''}>${x.short}</a>`).join('')}</nav>
<h1>${s.n}</h1>
<p class="lead">${s.say}</p>
<p class="small">${l.length} lessons in ${s.courses.length} courses. Jobs: ${s.jobs.toLowerCase()}.</p>
${s.note?`<p class="small">${s.note}</p>\n`:''}<p id="next" class="next" hidden></p>
<nav class="courses" aria-label="Courses">${s.courses.map(c=>`<a href="#${c.id}"><b>${c.n}</b><span>${c.d}</span><small>${c.lessons.length} lessons</small></a>`).join('')}<a href="#tests"><b>Practice test${s.tests.length>1?'s':''}</b><span>${s.tests.map(t=>t[1]).join(', ')}.</span></a></nav>
${s.courses.map(c=>`<section class="bay" id="${c.id}"><h2>${c.n}</h2><p>${c.d}</p><ol class="creds" data-light>${c.lessons.map(x=>card(of[x])).join('')}</ol></section>`).join('\n')}
<section class="bay" id="tests"><h2>Practice test${s.tests.length>1?'s':''}</h2><p>Practice only. It does not give you a certificate.</p>${plainList(s.tests)}</section>
<section class="bay" id="more"><h2>More for this school</h2>${plainList(s.more)}${s.also.length?`<p>Lessons from other schools that help here: ${s.also.map(x=>`<a href="lessons/${x}.html">${of[x].t}</a>`).join(', ')}.</p>`:''}</section>`})}
// index.html: the front page between its two marks
const shot=(h,f,t,d,wide)=>`<li${wide?' class="wide"':''}><a href="${h}">${photo('img/place/'+f,1200,675)}<span><b>${t}</b><small>${d}</small></span></a></li>`,links=(t,l)=>`<div><h2>${t}</h2><ul>${l.map(([h,n])=>`<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>`;
const front=`<!-- front page: tools/lesson.mjs writes this part -->
<div id="home">
<section class="hero" data-stage>${stage('drone-build','Build and bench test a drone')}<div class="say"><p class="sign"><span>Hangar</span> <span>Five</span></p><h1>Train for aerospace, manufacturing and drone jobs</h1><p>${['No','One','Two','Three','Four','Five','Six','Seven','Eight'][SCHOOLS.length]} schools, ${info.length} classes. Pick one, put your hands on the part and see what happens.</p><div class="row"><a class="btn go" href="#schools">Pick your school</a><a class="btn" href="demo.html">Try the five-minute demo</a></div><p class="small">${CREDIT}. Free to use, no account.</p></div>${pull('Quadcopter')}<button type="button" class="replay" hidden>Play the opening again</button></section>
<nav class="schools" id="schools" aria-label="Schools">${SCHOOLS.map(s=>`<a href="#school-${s.id}"><b>${s.short}</b><span>${s.d}</span><small>${count(s)} classes</small></a>`).join('')}</nav>
${SCHOOLS.map(s=>{const f=of[s.face];return`<section class="bay home-bay" id="school-${s.id}" data-stage><div class="bh"><div class="bt"><h2>${s.n}</h2><p>${s.say}</p><ul class="course-list">${s.courses.map(c=>`<li><a href="${s.page}#${c.id}">${c.n} <small>${c.lessons.length}</small></a></li>`).join('')}<li><a href="${s.page}#tests">Practice test${s.tests.length>1?`s <small>${s.tests.length}</small>`:''}</a></li></ul><p class="row"><a class="btn go" href="${s.page}">Open the school</a></p></div>${stage(f.s,f.t)}${pull(f.t)}</div><ol class="creds c3" data-light>${s.show.map(x=>card(of[x])).join('')}</ol><p class="all-of"><a class="btn" href="${s.page}">See all ${count(s)} classes</a></p></section>`}).join('\n')}
<section class="shots"><h2>Big jobs</h2><ul>${shot('grounded.html','grounded','Grounded','One aircraft, ten hidden faults. Prove each cause.',1)}${shot('work-order.html','work-order','The Work Order','Build one flight box from the traveler to the sign-off.',1)}${shot('shift.html','shift','The Shift','24 short jobs for drones, wiring, structures, quality and aircraft.',1)}${shot('walk.html','walk','Walk the workplace','An aircraft hangar, an electronics factory and a drone flight line.',1)}</ul></section>
<nav class="home-end" aria-label="The rest of the site">${links('Practice',[['#hangar','Walk into the 3D hangar'],['#drone-test=mock','Take the Part 107 practice test'],['#drone-test','Fly the drone test site'],['fly.html','Fly the cursor'],['app.html','Get the app, works offline'],['aircraft-mechanic-school.html#tests','FAA mechanic practice tests'],['exam.html?id=shop-ready','Shop ready exam'],['safety.html','Safety center: OSHA 10 and 30'],['lessons.html','See all lessons'],['review.html','Review what you missed']])}${links('Find work',[['manufacturing.html','Advanced manufacturing pathways'],['#pathways','Match a class to a job'],['aerospace-employers.html','Find an employer'],['aerospace-jobs.html','Pay in every state'],['part-107-study-guide.html','Part 107 study guide'],['drone-wont-fly.html','Why won’t my drone fly?']])}${links('Teach',[['drone-course.html','Teach a 16-week drone course'],['#teach','Lesson plans and class tools'],['course-file.html','Get the course for Canvas or Moodle'],['schools.html','Use it at your school'],['lab-sheets.html','Lab sheets'],['planner.html','Design a repair shop'],['#about','Why Jarret built this']])}<p class="by">${CREDIT}. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>. <a href="accessibility.html">Accessibility</a>.</p></nav>
</div>
<!-- end of the front page -->`;
put('index.html',read('index.html').replace(/<!-- front page:[\s\S]*?<!-- end of the front page -->/,()=>front))}
if(!only.length){const has=read('sitemap.xml'),pages=[...fs.readdirSync(root).filter(f=>f.endsWith('.html')&&!/^(404|google|index)/.test(f)),...ALL.map(([s])=>`lessons/${s}.html`)],was=Object.fromEntries([...has.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m=>[m[1],m[2]])),day=new Date().toISOString().slice(0,10);
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['',...pages.sort()].map(f=>`  <url><loc>${SITE}${f}</loc><lastmod>${was[SITE+f]||day}</lastmod></url>`).join('\n')}\n</urlset>\n`)}
process.exit(old?1:0);
