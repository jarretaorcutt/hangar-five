/* The shop planner. The first half is numbers and words. It needs no page and no 3D, so a test can run it alone. The second half draws the shop with rig/gear/hall.js.

   Rig.Planner.KINDS                 the four kinds of shop
   Rig.Planner.ITEMS                 what you can place: [name, w, d, h, code, group, options]
   Rig.Planner.start(kind,'faults')  a plan to begin with: 'empty', 'faults' or 'done'
   plan = {k:'electronics',w:40,d:30,n:'name of the shop',i:[{t:'bench',x,z,r}]}      feet. x runs east and z runs south from the northwest corner. r counts quarter turns: 0 faces south, 1 east, 2 north, 3 west
   Rig.Planner.settle(plan,item)     put an item inside the room, or flat against a wall when it hangs on one
   Rig.Planner.checks(plan)          [{id,t,ok:true|false|null,say,ask,why,src,items:[index],line}]. null means that this rule does not apply to this shop
   Rig.Planner.parts(plan)           [{t,name,n}]
   Rig.Planner.pack(plan) / unpack(text)   the text in a shared link. unpack trusts nothing in it
   Rig.Planner.svg(plan,{...})       the drawing of the floor as text
   Rig.Planner.view(el,{...})        the 3D picture. Null without WebGL
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const Rig=window.Rig||(window.Rig={}),{min,max,abs,round,floor,ceil,PI,sin,cos,hypot}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,snap=v=>round(v*2)/2;

/* ================================================================ words ================================================================ */
const KINDS={electronics:{n:'Electronics bench',d:'Solder, repair and test circuit boards and boxes.',w:44,d2:32},drone:{n:'Drone repair',d:'Fix drones, charge packs and test motors.',w:44,d2:32},metal:{n:'Sheet metal and composites',d:'Bend and rivet metal. Lay up and cure composite parts.',w:56,d2:40},aircraft:{n:'Small aircraft maintenance',d:'Inspect and repair one small airplane at a time.',w:80,d2:64}};
/* wall: hangs or stands against a wall. flat: nobody walks into it. work: somebody works here. role: its place in the flow of parts */
const ITEMS={
 bench:['Work bench',6,2.5,3,'WB','work',{work:1,role:'make',power:1}],static:['Static safe bench',6,2.5,3,'SB','work',{work:1,role:'make',power:1,esd:1}],drone:['Drone work stand',4,4,3.5,'DS','work',{work:1,role:'make'}],brake:['Sheet metal brake',5,2.6,4.6,'BR','work',{work:1,role:'make',dust:1}],layup:['Layup table',8,4,3,'LT','work',{work:1,role:'make',chem:1,dust:1}],airplane:['Airplane, 36 foot wing',36,27,9,'AP','work',{work:1,role:'make'}],desk:['Desk with computer',5,2.5,4,'DK','work',{work:1,power:1}],
 receive:['Receiving table',6,2.5,3,'RC','flow',{role:'in',work:1}],cage:['Parts cage',10,7,8,'PC','flow',{role:'parts',good:1}],shelf:['Parts shelf',4,1.5,6.5,'PS','flow',{good:1}],hold:['Quarantine cabinet',4,1.8,6.4,'QC','flow',{role:'hold'}],inspect:['Inspection bench',6,2.5,3,'IN','flow',{role:'check',work:1,power:1}],test:['Test stand',3,2.6,6,'TS','flow',{role:'check',work:1,power:1}],ship:['Shipping table',6,2.5,3,'SH','flow',{role:'out',work:1}],
 tools:['Tool control board',6,1,6.6,'TB','tools',{wall:1}],chest:['Tool chest',2.6,1.6,3.4,'TC','tools',{}],compressor:['Air compressor',4.6,2.2,5,'AC','tools',{spark:1,dust:1}],grinder:['Bench grinder',2.4,1.7,4.2,'GR','tools',{spark:1,dust:1}],
 battery:['Battery cabinet',3,1.6,5.4,'BC','safety',{chem:1}],solvent:['Solvent cabinet',3.6,1.5,5.4,'SC','safety',{chem:1}],rags:['Oily waste can',1.4,1.4,1.9,'OW','safety',{}],eyewash:['Eyewash',1.6,1.6,3.5,'EW','safety',{wall:1}],ext:['Fire extinguisher',1.2,.8,5,'FE','safety',{wall:1,flat:1}],
 exit:['Exit door',3.4,.4,8,'EX','room',{wall:1,flat:1}],rollup:['Roll-up door',10,.8,10,'RD','room',{wall:1,flat:1}],panel:['Electrical panel',2.4,.5,8,'EP','room',{wall:1,flat:1}],outlet:['Wall outlet',.6,.2,4,'WO','room',{wall:1,flat:1}],light:['Ceiling light',4,1.2,.5,'CL','room',{flat:1,up:1}],post:['Power post',.5,.5,10.5,'PP','room',{}]};
const GROUPS={work:'Places to work',flow:'Parts in, parts out',tools:'Tools and machines',safety:'Safety',room:'Doors, light and power'};
const def=t=>{const a=ITEMS[t];return{t,name:a[0],w:a[1],d:a[2],h:a[3],code:a[4],group:a[5],...a[6]}},D=Object.fromEntries(Object.keys(ITEMS).map(t=>[t,def(t)]));
const O=n=>'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.'+n,SITE=['Good practice rule of this site',''],SHIB=['OSHA bulletin SHIB 06-20-2019','https://www.osha.gov/sites/default/files/publications/shib011819.pdf'],CFR=['14 CFR 145.103(a)(2)','https://www.law.cornell.edu/cfr/text/14/145.103'];
const NEEDS={electronics:{static:2,receive:1,cage:1,inspect:1,test:1,ship:1,hold:1,tools:1,ext:1,exit:2,panel:1},drone:{static:1,drone:2,battery:1,receive:1,cage:1,test:1,ship:1,hold:1,tools:1,ext:1,exit:2,panel:1},metal:{brake:1,layup:1,bench:1,solvent:1,eyewash:1,compressor:1,receive:1,cage:1,inspect:1,ship:1,hold:1,tools:1,ext:1,exit:2,panel:1},aircraft:{airplane:1,bench:2,solvent:1,eyewash:1,compressor:1,receive:1,cage:1,inspect:1,ship:1,hold:1,tools:1,ext:2,exit:2,panel:1,rollup:1}};
const SIZE=[16,100],MOST=90;

