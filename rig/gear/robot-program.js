/* The pick and place cell of the lesson "Program a pick and place": the robot of rig/gear/robot-arm.js, a conveyor with a photo eye, a tray with six places, a PLC desk with four signal lamps, and a big screen with the program.
   Rig.Gear['robot-program']() gives back {group, scene(name,how)}. Load kit.js and robot-arm.js first.

   The robot does what the program on the screen says, line by line. Nothing is played from a list of pictures:
     H.run(c,{...})   reads H.prog line by line, lights the line, and does it
     plan(q,moves,o)  turns moves into joint angles over time. Each move speeds up and slows down. With a blend radius the next move starts before the last one has ended, so the corner is really cut, and the time really gets shorter
     world(dt)        the belt, the photo eye, the PLC and the gripper. The belt runs while the PLC sees ROBOT CLEAR and nothing stands at the eye
   A line of a program is {op,...}. op: J joint move, L linear move, W wait for an input, D wait for a time, O set an output, G gripper, P payload, C count, T try again, M message, X only words.
   Sizes, speeds and times belong to this training cell. Places are in millimeters in the robot's frame: x away from the base, y up, z toward the viewer.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live}=Rig.Kit,A=Rig.RobotArm,U=1/160;
const PICK=[520,18,-230],TRAY=[430,18,110],HI=180,PITCH=100,EYE=520,GAP=130,BELT=240,HOMEAT=[400,380,-40],ACC=2500,POST={z:-146,r:10,top:150},PART=34;
/** The numbers of this training cell that the lesson speaks about. */
const FACTS={part:.8,gripper:2.4,load:3.2,cols:3,rows:2,pitch:PITCH,fast:1000,slow:250,high:HI};
/** Where part number n, counted from 0, belongs. */
const nest=n=>{const c=n%3,r=Math.floor(n/3)%2;return[TRAY[0]+c*PITCH,TRAY[1],TRAY[2]+r*PITCH]};
const up=(p,h=HI)=>[p[0],h,p[2]];

/** One move alone: it speeds up, runs and slows down. Gives back its time and the part of the way at time t. */
function pace(d,v,a=ACC){if(d<.01)return{T:0,s:()=>1};const r=v*v/a>=d?Math.sqrt(d*a):v,ta=r/a,T0=d/r+ta;return{T:T0,s:t=>t<=0?0:t>=T0?1:t<ta?a*t*t/2/d:t>T0-ta?1-a*(T0-t)*(T0-t)/2/d:(r*(t-ta)+a*ta*ta/2)/d}}
/** Moves in a row as one motion. q: joint angles at the start. moves: [{op,to:[x,y,z],v,r}]. r is the blend radius at the end of a move, 0 is a full stop. */
function plan(q,moves,{k=1,t1=false}={}){
 const D=A.aim(),L=[];let last=q.slice(),t0=0;
 for(const m of moves){const to=V(...m.to),a=A.tip(last,A.finger),end=A.ik(to,D,A.finger,last),n=24,tab=[];
  if(m.op==='L'){let w=last;for(let i=0;i<=n;i++){w=A.ik(a.clone().lerp(to,i/n),D,A.finger,w);tab.push(w)}}
  const way=s=>{if(m.op==='J')return last0.map((x,i)=>(end[i]-x)*s);const f=clamp(s,0,1)*n,i=Math.min(n-1,Math.floor(f));return tab[i].map((x,j)=>mix(x,tab[i+1][j],f-i)-last0[j])},last0=last;
  let d=0,p=a;if(m.op==='L')d=a.distanceTo(to);else for(let i=1;i<=32;i++){const e=A.tip(last0.map((x,j)=>mix(x,end[j],i/32)),A.finger);d+=e.distanceTo(p);p=e}
  const v=Math.min((m.v||FACTS.fast)*k,t1?FACTS.slow:1e9),P=pace(d,v,ACC*Math.max(k,.3));
  // The next move may start when this one is within r of its end.
  let hand=P.T;if(m.r&&m!==moves.at(-1)){let lo=0,hi=P.T;for(let i=0;i<24;i++){const h=(lo+hi)/2;(1-P.s(h))*d>m.r?lo=h:hi=h}hand=hi}
  L.push({m,way,P,t0,d});t0+=hand;last=L.at(-1)&&end}
 const T0=Math.max(0,...L.map(l=>l.t0+l.P.T));
 return{T:T0,L,at:t=>{const r=q.slice();for(const l of L){const w=l.way(l.P.s(t-l.t0));for(let i=0;i<6;i++)r[i]+=w[i]}return r},starts:L.map(l=>l.t0)}}
/** The gap between the hanging part and the sensor post along a motion, in millimeters. Below zero they touch. */
function gap(P){let g=1e9;for(let i=0;i<=240;i++){const p=A.tip(P.at(P.T*i/240),A.finger),side=Math.hypot(p.x-PICK[0],p.z-POST.z)-PART-POST.r,over=p.y-18-POST.top;g=Math.min(g,side>0&&over<0?side:side>0?Math.hypot(side,over):over)}return g}
Rig.RobotProgram=Object.assign(FACTS,{plan,gap,nest,up,PICK,HOMEAT});

const PAINT=['powder',{color:'#3b464d'}],ALU=['aluminum',{color:'#cfd4d7'}],STEEL=['steel',{color:'#b9c0c4',rough:.32}],DARK=['plastic',{color:'#20282d',rough:.45}],YEL=['powder',{color:'#e9b91d'}],BLACK=['rubber',{color:'#1b1f22'}],GREY=['powder',{color:'#a9b2b5'}];
const pic=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
const ROWS=10,SW=5.3,RH=.4,HH=.5,SX=5.75,SY=3.3,SZ=-3.6,FLOOR=-256;
const LAMPS=[['rpGrip','GRIP OK','gripper to robot','#49b8ff'],['rpReady','PART READY','PLC to robot','#38e27f'],['rpClear','ROBOT CLEAR','robot to PLC','#f2f6ff'],['rpBusy','ROBOT BUSY','robot to PLC','#ffb020']];

