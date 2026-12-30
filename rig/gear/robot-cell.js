/* An empty floor that becomes a working robot cell, for the lesson "Plan a robot cell": the robot of rig/gear/robot-arm.js, the lathe of rig/gear/cnc-lathe.js, two trays, a big board, a light curtain, a fence with a gate, a reset button and an air valve.
   Rig.Gear['robot-cell']() gives back {group, scene(name,how)}. Load kit.js, robot-arm.js and cnc-lathe.js first.

   What the student sees is worked out, not painted:
     solve()     asks the robot model for the six joint angles that put a jaw on a part with the right direction, and measures how far the arm really misses
     check()     does this for the chuck and for all twelve nests. REACHED: it gets there with the right angle. WRONG ANGLE: near enough, but not with the hand turned the right way. TOO FAR: not even with a straight arm
     cups()      area times vacuum, against weight times acceleration times safety
     hose()      a hose that winds around joint 6. Its length stays the same, so its slack goes away
   MM is the size of one real millimeter on the stage. The robot model is built for a small robot. Here it stands one and a half times as large (size B), and A and C are its smaller and larger brothers.
   All sizes, weights and times belong to this training cell.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth}=Rig.Kit,A=Rig.RobotArm;
const MM=1/240,Q=Math.SQRT1_2,HH=60,EE=120,FRONT=2.85,BX=-.2,BY=.14,CH=[-1.68,3.74,-.115],TOPY=3.6,HALF=20*MM,EDGE=5,START=[0,0,0,0,45,0];
/** The numbers of this training cell. */
const FACTS={avail:27000,parts:300,takt:90,reserve:9,target:81,cut:62,blank:5.5,grip:6,load:17,place:600,
 sizes:{A:{k:2/3,reach:850,load:10},B:{k:1,reach:1275,load:20},C:{k:4/3,reach:1700,load:40}},
 sheet:7.5,acc:5,safe:2,kpa:60,cupsN:4,stop:.5,speed:63};
const F=FACTS;
F.need=F.sheet*(9.81+F.acc)*F.safe/F.cupsN;F.cup=d=>PI*(d/2000)**2*F.kpa*1000;F.ds=F.speed*F.stop;
/** The hose around joint 6: 240 mm between its two clamps, 112.5 mm from the axis, 500 mm long. */
F.hose=a=>Math.hypot(240,112.5*a*RAD);
Rig.RobotCell=F;
const TRAYS={in:[3.1,5.2],out:[3.1,7.6]},nest=(w,i)=>[TRAYS[w][0]+(i%3-1)*.74,TOPY+.05+HALF,TRAYS[w][1]+(Math.floor(i/3)-.5)*.74];

const CAP=['powder',{color:'#3b464d'}],GREY=['powder',{color:'#a9b2b5'}],STEEL=['steel',{color:'#b9c0c4',rough:.32}],ALU=['aluminum',{color:'#cfd4d7'}],DARK=['plastic',{color:'#20282d',rough:.45}],YEL=['powder',{color:'#e9b91d'}],BLACK=['rubber',{color:'#1b1f22'}],TEAL=['paint',{color:'#157a80'}],BLUE=['plastic',{color:'#24506e',rough:.5}],FOAM=['cloth',{color:'#e58a35'}],RED=['plastic',{color:'#d01818',rough:.35}];
const pic=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
const ROWS=8,BW=7.6,RH=.56,HD=.7;

