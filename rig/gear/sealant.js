/* The models for the lesson "Sealant and electrical bonding": a sealed joint cut open, three sealant kits, cleaning things, a scale, a shop thermometer, three ways to spread, a sealant gun at a seam, fillets cut open, a seam with a void, a control surface with bonding jumpers, a pad for a jumper and a bonding meter.
   Rig.Gear.sealant() gives H. H.scene(name,how) puts one scene on the bench in a known state.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,{TOP,TIN,text,live,bench,stations,smooth}=Rig.Kit,G=Rig.Gear||(Rig.Gear={});
const CLEAN={dirt:[0,0,0,0],grain:[10,.004,.04,.02]},SKIN=['aluminum',{color:'#b4bec5',rough:.38,...CLEAN}],BARE=['aluminum',{color:'#e6ebee',rough:.3,...CLEAN}],PRIMER=['paint',{color:'#93a03f',rough:.6,...CLEAN}],WHITE=['gloss',{color:'#dfe4e6',...CLEAN}],WING=['gloss',{color:'#7f95a3',...CLEAN}],SEAL=['rubber',{color:'#8d5b3c',rough:.42}],BASE=['plastic',{color:'#e9e1cf',rough:.5}],ACC=['plastic',{color:'#2b1d17',rough:.4}],TAPE=['cloth',{color:'#d8c23f'}],DARK=['steel',{color:'#4c555c',rough:.42}],STEEL=['steel',{color:'#b9c1c7',rough:.32}],CAD=['steel',{color:'#cbb56a',rough:.36}],BLUE=['powder',{color:'#2c5c86'}],GREY=['aluminum',{color:'#59656d'}];
/** The cross section of a fillet: w wide, h high, u runs away from the edge of the upper sheet. sag 0 is flat, 1 is deep. */
const curve=(w,h,sag=.5,cx=0)=>{const p=[[0,0]];for(let i=0;i<=16;i++){const t=i/16,b=1-t;p.push([w*t+cx*0,h*(b-sag*1.1*b*t)])}return p};
/** A fillet that runs along x. It starts at z=0 and comes toward you. */
const bead=(k,m,w,h,len,x,y,z,sag)=>k.plate(m,curve(w,h,sag).map(p=>[-p[0],p[1]]),len,x,y,z,{rot:[0,PI/2,0],bevel:.004});
/** A tinned copper braid with a lug on each end. */
function jumper(k,a,b,sagTo,o={}){const n=k.group;k.tube(TIN,[a,...sagTo,b],o.r||.075,{soft:true,seg:14});return n}
function lug(k,x,y,z,yaw){const q=k.at(x,y,z,[0,yaw,0]);q.plate(TIN,[[-.2,-.2,.19],[.2,-.2,.19],[.2,.12,.06],[.1,.44,.03],[-.1,.44,.03],[-.2,.12,.06]],.045,0,0,0,{rot:[-PI/2,0,0],bevel:.01});q.cyl(TIN,.1,.3,0,.05,-.5,{axis:'z',seg:20,bevel:.02});return q}
const bolt=(k,x,y,z,s=1)=>{k.cyl(CAD,.2*s,.03*s,x,y+.015*s,z,{seg:32,bevel:.006});k.cyl(CAD,.13*s,.1*s,x,y+.08*s,z,{seg:6,bevel:.015});k.cyl(CAD,.07*s,.05*s,x,y+.15*s,z,{seg:18,bevel:.01})};
/** A sealant gun. The nozzle tip is at y=0, the barrel goes up and the grip goes to +x. */
function sealGun(k){k.lathe(['plastic',{color:'#e6e8e6'}],[[0,1.75],[.2,1.75],[.2,1.35,.03],[.13,1.2,.05],[.05,.02,.01],[0,0]],0,0,0,{seg:32});k.lathe(DARK,[[0,1.95],[.48,1.95,.05],[.48,1.68,.05],[.2,1.6,.04],[0,1.6]],0,0,0,{seg:44});k.lathe(['aluminum',{color:'#c4ccd1',rough:.3}],[[0,5],[.44,5,.03],[.44,1.95,.03],[0,1.95]],0,0,0,{seg:44});k.lathe(DARK,[[0,5.45],[.4,5.45,.06],[.5,5.3,.05],[.5,4.95,.05],[0,4.95]],0,0,0,{seg:44});
 k.cyl('steel',.06,2,0,6.3,0,{seg:18,bevel:.02});k.tube('steel',[V(0,7.25,0),V(0,7.5,0),V(.18,7.6,0),V(.32,7.45,0)],.06,{soft:true,seg:12});
 const g=k.at(.25,5.25,0);g.plate(DARK,[[0,-.28,.05],[.35,-.3,.1],[2.1,.12,.14],[2.1,.5,.16],[.3,.34,.1],[0,.3,.05]],.42,0,0,0,{bevel:.08});g.plate(STEEL,[[.15,-.42,.04],[.4,-.55,.08],[1.6,-.62,.1],[1.62,-.5,.05],[.5,-.36,.08],[.2,-.24,.04]],.2,0,0,0,{bevel:.03});return k}

