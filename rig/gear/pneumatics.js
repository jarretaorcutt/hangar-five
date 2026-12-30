/* The compressed air station: everything the lesson "Move it with air" fills, sets, shifts, clamps and locks.
   Rig.Gear.pneumatics() gives back {group, scene(name,how)} and the moving pieces. Load rig/gear/kit.js first.

     supply   compressor, receiver and the drop to the machine
     units    filter, regulator and lubricator loose on the bench, and the rail they belong on
     bowl     a big filter bowl with water in it, and its drain
     reg      a regulator, cut open
     pull     a cylinder that hangs from a frame and pulls up 200 pounds
     spool    a 5/2 valve, cut open, with its symbol
     cell     the machine: air unit, 5/2 solenoid valve, clear tubes, a cylinder with a window that clamps a part, two reed sensors, and a drawing that follows
   Dots in a clear tube: blue is air under pressure, orange is air on its way out. They move only while air flows.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,bench,stations,titleBlock,TOP}=Rig.Kit;
/** Numbers of this training machine. The real ones stand on the machine and in its manual. */
const FACTS={plant:110,set:80,push:3.14,pull:2.70,load:200};
const BLUE='#2b86e0',ORANGE='#e8902c',NONE='#aab4ba';
const alu=['aluminum',{color:'#b9c2c8'}],dark=['steel',{color:'#59636b',rough:.42}],frame=['powder',{color:'#36546b'}],black=['plastic',{color:'#1d2226',rough:.4}],body=['paint',{color:'#cdd4d7'}],yellow=['powder',{color:'#d9a521'}],red=['gloss',{color:'#cc241c'}],rubber=['rubber',{color:'#17191b'}],clear=c=>['glass',{color:c,clear:.34}],water=['glass',{color:'#4aa3d8',clear:.62}],oil=['glass',{color:'#e0a020',clear:.75}];
const shade=()=>Rig.current?.rig.shade();
/** A cylinder around y with a window cut in the side toward the student. half is the half angle of the window. */
const cutCyl=(k,m,ri,ro,y0,y1,half=1.05,seg=56)=>{const p=[[ri,y0],[ri,y1],[ro,y1],[ro,y0]],q=p.concat([p[0]]);k.lathe(m,q,0,0,0,{from:half,arc:2*PI-2*half,seg});for(const a of [half,-half]){const s=k.add(form.section(p,a),Array.isArray(m)?[m[0],{...m[1],side:T.DoubleSide}]:[m,{side:T.DoubleSide}]);s.castShadow=false}};
/** Air that fills such a cylinder, from y=0 to y=1, blue and orange. show(color or null), len(y). */
const air=(k,r)=>{const g=k.at();g.group.userData.keep=true;const c={};for(const [n,col] of [['p',BLUE],['e',ORANGE]]){const q=g.at();q.group.userData.keep=true;q.cyl(['glass',{color:col,clear:n==='p'?.42:.3}],r,1,0,.5,0,{seg:40,bevel:.001});c[n]=q.group}return{show(n){c.p.visible=n==='p';c.e.visible=n==='e'},len(y){g.group.scale.y=Math.max(.01,y)}}};
/** A round pressure gauge facing +z. The function it gives back moves the needle. */
const gauge=(k,x,y,z,r,max)=>{k.cyl(dark,r,.2*r+.05,x,y,z,{axis:'z',bevel:.02,seg:44});k.ring('chrome',r*.96,r*.06,x,y,z+.1*r+.03,{axis:'z'});
 const f=live(420,420,(g,w,h,q)=>{const c=w/2;g.fillStyle='#f6f4ea';g.beginPath();g.arc(c,c,c-2,0,7);g.fill();const A=v=>(-225+270*v/max)*PI/180;g.strokeStyle='#1a242c';for(let i=0;i<=max/10;i++){const a=A(i*10),b=i%4===0,l=b?38:20;g.lineWidth=b?7:4;g.beginPath();g.moveTo(c+Math.cos(a)*(c-14),c+Math.sin(a)*(c-14));g.lineTo(c+Math.cos(a)*(c-14-l),c+Math.sin(a)*(c-14-l));g.stroke();if(b)text(g,String(i*10),c+Math.cos(a)*(c-88),c+Math.sin(a)*(c-88),44,'#1a242c',{a:'center'})}
  text(g,'psi',c,c+100,40,'#4a565e',{a:'center'});const a=A(clamp(q.v||0,0,max));g.strokeStyle='#c4262b';g.lineWidth=12;g.beginPath();g.moveTo(c-Math.cos(a)*36,c-Math.sin(a)*36);g.lineTo(c+Math.cos(a)*(c-60),c+Math.sin(a)*(c-60));g.stroke();g.fillStyle='#1a242c';g.beginPath();g.arc(c,c,18,0,7);g.fill()});f.m.transparent=true;f.m.alphaTest=.5;
 k.print(f.m,r*1.86,r*1.86,x,y,z+.1*r+.045);return v=>f.set({v})};
const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,H)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,H);const l=[].concat(words),s=H/(l.length+.45);l.forEach((t,i)=>text(g,t,W/2,s*(i+.75),s*(o.k||.66)*(i&&o.sub?.78:1),o.c||'#16212b',{a:'center',w:i&&o.sub?600:800}))}),w,h,x,y,z,o.rot);

/* ---------- symbols ---------- */
const L=(g,pts,c,w=5,dash)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';if(dash)g.setLineDash(dash);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()};
const tip=(g,x0,y0,x,y,c,s=13)=>{const a=Math.atan2(y-y0,x-x0);g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x-s*1.5*Math.cos(a-.4),y-s*1.5*Math.sin(a-.4));g.lineTo(x-s*1.5*Math.cos(a+.4),y-s*1.5*Math.sin(a+.4));g.fill()};
const arrow=(g,x0,y0,x,y,c,w=5,s=13)=>{L(g,[[x0,y0],[x,y]],c,w);tip(g,x0,y0,x,y,c,s)};
const INK='#1d2a33';
/** The 5/2 symbol. X is the left edge of the box that is at work, w its size. The left box is the one the coil brings in. */
function valveSign(g,X,Y,w,on,P=INK,E=INK){const box=(x,coil,act)=>{const p=act?P:INK,e=act?E:INK,t=Y,b=Y+w,q=w*.03+2;if(act){g.fillStyle='#fff3c4';g.fillRect(x,Y,w,w)}g.strokeStyle=INK;g.lineWidth=q;g.strokeRect(x,Y,w,w);const s=w*.07,B=u=>{L(g,[[x+u*w,b],[x+u*w,b-w*.16]],INK,q);L(g,[[x+u*w-w*.08,b-w*.16],[x+u*w+w*.08,b-w*.16]],INK,q)};
  if(coil){arrow(g,x+.5*w,b,x+.25*w,t,p,q,s);arrow(g,x+.75*w,t,x+.82*w,b,e,q,s);B(.18)}else{arrow(g,x+.5*w,b,x+.75*w,t,p,q,s);arrow(g,x+.25*w,t,x+.18*w,b,e,q,s);B(.82)}};
 const l=on?X:X-w,r=l+w;box(l,true,on);box(r,false,!on);const q=w*.03+2,cy=Y+w*.62,cw=w*.42,ch=w*.36;if(on){g.fillStyle='#f7c948';g.fillRect(l-cw,cy-ch/2,cw,ch)}g.strokeStyle=INK;g.lineWidth=q;g.strokeRect(l-cw,cy-ch/2,cw,ch);L(g,[[l-cw,cy+ch/2],[l,cy-ch/2]],INK,q);
 const z=[];for(let i=0;i<=6;i++)z.push([r+w+i*w*.07,cy+(i%2?-1:1)*w*.13]);L(g,z,INK,q)}
const diamond=(g,x,y,s)=>L(g,[[x-s,y],[x,y-s],[x+s,y],[x,y+s],[x-s,y],[x,y-s]],INK,5);
const SIGN={
 filter(g,x,y,s){diamond(g,x,y,s);L(g,[[x,y-s*.75],[x,y+s*.42]],INK,4,[s*.2,s*.14]);L(g,[[x-s*.42,y+s*.58],[x+s*.42,y+s*.58]],INK,4)},
 reg(g,x,y,s){g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(x-s*.8,y-s*.8,s*1.6,s*1.6);arrow(g,x-s*.8,y,x+s*.8,y,INK,5,s*.24);const z=[];for(let i=0;i<=6;i++)z.push([x+(i%2?-1:1)*s*.24,y-s*.8-i*s*.14]);L(g,z,INK,4);arrow(g,x-s*.6,y-s*.85,x+s*.62,y-s*1.75,INK,4,s*.2);L(g,[[x+s*1.25,y],[x+s*1.25,y+s*1.2],[x,y+s*1.2],[x,y+s*.8]],INK,4,[s*.2,s*.14])},
 lube(g,x,y,s){diamond(g,x,y,s);L(g,[[x,y-s],[x,y-s*.45]],INK,4)}};

