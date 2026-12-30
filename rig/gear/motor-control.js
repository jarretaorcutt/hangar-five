/* The motor starter of the lesson "Start a motor safely".
   Rig.Gear['motor-control']() gives back {group, scene(name,how)} and the moving pieces. On the bench stand an open control panel, a push button station, a three-phase motor and a board that draws the control circuit.
   What the student sees is worked out from the circuit: see solve(). A wire glows when it has voltage. Yellow beads swing where current flows, because AC goes back and forth.
   Panel, from top to bottom: breaker CB1, contactor K1 (and K2 for reverse), overload relay OL, terminal strip. On the right the control transformer T1 and its fuse F1.
   All numbers of the motor belong to this training motor. Drawn at about three times life size.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),K=Rig.Kit,{TOP,text,live,bench}=K;
/** This training motor and panel. */
const FACTS={supply:480,ctl:120,hp:5,fla:6.6,flaLow:13.2,rpm:1745,sync:1800,sf:1.15,run:6.2,start:39.6,jam:13.2};
Rig.MotorControl=FACTS;
const PZ=-1,W=(x,y,z=0)=>V(x-1.5,TOP+.04+y,PZ+z);
const HUE={brown:'#8a5230',orange:'#e07a1f',yellow:'#e6c026',red:'#cf2a2a',white:'#e4e2d8'};