/* ---------- the words of a line ---------- */
const plus=(o,n)=>o==='n'?` + (${n%3*PITCH}, ${Math.floor(n/3)%2*PITCH})`:'';
const say={J:l=>['MOVE JOINT',l.at],L:l=>['MOVE LINEAR',l.at],W:l=>['WAIT INPUT',l.in],D:l=>['WAIT TIME',l.s.toFixed(1)+' s'],O:l=>['SET OUTPUT',l.out+(l.on?' = ON':' = OFF')],G:l=>['SET OUTPUT',l.on?'GRIP = CLOSE':'GRIP = OPEN'],P:l=>['SET PAYLOAD',l.kg.toFixed(1)+' kg'],C:()=>['COUNT','= COUNT + 1'],T:l=>['IF',l.w],M:l=>['MESSAGE',l.w],X:l=>[l.a,l.b||'']};
const HUE={J:'#ffb255',L:'#5fe39a',W:'#7fd0ff',D:'#ff9c92',O:'#e6d7ff',G:'#e6d7ff',P:'#ffe08a',C:'#ffe08a',T:'#ff9ed0',M:'#ffffff',X:'#ffffff'};
const J=(at,to,o={})=>({op:'J',at,to,v:1000,...o}),L=(at,to,o={})=>({op:'L',at,to,v:200,...o}),W=(i,o={})=>({op:'W',in:i,...o}),O=(out,on)=>({op:'O',out,on}),GR=on=>({op:'G',on});
const N=(n=0,h)=>s=>h?up(nest(s+n)):nest(s+n);
/** The programs of the lesson. A place may be a function of the counter. */
const PROG={
 read:()=>[J('HOME',HOMEAT),J('ABOVE PICK',up(PICK)),L('PICK',PICK),GR(1),W('GRIP OK'),L('ABOVE PICK',up(PICK),{v:400}),J('ABOVE TRAY',N(0,1)),L('TRAY',N()),GR(0),L('ABOVE TRAY',N(0,1),{v:400})],
 wait:()=>[J('ABOVE PICK',up(PICK)),{op:'D',s:1},L('PICK',PICK),GR(1),L('ABOVE PICK',up(PICK),{v:400}),J('ABOVE TRAY',N(0,1)),L('TRAY',N()),GR(0),L('ABOVE TRAY',N(0,1),{v:400})],
 full:()=>[W('PART READY'),O('BUSY',1),O('CLEAR',0),J('ABOVE PICK',up(PICK),{r:30}),L('PICK',PICK),GR(1),W('GRIP OK'),{op:'P',kg:3.2},L('ABOVE PICK',up(PICK),{v:400}),O('CLEAR',1),J('ABOVE TRAY',N(0,1),{r:30,off:'n'}),L('TRAY',N(),{off:'n'}),GR(0),{op:'P',kg:2.4},L('ABOVE TRAY',N(0,1),{v:400,off:'n'}),O('BUSY',0),{op:'C'}],
 empty:()=>[J('ABOVE PICK',up(PICK)),L('PICK',PICK),GR(1),{op:'T',w:'GRIP OK, JUMP TO UP'},{op:'X',a:'TRY',b:'= TRY + 1',hue:'#ffe08a'},{op:'T',w:'TRY < 3, JUMP TO LINE 1'},{op:'X',a:'?',b:'',hue:'#ffd45c'}],
 load:()=>[J('ABOVE PICK',up(PICK)),L('PICK',PICK),GR(1),W('GRIP OK'),L('ABOVE PICK',up(PICK),{v:400}),J('ABOVE TRAY',N(0,1)),L('TRAY',N()),GR(0),L('ABOVE TRAY',N(0,1),{v:400})],
 time:(v=40)=>[J('ABOVE PICK',up(PICK)),L('PICK',PICK),GR(1),L('ABOVE PICK',up(PICK),{v:400}),J('ABOVE TRAY',N(0,1)),L('TRAY',N(),{v}),GR(0),L('ABOVE TRAY',N(0,1),{v:400})]};
const place=(l,n)=>({...l,to:typeof l.to==='function'?l.to(n):l.to});
const GRIP=.4;
/** Seconds of each line of a program without waits, for the bars of the time step. */
const times=(prog,n=0)=>{let q=A.ik(V(...up(nest(n))),A.aim(),A.finger,[0,0,0,0,90,0]);return prog.map(l=>{if(l.op==='G')return GRIP;if(l.op!=='J'&&l.op!=='L')return 0;const P=plan(q,[place(l,n)]);q=P.at(P.T);return P.T})};
FACTS.times=times;FACTS.PROG=PROG;

