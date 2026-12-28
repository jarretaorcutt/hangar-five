/* The Work Order: one flight electronics box, from the first page of the traveler to the last signature.
   The student may open any step at any time. Nothing stops a skipped step or a wrong part. It comes back later, the way it does in a shop, and it can always be put right.
   A run is one seed: it picks the packages on the shelf, the air in the room, the state of the strap and the planted defect. work-order.html?run=7 opens that run, so a whole class can have the same one.
   What can be wrong with the box right now is worked out in trouble(). Inspection, test and the closing check all ask that one list.
   window.JOB is for tests/jobs.py. Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const host=document.getElementById('job');if(!host||!window.Job)return;
const {h,btn,rng,mix}=Job,KEY='hangar-five-job-work-order',R=window.Record,TODAY='12 MAR 2027';
const V={desk:{at:[.25,1.7,.2],yaw:0,pitch:58,dist:13},shelf:{at:[0,2.7,-.2],yaw:0,pitch:14,dist:16},esd:{at:[0,2.1,.1],yaw:-8,pitch:36,dist:15.5},box:{at:[.3,2.4,.6],yaw:-16,pitch:46,dist:13.5},card:{at:[0,2.45,.55],yaw:-14,pitch:52,dist:8},solder:{at:[1.4,2.6,.55],yaw:-52,pitch:38,dist:4.6},j1:{at:[3.6,2.7,.55],yaw:62,pitch:16,dist:5},wires:{at:[2.35,2.65,1.1],yaw:12,pitch:46,dist:3.5},cap:{at:[-1.2,2.4,-.35],yaw:-14,pitch:50,dist:5},bond:{at:[-1.8,2.35,3.1],yaw:-8,pitch:14,dist:4.4},screws:{at:[-.3,2.4,.55],yaw:-20,pitch:58,dist:8},tools:{at:[-.3,2.4,1.9],yaw:-6,pitch:66,dist:5.2},lid:{at:[.2,3.2,.55],yaw:-14,pitch:46,dist:14},edge:{at:[1.5,3.3,2.6],yaw:14,pitch:9,dist:6.4},test:{at:[.4,4.4,-1],yaw:-8,pitch:17,dist:18},screen:{at:[-.5,5.75,-2.4],yaw:0,pitch:5,dist:12},tag:{at:[-1.6,2.7,2],yaw:-8,pitch:22,dist:9.4}};

/* ---------- the job itself ---------- */
const OPS=[['10','Read the papers','docs'],['20','Pull the parts','parts'],['30','Make the bench static-safe','static'],['40','Install card, J1 and bond strap','build'],['50','Solder E1 to E4','solder'],['60','Inspect before the lid','inspect'],['70','Stake, close and torque','torque'],['80','Test','test'],['90','Close the traveler','sign']];
/** What the run is scored on, and the lesson that teaches it. */
const AREAS={docs:['Papers and revision','blueprint'],parts:['The right parts','nonconformance'],static:['Static control','static'],solder:['Soldering','soldering'],tools:['Tools counted and in date','nonconformance'],inspect:['Inspection','first-article'],torque:['Torque and order','blueprint'],test:['Testing in a safe order','box-test'],ncr:['Defect report','nonconformance'],sign:['Honest signatures','nonconformance']};
const NAMES={blueprint:'Read a drawing',nonconformance:'When a part is wrong',static:'Static control',soldering:'Soldering','first-article':'First article inspection','box-test':'Test a box'};
/** The two drawings in the folder. Only one is current. */
const REV={B:{date:'04 JUN 2025',card:'H5-2210-2',torque:9,bond:false},C:{date:'18 JAN 2027',card:'H5-2210-1',torque:12,bond:true}};
/** Each line of the parts list: what it must be, the package that is right, and packages that are not. eff says what the wrong one does later. */
const LINES=[
 {k:'card',n:'Circuit card',must:r=>`P/N ${REV[r].card}. Date code 2620 or newer. Static bag sealed.`,good:()=>['CIRCUIT CARD',['P/N H5-2210-1','DATE CODE 2644','STATIC BAG SEALED']],bad:[['P/N H5-2210-2|DATE CODE 2644|STATIC BAG SEALED','volt','It is dash 2. Dash 2 went with Revision B and gives the wrong voltage.'],['P/N H5-2210-1|DATE CODE 2448|STATIC BAG SEALED','audit','Its date code is 2448. That is week 48 of 2024. The list asks for 2620 or newer.'],['P/N H5-2210-1|DATE CODE 2651|BAG OPEN, RE-TAPED','zap','The static bag was opened. Nobody knows what touched the card.']]},
 {k:'conn',n:'Connector J1 with wires',must:()=>'P/N H5-C05-P (pins). A lot tag on the package.',good:()=>['CONNECTOR J1',['P/N H5-C05-P','LOT 7731','LOT TAG: YES']],bad:[['P/N H5-C05-S|LOT 7731|LOT TAG: YES','mate','The S means sockets. The test cable has sockets too, so the two cannot join.'],['P/N H5-C05-P|LOT ----|LOT TAG: MISSING','audit','It has no lot tag. Nobody can trace where it came from.']]},
 {k:'gasket',n:'Lid gasket',must:()=>'P/N H5-2231. Cure date 1Q24 or newer.',good:()=>['LID GASKET',['P/N H5-2231','CURE DATE 3Q26','QTY 1']],bad:[['P/N H5-2231|CURE DATE 2Q19|QTY 1','leak','It was cured in 2019. Old rubber takes a set and leaks.'],['P/N H5-2213|CURE DATE 3Q26|QTY 1','leak','The last digits are swapped. H5-2213 is a gasket for another box.']]},
 {k:'stake',n:'Staking compound',must:()=>`P/N H5-M12. Not past its use-by date. Today is ${TODAY}.`,good:()=>['STAKING COMPOUND',['P/N H5-M12','USE BY 30 AUG 2027','STORED COLD: YES']],bad:[['P/N H5-M12|USE BY 28 FEB 2027|STORED COLD: YES','soft','Its use-by date was 28 February. Today is 12 March.'],['P/N H5-M21|USE BY 30 AUG 2027|STORED COLD: YES','soft','H5-M21 is a different compound.']]},
 {k:'solder',n:'Solder',must:()=>`P/N H5-SN63, flux cored. Not past its use-by date. Today is ${TODAY}.`,good:()=>['SOLDER WIRE',['P/N H5-SN63','FLUX CORED','USE BY 15 DEC 2027']],bad:[['P/N H5-SN63|FLUX CORED|USE BY 15 DEC 2026','dull','Its use-by date was 15 December 2026.'],['P/N H5-SN63|NO FLUX, BAR STOCK|USE BY 15 DEC 2027','dull','It has no flux core. The list asks for flux cored.']]},
 {k:'screw',n:'Lid screws, 8 of them',must:()=>'P/N H5-S8-6. 8-32, 3/8 inch long, stainless.',good:()=>['LID SCREWS',['P/N H5-S8-6','8-32 x 3/8, STAINLESS','QTY 8']],bad:[['P/N H5-S8-8|8-32 x 1/2, STAINLESS|QTY 8','bottom','These are 1/2 inch long. They hit the bottom of the hole before the lid is tight.'],['P/N H5-S8-6|8-32 x 3/8, STAINLESS|QTY 7','audit','There are only 7. The lid takes 8.']]}];
