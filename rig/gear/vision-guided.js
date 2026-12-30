/* The vision guided cell of the lesson "Let the robot see": the robot of rig/gear/robot-arm.js, a camera with two bar lights on a post, a dark mat with loose parts, a bin, a belt with an encoder, and a big screen.
   Rig.Gear['vision-guided']() gives back {group, scene(name,how)}. Load kit.js and robot-arm.js first.

   The camera picture on the screen is worked out, not painted. eye() is a pinhole camera 900 mm above the mat. Every part is put through it with its true place, turn, tilt and height:
     a point at height h looks 900/(900-h) times as far from the middle as it is. So a tall part really shifts, a tilted dot plate really looks tilted, and a camera that was bumped really moves the picture
     H.shoot()    takes a picture: it keeps the place of every part of that moment. The robot may then move in
     H.screen()   draws the picture that was taken, with what the program found
   Places are in millimeters in the robot's frame F: x away from the base, y up, z toward the viewer. On the screen, X runs to the right and Y runs up. A turn counts from X, against the clock.
   The sizes, scores, counts and speeds belong to this training cell.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live}=Rig.Kit,A=Rig.RobotArm,U=1/160;
const FACTS={camH:900,tall:100,seen:180,real:160,picture:5000,now:8000,perMm:20,belt:200,arm:.5,ahead:250,turn:35,grip:45};
Rig.VisionGuided=FACTS;
const CH=FACTS.camH,CX=580,FOV=480,TRAY=[405,8,318],PARK=[58,-25,25,0,90,0],LINE=780;
const PAINT=['powder',{color:'#3b464d'}],ALU=['aluminum',{color:'#cfd4d7'}],STEEL=['steel',{color:'#b9c0c4',rough:.32}],DARK=['plastic',{color:'#20282d',rough:.45}],YEL=['powder',{color:'#e9b91d'}],BLACK=['rubber',{color:'#1b1f22'}],ORANGE=['plastic',{color:'#ee7a1a',rough:.4}],ZINC=['steel',{color:'#c9cfd2',rough:.36}];
const pic=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});

/* ---------- three kinds of parts, as outlines: u along the part, v across ---------- */
const arc=(u,v,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const f=a+(b-a)*i/n;return[u+Math.cos(f)*r,v+Math.sin(f)*r]});
const PHI=Math.acos((36-22)/105);
const SHAPE={
 link:{pts:[...arc(60,0,22,-PHI,PHI,12),...arc(-45,0,36,PHI,2*PI-PHI,22)],holes:[[-45,0,18],[60,0,9]],t:12,w:30.5},
 bar:{pts:[...arc(52,0,24,-PI/2,PI/2,14),...arc(-52,0,24,PI/2,PI*1.5,14)],holes:[[-52,0,10],[52,0,10]],t:12,w:24.5},
 ring:{pts:arc(0,0,33,0,2*PI*31/32,31),holes:[[0,0,14]],t:14,w:33.5}};
const circle=(u,v,r,n=20)=>Array.from({length:n},(_,i)=>[u+Math.cos(i/n*2*PI)*r,v+Math.sin(i/n*2*PI)*r]);
/** The outer line around a cloud of points. */
function hull(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=l=>{const s=[];for(const q of l){while(s.length>1&&x(s.at(-2),s.at(-1),q)<=0)s.pop();s.push(q)}s.pop();return s};return[...h(p),...h(p.slice().reverse())]}
/** The camera. cam: how far it stands from where it should, dx, dz, and x for the place it looks at. Gives back a function from a place to a dot of the picture. */
const eye=(X,Y,W,H,cam={})=>{const S=W/FOV,cx=(cam.x??CX)+(cam.dx||0),cz=cam.dz||0,c=Math.cos(cam.yaw||0),s=Math.sin(cam.yaw||0);return p=>{const k=CH/(CH-p.y),u=(p.x-cx)*k,v=(p.z-cz)*k;return[X+W/2+(u*c-v*s)*S,Y+H/2+(u*s+v*c)*S]}};
const poly=(g,p,fill,line,w=3)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}};
const place=(x,z,turn,y=0,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx*RAD,turn*RAD,rz*RAD,'YXZ')),V(1,1,1));
const heat=h=>{const t=clamp(h/150,0,1),c=[[28,46,120],[24,140,170],[70,190,90],[240,200,50],[225,60,40]],i=Math.min(3,Math.floor(t*4)),f=t*4-i;return`rgb(${c[i].map((v,j)=>Math.round(mix(v,c[i+1][j],f))).join()})`};
/** One part in the picture. */
function drawPart(g,see,kind,m,o={}){
 const s=SHAPE[kind],t=o.t||s.t,at=(l,y)=>l.map(([u,v])=>V(u,y,-v).applyMatrix4(m)),top3=at(s.pts,t),top=top3.map(see),low=at(s.pts,0).map(see),b=o.bright??1,gray=(v,w=0)=>`rgb(${Math.round(v*b)},${Math.round(v*b+w)},${Math.round(v*b+w)})`;
 if(o.heat){const mid=V(0,t,0).applyMatrix4(m),c=see(mid);poly(g,hull([...top,...low]),'#0b1730');top3.forEach((p,i)=>{const n=(i+1)%top.length,f=heat((p.y+top3[n].y+mid.y)/3);poly(g,[top[i],top[n],c],f,f,1.5)});for(const h of s.holes)poly(g,at(circle(...h),t).map(see),'#0b1730');return top}
 g.save();g.translate(5,7);poly(g,hull([...top,...low]),`rgba(0,0,0,${.35*b})`);g.restore();
 poly(g,hull([...top,...low]),gray(96));poly(g,top,gray(196,4),gray(232),2);for(const h of s.holes){poly(g,at(circle(...h),t).map(see),gray(58));if(t<40)poly(g,at(circle(h[0],h[1],h[2]*.93),0).map(see),gray(34))}
 return top}
const label=(g,s,x,y,px,c,bg='#0d171de0')=>{g.font=`800 ${px}px Inter,Arial,sans-serif`;const w=g.measureText(s).width+px*.7;g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y-px*.72,w,px*1.44,px*.3);g.fill();text(g,s,x,y+px*.05,px,c,{a:'center',w:800})};

/* ---------- the dot plate ---------- */
const PL={a0:-12,a1:128,b:70};
/** A pose for the plate: the place of the tool point, its pitch, yaw and roll. */
const hand=(x,y,z,pitch=0,yaw=0,roll=0)=>({p:V(x,y,z),R:A.aim(pitch,yaw).multiply(new T.Matrix4().makeRotationX(roll*RAD))});
const SETS={
 A:[hand(480,300,-45),hand(560,300,-45),hand(480,300,45),hand(560,300,45)],
 B:[hand(490,260,-28,18,14,16),hand(545,300,12,-16,-22,-14),hand(480,390,30,-20,26,18),hand(555,300,-30,20,-30,-20)],
 C:[hand(520,300,0),hand(522,300,2),hand(519,301,-2),hand(521,300,1)]};
