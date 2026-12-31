/* The exhaust bay: a cutaway muffler with its heat shroud, a turbocharger cut open with a waste gate that moves, and two thrust reversers. For the lesson "Hot gas, safe cabin".
   Rig.Gear.exhaust() gives back {group, scene(name,how)}. Load rig/gear/kit.js first.

     system    stacks, collectors, muffler, heat shroud, firewall and tailpipe of a flat four. how: {cracks}
     traces    three clamped pipe joints                       mark     a cracked pipe and four things to mark with
     probe     a pipe bend and a pointed probe                 leak     the muffler alone, plugged, with air and a regulator
     joint     an exhaust port with new and old hardware       turbo    the turbocharger with its pipes. how: {gate, screen}
     inspect   three compressor ends                           reverser a cascade reverser and a clamshell reverser. how: {pin}
     log       three pages of a maintenance record

   The large models are drawn in inches with the x axis along the shaft or the muffler. A slice that faces the student is cut out, and the cut metal is painted red.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,titleBlock,TOP}=Rig.Kit,D=PI/180;
/** Numbers of this training engine: its limit, what its turbocharger can do, and the altitude where the waste gate is shut. */
const F={limit:35,boost:1.16,critical:16000,card:2};
/** Outside air in inches of mercury at an altitude in feet (standard atmosphere). */
const air=h=>29.92*Math.pow(1-6.8756e-6*h,5.2559),mp=(h,g)=>air(h)*(1+F.boost*g),gateFor=h=>clamp((F.limit/air(h)-1)/F.boost,0,1);
Rig.Exhaust={F,air,mp,gateFor};
const ss=['stainless',{color:'#b9ae9c',rough:.34}],hot=['steel',{color:'#9a7f68',rough:.42}],iron=['steel',{color:'#73594a',rough:.66}],alu=['aluminum',{color:'#c6ccd0',rough:.4}],cast=['aluminum',{color:'#9ca5aa',rough:.55}],steel=['steel',{color:'#b9c1c7',rough:.26}],dark=['steel',{color:'#56606a',rough:.42}],cut=['paint',{color:'#c23a30',side:T.DoubleSide}],brass=['brass',{color:'#d0a04c',rough:.34}],frame=['powder',{color:'#36546b'}],black=['rubber',{color:'#17191b'}],scat=['rubber',{color:'#c4502c',rough:.6}],white=['powder',{color:'#e3e7e8'}],soot=['paint',{color:'#120f0d',rough:.95}];
const shade=()=>Rig.current?.rig.shade();
const OUT=[0,0,-PI/2],A0=20*D,ARC=270*D;
/** A turned shape along x with a slice cut out toward the student. pts goes all the way around the section: outside first, from high x to low x, then back inside. */
const open=(k,m,pts,o={})=>{const from=o.from??A0,arc=o.arc??ARC;k.lathe(m,pts.concat([pts[0]]),o.x||0,0,0,{from,arc,seg:o.seg||64,rot:OUT});if(o.red!==false)for(const a of [from,from+arc])k.add(form.section(pts.map(p=>[p[0],p[1]]),a),cut,o.x||0,0,0,OUT).castShadow=false};
/** A thin wall: the outside line from high x to low x, and how thick it is. */
const wall=(line,t)=>line.concat(line.slice().reverse().map(([r,x])=>[r-t,x]));
/** The same along x, whole. */
const spun=(k,m,pts,o={})=>k.lathe(m,pts,o.x||0,0,0,{seg:o.seg||56,rot:OUT});
/** Dots that run along a path. They show through metal, because they show what nobody can see. */
function flow(k,pts,n,color,r){
 const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'),m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color,transparent:true,opacity:.86,depthTest:false,depthWrite:false}),n),d=new T.Object3D();c.arcLengthDivisions=300;m.frustumCulled=false;m.renderOrder=6;m.userData.ghost=true;m.userData.keep=true;m.raycast=()=>{};m.castShadow=false;k.group.add(m);m.visible=false;
 const q={m,at(t,upTo=1){for(let i=0;i<n;i++){const u=(((i/n+t)%1)+1)%1;d.position.copy(c.getPointAt(u));d.scale.setScalar(u<=upTo?1:0);d.updateMatrix();m.setMatrixAt(i,d.matrix)}m.instanceMatrix.needsUpdate=true}};q.at(0);return q}
