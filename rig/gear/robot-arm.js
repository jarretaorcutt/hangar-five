/* A six-axis industrial robot in its fenced cell, for the lesson "Jog and teach a robot arm".
   Rig.Gear['robot-arm']() gives back {group, scene(name,how)} and the moves. Load kit.js first.

   The robot is built and driven in millimeters, in its own frame F: x forward from the base, y up, z toward the viewer. On the pendant that is X, Z and minus Y.
   U is the size of one millimeter on the stage. What the student sees is worked out, not painted:
     fk(q)        six joint angles give the place and the direction of the tool
     ik(p,R)      a place and a direction give six joint angles: three joints for the wrist center, three for the direction
     H.J, H.L     a joint move turns all joints evenly. A linear move asks ik() for every point of a straight line. Each draws the path its tool point really takes
   So the bulge of a joint move, the miss of a wrong tool length and the spin of joint 4 near a singularity all come from the same numbers.
   All sizes and limits belong to this training robot. The pendant is drawn larger than life.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth}=Rig.Kit;
const U=1/160,BX=-1.4,BY=1.7;
/** This training robot. */
const FACTS={payload:7,gripper:2.4,most:4.6,reach:850,slow:250,fast:1000,finger:160,vac:110,pointer:200};
Rig.RobotArm=FACTS;
const D1=400,A1=50,L2=400,A3=35,D4=400,D6=80,L3=Math.hypot(A3,D4),PHI=Math.atan2(A3,D4);
/** A place in the robot's frame, on the stage. */
const at=(x,y,z)=>V(BX+x*U,BY+y*U,z*U);
const rx=a=>new T.Matrix4().makeRotationX(a),ry=a=>new T.Matrix4().makeRotationY(a),rz=a=>new T.Matrix4().makeRotationZ(a);
/** The direction of the tool: 90 points straight down, 0 points forward. yaw turns it around the vertical. */
const aim=(pitch=90,yaw=0)=>ry(yaw*RAD).multiply(rz(-pitch*RAD));
const DOWN=aim();
/** Forward: the flange as a matrix in F. */
function fk(q){const [a,b,c,d,e,f]=q.map(v=>v*RAD),p=b+c,r=A1+L2*Math.sin(b)+A3*Math.sin(p)+D4*Math.cos(p),y=D1+L2*Math.cos(b)+A3*Math.cos(p)-D4*Math.sin(p);
 const R=ry(a).multiply(rz(-p)).multiply(rx(d)).multiply(rz(-e)).multiply(rx(f)),x=V(1,0,0).applyMatrix4(R);return R.setPosition(r*Math.cos(a)+x.x*D6,y+x.y*D6,-r*Math.sin(a)+x.z*D6)}
const tip=(q,tl)=>V(tl,0,0).applyMatrix4(fk(q));
const near=(v,w)=>v+360*Math.round((w-v)/360);
/** Backward: the joint angles that put the tool point at p with the direction R. Of the two ways to turn the wrist it takes the one closest to last. */
function ik(p,R,tl,last){
 const x=V(1,0,0).applyMatrix4(R),w=p.clone().addScaledVector(x,-(D6+tl)),a=Math.atan2(-w.z,w.x),r=Math.hypot(w.x,w.z)-A1,h=w.y-D1,D=Math.hypot(r,h);
 const b=Math.atan2(r,h)-Math.acos(clamp((L2*L2+D*D-L3*L3)/(2*L2*D),-1,1)),er=L2*Math.sin(b),eh=L2*Math.cos(b),pp=Math.atan2(-(h-eh),r-er)+PHI;
 const M=ry(a).multiply(rz(-pp)).invert().multiply(new T.Matrix4().extractRotation(R)).elements,m=(i,j)=>M[j*4+i];
 const s=Math.hypot(m(1,0),m(2,0)),e=Math.atan2(s,m(0,0));let d,f;
 if(s<1e-6){d=last[3]*RAD;f=Math.atan2(m(2,1),m(1,1))-d}else{d=Math.atan2(-m(2,0),-m(1,0));f=Math.atan2(-m(0,2),m(0,1))}
 const one=[[d,e,f],[d+PI,-e,f+PI]].map(t=>[near(t[0]/RAD,last[3]),t[1]/RAD,near(t[2]/RAD,last[5])]),far=t=>Math.abs(t[0]-last[3])+Math.abs(t[1]-last[4])+Math.abs(t[2]-last[5]),t=far(one[0])<=far(one[1])?one[0]:one[1];
 return[near(a/RAD,last[0]),b/RAD,(pp-b)/RAD,...t]}
const HOME=[0,0,0,0,90,0];
Object.assign(FACTS,{fk,ik,aim,tip,at});

const PAINT=['paint',{color:'#e3e4de'}],TEAL=['paint',{color:'#157a80'}],DARK=['plastic',{color:'#2a3237',rough:.45}],CAP=['powder',{color:'#3b464d'}],STEEL=['steel',{color:'#c3cace',rough:.28}],ALU=['aluminum',{color:'#d2d7da'}],YEL=['powder',{color:'#e9b91d'}],BLACK=['rubber',{color:'#1b1f22'}],GREY=['powder',{color:'#a9b2b5'}],RED=['gloss',{color:'#cf2020'}];
const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
const badge=s=>print(200,200,(g,w)=>{g.fillStyle='#157a80';g.beginPath();g.arc(100,100,94,0,7);g.fill();text(g,s,100,106,96,'#fff',{a:'center',w:900})});

