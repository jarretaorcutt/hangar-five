/* A machinist's bench, for the lesson "Lay it out, cut it by hand".
   Rig.Gear['bench-layout']() gives back {group, scene(name,how)} and the moving pieces. Load kit.js first.

   The shop is built in inches: x along the bench, y up from the mat, z toward the student. U is how large one inch is on the stage, and Rig.Bench.at(x,y,z) turns one into the other.
   The part has its own inches: x from end B, y from edge A, z through the plate. One clamp plate goes through the whole lesson, and H.work(state) makes it again from its numbers:
     len, gap (how far end B is out of square), blue, lines, marks, kerf, holes with a thread or a countersink. What a tool took away is gone.
   Stations, one at a time: shop, stock, files, blades, drills, sink, inspect.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock,skinOf}=Rig.Kit;
const U=.28,Y0=TOP+.04,at=(x,y=0,z=0)=>[x*U,Y0+y*U,z*U];
/** The training part. TK is 3/16 inch plate. */
const JOB={len:3,wide:1.5,TK:.1875,tap:[.75,.75],sink:[2.25,.75]},TK=JOB.TK,TAN41=Math.tan(41*PI/180);
Rig.Bench={U,at,JOB};
/** Where things stand in the shop. */
const VX=-3,VZ=6,VJ=7.5,SX=-16,SY=3.6,DX=8,DZ=-1.5,DT=8.5,DP=DT+2.05,GX=17.2,GY=6.6;
const PAINT=['paint',{color:'#7f9793'}],BLUEP=['paint',{color:'#3d5f7c'}],DARKP=['powder',{color:'#37454b'}],IRON=['castIron',{color:'#5b646b'}],GROUND=['steel',{color:'#bcc4ca',rough:.26}],SATIN=['stainless',{color:'#cfd4d8',rough:.36}],BLACK=['steel',{color:'#3a4147',rough:.45}],HSS=['steel',{color:'#c9ced2',rough:.18}],HOT=['steel',{color:'#70777d',rough:.62}],PLATE=['steel',{color:'#a9b1b8',rough:.42}],CUT=['stainless',{color:'#e4e8eb',rough:.24}],CHIP=['steel',{color:'#c8b07a',rough:.3}],INK=['cloth',{color:'#050607',rough:1}],KNOB=['plastic',{color:'#15191c',rough:.3}],RED=['gloss',{color:'#d0211c'}],ASH=['wood',{color:'#c99a5f'}],CREAM='#f4f1e6',ZF=[0,-PI/2,0];
const DS=(m,o)=>[m[0],{...m[1],...o,side:T.DoubleSide}],unit=()=>new T.BoxGeometry(1,1,1);
const words=(rows,w,h,o={})=>Rig.print(w,h,(g,W,HH)=>{g.fillStyle=o.bg||CREAM;g.fillRect(0,0,W,HH);const n=rows.length;rows.forEach((r,i)=>{const [s,px,c]=Array.isArray(r)?r:[r];text(g,s,W/2,HH*(i+.5)/n+2,px||HH/n*.62,c||o.c||'#16212b',{a:'center',w:800})})});
/** A small card that stands on its own foot. */
const card=(k,rows,w,h,x,y,z,o={})=>{const q=k.at(x,y,z,o.rot||[-.25,0,0]);q.box(['paper',{color:CREAM}],w,h,.05,0,h/2,0,{r:.015});q.print(words(rows,Math.round(w*260),Math.round(h*260),o),w-.05,h-.05,0,h/2,.028);q.box(BLACK,w*.5,.07,.4,0,.03,-.05,{r:.02});return q};

/** The drawing every step works from. */
const sheet=()=>Rig.print(1500,960,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);const C='#1d2a33',L=(a,b,c,d,o={})=>{g.save();g.strokeStyle=o.c||C;g.lineWidth=o.w||2.5;if(o.d)g.setLineDash(o.d);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.restore()},tip=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=C;g.beginPath();g.moveTo(0,0);g.lineTo(-18,-6);g.lineTo(-18,6);g.fill();g.restore()};
 g.strokeStyle=C;g.lineWidth=4;g.strokeRect(18,18,w-36,h-36);const X=270,Y=560,q=260,px=x=>X+x*q,py=y=>Y-y*q;g.lineWidth=6;g.strokeRect(X,Y-1.5*q,3*q,1.5*q);
 for(const [x,y] of [JOB.tap,JOB.sink]){L(px(x)-75,py(y),px(x)+75,py(y),{d:[26,7,7,7]});L(px(x),py(y)-75,px(x),py(y)+75,{d:[26,7,7,7]})}
 g.lineWidth=5;g.beginPath();g.arc(px(.75),py(.75),26,0,7);g.stroke();g.save();g.lineWidth=2.5;g.setLineDash([10,6]);g.beginPath();g.arc(px(.75),py(.75),33,0,7);g.stroke();g.restore();g.lineWidth=5;g.beginPath();g.arc(px(2.25),py(.75),33,0,7);g.stroke();g.beginPath();g.arc(px(2.25),py(.75),60,0,7);g.stroke();
 const dim=(a,b,y,s)=>{L(px(a),Y+12,px(a),y+14);L(px(b),Y+12,px(b),y+14);L(px(a),y,px(b),y);tip(px(a),y,PI);tip(px(b),y,0);g.fillStyle=CREAM;const m=(px(a)+px(b))/2;g.fillRect(m-62,y-24,124,48);text(g,s,m,y+2,40,C,{a:'center'})};dim(0,.75,Y+62,'.750');dim(0,2.25,Y+124,'2.250');dim(0,3,Y+186,'3.000');
 const dv=(b,x,s)=>{L(px(3)+12,py(b),x+14,py(b));L(px(3)+12,Y,x+14,Y);L(x,Y,x,py(b));tip(x,Y,PI/2);tip(x,py(b),-PI/2);g.fillStyle=CREAM;g.fillRect(x-60,py(b/2)-24,120,48);text(g,s,x,py(b/2)+2,40,C,{a:'center'})};dv(.75,px(3)+90,'.750');dv(1.5,px(3)+215,'1.500');
 const flag=(s,x,y,a,b)=>{L(x,y,a,b,{w:3});g.fillStyle=CREAM;g.fillRect(x-30,y-30,60,60);g.strokeStyle='#b5161c';g.lineWidth=5;g.strokeRect(x-30,y-30,60,60);text(g,s,x,y+3,46,'#b5161c',{a:'center',w:800})};flag('B',150,py(1.2),X,py(1.2));flag('A',150,Y+60,X+8,Y+3);
 L(px(.75)+20,py(.75)-24,px(.9),py(1.5)-40);text(g,'1/4-20 THRU',px(.45),py(1.5)-62,40);L(px(2.25)+38,py(.75)-48,px(2.4),py(1.5)-40);text(g,'Ø .250 THRU, SINK 82° × Ø .500',px(1.95)-20,py(1.5)-62,36);
 text(g,'3/16 STEEL PLATE',50,h-150,36);text(g,'SIZES ± .010',50,h-100,36);text(g,'BREAK SHARP EDGES',50,h-50,36);titleBlock(g,w-30,h-30,640,170,{title:'CLAMP PLATE',no:'H5-420',rev:'A'})});