/** The defect somebody else left in this box. at: the inspection spot. The form has one right line for each question. */
const DEFECTS={
 nick:{at:'wires',spot:'Blue wire, between J1 and E4',what:'Insulation cut. Bare copper strands show.',should:'Insulation whole, with no conductor showing.',meter:'0.4 megohm from the blue wire to the case',proof:'Photo. Meter: 0.4 megohm, blue wire to case.',test:'ins',disp:'Rework. Replace the blue wire.',steps:['Take the old blue wire out of E4 and J1','Cut and strip a new blue wire','Fit it to J1 and solder it at E4','Look at the whole wire, end to end']},
 paint:{at:'bond',spot:'Bond pad, under the strap lug',what:'Green paint between the lug and the case.',should:'Bare metal under the lug. 2.5 milliohms at most.',meter:'46 milliohms from the strap to the case',proof:'Photo. Meter: 46 milliohms, strap to case.',test:'bond',disp:'Rework. Clean the pad to bare metal.',steps:['Take the strap off the pad','Remove the paint down to bare metal','Wipe the pad clean and put the strap back','Measure the bond again']},
 pin:{at:'j1',spot:'Connector J1, white wire contact',what:'Contact pushed back. It sits lower than the others.',should:'Every contact locked at the same height.',meter:'no contact on the white line at a normal push',proof:'Photo. Meter: white line is open.',test:'func',disp:'Rework. Seat the contact until it locks.',steps:['Release the contact with the removal tool','Look at its locking tab for damage','Push it in until it clicks','Pull lightly on the wire to prove it is locked']},
 crack:{at:'card',spot:'Circuit card, capacitor C4',what:'Crack across the top of the part.',should:'Part body whole, with no cracks.',meter:'a value for C4 that jumps when you touch the card',proof:'Photo. Meter: the value of C4 jumps.',test:'func',disp:'Rework. Replace capacitor C4.',steps:['Clear the solder and lift C4 off','Clean the two pads','Solder the new C4 in place','Look at both joints and the part']}};
/** The places an inspector looks. */
const SPOTS=[['joints','Solder joints E1 to E4','solder','Is each joint smooth? Does the solder flow up onto the wire and the terminal?'],['wires','The wires from J1','wires','Follow each wire with your eye. Is the insulation whole all the way?'],['j1','Connector J1, from the front','j1','Compare the five contacts. Do they all stand at the same height?'],['card','Parts on the circuit card','cap','Look at each part body. Is anything cracked, tilted or missing?'],['bond','The bond strap','bond','What is under the lug, all the way around? Metal must touch metal.'],['screws','Card screws and seating','screws','Four screws hold the card. Is it flat on its posts?'],['tools','Tools and loose things','tools','The tool list says 8 tools. Count 7 in the tray. Now look in the box.']];
const TEMP=[500,600,750],GOODT=600;

const J=Job.make({key:KEY,host,label:'3D view of a work bench with a control box. Arrow keys turn it, plus and minus zoom.',home:V.desk}),rig=J.rig;
const H=rig?Rig.Gear['work-order']():null;if(H){rig.add(H.group);H.scene('desk')}
let s=null,rec=null,msg='',msgKind='',hand=[];

/* ---------- a run ---------- */
const newSeed=()=>{const q=+new URLSearchParams(location.search).get('run');return q>0?Math.floor(q):1+Math.floor(Math.random()*9999)};
/** Everything a seed decides. It is worked out again after a reload, so only the seed is kept. */
let D=null;function deal(seed){
 const r=rng(seed*7919),keys=Object.keys(DEFECTS),packs=LINES.map(L=>{const bad=mix(L.bad,r).slice(0,2),[t,l]=L.good(),all=mix([{ok:true,title:t,l},...bad.map(b=>({title:t,l:b[0].split('|'),eff:b[1],why:b[2]}))],r);if(all.length<3)all.push(null);return all});
 return{defect:keys[seed%4],packs,rh:[22,26,41,46][Math.floor(r()*4)],cord:r()<.5,late:r()<.5?0:1,revFirst:r()<.5,sn:String(1000+Math.floor(r()*8999)),r}}
const fresh=seed=>({v:1,seed,clock:0,op:0,rev:'',kit:{},clean:[],ground:false,strap:'',rh:0,card:false,cs:false,j1:false,bond:false,wiped:false,joints:['','','',''],temp:600,sec:1,lost:false,marks:{},stake:false,gasket:false,lid:false,drv:-1,set:5,ring:[],stripes:false,gap:false,badOrder:false,torqued:0,tests:{},zap:false,fixed:false,ncr:0,form:{},fix:[],sign:{},redo:[],slips:[],done:false});
function start(seed,old){
 if(!old)R?.open?.('job','work-order')?.end?.({left:true});
 s=old||fresh(seed||newSeed());D=deal(s.seed);if(!s.rh)s.rh=D.rh;rec=old&&R?.open?.('job','work-order')||R?.begin?.({kind:'job',ref:'work-order',title:'The Work Order',of:Object.keys(AREAS).length});host.classList.remove('over');say('');go(s.op,true)}
const save=()=>{J.keep(s);rec?.place({seed:s.seed,op:s.op,clock:s.clock})};
const say=(t,k='')=>{msg=t;msgKind=k;if(t)J.say(t)},spend=n=>{s.clock+=n};
/** Something went wrong that the report will name. The same thing counts once. */
const slip=(area,t)=>{if(!s.slips.some(x=>x[1]===t))s.slips.push([area,t])};
const kitBad=k=>{const L=LINES.findIndex(l=>l.k===k),i=s.kit[k];return i===undefined?null:D.packs[L][i]?.ok?null:D.packs[L][i]},eff=k=>kitBad(k)?.eff;
const lidOn=()=>s.lid&&s.ring.length===8;

/** Everything that is wrong with the box right now. at: where an inspector sees it. test: which test it fails. own: the student can redo it and record it. */
function trouble(){
 const t=[],add=(id,at,test,say,fix,own=true)=>t.push({id,at,test,say,fix,own});
 if(!s.fixed&&s.card&&s.j1){const d=DEFECTS[D.defect];if(D.defect==='nick'?s.joints[3]:D.defect==='paint'?s.bond:true)add('planted',d.at,d.test,d.what,null,false)}
 if(s.joints.some(x=>x==='dull'))add('dull','joints','func','Dull, lumpy joints. The solder did not flow.',()=>{s.joints=s.joints.map(x=>x==='dull'?'':x);spend(12)});
 if(s.joints.some(x=>x==='burnt'))add('burnt','joints','func','A scorched joint. The board is brown around it.',()=>{s.joints=s.joints.map(x=>x==='burnt'?'':x);spend(20)});
 if(s.card&&s.lost)add('lost','tools','func','A driver bit lies inside the box.',()=>{s.lost=false;spend(3)});
 if(s.card&&!s.cs)add('loose','screws','func','The card is not screwed down.',()=>{s.cs=true;spend(6)});
 if(s.card&&eff('card')==='volt')add('volt','card','func','The card says H5-2210-2. The drawing asks for dash 1.',()=>newCard());
 if(s.card&&s.zap)add('zap','','func','The card draws too much current. It was hurt by static.',()=>newCard());
 if(s.j1&&eff('conn')==='mate')add('mate','j1','plug','J1 has sockets where the drawing asks for pins.',()=>{swap('conn');s.joints=['','','',''];spend(30)});
 if(s.stake&&eff('stake')==='soft')add('soft','','audit','The staking compound is still soft.',()=>{swap('stake');s.stake=false;spend(15)});
 if(lidOn()){
  if(!s.stake)add('nostake','','audit','The wires are not staked.',()=>spend(2));
  if(!s.gasket)add('nogasket','','audit','There is no gasket under the lid.',()=>spend(2));else if(eff('gasket')==='leak')add('leak','','audit','The lid leaks at the gasket.',()=>{swap('gasket');s.gasket=false;spend(8)});
  if(eff('screw')==='bottom')add('bottom','','audit','The screws hit bottom. The lid is not tight.',()=>{swap('screw');spend(8)});
  else if(s.badOrder)add('gap','','audit','The lid stands off on one side. The screws were tightened neighbor by neighbor.',()=>spend(4));
  if(s.torqued!==REV.C.torque)add('torque','','audit',`The screws were set to ${s.torqued} in-lb. The current drawing says ${REV.C.torque}.`,()=>spend(4));
  if(s.drv===D.late)add('cal','','audit','The torque driver was past its calibration date. Nobody can trust what it did.',()=>{s.drv=-1;spend(4)});
  if(!s.stripes)add('stripes','','audit','The torque stripes are missing.',null)}
 return t}
