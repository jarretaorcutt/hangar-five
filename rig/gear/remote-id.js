/* Remote ID: the add-on broadcast module and everything around it for the lesson "Install and prove Remote ID".
   Rig.Gear['remote-id']() gives back {group, scene(name,how)} and the moving pieces. The quadcopter comes from rig/gear/drone-build.js (Rig.Drone), the camera drone, the people and the house from rig/gear/fieldkit.js, so load those files first.
   Stations: who (three drones on scales), pair (a factory drone and a kit drone), doc (the list and the module), drone (the quadcopter), wave (the antenna and its pattern), power (three supplies), cards (two orders), reg (the registration form), shed (a steel shed and open grass), sight (a house in the way), fria (a field with a boundary), list (the checklist).
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,GOLD,TIN,INS,smooth,text,live,bench,stations,titleBlock}=Rig.Kit;
/** tilt: how far the maker lets the antenna lean, in degrees. sight: where the house hides the drone, in feet. That distance belongs to this training field. volts: what the module takes. */
const FACTS={tilt:15,sight:324,volts:[4.75,15]};Rig.RemoteId={FACTS};
const shade=()=>Rig.current?.rig.shade(),CARD='#f4f1e6',INK='#16212b',NIGHT='#0e1b24',BLUE='#8fd6ea',GREEN='#8df0b4',AMBER='#ffcf6a',RED='#ff9a86',FLAT=[-PI/2,0,0];