G['robot-program']=()=>{
 const R=G['robot-arm'](),H={R,group:new T.Group(),prog:[],pc:-1,title:'PROGRAM PICK_TRAY',k:1,t1:false,n:0,why:''},W0={},S={},keep=q=>{q.group.userData.keep=true;return q},O0=A.at(0,0,0);
 const glow=(c,o='#39444a')=>new T.MeshStandardMaterial({color:o,emissive:new T.Color(c),emissiveIntensity:0,roughness:.3}),lens={},row=[],lit={};
 const K=Rig.gear((k,part)=>{
  const F=keep(k.at(O0.x,O0.y,O0.z));F.group.scale.setScalar(U);H.F=F.group;
  /* ---------- the conveyor ---------- */
  { const c=F.part('rpBelt'),z=PICK[2],x0=470,x1=1500,m=(x0+x1)/2,w=x1-x0;for(const s of [-1,1]){c.box(ALU,w,44,14,m,-26,z+s*66,{r:3});c.box(['aluminum',{color:'#8d969c'}],w,6,3,m,-26,z+s*73.5,{r:1});if(s<0)c.box(ALU,w-160,8,6,m+70,22,z+s*62,{r:2});for(let i=0;i<5;i++)if(s<0)c.box(STEEL,6,40,5,x0+190+i*190,4,z+s*70,{r:1})}
   c.box(['rubber',{color:'#27493f'}],w-20,5,112,m,-2.5,z,{r:2});c.box(['rubber',{color:'#1f3a33'}],w-20,5,112,m,-46,z,{r:2});c.box(['galv',{}],w-60,3,112,m,-8,z,{r:1});
   for(const x of [x0+22,x1-22]){c.cyl(STEEL,20,116,x,-24,z,{axis:'z',seg:30,bevel:2});c.cyl(STEEL,7,156,x,-24,z,{axis:'z',seg:16,bevel:1})}
   for(const x of [560,1020,1440]){for(const s of [-1,1]){c.box(ALU,28,-FLOOR-48,28,x,(FLOOR-48)/2,z+s*52,{r:4});c.cyl(BLACK,20,8,x,FLOOR+4,z+s*52,{seg:24})}c.box(ALU,22,22,90,x,FLOOR+70,z,{r:3})}
   c.box(PAINT,90,70,66,x1-60,-30,z+112,{r:8});c.cyl(['paint',{color:'#2f62b5'}],36,120,x1-60,-30,z+200,{axis:'z',seg:36,bevel:6});for(let i=0;i<9;i++)c.cyl(['paint',{color:'#274f91'}],39,3,x1-60,-30,z+158+i*10,{axis:'z',seg:36,bevel:1});
   for(const s of [-1,1])c.cyl(STEEL,5,16,PICK[0]-27,8,z+s*29,{seg:18,bevel:1.5});
   const st=keep(c.at());H.marks=st.group;for(let i=0;i<8;i++)st.box(['paint',{color:'#cdbb62'}],5,.8,108,x0+60+i*120,.3,z,{r:.3}) }
  /* ---------- the photo eye ---------- */
  { const e=F.part('rpEye'),x=PICK[0]+18,z=PICK[2];for(const s of [-1,1]){e.box(STEEL,16,52,4,x,4,z+s*78,{r:1});e.box(['plastic',{color:'#e0681e',rough:.4}],22,30,18,x,26,z+s*88,{r:3});e.cyl(['glass',{}],7,3,x,26,z+s*78.5,{axis:'z',seg:24,bevel:.6});e.wire(BLACK,[V(x,12,z+s*92),V(x+10,-30,z+s*96),V(x+40,-60,z+s*84)],3,{seg:8})}
   lit.eye=glow('#ffb020','#6d5a35');e.cyl(lit.eye,4,4,x,43,z+88,{seg:16,bevel:1});
   const b=keep(e.at());H.beam=b.group;b.cyl(new T.MeshBasicMaterial({color:'#ff3b2e',transparent:true,opacity:.6,depthWrite:false}),1.6,156,x,26,z,{axis:'z',seg:8,bevel:0});
   const t=keep(F.part('rpTape'));S.tape=t.group;t.box(['cloth',{color:'#e7dfc2'}],24,20,2,x,26,z+76.5,{r:.6,rot:[0,0,.12]}) }
  /* ---------- a sensor post that stands beside the way ---------- */
  { const p=keep(F.part('rpPost'));S.post=p.group;p.box(PAINT,70,8,26,PICK[0],FLOOR+4,POST.z+8,{r:2});p.cyl(YEL,POST.r,POST.top-FLOOR,PICK[0],(POST.top+FLOOR)/2,POST.z+4,{seg:28,bevel:4});for(let i=0;i<4;i++)p.cyl(BLACK,POST.r+.4,14,PICK[0],POST.top-18-i*32,POST.z+4,{seg:28,bevel:.4}) }
  /* ---------- the tray on its stand ---------- */
  { const t=F.part('rpTray'),cx=TRAY[0]+PITCH,cz=TRAY[2]+PITCH/2;t.box(PAINT,420,14,330,cx,-23,cz,{r:4});for(const a of [-1,1])for(const b of [-1,1]){t.box(PAINT,34,-FLOOR-30,34,cx+a*180,(FLOOR-30)/2,cz+b*135,{r:4});t.cyl(BLACK,22,8,cx+a*180,FLOOR+4,cz+b*135,{seg:24})}for(const b of [-1,1])t.box(PAINT,330,20,20,cx,FLOOR+60,cz+b*135,{r:3});
   t.box(['plastic',{color:'#24506e',rough:.5}],344,15,250,cx,-8,cz,{r:7,s:3});for(const a of [-1,1])t.box(['plastic',{color:'#24506e',rough:.5}],14,12,110,cx+a*174,2,cz,{r:4});
   for(let i=0;i<6;i++){const p=nest(i);t.sleeve(['plastic',{color:'#3a7299',rough:.5}],43,8,6,p[0],3,p[2],{seg:44});t.print(pic(100,100,(g,w)=>text(g,String(i+1),w/2,w/2+4,84,'#e9f3f8',{a:'center',w:900})),30,30,p[0],-.2,p[2],[-PI/2,0,0])}
   for(let i=0;i<3;i++)t.print(pic(260,60,(g,w,h)=>text(g,'COLUMN '+(i+1),w/2,h/2+3,46,'#e9f3f8',{a:'center',w:800})),70,16,TRAY[0]+i*PITCH,-.2,cz+113,[-PI/2,0,0]);
   for(let i=0;i<2;i++)t.print(pic(200,60,(g,w,h)=>text(g,'ROW '+(i+1),w/2,h/2+3,46,'#e9f3f8',{a:'center',w:800})),44,13,TRAY[0]-55,-.2,TRAY[2]+i*PITCH,[-PI/2,0,PI/2]);
   const o=keep(F.part('rpCorner'));S.corner=o.group;o.ring(glow('#ff8a1e','#ff8a1e'),46,3.4,TRAY[0],8,TRAY[2],{thin:10});const ar=(c,rot,len,s,x,z)=>{const a=o.at(TRAY[0],9,TRAY[2],rot);const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,roughness:.4});a.cyl(m,3.4,len,0,46+len/2,0,{seg:14,bevel:.5});a.lathe(m,[[0,26],[10,0,1],[0,0]],0,46+len,0,{seg:22})};ar('#ffd45c',[0,0,-PI/2],38);ar('#5fd0ff',[PI/2,0,0],28) }
  /* ---------- the parts: turned steel, 0.8 kilograms ---------- */
  { const p=F.part('rpPart');H.parts=[];for(let i=0;i<9;i++){const q=keep(p.at());q.lathe(['steel',{color:'#aeb7bc',rough:.3}],[[15,52],[27,52,2],[27,12,2],[PART,12,1.5],[PART,0,1.5],[15,0]],0,0,0,{seg:48});q.cyl(DARK,15,2,0,30,0,{seg:28});H.parts.push({o:q.group,st:'off',x:0})} }
  /* ---------- the PLC desk with the four lamps ---------- */
  { const d=part('rpDesk',6.05,.1,2.1);d.box(GREY,3.9,1.75,.9,0,.95,0,{r:.06});d.box(PAINT,3.7,.12,.75,0,.06,0,{r:.02});d.box(['powder',{color:'#c9d0d2'}],3.72,1.5,.05,0,1.0,.46,{r:.03});
   d.print(pic(1000,90,(g,w,h)=>{text(g,'PLC AND SIGNALS',8,h/2+3,50,'#1c2a32',{w:900});text(g,'Designed by J. A. Orcutt',w-8,h/2+3,28,'#3f4d55',{a:'right'})}),3.5,.315,0,1.56,.49);
   LAMPS.forEach(([n,a,b,c],i)=>{const q=keep(part(n,6.05-1.35+i*.9,1.02,2.59));lens[n]=glow(c);q.box(['powder',{color:'#dfe4e5'}],.82,1.06,.03,0,-.02,0,{r:.03});q.cyl(DARK,.235,.07,0,.17,.04,{axis:'z',seg:40,bevel:.015});q.lathe(lens[n],[[0,.13],[.12,.105,.05],[.19,.02,.02],[.19,0],[0,0]],0,.17,.07,{seg:40,rot:[PI/2,0,0]});
    q.print(pic(330,170,(g,w,h)=>{const [x,y]=a.split(' ');text(g,x,w/2,34,54,'#14212a',{a:'center',w:900});text(g,y,w/2,86,54,'#14212a',{a:'center',w:900});text(g,b,w/2,142,38,'#2e4552',{a:'center'})}),.78,.4,0,-.32,.018)}) }
  /* ---------- the screen ---------- */
  { const d=part('rpScreen',SX,SY,SZ),h=ROWS*RH+HH;d.box(DARK,SW+.3,h+.3,.16,0,h/2,-.1,{r:.06});for(const s of [-1,1]){d.box(PAINT,.2,SY+h-.6,.16,s*2,(h-SY-.6)/2-.2,-.28,{r:.03});d.box(PAINT,.5,.08,1.2,s*2,-SY+.15,-.28,{r:.02})}
   H.head=live(1300,122,(g,w,q)=>{g.fillStyle='#17303d';g.fillRect(0,0,w,q);text(g,H.title,24,q/2+2,54,'#f0f7f9',{w:800});text(g,H.right??(H.t1?'T1':'AUTO')+' '+Math.round(H.k*100)+'%',w-24,q/2+2,54,H.bad?'#ff9187':'#ffd45c',{a:'right',w:900})},{glow:.75});d.print(H.head.m,SW,HH,0,h-HH/2,-.012);
   for(let i=0;i<ROWS;i++){const p=keep(part('rpRow'+(i+1),SX,SY+(ROWS-i-.5)*RH,SZ)),f=live(1300,98,(g,w,q,s)=>paintRow(g,w,q,s),{glow:.8});p.print(f.m,SW,RH-.014,0,0,0);row.push({f,key:'',g:p.group})}
   const t=part('rpTower',SX+SW/2-.25,SY+h+.05,SZ);t.cyl(STEEL,.05,.4,0,.2,0,{seg:16});[['green','#29c763','#143d24'],['amber','#ffad1f','#4d3813'],['red','#ff3a2c','#4d1814']].forEach(([n,c,o],i)=>{lens[n]=glow(c,o);t.cyl(lens[n],.15,.27,0,.55+i*.3,0,{seg:28,bevel:.02});t.cyl(DARK,.16,.035,0,.4+i*.3,0,{seg:28})});t.cyl(DARK,.16,.05,0,1.3,0,{seg:28,bevel:.015}) }
  /* ---------- two things to drag ---------- */
  { const q=keep(part('rpFlag'));H.flag=q.group;q.cyl(STEEL,.025,.7,0,.35,0,{seg:12});q.lathe(['plastic',{color:'#ff8a1e',rough:.4}],[[0,.12],[.11,0,.01],[0,0]],0,0,0,{seg:28,rot:[PI,0,0]});q.box(['plastic',{color:'#ff8a1e',rough:.4}],.62,.4,.04,.29,.62,0,{r:.03});q.print(pic(300,190,(g,w,h)=>text(g,'5th',w/2,h/2+5,130,'#16212b',{a:'center',w:900})),.58,.367,.29,.62,.023);
   const p=keep(part('rpTile'));H.tile=p.group;p.box(['plastic',{color:'#f3b52c',rough:.4}],2.7,.38,.05,0,0,0,{r:.04});p.print(Rig.print(720,96,(g,w,h)=>{g.fillStyle='#fff6dc';g.fillRect(4,4,w-8,h-8);text(g,'SET PAYLOAD  3.2 kg',w/2,h/2+4,60,'#16212b',{a:'center',w:900})}),2.64,.352,0,0,.027) }
 },{scale:1});
 H.group.add(R.group,K);
 /* The two paths are drawn over the gripper, so that nothing hides where they begin. */
 for(const P of [R.pj,R.pl])P.g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.depthTest=false;o.material.transparent=true;o.renderOrder=9}});
 const fence=[];
 R.group.traverse(o=>{if(['raTable','raCtrl','raDisc','raTower'].includes(o.userData.part))o.visible=false;if(o.userData.part==='raFence')fence.push(o)});

 /* ---------- one row of the screen ---------- */
 function paintRow(g,w,h,s){
  g.fillStyle=s.on?(s.bad?'#8f1d1d':'#1f6f7a'):s.i%2?'#0f1c24':'#13232c';g.fillRect(0,0,w,h);if(!s.a&&!s.b)return;
  if(s.on){g.fillStyle=s.bad?'#ff6f61':'#ffd45c';g.fillRect(0,0,14,h)}
  if(s.no){text(g,s.no,62,h/2+3,46,s.on?'#ffd45c':'#8aa3ae',{a:'center',w:800})}
  g.font='800 52px Inter,Arial,sans-serif';const x=112,wa=s.a?g.measureText(s.a).width+24:0;if(s.a)text(g,s.a,x,h/2+3,52,s.hue,{w:800});if(s.b)text(g,s.b,x+(s.tab?Math.max(s.tab,wa):wa),h/2+3,52,'#f4f8f9',{w:700});
  if(s.r)text(g,s.r,w-22,h/2+3,42,s.rc||'#9fc0cc',{a:'right',w:700});
  if(s.bar){g.fillStyle='#2b4350';g.fillRect(890,28,220,h-56);g.fillStyle=s.bc||'#5fd0ff';g.fillRect(890,28,220*Math.min(1,s.bar),h-56)}
  if(s.lamp!==undefined){g.fillStyle=s.lamp?'#38e27f':'#33454e';g.beginPath();g.arc(w-170,h/2,26,0,7);g.fill();text(g,s.lamp?'1':'0',w-100,h/2+3,58,s.lamp?'#fff':'#9fb2bb',{a:'center',w:900})}
 }
 /** What stands on the screen: the program around the line that runs, or a list of its own (H.list). */
 H.draw=()=>{
  const P=H.list||H.prog,top=H.list?0:clamp(H.pc-6,0,Math.max(0,P.length-ROWS));H.top=top;
  row.forEach((r,i)=>{const l=P[top+i];let s={i,a:'',b:''};if(l){if(l.op){const [a,b]=say[l.op](l);s={i,no:l.no??String(top+i+1),a,b:b+(l.off?plus(l.off,H.n):''),hue:l.hue||HUE[l.op],r:l.note??(l.op==='J'||l.op==='L'?(H.notes?(l.r?'BLEND '+l.r:'FINE'):''):''),on:H.pc===top+i,bad:H.bad&&H.pc===top+i,bar:l.bar,bc:l.bc}}else s={i,hue:'#fff',...l}}
   const key=JSON.stringify(s);if(key!==r.key){r.key=key;r.f.set(s)}});
  const h=[H.title,H.right,H.t1,H.k,H.bad].join();if(h!==H.hk){H.hk=h;H.head.set({})}
  const w=W0,on=H.dark?{}:{rpReady:w.ready,rpBusy:w.out?.BUSY,rpGrip:w.gripOK,rpClear:w.out?.CLEAR&&!w.cutClear};for(const [n] of LAMPS)lens[n].emissiveIntensity=(on[n]||H.force?.[n])?1.7:.02;
  lit.eye.emissiveIntensity=w.eye?1.6:.05;H.beam.visible=!w.eye;const t=H.tower||'';for(const n of ['green','amber','red'])lens[n].emissiveIntensity=n===t?1.5:.03;(H.rig||Rig.current?.rig)?.shade()};
 /** The middle of row i (0 is the top one) on the stage. */
 H.rowAt=(i,x=0)=>[SX+x,SY+(ROWS-i-.5)*RH,SZ+.12];

 /* ---------- the belt, the eye, the PLC and the gripper ---------- */
 const spot=p=>p.o.position.set(p.x,0,PICK[2]),byBelt=()=>H.parts.filter(p=>p.st==='belt').sort((a,b)=>a.x-b.x);
 function world(dt){
  const w=W0;w.t+=dt;const q=byBelt();w.eye=w.tape||!!q[0]&&q[0].x<=EYE+.5;w.ready=w.eye&&!w.cutReady;w.run=w.on&&!!w.out.CLEAR&&!w.cutClear&&!w.eye;
  if(w.run){const v=w.v*dt;w.s+=v;let stop=EYE;for(const p of q){p.x=Math.max(Math.min(stop,p.x),p.x-v);spot(p);stop=p.x+GAP*.7}if(w.feed&&(!q.length||q.at(-1).x<1500-GAP*1.6)){const f=H.parts.find(p=>p.st==='off');if(f){f.st='belt';f.x=1500;f.o.visible=true;f.o.rotation.set(0,0,0);spot(f)}}H.marks.position.x=-(w.s%120)}
  H.draw()}
 H.world=world;H.W=W0;
 const grab=()=>{const t=R.tcpNow,p=H.parts.find(p=>p.st==='belt'&&Math.hypot(p.x-t.x,PICK[2]-t.z)<8&&t.y<40)||H.parts.find(p=>p.st==='tray'&&Math.hypot(p.o.position.x-t.x,p.o.position.z-t.z)<8&&t.y<40);return p};
 const jaws=async(c,on)=>{
  const a=H.jaw;if(on){const p=grab();H.jaw=p?27:4;await spend(c,GRIP,t=>R.open(mix(a,H.jaw,Math.min(1,t*1.3))));if(p){p.st='held';R.hold(p.o);H.held=p;W0.gripOK=true}else W0.gripOK=false}
  else{H.jaw=38;const p=H.held;R.hold(null);if(p){p.st='tray';H.held=null}W0.gripOK=false;await spend(c,GRIP,t=>R.open(mix(a,38,Math.min(1,t*1.3))))}
  world(0)};
 /** Let time pass for everything, evenly. f gets 0 to 1. */
 const spend=async(c,s,f)=>{let was=0;await c.go(s*1000/(H.quick||1),t=>{let d=(t-was)*s;was=t;while(d>1e-6){world(Math.min(d,.05));d-=.05}f?.(t)},'line')};
 H.spend=spend;
 const waitFor=async(c,ok,max=8)=>{world(0);for(let s=0;s<max&&!ok();s+=.15)await spend(c,.15);return ok()};
 const IN={'PART READY':()=>W0.ready,'GRIP OK':()=>W0.gripOK};
 /** Run H.prog from line `from` up to and with line `to`. Gives back false when a wait runs out of time. */
 H.run=async(c,{from=0,to=H.prog.length-1,max=8,step=0,path=false}={})=>{
  H.bad=false;for(let i=from;i<=to;i++){const l=H.prog[i];H.pc=i;H.draw();
   if(step){await c.wait(step)}
   if(l.op==='J'||l.op==='L'){
    const M=[],at=[],ev=[];let j=i;for(;;){const m=H.prog[j];M.push(place(m,H.n));at.push(j);if(!m.r||step)break;let x=j+1;while(x<=to&&['O','P','C'].includes(H.prog[x]?.op))x++;if(x>to||!['J','L'].includes(H.prog[x]?.op))break;for(let y=j+1;y<x;y++)ev.push([M.length,y]);j=x}
    const P=plan(R.q,M,{k:H.k,t1:H.t1});let n=0,p0=R.tcpNow.clone(),t0=0;if(path){R.setPath(R[l.op==='J'?'pj':'pl'],Array.from({length:49},(_,z)=>A.tip(P.at(P.T*z/48),A.finger)))}
    await spend(c,P.T,t=>{t*=P.T;while(n<M.length-1&&t>=P.starts[n+1]){n++;for(const [z,y] of ev)if(z===n)now(H.prog[y])}H.pc=at[n];const q=P.at(t),e=A.tip(q,A.finger);if(t-t0>.02){R.v=Math.round(e.distanceTo(p0)/(t-t0)/10)*10;p0=e;t0=t}R.motors=true;R.pose(q,true)});
    R.v=0;R.pose();i=j;continue}
   if(l.op==='G'){await jaws(c,l.on);continue}
   if(l.op==='D'){await spend(c,l.s);continue}
   if(l.op==='W'){const t=H.tower;if(!IN[l.in]()){H.tower='amber';H.draw()}if(!await waitFor(c,IN[l.in],l.max||max)){H.bad=true;H.tower='red';H.right='TIME OUT';H.draw();return false}H.tower=t;H.draw();if(l.in==='GRIP OK')await spend(c,.15);continue}
   now(l);if(l.op==='X'||l.op==='M'||l.op==='T')await spend(c,.35)}
  return true};
 const now=l=>{if(l.op==='O'){W0.out[l.out]=!!l.on}if(l.op==='P'){R.load=l.kg}if(l.op==='C'){H.n++;H.count=H.n}world(0)};
 H.now=now;
 /** Send the arm along one move that is not in the program. */
 H.move=async(c,op,to,v=1000,o={})=>{const P=plan(R.q,[{op,to,v}],{k:H.k,t1:H.t1,...o});await spend(c,P.T,t=>{R.pose(P.at(t*P.T),true)});R.pose()};

 /* ---------- setting things out ---------- */
 const goto=p=>R.pose(A.ik(V(...p),A.aim(),A.finger,[0,-10,10,0,90,0]));
 H.goto=goto;
 const feed=(...x)=>x.forEach((v,i)=>{const p=H.parts.find(p=>p.st==='off');p.st='belt';p.x=v;p.o.visible=true;spot(p)});
 const fill=n=>{for(let i=0;i<n;i++){const p=H.parts.find(p=>p.st==='off'),a=nest(i);p.st='tray';p.o.visible=true;p.o.position.set(a[0],0,a[2])}};
 const take=()=>{const p=H.parts.find(p=>p.st==='off'),t=R.tcpNow;p.st='held';p.o.visible=true;p.o.position.set(t.x,t.y-18,t.z);p.o.quaternion.identity();R.open(27);H.jaw=27;R.hold(p.o);H.held=p;W0.gripOK=true};
 H.take=take;H.fill=fill;H.feed=feed;
 H.attach=r=>{H.rig=r;R.attach(r);r.world.attach(H.flag);r.world.attach(H.tile)};
 /** The corner of step 3 for one blend radius: from the pick, up and across to the tray. */
 H.corner=r=>{const q=A.ik(V(...PICK),A.aim(),A.finger,[0,-10,10,0,90,0]),P=plan(q,[{op:'L',to:up(PICK),v:400,r},{op:'J',to:up(nest(0)),v:1000}]);H.blend=r;H.cornerT=P.T;H.gapNow=gap(P);H.cp=P;return P};
 H.setBlend=r=>{const P=H.corner(r);R.setPath(R.pj,Array.from({length:57},(_,i)=>A.tip(P.at(P.T*i/56),A.finger)));H.prog[1].r=r;H.prog[1].note=r?'BLEND '+r:'FINE';H.right=P.T.toFixed(2)+' s';H.draw()};
 /** The I/O page: what the robot's computer sees on its five wires. */
 H.io=()=>{const w=W0,x=w.cross,a=x?w.gripOK:w.ready,b=x?w.ready:w.gripOK;H.list=[{a:'INPUTS',hue:'#7fd0ff'},{no:'1',a:'PART READY',lamp:!!a},{no:'2',a:'GRIP OK',lamp:!!b},{a:'OUTPUTS',hue:'#e6d7ff'},{no:'1',a:'GRIP CLOSE',lamp:!!w.gripOut},{no:'2',a:'ROBOT BUSY',lamp:!!w.out.BUSY},{no:'3',a:'ROBOT CLEAR',lamp:!!w.out.CLEAR}].map(l=>({hue:'#fff',...l}));H.draw()};
 /** The time page. */
 H.clock=v=>{const p=PROG.time(v),t=times(p),sum=t.reduce((a,b)=>a+b,0);H.prog=p;p.forEach((l,i)=>{l.bar=t[i]/4.3;l.note=t[i].toFixed(2)+' s';l.bc=t[i]>2?'#ff8d84':'#5fd0ff'});H.right=sum.toFixed(2)+' s';H.draw();return sum};
 H.sort=()=>{H.list=null;H.draw()};
 const BUILD=[['MOVE JOINT','ABOVE PICK',1],['MOVE LINEAR','DOWN TO PICK',2],['SET OUTPUT','GRIP = CLOSE',3],['WAIT INPUT','GRIP OK',4],['MOVE LINEAR','UP FROM PICK',5],['MOVE JOINT','ABOVE TRAY',6],['MOVE LINEAR','DOWN TO TRAY',7],['SET OUTPUT','GRIP = OPEN',8]],MIX=[3,0,6,2,7,1,5,4],CO={'MOVE JOINT':HUE.J,'MOVE LINEAR':HUE.L,'SET OUTPUT':HUE.O,'WAIT INPUT':HUE.W};
 /** The rows of step 2 in the right order, as names of parts. */
 H.choose=n=>{const i=+n.slice(5)-1;H.list[i].no=String(BUILD[MIX[i]][2]);H.list[i].on=true;H.draw()};
 H.scene=(name,o={})=>{
  R.scene('joints');R.hide();R.with('finger');R.frame='JOINT';R.v=0;H.held=null;
  for(const p of H.parts){p.st='off';p.o.visible=false;p.o.position.set(0,0,0);p.o.quaternion.identity()}
  for(const n in S)S[n].visible=false;H.flag.visible=H.tile.visible=false;R.S.raFallen.visible=false;R.front.visible=false;for(const o of fence)o.visible=name!=='blend';/* step 3 looks in from the side */
  Object.assign(W0,{t:0,s:0,v:BELT,on:true,feed:true,out:{CLEAR:true,BUSY:false},gripOK:false,gripOut:false,tape:false,cutClear:false,cutReady:false,cross:false,eye:false,ready:false,run:false});
  Object.assign(H,{prog:[],list:null,pc:-1,n:0,count:0,k:1,t1:false,bad:false,right:undefined,title:'PROGRAM PICK_TRAY',notes:false,tower:'green',dark:false,force:null,quick:1,jaw:38,blend:0});
  R.open(38);R.load=FACTS.gripper;H.marks.position.x=0;goto(HOMEAT);
  const f={
   read(){H.prog=PROG.read();goto(PICK);H.pc=2;feed(520,650,780,910,1040);W0.on=false},
   build(){H.title='PUT THE LINES IN ORDER';H.right='';H.list=MIX.map(i=>({a:BUILD[i][0],b:BUILD[i][1],hue:CO[BUILD[i][0]],no:'·'}));feed(520,650,780,910);W0.on=false},
   blend(){H.prog=PROG.read().slice(5,7);H.prog.unshift({op:'X',a:'THE CORNER',b:'',no:'',hue:'#9fc0cc'});H.title='CORNER AT ABOVE PICK';S.post.visible=true;goto(PICK);take();H.setBlend(o.r||0);feed(680,810,940);W0.on=false},
   wait(){H.prog=PROG.wait();goto(up(nest(0)));feed(o.x||1050,1250);W0.v=150;fill(0)},
   shake(){H.prog=PROG.full();feed(900,1030,1160);H.dark=true;H.tower='';W0.out.CLEAR=false},
   missing(){H.prog=PROG.full();fill(1);H.n=1;goto(up(nest(0)));H.pc=0;feed(700,830,960);W0.cutClear=true;H.tower='amber'},
   io(){H.title='INPUTS AND OUTPUTS';H.right='TEST';H.t1=true;H.tower='amber';W0.cross=true;feed(520,650,780);world(0);H.io();return},
   tray(){H.prog=PROG.full();fill(4);H.n=4;H.count=4;goto(up(nest(3)));S.corner.visible=true;H.flag.visible=true;H.flag.position.copy(A.at(760,60,300));feed(520,650,780);H.title='COUNT = 4';H.right='NEXT: PART 5';H.list=[{},{},{},{a:'COLUMN',b:'= COUNT MOD 3',hue:'#ffd45c'},{a:'ROW',b:'= WHOLE (COUNT / 3)',hue:'#5fd0ff'},{a:'X OFFSET',b:'= COLUMN × 100',hue:'#ffd45c'},{a:'Y OFFSET',b:'= ROW × 100',hue:'#5fd0ff'},{a:'MOVE LINEAR',b:'TRAY + (X, Y)',hue:HUE.L}]},
   empty(){H.prog=PROG.empty();H.prog.push({op:'X',a:'A',b:'GO TO THE TRAY ANYWAY',no:'',hue:'#ffd45c'},{op:'X',a:'B',b:'JUMP TO LINE 1, NEVER STOP',no:'',hue:'#ffd45c'},{op:'X',a:'C',b:'GO HOME, CALL A PERSON',no:'',hue:'#ffd45c'});W0.tape=true;S.tape.visible=true;W0.on=false;feed(760,890,1020);goto(up(PICK));R.open(4);H.jaw=4;H.pc=6;H.right='TRY 3';H.tower='amber'},
   load(){H.prog=PROG.load();goto(PICK);feed(650,780,910);take();H.pc=3;H.tile.visible=true;H.tile.position.set(5.75,2.75,-2.2);W0.on=false;R.load=2.4;H.title='WHERE DOES IT GO?';H.right=''},
   first(){H.title='FIRST RUN: CHOOSE THE ORDER';H.right='';H.list=[['EVERYBODY OUT, GATE SHUT',''],['AUTO, FULL SPEED',''],['T1, ONE LINE AT A TIME',''],['AUTO, 25% SPEED',''],['T1, THE WHOLE PROGRAM','']].map(([a])=>({a,hue:'#fff',no:'·'}));feed(520,650,780);W0.on=false;H.tower='amber'},
   time(){H.title='TIME OF EACH LINE';H.clock(o.v||40);goto(up(nest(0)));feed(520,650,780);W0.on=false},
   stop(){H.prog=PROG.full();fill(3);H.n=3;H.count=3;goto(nest(3));take();R.pose();H.pc=11;H.t1=true;H.k=.25;H.bad=true;H.right='STOPPED';H.tower='red';feed(520,650,780);W0.out.BUSY=true;W0.on=false;const a=R.tcpNow.clone(),h=A.ik(V(...HOMEAT),A.aim(),A.finger,R.q);R.setPath(R.pj,R.jointPath(R.q,h));R.setPath(R.pl,Array.from({length:13},(_,i)=>a.clone().lerp(V(...up(nest(3))),i/12)))},
   note(){H.prog=PROG.time(150);goto(HOMEAT);H.prog[5].note='150 mm/s';H.pc=5;H.right='CHANGED';fill(6);feed(520,650,780);W0.on=false}
  }[name];f?.();if(H.pc>=0||H.prog.length)H.draw();world(0);R.pose();if(name==='io')H.io();return H};
 /** The note of the last step. */
 H.note=()=>{H.title='NOTE FOR THE NEXT PERSON';H.right='';H.pc=-1;H.list=[['PROGRAM','PICK_TRAY, REV B'],['CHANGED','LINE 6, 40 TO 150 mm/s'],['WHY','SLOWEST LINE, 4.07 s'],['TESTED','T1, THEN 25%, THEN 100%'],['PAYLOAD','3.2 kg WITH PART'],['HOME','CLEAR OF BELT AND TRAY'],['BACKUP','REV A AND REV B SAVED'],['DESIGNED BY','J. A. ORCUTT']].map(([a,b],i)=>({a,b,hue:i===7?'#9fc0cc':'#ffd45c',tab:390}));H.draw()};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 ...Object.fromEntries(Array.from({length:ROWS},(_,i)=>['rpRow'+(i+1),['Row '+(i+1)+' on the screen','One line. The robot reads from top to bottom.']])),
 rpBelt:['Conveyor','It brings one part at a time to the two stop pins.'],rpEye:['Photo eye','A part breaks its beam. Then PART READY comes on.'],rpTape:['Tape on the lens','The eye thinks that a part is there.'],rpPost:['Sensor post','It stands beside the way of the robot.'],rpTray:['Tray','Two rows and three columns, 100 millimeters apart.'],rpCorner:['Taught corner','The only place of the tray that was taught.'],rpPart:['Part','Turned steel, 0.8 kilograms.'],rpDesk:['PLC desk','The PLC runs the belt and talks to the robot.'],
 rpReady:['Lamp PART READY','The PLC says: a part stands at the eye.'],rpBusy:['Lamp ROBOT BUSY','The robot says: I am working on a part.'],rpGrip:['Lamp GRIP OK','The gripper says: I hold a part.'],rpClear:['Lamp ROBOT CLEAR','The robot says: my arm is out of the way of the belt.'],
 rpScreen:['Program screen','It shows what the pendant shows, only bigger.'],rpTower:['Light tower','Green runs, amber waits, red is stopped.'],rpFlag:['Flag for part 5','Put it where the fifth part goes.'],rpTile:['Line: SET PAYLOAD','It tells the robot how much it carries now.']});
})();
