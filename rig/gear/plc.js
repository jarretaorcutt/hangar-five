/* The bench of the lesson "Read and fix ladder logic": a rail-mounted PLC on a panel, a screen with the live ladder, and a small conveyor with a photo eye, a stop gate, a camera, boxes and a gearmotor.
   Rig.Gear.plc() gives back {group, scene(name,how)} and a small working PLC. It reads its inputs, solves the rows on the screen and writes its outputs, and the machine obeys.
   A row is {in:[...],out:[kind,tag]}. In a row 'EYE' is XIC, '!EYE' is XIO, and [['START'],['MOTOR']] are branches side by side. Kinds: OTE, TON, CTU, RES.
   Tags, times and addresses belong to this training machine. The PLC is drawn larger than life so that its lights can be read.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,INS,text,live,bench}=Rig.Kit;
const Y0=TOP+.04,IN=['START','STOP','EYE','RESET'],OUT=['MOTOR','GATE','LAMP'],BZ=1.15,BY=.95,GX=1.36,EX=1.1,SPEED=1.2,LOOP=10.2,X0=-2.9,SHOWN=7.45;
const PZ=-2.1,PX=-1.15,CX={ps:-1.55,cpu:-.57,in:.47,out:1.53},PY=3.85,SX=4.05,SY=3.2,SW=4.7,RH=SW*.2;
const MAIN=[{in:[[['START'],['MOTOR']],'STOP'],out:['OTE','MOTOR']},{in:['EYE'],out:['TON','HOLD']},{in:['HOLD.DN'],out:['OTE','GATE']}];
const COUNT=[{in:['EYE'],out:['TON','HOLD']},{in:['EYE'],out:['CTU','COUNT']},{in:['COUNT.DN'],out:['OTE','LAMP']},{in:['RESET'],out:['RES','COUNT']}];
const PROG={main:MAIN,count:COUNT,
 bit:[{in:['EYE'],out:['OTE','A']},{in:['!EYE'],out:['OTE','B']}],
 stop:[{in:[[['START'],['MOTOR']],'STOP'],out:['OTE','MOTOR']},{in:[[['START'],['MOTOR']],'!STOP'],out:['OTE','MOTOR 2']}],
 open:[{in:['START','STOP'],out:['OTE','MOTOR'],gaps:true}],
 gates:[{in:['MOTOR','EYE'],out:['OTE','A']},{in:[[['MOTOR'],['EYE']]],out:['OTE','B']},{in:['MOTOR','!EYE'],out:['OTE','C']}],
 twice:[{in:['EYE'],out:['OTE','LAMP']},{in:['EYE'],out:['TON','HOLD']},{in:['RESET'],out:['OTE','LAMP']}],
 bits:[{in:['HOLD.EN'],out:['OTE','A']},{in:['HOLD.TT'],out:['OTE','B']},{in:['HOLD.DN'],out:['OTE','C']}],
 wait:[{in:['EYE'],out:['TON','HOLD']},{in:['HOLD.DN','!COUNT.DN'],out:['OTE','GATE']},{in:['EYE'],out:['CTU','COUNT']},{in:['RESET'],out:['RES','COUNT']}]};

G.plc=()=>{
 const H={},keep=p=>(p.group.userData.keep=true,p),gray=['plastic',{color:'#c9cfd1',rough:.5}],dark=['plastic',{color:'#22292e',rough:.45}],black=['plastic',{color:'#15181b',rough:.42}],alu=['aluminum',{color:'#c6ccd0',rough:.4}],zinc=['galv',{}],blue=INS('blue');
 const glowing=(c,off)=>{const m=new T.MeshStandardMaterial({color:off,emissive:new T.Color(c),emissiveIntensity:0,roughness:.3});return m};
 const L={eye:glowing('#ffb020','#6d5a35'),lamp:glowing('#ffae1c','#b67a1c'),beam:new T.MeshBasicMaterial({color:'#ff3b2f',transparent:true,opacity:.5,depthWrite:false})};
 const S={};

 H.group=Rig.gear((k,part)=>{
  bench(part);
  /* ---- the panel ---- */
  const P=part('plPanel',PX,Y0,PZ);P.box(['powder',{color:'#e6e8e4'}],4.7,4.1,.08,0,3.05,-.05,{r:.03});for(const x of [-2.2,2.2]){P.box(['powder',{color:'#4a555d'}],.14,5.05,.14,x,2.55,-.18,{r:.03});P.box(['powder',{color:'#4a555d'}],.18,.08,1.1,x,.04,-.1,{r:.03})}
  for(const x of [-2.22,2.22])for(const y of [1.14,4.96])P.cyl('steel',.05,.05,x,y,.01,{axis:'z',seg:14,bevel:.012});
  const rail=y=>{P.box(zinc,4.4,.3,.03,0,y,.03,{r:.005});for(const s of [-1,1]){P.box(zinc,4.4,.03,.09,0,y+s*.14,.07,{r:.005});P.box(zinc,4.4,.07,.02,0,y+s*.17,.115,{r:.005})}for(let i=0;i<9;i++)P.box(black,.16,.06,.012,-1.9+i*.475,y,.048,{r:.005})};rail(PY);rail(1.85);
  const duct=y=>{P.box(gray,4.5,.3,.42,0,y,.21,{r:.02});for(let i=0;i<22;i++)for(const s of [-1,1])P.box(['plastic',{color:'#a9b1b4'}],.06,.05,.36,-2.15+i*.205,y+s*.135,.22,{r:.008,s:1})};duct(2.62);
  P.print(Rig.print(900,60,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'PANEL H5-PLC1',8,h/2,34,'#24323a',{w:800});text(g,'Designed by J. A. Orcutt',w-8,h/2,28,'#4a5860',{a:'right'})},{transparent:true}),4.3,.287,0,2.62,.424);
  /* ---- the PLC ---- */
  const card=(n,x,w,c)=>{const q=keep(part(n,PX+x,Y0+PY,PZ+.12));q.box(gray,w,1.94,.74,0,0,.4,{r:.045});q.box(dark,w-.06,1.86,.06,0,0,.785,{r:.03});for(let i=0;i<7;i++)for(const s of [-1,1])q.box(['plastic',{color:'#878f92'}],w-.24,.02,.035,0,s*.97,.2+i*.07,{r:.006,s:1});q.box(gray,.26,.1,.1,0,1.0,.72,{r:.03});return q};
  const face=(q,w,h,y,draw)=>{const f=live(Math.round(w*420),Math.round(h*420),draw,{glow:.85});q.print(f.m,w,h,0,y,.818);return f};
  const led=(g,x,y,on,c)=>{g.fillStyle=on?c:'#2c3a37';g.beginPath();g.roundRect(x-17,y-13,34,26,6);g.fill();if(on){g.fillStyle='#ffffffb0';g.beginPath();g.roundRect(x-9,y-7,18,8,4);g.fill()}};
  const terms=(q,w,n,names)=>{q.box(['plastic',{color:'#2d6b4a',rough:.45}],w-.1,.7,.26,0,-.55,.92,{r:.02});for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w-.2)/n;q.cyl(black,.062,.012,x,-.44,1.051,{axis:'z',seg:18,bevel:.002});q.cyl('steel',.05,.02,x,-.44,1.057,{axis:'z',seg:16,bevel:.006});q.box(black,.075,.013,.008,x,-.44,1.069,{r:.002});q.box(black,.1,.12,.012,x,-.74,1.05,{r:.01})}
   q.print(Rig.print(420,60,(g,W,h)=>{g.clearRect(0,0,W,h);names.forEach((t,i)=>text(g,t,W/2+(i-(n-1)/2)*W/n,h/2,42,'#f2f6f3',{a:'center',w:800}))},{transparent:true}),w-.2,(w-.2)/7,0,-.29,1.052)};
  {const q=card('plPs',CX.ps,.9);const f=face(q,.76,.62,.52,(g,w,h)=>{g.fillStyle='#161d21';g.fillRect(0,0,w,h);text(g,'POWER',w/2,46,46,'#e9eff1',{a:'center',w:800});text(g,'24 V DC',w/2,104,42,'#a9bac2',{a:'center'});led(g,58,190,true,'#37e283');text(g,'DC OK',96,192,42,'#e9eff1',{w:800})});terms(q,.9,3,['L','N','G'])}
  let cpuF;{const q=card('plCpu',CX.cpu,.98);cpuF=face(q,.84,.86,.4,(g,w,h,s)=>{g.fillStyle='#161d21';g.fillRect(0,0,w,h);text(g,'CPU',22,46,50,'#e9eff1',{w:800});text(g,'H5',w-20,46,40,'#7f949e',{a:'right',w:800});[['RUN',true,'#37e283'],['FORCE',s.f,'#ffb020'],['FAULT',false,'#ff4b3a']].forEach(([t,on,c],i)=>{led(g,48,124+i*78,on,c);text(g,t,88,126+i*78,46,on?'#ffffff':'#93a5ad',{w:800})})});
   q.cyl(alu,.13,.07,-.2,-.32,.83,{axis:'z',seg:30,bevel:.015});q.box(['steel',{}],.05,.2,.05,-.2,-.32,.88,{r:.012});q.print(Rig.print(300,110,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'RUN',10,30,38,'#fff',{w:800});text(g,'PROG',10,80,38,'#aebcc3',{w:800})},{transparent:true}),.42,.154,.18,-.32,.819);
   for(const y of [-.6,-.8]){q.box(black,.34,.16,.03,.1,y,.81,{r:.01});q.box(['brass',{}],.2,.04,.01,.1,y+.03,.823,{r:.003})}q.wire(['rubber',{color:'#2f62b5'}],[V(.1,-.6,.83),V(.1,-.62,1.05),V(.16,-.95,1.05),V(.2,-1.15,.55),V(.2,-1.22,.3)],.035,{seg:8})}
  const io=(n,x,title,names,c)=>{const q=card(n,x,1.02);const f=face(q,.9,.86,.4,(g,w,h,s)=>{g.fillStyle='#161d21';g.fillRect(0,0,w,h);text(g,title,14,34,38,'#e9eff1',{w:800});for(let i=0;i<4;i++){const y=98+i*70,on=s.b?.[i]===true;if(s.b?.[i]==='?')text(g,'?',34,y+2,46,'#ffd35c',{a:'center',w:800});else led(g,34,y,on,c);text(g,String(i),62,y+2,42,on?'#fff':'#93a5ad',{w:800});text(g,names[i]||'',96,y+2,44,on?'#ffffff':'#a4b4bc',{w:800});led(g,w-26,y,false,c)}});return[q,f]};
  const [qi,inF]=io('plIn',CX.in,'INPUT 24 V',IN,'#ffb020'),[qo,outF]=io('plOut',CX.out,'OUTPUT 24 V',OUT,'#ff8a1e');terms(qi,1.02,5,['0','1','2','3','C']);terms(qo,1.02,5,['0','1','2','3','C']);
  const tx=i=>(i-2)*.82/5;H.term=(c,i)=>[PX+CX[c]+tx(i),Y0+PY-.44,PZ+.12+1.07];
  /* wires from the terminals to the duct */
  const drop=(p,c,i,col)=>{const x=PX+CX[c]+tx(i),y=Y0+PY,z=PZ+.12;p.wire(INS(col),[V(x,y-.7,z+1.03),V(x,y-.82,z+1.12),V(x+.01,y-1.02,z+.95),V(x+.02,y-1.16,z+.45),V(x+.02,y-1.22,z+.2)],.03,{seg:7})};
  const W=part('plWires');for(const i of [0,3])drop(W,'in',i,'blue');drop(W,'in',4,'white');for(const i of [0,1,2])drop(W,'out',i,'blue');drop(W,'out',4,'white');for(const [i,c] of [[0,'black'],[1,'white'],[2,'green']]){const x=PX+CX.ps+(i-1)*.7/3;W.wire(INS(c),[V(x,Y0+PY-.7,PZ+1.15),V(x,Y0+PY-.84,PZ+1.22),V(x,Y0+PY-1.05,PZ+1),V(x,Y0+PY-1.2,PZ+.35)],.03,{seg:7})}
  H.w={};for(const [n,i] of [['Stop',1],['Eye',2]]){const p=keep(part('plWire'+n)),on=keep(p.at()),off=keep(p.at()),x=PX+CX.in+tx(i),y=Y0+PY,z=PZ+.12;drop(on,'in',i,'blue');off.wire(blue,[V(x+.02,y-1.22,z+.2),V(x+.04,y-1.1,z+.7),V(x+.09,y-.98,z+1.2),V(x+.1,y-.86,z+1.42)],.03,{seg:7});off.cyl('copper',.018,.1,x+.105,y-.8,z+1.47,{rot:[.45,0,0],seg:8,bevel:.004});H.w[n]=[on.group,off.group]}
  /* ---- lower rail: contactor, terminal blocks, disconnect ---- */
  {const q=keep(part('plKm',PX-1.75,Y0+1.85,PZ+.12));q.box(['plastic',{color:'#dfe3e2'}],.8,.98,.7,0,0,.36,{r:.03});q.box(dark,.8,.56,.3,0,0,.82,{r:.03});for(const s of [-1,1])for(let i=0;i<3;i++){q.box(black,.2,.17,.03,-.25+i*.25,s*.38,.715,{r:.01});q.cyl('steel',.055,.03,-.25+i*.25,s*.38,.735,{axis:'z',seg:14,bevel:.008})}const pl=keep(q.at(0,.02,.98));pl.box(['plastic',{color:'#e2562c'}],.24,.2,.12,0,0,0,{r:.02});H.plunger=pl.group;q.box(black,.32,.28,.02,0,.02,.968,{r:.02});q.print(Rig.print(300,60,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'KM1  MOTOR',w/2,h/2,38,'#fff',{a:'center',w:800})},{transparent:true}),.72,.144,0,-.19,.974)}
  {const q=part('plTerms',PX+1.15,Y0+1.85,PZ+.12);for(let i=0;i<11;i++){q.box(['plastic',{color:i>8?'#3d8f57':i>6?'#3c67ad':'#b9bfbd'}],.125,.62,.46,-.68+i*.135,0,.24,{r:.012,s:1});for(const s of [-1,1])q.cyl('steel',.034,.02,-.68+i*.135,s*.17,.475,{axis:'z',seg:10,bevel:.005})}for(let i=0;i<9;i++)q.wire(INS(i>6?'white':'blue'),[V(-.68+i*.135,.32,.3),V(-.68+i*.135,.5,.42),V(-.68+i*.135,.66,.3)],.024,{seg:6})}
  {const q=part('plDisc',PX-.45,Y0+1.85,PZ+.12);q.box(['plastic',{color:'#e9c51f',rough:.45}],1.1,1.1,.5,0,0,.25,{r:.05});q.print(Rig.print(520,520,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'I ON',w/2,46,54,'#15181b',{a:'center',w:800});text(g,'O',36,h/2-6,60,'#15181b',{w:800});text(g,'MOTOR POWER',w/2,h-30,44,'#15181b',{a:'center',w:800})},{transparent:true}),1.04,1.04,0,0,.504);
   q.cyl(['plastic',{color:'#c01f1f'}],.33,.1,0,0,.55,{axis:'z',seg:40,bevel:.02});const h=keep(q.at(0,0,.62));h.box(['plastic',{color:'#d3262a'}],.17,.66,.16,0,0,.04,{r:.05});h.box(['paint',{color:'#fff'}],.04,.2,.01,0,.2,.123,{r:.003});H.handle=h.group}
  {const q=keep(part('plLock'));q.box(['paint',{color:'#c9252b'}],.34,.36,.17,0,-.2,0,{r:.04});q.wire('steel',[V(-.1,-.04,0),V(-.1,.14,0),V(-.05,.22,0),V(.05,.22,0),V(.1,.14,0),V(.1,-.04,0)],.03,{seg:10});q.print(Rig.print(200,150,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);text(g,'DANGER',w/2,34,40,'#c9252b',{a:'center',w:800});text(g,'MY LOCK',w/2,78,36,'#15181b',{a:'center',w:800});text(g,'KEEP OFF',w/2,118,34,'#15181b',{a:'center'})}),.27,.2,0,-.2,.088);H.lock=q.group}

  /* ---- the screen ---- */
  const D=part('plScreen',SX,Y0+SY,PZ);D.box(dark,SW+.3,4*RH+.68,.16,0,0,0,{r:.06});D.box(black,SW+.08,4*RH+.44,.02,0,0,.085,{r:.01});D.box(['powder',{color:'#4a555d'}],.5,1.4,.12,0,-1.7,-.16,{r:.03});D.box(['powder',{color:'#4a555d'}],2.2,.07,1.1,0,-SY+.035,-.05,{r:.03});D.box(['powder',{color:'#4a555d'}],.3,1.9,.1,0,-2.2,-.2,{r:.03});
  const head=live(1300,92,(g,w,h,s)=>{g.fillStyle='#17303d';g.fillRect(0,0,w,h);text(g,s.t||'LADDER, LIVE',24,h/2+2,46,'#e9f3f6',{w:800});text(g,s.f?'FORCES ON':s.r||'RUN',w-24,h/2+2,46,s.f?'#ffb84a':'#49e494',{a:'right',w:800});if(!s.t&&!s.r)text(g,'Designed by J. A. Orcutt',w/2+40,h/2+3,30,'#7f9aa6',{a:'center'})},{glow:.7});const HH=SW*92/1300;D.print(head.m,SW,HH,0,2*RH+.005,.098);
  H.row=[];for(let i=0;i<4;i++){const y=2*RH-HH/2-RH*(i+.5),p=keep(part('plRow'+(i+1),SX,Y0+SY+y,PZ+.098)),f=live(1300,260,(g,w,h,s)=>paint(g,w,h,s,i),{glow:.8});p.print(f.m,SW,RH-.012,0,0,0);H.row.push(f)}
  /** Where a place on row r lies: x and y in dots of its picture. */
  H.dot=(r,x,y)=>[SX+(x/1300-.5)*SW,Y0+SY+2*RH-HH/2-RH*(r+y/260),PZ+.15];
  const tile=keep(part('plTile'));tile.box(['plastic',{color:'#f3b52c',rough:.4}],.86,.42,.05,0,0,0,{r:.04});tile.print(Rig.print(430,210,(g,w,h)=>{g.fillStyle='#fff6dc';g.fillRect(8,8,w-16,h-16);text(g,'MOTOR',w/2,50,54,'#16212b',{a:'center',w:800});g.strokeStyle='#16212b';g.lineWidth=12;for(const [a,b,c,d] of [[40,140,180,140],[250,140,390,140],[180,100,180,180],[250,100,250,180]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}}),.82,.4,0,0,.027);H.tile=tile.group;

  /* ---- the conveyor ---- */
  const C=part('plBelt',0,Y0,BZ),run=8.7,mid=.8;for(const s of [-1,1]){C.box(alu,run,.3,.09,mid,BY-.12,s*.62,{r:.02});C.box(['aluminum',{color:'#8d969c'}],run,.04,.02,mid,BY-.12,s*.668,{r:.006});C.box(alu,run-.6,.05,.05,mid,BY+.24,s*.68,{r:.015});for(let i=0;i<6;i++){if(Math.abs(-2.6+i*1.4-1.6)<.5)continue;C.box('steel',.05,.36,.03,-2.6+i*1.4,BY+.1,s*.705,{r:.01})}}
  C.box(['rubber',{color:'#27493f'}],run-.3,.045,1.1,mid,BY-.02,0,{r:.01});C.box(['rubber',{color:'#1f3a33'}],run-.3,.04,1.1,mid,BY-.26,0,{r:.01});C.box(zinc,run-.5,.03,1.1,mid,BY-.07,0,{r:.01});
  for(const x of [-2.6,.6,4])for(const s of [-1,1]){C.box(alu,.13,.66,.13,x,.34,s*.55,{r:.02});C.cyl('rubber',.1,.05,x,.025,s*.55)}for(const x of [-2.6,.6,4])C.box(alu,.1,.1,1,x,.3,0,{r:.015});
  H.rollers=[];for(const x of [mid-run/2+.14,mid+run/2-.14]){const r=keep(C.at(x,BY-.14,0));r.cyl('steel',.14,1.2,0,0,0,{axis:'z',seg:28,bevel:.01});r.cyl('steel',.05,1.42,0,0,0,{axis:'z',seg:14,bevel:.008});r.box(['paint',{color:'#e8b62a'}],.03,.1,.012,0,.05,.602,{r:.003});H.rollers.push(r.group)}
  const st=keep(C.at(0,BY+.006,0));for(let i=0;i<8;i++)st.box(['paint',{color:'#d8c46a'}],.05,.006,1.08,mid-run/2+.35+i,0,0,{r:.002});H.stripes=st.group;
  for(const [x,n] of [[-2.9,0],[4.55,1]]){const q=C.at(x,BY,0);for(const s of [-1,1])q.box(['powder',{color:'#e0b01f'}],1.24,1.15,.05,0,.5,s*.76,{r:.02});q.box(['powder',{color:'#e0b01f'}],1.24,.05,1.57,0,1.08,0,{r:.02});q.box(['powder',{color:'#20272b'}],.03,1.02,1.45,n?.6:-.6,.55,0,{r:.01});const e=n?-.62:.62;for(let i=0;i<9;i++)q.box(['rubber',{color:'#30383d'}],.015,.26,.15,e*.98,.92,-.64+i*.16,{r:.005})}
  /* the gearmotor on the drive end */
  {const q=part('plMotor',4.98,Y0+BY-.14,BZ+1);const m=['powder',{color:'#2f5f8c'}];q.box(m,.5,.6,.44,0,-.05,0,{r:.07});q.cyl(m,.24,.14,0,0,-.26,{axis:'z',seg:32,bevel:.03});for(const x of [-.18,.18])for(const y of [-.26,.16])q.cyl('steel',.035,.03,x,y,.23,{axis:'z',seg:10,bevel:.006});q.cyl(m,.29,.08,.3,-.05,0,{axis:'x',seg:36,bevel:.02});q.cyl(m,.23,.75,.7,-.05,0,{axis:'x',seg:36,bevel:.02});for(let i=0;i<18;i++){const a=i/18*2*PI;q.box(m,.62,.06,.018,.68,-.05+Math.cos(a)*.25,Math.sin(a)*.25,{r:.004,s:1,rot:[a,0,0]})}q.cyl(['powder',{color:'#254b6f'}],.28,.24,1.17,-.05,0,{axis:'x',seg:36,bevel:.05});q.box(m,.32,.17,.28,.62,.27,0,{r:.03});q.print(Rig.print(300,150,(g,w,h)=>{g.fillStyle='#d5dadc';g.fillRect(0,0,w,h);text(g,'GEARMOTOR',w/2,36,38,'#16212b',{a:'center',w:800});text(g,'H5-GM1',w/2,80,34,'#16212b',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,122,23,'#33444e',{a:'center'})}),.42,.21,0,-.08,.223)}
  /* the stop gate */
  {const q=part('plGate',GX,Y0,BZ);for(const s of [-1,1]){q.box(alu,.12,2.9,.12,0,1.45,s*.82,{r:.015});q.box(alu,.3,.05,.3,0,.025,s*.82,{r:.01})}q.box(alu,.14,.14,1.76,0,2.86,0,{r:.015});q.cyl(alu,.15,.8,0,3.36,0,{seg:30,bevel:.02});for(const y of [2.98,3.74])q.box(['aluminum',{color:'#3a444b'}],.34,.1,.34,0,y,0,{r:.02});for(const y of [3.1,3.6]){q.cyl(['brass',{}],.045,.1,.19,y,0,{axis:'x',seg:12,bevel:.008});q.wire(['plastic',{color:'#3b78c4'}],[V(.23,y,0),V(.42,y,-.1),V(.4,y-.5,-.7),V(.2,2.5,-.82),V(.1,1.2,-.9)],.03,{seg:7})}
   const b=keep(q.at(0,0,0));b.cyl('chrome',.045,1.2,0,.85,0,{seg:18,bevel:.008});b.box(['powder',{color:'#d8542a'}],.06,.5,.92,0,0,0,{r:.015});b.box('steel',.16,.12,.2,0,.28,0,{r:.02});b.box(['rubber',{color:'#1b2023'}],.03,.36,.8,-.045,0,0,{r:.01});H.blade=b.group}
  {const q=part('plCam',GX-.62,Y0+2.72,BZ);q.box(alu,.6,.07,.07,.3,.13,0,{r:.01});q.box(['aluminum',{color:'#30383e'}],.28,.34,.28,0,0,0,{r:.03});q.cyl(black,.1,.16,0,-.24,0,{seg:26,bevel:.02});q.cyl(['glass',{color:'#7fa6c8',clear:.6}],.075,.02,0,-.322,0,{seg:22,bevel:.004});q.print(Rig.print(120,60,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'CAM 1',w/2,h/2,34,'#fff',{a:'center',w:800})},{transparent:true}),.24,.12,0,.02,.142)}
  /* the photo eye */
  {const q=part('plEye',EX,Y0+BY+.38,BZ+.95);q.box(['plastic',{color:'#d9a514',rough:.4}],.17,.42,.27,0,0,0,{r:.03});q.box(black,.13,.28,.02,0,.02,-.14,{r:.01});q.cyl(['glass',{color:'#c33',clear:.7}],.048,.02,0,.07,-.15,{axis:'z',seg:16,bevel:.004});q.box(L.eye,.1,.05,.1,0,.222,.05,{r:.02});q.box(zinc,.05,.7,.16,0,-.5,.02,{r:.01});q.box(zinc,.05,.05,.34,0,-.83,-.12,{r:.01});q.wire(['rubber',{color:'#20262a'}],[V(0,-.2,.1),V(0,-.36,.2),V(-.1,-.9,.25),V(-.4,-1.3,.1)],.032,{seg:7});
   const r=k.part('plMirror',EX,Y0+BY+.45,BZ-.78);r.box(black,.24,.3,.05,0,0,0,{r:.02});r.box(['plastic',{color:'#d8343a',rough:.2}],.2,.26,.02,0,0,.028,{r:.01});r.box(zinc,.05,.6,.05,0,-.4,-.04,{r:.01});
   const b=keep(part('plBeam',EX,Y0+BY+.45,BZ));b.cyl(L.beam,.018,1,0,0,0,{axis:'z',seg:10,bevel:.001});H.beam=b.group}
  /* boxes */
  H.boxes=[0,1].map(i=>{const b=keep(part('plBox'+(i+1),0,Y0+BY+.38,BZ));b.box(['paper',{color:'#b98a58'}],1,.75,.86,0,0,0,{r:.015});b.box(['plastic',{color:'#d9bd86',rough:.3}],1.004,.006,.13,0,.377,0,{r:.001});for(const s of [-1,1])b.box(['plastic',{color:'#d9bd86',rough:.3}],.006,.2,.13,s*.502,.28,0,{r:.001});b.print(Rig.print(320,220,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);text(g,'BOX '+(i+1),20,42,48,'#16212b',{w:800});text(g,'H5 TRAINING',20,92,32,'#16212b');for(let j=0;j<34;j++){g.fillStyle='#16212b';g.fillRect(20+j*8,120,(j*7%5>2?5:2),60)}text(g,'Designed by J. A. Orcutt',20,202,20,'#16212b')}),.44,.3,.18,.02,.434);return b.group});

  /* ---- the buttons ---- */
  const B=part('plStation',2.85,Y0+.42,2.62,[-.5,0,0]);B.box(['powder',{color:'#cdd2d1'}],2.75,.86,.42,0,0,0,{r:.06});B.box(['powder',{color:'#cdd2d1'}],2.4,.5,.5,0,-.2,-.25,{r:.04});for(const x of [-1.28,1.28])for(const y of [-.34,.34])B.cyl('steel',.03,.02,x,y,.215,{axis:'z',seg:10,bevel:.005});
  H.caps={};for(const [n,x,c,t] of [['plBtnStart',-.98,'#1f9a4c','START'],['plBtnStop',-.33,'#cf2328','STOP'],['plBtnReset',.33,'#2a63c0','RESET'],['plLamp',.98,null,'3 DONE']]){const q=B.part(n,x,.08,.21);q.box(['aluminum',{color:'#262d31'}],.56,.66,.02,0,-.02,.005,{r:.03});q.print(Rig.print(240,80,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,t,w/2,h/2,n==='plLamp'?52:58,'#fff',{a:'center',w:800})},{transparent:true}),.5,.167,0,-.255,.017);q.sleeve(['chrome',{color:'#c9ced1',rough:.22}],.21,.17,.07,0,.07,.045,{axis:'z',seg:36,bevel:.012});
   if(c){const p=keep(q.at(0,.07,.06));p.cyl(['plastic',{color:c,rough:.35}],.165,n==='plBtnStop'?.17:.1,0,0,n==='plBtnStop'?.05:.02,{axis:'z',seg:36,bevel:.025});H.caps[t]=p.group}else q.lathe(L.lamp,[[0,.17],[.12,.14,.05],[.165,.02,.02],[.165,0],[0,0]],0,.07,.06,{seg:32,rot:[PI/2,0,0]})}
  B.print(Rig.print(420,40,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'Designed by J. A. Orcutt',w/2,h/2,28,'#33444e',{a:'center'})},{transparent:true}),.9,.086,.9,-.385,.213);
  /* cables on the bench */
  const Q=part('plCables');Q.wire(['rubber',{color:'#2a3136'}],[V(1.5,Y0+.3,2.5),V(1.1,Y0+.06,2.4),V(.2,Y0+.05,2.3),V(-.3,Y0+.05,1.2),V(-.2,Y0+.05,-.6),V(0,Y0+.05,-1.6),V(.02,Y0+.5,-1.95),V(.02,Y0+1.6,-1.8)],.055,{seg:8});Q.wire(['rubber',{color:'#20262a'}],[V(.7,Y0+.08,BZ+1.05),V(0,Y0+.05,1.9),V(-.05,Y0+.05,1),V(.05,Y0+.05,-.6),V(.18,Y0+.05,-1.6),V(.2,Y0+.5,-1.95),V(.2,Y0+1.6,-1.8)],.035,{seg:8});Q.wire(['rubber',{color:'#e07a22'}],[V(5.6,Y0+1.0,BZ+1),V(5.7,Y0+1.1,BZ+.75),V(5.75,Y0+.1,.6),V(5.2,Y0+.06,-.6),V(2,Y0+.06,-.9),V(-1.9,Y0+.06,-1),V(-2.7,Y0+.06,-1.6),V(-2.9,Y0+.6,-1.9),V(-2.9,Y0+1.4,-1.7)],.06,{seg:8});

  H.faces={cpu:cpuF,in:inF,out:outF,head};

  /* ---- the meter ---- */
  const M=keep(part('plMeter',.15,Y0+.02,2.45,[-.6,.1,0]));H.meter=M.group;M.box(['rubber',{color:'#d9a11f',rough:.62}],.95,1.6,.32,0,.8,0,{r:.1,s:4});M.box(['plastic',{color:'#2a3036',rough:.5}],.81,1.46,.06,0,.8,.15,{r:.06,s:4});M.box(black,.5,.9,.04,0,.55,-.34,{r:.02,rot:[.5,0,0]});
  const lcd=live(460,230,(g,w,h,q)=>{g.fillStyle='#b9c7ae';g.fillRect(0,0,w,h);text(g,q.v??'',w*.78,h*.58,130,'#141a14',{a:'right',w:800});text(g,'V',w*.81,h*.66,70,'#141a14',{w:800});text(g,'DC',20,34,38,'#141a14',{w:800})},{glow:.16});M.print(lcd.m,.72,.36,0,1.26,.183);H.lcd=v=>lcd.set({v});
  M.cyl(['plastic',{color:'#454e55'}],.2,.08,0,.66,.2,{axis:'z',seg:36,bevel:.02});M.box(['plastic',{color:'#5a646b'}],.09,.36,.08,0,.66,.25,{r:.03,rot:[0,0,.6]});for(const [x,c] of [[-.02,'#1b1d20'],[.24,'#c8282b']]){M.cyl(['plastic',{color:c}],.06,.2,x,.24,.27,{axis:'z',seg:18,bevel:.015})}
  {const q=keep(part('plProbe'));q.lathe(['chrome',{color:'#c9ced1',rough:.22}],[[0,.22],[.012,.17,.01],[.012,0],[0,0]],0,0,0,{seg:12,rot:[-PI/2,0,0]});const c=['plastic',{color:'#c8282b'}];q.cyl(c,.028,.12,0,0,.25,{axis:'z',seg:14,bevel:.01});q.cyl(c,.065,.03,0,0,.31,{axis:'z',seg:24,bevel:.01});q.cyl(c,.043,.5,0,0,.56,{axis:'z',seg:18,bevel:.02});H.probe=q.group}
  const lead=(n,c)=>{const q=keep(part(n));q.tube(['rubber',{color:c,rough:.5}],[V(0,0,0),V(0,1,0)],.03,{soft:true,seg:7});return q.group};H.red=lead('plLeadR','#c8282b');H.blk=lead('plLeadK','#24272b');
 },{scale:1});

 /* ---------- drawing a row ---------- */
 const LIVE='#3be38f',DEAD='#6e8794',INK='#e9f3f6',SLOT=[215,475,735];
 function paint(g,w,h,s,i){
  g.fillStyle=s.at?'#16323a':'#0d1a21';g.fillRect(0,0,w,h);if(!s.r)return;g.fillStyle='#22343d';g.fillRect(0,h-3,w,3);if(s.at){g.fillStyle='#ffb84a';g.fillRect(0,0,12,h)}
  text(g,String(i+1),20,82,44,'#8fa8b3',{w:800});const line=(a,b,c,d,on)=>{on=on&&!s.cover;g.strokeStyle=on?LIVE:DEAD;g.lineWidth=on?9:5;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
  line(70,8,70,h-10,true);line(1262,8,1262,h-10,false);
  const con=(e,x,y,on)=>{const t=e.replace('!','');if(on&&!s.cover){g.fillStyle='#1f7d53';g.fillRect(x-28,y-24,56,48)}line(x-30,y-27,x-30,y+27,on);line(x+30,y-27,x+30,y+27,on);if(e[0]==='!')line(x-42,y+28,x+42,y-28,on);text(g,t,x,y-51,41,INK,{a:'center',w:800})};
  let x=70,p=true,n=0;for(const e of s.r.in){const c=SLOT[n++],y=80;if(typeof e==='string'){const on=s.v[e];line(x,y,c-30,y,p);con(e,c,y,on);p=p&&on;x=c+30}
   else{const a=c-105,b=c+105;line(x,y,a,y,p);let any=false;e.forEach(([t],j)=>{const Y=y+j*133,on=s.v[t];if(j)line(a,y,a,Y,p);line(a,Y,c-30,Y,p);con(t,c,Y,on);line(c+30,Y,b,Y,p&&on);any=any||on});p=p&&any;line(b,y,b,y+133,p);x=b}}
  const [k,t]=s.r.out;if(k==='OTE'||k==='RES'){const c=1120,on=p&&!s.cover;line(x,80,c-44,80,p);if(on){g.fillStyle='#1f7d53';g.beginPath();g.arc(c,80,34,0,7);g.fill()}g.strokeStyle=on?LIVE:DEAD;g.lineWidth=on?10:6;for(const d of [0,PI]){g.beginPath();g.arc(c,80,40,d-1,d+1);g.stroke()}if(k==='RES')text(g,'RES',c,82,34,INK,{a:'center',w:800});line(c+44,80,1262,80,p);text(g,t,c,22,41,INK,{a:'center',w:800});if(s.force!==undefined){g.fillStyle='#ffb84a';g.beginPath();g.roundRect(c-75,142,150,62,10);g.fill();text(g,'F = '+s.force,c,174,44,'#1c1606',{a:'center',w:800})}}
  else{const a=730;line(x,80,a,80,p);g.fillStyle=p?'#173d33':'#152832';g.strokeStyle=p?LIVE:DEAD;g.lineWidth=5;g.beginPath();g.roundRect(a,14,490,h-34,12);g.fill();g.stroke();line(1220,80,1262,80,p);const u=k==='TON'?' s':'',f=v=>k==='TON'?v.toFixed(1):String(v);text(g,k+'  '+t,a+22,52,44,INK,{w:800});text(g,'PRE  '+f(s.b.pre)+u,a+22,118,46,'#b9cdd6',{w:700});text(g,'ACC  '+(s.b.acc==='?'?'?':f(s.b.acc)+u),a+22,186,50,'#ffd35c',{w:800});(k==='TON'?['EN','TT','DN']:['CU','DN']).forEach((q,j)=>{const y=54+j*64,on=s.b[q.toLowerCase()];g.fillStyle=on?'#1f9d63':'#22353f';g.beginPath();g.roundRect(a+372,y-26,100,52,8);g.fill();text(g,q,a+422,y+2,40,on?'#fff':'#8299a4',{a:'center',w:800})})}
  if(s.r.gaps){g.setLineDash([14,12]);g.strokeStyle='#f3b52c';g.lineWidth=5;for(const [X,Y] of H.GAPS){g.strokeRect(X-112,Y-46,224,92)}g.setLineDash([])}}
 H.GAPS=[[SLOT[0],213],[SLOT[1],213],[800,80]];

 /* ---------- the small PLC ---------- */
 const val=e=>{const n=e[0]==='!',t=n?e.slice(1):e,[a,b]=t.split('.');const v=b?!!S[a][b.toLowerCase()]:IN.includes(t)?!!S.I[t]:!!S.b[t];return n?!v:v};
 const power=r=>r.in.every(e=>typeof e==='string'?val(e):e.some(([t])=>val(t)));
 const blocked=()=>H.boxes.some(b=>b.visible&&Math.abs(b.position.x-EX)<.5);
 H.S=S;
 H.inputs=()=>{S.sees=blocked();S.I={START:S.btn.START,STOP:!S.btn.STOP&&S.stopWire,EYE:S.sees&&S.eyeWire,RESET:S.btn.RESET}};
 H.solve=(dt=0,only)=>{S.prog.forEach((r,i)=>{if(only!==undefined&&i!==only)return;const p=power(r),[k,t]=r.out;if(k==='OTE')S.b[t]=p;else if(k==='RES'){if(p)Object.assign(S[t],{acc:0,dn:false})}else if(k==='CTU'){const c=S[t];if(p&&!c.cu)c.acc++;c.cu=p;c.dn=c.acc>=c.pre}else{const m=S[t];if(p){m.acc=Math.min(m.pre,m.acc+dt);if(m.pre-m.acc<1e-6)m.acc=m.pre}else m.acc=0;m.en=p;m.dn=p&&m.acc>=m.pre;m.tt=p&&!m.dn}});if(only===undefined){if(S.hand)Object.assign(S.HOLD,S.hand);else if(!S.prog.some(r=>r.out[1]==='HOLD')){const m=S.HOLD,p=val('EYE');m.acc=p?Math.min(m.pre,m.acc+dt):0;m.dn=p&&m.acc>=m.pre-1e-6}if(!S.prog.some(r=>r.out[1]==='GATE'))S.b.GATE=!!S.HOLD.dn}};
 H.outputs=()=>{S.O={};for(const t of OUT)S.O[t]=t in S.force?!!S.force[t]:!!S.b[t]};
 H.machine=dt=>{S.km=S.O.MOTOR&&!S.dead;S.moves=S.km&&S.disc;const v=S.moves?SPEED*dt:0;S.lift=clamp(S.lift+(S.O.GATE?1.6:-1.35)*dt,0,1);S.roll+=v;
  if(v)S.p.forEach((p,i)=>{let q=p+v;const x=X0+q,o=S.p[1-i],gap=((o-p)%LOOP+LOOP)%LOOP;if(X0+p+.5<=GX-.05&&x+.5>GX-.05&&S.lift<.8)q=GX-.05-.5-X0;if(gap-v<1.08&&gap>0)q=p;S.p[i]=(q%LOOP+LOOP)%LOOP});place()};
 const place=()=>{H.boxes.forEach((b,i)=>{b.visible=!S.none&&S.p[i]<SHOWN;b.position.x=X0+S.p[i]});H.blade.position.y=mix(BY+.33,BY+1.36,Rig.Kit.smooth(S.lift));H.stripes.position.x=S.roll%1;for(const r of H.rollers)r.rotation.z=-S.roll/.14};
 let old={};const once=(k,f,s)=>{const j=JSON.stringify(s);if(old[k]!==j){old[k]=j;f.set(s)}};
 H.draw=()=>{for(let i=0;i<4;i++){const r=S.prog[i];if(!r){once('r'+i,H.row[i],{});continue}const v={};for(const e of r.in.flat(2))v[e]=val(e);const [k,t]=r.out,b=k==='TON'||k==='CTU'?{...S[t],acc:k==='TON'?Math.floor(S[t].acc*10+.001)/10:S.ask==='acc'?'?':S[t].acc}:undefined;once('r'+i,H.row[i],{r,v,b,at:S.at===i,cover:S.cover,force:k==='OTE'&&t in S.force?S.force[t]:undefined})}
  const f=Object.keys(S.force).length>0;once('cpu',H.faces.cpu,{f});once('in',H.faces.in,{b:IN.map(t=>!!S.I[t])});once('out',H.faces.out,{b:OUT.map(t=>S.ask===t?'?':!!S.O[t])});once('head',H.faces.head,{t:S.title,r:S.right,f});
  L.eye.emissiveIntensity=S.sees?1.6:0;L.lamp.emissiveIntensity=S.O.LAMP?1.5:0;H.plunger.position.z=S.km?.9:.99;for(const t in H.caps)H.caps[t].position.z=S.btn[t]?.0:.06;
  const l=S.sees?.34:1.5;H.beam.scale.z=l;H.beam.position.z=BZ+.78-l/2;H.w.Stop[0].visible=S.stopWire;H.w.Stop[1].visible=!S.stopWire;H.w.Eye[0].visible=S.eyeWire;H.w.Eye[1].visible=!S.eyeWire;H.handle.rotation.z=S.disc?0:PI/2;Rig.current?.rig.wake(200)};
  /** One trip around: inputs, logic, outputs, and then the machine moves. */
 H.step=dt=>{H.inputs();H.solve(dt);H.outputs();H.machine(dt)};
 /** Cover the colors, so that the student has to work them out. */
 H.cover=on=>{S.cover=on;H.draw()};
 H.settle=()=>{H.step(0);H.step(0);H.draw()};
 /** Let the machine run for some seconds of its own time. In a play: await H.roll(c,3). */
 H.roll=async(c,sec,ms=sec*1000,each)=>{let done=0;await c.go(ms,t=>{const to=t*sec;while(done<to-1e-6){const d=Math.min(.02,to-done);H.step(d);done+=d;each?.(done)}H.draw();Rig.current?.rig.shade()},'settle')};
 H.press=(t,on=true)=>{S.btn[t]=on;H.settle()};
 H.force=(t,v)=>{if(v===undefined)delete S.force[t];else S.force[t]=v;H.settle()};
 H.preset=v=>{S.HOLD.pre=v;H.draw()};
 H.locked=on=>{if(on){H.lock.position.set(PX-.45+.2,Y0+1.85-.1,PZ+.12+.86);H.lock.rotation.set(0,0,0)}else{H.lock.position.set(.75,Y0+.12,2.55);H.lock.rotation.set(-PI/2+.05,0,.35)}};
 const run=(g,pts)=>{const m=g.children.find(c=>c.isMesh);if(!m)return;const o=m.geometry;m.geometry=form.tube(pts,.03,{soft:true,seg:7,steps:44});m.geometry.userData.mine=true;m.position.set(0,0,0);if(o.userData.mine)o.dispose()};
 const spot=(o,x,y,z)=>{o.updateWorldMatrix(true,false);return o.localToWorld(V(x,y,z))};
 H.leads=()=>{const a=spot(H.meter,.24,.24,.36),a2=spot(H.meter,.26,.2,.7),b=spot(H.probe,0,0,.8),b2=spot(H.probe,0,0,1.15);run(H.red,[a,a2,V(Math.max(a2.x,mix(a2.x,b2.x,.5))+.55,Math.min(a2.y,b2.y)+.25,mix(a2.z,b2.z,.5)+.3),b2,b]);const k=H.term('out',4),n=spot(H.meter,-.02,.24,.36);run(H.blk,[n,spot(H.meter,.1,.1,.75),V(1.0,Y0+1.5,2.2),V(k[0]+.1,k[1]-.5,k[2]+.7),V(k[0],k[1]-.02,k[2])])};
 H.aim=k=>{H.probe.rotation.order='YXZ';H.probe.rotation.set(k?.42:0,k?.25:.5,0)};
 H.touch=k=>{if(k){H.probe.position.set(...H.at(k));H.aim(k)}else{H.probe.position.set(1.05,Y0+.12,2.35);H.aim()}H.leads()};
 H.at=k=>k==='o0'?H.term('out',0):k==='i0'?H.term('in',0):k==='km'?[PX-1.75,Y0+1.85+.38,PZ+.12+.77]:H.dot(0,...H.GAPS[+k.slice(3)]);
 H.attach=rig=>{for(const g of [H.probe,H.tile,H.lock])rig.world.attach(g);H.rig=rig};
 /** The machine runs by itself while the student reads. It rests when the student asked the computer for less motion. */
 H.free=on=>{S.free=on;if(on&&H.rig&&!Rig.calm()&&!H.going){H.going=true;H.rig.tick(dt=>{if(!S.free){H.going=false;return false}H.step(Math.min(dt,.05));H.draw();H.rig.shade()})}};
 /** Start again from a known state. how: prog, box (where the first box stands: far, gate, none), on (motor latched), and any field of S. */
 H.scene=(prog,o={})=>{S.free=false;Object.assign(S,{prog:PROG[prog],btn:{},stopWire:true,eyeWire:true,dead:false,disc:true,force:{},b:{},O:{},I:{},lift:0,roll:0,sees:false,title:'',right:'',at:undefined,cover:false,ask:undefined,hand:undefined,none:o.box==='none',HOLD:{pre:2,acc:0},COUNT:{pre:3,acc:0,cu:false}});
  const front=o.box==='gate'?GX-.05-.5-X0:o.box==='far'?2.5:0;S.p=[front,(front+LOOP/2)%LOOP];if(o.on)S.b.MOTOR=true;for(const n in o)if(!['box','on','free','meter','tile','acc','count'].includes(n))S[n]=o[n];if(o.acc!==undefined)S.HOLD.acc=o.acc;if(o.count!==undefined){S.COUNT.acc=o.count;S.COUNT.cu=o.box==='gate'}
  H.meter.visible=H.probe.visible=H.red.visible=H.blk.visible=!!o.meter;H.tile.visible=!!o.tile;H.tile.position.set(...H.dot(2,420,60));H.tile.rotation.set(0,0,0);H.locked(false);H.lcd('0.0');H.touch(null);place();
  H.inputs();if(o.on&&!S.prog.some(r=>r.out[1]==='MOTOR'))S.b.MOTOR=true;H.solve(0);H.outputs();H.machine(0);H.solve(0);H.draw();if(o.free)H.free(true);Rig.current?.rig.shade();return H};
 return H};
