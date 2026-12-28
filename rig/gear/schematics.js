/* A drawing, the real circuit it describes, a wire, a connector and a wire list: the pieces of the lesson "Schematics and wire lists".
   Rig.Gear.schematics() gives back {group, scene(name,how)}. Two circuits run through everything here, so the drawing, the list and the parts can be compared:
     lamp     bus, CB3 5 A, L12A20, S2, L12B20, P1/J1 pin B, L12C20, DS1, L12D20N, GND1
     blower   bus, CB4, H7A20, P1/J1 pin D, H7B20, M1, H7C20N, GND1
   Revision A of the drawing shows 10 A for CB4, revision B shows 7 1/2 A. The real part still says 10.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),K=Rig.Kit,{TOP,INS,GOLD,text,live,bench,titleBlock}=K;
/** AC 43.13-1B 11-208: marks no more than 3 inches from each end and 15 inches apart. */
const FACTS={end:3,every:15,wire:48};
Rig.Schematics=FACTS;
const INK='#1b2a34',ORD=[['L12A20','CB3','S2-1'],['L12B20','S2-2','P1-B'],['L12C20','J1-B','DS1-1'],['L12D20N','DS1-2','GND1'],['H7A20','CB4','P1-D'],['H7B20','J1-D','M1-1'],['H7C20N','M1-2','GND1']];

/* ---------- the drawing ---------- */
/** Where each symbol stands on the sheet: x from the middle, y from the bottom, in the sheet's own feet. The sheet is 5.2 by 3.75. */
const AT={symBus:[-2.2,2.25],symCB3:[-1.62,2.75],symS2:[-.62,2.75],symJ1:[.38,2.3],symDS1:[1.5,2.75],symCB4:[-1.62,1.85],symM1:[1.5,1.85],symGnd:[2.2,1.32]};
const SW=5.2,SH=3.75,PX=440;
const X=x=>(x+SW/2)*PX,Y=y=>(SH-y)*PX;
const line=(g,p,w=8,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.stroke()};
/** The lines between the symbols, in the order the current takes them. */
const RUN={lamp:[[-2.2,2.75],[-1.8,2.75],[-1.44,2.75],[-.82,2.75],[-.42,2.75],[.24,2.75],[.52,2.75],[1.28,2.75],[1.72,2.75],[2.2,2.75],[2.2,1.46]],blower:[[-2.2,1.85],[-1.8,1.85],[-1.44,1.85],[.24,1.85],[.52,1.85],[1.28,1.85],[1.72,1.85],[2.2,1.85],[2.2,1.46]]};
const circle=(g,x,y,r,w=8)=>{g.strokeStyle=INK;g.lineWidth=w;g.beginPath();g.arc(X(x),Y(y),r*PX,0,7);g.stroke()};
function symbols(g,rev){
 const t=(s,x,y,p=52,o={})=>text(g,s,X(x),Y(y),p,o.c||INK,{a:'center',w:800,...o});
 // the bus is a heavy line that feeds more than one circuit
 line(g,[[-2.2,3.02],[-2.2,1.55]],24);t('28 V BUS',-2.12,3.16,48);
 for(const [y,n,a] of [[2.75,'CB3','5 A'],[1.85,'CB4',rev==='B'?'7\u00bd A':'10 A']]){for(const x of [-1.77,-1.47]){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(X(x),Y(y),.035*PX,0,7);g.fill();g.stroke()}g.lineWidth=8;g.beginPath();g.arc(X(-1.62),Y(y+.02),.15*PX,PI*1.12,PI*1.88);g.stroke();t(n,-1.62,y+.34);t(a,-1.62,y-.17,46)}
 for(const x of [-.77,-.47]){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(X(x),Y(2.75),.035*PX,0,7);g.fill();g.stroke()}line(g,[[-.75,2.78],[-.47,2.95]]);t('S2',-.62,3.09);
 for(const [y,p] of [[2.75,'B'],[1.85,'D']]){line(g,[[.24,y],[.36,y]]);line(g,[[.28,y+.07],[.36,y],[.28,y-.07]]);line(g,[[.39,y+.08],[.47,y],[.39,y-.08]]);line(g,[[.47,y],[.52,y]]);t(p,.38,y+.17,50)}
 g.setLineDash([18,14]);line(g,[[.375,2.6],[.375,2.02]],4);g.setLineDash([]);t('P1',.2,3.09);t('J1',.56,3.09);
 circle(g,1.5,2.75,.2);const z=[];for(let i=0;i<=8;i++)z.push([1.3+i*.05,2.75+(i%8===0?0:i%2?.07:-.07)]);line(g,z,7);t('DS1',1.5,3.09);
 circle(g,1.5,1.85,.2);t('M',1.5,1.845,84);t('M1',1.5,2.19);
 [[.17,1.46],[.11,1.4],[.05,1.34]].forEach(([w,y])=>line(g,[[2.2-w,y],[2.2+w,y]],9));t('GND1',2.2,1.2,46)}