G['robot-arm']=()=>{
 const H={q:HOME.slice(),tl:FACTS.finger,tool:'finger',v:0,mode:'T1',motors:false,tone:'',msg:'',load:0},S={},lamp={};
 const lit=(c,e=0)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.35});
 const inkJ=lit('#ff8a1e',.75),inkL=lit('#2fd07a',.7),inkP=lit('#ff9d2e',.55);
 H.group=Rig.gear((k,part)=>{
  const hold=q=>{q.group.userData.keep=true;return q};
  /* ---------- floor plate and pedestal ---------- */
  const fl=part('raFloor');fl.box(['concrete',{}],15.4,.1,11.8,1.2,.05,0,{r:.03});for(const z of [-5.75,5.75])fl.box(['paint',{color:'#e9b91d'}],15.4,.012,.16,1.2,.107,z,{r:.004});for(const x of [-6.35,8.75])fl.box(['paint',{color:'#e9b91d'}],.16,.012,11.5,x,.107,0,{r:.004});
  /* ---------- the robot, in millimeters ---------- */
  const F=hold(k.at(BX,BY,0));F.group.scale.setScalar(U);H.F=F.group;
  const base=F.part('raBase');base.box(CAP,420,24,420,0,-240,0,{r:6});base.cyl(CAP,120,206,0,-125,0,{seg:48,bevel:4});for(let i=0;i<8;i++){const a=i*PI/4;base.box(CAP,70,150,14,Math.cos(a)*140,-155,Math.sin(a)*140,{r:3,rot:[0,-a,0]})}base.box(CAP,360,22,360,0,-11,0,{r:6});
  for(const x of [-145,145])for(const z of [-145,145])base.cyl(STEEL,15,14,x,7,z,{seg:6,bevel:2});
  base.lathe(PAINT,[[0,150],[128,150,8],[140,60,30],[158,14,10],[158,0],[0,0]],0,0,0,{seg:64});base.box(DARK,90,96,130,-158,58,0,{r:12});for(const z of [-34,34])base.cyl(STEEL,20,26,-212,62,z,{axis:'x',seg:24,bevel:3});
  base.wire(BLACK,[V(-222,62,34),V(-300,40,40),V(-330,-120,50),V(-420,-246,60),V(-640,-246,70)],13,{seg:8});base.wire(BLACK,[V(-222,62,-34),V(-290,40,-40),V(-315,-130,-50),V(-400,-246,-60),V(-640,-246,-60)],10,{seg:8});
  const P1=hold(F.part('raArm'));H.p1=P1.group;
  { const j=P1.part('raJ1');j.cyl(DARK,126,10,0,155,0,{seg:64,bevel:2});j.cyl(PAINT,136,62,0,191,0,{seg:64,bevel:10});j.box(PAINT,236,96,190,6,262,0,{r:26,s:4});j.cyl(CAP,50,110,-104,300,0,{seg:36,bevel:8});j.cyl(TEAL,137,8,0,186,0,{seg:64,bevel:1});j.print(badge('J1'),62,62,0,262,96.5);
   const y=P1.part('raYoke');for(const s of [-1,1]){y.plate(PAINT,[[-46,250,20],[146,250,20],[146,400,96],[-46,400,96]],34,0,0,s*96,{bevel:4})}}
  const P2=hold(P1.at(A1,D1,0));H.p2=P2.group;
  { const j=P2.part('raJ2');for(const s of [-1,1]){j.cyl(CAP,86,44,0,0,s*136,{axis:'z',seg:56,bevel:9});j.cyl(TEAL,87,7,0,0,s*120,{axis:'z',seg:56,bevel:1});for(let i=0;i<8;i++){const a=i*PI/4+.2;j.cyl(STEEL,6,6,Math.cos(a)*68,Math.sin(a)*68,s*159,{axis:'z',seg:6,bevel:1})}}j.print(badge('J2'),70,70,0,0,162);
   const u=P2.part('raUpper');u.cyl(PAINT,90,156,0,0,0,{axis:'z',seg:56,bevel:8});u.plate(PAINT,[[-74,0,10],[-56,400,30],[56,400,30],[74,0,10]],112,0,0,0,{bevel:14});u.box(TEAL,14,210,114,-0,205,0,{r:3});u.cyl(PAINT,74,132,0,L2,0,{axis:'z',seg:56,bevel:8});
   u.wire(BLACK,[V(-70,30,40),V(-100,120,46),V(-92,280,46),V(-84,360,40)],11,{seg:8});for(const y of [110,290])u.box(DARK,40,18,40,-78,y,44,{r:4})}
  const P3=hold(P2.at(0,L2,0));H.p3=P3.group;
  { const j=P3.part('raJ3');for(const s of [-1,1]){j.cyl(CAP,70,40,0,0,s*96,{axis:'z',seg:52,bevel:8});j.cyl(TEAL,71,6,0,0,s*82,{axis:'z',seg:52,bevel:1});for(let i=0;i<6;i++){const a=i*PI/3+.3;j.cyl(STEEL,5.5,5,Math.cos(a)*55,Math.sin(a)*55,s*117,{axis:'z',seg:6,bevel:1})}}j.print(badge('J3'),58,58,0,0,120);
   const e=P3.part('raElbow');for(const s of [-1,1])e.box(PAINT,150,120,20,14,24,s*74,{r:9,s:3});e.box(PAINT,196,136,140,20,72,0,{r:28,s:4});for(const z of [-36,36]){e.cyl(CAP,29,74,-108,70,z,{axis:'x',seg:32,bevel:7});e.cyl(DARK,17,18,-148,70,z,{axis:'x',seg:24,bevel:3})}}
  const P4=hold(P3.at(0,A3,0));H.p4=P4.group;
  { const j=P4.part('raJ4');j.cyl(CAP,64,40,140,0,0,{axis:'x',seg:52,bevel:6});j.cyl(TEAL,65,7,140,0,0,{axis:'x',seg:52,bevel:1});for(let i=0;i<8;i++){const a=i*PI/4;j.cyl(STEEL,5,5,162,Math.cos(a)*54,Math.sin(a)*54,{axis:'x',seg:6,bevel:1})}j.print(badge('J4'),44,44,140,0,66);
   const f=P4.part('raForearm');f.lathe(PAINT,[[0,190],[46,190,4],[54,0,8],[0,0]],160,0,0,{seg:52,rot:[0,0,-PI/2]});for(const s of [-1,1])f.plate(PAINT,[[325,-40,14],[325,40,14],[440,36,34],[440,-36,34]],17,0,0,s*46,{bevel:4});f.box(PAINT,40,84,100,332,0,0,{r:14,s:3});
   f.wire(BLACK,[V(150,72,0),V(210,86,0),V(300,72,8),V(346,56,16)],8,{seg:8});f.box(DARK,24,22,26,250,62,2,{r:4})}
  const P5=hold(P4.at(D4,0,0));H.p5=P5.group;
  { const j=P5.part('raJ5');j.cyl(CAP,34,72,0,0,0,{axis:'z',seg:44,bevel:3});j.cyl(CAP,33,16,0,0,60,{axis:'z',seg:44,bevel:4});j.cyl(CAP,33,16,0,0,-60,{axis:'z',seg:44,bevel:4});j.cyl(TEAL,34,4,0,0,58,{axis:'z',seg:44,bevel:1});j.cyl(PAINT,33,46,30,0,0,{axis:'x',seg:44,bevel:3});j.print(badge('J5'),40,40,0,0,69)}
  const P6=hold(P5.at());H.p6=P6.group;
  { const j=P6.part('raJ6');j.cyl(TEAL,40,6,57,0,0,{axis:'x',seg:48,bevel:1});j.cyl(STEEL,40,18,71,0,0,{axis:'x',seg:48,bevel:2});for(let i=0;i<6;i++){const a=i*PI/3;j.cyl(DARK,4,2,80.4,Math.cos(a)*29,Math.sin(a)*29,{axis:'x',seg:14,bevel:.4})}j.box(RED,20,5,5,71,0,40,{r:1});}
  /* ---------- tools. Each is built along +x from the flange face ---------- */
  const fingerTool=(q)=>{q.cyl(ALU,40,12,6,0,0,{axis:'x',seg:40,bevel:2});q.box(DARK,72,136,62,48,0,0,{r:8,s:3});q.box(ALU,10,128,50,88,0,0,{r:3});q.box(['steel',{color:'#80898e'}],6,116,14,94,0,0,{r:1});q.cyl(['brass',{}],7,16,34,40,36,{axis:'z',seg:16,bevel:1});q.cyl(['brass',{}],7,16,60,40,36,{axis:'z',seg:16,bevel:1});q.print(print(300,120,(g,w,h)=>text(g,'2.4 kg',w/2,h/2+4,70,'#eef3f3',{a:'center',w:800})),50,20,44,-28,31.6,[0,0,PI/2]);
   return[-1,1].map(s=>{const f=hold(q.at());f.box(ALU,14,30,40,102,s*15,0,{r:3});f.box(ALU,58,14,34,131,s*7,0,{r:3});f.box(BLACK,34,5,34,143,s*1.5,0,{r:1.5});return f.group})};
  const cups=q=>{q.cyl(ALU,40,12,6,0,0,{axis:'x',seg:40,bevel:2});q.box(ALU,30,60,60,27,0,0,{r:5});q.box(ALU,14,220,130,48,0,0,{r:4});q.box(DARK,34,46,40,34,66,0,{r:5});q.cyl(['brass',{}],7,16,30,94,0,{axis:'y',seg:16,bevel:1});for(const y of [-86,86])for(const z of [-44,44]){q.cyl(STEEL,8,12,60,y,z,{axis:'x',seg:20,bevel:1});q.lathe(['rubber',{color:'#b5482a',rough:.5}],[[0,0],[9,0,2],[13,7,2],[20,13,2],[15,19,2],[22,26,2],[17,32,2],[27,45,1],[24,45],[12,33],[0,30]],65,y,z,{seg:36,rot:[0,0,-PI/2]})}q.wire(['plastic',{color:'#3c7fc4'}],[V(30,102,0),V(10,110,0),V(-20,80,20),V(-40,50,40)],5,{seg:8})};
  const fg=hold(P6.part('raGrip',D6,0,0));H.fg=fg.group;H.fingers=fingerTool(fg);
  const vg=hold(P6.part('raVacTool',D6,0,0));H.vg=vg.group;cups(vg);
  const pg=hold(P6.part('raPointer',D6,0,0));H.pg=pg.group;pg.lathe(STEEL,[[0,0],[9,0,1],[9,52],[0,86]],114,0,0,{seg:28,rot:[0,0,-PI/2]});
  const dot=hold(P6.part('raTcp',D6,0,0));H.dot=dot.group;dot.ball(inkJ,9,0,0,0,{seg:20});
  const pinH=hold(P6.part('raPin',D6,0,0));H.pin=pinH.group;pinH.cyl(['brass',{}],12,110,165,0,0,{axis:'x',seg:32,bevel:3});
  /* ---------- the table and what lies on it ---------- */
  const tb=F.part('raTable');tb.box(['powder',{color:'#87939a',rough:.62}],540,22,860,560,-11,0,{r:4});tb.box(CAP,500,40,820,560,-42,0,{r:5});for(const x of [320,800])for(const z of [-390,390])tb.box(CAP,44,196,44,x,-158,z,{r:5});tb.box(CAP,480,24,24,560,-190,390,{r:4});tb.box(CAP,480,24,24,560,-190,-390,{r:4});
  tb.many(['steel',{color:'#59636a'}],new T.CylinderGeometry(5,5,1.2,14),Array.from({length:91},(_,i)=>[320+(i%7)*80,.2,-360+Math.floor(i/7)*60]));
  const thing=(n,f)=>{const q=hold(F.part(n));f(q);S[n]=q.group;return q};
  const housing=q=>{q.lathe(ALU,[[17,50],[27,50,2],[27,34,3],[34,30,2],[34,0,1.5],[17,0]],0,0,0,{seg:52});q.cyl(DARK,17,2,0,4,0,{seg:32});for(let i=0;i<4;i++){const a=i*PI/2+PI/4;q.cyl(DARK,2.6,1,Math.cos(a)*30.5,30.6,Math.sin(a)*30.5,{seg:12})}};
  thing('raPart',housing);thing('raFallen',housing);
  thing('raBlock',q=>q.box(['steel',{color:'#a5adb2',rough:.35}],1,1,1,0,0,0,{r:.03}));
  thing('raSheet',q=>q.box(['stainless',{color:'#dde2e4',rough:.18}],320,3,220,0,1.5,0,{r:1}));
  thing('raHolder',q=>{const d=[.5,-.866];q.box(CAP,190,14,130,20,7,0,{r:3});q.at(0,120,0,[0,0,30*RAD]).sleeve(STEEL,36,96,20,0,-48,0,{seg:44});for(const z of [-40,40])q.plate(CAP,[[-32,10,3],[96,10,3],[96,46,8],[60,92,8],[-6,40,6]],10,0,0,z,{bevel:2})});
  thing('raCone',q=>{q.lathe(CAP,[[0,20],[52,20,3],[56,0,2],[0,0]],0,0,0,{seg:44});q.lathe(STEEL,[[0,120],[11,84],[11,20],[0,20]],0,0,0,{seg:32})});
  thing('raClamp',q=>{q.box(CAP,96,20,96,0,10,0,{r:4});q.cyl(STEEL,20,270,0,150,0,{seg:32,bevel:3});q.box(RED,60,44,52,0,276,0,{r:8});q.cyl(STEEL,8,84,-30,276,0,{axis:'x',seg:18,bevel:2});q.cyl(DARK,15,14,-76,276,0,{axis:'x',seg:24,bevel:3});q.cyl(DARK,15,10,0,303,0,{seg:6,bevel:2})});
  const stand=(q,h)=>{q.box(CAP,130,12,130,0,6,0,{r:3});for(const s of [-1,1])q.box(CAP,14,h,60,s*52,h/2+6,0,{r:3});q.box(CAP,118,12,60,0,h+8,0,{r:3})};
  thing('raFinger',q=>{stand(q,210);const t=q.at(0,202,0,[0,0,-PI/2]);fingerTool(t).forEach((g,i)=>g.position.y=(i?1:-1)*24)});
  thing('raVac',q=>{q.box(CAP,150,12,130,0,6,0,{r:3});q.box(CAP,14,180,50,-0,96,-52,{r:3});q.box(CAP,90,12,80,0,190,-20,{r:3});cups(q.at(0,184,0,[0,0,-PI/2]))});
  /** The point that is taught: a ball with its name. */
  { const q=hold(part('raPoint'));H.point=q.group;q.ball(inkP,.17,0,0,0,{seg:28});q.ring(['chrome',{}],.25,.022,0,0,0,{thin:8});q.print(print(240,140,(g,w,h)=>{g.fillStyle='#15242b';g.beginPath();g.roundRect(4,4,w-8,h-8,24);g.fill();text(g,'P1',w/2,h/2+5,96,'#ffb255',{a:'center',w:900})}),.5,.29,0,.46,0)}
  /* ---------- paths and arrows ---------- */
  const path=(n,m)=>{const q=hold(F.part(n));q.add(new T.BufferGeometry(),m);const o=q.group.children[0];o.castShadow=false;const e=[0,1].map(()=>{const b=hold(q.at());b.ball(m,13,0,0,0,{seg:18});return b.group});return{g:q.group,o,e,n:0}};
  H.pj=path('raPathJ',inkJ);H.pl=path('raPathL',inkL);
  const arrow=(n,c,l,s)=>{const q=hold(F.part(n));const m=lit(c,.6);q.cyl(m,6,l,0,l/2,0,{seg:18,bevel:1});q.lathe(m,[[0,44],[17,0,1],[0,0]],0,l,0,{seg:28});S[n]=q.group;const p=q.at(0,l+66,0);hold(p);p.print(print(420,130,(g,w,h)=>{g.fillStyle='#101b22e6';g.beginPath();g.roundRect(4,4,w-8,h-8,26);g.fill();text(g,s,w/2,h/2+5,74,c,{a:'center',w:800})}),104,32,0,0,0);return p.group};
  H.words=[arrow('raAxTool','#5fd0ff',130,'TOOL Z'),arrow('raAxDown','#ff8d84',130,'WORLD Z'),arrow('raAxX','#ffd45c',130,'WORLD X')];
  /* ---------- the fence ---------- */
  const mesh=(q,w,h,x,y,z,ry0=0)=>{const g=q.at(x,y,z,[0,ry0,0]),l=[],s=.27;for(let i=1;i*s<w;i++)l.push([-w/2+i*s,0,0,0,0,0,.016,h,.016]);for(let i=1;i*s*2<h;i++)l.push([0,-h/2+i*s*2,0,0,0,0,w,.016,.016]);g.many(['steel',{color:'#2c353a',rough:.6}],new T.BoxGeometry(1,1,1),l);for(const s1 of [-1,1]){g.box(CAP,.09,h,.09,s1*w/2,0,0,{r:.02});g.box(CAP,w,.09,.09,0,s1*h/2,0,{r:.02})}},FH=7.4,post=(q,x,z)=>{q.box(YEL,.24,FH+.5,.24,x,(FH+.5)/2,z,{r:.03});q.box(YEL,.6,.06,.6,x,.13,z,{r:.01})};
  { const q=part('raFence');for(let i=0;i<5;i++){const w=14.8/5;mesh(q,w-.3,FH-.6,-6.2+w*(i+.5),FH/2+.5,-5.6)}for(let i=0;i<=5;i++)post(q,-6.2+i*14.8/5,-5.6);for(const x of [-6.2,8.6]){for(let i=0;i<4;i++){const w=2.8;mesh(q,w-.3,FH-.6,x,FH/2+.5,-5.6+w*(i+.5),PI/2)}for(let i=1;i<=4;i++)post(q,x,-5.6+i*2.8)}}
  { const q=hold(part('raFront'));H.front=q.group;const f=q.part('raPanel');mesh(f,3,FH-.6,-4.55,FH/2+.5,5.6);mesh(f,2.5,FH-.6,-1.6,FH/2+.5,5.6);for(const x of [-6.2,-3,-.2,3.6])post(f,x,5.6);f.box(YEL,5.1,.5,.24,6.1,FH+.2,5.6,{r:.04});f.box(YEL,5.1,.9,.16,6.1,.55,5.6,{r:.04});
   const g=hold(q.part('raGate',-.02,0,5.6));H.gate=g.group;for(const [w,h,x,y] of [[.16,6.9,.12,3.7],[.16,6.9,3.32,3.7],[3.36,.16,1.72,.32],[3.36,.16,1.72,7.1],[3.36,.12,1.72,3.4]])g.box(TEAL,w,h,.14,x,y,0,{r:.03});g.box(['glass',{}],3.1,6.7,.03,1.72,3.7,0,{r:.005});g.cyl(STEEL,.06,.9,3.1,3.8,.3,{seg:20,bevel:.02});for(const y of [3.42,4.18])g.box(STEEL,.08,.08,.26,3.1,y,.18,{r:.02});for(const y of [1.2,6.2])g.cyl(STEEL,.09,.4,.03,y,.1,{seg:18});g.box(YEL,.3,.34,.24,3.2,5.4,.06,{r:.03});
   g.print(print(640,420,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#c8161d';c.fillRect(0,0,w,120);text(c,'DANGER',w/2,64,86,'#fff',{a:'center',w:900});text(c,'ROBOT MOVES',w/2,196,62,'#16181a',{a:'center',w:800});text(c,'WITHOUT WARNING',w/2,270,58,'#16181a',{a:'center',w:800});text(c,'Trained persons only',w/2,350,46,'#16181a',{a:'center'})}),1.7,1.12,1.6,4.9,.03);
   const il=q.part('raInterlock');il.box(DARK,.3,.9,.3,3.62,5.4,5.82,{r:.04});il.cyl(lit('#38d36f',.6),.05,.03,3.62,5.7,5.98,{axis:'z',seg:14});
   const c=q.part('raCurtain');for(const x of [3.98,8.22]){c.box(YEL,.34,5.6,.34,x,3.85,5.6,{r:.05});c.box(BLACK,.06,5.2,.2,x+(x<5?.16:-.16),3.85,5.6,{r:.01});c.print(print(120,120,(a,w)=>{a.fillStyle='#38d36f';a.beginPath();a.arc(60,60,50,0,7);a.fill()}),.14,.14,x,6.5,5.775)}
   const bm=new T.MeshBasicMaterial({color:'#ff3b2e',transparent:true,opacity:.55,depthWrite:false});H.beams=c.many(bm,new T.BoxGeometry(3.92,.03,.03),Array.from({length:18},(_,i)=>[6.1,1.35+i*.295,5.6]));H.beams.castShadow=false;H.beams.userData.keep=true}
  /* ---------- the controller, its disconnect and the light tower ---------- */
  const CX=10.6,CZ=4.4;
  { const q=part('raCtrl',CX,0,CZ);q.box(GREY,2.7,4.5,2,0,2.45,0,{r:.08});q.box(CAP,2.5,.2,1.8,0,.1,0,{r:.03});q.box(['powder',{color:'#bcc4c6'}],2.44,4.1,.06,0,2.45,1.02,{r:.04});for(let i=0;i<7;i++)q.box(DARK,1.2,.05,.02,0,.8+i*.11,1.055,{r:.005});q.cyl(STEEL,.1,.06,-1.02,2.4,1.07,{axis:'z',seg:20});
   q.print(print(900,260,(g,w,h)=>{g.fillStyle='#157a80';g.fillRect(0,0,w,h);text(g,'ROBOT CONTROLLER',w/2,86,74,'#fff',{a:'center',w:800});text(g,'480 V  3-PHASE   TRAINING CELL 1',w/2,160,42,'#d7efee',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,216,34,'#d7efee',{a:'center'})}),1.9,.55,0,2.05,1.056);
   const d=part('raDisc',CX+.5,3.55,CZ+1.05);d.box(YEL,.95,.95,.05,0,0,.02,{r:.03});d.print(print(400,400,(g,w)=>{text(g,'ON',w/2,46,54,'#16181a',{a:'center',w:900});text(g,'OFF',w-52,w/2,48,'#16181a',{a:'center',w:900});text(g,'MAIN',w/2,w-40,48,'#16181a',{a:'center',w:900})}),.93,.93,0,0,.05);const h=hold(d.at(0,0,.07));H.disc=h.group;h.cyl(RED,.24,.12,0,0,.04,{axis:'z',seg:36,bevel:.02});h.box(RED,.13,.56,.13,0,0,.14,{r:.05});
   const l=hold(part('raLock',CX+.5,3.55,CZ+1.3));S.raLock=l.group;l.box(['plastic',{color:'#d01f26'}],.34,.3,.16,.42,-.34,0,{r:.04});l.tube(STEEL,[V(.32,-.22,0),V(.32,0,0),V(.52,0,0),V(.52,-.22,0)],.032,{bend:.09,seg:10});l.box(['paper',{color:'#f7f5ee'}],.46,.76,.015,-.2,-.72,.05,{r:.006,rot:[0,0,.06]});l.print(print(440,720,(g,w,h)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,190);text(g,'DANGER',w/2,100,88,'#fff',{a:'center',w:900});['DO NOT','OPERATE'].forEach((t,i)=>text(g,t,w/2,290+i*92,76,'#16181a',{a:'center',w:800}));text(g,'NAME ________',w/2,500,44,'#16181a',{a:'center'});text(g,'DATE ________',w/2,580,44,'#16181a',{a:'center'})}),.46,.76,-.2,-.72,.06,[0,0,.06]);
   const t=part('raTower',CX-.8,4.7,CZ);t.cyl(STEEL,.06,.7,0,.35,0,{seg:16});[['green','#29c763'],['amber','#ffad1f'],['red','#ff3a2c']].forEach(([n,c],i)=>{lamp[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.3});t.cyl(lamp[n],.23,.42,0,.92+i*.46,0,{seg:32,bevel:.03});t.cyl(DARK,.24,.05,0,.69+i*.46,0,{seg:32})});t.cyl(DARK,.24,.08,0,2.1,0,{seg:32,bevel:.02})}
  /* ---------- the teach pendant on its stand ---------- */
  { const st0=hold(part('raStand'));H.stand=st0.group;st0.cyl(CAP,.95,.1,0,.15,0,{seg:44,bevel:.03});st0.cyl(STEEL,.09,3.4,0,1.9,0,{seg:22});st0.box(CAP,.5,.36,.3,0,3.45,0,{r:.05});
   const P=hold(part('raPend'));H.pend=P.group;P.box(['rubber',{color:'#20272b',rough:.6}],3.6,2.7,.3,0,0,0,{r:.15,s:4});P.box(['plastic',{color:'#49545b',rough:.5}],3.4,2.5,.08,0,0,.14,{r:.04});
   const sc=P.part('raScreen');sc.box(['plastic',{color:'#0c1013'}],2.36,1.76,.04,-.48,.3,.185,{r:.03});H.scr=live(1120,820,(g,w,h)=>screen(g,w,h),{glow:.85});sc.print(H.scr.m,2.26,1.655,-.48,.3,.208);
   P.print(print(700,70,(g,w,h)=>text(g,'Designed by J. A. Orcutt',w/2,h/2+2,46,'#cfd8dc',{a:'center'})),1.1,.11,-1,-1.14,.184);
   const es=hold(P.part('raEstop',1.43,.86,.18));es.cyl(YEL,.24,.05,0,0,.02,{axis:'z',seg:44,bevel:.01});const m=hold(es.at());H.es=m.group;m.cyl(['plastic',{color:'#d01818',rough:.35}],.1,.14,0,0,.1,{axis:'z',seg:28});m.lathe(['plastic',{color:'#d01818',rough:.35}],[[0,.13],[.12,.12,.06],[.2,.06,.05],[.2,0,.01],[0,0]],0,0,.15,{seg:44,rot:[PI/2,0,0]});
   const ky=hold(P.part('raKey',.94,.8,.18));ky.cyl(['chrome',{}],.13,.07,0,0,.02,{axis:'z',seg:36,bevel:.02});ky.print(print(400,170,(g,w,h)=>{text(g,'T1',60,h/2,84,'#ffd45c',{a:'center',w:900});text(g,'AUTO',w-112,h/2,76,'#fff',{a:'center',w:900})}),.46,.196,.005,.25,.01);const kk=hold(ky.at(0,0,.06));H.key=kk.group;kk.box(STEEL,.035,.2,.2,0,0,.08,{r:.01});kk.cyl(DARK,.1,.05,0,0,.2,{axis:'x',seg:28,bevel:.01});
   const jg=P.part('raJog');for(let i=0;i<6;i++){const y=.42-i*.24;jg.print(print(150,100,(g,w,h)=>text(g,'J'+(i+1),w/2,h/2+3,72,'#fff',{a:'center',w:800})),.24,.16,.88,y,.184);for(const [x,c] of [[1.16,'-'],[1.46,'+']]){jg.box(['rubber',{color:'#dfe4e6',rough:.6}],.24,.18,.07,x,y,.2,{r:.03});jg.print(print(100,100,(g,w,h)=>text(g,c==='-'?'−':'+',w/2,h/2,96,'#16212b',{a:'center',w:900})),.15,.15,x,y,.237)}}
   const btn=(n,x,c,s)=>{const b=P.part(n,x,-.78,.18);b.cyl(['plastic',{color:c,rough:.4}],.12,.07,0,0,.02,{axis:'z',seg:30,bevel:.02});b.print(print(300,90,(g,w,h)=>text(g,s,w/2,h/2+3,64,'#fff',{a:'center',w:800})),.46,.138,0,-.2,.006)};btn('raReset',-1.25,'#2f6fd0','RESET');btn('raStart',-.6,'#1f9a4b','START');btn('raStopB',.05,'#c62828','STOP');
   const en=P.part('raEnBack');en.box(DARK,.7,1.5,.1,1,0,-.17,{r:.05});en.box(BLACK,1.1,1.9,.12,-.7,0,-.18,{r:.1});
   const e=hold(P.part('raEnable',1,0,-.22));H.en=e.group;e.box(['plastic',{color:'#f0b91c',rough:.42}],.46,1.24,.3,0,0,-.13,{r:.09,s:4});for(let i=0;i<5;i++)e.box(['plastic',{color:'#c9940c'}],.34,.03,.02,0,-.3+i*.15,-.285,{r:.006});
   const g3=hold(P.part('raGauge',-.72,0,-.33));H.g3=g3.group;const gl=live(640,900,(c,w,h)=>{const s=H.sq??0,z=s<35?0:s<=65?1:2;c.fillStyle='#10191f';c.beginPath();c.roundRect(0,0,w,h,40);c.fill();text(c,'SWITCH',w/2,64,60,'#cfe0e6',{a:'center',w:800});['LET GO','MIDDLE','SQUEEZED'].forEach((t,i)=>{const y=130+i*250,on=z===i;c.fillStyle=on?(i===1?'#1f9a4b':'#c62828'):'#25323a';c.beginPath();c.roundRect(40,y,w-80,216,26);c.fill();text(c,t,w/2,y+76,78,on?'#fff':'#8fa3ad',{a:'center',w:900});text(c,i===1?'motors on':'robot stops',w/2,y+156,56,on?'#fff':'#8fa3ad',{a:'center'})})},{glow:.8});H.gauge=gl;g3.box(DARK,1.36,1.88,.06,0,0,0,{r:.05});g3.print(gl.m,1.26,1.77,0,0,-.034,[0,PI,0]);
   P.wire(BLACK,[V(1.5,-1.3,0),V(1.6,-1.8,-.1),V(1.2,-3.2,-.3),V(1.3,-4.2,-.5)],.05,{seg:8})}
 },{scale:1});

 /* ---------- the pendant's screen ---------- */
 function screen(g,w,h){
  const off=H.power===false;g.fillStyle=off?'#050708':'#0f1c24';g.fillRect(0,0,w,h);if(off)return;
  const chip=(s,x,ww,c,t='#fff')=>{g.fillStyle=c;g.beginPath();g.roundRect(x,18,ww,92,18);g.fill();text(g,s,x+ww/2,67,54,t,{a:'center',w:900})};
  chip(H.mode==='T1'?'T1 SLOW':'AUTO',20,300,H.mode==='T1'?'#ffd45c':'#1f9a4b',H.mode==='T1'?'#16212b':'#fff');chip(H.motors?'MOTORS ON':'MOTORS OFF',340,420,H.motors?'#1f9a4b':'#43525b');chip(H.frame||'JOINT',780,320,'#24556b');
  const p=H.tcpNow,row=(l,v,u,x,y,c)=>{text(g,l,x,y,58,c,{w:800});text(g,(Math.abs(v)<.05?0:v).toFixed(1).replace('-','−'),x+390,y,66,'#fff',{a:'right',w:800});text(g,u,x+402,y,40,'#93a8b2')};
  H.q.forEach((v,i)=>{const hot=H.hot===i+1;if(hot){g.fillStyle='#c6282899';g.fillRect(24,146+i*84,510,78)}row('J'+(i+1),v,'°',44,186+i*84,'#64d3c8')});
  if(p)[['X',p.x],['Y',-p.z],['Z',p.y]].forEach(([l,v],i)=>row(l,v,'mm',580,186+i*84,'#ffb255'));
  text(g,'Speed',580,454,48,'#93a8b2',{w:700});text(g,String(Math.round(H.v)),970,454,66,'#fff',{a:'right',w:800});text(g,'mm/s',984,454,40,'#93a8b2');
  text(g,'Tool length',580,538,42,'#93a8b2',{w:700});text(g,String(Math.round(H.tl)),970,538,66,'#fff',{a:'right',w:800});text(g,'mm',984,538,40,'#93a8b2');
  text(g,'Load',580,606,48,'#93a8b2',{w:700});text(g,H.load.toFixed(1),970,606,66,'#fff',{a:'right',w:800});text(g,'kg',984,606,40,'#93a8b2');
  g.fillStyle=H.tone==='bad'?'#b71f1f':H.tone==='good'?'#1a7f41':H.tone==='warn'?'#b47a0b':'#1c2f3a';g.fillRect(0,h-134,w,134);text(g,H.msg||'READY',w/2,h-64,66,'#fff',{a:'center',w:800})}

 /* ---------- pose ---------- */
 let rig=null,held=null,rel=null,shown=0,last='',wig=null,run=null,phase=0,ticking=false,prev=null;
 const shade=()=>(rig||Rig.current?.rig)?.shade();
 const paint=force=>{const n=performance.now();if(force||n-shown>70){shown=n;const key=[H.q.map(v=>v.toFixed(1)),H.v|0,H.mode,H.motors,H.msg,H.tone,H.tl,H.load,H.frame,H.power,H.hot].join();if(key!==last||force===2){last=key;H.scr.set({})}}};
 /** Set six joint angles. Everything on the arm follows, and so does what the gripper holds. */
 H.pose=(q=H.q,quiet)=>{H.q=q.slice();const [a,b,c,d,e,f]=q.map(v=>v*RAD);H.p1.rotation.y=a;H.p2.rotation.z=-b;H.p3.rotation.z=-c;H.p4.rotation.x=d;H.p5.rotation.z=-e;H.p6.rotation.x=f;const M=fk(q);H.tcpNow=V(H.tl,0,0).applyMatrix4(M);if(held){const m=M.multiply(rel);m.decompose(held.position,held.quaternion,V())}paint(!quiet);shade()};
 /** Joint angles for a place in millimeters: x forward, up, and toward the viewer. */
 H.to=(p,R=DOWN,from=H.q,tl=H.tl)=>ik(p.isVector3?p:V(...p),R,tl,from);
 H.goto=(p,R=DOWN,from=HOME)=>H.pose(H.to(p,R,from));
 H.hold=o=>{held=o||null;if(o){o.updateMatrix();const s=o.scale.clone();rel=fk(H.q).invert().multiply(new T.Matrix4().compose(o.position,o.quaternion,V(1,1,1)));o.scale.copy(s)}};
 H.open=w=>{H.fingers[0].position.y=-w;H.fingers[1].position.y=w;shade()};
 H.say=(m='',t='')=>{H.msg=m;H.tone=t;paint(1);shade()};
 H.state=o=>{Object.assign(H,o);H.es.position.z=H.estop?-.07:0;H.key.rotation.z=H.mode==='T1'?.75:-.75;H.disc.rotation.z=H.power===false?-PI/2:0;const l=H.power===false?'':H.estop||H.fault?'red':H.mode==='AUTO'?'green':'amber';for(const n in lamp)lamp[n].emissiveIntensity=n===l?1.5:.04;paint(1);shade()};
 H.with=n=>{H.tool=n;H.fg.visible=n==='finger'||n==='pointer';H.pg.visible=n==='pointer';H.vg.visible=n==='vac';H.tl=n==='none'?0:n==='vac'?FACTS.vac:n==='pointer'?FACTS.pointer:FACTS.finger;H.pose()};
 /** The switch on the back: 0 let go, 50 middle, 100 squeezed hard. */
 H.squeeze=v=>{H.sq=v;H.en.position.z=-.22+v/100*.13;H.motors=v>=35&&v<=65;H.gauge.set({});H.say(H.motors?'JOG J1':v>65?'SQUEEZED: STOP':'SWITCH OPEN: STOP',H.motors?'good':'warn');if(H.motors)wake()};

 /* ---------- paths in the air ---------- */
 const SEG=64,setPath=(P,pts)=>{const old=P.o.geometry;P.o.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),SEG,6.5,10,false);old.dispose();P.o.geometry.computeBoundingBox();P.o.geometry.computeBoundingSphere();P.g.visible=true;P.e[0].position.copy(pts[0]);P.e[1].position.copy(pts.at(-1));H.grow(P,1)};
 H.grow=(P,t)=>{P.o.geometry.setDrawRange(0,Math.round(SEG*clamp(t,0,1))*60);P.e[1].visible=t>=.999;shade()};
 const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),mixQ=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),long=p=>p.reduce((s,v,i)=>i?s+v.distanceTo(p[i-1]):0,0);
 H.jointPath=(a,b)=>line(48,t=>tip(mixQ(a,b,t),H.tl));H.setPath=setPath;H.mixQ=mixQ;
 /** A joint move: every joint starts and stops together. until: stop at this part of the way. */
 H.J=async(c,to,{v=FACTS.slow,draw=true,until=1}={})=>{const a=H.q.slice(),pts=H.jointPath(a,to),d=long(pts);if(draw){setPath(H.pj,pts);H.grow(H.pj,0)}H.motors=true;H.frame='JOINT';await c.go(Math.max(250,d*until/v*1000),t=>{H.v=t<1?v:0;H.pose(mixQ(a,to,t*until),true);if(draw)H.grow(H.pj,t*until)});H.v=0;H.pose()};
 /** A linear move: the tool point stays on a straight line. */
 H.L=async(c,to,{v=FACTS.slow,R=DOWN,draw=true}={})=>{const a=tip(H.q,H.tl),b=to.isVector3?to:V(...to),d=a.distanceTo(b);if(draw){setPath(H.pl,line(12,t=>a.clone().lerp(b,t)));H.grow(H.pl,0)}H.motors=true;H.frame='LINEAR';let q=H.q.slice();await c.go(Math.max(250,d/v*1000),t=>{H.v=t<1?v:0;q=ik(a.clone().lerp(b,t),R,H.tl,q);H.pose(q,true);if(draw)H.grow(H.pl,t)});H.v=0;H.pose()};
 H.grip=(c,a,b)=>c.go(420,t=>H.open(mix(a,b,t)));
 H.hide=()=>{H.pj.g.visible=H.pl.g.visible=false;shade()};

 /* ---------- what moves by itself ---------- */
 let loop=null;
 const cycle=()=>{if(loop)return loop;const T0=FACTS.finger,p=[[430,250,300],[430,70,300],[430,250,300],[620,260,-200],[620,70,-200],[620,260,-200]];let q=HOME;loop=p.map(v=>q=ik(V(...v),DOWN,T0,q));return loop};
 function tick(dt){dt=Math.min(dt,.05);let go=false;
  if(wig){wig.t+=dt/1.1;const w=wig.q.slice();if(wig.t<1){w[wig.j]+=wig.a*Math.sin(wig.t*2*PI);go=true;H.pose(w,true)}else{const q=wig.q;wig=null;H.pose(q)}}
  if(run==='cycle'){phase=(phase+dt*1.05)%6;const l=cycle(),i=Math.floor(phase),q=mixQ(l[i],l[(i+1)%6],smooth(phase-i)),p=tip(q,H.tl);if(prev&&dt)H.v=Math.round(p.distanceTo(prev)/dt/10)*10;prev=p;H.pose(q,true);go=true}
  if(run==='jog'&&H.motors){phase+=dt;const q=H.base.slice(),r=540*RAD;q[0]=H.base[0]+Math.sin(phase*200/r/22)*22;H.v=Math.round(Math.abs(Math.cos(phase*200/r/22))*200*r/9.42/10)*10;H.v=Math.min(H.v,250);H.pose(q,true);go=true}else if(run==='jog'&&H.v){H.v=0;H.pose()}
  if(!go){ticking=false;return false}}
 const wake=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking){ticking=true;r.tick(tick)}r.wake(300)};
 H.wiggle=n=>{const j=+n.slice(-1)-1;if(wig)H.pose(wig.q);wig={q:H.q.slice(),j,t:0,a:[24,14,14,55,30,80][j]};wake()};
 H.run=n=>{run=n;prev=null;if(n)wake();else{H.v=0;H.pose()}};

 /* ---------- the line past the singularity ---------- */
 const lines={};
 const singular=tilt=>{if(lines[tilt])return lines[tilt];const R=aim(tilt),tl=FACTS.finger,x=740;let z=832;if(!tilt){let lo=780,hi=900;for(let i=0;i<40;i++){z=(lo+hi)/2;const q=ik(V(x,z,0),R,tl,HOME);(q[1]+q[2]>1.2)?lo=z:hi=z}}
  let q=ik(V(x,z,200),R,tl,[0,0,0,tilt?0:90,10,0]);const l=[];for(let i=0;i<=800;i++){q=ik(V(x,z,200-i*.5),R,tl,q);l.push(q)}return lines[tilt]={l,z,x}};
 /** Where the tool stands on the line. y from -200 to 200. */
 H.along=(y,tilt=0)=>{const s=singular(tilt),q=s.l[Math.round((y+200)*2)];H.hot=Math.abs(q[4])<4?4:0;H.msg=H.hot?'J5 NEAR 0: SINGULARITY':'LINEAR JOG Y';H.tone=H.hot?'bad':'';H.pose(q)};
 H.pathY=tilt=>{const s=singular(tilt);setPath(H.pl,line(8,t=>V(s.x,s.z,200-400*t)))};

 H.attach=r=>{rig=r;r.world.attach(H.point)};
 const put=(n,x,y,z,r=[0,0,0])=>{const o=S[n];o.visible=true;o.position.set(x,y,z);o.rotation.set(...r);o.scale.setScalar(1);return o};
 H.put=put;H.S=S;
 H.weight=m=>{const s=Math.cbrt(m/7.85e-6),o=S.raBlock;held=null;o.visible=true;o.scale.setScalar(s);H.open(s/2);H.load=m+FACTS.gripper;const p=H.tcpNow;o.position.set(p.x,p.y+6-s/2+24,p.z);o.quaternion.identity();const over=H.load>FACTS.payload+.001;H.say(over?'OVERLOAD':'LOAD OK',over?'bad':'good')};
 const pend=(x=6.1,y=3.75,z=3.1,yaw=-6,tilt=-8)=>{H.pend.visible=H.stand.visible=true;H.pend.position.set(x,y,z);H.pend.rotation.set(tilt*RAD,yaw*RAD,0,'YXZ');H.pend.scale.setScalar(1);H.stand.position.set(x,0,z-.35)};
 /** The pendant behind the table, so that it does not stand in the way. */
 const back=(x=4.3,y=5)=>{pend(x,y,-3.3,-6,4);H.pend.scale.setScalar(.74)};
 /** One known state. */
 H.scene=(name,o={})=>{
  wig=null;run=null;held=null;phase=0;prev=null;H.v=0;H.load=FACTS.gripper;H.hot=0;H.sq=0;
  for(const n in S)S[n].visible=false;H.point.visible=false;H.front.visible=name==='cell';H.gate.rotation.y=0;H.beams.visible=true;H.dot.visible=H.pin.visible=H.g3.visible=false;H.hide();H.en.position.z=-.22;
  Object.assign(H,{estop:false,fault:false,power:true,mode:'T1',motors:false,frame:'JOINT',msg:'READY',tone:''});pend();H.with('finger');H.open(38);H.pose(HOME);
  const f={
   joints(){H.pend.visible=H.stand.visible=false;H.pose([-18,-8,14,0,84,0])},
   cell(){H.pend.visible=H.stand.visible=false;H.state({mode:'AUTO',motors:true,msg:'RUNNING',tone:'good'});put('raPart',620,0,-200);put('raFallen',800,-222,470,[PI/2,0,.5]);H.run('cycle')},
   key(){pend(3.2,4.2,3.2,-4,-6);H.state({mode:'AUTO'});H.goto([430,250,260])},
   enable(){pend(2.7,4.5,3.3,186,6);H.g3.visible=true;H.goto([540,240,0]);H.base=H.q.slice();H.squeeze(0);run='jog'},
   turn(){back(5);const q=ik(V(540,120,0),DOWN,H.tl,HOME);q[0]=-60;H.base=q;put('raPart',540*Math.cos(15*RAD),0,-540*Math.sin(15*RAD));H.pose(q);const e=q.slice();e[0]=40;setPath(H.pj,H.jointPath(q,e));H.grow(H.pj,0);H.motors=true;H.say('JOG J1')},
   frames(){put('raHolder',600,0,0);H.pin.visible=true;H.open(12);H.goto([530,241.2,0],aim(60));const p=H.tcpNow,z=105;put('raAxTool',p.x+8,p.y+10,z,[0,0,-150*RAD]);put('raAxDown',p.x-20,p.y+10,z,[0,0,PI]);put('raAxX',p.x+20,p.y+34,z,[0,0,-PI/2]);H.words[0].rotation.z=150*RAD;H.words[1].rotation.z=PI;H.words[2].rotation.z=PI/2;H.words[0].position.y=206;H.words[1].position.y=202;H.words[2].position.y=236;H.frame='LINEAR';H.say('CHOOSE A DIRECTION')},
   tcp(){H.with('pointer');H.open(9);put('raCone',540,0,0);H.dot.visible=true;H.length(o.len??240)},
   load(){back(4.9);H.with('finger');H.goto([500,260,0]);H.weight(o.m??1);H.pose()},
   grippers(){back(4.4,5.2);H.with('none');H.load=0;H.pose([-14,-14,-4,0,100,0]);put('raFinger',420,0,-150);put('raVac',690,0,-150);put('raSheet',570,0,190)},
   approach(){back();put('raPart',560,0,0);H.goto([400,330,230]);H.point.visible=true;H.point.position.copy(at(330,330,390));H.point.rotation.set(0,0,0);H.say('TEACH P1')},
   paths(){back(5.2,4.6);put('raClamp',525,0,0);const a=H.to([380,190,-330],DOWN,HOME),b=H.to([380,190,330],DOWN,a);H.a=a;H.b=b;H.pose(a);setPath(H.pj,H.jointPath(a,b));setPath(H.pl,line(12,t=>V(380,190,660*t-330)));H.say('A TO B')},
   singular(){back(5.5,3.4);H.frame='LINEAR';H.along(-200);H.pathY(0)},
   stop(){H.goto([500,92,90]);H.open(44);put('raFallen',590,34,120,[PI/2,0,.5]);H.state({estop:true,msg:'EMERGENCY STOP',tone:'bad'})},
   lock(){pend(6.9,3.6,5.1,8,-6);H.pose([-10,20,20,0,50,0]);H.state({mode:'T1'})}
  }[name];f?.();H.state({});H.where=name;paint(2);return H};
 /** What the controller believes about the length of the tool. The real pointer is 200 mm long, so any other number moves the real tip away from the pin. */
 H.length=(v,tilt=90)=>{H.tl=v;H.dot.position.x=D6+v;const q=ik(V(540,120,0),aim(tilt),v,[0,0,0,0,90,0]);H.miss=v-FACTS.pointer;H.msg=Math.abs(H.miss)<3?'TOOL POINT IS TRUE':'TIP IS OFF THE PIN';H.tone=Math.abs(H.miss)<3?'good':'warn';H.pose(q)};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 raFloor:['Cell floor','Yellow lines show the robot’s space.'],raBase:['Base','It is bolted down and does not move.'],raArm:['Arm on joint 1','Everything above the base turns with joint 1.'],raJ1:['Joint 1, base','It turns the whole robot left and right.'],raYoke:['Shoulder bracket','It carries joint 2.'],raJ2:['Joint 2, shoulder','It swings the lower arm forward and back.'],raUpper:['Lower arm','It joins the shoulder to the elbow.'],raJ3:['Joint 3, elbow','It raises and lowers the forearm.'],raElbow:['Elbow housing','Motors for the wrist sit here.'],raJ4:['Joint 4, forearm roll','It rolls the forearm.'],raForearm:['Forearm','It carries the wrist.'],raJ5:['Joint 5, wrist bend','It bends the wrist.'],raJ6:['Joint 6, tool flange','It spins the flange that holds the tool.'],
 raGrip:['Two-finger gripper','Two fingers close on a part.'],raVacTool:['Vacuum gripper','Four suction cups.'],raPointer:['Pointer','A sharp point for checking the tool length.'],raTcp:['Tool center point','Where the controller thinks the tool ends.'],raPin:['Pin','It goes into the tilted holder.'],raTable:['Table','The work surface of the cell.'],raPart:['Part','A turned aluminum housing.'],raFallen:['Fallen part','It lies in the way of the gripper.'],raBlock:['Steel block','It gets bigger with its weight.'],raSheet:['Steel sheet','Flat, smooth and thin.'],raHolder:['Tilted holder','Its hole leans 30 degrees.'],raCone:['Fixed pin','A point that does not move.'],raClamp:['Clamp','It stands on the table.'],
 raFinger:['Two-finger gripper','It closes on the sides of a part.'],raVac:['Vacuum gripper','Suction cups hold a flat face.'],raPoint:['Point P1','A place the robot will remember.'],raPathJ:['Orange path','A curve.'],raPathL:['Green path','A straight line.'],raAxTool:['Blue arrow, tool Z','It runs out of the tool, wherever the tool points.'],raAxDown:['Red arrow, world Z','Straight down to the floor.'],raAxX:['Yellow arrow, world X','Straight away from the base.'],
 raFence:['Fence','It keeps people away from the arm.'],raFront:['Front of the cell','Fence, gate and light curtain.'],raPanel:['Fence panel','It is fixed. Nobody goes through here.'],raGate:['Interlocked gate','A switch knows when it is open.'],raInterlock:['Gate switch','It stops the robot when the gate opens.'],raCurtain:['Light curtain','Beams of light. Break one and the robot stops.'],raCtrl:['Controller','The computer and the motor drives.'],raDisc:['Main disconnect','It cuts the electric power, and it can hold a lock.'],raLock:['Lock and tag','Your own lock, with your name on the tag.'],raTower:['Light tower','Green runs, amber is manual, red is stopped.'],
 raStand:['Pendant stand','It holds the pendant.'],raPend:['Teach pendant','The hand-held control of the robot.'],raScreen:['Screen','Joint angles, position and messages.'],raEstop:['Emergency stop','Push it to stop. Twist it to release it.'],raKey:['Mode key','It chooses T1 or automatic.'],raJog:['Jog keys','They move the robot while you hold them.'],raReset:['Reset button','It clears the alarm.'],raStart:['Start button','It starts the program.'],raStopB:['Stop button','It stops the program.'],raEnBack:['Back of the pendant','Your fingers hold it here.'],raEnable:['Enabling switch','It has three positions.'],raGauge:['Switch position','What the robot does at each position.']});
})();
