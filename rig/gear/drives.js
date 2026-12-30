/* The machines of the lesson "Belts, chains and straight shafts".
   Rig.Gear.drives() gives back {group, scene(name,how)} and the moving pieces. Six stations stand on the bench, one at a time:
   train   motor, V-belt drive, gear reducer, chain and conveyor head shaft. Every wheel turns at its true ratio, slowed down so that the eye can follow
   gears   two gears and an idler      groove   three sheave grooves cut open      wear   three chains on a rule
   press   a bearing under an arbor press, and a bearing housing cut open      pump   a pump, a coupling and a motor with a dial indicator
   The dial is worked out, not drawn by hand: see reading(). Shaft errors are drawn ten times too large, or nobody could see them.
   All sizes belong to this training drive. Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,skinOf,titleBlock}=Rig.Kit;
/** This training drive. */
const FACTS={rpm:1750,small:4,big:10,gear:5,cog1:15,cog2:30,span:24,press:.375,low:4,high:6,vert:.009,side:.006,soft:.004};
Rig.Drives=FACTS;
const IN=.08,EX=10,MX=-4.1,BX=-.23,SY=1.35,BZ=.6,OX=1.35,HX=4,HY=2,CZ=.34;

/** The way of a belt or a chain around two wheels. It starts at the top of wheel 1 and runs with the clock. at(s) gives the place, the outward direction, and f: how far it is toward wheel 2. */
function loop(x1,y1,r1,x2,y2,r2,top=()=>0,low=()=>0){
 const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),b=Math.atan2(dy,dx),k=(r1-r2)/d,a=Math.acos(k),q=Math.sin(a),S=Math.sqrt(d*d-(r1-r2)**2),A2=2*a*r2,A1=(2*PI-2*a)*r1,L=2*S+A1+A2,c=Math.cos(b),e=Math.sin(b);
 return{L,S,A2,a,b,at(s){s=((s%L)+L)%L;let x,y,nx,ny,f;
  if(s<S){const o=top(s/S);nx=k;ny=q;x=r1*k+q*s+nx*o;y=r1*q-k*s+ny*o;f=s/S}
  else if(s<S+A2){const g=a-(s-S)/r2;nx=Math.cos(g);ny=Math.sin(g);x=d+nx*r2;y=ny*r2;f=1}
  else if(s<2*S+A2){const t=s-S-A2,o=low(t/S);nx=k;ny=-q;x=d+r2*k-q*t+nx*o;y=-r2*q-k*t+ny*o;f=1-t/S}
  else{const g=-a-(s-2*S-A2)/r1;nx=Math.cos(g);ny=Math.sin(g);x=nx*r1;y=ny*r1;f=0}
  return{x:x1+x*c-y*e,y:y1+x*e+y*c,nx:nx*c-ny*e,ny:nx*e+ny*c,f}}}}
/** A band with a cross section, [out, z] points in a ring, along such a way. */
function band(way,sec,n=150,zOf=()=>0){const m=sec.length,at=(u,v)=>{const p=way.at(Math.min(u,.99999)*way.L),j=Math.round(v*m)%m,[o,z]=sec[j];return[p.x+p.nx*o,p.y+p.ny*o,z+zOf(p.f)]};
 let g=skinOf(n,m,at);const p=way.at(way.L*.02),N=g.attributes.normal,A=g.attributes.position;let best=0,far=-9;for(let j=0;j<m;j++)if(sec[j][0]>far){far=sec[j][0];best=j}
 const i=Math.round(n*.02)*(m+1)+best;if(N.getX(i)*p.nx+N.getY(i)*p.ny<0){g.dispose();g=skinOf(n,m,at,null,true)}return g}
const VEE=[[.03,-.08],[.035,-.075],[.035,.075],[.03,.08],[.02,.082],[-.09,.05],[-.095,.045],[-.095,-.045],[-.09,-.05],[.02,-.082]];
const ribbon=(z0,z1,t=.03)=>[[0,z0],[t,z0],[t,z0+.005],[t,z1-.005],[t,z1],[0,z1],[0,z1-.005],[0,z0+.005]];
/** The outline of a gear. A tooth stands at angle 0. */
const gearLine=(n,m)=>{const r=n*m/2,p=2*PI/n,o=[];for(let i=0;i<n;i++)for(const [a,q] of [[-.36,r-1.2*m],[-.235,r],[-.1,r+.95*m],[.1,r+.95*m],[.235,r],[.36,r-1.2*m]])o.push([Math.cos((i+a)*p)*q,Math.sin((i+a)*p)*q]);return o};
/** The outline of a sprocket. A gap stands at angle 0, and a roller sits in it. */
const cogLine=(n,r)=>{const p=2*PI/n,o=[];for(let i=0;i<n;i++)for(const [a,q] of [[-.28,r-.01],[-.14,r-.055],[.14,r-.055],[.28,r-.01],[.42,r+.06],[.58,r+.06]])o.push([Math.cos((i+a)*p)*q,Math.sin((i+a)*p)*q]);return o};
const linkLine=(p,h,waist=.72)=>{const o=[],r=h/2;for(let i=0;i<=8;i++){const a=PI/2-PI*i/8;o.push([p/2+Math.cos(a)*r,Math.sin(a)*r])}o.push([0,-r*waist]);for(let i=0;i<=8;i++){const a=-PI/2-PI*i/8;o.push([-p/2+Math.cos(a)*r,Math.sin(a)*r])}o.push([0,r*waist]);return o};