G.plc.PROG=PROG;

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 plPanel:['Panel','A steel plate with rails. Each device clips on.'],plPs:['Power supply','It turns wall power into the low voltage the PLC runs on.'],plCpu:['CPU','The computer. It keeps the program and solves it, row by row.'],plIn:['Input card','It hears from buttons and sensors. One light for each.'],plOut:['Output card','It switches lamps, valves and contactors. One light for each.'],
 plWires:['Control wires','They run from the cards into the wire duct.'],plWireStop:['STOP wire','From the Stop button to input 1.'],plWireEye:['EYE wire at the input card','From the photo eye to input 2.'],plKm:['Contactor KM1','A strong switch for the motor. Output 0 pulls it in.'],plTerms:['Terminal blocks','Here the wires from the machine meet the wires of the panel.'],plDisc:['Motor disconnect','It cuts the power to the motor by hand. It can be locked.'],plLock:['Your padlock','One lock, one person, one key.'],
 plScreen:['Screen','It shows the program while it runs.'],plRow1:['Rung 1','The first row of the program.'],plRow2:['Rung 2','The second row of the program.'],plRow3:['Rung 3','The third row of the program.'],plRow4:['Rung 4','The fourth row of the program.'],plTile:['MOTOR contact','It reads the bit that the MOTOR coil writes.'],
 plBelt:['Conveyor','It carries the boxes to the right.'],plMotor:['Gearmotor','It drives the belt.'],plGate:['Stop gate','It holds a box. Air lifts it when output 1 is on.'],plCam:['Camera','It takes a picture of each box.'],plEye:['Photo eye','It sends a red beam to a reflector. A box breaks the beam.'],plMirror:['Reflector','It sends the beam back to the eye.'],plBeam:['Light beam','From the eye to the reflector and back.'],plBox1:['Box','It breaks the beam.'],plBox2:['Box','It breaks the beam.'],
 plStation:['Button box','Three buttons and one lamp.'],plBtnStart:['START button','Pressed, it sends 24 volts to input 0.'],plBtnStop:['STOP button','A normally closed contact. Pressed, it takes 24 volts away from input 1.'],plBtnReset:['RESET button','It sends 24 volts to input 3.'],plLamp:['Lamp 3 DONE','Output 2 lights it.'],plCables:['Cables','To the buttons, the eye and the motor.'],plMeter:['Multimeter','It measures volts.'],plProbe:['Red probe','It goes to the point you want to know about.'],plLeadR:['Red lead','From the probe to the meter.'],plLeadK:['Black lead','It sits on the common terminal C.']});
})();
