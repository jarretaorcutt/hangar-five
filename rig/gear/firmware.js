/* The setup bench: everything the lesson "Firmware, radio and failsafe" saves, flashes, binds, switches and proves.
   Rig.Gear.firmware() gives back {group, scene(name,how)} and the moving pieces. The quadcopter comes from rig/gear/drone-build.js (Rig.Drone) and the pilot from rig/gear/fieldkit.js, so load those files first.
   Stations: desk (drone, laptop, prop tray), laptop (settings, files, messages), yard (three places to calibrate), bind (radio and three receivers), radio (the transmitter and a tablet), battery (pack, tablet, a drone coming home), range (a pilot walking away), log.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,GOLD,TIN,INS,smooth,text,live,bench,stations,titleBlock}=Rig.Kit;
/** slots: the middle of each flight mode slot, in microseconds. pack and reserve in mAh. range in feet: 30 paces. */
const FACTS={slots:[1165,1295,1425,1555,1685,1815],pack:5000,reserve:1000,range:90,timeout:1};
Rig.Firmware={FACTS};
const shade=()=>Rig.current?.rig.shade(),WHITE='#eef2f3',CARD='#f4f1e6',INK='#16212b',NIGHT='#0e1b24',BLUE='#8fd6ea',GREEN='#8df0b4',AMBER='#ffcf6a',RED='#ff9a86';
const MODES=['STABILIZE','','LOITER','','','RTL'];