/* ================================================================ geometry ================================================================ */
const dims=it=>it.r%2?[D[it.t].d,D[it.t].w]:[D[it.t].w,D[it.t].d],rect=it=>{const[w,d]=dims(it);return[it.x-w/2,it.x+w/2,it.z-d/2,it.z+d/2]},FACE=[[0,1],[1,0],[0,-1],[-1,0]];
/** What people cannot walk through. An airplane is a body and its landing gear, since you can walk under the wing. */
const solid=it=>{if(it.t!=='airplane')return[rect(it)];const[a,b]=FACE[it.r],box=(w,d,o)=>{const x=it.x+a*o,z=it.z+b*o,W=it.r%2?d:w,H=it.r%2?w:d;return[x-W/2,x+W/2,z-H/2,z+H/2]};return[box(4,26,0),box(9.6,3,1.8)]};
const hit=(a,b,e=.02)=>a[0]<b[1]-e&&a[1]>b[0]+e&&a[2]<b[3]-e&&a[3]>b[2]+e,gap=(a,b)=>hypot(max(0,a[0]-b[1],b[0]-a[1]),max(0,a[2]-b[3],b[2]-a[3])),apart=(a,b)=>gap(rect(a),rect(b));
/** The clear space in front of a thing: as wide as `w`, and `d` deep. */
const before=(it,w,d)=>{const[a,b]=FACE[it.r],e=D[it.t].d/2+d/2,x=it.x+a*e,z=it.z+b*e,W=it.r%2?d:w,H=it.r%2?w:d;return[x-W/2,x+W/2,z-H/2,z+H/2]};
const front=(it,o=1.5)=>{const[a,b]=FACE[it.r],e=D[it.t].d/2+o;return[it.x+a*e,it.z+b*e]};
function settle(p,it){
 const q=D[it.t];it.r=((it.r%4)+4)%4;
 if(q.wall){const s=[it.z,it.x,p.d-it.z,p.w-it.x],r=s.indexOf(min(...s));it.r=r}   // r is also the wall it hangs on: north, west, south, east
 const[w,d]=dims(it),fit=(v,s,L)=>s>=L?L/2:clamp(v,s/2,L-s/2);it.x=fit(it.x,w,p.w);it.z=fit(it.z,d,p.d);
 if(q.wall){if(it.r===0)it.z=q.d/2;if(it.r===2)it.z=p.d-q.d/2;if(it.r===1)it.x=q.d/2;if(it.r===3)it.x=p.w-q.d/2}
 it.x=round(it.x*100)/100;it.z=round(it.z*100)/100;return it}
/** Squares of the floor, and how far each one is from the nearest wall or machine. */
function ground(p){
 const c=max(p.w,p.d)>60?1:.5,W=ceil(p.w/c),H=ceil(p.d/c),room=new Float32Array(W*H),walls=[];for(const it of p.i)if(!D[it.t].flat)walls.push(...solid(it));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)*c,z=(j+.5)*c;let m=min(x,z,p.w-x,p.d-z);for(const b of walls){const dx=max(b[0]-x,x-b[1],0),dz=max(b[2]-z,z-b[3],0),q=dx===0&&dz===0?0:hypot(dx,dz);if(q<m)m=q}room[j*W+i]=m}
 return{c,W,H,room,at:(x,z)=>clamp(floor(z/c),0,H-1)*W+clamp(floor(x/c),0,W-1)}}
/** Walking distance from every square to the nearest of some points, on a way that is `wide` feet wide. */
function walk(G,from,wide){
 const{W,H,c,room}=G,need=wide/2-c*.35,far=new Float64Array(W*H).fill(Infinity),prev=new Int32Array(W*H).fill(-1),heap=[],put=(k,d)=>{let i=heap.push([d,k])-1;while(i){const q=(i-1)>>1;if(heap[q][0]<=heap[i][0])break;[heap[q],heap[i]]=[heap[i],heap[q]];i=q}},take=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[i][0]<=heap[a][0])break;[heap[a],heap[i]]=[heap[i],heap[a]];i=a}}return t};
 for(const[x,z]of from){const k=near(G,x,z,need);if(k>=0){const d=hypot((k%W+.5)*c-x,(floor(k/W)+.5)*c-z);if(d<far[k]){far[k]=d;put(k,d)}}}
 while(heap.length){const[d,k]=take();if(d>far[k])continue;const x=k%W,z=floor(k/W);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const i=x+a,j=z+b;if(i<0||j<0||i>=W||j>=H)continue;const n=j*W+i;if(room[n]<need)continue;const q=d+(a&&b?1.4142:1)*c;if(q<far[n]-1e-4){far[n]=q;prev[n]=k;put(n,q)}}}
 return{far,prev,get:(x,z)=>{const k=near(G,x,z,need);return k<0?Infinity:far[k]+hypot((k%W+.5)*c-x,(floor(k/W)+.5)*c-z)},way:(x,z)=>{let k=near(G,x,z,need);const l=[[x,z]];if(k<0||far[k]===Infinity)return null;for(let n=0;k>=0&&n<4000;n++){l.push([(k%W+.5)*c,(floor(k/W)+.5)*c]);k=prev[k]}return l}}}
function near(G,x,z,need,r=1.6){let b=-1,m=r+.01;const{c,W,H,room}=G,n=ceil(r/c),i0=floor(x/c),j0=floor(z/c);for(let j=max(0,j0-n);j<=min(H-1,j0+n);j++)for(let i=max(0,i0-n);i<=min(W-1,i0+n);i++)if(room[j*W+i]>=need){const d=hypot((i+.5)*c-x,(j+.5)*c-z);if(d<m){m=d;b=j*W+i}}return b}
const cross=(a,b,c,d)=>{const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<-1e-6&&s(c,d,a)*s(c,d,b)<-1e-6};
const ft=v=>{const q=round(v*2)/2;return`${q} ${q===1?'foot':'feet'}`},join=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1),low=s=>s[0].toLowerCase()+s.slice(1),many=(n,s)=>`${n} ${low(s)}${n===1?'':s.endsWith('h')?'es':'s'}`;

