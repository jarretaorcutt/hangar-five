/* The survey table: a scale model of the job site with the drone, its camera and its flight lines over it, and the papers that belong to the job.
   Rig.Gear['survey']() gives back {group, scene(name,how)} and the moving pieces. The quadcopter and the tablet come from rig/gear/drone-build.js (Rig.Drone), so load that file first.
   The site model is built at 1 unit = 80 feet. The drone over it is drawn much larger than that, or nobody could see it.
   Stations: site, plans, layout, weather, photos, report, map, names.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,MAT,smooth,skinOf,text,live,bench,stations,titleBlock}=Rig.Kit;
const FT=1/80;
/** This training camera: one pixel is 0.0024 mm, the lens is 8.8 mm, a photo is 5472 by 3648 pixels. gsd in cm, height in feet. gust: this training drone's wind limit in mph. drain, home, keep: battery percent of this training pack. */
const FACTS={pixel:.0024,lens:8.8,wide:5472,tall:3648,gsd:1.5,lap:75,high:180,hill:90,line:14,home:5,keep:30,gust:22,cloud:600,limit:.16,errors:[.05,-.04,.35,.06],fixed:.08};
const gsdOf=ft=>FACTS.pixel/FACTS.lens*ft*30.48,deepOf=ft=>gsdOf(ft)*FACTS.tall/30.48,wideOf=ft=>gsdOf(ft)*FACTS.wide/30.48,lapOf=(gap,ft)=>Math.max(0,100*(1-gap/deepOf(ft))),rms=l=>Math.sqrt(l.reduce((a,b)=>a+b*b,0)/l.length),leftOf=n=>100-n*FACTS.line-FACTS.home;
/** The student looks south here, so the sun comes up on the left. The sun over this training site, 0 to 1 of the way from sunrise at 6 to sunset at 7, and how long a shadow is beside the thing that throws it. */
const sunOf=h=>(h-6)/13,shadowOf=h=>1/Math.tan(62*PI/180*Math.sin(PI*sunOf(h)));
Rig.Survey={FACTS,gsdOf,deepOf,wideOf,lapOf,rms,leftOf,shadowOf};
const shade=()=>Rig.current?.rig.shade(),INK='#16212b',PAPER='#f4f1e6',WHITE='#eef2f3';

