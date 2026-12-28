/* Geometric tolerances: everything the lesson "Geometric tolerances" shows.
   Rig.Gear.tolerances() gives back {group, scene(name,how)} and the moving pieces.

   The part is a cover plate, 5.00 by 3.00 by .50 inch, with one hole. Every tolerance on it belongs to this lesson.
   Real errors are too small to see, so each station draws them larger. The sign at the station says how much. MATH holds the arithmetic, and pictures and words both use it.
     frame    the drawing with its feature control frame      datum    the plate on three, two and one stops
     flat     a wavy surface between two planes               perp     a leaning wall between two planes
     pos      a hole axis and its zone                        mmc      three holes
     gauge    the plate on a gauge with three pins            run      a shaft that turns under an indicator
     prof     three curved edges in their zones
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock,skinOf}=Rig.Kit;
const SIZE={lo:.26,hi:.27,tol:.014,box:.005,flat:.005,perp:.01,run:.008,prof:.02},near=1e-9;
const MATH={
 /** The round zone, as a diameter, for a hole of this size. */ zone:s=>SIZE.tol+(s-SIZE.lo),
 /** An axis this far off uses up a zone of twice that. */ uses:off=>2*off,
 passes:(s,off)=>2*off<=SIZE.tol+(s-SIZE.lo)+near,
 /** The smallest round zone that holds the corners of a square of plus or minus b. */ around:b=>2*Math.hypot(b,b),
 /** The gauge pin: the smallest hole less its zone. */ pin:SIZE.lo-SIZE.tol};
Rig.Tolerances={SIZE,MATH};
const INK='#13202a',COL={A:'#2f6fc4',B:'#2f9e62',C:'#d9822b'},ALU=['aluminum',{color:'#c3cad0',rough:.36,grain:[22,.02,.06,.05],dirt:[0,0,0,0]}],IRON=['powder',{color:'#39454e'}],STONE=['rock',{color:'#3d4449',rough:.42,grain:[60,.05,.12,.04],dirt:[0,0,0,0]}];
const f3=v=>v.toFixed(3).replace(/^0/,'');

/* ---------- the signs of the trade ---------- */
function sign(g,kind,x,y,s,c=INK){g.save();g.strokeStyle=c;g.fillStyle=c;g.lineWidth=s*.09;g.lineCap='round';g.lineJoin='round';const L=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(x+q[0]*s,y+q[1]*s):g.moveTo(x+q[0]*s,y+q[1]*s));g.stroke()},O=(r,a=0,b=7)=>{g.beginPath();g.arc(x,y,r*s,a,b);g.stroke()};
 if(kind==='pos'){O(.3);L([-.5,0],[.5,0]);L([0,-.5],[0,.5])}if(kind==='flat'){L([-.5,.24],[-.2,-.24],[.5,-.24],[.2,.24],[-.5,.24])}if(kind==='perp'){L([0,-.4],[0,.36]);L([-.42,.36],[.42,.36])}
 if(kind==='run'){L([-.34,.38],[.3,-.3]);g.beginPath();for(const [i,q] of [[.42,-.42],[.06,-.24],[.24,-.06]].entries())i?g.lineTo(x+q[0]*s,y+q[1]*s):g.moveTo(x+q[0]*s,y+q[1]*s);g.closePath();g.fill()}
 if(kind==='prof'){g.beginPath();g.arc(x,y+.2*s,.44*s,PI,0);g.closePath();g.stroke()}g.restore()}
/** One box of a frame. what: {s:'pos'}, {t:'.014',d:true,m:true} or a letter. */
function cell(g,x,y,w,h,what,c=INK){g.strokeStyle=c;g.lineWidth=h*.04;g.strokeRect(x,y,w,h);const my=y+h/2,p=h*.5;if(what.s)return sign(g,what.s,x+w/2,my,h*.72,c);if(typeof what==='string')return text(g,what,x+w/2,my+h*.03,p*1.1,c,{a:'center',w:800});
 g.font=`800 ${p}px Inter,Arial,sans-serif`;const t=(what.d?'Ø':'')+what.t,tw=g.measureText(t).width,mw=what.m?h*.66:0,x0=x+(w-tw-mw)/2;text(g,t,x0,my+h*.03,p,c,{w:800});if(what.m){const cx=x0+tw+h*.4;g.lineWidth=h*.035;g.beginPath();g.arc(cx,my,h*.27,0,7);g.stroke();text(g,'M',cx,my+h*.02,h*.34,c,{a:'center',w:800})}}