/* ================================================================ the checks ================================================================ */
const EXITWAY=28/12;
function checks(p){
 const L=[],I=p.i,all=(...t)=>I.map((it,i)=>[it,i]).filter(([it])=>t.includes(it.t)),flag=k=>I.map((it,i)=>[it,i]).filter(([it])=>D[it.t][k]),G=ground(p),ids=l=>[...new Set(l.map(x=>Array.isArray(x)?x[1]:x))],nm=i=>low(D[I[i].t].name);
 const add=(id,t,ok,say,o={})=>L.push({id,t,ok,say,items:[],...o});
 const floorThings=I.map((it,i)=>[it,i]).filter(([it])=>!D[it.t].flat),exits=all('exit'),works=flag('work');
 const inFront=(box,skip)=>floorThings.filter(([q,j])=>j!==skip&&solid(q).some(b=>hit(b,box)));
 /* what the shop needs */
 {const need=NEEDS[p.k],miss=Object.entries(need).filter(([t,n])=>all(t).length<n).map(([t,n])=>many(n-all(t).length,D[t].name));
  add('needs','Everything this shop needs',!miss.length,miss.length?`Still missing: ${join(miss)}.`:'Every item on the list is in the room.',{ask:'What does a worker in this shop reach for first?',why:'This list is a start for a small shop. Your teacher can ask for more.',src:SITE})}
 /* fit */
 {const bad=[];for(let a=0;a<I.length;a++)for(let b=a+1;b<I.length;b++){const A=D[I[a].t],B=D[I[b].t];if(A.up!==B.up||(A.flat&&!A.wall)!==(B.flat&&!B.wall)&&(A.up||B.up))continue;if(hit(rect(I[a]),rect(I[b]),.08))bad.push(a,b)}
  for(const[it,i]of floorThings){const r=rect(it);if(r[0]<-.05||r[2]<-.05||r[1]>p.w+.05||r[3]>p.d+.05)bad.push(i)}
  add('fit','Everything fits',!bad.length,bad.length?`These run into each other or into a wall: ${join([...new Set(bad)].slice(0,4).map(nm))}.`:'Nothing overlaps.',{items:ids(bad),ask:'Can you walk around each thing in your mind?',why:'Two things cannot stand in one place. An airplane needs the full width of its wing.',src:SITE})}
 /* exits */
 {let far=0;for(const[a]of exits)for(const[b]of exits)far=max(far,hypot(a.x-b.x,a.z-b.z));const want=hypot(p.w,p.d)/2,ok=exits.length>1&&far>=want;
  add('exits','Two ways out',ok,exits.length<2?`This room has ${many(exits.length,'Exit door')}.`:`The exit doors are ${ft(far)} apart. The goal for this room is ${ft(want)}.`,{items:ids(exits),ask:'If a fire starts at one door, where do people go?',why:'A workplace needs at least two exit routes, as far apart as practical. One is allowed only when the place is so small that everyone can get out safely. Half the diagonal of the room is this site’s number. The planner does not count a roll-up door as an exit.',src:['OSHA 29 CFR 1910.36(b)',O(36)]})}
 const outs=exits.map(([e])=>front(e,1.7)),way=walk(G,outs,EXITWAY),aisle=walk(G,outs,3);
 const spot=it=>{if(it.t==='airplane'){const[a,b]=FACE[it.r];return[it.x+a*9+b*4.6,it.z+b*9+a*4.6]}return front(it)};
 if(works.length&&exits.length){
  const no=works.filter(([it])=>way.get(...spot(it))===Infinity);add('way','A way out from every work place',!no.length,no.length?`No clear way to an exit from: ${join(ids(no).slice(0,4).map(nm))}.`:'Each work place has a clear way to an exit.',{items:ids(no),ask:'Stand in front of this item. Can you reach a door?',why:'The way to an exit must be at least 28 inches wide at every point.',src:['OSHA 29 CFR 1910.36(g)(2)',O(36)]});
  const thin=works.filter(([it])=>aisle.get(...spot(it))===Infinity);add('aisle','Aisles for people and carts',!thin.length,thin.length?`The way is less than 3 feet wide near: ${join(ids(thin).slice(0,4).map(nm))}.`:'Every work place has an aisle 3 feet wide.',{items:ids(thin),ask:'Will a cart with a big box pass here?',why:'OSHA asks for enough room in aisles where machines move parts, and for clear aisles. The 3 feet are this site’s number.',src:['OSHA 29 CFR 1910.176(a)',O(176)]})}
 else add('way','A way out from every work place',exits.length?null:false,exits.length?'Place a bench first.':'There is no exit door yet.',{ask:'Where will people leave?',why:'The way to an exit must be at least 28 inches wide at every point.',src:['OSHA 29 CFR 1910.36(g)(2)',O(36)]});
 {const bad=exits.flatMap(([e,i])=>inFront(before(e,3.4,3),i).map(q=>q[1]).concat([])),doors=exits.filter(([e,i])=>inFront(before(e,3.4,3),i).length);add('doors','Nothing in front of an exit',exits.length?!doors.length:null,!exits.length?'Place an exit door first.':doors.length?`In the way: ${join([...new Set(bad)].map(nm))}.`:'The floor in front of each exit is free.',{items:ids([...bad,...doors]),ask:'Could somebody open this door in the dark?',why:'Exit routes must be free. Nothing may stand in them, not even for a short time. The planner looks at 3 feet in front of each door.',src:['OSHA 29 CFR 1910.37(a)(3)',O(37)]})}
 /* fire */
 {const ex=all('ext'),blocked=ex.filter(([e,i])=>inFront(before(e,2,2.4),i).length),f=ex.length?walk(G,ex.map(([e])=>front(e)),2):null;let worst=0,at=null,b=null;if(f){for(let k=0;k<f.far.length;k++)if(f.far[k]!==Infinity&&f.far[k]>worst){worst=f.far[k];at=k}b=all('solvent','layup').map(([it,i])=>[f.get(...front(it)),i]).sort((x,y)=>y[0]-x[0])[0]}
  const okA=f&&worst<=75,okB=!b||b[0]<=50;add('fire','A fire extinguisher close by',!!f&&okA&&okB&&!blocked.length,!f?'There is no fire extinguisher.':blocked.length?'Something stands in front of an extinguisher.':!okB?`From the ${nm(b[1])} it is ${b[0]===Infinity?'not possible to reach one':ft(b[0])+' to the nearest one'}. The limit is 50 feet.`:`The longest walk to one is ${ft(worst)}. The limit is 75 feet.`,{items:ids([...ex,...(okB?[]:[b[1]])]),line:f&&at!==null?f.way((at%G.W+.5)*G.c,(floor(at/G.W)+.5)*G.c):null,ask:'Walk from the farthest corner. How many steps is it?',why:'For wood, paper and cloth, the walk may be 75 feet at most. For flammable liquids it is 50 feet. Extinguishers must be easy to reach.',src:['OSHA 29 CFR 1910.157(c)(1), (d)(2) and (d)(4)',O(157)]})}
 /* eyes */
 {const chem=flag('chem'),ew=all('eyewash');if(!chem.length)add('eyes','An eyewash in reach',null,'This shop has no chemicals or batteries that need one.',{why:'Where a corrosive material can hurt eyes, water must be in the work area, ready at once.',src:['OSHA 29 CFR 1910.151(c)',O(151)]});else{const f=ew.length?walk(G,ew.map(([e])=>front(e)),2):null,l=chem.map(([it,i])=>[f?f.get(...front(it)):Infinity,i]).sort((a,b)=>b[0]-a[0])[0],bl=ew.filter(([e,i])=>inFront(before(e,2.4,2.4),i).length);
  add('eyes','An eyewash in reach',!!f&&l[0]<=40&&!bl.length,!f?'There is no eyewash.':bl.length?'Something stands in front of the eyewash.':`From the ${nm(l[1])} the walk is ${l[0]===Infinity?'blocked':ft(l[0])}. The limit here is 40 feet.`,{items:ids([...ew,l[1]]),line:f&&l[0]!==Infinity?f.way(...front(I[l[1]])):null,ask:'Could you find it with your eyes closed?',why:'OSHA asks for a place to flush the eyes in the work area, ready at once. A safety guide of the California Department of Justice reads that as 10 seconds with nothing in the way. This site counts 4 feet a second, which makes 40 feet. Your state or your insurer may ask for something else.',src:['OSHA 29 CFR 1910.151(c)',O(151)],src2:['California Department of Justice, eyewash guide','https://oag.ca.gov/sites/all/files/agweb/pdfs/cci/safety/eyewashes.pdf']})}}
 /* batteries and solvents */
 {const b=all('battery'),risk=[...all('solvent','layup','exit','rags'),...flag('spark')];if(!b.length)add('battery','Batteries stored apart',null,'This shop has no battery cabinet.',{why:'Store lithium batteries in a dry, cool place, away from things that burn.',src:SHIB});else{const bad=b.flatMap(([x,i])=>risk.filter(([q])=>apart(x,q)<10).flatMap(q=>[i,q[1]])),w=bad.filter(i=>I[i].t!=='battery');add('battery','Batteries stored apart',!bad.length,bad.length?`Closer than 10 feet to the battery cabinet: ${join([...new Set(w)].map(nm))}.`:'The battery cabinet is 10 feet or more from solvents, sparks and exits.',{items:ids(bad),ask:'What burns next if one pack catches fire?',why:'OSHA says to store lithium batteries in a dry, cool place and to keep a damaged one away from things that burn. We found no official distance in feet. The 10 feet are this site’s number.',src:SHIB})}}
 {const s=all('solvent','layup');if(!s.length)add('solvent','Solvents away from sparks',null,'This shop has no solvent cabinet.',{why:'Keep flammable liquids away from flames, sparks and hot surfaces.',src:['OSHA 29 CFR 1910.106(e)(6)(i)',O(106)]});else{const bad=s.flatMap(([x,i])=>flag('spark').filter(([q])=>apart(x,q)<10).flatMap(q=>[i,q[1]])),door=all('solvent').flatMap(([x,i])=>exits.filter(([q])=>apart(x,q)<5).flatMap(q=>[i,q[1]]));add('solvent','Solvents away from sparks',!bad.length&&!door.length,bad.length?`Closer than 10 feet: ${join([...new Set(bad)].map(nm))}.`:door.length?'The solvent cabinet is less than 5 feet from an exit.':'Sparks and hot machines are 10 feet or more away.',{items:ids([...bad,...door]),ask:'Where do the sparks fly?',why:'Flames, sparks and hot surfaces must be kept from lighting the vapor. A cabinet may not block the way out. The 10 feet and the 5 feet are this site’s numbers.',src:['OSHA 29 CFR 1910.106(d)(5)(i) and (e)(6)(i)',O(106)]})}}
 {const c=all('solvent','layup','airplane'),r=all('rags');if(c.length)add('rags','A closed can for oily rags',r.length>0,r.length?'There is a metal can with a lid.':'There is no can for oily waste.',{items:ids(r),ask:'Where do rags with solvent go?',why:'Waste that can burn must be kept in covered metal containers and thrown out every day.',src:['OSHA 29 CFR 1910.106(e)(9)(iii)',O(106)]})}
 /* static */
 {const s=flag('esd');if(!s.length)add('static','A quiet static area',null,'This shop has no static safe bench.',{why:'Parts that static can harm need a bench with a mat, a strap and a ground.',src:['NASA-STD-8739.6B, 7.2.4.4.4','https://standards.nasa.gov/sites/default/files/standards/NASA/B/0/nasa-std-87396b.pdf']});else{const b=[];for(const[x,i]of s){for(const[q,j]of[...exits,...all('rollup','receive','ship'),...flag('dust')])if(apart(x,q)<(D[q.t].dust?12:3.3))b.push(i,j);for(const[q,j]of inFront(before(x,6,3.3),i))if(!D[q.t].esd)b.push(i,j)}
  add('static','A quiet static area',!b.length,b.length?`Too close to a static safe bench: ${join([...new Set(b)].filter(i=>!D[I[i].t].esd).map(nm))}.`:'Doors, traffic and dust stay away from the static safe benches.',{items:ids(b),ask:'Who walks past this bench without a strap?',why:'NASA asks for a buffer of 1 meter, about 3.3 feet, between passing people and a static area. The 12 feet to machines that make dust are this site’s number.',src:['NASA-STD-8739.6B, 7.2.4.4.4','https://standards.nasa.gov/sites/default/files/standards/NASA/B/0/nasa-std-87396b.pdf']})}}
 /* power and light */
 {const b=flag('power'),o=all('outlet','post'),no=b.filter(([x])=>!o.some(([q])=>apart(x,q)<=6));if(b.length)add('power','Power at each bench',!no.length,no.length?`No outlet or power post within 6 feet: ${join(ids(no).slice(0,4).map(nm))}.`:'Each bench has power within 6 feet.',{items:ids(no),ask:'Where will the cord run?',why:'A flexible cord may not take the place of fixed wiring, and it may not run through a doorway. So each bench needs power nearby: an outlet on the wall, or a power post that an electrician wires from the ceiling. The 6 feet are this site’s number.',src:['OSHA 29 CFR 1910.305(g)(1)(iv)',O(305)]})}
 {const e=all('panel'),b=e.flatMap(([x,i])=>inFront(before(x,2.5,3),i).flatMap(q=>[i,q[1]]));add('panel','Free space at the electrical panel',e.length>0&&!b.length,!e.length?'There is no electrical panel.':b.length?`In the way: ${join([...new Set(b)].filter(i=>I[i].t!=='panel').map(nm))}.`:'The panel has 3 feet of free floor in front.',{items:ids(b),ask:'Who has to reach the breaker when somebody gets a shock?',why:'A panel up to 150 volts to ground needs a clear space 3 feet deep and at least 30 inches wide. You may not store things there.',src:['OSHA 29 CFR 1910.303(g)(1)',O(303)]})}
 {const l=all('light'),no=works.filter(([x])=>x.t!=='airplane'?!l.some(([q])=>apart(x,q)<=2):l.filter(([q])=>apart(x,q)<=6).length<4);if(works.length)add('light','Light over the work',!no.length,no.length?`No light close to: ${join(ids(no).slice(0,4).map(nm))}.`:'A light hangs close to each work place.',{items:ids(no),ask:'Where does your own shadow fall when you lean over?',why:'For wiring work NASA asks for 100 foot-candles on the work. Measure it with a light meter. This planner only looks for a light within 2 feet of each bench, and four near an airplane. Those are this site’s numbers.',src:['NASA-STD-8739.4A, 6.1.2','https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/nasa-std-8739.4a.pdf']})}
 /* tools and flow */
 {const t=all('tools'),m=flag('role').filter(([x])=>D[x.t].role==='make');if(m.length){const f=t.length?walk(G,t.map(([e])=>front(e)),2):null,l=m.map(([x,i])=>[f?f.get(...spot(x)):Infinity,i]).sort((a,b)=>b[0]-a[0])[0];add('tools','Tool control in reach',!!f&&l[0]<=40,!f?'There is no tool control board.':`From the ${nm(l[1])} the walk is ${l[0]===Infinity?'blocked':ft(l[0])}. The goal is 40 feet.`,{items:ids([...t,l[1]]),ask:'Will people bring the tool back if the board is far away?',why:'The FAA handbook tells mechanics to keep track of tools, so that none is left in an aircraft. The 40 feet are this site’s number.',src:['FAA-H-8083-30B, Chapter 1','https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/amtg_handbook.pdf']})}}
 {const role=r=>flag('role').filter(([x])=>D[x.t].role===r),S=[['in','receiving'],['parts','parts cage'],['make','bench'],['check','inspection or test'],['out','shipping']],miss=S.filter(([r])=>!role(r).length).map(q=>q[1]),line=[];if(!miss.length){let at=role('in')[0];line.push([at[0].x,at[0].z]);for(const[r]of S.slice(1)){const g=role(r),c=r==='make'||r==='check'?[g.reduce((s,q)=>s+q[0].x,0)/g.length,g.reduce((s,q)=>s+q[0].z,0)/g.length]:[g[0][0].x,g[0][0].z];line.push(c)}}
  let x=false;for(let a=0;a<line.length-1;a++)for(let b=a+2;b<line.length-1;b++)if(cross(line[a],line[a+1],line[b],line[b+1]))x=true;add('flow','Parts move one way',!miss.length&&!x,miss.length?`The path has a hole. Missing: ${join(miss)}.`:x?'The path of the parts crosses itself.':'Receiving, parts, bench, inspection, shipping. The path does not cross itself.',{line:line.length?line:null,items:[],ask:'Follow one part with your finger. Does it cross its own path?',why:'When new parts and finished work cross, they get mixed. The planner draws one line through the middle of each group.',src:SITE})}
 {const h=all('hold'),g=flag('good'),b=h.flatMap(([x,i])=>g.filter(([q])=>apart(x,q)<4).flatMap(q=>[i,q[1]]));add('hold','Bad parts kept apart',h.length>0&&!b.length,!h.length?'There is no quarantine cabinet.':b.length?`Less than 4 feet from good parts: ${join([...new Set(b)].filter(i=>I[i].t!=='hold').map(nm))}.`:'The quarantine cabinet stands apart from good parts.',{items:ids(h.length?[...b]:[]),ask:'Could a tired person take a part from the wrong shelf?',why:'A repair station must keep parts and work areas apart so that nothing gets mixed up. NASA Ames asks to mark and separate parts that do not meet the rules. The 4 feet are this site’s number.',src:CFR,src2:['NASA Ames APR 8735.3, 1.2','https://assets.science.nasa.gov/content/dam/science/cds/ames-directives/documents/APR8735.3.pdf']})}
 return L}

