/* The drone shop: everything the lesson "Build and bench test a drone" picks up, wires, turns and tests.
   Rig.Gear['drone-build']() gives back {group, scene(name,how)} and the moving pieces.
   Rig.Drone holds the quadcopter itself, so the other drone lessons can fly the same machine.

   The drone is built at 1 unit = 100 mm, after common 500 mm kits: 500 mm from motor to motor across the middle, 2216 motors, 10 inch props, 144 mm plates.
   The student stands behind it. The nose points away (-z) and its right side is on the student's right (+x).
   Stations: drone (with tablet, leveling board, balance stand), screw, joints, xt, board, supply, props, packs, charger.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,GOLD,TIN,MAT,INS,smooth,skinOf,text,live,bench,stations,titleBlock}=Rig.Kit;
/** plate, hole, spare: this training motor, in mm. draw: what this training drone draws with its motors still, in amps. cell: volts. */
const FACTS={plate:3,hole:4,spare:1,screw:6,draw:.35,limit:[.4,.6],store:3.8,full:4.2,low:3.0,cells:4};
Rig.DroneBuild={FACTS};

const BLOCK=['aluminum',{color:'#aeb7bd',rough:.3,grain:[40,.003,.03,.02],streak:[0,0,0,0]}],CARBON=['plastic',{color:'#24282c',rough:.34,coat:[.55,.22]}],ALU=['aluminum',{color:'#b9c0c5',rough:.32}],DARK=['aluminum',{color:'#2a2f35',rough:.3}],NYLON=['plastic',{color:'#16191c',rough:.5}],WHITE='#eef2f3';
const shade=()=>Rig.current?.rig.shade();

/* ---------- the quadcopter ---------- */
/** One two-blade propeller, turning about y. dir 1 turns counterclockwise seen from above, -1 clockwise. The leading edge is thick and high. */
function propeller(k,dir,R=1.27,mat=NYLON){
 const s=R/1.27,at=(turn)=>(u,v)=>{const r=mix(.07,1.27,u),tip=Math.sqrt(Math.max(.02,1-Math.max(0,(u-.93)/.07)**2)),c=(u<.3?mix(.15,.27,smooth(u/.3)):mix(.27,.13,(u-.3)/.7))*tip,b=Math.min(.7,Math.atan(1.14/(2*PI*r))),f=v*2*PI,t=Math.cos(f),th=mix(.05,.017,u),y=Math.sin(f)*th*.5*(1+.5*t)+.05*c*(1-t*t),e=t*c/2;
  const x=r,z=-dir*(e*Math.cos(b)-y*Math.sin(b)),h=e*Math.sin(b)+y*Math.cos(b);return[turn*x*s,h*s,turn*z*s]};
 for(const t of [1,-1])k.add(skinOf(34,18,at(t),null,dir<0),mat);
 k.lathe(mat,[[0,.05],[.075,.05,.015],[.075,-.05,.015],[0,-.05]].map(([a,b,c])=>c?[a*s,b*s,c*s]:[a*s,b*s]),0,0,0,{seg:28});return k}
/** An outrunner motor standing on y=0. Its base and copper stay still. Gives back the bell, which turns. */
function motor(k,color='#c2382e',s=1){
 const q=k.at();q.group.scale.setScalar(s);
 q.cyl(ALU,.13,.035,0,.0175,0,{bevel:.008,seg:32});q.cyl(ALU,.05,.2,0,.12,0,{seg:20});for(let i=0;i<4;i++){const a=i*PI/2;q.box(ALU,.12,.03,.07,Math.cos(a)*.12,.015,Math.sin(a)*.12,{r:.01,rot:[0,-a,0]})}
 for(let i=0;i<12;i++){const a=i/12*2*PI;q.box('copper',.052,.11,.034,Math.cos(a)*.085,.115,Math.sin(a)*.085,{r:.012,rot:[0,-a,0]});q.box('steel',.012,.09,.052,Math.cos(a)*.117,.115,Math.sin(a)*.117,{r:.003,rot:[0,-a,0]})}
 const b=q.at(0,.05,0);b.group.userData.keep=true;b.sleeve(DARK,.142,.15,.016,0,.095,0,{seg:44,bevel:.005});
 const holes=[];for(let i=0;i<6;i++){const a=i/6*2*PI;holes.push([Math.cos(a)*.082,Math.sin(a)*.082,.026])}const ring=[];for(let i=0;i<28;i++){const a=i/28*2*PI;ring.push([Math.cos(a)*.14,Math.sin(a)*.14])}
 b.plate(['gloss',{color}],ring,.018,0,.178,0,{holes,rot:[-PI/2,0,0],bevel:.004});b.cyl('steel',.026,.2,0,.24,0,{seg:14,bevel:.005});b.cyl(['gloss',{color}],.05,.03,0,.2,0,{seg:20,bevel:.006});return b.group}
