/* The production line of the lesson "Keep the line moving".
   Rig.Gear.line() gives back {group, scene(name,how)} and the moving pieces. A small line builds a trail lantern: a rack with tube, a cold saw, a press, a build bench, a light test, a packing table and a pallet. Between the stations stand roller lanes where lanterns wait.
   What the student sees is a simulation: see plan(). It works out when each lantern starts and ends at each station from the station times, the cards in each lane and the batch. The lanterns, the piles, the lamps and the board all follow from that.
   The lantern and all its numbers belong to this training line. About 0.6 of a unit is one foot, and the lantern is drawn a little larger than life.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,titleBlock}=Rig.Kit;
/** This training line. Seconds for each station, minutes in a shift, lanterns ordered. */
const FACTS={names:['CUT','PRESS','BUILD','TEST','PACK'],slow:[40,45,72,40,35],good:[40,45,50,40,35],avail:450,orders:500,takt:54,oee:{plan:450,stop:50,ideal:50,made:432,ok:424}};
Rig.LineShop=FACTS;
const X=[-6,-3,0,3,6],LX=[-4.5,-1.5,1.5,4.5],W=1.75;
const SPOT=[V(-5.62,W+.1,.32),V(-3,W+.13,.12),V(0,W+.1,.34),V(3,W+.13,.08),V(6,W+.05,.34)];
const LANE=['laneA','laneB','laneC','laneD'],TALL=[0,.24,.32,.66,.66,.44];

/** When does lantern n start and end at station i? cards: the most that may wait in a lane. batch: how many move together. Gives the starts and ends, and all events in order of time. */
function plan({ct,cards=1e9,batch=1,n=700}){
 const S=ct.map(()=>[]),D=ct.map(()=>[]),ev=[];
 for(let k=0;k<n;k++)for(let i=0;i<ct.length;i++){
  // Ready: the lantern itself, or the last one of its batch, has come from the station before. That one is not worked out yet inside a batch, so a batch is counted from its first start.
  let ready=0;if(i){const b=Math.floor(k/batch)*batch;ready=batch>1?S[i-1][b]+batch*ct[i-1]:D[i-1][k]}
  const own=k?D[i][k-1]:0,card=i<ct.length-1&&k>=cards?S[i+1][k-cards]:0;
  S[i][k]=Math.max(ready,own,card);D[i][k]=S[i][k]+ct[i];ev.push([S[i][k],0,i,k],[D[i][k],1,i,k])}
 ev.sort((a,b)=>a[0]-b[0]||b[1]-a[1]||b[2]-a[2]);return{S,D,ev,ct,cards,batch}}
Rig.linePlan=plan;