/** The whole drawing of the cell. q: psi, coil, rod (0 to 1.33), hi: which symbol is lit, line: is there air in the machine */
function sheet(g,w,h,q){const on=!!q.coil,P=q.psi>3,p=P?BLUE:NONE,e=P?ORANGE:NONE,cap=on?p:e,rod=on?e:p,LW=7;g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(14,14,w-28,h-28);
 const hi=(x,y,a,b)=>{g.fillStyle='#ffe27a';g.fillRect(x,y,a,b)};if(q.hi==='reg')hi(318,800,150,225);if(q.hi==='filter')hi(196,835,110,160);if(q.hi==='valve')hi(200,505,520,185);if(q.hi==='cyl')hi(150,120,560,130);if(q.hi==='fcRod')hi(560,315,250,110);if(q.hi==='dump')hi(620,810,130,190);
 text(g,'CLAMP STATION, AIR',42,62,38,INK,{w:800});
 // cylinder
 const x0=190,x1=600,y0=140,y1=232,px=x0+30+(q.rod||0)*205;g.fillStyle=cap;g.globalAlpha=.35;g.fillRect(x0,y0,px-x0,y1-y0);g.fillStyle=rod;g.fillRect(px+22,y0,x1-px-22,y1-y0);g.globalAlpha=1;g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(x0,y0,x1-x0,y1-y0);g.fillStyle=INK;g.fillRect(px,y0,22,y1-y0);g.strokeStyle=INK;g.lineWidth=4;g.fillStyle='#fff';const rx=px+22;g.fillRect(rx,y0+36,x1-px+30,20);g.strokeRect(rx,y0+36,x1-px+30,20);g.fillStyle='#8fa0ab';if(q.part!==false)g.fillRect(860-32,y0+4,32,84);
 for(const [n,u,l] of [['B1',0,q.b1],['B2',1,q.b2]]){const x=x0+30+u*205+11;g.fillStyle=l?'#ffb400':'#fff';g.strokeStyle=INK;g.lineWidth=4;g.fillRect(x-17,y0-40,34,30);g.strokeRect(x-17,y0-40,34,30);text(g,n,x+27,y0-24,28,INK)}
 // lines, flow controls
 L(g,[[230,y1],[230,470],[415,470],[415,520]],cap,LW);L(g,[[560,y1],[560,440],[485,440],[485,520]],rod,LW);
 for(const [x,n] of [[230,'V1'],[560,'V2']]){g.fillStyle='#fbfaf4';g.fillRect(x-50,325,150,92);g.strokeStyle=INK;g.lineWidth=4;g.setLineDash([10,7]);g.strokeRect(x-42,325,130,90);g.setLineDash([]);const c=x===230?cap:rod;L(g,[[x,325],[x,415]],c,LW);g.lineWidth=5;g.beginPath();g.arc(x-22,370,16,-.9,.9);g.stroke();g.beginPath();g.arc(x+22,370,16,PI-.9,PI+.9);g.stroke();arrow(g,x-30,394,x+28,342,INK,4,10);L(g,[[x,338],[x+60,338],[x+60,402],[x,402]],INK,4);g.fillStyle='#fff';g.beginPath();g.arc(x+60,372,11,0,7);g.fill();g.stroke();L(g,[[x+45,366],[x+60,384],[x+75,366]],INK,4);text(g,n,x+100,370,30,INK)}
 valveSign(g,385,520,130,on,p,e);for(const [n,x,y] of [['4',392,505],['2',508,505],['5',386,672],['1',470,672],['3',516,672]])text(g,n,x,y,26,INK,{a:'center',w:800});
 // exhausts and supply
 for(const x of [385+.18*130,385+.82*130]){const o=(x<450)!==on;L(g,[[x,650],[x,690]],o?e:INK,5);g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x-13,690);g.lineTo(x+13,690);g.lineTo(x,712);g.closePath();g.stroke()}
 L(g,[[450,650],[450,760],[790,760],[790,905],[740,905]],p,LW);const y=905,m=q.shut?NONE:BLUE;L(g,[[70,y],[110,y]],BLUE,LW);L(g,[[160,y],[630,y]],m,LW);L(g,[[630,y],[740,y]],p,LW);
 g.fillStyle='#fbfaf4';g.strokeStyle=INK;g.lineWidth=5;g.fillRect(105,y-28,56,56);g.strokeRect(105,y-28,56,56);if(q.shut)L(g,[[118,y-16],[118,y+16]],INK,5);else arrow(g,105,y,161,y,INK,5,10);g.beginPath();g.moveTo(42,y-20);g.lineTo(42,y+20);g.lineTo(74,y);g.closePath();g.stroke();
 const bg=(x,s)=>{g.fillStyle='#fbfaf4';g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.fill()};if(q.hi!=='filter')bg(250,42);SIGN.filter(g,250,y,42);if(q.hi!=='reg'){g.fillStyle='#fbfaf4';g.fillRect(350,y-32,64,64)}SIGN.reg(g,382,y,40);bg(530,42);SIGN.lube(g,530,y,42);
 g.fillStyle=q.hi==='dump'?'#ffe27a':'#fbfaf4';g.fillRect(650,y-34,68,68);g.strokeStyle=INK;g.strokeRect(650,y-34,68,68);if(P)arrow(g,650,y,718,y,p,5,11);else{L(g,[[664,y-16],[664,y+16]],INK,5);arrow(g,718,y,684,y+34,INK,4,10)}
 for(const [n,x] of [['SHUT-OFF',122],['FILTER',250],['REG.',382],['LUBE',530],['DUMP',684]])text(g,n,x,985,25,INK,{a:'center'});text(g,`${Math.round(q.psi||0)} psi`,690,730,32,INK);
 titleBlock(g,w-34,h-34,440,130,{title:'CLAMP STATION, AIR',no:'H5-PNU-01',rev:'A'});text(g,'BLUE: PRESSURE',42,1070,24,'#1c66b4',{w:800});text(g,'ORANGE: AIR OUT',42,1106,24,'#a85e08',{w:800});text(g,'YELLOW: AT WORK',42,1142,24,'#806300',{w:800})}

/** One air unit. Its ports are at y 0. Gives back what moves. */
function unit(k,kind,o={}){const R={};k.box(body,.58,.42,.5,0,0,0,{r:.06});for(const e of [-1,1]){k.cyl('steel',.13,.06,e*.31,0,0,{axis:'x',seg:24})}
 if(kind==='filter'||kind==='lube'){k.cyl(black,.25,.1,0,-.24,0,{seg:36,bevel:.02});k.lathe(['glass',{clear:.2}],[[.21,-.28],[.21,-.92,.12],[.07,-1.0]],0,0,0,{seg:36});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;k.box(dark,.05,.62,.02,Math.sin(a)*.222,-.6,Math.cos(a)*.222,{r:.008,rot:[0,a,0]})}k.ring(dark,.222,.02,0,-.9,0);k.ring(dark,.222,.02,0,-.36,0)}
 if(kind==='filter'){k.cyl(black,.24,.08,0,.24,0,{seg:32,bevel:.03});k.cyl(['media',{color:'#f1efe6'}],.115,.3,0,-.46,0,{seg:28});k.cyl(black,.15,.03,0,-.63,0,{seg:28});const w=k.at(0,-.97,0);w.group.userData.keep=true;w.cyl(water,.19,1,0,.5,0,{seg:32,bevel:.001});R.water=u=>{w.group.visible=u>.01;w.group.scale.y=Math.max(.01,u*.5)};R.water(o.water??0);if(!o.noDrain){k.cyl('brass',.05,.12,0,-1.05,0,{seg:14});k.cyl(black,.09,.06,0,-1.09,0,{seg:12})}}
 if(kind==='lube'){k.cyl(black,.24,.06,0,.23,0,{seg:32});k.lathe(['glass',{clear:.26}],[[0,.46],[.12,.46,.08],[.13,.25]],0,0,0,{seg:28});k.cyl('brass',.035,.14,0,.32,0,{seg:12});k.cyl('brass',.05,.06,.18,.29,0,{seg:6});k.cyl(oil,.185,.42,0,-.7,0,{seg:32,bevel:.01});k.cyl(['glass',{clear:.4}],.03,.56,0,-.58,0,{seg:10})}
 if(kind==='reg'){k.cyl(black,.24,.3,0,.34,0,{seg:36,bevel:.03});const n=o.knob?o.knob(k):k.at(0,.62,0);n.group.userData.keep=true;n.cyl(black,.25,.26,0,0,0,{seg:36,bevel:.04});for(let i=0;i<14;i++){const a=i/14*2*PI;n.box(black,.035,.2,.03,Math.sin(a)*.25,0,Math.cos(a)*.25,{r:.01,rot:[0,a,0]})}n.box(['paint',{color:'#f2d23c'}],.03,.012,.16,0,.13,.12,{r:.004});R.knob=n.group;k.cyl(dark,.15,.12,0,-.26,0,{seg:28,bevel:.02});k.cyl('brass',.05,.1,0,0,.28,{axis:'z',seg:14});R.gauge=gauge((o.dial||(q=>q))(k),0,0,.36,.21,160)}
 if(o.name)plate(k,o.name,.5,.11,0,kind==='reg'?-.4:.12,kind==='reg'?.17:.257,{bg:'#e9ecec'});return R}

