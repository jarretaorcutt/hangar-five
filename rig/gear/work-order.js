/* The bench of "The Work Order": everything one flight electronics box needs from the traveler to the last signature.
   Rig.Gear['work-order']() gives back {group, scene(name), ...}. The stations stand on the shared bench of rig/gear/kit.js, one at a time.
     desk    the traveler on its clipboard, the drawing, a pen and the inspection stamp
     shelf   three packages for one line of the parts list, each with its label
     esd     the static-safe bench: mat, ground cord, wrist strap, strap tester, humidity meter, and the things that do not belong there
     box     control box H5-2200. Here 1 unit is 1 inch. The test set stands behind it
   H.box({...}) sets how the box stands. Every value has a rest position, so a page that is loaded again can draw any moment of the job. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,GOLD,INS,WIRE,text,live,bench,stations,titleBlock}=Rig.Kit;
const ALU=['aluminum',{color:'#e6d7a0',rough:.42,dirt:[0,.05,0,0]}],BARE=['aluminum',{color:'#f2f5f6',rough:.6,metal:.7}],BLACK=['plastic',{color:'#1a1e22'}],GRN=['plastic',{color:'#14613c',rough:.4}],TINNED=['chrome',{color:'#d5dade',rough:.13}],DULL=['lead',{color:'#74797c',rough:.9}],STEEL=['stainless',{}],WALNUT='#17232c';
/** The eight lid screws in a ring, starting at the back left. */
const LID=[[-3.3,-2.3],[0,-2.3],[3.3,-2.3],[3.3,0],[3.3,2.3],[0,2.3],[-3.3,2.3],[-3.3,0]];
const POST=[[-2.55,-1.45],[2.0,-1.45],[2.0,1.45],[-2.55,1.45]],TERM=[-1.05,-.35,.35,1.05],COLOR=['red','black','white','blue'];
Rig.WorkOrder={LID,COLOR};