G['robot-cell']=()=>{
 const R=G['robot-arm'](),L=G['cnc-lathe'](),H={R,L,group:new T.Group(),mm:F.place,k:1,size:'B',miss:{chuck:0,in:0,out:0},rows:[],title:'',right:''},S={},keep=q=>{q.group.userData.keep=true;return q};
 const glow=(c,e=1)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.35}),clear=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});
 const row=[],sign={},shade=()=>(H.rig||Rig.current?.rig)?.shade();
 const LAMP={green:glow('#38e27f',.2),red:glow('#ff4a3c',.2),blue:glow('#49b8ff',.2)};
 const part$=(q,bright)=>{q.lathe(['steel',{color:bright?'#d5dbde':'#6f7376',rough:bright?.2:.6}],bright?[[.07,HALF],[.17,HALF,.01],[.17,HALF*.3,.01],[75*MM,HALF*.3,.01],[75*MM,-HALF,.01],[.07,-HALF]]:[[0,HALF],[75*MM,HALF,.012],[75*MM,-HALF,.012],[0,-HALF]],0,0,0,{seg:56})};
 const mesh=(q,w,h,x,y,z,ry=0)=>{const g=q.at(x,y,z,[0,ry,0]),l=[],s=.34;for(let i=1;i*s<w;i++)l.push([-w/2+i*s,0,0,0,0,0,.016,h,.016]);for(let i=1;i*s*2<h;i++)l.push([0,-h/2+i*s*2,0,0,0,0,w,.016,.016]);g.many(['steel',{color:'#2c353a',rough:.6}],new T.BoxGeometry(1,1,1),l);for(const e of [-1,1]){g.box(CAP,.08,h,.08,e*w/2,0,0,{r:.02});g.box(CAP,w,.08,.08,0,e*h/2,0,{r:.02})}};
 const K=Rig.gear((k,part)=>{
  const set=(n,x=0,y=0,z=0)=>{const q=keep(part(n,x,y,z));S[n]=q.group;return q};
  /* ---------- floor ---------- */
  { const f=part('rcFloor');f.box(['concrete',{}],19,.1,16.6,2.6,.05,5,{r:.03});for(const [w,d,x,z] of [[14.6,.14,1.4,11.2],[14.6,.14,1.4,3.1],[.14,8.1,-5.9,7.15],[.14,8.1,8.7,7.15]])f.box(['paint',{color:'#e9b91d'}],w,.012,d,x,.107,z,{r:.004}) }
  /* ---------- the board ---------- */
  { const d=set('rcBoard',1.6,7.45,-1.9),h=ROWS*RH+HD;d.group.scale.setScalar(.74);d.box(DARK,BW+.3,h+.3,.16,0,h/2,-.1,{r:.06});for(const s of [-1,1])d.box(CAP,.24,h+9,.2,s*3,(h-9.9)/2,-.32,{r:.03});
   H.head=live(1500,138,(g,w,q)=>{g.fillStyle='#17303d';g.fillRect(0,0,w,q);text(g,H.title,24,q/2+3,58,'#f0f7f9',{w:800});text(g,H.right,w-24,q/2+3,58,H.tone==='bad'?'#ff9187':H.tone==='good'?'#7fe39d':'#ffd45c',{a:'right',w:900})},{glow:.75});d.print(H.head.m,BW,HD,0,h-HD/2,-.012);
   for(let i=0;i<ROWS;i++){const p=keep(d.part('rcRow'+(i+1),0,(ROWS-i-.5)*RH,0)),f=live(1500,110,(g,w,q,s)=>paintRow(g,w,q,s),{glow:.8});p.print(f.m,BW,RH-.02,0,0,0);row.push({f,key:''})}
   d.print(pic(700,60,(g,w,q)=>text(g,'Designed by J. A. Orcutt',w/2,q/2+2,40,'#cfd8dc',{a:'center'})),2,.17,2.6,-.07,-.01) }
  /* ---------- the parts ---------- */
  { H.blanks=[];H.fins=[];const p=part('rcPart');for(let i=0;i<6;i++){const q=keep(p.at());part$(q,false);H.blanks.push(q.group)}for(let i=0;i<6;i++){const q=keep(p.at());part$(q,true);H.fins.push(q.group)} }
  /* ---------- the table with two trays ---------- */
  const tray=(q,w,s)=>{const [x,z]=TRAYS[w];q.box(BLUE,2.5,.05,1.85,x,TOPY+.025,z,{r:.02});for(const e of [-1,1]){q.box(BLUE,2.5,.14,.07,x,TOPY+.07,z+e*.9,{r:.02});q.box(BLUE,.07,.14,1.85,x+e*1.23,TOPY+.07,z,{r:.02})}for(let i=0;i<6;i++){const p=nest(w,i);q.sleeve(['plastic',{color:'#3a7299',rough:.5}],.36,.32,.07,p[0],TOPY+.08,p[2],{seg:40})}q.print(pic(500,90,(g,a,b)=>text(g,s,a/2,b/2+3,70,'#e9f3f8',{a:'center',w:800})),1.3,.23,x,TOPY-.2,z+.99)};
  const table=(q,z,d)=>{q.box(GREY,2.8,.1,d,3.1,TOPY-.05,z,{r:.02});q.box(CAP,2.6,.2,d-.2,3.1,TOPY-.2,z,{r:.03});for(const a of [-1.2,1.2])for(const b of [-1,1])q.box(CAP,.18,TOPY-.2,.18,3.1+a,(TOPY-.2)/2+.1,z+b*(d/2-.2),{r:.02});for(const b of [-1,1])q.box(CAP,2.4,.12,.12,3.1,.7,z+b*(d/2-.2),{r:.02})};
  { const q=set('rcTray');table(q,TRAYS.in[1],2.2);tray(q,'in','BLANKS')}
  { const q=set('rcOut');table(q,TRAYS.out[1],2.2);tray(q,'out','FINISHED')}
  { const q=set('rcBin',2.5,0,9.2),rn=Rig.rng(5);for(const e of [-1,1]){q.box(['powder',{color:'#7b4a2d'}],2.6,1.7,.08,0,1.3,e*.95,{r:.02});q.box(['powder',{color:'#7b4a2d'}],.08,1.7,1.9,e*1.3,1.3,0,{r:.02});for(const b of [-1,1])q.box(CAP,.16,.5,.16,e*1.15,.3,b*.8,{r:.02})}q.box(['powder',{color:'#7b4a2d'}],2.6,.08,1.9,0,.5,0,{r:.02});for(let i=0;i<20;i++){const p=q.at(-.85+rn()*1.7,1.55+i*.028,-.55+rn()*1.1,[rn()*1.3-.6,rn()*3,rn()*1.3-.6]);part$(p,false)}}
  { const q=set('rcBelt',6.6,0,6.4);for(const s of [-1,1]){q.box(ALU,.1,.3,6,s*.62,3.3,0,{r:.02})}q.box(['rubber',{color:'#27493f'}],1.12,.06,5.9,0,3.4,0,{r:.01});q.box(['rubber',{color:'#1f3a33'}],1.12,.05,5.9,0,3.14,0,{r:.01});for(const z of [-2.9,2.9])q.cyl(STEEL,.14,1.14,0,3.27,z,{axis:'x',seg:26,bevel:.01});for(const z of [-2.4,2.4])for(const s of [-1,1])q.box(ALU,.16,3.1,.16,s*.55,1.65,z,{r:.02});q.box(['paint',{color:'#2f62b5'}],.5,.5,.8,1,3.2,2.3,{r:.08});for(const [x,z,r] of [[-.2,-2,.3],[.22,-.9,1],[-.24,.5,.2],[.1,1.6,2]])part$(q.at(x,3.43+HALF,z,[0,r,0]),false)}
  /* ---------- three points with their signs, and the reach of the wrist ---------- */
  for(const [n,t,p] of [['chuck','CHUCK',[CH[0],CH[1]+1.55,2.9]],['in','BLANKS',[3.1,TOPY+1.5,4.5]],['out','FINISHED',[3.1,TOPY+1.5,7.6]]]){const q=set('rcSign_'+n,...p),f=live(520,210,(g,w,h,s)=>{const c=s.c||'#38e27f';g.fillStyle='#0f1c24';g.beginPath();g.roundRect(6,6,w-12,h-12,34);g.fill();g.strokeStyle=c;g.lineWidth=10;g.stroke();text(g,t,w/2,66,58,'#fff',{a:'center',w:800});text(g,s.t||'',w/2,142,54,c,{a:'center',w:900})},{glow:.8});f.m.transparent=true;q.print(f.m,1.75,.707,0,0,0);sign[n]=f}
  { const q=set('rcDome');const pts=[];for(let i=0;i<=30;i++){const a=mix(-29,90,i/30)*RAD;pts.push(new T.Vector2((50+801.5*Math.cos(a))/160,(400+801.5*Math.sin(a))/160))}q.add(new T.LatheGeometry(pts,72),clear('#5fd0ff',.1));q.group.children[0].castShadow=false;H.ring=q.at(0,3.6,0);const r=Math.sqrt(801.5**2-(3.46*160-400)**2);q.ring(glow('#5fd0ff',.7),(50+r)/160,.03,0,3.46,0,{thin:6}) }
  /* ---------- the double gripper, in robot millimeters from the flange ---------- */
  { const q=set('rcGrip');q.cyl(ALU,40,12,6,0,0,{axis:'x',seg:40,bevel:2});q.box(CAP,52,66,66,36,0,0,{r:8});H.jaws=[];for(const s of [-1,1]){const a=q.at(HH,0,0,[0,0,s*PI/4]);a.cyl(DARK,34,40,24,0,0,{axis:'x',seg:36,bevel:4});a.cyl(ALU,37,8,48,0,0,{axis:'x',seg:36,bevel:1});for(let i=0;i<3;i++){const b=a.at(0,0,0,[i*2*PI/3+(s>0?0:PI),0,0]),j=keep(b.at());j.box(ALU,12,62,16,60,34,0,{r:2});j.box(STEEL,62,11,18,95,58,0,{r:2});j.box(BLACK,20,3,18,118,52,0,{r:1});H.jaws.push([s,j.group])}}
   q.cyl(['brass',{}],5,46,62,0,34,{axis:'x',seg:14,bevel:1});for(const y of [-22,22])q.cyl(['brass',{}],6,12,30,y,38,{axis:'z',seg:14,bevel:1});
   q.print(pic(300,120,(g,w,h)=>text(g,'6.0 kg',w/2,h/2+4,70,'#eef3f3',{a:'center',w:800})),46,18,36,0,33.6) }
  { const q=set('rcJet');q.lathe(clear('#d8f1ff',.35),[[0,0],[.05,0],[.34,-1.1],[0,-1.1]],0,0,0,{seg:28}) }
  { const q=set('rcHose');q.add(new T.BufferGeometry(),['rubber',{color:'#2d6fc0',rough:.5}]);H.hoseO=q.group.children[0];const c=set('rcClampA');c.box(YEL,20,26,24,-60,72,0,{r:4});c.box(YEL,14,34,12,-60,52,0,{r:3});const e=set('rcClampB');e.box(YEL,20,26,24,100,72,0,{r:4});e.box(YEL,14,34,12,100,50,0,{r:3}) }
  /* ---------- three grippers on a test frame ---------- */
  { const q=set('rcFrame',3.4,0,6.2);for(const s of [-1,1]){q.box(CAP,.22,6,.22,s*3.4,3.1,0,{r:.03});q.box(CAP,.5,.1,1.6,s*3.4,.15,0,{r:.02})}q.box(CAP,7,.26,.3,0,6.1,0,{r:.03});q.box(['cloth',{color:'#4c5a60'}],6.2,.7,1.5,0,1.6,0,{r:.12});q.box(GREY,6.3,.1,1.6,0,1.2,0,{r:.02});for(const s of [-1,1])q.box(CAP,.16,1.1,1.3,s*2.8,.62,0,{r:.02});
   H.gauges=live(760,150,(g,w,h,s)=>{g.fillStyle='#0f1c24';g.fillRect(0,0,w,h);const on=!s.off;['AIR','POWER'].forEach((t,i)=>{const x=i*w/2;g.fillStyle=on?'#1f9a4b':'#a81f1f';g.beginPath();g.roundRect(x+14,14,w/2-28,h-28,24);g.fill();text(g,t+(on?' ON':' OFF'),x+w/4,h/2+4,46,'#fff',{a:'center',w:900})})},{glow:.8});q.print(H.gauges.m,3.4,.67,0,6.65,.05);q.box(DARK,3.5,.78,.08,0,6.65,0,{r:.03}) }
  { const x=1.15,j=set('rcJaw',x,5.9,6.2);j.cyl(CAP,.32,.5,0,-.2,0,{seg:36,bevel:.03});j.cyl(ALU,.42,.5,0,-.7,0,{seg:40,bevel:.03});j.tube(STEEL,Array.from({length:90},(_,i)=>V(Math.cos(i*.45)*.47,-.5-i*.0045,Math.sin(i*.45)*.47)),.024,{soft:true,seg:6});H.jj=[];for(let i=0;i<3;i++){const b=keep(j.at(0,0,0,[0,i*2*PI/3,0]).at());b.box(ALU,.42,.12,.16,.22,-1,0,{r:.02});b.box(STEEL,.1,.62,.18,.39,-1.32,0,{r:.02});H.jj.push(b.group)}j.print(pic(500,90,(g,w,h)=>text(g,'JAWS + SPRING',w/2,h/2+3,46,'#fff',{a:'center',w:800})),1.7,.3,0,.33,.18);
   const c=set('rcCup',3.4,5.9,6.2);c.cyl(CAP,.16,.8,0,-.35,0,{seg:28,bevel:.02});c.box(ALU,.5,.24,.4,0,-.72,0,{r:.03});c.lathe(['rubber',{color:'#b5482a',rough:.5}],[[0,0],[.08,0,.01],[.12,-.12,.02],[.2,-.2,.02],[.14,-.27,.02],[.26,-.42,.01],[.22,-.42],[.1,-.3],[0,-.26]],0,-.84,0,{seg:40});c.wire(['plastic',{color:'#3c7fc4'}],[V(.25,-.72,0),V(.6,-.65,0),V(.7,-.2,0),V(.6,.1,0)],.045,{seg:8});c.print(pic(500,90,(g,w,h)=>text(g,'VACUUM CUP',w/2,h/2+3,46,'#fff',{a:'center',w:800})),1.7,.3,0,.33,.18);
   const m=set('rcMag',5.65,5.9,6.2);m.cyl(CAP,.16,.6,0,-.3,0,{seg:28,bevel:.02});m.cyl(['paint',{color:'#b8322a'}],.46,.62,0,-.9,0,{seg:44,bevel:.04});m.cyl(STEEL,.44,.05,0,-1.235,0,{seg:44,bevel:.01});m.wire(BLACK,[V(.4,-.7,0),V(.75,-.6,0),V(.8,-.2,0),V(.7,.1,0)],.04,{seg:8});m.print(pic(500,90,(g,w,h)=>text(g,'ELECTROMAGNET',w/2,h/2+3,46,'#fff',{a:'center',w:800})),1.7,.3,0,.33,.18) }
  /* ---------- the plate with four cups and a steel sheet ---------- */
  { const st=set('rcStand',3.4,0,6.2);for(const s of [-1,1]){st.box(CAP,.16,2.3,1.5,s*.9,1.25,0,{r:.02});st.box(CAP,.5,.1,1.7,s*.9,.15,0,{r:.02});st.box(['rubber',{color:'#2b3439'}],.2,.06,1.5,s*.9,2.43,0,{r:.01})}
   const sh=set('rcSheet',3.4,2.47,6.2);sh.box(['stainless',{color:'#dde2e4',rough:.2}],600*MM,.02,400*MM,0,0,0,{r:.004});sh.print(pic(700,120,(g,w,h)=>text(g,'600 × 400 × 4 mm   7.5 kg',w/2,h/2+3,52,'#24333b',{a:'center',w:800})),1.7,.29,0,.0115,.55,[-PI/2,0,0]);
   const p=set('rcPlate',3.4,0,6.2);p.box(ALU,1.8,.12,1,0,.62,0,{r:.02});p.cyl(CAP,.2,.5,0,.93,0,{seg:32,bevel:.02});p.cyl(TEAL,.25,.06,0,1.2,0,{seg:32,bevel:.01});H.cupG=[];for(const x of [-.7,.7])for(const z of [-.36,.36]){p.cyl(STEEL,.04,.3,x,.45,z,{seg:18});const c=keep(p.at(x,0,z));c.lathe(['rubber',{color:'#b5482a',rough:.5}],[[0,.34],[.2,.34,.02],[.3,.24,.03],[.42,.18,.03],[.34,.12,.03],[.5,0,.01],[.46,0],[.24,.12],[0,.2]],0,0,0,{seg:40});H.cupG.push(c.group)} }
  /* ---------- safeguards ---------- */
  { const c=set('rcCurtain',0,0,0);for(const z of [3.7,9.2]){c.box(YEL,.34,5.8,.34,0,3.6,z,{r:.05});c.box(YEL,.8,.08,.8,0,.15,z,{r:.01});c.box(BLACK,.2,5.3,.06,0,3.6,z+(z<5?.16:-.16),{r:.01})}const l=c.many(clear('#ff3b2e',.6),new T.BoxGeometry(.03,.03,5.1),Array.from({length:18},(_,i)=>[0,1.2+i*.3,6.45]));l.castShadow=false;l.userData.keep=true;H.beams=l}
  { const z=set('rcZone');z.box(clear('#ff4a3c',.22),1,.02,6.4,.5,.13,6.4,{r:.001}) }
  { const g=set('rcHand');g.cyl(YEL,.05,4,2.1,0,0,{axis:'x',seg:16});g.box(['cloth',{color:'#e8b23a'}],.42,.42,.2,-.05,0,0,{r:.08,s:3});for(let i=0;i<4;i++)g.cyl(['cloth',{color:'#e8b23a'}],.045,.34,-.4,-.15+i*.1,0,{axis:'x',seg:14,bevel:.03});g.cyl(['cloth',{color:'#e8b23a'}],.05,.26,-.18,.26,0,{seg:14,bevel:.03}) }
  const FH=7.4,post=(q,x,z)=>{q.box(YEL,.2,FH+.4,.2,x,(FH+.4)/2,z,{r:.03});q.box(YEL,.5,.06,.5,x,.13,z,{r:.01})};
  { const q=set('rcFence');mesh(q,2.7,FH-.7,-4.6,FH/2+.4,11.2);mesh(q,2.7,FH-.7,-1.7,FH/2+.4,11.2);mesh(q,2.7,FH-.7,1.2,FH/2+.4,11.2);mesh(q,1.2,FH-.7,3.4,FH/2+.4,11.2);mesh(q,1,FH-.7,8,FH/2+.4,11.2);for(const x of [-6,-3.15,-.25,2.65,4.15,7.35,8.6])post(q,x,11.2);for(const z of [4.6,7.3,9.9])mesh(q,2.4,FH-.7,-6,FH/2+.4,z,PI/2);for(const z of [3.2,5.95,8.6])post(q,-6,z);mesh(q,1.7,FH-.7,8.5,FH/2+.4,10.2,PI/2);post(q,8.55,3.2);mesh(q,3,FH-.7,6.9,FH/2+.4,3.2);
   const g=keep(q.part('rcGate',4.3,0,11.2));H.gate=g.group;for(const [w,h,x,y] of [[.14,6.8,.1,3.7],[.14,6.8,2.9,3.7],[2.9,.14,1.5,.34],[2.9,.14,1.5,7.05],[2.9,.1,1.5,3.4]])g.box(TEAL,w,h,.12,x,y,0,{r:.03});mesh(g,2.7,3.5,1.5,5.2,0);mesh(g,2.7,2.9,1.5,1.85,0);g.box(YEL,.26,.3,.2,2.8,5.4,.1,{r:.03});g.print(pic(640,300,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#c8161d';c.fillRect(0,0,w,110);text(c,'DANGER',w/2,60,84,'#fff',{a:'center',w:900});text(c,'ROBOT MOVES',w/2,170,60,'#16181a',{a:'center',w:800});text(c,'WITHOUT WARNING',w/2,240,56,'#16181a',{a:'center',w:800})}),1.7,.8,1.5,4.6,.07);q.box(DARK,.26,.8,.26,7.35,5.4,11.4,{r:.04}) }
  { const q=set('rcScan',4.75,0,8.6);q.box(YEL,.6,.5,.5,0,.4,0,{r:.06});q.cyl(BLACK,.24,.22,.05,.75,0,{seg:36,bevel:.03});q.cyl(YEL,.26,.08,.05,.9,0,{seg:36,bevel:.02}) }
  /* ---------- a place to be trapped ---------- */
  { const o=[BX,5.35],at=(r,a)=>[o[0]+r*Math.cos(a*RAD),o[1]+r*Math.sin(a*RAD)],p=at(4.2,81),q=set('rcPost',p[0],0,p[1]);q.box(YEL,.7,.1,.7,0,.15,0,{r:.02});q.cyl(YEL,.24,7,0,3.6,0,{seg:36,bevel:.03});for(let i=0;i<5;i++)q.cyl(BLACK,.245,.4,0,1.2+i*1.3,0,{seg:36,bevel:.01});
   for(const [n,x,z] of [['rcFigA',...at(4.2,62)],['rcFigB',6,13],['rcFigC',7,9.7]]){const f=set(n,x,0,z);f.cyl(CAP,.55,.1,0,.15,0,{seg:36,bevel:.02});f.lathe(FOAM,[[0,7.1],[.34,6.95,.2],[.36,6.35,.2],[.2,5.95,.1],[.5,5.7,.3],[.52,3.6,.4],[.42,2.6,.4],[.36,.2,.05],[0,.2]],0,0,0,{seg:40});f.print(pic(200,200,(g,w)=>{g.fillStyle='#16212b';g.beginPath();g.arc(100,100,92,0,7);g.fill();text(g,n.slice(-1),100,107,130,'#fff',{a:'center',w:900})}),.7,.7,0,4.8,.56)} }
  /* ---------- the reset button and lines of sight ---------- */
  { const q=set('rcReset',4,4.4,13);q.box(YEL,.8,1.1,.4,0,0,0,{r:.06});q.cyl(LAMP.blue,.2,.16,0,.2,.26,{axis:'z',seg:34,bevel:.03});q.print(pic(300,100,(g,w,h)=>text(g,'RESET',w/2,h/2+3,80,'#16212b',{a:'center',w:900})),.7,.23,0,-.25,.205);
   const l=set('rcSight');H.lines=[];const e=V(8.9,6.7,12.6);for(const p of [[-5,1,10],[-3,1,3.6],[2,1,3.6],[4.8,1,4],[7.6,1,10.2]]){const a=V(...p),d=a.clone().sub(e),n=d.length(),m=new T.Mesh(new T.CylinderGeometry(.03,.03,n,8),glow('#5fe39a',.9));m.position.copy(e).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=false;l.group.add(m)}l.ball(glow('#5fe39a',.8),.14,e.x,e.y,e.z,{seg:18}) }
  { for(const [n,x,z] of [['rcStopA',4.15,11.5],['rcStopB',9.35,3.4]]){const q=set(n,x,3.9,z);q.box(YEL,.55,.6,.3,0,0,0,{r:.05});q.lathe(RED,[[0,.2],[.14,.18,.06],[.2,.1,.04],[.2,.05],[.1,0],[0,0]],0,0,.15,{seg:36,rot:[PI/2,0,0]});if(n==='rcStopB'){q.box(CAP,.14,3.7,.14,0,-1.95,-.1,{r:.02});q.box(CAP,.6,.08,.6,0,-3.75,-.1,{r:.02})}} }
  /* ---------- air ---------- */
  { const q=set('rcAir',10.6,0,4.2);q.box(CAP,.9,.1,.7,0,.15,-.2,{r:.02});q.box(CAP,.2,5.6,.2,0,2.9,-.3,{r:.02});q.cyl(['paint',{color:'#2f62b5'}],.12,3.2,-1.2,4,0,{axis:'x',seg:28});q.cyl(['paint',{color:'#2f62b5'}],.12,1.7,1,4,0,{axis:'x',seg:28});q.box(STEEL,.8,.5,.5,0,4,0,{r:.08});q.cyl(DARK,.13,.3,.0,3.62,0,{seg:20,bevel:.02});
   const v=keep(q.part('rcValve',0,4,.3));H.valve=v.group;v.cyl(STEEL,.13,.16,0,0,.02,{axis:'z',seg:28,bevel:.02});v.box(RED,1.2,.2,.1,.35,0,.12,{r:.06});v.cyl(STEEL,.045,.12,.75,0,.13,{axis:'z',seg:16});
   H.gauge=live(420,420,(g,w,h,s)=>{const p=s.p??90;g.fillStyle='#f6f7f4';g.beginPath();g.arc(210,210,206,0,7);g.fill();g.strokeStyle='#1c252b';g.lineWidth=12;g.stroke();for(let i=0;i<=6;i++){const a=(135+i*45)*RAD;g.lineWidth=6;g.beginPath();g.moveTo(210+Math.cos(a)*170,210+Math.sin(a)*170);g.lineTo(210+Math.cos(a)*140,210+Math.sin(a)*140);g.stroke();text(g,String(i*20),210+Math.cos(a)*108,212+Math.sin(a)*108,40,'#1c252b',{a:'center',w:800})}text(g,'psi',210,330,42,'#1c252b',{a:'center',w:700});const a=(135+p/120*270)*RAD;g.strokeStyle='#c8161d';g.lineWidth=12;g.beginPath();g.moveTo(210,210);g.lineTo(210+Math.cos(a)*150,210+Math.sin(a)*150);g.stroke();g.fillStyle='#1c252b';g.beginPath();g.arc(210,210,20,0,7);g.fill()});q.cyl(CAP,.62,.2,1.2,5,0,{axis:'z',seg:48,bevel:.03});H.gauge.m.transparent=true;q.print(H.gauge.m,1.12,1.12,1.2,5,.115);q.cyl(STEEL,.06,.6,1.2,4.4,0,{seg:16});
   const l=set('rcLock',10.6,3.25,4.62);l.box(['plastic',{color:'#d01f26'}],.3,.28,.16,0,-.1,0,{r:.04});l.tube(STEEL,[V(-.1,0,0),V(-.1,.34,0),V(.1,.34,0),V(.1,0,0)],.028,{bend:.09,seg:10});l.box(['paper',{color:'#f7f5ee'}],.5,.8,.015,-.1,-.75,.03,{r:.006});l.print(pic(440,720,(g,w,h)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,190);text(g,'DANGER',w/2,100,88,'#fff',{a:'center',w:900});['DO NOT','OPERATE'].forEach((t,i)=>text(g,t,w/2,290+i*92,76,'#16181a',{a:'center',w:800}));text(g,'NAME ________',w/2,500,44,'#16181a',{a:'center'});text(g,'DATE ________',w/2,600,44,'#16181a',{a:'center'})}),.5,.8,-.1,-.75,.04) }
 },{scale:1});

 /* ---------- robot and lathe, put into this cell ---------- */
 const RG=new T.Group();R.group.position.set(1.4,-1.7,0);RG.add(R.group);RG.rotation.y=PI/2;H.robot=RG;
 const drop=['raFloor','raFence','raFront','raTable','raStand','raPend'],own={};R.group.traverse(o=>{const n=o.userData.part;if(drop.includes(n))o.visible=false;if(['raCtrl','raDisc','raTower','raLock'].includes(n))own[n]=o;if(n==='raBase')H.base=o});
 /* The pedestal goes away: this robot stands on its base plate. */
 H.base.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry,P=g.attributes.position,I=g.index?Array.from(g.index.array):Array.from({length:P.count},(_,i)=>i),out=[];for(let i=0;i<I.length;i+=3)if(Math.min(P.getY(I[i]),P.getY(I[i+1]),P.getY(I[i+2]))>-23)out.push(I[i],I[i+1],I[i+2]);const n=g.clone();n.setIndex(out);o.geometry=n});
 H.ctrl=new T.Group();for(const n in own){H.ctrl.add(own[n]);own[n].position.sub(V(10.6,0,4.4))}H.ctrl.position.set(12.8,.1,3.2);
 L.group.scale.setScalar(1.15);
 L.group.traverse(o=>{if(['ctBar','ctTail'].includes(o.userData.part))o.visible=false;if(o.userData.part==='ctPanel')H.panel=o});H.panel.position.set(6.3,0,1.5);H.panel.rotation.y=PI/2;
 const far=[];L.group.traverse(o=>{if(/Set$/.test(o.userData.part||'')&&o.userData.part!=='machSet')far.push(o)});for(const o of far)o.parent.remove(o);/* only the whole machine is needed here */
 H.group.add(K,RG,L.group,H.ctrl);
 R.p6.add(S.rcGrip);S.rcGrip.position.set(80,0,0);R.p6.add(S.rcClampB);R.p5.add(S.rcClampA,S.rcHose);RG.add(S.rcDome);S.rcDome.position.set(0,0,0);

 /* ---------- the board ---------- */
 function paintRow(g,w,h,s){g.fillStyle=s.on?'#1f6f7a':s.i%2?'#0f1c24':'#13232c';g.fillRect(0,0,w,h);if(!s.a)return;if(s.no)text(g,s.no,56,h/2+3,54,'#ffd45c',{a:'center',w:900});text(g,s.a,s.no?108:30,h/2+3,s.px||54,s.hue||'#fff',{w:800});
  if(s.bar!==undefined){g.fillStyle='#2b4350';g.fillRect(620,28,600,h-56);g.fillStyle=s.bc||'#5fd0ff';g.fillRect(620,28,600*clamp(s.bar,0,1),h-56);if(s.mark){g.fillStyle='#ffd45c';g.fillRect(620+600*s.mark-4,12,8,h-24)}}
  if(s.b)text(g,s.b,s.x||620,h/2+3,s.px||52,s.bh||'#d9e6ea',{w:700});if(s.r)text(g,s.r,w-26,h/2+3,56,s.rh||'#fff',{a:'right',w:900})}
 H.draw=()=>{row.forEach((r,i)=>{const s={i,...(H.rows[i]||{})},key=JSON.stringify(s);if(key!==r.key){r.key=key;r.f.set(s)}});const h=[H.title,H.right,H.tone].join();if(h!==H.hk){H.hk=h;H.head.set({})}shade()};
 H.number=(n,i)=>{const r=H.rows[+n.slice(5)-1];r.no=String(i);r.on=true;H.draw()};

 /* ---------- the arithmetic of reach ---------- */
 const DN=[0,-1,0],away=(p,bz)=>{const x=p[0]-BX,z=p[2]-bz,l=Math.hypot(x,z);return[x/l,0,z/l]};
 /** Joint angles that put jaw s (1 or -1) at p. d is where this jaw points, e where the other one points. miss is in real millimeters. */
 const solve=(p,d,e,s=1,last=START,k=H.k,bz=H.bz)=>{const u=k/160,M=new T.Matrix4().makeRotationY(PI/2).setPosition(BX,BY,bz).multiply(new T.Matrix4().makeScale(u,u,u)),I=M.clone().invert(),r=new T.Matrix4().makeRotationY(-PI/2),P=V(...p).applyMatrix4(I),D=V(...d).applyMatrix4(r),E=V(...e).applyMatrix4(r),X=D.clone().add(E).multiplyScalar(Q),Y=D.clone().sub(E).multiplyScalar(Q*s),W=new T.Matrix4().makeBasis(X,Y,X.clone().cross(Y)),f=P.clone().addScaledVector(X,-(HH+EE*Q)/k).addScaledVector(Y,-s*EE*Q/k),q=A.ik(f,W,0,last),t=A.tip(q,0),a=q[0]*RAD,sh=V(50*Math.cos(a),400,-50*Math.sin(a)).applyMatrix4(M);
  return{q,miss:t.distanceTo(f)*u/MM,far:sh.distanceTo(V(...p))/MM,straight:(801.5+Math.hypot(80+(HH+EE*Q)/k,EE*Q/k))*u/MM}};
 const inChuck=(x=0,z=0,s=1,last)=>solve([CH[0]+x,CH[1],CH[2]+z],[-1,0,0],[0,0,-1],s,last),overTray=(p,h=0,s=1,last)=>solve([p[0],p[1]+h,p[2]],DN,away(p,H.bz),s,last);
 H.inChuck=inChuck;H.overTray=overTray;H.nest=nest;
 const judge=l=>{const w=l.reduce((a,b)=>b.miss>a.miss?b:a);return{miss:w.miss<5?0:w.miss,t:w.miss<5?'REACHED':w.far<=w.straight?'WRONG ANGLE':'TOO FAR',c:w.miss<5?'#38e27f':w.far<=w.straight?'#ffb020':'#ff6a5c'}};
 H.check=()=>{const o={chuck:judge([inChuck()])};for(const w of ['in','out'])o[w]=judge(Array.from({length:12},(_,i)=>overTray(nest(w,i%6),i<6?0:.55)));for(const n in o){H.miss[n]=o[n].miss;sign[n].set(o[n])}return o};
 H.setSize=n=>{H.size=n;H.k=F.sizes[n].k;RG.scale.setScalar(H.k);S.rcGrip.scale.setScalar(1/H.k)};
 H.place=mm=>{H.mm=mm;H.bz=FRONT+mm*MM;RG.position.set(BX,BY,H.bz);H.check();shade()};

 /* ---------- moving ---------- */
 const pose=q=>R.pose(q,true);H.pose=pose;
 H.to=async(c,q,ms=900)=>{q=q.q||q;const a=R.q.slice(),b=q.map((v,i)=>i===5||i===3?v:v);await c.go(ms,t=>pose(R.mixQ(a,b,smooth(t))),'line')};
 /** One straight line of the jaw, asked point by point. */
 H.line=async(c,f,ms=700)=>{let q=R.q.slice();await c.go(ms,t=>{const r=f(smooth(t),q);q=r.q;pose(q)},'line')};
 H.jaw=(s,w)=>{for(const [e,g] of H.jaws)if(e===s)g.position.y=w;H['w'+s]=w;shade()};
 H.grip=(c,s,to)=>{const a=H['w'+s];return c.go(320,t=>H.jaw(s,mix(a,to,t)),'line')};
 /** A part sits in jaw s. */
 H.take=(o,s)=>{R.p6.add(o);o.scale.setScalar(160/H.k/1);o.scale.setScalar(160);o.position.set(80+HH+EE*Q,s*EE*Q,0);o.quaternion.setFromUnitVectors(V(0,-1,0),V(Q,s*Q,0));shade()};
 H.put=(o,p,ax)=>{K.add(o);o.scale.setScalar(1);o.position.set(...p);o.quaternion.setFromUnitVectors(V(0,1,0),V(...(ax||[0,1,0])));o.visible=true;shade()};
 H.fill=(b,f)=>{H.blanks.forEach((o,i)=>{H.put(o,nest('in',i));o.visible=i<b});H.fins.forEach((o,i)=>{H.put(o,nest('out',i));o.visible=i<f})};
 H.chucked=o=>H.put(o,CH,[1,0,0]);
 const HOME=()=>solve([2.4,4.9,H.bz+.6],DN,[.95,0,.31],1).q;H.home=HOME;
 H.door=(c,a,b,ms=900)=>c.go(ms,t=>L.door(mix(a,b,smooth(t))),'line');
 H.spin=(c,ms)=>c.go(ms,t=>L.mSpin(-t*ms/40),'line');
 /** One round of tending. tell(i) is called as line i begins. n: which nest the blank comes from, m: where the finished part goes. */
 H.tend=async(c,{n=5,m=0,k=1,tell=()=>{}}={})=>{
  const b=H.blanks[n],f=H.fins[m],pi=nest('in',n),po=nest('out',m),ms=x=>x/k;
  let r=overTray(pi,.6,1,R.q);await H.to(c,r,ms(900));await H.line(c,(t,q)=>overTray(pi,.6*(1-t),1,q),ms(500));await H.grip(c,1,0);H.take(b,1);await H.line(c,(t,q)=>overTray(pi,.6*t,1,q),ms(500));
  const wait=inChuck(1.3,3.6,-1,R.q);await H.to(c,wait,ms(1300));
  await tell(0);await H.door(c,1,0,ms(800));
  await tell(1);await H.line(c,(t,q)=>inChuck(1.3-.35*t,3.6*(1-t),-1,q),ms(1000));await H.line(c,(t,q)=>inChuck(.95*(1-t),0,-1,q),ms(600));await H.grip(c,-1,0);H.take(f,-1);
  await tell(2);await c.wait(ms(500));await H.line(c,(t,q)=>inChuck(.95*t,0,-1,q),ms(600));
  await tell(3);L.nest.visible=true;S.rcJet.visible=true;S.rcJet.position.set(CH[0]+.45,CH[1]+1.15,CH[2]+.1);S.rcJet.rotation.z=-.35;await c.wait(ms(900));L.nest.visible=false;S.rcJet.visible=false;
  await tell(4);r=inChuck(.95,0,1,R.q);await H.to(c,r,ms(900));await H.line(c,(t,q)=>inChuck(.95*(1-t),0,1,q),ms(600));
  await tell(5);await c.wait(ms(500));H.chucked(b);await H.grip(c,1,9);
  await tell(6);await H.line(c,(t,q)=>inChuck(.95*t,0,1,q),ms(600));await H.line(c,(t,q)=>inChuck(.95+.35*t,3.6*t,1,q),ms(900));
  await tell(7);await H.door(c,0,1,ms(800));H.spinning=true;
  r=overTray(po,.6,-1,R.q);await Promise.all([H.to(c,r,ms(1300))]);await H.line(c,(t,q)=>overTray(po,.6*(1-t),-1,q),ms(500));H.put(f,po);await H.grip(c,-1,9);await H.line(c,(t,q)=>overTray(po,.6*t,-1,q),ms(500))};
 /** Swing the arm around its base at one height. a is the angle on the floor, 0 is to the right. */
 H.swing=a=>{const p=[BX+3.55*Math.cos(a*RAD),4.6,H.bz+3.55*Math.sin(a*RAD)];pose(solve(p,DN,away(p,H.bz),1,H.sq||START).q);H.sq=R.q};

 /* ---------- cups, curtain, hose, air ---------- */
 H.cups=d=>{H.d=d;H.hold=F.cup(d);const ok=H.hold>=F.need,y=ok?4.1:2.48;H.cupG.forEach(g=>g.scale.set(d*2.6*MM,1,d*2.6*MM));S.rcPlate.position.y=ok?y:3.05;S.rcSheet.position.y=ok?y-.01:2.47;S.rcSheet.rotation.z=0;shade()};
 H.curtain=v=>{H.inch=v;S.rcCurtain.position.x=EDGE+v*25.4*MM;S.rcZone.position.x=EDGE;S.rcZone.scale.x=v*25.4*MM;shade()};
 const hoseGeo=a=>{const N=60,at=(b,i)=>{const t=i/N,g=t*a*RAD,r=75+b*Math.sin(PI*t);return V(-60+160*t,r*Math.cos(g),r*Math.sin(g))},len=b=>{let s=0,p=at(b,0);for(let i=1;i<=N;i++){const q=at(b,i);s+=q.distanceTo(p);p=q}return s};let lo=0,hi=160;for(let i=0;i<22;i++){const m=(lo+hi)/2;len(m)<500/1.5?lo=m:hi=m}return new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:N+1},(_,i)=>at(lo,i))),90,6,10,false)};
 H.hose=a=>{H.a6=a;H.slack=(500-F.hose(a))/500*100;const b=Math.min(a,223);const q=R.q.slice();q[5]=a;pose(q);H.hoseO.geometry.dispose();H.hoseO.geometry=hoseGeo(b);H.hoseO.material.color.set(H.slack<0?'#d8251c':H.slack<10?'#e08a1e':'#2d6fc0');shade()};
 H.air=a=>{H.psi=a>=60?0:90*(1-a/60);H.valve.rotation.z=-a*RAD;H.gauge.set({p:H.psi});shade()};

 H.attach=r=>{H.rig=r;R.attach(r);r.world.attach(S.rcReset)};
 H.S=S;R.scene('joints');R.with('none');R.S.raFallen.visible=false;R.point.visible=false;
 const SHOW={job:[],takt:[],robot:['rcGrip'],place:['rcGrip','rcTray','rcOut','rcSign_chuck','rcSign_in','rcSign_out','rcDome'],grip:['rcFrame','rcJaw','rcCup','rcMag'],cups:['rcStand','rcSheet','rcPlate'],feed:['rcGrip','rcTray','rcBin','rcBelt'],tend:['rcGrip','rcTray','rcOut'],curtain:['rcGrip','rcTray','rcOut','rcCurtain','rcZone'],trap:['rcGrip','rcTray','rcOut','rcPost','rcFigA','rcFigB','rcFigC'],reset:['rcGrip','rcTray','rcOut','rcCurtain','rcFence','rcReset','rcScan','rcStopA','rcStopB'],lock:['rcGrip','rcTray','rcOut','rcCurtain','rcFence','rcAir','rcStopB'],hose:['rcGrip','rcHose','rcClampA','rcClampB'],run:['rcGrip','rcTray','rcOut','rcCurtain','rcFence','rcScan','rcStopA','rcStopB','rcAir']};
 H.sets=SHOW;
 const set=(title,right,rows)=>{H.title=title;H.right=right||'';H.tone='';H.rows=rows;H.draw()};H.set=set;
 H.jobs=()=>set('FOUR JOBS','WHICH ONE FITS?',[['A','Repair parts, each one different','1 to 3 of a kind'],['B','Steel flanges, 5.5 kg, in trays','300 a day'],['C','Soft seals, tangled in a box','500 a day'],['D','Machine frames, 90 kg','2 a week']].map(([no,a,r])=>({no,a,r,px:48})));
 /** The time table for v seconds with the door open. */
 H.time=v=>{H.v=v;const t=F.cut+v,ok=t<=F.target,x=100;H.cycle=t;set('TIME FOR ONE PART',t+' s',[{a:'Takt',bar:F.takt/x,bc:'#7d909a',r:'90 s'},{a:'Takt less 10%',bar:F.target/x,bc:'#7d909a',r:'81 s'},{a:'Door shut, cutting',bar:F.cut/x,r:'62 s'},{a:'Door open',bar:v/x,bc:'#ffb255',r:v+' s'},{a:'Cycle time',bar:t/x,bc:ok?'#38e27f':'#ff6a5c',mark:F.target/x,r:t+' s',on:true},{a:'Parts in the shift',r:String(Math.floor(F.avail/t))}]);H.tone=ok?'good':'bad';H.draw()};
 H.robots=()=>set('THREE ROBOTS','CHOOSE ONE',[...['A','B','C'].map(n=>{const s=F.sizes[n];return{no:n,a:'Carries '+s.load+' kg',b:'Reach '+s.reach.toLocaleString('en-US')+' mm',x:640}}),{},{a:'Gripper',r:'6.0 kg',hue:'#9fc0cc'},{a:'Two parts',r:'11.0 kg',hue:'#9fc0cc'},{a:'Space to the lathe',r:'300 to 900 mm',hue:'#9fc0cc'}]);
 H.tending=[2,5,0,7,3,6,1,4];H.lines=['Door opens','Grip the finished part','Chuck opens, part comes out','Blow the chips off the jaws','Blank goes in','Chuck closes','Arm out, ROBOT CLEAR','Door shuts, start'];
 H.mixed=()=>set('ONE ROUND AT THE LATHE','PUT IN ORDER',H.tending.map(i=>({a:H.lines[i]})));
 H.ordered=i=>set('ONE ROUND AT THE LATHE','',H.lines.map((a,j)=>({no:String(j+1),a,on:j===i})));
 H.plan=()=>set('THE CELL SO FAR','',[{a:'Job',r:'300 flanges a day'},{a:'Cycle time',r:'81 s'},{a:'Robot',r:'B, 20 kg'},{a:'Place',r:H.mm+' mm from the lathe'}]);
 H.scene=(name,o={})=>{
  H.where=name;H.spinning=false;H.sq=null;for(const n in S)S[n].visible=n==='rcBoard'&&!['grip','cups','hose'].includes(name)||SHOW[name].includes(n);
  L.scene('mach',{door:0});L.group.visible=!['job','grip','cups','hose'].includes(name);H.ctrl.visible=['lock','run'].includes(name);R.group.visible=['robot','place','feed','tend','curtain','trap','reset','lock','hose','run'].includes(name);own.raLock.visible=false;S.rcCurtain.position.x=EDGE+32*25.4*MM;
  H.setSize('B');H.place(F.place);H.jaw(1,9);H.jaw(-1,9);H.fill(0,0);H.gate.rotation.y=0;H.beams.visible=true;S.rcPost.position.set(BX+4.2*Math.cos(81*RAD),0,5.35+4.2*Math.sin(81*RAD));S.rcFigA.scale.set(1,1,1);S.rcFigA.position.set(BX+4.2*Math.cos(62*RAD),0,5.35+4.2*Math.sin(62*RAD));S.rcFigA.rotation.set(0,28*RAD,0);LAMP.blue.emissiveIntensity=.2;S.rcReset.position.set(4,4.4,13.4);L.nest.visible=false;R.state({power:true,mode:'AUTO',motors:true});
  if(R.group.visible)pose(HOME());H.plan();
  const f={job(){H.jobs()},takt(){H.time(o.v??35);L.door(0)},robot(){H.robots()},place(){H.place(o.mm??300);H.fill(6,6);H.chucked(H.fins[5]);pose(inChuck().q);H.plan();H.rows[3].r='?';H.draw()},
   grip(){H.gauges.set({off:false});[1.15,3.4,5.65].forEach((x,i)=>H.put(H.blanks[i],[x,[4.55,4.55,4.555][i],6.2]));S.rcJaw.position.y=5.9;H.jj.forEach(g=>g.position.x=0)},
   cups(){H.cups(o.d??20)},feed(){H.fill(6,0)},tend(){H.fill(6,0);H.chucked(H.fins[0]);L.door(1);H.mixed()},curtain(){H.fill(6,2);L.door(1);H.curtain(o.v??8);pose(overTray(nest('in',2),.3).q)},trap(){H.fill(6,3);L.door(1);H.swing(8)},reset(){H.fill(6,3);L.door(1)},lock(){H.fill(4,2);own.raLock.visible=true;R.state({power:false});H.air(0)},hose(){pose([-62,18,20,0,8,0]);H.hose(0)},run(){H.fill(6,0);H.chucked(H.fins[0]);L.door(1)}}[name];f?.();shade();return H};
 return H};