G.sealant=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);
  const label=(s,words,x,z,w=1.5,y=.012,h=.5)=>s.print(Rig.print(Math.round(w*220),Math.round(h*220),(g,W,q)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,W,q);text(g,words,W/2,q/2+4,q*.56,'#16212b',{a:'center',w:800})}),w,h,x,y,z,[-PI/2,0,0]);
  const card=(s,name,x,y,z,w,h,draw)=>{const c=s.part(name,x,y,z,[-.2,0,0]);c.box('paper',w,h,.05,0,0,0,{r:.02});c.print(Rig.print(Math.round(w*250),Math.round(h*250),(g,W,q)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,W,q);draw(g,W,q)}),w-.08,h-.06,0,0,.03);c.box(GREY,w*.5,.12,.6,0,-h/2-.02,-.1,{r:.04});return c};

  { // the sealed joint, cut open
   const s=st('jointSet',0,.55,.1),t=.34,D=3;for(const x of [-3.2,3.2])s.box(GREY,.6,.56,2.4,x,-.27,-.2,{r:.05});
   const lo=s.part('jLow');lo.box(SKIN,8.6,t,D,0,t/2,0,{r:.01});lo.box(PRIMER,8.58,.02,D-.02,0,t+.008,0,{r:.004});const f=.13,y1=t+.02+f;
   s.part('jFay').box(SEAL,5,f,D-.004,-1.8,t+.02+f/2,0,{r:.01});
   const up=s.part('jUp');up.box(SKIN,5,t,D,-1.8,y1+t/2,0,{r:.01});up.box(PRIMER,4.98,.02,D-.02,-1.8,y1+t+.008,0,{r:.004});
   s.part('jFillet').plate(SEAL,curve(1.05,f+t+.06,.42),D-.002,.7,t+.02,0,{bevel:.004});
   const c=s.part('jCap',-2.3,y1+t+.02,.2);c.lathe(SEAL,[[0,.62],[.4,.6,.2],[.78,.12,.25],[.95,0,.02],[0,0]],0,0,0,{seg:56});
   const b=s.part('jBare',-.35,y1+t+.02,.2);b.lathe(STEEL,[[0,.24],[.32,.24,.12],[.52,.06,.06],[.52,0],[0,0]],0,0,0,{seg:44})}

  { // three sealant kits
   const s=st('kitsSet',0,0,-.1),info=[['kitHalf',-2.6,'B-1/2','1/2 HOUR','10 / 2027'],['kitOld',0,'B-2','2 HOURS','01 / 2027'],['kitGood',2.6,'B-2','2 HOURS','09 / 2027']];
   s.box(['wood',{axis:'x',color:'#b98d58'}],7.6,.4,1.9,0,.2,0,{r:.06});
   info.forEach(([n,x,c,a,e],i)=>{const p=s.part(n,x,.32,0);p.lathe(['plastic',{color:'#e7e9e4',rough:.4}],[[0,3.2],[.78,3.2,.06],[.78,.0,.05],[0,0]],0,0,0,{seg:56});p.lathe(['plastic',{color:'#2f6f9f'}],[[0,3.95],[.16,3.95,.05],[.2,3.5,.04],[.36,3.42,.05],[.36,3.2,.02],[0,3.2]],0,0,0,{seg:36});
    p.add(new T.CylinderGeometry(.792,.792,2.3,48,1,true,-1.05,2.1),Rig.print(700,960,(g,w,h)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,h);g.fillStyle='#7c4a2f';g.fillRect(0,0,w,150);text(g,'SEALANT',w/2,80,92,'#fff',{a:'center',w:800});text(g,'Training kit '+(i+1),w/2,205,54,'#5b6770',{a:'center'});text(g,c,w/2,335,170,'#16212b',{a:'center',w:800});text(g,'APPLICATION TIME',w/2,480,46,'#5b6770',{a:'center'});text(g,a,w/2,560,92,'#16212b',{a:'center',w:800});g.fillStyle='#16212b';g.fillRect(60,640,w-120,4);text(g,'USE BEFORE',w/2,710,46,'#5b6770',{a:'center'});text(g,e,w/2,795,96,'#16212b',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,905,36,'#5b6770',{a:'center'})}),0,1.6,0)});
   card(s,'jobCard',0,.72,1.9,4.4,1.3,(g,w,h)=>{text(g,'JOB CARD',40,50,44,'#5b6770');text(g,'Today: 03 / 2027',40,135,72,'#16212b',{w:800});text(g,'Work with sealant: 75 minutes',40,235,60,'#16212b',{w:800});text(g,'Designed by J. A. Orcutt',w-40,50,34,'#5b6770',{a:'right'})})}

  { // things for cleaning
   const s=st('cleanSet',0,0,0);const p=s.part('cPanel');p.box(PRIMER,9.4,.08,2.4,0,.05,-1.55,{r:.02});p.box(SKIN,9.4,.1,1.1,0,.14,-2.2,{r:.02});
   const c=s.part('cCan',-3.5,0,.7);c.lathe(['gloss',{color:'#b5161c'}],[[0,2.35],[.25,2.35,.03],[.3,1.95,.05],[.82,1.6,.2],[.82,.0,.06],[0,0]],0,0,0,{seg:56});c.cyl(['brass'],.27,.26,0,2.45,0,{seg:32,bevel:.04});c.tube('steel',[V(-.7,1.6,0),V(-.75,2.3,0),V(0,2.75,0),V(.75,2.3,0),V(.7,1.6,0)],.05,{soft:true,seg:10});c.add(new T.CylinderGeometry(.832,.832,1.1,40,1,true,-.9,1.8),Rig.print(560,400,(g,w,h)=>{g.fillStyle='#f4d03a';g.fillRect(0,0,w,h);text(g,'SOLVENT',w/2,110,104,'#16212b',{a:'center',w:800});text(g,'FLAMMABLE',w/2,220,72,'#b5161c',{a:'center',w:800});text(g,'Read the data sheet',w/2,320,48,'#16212b',{a:'center'})}),0,.82,0);
   const cloth=(n,x,z,wet)=>{const q=s.part(n,x,0,z,[0,wet?.15:-.12,0]);for(let i=0;i<4;i++)q.box(['cloth',{color:wet?'#d9d4c4':'#f3f0e6'}],1.75-.03*i,.09,1.35-.04*i,0,.06+.085*i,0,{r:.04,rot:[0,.02*i,0]});if(wet)q.add(new T.CircleGeometry(.5,40),['cloth',{color:'#9d9785'}],0,.385,0,[-PI/2,0,0])};
   cloth('cWet',-1.2,.85,true);cloth('cDry',1.15,.85,false);
   const t=s.part('cTape',3.4,.22,.8);t.sleeve(['cloth',{color:'#d8c23f'}],.82,.42,.32,0,0,0,{seg:56,bevel:.02});t.sleeve(['paper',{color:'#c9b48c'}],.5,.43,.06,0,0,0,{seg:44,bevel:.01});t.box(TAPE,.9,.42,.02,.45,0,.815,{r:.005});
   label(s,'Solvent',-3.5,2.3,1.7);label(s,'Cloth 1',-1.2,2.3,1.6);label(s,'Cloth 2',1.15,2.3,1.6);label(s,'Tape',3.4,2.3,1.4)}

  { // the scale and the cup
   const s=st('scaleSet',0,0,.1),b=s.part('scale');b.box(['plastic',{color:'#d5dadd'}],4.4,.62,4,0,.33,.2,{r:.16,s:5});b.cyl(STEEL,1.35,.1,0,.74,-.35,{seg:72,bevel:.03});b.cyl(DARK,.4,.1,0,.67,-.35,{seg:30});
   const scr=live(720,220,(g,w,h,q)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,w,h);text(g,'ADDED',34,46,38,'#7fa895');text(g,(q.v??0).toFixed(1),w-120,h/2+12,150,'#8df0b4',{a:'right',w:800});text(g,'g',w-100,h/2+40,84,'#8df0b4')},{glow:.55});b.print(scr.m,2.5,.76,-.4,.665,1.62,[-PI/2+.0,0,0]);b.cyl(['plastic',{color:'#2f6f9f'}],.2,.07,1.5,.66,1.62,{seg:28,bevel:.02});
   const c=s.part('cup',0,.79,-.35);c.lathe(['glass',{color:'#eef4f6',side:2}],[[1.0,1.7,.02],[.8,0,.05],[0,0]],0,0,0,{seg:56});{const q=s.part('cupBase',0,.79,-.35);q.group.userData.keep=true;H.cupBase=q.group;q.lathe(BASE,[[0,.62],[.84,.62,.02],[.77,.03,.05],[0,.03]],0,0,0,{seg:56});const m=s.part('cupMix',0,.79,-.35);m.group.userData.keep=true;H.cupMix=m.group;m.lathe(SEAL,[[0,.62],[.84,.62,.02],[.77,.03,.05],[0,.03]],0,0,0,{seg:56})}
   const a=s.part('accel',0,1.41,-.35);a.group.userData.keep=true;H.acc=a.group;a.lathe(ACC,[[0,.2],[.3,.16,.1],[.5,.0,.02],[0,0]],0,0,0,{seg:44});a.lathe(ACC,[[0,.34],[.14,.24,.08],[.24,.1,.02],[0,.1]],.05,0,.02,{seg:30});
   const mx=live(512,512,(g,w,h,q)=>{const t=q.t??0;g.fillStyle=t>=1?'#8d5b3c':'#e9e1cf';g.fillRect(0,0,w,h);if(t<1){const lerp=(a,b,t)=>Math.round(a+(b-a)*t),col=(r,g2,b)=>`rgb(${lerp(r,141,t)},${lerp(g2,91,t)},${lerp(b,60,t)})`;g.fillStyle=col(233,225,207);g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<5;i++){g.strokeStyle=col(43,29,23);g.lineWidth=26+t*30;g.beginPath();for(let a=0;a<=60;a++){const f=a/60*(2+t*5)*PI+i*1.26,r=20+a/60*220;g[a?'lineTo':'moveTo'](w/2+Math.cos(f)*r,h/2+Math.sin(f)*r)}g.stroke()}}});
   const m=s.part('mixTop',0,1.425,-.35);m.group.userData.keep=true;H.mixTop=m.group;m.add(new T.CircleGeometry(.835,56),mx.m,0,0,0,[-PI/2,0,0]);
   const sp=s.part('spatula',0,1.2,-.35,[0,0,.4]);sp.group.userData.keep=true;H.spat=sp.group;sp.box(['plastic',{color:'#f2f0ea'}],.34,3.1,.07,0,1.45,0,{r:.03});
   const tb=s.part('accTube',3.4,.36,.6,[0,.3,PI/2]);tb.lathe(['plastic',{color:'#2f6f9f'}],[[0,1.3],[.14,1.3,.04],[.14,1.05,.03],[.36,.95,.06],[.36,-1.1,.05],[0,-1.1]],0,0,0,{seg:40});
   H.add=v=>{H.grams=v;scr.set({v});H.acc.visible=v>0;const q=Math.cbrt(Math.max(v,.01)/5);H.acc.scale.set(q,q,q);Rig.current?.rig.shade()};H.mix=t=>{H.mixTop.visible=t>0;H.acc.visible=t<=0&&H.grams>0;H.spat.visible=t>0;mx.set({t});H.cupBase.visible=t<.7;H.cupMix.visible=t>=.7;const a=t*22;H.spat.position.set(Math.cos(a)*.35,1.2+TOP*0,-.35+Math.sin(a)*.35);Rig.current?.rig.shade()}}

  { // the shop thermometer and the timer
   const s=st('clockSet',0,0,-.2),b=s.part('thermo',-1.75,1.75,0);b.box(['plastic',{color:'#e8ebec'}],2.9,3.1,.4,0,0,0,{r:.18,s:5});b.box(GREY,1.6,.16,1.3,0,-1.64,0,{r:.05});
   const th=live(640,680,(g,w,h,q)=>{g.fillStyle='#c9d3c2';g.fillRect(0,0,w,h);text(g,'SHOP AIR',40,70,56,'#3b453c');text(g,'93',w/2-20,260,280,'#16212b',{a:'center',w:800});text(g,'°F',w-60,190,100,'#16212b',{a:'right',w:800});g.fillStyle='#3b453c';g.fillRect(40,420,w-80,4);text(g,'HUMIDITY',40,490,56,'#3b453c');text(g,'50%',w-40,580,140,'#16212b',{a:'right',w:800})});b.print(th.m,2.45,2.6,0,0,.205);
   const t=s.part('timer',1.75,1.35,.2);t.box(['plastic',{color:'#27323a'}],3.1,2.3,.5,0,0,0,{r:.2,s:5});t.box(GREY,1.6,.16,1.3,0,-1.24,0,{r:.05});const tm=live(700,420,(g,w,h,q)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,w,h);const v=q.v??120;text(g,'WORK TIME',40,60,52,'#7fa895');text(g,`${Math.floor(v/60)}:${String(Math.round(v%60)).padStart(2,'0')}`,w/2,230,230,'#8df0b4',{a:'center',w:800});text(g,'HOURS : MINUTES',w/2,375,44,'#7fa895',{a:'center'})},{glow:.55});t.print(tm.m,2.7,1.62,0,.12,.255);for(const x of [-.7,0,.7])t.cyl(['plastic',{color:'#c33236'}],.17,.1,x,-.92,.25,{axis:'z',seg:28,bevel:.03});
   H.time=v=>{H.minutes=v;tm.set({v})};H.time(120)}

  { // three plates with sealant on them
   const s=st('spreadSet',0,0,0),W=2.7,D=3.1;H.lids={};
   [['spDots',-3.2],['spFull',0],['spRing',3.2]].forEach(([n,x],i)=>{const p=s.part(n,x,0,-.1);p.box(PRIMER,W,.14,D,0,.08,0,{r:.02});for(const a of [-1,1])for(const b of [-1,0,1])p.cyl(['plastic',{color:'#101315'}],.1,.006,a*.85,.153,b*1.05,{seg:22,bevel:.001});label(s,'ABC'[i],x,1.95,.6);
    if(i===0)for(const a of [-.8,0,.8])for(const b of [-1.1,-.37,.37,1.1])p.lathe(SEAL,[[0,.2],[.13,.16,.08],[.22,0],[0,0]],a*.55,.15,b*.9,{seg:26});
    if(i===2)p.tube(SEAL,[V(-1.05,.2,-1.25),V(1.05,.2,-1.25),V(1.05,.2,1.25),V(-1.05,.2,1.25),V(-1.05,.2,-1.25)],.09,{bend:.2,seg:14});
    if(i===1){p.box(SEAL,W-.12,.07,D-.12,0,.185,0,{r:.03});for(let j=0;j<11;j++)p.cyl(SEAL,.05,D-.3,-1.15+j*.23,.215,0,{axis:'z',seg:12,bevel:.02})}
    const l=s.part(n+'Lid',x,2,-.1);l.group.userData.keep=true;H.lids[n]=l.group;l.box(SKIN,W,.14,D,0,0,0,{r:.02});for(const a of [-1,1])for(const b of [-1,0,1])bolt(l,a*.85,.07,b*1.05,.9);
    const sq=s.part(n+'Out',x,.17,-.1);sq.group.userData.keep=true;H.lids[n+'Out']=sq.group;const run=(x0,z0,x1,z1)=>sq.tube(SEAL,[V(x0,.04,z0),V((x0+x1)/2,.045,(z0+z1)/2),V(x1,.04,z1)],.085,{soft:true,seg:14});const w=W/2+.02,d=D/2+.02;if(i===1){run(-w,d,w,d);run(-w,-d,w,-d);run(w,-d,w,d);run(-w,-d,-w,d)}if(i===0){run(-.75,d,-.35,d);run(w,.2,w,.55)}})
   H.close=t=>{for(const n of ['spDots','spFull','spRing']){H.lids[n].visible=t>0;H.lids[n].position.y=mix(2.2,.31,smooth(Math.min(t/.7,1)));const o=H.lids[n+'Out'];o.visible=t>.7;const q=smooth((t-.7)/.3);o.scale.set(mix(.97,1,q),1,mix(.97,1,q))}Rig.current?.rig.shade()}}

  { // the sealant gun at a seam
   const s=st('seamSet',0,0,.2),p=s.part('seamPanel');p.box(PRIMER,10,.16,4,0,.08,0,{r:.02});p.box(SKIN,10,.32,2,0,.32,-1,{r:.01});p.box(TAPE,10,.012,.45,0,.167,.8,{r:.003});p.box(TAPE,10,.012,.45,0,.487,-.3,{r:.003});
   p.print(Rig.print(900,150,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=g.strokeStyle='#f4f1e6';g.lineWidth=12;g.beginPath();g.moveTo(w-20,h/2);g.lineTo(80,h/2);g.stroke();g.beginPath();g.moveTo(14,h/2);g.lineTo(90,h/2-40);g.lineTo(90,h/2+40);g.fill();g.clearRect(330,0,330,h);text(g,'TRAVEL',w/2+45,h/2+4,78,'#f4f1e6',{a:'center',w:800})},{transparent:true}),3.2,.53,-1.2,.17,1.5,[-PI/2,0,0]);
   const b=s.part('seamBead',4.2,.16,0);b.group.userData.keep=true;H.bead=b.group;bead(b,SEAL,.44,.4,1,-.5,0,0,.25);
   const push=s.part('seamPush',0,.2,.14);push.group.userData.keep=true;H.push=push.group;push.ball(SEAL,.24,-.05,.06,0,{seg:28});
   const g=s.part('sealGun',0,.26,.16);g.group.userData.keep=true;H.gun=g.group;const q=g.at();q.group.scale.setScalar(.72);sealGun(q);
   H.tilt=a=>{H.angle=a;H.gun.rotation.z=-(90-a)*PI/180;Rig.current?.rig.shade()};H.run=x=>{H.gun.position.x=x;H.push.position.x=x;H.bead.scale.x=4.2-x;Rig.current?.rig.shade()}}

  { // three fillets, cut open
   const s=st('filletSet',0,.3,.1);
   [['filHollow',-3.3],['filGood',0],['filThin',3.3]].forEach(([n,x],i)=>{const p=s.part(n,x);const W=2.7,D=2.1;s.box(GREY,1.8,.3,1.3,x,-.16,0,{r:.04});p.box(PRIMER,W,.3,D,0,.15,0,{r:.01});p.box(SEAL,1.2,.07,D-.004,-.75,.335,0,{r:.004});p.box(SKIN,1.2,.5,D,-.75,.62,0,{r:.01});label(s,'ABC'[i],x,1.75,.6,-.285);
    const w=n==='filThin'?.42:1.05,h=n==='filThin'?.34:.62,c=curve(w,h,n==='filGood'?.36:n==='filThin'?.7:.1);
    if(n==='filHollow'){p.plate(SEAL,c,D-.004,-.15,.3,0,{bevel:.004,holes:[[.2,.17,.12],[.42,.12,.06]]});for(const [a,b,r] of [[.2,.17,.12],[.42,.12,.06]])p.cyl(['plastic',{color:'#1b110c'}],r-.004,.02,-.15+a,.3+b,D/2-.12,{axis:'z',seg:28,bevel:.002})}else p.plate(SEAL,c,D-.004,-.15,.3,0,{bevel:.004});
    p.print(Rig.print(420,130,(g,W,H2)=>{g.clearRect(0,0,W,H2);g.strokeStyle='#f4f1e6';g.lineWidth=8;g.beginPath();g.moveTo(10,10);g.lineTo(10,54);g.moveTo(10,32);g.lineTo(W-10,32);g.moveTo(W-10,10);g.lineTo(W-10,54);g.stroke();text(g,'1/4 INCH',W/2,96,54,'#f4f1e6',{a:'center',w:800})},{transparent:true}),.96,.27,.35,.155,D/2+.004)})}

  { // the touch test
   const s=st('touchSet',0,0,.1),p=s.part('touchPanel');p.box(PRIMER,8.6,.16,3,0,.08,0,{r:.02});p.box(SKIN,8.6,.36,1.5,0,.34,-.75,{r:.01});bead(p,SEAL,.6,.48,8.6,0,.16,0,.3);
   const g=s.part('glove',.6,1.08,.62,[.5,0,-.5]);g.group.userData.keep=true;const NIT=['rubber',{color:'#2d6fb0',rough:.55}],NI2=['rubber',{color:'#255f9a',rough:.6}];g.tube(NIT,[V(0,0,0),V(0,.4,0),V(.02,.85,-.02),V(.05,1.5,-.05)],.23,{soft:true,seg:24});g.ball(NIT,.23,0,0,0,{seg:28});for(const y of [.5,.95])g.ring(NI2,.232,.014,.005,y,-.01,{axis:'y',seg:28});g.box(NIT,1.25,1.25,.6,.42,2.05,-.08,{r:.27,s:6});for(const [x,y] of [[.42,1.5],[.76,1.6],[1.02,1.75]]){g.tube(NIT,[V(x,y+.15,.1),V(x,y-.12,.28),V(x,y+.1,.5),V(x-.02,y+.42,.42)],.2,{soft:true,seg:20});g.ball(NIT,.2,x-.02,y+.42,.42,{seg:20})}g.tube(NIT,[V(-.1,2.2,.1),V(-.28,1.85,.3),V(-.02,1.55,.42)],.2,{soft:true,seg:20});g.ball(NIT,.2,-.02,1.55,.42,{seg:20});g.lathe(NIT,[[.55,3.5],[.6,3.45,.03],[.5,2.7,.2],[.52,2.4]],.42,0,-.08,{seg:40});
   g.ball(SEAL,.245,0,-.035,.03,{seg:28});for(const [x,z] of [[.05,.05],[-.07,.0]])g.tube(SEAL,[V(x,-.2,z),V(x*1.5,-.36,z-.06),V(x*2.6,-.6,z-.14)],.022,{soft:true,seg:8});
   card(s,'touchTag',0,1.6,-2.2,6.4,1.9,(g,w,h)=>{text(g,'SEAL TAG',50,60,50,'#5b6770');text(g,'Sealant class B-2. Shop at 75°F',50,150,72,'#16212b',{w:800});text(g,'Applied: Monday, 8 in the morning',50,250,64,'#16212b');text(g,'Now: Tuesday, 8 in the morning',50,340,64,'#b5161c',{w:800});text(g,'Designed by J. A. Orcutt',50,430,38,'#5b6770')})}

  { // a seam with a void
   const s=st('voidSet',0,0,.1),p=s.part('voidPanel');p.box(PRIMER,10,.16,3.6,0,.08,0,{r:.02});p.box(SKIN,10,.42,1.8,0,.37,-.9,{r:.01});for(let i=0;i<9;i++)p.lathe(STEEL,[[0,.1],[.12,.1,.05],[.2,.02,.02],[.2,0],[0,0]],-4.4+i*1.1,.58,-.75,{seg:28});
   const L=x=>.62+.05*Math.sin(x*1.3);bead(s.part('voidLeft'),SEAL,.72,.56,4.3,-2.85,.16,0,.5);bead(s.part('voidRight'),SEAL,.72,.56,4.3,2.83,.16,0,.5);
   const v=s.part('voidSpot',.05,.16,0);bead(v,SEAL,.72,.56,1.4,-.06,0,0,.5);const hole=v.at();for(const [x,y,z,r] of [[0,.25,.25,.17],[-.36,.15,.4,.1],[.33,.19,.33,.08]]){hole.ring(SEAL,r,.045,x,y,z,{axis:'z',seg:26});hole.ball(['plastic',{color:'#150c08'}],r*.95,x,y,z-.03,{seg:22})}
   const fix=s.part('voidFix',.05,.16,0);fix.group.userData.keep=true;H.fix=fix.group;bead(fix,['rubber',{color:'#a06a47',rough:.3}],.82,.64,2.3,-.07,0,0,.45);
   const strip=s.part('voidClean',.05,.165,0);strip.group.userData.keep=true;H.strip=strip.group;strip.box(BARE,1.42,.01,.7,-.07,.005,.35,{r:.002});strip.box(BARE,1.42,.42,.01,-.07,.21,.008,{r:.002})
   H.voidParts=[v.group]}

  { // a control surface on its hinges
   const s=st('hingeSet',0,.95,0),L=9.4,skinT=.05;
   const w=s.part('wing');const wing=[[.15,.42,.04],[2.7,.55,.04],[2.7,-.45,.04],[.15,-.36,.04]];w.plate(WING,wing,L,0,0,0,{rot:[0,PI/2,0],bevel:.02});for(let i=0;i<19;i++)for(const z of [-.42,-2.4])w.cyl(STEEL,.05,.012,-4.5+i*.5,.44+.05*(-z-.15)/1.0,z,{seg:14,bevel:.003,rot:[-.05,0,0]});
   const a=s.part('surface',0,0,.3);a.group.userData.keep=true;H.surf=a.group;const sf=[[-.12,0,.0]];for(let i=0;i<=10;i++){const t=i/10*PI;sf.push([.0+Math.sin(t)*.0,0])}
   a.plate(WING,[[0,.36,.2],[0,-.32,.2],[-2.35,-.05,.02],[-2.35,.03,.02]],L-.2,0,0,0,{rot:[0,PI/2,0],bevel:.02});for(let i=0;i<19;i++)a.cyl(STEEL,.05,.012,-4.4+i*.49,.335,.36,{seg:14,bevel:.003,rot:[.13,0,0]});
   for(const [n,x] of [['hingeL',-3.4],['hingeR',2.2]]){const h=s.part(n,x,.42,.08);h.box(DARK,.5,.07,.5,0,.03,-.42,{r:.02,rot:[.05,0,0]});h.box(DARK,.5,.07,.5,0,-.0,.5,{r:.02,rot:[.13,0,0]});for(const q of [-.17,.17])h.cyl(STEEL,.13,.15,q,.06,.02,{axis:'x',seg:28,bevel:.02});h.cyl(DARK,.13,.16,0,.06,.02,{axis:'x',seg:28,bevel:.02});h.cyl('steel',.05,.6,0,.06,.02,{axis:'x',seg:14})}
   H.jump={};for(const [n,x] of [['jumperL',-1.7],['jumperR',3.8]]){const j=s.part(n,x,.47,0);j.group.userData.keep=true;H.jump[n]=j.group;lug(j,0,.05,-.75,PI);lug(j,0,-.08,.95,0);bolt(j,0,.07,-.75,.8);bolt(j,0,-.06,.95,.8);j.tube(TIN,[V(0,.1,-.2),V(.1,.36,.0),V(.12,.34,.22),V(0,.0,.45)],.09,{soft:true,seg:16});}
   const br=s.part('jumperBroken',3.8,.47,0);br.group.userData.keep=true;H.broken=br.group;lug(br,0,.05,-.75,PI);lug(br,0,-.08,.95,0);bolt(br,0,.07,-.75,.8);bolt(br,0,-.06,.95,.8);br.tube(TIN,[V(0,.1,-.2),V(.1,.3,-.12),V(.16,.4,-.04)],.09,{soft:true,seg:16});br.tube(TIN,[V(0,.0,.45),V(-.12,.14,.32),V(-.2,.2,.26)],.09,{soft:true,seg:16});for(let i=0;i<9;i++){const q=i*.7;br.tube(TIN,[V(.14,.38,-.05),V(.2+Math.cos(q)*.1,.5,.02+Math.sin(q)*.1)],.012,{seg:6});br.tube(TIN,[V(-.19,.19,.27),V(-.28+Math.cos(q)*.09,.3,.18+Math.sin(q)*.09)],.012,{seg:6})}
   const f=s.at();f.group.userData.keep=true;H.flash=f.group;const core=new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),halo=new T.MeshBasicMaterial({color:'#58c4ff',transparent:true,opacity:.42,toneMapped:false,depthWrite:false});for(const x of [-1.7,3.8]){const P=[V(x-1,.45,2.1),V(x-.55,.52,1.75),V(x-.62,.55,1.45),V(x-.1,.62,1.0),V(x,.62,.5),V(x+.12,.95,.24),V(x+.1,.92,0),V(x,.75,-.35),V(x+.05,.72,-.85),V(x+.5,.72,-1.3),V(x+.42,.74,-1.65),V(x+.95,.78,-2.3)],c=new T.CurvePath();for(let i=1;i<P.length;i++)c.add(new T.LineCurve3(P[i-1],P[i]));f.add(new T.TubeGeometry(c,90,.026,8),core,0,0,0);f.add(new T.TubeGeometry(c,90,.075,10),halo,0,0,0)}}

  { // a place for the jumper
   const s=st('padSet',0,0,.1),p=s.part('padPanel');p.box(SKIN,9.6,.2,3.8,0,.1,0,{r:.03});p.box(WHITE,9.5,.02,3.7,0,.21,0,{r:.006});
   const pads=[['padPaint',-2.8],['padBare',0],['padPrimer',2.8]];pads.forEach(([n,x])=>{const q=s.part(n,x,.222,0);if(n==='padBare'){q.cyl(PRIMER,.95,.006,0,0,0,{seg:64,bevel:.001});q.cyl(BARE,.8,.01,0,.002,0,{seg:64,bevel:.001})}if(n==='padPrimer')q.cyl(PRIMER,.85,.008,0,0,0,{seg:64,bevel:.001});if(n==='padPaint')q.ring(['plastic',{color:'#9aa3a8'}],.85,.008,0,.002,0,{axis:'y',seg:64});q.cyl(['plastic',{color:'#101315'}],.12,.008,0,.008,0,{seg:28,bevel:.001})});
   label(s,'Paint',-2.8,1.45,1.3,.226,.42);label(s,'Bare metal',0,1.45,2,.226,.42);label(s,'Primer',2.8,1.45,1.4,.226,.42);
   const b=s.part('padBolt',0,.3,0);b.group.userData.keep=true;H.padBolt=b.group;bolt(b,0,0,0,1.6);const sl=s.part('padSeal',0,.225,0);sl.group.userData.keep=true;H.padSeal=sl.group;sl.lathe(SEAL,[[0,.5],[.35,.48,.15],[.78,.14,.2],[1.02,0,.02],[0,0]],0,0,0,{seg:56});
   const t=part('padLug');t.group.userData.keep=true;H.lug=t.group;const z=t.at();z.group.scale.setScalar(1.7);lug(z,0,0,0,0);z.tube(TIN,[V(0,.05,-.6),V(0,.12,-.95),V(.12,.3,-1.4),V(.5,.35,-1.9)],.09,{soft:true,seg:16});
   H.padSpots=()=>({paint:V(-2.8,TOP+.31,.1),bare:V(0,TOP+.31,.1),primer:V(2.8,TOP+.31,.1)})}

  { // the bonding meter and three jumpers
   const s=st('meterSet',0,0,0),r=s.part('rail');r.box(SKIN,9.4,.24,1.5,0,.12,1.0,{r:.03});r.box(SKIN,9.4,.24,.9,0,.12,-.75,{r:.03});
   [['jA',-3,'0.0009'],['jB',0,'0.0068'],['jC',3,'0.0021']].forEach(([n,x,v],i)=>{const j=s.part(n,x,.27,0);const a=j.at(0,0,.75,[0,0,0]);lug(a,0,0,0,0);bolt(a,0,.02,0,.95);const b=j.at(0,0,-.72);lug(b,0,0,0,PI);bolt(b,0,.02,0,.95);j.tube(TIN,[V(0,.05,.2),V(0,.3,.08),V(0,.3,-.06),V(0,.05,-.2)],.09,{soft:true,seg:16});if(i===1){let e=9;const rnd=()=>(e=(e*16807)%2147483647)/2147483647;for(let q=0;q<150;q++){const f=rnd()*PI*2,d=.17+Math.pow(rnd(),1.7)*.26;j.ball(['paint',{color:q%3?'#eceee8':'#cfd6d0',rough:.98}],.012+rnd()*.024,Math.cos(f)*d,rnd()*.02-.01,.75+Math.sin(f)*d,{seg:6})}}
    s.print(Rig.print(520,190,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'ABC'[i],30,h/2+4,110,'#b5161c',{w:800});text(g,v,w-20,70,96,'#16212b',{a:'right',w:800});text(g,'OHM',w-20,146,58,'#5b6770',{a:'right'})}),1.9,.69,x,.013,2.25,[-PI/2,0,0])});
   const m=s.part('meter',0,1.55,-2.2,[-.12,0,0]);m.box(['plastic',{color:'#d8a33a'}],4.6,2.3,.7,0,0,0,{r:.2,s:5});const scr=live(900,360,(g,w,h,q)=>{g.fillStyle='#c9d3c2';g.fillRect(0,0,w,h);text(g,q.t||'BONDING METER',40,56,46,'#3b453c');text(g,q.v||'----',w-230,215,210,q.c||'#16212b',{a:'right',w:800});text(g,'milliohm',w-30,280,52,'#3b453c',{a:'right'})});H.read=(t,v,c)=>scr.set({t,v,c});m.print(scr.m,3.3,1.32,-.45,.25,.355);m.cyl(DARK,.34,.2,1.75,.3,.42,{axis:'z',seg:36,bevel:.05});m.box(['plastic',{color:'#f4f1e6'}],.05,.26,.03,1.75,.42,.53,{r:.01});for(const [x,c] of [[-1.6,'#c8282b'],[-1.1,'#c8282b'],[-.3,'#1b1d20'],[.2,'#1b1d20']])m.cyl(['plastic',{color:c}],.13,.16,x,-.78,.4,{axis:'z',seg:24,bevel:.03});
   const pr=s.part('probes');pr.group.userData.keep=true;H.probes=pr.group;for(const [z,c,sx] of [[.75,'#c8282b',1],[-.72,'#1b1d20',-1]]){const p=pr.at(.12,.36,z,[sx*.35,0,-.3]);p.lathe(['plastic',{color:c}],[[0,1.7],[.13,1.7,.05],[.15,.5,.05],[.06,.35,.03],[0,.35]],0,0,0,{seg:26});for(const q of [-.035,.035])p.cyl(['brass'],.018,.4,q,.18,0,{seg:10})}}
 },{scale:1});
 H.group=out;
 H.attach=rig=>{for(const o of [H.lug])rig.world.attach(o);const sc=part2(rig);H.scraper=sc};
 /** The plastic scraper that the student carries. */
 function part2(rig){const g=Rig.gear((k,part)=>{const p=part('scraper'),q=p.at(0,0,0,[0,.95,0]),r=q.at(0,.05,0,[-.42,0,0]);r.box(['plastic',{color:'#f0b429',rough:.4}],.95,.07,1.5,0,.02,.75,{r:.03});r.box(['plastic',{color:'#f7d775',rough:.4}],.95,.035,.22,0,.0,.02,{r:.01});r.box(['rubber',{color:'#23292e'}],.5,.24,1.5,0,.05,2.1,{r:.11,s:5});for(let i=0;i<5;i++)r.box(['rubber',{color:'#3a4249'}],.52,.26,.05,0,.05,1.7+i*.2,{r:.02})},{scale:1});rig.world.add(g);return g}
 H.voidSpots=()=>({left:V(-3,TOP+.6,.55),hole:V(.05,TOP+.6,.55),right:V(3,TOP+.6,.55)});
 /** Put one scene on the bench in a known state. */
 H.scene=(name,o={})=>{S.only(name);H.lug.visible=false;if(H.scraper)H.scraper.visible=false;
  if(name==='scale'){H.add(o.grams??0);H.mix(o.mix??0)}
  if(name==='clock')H.time(120);
  if(name==='spread')H.close(o.close??0);
  if(name==='seam'){H.tilt(o.angle??80);H.run(1.4)}
  if(name==='void'){for(const g of H.voidParts)g.visible=!o.fixed;H.fix.visible=!!o.fixed;H.strip.visible=false;if(H.scraper){H.scraper.visible=!o.fixed;H.scraper.position.set(2.6,TOP+.35,2.1)}}
  if(name==='hinge'){H.jump.jumperR.visible=!o.broken;H.broken.visible=!!o.broken;H.flash.visible=!!o.flash;H.surf.rotation.x=0}
  if(name==='pad'){H.padBolt.visible=!!o.bolt;H.padSeal.visible=!!o.seal;H.lug.visible=true;if(o.bolt){H.lug.position.copy(H.padSpots().bare)}else H.lug.position.set(1.4,TOP+.55,2.75)}
  if(name==='meter'){H.probes.visible=false;H.read()}
  Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 jLow:['Lower sheet','Aluminum with green primer.'],jUp:['Upper sheet','It laps over the lower one.'],jFay:['Layer between the sheets','Thin, and it covers the whole overlap.'],jFillet:['Bead along the edge','It covers the step from one sheet to the other.'],jCap:['Covered fastener','A cap of sealant over the head.'],jBare:['Open fastener','No sealant on this one.'],
 kitHalf:['Kit 1','Class B-1/2.'],kitOld:['Kit 2','Class B-2. Read its date.'],kitGood:['Kit 3','Class B-2. Read its date.'],jobCard:['Job card','What today asks for.'],
 cPanel:['Seam to seal','Green primer, with oil from fingers on it.'],cCan:['Solvent','It dissolves oil. It burns easily.'],cWet:['Cloth 1','For the solvent.'],cDry:['Cloth 2','Clean and dry.'],cTape:['Masking tape','It keeps the edges neat.'],
 scale:['Scale','It reads tenths of a gram.'],cup:['Cup with base','50 grams of base compound.'],cupBase:['Base','50 grams.'],cupMix:['Mixed sealant',''],accel:['Accelerator','The part that starts the cure.'],mixTop:['The mix','Base and accelerator.'],spatula:['Mixing stick','Plastic, clean.'],accTube:['Accelerator tube','Part A.'],
 thermo:['Shop thermometer','Air temperature and humidity.'],timer:['Timer','Set it when you start to mix.'],
 spDots:['Plate A','Dots of sealant.'],spFull:['Plate B','Sealant all over.'],spRing:['Plate C','A line around the edge.'],spDotsLid:['Upper plate',''],spFullLid:['Upper plate',''],spRingLid:['Upper plate',''],spDotsOut:['Squeeze out',''],spFullOut:['Squeeze out','An even bead all around.'],spRingOut:['Squeeze out',''],
 seamPanel:['Seam with tape','Two sheets, one step.'],seamBead:['Fresh bead','Laid behind the nozzle.'],seamPush:['Sealant ahead of the nozzle','It fills the corner first.'],sealGun:['Sealant gun','Squeeze slowly and evenly.'],
 filHollow:['Fillet A','Cut open.'],filGood:['Fillet B','Cut open.'],filThin:['Fillet C','Cut open.'],
 touchPanel:['Fresh seam','Sealed yesterday.'],glove:['Gloved finger','Look at the tip.'],touchTag:['Seal tag','When it was applied.'],
 voidPanel:['Seam','A finished fuel seam.'],voidLeft:['Left part of the seam','Smooth and closed.'],voidRight:['Right part of the seam','Smooth and closed.'],voidSpot:['Middle of the seam','Look closely.'],voidFix:['New sealant','It laps over the old.'],voidClean:['Cleaned metal','Ready for new sealant.'],scraper:['Plastic scraper','It is softer than the metal.'],
 wing:['Wing','Fixed structure.'],surface:['Control surface','It moves in flight.'],hingeL:['Hinge','Steel pin, thin film of grease.'],hingeR:['Hinge','Steel pin, thin film of grease.'],jumperL:['Braided strap','Tinned copper with a lug on each end.'],jumperR:['Braided strap 2','Tinned copper with a lug on each end.'],jumperBroken:['Broken strap','The braid has worn through.'],
 padPanel:['Painted panel','White paint over primer.'],padPaint:['Painted spot','Paint and primer are still on.'],padBare:['Bare spot','Shiny metal, a little wider than the lug.'],padPrimer:['Primed spot','Paint is off. Primer is on.'],padBolt:['Bolt and washer','Holds the lug down.'],padSeal:['Sealant cap','Keeps water out of the joint.'],padLug:['Jumper lug','The flat end of the strap.'],
 rail:['Two aluminum parts','The jumpers connect them.'],jA:['Jumper A','Reading on the tag.'],jB:['Jumper B','Reading on the tag.'],jC:['Jumper C','Reading on the tag.'],meter:['Bonding meter','It reads thousandths of an ohm.'],probes:['Probes','Two pins on each side.']});
})();