const swap=k=>{const i=LINES.findIndex(l=>l.k===k);s.kit[k]=D.packs[i].findIndex(p=>p?.ok)};
function newCard(){swap('card');s.zap=false;s.card=false;s.cs=false;s.lost=false;s.joints=['','','',''];s.marks={};s.wiped=false;spend(35)}
/** The lid comes off again. Everything that depended on it has to be done again. */
function openLid(){if(!s.lid)return;s.lid=false;s.ring=[];s.stripes=false;s.badOrder=false;s.torqued=0;s.tests={};unsign([6,7]);spend(10)}
const unsign=l=>{for(const i of l)delete s.sign[i]};
/** Redo work of one's own, and write it down. */
function redo(t){openLid();t.fix?.();s.redo.push(t.say);s.tests={};delete s.marks[t.at];const back={dull:4,burnt:4,volt:3,zap:3,mate:3,soft:6,loose:3}[t.id];if(back)unsign([back,5]);save()}

const DONE=[()=>!!s.rev,()=>LINES.every(l=>s.kit[l.k]!==undefined),()=>safe(),()=>s.card&&s.cs&&s.j1&&s.bond,()=>s.joints.every(Boolean),()=>SPOTS.every(([k])=>s.marks[k]==='ok'),()=>s.stake&&s.gasket&&lidOn()&&s.stripes,()=>['bond','ins','func'].every(k=>s.tests[k]?.ok),()=>s.done];
const safe=()=>['cup','tape','sleeve'].every(x=>s.clean.includes(x))&&s.ground&&s.strap==='pass'&&s.rh>=30;

/* ---------- the picture ---------- */
function screen(){const t=s.tests,l=[['Bond to case','bond','2.5 milliohms at most'],['Insulation','ins','100 megohms at least'],['Power and function','func','5.0 V out, 80 mA at most']];return{t:'TEST SET TS-5     S/N '+D.sn,rows:l.map(([n,k,lim])=>[n,t[k]?.v||'---',lim,t[k]?.ok])}}
const packLines=p=>p?[p.title,...p.l]:['EMPTY'];
function draw(scene,extra={}){
 if(!H)return;if(H.at!==scene)H.scene(scene);
 if(scene==='desk')H.desk({sn:D.sn,rev:'C',rows:OPS.map(([n,t],i)=>[n,t,!!s.sign[i],s.sign[i]==='early'&&s.audit])});
 if(scene==='shelf'){const L=LINES[extra.line||0],P=D.packs[extra.line||0];H.packs.forEach((p,i)=>p.set(P[i]?L.k==='solder'?'solder':L.k:'',packLines(P[i]),P[i]?.eff==='bottom',P[i]?.eff==='mate'))}
 if(scene==='esd')H.esd({clean:s.clean,ground:s.ground,rh:s.rh,tested:s.strap==='pass'?'pass':s.strap==='fail'?'fail':'',bag:!s.card});
 if(scene==='box')H.box({card:s.card,cardScrews:s.cs,j1:s.j1,sockets:eff('conn')==='mate',bond:s.bond,joints:s.joints,defect:s.fixed?'':D.defect,stake:s.stake,gasket:s.gasket,lid:s.lid,screws:s.ring,stripes:s.stripes,gap:s.lid&&s.ring.length===8&&(s.badOrder||eff('screw')==='bottom'),lost:s.lost,tag:s.ncr===2||s.ncr===4&&D.defect!=='paint',screen:screen(),...extra})}
const drop=()=>{for(const x of hand)x.off();hand=[]};
/** Let the student carry a tool to a place by hand as well. */
function carry(tool,spots,grip,on){if(!rig||matchMedia('(pointer:coarse)').matches&&!J.wide.matches)return;hand.push(Rig.hands(rig).carry(tool,{spots,grip,drop:k=>{if(!J.busy)on(k)}}))}

/* ---------- the card ---------- */
const where=()=>`<span>S/N ${D.sn}. Step ${OPS[s.op][0]}</span><span>${s.clock} min</span>`;
const note=()=>msg?J.note(msg,msgKind):null;
/** The foot of every step: sign, the traveler, the papers. */
function feet(first){const i=s.op,ok=s.sign[i],next=i<8&&ok?btn('Next step',()=>go(i+1),'go'):null;if(next)next.dataset.do='next';const sign=i<8&&!ok?btn(`Sign step ${OPS[i][0]}`,()=>signOff(i),DONE[i]()?'go':''):null;if(sign)sign.dataset.do='sign';const tr=btn('Traveler',traveler),pp=btn('Papers',papers);tr.dataset.do='traveler';pp.dataset.do='papers';return[first,next,sign,tr,pp]}
function paint(title,body,o={}){J.card({where:where(),title:title||OPS[s.op][1],body:[note(),...body],still:!!o.still,foot:o.foot||feet(o.first)});J.taps(o.taps);save()}
function go(i,quiet){drop();s.op=i;if(!quiet)say('');J.tell('');if(s.done)return report();STEP[i]()}
const again=()=>{drop();STEP[s.op]()};
const act=(f,k)=>()=>{say('');f();again()};
function signOff(i){
 s.sign[i]=DONE[i]()?'yes':'early';spend(1);if(s.sign[i]==='early')slip('sign',`Step ${OPS[i][0]} was signed before its work was done.`);
 say(`You signed step ${OPS[i][0]}. Your stamp says: I did this work, and it is right.`,'good');again()}

function traveler(){
 drop();draw('desk');J.fly(V.desk);J.taps({});
 const l=OPS.map(([n,t],i)=>[`${n}. ${t}<small>${s.sign[i]?'Signed':DONE[i]()?'Work done, not signed':'Open'}</small>`,()=>go(i),s.sign[i]?'done':i===s.op?'on':'','op'+i]);
 J.card({where:where(),title:'Traveler',body:[h('p','','Work order 5-0417. One control box, H5-2200. You may open any step. The steps are in this order for a reason.'),J.pick(l),s.ncr?J.note(`Defect report NCR 5-031: ${s.ncr<5?'open':'closed'}.`,s.ncr<5?'warn':'good'):null,s.redo.length?h('p','',`<b>Rework record:</b> ${s.redo.join(' ')}`):null,h('p','by','Designed by J. A. Orcutt')],foot:[btn('Start a new box',askNew)]})}