G.pneumatics=()=>{
 const S={},H={S,p:0,flows:[]},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;const station=stations(part,S);
  /** A clear tube with dots in it. run: speed, 0 is standing still. tint: blue, orange or none. */
  const airline=(s,name,pts,r=.06,o={})=>{const m=s.part(name).tube(clear(BLUE),pts,r,{bend:o.bend??.18,seg:12}),P=m.geometry.userData.path,len=P.at(-1).d,n=Math.max(2,Math.floor(len/.17)),d=new T.Object3D(),q=V(),mk=c=>{const i=s.many(['plastic',{color:c,rough:.3}],new T.SphereGeometry(r*.55,10,8),Array.from({length:n},()=>[0,0,0]));i.castShadow=false;i.frustumCulled=false;return i},b=mk('#0f5fbd'),e=mk('#c96a08'),f={at:0,run:0,set:s,tint:'p',place(){const I=f.tint==='e'?e:b;let j=1;for(let i=0;i<n;i++){const x=((i/n*len+f.at)%len+len)%len;j=1;while(j<P.length-1&&P[j].d<x)j++;const a=P[j-1],c=P[j];q.lerpVectors(a.p,c.p,(x-a.d)/((c.d-a.d)||1));d.position.copy(q);d.updateMatrix();I.setMatrixAt(i,d.matrix)}I.instanceMatrix.needsUpdate=true},
   show(t){f.tint=t;b.visible=t==='p';e.visible=t==='e';m.material=Rig.skin(...clear(t==='p'?BLUE:t==='e'?ORANGE:'#e6edf0'));f.place()}};f.show('p');H.flows.push(f);return f};

  { // compressor, receiver, drop
   const s=station('supplySet',.2,0,-.2),t=s.part('airTank',-1.7,1.35,0),paint=['paint',{color:'#2f6fa8'}];
   t.lathe(paint,[[0,2],[.85,2,.5],[.85,-2,.5],[0,-2]],0,0,0,{axis:'x',seg:60});for(const x of [-1.3,1.3]){t.box(dark,.24,.62,1.3,x,-1.03,0,{r:.04});t.box(rubber,.36,.08,1.45,x,-1.31,0,{r:.02})}t.ring(dark,.856,.02,-1.25,0,0,{axis:'x'});t.ring(dark,.856,.02,1.25,0,0,{axis:'x'});plate(t,['AIR RECEIVER','MAX 150 PSI'],1.15,.4,0,.02,.86,{bg:'#e9ecec',sub:true});
   t.cyl('brass',.06,.2,0,-.93,0,{seg:14});t.cyl('brass',.07,.12,0,-1.05,.05,{axis:'z',seg:12});t.box(red,.2,.04,.06,.08,-1.05,.14,{r:.015});
   const sv=s.part('tankSafety',-.55,2.36,.1);sv.cyl('brass',.08,.26,0,0,0,{seg:6});sv.cyl('brass',.055,.16,0,.2,0,{seg:16});sv.ring('steel',.07,.012,0,.36,0,{axis:'z'});
   const tg=s.part('tankGauge',-.02,2.62,.25);tg.cyl('brass',.05,.5,0,-.3,0,{seg:14});H.tankGauge=gauge(tg,0,0,.05,.34,160);
   const pl=s.part('compBase');pl.box(dark,2.5,.1,1.2,-2.35,2.26,0,{r:.03});
   const cp=s.part('compPump',-2.0,2.31,0);cp.box(['castIron',{color:'#4b5156'}],.62,.5,.62,0,.27,0,{r:.08});for(const z of [-.17,.17]){for(let i=0;i<7;i++)cp.cyl(alu,.2,.03,0,.58+i*.065,z*1.35,{seg:28,bevel:.008});cp.cyl(alu,.15,.55,0,.75,z*1.35,{seg:24});cp.cyl(dark,.19,.1,0,1.07,z*1.35,{seg:24})}cp.cyl(black,.15,.2,.36,.98,.22,{axis:'x',seg:24});cp.tube('copper',[[0,1.05,-.4],[0,1.2,-.55],[.55,1.2,-.55],[.55,.0,-.4]],.045,{bend:.12,seg:10});
   const mo=s.part('compMotor',-3.05,2.31,0);mo.cyl(['powder',{color:'#3f4a52'}],.33,.85,0,.37,0,{axis:'x',seg:40,bevel:.05});for(let i=0;i<14;i++){const a=i/14*2*PI;mo.box(['powder',{color:'#3f4a52'}],.7,.03,.05,0,.37+Math.cos(a)*.34,Math.sin(a)*.34,{r:.01,rot:[a,0,0]})}mo.box(dark,.6,.08,.6,0,.03,0,{r:.02});mo.box(black,.3,.16,.22,0,.76,0,{r:.03});const lm=mo.at(.0,.76,.115);lm.group.userData.keep=true;lm.cyl(['gloss',{color:'#38c76a'}],.05,.03,0,0,0,{axis:'z',seg:18});H.motorLamp=lm.group;
   s.part('beltGuard').box(yellow,.1,1.05,1.0,-2.52,2.86,0,{r:.04});for(let i=0;i<6;i++)s.box(dark,.012,.03,.8,-2.465,2.5+i*.14,0,{r:.004});
   const w=s.part('dropPanel');w.box(['powder',{color:'#dfe3e1'}],3.5,3.7,.1,3.1,2.05,-.35,{r:.04});for(const x of [1.5,4.7])w.box(frame,.2,4,.2,x,2,-.5,{r:.03});for(const x of [1.5,4.7])w.box(frame,.24,.12,1.7,x,.06,-.1,{r:.03});
   H.fPipe=airline(s,'plantPipe',[[.35,1.35,0],[.75,1.35,0],[.75,3.6,0],[2.0,3.6,0],[2.0,2.1,0],[2.22,2.1,0]],.075);const el=s.at();el.cyl('brass',.12,.18,.3,1.35,0,{axis:'x',seg:6});
   const sh=s.part('dropValve',2.45,2.1,0);sh.box('brass',.36,.3,.32,0,0,0,{r:.05});sh.box(red,.12,.5,.08,0,.28,.2,{r:.03});const f=s.part('dropFilter',3.1,2.1,0);unit(f,'filter',{water:.12});const r=s.part('dropReg',3.72,2.1,0);unit(r,'reg').gauge(80);const l=s.part('dropLube',4.34,2.1,0);unit(l,'lube');
   plate(w,'TO THE MACHINE',1.2,.2,4.0,3.35,-.28,{bg:'#dfe3e1'});
   H.supply=(run,p=FACTS.plant)=>{H.motorLamp.visible=run;H.tankGauge(p);H.fPipe.run=run?1:0;H.p=p;H.go();shade()}}

  { // three units and their rail
   const s=station('unitsSet',.5,0,0),r=s.part('unitRail');r.box(['powder',{color:'#dfe3e1'}],6.6,2.7,.1,0,3.55,-.75,{r:.04});for(const x of [-3.1,3.1]){r.box(frame,.2,4.9,.2,x,2.45,-.9,{r:.03});r.box(frame,.24,.12,1.6,x,.06,-.7,{r:.03})}plate(r,'AIR FROM THE PLANT',1.5,.24,-2.35,4.65,-.69,{bg:'#dfe3e1'});plate(r,'TO THE MACHINE',1.25,.24,2.45,4.65,-.69,{bg:'#dfe3e1'});
   const xs=[-1.3,0,1.3],Y=3.95;xs.forEach((x,i)=>{r.box(dark,.5,.3,.3,x,Y,-.58,{r:.03});plate(r,String(i+1),.26,.26,x-.5,Y+.42,-.69,{bg:'#36546b',c:'#ffffff'})});
   H.uFlow=[[[-3.0,Y,0],[-1.75,Y,0]],[[-.85,Y,0],[-.45,Y,0]],[[.45,Y,0],[.85,Y,0]],[[1.75,Y,0],[3.0,Y,0]]].map((p,i)=>airline(s,'railTube'+(i+1),p,.09));
   /** What rides along: dirt and water before the filter, oil after the lubricator. */
   const bits=(n,c,x0,x1)=>{const g=s.at();g.group.userData.keep=true;for(let i=0;i<n;i++)g.ball(c[i%c.length],.05+.012*(i%3),mix(x0,x1,(i+.5)/n),Y+.045*Math.sin(i*2.4),.05*Math.cos(i*1.7),{seg:10});return g.group};H.dirt=bits(9,[['plastic',{color:'#6b4a2b'}],['plastic',{color:'#cfeaff',rough:.1}]],-2.95,-1.8);H.mistOil=bits(8,[['plastic',{color:'#e0a020',rough:.2}]],1.8,2.95);
   const home={unitLube:[-1.45,1.4,1.15],unitFilter:[.05,1.4,1.15],unitReg:[1.55,1.4,1.15]},kind={unitLube:'lube',unitFilter:'filter',unitReg:'reg'},name={unitLube:'LUBRICATOR',unitFilter:'FILTER',unitReg:'REGULATOR'};H.units={};
   for(const n in home){const u=s.part(n,...home[n]);u.group.userData.keep=true;u.group.scale.setScalar(1.35);const x=unit(u,kind[n],{water:0,name:name[n]});x.gauge?.(0);H.units[n]=u.group;s.box(dark,1,.05,1,home[n][0],.025,1.15,{r:.02});for(const e of [-.36,.36])s.box(dark,.06,1.12,.06,home[n][0]+e,.58,.85,{r:.015});s.box(dark,.8,.06,.1,home[n][0],1.14,.85,{r:.015})}
   H.put=(n,i)=>{const u=H.units[n];if(i==null){u.position.set(...home[n]);return}const a=u.position.clone(),b=V(xs[i],Y,0);if(a.distanceTo(b)<.01)return;const rig=Rig.current?.rig;if(!rig){u.position.copy(b);return}rig.go(650,t=>{u.position.lerpVectors(a,b,t);u.position.z+=Math.sin(t*PI)*.9;rig.shade()}).then(()=>{u.position.copy(b);rig.shade()})}}

  { // the bowl
   const s=station('bowlSet',.6,0,0),st=s.part('bowlStand');st.box(frame,3,.12,2,0,.06,-.1,{r:.04});st.box(frame,.24,4.4,.24,-1.35,2.2,-.75,{r:.04});st.box(frame,1.6,.24,.24,-.6,3.75,-.75,{r:.04});st.box(dark,.7,.5,.4,0,3.75,-.68,{r:.05});
   const u=s.part('bowlBig',0,3.75,0);u.group.scale.setScalar(2.35);H.bowl=unit(u,'filter',{noDrain:true}).water;
   const mark=s.part('bowlMark');mark.box(red,.02,.035,.5,.53,2.1,.0,{r:.005});mark.box(red,.55,.035,.02,.8,2.1,.25,{r:.005});plate(mark,'MAX WATER',.9,.2,1.58,2.1,.26,{bg:'#cc241c',c:'#ffffff'});
   const d=s.part('bowlDrain',0,1.24,0);d.group.userData.keep=true;d.cyl('brass',.11,.3,0,.08,0,{seg:20});d.cyl(black,.26,.17,0,-.12,0,{seg:32,bevel:.03});for(let i=0;i<12;i++){const a=i/12*2*PI;d.box(black,.04,.14,.04,Math.sin(a)*.255,-.12,Math.cos(a)*.255,{r:.01})}d.box(['paint',{color:'#f2d23c'}],.05,.1,.03,0,-.12,.285,{r:.005});
   const j=s.part('bowlJar',0,.12,0);j.sleeve(['glass',{clear:.22}],.5,.66,.03,0,.34,0,{seg:40});j.cyl(['glass',{clear:.3}],.49,.04,0,.03,0,{seg:36});const jw=j.at(0,.05,0);jw.group.userData.keep=true;jw.cyl(water,.46,1,0,.5,0,{seg:36,bevel:.001});
   const jet=s.at(0,.35,0);jet.group.userData.keep=true;jet.cyl(water,.035,.72,0,.36,0,{seg:12,bevel:.001});
   s.tube(alu,[[-2.2,3.75,0],[-.72,3.75,0]],.13,{seg:16});s.tube(alu,[[.72,3.75,0],[2.2,3.75,0]],.13,{seg:16});
   /** left: how much water is in the bowl, 0 to 1. open: is the drain running. */
   H.drain=(left,open)=>{H.waterIn=left;H.bowl(left*.95+.0);jw.group.visible=left<.99;jw.group.scale.y=Math.max(.01,(1-left)*.42);jet.group.visible=!!open&&left>.02;shade()}}

  { // a regulator, cut open
   const s=station('regSet',.7,0,0),b=s.part('regBody');b.box(frame,3.2,.12,1.9,0,.06,0,{r:.04});b.cyl(dark,.32,.5,0,.36,0,{seg:36});
   const c=b.at(0,.6,0);cutCyl(c,alu,.62,.9,.18,1.2,1.05);cutCyl(c,alu,.0001,.9,0,.18,1.05);cutCyl(c,alu,.2,.62,.5,.66,1.05);cutCyl(c,['paint',{color:'#2b3238'}],.62,.84,1.26,2.75,1.05);cutCyl(c,['paint',{color:'#2b3238'}],.2,.84,2.75,2.95,1.05);
   const lo=air(b.at(0,.79,0),.6);lo.len(.3);lo.show('p');const up=air(b.at(0,1.27,0),.6);up.len(.5);H.rUp=up;
   const di=s.part('regDia',0,1.83,0);di.group.userData.keep=true;H.dia=di.group;di.cyl(rubber,.86,.05,0,0,0,{seg:48});di.cyl(alu,.4,.06,0,.06,0,{seg:36});di.cyl('steel',.06,.72,0,-.38,0,{seg:16});di.cyl('brass',.3,.1,0,-.72,0,{seg:28});di.cyl(rubber,.27,.04,0,-.66,0,{seg:28});
   const sp=s.part('regSpring',0,1.95,0);sp.group.userData.keep=true;H.rSpring=sp.group;sp.helix(['steel',{color:'#cfd6db'}],.36,.22,5.5,.05,0,.05,0,{steps:26,seg:10});
   const sc=s.part('regSeat',0,3.2,0);sc.group.userData.keep=true;H.rSeat=sc.group;sc.cyl('steel',.46,.08,0,0,0,{seg:36});sc.cyl('steel',.12,1.2,0,.6,0,{seg:20});
   const kn=s.part('regKnob',0,4,0);kn.group.userData.keep=true;kn.cyl(black,.62,.5,0,0,0,{seg:44,bevel:.08});for(let i=0;i<18;i++){const a=i/18*2*PI;kn.box(black,.07,.4,.06,Math.sin(a)*.62,0,Math.cos(a)*.62,{r:.02,rot:[0,a,0]})}kn.box(['paint',{color:'#f2d23c'}],.07,.02,.4,0,.255,.32,{r:.006});
   b.tube(alu,[[-2.4,.95,0],[-.85,.95,0]],.14,{seg:16});b.tube(alu,[[.85,1.45,0],[1.9,1.45,0],[1.9,2.1,0]],.14,{bend:.25,seg:16});b.box(frame,.2,1.4,.2,1.9,.75,-.0,{r:.03});b.box(frame,.2,.8,.2,-2.3,.5,0,{r:.03});b.tube(alu,[[-2.3,.95,0],[-2.3,1.5,0]],.1,{seg:14});
   const g1=s.part('regIn',-2.3,2.0,.05);H.gIn=gauge(g1,0,0,0,.5,160);plate(g1,'PLANT AIR',.95,.2,0,-.66,.1,{bg:'#e9ecec'});const g2=s.part('regOut',1.9,2.65,.05);H.gOut=gauge(g2,0,0,0,.66,160);
   const pl=s.part('regPlate',2.45,4.85,0);pl.box('steel',1.7,.66,.05,0,0,0,{r:.02});plate(pl,['MACHINE AIR','SET TO 80 PSI'],1.62,.58,0,0,.03,{bg:'#f2d23c'});pl.box(frame,.14,4.8,.14,.72,-2.4,-.1,{r:.03});
   H.regulate=p=>{H.p=p;H.gIn(FACTS.plant);H.gOut(p);H.rUp.show(p>1?'p':'');const u=p/120,seat=3.32-u*.42;H.rSeat.position.y=seat;const open=p>1?.04:0;H.dia.position.y=1.85-open;const y=1.95-open;H.rSpring.position.y=y;H.rSpring.scale.y=(seat-.04-y)/1.31;shade()}}

  { // the cylinder that pulls
   const s=station('pullSet',.9,0,-.2),f=s.part('pullFrame');for(const x of [-1.6,1.6]){f.box(yellow,.26,4.9,.3,x,2.45,0,{r:.04});f.box(yellow,.34,.14,2.2,x,.07,0,{r:.04})}f.box(yellow,3.6,.3,.4,0,4.95,0,{r:.05});
   const c=s.part('pullCyl',0,2.45,0);cutCyl(c.at(),['aluminum',{color:'#c3ccd1'}],.6,.7,.2,2.1,1.0);for(const y of [.1,2.2])c.box(dark,1.5,.22,1.5,0,y,0,{r:.05});for(const x of [-.64,.64])for(const z of [-.64,.64])c.cyl('steel',.05,2.1,x,1.15,z,{seg:12});c.cyl(dark,.3,.16,0,-.06,0,{seg:32});
   const a1=air(s.at(0,2.66,0),.585);H.pAir=a1;
   const p=s.part('pullPiston',0,0,0);p.group.userData.keep=true;H.pull=p.group;p.cyl(alu,.59,.24,0,2.8,0,{seg:52,bevel:.03});p.ring(rubber,.58,.035,0,2.8,0);p.cyl('chrome',.22,1.75,0,1.9,0,{seg:32});p.cyl(dark,.32,.18,0,1.08,0,{seg:28});p.ring('steel',.14,.04,0,.95,0,{axis:'z'});
   p.box(['castIron',{color:'#4a4e52'}],1.7,.78,1.3,0,.41,0,{r:.08});plate(p,'200 LB',1.1,.4,0,.42,.655,{bg:'#f0c63b'});
   const g=s.part('pullGauge',2.75,3.1,.1);H.pullGauge=gauge(g,0,0,0,.62,160);g.cyl(dark,.09,2.4,0,-1.85,-.05,{seg:16});g.cyl(dark,.42,.1,0,-3.05,-.05,{seg:32});H.fPull=airline(s,'pullTube',[[2.7,1.9,.1],[2.05,1.9,.55],[2.05,2.55,.55],[.75,2.55,.55]],.07,{bend:.15});
   const fa=s.part('pullFaces',-3.0,0,.7);for(const [y,w,n,h] of [[3.35,'PUSH SIDE','3.14 sq in',0],[1.55,'PULL SIDE','2.70 sq in',1]]){if(h)fa.lathe(alu,[[.22,.05],[.59,.05],[.59,-.05],[.22,-.05],[.22,.05]],0,y,0,{axis:'z',seg:52});else fa.cyl(alu,.59,.1,0,y,0,{axis:'z',seg:52});plate(fa,[w,n],1.25,.44,0,y-.87,.02,{bg:'#eef1f0',sub:true})}fa.box(frame,.1,3.9,.08,0,2.0,-.12,{r:.02});fa.box(frame,.9,.1,.7,0,.05,-.1,{r:.03});
   /** psi at the rod end. It pulls with 2.70 square inches. */
   H.pullUp=(q,lift)=>{H.p=q;H.force=Math.round(q*FACTS.pull);const l=lift??(H.force>=FACTS.load?.3:0);H.pull.position.y=l;a1.show(q>1?'p':'');a1.len(.02+l);H.pullGauge(q);H.fPull.show(q>1?'p':'');shade()}}

  { // the valve, cut open
   const s=station('spoolSet',.35,1.98,0),b=s.part('spoolBody'),cutF=['aluminum',{color:'#c7d0d6'}],inn=['aluminum',{color:'#7f8b93',rough:.5}];b.box(inn,5.9,2.3,.1,.1,0,-.5,{r:.02});const blk=(a,c,y)=>b.box(cutF,c-a,.73,.95,(a+c)/2,y,0,{r:.025});for(const [a,c] of [[-2.85,-1],[-.6,.6],[1,3.05]])blk(a,c,.785);for(const [a,c] of [[-2.85,-1.6],[-1.2,-.2],[.2,1.2],[1.6,3.05]])blk(a,c,-.785);
   for(const x of [-2.4,2.6]){b.box(frame,.3,.9,1.1,x,-1.55,0,{r:.04});b.box(frame,.7,.1,1.6,x,-1.95,0,{r:.03})}
   const co=s.part('spoolCoil',-3.5,0,0);co.box(dark,.24,1.7,.95,.55,0,0,{r:.05});co.box(black,.95,1.15,.9,-.05,.05,0,{r:.08});co.box(black,.5,.42,.5,-.05,.8,0,{r:.06});co.tube(rubber,[[-.05,1,0],[-.05,1.5,0],[-.6,1.9,-.3]],.08,{bend:.2,seg:12});const ld=co.at(-.05,.82,.26);ld.group.userData.keep=true;ld.cyl(['gloss',{color:'#ffb400'}],.09,.04,0,0,0,{axis:'z',seg:20});H.sLed=ld.group;plate(co,'14',.34,.26,-.05,.12,.46,{bg:'#e9ecec'});
   const ov=s.part('spoolOver',-2.95,-.62,.5);ov.cyl(['plastic',{color:'#2b62c9'}],.12,.1,0,0,0,{axis:'z',seg:24});ov.box(black,.16,.025,.02,0,0,.055,{r:.004});
   const sh=s.part('spoolSpring',3.1,0,0);sh.box(dark,.12,1.7,.95,.72,0,0,{r:.04});sh.box(inn,.7,1.5,.1,.35,0,-.42,{r:.02});sh.box(cutF,.7,.16,.95,.35,.77,0,{r:.02});sh.box(cutF,.7,.16,.95,.35,-.77,0,{r:.02});plate(sh,'12',.3,.24,.35,.77,.485,{bg:'#e9ecec'});const hx=sh.at(.62,0,0,[0,0,PI/2]);hx.group.userData.keep=true;H.sSpring=hx.group;hx.helix(['steel',{color:'#dfe5e9'}],.26,.2,5,.04,0,0,0,{steps:24,seg:8});
   const sp=s.part('spoolRod');sp.group.userData.keep=true;H.spool=sp.group;sp.cyl('chrome',.17,4.6,-.25,0,0,{axis:'x',seg:28});for(const x of [-2.5,-1.8,-.4,1.1,2.05]){sp.cyl(['steel',{color:'#dbe1e5',rough:.2}],.4,.36,x,0,0,{axis:'x',seg:44,bevel:.03});for(const e of [-.09,.09])sp.ring(rubber,.392,.022,x+e,0,0,{axis:'x'})}
   const P={4:[-.8,1],2:[.8,1],5:[-1.4,-1],1:[0,-1],3:[1.4,-1]};for(const n in P){const [x,e]=P[n],q=s.part('port'+n,x,e*1.15,0);if(n==='5'||n==='3'){q.cyl('brass',.2,.12,0,-.06,0,{seg:6});q.cyl(['brass',{color:'#b9803a',rough:.75}],.16,.42,0,-.32,0,{seg:24,bevel:.05})}else{q.cyl('brass',.24,.16,0,e*.08,0,{seg:6});q.cyl(black,.2,.16,0,e*.23,0,{seg:28,bevel:.03})}plate(q,n,.27,.27,n==='5'||n==='4'?-.42:.42,e*.2,.3,{bg:'#36546b',c:'#ffffff'})}
   H.sTube=[airline(s,'spoolTube4',[[-.8,1.45,0],[-.8,2.2,0]],.12),airline(s,'spoolTube2',[[.8,1.45,0],[.8,2.2,0]],.12),airline(s,'spoolTube1',[[2.0,-1.85,.6],[0,-1.85,.6],[0,-1.85,0],[0,-1.45,0]],.12,{bend:.2})];
   const vol=(c,l)=>{const g=s.at();g.group.userData.keep=true;for(const [x,w,y,h] of l)g.box(['glass',{color:c,clear:.5}],w,h,.8,x,y,0,{r:.005});return g.group},ch=(x,e)=>[x,.38,e*.78,.74],bo=(a,c)=>[(a+c)/2,c-a,0,.78];
   H.vol=[[vol(BLUE,[ch(0,-1),ch(.8,1),bo(-.2,.9)]),vol(ORANGE,[ch(-.8,1),ch(-1.4,-1),bo(-1.6,-.6)])],[vol(BLUE,[ch(0,-1),ch(-.8,1),bo(-.9,.1)]),vol(ORANGE,[ch(.8,1),ch(1.4,-1),bo(.5,1.6)])]];
   const bd=s.part('spoolSign',.1,2.95,-.55);bd.box('steel',4.3,1.5,.06,0,0,0,{r:.03});H.sSign=live(1160,400,(g,w,h,q)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);const X=495;valveSign(g,X,110,180,q.on,BLUE,ORANGE);for(const [n,u,y] of [['4',.25,82],['2',.75,82],['5',.18,320],['1',.5,320],['3',.82,320]])text(g,n,X+u*180,y,44,INK,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',24,h-22,22,'#4a565e')});bd.print(H.sSign.m,4.2,1.448,0,0,.035);for(const x of [-1.95,1.95])bd.box(frame,.12,1.4,.1,x,-1.2,-.05,{r:.02});
   /** 0 is the spring position, 1 is with the coil on. */
   H.shift=t=>{H.spool.position.x=t*.7;H.sSpring.scale.y=1-t*.62;H.sLed.visible=t>.02;const m=t<.05?0:t>.95?1:-1;H.vol.forEach((v,i)=>v.forEach(x=>x.visible=i===m));H.sTube[0].show(m===1?'p':m===0?'e':'');H.sTube[1].show(m===0?'p':m===1?'e':'');H.sTube[2].show('p');H.sSign.set({on:t>.5});shade()};H.shift(0)}

  { // the machine
   const s=station('cellSet',-.95,0,-.25),fr=s.part('cellFrame'),ext=['aluminum',{color:'#cdd4d8'}];for(const x of [-4.2,3.0])for(const z of [-.75,.85]){fr.box(ext,.2,2.4,.2,x,1.2,z,{r:.03});fr.box(black,.03,2.3,.02,x,1.2,z+.1,{r:.004})}fr.box(ext,7.2,.14,1.8,-.6,2.46,.05,{r:.03});for(let i=0;i<4;i++)fr.box(black,7.1,.012,.03,-.6,2.535,-.6+i*.42,{r:.003});fr.box(['powder',{color:'#e3e6e4'}],7.0,2.2,.08,-.6,1.24,.72,{r:.03});
   const Z=1.08,Y=1.32;H.cz=Z;
   // air unit
   const sh=s.part('cellShut',-3.72,Y,Z);sh.box(body,.44,.42,.46,0,0,0,{r:.05});sh.cyl(black,.17,.08,0,0,.26,{axis:'z',seg:28});sh.cyl('brass',.08,.12,0,-.26,0,{seg:14});const hd=sh.at(0,0,.33);hd.group.userData.keep=true;H.shutH=hd.group;hd.box(red,.6,.13,.09,0,0,0,{r:.04});hd.cyl(red,.12,.1,0,0,0,{axis:'z',seg:24});plate(sh,'AIR',.3,.12,0,.29,.2,{bg:'#e9ecec'});
   const cf=s.part('cellFilter',-3.12,Y,Z);H.cBowl=unit(cf,'filter',{water:.12}).water;const cr=s.part('cellReg',-2.5,Y,Z);const cu=unit(cr,'reg',{dial:()=>{const q=s.part('cellGauge',-2.5,Y,Z);return q}});H.cGauge=cu.gauge;const cl=s.part('cellLube',-1.88,Y,Z);unit(cl,'lube');
   const cd=s.part('cellDump',-1.22,Y,Z);cd.box(body,.6,.42,.46,0,0,0,{r:.05});cd.box(black,.34,.4,.36,0,.4,0,{r:.05});cd.cyl(['brass',{color:'#b9803a',rough:.75}],.12,.36,0,-.38,0,{seg:22,bevel:.04});cd.cyl('brass',.15,.08,0,-.24,0,{seg:6});plate(cd,'SOFT START',.5,.11,0,.06,.236,{bg:'#e9ecec'});plate(cd,'AND DUMP',.5,.11,0,-.07,.236,{bg:'#e9ecec'});const dl=cd.at(0,.45,.185);dl.group.userData.keep=true;dl.cyl(['gloss',{color:'#38c76a'}],.05,.03,0,0,0,{axis:'z',seg:16});H.dLed=dl.group;
   const puff=s.at(-1.22,.68,Z,[PI,0,0]);puff.group.userData.keep=true;puff.lathe(['glass',{color:'#f2b56a',clear:.3}],[[.34,.75],[.2,.4],[.06,0]],0,0,0,{seg:24});puff.lathe(['glass',{color:'#e8902c',clear:.3}],[[.16,.55],[.03,0]],0,0,0,{seg:18});H.puff=puff.group;
   s.tube(alu,[[-4.45,Y,Z],[-3.9,Y,Z]],.09,{seg:14});
   // 5/2 valve
   const va=s.part('cellValve',1.05,Y,Z);va.box(alu,1.0,.42,.44,.05,0,0,{r:.05});va.box(dark,.12,.42,.44,.62,0,0,{r:.03});va.box(black,.36,.44,.4,-.66,.02,0,{r:.05});va.box(black,.22,.16,.24,-.66,.32,0,{r:.03});va.cyl(['plastic',{color:'#2b62c9'}],.05,.03,-.42,-.12,.225,{axis:'z',seg:16});for(const x of [-.2,.3])va.cyl(black,.09,.12,x,.26,0,{seg:20});va.cyl(black,.09,.12,.05,-.26,0,{seg:20});for(const x of [-.25,.35]){va.cyl(['brass',{color:'#b9803a',rough:.75}],.075,.26,x,-.34,0,{seg:18,bevel:.03})}for(const [n,x,y] of [['4',-.2,.13],['2',.3,.13],['5',-.25,-.13],['1',.05,-.13],['3',.35,-.13]])plate(va,n,.11,.12,x,y,.224,{bg:'#b9c2c8'});const vl=va.at(-.66,.32,.125);vl.group.userData.keep=true;vl.cyl(['gloss',{color:'#ffb400'}],.045,.03,0,0,0,{axis:'z',seg:16});H.vLed=vl.group;
   // controller
   const pc=s.part('cellBox',2.4,1.32,.92);pc.box(['paint',{color:'#d6dadb'}],.95,1.5,.36,0,0,0,{r:.04});H.lamps=live(360,330,(g,w,h,q)=>{g.fillStyle='#20282e';g.fillRect(0,0,w,h);[['B1 BACK',q.b1],['B2 CLAMPED',q.b2],['COIL',q.coil]].forEach(([n,o],i)=>{g.fillStyle=o?'#ffb400':'#4a555d';g.beginPath();g.arc(42,60+i*105,24,0,7);g.fill();text(g,n,82,62+i*105,40,'#f2f5f6')})},{glow:.4});pc.print(H.lamps.m,.8,.733,0,.3,.185);
   const go=s.part('startBtn',2.2,.87,1.12);go.cyl('chrome',.13,.05,0,0,0,{axis:'z',seg:28});go.cyl(['gloss',{color:'#2fae5a'}],.1,.08,0,0,.03,{axis:'z',seg:28});plate(pc,'START',.32,.1,-.2,-.62,.185,{bg:'#d6dadb'});
   const es=s.part('eStop',2.62,.87,1.12);es.cyl(yellow,.17,.04,0,0,0,{axis:'z',seg:28});const em=es.at(0,0,.08);em.group.userData.keep=true;H.stopK=em.group;em.cyl(red,.13,.09,0,0,0,{axis:'z',seg:28,bevel:.03});em.cyl(red,.06,.1,0,0,-.05,{axis:'z',seg:16});plate(pc,'E-STOP',.36,.1,.22,-.62,.185,{bg:'#d6dadb'});
   // cylinder
   const cy=3.12,cz=.3,c=s.part('cellCyl'),bar=c.at(-2.25,cy,cz,[0,0,-PI/2]);H.cy=cy;H.czz=cz;cutCyl(bar,['aluminum',{color:'#c3ccd1'}],.38,.46,0,2.2,1.0);for(const x of [-2.4,.1]){c.box(dark,.32,1.0,.96,x,cy,cz,{r:.05});c.box(dark,.32,.14,1.2,x,2.6,cz,{r:.03})}for(const y of [-.4,.4])for(const z of [-.38])c.cyl('steel',.035,2.4,-1.15,cy+y,cz+z,{axis:'x',seg:10});c.cyl('steel',.035,2.4,-1.15,cy-.42,cz+.38,{axis:'x',seg:10});c.cyl(dark,.2,.12,.32,cy,cz,{axis:'x',seg:28});c.box(alu,2.2,.05,.12,-1.15,cy+.475,cz,{r:.01});
   const aL=air(s.at(-2.25,cy,cz,[0,0,-PI/2]),.37),aR=air(s.at(-.05,cy,cz,[0,0,PI/2]),.37);
   const pi=s.part('cellPiston',0,cy,cz);pi.group.userData.keep=true;H.pis=pi.group;pi.cyl(alu,.372,.26,-2.08,0,0,{axis:'x',seg:44,bevel:.02});pi.cyl(['plastic',{color:'#7a2fb0'}],.378,.07,-2.08,0,0,{axis:'x',seg:44,bevel:.005});for(const e of [-.09,.09])pi.ring(rubber,.365,.022,-2.08+e,0,0,{axis:'x'});pi.cyl('chrome',.12,2.5,-.72,0,0,{axis:'x',seg:26});pi.cyl(dark,.17,.14,.54,0,0,{axis:'x',seg:6});pi.box(['plastic',{color:'#e3862a'}],.12,.44,.44,.65,0,0,{r:.04});
   const pt=s.part('cellPart',2.26,cy-.16,cz);pt.group.userData.keep=true;H.job=pt.group;pt.plate(['aluminum',{color:'#dfe4e7'}],[[-.24,-.42,.03],[.24,-.42,.03],[.24,.42,.03],[-.24,.42,.03]],.8,0,0,0,{bevel:.02});for(const y of [-.2,.2])pt.cyl(dark,.07,.012,0,y,.402,{axis:'z',seg:20});const nest=s.part('cellNest');nest.box(dark,.95,.05,1.2,2.42,2.56,cz,{r:.02});nest.box(dark,.26,1.05,1.0,2.66,3.08,cz,{r:.05});nest.cyl('steel',.06,.05,2.66,3.35,cz+.51,{axis:'z',seg:6});nest.cyl('steel',.06,.05,2.66,2.85,cz+.51,{axis:'z',seg:6});
   // flow controls on the ports
   for(const [n,x] of [['fcCap',-2.4],['fcRod',.1]]){const f=s.part(n,x,cy,cz+.48);f.cyl('brass',.1,.12,0,0,.05,{axis:'z',seg:6});f.cyl(black,.095,.3,0,0,.2,{axis:'z',seg:24});f.cyl(black,.085,.2,0,-.14,.22,{seg:22});f.cyl('brass',.05,.16,0,0,.42,{axis:'z',seg:16});f.cyl('chrome',.075,.07,0,0,.5,{axis:'z',seg:24})}
   // sensors
   const reed=(q,on)=>{q.box(black,.34,.1,.14,0,0,0,{r:.03});q.tube(['rubber',{color:'#4a5258'}],[[-.17,0,0],[-.36,0,0],[-.42,-.02,-.3]],.025,{bend:.08,seg:8});const l=q.at(.09,.02,.075);l.group.userData.keep=true;l.cyl(['gloss',{color:'#ffb400'}],.03,.02,0,0,0,{axis:'z',seg:12});return l.group},rx=u=>-2.08+u*1.3;
   H.rx=rx;const r1=s.part('reedBack',rx(0),cy+.55,cz);H.l1=reed(r1);const r2=s.part('reedClamp',rx(1),cy+.55,cz);r2.group.userData.keep=true;H.r2=r2.group;H.l2=reed(r2);const lo=s.part('reedLoose',-1.2,4.5,.9);lo.group.userData.keep=true;H.reed=lo.group;H.lL=reed(lo);
   // tubes
   H.t1=airline(s,'airTube1',[[-.92,Y,Z],[-.35,Y,Z],[-.35,.5,Z],[1.1,.5,Z],[1.1,1.0,Z]],.06);H.t4=airline(s,'airTube4',[[.85,1.64,Z],[.85,2.12,Z+.12],[-2.4,2.12,Z+.12],[-2.4,2.75,Z-.35],[-2.4,2.9,Z-.38]],.06);H.t2=airline(s,'airTube2',[[1.35,1.64,Z],[1.35,2.32,Z+.12],[.1,2.32,Z+.12],[.1,2.75,Z-.35],[.1,2.9,Z-.38]],.06);
   // lock
   const pk=s.part('padLock',0,0,0);pk.group.userData.keep=true;H.lock=pk.group;pk.box(red,.3,.3,.13,0,-.1,0,{r:.04});pk.tube('chrome',[[-.09,.04,0],[-.09,.24,0],[.09,.24,0],[.09,.04,0]],.026,{bend:.09,seg:10});plate(pk,['DO NOT','REMOVE'],.24,.17,0,-.1,.068,{bg:'#f4f1e6'});
   // soap
   H.foam={};for(const [n,x,y,z] of [['soapCap',-2.4,2.82,.78],['soapRod',.1,2.82,.78],['soapValve',1.1,.98,Z],['soapDump',-.86,Y,Z]]){const f=s.part(n,x,y,z);f.group.userData.keep=true;f.ball(['glass',{color:'#ffffff',clear:.3}],.12,0,0,0,{seg:18});const b=f.at();b.group.userData.keep=true;for(let i=0;i<26;i++){const a=i*2.4,e=.1+.05*(i%4);b.ball(['glass',{color:'#ffffff',clear:.55}],.035+.013*(i%4),Math.cos(a)*e,.13*Math.sin(i*1.3),Math.abs(Math.sin(a))*e+.04,{seg:10})}H.foam[n]={g:f.group,b:b.group}}
   // drawing
   const bd=s.part('cellBoard',4.75,2.3,.5,[0,-.16,0]);bd.box('steel',2.95,3.9,.07,0,0,0,{r:.03});H.sheet=live(900,1200,sheet);bd.print(H.sheet.m,2.82,3.76,0,0,.04);for(const x of [-1,1]){bd.box(frame,.16,2.2,.12,x,-1.25,-.1,{r:.02})}bd.box(frame,2.6,.1,1.2,0,-2.27,-.05,{r:.03});
   // a loose card with a symbol
   const cs=s.part('symCard',.6,4.65,1.1);cs.group.userData.keep=true;H.card=cs.group;cs.box('steel',.86,.9,.03,0,0,0,{r:.03});cs.print(Rig.print(430,450,(g,w,h)=>{g.fillStyle='#fff7d6';g.fillRect(0,0,w,h);L(g,[[30,262],[150,262]],INK,6);L(g,[[290,262],[400,262]],INK,6);SIGN.reg(g,215,262,82)}),.8,.84,0,0,.018);
   H.q={};H.say=o=>{Object.assign(H.q,o);H.sheet.set({...H.q});H.lamps.set({...H.q,coil:H.q.coil||!!H.stuck})};
   const tint=()=>{const P=H.p>3,on=H.on;H.t1.show(P?'p':'');H.t4.show(P?on?'p':'e':'');H.t2.show(P?on?'e':'p':'');aL.show(P?on?'p':'e':'');aR.show(P?on?'e':'p':'')};
   /** Pressure in the machine. */
   H.psi=p=>{const was=H.p>3;H.p=p;H.cGauge(p);if(was!==p>3||!H.tinted){H.tinted=true;tint()}H.say({psi:p});shade()};
   /** The coil, and with it the valve. stuck: the lamp is on, the spool stays. */
   H.coil=(on,stuck)=>{H.on=on&&!stuck;H.stuck=!!on&&!!stuck;H.vLed.visible=!!on;tint();H.say({coil:H.on});shade()};
   /** The rod: 0 back, 1 on the part, 1.33 all the way out. */
   H.rod=t=>{H.r=t;H.pis.position.x=t*1.3;const x=-2.08+t*1.3;aL.len(x-.13+2.25);aR.len(-.05-(x+.13));const b1=t<.08,b2=Math.abs(t-1)<.09;H.l1.visible=b1;H.l2.visible=b2&&H.r2.visible;if(b1!==H.q.b1||b2!==H.q.b2||Math.abs((H.q.rod??9)-t)>.03||t===0||t===1)H.say({rod:t,b1,b2:b2&&(H.r2.visible||H.sensed)});shade()};
   /** Dots: 1 the rod goes out, -1 it comes back, 0 all still. slow is the speed. */
   H.blow=(d,v=1)=>{H.t1.run=d?v:0;H.t4.run=d*v;H.t2.run=-d*v;H.go()};
   H.shut=t=>{H.shutH.rotation.z=t*PI/2;H.say({shut:t>.5});shade()};H.locked=t=>{const a=[-3.72,.42,1.9],b=[-3.72,1.0,1.55];H.lock.position.set(mix(a[0],b[0],t),mix(a[1]-.17,b[1],t),mix(a[2],b[2],t));shade()};
   H.stop=on=>{H.stopK.position.z=on?.05:.08;H.dLed.visible=!on;shade()};H.soap=n=>{for(const f in H.foam){H.foam[f].g.visible=!!n;H.foam[f].b.visible=f===n}}}
 },{scale:1});
 H.group=out;
 H.attach=rig=>{H.rig=rig;for(const o of [H.reed,H.card])rig.world.attach(o);H.reedHome=H.reed.position.clone();H.cardHome=H.card.position.clone()};
 /** The dots run while something flows, and the picture rests when nothing does. */
 let on=false;H.go=()=>{if(on||!H.rig||!H.flows.some(f=>f.run))return;on=true;H.rig.tick(dt=>{let busy=false;for(const f of H.flows)if(f.run){f.at+=Math.min(dt,.05)*f.run*1.1;f.place();busy=true}if(!busy)on=false;return busy})};
 const W=(x,y,z)=>V(x-.95,TOP+.04+y,z-.25);
 H.reedSpots=()=>({back:W(H.rx(.45),H.cy+.55,H.czz),clamp:W(H.rx(1),H.cy+.55,H.czz),end:W(H.rx(1.5),H.cy+.55,H.czz)});
 H.cardSpots=()=>({filter:W(-3.12,.95,1.6),reg:W(-2.5,1.5,1.7),valve:W(1.05,1.35,1.6),cyl:W(-1.15,3.15,.95)});
 H.scene=(name,o={})=>{S.only(name);H.at=name;for(const f of H.flows)f.run=0;H.force=0;
  H.supply(!!o.run);H.uFlow.forEach(f=>f.show(''));H.dirt.visible=H.mistOil.visible=false;for(const n in H.units)H.put(n);H.drain(1,false);H.regulate(0);H.pullUp(0);H.shift(o.shift??0);
  H.r2.visible=!o.noReed;H.sensed=false;H.q={};H.job.visible=!o.noPart;H.say({part:!o.noPart,hi:o.hi});H.on=false;H.tinted=false;H.psi(o.psi??80);H.coil(!!o.coil,!!o.stuck);H.rod(o.rod??0);H.shut(o.shut??0);H.locked(o.locked??0);H.lock.visible=!!o.lock;H.stop(!!o.stop);H.puff.visible=false;H.soap(o.soap);H.cBowl(.12);
  H.reed.visible=!!o.noReed;H.lL.visible=false;H.card.visible=!!o.card;if(H.reedHome){H.reed.position.copy(H.reedHome);H.card.position.copy(H.cardHome)}
  if(name==='supply')H.p=FACTS.plant;if(name==='units'||name==='bowl'||name==='reg'||name==='pull')H.p=0;shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 airTank:['Air receiver','A strong tank that stores compressed air.'],tankSafety:['Safety valve','A spring valve. It opens if the tank pressure gets too high.'],tankGauge:['Tank gauge','Pressure in the tank.'],compBase:['Base plate','It carries the pump and the motor.'],compPump:['Compressor pump','Pistons squeeze air into the tank.'],compMotor:['Motor','It turns the pump. The green light means it runs.'],beltGuard:['Belt guard','It covers the belt between motor and pump.'],dropPanel:['Panel','The air leaves the plant pipe here.'],plantPipe:['Air line','From the tank to the machine.'],dropValve:['Shut-off valve','It closes the air to the machine.'],dropFilter:['Filter','It takes out dirt and water.'],dropReg:['Regulator','It sets the pressure of the machine.'],dropLube:['Lubricator','It adds a little oil mist.'],
 unitRail:['Rail','Three places for the air unit.'],unitFilter:['Filter','A clear bowl with a filter element. Dirt and water stay here.'],unitReg:['Regulator','A knob and a gauge. It sets the pressure.'],unitLube:['Lubricator','A bowl of oil and a sight dome. It adds oil mist.'],
 bowlStand:['Stand','It holds the filter.'],bowlBig:['Filter bowl','Clear, so you can see the water.'],bowlMark:['Water mark','Drain it before the water gets here.'],bowlDrain:['Drain','A small screw valve under the bowl.'],bowlJar:['Jar','It catches the water.'],
 regBody:['Regulator body','Cut open. Plant air comes in on the left.'],regDia:['Diaphragm and valve','A rubber disk. It opens and closes the way for the air.'],regSpring:['Spring','It pushes the diaphragm down.'],regSeat:['Screw','The knob drives it down on the spring.'],regKnob:['Regulator knob','Turn it in for more pressure.'],regIn:['Plant gauge','Pressure before the regulator.'],regOut:['Machine gauge','Pressure after the regulator.'],regPlate:['Machine plate','It gives the pressure for this machine.'],
 pullFrame:['Frame','It holds the cylinder.'],pullCyl:['Cylinder','Cut open so you can see the piston.'],pullPiston:['Piston, rod and load','The load weighs 200 pounds.'],pullGauge:['Gauge','Pressure at the rod end.'],pullFaces:['Two sides of one piston','The rod covers part of the pull side.'],pullTube:['Air tube','It feeds the rod end.'],
 spoolBody:['Valve body','Cut open so you can see the spool.'],spoolCoil:['Solenoid','A coil. Power on, and it shifts the valve.'],spoolOver:['Manual override','It shifts the valve by hand, for tests.'],spoolSpring:['Return spring','It pushes the spool back when the power is off.'],spoolRod:['Spool','A rod with thick lands. The lands close the ways.'],spoolSign:['Symbol of the valve','Two boxes, one for each position.'],port1:['Port 1','Supply. Air comes in here.'],port2:['Port 2','To one end of the cylinder.'],port3:['Port 3','Exhaust, with a silencer.'],port4:['Port 4','To the other end of the cylinder.'],port5:['Port 5','Exhaust, with a silencer.'],spoolTube1:['Supply tube','To port 1.'],spoolTube2:['Tube','From port 2 to the cylinder.'],spoolTube4:['Tube','From port 4 to the cylinder.'],
 cellFrame:['Machine frame','Aluminum profile.'],cellShut:['Shut-off valve','A hand valve. Closed, it also lets the air of the machine out. It takes a padlock.'],cellFilter:['Filter','It takes out dirt and water.'],cellReg:['Regulator','It sets the pressure of the machine.'],cellGauge:['Pressure gauge','Pressure in the machine.'],cellLube:['Lubricator','It adds a little oil mist.'],cellDump:['Soft start and dump valve','With power on, it fills the machine slowly. With power off, it lets the air out.'],cellValve:['5/2 solenoid valve','It sends air to one end of the cylinder or to the other.'],cellBox:['Control box','It reads the sensors and switches the coil.'],startBtn:['Start button','It asks the machine to clamp.'],eStop:['Emergency stop','It cuts the electric power to the valves.'],
 cellCyl:['Double-acting cylinder','Air can push the piston both ways. Cut open here.'],cellPiston:['Piston and rod','The purple ring is a magnet.'],cellPart:['Workpiece','It gets clamped against the stop.'],cellNest:['Stop','It holds against the clamp.'],fcCap:['Flow control, back end','It slows the air that leaves the back end.'],fcRod:['Flow control, rod end','It slows the air that leaves the rod end.'],reedBack:['Sensor B1','It lights when the piston is back.'],reedClamp:['Sensor B2','It lights when the piston holds the part.'],reedLoose:['Sensor B2','A switch that a magnet closes.'],padLock:['Padlock','Your own lock with your own key.'],
 airTube1:['Supply tube','From the air unit to port 1.'],airTube4:['Tube from port 4','To the back end of the cylinder.'],airTube2:['Tube from port 2','To the rod end of the cylinder.'],soapCap:['Joint at the back end','Soapy water is on it.'],soapRod:['Joint at the rod end','Soapy water is on it.'],soapValve:['Joint at port 1','Soapy water is on it.'],soapDump:['Joint after the dump valve','Soapy water is on it.'],cellBoard:['Drawing','Symbols of this machine. They follow what it does.'],symCard:['Symbol card','One symbol from the drawing.']});
for(let i=1;i<5;i++)Rig.PARTS['railTube'+i]=['Clear pipe','Here you see what the air carries.'];
})();