G.drives=()=>{
 const H={},S={};H.S=S;
 const steel=['steel',{color:'#cdd3d7',rough:.24}],dull=['steel',{color:'#8f989e',rough:.42}],iron=['castIron',{color:'#59646b'}],blue=['paint',{color:'#3d5f78'}],green=['paint',{color:'#5b7466'}],yel=['paint',{color:'#f0b81e'}],frame=['powder',{color:'#6d7a82'}],nick=['chrome',{color:'#c9ced1',rough:.24}],rub=['rubber',{color:'#1d2124',rough:.6}],chainM=['steel',{color:'#9aa3a8',rough:.32}],red=['plastic',{color:'#d01f26'}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
 const tag=(q,s,x,y,z,w=.5,c='#16212b',rot,px=74)=>q.print(print(600,150,(g,a,b)=>{g.font=`800 ${px}px Inter,Arial,sans-serif`;const f=Math.min(1,a*.94/g.measureText(s).width);text(g,s,a/2,b/2+3,px*f,c,{a:'center',w:800})}),w,w/4,x,y,z,rot);
 const raw=(q,m,g)=>{const o=q.many(m,g,[[0,0,0]]);o.frustumCulled=false;return o};
 const mat=new T.Matrix4(),qu=new T.Quaternion,ZA=V(0,0,1),one=V(1,1,1),P=V();
 /** Put a piece on the way, turned with it. */
 const seat=(mesh,i,p,out,z,turn=0)=>{qu.setFromAxisAngle(ZA,Math.atan2(p.ny,p.nx)-PI/2+turn);mat.compose(P.set(p.x+p.nx*out,p.y+p.ny*out,z),qu,one);mesh.setMatrixAt(i,mat)};

 /** A motor. Its shaft looks to +z, the middle of the shaft is at 0, and it stands on feet at -h. */
 const motor=(q,h,r=.78,len=1.9)=>{
  q.cyl(blue,r*.93,len*.86,0,0,-len/2,{axis:'z',seg:48,bevel:.03});for(let i=0;i<36;i++){const a=i/36*2*PI;if(Math.sin(a)<-.78||Math.sin(a)>.92)continue;q.box(blue,.13,.03,len*.8,Math.cos(a)*r*.97,Math.sin(a)*r*.97,-len/2,{r:.01,rot:[0,0,a]})}
  q.lathe(blue,[[0,.2],[.2,.2,.03],[.26,.1,.05],[r*.84,.06,.06],[r,-.02,.03],[r,-.1,.02],[0,-.1]],0,0,-.06,{seg:48,rot:[PI/2,0,0]});q.lathe(['paint',{color:'#33505f'}],[[r*.6,.34,.03],[r*.86,.32,.08],[r,.18,.1],[r,-.1,.02],[0,-.1]],0,0,-len+.02,{seg:48,rot:[-PI/2,0,0]});
  for(let i=1;i<5;i++)q.ring(['paint',{color:'#33505f'}],i*r*.13,.014,0,0,-len-.31,{axis:'z',thin:6});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;q.cyl(nick,.045,.06,Math.cos(a)*r*.76,Math.sin(a)*r*.76,.02,{axis:'z',seg:6})}
  q.box(blue,.5,.2,.55,0,r+.02,-len/2,{r:.04});q.box(['paint',{color:'#46697f'}],.7,.3,.7,0,r+.22,-len/2,{r:.05})};
 const feet=(q,h,len=1.9)=>{for(const z of [-.4,-len+.4]){q.box(blue,1.7,.1,.36,0,-h+.05,z,{r:.025});for(const s of [-1,1])q.box(blue,.1,h*.72,.3,s*.56,-h*.6,z,{r:.025,rot:[0,0,s*.24]})}};
 const lock=q=>{q.box(red,.3,.26,.14,0,0,0,{r:.04});q.tube(nick,[V(-.09,.11,0),V(-.09,.3,0),V(.09,.3,0),V(.09,.11,0)],.028,{bend:.08,seg:10});tag(q,'MY LOCK',0,0,.073,.28,'#fff',undefined,110)};
 const paper=q=>{q.box(['paper',{color:'#f7f5ee'}],.4,.64,.014,0,0,0,{r:.006});q.print(print(440,720,(g,w)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,190);text(g,'DANGER',w/2,100,88,'#fff',{a:'center',w:900});['DO NOT','OPERATE'].forEach((t,i)=>text(g,t,w/2,290+i*92,76,'#16181a',{a:'center',w:800}));text(g,'NAME ________',w/2,500,44,'#16181a',{a:'center'});text(g,'DATE ________',w/2,580,44,'#16181a',{a:'center'})}),.4,.64,0,0,.009)};
 const keep=q=>{q.group.userData.keep=true;return q.group};

 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  /* ================= the drive train ================= */
  { const A=st('trainSet');
   // base of the motor: two slotted rails, and the jacking screw
   const B=A.part('dvBase');for(const z of [-.4,-1.5]){B.box(frame,2.5,.16,.42,MX-.05,.08,z,{r:.03});for(const s of [-1,1])B.box(['plastic',{color:'#14181a'}],.52,.012,.1,MX+s*.72,.165,z,{r:.005})}B.box(frame,.16,.5,.4,MX+1.32,.25,-.4,{r:.03});
   const M=A.part('dvMotor',MX,SY,0);H.mot=keep(M);motor(M,SY-.17);feet(M,SY-.17);for(const z of [-.4,-1.5])for(const s of [-1,1]){M.cyl(nick,.1,.03,s*.72,-SY+.29,z,{seg:20});M.cyl(nick,.075,.09,s*.72,-SY+.34,z,{seg:6})}
   tag(M,'MOTOR 1750 RPM',.795,.05,-.95,1.1,'#fff',[0,PI/2,0]);
   const ms=A.part('dvSmall',MX,SY,BZ);H.small=keep(ms);
   const sheave=(q,d)=>{const R=d*IN,s=R<.45,w=.25;const g=[[R,w],[R,.19],[R-.16,.135],[R-.16,.075],[R,.02],[R,-.02],[R-.16,-.075],[R-.16,-.135],[R,-.19],[R,-w]];q.lathe(iron,s?[[0,w],...g,[0,-w]]:[[0,.21],[.24,.21],[.24,.05],[R-.21,.05],[R-.21,w],...g,[R-.21,-w],[R-.21,-.05],[.24,-.05],[.24,-.21],[0,-.21]],0,0,0,{seg:64,steps:1,rot:[PI/2,0,0]});q.cyl(steel,.1,.02,0,0,s?.255:.215,{axis:'z',seg:24});q.box(dull,.045,.045,.02,0,.1,s?.256:.216,{r:.005});q.box(yel,s?.05:.07,s?R*.45:R-.5,.012,0,s?R*.72:(R+.05)/2,s?.254:.056,{r:.004});if(!s)for(const a of [.7,2.44,3.84,5.58])q.cyl(['plastic',{color:'#15191b'}],Math.min(.12,(R-.5)*.35),.012,Math.cos(a)*(R+.03)/2,Math.sin(a)*(R+.03)/2,.05,{axis:'z',seg:24})};
   sheave(ms,FACTS.small);A.part('dvShaftM');const sm=ms.at(0,0,0);sm.cyl(steel,.1,.5,0,0,-.48,{axis:'z',seg:20});
   H.bigs={};for(const d of [6,8,10,12,14]){const q=A.part('dvBig'+d,BX,SY,BZ);H.bigs[d]=keep(q);sheave(q,d)}
   // the reducer
   const R=A.part('dvBox');R.box(green,2.75,1.95,1.45,.62,1.12,-.95,{r:.14,s:3});R.box(green,2.95,.1,1.62,.62,SY,-.95,{r:.03});R.box(green,3.1,.14,1.6,.62,.09,-.95,{r:.03});for(const x of [-.75,.25,1,2])for(const z of [-.2,-1.7])R.cyl(nick,.05,.2,x,SY,z,{seg:6});
   for(const x of [BX,OX]){R.cyl(green,.34,.16,x,SY,-.2,{axis:'z',seg:40,bevel:.03});R.cyl(dull,.18,.06,x,SY,-.12,{axis:'z',seg:28});for(let i=0;i<4;i++)R.cyl(nick,.035,.04,x+Math.cos(PI/4+i*PI/2)*.27,SY+Math.sin(PI/4+i*PI/2)*.27,-.11,{axis:'z',seg:6})}
   for(const x of [-.6,-.1,.5,1.1,1.7])R.box(green,.06,.55,.05,x,.5,-.22,{r:.015});R.cyl(['brass',{}],.07,.16,.9,2.16,-.95,{seg:6});R.cyl(nick,.11,.05,.58,.72,-.215,{axis:'z',seg:28});R.cyl(['glass',{color:'#d9a53a'}],.075,.02,.58,.72,-.185,{axis:'z',seg:24});for(const x of [-.75,2])R.cyl(nick,.08,.1,x,.2,-.35,{seg:6});
   R.print(print(700,300,(g,w,h)=>{g.fillStyle='#dfe4e4';g.fillRect(0,0,w,h);g.strokeStyle='#26323a';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);text(g,'GEAR REDUCER',w/2,62,60,'#16212b',{a:'center',w:800});text(g,'RATIO  5 TO 1',w/2,146,60,'#16212b',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,238,40,'#16212b',{a:'center'})}),.8,.343,.62,1.72,-.222);
   const so=A.part('dvOut',OX,SY,CZ);H.cog1=keep(so);so.cyl(steel,.1,.62,0,0,-.2,{axis:'z',seg:20});const r1=.16*FACTS.cog1/(2*PI),r2=.16*FACTS.cog2/(2*PI);so.plate(dull,cogLine(15,r1),.07,0,0,0,{bevel:.012});so.cyl(dull,.2,.2,0,0,.03,{axis:'z',seg:28});so.box(yel,.04,.12,.012,0,.24,.042,{r:.004});
   // the conveyor
   const C=A.part('dvConveyor');for(const z of [-.1,-1.9]){C.box(frame,2.2,.3,.07,5.05,HY,z,{r:.02});for(const x of [4.35,5.8]){C.box(frame,.12,HY-.1,.1,x,(HY-.1)/2,z,{r:.02});C.box(frame,.3,.05,.26,x,.025,z,{r:.015})}C.box(iron,.34,.34,.12,HX,HY,z,{r:.05})}C.box(frame,.1,.1,1.8,4.35,.6,-1,{r:.02});C.box(frame,.1,.1,1.8,5.8,.6,-1,{r:.02});C.cyl(dull,.36,1.6,5.95,HY,-1,{axis:'z',seg:36});for(const x of [4.65,5.3])C.cyl(dull,.1,1.62,x,HY+.24,-1,{axis:'z',seg:20});
   const cw=loop(HX,HY,.37,5.95,HY,.37);H.cw=cw;raw(C,rub,band(cw,ribbon(-1.76,-.24,.035),80));H.cleats=C.many(['rubber',{color:'#3c4449'}],form.box(.05,.05,1.45,.012),Array.from({length:12},()=>[0,-9,0]));H.cleats.frustumCulled=false;
   const hd=A.part('dvHead',HX,HY,CZ);H.cog2=keep(hd);hd.cyl(steel,.1,2.7,0,0,-1.15,{axis:'z',seg:20});hd.cyl(dull,.365,1.6,0,0,-1.34,{axis:'z',seg:40});hd.plate(dull,cogLine(30,r2),.07,0,0,0,{bevel:.012,holes:[0,1,2,3,4].map(i=>[Math.cos(i*PI*.4+.3)*.42,Math.sin(i*PI*.4+.3)*.42,.12])});hd.cyl(dull,.22,.2,0,0,.03,{axis:'z',seg:28});hd.box(yel,.05,.2,.012,0,.6,.042,{r:.004});
   // the chain
   const ch=loop(OX,SY,r1,HX,HY,r2,u=>-.015*4*u*(1-u),u=>.11*4*u*(1-u));H.ch=ch;H.chr=[r1,r2];const N=Math.round(ch.L/.16/2)*2;H.nch=N;const ck=A.part('dvChain'),far=n=>Array.from({length:n},()=>[0,-9,0]),rol=form.cyl(.05,.09,{seg:12}).clone();rol.rotateX(PI/2);const pin=form.cyl(.022,.2,{seg:8}).clone();pin.rotateX(PI/2);
   H.rol=ck.many(steel,rol,far(N));H.pin=ck.many(dull,pin,far(N));const lp=(p,h)=>form.plate(linkLine(p,h),.018,{bevel:.004});H.lin=ck.many(chainM,lp(.16,.13),far(N));H.lout=ck.many(['steel',{color:'#6f797f',rough:.34}],lp(.16,.125),far(N));for(const m of [H.rol,H.pin,H.lin,H.lout])m.frustumCulled=false;
   // the belts
   const be=A.part('dvBelt');H.belt=[-1,1].map(()=>raw(be,rub,new T.BoxGeometry(.01,.01,.01)));H.marks=be.many(['paint',{color:'#f2efe4'}],form.box(.13,.012,.07,.004),far(20));H.marks.frustumCulled=false;
   // guards
   const guard=(q,x1,y1,g1,x2,y2,g2,dep)=>{const cx=(x1+x2)/2,cy=(y1+y2)/2,w=loop(x1-cx,y1-cy,g1,x2-cx,y2-cy,g2),W=Math.abs(x2-x1)+g1+g2+.1,left=x1-g1-cx-.05,Ht=2*Math.max(g1,g2)+Math.abs(y2-y1)+.1,X=left+W/2;raw(q,yel,band(w,ribbon(0,dep,.03),110));raw(q,yel,band(w,[[.03,dep-.03],[.03,dep],[.03,dep+.01],[-.09,dep+.01],[-.09,dep],[-.09,dep-.03]],110));
    q.print(Rig.print(Math.round(W*300),Math.round(Ht*300),(g,a,b)=>{g.clearRect(0,0,a,b);g.beginPath();for(let i=0;i<=160;i++){const p=w.at(i/160*w.L*.9999),x=(p.x-X)*300+a/2,y=b/2-p.y*300;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.clip();g.fillStyle='rgba(240,184,30,.10)';g.fillRect(0,0,a,b);g.strokeStyle='#e0a915';g.lineWidth=7;for(let i=-b;i<a+b;i+=30){g.beginPath();g.moveTo(i,0);g.lineTo(i+b*.55,b);g.moveTo(i+b*.55,0);g.lineTo(i,b);g.stroke()}},{transparent:true}),W,Ht,X,0,dep);return[cx,cy]};
   const gb=A.part('dvGuard');H.gBelt=keep(gb);H.gHome=guard(gb,MX,SY,.52,BX,SY,1.02,.8);const gc=A.part('dvGuardC');H.gChain=keep(gc);H.cHome=guard(gc,OX,SY,.55,HX,HY,.93,.42);
   // jacking screw
   const J=A.part('dvJack',MX+1.32,.33,-.4);keep(J);H.jack=J.group;J.cyl(steel,.055,.72,-.12,0,0,{axis:'x',seg:16});J.cyl(nick,.13,.13,.2,0,0,{axis:'x',seg:6});J.cyl(nick,.12,.08,-.13,0,0,{axis:'x',seg:6});J.box(yel,.012,.1,.04,.27,.055,0,{r:.004});for(let i=0;i<9;i++)J.ring(dull,.056,.008,-.44+i*.033,0,0,{axis:'x',thin:5,seg:14});
   // straightedge and its four lights
   const E=A.part('dvEdge',0,SY,0);H.edge=keep(E);E.box(steel,5.5,.2,.05,0,0,.025,{r:.008});for(let i=0;i<44;i++)E.box(dull,.012,i%4?.05:.1,.004,-2.7+i*.125,-.1+(i%4?.025:.05),.052,{r:.001});tag(E,'STRAIGHTEDGE',0,.03,.053,1.1,'#26323a');
   const li=A.part('dvTouch');H.lights=keep(li);H.dots=[0,1,2,3].map(()=>{const m=new T.MeshStandardMaterial({color:'#2fae5b',emissive:'#2fae5b',emissiveIntensity:.5}),q=li.at(0,0,0);keep(q);q.ball(m,.07,0,0,0);return{g:q.group,m}});
   // tension tester
   const te=A.part('dvTester',0,0,BZ);H.tester=keep(te);te.cyl(nick,.05,.5,0,.25,0,{seg:20});te.cyl(['plastic',{color:'#e6e8e6'}],.13,.95,0,.92,0,{seg:32,bevel:.03});te.cyl(red,.1,.14,0,1.46,0,{seg:28,bevel:.04});te.ring(rub,.05,.022,0,.3,0,{axis:'y'});H.tl=live(500,190,(g,w,h,q)=>{g.fillStyle='#b9c7ae';g.fillRect(0,0,w,h);text(g,(q.f??0).toFixed(2)+' lb',w/2,h/2+4,112,'#141a14',{a:'center',w:800})},{glow:.15});te.box(['plastic',{color:'#2a3036'}],.6,.3,.08,0,.98,.13,{r:.03});te.print(H.tl.m,.5,.19,0,.98,.172);
   const sc=A.part('dvScale',0,0,BZ+.17);H.scale=keep(sc);sc.box(steel,.16,.62,.015,.24,.05,0,{r:.004});for(let i=0;i<=8;i++)sc.box(dull,i%2?.05:.09,.006,.004,.2,.22-i*.06,.009,{r:.001});
   // disconnect and buttons
   const X=5.55,Z=1.75,D=A.part('dvPanel');D.cyl(['galv',{}],.08,.8,X,.4,Z,{seg:18});D.cyl(dull,.3,.05,X,.025,Z,{seg:30});D.box(['powder',{color:'#aeb6b8'}],.95,1.35,.42,X,1.35,Z,{r:.05});tag(D,'CONVEYOR 1',X,1.93,Z+.214,.8);tag(D,'ON',X-.3,1.72,Z+.214,.4);tag(D,'OFF',X-.3,1.2,Z+.214,.4);
   const sw=A.part('dvSwitch',X+.02,1.47,Z+.22);H.sw=keep(sw);sw.cyl(['plastic',{color:'#24292d'}],.19,.06,0,0,.03,{axis:'z',seg:32});sw.box(red,.11,.42,.08,0,.13,.09,{r:.03});
   const bt=(n,c,x,l)=>{const q=A.part(n,x,.92,Z+.21);keep(q);q.cyl(nick,.13,.04,0,0,.02,{axis:'z',seg:28});q.cyl(['plastic',{color:c}],.095,.08,0,0,.05,{axis:'z',seg:28,bevel:.02});tag(D,l,x,1.09,Z+.214,.36,'#16212b',undefined,90);return q.group};H.bStart=bt('dvStart','#1f9a4b',X-.22,'START');H.bStop=bt('dvStop','#cf2020',X+.22,'STOP');
   const LK=A.part('dvLock',4.1,.09,2.35,[-.9,0,0]);H.lk=keep(LK);lock(LK.at(-.28,.1,.05));paper(LK.at(.22,.12,.03));const LO=A.part('dvLockOn',X+.02,1.08,Z+.33);H.lo=keep(LO);lock(LO.at(0,-.02,0));paper(LO.at(.36,-.2,-.02,[0,0,.1]));
   const wr=A.part('dvWrench',.35,2.1,-.55,[-PI/2,0,.12]);H.wr=keep(wr);wr.plate(nick,[[-.55,-.05],[.45,-.05],[.56,-.15,.04],[.78,-.12,.03],[.68,-.04],[.68,.04],[.78,.12,.03],[.56,.15,.04],[.45,.05],[-.55,.05]],.05,0,0,.03,{bevel:.01});wr.sleeve(nick,.14,.05,.06,-.62,0,.03,{rot:[PI/2,0,0]});
   const oil=A.part('dvOil');H.oil=keep(oil);oil.cyl(['paint',{color:'#b3332a'}],.17,.42,0,0,0,{seg:32,bevel:.04});oil.cyl(['paint',{color:'#b3332a'}],.15,.14,0,.27,0,{seg:32,r2:.05});oil.tube(['brass',{}],[V(0,.3,0),V(0,.5,0),V(-.35,.7,.0),V(-.62,.55,0)],.022,{bend:.12,seg:10});const dr=A.part('dvDrip');H.drip=keep(dr);H.drops=dr.many(['paint',{color:'#d79a26',rough:.15}],new T.SphereGeometry(.028,10,8),far(5));H.drops.frustumCulled=false}

  /* ================= gears ================= */
  { const A=st('gearsSet'),B=A.part('grBoard');B.box(['aluminum',{color:'#b9c1c5'}],6.6,4.2,.1,.6,2.2,-.55,{r:.04});for(const x of [-2.2,3.4])B.box(frame,.3,.3,1.4,x,.15,-.5,{r:.04});B.print(print(1900,240,(g,w,h)=>{text(g,'DRIVER 20 TEETH',30,70,72,'#1d2a33',{w:800});text(g,'DRIVEN 40 TEETH',w-30,70,72,'#1d2a33',{a:'right',w:800});text(g,'Designed by J. A. Orcutt',w/2,190,50,'#1d2a33',{a:'center'})}),5.8,.733,.6,3.95,-.495);
   const m=.075;H.gm=m;const g=(n,name,c)=>{const q=A.part(name,0,1.95,0);keep(q);const r=n*m/2;q.plate(c,gearLine(n,m),.3,0,0,0,{bevel:.012,holes:[[0,0,.12]]});q.cyl(c,.26,.42,0,0,0,{axis:'z',seg:32});q.cyl(steel,.12,.9,0,0,-.1,{axis:'z',seg:24});q.box(dull,.06,.06,.44,0,.12,0,{r:.01});q.box(yel,.07,r-.42,.012,0,(r+.24)/2,.156,{r:.004});return q.group};
   H.g1=g(20,'grDriver',['steel',{color:'#b9874a',rough:.3}]);H.g2=g(16,'grIdler',['steel',{color:'#7fa3b5',rough:.3}]);H.g3=g(40,'grDriven',['steel',{color:'#aeb7bb',rough:.3}]);
   const arrow=(name,cw)=>{const q=A.part(name);keep(q);q.print(print(420,220,(g,w,h)=>{g.strokeStyle=g.fillStyle=cw?'#c2410c':'#1d4ed8';g.lineWidth=26;g.lineCap='round';g.beginPath();g.arc(w/2,h+50,190,cw?-PI*.82:-PI*.18,cw?-PI*.24:-PI*.76,!cw);g.stroke();const a=cw?-PI*.2:-PI*.8,x=w/2+Math.cos(a)*190,y=h+50+Math.sin(a)*190,t=a+(cw?PI/2:-PI/2);g.beginPath();g.moveTo(x+Math.cos(t)*44,y+Math.sin(t)*44);g.lineTo(x+Math.cos(t+2.3)*44,y+Math.sin(t+2.3)*44);g.lineTo(x+Math.cos(t-2.3)*44,y+Math.sin(t-2.3)*44);g.fill()}),1.1,.576,0,0,0);q.group.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=false});return q.group};H.aw=[arrow('grTurn1',true),arrow('grTurn2',false),arrow('grTurn3',true),arrow('grTurn4',false)]}

  /* ================= grooves cut open ================= */
  { const A=st('grooveSet'),b=A.part('gvStand');b.box(frame,7,.16,1.7,.9,.08,0,{r:.03});const mk=(name,x,worn,sink,lab)=>{const q=A.part(name,x,.16,0),ha=.55,d=1.15,tt=.344,w=worn;const side=s=>{const o=[];for(let i=0;i<=8;i++){const t=i/8,y=2-d*t,h=ha-d*t*tt+(w?Math.sin(Math.min(1,t*1.12)*PI)*.1+.035:0);o.push([s*h,y])}return o};
    q.plate(iron,[[-1.12,0,.04],[1.12,0,.04],[1.12,2,.03],...side(1),...side(-1).reverse(),[-1.12,2,.03]],1.1,0,0,0,{bevel:.012});for(const s of [-1,1])for(let i=0;i<2;i++)q.box(['castIron',{color:'#414b51'}],.5,.012,1.09,s*.85,2.0,0,{r:.003});
    if(w)for(const s of [-1,1])q.box(['chrome',{color:'#f2f5f6',rough:.08}],.012,.62,1.08,s*.46,1.52,.012,{r:.003,rot:[0,0,-s*.3]});
    const bl=q.at(0,2-sink,0);keep(bl);bl.plate(rub,[[-.53,.02,.03],[.53,.02,.03],[.53,-.07,.02],[.262,-.8,.05],[-.262,-.8,.05],[-.53,-.07,.02]],1.5,0,0,.1,{bevel:.01});for(let i=0;i<9;i++)bl.cyl(['cloth',{color:'#e8dcc0'}],.036,.012,-.4+i*.1,-.13,.86,{axis:'z',seg:12});bl.box(['cloth',{color:'#59626a'}],.96,.02,.01,0,-.04,.856,{r:.003});
    tag(q,lab,0,.35,.562,.6,'#fff',undefined,120);return bl.group};
   H.bA=mk('gvA',-1.35,false,0,'A');H.bB=mk('gvB',1,true,.36,'B');H.bC=mk('gvC',3.35,false,.05,'C');
   const ga=A.part('gvGauge',1,2.16,.66);H.gauge=keep(ga);ga.plate(['plastic',{color:'#2f7fd0'}],[[-.55,0],[-.55,.5,.1],[.55,.5,.1],[.55,0],[.17,-1.1,.02],[-.17,-1.1,.02]],.05,0,0,0,{bevel:.008});tag(ga,'GROOVE GAUGE',0,.28,.028,.95,'#fff')}

  /* ================= chain wear ================= */
  { const A=st('wearSet'),U=.42,X0=-2,B=A.part('wrBoard');B.box(['wood',{}],6.6,3.5,.12,.9,2,-.12,{r:.03});for(const x of [-1.6,3.4])B.box(frame,.24,.3,1.3,x,.15,-.1,{r:.04});tag(B,'24 PITCHES OF 1/2 INCH CHAIN. NEW: 12.00 IN',.9,3.52,-.055,3.6,'#2a1d10',undefined,24);tag(B,'Designed by J. A. Orcutt',.9,.42,-.055,1.6,'#2a1d10',undefined,46);
   const ra=Rig.print(2184,130,(g,w,h)=>{g.fillStyle='#e9ecec';g.fillRect(0,0,w,h);for(let i=0;i<=104;i++){const x=i/8*160+52;g.fillStyle='#1b2126';g.fillRect(x-(i%8?1.5:2.5),0,i%8?3:5,i%8?i%4?26:42:62);if(!(i%8))text(g,String(i/8),x+(i<96?0:0),98,54,'#1b2126',{a:'center',w:800})}});
   const row=(name,y,len,lab)=>{const q=A.part(name,0,y,0),p=len/24*U,pts=Array.from({length:25},(_,i)=>i*p);q.box(steel,2184/160*U,.34,.03,X0+(2184/2-52)/160*U,-.34,-.02,{r:.006});q.print(ra,2184/160*U,.34,X0+(2184/2-52)/160*U,-.34,-.003);
     const r=form.cyl(.064,.12,{seg:16}).clone();r.rotateX(PI/2);const n=form.cyl(.03,.27,{seg:12}).clone();n.rotateX(PI/2);q.many(steel,r,pts.map(x=>[X0+x,.0,.12]));q.many(dull,n,pts.slice(1,-1).map(x=>[X0+x,0,.12]));const a=[],c=[];for(let i=0;i<24;i++)for(const s of [-1,1])(i%2?c:a).push([X0+(i+.5)*p,0,.12+s*(i%2?.105:.078)]);q.many(chainM,form.plate(linkLine(p,.2),.022,{bevel:.005}),a);q.many(['steel',{color:'#6f797f',rough:.34}],form.plate(linkLine(p,.19),.022,{bevel:.005}),c);
     for(const x of [0,24*p])q.cyl(yel,.042,.3,X0+x,0,.13,{axis:'z',seg:18});q.box(red,.012,.32,.006,X0+24*p,-.24,.012,{r:.002});q.box(red,.012,.32,.006,X0,-.24,.012,{r:.002});tag(q,lab,X0+5.82,-.16,-.05,.5,'#2a1d10',undefined,130)};
   row('wrA',3,12.03,'A');row('wrB',2.1,12.17,'B');row('wrC',1.2,12.44,'C')}

  /* ================= bearing press ================= */
  { const A=st('pressSet'),F=A.part('prFrame'),X=.3;F.box(iron,2.6,.4,2.6,X,.2,-.3,{r:.08});F.box(iron,.95,4.7,.7,X,2.5,-1.5,{r:.12});F.box(iron,.95,.85,1.9,X,4.45,-.75,{r:.14});F.cyl(iron,.42,1.05,X,4.4,-.35,{axis:'x',seg:36});F.cyl(steel,.1,.5,X+.7,4.4,-.35,{axis:'x',seg:20});
   const lv=F.at(X+.95,4.4,-.35);H.lever=keep(lv);lv.cyl(dull,.17,.16,0,0,0,{axis:'x',seg:24});lv.cyl(steel,.055,1.9,0,.2,.8,{rot:[1.33,0,0],seg:16});lv.ball(['plastic',{color:'#15191b'}],.12,0,.43,1.72);
   const rm=A.part('prRam',X,4.3,0);H.ram=keep(rm);rm.box(steel,.42,2,.42,0,.25,0,{r:.03});for(let i=0;i<14;i++)rm.box(dull,.3,.05,.05,0,-.5+i*.12,-.215,{r:.01});rm.cyl(steel,.75,.12,0,-.8,0,{seg:40});
   const sh=A.part('prShaft',X,.4,0);sh.cyl(steel,.62,.75,0,.375,0,{seg:44,bevel:.03});sh.cyl(steel,.45,1.75,0,1.55,0,{seg:44,bevel:.05});
   const br=A.part('prBearing',X,2.12,0);H.brg=keep(br);const ii=A.part('prInner');ii.group.userData.keep=true;H.inn=ii.group;ii.sleeve(['chrome',{color:'#dfe5e8',rough:.16}],.63,.46,.17,0,0,0,{seg:56});br.sleeve(['chrome',{color:'#cfd6da',rough:.18}],1.14,.46,.18,0,0,0,{seg:56});br.ring(['brass',{}],.8,.05,0,.06,0,{axis:'y',seg:48});for(let i=0;i<11;i++)br.ball(['chrome',{color:'#f3f6f7',rough:.06}],.155,Math.cos(i/11*2*PI)*.795,0,Math.sin(i/11*2*PI)*.795);
   const sl=(n,x,r,w,h)=>{const q=A.part(n,x,h/2,1.95);q.sleeve(steel,r,h,w,0,0,0,{seg:48});tag(q,n.slice(-1),0,0,r+.004,.4,'#16212b',undefined,130);return keep(q)};H.sl={prS1:sl('prS1',-1.6,.63,.15,.95),prS2:sl('prS2',.35,.9,.16,.95),prS3:sl('prS3',2.6,1.13,.16,.95)};H.slHome=Object.fromEntries(Object.entries(H.sl).map(([n,g])=>[n,g.position.clone()]));
   // a housing, cut open, with the right amount of grease
   const h=A.part('prHousing',4.4,1.55,-.7);h.sleeve(blue,1.35,.7,.17,0,0,0,{axis:'z',seg:56});h.box(blue,3.1,.24,.9,0,-1.42,0,{r:.05});h.box(blue,1.7,.5,.66,0,-1.2,0,{r:.06});for(const s of [-1,1])h.cyl(nick,.13,.1,s*1.25,-1.25,0,{seg:6});h.cyl(['brass',{}],.05,.22,0,1.42,0,{seg:12});h.cyl(steel,.42,1.3,0,0,.1,{axis:'z',seg:36});h.sleeve(['chrome',{color:'#dfe5e8',rough:.16}],.56,.42,.13,0,0,0,{axis:'z',seg:44});h.sleeve(['chrome',{color:'#cfd6da',rough:.18}],.96,.42,.13,0,0,0,{axis:'z',seg:44});for(let i=0;i<10;i++)h.ball(['chrome',{color:'#f3f6f7',rough:.06}],.12,Math.cos(i*PI/5)*.695,Math.sin(i*PI/5)*.695,0);
   const ar=[];for(let i=0;i<=24;i++){const a=-PI/2-1.25+2.5*i/24;ar.push([Math.cos(a)*1.17,Math.sin(a)*1.17])}for(let i=24;i>=0;i--){const a=-PI/2-1.25+2.5*i/24;ar.push([Math.cos(a)*.97,Math.sin(a)*.97])}h.plate(['paint',{color:'#c98f2b',rough:.25}],ar,.5,0,0,.08,{bevel:.03});tag(h,'GREASE: PART OF THE SPACE',0,-1.42,.456,1.6,'#fff',undefined,40)}

  /* ================= pump and motor ================= */
  { const A=st('pumpSet'),Y=1.55,B=A.part('pmBase');B.box(frame,8.2,.22,2.9,.65,.11,0,{r:.04});for(const x of [-3.2,4.5])for(const z of [-1.3,1.3])B.cyl(nick,.09,.12,x,.27,z,{seg:6});tag(B,'PUMP 1     Designed by J. A. Orcutt',.2,.11,1.455,2.6,'#fff',undefined,32);
   const p=A.part('pmPump'),pt=['paint',{color:'#6b7f3f'}];p.cyl(pt,1,.72,-2.6,Y,0,{axis:'x',seg:56,bevel:.1});p.cyl(pt,.48,.8,-3.25,Y,0,{axis:'x',seg:40});p.cyl(pt,.68,.13,-3.65,Y,0,{axis:'x',seg:44});p.cyl(pt,.36,1.1,-2.6,Y+1.15,-.5,{seg:36});p.cyl(pt,.58,.13,-2.6,Y+1.72,-.5,{seg:44});for(let i=0;i<8;i++){const a=i*PI/4+.2;p.cyl(nick,.05,.2,-3.65,Y+Math.cos(a)*.56,Math.sin(a)*.56,{axis:'x',seg:6});p.cyl(nick,.05,.2,-2.6+Math.cos(a)*.47,Y+1.72,-.5+Math.sin(a)*.47,{seg:6})}
   p.lathe(pt,[[0,.7],[.36,.7,.05],[.4,.15,.08],[.8,-.1,.06],[.95,-.2,.03],[0,-.2]],-2.05,Y,0,{rot:[0,0,-PI/2],seg:48});p.box(pt,.55,.95,1.5,-1.7,.62,0,{r:.08});p.box(pt,.9,.1,2.2,-1.7,.27,0,{r:.03});p.box(pt,.5,.5,1.2,-2.7,.45,0,{r:.06});for(const z of [-.95,.95])p.cyl(nick,.09,.1,-1.7,.36,z,{seg:6});p.cyl(['brass',{}],.05,.16,-1.65,Y+.44,0,{seg:12});p.cyl(steel,.16,.9,-1,Y,0,{axis:'x',seg:28});
   const half=(q,s)=>{q.cyl(dull,.58,.34,s*.24,0,0,{axis:'x',seg:56,bevel:.02});q.cyl(dull,.34,.3,s*.52,0,0,{axis:'x',seg:40});q.cyl(nick,.045,.05,s*.52,.33,0,{seg:6});q.box(yel,.34,.012,.06,s*.24,.58,0,{r:.003});for(let i=0;i<3;i++){const a=i*2*PI/3+(s>0?PI/3:0);q.box(dull,.12,.2,.17,s*.02,Math.cos(a)*.4,Math.sin(a)*.4,{r:.02,rot:[-a+PI/2,0,0]})}};
   const ph=A.part('pmPumpHalf',-.25,Y,0);H.ph=keep(ph);half(ph,-1);
   const mh=A.part('pmCoupling',-.25,Y,0);H.mh=keep(mh);half(mh,1);mh.cyl(steel,.16,1.45,1.25,0,0,{axis:'x',seg:28});
   mh.ring(dull,.37,.045,.62,0,0,{axis:'x',thin:8,seg:40});mh.box(dull,.16,.22,.2,.62,.46,0,{r:.03});mh.cyl(steel,.04,.95,.62,.95,0,{seg:14});mh.box(nick,.14,.14,.14,.62,1.3,0,{r:.02});mh.cyl(steel,.035,.95,.2,1.3,0,{axis:'x',seg:14});
   const dl=mh.at(-.26,1.16,0,[0,.7,0]);dl.cyl(nick,.3,.12,0,.02,0,{axis:'z',seg:48});dl.cyl(['paint',{color:'#f7f7f2'}],.265,.01,0,.02,.06,{axis:'z',seg:48});dl.print(print(400,400,(g)=>{for(let i=0;i<40;i++){const a=i/40*2*PI;g.strokeStyle='#16212b';g.lineWidth=i%4?4:9;g.beginPath();g.moveTo(200+Math.cos(a)*180,200+Math.sin(a)*180);g.lineTo(200+Math.cos(a)*(i%4?160:140),200+Math.sin(a)*(i%4?160:140));g.stroke()}}),.5,.5,0,.02,.067);const nd=dl.at(0,.02,.075);H.needle=keep(nd);nd.box(red,.02,.22,.008,0,.09,0,{r:.002});dl.cyl(dull,.04,.2,0,-.36,0,{seg:12});
   const pl=mh.at(-.26,.58,0);H.plunge=keep(pl);pl.cyl(nick,.022,.4,0,.24,0,{seg:10});pl.ball(['chrome',{color:'#fff'}],.035,0,.035,0);
   // the motor, its feet, shims and jacking bolts
   const M=A.part('pmMotor',2.75,Y,0);H.pmot=keep(M);const mb=M.at(-1.05,0,0,[0,-PI/2,0]);motor(mb,1,.82,2.1);for(const x of [-.62,.75])M.box(blue,.34,.86,1.15,x,-.7,0,{r:.05});
   H.feet={};for(const [n,x,z] of [['pmFootA',-.62,1],['pmFootB',.75,1],['pmFootC',.75,-1],['pmFootD',-.62,-1]]){const f=M.part(n,x,-1.02,z);H.feet[n]=f.group;f.box(blue,.5,.12,.72,0,0,-.12,{r:.03});f.cyl(nick,.13,.03,0,.075,.02,{seg:24});f.cyl(nick,.095,.12,0,.14,.02,{seg:6});tag(f,n.slice(-1),0,.0,.243,.32,'#fff',undefined,130);if(z<0)tag(f,n.slice(-1),.0,.065,.13,.3,'#fff',[-PI/2,0,0],130)}
   H.pads=[];H.packs=[];for(const [x,z,s] of [[-.62,1],[.75,1,1],[.75,-1],[-.62,-1]]){const y=s?.05:0,q=A.part('pmPad'+H.pads.length,2.75+x,.22,z);keep(q);H.pads.push(q.group);q.box(dull,.62,.2,.8,0,.1,-.12,{r:.015});for(let i=0;i<2;i++)q.box(['stainless',{}],.56,.012,.76,0,.208+i*.014,-.12,{r:.003});const g=A.part('pmPack'+H.packs.length,2.75+x,.45,z);keep(g);H.packs.push(g.group);g.box(['brass',{}],.56,1,.76,0,.5,-.12,{r:.003})}
   const shim=(q,l)=>{q.plate(['brass',{color:'#e6bf5a'}],[[-.34,-.4],[-.09,-.4],[-.09,.08,.05],[.09,.08,.05],[.09,-.4],[.34,-.4],[.34,.42,.04],[-.34,.42,.04]],.03,0,0,0,{bevel:.004,rot:[-PI/2,0,0]});tag(q,l,0,.018,-.24,.5,'#2a1d10',[-PI/2,0,0],110)};const ts=A.part('pmShim',.6,.3,2.2);H.shim=keep(ts);shim(ts,'.004');
   const sk=A.part('pmStack',.6,.05,2.3);H.stack=keep(sk);H.leaf=[];for(let i=0;i<20;i++){const q=sk.at((i%3-1)*.02,i*.028,(i%2)*.02);keep(q);q.box(['brass',{color:i%2?'#e6bf5a':'#d6a944'}],.7,.022,.78,0,0,0,{r:.004});H.leaf.push(q.group)}H.sl2=live(520,150,(g,w,h,q)=>{g.fillStyle='#22303a';g.fillRect(0,0,w,h);text(g,'SHIMS '+(q.t??0).toFixed(3)+' in',w/2,h/2+3,64,'#f2f5f3',{a:'center',w:800})});sk.box(dull,1.35,.4,.05,1.2,.2,.1,{r:.02});sk.print(H.sl2.m,1.25,.36,1.2,.2,.127);
   for(const [n,x] of [['pmJack',-.62],['pmJack2',.75]]){const q=A.part(n,2.75+x,.53,1.52);keep(q);q.cyl(steel,.055,.6,0,0,-.1,{axis:'z',seg:14});q.cyl(nick,.13,.14,0,0,.2,{axis:'z',seg:6});q.box(yel,.04,.1,.012,0,.06,.275,{r:.003});const b=A.part('pmLug',0,0,0);b.box(frame,.36,.42,.14,2.75+x,.4,1.38,{r:.03});if(n==='pmJack2')H.j2=q.group;else H.j1=q.group}
   // the board: the dial, seen straight on
   const bd=A.part('pmBoard',.9,4.25,-1.7);bd.box(['aluminum',{color:'#aeb6bb'}],4.5,2.2,.08,0,0,-.05,{r:.03});for(const s of [-1,1])bd.box(['aluminum',{color:'#8d979d'}],.1,4.6,.1,s*1.7,-1.9,-.14,{r:.02});H.bd=live(1760,840,(g,w,h,q)=>face(g,w,h,q),{glow:.15});bd.print(H.bd.m,4.4,2.1,0,0,.001)}
 },{scale:1});

 /* ---------- the board ---------- */
 function face(g,w,h,q){
  g.fillStyle='#f7f8f4';g.fillRect(0,0,w,h);g.fillStyle='#22303a';g.fillRect(0,0,w,92);text(g,q.feet?'SOFT FOOT CHECK':'DIAL INDICATOR',32,48,48,'#f2f5f3',{w:800});text(g,'Designed by J. A. Orcutt',w-28,50,32,'#c6d2d8',{a:'right'});
  if(q.feet){text(g,'Foot',90,170,50,'#4a565d',{w:800});text(g,'It rises when its bolt is loose',330,170,50,'#4a565d',{w:800});q.feet.forEach(([n,v],i)=>{const y=270+i*138;g.fillStyle=i%2?'#e9ecea':'#f1f3f0';g.fillRect(40,y-60,w-80,124);text(g,n,130,y,92,'#16212b',{a:'center',w:900});text(g,v.toFixed(3)+' in',330,y,92,'#16212b',{w:800});g.fillStyle='#c98a1b';g.fillRect(840,y-24,v*1e5,48)});return}
  const cx=440,cy=466,R=338,v=q.v||0;g.beginPath();g.arc(cx,cy,R+18,0,7);g.fillStyle='#8f989e';g.fill();g.beginPath();g.arc(cx,cy,R,0,7);g.fillStyle='#fff';g.fill();
  for(let i=0;i<100;i++){const a=i/100*2*PI-PI/2,l=i%10?i%5?18:28:42;g.strokeStyle='#16212b';g.lineWidth=i%10?3:7;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-8),cy+Math.sin(a)*(R-8));g.lineTo(cx+Math.cos(a)*(R-8-l),cy+Math.sin(a)*(R-8-l));g.stroke();if(!(i%10))text(g,String(Math.min(i,100-i)),cx+Math.cos(a)*(R-88),cy+Math.sin(a)*(R-88)+3,54,'#16212b',{a:'center',w:800})}
  text(g,'\u2212',cx-120,cy-120,80,'#1d4ed8',{a:'center',w:900});text(g,'+',cx+120,cy-120,80,'#c2410c',{a:'center',w:900});text(g,'.001 in',cx,cy+140,44,'#4a565d',{a:'center'});
  const a=v*10*2*PI-PI/2;g.strokeStyle='#c8161d';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*50,cy-Math.sin(a)*50);g.lineTo(cx+Math.cos(a)*(R-40),cy+Math.sin(a)*(R-40));g.stroke();g.beginPath();g.arc(cx,cy,22,0,7);g.fillStyle='#16212b';g.fill();
  // where the indicator is, seen from the motor
  const x=1330,y=330,r=130,f=q.f||0;g.lineWidth=12;g.strokeStyle='#8f989e';g.beginPath();g.arc(x,y,r,0,7);g.stroke();for(const [t,X,Y] of [['TOP',x,y-r-42],['BOTTOM',x,y+r+44],['FAR',x+r+75,y],['NEAR',x-r-85,y]])text(g,t,X,Y,42,'#4a565d',{a:'center',w:800});g.fillStyle='#c8161d';g.beginPath();g.arc(x-Math.sin(f)*r,y-Math.cos(f)*r,26,0,7);g.fill();
  const s=Math.abs(v)<.00005?'0.000':(v<0?'\u2212':'+')+Math.abs(v).toFixed(3);text(g,s+' in',x,630,130,'#16212b',{a:'center',w:900});text(g,q.note||'Zero was set at the top',x,752,46,'#4a565d',{a:'center',w:700})}

 /* ---------- alignment ---------- */
 let rig=null;const r3=v=>Math.round(v*1e4)/1e4;H.dy=0;H.dz=0;H.phi=0;H.zero=0;
 /** The dial rides on the motor's half and touches the pump's rim. dy and dz say how far the motor sits too high or too near, in inches. */
 const reach=f=>-(H.dy*Math.cos(f)+H.dz*Math.sin(f));
 H.read=()=>r3(reach(H.phi)-H.zero);
 H.dial=(note)=>{if(note)H.note=note;const v=H.reading=H.read();H.tenths=Math.round(v*1000*10)/10;H.needle.rotation.z=-v*10*2*PI;H.plunge.position.y=.58+reach(H.phi)*EX;H.bd.set({v,f:H.phi,note:H.note});Rig.current?.rig.wake(300)};
 H.place=()=>{const y=1.55+H.dy*EX,z=H.dz*EX;H.pmot.position.set(2.75,y,z);H.mh.position.set(-.25,y,z);rig?.shade()};
 H.turnTo=f=>{H.phi=f;H.mh.rotation.x=f;H.ph.rotation.x=f;H.dial()};
 H.zeroAt=f=>{H.zero=reach(f)};
 H.stackOf=v=>{H.sh=v;const n=Math.round(v*1000);H.leaf.forEach((g,i)=>g.visible=i<n);H.sl2.set({t:v});rig?.shade()};
 /** Side to side: the jacking bolt pushes the motor away from us. d is what the dial shows now, in thousandths. */
 H.push=d=>{H.dz=r3(-d/1000-FACTS.side);H.place();for(const j of [H.j1,H.j2])j.position.z=1.52+(H.dz-FACTS.side)*EX;H.dial()};

 /* ---------- the drive train at work ---------- */
 let ang=0,speed=0,ticking=false;H.run=false;H.slip=0;H.bigD=10;H.force=5;H.mz=0;H.pressed=0;H.loose=0;
 const way=()=>{const s=H.loose,p=H.pressed;return loop(MX+H.mx,SY,FACTS.small*IN,BX,SY,H.bigD*IN,u=>-s*4*u*(1-u)-p*(1-Math.abs(2*u-1)),u=>s*2.4*u*(1-u))};
 H.rebelt=()=>{H.bw=way();H.belt.forEach((m,i)=>{const s=i?1:-1,old=m.geometry;m.geometry=band(H.bw,VEE.map(([o,z])=>[o,z+BZ+s*.105]),150,f=>H.mz*(1-f));old.dispose()});posed();
  // Where they are now, for the finger that points at them.
  for(const m of [...H.belt,H.marks,H.rol,H.pin,H.lin,H.lout,H.cleats])m.boundingSphere=m.boundingBox=null;rig?.shade()};
 H.spin=0;
 function posed(){if(!H.bw)return;const r=FACTS.small*IN,s=ang*r,inp=ang*FACTS.small/H.bigD*(1-H.slip),out=inp/FACTS.gear;
  H.small.rotation.z=-ang;for(const d in H.bigs)H.bigs[d].rotation.z=-inp;
  for(let i=0;i<20;i++){const p=H.bw.at(s*(1-H.slip*.5)+Math.floor(i/2)/10*H.bw.L);seat(H.marks,i,p,.038,BZ+(i%2?.105:-.105)+H.mz*(1-p.f))}H.marks.instanceMatrix.needsUpdate=true;
  const [r1,r2]=H.chr,w=H.ch,t=-out*r1,N=H.nch,pp=w.L/N;
  // A roller at way s sits at the angle b+a-(s-S)/r on wheel 2. The gap of the sprocket stands there.
  const o=((t%(2*pp))+2*pp)%(2*pp);H.cog2.rotation.z=w.b+w.a-(o-w.S)/r2;const s1=2*w.S+w.A2;H.cog1.rotation.z=w.b-w.a-(o-s1)/r1;
  for(let i=0;i<N;i++){const p=w.at(o+i*pp),q=w.at(o+(i+1)*pp);seat(H.rol,i,p,0,CZ);seat(H.pin,i,p,0,CZ);const m={x:(p.x+q.x)/2,y:(p.y+q.y)/2,nx:-(q.y-p.y),ny:q.x-p.x};const k=i%2?H.lout:H.lin,z=i%2?.078:.058,j=i-i%2;seat(k,j,m,0,CZ-z);seat(k,j+1,m,0,CZ+z)}
  for(const m of [H.rol,H.pin,H.lin,H.lout])m.instanceMatrix.needsUpdate=true;
  const hs=-out*r1/r2*.41;for(let i=0;i<12;i++)seat(H.cleats,i,H.cw.at(hs+i/12*H.cw.L),.05,-1);H.cleats.instanceMatrix.needsUpdate=true}
 function nums(){const v=Math.abs(speed);H.rpm=Math.round(FACTS.rpm*v);H.inp=Math.round(FACTS.rpm*FACTS.small/H.bigD*(1-H.slip)*v);H.head=Math.round(FACTS.rpm*FACTS.small/H.bigD*(1-H.slip)/FACTS.gear*FACTS.cog1/FACTS.cog2*v);H.tq=H.bigD/FACTS.small}
 function tick(dt){dt=Math.min(dt,.05);speed+=clamp((H.run?1:0)-speed,-dt*.9,dt*1.2);ang+=speed*dt*9;H.spin+=H.gearRun?dt*1.1:0;nums();if(S.trainSet.visible)posed();if(S.gearsSet.visible)mesh();if(!H.run&&!H.gearRun&&Math.abs(speed)<.003){speed=0;nums();ticking=false;return false}}
 const wakeUp=()=>{const r=rig||Rig.current?.rig;if(r&&!ticking){ticking=true;r.tick(tick)}};
 H.go=on=>{H.run=on;wakeUp()};
 H.big=d=>{H.bigD=d;for(const n in H.bigs)H.bigs[n].visible=+n===d;nums();H.rebelt()};
 /** Pull of the belt, as the force it takes to press it 3/8 inch. */
 H.tension=f=>{H.force=f;H.mx=(5-f)*.014;H.mot.position.x=MX+H.mx;H.small.position.x=MX+H.mx;H.jack.position.x=MX+1.32+H.mx*.0;H.loose=clamp((5-f)*.028,0,.12);H.tl.set({f});H.rebelt();tester()};
 const tester=()=>{if(!H.tester.visible)return;const p=H.bw.at(H.bw.S/2);H.tester.position.set(p.x,p.y+.03,BZ);H.scale.position.set(p.x,p.y+.03+H.pressed,BZ+.17)};
 /** Slide the motor's sheave in or out on its shaft, in inches. The straightedge lies against what stands out most. */
 H.slideTo=v=>{H.off=v;H.mz=v*.4;H.small.position.z=BZ+H.mz;H.rebelt();const f=BZ+.25,a=f+H.mz,R=FACTS.small*IN,B=H.bigD*IN,p=[MX-R,MX+R,BX-B,BX+B],z=[a,a,f,f];let l=v>0?[1,3]:[2,3];const k=(z[l[1]]-z[l[0]])/(p[l[1]]-p[l[0]]),at=x=>z[l[0]]+k*(x-p[l[0]]),mid=-2;H.edge.position.set(mid,SY,at(mid)+.002);H.edge.rotation.y=-Math.atan(k);H.touch=0;H.dots.forEach((d,i)=>{const ok=Math.abs(at(p[i])-z[i])<.004;H.touch+=ok;d.g.position.set(p[i]+[.06,-.06,.06,-.06][i],SY+.2,at(p[i])+.05);d.m.color.set(ok?'#2fae5b':'#d3341f');d.m.emissive.set(ok?'#2fae5b':'#d3341f')});rig?.shade()};
 H.guard=on=>{const g=H.gBelt;if(on){g.position.set(H.gHome[0],H.gHome[1],.22);g.rotation.x=0}else{g.position.set(-1.7,.05,2.05);g.rotation.x=-PI/2}rig?.shade()};
 H.guardTo=(c,on)=>{const g=H.gBelt,a=g.position.clone(),r=g.rotation.x,b=on?V(H.gHome[0],H.gHome[1],.22):V(-1.7,.05,2.05),e=on?0:-PI/2;return c.go(1100,t=>{g.position.lerpVectors(a,b,t);g.position.z+=Math.sin(t*PI)*.7;g.position.y+=Math.sin(t*PI)*.5;g.rotation.x=mix(r,e,t)})};
 H.power=on=>{H.sw.rotation.z=on?0:PI;rig?.shade()};H.poke=n=>{const b=n==='stop'?H.bStop:H.bStart;b.position.z=1.75+.18;setTimeout(()=>{b.position.z=1.75+.21;rig?.shade()},350);rig?.shade()};
 H.drop=on=>{H.drip.visible=on;if(on){const w=H.ch;for(let i=0;i<5;i++){const p=w.at(w.S+w.A2+w.S*.5);mat.makeTranslation(p.x,p.y+.1+i*.13,CZ+(i%2?.06:-.06));H.drops.setMatrixAt(i,mat)}H.drops.instanceMatrix.needsUpdate=true;const p=w.at(w.S+w.A2+w.S*.5);H.oil.rotation.z=.5;H.oil.position.set(p.x+.807,p.y+.55,CZ)}H.oil.visible=on;rig?.shade()};

 /* ---------- gears ---------- */
 H.idle=1;function mesh(){const m=H.gm,r1=10*m,r2=8*m,r3=20*m,x1=-1.75,i=H.idle,a=-H.spin,nxt=(f,na,nb)=>PI-PI/nb-f*na/nb;H.g1.position.x=x1;H.g1.rotation.z=a;const b=nxt(a,20,16);H.g2.position.x=x1+r1+r2;H.g2.position.y=1.95+(1-i)*-1.6;H.g2.position.z=(1-i)*1.6;H.g2.rotation.z=b;
  const x3=x1+r1+r3+i*2*r2;H.g3.position.x=x3;H.g3.rotation.z=i>.5?nxt(b,16,40):nxt(a,20,40);H.aw[0].position.set(x1,1.95+r1+.36,-.49);H.aw[1].position.set(x1+r1+r2,1.95+r2+.36,-.49);H.aw[2].position.set(x3,1.95+.62,.157);H.aw[3].position.set(x3,1.95+.62,.157);H.aw[1].visible=i===1;H.aw[2].visible=i===1&&H.gearRun;H.aw[3].visible=i===0&&H.gearRun;H.aw[0].visible=!!H.gearRun;H.g2.visible=i>0}
 H.gears=(i,run)=>{H.idle=i;H.gearRun=run;mesh();if(run)wakeUp();rig?.shade()};

 /* ---------- bearing ---------- */
 H.press=t=>{const y=mix(2.12,1.41,t);H.brg.position.y=y;H.inn.position.set(.3,y,0);H.ram.position.y=mix(4.3,y+.23+.95+.86,H.sleeveOn?1:0);H.lever.rotation.x=(H.sleeveOn?.5:0)+t*.9;if(H.sleeveOn)H.sl[H.sleeveOn].position.set(.3,y+.23+.475,0);rig?.shade()};
 H.attach=r=>{rig=r;r.world.attach(H.shim);H.shimHome=H.shim.position.clone()};
 H.footSpots=()=>{const o={};for(const n in H.feet){const p=H.feet[n].getWorldPosition(V());o[n]=V(p.x,p.y-.06,p.z+.12)}return o};

 /** One known state. how: big, run, guard, chainGuard, off (disconnect), lock, lockKit, wrench, tester, force, edge, oil, idler, worn, dy, dz, phi, zero, note, stack, soft. */
 H.scene=(name,o={})=>{S.only(name);H.at=name;H.gearRun=false;
  H.slip=0;H.pressed=0;H.loose=0;H.mz=0;H.mx=0;H.small.position.set(MX,SY,BZ);H.mot.position.x=MX;H.jack.rotation.x=0;H.run=!!o.run;speed=o.run?1:0;H.bigD=o.big||10;for(const n in H.bigs)H.bigs[n].visible=+n===H.bigD;
  H.gBelt.visible=!!o.guard;H.guard(o.guard!=='off');H.gChain.visible=!!o.chainGuard;H.gChain.position.set(H.cHome[0],H.cHome[1],.12);H.power(!o.off);H.lo.visible=!!o.lock;H.lk.visible=!!o.lockKit;H.wr.visible=!!o.wrench;H.tester.visible=H.scale.visible=!!o.tester;H.edge.visible=H.lights.visible=o.edge!==undefined;H.drop(!!o.oil);
  if(o.tester)H.pressed=FACTS.press*2*IN;H.tension(o.force??5);if(o.edge!==undefined)H.slideTo(o.edge);
  if(name==='gears'){H.spin=0;H.gears(o.idler??1,!!o.run)}
  H.bB.position.y=2-.36;H.gauge.visible=!!o.gauge;H.bB.visible=true;
  H.sleeveOn=null;for(const n in H.sl)H.sl[n].position.copy(H.slHome[n]);H.press(0);
  H.dy=o.dy||0;H.dz=o.dz||0;H.place();H.note=o.note||'Zero was set at the top';H.zeroAt(o.zero||0);H.turnTo(o.phi||0);H.packs.forEach(g=>{g.visible=false;g.scale.y=.01});H.stack.visible=o.stack!==undefined;if(o.stack!==undefined)H.stackOf(o.stack);
  H.pads.forEach((g,i)=>g.position.y=.22+(o.soft&&i===1?-.07:0)+(o.dy||0)*EX);for(const [j,n] of [[H.j1],[H.j2]]){j.position.z=1.52;j.rotation.z=0}
  H.shim.visible=!!o.shim;if(H.shimHome){H.shim.position.copy(H.shimHome);H.shim.rotation.set(0,0,0)}if(o.soft)H.bd.set({feet:[['A',.002],['B',.006],['C',.002],['D',.002]]});
  nums();if(o.run)wakeUp();rig?.shade();return H};
 return H};