/** The nut that holds a propeller. */
const nut=(k,color,y=0)=>{k.lathe(['gloss',{color}],[[0,.1],[.02,.1,.01],[.055,.045,.02],[.055,0],[0,0]],0,y,0,{seg:6,steps:1})};
const CORNER={1:[PI/4,1],2:[PI*1.25,1],3:[PI*.75,-1],4:[PI*1.75,-1]},ARM=2.5,MOTOR={},Y=2.0;for(const n in CORNER){const a=CORNER[n][0];MOTOR[n]=[Math.cos(a)*ARM,Math.sin(a)*-ARM]}
/** A curved arrow lying flat, to show which way something turns. dir 1 is counterclockwise from above. */
const arrowPic=(dir,c='#ffffff')=>Rig.print(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.save();if(dir<0){g.translate(w,0);g.scale(-1,1)}g.strokeStyle=c;g.fillStyle=c;g.lineWidth=24;g.beginPath();g.arc(128,128,96,-.35,-PI*1.55,true);g.stroke();const a=-PI*1.55,x=128+Math.cos(a)*96,y=128+Math.sin(a)*96;g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-34,6);g.lineTo(34,6);g.lineTo(0,-46);g.closePath();g.fill();g.restore()},{transparent:true});
/** The whole aircraft with its feet on y=0. p is the start of every part name, so each lesson can name its own. */
function model(k,p,o={}){
 const D={bell:{},prop:{},arrow:{},esc:{}},f=k.part(p+'Frame'),o8=(r,c)=>[[-r,-r+c],[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c]].map(q=>[...q,.05]);
 const slots=[[0,.52,.1],[0,-.52,.1],[.52,0,.1],[-.52,0,.1],[.22,.2,.05],[-.22,.2,.05],[.22,-.2,.05],[-.22,-.2,.05]];
 for(const y of [Y,Y+.3])f.plate(CARBON,o8(.72,.26),.03,0,y,0,{rot:[-PI/2,0,0],holes:slots,bevel:.006});
 for(const n in CORNER){const [a,dir]=CORNER[n],g=f.at(0,Y+.15,0,[0,a,0]);g.cyl(CARBON,.08,1.98,1.52,0,0,{axis:'x',seg:24,bevel:.01});for(const x of [.58,.86])g.box(NYLON,.16,.26,.26,x,0,0,{r:.03});for(const x of [.58,.86])for(const z of [-.1,.1])g.cyl('steel',.026,.36,x,.02,z,{seg:10,bevel:.008});
  g.sleeve(DARK,.1,.22,.018,2.42,0,0,{axis:'x',seg:26});g.cyl(DARK,.17,.03,ARM,.095,0,{seg:30,bevel:.008});g.cyl(DARK,.17,.03,ARM,-.095,0,{seg:30,bevel:.008});
  const w=k.at(0,Y+.15,0,[0,a,0]),e=w.part(p+'Esc'+n,1.42,.12,0);D.esc[n]=e.group;e.box(['plastic',{color:'#1c4f8f',rough:.3,coat:[.5,.2]}],.52,.085,.24,0,0,0,{r:.035});e.print(Rig.print(256,110,(c,W,h)=>{c.fillStyle='#e9edf0';c.fillRect(0,0,W,h);text(c,'ESC 20A',W/2,42,46,'#14222c',{a:'center',w:800});text(c,'3-4S  J. A. ORCUTT',W/2,86,20,'#14222c',{a:'center'})}),.38,.16,0,.044,0,[-PI/2,0,0]);
  for(const [z,x] of [[-.07,.03],[0,0],[.07,-.03]])e.wire(INS('black'),[V(.25,0,z),V(.5,.01,z),V(.8+x,-.005,z*.9),V(.95,.03,z*.6)],.018,{seg:8});e.wire(INS('red'),[V(-.25,0,-.05),V(-.5,-.02,-.05),V(-.78,-.12,-.06)],.024,{seg:8});e.wire(INS('black'),[V(-.25,0,.05),V(-.5,-.02,.05),V(-.78,-.12,.06)],.024,{seg:8});
  const m=w.part(p+'M'+n,ARM,.11,0);D.bell[n]=motor(m,dir>0?'#d08a26':'#a9b2b8',1.12);
  const pr=w.part(p+'Prop'+n,ARM,.46,0);pr.group.userData.keep=true;propeller(pr,dir);nut(pr,dir>0?'#d08a26':'#a9b2b8',.05);D.prop[n]=pr.group;pr.group.rotation.y=.6+n*.5;
  D.arrow[n]={};for(const d of [1,-1]){const ar=k.at(Math.cos(a)*ARM,Y+.66,-Math.sin(a)*ARM);ar.group.userData.keep=true;ar.print(arrowPic(d,o.arrow||'#ffd35c'),.95,.95,0,0,0,[-PI/2,0,0]);ar.group.visible=false;D.arrow[n][d]=ar.group}}
 {const l=k.part(p+'Legs');for(const s of [-1,1]){l.box(NYLON,.16,.2,.34,s*.5,Y-.1,0,{r:.04});l.tube(CARBON,[V(s*.52,Y-.12,0),V(s*1.06,.09,0)],.055,{seg:16});l.cyl(CARBON,.055,2.3,s*1.08,.085,0,{axis:'z',seg:16});for(const z of [-.95,.95])l.cyl(['foam',{color:'#1b1d20'}],.085,.36,s*1.08,.085,z,{axis:'z',seg:18,bevel:.02});l.box(NYLON,.17,.17,.2,s*1.075,.1,0,{r:.04})}}
 for(const x of [-.3,.3]){f.cyl(CARBON,.05,2.0,x,Y-.13,0,{axis:'z',seg:16});for(const z of [-.4,.4])f.box(NYLON,.13,.13,.12,x,Y-.1,z,{r:.03})}
 f.box(CARBON,.78,.03,1.35,0,Y-.2,0,{r:.012});
 const b=k.part(p+'Batt',0,Y-.415,0);b.group.userData.keep=true;D.batt=b.group;pack(b,1.55,.46,.36);for(const z of [-.36,.36]){b.box(['cloth',{color:'#23272b'}],.5,.012,.16,0,-.186,z,{r:.004});for(const x of [-.245,.245])b.box(['cloth',{color:'#23272b'}],.014,.41,.16,x,.015,z,{r:.004})}
 b.wire(INS('red'),[V(.08,.02,.77),V(.09,.03,1.0),V(.2,.2,1.12),V(.24,.42,.98)],.034,{seg:10});b.wire(INS('black'),[V(-.02,.02,.77),V(0,.03,1.0),V(.12,.2,1.12),V(.17,.42,.98)],.034,{seg:10});b.box(['plastic',{color:'#e6b521'}],.17,.17,.09,.2,.5,.94,{r:.02});
 const c=k.part(p+'Fc',0,Y+.33,0);c.group.userData.keep=true;D.fc=c.group;c.box(['powder',{color:'#20262b'}],.46,.13,.86,0,.085,0,{r:.03});c.box(ALU,.4,.02,.78,0,.155,0,{r:.01});for(const x of [-.15,.15])for(const z of [-.32,.32])c.box(['foam',{color:'#30363b'}],.1,.03,.1,x,.008,z,{r:.008});for(const x of [-.238,.238])for(const z of [-.26,-.06,.14])c.box(['plastic',{color:'#e9e6da'}],.03,.06,.14,x,.085,z,{r:.008});
 c.print(Rig.print(400,780,(g,w,h)=>{g.fillStyle='#262d33';g.fillRect(0,0,w,h);g.fillStyle='#ffd35c';g.beginPath();g.moveTo(w/2,60);g.lineTo(w/2+110,250);g.lineTo(w/2+42,250);g.lineTo(w/2+42,430);g.lineTo(w/2-42,430);g.lineTo(w/2-42,250);g.lineTo(w/2-110,250);g.closePath();g.fill();text(g,'FRONT',w/2,490,58,'#ffd35c',{a:'center',w:800});text(g,'FC-1',w/2,600,84,WHITE,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,700,28,'#b9c4ca',{a:'center'})}),.38,.74,0,.1665,0,[-PI/2,0,0]);
 const q=k.part(p+'Gps',0,Y+.315,.56);D.gps=q.group;q.cyl(NYLON,.13,.05,0,.025,0,{seg:28});q.cyl(CARBON,.035,o.mast??1.15,0,(o.mast??1.15)/2,0,{seg:14});{const t=q.at(0,(o.mast??1.15),0);t.lathe(['plastic',{color:'#1d2226'}],[[0,.13],[.24,.13,.05],[.27,.02,.02],[.27,0],[0,0]],0,0,0,{seg:44});t.print(Rig.print(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='#ffd35c';g.beginPath();g.moveTo(128,26);g.lineTo(166,100);g.lineTo(90,100);g.closePath();g.fill();text(g,'GPS',128,142,54,WHITE,{a:'center',w:800});text(g,'COMPASS',128,192,30,WHITE,{a:'center',w:800})},{transparent:true}),.42,.42,0,.132,0,[-PI/2,0,0])}
 q.wire(INS('black'),[V(0,.95*(o.mast??1.15),.045),V(.05,.4,.05),V(.12,.08,-.05),V(.2,.05,-.32)],.014,{seg:6});
 const r=k.part(p+'Rx',-.5,Y+.36,.28);D.rx=r.group;r.box(['plastic',{color:'#2b2f34'}],.2,.08,.36,0,.0,0,{r:.02});r.print(Rig.print(160,280,(g,w,h)=>{g.fillStyle='#e7eaec';g.fillRect(0,0,w,h);text(g,'RX',w/2,100,80,'#14222c',{a:'center',w:800});text(g,'2.4 GHz',w/2,200,34,'#14222c',{a:'center'})}),.15,.26,0,.041,0,[-PI/2,0,0]);for(const s of [-1,1])r.wire(INS('black'),[V(-.04*s,.02,.17),V(-.12-.06*s,.1,.34),V(-.28-.12*s,.32,.52-.14*s)],.011,{seg:6});
 const w=k.part(p+'Power',0,Y+.15,.66);D.power=w.group;w.box(['plastic',{color:'#1f6b3d'}],.42,.05,.26,0,-.06,-.1,{r:.01});w.box(NYLON,.24,.12,.16,0,.0,-.08,{r:.02});w.box(['plastic',{color:'#e6b521'}],.17,.17,.12,.0,-.02,.16,{r:.02});w.wire(INS('red'),[V(.05,-.02,.0),V(.05,-.02,.12)],.034);w.wire(INS('black'),[V(-.05,-.02,.0),V(-.05,-.02,.12)],.034);
 D.props=v=>{for(const n in D.prop)D.prop[n].visible=v;shade()};D.arrows=l=>{for(const n in D.arrow)for(const d of [1,-1])D.arrow[n][d].visible=!!l&&l[n]===d;shade()};
 /** Turn motor n by a radians the way it goes. */
 D.spin=(n,a,dir)=>{const d=dir??CORNER[n][1];D.bell[n].rotation.y+=a*d;D.prop[n].rotation.y+=a*d;shade()};
 return D}