G.firmware=()=>{
 const {model,pack,tablet,CARBON,DARK,ALU,NYLON}=Rig.Drone,{person,tree}=Rig.Field,S={},H={S};
 const page=(g,w,h,c=CARD)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
 /** A block arrow on a picture. turn 0 points up, in quarter turns clockwise. */
 const arrow=(g,x,y,r,turn,c)=>{g.save();g.translate(x,y);g.rotate(turn*PI/2);g.fillStyle=c;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.8,-r*.05);g.lineTo(r*.32,-r*.05);g.lineTo(r*.32,r);g.lineTo(-r*.32,r);g.lineTo(-r*.32,-r*.05);g.lineTo(-r*.8,-r*.05);g.closePath();g.fill();g.restore()};
 /** An open laptop, its hinge at z=0, the keys toward the student. w wide, its screen h high. */
 const laptop=(k,name,face,w,h,lean=.16)=>{const l=k.part(name),d=w*.62,t=w*.022;l.box(ALU,w,t*1.5,d,0,t*.75,d/2,{r:t*.6});l.box(['plastic',{color:'#15191d'}],w*.88,.012*w/3,d*.46,0,t*1.5,d*.33,{r:t*.2});const n=13;for(let r=0;r<4;r++)for(let i=0;i<n;i++)l.box(['plastic',{color:'#2c3339',rough:.6}],w*.056,.014*w/3,d*.088,(i-(n-1)/2)*w*.065,t*1.5+.008*w/3,d*(.165+r*.11),{r:t*.2});l.box(['plastic',{color:'#9aa3a9',rough:.4}],w*.3,.01*w/3,d*.26,0,t*1.5,d*.79,{r:t*.2});
  l.cyl(DARK,t*.9,w*.8,0,t*1.6,0,{axis:'x',seg:18});const s=l.at(0,t*1.6,0,[-lean,0,0]);s.box(ALU,w,h+w*.07,t,0,(h+w*.07)/2,-t*.2,{r:t*.5});s.box(['plastic',{color:'#0b0e11'}],w*.985,h+w*.055,t*.3,0,(h+w*.07)/2,t*.28,{r:t*.1});if(face)s.print(face.m,w*.94,h,0,h/2+w*.038,t*.45);return s};
 /** A picture that can be tapped, standing a little proud of the screen behind it. */
 const plate=(k,name,w,h,x,y,z,W,draw,c='#1c3544')=>{const p=k.part(name,x,y,z);p.box(['plastic',{color:c,rough:.5}],w,h,.05,0,0,0,{r:.02});p.print(Rig.print(W,Math.round(W*h/w),draw),w-.03,h-.03,0,0,.0265);return p};

 /** The transmitter, 4.9 wide, its middle at 0 and its face to +z. o.p is the start of its part names. Gives back what moves. */
 const handset=(k,o={})=>{
  const p=o.p||'fwr',R={},b=k.part(p+'Radio'),shell=['plastic',{color:'#2b3137',rough:.5}],trim=['plastic',{color:'#171b1f',rough:.4}],F=.62;
  const out=[[-2.1,1.5,.35],[2.1,1.5,.35],[2.45,.4,.5],[2.35,-1.0,.5],[1.8,-1.8,.42],[1.15,-1.5,.3],[-1.15,-1.5,.3],[-1.8,-1.8,.42],[-2.35,-1.0,.5],[-2.45,.4,.5]].reverse();
  b.plate(shell,out,F,0,0,0,{bevel:.13});for(const s of [-1,1]){b.box(['rubber',{color:'#1a1e22'}],.42,1.5,.4,s*2.2,-.55,.02,{r:.18,rot:[0,0,s*-.1]});b.box(trim,.95,1.1,.34,s*1.65,.5,-.12,{r:.14})}
  b.box(trim,1.5,1.25,.5,0,.1,-.2,{r:.1});
  // carrying handle, neck strap ring, antenna
  b.tube(['steel',{}],[V(-1.2,-1.35,.3),V(-1.2,-1.98,.42),V(1.2,-1.98,.42),V(1.2,-1.35,.3)],.07,{bend:.18,seg:14});
  b.box(trim,.5,.26,.36,0,1.6,.2,{r:.06});b.cyl(trim,.12,.4,0,1.78,.2,{seg:24,bevel:.03});b.lathe(trim,[[0,1.35],[.085,1.35,.05],[.11,0],[0,0]],0,1.9,.2,{seg:24});
  for(const s of [-1,1]){const x=s*1.28,y=.42;b.sleeve(ALU,.66,.07,.07,x,y,F+.02,{axis:'z',seg:56,bevel:.02});b.cyl(['plastic',{color:'#0c0f12'}],.6,.03,x,y,F-.0,{axis:'z',seg:48,bevel:.004});b.box(trim,.8,.1,.06,x,-.42,F+.01,{r:.02});b.box(ALU,.14,.13,.1,x,-.42,F+.03,{r:.02});b.box(trim,.1,.8,.06,x-s*.83,y,F+.01,{r:.02});b.box(ALU,.13,.14,.1,x-s*.83,y,F+.03,{r:.02});
   const g=k.part(p+(s<0?'StickL':'StickR'),x,y,F-.1);g.group.userData.keep=true;g.ball(['plastic',{color:'#20262b',rough:.35}],.4,0,0,-.18,{seg:32});g.cyl(ALU,.05,.62,0,0,.42,{axis:'z',seg:18});g.lathe(['aluminum',{color:'#c9a24a',rough:.3}],[[0,.34],[.1,.34,.03],[.13,.27,.02],[.1,.18,.02],[.11,.02,.02],[0,0]],0,0,.62,{axis:'z',seg:28});R[s<0?'L':'R']=g.group}
  // the roller and the page buttons
  b.cyl(trim,.2,.1,1.62,-.95,F+.03,{axis:'z',seg:36,bevel:.03});for(const y of [-.75,-.98,-1.21])b.box(trim,.34,.15,.08,-1.55,y,F+.02,{r:.04});
  const face=live(720,360,(g,w,h,q)=>{page(g,w,h,q.off?'#050709':'#0f2531');if(q.off)return;text(g,q.t||'X500 TRAINER',30,52,46,BLUE,{w:800});(q.l||[]).forEach((x,i)=>text(g,x,30,140+i*76,q.px||62,i?'#cfe0e6':'#ffffff',{w:800}))},{glow:.6});b.box(['plastic',{color:'#0b0e11'}],1.96,1.02,.05,0,-.86,F+.01,{r:.04});b.print(face.m,1.84,.92,0,-.86,F+.037);R.face=v=>face.set(v||{});
  const pw=k.part(p+'Off',0,.12,F+.02);pw.cyl(trim,.25,.06,0,0,0,{axis:'z',seg:40,bevel:.015});pw.cyl(['plastic',{color:'#39424a'}],.18,.12,0,0,.03,{axis:'z',seg:36,bevel:.03});pw.print(Rig.print(160,160,(g,w)=>{g.clearRect(0,0,w,w);g.strokeStyle='#ffffff';g.lineWidth=16;g.lineCap='round';g.beginPath();g.arc(80,86,46,-PI*.5+.6,PI*1.5-.6);g.stroke();g.beginPath();g.moveTo(80,22);g.lineTo(80,78);g.stroke()},{transparent:true}),.24,.24,0,0,.092);const lamp=k.at(0,.12,F+.05);lamp.group.userData.keep=true;lamp.ring(['plastic',{color:'#58e0ff',glow:1.4}],.215,.018,0,0,0,{axis:'z',thin:8,seg:44});R.lamp=lamp.group;b.print(Rig.print(300,80,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'POWER',w/2,h/2,58,WHITE,{a:'center',w:800})},{transparent:true}),.5,.133,0,.5,F+.004);
  // toggles on the shoulders
  const tog=(n,x,l)=>{const q=k.part(p+n,x,1.5,.3);q.box(trim,.44,.16,.44,0,.02,0,{r:.05});q.cyl('steel',.15,.12,0,.14,0,{seg:6,bevel:.02});const v=q.at(0,.2,0);v.group.userData.keep=true;v.lathe('chrome',[[0,.56],[.085,.55,.05],[.05,0],[0,0]],0,0,0,{seg:22});b.print(Rig.print(420,110,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,h/2,54,WHITE,{a:'center',w:800})},{transparent:true}),.92,.24,x,1.26,F+.004);R[n]=v.group};
  tog('Sw2',-1.75,'2 PLACES');tog('Sw3',-.8,'3 PLACES');tog('SwM',.8,'SPRING');
  const kn=k.part(p+'Knob',1.75,1.5,.3);kn.box(trim,.44,.16,.44,0,.02,0,{r:.05});kn.cyl(trim,.18,.26,0,.2,0,{seg:28,bevel:.04});kn.box(['plastic',{color:WHITE}],.03,.02,.14,0,.335,.08,{r:.006});b.print(Rig.print(420,110,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'KNOB',w/2,h/2,54,WHITE,{a:'center',w:800})},{transparent:true}),.92,.24,1.75,1.26,F+.004);
  b.print(Rig.print(520,60,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'Designed by J. A. Orcutt',w/2,h/2,38,'#aebac1',{a:'center'})},{transparent:true}),1.3,.15,0,.86,F+.004);
  /** side L or R, x to the right and y up, -1 to 1. */
  R.stick=(s,x,y)=>{R[s].rotation.set(-y*.42,x*.42,0);shade()};
  /** A toggle: 0 toward the student, 1 away, .5 in the middle. */
  R.tog=(n,v)=>{R[n].rotation.x=mix(.42,-.42,v);shade()};
  R.on=(v,s)=>{R.lamp.visible=v;R.face(v?s||{l:['LINK GOOD']}:{off:true});shade()};
  R.home=()=>{R.stick('L',0,-1);R.stick('R',0,0);R.tog('Sw2',0);R.tog('Sw3',0);R.tog('SwM',0);R.on(true)};
  return R};

 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // the drone beside a laptop
   const s=st('deskSet',0,0,0),c=s.at();c.group.userData.keep=true;H.craft=c.group;const D=H.D=model(c,'fwr'),w=c.part('fwrProps');w.group.userData.keep=true;H.propHome={};
   for(const n of [1,2,3,4]){const p=D.prop[n],[x,z]=Rig.Drone.MOTOR[n],a=Rig.Drone.CORNER[n][0];delete p.userData.part;w.group.add(p);p.position.set(x,Rig.Drone.Y+.15+.46,z);p.rotation.set(0,a+.6+n*.5,0);H.propHome[n]=[p.position.clone(),p.rotation.y]}
   const f=live(1100,680,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,q.t||'GROUND STATION',48,72,56,BLUE,{w:800});(q.l||['No drone connected']).forEach((x,i)=>text(g,x,48,200+i*92,66,i?'#cfe0e6':'#fff',{w:800}))},{glow:.6});H.lap=v=>f.set(v||{});laptop(s.at(4.35,0,-1.5,[0,-.36,0]),'fwrLaptop',f,3.1,1.9);
   const t=s.part('fwrTray',3.5,0,1.95);t.box(['plastic',{color:'#b8452f',rough:.5}],3.1,.06,1.15,0,.04,0,{r:.03});for(const z of [-.56,.56])t.box(['plastic',{color:'#b8452f',rough:.5}],3.1,.3,.05,0,.17,z,{r:.02});for(const x of [-1.53,1.53])t.box(['plastic',{color:'#b8452f',rough:.5}],.05,.3,1.15,x,.17,0,{r:.02});t.print(Rig.print(500,110,(g,W,h)=>{page(g,W,h);text(g,'PROPS',W/2,h/2+3,76,INK,{a:'center',w:800})}),1.0,.22,0,.17,.588);
   const slab=s.part('fwrSlab',-.2,0,2.55);slab.box('concrete',2.2,.12,1.0,0,.06,0,{r:.03});
   /** t from 0 (on the drone) to 1 (in the tray). */
   H.propsTo=t=>{const e=smooth(t);for(const n of [1,2,3,4]){const p=D.prop[n],[a,r]=H.propHome[n];p.position.set(mix(a.x,3.5,e),mix(a.y,.12+n*.075,e)+Math.sin(e*PI)*1.1,mix(a.z,1.95+(n-2.5)*.12,e));p.rotation.y=mix(r,PI*Math.round(r/PI),e)}shade()};
   /** t from 0 (on its rails) to 1 (on the slab). */
   H.battTo=t=>{const a=clamp(t/.55,0,1),b=smooth(clamp((t-.45)/.55,0,1));D.batt.position.set(-.2*b,mix(Rig.Drone.Y-.415,.36,b),mix(2.0*smooth(a),2.55,b));D.batt.rotation.y=b*PI/2;shade()};
   const u=s.part('fwrUsb');u.group.userData.keep=true;H.usb=u.group;const plug=(q,x,y,z,r)=>{const e=q.at(x,y,z,r);e.box('chrome',.18,.07,.16,-.2,0,0,{r:.02});e.box(['plastic',{color:'#e9ecec'}],.34,.14,.24,.03,0,0,{r:.05})};
   plug(u,2.15,.1,.55,[0,.5,0]);u.wire(['plastic',{color:'#e9ecec'}],[V(2.3,.1,.47),V(2.75,.08,.15),V(2.7,.06,-.5),V(3.05,.09,-.95)],.045,{seg:10});
   const v=s.at();v.group.userData.keep=true;H.usbIn=v.group;const y=Rig.Drone.Y+.415;plug(v,.42,y,-.06,[0,0,0]);v.wire(['plastic',{color:'#e9ecec'}],[V(.6,y,-.06),V(1.05,y+.04,-.04),V(1.75,1.5,.05),V(2.2,.2,.1),V(2.7,.06,-.4),V(3.05,.09,-.95)],.045,{seg:10})}

  { // the laptop, close
   const s=st('laptopSet',.4,0,-1.1),f=live(1400,860,(g,W,h,q)=>{page(g,W,h,NIGHT);g.fillStyle='#16303e';g.fillRect(0,0,W,96);text(g,q.t||'ALL SETTINGS',44,52,54,'#fff',{w:800});
     if(q.rows){q.rows.forEach(([a,b,c],i)=>{const y=170+i*92;g.fillStyle=i%2?'#122733':'#0e1b24';g.fillRect(24,y-44,q.wide?W-48:820,88);text(g,a,48,y,46,'#cfe0e6',{w:700});text(g,b,q.wide?W-60:800,y,50,c||'#fff',{a:'right',w:800})})}
     if(q.bar!==undefined){text(g,q.say||'',60,330,84,'#fff',{w:800});g.strokeStyle='#cfe0e6';g.lineWidth=6;g.strokeRect(60,420,W-120,110);g.fillStyle=q.bar>=1?GREEN:'#4cc6e8';g.fillRect(72,432,(W-144)*clamp(q.bar,0,1),86);text(g,q.foot||'Do not unplug.',60,640,64,'#cfe0e6',{w:700})}
     text(g,'Designed by J. A. Orcutt',W-40,h-34,28,'#7d929d',{a:'right'})},{glow:.6});H.big=v=>f.set(v||{});
   const scr=laptop(s,'fwrBig',f,6.6,4.05,.12),Z=.09,b=scr.at(0,.25,Z);b.group.userData.keep=true;H.btns=b.group;
   for(const [n,l,m,y] of [['fwrLoad','LOAD FROM FILE','a file goes to this screen',2.95],['fwrSave','SAVE TO FILE','this screen goes to a file',2.2],['fwrWrite','WRITE','this screen goes to the drone',1.45],['fwrReset','RESET TO DEFAULT','all settings go back to new',.7]])plate(b,n,2.25,.64,1.82,y,0,700,(g,W,h)=>{page(g,W,h,'#24506a');text(g,l,W/2,h*.36,64,'#fff',{a:'center',w:800});text(g,m,W/2,h*.76,40,'#cfe6f0',{a:'center',w:600})},'#24506a');
   const r=scr.at(0,.25,Z);r.group.userData.keep=true;H.files=r.group;
   [['fwrFile1','FC-1','PLANE','STABLE'],['fwrFile2','FC-1 MINI','COPTER','STABLE'],['fwrFile3','FC-1','COPTER','STABLE'],['fwrFile4','FC-1','COPTER','BETA']].forEach(([n,a,v,c],i)=>plate(r,n,5.8,.68,0,2.92-i*.78,0,1500,(g,W,h)=>{page(g,W,h,'#1d3a4a');text(g,a,40,h/2+4,80,'#fff',{w:800});text(g,v,W*.48,h/2+4,80,'#ffd35c',{w:800});text(g,c,W-40,h/2+4,74,c==='BETA'?RED:GREEN,{a:'right',w:800})},'#1d3a4a'));
   // the board that gets the program
   const q=s.part('fwrBoard',5.0,.05,1.75,[.5,-.3,0]);q.box(['powder',{color:'#20262b'}],2.1,.5,2.7,0,.32,0,{r:.12});q.box(ALU,1.9,.05,2.5,0,.58,0,{r:.03});for(const x of [-1.06,1.06])for(const z of [-.8,-.1,.6])q.box(['plastic',{color:'#e9e6da'}],.08,.24,.5,x,.32,z,{r:.03});q.box('steel',.4,.18,.06,0,.32,1.36,{r:.03});q.cyl(DARK,.9,.05,0,0,0,{seg:40});
   q.print(Rig.print(760,1000,(g,W,h)=>{page(g,W,h,'#262d33');text(g,'BOARD',W/2,120,70,'#b9c4ca',{a:'center',w:800});text(g,'FC-1',W/2,270,220,'#fff',{a:'center',w:800});g.fillStyle='#ffd35c';g.fillRect(70,410,W-140,8);text(g,'IN THIS DRONE',W/2,510,60,'#b9c4ca',{a:'center',w:800});text(g,'4 motors,',W/2,630,110,'#ffd35c',{a:'center',w:800});text(g,'no wings',W/2,750,110,'#ffd35c',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',W/2,920,40,'#b9c4ca',{a:'center'})}),1.8,2.37,0,.61,0,[-PI/2,0,0]);H.board=q.group;q.group.userData.keep=true;
   // the saved file, a card that comes out of the screen
   const c=s.part('fwrFileCard',3.9,1.3,2.2,[-.2,-.25,0]);c.group.userData.keep=true;H.card=c.group;c.box('paper',1.9,2.2,.04,0,0,0,{r:.02});c.print(Rig.print(570,660,(g,W,h)=>{page(g,W,h);g.fillStyle='#1c6b3a';g.fillRect(0,0,W,130);text(g,'SAVED',W/2,70,76,'#fff',{a:'center',w:800});['X500 trainer','Dec 29, 2026','before update'].forEach((t,i)=>text(g,t,W/2,240+i*96,60,INK,{a:'center',w:800}));text(g,'Designed by J. A. Orcutt',W/2,h-50,34,'#3d4a54',{a:'center'})}),1.86,2.16,0,0,.022)}

  { // three places to calibrate the compass. 1 unit is half a meter
   const s=st('yardSet',.2,0,0),b=s.part('fwrGround');b.box(['concrete',{color:'#9aa0a2'}],5.8,.1,5.2,-2.6,.05,0,{r:.02});b.box(['cloth',{color:'#4f6b3a'}],5.4,.1,5.2,3.0,.05,0,{r:.02});for(const [x,z,q] of [[2.0,-2.2,1.5],[4.9,-2.1,1.8],[3.6,-2.35,1.2]])tree(b,x,.1,z,q);
   const t=s.part('fwrTable',-2.35,.1,-1.0),ST=['steel',{color:'#b7bfc5'}];t.box(ST,2.9,.07,1.35,0,1.45,0,{r:.02});t.box(ST,2.9,.16,.04,0,1.36,.65,{r:.01});for(const x of [-1.36,1.36])for(const z of [-.58,.58])t.box(ST,.09,1.42,.09,x,.71,z,{r:.015});t.box(ST,2.7,.05,1.2,0,.4,0,{r:.01});const f=live(400,250,(g,W,h)=>{page(g,W,h,NIGHT);text(g,'COMPASS',24,50,44,BLUE,{w:800});for(let i=0;i<3;i++){g.fillStyle='#2b4654';g.fillRect(24,96+i*46,W-48,26);g.fillStyle=GREEN;g.fillRect(24,96+i*46,(W-48)*(.2+i*.14),26)}},{glow:.5});laptop(t.at(-.75,1.485,-.35,[0,.15,0]),'fwrSmallLap',f,.95,.56);
   const c=s.part('fwrChest',-.05,.1,-1.35),CR=['gloss',{color:'#b3282a'}];c.box(CR,1.35,1.35,.9,0,.95,0,{r:.04});for(let i=0;i<5;i++){const y=1.47-i*.245;c.box(CR,1.24,.21,.03,0,y,.455,{r:.012});c.box('chrome',1.1,.03,.05,0,y+.07,.485,{r:.012})}c.box(['rubber',{color:'#23282c'}],1.3,.03,.86,0,1.635,0,{r:.01});for(const x of [-.52,.52])for(const z of [-.32,.32]){c.cyl('rubber',.13,.08,x,.13,z,{axis:'x',seg:22,bevel:.02});c.box('steel',.12,.14,.12,x,.24,z,{r:.02})}c.tube('chrome',[V(.68,1.2,-.28),V(.8,1.2,-.28),V(.8,1.2,.28),V(.68,1.2,.28)],.025,{bend:.06,seg:10});
   const m=s.part('fwrMat',3.35,.1,.75);m.cyl(['cloth',{color:'#d8752a'}],.85,.02,0,.012,0,{seg:56,bevel:.004});m.print(Rig.print(300,300,(g,W)=>{g.clearRect(0,0,W,W);g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.arc(150,150,126,0,7);g.stroke();text(g,'H',150,158,160,'#fff',{a:'center',w:800})},{transparent:true}),1.45,1.45,0,.025,0,[-PI/2,0,0]);
   const w=(x,y,z)=>V(x+.2,TOP+.04+y,z);H.calSpots={fwrTable:w(-1.65,1.62,-.95),fwrChest:w(-.05,1.8,-1.3),fwrMat:w(3.35,.15,.75)}}

  { // the same small drone stands in the yard, on the range and over the pad
   const d=part('fwrMini');d.group.userData.keep=true;d.group.scale.setScalar(.2);H.mini=d.group;H.M=model(d,'fwrS');const w=d.part('fwrStrap');w.group.userData.keep=true;H.strap=w.group;for(const z of [-.62,.62]){w.box(['cloth',{color:'#e0702a'}],3.7,.05,.3,0,.27,z,{r:.02});for(const x of [-1,1])w.box(['cloth',{color:'#e0702a'}],.05,.28,.3,x*1.84,.13,z,{r:.02})}}

  { // the radio and three receivers
   const s=st('bindSet',.5,0,0),r=s.at(-.1,1.42,-1.75,[-.3,0,0]);r.group.scale.setScalar(.72);H.R2=handset(r,{p:'fwrB'});const sd=s.at(-.1,0,-2.0);sd.box(DARK,1.6,.08,1,0,.04,0,{r:.03});sd.box(DARK,.5,1.0,.1,0,.5,-.1,{r:.03,rot:[-.3,0,0]});
   H.led={};[['fwrRxA',-2.15,'A','3.5.4','US'],['fwrRxB',.35,'B','4.0.0','US'],['fwrRxC',2.85,'C','4.1.0','EU']].forEach(([n,x,l,v,c])=>{const p=s.part(n,x,.0,1.05);p.box(['foam',{color:'#4b565e'}],1.9,.12,1.1,0,.06,-.45,{r:.03});p.box(['plastic',{color:'#1b2a6b',rough:.35,coat:[.5,.2]}],1.25,.07,.75,-.1,.16,-.45,{r:.02});p.box(['foil',{color:'#cfd5d9',grain:[8,.03,.08,.04]}],.62,.1,.55,-.22,.24,-.45,{r:.02});p.box(['plastic',{color:'#0f1215'}],.26,.07,.26,.3,.225,-.36,{r:.01});for(const z of [-.7,-.55,-.4,-.25])p.cyl(GOLD,.045,.02,-.66,.2,z,{seg:16,bevel:.004});p.cyl(GOLD,.06,.05,.42,.22,-.7,{seg:18,bevel:.01});p.wire(INS('black'),[V(.42,.25,-.7),V(.7,.3,-.8),V(.95,.24,-1.0),V(.95,.2,-1.3)],.026,{seg:8});p.cyl(['plastic',{color:'#15181b'}],.045,1.1,.95,.2,-1.32,{axis:'x',seg:14,bevel:.01});
    p.box(['plastic',{color:'#0f1215'}],.12,.05,.12,.43,.21,-.13,{r:.01});const e=p.at(.43,.26,-.13);e.group.userData.keep=true;e.ball(['plastic',{color:'#4dd5ff',glow:2.2}],.075,0,0,0,{seg:18});const gl=e.at();gl.ring(['plastic',{color:'#4dd5ff',glow:1.4,clear:.55}],.15,.014,0,0,0,{seg:40,thin:8});H.led[l]=e.group;
    p.box(['paper',{color:CARD}],1.9,.025,1.15,0,.02,.72,{r:.01});p.print(Rig.print(760,460,(g,W,h)=>{page(g,W,h);text(g,l,36,86,110,'#1c4f8f',{w:800});text(g,'RECEIVER',W-36,80,60,'#3d4a54',{a:'right',w:800});g.fillStyle='#cfcab9';g.fillRect(30,160,W-60,4);text(g,'Version',36,240,62,'#3d4a54');text(g,v,W-36,240,100,INK,{a:'right',w:800});text(g,'Region',36,370,62,'#3d4a54');text(g,c,W-36,370,100,INK,{a:'right',w:800})}),1.86,1.12,0,.034,.72,[-PI/2,0,0])})}

  { // the radio, close, with a tablet beside it
   const s=st('radioSet',0,0,0),r=s.at(-1.15,2.02,-.1,[-.16,.12,0]);H.R=handset(r);const sd=s.at(-1.1,0,-.5,[0,.12,0]);sd.box(DARK,2,.08,1.5,0,.04,0,{r:.03});sd.box(DARK,.6,1.6,.1,0,.8,-.15,{r:.03,rot:[-.16,0,0]});
   const f=live(1100,860,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,q.t||'GROUND STATION',40,62,56,BLUE,{w:800});
     if(q.slots!==undefined){const X=u=>60+(u-1000)/1000*(W-120),F=FACTS.slots,c=F.map((v,i)=>i?(v+F[i-1])/2:1000).concat(2000),v=q.slots;for(let i=0;i<6;i++){const on=v>=c[i]&&v<c[i+1];g.fillStyle=on?'#2f6f8c':i%2?'#142c39':'#1b3746';g.fillRect(X(c[i]),130,X(c[i+1])-X(c[i])-4,300);const m=X(F[i]);text(g,String(i+1),(X(c[i])+X(c[i+1]))/2,190,80,on?'#fff':'#9fb6c2',{a:'center',w:800});g.fillStyle='#9fb6c2';g.fillRect(m-2,240,4,120);text(g,String(F[i]),m,396,42,'#cfe0e6',{a:'center',w:800})}
       g.fillStyle='#ffd35c';g.fillRect(X(v)-5,120,10,330);g.beginPath();g.moveTo(X(v),450);g.lineTo(X(v)-30,500);g.lineTo(X(v)+30,500);g.closePath();g.fill();text(g,'Switch sends '+v.toFixed(0),60,580,66,'#ffd35c',{w:800});[['1',MODES[0]],['3',MODES[2]],['6',MODES[5]]].forEach(([n,m],i)=>text(g,n+' '+m,[40,470,820][i],730,48,v>=c[+n-1]&&v<c[+n]?'#fff':'#9fb6c2',{w:800}))}
     else if(q.bars){q.bars.forEach((v,i)=>{const y=180+i*110;text(g,['ROLL','PITCH','THROTTLE','YAW'][i],40,y,48,'#cfe0e6',{w:800});g.strokeStyle='#5d7684';g.lineWidth=4;g.strokeRect(360,y-34,W-400,68);if(v!==null){g.fillStyle=q.cold?'#cfa64b':GREEN;g.fillRect(364,y-30,(W-408)*v,60)}});text(g,q.say||'',40,660,64,q.c||'#fff',{w:800});text(g,q.say2||'',40,760,54,'#cfe0e6',{w:700})}
     else{(q.l||[]).forEach(([x,c],i)=>text(g,x,40,210+i*(q.gap||130),q.px||92,c||'#fff',{w:800}))}},{glow:.6});H.tab=v=>f.set(v||{});const t=tablet(s.at(3.55,0,-.35,[0,-.26,0]),'fwrTablet',f,3.7,2.95);t.group.userData.keep=true;H.tablet=t.group;
   // four channel tiles, on the same kind of tablet
   const u=s.at(3.55,0,-.35,[0,-.26,0]);u.group.userData.keep=true;H.tiles=u.group;u.box('plastic',4.0,3.5,.1,0,1.98,0,{r:.045});u.box(DARK,.7,.05,1,0,.03,-.12,{r:.02});u.box(DARK,.12,.7,.08,0,.38,-.25,{r:.03,rot:[-.35,0,0]});H.tile={};
   [['fwrCh1',-.98,2.83,'CH 1','ROLL',1,1],['fwrCh2',.98,2.83,'CH 2','PITCH',0,2],['fwrCh3',-.98,1.14,'CH 3','THROTTLE',0,2],['fwrCh4',.98,1.14,'CH 4','YAW',1,1]].forEach(([n,x,y,a,l,p,q])=>{const e=u.part(n,x,y,.07);e.group.userData.keep=true;e.box(['plastic',{color:'#1b3a4a',rough:.5}],1.86,1.6,.05,0,0,0,{r:.03});const z=live(560,480,(g,W,h,o)=>{page(g,W,h,'#1b3a4a');const d=o.q??q;text(g,a,24,48,54,BLUE,{w:800});text(g,l,W-24,48,54,'#fff',{a:'right',w:800});g.fillStyle='#0f2531';g.fillRect(24,96,W/2-36,360);g.fillRect(W/2+12,96,W/2-36,360);text(g,'STICK',W/4+6,140,46,'#cfe0e6',{a:'center',w:800});text(g,'BAR',W*.75-6,140,46,'#cfe0e6',{a:'center',w:800});arrow(g,W/4+6,310,96,p,'#ffd35c');arrow(g,W*.75-6,310,96,d,'#6fdcff')},{glow:.55});e.print(z.m,1.82,1.56,0,0,.0265);H.tile[n]=z});
   // the tag that says ARM
   const g=s.part('fwrTag');g.group.userData.keep=true;H.tag=g.group;g.box(['plastic',{color:'#d8322a',rough:.4}],1.0,.46,.05,0,0,0,{r:.06});g.print(Rig.print(400,184,(c,W,h)=>{page(c,W,h,'#d8322a');text(c,'ARM',W/2,h/2+6,130,'#fff',{a:'center',w:800})}),.86,.38,0,0,.027);
   s.group.updateMatrixWorld(true);const at=n=>{const v=V();H.R[n].getWorldPosition(v);return v};H.swAt=n=>{H.group.updateMatrixWorld(true);return at(n).add(V(0,.42,.35))}}

  { // the reserve in the pack
   const s=st('batterySet',.3,0,0),f=live(1300,820,(g,W,h,q)=>{const left=q.left??FACTS.pack,line=q.line??0,X=v=>50+(W-100)*v/FACTS.pack;page(g,W,h,NIGHT);text(g,'BATTERY  5,000 mAh',44,66,58,BLUE,{w:800});g.fillStyle='#16303e';g.fillRect(50,150,W-100,250);g.fillStyle=left<=line?'#ff8a70':GREEN;g.fillRect(50,150,X(left)-50,250);for(let i=0;i<=5;i++){g.fillStyle='#cfe0e6';g.fillRect(X(i*1000)-2,400,4,22);text(g,String(i*1000),clamp(X(i*1000),60,W-70),458,44,'#cfe0e6',{a:'center',w:700})}g.fillStyle='#ffd35c';g.fillRect(X(line)-6,120,12,310);text(g,'Turn back at '+Rig.num(line)+' mAh',50,570,70,'#ffd35c',{w:800});text(g,q.say||'',50,700,80,q.c||'#fff',{w:800});text(g,'Designed by J. A. Orcutt',W-40,h-30,28,'#7d929d',{a:'right'})},{glow:.6});H.gauge=v=>f.set(v);tablet(s.at(2.35,0,-.9,[0,-.14,0]),'fwrGauge',f,5.0,3.25);
   const p=s.part('fwrPack',2.3,.42,1.75,[0,PI/2+.08,0]);pack(p,3.2,1.0,.76);for(const [dx,c] of [[.16,'red'],[-.16,'black']])p.wire(INS(c),[V(dx,.05,1.58),V(dx,.05,1.85),V(dx+.3,-.2,2.1),V(dx+.55,-.3,1.95)],.07,{seg:12});p.box(['plastic',{color:'#e6b521'}],.36,.3,.36,.62,-.26,1.78,{r:.05});
   const m=s.part('fwrPad',-1.95,0,.2);m.cyl(['cloth',{color:'#d8752a'}],.95,.03,0,.02,0,{seg:56,bevel:.006});m.print(Rig.print(300,300,(g,W)=>{g.clearRect(0,0,W,W);g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.arc(150,150,126,0,7);g.stroke();text(g,'H',150,158,160,'#fff',{a:'center',w:800})},{transparent:true}),1.6,1.6,0,.038,0,[-PI/2,0,0])}

  { // the range test: 1 unit is 15 feet
   const s=st('rangeSet',.2,0,0),b=s.part('fwrField');b.box(['cloth',{color:'#4f6b3a'}],11.4,.1,4.6,.2,.05,0,{r:.02});for(const [x,z,q] of [[-3.8,-1.9,1.3],[-1.2,-2.0,1.5],[1.8,-1.95,1.2],[4.9,-1.9,1.6]])tree(b,x,.1,z,q);
   const t=s.part('fwrTape',0,.1,1.15);t.box(['plastic',{color:'#f0c93a',rough:.5}],8,.012,.14,.4,.01,0,{r:.003});for(let i=0;i<=12;i++)t.box(['plastic',{color:INK}],.025,.014,i%3?.08:.14,-3.6+i*8/12,.012,0,{r:.002});for(let i=0;i<=4;i++)t.print(Rig.print(240,110,(g,W,h)=>{page(g,W,h);text(g,i*30+' ft',W/2,h/2+4,78,INK,{a:'center',w:800})}),.78,.36,-3.6+i*2,.02,.42,[-PI/2,0,0]);
   const p=person(s,'fwrPilot',0,.1,.35,{size:1.35,turn:-PI/2+.5});p.group.userData.keep=true;H.pilot=p.group;
   const f=live(640,300,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,'LOW POWER TEST',30,48,46,BLUE,{w:800});const n=q.n??5;for(let i=0;i<5;i++){g.fillStyle=i<n?GREEN:'#2b4654';g.fillRect(30+i*48,250-(i+1)*30,38,(i+1)*30)}text(g,q.say||'',W-24,200,62,'#fff',{a:'right',w:800})},{glow:.55}),c=s.part('fwrSignal',0,2.35,-.2);c.group.userData.keep=true;H.sig=c.group;c.box('plastic',1.9,.92,.05,0,0,0,{r:.04});c.print(f.m,1.8,.844,0,0,.027);c.cyl('steel',.03,2.0,0,-1.42,-.02,{seg:14,bevel:.005});c.cyl(DARK,.3,.04,0,-2.23,-.02,{seg:32});
   /** The pilot walks away: ft from the drone. */
   H.walk=ft=>{H.feet=ft;const x=-3.6+ft/15;H.pilot.position.x=x;H.sig.position.x=clamp(x,-2.9,4.2);f.set({n:ft<=30?5:ft<=60?4:3,say:Math.round(ft/3)+' paces'});shade()}}

  { // the setup record
   const s=st('logSet',.75,0,.05),b=s.part('fwrForm',0,.05,0);b.box(['wood',{axis:'z'}],6.3,.09,5.1,0,-.02,0,{r:.05});b.box('paper',5.9,.02,4.75,0,.035,.08,{r:.01});b.box('steel',1.3,.12,.26,0,.1,-2.4,{r:.04});b.print(Rig.print(1500,1200,(g,W,h)=>{page(g,W,h);text(g,'SETUP RECORD',50,80,80,INK,{w:800});text(g,'X500 trainer, Dec 29, 2026',W-50,84,46,'#3d4a54',{a:'right',w:700});titleBlock(g,W-40,h-30,W-80,150,{title:'DRONE SETUP',no:'H5-131'})}),5.84,4.67,0,.047,.08,[-PI/2,0,0]);
   H.row={};[['fwrRow1','BOARD','FC-1, serial 0042'],['fwrRow2','FIRMWARE','Copter, the newest'],['fwrRow3','RADIO LINK','Radio 4.1.0, receiver 4.0.0'],['fwrRow4','RADIO OFF','After 1 s: return. Tested, props off'],['fwrRow5','LOW BATTERY','At 1,000 mAh: return'],['fwrRow6','RANGE TEST','30 paces, full control']].forEach(([n,a,t],i)=>{const p=s.part(n,0,.115,-1.42+i*.53);p.group.userData.keep=true;p.box(['paper',{color:'#fbf9f0'}],5.6,.03,.49,0,0,0,{r:.01});const q=live(1500,130,(g,W,h,v)=>{page(g,W,h,v.c||'#fbf9f0');text(g,a,26,h/2+4,56,'#1c4f8f',{w:800});text(g,v.t||t,520,h/2+4,60,INK,{w:700})});p.print(q.m,5.56,.47,0,.0165,0,[-PI/2,0,0]);H.row[n]=q})}
 },{scale:1});
 H.group=out;H.attach=rig=>{for(const o of [H.mini,H.tag])rig.world.attach(o)};
 const ground=TOP+.04;
 /** Where the small drone stands: x, y, z over the bench top. */
 H.stand=(x,y,z)=>{H.mini.position.set(x,ground+y,z);shade()};
 const SCREEN={rows:[['Motor order','quad X'],['Compass turned','90°',AMBER],['Low battery','1,000 mAh'],['Radio lost','Return'],['Mode switch','channel 6'],['Steady gain','0.118',AMBER],['Fast gain','0.0042',AMBER]]};H.SCREEN=SCREEN;
 /** Put every station and every loose thing back to a known state, then show one. */
 H.scene=(name,o={})=>{S.only(name);const D=H.D,M=H.M;H.propsTo(o.ready?1:0);H.battTo(o.ready?1:0);H.usb.visible=!o.ready;H.usbIn.visible=!!o.ready;D.arrows();H.lap(o.lap);
  H.big(o.big||SCREEN);H.btns.visible=!!o.buttons;H.files.visible=!!o.files;H.board.visible=!!o.files||!!o.board;H.card.visible=false;H.card.position.set(3.9,1.3,2.2);
  const mini=['yard','range','battery'].includes(name)||!!o.strap;H.strap.visible=!!o.strap;H.mini.visible=mini;H.mini.scale.setScalar(name==='battery'?.28:o.strap?.36:.2);H.mini.rotation.set(0,0,0);M.arrows();M.props(name==='battery');if(o.strap)H.stand(1.35,.01,1.75);if(name==='yard')H.stand(1.1,.12,1.75);if(name==='range')H.stand(-3.4,.12,.2);if(name==='battery')H.stand(-2.6,2.75,-1.9);
  H.R2.home();H.R2.face({t:'RADIO LINK',l:['Version 4.1.0','Region US'],px:76});for(const l in H.led)H.led[l].visible=false;
  H.R.home();H.tiles.visible=!!o.tiles;H.tablet.visible=name==='radio'&&!o.tiles;H.tab(o.tab);for(const n in H.tile)H.tile[n].set({});H.tag.visible=!!o.tag;H.tag.position.set(1.15,TOP+1.0,2.0);H.tag.rotation.set(-.2,0,0);
  if(o.radio)o.radio(H.R);H.gauge({left:5000,line:o.line??0});H.reserve=o.line??0;H.pulse=o.pulse??1000;H.walk(o.walk??3);for(const n in H.row)H.row[n].set({});shade();return H};
 return H};