/* ================================================================ plans to begin with ================================================================ */
const at=(...l)=>l.map(([t,x,z,r=0])=>({t,x,z,r}));
const DONE={
 electronics:at(['exit',40,0],['exit',4,32],['rollup',0,7.5],['panel',26,0],['receive',9.5,3.5],['light',9.5,4.5],['cage',5.5,20,1],['tools',19.5,0],['ext',30.5,0],['ext',14,32],
  ['static',18,12],['static',26,12],['static',34,12],['light',18,13],['light',26,13],['light',34,13],['bench',18,20],['light',18,21],['inspect',27,20],['light',27,21],['test',34,20],['light',34,21.5],['ship',38.5,28.5,2],['light',38.5,27.5],['hold',22,30.9,2],['battery',43,12,3],['desk',34,3],['light',34,4],['eyewash',44,21],
  ['outlet',35,0],['post',22,10.5],['post',34,10.5],['post',22,18.5],['post',32,18.5]),
 drone:at(['exit',40,0],['exit',4,32],['rollup',0,7.5],['panel',26,0],['receive',9.5,3.5],['light',9.5,4.5],['cage',5.5,20,1],['tools',19.5,0],['ext',30.5,0],['ext',14,32],['static',19,11.5],['static',27,11.5],['light',19,12.5],['light',27,12.5],['drone',19,20],['light',19,20],['drone',26,20],['light',26,20],['test',33.5,19.5],['light',33.5,21],['ship',38.5,28.5,2],['light',38.5,27.5],['hold',22,30.9,2],['battery',43,12.5,3],['desk',34,3],['light',34,4],['eyewash',44,20],['outlet',35,0],['post',23,10],['post',33.5,17.5]),
 metal:at(['exit',52,0],['exit',4,40],['rollup',0,8],['panel',26,0],['receive',9.5,3.5],['light',9.5,4.5],['cage',5.5,22,1],['tools',19,0],['ext',31,0],['ext',14,40],['ext',56,24],['brake',18,12.5],['light',18,13.5],['bench',27,12],['light',27,13],['bench',36,12],['light',36,13],['layup',42,24],['light',42,24],['inspect',28,28],['light',28,29],['ship',50,36,2],['light',50,35],['hold',24,38.9,2],['solvent',55,30,3],['rags',55,26,3],['eyewash',56,18],['compressor',36,38.7,2],['grinder',9,31,1],['desk',38,3],['light',38,4],['outlet',9.5,0],['outlet',38,0],['post',31.5,10.5],['post',28,26.5]),
 aircraft:at(['exit',76,0],['exit',4,64],['rollup',30,64],['panel',36,0],['receive',7,3.5],['light',7,4.5],['cage',22,4],['tools',46,0],['ext',30,0],['ext',0,40],['ext',80,40],['ext',50,64],['airplane',30,40,0],['light',14,34],['light',46,34],['light',22,50],['light',38,50],['light',22,26],['light',38,26],['bench',60,12],['light',60,13],['bench',70,12],['light',70,13],['brake',60,22],['light',60,23],['inspect',62,34],['light',62,35],['ship',74,58,3],['light',73,58],['hold',56,62.9,2],['solvent',79,30,3],['rags',79,26.5,3],['eyewash',80,20],['compressor',3,20,1],['desk',58,3],['light',58,4],['chest',52,14],['outlet',58,0],['post',65,10.5],['post',62,32.5],['tools',42,64]),};
