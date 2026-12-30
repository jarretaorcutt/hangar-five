/* A collaborative robot beside a workbench, for the lesson "Work next to a robot".
   Rig.Gear.cobot() gives back {group, scene(name,how)} and the moves. Load kit.js first.

   Everything inside F is in millimeters: x to the right along the bench, y up from the bench top, z toward the viewer. U is the size of one millimeter on the stage.
     ik(p,o)     a place for the tool point gives the joint angles. o.pitch tilts the tool outward from straight down, o.yaw turns it around the vertical
     FACTS.far   the safe distance for a robot speed. The formula and the test values were read in NIST IR 7851, sections 5 and 9
     H.hit(v)    the gauge reading of a bump. It is a simple training model: the force grows in step with the speed
   The person is a stand-in without a face. The tablet, the gauge screen and the board are drawn larger than life. The robot and its limits belong to this training cell.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth}=Rig.Kit;
const U=1/200,FLOOR=-900,TOP=FLOOR*-U+.1;
/** Safe distance in meters. v: robot speed in mm/s. Person 2.0 m/s, reaction 0.41 s, braking 5.0 m/s2, reach and uncertainty 0.90 m. */
const far=v=>{const k=v/1000;return 2*(.41+k/5)+k*.41+k*k/10+.9};
const FACTS={payload:8,limit:100,perSpeed:.36,far,person:2.4,plane:[720,820],tilt:15,slow:250,fast:750};
FACTS.ways=['cbWayStop','cbWayGuide','cbWayDist','cbWayForce'];Rig.Cobot=FACTS;
const D1=170,L1=420,L2=390,D4=110,D5=95,D6=85,O1=135,O2=15,Z0=O2+D4;
const at=(x,y,z)=>V(x*U,TOP+y*U,z*U);
/** Joint angles for a tool point. */
function ik(p,o={},tl=150){
 const pitch=(o.pitch||0)*RAD,rho=Math.hypot(p.x,p.z),r=Math.sqrt(Math.max(1,rho*rho-Z0*Z0)),a=Math.atan2(-p.z,p.x)+Math.atan2(Z0,r),l=D6+tl;
 const wx=r-Math.sin(pitch)*l-Math.cos(pitch)*D5,wy=p.y+Math.cos(pitch)*l-Math.sin(pitch)*D5-D1,D=clamp(Math.hypot(wx,wy),60,L1+L2-.5);
 const g=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),t1=Math.atan2(wy,wx)+g,ex=L1*Math.cos(t1),ey=L1*Math.sin(t1),t2=Math.atan2(wy-ey,wx-ex);
 return[a,t1,t2-t1,pitch-t2,(o.yaw||0)*RAD-a]}
FACTS.ik=ik;FACTS.at=at;

const WHITE=['paint',{color:'#e9eaea',rough:.34}],CAP=['plastic',{color:'#3d4a53',rough:.4}],TEAL=['paint',{color:'#157a80'}],DARK=['plastic',{color:'#262d32',rough:.5}],IRON=['powder',{color:'#3b464d'}],STEEL=['steel',{color:'#c3cace',rough:.28}],ALU=['aluminum',{color:'#d2d7da'}],YEL=['powder',{color:'#e9b91d'}],BLACK=['rubber',{color:'#1b1f22'}],RED=['gloss',{color:'#cf2020'}],ORANGE=['rubber',{color:'#e2711d',rough:.6}];
const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
const round=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
/** A limb: from its joint down to its end, both round. */
const limb=(q,m,r0,r1,l,seg=22)=>q.lathe(m,[[0,r0],[r0,r0,r0*.97],[r1,-l-r1,r1*.97],[0,-l-r1]],0,0,0,{seg,steps:5});

/* ---------- the cards of the board. Little pictures, drawn, not photographed ---------- */
const INK='#1d2b34',man=(g,x,y,s,c='#2f6fa8')=>{g.fillStyle=c;g.beginPath();g.arc(x,y-86*s,17*s,0,7);g.fill();round(g,x-19*s,y-64*s,38*s,62*s,14*s,c);round(g,x-17*s,y-12*s,14*s,62*s,6*s,c);round(g,x+3*s,y-12*s,14*s,62*s,6*s,c)};
const bot=(g,x,y,s,c='#5b6870',tip=[92,-14])=>{g.strokeStyle=c;g.lineWidth=17*s;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-34*s);g.lineTo(x+34*s,y-98*s);g.lineTo(x+tip[0]*s,y-70*s);g.lineTo(x+tip[0]*s,y+tip[1]*s);g.stroke();round(g,x-26*s,y-4*s,52*s,14*s,3*s,c)};
const line=(g,p,c,w=8)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const arrow=(g,x0,y0,x1,y1,c,w=9)=>{line(g,[[x0,y0],[x1,y1]],c,w);const a=Math.atan2(y1-y0,x1-x0);for(const s of [-1,1])line(g,[[x1,y1],[x1-24*Math.cos(a+s*.6),y1-24*Math.sin(a+s*.6)]],c,w)};
const CARDS={
 cbWayStop:[['STAND STILL','Monitored stop'],g=>{bot(g,70,250,1.1);man(g,262,210,1);round(g,196,86,34,34,6,'#c8281e')}],
 cbWayGuide:[['LEAD BY HAND','Hand guiding'],g=>{bot(g,60,250,1.1);man(g,280,210,1);line(g,[[262,166],[172,182]],'#2f6fa8',13);g.strokeStyle='#157a80';g.lineWidth=7;g.beginPath();g.arc(166,190,26,0,7);g.stroke()}],
 cbWayDist:[['KEEP DISTANCE','Speed and separation'],g=>{bot(g,52,250,.95);man(g,300,210,.95);arrow(g,205,232,160,232,'#157a80');arrow(g,205,232,256,232,'#157a80')}],
 cbWayForce:[['TOUCH SOFTLY','Power and force limits'],g=>{bot(g,70,250,1.1,'#5b6870',[104,-50]);man(g,246,210,1);g.strokeStyle='#e2711d';g.lineWidth=6;for(const r of [22,34]){g.beginPath();g.arc(196,196,r,-.9,.9);g.stroke()}}],
 cbRiskWho:[['WHO?','List the people and tasks'],g=>{man(g,110,210,1);man(g,180,210,1,'#157a80');man(g,250,210,1,'#8a6a1d')}],
 cbRiskHit:[['WHAT CAN HURT?','Hit, pinch or cut'],g=>{bot(g,90,250,1.15);line(g,[[150,264],[290,264]],INK,10);g.fillStyle='#c8281e';g.font='900 90px Inter,Arial';g.fillText('!',256,190)}],
 cbRiskBad:[['HOW BIG?','How bad? How often? Way out?'],g=>{[['#2f9a4e',50],['#e0a516',100],['#c8281e',155]].forEach(([c,h],i)=>round(g,74+i*76,262-h,58,h,6,c))}],
 cbRiskCut:[['MAKE IT SAFER','Change the job first'],g=>{arrow(g,180,96,180,236,'#2f9a4e',18);round(g,86,250,188,14,4,INK)}],
 cbRiskAgain:[['CHECK AGAIN','Test it and write it down'],g=>{line(g,[[104,182],[158,236],[262,112]],'#2f9a4e',22)}],
 cbJobScrew:[['DRIVE SCREWS','Rounded tool, 1.5 kg'],g=>{bot(g,80,250,1.15);line(g,[[186,238],[186,262]],INK,8);line(g,[[130,268],[280,268]],INK,8)}],
 cbJobTend:[['LOAD A MACHINE','Rounded part, 2 kg'],g=>{bot(g,60,250,1.05);round(g,190,110,120,152,12,'#8d999f');round(g,206,130,60,70,6,'#dfe6e8');g.fillStyle='#2f9a4e';g.beginPath();g.arc(288,146,9,0,7);g.fill()}],
 cbJobStack:[['STACK BOXES','Cartons, 4 kg, slow'],g=>{bot(g,56,250,1.05);for(const [x,y] of [[200,216],[252,216],[226,170]])round(g,x,y,48,42,3,'#b98a52')}],
 cbJobPlate:[['MOVE CUT PLATES','Sharp, 12 kg, fast, no fence'],g=>{bot(g,60,250,1.05);g.fillStyle='#8d999f';g.beginPath();g.moveTo(120,240);g.lineTo(200,226);g.lineTo(226,268);g.lineTo(140,262);g.fill();for(const y of [120,144,168])line(g,[[238,y],[306,y]],'#c8281e',7)}]
};
const NOTE={};// numbers that a tap leaves on a card
const card=n=>live(360,460,(g,w,h,s)=>{const [[a,b],pic]=CARDS[n];g.fillStyle='#f6f4ec';g.fillRect(0,0,w,h);g.fillStyle='#157a80';g.fillRect(0,0,w,16);pic(g);const px=Math.min(42,42*320/Math.max(1,(g.font='800 42px Inter,Arial,sans-serif',g.measureText(a).width)));text(g,a,w/2,326,px,INK,{a:'center',w:800});const W=b.split(' '),L=[''];g.font='600 32px Inter,Arial,sans-serif';for(const x of W){const t=(L.at(-1)+' '+x).trim();if(g.measureText(t).width>330)L.push(x);else L[L.length-1]=t}L.forEach((t,i)=>text(g,t,w/2,380+i*38-(L.length>2?8:0),32,'#40525c',{a:'center',w:600}));if(s.no){g.fillStyle='#157a80';g.beginPath();g.arc(w-44,60,36,0,7);g.fill();text(g,String(s.no),w-44,63,48,'#fff',{a:'center',w:900})}});