function askNew(){const d=J.paper('Start a new box?',h('p','','This box and its traveler will be put away unfinished. The new box has other parts and another defect.'));const y=btn('Yes, a new box',()=>{d.close();start(null)},'btn');d.lastChild.before(y)}
/** The papers, always at hand. The drawing shown is the one the student chose. */
function papers(){
 const r=s.rev,d=h('div');if(!r)d.append(h('p','','Choose a drawing in step 10 first. Its notes and parts list will be here.'));
 else{const q=REV[r];d.innerHTML=`<p>Shop date: <b>${TODAY}</b>. Drawing in use: <b>H5-2200 Revision ${r}</b>, ${q.date}.</p><h3>Parts list</h3><div class="wideTable"><table><tr><th>Item</th><th>Part</th><th>It must be</th></tr>${LINES.map((l,i)=>`<tr><td>${i+1}</td><td>${l.n}</td><td>${l.must(r)}</td></tr>`).join('')}</table></div>
  <h3>Drawing notes</h3><ol><li>Wipe the terminals with alcohol just before you solder. Iron at ${GOODT} °F, 2 to 4 seconds on each joint.</li><li>Lid screws: ${q.torque} inch-pounds, in a cross pattern. Never two neighbors in a row.</li><li>${q.bond?'Bond strap to bare metal. 2.5 milliohms at most.':'Bond strap as shown.'}</li><li>Inspect the open box before the lid closes.</li><li>Stake the wires before the lid closes. Paint a torque stripe on every lid screw.</li><li>Test in this order: bond, insulation, power.</li></ol><p class="small">The torque, the iron setting, the dates and the test limits marked on the test set belong to this training box. The bond limit is NASA’s.</p><div class="block"><span><b>CONTROL BOX</b><br>Designed by J. A. Orcutt</span><span>NO. H5-2200<br><b>REV ${r}</b></span></div>`}
 J.paper('Papers for H5-2200',d)}