const N={dvBase:['Slotted base','The motor can slide on it to pull the belts tight.'],dvMotor:['Motor','It turns at 1750 rpm.'],dvSmall:['Small sheave','The driver, on the motor shaft. 4 inches.'],dvBox:['Gear reducer','Gears in oil. The output turns 5 times slower than the input.'],dvOut:['Small sprocket','15 teeth, on the output shaft of the reducer.'],dvChain:['Roller chain','It pulls the conveyor. It cannot slip.'],dvHead:['Head shaft','It carries the big sprocket, 30 teeth, and pulls the conveyor belt.'],dvConveyor:['Conveyor','The machine that all this turns.'],dvBelt:['V-belts','A matched pair. They wedge into the grooves.'],dvGuard:['Belt guard','It keeps hands, hair and sleeves out of the belts.'],dvGuardC:['Chain guard','It keeps hands and sleeves out of the chain.'],dvJack:['Jacking screw','It pushes the motor away and pulls the belts tight.'],dvEdge:['Straightedge','A straight steel bar.'],dvTouch:['Contact points','Green: the bar touches. Red: there is a gap.'],dvTester:['Tension tester','It presses the belt and shows the force.'],dvScale:['Scale','It shows how far the belt is pressed.'],dvPanel:['Control station','Disconnect, start and stop.'],dvSwitch:['Disconnect','It cuts the power, and it takes a lock.'],dvStart:['Start button','It starts the motor.'],dvStop:['Stop button','It stops the motor.'],dvLock:['Lock and tag','Your own lock, with your name on the tag.'],dvLockOn:['Your lock','Only you take it off.'],dvWrench:['Wrench','Somebody left it on the reducer.'],dvOil:['Oil can','Clean oil for the chain.'],dvDrip:['Oil','Drops on the link plates.'],
 grBoard:['Gear board','It holds the shafts.'],grDriver:['Driver gear','20 teeth. The motor turns it.'],grIdler:['Idler gear','16 teeth. It sits between the other two.'],grDriven:['Driven gear','40 teeth. It turns the machine.'],grTurn1:['Direction','This way.'],grTurn2:['Direction','This way.'],grTurn3:['Direction','This way.'],grTurn4:['Direction','This way.'],
 gvStand:['Stand','Three sheaves, cut through the groove.'],gvA:['Groove A','The belt stands level with the rim. There is air below it.'],gvB:['Groove B','Look where the belt sits, and at the walls.'],gvC:['Groove C','The belt sits a hair below the rim. There is air below it.'],gvGauge:['Groove gauge','Made to the shape of a new groove.'],
 wrBoard:['Board','Three chains, pulled straight.'],wrA:['Chain A','Read the rule at its last yellow pin.'],wrB:['Chain B','Read the rule at its last yellow pin.'],wrC:['Chain C','Read the rule at its last yellow pin.'],
 prFrame:['Arbor press','A hand press.'],prRam:['Ram','It comes down when you pull the lever.'],prShaft:['Shaft','It is a hair larger than the hole in the bearing.'],prBearing:['Outer ring, cage and balls','They must not carry the pressing force.'],prInner:['Inner ring','It grips the shaft.'],prS1:['Sleeve 1','A small steel pipe.'],prS2:['Sleeve 2','A middle-size steel pipe.'],prS3:['Sleeve 3','A large steel pipe.'],prHousing:['Bearing housing, cut open','The grease fills only a part of the space.'],
 pmBase:['Base plate','Pump and motor stand on it.'],pmPump:['Pump','Its pipes hold it in place.'],pmPumpHalf:['Pump coupling half','The dial touches its rim.'],pmCoupling:['Motor coupling half','It carries the dial indicator.'],pmMotor:['Motor','It can be raised and moved.'],pmFootA:['Foot A','Near side, coupling end.'],pmFootB:['Foot B','Near side, fan end.'],pmFootC:['Foot C','Far side, fan end.'],pmFootD:['Foot D','Far side, coupling end.'],pmShim:['Shim, .004 inch','Thin metal with a slot for the bolt.'],pmStack:['Shims','Thin metal sheets of known thickness.'],pmJack:['Jacking bolt','It pushes the motor away from you.'],pmJack2:['Second jacking bolt','It pushes the other end of the motor.'],pmLug:['Lug','It holds the jacking bolt.'],pmBoard:['Board','The dial, seen straight on.']};
for(const d of [6,8,10,12,14])N['dvBig'+d]=['Big sheave','The driven sheave, on the input shaft of the reducer. '+d+' inches.'];for(let i=0;i<4;i++){N['pmPad'+i]=['Pad and shims','The foot stands on it.'];N['pmPack'+i]=['New shims','They lift the motor.']}
Object.assign(Rig.PARTS||(Rig.PARTS={}),N);
})();