const tidy=p=>{p.i.forEach(it=>settle(p,it));return p};
function start(k,how='faults'){
 const K=KINDS[k]?k:'electronics',p={k:K,w:KINDS[K].w,d:KINDS[K].d2,n:'',i:DONE[K].map(q=>({...q}))};if(how==='empty'){p.i=p.i.filter(q=>['exit','rollup','panel'].includes(q.t));return tidy(p)}
 if(how==='faults'){const f=(t,g)=>{const q=p.i.find(q=>q.t===t);if(q)g(q)},c=p.i.find(q=>q.t==='cage');
  f('hold',q=>{q.x=c.x+(c.r%2?1:7.6);q.z=c.z+(c.r%2?6.6:0);q.r=0});p.i=p.i.filter(q=>q.t!=='ext');const e=p.i.filter(q=>q.t==='exit')[0];p.i.push({t:'shelf',x:e.x,z:1.8,r:0});
  if(K==='electronics'||K==='drone'){f('battery',q=>{q.x=e.x-3.6;q.z=1;q.r=0})}else{f('compressor',q=>{const s=p.i.find(x=>x.t==='solvent');q.x=s.x;q.z=s.z+5.4;q.r=3})}}
 return tidy(p)}

/* ================================================================ sharing ================================================================ */
const KEYS=Object.keys(ITEMS);
function clean(o){
 if(!o||typeof o!=='object')throw new Error('not a plan');const num=(v,a,b,d)=>{v=typeof v==='number'&&isFinite(v)?v:d;return clamp(v,a,b)};
 const p={k:Object.hasOwn(KINDS,o.k)?o.k:'electronics',w:round(num(o.w,...SIZE,40)),d:round(num(o.d,...SIZE,30)),n:typeof o.n==='string'?o.n.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,60):'',i:[]};
 for(const q of(Array.isArray(o.i)?o.i:[]).slice(0,MOST)){const[t,x,z,r]=Array.isArray(q)?[KEYS[q[0]],q[1],q[2],q[3]]:q&&typeof q==='object'?[q.t,q.x,q.z,q.r]:[];if(typeof t!=='string'||!Object.hasOwn(ITEMS,t))continue;p.i.push(settle(p,{t,x:num(x,0,100,p.w/2),z:num(z,0,100,p.d/2),r:floor(num(r,0,3,0))}))}return p}
const pack=p=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({k:p.k,w:p.w,d:p.d,n:p.n,i:p.i.map(q=>[KEYS.indexOf(q.t),q.x,q.z,q.r])})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpack=s=>{if(typeof s!=='string'||s.length>9000||!/^[\w-]+$/.test(s))throw new Error('not a link');return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))))};
const parts=p=>KEYS.map(t=>({t,name:D[t].name,code:D[t].code,n:p.i.filter(q=>q.t===t).length,size:`${D[t].w} by ${D[t].d} feet`})).filter(q=>q.n);