G['remote-id']=()=>{
 const {model,pack,tablet,CARBON,DARK,ALU,NYLON}=Rig.Drone,{drone,person,house,tree,air}=Rig.Field,S={},H={S},Y=2.0;
 const page=(g,w,h,c=CARD)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
 /** A stiff paper sign that leans back. */
 const sign=(p,W,h,px,draw,x=0,y=0,z=0,lean=-.35)=>{const q=p.at(x,y,z,[lean,0,0]);q.box('paper',W,h,.035,0,h/2,0,{r:.012});q.print(Rig.print(px,Math.round(px*h/W),draw),W-.05,h-.05,0,h/2,.0185);return q};
 /** The module, about 1.5 long before scaling: a small board with a GPS patch, a radio chip, a status light, a plug and an antenna that stands up. Gives back what moves. */
 const mod=(k,p,name,o={})=>{const M={},b=p;
  b.box(['plastic',{color:'#14532f',rough:.4,coat:[.5,.2]}],1.5,.08,1.2,0,.12,0,{r:.03});b.box(['foam',{color:'#33393f'}],1.36,.08,1.06,0,.04,0,{r:.02});
  b.box(['foil',{color:'#cfd5d9',grain:[8,.03,.08,.04]}],.56,.12,.5,-.36,.2,.22,{r:.025});b.box(['enamel',{color:'#d9c39a'}],.56,.13,.56,-.36,.215,-.28,{r:.02});b.cyl('brass',.03,.03,-.34,.285,-.26,{seg:14});b.box(['plastic',{color:'#101417'}],.24,.07,.24,.12,.19,.22,{r:.01});for(const x of [.02,.12,.22])b.box(TIN,.05,.04,.08,x,.18,-.05,{r:.006});
  b.box(['plastic',{color:'#ece8da'}],.3,.18,.2,.52,.22,.44,{r:.02});b.box(['plastic',{color:'#0c0f12'}],.22,.1,.03,.52,.225,.545,{r:.006});
  b.box(['plastic',{color:'#0f1417'}],.1,.05,.1,.12,.185,-.42,{r:.01});const L=b.at(.12,.24,-.42);L.group.userData.keep=true;L.ball(['plastic',{color:'#52ff8e',glow:2.4}],.085,0,0,0,{seg:18});L.ring(['plastic',{color:'#52ff8e',glow:1.4,clear:.5}],.17,.016,0,0,0,{seg:36,thin:8});M.led=L.group;
  b.cyl(GOLD,.07,.08,.55,.2,-.42,{seg:20,bevel:.01});const A=o.ant?k.part(o.ant,...o.at,o.rot):b.at();A.group.userData.keep=true;if(o.ant)A.group.scale.setScalar(o.s||1);const a=A.at(.55,.24,-.42);a.group.userData.keep=true;a.cyl(DARK,.075,.14,0,.07,0,{seg:20,bevel:.02});a.cyl(['rubber',{color:'#16191c'}],.03,.62,0,.42,0,{seg:14});a.cyl(['plastic',{color:'#16191c',rough:.45}],.075,.9,0,1.15,0,{seg:22,bevel:.035});M.ant=a.group;M.tilt=d=>{M.ant.rotation.z=-d*PI/180;shade()};
  b.print(Rig.print(300,150,(g,w,h)=>{page(g,w,h);text(g,'S/N',14,42,40,'#3d4a54',{w:800});text(g,'H5TR40417',w/2,104,52,INK,{a:'center',w:800})}),.52,.26,-.36,.2615,.22,FLAT);
  return M};
 /** The plug of the module with its two wires, the metal side toward -z. */
 const plug=p=>{p.box(['plastic',{color:'#ece8da'}],.28,.15,.24,0,0,0,{r:.02});p.wire(INS('red'),[V(.06,.02,.1),V(.07,.03,.3),V(.12,.05,.55)],.035,{seg:8});p.wire(INS('black'),[V(-.06,.02,.1),V(-.06,.03,.3),V(-.02,.05,.55)],.035,{seg:8})};

 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // who has to: three drones on kitchen scales
   const s=st('whoSet',.75,0,-.1);[['ridWho1',-2.75,.74,'0.50','FOR FUN','not registered','#4a5f6d'],['ridWho2',0,.74,'0.50','FOR PAY','roof photos','#4a5f6d'],['ridWho3',2.75,1.15,'2.00','FOR FUN','weekends','#6d4a3a']].forEach(([n,x,z,w,a,b,c])=>{const p=s.part(n,x,0,-.4);p.box(['foam',{color:'#4b565e'}],2.1,.7,1.8,0,.35,0,{r:.04});p.box('stainless',2.0,.06,1.7,0,1.12,0,{r:.03});p.box(['plastic',{color:'#e9ebe8',rough:.45}],2.0,.36,1.7,0,.89,0,{r:.08});p.box(['plastic',{color:'#0c1318'}],1.2,.32,.03,0,.89,.85,{r:.02});p.print(Rig.print(400,100,(g,W,h)=>{page(g,W,h,'#0c1c16');text(g,w+' lb',W/2,h/2+4,88,GREEN,{a:'center',w:800})}),1.14,.285,0,.89,.867);
    const d=drone(p,'',z*2,{color:c});d.group.position.set(0,1.15+.15*z*2,0);sign(p,1.9,.8,760,(g,W,h)=>{page(g,W,h);text(g,a,W/2,90,112,INK,{a:'center',w:800});text(g,b,W/2,205,66,'#3d4a54',{a:'center',w:700});text(g,'Designed by J. A. Orcutt',W/2,h-34,28,'#8b949a',{a:'center'})},0,.02,1.55)})}

  { // built in, or not
   const s=st('pairSet',.6,0,0),a=s.part('ridFactory',-1.95,0,-.5),d=drone(a,'',2.7,{color:'#59646c'});d.group.position.y=1.0;a.box(['foam',{color:'#4b565e'}],2.0,.58,1.6,0,.29,0,{r:.04});sign(a,2.5,1.15,1000,(g,W,h)=>{page(g,W,h);text(g,'LABEL ON THIS DRONE',40,70,46,'#3d4a54',{w:800});text(g,'Standard Remote ID',W/2,200,80,'#1c6b3a',{a:'center',w:800});text(g,'Meets 14 CFR Part 89',W/2,320,68,INK,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',W/2,h-34,30,'#8b949a',{a:'center'})},0,.02,1.9);
   const b=s.part('ridKit',1.95,0,-.5),q=b.at();q.group.scale.setScalar(.62);H.K=model(q,'ridK');sign(b,2.5,1.15,1000,(g,W,h)=>{page(g,W,h);text(g,'LABEL ON THIS DRONE',40,70,46,'#3d4a54',{w:800});text(g,'Built from a kit',W/2,200,96,'#1c4f8f',{a:'center',w:800});text(g,'Registration number only',W/2,320,62,INK,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',W/2,h-34,30,'#8b949a',{a:'center'})},0,.02,2.1);
   const m=s.part('ridNew',1.95,2.2,-.5);m.group.userData.keep=true;H.newMod=m.group;m.group.scale.setScalar(.42);H.mNew=mod(s,m,'ridNew')}

  { // the list of accepted declarations, and the module
   const s=st('docSet',.35,0,0),f=live(1500,900,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,'DECLARATIONS OF COMPLIANCE',44,60,58,'#fff',{w:800});text(g,'MODEL',60,150,42,BLUE,{w:800});text(g,'SERIAL NUMBERS',520,150,42,BLUE,{w:800});text(g,'STATUS',W-60,150,42,BLUE,{a:'right',w:800});text(g,'Training list. Designed by J. A. Orcutt',W-44,h-34,32,'#7d929d',{a:'right'})},{glow:.6});f.set({});tablet(s.at(.95,0,-1.4),'ridScreen',f,6.7,4.0);
   const w=s.at(.95,0,-1.4);[['ridDoc1','BM-1','40001 to 40300'],['ridDoc2','BM-2','40001 to 40900'],['ridDoc3','BM-1','40301 to 40600'],['ridDoc4','BM-1','40601 to 40900']].forEach(([n,a,b],i)=>{const p=w.part(n,0,3.05-i*.68,.09);p.box(['plastic',{color:'#1d3a4a',rough:.5}],6.3,.6,.05,0,0,0,{r:.02});p.print(Rig.print(1500,136,(g,W,h)=>{page(g,W,h,'#1d3a4a');text(g,a,40,h/2+4,84,'#fff',{w:800});text(g,b,440,h/2+4,70,'#ffd35c',{w:800});text(g,'accepted',W-40,h/2+4,54,GREEN,{a:'right',w:800})}),6.27,.57,0,0,.0265)});
   const m=s.part('ridBig',2.9,.06,1.95,[.42,-.2,0]);m.group.scale.setScalar(1.05);H.mBig=mod(s,m,'ridBig');const c=s.part('ridLabel',.35,.02,2.05);c.box(['foam',{color:'#4b565e'}],2.7,.06,1.3,0,.0,0,{r:.03});sign(c,2.6,1.15,1000,(g,W,h)=>{page(g,W,h);text(g,'LABEL ON THE MODULE',36,64,46,'#3d4a54',{w:800});text(g,'Model',36,190,60,'#3d4a54');text(g,'BM-1',W-36,190,110,INK,{a:'right',w:800});text(g,'Serial',36,330,60,'#3d4a54');text(g,'40417',W-36,330,130,'#1c4f8f',{a:'right',w:800})},0,.03,.2,-.6)}

  { // the quadcopter, props in the tray
   const s=st('droneSet',.9,0,0),c=s.at();c.group.userData.keep=true;H.craft=c.group;H.D=model(c,'rid');
   const f=live(1000,620,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,q.t||'PHONE APP',44,70,58,BLUE,{w:800});(q.l||[]).forEach(([x,cc],i)=>text(g,x,44,200+i*110,76,cc||'#fff',{w:800}))},{glow:.6});H.app=v=>f.set(v||{});const t=tablet(s.at(2.85,2.0,-2.0,[0,-.25,0]),'ridApp',f,2.8,1.75);H.appBox=t.group;t.box(['powder',{color:'#20262b'}],.9,2.0,.6,0,-1.0,0,{r:.03});t.group.userData.keep=true}
  { const m=part('ridMod');m.group.userData.keep=true;m.group.scale.setScalar(.33);H.mod=m.group;H.m=mod(k,m,'ridMod');
   // for the fault: its plug, either in or hanging
   const p=part('ridPlug');p.group.userData.keep=true;p.group.scale.setScalar(.5);H.plug=p.group;plug(p);p.wire(INS('red'),[V(.12,.05,.55),V(.1,.0,.8),V(-.15,-.1,1.0)],.035,{seg:8});p.wire(INS('black'),[V(-.02,.05,.55),V(-.02,.0,.8),V(-.27,-.1,1.0)],.035,{seg:8})}

  { // the antenna and the shape of its signal
   const s=st('waveSet',1.0,0,0),p=s.part('ridPlate');p.plate(CARBON,[[-1.9,-1.3,.2],[1.9,-1.3,.2],[1.9,1.3,.2],[-1.9,1.3,.2]],.07,0,.1,0,{rot:FLAT,bevel:.012});for(const x of [-1.6,1.6])for(const z of [-1,1]){p.cyl(ALU,.12,.1,x,.05,z,{seg:24,bevel:.015});p.cyl('steel',.1,.07,x,.2,z,{seg:6,bevel:.015})}
   const m=s.part('ridWave',-.55,.16,.42);H.mWave=mod(s,m,'ridWave',{ant:'ridAnt',at:[-.55,.16,.42]});
   const w=s.at(0,.4,0);w.group.userData.keep=true;H.wave=w.group;w.group.scale.set(1,.55,1);const g=new T.TorusGeometry(1.25,1.12,28,72);g.rotateX(PI/2);const wm=new T.MeshBasicMaterial({color:'#56c8f0',transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false});wm.onBeforeCompile=q=>{q.vertexShader='varying float vHigh;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvHigh=(modelMatrix*vec4(transformed,1.)).y;');q.fragmentShader='varying float vHigh;\n'+q.fragmentShader.replace('void main() {','void main() {\nif(vHigh<'+(TOP+.05).toFixed(3)+')discard;')};const mesh=new T.Mesh(g,wm);mesh.userData.ghost=true;mesh.raycast=()=>{};w.group.add(mesh);H.waveMesh=mesh;
   for(const [n,x,l] of [['ridLeft',-3.2,'LEFT'],['ridRight',3.0,'RIGHT']]){const q=s.part(n,x,0,.6);q.group.userData.keep=true;const v=live(360,300,(g,W,h,o)=>{page(g,W,h,NIGHT);text(g,l,W/2,50,54,BLUE,{a:'center',w:800});const c=o.n??5;for(let i=0;i<5;i++){g.fillStyle=i<c?(c>3?GREEN:c>1?AMBER:RED):'#2b4654';g.fillRect(40+i*58,250-(i+1)*32,44,(i+1)*32)}},{glow:.6});tablet(q,n,v,1.25,1.05);H[n]=x=>v.set({n:x})}
   H.lean=d=>{H.tilt=d;H.mWave.tilt(d);const a=H.mWave.ant,q=a.localToWorld(V(0,1.15,0)),o=H.wave.parent.worldToLocal(q);H.wave.position.copy(o);H.wave.rotation.z=-d*PI/180;const e=Math.abs(d);H.ridLeft(e<=15?5:e<=35?4:e<=60?2:1);H.ridRight(e<=15?5:e<=35?4:e<=60?2:1);shade()}}

  { // three supplies and one plug
   const s=st('powerSet',.6,0,0),m=s.part('ridNeed',0,.95,-1.3);m.group.scale.setScalar(1.15);H.mPow=mod(s,m,'ridNeed');sign(s.part('ridNeedCard',2.35,.9,-1.6),2.3,1.1,900,(g,W,h)=>{page(g,W,h);text(g,'THIS MODULE NEEDS',W/2,90,62,'#3d4a54',{a:'center',w:800});text(g,'4.75 to 15 V',W/2,240,130,'#1c4f8f',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',W/2,h-40,30,'#8b949a',{a:'center'})});
   s.at().box(['foam',{color:'#4b565e'}],7.2,.9,1.7,.2,.45,-1.35,{r:.04});const card=(p,a,b,z)=>sign(p,1.95,.95,780,(g,W,h)=>{page(g,W,h);text(g,a,W/2,92,66,'#3d4a54',{a:'center',w:800});text(g,b,W/2,245,150,INK,{a:'center',w:800})},0,-.5,z,-.7);
   const rise=p=>{p.box(['foam',{color:'#3f4950'}],2.05,.5,1.15,0,-.25,-.02,{r:.03})},a=s.part('ridFour',-2.5,.5,.75);rise(a);pack(a.at(0,.33,-.35,[0,PI/2,0]),1.9,.7,.55);a.box(['plastic',{color:'#ece8da'}],.42,.24,.3,0,.14,.38,{r:.02});a.wire(INS('red'),[V(.08,.14,.24),V(.1,.2,.1),V(.3,.3,.02)],.04,{seg:8});card(a,'4 CELLS, FULL','16.8 V',1.45);
   const b=s.part('ridFive',0,.5,.75);rise(b);b.box(['powder',{color:'#20262b'}],1.3,.4,.95,0,.22,-.4,{r:.06});b.box(ALU,1.15,.03,.8,0,.43,-.4,{r:.01});b.print(Rig.print(420,280,(g,W,h)=>{page(g,W,h,'#262d33');text(g,'FC-1',W/2,h/2+6,150,'#fff',{a:'center',w:800})}),1.05,.7,0,.448,-.4,FLAT);b.box(['plastic',{color:'#ece8da'}],.42,.24,.3,0,.14,.2,{r:.02});card(b,'SPARE PORT','5.0 V',1.45);
   const c=s.part('ridOne',2.5,.5,.75);rise(c);pack(c.at(0,.2,-.35,[0,PI/2,0]),1.2,.55,.28,{color:'#b8452f'});c.box(['plastic',{color:'#ece8da'}],.42,.24,.3,0,.14,.38,{r:.02});c.wire(INS('red'),[V(.08,.14,.24),V(.1,.18,.12),V(.2,.2,-.02)],.04,{seg:8});card(c,'1 CELL, FULL','4.2 V',1.45);
   const t=(x,z)=>V(x+.6,TOP+.04+.65,.75+z);H.supply={ridFour:t(-2.5,.55),ridFive:t(0,.37),ridOne:t(2.5,.55)}}
  { const p=part('ridLead');p.group.userData.keep=true;p.group.scale.setScalar(1.5);H.lead=p.group;plug(p)}

  { // two sets of order cards
   const s=st('cardsSet',.75,0,.1);H.sets={};const set=(key,l,no)=>{const g=s.at();g.group.userData.keep=true;const o={group:g.group,cards:[]};H.sets[key]=o;l.forEach(([n,t,a,x,to])=>{const p=g.part(n,x,.06,0);p.group.userData.keep=true;p.box(['plastic',{color:'#e9e6da',rough:.5}],1.72,.06,2.5,0,0,0,{r:.03});p.print(Rig.print(660,960,(c,W,h)=>{page(c,W,h);c.fillStyle='#1c4f8f';c.fillRect(0,0,W,24);t.forEach((q,i)=>text(c,q,W/2,200+i*112,t.some(z=>z.length>9)?76:92,INK,{a:'center',w:800}));a.forEach((q,i)=>text(c,q,W/2,600+i*72,54,'#3d4a54',{a:'center',w:600}));text(c,'Designed by J. A. Orcutt',W/2,h-44,32,'#8b949a',{a:'center'})}),1.68,2.46,0,.032,0,FLAT);o.cards.push([p.group,x,to])})};
   set('test',[['ridT3',['BOTH','TOGETHER'],['drone, radio','and module'],-2.85,.95],['ridT1',['PROPS','OFF'],['all of them'],-.95,-2.85],['ridT4',['MOVE IT','IF THE LINK','IS WORSE'],['','and test again'],.95,2.85],['ridT2',['EACH ONE','ALONE'],['first the drone,','then the module'],2.85,-.95]]);
   set('move',[['ridV2',['NUMBER','ON DRONE B'],['in the','registration'],-2.85,-.95],['ridV4',['WAIT FOR','THE LIGHT'],['self-test'],-.95,2.85],['ridV1',['NUMBER','OFF DRONE A'],['in the','registration'],.95,-2.85],['ridV3',['MOUNT IT','ON DRONE B'],['same rules','as before'],2.85,.95]])}

  { // the registration
   const s=st('regSet',.4,0,0),f=live(1500,760,(g,W,h,q)=>{page(g,W,h,'#f3f6f8');g.fillStyle='#1c4f8f';g.fillRect(0,0,W,110);text(g,'DRONE REGISTRATION',44,60,62,'#fff',{w:800});text(g,'training form',W-44,60,44,'#cfe0ef',{a:'right',w:700});[['Drone','X500, built from a kit'],['Remote ID','Yes, broadcast module'],['Remote ID serial number',q.n||'']].forEach(([a,b],i)=>{const y=210+i*170;text(g,a,50,y,52,'#3d4a54',{w:700});g.fillStyle=i===2&&!q.n?'#fff3c9':'#ffffff';g.fillRect(690,y-58,W-740,116);g.strokeStyle='#8b9aa5';g.lineWidth=4;g.strokeRect(690,y-58,W-740,116);text(g,b,720,y+4,i===2?80:56,INK,{w:800})});text(g,'Designed by J. A. Orcutt',W-44,h-30,30,'#7d8790',{a:'right'})},{glow:.5});H.form=n=>f.set({n});tablet(s.at(.9,0,-1.5),'ridForm',f,6.2,3.14);
   [['ridNum1',-1.55,'FLIGHT CONTROLLER','Serial','0042','#eceadf'],['ridNum2',.95,'MODULE','Serial','H5TR40417','#eceadf'],['ridNum3',3.45,'MODULE','FCC ID','TRAINER-01','#eceadf']].forEach(([n,x,a,b,c])=>{const p=s.part(n,x,.0,1.5);p.box(['foam',{color:'#4b565e'}],2.25,.06,1.2,0,.03,0,{r:.03});sign(p,2.2,1.15,860,(g,W,h)=>{page(g,W,h);text(g,a,W/2,84,60,'#3d4a54',{a:'center',w:800});text(g,b,W/2,200,64,'#1c4f8f',{a:'center',w:800});text(g,c,W/2,330,c.length>6?112:140,INK,{a:'center',w:800})},0,.05,.3,-.75)})}

  { // a steel shed and open grass
   const s=st('shedSet',.3,0,0),b=s.part('ridYard');b.box(['cloth',{color:'#4f6b3a'}],10.8,.1,5.0,.3,.05,0,{r:.02});b.box(['concrete',{color:'#9aa0a2'}],4.0,.03,3.0,-2.0,.11,-.5,{r:.01});
   const h=s.part('ridShed',-2.0,.12,-.6),M=['galv',{}],P=['paint',{color:'#3f6f8f'}];for(const x of [-1.7,1.7])for(const z of [-1.1,1.1])h.box(P,.12,z<0?2.0:2.3,.12,x,z<0?1.0:1.15,z,{r:.015});h.box(P,3.5,.12,.1,0,2.0,-1.1,{r:.01});h.box(P,3.5,.12,.1,0,2.3,1.1,{r:.01});h.box(M,3.45,1.95,.03,0,1.0,-1.16,{r:.005});for(let i=0;i<24;i++)h.box(M,.05,1.9,.05,-1.65+i*.1435,1.0,-1.13,{r:.02});h.box(M,3.9,.04,2.75,0,2.24,0,{r:.01,rot:[-.135,0,0]});for(let i=0;i<27;i++)h.box(M,.05,.05,2.72,-1.85+i*.1425,2.27,0,{r:.02,rot:[-.135,0,0]});
   const p=s.part('ridPadG',2.7,.1,.3);p.cyl(['cloth',{color:'#d8752a'}],.95,.02,0,.012,0,{seg:56,bevel:.004});p.print(Rig.print(300,300,(g,W)=>{g.clearRect(0,0,W,W);g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.arc(150,150,126,0,7);g.stroke();text(g,'H',150,158,160,'#fff',{a:'center',w:800})},{transparent:true}),1.65,1.65,0,.025,0,FLAT);for(const [x,z,q] of [[1.4,-1.9,1.3],[4.9,-1.8,1.6]])tree(b,x,.1,z,q);
   const f=live(900,480,(g,W,h,q)=>{page(g,W,h,NIGHT);text(g,'MODULE LIGHT',36,66,56,BLUE,{w:800});text(g,q.a||'',36,210,110,q.c||AMBER,{w:800});text(g,q.b||'',36,350,66,'#cfe0e6',{w:700})},{glow:.6});H.light=v=>f.set(v);const t=s.part('ridStatus',.1,.1,1.95,[0,-.12,0]);t.group.userData.keep=true;tablet(t,'ridStatus',f,1.9,1.02)}

  { // the house in the way. 1 unit is 50 feet
   const s=st('sightSet',.3,0,0),b=s.part('ridLand');b.box(['cloth',{color:'#4f6b3a'}],11.2,.1,4.8,.2,.05,0,{r:.02});for(const [x,z,q] of [[3.9,-1.95,1.3],[4.9,1.4,1.1]])tree(b,x,.1,z,q);
   const h=s.part('ridHouse',1.6,.1,-.2);house(h,0,0,0,{w:1.6,d:.9,h:1.15});const p=person(s,'ridPilot',-4,.1,.9,{size:1.15,turn:PI/2+.5});H.eye=V(-4,.1+1.07,.9);
   const l=s.at();l.group.userData.keep=true;H.ray=l.group;const mat=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85});H.rayMat=mat(GREEN);const m=new T.Mesh(new T.CylinderGeometry(.018,.018,1,10),H.rayMat);m.raycast=()=>{};m.userData.ghost=true;l.group.add(m);
   const d=drone(s,'ridCam',.95);d.group.userData.keep=true;H.cam=d;
   H.go=ft=>{H.feet=ft;const x=-4+ft/50,q=V(x,1.25,-1.2),see=ft<FACTS.sight,e=q.clone();if(!see)e.copy(H.eye).lerp(q,.33);d.group.position.copy(q);m.position.copy(H.eye).lerp(e,.5);m.scale.y=H.eye.distanceTo(e);m.quaternion.setFromUnitVectors(V(0,1,0),e.clone().sub(H.eye).normalize());H.rayMat.color.set(see?GREEN:RED);shade()}}

  { // a field with a boundary
   const s=st('friaSet',.3,0,0),b=s.part('ridMap');b.box(['cloth',{color:'#55703f'}],11.2,.1,5.0,.2,.05,0,{r:.02});b.box(['rubber',{color:'#3b4146'}],1.0,.02,5.0,-1.6,.11,0,{r:.004});for(let i=0;i<6;i++)b.box(['paint',{color:'#f0c93a'}],.06,.01,.45,-1.6,.125,-2.1+i*.84,{r:.002});
   b.box(['concrete',{color:'#8b9296'}],2.5,.03,2.0,-3.6,.115,-1.1,{r:.01});for(let i=0;i<5;i++)b.box(['paint',{color:'#eef0ea'}],.05,.01,.8,-4.6+i*.5,.136,-1.6,{r:.002});for(const [x,c] of [[-4.35,'#8b2f2a'],[-2.85,'#2f5d86']]){const q=b.at(x,.13,-1.6);q.box(['gloss',{color:c}],.34,.16,.72,0,.15,0,{r:.06});q.box(['gloss',{color:'#26343d'}],.29,.14,.38,0,.28,.02,{r:.06});for(const a of [-.16,.16])for(const z of [-.22,.22])q.cyl('rubber',.08,.06,a,.08,z,{axis:'x',seg:18,bevel:.015})}
   const f=s.part('ridFria',2.4,.1,0),W=5.2,D=4.0;f.box(['cloth',{color:'#6b8f4a'}],W,.02,D,0,.01,0,{r:.004});for(const z of [-D/2,D/2])f.box(['plastic',{color:'#2f8fd0',glow:.35}],W+.1,.05,.09,0,.03,z,{r:.01});for(const x of [-W/2,W/2])f.box(['plastic',{color:'#2f8fd0',glow:.35}],.09,.05,D,x,.03,0,{r:.01});for(const x of [-W/2,0,W/2])for(const z of [-D/2,D/2]){f.cyl('steel',.025,.6,x,.3,z,{seg:10});f.box(['cloth',{color:'#2f8fd0'}],.24,.15,.01,x+.13,.52,z,{r:.003})}
   sign(s.part('ridSign',2.4,.12,2.0),2.6,.66,1000,(g,W,h)=>{page(g,W,h,'#1f6fa8');text(g,'FAA-Recognized',W/2,76,76,'#fff',{a:'center',w:800});text(g,'Identification Area',W/2,170,76,'#fff',{a:'center',w:800})},0,0,.25,-.5);person(s,'ridFlyer',3.9,.12,-.9,{size:1.05,turn:-PI/2-.4,vest:'#d9c33a'});
   for(const [x,z,q] of [[-4.6,1.9,1.2],[-2.7,2.0,1.0]])tree(b,x,.1,z,q);const w=(x,z)=>V(x+.3,TOP+.2,z);H.fria={ridIn:w(1.7,-.3),ridLot:w(-3.6,-.75),ridOver:w(-3.5,1.0)}}

  { const d=part('ridMini');d.group.userData.keep=true;H.mini=d.group;H.M=model(d,'ridS');const m=d.part('ridSMod',.5,Y+.335,-.08);m.group.userData.keep=true;m.group.scale.setScalar(.33);H.mMini=mod(d,m,'ridSMod');H.miniMod=m.group}

  { // the checklist
   const s=st('listSet',.75,0,.05),b=s.part('ridBoard',0,.05,0);b.box(['wood',{axis:'z'}],6.3,.09,4.7,0,-.02,0,{r:.05});b.box('paper',5.9,.02,4.35,0,.035,.08,{r:.01});b.box('steel',1.3,.12,.26,0,.1,-2.2,{r:.04});b.print(Rig.print(1500,1090,(g,W,h)=>{page(g,W,h);text(g,'REMOTE ID CHECKLIST',50,76,80,INK,{w:800});titleBlock(g,W-40,h-30,W-80,150,{title:'REMOTE ID',no:'H5-132'})}),5.84,4.25,0,.047,.08,FLAT);H.row={};
   [['ridRow1','Find the serial number in the FAA list'],['ridRow2','Put the serial number in the registration'],['ridRow3','Test the module and the radio together'],['ridRow4','See the ready light'],['ridRow5','Save the maker’s instructions']].forEach(([n,t],i)=>{const p=s.part(n,0,.115,-1.25+i*.55);p.group.userData.keep=true;p.box(['paper',{color:'#fbf9f0'}],5.6,.03,.5,0,0,0,{r:.01});const q=live(1500,134,(g,W,h,v)=>{page(g,W,h,v.c||'#fbf9f0');g.strokeStyle='#1c4f8f';g.lineWidth=7;g.strokeRect(30,34,64,64);if(v.k){g.beginPath();g.moveTo(42,66);g.lineTo(58,86);g.lineTo(98,28);g.strokeStyle='#1c6b3a';g.lineWidth=12;g.stroke()}text(g,t,130,h/2+4,62,INK,{w:700});if(v.r)text(g,v.r,W-30,h/2+4,46,'#1c6b3a',{a:'right',w:800})});p.print(q.m,5.56,.48,0,.0165,0,FLAT);H.row[n]=q})}
 },{scale:1});
 H.group=out;H.attach=rig=>{for(const o of [H.mod,H.lead,H.mini])rig.world.attach(o)};
 const ground=TOP+.04,top=V(.9+.5,ground+Y+.335,-.08);
 H.modHome=()=>V(3.0,ground+.02,1.75);H.modSpots=()=>({ridTop:top.clone(),ridBelly:V(.9,ground+Y-.68,.42),ridByRx:V(.9-.5,ground+Y+.42,-.12)});
 H.stand=(x,y,z)=>{H.mini.position.set(x,ground+y,z);shade()};
 /** The plug of the mounted module: t from 0 (hanging) to 1 (in). */
 H.plugTo=t=>{const e=smooth(t),a=V(1.78,ground+Y+.2,.42),b=V(top.x+.172,top.y+.075,top.z+.24);H.plug.position.copy(a).lerp(b,e);H.plug.position.y+=Math.sin(e*PI)*.12;H.plug.rotation.set(mix(.7,0,e),mix(.5,0,e),0);shade()};
 /** Put every station and every loose thing back to a known state, then show one. */
 H.scene=(name,o={})=>{S.only(name);H.D.props(false);H.D.arrows();H.K.props(true);H.K.arrows();H.M.props(!!o.props);H.M.arrows();H.newMod.visible=false;H.newMod.position.set(1.95,2.6,-.5);
  for(const m of ['mNew','mBig','m','mWave','mPow','mMini']){H[m].led.visible=false;H[m].tilt(0)}
  const dr=name==='drone';H.mod.visible=dr;H.mod.rotation.set(0,0,0);H.mod.position.copy(o.on?top:H.modHome());H.plug.visible=dr&&!!o.on;H.plugTo(o.loose?0:1);H.appBox.visible=dr&&!!o.app;H.app(o.app);H.m.led.visible=!!o.lit;
  if(name==='wave'){H.group.updateMatrixWorld(true);H.lean(o.tilt??0)}else H.tilt=o.tilt??0;
  H.lead.visible=name==='power';H.lead.rotation.set(0,0,0);H.lead.position.set(.6+1.25,ground+.13,1.75);
  for(const n in H.sets){const q=H.sets[n];q.group.visible=n===o.set;for(const [g,x] of q.cards)g.position.set(x,.06,0)}
  H.form('');H.light({a:'SEARCHING',b:'No position yet'});H.go(o.feet??80);H.cam.spin(.4);
  const mini=name==='shed'||name==='fria';H.mini.visible=mini;H.mini.rotation.set(0,0,0);H.mini.scale.setScalar(name==='shed'?.27:.2);H.miniMod.visible=name==='shed';if(name==='shed')H.stand(.3-2,.13,.0);if(name==='fria')H.stand(-.35,.12,1.75);
  for(const n in H.row)H.row[n].set({});shade();return H};
 return H};