/* ---------- the ground ---------- */
const HILL=[2.7,-.3,1.75,FACTS.hill*FT],PILE=[-1.3,.2],TOWER=[5.33,-2.6],HOUSE=[.1,-2.3],AREA=[-3.8,-1.5,4.4,1.9],ROAD=1.5;
const ground=(x,z)=>{const d=Math.hypot(x-HILL[0],(z-HILL[1])*1.05)/HILL[2],e=Math.hypot(x+4.6,z+.4)/1.2;return(d<1?HILL[3]*(.5+.5*Math.cos(d*PI)):0)+(e<1?.03*(1-e*e):0)};
const TREES=[[4.75,1.35,.32],[5.15,1.75,.38],[4.7,2.05,.3],[5.3,1.15,.28],[5.2,2.35,.34],[4.95,.85,.26],[-2.6,-2.1,.3],[-3.05,-2.35,.36],[-2.2,-2.45,.27],[1.55,-2.45,.3]];
/** The site from straight above. x and z go from -5.6 to 5.6 and from -2.8 to 2.8. Also the finished map. */
function above(g,W,h,o={}){
 const s=W/11.2,X=x=>(x+5.6)*s,Z=z=>(z+2.8)*s,r=(()=>{let a=7;return()=>(a=(a*16807)%2147483647)/2147483647})();
 g.fillStyle='#7f8f55';g.fillRect(0,0,W,h);for(let i=0;i<2600;i++){g.fillStyle=['rgba(96,112,60,.35)','rgba(150,150,96,.3)','rgba(172,158,108,.28)','rgba(84,104,58,.3)'][i&3];const a=r()*W,b=r()*h,q=(.02+r()*.09)*s;g.beginPath();g.ellipse(a,b,q,q*.6,r()*3,0,7);g.fill()}
 // the cleared ground of the job, the hill, the road
 g.fillStyle='#b09a70';g.beginPath();g.ellipse(X(-1.4),Z(.25),2.1*s,1*s,0,0,7);g.fill();g.fillStyle='rgba(196,172,124,.55)';for(let i=0;i<240;i++){const a=r()*6.3,q=Math.sqrt(r());g.beginPath();g.arc(X(-1.4+Math.cos(a)*2*q),Z(.25+Math.sin(a)*.95*q),.05*s,0,7);g.fill()}
 for(let i=6;i>0;i--){g.fillStyle=`rgba(${168+i*3},${152+i*2},${104},.2)`;g.beginPath();g.ellipse(X(HILL[0]),Z(HILL[1]),HILL[2]*s*i/6,HILL[2]*s*i/6.3,0,0,7);g.fill()}
 if(o.lines)for(let i=1;i<5;i++){g.strokeStyle='rgba(96,58,22,.75)';g.lineWidth=.022*s;g.beginPath();const q=Math.acos(2*i/5-1)/PI*HILL[2];g.ellipse(X(HILL[0]),Z(HILL[1]),q*s,q*s/1.05,0,0,7);g.stroke()}
 g.fillStyle='#c8b48c';g.fillRect(0,Z(ROAD-.17),W,.34*s);g.fillStyle='rgba(122,100,66,.55)';for(const q of [-.08,.08])g.fillRect(0,Z(ROAD+q)-.022*s,W,.044*s);
 g.strokeStyle='#c8b48c';g.lineWidth=.2*s;g.beginPath();g.moveTo(X(HOUSE[0]-.2),Z(-1.95));g.quadraticCurveTo(X(-.9),Z(-.9),X(-.3),Z(ROAD));g.stroke();
 // the neighbor's yard
 g.fillStyle='#5f8a45';g.fillRect(X(-.45),Z(-2.75),1.85*s,.95*s);g.strokeStyle='#e9e2cf';g.lineWidth=.03*s;g.strokeRect(X(-.45),Z(-2.75),1.85*s,.95*s);
 g.fillStyle='#d9d3c4';g.beginPath();g.roundRect(X(.66),Z(-2.56),.62*s,.52*s,.05*s);g.fill();g.fillStyle='#3fa9cf';g.beginPath();g.roundRect(X(.72),Z(-2.5),.5*s,.32*s,.1*s);g.fill();
 if(!o.flat)return;
 // what stands up on the model is painted on the map
 g.fillStyle='rgba(20,24,18,.35)';g.fillRect(X(HOUSE[0]-.28),Z(HOUSE[1]-.16),.66*s,.44*s);g.fillStyle='#8d4a37';g.fillRect(X(HOUSE[0]-.3),Z(HOUSE[1]-.2),.6*s,.2*s);g.fillStyle='#a65c46';g.fillRect(X(HOUSE[0]-.3),Z(HOUSE[1]),.6*s,.2*s);
 g.fillStyle='rgba(20,24,18,.35)';g.beginPath();g.arc(X(PILE[0]+.05),Z(PILE[1]+.05),.52*s,0,7);g.fill();for(let i=8;i>0;i--){g.fillStyle=`rgb(${190-i*9},${184-i*9},${172-i*9})`;g.beginPath();g.arc(X(PILE[0]),Z(PILE[1]),.52*s*i/8,0,7);g.fill()}
 for(const [x,z,q] of TREES){g.fillStyle='rgba(20,24,18,.35)';g.beginPath();g.arc(X(x+.05),Z(z+.05),q*.72*s,0,7);g.fill();for(let i=0;i<9;i++){const a=i*2.4,e=i?.32*q:0;g.fillStyle=i&1?'#3d6632':'#4b7a3c';g.beginPath();g.arc(X(x+Math.cos(a)*e),Z(z+Math.sin(a)*e),q*.4*s,0,7);g.fill()}}
 g.fillStyle='#e9ecee';g.fillRect(X(-3.45),Z(ROAD-.52),.5*s,.2*s);
 if(!o.blur){for(const [x,z,c] of [[.62,-2.22,'#d33a2c'],[1.34,-2.3,'#2f62b5'],[.95,-1.96,'#f0c43a']]){g.fillStyle='rgba(20,24,18,.4)';g.fillRect(X(x),Z(z),.09*s,.03*s);g.fillStyle=c;g.beginPath();g.ellipse(X(x),Z(z),.045*s,.028*s,0,0,7);g.fill();g.fillStyle='#c99a74';g.beginPath();g.arc(X(x),Z(z),.017*s,0,7);g.fill()}}
 else for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=['#8a9a6a','#93a27a','#7f9068','#9aa58a'][(i*3+j*5)%4];g.fillRect(X(-.45+i*1.85/8),Z(-2.75+j*.95/4),1.85/8*s+1,.95/4*s+1)}}
/** The black and white target that a drone photo can see. */
const target=(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.fillStyle='#111';g.fillRect(0,0,w/2,h/2);g.fillRect(w/2,h/2,w/2,h/2)};