/** A crack: a thin black line that wanders over a pipe. at(u,w) gives a point: u along the crack, w sideways. */
const crack=(k,at,r=.055,n=11,s=.12)=>{const p=[];for(let i=0;i<=n;i++)p.push(at(i/n,(i%2?1:-1)*s*(.5+.5*Math.sin(i*2.3))));return k.tube(['paint',{color:'#070606',rough:1}],p,d=>r,{seg:6,bend:.001})};
const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.45);l.forEach((t,i)=>text(g,t,W/2,s*(i+.75),s*(o.k||.62)*(i&&o.sub?.8:1),o.c||'#16212b',{a:'center',w:i&&o.sub?600:800}))}),w,h,x,y,z,o.rot);
/** A pipe that carries its own picture: draw(g,w,h). It stands along y, its picture faces the student. */
function painted(k,r,h,x,y,z,draw){const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');draw(g,1024,1024);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.CylinderGeometry(r,r,h,56,1,true,-PI,2*PI),new T.MeshStandardMaterial({map:t,metalness:.55,roughness:.42}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;k.group.add(m);return m}

/* ---------- the pieces, in inches ---------- */
/** The muffler along x. slice: the left half is open and shows the baffles. */
function muffler(k,slice){
 const L=[[1.3,8.2],[1.3,6.95],[2.6,6.5,.35],[2.6,.0]],R=[[2.6,0],[2.6,-6.5,.35],[1.3,-6.95],[1.3,-8.2]];
 k.lathe(ss,wall(L,.12).concat([L[0]]),0,0,0,{seg:64,rot:OUT});
 if(slice)open(k,ss,wall(R,.14));else k.lathe(ss,wall(R,.12).concat([R[0]]),0,0,0,{seg:64,rot:OUT});
 for(const x of [6.45,-6.45])if(!slice||x>0)k.ring(hot,2.6,.07,x,0,0,{rot:OUT,thin:6});
 // short studs welded to the wall: more hot metal for the air to touch
 const st=[];for(let i=0;i<7;i++)for(let j=0;j<18;j++){const f=j/18*2*PI+(i%2)*.17,x=.7+i*.82,th=f;if(Math.cos(th-28*D)>.93&&x>2.3&&x<4.6)continue;st.push([x,Math.sin(th)*2.78,Math.cos(th)*2.78,PI/2-th,0,0])}k.many(hot,new T.CylinderGeometry(.09,.11,.36,8),st);
 if(slice)for(const x of [-1.6,-4.2]){const p=[];for(let i=0;i<=40;i++){const f=A0+ARC*i/40;p.push([-Math.cos(f)*2.44,-Math.sin(f)*2.44])}p.push([0,0]);const holes=[];for(const [r,n] of [[1.0,6],[1.8,11]])for(let i=0;i<n;i++){const f=A0+.28+(ARC-.56)*i/(n-1);holes.push([-Math.cos(f)*r,-Math.sin(f)*r,.24])}k.plate(hot,p,.1,x,0,0,{rot:[0,PI/2,0],bevel:.01,holes})}
}
/** A band clamp around a pipe along x. */
const clampAt=(k,x,y,z,r,rot=OUT)=>{const q=k.at(x,y,z,rot);q.sleeve(steel,r+.1,.62,.1,0,0,0,{seg:44});q.box(steel,.5,.6,.16,0,0,r+.28,{r:.04});q.cyl(dark,.13,1.15,0,0,r+.3,{axis:'x',seg:12});q.cyl(brass,.24,.24,.55,0,r+.3,{axis:'x',seg:6})};
/** A wheel of a turbocharger. Its axis is y, its nose points up, its rim lies at y=0. */
function wheel(k,o){
 const {R,h,n,m,twist=.8,eye=.7,back=.35}=o,hub=[[0,h+.35],[.3,h+.28,.1],[.42,h]];for(let i=1;i<=10;i++){const f=i/10*PI/2;hub.push([R-(R-.42)*Math.cos(f),h*(1-Math.sin(f))])}hub.push([R,-.12],[0,-.12]);k.lathe(m,hub,0,0,0,{seg:56});
 for(let b=0;b<n;b++){const small=o.split&&b%2,g=skinOf(12,5,(u,v)=>{const w=small?.38+.62*u:u,f=w*PI/2,c=Math.cos(f),s=Math.sin(f),r=mix(R-(R-.42)*c,R-(R-R*eye)*c,v),y=mix(h*(1-s),back+(h-back)*(1-s),v)-.02,a=b/n*2*PI+twist*Math.pow(1-w,1.6)*(.6+.4*v)+(o.sweep||0)*w*w+(o.bend?o.bend(b,w,v):0);return[Math.sin(a)*r,y,Math.cos(a)*r]},o.keep?(u,v)=>o.keep(b,u,v):undefined);k.add(g,[m[0],{...m[1],side:T.DoubleSide}])}
 k.cyl(steel,.2,.3,0,h+.42,0,{seg:6});
}
const helix=(d)=>.09*Math.sin(d*6.5);

/** The round gauges of the turbocharger scenes. */
const dial=(g,x,y,r,o)=>{const A=v=>(-225+270*clamp((v-o.lo)/(o.hi-o.lo),0,1))*D;g.fillStyle='#0c151c';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=6;g.strokeStyle='#cdd7dc';g.stroke();if(o.red!==undefined){g.lineWidth=10;g.strokeStyle='#ff5a4b';g.beginPath();g.moveTo(x+Math.cos(A(o.red))*r*.78,y+Math.sin(A(o.red))*r*.78);g.lineTo(x+Math.cos(A(o.red))*r*.98,y+Math.sin(A(o.red))*r*.98);g.stroke()}g.lineWidth=4;g.strokeStyle='#e8eef0';for(let v=o.lo;v<=o.hi+1e-6;v+=o.step){const a=A(v);g.beginPath();g.moveTo(x+Math.cos(a)*r*.84,y+Math.sin(a)*r*.84);g.lineTo(x+Math.cos(a)*r*.96,y+Math.sin(a)*r*.96);g.stroke();text(g,String(o.say?o.say(v):v),x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66,r*.17,'#e8eef0',{a:'center'})}const a=A(o.v);g.lineWidth=9;g.strokeStyle='#ffd257';g.lineCap='round';g.beginPath();g.moveTo(x-Math.cos(a)*r*.12,y-Math.sin(a)*r*.12);g.lineTo(x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74);g.stroke();g.lineCap='butt';g.fillStyle='#cdd7dc';g.beginPath();g.arc(x,y,r*.09,0,7);g.fill();text(g,o.name,x,y-r*.3,r*.13,'#9fd6e6',{a:'center'});text(g,o.unit,x,y+r*.36,r*.135,'#9fb0b8',{a:'center',w:600})};
const show=(g,W,H,q)=>{g.fillStyle='#1b252c';g.fillRect(0,0,W,H);
 if(q.mode==='turbo'){dial(g,W*.27,H*.52,H*.42,{lo:10,hi:50,step:5,v:q.mp??30,red:F.limit,name:'MANIFOLD',unit:'in. Hg'});dial(g,W*.74,H*.52,H*.42,{lo:0,hi:24,step:4,v:(q.alt||0)/1000,name:'ALTITUDE',unit:'1,000 ft'})}
 else if(q.mode==='co'){text(g,'CABIN AIR',W/2,H*.16,H*.11,'#9fd6e6',{a:'center',w:800});text(g,'carbon monoxide',W/2,H*.3,H*.09,'#cfe0e8',{a:'center',w:600});const v=clamp(q.co||0,0,1);for(let i=0;i<10;i++){g.fillStyle=i<Math.round(v*10)?(i<2?'#7ff0a8':i<5?'#ffd257':'#ff5a4b'):'#33424c';g.fillRect(W*.08+i*W*.085,H*.42,W*.07,H*.22)}text(g,v>.45?'ALARM':v>.05?'RISING':'NONE',W/2,H*.83,H*.17,v>.45?'#ff8a7d':v>.05?'#ffd257':'#7ff0a8',{a:'center',w:800})}
 else if(q.mode==='probe'){text(g,'POINT GOES IN',W/2,H*.2,H*.13,'#9fd6e6',{a:'center',w:800});text(g,(q.deep||0).toFixed(3),W/2,H*.52,H*.34,'#ffd257',{a:'center',w:800});text(g,'inch',W/2,H*.82,H*.13,'#cfe0e8',{a:'center',w:600})}};

G.exhaust=()=>{
 const S={},H={S,mp:30,alt:0,gate:0,psi:0,at:0,deep:0},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;H.bench=B.group;const station=stations(part,S);
  const big=(name,sc,x=0,z=0)=>{const s=station(name,x,0,z),q=s.at();q.group.userData.keep=true;q.group.scale.setScalar(sc);return q};

  { // ---- the whole system
   const E=big('systemSet',.245,.0,.2),Y=8.6;
   const fw=E.part('exhFirewall',0,10,-7.6);fw.box(['stainless',{color:'#c3c9cc',rough:.38}],33,20,.25,0,0,0,{r:.05});for(const x of [-10.5,0,10.5])fw.box(['stainless',{color:'#b4babd',rough:.4}],.5,19.4,.35,x,0,.12,{r:.08});for(const x of [-15.8,15.8])for(let i=0;i<9;i++)fw.cyl(steel,.2,.12,x,-9+i*2.25,.18,{axis:'z',seg:12});plate(fw,'FIREWALL',5.0,.98,-.6,8.7,.35,{bg:'#e8c33c'});
   for(const x of [-15,15]){fw.box(frame,1.2,.5,8,x,-9.8,3.2,{r:.1});fw.box(frame,.5,8,.5,x,-6.3,1.4,{r:.08,rot:[-.42,0,0]})}
   for(const s of [1,-1]){ // a piece of cylinder head on each side, with its two exhaust ports
    const h=E.part('exhHead'+(s>0?'R':'L'),s*12.6,17.2,0);h.box(cast,5.6,2.6,10.4,0,0,0,{r:.25});for(let i=0;i<6;i++)h.box(cast,6.4,.14,11,0,-.8+i*.42,0,{r:.05});for(const z of [3,-3])h.cyl(cast,1.75,.7,0,-1.6,z,{seg:36});h.box(frame,1.0,1.0,7.6,s*1.6,-.2,-6.2,{r:.1});
    const st=E.part('exhStack'+(s>0?'R':'L'));for(const z of [3,-3]){st.plate(hot,[[-1.9,-.7,.5],[1.9,-.7,.5],[1.9,.7,.5],[-1.9,.7,.5]],.34,s*12.6,15.05,z,{rot:[PI/2,0,0],bevel:.05});st.tube(ss,[[s*12.6,15.1,z],[s*12.6,12.2,z],[s*11.4,Y+.2,z*.22]],1.0,{bend:2,seg:22});for(const e of [1,-1]){st.cyl(steel,.17,1.3,s*12.6+e*1.45,14.95,z,{seg:12});st.cyl(brass,.36,.36,s*12.6+e*1.45,14.68,z,{seg:6})}}
    for(const z of [3,-3])st.sleeve(['copper',{color:'#b87a4e'}],1.55,.1,.5,s*12.6,15.27,z,{seg:36});
    const co=E.part('exhCollector'+(s>0?'R':'L'));co.lathe(ss,[[0,13.1],[1.0,12.9,.5],[1.4,12.2,.3],[1.4,8.7],[1.28,8.6],[1.28,8.0],[0,8.0]].map(([r,x])=>[r,x]),0,Y,0,{seg:44,rot:s>0?OUT:[0,0,PI/2]});
    const sj=E.part('exhSlip'+(s>0?'R':'L'),s*8.15,Y,0);sj.sleeve(hot,1.46,1.7,.14,0,0,0,{rot:OUT,seg:44});sj.ring(hot,1.46,.09,s*.86,0,0,{rot:OUT,thin:6});clampAt(sj,-s*.45,0,0,1.42)}
   const m=E.part('exhMuffler',0,Y,0);muffler(m,true);
   const tp=E.part('exhTail');tp.tube(ss,[[1.2,Y-2.45,0],[1.2,3.1,0],[1.2,1.7,5.6]],1.25,{bend:2.2,seg:26,caps:false});tp.tube(soot,[[1.2,Y-2.4,0],[1.2,3.1,0],[1.2,1.72,5.55]],1.14,{bend:2.2,seg:22});tp.ring(hot,1.25,.09,1.2,Y-2.7,0,{thin:6});tp.box(steel,.3,3.4,.5,3.0,4.2,0,{r:.05});clampAt(tp,1.2,4.6,0,1.24,[0,.9,0]);
   const sh=E.part('exhShroud',0,Y,0);open(sh,alu,[[3.5,5.7],[3.5,-5.7],[2.66,-5.7],[2.66,-5.58],[3.38,-5.58],[3.38,5.58],[2.66,5.58],[2.66,5.7]],{from:38*D,arc:236*D});for(const x of [4.7,-4.7])open(sh,steel,[[3.62,x+.3],[3.62,x-.3],[3.5,x-.3],[3.5,x+.3]],{from:38*D,arc:236*D,red:false});
   for(const x of [-4,4])sh.sleeve(alu,1.12,1.3,.1,x,3.75,-1.0,{seg:36});
   const ci=E.part('exhColdHose');ci.tube(scat,[[-4,Y+3.9,-1.0],[-4,Y+6.2,-1.2],[-6.4,Y+7.6,1.0]],d=>1.12+helix(d),{soft:true,steps:90,seg:16});ci.lathe(alu,[[1.75,1.3],[1.75,1.2],[1.05,-.6],[.95,-.6],[1.6,1.3],[1.75,1.3]],-7.3,Y+7.95,1.9,{seg:40,rot:[1.25,0,.62]});
   const ho=E.part('exhHotHose');ho.tube(scat,[[4,Y+3.9,-1.0],[4,Y+6.4,-1.4],[4,Y+7.2,-5.4]],d=>1.12+helix(d),{soft:true,steps:90,seg:16});
   const hv=E.part('exhValve',4,Y+7.2,-6.4);hv.box(alu,3.4,3.4,1.9,0,0,0,{r:.2});hv.sleeve(alu,1.14,.8,.1,0,0,1.1,{axis:'z',seg:36});plate(hv,'CABIN HEAT',3.1,.62,0,-2.25,.4);const lv=hv.at(1.9,.4,.2);lv.group.userData.keep=true;H.lever=lv.group;lv.cyl(steel,.22,.5,0,0,0,{axis:'x',seg:14});lv.box(steel,.2,1.9,.36,.15,.85,0,{r:.06});lv.ball(['plastic',{color:'#c33025'}],.32,.15,1.9,0,{seg:16});
   plate(E.part('exhPlate',8.4,.6,-6.9),['TRAINING EXHAUST H5-78','Designed by J. A. Orcutt'],6.6,1.35,0,1.2,0,{sub:true});
   // cracks: at a stack flange, on the muffler wall under the shroud, near the end of the tailpipe
   const ca=E.part('exhCrackA');crack(ca,(u,w)=>{const f=(-50+100*u)*D;return[12.6+Math.sin(f)*1.03,14.45+w*1.2,3+Math.cos(f)*1.03]},.085);
   const cb=E.part('exhCrackB');crack(cb,(u,w)=>{const f=(28+w*26)*D;return[2.4+u*2.1,Y+Math.sin(f)*2.63,Math.cos(f)*2.63]},.085,13);
   const cc=E.part('exhCrackC');crack(cc,(u,w)=>{const f=(-40+100*u)*D,z=4.1+w;return[1.2+Math.sin(f)*1.27,2.08+Math.cos(f)*1.25,z]},.085);H.cracks=[ca,cb,cc].map(x=>x.group);for(const c of H.cracks)c.userData.keep=true;
   H.gasL=flow(E,[[-12.6,15,3],[-12.6,12,3],[-11.6,Y+.3,.6],[-8,Y,0],[-3,Y,.3],[1,Y,.2],[1.2,Y-2.6,0],[1.2,3.5,0],[1.2,2.5,2],[1.2,1.6,6],[1.2,1.2,9]],26,'#ff8a2a',.36);
   H.gasR=flow(E,[[12.6,15,3],[12.6,12,3],[11.6,Y+.3,.6],[8,Y,0],[4,Y,.3],[1.4,Y,.2],[1.2,Y-2.6,0],[1.2,3.5,0],[1.2,2.5,2],[1.2,1.6,6],[1.2,1.2,9]],26,'#ff8a2a',.36);
   H.cold=flow(E,[[-8.4,Y+8.6,3.4],[-6.4,Y+7.6,1],[-4,Y+6,-1.2],[-4,Y+3.4,-.8],[-3.4,Y+1.6,2.6],[-.5,Y+1.4,2.75]],14,'#4fb4f0',.33);
   H.warm=flow(E,[[-.5,Y+1.4,2.75],[2.6,Y+1.5,2.7],[4,Y+3.2,-.6],[4,Y+6.2,-1.4],[4,Y+7.2,-5.4],[4,Y+7.2,-7.4]],14,'#ff6a5a',.33);
   H.leak=flow(E,[[3.4,Y+.9,2.3],[3.5,Y+1.9,2.7],[4,Y+3.2,-.6],[4,Y+6.2,-1.4],[4,Y+7.2,-5.4],[4,Y+7.2,-7.4]],12,'#2a2320',.42);
   const co=E.part('exhMonitor',11.2,Y+13.4,-6.6);co.box(['powder',{color:'#2c353b'}],8.6,5.6,.7,0,0,0,{r:.3});H.co=live(860,560,show,{glow:.6});co.print(H.co.m,8.0,5.2,0,0,.37);co.box(frame,.6,3.2,.5,0,-4,-.3,{r:.06});co.group.userData.keep=true;H.coG=co.group;
  }
  { // ---- three joints with traces
   const s=station('tracesSet',.3,0,0),base=(g,w,h,tint)=>{const q=g.createLinearGradient(0,0,0,h);tint.forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${.02+.03*((i*37%100)/100)})`;g.fillRect(0,(i*97)%h,w,1+(i%3))}};
   const joint=(n,x,label,draw)=>{const p=s.part(n,x,0,0);p.cyl(frame,.85,.14,0,.07,0,{seg:44});p.sleeve(frame,.62,.3,.1,0,.28,0,{seg:40});painted(p,.52,3.2,0,1.85,0,draw);p.cyl(soot,.5,.02,0,3.44,0,{seg:40});p.sleeve(hot,.6,.34,.08,0,1.7,0,{seg:44});p.sleeve(steel,.66,.2,.06,0,1.7,0,{seg:44});p.box(steel,.16,.2,.1,.62,1.7,.26,{r:.02,rot:[0,.9,0]});p.cyl(dark,.045,.5,.66,1.7,.3,{rot:[0,0,PI/2],seg:10});p.cyl(brass,.085,.1,.92,1.7,.3,{rot:[0,0,PI/2],seg:6});plate(p,label,.46,.4,0,.3,.9,{rot:[-.5,0,0]});p.box(frame,.56,.2,.3,0,.1,.86,{r:.03})};
   const plain=[[0,'#b6aa98'],[.5,'#a99b86'],[1,'#b0a492']];
   joint('exhJointA',-2.6,'A',(g,w,h)=>{base(g,w,h,[[0,'#b6aa98'],[.2,'#b99a5a'],[.32,'#a8743f'],[.4,'#7d5a78'],[.46,'#4f6b93'],[.62,'#4f6b93'],[.7,'#7d5a78'],[.78,'#a8743f'],[.88,'#b99a5a'],[1,'#b6aa98']])});
   joint('exhJointB',0,'B',(g,w,h)=>{base(g,w,h,plain);const y0=h*.52,fan=(k,c,b)=>{g.save();g.filter=`blur(${b}px)`;g.fillStyle=c;g.beginPath();g.moveTo(w/2-w*.05*k,y0);g.bezierCurveTo(w/2-w*.09*k,h*.36,w/2-w*.17*k,h*.22,w/2-w*.12*k,h*(.5-.42*k));g.quadraticCurveTo(w/2,h*(.44-.42*k),w/2+w*.12*k,h*(.5-.42*k));g.bezierCurveTo(w/2+w*.17*k,h*.22,w/2+w*.09*k,h*.36,w/2+w*.05*k,y0);g.fill();g.restore()};fan(1.0,'rgba(26,22,20,.92)',16);fan(.78,'#9aa0a3',12);fan(.6,'#aeb4b6',10);g.fillStyle='rgba(12,10,9,.8)';g.beginPath();g.ellipse(w/2,y0-22,w*.05,30,0,0,7);g.fill()});
   joint('exhJointC',2.6,'C',(g,w,h)=>{base(g,w,h,plain);for(let i=0;i<9;i++){const x=w/2-70+i*18+Math.sin(i*2.2)*12,y=h*(.62+.33*((i*.43)%1)),q=g.createLinearGradient(0,0,0,y);q.addColorStop(0,'rgba(72,40,12,.75)');q.addColorStop(1,'rgba(58,30,8,.9)');g.strokeStyle=q;g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+10,y*.3,x-12,y*.7,x+4,y);g.stroke()}g.lineCap='butt'});
  }
  { // ---- what to mark with
   const s=station('markSet',.2,0,0),cr=s.part('exhPipe',0,.95,-1.0);const pipe=(q)=>{q.tube(ss,[[-2.6,0,0],[1.4,0,0],[2.5,1.3,0]],.5,{bend:1.1,seg:32,caps:false});for(const x of [-2.6])q.sleeve(hot,.56,.2,.1,x,0,0,{rot:OUT,seg:40})};pipe(cr);const q=(n,x)=>crack(n,(u,w)=>{const f=(38+w*40)*D;return[x-.55+u*.9,Math.sin(f)*.508,Math.cos(f)*.508]},.018,11);q(cr,-.6);for(const x of [-1.8,1.0]){s.box(['wood',{color:'#b98a55'}],.4,.5,1.1,x,.25,-1.0,{r:.04})}
   const ringAt=(n,m,x,r)=>{const p=[];for(let i=0;i<=40;i++){const f=i/40*2*PI,a=38*D+Math.sin(f)*.52;p.push([x-.1+Math.cos(f)*.68,Math.sin(a)*.515,Math.cos(a)*.515])}return n.tube(m,p,r,{bend:.001,seg:6})};
   const c1=cr.at();c1.group.userData.keep=true;H.chalked=c1.group;ringAt(c1,['paint',{color:'#f7f7f2',rough:1}],-.6,.032);
   const two=s.part('exhPipeTwo',0,2.75,-1.6);two.group.userData.keep=true;H.two=two.group;H.glowM=new T.MeshStandardMaterial({color:'#8f8474',metalness:.8,roughness:.4,emissive:'#ff3a08',emissiveIntensity:0});two.tube(H.glowM,[[-2.6,0,0],[1.4,0,0],[2.5,1.3,0]],.5,{bend:1.1,seg:32});ringAt(two,['paint',{color:'#33363a',rough:.5}],-.6,.02);const c2=two.at();c2.group.userData.keep=true;H.newCrack=c2.group;for(let i=0;i<7;i++){const f=i/7*2*PI+.3,a=38*D+Math.sin(f)*.52,x=-.7+Math.cos(f)*.68;crack(c2,(u,w)=>{const b=a+(u-.5)*.55*Math.cos(f*1.7);return[x+(u-.5)*.5*Math.sin(f*1.3+1),Math.sin(b)*.512,Math.cos(b)*.512+w*.02]},.017,7,.8)}for(const x of [-2.1,1.2])s.at().group;H.twoStand=two.at().group;{const t=two;for(const x of [-2.0,1.1])t.box(frame,.18,2.5,.18,x,-1.65,-.35,{r:.03});for(const x of [-2.0,1.1])t.box(frame,.5,.16,.9,x,-.5,-.05,{r:.03})}
   const tray=s.part('exhTray',0,.05,1.5);tray.box(['powder',{color:'#2f4450'}],5.6,.08,1.5,0,0,0,{r:.03});for(const z of [-.75,.75])tray.box(['powder',{color:'#2f4450'}],5.6,.16,.06,0,.06,z,{r:.02});
   const tool=(n,x,f)=>{const p=s.part(n,x,.2,1.5,[0,0,0]);p.group.userData.keep=true;f(p.at(0,0,0,[PI/2,0,0]));p.group.rotation.y=.35;return p};
   tool('exhPencil',-2.0,p=>{p.cyl(['paint',{color:'#e5ac27'}],.085,1.15,0,-.1,0,{seg:6,bevel:.005});p.lathe(['wood',{color:'#dcb585'}],[[.02,.72],[.085,.47],[0,.47]],0,0,0,{seg:18});p.lathe(['lead',{color:'#3a3d40'}],[[.004,.78],[.026,.7],[0,.7]],0,0,0,{seg:12});p.cyl(alu,.09,.13,0,-.73,0,{seg:18});p.cyl(['rubber',{color:'#d98a8a'}],.082,.14,0,-.85,0,{seg:18})});
   tool('exhScribe',-.7,p=>{const z=['galv',{color:'#cdd6da'}];p.cyl(z,.075,.9,0,-.25,0,{seg:20});for(let i=0;i<9;i++)p.ring(z,.075,.012,0,-.55+i*.075,0,{thin:4,seg:18});p.lathe(z,[[.004,.75],[.045,.32],[.075,.2],[0,.2]],0,0,0,{seg:18});p.cyl(z,.1,.08,0,-.73,0,{seg:6})});
   tool('exhChalk',.7,p=>{p.cyl(['drywall',{color:'#f4f4ee'}],.105,.95,0,0,0,{seg:24,bevel:.03})});
   tool('exhCharcoal',2.0,p=>{p.cyl(['paint',{color:'#1d1f22',rough:.35}],.09,1.2,0,-.1,0,{seg:28,bevel:.01});p.lathe(['wood',{color:'#d1a877'}],[[.05,.68],[.09,.5],[0,.5]],0,0,0,{seg:18});p.cyl(['rubber',{color:'#0d0d0e'}],.05,.16,0,.74,0,{seg:14,bevel:.03});p.cyl(['foil',{color:'#cfd4d8'}],.093,.1,0,-.55,0,{seg:28})});
  }
  { // ---- the probe on a bend
   const s=station('probeSet',-.1,0,-.2),p=s.part('exhBend',0,.4,0);p.tube(ss,[[-3.0,2.6,0],[1.4,2.6,0],[1.4,-.05,0]],.42,{bend:1.1,seg:34,caps:false});p.tube(soot,[[-2.98,2.6,0],[1.4,2.6,0],[1.4,0,0]],.385,{bend:1.1,seg:26});p.sleeve(hot,.48,.16,.08,-2.95,2.6,0,{rot:OUT,seg:40});p.cyl(frame,.8,.14,1.4,-.32,0,{seg:44});p.sleeve(frame,.52,.36,.08,1.4,-.1,0,{seg:40});p.box(frame,.16,2.7,.16,-2.2,.9,0,{r:.03});p.box(frame,.7,.12,.9,-2.2,-.34,0,{r:.03});p.box(frame,.3,.16,.7,-2.2,2.14,0,{r:.03});
   const t=s.part('exhProbe');t.group.userData.keep=true;H.probe=t.group;t.cyl(steel,.028,.75,0,.39,0,{seg:14,r2:.045});t.lathe(steel,[[.028,.03],[.004,-.06],[0,-.06]],0,0,0,{seg:12});t.cyl(brass,.085,.12,0,.8,0,{seg:20});t.lathe(['wood',{color:'#9a5a2c'}],[[0,1.85],[.11,1.8,.06],[.15,1.4,.1],[.09,.95,.05],[.085,.86],[0,.86]],0,0,0,{seg:26});
   /** v: inches along the outside of the pipe, 0 to 12. */
   H.walk=v=>{const L=v/12*6.1,r=.42,a=3.0,b=1.1,arc=PI/2*b;let c,n;if(L<a){c=[-2.7+L,2.6];n=[0,1]}else if(L<a+arc){const f=(L-a)/b;c=[.3+Math.sin(f)*b,1.5+Math.cos(f)*b];n=[Math.sin(f),Math.cos(f)]}else{c=[1.4,1.5-(L-a-arc)];n=[1,0]}const at=v,dp=.002+.058*Math.exp(-Math.pow((at-7.6)/.75,2));H.at=v;H.deep=dp;const in_=dp*1.6;H.probe.position.set(c[0]+n[0]*(r-in_+.02),.4+c[1]+n[1]*(r-in_+.02),0);H.probe.rotation.z=-Math.atan2(n[0],n[1]);H.scr.set({mode:'probe',deep:dp});shade()};
   const rg=s.part('exhSection',3.35,1.15,.7,[0,-.25,0]);rg.group.userData.keep=true;H.section=rg.group;const circ=[];for(let i=0;i<60;i++){const f=i/60*2*PI;circ.push([Math.cos(f)*.9,Math.sin(f)*.9])}rg.plate(ss,circ,.5,0,0,0,{bevel:.008,holes:[[.088,.0,.79]]});rg.plate(cut,circ,.02,0,0,.26,{bevel:.001,holes:[[.088,0,.79]]});rg.box(frame,1.0,.14,.9,0,-1.05,0,{r:.03});rg.box(frame,.3,.24,.5,0,-.93,0,{r:.03});
   const hole=s.part('exhHole');hole.group.userData.keep=true;H.hole=hole.group;const f=(7.6/12*6.1-3.0)/1.1;hole.cyl(['paint',{color:'#060505'}],.075,.02,.3+Math.sin(f)*(1.1+.425),.4+1.5+Math.cos(f)*(1.1+.425),0,{seg:14,rot:[0,0,-f]});
  }
  { // ---- pressure check of the muffler
   const s=station('leakSet',.2,0,0),q=s.at(0,1.35,-.7);q.group.userData.keep=true;q.group.scale.setScalar(.31);const m=q.part('exhBare');muffler(m,false);m.cyl(ss,1.25,1.6,1.2,-3.1,0,{seg:36});m.ring(hot,1.25,.08,1.2,-2.55,0,{thin:6});
   for(const x of [-8.3,8.3]){const g=q.part('exhPlug'+(x>0?'R':'L'),x,0,0);g.cyl(black,1.34,.9,0,0,0,{rot:OUT,seg:36,bevel:.1});g.cyl(steel,.22,1.5,x>0?.5:-.5,0,0,{rot:OUT,seg:12});g.box(steel,.24,1.5,.3,x>0?1.1:-1.1,0,0,{r:.06})}
   for(const x of [-4.8,5])q.box(['wood',{color:'#b98a55'}],1.4,1.8,4.6,x,-3.35,0,{r:.12});
   const wc=q.part('exhWeldCrack');crack(wc,(u,w)=>{const f=(-4+52*u)*D;return[6.62+w*.4,Math.sin(f)*2.55,Math.cos(f)*2.55]},.045,11);wc.group.userData.keep=true;
   const bb=q.at();bb.group.userData.keep=true;H.foam=[];const bm=['glass',{color:'#f3fbff',clear:.62,rough:.08}];for(let i=0;i<34;i++){const f=(-6+56*((i*.618)%1))*D,b=bb.ball(bm,.24+.3*((i*.37)%1),6.68+.5*(((i*.77)%1)-.4),Math.sin(f)*(2.72+.25*((i*.53)%1)),Math.cos(f)*(2.72+.25*((i*.53)%1)),{seg:14});b.userData.keep=true;b.raycast=()=>{};H.foam.push(b)}
   const bt=s.part('exhBottle',-1.7,0,1.7,[0,.5,0]);bt.lathe(['glass',{color:'#dff1fa',clear:.6}],[[0,1.25],[.14,1.25],[.16,1.05,.05],[.42,.85,.2],[.44,.05,.08],[0,.02]],0,0,0,{seg:36});bt.box(['plastic',{color:'#d8492f'}],.62,.2,.2,.12,1.4,0,{r:.05});bt.box(['plastic',{color:'#d8492f'}],.08,.36,.12,.28,1.2,0,{r:.03,rot:[0,0,.35]});bt.cyl(['plastic',{color:'#eeeeee'}],.15,.14,0,1.28,0,{seg:24});plate(bt,['SOAP','WATER'],.5,.42,0,.5,.45);
   const rgk=s.part('exhRegulator',1.6,.95,1.3);rgk.cyl(brass,.32,.42,0,0,0,{seg:36,bevel:.04});rgk.cyl(brass,.36,.12,0,.2,0,{seg:36});rgk.cyl(dark,.09,1.7,-.1,-.15,0,{rot:OUT,seg:16});rgk.cyl(steel,.1,.75,0,-.55,-.05,{seg:16});rgk.cyl(frame,.5,.1,0,-.9,-.05,{seg:36});rgk.cyl(black,.12,.6,1.0,-.15,0,{rot:OUT,seg:18});rgk.tube(black,[[1.2,-.15,0],[2.2,-.15,.1],[2.5,-.8,.4],[3.2,-.88,.9]],.09,{soft:true,seg:12});
   rgk.cyl(steel,.5,.18,-1.05,.35,.05,{axis:'z',seg:52,bevel:.03});rgk.cyl(brass,.08,.42,-1.0,-.0,0,{seg:14});H.gauge=live(512,512,(g,w,h,q)=>{g.clearRect(0,0,w,h);dial(g,w/2,h/2,w*.48,{lo:0,hi:10,step:1,v:q.psi||0,name:'PRESSURE',unit:'psi'})});rgk.add(new T.CircleGeometry(.46,48),H.gauge.m,-1.05,.35,.145);
   const kn=s.part('exhKnob',1.6,1.42,1.3);kn.group.userData.keep=true;kn.lathe(['plastic',{color:'#1d2226'}],[[0,.22],[.22,.22,.04],[.26,.1],[.24,-.18],[0,-.18]],0,0,0,{seg:40});for(let i=0;i<14;i++){const f=i/14*2*PI;kn.box(['plastic',{color:'#1d2226'}],.05,.3,.05,Math.sin(f)*.25,.0,Math.cos(f)*.25,{r:.02,rot:[0,f,0]})}kn.box(['paint',{color:'#ffd21f'}],.05,.02,.18,0,.225,.1,{r:.005});
   s.tube(black,[[.5,.8,1.3],[.1,.75,1.2],[-.2,.2,.8],[.35,.12,0],[.37,.32,-.7]],.07,{soft:true,seg:12,steps:40});
   H.press=v=>{H.psi=v;H.gauge.set({psi:v});const a=clamp((v-.5)/1.5,0,1);H.foam.forEach((b,i)=>{const on=clamp(a*1.5-((i*.29)%1)*.5,0,1)*(v>5?1.25:1);b.visible=on>.02;b.scale.setScalar(Math.max(.01,on))});shade()};
  }
  { // ---- one joint, new and old hardware
   const s=station('jointSet',.2,0,0),b=s.part('exhPort',-.4,0,-1.15);b.box(cast,2.6,.8,1.9,0,.4,0,{r:.08});for(let i=0;i<4;i++)b.box(cast,2.9,.06,2.2,0,.12+i*.17,0,{r:.02});b.cyl(cast,.72,.12,0,.84,0,{seg:44});b.cyl(['rubber',{color:'#050505'}],.44,.02,0,.905,0,{seg:40});for(const x of [-.72,.72]){b.cyl(steel,.085,.95,x,1.25,0,{seg:18});for(let i=0;i<9;i++)b.ring(steel,.085,.012,x,1.3+i*.045,0,{thin:4,seg:16})}
   const gask=(q,m,worn)=>{const o=[[-1.02,-.2,.14],[-.42,-.62,.3],[.42,-.62,.3],[1.02,-.2,.14],[1.02,.2,.14],[.42,.62,.3],[-.42,.62,.3],[-1.02,.2,.14]];q.plate(m,o,.06,0,0,0,{rot:[-PI/2,0,0],bevel:.012,holes:[[0,0,.46],[-.72,0,.11],[.72,0,.11]]});q.sleeve(m,.56,.09,.1,0,0,0,{seg:44});if(worn){for(const [x,z,r] of [[.52,.12,.16],[-.4,-.3,.13],[.1,.48,.12]])q.cyl(soot,r,.1,x,0,z,{seg:14});q.box(soot,.3,.1,.14,.42,.0,.3,{r:.02,rot:[0,.5,0]})}};
   const g1=s.part('exhGasketNew',-2.1,.1,1.2);gask(g1,['copper',{color:'#d08d62',rough:.22}]);const g2=s.part('exhGasketOld',.05,.1,1.55);gask(g2,['steel',{color:'#4c4038',rough:.85}],true);
   const fl=s.part('exhFlange',2.2,.12,-.7);fl.plate(hot,[[-1.02,-.2,.14],[-.42,-.62,.3],[.42,-.62,.3],[1.02,-.2,.14],[1.02,.2,.14],[.42,.62,.3],[-.42,.62,.3],[-1.02,.2,.14]],.16,0,0,0,{rot:[-PI/2,0,0],bevel:.02,holes:[[0,0,.4],[-.72,0,.11],[.72,0,.11]]});fl.tube(ss,[[0,0,0],[0,1.3,0],[.95,2.1,0]],.46,{bend:.8,seg:32,caps:false});fl.ring(hot,.47,.05,0,.12,0,{thin:6});
   const nuts=(n,x,z,f)=>{const p=s.part(n,x,.16,z),o=[];p.group.userData.keep=true;for(const e of [-1,1]){const q=p.at(e*.34,0,0);q.group.userData.keep=true;f(q);o.push(q.group)}return{g:p.group,o}};
   const nb=nuts('exhNutBrass',1.75,1.6,q=>{q.cyl(brass,.2,.26,0,0,0,{seg:6,bevel:.02});q.cyl(brass,.21,.05,0,-.13,0,{seg:28});q.cyl(['paint',{color:'#1c1710'}],.088,.275,0,0,0,{seg:18})}),nn=nuts('exhNutNylon',3.0,1.6,q=>{q.cyl(['galv',{color:'#d3dadd'}],.2,.2,0,-.03,0,{seg:6,bevel:.02});q.cyl(['galv',{color:'#d3dadd'}],.17,.1,0,.11,0,{seg:28});q.sleeve(['plastic',{color:'#2d63c8'}],.145,.12,.06,0,.12,0,{seg:28});q.cyl(['paint',{color:'#1c1710'}],.082,.24,0,0,0,{seg:18})});
   for(const g of [g1,g2,fl])g.group.userData.keep=true;H.j={gasket:g1.group,flange:fl.group,nuts:nb,nylon:nn};H.jHome=[g1.group,g2.group,fl.group,nb.g,nn.g].map(g=>[g,g.position.clone()]);H.nutHome=nb.o.map(g=>g.position.clone());
  }
  { // ---- the turbocharger with its pipes
   const E=big('turboSet',.262,-.1,-.2),C=9.2,Z=5;
   const mani=E.part('exhManifold');mani.tube(ss,[[-14.6,C-3.4,Z],[-1.95,C-3.4,Z],[-1.95,C-3.4,.2]],1.12,{bend:2,seg:26});mani.ring(hot,1.2,.14,-14.4,C-3.4,Z,{rot:OUT,thin:8});mani.ring(hot,1.2,.12,-1.95,C-3.4,1.5,{axis:'z',thin:8});
   const hs=E.part('exhTurbHouse',0,C,0),sc=(x,R,a0,a1,r0,r1,n=30)=>{const p=[];for(let i=0;i<=n;i++){const f=mix(a0,a1,i/n)*D;p.push([x,Math.sin(f)*R,Math.cos(f)*R])}const L=Math.abs(a1-a0)*D*R;return[p,d=>mix(r0,r1,clamp(d/L,0,1))]};
   {const [p,r]=sc(-1.95,3.35,-88,-290,1.12,.5);hs.tube(iron,p,r,{soft:true,steps:46,seg:18});const [p2,r2]=sc(-1.95,3.35,-20,-90,.45,1.05,12);hs.tube(iron,p2,r2,{soft:true,steps:18,seg:18});
    open(hs,iron,[[3.2,-2.2],[3.2,-2.7],[2.5,-3.3],[1.75,-4.0],[1.75,-5.4],[1.5,-5.4],[1.5,-3.6],[1.58,-3.0],[1.8,-2.5],[2.12,-2.2]].reverse());open(hs,iron,[[3.2,-1.35],[3.2,-1.65],[.75,-1.65],[.75,-1.35]]);}
   const ch=E.part('exhCompHouse',0,C,0);{const [p,r]=sc(1.95,3.4,-20,-180,.5,1.05);ch.tube(cast,p,r,{soft:true,steps:40,seg:18});const [p2,r2]=sc(1.95,3.4,-180,-290,.5,.42,16);ch.tube(cast,p2,r2,{soft:true,steps:22,seg:18});open(ch,cast,[[2.0,6.3],[1.7,5.7],[1.7,4.1],[2.5,3.3],[3.2,2.7],[3.2,2.2],[2.12,2.2],[1.8,2.55],[1.55,3.1],[1.5,3.7],[1.5,5.7],[1.85,6.3]]);open(ch,cast,[[3.2,1.65],[3.2,1.35],[.75,1.35],[.75,1.65]]);}
   const ctr=E.part('exhCenter',0,C,0);open(ctr,['steel',{color:'#59636a',rough:.6}],[[1.5,1.35],[1.25,.9],[1.25,-.9],[1.5,-1.35],[.42,-1.35],[.42,1.35]]);for(const x of [.75,-.75])open(ctr,brass,[[.42,x+.32],[.42,x-.32],[.3,x-.32],[.3,x+.32]],{red:false});ctr.cyl(steel,.36,1.0,0,1.65,-.2,{seg:6});ctr.cyl(steel,.4,1.0,0,-1.6,-.2,{seg:6});
   const ol=E.part('exhOilLine');ol.tube(['foil',{color:'#a9b2b8'}],[[0,C+2.1,-.2],[0,C+4.0,-.6],[-2,C+6.0,-3.5]],.26,{soft:true,seg:12});ol.tube(['foil',{color:'#a9b2b8'}],[[0,C-2.0,-.2],[0,C-5,-.6],[1.0,1.0,-2.5]],.34,{soft:true,seg:12});
   const spin=(n,f)=>{const p=E.part(n,0,C,0);p.group.userData.keep=true;f(p);return p.group};
   H.turb=spin('exhTurbine',p=>wheel(p.at(-1.7,0,0,[0,0,PI/2]),{R:2,h:1.75,n:11,m:['steel',{color:'#a5846a',rough:.4}],twist:-.75,eye:.72,back:.42}));
   H.comp=spin('exhCompressor',p=>wheel(p.at(1.7,0,0,OUT),{R:2,h:1.85,n:12,split:true,m:['aluminum',{color:'#dfe4e7',rough:.24}],twist:.85,eye:.7,back:.32,sweep:-.25}));
   H.shaft=spin('exhShaft',p=>{p.cyl(['steel',{color:'#dfe5e9',rough:.12}],.29,3.4,0,0,0,{rot:OUT,seg:28});p.box(['paint',{color:'#ffd21f'}],.5,.03,.12,0,.285,0,{r:.01})});
   // tailpipe and the way around the turbine
   const tl=E.part('exhTurboTail');tl.tube(ss,[[-5.3,C,0],[-7.2,C,0],[-9.2,C+3.0,0],[-14.6,C+3.0,0]],1.5,{bend:1.8,seg:28,caps:false});tl.tube(soot,[[-5.3,C,0],[-7.2,C,0],[-9.2,C+3.0,0],[-14.5,C+3.0,0]],1.38,{bend:1.8,seg:20});tl.ring(hot,1.62,.16,-5.5,C,0,{rot:OUT,thin:8});
   const by=E.part('exhBypass',-9.6,0,0);by.cyl(ss,1.05,1.3,0,C-2.5,Z,{seg:32});by.tube(ss,[[0,C+1.7,Z],[0,C+3.0,Z-1],[0,C+3.0,.8]],1.05,{bend:1.0,seg:26});{const w=(a,b)=>{by.lathe(ss,[[1.05,b],[1.05,a],[.93,a],[.93,b],[1.05,b]],0,0,Z,{from:PI*.32,arc:PI*1.36,seg:44});for(const f of [PI*.32,PI*1.68])by.add(form.section([[1.05,b],[1.05,a],[.93,a],[.93,b]],f),cut,0,0,Z).castShadow=false};w(C-1.9,C+1.75)}for(const y of [C-1.9,C+1.72])by.ring(hot,1.07,.1,0,y,Z,{thin:8});
   const gt=E.part('exhGate',-9.6,C-.1,Z);gt.group.userData.keep=true;H.gateG=gt.group;gt.cyl(['steel',{color:'#d7a24a',rough:.3}],.9,.12,0,0,0,{seg:40});gt.cyl(steel,.13,3.4,-.7,0,0,{rot:OUT,seg:14});gt.box(steel,.24,.4,1.5,-2.3,0,-.6,{r:.08});gt.cyl(steel,.14,.5,-2.3,0,-1.15,{rot:OUT,seg:12});
   const ac=E.part('exhActuator',-11.9,C+4.6,Z);ac.cyl(cast,1.0,2.8,0,0,-1.0,{seg:36,bevel:.12});ac.cyl(cast,1.2,.3,0,-1.3,-1.0,{seg:36});ac.cyl(steel,.28,.5,0,1.6,-1.0,{seg:6});ac.box(steel,.5,.4,3.2,1.6,-1.2,-2.4,{r:.08});const rd=E.part('exhRod',-11.9,0,Z-1.0);rd.group.userData.keep=true;H.rod=rd.group;rd.cyl(steel,.16,4.4,0,2.35,0,{seg:14});rd.cyl(steel,.3,.4,0,0,0,{rot:OUT,seg:16});
   const ct=E.part('exhControl',6.6,C+6.6,-3.4);ct.cyl(cast,1.05,1.7,0,.9,0,{seg:36,bevel:.12});ct.cyl(cast,1.3,.3,0,0,0,{seg:36});ct.tube(['copper'],[[-.4,1.9,0],[-.6,3.0,.6],[-10,3.2,3.5],[-18.5,1.7,7.2],[-18.5,.0,7.4]],.17,{bend:1.0,seg:10});
   const cp=E.part('exhBoostPipe');cp.tube(alu,[[1.95,C,-3.4],[1.95,C+6.0,-3.4],[8.4,C+6.0,-3.4],[8.4,C+3.6,-3.2]],1.02,{bend:1.6,seg:26});
   const ic=E.part('exhCooler',11.0,C+1.2,-3.0);ic.box(alu,5.0,.35,2.4,0,2.45,0,{r:.08});ic.box(alu,5.0,.35,2.4,0,-2.45,0,{r:.08});for(const x of [-2.75,2.75])ic.box(alu,.8,5.3,2.6,x,0,0,{r:.25});for(let i=0;i<9;i++)ic.box(alu,4.8,.12,2.2,0,-2.0+i*.5,0,{r:.03});{const L=[];for(let j=0;j<8;j++)for(let i=0;i<26;i++)L.push([-2.3+i*.184,-1.75+j*.5,.0,0,0,i%2?.32:-.32]);ic.many(['aluminum',{color:'#aeb6bb'}],new T.BoxGeometry(.035,.42,2.1),L)}
   const ip=E.part('exhIntake');ip.tube(alu,[[14.0,C-.2,-3.0],[15.4,C-.2,-3.0],[15.4,3.6,-3.0],[15.4,3.2,1.6]],1.0,{bend:1.5,seg:26});ip.ring(steel,1.05,.14,15.4,3.2,1.6,{axis:'z',thin:8});
   for(const [x,z,h] of [[-13,Z,4.4],[-4.5,Z,4.4],[0,-2.4,7.4],[11,-3,6.4],[-13.4,0,10.2]]){E.box(frame,.5,h,.5,x,h/2,z,{r:.06});E.box(frame,2.4,.3,1.8,x,.15,z,{r:.06})}
   H.gateTo=g=>{H.gate=g;const a=(1-g)*85*D;H.gateG.rotation.x=a;H.rod.position.y=C-.1+1.15*Math.sin(a);shade()};H.whirl=r=>{H.turb.rotation.x=H.comp.rotation.x=H.shaft.rotation.x=r};
   H.fA=flow(E,[[-16,C-3.4,Z],[-10,C-3.4,Z],[-3.4,C-3.4,Z],[-1.95,C-3.4,3.4],[-1.95,C-3.2,0],[-1.95,C-1.0,-3.2],[-1.95,C+1.6,-2.9],[-1.95,C+2.6,-.6],[-2.4,C+1.2,.6],[-4,C,.2],[-7,C,0],[-9.2,C+3,0],[-17,C+3,0]],34,'#ff8a2a',.34);
   H.fB=flow(E,[[-16,C-3.4,Z],[-10.4,C-3.4,Z],[-9.6,C-2.4,Z],[-9.6,C+1.4,Z],[-9.6,C+2.9,3.4],[-9.8,C+3,.6],[-12,C+3,0],[-17,C+3,0]],20,'#ff8a2a',.34);
   H.fC=flow(E,[[8.6,C,.4],[5.6,C,0],[3.2,C+.6,.6],[2,C+2.2,0],[1.95,C-1.5,-3.1],[1.95,C+1,-3.4],[1.95,C+5.6,-3.4],[4,C+6,-3.4],[7.8,C+6,-3.4],[8.4,C+3.6,-3.2]],28,'#4fb4f0',.32);
   H.fD=flow(E,[[8.4,C+3.4,-3.1],[8.6,C+1,-2.8],[11,C+1,-1.6],[14,C-.2,-3],[15.4,C-.8,-3],[15.4,4,-3],[15.4,3.2,1.6],[15.4,3.2,4.6]],16,'#7fd0ff',.32);
  }
  { // ---- three compressor ends
   const s=station('inspectSet',.3,0,-.3),one=(n,x,l,o)=>{const p=s.part(n,x,1.6,0);p.group.scale.setScalar(.82);const q=p.at(0,0,0,[PI/2,0,0]);q.group.userData.keep=true;q.lathe(cast,[[1.02,.98],[1.12,1.02],[1.2,.9],[1.0,.62],[1.05,.45],[1.3,.2],[1.3,-.35],[0,-.4],[0,-.3],[1.12,-.3],[1.12,.12],[1.0,.2],[.78,.42],[.75,.5],[.88,.72],[1.02,.98]],0,0,0,{seg:72});
     const pts=[];for(let i=0;i<=40;i++){const f=(-95+290*i/40)*D;pts.push([Math.sin(f)*1.36,Math.cos(f)*1.36,-.12])}p.tube(cast,pts,d=>mix(.24,.42,clamp(d/6.9,0,1)),{soft:true,steps:60,seg:18});
     const w=p.at(0,0,-.2,[PI/2,0,0]);w.group.userData.keep=true;w.group.scale.setScalar(.5);wheel(w,{R:2,h:1.55,n:12,split:true,m:['aluminum',{color:'#c9cfd3',rough:.46}],twist:.85,eye:.72,back:.32,sweep:-.25,...o.wheel});
     p.cyl(frame,1.0,.14,0,-1.88,-.1,{seg:48});p.box(frame,.5,.6,.4,0,-1.6,-.2,{r:.05});plate(p,l,.5,.42,0,-1.66,.95,{rot:[-.5,0,0]});p.box(frame,.6,.22,.34,0,-1.86,.9,{r:.03});return{p,q,w}};
   const bad=b=>b===2||b===4||b===6||b===10,a=one('exhEndA',-2.65,'A',{wheel:{bend:(b,u,v)=>bad(b)&&u<.5?-.34*v*v*(1-u*2):0,keep:(b,u,v)=>!(bad(b)&&u<.36&&v>.66+.1*Math.sin(b*3+u*20))}});
   {const band=[];for(const [r,y] of [[.794,.575],[.827,.63]])band.push([r-.006,y]);a.q.lathe(['paint',{color:'#33302c',side:T.DoubleSide,rough:.7}],band.concat([[.826,.634],[.793,.579],band[0]]),0,0,0,{seg:72})}
   for(let i=0;i<40;i++){const f=i/40*2*PI+.4*((i*.37)%1),z=.572+.01*(i%6),r=.74+(z-.5)*.59-.006,L=.25+.35*((i*.61)%1),pt=[];for(let j=0;j<=6;j++){const h=f+L*(j/6);pt.push([Math.sin(h)*r,Math.cos(h)*r,z])}a.p.tube(i%4?['chrome',{color:'#ffffff',rough:.12}]:['paint',{color:'#1b1d1f'}],pt,.009,{bend:.001,seg:5})}
   const b=one('exhEndB',0,'B',{}),oil=['glass',{color:'#5a2f08',clear:.86,rough:.03}];b.p.add(skinOf(20,8,(u,v)=>{const f=(130+100*u)*D,r=mix(.755,1.0,v);return[Math.sin(f)*r,Math.cos(f)*r+.03,.515+.46*v]}),[oil[0],{...oil[1],side:T.DoubleSide}]);for(const [x,l,r] of [[-.12,.55,.05],[.1,.85,.06],[.3,.4,.04]]){b.p.tube(oil,[[x,-1.08,.95],[x,-1.2,.96],[x+.01,-1.2-l*.5,.62],[x,-1.25-l*.6,.5]],r,{soft:true,seg:10});}b.p.lathe(oil,[[0,.03],[.5,.02],[.56,0],[0,0]],.05,-1.8,.45,{seg:36});
   one('exhEndC',2.65,'C',{});
  }
  { // ---- two reversers
   const E=big('reverserSet',.31,-1.45,-.3),C=6.6,Q=E.part('exhFixed',0,C,0);
   const RW={from:52*D,arc:236*D};open(Q,white,[[4.6,-1.05],[4.72,-3.4],[4.5,-6.2],[4.1,-7.1],[3.85,-6.9],[3.9,-3],[3.8,-1.05]],RW);
   Q.group.userData.keep=true;
   const core=E.part('exhCore',0,C,0);{const w=wall([[1.2,6.6],[1.75,5],[2.35,2],[2.5,-1],[2.2,-4.2]],.14);spun(core,['steel',{color:'#a9b2b8',rough:.36}],w.concat([w[0]]))}core.ring(hot,1.2,.06,6.6,0,0,{rot:OUT,thin:6});core.lathe(hot,[[0,8.6],[.25,8.1],[.9,6],[1.0,4.6],[0,4.6]],0,0,0,{seg:40,rot:OUT});core.cyl(dark,1.0,8,.6,0,0,{rot:OUT,seg:36});
   const fan=E.part('exhFan',-5.3,C,0);fan.group.userData.keep=true;H.fan=fan.group;fan.lathe(['paint',{color:'#30383e'}],[[0,1.9],[.55,1.4,.3],[1.15,.1],[1.15,-1.0],[0,-1.0]],0,0,0,{seg:40,rot:[0,0,PI/2]});const n=20;for(let b=0;b<n;b++)fan.add(skinOf(6,10,(u,v)=>{const r=mix(1.05,3.8,v),c=mix(.9,1.25,v),a=mix(.35,1.05,v),t=(u-.5)*c,f=b/n*2*PI+Math.sin(a)*t/r;return[-Math.cos(a)*t*-1,Math.sin(f)*r,Math.cos(f)*r]}),['steel',{color:'#8e9aa3',rough:.26,side:T.DoubleSide}]);
   const cs=E.part('exhCascade',0,C,0);for(let i=0;i<8;i++){const x=-.75+i*.36,L=[[4.4,x-.3],[4.28,x-.26],[4.12,x-.13],[3.98,x+.08]],q=L.concat(L.slice().reverse().map(([r,y])=>[r,y-.06]));cs.lathe(['aluminum',{color:'#d9b85a',rough:.34,side:T.DoubleSide}],q.concat([q[0]]),0,0,0,{...RW,seg:64,rot:OUT})}for(let i=0;i<=9;i++){const th=-(RW.from+RW.arc*i/9);cs.box(['aluminum',{color:'#c9a94c'}],3.1,.44,.12,.5,Math.sin(th)*4.18,Math.cos(th)*4.18,{r:.02,rot:[PI/2-th,0,0]})}
   const sl=E.part('exhSleeve',0,C,0);sl.group.userData.keep=true;H.sleeve=sl.group;open(sl,['powder',{color:'#c9d6de'}],wall([[3.2,5.4],[4.1,2.9],[4.6,-1.0]],.12),RW);open(sl,['powder',{color:'#aebcc5'}],wall([[3.12,5.4],[3.55,3.2],[3.82,.7]],.1),RW);sl.lathe(['paint',{color:'#b8322a'}],[[4.63,-.78],[4.62,-1.0],[4.6,-1.0],[4.6,-.78],[4.63,-.78]],0,0,0,{...RW,seg:64,rot:OUT});
   const dr=E.part('exhDoors',0,C,0);dr.group.userData.keep=true;H.doorsG=dr.group;H.doors=[];for(let i=0;i<7;i++){const th=-(RW.from+RW.arc*(i+.5)/7),g=dr.at(0,0,0,[PI/2-th,0,0]);g.group.userData.keep=true;const h=g.at(-.8,3.74,0);h.group.userData.keep=true;H.doors.push(h.group);h.plate(['paint',{color:'#3d7fa8'}],[[0,-1.15,.1],[1.5,-.8,.15],[1.5,.8,.15],[0,1.15,.1]],.09,0,0,0,{rot:[PI/2,0,0],bevel:.02});h.cyl(steel,.07,1.6,0,.04,0,{axis:'z',seg:12})}
   const st=E.part('exhStand');for(const x of [-3.6,3.0]){st.box(frame,.8,2.4,4.6,x,1.2,-.4,{r:.1});st.box(frame,1.4,.4,6.4,x,.2,-.4,{r:.1})}st.box(frame,7,.4,.8,-.3,.2,-.4,{r:.08});
   // the lock: a lug on the fixed cowl reaches over the sleeve
   const lg=E.part('exhLug',-.65,C+4.86,0);lg.box(steel,1.7,.26,1.0,-.1,0,0,{r:.06});for(const x of [-.65])for(const z of [-.28,.28])lg.cyl(dark,.13,.14,x,.18,z,{seg:6});lg.sleeve(brass,.26,.16,.12,.4,.16,0,{seg:28});
   const pin=q=>{q.cyl(steel,.13,1.3,0,-.35,0,{seg:18});q.ring(steel,.34,.07,0,.6,0,{axis:'z',thin:8,seg:28});q.cyl(steel,.24,.1,0,.28,0,{seg:22});const m=Rig.print(300,1000,(g,w,h)=>{g.fillStyle='#d3221c';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(PI/2);text(g,'REMOVE BEFORE',0,-52,92,'#fff',{a:'center',w:800});text(g,'FLIGHT',0,58,92,'#fff',{a:'center',w:800});g.restore()},{side:T.DoubleSide});q.print(m,.9,3.0,.0,-1.35,1.1,[-.12,0,0]);q.print(m,.9,3.0,.0,-1.35,1.08,[.12,PI,0]);q.tube(['cloth',{color:'#d3221c'}],[[0,.4,.1],[0,.45,.7],[0,.15,1.0]],.06,{soft:true,seg:8})};
   const pi=E.part('exhPinIn',-.25,C+5.1,0);pi.group.userData.keep=true;H.pinIn=pi.group;pin(pi);
   const s2=S.reverserSet,lp=k.part('exhPin');lp.group.userData.keep=true;H.pin=lp.group;pin(lp.at());lp.group.scale.setScalar(.31);const W=(x,y,z)=>V(-1.45+x*.31,TOP+.04+(y)*.31,-.3+z*.31);H.pinHome=[1.6,2.75,1.9];H.pinSpots={lock:W(-.25,C+5.1,0),blade:W(-5.6,C+1.4,2.6),nozzle:W(7.4,C+.6,.9)};
   // the control box with its lever
   const cb=E.part('exhBox',2.0,.0,7.0);cb.box(['powder',{color:'#2c353b'}],4.6,1.5,2.0,0,.75,0,{r:.15});plate(cb,['REVERSER','STOW    DEPLOY'],3.9,1.05,0,.78,1.02,{bg:'#1b2226',c:'#e8eef0'});const lv=cb.at(0,1.4,0);lv.group.userData.keep=true;H.revLever=lv.group;lv.cyl(steel,.13,1.7,0,.8,0,{seg:14});lv.ball(['plastic',{color:'#c33025'}],.32,0,1.75,0,{seg:18});
   H.rev=t=>{H.sleeve.position.x=3*t;H.doors.forEach(d=>{d.position.x=-.8+3*t;d.rotation.z=-smooth(clamp((t-.25)/.75,0,1))*82*D});if(H.cl)H.cl.forEach((g,i)=>{const e=i?-1:1,q=smooth(t);g.position.set(3.4*q,e*(1.75+.75*q),0);g.rotation.z=-e*53*D*q});shade()};
   H.out=flow(E,[[-9,C+3.0,1.2],[-5,C+3.0,1.2],[0,C+2.9,1.2],[3,C+2.75,1.1],[6,C+2.2,.9],[12,C+2.0,.8]],22,'#4fb4f0',.24);H.back=flow(E,[[-9,C+3.0,1.2],[-5,C+3.0,1.2],[-.5,C+3.0,1.2],[1.1,C+3.2,1.2],[1.0,C+4.1,1.5],[-.2,C+5.2,1.8],[-3,C+6.4,2.2],[-7,C+7.2,2.6]],24,'#4fb4f0',.24);
   // the clamshell
   const K=E.part('exhClam',14.6,C,0);K.lathe(hot,[[1.6,3.4],[1.75,.0],[1.75,-3.6],[1.6,-3.6],[1.6,0],[1.46,3.4],[1.6,3.4]],0,0,0,{seg:48,rot:OUT});K.cyl(soot,1.5,.1,2.4,0,0,{rot:OUT,seg:40});H.cl=[];for(const e of [1,-1]){const g=K.at(0,e*1.75,0);g.group.userData.keep=true;H.cl.push(g.group);g.lathe(['steel',{color:'#aeb8bf',rough:.3,side:T.DoubleSide}],[[1.95,2.7],[1.95,0],[1.82,0],[1.82,2.7],[1.95,2.7]],0,-e*1.75,0,{from:e>0?-PI+.18:.18,arc:PI-.36,seg:48,rot:OUT})}K.box(frame,.7,5,2.4,-1.8,-4.1,0,{r:.1});K.box(frame,3,.4,4.6,-1.8,-6.4,0,{r:.1});
   H.clamOut=flow(E,[[11,C,.3],[14,C,.3],[17.6,C,.3],[22,C,.3]],12,'#ff8a2a',.24);H.clamUp=flow(E,[[11,C,.3],[14,C,.3],[17.8,C+.4,.3],[18.6,C+1.4,.3],[17.6,C+3.0,.3],[15,C+4.4,.3]],12,'#ff8a2a',.24);H.clamDn=flow(E,[[11,C,.3],[14,C,.3],[17.8,C-.4,.3],[18.6,C-1.4,.3],[17.6,C-3.0,.3],[15,C-4.4,.3]],12,'#ff8a2a',.24);
  }
  { // ---- three pages of a record
   const s=station('logSet',.2,0,-.3),page=(n,x,l,rows)=>{const p=s.part(n,x,1.75,0,[-.22,0,0]);p.box(['paint',{color:'#2b4258'}],2.75,3.5,.08,0,0,-.06,{r:.04});p.print(Rig.print(1080,1380,(g,w,h)=>{g.fillStyle='#f8f5ea';g.fillRect(0,0,w,h);g.fillStyle='#2b4258';g.fillRect(0,0,w,128);text(g,'MAINTENANCE RECORD',40,66,60,'#fff',{w:800});text(g,l,w-46,68,96,'#ffd257',{a:'right',w:800});let y=210;for(const [t,o] of rows){if(o==='line'){g.strokeStyle='#8a939a';g.lineWidth=2;g.beginPath();g.moveTo(40,y-26);g.lineTo(w-40,y-26);g.stroke();y+=36;continue}if(o==='sign'){text(g,'Signature',44,y,46,'#5b6871',{w:700});if(t){g.strokeStyle='#1c3a8a';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(330,y+12);for(let i=1;i<=26;i++)g.lineTo(330+i*17,y+Math.sin(i*1.7+l.charCodeAt(0))*26*(1-i/40));g.stroke()}y+=92;continue}if(o==='key'){text(g,t[0],44,y,46,'#5b6871',{w:700});text(g,t[1],330,y,50,'#1c3a8a',{w:700});y+=92;continue}text(g,t,44,y,54,'#1c3a8a',{w:700});y+=76}text(g,'Designed by J. A. Orcutt   FORM H5-43',w/2,h-40,34,'#5b6871',{a:'center'})}),2.6,3.32,0,0,0);p.box(frame,1.4,.12,1.5,0,-1.74,-.35,{r:.03});p.box(frame,.14,2.6,.12,0,-.5,-.55,{r:.03,rot:[.32,0,0]})};
   page('exhLogA',-2.85,'A',[['Muffler was cracked.'],['Took it off and put on'],['a new one, new gaskets.'],['Looks good.'],['Ran engine, no leaks.'],['','line'],[['Date','Dec 14, 2026'],'key'],[1,'sign'],[['Certificate',''],'key'],[['Kind',''],'key']]);
   page('exhLogB',0,'B',[['Removed cracked muffler.'],['Installed new muffler'],['P/N H5-7810, new gaskets,'],['per training manual 78-10.'],['Leak check: no leaks.'],['','line'],[['Date','Dec 14, 2026'],'key'],[1,'sign'],[['Certificate','No. 0000000'],'key'],[['Kind','A&P mechanic'],'key']]);
   page('exhLogC',2.85,'C',[['Worked on the exhaust.'],['Fixed as needed.'],['Everything checked by'],['the night crew and found'],['to be OK.'],['','line'],[['Date','Dec 14, 2026'],'key'],[1,'sign'],[['Certificate','No. 0000000'],'key'],[['Kind','A&P mechanic'],'key']]);
  }
  { // ---- the screen on its post
   const m=part('exhScreen');m.group.userData.keep=true;H.mon=m.group;m.box(['powder',{color:'#2c353b'}],3.7,2.05,.18,0,0,0,{r:.08});H.scr=live(1100,600,show,{glow:.6});m.print(H.scr.m,3.5,1.9,0,0,.095);H.post=m.at();H.post.group.userData.keep=true;H.post.cyl(dark,.07,3.4,0,-2.6,-.1,{seg:18})}
 },{scale:1});
 H.group=out;H.attach=rig=>{rig.world.attach(H.pin)};
 /** All dots away. */
 const FLOWS=['gasL','gasR','cold','warm','leak','fA','fB','fC','fD','out','back','clamOut','clamUp','clamDn'];
 H.dots=(names,t=0)=>{for(const n of FLOWS){const on=names.includes(n);H[n].m.visible=on;if(on)H[n].at(t)}shade()};
 H.screen=(on,x=0,y=0,z=0,s=1)=>{H.mon.visible=!!on;if(on){H.mon.position.set(x,y,z);H.mon.scale.setScalar(s);H.mon.rotation.set(-.08,0,0)}};
 H.fly=(h,g,r)=>{H.alt=h;H.gateTo(g);H.mp=mp(h,g);H.scr.set({mode:'turbo',mp:H.mp,alt:h});if(r!==undefined)H.whirl(r)};
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.screen(false);H.dots([]);H.pin.visible=false;H.pinIn.visible=false;
  for(const c of H.cracks)c.visible=!!o.cracks;H.coG.visible=!!o.cracks;H.co.set({mode:'co',co:0});H.lever.rotation.x=.7;
  H.chalked.visible=false;H.two.visible=false;H.newCrack.visible=false;H.glowM.emissiveIntensity=0;for(const [n,x] of [['exhPencil',-2.0],['exhScribe',-.7],['exhChalk',.7],['exhCharcoal',2.0]]){const g=S.markSet.getObjectByName(n);g.position.set(x,.2,1.5);g.rotation.set(0,.35,0)}
  H.section.visible=false;H.hole.visible=false;for(const [g,p] of H.jHome){g.position.copy(p);g.rotation.set(0,0,0)}H.j.nuts.o.forEach((g,i)=>g.position.copy(H.nutHome[i]));
  H.walk(0);H.press(0);H.rev(o.rev||0);H.revLever.rotation.z=.5;H.fan.rotation.x=0;H.whirl(0);H.gateTo(.15);
  if(name==='turbo'&&o.screen){H.screen(true,o.at?.[0]??3.1,o.at?.[1]??7.55,-2.2,1.12);H.fly(o.alt||0,o.gate??.15)}
  if(name==='probe'){H.screen(true,2.75,4.6,-1.6,.82);H.walk(0)}
  if(name==='reverser'&&o.pin==='loose'){H.pin.visible=true;H.pin.position.set(...H.pinHome);H.pin.rotation.set(0,0,0)}
  shade();return H};
 return H};

const P={exhFirewall:['Firewall','A steel wall between engine and cabin.'],exhPlate:['Data plate','It names this training part.'],exhMonitor:['Cabin air monitor','It measures carbon monoxide in the cabin.'],exhScreen:['Screen','It shows what you measure.'],
 exhMuffler:['Muffler','A steel can with plates inside.'],exhTail:['Tailpipe','A steel pipe that ends below the cowling.'],exhShroud:['Heat shroud','A thin metal jacket around the muffler.'],exhColdHose:['Air hose with scoop','It takes in outside air.'],exhHotHose:['Air hose to the firewall','It ends at the cabin heat valve.'],exhValve:['Cabin heat valve','The pilot opens it from the cabin.'],
 exhCrackA:['Crack A','At the flange of a stack.'],exhCrackB:['Crack B','In the wall of the muffler.'],exhCrackC:['Crack C','Near the end of the tailpipe.'],
 exhJointA:['Joint A','Look at the color of the pipe.'],exhJointB:['Joint B','Look at the color of the pipe.'],exhJointC:['Joint C','Look at the color of the pipe.'],
 exhPipe:['Cracked pipe','A crack near the bend.'],exhPipeTwo:['Second pipe','It was marked in another shop.'],exhTray:['Tray','Four things from a toolbox.'],exhPencil:['Pencil','A common yellow pencil.'],exhScribe:['Zinc-plated scriber','A sharp point on a plated handle.'],exhChalk:['Chalk','A stick of white chalk.'],exhCharcoal:['Charcoal pencil','A soft black pencil.'],
 exhBend:['Pipe bend','Hot gas turns the corner here.'],exhProbe:['Pointed probe','An ice pick or an awl.'],exhSection:['Slice of the bend','The pipe, sawn through.'],exhHole:['Hole','The point went through.'],
 exhBare:['Muffler','Its heat shroud is off.'],exhPlugL:['Left plug','It closes the pipe.'],exhPlugR:['Right plug','It closes the pipe.'],exhWeldCrack:['Weld','It joins the end of the muffler to its side.'],exhBottle:['Soapy water','For looking for bubbles.'],exhRegulator:['Regulator','It lowers the pressure of the shop air.'],exhKnob:['Regulator knob','Turn it to set the pressure.'],
 exhPort:['Exhaust port','Part of a cylinder head, with two studs.'],exhGasketNew:['Gasket from a new package','Bright and flat.'],exhGasketOld:['Gasket that came off','Black and pressed flat.'],exhFlange:['Stack with its flange','A pipe with a flat foot.'],exhNutBrass:['Brass nuts','Yellow metal.'],exhNutNylon:['Lock nuts with a nylon ring','Plated steel with a blue ring.'],
 exhManifold:['Exhaust pipe','From the cylinders.'],exhTurbHouse:['Turbine housing','Cast iron in the shape of a snail.'],exhCompHouse:['Compressor housing','Cast aluminum in the shape of a snail.'],exhCenter:['Center housing','It holds two bearings.'],exhOilLine:['Oil lines','Engine oil goes in at the top and out at the bottom.'],exhTurbine:['Turbine wheel','A wheel of heat-resistant metal.'],exhCompressor:['Compressor wheel','A wheel of light metal.'],exhShaft:['Shaft','It floats in oil.'],exhTurboTail:['Tailpipe','It leads overboard.'],exhBypass:['Bypass pipe','It is cut open in front.'],exhGate:['Waste gate','A round plate on a shaft.'],exhActuator:['Actuator','Oil pressure moves a piston in it.'],exhRod:['Actuator rod','It moves the plate.'],exhControl:['Controller','It lets oil out of the actuator or holds it back.'],exhBoostPipe:['Air pipe','From the compressor.'],exhCooler:['Intercooler','A cooler with fins.'],exhIntake:['Pipe to the engine','It leads to the throttle.'],
 exhEndA:['Turbocharger A','Look at the wheel and the wall around it.'],exhEndB:['Turbocharger B','Look at the wheel and the wall around it.'],exhEndC:['Turbocharger C','Look at the wheel and the wall around it.'],
 exhFixed:['Front cowl','It does not move.'],exhCore:['Core cowl','The engine core is inside.'],exhFan:['Fan','It moves most of the air.'],exhCascade:['Cascade vanes','Rows of curved vanes.'],exhSleeve:['Sliding sleeve','The rear part of the cowl.'],exhDoors:['Blocker doors','Blue doors inside the fan duct.'],exhStand:['Stand','It holds the reverser.'],exhLug:['Lock lug','A steel lug with a hole.'],exhPin:['Lock pin','A steel pin with a red flag.'],exhPinIn:['Lock pin','It is in the lug.'],exhBox:['Reverser control','Stow or deploy.'],exhClam:['Clamshell reverser','Two doors around a tailpipe.'],
 exhLogA:['Entry A','A page of a record.'],exhLogB:['Entry B','A page of a record.'],exhLogC:['Entry C','A page of a record.']};
for(const [s,w] of [['L','Left'],['R','Right']]){P['exhHead'+s]=[w+' cylinder head','Part of the head, with two exhaust ports.'];P['exhStack'+s]=[w+' exhaust stacks','Two pipes, each bolted to an exhaust port.'];P['exhCollector'+s]=[w+' collector','It joins two stacks.'];P['exhSlip'+s]=[w+' slip joint','One pipe slides inside the other.']}
Object.assign(Rig.PARTS||(Rig.PARTS={}),P);
})();