/* ================================================================ the drawing of the floor ================================================================ */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),n2=v=>round(v*100)/100;
const FILL={work:'#d6e6f2',flow:'#f6e7b8',tools:'#dde1e4',safety:'#cfeadf',room:'#ffffff'},TINT={hold:'#f3c1bf',battery:'#f3c1bf',solvent:'#f8d968',ext:'#cf2027'};
function symbol(it,px){
 const q=D[it.t],w=q.w,d=q.d,f=TINT[it.t]||FILL[q.group],S='stroke="#12202b" stroke-width="'+n2(1.4/px)+'"',s=S.replace(/stroke-width="[^"]+"/,`stroke-width="${n2(.8/px)}"`),box=(x,z,a,b,c=f,k=S,r=.12)=>`<rect x="${n2(x)}" y="${n2(z)}" width="${n2(a)}" height="${n2(b)}" rx="${r}" fill="${c}" ${k}/>`,L=(...p)=>`<path d="M${p.map(a=>a.map(n2).join(' ')).join('L')}" fill="none" ${s}/>`,C=(x,z,r,c='#fff')=>`<circle cx="${n2(x)}" cy="${n2(z)}" r="${n2(r)}" fill="${c}" ${s}/>`;
 let b=box(-w/2,-d/2,w,d);
 switch(it.t){
  case'exit':return`<rect x="${-w/2}" y="-.35" width="${w}" height=".7" fill="#0b6b57"/><path d="M${-w/2} .3V${w}A${w} ${w} 0 0 0 ${w/2} .3" fill="#0b6b5722" stroke="#0b6b57" stroke-width="${n2(1.2/px)}"/>`;
  case'rollup':return`<rect x="${-w/2}" y="-.5" width="${w}" height=".9" fill="#fff" ${S}/>`+L([-w/2,-.2],[w/2,-.2])+L([-w/2,.1],[w/2,.1]);
  case'outlet':return`<circle r=".55" cy=".45" fill="#fff" ${S}/>`+L([-.2,.1],[-.2,.8])+L([.2,.1],[.2,.8]);
  case'panel':return box(-w/2,-.25,w,.7,'#12202b')+`<rect x="-1.25" y=".5" width="2.5" height="3" fill="#e9b61d30" stroke="#b98a00" stroke-dasharray="${n2(4/px)}" stroke-width="${n2(1/px)}"/>`;
  case'post':return`<rect x="-.45" y="-.45" width=".9" height=".9" fill="#12202b" ${S}/>`+L([-.15,-.22],[-.15,.22]).replace('#12202b','#fff')+L([.15,-.22],[.15,.22]).replace('#12202b','#fff');
  case'light':return`<rect x="${-w/2}" y="${-d/2}" width="${w}" height="${d}" fill="#fff8d8cc" stroke="#a07c00" stroke-width="${n2(1/px)}" stroke-dasharray="${n2(4/px)}"/>`;
  case'ext':return`<path d="M0 -.4L.95 1.2H-.95Z" fill="#cf2027" ${s}/>`;
  case'eyewash':return C(0,0,w/2,'#0b6b57')+C(-.28,.1,.18)+C(.28,.1,.18);
  case'rags':return C(0,0,w/2,'#cf2027')+C(0,0,w/2-.2,'#e8a3a1');
  case'airplane':return`<path d="M0 13.1C1.3 13 1.7 11 1.8 6.2L17.6 5.7 18 2.2 1.8 .9 .7 -7.4 5.6 -10.4 5.6 -12.9 .4 -13.2H-.4L-5.6 -12.9V-10.4L-.7 -7.4 -1.8 .9 -18 2.2 -17.6 5.7 -1.8 6.2C-1.7 11 -1.3 13 0 13.1Z" fill="${f}" ${S}/>`+L([-3,13.3],[3,13.3]);
  case'drone':return box(-w/2,-d/2,w,d,f,S,.4)+L([-1.1,-1.1],[1.1,1.1])+L([1.1,-1.1],[-1.1,1.1])+[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>C(x*1.1,z*1.1,.6)).join('');
  case'compressor':b+=`<rect x="-2" y="-.7" width="2.8" height="1.4" rx=".7" fill="#fff" ${s}/>`+C(1.4,0,.62);break;
  case'grinder':b+=C(-.75,0,.45)+C(.75,0,.45);break;
  case'cage':b+=`<rect x="${-w/2+.35}" y="${-d/2+.35}" width="${w-.7}" height="1.2" fill="#fff" ${s}/><rect x="${-w/2+.35}" y="-1.4" width="1.2" height="3.4" fill="#fff" ${s}/><path d="M-1.6 ${d/2}h3.2" stroke="#fff" stroke-width=".4"/>`+L([-1.6,d/2],[-.4,d/2+2.8]);break;
  case'layup':b+=`<ellipse rx="2.3" ry="1.1" fill="#9fb0bb" ${s}/>`;break;
  case'test':case'desk':b+=box(-w/4,-d/2+.3,w/2,.45,'#12202b',s,.05);break;
  case'static':b+=box(-w/2+.35,-d/2+.5,w-.7,d-.8,'#9fcbd3',s);break;
  case'inspect':b+=C(-1.4,-.1,.55)+C(-1.4,-.1,.2,'#12202b');break;
  case'hold':b+=L([-w/2,-d/2],[w/2,d/2])+L([w/2,-d/2],[-w/2,d/2]);break;
  case'brake':b+=box(-w/2+.4,-.4,w-.8,.5,'#fff',s,0);break}
 return b+(q.flat?'':`<path d="M${-w/2+.25} ${d/2-.02}H${w/2-.25}" stroke="#1a659a" stroke-width="${n2(3/px)}"/>`)}
/** o: {px: pixels for one foot, sel, bad:[index], line:[[x,z]...], grid, paper} */
function svg(p,o={}){
 const px=o.px||12,m=o.paper?2.6:max(1.4,20/px),fs=o.paper?max(.95,p.w/60):max(.72,min(2.1,11/px)),out=[],T=(x,z,s,k={})=>`<text x="${n2(x)}" y="${n2(z)}" font-size="${n2(k.f||fs)}" text-anchor="${k.a||'middle'}" dominant-baseline="central" fill="${k.c||'#12202b'}" font-weight="700" font-family="Saira Condensed,Arial Narrow,Arial,sans-serif"${k.r?` transform="rotate(${k.r} ${n2(x)} ${n2(z)})"`:''}${k.o?` stroke="#fff" stroke-width="${n2(3/px)}" paint-order="stroke"`:''}>${esc(s)}</text>`;
 out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${p.w+2*m} ${p.d+2*m}" role="img" aria-label="Plan of the shop, ${p.w} by ${p.d} feet, with ${p.i.length} items"><rect x="${-m}" y="${-m}" width="${p.w+2*m}" height="${p.d+2*m}" fill="#fff"/>`);
 let g='',G='';for(let x=1;x<p.w;x++)x%5?g+=`M${x} 0V${p.d}`:G+=`M${x} 0V${p.d}`;for(let z=1;z<p.d;z++)z%5?g+=`M0 ${z}H${p.w}`:G+=`M0 ${z}H${p.w}`;if(px>6)out.push(`<path d="${g}" stroke="#e6ecf0" stroke-width="${n2(1/px)}"/>`);out.push(`<path d="${G}" stroke="#c3cfd7" stroke-width="${n2(1/px)}"/>`);
 const t=.5;out.push(`<path d="M${-t/2} ${-t/2}H${p.w+t/2}V${p.d+t/2}H${-t/2}Z" fill="none" stroke="#12202b" stroke-width="${t}"/>`);
 const bad=new Set(o.bad||[]),order=p.i.map((it,i)=>[it,i]).sort((a,b)=>(D[a[0].t].up?2:D[a[0].t].flat?0:1)-(D[b[0].t].up?2:D[b[0].t].flat?0:1)||(a[0].t==='airplane'?-1:0)-(b[0].t==='airplane'?-1:0)),names=[];
 for(const[it,i]of order){const q=D[it.t],[w,d]=dims(it);out.push(`<g data-i="${i}" transform="translate(${n2(it.x)} ${n2(it.z)}) rotate(${-90*it.r})"${q.up&&o.sel!==i?' opacity=".75"':''}><title>${esc(q.name)}</title>${symbol(it,px)}</g>`);
  if(bad.has(i)||o.sel===i)out.push(`<rect x="${n2(it.x-w/2-.3)}" y="${n2(it.z-d/2-.3)}" width="${n2(w+.6)}" height="${n2(d+.6)}" fill="none" stroke="${o.sel===i?'#1a659a':'#cf2027'}" stroke-width="${n2(3/px)}"${o.sel===i?'':` stroke-dasharray="${n2(7/px)} ${n2(4/px)}"`}/>`);
  if(!q.up&&!['outlet','ext','eyewash','rags','exit','rollup','panel','post'].includes(it.t)){const full=q.name.replace(/, .*/,''),long=full.length*fs*.44,turn=d>w*1.3&&long>w-.4,L=turn?d:w,s=long<L-.3?full:q.code;names.push(T(it.x,it.z+(it.t==='airplane'?3:0),s,{o:1,r:turn?-90:0}))}else if(o.paper&&!q.up){const[a,b]=FACE[it.r];const o2=it.t==='post'?-1.3:1.9;names.push(T(it.x+a*o2,it.z+b*o2,q.code,{o:1,f:fs*.85}))}}
 out.push(...names);
 if(o.line&&o.line.length>1){out.push(`<path d="M${o.line.map(a=>a.map(n2).join(' ')).join('L')}" fill="none" stroke="#cf2027" stroke-width="${n2(3/px)}" stroke-dasharray="${n2(9/px)} ${n2(5/px)}" stroke-linejoin="round"/>`);const a=o.line.at(-1),b=o.line.at(-2),r=Math.atan2(a[1]-b[1],a[0]-b[0])*180/PI,k=n2(9/px);out.push(`<path d="M0 0L${-k*1.4} ${k*.7}V${-k*.7}Z" fill="#cf2027" transform="translate(${n2(a[0])} ${n2(a[1])}) rotate(${n2(r)})"/>`)}
 out.push(T(p.w/2,-m*.62,`${p.w} feet`,{f:fs*1.05}),T(-m*.62,p.d/2,`${p.d} feet`,{f:fs*1.05,r:-90}),`<path d="M${p.w+m*.62} ${m*.9}V${-m*.3}l${-m*.2} ${m*.45}M${p.w+m*.62} ${-m*.3}l${m*.2} ${m*.45}" fill="none" stroke="#12202b" stroke-width="${n2(1.5/px)}"/>`,T(p.w+m*.62,m*1.35,'N'),'</svg>');return out.join('')}