G['survey']=()=>{
 const {model,tablet,CARBON,DARK,ALU}=Rig.Drone,S={},H={S};
 const keep=k=>{k.group.userData.keep=true;return k},page=(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h)};
 const sheet=(k,w,h,draw,x,y,z,W=800,rot)=>{const c=k.at(x,y,z,rot);c.box('paper',w,.03,h,0,0,0,{r:.01});c.print(Rig.print(W,Math.round(W*h/w),draw),w-.04,h-.04,0,.017,0,[-PI/2,0,0]);return c};
 /** A thin rod that can be laid between two points. */
 const rods=[],rod=(k,mat,r)=>{const q=keep(k.at());q.cyl(mat,r,1,0,0,0,{seg:8,bevel:0});const up=V(0,1,0),d=V();return(a,b)=>{d.subVectors(b,a);const l=d.length();q.group.visible=l>1e-4;if(l<1e-4)return;q.group.position.addVectors(a,b).multiplyScalar(.5);q.group.scale.set(1,l,1);q.group.quaternion.setFromUnitVectors(up,d.multiplyScalar(1/l))}};
 const AMBER=['plastic',{color:'#ffd35c',glow:.7}],SKY=['plastic',{color:'#5fd0ff',glow:.7}];

 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // the job site, 1 unit = 80 feet
   const s=st('siteSet',0,.2,0);s.box(['wood',{axis:'x'}],11.5,.2,5.9,0,-.13,0,{r:.04});
   const geo=skinOf(112,56,(u,v)=>{const x=mix(-5.6,5.6,u),z=mix(-2.8,2.8,v);return[x,ground(x,z),z]},null,true),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,1-uv.getY(i)/2);
   s.part('srvField').add(geo,Rig.print(1800,900,(g,w,h)=>above(g,w,h),{roughness:.95}),0,0,0);
   { // the stockpile: a cone of gravel with a rough skin
    const p=s.part('srvPile',PILE[0],0,PILE[1]);p.add(skinOf(16,48,(u,v)=>{const a=v*2*PI,q=u*.52,n=1+.05*Math.sin(a*5+u*7)+.03*Math.sin(a*11+2);return[Math.cos(a)*q*n,.27*(1-u)**.95*(1+.05*Math.sin(a*7)*u),Math.sin(a)*q*n]},null,true),['concrete',{color:'#a9a499'}])}
   { // the neighbor's house and yard
    const p=s.part('srvHouse',HOUSE[0],0,HOUSE[1]);p.box(['paint',{color:'#e6dfcf'}],.54,.16,.34,0,.08,0,{r:.008});for(const q of [-1,1])p.box(['paint',{color:'#9a523d'}],.62,.018,.25,0,.2,q*.098,{r:.004,rot:[q*.55,0,0]});for(const x of [-.16,.0,.16])p.box(['plastic',{color:'#3d4e5a',rough:.2}],.07,.06,.01,x,.09,.171,{r:.003});
    for(const [x,z,c] of [[.52,.08,'#d33a2c'],[1.24,0,'#2f62b5'],[.85,.34,'#f0c43a']]){p.cyl(['cloth',{color:c}],.02,.06,x,.035,z,{seg:12,bevel:.006});p.ball?.('plastic',.014,x,.08,z)}}
   { // the woods
    const p=s.part('srvTrees');for(const [x,z,q] of TREES){const y=ground(x,z);p.cyl(['wood',{color:'#5d4630'}],.03,q*.8,x,y+q*.4,z,{seg:8,bevel:0});for(let i=0;i<5;i++){const a=i*1.257+x*3,e=i?q*.3:0;p.add(skinOf(8,12,(u,v)=>{const f=u*PI,t=v*2*PI,R=q*(i?.36:.46)*(1+.1*Math.sin(t*4+f*5+i));return[Math.sin(f)*Math.cos(t)*R,Math.cos(f)*R,Math.sin(f)*Math.sin(t)*R]},null,true),['cloth',{color:i&1?'#3f6b34':'#4f7f3f'}],x+Math.cos(a)*e,y+q*(i?.95:1.3),z+Math.sin(a)*e)}}}
   { // the site trailer and a truck
    const p=s.part('srvTrailer',-3.2,0,ROAD-.42);p.box(['paint',{color:'#e8ebec'}],.5,.15,.2,0,.12,0,{r:.012});for(const x of [-.15,.05])p.box(['plastic',{color:'#34424c',rough:.2}],.09,.05,.01,x,.13,.101,{r:.003});p.box(['plastic',{color:'#6d4b34'}],.05,.1,.01,.19,.1,.101,{r:.003});
    const q=p.at(.62,0,.12);q.box(['paint',{color:'#c23b2a'}],.26,.045,.1,0,.05,0,{r:.012});q.box(['paint',{color:'#c23b2a'}],.09,.05,.092,.02,.09,0,{r:.014});q.box(['plastic',{color:'#28343c',rough:.2}],.092,.03,.08,.02,.095,0,{r:.01});for(const x of [-.085,.085])for(const z of [-.045,.045])q.cyl('rubber',.022,.018,x,.022,z,{axis:'z',seg:14,bevel:.003})}
   { // a lattice tower, 200 feet tall
    const p=s.part('srvTower',TOWER[0],0,TOWER[1]),h=200*FT,n=10,R=y=>mix(.17,.045,y/h);p.box('concrete',.46,.04,.46,0,.02,0,{r:.01});
    for(let i=0;i<n;i++){const a=h*i/n,b=h*(i+1)/n,c=['paint',{color:i&1?'#f2f2ee':'#cf3a22'}];for(let j=0;j<4;j++){const f=j*PI/2+PI/4,e=f+PI/2,P=(t,y)=>V(Math.cos(t)*R(y)*1.3,y,Math.sin(t)*R(y)*1.3);p.wire(c,[P(f,a),P(f,b)],.013,{seg:6});p.wire(c,[P(f,a),P(e,b)],.007,{seg:5});p.wire(c,[P(f,b),P(e,b)],.007,{seg:5})}}
    for(let j=0;j<3;j++){const f=j*2.094;p.box(['plastic',{color:'#dfe4e6'}],.05,.2,.03,Math.cos(f)*.11,h-.16,Math.sin(f)*.11,{r:.008,rot:[0,-f+PI/2,0]})}p.cyl('steel',.008,.22,0,h+.1,0,{seg:8,bevel:0});p.cyl(['plastic',{color:'#ff3b2a',glow:1}],.025,.04,0,h+.22,0,{seg:14,bevel:.008})}
   { // the edge of the job, an orange line with stakes
    const p=keep(s.at());H.edge=p.group;const [a,b,c,d]=AREA,o=['plastic',{color:'#ff8a2b',glow:.45}],run=(x0,z0,x1,z1)=>{const pts=[];for(let i=0;i<=20;i++){const x=mix(x0,x1,i/20),z=mix(z0,z1,i/20);pts.push(V(x,ground(x,z)+.03,z))}p.wire(o,pts,.018,{seg:6})};run(a,b,c,b);run(c,b,c,d);run(c,d,a,d);run(a,d,a,b);for(const [x,z] of [[a,b],[c,b],[c,d],[a,d]])p.cyl(o,.025,.26,x,.13,z,{seg:10,bevel:.004})}
   { // flight lines
    H.zs=[-1.9,-1.06,-.22,.62,1.46,2.3];H.lineOn=[];const all=keep(s.at());H.lines=all.group;const y=FACTS.high*FT;
    H.zs.forEach((z,i)=>{const pair={};for(const [n,c,r] of [['off',['plastic',{color:'#e9eef0',glow:.25}],.014],['on',SKY,.026]]){const q=keep(all.at());q.cyl(c,r,9.4,.3,y,z,{axis:'x',seg:8,bevel:0});if(i<5)q.cyl(c,r,.84,.3+(i&1?-4.7:4.7),y,z+.42,{axis:'z',seg:8,bevel:0});pair[n]=q.group}H.lineOn.push(pair)});
    H.fly=n=>{H.flown=n;H.left=leftOf(n);H.lineOn.forEach((p,i)=>{p.on.visible=i<n;p.off.visible=i>=n});const i=Math.max(0,n-1),z=H.zs[Math.min(i,5)];H.drone(n?(i&1?-4.4:5):-4.4,z,FACTS.high,false);shade()}}
   { // the drone, the picture on the ground, and the edges of what the camera sees
    const d=s.part('srvDrone');d.group.userData.keep=true;d.group.scale.setScalar(.17);H.craft=d.group;H.D=model(d,'srvD',{mast:.6});H.D.arrows();
    const beam=[0,1,2,3].map(()=>rod(s,AMBER,.009)),drop=rod(s,SKY,.014);H.frames=[];
    for(let f=0;f<3;f++){const q=keep(s.at());q.group.rotation.order='YXZ';const m=q.box(['plastic',{color:['#ffd35c','#5fd0ff','#ff9a6b'][f],glow:.35,clear:.24}],1,.004,1,0,0,0,{r:0});const e=[0,1,2,3].map(()=>rod(s,['plastic',{color:['#ffd35c','#5fd0ff','#ff9a6b'][f],glow:.7}],.016));H.frames.push({g:q.group,set(x,z,w,l,y,on){q.group.visible=on;q.group.position.set(x,y,z);q.group.scale.set(l,1,w);const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>V(x+a*l/2,y,z+b*w/2));e.forEach((r,i)=>on?r(c[i],c[(i+1)%4]):r(c[0],c[0]))}})}
    const none=V();
    /** The drone at x,z, ft over the start. beam: show what one photo sees. */
    H.drone=(x,z,ft,see=true)=>{const y=ft*FT,g=ground(x,z),up=ft-g/FT;H.ft=ft;H.up=up;H.gsd=gsdOf(up);H.craft.position.set(x,y-.36,z);H.craft.rotation.y=-PI/2;const l=deepOf(up)*FT,w=wideOf(up)*FT;H.frames[0].set(x,z,w,l,g+.045,see);const c=[[-1,-1],[1,-1],[1,1],[-1,1]];beam.forEach((r,i)=>see?r(V(x,y-.06,z),V(x+c[i][0]*l/2,g+.045,z+c[i][1]*w/2)):r(none,none));shade()};
    H.plumb=(x,z,ft,on)=>on?drop(V(x,ground(x,z),z),V(x,ft*FT,z)):drop(none,none);
    /** Three photos in a row, gap feet apart. */
    H.row=(gap,ft=FACTS.high)=>{H.gap=gap;H.lap=lapOf(gap,ft);H.count=Math.ceil(750/gap)+1;const l=deepOf(ft)*FT,w=wideOf(ft)*FT;H.drone(-.6+gap*FT*2-1.2,.2,ft,false);for(let i=0;i<3;i++)H.frames[i].set(-1.8+gap*FT*i,.2,w,l,.34+i*.05,true);shade()};
    H.bare=()=>{H.frames.forEach(f=>f.set(0,0,1,1,0,false));beam.forEach(r=>r(none,none));drop(none,none)}}
   { // the control target and the three places it could go
    const p=s.part('srvPanel',.6,.05,2.35);p.group.userData.keep=true;H.panel=p.group;p.box(['plastic',{color:'#d8dbd8'}],.52,.025,.52,0,0,0,{r:.006});p.print(Rig.print(300,300,target),.5,.5,0,.0135,0,[-PI/2,0,0]);
    H.spots={srvAtFlat:[.45,.95],srvAtSlope:[2.0,.45],srvAtTrees:[4.95,1.6]};H.marks=keep(s.at()).group;const mk=keep(s.at());H.marks=mk.group;for(const n in H.spots){const [x,z]=H.spots[n],q=mk.part(n,x,ground(x,z),z);q.cyl(['wood',{color:'#d8c08c'}],.014,.5,0,.25,0,{seg:8,bevel:0});q.box(['cloth',{color:'#ff5fa8'}],.2,.12,.008,.11,.43,0,{r:.003})}
    const r=s.part('srvRover',.45,0,.95);r.group.userData.keep=true;H.rover=r.group;r.cyl(CARBON,.014,.9,0,.5,0,{seg:12,bevel:0});r.cyl('steel',.013,.08,0,.04,0,{r2:.002,seg:10,bevel:0});r.lathe(['plastic',{color:'#e9ecee'}],[[0,.13],[.09,.12,.03],[.115,.05,.02],[.09,0],[0,0]],0,.95,0,{seg:32});r.cyl(['plastic',{color:'#d8872a'}],.117,.025,0,.99,0,{seg:32,bevel:.004});r.box(['plastic',{color:'#23292e'}],.12,.17,.025,.07,.62,.02,{r:.008,rot:[-.3,0,0]})
    for(const a of [0,2.09,4.19])r.wire(ALU,[V(0,.6,0),V(Math.cos(a)*.26,.02,Math.sin(a)*.26)],.009,{seg:6})}
   { // the sun and the shadows it throws
    const p=keep(s.at());H.sunSet=p.group;const arc=[];for(let i=0;i<=30;i++){const a=PI*i/30;arc.push(V(Math.cos(a)*4.9,Math.sin(a)*3.6+.1,-2.7))}p.wire(['plastic',{color:'#ffd35c',glow:.25}],arc,.012,{seg:6});const sun=s.part('srvSun');sun.group.userData.keep=true;H.sun=sun.group;sun.ball(['plastic',{color:'#ffe08a',glow:1.6}],.26,0,0,0);
    const dark=['plastic',{color:'#10140e',clear:.42,rough:1}];H.shade=[];for(const [x,z,w,h] of [[PILE[0],PILE[1],.7,.27],[HOUSE[0],HOUSE[1],.5,.24],[-3.2,ROAD-.42,.34,.2],...TREES.map(([x,z,q])=>[x,z,q*.9,q*1.6])]){const q=keep(p.at(x,.022+x*.0008,z));q.box(dark,1,.004,w,.5,0,0,{r:0});H.shade.push([q.group,h])}
    H.time=t=>{H.hour=t;const u=sunOf(t),a=PI*u,k=shadowOf(t);H.long=k;H.sun.position.set(-Math.cos(a)*4.9,Math.sin(a)*3.6+.1,-2.7);for(const [g,h] of H.shade){g.scale.x=Math.max(.05,Math.min(3.4,h*k));g.rotation.y=Math.cos(a)>=0?-.25*Math.sin(a):PI+.25*Math.sin(a)}shade()}}}

  { // three flight plans on three tablets
   const s=st('plansSet',.35,0,-.2);[['srvPlanA',-3.15,'PLAN A'],['srvPlanB',.3,'PLAN B'],['srvPlanC',3.75,'PLAN C']].forEach(([n,x,t],i)=>{const f=live(900,700,(g,w,h)=>{g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);text(g,t,34,52,56,'#fff',{w:800});g.save();g.translate(0,100);const P=(a,b)=>[(a+5.6)*w/11.2,(b+2.8)*w/11.2];g.save();g.beginPath();g.rect(0,0,w,w/2);g.clip();above(g,w,w/2,{flat:true});g.fillStyle='rgba(10,20,28,.35)';g.fillRect(0,0,w,w/2);g.restore();g.strokeStyle='#ff8a2b';g.lineWidth=8;const [ax,ay]=P(AREA[0],AREA[1]),[bx,by]=P(AREA[2],AREA[3]);g.strokeRect(ax,ay,bx-ax,by-ay);
      const zs=i===0?[-1.05,-.4,.25,.9,1.45]:i===1?[-1.95,-1.1,-.25,.6,1.45,2.3]:[-1.95,.2,2.3],x0=i===0?-3.3:-4.4,x1=i===0?3.9:5;g.strokeStyle='#7fe0ff';g.lineWidth=7;g.beginPath();zs.forEach((z,j)=>{const a=P(j&1?x1:x0,z),b=P(j&1?x0:x1,z);j?g.lineTo(...a):g.moveTo(...a);g.lineTo(...b)});g.stroke();g.restore();text(g,'Orange: the job',34,598,38,'#ffb072',{w:800});text(g,'Blue: the flight',470,598,38,'#7fe0ff',{w:800});text(g,'Designed by J. A. Orcutt',w-30,664,24,'#7d929d',{a:'right'})},{glow:.55});tablet(s.at(x,0,0,[0,-.05*x,0]),n,f,3.25,2.6)})}

  { // three ways to lay out the control
   const s=st('layoutSet',.4,0,0);[['srvLayA',-3.15,'A',[[-3.4,-1.1],[-2.7,-1.2],[-3.3,-.4],[-2.6,-.5],[-2.0,-1.1]]],['srvLayB',.3,'B',[[-3.2,1.3],[-1.4,1.3],[.4,1.3],[2.2,1.3],[3.9,1.3]]],['srvLayC',3.75,'C',[[-3.4,-1.1],[4,-1.1],[4,1.5],[-3.4,1.5],[.5,.3]]]].forEach(([n,x,l,pts])=>{const p=s.part(n,x,.05,.1);p.group.userData.keep=true;sheet(p,3.25,2.7,(g,w,h)=>{page(g,w,h);text(g,'LAYOUT '+l,30,54,58,INK,{w:800});const m=w-40,Q=(a,b)=>[20+(a+5.6)*m/11.2,100+(b+2.8)*m/11.2];g.save();g.translate(20,100);g.beginPath();g.rect(0,0,m,m/2);g.clip();above(g,m,m/2,{flat:true});g.fillStyle='rgba(244,241,230,.35)';g.fillRect(0,0,m,m/2);g.restore();const [ax,ay]=Q(AREA[0],AREA[1]),[bx,by]=Q(AREA[2],AREA[3]);g.strokeStyle='#d9541e';g.lineWidth=7;g.strokeRect(ax,ay,bx-ax,by-ay);
      for(const [a,b] of pts){const [u,v]=Q(a,b),r=22;g.fillStyle='#fff';g.fillRect(u-r-5,v-r-5,2*r+10,2*r+10);g.fillStyle='#111';g.fillRect(u-r,v-r,r,r);g.fillRect(u,v,r,r)}for(const [a,b] of [[-1.6,-1],[2,-1.1],[1.9,1.4],[-1.5,1.4]]){const [u,v]=Q(a,b);g.fillStyle='#2456a6';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(u,v,17,0,7);g.fill();g.stroke()}text(g,'Square: control',30,h-88,34,INK,{w:800});text(g,'Blue dot: check',w/2+10,h-88,34,'#2456a6',{w:800});text(g,'Designed by J. A. Orcutt',30,h-32,26,'#3d4a54')},0,0,0,760)})}

  { // the go or no go board
   const s=st('weatherSet',.6,0,-.9);s.box(DARK,8.6,.1,1.3,.1,.05,0,{r:.03});s.box(['powder',{color:'#2b343b'}],8.6,3.5,.12,.1,1.95,-.1,{r:.05});s.print(Rig.print(1600,130,(g,w,h)=>{g.fillStyle='#2b343b';g.fillRect(0,0,w,h);text(g,'GO OR NO GO',30,66,70,'#fff',{w:800});text(g,'Designed by J. A. Orcutt',w-30,70,34,'#b9c4ca',{a:'right'})}),8.3,.67,.1,3.32,-.035);
   [['srvWind',-3.1,'WIND','12','mph','Drone limit 22 mph'],['srvSee',-.97,'VISIBILITY','6','miles','Rule: 3 or more'],['srvCloud',1.17,'CLOUD BASE','600','feet','Drone flies at 180'],['srvRain',3.3,'RAIN','0','percent','Next 2 hours']].forEach(([n,x,a,b,c,d])=>{const p=s.part(n,x,1.55,.02);p.box('plastic',2,2.5,.1,0,0,0,{r:.06});p.print(Rig.print(480,610,(g,w,h)=>{g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);text(g,a,w/2,58,56,'#8fd6ea',{a:'center',w:800});text(g,b,w/2,240,190,'#fff',{a:'center',w:800});text(g,c,w/2,390,66,'#cfe0e6',{a:'center'});g.fillStyle='#26404e';g.fillRect(30,450,w-60,4);text(g,d,w/2,525,45,'#ffd35c',{a:'center',w:800})}),1.86,2.36,0,0,.052)})}

  { // four photos from the first flight
   const s=st('photosSet',.4,0,0);[['srvPicA',-2.05,-1.2,'0141'],['srvPicB',2.15,-1.2,'0142'],['srvPicC',-2.05,1.4,'0143'],['srvPicD',2.15,1.4,'0144']].forEach(([n,x,z,no],i)=>{const p=s.part(n,x,.05,z);p.group.userData.keep=true;sheet(p,3.9,2.4,(g,w,h)=>{page(g,w,h);g.save();g.beginPath();g.rect(16,16,w-32,h-100);g.clip();const put=(dx,al)=>{g.globalAlpha=al;g.save();g.translate(-1500-i*170+dx,-640);above(g,4600,2300,{flat:true});g.restore()};if(i===2){for(let j=0;j<14;j++)put(j*9,1/(j+1))}else put(0,1);g.globalAlpha=1;g.restore();text(g,'PHOTO '+no,24,h-42,46,INK,{w:800});text(g,'180 ft',w-24,h-42,42,'#3d4a54',{a:'right'})},0,0,0,900)})}

  { // the report: four check points and one number
   const s=st('reportSet',.5,0,0),f=live(1000,640,(g,w,h,q)=>{const e=q.e||FACTS.errors,r=rms(e),ok=r<=FACTS.limit;g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);text(g,'HEIGHT ERROR REPORT',40,58,52,'#8fd6ea',{w:800});text(g,'RMSE',40,190,60,'#cfe0e6');text(g,r.toFixed(2)+' ft',w-40,190,130,ok?'#8df0b4':'#ff9a86',{a:'right',w:800});text(g,'Limit',40,320,60,'#cfe0e6');text(g,FACTS.limit.toFixed(2)+' ft',w-40,320,90,'#fff',{a:'right',w:800});g.fillStyle=ok?'#1d6b43':'#8a2b20';g.fillRect(40,410,w-80,120);text(g,ok?'PASS':'DOES NOT PASS',w/2,474,76,'#fff',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w-40,596,28,'#7d929d',{a:'right'})},{glow:.55});tablet(s.at(.2,0,-1.7),'srvReport',f,4.4,2.9);
   H.cp=[];FACTS.errors.forEach((e,i)=>{const p=s.part('srvCp'+(i+1),-3+i*2.12,.05,1.15);p.group.userData.keep=true;const c=live(400,440,(g,w,h,q)=>{const v=q.v??e;page(g,w,h);text(g,'CHECK '+(i+1),w/2,50,56,'#2456a6',{a:'center',w:800});g.fillStyle='#cfcab9';g.fillRect(24,96,w-48,3);text(g,'Map minus ground',w/2,142,40,'#3d4a54',{a:'center'});text(g,(v>0?'+':'−')+Math.abs(v).toFixed(2),w/2,268,120,INK,{a:'center',w:800});text(g,'feet',w/2,376,50,'#3d4a54',{a:'center'})});p.box('paper',1.95,.03,2.15,0,0,0,{r:.01});p.print(c.m,1.9,2.09,0,.017,0,[-PI/2,0,0]);H.cp.push(c)});
   H.errors=l=>{l.forEach((v,i)=>H.cp[i].set({v}));f.set({e:l});H.rmse=rms(l);shade()}}

  { // the finished map, printed large
   const s=st('mapSet',.1,0,0),q=s.part('srvMap',0,.05,0);const m=[0,1].map(b=>{const c=keep(q.at());c.box('paper',10.6,.03,5.75,0,0,0,{r:.01});c.print(Rig.print(1800,977,(g,w,h)=>{page(g,w,h);g.save();g.translate(20,18);g.beginPath();g.rect(0,0,w-40,(w-40)/2);g.clip();above(g,w-40,(w-40)/2,{flat:true,lines:true,blur:!!b});g.restore();text(g,'SITE MAP H5-204',30,h-40,42,INK,{w:800});text(g,'Designed by J. A. Orcutt',w-30,h-40,30,'#3d4a54',{a:'right'})}),10.55,5.7,0,.017,0,[-PI/2,0,0]);return c.group});H.blur=on=>{m[0].visible=!on;m[1].visible=on;shade()};
   const u=10.55/1800*1760/11.2,X=x=>x*u,Z=z=>z*u-.18;H.zone=[];for(const [n,x,z,w,l] of [['srvZoneYard',.475,-2.275,1.95,1.03],['srvZonePile',PILE[0],PILE[1],1.35,1.3],['srvZoneRoad',2.4,ROAD,1.5,.5],['srvZoneHill',HILL[0],HILL[1],1.7,1.4]]){const p=s.part(n,X(x),.085,Z(z)),a=X(w)/2,b=X(l)/2;p.group.userData.keep=true;for(const [W,L,dx,dz] of [[2*a,.045,0,-b],[2*a,.045,0,b],[.045,2*b,-a,0],[.045,2*b,a,0]])p.box(['plastic',{color:'#ffd35c',glow:.5}],W,.02,L,dx,0,dz,{r:.004});p.box(['plastic',{color:'#ffd35c',clear:.06}],2*a,.004,2*b,0,-.01,0,{r:0});H.zone.push(p.group)}}

  { // the parts of a file name, and the package that goes out
   const s=st('namesSet',.5,0,0);const f=live(1300,300,(g,w,h,q)=>{g.fillStyle='#0e1b24';g.fillRect(0,0,w,h);text(g,'FILE NAME',34,54,46,'#8fd6ea',{w:800});text(g,q.t||'',34,170,68,'#fff',{w:800});text(g,'Designed by J. A. Orcutt',w-30,262,28,'#7d929d',{a:'right'})},{glow:.55});tablet(s.at(.2,0,-1.75),'srvName',f,7.6,1.95);H.name=t=>{f.set({t});shade()};
   [['srvTagWhat',-3,'ORTHO','What it is'],['srvTagDate',-.87,'20261228','Date flown'],['srvTagVer',1.27,'V1.TIF','Version'],['srvTagJob',3.4,'H5-204','Job number']].forEach(([n,x,a,b])=>{const p=s.part(n,x,.08,.35);p.group.userData.keep=true;p.box(['plastic',{color:'#e8ebec'}],2,.08,1.3,0,0,0,{r:.04});p.print(Rig.print(500,310,(g,w,h)=>{g.fillStyle='#e8ebec';g.fillRect(0,0,w,h);text(g,a,w/2,120,a.length>7?92:104,'#1c4f8f',{a:'center',w:800});text(g,b,w/2,240,52,'#3d4a54',{a:'center'})}),1.9,1.18,0,.042,0,[-PI/2,0,0])});
   const p=keep(s.at(.2,.05,2.05));H.pack=p.group;sheet(p,8.2,1.35,(g,w,h)=>{page(g,w,h);text(g,'IN THE PACKAGE',28,44,44,INK,{w:800});['Map image and point cloud','Control and check points','Error report','Flight report: date, time, weather','Processing report','Readme: units and coordinates'].forEach((t,i)=>{const x=28+(i%2)*690,y=110+Math.floor(i/2)*50;g.strokeStyle='#1c6b3a';g.lineWidth=7;g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y+13);g.lineTo(x+34,y-16);g.stroke();text(g,t,x+52,y,36,INK)})},0,0,0,1400)}
 },{scale:1});
 H.group=out;H.attach=rig=>{rig.world.attach(H.panel)};
 const at=(x,z,y=0)=>V(x,TOP+.24+ground(x,z)+y,z);
 H.panelHome=()=>V(.6,TOP+.29,2.35);H.panelSpots=()=>Object.fromEntries(Object.entries(H.spots).map(([n,[x,z]])=>[n,at(x,z,.04)]));
 H.scene=(name,o={})=>{S.only(name);const site=name==='site';H.bare();H.lines.visible=o.lines!==undefined;H.craft.visible=o.drone!==false;H.panel.visible=site&&!!o.panel;H.panel.position.copy(H.panelHome());H.panel.rotation.set(0,0,0);H.marks.visible=!!o.panel;H.rover.visible=false;H.sunSet.visible=H.sun.visible=!!o.sun;H.edge.visible=!o.sun;H.time(o.sun||12.5);H.D.props(true);
  if(o.lines!==undefined)H.fly(o.lines===true?0:o.lines);if(o.row)H.row(o.row);else if(o.at){H.drone(...o.at);H.plumb(o.at[0],o.at[1],o.at[2],!!o.plumb)}
  H.errors(FACTS.errors);H.blur(false);H.zone.forEach(z=>z.visible=true);H.name('');H.pack.visible=!!o.pack;shade();return H};
 return H};