G['work-order']=()=>{
 const S={},H={S},put=(o,v)=>{if(o)o.visible=!!v},keep=k=>{k.group.userData.keep=true;return k.group};
 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // the desk
   const s=st('deskSet',0,0,0);
   const clip=s.part('woTraveler',-2.1,.06,.2,[0,.06,0]);clip.box(['wood',{color:'#8a5f3a',axis:'z'}],3.9,.1,5,0,0,0,{r:.05});clip.box(STEEL,1.5,.12,.42,0,.13,-2.28,{r:.05});clip.cyl(STEEL,.09,1.3,0,.2,-2.1,{axis:'x'});
   H.traveler=live(1000,1300,(g,w,h,q)=>{g.fillStyle='#d2cebf';g.fillRect(0,0,w,h);text(g,'WORK ORDER TRAVELER',60,110,48,WALNUT,{w:800});text(g,`WO 5-0417     CONTROL BOX H5-2200     REV ${q.rev||'C'}`,60,175,31);text(g,`S/N ${q.sn||'0000'}`,940,175,31,WALNUT,{a:'right',w:800});
    (q.rows||[]).forEach(([a,b,ok,bad],i)=>{const y=245+i*84;g.fillStyle='#b9b6a6';g.fillRect(60,y+42,880,2);text(g,a,60,y,36,WALNUT,{w:800});text(g,b,150,y,33,WALNUT,{w:600});g.strokeStyle=WALNUT;g.lineWidth=3;g.strokeRect(800,y-30,140,60);if(ok)text(g,bad?'?':'J5',870,y+3,42,bad?'#b3161d':'#0b6b57',{a:'center',w:800})});
    text(g,'Designed by J. A. Orcutt',60,h-50,30,'#4b5a64')});clip.print(H.traveler.m,3.6,4.5,0,.056,.25,[-PI/2,0,0]);
   const dr=s.part('woDrawing',2.2,.02,.1,[0,-.05,0]);dr.box(['paper',{color:'#f4f2ea'}],4.6,.02,3.6,0,0,0,{r:.005});
   dr.print(Rig.print(1380,1080,(g,w,h)=>{g.fillStyle='#d2cebf';g.fillRect(0,0,w,h);g.strokeStyle='#10181e';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);
     const X=x=>470+x*105,Y=y=>330+y*88;g.lineWidth=5;g.strokeRect(X(-3.6),Y(-2.6),7.2*105,5.2*88);g.lineWidth=4;g.strokeRect(X(-2.9),Y(-1.8),5.2*105,3.6*88);LID.forEach(([x,z],i)=>{g.beginPath();g.arc(X(x),Y(z),15,0,7);g.stroke();text(g,String(i+1),X(x)+(x>1?-26:x<-1?26:0),Y(z)+(x>1||x<-1?0:z>0?-28:30),24,'#1d2a33',{a:'center'})});
     g.lineWidth=4;g.strokeRect(X(3.6),Y(-.6),55,1.2*88);text(g,'J1',X(3.6)+72,Y(0),34);TERM.forEach((z,i)=>{g.beginPath();g.arc(X(2),Y(z),9,0,7);g.stroke();text(g,'E'+(i+1),X(1.55),Y(z),24,'#1d2a33',{a:'center'})});
     text(g,'NOTES',980,130,34,'#1d2a33',{w:800});['1. SOLDER E1 TO E4.','2. TORQUE ITEM 6','    12 IN-LB, CROSS','    PATTERN.','3. BOND TO BARE','    METAL. 2.5 MILLI-','    OHM MAXIMUM.','4. INSPECT BEFORE','    THE LID CLOSES.'].forEach((t,i)=>text(g,t,980,185+i*46,28,'#1d2a33',{w:600}));
     titleBlock(g,w-24,h-24,640,270,{title:'CONTROL BOX',no:'H5-2200',rev:'C'})}),4.5,3.52,0,.014,0,[-PI/2,0,0]);
   const pen=s.at(-.05,.1,2.3,[0,.5,0]);pen.cyl(['gloss',{color:'#1d4f91'}],.07,1.9,0,0,0,{axis:'x',bevel:.02});pen.cyl('chrome',.05,.3,-1.05,0,0,{axis:'x',r2:.015});pen.box('chrome',.7,.03,.06,.55,.09,0,{r:.01});
   const sp=s.part('woStamp',.35,0,-2);sp.cyl(['gloss',{color:'#7d1d22'}],.2,.5,0,.72,0,{bevel:.08});sp.cyl(['wood',{color:'#7c4a28'}],.13,.5,0,.42,0);sp.box(['wood',{color:'#7c4a28'}],.75,.2,.5,0,.12,0,{r:.04});sp.box('rubber',.68,.05,.44,0,.02,0,{r:.01})}

  { // the shelf: three packages for one line
   const s=st('shelfSet',0,0,-.2);s.box(['powder',{color:'#51606a'}],10.4,.1,3.4,0,.05,0,{r:.03});s.box(['powder',{color:'#51606a'}],10.4,3.5,.1,0,1.8,-1.65,{r:.03});for(const x of [-5.15,-1.72,1.72,5.15])s.box(['powder',{color:'#51606a'}],.08,1,3.3,x,.55,0,{r:.02});
   H.packs=[-3.43,0,3.43].map((x,i)=>{const p=s.part('woPack'+i,x,.1,0),L=live(640,470,(g,w,h,q)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.fillStyle='#1a659a';g.fillRect(0,0,w,62);text(g,'PACKAGE '+'ABC'[i],24,34,38,'#ffffff',{w:800});(q.lines||[]).forEach((t,j)=>text(g,t,24,122+j*68,j?35:44,WALNUT,{w:j?600:800}))});
     const tag=p.at(0,1.75,-1.35,[-.06,0,0]);tag.box('paper',3.1,2.28,.03,0,0,0,{r:.01});tag.print(L.m,3.04,2.23,0,0,.018);
     const kinds={},item=(n,f)=>{const q=p.at(0,0,.35);keep(q);f(q);kinds[n]=q.group;q.group.visible=false};
     item('card',q=>{q.box(['smoked',{color:'#8d98a3'}],2.7,.16,2,0,.1,0,{r:.05});q.box(GRN,2.1,.05,1.45,0,.1,0,{r:.01});for(const [a,b,c,d] of [[-.5,-.2,.6,.4],[.4,.3,.5,.35],[.5,-.35,.35,.3]])q.box(BLACK,c,.09,d,a,.17,b,{r:.02});q.box(['plastic',{color:'#d8b62a'}],.7,.012,.45,-.85,.19,.65,{r:.004})});
     item('conn',q=>{const a=['aluminum',{color:'#7c8a72',rough:.38}];q.cyl(a,.62,.3,0,.62,0,{axis:'z',bevel:.04});q.sleeve(a,.5,.7,.07,0,.62,.4,{axis:'z'});q.cyl(['plastic',{color:'#c9b98e'}],.42,.4,0,.62,.3,{axis:'z'});const pn=q.at();keep(pn);kinds.pins=pn.group;for(let j=0;j<5;j++){const x=j?Math.cos(j*PI/2)*.22:0,y=.62+(j?Math.sin(j*PI/2)*.22:0);q.cyl(BLACK,.055,.01,x,y,.5,{axis:'z',bevel:.001});pn.cyl(GOLD,.035,.3,x,y,.55,{axis:'z',bevel:.01})};q.box(a,1.25,1.25,.1,0,.62,-.1,{r:.04});COLOR.forEach((c,j)=>q.wire(INS(c),[V(-.1+j*.07,.62,-.2),V(-.3+j*.2,.4,-.6),V(-.8+j*.5,.08,-.45-j*.05)],.045))});
     item('gasket',q=>{const r=['rubber',{color:'#23272b'}];q.tube(r,[V(-1.1,.1,-.7),V(1.1,.1,-.7),V(1.1,.1,.7),V(-1.1,.1,.7),V(-1.1,.1,-.7)],.055,{bend:.2})});
     item('stake',q=>{q.cyl(['plastic',{color:'#e8e4d4'}],.27,1.7,0,.3,0,{axis:'x',bevel:.03});q.cyl(['plastic',{color:'#d8a23a'}],.22,1.1,.1,.3,0,{axis:'x'});q.cyl(['plastic',{color:'#e8e4d4'}],.4,.08,-.9,.3,0,{axis:'x'});q.cyl(['plastic',{color:'#e8e4d4'}],.1,.35,1,.3,0,{axis:'x',r2:.06});q.cyl(['plastic',{color:'#7d1d22'}],.13,.25,1.2,.3,0,{axis:'x'})});
     item('solder',q=>{const c=['plastic',{color:'#2f4a66'}];for(const y of [.06,1.1])q.cyl(c,.72,.1,0,y,0,{bevel:.03,seg:48});q.cyl(c,.3,1,0,.58,0);for(let j=0;j<12;j++)q.ring(TINNED,.55,.042,0,.15+j*.079,0,{seg:36});q.wire(TINNED,[V(.55,.3,.1),V(.8,.2,.3),V(1,.05,.7),V(.7,.05,1)],.04)});
     item('screw',q=>{for(let j=0;j<8;j++){const a=j*2.4;const z=q.at(-.9+(j%4)*.6,.1,-.4+(j>3)*.75,[0,a,0]);z.cyl(STEEL,.1,.14,0,0,0,{axis:'x',bevel:.02});const L2=z.at(.07);keep(L2);L2.cyl(STEEL,.055,1,.5,0,0,{axis:'x',bevel:.02});(kinds.long||(kinds.long=[])).push(L2.group)}});
     /** kind: what lies in front of the label. long: the screws of this package are a size too long. */
     return{set(kind,lines,long,sockets){kinds.pins.visible=!sockets;for(const n in kinds)if(n!=='long'&&n!=='pins')kinds[n].visible=n===kind;for(const o of kinds.long)o.scale.x=long?.72:.5;L.set({lines})}}})}

  { // the static-safe bench
   const s=st('esdSet',0,0,0),mat=s.part('woMat');mat.box(['rubber',{color:'#2b5f8f'}],7.4,.07,4.6,-.4,.035,.2,{r:.03});mat.cyl('brass',.12,.06,-3.75,.09,2.15);
   const g1=s.part('woGround');keep(g1);H.ground=g1.group;g1.cyl(BLACK,.17,.14,-3.75,.16,2.15);g1.wire(INS('green'),[V(-3.75,.2,2.15),V(-4.4,.16,2.1),V(-4.9,.1,1.2),V(-5.2,.14,-.6),V(-5.25,.5,-2.1)],.055);
   s.box(['powder',{color:'#d9dcd6'}],.9,.7,.25,-5.25,.6,-2.3,{r:.05});s.cyl('brass',.12,.2,-5.25,.6,-2.12,{axis:'z'});
   const band=s.part('woStrap');keep(band);H.strap=band.group;band.sleeve(['cloth',{color:'#1f4f94'}],.42,.3,.06,-1.9,.23,1.5,{seg:36});band.box('chrome',.24,.26,.1,-1.9,.23,1.95,{r:.03});band.helix(BLACK,.09,.075,16,.024,-1.75,.13,2.05,{rot:[0,0,-PI/2],steps:9});
   const wt=s.part('woTester',2,.07,-1.35,[-.3,0,0]);wt.box(['plastic',{color:'#e2e0d6'}],1.8,1.9,.5,0,.95,0,{r:.08});H.wt=live(360,300,(g,w,h,q)=>{g.fillStyle='#101c16';g.fillRect(0,0,w,h);text(g,'WRIST STRAP',w/2,40,30,'#8fb7a0',{a:'center'});text(g,q.t||'TOUCH',w/2,135,66,q.c||'#e8f2f5',{a:'center',w:800});text(g,q.r||'',w/2,225,40,q.c||'#e8f2f5',{a:'center'})},{glow:.6});wt.print(H.wt.m,1.35,1.05,0,1.28,.255);wt.cyl(STEEL,.3,.06,0,.4,.27,{axis:'z',bevel:.02});
   const rh=s.part('woHumid',4.55,.04,-1.6,[0,-.25,0]);rh.box('plastic',1.5,1.3,.3,0,.66,0,{r:.08});H.rh=live(320,260,(g,w,h,q)=>{g.fillStyle='#c5cfbf';g.fillRect(0,0,w,h);text(g,`${q.rh??40}%`,w/2,100,104,'#1b241d',{a:'center',w:800});text(g,'HUMIDITY',w/2,205,34,'#1b241d',{a:'center'})},{glow:.12});rh.print(H.rh.m,1.2,.98,0,.68,.155);
   const cup=s.part('woCup',1.1,.07,1.1);keep(cup);H.cup=cup.group;cup.lathe(['foam',{color:'#f4f2ec'}],[[.3,.94,.02],[.38,.98,.03],[.42,.93,.02],[.29,0,.03],[0,0]],0,0,0);cup.cyl(['plastic',{color:'#3a2114',rough:.15}],.33,.02,0,.82,0);
   const tape=s.part('woTape',2.35,.07,1.2,[0,-.4,0]);keep(tape);H.tape=tape.group;tape.box(['plastic',{color:'#30373d'}],1.7,.28,.65,0,.14,0,{r:.1});tape.sleeve(['smoked',{color:'#d9cfa8'}],.43,.36,.16,-.25,.62,0,{axis:'z'});tape.box(['plastic',{color:'#30373d'}],.3,.5,.6,.65,.35,0,{r:.08});
   const sl=s.part('woSleeve',-2.6,.08,-1.1,[0,.2,0]);keep(sl);H.sleeve=sl.group;sl.box(['paper',{color:'#f4f1e6'}],1.7,.012,2.1,0,.01,0,{r:.003});sl.box(['lens',{clear:.22}],1.85,.035,2.3,0,.02,0,{r:.01});
   const bag=s.part('woBag',-.5,.08,-.1);keep(bag);H.bag=bag.group;bag.box(['smoked',{color:'#7f8a94'}],3.4,.15,2.5,0,.1,0,{r:.06});bag.box(GRN,2.6,.05,1.75,0,.1,0,{r:.01});for(const [a,b,c,d] of [[-.6,-.2,.75,.5],[.5,.35,.6,.4],[.6,-.4,.4,.35]])bag.box(BLACK,c,.09,d,a,.15,b,{r:.02});bag.print(Rig.print(300,200,(g,w,h)=>{g.fillStyle='#e8c52c';g.fillRect(0,0,w,h);text(g,'STATIC',w/2,60,48,WALNUT,{a:'center',w:800});text(g,'SENSITIVE',w/2,120,44,WALNUT,{a:'center',w:800});text(g,'DEVICES',w/2,170,32,WALNUT,{a:'center'})}),.95,.63,-1,.182,.8,[-PI/2,0,0])}

  { // the box
   const s=st('boxSet',0,.02,.55);
   const ch=s.part('woCase');ch.box(ALU,7.2,.16,5.2,0,.08,0,{r:.04});for(const z of [-2.4,2.4])ch.box(ALU,7.2,1.75,.4,0,.95,z,{r:.04});ch.box(ALU,.4,1.75,4.5,-3.4,.95,0,{r:.03});
   ch.plate(ALU,Rig.form.rect(4.5,1.75),.4,3.4,.95,0,{rot:[0,PI/2,0],holes:[[0,.05,.52]]});for(const [x,z] of LID)ch.cyl(BLACK,.075,.02,x,1.825,z,{bevel:.002});
   for(const x of [-3.9,3.9])for(const z of [-1.8,1.8]){ch.box(ALU,.7,.14,.7,x,.07,z,{r:.03});ch.cyl(BLACK,.13,.01,x+(x>0?.08:-.08),.143,z,{bevel:.001})}
   ch.print(Rig.print(760,300,(g,w,h)=>{g.fillStyle='#22292e';g.fillRect(0,0,w,h);g.strokeStyle='#d8dde0';g.lineWidth=5;g.strokeRect(10,10,w-20,h-20);text(g,'CONTROL BOX',36,62,52,'#eef2f3',{w:800});text(g,'P/N H5-2200   REV C',36,128,38,'#eef2f3');text(g,'28 VDC   TRAINING PART',36,186,34,'#eef2f3');text(g,'Designed by J. A. Orcutt',36,246,32,'#b9c4cb')}),2.2,.87,1.7,.93,2.603);
   for(const [x,z] of POST)ch.cyl(STEEL,.15,.42,x,.36,z,{seg:6});
   // the bond strap on the front wall
   const bs=s.part('woBond');keep(bs);H.bond=bs.group;bs.cyl('copper',.26,.05,-1.7,.75,2.66,{axis:'z',bevel:.01,seg:36});bs.cyl(STEEL,.17,.12,-1.7,.75,2.74,{axis:'z',seg:6});bs.box('copper',.4,.05,.05,-1.98,.7,2.67,{r:.01,rot:[0,0,.25]});
   {const pts=[V(-2.1,.67,2.68),V(-2.6,.45,2.85),V(-3.1,.12,3.1),V(-4,.06,3.2),V(-4.8,.06,3)];for(let i=0;i<3;i++)bs.wire(TINNED,pts.map(p=>V(p.x,p.y,p.z+(i-1)*.06)),.045)}
   const pad=s.part('woPad');pad.cyl(BARE,.36,.012,-1.7,.75,2.603,{axis:'z',bevel:.002,seg:40});const pt=s.part('woPaint');keep(pt);H.paint=pt.group;pt.cyl(['gloss',{color:'#3f7f4d'}],.375,.02,-1.7,.75,2.612,{axis:'z',bevel:.004,seg:40});
   for(const [a,l] of [[.4,.42],[1.5,.46],[2.7,.41],[3.9,.45],[5.2,.43]])pt.cyl(['gloss',{color:'#3f7f4d'}],.1+.02*Math.sin(a*5),.014,-1.7+Math.cos(a)*l*.88,.75+Math.sin(a)*l*.88,2.606,{axis:'z',bevel:.004,seg:20});
   // connector J1 and its wires
   const j=s.part('woJ1');keep(j);H.j1=j.group;const ja=['aluminum',{color:'#7c8a72',rough:.38}];j.cyl(ja,.75,.1,3.65,1,0,{axis:'x',bevel:.02,seg:6});j.sleeve(ja,.5,.85,.06,4.0,1,0,{axis:'x',seg:44});for(const x of [3.95,4.15,4.35])j.ring(ja,.5,.022,x,1,0,{axis:'x'});j.cyl(['plastic',{color:'#c9b98e'}],.43,.6,3.8,1,0,{axis:'x',seg:40});j.cyl(['rubber',{color:'#5a6a5f'}],.42,.3,3.12,1,0,{axis:'x'});
   for(let i=0;i<5;i++){const a=i*PI/2+PI/4;j.cyl(BLACK,.066,.01,4.1,i?1+Math.sin(a)*.24:1,i?Math.cos(a)*.24:0,{axis:'x',bevel:.001})}
   H.pins=[0,1,2,3,4].map(i=>{const a=i*PI/2+PI/4,p=s.part('woPin'+i,0,i?1+Math.sin(a)*.24:1,i?Math.cos(a)*.24:0);keep(p);p.cyl(GOLD,.05,.34,4.2,0,0,{axis:'x',bevel:.02});return p.group});
   H.wires=TERM.map((z,i)=>{const p=s.part('woWire'+i);keep(p);const a=i*PI/2+PI/4,y0=1+Math.sin(a)*.2,z0=Math.cos(a)*.2;p.wire(INS(COLOR[i]),[V(3.0,y0,z0),V(2.7,y0+.12,z0*1.6),V(2.35,1.12,z*.8),V(2.0,1.02,z*.98),V(1.83,.97,z)],.062,{seg:10});p.wire(TINNED,[V(1.85,.97,z),V(1.68,.965,z+.02),V(1.55,.96,z+.13),V(1.42,.96,z)],.035);return p.group});
   const ends=COLOR.map((c,i)=>{const p=s.at();keep(p);const a=i*PI/2+PI/4,y0=1+Math.sin(a)*.2,z0=Math.cos(a)*.2;p.wire(INS(c),[V(3,y0,z0),V(2.75,y0+.3,z0*2),V(2.5,1.55+i*.07,(i-1.5)*.55),V(2.35,1.95,(i-1.5)*.8)],.062,{seg:10});p.wire(TINNED,[V(2.35,1.95,(i-1.5)*.8),V(2.32,2.12,(i-1.5)*.83)],.035);return p.group});H.ends=ends;
   const nk=s.part('woNick');keep(nk);H.nick=nk.group;{const a=3*PI/2+PI/4,y0=1+Math.sin(a)*.2,z0=Math.cos(a)*.2,z=TERM[3],w=Rig.form.sweep([V(3,y0,z0),V(2.7,y0+.12,z0*1.6),V(2.35,1.12,z*.8),V(2,1.02,z*.98),V(1.83,.97,z)],24),n=w.length,cut=(a,b)=>w.slice(Math.floor(a*n),Math.floor(b*n)+1);nk.add(Rig.form.tube(cut(.44,.66),.0645,{seg:12}),['copper',{rough:.4}]);for(let i=0;i<7;i++){const f=i/7*2*PI;nk.add(Rig.form.tube(cut(.44,.66).map((s,j)=>({...s,p:s.p.clone().add(V(0,Math.cos(f+j*.12)*.06,Math.sin(f+j*.12)*.06))})),.016,{seg:6}),'copper')}for(const [a,b] of [[.41,.445],[.655,.69]])nk.add(Rig.form.tube(cut(a,b),.074,{seg:12}),INS('blue'))}
   // the circuit card
   const c=s.part('woCard',-.3,.62,0);keep(c);H.card=c.group;c.plate(GRN,Rig.form.rect(5.2,3.5,.08),.07,0,0,0,{rot:[-PI/2,0,0],holes:[[-2.25,1.45,.08],[2.3,1.45,.08],[2.3,-1.45,.08],[-2.25,-1.45,.08]],bevel:.01});
   c.print(Rig.print(1040,700,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#2c8a5c';g.lineWidth=5;for(let i=0;i<13;i++){g.beginPath();g.moveTo(120+i*32,150+(i%4)*40);g.lineTo(120+i*32,330+i*12);g.lineTo(420+i*26,420+i*14);g.lineTo(860,120+i*36);g.stroke()}text(g,'H5-2210-1',80,650,40,'#e9f2ec');TERM.forEach((z,i)=>text(g,'E'+(i+1),800,350+z*200,34,'#e9f2ec'));text(g,'C4',345,115,30,'#e9f2ec');text(g,'U1',250,430,30,'#e9f2ec')},{transparent:true}),5.18,3.48,0,.037,0,[-PI/2,0,0]);
   const chip=(x,z,w,d,n)=>{c.box(BLACK,w,.13,d,x,.11,z,{r:.02});for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n;for(const e of [-1,1])c.box(TINNED,.045,.03,.13,x+u,.055,z+e*(d/2+.05),{r:.005})}};chip(-1.1,-.05,1.15,.8,9);chip(.35,.75,.7,.5,6);chip(.45,-.75,.75,.45,6);c.cyl(['aluminum',{color:'#4c5a86'}],.24,.42,-2.05,.25,.75,{bevel:.04,seg:36});c.cyl(['aluminum',{color:'#4c5a86'}],.24,.42,-2.05,.25,.15,{bevel:.04,seg:36});for(let i=0;i<6;i++)c.box(['plastic',{color:i%2?'#22282c':'#b89a6a'}],.24,.08,.12,-1.8+i*.42,.08,1.25,{r:.01});
   const cap=s.part('woCap',-1.6,.66,-1.15);keep(cap);H.cap=cap.group;cap.box(['plastic',{color:'#c49a5b',rough:.5}],.62,.26,.4,0,.13,0,{r:.03});for(const x of [-.3,.3])cap.box(TINNED,.1,.27,.42,x,.13,0,{r:.02});
   const cr=s.part('woCrack',-1.6,.66,-1.15);keep(cr);H.crack=cr.group;{const m=['plastic',{color:'#120c06',rough:1}];cr.wire(m,[V(-.13,.262,-.2),V(-.1,.262,-.1),V(-.02,.262,-.05),V(-.04,.262,.05),V(.06,.262,.1),V(.08,.262,.2),V(.06,.17,.203),V(.1,.05,.203)],.011);cr.wire(m,[V(-.02,.262,-.05),V(.08,.262,-.09),V(.14,.262,-.16)],.008)}
   // the terminals and their joints
   H.good=[];H.dull=[];H.burnt=[];TERM.forEach((z,i)=>{const p=s.part('woE'+(i+1),1.42,.655,z);p.cyl(TINNED,.13,.05,0,.025,0);p.cyl(TINNED,.065,.42,0,.21,0);p.cyl(TINNED,.12,.05,0,.44,0);p.cyl(TINNED,.12,.045,0,.2,0);
    const a=p.at();keep(a);a.lathe(TINNED,[[.066,.4],[.075,.35,.05],[.16,.3,.05],[.16,.27,.04],[.085,.23]],0,0,0,{seg:24});a.ball(TINNED,.09,.13,.3,.01,{seg:16});H.good.push(a.group);
    const b=p.at();keep(b);for(const [x,y,q,r] of [[.02,.32,.07,.13],[-.08,.29,-.04,.1],[.12,.33,-.03,.1],[.05,.39,-.05,.08],[.17,.29,.04,.07]])b.ball(DULL,r,x,y,q,{seg:10});H.dull.push(b.group);
    const d=p.at();keep(d);d.cyl(['plastic',{color:'#3a2a18',rough:1}],.27,.012,0,.006,0);d.ball(['lead',{color:'#4d4a46'}],.12,.03,.3,0,{seg:12});H.burnt.push(d.group)});
   H.cardScrews=POST.map(([x,z],i)=>{const p=s.part('woCardScrew'+i,x,.68,z);keep(p);p.cyl(STEEL,.14,.1,0,.03,0);p.cyl(BLACK,.065,.01,0,.082,0,{seg:6,bevel:.001});return p.group});
   const sk=s.part('woStake');keep(sk);H.stake=sk.group;for(const [x,z] of [[2.12,-.5],[2.12,.5]]){const m=['plastic',{color:'#d8a23a',rough:.25}];sk.ball(m,.17,x,1.02,z,{seg:16});sk.ball(m,.13,x+.08,1.0,z+.12,{seg:14})}
   const ga=s.part('woGasket');keep(ga);H.gasket=ga.group;ga.tube(['rubber',{color:'#23272b'}],[V(-3.05,1.84,-2.08),V(3.05,1.84,-2.08),V(3.05,1.84,2.08),V(-3.05,1.84,2.08),V(-3.05,1.84,-2.08)],.05,{bend:.15});
   const ld=s.part('woLid');keep(ld);H.lid=ld.group;ld.plate(ALU,Rig.form.rect(7.2,5.2,.12),.12,0,1.93,0,{rot:[-PI/2,0,0],holes:LID.map(([x,z])=>[x,-z,.1]),bevel:.015});ld.print(Rig.print(1200,800,(g,w,h)=>{g.clearRect(0,0,w,h);LID.forEach(([x,z],i)=>text(g,String(i+1),w/2+x*166+(x>1?-62:x<-1?62:0),h/2+z*154+(Math.abs(x)<1?(z>0?-62:62):0),46,'#2a3036',{a:'center',w:800}));text(g,'H5-2200',w/2,h/2-20,90,'#2a3036',{a:'center',w:800});text(g,'CONTROL BOX',w/2,h/2+62,46,'#2a3036',{a:'center'})},{transparent:true}),7.1,4.73,0,1.993,0,[-PI/2,0,0]);
   H.lidScrews=LID.map(([x,z],i)=>{const p=s.part('woLid'+(i+1),x,1.99,z);keep(p);p.cyl(STEEL,.16,.12,0,.06,0);p.cyl(BLACK,.075,.01,0,.122,0,{seg:6,bevel:.001});const m=p.at();keep(m);m.box(['gloss',{color:'#d9341f'}],.06,.014,.34,.08,.125,.1,{r:.003});H['stripe'+(i+1)]=m.group;return p.group});
   // tools
   const iron=s.part('woIron');keep(iron);H.iron=iron.group;{const q=iron.at(0,0,0,[0,0,-.75]);q.lathe('copper',[[0,0],[.03,.02],[.07,.32,.03],[.075,.62]].reverse(),0,0,0,{seg:20});q.cyl('steel',.075,.95,0,1.05,0);q.cyl(STEEL,.12,.3,0,1.6,0);q.cyl(['rubber',{color:'#1f4f94'}],.19,1.5,0,2.45,0,{bevel:.06});q.wire(BLACK,[V(0,3.2,0),V(0,3.8,0),V(.5,4.4,-.4),V(1.4,4.3,-1.4)],.07)}
   const drv=s.part('woDriver');keep(drv);H.driver=drv.group;drv.cyl(STEEL,.07,1.4,0,.7,0,{seg:6});drv.cyl('steel',.16,.4,0,1.5,0);drv.cyl(['rubber',{color:'#c33f2a'}],.34,1.5,0,2.4,0,{bevel:.1});for(let i=0;i<10;i++){const a=i/10*2*PI;drv.cyl(['rubber',{color:'#8a2a1c'}],.045,1.2,Math.cos(a)*.33,2.4,Math.sin(a)*.33,{seg:8})}drv.cyl(['aluminum',{color:'#39424a'}],.3,.25,0,1.75,0);
   H.torque=live(300,120,(g,w,h,q)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,q.v||'12 in-lb',w/2,h/2+4,56,WALNUT,{a:'center',w:800})});drv.print(H.torque.m,.5,.2,0,1.75,.305);
   const lost=s.part('woLost',1.05,.755,1.28,[0,.35,0]);keep(lost);H.lost=lost.group;lost.cyl(STEEL,.07,.8,0,0,0,{axis:'x',seg:6});lost.cyl(STEEL,.1,.25,-.3,0,0,{axis:'x',seg:6});
   const tag=s.part('woTag',-3.3,0,3.05,[0,.25,0]);keep(tag);H.tag=tag.group;tag.box(['paper',{color:'#c9282b'}],1.5,2.1,.04,0,1.1,0,{r:.05});tag.print(Rig.print(420,590,(g,w,h)=>{g.fillStyle='#c9282b';g.fillRect(0,0,w,h);text(g,'HOLD',w/2,120,120,'#ffffff',{a:'center',w:800});text(g,'NONCONFORMING',w/2,215,42,'#ffffff',{a:'center',w:800});text(g,'Do not use',w/2,300,42,'#ffffff',{a:'center'});text(g,'NCR 5-031',w/2,385,46,'#ffffff',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,540,27,'#ffffff',{a:'center'})}),1.44,2.02,0,1.1,.024);tag.wire(BLACK,[V(0,2.05,0),V(.1,2.5,-.2),V(.5,2.4,-.6)],.03);
   // the test set
   const t=s.part('woTest',.2,2.3,-3.2);keep(t);H.test=t.group;t.box(['wood',{color:'#a97b4e',axis:'x'}],8.6,.18,1.9,0,-.09,0,{r:.04});for(const x of [-4.1,4.1])t.box(['powder',{color:'#3a454d'}],.18,2.1,1.7,x,-1.23,0,{r:.04});t.box(['powder',{color:'#d9dcd6'}],7.4,3.7,1,0,1.88,0,{r:.1});t.box(['powder',{color:'#2c3a44'}],7.1,3.4,.05,0,1.88,.5,{r:.04});
   H.screen=live(1200,640,(g,w,h,q)=>{g.fillStyle='#0c1a22';g.fillRect(0,0,w,h);text(g,q.t||'TEST SET TS-5',46,62,50,'#8fd6ea',{w:800});(q.rows||[]).forEach(([a,b,c,ok],i)=>{const y=175+i*112;text(g,a,46,y,48,'#e8f2f5');text(g,b,w-250,y,54,ok===undefined?'#e8f2f5':ok?'#7eeab0':'#ff9a86',{a:'right',w:800});text(g,ok===undefined?'':ok?'PASS':'FAIL',w-215,y,48,ok?'#7eeab0':'#ff9a86',{w:800});text(g,c||'',46,y+42,29,'#9db9c6')})},{glow:.6});t.print(H.screen.m,4.9,2.61,-.85,2.05,.53);
   for(let i=0;i<3;i++){t.cyl(['gloss',{color:['#4aa96c','#e0b13a','#d24638'][i]}],.17,.12,2.55,3-i*.62,.58,{axis:'z',bevel:.03});t.cyl('chrome',.1,.12,3.1,3-i*.62,.58,{axis:'z'})}
   const cb=s.part('woCable');keep(cb);H.cable=cb.group;cb.cyl(ja,.62,.8,4.45,1,0,{axis:'x',bevel:.05});cb.cyl(BLACK,.4,.6,5.1,1,0,{axis:'x',bevel:.08});cb.wire(BLACK,[V(5.3,1,0),V(5.9,.9,-.1),V(6,1.1,-1.3),V(5.2,2.4,-2.3),V(3.5,3,-2.6)],.17,{seg:12})}
 },{scale:1});
 H.group=out;H.at='';
 H.scene=name=>{for(const n in S)S[n].visible=n===name+'Set';H.at=name;Rig.current?.rig.shade();return H};
 H.desk=q=>{H.traveler.set(q);return H};
 H.esd=(q={})=>{put(H.cup,!q.clean?.includes('cup'));put(H.tape,!q.clean?.includes('tape'));put(H.sleeve,!q.clean?.includes('sleeve'));put(H.ground,q.ground);H.rh.set({rh:q.rh});H.wt.set(q.tested==='pass'?{t:'PASS',r:'1.0 megohm',c:'#7eeab0'}:q.tested==='fail'?{t:'FAIL',r:'open cord',c:'#ff9a86'}:{});put(H.bag,q.bag!==false);put(H.strap,true);Rig.current?.rig.shade();return H};
 /** How the box stands. joints: a list like ['good','dull',...]. defect: nick, paint, pin, crack. gap: how far the lid stands off at the far edge. */
 H.box=(q={})=>{const J=q.joints||[],lid=q.lid;
  put(H.card,q.card);H.card.position.y=.62;put(H.cap,q.card);put(H.crack,q.card&&q.defect==='crack');H.cardScrews.forEach(o=>put(o,q.card&&q.cardScrews));
  put(H.j1,q.j1);H.pins.forEach((p,i)=>{put(p,q.j1&&!q.sockets);p.position.x=q.defect==='pin'&&i===2?-.2:0});
  for(let i=0;i<4;i++){const e=out.userData.e||(out.userData.e=[1,2,3,4].map(n=>find('woE'+n)));put(e[i],q.card);put(H.wires[i],q.j1&&J[i]);put(H.ends[i],q.j1&&!J[i]);put(H.good[i],J[i]==='good');put(H.dull[i],J[i]==='dull');put(H.burnt[i],J[i]==='burnt')}
  put(H.nick,q.defect==='nick'&&J[3]);put(H.bond,q.bond);put(H.paint,q.defect==='paint');put(H.stake,q.stake);put(H.gasket,q.gasket);put(H.lost,q.lost&&!lid);
  put(H.lid,lid||q.lidAside);H.lid.position.set(0,0,0);H.lid.rotation.set(0,0,0);if(q.lidAside&&!lid){H.lid.position.set(-4.3,1.4,-3.1);H.lid.rotation.set(PI/2-.12,0,0)}if(q.gap)H.lid.rotation.x=.012,H.lid.position.y=.045;
  H.lidScrews.forEach((o,i)=>{put(o,lid&&(q.screws||[]).includes(i+1));put(H['stripe'+(i+1)],q.stripes);o.position.y=1.99+(q.gap?.045-LID[i][1]*.012:0)});
  put(H.tag,q.tag);put(H.test,q.test);put(H.cable,q.test);put(H.iron,q.iron);put(H.driver,q.driver);H.screen.set(q.screen||{});Rig.current?.rig.shade();return H};
 const find=n=>{let f=null;out.traverse(o=>{if(o.userData.part===n)f=o});return f};H.find=find;
 /** Where the iron and the driver stand, in the room's own measure. */
 H.toIron=i=>{H.iron.position.set(1.42,.98,TERM[i]);Rig.current?.rig.shade()};H.toScrew=i=>{const [x,z]=LID[i-1];H.driver.position.set(x,2.08,z);Rig.current?.rig.shade()};
 return H};