function drawPlate(g,see,h,b=1){const pt=(a,t,q)=>V(a,t,q).applyMatrix4(h.R).add(h.p),c=v=>`rgb(${v*b|0},${v*b|0},${v*b|0})`;
 poly(g,[[-190,-40],[-20,-40],[-20,40],[-190,40]].map(([a,q])=>see(pt(a,20,q))),c(52));poly(g,[[-60,-18],[4,-18],[4,18],[-60,18]].map(([a,q])=>see(pt(a,14,q))),c(120));
 poly(g,[[PL.a0,-PL.b],[PL.a1,-PL.b],[PL.a1,PL.b],[PL.a0,PL.b]].map(([a,q])=>see(pt(a,3,q))),c(238),c(150),2);
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){const a=20+i*22,q=-44+j*22;poly(g,circle(a,q,(i===0&&j===0)?8.5:5.5,14).map(([s,r])=>see(pt(s,3,r))),c(20))}}

const PW=3.4,PH=2.76,RW=2.25,RH=PH/6,HH=.44,X0=2.68,Y0=3.1,SZ=-3.6,FLOOR=-256;

G['vision-guided']=()=>{
 const R=G['robot-arm'](),H={R,group:new T.Group(),items:{},rows:[],title:'',mode:'cam',found:{},limit:0,cam:{},bright:1,miss:0},S={},keep=q=>{q.group.userData.keep=true;return q},O0=A.at(0,0,0),row=[],mm=q=>{const s=q.at();s.group.scale.setScalar(U);return s};
 const glow=(c,e=.5)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.35}),clear=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),lamp=new T.MeshStandardMaterial({color:'#f4f7f5',emissive:'#eaf6ff',emissiveIntensity:1.3,roughness:.4});
 const K=Rig.gear((k,part)=>{
  const F=keep(k.at(O0.x,O0.y,O0.z));F.group.scale.setScalar(U);H.F=F.group;const sta=n=>{const q=keep(F.part(n));S[n]=q.group;return q};
  /* ---------- mat, tray, taught place ---------- */
  { const m=sta('vgMat');m.box(['rubber',{color:'#23292d'}],480,3,400,CX,-1.4,0,{r:1});m.print(pic(200,200,(g,w)=>{g.strokeStyle='#eef2f2';g.lineWidth=18;g.beginPath();g.moveTo(w/2,14);g.lineTo(w/2,w-14);g.moveTo(14,w/2);g.lineTo(w-14,w/2);g.stroke()}),30,30,CX+200,.4,-155,[-PI/2,0,0]);
   const t=sta('vgTray'),P=['plastic',{color:'#24506e',rough:.5}];t.box(P,220,6,150,TRAY[0],4,TRAY[2],{r:2});for(const s of [-1,1]){t.box(P,220,24,6,TRAY[0],14,TRAY[2]+s*75,{r:2});t.box(P,6,24,150,TRAY[0]+s*110,14,TRAY[2],{r:2})}
   const p=sta('vgTaught'),f=pic(900,420,(g,w,h)=>{g.strokeStyle='#ffd45c';g.lineWidth=9;g.setLineDash([26,18]);g.beginPath();SHAPE.link.pts.forEach(([u,v],i)=>{const x=w/2+u*4.4,y=h/2-v*4.4;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.stroke()});p.print(f,204.5,95.5,0,.9,0,[-PI/2,0,0]) }
  /* ---------- the parts ---------- */
  { const item=(id,name,kind,m=ZINC,t)=>{const q=sta(name===id?name:id);q.group.userData.part=name;const s=SHAPE[kind];q.plate(m,s.pts,t||s.t,0,(t||s.t)/2,0,{rot:[-PI/2,0,0],bevel:1.2,holes:s.holes,curve:7});H.items[id]={id,o:q.group,kind,t:t||s.t,w:s.w}};
   for(let i=1;i<=5;i++)item('l'+i,'vgLink','link');item('vgTall','vgTall','link',['aluminum',{color:'#c8ced2'}],FACTS.tall);item('vgRing','vgRing','ring');item('vgBar','vgBar','bar');
   for(const n of ['A','B','C'])item('vgBin'+n,'vgBin'+n,'link');for(let i=1;i<=5;i++)item('r'+i,'vgBinRest','link',['steel',{color:'#a4acb0',rough:.45}]) }
  /* ---------- the bin ---------- */
  { const b=sta('vgBin'),P=['plastic',{color:'#2c5f86',rough:.5}];b.box(P,372,6,282,CX,3,0,{r:2});for(const s of [-1,1]){b.box(P,372,130,7,CX,68,s*138,{r:2});b.box(P,7,130,276,CX+s*182,68,0,{r:2});b.box(P,384,9,16,CX,131,s*140,{r:3});b.box(P,16,9,284,CX+s*184,131,0,{r:3});for(let i=-2;i<3;i++)b.box(P,8,112,5,CX+i*76,66,s*143,{r:1.5})} }
  /* ---------- the camera on its post ---------- */
  { const c=keep(F.at());H.stand=c.group;const p=keep(c.part('vgPost'));H.post=p.group;p.box(PAINT,150,12,150,0,FLOOR+6,-476,{r:3});p.box(ALU,56,1236,56,0,FLOOR+624,-476,{r:4});for(const s of [-1,1]){p.box(['aluminum',{color:'#8d969c'}],8,1220,2,0,FLOOR+624,-476+s*28.4,{r:.5});p.box(['aluminum',{color:'#8d969c'}],2,1220,8,s*28.4,FLOOR+624,-476,{r:.5})}
   p.box(ALU,50,50,560,0,1002,-206,{r:4});p.box(['aluminum',{color:'#8d969c'}],2,8,540,25.6,1002,-206,{r:.5});p.box(PAINT,70,110,14,0,975,-440,{r:3});p.box(ALU,430,24,24,0,1040,-60,{r:3});p.wire(BLACK,[V(20,985,10),V(38,1034,-40),V(34,1036,-300),V(36,1010,-452),V(38,600,-446),V(38,FLOOR+30,-446)],5,{seg:8});
   const l=keep(c.part('vgLight'));for(const s of [-1,1]){l.box(PAINT,34,30,330,s*200,1012,-20,{r:4,rot:[0,0,s*.32]});l.box(lamp,24,4,312,s*195,996,-20,{r:1,rot:[0,0,s*.32]})}
   const cl=keep(c.part('vgClamp'));cl.box(ORANGE,84,62,62,0,1000,0,{r:6});cl.box(DARK,6,40,64,43,1000,0,{r:1});const h=keep(cl.at(48,1008,0));H.lever=h.group;h.cyl(STEEL,9,22,8,0,0,{axis:'x',seg:18,bevel:2});h.box(ORANGE,14,86,18,22,34,0,{r:5});
   const m=keep(c.part('vgCam',0,CH,0));H.camera=m.group;m.box(['aluminum',{color:'#39434a'}],62,74,58,0,44,0,{r:5});for(let i=0;i<5;i++)m.box(['aluminum',{color:'#2b3338'}],64.5,3,60.5,0,24+i*11,0,{r:.8});m.cyl(DARK,24,34,0,-8,0,{seg:44,bevel:3});m.cyl(['aluminum',{color:'#59646b'}],26,8,0,0,0,{seg:44,bevel:1.5});m.cyl(['glass',{}],18,3,0,-25,0,{seg:36,bevel:1});m.cyl(STEEL,10,16,0,88,0,{seg:20,bevel:1});m.print(pic(200,80,(g,w,h)=>text(g,'CAM 1',w/2,h/2+3,56,'#e8eef0',{a:'center',w:800})),50,20,0,70,29.4) }
  /* ---------- the belt with its encoder ---------- */
  { const c=sta('vgBelt'),x0=330,x1=1090,m=(x0+x1)/2,w=x1-x0;for(const s of [-1,1]){c.box(ALU,w,44,14,m,-26,s*66,{r:3});for(const x of [400,1010]){c.box(ALU,28,-FLOOR-48,28,x,(FLOOR-48)/2,s*52,{r:4});c.cyl(BLACK,20,8,x,FLOOR+4,s*52,{seg:24})}}
   c.box(['rubber',{color:'#23292d'}],w-20,5,112,m,-2.5,0,{r:2});c.box(['rubber',{color:'#1c2124'}],w-20,5,112,m,-46,0,{r:2});c.box(['galv',{}],w-60,3,112,m,-8,0,{r:1});for(const x of [x0+22,x1-22]){c.cyl(STEEL,20,116,x,-24,0,{axis:'z',seg:30,bevel:2});c.cyl(STEEL,7,156,x,-24,0,{axis:'z',seg:16,bevel:1})}for(const x of [400,1010])c.box(ALU,22,22,90,x,FLOOR+70,0,{r:3});
   c.box(PAINT,90,70,66,x1-60,-30,-112,{r:8});c.cyl(['paint',{color:'#2f62b5'}],36,110,x1-60,-30,-196,{axis:'z',seg:36,bevel:6});
   c.print(pic(2100,170,(g,w,h)=>{g.fillStyle='#f3f1e6';g.fillRect(0,0,w,h);const k=2000/400;for(let i=0;i<=40;i++){const x=w-50-i*10*k,b=i%5===0;g.fillStyle='#16212b';g.fillRect(x-2.5,0,5,b?62:34);if(b)text(g,String(i*10),x,112,70,'#16212b',{a:'center',w:800})}}),420,34,LINE-200,-24,73.6);
   const st=keep(c.at());H.marks=st.group;for(let i=0;i<6;i++)st.box(['paint',{color:'#8d8653'}],4,.8,108,x0+50+i*120,.3,0,{r:.3});
   const e=keep(c.part('vgEncoder'));e.box(PAINT,60,8,44,960,2,92,{r:2});e.box(PAINT,10,60,44,990,28,92,{r:2});e.cyl(DARK,29,44,960,33,94,{axis:'z',seg:40,bevel:4});e.cyl(['paint',{color:'#d8a514'}],29.6,8,960,33,84,{axis:'z',seg:40,bevel:1});e.wire(BLACK,[V(960,60,100),V(984,84,104),V(1030,50,110),V(1040,-50,100)],4,{seg:8});
   const wh=keep(e.at(960,33,50));H.wheel=wh.group;wh.cyl(ALU,29,12,0,0,0,{axis:'z',seg:40,bevel:1});wh.sleeve(BLACK,32.5,12,4,0,0,0,{axis:'z',seg:44});for(let i=0;i<4;i++){const a=i*PI/2+.4;wh.cyl(DARK,5,13,Math.cos(a)*17,Math.sin(a)*17,0,{axis:'z',seg:16,bevel:.5})}wh.cyl(STEEL,6,50,0,0,20,{axis:'z',seg:18,bevel:1});
   const f=sta('vgMark');f.cyl(ORANGE,3.5,70,0,46,82,{seg:14,bevel:1});f.lathe(ORANGE,[[0,16],[10,0,1],[0,0]],0,12,82,{seg:24,rot:[PI,0,0]});f.box(ORANGE,54,30,4,0,94,82,{r:3});f.print(pic(260,140,(g,w,h)=>text(g,'PICK',w/2,h/2+4,92,'#16212b',{a:'center',w:900})),50,27,0,94,84.4) }
  /* ---------- the line of sight, the ghost of the gripper ---------- */
  { const r=sta('vgRay');H.ray=[0,1].map(i=>{const q=keep(r.at());const o=q.cyl(clear(i?'#5fe39a':'#ffb255',.85),2.2,1,0,.5,0,{seg:8,bevel:0});o.castShadow=false;return q.group});
   const g=sta('vgGhost'),m=clear('#ff3b2e',.5);for(const s of [-1,1])g.box(m,34,62,12,0,31,s*44,{r:3});g.box(m,62,52,136,0,96,0,{r:6});
   const b=sta('vgGhostOk'),n=clear('#38e27f',.42);for(const s of [-1,1])b.box(n,34,62,12,0,31,s*44,{r:3});b.box(n,62,52,136,0,96,0,{r:6}) }
  /* ---------- four frames ---------- */
  { const tri=(n,s,x,y,z)=>{const q=sta(n);q.group.position.set(x,y,z);[['#ff5b4d',[0,0,-PI/2]],['#45d06d',[-PI/2,0,0]],['#4d9dff',[0,0,0]]].forEach(([c,r])=>{const a=q.at(0,0,0,r),m=glow(c,.55);m.depthTest=false;m.transparent=true;for(const o of [a.cyl(m,6,62,0,31,0,{seg:14,bevel:1}),a.lathe(m,[[0,26],[14,0,1],[0,0]],0,62,0,{seg:22})])o.renderOrder=8});const b=glow('#ffffff',.3);b.depthTest=false;b.transparent=true;q.ball(b,11,0,0,0,{seg:18}).renderOrder=9;const m=pic(560,150,(g,w,h)=>{g.fillStyle='#101b22f2';g.beginPath();g.roundRect(4,4,w-8,h-8,30);g.fill();text(g,s,w/2,h/2+5,76,'#fff',{a:'center',w:800})});m.depthTest=false;q.print(m,224,60,30,-50,0).renderOrder=10};
   tri('vgFrBase','ROBOT BASE',0,30,215);tri('vgFrCam','CAMERA',0,0,0);tri('vgFrPart','PART',0,0,0);tri('vgFrTool','TOOL',0,0,0);
   H.steps=['#ffb255','#5fd0ff','#5fe39a'].map(c=>{const q=keep(F.at()),m=glow(c,.8);m.depthTest=false;m.transparent=true;const o=q.cyl(m,5,1,0,.5,0,{seg:10,bevel:0});o.renderOrder=7;o.castShadow=false;return q.group}) }
  /* ---------- things to drag. They are built in millimeters and carried in the room ---------- */
  { const c=mm(H.cardK=keep(part('vgCard')));const cross=q=>{q.box(['paper',{color:'#f7f6ef'}],84,2,84,0,1,0,{r:.6});q.print(pic(420,420,(g,w)=>{g.strokeStyle='#16212b';g.lineWidth=10;g.beginPath();g.moveTo(w/2,60);g.lineTo(w/2,w-60);g.moveTo(60,w/2);g.lineTo(w-60,w/2);g.stroke();g.lineWidth=5;g.beginPath();g.arc(w/2,w/2,62,0,7);g.stroke()}),82,82,0,2.3,0,[-PI/2,0,0])};cross(c);H.card=H.cardK.group;const f=sta('vgCardMid');cross(f);
   const q=keep(part('vgFlag'));H.flag=q.group;q.cyl(STEEL,.018,.5,0,.27,0,{seg:12});q.lathe(ORANGE,[[0,.08],[.055,0,.01],[0,0]],0,.08,0,{seg:24,rot:[PI,0,0]});q.box(ORANGE,.4,.24,.03,.19,.42,0,{r:.02});q.print(pic(300,180,(g,w,h)=>text(g,'GRIP',w/2,h/2+5,104,'#16212b',{a:'center',w:900})),.38,.228,.19,.42,.017);
   const l=keep(part('vgCamLoose')),m=mm(l);H.loose=l.group;m.box(['aluminum',{color:'#39434a'}],62,74,58,0,44,0,{r:5});m.cyl(DARK,24,34,0,-8,0,{seg:44,bevel:3});m.cyl(['aluminum',{color:'#59646b'}],26,8,0,0,0,{seg:44,bevel:1.5});m.print(pic(200,80,(g,w,h)=>text(g,'CAM 1',w/2,h/2+3,56,'#e8eef0',{a:'center',w:800})),50,20,0,60,29.4) }
  /* ---------- the screen ---------- */
  { const B=keep(k.at());H.board=B.group;const w=PW+RW+.06,cx=X0+w/2,h=PH+HH,cy=Y0+h/2;B.box(DARK,w+.26,h+.26,.16,cx,cy,SZ-.1,{r:.06});for(const s of [-1,1]){B.box(PAINT,.2,Y0+h-.5,.16,cx+s*2,(Y0+h-.5)/2,SZ-.28,{r:.03});B.box(PAINT,.5,.08,1.2,cx+s*2,.15,SZ-.28,{r:.02})}
   H.head=live(1500,116,(g,W,q)=>{g.fillStyle='#17303d';g.fillRect(0,0,W,q);text(g,H.title,24,q/2+2,58,'#f0f7f9',{w:800});if(H.right)text(g,H.right,W-24,q/2+2,54,'#ffd45c',{a:'right',w:900})},{glow:.75});B.print(H.head.m,w,HH,cx,Y0+PH+HH/2,SZ);
   const p=B.part('vgScreen');H.panel=live(1000,812,(g,W,q)=>panel(g,W,q),{glow:.85});H.small=keep(p.at());H.small.print(H.panel.m,PW,PH,X0+PW/2,Y0+PH/2,SZ);H.panelW=live(1680,812,(g,W,q)=>wide(g,W,q),{glow:.85});H.big=keep(p.at());H.big.print(H.panelW.m,PW+RW+.06,PH,cx,Y0+PH/2,SZ);H.rowG=[];
   for(let i=0;i<6;i++){const r=B.part('vgRow'+(i+1),X0+PW+.06+RW/2,Y0+PH-(i+.5)*RH,SZ),f=live(900,184,(g,W,q,s)=>paintRow(g,W,q,s),{glow:.8});r.print(f.m,RW,RH-.016,0,0,0);row.push({f,key:''});H.rowG.push(r.group)}
   B.print(pic(900,60,(g,W,q)=>text(g,'Designed by J. A. Orcutt',W-10,q/2+2,38,'#93a8b2',{a:'right'})),1.8,.12,X0+w-.95,Y0-.066,SZ-.01) }
 },{scale:1});
 H.group.add(R.group,K);for(const m of [H.panel.m,H.panelW.m,H.head.m,...row.map(q=>q.f.m)])K.traverse(o=>{if(o.isMesh&&o.material===m)o.receiveShadow=false});
 const fence=[];R.group.traverse(o=>{if(['raCtrl','raDisc','raTower'].includes(o.userData.part))o.visible=false;if(o.userData.part==='raFence')fence.push(o);if(o.userData.part==='raTable')H.table=o});
 /* the dot plate sits between the fingers and turns with the last joint */
 { const p=Rig.gear((k,part)=>{const q=keep(part('vgPlate'));q.box(['paint',{color:'#f4f4f0'}],PL.a1-PL.a0,6,PL.b*2,240+(PL.a0+PL.a1)/2,0,0,{r:1});q.print(pic(560,560,(g,w)=>{const s=w/140;g.fillStyle='#16181a';for(let i=0;i<5;i++)for(let j=0;j<5;j++){g.beginPath();g.arc((32+i*22)*s,(26+j*22)*s,((i===0&&j===0)?8.5:5.5)*s,0,7);g.fill()}}),140,140,240+(PL.a0+PL.a1)/2,3.3,0,[-PI/2,0,0])},{scale:1});p.userData.keep=true;R.p6.add(p);H.plate=p }

 /* ---------- one row beside the picture ---------- */
 function fit(g,s,x,y,px,c,max,w=800){g.font=`${w} ${px}px Inter,Arial,sans-serif`;const l=g.measureText(s).width;text(g,s,x,y,l>max?px*max/l:px,c,{w})}
 function paintRow(g,w,h,s){g.fillStyle=s.on?'#1f6f7a':s.a?'#13232c':'#0f1c24';g.fillRect(0,0,w,h);if(!s.a)return;let x=26;
  if(s.k){g.fillStyle='#ffd45c';g.beginPath();g.roundRect(20,30,104,124,20);g.fill();text(g,s.k,72,96,84,'#16212b',{a:'center',w:900});x=150}
  if(s.b!==undefined){fit(g,s.a,x,s.k?56:44,s.k?62:48,s.k?'#fff':'#9fc0cc',w-x-20,s.k?800:700);fit(g,s.b,x,s.k?130:124,s.k?62:82,s.k?'#d5e3e8':s.c||'#fff',w-x-20)}else fit(g,s.a,x,h/2+3,66,s.c||'#fff',w-x-20)}

 /* ---------- the big picture ---------- */
 const back=(g,x,y,w,h,b)=>{const v=n=>`rgb(${n*b|0},${(n+4)*b|0},${(n+7)*b|0})`;g.fillStyle=v(92);g.fillRect(x,y,w,h)};
 /** A camera picture inside a frame. shot: {list:[{kind,t,m,id}],cam,bright,plate,heat,belt} */
 function camera(g,X,Y,W,Hh,s,o={}){const see=eye(X,Y,W,Hh,s.cam),b=s.bright??1;g.save();g.beginPath();g.rect(X,Y,W,Hh);g.clip();back(g,X,Y,W,Hh,b);
  const quad=(x0,x1,z0,z1,y=0)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>see(V(x,y,z))),gr=v=>`rgb(${v*b|0},${v*b|0},${v*b|0})`;
  if(s.belt){poly(g,quad(300,1100,-73,73),gr(190));poly(g,quad(300,1100,-56,56),gr(38))}
  else{poly(g,quad(CX-240,CX+240,-200,200),gr(38));g.lineCap='butt';for(const q of [quad(CX+185,CX+215,-157.5,-152.5),quad(CX+197.5,CX+202.5,-170,-140)])poly(g,q,gr(236))}
  if(s.bin){if(s.heat){poly(g,quad(CX-240,CX+240,-200,200),'#14204a');poly(g,quad(CX-188,CX+188,-144,144,131),heat(131));poly(g,quad(CX-178,CX+178,-134,134,131),'#0f1a3c');poly(g,quad(CX-178,CX+178,-134,134,6),heat(6))}}
  for(const i of s.list.slice().sort((a,c)=>a.y-c.y))i.top=drawPart(g,see,i.kind,i.m,{t:i.t,bright:b,heat:s.heat});
  if(s.plate)drawPlate(g,see,s.plate,b);
  if(o.cross){g.strokeStyle='#ffd45c';g.lineWidth=2.5;g.beginPath();g.moveTo(X+W/2,Y);g.lineTo(X+W/2,Y+Hh);g.moveTo(X,Y+Hh/2);g.lineTo(X+W,Y+Hh/2);g.stroke()}
  if(o.found)for(const i of s.list){const f=o.found[i.id];if(!f)continue;const c=f.c||'#38e27f',n=see(V(0,i.t,0).applyMatrix4(i.m));if(!f.only)poly(g,i.top,null,c,7);if(f.s)label(g,f.s,n[0]+(f.dx||0),n[1]+(f.dy||0),f.px||38,c);else{g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(n[0]-16,n[1]);g.lineTo(n[0]+16,n[1]);g.moveTo(n[0],n[1]-16);g.lineTo(n[0],n[1]+16);g.stroke()}}
  o.over?.(g,see);g.restore();g.strokeStyle='#2f4652';g.lineWidth=3;g.strokeRect(X+1.5,Y+1.5,W-3,Hh-3)}
 const outline=(see,m,t=12,k='link')=>SHAPE[k].pts.map(([u,v])=>see(V(u,t,-v).applyMatrix4(m)));
 function panel(g,W,h){g.fillStyle='#0a1419';g.fillRect(0,0,W,h);const s=H.shot;if(!s)return;
  if(H.mode==='sets'){['A','B','C'].forEach((k,r)=>{const y=8+r*268;g.fillStyle='#ffd45c';g.beginPath();g.roundRect(10,y+88,76,86,16);g.fill();text(g,k,48,y+134,60,'#16212b',{a:'center',w:900});SETS[k].forEach((p,i)=>camera(g,98+i*225,y+42,218,177,{list:[],plate:p}))});return}
  if(s.off){text(g,'NO CAMERA HERE',W/2,h/2,64,'#5d7682',{a:'center',w:800});return}
  camera(g,0,0,W,h,s,{found:H.found,cross:H.cross,over:(q,see)=>{
   if(H.guess){const m=place(H.guess.x,H.guess.z,H.guess.turn);poly(q,outline(see,m),null,'#ff9d2e',7);const a=see(V(-45,12,0).applyMatrix4(m)),b=see(V(95,12,0).applyMatrix4(m));q.strokeStyle='#ff9d2e';q.lineWidth=5;q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke();const z=see(V(H.guess.x+110,12,H.guess.z));q.strokeStyle='#ffd45c';q.setLineDash([14,10]);q.beginPath();q.moveTo(...see(V(H.guess.x,12,H.guess.z)));q.lineTo(...z);q.stroke();q.setLineDash([]);text(q,'X, 0°',z[0]+10,z[1],36,'#ffd45c',{w:800})}
   if(H.touch)for(const t of H.touch){const p=see(V(t.x,2,t.z));q.strokeStyle='#38e27f';q.lineWidth=5;q.beginPath();q.arc(p[0],p[1],30,0,7);q.stroke()}
  }});
  if(H.saved){g.fillStyle='#0d171de6';g.fillRect(0,h-96,W,96);text(g,H.saved,W/2,h-46,46,'#ffd45c',{a:'center',w:800})}}

 /** The wide picture, without lines beside it: two pictures side by side. */
 function wide(g,W,h){const s=H.shot;if(!s||(H.mode!=='two'&&H.mode!=='drift'))return;g.fillStyle='#0a1419';g.fillRect(0,0,W,h);const cap=(t,x,y,p=42)=>text(g,t,x,y,p,'#9fc0cc',{a:'center',w:800}),dot=(q,n,dx,dy)=>{q.fillStyle='#ff9d2e';q.beginPath();q.arc(n[0],n[1],13,0,7);q.fill();label(q,'GRIP',n[0]+dx,n[1]+dy,40,'#ffb255')},grip=m=>V(FACTS.grip,12,0).applyMatrix4(m);
  if(H.mode==='two'){const v=H.old,w=720,k=585;cap('WHEN IT WAS TAUGHT',430,38);cap('NOW',1250,38);camera(g,70,72,w,k,v,{over:(q,see)=>dot(q,see(grip(v.list[0].m)),0,-86)});camera(g,890,72,w,k,s,H.shown?{over:(q,see)=>dot(q,see(grip(s.list[0].m)),130,0)}:{});[[v,70],[s,890]].forEach(([d,x])=>[['X',d.x+' mm'],['Y',d.y+' mm'],['TURN',d.turn+'°']].forEach(([n,t],i)=>{text(g,n,x+8+i*262,700,38,'#9fc0cc',{w:800});text(g,String(t).replace('-','−'),x+8+i*262,758,48,'#fff',{w:800})}));return}
  const t=H.drift,w=560,k=455;cap('SAVED PICTURE',330,34,38);cap('PICTURE OF TODAY',1010,34,38);const p=eye(0,0,w,k,{})(V(CX+200,0,-155)),mark=X=>q=>{q.strokeStyle='#ffd45c';q.lineWidth=3;q.beginPath();q.moveTo(X+p[0],64);q.lineTo(X+p[0],64+k);q.moveTo(X,64+p[1]);q.lineTo(X+w,64+p[1]);q.stroke()};camera(g,50,64,w,k,{...s,cam:{}},{over:mark(50)});camera(g,730,64,w,k,{...s,cam:t},{over:mark(730)});
  cap('THE LAST FOUR PICKS',1490,190,30);text(g,'+',1490,262,90,'#ff4a3d',{a:'center',w:900});cap('is where the',1490,330,38);cap('gripper came down',1490,374,38);
  [0,70,140,250].forEach((a,i)=>{const x=50+i*400,y=540,ww=380,hh=262;g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();g.fillStyle='#262c30';g.fillRect(x,y,ww,hh);const c=Math.cos(a*RAD),n=Math.sin(a*RAD),z=1.45,cx=x+ww/2,cy=y+hh/2,f=([u,v])=>[cx+(u*c-v*n)*z,cy-(u*n+v*c)*z];poly(g,SHAPE.link.pts.map(f),'#c2c8ca');for(const q of SHAPE.link.holes)poly(g,circle(...q).map(f),'#3a4146');const ex=cx-(t.dx||0)*z*1.7,ey=cy-(t.dz||0)*z*1.7;g.strokeStyle='#16212b';g.lineWidth=4;g.beginPath();g.arc(cx,cy,8,0,7);g.stroke();g.strokeStyle='#e02419';g.lineWidth=11;g.beginPath();g.moveTo(ex-26,ey);g.lineTo(ex+26,ey);g.moveTo(ex,ey-26);g.lineTo(ex,ey+26);g.stroke();g.restore()})}

 let rig=null,keyH='';
 /** Lines beside the picture for what the program found, when nothing else stands there. */
 const auto=()=>{if(H.mode!=='cam'||H.extra.heat||H.extra.belt||!H.shot)return[];const l=H.shot.list.filter(i=>H.found[i.id]);if(!l.length)return[];const n=v=>String(Math.round(v)).replace('-','−');return[{a:'X, Y in mm, turn'},...l.slice(0,5).map(i=>{const e=i.m.elements,t=((Math.round(Math.atan2(-e[2],e[0])/RAD)+(i.kind==='bar'?180:360))%(i.kind==='bar'?180:360));return{a:`${n(e[12])}   ${n(-e[14])}   ${i.kind==='ring'?'no turn':t+'°'}`,c:'#5fe39a'}})]};
 H.screen=()=>{const big=H.mode==='two'||H.mode==='drift',rows=H.rows.length?H.rows:auto();H.small.group.visible=!big;H.big.group.visible=big;for(const q of H.rowG)q.visible=!big;(big?H.panelW:H.panel).set({});for(let i=0;i<6;i++){const s=rows[i]||{},key=JSON.stringify(s);if(key!==row[i].key){row[i].key=key;row[i].f.set(s)}}const h=H.title+'|'+(H.right||'');if(h!==keyH){keyH=h;H.head.set({})}(rig||Rig.current?.rig)?.shade()};
 /** Take a picture of what lies there now. */
 H.shoot=(o={})=>{const l=[];for(const i of Object.values(H.items))if(i.o.visible&&!i.held){i.o.updateMatrix();l.push({id:i.id,kind:i.kind,t:i.t,m:i.o.matrix.clone(),y:i.o.position.y})}H.shot={list:l,cam:{...H.cam},bright:H.bright,...H.extra,...o};H.screen()};
 const put=(id,x,z,turn=0,y=0,rx=0,rz=0)=>{const o=H.items[id].o;o.visible=true;o.rotation.order='YXZ';o.position.set(x,y,z);o.rotation.set(rx*RAD,turn*RAD,rz*RAD);o.scale.setScalar(1);return o};H.put=put;
 const RR=turn=>{let y=(turn+90)%180;if(y>90)y-=180;return A.aim(90,y)};H.RR=RR;
 const span=(g,a,b)=>{const d=b.clone().sub(a),l=d.length();g.visible=l>.5;g.position.copy(a);g.scale.set(1,Math.max(l,.1),1);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};H.span=span;
 H.lens=()=>V((H.stand.position.x||CX),CH-20,0);

 /* ---------- what the robot does ---------- */
 H.over=(c,x,z,turn=0,h=190,v=520)=>R.J(c,R.to([x,h,z],RR(turn)),{v,draw:false});
 H.park=async(c,v=620)=>{await R.J(c,PARK,{v,draw:false})};
 /** Take a part. x, z and turn are what the program believes. off: how far that is from the truth is seen in the picture. */
 H.take=async(c,id,o={})=>{const i=H.items[id],p=i.o.position,x=o.x??p.x,z=o.z??p.z,turn=o.turn??i.o.rotation.y/RAD,y=o.y??p.y+i.t-9,h=o.h??Math.max(190,y+110),r=RR(turn);R.open(38);await H.over(c,x,z,turn,h);await R.L(c,[x,Math.max(3,y),z],{v:240,R:r,draw:false});await R.grip(c,38,o.w??i.w);R.hold(i.o);i.held=true;await R.L(c,[x,h,z],{v:300,R:r,draw:false})};
 H.drop=async(c,id,o={})=>{const i=H.items[id],x=o.x??TRAY[0],z=o.z??TRAY[2],r=RR(0),lift=R.tcpNow.y-i.o.position.y,y=Math.max(11,(o.y??8)+lift);await H.over(c,x,z,0,190);await R.L(c,[x,y,z],{v:260,R:r,draw:false});await R.grip(c,o.w??i.w,38);R.hold(null);await R.L(c,[x,190,z],{v:320,R:r,draw:false})};
 H.attach=r=>{rig=r;R.attach(r);for(const o of [H.card,H.flag,H.loose])r.world.attach(o)};

 /* ---------- setting things out ---------- */
 const rowsOf=l=>{H.rows=l.map(x=>x||{})};
 const BIN={A:[718,-10,96,84,0,-62],B:[560,34,18,74,5,4],C:[528,8,118,46,-8,10]};
 H.scene=(name,o={})=>{
  R.scene('joints');R.hide();R.with('finger');R.hold(null);R.pose(PARK);R.open(38);R.front.visible=false;for(const n in R.S)R.S[n].visible=false;
  for(const n in S)S[n].visible=false;for(const i of Object.values(H.items))i.held=false;for(const s of H.steps)s.visible=false;for(const q of [H.card,H.flag,H.loose])q.visible=false;
  Object.assign(H,{title:'CAMERA 1',right:'',mode:'cam',found:{},rows:[],cam:{},bright:1,extra:{},cross:false,guess:null,touch:null,saved:'',shown:false,miss:0,limit:0});
  H.plate.visible=false;H.table.visible=true;H.board.visible=true;H.board.position.set(0,0,0);H.stand.position.set(CX,0,0);H.camera.visible=true;H.camera.position.set(0,CH,0);H.camera.rotation.set(0,0,0);H.lever.rotation.set(0,0,0);lamp.emissiveIntensity=1.3;H.marks.position.x=0;H.wheel.rotation.z=0;for(const f of fence)f.visible=true;S.vgMat.visible=S.vgTray.visible=true;
  const mess=()=>{put('l1',655,48,28);put('l2',470,-105,155);put('l3',690,-120,-62);put('l4',455,92,-78)};
  const f={
   jobs(){H.title='WHICH JOB NEEDS A CAMERA?';put('l1',640,46,24);S.vgTaught.visible=true;S.vgTaught.position.set(600,0,0);rowsOf([{k:'A',a:'One part, made for years.',b:'It lies in a nest.'},{},{k:'B',a:'Six parts, new ones often.',b:'They lie loose.'},{},{k:'C',a:'One part in a nest.',b:'Water sprays on it.'}])},
   mount(){H.title='CAMERA 1';H.right='NO SIGNAL';mess();H.camera.visible=false;H.loose.visible=true;H.loose.rotation.set(0,0,0);H.loose.position.copy(A.at(760,32,300));R.pose([40,-12,18,0,84,0]);H.shot={list:[],off:true};H.screen();return'held'},
   frames(){H.title='WHERE IS THE PART?';put('l1',650,30,32);R.goto([470,230,120],RR(0));const t=R.tcpNow;S.vgFrBase.visible=S.vgFrCam.visible=S.vgFrPart.visible=S.vgFrTool.visible=true;S.vgFrBase.position.set(0,30,215);S.vgFrCam.position.set(CX,CH-40,20);S.vgFrPart.position.set(650,14,30);S.vgFrPart.rotation.set(0,32*RAD,0);S.vgFrTool.position.copy(t)},
   sets(){H.title='THREE SETS OF PICTURES';H.mode='sets';S.vgTray.visible=false;H.plate.visible=true;R.open(3);H.show(SETS.A[0]);rowsOf([{k:'A',a:'Set A'},{},{k:'B',a:'Set B'},{},{k:'C',a:'Set C'}])},
   touch(){H.title='POINTER TEST';H.right='LIMIT 1.0 mm';S.vgTray.visible=false;R.with('pointer');R.open(9);S.vgCardMid.visible=true;S.vgCardMid.position.set(CX,0,0);H.card.visible=true;H.card.rotation.set(0,0,0);H.card.position.copy(A.at(640,0,275));H.touch=[{x:CX,z:0}];rowsOf([{a:'Middle of the mat',b:'0.3 mm',c:'#5fe39a'},{a:'Second place',b:'not tested yet',c:'#ffd45c'}])},
   turn(){put('l1',600,-10,FACTS.turn);H.title='PICTURE IS HELD';H.right='CAMERA 1';rowsOf([{a:'X, right',b:'600.0 mm'},{a:'Y, up',b:'10.0 mm'},{a:'Turn',b:'?',c:'#ffd45c'}]);H.setGuess(0)},
   tall(){H.title='SET UP FOR THE HEIGHT OF THE MAT';put('vgTall',CX+FACTS.real,0,90);H.cross=true;H.found={vgTall:{}};H.setTry(null)},
   offset(){H.mode='two';H.board.position.y=-1.35;H.title='TAUGHT ONCE, USED EVERY TIME';const a=place(560,0,0);H.old={list:[{id:'o',kind:'link',t:12,m:a,y:0}],cam:{},x:560,y:0,turn:0};put('l1',640,30,90);H.extra={x:640,y:-30,turn:90};H.flag.visible=true;H.flag.position.copy(A.at(745,4,140));H.flag.rotation.set(0,0,0)},
   score(){H.title='WHAT THE PROGRAM FOUND';put('l1',455,-95,22);put('l2',668,-112,200);put('l3',470,88,158);put('l4',668,70,62);put('vgRing',688,40,0,12);put('vgBar',560,20,96);H.setLimit(o.v??40)},
   bin(){H.title='3D PICTURE: HEIGHT';H.board.position.y=-1.1;rowsOf([{a:'Red',b:'150 mm',c:'#ff6b57'},{a:'Yellow',b:'110 mm',c:'#f0c832'},{a:'Green',b:'75 mm',c:'#5ad070'},{a:'Blue',b:'floor of the bin',c:'#6f93ff'}]);S.vgBin.visible=true;S.vgMat.visible=true;for(const n in BIN){const b=BIN[n];put('vgBin'+n,b[0],b[1],b[2],b[3],b[4],b[5])}put('r1',480,-70,40,8,4,6);put('r2',660,-78,165,12,-5,-4);put('r3',470,72,-20,22,6,-6);put('r4',640,78,30,28,-6,4);put('r5',590,-40,70,30,6,-8);H.extra={bin:true,heat:true};H.found={vgBinA:{s:'A',px:58,only:1,c:'#fff'},vgBinB:{s:'B',px:58,only:1,c:'#fff'},vgBinC:{s:'C',px:58,only:1,c:'#fff',dx:-34,dy:-92}}},
   belt(){H.title='BELT AND ENCODER';H.right='PICTURE IS HELD';H.table.visible=false;S.vgMat.visible=S.vgTray.visible=false;S.vgBelt.visible=true;S.vgMark.visible=true;H.stand.position.x=LINE;H.board.position.x=.95;for(const q of fence)q.visible=false;R.goto([600,210,0],RR(0));put('l1',LINE,0,0);H.cam={x:LINE};H.extra={belt:true};H.found={l1:{}};H.shoot();put('l1',LINE-(FACTS.now-FACTS.picture)/FACTS.perMm,0,0);H.marks.position.x=-30;H.wheel.rotation.z=150/32.5;H.setMark(0);return'held'},
   none(){H.title='FOUND: 0';H.right='BIN IS NOT EMPTY';mess();H.bright=.16;lamp.emissiveIntensity=.02;rowsOf([{k:'A',a:'Go to the last',b:'good place'},{k:'B',a:'Lower the limit until',b:'it finds something'},{k:'C',a:'New picture, 3 tries.',b:'Save it. Call a person'},{k:'D',a:'Report: no parts left',b:''}])},
   drift(){H.mode='drift';H.title='SINCE THIS MORNING IT MISSES';mess();H.drift={dx:16,dz:-11};H.camera.rotation.z=.075;H.camera.rotation.x=.05;H.lever.rotation.x=1.15;R.pose([44,-10,14,0,86,0]);R.dot.visible=true;R.dot.position.x=80+R.tl},
   gate(){H.title='LIVE';H.right='FOUND: 4';mess();put('l5',1130,120,40,FLOOR);H.found={l1:{},l2:{},l3:{},l4:{}};R.front.visible=true;R.run('cycle')},
  }[name]();if(f!=='held')H.shoot();return H};
 /** The hand with the dot plate goes to a pose, and the camera sees it there. */
 const pose=h=>R.to(h.p,h.R,R.q);
 H.show=h=>{R.pose(pose(h));H.extra={plate:h}};
 H.walk=async(c,h)=>{const a=H.at||SETS.A[0],q=pose(h);await R.J(c,q,{v:260,draw:false});H.at=h;H.mode='cam';H.extra={plate:h};H.shoot()};
 H.SETS=SETS;
 H.setGuess=v=>{H.guess={x:600,z:-10,turn:v};R.goto([600,205,-10],RR(v));H.screen()};
 H.setTry=v=>{rowsOf([{a:'Camera above the mat',b:'900 mm'},{a:'Height of this part',b:'100 mm'},{a:'Seen from the middle',b:'180 mm'},{a:'Your number',b:v===null?'?':v+' mm',c:'#ffd45c'}]);H.screen()};
 const SCORE={l1:.94,l2:.88,l3:.81,l4:.63,vgBar:.57};
 H.setLimit=v=>{H.limit=v;H.found={};let n=0;for(const k in SCORE){const ok=SCORE[k]*100>=v;if(ok)n++;H.found[k]={s:SCORE[k].toFixed(2),c:ok?'#38e27f':'#ff9187',dy:k==='l4'?66:0,dx:k==='l4'?-40:0}}rowsOf([{a:'Lowest score to pick',b:(v/100).toFixed(2),c:'#ffd45c'},{a:'The robot would take',b:n+' of 5',c:'#fff'},{a:'Green: it picks this'},{a:'Red: it leaves this',c:'#ff9187'}]);H.rows[2].c='#38e27f';H.screen()};
 H.setMark=v=>{S.vgMark.position.x=LINE-v;H.beltRows(FACTS.now);H.screen()};
 H.beltRows=n=>rowsOf([{a:'Count at the picture',b:'5,000'},{a:'Count now',b:Math.round(n).toLocaleString('en-US'),c:'#ffd45c'},{a:'20 counts',b:'1 mm of belt'},{a:'Belt speed',b:'200 mm/s'},{a:'The arm needs',b:'0.5 s'}]);
 /** The belt runs on, and the arm comes down on the moving part. */
 H.catch=async c=>{const i=H.items.l1,x0=LINE-150,r=RR(0),run=t=>{const x=x0-t;i.o.position.x=x;H.marks.position.x=-(30+t)%120;H.wheel.rotation.z=(150+t)/32.5;return x};let q=R.q,last=0;const from=R.tcpNow.x;
  await c.go(2300,t=>{const x=run(100*t),s=Rig.Kit.smooth(t);q=A.ik(V(mix(from,x,s),mix(210,4,s*s),0),r,R.tl,q);R.pose(q,true);if(t-last>.12||t===1){last=t;H.beltRows(8000+2000*t);H.screen()}},'line');
  await c.go(800,t=>{const x=run(100+36*t);q=A.ik(V(x,4,0),r,R.tl,q);R.pose(q,true);R.open(mix(38,i.w,Math.min(1,t*1.2)))},'line');R.hold(i.o);const x=i.o.position.x;let was=136;
  await c.go(1100,t=>{H.marks.position.x=-(30+was+40*t)%120;H.wheel.rotation.z=(150+was+40*t)/32.5;q=A.ik(V(x-34*t,4+200*t,0),r,R.tl,q);R.pose(q,true)},'line');R.pose()};
 H.sight=(on=true)=>{S.vgRay.visible=on;const l=H.lens(),top=V(CX+FACTS.real,FACTS.tall,0),low=V(CX+FACTS.seen,0,0);span(H.ray[0],l,low);span(H.ray[1],top,V(CX+FACTS.real,0,0));H.ray[1].visible=false};
 H.ghost=(n,ok)=>{const b=BIN[n],g=S[ok?'vgGhostOk':'vgGhost'];S.vgGhost.visible=S.vgGhostOk.visible=false;if(!b)return;g.visible=true;const p=H.items['vgBin'+n].o,m=V(0,12,0).applyMatrix4(p.matrix);g.position.set(m.x,m.y-26,m.z);g.rotation.set(0,(n==='A'?90:b[2])*RAD,0)};
 H.light=on=>{lamp.emissiveIntensity=on?1.3:.02;H.bright=on?1:.16;H.shoot()};
 H.S=S;return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 vgMat:['Dark mat','Bright parts stand out on it. The white cross never moves.'],vgTray:['Tray','The robot puts the parts here.'],vgTaught:['Taught place','The robot learned this place once.'],
 vgLink:['Link','Zinc plated steel. One end is big and one is small.'],vgTall:['Tall link','The same outline, 100 millimeters high.'],vgRing:['Ring','It is round.'],vgBar:['Bar','Both ends are the same.'],
 vgBin:['Bin','Its walls are 130 millimeters high.'],vgBinA:['Part A','It leans against the wall.'],vgBinB:['Part B','It lies near the middle.'],vgBinC:['Part C','Another part lies on it.'],vgBinRest:['Loose parts','They lie as they fell.'],
 vgPost:['Camera post','It is bolted to the floor and holds the camera above the mat.'],vgLight:['Bar lights','Two lights beside the camera.'],vgClamp:['Camera clamp','It holds the camera on the beam.'],vgCam:['Guide camera','It looks straight down and finds parts.'],vgCamLoose:['Camera','It needs a place in the cell.'],
 vgBelt:['Belt','It carries the parts from right to left.'],vgEncoder:['Encoder','Its wheel rolls on the belt and counts the way.'],vgMark:['Pick mark','Where the gripper will come down.'],
 vgFrBase:['Frame of the robot base','The robot counts all its places from here.'],vgFrCam:['Frame of the camera','The camera counts from here.'],vgFrPart:['Frame of the part','It moves and turns with the part.'],vgFrTool:['Frame of the tool','It sits between the fingertips.'],
 vgPlate:['Dot plate','The distance between the dots is known.'],vgCard:['Test card','A cross that the pointer has to touch.'],vgCardMid:['First test card','It lies in the middle of the mat.'],vgFlag:['Flag for the grip','Put it where the fingers should close.'],
 vgScreen:['Camera picture','What the camera saw, and what the program found.'],...Object.fromEntries([1,2,3,4,5,6].map(i=>['vgRow'+i,['Line '+i+' beside the picture','A line on the screen.']]))});
})();