/* ---------- the steps ---------- */
const STEP=[
 function docs(){
  draw('desk');J.fly(V.desk);const row=r=>[`Drawing H5-2200, Revision ${r}<small>Released ${REV[r].date}</small>`,()=>{if(s.rev!==r){if(s.rev==='B'){spend(5);if(s.kit.card!==undefined&&eff('card')==='volt')say('You changed to Revision C. The parts list changed too. Look at item 1 again.','warn');else say('Revision C it is.','good')}else say(`Revision ${r} is on your bench. Its parts list and notes are under Papers.`);s.rev=r;s.revs=true;if(r==='B')slip('docs','You worked from Revision B. The traveler calls for Revision C.')}again()},s.rev===r?'on':'','rev'+r];
  paint('Read the papers',[!s.clock&&!s.rev?J.note('Practice here, not on flight hardware. On a real job you sign only for work you did, and only when your shop has authorized you.','warn'):null,h('p','','This is a <b>traveler</b>. It goes with the box through the shop. It lists every step, and each step has a box for a stamp.'),h('p','','The traveler says: <b>H5-2200, Revision C</b>. The folder holds two drawings. A <b>revision</b> letter goes up when the drawing changes. Which one do you work from?'),J.pick((D.revFirst?['B','C']:['C','B']).map(row)),s.rev?h('p','','Open <b>Papers</b> and read the parts list and the notes. Then sign this step.'):null],{taps:{woDrawing:papers,woTraveler:traveler}})},
 function parts(){
  if(!s.rev){draw('desk');J.fly(V.desk);return paint('Pull the parts',[h('p','','You have no drawing on the bench yet, so there is no parts list. Which parts would you pull?'),J.pick([['Go to step 10',()=>go(0),'go','to0']])])}
  let i=s.line??LINES.findIndex(l=>s.kit[l.k]===undefined);if(i<0)i=LINES.length;
  if(i>=LINES.length){draw('shelf',{line:0});J.fly(V.shelf);return paint('Pull the parts',[h('p','','Your kit is full. Read it once more against the list. You can change any line.'),J.pick(LINES.map((l,j)=>{const p=D.packs[j][s.kit[l.k]];return[`${j+1}. ${l.n}<small>${p.l.join('. ')}</small>`,()=>{s.line=j;say('');again()},'','line'+j]}))])}
  const L=LINES[i],P=D.packs[i],take=j=>()=>{const old=s.kit[L.k];if(old!==undefined&&old!==j&&used(L.k)){say('That part is already in the box. To change it now, you take work apart again. The inspection step will tell you how.','warn');s.line=undefined;return again()}
   s.kit[L.k]=j;s.line=undefined;spend(2);const p=P[j];if(!p.ok)slip('parts',`${L.n}: ${p.why}`);say(`Package ${'ABC'[j]} is in the kit.`);again()};
  draw('shelf',{line:i});J.fly(V.shelf);const taps={};P.forEach((p,j)=>p&&(taps['woPack'+j]=take(j)));
  paint('Pull the parts',[h('p','',`Item ${i+1} of ${LINES.length}: <b>${L.n}</b>`),J.note(`<b>The list says:</b> ${L.must(s.rev)}`),h('p','','Read all of each label. Which package matches every word?'),J.pick(P.map((p,j)=>p&&[`Package ${'ABC'[j]}<small>${p.l.join('. ')}</small>`,take(j),s.kit[L.k]===j?'on':'','pack'+j])),i===3?h('p','','<b>Staking compound</b> is a glue that holds wires still.'):i===0?h('p','','A <b>date code</b> is year and week. 2620 is week 20 of 2026.'):null],{taps})},
 function esd(){
  draw('esd');J.fly(V.esd);const away=(k,t)=>!s.clean.includes(k)&&[`Take away the ${t}`,act(()=>{s.clean.push(k);spend(1)}),'',k];
  const strap=()=>{spend(1);if(D.cord&&s.strap!=='new'){s.strap='fail';say('The tester says FAIL. The cord is broken inside. You could not see that.','bad')}else{s.strap='pass';say('PASS. The strap is on your skin, the cord is whole, and the test goes in the log.','good')}again()};
  const l=[away('cup','foam cup'),away('tape','tape dispenser'),away('sleeve','plastic sleeve'),!s.ground&&['Clip the ground cord to the mat',act(()=>{s.ground=true;spend(1)}),'','ground'],s.strap==='fail'?['Get a new strap',act(()=>{s.strap='new';spend(3);say('A new strap is on. Test it as well.')}),'','newstrap']:s.strap!=='pass'&&['Put on the strap and test it',strap,'','strap'],s.rh<30&&['Turn on the humidifier and wait',act(()=>{s.rh=42;spend(20);say('Twenty minutes later the meter shows 42 percent.','good')}),'','rh']];
  paint('Make the bench static-safe',[h('p','','The circuit card can be hurt by a spark too small to feel. Get rid of what makes a charge. Give every charge a path to ground.'),h('p','',`The meter shows <b>${s.rh} percent</b> humidity. The rule for this class of card is 30 to 70 percent.`),J.pick(l),safe()?J.note('No charge makers near the card. The mat is grounded, your strap is tested, and the air is right.','good'):h('p','','Look over the whole bench. Is there anything left that you would not want near the card?')],{taps:{woCup:!s.clean.includes('cup')&&l[0][1],woTape:!s.clean.includes('tape')&&l[1][1],woSleeve:!s.clean.includes('sleeve')&&l[2][1],woGround:l[3]&&l[3][1],woMat:l[3]&&l[3][1],woStrap:l[4]&&l[4][1],woTester:l[4]&&l[4][1],woHumid:l[5]&&l[5][1]}})},
 function build(){
  draw('box');J.fly(V.box);const miss=k=>s.kit[k]===undefined;
  if(s.lid)return paint('Install card, J1 and bond strap',[h('p','','The lid is on. You cannot reach anything inside.'),J.pick([['Take the lid off again',act(()=>{openLid();say('The lid is off. It has to be closed, torqued and tested again.','warn')}),'','openlid']])]);
  const card=()=>{if(miss('card')){say('There was no card in your kit yet. This is step 20. Pull the parts first.','warn');s.line=undefined;return go(1,true)}s.card=true;spend(4);if(!safe()||eff('card')==='zap'){s.zap=true;if(!safe())slip('static','The card was handled before the bench was static-safe.')}say('The card sits on its four posts. You felt nothing.');again()};
  const l=[!s.card&&['Take the card out of its bag and set it in',card,'','card'],s.card&&!s.cs&&['Drive the four card screws',act(()=>{s.cs=true;s.lost=true;spend(6);say('The card is held at four corners. You changed the driver bit halfway.')}),'','cardscrews'],!s.j1&&['Fit connector J1 in the wall',()=>{if(miss('conn')){say('J1 was not in your kit yet. This is step 20. Pull the parts first.','warn');s.line=undefined;return go(1,true)}else{s.j1=true;spend(8);say('J1 is tight in its hole. Four wires wait for the card.')}again()},'','j1'],!s.bond&&['Bolt the bond strap to its pad',act(()=>{s.bond=true;spend(5);say('The strap is on. A <b>bond</b> is a metal path that keeps the case at the same voltage as the aircraft.')}),'','bond']];
  paint('Install card, J1 and bond strap',[h('p','','The case came from the paint shop. J1 came with its wires fitted by another shift. Put the pieces together.'),J.pick(l),DONE[3]()?J.note('All four pieces are in. The next step joins the wires to the card.','good'):null],{taps:{woPad:l[3]&&l[3][1],woPaint:l[3]&&l[3][1],woCase:l[0]&&l[0][1]}})},
 function solder(){
  if(s.lid)return STEP[3]();
  if(!s.card||!s.j1){draw('box');J.fly(V.box);return paint('Solder E1 to E4',[h('p','','A joint needs a wire and a terminal. The terminals are on the card. The wires come with J1.'),J.pick([['Go to step 40',()=>go(3),'go','to3']])])}
  if(s.kit.solder===undefined){draw('box');J.fly(V.solder);return paint('Solder E1 to E4',[h('p','','There is no solder in your kit.'),J.pick([['Go to step 20',()=>go(1),'go','to1']])])}
  draw('box',{iron:true});J.fly(V.solder);const join=i=>J.run(async()=>{if(s.joints[i])return;H?.toIron(i);await J.wait(rig?.calm?0:s.sec*260);const cold=s.sec<2||s.temp<GOODT||!s.wiped||eff('solder')==='dull',hot=s.sec>4||s.temp>GOODT;s.joints[i]=hot?'burnt':cold?'dull':'good';spend(3);
    if(hot)slip('solder','A joint was scorched. The iron was too hot, or stayed too long.');else if(cold)slip('solder',!s.wiped?'The terminals were not wiped, so solder did not flow.':eff('solder')==='dull'?'The wrong solder left dull joints.':'A joint got too little heat.');say(hot?'The board turned brown around the terminal.':cold?'The solder sits in a dull lump. What does it need to flow?':'The solder flowed around the wire and set smooth and bright.',hot||cold?'bad':'good')}).then(again);
  const bad=trouble().filter(t=>t.id==='dull'||t.id==='burnt');
  if(H)carry(H.iron,Object.fromEntries([0,1,2,3].filter(i=>!s.joints[i]).map(i=>['e'+i,[1.42,2.66,.55+[-1.05,-.35,.35,1.05][i]]])),'Drag the iron',k=>join(+k[1]));if(H&&!s.joints.every(Boolean)){H.iron.position.set(2.5,2.6,1.3);if(hand[0]){H.group.updateMatrixWorld()}}
  paint('Solder E1 to E4',[h('p','','Red goes to E1, black to E2, white to E3, blue to E4. Set the iron and the time from the drawing notes.'),!s.wiped?J.pick([['Wipe the four terminals with alcohol',act(()=>{s.wiped=true;spend(2);say('Clean metal. Solder it now, before it gets dirty again.')}),'','wipe']]):null,
   J.range('Iron',{min:0,max:2,step:1,value:TEMP.indexOf(s.temp),show:v=>TEMP[v]+' °F'},v=>{s.temp=TEMP[v];save()}),J.range('Time on the joint',{min:1,max:8,step:1,value:s.sec,show:v=>v+(v===1?' second':' seconds')},v=>{s.sec=v;save()}),
   J.pick([0,1,2,3].map(i=>!s.joints[i]&&[`Solder E${i+1}, the ${Rig?.WorkOrder?.COLOR[i]||['red','black','white','blue'][i]} wire`,()=>join(i),'','e'+(i+1)])),
   bad.length?J.pick([[`Take the bad joints off and do them again<small>It goes in the rework record</small>`,()=>{for(const t of bad)redo(t);say('The terminals are bare again. Change what caused it first.','warn');again()},'','rejoin'],eff('solder')==='dull'&&['Swap the solder for a fresh roll',act(()=>{swap('solder');spend(4);say('Flux cored, and in date.','good')}),'','newsolder']]):null,
   DONE[4]()&&!bad.length?J.note('Four joints. Good ones are smooth, and you can still see the shape of the wire.','good'):null],{taps:Object.fromEntries([0,1,2,3].map(i=>['woE'+(i+1),()=>join(i)]))})},
 function inspect(){
  if(s.ncr>0&&s.ncr<5)return ncr();
  if(s.lid){draw('box');J.fly(V.lid);return paint('Inspect before the lid',[h('p','','The lid is on. What can an inspector see now?'),J.pick([['Take the lid off again',act(()=>{slip('inspect','The lid was closed before the inside was inspected.');openLid();say('The lid is off. Closing, torque and test come again later.','warn')}),'','openlid']])])}
  if(!s.card||!s.j1||!s.bond||!s.joints.every(Boolean)){draw('box');J.fly(V.box);return paint('Inspect before the lid',[h('p','','The box is not finished inside. An inspection now would not cover what comes after it.'),J.pick([!DONE[3]()&&['Go to step 40',()=>go(3),'go','to3'],!DONE[4]()&&['Go to step 50',()=>go(4),'go','to4']])])}
  const i=s.spot??SPOTS.findIndex(([k])=>!s.marks[k]);draw('box');
  if(i<0||i>=SPOTS.length){J.fly(V.box);return paint('Inspect before the lid',[h('p','','You marked every place OK. Sign only if you would say so again. You can look twice.'),J.pick(SPOTS.map(([k,n],j)=>[n,()=>{s.spot=j;say('');again()},'done','spot'+j]))])}
  const [k,n,v,q]=SPOTS[i],bad=trouble().find(t=>t.at===k);J.fly(V[v]);
  const ok=()=>{s.marks[k]='ok';s.spot=undefined;spend(2);if(bad)slip('inspect',`${n}: marked OK, but it was not. ${bad.say}`);say('Marked OK.');again()};
  const no=()=>{spend(2);if(!bad){slip('inspect',`${n}: good work was marked as bad.`);say('Look once more. This place meets the drawing. A good inspector can also say why something is right.','warn');return again()}
   if(!bad.own){s.ncr=1;s.spot=undefined;say('You found it. Somebody else’s work left the box this way. Now it needs a defect report.','good');return again()}
   s.found=bad.id;say(`${bad.say} This is work from your own bench.`,'bad');again()};
  const mine=bad&&s.found===bad.id;
  paint('Inspect before the lid',[h('p','',`Place ${i+1} of ${SPOTS.length}: <b>${n}</b>`),h('p','',q),mine?J.pick([[bad.id==='lost'?'Take the bit out. Count the tools again':'Put it right and write it down<small>It goes in the rework record</small>',()=>{const id=bad.id;if(id==='lost')say('Eight tools in the tray. Nothing is left in the box.','good');else say('It is written in the rework record. Do that work again now.','warn');redo(bad);s.found='';if(id==='dull'||id==='burnt'){if(eff('solder')==='dull'){swap('solder');spend(4)}return go(4)}if(['volt','mate'].includes(id))return go(3);again()},'go','redo']]):J.pick([['It meets the drawing. OK',ok,'','ok'],['Something is wrong here',no,'','no']])],{first:null})},
 function close(){
  if(!s.card||!s.j1){draw('box');J.fly(V.box);return paint('Stake, close and torque',[h('p','','There is nothing in the box to close over.'),J.pick([['Go to step 40',()=>go(3),'go','to3']])])}
  if(!s.lid){draw('box');J.fly(V.box);const need=k=>s.kit[k]===undefined&&(say('That part was not in your kit yet. This is step 20. Pull the parts first.','warn'),s.line=undefined,go(1,true),true);
   return paint('Stake, close and torque',[h('p','','Three things, then the box is closed. After that nobody sees the inside again.'),!DONE[5]()?h('p','','Has the inside been inspected?'):null,J.pick([!s.stake&&['Stake the wires',()=>{if(!need('stake')){s.stake=true;spend(6);say('Two drops hold the wires to the card. They cannot shake now.');again()}},'','stake'],!s.gasket&&['Lay the gasket in its groove',()=>{if(!need('gasket')){s.gasket=true;spend(2);say('The gasket keeps water out.');again()}},'','gasket'],['Put the lid on',()=>{if(!need('screw')){s.lid=true;s.ring=[];spend(3);s.tests={};say(s.gasket?'The lid is on. Eight screws are started by hand.':'The lid is on. Eight screws are started by hand. Metal meets metal.');again()}},'','lid']])])}
  if(s.drv<0){draw('box',{screws:[]});J.fly(V.lid);const cal=j=>j===D.late?'CAL DUE 02 MAR 2027':'CAL DUE 20 SEP 2027';return paint('Stake, close and torque',[h('p','',`A torque driver has to be checked on a schedule. That is <b>calibration</b>. The sticker says when the next check is due. Today is ${TODAY}.`),J.pick([0,1].map(j=>[`Torque driver TD-0${j?7:4}<small>${cal(j)}</small>`,act(()=>{s.drv=j;spend(1);if(j===D.late)slip('tools','The torque driver was past its calibration date.')}),'','drv'+j]))])}
  if(s.ring.length<8){draw('box',{driver:true});J.fly(V.lid);H?.torque.set({v:s.set+' in-lb'});
   const turn=n=>J.run(async()=>{if(s.ring.includes(n))return;const p=s.ring.at(-1),gap=p?Math.min((n-p+8)%8,(p-n+8)%8):4;H?.toScrew(n);if(H&&!J.rush)await J.go(420,t=>{H.driver.rotation.y=-t*2.4;rig.shade()});if(gap===1){s.near=(s.near||0)+1}if(!s.ring.length){s.torqued=s.set;s.near=0}else if(s.set!==s.torqued)s.torqued=Math.min(s.set,s.torqued);s.ring.push(n);spend(1);
     if(s.ring.length===8){s.badOrder=s.near>2;if(s.badOrder)slip('torque','The lid screws were tightened neighbor by neighbor.');if(s.torqued!==REV.C.torque)slip('torque',`The driver was set to ${s.torqued} in-lb, not ${REV.C.torque}.`);say('Eight clicks. Now the stripes.')}else say(`Click. Screw ${n} is at ${s.set} inch-pounds.`)}).then(again);
   if(H){carry(H.driver,Object.fromEntries(Rig.WorkOrder.LID.map(([x,z],i)=>['n'+(i+1),[x,3.74,z+.55]]).filter(([k])=>!s.ring.includes(+k[1]))),'Drag the driver',k=>turn(+k[1]));if(!s.ring.length)H.toScrew(1),H.driver.position.set(4.7,1.9,1.9)}
   return paint('Stake, close and torque',[h('p','','<b>Torque</b> is turning force. Set the driver from the drawing notes. Pull smoothly until it clicks.'),J.range('Driver setting',{min:5,max:20,step:1,value:s.set,show:v=>v+' in-lb'},v=>{s.set=v;H?.torque.set({v:v+' in-lb'});save()}),h('p','',s.ring.length?`Tight so far: ${s.ring.join(', ')}. Which one next?`:'The screws are numbered in a ring, 1 to 8. Which order pulls the lid down evenly?'),(()=>{const p=J.pick([1,2,3,4,5,6,7,8].map(n=>!s.ring.includes(n)&&[`Screw ${n}`,()=>turn(n),'','n'+n]));p.classList.add('two');return p})()],{still:true,taps:Object.fromEntries([1,2,3,4,5,6,7,8].map(n=>['woLid'+n,()=>turn(n)]))})}
  draw('box');J.fly(s.badOrder||eff('screw')==='bottom'?V.edge:V.lid);const l=trouble().filter(t=>['gap','bottom'].includes(t.id));
  paint('Stake, close and torque',[h('p','',s.stripes?'A <b>torque stripe</b> crosses each screw and the lid. If a screw turns later, the line breaks.':'Put a line of paint across each screw and the lid.'),!s.stripes?J.pick([['Paint the torque stripes',act(()=>{s.stripes=true;spend(3)}),'','stripes']]):null,l.length?J.pick([['Loosen all eight and start again',()=>{for(const t of l)redo(t);say('The lid is off. Put it on again and tighten across, not around.','warn');again()},'','reclose']]):null],{taps:{}})},
 function test(){
  if(s.ncr>0&&s.ncr<5)return ncr();
  if(!s.card||!s.j1){draw('box');J.fly(V.box);return paint('Test',[h('p','','There is nothing to plug into yet.'),J.pick([['Go to step 40',()=>go(3),'go','to3']])])}
  draw('box',{test:true});const t=trouble(),fail=k=>t.find(x=>x.test===k);
  if(fail('plug')){J.fly(V.j1);const p=fail('plug');slip('test','The test cable did not fit J1.');return paint('Test',[J.note('The test cable will not go on. Look at J1 and at its label in your kit. Pins or sockets?','bad'),J.pick([['Take J1 out and fit the right one',()=>{redo(p);say('The right J1 is on your bench. Fit it and solder its wires.','warn');go(3,true)},'','redo']])])}
  const has=k=>s.tests[k],failed=['bond','ins','func'].find(k=>s.tests[k]&&!s.tests[k].ok);J.fly(Object.keys(s.tests).length?V.screen:V.test);
  const run=k=>()=>{spend(5);const bad=fail(k);let r;
   if(k==='bond')r=!s.bond?{ok:false,v:'open'}:bad?{ok:false,v:'46 mΩ'}:{ok:true,v:'0.8 mΩ'};
   if(k==='ins')r=bad?{ok:false,v:'0.4 MΩ'}:{ok:true,v:'over 500 MΩ'};
   if(k==='func'){if(!s.tests.ins?.ok||!s.tests.bond?.ok)slip('test','Power went on before bond and insulation had passed.');if(fail('ins')){spend(15);s.tests.func={ok:false,v:'fuse open'};say('A pop. The fuse is gone. The bare blue wire touched the case and shorted the supply. The insulation test would have found it with no harm.','bad');return again()}
    r=bad?{ok:false,v:{volt:'3.3 V out',zap:'118 mA',dull:'cuts out',burnt:'cuts out',lost:'cuts out',loose:'cuts out',planted:D.defect==='pin'?'no answer':'4.2 V'}[bad.id]||'fail'}:{ok:true,v:'5.0 V, 62 mA'}}
   s.tests[k]=r;say(r.ok?'It passes.':'It fails. Do not test on. Find out why.',r.ok?'good':'bad');again()};
  const why=failed&&(failed==='bond'&&!s.bond?{id:'nobond'}:fail(failed));
  const next=why&&(()=>{spend(why.own?15:20);if(why.id==='nobond'){openLid();s.tests={};say('There is no bond strap on the case. Fit it.','warn');return go(3,true)}
    openLid();if(!why.own){s.ncr=1;say(`You traced it: ${DEFECTS[D.defect].spot}. Now it needs a defect report.`,'good');return again()}
    say(`You traced it. ${why.say} It goes in the rework record.`,'warn');const id=why.id;redo(why);if(id==='dull'||id==='burnt'){if(eff('solder')==='dull')swap('solder');return go(4,true)}if(id==='zap'&&!safe()){unsign([2]);say('Static hurt this card. A new one is in the kit. Make the bench static-safe first, or the next card goes the same way.','warn');return go(2,true)}if(id==='volt'||id==='zap')return go(3,true);return go(id==='lost'||id==='loose'?6:5,true)});
  paint('Test',[h('p','','Three tests. A <b>bond</b> test checks the metal path to the case. An <b>insulation</b> test checks that no wire touches the case. Then <b>power</b> goes on.'),!lidOn()?J.note('The lid is not closed. If you test now, you will have to test again later.','warn'):null,!failed?J.pick([!has('func')&&['Turn on power, 28 volts',run('func'),'','func'],!has('bond')&&['Measure the bond',run('bond'),'','bond'],!has('ins')&&['Test the insulation',run('ins'),'','ins']]):J.pick([['Open the box and trace it',next,'go','trace']]),DONE[7]()?J.note('Bond, insulation and function pass. The readings are on the traveler.','good'):null],{taps:{}})},
 function closeOut(){
  if(s.ncr>0&&s.ncr<5)return ncr();
  draw('desk');J.fly(V.desk);const l=[];
  if(s.rev!=='C')l.push(['The traveler calls for Revision C. You worked from '+(s.rev?'Revision '+s.rev:'no drawing')+'.','Go to step 10',()=>go(0),'to0']);
  OPS.slice(0,8).forEach(([n,t],i)=>{if(!DONE[i]())l.push([`Step ${n} is not finished${s.sign[i]?', but it is signed':''}.`,`Go to step ${n}`,()=>{if(s.sign[i]){slip('sign',`Step ${n} was signed before its work was done.`);say('The false entry got one line through it, with a date and initials. It stays readable. Now do the work.','warn');delete s.sign[i]}go(i,!!msg)},'to'+i])});
  OPS.slice(0,8).forEach(([n],i)=>{if(DONE[i]()&&!s.sign[i])l.push([`Step ${n} has no signature.`,`Go to step ${n}`,()=>go(i),'to'+i]);else if(DONE[i]()&&s.sign[i]==='early')l.push([`Step ${n} was signed before the work was done.`,'Line out the old entry and sign again',()=>{spend(2);s.sign[i]='yes';say('One line through the old entry, still readable, with date and initials. Then a true one.','good');again()},'resign'+i])});
  for(const t of trouble())l.push([t.say,t.own&&t.fix?'Open the box and put it right':t.id==='stripes'?'Go to step 70':'Look at it again',()=>{if(!t.own){openLid();s.marks={};slip('inspect','The planted defect reached the last step.');s.ncr=1;say('Good that it stopped here. Write the defect report.','warn');return again()}if(t.id==='stripes')return go(6);const mine=trouble().filter(x=>x.own&&x.fix);for(const x of mine){slip({cal:'tools',gap:'torque',torque:'torque',bottom:'parts',leak:'parts',soft:'parts'}[x.id]||'inspect',x.say);redo(x)}say(`The box is open again. ${mine.length>1?'You put all of it right in one go. It is':'That work is'} in the rework record. Close the box, sign it and test it again.`,'warn');const ids=mine.map(x=>x.id);if(ids.includes('zap')&&!safe()){unsign([2]);return go(2,true)}go(ids.some(x=>['volt','zap','mate','loose'].includes(x))?3:ids.some(x=>x==='dull'||x==='burnt')?4:6,true)},'fix-'+t.id]);
  for(const L of LINES)if(eff(L.k)==='audit')l.push([`${L.n}: ${kitBad(L.k).why}`,'Change the part for a good one',()=>{const inside=used(L.k);say(inside?'You took the box apart, changed the part and wrote it down. The work after it has to be done again.':'Changed.','warn');swap(L.k);s.redo.push(`${L.n} changed.`);if(inside){openLid();if(L.k==='card'){s.card=s.cs=false;s.joints=['','','',''];s.lost=false;unsign([3,4,5]);s.marks={}}if(L.k==='conn'){s.j1=false;s.joints=['','','',''];unsign([3,4,5]);s.marks={}}spend(30)}again()},'kit-'+L.k]);
  if(!l.length&&s.ncr<5)l.push(['The final check asks for the defect report of this box, and there is none.','Look at the box again',()=>{openLid();s.marks={};go(5)},'to5']);
  s.audit=l.length>0;draw('desk');
  paint('Close the traveler',l.length?[h('p','',`Quality reads the traveler before it closes. ${l.length===1?'One thing is':l.length+' things are'} open.`),...l.slice(0,4).flatMap(([t,b,f,m])=>[J.note(t,'bad'),J.pick([[b,f,'',m]])]),l.length>4?h('p','',`And ${l.length-4} more after these.`):null]:[J.note('Every step is done and signed. The defect report is closed. The tests are newer than the last work on the box.','good'),h('p','','Your last stamp says that this record is true. In a real shop only an authorized person may give it.'),J.pick([['Sign and close the traveler',finish,'go','finish']])])}];