const P=Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 ridWho1:['Drone A','0.50 pounds, flown for fun, not registered.'],ridWho2:['Drone B','0.50 pounds, flown for pay.'],ridWho3:['Drone C','2.00 pounds, flown for fun.'],
 ridFactory:['Factory drone','Its label says Standard Remote ID.'],ridKit:['Kit drone','It has only a registration number.'],ridNew:['Broadcast module','It sends Remote ID for a drone that cannot.'],
 ridScreen:['List','A training copy. The real one is on the FAA site.'],ridDoc1:['Row 1','BM-1, 40001 to 40300.'],ridDoc2:['Row 2','BM-2, 40001 to 40900.'],ridDoc3:['Row 3','BM-1, 40301 to 40600.'],ridDoc4:['Row 4','BM-1, 40601 to 40900.'],ridBig:['Module','The one you want to install.'],ridLabel:['Label','Model and serial number.'],
 ridMod:['Module','Board, GPS patch, light and antenna.'],ridApp:['Phone app','It shows what the module sends.'],ridPlug:['Power plug','Two wires bring 5 volts.'],
 ridPlate:['Carbon plate','A piece of the drone’s top.'],ridWave:['Module','Seen up close.'],ridAnt:['Antenna','The thick part does the sending.'],ridLeft:['Left phone','How well it hears the module.'],ridRight:['Right phone','How well it hears the module.'],
 ridNeed:['Module','It needs power from the drone.'],ridNeedCard:['Module’s label','4.75 to 15 volts.'],ridFour:['Four cell battery','16.8 volts when it is full.'],ridFive:['Spare port','5 volts from the flight controller.'],ridOne:['One cell battery','4.2 volts when it is full.'],ridLead:['Module plug','Red is plus. Black is minus.'],
 ridT1:['Props off','Take all of them off.'],ridT2:['Each one alone','First the drone, then the module.'],ridT3:['Both together','Drone, radio and module.'],ridT4:['Move it','If the link is worse, move the module and test again.'],
 ridV1:['Number off drone A','In the registration.'],ridV2:['Number on drone B','In the registration.'],ridV3:['Mount it on drone B','On top, antenna up.'],ridV4:['Wait for the light','The self-test.'],
 ridForm:['Registration form','A training form.'],ridNum1:['Flight controller serial','0042.'],ridNum2:['Module serial','H5TR40417.'],ridNum3:['Module FCC ID','TRAINER-01.'],
 ridYard:['Yard','Concrete and grass.'],ridShed:['Steel shed','Steel roof, steel wall.'],ridPadG:['Pad on the grass','Open sky above.'],ridStatus:['Module light','What the light says, in words.'],ridMini:['Drone','A kit drone.'],
 ridLand:['Field','Open grass.'],ridHouse:['House','Its roof needs photos.'],ridPilot:['Pilot','The person at the controls.'],ridCam:['Drone','A module sits on it.'],
 ridMap:['Land','Two fields, a road and a parking lot.'],ridFria:['Recognized area','The blue line is its edge.'],ridSign:['Sign','FAA-Recognized Identification Area.'],ridFlyer:['Pilot','They stand inside the blue line.'],
 ridBoard:['Checklist','Five lines.'],ridRow1:['Line 1','The FAA list.'],ridRow2:['Line 2','The registration.'],ridRow3:['Line 3','The interference test.'],ridRow4:['Line 4','The ready light.'],ridRow5:['Line 5','The instructions.'],
 ridFrame:['Frame','Two carbon plates and four arms.'],ridLegs:['Landing gear','It keeps the props off the ground.'],ridFc:['Flight controller','The computer that flies the drone.'],ridGps:['GPS mast','GPS and compass of the drone.'],ridRx:['Receiver','It hears the pilot’s radio.'],ridBatt:['Battery','A four cell pack. It is charged.'],ridPower:['Power module','It feeds the flight controller.'],ridSMod:['Module','On the top plate.']});
for(let i=1;i<5;i++){P['ridEsc'+i]=['Speed controller '+i,'It drives motor '+i+'.'];P['ridM'+i]=['Motor '+i,'One of four.'];P['ridProp'+i]=['Propeller '+i,'On motor '+i+'.']}
for(const q of ['ridK','ridS'])for(const n of ['Frame','Legs','Fc','Gps','Rx','Batt','Power',...[1,2,3,4].flatMap(i=>['Esc'+i,'M'+i,'Prop'+i])])P[q+n]=P['rid'+n];
})();