G.line=()=>{
 const H={},st={};H.st=st;
 const grey=['powder',{color:'#8f9a9f'}],dark=['powder',{color:'#38444c'}],blue=['powder',{color:'#3f6b86'}],yellow=['powder',{color:'#e2b21f'}],red=['plastic',{color:'#c8262b',rough:.4}],nickel=['chrome',{color:'#c9ced1',rough:.24}],alu=['aluminum',{color:'#cfd5d8'}],black=['plastic',{color:'#1d2225',rough:.5}],pale=['plastic',{color:'#dfe2df',rough:.5}],card=['paper',{color:'#c39a68'}],mat=['rubber',{color:'#27323a'}],wood=['wood',{color:'#c59a63'}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true}),own=q=>{q.group.userData.keep=true;return q};
 const sign=(q,s,x,y,z,w,h,o={})=>{q.box(['aluminum',{color:o.back||'#22303a'}],w,h,.03,x,y,z,{r:.01});q.print(print(Math.round(w*300),Math.round(h*300),(g,a,b)=>text(g,s,a/2,b/2+b*.04,Math.min(b*(o.k||.62),a*.9/(s.length*.74)),o.color||'#f4f6f3',{a:'center',w:800})),w,h,x,y,z+.017)};

 H.group=Rig.gear((k,part)=>{
  /* ---- the floor ---- */
  const F=part('lineFloor');for(const z of [-1.35,1.45])F.box(['paint',{color:'#d8ae22'}],18.6,.012,.09,0,.008,z,{r:.003});for(const x of [-9.3,9.3])F.box(['paint',{color:'#d8ae22'}],.09,.012,2.9,x,.008,.05,{r:.003});
  for(const x of X)F.box(mat,1.7,.05,.72,x,.03,1.0,{r:.02});
  const legs=(q,x,w,d,h=W-.1,m=dark,t=.09)=>{for(const a of [-1,1])for(const b of [-1,1]){q.box(m,t,h,t,x+a*(w/2-t),h/2,b*(d/2-t),{r:.015});q.cyl(black,.07,.04,x+a*(w/2-t),.02,b*(d/2-t),{seg:14})}for(const b of [-1,1])q.box(m,w-.2,t*.7,t*.7,x,.35,b*(d/2-t),{r:.01})};

  /* ---- raw tube on a rack ---- */
  { const q=part('stockRack',-8.1,0,0);for(const z of [-.95,.95]){q.box(blue,1.15,.1,.12,0,.06,z,{r:.02});for(const x of [-.5,.5])q.box(blue,.1,2.75,.1,x,1.4,z,{r:.015});for(const y of [.75,1.5,2.25])q.box(yellow,1.1,.09,.09,0,y,z,{r:.015})}
   for(const [y,n] of [[.8,3],[1.55,3],[2.3,2]])for(let r=0;r<2;r++)for(let i=0;i<n-r;i++)q.sleeve(alu,.15,2.7,.025,(i-(n-r-1)/2)*.31,y+.15+r*.265,0,{axis:'z',seg:24});
   sign(q,'RAW TUBE',0,2.95,.98,1.1,.24)}

  /* ---- 1: cold saw ---- */
  { const q=part('sawStation',X[0],0,0);q.box(grey,1.5,1.35,1.25,0,.78,-.1,{r:.05});q.box(dark,1.4,.12,1.15,0,.06,-.1,{r:.02});q.box(['powder',{color:'#7b868c'}],.62,.72,.03,-.3,.8,.54,{r:.01});q.box(nickel,.05,.18,.05,-.06,.8,.57,{r:.01});
   q.box(['steel',{color:'#6a7378'}],1.7,.14,1.35,0,W-.19,-.05,{r:.03});q.box(['steel',{color:'#9aa2a6'}],1.5,.06,1.0,0,W-.09,0,{r:.01});
   for(const s of [-1,1]){q.box(['steel',{color:'#59636a'}],.3,.3,.14,-.12,W+.1,.32+s*.25,{r:.02})}q.cyl(['steel',{}],.04,.5,-.12,W+.12,.85,{axis:'z',seg:16});q.ring(black,.13,.02,-.12,W+.12,1.1,{axis:'z',seg:28});q.cyl(black,.03,.14,.01,W+.12,1.16,{axis:'z',seg:12});
   q.sleeve(alu,.15,1.35,.025,-.72,W+.11,.32,{axis:'x',seg:28});q.box(dark,.12,1.6,.5,-1.22,.8,.3,{r:.02});q.cyl(nickel,.07,.5,-1.22,W-.12,.32,{axis:'z',seg:16});
   const arm=own(q.at(.18,W+.62,-.5));H.sawArm=arm.group;arm.box(blue,.34,.34,.62,-.02,.12,.12,{r:.06});arm.cyl(dark,.2,.62,-.3,.2,.1,{axis:'x',seg:28,bevel:.03});
   arm.add(form.cyl(.46,.17,{seg:40,from:PI*.08,arc:PI*1.12}),blue,.02,.02,.62,[0,0,-PI/2]);arm.box(blue,.2,.16,.4,.02,.36,.42,{r:.04});
   const bl=own(arm.at(.02,.02,.62));H.blade=bl.group;bl.cyl(['steel',{color:'#d3d8da',rough:.25}],.42,.025,0,0,0,{axis:'x',seg:64,bevel:.004});bl.cyl(dark,.12,.08,0,0,0,{axis:'x',seg:24});for(let i=0;i<4;i++)bl.cyl(['steel',{color:'#6a7378'}],.02,.09,0,Math.cos(i*PI/2)*.08,Math.sin(i*PI/2)*.08,{axis:'x',seg:8});
   arm.tube(['steel',{}],[V(.02,.42,.5),V(.02,.85,.95)],.03,{seg:12});arm.tube(red,[V(.02,.75,.84),V(.02,.98,1.1)],.05,{seg:14});
   q.box(blue,.5,.62,.3,.18,W+.25,-.55,{r:.05});q.box(black,.26,.36,.1,.62,W+.12,-.36,{r:.03});q.cyl(['plastic',{color:'#1f9a4b'}],.045,.05,.57,W+.18,-.3,{axis:'z',seg:18});q.cyl(red,.06,.06,.68,W+.18,-.3,{axis:'z',seg:18})}

  /* ---- 2: the press ---- */
  { const q=part('pressStation',X[1],0,0);q.box(grey,1.35,1.5,1.2,0,.82,-.08,{r:.05});q.box(dark,1.3,.12,1.1,0,.06,-.08,{r:.02});q.box(['steel',{color:'#6a7378'}],1.55,.16,1.35,0,W-.14,0,{r:.03});
   // The C-frame: two thick plates and what they hold.
   const C=[[-.62,0,.04],[.35,0,.04],[.35,.2,.04],[-.18,.2,.1],[-.18,.92,.1],[.35,.92,.06],[.35,1.38,.08],[-.62,1.38,.1]];for(const s of [-1,1])q.plate(blue,C,.12,s*.3,W-.05,-.02,{rot:[0,-PI/2,0]});
   q.box(blue,.6,.4,.5,0,W+1.1,.02,{r:.04});q.cyl(alu,.2,.42,0,W+1.42,.12,{seg:32});for(let i=0;i<4;i++)q.cyl(nickel,.02,.46,Math.cos(i*PI/2+PI/4)*.23,W+1.42,.12+Math.sin(i*PI/2+PI/4)*.23,{seg:8});q.box(alu,.42,.06,.42,0,W+1.62,.12,{r:.01});
   q.tube(['rubber',{color:'#2b62a8'}],[V(.21,W+1.55,.1),V(.45,W+1.6,0),V(.48,W+.9,-.5),V(.45,W-.05,-.55)],.022,{soft:true,seg:8});
   const ram=own(q.at(0,W+.98,.12));H.ram=ram.group;ram.cyl(nickel,.09,.5,0,.05,0,{seg:24});ram.cyl(['steel',{color:'#59636a'}],.2,.12,0,-.24,0,{seg:32,bevel:.02});
   for(const s of [-1,1]){q.box(yellow,.09,1.0,.12,s*.72,W+.45,.52,{r:.02});q.box(['smoked',{}],.02,.84,.05,s*.67,W+.45,.53,{r:.004})}
   q.box(dark,.95,.14,.2,0,W-.32,.7,{r:.03});for(const s of [-1,1])q.cyl(['plastic',{color:'#1f9a4b'}],.075,.06,s*.36,W-.22,.7,{seg:24});
   q.print(print(420,100,(g,w,h)=>{g.fillStyle='#f2c21b';g.fillRect(0,0,w,h);text(g,'KEEP HANDS CLEAR',w/2,h/2+3,40,'#15181a',{a:'center',w:800})}),.7,.167,0,W-.4,.61)}
  { const q=own(part('oldDie',X[1],W-.06,.12));H.oldDie=q.group;q.box(['steel',{color:'#8b9499'}],.56,.1,.5,0,.07,0,{r:.015});q.sleeve(['steel',{color:'#b7bec2'}],.215,.09,.045,0,.15,0,{seg:36})}
  { const q=own(part('pressClamp',X[1]+.42,W+.02,.18));H.clamp=q.group;q.cyl(nickel,.06,.12,0,.02,0,{seg:18});const l=own(q.at(0,.09,0));H.clampLever=l.group;l.box(['steel',{color:'#59636a'}],.3,.06,.1,-.08,0,0,{r:.02});l.tube(red,[V(.04,0,0),V(.12,.02,.42)],.035,{seg:12})}
  { const q=own(part('pressStop',X[1]+.62,W-.32,.76));H.pressStop=q.group;q.box(yellow,.26,.3,.2,0,0,0,{r:.03});const b=own(q.at(0,0,.12));H.stopCap=b.group;b.cyl(red,.095,.07,0,0,.03,{axis:'z',seg:28,bevel:.02});b.cyl(red,.05,.1,0,0,-.02,{axis:'z',seg:18})}

  /* ---- 3: the build bench ---- */
  { const q=part('asmStation',X[2],0,0);legs(q,0,2.1,1.35);q.box(wood,2.15,.1,1.4,0,W-.06,0,{r:.02});q.box(mat,1.5,.015,.85,0,W-.005,.2,{r:.006});
   for(const s of [-1,1])q.box(dark,.08,1.85,.08,s*1.0,W+.88,-.62,{r:.015});q.box(dark,2.08,.08,.1,0,W+1.8,-.62,{r:.015});q.box(alu,1.5,.05,.16,0,W+1.74,-.38,{r:.015});q.box(new T.MeshBasicMaterial({color:'#f4f7ee'}),1.4,.02,.1,0,W+1.71,-.38,{r:.005})}
  { // bins with small parts, and the driver on its balancer
   const q=own(part('partBins',X[2],0,0));H.bins=q.group;const bin=(x,y,z,c)=>{const m=['plastic',{color:c,rough:.45}];q.box(m,.42,.025,.42,x,y,z,{r:.008});q.box(m,.42,.26,.025,x,y+.12,z-.2,{r:.008});for(const s of [-1,1])q.box(m,.025,.2,.42,x+s*.2,y+.1,z,{r:.008});q.box(m,.42,.11,.025,x,y+.05,z+.2,{r:.008})};
   q.box(dark,1.95,.05,.12,0,W+.42,-.56,{r:.01});[['#2d6ea8',-.72],['#2d6ea8',-.24],['#c9862a',.24],['#c9862a',.72]].forEach(([c,x])=>bin(x,W+.46,-.3,c));
   q.many(['plastic',{color:'#e6e2d2'}],form.cyl(.07,.02,{seg:18}),Array.from({length:14},(_,i)=>[-.72+(i%4-1.5)*.08,W+.5+Math.floor(i/4)*.035,-.28+((i*7)%5-2)*.05,.3*(i%3),0,.2]));q.many(['lens',{}],form.cyl(.1,.12,{seg:20}),Array.from({length:6},(_,i)=>[-.24+(i%3-1)*.12,W+.56,-.38+Math.floor(i/3)*.17]));q.many(nickel,form.cyl(.018,.09,{seg:8}),Array.from({length:26},(_,i)=>[.24+((i*5)%9-4)*.035,W+.5+(i%3)*.02,-.3+((i*7)%9-4)*.035,1.3,i,0]));q.many(black,form.cyl(.1,.06,{seg:20}),Array.from({length:8},(_,i)=>[.72+(i%2-.5)*.18,W+.51+Math.floor(i/4)*.07,-.38+(Math.floor(i/2)%2)*.18]));
   const d=own(q.at(.42,W+1.0,.3));H.driver=d.group;d.cyl(['plastic',{color:'#e07a1f'}],.06,.36,0,.08,0,{seg:22,bevel:.02});d.cyl(black,.045,.16,0,-.16,0,{seg:18});d.cyl(nickel,.018,.2,0,-.32,0,{seg:10});q.cyl(yellow,.11,.1,.42,W+1.66,.3,{axis:'x',seg:26});q.tube(['steel',{}],[V(.42,W+1.8,-.6),V(.42,W+1.8,.3)],.025,{seg:10});H.driverCord=q.cyl(black,.01,.46,.42,W+1.42,.3,{seg:6})}
  { const q=own(part('nest',X[2],W,.34));H.nest=q.group;q.box(alu,.6,.05,.5,0,.03,0,{r:.012});q.sleeve(['plastic',{color:'#2e5c44'}],.225,.09,.045,0,.09,0,{seg:32})}

  /* ---- 4: the light test ---- */
  { const q=part('testStation',X[3],0,0);legs(q,0,1.7,1.25);q.box(['steel',{color:'#aab1b4'}],1.75,.1,1.3,0,W-.06,0,{r:.02});
   q.box(dark,1.15,.08,.95,0,W+.03,-.05,{r:.02});q.box(dark,1.15,.08,.95,0,W+1.18,-.05,{r:.02});q.box(dark,1.15,1.15,.06,0,W+.6,-.5,{r:.02});for(const s of [-1,1])q.box(dark,.06,1.15,.95,s*.55,W+.6,-.05,{r:.02});
   q.sleeve(black,.21,.05,.05,0,W+.09,.08,{seg:32});q.cyl(['brass',{}],.05,.03,0,W+.09,.08,{seg:16});const pr=own(q.at(0,W+1.0,.08));H.probe=pr.group;pr.cyl(nickel,.03,.3,0,0,0,{seg:12});pr.cyl(black,.09,.06,0,-.14,0,{seg:20});
   q.box(pale,.42,.42,.24,.0,W+1.43,-.2,{r:.03});const s=live(300,200,(g,w,h,o)=>{g.fillStyle=o.bad?'#5a1512':o.on?'#0f4a2a':'#15242c';g.fillRect(0,0,w,h);text(g,o.bad?'FAIL':o.on?'PASS':'READY',w/2,h/2+4,82,'#f2f6f2',{a:'center',w:800})},{glow:.5});H.testLcd=s;q.print(s.m,.36,.24,0,W+1.46,-.077)}

  /* ---- 5: packing ---- */
  { const q=part('packStation',X[4],0,0);legs(q,0,1.9,1.35);q.box(wood,1.95,.1,1.4,0,W-.06,0,{r:.02});
   for(let i=0;i<7;i++)q.box(card,.62,.035,.5,-.58,W+.02+i*.037,-.32,{r:.004,rot:[0,(i%3-1)*.03,0]});
   q.box(grey,.5,.36,.42,.6,W+.18,-.35,{r:.05});q.box(black,.34,.03,.02,.6,W+.14,-.135,{r:.005});q.print(print(300,200,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle='#111';g.fillRect(18+i*10,20,(i*7)%5+2,110)}text(g,'LANTERN',w/2,164,40,'#111',{a:'center',w:800})}),.24,.16,.6,W+.07,-.12,[-.5,0,0]);
   const d=q.at(-.62,W+.02,.42,[0,.5,0]);d.box(dark,.18,.05,.42,0,.02,0,{r:.015});d.box(dark,.16,.2,.05,0,.11,.05,{r:.02});d.sleeve(['plastic',{color:'#d9c48e'}],.14,.1,.06,0,.2,.05,{axis:'x',seg:30});d.box(nickel,.14,.03,.02,0,.14,-.18,{r:.004})}
  { const q=part('shipPallet',8.15,0,0);for(const z of [-.62,-.31,0,.31,.62])q.box(wood,1.5,.05,.22,0,.235,z,{r:.008});for(const x of [-.65,0,.65]){q.box(wood,.12,.16,1.45,x,.13,0,{r:.01});}for(const z of [-.6,0,.6])q.box(wood,1.5,.045,.16,0,.025,z,{r:.008});
   for(const x of [-.72,.72])q.box(dark,.07,2.7,.07,x,1.35,-.95,{r:.01});sign(q,'SHIP',0,2.6,-.9,1.4,.3,{back:'#2a6a45'})}

  /* ---- the lanes between the stations ---- */
  LANE.forEach((n,i)=>{const q=part(n,LX[i],0,0);for(const s of [-1,1]){q.box(alu,1.32,.14,.05,0,W-.06,.1+s*.68,{r:.012});for(const x of [-.55,.55])q.box(dark,.07,W-.12,.07,x,(W-.12)/2,.1+s*.66,{r:.01})}for(const x of [-.55,.55])q.box(dark,.06,.06,1.3,x,.5,.1,{r:.01});q.many(['galv',{}],form.cyl(.05,1.3,{seg:14}),Array.from({length:10},(_,j)=>[-.585+j*.13,W-.06,.1,PI/2,0,0]))});

  /* ---- names, lamps, the stop cord ---- */
  const sg=part('lineSigns');FACTS.names.forEach((n,i)=>{sign(sg,`${i+1}  ${n}`,X[i]-.05,3.92,-.98,1.78,.46,{k:.68});for(const s of [-1,1])sg.box(dark,.04,.4,.04,X[i]+s*.7,4.28,-1.0,{r:.008})});sg.box(dark,15.2,.09,.09,0,4.44,-1.0,{r:.015});
  { const q=part('stackLights');X.forEach(x=>{q.cyl(dark,.035,.3,x+1.02,3.66,-.98,{seg:12});q.cyl(black,.1,.06,x+1.02,3.82,-.98,{seg:24});q.cyl(black,.1,.05,x+1.02,4.34,-.98,{seg:24})});
   H.lamps=q.many(new T.MeshBasicMaterial({color:'#fff'}),form.cyl(.095,.15,{seg:24,bevel:.015}),X.flatMap(x=>[0,1,2].map(j=>[x+1.02,3.93+j*.16,-.98])));H.lamps.castShadow=false}
  { const q=part('cordRail');for(const x of [-7.05,7.05]){q.box(dark,.09,3.5,.09,x,1.75,1.28,{r:.015});q.box(dark,.36,.04,.36,x,.02,1.28,{r:.01});q.cyl(nickel,.05,.08,x,3.45,1.28,{axis:'z',seg:16})}
   const c=own(part('andonCord',0,3.42,1.28));H.cord=c.group;c.wire(['cloth',{color:'#f0c21c'}],Array.from({length:15},(_,i)=>V(-7+i,-Math.sin(i%2*PI/2)*.05,0)),.026,{seg:8});for(const x of [-4.5,1.12,4.5]){c.cyl(['cloth',{color:'#f0c21c'}],.018,.44,x,-.25,0,{seg:8});c.cyl(red,.075,.24,x,-.56,0,{seg:22,bevel:.03});c.ball(red,.085,x,-.7,0,{seg:18})}}

  /* ---- the board ---- */
  { const q=part('lineBoard',0,6.35,-2);q.box(['aluminum',{color:'#aeb6bb'}],10.3,3.5,.12,0,0,-.08,{r:.04});for(const s of [-1,1]){q.box(['aluminum',{color:'#8d979d'}],.16,8,.12,s*4.3,-2.35,-.2,{r:.02});q.box(dark,.7,.06,.9,s*4.3,-6.32,-.2,{r:.02})}
   const b=live(2000,660,(g,w,h,o)=>draw(g,w,h,o),{glow:1});b.m.color.set('#000');b.m.roughness=1;H.board=b;q.print(b.m,10,3.3,0,0,-.015)}

  /* ---- the lanterns: every piece is drawn many times in one call ---- */
  const tk=part('lanterns'),N=144,zero=Array.from({length:N},()=>[0,-9,0]),lot=(m,g)=>{const o=tk.many(m,g,zero);o.frustumCulled=false;o.raycast=()=>{};o.userData.shell=true;return o};H.N=N;
  const lensM=new T.MeshStandardMaterial({color:'#fff',roughness:.35,emissive:'#fff6da',emissiveIntensity:.12});
  H.lots={body:lot(['paint',{color:'#d9762b'}],form.cyl(.15,.22,{seg:20,bevel:.01,steps:1})),raw:lot(alu,form.sleeve(.15,.22,.025,{seg:18})),base:lot(black,form.cyl(.175,.09,{seg:20,bevel:.02,steps:1})),lens:lot(lensM,form.cyl(.142,.24,{seg:20,bevel:.03,steps:2})),cap:lot(black,form.merge([[form.lathe([[0,.05],[.07,.05,.02],[.165,0,.015],[.165,-.035,.01],[0,-.035]],{seg:18,steps:1})],[form.tube(Array.from({length:7},(_,i)=>V(Math.cos(i/6*PI)*.13,Math.sin(i/6*PI)*.13+.01,0)),.012,{soft:true,seg:5,steps:10,caps:false})]])),box:lot(card,form.box(.42,.42,.42,.012,1)),tape:lot(['plastic',{color:'#d8c08a',rough:.35}],form.box(.424,.424,.09,.006,1))};

  /* ---- things of single steps ---- */
  { const q=own(part('kitCart',0,0,0));H.kitCart=q.group;for(const x of [-.3,.3])for(const z of [-.22,.22]){q.box(['powder',{color:'#2f7d52'}],.05,1.2,.05,x,.68,z,{r:.01});q.sleeve(black,.07,.05,.05,x,.07,z,{axis:'x',seg:18})}[[.45,0],[.85,0],[1.25,.0]].forEach(([y])=>{q.box(['powder',{color:'#2f7d52'}],.66,.03,.5,0,y,0,{r:.008,rot:[.12,0,0]});for(const x of [-.16,.16])q.box(['plastic',{color:'#2d6ea8'}],.27,.14,.36,x,y+.09,0,{r:.02,rot:[.12,0,0]})});sign(q,'PARTS IN REACH',0,1.5,0,.8,.17)}
  { const q=own(part('kanbanCard'));H.kanban=q.group;q.box(['paper',{color:'#fbfaf2'}],1.05,.7,.02,0,0,0,{r:.02});q.print(print(1050,700,(g,w,h)=>{g.fillStyle='#1f6fae';g.fillRect(0,0,w,150);text(g,'KANBAN',36,82,96,'#fff',{w:900});text(g,'1 OF 3',w-36,82,64,'#fff',{a:'right',w:800});[['PART','Body with base'],['MAKE','1 piece'],['MADE AT','2  PRESS'],['USED AT','3  BUILD']].forEach(([a,b],i)=>{text(g,a,36,214+i*102,44,'#5a666d');text(g,b,330,214+i*102,68,'#16212b',{w:800})});text(g,'Designed by J. A. Orcutt',w/2,h-38,34,'#5a666d',{a:'center'})}),1.05,.7,0,0,.012)}
  { // the work instruction, on a stand
   const q=own(part('wiSheet',0,3.3,1.55));H.wi=q.group;q.box(['aluminum',{color:'#9aa4a9'}],3.35,2.75,.05,0,0,-.04,{r:.03});q.box(['paper',{color:'#fbfaf4'}],3.2,2.6,.01,0,0,-.01,{r:.004});q.print(print(1920,1560,(g,w,h)=>{g.fillStyle='#22303a';g.fillRect(0,0,w,150);text(g,'WORK INSTRUCTION  STATION 3  BUILD',40,80,72,'#f4f6f3',{w:800});text(g,'DO THIS',150,196,46,'#4a565d',{w:800});text(g,'KEY POINT',930,196,46,'#4a565d',{w:800});text(g,'SECONDS',w-40,196,46,'#4a565d',{a:'right',w:800});titleBlock(g,w-30,h-24,820,210,{title:'TRAIL LANTERN BUILD',no:'H5-LN-03',rev:'C'});text(g,'Total 50 seconds. Takt 54 seconds.',40,h-90,48,'#1d2a33',{w:800})}),3.2,2.6,0,0,.001);
   const row=(n,no,a,b,s,y,c)=>{const r=own(q.part(n,0,y,.012));r.box(['paper',{color:c||'#eef1ea'}],3.1,.255,.008,0,0,0,{r:.003});r.print(print(1860,154,(g,w,h)=>{text(g,no,46,h/2+3,64,'#1f6fae',{a:'center',w:900});text(g,a,110,h/2+3,52,'#16212b',{w:800});text(g,b,900,h/2+3,50,'#2b3a44',{w:600});text(g,s,w-20,h/2+3,56,'#16212b',{a:'right',w:800})}),3.1,.257,0,0,.0052)};
   row('wiSet','1','Set the body in the fixture','Notch on the pin','8',.78);row('wiSeal','2','Lay the seal in the groove','Flat, no twist','8',.5);row('wiLens','3','Push the lens on','Press with both hands','10',.22);row('wiDrive','4','Drive 3 screws','Until the driver clicks','16',-.06);row('wiCheck','5','Look all around the lens','No gap anywhere','8',-.34);row('wiStop','!','If a point fails','Pull the cord. Keep the part.','',-.62,'#f6dcd6');
   for(const s of [-1,1])q.box(dark,.08,3.4,.08,s*1.2,-1.6,-.12,{r:.01})}
  { // the lantern with a fault, large enough to see
   const q=own(part('badLamp',0,W+.12,.34));H.bad=q.group;q.cyl(black,.175,.09,0,.045,0,{seg:36,bevel:.02});q.cyl(['paint',{color:'#d9762b'}],.15,.22,0,.2,0,{seg:36,bevel:.01});const l=own(q.at(0,.31,0));H.badTop=l.group;l.cyl(['lens',{}],.142,.24,0,.13,0,{seg:36,bevel:.03});l.cyl(new T.MeshStandardMaterial({color:'#e8ecdf',roughness:.4}),.1,.2,0,.12,0,{seg:24});l.lathe(black,[[0,.05],[.07,.05,.02],[.165,0,.015],[.165,-.035,.01],[0,-.035]],0,.275,0,{seg:36});l.ring(black,.13,.012,0,.3,0,{axis:'x',thin:8,seg:32});q.ring(['rubber',{color:'#2a6fae'}],.14,.014,0,.315,0,{seg:36,thin:8})}
  { const q=own(part('hideBin',-.62,.4,.35));H.hide=q.group;q.box(['cloth',{color:'#5d6469'}],.62,.5,.55,0,0,0,{r:.05});q.box(black,.52,.02,.45,0,.26,0,{r:.01});sign(q,'LATER',0,0,.29,.44,.18,{back:'#7a6a2a'})}
  { // the fixture that lets a body in one way only. Drawn large.
   const y=W+.02,z=.12,q=own(part('fixture',0,y,z));H.fix=q.group;q.box(alu,1.7,.12,1.15,0,.06,0,{r:.02});q.sleeve(['plastic',{color:'#2e5c44'}],.53,.2,.1,0,.22,0,{seg:48});for(const s of [-1,1])for(const t of [-1,1])q.cyl(nickel,.045,.03,s*.74,.135,t*.46,{seg:6});q.print(print(500,110,(g,w,h)=>text(g,'FRONT',w/2,h/2+4,80,'#16212b',{a:'center',w:800})),.5,.11,0,.123,.5,[-PI/2,0,0]);
   for(const [x,zz] of [[.33,0],[-.33,0],[0,-.33]])q.cyl(black,.045,.01,x,.124,zz,{seg:18});
   const pts=[];for(let i=0;i<=44;i++){const a=.18+(2*PI-.36)*i/44;pts.push([Math.cos(a)*.4,Math.sin(a)*.4])}pts.push([.25,-.07],[.25,.07]);
   const b=own(part('fixBody',0,y+1.05,z));H.fixBody=b.group;b.plate(alu,pts,.16,0,.08,0,{rot:[-PI/2,0,0],bevel:.015});b.box(['paint',{color:'#ffd21f'}],.1,.012,.15,.2,.166,0,{r:.003});b.box(['paint',{color:'#ffd21f'}],.012,.13,.13,.246,.08,0,{r:.003});b.cyl(['paint',{color:'#d9762b'}],.23,.5,0,.4,0,{seg:44,bevel:.02});b.box(black,.2,.26,.05,0,.42,.225,{r:.03});b.cyl(red,.06,.05,0,.42,.26,{axis:'z',seg:22});b.sleeve(alu,.2,.04,.05,0,.66,0,{seg:36});
   const p=own(part('locPin'));H.pin=p.group;p.cyl(['steel',{color:'#dfe4e6',rough:.18}],.05,.34,0,.17,0,{seg:22,bevel:.02});p.cyl(yellow,.05,.05,0,.31,0,{seg:22})}
  { // tools and cards of the 5S step
   const z=-.55,q=own(part('toolPanel',0,W+1.02,z));H.panel=q.group;q.box(['powder',{color:'#dfe4e2'}],1.15,1.0,.04,0,0,0,{r:.01});q.print(print(1150,1000,(g,w,h)=>{text(g,'TOOLS',w/2,70,80,'#22303a',{a:'center',w:800});g.fillStyle='#8a959b';const X0=[260,575,890];g.fillRect(X0[0]-52,230,104,300);g.fillRect(X0[0]-16,520,32,320);g.fillRect(X0[1]-34,300,68,480);for(const y of [290,790]){g.beginPath();g.arc(X0[1],y,84,0,7);g.fill()}g.fillRect(X0[2]-28,380,56,470);g.fillRect(X0[2]-120,250,240,150)}),1.15,1.0,0,0,.022);
   const t=(n,f)=>{const g=own(part(n));f(g);return g.group};H.tools=[t('toolDriver',g=>{g.cyl(['plastic',{color:'#e07a1f'}],.05,.3,0,.14,0,{seg:18,bevel:.02});g.cyl(nickel,.016,.32,0,-.17,0,{seg:10})}),t('toolWrench',g=>{g.box(nickel,.065,.5,.03,0,0,0,{r:.01});for(const s of [-1,1])g.sleeve(nickel,.08,.04,.035,0,s*.25,0,{axis:'z',seg:6})}),t('toolMallet',g=>{g.cyl(['wood',{color:'#b88850'}],.028,.5,0,-.08,0,{seg:14});g.cyl(black,.075,.24,0,.18,0,{axis:'x',seg:24,bevel:.015})})];
   const b=own(part('tagBox',-.78,W,.42));H.tagBox=b.group;b.box(red,.5,.03,.42,0,.02,0,{r:.01});for(const s of [-1,1]){b.box(red,.5,.28,.025,0,.15,s*.21,{r:.01});b.box(red,.025,.28,.42,s*.25,.15,0,{r:.01})}sign(b,'RED TAG',0,.15,.226,.44,.16,{back:'#c8262b',k:.6});
   const m=own(part('benchMess',0,W,0));H.mess=m.group;m.lathe(pale,[[.07,.02],[.085,.2,.01],[.1,.2,.01],[.085,0,.02],[0,0]],.05,.01,.5,{seg:26});m.ring(pale,.05,.012,.16,.11,.5,{axis:'z',seg:20,thin:8});m.ball(['cloth',{color:'#8a4a3a'}],.13,-.35,.05,.1,{seg:14}).scale.set(1.3,.42,1);m.sleeve(['plastic',{color:'#d9c48e'}],.12,.07,.05,.42,.04,.1,{seg:28});for(const [x,zz,r] of [[-.28,.56,.4],[.62,-.08,1.2],[-.62,-.05,2]])m.sleeve(alu,.06,.24,.015,x,.07,zz,{rot:[PI/2,0,r],seg:16});m.box(card,.36,.2,.28,-.52,.11,-.2,{r:.01,rot:[0,.4,0]});for(let i=0;i<9;i++)m.cyl(nickel,.016,.09,-.1+((i*5)%7-3)*.12,.02,.3+((i*3)%5-2)*.07,{rot:[PI/2,0,i],seg:8});
   const tg=own(part('taggedStuff',-.78,W+.05,.42));H.tagged=tg.group;tg.box(card,.3,.18,.2,-.05,.12,-.05,{r:.01,rot:[0,.3,.2]});tg.sleeve(['plastic',{color:'#d9c48e'}],.11,.07,.05,.1,.22,.05,{rot:[1.1,0,.3],seg:24});tg.ball(['cloth',{color:'#8a4a3a'}],.1,.12,.12,-.08,{seg:12});tg.sleeve(alu,.05,.24,.012,-.1,.24,.06,{rot:[.4,0,1.2],seg:14});
   const gr=own(part('benchGrime',0,W+.012,.25));H.grime=gr.group;gr.print(print(900,600,(g,w,h)=>{const r=Rig.rng(5);for(let i=0;i<46;i++){const x=80+r()*(w-160),y=70+r()*(h-140),s=18+r()*62,q=g.createRadialGradient(x,y,2,x,y,s);q.addColorStop(0,'rgba(176,140,84,.9)');q.addColorStop(.7,'rgba(140,108,64,.5)');q.addColorStop(1,'rgba(70,55,35,0)');g.fillStyle=q;g.fillRect(x-s,y-s,2*s,2*s)}}),1.5,.85,0,0,0,[-PI/2,0,0]);
   const c=own(part('cleanKit',.8,W,.4));H.clean=c.group;c.lathe(['plastic',{color:'#e9eef0',rough:.3}],[[0,.34],[.045,.34,.01],[.05,.28,.03],[.11,.2,.04],[.11,0,.02],[0,0]],-.14,0,0,{seg:28});c.box(blue,.1,.08,.16,-.14,.38,.03,{r:.02});c.box(red,.03,.09,.03,-.14,.32,.09,{r:.008});c.box(['wood',{color:'#b88850'}],.34,.05,.09,.12,.13,.06,{r:.02});c.many(black,form.cyl(.009,.1,{seg:5}),Array.from({length:44},(_,i)=>[.12-.14+(i%11)*.028,.06,.03+Math.floor(i/11)*.02]));c.print(print(300,150,(g,w,h)=>{g.fillStyle='#1f6fae';g.fillRect(0,0,w,h);text(g,'CLEAN',w/2,h/2+4,84,'#fff',{a:'center',w:800})}),.17,.085,-.14,.11,.111);
   const s=own(part('ruleCard',.79,W+1.2,-.52));H.rule=s.group;s.box(['paper',{color:'#fbfaf2'}],.36,.62,.015,0,0,0,{r:.004});const rc=live(540,930,(g,w,h,o)=>{g.fillStyle=o.on?'#e9f4ea':'#fbfaf2';g.fillRect(0,0,w,h);g.fillStyle='#1f6fae';g.fillRect(0,0,w,150);text(g,'THE RULE',w/2,82,86,'#fff',{a:'center',w:800});['Who?','What?','How often?'].forEach((t,i)=>{text(g,t,34,240+i*220,60,'#4a565d');text(g,o.on?['Each shift','Sort, set, shine','Last 5 minutes'][i]:'_________',34,318+i*220,o.on?58:60,'#16212b',{w:800})})});H.ruleC=rc;s.print(rc.m,.36,.62,0,0,.009);
   const wk=own(part('weekChart',-.79,W+1.2,-.52));H.week=wk.group;wk.box(['paper',{color:'#fbfaf2'}],.36,.62,.015,0,0,0,{r:.004});const wc=live(540,930,(g,w,h,o)=>{g.fillStyle='#fbfaf2';g.fillRect(0,0,w,h);g.fillStyle='#2a6a45';g.fillRect(0,0,w,150);text(g,'EVERY WEEK',w/2,82,72,'#fff',{a:'center',w:800});for(let i=0;i<5;i++){const y=250+i*145;text(g,['MON','TUE','WED','THU','FRI'][i],40,y,68,'#16212b',{w:800});g.strokeStyle='#4a565d';g.lineWidth=7;g.strokeRect(370,y-50,100,100);if(i<(o.n||0)){g.strokeStyle='#1f8a47';g.lineWidth=18;g.beginPath();g.moveTo(385,y);g.lineTo(412,y+32);g.lineTo(460,y-36);g.stroke()}}});H.weekC=wc;wk.print(wc.m,.36,.62,0,0,.009)}
  { // the next die on its cart, and the first piece with its gauge
   const q=own(part('dieCart',X[1]+1.6,0,2.9));H.dieCart=q.group;for(const x of [-.4,.4])for(const z of [-.3,.3]){q.box(yellow,.06,1.5,.06,x,.86,z,{r:.01});q.sleeve(black,.09,.06,.06,x,.09,z,{axis:'x',seg:20})}for(const y of [.4,1.6])q.box(yellow,.9,.05,.7,0,y,0,{r:.012});q.tube(['steel',{}],[V(.45,1.6,-.28),V(.66,1.95,-.28),V(.66,1.95,.28),V(.45,1.6,.28)],.028,{bend:.1,seg:10});
   const d=own(part('newDie'));H.newDie=d.group;d.box(['steel',{color:'#b08a3a'}],.56,.1,.5,0,.07,0,{r:.015});d.sleeve(['brass',{}],.255,.09,.045,0,.15,0,{seg:36});
   const f=own(part('firstPiece',X[1]+.62,W-.04,.42));H.first=f.group;f.cyl(black,.175,.09,-.12,.045,0,{seg:30,bevel:.02});f.cyl(['paint',{color:'#d9762b'}],.15,.22,-.12,.2,0,{seg:30});f.box(['steel',{color:'#d4d9db',rough:.2}],.46,.05,.03,-.1,.42,.02,{r:.006});for(const s of [-.33,.08])f.box(['steel',{color:'#d4d9db',rough:.2}],.04,.24,.03,s,.31,.02,{r:.006});f.box(black,.2,.11,.05,.02,.45,.03,{r:.015})}
  { // things that show waste
   const q=own(part('extraPallet',5.4,0,3.1));H.extra=q.group;for(const z of [-.5,0,.5])q.box(wood,1.5,.05,.24,0,.235,z,{r:.008});for(const x of [-.62,0,.62])q.box(wood,.12,.19,1.2,x,.11,0,{r:.01});q.many(card,form.box(.42,.42,.42,.012),Array.from({length:27},(_,i)=>[(i%3-1)*.45,.48+Math.floor(i/9)*.43,(Math.floor(i/3)%3-1)*.45]));sign(q,'NO ORDER',0,1.95,.0,1.1,.3,{back:'#8a1b12'});q.box(dark,.05,.35,.05,0,1.72,-.03,{r:.01});
   const c=own(part('wasteCart',-7.6,0,3.1));H.wcart=c.group;c.box(blue,1.3,.07,.8,0,.32,0,{r:.02});for(const x of [-.5,.5])for(const z of [-.3,.3])c.sleeve(black,.12,.08,.07,x,.13,z,{axis:'z',seg:22});c.tube(['steel',{}],[V(-.62,.34,-.34),V(-.72,1.7,-.34),V(-.72,1.7,.34),V(-.62,.34,.34)],.035,{bend:.12,seg:10});c.many(alu,form.sleeve(.15,.22,.025,{seg:22}),Array.from({length:12},(_,i)=>[(i%4-1.4)*.29,.47+Math.floor(i/8)*.23,(Math.floor(i/4)%2-.5)*.34]));sign(c,'TO THE FAR STORE',.05,.33,.41,1.15,.16);
   const s=own(part('idleStool',2.9,0,3.0));H.stool=s.group;s.cyl(mat,.32,.1,0,1.25,0,{seg:36,bevel:.04});s.cyl(nickel,.05,1.1,0,.68,0,{seg:18});s.ring(nickel,.26,.02,0,.5,0,{seg:32});for(let i=0;i<5;i++){const a=i*2*PI/5;s.tube(black,[V(0,.16,0),V(Math.cos(a)*.38,.08,Math.sin(a)*.38)],.035,{seg:8})}s.box(dark,.05,1.0,.05,0,1.75,-.3,{r:.01});s.cyl(pale,.34,.06,0,2.35,-.28,{axis:'z',seg:40});s.print(print(300,300,(g,w)=>{const m=w/2;g.fillStyle='#fff';g.beginPath();g.arc(m,m,142,0,7);g.fill();g.fillStyle='#f0c21c';g.beginPath();g.moveTo(m,m);g.arc(m,m,130,-PI/2,PI/3);g.fill();g.strokeStyle='#16212b';g.lineWidth=12;for(let i=0;i<12;i++){const a=i*PI/6;g.beginPath();g.moveTo(m+Math.cos(a)*112,m+Math.sin(a)*112);g.lineTo(m+Math.cos(a)*134,m+Math.sin(a)*134);g.stroke()}g.beginPath();g.moveTo(m,40);g.lineTo(m,m);g.lineTo(m+52,m+88);g.stroke()}),.62,.62,0,2.35,-.245);sign(s,'NO PARTS YET',0,1.86,-.26,.9,.18);
   const r=own(part('scrapBin',.1,0,3.1));H.scrap=r.group;r.box(red,1.0,.05,.8,0,.06,0,{r:.02});for(const e of [-1,1]){r.box(red,1.0,.8,.04,0,.46,e*.4,{r:.015});r.box(red,.04,.8,.8,e*.5,.46,0,{r:.015})}sign(r,'BAD PARTS',0,.5,.425,.8,.24,{back:'#7a1512',k:.5});for(let i=0;i<7;i++){const g=r.at((i%3-1)*.29,.72+Math.floor(i/3)*.1,(Math.floor(i/3)-1)*.22,[.5*(i%3),i,.9*((i%2)-.5)]);g.cyl(black,.17,.09,0,0,0,{seg:22,bevel:.02});g.cyl(['paint',{color:'#d9762b'}],.145,.22,0,.15,0,{seg:22})}
   const w=own(part('footSteps'));H.steps=w.group;w.many(['paint',{color:'#e9e4d0'}],form.cyl(.11,.012,{seg:16}),Array.from({length:18},(_,i)=>[-6.6+i*.36,.012,2.1+(i%2)*.24,0,0,0,1.45,1,.62]))}
 },{scale:1});
 for(const g of [H.kitCart,H.kanban,H.pin])g.traverse(m=>{if(m.isMesh)m.castShadow=true});

 /* ---------- the board ---------- */
 function draw(g,w,h,o){
  const ink='#eef3f0',dim='#9fb0b8';g.fillStyle='#101a21';g.fillRect(0,0,w,h);g.fillStyle='#1d2c36';g.fillRect(0,0,w,92);text(g,o.head||'LINE 1   TRAIL LANTERN',34,50,54,ink,{w:800});text(g,'Designed by J. A. Orcutt',w-34,50,32,dim,{a:'right'});
  const tile=(x,y,tw,th,l,v,u,c)=>{g.fillStyle='#17242d';g.fillRect(x,y,tw,th);text(g,l,x+20,y+42,44,dim,{w:800});text(g,v,x+20,y+th-68,126,c||ink,{w:800});if(u){g.font='800 126px Inter,Arial,sans-serif';const q=g.measureText(v).width;text(g,u,x+34+q,y+th-44,50,dim)}};
  if(o.mode==='oee'){const F=o.f,B=[['AVAILABILITY',F.a,'400 of 450 min'],['PERFORMANCE',F.p,'432 of 480 made'],['QUALITY',F.q,'424 of 432 good']];B.forEach(([n,v,s],i)=>{const y=120+i*176;text(g,n,40,y+34,52,dim,{w:800});text(g,s,40,y+92,48,ink);g.fillStyle='#22333e';g.fillRect(500,y,860,110);g.fillStyle=['#e0a52a','#3f8fc4','#3fae6b'][i];g.fillRect(500,y,860*v,110);text(g,Math.round(v*100)+' %',1210,y+58,70,'#0f1a20',{a:'right',w:800})});g.fillStyle='#17242d';g.fillRect(1430,120,530,460);text(g,'OEE',1695,190,64,dim,{a:'center'});text(g,o.v?o.v+'%':'?',1695,350,170,o.ok?'#6fe09a':ink,{a:'center',w:800});text(g,'one shift, station 3',1695,520,46,dim,{a:'center'});return}
  if(o.mode==='change'){const R=[['ALL WITH THE PRESS STOPPED',[['Find die',5,1],['Get tools',6,1],['Swap',4,1],['Clamp',2,1],['Check',3,1],['Put away',4,1]]],['GET READY FIRST',[['Find die',5,0],['Get tools',6,0],['Swap',4,1],['Clamp',2,1],['Check',3,1],['Put away',4,0]]]];R.forEach(([n,L],r)=>{if(r&&!o.two)return;const y=130+r*262;let x=40;text(g,n,40,y+22,50,ink,{w:800});text(g,`press stopped ${L.reduce((s,q)=>s+q[1]*q[2],0)} min`,w-40,y+22,56,r?'#6fe09a':'#ffb0a0',{a:'right',w:800});for(const [t,m,s] of L){const b=m*79;g.fillStyle=s?'#c5473c':'#2f8a56';g.fillRect(x,y+56,b-8,120);text(g,t,x+b/2-4,y+94,m<3?33:42,'#fff',{a:'center',w:700});text(g,m+' min',x+b/2-4,y+144,m<3?38:46,'#fff',{a:'center',w:800});x+=b}});text(g,'Red: the press stands still.   Green: it still makes parts.',40,h-26,42,dim);return}
  tile(34,116,410,226,'TAKT',o.takt?String(o.takt):'?',o.takt?'sec':'','#ffd76a');tile(464,116,410,226,'MADE',Rig.num(o.made||0),'','#eef3f0');tile(34,364,410,262,'CLOCK',o.clock||'0:00','h');tile(464,364,410,262,o.first?'FIRST ONE OUT':'WAITING',o.first||String(o.wip||0),o.first?'min':'',o.first?(+o.first<4?'#6fe09a':'#ffc46a'):'#eef3f0');
  const x0=930,x1=1960,y0=560,k=4.6;text(g,'SECONDS FOR ONE LANTERN',x0+24,138,44,dim,{w:800});(o.ct||[]).forEach((v,i)=>{const x=x0+24+i*206,t=o.bars;g.fillStyle='#22333e';g.fillRect(x,y0-400,150,400);if(t){g.fillStyle=o.takt&&v>o.takt?'#d9553f':'#3fae6b';g.fillRect(x,y0-v*k,150,v*k);text(g,String(v),x+75,y0-v*k+48,82,'#0f1a20',{a:'center',w:800})}else text(g,'?',x+75,y0-190,110,dim,{a:'center',w:800});text(g,FACTS.names[i],x+75,y0+46,48,ink,{a:'center',w:800})});
  if(o.bars&&o.takt){const y=y0-o.takt*k;g.strokeStyle='#ffd76a';g.lineWidth=8;g.setLineDash([26,16]);g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();g.setLineDash([]);text(g,'takt',x1-6,y-30,48,'#ffd76a',{a:'right',w:800})}
  if(o.big){g.fillStyle='#b3261e';g.fillRect(0,0,w,92);text(g,o.big,w/2,50,58,'#fff',{a:'center',w:900})}}

 /* ---------- the lanterns on the line ---------- */
 let P=null,ptr=0,tokens=[],lanes=[[],[],[],[]],busy=[],free=[],rig=null,ticking=false,flow=null,lit='',painted='';H.t=0;H.made=0;
 const m4=new T.Matrix4(),q0=new T.Quaternion(),one=V(1,1,1),pos=V(),tilt=new T.Quaternion(),hue=new T.Color();
 const slot=(i,q)=>{const l=Math.floor(q/9),r=q%9,s=i+1;return V(LX[i]+.42-(r%3)*.42,W-.005+l*TALL[s],.1+[0,.42,-.42][Math.floor(r/3)])};
 const dock=n=>V(8.15+(n%3-1)*.45,.26+Math.floor(n/9)*.43,(Math.floor(n/3)%3-1)*.45);
 const spawn=()=>{const id=free.pop();if(id===undefined)return null;const t={id,stage:1,at:V(-6.9,W+.02,.32),to:null,lie:true};tokens.push(t);return t},drop=t=>{const i=tokens.indexOf(t);if(i>=0)tokens.splice(i,1);free.push(t.id)};
 /** One event of the plan: a station takes a lantern, or it is done with one. A full lane or pallet shows only as many as fit. */
 function event([,end,i]){
  if(!end){let t;if(!i)t=spawn();else{const L=lanes[i-1];t=L.pop();if(t?.ghost){t=spawn();if(t){t.stage=i;t.at.copy(slot(i-1,26))}}}busy[i]={t};if(t){t.to=SPOT[i].clone();t.lie=!i;t.hold=true}}
  else{const t=busy[i]?.t;busy[i]=null;if(t){t.stage=i+1;t.lie=false;t.hold=false}
   if(i<4){const L=lanes[i],n=L.length;if(t&&n<27){t.to=slot(i,n);L.push(t)}else{if(t)drop(t);L.push({ghost:true})}}
   else{H.made++;if(t){const n=(H.made-1)%27;if(!n&&H.made>1)for(const o of tokens.filter(o=>o.out))drop(o);t.out=true;t.to=dock(n)}}}}
 /** A lane that shows a number of lanterns that did not fit. When one goes, the top one of the pile goes. */
 const wip=()=>lanes.reduce((s,l)=>s+l.length,0);
 function place(){
  const L=H.lots;for(const k in L)L[k].count=0;   // only the pieces that are there are drawn

  for(const t of tokens){if(st.bad&&busy[2]?.t===t)continue;const s=t.stage,put=(l,y,o)=>{pos.set(t.at.x,t.at.y+y,t.at.z);if(o)pos.set(t.at.x,t.at.y+.02,t.at.z);m4.compose(pos,o||q0,one);l.setMatrixAt(l.count++,m4)};
   if(s===1){if(t.lie){tilt.setFromAxisAngle(V(0,0,1),PI/2);put(L.raw,0,tilt)}else put(L.raw,.11)}
   else if(s<5){put(L.base,.045);put(L.body,.2);if(s>2){put(L.lens,.43);put(L.cap,.585);L.lens.setColorAt(L.lens.count-1,s>3?hue.setRGB(2.1,1.7,.8):hue.setRGB(.72,.78,.76))}}
   else{put(L.box,.21);put(L.tape,.21)}}
  for(const k in L){L[k].instanceMatrix.needsUpdate=true}if(L.lens.instanceColor)L.lens.instanceColor.needsUpdate=true}
 const clock=t=>{const m=Math.floor(t/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
 function paint(hard){const o={mode:st.mode,takt:st.takt,made:H.made,clock:clock(H.t),wip:wip(),ct:st.ct,bars:st.bars,big:st.big,head:st.head,first:st.firstOut,...(st.say||{})},k=JSON.stringify(o),now=performance.now();if(k===painted||(!hard&&now-(paint.at||0)<140))return;paint.at=now;painted=k;H.board.set(o)}
 function lights(){const c=X.map((x,i)=>st.lamp?.[i]??(st.stop?'y':busy[i]?'g':P&&H.t>0&&ptr<P.ev.length?'w':'g')).join('');if(c===lit)return;lit=c;const on={r:2,y:1,w:1,g:0};X.forEach((x,i)=>{for(let j=0;j<3;j++)H.lamps.setColorAt(i*3+j,hue.set(on[c[i]]===j?['#2bd66b','#ffc52e','#ff3b2f'][j]:['#123a22','#3d3312','#3f1512'][j]))});H.lamps.instanceColor.needsUpdate=true}
 function machines(){
  const ph=i=>{const b=busy[i];if(!b||!P||st.still)return-1;let a=0,k=P.S[i];for(let j=Math.max(0,done[i]-1);j<k.length;j++)if(k[j]<=H.t&&P.D[i][j]>H.t){a=(H.t-k[j])/P.ct[i];break}return a},bump=(p,a,b)=>p<0?0:clamp(Math.min((p-a)/.12,(b-p)/.12),0,1);
  const s=ph(0);H.sawArm.rotation.x=-.42+.4*smooth(bump(s,.25,.85));H.blade.rotation.x=H.t*.9;const p=ph(1);H.ram.position.y=W+.98-(st.ram??smooth(bump(p,.35,.75)))*.18;const a=ph(2);H.driver.position.y=W+1.0+.02-smooth(bump(a,.45,.8))*.0;const t=ph(3);H.probe.position.y=W+1.0-smooth(bump(t,.2,.9))*.07;
  const k=t>.3?1:0;if(k!==machines.k){machines.k=k;H.testLcd.set({on:k})}}
 let done=[0,0,0,0,0];
 function run(t){if(!P)return;while(ptr<P.ev.length&&P.ev[ptr][0]<=t){const e=P.ev[ptr++];event(e);if(e[1])done[e[2]]=e[3]+1}H.t=t;for(const b of busy)if(b?.t&&b.t.stage===1&&b.t.lie)b.t.at.y=b.t.to.y}
 const snap=()=>{for(const t of tokens)if(t.to)t.at.copy(t.to)};
 function tick(dt){dt=Math.min(dt,.05);let go=false;
  if(flow){const t=Math.min(flow.to,H.t+dt*flow.speed);run(t);if(t>=flow.to)flow=null;go=true}
  for(const t of tokens){if(!t.to)continue;const d=t.at.distanceTo(t.to);if(d>.004){go=true;const k=Math.min(1,dt*9);t.at.lerp(t.to,k)}else t.at.copy(t.to)}
  place();machines();lights();paint(!go);if(!go){ticking=false;return false}}
 const wake=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking){ticking=true;r.tick(tick)}r.wake(300)};
 /** Go to a moment. Lanterns glide there. */
 H.at=t=>{run(t);machines();wake()};
 /** Let the line run by itself: this many seconds of the line in one second, until that moment. */
 H.flow=(speed,to)=>{flow=speed?{speed,to}:null;wake()};
 /** Start with an empty line, then stand at moment t. how: ct, cards, batch, n. */
 H.start=(t=0,how={})=>{Object.assign(st,how);P=plan({ct:st.ct,cards:st.cards??1e9,batch:st.batch||1,n:st.n||720});ptr=0;tokens=[];lanes=[[],[],[],[]];busy=[];done=[0,0,0,0,0];free=Array.from({length:H.N},(_,i)=>H.N-1-i);H.made=0;H.t=0;flow=null;run(t);snap();place();machines();lights();paint(true);wake()};
 H.set=o=>{Object.assign(st,o);lit='';machines();lights();paint(true);wake();(rig||Rig.current?.rig)?.shade()};
 H.wip=wip;H.laneCount=i=>lanes[i].length;
 /** The first finished lantern when they move in batches, in minutes. */
 H.firstOut=b=>{const p=plan({ct:st.ct,batch:b,n:b});return p.D[4][0]/60};
 H.batch=b=>{const f=H.firstOut(b);H.start(f*60+1,{batch:b,n:Math.max(60,b*4),firstOut:Rig.num(f,1)});H.fo=f;(rig||Rig.current?.rig)?.shade()};
 H.oee=()=>{const o=FACTS.oee,a=(o.plan-o.stop)/o.plan,p=o.made*o.ideal/((o.plan-o.stop)*60),q=o.ok/o.made;return{a,p,q,all:a*p*q}};

 /* ---------- where things may go ---------- */
 H.cartSpots=()=>({atSaw:V(-6,.02,1.75),atPress:V(-3,.02,1.75),atBuild:V(0,.02,1.75),atTest:V(3,.02,1.75)});
 H.cardSpots=()=>({cardPress:V(-3,W+1.25,.95),cardTest:V(3,W+1.25,.95),cardStock:V(-8.1,W+1.25,1.15)});
 H.pinSpots=()=>({pinRight:V(.33,W+.14,.12),pinLeft:V(-.33,W+.14,.12),pinBack:V(0,W+.14,-.21)});
 /** The five steps at the bench. 0: a mess. 5: a week later. */
 const HOME=[[-.315,W+1.02],[0,W+.98],[.315,W+.95]],LOOSE=[[-.02,W+.06,.12,.9],[.36,W+.03,.48,-.6],[-.42,W+.08,.36,1.9]];
 H.five=n=>{H.mess.visible=n<1;H.tagged.visible=n>=1;H.grime.visible=n<3;H.tools.forEach((g,i)=>{if(n>=2){g.position.set(HOME[i][0],HOME[i][1],-.49);g.rotation.set(0,0,0)}else{const [x,y,z,r]=LOOSE[i];g.position.set(x,y,z);g.rotation.set(-PI/2,0,r)}});H.ruleC.set({on:n>=4});H.weekC.set({n:n>=5?5:0});(rig||Rig.current?.rig)?.shade()};
 /** The press changes over. new: the die waits on the cart far away, on the cart beside the press, or it is in the press. */
 H.die=where=>{H.dieCart.position.set(X[1]+(where==='far'?1.7:.0),0,where==='far'?3.2:1.75);const c=H.dieCart.position;H.newDie.position.set(where==='in'?X[1]:c.x-.0,where==='in'?W-.06:1.62,where==='in'?.12:c.z);H.oldDie.position.set(where==='in'?c.x:X[1],where==='in'?1.62:W-.06,where==='in'?c.z:.12);(rig||Rig.current?.rig)?.shade()};
 H.lever=v=>{H.clampLever.rotation.y=mix(1.5,0,v);wake()};
 H.attach=r=>{rig=r;for(const o of [H.kitCart,H.kanban,H.pin])r.world.attach(o)};

 const ALWAYS=['bins','nest','oldDie','clamp','pressStop','cord'],EXTRA={kitCart:'cart',kanban:'card',wi:'wi',bad:'bad',hide:'hide',fix:'fix',fixBody:'fix',pin:'fix',panel:'five',tagBox:'five',clean:'five',rule:'five',week:'five',mess:'five',tagged:'five',grime:'five',dieCart:'die',newDie:'die',first:'first',extra:'waste',wcart:'waste',stool:'waste',scrap:'waste',steps:'waste'};
 /** One known state. how: ct, cards, batch, t (seconds into the shift), takt, bars, mode, and what is there: cart, card, wi, bad, hide, fix, five (0 to 5), die, first, waste. */
 H.scene=(name,o={})=>{for(const k in st)delete st[k];Object.assign(st,{ct:FACTS.good,takt:54,bars:true},o);H.where=name;lit='';painted='';
  for(const k of ALWAYS)H[k].visible=true;for(const k in EXTRA)H[k].visible=!!o[EXTRA[k]]||(k!=='first'&&o[EXTRA[k]]===0);for(const g of H.tools)g.visible='five'in o;H.cord.visible=!('five'in o||o.wi||o.fix);
  if('five'in o){H.bins.visible=H.nest.visible=false;H.five(o.five)}if(o.fix||o.wi)H.bins.visible=!!o.wi;if(o.fix)H.nest.visible=false;
  if(o.cart)H.kitCart.position.set(1.5,.02,3.0),H.kitCart.rotation.set(0,0,0);if(o.card)H.kanban.scale.setScalar(1.45),H.kanban.position.set(0,W+1.2,1.6),H.kanban.rotation.set(0,0,0);if(o.fix){H.pin.position.set(1.02,W+.5,.95);H.pin.rotation.set(0,0,0);H.fixBody.position.set(0,W+1.1,.12);H.fixBody.rotation.set(0,0,0)}
  H.die(o.die||'far');H.lever(1);H.stopCap.position.z=.12;H.cord.position.y=3.42;H.badTop.rotation.set(0,0,.2);H.badTop.position.set(.0,.335,0);H.testLcd.set({});machines.k=0;H.fo=0;
  H.start(o.t??0);(rig||Rig.current?.rig)?.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 lineFloor:['Floor','Yellow lines keep the walkway free.'],stockRack:['Raw tube','Long aluminum tubes. Here the lantern begins.'],sawStation:['Station 1, cut','A cold saw cuts one body from the tube.'],pressStation:['Station 2, press','A press pushes the base onto the body.'],asmStation:['Station 3, build','Here the lantern gets its seal, lens and cap.'],testStation:['Station 4, test','It switches the lantern on and checks the light.'],packStation:['Station 5, pack','Each good lantern goes into a box.'],shipPallet:['Shipping pallet','Boxes for the customer.'],
 laneA:['Lane after the saw','Cut bodies wait here for the press.'],laneB:['Lane after the press','Bodies with a base wait here for the build bench.'],laneC:['Lane after the build bench','Lanterns wait here for the test.'],laneD:['Lane after the test','Tested lanterns wait here for a box.'],
 lineSigns:['Station signs','Number and job of each station.'],stackLights:['Lamps','Green: running. Yellow: waiting or help needed. Red: stopped.'],cordRail:['Cord posts','They hold the stop cord.'],andonCord:['Andon cord','Pull it when something is wrong.'],lineBoard:['Line board','What the line does right now.'],lanterns:['Lanterns','The product of this training line.'],
 partBins:['Bins with small parts','Seals, lenses, screws and caps.'],nest:['Fixture','It holds the body still.'],oldDie:['The die in the press','The tool that holds the part under the ram.'],newDie:['The next die','For the larger lantern.'],dieCart:['Die cart','It brings the next die.'],pressClamp:['Clamp','It holds the die still.'],pressStop:['Stop button','It stops the press.'],firstPiece:['First piece and caliper','Measure the first part before you run.'],
 kitCart:['Rack with parts in reach','It saves steps and time at one station.'],kanbanCard:['Kanban card','It says what to make, how many, and where.'],wiSheet:['Work instruction','The best known way to do this job.'],wiSet:['Line 1','Set the body in the fixture.'],wiSeal:['Line 2','Lay the seal in the groove.'],wiLens:['Line 3','Push the lens on.'],wiDrive:['Line 4','Drive three screws.'],wiCheck:['Line 5','Look all around the lens.'],wiStop:['Last line','What to do when a point fails.'],
 badLamp:['Lantern with a gap','Its lens does not sit flat.'],hideBin:['Box under the bench','Somebody wrote LATER on it.'],fixture:['Fixture plate','A ring that holds the body.'],fixBody:['Lantern body','It has a switch in front and one notch in its base.'],locPin:['Locating pin','A steel pin for the fixture.'],
 toolPanel:['Tool board','Each tool has its shape on the board.'],toolDriver:['Screwdriver','It belongs on the tool board.'],toolWrench:['Wrench','It belongs on the tool board.'],toolMallet:['Mallet','It belongs on the tool board.'],tagBox:['Red tag box','For things that this job does not need.'],benchMess:['Clutter','Does this job need it?'],taggedStuff:['Tagged things','Somebody decides where they go.'],benchGrime:['Dirt','Oil and dust hide a problem.'],cleanKit:['Brush and spray','For cleaning the bench.'],ruleCard:['Rule card','Who does what, and how often.'],weekChart:['Week chart','It shows that the habit is alive.'],
 extraPallet:['Pallet with no order','Finished lanterns that nobody asked for.'],wasteCart:['Cart to the far store','Parts on a long trip.'],idleStool:['Stool and clock','Somebody has nothing to work on.'],scrapBin:['Bin of bad parts','They did not pass.'],footSteps:['Foot steps','Every trip to get something.']});
})();
