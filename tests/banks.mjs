// Checks the question banks. Run: node tests/banks.mjs
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const BANKS=[
 {file:'exam/general.js',id:'general',min:200,max:215,pick:60,minutes:120,pass:70,areas:12},
 {file:'exam/powerplant.js',id:'powerplant',min:200,max:230,pick:100,minutes:120,pass:70,areas:13},
 {file:'exam/airframe.js',id:'airframe',min:200,max:300,pick:100,minutes:120,pass:70,areas:15},
 {file:'exam/shop-ready.js',id:'shop-ready',min:100,max:110,pick:40,minutes:60,pass:80,areas:7},
 {file:'exam/osha-10-construction.js',id:'osha-10-construction',min:50,max:120,pick:20,minutes:30,pass:70,areas:8},
 {file:'exam/osha-10-general-industry.js',id:'osha-10-general-industry',min:40,max:90,pick:20,minutes:30,pass:70,areas:6},
 {file:'exam/osha-30-construction.js',id:'osha-30-construction',min:140,max:300,pick:40,minutes:60,pass:70,areas:24},
 {file:'exam/osha-30-general-industry.js',id:'osha-30-general-industry',min:110,max:230,pick:40,minutes:60,pass:70,areas:18}];
const LESSONS=new Set(fs.readdirSync(path.join(root,'lessons')).map(f=>f.replace('.html','')));
const LONGEST=0.45;     // the right answer may be the longest in at most this share
const SPREAD=[0.28,0.39]; // share of right answers at each of the three places
const SPARE=2;          // each area holds at least this many times the questions it gives

const norm=s=>s.toLowerCase().replace(/[\s,?!'’"()]+/g,' ').trim();
const filled=s=>typeof s==='string'&&s.trim()===s&&s.length>0;
let failed=0;
const seenAll=new Map();

for(const b of BANKS){
 const err=[],bad=(ok,msg)=>{if(!ok)err.push(msg)};
 const full=path.join(root,b.file);
 let m;
 try{m=await import(pathToFileURL(full).href)}
 catch(e){console.log('FAIL '+b.file+': cannot load, '+e.message);failed++;continue}
 const {EXAM,SOURCES,Q}=m;
 if(!EXAM||!SOURCES||!Array.isArray(Q)){console.log('FAIL '+b.file+': EXAM, SOURCES or Q is missing');failed++;continue}

 for(const k of ['id','title','short','intro','about'])bad(filled(EXAM[k]),'EXAM.'+k+' is empty');
 for(const k of ['id','pick','minutes','pass'])bad(EXAM[k]===b[k],`EXAM.${k} is ${EXAM[k]}, expected ${b[k]}`);
 bad(Q.length>=b.min&&Q.length<=b.max,`${Q.length} questions, expected ${b.min} to ${b.max}`);

 const areas=Object.entries(EXAM.areas||{});
 bad(areas.length===b.areas,`${areas.length} areas, expected ${b.areas}`);
 const sum=areas.reduce((n,[,v])=>n+v[1],0);
 bad(sum===EXAM.pick,`areas add up to ${sum}, not ${EXAM.pick}`);
 const count=Object.fromEntries(areas.map(([k])=>[k,0]));
 for(const q of Q)if(q.a in count)count[q.a]++;
 for(const [k,v] of areas){
  bad(filled(v[0])&&Number.isInteger(v[1])&&v[1]>0,`area ${k} needs a name and a whole number`);
  bad(count[k]>=v[1]*SPARE,`area ${k} has ${count[k]} questions, needs ${v[1]*SPARE}`);
 }

 for(const [id,s] of Object.entries(SOURCES)){
  for(const k of ['title','short','by'])bad(filled(s[k]),`source ${id}: ${k} is empty`);
  if('year' in s||!/^osha|^airframe|^powerplant/.test(b.id))bad(Number.isInteger(s.year)&&s.year>1950&&s.year<=new Date().getFullYear(),`source ${id}: year ${s.year}`);
  bad(/^https:\/\/\S+$/.test(s.url||''),`source ${id}: url`);
 }

 const seen=new Map(),used=new Set(),place=[0,0,0];let longest=0;
 Q.forEach((q,i)=>{
  const at=`#${i+1} "${String(q.q).slice(0,50)}": `;
  bad(q.a in count,at+'unknown area '+q.a);
  bad(filled(q.q),at+'no question');
  bad(filled(q.why),at+'no reason for the right answer');
  const okO=Array.isArray(q.o)&&q.o.length===3&&q.o.every(filled);
  bad(okO,at+'needs three choices');
  const okC=[0,1,2].includes(q.c);
  bad(okC,at+'c must be 0, 1 or 2');
  if(!okO||!okC)return;
  bad(new Set(q.o.map(norm)).size===3,at+'two choices are the same');
  bad(Array.isArray(q.not)&&q.not.length===3,at+'not needs three entries');
  (q.not||[]).forEach((r,k)=>k===q.c?bad(r==='',at+'the right answer has a reason against it')
   :bad(filled(r)&&r.length>=12,at+'no reason for choice '+(k+1)));
  bad(Array.isArray(q.src)&&q.src.length>0,at+'no source');
  for(const s of q.src||[]){
   bad(Object.hasOwn(SOURCES,s[0]),at+'unknown source '+s[0]);
   bad(filled(s[1])||b.id.startsWith('osha'),at+'no place in the source');
   used.add(s[0]);
  }
  if('lesson' in q)bad(LESSONS.has(q.lesson),at+'unknown lesson '+q.lesson);
  const text=[q.q,q.why,...q.o,...q.not].join(' ');
  bad(!/[\u2013\u2014]/.test(text),at+'has a long dash');
  const key=norm(q.q);
  bad(!seen.has(key),at+'same question as #'+seen.get(key));
  seen.set(key,i+1);
  if(seenAll.has(key)&&!(b.id.startsWith('osha')&&seenAll.get(key).includes('osha')))bad(false,at+'also in '+seenAll.get(key));
  place[q.c]++;
  if(q.o.every((o,k)=>k===q.c||o.length<q.o[q.c].length))longest++;
 });
 for(const k of seen.keys())seenAll.set(k,b.file);
 for(const id of Object.keys(SOURCES))bad(used.has(id),'source '+id+' is never used');
 bad(!/[\u2013\u2014]/.test(EXAM.intro+EXAM.about),'intro or about has a long dash');
 bad(longest/Q.length<=LONGEST,`right answer is the longest in ${(100*longest/Q.length).toFixed(0)} percent`);
 place.forEach((n,k)=>bad(n/Q.length>=SPREAD[0]&&n/Q.length<=SPREAD[1],`right answer at place ${k+1} in ${n} of ${Q.length}`));

 console.log(`${err.length?'FAIL':'ok'} ${b.file}: ${Q.length} questions, places ${place.join('/')}, longest ${(100*longest/Q.length).toFixed(0)}%`);
 console.log('   '+Object.entries(count).map(([k,n])=>k+' '+n).join(', '));
 err.forEach(e=>console.log('   '+e));
 failed+=err.length;
}
if(failed){console.log(failed+' problem(s)');process.exit(1)}
console.log('All banks pass.');