const P=Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 fwrProps:['Propellers','Four plastic blades. They cut.'],fwrBatt:['Battery','A four cell lithium polymer pack. It feeds the motors.'],fwrUsb:['USB cable','It joins the flight controller to the computer.'],fwrLaptop:['Laptop','It runs the ground station, the program that sets up the drone.'],fwrTray:['Prop tray','The props stay here until the bench work is done.'],fwrSlab:['Concrete slab','The battery rests on a thing that cannot burn.'],
 fwrBig:['Laptop','It runs the ground station.'],fwrLoad:['Load from file','It reads old settings from a file.'],fwrSave:['Save to file','It makes a copy of every setting.'],fwrWrite:['Write','It sends the settings on the screen to the drone.'],fwrReset:['Reset to default','It puts every setting back to the way it came.'],
 fwrFile1:['FC-1, plane, stable','For an aircraft with wings.'],fwrFile2:['FC-1 Mini, copter, stable','For another board.'],fwrFile3:['FC-1, copter, stable','A tested release.'],fwrFile4:['FC-1, copter, beta','Still being tested.'],fwrBoard:['Flight controller','Its label says which board it is.'],fwrFileCard:['Saved file','A copy of every setting, with a date.'],
 fwrGround:['Yard','Half concrete, half grass.'],fwrTable:['Steel table','A laptop stands on it.'],fwrSmallLap:['Laptop','It shows how the calibration goes.'],fwrChest:['Tool cabinet','Sheet steel, full of steel tools.'],fwrMat:['Mat on the grass','No metal near it, open sky above.'],fwrStrap:['Straps','They hold the drone to the bench.'],fwrMini:['Drone','Props off.'],
 fwrRxA:['Receiver A','Version 3.5.4, region US.'],fwrRxB:['Receiver B','Version 4.0.0, region US.'],fwrRxC:['Receiver C','Version 4.1.0, region EU.'],
 fwrRadio:['Transmitter','The pilot’s radio.'],fwrStickL:['Left stick','Throttle and yaw.'],fwrStickR:['Right stick','Pitch and roll.'],fwrOff:['Power button','It switches the transmitter on and off.'],fwrSw2:['Two-place switch','Up or down. It stays where you put it.'],fwrSw3:['Three-place switch','It picks the flight mode.'],fwrSwM:['Spring switch','It jumps back when you let go.'],fwrKnob:['Knob','It turns smoothly.'],fwrTablet:['Ground station','A tablet that shows what the drone hears.'],fwrTag:['ARM tag','It marks the switch that arms the motors.'],
 fwrCh1:['Channel 1, roll','Stick right, bar right.'],fwrCh2:['Channel 2, pitch','Stick up, bar down.'],fwrCh3:['Channel 3, throttle','Stick up, bar down.'],fwrCh4:['Channel 4, yaw','Stick right, bar right.'],
 fwrGauge:['Battery screen','What is left, and where the drone turns back.'],fwrPack:['Battery','5,000 mAh when it is full.'],fwrPad:['Landing pad','Home.'],
 fwrField:['Field','Open grass.'],fwrTape:['Tape measure','Marked every 10 feet.'],fwrPilot:['Pilot','They walk away with the transmitter.'],fwrSignal:['Signal','How well the drone hears the radio.'],
 fwrForm:['Setup record','One page for one drone.'],fwrRow1:['Board line','Name and serial number.'],fwrRow2:['Firmware line','What was loaded.'],fwrRow3:['Radio link line','Both version numbers.'],fwrRow4:['Radio off line','What was set and proved.'],fwrRow5:['Low battery line','The level and the action.'],fwrRow6:['Range test line','The distance and the result.'],
 fwrFrame:['Frame','Two carbon plates and four arms.'],fwrLegs:['Landing gear','It keeps the props off the ground.'],fwrFc:['Flight controller','The computer that flies the drone.'],fwrGps:['GPS mast','GPS and compass.'],fwrRx:['Receiver','It hears the pilot’s radio.'],fwrPower:['Power module','It feeds the flight controller.']});
for(const n of ['StickL','StickR','Off','Sw2','Sw3','SwM','Knob','Radio'])P['fwrB'+n]=P['fwr'+n];
for(let i=1;i<5;i++){P['fwrEsc'+i]=['Speed controller '+i,'It drives motor '+i+'.'];P['fwrM'+i]=['Motor '+i,['Front right.','Rear left.','Front left.','Rear right.'][i-1]];P['fwrProp'+i]=['Propeller '+i,'On motor '+i+'.']}
for(const n of ['Frame','Legs','Fc','Gps','Rx','Batt','Power',...[1,2,3,4].flatMap(i=>['Esc'+i,'M'+i,'Prop'+i])])P['fwrS'+n]=P['fwr'+n];
})();
