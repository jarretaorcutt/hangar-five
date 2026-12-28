/* The 28 volt training circuit and the digital multimeter of the lesson "Electricity and the meter".
   Rig.Gear.electricity() gives back {group, scene(name,how)} and the moving pieces. One layout stands on the bench: a power supply, an upright circuit panel and the meter.
   The numbers on the meter are worked out from the circuit, not typed in: see read() below. All parts are drawn about twice life size.
   Circuit, in order: supply + , point 1, breaker CB1, point 2, switch S1, point 3, terminal block TB1 (points 4 and 5), the link (points 6 and 7), lamp DS1 (points 8 and 9), point 10, supply return.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),K=Rig.Kit,{TOP,INS,GOLD,text,live,bench}=K;
/** This training circuit's own values. drop28: AC 43.13-1B table 11-6. cb20: table 11-3, a 20 AWG wire. */
const FACTS={volts:28,lamp:56,cold:3.8,bad:7.2,clean:.02,cb:.04,sw:.06,link:.01,drop28:1,cb20:7.5};
Rig.Electricity=FACTS;
const DIAL=['OFF','ACV','DCV','OHM','BEEP','AMP'];

G.electricity=()=>{
 const H={},st={},Lp={A:[-2.5,2.85],B:[-1.05,2.85],C:[.3,2.85],L:[1.35,2.85],R:[2.25,2.85],E:[2.25,1.05],F:[1.35,1.05],G:[.5,1.05],H:[-1.3,1.05],J:[-2.5,1.05]};
 const black=['plastic',{color:'#191c1f',rough:.42}],steel=['steel',{color:'#cfd5d9',rough:.28}],nickel=['chrome',{color:'#c9ced1',rough:.22}],fila=new T.MeshStandardMaterial({color:'#fff1cf',emissive:new T.Color('#ffc46b'),emissiveIntensity:0,roughness:.3});
 const PZ=-.75,LEAN=-.16;
 /** A point on the panel, in the room's own feet. */
 const W=(x,y,z=0)=>V(x,y,z).applyEuler(new T.Euler(LEAN,0,0)).add(V(0,TOP+.04,PZ));
 H.at=(n,z=.4)=>W(Lp[n][0],Lp[n][1],z);

 H.group=Rig.gear((k,part)=>{
  bench(part);
  /* ---- the power supply ---- */
  const S=part('supply',-4.35,TOP+.04,-.75);S.box(['powder',{color:'#c9cec9'}],2.15,2.5,2.3,0,1.33,0,{r:.07});S.box(['powder',{color:'#2b343b'}],2.02,2.36,.05,0,1.33,1.15,{r:.04});for(const x of [-.8,.8])for(const z of [-.8,.8])S.cyl('rubber',.12,.1,x,.05,z);
  for(const x of [-1.08,1.08])for(let i=0;i<7;i++)S.box(black,.02,.05,1.3,x,.8+i*.16,-.1,{r:.008});
  const sf=live(720,420,(g,w,h,q)=>{g.fillStyle='#150b0a';g.fillRect(0,0,w,h);const c=q.on?'#ff6a4d':'#3a1d18';text(g,q.on?q.v.toFixed(1):'--.-',w*.74,h*.29,190,c,{a:'right',w:800});text(g,'V',w*.79,h*.36,90,c);text(g,q.on?q.a.toFixed(2):'-.--',w*.74,h*.75,190,c,{a:'right',w:800});text(g,'A',w*.79,h*.82,90,c)},{glow:.75});
  S.box(black,1.7,1,.05,0,1.92,1.18,{r:.04});S.print(sf.m,1.58,.92,0,1.92,1.21);
  S.print(Rig.print(800,560,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'VOLTS',160,290,44,'#e6ebee',{a:'center',w:800});text(g,'POWER',640,290,44,'#e6ebee',{a:'center',w:800});text(g,'+',300,350,70,'#ff7466',{a:'center',w:800});text(g,'\u2212',500,350,70,'#e6ebee',{a:'center',w:800});text(g,'DC POWER SUPPLY',w/2,40,38,'#9fb0b9',{a:'center',w:700})},{transparent:true}),1.9,1.33,0,.78,1.18);
  const kn=part('supplyKnob',-4.92,TOP+.04+1.08,.44);kn.group.userData.keep=true;kn.cyl(['aluminum',{color:'#b9c1c6'}],.2,.2,0,0,.08,{axis:'z',bevel:.04,seg:40});for(let i=0;i<20;i++){const a=i/20*2*PI;kn.box(['aluminum',{color:'#8f989e'}],.02,.02,.15,Math.cos(a)*.2,Math.sin(a)*.2,.07,{r:.005})}kn.box(['paint',{color:'#c8282b'}],.035,.15,.02,0,.1,.185,{r:.006});H.knob=kn.group;
  const rk=part('supplyPower',-3.78,TOP+.04+1.08,.42);rk.box(black,.36,.5,.08,0,0,0,{r:.03});const rq=rk.at(0,0,.05);rq.group.userData.keep=true;rq.box(['gloss',{color:'#b8232a'}],.27,.4,.12,0,0,0,{r:.04});rq.print(Rig.print(120,180,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(54,26,12,42);g.lineWidth=11;g.strokeStyle='#fff';g.beginPath();g.arc(60,132,22,0,7);g.stroke()},{transparent:true}),.24,.36,0,0,.063);H.rocker=rq.group;
  const post=(q,x,y,z,c)=>{q.cyl(nickel,.085,.12,x,y,z+.05,{axis:'z',seg:20,bevel:.015});q.cyl(['plastic',{color:c}],.13,.22,x,y,z+.2,{axis:'z',seg:24,bevel:.03});q.cyl(nickel,.05,.05,x,y,z+.33,{axis:'z',seg:16,bevel:.01})};
  post(S,-.24,.38,1.16,'#c8282b');post(S,.24,.38,1.16,'#1b1d20');

  /* ---- the circuit panel ---- */
  const P=part('panel',0,TOP+.04,PZ,[LEAN,0,0]);P.box(['powder',{color:'#dfe3df'}],6,3.85,.12,0,1.98,-.07,{r:.05});for(const y of [.06,3.9])P.box(['aluminum',{color:'#aeb6bb'}],6.1,.1,.2,0,y,-.07,{r:.02});for(const x of [-3.02,3.02])P.box(['aluminum',{color:'#aeb6bb'}],.1,3.9,.2,x,1.98,-.07,{r:.02});
  for(const x of [-2.3,2.3]){P.box(['aluminum',{color:'#8d979d'}],.14,.1,1.5,x,.02,-.55,{r:.02,rot:[-LEAN,0,0]});P.box(['aluminum',{color:'#8d979d'}],.1,2.3,.08,x,1.08,-.78,{r:.02,rot:[.42,0,0]})}
  P.print(Rig.print(2400,1540,(g,w,h)=>{const X=x=>(x+3)*400,Y=y=>h-(y-.055)*400;g.clearRect(0,0,w,h);g.strokeStyle='#22303a';g.lineWidth=11;g.lineJoin='round';const ln=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.stroke()};
   ln([-2.5,2.85],[-1.05,2.85]);ln([-1.05,2.85],[.3,2.85]);ln([1.35,1.05],[-2.5,1.05]);
   g.fillStyle='#22303a';g.fillRect(0,0,w,150);text(g,'28 VOLT DC TRAINING CIRCUIT',60,80,74,'#f2f5f3',{w:800});text(g,'Designed by J. A. Orcutt',w-60,82,42,'#c6d2d8',{a:'right'});
   const lab=(s,x,y,p=58,c='#16212b')=>text(g,s,X(x),Y(y),p,c,{a:'center',w:800});
   lab('CB1',-1.78,2.27);lab('BREAKER',-1.78,2.1,38,'#4a5a64');lab('S1',-.38,2.05);lab('SWITCH',-.38,1.89,38,'#4a5a64');lab('TB1',1.75,2.2);lab('TERMINAL BLOCK',1.75,2.05,38,'#4a5a64');lab('LINK',1.8,1.47);lab('DS1',-.56,.23);lab('LAMP',-.12,.225,38,'#4a5a64');lab('+28 V',-2.5,3.24,46,'#b5161c');lab('RETURN',-2.5,.66,42);
   for(const [n,q] of Object.entries(Lp)){const i=Object.keys(Lp).indexOf(n)+1,dy=q[1]>2?(n==='A'?-.36:.36):(n==='J'?.36:-.36);g.fillStyle='#fff';g.strokeStyle='#22303a';g.lineWidth=5;g.beginPath();g.arc(X(q[0]),Y(q[1]+dy),33,0,7);g.fill();g.stroke();text(g,String(i),X(q[0]),Y(q[1]+dy)+3,44,'#16212b',{a:'center',w:800})}
  },{transparent:true}),6,3.85,0,1.98,-.006);
  const stud=(q,x,y)=>{q.cyl(['plastic',{color:'#20262a'}],.15,.07,x,y,.035,{axis:'z',seg:24,bevel:.015});q.cyl(nickel,.05,.34,x,y,.17,{axis:'z',seg:14,bevel:.012});q.lathe(nickel,[[0,.1],[.115,.1,.02],[.115,0,.02],[0,0]],x,y,.09,{seg:6,rot:[PI/2,0,0]});q.lathe(nickel,[[0,.09],[.1,.09,.02],[.1,0,.02],[0,0]],x,y,.19,{seg:6,rot:[PI/2,0,0]})};
  for(const n of ['A','B','C','G','H','J'])stud(part('pt'+n,...W(...Lp[n]).toArray(),[LEAN,0,0]),0,0);
  const loc=(n,x,y,z=0)=>part(n,...W(x,y,z).toArray(),[LEAN,0,0]);
  const lug=(q,x,y,a)=>{const g=q.at(x,y,.17,[0,0,a]);g.ring(nickel,.095,.022,0,0,0,{axis:'z',thin:8,seg:20});g.box(nickel,.13,.09,.022,.15,0,0,{r:.01});g.cyl(['plastic',{color:'#c8282b',rough:.35}],.062,.24,.31,0,.02,{axis:'x',seg:16,bevel:.02})};
  { // CB1, a push-pull breaker
   const q=loc('cb1',-1.78,2.85);q.lathe(nickel,[[0,.09],[.27,.09,.02],[.27,0,.02],[0,0]],0,0,0,{seg:6,rot:[PI/2,0,0]});q.cyl(black,.2,.16,0,0,.1,{axis:'z',seg:32,bevel:.02});const b=q.at(0,0,.18);b.group.userData.keep=true;H.cbBtn=b.group;b.cyl(['plastic',{color:'#ffffff'}],.135,.24,0,0,-.06,{axis:'z',seg:32,bevel:.01});b.cyl(black,.165,.13,0,0,.12,{axis:'z',seg:36,bevel:.03});
   b.print(Rig.print(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'7\u00bd',w/2,h/2+4,70,'#fff',{a:'center',w:800})},{transparent:true}),.27,.27,0,0,.187)}
  { // S1, a toggle switch
   const q=loc('s1',-.38,2.85);q.plate(['aluminum',{color:'#1f262b'}],form.rect(.62,1.26,.06),.03,0,0,.015);q.lathe(nickel,[[0,.07],[.2,.07,.02],[.2,0,.02],[0,0]],0,0,.03,{seg:6,rot:[PI/2,0,0]});q.cyl(nickel,.13,.24,0,0,.12,{axis:'z',seg:28,bevel:.02});
   q.print(Rig.print(190,386,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'ON',w/2,40,54,'#fff',{a:'center',w:800});text(g,'OFF',w/2,h-34,54,'#fff',{a:'center',w:800})},{transparent:true}),.6,1.22,0,0,.032);
   const b=q.at(0,0,.22);b.group.userData.keep=true;H.bat=b.group;b.lathe(nickel,[[0,.5],[.085,.48,.06],[.05,.05,.02],[.05,0],[0,0]],0,0,0,{seg:24,rot:[PI/2,0,0]})}
  { // TB1, one joint across two studs
   const q=loc('tb1',1.8,2.85),phen=['plastic',{color:'#4b2f24',rough:.5}];q.box(phen,1.6,.56,.14,0,0,.07,{r:.03});for(const x of [-.76,0,.76])q.box(phen,.07,.56,.32,x,0,.16,{r:.02});q.box(['copper',{color:'#c98a5a'}],.74,.2,.03,0,0,.155,{r:.008});
   for(const x of [-.45,.45]){q.cyl(nickel,.05,.42,x,0,.27,{axis:'z',seg:14,bevel:.012});q.lathe(nickel,[[0,.1],[.115,.1,.02],[.115,0,.02],[0,0]],x,0,.27,{seg:6,rot:[PI/2,0,0]})}
   const c=q.at(-.45,0,.24);c.group.userData.keep=true;H.crust=c.group;for(let i=0;i<34;i++){const a=i*2.39,r=.1+.09*((i*7)%5)/5;c.ball(['foam',{color:['#5f9c86','#7fb39a','#d6e2d2','#4d8570'][i%4],rough:1}],.03+.022*((i*3)%4)/4,Math.cos(a)*r,Math.sin(a)*r*.95,-.03+.05*((i*5)%3)/3,{seg:8})}}
  { // the link
   const q=loc('link',1.8,1.05);q.group.userData.keep=true;H.link=q.group;q.plate(['brass',{color:'#d9b25c'}],form.rect(1.12,.24,.1),.045,0,0,.17,{holes:[[-.45,0,.055],[.45,0,.055]]});q.cyl(['plastic',{color:'#e2b521'}],.12,.16,0,0,.27,{axis:'z',seg:24,bevel:.03});H.linkHome=q.group.position.clone();
   for(const n of ['E','F'])stud(loc('pt'+n,...Lp[n]),0,0)}
  { // DS1, a filament lamp in a bayonet holder, glass up front
   const q=loc('ds1',-.4,1.05);q.cyl(black,.56,.12,0,0,.06,{axis:'z',seg:48,bevel:.03});q.sleeve(nickel,.33,.32,.05,0,0,.26,{axis:'z',seg:40,bevel:.02});for(const s of [-1,1]){q.box(['brass',{color:'#d9b25c'}],.34,.1,.03,s*.5,0,.13,{r:.01});q.cyl(nickel,.05,.05,s*.62,0,.15,{axis:'z',seg:12})}
   q.lathe(['glass',{clear:.2}],[[0,.86],[.29,.78,.24],[.31,.5,.14],[.2,.2,.08],[.2,.1]],0,0,.22,{seg:36,rot:[PI/2,0,0]});q.cyl(['brass',{color:'#c9a45a'}],.21,.2,0,0,.36,{axis:'z',seg:32,bevel:.02});for(const s of [-1,1])q.tube(steel,[V(s*.05,0,.44),V(s*.12,0,.76)],.012,{soft:true,seg:6});const f=q.at(0,0,.78);f.group.userData.keep=true;f.tube(fila,Array.from({length:25},(_,i)=>V(-.12+i*.01,Math.sin(i*1.57)*.028,Math.cos(i*1.57)*.028+Math.sin(i/24*PI)*.05)),.012,{soft:true,seg:6,steps:70});
   const halo=new T.MeshBasicMaterial({map:Rig.print(256,256,(g,w,h)=>{const r=g.createRadialGradient(128,128,4,128,128,126);r.addColorStop(0,'rgba(255,236,190,1)');r.addColorStop(.25,'rgba(255,196,104,.55)');r.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=r;g.fillRect(0,0,w,h)}).map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0});H.halo=halo;const hq=q.at(0,0,.9);hq.group.userData.keep=true;hq.print(halo,2.1,2.1,0,0,0);hq.group.traverse(m=>{m.castShadow=false;m.userData.shell=true;m.raycast=()=>{}})}
  { // wires on the panel
   const w1=part('wireA');w1.wire(INS('red'),[W(.3+.42,2.85,.19),W(.86,2.88,.3),W(.98,2.85,.29)],.05,{seg:10});const a=loc('lugs',0,0);lug(a,.3,2.85,0);lug(a,1.35,2.85,PI);
   const w2=part('wireB');lug(a,2.25,2.85,-PI/2);lug(a,2.25,1.05,PI/2);w2.wire(INS('red'),[W(2.25,2.44,.19),W(2.42,2.2,.24),W(2.5,1.95,.24),W(2.42,1.7,.24),W(2.25,1.46,.19)],.05,{seg:10})}
  { // supply leads
   const q=part('supplyLeads'),y=TOP+.42;q.wire(INS('red'),[V(-4.59,y,.62),V(-4.55,y-.02,1),V(-3.75,y-.2,1.15),V(-3.15,y+.5,.5),V(-2.85,y+1.5,-.15),W(-2.72,2.87,.42),W(-2.5,2.85,.22)],.055,{seg:10,steps:70});q.wire(INS('black'),[V(-4.11,y,.62),V(-4.08,y-.05,.95),V(-3.6,y-.25,1),V(-3.05,y+.05,.5),W(-2.75,1,.45),W(-2.5,1.05,.22)],.055,{seg:10,steps:60})}

  /* ---- the meter ---- */
  const M=part('meter',4.25,TOP+.06,.15,[-.3,-.12,0]),face=.4;M.box(['rubber',{color:'#d9661f',rough:.62}],2.02,3.95,.72,0,1.98,0,{r:.2,s:5});M.box(['plastic',{color:'#2a3036',rough:.5}],1.72,3.62,.1,0,1.98,.35,{r:.12,s:4});M.box(black,1.2,2.2,.08,0,1.35,-.75,{r:.04,rot:[.42,0,0]});
  const lcd=live(660,330,(g,w,h,q)=>{g.fillStyle=q.off?'#8b9488':'#b9c7ae';g.fillRect(0,0,w,h);if(q.off)return;const c='#141a14';text(g,q.v??'',w*.79,h*.56,q.v&&q.v.length>5?150:178,c,{a:'right',w:800});text(g,q.u||'',w*.815,h*.64,q.u&&q.u.length>1?56:80,c,{w:800});text(g,q.m||'',28,40,46,c,{w:800});if(q.warn)text(g,q.warn,w-24,40,44,'#8f1015',{a:'right',w:800})},{glow:.12});
  M.box(black,1.52,.86,.05,0,3.2,.39,{r:.05});M.print(lcd.m,1.42,.71,0,3.2,.42);H.lcd=v=>lcd.set(v);
  ['HOLD','RANGE','MIN MAX'].forEach((l,i)=>{const b=M.at(-.52+i*.52,2.62,.42);b.box(['rubber',{color:'#8b959c'}],.4,.16,.05,0,0,0,{r:.04});b.print(Rig.print(200,80,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,h/2+2,i>1?36:46,'#12181c',{a:'center',w:800})},{transparent:true}),.38,.152,0,0,.028)});
  M.print(Rig.print(1032,2172,(g,w,h)=>{const X=x=>(x+.86)*600,Y=y=>(3.79-y)*600;g.clearRect(0,0,w,h);const dx=0,dy=1.56;['OFF','V~','V','\u03a9',')))','A'].forEach((l,i)=>{const a=(PI/2)+(75-30*i)*PI/180,x=dx+Math.cos(a)*.7,y=dy+Math.sin(a)*.7,X0=X(x),Y0=Y(y);text(g,l,X0,Y0,i===4?58:80,i?'#f4f6f5':'#ff8f55',{a:'center',w:800});if(l==='V'||l==='A'){g.fillStyle='#f4f6f5';g.fillRect(X0-26,Y0-56,52,7);for(const k of [-26,-6,14])g.fillRect(X0+k,Y0-43,12,7)}g.strokeStyle='#f4f6f5';g.lineWidth=6;g.beginPath();g.moveTo(X(dx+Math.cos(a)*.49),Y(dy+Math.sin(a)*.49));g.lineTo(X(dx+Math.cos(a)*.55),Y(dy+Math.sin(a)*.55));g.stroke()});
    [['10 A',-.63],['mA',-.21],['COM',.21],['V \u03a9',.63]].forEach(([l,x])=>text(g,l,X(x),Y(.74),62,l==='10 A'||l==='mA'?'#ffb08a':'#f4f6f5',{a:'center',w:800}));text(g,'FUSED',X(-.42),Y(.13),42,'#ffb08a',{a:'center',w:800});g.strokeStyle='#ffb08a';g.lineWidth=5;g.strokeRect(X(-.84),Y(.84),.84*600-14,.79*600);text(g,'DESIGNED BY J. A. ORCUTT',X(0),Y(2.44),30,'#8fa0aa',{a:'center'})},{transparent:true}),1.72,3.62,0,1.98,.403);
  const dl=M.part('dial',0,1.56,.4);dl.group.userData.keep=true;H.dialG=dl.group;dl.cyl(['plastic',{color:'#454e55'}],.46,.12,0,0,.05,{axis:'z',seg:48,bevel:.04});dl.box(['plastic',{color:'#5a646b'}],.2,.86,.16,0,0,.16,{r:.07,s:4});dl.box(['paint',{color:'#ffffff'}],.045,.24,.012,0,.29,.243,{r:.004});
  const jk={jackA:[-.63,'#c8282b'],jackmA:[-.21,'#c8282b'],jackCom:[.21,'#1b1d20'],jackV:[.63,'#c8282b']};H.jacks={};for(const n in jk){const q=M.part(n,jk[n][0],.42,.4);q.sleeve(['plastic',{color:jk[n][1]}],.14,.08,.06,0,0,.03,{axis:'z',seg:28,bevel:.015});q.cyl(['plastic',{color:'#050606'}],.085,.02,0,0,.012,{axis:'z',seg:20,bevel:.002});H.jacks[n]=q.group}
  /** A shrouded banana plug. Its nose is at the origin and it stands out along +z. */
  const plug=(n,c)=>{const q=part(n);q.group.userData.keep=true;q.cyl(['rubber',{color:c}],.115,.34,0,0,.2,{axis:'z',seg:24,bevel:.03});q.cyl(['rubber',{color:c}],.075,.22,0,0,.46,{axis:'z',seg:20,bevel:.03});return q.group};H.plugR=plug('plugRed','#c8282b');H.plugK=plug('plugBlack','#1b1d20');
  /** A test probe. Its tip is at the origin and the handle runs out along +z. */
  const probe=(q,c)=>{q.lathe(nickel,[[0,0],[.028,.07,.01],[.028,.32],[0,.32]].map(([r,y])=>[r,.32-y]),0,0,0,{seg:12,rot:[PI/2,0,0]});q.cyl(['plastic',{color:c}],.055,.22,0,0,.4,{axis:'z',seg:16,bevel:.02});q.cyl(['plastic',{color:c}],.13,.05,0,0,.52,{axis:'z',seg:28,bevel:.02});q.cyl(['plastic',{color:c}],.085,.9,0,0,.98,{axis:'z',seg:20,bevel:.03});for(let i=0;i<5;i++)q.ring(['rubber',{color:c}],.086,.012,0,0,.7+i*.08,{axis:'z',thin:6,seg:18});q.cyl(['rubber',{color:c}],.055,.2,0,0,1.5,{axis:'z',seg:14,bevel:.03})};
  const solo=(n,c)=>{const q=part(n);q.group.userData.keep=true;probe(q,c);return q.group};H.pr=solo('probeRed','#c8282b');H.pk=solo('probeBlack','#1b1d20');
  const pp=part('probePair');pp.group.userData.keep=true;H.pair=pp.group;const a=pp.at(0,0,0),b=pp.at(0,0,0);a.group.userData.keep=b.group.userData.keep=true;probe(a,'#c8282b');probe(b,'#1b1d20');H.pa=a.group;H.pb=b.group;
  const lead=(n,c)=>{const q=part(n);q.group.userData.keep=true;q.tube(['rubber',{color:c,rough:.5}],[V(0,0,0),V(0,1,0)],.045,{soft:true,seg:8});return q.group};H.lr=lead('leadRed','#c8282b');H.lk=lead('leadBlack','#24272b');

  /* ---- pieces that come out for one step ---- */
  const TI=part('tiles');TI.group.userData.keep=true;H.tiles=TI.group;[['tileCircuit',-1.75,'TEST THE','LAMP CIRCUIT'],['tileAgain',0,'TEST THE KNOWN','SOURCE AGAIN'],['tileKnown',1.75,'TEST A','KNOWN SOURCE']].forEach(([n,x,l,m])=>{const q=TI.part(n,x,TOP+.42,1.75,[-.75,0,0]);q.box(['plastic',{color:'#f0b429',rough:.5}],1.62,.84,.08,0,0,0,{r:.06});q.print(Rig.print(560,290,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,105,50,'#16212b',{a:'center',w:800});text(g,m,w/2,190,50,'#16212b',{a:'center',w:800})},{transparent:true}),1.6,.83,0,0,.043);q.box(['aluminum',{color:'#9aa6ad'}],1.3,.06,.5,0,-.36,-.12,{r:.02,rot:[.75,0,0]})});
  const FU=part('fuses');FU.group.userData.keep=true;H.fuses=FU.group;FU.box(['powder',{color:'#46525a'}],4.7,.1,1.15,0,TOP+.09,1.55,{r:.04});H.fz={};[['fuseA',-1.5,'A'],['fuseB',0,'B'],['fuseC',1.5,'C']].forEach(([n,x,l])=>{const q=FU.part(n,x,TOP+.36,1.45);q.cyl(['enamel',{color:'#f3efe2'}],.18,.8,0,0,0,{axis:'x',seg:32,bevel:.01});for(const s of [-1,1]){q.cyl(nickel,.2,.2,s*.42,0,0,{axis:'x',seg:36,bevel:.03});q.box(['plastic',{color:'#2a3036'}],.12,.16,.4,s*.42,-.19,0,{r:.02})}H.fz[n]=q.group;
   FU.print(Rig.print(90,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,h/2+3,80,'#fff',{a:'center',w:800})},{transparent:true}),.3,.3,x,TOP+.145,1.93,[-PI/2,0,0])});
  H.flags={};for(const [n,x] of [['A',-2.5],['B',-1.05],['C',.3],['G',.5]]){const q=part('flag'+n,...W(x,Lp[n][1]>2?4.2:1.62,Lp[n][1]>2?.3:.5).toArray(),[LEAN,0,0]),f=live(300,130,(g,w,h,s)=>{g.fillStyle='#101a12';g.fillRect(0,0,w,h);text(g,s.v||'',w/2,h/2+4,74,s.c||'#8df0b4',{a:'center',w:800})},{glow:.5});q.group.userData.keep=true;q.box(black,.96,.44,.06,0,0,0,{r:.05});q.print(f.m,.88,.38,0,0,.034);q.tube(steel,[V(0,-.2,0),V(0,Lp[n][1]>2?-1.16:-.44,Lp[n][1]>2?0:-.18)],.02,{soft:true,seg:6});H.flags[n]={g:q.group,set:f.set}}
  const be=part('beads');be.group.userData.keep=true;H.beads=[];for(let i=0;i<20;i++){const q=be.at();q.group.userData.keep=true;q.ball(new T.MeshBasicMaterial({color:'#ffd54a'}),.075,0,0,0,{seg:12});q.group.traverse(m=>{m.castShadow=false;m.userData.shell=true});H.beads.push(q.group)}H.beadG=be.group;
  const sp=part('spark');sp.group.userData.keep=true;sp.print(new T.MeshBasicMaterial({map:Rig.print(256,256,(g)=>{g.translate(128,128);const r=g.createRadialGradient(0,0,2,0,0,120);r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,240,170,.9)');r.addColorStop(1,'rgba(120,180,255,0)');g.fillStyle=r;for(let i=0;i<14;i++){g.rotate(2*PI/14);g.beginPath();g.moveTo(-9,0);g.lineTo(0,i%2?120:78);g.lineTo(9,0);g.fill()}}).map,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),1.6,1.6,0,0,0);sp.group.traverse(m=>{m.castShadow=false;m.userData.shell=true});H.spark=sp.group;H.sf=sf;
 },{scale:1});

 /* ---------- what the circuit does ---------- */
 const N=['A','B','C','L','R','E','F','G','H','J'];
 /** The resistance between each point and the next one. */
 const res=()=>{const inLine=st.mode==='AMP'&&st.plug==='jackA'&&st.red==='E'&&st.black==='F';return[st.cb?FACTS.cb:1/0,st.sw&&st.fault!=='switch'?FACTS.sw:1/0,0,st.joint,0,st.link?FACTS.link:inLine?.03:1/0,0,FACTS.lamp,0]};
 const amps=()=>{const R=res().reduce((a,b)=>a+b,0);return st.power&&isFinite(R)?st.volts/R:0};
 /** Volts at a point, counted from the return. Past an open there is nothing left. */
 const volt=p=>{if(!st.power)return 0;const r=res(),i=N.indexOf(p),I=amps();let v=st.volts;for(let k=0;k<i;k++){if(!isFinite(r[k]))return 0;v-=I*r[k]}return v};
 const say=x=>Math.abs(x)<.005?0:x;
 function read(){
  if(st.mode==='OFF')return{off:true};const lab={ACV:['AC','V'],DCV:['DC','V'],OHM:['','\u03a9'],BEEP:[')))','\u03a9'],AMP:['DC','A']}[st.mode],o={m:lab[0],u:lab[1]};
  if(st.fuse)return{...o,v:{fuseA:'0.2',fuseB:'OL',fuseC:'0.2'}[st.fuse],warn:st.fuse!=='fuseB'?'BEEP':''};
  const on=st.red&&st.black;
  if(st.mode==='ACV')return{...o,v:'0.0'};
  if(st.mode==='DCV'){const v=on&&st.plug==='jackV'?say(volt(st.red)-volt(st.black)):0;return{...o,v:v.toFixed(Math.abs(v)<10&&v?2:1)}}
  if(st.mode==='AMP')return{...o,v:(on&&st.plug==='jackA'?amps():0).toFixed(2)};
  if(!on)return{...o,v:'OL'};const a=N.indexOf(st.red),b=N.indexOf(st.black),r=res().slice(Math.min(a,b),Math.max(a,b));r.forEach((x,i)=>{if(x===FACTS.lamp)r[i]=FACTS.cold});const R=r.reduce((x,y)=>x+y,0);return{...o,v:isFinite(R)?R.toFixed(1):'OL'}}
 const setLead=(g,from,out,to,tail,side)=>{const m=g.children.find(c=>c.isMesh);if(!m)return;const d=to.distanceTo(from),low=Math.max(TOP+.1,Math.min(from.y,to.y)-.35-.05*d),mid=from.clone().lerp(to,.5);mid.y=low;mid.z=Math.max(from.z,to.z)+.35+side;const p=[from,from.clone().addScaledVector(out,.3),V(mix(from.x,mid.x,.55),mix(from.y,low,.8),mix(from.z,mid.z,.8)),mid,to.clone().addScaledVector(tail,.32),to];const old=m.geometry;m.geometry=form.tube(p,.045,{soft:true,seg:8,steps:44});m.position.set(0,0,0);if(old.userData.mine)old.dispose();m.geometry.userData.mine=true};
 const dir=(o,v)=>v.clone().applyQuaternion(o.getWorldQuaternion(new T.Quaternion())),spot=(o,v)=>o.updateWorldMatrix(true,false)||o.localToWorld(v.clone());
 /** Everything that follows from the state: needles, light, meter, leads. */
 H.fresh=()=>{
  const I=amps(),vl=volt('G')-volt('H');H.amps=I;H.volts=st.power?st.volts:0;H.lampV=vl;H.jointV=volt('L')-volt('R');H.drop=st.power?st.volts-vl:0;H.watts=I*vl;const b=clamp(vl/28,0,1.1)**2.6;fila.emissiveIntensity=b*5;H.halo.opacity=clamp(b,0,1)*.85;
  H.sf.set({on:st.power,v:st.volts,a:I});H.lcd(st.show||read());H.now=st.show||read();
  H.rocker.rotation.x=st.power?-.16:.16;H.bat.rotation.x=st.sw?-.36:.36;H.cbBtn.position.z=st.cb?.18:.37;H.crust.visible=st.dirt>.02;H.crust.scale.setScalar(mix(.55,1,st.dirt));
  for(const [p,j] of [[H.plugR,st.plug],[H.plugK,'jackCom']]){const q=H.jacks[j];q.updateWorldMatrix(true,false);p.position.copy(q.localToWorld(V(0,0,.03)));p.quaternion.copy(q.getWorldQuaternion(new T.Quaternion()))}
  H.wires()};
 H.wires=()=>{const two=H.pair.visible,R=two?H.pa:H.pr,K2=two?H.pb:H.pk,on=st.leads!==false;H.lr.visible=H.lk.visible=on;if(on){const z=V(0,0,1);setLead(H.lr,spot(H.plugR,V(0,0,.55)),dir(H.plugR,z),spot(R,V(0,0,1.58)),dir(R,z),.25);setLead(H.lk,spot(H.plugK,V(0,0,.55)),dir(H.plugK,z),spot(K2,V(0,0,1.58)),dir(K2,z),0)}Rig.current?.rig.shade()};
 const AIM={r:[.5,.62,0],k:[.62,.35,0]},REST={r:V(1.9,TOP+.17,1.15),k:V(2.15,TOP+.17,1.55)};
 /** Put a probe on a point of the panel, or lay it on the bench. */
 const lay=(o,w)=>{o.position.copy(REST[w]);o.rotation.set(0,w==='r'?1.05:.95,0)},touch=(o,n,w)=>{o.position.copy(H.at(n,n==='L'||n==='R'?.5:.36));o.rotation.set(...AIM[w])};
 H.probes=(r,k)=>{st.red=r||null;st.black=k||null;r?touch(H.pr,r,'r'):lay(H.pr,'r');k?touch(H.pk,k,'k'):lay(H.pk,'k');H.fresh()};
 /** The pair the student carries. Its probes spread to fit what they touch. */
 const WIDE={cb1:['A','B'],s1:['B','C'],tb1:['L','R']};H.pairAt=k=>{const w=WIDE[k],f=H.fz[k],g=w?(Lp[w[1]][0]-Lp[w[0]][0])/2:f?.42:.3;H.pa.position.x=-g;H.pb.position.x=g;H.pa.rotation.set(...(f?[-.62,.35,0]:AIM.r));H.pb.rotation.set(...(f?[-.62,.6,0]:AIM.k));st.red=w?w[0]:null;st.black=w?w[1]:null;st.fuse=f?k:null;H.fresh()};
 H.pairSpot=k=>{if(H.fz[k])return V(H.fz[k].position.x,TOP+.56,1.45);const w=WIDE[k];return H.at(w[0],k==='tb1'?.5:.36).lerp(H.at(w[1],k==='tb1'?.5:.36),.5)};
 H.dial=i=>{st.mode=DIAL[Math.round(i)];H.dialG.rotation.z=(75-30*i)*PI/180;H.fresh()};H.pick=i=>{st.mode=DIAL[clamp(Math.round(i),0,5)];H.fresh()};
 H.set=o=>{Object.assign(st,o);H.fresh();Rig.current?.rig.shade()};H.st=st;
 H.takeLink=t=>{H.link.position.copy(H.linkHome).add(V(-.1*t,-.62*t,1.5*Math.sin(t*PI/2)));H.link.rotation.x=mix(LEAN,-PI/2,t);if(t>=1)H.link.position.y=TOP+.2;Rig.current?.rig.shade()};
 const loop=[[-2.5,2.85],[2.3,2.85],[2.42,1.95],[2.3,1.05],[-2.5,1.05]].map(p=>W(p[0],p[1],.42)),path=(()=>{const L=[];let d=0;for(let i=0;i<loop.length-1;i++){const l=loop[i].distanceTo(loop[i+1]);L.push([d,l,i]);d+=l}return u=>{let s=((u%1)+1)%1*d;const q=L.find(([a,l])=>s<=a+l+1e-9)||L.at(-1);return loop[q[2]].clone().lerp(loop[q[2]+1],(s-q[0])/q[1])}})();
 /** Yellow beads show the way the current goes. t: how far around they have moved. null puts them away. */
 H.flow=t=>{H.beadG.visible=t!==null;if(t!==null)H.beads.forEach((b,i)=>b.position.copy(path(i/20+t)));Rig.current?.rig.wake(200)};
 H.clean=c=>{st.dirt=1-c;st.joint=mix(FACTS.bad,FACTS.clean,Math.pow(c,.6));H.fresh()};
 H.sparkAt=n=>{H.spark.visible=!!n;if(n)H.spark.position.copy(H.at(n,.55));Rig.current?.rig.wake(200)};
 H.attach=rig=>{for(const o of [H.pr,H.pk,H.pair])rig.world.attach(o)};
 /** One known state. how: power, sw, cb, link, bad (joint), volts, dial 0 to 5, plug, red, black, pair, tiles, fuses, flags. */
 H.scene=(name,o={})=>{Object.assign(st,{power:o.power!==false,volts:o.volts??28,sw:o.sw!==false,cb:o.cb!==false,link:o.link!==false,joint:o.bad?FACTS.bad:FACTS.clean,dirt:o.bad?1:0,fault:o.fault||null,plug:o.plug||'jackV',show:o.show||null,fuse:null,red:null,black:null,leads:o.leads!==false});
  H.where=name;H.tiles.visible=!!o.tiles;H.fuses.visible=!!o.fuses;H.pair.visible=!!o.pair;H.pr.visible=H.pk.visible=!o.pair&&o.leads!==false;H.plugR.visible=H.plugK.visible=o.leads!==false;H.takeLink(o.link===false?1:0);H.knob.rotation.z=2.2-(st.volts/30)*4.4;H.flow(null);H.sparkAt(null);
  for(const n in H.flags){H.flags[n].g.visible=!!o.flags;if(o.flags)H.flags[n].set({v:o.flags[n],c:o.flags[n]==='0.0 V'?'#ff9a86':'#8df0b4'})}
  st.mode=DIAL[o.dial??2];H.dialG.rotation.z=(75-30*(o.dial??2))*PI/180;if(o.pair){H.pair.position.set(...(o.fuses?[2.55,TOP+1.15,1.7]:[1.2,TOP+.9,1.7]));H.pairAt(null)}else H.probes(o.red,o.black);H.fresh();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 supply:['Power supply','It makes a steady 28 volts for this circuit.'],supplyKnob:['Voltage knob','It sets how hard the supply pushes.'],supplyPower:['Power switch','It turns the whole supply on and off.'],panel:['Circuit panel','The printed lines show how the parts connect.'],
 cb1:['Circuit breaker CB1','It opens by itself when too much current flows.'],s1:['Switch S1','It opens and closes the circuit by hand.'],tb1:['Terminal block TB1','Two wires meet here on studs.'],link:['Link','A brass bar you can lift out to open the circuit.'],ds1:['Lamp DS1','It turns current into light and heat.'],
 ptA:['Point 1','The supply side of the breaker.'],ptB:['Point 2','Between the breaker and the switch.'],ptC:['Point 3','The lamp side of the switch.'],ptE:['Point 6','One side of the link.'],ptF:['Point 7','The other side of the link.'],ptG:['Point 8','Where current goes into the lamp.'],ptH:['Point 9','Where current comes out of the lamp.'],ptJ:['Point 10','The return to the supply.'],
 lugs:['Terminal lugs','Crimped rings that hold a wire on a stud.'],wireA:['Wire','From the switch to the terminal block.'],wireB:['Wire','From the terminal block to the link.'],supplyLeads:['Supply leads','Red is plus. Black is the return.'],
 meter:['Multimeter','One tool that measures volts, amps and ohms.'],dial:['Dial','It chooses what the meter measures.'],jackA:['10 A jack','For current up to 10 amps. Nothing else.'],jackmA:['mA jack','For small currents, in thousandths of an amp.'],jackCom:['COM jack','Common. The black lead lives here.'],jackV:['V ohm jack','For volts, ohms and continuity.'],
 plugRed:['Red plug','It moves to the jack that fits the job.'],plugBlack:['Black plug','It stays in COM.'],probeRed:['Red probe','Hold it behind the finger guard.'],probeBlack:['Black probe','Hold it behind the finger guard.'],probePair:['Both probes','They measure from one side of a part to the other.'],leadRed:['Red lead','It joins the red probe to the meter.'],leadBlack:['Black lead','It joins the black probe to the meter.'],
 tileCircuit:['Test the lamp circuit','The circuit you want to work on.'],tileKnown:['Test a known source','A source that you know is on.'],tileAgain:['Test the known source again','The same source, once more.'],
 fuseA:['Fuse A','A closed body. You cannot see the wire inside.'],fuseB:['Fuse B','A closed body. You cannot see the wire inside.'],fuseC:['Fuse C','A closed body. You cannot see the wire inside.'],fuses:['Fuse tray','Three fuses taken out of the circuit.'],
 flagA:['Reading at point 1','Measured to the return.'],flagB:['Reading at point 2','Measured to the return.'],flagC:['Reading at point 3','Measured to the return.'],flagG:['Reading at point 8','Measured to the return.']});
})();
