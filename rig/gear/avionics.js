/* The avionics bay: an airplane with six antennas, a cut skin with an antenna mount, a coax bending board, a coax plug cut open, a radio in its tray, a noise bench, a transponder tester, an ELT in the tail, its battery, a clock, an autopilot servo cut open and the papers.
   Rig.Gear['avionics']() gives back {group, scene(name,how), ...}. Load rig/gear/kit.js first.

     plane   the airplane. gps: its GPS antenna stands on it. tester: a transponder tester beside it. radar: a small ground radar
     mount   a piece of skin, and what an antenna needs         bend   a board with 1 inch squares and a cable       plug   the coax plug and a meter
     tray    a radio in its tray, with the hex tool             noise  switches, a headset and a screen
     elt     the tail, cut open, with the ELT on its shelf      batt   the ELT battery and the label                  clock  a clock, a receiver and the ELT switch
     servo   the servo with its clutch and cables               paper  the numbers of a new radio, and Form 337
   Sizes, loads and dates belong to this training airplane. The antennas are drawn larger than real.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,mix,clamp,V}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of this training airplane. od: coax thickness in inches. times: bend rule of the FAA handbook. */
const F={od:.2,times:10,life:6,made:2025,alt:60,load:44,add:3.5,w0:1500,arm0:38,w1:2.8,arm1:14,torque:15};
/** The hex tool: turns in, gap at the back plug and torque out. */
const gap=v=>.38*Math.max(0,1-v/5),torque=v=>v<=5?2:2+(v-5)*22;
Rig.Avionics={F,gap,torque};
const alu=['aluminum',{color:'#c3c9cd',rough:.4}],skinM=['aluminum',{color:'#cfd5d9',rough:.36}],cast=['aluminum',{color:'#98a2a8',rough:.55}],white=['paint',{color:'#e9ece9'}],steel=['steel',{color:'#c3cbd1',rough:.24}],dark=['steel',{color:'#56606a',rough:.42}],frame=['powder',{color:'#3a454d'}],blue=['gloss',{color:'#2f6d92'}],red=['gloss',{color:'#c23b2e'}],orange=['gloss',{color:'#e8701a'}],yellow=['gloss',{color:'#e2b521'}],gold=['brass',{color:'#efc566',rough:.24}],copper=['copper',{color:'#d98a5f'}],black=['plastic',{color:'#1b2024'}],rub=['rubber',{color:'#20262a'}],wm=['gloss',{color:'#eef0ec'}],nickel=['steel',{color:'#d3d6d6',rough:.2}];
const shade=()=>Rig.current?.rig.shade(),BACK={from:PI/2,arc:PI,seg:52},keep=p=>{p.group.userData.keep=true;return p};
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.62),o.c||'#16212b',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const disc=(k,t,x,y,z,sz=.3)=>{k.cyl(['paint',{color:'#ffd21f'}],sz/2,.03,x,y,z,{axis:'z',seg:36});k.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#ffd21f';g.fillRect(0,0,w,h);text(g,t,w/2,h/2+6,124,'#16212b',{a:'center',w:800})}),sz*.68,sz*.68,x,y,z+.018)};
/** A hand meter with a live window. */
const meter=(p,win)=>{p.box(yellow,1.15,2.0,.34,0,0,0,{r:.1});p.box(black,1.0,1.84,.05,0,0,.16,{r:.05});p.print(win.m,.86,.46,0,.58,.19);p.cyl(dark,.26,.08,0,-.1,.2,{axis:'z',seg:36});p.box(['paint',{color:'#fff'}],.03,.2,.02,.07,-.02,.25,{r:.005,rot:[0,0,-.6]});p.cyl(['plastic',{color:'#c8282b'}],.09,.08,.26,-.7,.19,{axis:'z',seg:20});p.cyl(['plastic',{color:'#0d0f11'}],.09,.08,-.26,-.7,.19,{axis:'z',seg:20})};
const lcd=(w=520,h=280)=>live(w,h,(g,W,Hh,q)=>{g.fillStyle='#cfdcc4';g.fillRect(0,0,W,Hh);text(g,q.v??'----',W-30,Hh*.42,q.px||120,'#10200c',{a:'right',w:800});if(q.u)text(g,q.u,W-30,Hh*.86,64,'#10200c',{a:'right'})});

/* the airplane: x, half width, half height, middle */
const Q=[[-3.0,.3,.3,0],[-2.6,.44,.42,0],[-1.7,.54,.52,.01],[-1.2,.58,.62,.07],[-.6,.62,.84,.22],[.3,.6,.83,.21],[1.2,.46,.56,.1],[2.4,.24,.31,.1],[3.5,.07,.15,.14]];
const cat=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);
const at=x=>{let i=0;while(i<Q.length-2&&x>Q[i+1][0])i++;const f=clamp((x-Q[i][0])/(Q[i+1][0]-Q[i][0]),0,1),q=j=>Q[clamp(j,0,Q.length-1)];return[1,2,3].map(k=>Math.max(k<3?.05:-9,cat(q(i-1)[k],q(i)[k],q(i+1)[k],q(i+2)[k],f)))};
const topY=x=>{const [,h,c]=at(x);return c+h},botY=x=>{const [,h,c]=at(x);return c-h};
const hull=(u,v,g=0)=>{const x=mix(-3,3.5,u),[w,h,c]=at(x),t=v*2*PI,sq=q=>Math.sign(q)*Math.pow(Math.abs(q),.74);return[x,c+(h+g)*sq(Math.cos(t)),(w+g)*sq(Math.sin(t))]};
const BX=.6,PY=1.66;

