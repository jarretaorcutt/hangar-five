/* A manual engine lathe on a bench, for the lesson "Turn a part on a lathe".
   Rig.Gear.lathe() gives back {group, scene(name,how)} and the moving pieces. Load kit.js and measuring.js first: the micrometer comes from there.

   The lathe is built in its own inches. x runs along the bed with 0 at the front of the chuck jaws, y=0 and z=0 is the spindle axis, +z is the operator.
   U is how large one lathe inch is on the bench, and Rig.Lathe.at(x,y,z) turns a place on the lathe into a place on the stage.
   What must be true is worked out, not painted:
     the cross slide dial has 100 lines, one line is 0.001 inch of tool travel, one turn is 0.100 inch
     the bar is made again from its list of diameters each time the tool moves, so it is as thin as the tool left it
     the thread is a real right-hand helix with 10 threads an inch, cut in step with the spindle
   Stations, one at a time: lathe, holes, chips, faults.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock,skinOf}=Rig.Kit;
const U=.3,OX=-1.05,AY=TOP+.04+11.1*U,at=(x,y=0,z=0)=>[OX+x*U,AY+y*U,z*U];
/** The training part, and the thread it carries (3/4-10 UNC-2A, limits from TC 9-524 Table 7-10). */
const JOB={stock:1,turn:.745,len:1.5,tpi:10,depth:.0613,free:4};
Rig.Lathe={U,at,JOB};
const PAINT=['paint',{color:'#8fa5a3'}],DARKP=['powder',{color:'#37454b'}],IRON=['castIron',{color:'#59636a'}],GROUND=['steel',{color:'#b9c1c7',rough:.26}],SATIN=['stainless',{color:'#cfd4d8',rough:.36}],BLACK=['steel',{color:'#3a4147',rough:.45}],HSS=['steel',{color:'#c9ced2',rough:.16}],STOCK=['steel',{color:'#7f868c',rough:.6}],CUT=['stainless',{color:'#e4e8eb',rough:.2}],CHIP=['steel',{color:'#c8b07a',rough:.3}],INK=['cloth',{color:'#050607',rough:1}],KNOB=['plastic',{color:'#15191c',rough:.3}],RED=['gloss',{color:'#d0211c'}],CREAM='#f4f1e6',TOOLR=['plastic',{color:'#c0392b',rough:.4}];
const unit=()=>new T.BoxGeometry(1,1,1),word=(s,o)=>Rig.Measuring.word(s,o);
/** A handwheel on its own z axis: rim, hub, three spokes, one handle to crank. */
function wheel(k,R){k.ring('chrome',R,R*.1,0,0,0,{axis:'z',seg:56,thin:12});k.cyl(SATIN,R*.27,.55,0,0,-.05,{axis:'z',bevel:.06});for(let i=0;i<3;i++){const a=i*2*PI/3+.5;k.box(SATIN,R*.8,R*.17,.16,Math.cos(a)*R*.56,Math.sin(a)*R*.56,0,{r:.05,rot:[0,0,a]})}const h=k.at(Math.cos(.5+PI)*R,Math.sin(.5+PI)*R,0);h.cyl(SATIN,.1,.5,0,0,.2,{axis:'z'});h.lathe(KNOB,[[0,1.35],[.2,1.35,.12],[.24,.9,.2],[.15,.35,.1],[0,.35]],0,0,0,{axis:'z'})}
/** A graduated collar with 100 lines on its own z axis. The number at the top, under the mark, is the reading. */
function drum(k,R){k.cyl(SATIN,R,.95,0,0,0,{axis:'z',bevel:.03,seg:72});const l=[];for(let i=0;i<100;i++){const a=PI/2+i*PI/50,s=i%10===0?.4:i%5===0?.29:.19;l.push([Math.cos(a)*R,Math.sin(a)*R,-.45+s/2,0,0,a,.012,.017,s])}k.many(INK,unit(),l);for(let i=0;i<10;i++)k.at(0,0,0,[0,0,i*PI/5]).print(word(String(i*10),{w:160,px:96}),.42,.34,0,R+.006,.16,[-PI/2,0,0])}
/** A curl of chip. */
const curl=(k,x,y,z,o={})=>k.helix(CHIP,o.R||.16,o.p||.13,o.n||4,o.r||.026,x,y,z,{rot:o.rot||[0,0,PI/2],steps:12,seg:5});
const card=(k,w,h,draw,x,y,z,rot=[-.2,0,0])=>{const q=k.at(x,y,z,rot);q.box(['paper',{color:CREAM}],w,h,.05,0,h/2,0,{r:.015});q.print(Rig.print(Math.round(w*280),Math.round(h*280),(g,W,H)=>{g.fillStyle=CREAM;g.fillRect(0,0,W,H);draw(g,W,H)}),w-.05,h-.05,0,h/2,.028);q.box(BLACK,w*.5,.07,.4,0,.03,-.05,{r:.02})};