/** Which items are under a point, the one on top first. */
const under=(p,x,z,e=.25)=>p.i.map((it,i)=>[it,i]).filter(([it])=>{const list=it.t==='airplane'?solid(it):[rect(it)],k=D[it.t].flat&&!D[it.t].up?.7:e;return list.some(r=>x>r[0]-k&&x<r[1]+k&&z>r[2]-k&&z<r[3]+k)}).sort(([a],[b])=>(D[a.t].up?1:0)-(D[b.t].up?1:0)||D[a.t].w*D[a.t].d-D[b.t].w*D[b.t].d).map(q=>q[1]);

const Pl={KINDS,ITEMS,GROUPS,D,SIZE,MOST,NEEDS,settle,checks,start,clean,pack,unpack,parts,svg,under,rect,dims,front,ft,apart};Rig.Planner=Pl;
if(typeof module!=='undefined'&&module.exports){module.exports=Pl;return}
if(typeof THREE==='undefined'||!Rig.Hall)return;

/* ================================================================ the 3D picture ================================================================ */
const T=THREE,GEAR={bench:['bench',{}],static:['bench',{mat:true}],drone:['dronestand',{}],brake:['brake',{}],layup:['layup',{}],airplane:['airplane',{}],desk:['desk',{}],receive:['table',{h:3}],cage:['cage',{}],shelf:['shelf',{}],hold:['quarantine',{}],inspect:['bench',{drawers:false}],test:['teststand',{}],ship:['table',{h:3}],tools:['toolboard',{missing:false}],chest:['chest',{}],compressor:['compressor',{}],grinder:['grinder',{}],battery:['battery',{}],solvent:['solvent',{}],rags:['ragcan',{}],eyewash:['eyewash',{}],ext:['extinguisher',{}],exit:['exit',{}],rollup:['rollup',{}],panel:['panel',{}],outlet:['outlet',{}],light:['light',{y:10.4}],post:['post',{}]};
/** o: {pick(index), move(index,x,z,last)}. set(plan,{sel,bad,line}) shows a plan. */
function view(el,o={}){
 const HL=Rig.Hall,H=HL.open(el,{fov:36,near:.5,lost:o.lost,back:o.back});if(!H)return null;const S=HL.sheet(),P=HL.P,room=new T.Group,things=new T.Group,one=new T.Group,marks=new T.Group;H.world.add(room,things,one,marks);
 H.light({dir:[-.45,1,.55],key:['#fff4e2',2.7],hemi:['#eaf1f6','#9aa09c',1],env:.65,exposure:.86,reach:40,top:40});
 let plan=null,sel=-1,held=-1,roomKey='',cam={yaw:.55,pitch:.72,far:60,x:0,z:0},made=false,sig='';
 const free=g=>{for(const c of[...g.children]){c.traverse(q=>{if(q.isMesh)q.geometry.dispose()});g.remove(c)}};
 const stand=(g,it)=>{const[n,a]=GEAR[it.t],K=HL.kit(g,S),k=K.at(it.x,0,it.z,it.r*PI/2+(it.t==='airplane'?PI:0));HL.gear[n](k,a);
  if(it.t==='receive'||it.t==='ship'){const inn=it.t==='receive';k.box(P.card,1.5,1,1.2,-1.7,3.5,0,{r:.02});k.box(P.card,1.1,.7,1.1,.3,3.35,.1,{r:.02});k.print(2.6,.5,1.3,2.62,1.262,0,HL.flat(HL.SKYB,inn?'RECEIVING':'SHIPPING'),{key:inn?'pin':'pout'})}
  if(it.t==='inspect'){k.cyl(P.dark,.5,.1,-1,3.06,-.1);k.cyl(P.steel,.07,1.4,-1,3.75,-.42);k.box(P.light,.42,.75,.6,-1,4.1,.05,{r:.1});for(const s of[-1,1])k.cyl(P.black,.08,.42,-1+s*.13,4.5,.33,{rot:[.95,0,0]});k.cyl(P.black,.16,.35,-1,3.6,.08);k.box(P.steel,1.7,.12,1.1,1.1,3.06,.2)}
  if(it.t==='static'){k.box(P.dark,.55,.42,.55,1.7,3.21,-.25);k.cyl(P.blue,.05,.5,2.25,3.4,.1,{rot:[.6,0,0]});k.box(P.green,1.1,.05,.75,-.3,3.06,.35,{r:.01});for(let i=0;i<6;i++)k.slab(P.black,.16,.06,.12,-.65+i%3*.35,3.11,.2+(i>2?.3:0))}};
 function rebuild(){
  const key=plan.w+'x'+plan.d;if(key!==roomKey){roomKey=key;free(room);const K=HL.kit(room,S),w=plan.w,d=plan.d;K.slab(['paint',{color:'#c2cacb',rough:.45,dirt:[0,.05,0,0]}],w,.2,d,w/2,-.1,d/2).castShadow=false;K.slab(['paint',{color:'#8f9a9f'}],w+1.4,.3,d+1.4,w/2,-.28,d/2).castShadow=false;const out=K.slab(['paint',{color:'#a7b3b2'}],900,.1,900,w/2,-.5,d/2);out.castShadow=false;
   const lines=[];for(let x=5;x<w;x+=5)lines.push([x,.005,d/2,0,0,0,.05,.01,d]);for(let z=5;z<d;z+=5)lines.push([w/2,.005,z,0,0,0,w,.01,.05]);if(lines.length)K.many(['paint',{color:'#9fabae'}],HL.block(1,1,1),lines).castShadow=false;
   const wall=(L,x,z,ry)=>{for(const[y,h,c]of[[1.5,3,'#8fa9b8'],[6.75,7.5,'#eceeec']]){const m=K.add(new T.PlaneGeometry(L,h),['paint',{color:c}],x,y,z,[0,ry,0]);m.castShadow=false}};wall(w,w/2,0,0);wall(w,w/2,d,PI);wall(d,0,d/2,PI/2);wall(d,w,d/2,-PI/2);Rig.fuse(room);
   const f=max(w*.95,d*1.25);cam={...cam,far:f*1.5,x:w/2,z:d/2+d*.04}}
  free(things);free(one);const g=new T.Group;things.add(g);plan.i.forEach((it,i)=>{if(i!==held)stand(g,it)});Rig.fuse(g);
  if(plan.i[held]){const h=new T.Group;one.add(h);stand(h,{...plan.i[held],x:0,z:0,r:0});Rig.fuse(h)}
  if(!made){made=true;H.look([plan.w/2,7,plan.d/2])}H.shade()}
 const ring=(it,c)=>{const[w,d]=dims(it),m=HL.kit(marks,S),y=.05,t=.16;for(const s of[-1,1]){m.slab(c,w+.8,.06,t,it.x,y,it.z+s*(d/2+.4)).castShadow=false;m.slab(c,t,.06,d+.8,it.x+s*(w/2+.4),y,it.z).castShadow=false}};
 function set(p,q={}){
  plan=p;sel=q.sel??-1;held=q.held??-1;const s=JSON.stringify([p.w,p.d,held,p.i.map((it,i)=>i===held?it.t:it)]);if(s!==sig){sig=s;rebuild()}else H.shade();const mine=one.children[0],it=p.i[held];if(mine&&it){mine.position.set(it.x,0,it.z);mine.rotation.y=it.r*PI/2}free(marks);for(const i of q.bad||[])if(p.i[i]&&i!==sel)ring(p.i[i],['paint',{color:'#cf2027',glow:'#cf2027'}]);if(p.i[sel])ring(p.i[sel],['paint',{color:'#1a659a',glow:'#1a659a'}]);
  if(q.line&&q.line.length>1)HL.kit(marks,S).tube(['paint',{color:'#cf2027',glow:'#cf2027'}],q.line.map(([x,z])=>[x,.35,z]),.13,{bend:.3,seg:6});Rig.fuse(marks);H.wake()}
 function aim(){const c=cam;c.pitch=clamp(c.pitch,.12,1.5);c.far=clamp(c.far,14,190);const a=H.cam.aspect<1?1/max(.55,H.cam.aspect):H.cam.aspect>2?.9:1,f=c.far*a;H.cam.position.set(c.x+sin(c.yaw)*cos(c.pitch)*f,1.5+sin(c.pitch)*f,c.z+cos(c.yaw)*cos(c.pitch)*f);H.cam.rotation.set(-c.pitch,c.yaw,0);const r=max(plan?hypot(plan.w,plan.d)/2+2:40,24);if(abs(r-reach)>1){reach=r;H.light({reach:r})}}
 let reach=40;H.focus=()=>[plan.w/2,plan.d/2];
 const ray=new T.Raycaster,ptr=new Map;let grab=null;
 const beam=e=>{const r=H.canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},H.cam);return ray.ray};
 const floorAt=e=>{const q=beam(e),t=-q.origin.y/q.direction.y;return t>0?[q.origin.x+q.direction.x*t,q.origin.z+q.direction.z*t]:null};
 const pickAt=e=>{const q=beam(e);let best=-1,m=1e9;const b=new T.Box3,v=new T.Vector3;plan.i.forEach((it,i)=>{const list=it.t==='airplane'?solid(it):[rect(it)];for(const r of list){const y=D[it.t].up?[10,10.6]:[0,D[it.t].h];b.min.set(r[0],y[0],r[2]);b.max.set(r[1],y[1],r[3]);const c=b.containsPoint(q.origin)?null:q.intersectBox(b,v);if(c){const s=c.distanceTo(q.origin);if(s<m){m=s;best=i}}}});return best};
 const c=H.canvas;c.style.touchAction='none';
 c.addEventListener('pointerdown',e=>{if(!plan)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);try{c.setPointerCapture(e.pointerId)}catch{}if(ptr.size>1){grab=null;return}const i=e.button?-1:pickAt(e),f=floorAt(e);if(i>=0&&i===sel&&f)grab={i,dx:plan.i[i].x-f[0],dz:plan.i[i].z-f[1],moved:false};else grab={tap:i,x:e.clientX,y:e.clientY,far:0}});
 c.addEventListener('pointermove',e=>{const l=ptr.get(e.pointerId);if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];
  if(ptr.size>1){const o2=[...ptr.entries()].find(([k])=>k!==e.pointerId)[1],a=hypot(l[0]-o2[0],l[1]-o2[1]),b=hypot(e.clientX-o2[0],e.clientY-o2[1]);cam.far*=clamp(a/(b||1),.8,1.25);const k=cam.far/900;cam.x-=(dx*cos(cam.yaw)+dy*sin(cam.yaw))*k;cam.z-=(-dx*sin(cam.yaw)+dy*cos(cam.yaw))*k}
  else if(grab&&grab.i>=0){const f=floorAt(e);if(f){grab.moved=true;o.move?.(grab.i,f[0]+grab.dx,f[1]+grab.dz,false)}}
  else{if(grab)grab.far+=abs(dx)+abs(dy);if(e.buttons&2||e.shiftKey){const k=cam.far/700;cam.x-=(dx*cos(cam.yaw)+dy*sin(cam.yaw))*k;cam.z-=(-dx*sin(cam.yaw)+dy*cos(cam.yaw))*k}else{cam.yaw-=dx*.006;cam.pitch+=dy*.005}}
  ptr.set(e.pointerId,[e.clientX,e.clientY]);aim();H.wake()});
 const up=e=>{if(!ptr.delete(e.pointerId))return;const g=grab;if(!ptr.size)grab=null;if(g&&g.i>=0){if(g.moved){o.move?.(g.i,plan.i[g.i].x,plan.i[g.i].z,true)}}else if(g&&g.far<7&&e.type==='pointerup')o.pick?.(g.tap)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('contextmenu',e=>e.preventDefault());c.addEventListener('wheel',e=>{e.preventDefault();cam.far*=Math.exp(e.deltaY*.001);aim();H.wake()},{passive:false});
 H.tick(()=>{if(plan)aim();return false});
 return{H,set(p,q){set(p,q);aim()},turn:a=>{cam.yaw+=a;aim();H.wake()},zoom:k=>{cam.far*=k;aim();H.wake()},top:on=>{cam.pitch=on?1.5:.72;aim();H.wake()},home(){roomKey='';sig='';cam.yaw=.55;cam.pitch=.72;set(plan,{sel});aim()},stats:H.stats,dispose(){S.dispose();H.dispose()}}}
Pl.view=view;
})();