G['avionics']=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;const station=stations(part,S);
  const mv=(s,n,x=0,y=0,z=0,r)=>keep(s.part(n,x,y,z,r));

  { /* ---------- the airplane ---------- */
   const s=station('planeSet',BX,0,-.2),a=keep(s.part('aviPlane',0,PY,0));
   a.add(skinOf(64,44,(u,v)=>hull(u,v),null,true),['gloss',{color:'#eef0ec',side:T.DoubleSide}]);
   a.add(skinOf(64,44,(u,v)=>hull(u,v,.006),(u,v)=>{const b=Math.abs(v-.5)*2;return b<.5&&b>.4&&u>.06},true),['gloss',{color:'#2f6d92',side:T.DoubleSide}]);
   a.add(skinOf(120,88,(u,v)=>hull(u,v,.009),(u,v)=>{const b=v<.5?v*2:2-v*2,x=mix(-3,3.5,u);return b>.2&&b<.46&&((x>-.62&&x<-.02)||(x>.08&&x<.62))||(x>-1.02&&x<-.72&&b<.4)},true),['smoked',{color:'#1b2a33',clear:.92,side:T.DoubleSide}]);
   a.lathe(red,[[0,.42],[.14,.3,.1],[.26,0,.05],[0,0]],-3,0,0,{rot:[0,0,PI/2],seg:36});a.cyl(dark,.3,.03,-2.995,0,0,{axis:'x',seg:40});a.add(form.propeller(1.0,.12,2,{chord:.34}),dark,-3.12,0,0,[0,.0,PI/2]).rotation.set(.9,0,PI/2);
   const foil=[[-.8,0,.05],[-.65,.1,.1],[-.25,.14,.3],[.75,.012],[.75,-.012],[-.3,-.06,.3],[-.68,-.05,.05]];
   for(const q of [-1,1]){a.plate(wm,foil,1.05,-.1,-.36,q*1.0,{bevel:.012});a.plate(red,foil.map(p=>[p[0]*1.01,p[1]*1.04]),.04,-.1,-.36,q*1.54,{bevel:.005});
    a.plate(wm,[[-.38,0,.04],[-.2,.045,.05],[.42,.01],[.42,-.01],[-.3,-.03]],1.15,3.05,.2,q*.62,{bevel:.008});
    a.tube(alu,[[.1,-.35,q*.75],[.1,-1.2,q*.95]],.05,{seg:12});a.cyl('rubber',.36,.2,.1,-1.28,q*1.0,{axis:'z',seg:40,bevel:.07});a.cyl(white,.17,.22,.1,-1.28,q*1.0,{axis:'z',seg:30})}
   a.tube(alu,[[-2.2,-.4,0],[-2.25,-1.25,0]],.05,{seg:12});a.cyl('rubber',.3,.17,-2.25,-1.34,0,{axis:'z',seg:36,bevel:.06});a.cyl(white,.14,.19,-2.25,-1.34,0,{axis:'z',seg:28});
   a.plate(wm,[[2.35,.36],[2.95,1.72,.1],[3.45,1.72,.06],[3.6,.2]],.09,0,0,0,{bevel:.02});a.plate(red,[[3.24,.35],[3.24,1.66],[3.46,1.66,.04],[3.7,.3,.04]],.075,0,0,0,{bevel:.012});
   for(const [x,y,z] of [[3.62,.85,0],[3.54,1.3,0],[3.47,.2,1.1],[3.47,.2,.75],[3.47,.2,-1.1]]){const w=a.part('aviWick');w.wire(black,[[x,y,z],[x+.32,y-.05,z]],.012,{seg:6})}
   const pin=(p,t,x,y,x2,y2)=>{p.wire(['paint',{color:'#ffd21f'}],[[x,y,0],[x2,y2,0]],.01,{seg:6});disc(p,t,x2,y2,.02,.46)};
   {const p=mv(a,'aviGps');H.gpsA=p.group;gps(p,-.3,topY(-.3)-.01,0);pin(p,'A',-.3,topY(-.3)+.06,-.62,topY(-.3)+.5)}
   {const p=a.part('aviCom'),y=topY(.5);p.box(white,.3,.05,.16,.5,y,0,{r:.02,rot:[0,0,-.2]});p.plate(white,[[-.1,0,.02],[.12,0,.02],[.36,.78,.03],[.29,.78,.03]],.045,.48,y,0,{bevel:.015});pin(p,'B',.8,y+.72,1.12,y+.86)}
   {const p=a.part('aviEltA'),y=topY(1.75);p.cyl(white,.07,.12,1.75,y+.02,0,{seg:20});p.wire(white,[[1.75,y,0],[1.85,y+.22,0],[2.12,y+.5,0]],.026,{seg:8});pin(p,'C',1.84,y+.2,1.62,y+.56)}
   {const p=a.part('aviNav');for(const q of [-1,1]){p.tube(steel,[[3.0,1.64,q*.03],[3.42,1.66,q*.62]],.024,{seg:10});p.ball(steel,.04,3.42,1.66,q*.62,{seg:14})}p.box(black,.2,.1,.13,3.02,1.64,0,{r:.03});pin(p,'D',3.1,1.7,2.85,2.12)}
   {const p=a.part('aviMkr'),y=botY(-1.3);p.lathe(white,[[0,.24],[.05,.2,.04],[.075,0,.2],[.05,-.2,.04],[0,-.24]],-1.3,y-.02,0,{axis:'x',seg:24});pin(p,'E',-1.3,y-.06,-1.3,y-.42)}
   {const p=a.part('aviXpdr'),y=botY(1.15);p.box(white,.24,.03,.14,1.15,y-.005,0,{r:.01});p.plate(white,[[-.09,0,.01],[.09,0,.01],[.12,-.17,.03],[.03,-.17,.03]],.035,1.15,y,0,{bevel:.012});pin(p,'F',1.22,y-.15,1.5,y-.4)}
   const g2=mv(s,'aviGpsTool',-2.2,.1,2.35);H.gps=g2.group;g2.at(0,0,0).group.scale.setScalar(1);gps(g2,0,.0,0);
   // ground radar
   {const p=mv(s,'aviRadar',4.55,0,1.4,[0,-.35,0]);H.radar=p.group;p.cyl(cast,.4,.12,0,.06,0,{seg:36});p.cyl(white,.13,.9,0,.5,0,{seg:28});const d=mv(p,'aviRadarDish',0,1.1,0);H.dish=d.group;d.box(dark,.14,.2,.14,0,-.05,0,{r:.03});for(let i=0;i<7;i++)d.tube(red,[[-.12,.32-i*.06,-.55],[.04,.32-i*.06,0],[-.12,.32-i*.06,.55]],.016,{soft:true,seg:6});for(const z of [-.4,0,.4])d.box(red,.03,.42,.03,-.05+(z?-.03:.07),.14,z,{r:.005})}
   {const p=mv(s,'aviPing');H.ping=p.group;p.ball(['gloss',{color:'#ff8a1f',glow:'#ff6a00'}],.1,0,0,0,{seg:20})}{const p=mv(s,'aviPong');H.pong=p.group;p.ball(['gloss',{color:'#35b7ff',glow:'#0a8be0'}],.1,0,0,0,{seg:20})}
   // waves
   const wave=(n,flat,m)=>{const p=mv(s,n),l=[];for(let i=0;i<=60;i++){const x=-1.5+i*.05,v=Math.sin(i/60*PI*6)*.32;l.push(flat?[x,0,v]:[x,v,0])}p.tube(m,l,.028,{soft:true,seg:8,steps:120});return p.group};
   H.wF=wave('aviWaveF',true,['gloss',{color:'#35b7ff',glow:'#0a6fb0'}]);H.wU=wave('aviWaveU',false,['gloss',{color:'#ff8a1f',glow:'#b84a00'}]);
   // satellites and their lines
   {const p=mv(s,'aviSats');H.sats=p.group;const o=[-.45,PY+topY(-.45)+.08,0];for(const [x,y,z] of [[-2.6,4.7,-1],[-1.0,5.2,-.6],[.9,5.1,-.9],[2.6,4.6,-.4]]){const q=p.at(x,y,z,[.3,0,x*.12]);q.box(gold,.2,.2,.2,0,0,0,{r:.03});for(const e of [-1,1])q.box(['gloss',{color:'#1f3f8a'}],.42,.02,.18,e*.34,0,0,{r:.004});p.tube(['gloss',{color:'#7fe08a',glow:'#2f9a3a'}],[[x,y-.12,z],o],.012,{seg:6})}}
   // transponder tester
   {const p=mv(s,'aviTester',3.55,0,2.0,[0,-.2,0]);H.tester=p.group;p.box(blue,1.7,1.25,.5,0,.68,0,{r:.08});p.box(black,1.5,1.05,.04,0,.68,.25,{r:.03});H.tst=live(620,380,(g,w,h,q)=>{g.fillStyle='#0f1c17';g.fillRect(0,0,w,h);const c='#8ff0b0';text(g,'TRANSPONDER TEST',w/2,44,44,c,{a:'center',w:800});if(!q.on){text(g,'READY',w/2,210,80,c,{a:'center',w:800});return}text(g,'Reply',26,130,46,c);text(g,'1090.4 MHz',w-26,130,52,c,{a:'right',w:800});text(g,'Limit',26,205,46,c);text(g,'1090 ± 3',w-26,205,52,c,{a:'right',w:800});text(g,'Altitude',26,280,46,c);text(g,'OK',w-26,280,52,c,{a:'right',w:800});text(g,'Address',26,345,46,c);text(g,'OK',w-26,345,52,c,{a:'right',w:800})},{glow:.5});p.print(H.tst.m,1.38,.85,0,.7,.275);p.tube(steel,[[-.7,1.3,0],[-.7,1.75,0]],.03,{seg:10});p.plate(white,[[-.1,0],[.1,0],[.06,.26,.04],[-.06,.26,.04]],.03,-.7,1.7,0,{bevel:.01});for(const x of [-.65,.65])p.cyl(rub,.08,.08,x,.03,0,{seg:18})}
  }
  function gps(p,x,y,z){p.plate(white,[[-.24,0,.1],[-.1,.13,.12],[.12,.13,.12],[.26,0,.08],[.12,-.13,.12],[-.1,-.13,.12]],.1,x,y+.05,z,{rot:[-PI/2,0,0],bevel:.045});for(const [a,b] of [[-.14,.0],[.17,.0]])p.cyl(steel,.02,.015,x+a,y+.105,z+b,{seg:12})}

  { /* ---------- the mount ---------- */
   const s=station('mountSet',.7,0,-.5),Y=2.35;H.MY=Y;
   const f=s.part('aviSkin');for(const x of [-2.5,2.5]){f.box(frame,.24,Y-.1,.9,x,(Y-.1)/2,-.55,{r:.04});f.box(frame,.6,.1,1.5,x,.05,-.4,{r:.03})}f.box(skinM,5.4,.07,1.35,0,Y,-.62,{r:.01});f.box(red,5.4,.072,.02,0,Y,.06,{r:.002});for(const x of [-2.1,2.1]){f.box(alu,.07,.34,1.3,x,Y-.2,-.62,{r:.01});f.box(alu,.35,.05,1.3,x+.14,Y-.06,-.62,{r:.01});for(let i=0;i<5;i++)f.ball(steel,.035,x+.2,Y+.035,-.08-i*.26,{seg:12})}label(f,'AIRPLANE SKIN, CUT',1.9,.24,-1.35,Y-.2,.08);
   const mk=mv(s,'aviMarks');H.marks=mk.group;for(const [x,z] of [[-.34,-.02],[.34,-.02],[-.34,-.3],[.34,-.3],[0,-.16]]){mk.box(red,.16,.006,.018,x,Y+.038,z,{r:.001});mk.box(red,.018,.006,.16,x,Y+.038,z,{r:.001})}
   const ho=mv(s,'aviHoles');H.holes=ho.group;for(const [x,z,r] of [[-.34,-.02,.05],[.34,-.02,.05],[-.34,-.3,.05],[.34,-.3,.05],[0,-.16,.11]])ho.cyl(['plastic',{color:'#08090a'}],r,.004,x,Y+.038,z,{seg:24});
   H.item={};H.home={};const L=(n,x,y,z,r)=>{const p=mv(s,n,x,y,z,r);H.item[n]=p.group;H.home[n]=[p.group.position.clone(),p.group.rotation.clone()];return p};
   {const p=L('aviTemplate',-1.6,.02,.9);p.box(['paper',{color:'#fbfbf4'}],1.25,.015,.8,0,0,0,{r:.002});p.print(Rig.print(500,320,(g,w,h)=>{g.fillStyle='#fbfbf4';g.fillRect(0,0,w,h);g.strokeStyle='#2f6d92';g.lineWidth=4;g.setLineDash([18,10]);g.beginPath();g.moveTo(10,150);g.lineTo(w-10,150);g.stroke();g.setLineDash([]);for(const [x,y,r] of [[115,95,20],[385,95,20],[115,205,20],[385,205,20],[250,150,42]]){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}text(g,'FULL SIZE',w/2,280,40,'#2f6d92',{a:'center',w:800})}),1.22,.78,0,.012,0,[-PI/2,0,0])}
   {const p=L('aviDrill',1.95,.62,1.75);p.lathe(['gloss',{color:'#3c6e4a'}],[[0,.55],[.2,.5,.08],[.22,-.1,.05],[.14,-.2],[0,-.2]],0,.05,0,{seg:32});p.cyl(steel,.09,.16,0,-.22,0,{seg:20});p.cyl(steel,.03,.42,0,-.45,0,{seg:12});p.box(['gloss',{color:'#3c6e4a'}],.62,.22,.22,.4,.32,0,{r:.08});p.cyl(rub,.05,.25,.8,.32,0,{axis:'x',seg:14})}
   {const p=L('aviDoubler',.35,.05,1.6);p.plate(['aluminum',{color:'#d8c07a',rough:.4}],form.rect(1.7,1.0,.14),.08,0,0,0,{rot:[-PI/2,0,0],bevel:.012,holes:[[-.34,-.14,.05],[.34,-.14,.05],[-.34,.14,.05],[.34,.14,.05],[0,0,.11]]});for(let i=0;i<5;i++)for(const z of [-.4,.4])p.cyl(['plastic',{color:'#16212b'}],.025,.004,-.7+i*.35,.043,z,{seg:12});for(const x of [-.74,.74])p.cyl(['plastic',{color:'#16212b'}],.025,.004,x,.043,0,{seg:12})}
   {const p=L('aviMast',3.3,.06,.55);p.box(rub,1.0,.04,.56,0,0,0,{r:.015});p.box(white,.96,.09,.52,0,.065,0,{r:.04});p.plate(white,[[-.26,0,.03],[.3,0,.03],[.82,1.95,.06],[.66,1.95,.06]],.1,0,.1,0,{bevel:.035});for(const x of [-.34,.34])for(const z of [-.14,.14])p.cyl(steel,.055,.05,x,.13,z,{seg:6});p.cyl(gold,.085,.0,0,0,0,{seg:20})}
   {const p=mv(s,'aviBolts');H.bolts=p.group;for(const x of [-.34,.34])for(const z of [-.14,.14]){p.cyl(steel,.035,.34,x,Y-.16,z-.16,{seg:12});p.cyl(steel,.075,.08,x,Y-.17,z-.16,{seg:6,bevel:.01})}p.cyl(gold,.09,.3,0,Y-.24,-.16,{seg:24});p.cyl(nickel,.13,.26,0,Y-.44,-.16,{seg:24});p.wire(rub,[[0,Y-.55,-.16],[0,Y-.95,-.18],[.5,Y-1.3,-.3],[1.7,Y-1.25,-.5],[2.4,Y-.9,-.6]],.06,{seg:10})}
   {const p=mv(s,'aviRivets');H.riv=p.group;for(let i=0;i<5;i++){p.ball(steel,.04,-.7+i*.35,Y-.12,.24,{seg:12});p.ball(steel,.035,-.7+i*.35,Y+.035,-.56,{seg:12})}}
   {const p=L('aviSeal',-1.45,.12,2.5);p.cyl(['plastic',{color:'#e6e2d2'}],.12,.85,0,0,0,{axis:'x',seg:26,bevel:.03});p.lathe(['plastic',{color:'#2f6d92'}],[[.02,.32],[.1,.0],[0,0]],-.42,0,0,{rot:[0,0,PI/2],seg:20});p.print(Rig.print(360,90,(g,w,h)=>{g.fillStyle='#2f6d92';g.fillRect(0,0,w,h);text(g,'SEALANT',w/2,h/2+3,58,'#fff',{a:'center',w:800})}),.62,.155,.04,.02,.121)}
   {const p=mv(s,'aviBead');H.bead=p.group;p.tube(['rubber',{color:'#f2efe2'}],[[-.52,Y+.05,.14],[.52,Y+.05,.14],[.52,Y+.05,-.46],[-.52,Y+.05,-.46],[-.52,Y+.05,.14]],.035,{bend:.08,seg:10})}
   {const p=mv(s,'aviOhm',2.55,1.3,1.35,[0,-.25,0]);H.ohm=p.group;H.ohmW=lcd();meter(p,H.ohmW);p.wire(['rubber',{color:'#c8282b'}],[[.26,-.7,.25],[.1,-1.0,.7],[-1.0,.2,.6],[-1.9,1.2,-1.1]],.03,{seg:7});p.wire(rub,[[-.26,-.7,.25],[-.5,-1.0,.6],[-1.0,-.1,.4],[-1.2,1.1,-1.2]],.03,{seg:7})}
  }

  { /* ---------- the bending board ---------- */
   const s=station('bendSet',.9,0,-.4),b=s.part('aviBoard'),K=1.0;H.K=K;b.box(['wood',{color:'#b98c58',axis:'x'}],6.0,5.0,.14,0,2.6,-.35,{r:.03});for(const x of [-2.2,2.2])b.box(frame,.2,.5,1.0,x,.2,-.93,{r:.04});b.print(Rig.print(1200,1000,(g,w,h)=>{g.fillStyle='#f7f5ea';g.fillRect(0,0,w,h);const u=200;for(let i=0;i<=24;i++){g.strokeStyle=i%4?'#d4dcd9':'#6d8490';g.lineWidth=i%4?2:4;g.beginPath();g.moveTo(i*u/4,0);g.lineTo(i*u/4,h);g.stroke();if(i<=20){g.beginPath();g.moveTo(0,i*u/4);g.lineTo(w,i*u/4);g.stroke()}}g.fillStyle='#f7f5ea';g.fillRect(650,40,510,230);g.strokeStyle='#16212b';g.lineWidth=5;g.strokeRect(650,40,510,230);text(g,'TRAINING COAX',905,85,50,'#16212b',{a:'center',w:800});text(g,'0.20 in. thick',905,155,60,'#16212b',{a:'center',w:800});text(g,'big squares: 1 inch',905,225,46,'#33444f',{a:'center'});text(g,'Designed by J. A. Orcutt',w-30,h-28,30,'#5b6871',{a:'right'})}),6,5,0,2.6,-.275);
   const c=mv(s,'aviCoax');H.coax=c;const d=mv(s,'aviFormer');H.former=d;
   {const p=s.part('aviSocket',-2.0,.62,0);p.box(cast,.8,.3,.5,0,-.16,-.05,{r:.05});p.cyl(nickel,.17,.4,0,.1,0,{seg:28})}
  }

  { /* ---------- the coax plug, cut open ---------- */
   const s=station('plugSet',.4,0,-.3),st=s.part('aviPlugStand');for(const [x,h,z] of [[-1.6,2.16,-.45],[1.4,1.8,-.3]]){st.box(frame,.2,h,.4,x,h/2,z,{r:.03});st.box(frame,.8,.1,1.4,x,.05,-.5,{r:.03})}
   const g=s.at(0,3.0,0,[0,0,-PI/2]),cut=(n,m,p,arc=BACK)=>{const q=n?g.part(n):g;q.lathe(m,p.slice().reverse(),0,0,0,arc);for(const a of [PI/2,PI*1.5])q.add(form.section(p,a),Array.isArray(m)?[m[0],{...m[1],side:T.DoubleSide}]:[m,{side:T.DoubleSide}]);return q};
   const tubeP=(r1,r2,a,b)=>[[r2,a],[r2,b],[r1,b],[r1,a]];
   cut('aviJacket',['rubber',{color:'#8a5a3a'}],tubeP(.6,.72,-3.2,-1.45));
   cut('aviBraid',['steel',{color:'#cfc3b0',rough:.45}],tubeP(.5,.6,-3.2,-.45));
   cut('aviDiel',['plastic',{color:'#f3f3ee'}],tubeP(.17,.5,-3.2,-.35));
   {const p=g.part('aviCore');for(let i=0;i<7;i++){const a=i*PI/3,r=i<6?.1:0;p.cyl(['copper',{color:'#dfd9cf'}],.052,3.6,Math.cos(a)*r,-1.45,Math.sin(a)*r,{seg:12})}}
   cut('aviCrimp',['steel',{color:'#b9a56a',rough:.3}],tubeP(.73,.86,-2.1,-.8));
   {const p=g.part('aviPin');p.lathe(gold,[[0,2.25],[.06,2.2,.04],[.1,2.05],[.1,1.2],[.19,1.15,.02],[.19,.3,.02],[.12,.3]],0,0,0,{seg:30})}
   cut('aviIns',['plastic',{color:'#e9edf0'}],tubeP(.2,.78,.62,1.3));
   cut('aviShell',nickel,[[.62,-1.0],[.62,-.55],[.95,-.3],[.95,2.3],[.8,2.3],[.8,-.2],[.62,-.38]].map(p=>[p[0]+.0,p[1]]));
   cut('aviRing',nickel,[[1.0,.4],[1.22,.4],[1.22,2.1],[1.0,2.1]]);
   {const p=mv(g,'aviStrand');H.strand=p.group;p.wire(['copper',{color:'#e89a63'}],[[.5,-.5,.05],[.44,-.22,.09],[.3,.0,.12],[.24,.2,.13],[.2,.42,.09]],.022,{seg:8})}
   {const p=mv(s,'aviPlugMeter',3.95,1.55,.75,[0,-.22,0]);H.pm=lcd();meter(p,H.pm);p.box(frame,.8,.5,.6,0,-1.25,0,{r:.04});p.wire(['rubber',{color:'#c8282b'}],[[.26,-.7,.25],[.1,-1.1,.7],[-1.0,-.2,.5],[-1.9,1.1,.05],[-1.87,1.45,-.33]],.035,{seg:7});p.wire(rub,[[-.26,-.7,.25],[-.5,-1.0,.7],[-1.6,-.6,.5],[-1.9,.45,-.6]],.035,{seg:7})}
  }

  { /* ---------- the radio in its tray ---------- */
   const s=station('traySet',.8,0,-.2),t=s.part('aviTray');for(const x of [-1.2,1.9]){t.box(frame,.2,1.4,1.5,x,.72,0,{r:.04})}
   t.box(alu,4.0,.05,1.9,.35,1.45,0,{r:.01});t.box(alu,4.0,1.35,.05,.35,2.1,-.95,{r:.01});t.box(alu,4.0,.28,.05,.35,1.6,.95,{r:.01});t.box(alu,.06,1.35,1.9,2.36,2.1,0,{r:.01});for(let i=0;i<5;i++)t.cyl(['plastic',{color:'#33404a'}],.13,.01,-1.0+i*.65,2.3,-.92,{axis:'z',seg:24});
   {const p=s.part('aviPanelF');p.plate(['powder',{color:'#2b3944'}],form.rect(3.0,3.2,.12),.1,-1.72,2.15,0,{rot:[0,PI/2,0],bevel:.02,holes:[form.rect(1.98,1.34,.04,0,0)]})}
   {const p=s.part('aviBackPlug');p.box(black,.2,.42,1.1,2.24,2.2,-.1,{r:.03});for(let i=0;i<9;i++)for(const y of [-.09,.09])p.cyl(gold,.025,.1,2.12,2.2+y,-.52+i*.105,{axis:'x',seg:10});p.cyl(nickel,.13,.3,2.24,1.78,.45,{axis:'x',seg:24});p.wire(rub,[[2.5,1.78,.45],[2.9,1.7,.5],[3.3,.9,.7],[3.6,.1,1.0]],.06,{seg:8});for(let i=0;i<5;i++)p.wire(['plastic',{color:['#e8e6de','#c8282b','#2f62b5','#e2b521','#2f8a4b'][i]}],[[2.4,2.25,-.5+i*.2],[2.8,2.2,-.45+i*.16],[3.1,1.4,-.4+i*.05],[3.3,.1,-.6+i*.05]],.03,{seg:6})}
   const r=mv(s,'aviRadio');H.radio=r.group;r.box(['aluminum',{color:'#8f9aa2',rough:.5}],3.62,1.2,1.75,.06,2.13,0,{r:.03});for(let i=0;i<8;i++)r.box(['plastic',{color:'#1b2024'}],.05,.55,.01,-.5+i*.2,2.35,.88,{r:.004});r.box(black,.16,1.28,1.92,-1.84,2.13,0,{r:.04});r.box(black,.16,.34,1.0,1.9,2.2,-.1,{r:.02});r.cyl(gold,.07,.2,1.95,1.78,.45,{axis:'x',seg:20});label(r,['COM 2'],.7,.24,1.38,2.4,.885,{bg:'#e9ece9'});
   H.face=live(720,470,(g,w,h,q)=>{g.fillStyle='#14191d';g.fillRect(0,0,w,h);g.fillStyle='#05080a';g.fillRect(40,60,w-80,190);if(q.on){text(g,'122.80',60,130,96,'#ffb347',{w:800});text(g,'121.50',w-60,215,56,'#ffb347',{a:'right',w:700});text(g,'COM 2',w-60,110,44,'#ffb347',{a:'right'})}text(g,'COM 2',60,300,40,'#c8d2d8');},{glow:.4});r.print(H.face.m,1.84,1.2,-1.925,2.13,0,[0,-PI/2,0]);r.cyl(cast,.17,.18,-1.99,1.98,.62,{axis:'x',seg:30});r.cyl(cast,.17,.18,-1.99,1.98,-.62,{axis:'x',seg:30});
   const h=mv(s,'aviHex',-2.0,1.66,.1);H.hex=h.group;h.cyl(steel,.05,1.3,-.55,0,0,{axis:'x',seg:6});h.cyl(['plastic',{color:'#c8282b'}],.12,.4,-1.2,0,0,{axis:'x',seg:26,bevel:.04});h.cyl(['plastic',{color:'#c8282b'}],.085,.95,-1.28,0,0,{seg:22,bevel:.04});h.ball(['paint',{color:'#fff'}],.07,-1.28,.47,0,{seg:14});
   {const p=s.part('aviTrayRead',3.7,0,1.2,[0,-.3,0]);p.box(frame,1.9,1.75,.12,0,1.05,0,{r:.05});p.box(frame,1.3,.12,.7,0,.06,0,{r:.03});H.tr=live(540,480,(g,w,h,q)=>{g.fillStyle='#16232c';g.fillRect(0,0,w,h);text(g,'Gap at the back plug',w/2,50,46,'#c8d2d8',{a:'center'});text(g,(q.gap??0).toFixed(2)+' in.',w/2,140,96,'#fff',{a:'center',w:800});text(g,'Torque on the tool',w/2,265,46,'#c8d2d8',{a:'center'});text(g,Math.round(q.tq??0)+' in-lb',w/2,355,96,'#fff',{a:'center',w:800});text(g,'Most allowed: 15',w/2,440,42,'#ffd21f',{a:'center'})},{glow:.35});p.print(H.tr.m,1.75,1.56,0,1.06,.066)}
  }

  { /* ---------- the noise bench ---------- */
   const s=station('noiseSet',.8,0,-.3);
   {const p=s.part('aviSwitches',-1.55,0,1.15,[-.25,0,0]);p.box(['powder',{color:'#2b3944'}],3.3,1.35,.16,0,.95,0,{r:.06});p.box(frame,2.9,.35,.5,0,.18,-.1,{r:.04});H.sw={};['ALT','STROBE','LANDING','AVIONICS'].forEach((n,i)=>{const x=-1.2+i*.8;label(p,n,.72,.2,x,1.42,.085,{bg:'#2b3944',c:'#fff',k:.72});p.box(black,.42,.62,.1,x,.9,.09,{r:.04});const r=mv(p,'aviRock',x,.9,.13,[-.18,0,0]);H.sw[n]=r.group;r.box(['plastic',{color:'#e9ece9'}],.32,.52,.12,0,0,0,{r:.04})})}
   {const p=s.part('aviScreen',.55,0,-.75);p.box(frame,6.2,4.1,.14,0,3.2,0,{r:.06});for(const x of [-2,2])p.box(frame,.2,1.4,.2,x,.6,-.05,{r:.03});H.nz=live(1240,800,(g,w,h,q)=>{g.fillStyle='#14212a';g.fillRect(0,0,w,h);text(g,'NOISE IN THE HEADSET',50,54,50,'#dfe8ec',{w:800});g.fillStyle='#0b1418';g.fillRect(40,95,w-80,170);g.strokeStyle='#8ff0b0';g.lineWidth=5;g.beginPath();const A=q.amp??1,ph=q.ph||0,f=q.f||1;for(let x=0;x<=w-100;x+=4){const y=180-A*(58*Math.abs(Math.sin(x*.035*f+ph))-29)-A*8*Math.sin(x*.3+ph);x?g.lineTo(50+x,y):g.moveTo(50+x,y)}g.stroke();
     const R=[['Engine runs faster','higher whine'],['Strobe light off','no change'],['Landing light on','no change'],['Alternator off','quiet']];text(g,'WHAT WE TRIED',50,312,40,'#ffd21f',{w:800});text(g,'WHAT WE HEARD',w*.53,312,40,'#ffd21f',{w:800});R.forEach((r,i)=>{const y=380+i*96;g.fillStyle=i%2?'#14212a':'#1c2d38';g.fillRect(40,y-46,w-80,92);text(g,r[0],60,y,52,'#fff');text(g,r[1],w*.53,y,52,'#fff',{w:800})});text(g,'Designed by J. A. Orcutt',w-40,h-26,26,'#8fa0aa',{a:'right'})},{glow:.35});p.print(H.nz.m,5.95,3.84,0,3.2,.075)}
   {const p=s.part('aviHeadset',2.35,0,1.35,[0,-.4,0]);p.tube(dark,[[-.55,.42,0],[-.5,1.0,0],[0,1.35,0],[.5,1.0,0],[.55,.42,0]],.045,{soft:true,seg:10});p.tube(['foam',{color:'#23282d'}],[[-.32,1.24,0],[0,1.39,0],[.32,1.24,0]],.09,{soft:true,seg:12});for(const q of [-1,1]){p.lathe(['plastic',{color:'#3c7a4a'}],[[0,.16],[.24,.12,.08],[.3,-.06,.05],[0,-.08]],q*.52,.4,0,{rot:[0,0,-q*PI/2],seg:36});p.lathe(['foam',{color:'#17191c'}],[[.14,.09],[.3,.08,.05],[.3,-.08,.05],[.14,-.09]],q*.42,.4,0,{rot:[0,0,-q*PI/2],seg:36})}p.wire(black,[[-.6,.3,.1],[-.6,.12,.4],[-.2,.1,.62]],.022,{seg:8});p.ball(['foam',{color:'#17191c'}],.09,-.16,.1,.64,{seg:16})}
   {const p=mv(s,'aviAlt',3.9,.95,.6,[0,-.5,0]);H.alt=p.group;p.cyl(cast,.62,.8,0,0,0,{axis:'x',seg:48,bevel:.08});p.cyl(alu,.66,.12,0,0,0,{axis:'x',seg:48});for(let i=0;i<10;i++){const a=i*PI/5;p.box(black,.02,.2,.1,.405,Math.cos(a)*.42,Math.sin(a)*.42,{r:.005,rot:[-a,0,0]})}p.lathe(steel,[[0,.12],[.36,.12,.02],[.24,0],[.36,-.12,.02],[0,-.12]].reverse(),-.6,0,0,{axis:'x',seg:40});p.cyl(steel,.09,.35,-.65,0,0,{axis:'x',seg:18});p.box(cast,.3,.3,.3,0,-.72,0,{r:.05});p.box(frame,.9,.12,.9,0,-.89,0,{r:.03});p.cyl('brass',.05,.18,.46,.2,.25,{axis:'x',seg:14})}
  }

  { /* ---------- the ELT in the tail ---------- */
   const s=station('eltSet',.9,0,-.3),t=s.part('aviTail'),W=x=>mix(1.55,.5,clamp((x+3.2)/6.4,0,1)),C=x=>mix(1.62,2.15,clamp((x+3.2)/6.4,0,1));
   const sh=(u,v,g=0)=>{const x=mix(-3.2,3.2,u),a=v*PI*1.02-.03,r=W(x)+g;return[x,C(x)+r*Math.cos(a),-.1-r*Math.sin(a)]};t.add(skinOf(40,26,(u,v)=>sh(u,v)),['aluminum',{color:'#b9c1c6',rough:.45,side:T.DoubleSide}]);t.add(skinOf(40,26,(u,v)=>sh(u,v,.05)),['gloss',{color:'#eef0ec',side:T.DoubleSide}]);
   for(const x of [-3.15,-1.6,0,1.55,3.05]){const l=[];for(let i=0;i<=16;i++){const a=i/16*PI,r=W(x)-.05;l.push([x,C(x)+r*Math.cos(a),-.1-r*Math.sin(a)])}t.tube(['aluminum',{color:'#93a0a8',rough:.5}],l,.06,{soft:true,seg:8})}
   t.plate(wm,[[1.1,.0],[2.2,2.0,.14],[3.1,2.0,.08],[3.2,-.1]],.12,0,2.95,-.35,{bevel:.03});t.plate(red,[[2.85,.05],[2.85,1.9],[3.12,1.9,.05],[3.45,.0,.05]],.1,0,2.95,-.35,{bevel:.015});t.plate(wm,[[-.55,0,.05],[-.3,.06,.06],[.5,.01],[.5,-.01],[-.45,-.04]],1.7,2.7,2.35,.85,{bevel:.012});
   t.box(frame,5.6,.1,1.5,0,.05,-.2,{r:.03});for(const x of [-2.6,2.4])t.box(frame,.16,x<0?.4:1.8,.5,x,x<0?.2:.9,-.4,{r:.03});
   const sf=s.part('aviShelf');sf.box(alu,2.9,.08,1.45,-1.35,1.15,-.15,{r:.02});for(const x of [-2.6,-.1])sf.box(alu,.08,.8,1.2,x,.75,-.2,{r:.02});
   const e=mv(s,'aviElt',-1.35,1.2,-.1);H.elt=e.group;elt(e,true);
  }
  /** The ELT. Its arrow runs along +x. */
  function elt(e,ball){e.box(alu,2.2,.06,1.0,0,.02,0,{r:.02});e.box(orange,2.0,.72,.86,0,.42,0,{r:.08});const arrow=(g,w,h,back)=>{g.save();g.fillStyle='#fff7e8';g.fillRect(0,0,w,h);if(back){g.translate(w,0);g.scale(-1,1)}g.fillStyle='#16212b';g.beginPath();g.moveTo(w*.05,h*.3);g.lineTo(w*.66,h*.3);g.lineTo(w*.66,h*.06);g.lineTo(w*.96,h*.5);g.lineTo(w*.66,h*.94);g.lineTo(w*.66,h*.7);g.lineTo(w*.05,h*.7);g.fill();g.restore();text(g,'FLIGHT',w*(back?.64:.36),h*.52,h*.3,'#fff7e8',{a:'center',w:800})};
   e.print(Rig.print(700,260,(g,w,h)=>arrow(g,w,h)),1.7,.63,0,.785,0,[-PI/2,0,0]);e.print(Rig.print(700,150,(g,w,h)=>arrow(g,w,h)),1.7,.364,0,.55,.435);e.print(Rig.print(700,150,(g,w,h)=>arrow(g,w,h,true)),1.7,.364,0,.55,-.435,[0,PI,0]);
   for(const x of [-.55,.55]){e.box(steel,.12,.02,.9,x,.795,0,{r:.004});for(const z of [-.44,.44])e.box(steel,.12,.76,.02,x,.42,z,{r:.004})}
   if(ball){for(const z of [1,-1]){const b=e.part('aviGsw',0,.23,z*.46);b.cyl(['glass',{color:'#dff0f7',clear:.35}],.11,1.3,0,0,0,{axis:'x',seg:26});b.cyl(gold,.115,.08,.66,0,0,{axis:'x',seg:26});b.cyl(dark,.115,.08,-.66,0,0,{axis:'x',seg:26});b.helix(steel,.06,.06,6,.01,.18,0,0,{axis:'x'});const q=mv(b,'aviGball',-.5,0,0);q.ball(steel,.085,0,0,0,{seg:22});(H.gb||(H.gb=[])).push(q.group)}}
   e.cyl(nickel,.07,.16,-1.05,.5,.2,{axis:'x',seg:18});const l=keep(e.part('aviEltLamp',.86,.83,.28));l.cyl(['plastic',{color:'#5a1512'}],.06,.08,0,0,0,{seg:20});const o=mv(l,'aviEltOn');o.ball(['gloss',{color:'#ff3b2f',glow:'#ff1500'}],.1,0,.05,0,{seg:20});if(ball)H.lamp=o.group;else o.group.visible=false;}

  { /* ---------- the battery and its label ---------- */
   const s=station('battSet',.7,0,-.2);
   {const p=s.part('aviPack',-1.55,0,1.35,[0,.2,0]);p.box(black,2.1,.7,.8,0,.36,0,{r:.06});p.print(Rig.print(760,250,(g,w,h)=>{g.fillStyle='#e8e26a';g.fillRect(0,0,w,h);text(g,'ELT BATTERY PACK',w/2,46,50,'#16212b',{a:'center',w:800});text(g,'Made: January 2025',w/2,122,58,'#16212b',{a:'center',w:800});text(g,'Useful life: 6 years',w/2,200,58,'#16212b',{a:'center',w:800})}),1.95,.64,0,.36,.405);p.wire(['plastic',{color:'#c8282b'}],[[1.0,.5,.1],[1.3,.6,.2],[1.5,.2,.3]],.03,{seg:6});p.wire(black,[[1.0,.4,0],[1.35,.45,.05],[1.6,.15,.15]],.03,{seg:6})}
   {const p=s.part('aviEltBox',1.9,0,1.15,[0,-.15,0]);elt(p.at(0,0,0),false)}
   {const p=s.part('aviSign',0.35,0,-.65);p.box(frame,6.4,3.3,.12,0,3.05,0,{r:.05});for(const x of [-2.2,2.2])p.box(frame,.18,1.6,.18,x,.75,-.05,{r:.03});H.bl=live(1280,640,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);text(g,'LABEL ON THE OUTSIDE OF THE ELT',w/2,56,46,'#16212b',{a:'center',w:800});g.strokeStyle='#e8701a';g.lineWidth=10;g.strokeRect(60,100,w-120,220);text(g,'REPLACE BATTERY BY',w/2,150,50,'#b84a00',{a:'center',w:800});const m=Math.round((q.y??F.life)*12),yr=F.made+Math.floor(m/12),mo=['January','February','March','April','May','June','July','August','September','October','November','December'][m%12];text(g,mo+' '+yr,w/2,245,112,'#16212b',{a:'center',w:800});
     text(g,'Time switched on so far',70,385,46,'#33444f');text(g,(q.min??35)+' minutes',w-70,385,60,(q.min??35)>60?'#c23b2e':'#16212b',{a:'right',w:800});text(g,'Three uses:  10 min  +  15 min  +  10 min',70,450,40,'#5b6871');g.fillStyle='#dfe5e2';g.fillRect(70,500,w-140,44);g.fillStyle=(q.min??35)>60?'#c23b2e':'#2f8a4b';g.fillRect(70,500,(w-140)*Math.min(1,(q.min??35)/80),44);if(q.lim){g.fillStyle='#16212b';g.fillRect(70+(w-140)*.75-3,484,6,76);text(g,'1 hour',84+(w-140)*.75,570,40,'#16212b',{w:800})}if((q.min??35)>60)text(g,'REPLACE NOW',70,592,52,'#c23b2e',{w:800});text(g,'Designed by J. A. Orcutt',w-30,h-22,26,'#5b6871',{a:'right'})});p.print(H.bl.m,6.2,3.1,0,3.05,.066)}
  }

  { /* ---------- the clock ---------- */
   const s=station('clockSet',.7,0,-.3);
   {const p=s.part('aviClock',-.5,3.0,-.4);p.cyl(dark,2.05,.24,0,0,0,{axis:'z',seg:80,bevel:.05});p.ring('chrome',2.0,.07,0,0,.13,{axis:'z',seg:80});p.add(new T.CircleGeometry(1.9,80),Rig.print(900,900,(g,w)=>{const c=w/2;g.fillStyle='#fdfcf4';g.fillRect(0,0,w,w);for(let i=0;i<60;i++){const a=i*PI/30,b=i%5?18:44;g.strokeStyle='#16212b';g.lineWidth=i%5?4:10;g.beginPath();g.moveTo(c+Math.sin(a)*(c-14),c-Math.cos(a)*(c-14));g.lineTo(c+Math.sin(a)*(c-14-b),c-Math.cos(a)*(c-14-b));g.stroke()}for(let i=1;i<=12;i++){const a=i*PI/6;text(g,String(i),c+Math.sin(a)*330,c-Math.cos(a)*330+5,84,'#16212b',{a:'center',w:800})}text(g,'Designed by J. A. Orcutt',c,c+190,30,'#5b6871',{a:'center'})}),0,0,.126);
    const h=mv(p,'aviHourH',0,0,.17),m=mv(p,'aviMinH',0,0,.2);h.plate(black,[[-.07,-.25],[.07,-.25],[.05,1.0],[-.05,1.0]],.03,0,0,0,{bevel:.01});m.plate(black,[[-.05,-.3],[.05,-.3],[.03,1.55],[-.03,1.55]],.03,0,0,0,{bevel:.01});p.cyl(steel,.09,.12,0,0,.2,{axis:'z',seg:24});H.hh=h.group;H.mh=m.group;p.box(frame,.3,1.2,.3,0,-2.4,-.1,{r:.04});p.box(frame,2,.12,1.2,0,-2.94,0,{r:.03});
    const z=mv(p,'aviZone',0,0,.135);H.zone=z.group;const l=[[0,0]];for(let i=0;i<=8;i++){const a=i/8*PI/6;l.push([Math.sin(a)*1.18,Math.cos(a)*1.18])}z.plate(['paint',{color:'#5cc474'}],l,.006,0,0,0,{bevel:.001})}
   {const p=s.part('aviRecv',3.0,0,.55,[0,-.2,0]);p.box(['powder',{color:'#2b3944'}],2.6,1.7,.9,0,.9,0,{r:.08});H.rx=live(760,470,(g,w,h,q)=>{g.fillStyle='#0f1c17';g.fillRect(0,0,w,h);text(g,'RECEIVER 121.5 MHz',w/2,50,50,'#8ff0b0',{a:'center',w:800});g.strokeStyle='#8ff0b0';g.lineWidth=6;g.beginPath();const n=q.n||0;for(let i=0;i<3;i++){const x=40+i*230;g.moveTo(x,300);if(n>i){g.lineTo(x,130);g.lineTo(x+200,300)}else g.lineTo(x+200,300)}g.stroke();text(g,n?'sweeps heard: '+n:'quiet',w/2,400,62,'#8ff0b0',{a:'center',w:800})},{glow:.5});p.print(H.rx.m,2.35,1.45,0,.94,.455);p.tube(steel,[[1.1,1.7,-.2],[1.25,3.0,-.2]],.025,{seg:10})}
   {const p=s.part('aviRemote',1.35,0,2.0,[-.35,0,0]);p.box(black,1.2,.8,.14,0,.5,0,{r:.05});label(p,'ELT',.5,.17,0,.8,.075,{bg:'#1b2024',c:'#fff',k:.8});label(p,['ON','ARMED'],.5,.4,-.3,.42,.075,{bg:'#1b2024',c:'#fff',k:.7});p.box(steel,.22,.44,.05,.3,.42,.08,{r:.03});const w=mv(p,'aviToggle',.3,.42,.12,[.45,0,0]);H.tog=w.group;w.cyl('chrome',.05,.34,0,0,.16,{axis:'z',seg:18,r2:.035});p.box(frame,1.1,.1,.6,0,.05,-.15,{r:.02})}
  }

  { /* ---------- the servo ---------- */
   const s=station('servoSet',.6,0,-.3),h=s.part('aviHouse');h.box(cast,2.7,.12,1.9,0,.1,0,{r:.04});h.box(cast,2.7,2.75,.1,0,1.45,-.95,{r:.03});for(const x of [-1.3,1.3])h.box(cast,.1,2.75,1.0,x,1.45,-.45,{r:.03});h.box(cast,2.7,.1,1.0,0,2.86,-.45,{r:.03});for(const x of [-1.3,1.3])h.box(red,.11,2.75,.02,x,1.45,.06,{r:.002});
   const ax=[0,-.35];{const m=s.part('aviMotor',-.62,.16,ax[1]);m.cyl(['steel',{color:'#39434b',rough:.4}],.44,1.05,0,.55,0,{seg:44,bevel:.05});m.cyl(gold,.45,.08,0,.9,0,{seg:44});m.wire(['plastic',{color:'#c8282b'}],[[-.3,.2,.3],[-.4,.05,.6],[-.9,.1,1.0],[-1.3,.0,1.4]],.03,{seg:6});m.wire(black,[[-.2,.2,.35],[-.25,.05,.7],[-.8,.1,1.15],[-1.2,.0,1.6]],.03,{seg:6})}
   const teeth=(p,r,n,y,m,t=.16)=>{const l=[];for(let i=0;i<n;i++)for(const [q,d] of [[0,-.045],[.3,.045],[.55,.045],[.85,-.045]]){const a=(i+q)/n*2*PI;l.push([Math.cos(a)*(r+d),Math.sin(a)*(r+d)])}p.plate(m,l,t,0,y,0,{rot:[-PI/2,0,0],bevel:.008})};
   {const g=mv(s,'aviGearS',-.62,1.38,ax[1]);H.g1=g.group;teeth(g,.2,12,0,gold);g.cyl(steel,.07,.3,0,-.05,0,{seg:16})}
   {const g=mv(s,'aviGearB',.1,1.38,ax[1]);H.g2=g.group;teeth(g,.52,31,0,gold);g.cyl(steel,.28,.1,0,.13,0,{seg:36});g.box(red,.08,.02,.3,0,.09,.32,{r:.004})}
   {const c=mv(s,'aviClutch',.1,1.62,ax[1]);H.cl=c.group;c.cyl(steel,.46,.1,0,.0,0,{seg:48,bevel:.015});c.cyl(['media',{color:'#8a5b3a'}],.45,.08,0,.09,0,{seg:48,bevel:.01});c.cyl(steel,.46,.1,0,.18,0,{seg:48,bevel:.015});c.helix(steel,.2,.09,4,.032,0,.24,0);c.cyl(dark,.27,.06,0,.63,0,{seg:36});c.cyl(gold,.16,.14,0,.72,0,{seg:6,bevel:.015});c.box(red,.08,.02,.3,0,.236,.32,{r:.004})}
   {const p=s.part('aviShaft',.1,0,ax[1]);p.cyl(steel,.08,3.4,0,1.9,0,{seg:20});p.cyl(steel,.15,.2,0,2.86,0,{seg:24})}
   {const d=mv(s,'aviDrum',.1,3.25,ax[1]);H.dr=d.group;d.lathe(alu,[[0,.3],[.62,.3,.02],[.62,.22],[.5,.18],[.5,-.18],[.62,-.22],[.62,-.3,.02],[0,-.3]],0,0,0,{seg:56});for(const y of [-.13,-.05,.05,.13])d.ring(steel,.515,.028,0,y,0,{seg:56});d.box(red,.08,.02,.4,0,.31,.36,{r:.004});d.cyl(steel,.12,.12,0,.35,0,{seg:6})}
   {const c=s.part('aviMain');c.tube(steel,[[-3.4,3.25,-1.25],[3.35,3.25,-1.25]],.035,{seg:10});for(const x of [-3.4]){c.cyl(cast,.35,.16,x,2.9,-1.25,{axis:'z',seg:40});c.box(frame,.24,2.7,.24,x,1.35,-1.5,{r:.03})}}
   {const b=mv(s,'aviBridle');H.br=b.group;b.tube(steel,[[-1.9,3.2,-1.2],[-.4,3.2,-.75]],.028,{seg:8});b.tube(steel,[[2.1,3.3,-1.2],[.55,3.3,-.72]],.028,{seg:8});for(const [x,y] of [[-1.95,3.24],[2.15,3.26]]){b.box(gold,.34,.2,.2,x,y,-1.22,{r:.03});for(const e of [-.09,.09])b.cyl(steel,.035,.06,x+e,y,-1.1,{axis:'z',seg:6})}}
   {const w=s.part('aviYokeS',3.5,0,-.7);w.box(frame,.3,3.0,.3,0,1.5,-.55,{r:.04});w.box(frame,1.0,.12,1.2,0,.06,-.4,{r:.03});w.cyl(cast,.4,.16,0,3.0,-.55,{axis:'z',seg:40});w.cyl(steel,.09,1.1,0,2.9,-.1,{axis:'z',seg:18});const y=mv(w,'aviYoke',0,2.9,.45);H.yk=y.group;y.tube(black,[[-.62,.6,0],[-.72,.1,0],[-.55,-.28,0],[0,-.18,0],[.55,-.28,0],[.72,.1,0],[.62,.6,0]],.085,{bend:.2,seg:14});y.cyl(black,.2,.16,0,-.12,0,{axis:'z',seg:30});y.cyl(red,.06,.06,-.62,.62,.07,{axis:'z',seg:18})}
   {const p=mv(s,'aviPush',3.5,3.75,-.15);H.push=p.group;p.tube(['gloss',{color:'#1f7fd0'}],[[-.65,.0,0],[-.35,.22,0],[.1,.24,0],[.4,.05,0]],.055,{soft:true,seg:12});p.lathe(['gloss',{color:'#1f7fd0'}],[[0,.2],[.14,-.08],[0,-.08]],.47,-.05,0,{rot:[0,0,-2.5],seg:24})}
  }

  { /* ---------- the papers ---------- */
   const s=station('paperSet',.8,0,0),p=mv(s,'aviSheet',0,2.6,0,[-.2,0,0]);H.sheet=p.group;p.box(['cloth',{color:'#1f3550'}],6.6,4.9,.12,0,0,-.08,{r:.05});p.box(['paper'],6.35,4.65,.06,0,0,0,{r:.02});H.pg=live(1270,930,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);const c='#16212b',ink='#1b3f8f';text(g,'NEW RADIO: THE NUMBERS',40,56,50,c,{w:800});text(g,'Training airplane H5-2',w-40,56,36,'#5b6871',{a:'right'});
     const R=[['Radio, tray and cables','2.8 lb'],['Empty weight, before and after','1,500.0  /  1,502.8 lb'],['Load of all equipment before','44.0 A'],['The new radio adds','3.5 A'],['Load now','47.5 A'],['Alternator, 80 percent of 60 A','48.0 A'],['On this airplane’s equipment list?','No'],['Approved data','STC for this model']];R.forEach((r,i)=>{const y=140+i*78;if(i%2===0){g.fillStyle='#eef1ec';g.fillRect(30,y-38,w-60,76)}text(g,r[0],50,y,43,c);text(g,r[1],w-50,y,47,ink,{a:'right',w:800})});if(q.done){text(g,'Installed per STC. Form 337 dated 12-31-2026.',50,775,45,ink,{w:800});text(g,'Radios tested, no interference found.',50,832,45,ink,{w:800})}text(g,'Work sheet H5-AVI. Designed by J. A. Orcutt',w-40,h-34,32,'#5b6871',{a:'right'})});p.print(H.pg.m,6.2,4.54,0,0,.035);
   const f=mv(s,'aviForm',1.75,2.55,.75,[-.12,0,0]);H.form=f.group;f.box(['paper',{color:'#fff'}],2.7,3.5,.03,0,0,0,{r:.01});f.print(Rig.print(760,985,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const c='#16212b',i='#1b3f8f';text(g,'FORM 337',w/2,60,74,c,{a:'center',w:800});text(g,'Major repair and alteration',w/2,125,44,c,{a:'center'});g.strokeStyle=c;g.lineWidth=3;for(const y of [165,330,500,690])g.strokeRect(30,y,w-60,y===690?200:y===500?180:y===330?160:155);text(g,'Kind of work',50,200,36,'#5b6871');text(g,'Alteration, airframe',50,262,56,i,{w:800});text(g,'Work done by',50,365,36,'#5b6871');text(g,'Airframe mechanic',50,430,56,i,{w:800});text(g,'Approved by',50,540,36,'#5b6871');text(g,'Inspection authorization',50,610,50,i,{w:800});text(g,'Copies',50,730,36,'#5b6871');text(g,'1  Owner',50,790,52,i,{w:800});text(g,'2  FAA, within 48 hours',50,850,52,i,{w:800});text(g,'Practice form. Designed by J. A. Orcutt',w/2,940,34,'#5b6871',{a:'center'})}),2.62,3.4,0,0,.017)}
 },{scale:1});
 H.group=out;
 const inv=n=>{const g=H.item[n],[p,r]=H.home[n];g.position.copy(p);g.rotation.copy(r);g.visible=true},SY=H.MY;
 /** The parts of the mount go to their places. t 0 to 1. */
 const fly=(n,x,y,z,e,up=.5)=>{const [p]=H.home[n];H.item[n].position.set(mix(p.x,x,e),mix(p.y,y,e)+Math.sin(e*PI)*up,mix(p.z,z,e))};
 H.mount=(n,t=1)=>{const there=smooth(Math.min(1,t/.42)),back=smooth(clamp((t-.62)/.38,0,1)),e=smooth(t);
  if(n==='aviTemplate'){fly(n,0,SY+.05,-.16,there*(1-back));if(t>.5)H.marks.visible=true}
  if(n==='aviDrill'){fly(n,.0,SY+.72,-.16,there*(1-back));if(t>.5)H.holes.visible=true}
  if(n==='aviDoubler'){fly(n,0,SY-.078,-.14,e,-.0);if(t>=1)H.riv.visible=true}
  if(n==='aviMast'){fly(n,0,SY+.058,-.16,e,1.2);if(t>=1)H.bolts.visible=true}
  if(n==='aviSeal'){fly(n,-1.0,SY+.2,.25,there*(1-back));if(t>.5)H.bead.visible=true}shade()};
 /* the cable */
 const old=k=>{for(const c of k.group.children.slice()){k.group.remove(c);c.geometry?.dispose()}};
 H.bend=(R,bad)=>{H.R=R;const K=H.K,r=R*K,x=-2.0,y=1.0+0,Y=3.6,p=[];old(H.coax);old(H.former);p.push([x,.72,0],[x,Y-r,0]);for(let i=1;i<14;i++){const a=PI-i/14*PI/2;p.push([x+r+Math.cos(a)*r,Y-r+Math.sin(a)*r,0])}p.push([x+r,Y,0],[2.75,Y,0]);
  H.coax.tube(bad?['rubber',{color:'#a33a2a'}]:rub,p,.1,{bend:.02,seg:18});H.coax.cyl(nickel,.15,.4,2.6,Y,0,{axis:'x',seg:26});if(bad)H.coax.box(['rubber',{color:'#a33a2a'}],.26,.1,.24,x+r*.3,Y-r*.3,0,{r:.04,rot:[0,0,PI/4]});
  {const q=Math.max(.05,r-.11),l=[[.06,-.06]];for(let i=0;i<=24;i++){const a=PI/2+i/24*PI/2;l.push([Math.cos(a)*q,Math.sin(a)*q])}H.former.plate(['plastic',{color:'#9fc2d6'}],l,.16,x+r,Y-r,-.14,{bevel:.012})}H.former.wire(red,[[x+r,Y-r,.0],[x+r-r*.707,Y-r+r*.707,.0]],.02,{seg:6});H.former.ball(red,.05,x+r,Y-r,0,{seg:14});shade()};
 H.tight=v=>{H.v=v;const g=gap(v);H.radio.position.x=-g;H.hex.position.x=-2.0-g;H.tr.set({gap:g,tq:torque(v)});shade()};
 H.eltTurn=d=>{H.elt.rotation.y=d*PI/180;shade()};H.gball=t=>{for(const b of H.gb)b.position.x=mix(-.5,.52,t);H.lamp.visible=t>=1;shade()};
 H.time=m=>{H.mh.rotation.z=-m/60*2*PI;H.hh.rotation.z=-(2+m/60)/12*2*PI;shade()};
 /** The servo: motor turns the lower half by a, the drum stands at b. */
 H.servo=(a,b)=>{H.g1.rotation.y=-a*2.6;H.g2.rotation.y=a;H.cl.rotation.y=b;H.dr.rotation.y=b;H.br.position.x=b*.5;H.yk.rotation.z=-b*1.1;shade()};
 H.attach=rig=>{H.rig=rig;rig.world.attach(H.gps)};
 const Y0=TOP+.04,P=(x,y,z=0)=>[BX+x,Y0+PY+y,-.2+z];H.spots=()=>({top:P(-.45,topY(-.45)-.01),com:P(.98,topY(.98)-.01),belly:P(-.2,botY(-.2)-.12)});
 H.line=(o,a,b,t)=>o.position.set(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t));H.RA=[4.45,1.2,1.35];H.XA=[1.2,PY+botY(1.15)-.12,0];
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.gps.visible=name==='plane'&&!!o.place;
  if(name==='plane'){H.gpsA.visible=!o.place;H.gps.position.set(BX-2.3,Y0+.03,-.2+2.3);H.radar.visible=!!o.radar;H.tester.visible=!!o.tester;H.tst.set({});for(const n of ['ping','pong','wF','wU','sats'])H[n].visible=false}
  if(name==='mount'){for(const n in H.item)inv(n);for(const n of ['marks','holes','bolts','riv','bead','ohm'])H[n].visible=false}
  if(name==='bend')H.bend(o.R??.5);
  if(name==='plug'){H.strand.visible=true;H.strand.position.set(0,0,0);H.strand.rotation.set(0,0,0);H.pm.set({v:'0.2',u:'ohms'})}
  if(name==='tray'){H.hex.rotation.x=0;H.face.set({});H.tight(0)}
  if(name==='noise'){for(const n in H.sw)H.sw[n].rotation.x=-.18;H.nz.set({})}
  if(name==='elt'){S.eltSet.position.x=.9;H.eltTurn(o.d??90);H.gball(0)}
  if(name==='batt')H.bl.set({y:o.y??F.life});
  if(name==='clock'){H.time(20);H.zone.visible=false;H.rx.set({});H.tog.rotation.x=.45}
  if(name==='servo'){H.servo(0,0);H.push.visible=false}
  if(name==='paper'){H.pg.set({});H.form.visible=false;H.sheet.position.x=0}shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{aviPlane:['Training airplane','Its wings are cut short. The antennas are drawn larger than real.'],aviWick:['Thin rod','On a back edge.'],aviGps:['Antenna A','Flat, on top of the cabin.'],aviGpsTool:['GPS antenna','Flat, with a cable below.'],aviCom:['Antenna B','A tall mast on top of the cabin.'],aviEltA:['Antenna C','A thin rod near the tail.'],aviNav:['Antenna D','Two rods on the fin.'],aviMkr:['Antenna E','A long low shape under the nose.'],aviXpdr:['Antenna F','A short blade under the cabin.'],aviRadar:['Ground radar','A model of it.'],aviRadarDish:['Ground radar','A model of it.'],aviPing:['Question',''],aviPong:['Reply',''],aviWaveF:['Radio wave',''],aviWaveU:['Radio wave',''],aviSats:['Satellites',''],aviTester:['Transponder test set','It asks like a radar and measures the reply.'],
 aviSkin:['Airplane skin','Cut, so that you can see below it.'],aviMarks:['Marks',''],aviHoles:['Holes',''],aviTemplate:['Paper template','It shows where the holes go.'],aviDrill:['Drill',''],aviDoubler:['Doubler','A second plate of aluminum.'],aviMast:['Antenna with gasket','The black rubber gasket sits under its base.'],aviBolts:['Bolts and coax',''],aviRivets:['Rivets',''],aviSeal:['Sealant','It keeps water out.'],aviBead:['Sealant',''],aviOhm:['Ohmmeter','It measures very small resistance.'],
 aviBoard:['Bending board','The big squares are 1 inch.'],aviCoax:['Coax cable','0.20 inch thick.'],aviFormer:['Round former','Its radius is the bend radius.'],aviSocket:['Socket',''],
 aviPlugStand:['Stand',''],aviJacket:['Brown jacket','The outside of the cable.'],aviBraid:['Woven metal','It lies around the white core.'],aviDiel:['White core','It keeps the middle wire in the middle.'],aviCore:['Middle wire','Seven thin strands.'],aviCrimp:['Crimp ring','It is squeezed onto the cable.'],aviPin:['Gold pin','It sits on the middle wire.'],aviIns:['White ring','It holds the pin.'],aviShell:['Outer shell','The metal body of the plug.'],aviRing:['Locking ring','A quarter turn locks it.'],aviStrand:['Thin copper wire','In the hollow behind the pin.'],aviPlugMeter:['Meter','From the gold pin to the outer shell.'],
 aviTray:['Tray','Fixed in the airplane.'],aviPanelF:['Instrument panel',''],aviBackPlug:['Back plug','Fixed to the tray.'],aviRadio:['Radio COM 2','It slides into the tray.'],aviHex:['Hex tool','It turns the lock of the radio.'],aviTrayRead:['Gauges','For practice only. A real tray has none.'],
 aviSwitches:['Switches',''],aviRock:['Switch',''],aviScreen:['Noise screen','What was tried and what was heard.'],aviHeadset:['Headset',''],aviAlt:['Alternator','It makes the power.'],
 aviTail:['Back of the fuselage','Cut open.'],aviShelf:['Shelf',''],aviElt:['ELT','The emergency beacon.'],aviGsw:['Crash switch','A steel ball and a spring in a tube.'],aviGball:['Steel ball',''],aviEltLamp:['Light',''],aviEltOn:['Light',''],
 aviPack:['Battery pack','With the maker’s label.'],aviEltBox:['ELT','The emergency beacon.'],aviSign:['ELT label, shown large','And the time log.'],aviClock:['Clock',''],aviHourH:['Hour hand',''],aviMinH:['Minute hand',''],aviZone:['Five minutes',''],aviRecv:['Receiver','Tuned to 121.5 MHz.'],aviRemote:['ELT switch','In the cockpit.'],aviToggle:['ELT switch',''],
 aviHouse:['Servo housing','Cut open.'],aviMotor:['Electric motor','It moves when the computer says so.'],aviGearS:['Small gear','On the motor.'],aviGearB:['Big gear','It turns slower, with more force.'],aviClutch:['Two discs and a spring','They sit between the gear and the drum.'],aviShaft:['Shaft',''],aviDrum:['Drum','The short cable is wound around it.'],aviMain:['Control cable','From the control wheel to the aileron.'],aviBridle:['Short cable','Clamped to the control cable.'],aviYokeS:['Control wheel stand',''],aviYoke:['Control wheel',''],aviPush:['Force of the pilot',''],aviSheet:['Work sheet','A practice page.'],aviForm:['Form 337','A practice page.']});
})();
