/* The engine instrument bay: a panel with working gauges, a Bourdon tube gauge cut open, a gauge line, a manifold pressure gauge, a resistance box, a thermocouple with a torch, a strobe at a propeller, a toothed wheel with its pickup, an engine monitor, a two-engine panel and a logbook. For the lesson "What the gauges tell you".
   Rig.Gear['engine-gauges']() gives back {group, scene(name,how), press(p), ohm(r), flash(v), hertz(v), ...}. Load rig/gear/kit.js first.

     panel  six gauges, a warning light and a barometer         tube   a pressure gauge cut open, with its hand pump
     line   an oil pressure line from engine to gauge           map    a manifold pressure gauge and its hose
     ohm    a resistance box in place of a temperature bulb     heat   a thermocouple, its two wires and a torch
     lead   three ways to install a lead                        pol    an indicator with three terminals
     stro   a turning propeller, a strobe and a tachometer      pick   a toothed wheel, a pickup, a test box
     mark   four gauges with marks on the glass                 swap   four cylinders and an engine monitor
     twin   the gauges of two turbine engines                   sign   a removed gauge and a logbook
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of this training engine. The real ones stand in the manual. */
const F={field:24.9,rpm:2300,tach:2450,full:15000,teeth:60,hz:13500,ohm:137};
Rig.Gau={F};
const alu=['aluminum',{color:'#c3c9cd',rough:.4}],cast=['aluminum',{color:'#98a2a8',rough:.55}],steel=['steel',{color:'#c3cbd1',rough:.24}],dark=['steel',{color:'#56606a',rough:.42}],black=['powder',{color:'#1b2126'}],bronze=['brass',{color:'#c08a4a',rough:.34}],board=['powder',{color:'#22333f'}],panel=['powder',{color:'#4a555d'}],frame=['aluminum',{color:'#aab3b9',rough:.4}],copper=['copper'],iron=['steel',{color:'#8b9298',rough:.4}],consta=['brass',{color:'#c9a184',rough:.35}],white=['paint',{color:'#eef0ec'}],amber=(a=.6)=>['glass',{color:'#e79a1e',clear:a,glow:'#6b3b00',side:T.DoubleSide}],yel=['plastic',{color:'#e8bf1c',rough:.4}],red=['plastic',{color:'#c8282b',rough:.4}];
const shade=()=>Rig.current?.rig.shade();
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.68),o.c||'#16212b',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const rad=d=>d*PI/180,GREEN='#2fa35a',YEL='#e2b521',RED='#e0342b';
/** A round gauge, drawn on a disc. The colored marks sit on the glass: slip turns the glass, in degrees. */
const dial=(g,W,H,q)=>{const c=W/2,min=q.min||0,A=v=>rad(-225+270*clamp((v-min)/(q.max-min),-.05,1.02)),sl=rad(q.slip||0),at=(f,r)=>[c+Math.cos(f)*c*r,c+Math.sin(f)*c*r],line=(f,a,b,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...at(f,a));g.lineTo(...at(f,b));g.stroke()};
 g.lineCap='butt';g.fillStyle='#2c353b';g.fillRect(0,0,W,H);g.fillStyle='#0a0f13';g.beginPath();g.arc(c,c,c*.91,0,7);g.fill();
 for(const [a,b,col] of q.zones||[]){g.strokeStyle=col;g.lineWidth=W*.042;g.beginPath();g.arc(c,c,c*.86,A(a)+sl,A(b)+sl);g.stroke()}
 const n=Math.round((q.max-min)/q.step)*(q.sub||2);for(let i=0;i<=n;i++){const v=min+i*q.step/(q.sub||2),f=A(v),big=i%(q.sub||2)===0;line(f,big?.68:.74,.81,big?W*.014:W*.008,'#fff');if(big)text(g,q.say?q.say(v):String(+v.toFixed(2)),...at(f,.53),W*(q.px||.08),'#fff',{a:'center'})}
 for(const v of q.red||[])line(A(v)+sl,.7,.91,W*.024,RED);
 if(q.glass){line(rad(90)+sl,.76,.905,W*.026,'#fff');line(rad(90),.915,1,W*.026,'#fff')}
 text(g,q.name,c,c*(q.low||1.22),W*.066,'#dbe7ee',{a:'center',w:800});text(g,q.unit,c,c*((q.low||1.22)+.17),W*.06,'#dbe7ee',{a:'center',w:600});
 if(q.flag){g.fillStyle=RED;g.fillRect(c-W*.1,c*.52,W*.2,W*.09);text(g,'OFF',c,c*.52+W*.048,W*.075,'#fff',{a:'center',w:800})}
 const f=A(q.v??min);g.strokeStyle='#ffd257';g.lineWidth=W*.026;g.lineCap='round';g.beginPath();g.moveTo(...at(f,-.16));g.lineTo(...at(f,.72));g.stroke();g.fillStyle='#59656d';g.beginPath();g.arc(c,c,c*.09,0,7);g.fill()};
const Q={
 map:{name:'MANIFOLD',unit:'in. Hg',min:10,max:35,step:5,zones:[[15,25,GREEN]],red:[29]},
 tach:{name:'RPM',unit:'x 100',max:35,step:5,sub:5,zones:[[19,25,GREEN]],red:[27]},
 oilp:{name:'OIL PRESS',unit:'psi',max:100,step:20,zones:[[25,60,YEL],[60,90,GREEN]],red:[25,95]},
 oilt:{name:'OIL TEMP',unit:'°F',max:300,step:50,zones:[[100,245,GREEN]],red:[245]},
 cht:{name:'CYL HEAD',unit:'°F',max:500,step:100,sub:4,zones:[[150,400,GREEN],[400,475,YEL]],red:[475]},
 flow:{name:'FUEL FLOW',unit:'gal/h',max:20,step:5,sub:5,zones:[[5,14,GREEN]],red:[18]},
 fuel:{name:'FUEL PRESS',unit:'psi',max:10,step:2,zones:[[2,9,GREEN]],red:[2,9]},
 baro:{name:'BAROMETER',unit:'in. Hg',min:22,max:32,step:2,sub:4},
 n1:{name:'N1',unit:'% rpm',max:110,step:20,zones:[[50,100,GREEN]],red:[104]},
 n2:{name:'N2',unit:'% rpm',max:120,step:20,zones:[[55,100,GREEN]],red:[105]},
 epr:{name:'EPR',unit:'ratio',min:1,max:2,step:.2,sub:4,zones:[[1.1,1.75,GREEN]],red:[1.85],say:v=>v.toFixed(1)},
 egt:{name:'EGT',unit:'°C',max:1000,step:200,sub:4,zones:[[300,700,GREEN],[700,800,YEL]],red:[820],px:.07},
 ff:{name:'FUEL FLOW',unit:'x 1,000 lb/h',max:6,step:1,zones:[[.5,5,GREEN]],red:[5.5]}};
/** An airfoil blade that stands along y. */
const blade=()=>skinOf(16,22,(u,v)=>{const r=.2+2.4*u,c=(.24+.36*Math.sin(Math.min(1,u*1.25+.12)*PI*.62))*(u>.9?Math.sqrt(Math.max(.03,1-((u-.9)/.1)**2)):1),a=v*2*PI,x=Math.cos(a)*c*.5,t=Math.sin(a)*(.13-.095*u)*(1-.35*Math.cos(a)),b=rad(62-46*u);return[x*Math.cos(b)-t*Math.sin(b),r,x*Math.sin(b)+t*Math.cos(b)]});