const wide=(q,h)=>q.t?h*(q.m?2.9:q.d?2.1:1.8):h;
function frame(g,x,y,h,cells,c){for(const q of cells){const w=wide(q,h);cell(g,x,y,w,h,q,c);x+=w}return x}
const FRAME={pos:[{s:'pos'},{t:'.014',d:true,m:true},'A','B','C'],flat:[{s:'flat'},{t:'.005'}],perp:[{s:'perp'},{t:'.010'},'A'],run:[{s:'run'},{t:'.008'},'A'],prof:[{s:'prof'},{t:'.020'},'A']};

/** A see-through piece. Its color can change while the lesson runs. */
const ghost=(color,opacity=.3)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false});
const quiet=m=>{m.castShadow=m.receiveShadow=false;return m};

G.tolerances=()=>{
 const S={},H={S,MATH,SIZE,gap:.01,lean:0,off:0,zone:.014,size:.26,dial:0,tir:0},shade=()=>Rig.current?.rig.shade(),inch=TOP+.04;
 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);
  /** A small sign that stands at a station: the frame, and what it means here. */
  const board=(s,x,z,lines,w=4.4,yaw=0,lift=0)=>{const h=w*.36,pic=live(1200,432,(g,W,Hh,o)=>{const l=o.frame||lines;g.fillStyle='#fbfaf5';g.fillRect(0,0,W,Hh);g.strokeStyle='#8fa0ab';g.lineWidth=6;g.strokeRect(8,8,W-16,Hh-16);let x1=48;if(l.size){text(g,l.size,48,66,56,INK,{w:800})}if(l.cells)frame(g,48,l.size?110:56,130,l.cells);(l.t||[]).forEach((t,i)=>text(g,t,48,(l.cells?l.size?290:246:90)+i*(l.gap||62),l.px||46,i?'#41525e':INK))}),b=s.at(x,h/2+.25+lift,z,[-.2,yaw,0]);b.box(IRON,w+.16,h+.16,.08,0,0,-.05,{r:.03});b.print(pic.m,w,h,0,0,0);const q=s.at(x,0,z,[0,yaw,0]);for(const a of [-1,1]){q.box(IRON,.1,.5+lift,.1,a*w*.34,.24+lift/2,-.1,{r:.02});q.box(IRON,.1,.08,1,a*w*.34,.04,-.05,{r:.02})}return pic};
  const letter=(s,l,x,y,z,rot,w=.46)=>s.print(Rig.print(128,128,(g,W,h)=>{g.fillStyle=COL[l];g.fillRect(0,0,W,h);text(g,l,W/2,h/2+6,92,'#fff',{a:'center',w:800})}),w,w,x,y,z,rot),tag=(s,t,x,y,z,rot,w=1.1,h=.36)=>s.print(Rig.print(Math.round(300*w),Math.round(300*h),(g,W,hh)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,W,hh);text(g,t,W/2,hh/2+4,hh*.62,INK,{a:'center',w:800})}),w,h,x,y,z,rot);
  const plateShape=[[-2.5,-1.5,.12],[2.5,-1.5,.12],[2.5,1.5,.12],[-2.5,1.5,.12]],cover=q=>q.plate(ALU,plateShape,.5,0,.25,0,{rot:[-PI/2,0,0],bevel:.02,holes:[[-.5,0,.1325],[-2.1,-1.1,.1],[2.1,-1.1,.1],[2.1,1.1,.1],[-2.1,1.1,.1]],steps:6});

  { // the drawing, with the frame in raised boxes
   const s=st('frameSet'),w=9,h=5.2,PW=2000,PH=1156,u=w/PW,b=s.at(0,h/2+.45,-1,[-.14,0,0]);b.box(IRON,w+.24,h+.24,.12,0,0,-.07,{r:.05});for(const a of [-1,1]){b.box(IRON,.14,h+.5,.1,a*3.4,-.2,-.16,{r:.03});s.box(IRON,.16,.1,1.9,a*3.4,.05,-.9,{r:.03})}
   b.print(Rig.print(PW,PH,(g,W,Hh)=>{g.fillStyle='#fbfaf5';g.fillRect(0,0,W,Hh);const P=172,x0=300,y0=560,X=v=>x0+v*P,Y=v=>y0+v*P;g.strokeStyle=INK;g.lineWidth=8;g.strokeRect(X(0),Y(0),5*P,3*P);g.strokeRect(1390,Y(0),.5*P,3*P);const c=(x,y,r)=>{g.beginPath();g.arc(X(x),Y(y),r*P,0,7);g.stroke()};g.lineWidth=6;c(2,1.5,.1325);for(const x of [.4,4.6])for(const y of [.4,2.6])c(x,y,.1);
     g.strokeStyle='#a2371f';g.lineWidth=3;g.setLineDash([46,10,14,10]);for(const l of [[[2,-.62],[2,2]],[[-.75,1.5],[2.5,1.5]]]){g.beginPath();g.moveTo(X(l[0][0]),Y(l[0][1]));g.lineTo(X(l[1][0]),Y(l[1][1]));g.stroke()}g.setLineDash([]);g.strokeStyle='#0d4f8b';g.lineWidth=3;
     const line=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},boxed=(t,x,y)=>{g.fillStyle='#fbfaf5';g.fillRect(x-66,y-30,132,60);g.strokeRect(x-66,y-30,132,60);text(g,t,x,y+3,40,INK,{a:'center'})};
     line([X(0),Y(-.05)],[X(0),Y(-.62)]);line([X(0),Y(-.5)],[X(2),Y(-.5)]);boxed('2.000',X(1),Y(-.5));line([X(-.05),Y(0)],[X(-.75),Y(0)]);line([X(-.6),Y(0)],[X(-.6),Y(1.5)]);boxed('1.500',X(-.6),Y(.75));
     line([760,400],[X(2)+18,Y(1.5)-22]);g.fillStyle='#0d4f8b';g.beginPath();g.moveTo(X(2)+18,Y(1.5)-22);g.lineTo(X(2)+38,Y(1.5)-66);g.lineTo(X(2)+58,Y(1.5)-50);g.fill();
     const dat=(l,x,y,dx,dy)=>{g.fillStyle=COL[l];g.strokeStyle=COL[l];g.lineWidth=5;g.beginPath();g.moveTo(x+dy*20,y+dx*20);g.lineTo(x-dy*20,y-dx*20);g.lineTo(x+dx*34,y+dy*34);g.fill();line([x+dx*34,y+dy*34],[x+dx*56,y+dy*56]);const cx=x+dx*88,cy=y+dy*88;g.fillRect(cx-33,cy-33,66,66);text(g,l,cx,cy+3,48,'#fff',{a:'center',w:800})};dat('B',X(4),Y(0),0,-1);dat('C',X(0),Y(2.35),-1,0);dat('A',1390+.5*P,Y(1.5),1,0);
     text(g,'Ø.265 ±.005',330,68,64,INK,{w:800});titleBlock(g,W-24,Hh-24,488,190,{title:'COVER PLATE',no:'H5-220',rev:'A',line:3})}),w,h,0,0,0);
   const ch=230,names=['gdSym','gdTol','gdA','gdB','gdC'];let px=330;H.boxes={};FRAME.pos.forEach((q,i)=>{const W=wide(q,ch),p=b.part(names[i],(px+W/2-PW/2)*u,(PH/2-150-ch/2+30)*u,.05);p.group.userData.keep=true;p.box(['paint',{color:'#f7f3e4'}],W*u-.03,ch*u,.1,0,0,0,{r:.02});p.print(Rig.print(Math.round(W*1.6),Math.round(ch*1.6),(g,a,c)=>{g.fillStyle='#fffdf2';g.fillRect(0,0,a,c);cell(g,5,5,a-10,c-10,q,COL[q]||INK)}),W*u-.06,ch*u-.04,0,0,.0515);H.boxes[names[i]]=p.group;px+=W})}

  /** The base with its six stops. */
  const fixture=(s,names)=>{s.box(IRON,7.2,.34,4.9,0,.17,0,{r:.05});const A=names?s.part('gdPads'):s.at(),B=names?s.part('gdPinsB'):s.at(),C=names?s.part('gdPinC'):s.at(),pin=(q,l,x,z)=>q.lathe(['paint',{color:COL[l]}],[[0,1.36],[.17,1.36,.05],[.17,.34]],x,0,z,{seg:28});
   for(const [x,z] of [[-1.9,-1],[1.9,-1],[0,1.05]])A.lathe(['paint',{color:COL.A}],[[0,.6],[.3,.6,.03],[.3,.34]],x,0,z,{seg:36});for(const x of [-1.5,1.5])pin(B,'B',x,-1.67);pin(C,'C',-2.67,0);letter(A,'A',0,.346,2.1,[-PI/2,0,0]);letter(B,'B',0,.346,-2.05,[-PI/2,0,0]);letter(C,'C',-3.2,.346,0,[-PI/2,0,0]);return{A,B,C}};
  { // three, two, one
   const s=st('datumSet',0,0,.2),F=fixture(s,true);H.stopC=F.C.group;F.C.group.userData.keep=true;const p=s.part('gdPlate');p.group.userData.keep=true;cover(p);H.plate=p.group;board(s,1.6,-2.4,{cells:FRAME.pos,size:'Ø.265 ±.005',t:['A first, then B, then C.']},3.9,0,1.5);
   const POSE=[[2.2,1.6,1.4,.1,-.06,.06],[.6,.6,.45,0,.07,0],[.6,.6,0,0,0,0],[0,.6,0,0,0,0]];H.seat=(n,t=1)=>{const a=POSE[n],b=POSE[Math.min(n+1,3)],m=i=>t===1?a[i]:a[i]+(b[i]-a[i])*t;p.group.position.set(m(0),m(1),m(2));p.group.rotation.set(m(3),m(4),m(5));shade()};H.seat(0);
   const q=part('gdLoose');q.group.userData.keep=true;q.lathe(['paint',{color:COL.C}],[[0,1.02],[.17,1.02,.05],[.17,0]],0,0,0,{seg:28});H.loose=q.group}

  { // flatness. 1 unit is .010 inch up and down
   const s=st('flatSet',0,0,.5),q=s.at(0,.3,0);s.box(STONE,6.6,.28,4.2,0,.14,0,{r:.04});const raw=(x,z)=>Math.sin(x*1.5+.4)*.6+Math.cos(z*1.7-x*.6)*.45+Math.sin(x*3.1+z*1.2)*.16;let lo=9,hi=-9;for(let i=0;i<=90;i++)for(let j=0;j<=60;j++){const v=raw(-2.6+5.2*i/90,-1.6+3.2*j/60);lo=Math.min(lo,v);hi=Math.max(hi,v)}
   const E=100,amp=.004*E,mid=1.25,t=.05,y=(x,z)=>mid+x*t+((raw(x,z)-lo)/(hi-lo)-.5)*amp,b=q.part('gdBlock');b.add(skinOf(90,60,(u,v)=>{const x=-2.6+5.2*u,z=1.6-3.2*v;return[x,y(x,z),z]}),ALU);for(const [a,c,fl] of [[(u)=>[-2.6+5.2*u,1.6],0,0],[(u)=>[2.6-5.2*u,-1.6],0,0],[(u)=>[2.6,1.6-3.2*u],0,0],[(u)=>[-2.6,-1.6+3.2*u],0,0]])b.add(skinOf(60,2,(u,v)=>{const [x,z]=a(u);return[x,y(x,z)*v,z]}),ALU);
   const z=q.part('gdZoneFlat');z.group.userData.keep=true;z.group.position.y=mid;z.group.rotation.z=Math.atan(t);const col=ghost('#39c6f0',.3),pl=[1,-1].map(()=>{const r=z.at();r.group.userData.keep=true;r.group.add(quiet(new T.Mesh(new T.PlaneGeometry(5.9,3.8).rotateX(-PI/2),col)));for(const e of [-1,1]){r.box(['paint',{color:'#1187b5'}],5.95,.035,.035,0,0,e*1.9,{r:.01});r.box(['paint',{color:'#1187b5'}],.035,.035,3.83,e*2.95,0,0,{r:.01})}return r.group});
   H.flat=g=>{H.gap=g;pl[0].position.y=g*E/2;pl[1].position.y=-g*E/2;const ok=g>=.004-near;col.color.set(ok?'#39c6f0':'#ff5a4a');shade()};H.flat(.01);board(s,1.2,-2.3,{cells:FRAME.flat,t:['Flatness','Height is drawn 100 times too large.']},3.9,0,2.1)}

  { // perpendicularity. Lean is drawn 40 times too large
   const s=st('perpSet',0,0,.5),E=40,h=3;s.box(STONE,6.6,.28,4.2,0,.14,0,{r:.04});const y0=.28;s.box(ALU,5,.42,2.6,-.6,y0+.21,0,{r:.03});letter(s,'A',1.2,y0+.21,1.306,null,.36);
   const w=s.part('gdWall',0,y0+.42,0);w.group.userData.keep=true;w.box(ALU,.8,h,2.3,-.4,h/2,0,{r:.02});const z=s.part('gdZonePerp',0,y0+.42,0);z.group.userData.keep=true;const col=ghost('#39c6f0',.3);for(const x of [0,SIZE.perp*E]){const m=quiet(new T.Mesh(new T.PlaneGeometry(3.1,h+.5).rotateY(PI/2),col));m.position.set(x,(h+.5)/2,0);z.group.add(m);for(const e of [-1,1])z.box(['paint',{color:'#1187b5'}],.035,h+.5,.035,x,(h+.5)/2,e*1.55,{r:.01});z.box(['paint',{color:'#1187b5'}],.035,.035,3.13,x,h+.5,0,{r:.01})}
   H.wall=v=>{H.lean=v;w.group.rotation.z=-Math.atan(v*E/h);col.color.set(v<=SIZE.perp+near?'#39c6f0':'#ff5a4a');shade()};H.wall(0);board(s,3.4,-1.9,{cells:FRAME.perp,t:['Square to datum A','The lean is drawn 40 times too large.']},3.9)}

  { // position. Distances in the zone are drawn 60 times too large
   const s=st('posSet',-.9,0,.5),E=60,pl=s.part('gdHole');pl.group.userData.keep=true;s.box(STONE,7,.28,4.7,.2,.14,0,{r:.04});const y0=.28,dep=1;const body=pl.add(Rig.form.plate([[-3,-2.05,.1],[3.2,-2.05,.1],[3.2,2.05,.1],[-3,2.05,.1]],dep,{bevel:.03,holes:[[0,0,1.25]],curve:16}),ALU,0,y0+dep/2,0,[-PI/2,0,0]);body.userData.keep=true;let last='';
   const shape=(x,z,r)=>{const key=[x,z,r].map(v=>v.toFixed(3)).join();if(key===last)return;last=key;body.geometry=Rig.form.plate([[-3,-2.05,.1],[3.2,-2.05,.1],[3.2,2.05,.1],[-3,2.05,.1]],dep,{bevel:.03,holes:[[+x.toFixed(3),+(-z).toFixed(3),+r.toFixed(3)]],curve:16})};
   letter(s,'C',-2.72,y0+dep+.006,1.4,[-PI/2,0,0],.36);letter(s,'B',2.3,y0+dep+.006,-1.8,[-PI/2,0,0],.36);
   s.print(Rig.print(1200,800,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#a2371f';g.lineWidth=7;g.setLineDash([60,14,18,14]);for(const l of [[0,h/2,w,h/2],[w/2,0,w/2,h]]){g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()}},{transparent:true}),6,4,0,y0+dep+.012,0,[-PI/2,0,0]);
   const z=s.part('gdZonePos');z.group.userData.keep=true;const col=ghost('#39c6f0',.34),tall=2.5,cy=quiet(new T.Mesh(new T.CylinderGeometry(1,1,tall,56,1,true),col)),cap=quiet(new T.Mesh(new T.CircleGeometry(1,56).rotateX(-PI/2),col)),ringM=new T.MeshBasicMaterial({color:'#7fe3ff'}),rings=[y0,y0+tall].map(y=>{const m=quiet(new T.Mesh(new T.TorusGeometry(1,.03,8,64).rotateX(PI/2),ringM));m.position.y=y;z.group.add(m);return m});cy.position.y=y0+tall/2;cap.position.y=y0+tall;z.group.add(cy,cap);
   const sq=s.part('gdSquare');sq.group.userData.keep=true;const a=SIZE.box*E;for(let i=0;i<4;i++){const m=quiet(new T.Mesh(new T.PlaneGeometry(2*a,tall),ghost('#ffb84d',.34)));m.position.set(Math.sin(i*PI/2)*a,y0+tall/2,Math.cos(i*PI/2)*a);m.rotation.y=i*PI/2;sq.group.add(m)}for(const x of [-a,a])for(const q of [-a,a])sq.cyl(['paint',{color:'#d9822b'}],.035,tall+.1,x,y0+tall/2,q,{seg:12,bevel:.01});for(const x of [-1,1]){sq.box(['paint',{color:'#d9822b'}],2*a,.05,.05,0,y0+tall,x*a,{r:.01});sq.box(['paint',{color:'#d9822b'}],.05,.05,2*a,x*a,y0+tall,0,{r:.01})}
   const ax=s.part('gdAxis');ax.group.userData.keep=true;ax.cyl(['paint',{color:'#e23b2e'}],.055,3.1,0,y0+1.55,0,{seg:18,bevel:.02});ax.ball(['paint',{color:'#e23b2e'}],.11,0,y0+3.1,0);
   H.posSign=board(s,2.7,-2.4,{cells:FRAME.pos,size:'Ø.265 ±.005',t:['The zone is drawn 60 times too large.']},4,0,1.2);
   /** off: how far the axis is from its true place. dia: the zone. size: the hole. */
   H.pos=(o={})=>{const {off=0,ang=.7,dia=SIZE.tol,size=SIZE.lo,square=false,axis=true,judge=true}=o,x=off*E*Math.cos(ang),q=-off*E*Math.sin(ang),r=dia*E/2;H.off=off;H.zone=dia;H.size=size;shape(x,q,1.25+(size-SIZE.lo)*30);ax.group.position.set(x,0,q);ax.group.visible=axis;sq.group.visible=square;for(const m of [cy,cap])m.scale.set(r,1,r);for(const m of rings)m.scale.set(r,1,r);const ok=!judge||2*off<=dia+near;col.color.set(ok?'#39c6f0':'#ff5a4a');ringM.color.set(ok?'#7fe3ff':'#ff8a7c');shade()};H.pos()}

  { // three holes. Their differences are drawn 30 times too large
   const s=st('mmcSet',0,0,.3);[['gdLoHole',0,.26,.5],['gdMidHole',-3.3,.265,.65],['gdHiHole',3.3,.27,.8]].forEach(([n,x,v,r])=>{const p=s.part(n,x,0,0);p.plate(ALU,[[-1.2,0,.1],[1.2,0,.1],[1.2,2.4,.1],[-1.2,2.4,.1]],.8,0,.22,0,{bevel:.03,holes:[[0,1.2,r]],curve:16});p.box(IRON,2.8,.22,1.5,0,.11,0,{r:.03});tag(s,'Ø'+f3(v),x,.012,1.35,[-PI/2,0,0],1.3,.46)});board(s,0,-2.1,{size:'Ø.265 ±.005',gap:70,px:50,t:['','','Smallest .260     Largest .270','Differences drawn 30 times too large.']},4.4,0,2.7)}

  { // the gauge
   const s=st('gaugeSet',-.6,0,.1);fixture(s);cover(s.part('gdPlate2',0,.6,0));for(const [n,x,v] of [['gdPin253',3.55,.253],['gdPin246',4.55,.246],['gdPin260',5.55,.26]]){const p=s.part(n,x,.3,1);p.group.userData.keep=true;p.cyl('chrome',v/2,1.5,0,.75,0,{seg:28,bevel:.02});p.cyl(['plastic',{color:'#c23b22'}],.3,.9,0,1.95,0,{seg:32,bevel:.06});tag(p,'Ø'+f3(v),0,1.95,.305,null,.56,.24);if(v===.246)H.gauge=p.group}
   s.box(['plastic',{color:'#20272c'}],3.3,.3,1.1,4.55,.15,1,{r:.05});board(s,2.2,-2.4,{cells:FRAME.pos,size:'Ø.265 ±.005',t:['Smallest hole .260']},3.9,0,1.3)}

  { // runout. The error is drawn 25 times too large
   const s=st('runSet',0,0,.4),cy=1.75,R=.95,e=.075;s.box(STONE,7.4,.28,3.6,0,.14,0,{r:.04});for(const x of [-2.5,2.5])s.plate(IRON,[[-.85,0,.04],[.85,0,.04],[.85,1.6,.06],[.597,1.6],[0,cy-.28-.33*Math.SQRT2],[-.597,1.6],[-.85,1.6,.06]],.6,x,.28,0,{rot:[0,PI/2,0],bevel:.03});
   const p=s.part('gdShaft',0,cy,0);p.group.userData.keep=true;p.cyl('steel',.33,6.6,0,0,0,{axis:'x',seg:48,bevel:.04});p.cyl('stainless',R,1.5,0,-e,0,{axis:'x',seg:72,bevel:.05});p.box(['paint',{color:'#d9822b'}],1.3,.012,.16,0,R-e,0,{r:.004});p.box(['paint',{color:'#d9822b'}],.02,.34,.12,3.301,.12,0,{r:.005});letter(s,'A',-2.5,.9,.86,null,.4);letter(s,'A',2.5,.9,.86,null,.4);
   const d=s.at(0,0,0);d.box(['paint',{color:'#8c2f25'}],1.2,.6,.9,1.7,.58,-1.25,{r:.08});d.cyl('chrome',.08,3.9,1.7,2.5,-1.25,{seg:20,bevel:.02});d.cyl('chrome',.07,1.9,.85,4.05,-1.25,{axis:'x',seg:20,bevel:.02});d.box(IRON,.3,.3,.3,1.7,4.05,-1.25,{r:.04});d.cyl('chrome',.07,1.25,0,4.05,-.65,{axis:'z',seg:20,bevel:.02});
   const dial=s.part('gdDial',0,4.05,0);dial.cyl('chrome',.92,.3,0,0,-.05,{axis:'z',seg:56,bevel:.05});dial.print(Rig.print(640,640,(g,w,h)=>{const c=w/2;g.clearRect(0,0,w,h);g.fillStyle='#fbfaf5';g.beginPath();g.arc(c,c,c-4,0,7);g.fill();for(let i=0;i<20;i++){const a=i/20*2*PI-PI/2,l=i%5?34:58;g.strokeStyle=INK;g.lineWidth=i%5?6:10;g.beginPath();g.moveTo(c+Math.cos(a)*(c-20),c+Math.sin(a)*(c-20));g.lineTo(c+Math.cos(a)*(c-20-l),c+Math.sin(a)*(c-20-l));g.stroke();if(i%5===0)text(g,String(i),c+Math.cos(a)*(c-118),c+Math.sin(a)*(c-118)+4,72,INK,{a:'center',w:800})}text(g,'.001 in.',c,c+112,40,INK,{a:'center'})},{transparent:true}),1.66,1.66,0,0,.108);
   const n=dial.at(0,0,.125);n.group.userData.keep=true;n.box(['paint',{color:'#c8282b'}],.045,.72,.012,0,.27,0,{r:.004});n.cyl(['paint',{color:'#c8282b'}],.07,.03,0,0,0,{axis:'z',seg:20,bevel:.005});dial.cyl('chrome',.13,.5,0,-1.05,0,{seg:24,bevel:.02});const pl=s.at();pl.group.userData.keep=true;pl.cyl('chrome',.055,.85,0,.45,0,{seg:18,bevel:.01});pl.ball('chrome',.075,0,.075,0);
   H.shaft=p.group;H.spin=v=>{const a=v*PI/180;H.dial=.003-.003*Math.cos(a);H.seen=v===0?H.dial:Math.max(H.seen||0,H.dial);H.tir=H.seen;pl.group.position.y=cy+R-e*Math.cos(a)+.0;n.group.rotation.z=-H.dial/.02*2*PI;shade()};H.spin(0);board(s,3.9,-2.2,{cells:FRAME.run,t:['Circular runout','The error is drawn 25 times too large.']},3.4,0,2.3)}

  { // profile. Errors are drawn 15 times too large
   const s=st('profSet',0,0,.4),E=15,N=64,W=2.7,base=t=>1.75+.62*Math.sin((t-.12)*PI*1.05)-.35*t,pt=t=>[(t-.5)*W,base(t)],nrm=t=>{const a=pt(t-.001),b=pt(t+.001),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},along=d=>Array.from({length:N+1},(_,i)=>{const t=i/N,p=pt(t),n=nrm(t),v=d(t)*E;return[p[0]+n[0]*v,p[1]+n[1]*v]}),bump=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
   [['gdEdge1',-3.5,t=>.0155*bump(t,.42,.13)-.002,'1'],['gdEdge2',0,t=>-.0165*bump(t,.8,.12)+.003,'2'],['gdEdge3',3.5,t=>.0075*Math.sin(t*15),'3']].forEach(([n,x,d,l])=>{const p=s.part(n,x,.22,0),top=along(d);p.plate(ALU,[[W/2,0],...top.slice().reverse(),[-W/2,0]],.8,0,0,0,{bevel:.012,steps:1});s.box(IRON,3,.22,1.7,x,.11,0,{r:.03});tag(s,l,x,.012,1.5,[-PI/2,0,0],.5,.46);
    const z=s.part('gdBand'+l,x,.22,0);z.group.userData.keep=true;const hi=along(()=>.01),lo=along(()=>-.01),sh=new T.Shape([...hi,...lo.slice().reverse()].map(q=>new T.Vector2(...q)));for(const zz of [-.5,.5]){const m=quiet(new T.Mesh(new T.ShapeGeometry(sh),ghost('#39c6f0',.42)));m.position.z=zz;z.group.add(m)}for(const c of [hi,lo]){const g=skinOf(N,1,(u,v)=>{const q=c[Math.round(u*N)];return[q[0],q[1],(v-.5)]});z.group.add(quiet(new T.Mesh(g,ghost('#39c6f0',.24))));z.wire(['paint',{color:'#1187b5'}],c.filter((_,i)=>i%2===0).map(q=>V(q[0],q[1],.5)),.016)}});board(s,0,-2.2,{cells:FRAME.prof,t:['Profile of a surface','Errors are drawn 15 times too large.']},4.2,0,2.7)}
 },{scale:1});
 H.group=out;H.attach=rig=>rig.world.attach(H.loose);
 const at=(x,z)=>[x,inch+.34,z+.2];H.stops=()=>({end:at(-2.67,0),back:at(0,-1.67),front:at(1.2,1.67)});
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.loose.visible=!!o.loose;H.loose.rotation.set(0,0,0);H.loose.position.set(3.15,inch,2.3);H.stopC.visible=!o.loose;H.seat(o.seat??0);H.flat(o.gap??.01);H.wall(o.lean??0);H.pos(o.pos||{});H.posSign.set(o.sign?{frame:o.sign}:{});H.gauge.position.set(4.55,.3,1);H.seen=0;H.shaft.rotation.x=0;H.spin(0);shade()};
 H.FRAME=FRAME;return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 gdSym:['First box','The kind of tolerance. This sign means position.'],gdTol:['Second box','The size of the zone. The sign Ø says that it is round.'],gdA:['Box A','The first datum.'],gdB:['Box B','The second datum.'],gdC:['Box C','The third datum.'],
 gdPads:['Blue pads','Three stops under the plate.'],gdPinsB:['Green pins','Two stops along the long side.'],gdPinC:['Orange pin','One stop at the short side.'],gdPlate:['Cover plate','5.00 by 3.00 by .50 inch, with one hole that matters.'],gdLoose:['Orange stop','The last stop of the fixture.'],
 gdBlock:['Wavy surface','A machined face, with its waves drawn too large.'],gdZoneFlat:['Flatness zone','The space between two flat planes.'],gdWall:['Wall','Its right face has to stand square to datum A.'],gdZonePerp:['Squareness zone','Two planes that stand square to datum A.'],
 gdHole:['Plate with the hole','A piece of the cover plate, larger than life.'],gdZonePos:['Position zone','A cylinder around the true place.'],gdSquare:['Square zone','What plus and minus .005 allows.'],gdAxis:['Axis of the hole','The middle line of the hole.'],
 gdLoHole:['Hole .260','The smallest size allowed.'],gdMidHole:['Hole .265','The middle size.'],gdHiHole:['Hole .270','The largest size allowed.'],gdPlate2:['Cover plate','It sits on datums A, B and C.'],gdPin246:['Gauge pin .246','A round pin with a known size.'],gdPin253:['Gauge pin .253','A round pin with a known size.'],gdPin260:['Gauge pin .260','A round pin with a known size.'],
 gdShaft:['Shaft','Its two ends are datum A.'],gdDial:['Dial indicator','Each line is .001 inch.'],gdEdge1:['Edge 1','Compare it with its blue zone.'],gdEdge2:['Edge 2','Compare it with its blue zone.'],gdEdge3:['Edge 3','Compare it with its blue zone.'],gdBand1:['Profile zone','It follows the true shape.'],gdBand2:['Profile zone','It follows the true shape.'],gdBand3:['Profile zone','It follows the true shape.']});
})();