G['motor-control']=()=>{
 const H={},st={},LIVE='#d3341f',DEAD='#44525b';H.st=st;
 const dark=['plastic',{color:'#24292d',rough:.45}],grey=['plastic',{color:'#5d676e',rough:.5}],pale=['plastic',{color:'#c9ced0',rough:.5}],nickel=['chrome',{color:'#c9ced1',rough:.24}],silver=['chrome',{color:'#eef1f3',rough:.2}],copper=['copper',{color:'#c9764a'}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
 /** Each net is one color of wire that lights up when it has voltage. */
 const nets={},halos=[];
 const net=(n,c)=>{const col=new T.Color(HUE[c]),m=new T.MeshStandardMaterial({color:col.clone(),roughness:.42,emissive:col.clone(),emissiveIntensity:0}),h=new T.MeshBasicMaterial({color:col.clone().lerp(new T.Color('#fff2b0'),.45),transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false});halos.push(h);nets[n]={m,h,col};return nets[n]};
 const P3=['brown','orange','yellow'];P3.forEach((c,i)=>{net('line'+i,c);net('load'+i,c);net('mot'+i,c)});['c1','c2','c3','c5','cr'].forEach(n=>net(n,'red'));net('x2','white');
 const paths={};
 const wire=(q,n,pts,r=.055,key)=>{q.wire(nets[n].m,pts,r,{seg:8});q.wire(nets[n].h,pts,r*1.8,{seg:6});if(key)paths[key]=pts};

 H.group=Rig.gear((k,part)=>{
  bench(part);
  /* ---- the enclosure, its door taken off ---- */
  const E=part('mcPanel'),pc=['powder',{color:'#aeb6b8'}],y0=TOP+.04;
  E.box(['powder',{color:'#eceeea'}],5.7,5.5,.06,-1.5,y0+2.9,PZ-.03,{r:.02});E.box(pc,6,5.8,.06,-1.5,y0+2.9,PZ-.16,{r:.03});
  for(const x of [-4.5,1.5])E.box(pc,.07,5.8,1.45,x,y0+2.9,PZ+.55,{r:.025});for(const y of [.03,5.77])E.box(pc,6.07,.07,1.45,-1.5,y0+y,PZ+.55,{r:.025});
  for(const y of [1,4.8])E.cyl(['steel',{}],.07,.5,-4.58,y0+y,PZ+1.24,{seg:16});
  for(const [x,y] of [[-4.2,.35],[1.2,.35],[-4.2,5.45],[1.2,5.45]])E.cyl(nickel,.09,.08,x,y0+y,PZ+.03,{axis:'z',seg:6});
  const rail=(x,y,w)=>{E.box(['galv',{}],w,.3,.05,x-1.5,y0+y,PZ+.05,{r:.01});for(const s of [-.13,.13])E.box(['galv',{}],w,.05,.1,x-1.5,y0+y+s,PZ+.07,{r:.01})};rail(-1,4.5,2.6);rail(-.7,2.95,4);rail(-.1,.7,4.9);
  E.sleeve(['galv',{}],.34,.35,.05,-3,y0+5.95,PZ+.42,{seg:28});
  E.print(print(900,240,(g,w,h)=>{g.fillStyle='#f2c21b';g.fillRect(0,0,w,h);g.fillStyle='#15181a';g.beginPath();g.moveTo(110,28);g.lineTo(200,204);g.lineTo(20,204);g.fill();g.fillStyle='#f2c21b';g.beginPath();g.moveTo(118,70);g.lineTo(86,136);g.lineTo(110,136);g.lineTo(98,188);g.lineTo(138,118);g.lineTo(114,118);g.fill();text(g,'480 VOLTS',230,84,92,'#15181a',{w:900});text(g,'THREE-PHASE',232,176,64,'#15181a',{w:800})}),1.75,.467,-1.4,y0+5.42,PZ+.012);
  E.print(print(700,60,(g,w,h)=>text(g,'Designed by J. A. Orcutt',w/2,h/2,44,'#4a565d',{a:'center'})),1.4,.12,.55,y0+.2,PZ+.012);
  const tag=(q,s,x,y,z,w=.5,c='#1a2227',px=74)=>q.print(print(300,110,(g,a,b)=>text(g,s,a/2,b/2+3,px,c,{a:'center',w:800})),w,w*.367,x,y,z);
  /** A named piece on the plate. Its own zero is the plate's front. */
  const on=(n,x,y)=>part(n,x-1.5,y0+y,PZ);
  const screw=(q,x,y,z,r=.075)=>{q.cyl(nickel,r,.05,x,y,z,{axis:'z',seg:16,bevel:.012});q.box(['steel',{color:'#4b5257'}],r*1.4,.018,.012,x,y,z+.024,{r:.003})};
  tag(E,'CB1',-4.1,y0+4.55,PZ+.012,.6);tag(E,'K1',-4.1,y0+3.35,PZ+.012,.6);tag(E,'OL',-4.1,y0+1.75,PZ+.012,.6);tag(E,'T1',-.85,y0+4.6,PZ+.012,.55);tag(E,'F1',.36,y0+3.2,PZ+.012,.5);

  { // CB1
   const q=on('cb1',-1.5,4.5);q.box(dark,1.05,1.3,.6,0,0,.36,{r:.05});q.box(grey,.94,.62,.1,0,0,.68,{r:.04});q.box(['plastic',{color:'#0b0d0e'}],.3,.46,.04,0,0,.725,{r:.02});
   for(let i=0;i<3;i++)for(const s of [-1,1]){q.box(['plastic',{color:'#0f1214'}],.24,.24,.1,(i-1)*.32,s*.5,.62,{r:.02});screw(q,(i-1)*.3,s*.52,.68)}
   q.print(print(300,560,(g,w,h)=>{text(g,'ON',w/2,46,66,'#f3f5f5',{a:'center',w:800});text(g,'OFF',w/2,h-44,66,'#f3f5f5',{a:'center',w:800})}),.32,.6,.3,0,.735);
   const b=q.at(0,0,.66);b.group.userData.keep=true;H.cbLever=b.group;b.box(['plastic',{color:'#e9ebea'}],.16,.16,.36,0,0,.16,{r:.04})}
  const contactor=(id,x,name)=>{
   const q=on(id,x,2.9);q.box(dark,1,1.34,.5,0,0,.3,{r:.05});q.box(grey,.96,.2,.14,0,.55,.6,{r:.03});q.box(grey,.96,.2,.14,0,-.55,.6,{r:.03});for(let i=0;i<3;i++)for(const s of [-1,1])screw(q,(i-1)*.3,s*.55,.69);
   const c=on(id+'Mains',x,2.9);c.box(['plastic',{color:'#e7e4da'}],.94,.5,.05,0,.17,.56,{r:.02});for(let i=0;i<3;i++)for(const y of [.35,-.01]){c.box(copper,.2,.1,.07,(i-1)*.3,y,.61,{r:.01});c.box(silver,.14,.075,.03,(i-1)*.3,y,.655,{r:.008})}
   const mv=c.at(0,.17,0);mv.group.userData.keep=true;for(let i=0;i<3;i++){mv.box(copper,.17,.46,.045,(i-1)*.3,0,.72,{r:.012});for(const y of [.18,-.18])mv.box(silver,.14,.075,.03,(i-1)*.3,y,.69,{r:.008})}mv.box(['plastic',{color:'#e0661d'}],.92,.1,.1,0,0,.79,{r:.02});
   c.box(['lens',{}],.98,.52,.42,0,.17,.79,{r:.03});
   const co=on(id+'Coil',x,2.9);co.box(['plastic',{color:'#e7e4da'}],.94,.3,.05,0,-.27,.56,{r:.02});co.cyl(['copper',{color:'#b8582c'}],.115,.36,0,-.27,.64,{axis:'x',seg:24});for(let i=0;i<9;i++)co.ring(['copper',{color:'#d9895a'}],.116,.008,-.15+i*.0375,-.27,.64,{axis:'x',thin:5,seg:20});for(const s of [-1,1])co.box(['steel',{color:'#6b7378'}],.05,.28,.14,s*.21,-.27,.64,{r:.01});for(const s of [-1,1])screw(co,s*.35,-.3,.6,.07);tag(co,'A1',-.35,-.19,.59,.17,'#1a2227',84);tag(co,'A2',.35,-.19,.59,.17,'#1a2227',84);
   const a=on(id+'Aux',x+.64,2.9);a.box(['plastic',{color:'#33505f'}],.25,.98,.5,0,0,.3,{r:.03});a.box(['plastic',{color:'#e7e4da'}],.19,.34,.03,0,.02,.555,{r:.01});for(const y of [.12,-.08])a.box(silver,.09,.05,.05,0,y,.585,{r:.006});for(const y of [.4,-.36])screw(a,0,y,.56,.06);
   const am=a.at(0,.02,0);am.group.userData.keep=true;am.box(copper,.07,.25,.03,0,0,.7,{r:.006});am.box(['plastic',{color:'#e0661d'}],.17,.06,.06,0,0,.74,{r:.01});tag(a,'13',0,.27,.557,.17,'#fff',84);tag(a,'14',0,-.22,.557,.17,'#fff',84);
   return{mv:mv.group,am:am.group,all:[q.group,c.group,co.group,a.group]}};
  H.k1=contactor('k1',-1.5);H.k2=contactor('k2',0);for(const g of H.k2.all)g.userData.keep=true;
  { // the overload relay
   const q=on('ol1',-1.5,1.75);q.box(['plastic',{color:'#3b444a'}],1,.94,.5,0,0,.3,{r:.05});for(let i=0;i<3;i++){q.box(copper,.12,.1,.05,(i-1)*.3,.52,.6,{r:.01});screw(q,(i-1)*.3,-.34,.57)}
   q.print(print(460,460,(g,w,h)=>{g.save();g.translate(w/2,h/2);for(let i=0;i<=10;i++){const a=(135-27*i+90)*PI/180,c=Math.cos(a),s=-Math.sin(a);g.strokeStyle='#fff';g.lineWidth=i%2?5:9;g.beginPath();g.moveTo(c*140,s*140);g.lineTo(c*162,s*162);g.stroke();if(!(i%2))text(g,String(5+i),c*195,s*195+3,46,'#fff',{a:'center',w:800})}text(g,'AMPS',0,205,38,'#ffd54a',{a:'center',w:800});g.restore()}),.6,.6,-.22,.12,.553);
   const r=q.at(.24,.24,.55);r.group.userData.keep=true;H.olReset=r.group;r.cyl(['plastic',{color:'#2464b8'}],.085,.14,0,0,.03,{axis:'z',seg:22});tag(q,'RESET',.24,.38,.553,.3,'#fff',64);
   q.box(['plastic',{color:'#0b0d0e'}],.24,.1,.02,.24,.07,.55,{r:.01});const f=q.at(.24,.07,.562);f.group.userData.keep=true;H.olFlag=f.group;f.box(['paint',{color:'#ff8a1e'}],.22,.08,.01,0,0,0,{r:.003});
   const c=on('olContact',-1.5,1.75);for(const [x,l] of [[.14,'95'],[.36,'96']]){screw(c,x,-.1,.57,.065);tag(c,l,x,.0,.556,.17,'#fff',84)}
   const d=on('olDial',-1.72,1.87);d.group.userData.keep=true;H.olDial=d.group;d.cyl(['plastic',{color:'#e9ebea'}],.165,.08,0,0,.58,{axis:'z',seg:32});d.box(['paint',{color:'#c8282b'}],.035,.13,.012,0,.075,.625,{r:.004});d.box(['steel',{color:'#525a60'}],.03,.1,.012,0,-.05,.625,{r:.004})}
  { // T1, the control transformer
   const q=on('ct1',1.7,4.55);for(let i=0;i<9;i++)q.box(['steel',{color:'#5b6368',rough:.5}],1.15,1.0,.045,0,0,.18+i*.05,{r:.006});for(const s of [-1,1]){q.box(['cloth',{color:'#d9c58e'}],.62,.38,.86,0,s*.2,.39,{r:.07});q.box(['cloth',{color:'#8d3a24'}],.64,.1,.88,0,s*.2,.39,{r:.03})}
   for(const [y,l] of [[.62,['H1','H4']],[-.62,['X1','X2']]]){q.box(dark,1.12,.2,.3,0,y,.36,{r:.03});l.forEach((s,i)=>{screw(q,(i?1:-1)*.35,y,.53);tag(q,s,(i?1:-1)*.12,y,.515,.2,'#fff',84)})}q.print(print(420,150,(g,w,h)=>{g.fillStyle='#f3f1e6';g.fillRect(0,0,w,h);text(g,'480 V',14,46,56,'#1a2227',{w:800});text(g,'to 120 V',150,108,56,'#1a2227',{w:800})}),.6,.214,0,0,.835);
   for(const [x,y] of [[-.52,.44],[.52,.44],[-.52,-.44],[.52,-.44]])q.cyl(nickel,.06,.52,x,y,.4,{axis:'z',seg:6})}
  { // F1, the control fuse
   const q=on('f1',1.35,3.05);q.box(dark,.36,.92,.18,0,0,.12,{r:.03});for(const s of [-1,1]){q.box(copper,.2,.14,.2,0,s*.24,.28,{r:.02});screw(q,0,s*.39,.25,.06);q.cyl(['brass',{}],.1,.13,0,s*.24,.4,{seg:24})}q.cyl(['enamel',{color:'#f1ece0'}],.093,.4,0,0,.4,{seg:24})}
  { // the terminal strip
   const q=on('mcTerms',0,.7),cell=(x,l,c='#c9ced0')=>{q.box(['plastic',{color:c}],.26,.62,.42,x,0,.28,{r:.025});for(const s of [-1,1])screw(q,x,s*.2,.5,.065);tag(q,l,x,0,.494,.25,'#1a2227',78)};
   ['T1','T2','T3'].forEach((l,i)=>cell(-1.8+i*.3,l));cell(-.9,'GND','#3f9a57');['1','2','3','5'].forEach((l,i)=>cell(.6+i*.3,l))}

  /* ---- wires ---- */
  const wl=part('wLine'),wd=part('wLoad'),wm=part('wMotor'),wc=part('wControl');
  for(let i=0;i<3;i++){const x=-1.8+i*.3;
   wire(wl,'line'+i,[W(x*.45-.82,6.25,.42),W(x*.7-.45,5.75,.45),W(x,5.4,.6),W(x,5.03,.72)]);
   wire(wd,'load'+i,[W(x,3.98,.72),W(x,3.75,.8),W(x,3.45,.72)],.055,'load'+i);
   wire(wd,'load'+i,[W(x,2.35,.72),W(x,2.27,.72),W(x,2.2,.66)],.05);
   wire(wm,'mot'+i,[W(x,1.4,.6),W(x,1.2,.72),W(x,.9,.55)],.055,'out'+i);
   wire(wm,'mot'+i,[W(x,.5,.55),W(x+.1,.3,.62),W(x+.7,.2+i*.05,.5),W(1.2,.18+i*.09,.34),W(2.9,.24+i*.1,.3),W(4.4,.7+i*.12,.35),W(5.2,1.9+i*.08,.75),W(5.68,2.45+i*.05,1.02+i*.09)],.06,'lead'+i)}
  wire(wd,'load0',[W(-1.8,3.8,.8),W(-1.4,3.78,1),W(-.1,3.78,.6),W(.7,3.9,.4),W(.95,4.6,.4),W(1.05,5.25,.5),W(1.35,5.17,.56)],.04);wire(wd,'load1',[W(-1.5,3.7,.82),W(-1.1,3.68,1),W(0,3.68,.6),W(.82,3.8,.35),W(1.02,4.6,.3),W(1.1,5.38,.45),W(1.8,5.4,.5),W(2.05,5.17,.56)],.04);
  wire(wc,'c1',[W(1.35,3.93,.56),W(1.35,3.7,.6),W(1.35,3.44,.3)],.04,'x1');
  wire(wc,'c1',[W(1.35,2.66,.3),W(1.32,2.4,.4),W(.7,1.7,.35),W(.6,1.2,.45),W(.6,.9,.55)],.04,'f1');
  wire(wc,'c2',[W(.9,.9,.55),W(.88,1.12,.5),W(.5,1.5,.2),W(-.4,1.6,.2),W(-.62,2.1,.2),W(-.62,3.2,.24),W(-.7,3.42,.5),W(-.86,3.3,.58)],.04);
  wire(wc,'c5',[W(1.5,.9,.55),W(1.48,1.05,.5),W(.9,1.38,.24),W(-.3,1.45,.28),W(-.68,1.9,.4),W(-.74,2.3,.52),W(-.86,2.54,.58)],.04);
  wire(wc,'c3',[W(1.2,.9,.55),W(1.16,1.06,.72),W(.6,1.17,.84),W(-1.6,1.17,.88),W(-2.2,1.24,.8),W(-2.3,1.7,.6),W(-2.28,2.4,.6),W(-1.86,2.6,.63)],.04,'a1');
  wire(wc,'cr',[W(-1.14,2.6,.63),W(-.96,2.44,.86),W(-.94,1.95,.86),W(-1.1,1.7,.75),W(-1.36,1.65,.6)],.04,'a2');
  wire(wc,'x2',[W(-1.14,1.65,.6),W(-.96,1.5,.76),W(-.6,1.32,.6),W(1.6,1.32,.42),W(2.45,1.5,.35),W(2.5,3.4,.35),W(2.3,3.8,.5),W(2.05,3.93,.56)],.04,'x2');
  const cable=(n,i,key)=>wire(wc,n,[W(.6+i*.3,.5,.55),W(.8+i*.3,.34,.7),W(2.4,.4+i*.07,.75),W(3.1,.6+i*.05,.9),W(3.45+i*.09,1.2,1.08),W(3.5+i*.1,2.05,1.1)],.04,key);['c1','c2','c3','c5'].forEach((n,i)=>cable(n,i,'st'+i));
  { // what the second contactor needs
   const q=part('k2Wires');q.group.userData.keep=true;H.k2w=q.group;for(let i=0;i<3;i++){const a=-1.8+i*.3,b=-.3+i*.3;wire(q,'load'+i,[W(a,3.5,.74),W(a+.1,3.62+i*.05,1.02),W(b-.12,3.62+i*.05,1.02),W(b,3.5,.74)],.05);wire(q,'mot'+i,[W(-.3+(2-i)*.3,2.34,.74),W(-.36+(2-i)*.3,2.16-i*.05,.98),W(a+.12,2.16-i*.05,1.0),W(a,2.3,.76)],.05,'swap'+i)}
   const m=part('interlock',-.77-1.5,y0+3.12,PZ+.95);m.group.userData.keep=true;H.ilock=m.group;m.box(['plastic',{color:'#e2b521'}],1.05,.12,.08,0,0,0,{r:.03});m.cyl(nickel,.07,.18,0,0,.02,{axis:'z',seg:20});for(const s of [-1,1])m.box(['plastic',{color:'#e2b521'}],.1,.12,.18,s*.48,0,-.08,{r:.02})}

  /* ---- the push button stations ---- */
  const station=(name,rows)=>{const q=part(name,2.15,y0+3,.1);q.group.userData.keep=true;q.box(['powder',{color:'#c3c9c8'}],.92,2.15,.62,0,0,0,{r:.09,s:3});q.box(['aluminum',{color:'#dfe3e4'}],.8,2,.02,0,0,.312,{r:.008});q.cyl(['galv',{}],.09,2,0,-2,-.05,{seg:20});q.cyl(['steel',{color:'#59636a'}],.34,.06,0,-2.97,-.05,{seg:32});for(const [x,y] of [[-.35,.95],[.35,.95],[-.35,-.95],[.35,-.95]])q.cyl(nickel,.035,.02,x,y,.325,{axis:'z',seg:12});
   const out={};rows.forEach(([n,l,c,y,stop])=>{q.print(print(400,90,(g,w,h)=>text(g,l,w/2,h/2+3,l.length>6?66:76,'#16212b',{a:'center',w:800})),.62,.14,0,y+.29,.324);const b=part(n,2.15,y0+3+y,.42);b.group.userData.keep=true;b.cyl(nickel,.235,.07,0,0,.02,{axis:'z',seg:40,bevel:.02});const m=b.at(0,0,0);m.group.userData.keep=true;m.cyl(['plastic',{color:c,rough:.35}],stop?.23:.165,stop?.12:.1,0,0,stop?.2:.09,{axis:'z',seg:40,bevel:.035});if(stop)m.cyl(['plastic',{color:c}],.13,.2,0,0,.08,{axis:'z',seg:28});out[n]={all:b.group,cap:m.group}});return{g:q.group,b:out}};
  H.sa=station('stationA',[['btnStart','START','#1f9a4b',.52],['btnJog','JOG','#23282c',-.1],['btnStop','STOP','#cf2020',-.72,1]]);
  H.sb=station('stationB',[['btnFwd','FORWARD','#1f9a4b',.52],['btnRev','REVERSE','#23282c',-.1],['btnStop2','STOP','#cf2020',-.72,1]]);

  /* ---- the motor ---- */
  { const M=part('motor',4.75,y0,.55,[0,-.85,0]),paint=['paint',{color:'#3d5f78'}],h=1.18;H.motor=M.group;M.group.userData.keep=true;
   M.cyl(paint,.93,2.1,0,h,0,{axis:'z',seg:56,bevel:.03});for(let i=0;i<40;i++){const a=i/40*2*PI;if(Math.sin(a)<-.72||(Math.abs(Math.sin(a))<.42&&Math.cos(a)>0)||Math.sin(a)>.9)continue;M.box(paint,.17,.035,2,Math.cos(a)*1,h+Math.sin(a)*1,0,{r:.012,rot:[0,0,a]})}
   M.lathe(paint,[[0,.34],[.24,.34,.03],[.3,.2,.06],[.82,.12,.08],[1.02,0,.03],[1.02,-.1,.02],[0,-.1]],0,h,1.1,{seg:56,rot:[PI/2,0,0]});M.lathe(paint,[[0,.1],[1.02,.1,.03],[1.02,-.02],[0,-.02]],0,h,-1.12,{seg:56,rot:[-PI/2,0,0]});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;M.cyl(nickel,.06,.08,Math.cos(a)*.86,h+Math.sin(a)*.86,1.24,{axis:'z',seg:6})}
   M.lathe(['paint',{color:'#33505f'}],[[.62,.72,.03],[.86,.7,.1],[1.06,.5,.12],[1.06,0,.02]],0,h,-1.16,{seg:56,rot:[-PI/2,0,0]});for(let r=.12;r<.66;r+=.13)M.ring(['paint',{color:'#33505f'}],r,.018,0,h,-1.86,{axis:'z',thin:6});for(let i=0;i<4;i++)M.box(['paint',{color:'#33505f'}],1.3,.03,.03,0,h,-1.86,{r:.008,rot:[0,0,i*PI/4]});
   for(const z of [-.78,.78]){M.box(paint,2.05,.13,.42,0,.07,z,{r:.03});for(const s of [-1,1]){M.box(paint,.12,.62,.34,s*.74,.4,z,{r:.03,rot:[0,0,s*.24]});M.cyl(nickel,.09,.1,s*.88,.17,z,{seg:6})}}
   M.box(paint,.7,.3,.7,0,h+1.02,-.1,{r:.04});M.box(['paint',{color:'#46697f'}],.95,.46,.95,0,h+1.32,-.1,{r:.07});M.box(['paint',{color:'#46697f'}],.99,.06,.99,0,h+1.57,-.1,{r:.02});
   M.box(paint,.1,1.02,1.62,.98,h,0,{r:.03});const np=M.part('nameplate',1.045,h,0,[0,PI/2,0]);np.box(['aluminum',{color:'#d9dee0'}],1.5,.94,.015,0,0,0,{r:.006});
   np.print(print(1500,940,(g,w,h)=>{g.strokeStyle='#2a3338';g.lineWidth=8;g.strokeRect(22,22,w-44,h-44);text(g,'AC INDUCTION MOTOR',w/2,92,76,'#1a2227',{a:'center',w:800});text(g,'TEFC   FRAME 184T   CONT DUTY   40\u00b0C',w/2,176,50,'#1a2227',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,h-44,40,'#1a2227',{a:'center'})}),1.5,.94,0,0,.011);
   const row=(n,l,v,x,y,w)=>{const r=np.part(n,x,y,.014);r.box(['aluminum',{color:'#eef1f1'}],w,.138,.008,0,0,0,{r:.003});r.print(print(w*1000,150,(g,a,b)=>{text(g,l,16,b/2+4,54,'#4a565d',{w:700});text(g,v,a-16,b/2+4,82,'#11181c',{a:'right',w:800})}),w,.15,0,0,.0052)};
   row('npHp','HP','5',-.36,.15,.6);row('npPh','PH  HZ','3   60',.34,.15,.68);row('npVolts','VOLTS','230/460',-.01,-.002,1.38);row('npAmps','AMPS','13.2/6.6',-.01,-.154,1.38);row('npRpm','RPM','1745',-.36,-.306,.6);row('npSf','S.F.','1.15',.34,-.306,.68);
   const s=M.part('shaft',0,h,1.2);s.group.userData.keep=true;H.shaft=s.group;s.cyl(['steel',{color:'#cdd3d7',rough:.2}],.15,.95,0,0,.55,{axis:'z',seg:28,bevel:.02});s.box(['steel',{color:'#8f979c'}],.07,.07,.4,0,.14,.8,{r:.01});s.cyl(['aluminum',{color:'#aab2b7'}],.56,.2,0,0,.7,{axis:'z',seg:48,bevel:.03});s.cyl(['aluminum',{color:'#aab2b7'}],.28,.3,0,0,.82,{axis:'z',seg:36,bevel:.02});
   s.print(print(512,512,(g,w)=>{const c=w/2;for(let i=0;i<4;i++){g.fillStyle=i%2?'#15181a':'#f5c928';g.beginPath();g.arc(c,c,c-14,i*PI/2,(i+1)*PI/2);g.arc(c,c,136,(i+1)*PI/2,i*PI/2,true);g.fill()}}),1.08,1.08,0,0,.812)}

  /* ---- the board with the control circuit ---- */
  { const q=part('mcBoard',4.55,y0+4.35,-1.9);q.box(['aluminum',{color:'#aeb6bb'}],4.05,2.72,.08,0,0,-.05,{r:.03});for(const s of [-1,1])q.box(['aluminum',{color:'#8d979d'}],.12,5.6,.1,s*1.6,-1.5,-.14,{r:.02});
   const b=live(1560,1040,(g,w,h)=>draw(g,w,h),{glow:.18});H.board=b;q.print(b.m,3.9,2.6,0,0,.001)}
  const token=(n,nc)=>{const q=part(n);q.group.userData.keep=true;q.box(['plastic',{color:'#f0b429'}],.62,.42,.05,0,0,0,{r:.04});q.print(print(620,420,(g)=>{sym(g,310,220,nc,'#16212b',10);text(g,'K1',310,90,84,'#16212b',{a:'center',w:800})}),.62,.42,0,0,.028);return q.group};H.tkSeal=token('sealTool',0);H.tkLock=token('lockTool',1);

  /* ---- lock, tag and meter ---- */
  const lock=(q)=>{q.box(['plastic',{color:'#d01f26'}],.34,.3,.16,0,0,0,{r:.04});q.tube(nickel,[V(-.1,.13,0),V(-.1,.34,0),V(.1,.34,0),V(.1,.13,0)],.032,{bend:.09,seg:10});q.print(print(200,180,(g,w,h)=>{text(g,'MY',w/2,60,60,'#fff',{a:'center',w:800});text(g,'LOCK',w/2,122,60,'#fff',{a:'center',w:800})}),.32,.29,0,0,.082)},
   tagg=q=>{q.box(['paper',{color:'#f7f5ee'}],.44,.72,.015,0,0,0,{r:.006});q.print(print(440,720,(g,w,h)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,190);text(g,'DANGER',w/2,100,88,'#fff',{a:'center',w:900});['DO NOT','OPERATE'].forEach((t,i)=>text(g,t,w/2,290+i*92,76,'#16181a',{a:'center',w:800}));text(g,'NAME ________',w/2,500,44,'#16181a',{a:'center'});text(g,'DATE ________',w/2,580,44,'#16181a',{a:'center'})}),.44,.72,0,0,.009)};
  const LK=part('lockKit',-.1,TOP+.1,1.95,[-.95,0,0]);LK.group.userData.keep=true;H.lockKit=LK.group;lock(LK.at(-.3,.12,.08));tagg(LK.at(.25,.1,.04));LK.box(['plastic',{color:'#d01f26'}],.3,.22,.14,-.78,.05,.06,{r:.03});
  const LO=on('lockOn',-1.5,4.5);LO.group.userData.keep=true;H.lockOn=LO.group;LO.box(['plastic',{color:'#d01f26'}],.34,.3,.34,0,-.1,.9,{r:.04});lock(LO.at(0,-.62,1.02));tagg(LO.at(.5,-.78,.98,[0,0,.08]));
  const ME=part('meter',2.05,TOP+.06,1.75,[-.35,-.1,0]);ME.group.userData.keep=true;H.meterG=ME.group;ME.box(['rubber',{color:'#d9661f',rough:.62}],1.12,2,.38,0,1,0,{r:.12,s:4});ME.box(['plastic',{color:'#2a3036'}],.94,1.82,.06,0,1,.185,{r:.06});const lcd=live(560,280,(g,w,h,q)=>{g.fillStyle='#b9c7ae';g.fillRect(0,0,w,h);text(g,q.v??'0.0',w*.76,h*.58,150,'#141a14',{a:'right',w:800});text(g,q.u||'V',w*.79,h*.66,80,'#141a14',{w:800});text(g,q.m||'AC',22,38,44,'#141a14',{w:800})},{glow:.12});H.lcd=lcd;ME.print(lcd.m,.84,.42,0,1.58,.222);
  ME.cyl(['plastic',{color:'#59636a'}],.27,.08,0,.86,.24,{axis:'z',seg:36});const mk=ME.at(0,.86,.29);mk.group.userData.keep=true;H.mk=mk.group;mk.box(['plastic',{color:'#dfe3e4'}],.09,.46,.06,0,0,0,{r:.03});tag(ME,'V~',-.3,1.18,.218,.2,'#fff',90);tag(ME,'\u03a9',.3,1.18,.218,.2,'#fff',90);for(const [x,c] of [[-.2,'#1b1d20'],[.2,'#c8282b']])ME.cyl(['plastic',{color:c}],.09,.3,x,.3,.3,{axis:'z',seg:20});tag(ME,'CAT III 600 V',0,.56,.218,.5,'#fff',40);
  const probe=(q,c)=>{q.cyl(nickel,.022,.2,0,0,.1,{axis:'z',seg:10});q.cyl(['plastic',{color:c}],.09,.04,0,0,.24,{axis:'z',seg:20});q.cyl(['plastic',{color:c}],.058,.7,0,0,.6,{axis:'z',seg:16,bevel:.02})};
  const PP=part('probePair');PP.group.userData.keep=true;H.pair=PP.group;const pa=PP.at(),pb=PP.at();pa.group.userData.keep=pb.group.userData.keep=true;probe(pa,'#c8282b');probe(pb,'#1b1d20');H.pa=pa.group;H.pb=pb.group;
  const lead=(n,c)=>{const q=part(n);q.group.userData.keep=true;q.tube(['rubber',{color:c,rough:.5}],[V(0,0,0),V(0,1,0)],.032,{soft:true,seg:6});return q.group};H.lr=lead('leadRed','#c8282b');H.lk=lead('leadBlack','#24272b');
  /* ---- beads and the spark ---- */
  const be=part('mcBeads');be.group.userData.keep=true;H.beads=be.many(new T.MeshBasicMaterial({color:'#ffe04a'}),new T.SphereGeometry(.056,10,8),Array.from({length:66},()=>[0,-9,0]));H.beads.castShadow=false;H.beads.frustumCulled=false;H.beads.raycast=()=>{};H.beads.userData.shell=true;
 },{scale:1});
 H.group.traverse(m=>{if(m.isMesh&&halos.includes(m.material)){m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.shell=true;m.renderOrder=2}});

 /* ---------- the drawing of the control circuit ---------- */
 function sym(g,x,y,nc,c,lw=8){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();for(const s of [-24,24]){g.moveTo(x+s,y-38);g.lineTo(x+s,y+38)}if(nc){g.moveTo(x-42,y+40);g.lineTo(x+42,y-40)}g.stroke()}
 function draw(g,w,h){
  g.fillStyle='#f7f8f4';g.fillRect(0,0,w,h);g.fillStyle='#22303a';g.fillRect(0,0,w,96);text(g,st.rev?'FORWARD AND REVERSE':'CONTROL CIRCUIT',36,50,46,'#f2f5f3',{w:800});text(g,'Designed by J. A. Orcutt',w-30,52,30,'#c6d2d8',{a:'right'});g.lineCap='round';
  const n=H.nv||{},col=v=>v?LIVE:DEAD,ln=(v,...p)=>{g.strokeStyle=col(v);g.lineWidth=v?12:7;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},lab=(s,x,y,p=42,c='#16212b')=>text(g,s,x,y,p,c,{a:'center',w:800});
  const btn=(x,y,nc,down,a,b)=>{const shut=nc?!down:down,o=shut?0:nc?22:-22;g.lineWidth=8;g.strokeStyle=col(a);g.fillStyle='#fff';for(const [s,v] of [[-36,a],[36,b]]){g.strokeStyle=col(v);g.beginPath();g.arc(x+s,y,10,0,7);g.fill();g.stroke()}g.strokeStyle='#16212b';g.beginPath();const yy=nc?y+14+o:y-14+o;g.moveTo(x-50,yy);g.lineTo(x+50,yy);g.moveTo(x,yy);g.lineTo(x,y-58+(down?14:0));g.moveTo(x-22,y-58+(down?14:0));g.lineTo(x+22,y-58+(down?14:0));g.stroke()};
  const con=(x,y,nc,shut,a,b)=>{ln(a,[x-60,y],[x-24,y]);ln(b,[x+24,y],[x+60,y]);if(shut&&(a||b)){g.fillStyle='rgba(211,52,31,.22)';g.fillRect(x-24,y-38,48,76)}sym(g,x,y,nc,shut?(a?LIVE:'#16212b'):'#16212b')};
  const coil=(x,y,on,a,t)=>{g.beginPath();g.arc(x,y,48,0,7);g.fillStyle=on?'#ffd9a8':'#fff';g.fill();g.lineWidth=9;g.strokeStyle=a?LIVE:'#16212b';g.stroke();lab(t,x,y+3,44)};
  const L=110,R=1450;ln(n.c1,[L,170],[L,900]);ln(false,[R,170],[R,900]);lab('X1',L,140,34);lab('X2',R,140,34);
  if(!st.rev){const y=390,sy=600,jy=800;ln(n.c1,[L,y],[244,y]);btn(280,y,1,st.stop,n.c1,n.c2);lab('STOP',280,y-92);ln(n.c2,[316,y],[594,y]);btn(630,y,0,st.start,n.c2,n.c3);lab('START',630,y-92);ln(n.c3,[666,y],[982,y]);coil(1030,y,H.k1on,n.c3,'K1');ln(n.cr,[1078,y],[1190,y]);con(1250,y,1,!st.trip,n.cr,n.cr&&!st.trip);lab('OL',1250,y-70);lab('95-96',1250,y+68,28,'#4a565d');ln(n.cr&&!st.trip,[1310,y],[R,y]);
   if(st.seal){const e=st.jogOn?510:570;ln(n.c2,[440,y],[440,sy],[e,sy]);con(st.jogOn?540:630,sy,0,H.k1on&&!st.auxBad,n.c2,n.c5);lab(st.jogOn?'K1 13-14':'K1 13-14',st.jogOn?540:630,sy+68,30,'#4a565d');if(st.jogOn){ln(n.c5,[600,sy],[684,sy]);btn(720,sy,1,st.jog,n.c5,n.c3);ln(n.c3,[756,sy],[830,sy],[830,y])}else ln(n.c3,[690,sy],[830,sy],[830,y])}
   if(st.jogOn){ln(n.c2,[440,sy],[440,jy],[594,jy]);btn(630,jy,0,st.jog,n.c2,n.c3);lab('JOG',630,jy+56);ln(n.c3,[666,jy],[830,jy],[830,sy])}
   if(st.spots){g.setLineDash([14,12]);g.lineWidth=5;g.strokeStyle='#c48a10';for(const x of [280,630,1250]){g.strokeRect(x-126,sy-86,252,172);g.beginPath();g.moveTo(x-126,sy);g.lineTo(x-150,sy);g.lineTo(x-150,y+8);g.moveTo(x+126,sy);g.lineTo(x+150,sy);g.lineTo(x+150,y+8);g.stroke()}g.setLineDash([])}}
  else{const yf=330,yr=690;ln(n.c1,[L,yf],[214,yf]);btn(250,yf,1,st.stop,n.c1,n.c2);lab('STOP',250,yf-92);ln(n.c2,[286,yf],[350,yf],[350,yr]);
   const rung=(y,b,p,on,k,ov,cv,other)=>{ln(n.c2,[350,y],[464,y]);btn(500,y,0,p,n.c2,ov);lab(b,500,y-92);ln(ov,[536,y],[780,y]);ln(n.c2,[400,y],[400,y+140],[440,y+140]);con(500,y+140,0,on,n.c2,ov);lab(k,500,y+206,30,'#4a565d');ln(ov,[560,y+140],[620,y+140],[620,y]);if(other){con(840,y,1,!other.on,ov,cv);lab(other.k,840,y-68)}else ln(ov,[780,y],[900,y]);ln(cv,[900,y],[1012,y]);coil(1060,y,on,cv,k);ln(on,[1108,y],[1200,y])};
   rung(yf,'FORWARD',st.fwd,H.k1on,'K1',n.f3,n.f4,{on:H.k2on,k:'K2'});rung(yr,'REVERSE',st.revB,H.k2on,'K2',n.r3,n.r4,st.ilock?{on:H.k1on,k:'K1'}:null);
   const any=H.k1on||H.k2on;ln(any,[1200,yf],[1200,yr]);con(1290,yf,1,!st.trip,any,any);ln(any,[1200,yf],[1230,yf]);ln(any,[1350,yf],[R,yf]);lab('OL',1290,yf-68);
   if(st.spots){g.setLineDash([14,12]);g.lineWidth=5;g.strokeStyle='#c48a10';g.strokeRect(840-90,yr-86,180,172);g.strokeRect(710-84,yf-86,168,172);g.strokeRect(250-120,yf+76,240,160);g.setLineDash([])}}
  if(st.note)text(g,st.note,w/2,965,40,'#8a1b12',{a:'center',w:800})}
 const spotOn=(x,y)=>V(4.55+(x/1560-.5)*3.9,TOP+.04+4.35-(y/1040-.5)*2.6,-1.84);
 H.sealSpots=()=>({spStop:spotOn(280,600),spStart:spotOn(630,600),spOl:spotOn(1250,600)});H.lockSpots=()=>({spRev:spotOn(840,690),spFwd:spotOn(710,330),spStop2:spotOn(250,490)});

 /* ---------- what the circuit does ---------- */
 let spin=0,speed=0,pull1=0,pull2=0,ticking=false,rig=null,heat=0;
 const phases=()=>{const r=H.k2on;return[0,1,2].map(i=>r?[...paths['load'+i],...paths['swap'+(2-i)].slice(0,2),...paths['swap'+(2-i)].slice(2),...paths['out'+(2-i)],...paths['lead'+(2-i)]]:[...paths['load'+i],W(-1.8+i*.3,2.9,.85),W(-1.8+i*.3,2.2,.8),...paths['out'+i],...paths['lead'+i]])};
 const line=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));const d=L.at(-1);return{d,at(s){s=clamp(s,0,d-.001);let i=1;while(L[i]<s)i++;return pts[i-1].clone().lerp(pts[i],(s-L[i-1])/(L[i]-L[i-1]||1))}}};
 let runs=null,ctlRun=null;const mat=new T.Matrix4();
 /** Beads swing back and forth on the wires that carry current. The three phases take turns. */
 function beadsAt(t){let i=0;const put=p=>{mat.makeTranslation(p.x,p.y,p.z);H.beads.setMatrixAt(i++,mat)};
  if(H.k1on||H.k2on){if(!runs)runs=phases().map(line);runs.forEach((r,j)=>{if(st.lost&&j===2)return;for(let q=0;q<14;q++)put(r.at((q+.5)/14*r.d+Math.sin(t*4.2+j*2*PI/3)*.24))});if(!st.rev&&st.showCtl){ctlRun=ctlRun||line([...paths.x1,...paths.f1,...paths.st0,...[...paths.st2].reverse(),...paths.a1,...paths.a2,...paths.x2]);for(let q=0;q<24;q++)put(ctlRun.at((q+.5)/24*ctlRun.d+Math.sin(t*4.2)*.24))}}
  mat.makeTranslation(0,-9,0);while(i<66)H.beads.setMatrixAt(i++,mat);H.beads.instanceMatrix.needsUpdate=true}
 const pose=()=>{H.k1.mv.position.z=-.045*pull1;H.k1.am.position.z=-.09*(st.auxBad?0:pull1);H.k2.mv.position.z=-.045*pull2;H.k2.am.position.z=-.09*pull2;H.ilock.rotation.y=(pull1-pull2)*.09;H.shaft.rotation.z=spin};
 function tick(dt,time){dt=Math.min(dt,.05);const on=H.k1on||H.k2on,dir=H.k2on?-1:H.k1on?1:Math.sign(speed)||1,goal=on&&!st.lost?dir*(st.jam?.88:1):0;
  pull1+=(+H.k1on-pull1)*Math.min(1,dt*22);pull2+=(+H.k2on-pull2)*Math.min(1,dt*22);speed+=clamp(goal-speed,-dt*(on?1.3:.75),dt*(on?1.3:.75));spin-=speed*dt*11;if(st.lost&&on)H.shaft.rotation.x=0;
  if(st.jam&&on)heat=Math.min(100,heat+dt*34);H.motor.position.x=4.75+(st.lost&&on?Math.sin(time*90)*.006:0);nums();pose();beadsAt(time);
  const go=on||Math.abs(speed)>.004||Math.abs(+H.k1on-pull1)>.01||Math.abs(+H.k2on-pull2)>.01;if(!go){speed=0;pull1=+H.k1on;pull2=+H.k2on;nums();pose();beadsAt(0);ticking=false;return false}}
 const wakeUp=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking){ticking=true;r.tick(tick)}r.wake(300)};
 function nums(){const on=H.k1on||H.k2on,s=Math.abs(speed);H.rpm=Math.round(FACTS.rpm*s);H.amps=!on?0:st.lost?34:st.jam?FACTS.jam:mix(FACTS.start,FACTS.run,Math.pow(clamp(s,0,1),2.2));H.heat=heat;H.coilV=H.nv?.c3||H.nv?.f4||H.nv?.r4?FACTS.ctl:0}
 function solve(){
  const pw=st.line&&st.brk,c1=pw&&!st.fuseOut,c2=c1&&!st.stop,n={c1,c2,c3:false,c5:false,cr:false,f3:false,f4:false,r3:false,r4:false};
  let a=!!H.k1on,b=!!H.k2on;
  for(let i=0;i<4;i++){if(st.rev){n.f3=c2&&(st.fwd||a);n.f4=n.f3&&!b;n.r3=c2&&(st.revB||b);n.r4=n.r3&&!(st.ilock&&a);a=n.f4&&!st.trip;b=n.r4&&!st.trip&&!a}else{n.c5=c2&&a&&st.seal&&!st.auxBad;n.c3=c2&&(st.start||st.jog||n.c5&&!st.jog);n.cr=n.c3&&!st.coilBad;a=n.cr&&!st.trip;b=false}}
  H.k1on=a;H.k2on=b;H.nv=n;runs=null;
  const lit=(k,v)=>{const q=nets[k];q.m.emissiveIntensity=v?.55:0;q.m.color.copy(q.col).multiplyScalar(v?1:.62);q.h.opacity=v?.2:0;q.h.visible=v};
  for(let i=0;i<3;i++){lit('line'+i,st.line);lit('load'+i,pw);lit('mot'+i,a||b)}lit('c1',n.c1);lit('c2',n.c2);lit('c3',st.rev?n.f4||n.f3:n.c3);lit('c5',st.rev?n.f3:n.c5);lit('cr',n.cr);lit('x2',false)}
 H.fresh=()=>{solve();nums();H.cbLever.rotation.x=st.brk?-.5:.5;for(const [s,keys] of [[H.sa,{btnStart:'start',btnJog:'jog',btnStop:'stop'}],[H.sb,{btnFwd:'fwd',btnRev:'revB',btnStop2:'stop'}]])for(const n in keys)s.b[n].cap.position.z=st[keys[n]]?-.06:0;H.olFlag.visible=!!st.trip;H.olReset.position.z=st.trip?.6:.55;H.board.set({});H.lcd.set(st.meter||{});pose();beadsAt(0);wakeUp();(rig||Rig.current?.rig)?.shade()};
 H.set=o=>{Object.assign(st,o);if(o.trip===false)heat=0;H.fresh()};
 H.dial=v=>{H.ol=v;H.olDial.rotation.z=(135-27*(v-5))*PI/180;Rig.current?.rig.wake(200)};
 /** Press a button and let it go. */
 H.tap=async(c,k,ms=700)=>{H.set({[k]:true});await c.wait(ms);H.set({[k]:false})};

 /* ---------- the meter's probes ---------- */
 const PAIRS={mX:[1.7,3.93,.58,.35],mCoil:[-1.5,2.6,.65,.35],mOl:[-1.25,1.65,.62,.11]},VAL={mX:'120',mCoil:'120',mOl:'0.0'};
 H.pairSpots=()=>Object.fromEntries(Object.entries(PAIRS).map(([k,[x,y,z]])=>[k,W(x,y,z)]));
 H.pairAt=k=>{const g=PAIRS[k]?.[3]??.22;H.pa.position.x=-g;H.pb.position.x=g;H.pa.rotation.set(-.45,-.25,0);H.pb.rotation.set(-.45,.25,0);st.meter=k?{v:VAL[k],u:'V',m:'AC'}:{v:'0.0',u:'V',m:'AC'};H.lcd.set(st.meter);H.leads()};
 const setLead=(g,from,to)=>{const m=g.children.find(c=>c.isMesh);if(!m)return;const low=TOP+.14,mid=from.clone().lerp(to,.45);mid.y=Math.max(low,Math.min(from.y,to.y)-.5);mid.z=Math.max(from.z,to.z)+.35;const old=m.geometry;m.geometry=form.tube([from,from.clone().add(V(0,-.06,.25)),mid,to],.032,{soft:true,seg:6,steps:36});m.position.set(0,0,0);if(old.userData.mine)old.dispose();m.geometry.userData.mine=true};
 H.leads=()=>{const v=H.pair.visible;H.lr.visible=H.lk.visible=v;if(!v)return;H.group.updateWorldMatrix(true,true);H.pair.updateWorldMatrix(true,true);const f=x=>H.meterG.localToWorld(V(x,.3,.46)),e=o=>o.localToWorld(V(0,0,.95));setLead(H.lr,f(.2),e(H.pa));setLead(H.lk,f(-.2),e(H.pb));Rig.current?.rig.shade()};
 H.meter=m=>{st.meter=m;H.mk.rotation.z=m.u==='V'?.7:-.7;H.lcd.set(m)};
 H.probe=k=>{H.pair.visible=!!k;if(k){H.pair.position.copy(H.pairSpots()[k]);const m=st.meter;H.pairAt(k);if(m&&m.keep)H.meter(m)}H.leads()};
 H.attach=r=>{rig=r;for(const o of [H.pair,H.tkSeal,H.tkLock])r.world.attach(o)};
 /** One known state. how: brk, line, on (the motor already runs), rev, seal, ilock, jogOn, spots, lock, meter, pair, token, dial, and any fault: coilBad, auxBad, lost, jam, trip. */
 H.scene=(name,o={})=>{for(const k in st)delete st[k];Object.assign(st,{line:true,brk:true,seal:true,start:false,stop:false,jog:false,fwd:false,revB:false,trip:false,ilock:true},o);H.where=name;heat=0;speed=0;H.k1on=!!o.on&&!o.coilBad;H.k2on=false;if(o.on)speed=o.lost?0:1;
  for(const g of H.k2.all)g.visible=!!o.rev;H.k2w.visible=!!o.rev;H.ilock.visible=!!o.rev;const show=(s,v)=>{s.g.visible=v;for(const n in s.b)s.b[n].all.visible=v};show(H.sa,!o.rev);show(H.sb,!!o.rev);
  H.lockKit.visible=!!o.kit;H.lockOn.visible=!!o.lock;H.meterG.visible=!!(o.kit||o.meter||o.pair);H.pair.visible=!!o.pair;H.tkSeal.visible=o.token==='seal';H.tkLock.visible=o.token==='lock';
  H.tkSeal.position.set(4.2,TOP+3.25,.2);H.tkLock.position.set(4.2,TOP+3.25,.2);H.tkSeal.rotation.set(0,0,0);H.tkLock.rotation.set(0,0,0);H.dial(o.dial??FACTS.fla);
  st.meter={v:'0.0',u:'V',m:'AC'};H.mk.rotation.z=.7;if(o.pair){H.pair.position.set(-.2,TOP+1.5,1.4);H.pairAt(null)}else H.leads();H.fresh();pull1=+H.k1on;pull2=+H.k2on;nums();pose();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 mcPanel:['Control panel','A steel box with its door taken off for training.'],cb1:['Breaker CB1','It opens by itself on a short circuit, and it can be locked off.'],k1:['Contactor K1','A big switch that a small coil pulls shut.'],k1Mains:['Main contacts of K1','Three big contacts. They carry the motor current.'],k1Coil:['Coil of K1','A 120 volt magnet that pulls the contacts shut.'],k1Aux:['Auxiliary contact of K1','A small contact, 13 and 14. It moves with the main contacts.'],
 k2:['Contactor K2','It connects the motor for reverse.'],k2Mains:['Main contacts of K2','They carry the motor current in reverse.'],k2Coil:['Coil of K2','A 120 volt magnet.'],k2Aux:['Auxiliary contact of K2','It moves with the main contacts of K2.'],k2Wires:['Jumpers','They connect K2. Two of the phases trade places.'],interlock:['Mechanical interlock','A rocker. Only one side can go in.'],
 ol1:['Overload relay OL','It watches the motor current and the heat it makes.'],olContact:['Overload contact 95-96','It is closed until the overload trips.'],olDial:['Overload dial','Set it to the motor current on the nameplate.'],ct1:['Control transformer T1','480 volts go in. 120 volts come out.'],f1:['Control fuse F1','It protects the control wires.'],mcTerms:['Terminal strip','Wires from outside end here.'],
 wLine:['Supply wires','They stay live when the breaker is off.'],wLoad:['Wires from the breaker','Live when the breaker is on.'],wMotor:['Motor wires','Live when a contactor is closed.'],wControl:['Control wires','They carry 120 volts.'],
 stationA:['Push button station','Start, jog and stop.'],stationB:['Push button station','Forward, reverse and stop.'],btnStart:['Start button','Open until you press it.'],btnJog:['Jog button','The motor runs only while you hold it.'],btnStop:['Stop button','Closed until you press it.'],btnFwd:['Forward button','Open until you press it.'],btnRev:['Reverse button','Open until you press it.'],btnStop2:['Stop button','Closed until you press it.'],
 motor:['Motor','Three-phase, 5 horsepower, closed housing with a fan.'],shaft:['Shaft and coupling','They turn the machine.'],nameplate:['Nameplate','What the motor needs and what it gives.'],npHp:['Horsepower','The power at the shaft at full load.'],npPh:['Phase and hertz','Three-phase power, 60 cycles a second.'],npVolts:['Volts','The two supply voltages it can be wired for.'],npAmps:['Amps','The current at full load, one number for each voltage.'],npRpm:['RPM','Turns per minute at full load.'],npSf:['Service factor','How much extra load it can take for a short time.'],
 mcBoard:['Circuit board drawing','Red lines have voltage.'],sealTool:['K1 contact, normally open','Contact 13-14 of the contactor.'],lockTool:['K1 contact, normally closed','It opens when K1 pulls in.'],lockKit:['Lock and tag','Your own lock, with your name on the tag.'],lockOn:['Lock on the breaker','Nobody can turn it on.'],meter:['Multimeter','It proves that the voltage is gone.'],probePair:['Both probes','They measure between two points.'],leadRed:['Red lead','It joins the red probe to the meter.'],leadBlack:['Black lead','It joins the black probe to the meter.'],mcBeads:['Current','It swings back and forth.']});
})();