/** A twist drill on its own y axis, its point at 0 and pointing down. */
function twist(k,R,flute,shank,n=2.2){k.add(skinOf(70,24,(u,v)=>{const y=u*flute,a=v*2*PI,tw=u*2*PI*n,f=Math.cos(a*2),dip=f>.1?1-.5*Math.pow((f-.1)/.9,.8)*clamp((1-u)*9,0,1):1,r=R*dip*clamp(y/(R*.6),.02,1);return[Math.cos(a+tw)*r,y,Math.sin(a+tw)*r]}),DS(HSS));k.cyl(HSS,R*.98,shank,0,flute+shank/2,0,{seg:24,bevel:R*.12})}
/** A 1/4-20 hand tap on its own y axis, point down at 0. cham: how many threads are ground away at the point. */
function tapTool(k,cham,o={}){const L=o.L||1,n=Math.round(L*20*6);k.add(skinOf(n,32,(u,v)=>{const y=u*L,a=v*2*PI,q=y*20-v,w=Math.abs(q-Math.floor(q)-.5)*2,f=Math.cos(a*4),c=clamp(y*20/cham,0,1);let r=Math.min(.125-.026*(1-w),mix(.088,.125,c));if(f>.35)r=mix(r,.066,clamp((f-.35)*2.6,0,1));return[Math.cos(a)*r,y,Math.sin(a)*r]}),DS(HSS,{color:'#d5c79c'}));k.cyl(HSS,.086,.03,0,.012,0,{seg:16,bevel:.005});if(!o.stub){k.cyl(HSS,.12,1.05,0,L+.52,0,{seg:20,bevel:.02});k.box(HSS,.19,.4,.19,0,L+1.22,0,{r:.012})}else k.cyl(['castIron',{color:'#8d9298'}],.098,.03,0,L,0,{seg:9,bevel:.004})}
const grit=(double,rows,w,h,c='#c3c8cc')=>Rig.print(w,h,(g)=>{g.fillStyle=c;g.fillRect(0,0,w,h);const s=w/rows,l=(a,col,lw,st)=>{g.strokeStyle=col;g.lineWidth=lw;for(let x=-h*2;x<w+h*2;x+=st){g.beginPath();g.moveTo(x,0);g.lineTo(x+a*h,h);g.stroke()}};l(.62,'#4c545a',s*.5,s);l(.62,'#f3f6f8',s*.16,s);if(double)l(-1,'#4c545a',s*.42,s*1.15)});
/** A file along x: heel at 0, point at L, its lower face at y=0. */
function fileTool(k,o={}){const L=o.L||10,W=o.W||1,D=.22,tex=grit(!!o.double,o.rows||150,2048,220);k.plate(['steel',{color:'#8d959b',rough:.4}],[[0,-W/2,.05],[L*.66,-W/2],[L,-W*.4,.06],[L,W*.4,.06],[L*.66,W/2],[0,W/2,.05]],D,0,D/2,0,{rot:[-PI/2,0,0],bevel:.015});
 k.print(tex,L*.88,W*.82,L*.52,D+.004,0,[-PI/2,0,0]);k.print(tex,L*.88,W*.82,L*.52,-.004,0,[PI/2,0,0]);k.plate(BLACK,[[.1,-W*.42],[.1,W*.42],[-.35,.17],[-2,.045],[-2,-.045],[-.35,-.17]],.17,0,D/2,0,{rot:[-PI/2,0,0],bevel:.02});
 if(o.handle!==false){k.lathe(ASH,[[0,-.75],[.36,-.75,.05],[.4,-1.4,.2],[.56,-2.6,.6],[.46,-3.6,.5],[.52,-4.4,.3],[.3,-4.95,.15],[0,-4.95]],0,D/2,0,{axis:'x',seg:28});k.sleeve(['brass',{}],.4,.5,.05,-.95,D/2,0,{axis:'x',seg:28})}
 if(o.pinned){const r=Rig.rng(4),l=[];for(let i=0;i<150;i++)l.push([L*.12+r()*L*.78,D+.012,(r()-.5)*W*.74,0,.75+r()*.25,0,.1+r()*.2,.03,.045]);k.many(['steel',{color:'#f2f5f6',rough:.15}],unit(),l)}}