const used=k=>({card:s.card,conn:s.j1,gasket:s.gasket,stake:s.stake,solder:s.joints.some(Boolean),screw:s.lid})[k];

/* ---------- the defect report ---------- */
const VAGUE={spot:['Somewhere inside the box','The box'],what:['It looks bad.','The last shift did poor work.'],should:['It should be better.','As good as the other boxes.'],proof:['I am sure of it.','None needed.']};
function ncr(){
 const d=DEFECTS[D.defect],F=[['spot','Where is it?'],['what','What do you see?'],['should','What does the drawing ask for?'],['proof','What is the proof?']],title='Defect report NCR 5-031';
 if(s.ncr===1){draw('box');J.fly(V[SPOTS.find(x=>x[0]===d.at)[2]]);const r=rng(s.seed+5),others=Object.values(DEFECTS).filter(x=>x!==d);
  const fields=F.map(([k,q])=>{const all=s.opts?.[k]||mix([d[k],...mix(others,r).slice(0,1).map(x=>x[k]),...VAGUE[k]],r);(s.opts=s.opts||{})[k]=all;const l=h('label','job-field'+(s.wrong?.includes(k)?' bad':'')),e=h('select');e.dataset.do='ncr-'+k;e.append(new Option('Choose',''),...all.map(t=>new Option(t,t)));e.value=s.form[k]||'';e.onchange=()=>{s.form[k]=e.value;save()};l.append(h('span','',q),e);return l});
  const send=()=>{s.wrong=F.map(x=>x[0]).filter(k=>s.form[k]!==d[k]);spend(4);if(s.wrong.length){slip('ncr','The first defect report was not clear enough to act on.');say(`${s.wrong.length===1?'One line does':s.wrong.length+' lines do'} not say what a stranger needs. Could someone find it, see it and measure it with only this page?`,'bad')}else{s.ncr=2;say('Where, what, the requirement and the proof. Anyone can act on that.','good')}again()};
  return paint(title,[h('p','','A <b>nonconformance</b> is anything that does not meet its requirement. Report facts. Leave out blame and guesses.'),h('p','',`You take a photo. Your meter shows ${d.meter}.`),...fields,J.pick([['Send the report',send,'go','send']])],{foot:[btn('Papers',papers)]})}
 if(s.ncr===2){draw('box');J.fly(V.tag);const who=[['I do. I know how to fix it','me'],['The review board does','board'],['The next shift does','shift']];
  return paint(title,[h('p','','The hold tag hangs on the box, and it stands apart from good work, so nobody uses it by mistake.'),h('p','','Now somebody has to decide what happens to the box. That is the <b>disposition</b>. Who decides?'),J.pick(who.map(([t,k])=>[t,()=>{if(k==='board'){s.ncr=4;s.fix=[];spend(45);say(`The review board answered: <b>${d.disp}</b>`,'good')}else{slip('ncr','The disposition is not yours to give.');say(k==='me'?'You may well be right about the fix. Still, who has to agree before a rejected part is worked on?':'The next shift knows less about it than you do. Who has the authority?','warn')}again()},'',k]))],{foot:[btn('Papers',papers)]})}
 draw('box');J.fly(V[SPOTS.find(x=>x[0]===d.at)[2]]);const r=rng(s.seed+9),order=mix([0,1,2,3],r);
 return paint(title,[J.note(`<b>Disposition:</b> ${d.disp} Inspect it again. Then repeat all three tests.`),h('p','','Do the rework in the right order. What comes first?'),s.fix.length?h('ol','',s.fix.map(i=>`<li>${d.steps[i]}</li>`).join('')):null,J.pick(order.filter(i=>!s.fix.includes(i)).map(i=>[d.steps[i],()=>{if(i===s.fix.length){s.fix.push(i);spend(6);say('');if(s.fix.length===4){s.fixed=true;s.ncr=5;s.tests={};s.marks={};s.spot=undefined;unsign([5,7]);if(D.defect==='nick')s.joints[3]='good';say('The rework is done and written down. The rework touched the box, so inspect all of it again and test all of it again.','good');s.op=5}}else{slip('ncr','The rework steps were out of order.');say('Can you do that yet? What has to happen before it?','warn')}again()},'','fix'+i]))],{foot:[btn('Papers',papers)]})}