/** A lithium polymer pack lying along z: length, width, height. swell bows its faces out. */
function pack(k,L,w,h,o={}){
 const n=o.swell||0,c=o.color||'#2456a6',mat=['plastic',{color:c,rough:.3,coat:[.45,.2]}];
 if(!n)k.box(mat,w,h,L,0,0,0,{r:.045*w/.46});
 else k.add(skinOf(30,48,(u,v)=>{const z=mix(-L/2,L/2,u),e=Math.min(1,Math.min(u,1-u)/.035),q=Math.sqrt(1-(1-e)**2),a=v*2*PI,P=5,cx=Math.cos(a),sy=Math.sin(a),k1=(Math.abs(cx)**P+Math.abs(sy)**P)**(-1/P),b=1+n*Math.sin(u*PI)*Math.abs(sy)**.5;return[cx*k1*w/2*(.93+.07*q),sy*k1*h/2*b*(.9+.1*q),z]},null,o.flip),['plastic',{color:c,rough:.3,coat:[.45,.2],side:T.DoubleSide}]);
 if(n)for(const s of [-1,1])k.box(mat,w*.9,h*.86,.03,0,0,s*(L/2-.012),{r:.012});
 k.box(['plastic',{color:'#15181b'}],w*.92,h*.88,.03,0,0,L/2,{r:.01});
 if(!o.plain)k.print(Rig.print(760,220,(g,W,H)=>{g.fillStyle='#f0f2ee';g.fillRect(0,0,W,H);text(g,'LiPo 4S',30,62,74,'#14222c',{w:800});text(g,'5000 mAh',30,140,52,'#14222c');text(g,'FULL 16.8 V',420,62,46,'#a81f1f',{w:800});text(g,'STORE 15.2 V',420,128,46,'#1c6b3a',{w:800});text(g,'Designed by J. A. Orcutt',30,194,24,'#14222c')}),L*.8,w*.62*(o.tall||1),o.side?w/2+.004:0,o.side?0:h/2*(1+n)+.004,0,o.side?[0,PI/2,0]:[-PI/2,0,PI/2])}
/** An XT60 plug, big: its two solder cups point to +z. One end of the body is cut at the corners, so it goes together only one way. */
function xt60(k,o={}){
 const y=['plastic',{color:'#e8b61f',rough:.4}];k.plate(y,[[-2,-1,.12],[1.35,-1,.12],[2,-.4,.12],[2,.4,.12],[1.35,1,.12],[-2,1,.12]],2.4,0,0,-1.2,{bevel:.08});k.plate(['plastic',{color:'#d9a714',rough:.4}],[[-1.7,-.72,.1],[1.2,-.72,.1],[1.65,-.3,.1],[1.65,.3,.1],[1.2,.72,.1],[-1.7,.72,.1]],1.6,0,0,-3.1,{bevel:.06});
 for(const [x,n] of [[-.92,'+'],[.92,'−']]){const c=k.part(o.names?o.names[n==='+'?0:1]:'cup',x,0,.02);c.sleeve(GOLD,.43,1.05,.07,0,0,.5,{axis:'z',seg:44,bevel:.02});c.cyl(['brass',{color:'#c99a3c'}],.37,.05,0,0,.1,{axis:'z',seg:32});
  k.print(Rig.print(128,128,(g,w)=>{g.clearRect(0,0,w,w);text(g,n,64,70,130,'#3b2a00',{a:'center',w:800})},{transparent:true}),.42,.42,x,.72,.008)}return k}
Rig.Drone={model,propeller,motor,nut,pack,xt60,arrowPic,MOTOR,CORNER,Y,CARBON,ALU,DARK,NYLON};

/* ---------- tools the shop shares ---------- */
/** A tablet on a stand, 2.7 wide. */
function tablet(k,name,face,w=2.7,h=1.75){const t=k.part(name);t.box('plastic',w,h,.1,0,h/2+.28,0,{r:.045});t.print(face.m,w-.2,h-.2,0,h/2+.28,.052);t.box(DARK,.7,.05,1,0,.03,-.12,{r:.02});t.box(DARK,.12,.7,.08,0,.38,-.25,{r:.03,rot:[-.35,0,0]});return t}
/** A handheld multimeter lying down, its foot toward the student. */
function meter(k,name,face){const m=k.part(name);m.box(['rubber',{color:'#d9a21b'}],1.35,.34,2.5,0,.17,0,{r:.12});m.box(['plastic',{color:'#23282d'}],1.12,.05,2.24,0,.345,0,{r:.02});m.box('plastic',1.02,.03,.66,0,.37,-.68,{r:.02});m.print(face.m,.94,.56,0,.388,-.68,[-PI/2,0,0]);m.cyl(['plastic',{color:'#14181b'}],.34,.08,0,.4,.16,{seg:40,bevel:.02});m.box(['plastic',{color:WHITE}],.05,.02,.26,.0,.445,.06,{r:.008});
 m.print(Rig.print(300,300,(g,w)=>{g.clearRect(0,0,w,w);[['V',-2.4],['Ω',-1.57],['A',-.75],['OFF',1.57]].forEach(([s,a])=>text(g,s,150+Math.cos(a)*122,150+Math.sin(a)*122,34,WHITE,{a:'center',w:800}))},{transparent:true}),1.04,1.04,0,.373,.16,[-PI/2,0,0]);for(const [x,c] of [[-.28,'black'],[.28,'red']])m.cyl(INS(c),.09,.12,x,.41,.98,{seg:20,bevel:.02});return m}