G['bench-layout']=()=>{
 const S={},H={S,rpm:0,gapB:0,high:0,teeth:0,rest:0,depth:0,over:0};
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S),big=q=>{q.group.userData.keep=true;return q};

  { // ---------- the shop ----------
   const s=st('shopSet',0,0,0),L=big(s.at());L.group.scale.setScalar(U);H.shop=L.group;
   // Surface plate, angle plate, height gauge
   const sp=L.part('surfacePlate');sp.box(['concrete',{color:'#34383d',rough:.3}],13.6,3,10,SX,2.1,1,{r:.12});for(const [x,z] of [[-5,-3],[5,-3],[0,3.5]])sp.cyl(['rubber',{}],.7,.6,SX+x,.3,1+z);sp.print(words([['SURFACE PLATE',44,'#e9eef0'],['Designed by J. A. Orcutt',28,'#9fb0b8']],520,110,{bg:'#1b2025'}),3.6,.76,SX+3.9,2.1,6.01);
   const ap=L.part('anglePlate');ap.box(GROUND,3.6,4,.6,SX-.1,SY+2,.55,{r:.04});ap.box(GROUND,3.6,.6,2.6,SX-.1,SY+.3,-.7,{r:.04});for(const x of [-1.05,1.05])ap.plate(GROUND,[[-.3,.6],[-2,.6],[-.3,3.4]],.35,SX-.1+x,SY,.55,{rot:ZF,bevel:.03});
   const hg=big(L.part('heightGauge',SX+4,SY,3,[0,-.62,0]));H.gauge=hg.group;hg.box(SATIN,3.9,1.1,1.8,4.5,.55,0,{r:.1});hg.box(BLACK,3.7,.12,1.6,4.5,.06,0,{r:.02});hg.box(GROUND,.95,12,.28,4.2,7,0,{r:.02});hg.box(SATIN,1.3,.4,.6,4.2,13.1,0,{r:.08});
   hg.print(Rig.print(128,1536,(g,w,h)=>{g.fillStyle='#d9dee2';g.fillRect(0,0,w,h);for(let i=0;i<=120;i++){const y=h-i*h/120;g.fillStyle='#10161a';g.fillRect(0,y-1,i%10===0?74:i%5===0?52:34,i%10===0?3:2);if(i%10===0&&i)text(g,String(i/10),100,y+2,44,'#10161a',{a:'center',w:800})}}),.93,12,4.2,7,.146);
   const hs=big(hg.at());H.slide=hs.group;hs.box(SATIN,1.5,1.7,.62,4.2,1.35,0,{r:.06});hs.box(['glass',{clear:.2}],.62,.95,.04,4.2,1.4,.33,{r:.01});hs.cyl(SATIN,.24,.5,5.1,1.7,0,{axis:'x'});hs.cyl(BLACK,.2,.35,4.2,2.35,0,{});hs.box(SATIN,1.5,.34,.4,2.9,1.2,0,{r:.03});hs.plate(HSS,[[0,0,.004],[.9,0],[1.35,.95],[2.5,.95],[2.5,1.3],[1.1,1.3],[.62,.24],[.22,.16]],.3,0,0,0,{bevel:.02});
   // The drawing on its stand
   const dw=L.part('shopDrawing',SX+1,0,-8,[-.12,0,0]);dw.box(DARKP,15,10,.25,0,8,0,{r:.08});dw.print(sheet(),14.6,9.34,0,8,.14);for(const x of [-5,5])dw.box(DARKP,.5,4,.4,x,2,-.1,{r:.08});dw.box(DARKP,13,.4,3,0,.2,-.6,{r:.08});

   // Bench vise. Its zero is the top of the fixed jaw.
   const v=L.part('benchVise',VX,VJ,VZ);v.cyl(BLUEP,3,.9,0,-7,-1.8,{seg:56,bevel:.15});for(const a of [.6,2.5,4.7])v.cyl(SATIN,.38,.4,Math.cos(a)*2.4,-6.4,-1.8+Math.sin(a)*2.4,{seg:6});v.cyl(BLUEP,2.1,1.4,0,-6,-1.8,{seg:48,bevel:.2});
   v.plate(BLUEP,[[-.25,-.05],[-.75,-.05,.15],[-1.2,-.5,.3],[-1.5,-1.6,.3],[-3.6,-1.7,.15],[-3.9,-2.5,.3],[-3.2,-3.6,.6],[-3.1,-5.6,.3],[-.1,-5.6,.3],[-.1,-4.2,.4],[-.25,-3.8,.1]],2.8,0,0,0,{rot:ZF,bevel:.14});v.box(BLUEP,3.9,1.3,.55,0,-.7,-.52,{r:.14});v.box(GROUND,2.2,.16,1.9,0,-1.62,-2.6,{r:.04});
   v.print(words([['HANGAR FIVE  4 IN.',50,'#e8edf0']],560,110,{bg:'#2c4458'}),2,.4,0,-4.7,-.02);
   const saw=y=>{const l=[];for(let i=0;i<26;i++)l.push([-1.6+i*.128,y,0,0,0,.7,.03,.95,.012],[-1.6+i*.128,y,0,0,0,-.7,.03,.95,.012]);return l};
   v.box(GROUND,4,.95,.24,0,-.475,-.125,{r:.02});
   const m=big(v.at());H.jaw=m.group;m.plate(BLUEP,[[.25,-.05],[.8,-.05,.15],[1.25,-.6,.3],[1.45,-1.7,.3],[1.9,-2,.2],[1.9,-3.7,.4],[1.2,-4,.2],[.25,-4]],2.7,0,0,0,{rot:ZF,bevel:.14});m.box(BLUEP,3.9,1.3,.55,0,-.7,.52,{r:.14});m.box(GROUND,4,.95,.24,0,-.475,.125,{r:.02});m.many(INK,unit(),saw(-.475).map(q=>[q[0],q[1],-.0005,...q.slice(3)]));
   m.box(GROUND,1.7,1.5,5.4,0,-2.9,-2.4,{r:.06});m.cyl(SATIN,.62,.7,0,-2.8,2.2,{axis:'z',seg:36});m.cyl(SATIN,.42,.5,0,-2.8,2.75,{axis:'z'});const hn=m.at(0,-2.8,2.75,[0,0,.5]);hn.cyl(SATIN,.17,6.4,.4,0,0,{axis:'x'});for(const x of [-2.8,3.6])hn.ball(SATIN,.3,x,0,0);

   // Drill press
   const d=L.part('drillPress');d.box(IRON,8,1.3,13,DX,.65,-4,{r:.3});for(const x of [-2,2])d.box(INK,.55,.03,7,DX+x,1.31,-2,{r:.01});d.cyl(PAINT,2.1,1.6,DX,1.9,-8.4,{seg:44,bevel:.2});d.cyl(SATIN,1.3,23,DX,12.6,-8.4,{seg:44});
   d.box(PAINT,6,6.4,10.6,DX,20.6,-4.1,{r:.7,s:5});d.box(PAINT,7,2.2,14,DX,24.9,-5.4,{r:.7,s:5});d.cyl(DARKP,2.4,5.6,DX,20.6,-11,{seg:44});d.cyl(PAINT,1.55,1.6,DX,17,DZ,{seg:44,bevel:.15});
   const face=live(512,200,(g,w,h,q)=>{g.fillStyle='#07130e';g.fillRect(0,0,w,h);text(g,'RPM',24,40,36,'#7fa894');text(g,String(q.v||0),w-26,118,138,'#8df0b4',{a:'right',w:800})},{glow:.6});H.face=face;d.box(BLACK,3.6,1.5,.2,DX-.6,21.6,1.25,{r:.08});d.print(face.m,3.4,1.33,DX-.6,21.6,1.36);d.cyl(RED,.45,.35,DX+2,21.9,1.3,{axis:'z'});d.cyl(['gloss',{color:'#2c9a53'}],.36,.25,DX+2,20.9,1.3,{axis:'z'});
   const tb=L.part('drillTable');tb.box(IRON,9,1,9,DX,DT-.5,DZ,{r:.15});for(const x of [-2.75,2.75])tb.box(INK,.56,.02,7.6,DX+x,DT+.002,DZ,{r:.005});tb.box(IRON,2.6,1.4,4,DX,DT-1.6,-5.4,{r:.3});tb.cyl(IRON,2,2.6,DX,DT-1.6,-8.4,{seg:44,bevel:.15});tb.cyl(SATIN,.3,3,DX+1.8,DT-1.6,-7.4,{axis:'x'});
   const fd=big(L.part('feedHandle',DX+3.4,18.6,-2.4));H.feed=fd.group;fd.cyl(SATIN,.75,.8,0,0,0,{axis:'x',seg:32});for(let i=0;i<3;i++){const q=fd.at(0,0,0,[i*2*PI/3+.4,0,0]);q.cyl(SATIN,.16,3.6,.25,2.1,0);q.ball(KNOB,.42,.25,4.1,0)}
   const q=big(L.part('drillChuck',DX,DP+1.6,DZ));H.quill=q.group;q.cyl(GROUND,1.05,4.5,0,7,0,{seg:44});const sn=big(q.at());H.spin0=sn.group;sn.lathe(SATIN,[[0,4.9],[.7,4.9,.05],[1,4.6,.08],[1,3.5,.06],[.94,3.45],[.94,3.2],[.55,2.45,.05],[.3,2.4],[0,2.4]],0,0,0,{seg:48});for(let i=0;i<3;i++){const a=i*2*PI/3;sn.box(GROUND,.14,.5,.2,Math.sin(a)*.17,2.35,Math.cos(a)*.17,{r:.02,rot:[0,a,0]});sn.cyl(INK,.14,.02,Math.sin(a+.5)*1,3.9,Math.cos(a+.5)*1,{rot:[PI/2,0,-a-.5]})}const nr=[];for(let i=0;i<60;i++){const a=i*PI/30;nr.push([Math.sin(a)*1,4.15,Math.cos(a)*1,0,a,0,.03,.75,.02])}sn.many(BLACK,unit(),nr);
   const b1=big(sn.at());H.bit=b1.group;twist(b1,.125,1.7,1.1);
   const key=big(q.part('drillKey',.48,3.9,.88,[0,.5,0]));H.key=key.group;key.cyl(BLACK,.24,.5,0,0,.3,{axis:'z',seg:12});key.cyl(SATIN,.16,2.6,0,0,1.6,{axis:'z'});key.cyl(SATIN,.13,2.8,0,0,2.7,{axis:'x'});for(const x of [-1.4,1.4])key.ball(SATIN,.18,x,0,2.7);
   // Drill press vise: ears left and right for the hold-down bolts
   const dv=big(L.part('drillVise',DX,DT,DZ));H.dvise=dv.group;dv.box(PAINT,3.4,.5,5.6,0,.25,.3,{r:.08});for(const x of [-2.55,2.55]){dv.box(PAINT,1.9,.42,1.7,x,.21,0,{r:.08});dv.box(INK,.6,.02,.62,x+Math.sign(x)*.2,.425,0,{r:.01})}dv.box(PAINT,3,1.5,.9,0,1.2,-1.3,{r:.1});dv.box(GROUND,3,1.1,.12,0,1.42,-.8,{r:.015});dv.box(PAINT,3,1.5,.9,0,1.2,1.3,{r:.1});dv.box(GROUND,3,1.1,.12,0,1.42,.8,{r:.015});dv.box(PAINT,3.2,1.3,.5,0,1,2.85,{r:.1});dv.cyl(SATIN,.26,3.4,0,1.15,3,{axis:'z'});dv.cyl(SATIN,.12,2.8,0,1.15,4.4,{axis:'x'});for(const x of [-1.4,1.4])dv.ball(SATIN,.2,x,1.15,4.4);for(const z of [-.62,.62])dv.box(GROUND,3,1.25,.22,0,1.2,z,{r:.01});
   const hold=q=>{q.cyl(SATIN,.62,.1,0,.05,0,{seg:36,bevel:.02});q.cyl(BLACK,.48,.45,0,.32,0,{seg:6,bevel:.05});q.cyl(GROUND,.25,1.9,0,.35,0,{seg:20});};const lb=big(L.part('boltLeft',DX-2.75,DT+.43,DZ));H.boltL=lb.group;hold(lb);const rb=big(L.part('holdDown',DX+2.75,DT+.43,DZ));H.bolt=rb.group;hold(rb);

   // Bench grinder
   const gr=L.part('benchGrinder');gr.box(DARKP,5.4,.7,6,GX,.35,0,{r:.2});gr.plate(DARKP,[[-2,.6],[2,.6],[1.5,4.6],[-1.5,4.6]],3.6,GX,0,0,{bevel:.15,rot:[0,0,0]});gr.cyl(DARKP,2.5,5.2,GX,GY,0,{axis:'x',seg:56,bevel:.5});for(const e of [-1,1])gr.cyl(SATIN,.32,2.4,GX+e*3.6,GY,0,{axis:'x'});gr.box(BLACK,1.2,1.5,.2,GX,2.6,1.75,{r:.05});gr.box(['gloss',{color:'#2c9a53'}],.5,.4,.2,GX,2.95,1.85,{r:.04});gr.box(RED,.5,.4,.2,GX,2.3,1.85,{r:.04});
   const arc=(r,a0,a1,n=30)=>Array.from({length:n+1},(_,i)=>{const a=mix(a0,a1,i/n);return[Math.cos(a)*r,Math.sin(a)*r]}),A0=65*PI/180,A1=2*PI-25*PI/180;H.wheels=[];
   for(const e of [-1,1]){const x=GX+e*4.55,w=big(gr.part(e>0?'grindWheel':'grindWheel2',x,GY,0));H.wheels.push(w.group);w.cyl(['concrete',{color:e>0?'#8f9aa5':'#a8826e',rough:1}],3,.78,0,0,0,{axis:'x',seg:80,bevel:.03});for(const f of [-1,1])w.cyl(BLACK,1,.1,f*.42,0,0,{axis:'x',seg:36});w.cyl(SATIN,.4,.4,e*.62,0,0,{axis:'x',seg:6});w.box(['paper',{color:'#d9c36b'}],.01,.5,1.1,e*.4,1.6,0,{r:.002});
    const gd=gr.part('wheelGuard',x,GY,0);for(const f of [-1,1])gd.plate(DARKP,[...arc(3.45,A0,A1),[.6,-.3],[.5,.6]],.1,f*.72,0,0,{rot:ZF,bevel:.02});gd.add(skinOf(1,40,(u,t)=>{const a=mix(A0,A1,t);return[-.75+u*1.5,Math.sin(a)*3.45,Math.cos(a)*3.45]}),DS(DARKP));
    const to=big(gr.part('guardTongue',x,GY,0,[-A0,0,0]));if(e>0)H.tongue=to.group;to.box(SATIN,1.35,1,.12,0,.0,3.6,{r:.02});to.box(BLACK,.2,.3,.16,0,.1,3.7,{r:.03});
    const re=big(gr.part(e>0?'toolRest':'toolRest2',x,GY,3));if(e>0)H.restG=re.group;re.box(SATIN,2,.24,1.5,0,-.14,.75,{r:.03});re.box(IRON,.5,1.5,.4,.0,-.9,1.1,{r:.06});re.box(IRON,.5,.4,2.4,0,-1.7,.2,{r:.06});re.cyl(BLACK,.3,.3,.4,-1,1.1,{axis:'x',seg:6});
    const sh=gr.at(x,GY+3.5,2.6,[.55,0,0]);sh.box(['glass',{clear:.16}],2.6,2.2,.1,0,.2,0,{r:.03});sh.box(BLACK,2.7,.16,.16,0,1.3,0,{r:.04})}
   H.tongue.position.set(GX+4.55,GY,0);
   gr.print(words([['EYE PROTECTION ON',40,'#ffd27a'],['STAND ASIDE AT START',40,'#e9eef0']],520,150,{bg:'#16222a'}),2.7,.78,GX,3.95,1.86);

   // Loose tools: square, file, saw, hammer, punches, tap
   const sq=big(L.part('trySquare'));H.square=sq.group;sq.box(GROUND,8,1,.09,1,.5,0,{r:.01});sq.many(INK,unit(),Array.from({length:112},(_,i)=>[-2.9+i/14,.95,.0465,0,0,0,.012,i%14===0?.34:i%7===0?.24:.14,.004]));sq.plate(IRON,[[0,0],[0,-2.5,.08],[-.5,-2.5,.1],[-.85,-1.3,.4],[-2.6,-.3,.15],[-2.6,.45,.1],[0,.45]],.7,0,0,0,{bevel:.04});sq.cyl(BLACK,.28,.5,-1.5,-.95,0,{});sq.box(['gloss',{color:'#c8e06a'}],.7,.2,.3,-1.55,.2,.23,{r:.09});
   const fi=big(L.part('benchFile'));H.file=fi.group;fileTool(fi,{L:9,double:true});
   const sa=big(L.part('hacksaw'));H.saw=sa.group;const tp=[[0,.5],[10,.5]],n=170;for(let i=n;i>=0;i--){const x=i*10/n;tp.push([x,0]);if(i)tp.push([x-.05,.055])}sa.plate(HSS,tp,.03,0,0,5,{rot:[0,PI/2,0],bevel:0});const Fz=-5.3,Bz=5.3;sa.tube(SATIN,[V(0,.3,Fz),V(0,4.2,Fz),V(0,4.2,Bz),V(0,.4,Bz)],.2,{bend:1.1,seg:14});for(const z of [Fz,Bz])sa.box(SATIN,.24,.5,.8,0,.28,z,{r:.04});sa.cyl(SATIN,.12,1.1,0,.28,Bz+.7,{axis:'z'});sa.box(SATIN,.9,.4,.16,0,.28,Bz+.75,{r:.07});sa.plate(RED,[[.35,1.3,.2],[1.1,1.7,.3],[2.1,-2.6,.4],[1.1,-3,.3],[.35,-.4,.3]],.75,0,1.6,Bz,{rot:ZF,bevel:.14});
   const hm=big(L.part('hammer'));H.hammer=hm.group;hm.lathe(GROUND,[[0,0],[.42,0,.05],[.42,.5,.05],[.28,.62,.1],[.36,1.1,.1],[.28,1.5,.1],[.36,1.8,.2],[.36,2.1,.35],[0,2.35]],0,0,0,{seg:32});hm.tube(ASH,[V(0,1.08,-.3),V(0,1.08,2),V(0,1.06,5),V(0,1.05,8.4)],d=>.16+.1*Math.min(1,d/5),{soft:true,seg:14});
   const pu=(n,a)=>{const g=big(L.part(n));const r=.19,h=r/Math.tan(a/2*PI/180);g.lathe(BLACK,[[0,4.2],[.15,4.2,.04],[.2,3.9,.05],[.2,1.5],[r*.72,h+.35],[r*.6,h*.6],[0,0]],0,0,0,{seg:28});const l=[];for(let i=0;i<22;i++){const f=i*2*PI/22;l.push([Math.cos(f)*.2,2.6,Math.sin(f)*.2,0,-f,0,.02,1.7,.03])}g.many(SATIN,unit(),l);return g.group};H.prick=pu('prickPunch',30);H.center=pu('centerPunch',90);
   const bb=L.part('benchBlock',4.6,0,7.2);H.block=bb.group;bb.group.userData.keep=true;bb.box(GROUND,4.4,1,2.6,0,.5,0,{r:.06});
   const tw=big(L.part('handTap'));H.tap=tw.group;tapTool(tw,9);const wr=tw.at(0,2.2,0);wr.box(BLACK,1.5,.5,.55,0,0,0,{r:.1});for(const e of [-1,1]){wr.cyl(SATIN,.14,2.4,e*1.9,0,0,{axis:'x'});wr.cyl(BLACK,.18,1.1,e*2.6,0,0,{axis:'x',bevel:.05})}const ch=big(tw.at());H.tapChips=ch.group;for(let i=0;i<4;i++){const a=i*PI/2;for(let j=0;j<3;j++)ch.helix(CHIP,.028,.03,3,.009,Math.cos(a)*.11,.16+j*.12,Math.sin(a)*.11,{steps:9,seg:4,rot:[0,j,.3]})}
   const ex=big(L.at());H.extras=ex.group;const oc=ex.part('oilCan',1.9,0,8.3);oc.lathe(RED,[[0,1.9],[.3,1.9],[.95,1.3,.3],[1,0,.1],[0,0]],0,0,0,{seg:40});oc.tube(SATIN,[V(0,1.8,0),V(0,2.6,0),V(-.8,3.4,0),V(-1.5,3.5,0)],d=>.13-.02*d,{soft:true,seg:10});
   const names=['taperTap','plugTap','bottomTap'];[['TAPER',9],['PLUG',4],['BOTTOMING',1.25]].forEach(([w,c],i)=>{const t=ex.part(names[i],4+i*1.5,.25,6.2);const g=t.at(0,0,0,[-PI/2,0,0]);g.group.scale.setScalar(1.45);tapTool(g,c);t.print(words([[w,46]],300,80),1.3,.35,0,-.2,1,[-PI/2,0,0])});ex.box(['wood',{color:'#a77d4e'}],4.9,.14,.7,5.5,.05,5.3,{r:.03});
   const bt=ex.part('brokenTap',5.5,0,8.9);bt.plate(PLATE,[[-1,-.6,.05],[1,-.6,.05],[1,.6,.05],[-1,.6,.05]],.25,0,.125,0,{rot:[-PI/2,0,0],bevel:.02,holes:[[0,0,.14]]});const bg=bt.at(0,-.05,0);tapTool(bg,4,{L:.55,stub:true});
   const lg=big(L.at());H.light=lg.group;
   const cb=big(L.part('offcut'));H.offcut=cb.group;
   // The part itself
   const wk=big(L.part('clampPlate'));H.wk=wk.group}

  const NAME=(q,s,w,x,y,z,rot)=>q.print(words([[s,64,'#f3f5f5']],Math.round(w*300),110,{bg:'#16222a'}),w,w*110/Math.round(w*300),x,y,z,rot);
  { // ---------- the raw bar and the drawing ----------
   const s=st('stockSet',1.2,0,0),K=1.55;const dr=s.part('stockDrawing',0,0,-2.1,[-.16,0,0]);dr.box(DARKP,6.6,4.3,.12,0,2.35,0,{r:.04});dr.print(sheet(),6.4,4.1,0,2.35,.068);dr.box(DARKP,4,.2,1,0,.1,-.2,{r:.04});
   const b=s.at(-3.1,.45,2.2,[-PI/2+.3,0,0]);b.group.scale.setScalar(K);const wav=(n,a,f)=>Array.from({length:n+1},(_,i)=>i/n).map(f);const top=wav(40,0,t=>[4-4*t,1.5+.02*Math.sin(t*37)-.06*Math.exp(-Math.pow((t-.35)*22,2))-.05*Math.exp(-Math.pow((t-.72)*26,2))]),right=wav(26,0,t=>[4+.05*Math.sin(t*41)+.04*Math.sin(t*17),1.5*t]);
   b.part('rawFace').plate(HOT,[[.0,.02],...right.map(([x,y])=>[x-.02,clamp(y,.02,1.46)]),...top.slice(2,-1).map(([x,y])=>[x,y-.02]),[.07,1.46]],TK,0,0,0,{bevel:.008});
   b.part('edgeA').box(CUT,4,.05,TK+.01,2,.0,0,{r:.006});
   const et=b.part('edgeTop');et.tube(['castIron',{color:'#6f4a35'}],top.map(([x,y])=>V(x,y-.01,0)),.07,{soft:true,seg:8,steps:90});const er=b.part('endTorch');er.tube(['castIron',{color:'#4b4745'}],right.map(([x,y])=>V(x-.0,y,.0)),.085,{soft:true,seg:8,steps:60});for(const [y,r] of [[.3,.09],[.8,.11],[1.2,.08]])er.ball(['castIron',{color:'#4b4745'}],r,4.04,y,-.04);
   const el=b.part('endSaw');el.plate(PLATE,[[-.03,0],[.03,0],[.1,1.5],[.04,1.5]],TK+.01,0,0,0,{bevel:.004});el.many(INK,unit(),Array.from({length:22},(_,i)=>[.0+i*.0031,.05+i*.066,TK/2+.006,0,0,.35,.07,.012,.003]));
   for(const x of [-2.2,2.2])s.box(['wood',{color:'#a77d4e'}],.5,.42,2.2,x,.21,1.1,{r:.04})}

  { // ---------- four files ----------
   const s=st('filesSet',1.5,0,.55),K=.33;const put=(name,x,o,l)=>{const p=s.part(name,x,.06,1.25,[0,PI/2,0]);const g=p.at();g.group.scale.setScalar(K);fileTool(g,o);s.box(['paper',{color:CREAM}],1.75,.04,.72,x,.02,-2.75,{r:.01});s.print(words(l.map(q=>[q,46]),480,190),1.7,.67,x,.045,-2.75,[-PI/2,0,0])};
   put('fileBare',-3,{L:10,W:1.15,double:true,rows:120,handle:false},['ROUGH','DOUBLE CUT']);put('fileRough',-1,{L:10,W:1.15,double:true,rows:120},['ROUGH','DOUBLE CUT']);put('fileSmooth',1,{L:10,W:1.05,rows:210},['SMOOTH','SINGLE CUT']);put('filePinned',3,{L:10,W:1.15,double:true,rows:120,pinned:true},['ROUGH','DOUBLE CUT']);
   const fc=big(s.part('fileCard',4.7,.1,.6));H.card=fc.group;fc.box(ASH,.75,.2,1.5,0,.15,-.6,{r:.05});fc.box(ASH,.32,.2,1.5,0,.15,.85,{r:.08});const r=Rig.rng(3),l=[];for(let i=0;i<420;i++)l.push([(r()-.5)*.66,.0,-.6+(r()-.5)*1.36,.15,0,0,.012,.14,.012]);fc.many(SATIN,unit(),l)}

  { // ---------- four blades, much larger than life ----------
   const s=st('bladesSet',.95,0,.2),K=6.4,w=TK*K;[14,18,24,32].forEach((n,i)=>{const x=-3.75+i*2.5,q=s.part('blade'+n,x,0,0),p=K/n,cnt=[2,3,4,6][i],W=2.1,pts=[[-W/2,1.5],[-W/2,.35]];const f0=(cnt-1)/2,tips=[];for(let j=-9;j<=9;j++){const t=(j-(f0%1?.5:0))*p;if(Math.abs(t)<W/2-p*.55)tips.push(t)}pts[1]=[-W/2,p*.55];for(const t of tips)pts.push([t-p*.5,p*.52],[t,0],[t+p*.12,p*.4]);pts.push([W/2,p*.55],[W/2,1.5]);
    q.plate(HSS,pts,.26,0,1.55,0,{bevel:.012,round:0});q.box(HOT,w,1.5,1.5,0,.75,-.9,{r:.015});for(const e of [-1,1])q.box(['stainless',{color:'#aeb6bc',rough:.4}],w,1.15,.001+1.5,0,.575,.0,{r:.015});q.box(['stainless',{color:'#aeb6bc',rough:.4}],w,1.5,.5,0,.75,.62,{r:.015});
    const lab=big(s.at(x,3.1,0));lab.print(words([[String(n),150,'#16212b'],['TEETH PER INCH',44,'#5b6770']],480,280),1.9,1.1,0,.6,.02);lab.box(['paper',{color:CREAM}],1.96,1.16,.04,0,.6,-.01,{r:.01});
    const g=big(s.at());(H.count=H.count||[]).push(g.group);tips.filter(t=>Math.abs(t)<w/2).forEach((t,j)=>{g.ball(['gloss',{color:cnt<3?'#d0211c':'#2c9a53'}],.085,x+t,1.62,.95)})});
    s.print(words([['3/16 INCH PLATE',58,'#f3f5f5']],620,100,{bg:'#16222a'}),3,.48,0,.22,2.2,[-PI/2+.6,0,0])}

  { // ---------- drills for a tap ----------
   const s=st('drillsSet',1.4,0,0),K=2.3;s.box(ASH,7.6,1,1.8,.5,.5,.2,{r:.06});[['drill316','3/16','.1875',.1875],['drillNo7','No. 7','.2010',.201],['drill732','7/32','.2188',.21875],['drill14','1/4','.2500',.25]].forEach(([n,a,b,d],i)=>{const x=-2.4+i*1.9,q=s.part(n,x,1,0),g=q.at(0,4.2,0,[PI,0,0]);g.group.scale.setScalar(K);twist(g,d/2,1.35,.6);q.print(words([[a,86],[b,72,'#5b6770']],360,210),1.45,.85,0,-.5,1.11)});
   const t=s.part('tapSample',-4.5,.5,.2),g=t.at(0,5.2,0,[PI,0,0]);s.box(ASH,1.4,.5,1.4,-4.5,.25,.2,{r:.06});g.group.scale.setScalar(K*.92);tapTool(g,4);card(s,[['TAP: 1/4-20',70,'#b5161c'],['OUTSIDE  .250',58],['20 THREADS PER INCH',44]],2.9,1.5,-3.6,6.1,-1,{rot:[0,0,0]});s.box(DARKP,.12,6.2,.12,-3.6,3.1,-1.1,{r:.03})}

  { // ---------- a countersunk hole, cut open ----------
   const s=st('sinkSet',1.5,0,0),K=7;const g=big(s.at(0,2.1,0));g.group.scale.setScalar(K);H.sinkG=big(g.part('sinkPlate')).group;const c=big(g.part('flatScrew'));H.screw=c.group;const h=.125/TAN41,pr=[[0,h],[.25,h,.004],[.125,0]];for(let y=0;y>-.36;y-=.05)pr.push([.125,y-.012],[.1,y-.03]);pr.push([.09,-.4],[0,-.4]);c.lathe(['stainless',{color:'#9aa2a8',rough:.42}],pr,0,0,0,{seg:56});c.box(INK,.4,.012,.04,0,h-.004,0,{r:.001});
   for(const x of [-2.1,2.1])s.box(DARKP,.5,1.42,2,x,.71,-1.05,{r:.05});NAME(s,'YOUR PART, CUT OPEN',3.2,0,.35,1.7,[-.5,0,0])}

  { // ---------- three finished plates ----------
   const s=st('inspectSet',1.1,0,0);H.done3=[];[['plate1','PART 1',['LENGTH','3.004'],['HOLE FROM B','.764'],-3.3],['plate2','PART 2',['LENGTH','2.986'],['HOLE FROM B','.749'],0],['plate3','PART 3',['LENGTH','3.006'],['HOLE FROM B','.746'],3.3]].forEach(([n,t,a,b,x])=>{const p=s.part(n,x,0,.7);const w=big(p.at(-1.25,.16,.55,[-.35,0,0]));w.group.scale.setScalar(.84);H.done3.push(w.group);p.box(ASH,2.7,.16,.7,0,.08,.45,{r:.04});p.box(ASH,2.5,1,.12,0,.62,.1,{r:.03,rot:[-.35,0,0]});
     p.print(Rig.print(840,470,(g,W,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,W,h);text(g,t,W/2,56,64,'#16212b',{a:'center',w:800});[a,b,['SCREW TURNS IN','YES']].forEach(([l,v],i)=>{text(g,l,30,165+i*120,54,'#5b6770');text(g,v,W-30,165+i*120,i<2?84:64,'#16212b',{a:'right',w:800})})}),2.9,1.62,0,2.65,-.5);p.box(['paper',{color:CREAM}],2.96,1.68,.05,0,2.65,-.54,{r:.02});p.box(BLACK,.08,2,.08,0,1,-.6,{r:.01})});
   s.print(words([['DRAWING:  LENGTH 3.000 ± .010    HOLE FROM B  .750 ± .010    1/4-20',46,'#f3f5f5']],1800,100,{bg:'#16222a'}),8.6,.48,0,4,-.8)}
 },{scale:1});

 // ---------- the part, made from its numbers ----------
 const shade=()=>Rig.current?.rig.shade(),mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m.isMaterial?m:Rig.skin(...m));o.position.set(x,y,z);o.castShadow=!o.material.transparent;o.receiveShadow=true;g.add(o);return o};
 const Q=400,skin=live(1640,600,(g,w,h,p)=>{if(!p||!p.blue)return;const X=x=>x*Q,Y=y=>h-y*Q;g.fillStyle='#1c49a8';g.fillRect(0,0,w,h);g.globalAlpha=.05;const R=Rig.rng(9);for(let i=0;i<34;i++){g.fillStyle=R()>.5?'#ffffff':'#0a1f52';const y=R()*h;g.beginPath();g.moveTo(-9,y);g.bezierCurveTo(w*.3,y+(R()-.5)*160,w*.7,y+(R()-.5)*160,w+9,y+(R()-.5)*60);g.lineTo(w+9,y+20+R()*60);g.lineTo(-9,y+20+R()*60);g.fill()}g.globalAlpha=1;g.strokeStyle='#eef3ff';g.lineWidth=3;
  for(const [a,x0,y0,x1,y1] of p.lines||[]){g.beginPath();g.moveTo(X(x0),Y(y0));g.lineTo(X(x1),Y(y1));g.stroke()}for(const [x,y,r] of p.rings||[]){g.lineWidth=2.5;g.beginPath();g.arc(X(x),Y(y),r*Q,0,7);g.stroke()}
  for(const [x,y,r] of p.marks||[]){g.fillStyle='#e9eef2';g.beginPath();g.arc(X(x),Y(y),r*Q*1.35,0,7);g.fill();g.fillStyle='#22282d';g.beginPath();g.arc(X(x),Y(y),r*Q,0,7);g.fill()}
  g.globalCompositeOperation='destination-out';for(const q of p.holes||[]){g.beginPath();g.arc(X(q.x),Y(q.y),q.r*Q+1,0,7);g.fill()}if(p.kerf){g.fillRect(X(p.kerf.x),0,.045*Q,p.kerf.d*Q)}g.fillRect(X(p.from||0),0,0,h);g.fillRect(X(p.len),0,w,h);g.beginPath();g.moveTo(-9,h);g.lineTo(0,h);g.lineTo(X(p.gap||0),0);g.lineTo(-9,0);g.fill();g.globalCompositeOperation='source-over'});skin.m.alphaTest=.5;
 /** Make the part in group g from the state p. */
 const make=(g,p,face)=>{for(const o of g.children.slice())g.remove(o);const {len,gap=0,kerf,holes=[]}=p,x0=p.from||0,top=kerf&&kerf.d>.002?[[kerf.x+.045,1.5],[kerf.x+.045,1.5-kerf.d],[kerf.x,1.5-kerf.d],[kerf.x,1.5]]:[];
  mesh(g,Rig.form.plate([[x0,0],[len,0],[len,1.5],...top,[x0+gap,1.5]],TK,{bevel:p.broke?.016:.004,holes:holes.map(q=>[q.x,q.y,q.sink?.125+q.sink*TAN41:q.thread?.125:q.r]),curve:14}),p.raw?HOT:PLATE);
  for(const q of holes){if(q.sink){const R=.125+q.sink*TAN41;mesh(g,Rig.form.lathe([[.125,TK/2-q.sink],[R,TK/2],[R,-TK/2],[.125,-TK/2],[.125,TK/2-q.sink]],{seg:56}),DS(CUT),q.x,q.y,0).rotation.x=PI/2}
   if(q.thread){const n=Math.round(TK*20*10);mesh(g,skinOf(n,40,(u,v)=>{const z=(u-.5)*TK,a=v*2*PI,t=z*20-v,w=Math.abs(t-Math.floor(t)-.5)*2;return[Math.cos(a)*(.1+.026*w),Math.sin(a)*(.1+.026*w),z]}),DS(CUT),q.x,q.y,0)}}
  if(face&&p.blue)mesh(g,new T.PlaneGeometry(4.1,1.5),skin.m,2.05,.75,TK/2+.0025)};
 const P={};H.P=P;H.work=(o,fresh)=>{if(fresh)for(const k in P)delete P[k];Object.assign(P,o);skin.set(P);make(H.wk,P,true);H.lenP=P.len;shade()};
 const F=(o)=>({x:o[0],y:o[1]});H.HOLES={a:{...F(JOB.tap),r:.1005},b:{...F(JOB.sink),r:.125}};
 const LINES=[['y',0,.75,4,.75],['a',.75,0,.75,1.5],['b',2.25,0,2.25,1.5],['e',3,0,3,1.5]];H.LINES=LINES;
 for(const g of H.done3)make(g,{len:3,broke:true,holes:[{...H.HOLES.a,thread:true},{...H.HOLES.b,sink:.1438}]});

 /** Put the part somewhere: onA, onB (surface plate), upB, upC, sawing, flat (bench vise), block, press. */
 H.put=(where,o={})=>{const w=H.wk;w.rotation.set(0,0,0);H.where=where;H.jaw.position.z=TK;
  if(where==='onA')w.position.set(SX-1.9,SY,.95);if(where==='onB'){w.rotation.z=PI/2;w.position.set(SX+.65,SY,.95)}
  if(where==='upB'){w.rotation.z=-PI/2;w.position.set(VX-.75,VJ+.4,VZ+TK/2)}if(where==='upC'){w.rotation.z=PI/2;w.position.set(VX+.75,VJ+.4-3,VZ+TK/2)}
  if(where==='sawing')w.position.set(VX+2.25-3,VJ-.95,VZ+TK/2);if(where==='flat'){H.jaw.position.z=1.5;w.rotation.x=-PI/2;w.position.set(VX-.75,VJ+.02,VZ+1.5)}
  if(where==='block'){w.rotation.x=-PI/2;w.position.set(4.6-1.6,1+TK/2,7.2+.75)}if(where==='press'){w.rotation.x=-PI/2;const h=o.hole==='a'?JOB.tap:JOB.sink;w.position.set(DX-h[0],DP-TK/2,DZ+h[1])}shade()};
 /** A place on the part, in the stage's own numbers. */
 H.on=(x,y,z=TK/2)=>{H.shop.updateWorldMatrix(true,true);return H.wk.localToWorld(V(x,y,z))};

 // ---------- what moves ----------
 const wedge=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:'#fff3b8',side:T.DoubleSide}));wedge.castShadow=false;H.light.add(wedge);
 /** End B under the square. gap: how much light shows at the far side, in inches. */
 H.square_=g=>{H.gapB=g;H.work({gap:g});const x=VX-.75,y=VJ+.4;H.square.position.set(x,y,VZ+TK/2);H.square.rotation.set(0,0,0);wedge.geometry.dispose();wedge.geometry=new T.BufferGeometry();wedge.geometry.setAttribute('position',new T.Float32BufferAttribute([x,y,VZ,x+1.5,y,VZ,x+1.5,y-g,VZ],3));wedge.visible=g>.0005;shade()};
 H.height=v=>{H.high=v;H.slide.position.y=v;shade()};
 /** The gauge stands with its scriber tip at x on the face of the part. */
 H.gaugeAt=x=>{H.gauge.position.set(x,SY,.95+TK/2+.004);shade()};
 H.fileAt=(x,y,z)=>{H.file.visible=true;H.file.rotation.set(0,PI/2,0);H.file.position.set(x,y,z);shade()};
 /** The saw: d is how deep it has cut, s is where in its stroke it is (-1 to 1). */
 H.sawAt=(x,d,s=0)=>{H.saw.visible=true;H.saw.position.set(VX+2.25-3+x+.0225,VJ-.95+1.5-d,VZ+TK/2+s*3);shade()};
 H.speed=v=>{H.rpm=v;H.face.set({v:Math.round(v)});shade()};
 /** The drill point: h inches above the top of the part. */
 H.drillAt=(h,turn)=>{H.quill.position.y=DP+h;H.feed.rotation.x=-(1.6-h)*1.1;if(turn!==undefined)H.spin0.rotation.y=-turn;shade()};
 /** The tap has made n turns: twenty turns go in one inch. */
 H.tapAt=n=>{const p=H.on(...JOB.tap);H.shop.worldToLocal(p);H.tap.position.set(p.x,p.y+.02-n/20,p.z);H.tap.rotation.y=-n*2*PI+.5;shade()};
 H.sink=d=>{H.depth=d;for(const o of H.sinkG.children.slice()){o.geometry.dispose();H.sinkG.remove(o)}const R=.125+d*TAN41,pr=[[R,0],[.36,0],[.36,-TK],[.125,-TK],[.125,-d]],a=mesh(H.sinkG,Rig.form.lathe([...pr,[R,0]],{fresh:true,from:PI/2,arc:PI,seg:72}),DS(PLATE));for(const e of [0,1]){const c=mesh(H.sinkG,Rig.form.section(pr,PI/2+e*PI).clone(),['stainless',{color:'#dfe3e6',rough:.3,side:T.DoubleSide}])}H.screw.position.y=-Math.min(d,TK);shade()};
 H.restAt=g=>{H.rest=g;H.restG.position.z=3+g;shade()};
 H.tongueAt=g=>{const o=H.tongue;o.children.forEach(()=>{});const a=65*PI/180,r=g-.54;o.position.set(GX+4.55,GY+Math.sin(a)*r,Math.cos(a)*r);shade()};
 H.grind=a=>{for(const w of H.wheels)w.rotation.x=a;shade()};
 H.boltHome=()=>H.bolt.position.set(...at(DX+2.75,DT+.43,DZ));
 H.spots=()=>({ear:V(...at(DX+2.75,DT+.43,DZ)),table:V(...at(DX-1.5,DT+.05,DZ+3.9)),column:V(...at(DX-.7,DT+6.5,-7.1))});
 H.crosses=()=>({cross:H.on(...JOB.sink),line:H.on(1.5,.75),edge:H.on(3,1.1)});
 H.attach=rig=>{rig.world.attach(H.bolt);rig.world.attach(H.prick)};
 H.scene=(name,o={})=>{S.only(name);H.at=name;H.work({len:4,gap:0,...(o.p||{})},true);H.put(o.put||'onA',o);
  for(const n of ['square','file','saw','hammer','prick','center','tap','offcut'])H[n].visible=(o.show||[]).includes(n);H.light.visible=(o.show||[]).includes('square');H.block.visible=!!o.block;H.extras.visible=!!o.extras;H.gauge.visible=o.gauge!==false;H.gaugeAt(o.gx??SX+3);H.height(o.high??1.5);H.key.visible=!!o.key;H.key.position.set(.48,3.9,.88);H.bolt.visible=name==='shop';H.boltHome();if(o.boltOff)H.bolt.position.set(...at(DX+6.4,DT-.2,3));H.boltL.visible=true;H.dvise.visible=true;H.tapChips.visible=false;H.speed(o.rpm||0);H.drillAt(o.drill??1.6,0);H.restAt(o.rest??.12);H.tongueAt(o.tongue??.2);H.grind(0);for(const g of H.count)g.visible=false;H.card.position.set(4.7,.1,.6);H.sink(o.sink||0);shade();return H};
 H.scene('shop');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 surfacePlate:['Surface plate','Flat stone. Measure on it, never hammer on it.'],anglePlate:['Angle plate','It holds the part upright.'],heightGauge:['Height gauge','It scribes a line at an exact height.'],shopDrawing:['Drawing','Clamp plate, H5-420.'],stockDrawing:['Drawing','Every size starts at A or B.'],
 benchVise:['Bench vise','It holds the part, so both your hands are free.'],drillPress:['Drill press','It turns the drill and feeds it straight down.'],drillTable:['Drill press table','It has slots for bolts.'],feedHandle:['Feed handle','It pushes the drill down.'],drillChuck:['Drill chuck','Its jaws hold the drill.'],drillKey:['Chuck key','It must be out before you start.'],drillVise:['Drill press vise','It holds the part under the drill.'],boltLeft:['Hold-down bolt','It ties the vise to the table.'],holdDown:['Hold-down bolt','It ties the vise to the table.'],
 benchGrinder:['Bench grinder','For sharpening tools.'],grindWheel:['Grinding wheel','Hard grains in a brittle bond.'],grindWheel2:['Grinding wheel','Hard grains in a brittle bond.'],wheelGuard:['Wheel guard','It catches the pieces if a wheel breaks.'],guardTongue:['Tongue guard','It closes the gap at the top.'],toolRest:['Tool rest','You lay the tool on it.'],toolRest2:['Tool rest','You lay the tool on it.'],
 trySquare:['Combination square','Its two faces stand at exactly 90 degrees.'],benchFile:['File','It cuts when you push it.'],hacksaw:['Hacksaw','The teeth point away from the handle.'],hammer:['Ball peen hammer','For punches.'],prickPunch:['Prick punch','A long, sharp point for a small, exact mark.'],centerPunch:['Center punch','A blunter point for a deeper mark.'],benchBlock:['Bench block','A solid steel block to punch on.'],handTap:['Tap and tap wrench','It cuts a thread inside a hole.'],oilCan:['Cutting oil','For the tap.'],taperTap:['Taper tap','It starts the thread.'],plugTap:['Plug tap','It goes on where the taper tap stops.'],bottomTap:['Bottoming tap','It cuts threads to the bottom of a hole.'],brokenTap:['Broken tap','It is harder than the plate around it.'],offcut:['Offcut','The piece you sawed off.'],clampPlate:['Clamp plate','Your part.'],
 rawFace:['Raw bar','3/16 inch steel plate, as it came.'],edgeA:['Near long edge','Straight and smooth.'],edgeTop:['Far long edge','Rust and dents.'],endSaw:['Left end','Sawn, a little crooked.'],endTorch:['Right end','Cut with a torch.'],
 fileBare:['File 1','Rough, double cut.'],fileRough:['File 2','Rough, double cut.'],fileSmooth:['File 3','Smooth, single cut.'],filePinned:['File 4','Rough, double cut.'],fileCard:['File card','Short wire bristles for cleaning a file.'],
 blade14:['14 teeth per inch',''],blade18:['18 teeth per inch',''],blade24:['24 teeth per inch',''],blade32:['32 teeth per inch',''],
 drill316:['3/16 drill','0.1875 inch.'],drillNo7:['No. 7 drill','0.2010 inch.'],drill732:['7/32 drill','0.2188 inch.'],drill14:['1/4 drill','0.2500 inch.'],tapSample:['Tap, 1/4-20','1/4 inch outside, 20 threads per inch.'],
 sinkPlate:['Your part, cut open','3/16 inch thick.'],flatScrew:['Flat-head screw','Its head is a cone.'],plate1:['Part 1','Read its card.'],plate2:['Part 2','Read its card.'],plate3:['Part 3','Read its card.']});
})();