/* ---------- the end ---------- */
const scoreOf=()=>{const n=Object.keys(AREAS).length;let p=0;for(const a in AREAS){const k=s.slips.filter(x=>x[0]===a).length;p+=k?k>1?0:.5:1}return Math.round(100*p/n)};
function finish(){
 s.done=true;s.sign[8]='yes';spend(2);const score=scoreOf();for(const a in AREAS){const n=s.slips.filter(x=>x[0]===a).length;rec?.answer({id:'work-order/'+a,skill:'job-'+a,ok:!n,tries:1+n})}rec?.end({score,place:{seed:s.seed,clock:s.clock}});say('');save();report()}
function report(){
 drop();host.classList.add('over');draw('box',{lid:true,screws:[1,2,3,4,5,6,7,8],stripes:true,test:false});J.fly({...V.lid,dist:12.4});const score=scoreOf(),miss=Object.keys(AREAS).filter(a=>s.slips.some(x=>x[0]===a)),weak=[...new Set(miss.map(a=>AREAS[a][1]))],box=h('div');
 J.card({where:`<span>S/N ${D.sn}. Run ${s.seed}</span><span>${s.clock} min</span>`,title:'The box is done',body:[h('p','job-score',`<b>${score}</b> <span>of 100. ${s.clock} shop minutes.</span>`),h('p','',miss.length?'The box that left your bench is good. These are the places where it cost you:':'Nothing had to be done twice because of you. The only defect was the one that was planted, and you found it, reported it and proved the fix.'),
  h('table','',Object.entries(AREAS).map(([a,[n]])=>`<tr><td>${n}</td><td class="${miss.includes(a)?'no':'yes'}">${miss.includes(a)?'Look again':'Good'}</td></tr>`).join('')),s.slips.length?h('ul','',s.slips.map(x=>`<li>${x[1]}</li>`).join('')):null,
  h('h3','','The planted defect'),h('p','',`${DEFECTS[D.defect].spot}. ${DEFECTS[D.defect].what}`),h('h3','','Take this lesson next'),h('p','',weak.length?weak.map(l=>`<a href="lessons/${l}.html">${NAMES[l]}</a>`).join(', ')+'.':'Take a new box. It has another defect and other parts.'),
  box,h('p','by','This is practice. It is not a certificate. Never sign for real work without authorization.<br>Designed by Jarret A. Orcutt, instructional designer')],foot:[btn('Build another box',()=>start(null),'go'),btn('Print this report',()=>print())]});J.taps({});
 R?.after?.(box,{kind:'job',ref:'work-order'})}

/* ---------- for the test ---------- */
window.JOB={get s(){return s},get D(){return D},get busy(){return J.busy},rig,start,go,score:scoreOf,trouble:()=>trouble().map(t=>t.id),troubleAt:at=>trouble().some(t=>t.at===at),answers:()=>({rev:'C',packs:Object.fromEntries(LINES.map((l,i)=>[l.k,D.packs[i].findIndex(p=>p?.ok)])),good:1-D.late,defect:D.defect,form:Object.fromEntries(['spot','what','should','proof'].map(k=>[k,DEFECTS[D.defect][k]])),steps:[0,1,2,3],torque:REV.C.torque,ring:[1,5,3,7,2,6,4,8]})};
const old=J.kept(),q=+new URLSearchParams(location.search).get('run');start(null,old&&old.v===1&&(!q||q===old.seed)?old:null);
})();