const row=(t,d)=>[t,d];
Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 ...Object.fromEntries(Array.from({length:ROWS},(_,i)=>['rcRow'+(i+1),row('Row '+(i+1)+' on the board','One line of the plan.')])),
 rcFloor:['Cell floor','Yellow lines show the space of the cell.'],rcBoard:['Planning board','The numbers of this cell.'],rcPart:['Flange','A round steel part, 150 millimeters wide.'],rcTray:['Tray with nests','Each blank lies in its own ring.'],rcOut:['Tray for finished parts','Six rings for six parts.'],rcBin:['Bin','The blanks lie in a heap.'],rcBelt:['Belt','The blanks lie loose, wherever they were dropped.'],
 rcSign_chuck:['Sign at the chuck','Can the hand get there with the right angle?'],rcSign_in:['Sign at the blanks','Can the hand reach all six rings?'],rcSign_out:['Sign at the finished parts','Can the hand reach all six rings?'],rcDome:['Reach of the wrist','The wrist cannot leave this dome.'],
 rcGrip:['Double gripper','Two hands: one takes the finished part, one brings the blank.'],rcJet:['Air jet','It blows the chips off the jaws.'],rcHose:['Hose','Air for the gripper.'],rcClampA:['Fixed clamp','It holds the hose on the forearm.'],rcClampB:['Turning clamp','It turns with the hand.'],
 rcFrame:['Test frame','Three grippers hold the same part.'],rcJaw:['Jaws with a spring','Air opens and closes them. The spring pushes them shut.'],rcCup:['Vacuum cup','A pump keeps the air out of the cup.'],rcMag:['Electromagnet','It is a magnet only while current flows.'],rcStand:['Stand','The sheet lies here.'],rcSheet:['Steel sheet','600 by 400 by 4 millimeters.'],rcPlate:['Plate with four cups','All four cups are the same size.'],
 rcCurtain:['Light curtain','Break a beam, and the robot stops.'],rcZone:['Way of the hand','How far a hand gets before the robot stands still.'],rcHand:['Test glove','A glove on a rod. No person does this test.'],rcFence:['Fence','It keeps people out and parts in.'],rcGate:['Gate with a switch','Opening it stops the robot.'],rcScan:['Safety scanner','It watches the floor and sees a person who stands inside.'],
 rcPost:['Old steel post','It stands inside the cell.'],rcFigA:['Test figure A','Foam, as wide as a person.'],rcFigB:['Test figure B','Foam, as wide as a person.'],rcFigC:['Test figure C','Foam, as wide as a person.'],rcReset:['Reset button','It allows a new start. It does not start the robot.'],rcSight:['Lines of sight','What the person at the button can see.'],rcStopA:['Emergency stop at the gate','Push it to stop everything.'],rcStopB:['Emergency stop at the lathe','Push it to stop everything.'],
 rcAir:['Air supply','It feeds the gripper, the chuck and the door.'],rcValve:['Lockout valve','Shut, it lets the old air out and takes a lock.'],rcLock:['Lock and tag','Your own lock on the air valve.']});
})();