function sheet(g,w,h,q){
 const rev=q.rev||'A',t=(s,x,y,p=44,o={})=>text(g,s,X(x),Y(y),p,o.c||INK,{a:'center',w:700,...o});g.save();g.scale(w/(SW*PX),h/(SH*PX));g.fillStyle='#fbfaf4';g.fillRect(0,0,SW*PX,SH*PX);
 if(q.zone){const [c,r]=q.zone;g.fillStyle='rgba(246,196,70,.34)';g.fillRect(X(-2.6+c*1.3),Y((r+1)*1.25),1.3*PX,1.25*PX)}
 g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(X(-2.42),Y(3.57),4.84*PX,3.39*PX);g.lineWidth=3;g.strokeRect(X(-2.57),Y(3.72),5.14*PX,3.69*PX);
 for(const x of [-1.3,0,1.3])for(const y of [[3.72,3.57],[.18,.03]])line(g,[[x,y[0]],[x,y[1]]],4);for(const y of [1.25,2.5])for(const x of [[-2.57,-2.42],[2.42,2.57]])line(g,[[x[0],y],[x[1],y]],4);
 ['4','3','2','1'].forEach((s,i)=>{for(const y of [3.642,.105])t(s,-1.95+i*1.3,y,50,{w:800})});['A','B','C'].forEach((s,i)=>{for(const x of [-2.495,2.495])t(s,x,.62+i*1.25,50,{w:800})});
 if(q.glow)for(const [n,k] of Object.entries(q.glow)){const p=RUN[n].slice(0,k+1);if(p.length>1)line(g,p,44,'rgba(255,190,40,.75)')}
 for(const [a,b] of [[0,1],[2,3],[4,5],[6,7],[8,10]])line(g,RUN.lamp.slice(a,b+1));for(const [a,b] of [[0,1],[2,3],[4,5],[6,7]])line(g,RUN.blower.slice(a,b+1));g.fillStyle=INK;g.beginPath();g.arc(X(2.2),Y(1.85),16,0,7);g.fill();
 for(const [s,x,y] of [['L12A20',-1.12,2.75],['L12B20',-.09,2.75],['L12C20',.9,2.75],['L12D20N',1.97,2.75],['H7A20',-.6,1.85],['H7B20',.9,1.85],['H7C20N',1.95,1.85]])t(s,x,y-.1,s.length>6?36:42);
 symbols(g,rev);
 const L=X(.62),R=X(2.42),y0=Y(3.57);g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(L,y0,R-L,118);line(g,[[.62,3.44],[2.42,3.44]],3);t('REV',.75,3.505,34);t('CHANGE',1.5,3.505,34);t(rev,.75,3.37,44,{w:800,c:'#b5161c'});t(rev==='B'?'CB4 WAS 10 A':'FIRST ISSUE',1.52,3.37,38);line(g,[[.88,3.57],[.88,3.302]],3);
 titleBlock(g,X(2.42),Y(.18),1.98*PX,.72*PX,{title:'LAMP AND BLOWER',no:'H5-210',rev,sheet:'SHEET 1 OF 1',color:INK,line:5});
 text(g,'SCHEMATIC. ALL WIRE 20 AWG.',X(-2.3),Y(.42),42,INK);text(g,'SEE WIRE LIST H5-210W.',X(-2.3),Y(.28),42,INK);g.restore()}

