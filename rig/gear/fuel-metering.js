/* The fuel metering bench of the lesson "The right mix".
   Rig.Gear['fuel-metering']() gives back {group, scene(name,how)} and the moving pieces. Load rig/gear/kit.js first.

     carb     an updraft float carburetor, cut in half, with its air box, four gauges and the cockpit controls
     burn     one pound of fuel, a growing bag of air and a glass chamber that shows what is left over
     inj      a fuel injection test stand: servo, flow divider, four lines, four nozzles, four jars, a fuel flow gauge
     bond     a closed carburetor that is drained into a metal can, with a bonding wire
     fadec    a two-channel computer, a fuel metering unit cut open, and a ring of turbine nozzles

   One small model drives the carburetor: see flow(). Throttle and ice set the air. Air, fuel level, mixture and idle screw set the fuel. The ratio sets power and exhaust temperature.
   All numbers of the engine belong to this training engine. 0.83 on the bench is one inch of the carburetor.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,smooth,bench,stations}=Rig.Kit;
/** This training engine. */
const FACTS={peak:1500,best:1400,idle:700,max:2700,level:.125,rise:[10,50],perfect:15};
Rig.FuelMetering=FACTS;
const Y0=TOP+.04,INCH=.83,TIP=2.55,CX=-.6;
const alu=['aluminum',{color:'#b4bcc1',rough:.42}],cast=['aluminum',{color:'#9aa4a9',rough:.52}],dark=['steel',{color:'#59636a',rough:.42}],brass=['brass',{}],steel=['steel',{}],nickel=['chrome',{color:'#c9ced1',rough:.24}],black=['plastic',{color:'#1d2226',rough:.45}],frame=['powder',{color:'#36546b'}],CUT=['paint',{color:'#c23a2e',rough:.5}];
const FUEL='#2f7fe0',blue=(a=.55)=>['glass',{color:FUEL,clear:a}];
const table=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0])return mix(t[i-1][1],t[i][1],(x-t[i-1][0])/(t[i][0]-t[i-1][0]));return t.at(-1)[1]};
/** Share of the best power at a fuel-to-air ratio by weight. */
const power=f=>table([[.05,0],[.055,.5],[.06,.84],[.067,.955],[.0725,1],[.08,1],[.095,.95],[.11,.84],[.125,.55],[.135,0]],f);
/** Exhaust gas temperature. It peaks near the chemically correct ratio and falls on both sides. */
const egtOf=f=>f<.05?850:Math.max(850,FACTS.peak-100*Math.pow(Math.abs(f-1/15)/(f>1/15?.0103:.006),1.2));
/** Inside radius of the barrel at height y. */
const bore=y=>y<1.6?mix(.72,.62,smooth((y-1.15)/.45)):y<2.5?mix(.62,.34,smooth((y-1.6)/.9)):y<3.2?mix(.34,.62,smooth((y-2.5)/.7)):.62;