G.lathe=()=>{
 const S={},H={S,rpm:0,lines:0,dia:1,free:1.5,length:0,theta:0,zeroR:.5};
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // ---------- the lathe ----------
   const s=st('latheSet',0,0,0),L=s.at(OX,AY-TOP-.04,0);L.group.scale.setScalar(U);L.group.userData.keep=true;H.L=L.group;
   // Chip pan, feet and splash guard
   const pan=L.part('chipPan');pan.box(DARKP,37.5,.16,15,3.4,-10.98,.6,{r:.05});for(const z of [-6.8,8])pan.box(DARKP,37.5,1,.16,3.4,-10.5,z,{r:.05});for(const x of [-15.3,22.1])pan.box(DARKP,.16,1,15,x,-10.5,.6,{r:.05});
   for(const x of [-10,17.5])pan.box(PAINT,x<0?9:6,1.5,6.6,x,-10.2,0,{r:.15});
   const sp=L.part('splash');sp.box(PAINT,26.4,15.5,.14,8.9,-2.6,-6.9,{r:.05});sp.box(PAINT,26.4,.5,.7,8.9,5.1,-6.7,{r:.1});
   sp.print(Rig.print(1300,760,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);const X=150,Y=250,q=230;g.strokeStyle='#1d2a33';g.lineWidth=6;g.strokeRect(X,Y-q/2,2.5*q*.8,q);g.strokeRect(X+2*q,Y-q*.36,1.5*q,q*.72);g.lineWidth=2;for(let i=0;i<13;i++){g.beginPath();g.moveTo(X+2*q+45+i*23,Y-q*.36);g.lineTo(X+2*q+34+i*23,Y+q*.36);g.stroke()}g.setLineDash([30,8,8,8]);g.beginPath();g.moveTo(X-60,Y);g.lineTo(X+3.5*q+60,Y);g.stroke();g.setLineDash([]);
     text(g,'Ø 1.000',X+60,Y-150,44);text(g,'1.500',X+2.62*q,Y-128,44);text(g,'3/4-10 UNC-2A',X+2*q+10,Y+128,44,'#b5161c',{w:800});text(g,'TURN Ø .745 ± .002 BEFORE THREADING',60,470,36);text(g,'LOW-CARBON STEEL',60,530,36);titleBlock(g,w-30,h-24,560,210,{title:'THREADED STUD',no:'H5-410',rev:'A'})}),10.5,6.14,14.4,1.7,-6.8);
   // Bed: two ways, each with a V on top, tied by ribs
   const bed=L.part('latheBed'),rail=[[-.95,-5.25,.05],[-.45,-5.25,.03],[-.05,-4.8,.04],[.35,-5.25,.03],[.95,-5.25,.05],[.95,-6,.1],[.5,-6.3,.1],[.5,-8.9,.1],[.95,-9.2,.1],[.95,-9.6,.1],[-.95,-9.6,.1],[-.95,-9.2,.1],[-.5,-8.9,.1],[-.5,-6.3,.1],[-.95,-6,.1]];
   for(const z of [-2.7,2.7])bed.plate(GROUND,rail,37,3.4,0,z,{rot:[0,PI/2,0],bevel:.03});for(let x=-3;x<22;x+=4)bed.box(IRON,.7,3,4.6,x,-7.7,0,{r:.1});
   bed.box(GROUND,25,.35,.3,9,-6.15,3.55,{r:.03});
   // Leadscrew and feed rod
   const ls=L.part('leadscrew',0,-7.3,4.6);ls.group.userData.keep=true;H.screw=ls.group;const tp=[[0,21.6],[.42,21.6]];for(let x=21.4;x>-4.6;x-=.2)tp.push([.42,x],[.34,x-.07],[.34,x-.11]);tp.push([.34,-4.8],[0,-4.8]);ls.lathe(GROUND,tp,0,0,0,{axis:'x',seg:16});
   const fr=L.part('feedRod');fr.cyl(GROUND,.3,26.6,8.4,-8.7,4.6,{axis:'x',seg:20});fr.box(PAINT,1.1,3,2,21.7,-7.9,4.2,{r:.2});for(const y of [-7.3,-8.7])fr.cyl(SATIN,.62,.3,22.3,y,4.6,{axis:'x'});
   // Headstock
   const hd=L.part('headstock');hd.box(PAINT,10.6,8.8,8.8,-9.8,-.7,0,{r:.55,s:5});hd.box(PAINT,10.2,.55,8.3,-9.8,3.85,0,{r:.25});hd.box(PAINT,1.3,12.6,9.2,-15.6,-2.2,0,{r:.4,s:4});hd.box(PAINT,10.4,4.5,2.4,-9.9,-7.6,4.1,{r:.3});
   hd.lathe(GROUND,[[0,-3.6],[1.7,-3.6,.05],[1.7,-4.1,.05],[2.1,-4.1,.08],[2.1,-4.7],[0,-4.7]],0,0,0,{axis:'x',seg:48});
   for(const [x,a] of [[-12.6,.5],[-9.6,-.35]]){hd.cyl(BLACK,1.15,.35,x,.9,4.5,{axis:'z',seg:40});const q=hd.at(x,.9,4.8,[0,0,a]);q.cyl(SATIN,.5,.6,0,0,.1,{axis:'z'});q.box(SATIN,.34,2.1,.3,0,.95,.25,{r:.1});q.ball(KNOB,.36,0,2.15,.3)}
   for(const [x,a] of [[-13,-.4],[-10.4,.3],[-7.8,0]]){const q=hd.at(x,-7.2,5.4,[0,0,a]);q.cyl(BLACK,.8,.3,0,0,.05,{axis:'z',seg:36});q.box(SATIN,.3,1.5,.26,0,.4,.3,{r:.09});q.ball(KNOB,.27,0,1.2,.4)}
   hd.print(Rig.print(760,300,(g,w,h)=>{g.fillStyle='#16222a';g.fillRect(0,0,w,h);text(g,'THREADS PER INCH',w/2,40,40,'#e9eef0',{a:'center',w:800});[['EVEN','ANY NUMBERED LINE'],['ODD','LINE 1 OR 3'],['HALF','LINE 1 ONLY']].forEach(([a,b],i)=>{text(g,a,40,105+i*56,38,'#ffd27a',{w:800});text(g,b,230,105+i*56,38,'#e9eef0')});text(g,'Designed by J. A. Orcutt',w/2,274,26,'#9fb0b8',{a:'center'})}),5.6,2.2,-9.2,-3.45,4.42);
   const face=live(512,256,(g,w,h,q)=>{g.fillStyle='#07130e';g.fillRect(0,0,w,h);text(g,'RPM',28,46,40,'#7fa894');text(g,String(q.v||0),w-30,150,150,'#8df0b4',{a:'right',w:800})},{glow:.6});H.face=face;hd.box(BLACK,3,1.6,.3,-6.2,2.2,4.45,{r:.1});hd.print(face.m,2.7,1.35,-6.2,2.2,4.61);
   const es=L.part('eStop',-6.6,-.6,4.4);es.cyl(['plastic',{color:'#e8b820'}],.95,.25,0,0,.08,{axis:'z',seg:36});es.cyl(BLACK,.4,.5,0,0,.35,{axis:'z'});es.lathe(RED,[[0,.95],[.45,.93,.1],[.72,.75,.1],[.72,.5,.08],[0,.5]],0,0,0,{axis:'z',seg:36});
   // Spindle: chuck, jaws and bar turn together
   const sn=L.at();sn.group.userData.keep=true;H.spindle=sn.group;const ck=sn.part('latheChuck');
   ck.lathe(SATIN,[[.62,-.9,.03],[2.8,-.9,.12],[3,-1.1,.06],[3,-3.45,.12],[0,-3.45]],0,0,0,{axis:'x',seg:72});ck.cyl(BLACK,.62,.1,-1.3,0,0,{axis:'x'});
   for(let i=0;i<3;i++){const a=i*2*PI/3,q=ck.at(0,0,0,[a,0,0]);q.cyl(BLACK,.42,.05,-2.2,2.985,0,{});q.box(INK,.4,.06,.4,-2.2,3,0,{r:.01});const j=ck.at(0,0,0,[a+PI/3,0,0]);j.plate(GROUND,[[-1,.5],[0,.5,.03],[0,1.1,.03],[-.27,1.1,.03],[-.27,1.75,.03],[-.54,1.75,.03],[-.54,2.45,.04],[-1,2.45]],.85,0,0,0,{bevel:.03});j.box(BLACK,.03,2.2,1.06,-.895,1.75,0,{r:.01})}
   const br=sn.part('latheBar');br.group.userData.keep=true;H.bar=br.group;
   // Chuck key
   const ky=L.part('chuckKey',-2.2,0,0);ky.group.userData.keep=true;H.key=ky.group;ky.box(BLACK,.38,.7,.38,0,3.1,0,{r:.03});ky.cyl(BLACK,.45,2.2,0,4.4,0,{bevel:.08});ky.cyl(SATIN,.2,4.6,0,5.1,0,{axis:'x',bevel:.08});for(const x of [-2.3,2.3])ky.ball(SATIN,.28,x,5.1,0);
   // Guard: a clear hood that swings up on a bar behind the chuck
   const gd=L.part('chuckGuard',0,3.2,-3.9);gd.group.userData.keep=true;H.guardG=gd.group;gd.cyl(SATIN,.22,4.2,-2.4,0,0,{axis:'x'});gd.add(skinOf(1,20,(u,v)=>{const a=mix(-.95,1.45,v);return[-3.9+u*3.1,-3.2+Math.cos(a)*3.9,3.9+Math.sin(a)*3.9]}),['glass',{clear:.13,side:T.DoubleSide}]);for(const x of [-3.9,-.8]){const p=[];for(let i=0;i<=16;i++){const a=mix(-.95,1.45,i/16);p.push(V(x,-3.2+Math.cos(a)*3.9,3.9+Math.sin(a)*3.9))}gd.tube(DARKP,p,.09,{soft:true,seg:8})}

   // Carriage. Its zero is where the tool tip stands along the bar.
   const c=L.part('latheCarriage');c.group.userData.keep=true;H.car=c.group;c.box(IRON,6.8,1,3.2,.8,-4.55,3.4,{r:.12});c.box(IRON,6.8,1,2.6,.8,-4.55,-3.2,{r:.12});c.box(IRON,3.9,1.1,8.6,.9,-4.5,.1,{r:.1});c.box(PAINT,8.2,5,1.7,.5,-7.4,5.5,{r:.3,s:4});c.cyl(SATIN,.95,1,.9,-4.35,5.5,{axis:'z',seg:40});c.box(INK,.025,.012,.4,.9,-3.4,5.78,{r:.002});c.box(RED,.05,.02,.16,.9,-3.395,5.6,{r:.004});
   const cw=c.part('wheelCarriage',-2.3,-7.7,7.3);wheel(cw,1.65);H.wCar=cw.group;cw.group.userData.keep=true;c.cyl(SATIN,.7,.7,-2.3,-7.7,6.6,{axis:'z'});
   const xw=c.part('wheelCross',.9,-4.35,7.7);xw.group.userData.keep=true;H.wCross=xw.group;wheel(xw,1.35);c.cyl(SATIN,.3,1,.9,-4.35,7,{axis:'z'});
   const dr=c.part('crossDial',.9,-4.35,6.48);dr.group.userData.keep=true;H.drum=dr.group;drum(dr,.95);
   const hn=c.part('halfNut',2.6,-7.6,6.45);hn.group.userData.keep=true;H.lever=hn.group;hn.cyl(SATIN,.5,.4,0,0,0,{axis:'z'});hn.box(SATIN,.32,2.1,.26,0,.95,.2,{r:.1});hn.ball(RED,.38,0,2.1,.25);
   c.print(word('HALF NUT',{w:420,h:90,px:64,c:'#f2f4f4'}),1.7,.36,2.6,-9,6.36);
   const fl=c.at(.6,-8.5,6.45);fl.cyl(SATIN,.4,.4,0,0,0,{axis:'z'});fl.box(SATIN,.26,1.4,.24,0,.6,.2,{r:.08});fl.ball(KNOB,.28,0,1.35,.25);
   const td=c.part('threadDial',-3.1,-4.7,6.1);td.cyl(PAINT,.75,1.1,0,-.75,-.3,{bevel:.1});td.cyl(SATIN,1.02,.3,0,-.12,0,{bevel:.04,seg:48});td.box(RED,.07,.05,.3,0,.045,.88,{r:.01});const tt=td.at(0,.05,0);tt.group.userData.keep=true;H.tdisk=tt.group;tt.cyl(SATIN,.74,.1,0,0,0,{bevel:.02,seg:48});tt.print(Rig.print(512,512,(g)=>{g.clearRect(0,0,512,512);for(let i=0;i<8;i++){g.save();g.translate(256,256);g.rotate(PI-i*PI/4);g.fillStyle='#0b0f12';g.fillRect(i%2?-5:-8,i%2?-238:-246,i%2?10:16,i%2?50:84);if(i%2===0){g.translate(0,-112);g.rotate(PI);text(g,String(i/2+1),0,0,110,'#0b0f12',{a:'center',w:800})}g.restore()}},{transparent:true}),1.46,1.46,0,.055,0,[-PI/2,0,0]);

   // Cross slide. Its zero is where the tool tip stands across the bar.
   const x=c.part('crossSlide');x.group.userData.keep=true;H.cross=x.group;x.box(GROUND,3.2,.95,7,1.1,-3.5,1.2,{r:.06});x.cyl(GROUND,1.6,.45,1.5,-2.85,2.5,{seg:56,bevel:.04});const mk=[];for(let i=0;i<=24;i++){const a=PI/2-1+i/12;mk.push([1.5+Math.cos(a)*1.6,-2.8,2.5+Math.sin(a)*1.6,0,-a,0,.012,i%4?.14:.24,.02])}x.many(INK,unit(),mk);
   const cr=x.at(1.5,0,2.5,[0,PI/6,0]);cr.box(IRON,2.1,.55,5.6,0,-2.38,.5,{r:.06});cr.cyl(SATIN,.62,.5,0,-2.1,3.5,{axis:'z'});cr.box(RED,.05,.02,.2,0,-1.475,3.64,{r:.004});
   const sw=cr.part('wheelCompound',0,-2.1,4.95);sw.group.userData.keep=true;H.wComp=sw.group;wheel(sw,.95);cr.cyl(SATIN,.24,.8,0,-2.1,4.5,{axis:'z'});const cd=cr.at(0,-2.1,4.05);cd.group.userData.keep=true;H.cdrum=cd.group;cd.cyl(SATIN,.58,.6,0,0,0,{axis:'z',seg:48});cd.many(INK,unit(),Array.from({length:50},(_,i)=>{const a=i*PI/25;return[Math.cos(a)*.58,Math.sin(a)*.58,-.2,0,0,a,.012,.015,i%5?.14:.24]}));
   const cs=cr.part('compound');cs.group.userData.keep=true;H.comp=cs.group;cs.box(GROUND,1.9,.85,4.6,0,-1.72,-.1,{r:.06});
   const tb=cs.at(0,0,0,[0,-PI/6,0]),tl=tb.part('toolPost',-1.5,0,-2.5);tl.group.userData.keep=true;H.tool=tl.group;tl.box(BLACK,1.9,1.95,1.9,1.95,-.3,2.5,{r:.08});tl.cyl(SATIN,.42,.55,1.95,.95,2.5,{seg:6,bevel:.05});tl.cyl(BLACK,.75,.2,1.95,.72,2.5,{seg:40});const lv=tl.at(1.95,1,2.5,[0,.6,0]);lv.cyl(SATIN,.13,2.1,1.1,.3,0,{rot:[0,0,-PI/2+.25]});lv.ball(KNOB,.26,2.15,.57,0);
   tl.box(BLACK,1.05,1.5,2.5,.5,-.3,2.3,{r:.06});for(let i=0;i<3;i++)tl.cyl(SATIN,.14,.4,.3,.6,1.5+i*.75,{seg:6,bevel:.03});
   const t1=tl.part('turnTool');t1.group.userData.keep=true;H.t1=t1.group;t1.plate(HSS,[[0,0,.03],[.52,.14],[.52,2.4],[.07,2.4],[.07,.5]],.42,0,-.21,0,{rot:[PI/2,0,0],bevel:.012});
   const t2=tl.part('threadTool');t2.group.userData.keep=true;H.t2=t2.group;t2.plate(HSS,[[0,0],[.29,.5],[.29,2.4],[-.12,2.4],[-.12,.7],[-.17,.295]],.42,0,-.21,0,{rot:[PI/2,0,0],bevel:.006});
   const cp=tl.part('chipCurl');cp.group.userData.keep=true;H.chip=cp.group;curl(cp,.12,.12,.1,{n:5,R:.13,p:.12,rot:[.5,.3,-1]});curl(cp,.35,.5,.35,{n:4,R:.15,rot:[.2,.9,-.6]});

   // Tailstock. Its zero is the point of the center.
   const t=L.part('tailstock');t.group.userData.keep=true;H.tail=t.group;t.cyl(PAINT,1.55,5.4,6.9,0,0,{axis:'x',seg:48,bevel:.25});t.plate(PAINT,[[-1.5,.6,.1],[1.5,.6,.1],[1.9,-2.6,.6],[3.6,-3.9,.3],[3.6,-4.5,.1],[-3.6,-4.5,.1],[-3.6,-3.9,.3],[-1.9,-2.6,.6]],4.6,7.1,0,0,{rot:[0,PI/2,0],bevel:.12});t.box(IRON,4.9,.6,7.2,7.1,-4.72,0,{r:.08});t.cyl(SATIN,.16,2,6,1.9,.6,{rot:[.5,0,.5]});t.ball(KNOB,.3,5.55,2.85,1.1);const cl=t.at(8.6,-3.3,3);cl.cyl(SATIN,.3,.9,0,0,.2,{axis:'z'});cl.box(SATIN,.3,2.6,.28,.35,1.2,.6,{r:.1,rot:[0,0,-.3]});cl.ball(KNOB,.34,.75,2.5,.6);
   const qu=t.at();qu.group.userData.keep=true;H.quill=qu.group;qu.sleeve(GROUND,.8,3.4,.42,3.5,0,0,{axis:'x',seg:40,bevel:.03});qu.cyl(BLACK,.4,.05,2.2,0,0,{axis:'x'});qu.many(INK,unit(),Array.from({length:14},(_,i)=>[2.2+i*.125,.8,.0,0,0,0,.02,.012,i%4?.16:.3]));
   const liveCenter=q=>{q.lathe(GROUND,[[0,0],[.35,-.606,.01],[.35,-.75],[.78,-.78,.06],[.78,-1.75,.06],[.38,-1.78],[.36,-2.4],[0,-2.4]],0,0,0,{axis:'-x',seg:40});q.ring(BLACK,.785,.03,1.1,0,0,{axis:'x',seg:40})};
   const ce=qu.part('tailCenter');ce.group.userData.keep=true;H.center=ce.group;liveCenter(ce);const tw=t.part('wheelTail',10.9,0,0,[0,PI/2,0]);tw.group.userData.keep=true;H.wTail=tw.group;wheel(tw,1.7);t.cyl(SATIN,.7,.9,9.9,0,0,{axis:'x'});
   const sc=L.part('spareCenter');sc.group.userData.keep=true;H.spare=sc.group;liveCenter(sc);
   // Micrometer around the bar
   const mi=L.part('micrometer',3,0,0,[0,-PI/2,0]);mi.group.userData.keep=true;H.mic=mi.group;const mm=mi.at();mm.group.userData.keep=true;H.micSet=Rig.Measuring.mic(mm,{});
   // Thread pitch gage: a leaf with ten teeth to the inch
   const pg=L.part('pitchGage');pg.group.userData.keep=true;H.gage=pg.group;const lf=[[0,.75,.03],[0,.0758]];for(let i=0;i<10;i++)lf.push([i*.1+.00625,.0758],[i*.1+.05,0],[i*.1+.09375,.0758]);lf.push([1,.0758],[1,.75,.03]);pg.plate(SATIN,lf,.05,0,0,0,{bevel:.003});pg.print(word('10',{w:200,h:128,px:104}),.42,.27,.5,.42,.027);pg.box(SATIN,.8,.4,.03,1.3,.6,0,{r:.01});pg.box(BLACK,1.8,.62,.34,2.3,.62,0,{r:.12});for(const z of [-.09,.09])pg.plate(SATIN,[[2,.75,.05],[2.6,1.6,.05],[2.9,1.45,.05],[2.5,.6,.05]],.04,0,0,z,{bevel:.003});
   // Loose chips in the pan
   const lo=L.part('looseChips');H.loose=lo.group;const rnd=Rig.rng(7),spots=[];for(let i=0;i<46;i++)spots.push([1+rnd()*8,-10.7,-1+rnd()*6,rnd()*3,rnd()*6,rnd()*3,.8+rnd()*.7]);lo.many(CHIP,Rig.form.helix(.16,.12,2.2,.03,{steps:9,seg:4}),spots);
   L.group.updateMatrixWorld(true)}

  { // ---------- three ways to make a hole ----------
   const s=st('holesSet',.7,0,0),K=.96;const rack=(x,z)=>{for(const d of [-.5,.5])s.plate(BLACK,[[-.45,0,.03],[.45,0,.03],[.45,.62,.03],[.3,.62,.03],[0,.36,.03],[-.3,.62,.03],[-.45,.62,.03]],.16,x+d,0,z,{rot:[0,PI/2,0]})};
   const cdr=s.part('centerDrill',.4,.62,1.5);rack(.4,1.5);const cg=cdr.at();cg.group.scale.setScalar(K);cg.lathe(HSS,[[0,1.25],[.055,1.2],[.065,1.02],[.22,.75],[.22,-.75],[.065,-1.02],[.055,-1.2],[0,-1.25]],0,0,0,{axis:'-x',seg:28});for(const e of [-1,1])for(const z of [-1,1])cg.box(INK,.42,.05,.03,e*1.0,.0,z*.1,{r:.01});
   const tdr=s.part('twistDrill',-2.6,.62,1.5);rack(-2.6,1.5);const tg=tdr.at();tg.group.scale.setScalar(K);const R=.25;tg.add(skinOf(90,28,(u,v)=>{const xx=-1.45+u*2,a=v*2*PI,tw=u*2*PI*1.5,f=Math.cos(a*2),dip=f>.1?1-.5*Math.pow((f-.1)/.9,.8):1,tip=clamp((xx+1.45)/(.15),0.02,1),r=R*dip*tip;return[xx,Math.cos(a+tw)*r,Math.sin(a+tw)*r]}),HSS);tg.cyl(HSS,R*.98,1,1.03,0,0,{axis:'x'});tg.group.children[0].material=Rig.skin('stainless',{color:'#cfd4d8',rough:.22,side:T.DoubleSide});
   const bb=s.part('boringBar',3.4,.62,1.5);rack(3.55,1.5);const bg=bb.at();bg.group.scale.setScalar(K);bg.cyl(BLACK,.24,2.9,.05,0,0,{axis:'x',bevel:.03});bg.box(HSS,.16,.16,.52,-1.25,.02,.14,{r:.01});bg.cyl(SATIN,.07,.03,-1.25,.235,0,{seg:6});
   for(const [p,x,l] of [[cdr,-2.6,'CENTER DRILL'],[tdr,.4,'TWIST DRILL'],[bb,3.4,'BORING BAR']])p.print(Rig.print(560,110,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,l,w/2,h/2+3,64,'#16212b',{a:'center',w:800})}),1.9,.37,0,-.42,.86,[-.5,0,0]);
   const co=s.part('holeCuts',.4,1.05,-1.2);H.cuts=co.group;co.group.userData.keep=true;const cut=(x,h,l)=>{const q=co.at(x,0,0),pr=[...h,[.75,1.1],[.75,-1.1],[0,-1.1]];q.lathe(['steel',{color:'#8b9298',rough:.45}],pr,0,0,0,{rot:[0,0,PI/2],from:PI/2,arc:PI,seg:56});for(const e of [0,1])q.add(Rig.form.section(pr,PI/2+e*PI),['stainless',{color:'#dfe3e6',rough:.3,side:T.DoubleSide}],0,0,0,[0,0,PI/2]);q.box(BLACK,1.6,.3,1,0,-.88,-.3,{r:.05});q.print(Rig.print(620,110,(g,w,H2)=>{g.fillStyle='#16222a';g.fillRect(0,0,w,H2);text(g,l,w/2,H2/2+3,60,'#f3f5f5',{a:'center',w:800})}),1.9,.34,0,1.02,.05)};
   cut(-3,[[0,.6],[.08,.65],[.08,.85],[.24,1.1]],'1  STARTED');cut(0,[[0,-.65],[.3,-.45],[.3,1.1]],'2  DRILLED');cut(3,[[0,-.6],[.4,-.6],[.4,1.1]],'3  BORED TRUE')}

  { // ---------- clearing chips ----------
   const s=st('chipsSet',.6,0,0);const tr=s.part('chipTray');tr.box(DARKP,8.6,.08,2.3,0,.04,-1.5,{r:.03});for(const z of [-2.62,-.38])tr.box(DARKP,8.6,.35,.08,0,.18,z,{r:.03});for(const x of [-4.3,4.3])tr.box(DARKP,.08,.35,2.3,x,.18,-1.5,{r:.03});
   const lg=s.part('chipLong',-2.1,.35,-1.5),p=[],r=Rig.rng(5);for(let i=0;i<=230;i++){const a=i*.42,b=i/230;p.push(V(Math.sin(b*9)*1.35+Math.cos(a)*.17,.38+.34*Math.sin(b*23+1)+Math.sin(a)*.17,Math.cos(b*13)*.62+Math.cos(a*.5)*.05))}lg.tube(CHIP,p,.03,{soft:true,seg:5,steps:900});H.long=lg.group;lg.group.userData.keep=true;
   const sh=s.part('chipShort',2.1,.12,-1.5),l=[];for(let i=0;i<70;i++){const q=Math.sqrt(r())*1,a=r()*6.3;l.push([Math.cos(a)*q*1.5,.05+(1-q)*.42*r(),Math.sin(a)*q*.85,r()*3,r()*6,r()*3,.8+r()*.5])}sh.many(CHIP,Rig.form.helix(.13,.1,1.4,.028,{steps:11,seg:5}),l);
   for(const [x,t] of [[-2.1,'LONG RIBBON'],[2.1,'SHORT CURLS']])s.print(Rig.print(620,110,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,t,w/2,h/2+3,64,'#16212b',{a:'center',w:800})}),1.9,.34,x,.2,-.33);
   const pl=s.part('chipPliers',-3.1,.14,1.5);pl.group.userData.keep=true;H.pliers=pl.group;for(const e of [-1,1]){const q=pl.at(0,.02*e,0,[0,0,0]);q.plate(SATIN,[[-1.35,.0*e],[-1.35,.05*e],[-.35,.22*e],[.1,.2*e],[.25,-.12*e],[-.1,-.12*e],[-.35,.0*e]],.14,0,0,0,{rot:[-PI/2,0,0],bevel:.02});q.tube(TOOLR,[V(.12,0,.05*e),V(.5,0,.3*e),V(1,0,.38*e),V(1.75,0,.3*e)],.12,{soft:true,seg:12})}pl.cyl(SATIN,.15,.24,0,0,0,{});
   const bh=s.part('chipBrush',-.2,.24,1.5,[0,-.12,0]);bh.box(['wood',{color:'#b98a55'}],1.5,.18,.42,.75,0,0,{r:.08});bh.box(['wood',{color:'#b98a55'}],1.1,.2,.62,-.45,0,0,{r:.06});const hb=[];for(let i=0;i<150;i++)hb.push([-.95+(i%15)*.072,-.03+r()*.02,.36+Math.floor(i/15)*.0-.0,PI/2,0,0,.022,.62,.022]);for(let i=0;i<150;i++){hb[i][1]=-.07+Math.floor(i/15)*.015}bh.many(['cloth',{color:'#1b1b1c'}],unit(),hb.map(q=>[q[0],q[1],.58,q[3],0,0,.035,.6,.022]));
   const gl=s.part('chipGlove',2.8,.13,1.45);const GL=['cloth',{color:'#b9925c'}];gl.box(GL,1.05,.2,.95,0,0,0,{r:.1,s:4});gl.box(['cloth',{color:'#8c2f2b'}],.42,.22,1.02,.68,0,0,{r:.08});[-.34,-.12,.11,.33].forEach((z,i)=>gl.tube(GL,[V(-.42,0,z),V(-.8,0,z*1.12),V(-[1.02,1.2,1.24,1.08][i],0,z*1.2)],.105,{soft:true,seg:12}));gl.tube(GL,[V(.1,0,.4),V(-.2,0,.68),V(-.5,0,.78)],.11,{soft:true,seg:12});
   const rg=s.part('chipRag',4.65,.1,1.45);rg.add(skinOf(30,30,(u,v)=>{const X=(u-.5)*1.45,Z=(v-.5)*1.35;return[X+.05*Math.sin(v*9),.09+.08*Math.sin(X*6+Z*3)+.06*Math.cos(Z*8-X*2),Z+.05*Math.sin(u*8)]},null,true),['cloth',{color:'#a8322d',side:T.DoubleSide}])}

  { // ---------- three finished bars, three faults ----------
   const s=st('faultsSet',.5,0,0),mt=Rig.skin('stainless',{color:'#dde2e5',rough:.24});
   const bar=(n,x,l,rad,o={})=>{const p=s.part(n,x,1.2,.4),pts=[];const N=o.n||2;if(o.nub)pts.push([0,1.46],[.08,1.44],[.11,1.3],[.5,1.3]);else pts.push([0,1.3]);for(let i=0;i<=N;i++){const y=1.3-2.6*i/N;pts.push([rad(y),y])}pts.push([0,-1.3]);p.add(Rig.form.lathe(pts,{seg:56}),mt,0,0,0,o.end?[0,-.62,-PI/2]:[0,0,-PI/2]);for(const d of o.end?[0]:[-.8,.8])s.plate(BLACK,[[-.55,0,.03],[.55,0,.03],[.55,.95,.03],[.42,.95,.03],[0,.5,.03],[-.42,.95,.03],[-.55,.95,.03]],.18,x+d,0,.4,{rot:[0,PI/2+(o.end?-.62:0),0]});
    p.box(['paper',{color:CREAM}],2.75,1.15,.05,0,1.75,-.7,{r:.02});for(const d of [-1,1])p.box(BLACK,.07,2.6,.06,d,-.02,-.74,{r:.01});p.print(Rig.print(825,345,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,l[0],w/2,60,56,'#5b6770',{a:'center',w:800});text(g,'CHUCK END',30,150,38,'#5b6770');text(g,'TAIL END',w-30,150,38,'#5b6770',{a:'right'});text(g,l[1],30,245,96,'#16212b',{w:800});text(g,l[2],w-30,245,96,'#16212b',{a:'right',w:800})}),2.69,1.12,0,1.75,-.672)};
   bar('faultChatter',-3.1,['BAR A','.7450','.7450'],y=>.5+.014*Math.cos(y*46),{n:180});bar('faultTaper',.2,['BAR B','.7450','.7490'],y=>.44+.1*(y+1.3)/2.6);bar('faultNub',3.4,['BAR C','.7450','.7450'],()=>.5,{nub:true,end:true})}
 },{scale:1});

 // ---------- what moves ----------
 const shade=()=>Rig.current?.rig.shade(),W={};H.W=W;const mats={};
 const put=(geo,m,raw)=>{const o=new T.Mesh(geo,Rig.skin(...m));o.castShadow=o.receiveShadow=true;if(!raw)o.rotation.z=-PI/2;H.bar.add(o)};
 /** Make the bar again from W: free end, list of [where a diameter starts, diameter], center hole, what facing left, thread. */
 H.draw=()=>{for(const o of H.bar.children.slice()){o.geometry.dispose();H.bar.remove(o)}
  const {free,steps,hole,pip,thread,ch=0}=W;H.free=free;const list=steps.filter(q=>q[0]<free-1e-4);
  const nose=(r,x)=>hole?[[0,x-.42],[.07,x-.38],[.07,x-.27],[.23,x]]:[[0,x]];
  list.forEach(([a,d],i)=>{let b=i<list.length-1?list[i+1][0]:free;const last=i===list.length-1,r=d/2;if(last&&thread)b=Math.max(a+.001,thread.from);if(b-a<.0005)return;const top=last&&!thread?nose(r,b):[[0,b]],c=last&&!thread?ch:0;put(Rig.form.lathe([...top,...(c?[[r-c,b],[r,b-c]]:[[r,b]]),[r,a],[0,a]],{fresh:true,seg:64}),i?CUT:STOCK)});
  if(pip!==undefined&&pip>.002)put(Rig.form.lathe([[0,free+.05],[pip,free+.05],[pip,free],[0,free]],{fresh:true,seg:48}),STOCK);
  if(pip!==undefined&&pip<.497)put(Rig.form.lathe([[Math.max(pip,0),free+.003],[.498,free+.003],[.498,free-.02],[Math.max(pip,0),free-.02]],{fresh:true,seg:64}),CUT);
  if(thread){const r=list.at(-1)[1]/2,x0=thread.from,x1=free,d=thread.depth,P=1/JOB.tpi,n=Math.max(4,Math.round((x1-x0)/P*12)),lim=x=>Math.min(r,r-.075+(x1-x)*1.2);
   put(skinOf(n,56,(u,v)=>{const x=x0+(x1-x0)*u,f=v*2*PI,q=x/P-v,w=Math.abs(q-Math.floor(q)-.5)*P,cut=Math.max(0,Math.min(d,d*1.237-w/.57735)),R=Math.min(lim(x),r-cut);return[x,Math.cos(f)*R,Math.sin(f)*R]},null,true),CUT,true);
   put(Rig.form.lathe([...nose(r,x1),[r-.077,x1],[r-.077,x1-.03]],{fresh:true,seg:56}),CUT)}
  shade()};
 H.setBar=o=>{for(const k in W)delete W[k];Object.assign(W,{free:1.5,steps:[[-1.2,1]]},o);W.steps=W.steps.map(q=>q.slice());if(W.thread)W.thread={...W.thread};H.dia=W.steps.at(-1)[1];H.draw()};
 /** Turn the spindle to an angle. */
 H.spin=a=>{H.theta=a;H.spindle.rotation.x=a};
 /** Tool tip: x along the bar, r from its center. The wheels and the dial follow. */
 H.move=(x,r)=>{H.x=x;H.r=r;H.car.position.x=x;H.wCar.rotation.z=x/4*2*PI;H.cross.position.z=r;const a=(H.zeroR-r)/.1;H.wCross.rotation.z=H.drum.rotation.z=-a*2*PI;H.lines=Math.round(((a*100)%100+100)%100)%100;shade()};
 /** The tool has cut as far as x: everything to the right of it now has the diameter of the tool. */
 H.cutTo=(x,d)=>{H.move(x,d/2);const s=W.steps;while(s.length&&s.at(-1)[0]>=x-1e-6&&s.at(-1)[2])s.pop();const q=s.at(-1);if(!(q&&q[2]&&q[1]===d))s.push([x,d,1]);H.dia=d;H.length=W.free-x;H.draw()};
 H.keep=()=>W.steps.forEach(q=>q.length=2);
 H.stick=v=>{W.free=v;H.draw()};
 H.height=v=>{H.tool.position.y=v;shade()};
 H.faceTo=v=>{const r=.5-v;H.move(W.free,Math.max(r,0));W.pip=Math.max(r,0);H.draw()};
 H.speed=v=>{H.rpm=v;H.sfm=v*(H.dia||1)/4;H.face.set({v:Math.round(v)})};
 H.compAt=v=>{H.comp.position.z=-v;H.wComp.rotation.z=H.cdrum.rotation.z=-v/.1*2*PI;shade()};
 H.tailAt=(x,q=0)=>{H.tail.position.x=x+q;H.quill.position.x=-q;H.wTail.rotation.z=-q/.2*2*PI;shade()};
 H.tdial=v=>{H.tdisk.rotation.y=-v*2*PI;shade()};
 H.half=t=>{H.lever.rotation.z=mix(.9,-.55,t);shade()};
 H.guard=t=>{H.guardG.rotation.x=mix(-1.25,0,t);shade()};
 /** The key: 0 in the chuck, 1 lying on top of the headstock. */
 H.keyAt=t=>{const g=H.key;const up=clamp(t*2.2,0,1),go=clamp(t*2.2-1.1,0,1),e=go*go*(3-2*go);g.position.set(mix(-2.2,-12.6,e),mix(up*2.4,4.6,e),mix(0,1.2,e));g.rotation.x=0;g.rotation.z=e*PI/2;shade()};
 H.cutting=v=>{H.chip.visible=v;shade()};
 H.spots=()=>({quill:V(...at(H.tail.position.x+1.2)),post:V(...at(H.x+.5,.9,H.r+2.2)),head:V(...at(-10,4.6,1))});
 H.attach=rig=>{rig.world.attach(H.spare)};
 H.scene=(name,o={})=>{S.only(name);H.at=name;H.setBar(o.bar||{});H.spin(o.spin||0);H.zeroR=o.zero??.5;H.move(o.x??5,o.r??1.2);H.length=0;H.height(o.high||0);H.compAt(0);H.tailAt(o.tail??9);H.center.visible=o.center!==false;H.spare.visible=!!o.spare;if(o.spare)H.spare.position.set(...at(4.6,-1.2,8.6));H.keyAt(o.key?0:1);H.guard(o.guard??0);H.half(0);H.tdial(o.tdial||0);H.speed(o.rpm||0);H.t1.visible=!o.threadTool;H.t2.visible=!!o.threadTool;H.mic.visible=!!o.mic;if(o.mic)H.measure(o.mic,o.micX||3.2);H.gage.visible=!!o.gage;H.chip.visible=!!o.chip;H.loose.visible=!!o.loose;H.cuts.visible=!!o.cuts;H.long.position.set(-2.1,.35,-1.5);H.pliers.position.set(-3.1,.14,1.5);H.pliers.rotation.set(0,0,0);shade();return H};
 /** Close the micrometer on a diameter. */
 H.measure=(d,x)=>{H.mic.visible=true;H.mic.position.set(x,0,-d/2);H.micSet.set(d);shade()};
 /** Lay the gage leaf on top of the bar, teeth in the grooves. t: 0 above, 1 seated. */
 H.gageAt=(x,t)=>{H.gage.visible=true;H.gage.position.set(x,JOB.turn/2-W.thread.depth*1.237+.004+(1-t)*.9,0);shade()};
 H.scene('lathe');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 headstock:['Headstock','It holds the spindle and the gears that turn it.'],latheChuck:['Three-jaw chuck','Its three jaws move together and center a round bar.'],latheBar:['The bar','Low-carbon steel, 1.000 inch across.'],chuckKey:['Chuck key','It opens and closes the jaws.'],chuckGuard:['Chuck guard','A clear hood over the turning chuck.'],eStop:['Emergency stop','Hit it, and the lathe stops.'],
 latheBed:['Bed and ways','The ground rails that everything slides on.'],leadscrew:['Leadscrew','It pulls the carriage when you cut a thread.'],feedRod:['Feed rod','It drives the power feed.'],chipPan:['Chip pan','It catches chips and coolant.'],splash:['Splash guard','The drawing for this job hangs here.'],
 latheCarriage:['Carriage','It rides on the bed and carries the tool.'],wheelCarriage:['Carriage handwheel','It moves the tool along the bar.'],crossSlide:['Cross slide','It moves the tool toward the bar and away from it.'],wheelCross:['Cross slide handwheel','It moves the tool straight in and out.'],crossDial:['Cross slide dial','One line is 0.001 inch of tool movement.'],compound:['Compound rest','A small slide that can stand at an angle.'],wheelCompound:['Compound handwheel','It moves the tool along the angle of the compound rest.'],
 toolPost:['Tool post','It clamps the cutting tool.'],turnTool:['Turning tool','High-speed steel, ground to a cutting edge.'],threadTool:['Threading tool','Its point is ground to 60 degrees.'],chipCurl:['Chip','Hot and sharp.'],halfNut:['Half-nut lever','It locks the carriage to the leadscrew.'],threadDial:['Thread dial','It shows when to close the half nut.'],
 tailstock:['Tailstock','It supports the far end of the bar, or holds a drill.'],wheelTail:['Tailstock handwheel','It moves the tailstock spindle in and out.'],tailCenter:['Live center','Its point turns with the bar.'],spareCenter:['Live center','Its point turns with the bar.'],micrometer:['Micrometer','0 to 1 inch.'],pitchGage:['Thread pitch gage','This leaf has 10 teeth in one inch.'],looseChips:['Chips','Sharp. Never touch them by hand.'],
 centerDrill:['Center drill','Short and stiff, with a small tip and a 60 degree cone.'],twistDrill:['Twist drill','It removes most of the metal.'],boringBar:['Boring bar','A stiff bar with one small cutting edge.'],holeCuts:['Three bars, cut open','The hole after each tool.'],
 chipTray:['Chip tray','Two kinds of chips.'],chipLong:['Long ribbon','It wraps around everything that turns.'],chipShort:['Short curls','They break off and fall.'],chipPliers:['Pliers','They keep your fingers away.'],chipBrush:['Brush','For small chips.'],chipGlove:['Work glove','Cloth and leather.'],chipRag:['Shop rag','Cotton cloth.'],
 faultChatter:['Bar A','Look at its surface.'],faultTaper:['Bar B','Read both sizes.'],faultNub:['Bar C','Look at its end.']});
})();