const P=Rig.PARTS||(Rig.PARTS={});Object.assign(P,{woTraveler:['Traveler','It goes with the box from the first step to the last.'],woDrawing:['Drawing','What the box must be.'],woStamp:['Stamp','It says who did the work.'],woMat:['Static mat','It drains charge to ground.'],woGround:['Ground cord','It ties the mat to earth.'],woStrap:['Wrist strap','It drains charge from you.'],woTester:['Strap tester','Touch it with the strap on.'],woHumid:['Humidity meter','Dry air makes more static.'],woCup:['Foam cup','It holds a charge.'],woTape:['Tape','Pulling tape makes a charge.'],woSleeve:['Plastic sleeve','It holds a charge.'],woBag:['Circuit card','In its static shielding bag.'],woCase:['Case','Machined aluminum with a gold colored finish.'],woBond:['Bond strap','It joins the case to the aircraft.'],woPad:['Bond pad','Bare metal.'],woPaint:['Bond pad','Look at what is under the lug.'],woJ1:['Connector J1','Power and signals come in here.'],woCard:['Circuit card','H5-2210.'],woCap:['Capacitor C4','It smooths the supply.'],woCrack:['Capacitor C4','Look at its top.'],woNick:['Blue wire','Look at its insulation.'],woStake:['Staking','It holds the wires still.'],woGasket:['Gasket','It seals the lid.'],woLid:['Lid','Eight screws hold it.'],woIron:['Soldering iron','Hot.'],woDriver:['Torque driver','It clicks at the set value.'],woTag:['Hold tag','This box must not be used.'],woTest:['Test set','Bond, insulation, then power.'],woCable:['Test cable','It plugs into J1.'],woLost:['Driver bit','It belongs in the tool tray.']});
for(let i=0;i<3;i++)P['woPack'+i]=['Package '+'ABC'[i],'Read its label.'];for(let i=0;i<4;i++){P['woE'+(i+1)]=['Terminal E'+(i+1),'A wire is soldered here.'];P['woWire'+i]=['Wire',COLOR[i]+'.'];P['woCardScrew'+i]=['Card screw','One of four.']}for(let i=0;i<5;i++)P['woPin'+i]=['Contact','In connector J1.'];for(let i=1;i<9;i++)P['woLid'+i]=['Lid screw '+i,'One of eight.'];
})();