const P=Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 srvField:['Job site','A model. One foot on the table would be far more on the ground.'],srvPile:['Stockpile','Gravel, about 20 feet high.'],srvHouse:['Neighbor’s house','Outside the job. People live there.'],srvTrees:['Trees','Up to about 50 feet high.'],srvTrailer:['Site trailer','One floor high.'],srvTower:['Radio tower','200 feet high on this site.'],srvDrone:['Survey drone','Drawn much larger than the model.'],
 srvPanel:['Control target','Black and white, so that a photo shows its exact middle.'],srvAtFlat:['Flat, open ground','Near the road, with nothing above it.'],srvAtSlope:['Side of the hill','The ground is steep here.'],srvAtTrees:['Under the trees','Branches hang over it.'],srvRover:['GPS rover','It measures the middle of the target.'],srvSun:['Sun','It moves over the site during the day.'],
 srvPlanA:['Plan A','Lines that stop inside the job.'],srvPlanB:['Plan B','Six lines that go past every edge.'],srvPlanC:['Plan C','Three lines.'],srvLayA:['Layout A','Five targets in one corner.'],srvLayB:['Layout B','Five targets along the road.'],srvLayC:['Layout C','Four corners and the middle.'],
 srvWind:['Wind','12 miles an hour.'],srvSee:['Visibility','6 miles.'],srvCloud:['Cloud base','600 feet above the ground.'],srvRain:['Rain','None in the next two hours.'],
 srvPicA:['Photo 0141','From line 3.'],srvPicB:['Photo 0142','From line 3.'],srvPicC:['Photo 0143','From line 3.'],srvPicD:['Photo 0144','From line 3.'],
 srvReport:['Error report','One number for all four check points.'],srvCp1:['Check point 1','The map is 0.05 feet high here.'],srvCp2:['Check point 2','The map is 0.04 feet low here.'],srvCp3:['Check point 3','The map is 0.35 feet high here.'],srvCp4:['Check point 4','The map is 0.06 feet high here.'],
 srvMap:['Site map','Hundreds of photos joined into one picture.'],srvZoneYard:['Neighbor’s yard','A pool and people.'],srvZonePile:['The stockpile','What the client wants to measure.'],srvZoneRoad:['The site road','Part of the job.'],srvZoneHill:['The hill','Part of the job.'],
 srvName:['File name','Put together from four parts.'],srvTagWhat:['ORTHO','What the file is.'],srvTagDate:['20261228','The date it was flown.'],srvTagVer:['V1.TIF','The version.'],srvTagJob:['H5-204','The job number.']});
for(const n of ['Frame','Legs','Fc','Gps','Rx','Batt','Power',...[1,2,3,4].flatMap(i=>['Esc'+i,'M'+i,'Prop'+i])])P['srvD'+n]=['Survey drone','Drawn much larger than the model.'];
})();