G.schematics=()=>{
 const H={},S={},LEAN=-.16,PZ=-.7,DX=-2.75,HX=2.75;
 const black=['plastic',{color:'#191c1f',rough:.42}],nickel=['chrome',{color:'#c9ced1',rough:.22}],alu=['aluminum',{color:'#aeb6bb'}],olive=['aluminum',{color:'#8b9a84',rough:.36}],wire=['plastic',{color:'#e9e7de',rough:.36}];
 const W=(cx,x,y,z=0)=>V(cx+x,y,z).applyEuler(new T.Euler(LEAN,0,0)).add(V(0,TOP+.06,PZ)),HW=(x,y,z=.0)=>W(HX,x,y,z);
 /** Bend a flat print around a wire that runs along x. */
 const curved=(k,mat,w,h,r,x,y,z)=>{const g=new T.PlaneGeometry(w,h,1,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getY(i)/r;p.setY(i,Math.sin(a)*r);p.setZ(i,Math.cos(a)*r)}g.computeVertexNormals();const m=k.add(g,mat,x,y,z);m.castShadow=false;return m};
 const tagOf=(s,o={})=>Rig.print(o.w||300,o.h||84,(g,w,h)=>{g.fillStyle=o.bg||'#fffdf4';g.fillRect(0,0,w,h);text(g,s,w/2,h/2+3,o.px||62,o.c||'#16212b',{a:'center',w:800})});
 H.group=Rig.gear((k,part)=>{
  bench(part);const station=n=>{const q=part(n+'Set');q.group.userData.keep=true;S[n]=q.group;return q};
  const board=(q,cx)=>{const b=q.at(cx,TOP+.06,PZ,[LEAN,0,0]);for(const x of [-2.2,2.2]){b.box(alu,.14,.1,1.5,x,0,-.55,{r:.02,rot:[-LEAN,0,0]});b.box(alu,.1,2.3,.08,x,1.08,-.78,{r:.02,rot:[.42,0,0]})}return b};

  { // the drawing on its board
   const q=station('draw'),n=q.part('sheet'),b=board(n,DX);b.box(['wood',{axis:'x',color:'#b98f5c'}],5.5,4,.12,0,1.95,-.07,{r:.04});b.box(alu,5.5,.09,.26,0,-.03,.06,{r:.02});const f=live(2288,1650,sheet);H.sheetPic=f;b.print(f.m,SW,SH,0,1.93,.004);for(const [x,y] of [[-2.5,3.75],[2.5,3.75]])b.cyl(['gloss',{color:'#b8232a'}],.05,.04,x,y,.02,{axis:'z',seg:18,bevel:.012});
   const clear=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
   const spot=(n,x,y,w,h)=>{const p=q.part(n,...W(DX,x,y+.055,.02).toArray(),[LEAN,0,0]);const m=p.print(clear,w,h,0,0,0);p.group.traverse(o=>{o.castShadow=false})};
   const size={symBus:[.3,1.5],symCB3:[.5,.72],symS2:[.5,.6],symJ1:[.52,1.3],symDS1:[.5,.66],symCB4:[.5,.72],symM1:[.5,.6],symGnd:[.46,.5]},dy={symCB3:.08,symCB4:.08,symS2:.12,symDS1:.12,symM1:.1};for(const n in AT)spot(n,AT[n][0],AT[n][1]+(dy[n]||0),...size[n]);spot('revBlk',1.52,3.44,1.8,.27);spot('titleBlk',1.43,.54,1.98,.72)}

  { // the real parts on an equipment panel
   const q=station('hw'),P=board(q.part('mock'),HX);P.box(['powder',{color:'#8fa1a0'}],5.4,4,.12,0,1.95,-.07,{r:.04});for(const y of [-.02,3.93])P.box(alu,5.5,.1,.2,0,y,-.07,{r:.02});for(const x of [-2.7,2.7])P.box(alu,.1,4,.2,x,1.95,-.07,{r:.02});for(const x of [-2.55,2.55])for(const y of [.15,3.75])P.cyl(nickel,.05,.04,x,y,0,{axis:'z',seg:14,bevel:.012});
   P.print(Rig.print(1500,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'TRAINING PANEL H5-210',w/2,54,62,'#18262d',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,118,40,'#2d4048',{a:'center'})},{transparent:true}),2.7,.27,.6,3.72,-.004);
   const loc=(n,x,y,z=0)=>q.part(n,...HW(x,y,z).toArray(),[LEAN,0,0]),screw=(p,x,y,z=.1)=>{p.cyl(nickel,.05,.12,x,y,z,{axis:'z',seg:12,bevel:.012});p.lathe(nickel,[[0,.07],[.09,.07,.015],[.09,0,.015],[0,0]],x,y,z,{seg:6,rot:[PI/2,0,0]})};
   const bar=loc('hwBus',-1.55,3.2);bar.box(['copper',{color:'#c98352'}],2,.26,.07,0,0,.16,{r:.015});for(const x of [-.85,.85])bar.cyl(['plastic',{color:'#7a2f26'}],.11,.14,x,0,.06,{axis:'z',seg:20});bar.print(Rig.print(420,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'28 V BUS',w/2,h/2+3,70,'#2a140a',{a:'center',w:800})},{transparent:true}),.8,.17,0,0,.199);
   for(const [n,x,a] of [['hwCB3',-2,'5'],['hwCB4',-1.1,'10']]){const p=loc(n,x,2.58);p.box(black,.52,.78,.34,0,0,.17,{r:.05});p.box(['copper',{color:'#c98352'}],.16,.34,.04,0,.5,.2,{r:.01});screw(p,0,.62,.2);p.box(['brass',{color:'#d9b25c'}],.18,.24,.04,0,-.47,.16,{r:.01});screw(p,0,-.5,.17);p.lathe(nickel,[[0,.07],[.21,.07,.02],[.21,0,.02],[0,0]],0,.02,.34,{seg:6,rot:[PI/2,0,0]});p.cyl(['plastic',{color:'#fff'}],.12,.12,0,.02,.44,{axis:'z',seg:28,bevel:.01});p.cyl(black,.15,.12,0,.02,.54,{axis:'z',seg:32,bevel:.03});p.print(Rig.print(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,a,w/2,h/2+4,a.length>1?82:96,'#fff',{a:'center',w:800})},{transparent:true}),.25,.25,0,.02,.603)}
   {const p=loc('hwS2',.12,2.62);p.box(['plastic',{color:'#7a2f26'}],.6,.44,.3,0,-.02,.15,{r:.04});p.plate(alu,form.rect(.66,.5,.05),.03,0,0,.315);p.lathe(nickel,[[0,.07],[.17,.07,.02],[.17,0,.02],[0,0]],0,0,.33,{seg:6,rot:[PI/2,0,0]});p.cyl(nickel,.11,.2,0,0,.42,{axis:'z',seg:24,bevel:.02});const b=p.at(0,0,.5,[-.4,0,0]);b.lathe(nickel,[[0,.46],[.075,.44,.05],[.045,.05,.02],[.045,0],[0,0]],0,0,0,{seg:20,rot:[PI/2,0,0]});for(const x of [-.17,.17]){p.box(['brass',{color:'#d9b25c'}],.13,.24,.04,x,-.33,.12,{r:.01});screw(p,x,-.36,.12)}}
   {const p=loc('hwConn',-.1,1.35,.3);p.box(alu,.08,.9,.5,.12,0,-.06,{r:.02});const c=(x,r,l,m=olive)=>p.cyl(m,r,l,x,0,0,{axis:'x',seg:40,bevel:.03});c(-.62,.16,.34);c(-.32,.24,.34);c(-.06,.3,.26);for(let i=0;i<22;i++){const a=i/22*2*PI;p.box(olive,.2,.025,.025,-.06,Math.cos(a)*.3,Math.sin(a)*.3,{r:.006})}c(.26,.25,.2,alu);c(.46,.2,.26,alu);
    p.print(Rig.print(200,100,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'P1',50,h/2+3,64,'#101c22',{a:'center',w:800});text(g,'J1',152,h/2+3,64,'#101c22',{a:'center',w:800})},{transparent:true}),1.1,.5,0,-.62,-.28)}
   {const p=loc('hwDS1',1.72,2.68);p.cyl(black,.42,.1,0,0,.05,{axis:'z',seg:40,bevel:.03});p.sleeve(nickel,.26,.28,.04,0,0,.22,{axis:'z',seg:36,bevel:.02});p.lathe(['glass',{clear:.24}],[[0,.7],[.22,.64,.2],[.24,.4,.12],[.16,.15,.06],[.16,.08]],0,0,.2,{seg:32,rot:[PI/2,0,0]});H.fila=new T.MeshStandardMaterial({color:'#ffe9bf',emissive:new T.Color('#ffc46b'),emissiveIntensity:0});p.tube(H.fila,Array.from({length:19},(_,i)=>V(-.09+i*.01,Math.sin(i*1.57)*.024,.66+Math.cos(i*1.57)*.024)),.011,{soft:true,seg:6,steps:50});p.cyl(['brass',{color:'#c9a45a'}],.16,.16,0,0,.32,{axis:'z',seg:28});for(const s of [-1,1]){p.box(['brass',{color:'#d9b25c'}],.2,.1,.04,s*.42,0,.12,{r:.01});screw(p,s*.46,0,.12)}}
   {const p=loc('hwM1',1.78,1.45);p.plate(['plastic',{color:'#23292e'}],form.rect(1.16,1.16,.12),.3,0,0,.16,{holes:[[0,0,.5]],bevel:.03});for(const x of [-.49,.49])for(const y of [-.49,.49])p.cyl(nickel,.045,.03,x,y,.32,{axis:'z',seg:12});const f=p.at(0,0,.16,[PI/2,0,0]);f.group.userData.keep=true;H.fan=f.group;f.add(form.propeller(.47,.17,7,{root:42,tip:30,chord:.8,sweep:.3}),['plastic',{color:'#4c565d',side:T.DoubleSide}]);f.cyl(['plastic',{color:'#343c42'}],.19,.2,0,0,0,{seg:32,bevel:.03});for(let i=0;i<3;i++){const a=i*2*PI/3+.5;p.box(['plastic',{color:'#23292e'}],.5,.05,.04,Math.cos(a)*.27,Math.sin(a)*.27,.03,{r:.01,rot:[0,0,a]})}p.cyl(['plastic',{color:'#23292e'}],.2,.05,0,0,.03,{axis:'z',seg:28})}
   {const p=loc('hwGnd',.75,.42);p.cyl(alu,.24,.05,0,0,.02,{axis:'z',seg:32,bevel:.012});p.cyl(nickel,.06,.4,0,0,.2,{axis:'z',seg:14,bevel:.015});p.lathe(nickel,[[0,.1],[.13,.1,.02],[.13,0,.02],[0,0]],0,0,.2,{seg:6,rot:[PI/2,0,0]});p.print(Rig.print(240,80,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'GND1',w/2,h/2+3,64,'#101c22',{a:'center',w:800})},{transparent:true}),.5,.17,-.5,0,.0)}
   const lug=(p,x,y,a,z=.18)=>{const c=HW(x,y,z),g=p.at(c.x,c.y,c.z,[LEAN,0,a]);g.ring(nickel,.08,.02,0,0,0,{axis:'z',thin:8,seg:18});g.box(nickel,.12,.08,.02,.13,0,0,{r:.008});g.cyl(['plastic',{color:'#c8282b',rough:.35}],.052,.2,.26,0,.01,{axis:'x',seg:14,bevel:.02})};
   /** One marked wire. The sleeve near its middle carries the number. */
   const run=(n,label,pts,at,rot=0,l0,l1)=>{const p=q.part(n);p.wire(wire,pts.map(a=>HW(a[0],a[1],a[2]??.2)),.042,{seg:10,steps:70});const c=HW(at[0],at[1],at[2]??.24),t=p.at(c.x,c.y,c.z,[LEAN,0,rot]);t.box(['plastic',{color:'#fffdf4'}],.74,.2,.07,0,0,.01,{r:.03});t.print(tagOf(label,{px:label.length>6?56:64}),.68,.18,0,0,.047);if(l0)lug(p,...l0);if(l1)lug(p,...l1)};
   run('wL12A','L12A20',[[-2,1.8,.2],[-1.99,1.62,.24],[-1.75,1.45,.26],[-1.4,1.5,.26],[-1,1.72,.26],[-.4,1.9,.26],[-.12,1.96,.24],[-.05,2.02,.2]],[-1.82,1.46,.3],0,[-2,2.08,-PI/2],[-.05,2.26,-PI/2,.14]);
   run('wH7A','H7A20',[[-1.1,1.82,.2],[-1.1,1.55,.22],[-1.35,1.2,.24],[-1.42,.98,.26],[-1.2,.85,.28],[-1,1.1,.3],[-.9,1.32,.3],[-.72,1.34,.3]],[-1.45,.9,.32],0,[-1.1,2.08,-PI/2]);
   run('wL12B','L12B20',[[.29,2,.2],[.3,1.9,.3],[.1,1.86,.44],[-.35,1.82,.46],[-.75,1.72,.4],[-.98,1.5,.34],[-.9,1.38,.3],[-.72,1.36,.3]],[.02,1.97,.52],0,[.29,2.26,-PI/2,.14]);
   run('wL12C','L12C20',[[.48,1.38,.3],[.66,1.4,.3],[.76,1.7,.3],[.78,2.2,.28],[.86,2.55,.24],[1,2.67,.2]],[.8,2.05,.36],0,null,[1.26,2.68,PI]);
   run('wH7B','H7B20',[[.48,1.33,.3],[.68,1.3,.3],[.9,1.18,.3],[1.05,1.02,.3],[1.24,.98,.3]],[.92,1.12,.38],0);
   run('wL12D','L12D20N',[[2.46,2.66,.2],[2.52,2.4,.24],[2.52,1.6,.24],[2.46,.8,.24],[2.2,.36,.24],[1.6,.28,.24],[1.2,.36,.2],[1.08,.4,.18]],[2.14,.3,.3],0,[2.18,2.68,0],[.75,.42,0,.2]);
   run('wH7C','H7C20N',[[1.78,.9,.3],[1.72,.74,.3],[1.45,.62,.3],[1.2,.6,.28],[1.0,.72,.24],[.84,.74,.22]],[1.52,.72,.36],0,null,[.75,.42,1.25,.23])}

  { // the wire list on its own board
   const q=station('list'),b=board(q.part('listCard'),HX);b.box(['wood',{axis:'x',color:'#b98f5c'}],4.6,4,.12,0,1.95,-.07,{r:.04});b.box(alu,4.6,.09,.26,0,-.03,.06,{r:.02});
   b.print(Rig.print(1720,1500,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(20,20,w-40,h-40);text(g,'WIRE LIST H5-210W',60,95,78,INK,{w:800});text(g,'FOR DRAWING H5-210 REV B',60,175,48,INK);['WIRE','FROM','TO'].forEach((s,i)=>text(g,s,[90,720,1220][i],262,50,'#5b6770',{w:800}));titleBlock(g,w-20,h-20,900,230,{title:'WIRE LIST',no:'H5-210W',rev:'B',color:INK,line:4})},{}),4.3,3.75,0,1.93,.004);
   ORD.forEach(([a,f,t],i)=>{const n='row'+(i+1),y=3.02-i*.34,p=q.part(n,...HW(0,y+.055,.02).toArray(),[LEAN,0,0]);p.print(Rig.print(1640,132,(g,w,h)=>{g.fillStyle=i%2?'#f1eee2':'#fbfaf4';g.fillRect(0,0,w,h);g.fillStyle='#cfcab9';g.fillRect(0,h-4,w,4);text(g,a,50,h/2+3,74,INK,{w:800});text(g,f,680,h/2+3,74,INK);text(g,i===2?'DS1-1':t,1180,h/2+3,74,INK)}),4.1,.33,0,0,.0)});
   // the third row is drawn again with the wrong pin
   const bad=q.part('row3bad',...HW(0,3.02-.68+.055,.026).toArray(),[LEAN,0,0]);bad.group.userData.keep=true;H.badRow=bad.group}

  { // one wire, much larger than life
   const q=station('wire'),y=TOP+1.35,r=.46;const w=q.part('bigWire');w.cyl(['plastic',{color:'#eceae1',rough:.4}],r,7.2,.3,y,0,{axis:'x',seg:56,bevel:.03});for(const s of [-1,1]){const x=.3+s*3.6;for(let i=0;i<19;i++){const a=i*2.4,d=i?(.09+.026*i**.5*1.1+.05*Math.floor(i/7)):0;w.cyl(['copper',{color:'#d8d3cc',rough:.24}],.062,.5,x+s*.2,y+Math.cos(a)*d*1.35,Math.sin(a)*d*1.35,{axis:'x',seg:10,bevel:.012})}}
   for(const x of [-2.6,3.2]){q.part('bigWire').box(alu,.6,.9,.7,x,TOP+.47,0,{r:.05});}
   const chr=(n,s,x,wd)=>{const p=q.part(n,x,y,0);p.group.userData.keep=true;curved(p,Rig.print(Math.round(wd*300),210,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,s,w/2,h/2+4,178,'#15191c',{a:'center',w:800})},{transparent:true}),wd,.7,r+.006,0,0,0);return p.group};
   chr('markCircuit','L',-1.35,.5);chr('markNumber','12',-.55,.82);H.segB=chr('markSegment','B',.3,.56);H.segC=chr('markSegment2','C',.3,.56);chr('markSize','20',1.2,.9);
   H.notes={};[['noteL',-1.35,'LIGHTING'],['note12',-.55,'WIRE NO. 12'],['noteB',.3,'SEGMENT'],['note20',1.2,'SIZE 20']].forEach(([n,x,s],i)=>{const up=i%2,p=q.part('markNote',x,y+(up?1.15:-.98),.35);p.group.userData.keep=true;p.box(black,1.02,.28,.05,0,0,0,{r:.04});p.print(Rig.print(400,100,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,s,w/2,h/2+3,54,'#fff',{a:'center',w:800})},{transparent:true}),1,.25,0,0,.03);p.box(['paint',{color:'#f0b429'}],.03,up?.62:.42,.02,0,up?-.44:.34,.06,{r:.005});H.notes[n]=p.group})}

  { // a 48 inch wire on a ruler: one unit is 6 inches
   const q=station('mark'),y=TOP+.26,U=1/6,x0=-3.7;const b=q.part('ruler');b.box(['steel',{color:'#d3d8da',rough:.4}],8.4,.05,.7,x0+4,TOP+.07,.55,{r:.01});b.print(Rig.print(2520,210,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<=48;i++){const x=60+i*50;g.fillStyle='#16212b';g.fillRect(x-2,0,4,i%6===0?80:i%3===0?56:34);if(i%6===0)text(g,String(i),x,130,62,'#16212b',{a:'center',w:800})}text(g,'INCHES',w-8,190,34,'#16212b',{a:'right'})},{transparent:true}),8.4,.7,x0+4,TOP+.098,.55,[-PI/2,0,0]);
   const w=q.part('longWire');w.cyl(wire,.1,8,x0+4,y,-.1,{axis:'x',seg:24,bevel:.01});for(const s of [0,8])w.cyl(['copper',{color:'#d8d3cc',rough:.24}],.06,.24,x0+s+(s?.1:-.1),y,-.1,{axis:'x',seg:14});for(const x of [x0+1.6,x0+6.4])w.box(alu,.2,.16,.4,x,TOP+.12,-.1,{r:.03});
   H.marks=[];for(let i=0;i<12;i++){const p=q.part('wireMark',0,y,-.1);p.group.userData.keep=true;p.cyl(['plastic',{color:'#fffdf4'}],.108,.74,0,0,0,{axis:'x',seg:24,bevel:.004});curved(p,Rig.print(330,96,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'L12B20',w/2,h/2+3,80,'#15191c',{a:'center',w:800})},{transparent:true}),.72,.2,.112,0,0,0).geometry.rotateX(-.75);H.marks.push(p.group)}
   H.space=v=>{const l=[];for(let x=FACTS.end;x<FACTS.wire-FACTS.end-.01;x+=v)l.push(x);l.push(FACTS.wire-FACTS.end);H.count=l.length;H.gap=v;H.marks.forEach((m,i)=>{m.visible=i<l.length;if(m.visible)m.position.x=x0+l[i]*U});Rig.current?.rig.shade()}}

  { // the face of J1, and a card with the part of the drawing that shows it
   const q=station('face'),cy=TOP+2,f=q.part('faceShell',1.6,cy,0),R=1.25;f.sleeve(olive,R,1,.12,0,0,0,{axis:'z',seg:72,bevel:.03});f.cyl(olive,R-.05,.1,0,0,-.42,{axis:'z',seg:64});f.box(olive,2.9,2.9,.12,0,0,-.4,{r:.12});for(const x of [-1.25,1.25])for(const y of [-1.25,1.25])f.cyl(nickel,.1,.08,x,y,-.3,{axis:'z',seg:20,bevel:.02});f.box(alu,1.6,.12,1.2,0,-1.62,-.2,{r:.03});f.box(alu,.3,.4,.3,0,-1.45,-.4,{r:.04});f.cyl(['rubber',{color:'#5a6a5f',rough:.7}],R-.14,.5,0,0,-.2,{axis:'z',seg:64,bevel:.03});for(const a of [PI/2,-.35,3.5])f.box(['aluminum',{color:'#5f6b5b'}],.12,.12,.9,Math.cos(a)*(R-.1),Math.sin(a)*(R-.1),.02,{r:.02,rot:[0,0,a]});
   H.pin={};'ABCDEF'.split('').forEach((l,i)=>{const a=PI/2-i*2*PI/6,x=Math.cos(a)*.66,y=Math.sin(a)*.66,p=q.part('pin'+l,1.6+x,cy+y,.08);p.cyl(GOLD,.075,.62,0,0,.12,{axis:'z',seg:20,bevel:.04});p.cyl(['plastic',{color:'#d9c9a2'}],.13,.06,0,0,-.02,{axis:'z',seg:24});f.print(Rig.print(96,96,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,h/2+4,86,'#f7f4e8',{a:'center',w:800})},{transparent:true}),.24,.24,Math.cos(a)*.3,Math.sin(a)*.3,.055);H.pin['pin'+l]=V(1.6+x,cy+y,.52)});
   const c=q.part('faceCard',-1.75,cy+.05,-.3,[0,.18,0]);c.box(['paper',{color:'#fbfaf4'}],2.9,2.6,.05,0,0,0,{r:.02});c.box('steel',.1,1.5,.08,0,-1.4,-.12,{r:.02});c.box('steel',1.3,.08,.8,0,-1.96,0,{r:.02});
   c.print(Rig.print(1160,1040,(g,w,h)=>{g.save();g.scale(1.27,1.27);g.translate(-X(-.44),-Y(3.38));g.beginPath();g.rect(X(-.44),Y(3.38),1160/1.27,1.85*PX);g.clip();sheet(g,SW*PX,SH*PX,{rev:'B'});g.restore();g.strokeStyle='#9aa3a8';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)}),2.8,2.51,0,0,.03);
   const p=q.part('pinProbe');p.group.userData.keep=true;H.probe=p.group;p.cyl(nickel,.1,.34,0,0,.15,{axis:'z',seg:18,bevel:.02});p.cyl(['plastic',{color:'#c8282b'}],.16,.06,0,0,.36,{axis:'z',seg:28,bevel:.02});p.cyl(['plastic',{color:'#c8282b'}],.12,1.05,0,0,.9,{axis:'z',seg:24,bevel:.03});p.wire(['rubber',{color:'#c8282b'}],[V(0,0,1.4),V(0,0,1.7),V(.25,-.35,2),V(.8,-1.3,1.9)],.05,{seg:10})}

  { // P1 and J1 on one axis, apart
   const q=station('mate'),cy=TOP+1.55,j=q.part('mateJ',2.05,cy,0);j.box(alu,.14,2.6,2.2,.1,-.05,0,{r:.05});j.box(alu,1.4,.12,2.2,.5,-1.4,0,{r:.03});for(const y of [-.95,.95])for(const z of [-.85,.85])j.cyl(nickel,.09,.08,0,y,z,{axis:'x',seg:20,bevel:.02});j.sleeve(alu,.82,1.1,.1,-.5,0,0,{axis:'x',seg:64,bevel:.02});j.cyl(['rubber',{color:'#5a6a5f'}],.7,.5,-.2,0,0,{axis:'x',seg:48});for(let i=0;i<6;i++){const a=i*PI/3;j.cyl(GOLD,.05,.5,-.62,Math.cos(a)*.4,Math.sin(a)*.4,{axis:'x',seg:14,bevel:.03})}
   const slot=(p,a,len,x,r,m)=>p.box(m,len,.05,.16,x,Math.cos(a)*r,Math.sin(a)*r,{r:.012,rot:[a,0,0]});const KEY=1.05;slot(j,KEY,1.0,-.52,.835,['paint',{color:'#f0b429'}]);
   const p=q.part('mateP',-.35,cy,0);p.group.userData.keep=true;H.plug=p.group;p.cyl(olive,.98,.7,.25,0,0,{axis:'x',seg:64,bevel:.05});p.sleeve(olive,.98,.5,.09,.8,0,0,{axis:'x',seg:64,bevel:.03});for(let i=0;i<36;i++){const a=i/36*2*PI;p.box(olive,.6,.045,.045,.25,Math.cos(a)*.98,Math.sin(a)*.98,{r:.012})}p.cyl(olive,.72,.6,-.36,0,0,{axis:'x',seg:56,bevel:.06});p.cyl(olive,.5,.7,-.9,0,0,{axis:'x',seg:48,bevel:.06});slot(p,0,.9,.72,1.0,['paint',{color:'#f0b429'}]);p.cyl(['rubber',{color:'#43504a'}],.7,.3,.62,0,0,{axis:'x',seg:48});for(let i=0;i<6;i++){const a=i*PI/3;p.cyl(['plastic',{color:'#0c0f0d'}],.075,.02,.775,Math.cos(a)*.4,Math.sin(a)*.4,{axis:'x',seg:16})}
   for(let i=0;i<4;i++){const a=i*PI/2+.4,d=.16;p.wire(wire,[V(-1.15,Math.cos(a)*d,Math.sin(a)*d),V(-1.7,Math.cos(a)*d,Math.sin(a)*d),V(-2.3,Math.cos(a)*d-.1,Math.sin(a)*d+.05)],.085,{seg:12})}
   const cr=q.part('cradle');cr.box(alu,.5,.5,1.5,-.4,TOP+.3,0,{r:.05});cr.box(alu,1.4,.1,1.7,-.4,TOP+.09,0,{r:.03});H.key=KEY}

  { // small things that are carried or shown for one step
   const t=part('nameTag');t.group.userData.keep=true;H.tag=t.group;t.box(['aluminum',{color:'#e8ecee'}],.84,.46,.05,0,0,0,{r:.06});t.print(Rig.print(360,196,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'S2',w/2,h/2+5,140,'#16212b',{a:'center',w:800})},{transparent:true}),.8,.435,0,0,.028);
   const o=part('workOrder',2.75,TOP+1.75,-.5,[LEAN,0,0]);o.group.userData.keep=true;H.order=o.group;o.box(['paint',{color:'#8a5a34'}],3.1,3.4,.08,0,0,-.03,{r:.05});o.box(['paper',{color:'#fdfcf6'}],2.8,3,.03,0,-.08,.02,{r:.01});o.box('steel',.9,.2,.09,0,1.56,.05,{r:.03});o.box(alu,1.2,.1,1.2,0,-1.7,-.1,{r:.03});
   o.print(Rig.print(1120,1200,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'WORK ORDER 0417',60,90,82,INK,{w:800});text(g,'Designed by J. A. Orcutt',60,165,40,'#5b6770');const l=[['JOB','Check panel H5-210'],['DRAWING','H5-210'],['REVISION','B'],['WIRE LIST','H5-210W REV B'],['DATE','________'],['WORKED BY','________']];l.forEach(([a,b],i)=>{const y=290+i*142;text(g,a,60,y,42,'#5b6770',{w:800});text(g,b,60,y+58,64,INK,{w:800});g.fillStyle='#cfcab9';g.fillRect(60,y+98,w-120,3)})},{transparent:true}),2.8,3,0,-.08,.037);
   const z=part('zoneCard',2.75,TOP+1.5,-.4,[LEAN,0,0]);z.group.userData.keep=true;H.zone=z.group;z.box(['paper',{color:'#fff7cf'}],2.7,1.7,.04,0,0,0,{r:.02});z.box('steel',.1,1,.08,0,-.9,-.1,{r:.02});z.box('steel',1.2,.08,.8,0,-1.42,0,{r:.02});z.print(Rig.print(1080,680,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'CHANGE NOTE',60,90,66,INK,{w:800});text(g,'DRAWING H5-210',60,190,54,INK);text(g,'LOOK IN ZONE',60,340,60,INK);text(g,'B4',620,350,220,'#b5161c',{w:800});text(g,'Designed by J. A. Orcutt',60,600,42,'#5b6770')},{transparent:true}),2.7,1.7,0,0,.024)}
 },{scale:1});

 /** The list says J1-C where the drawing says J1-B. Row 3 is painted at run time, so the same board can also be shown corrected. */
 const row=live(1640,132,(g,w,h,q)=>{g.fillStyle=q.ok?'#dff3e4':'#fbfaf4';g.fillRect(0,0,w,h);g.fillStyle='#cfcab9';g.fillRect(0,h-4,w,4);text(g,'L12C20',50,h/2+3,74,INK,{w:800});text(g,q.ok?'J1-B':'J1-C',680,h/2+3,74,q.ok?'#0f6a35':INK);text(g,'DS1-1',1180,h/2+3,74,INK)});
 {let third=null;H.group.traverse(o=>{if(o.userData.part==='row3')third=o});const m=new T.Mesh(new T.PlaneGeometry(4.1,.33),row.m);m.position.z=.004;third?.add(m)}
 const st={};H.draw=o=>{Object.assign(st,o);H.sheetPic.set({...st})};H.fix=ok=>row.set({ok});
 H.tagSpot={hwCB3:HW(-2,2.05,.62),hwS2:HW(.12,3.12,.4),hwDS1:HW(1.72,2.1,.5),hwM1:HW(1.78,1.45,.6)};
 H.attach=rig=>{for(const o of [H.tag,H.probe])rig.world.attach(o)};
 H.lamp=on=>{H.fila.emissiveIntensity=on?4.5:0;Rig.current?.rig.wake(300)};
 H.spin=a=>{H.fan.rotation.y=a;Rig.current?.rig.wake(200)};
 H.angle=()=>{const d=((H.plug.rotation.x-H.key)*180/PI%360+540)%360-180;return d};
 /** name: which stations stand on the bench, with a space between. how: rev, zone, glow, order, note, tag, seg, wrong. */
 H.scene=(name,o={})=>{const on=name.split(' ');for(const n in S)S[n].visible=on.includes(n);st.zone=o.zone||null;st.glow=o.glow||null;H.draw({rev:o.rev||'A'});H.order.visible=!!o.order;H.zone.visible=!!o.note;H.fix(false);
  H.tag.visible=!!o.tag;H.tag.position.set(1.2,TOP+.55,1.5);H.tag.rotation.set(-.5,0,0);H.probe.visible=on.includes('face');H.probe.position.set(3.35,TOP+.95,1.3);H.probe.rotation.set(.35,.3,0);H.segB.visible=true;H.segC.visible=false;for(const n in H.notes)H.notes[n].visible=!!o.labels;H.space(o.space??30);H.plug.position.x=-.35;H.plug.rotation.x=0;H.lamp(o.lamp!==false);H.spin(0);Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 sheet:['Drawing H5-210','A schematic: symbols and lines.'],symBus:['Bus symbol','A heavy line. It feeds more than one circuit.'],symCB3:['CB3 symbol','A circuit breaker, 5 amps.'],symS2:['S2 symbol','A switch.'],symJ1:['P1 and J1 symbol','A plug and the receptacle it goes into.'],symDS1:['DS1 symbol','A lamp.'],symCB4:['CB4 symbol','The circuit breaker of the blower.'],symM1:['M1 symbol','A motor.'],symGnd:['GND1 symbol','Ground: the way back to the supply.'],revBlk:['Revision block','It lists every change by a letter.'],titleBlk:['Title block','Number, name and revision of the drawing.'],
 mock:['Training panel','The real parts of drawing H5-210.'],hwBus:['Bus bar','A copper bar that feeds both breakers.'],hwCB3:['Breaker with a 5','The number is its rating in amps.'],hwCB4:['Breaker with a 10','The number is its rating in amps.'],hwS2:['Toggle switch','A hand opens and closes it.'],hwConn:['Connector P1 and J1','The plug is on the left, the receptacle on the right.'],hwDS1:['Lamp','A filament in a glass bulb.'],hwM1:['Blower','A small fan with a motor.'],hwGnd:['Ground stud','Both circuits come back here.'],
 wL12A:['Wire L12A20','Read both of its ends.'],wL12B:['Wire L12B20','Read both of its ends.'],wL12C:['Wire L12C20','Read both of its ends.'],wL12D:['Wire L12D20N','Read its last letter.'],wH7A:['Wire H7A20','Read both of its ends.'],wH7B:['Wire H7B20','Read both of its ends.'],wH7C:['Wire H7C20N','Read its last letter.'],
 listCard:['Wire list','Every wire with its two ends.'],row1:['Row L12A20','From CB3 to S2-1.'],row2:['Row L12B20','From S2-2 to P1-B.'],row3:['Row L12C20','From J1-C to DS1-1.'],row4:['Row L12D20N','From DS1-2 to GND1.'],row5:['Row H7A20','From CB4 to P1-D.'],row6:['Row H7B20','From J1-D to M1-1.'],row7:['Row H7C20N','From M1-2 to GND1.'],
 bigWire:['Wire','Its number is printed on the insulation.'],markCircuit:['The letter L','The first letter.'],markNumber:['The number 12','The number after the first letter.'],markSegment:['The letter B','The letter in the middle.'],markSegment2:['The letter C','The next segment.'],markSize:['The number 20','The last number.'],markNote:['Note','What this piece of the number means.'],
 ruler:['Ruler','48 inches.'],longWire:['Wire','It is 48 inches long.'],wireMark:['Wire mark','The number, printed again.'],
 faceShell:['Receptacle J1','Its front side, with the pins.'],faceCard:['Part of the drawing','Zones C2 and B2, larger.'],pinProbe:['Test probe','It touches one pin at a time.'],pinA:['Pin A','Not used.'],pinB:['Pin B','Look at the drawing.'],pinC:['Pin C','Not used.'],pinD:['Pin D','Look at the drawing.'],pinE:['Pin E','Not used.'],pinF:['Pin F','Not used.'],
 mateJ:['Receptacle J1','Fixed to the panel. The yellow stripe marks its keyway.'],mateP:['Plug P1','The yellow stripe marks its key.'],cradle:['Cradle','It holds the plug while you turn it.'],nameTag:['Tag S2','A name from the drawing.'],workOrder:['Work order','It names the drawing and the revision for the job.'],zoneCard:['Change note','It gives a zone on the drawing.']});
})();