G.cobot=()=>{
 const H={v:0,force:0,dist:0,q:[0,0,0,0,0],p:V(500,250,0),o:{},tl:150},S={},C={};
 const lit=(c,e=.8)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.35}),glass=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});
 const ringM=lit('#29c763',1.3),stopM=glass('#e0352b',.62),slowM=glass('#f7b500',.62),coneM=glass('#2f9fe0',.2);
 H.group=Rig.gear((k,part)=>{
  const hold=q=>{q.group.userData.keep=true;return q},F=hold(k.at(0,TOP,0));F.group.scale.setScalar(U);H.F=F.group;
  const thing=(n,f,home=F)=>{const q=hold(home.part(n));f(q);S[n]=q.group;return q};
  /* ---------- floor, stand and bench ---------- */
  const fl=F.part('cbFloor');fl.box(['concrete',{}],5400,20,3700,1500,FLOOR-10,0,{r:3});
  const st=F.part('cbStand');st.box(IRON,640,24,640,0,FLOOR+12,0,{r:6});for(const x of [-270,270])for(const z of [-270,270])st.cyl(STEEL,16,14,x,FLOOR+31,z,{seg:6,bevel:3});st.box(IRON,190,830,190,0,FLOOR+440,0,{r:14});for(let i=0;i<4;i++){const a=i*PI/2;st.box(IRON,16,190,130,Math.cos(a)*150,FLOOR+115,Math.sin(a)*150,{r:4,rot:[0,a+PI/2,0]})}st.box(STEEL,300,26,300,0,-14,0,{r:6});
  const ct=F.part('cbControl');ct.box(['powder',{color:'#a9b2b5'}],270,430,300,-270,FLOOR+420,20,{r:10});ct.box(DARK,190,16,4,-270,FLOOR+560,171,{r:1});ct.box(DARK,190,16,4,-270,FLOOR+530,171,{r:1});ct.print(print(420,150,(g,w,h)=>{text(g,'COBOT CONTROL',w/2,48,40,INK,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,108,30,INK,{a:'center'})}),220,78,-270,FLOOR+420,171.5);ct.box(IRON,120,24,200,-160,FLOOR+420,20,{r:4});ct.wire(BLACK,[V(-270,FLOOR+640,20),V(-240,FLOOR+760,30),V(-160,-60,20),V(-90,-20,0)],12,{seg:8});
  const b=F.part('cbBench');b.box(['wood',{axis:'x'}],900,40,700,680,-20,0,{r:5});b.box(['rubber',{color:'#27323a'}],860,4,660,680,1,0,{r:2});for(const x of [270,1090])for(const z of [-310,310]){b.box(IRON,50,840,50,x,FLOOR+440,z,{r:6});b.cyl(STEEL,26,18,x,FLOOR+9,z,{seg:20,bevel:3})}for(const z of [-310,310]){b.box(IRON,780,46,30,680,-66,z,{r:4});b.box(IRON,780,30,30,680,FLOOR+190,z,{r:4})}for(const x of [270,1090])b.box(IRON,30,46,570,x,-66,0,{r:4});
  /* ---------- the arm ---------- */
  const R=F.part('cbArm');R.lathe(WHITE,[[0,84],[74,84,8],[80,30,12],[96,14,4],[96,0,2],[0,0]],0,0,0,{seg:56});for(let i=0;i<4;i++){const a=i*PI/2+PI/4;R.cyl(STEEL,7,8,Math.cos(a)*88,17,Math.sin(a)*88,{seg:6,bevel:1})}R.box(DARK,40,30,34,-84,40,0,{r:5});
  const cap=(q,r,z,s)=>{q.lathe(CAP,[[0,16],[r*.62,15,7],[r*.97,3,3],[r*.97,0],[0,0]],0,0,z,{seg:48,rot:[s>0?PI/2:-PI/2,0,0]})};
  const P1=hold(R.at());H.p1=P1.group;P1.cyl(CAP,72,8,0,88,0,{seg:52,bevel:1});P1.lathe(WHITE,[[0,240],[34,240,20],[66,214,34],[66,92,4],[0,92]],0,0,0,{seg:52,steps:6});P1.cyl(WHITE,64,124,0,D1,8,{axis:'z',seg:52,bevel:6});cap(P1,64,-54,-1);
  const P2=hold(P1.at(0,D1,0));H.p2=P2.group;P2.cyl(CAP,65,7,0,0,72,{axis:'z',seg:52,bevel:1});P2.cyl(WHITE,65,126,0,0,O1+4,{axis:'z',seg:52,bevel:8});cap(P2,65,O1+66,1);P2.cyl(WHITE,48,340,210,0,O1,{axis:'x',seg:44,bevel:2});for(const x of [68,364])P2.cyl(CAP,50,9,x,0,O1,{axis:'x',seg:44,bevel:2});P2.cyl(WHITE,56,114,L1,0,O1+3,{axis:'z',seg:48,bevel:8});cap(P2,56,O1+59,1);
  const P3=hold(P2.at(L1,0,0));H.p3=P3.group;P3.cyl(CAP,56,7,0,0,72,{axis:'z',seg:48,bevel:1});P3.cyl(WHITE,56,108,0,0,O2,{axis:'z',seg:48,bevel:8});cap(P3,56,O2-53,-1);P3.cyl(WHITE,38,300,200,0,O2,{axis:'x',seg:40,bevel:2});for(const x of [58,344])P3.cyl(CAP,40,8,x,0,O2,{axis:'x',seg:40,bevel:2});P3.cyl(WHITE,42,84,L2,0,O2,{axis:'z',seg:44,bevel:7});cap(P3,42,O2-41,-1);
  const P4=hold(P3.at(L2,0,0));H.p4=P4.group;P4.cyl(CAP,42,6,0,0,60,{axis:'z',seg:44,bevel:1});P4.cyl(WHITE,42,104,0,0,Z0-10,{axis:'z',seg:44,bevel:8});cap(P4,42,Z0+41,1);P4.cyl(CAP,42,6,46,0,Z0,{axis:'x',seg:44,bevel:1});P4.cyl(WHITE,42,88,93,0,Z0,{axis:'x',seg:44,bevel:9});
  const P6=hold(P4.at(D5,0,Z0));H.p6=P6.group;const lr=P6.part('cbLight');lr.cyl(ringM,43,10,0,-44,0,{seg:48,bevel:2});P6.cyl(WHITE,41,28,0,-63,0,{seg:44,bevel:3});P6.cyl(STEEL,33,9,0,-80.5,0,{seg:44,bevel:1});
  const gb=P6.part('cbGuide');gb.cyl(DARK,19,8,0,-63,42,{axis:'z',seg:32,bevel:2});gb.cyl(['plastic',{color:'#2f7fd6',rough:.35}],14,8,0,-63,48,{axis:'z',seg:32,bevel:3});
  const TG=hold(P6.at(0,-D6,0));H.tg=TG.group;
  /** Rounded gripper, 150 long. */
  const gr=hold(TG.part('cbGrip'));H.grip=gr.group;gr.cyl(DARK,33,12,0,-6,0,{seg:40,bevel:2});gr.box(['plastic',{color:'#39444b',rough:.42}],112,62,74,0,-42,0,{r:22,s:4});H.fing=[-1,1].map(s=>{const f=hold(gr.at(s*20,0,0));f.box(ALU,16,58,34,s*8,-92,0,{r:7,s:3});f.box(ORANGE,16,38,36,s*7,-131,0,{r:7.5,s:4});return f.group});
  /** Screwdriver, 190 long, with a bare bit. */
  const dr=hold(TG.part('cbDriver'));H.driver=dr.group;dr.cyl(DARK,33,12,0,-6,0,{seg:40,bevel:2});dr.cyl(TEAL,29,84,0,-54,0,{seg:40,bevel:8});dr.cyl(DARK,20,24,0,-107,0,{seg:36,bevel:4});dr.box(DARK,30,46,30,-36,-46,0,{r:7});
  const bit=dr.part('cbBit');bit.cyl(STEEL,8,34,0,-134,0,{seg:6,bevel:1});bit.cyl(STEEL,5,26,0,-162,0,{seg:16,bevel:.5});for(const a of [0,PI/2])bit.plate(STEEL,[[-5,-172],[5,-172],[1.2,-191],[-1.2,-191]],2.4,0,0,0,{bevel:.3,rot:[0,a,0]});
  /** The round cover that slides over the bit on a spring. */
  const sl=hold(part('cbSleeve'));H.sleeve=sl.group;sl.group.scale.setScalar(U);const slf=q=>{q.sleeve(['plastic',{color:'#f08a24',rough:.42}],26,72,7,0,0,0,{seg:44,bevel:3.4});q.sleeve(['rubber',{color:'#2a3237'}],27,12,9,0,-34,0,{seg:44,bevel:4.4});q.sleeve(['plastic',{color:'#c8660c',rough:.45}],29,12,8,0,30,0,{seg:44,bevel:3})};slf(sl);
  const s2=hold(TG.part('cbSleeveOn'));H.sleeveOn=s2.group;slf(s2);H.sleeveOn.position.y=-157;
  /** The cone the tool may point into. */
  const cn=hold(TG.part('cbCone'));H.cone=cn.group;{const m=cn.add(new T.ConeGeometry(1,1,48,1,true).translate(0,-.5,0),coneM);m.castShadow=false;m.userData.keep=true}
  /* ---------- the person: a stand-in without a face ---------- */
  const person=(name,home,c1,c2,mark)=>{const q=hold(home.part(name)),A=['plastic',{color:c1,rough:.62}],B=['plastic',{color:c2,rough:.55}],o={g:q.group};
   o.legs=[-1,1].map(s=>{const l=hold(q.at(0,890,s*92));limb(l,A,78,56,400);l.ball(B,58,0,-410,0,{seg:20});const n=hold(l.at(0,-410,0));limb(n,A,54,40,390);n.box(B,250,74,96,-46,-438,0,{r:32,s:4});return[l.group,n.group]});
   const t=hold(q.at(0,900,0));o.torso=t.group;t.box(A,190,170,300,0,20,0,{r:74,s:5});t.box(A,216,430,372,0,262,0,{r:92,s:5});t.cyl(B,54,120,0,510,0,{seg:28,bevel:8});t.ball(B,1,-10,676,0,{seg:40}).scale.set(98,130,84);t.box(B,96,90,92,-32,596,0,{r:38,s:4});if(!mark)t.box(['plastic',{color:'#20292f',rough:.18}],74,38,176,-62,694,0,{r:17,s:4});
   if(mark){const d=print(200,200,(g,w)=>{for(let i=0;i<4;i++){g.fillStyle=i%2?'#ffd02e':'#16181a';g.beginPath();g.moveTo(100,100);g.arc(100,100,94,i*PI/2,(i+1)*PI/2);g.fill()}});t.print(d,150,150,-112,300,0,[0,-PI/2,0]);t.print(d,96,96,4,690,94,[0,0,0]);t.print(d,150,150,0,300,190,[0,0,0])}
   else{t.box(['cloth',{color:'#d9e021'}],224,60,382,0,150,0,{r:29,s:3});for(const s of [-1,1])t.box(['cloth',{color:'#d9e021'}],224,330,46,0,300,s*110,{r:22,s:3})}
   o.arms=[-1,1].map(s=>{const u=hold(q.at());limb(u,A,54,42,290);const f=hold(q.at());limb(f,A,42,30,240);f.box(B,34,96,84,0,-296,0,{r:16,s:4});for(let i=0;i<4;i++)f.box(B,20,78-Math.abs(i-1.4)*8,17,0,-370,-32+i*21,{r:8,s:3});f.box(B,20,70,20,-16,-300,-s*50,{r:9,s:3,rot:[-s*.5,0,0]});return[u.group,f.group]});return o};
  H.man=person('cbPerson',F,'#5f8fb4','#a9c4d6');S.cbPerson=H.man.g;
  { const q=hold(F.part('cbDummy'));S.cbDummy=q.group;q.box(YEL,620,40,560,0,96,0,{r:10});for(const x of [-240,240])for(const z of [-210,210]){q.cyl(BLACK,42,34,x,42,z,{axis:'z',seg:28,bevel:7});q.box(IRON,40,50,50,x,72,z,{r:6})}q.cyl(STEEL,18,900,290,560,0,{seg:20});q.box(STEEL,30,30,360,290,1010,0,{r:12});const i=hold(q.at(0,116,0));H.dum=person('cbDummyBody',i,'#d8b23a','#8b7430',true)}
  /* ---------- hands for the tests ---------- */
  const hand=(q,m,cuff)=>{// lying flat, fingers toward -x
   q.box(m,96,30,88,0,17,0,{r:14,s:4});[[72,-33],[84,-11],[80,11],[64,32]].forEach(([l,z])=>q.box(m,l,21,19,-44-l/2,15,z,{r:9.4,s:4}));q.box(m,66,22,22,-20,16,58,{r:10,s:4,rot:[0,.6,0]});q.lathe(m,[[0,190],[42,190,8],[28,0,10],[0,0]],36,24,0,{seg:28,rot:[0,0,-PI/2-.03]});if(cuff)q.cyl(['rubber',{color:'#28333b'}],45,26,214,29,0,{axis:'x',seg:32,bevel:6})};
  const SK=['rubber',{color:'#8fb4cc',rough:.7}];
  thing('cbHandDown',q=>{hand(q,SK,true);q.box(IRON,60,18,110,214,9,0,{r:5})});
  thing('cbHandFree',q=>{const p=hold(q.at(0,0,0));H.post=p.group;p.helix(STEEL,20,9,5,3.2,0,12,0,{seg:7});p.cyl(IRON,9,118,0,112,0,{seg:20});hand(p.at(0,170,0,[0,PI/2,0]),SK,true);q.box(IRON,130,14,130,0,7,0,{r:4})});
  thing('cbGuideHand',q=>{const p=q.at(0,0,0,[0,0,0]);hand(p.at(120,-24,0),SK,true)},TG);
  /* ---------- the force gauge ---------- */
  thing('cbPlate',q=>{q.box(IRON,170,16,140,30,8,0,{r:4});q.box(IRON,20,200,120,90,106,0,{r:4});q.cyl(['aluminum',{color:'#b9c3c8'}],44,92,34,150,0,{axis:'x',seg:44,bevel:4});q.cyl(TEAL,45,16,46,150,0,{axis:'x',seg:44,bevel:1});const p=hold(q.at(-14,150,0));H.pad=p.group;p.cyl(STEEL,12,30,6,0,0,{axis:'x',seg:24});p.cyl(['rubber',{color:'#303a40'}],40,14,-14,0,0,{axis:'x',seg:44,bevel:5});q.wire(BLACK,[V(60,150,-44),V(80,120,-90),V(130,20,-120),V(220,10,-150)],5,{seg:8})});
  thing('cbGauge',q=>{q.box(IRON,190,16,110,0,8,0,{r:4});q.box(IRON,30,180,24,0,95,-34,{r:4});const s=q.at(0,300,0,[-.12,0,0]);s.box(DARK,372,262,30,0,0,-18,{r:14});H.gs=live(720,500,(g,w,h)=>gaugeScreen(g,w,h),{glow:.8});s.print(H.gs.m,346,240,0,0,-2)});
  /* ---------- things on the bench ---------- */
  const housing=q=>{q.lathe(ALU,[[17,50],[27,50,4],[27,34,3],[36,30,5],[36,0,3],[17,0]],0,0,0,{seg:48})};
  thing('cbPart',housing);thing('cbPart2',housing);
  thing('cbSheet',q=>q.plate(['stainless',{color:'#dfe5e8',rough:.16}],[[-120,60],[120,60],[96,-22],[40,-86],[-18,-30],[-92,-92]],2.4,0,0,0,{bevel:.3}));
  thing('cbTray',q=>{q.box(['plastic',{color:'#2d6f9e',rough:.5}],230,10,260,0,5,0,{r:4});for(const s of [-1,1]){q.box(['plastic',{color:'#2d6f9e',rough:.5}],230,44,10,0,24,s*125,{r:4});q.box(['plastic',{color:'#2d6f9e',rough:.5}],10,44,240,s*110,24,0,{r:4})}for(const x of [-60,0,60])for(const z of [-75,0,75]){const u=q.at(x,10,z);u.group.scale.setScalar(.72);housing(u)}});
  thing('cbPlateWork',q=>{q.box(['steel',{color:'#8d979d'}],240,14,150,0,7,0,{r:3});for(const x of [-90,-30,30,90])for(const z of [-45,45]){q.cyl(STEEL,8,5,x,17,z,{seg:18,bevel:1.5})}});
  const box=q=>{q.box(['paper',{color:'#b98a52'}],130,100,120,0,50,0,{r:3});q.box(['paper',{color:'#d9c08e'}],131,.8,30,0,100.4,0,{r:.2});q.box(['paper',{color:'#d9c08e'}],.8,30,30,65.3,86,0,{r:.2})};for(const i of [1,2,3])thing('cbBox'+i,box);
  thing('cbPallet',q=>{for(const z of [-120,0,120])q.box(['wood',{axis:'x'}],330,22,54,0,34,z,{r:2});for(const x of [-140,0,140])q.box(['wood',{axis:'z'}],50,24,300,x,12,0,{r:2})});
  thing('cbPost',q=>{q.box(IRON,90,14,90,0,7,0,{r:3});q.cyl(STEEL,14,210,0,118,0,{seg:28,bevel:4});q.cyl(RED,20,26,0,226,0,{seg:28,bevel:6});q.cyl(STEEL,7,70,30,200,0,{axis:'x',seg:18,bevel:2})});
  /** The tool cable: caught on the post, or lying along the arm. */
  thing('cbSnag',q=>q.wire(['rubber',{color:'#e8791c',rough:.5}],[V(300,560,175),V(330,450,240),V(352,300,262),V(366,196,232),V(420,190,222),V(470,240,190),V(500,330,150)],9,{seg:9,steps:46}));
  /** Point P1. */
  thing('cbPoint',q=>{q.ball(lit('#ff9d2e',.6),20,0,0,0,{seg:28});q.ring(['chrome',{}],32,3,0,0,0,{thin:8});q.print(print(240,140,(g,w,h)=>{round(g,4,4,w-8,h-8,24,'#15242b');text(g,'P1',w/2,h/2+5,96,'#ffb255',{a:'center',w:900})}),92,54,0,74,0)});
  /** The invisible wall. */
  thing('cbPlane',q=>{const p=print(700,620,(g,w,h)=>{g.fillStyle='rgba(246,200,40,.20)';g.fillRect(0,0,w,h);g.save();g.beginPath();g.rect(0,0,w,34);g.rect(0,h-34,w,34);g.rect(0,0,34,h);g.rect(w-34,0,34,h);g.clip();for(let i=-h;i<w+h;i+=68){g.fillStyle='#f6c828';g.beginPath();g.moveTo(i,0);g.lineTo(i+34,0);g.lineTo(i+34-h,h);g.lineTo(i-h,h);g.fill();g.fillStyle='rgba(20,24,28,.85)';g.beginPath();g.moveTo(i+34,0);g.lineTo(i+68,0);g.lineTo(i+68-h,h);g.lineTo(i+34-h,h);g.fill()}g.restore()});p.side=T.DoubleSide;p.depthWrite=false;q.print(p,900,800,0,400,0,[0,-PI/2,0])});
  /* ---------- the scanner and its zones ---------- */
  thing('cbScanner',q=>{q.box(IRON,16,120,150,-46,FLOOR+190,0,{r:3});q.box(YEL,84,70,110,0,FLOOR+160,0,{r:14,s:3});q.cyl(['plastic',{color:'#15191c',rough:.16}],46,40,8,FLOOR+216,0,{seg:40,bevel:5});q.cyl(YEL,48,22,8,FLOOR+246,0,{seg:40,bevel:6});q.cyl(lit('#29c763',.9),5,4,44,FLOOR+160,30,{axis:'x',seg:12})});S.cbScanner.position.set(330,0,0);
  const A=32*RAD,zone=(n,m,y)=>{const q=hold(F.part(n));const o=q.add(new T.CircleGeometry(1,64,-A,2*A).rotateX(-PI/2),m,0,0,0);o.castShadow=o.receiveShadow=false;o.userData.keep=true;q.group.position.y=FLOOR+y;S[n]=q.group;return q.group};H.zs=zone('cbZoneSlow',slowM,3);H.zr=zone('cbZoneStop',stopM,6);
  thing('cbSign',q=>{q.box(IRON,240,16,180,0,FLOOR+8,0,{r:4});q.cyl(STEEL,14,700,0,FLOOR+360,0,{seg:20});q.box(DARK,560,300,26,0,FLOOR+820,0,{r:16});H.sg=live(560,300,(g,w,h)=>{g.fillStyle='#101b22';g.fillRect(0,0,w,h);text(g,'SAFE DISTANCE',w/2,56,52,'#ffd45c',{a:'center',w:800});text(g,((H.sv??far(250))).toFixed(2)+' m',w/2,160,126,'#fff',{a:'center',w:900});text(g,'training value',w/2,256,42,'#9fb4bd',{a:'center'})},{glow:.8});q.print(H.sg.m,536,280,0,FLOOR+820,14)});
  thing('cbMark',q=>{q.box(['paint',{color:'#f4f6f7'}],26,3,900,0,FLOOR+9,0,{r:1})});
  /* ---------- the tablet ---------- */
  thing('cbTablet',q=>{q.cyl(IRON,70,14,0,7,-60,{seg:36,bevel:3});q.cyl(STEEL,15,260,0,140,-60,{seg:22});const t=q.at(0,430,0,[-.14,0,0]);H.tab=t.group;t.box(['rubber',{color:'#20272b',rough:.6}],660,500,34,0,0,-20,{r:22,s:3});t.box(['plastic',{color:'#0c1013'}],560,452,6,-36,0,-2,{r:6});
   const live2=(n,w,h,x,y,f)=>{const p=t.part(n,x,y,3);p.box(['plastic',{color:'#1b2a33'}],w,h,4,0,0,0,{r:2});const l=live(w*2,h*2,f,{glow:.75});C[n]=l;p.print(l.m,w,h,0,0,2.6);return p};
   const row=(n,y,name,get)=>live2(n,536,56,-36,y,(g,w,h,s)=>{const on=s.on,bad=s.bad;g.fillStyle=bad?'#7d2019':on?'#17633a':'#1f3340';g.fillRect(0,0,w,h);text(g,name,24,h/2+3,50,'#fff',{w:700});text(g,s.v??get(),w-24,h/2+3,52,bad?'#ffd2cc':'#ffd45c',{a:'right',w:800})});
   live2('cbMsg',536,72,-36,184,(g,w,h,s)=>{g.fillStyle={bad:'#b71f1f',good:'#1a7f41',warn:'#a86f06'}[s.tone]||'#24556b';g.fillRect(0,0,w,h);text(g,s.t||'READY',w/2,h/2+4,58,'#fff',{a:'center',w:800})});
   row('cbRowSpeed',112,'Tool speed',()=>'250 mm/s');row('cbRowForce',50,'Tool force',()=>'100 N');row('cbRowPlane',-12,'Safety plane',()=>'ON');row('cbRowTilt',-74,'Tool direction',()=>'15°');row('cbRowLoad',-136,'Payload',()=>'1.6 kg');
   const key=(n,x,s0)=>live2(n,170,50,x,-196,(g,w,h,s)=>{g.fillStyle=s.on?'#1a7f41':'#38505e';g.fillRect(0,0,w,h);text(g,s.t||s0,w/2,h/2+3,46,'#fff',{a:'center',w:800})});key('cbSave',-219,'SAVE P1');key('cbUnlock',-36,'ENABLE');key('cbPlay',147,'PLAY');
   const lk=hold(t.part('cbLock',284,-70,4));lk.box(DARK,62,112,8,0,14,0,{r:10});const sh=hold(lk.at(0,20,10));H.shackle=sh.group;sh.tube(STEEL,[V(-15,0,0),V(-15,34,0),V(15,34,0),V(15,0,0)],4.6,{bend:14,seg:12});lk.box(['brass',{}],48,42,16,0,4,10,{r:5});lk.cyl(DARK,5,2,0,6,18.5,{axis:'z',seg:16});
   const es=t.part('cbEstop',284,150,0);es.cyl(YEL,34,6,0,0,2,{axis:'z',seg:40,bevel:1});es.lathe(RED,[[0,26],[18,24,8],[27,14,7],[27,6,2],[14,0],[0,0]],0,0,5,{seg:40,rot:[PI/2,0,0]});
   t.print(print(520,60,(g,w,h)=>text(g,'Designed by J. A. Orcutt',w/2,h/2+2,40,'#aebbc1',{a:'center'})),170,19,-36,-239,-1.6)});
  /* ---------- the board behind the bench ---------- */
  thing('cbBoard',q=>{for(const x of [-760,760])q.box(IRON,40,1720,40,x,FLOOR+860,-40,{r:6});for(const x of [-760,760])q.box(IRON,60,30,460,x,FLOOR+15,-40,{r:6});q.box(['paint',{color:'#dfe5e6'}],1620,640,24,0,480,-22,{r:8});q.box(TEAL,1620,40,28,0,806,-22,{r:8});q.box(TEAL,1620,20,28,0,156,-22,{r:6})});
  const set=(l,w,sc)=>l.forEach((n,i)=>{const q=hold(F.part(n));S[n]=q.group;const W=360*sc,Hh=460*sc;q.box(['paper',{color:'#f6f4ec'}],W+10,Hh+10,6,0,0,-4,{r:2});C[n]=card(n);q.print(C[n].m,W,Hh,0,0,.2);for(const x of [-W/2+14,W/2-14])q.cyl(RED,8,8,x,Hh/2-8,4,{axis:'z',seg:20,bevel:2});q.group.position.set(640+(i-(l.length-1)/2)*w,480,-405)});
  H.sets={ways:['cbWayForce','cbWayGuide','cbWayStop','cbWayDist'],risk:['cbRiskBad','cbRiskWho','cbRiskAgain','cbRiskHit','cbRiskCut'],jobs:['cbJobScrew','cbJobPlate','cbJobStack','cbJobTend']};set(H.sets.ways,392,1.03);set(H.sets.risk,316,.83);set(H.sets.jobs,392,1.03);
  thing('cbPaper',q=>{H.pp=live(1560,600,paper);q.print(H.pp.m,1540,592,0,0,0)});S.cbPaper.position.set(640,480,-402)
 },{scale:1});

 /* ---------- what the screens say ---------- */
 function gaugeScreen(g,w,h){const L=FACTS.limit,M=280,X=v=>64+(w-110)*v,Y=f=>h-56-(h-190)*Math.min(f,M)/M;g.fillStyle='#0f1c24';g.fillRect(0,0,w,h);const F0=H.peak||0,over=F0>L;text(g,'FORCE',30,48,42,'#93a8b2',{w:700});text(g,Math.round(F0)+' N',w-30,64,92,over?'#ff7a6e':'#7fe39d',{a:'right',w:900});g.strokeStyle='#38505e';g.lineWidth=3;g.beginPath();g.moveTo(64,130);g.lineTo(64,h-56);g.lineTo(w-40,h-56);g.stroke();
  g.setLineDash([16,12]);g.strokeStyle='#ffb255';g.lineWidth=4;g.beginPath();g.moveTo(64,Y(L));g.lineTo(w-40,Y(L));g.stroke();g.setLineDash([]);text(g,'training limit '+L+' N',w-44,Y(L)-22,32,'#ffb255',{a:'right',w:700});text(g,'time',w-44,h-26,32,'#93a8b2',{a:'right'});
  for(const [f,c] of H.curves||[]){g.strokeStyle=c;g.lineWidth=8;g.lineJoin='round';g.beginPath();const n=Math.max(1,Math.round(80*(H.upto??1)));for(let i=0;i<=n;i++){const t=i/80;i?g.lineTo(X(t),Y(f(t))):g.moveTo(X(t),Y(f(t)))}g.stroke()}}
 function paper(g,w,h,s){g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);const n=s.n||0,cols=[30,430,800,1010,1410],rows=[['Clear a jam by hand','Hand pinched at bench','HIGH','Slower, more space','LOW'],['Work beside the arm','Arm bumps shoulder','MEDIUM','Force limit, plane','LOW'],['Take out a finished part','Cut by sharp edge','HIGH','Remove the sharp edge','LOW']],col={HIGH:'#c8281e',MEDIUM:'#b87b06',LOW:'#1f8a47'};
  text(g,'RISK ASSESSMENT: BENCH CELL 1',30,48,44,INK,{w:800});['Who and what task','What can hurt','Risk','What we change','Now'].forEach((t,i)=>text(g,t,cols[i],122,31,'#157a80',{w:800}));g.strokeStyle='#b7c1c4';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(24,152+i*98);g.lineTo(w-24,152+i*98);g.stroke()}
  rows.forEach((r,j)=>r.forEach((t,i)=>{if(i>=n)return;text(g,t,cols[i],202+j*98,i===2||i===4?38:31,col[t]||INK,{w:col[t]?900:600})}));text(g,n>4?'Checked with the team and signed':'',30,496,34,'#1f8a47',{w:700});Rig.Kit.titleBlock(g,w-24,h-14,470,112,{title:'RISK SHEET',no:'H5-RA-01',rev:'A'})}
 const row=(n,o={})=>{C[n].set(o)};H.row=row;H.say=(t,tone='')=>{C.cbMsg.set({t,tone});shade()};H.num=(n,no)=>C[n].set({no});H.paper=n=>H.pp.set({n});

 /* ---------- pose ---------- */
 let rig=null,ticking=false,loop=null,glide=null,walkT=0;
 const shade=()=>(rig||Rig.current?.rig)?.shade();
 H.pose=(p=H.p,o=H.o)=>{H.p=p.clone?p.clone():V(...p);H.o={...o};const [a,b,c,d,f]=H.q=ik(H.p,H.o,H.tl);H.p1.rotation.y=a;H.p2.rotation.z=b;H.p3.rotation.z=c;H.p4.rotation.z=d;H.p6.rotation.y=f;shade()};
 const COL={go:['#29c763',1.4],slow:['#ffad1f',1.5],stop:['#ff3a2c',1.6],guide:['#2f8cff',1.7],idle:['#dfe8ec',.7]};
 H.light=n=>{const [c,e]=COL[n];ringM.color.set(c);ringM.emissive.set(c);ringM.emissiveIntensity=e;H.state=n;shade()};
 H.with=n=>{H.tool=n;H.grip.visible=n==='grip';H.driver.visible=n==='driver';H.tl=n==='driver'?190:150};
 H.open=w=>{H.fing[0].position.x=-w;H.fing[1].position.x=w;shade()};
 /** Straight to p at v mm/s. */
 H.move=async(c,p,{v=250,o,min=250}={})=>{loop=glide=null;const a=H.p.clone(),b=p.isVector3?p:V(...p),d=a.distanceTo(b),o0={...H.o},o1={...H.o,...o};await c.go(Math.max(min,d/v*1000),t=>{const s=smooth(t);H.v=t<1?Math.round(d/Math.max(min/1000,d/v)):0;H.pose(a.clone().lerp(b,s),{pitch:mix(o0.pitch||0,o1.pitch||0,s),yaw:mix(o0.yaw||0,o1.yaw||0,s)})});H.v=0};
 H.take=n=>{H.tg.attach(S[n]);H.held=n};H.drop=()=>{if(H.held){H.F.attach(S[H.held]);H.held=null}};
 /** Back and forth between points at the speed H.run, until stopped. */
 H.cycle=(pts,v)=>{loop={pts:pts.map(p=>V(...p)),i:1};H.run=v;wake()};H.halt=()=>{loop=null;H.v=0;shade()};
 H.glideTo=(p,ms=900)=>{glide={a:H.p.clone(),b:V(...p),t:0,ms};wake()};
 function tick(dt){dt=Math.min(dt,.05);let go=false;
  if(glide){glide.t+=dt*1000/glide.ms;const t=Math.min(1,glide.t),G0=glide;if(t>=1)glide=null;H.pose(G0.a.clone().lerp(G0.b,smooth(t)));go=true}
  if(loop){let left=H.run*dt;H.v=H.run;const p=H.p.clone();for(let k=0;k<4&&left>0;k++){const b=loop.pts[loop.i],d=p.distanceTo(b);if(d<=left){p.copy(b);left-=d;loop.i=(loop.i+1)%loop.pts.length}else{p.addScaledVector(b.clone().sub(p).normalize(),left);left=0}}H.pose(p);go=true}
  if(!go){ticking=false;return false}}
 const wake=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking){ticking=true;r.tick(tick)}r.wake(300)};
 H.attach=r=>{rig=r;r.world.attach(H.sleeve)};
 H.spot=(x,y,z)=>at(x,y,z);

 /* ---------- the person ---------- */
 const Q=new T.Quaternion(),DOWN=V(0,-1,0);
 /** lean in degrees toward the bench, step: how far through a stride, right and left: where a hand reaches, in the person's own frame (toward the robot is -x). */
 const stand=(m,{lean=0,step=0,hands=[]}={})=>{const a=lean*RAD;m.torso.rotation.z=a;const s=Math.sin(step*2*PI);m.legs.forEach(([l,n],i)=>{const k=i?1:-1;l.rotation.z=-k*s*.42;n.rotation.z=Math.max(0,k*Math.cos(step*2*PI))*.7*(step?1:0)});
  m.arms.forEach(([u,f],i)=>{const z=i?1:-1,sx=-Math.sin(a)*420,sy=900+Math.cos(a)*420,A=V(sx,sy,z*205),B=hands[i]?V(...hands[i]):V(sx+z*s*170-30,sy-540,z*245),d=B.clone().sub(A),l=Math.min(d.length(),558);d.normalize();const g=(290*290-270*270+l*l)/(2*l),h=Math.sqrt(Math.max(0,290*290-g*g)),n=V(.35,-1,z*.25);n.addScaledVector(d,-n.dot(d)).normalize();if(!hands[i])n.set(1,0,0);const E=A.clone().addScaledVector(d,g).addScaledVector(n,h);u.position.copy(A);u.quaternion.copy(Q.setFromUnitVectors(DOWN,E.clone().sub(A).normalize()));f.position.copy(E);f.quaternion.copy(Q.setFromUnitVectors(DOWN,A.clone().addScaledVector(d,l).sub(E).normalize()))});shade()};
 H.stand=o=>stand(H.man,o);
 H.person=(x,z=0,o={})=>{S.cbPerson.visible=true;S.cbPerson.position.set(x,FLOOR,z);H.px=x;H.stand(o);gap()};
 H.dummy=x=>{S.cbDummy.visible=true;S.cbDummy.position.set(x,FLOOR,0);H.px=x;gap()};
 /** From the tool to the person, in meters. */
 const gap=()=>{H.dist=Math.max(0,(H.px-H.p.x)/1000)};
 /** The zones follow the tool. slow and stop in meters. */
 H.zones=(stop,slow)=>{H.zr.visible=stop>0;H.zs.visible=slow>0;const x=H.zx??600;H.zr.position.x=H.zs.position.x=x;if(stop)H.zr.scale.setScalar(stop*1000);if(slow)H.zs.scale.setScalar(slow*1000);shade()};
 H.sign=(m,x)=>{S.cbSign.visible=true;H.sv=m;H.sg.set({});S.cbSign.position.set(x??((H.zx??600)+m*1000),0,-900)};
 /** The speed the robot may run at, and the red circle that belongs to it. */
 H.speed=v=>{H.run=v;H.sv=far(v);H.zones(H.sv,0);H.sign(H.sv);gap();const ok=H.sv<=H.dist+.001;stopM.color.set(ok?'#2f9fe0':'#e0352b');H.light(ok?'go':'stop');shade()};
 /** Walk from where the person is to x. guard: the scanner slows and stops the robot. */
 H.walk=async(c,x,{v=1000,guard=false,who='man',on}={})=>{const x0=H.px,d=Math.abs(x-x0);await c.go(Math.max(300,d/v*1000),t=>{const X=mix(x0,x,t),fwd=x<x0?1:-1;if(who==='man')H.person(X,0,{step:t<1?((fwd*(x0-X)/1300)%1+1)%1||.001:0});else H.dummy(X);if(guard)H.guard();on?.(X)})};
 H.guard=()=>{const d=(H.px-(H.zx??600))/1000,n=d<far(FACTS.slow)?'stop':d<far(FACTS.fast)?'slow':'go';const v={stop:0,slow:FACTS.slow,go:FACTS.fast}[n];H.run=v;if(!v)H.v=0;if(H.state!==n)H.light(n);return n};

 /* ---------- force ---------- */
 const bump=(f,at0=.3,w=.045)=>t=>t<at0-w?0:f*Math.exp(-Math.pow((t-at0)/w,2)),squeeze=(f,at0=.35)=>t=>t<at0?0:f*(1-Math.exp(-(t-at0)/.05));
 H.trace=(curves,peak,upto=1)=>{H.curves=curves;H.peak=H.force=peak;H.upto=upto;H.gs.set({})};H.bump=bump;H.squeezeCurve=squeeze;
 /** A bump into the force gauge at v mm/s. */
 H.hit=v=>{const f=v*FACTS.perSpeed;H.set=v;H.pad.position.x=-14+f*.06;H.pose([547+f*.06,150,0],{yaw:90});H.trace([[bump(f),f>FACTS.limit?'#ff7a6e':'#7fe39d']],f);H.light(f>FACTS.limit?'stop':'go')};
 /** The wall stands at x. The arm reaches for the head, as far as the wall lets it. */
 H.wall=x=>{H.wx=x;S.cbPlane.position.set(x,0,0);const X=Math.min(x-24,884),t=clamp((X-560)/330,0,1);H.pose([X,mix(300,565,t),0],{pitch:mix(0,78,t)})};
 /** How far the tool may tilt, and the tool held at that limit. */
 H.tilt=v=>{H.cone.scale.set(Math.tan(v*RAD)*300,300,Math.tan(v*RAD)*300);H.pose([610,300,0],{pitch:v});coneM.color.set(v<=20?'#2fb36a':'#e0352b')};
 H.locked=on=>{H.shackle.position.y=on?12:30;H.shackle.rotation.y=on?0:.9;shade()};

 /** One known state. */
 const put=(n,x,y,z,r=[0,0,0])=>{const o=S[n];H.F.add(o);o.visible=true;o.position.set(x,y,z);o.rotation.set(...r);o.scale.setScalar(1);return o};H.put=put;H.S=S;
 const tablet=(x=1010,z=-130)=>{put('cbTablet',x,0,z)};
 H.scene=(name,o={})=>{
  loop=glide=null;H.held=null;H.v=H.force=H.peak=0;H.curves=[];H.upto=1;H.run=0;H.px=9999;H.dist=0;H.o={};H.set=0;H.zx=600;H.locks=false;
  for(const n of ['cbSheet','cbPart','cbPart2','cbBox1','cbBox2','cbBox3'])H.F.add(S[n]);
  for(const n in S)S[n].visible=false;H.sleeve.visible=H.sleeveOn.visible=H.cone.visible=false;S.cbScanner.visible=true;stopM.color.set('#e0352b');H.post.rotation.z=0;H.pad.position.x=-14;
  H.with('grip');H.open(20);H.light('idle');H.say('READY');for(const n of ['cbRowSpeed','cbRowForce','cbRowPlane','cbRowTilt','cbRowLoad','cbSave','cbUnlock','cbPlay'])row(n);H.locked(true);
  const board=l=>{put('cbBoard',640,0,-420);for(const n of H.sets[l]){S[n].visible=true;H.num(n,0)}H.paper(0);H.pose([-660,370,170])};
  const f={
   sharp(){H.pose([560,300,60]);put('cbSheet',0,0,0);H.tg.add(S.cbSheet);S.cbSheet.position.set(0,-200,0);H.open(2);H.held='cbSheet';put('cbPart',430,0,210);put('cbPart2',760,0,200);put('cbTray',900,0,-160);H.person(1330,0,{lean:8,hands:[[-420,960,-170],[-380,950,190]]});H.light('go')},
   ways(){board('ways')},
   risk(){board('risk')},
   jobs(){board('jobs')},
   trap(){H.open(4);H.pose([560,330,40]);put('cbHandDown',560,0,130);put('cbHandFree',860,0,190);put('cbGauge',930,0,-210);H.trace([],0)},
   cover(){H.with('driver');H.pose([470,260,40]);put('cbPlateWork',470,0,40);H.sleeve.visible=true;H.sleeve.position.copy(at(800,37,150));H.sleeve.rotation.set(0,0,0);put('cbHandDown',930,0,-90)},
   gauge(){H.open(1);put('cbPlate',600,0,0);put('cbGauge',880,0,-190);H.hit(600)},
   plane(){put('cbTray',600,0,0);H.person(1300,0,{lean:33,hands:[[-330,935,-190],[-330,935,190]]});S.cbPlane.visible=true;H.wall(1000)},
   far(){put('cbTray',600,0,0);S.cbMark.visible=true;S.cbMark.position.set(3000,0,0);H.pose([600,200,0]);H.person(3000,0);H.speed(1500)},
   guide(){tablet();put('cbPart',520,0,130);H.pose([330,430,40]);put('cbPoint',520,190,130);H.say('TEACH POINT P1')},
   tilt(){H.with('driver');H.sleeveOn.visible=true;put('cbPlateWork',610,0,0);H.person(1310,0,{lean:6,hands:[[-250,960,-200],[-250,960,200]]});H.cone.visible=true;H.tilt(60)},
   lock(){tablet(900,-60);H.pose([400,300,40]);H.locked(false);H.say('LIMITS SET. NOT LOCKED','warn');for(const n of ['cbRowSpeed','cbRowForce','cbRowPlane','cbRowTilt'])row(n,{on:true})},
   test(){H.pose([500,200,0]);H.zx=600;H.zones(far(500),0);H.sign(far(500),1650);H.dummy(3500);H.person(3560,1150);H.px=3500;gap();put('cbTray',600,0,0);H.light('go')},
   snag(){tablet(1010,-60);H.pose([520,240,110]);put('cbPost',392,0,222);S.cbSnag.visible=true;put('cbBox1',520,-10,110);H.open(34);H.say('PROTECTIVE STOP','bad');H.light('stop')},
   stack(){H.pose([420,340,60])}
  }[name];f?.();H.where=name;shade();return H};
 /** The stage for the four ways: no board, a person and a tray. */
 H.clear=()=>{for(const n in S)if(n!=='cbScanner')S[n].visible=false;shade()};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 cbFloor:['Shop floor','People walk here.'],cbStand:['Robot stand','It is bolted down.'],cbControl:['Robot controller','The computer and the motor drives.'],cbBench:['Workbench','A hard surface. A hand can be trapped against it.'],cbArm:['Robot arm','Six joints with rounded covers.'],cbLight:['Light ring','Green runs, amber is slow, red is stopped, blue is hand guiding.'],cbGuide:['Hand guide button','Hold it and you can move the arm by hand.'],cbGrip:['Gripper','Rounded, with soft finger tips.'],cbDriver:['Screwdriver','A motor that turns a bit.'],cbBit:['Screwdriver bit','Thin, hard steel with a point.'],cbSleeve:['Round cover','It slides over the bit on a spring.'],cbSleeveOn:['Round cover','It slides over the bit on a spring.'],cbCone:['Tool direction limit','The tool may point only inside this cone.'],
 cbPerson:['Person','A stand-in. It shows where somebody stands.'],cbDummy:['Test dummy on wheels','A dummy that is pushed into the zone.'],cbDummyBody:['Test dummy','Nobody gets hurt when it is hit.'],cbHandDown:['Test hand flat on the bench','A rubber hand. The hard bench is right under it.'],cbHandFree:['Test hand on a spring','A rubber hand that can swing away.'],cbGuideHand:['Hand on the arm','It leads the robot.'],cbPlate:['Force gauge','A padded plate that measures a push.'],cbGauge:['Gauge screen','It draws the force over time.'],
 cbPart:['Round housing','Its edges are rounded.'],cbPart2:['Round housing','Its edges are rounded.'],cbSheet:['Cut sheet steel','Thin, with sharp corners.'],cbTray:['Tray of parts','The robot picks from here.'],cbPlateWork:['Work plate','Eight screws have to go in.'],cbBox1:['Carton','4 kilograms.'],cbBox2:['Carton','4 kilograms.'],cbBox3:['Carton','4 kilograms.'],cbPallet:['Small pallet','Cartons are stacked here.'],cbPost:['Clamp post','It stands beside the robot’s path.'],cbSnag:['Tool cable','It runs from the arm to the tool.'],cbPoint:['Point P1','A place the robot will remember.'],cbPlane:['Safety plane','A wall that only the robot’s computer sees.'],
 cbScanner:['Floor scanner','It sweeps a light beam close above the floor and sees legs.'],cbZoneSlow:['Slow zone','The robot slows down when somebody is here.'],cbZoneStop:['Stop zone','The robot stops when somebody is here.'],cbSign:['Distance sign','The safe distance for this robot speed.'],cbMark:['White line','The person stands here.'],
 cbTablet:['Robot tablet','The controls and limits of the robot.'],cbMsg:['Message bar','What the robot tells you.'],cbRowSpeed:['Tool speed limit','The fastest that the tool may move.'],cbRowForce:['Tool force limit','The hardest that the tool may push.'],cbRowPlane:['Safety plane setting','The wall is on or off.'],cbRowTilt:['Tool direction setting','How far the tool may tilt.'],cbRowLoad:['Payload setting','The weight on the arm.'],cbSave:['Save button','It stores the point.'],cbUnlock:['Enable button','It releases the stop.'],cbPlay:['Play button','It runs the program.'],cbLock:['Password lock','It guards the safety settings.'],cbEstop:['Emergency stop','Push it to stop everything.'],
 cbBoard:['Planning board','Cards for the team.'],cbPaper:['Risk sheet','Filled in by the team.'],cbWayStop:['Card: stand still','Safety-rated monitored stop.'],cbWayGuide:['Card: lead by hand','Hand guiding.'],cbWayDist:['Card: keep distance','Speed and separation monitoring.'],cbWayForce:['Card: touch softly','Power and force limiting.'],
 cbRiskWho:['Card: who?','People and tasks.'],cbRiskHit:['Card: what can hurt?','Hit, pinch or cut.'],cbRiskBad:['Card: how big?','How bad, how often, and can you get away.'],cbRiskCut:['Card: make it safer','Take the danger away.'],cbRiskAgain:['Card: check again','Test and write it down.'],
 cbJobScrew:['Card: drive screws','Rounded tool, 1.5 kilograms.'],cbJobTend:['Card: load a machine','Rounded part, 2 kilograms.'],cbJobStack:['Card: stack boxes','Cartons of 4 kilograms, slow.'],cbJobPlate:['Card: move cut plates','Sharp, 12 kilograms, fast, no fence.']});
})();