G['fuel-metering']=()=>{
 const H={},S={},st={};H.S=S;H.st=st;const keep=k=>{k.group.userData.keep=true;return k.group};
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
 const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.67),s*(o.k||.62),o.c||'#16212b',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
 const red=['paint',{color:'#c23a2e',rough:.5,side:T.DoubleSide}];
 /** Half of a round body, the half away from the student, with red paint on the cut faces. */
 const half=(k,m,p,o={})=>{k.lathe(m,p.concat([p[0]]),0,0,0,{from:PI/2,arc:PI,seg:40});for(const a of [PI/2,-PI/2]){const s=k.add(form.section(p,a),o.cut||red,0,0,0);s.castShadow=false}};
 const slab=(k,m,x0,x1,y0,y1,z=0,d=.05)=>k.box(m,x1-x0,y1-y0,d,(x0+x1)/2,(y0+y1)/2,z-d/2,{r:.008});
 /** A round aircraft gauge with a real needle. set(v). */
 const gauge=(k,x,y,z,r,lo,hi,step,name,unit,o={})=>{const A=v=>(225-270*(clamp(v,lo,hi)-lo)/(hi-lo))*PI/180;
  k.cyl(['powder',{color:'#15191c'}],r*1.08,.24,x,y,z,{axis:'z',seg:48,bevel:.03});k.ring(dark,r*1.0,r*.05,x,y,z+.12,{axis:'z'});
  k.print(Rig.print(520,520,(g,w)=>{const c=w/2;g.clearRect(0,0,w,w);g.fillStyle='#0d1114';g.beginPath();g.arc(c,c,c-3,0,7);g.fill();const n=Math.round((hi-lo)/step),e=o.every||2;for(let i=0;i<=n;i++){const a=A(lo+i*step),q=Math.cos(a),s=-Math.sin(a),big=i%e===0;g.strokeStyle='#f3f5f2';g.lineWidth=big?8:4;g.beginPath();g.moveTo(c+q*(c-16),c+s*(c-16));g.lineTo(c+q*(c-(big?52:36)),c+s*(c-(big?52:36)));g.stroke();if(big)text(g,String(Math.round((lo+i*step)/(o.div||1))),c+q*(c-86),c+s*(c-86)+3,46,'#f3f5f2',{a:'center'})}text(g,name,c,c-62,32,'#f3f5f2',{a:'center',w:800});text(g,unit,c,c+92,34,'#c2ccd0',{a:'center'})},{transparent:true}),r*1.9,r*1.9,x,y,z+.125);
  const n=k.at(x,y,z+.15);keep(n);n.box(['paint',{color:'#ffffff',rough:.6}],r*.72,r*.05,.012,r*.3,0,0,{r:.004});n.cyl(black,r*.1,.04,0,0,.01,{axis:'z',seg:24});n.group.rotation.z=A(lo);return v=>{n.group.rotation.z=A(v)}};

 H.group=Rig.gear((k,part)=>{
  keep(bench(part));const station=stations(part,S);

  /* ================= the carburetor ================= */
  { const s=station('carbSet'),c=s.at(CX,0,-.3);H.carbG=keep(c);
   { // the barrel
    const b=c.part('fumBody');half(b,cast,[[.68,1.12],[.68,4.24],[.86,4.24],[.86,1.12]]);half(b,alu,[[.68,4.24],[.68,4.4],[1.12,4.4],[1.12,4.24]]);half(b,alu,[[.72,1.02],[.72,1.14],[1.04,1.14],[1.04,1.02]]);for(const a of [-.95,.95])b.bolts(nickel,[[a,4.4,-.12]],.075);
    const g=b.lathe(['glass',{clear:.16}],[[.62,.72,.02],[.66,.72,.02],[.66,0],[.62,0]],0,4.4,0,{seg:40});g.castShadow=false;b.ring(alu,.66,.045,0,5.12,0)}
   { const v=c.part('fumVenturi'),p=[];for(let i=0;i<=22;i++){const y=1.5+i/22*1.75;p.push([bore(y),y])}p.push([.68,3.25],[.68,1.5]);v.lathe(['brass',{color:'#d9c07a'}],p.concat([p[0]]),0,0,0,{from:PI/2,arc:PI,seg:40});for(const a of [PI/2,-PI/2]){const q=v.add(form.section(p,a),['paint',{color:'#e0a63a',rough:.5,side:T.DoubleSide}]);q.castShadow=false}}
   { // the bowl: back half of a casting
    const b=c.part('fumBowl');b.box(cast,2.62,1.9,.1,2.16,2.25,-1.0,{r:.03});b.box(cast,.15,1.9,1,3.4,2.25,-.52,{r:.02});b.box(cast,2.62,.12,1,2.16,1.69,-.52,{r:.01});b.box(cast,2.62,.17,1,2.16,1.385,-.52,{r:.01});b.box(cast,2.4,.16,.1,2.05,1.55,-.2,{r:.01});
    slab(b,CUT,.86,3.475,1.3,1.47);slab(b,CUT,1.0,1.58,1.63,1.75);slab(b,CUT,1.86,3.475,1.63,1.75);slab(b,CUT,1.95,3.475,1.47,1.63);slab(b,CUT,3.32,3.475,1.75,3.05);slab(b,CUT,.86,1.02,1.75,3.05);
    const l=c.part('fumCover');l.box(alu,2.85,.15,1.12,2.2,3.13,-.55,{r:.03});slab(l,CUT,.86,3.6,3.06,3.2,.012,.03);for(const x of [1.95,3.42])l.bolts(nickel,[[x,3.2,-.25],[x,3.2,-.85]],.06)}
   { const f=c.part('fumFuel',0,1.75);H.fuel=keep(f);f.box(blue(.42),2.3,1,.92,2.17,.5,-.5,{r:.004});f.box(blue(.35),2.3,.012,.92,2.17,1,-.5,{r:.002})}
   { // float, arm and needle valve
    const f=c.part('fumFloat',2.42,2.45,-.42);H.float=keep(f);f.lathe(brass,[[0,.17],[.36,.17,.05],[.36,-.17,.05],[0,-.17]],0,0,0,{seg:36});f.ring(['brass',{color:'#b58f3a'}],.362,.012,0,0,0);
    const a=c.at(3.2,2.86,-.42);H.arm=keep(a);a.box(brass,.82,.035,.1,-.41,0,0,{r:.01});a.cyl(steel,.04,.3,0,0,0,{axis:'z',seg:14});a.box(brass,.03,.12,.1,-.78,-.08,0,{r:.01});
    const n=c.part('fumNeedle',2.98,2.93,-.42);H.needle=keep(n);n.lathe(steel,[[0,.2],[.012,.2],[.055,.09],[.055,-.05],[0,-.05]],0,0,0,{seg:18});
    const i=c.part('fumInlet',2.98,3.2,-.42);i.cyl(brass,.17,.16,0,.08,0,{seg:6,bevel:.02});i.cyl(['brass',{color:'#c79b45'}],.1,.16,0,-.06,0,{seg:20});i.cyl(nickel,.13,.2,0,.24,0,{seg:6,bevel:.02});i.tube(['rubber',{color:'#23282c'}],[[0,.3,0],[0,.85,0],[.1,1.1,-.6],[.1,1.1,-1.5]],.1,{bend:.3})}
   { // passages, main jet, main nozzle
    const p=c.part('fumPassage');p.box(blue(.8),.92,.15,.05,1.41,1.55,-.05,{r:.004});p.box(blue(.8),.24,.13,.05,1.72,1.69,-.05,{r:.004});
    const j=c.part('fumJet',1.3,1.55,.0);j.box(brass,.26,.056,.12,0,.052,0,{r:.008});j.box(brass,.26,.056,.12,0,-.052,0,{r:.008});j.box(['brass',{color:'#fbdc86'}],.07,.17,.13,-.13,0,0,{r:.01});j.box(blue(.95),.3,.045,.02,0,0,.062,{r:.004});
    const n=c.part('fumNozzle',.95,1.55,-.03,[0,0,Math.atan2(.95,1)]);n.cyl(['glass',{color:'#ffe9b0',clear:.42}],.085,1.38,0,.69,0,{seg:20,bevel:.005});n.sleeve(brass,.1,.12,.03,0,1.34,0,{seg:20});n.sleeve(brass,.1,.08,.03,0,.42,0,{seg:20});const q=n.at();H.nozFuel=keep(q);q.cyl(blue(.92),.052,1.38,0,.69,0,{seg:14,bevel:.002})}
   { // idle system: passage in the wall, three small holes, mixture screw
    const p=c.part('fumIdlePass');p.box(['paint',{color:'#2a1512'}],.075,2.2,.012,.77,2.86,.004,{r:.003});const q=p.at();H.idleFuel=keep(q);q.box(blue(.95),.045,2.2,.014,.77,2.86,.012,{r:.003});q.box(blue(.95),.15,.04,.014,.7,3.9,.012,{r:.003});
    const j=c.part('fumIdleJet');for(const y of [3.8,3.9,4.0])j.cyl(brass,.035,.1,.65,y,.0,{axis:'x',seg:14});j.box(brass,.05,.3,.05,.69,3.9,-.01,{r:.01});
    const w=c.part('fumIdleScrew',.86,3.9,0);H.idleScrew=keep(w);w.group.userData.rest0={x:0};w.cyl(brass,.045,.5,.22,0,0,{axis:'x',seg:14});w.helix(steel,.085,.05,5,.013,.04,0,0,{axis:'-x',steps:12});w.cyl(brass,.16,.1,.5,0,0,{axis:'x',seg:28,bevel:.015});for(let i=0;i<14;i++)w.box(brass,.1,.02,.03,.5,Math.cos(i/14*2*PI)*.16,Math.sin(i/14*2*PI)*.16,{r:.004,rot:[-i/14*2*PI,0,0]});w.box(['paint',{color:'#1d2226'}],.012,.24,.035,.556,0,0,{r:.003})}
   { // accelerator pump
    const p=c.part('fumPump');p.lathe(['brass',{color:'#cfa552'}],[[.15,1.76],[.15,2.62],[.19,2.62],[.19,1.76],[.15,1.76]],1.24,0,-.2,{from:PI/2,arc:PI,seg:28});p.tube(brass,[[1.08,1.86,-.02],[.6,2.36,-.02],[.27,2.68,-.02],[.27,2.85,-.02]],.045,{bend:.1});
    const m=p.at(1.24,2.36,-.2);H.piston=keep(m);m.cyl(['rubber',{color:'#23282c'}],.145,.1,0,0,0,{seg:28});m.cyl(brass,.12,.06,0,.08,0,{seg:28});m.cyl(steel,.028,1.45,0,.76,0,{seg:12});m.cyl(nickel,.07,.1,0,1.42,0,{seg:6});m.tube(steel,[[0,1.42,0],[0,1.42,-.55],[-.95,1.42,-.75]],.03,{bend:.1})}
   { // mixture valve
    const m=c.part('fumMixValve',1.72,1.7,-.12);H.mixV=keep(m);m.lathe(steel,[[0,-.1],[.03,-.1],[.115,.06],[.05,.12],[.05,1.92],[0,1.92]].reverse(),0,0,0,{seg:20});m.box(dark,.62,.05,.12,.24,1.9,0,{r:.02});m.cyl(nickel,.05,.1,.5,1.93,0,{seg:6});m.cyl(brass,.08,.1,0,1.52,0,{seg:20})}
   { // throttle
    const t=c.part('fumButterfly',0,3.75,0);H.fly=keep(t);t.box(brass,1.2,.045,.02,0,0,-.01,{r:.008});t.add(form.cyl(.6,.045,{seg:44,from:PI/2,arc:PI}),brass);
    const l=c.part('fumThrLever',0,3.75,.2);H.lever=keep(l);l.group.userData.rest0={z:0};l.cyl(dark,.13,.12,0,0,0,{axis:'z',seg:24});l.cyl(steel,.05,.36,0,0,-.1,{axis:'z',seg:16});l.box(dark,.13,1.02,.05,0,.5,0,{r:.03});l.cyl(['plastic',{color:'#1d2226'}],.13,.16,0,1.04,.05,{axis:'z',seg:28,bevel:.03})}
   { // ice
    const r=Rig.rng(5),l=[];for(let i=0;i<150;i++){const w=i%3,a=PI/2+r()*PI;let x,y,z;if(w===0){y=3.3+r()*.42;const R=.6;x=Math.sin(a)*R;z=Math.cos(a)*R}else if(w===1){y=2.45+r()*.35;const R=bore(y)-.01;x=Math.sin(a)*R;z=Math.cos(a)*R}else{const q=Math.sqrt(r())*.56;x=Math.sin(a)*q;z=Math.cos(a)*q;y=3.81+(x*.5)}l.push([x,y,z,.05+r()*.09,r()*3])}
    const p=c.part('fumIce');H.iceG=keep(p);H.iceL=l;H.ice=p.many(['paint',{color:'#f2f9ff',rough:.35}],new T.IcosahedronGeometry(1,1),l.map(q=>[q[0],q[1],q[2],q[4],q[4],0,.001]))}
   { // air box
    const b=c.part('fumAirBox'),m=['aluminum',{color:'#c7ced2'}];b.box(m,2.3,1.0,.05,0,.56,-.95,{r:.01});b.box(m,2.3,.05,.98,0,.085,-.48,{r:.01});for(const x of [-1,1])b.box(m,.42,.05,.98,x*.94,1.04,-.48,{r:.01});for(const [x,y] of [[-1.15,.16],[1.15,.16],[-1.15,.98],[1.15,.98]])b.box(m,.05,.16,.98,x,y,-.48,{r:.01});slab(b,CUT,-1.17,1.17,.06,.11,.01,.03);slab(b,CUT,-1.17,-.72,1.02,1.07,.01,.03);slab(b,CUT,.72,1.17,1.02,1.07,.01,.03);
    const f=c.part('fumFilter',-1.27,.56,-.48);f.box(['powder',{color:'#2b333a'}],.2,.86,.98,0,0,0,{r:.03});for(let i=0;i<17;i++)f.box(['paper',{color:'#e6d9a8'}],.22,.74,.022,-.01,0,-.42+i*.0525,{r:.004});f.box(['paper',{color:'#e6d9a8'}],.012,.74,.86,-.1,0,0,{r:.003});
    const h=c.part('fumHotDuct');h.sleeve(['stainless',{}],.36,.2,.03,1.22,.57,-.48,{axis:'x'});const P=form.route([V(1.25,.57,-.48),V(3.0,.57,-.5),V(3.3,.57,-1.7)],.7,10);h.tube(['cloth',{color:'#d0652a'}],P,d=>.34+.022*Math.sin(d*38),{seg:20});
    const d=c.part('fumHeatDoor',0,.13,-.48);H.door=keep(d);d.box(steel,.045,1.08,.92,0,.52,0,{r:.01});d.cyl(steel,.05,1.0,0,0,0,{axis:'z',seg:16})}
   for(const x of [-.98,3.2]){const q=c.at(x,0,-1.25);q.box(frame,.16,x<0?3.4:2.6,.16,0,x<0?1.7:1.3,0,{r:.03});q.box(frame,.6,.08,.7,0,.04,.1,{r:.02});q.box(frame,.16,.14,x<0?.5:.22,x<0?.2:0,x<0?3.2:2.2,x<0?.2:.1,{r:.02})}
   // moving dots
   const dots=(m,r,n)=>{const p=c.part('fumDots');keep(p);const o=p.many(m,new T.SphereGeometry(r,8,6),Array.from({length:n},()=>[0,-9,0]));o.castShadow=o.receiveShadow=false;o.frustumCulled=false;o.raycast=()=>{};o.userData.shell=true;return o};
   H.airM=new T.MeshBasicMaterial({color:'#dff3ff',transparent:true,opacity:.85});H.fuelM=new T.MeshBasicMaterial({color:'#2f8bff'});H.air=dots(H.airM,.034,130);H.mist=dots(H.fuelM,.026,90);H.run=dots(new T.MeshBasicMaterial({color:'#bfe0ff'}),.028,16);
   plate(c,'Designed by J. A. Orcutt',1.5,.13,2.2,.98,-.9,{bg:'#e8ebe8',c:'#3c474e'});

   // gauges and controls
   const P=s.part('fumPanel',4.55,0,-.7);P.box(['powder',{color:'#3a444b'}],3.1,4.75,.1,0,2.42,0,{r:.06});for(const x of [-1.3,1.3])P.box(frame,.18,.1,1.6,x,.05,.1,{r:.03});P.box(['powder',{color:'#59656d'}],2.9,1.2,.04,0,.78,.06,{r:.04});
   const g=(n,x,y,...a)=>{const q=P.part(n,x,y,.08);return gauge(q,0,0,0,.66,...a)};H.gR=g('fumTach',-.74,3.85,0,3000,100,'RPM','x 100',{every:5,div:100});H.gE=g('fumEgt',.74,3.85,900,1700,50,'EGT','\u00b0F',{every:4});H.gM=g('fumMap',-.74,2.3,10,30,1,'MANIFOLD','in. Hg',{every:5});H.gF=g('fumFlow',.74,2.3,0,16,1,'FUEL FLOW','gal/h',{every:4});
   const knob=(n,x,col,words,shape)=>{plate(P,words,.62,.15,x,.4,.085,{bg:'#59656d',c:'#ffffff',k:.78});P.cyl(nickel,.09,.08,x,.85,.1,{axis:'z',seg:6});const q=P.part(n,x,.85,.2);keep(q);q.cyl(steel,.035,.9,0,0,-.2,{axis:'z',seg:12});if(shape==='star'){q.lathe(col,[[0,.1],[.2,.1,.04],[.2,-.06,.04],[0,-.06]],0,0,.3,{rot:[PI/2,0,0],seg:8})}else if(shape==='box')q.box(col,.34,.2,.16,0,0,.3,{r:.05});else q.lathe(col,[[0,.13],[.19,.1,.09],[.17,-.08,.06],[0,-.08]],0,0,.3,{rot:[PI/2,0,0],seg:32});return q.group};
   H.kH=knob('fumKnobHeat',-1.08,['plastic',{color:'#d8dcd6'}],'CARB HEAT','box');H.kT=knob('fumKnobThr',-.36,['plastic',{color:'#1b1f22'}],'THROTTLE');H.kM=knob('fumKnobMix',.36,['plastic',{color:'#c8231d'}],'MIXTURE','star');
   plate(P,'IGNITION',.62,.15,1.08,.4,.085,{bg:'#59656d',c:'#ffffff',k:.78});P.print(print(260,260,(g,w)=>{const c=w/2;[['OFF',150],['R',115],['L',78],['BOTH',35]].forEach(([t,a])=>text(g,t,c+Math.cos(a*PI/180)*88,c-Math.sin(a*PI/180)*88,27,'#fff',{a:'center',w:800}))}),.7,.7,1.06,.8,.086);const y=P.part('fumKey',1.08,.8,.12);H.key=keep(y);y.cyl(nickel,.13,.06,0,0,0,{axis:'z',seg:28,bevel:.02});y.box(brass,.05,.2,.24,0,0,.12,{r:.02});y.cyl(brass,.15,.04,0,0,.3,{axis:'x',seg:24});y.box(['paint',{color:'#ffffff'}],.022,.08,.01,0,.09,.035,{r:.003});
   // the trace of the idle check
   const t=s.part('fumTrace',4.55,2.32,-.38);H.traceG=keep(t);t.box(black,3.0,1.62,.1,0,0,0,{r:.05});H.trace=live(1120,580,(g,w,h,q)=>{g.fillStyle='#0f1a20';g.fillRect(0,0,w,h);text(g,'RPM while you pull the mixture to cutoff',30,38,36,'#dbe6ea');const X=v=>90+v*(w-130),Y=r=>h-70-(r-600)/220*(h-150);g.strokeStyle='#33454f';g.lineWidth=2;for(let r=600;r<=800;r+=25){g.beginPath();g.moveTo(90,Y(r));g.lineTo(w-40,Y(r));g.stroke();if(!(r%50))text(g,String(r),76,Y(r),28,'#9fb2bb',{a:'right'})}text(g,'full rich',90,h-30,28,'#9fb2bb');text(g,'cutoff',w-40,h-30,28,'#9fb2bb',{a:'right'});g.strokeStyle='#ffd24a';g.lineWidth=8;g.lineJoin='round';g.beginPath();const n=(q.to??1)*100;for(let i=0;i<=n;i++){const u=i/100,r=FACTS.idle+(q.rise||0)*Math.exp(-Math.pow((u-.55)/.14,2))-(u>.68?(u-.68)*(u-.68)*2600:0)-(q.rise<1?(u>.4?(u-.4)*60:0):0),x=X(u),y=Y(Math.max(600,r));i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()},{glow:.5});t.print(H.trace.m,2.86,1.48,0,0,.056)}

  /* ================= one pound of fuel ================= */
  { const s=station('burnSet',0,0,-.3),scale=(n,x,w)=>{const q=s.part(n,x);q.box(['powder',{color:'#c9d0d2'}],w,.34,1.3,0,.19,0,{r:.06});q.box(['stainless',{}],w-.12,.05,1.1,0,.39,-.05,{r:.02});q.box(black,.9,.24,.03,0,.19,.65,{r:.02});const l=live(420,112,(g,a,b,v)=>{g.fillStyle='#b9c7ae';g.fillRect(0,0,a,b);text(g,v.t||'',a/2,b/2+4,72,'#141a14',{a:'center',w:800})},{glow:.14});q.print(l.m,.84,.2,0,.19,.668);return{q,l}};
   const f=scale('fumFuelScale',-.55,1.35);f.l.set({t:'1.0 lb'});f.q.box(['gloss',{color:'#c8231d'}],.62,.72,.42,0,.78,-.05,{r:.05});f.q.cyl(black,.1,.12,.17,1.2,-.05,{seg:20});f.q.tube(['gloss',{color:'#c8231d'}],[[-.24,1.12,-.05],[-.24,1.3,-.05],[.05,1.3,-.05],[.05,1.12,-.05]],.035,{bend:.06});plate(f.q,'FUEL',.5,.2,0,.8,.165);
   const a=scale('fumAirScale',4.6,1.9);H.airL=a.l;const b=s.part('fumAirBag',4.6,.42,-.05);H.bag=keep(b);b.ball(['glass',{color:'#bfe3f5',clear:.3}],1,0,1,0,{seg:40});plate(s.at(4.6,0,0),'AIR',.5,.2,0,.55,.52);
   const c=s.part('fumChamber',1.9);c.cyl(['aluminum',{}],1.15,.3,0,.15,0,{seg:48,bevel:.05});const gl=c.cyl(['glass',{clear:.13}],.98,2.7,0,1.65,0,{seg:48,bevel:.02});gl.castShadow=false;c.cyl(['aluminum',{}],1.1,.24,0,3.1,0,{seg:48,bevel:.05});for(let i=0;i<3;i++){const q=PI/6+PI/2+i*2*PI/3;c.cyl(steel,.045,2.8,Math.cos(q)*1.05,1.65,Math.sin(q)*1.05,{seg:12})}c.cyl(['enamel',{color:'#f1ece0'}],.1,.4,0,3.38,0,{seg:18});c.cyl(nickel,.06,.35,0,2.85,0,{seg:12});c.cyl(steel,.13,.16,0,3.24,0,{seg:6});plate(c,'WHAT IS LEFT OVER',1.6,.2,0,.15,1.16,{bg:'#e8ebe8'});
   const fl=c.at(0,1.75,0);H.flame=keep(fl);H.flameM=new T.MeshBasicMaterial({color:'#ff9a3a',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false});for(let i=0;i<9;i++)fl.ball(H.flameM,.46-i*.045,0,-i*.018,0,{seg:28});
   const bits=(m,n)=>{const p=c.part('fumLeft');keep(p);const o=p.many(m,new T.SphereGeometry(.052,12,9),Array.from({length:n},()=>[0,-9,0]));o.frustumCulled=false;o.userData.shell=true;return o};H.leftF=bits(['plastic',{color:FUEL}],30);H.leftA=bits(['plastic',{color:'#f7fbff'}],30);const r=Rig.rng(11);H.spot=Array.from({length:60},()=>{const a=r()*2*PI,R=.3+.55*Math.sqrt(r());return[Math.cos(a)*R,.5+r()*2.3,Math.sin(a)*R]})}

  /* ================= the injection stand ================= */
  { const s=station('injSet',0,0,-.4),X=[1.75,2.75,3.75,4.75],DY=4.05,DX=3.25;
   const f=s.part('fumStand');f.box(['powder',{color:'#dfe3e1'}],6.6,1.5,.08,2.6,3.6,-.75,{r:.04});for(const x of [-.5,5.7]){f.box(frame,.16,4.5,.16,x,2.25,-.85,{r:.03});f.box(frame,.24,.1,1.5,x,.05,-.3,{r:.03})}
   const ra=s.part('fumRail');ra.box(alu,4.1,.16,.46,3.25,2.3,0,{r:.03});for(const x of [1.32,5.18])ra.box(frame,.12,.5,.7,x,2.3,-.45,{r:.03});for(const x of [1.32,5.18])ra.box(frame,.12,2.2,.12,x,1.1,-.74,{r:.03});
   { // the servo
    const v=s.part('fumServo',.05,1.55,-.1);v.sleeve(alu,.62,1.15,.1,0,0,0,{axis:'z',seg:44});v.sleeve(alu,.78,.12,.24,0,0,.56,{axis:'z',seg:44});v.sleeve(alu,.78,.12,.24,0,0,-.56,{axis:'z',seg:44});v.lathe(alu,[[.36,0],[.52,.4],[.54,.4],[.54,-.4],[.52,-.4],[.36,0]],0,0,.1,{rot:[PI/2,0,0],seg:44});v.cyl(brass,.5,.03,0,0,-.35,{seg:36,rot:[PI/2-.5,0,0]});v.cyl(steel,.04,1.7,0,0,-.35,{axis:'x',seg:12});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;v.tube(brass,[[Math.cos(a)*.52,Math.sin(a)*.52,.5],[Math.cos(a)*.42,Math.sin(a)*.42,.5],[Math.cos(a)*.42,Math.sin(a)*.42,.66]],.03,{bend:.05})}
    v.cyl(cast,.46,.3,-.8,.05,0,{axis:'x',seg:40,bevel:.05});v.cyl(alu,.5,.06,-.8,.05,0,{axis:'x',seg:40});v.cyl(brass,.13,.14,-1.0,.05,0,{axis:'x',seg:6});for(let i=0;i<8;i++){const a=i*PI/4;v.cyl(nickel,.035,.05,-.97,.05+Math.sin(a)*.39,Math.cos(a)*.39,{axis:'x',seg:6})}v.box(cast,.42,.55,.6,.78,.02,-.05,{r:.06});v.box(dark,.07,.6,.1,1.03,.2,-.2,{r:.03});v.cyl(nickel,.05,.1,1.07,.45,-.2,{axis:'x',seg:6});v.box(dark,1.1,.08,.8,0,-.8,0,{r:.02});for(const x of [-.45,.45])v.box(dark,.08,.75,.5,x,-1.15,0,{r:.02});v.box(dark,1.3,.06,.8,0,-1.52,0,{r:.02});v.cyl(brass,.1,.16,.75,.36,0,{seg:6});v.cyl(nickel,.09,.14,.75,.48,0,{seg:6})}
   { const h=s.part('fumHose');h.tube(['stainless',{color:'#aab2b6',rough:.5}],[[.8,2.1,-.1],[.8,3.2,-.1],[1.6,3.62,-.2],[2.9,3.62,-.05]],.075,{bend:.4});h.tube(['stainless',{color:'#aab2b6',rough:.5}],[[-1.05,1.6,-.1],[-1.5,1.6,-.1],[-1.5,1.2,-.6],[-1.5,.12,-1.2]],.08,{bend:.25})}
   { // the flow divider
    const d=s.part('fumDivider',DX,DY-.3,0);d.cyl(alu,.42,.3,0,-.12,0,{seg:44,bevel:.03});d.cyl(alu,.5,.07,0,.07,0,{seg:44,bevel:.015});d.lathe(alu,[[0,.42],[.2,.42,.06],[.42,.14,.06],[.48,.1],[0,.1]],0,0,0,{seg:44});d.cyl(brass,.09,.1,0,.46,0,{seg:6});for(let i=0;i<8;i++){const a=PI/8+i*PI/4;d.bolts(nickel,[[Math.cos(a)*.45,.1,Math.sin(a)*.45]],.035)}d.box(frame,.3,.12,.7,0,-.3,-.4,{r:.02});d.cyl(brass,.09,.2,-.44,-.13,-.05,{axis:'x',seg:6})
    }
   const nut=(q,p,rot)=>{const g=q.at(...p,rot);g.cyl(nickel,.085,.15,0,0,0,{seg:6,bevel:.015});g.cyl(brass,.06,.12,0,.12,0,{seg:14})};
   H.str=[];H.jar=[];const out=[[-.32,.3],[-.13,.42],[.13,.42],[.32,.3]];
   X.forEach((x,i)=>{const [ox,oz]=out[i],a=[DX+ox*1.35,DY-.44,oz*1.05],l=s.part('fumLine'+(i+1)),dir=Math.atan2(ox,oz);
    const pts=[[DX+ox*1.1,DY-.44,oz*.95],[DX+ox*1.9,DY-.46,oz*1.35],[mix(DX,x,.75),DY-.62-Math.abs(i-1.5)*.05,.42],[x,3.25,.22],[x,2.92,0],[x,2.8,0]];l.wire(['stainless',{color:'#d5dadd'}],pts,.03,{seg:8,steps:44});
    const n=s.part('fumNut'+(i+1));nut(n,[DX+ox*1.32,DY-.44,oz*1.08],[PI/2,dir,0,'YXZ']);
    const z=s.part('fumNoz'+(i+1),x,2.3,0);z.cyl(brass,.13,.14,0,.17,0,{seg:6,bevel:.02});z.cyl(['stainless',{color:'#c4cbcf'}],.105,.2,0,.33,0,{seg:22});for(let j=0;j<6;j++)z.box(black,.03,.035,.01,Math.sin(j)*.106,.27,Math.cos(j)*.106,{r:.003,rot:[0,j,0]});z.cyl(nickel,.085,.13,0,.48,0,{seg:6,bevel:.015});z.cyl(brass,.075,.2,0,-.14,0,{seg:18,bevel:.02});
    const j=s.part('fumJar'+(i+1),x,0,0);j.lathe(['glass',{clear:.17}],[[0,.03],[.38,.03,.06],[.38,1.5,.02],[.35,1.5,.02],[.35,.07,.05],[0,.07]],0,0,0,{seg:40});j.ring(['glass',{clear:.35}],.37,.02,0,1.5,0);j.print(print(150,560,(g,w,h)=>{g.strokeStyle='#eef4f6';g.lineWidth=5;for(let m=1;m<=10;m++){const y=h-m*52;g.beginPath();g.moveTo(10,y);g.lineTo(m%2?50:80,y);g.stroke()}}),.36,1.34,0,.72,.386);plate(j,String(i+1),.24,.24,.0,.2,.4,{bg:'#f4f1e6',k:.8});
    const fu=j.at(0,.075,0);keep(fu);fu.cyl(['plastic',{color:'#3f86e0',rough:.25}],.33,1,0,.5,0,{seg:36,bevel:.004});H.jar.push(fu.group);
    const q=s.part('fumStream'+(i+1),x,2.08,0);keep(q);const c=q.cyl(blue(.8),.018,1,0,-.5,0,{seg:8,bevel:.001});c.raycast=()=>{};H.str.push(q.group)});
   const cl=s.part('fumClamp',X[1],3.1,.12);cl.box(['rubber',{color:'#2a3035'}],.16,.09,.16,0,0,.02,{r:.03});cl.box(steel,.05,.07,.86,0,0,-.42,{r:.01});cl.bolts(nickel,[[0,.045,-.12]],.035);
   const g=s.part('fumFlowInj',5.05,3.72,-.5);H.gI=gauge(g,0,0,0,.6,0,16,1,'FUEL FLOW','gal/h',{every:4});s.part('fumGaugeLine').wire(['copper',{}],[[3.25,4.25,0],[3.25,4.5,-.1],[4,4.5,-.5],[4.6,4.3,-.7],[5.05,4.1,-.72]],.025,{seg:8});
   plate(f,'Designed by J. A. Orcutt',1.5,.14,.6,4.2,-.7,{bg:'#dfe3e1',c:'#3c474e'});plate(f,'NOZZLE FLOW CHECK',2,.2,.9,3.95,-.7,{bg:'#dfe3e1'});
   { // the stain on line 2: it starts at the nut on the divider and runs down
    const q=s.part('fumStain');H.stain=keep(q);const m=['paint',{color:'#2a63c8',rough:.75,transparent:true,opacity:.75}],[ox,oz]=out[1];q.wire(m,[[DX+ox*1.45,DY-.44,oz*1.15],[DX+ox*1.9,DY-.46,oz*1.35],[mix(DX,X[1],.75),DY-.67,.42],[X[1],3.25,.22],[X[1],2.92,0]],.042,{seg:8,steps:44});const b=q.at(DX+ox*1.32,DY-.44,oz*1.08,[PI/2,Math.atan2(ox,oz),0,'YXZ']);b.cyl(m,.095,.06,0,.06,0,{seg:18});for(const [x,z,r] of [[X[1]+.02,.1,.3],[X[1]-.24,.08,.16],[X[1]+.27,.13,.13]])q.cyl(m,Math.min(r,.2),.012,x,2.386,z*.4,{seg:26,bevel:.004});for(const [x,l,r] of [[-.2,.07,.03],[-.05,.12,.045],[.04,.15,.055],[.14,.09,.035],[.27,.05,.025]])q.wire(m,[[X[1]+x,2.375,.225],[X[1]+x+.006,2.37-l,.232]],r,{seg:10,steps:6});q.cyl(m,.09,.09,X[1],3.1,.14,{axis:'z',seg:18});q.cyl(m,.138,.05,X[1],2.5,0,{seg:18})}}

  /* ================= draining and bonding ================= */
  { const s=station('bondSet',0,0,-.2),c=s.part('fumClosed',1.6,2.35,-.4);c.lathe(cast,[[0,1.3],[.9,1.3,.03],[.9,1.16,.02],[.66,1.12,.05],[.66,-.95,.05],[.86,-1,.02],[.86,-1.12,.02],[0,-1.12]],0,0,0,{seg:48});c.box(cast,1.5,1.05,1.25,.95,-.2,0,{r:.12,s:4});c.box(alu,1.6,.12,1.34,.96,.38,0,{r:.04});for(const x of [.4,1.6])for(const z of [-.5,.5])c.bolts(nickel,[[x,.44,z]],.06);c.cyl(steel,.05,1.9,0,.75,0,{axis:'z',seg:14});c.box(dark,.12,.6,.05,0,1.0,.98,{r:.03});c.cyl(brass,.12,.14,1.4,.5,-.3,{seg:6});c.cyl(brass,.07,.34,.62,.6,.2,{seg:14});c.box(dark,.5,.05,.12,.8,.78,.2,{r:.02});c.cyl(brass,.05,.28,.7,.85,0,{axis:'x',seg:12});plate(c,['TRAINING CARBURETOR','Designed by J. A. Orcutt'],.95,.26,.95,-.22,.63,{k:.5});
   const st2=s.part('fumDrainStand');for(const x of [.75,3.3])st2.box(frame,.14,3.4,.14,x,1.7,-1.25,{r:.03});for(const x of [.75,3.3])st2.box(frame,.24,.1,1.6,x,.05,-.6,{r:.03});st2.box(frame,2.7,.14,.14,2.02,3.3,-1.25,{r:.03});st2.box(frame,.14,.14,.9,1.6,3.42,-.85,{r:.03});st2.box(steel,1.9,.08,1.2,1.6,3.7,-.5,{r:.02});st2.box(frame,.14,.5,.14,1.6,3.5,-.85,{r:.02});
   const d=s.part('fumDrain',2.55,1.58,-.4);d.cyl(brass,.1,.16,0,0,0,{seg:6});d.cyl(brass,.07,.4,0,-.22,0,{seg:18});d.cyl(brass,.09,.14,0,-.2,0,{axis:'z',seg:18});const h=d.at(0,-.2,.14);H.cock=keep(h);h.box(brass,.34,.07,.04,.12,0,0,{r:.02});
   const m=s.part('fumMat');m.box(['rubber',{color:'#23282c'}],2.3,.05,1.9,2.75,.03,.0,{r:.02});
   const n=s.part('fumCan',2.55,.06,-.4);n.lathe(['gloss',{color:'#c4231c'}],[[0,.74],[.14,.74],[.5,.62,.1],[.56,.52,.06],[.56,0,.05],[0,0]],0,0,0,{seg:48});for(const y of [.12,.46])n.ring(['gloss',{color:'#c4231c'}],.562,.018,0,y,0);n.sleeve(['stainless',{}],.16,.12,.03,0,.76,0,{seg:28});n.box(['paint',{color:'#f2c21b'}],.5,.2,.02,0,.29,.555,{r:.005});n.print(print(500,200,(g,w,q)=>{text(g,'GASOLINE',w/2,70,76,'#15181a',{a:'center',w:900});text(g,'FLAMMABLE',w/2,146,60,'#15181a',{a:'center',w:800})}),.5,.2,0,.29,.568);n.box(['stainless',{}],.22,.12,.05,.5,.56,.2,{r:.015,rot:[0,-1.1,0]});
   const u=s.part('fumFunnel',2.55,.86,-.4);u.lathe(['plastic',{color:'#f0b429',side:T.DoubleSide}],[[.09,0],[.11,.05],[.34,.26],[.36,.26],[.13,.04],[.12,-.12],[.09,-.12],[.09,0]],0,0,0,{seg:40});
   const e=s.part('fumExt',4.7,0,-.5);e.lathe(['gloss',{color:'#c8161d'}],[[0,1.75],[.12,1.75],[.2,1.66,.05],[.4,1.45,.18],[.4,.04,.05],[0,.04]],0,0,0,{seg:44});e.cyl(nickel,.1,.16,0,1.82,0,{seg:18});e.box(black,.1,.08,.5,0,1.96,.05,{r:.02});e.box(black,.1,.06,.5,0,2.08,.02,{r:.02,rot:[-.15,0,0]});e.cyl(['paper',{color:'#fff'}],.07,.03,.09,1.84,.06,{axis:'x',seg:20});e.tube(['rubber',{}],[[.1,1.84,0],[.55,1.8,.05],[.55,.8,.1],[.45,.6,.12]],.045,{bend:.2});e.cyl(black,.08,.34,.45,.5,.12,{r2:.05,seg:18});e.print(print(420,420,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.fillStyle='#c8161d';g.fillRect(150,40,120,120);text(g,'B',210,104,104,'#fff',{a:'center',w:900});text(g,'FLAMMABLE',210,230,54,'#15181a',{a:'center',w:800});text(g,'LIQUIDS',210,296,54,'#15181a',{a:'center',w:800})}),.5,.5,0,.9,.405);
   const r=s.part('fumDrainFuel',2.55,1.16,-.4);H.drain=keep(r);r.cyl(blue(.85),.035,.62,0,-.31,0,{seg:10,bevel:.002});
   const fix=s.part('fumClampA',2.68,1.4,-.33);fix.box(['copper',{}],.2,.09,.1,0,0,0,{r:.02});}
  { const t=part('fumClip');H.clip=keep(t);t.box(['copper',{color:'#d08a5a'}],.34,.05,.12,0,.035,0,{r:.02,rot:[0,0,.12]});t.box(['copper',{color:'#d08a5a'}],.34,.05,.12,0,-.035,0,{r:.02,rot:[0,0,-.12]});t.cyl(steel,.05,.14,.06,0,0,{axis:'z',seg:14});t.box(['rubber',{color:'#2f8a4b'}],.26,.1,.13,.26,.05,0,{r:.03,rot:[0,0,.2]});t.box(['rubber',{color:'#2f8a4b'}],.26,.1,.13,.26,-.05,0,{r:.03,rot:[0,0,-.2]});
   const w=part('fumWire');H.wire=keep(w);w.tube(['copper',{color:'#c9764a'}],[V(0,0,0),V(0,1,0)],.03,{soft:true,seg:6})}

  /* ================= the turbine ================= */
  { const s=station('fadecSet',0,0,-.5),e=s.part('fumEec',.6,3.1,-.4),f=['aluminum',{color:'#c3cacd'}];e.box(f,2.5,1.75,.6,0,0,0,{r:.06});for(let i=0;i<15;i++)e.box(f,.05,1.5,.12,-1.05+i*.15,0,.34,{r:.012});e.box(f,2.5,.44,.18,0,.55,.33,{r:.03});for(const x of [-1.15,1.15])for(const y of [-.95,.95]){e.box(f,.3,.2,.12,x,y,-.1,{r:.03});e.cyl(['rubber',{}],.09,.16,x,y,0,{axis:'z',seg:18})}plate(e,['ENGINE CONTROL COMPUTER'],1.9,.17,0,.66,.425,{bg:'#e8ebe8'});plate(e,'A',.2,.2,-.62,.44,.425,{bg:'#2464b8',c:'#fff',k:.85});plate(e,'B',.2,.2,.38,.44,.425,{bg:'#1f9a4b',c:'#fff',k:.85});
   H.lamp=[-.36,.64].map(x=>{const m=new T.MeshStandardMaterial({color:'#24402c',emissive:'#2bff6a',emissiveIntensity:0,roughness:.3});e.cyl(nickel,.085,.04,x,.44,.43,{axis:'z',seg:20});e.ball(m,.065,x,.44,.45);return m});
   const con=(x,c)=>{e.cyl(dark,.13,.24,x,-.98,0,{seg:22});e.cyl(nickel,.15,.08,x,-.92,0,{seg:22})};for(const x of [-.8,-.45,.3,.65])con(x);
   const wi=s.part('fumHarness');for(const [x,c,z] of [[-.2,'#2464b8',.0],[.15,'#2464b8',.08],[.9,'#1f9a4b',0],[1.25,'#1f9a4b',.08]])wi.wire(['rubber',{color:c}],[[x,2.05,-.4],[x+.05,1.6,-.3],[x*.4+1.5,1.5,-.2+z],[2.5,1.75,-.1+z],[2.8,1.75,.0+z]],.05,{seg:10});
   { // fuel metering unit, cut open
    const u=s.part('fumFmu',3.5,1.5,0);u.box(cast,1.9,.2,.9,0,.62,-.4,{r:.03});u.box(cast,1.9,.2,.9,0,-.62,-.4,{r:.03});u.box(cast,1.9,1.4,.1,0,0,-.85,{r:.03});u.box(cast,.2,1.4,.9,-.86,0,-.4,{r:.03});slab(u,CUT,-.95,.95,.5,.72,.07,.03);slab(u,CUT,-.95,-.02,-.72,-.5,.07,.03);slab(u,CUT,.42,.95,-.72,-.5,.07,.03);slab(u,CUT,-.95,-.72,-.5,.5,.07,.03);slab(u,CUT,.72,.95,-.5,.5,.07,.03);u.box(cast,.18,1.4,.9,.86,0,-.4,{r:.03});u.box(blue(.4),1.4,.95,.72,0,0,-.42,{r:.01});u.box(cast,1.5,.12,.7,.0,-.44,-.42,{r:.01});
    u.cyl(black,.26,.4,-1.12,.12,-.35,{axis:'x',seg:30,bevel:.03});plate(u,'FUEL METERING UNIT',1.5,.15,0,.61,.075,{bg:'#e8ebe8'});for(const x of [-.6,.6])u.box(frame,.16,1,.6,x,-1,-.4,{r:.03});
    const v=s.part('fumMeterValve',3.5,1.62,-.35);H.mv=keep(v);v.cyl(brass,.2,.36,.18,0,0,{axis:'x',seg:30,bevel:.02});v.cyl(brass,.2,.18,-.42,0,0,{axis:'x',seg:30,bevel:.02});v.cyl(steel,.06,1.3,-.2,0,0,{axis:'x',seg:16});
    const p=s.part('fumFuelPipe');p.tube(['stainless',{}],[[3.5,2.25,-.4],[3.5,2.9,-.4],[3.5,3.3,-1.2]],.13,{bend:.3});p.tube(['stainless',{}],[[3.72,.86,-.4],[3.72,.45,-.4],[5.2,.45,-.6],[5.2,1.2,-.95]],.11,{bend:.25})}
   { // manifold and nozzles
    const r=s.part('fumRing',5.2,2.55,-.95);r.ring(['stainless',{}],1.3,.075,0,0,0,{axis:'z',thin:12,seg:64});H.spray=[];const sm=new T.MeshBasicMaterial({color:'#7db9ff',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});for(let i=0;i<8;i++){const a=i*PI/4+PI/8,x=Math.cos(a)*1.05,y=Math.sin(a)*1.05;r.tube(['stainless',{}],[[Math.cos(a)*1.3,Math.sin(a)*1.3,0],[x,y,0],[x,y,.22]],.05,{bend:.1});r.cyl(['steel',{color:'#8b8f8e'}],.1,.14,x,y,.26,{axis:'z',seg:18});const q=r.at(x,y,.33);keep(q);const c=q.add(new T.ConeGeometry(.2,1,24,1,true).rotateX(-PI/2).translate(0,0,.5),sm);c.castShadow=false;c.raycast=()=>{};H.spray.push(q.group)}r.box(frame,.16,1.1,.16,0,-1.95,-.1,{r:.03});r.box(frame,1.2,.1,.9,0,-2.5,.1,{r:.03})}
   { const q=s.part('fumThrust',.6,0,.5);q.box(['powder',{color:'#59656d'}],1.1,.5,1.2,0,.25,0,{r:.08});q.lathe(['powder',{color:'#3a444b'}],[[0,.12],[.5,.12,.03],[.5,-.12,.03],[0,-.12]],0,.35,0,{rot:[0,0,PI/2],seg:44});const l=q.at(0,.35,0);H.tl=keep(l);l.box(steel,.1,1.15,.12,0,.55,0,{r:.03});l.cyl(['plastic',{color:'#1b1f22'}],.13,.42,0,1.16,0,{axis:'x',seg:28,bevel:.05});plate(q,'THRUST LEVER',.9,.16,0,.2,.61,{bg:'#e8ebe8'})}}
 },{scale:1});
 H.jarSpot=i=>V([1.75,2.75,3.75,4.75][i],Y0+1.2,-.4);

 /* ---------- the model ---------- */
 const mat=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler();let rig=null,ticking=false,rpm=0,egt=900,flow=0,map=29.9,phase=0,surge=0,leak=0;
 /** What the carburetor does with the throttle, the mixture and the air it gets. */
 function flow1(){
  const cold=.15+.85*Math.pow(clamp(st.thr,0,1),.8),W=cold*(1-.32*st.ice)*(1-.12*st.heat),pull=smooth((cold-.27)/.06),m=clamp((st.mix-.1)/.9,0,1);
  const main=.095*m*pull*(1+(FACTS.level-st.level)*1.3)*(1+.1*st.heat),idle=(1-pull)*(.062+.06*st.idle)*clamp(m*1.2,0,1),fa=main+idle;
  return{W,main:st.run?main:0,idle:st.run?idle:0,fa,go:st.run&&st.ign&&power(fa)>.05}}
 H.flow=flow1;
 function numbers(dt){const f=flow1(),lean=surge>0&&st.pumpBad?.75*surge:0,fa=f.fa*(1-lean),p=power(fa),goal=f.go?FACTS.max*Math.pow(f.W,.7)*Math.cbrt(Math.max(p,.02))+(st.thr<.05?-20:0):0,k=dt?Math.min(1,dt*(goal<rpm?2.2:2.6)):1;
  rpm+=(goal-rpm)*k;egt+=((f.go?egtOf(fa):850)-egt)*(dt?Math.min(1,dt*7):1);const w=rpm>60?f.W:0;map+=((rpm>60?29.4-19*(1-f.W):29.9)-map)*(dt?Math.min(1,dt*5):1);flow+=((rpm>60?f.W*(f.main+f.idle)/.095*14:0)-flow)*(dt?Math.min(1,dt*6):1);
  H.rpm=Math.round(rpm/10)*10;H.egt=Math.round(egt/5)*5;H.ratio=f.fa>0?1/f.fa:0;H.rich=f.fa>1/15;H.rough=f.go&&(p<.86||st.ice>.25&&st.heat>.5);H.flowNow=flow;H.mapNow=map;
  const j=H.rough&&dt?(Math.random()-.5)*70:0;H.gR(rpm+j);H.gE(egt);H.gM(map+j/60);H.gF(flow);H.carbG.position.x=CX+(H.rough&&dt?(Math.random()-.5)*.012:0);return{...f,w}}
 /** Put the valves where the state says. */
 function pose(){
  const a=mix(5,80,st.thr)*PI/180;H.fly.rotation.z=a;H.lever.rotation.z=a-5*PI/180;H.piston.position.y=2.42-.42*st.thr;H.mixV.position.y=1.7+.11*st.mix;H.mixV.rotation.y=st.mix*1.2;H.door.rotation.z=mix(-.62,.62,st.heat);
  const y=TIP-st.level*INCH;H.fuel.scale.y=y-1.75;H.float.position.y=y+.02;H.arm.rotation.z=Math.atan2(2.86-y-.05,.78)*.9;H.needle.position.y=2.93-(flow>.3?.03:0)-(y<2.4?.03:0);
  const run=flow1().main>.004,k=clamp((Math.min(y,TIP)-1.55)/(TIP-1.55),.05,1);H.nozFuel.scale.y=run?1:k;H.nozFuel.visible=st.mix>.02||!st.run;H.idleFuel.visible=flow1().idle>.004;
  H.kH.position.z=.2+.42*st.heat;H.kT.position.z=.2+.42*(1-st.thr);H.kM.position.z=.2+.42*(1-st.mix);H.key.rotation.z=st.ign?-55*PI/180:60*PI/180;
  H.iceG.visible=st.ice>.01;if(H.iceG.visible){H.iceL.forEach((l,i)=>{const s=l[3]*clamp(st.ice*1.5-(i%7)*.06,.001,1.2);e3.set(l[4],l[4],0);q4.setFromEuler(e3);mat.compose(V(l[0],l[1],l[2]),q4,V(s,s*.8,s));H.ice.setMatrixAt(i,mat)});H.ice.instanceMatrix.needsUpdate=true}
  H.airM.color.set(st.heat>.5?'#ffb070':'#dff3ff')}
 const seed=(()=>{const r=Rig.rng(3);return Array.from({length:240},()=>[r(),r()*2-1,r(),r()])})();
 const pathY=u=>{const y=-.55+u*5.7;return y};
 const put=(o,i,x,y,z)=>{mat.makeTranslation(x,y,z);o.setMatrixAt(i,mat)};
 /** Air dots go in through the filter or the hot duct, up through the barrel and past the throttle. */
 const at=[];
 function dotsAt(dt,f){
  const go=f.w>0;for(let i=0;i<130;i++){const s=seed[i];if(at[i]===undefined)at[i]=s[0]*5.7;const y0=at[i]-.5,R=y0>1.1?bore(y0):.75;if(go)at[i]+=dt*(.35+f.w*1.6)*(.4/(R*R));if(at[i]>5.55)at[i]=0;const a=at[i]-.5;
   if(!go){put(H.air,i,0,-9,0);continue}
   const side=st.heat>.5?1:-1;let x,y,z=-.06-s[2]*.45;if(a<.95){const t=clamp((a+.5)/1.45,0,1),e=t*t;x=mix(side*1.35,s[1]*.62,e);y=mix(.35+s[3]*.45,.95,e)}else{y=a;const r=bore(y)*.9,g=Math.exp(-Math.pow((y-3.75)/.22,2))*(1-smooth(st.thr*1.15));x=mix(s[1]*r,Math.sign(s[1])*.6,g);z*=r/.62;z=-Math.min(-z,Math.sqrt(Math.max(0,r*r-x*x)))-.02}put(H.air,i,x,y,z)}
  H.air.instanceMatrix.needsUpdate=true;phase+=dt;
  const nM=f.w>0?Math.round(clamp(f.main*f.W*560,f.main>.004?8:0,46)):0,nI=f.w>0&&f.idle>.004?14:0,nS=surge>0&&!st.pumpBad?22:0;let i=0;
  for(let n=0;n<nM;n++,i++){const s=seed[i+130],u=(phase*(.5+f.W)+s[0])%1,y=2.58+u*2.45,r=bore(y)*.86,g=Math.exp(-Math.pow((y-3.75)/.2,2))*(1-smooth(st.thr*1.15));put(H.mist,i,mix(s[1]*r*smooth(u*2.4+.05),Math.sign(s[1])*.6,g),y,-.04-s[2]*.3*u)}
  for(let n=0;n<nI;n++,i++){const s=seed[i+130],u=(phase*.7+s[0])%1;put(H.mist,i,.6-smooth(u*1.3)*(.45+.5*s[2]),3.86+u*1.2,-.04-s[2]*.2)}
  for(let n=0;n<nS;n++,i++){const s=seed[(i+130)%240],u=(phase*1.6+s[0])%1;put(H.mist,i,.27-u*.3+s[1]*.2*u,2.86+u*2.1,-.04-s[2]*.2)}
  const drip=TIP-st.level*INCH>TIP+.002?12:0;for(let n=0;n<drip;n++,i++){const s=seed[i+130],u=(phase*.8+s[0])%1;if(i<90)put(H.mist,i,-.03+s[1]*.05,2.55-u*u*2.42,-.02)}
  for(;i<90;i++)put(H.mist,i,0,-9,0);H.mist.instanceMatrix.needsUpdate=true;
  for(let n=0;n<16;n++){const u=(n/16+phase*.5*(f.main*12))%1;if(f.w>0&&f.main>.004){if(u<.38)put(H.run,n,mix(1.72,.98,u/.38),1.55,.0);else{const t=(u-.38)/.62;put(H.run,n,mix(.95,0,t),mix(1.55,2.55,t),.03)}}else put(H.run,n,0,-9,0)}H.run.instanceMatrix.needsUpdate=true}
 function tick(dt){dt=Math.min(dt,.05);if(H.where!=='carb'){ticking=false;return false}if(st.iceTo!==undefined){st.ice+=clamp(st.iceTo-st.ice,-dt*st.iceRate,dt*st.iceRate)}if(surge>0)surge=Math.max(0,surge-dt*.55);const f=numbers(dt);pose();dotsAt(dt,f);
  const busy=st.run&&(st.ign&&f.go||rpm>5)||Math.abs(st.ice-(st.iceTo??st.ice))>.001||TIP-st.level*INCH>TIP+.002;if(!busy&&egt<860){rpm=0;numbers(0);dotsAt(0,{w:0,main:0,idle:0,W:0});ticking=false;return false}}
 const wake=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking&&H.where==='carb'){ticking=true;r.tick(tick)}r.wake(300)};
 const shade=()=>(rig||Rig.current?.rig)?.shade();
 H.set=o=>{if(o.thr!==undefined&&o.snap)surge=1;Object.assign(st,o);pose();shade();wake()};
 H.level=v=>H.set({level:v});
 /** The idle screw, in turns out from closed. It sets how far the engine speeds up on the way to cutoff. */
 H.screw=v=>{st.idle=v/3;H.turns=v;H.rise=Math.round(Math.max(0,(v/3-.35)*150));H.idleScrew.rotation.x=v*2*PI;H.trace.set({rise:H.rise});H.set({})};
 H.traceTo=t=>H.trace.set({rise:H.rise,to:t});
 /** Pounds of air for one pound of fuel, and what is left when it has burned. */
 H.burn=v=>{H.air15=v;H.airL.set({t:v.toFixed(1)+' lb'});H.bag.scale.setScalar(.34*Math.cbrt(v));const f=v<15?Math.round((1-v/15)*30):0,a=v>15?Math.round((v-15)/15*30):0;for(let i=0;i<30;i++){const p=H.spot[i],q=H.spot[i+30];put(H.leftF,i,p[0],i<f?p[1]:-9,p[2]);put(H.leftA,i,q[0],i<a?q[1]:-9,q[2])}H.leftF.instanceMatrix.needsUpdate=H.leftA.instanceMatrix.needsUpdate=true;H.leftOver=[f,a];const t=clamp(1-Math.abs(v-15)/7,.15,1);H.flame.scale.set(.75+.55*t,1.1+.7*t,.75+.55*t);H.flameM.color.set(v<14?'#ff9a3a':v>16?'#4a6cff':'#8fc4ff');H.flameM.opacity=v>16?.035:.05+.09*t;shade();(rig||Rig.current?.rig)?.wake(200)};
 /** Fill the jars. list: how full each one is, 0 to 1. on: the streams run. */
 H.jars=(list,on)=>{list.forEach((v,i)=>{H.jar[i].scale.y=Math.max(.004,v*1.3);H.jar[i].visible=v>.003;H.str[i].visible=!!on;H.str[i].scale.y=2.0-.075-v*1.3;H.str[i].scale.x=H.str[i].scale.z=i===st.bad?.45:1});shade();(rig||Rig.current?.rig)?.wake(200)};
 H.fadec=(o={})=>{Object.assign(st,o);H.tl.rotation.x=mix(.55,-.55,st.lev);H.mv.position.x=3.5+mix(-.12,.2,st.lev);H.spray.forEach(q=>{q.visible=!st.off;const s=mix(.45,1.15,st.lev);q.scale.set(s,s,s)});H.lamp.forEach((m,i)=>{const on=st.chan===i,bad=st.dead===i;m.emissive.set(bad?'#ff2a1a':'#2bff6a');m.emissiveIntensity=bad?1.6:on?1.6:.12});shade();(rig||Rig.current?.rig)?.wake(200)};
 /* the bonding wire */
 H.bondSpots=()=>({bCan:V(3.12,Y0+.62,-.4),bFunnel:V(2.86,Y0+1.1,-.36),bMat:V(3.6,Y0+.1,.45)});
 H.lead=()=>{const v=H.clip.visible;H.wire.visible=v;if(!v)return;H.group.updateWorldMatrix(true,true);H.clip.updateWorldMatrix(true,true);const m=H.wire.children.find(c=>c.isMesh),a=V(2.76,Y0+1.4,-.5),b=H.clip.localToWorld(V(.4,0,0)),mid=a.clone().lerp(b,.5);mid.y=Math.max(Y0+.12,Math.min(a.y,b.y)-.25);mid.x+=.35;const old=m.geometry;m.geometry=form.tube([a,a.clone().add(V(.22,.02,0)),mid,b],.03,{soft:true,seg:6,steps:36});m.position.set(0,0,0);if(old.userData.mine)old.dispose();m.geometry.userData.mine=true;shade()};
 H.clipAt=k=>{H.clip.rotation.set(0,k==='bCan'?-.3:0,k==='bMat'?.1:0);H.lead()};
 H.attach=r=>{rig=r;r.world.attach(H.clip)};
 /** One known state. carb: thr, mix, heat, ice, level, idle, run, ign, screw, trace, pumpBad. burn: air. inj: jars, on, bad, gph, stain. bond. fadec: lev, chan, dead. */
 H.scene=(name,o={})=>{for(const k in st)delete st[k];Object.assign(st,{thr:.7,mix:1,heat:0,ice:0,level:FACTS.level,idle:.5,run:false,ign:true,lev:.3,chan:0,dead:-1,bad:-1},o);H.where=name;S.only(name);surge=0;H.turns=1.5;H.rise=22;
  H.traceG.visible=!!o.trace;H.clip.visible=false;H.wire.visible=false;H.stain.visible=!!o.stain;H.drain.visible=false;H.cock.rotation.z=PI/2;
  if(name==='carb'){if(o.screw!==undefined)H.screw(o.screw);rpm=0;egt=850;const f=numbers(0);pose();dotsAt(.02,{...f,w:f.go?f.W:0});wake()}
  if(name==='burn')H.burn(o.air??8);
  if(name==='inj'){H.jars(o.jars||[0,0,0,0],o.on);H.gI(o.gph??0)}
  if(name==='bond'){H.clip.visible=true;H.clip.position.set(3.9,Y0+1.75,.1);H.clip.rotation.set(0,0,0);H.lead()}
  if(name==='fadec')H.fadec();shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 fumBody:['Barrel','All the air for the engine goes up through it.'],fumVenturi:['Venturi','The narrow part. Air speeds up here and its pressure drops.'],fumBowl:['Float bowl','It holds a small supply of fuel.'],fumCover:['Bowl cover','It closes the bowl. A vent lets outside air press on the fuel.'],fumFuel:['Fuel in the bowl','The float holds it at one level.'],fumFloat:['Float','It rides on the fuel and works the needle valve.'],fumNeedle:['Float needle valve','It closes when the fuel is high enough.'],fumInlet:['Fuel inlet','Fuel comes in here.'],
 fumPassage:['Fuel passage','It leads from the bowl to the nozzle.'],fumJet:['Main jet','A brass plug with a hole of an exact size.'],fumNozzle:['Main nozzle','Fuel leaves it in the narrow part of the barrel.'],fumIdlePass:['Idle passage','A small fuel passage in the wall.'],fumIdleJet:['Idle jet','Small holes at the edge of the throttle.'],fumIdleScrew:['Idle mixture screw','It sets the fuel for idling.'],fumPump:['Accelerator pump','A small piston that moves with the throttle.'],fumMixValve:['Mixture valve','It opens and closes the way from the bowl to the jet.'],fumButterfly:['Throttle valve','A round plate that turns and lets more or less air pass.'],fumThrLever:['Throttle lever','It turns the throttle valve.'],
 fumIce:['Ice','Frozen water from the air.'],fumAirBox:['Air box','Air collects here before the carburetor.'],fumFilter:['Air filter','Cold air comes in here, clean.'],fumHotDuct:['Hot air hose','Warm air from around the exhaust.'],fumHeatDoor:['Heat door','It chooses cold air or hot air.'],
 fumPanel:['Panel','Gauges and controls.'],fumTach:['Tachometer','Engine speed in turns per minute.'],fumEgt:['EGT gauge','Exhaust gas temperature.'],fumMap:['Manifold pressure gauge','The pressure between the throttle and the cylinders.'],fumFlow:['Fuel flow gauge','Gallons an hour.'],fumKnobHeat:['Carburetor heat','Pull it for hot air.'],fumKnobThr:['Throttle','Push it in for more power.'],fumKnobMix:['Mixture','In is rich. All the way out is idle cutoff.'],fumKey:['Ignition switch','It turns the magnetos on and off.'],fumTrace:['Screen','It draws the engine speed.'],
 fumFuelScale:['Fuel on a scale','One pound.'],fumAirScale:['Scale under the air','It weighs the air.'],fumAirBag:['Air','Air has weight too.'],fumChamber:['Glass chamber','It shows what did not burn.'],
 fumStand:['Test stand','It holds the parts.'],fumRail:['Nozzle rail','It holds the four nozzles.'],fumServo:['Fuel injector servo','It measures the air and meters the fuel for all cylinders.'],fumHose:['Fuel hose','It brings the metered fuel to the divider.'],fumDivider:['Flow divider','It splits the fuel and shuts the lines at cutoff.'],fumFlowInj:['Fuel flow gauge','It feels the pressure at the divider.'],fumGaugeLine:['Gauge line','It joins the gauge to the divider.'],fumClamp:['Line clamp','A cushion that keeps the line from shaking.'],fumStain:['Blue stain','Dye that stays when fuel dries.'],
 ...Object.fromEntries([1,2,3,4].flatMap(i=>[['fumLine'+i,['Fuel line '+i,'A thin steel tube to one nozzle.']],['fumNut'+i,['Nut at the divider, line '+i,'It joins line '+i+' to the divider.']],['fumNoz'+i,['Nozzle '+i,'It sprays into the intake port of cylinder '+i+'.']],['fumJar'+i,['Jar '+i,'It catches the fuel of nozzle '+i+'.']]])),
 fumClosed:['Carburetor','Closed, as it comes off an engine.'],fumDrainStand:['Stand','It holds the carburetor.'],fumDrain:['Drain valve','Fuel from the bowl leaves here.'],fumMat:['Rubber mat','Rubber does not carry a charge away.'],fumCan:['Metal can','A steel safety can for gasoline.'],fumFunnel:['Plastic funnel','Plastic does not carry a charge away.'],fumExt:['Fire extinguisher','Class B, for burning liquids.'],fumClampA:['First clamp','One end of the bonding wire.'],fumClip:['Bonding clip','The free end of the bonding wire.'],fumWire:['Bonding wire','Metal joined to metal, so no spark can jump.'],
 fumEec:['Engine computer','Two separate computers in one box.'],fumHarness:['Wires','Blue for channel A, green for channel B.'],fumFmu:['Fuel metering unit','It holds the metering valve.'],fumMeterValve:['Metering valve','It opens as far as the computer tells it.'],fumFuelPipe:['Fuel pipe','Fuel from the engine pump, and on to the nozzles.'],fumRing:['Fuel manifold','It feeds the nozzles around the burner.'],fumThrust:['Thrust lever','It sends an electric signal. No cable goes to the fuel valve.']});
})();