G['engine-gauges']=()=>{
 const S={},H={S,D:{},hz:0,psi:0,run:'',t:0},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;const station=stations(part,S);
  /** One gauge: a case, a bezel and a live face. H.D[name](change) draws it again. */
  const gauge=(s,n,x,y,z,r,q,o={})=>{const g=s.part(n,x,y,z);g.cyl(black,r*1.02,.34,0,0,-.17,{axis:'z',seg:56,bevel:.03});g.ring(dark,r*1.0,r*.055,0,0,.02,{axis:'z',seg:64});const l=live(512,512,dial,{glow:.42});g.add(new T.CircleGeometry(r*.985,64),l.m,0,0,.03);let st={...q};l.set(st);H.D[n]=c=>{st={...st,...c};l.set(st)};if(!o.bare)for(const a of [45,135,225,315])g.cyl(dark,.055,.05,Math.cos(rad(a))*r*1.2,Math.sin(rad(a))*r*1.2,.0,{axis:'z',seg:14});return g};
  const stand=(s,n,w,h,words,m=board)=>{const p=s.part(n);p.box(m,w,h,.12,0,h/2,-.62,{r:.03});for(const y of [.05,h-.05])p.box(frame,w+.2,.16,.24,0,y,-.6,{r:.03});for(const x of [-1,1]){p.box(frame,.16,h,.24,x*(w/2+.02),h/2,-.6,{r:.03});p.box(frame,.5,.12,2.2,x*w*.36,.06,-.5,{r:.04});p.box(frame,.16,1.5,.16,x*w*.36,.75,-1.05,{r:.03,rot:[.42,0,0]})}if(words)label(p,words,w*.86,.3,0,h-.28,-.55,{bg:'#22333f',c:'#dfe9ee',k:.62});return p};
  const nut=(s,x,y,z=0,ax='x',r=.19,m=bronze)=>s.cyl(m,r,.2,x,y,z,{axis:ax,seg:6,bevel:.02});
  const post=(s,x,y,z)=>{s.box(dark,.18,y-.1,.14,x,y/2-.05,z-.3,{r:.03});s.box(dark,1.2,.1,.9,x,.05,z-.25,{r:.03})};
  const beads=(s,n,r,c)=>{const o=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:c}),n);o.userData.keep=o.userData.ghost=true;o.raycast=()=>{};o.frustumCulled=false;o.castShadow=false;o.visible=false;s.group.add(o);return o};

  { /* ---------- the panel ---------- */
   const s=station('panelSet',.8,0,-.4),p=s.part('gauPanel');p.plate(panel,[[-3.75,.35,.25],[3.75,.35,.25],[3.75,5.75,.6],[-3.75,5.75,.6]],.14,0,0,-.3,{bevel:.03});for(const x of [-2.9,2.9]){p.box(frame,.3,1.2,.2,x,.6,-.48,{r:.03});p.box(frame,.6,.12,2,x,.06,-.5,{r:.04})}
   label(p,'TRAINING ENGINE H5-7     Designed by J. A. Orcutt',5.6,.24,0,.62,-.215,{bg:'#4a555d',c:'#eef3f5',k:.66});
   gauge(s,'gauMap',-2.4,4.2,-.12,.98,Q.map);gauge(s,'gauTach',0,4.2,-.12,.98,Q.tach);gauge(s,'gauOilP',2.4,4.2,-.12,.98,Q.oilp);gauge(s,'gauCht',-2.4,1.9,-.12,.98,Q.cht);gauge(s,'gauFlow',0,1.9,-.12,.98,Q.flow);gauge(s,'gauOilT',2.4,1.9,-.12,.98,Q.oilt);
   const l=s.part('gauLamp',0,5.44,-.2);l.box(black,1.7,.34,.12,0,0,0,{r:.03});const m=live(420,72,(g,w,h,q)=>{g.fillStyle=q.on?'#ff3b2e':'#3a0f0d';g.fillRect(0,0,w,h);text(g,'LOW OIL PRESS',w/2,h/2+2,42,q.on?'#fff':'#7a3a36',{a:'center',w:800})},{glow:.8});l.print(m.m,1.56,.25,0,0,.066);H.lamp=on=>m.set({on});
   const b=s.part('gauBaro',5.0,0,.3);post(b,0,2.3,-.1);b.group.userData.keep=true;b.cyl(['wood'],1.02,.2,0,2.5,-.2,{axis:'z',seg:56,bevel:.05});gauge(b,'gauBaroFace',0,2.5,.02,.84,Q.baro,{bare:1})}

  { /* ---------- a Bourdon tube gauge, cut open ---------- */
   const s=station('tubeSet',.9,0,-.4),c=s.part('gauBig',0,3.35,0);c.group.userData.keep=true;c.cyl(['powder',{color:'#e6e9e6'}],2.62,.12,0,0,-.42,{axis:'z',seg:72,bevel:.02});c.sleeve(black,2.74,.95,.12,0,0,0,{axis:'z',seg:72});c.ring(dark,2.7,.09,0,0,.5,{axis:'z',seg:72});
   const fm=Rig.print(1100,1100,(g,w)=>{const o=w/2,A=v=>rad(-225+270*v/120);g.fillStyle='#0a0f13';g.fillRect(0,0,w,w);for(let v=0;v<=120;v+=5){const f=A(v),b=v%20===0;g.strokeStyle='#fff';g.lineWidth=b?9:5;g.beginPath();g.moveTo(o+Math.cos(f)*o*.97,o+Math.sin(f)*o*.97);g.lineTo(o+Math.cos(f)*o*(b?.89:.92),o+Math.sin(f)*o*(b?.89:.92));g.stroke();if(b)text(g,String(v),o+Math.cos(f)*o*.81,o+Math.sin(f)*o*.81,62,'#fff',{a:'center'})}text(g,'psi',o,w*.945,58,'#dbe7ee',{a:'center'})});c.add(new T.RingGeometry(1.88,2.62,72),fm,0,0,.42);
   for(const x of [-1,1]){c.box(frame,.24,2.4,.3,x*2.3,-2.15,-.1,{r:.03,rot:[0,0,x*.2]});c.box(frame,1.0,.12,2,x*2.45,-3.29,-.1,{r:.04})}
   const k0=c.part('gauSocket');k0.box(bronze,.62,.75,.6,0,-1.62,0,{r:.05});k0.cyl(bronze,.24,.9,0,-2.35,0,{seg:24});k0.cyl(bronze,.34,.34,0,-2.85,0,{seg:6,bevel:.03});for(const x of [-.2,.2])k0.cyl(dark,.06,.06,x,-1.75,.3,{axis:'z',seg:6});k0.box(bronze,.34,.6,.2,0,-1.0,-.3,{r:.03});k0.cyl(bronze,.22,.2,0,-.95,-.3,{axis:'z',seg:24});
   H.tubeP=c.part('gauTube');H.tubeP.group.userData.keep=true;H.tubeMat=Rig.skin('brass',{color:'#d8a24e',rough:.3});H.tubeM=new T.Mesh(new T.BufferGeometry,H.tubeMat);H.tubeM.userData.keep=true;H.tubeM.scale.z=1.7;H.tubeM.castShadow=true;H.tubeP.group.add(H.tubeM);H.cap=H.tubeP.part('gauTip');H.cap.group.userData.keep=true;H.cap.box(bronze,.34,.3,.5,0,0,0,{r:.05});H.cap.cyl(dark,.07,.72,0,0,.05,{axis:'z',seg:16});
   const lk=c.part('gauLink');lk.group.userData.keep=true;H.link=lk.group;lk.box(steel,.13,1,.05,0,0,0,{r:.02});
   const se=c.part('gauSector',0,-.95,.2);se.group.userData.keep=true;H.sector=se.group;{const p=[[-.12,-.16],[.12,-.14],[.86,-.09,.05],[.86,.09,.05],[.17,.12]],R=.775,n=9;for(let i=0;i<=n*2;i++){const f=rad(58+64*i/(n*2)),r=R+(i%2?.035:-.02);p.push([Math.cos(f)*r,Math.sin(f)*r])}p.push([-.16,.06]);se.plate(['brass',{color:'#e2bb63',rough:.3}],p,.1,0,0,0,{bevel:.008,holes:[[0,0,.05],[.75,0,.05]]});se.cyl(dark,.055,.24,0,0,0,{axis:'z',seg:16})}
   const pi=c.part('gauPinion',0,0,.2);pi.group.userData.keep=true;H.pinion=pi.group;{const p=[];for(let i=0;i<20;i++){const f=i*PI/10,r=i%2?.125:.19;p.push([Math.cos(f)*r,Math.sin(f)*r])}pi.plate(['brass',{color:'#e2bb63',rough:.3}],p,.16,0,0,0,{bevel:.005});pi.cyl(steel,.05,.6,0,0,.1,{axis:'z',seg:16})}
   const nd=c.part('gauPointer',0,0,.5);nd.group.userData.keep=true;H.needle=nd.group;nd.plate(['paint',{color:'#f0641e'}],[[-.5,-.09,.03],[-.5,.09,.03],[0,.07],[2.05,.02],[2.05,-.02],[0,-.07]].reverse(),.04,0,0,0,{bevel:.008});nd.cyl(dark,.075,.09,0,0,.02,{axis:'z',seg:28});
   const h=s.part('gauPump',4.35,0,.5);h.box(cast,1.3,.24,1.2,0,.12,0,{r:.06});h.cyl(alu,.3,1.5,0,.95,0,{seg:32,bevel:.04});h.cyl(steel,.08,.7,0,1.95,0,{seg:16});h.box(red,1.6,.16,.2,-.3,2.3,0,{r:.06});h.cyl(bronze,.13,.24,-.4,.45,0,{axis:'x',seg:6});h.wire(['rubber',{color:'#20262b'}],[[-.5,.45,0],[-1.3,.35,.1],[-2.6,.14,-.2],[-4.0,.14,-.5],[-4.32,.2,-.5],[-4.35,.4,-.5]],.1,{seg:10})}

  { /* ---------- the line from the engine to the gauge ---------- */
   const s=station('lineSet',.7,0,-.55);stand(s,'gauBoard',10.4,6.0,'OIL PRESSURE LINE     BOARD H5-71     Designed by J. A. Orcutt');
   const e=s.part('gauEngine');e.plate(cast,[[-5.0,1.5,.12],[-3.45,1.5,.12],[-3.45,4.3,.3],[-5.0,4.3,.3]],1.0,0,0,-.1,{bevel:.05});e.box(amber(.8),.34,1.7,.03,-4.4,3.15,.42,{r:.01});e.box(amber(.8),.75,.22,.03,-3.85,3.0,.42,{r:.01});for(const [x,y] of [[-4.8,1.7],[-3.65,1.7],[-4.8,4.05],[-3.65,4.0]])e.cyl(dark,.09,.12,x,y,.44,{axis:'z',seg:6});label(e,'ENGINE',1.0,.26,-4.22,1.95,.42,{bg:'#98a2a8'});
   const w=s.part('gauWall');w.box(['stainless'],.1,4.7,1.5,.75,2.75,.1,{r:.01});label(s,'FIREWALL',1.2,.26,1.5,.75,-.5,{bg:'#22333f',c:'#dfe9ee'});label(s,'COCKPIT SIDE',1.6,.26,3.6,.75,-.5,{bg:'#22333f',c:'#dfe9ee'});
   const t=(pts,n)=>{const p=n?s.part(n):s;p.tube(copper,pts,.085,{bend:.3,seg:14});return p};
   t([[-2.05,3,.1],[-1.9,3,.1]]);const ok=t([[-1.9,3,.1],[.1,3,.1]],'gauPipe');ok.group.userData.keep=true;H.pipeOk=ok.group;const bad=s.part('gauPipeBroken');bad.group.userData.keep=true;H.pipeBad=bad.group;bad.tube(copper,[[-1.9,3,.1],[-1.2,3,.1],[-1.0,2.93,.14]],.085,{bend:.3,seg:14});bad.tube(copper,[[-.8,3.06,.05],[-.6,3,.1],[.1,3,.1]],.085,{bend:.3,seg:14});
   t([[1.4,3,.1],[2.15,3,.1]]);t([[3.35,3,.1],[3.9,3,.1],[3.9,3.75,.0]]);
   // three empty joints
   for(const x of [-2.7,.75,2.75]){s.sleeve(['glass',{clear:.3}],.2,1.12,.03,x,3,.1,{axis:'x',seg:28});for(const q of [-.62,.62])nut(s,x+q,3,.1)}s.cyl(bronze,.16,.24,-3.42,3,.1,{axis:'x',seg:6});
   gauge(s,'gauLineG',3.9,4.55,-.2,.86,Q.oilp,{bare:1});
   const tr=s.part('gauTray');tr.box(dark,2.6,.08,.9,-.95,.62,.15,{r:.02});for(const x of [-2.22,.32])tr.box(dark,.06,.36,.9,x,.76,.15,{r:.02});tr.box(['glass',{clear:.15}],2.6,.36,.04,-.95,.76,.58,{r:.01});const o=tr.part('gauSpill',-.95,.66,.13);o.group.userData.keep=true;H.spill=o.group;o.box(['gloss',{color:'#b06a12'}],2.45,.3,.82,0,.15,0,{r:.01});
   const f=s.part('gauFit',.4,.3,1.7);f.group.userData.keep=true;H.fit=f.group;f.cyl(bronze,.17,.34,0,0,0,{axis:'x',seg:6,bevel:.02});f.cyl(['brass',{color:'#e0b860',rough:.3}],.12,.86,0,0,0,{axis:'x',seg:24});for(let i=0;i<5;i++)for(const q of [-1,1])f.ring(bronze,.12,.014,q*(.22+i*.045),0,0,{axis:'x',thin:4,seg:20});for(const q of [-1,1]){f.cyl(['paint',{color:'#0b0f12'}],.028,.012,q*.434,0,0,{axis:'x',seg:12})}
   H.gush=beads(s,60,.075,'#d98a12')}

  { /* ---------- manifold pressure ---------- */
   const s=station('mapSet',.7,0,-.55);stand(s,'gauBoard2',10.4,6.4,'MANIFOLD PRESSURE     BOARD H5-72     Designed by J. A. Orcutt');
   const m=s.part('gauIntake');m.sleeve(['glass',{clear:.28}],.62,3.0,.05,-3.3,1.6,.1,{axis:'x',seg:48});for(const x of [-4.8,-1.8])m.sleeve(cast,.8,.22,.24,x,1.6,.1,{axis:'x',seg:48});const th=m.part('gauThrottle',-4.0,1.6,.1);th.cyl(bronze,.55,.05,0,0,0,{rot:[0,0,PI/2+.25],seg:40});th.cyl(steel,.05,1.4,0,0,0,{axis:'z',seg:14});
   label(s,'INTAKE PIPE',1.4,.24,-3.3,.72,-.5,{bg:'#22333f',c:'#dfe9ee'});label(s,'THROTTLE',1.1,.24,-4.35,2.62,-.5,{bg:'#22333f',c:'#dfe9ee'});
   const b=s.part('gauFitA',-2.6,2.35,.1);b.cyl(cast,.26,.3,0,-.05,0,{seg:28});b.cyl(bronze,.21,.26,0,.22,0,{seg:6,bevel:.02});b.cyl(bronze,.17,.2,0,.44,0,{seg:6,bevel:.02});
   const rub=['rubber',{color:'#262c31'}];s.tube(rub,[[-2.6,2.85,.1],[-2.6,4.5,.1],[-.95,4.5,.1]],.14,{bend:.55,seg:18});s.tube(rub,[[-.95,4.5,.1],[1.1,4.5,.1],[1.1,2.5,.1],[1.7,2.5,.1]],.14,{bend:.55,seg:18});
   for(const x of [-1.75])hoseClamp(s,x);
   function hoseClamp(q,x){q.sleeve(['rubber',{color:'#3c454c'}],.2,.26,.06,x,4.5,.1,{axis:'x',seg:28});q.sleeve(alu,.225,.16,.03,x,4.5,.1,{axis:'x',seg:28});q.box(alu,.16,.42,.05,x,4.84,.1,{r:.01});q.cyl(dark,.07,.08,x,4.92,.15,{axis:'z',seg:6})}
   const sp=s.part('gauSplit');hoseClamp(sp,-.55);sp.plate(['paint',{color:'#050607'}],[[-.36,-.0],[-.2,.045],[.02,.05],[.2,.0],[.02,-.05],[-.2,-.045]],.02,-.08,4.5,.243,{bevel:.002});for(let i=0;i<9;i++)sp.box(['cloth',{color:'#b9a87c'}],.012,.07+.02*(i%3),.012,-.36+i*.066,4.5+(i%2?.035:-.03),.25,{r:.003,rot:[0,0,(i%3-1)*.35]});
   const n=s.part('gauFitB',1.95,2.5,.1);n.cyl(bronze,.2,.24,-.16,0,0,{axis:'x',seg:6,bevel:.02});n.cyl(bronze,.17,.3,.1,0,0,{axis:'x',seg:24});
   const c=s.part('gauCase');c.box(black,2.7,.12,1.1,3.55,1.05,.05,{r:.03});c.box(black,2.7,.12,1.1,3.55,3.55,.05,{r:.03});for(const x of [2.2,4.9])c.box(black,.12,2.6,1.1,x,2.3,.05,{r:.03});c.box(['powder',{color:'#dfe4e4'}],2.7,2.5,.06,3.55,2.3,-.45,{r:.01});label(c,'GAUGE CASE, CUT OPEN',2.1,.22,3.55,1.3,-.41,{bg:'#dfe4e4'});
   const a=s.part('gauCapsule',3.55,1.62,.1);a.group.userData.keep=true;H.caps=a.group;{const p=[[0,1.1],[.2,1.1]];for(let i=0;i<4;i++){const y=1.05-i*.26;p.push([.3,y],[.4,y+.03],[.5,y-.03],[.62,y,.02],[.64,y-.1,.03],[.62,y-.2,.02],[.5,y-.17],[.4,y-.23],[.3,y-.2])}p.push([.2,0],[0,0]);a.lathe(['copper',{color:'#c9925e',rough:.3}],p,0,0,0,{seg:48})}
   const r=s.part('gauRod',3.55,2.72,.1);r.group.userData.keep=true;H.rod=r.group;r.cyl(steel,.04,1.1,0,.4,0,{seg:12});r.cyl(bronze,.12,.08,0,-.06,0,{seg:20});
   gauge(s,'gauMapG',3.55,4.72,-.1,.88,Q.map,{bare:1});H.air=beads(s,24,.05,'#bfe6ff')}

  { /* ---------- the resistance box ---------- */
   const s=station('ohmSet',.6,0,.2);
   const b=s.part('gauBox',-.7,0,0);b.box(['powder',{color:'#2f5f80'}],2.7,2.5,1.2,0,1.3,-.2,{r:.1});for(const x of [-1,1])b.cyl('rubber',.14,.1,x*1.05,.05,.2,{seg:20});label(b,['RESISTANCE BOX','OHMS'],1.9,.5,0,2.26,.405,{bg:'#2f5f80',c:'#fff',k:.66});
   const l=live(420,150,(g,w,h,q)=>{g.fillStyle='#07100c';g.fillRect(0,0,w,h);text(g,String(Math.round(q.v||0)),w/2,h/2+6,128,'#8ff0b0',{a:'center',w:800})},{glow:.7});b.print(l.m,1.3,.46,0,1.72,.406);H.ohms=v=>l.set({v});
   const n=b.part('gauKnob',0,.82,.42);n.group.userData.keep=true;H.knob=n.group;n.cyl(black,.44,.12,0,0,.04,{axis:'z',seg:48,bevel:.03});n.cyl(black,.33,.34,0,0,.2,{axis:'z',seg:12,bevel:.04});n.box(white,.05,.3,.02,0,.17,.375,{r:.005});for(let i=0;i<9;i++){const f=rad(-225+i*33.75);b.box(white,.12,.03,.01,Math.cos(f)*.57,.82-Math.sin(f)*.57,.402,{r:.002,rot:[0,0,-f]})}
   for(const [x,m] of [[-1.05,red],[1.05,black]]){b.cyl(m,.1,.3,x,.5,.5,{axis:'z',seg:20})}
   const g=s.part('gauOhmStand',2.75,0,-.1);post(g,0,2.2,0);gauge(s,'gauOhmG',2.75,2.35,0,1.12,Q.oilt,{bare:1});s.wire(red,[[-1.75,.5,.65],[-1.7,.12,1.4],[.6,.08,1.6],[2.2,.1,1.1],[2.5,1.0,-.4],[2.5,1.4,-.42]],.05,{seg:8});s.wire(['plastic',{color:'#1b1d20'}],[[.35,.5,.65],[.6,.12,1.1],[1.8,.08,1.2],[2.8,.1,.7],[2.95,1.0,-.4],[2.95,1.4,-.42]],.05,{seg:8});
   const c=s.part('gauChart',-.1,0,-2.1);c.box(frame,5.0,2.5,.1,0,4.45,0,{r:.04});for(const x of [-2.0,2.0])c.box(frame,.14,3.3,.14,x,1.65,-.1,{r:.03});c.print(Rig.print(1200,590,(q,w,h)=>{q.fillStyle='#fbfaf4';q.fillRect(0,0,w,h);text(q,'TEMPERATURE BULB OF TRAINING ENGINE H5-7',w/2,52,40,'#16212b',{a:'center',w:800});const T0=['32 °F','100 °F','150 °F','200 °F','250 °F'],R=['100','115','126','137','148'];text(q,'Bulb',30,220,46,'#33444f');text(q,'Ohms',30,400,46,'#33444f');T0.forEach((t,i)=>{const x=270+i*200;text(q,t,x,220,50,'#16212b',{a:'center',w:800});text(q,R[i],x,400,62,'#8c2f2a',{a:'center',w:800})});q.strokeStyle='#9aa5ab';q.lineWidth=3;for(const y of [110,310,490]){q.beginPath();q.moveTo(20,y);q.lineTo(w-20,y);q.stroke()}text(q,'Practice values.   Designed by J. A. Orcutt',w/2,540,32,'#33444f',{a:'center',w:600})}),4.8,2.36,0,4.45,.06);
   const u=s.part('gauBulb',4.75,.32,1.0,[0,.5,0]);u.cyl(steel,.11,1.0,-.55,0,0,{axis:'x',seg:24});u.cyl(bronze,.3,.2,.05,0,0,{axis:'x',seg:6,bevel:.03});u.cyl(steel,.19,.3,-.14,0,0,{axis:'x',seg:24});for(let i=0;i<5;i++)u.ring(dark,.19,.014,-.04-i*.05,0,0,{axis:'x',thin:4,seg:24});u.cyl(alu,.2,.4,.33,0,0,{axis:'x',seg:28});for(const z of [-.07,.07])u.cyl(bronze,.025,.12,.56,0,z,{axis:'x',seg:8});label(s,'OLD BULB',.95,.24,4.6,.02,1.75,{rot:[-PI/2,0,0]})}

  { /* ---------- the thermocouple and the torch ---------- */
   const s=station('heatSet',.7,0,-.55);stand(s,'gauBoard3',9.6,6.0,'THERMOCOUPLE     BOARD H5-73     Designed by J. A. Orcutt');
   const w=s.part('gauCouple');w.tube(iron,[[-3.0,2.6,.2],[-2.4,2.95,.2],[2.55,2.95,.2]],.055,{bend:.3,seg:12});w.tube(consta,[[-3.0,2.6,.2],[-2.4,2.25,.2],[2.55,2.25,.2]],.055,{bend:.3,seg:12});for(const x of [-1.7,1.6])for(const y of [2.95,2.25]){w.cyl(white,.13,.3,x,y,.2,{axis:'x',seg:20});w.cyl(white,.06,.7,x,y,-.2,{axis:'z',seg:12})}
   const j=s.part('gauJunction',-3.0,2.6,.2);j.ball(['steel',{color:'#6d6a68',rough:.5}],.13,0,0,0,{seg:20});const gl=j.part('gauGlow');gl.group.userData.keep=true;H.glow=gl.group;gl.ball(['glass',{color:'#ff6a1e',clear:.7,glow:'#ff5a10'}],.17,0,0,0,{seg:20});
   label(s,'IRON',.75,.26,-.05,3.3,-.5,{bg:'#22333f',c:'#dfe9ee'});label(s,'CONSTANTAN',1.6,.26,-.05,1.5,-.5,{bg:'#22333f',c:'#dfe9ee'});
   const t=s.part('gauBlock',2.75,2.6,.1);t.box(black,.5,1.15,.34,0,0,0,{r:.04});for(const y of [-.35,.35]){t.cyl(bronze,.13,.12,0,y,.2,{axis:'z',seg:6});t.cyl(steel,.06,.26,0,y,.24,{axis:'z',seg:16})}
   gauge(s,'gauHeatG',3.75,4.2,-.1,.94,Q.cht,{bare:1});s.wire(copper,[[2.95,2.95,.0],[3.4,3.0,-.2],[3.5,3.4,-.3]],.04,{seg:6});s.wire(copper,[[2.95,2.25,.0],[3.7,2.4,-.2],[3.9,3.4,-.3]],.04,{seg:6});
   const f=s.part('gauTorch',.3,1.35,1.6);f.group.userData.keep=true;H.torch=f.group;const can=['gloss',{color:'#2a63ad'}];f.cyl(can,.23,.72,0,-1.02,0,{seg:36,bevel:.08});f.cyl(bronze,.09,.14,0,-.6,0,{seg:20});f.cyl(black,.13,.1,.0,-.5,0,{seg:24});f.cyl(bronze,.05,.22,0,-.36,0,{seg:16});f.lathe(['glass',{color:'#3f8dff',clear:.6,glow:'#2f7dff'}],[[0,.02],[.045,-.1,.03],[.06,-.2,.03],[.03,-.26]],0,0,0,{seg:20});f.lathe(['glass',{color:'#cfe6ff',clear:.85,glow:'#bfe0ff'}],[[0,-.12],[.025,-.2,.02],[.015,-.26]],0,0,0,{seg:16})}

  { /* ---------- three leads ---------- */
   const s=station('leadSet',.7,0,-.55);stand(s,'gauBoard4',9.8,6.4,'THREE INSTALLATIONS     BOARD H5-74     Designed by J. A. Orcutt');
   [['A',4.85],['B',3.05],['C',1.25]].forEach(([n,y])=>{const p=s.part('gauLead'+n,0,y,0);p.box(['powder',{color:'#31444f'}],9.2,1.6,.05,0,0,-.52,{r:.02});p.cyl(white,.3,.04,-4.15,.42,-.46,{axis:'z',seg:36});p.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#eef0ec';g.fillRect(0,0,w,h);text(g,n,w/2,h/2+6,122,'#16212b',{a:'center',w:800})}),.4,.4,-4.15,.42,-.435);
    // the probe, with its bayonet cap and spring
    p.cyl(steel,.075,.75,-3.75,-.25,0,{axis:'x',seg:20});p.helix(steel,.12,.07,6,.02,-3.42,-.25,0,{seg:6,axis:'-x'});p.cyl(dark,.17,.24,-3.12,-.25,0,{axis:'x',seg:12,bevel:.03});
    p.box(yel,.7,.5,.24,3.55,-.05,-.1,{r:.05});p.box(yel,.12,.56,.3,3.2,-.05,-.1,{r:.02});for(const q of [-.12,.12])p.box(steel,.3,.07,.05,4.03,-.05+q,-.1,{r:.01});
    const two=(pts,a=yel,b=red)=>{p.wire(a,pts.map(q=>[q[0],q[1]+.055,q[2]]),.05,{seg:8});p.wire(b,pts.map(q=>[q[0],q[1]-.055,q[2]]),.05,{seg:8})};
    if(n==='A'){two([[-3,-.25,0],[-2.2,-.2,.0],[-1.0,-.12,0]]);two([[-.6,-.1,0],[1,-.08,0],[3.2,-.05,-.05]],red,['plastic',{color:'#1b1d20'}]);for(const q of [-.055,.055])p.cyl(['plastic',{color:'#2f62b5'}],.085,.46,-.8,-.11+q*1.7,.0,{axis:'x',seg:18,bevel:.03});for(const q of [-.055,.055])p.cyl(['plastic',{color:'#2f62b5'}],.085,.46,2.6,-.06+q*1.7,-.02,{axis:'x',seg:18,bevel:.03});}
    if(n==='B'){two([[-3,-.25,0],[-1.6,-.3,0],[-.75,-.45,.05],[-.1,-.52,.05]]);two([[-.1,-.52,.02],[.9,-.42,.0],[2.0,-.15,0],[3.2,-.05,-.05]]);for(let i=0;i<5;i++){p.ring(i%2?red:yel,.44+(i%3)*.035,.048,-.1,-.03,-.1+i*.05,{axis:'z',thin:8,seg:48})}for(const f of [35,155,275])p.box(white,.09,.3,.34,-.1+Math.cos(rad(f))*.47,-.03+Math.sin(rad(f))*.47,.0,{r:.02,rot:[0,0,rad(f-90)]})}
    if(n==='C'){two([[-3,-.25,0],[-1.6,-.2,0],[-.2,-.14,0]]);two([[.35,-.12,0],[1.6,-.08,0],[3.2,-.05,-.05]]);p.cyl(black,.13,.72,.08,-.13,0,{axis:'x',seg:20,bevel:.05});for(let i=0;i<5;i++)p.ring(['rubber',{color:'#3a4248'}],.13,.012,-.2+i*.14,-.13,0,{axis:'x',thin:4,seg:20});const q=p.at(.2,-.62,.0);q.wire(yel,[[-1,.05,0],[-.3,.1,0],[.5,.02,0],[1.1,.07,0]],.05,{seg:8});q.wire(red,[[-1,-.05,0],[-.3,-.02,0],[.5,-.09,0],[1.1,-.03,0]],.05,{seg:8})}})}

  { /* ---------- plus and minus ---------- */
   const s=station('polSet',.9,0,-.2),b=s.part('gauMeter',1.3,0,0);b.box(['powder',{color:'#39464e'}],4.6,4.5,1.4,0,2.35,-.5,{r:.14});b.box(black,4.2,1.7,.06,0,3.55,.2,{r:.05});for(const x of [-1.9,1.9])b.cyl('rubber',.16,.12,x,.06,.0,{seg:20});
   const l=live(800,300,(g,w,h,q)=>{g.fillStyle='#06100d';g.fillRect(0,0,w,h);text(g,'TEMPERATURE INDICATOR',w/2,42,38,'#8fb6a2',{a:'center',w:700});text(g,q.t||'- - -',w/2,180,150,q.bad?'#ff8a70':'#8ff0b0',{a:'center',w:800})},{glow:.7});b.print(l.m,3.95,1.48,0,3.55,.235);H.say=q=>l.set(q);
   for(const [x,t] of [[-1.4,'−'],[0,'GND'],[1.4,'+']]){b.cyl(black,.34,.12,x,1.35,.24,{axis:'z',seg:36,bevel:.03});b.cyl(bronze,.13,.5,x,1.35,.42,{axis:'z',seg:24});b.cyl(bronze,.2,.1,x,1.35,.36,{axis:'z',seg:6});label(b,t,t.length>1?.8:.5,.46,x,2.1,.205,{bg:'#39464e',c:'#fff',k:t.length>1?.62:1.05})}label(b,'Designed by J. A. Orcutt',2.2,.2,0,.5,.205,{bg:'#39464e',c:'#dfe9ee'});
   const h=s.part('gauHot',-3.0,0,.2);h.box(['powder',{color:'#d9dde0'}],1.7,1.3,1.4,0,.65,0,{r:.1});h.box(steel,1.1,.1,.9,0,1.34,0,{r:.03});label(h,['BLOCK','HEATER'],1.1,.5,0,.7,.705,{bg:'#d9dde0'});h.cyl(steel,.08,1.1,.15,1.75,0,{seg:18});h.cyl(dark,.15,.24,.15,2.3,0,{seg:14,bevel:.03});
   s.wire(['cloth',{color:'#8a6a45'}],[[-2.85,2.4,.2],[-2.7,2.9,.4],[-2.1,2.4,.9],[-1.95,1.3,1.2],[-1.9,.6,1.35]],.09,{seg:10});
   const wire=(n,m,pts)=>{const p=s.part(n);p.group.userData.keep=true;p.wire(m,pts,.055,{seg:8});return p.group},lug=(p,m)=>{p.sleeve(bronze,.21,.05,.08,0,0,0,{axis:'z',seg:28});p.cyl(m,.09,.34,0,-.34,0,{seg:18,bevel:.02});p.cyl(m,.055,.3,0,-.6,0,{seg:10})};
   H.yLoose=wire('gauYLoose',yel,[[-1.9,.62,1.35],[-1.75,.25,1.55],[-1.2,.08,1.9],[-.7,.08,2.0]]);H.yRight=wire('gauYRight',yel,[[-1.9,.62,1.35],[-1.4,.2,1.4],[1.2,.15,1.3],[2.5,.3,1.0],[2.7,.75,.6]]);H.yWrong=wire('gauYWrong',yel,[[-1.9,.62,1.35],[-1.2,.35,1.2],[-.3,.4,.9],[-.1,.75,.6]]);H.rRight=wire('gauRRight',red,[[-1.9,.58,1.35],[-1.2,.35,1.2],[-.3,.4,.9],[-.1,.75,.6]]);H.rWrong=wire('gauRWrong',red,[[-1.9,.58,1.35],[-1.4,.2,1.4],[1.2,.15,1.3],[2.5,.3,1.0],[2.7,.75,.6]]);H.rLoose=wire('gauRLoose',red,[[-1.9,.58,1.35],[-1.6,.35,1.6],[-1.2,.3,1.75]]);
   const y=s.part('gauYLug',-.1,1.35,.55);y.group.userData.keep=true;H.yLug=y.group;lug(y,yel);const r=s.part('gauRLug',-.9,.98,1.8);r.group.userData.keep=true;H.rLug=r.group;lug(r,red)}

  { /* ---------- the propeller and the strobe ---------- */
   const s=station('stroSet',.9,0,-.6),c=s.part('gauCowl',1.2,3.45,-1.4),sk=['gloss',{color:'#e9ecec'}];const nose=c.at(0,0,0);nose.group.scale.set(1.3,1,1);nose.lathe(sk,[[0,1.05],[.5,1.05,.1],[1.15,.75,.5],[1.45,0,.6],[1.5,-1.6],[0,-1.6]],0,0,0,{seg:64,axis:'z'});for(const x of [-.98,.98]){c.cyl(['paint',{color:'#0b0f12'}],.36,.4,x,.18,.86,{axis:'z',seg:36});c.ring(['gloss',{color:'#c2352c'}],.38,.05,x,.18,1.04,{axis:'z',seg:40})}c.box(['paint',{color:'#0b0f12'}],1.1,.3,.4,0,-.85,.62,{r:.1});for(const x of [-1.2,1.2])c.box(dark,.24,2.0,.3,x,-2.4,-.8,{r:.04});c.box(dark,3.4,.14,1.8,0,-3.36,-.6,{r:.04});
   const p=s.part('gauProp',1.2,3.45,.05);p.group.userData.keep=true;H.prop=p.group;const bm=['paint',{color:'#3b444b',side:T.DoubleSide}];for(const q of [0,PI]){const b=p.at(0,0,0,[0,0,q]);b.add(blade(),bm);b.box(['paint',{color:'#e9ecec'}],.34,.28,.01,0,2.12,.09,{r:.002,rot:[0,-.45,0]});if(!q)b.box(['paint',{color:'#ff5a00'}],.38,.3,.012,0,1.7,.115,{r:.002,rot:[0,-.55,0]})}p.lathe(['gloss',{color:'#c2352c'}],[[0,.55],[.2,.45,.15],[.38,.1,.2],[.42,-.25],[0,-.25]],0,0,.1,{seg:48,axis:'z'});
   const d=s.part('gauDisc',1.2,3.45,0);d.group.userData.keep=true;H.disc=d.group;d.add(new T.RingGeometry(.4,2.6,72),['glass',{color:'#dfe8ee',clear:.12,side:T.DoubleSide}]);
   const g=s.part('gauTachStand',5.35,0,.6);post(g,0,2.1,0);gauge(s,'gauStroG',5.35,2.2,.6,1.02,Q.tach,{bare:1});
   const t=s.part('gauStrobe',3.55,0,2.2,[0,.45,0]);t.box(dark,.7,.08,.7,0,.04,0,{r:.03});t.cyl(dark,.06,.6,0,.35,0,{seg:12});const h=t.at(0,.95,0,[.5,0,0]);h.box(['powder',{color:'#e0a81c'}],.8,.62,.8,0,0,.1,{r:.1});h.cyl(black,.42,.34,0,0,-.42,{axis:'z',seg:40,r2:.34});h.cyl(['glass',{color:'#fff8dc',clear:.9,glow:'#fff3c0'}],.33,.03,0,0,-.6,{axis:'z',seg:36});h.box(black,.18,.6,.24,0,-.5,.25,{r:.05})}

  { /* ---------- the toothed wheel ---------- */
   const s=station('pickSet',.6,0,-.4),w=s.part('gauWheel',-1.35,2.6,0);w.group.userData.keep=true;H.wheel=w.group;{const p=[];for(let i=0;i<60;i++)for(const [q,r] of [[-.32,1.32],[-.2,1.45],[.2,1.45],[.32,1.32]]){const f=(i+q)/60*2*PI;p.push([Math.cos(f)*r,Math.sin(f)*r])}w.plate(steel,p,.26,0,0,0,{bevel:.01,holes:[...Array.from({length:6},(_,i)=>[Math.cos(i*PI/3)*.82,Math.sin(i*PI/3)*.82,.24])]});w.cyl(dark,.3,.5,0,0,0,{axis:'z',seg:36});w.cyl(steel,.16,1.4,0,0,-.3,{axis:'z',seg:28});w.box(['paint',{color:'#ffd21f'}],.28,.08,.02,1.15,0,.14,{r:.005})}
   const f=s.part('gauWheelStand',-1.35,0,-.7);f.box(cast,.5,2.7,.35,0,1.35,0,{r:.08});f.box(cast,2.2,.16,1.4,0,.08,.3,{r:.05});f.cyl(cast,.42,.4,0,2.6,.0,{axis:'z',seg:36});label(s,'60 TEETH',1.1,.28,-1.35,.42,.32,{});
   const p=s.part('gauProbe',.2,2.6,0);const cut={from:PI/2,arc:PI*1.0};p.lathe(alu,[[.3,1.4],[.3,.0],[.24,.0],[.24,1.4],[.3,1.4]].reverse(),.02,0,0,{rot:[0,0,-PI/2],from:PI/2+PI/2,arc:PI,seg:40});p.cyl(['steel',{color:'#4d565e'}],.09,.5,.02,0,0,{axis:'x',seg:24});p.cyl(['paint',{color:'#c2352c'}],.15,.34,.42,0,0,{axis:'x',seg:28});p.cyl(['paint',{color:'#2f62b5'}],.15,.34,.76,0,0,{axis:'x',seg:28});p.helix(copper,.14,.045,9,.022,-.12,0,0,{seg:6,axis:'x'});p.sleeve(alu,.42,.12,.14,1.0,0,0,{axis:'x',seg:36});p.cyl(alu,.26,.3,1.5,0,0,{axis:'x',seg:32});p.box(cast,.2,2.5,.4,1.0,-1.5,-.35,{r:.04});p.wire(['cloth',{color:'#6d747a'}],[[1.65,0,0],[1.95,-.1,.1],[1.9,-1.2,.5],[1.6,-2.2,.9],[1.3,-2.4,1.2]],.07,{seg:8});p.cyl(alu,.14,.3,1.2,-2.42,1.35,{axis:'z',seg:24});
   const b=s.part('gauTester',3.0,0,.5);b.box(['powder',{color:'#e0a81c'}],1.9,2.0,1.1,0,1.05,-.2,{r:.12});const l=live(420,190,(g,W,h,q)=>{g.fillStyle='#07100c';g.fillRect(0,0,W,h);text(g,Math.round(q.v||0).toLocaleString('en-US'),W/2,84,96,'#8ff0b0',{a:'center',w:800});text(g,'pulses a second',W/2,160,40,'#8fb6a2',{a:'center',w:700})},{glow:.7});b.print(l.m,1.55,.7,0,1.5,.36);H.pulses=v=>l.set({v});label(b,'TACH TEST BOX',1.5,.24,0,.95,.36,{bg:'#e0a81c'});const kn=b.part('gauDialK',-.45,.5,.36);kn.cyl(black,.22,.2,0,0,.08,{axis:'z',seg:28,bevel:.03});b.cyl(alu,.13,.2,.5,.5,.44,{axis:'z',seg:24});
   const g=s.part('gauN2Stand',4.85,0,-.5);post(g,0,3.6,0);gauge(s,'gauN2',4.85,3.75,-.45,1.02,Q.n2,{bare:1});H.jump=s.part('gauJump');H.jump.group.userData.keep=true;H.jump.wire(['cloth',{color:'#6d747a'}],[[3.5,.5,1.05],[3.9,.45,1.5],[4.9,.5,1.0],[5.2,1.6,-.4],[5.1,2.8,-.9],[4.9,3.4,-.85]],.07,{seg:8})}

  { /* ---------- marks on the glass ---------- */
   const s=station('markSet',.9,0,-.4),p=s.part('gauPanel2');p.plate(panel,[[-2.75,.3,.25],[2.75,.3,.25],[2.75,6.0,.4],[-2.75,6.0,.4]],.14,0,0,-.3,{bevel:.03});for(const x of [-2.1,2.1]){p.box(frame,.3,1.2,.2,x,.6,-.48,{r:.03});p.box(frame,.6,.12,2,x,.06,-.5,{r:.04})}label(p,'Designed by J. A. Orcutt',2.2,.2,0,.52,-.215,{bg:'#4a555d',c:'#eef3f5'});
   const mk=(x,y)=>s.box(white,.075,.15,.03,x,y-1.17,-.03,{r:.005});for(const x of [-1.33,1.33])for(const y of [4.55,1.95])mk(x,y);gauge(s,'gauM1',-1.33,4.55,-.12,1.16,{...Q.oilp,glass:1,low:1.22,v:74},{bare:1});gauge(s,'gauM2',1.33,4.55,-.12,1.16,{...Q.tach,glass:1,low:1.22,v:23},{bare:1});gauge(s,'gauM3',-1.33,1.95,-.12,1.16,{...Q.cht,glass:1,low:1.22,v:350},{bare:1});gauge(s,'gauM4',1.33,1.95,-.12,1.16,{...Q.fuel,glass:1,low:1.22,v:5},{bare:1})}

  { /* ---------- the engine monitor ---------- */
   const s=station('swapSet',.7,0,-.5),m=s.part('gauMon',0,5.0,-.1);m.box(black,7.6,2.5,.4,0,0,-.2,{r:.1});for(const x of [-3.2,3.2]){m.box(dark,.2,4.9,.2,x,-2.4,-.55,{r:.03});m.box(dark,.6,.1,1.5,x,-4.95,-.3,{r:.03})}
   m.print(Rig.print(1480,470,(g,w,h)=>{g.fillStyle='#061014';g.fillRect(0,0,w,h);[['BEFORE',[342,338,141,335]],['PROBES 3 AND 4 TRADED',[340,339,139,336]]].forEach(([t,v],k)=>{const x0=40+k*740;text(g,t,x0+330,34,36,'#cfe6ee',{a:'center',w:800});v.forEach((q,i)=>{const x=x0+30+i*160,H0=q*.72;g.fillStyle='#17303a';g.fillRect(x,130,110,270);g.fillStyle='#35c2dc';g.fillRect(x,400-H0,110,H0);text(g,String(q),x+55,98,50,'#fff',{a:'center',w:800});text(g,String(i+1),x+55,436,48,'#ffd257',{a:'center',w:800})})});g.fillStyle='#2b4a55';g.fillRect(w/2-2,20,4,h-40)}),7.3,2.32,0,0,.01);
   const col=['#3f8fd0','#4fae5a','#f08a24','#b06ad8'],X=[-2.75,-.92,.92,2.75];const bx=s.part('gauPlugs',0,3.45,-.05);bx.box(black,6.6,.5,.3,0,0,-.1,{r:.05});X.forEach((x,i)=>{bx.cyl(alu,.16,.2,x,-.2,.0,{seg:24});label(bx,String(i+1),.34,.34,x+.38,.02,.056,{bg:'#1b2126',c:'#ffd257',k:.95})});
   X.forEach((x,i)=>{const c=s.part('gauCyl'+(i+1),x,0,-.2);const p=[[0,1.75],[.62,1.75,.1]];for(let y=1.6;y>.55;y-=.13)p.push([.62,y],[.8,y-.01],[.8,y-.05],[.62,y-.06]);p.push([.62,.5],[.5,.45],[.5,.05],[0,.05]);c.lathe(['aluminum',{color:'#9ba5ab',rough:.5}],p,0,0,0,{seg:40});c.cyl(bronze,.2,.2,-.25,1.8,0,{seg:6});c.cyl(white,.09,.3,-.25,2.0,0,{seg:16});label(c,'CYL '+(i+1),.86,.3,0,.26,.72,{});c.box(dark,.9,.36,.06,0,.26,.68,{r:.02})});
   X.forEach((x,i)=>{const to=i===2?3:i===3?2:i,m2=['plastic',{color:col[i],rough:.4}],q=s.part('gauP'+(i+1),X[to]+.3,1.75,.2);q.cyl(steel,.07,.3,0,-.02,0,{seg:16});q.cyl(m2,.15,.34,0,.22,0,{seg:14,bevel:.03});const l=s.part('gauW'+(i+1));const a=[x,3.12,.0],b=[X[to]+.3,2.12,.2],zz=i===2?.75:i===3?.25:.3;l.wire(m2,to===i?[a,[x,2.8,.2],[x+.25,2.5,.25],b]:[a,[x,2.92,zz],[mix(x,X[to]+.3,.5),2.55,zz],[X[to]+.3,2.4,zz*.7],b],.06,{seg:10})})}

  { /* ---------- two engines ---------- */
   const s=station('twinSet',.8,0,-.4),p=s.part('gauPanel3');p.plate(panel,[[-4.55,.3,.25],[4.1,.3,.25],[4.1,6.1,.4],[-4.55,6.1,.4]],.14,0,0,-.3,{bevel:.03});for(const x of [-3.2,3.0]){p.box(frame,.3,1.2,.2,x,.6,-.48,{r:.03});p.box(frame,.6,.12,2,x,.06,-.5,{r:.04})}
   [['1',4.85],['2',2.85]].forEach(([n,y],r)=>{label(p,['ENG',n],.62,.8,-4.05,y,-.215,{bg:'#4a555d',c:'#fff',k:.8});[['N1',Q.n1,92],['Epr',Q.epr,r?1.58:1.22],['Egt',Q.egt,540],['Ff',Q.ff,2.9]].forEach(([t,q,v],i)=>gauge(s,'gau'+t+n,-2.75+i*1.95,y,-.12,.86,{...q,v},{bare:1}))});
   p.print(Rig.print(1560,250,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);text(g,'LAST WEEK, SAME POWER, BOTH ENGINES',w/2,48,46,'#16212b',{a:'center',w:800});text(g,'N1 92     EPR 1.58     EGT 540     FUEL FLOW 2.9',w/2,130,50,'#1b3f8f',{a:'center',w:800});text(g,'Practice values.  Designed by J. A. Orcutt',w/2,208,34,'#33444f',{a:'center',w:600})}),7.4,1.18,-.15,1.05,-.2)}

  { /* ---------- the logbook ---------- */
   const s=station('signSet',.5,0,0),p=s.part('gauLog',0,2.55,0,[-.2,0,0]);p.box(['cloth',{color:'#1f3550'}],6.2,4.7,.12,0,0,-.08,{r:.05});p.box(['paper'],5.95,4.45,.06,0,0,0,{r:.02});H.page=live(1200,900,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);const c='#16212b',ink='#1b3f8f';text(g,'AIRCRAFT LOG   Training airplane',40,54,44,c,{w:800});g.strokeStyle='#7f8c95';g.lineWidth=3;for(const v of [96,176,640,850]){g.beginPath();g.moveTo(30,v);g.lineTo(w-30,v);g.stroke()}text(g,'Date',40,136,32,'#5b6871');text(g,'12-30-2026',140,137,42,ink);text(g,'Hours',560,136,32,'#5b6871');text(g,'3,412.6',680,137,42,ink);text(g,'Finding and work',40,208,32,'#5b6871');
     ['Tachometer reads 2,450 rpm. Optical check: 2,300 rpm.',...(q.full?['Removed tachometer, S/N H5-118. Tagged for repair.','Installed overhauled tachometer, S/N H5-204,','with repair station release. Marks match the','type certificate data sheet.','Checked with strobe at 1,500, 2,000 and 2,300 rpm:','within 10 rpm. Leak and security check good.']:[])].forEach((t,i)=>text(g,t,60,266+i*54,39,ink,{w:600}));
     text(g,'Signature, certificate number and kind',40,690,32,'#5b6871');if(q.full){g.strokeStyle=ink;g.lineWidth=5;g.beginPath();for(let i=0;i<=60;i++){const X=70+i*6,Y=768+Math.sin(i*.9)*18*Math.exp(-i/50)+Math.sin(i*.37)*9;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();text(g,'0000000   A&P   (sample)',480,768,42,ink)}text(g,'Practice page. Designed by J. A. Orcutt',w-40,876,26,'#5b6871',{a:'right',w:600})});p.print(H.page.m,5.85,4.38,0,0,.034);for(const x of [-2.1,2.1])s.box(dark,.14,2.6,.12,x,1.2,-.75,{r:.03,rot:[.25,0,0]});
   const g=s.part('gauOff',4.6,0,.9);post(g,0,1.3,0);gauge(s,'gauOffG',4.6,1.45,.9,.88,Q.tach,{bare:1});const t=s.part('gauTag',4.6,.0,1.75,[-.35,0,0]);t.group.userData.keep=true;H.tag=t.group;t.box(['paper',{color:'#e8c33a'}],1.5,.86,.02,0,.5,0,{r:.005});label(t,['REMOVED','reads 150 high','to repair station'],1.4,.76,0,.5,.013,{bg:'#e8c33a',k:.46})}
 },{scale:1});
 H.group=out;
 const M=new T.Matrix4,put=(o,i,p,sc=1)=>{M.makeScale(sc,sc,sc);M.setPosition(p[0],p[1],p[2]);o.setMatrixAt(i,M)};
 /** Pressure in the cut-open gauge, in psi. Everything in it moves together. */
 H.press=p=>{H.psi=p;const e=.055*p/100,len=1.5*rad(260),th=rad(260)*(1-e),R=len/th,cy=-1.5+R,pts=[];for(let i=0;i<=40;i++){const f=-PI/2-th*i/40;pts.push(V(Math.cos(f)*R,cy+Math.sin(f)*R,0))}H.tubeM.geometry.dispose();H.tubeM.geometry=form.tube(pts,.17,{soft:true,seg:16,steps:60});const f=-PI/2-th,tip=[Math.cos(f)*R,cy+Math.sin(f)*R];H.cap.group.position.set(tip[0],tip[1],0);H.cap.group.rotation.z=f;
  const f0=-PI/2-rad(260),y0=1.5*Math.sin(f0),a=Math.asin(clamp((tip[1]-y0)/.75,-1,1))-.24,q=[Math.cos(a)*.75,-.95+Math.sin(a)*.75],dx=tip[0]-q[0],dy=tip[1]-q[1];H.sector.rotation.z=a;H.link.position.set((tip[0]+q[0])/2,(tip[1]+q[1])/2,.33);H.link.rotation.z=Math.atan2(dy,dx)-PI/2;H.link.scale.y=Math.hypot(dx,dy)+.12;const n=rad(225-270*p/120);H.needle.rotation.z=n;H.pinion.rotation.z=n;shade()};
 H.ohm=r=>{H.R=r;H.ohms(r);H.knob.rotation.z=-rad((r-120)*4.5);shade()};
 /** The strobe flashes v times a minute. The propeller seems to drift by the difference. */
 H.flash=v=>{H.hzs=v;H.drift=clamp((F.rpm-v)/60*2*PI*.6,-6.5,6.5)};
 H.hertz=v=>{H.hz=v;H.pulses(v);shade()};
 let on=false;const go=()=>{if(on||!H.rig||!H.run)return;on=true;H.rig.tick(dt=>{if(!H.run){on=false;return false}H.step(Math.min(dt,.05));return true})};
 H.step=dt=>{H.t+=dt;if(H.run==='stro'){H.prop.rotation.z+=H.drift*dt;if(!H.drift)H.prop.rotation.z=.9}
  if(H.run==='wheel')H.wheel.rotation.z+=dt*1.2;
  if(H.run==='gush'||H.run==='drip'){const g=H.run==='gush',n=g?60:3;for(let i=0;i<60;i++){const u=(H.t*(g?1.5:.55)+i/n)%1;if(i>=n)put(H.gush,i,[0,-9,0],0);else put(H.gush,i,[-.9+(g?(((i*.618)%1)-.5)*1.3*u:0),2.95-2.15*u*u+(g?.5*u*(1-u):0),.12+(g?.3*u*((i*.38)%1):0)],g?.8+.5*((i*.3)%1):1)}H.gush.instanceMatrix.needsUpdate=true;H.spill.scale.y=Math.min(1,H.spill.scale.y+dt*(g?.3:.004))}
  if(H.run==='air'){for(let i=0;i<24;i++){const u=(H.t*.5+i/24)%1,a=i*2.4;put(H.air,i,u<.45?[-.6+Math.cos(a)*(1.1*(1-u/.45)),4.5+Math.sin(a)*(1.1*(1-u/.45)),.35+.5*(1-u/.45)]:[i%2?mix(-.6,-2.5,(u-.45)/.55):mix(-.6,1.05,(u-.45)/.55),4.5,.27],.9)}H.air.instanceMatrix.needsUpdate=true}};
 H.go=m=>{H.run=m||'';H.gush.visible=m==='gush'||m==='drip';H.air.visible=m==='air';if(H.run)H.step(.001);go();shade()};
 /** Breaks the line at the engine, or mends it. */
 H.broken=b=>{H.pipeOk.visible=!b;H.pipeBad.visible=b;shade()};
 H.capsule=p=>{H.caps.scale.y=1.22-.018*(p-10);H.rod.position.y=1.62+1.1*H.caps.scale.y+.06;H.D.gauMapG({v:p});shade()};
 const at=(s,x,y,z)=>[S[s+'Set'].position.x+x,TOP+.04+y,S[s+'Set'].position.z+z];
 H.home={fit:at('line',.4,.3,1.7),torch:at('heat',.3,1.35,1.6),lug:at('pol',-.9,.98,1.8)};
 H.spots={fit:()=>({eng:at('line',-2.7,3,.1),wall:at('line',.75,3,.1),gau:at('line',2.75,3,.1)}),torch:()=>({tip:at('heat',-3.0,2.42,.2),mid:at('heat',-.05,2.15,.2),end:at('heat',2.75,2.0,.4)}),lug:()=>({minus:at('pol',-.1,1.35,.55),gnd:at('pol',1.3,1.35,.55),plus:at('pol',2.7,1.35,.55)})};
 H.attach=rig=>{H.rig=rig;for(const o of [H.fit,H.torch,H.rLug])rig.world.attach(o)};
 /** How the two wires are joined: 'open', 'right' or 'wrong'. */
 H.join=m=>{H.yLoose.visible=H.rLoose.visible=m==='open';H.yRight.visible=H.rRight.visible=m==='right';H.yWrong.visible=H.rWrong.visible=m==='wrong';const y=m==='open'?[-.7,.35,2.0]:m==='right'?[2.7,1.35,.55]:[-.1,1.35,.55];H.yLug.position.set(...y);H.yLug.rotation.x=m==='open'?-1.35:0;H.yLug.rotation.z=m==='open'?-1.2:0;if(m==='open')H.yLug.position.set(-.35,.12,2.05);if(m!=='open'){const s=H.spots.lug();H.rLug.position.set(...s[m==='right'?'minus':'plus'])}shade()};
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.run='';H.t=0;H.gush.visible=H.air.visible=false;for(const [n,t] of [['line',H.fit],['heat',H.torch],['pol',H.rLug]])t.visible=name===n;H.fit.position.set(...H.home.fit);H.torch.position.set(...H.home.torch);H.rLug.position.set(...H.home.lug);
  if(name==='panel'){H.D.gauMap({v:F.field});H.D.gauTach({v:0});H.D.gauOilP({v:20});H.D.gauCht({v:60});H.D.gauFlow({v:0});H.D.gauOilT({v:60});H.D.gauBaroFace({v:F.field});H.lamp(true)}
  if(name==='tube')H.press(o.p??0);
  if(name==='line'){H.broken(false);H.spill.scale.y=.02;H.D.gauLineG({v:75})}
  if(name==='map')H.capsule(o.v??21);
  if(name==='ohm'){H.ohm(100);H.D.gauOhmG({v:-20})}
  if(name==='heat'){H.D.gauHeatG({v:72});H.glow.visible=false}
  if(name==='pol'){H.join('open');H.say({t:'- - -'})}
  if(name==='stro'){H.prop.rotation.z=.4;H.D.gauStroG({v:F.tach/100});H.flash(o.v??1800);H.run='stro'}
  if(name==='pick'){H.hertz(o.v??5000);H.D.gauN2({v:0,flag:true});H.jump.group.visible=false;H.run='wheel'}
  if(name==='mark')H.D.gauM3({slip:o.slip??-38});
  if(name==='twin')H.D.gauEpr1({v:1.22});
  if(name==='sign'){H.page.set({full:!!o.full});H.tag.visible=!!o.full;H.D.gauOffG({v:0})}
  go();shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{gauPanel:['Instrument panel','Six engine gauges.'],gauMap:['Manifold pressure gauge',''],gauTach:['Tachometer',''],gauOilP:['Oil pressure gauge',''],gauCht:['Cylinder head temperature gauge',''],gauFlow:['Fuel flow gauge',''],gauOilT:['Oil temperature gauge',''],gauLamp:['Warning light','A switch on the engine turns it on.'],gauBaro:['Barometer','It shows the pressure of the outside air.'],gauBaroFace:['Barometer','It shows the pressure of the outside air.'],
 gauBig:['Pressure gauge','Cut open.'],gauSocket:['Socket','The pressure comes in here.'],gauTube:['Curved tube','Flat and hollow. One end is closed.'],gauTip:['Curved tube','Flat and hollow. One end is closed.'],gauLink:['Link','A small steel bar.'],gauSector:['Sector gear','A piece of a big gear on a pivot.'],gauPinion:['Small gear','It sits on the shaft in the middle.'],gauPointer:['Pointer',''],gauPump:['Hand pump','It makes the test pressure.'],
 gauBoard:['Board',''],gauEngine:['Engine','Oil under pressure is in here.'],gauWall:['Firewall','A steel wall between engine and cockpit.'],gauPipe:['Oil line',''],gauPipeBroken:['Broken line',''],gauLineG:['Oil pressure gauge',''],gauTray:['Drip tray',''],gauSpill:['Oil',''],gauFit:['Restrictor','A fitting with a very small hole.'],
 gauBoard2:['Board',''],gauIntake:['Intake pipe','Air on its way to the cylinders.'],gauThrottle:['Throttle','Nearly closed.'],gauFitA:['Fitting at the engine',''],gauSplit:['Hose at the clamp',''],gauFitB:['Fitting at the gauge',''],gauCase:['Gauge case','Cut open.'],gauCapsule:['Capsule','A closed metal bellows without air inside.'],gauRod:['Rod','It moves the pointer.'],gauMapG:['Manifold pressure gauge',''],
 gauBox:['Resistance box','It can be any number of ohms.'],gauKnob:['Knob','It sets the ohms.'],gauOhmStand:['Stand',''],gauOhmG:['Oil temperature gauge',''],gauChart:['Bulb chart',''],gauBulb:['Temperature bulb','A coil of fine wire in a steel tube.'],
 gauBoard3:['Board',''],gauCouple:['Two wires','Two different metals.'],gauJunction:['Tip','Both metals are welded together here.'],gauGlow:['Tip',''],gauBlock:['Terminals of the gauge',''],gauHeatG:['Temperature gauge',''],gauTorch:['Torch','A small gas flame.'],
 gauBoard4:['Board',''],gauLeadA:['Installation A',''],gauLeadB:['Installation B',''],gauLeadC:['Installation C',''],
 gauMeter:['Indicator','It needs a small voltage.'],gauHot:['Block heater','It heats the probe to a known temperature.'],gauYLug:['Yellow wire','Chromel.'],gauRLug:['Red wire','Alumel.'],gauYLoose:['Yellow wire','Chromel.'],gauRLoose:['Red wire','Alumel.'],gauYRight:['Yellow wire','Chromel.'],gauRRight:['Red wire','Alumel.'],gauYWrong:['Yellow wire','Chromel.'],gauRWrong:['Red wire','Alumel.'],
 gauCowl:['Engine cowling',''],gauProp:['Propeller','One blade has an orange mark.'],gauDisc:['Propeller arc','Stay out of it.'],gauTachStand:['Stand',''],gauStroG:['Tachometer of the airplane',''],gauStrobe:['Strobe light','It flashes as often as you tell it.'],
 gauWheel:['Toothed wheel','It turns with the compressor shaft.'],gauWheelStand:['Stand',''],gauProbe:['Magnetic pickup','A magnet and a coil. Cut open.'],gauTester:['Tach test box','It makes the same pulses as the pickup.'],gauDialK:['Knob',''],gauN2Stand:['Stand',''],gauN2:['N2 indicator',''],gauJump:['Test cable',''],
 gauPanel2:['Panel',''],gauM1:['Oil pressure gauge',''],gauM2:['Tachometer',''],gauM3:['Cylinder head temperature gauge',''],gauM4:['Fuel pressure gauge',''],
 gauMon:['Engine monitor','It shows all cylinder head temperatures in °F.'],gauPlugs:['Plugs of the monitor','One for each channel.'],gauCyl1:['Cylinder 1',''],gauCyl2:['Cylinder 2',''],gauCyl3:['Cylinder 3',''],gauCyl4:['Cylinder 4',''],gauP1:['Probe 1','Blue lead.'],gauP2:['Probe 2','Green lead.'],gauP3:['Orange probe','It belongs to channel 3.'],gauP4:['Violet probe','It belongs to channel 4.'],gauW1:['Blue lead',''],gauW2:['Green lead',''],gauW3:['Orange lead','It goes to channel 3.'],gauW4:['Violet lead','It goes to channel 4.'],
 gauPanel3:['Panel',''],gauN11:['N1, engine 1',''],gauEpr1:['EPR, engine 1',''],gauEgt1:['EGT, engine 1',''],gauFf1:['Fuel flow, engine 1',''],gauN12:['N1, engine 2',''],gauEpr2:['EPR, engine 2',''],gauEgt2:['EGT, engine 2',''],gauFf2:['Fuel flow, engine 2',''],
 gauLog:['Logbook','A practice page.'],gauOff:['Stand',''],gauOffG:['Tachometer','It came out of the panel.'],gauTag:['Tag','']});
})();