Object.assign(Rig.Drone,{tablet,meter});

G['drone-build']=()=>{
 const S={},H={S};
 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // the drone, with what stands around it
   const s=st('droneSet',0,0,0),stage=s.at();stage.group.userData.keep=true;H.craft=stage.group;const D=H.D=model(stage,'bld');
   const board=s.part('bldLevel');board.group.userData.keep=true;H.board=board.group;board.box(['wood',{axis:'x'}],4.2,.12,3.2,0,.06,0,{r:.03});for(const x of [-1.9,1.9]){board.cyl('brass',.17,.09,x,.2,1.4,{seg:24,bevel:.02});board.cyl('brass',.055,.42,x,.02,1.4,{seg:14})}for(const x of [-1.9,1.9])board.cyl('brass',.055,.3,x,-.02,-1.4,{seg:14});
   const vial=board.at(1.5,.17,-.2);vial.box(['gloss',{color:'#d5b13a'}],.24,.14,1.2,0,.05,0,{r:.03});const sc=s.part('bldAngle',2.45,0,1.7,[0,-.25,0]);sc.group.userData.keep=true;H.angle=sc.group;
   const lf=live(600,300,(g,w,h,q)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,w,h);text(g,(q.v??0).toFixed(1)+'°',w/2,h*.56,170,Math.abs(q.v??0)<.05?'#8df0b4':'#ffcf6a',{a:'center',w:800});text(g,'TILT',30,40,38,'#7fa895')},{glow:.55});H.lf=lf;sc.box(['gloss',{color:'#a83227'}],1.35,.66,.3,0,.33,0,{r:.05});sc.print(lf.m,1.1,.5,0,.34,.152);
   const face=live(1000,620,(g,w,h,q)=>{g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);text(g,q.t||'MOTOR TEST',44,62,50,'#8fd6ea',{w:800});(q.l||[]).forEach((x,i)=>text(g,x,44,160+i*76,50,i?'#cfe0e6':'#ffffff',{w:i?600:800}));
    if(q.map){const X=690,Yy=350,r=105;g.strokeStyle='#6b7f8b';g.lineWidth=12;g.beginPath();g.moveTo(X-150,Yy-150);g.lineTo(X+150,Yy+150);g.moveTo(X+150,Yy-150);g.lineTo(X-150,Yy+150);g.stroke();text(g,'FRONT',X,Yy-215,40,'#ffd35c',{a:'center',w:800});for(const [n,x,y,d] of [[1,1,-1,'CCW'],[4,1,1,'CW'],[2,-1,1,'CCW'],[3,-1,-1,'CW']]){g.fillStyle=q.on===n?'#ffd35c':'#22404f';g.beginPath();g.arc(X+x*150,Yy+y*150,72,0,7);g.fill();text(g,String(n),X+x*150,Yy+y*150-14,62,q.on===n?'#14222c':'#fff',{a:'center',w:800});text(g,d,X+x*150,Yy+y*150+36,34,q.on===n?'#14222c':'#cfe0e6',{a:'center',w:800})}}},{glow:.6});H.tab=v=>face.set(v||{});
   const t=tablet(s.at(4.55,0,-.9,[0,-.42,0]),'bldTablet',face,3.1,2);t.group.userData.keep=true;H.tablet=t.group;
   const cs=s.part('bldStand');cs.group.userData.keep=true;H.stand=cs.group;for(const x of [-.86,.86]){cs.box('steel',.5,.08,1.6,x*1.25,.04,0,{r:.02});cs.tube('steel',[V(x*1.25,.06,0),V(x*1.25,1.5,0),V(x,2.42,0)],.05,{bend:.2});cs.cyl('steel',.045,.14,x*.92,2.44,0,{r2:.004,seg:14,bevel:0})}
   H.level=v=>{H.craft.rotation.z=H.board.rotation.z=v*PI/180;lf.set({v});shade()};
   /** The battery slides along the rails: v is mm behind the middle. Everything else is a little nose heavy. */
   H.battery=v=>{D.batt.position.z=v/100;H.cg=(480*v-9600)/1500;H.craft.rotation.x=clamp(H.cg*.022,-.24,.24);shade()}}

  { // one motor screw, cut through. 1 mm is .3
   const s=st('screwSet',0,.95,0),M=.3,c=s.part('bldMount'),z=1.5;H.M=M;
   c.plate(CARBON,[[-3.2,0],[-.46,0],[-.46,3*M],[-3.2,3*M]].map(q=>[...q,.02]),z,0,0,-z/2,{bevel:.02});c.plate(CARBON,[[.46,0],[3.2,0],[3.2,3*M],[.46,3*M]].map(q=>[...q,.02]),z,0,0,-z/2,{bevel:.02});
   const b=s.part('bldBase'),h=3*M,d=4*M;b.plate(BLOCK,[[-2.3,h,.03],[-.45,h,.01],[-.45,h+d,.01],[.45,h+d,.01],[.45,h,.01],[2.3,h,.03],[2.3,h+d+.16,.1],[-2.3,h+d+.16,.1]],z,0,0,-z/2,{bevel:.02});
   for(let i=0;i<8;i++)for(const x of [-.465,.465])b.box(BLOCK,.05,.05,z*.98,x,h+.08+i*.15,-z/2,{r:.01});
   const w=s.part('bldCoil'),y0=h+d+.3;for(let r=0;r<4;r++)for(let i=0;i<13;i++)w.cyl(['copper',{color:'#c8713f',coat:[.6,.15]}],.13,z*.9,-1.62+i*.27+(r%2)*.135-.07,y0+r*.235,-z/2,{axis:'z',seg:18,bevel:.02});w.box('steel',4.2,.5,z*.8,0,y0+1.28,-z/2,{r:.05});
   for(const x of [-2.9,2.9]){c.box('powder',.3,1.5,.9,x,-.7,-z/2,{r:.05})}c.box('powder',6.6,.12,1.6,0,-.93,-z/2,{r:.03});
   const q=s.part('bldScrew',0,0,-.32);q.group.userData.keep=true;H.screwG=q.group;q.lathe(['steel',{color:'#3a3f45'}],[[0,-.03],[.3,-.03],[.3,-.3],[.0,-.3]],0,-.3,0,{seg:6,steps:1});q.lathe(['steel',{color:'#3a3f45'}],[[0,0],[.82,0,.05],[.82,-.2,.1],[.6,-.46,.15],[.32,-.46],[.32,-.2],[0,-.2]],0,0,0,{seg:48});
   const sh=q.at();sh.group.userData.keep=true;sh.cyl(['steel',{color:'#4a5058'}],.39,1,0,.5,0,{seg:36,bevel:0});H.shank=sh.group;const list=[];for(let i=0;i<70;i++)list.push([0,.09+i*.15,0]);H.thread=q.many(['steel',{color:'#5b626b'}],new T.TorusGeometry(.39,.075,4,44).rotateX(PI/2),list);H.thread.frustumCulled=false;
   const card=s.part('bldSheet',4.3,.35,.9,[0,-.3,0]);card.box('paper',2.5,2.9,.05,0,.55,0,{r:.02});card.box(DARK,1.2,.08,.8,0,-.92,0,{r:.02});card.print(Rig.print(750,870,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'MOTOR SHEET',40,70,58,'#16212b',{w:800});[['Screw','M3'],['Mount plate','3 mm'],['Thread depth','4 mm'],['Leave free','1 mm']].forEach(([a,b],i)=>{const y=180+i*110;text(g,a,40,y,46,'#3d4a54');text(g,b,w-40,y,60,'#16212b',{a:'right',w:800});g.fillStyle='#cfcab9';g.fillRect(40,y+48,w-80,3)});titleBlock(g,w-30,h-30,w-60,190,{title:'TRAINING MOTOR',no:'H5-210'})}),2.4,2.78,0,.55,.028);
   /** Screw length in mm, measured under the head. */
   H.screw=v=>{H.len=v;H.shank.scale.y=v*M;H.thread.count=Math.max(1,Math.floor((v*M-.1)/.15)+1);shade()}}

  { // three joints, one drop of threadlocker
   const s=st('jointsSet',0,0,.3),J=(n,x,l)=>{const p=s.part(n,x,0,0);p.box(['powder',{color:'#3a454d'}],2.1,.16,2,0,.08,0,{r:.05});p.print(Rig.print(420,110,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,l,w/2,h/2+3,40,'#16212b',{a:'center',w:800})}),1.7,.44,0,.165,.72,[-PI/2,0,0]);return p};
   const sock=(p,x,y,z,len,up)=>{p.lathe(['steel',{color:'#40464c'}],[[0,.1],[.12,.1],[.12,.32],[.3,.32,.03],[.3,0,.02],[0,0]].reverse().map(q=>q),x,y,z,{seg:36});p.cyl(['steel',{color:'#50575e'}],.17,len,x,y-len/2,z,{seg:28,bevel:.02});for(let i=0;i<len/.075-1;i++)p.ring(['steel',{color:'#6a727a'}],.172,.022,x,y-.06-i*.075,z,{thin:6,seg:26})};
   {const p=J('bldJMotor',-2.6,'METAL IN METAL');p.box(ALU,1.7,.5,1.1,0,.41,-.25,{r:.06});p.cyl(['steel',{color:'#14171a'}],.2,.02,.0,.665,-.25,{seg:28,bevel:.002});sock(p,0,1.62,-.25,.72);p.wire(INS('black'),[V(-.8,.45,-.6),V(-1.1,.4,-.8),V(-1.3,.2,-.95)],.06)}
   {const p=J('bldJNut',0,'LOCKNUT');for(const y of [.55,1.05])p.box(CARBON,1.7,.12,1.1,0,y,-.25,{r:.03});p.cyl(CARBON,.19,1.1,.0,.8,-.62,{axis:'x',seg:24});for(const x of [-.6,.6])p.cyl(NYLON,.12,.42,x,.32,-.25,{seg:16});p.cyl(['steel',{color:'#50575e'}],.17,1.3,0,.86,.02,{seg:28,bevel:.02});for(let i=0;i<5;i++)p.ring(['steel',{color:'#6a727a'}],.172,.022,0,1.24+i*.06,.02,{thin:6,seg:26});p.lathe('steel',[[.17,.24],[.36,.24,.03],[.36,0,.02],[.17,0]],0,1.11,.02,{seg:6,steps:1});p.lathe(['plastic',{color:'#2f62c5'}],[[.17,.12],[.28,.12,.04],[.31,0],[.17,0]],0,1.345,.02,{seg:36})}
   {const p=J('bldJPlastic',2.6,'PLASTIC MOUNT');p.box(['plastic',{color:'#d6d9d4',rough:.55}],1.5,.5,1.1,0,.41,-.25,{r:.1});p.cyl(['plastic',{color:'#8e938f'}],.2,.02,.0,.665,-.25,{seg:28,bevel:.002});sock(p,0,1.62,-.25,.72);p.sleeve(['plastic',{color:'#d6d9d4',rough:.55}],.24,.7,.07,.55,.9,-.5,{seg:26})}
   H.lockSpots={bldJMotor:V(-2.6,TOP+1.62,.35),bldJNut:V(0,TOP+2.1,.62),bldJPlastic:V(2.6,TOP+1.62,.35)};
   const bt=s.part('bldBottle');bt.group.userData.keep=true;H.bottle=bt.group;const q=bt.at(.62,.62,0,[0,0,-.75]);q.lathe(['plastic',{color:'#c22d2a',rough:.4}],[[0,1.5],[.34,1.5,.12],[.34,.35,.12],[.14,.22,.04],[.05,-.12,.02],[0,-.12]],0,-.6,0,{seg:36});q.sleeve(['paper',{color:'#eef0ea'}],.346,.8,.01,0,.35,0,{seg:36});q.print(Rig.print(300,300,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'THREAD',150,80,54,'#16212b',{a:'center',w:800});text(g,'LOCKER',150,140,54,'#16212b',{a:'center',w:800});text(g,'MEDIUM',150,220,46,'#1f57b0',{a:'center',w:800})},{transparent:true}),.6,.6,0,.35,.35);
   const dr=s.at();dr.group.userData.keep=true;H.drop=dr.group;dr.ball(['glass',{color:'#2f6bd8',clear:.85}],.11,-2.6,1.05,.0-.06,{seg:20});dr.sleeve(['plastic',{color:'#2f6bd8',rough:.15}],.2,.22,.03,-2.6,1.12,-.25,{seg:26})}

  { // the battery plug from behind
   const s=st('xtSet',.4,1.95,-.3),x=s.part('bldXt');xt60(x,{names:['bldPlus','bldMinus']});x.box('steel',.12,1.5,.12,-1.1,-1.7,-1.2,{r:.03});x.box('steel',.12,1.5,.12,1.0,-1.7,-1.2,{r:.03});x.box(DARK,3.6,.16,1.6,0,-1.95+.08,-1.2,{r:.04});for(const X of [-1.1,1])x.box(DARK,.4,.24,1,X,-1.04,-1.2,{r:.05});
   const wire=(n,c)=>{const w=s.part(n);w.group.userData.keep=true;w.cyl(TIN,.3,.75,0,0,-.35,{axis:'z',seg:28,bevel:.03});for(let i=0;i<14;i++){const a=i/14*2*PI;w.cyl(TIN,.05,.75,Math.cos(a)*.29,Math.sin(a)*.29,-.35,{axis:'z',seg:8,bevel:.01})}w.wire(INS(c),[V(0,0,0),V(0,0,.7),V(0,-.35,1.7),V(0,-1.5,2.5)],.42,{seg:28});return w.group};H.red=wire('bldRed','red');H.black=wire('bldBlack','black');
   const hs=s.at();hs.group.userData.keep=true;H.shrink=hs.group;for(const [X,c] of [[-.92,'red'],[.92,'black']])hs.sleeve(['plastic',{color:c==='red'?'#b81f22':'#111417',rough:.4}],.52,1.5,.05,X,0,.8,{axis:'z',seg:36});H.cup=n=>V(.4+(n==='bldPlus'?-.92:.92),TOP+.04+1.95,-.3+1.05)}

  { // the power board and the meter
   const s=st('boardSet',-.2,.02,0),b=s.part('bldBoard');b.box(['plastic',{color:'#175c34',rough:.32,coat:[.5,.2]}],4.4,.12,4.2,0,.1,0,{r:.04});for(const x of [-1.95,1.95])for(const z of [-1.85,1.85]){b.sleeve(GOLD,.2,.13,.09,x,.1,z,{seg:28,bevel:.01})}
   const pad=(q,x,z,w,d,c)=>{q.box(TIN,w,.05,d,x,.17,z,{r:.03});q.ball(TIN,Math.min(w,d)*.36,x,.17,z,{seg:20});q.wire(INS(c),[V(x,.26,z),V(x+Math.sign(x)*.5,.34,z),V(x+Math.sign(x)*1.3,.2,z*1.08)],.15,{seg:14})};
   const names=[];[[-1.55,-1.2],[-1.55,1.0],[1.55,-1.2],[1.55,1.0]].forEach(([x,z],i)=>{const q=s.part('bldPads'+(i+1));pad(q,x,z-.3,.62,.42,'red');pad(q,x,z+.42,.62,.42,'black');q.print(Rig.print(200,400,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'+',100,95,130,WHITE,{a:'center',w:800});text(g,'−',100,320,130,WHITE,{a:'center',w:800})},{transparent:true}),.36,.8,x-Math.sign(x)*.56,.165,z+.05,[-PI/2,0,0])});
   const m=s.part('bldBattPads');for(const [z,c] of [[-1.7,'red'],[1.55,'black']]){}for(const [x,c] of [[-.32,'red'],[.36,'black']]){m.box(TIN,.5,.05,.7,x,.17,1.55,{r:.03});m.ball(TIN,.22,x,.18,1.5,{seg:20});m.wire(INS(c),[V(x,.3,1.6),V(x,.4,2.2),V(x*1.3,.2,2.9)],.2,{seg:16})}m.print(Rig.print(400,120,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'+ BATT −',w/2,h/2,84,WHITE,{a:'center',w:800})},{transparent:true}),1.2,.36,0,.165,.95,[-PI/2,0,0]);
   const chip=s.part('bldChip');chip.box(NYLON,.8,.16,.8,0,.22,-.35,{r:.03});for(let i=0;i<7;i++)for(const e of [-1,1]){chip.box(TIN,.05,.03,.14,-.3+i*.1,.17,-.35+e*.45,{r:.008})}for(const [x,z] of [[-.5,-1.35],[0,-1.35],[.5,-1.35]])chip.box(['plastic',{color:'#b98f56'}],.3,.14,.18,x,.22,z,{r:.03});
   const w=s.part('bldWhisker');w.group.userData.keep=true;H.whisker=w.group;for(const [dx,h] of [[0,.42],[.07,.36]])w.tube(['copper',{color:'#e59a63'}],[V(1.42+dx,.32,.62),V(1.46+dx,h,.86),V(1.36+dx,h,1.12),V(1.4+dx,.3,1.42)],.034,{soft:true,seg:10});
   const mf=live(560,330,(g,W,h,q)=>{g.fillStyle='#b9c6ae';g.fillRect(0,0,W,h);text(g,q.v||'0.3',W*.72,h*.55,170,'#1a2219',{a:'right',w:800});text(g,'Ω',W*.78,h*.62,92,'#1a2219',{w:800});text(g,'RESISTANCE',24,38,34,'#3a4636')},{glow:.12});H.ohm=v=>mf.set({v});
   const mm=meter(s.at(4.2,0,.1,[0,-.12,0]),'bldMeter',mf);s.wire(INS('red'),[V(4.35,.44,1.1),V(4.2,.5,2.0),V(2.4,.3,2.7),V(.4,.7,2.35),V(-.28,.9,1.8)],.05,{seg:8});s.wire(INS('black'),[V(3.8,.44,1.05),V(3.6,.5,1.8),V(2.3,.3,2.5),V(1.0,.7,2.2),V(.42,.9,1.8)],.05,{seg:8});for(const [x,c] of [[-.3,'red'],[.38,'black']]){s.cyl(INS(c),.09,.6,x,.75,1.68,{seg:18,rot:[.32,0,0]});s.cyl('steel',.03,.3,x,.34,1.53,{seg:10,rot:[.32,0,0]})}}

  { // first power
   const s=st('supplySet',0,0,0),d=s.at(-1.9,0,-.2);d.group.scale.setScalar(.72);const D=H.D2=model(d,'bldB');D.props(false);
   const f=live(900,430,(g,w,h,q)=>{g.fillStyle='#0c1418';g.fillRect(0,0,w,h);text(g,'VOLTS',40,48,36,'#8aa0ab');text(g,'AMPS',480,48,36,'#8aa0ab');text(g,q.on?(q.v??15.2).toFixed(1):'15.2',400,170,170,q.on?'#8df0b4':'#4f6a5c',{a:'right',w:800});text(g,q.on?(q.a??0).toFixed(2):'0.00',860,170,170,q.on?'#ffcf6a':'#6a6146',{a:'right',w:800});text(g,'CURRENT LIMIT',40,340,46,'#cfe0e6',{w:800});text(g,(q.lim??5).toFixed(2)+' A',860,340,92,'#ffffff',{a:'right',w:800});g.fillStyle='#24353d';g.fillRect(40,268,820,4)},{glow:.6});H.psu=v=>f.set(v);
   const p=s.part('bldSupply',2.7,0,-.5,[0,-.2,0]);p.box(['powder',{color:'#d5d9d6'}],3.3,2.5,2.4,0,1.33,0,{r:.1});p.box(['powder',{color:'#2c3a44'}],3.1,2.26,.06,0,1.33,1.2,{r:.04});for(const x of [-1.3,1.3])for(const z of [-.9,.9])p.cyl('rubber',.14,.1,x,.05,z,{seg:18});p.print(f.m,2.7,1.29,0,1.72,1.235);for(let i=0;i<8;i++)p.box(['plastic',{color:'#7b8488'}],.03,1.2,.04,1.655,1.4,-.7+i*.2,{r:.01});
   const kn=(n,x,l)=>{const q=s.part(n,2.7+x*Math.cos(.2)-1.2*Math.sin(.2)*1,.62,-.5+1.2*Math.cos(.2)+x*Math.sin(.2),[0,-.2,0]);q.cyl('plastic',.23,.24,0,0,.12,{axis:'z',seg:36,bevel:.04});q.box(['plastic',{color:WHITE}],.035,.18,.02,0,.12,.245,{r:.006});s.at(2.7+x*Math.cos(.2)-1.2*Math.sin(.2),.62,-.5+1.2*Math.cos(.2)+x*Math.sin(.2),[0,-.2,0]).print(Rig.print(220,70,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,w/2,h/2,44,WHITE,{a:'center',w:800})},{transparent:true}),.56,.18,0,-.33,.035);return q};kn('bldVKnob',-1.05,'VOLTS');H.knob=kn('bldAKnob',-.35,'LIMIT').group;H.knob.userData.keep=true;
   const Px=(x,y)=>V(2.7+x*Math.cos(.2)-1.25*Math.sin(.2),y,-.5+1.25*Math.cos(.2)+x*Math.sin(.2));for(const [x,c] of [[.5,'black'],[1.05,'red']]){const q=Px(x,.62);s.cyl(INS(c),.13,.26,q.x,q.y,q.z+.08,{axis:'z',seg:24,bevel:.03});s.wire(INS(c),[q.clone().add(V(0,0,.15)),q.clone().add(V(-.1,-.3,.7)),V(1.5,.1,1.7+(c==='red'?.12:0)),V(-.6,.14,1.5+(c==='red'?.12:0)),V(-1.55,1.1,1.05),V(-1.9+(c==='red'?.04:-.04),1.53,.42)],.05,{seg:10})}
   const led=s.at(-1.9,0,-.2);led.group.scale.setScalar(.72);led.group.userData.keep=true;H.led=led.group;led.cyl(['plastic',{color:'#56ff9a',glow:1.6}],.035,.02,.12,2.505,.3,{seg:14})}

  { // two props, one motor
   const s=st('propsSet',0,0,0),m=s.part('bldTestMotor',0,0,-1.15);m.cyl(['powder',{color:'#3a454d'}],.95,.16,0,.08,0,{seg:56,bevel:.04});const b=m.at(0,.16,0);H.bell=motor(b,'#d08a26',3.4);m.print(arrowPic(1,'#ffd35c'),1.75,1.75,0,1.46,0,[-PI/2,0,0]);m.print(Rig.print(420,110,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'MOTOR 1',w/2,h/2+3,64,'#16212b',{a:'center',w:800})}),1.0,.26,0,.17,.74,[-PI/2,0,0]);
   const P=(n,x,dir,l)=>{const p=s.part(n,x,.3,1.05);p.group.userData.keep=true;const q=p.at(0,0,0,[0,.12*dir,0]);propeller(q,dir,2.15,['plastic',{color:'#c3cbd0',rough:.38}]);s.cyl(['foam',{color:'#58636b'}],.3,.16,x,.12,1.05,{seg:28});s.print(Rig.print(128,128,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,l,64,70,92,'#16212b',{a:'center',w:800})}),.42,.42,x,.012,1.9,[-PI/2,0,0]);return p.group};H.pA=P('bldPropA',-2.4,-1,'A');H.pB=P('bldPropB',2.4,1,'B')}

  { // three packs from the shelf
   const s=st('packsSet',0,0,.1);H.pk={};for(const [n,x,o,l] of [['bldPackA',-3,{},'A'],['bldPackB',0,{swell:.55},'B'],['bldPackC',3,{color:'#2b6b52'},'C']]){const p=s.part(n,x,.62,-.1);p.group.userData.keep=true;H.pk[l]=p.group;pack(p,3.4,1.15,.86,{...o,side:false});for(const [dx,c] of [[.18,'red'],[-.18,'black']])p.wire(INS(c),[V(dx,.05,1.68),V(dx,.06,1.95),V(dx+.5,-.3,2.2),V(dx+.9,-.45,1.9)],.085,{seg:12});p.box(['plastic',{color:'#e6b521'}],.42,.34,.42,.98,-.42,1.75,{r:.05});
     s.print(Rig.print(128,128,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,l,64,70,92,'#16212b',{a:'center',w:800})}),.5,.5,x-.95,.012,1.9,[-PI/2,0,0])}
   const t=s.part('bldTag',-.62,.52,2.0,[-.22,-.12,0]);t.group.userData.keep=true;H.tag=t.group;t.box(['paper',{color:'#d8322a'}],1.5,.9,.03,0,0,0,{r:.01});t.print(Rig.print(500,300,(g,w,h)=>{g.fillStyle='#d8322a';g.fillRect(0,0,w,h);text(g,'DO NOT USE',w/2,110,62,'#fff',{a:'center',w:800});text(g,'Swollen pack',w/2,190,46,'#fff',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,255,28,'#fff',{a:'center'})}),1.46,.86,0,0,.018)}

  { // the charger, set for storage
   const s=st('chargerSet',0,0,0),f=live(900,520,(g,w,h,q)=>{g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);const v=q.v??4.2,c=q.c||'#ffcf6a';text(g,'STORAGE  LiPo 4S',36,54,46,'#8fd6ea',{w:800});for(let i=0;i<4;i++){const x=56+i*112,f=clamp((v-2.8)/1.5,0,1);g.strokeStyle='#cfe0e6';g.lineWidth=5;g.strokeRect(x,120,80,300);g.fillStyle=c;g.fillRect(x+7,413-f*286,66,f*286);text(g,String(i+1),x+40,456,40,'#cfe0e6',{a:'center'})}text(g,v.toFixed(2),860,190,140,'#fff',{a:'right',w:800});text(g,'V a cell',860,280,46,'#cfe0e6',{a:'right'});text(g,(v*4).toFixed(1)+' V pack',860,390,50,c,{a:'right',w:800})},{glow:.6});H.cells=(v,c)=>{H.volt=v;f.set({v,c})};
   const p=s.part('bldCharger',2.3,0,-.7,[0,-.16,0]);p.box(['powder',{color:'#30383f'}],3.6,2.35,2,0,1.24,0,{r:.12});p.print(f.m,3.1,1.79,0,1.34,1.003);for(const x of [-1.3,1.3])p.cyl('rubber',.14,.08,x,.04,.6,{seg:18});for(let i=0;i<4;i++)p.cyl('plastic',.12,.08,-1.1+i*.5,.27,1.02,{axis:'z',seg:24});
   const b=s.part('bldCharging',-1.7,0,.3);b.box(['concrete',{}],3.2,.22,4.2,0,.11,0,{r:.04});const q=b.at(0,.68,0);pack(q,3.2,1.1,.84);for(const [dx,c] of [[.18,'red'],[-.18,'black']])s.wire(INS(c),[V(-1.7+dx,.72,1.88),V(-1.6+dx,.6,2.35),V(-.1,.14,2.3+dx*.6),V(1.2,.3,1.3+dx*.6),V(1.62+dx,.27,.42)],.07,{seg:10})}
 },{scale:1});
 H.group=out;H.attach=rig=>{for(const o of [H.bottle,H.red])rig.world.attach(o)};
 /** Put every station and every loose thing back to a known state, then show one. */
 H.scene=(name,o={})=>{S.only(name);const D=H.D;H.craft.position.set(0,o.up||0,0);H.craft.rotation.set(0,0,0);H.board.rotation.set(0,0,0);H.board.visible=H.angle.visible=!!o.level;H.board.position.y=.24;if(o.level)H.craft.position.y=.36;H.stand.visible=!!o.stand;H.tablet.visible=!!o.tab;H.tab(o.tab);D.batt.position.z=0;D.batt.visible=o.batt!==false;D.fc.rotation.y=(o.fc||0)*PI/180;D.props(!!o.props);D.arrows(o.arrows);
  H.lf.set({v:0});if(o.level)H.level(o.tilt||0);H.cg=0;if(o.stand)H.battery(o.at??-60);
  H.screw(o.screw??4);H.bottle.visible=name==='joints';H.bottle.position.set(4.3,TOP+1.9,1.6);H.drop.visible=false;
  H.red.visible=name==='xt';H.red.position.set(4.1,TOP+2.5,1.5);H.black.visible=false;H.black.position.set(.92,0,1.05);H.shrink.visible=false;
  H.whisker.visible=o.whisker!==false;H.whisker.position.set(0,0,0);H.ohm(o.ohm||'0.3');H.psu(o.psu||{lim:5});H.led.visible=!!o.led;H.D2.arrows();
  H.pA.position.set(-2.4,.3,1.05);H.pB.position.set(2.4,.3,1.05);H.pA.rotation.y=H.pB.rotation.y=0;H.tag.visible=false;for(const [l,x] of [['A',-3],['B',0],['C',3]])H.pk[l].position.set(x,.62,-.1);H.cells(o.volt??4.2);shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 bldFrame:['Frame','Two carbon plates with four carbon arms clamped between them.'],bldLegs:['Landing gear','It keeps the battery and the props off the ground.'],
 bldEsc1:['Speed controller 1','It turns battery power into three timed waves for motor 1.'],bldEsc2:['Speed controller 2','It drives motor 2.'],bldEsc3:['Speed controller 3','It drives motor 3.'],bldEsc4:['Speed controller 4','It drives motor 4.'],
 bldM1:['Motor 1','Front right.'],bldM2:['Motor 2','Rear left.'],bldM3:['Motor 3','Front left.'],bldM4:['Motor 4','Rear right.'],bldProp1:['Propeller 1','On motor 1.'],bldProp2:['Propeller 2','On motor 2.'],bldProp3:['Propeller 3','On motor 3.'],bldProp4:['Propeller 4','On motor 4.'],
 bldFc:['Flight controller','The computer that holds the drone level.'],bldGps:['GPS mast','GPS and compass, high above the power wires.'],bldRx:['Receiver','It hears the pilot’s radio.'],bldBatt:['Battery','A four cell lithium polymer pack.'],bldPower:['Power module','It feeds the flight controller and measures the battery.'],
 bldLevel:['Leveling board','A flat board with a thumbscrew on each side.'],bldAngle:['Digital level','It shows the tilt of the board.'],bldTablet:['Ground station','A tablet that talks to the flight controller.'],bldStand:['Balance stand','Two points that hold the drone at its middle line.'],
 bldMount:['Mount plate','3 mm thick on this training part.'],bldBase:['Motor base','Aluminum, with threads cut into it.'],bldCoil:['Windings','Copper wire with a thin coat of enamel.'],bldScrew:['Screw','M3, a steel screw 3 mm thick.'],bldSheet:['Motor sheet','The maker’s numbers for this motor.'],
 bldJMotor:['Motor screw','Steel into bare aluminum threads.'],bldJNut:['Locknut','A nut with a blue nylon ring that grips the thread.'],bldJPlastic:['Screw in plastic','It holds the GPS mount.'],bldBottle:['Threadlocker','Medium strength. A hand tool can still undo it.'],
 bldXt:['XT60 plug','A two pin battery plug. It fits together only one way.'],bldPlus:['Plus cup','The solder cup marked with a plus.'],bldMinus:['Minus cup','The solder cup marked with a minus.'],bldRed:['Red wire','Battery plus.'],bldBlack:['Black wire','Battery minus.'],
 bldBoard:['Power board','It splits battery power to four speed controllers.'],bldPads1:['Pads for motor 3','Plus and minus, soldered.'],bldPads2:['Pads for motor 2','Plus and minus, soldered.'],bldPads3:['Pads for motor 1','Plus and minus, soldered.'],bldPads4:['Pads for motor 4','Plus and minus, soldered.'],bldBattPads:['Battery pads','The battery wires come in here.'],bldChip:['Regulator','It makes a steady 5 volts.'],bldWhisker:['Loose strands','Two hairs of copper wire.'],bldMeter:['Multimeter','Set to measure resistance, in ohms.'],
 bldSupply:['Bench supply','A power source with a limit you can set.'],bldVKnob:['Volts knob','It sets the voltage.'],bldAKnob:['Limit knob','It sets the most current that can flow.'],
 bldTestMotor:['Motor 1','It turns the way the arrow shows.'],bldPropA:['Propeller A','Look at which edge is thick and high.'],bldPropB:['Propeller B','Look at which edge is thick and high.'],
 bldPackA:['Pack A','Flat sides, whole wrap.'],bldPackB:['Pack B','Its sides bow out.'],bldPackC:['Pack C','Flat sides, whole wrap.'],bldTag:['Red tag','It keeps a bad part out of use.'],bldCharger:['Charger','Made for lithium polymer, set to storage.'],bldCharging:['Battery','On a concrete slab, away from things that burn.']});
for(const n of ['Frame','Legs','Fc','Gps','Rx','Batt','Power',...[1,2,3,4].flatMap(i=>['Esc'+i,'M'+i,'Prop'+i])])Rig.PARTS['bldB'+n]=Rig.PARTS['bld'+n];
})();
