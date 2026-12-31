/* The piston engine bay: a flat four aircraft engine, cut open, whose parts really move together, and its pieces on the bench. For the lesson "Inside a piston engine".
   Rig.Gear.piston() gives back {group, scene(name,how), turn(degrees)}. Load rig/gear/kit.js first.

     engine   the cutaway engine on its stand. how: {at: crank angle, screen, spark, liquid}
     dyno     the same engine with a friction brake, an arm and a scale at its front end
     prop     the same engine on a floor stand, with its propeller and an ignition switch
     pieces   piston, pin, rod, crankshaft and camshaft on the bench
     damage   three pistons on the bench

   The engine is drawn in inches. x points out along a cylinder, y up, z to the rear of the engine, where the student stands.
   turn(a): a runs from 0 to 720. 0 is top center of No. 1 at the start of its power stroke. Everything that moves is worked out from that one number.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit,D=PI/180;
/** Numbers of this training engine. The real ones stand in the manual of the engine. Angles are degrees of crank travel. */
const F={bore:5,stroke:4,rod:6.5,sweep:78.5,space:11.2,order:[1,3,2,4],inOpen:20,inShut:60,exOpen:60,exShut:20,spark:25,arm:1.5,load:210};
Rig.Piston={F};
const mod=(a,n)=>((a%n)+n)%n;
/** How far a valve is open at one place in its cylinder's own cycle. 0 is top center at the start of power. */
const LIFT=.48,bump=(a,c)=>{let d=mod(a-c+360,720)-360;return Math.abs(d)>=130?0:LIFT*Math.pow((1+Math.cos(PI*d/130))/2,.55)},exLift=a=>bump(a,250),inLift=a=>bump(a,470);
/** No., place along the shaft, right bank or left, and when it fires. */
const CYL=[{n:1,z:5,right:true,off:0},{n:2,z:2.6,right:false,off:360},{n:3,z:-2.6,right:true,off:180},{n:4,z:-5,right:false,off:540}];
const alu=['aluminum',{color:'#c3c9cd',rough:.42}],cast=['aluminum',{color:'#9ca5aa',rough:.55}],grey=['powder',{color:'#66737b'}],steel=['steel',{color:'#b9c1c7',rough:.26}],dark=['steel',{color:'#56606a',rough:.42}],barrel=['steel',{color:'#6c757c',rough:.42}],bore=['steel',{color:'#cfd6da',rough:.16,side:T.DoubleSide}],cut=['paint',{color:'#c23a30',side:T.DoubleSide}],bronze=['brass',{color:'#c08a4a',rough:.36}],yellow=['powder',{color:'#d9a521'}],heat=['steel',{color:'#a3805f',rough:.38}],glow=(c,a)=>['glass',{color:c,clear:a,glow:c}];
const shade=()=>Rig.current?.rig.shade();
const OUT=[0,0,-PI/2],HALF={from:0,arc:PI,seg:44};
/** A half ring around a cylinder, cut open on top, with the cut painted red the way shops do it. pts runs around the outline. */
const half=(k,m,pts)=>{k.lathe(m,pts.concat([pts[0]]),0,0,0,{...HALF,rot:OUT});for(const a of [0,PI])k.add(form.section(pts,a),cut,0,0,0,OUT).castShadow=false};
const fins=(x0,x1,ri,rb,ro,step,th)=>{const p=[[ri,x0],[ri,x1],[rb,x1]];for(let x=x1-step*.45;x-th>x0;x-=step)p.push([rb,x],[ro,x-.01],[ro-.01,x-th],[rb,x-th]);p.push([rb,x0]);return p};
const stadium=(a,b,r,n=12)=>{const p=[];for(let i=0;i<=n;i++){const f=-PI/2+PI*i/n;p.push([b+Math.cos(f)*r,Math.sin(f)*r])}for(let i=0;i<=n;i++){const f=PI/2+PI*i/n;p.push([a+Math.cos(f)*r,Math.sin(f)*r])}return p};
const gearRing=(n,R,add,off=0)=>{const p=[];for(let i=0;i<n;i++)for(const [q,r] of [[-.3,-1.15],[-.15,1],[.15,1],[.3,-1.15]]){const f=(i+q+off)/n*2*PI;p.push([Math.cos(f)*(R+add*r),Math.sin(f)*(R+add*r)])}return p};
const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.45);l.forEach((t,i)=>text(g,t,W/2,s*(i+.75),s*(o.k||.62)*(i&&o.sub?.8:1),o.c||'#16212b',{a:'center',w:i&&o.sub?600:800}))}),w,h,x,y,z,o.rot);

/* ---------- the pieces, each in inches ---------- */
/** A piston with its pin at 0 and its crown at y = 2. gap: how much of the skirt is cut away. names: the rings can be pointed at. */
function piston(k,o={}){
 const sg=o.seg||72,r=2.47,g=2.28,c=o.color||['aluminum',{color:'#cdd3d6',rough:.3}],top=[[0,2],[r,2,.05],[r,1.78],[g,1.78],[g,1.62],[r,1.62],[r,1.44],[g,1.44],[g,1.28],[r,1.28],[r,1.08],[g,1.08],[g,.84],[r,.84],[r,.66],[2.15,.66],[2.15,1.6],[0,1.6]];
 if(o.top!==false)k.lathe(c,top,0,0,0,{seg:sg});else k.lathe(c,[[r-.32,1.62],[r-.32,1.63],[r,1.63],...top.slice(5,16),[2.15,1.62]],0,0,0,{seg:sg});
 const sk=[[2.2,-1.4],[2.2,.66],[r,.66],[r,-1.4,.04]],h=(o.gap||0)/2,a=-PI/2+h;k.lathe(o.skirt||c,sk.concat([sk[0]]),0,0,0,{from:a,arc:2*PI-2*h,seg:sg});if(h)for(const f of [a,-PI/2-h])k.add(form.section(sk,f),cut);
 for(const s of [1,-1])k.cyl(c,.95,1.0,0,0,s*1.72,{axis:'z',seg:32});
 if(!o.pin)for(const s of [1,-1]){k.ring(c,.66,.07,0,0,s*2.44,{axis:'z'});k.cyl(['paint',{color:'#15191c'}],.6,.02,0,0,s*2.475,{axis:'z',seg:32})}
 const R=(n,y,hh,m)=>{const q=o.names?k.part(n):k;q.lathe(m,[[g+.02,y-hh/2],[g+.02,y+hh/2],[r+.035,y+hh/2,.02],[r+.035,y-hh/2,.02],[g+.02,y-hh/2]],0,0,0,{seg:sg})};
 if(o.top!==false)R('piRingTop',1.7,.13,['chrome',{color:'#dfe4e8',rough:.16}]);R('piRingTwo',1.36,.13,['steel',{color:'#717a82',rough:.3}]);
 const q=o.names?k.part('piRingOil'):k;for(const y of [1.045,.875])q.lathe(['steel',{color:'#8d6f4d',rough:.34}],[[g+.02,y-.03],[g+.02,y+.03],[r+.035,y+.03],[r+.035,y-.03],[g+.02,y-.03]],0,0,0,{seg:sg});q.many(['steel',{color:'#6a543c',rough:.4}],new T.BoxGeometry(.1,.12,.05),Array.from({length:o.seg?28:44},(_,i)=>{const f=i/(o.seg?28:44)*2*PI;return[Math.sin(f)*r,.96,Math.cos(f)*r,0,f,0]}));
}
/** A connecting rod from the crankpin at 0 to the piston pin at x = 6.5. */
function rod(k){
 const m=['steel',{color:'#8e98a0',rough:.32}],L=F.rod,p=[];for(let i=0;i<=16;i++){const f=.42+(2*PI-.84)*i/16;p.push([Math.cos(f)*1.42,Math.sin(f)*1.42])}for(let i=0;i<=12;i++){const f=-2.65+5.3*i/12;p.push([L+Math.cos(f)*.92,Math.sin(f)*.92])}
 k.plate(m,p,.42,0,0,0,{holes:[[0,0,1.1],[L,0,.6]],bevel:.04});k.sleeve(m,1.42,.92,.3,0,0,0,{axis:'z',seg:44});k.sleeve(m,.92,.92,.3,L,0,0,{axis:'z',seg:36});k.sleeve(bronze,.64,.96,.07,L,0,0,{axis:'z',seg:36});k.sleeve(['lead',{color:'#a9b0b4'}],1.13,.94,.07,0,0,0,{axis:'z',seg:44});
 for(const s of [1,-1]){k.box(m,4.55,.14,.82,3.5,s*.44,0,{r:.05,rot:[0,0,-s*.033]});k.cyl(m,.27,1.5,.05,s*1.5,0,{axis:'x',seg:18});k.cyl(dark,.15,2.0,.05,s*1.5,0,{axis:'x',seg:14});k.cyl(dark,.25,.26,-.85,s*1.5,0,{axis:'x',seg:6});k.cyl(dark,.24,.2,.88,s*1.5,0,{axis:'x',seg:6})}
 k.box(['paint',{color:'#20262b'}],.035,.62,.94,0,1.4,0,{r:.005});k.box(['paint',{color:'#20262b'}],.035,.62,.94,0,-1.4,0,{r:.005});
}
/** The crankshaft: four throws, journals, flange at the front. Its axis is z. */
function crank(k,flange=true){
 const j=['steel',{color:'#d3d9dd',rough:.14}],b=['steel',{color:'#7b868e',rough:.4}];
 for(const [z,l] of [[7.55,2.4],[0,2.5],[-7.9,3.2]])k.cyl(j,1.15,l,0,0,z,{axis:'z',seg:44});
 CYL.forEach(c=>{const x=c.n===1||c.n===4?2:-2;k.cyl(j,1.06,1.8,x,0,c.z,{axis:'z',seg:44});k.cyl(['paint',{color:'#1b2024'}],.42,1.84,x,0,c.z,{axis:'z',seg:24})});
 const e=(z,s,t)=>k.plate(b,stadium(s>0?0:-2,s>0?2:0,1.34),t,0,0,z,{bevel:.09});e(6.1,1,.66);e(1.52,-1,.62);e(-1.52,-1,.62);e(-6.1,1,.66);
 for(const z of [3.8,-3.8])k.plate(b,stadium(-2,2,1.34),.72,0,0,z,{bevel:.09});
 k.plate(b,gearRing(16,1.333,.13),.7,0,0,8.95,{bevel:.03,holes:[[0,0,.4]]});k.cyl(dark,.36,.5,0,0,9.2,{axis:'z',seg:6});k.cyl(['paint',{color:'#ffd21f'}],.1,.04,0,1.02,9.31,{axis:'z',seg:16});
 if(flange){k.cyl(j,2.7,.42,0,0,-9.7,{axis:'z',seg:56,bevel:.05});for(let i=0;i<6;i++)k.cyl(dark,.24,.5,Math.cos(i*PI/3)*2.05,Math.sin(i*PI/3)*2.05,-9.75,{axis:'z',seg:18})}
}
const LOBE=c=>{const dir=c.right?0:PI;return{dir,at:(f,which)=>which(2*(dir-f)/D-c.off)}},LZ=c=>c.right?[c.z+1.2,c.z-.85]:[c.z-1.1,c.z+.9];   // where the lobes sit: intake, exhaust. They keep clear of each other
function cam(k,skip){
 const m=['steel',{color:'#aab3b9',rough:.24}],one=(q,c,i)=>{const L=LOBE(c),p=[];for(let s=0;s<96;s++){const f=s/96*2*PI,r=.6+L.at(f,i?exLift:inLift)*1.0;p.push([Math.cos(f)*r,Math.sin(f)*r])}q.plate(m,p,.52,0,0,LZ(c)[i],{bevel:.03})};
 k.cyl(['steel',{color:'#77828a',rough:.4}],.44,16.4,0,0,.6,{axis:'z',seg:28});for(const z of [7.3,0,-7.3])k.cyl(['steel',{color:'#d3d9dd',rough:.14}],.62,.9,0,0,z,{axis:'z',seg:32});
 CYL.forEach(c=>[0,1].forEach(i=>{if(skip&&c.n===1&&i===0)one(k.part('piLobe'),c,0);else one(k,c,i)}));
 const holes=[[0,0,.3]];for(let i=0;i<6;i++)holes.push([Math.cos(i*PI/3+PI/6)*1.55,Math.sin(i*PI/3+PI/6)*1.55,.56]);k.plate(['steel',{color:'#8b959d',rough:.34}],gearRing(32,2.667,.13,.5),.6,0,0,8.95,{bevel:.03,holes});k.cyl(dark,.4,.4,0,0,9.3,{axis:'z',seg:6});k.cyl(['paint',{color:'#ffd21f'}],.12,.04,0,-2.32,9.26,{axis:'z',seg:16});
}
/** A shielded aircraft spark plug. Its tip is at 0 and it stands along +y. */
function plug(k){k.cyl(steel,.05,.18,.0,.0,0,{seg:10});k.box(steel,.3,.05,.09,.1,-.1,0,{r:.01});k.cyl(['plastic',{color:'#efe9dc',rough:.3}],.13,.2,0,.1,0,{seg:16});k.cyl(steel,.34,.8,0,.52,0,{seg:18});for(let i=0;i<6;i++)k.ring(steel,.34,.03,0,.24+i*.11,0,{thin:4,seg:16});k.ring('copper',.44,.05,0,.95,0,{thin:6,seg:18});k.cyl(steel,.56,.5,0,1.24,0,{seg:6,bevel:.05,steps:1});k.cyl(steel,.38,.75,0,1.82,0,{seg:18});for(let i=0;i<4;i++)k.ring(steel,.38,.03,0,1.9+i*.09,0,{thin:4,seg:16})}
/** The same with its lead screwed on, and the lead cut short. */
function lead(k){k.cyl(bronze,.45,.42,0,2.3,0,{seg:6,bevel:.04});k.tube(['foil',{color:'#a9b2b8'}],[[0,2.5,0],[0,3.0,0],[.55,3.35,0]],.17,{soft:true,seg:8,steps:10})}

/** The screen. mode: press, volume, brake. */
const show=(g,W,H,q)=>{g.fillStyle='#070d12';g.fillRect(0,0,W,H);const c='#cfe0e8';
 if(q.mode==='press'){const s=q.spark||0,pk=40-s,X=d=>90+(d+120)/240*(W-140),Y=p=>H-95-p*(H-230),motored=d=>.3*Math.exp(-Math.pow(d/38,2)),P=d=>motored(d)+(d>-s?.72*clamp(1.12-Math.abs(pk-15)/70,.35,1)*(d<pk?Math.pow(Math.sin(PI/2*clamp((d+s)/(pk+s||1),0,1)),2):Math.exp(-(d-pk)/42)):0);
  text(g,'PRESSURE IN CYLINDER 1',34,46,36,'#7fd3ea',{w:800});g.strokeStyle='#ffd257';g.lineWidth=4;g.setLineDash([12,10]);g.beginPath();g.moveTo(X(0),82);g.lineTo(X(0),H-88);g.stroke();g.setLineDash([]);text(g,'TOP CENTER',X(0),H-62,28,'#ffd257',{a:'center'});text(g,'going up',X(-75),H-62,28,c,{a:'center',w:600});text(g,'going down',X(75),H-62,28,c,{a:'center',w:600});
  const bad=pk<0;g.lineWidth=8;g.strokeStyle=bad?'#ff5a4b':'#ff9d3c';g.beginPath();for(let d=-120;d<=120;d+=2)d===-120?g.moveTo(X(d),Y(P(d))):g.lineTo(X(d),Y(P(d)));g.stroke();
  g.fillStyle='#fff';g.beginPath();g.arc(X(-s),Y(P(-s)),12,0,7);g.fill();text(g,'spark',X(-s)-20,Y(P(-s))-30,28,'#fff',{a:'right'});text(g,'highest',X(pk)+(pk<8?-22:22),Y(P(pk))-22,28,bad?'#ff8a7d':'#ffc37a',{a:pk<8?'right':'left'})}
 else if(q.mode==='volume'){text(g,'SPACE IN ONE CYLINDER',34,46,36,'#7fd3ea',{w:800});const b=(y,v,n,col)=>{text(g,n,34,y-52,30,c);g.fillStyle='#1c2932';g.fillRect(34,y-28,W-300,62);g.fillStyle=col;g.fillRect(34,y-28,(W-300)*v/100,62);text(g,v.toFixed(1),W-34,y+4,54,'#fff',{a:'right',w:800})};b(180,q.space+F.sweep,'Piston at the bottom, cubic inches','#4fb4f0');b(350,q.space,'Piston at the top, cubic inches','#ff8a3a');text(g,q.say||'bottom ÷ top = ?',W/2,H-62,q.say?64:48,q.say?'#7ff0a8':'#ffd257',{a:'center',w:800})}
 else if(q.mode==='brake'){text(g,'BRAKE TEST',34,46,36,'#7fd3ea',{w:800});const b=(y,n,v,u,col)=>{text(g,n,34,y,38,c,{w:600});text(g,v,W-190,y,62,col||'#fff',{a:'right',w:800});text(g,u,W-172,y,34,c,{w:600})};b(130,'Scale',String(F.load),'lb');b(222,'Arm',F.arm.toFixed(1),'ft');b(314,'Torque',String(F.load*F.arm),'lb-ft');b(406,'Speed',Math.round(q.rpm||0).toLocaleString('en-US'),'rpm','#ffd257');b(H-62,'Power',q.hp?String(q.hp):'?','hp',q.hp?'#7ff0a8':'#ffd257')}};

G.piston=()=>{
 const S={},H={S,a:0,cyl:{},spark:F.spark},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;H.bench=B.group;const station=stations(part,S);
  { // the engine
   const E=part('piEngine',0,3.55,0);E.group.userData.keep=true;H.engine=E.group;
   // crankcase, lower half, with three walls that carry the shafts
   const cc=E.part('piCase'),wall=right=>{const z=CYL.filter(c=>c.right===right).map(c=>c.z).sort((a,b)=>a-b),p=[[-8,-3.7],[8,-3.7],[8,0]];for(const q of [...z].reverse())for(let i=0;i<=20;i++){const f=-PI*i/20;p.push([q+Math.cos(f)*2.76,Math.sin(f)*2.76])}p.push([-8,0]);return p};
   for(const r of [true,false]){const x=r?5.85:-5.85;cc.plate(grey,wall(r).map(([z,y])=>[-z,y]).reverse(),.45,x,0,0,{rot:[0,PI/2,0],bevel:.03});const zs=CYL.filter(c=>c.right===r).map(c=>c.z).sort((a,b)=>a-b),e=[-8,zs[0]-2.76,zs[0]+2.76,zs[1]-2.76,zs[1]+2.76,8];for(let i=0;i<6;i+=2)if(e[i+1]-e[i]>.05)cc.box(cut,.43,.05,e[i+1]-e[i],x,.01,(e[i]+e[i+1])/2,{r:.01})}
   cc.plate(grey,[[-6.07,-3.2],[-6.07,-3.7,.4],[-4.3,-5.3,.5],[4.3,-5.3,.5],[6.07,-3.7,.4],[6.07,-3.2],[5.63,-3.2],[5.63,-3.6,.3],[4.1,-4.9,.4],[-4.1,-4.9,.4],[-5.63,-3.6,.3],[-5.63,-3.2]],16,0,0,0,{bevel:.03});
   for(const [z,t] of [[7.3,.7],[0,1.1],[-7.3,.7]]){cc.plate(grey,[[-5.7,0],[-5.7,-3.6],[-4.2,-4.95],[4.2,-4.95],[5.7,-3.6],[5.7,0],[2.3,0,.5],[2.15,4.9,.6],[-2.15,4.9,.6],[-2.3,0,.5]],t,0,0,z,{bevel:.05,holes:[[0,0,1.27],[0,4,.72]]});cc.sleeve(bronze,1.29,t+.08,.13,0,0,z,{axis:'z',seg:44});cc.sleeve(bronze,.74,t+.06,.1,0,4,z,{axis:'z',seg:32});for(const s of [1,-1])cc.box(cut,3.4,.05,t-.08,s*3.95,.01,z,{r:.01})}
   for(const s of [1,-1])cc.box(grey,.55,1.05,14.2,s*1.85,4,0,{r:.08});
   cc.box(cast,9.6,3.4,.35,0,-2.9,8.35,{r:.15});cc.box(cast,1.4,.8,.4,0,-5.0,8.4,{r:.1});
   // stand
   const st=E.part('piStand');H.stand=st.group;st.group.userData.keep=true;for(const z of [5.6,-5.6]){st.box(yellow,9.2,.55,.9,0,-5.5,z,{r:.1});for(const x of [-3.9,3.9])st.box(yellow,.7,1.4,.8,x,-6.2,z,{r:.08});st.box(yellow,10.4,.4,1.5,0,-6.86,z,{r:.1})}st.box(yellow,.7,.4,10,0,-6.86,0,{r:.08});
   plate(st,['TRAINING ENGINE H5-4','BORE 5.00 IN.   STROKE 4.00 IN.','Designed by J. A. Orcutt'],6.4,1.7,0,-6.0,6.35,{rot:[-.25,0,0],sub:true,k:.6});
   // magnetos on the rear, below the shaft
   H.mag={};for(const [n,x] of [['piMagL',-3.3],['piMagR',3.3]]){const m=E.part(n,x,-3,8.5);m.cyl(cast,1.35,.4,0,0,.2,{axis:'z',seg:40});m.box(['powder',{color:'#23292e'}],2.1,2.4,1.5,0,0,1.1,{r:.3});m.cyl(['powder',{color:'#23292e'}],1.05,.8,0,.1,2.1,{axis:'z',seg:40,bevel:.12});for(let i=0;i<4;i++){const f=i*PI/2+PI/4;m.cyl(bronze,.2,.35,Math.cos(f)*.6,.1+Math.sin(f)*.6,2.6,{axis:'z',seg:14})}m.cyl(bronze,.17,.4,0,-1.35,1.5,{seg:12})}
   // the crankshaft and what turns with it
   const cr=E.part('piCrank');cr.group.userData.keep=true;H.crank=cr.group;crank(cr);
   const pr=cr.part('piProp',0,0,-10.9);pr.group.userData.keep=true;H.prop=pr.group;
   {const m=['aluminum',{color:'#8f999f',rough:.4}],blade=skinOf(28,40,(u,v)=>{const r=2+34*v,f=u*2*PI,q=smooth((v-.03)/.2),ch=mix(3,mix(6.4,3.6,Math.pow(clamp((v-.25)/.75,0,1),1.3)),q)*(v>.95?Math.sqrt(Math.max(0,1-Math.pow((v-.95)/.0502,2))):1),th=mix(1.1,mix(.55,.16,v),q),b=Math.atan(56/(2*PI*Math.max(r,7))),x=Math.cos(f)*ch/2,y=Math.sin(f)*th*(1+.35*Math.cos(f));return[x*Math.cos(b)-y*Math.sin(b),r,x*Math.sin(b)+y*Math.cos(b)]});for(const s of [0,PI]){pr.add(blade,[m[0],{...m[1],side:T.DoubleSide}],0,0,0,[0,0,s+PI/2])}
    pr.cyl(m,2.9,2.1,0,0,0,{axis:'z',seg:56,bevel:.2});pr.cyl(dark,1.1,.3,0,0,-1.1,{axis:'z',seg:40});for(let i=0;i<6;i++)pr.cyl(steel,.32,.3,Math.cos(i*PI/3)*2.05,Math.sin(i*PI/3)*2.05,-1.15,{axis:'z',seg:6})}
   const dr=cr.part('piDrum',0,0,-12.2);dr.group.userData.keep=true;H.drum=dr.group;dr.cyl(steel,3.8,3.4,0,0,0,{axis:'z',seg:72,bevel:.08});dr.cyl(dark,1.5,1.6,0,0,1.6,{axis:'z',seg:40});for(let i=0;i<6;i++)dr.cyl(dark,.5,3.46,Math.cos(i*PI/3)*2.3,Math.sin(i*PI/3)*2.3,0,{axis:'z',seg:24});dr.box(['paint',{color:'#ffd21f'}],.7,.35,3.46,2.9,0,0,{r:.02});
   const cs=E.part('piCam',0,4,0);cs.group.userData.keep=true;H.cam=cs.group;cam(cs,true);
   // the brake: two shoes around the drum, an arm and a scale
   const bk=E.part('piBrake',0,0,-12.2);bk.group.userData.keep=true;H.brake=bk.group;for(const s of [1,-1]){const p=[];for(let i=0;i<=16;i++){const f=(18+144*i/16)*D*s;p.push([Math.cos(f)*3.86,Math.sin(f)*3.86])}p.push([-4.2,s*2.2],[-4.2,s*5.1,.3],[4.2,s*5.1,.3],[4.2,s*2.2]);bk.plate(['wood',{color:'#a8713e'}],s>0?p:p.reverse(),2.4,0,0,0,{bevel:.05});bk.box(frame(),9.6,.5,2.0,0,s*5.35,0,{r:.08})}for(const x of [-4.55,4.55]){bk.cyl(steel,.2,12.2,x,0,0,{seg:16});bk.cyl(dark,.42,.4,x,5.8,0,{seg:6})}
   bk.box(frame(),19.5,.8,.7,9.4,5.9,0,{r:.08});bk.cyl(steel,.22,5.4,18,3.0,0,{seg:18,r2:.22});bk.cyl(steel,.02,.5,18,.1,0,{seg:18,r2:.26});
   const sc=bk.part('piScale',18,0,0);sc.box(['paint',{color:'#e9edef'}],3.6,.35,3.6,0,-.35,0,{r:.08});sc.box(dark,2.2,.5,2.2,0,-.75,0,{r:.06});sc.box(['paint',{color:'#2f6d92'}],4.2,6,4.2,0,-4.0,0,{r:.25});H.scale=live(420,220,(g,w,h)=>{g.fillStyle='#0b141b';g.fillRect(0,0,w,h);text(g,F.load+' lb',w/2,h/2,104,'#7ff0a8',{a:'center',w:800})},{glow:.5});sc.print(H.scale.m,3.4,1.8,2.13,-3.4,0,[0,PI/2,0]);
   // ignition switch and its two wires, for the propeller scene
   const ig=E.part('piWires');ig.group.userData.keep=true;H.wires=ig.group;
   const sw=ig.part('piSwitch',11.5,-10.5,9.2,[-.12,0,0]);sw.box(['powder',{color:'#2c353b'}],7.4,6.2,.7,0,0,0,{r:.2});sw.print(Rig.print(740,620,(g,w,h)=>{g.fillStyle='#1b2226';g.fillRect(0,0,w,h);text(g,'IGNITION',w/2,70,66,'#fff',{a:'center',w:800});[['OFF',-150,110],['R',-108,0],['L',-72,0],['BOTH',-30,60]].forEach(([t,a])=>text(g,t,w/2+Math.cos(a*D)*235,370+Math.sin(a*D)*215,58,t==='OFF'?'#ffd257':'#cfe0e8',{a:'center',w:800}))}),7,5.86,0,0,.36);sw.cyl('chrome',1.05,.4,0,-.7,.5,{axis:'z',seg:44,bevel:.06});sw.box('brass',.34,1.9,.5,-.2,-.6,.95,{r:.08,rot:[0,0,150*D-PI/2]});sw.box(frame(),.7,6,.6,0,-5.6,-.3,{r:.06});
   const wm=['rubber',{color:'#d9dde0',rough:.5}],good=ig.part('piLeadGood');good.wire(wm,[[-3.3,-4.6,10],[-3.3,-7.6,10],[0,-9.4,9.6],[5,-9.6,9.4],[7.9,-9.8,9.3]],.2,{seg:10});
   const bad=ig.part('piLeadBad');bad.wire(wm,[[3.3,-4.6,10],[3.5,-5.9,10.1],[4.9,-6.6,10.3]],.24,{seg:10});bad.wire(wm,[[10.4,-7.6,9.3],[10.2,-6.2,9.6],[9.3,-5.4,10],[8.1,-5.6,10.3]],.24,{seg:10});for(let i=0;i<6;i++){const f=i-2.5;bad.wire('copper',[[4.9,-6.6,10.3],[5.3,-6.7+f*.09,10.35+f*.04],[5.7-(i%2)*.14,-6.8+f*.2,10.4+f*.08]],.06,{seg:6});bad.wire('copper',[[8.1,-5.6,10.3],[7.7,-5.75+f*.09,10.35+f*.04],[7.3+(i%2)*.14,-5.9+f*.2,10.4+f*.08]],.06,{seg:6})}
   const fs=E.part('piFloor');fs.group.userData.keep=true;H.floor=fs.group;for(const z of [5.6,-5.6]){fs.box(yellow,9.2,.7,1.1,0,-5.6,z,{r:.1});for(const s of [1,-1])fs.tube(yellow,[[s*4,-5.8,z],[s*8.5,-38,z*1.25]],.55,{seg:18});fs.box(yellow,14,.7,.9,0,-26,z*1.1,{r:.1})}for(const s of [1,-1]){fs.box(yellow,1.2,.9,19,s*8.5,-38.2,0,{r:.12});fs.box(yellow,.8,.8,13,s*6.6,-24.4,0,{r:.1})}

   // four cylinders
   const gasMat=()=>new T.MeshBasicMaterial({color:'#59b7ee',transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});
   for(const c of CYL){
    const one=c.n===1,Q=E.part('piCyl'+c.n,0,0,c.z,[0,c.right?0:PI,0]);Q.group.userData.keep=true;const q={};H.cyl[c.n]=q;const sz=c.right?1:-1;
    half(Q,barrel,fins(6.35,10.35,2.56,2.76,3.4,.34,.1));half(Q,barrel,[[2.56,5.1],[2.56,6.35],[2.72,6.35],[2.72,5.1]]);half(Q,barrel,[[2.72,6.07],[2.72,6.4],[3.5,6.4],[3.5,6.07]]);
    Q.lathe(bore,[[2.5,10.35],[2.5,5.1]],0,0,0,{...HALF,rot:OUT});for(const s of [1,-1])Q.box(cut,5.25,.02,.08,7.72,0,s*2.53,{r:.005});
    for(let i=0;i<5;i++){const f=(18+36*i)*D;Q.cyl(dark,.26,.3,6.5,-Math.sin(f)*3.12,Math.cos(f)*3.12,{axis:'x',seg:6})}
    half(Q,alu,fins(10.3,12.55,2.76,2.95,3.8,.32,.09));
    Q.lathe(['aluminum',{color:'#a89a86',rough:.4,side:T.DoubleSide}],[[0,11.25],[1.9,11.2],[2.45,10.95],[2.5,10.3]],0,0,0,{...HALF,rot:OUT});
    const pk=z=>[[11.42,z-.78],[12.0,z-.7],[12.0,z+.7],[11.42,z+.78]];Q.plate(cut,[[10.3,2.76],[10.3,2.5],[10.95,2.45],[11.2,1.9],[11.25,0],[11.2,-1.9],[10.95,-2.45],[10.3,-2.5],[10.3,-2.76],[12.55,-2.76],[12.55,2.76]],.12,0,-.06,0,{rot:[-PI/2,0,0],bevel:.005,holes:[pk(1.15),pk(-1.15)]});
    for(const z of [1.15,-1.15]){const m=['paint',{color:z>0?'#3d5a6c':'#4a3429',side:T.DoubleSide}];Q.box(m,.02,1.4,1.5,11.42,-.8,z,{r:.004});Q.box(m,.02,1.4,1.5,12.0,-.8,z,{r:.004});Q.box(m,.6,.02,1.5,11.7,-1.45,z,{r:.004});for(const s of [.75,-.75])Q.box(m,.6,1.4,.02,11.7,-.8,z+s,{r:.004})}
    Q.box(alu,.3,2.9,5.5,12.45,-1.55,0,{r:.06});
    // rocker box, open on top
    Q.box(alu,2.5,.2,5.3,13.7,-1.6,0,{r:.05});for(const s of [1,-1]){Q.box(alu,2.5,1.6,.2,13.7,-.8,s*2.6,{r:.04});Q.box(cut,2.46,.03,.18,13.7,.01,s*2.6,{r:.005});Q.box(alu,.5,3.6,.42,14.1,.25,s*2.2,{r:.1})}Q.box(alu,.2,1.6,5.3,14.95,-.8,0,{r:.04});Q.box(cut,.18,.03,5.2,14.95,.01,0,{r:.005});Q.box(alu,.5,4.4,.5,14.1,.6,0,{r:.1});Q.cyl(steel,.3,4.9,14.1,1.6,0,{axis:'z',seg:24});
    // the bit of the head that is left to hold the upper plug
    Q.lathe(alu,[[2.5,10.45],[2.5,11.35],[3.75,11.35],[3.75,10.45],[2.5,10.45]],0,0,0,{from:-PI/2-.2,arc:.4,seg:64,rot:OUT});for(const f of [-.2,.2])Q.add(form.section([[2.5,10.45],[2.5,11.35],[3.75,11.35],[3.75,10.45]],-PI/2+f),cut,0,0,0,OUT);Q.box(alu,2.9,.35,.45,12.6,2.75,0,{r:.06});
    const pu=Q.part('piPlugUp'+c.n,10.9,2.55,0),pd=Q.part('piPlugLow'+c.n,10.9,-2.55,0,[PI,0,0]);plug(pu);plug(pd);lead(pu);const ld=pd.at();ld.group.userData.keep=true;lead(ld);q.low=pd.group;q.lowLead=ld.group;pd.group.userData.keep=true;
    // pipes underneath
    Q.tube(['powder',{color:'#262d31'}],[[12.35,-2.9,1.15],[12.35,-4.4,1.15],[14.2,-5.5,1.15]],.7,{bend:1,seg:20});Q.box(dark,1.5,.22,2.0,12.4,-3.75,1.15,{r:.05});Q.tube(heat,[[12.35,-2.9,-1.15],[12.35,-4.4,-1.15],[14.2,-5.5,-1.15]],.72,{bend:1,seg:20});Q.box(heat,1.5,.24,2.0,12.4,-3.75,-1.15,{r:.05});
    // what moves
    const p=Q.part('piPiston'+c.n);p.group.userData.keep=true;q.piston=p.group;const pp=p.at(0,0,0,OUT);piston(pp,{gap:1.9,pin:true,seg:40});pp.cyl(steel,.58,4.7,0,0,0,{axis:'z',seg:28});
    const r=Q.part('piRod'+c.n);r.group.userData.keep=true;q.rod=r.group;rod(r);
    const V2=(i,nm)=>{const z=i?-1.15:1.15,o={},n=s=>one&&!i?s:s+c.n+(i?'e':'i');
     const v=Q.part(n('piValve'),0,0,z);v.group.userData.keep=true;o.valve=v.group;v.lathe(i?heat:['steel',{color:'#6fa3cc',rough:.24}],[[0,13.75],[.19,13.75,.03],[.19,12.0],[.32,11.68],[i?.9:1.02,11.36],[i?.9:1.02,11.24],[0,11.2]],0,0,0,{seg:24,rot:OUT});v.cyl(dark,.64,.14,13.5,0,0,{axis:'x',seg:32});v.cyl(steel,.3,.18,13.6,0,0,{axis:'x',seg:20});
     Q.sleeve(bronze,.33,.75,.13,12.35,0,z,{axis:'x',seg:24});
     const s=Q.part(n('piSpring'),12.6,0,z,OUT);s.group.userData.keep=true;o.spring=s.group;s.helix(steel,.5,.21,4,.055,0,.03,0,{seg:6,steps:12});s.helix(dark,.36,.21,4,.045,0,.03,0,{seg:5,steps:11});
     const k2=Q.part(n('piRocker'),14.1,1.6,z);k2.group.userData.keep=true;o.rocker=k2.group;k2.plate(['steel',{color:'#929ca4',rough:.34}],[[-.33,1.82,.1],[-.34,1.4,.1],[-.42,.35,.2],[-.42,-.35,.2],[-.34,-1.4,.1],[-.33,-1.82,.1],[.12,-1.82,.15],[.5,-.3,.3],[.5,.3,.3],[.12,1.82,.15]],.52,0,0,0,{bevel:.06,holes:[[0,0,.3]]});k2.sleeve(['steel',{color:'#929ca4',rough:.34}],.5,.8,.18,0,0,0,{axis:'z',seg:28});
     const l=Q.part(n('piLifter'),0,4,(LZ(c)[i]-c.z)*sz);l.group.userData.keep=true;o.lifter=l.group;o.lz=(LZ(c)[i]-c.z)*sz;l.cyl(['steel',{color:'#dce2e6',rough:.12}],.43,2.35,1.78,0,0,{axis:'x',seg:24,bevel:.05});l.ring(dark,.43,.03,2.6,0,0,{axis:'x',thin:4,seg:24});
     const h=Q.part(n('piPush'));h.group.userData.keep=true;o.push=h.group;o.z=z;const L=Math.hypot(13.76-2.95,.8,z-o.lz);o.L=L;h.cyl(['steel',{color:'#d8b24a',rough:.3}],.19,L-.2,L/2,0,0,{axis:'x',seg:16});h.ball('chrome',.22,.1,0,0,{seg:10});h.ball('chrome',.22,L-.1,0,0,{seg:14});return o};
    q.in=V2(0);q.ex=V2(1);
    // gas, spark and flame
    const gm=gasMat();q.gasM=gm;const g=new T.Group();g.userData.keep=true;Q.group.add(g);q.gas=g;const a=new T.Mesh(new T.PlaneGeometry(1,4.96).rotateX(-PI/2).translate(.5,0,0),gm);const w=new T.Mesh(new T.CylinderGeometry(2.46,2.46,1,40,1,true,0,PI).rotateZ(-PI/2).translate(.5,0,0),gm);for(const m of [a,w]){m.userData.keep=true;m.userData.ghost=true;m.castShadow=false;m.raycast=()=>{};g.add(m)}
    const f=Q.at();f.group.userData.keep=true;q.fire=f.group;for(const y of [2.35,-2.35]){f.ball(glow('#fff3b0',.95),.2,10.85,y,0,{seg:14});f.ball(glow('#ffb13c',.42),.55,10.75,y*.93,0,{seg:18})}f.group.traverse(m=>{m.userData.ghost=true;m.raycast=()=>{}});
    if(one){const l=Q.part('piOil');l.group.userData.keep=true;H.oil=l.group;const m=['glass',{color:'#9a5a12',clear:.78,side:T.DoubleSide}];const b=l.at();b.group.userData.keep=true;H.oilIn=b.group;b.add(new T.CylinderGeometry(2.47,2.47,1,40,1,true,0,PI).rotateZ(-PI/2).translate(.5,0,0),m);b.add(new T.PlaneGeometry(1,4.94).rotateX(-PI/2).translate(.5,0,0),m);
     const d=Q.part('piDrip',10.9,-3.0,0);d.group.userData.keep=true;H.drip=d.group;d.cyl(m,.2,4,0,-2.0,0,{seg:16,r2:.14});const pu2=Q.part('piPuddle',10.9,-7.0,0);pu2.group.userData.keep=true;H.pan=pu2.group;pu2.lathe(['galv'],[[2.6,.9],[2.75,.9],[2.2,-.05],[0,-.05],[0,.02],[2.1,.02],[2.6,.9]],0,0,0,{seg:48});const lv=pu2.at();lv.group.userData.keep=true;H.panOil=lv.group;lv.cyl(m,2.3,.3,0,.2,0,{seg:44,r2:2.4})}
   }
   H.turn=a=>{H.a=a;H.crank.rotation.z=-a*D;H.cam.rotation.z=a/2*D;const mv=V(),ax=V(1,0,0);
    for(const c of CYL){const q=H.cyl[c.n],b=mod(a-c.off,720),x=2*Math.cos(b*D),y=(c.right?-2:2)*Math.sin(b*D),p=x+Math.sqrt(F.rod*F.rod-y*y);q.b=b;q.p=p;q.piston.position.x=p;q.rod.position.set(x,y,0);q.rod.rotation.z=Math.atan2(-y,p-x);
     for(const [o,l] of [[q.in,inLift(b)],[q.ex,exLift(b)]]){o.valve.position.x=-l;o.spring.scale.y=(.88-l)/.88;o.rocker.rotation.z=-Math.asin(l/1.6);o.lifter.position.x=l;const s=V(2.95+l,4,o.lz),e=V(13.76+l,3.2,o.z);o.push.position.copy(s);o.push.quaternion.setFromUnitVectors(ax,mv.copy(e).sub(s).normalize())}
     const w=11.2-(p+2);q.gas.position.x=p+2;q.gas.scale.x=Math.max(.05,w);const M=q.gasM,t=b<180?b/180:b<360?(b-180)/180:b<540?(b-360)/180:(b-540)/180;
     if(b<180){M.color.set('#ffb52e').lerp(new T.Color('#b2502a'),t);M.opacity=mix(.85,.45,t)}else if(b<360){M.color.set('#8b6a55');M.opacity=.45}else if(b<540){M.color.set('#56b6f0');M.opacity=.42}else{M.color.set('#56b6f0').lerp(new T.Color('#7a4fe0'),t);M.opacity=mix(.42,.8,t)}
     q.gas.visible=H.gas!==false;q.fire.visible=H.sparks!==false&&Math.abs(b-(720-H.spark))<9}
    if(H.wet){const q=H.cyl[1];H.oilIn.position.x=q.p+2;H.oilIn.scale.x=Math.max(.02,11.2-q.p-2)}shade()};
  }
  { // the screen on its post
   const m=part('piScreen');m.group.userData.keep=true;H.mon=m.group;m.box(['powder',{color:'#2c353b'}],3.7,2.45,.18,0,0,0,{r:.08});H.scr=live(1000,640,show,{glow:.6});m.print(H.scr.m,3.5,2.24,0,0,.095);m.cyl(dark,.07,3.1,0,-2.6,-.2,{seg:18,rot:[.3,0,0]});}

  { // pieces on the bench
   const s=station('piecesSet'),SC=.31,put=(n,x,y,z,rot,f)=>{const p=s.part(n,x,y,z,rot);p.group.scale.setScalar(SC);f(p);return p};
   const wood=['wood',{color:'#b98a55'}];
   put('piBenchCrank',.7,1.02,-1.35,[0,PI/2,0],p=>crank(p));for(const x of [-1.6,3.0]){s.box(wood,.42,.55,1.1,x,.28,-1.35,{r:.04});s.box(['rubber'],.44,.06,.7,x,.57,-1.35,{r:.02})}
   put('piBenchCam',.55,1.3,-2.75,[0,PI/2,.0],p=>cam(p));for(const x of [-1.72,2.82])s.box(wood,.34,1.1,.6,x,.55,-2.75,{r:.04});
   put('piBenchRod',-1.55,.18,.95,[-PI/2,0,.1],p=>rod(p));put('piBenchPiston',2.1,.45,.95,[0,.5,0],p=>piston(p,{names:true}));put('piBenchPin',4.2,.18,1.15,[0,1.05,0],p=>{p.sleeve(['steel',{color:'#d3d9dd',rough:.12}],.58,4.7,.18,0,0,0,{axis:'z',seg:36});for(const e of [1,-1])p.cyl(alu,.4,.2,0,0,e*2.33,{axis:'z',seg:24})});
  }
  { // three pistons
   const s=station('damageSet'),SC=.46,tan=['aluminum',{color:'#b7a88f',rough:.5}],stand=(n,x,l)=>{s.cyl(['powder',{color:'#36546b'}],1.05,.2,x,.1,0,{seg:44});plate(s,l,.5,.42,x,.32,1.5,{rot:[-.55,0,0]});s.box(['powder',{color:'#36546b'}],.6,.2,.4,x,.12,1.42,{r:.04});const p=s.part(n,x,.2+1.4*SC,0,[.0,.0,0]);p.group.scale.setScalar(SC);return p};
   const a=stand('piBadA',-2.1,'A'),b=stand('piBadB',.4,'B'),c=stand('piBadC',2.9,'C');
   piston(a,{});a.cyl(tan,2.3,.02,0,2.005,0,{seg:60});for(let i=0;i<26;i++){const f=.02+(i*.618%1-.5)*1.5,l=.9+.8*((i*.37)%1);a.box(['paint',{color:i%3?'#4b4f52':'#24282b',rough:.8}],.05+.05*((i*.71)%1),l,.02,Math.sin(f)*2.475,-.37+(1.9-l)*.25*(i%2?1:-1),Math.cos(f)*2.475,{r:.004,rot:[0,f,0]})}
   piston(b,{});b.cyl(tan,2.3,.02,0,2.005,0,{seg:60});
   piston(c,{top:false});const hx=.55,hz=.75,ho=(x,z)=>{const d=Math.hypot(x-hx,z-hz),f=Math.atan2(z-hz,x-hx);return d/(.62+.12*Math.sin(3*f)+.07*Math.sin(7*f+1))};const R=(u)=>u*2.47;c.add(skinOf(44,96,(u,v)=>{const f=v*2*PI,x=Math.sin(f)*R(u),z=Math.cos(f)*R(u),h=ho(x,z),n=.05*Math.sin(x*5)*Math.cos(z*4.3)*(1-u);return[x,2+n-.95*Math.exp(-Math.pow(h/1.5,2)),z]},(u,v)=>{const f=v*2*PI,x=Math.sin(f)*R(u),z=Math.cos(f)*R(u);return ho(x,z)>1&&!(u>.9&&Math.abs(((v+.5)%1)-.5-.05)<.055)}),['aluminum',{color:'#8d7d6a',rough:.62,side:T.DoubleSide}]);
   c.lathe(['aluminum',{color:'#a59a8b',rough:.5,side:T.DoubleSide}],[[2.2,2],[2.47,2],[2.47,1.63],[2.2,1.63],[2.2,2]],0,0,0,{from:.68,arc:2*PI-.74,seg:72});c.lathe(['chrome',{color:'#cfd5d9'}],[[2.28,1.64],[2.28,1.77],[2.5,1.77],[2.5,1.64],[2.28,1.64]],0,0,0,{from:.8,arc:2*PI-1.0,seg:72});c.cyl(['paint',{color:'#0f0c0a'}],2.1,.05,0,.7,0,{seg:44});c.tube(['aluminum',{color:'#e3e0d8',rough:.2}],Array.from({length:33},(_,i)=>{const f=i/32*2*PI,r=.62+.12*Math.sin(3*f)+.07*Math.sin(7*f+1);return V(hx+Math.cos(f)*r*1.03,1.4+.03*Math.sin(5*f),hz+Math.sin(f)*r*1.03)}),.05,{soft:true,seg:8});
  }
 },{scale:1});
 H.group=out;H.attach=()=>{};
 const base={engine:{sc:.27,at:[0,0]},dyno:{sc:.2,at:[-1.7,-.75],yaw:-PI/2},prop:{sc:.155,at:[0,0]}};
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{const tab=name==='pieces'||name==='damage',b=base[name];for(const n in S)S[n].visible=n===name+'Set';H.engine.visible=!tab;H.bench.visible=name!=='prop';H.mon.visible=!!o.screen;
  H.gas=o.gas!==false;H.sparks=o.sparks!==false;H.spark=F.spark;H.wet=!!o.liquid;H.oil.visible=H.pan.visible=H.wet;H.drip.visible=H.panOil.visible=false;H.cyl[1].low.position.set(10.9,-2.55,0);H.cyl[1].low.visible=true;H.cyl[1].lowLead.visible=true;H.prop.visible=H.wires.visible=H.floor.visible=name==='prop';H.stand.visible=name!=='prop';H.drum.visible=H.brake.visible=name==='dyno';H.say={mode:o.screen,space:22,spark:0,rpm:600,...o.say};
  if(b){H.engine.scale.setScalar(b.sc);H.engine.rotation.y=b.yaw||0;H.engine.position.set(b.at[0],name==='prop'?38.7*b.sc:TOP+.05+7.06*b.sc,b.at[1]);H.turn(o.at||0)}
  if(o.screen){const m=o.mon||[2.75,6.35,-2.3];H.mon.scale.setScalar(o.big||1.15);H.mon.position.set(...m);H.mon.rotation.set(-.3,o.monYaw||0,0);H.scr.set({...H.say})}H.rpm=H.say.rpm;shade()};
 H.tell=q=>{Object.assign(H.say,q);H.rpm=H.say.rpm;H.scr.set({...H.say})};
 return H};
function frame(){return['powder',{color:'#36546b'}]}
const P={piEngine:['Engine','A flat four, cut open.'],piCase:['Crankcase','It holds the shafts and carries the cylinders.'],piStand:['Engine stand','It holds the engine.'],piMagL:['Left magneto','It makes sparks when the engine turns.'],piMagR:['Right magneto','It makes sparks when the engine turns.'],piCrank:['Crankshaft','It turns the push of the pistons into rotation.'],piProp:['Propeller','It is bolted to the front of the crankshaft.'],piDrum:['Brake drum','It turns with the crankshaft.'],piCam:['Camshaft','Its lobes open the valves.'],piLobe:['Cam lobe','The high side of the camshaft, for the intake valve of No. 1.'],piBrake:['Brake','Two shoes that rub on the drum.'],piScale:['Scale','It shows how hard the arm pushes down.'],piWires:['Ignition wiring','From the magnetos to the switch.'],piSwitch:['Ignition switch','The key points to OFF.'],piLeadGood:['Left magneto wire','It runs to the switch.'],piLeadBad:['Right magneto wire','It runs toward the switch.'],piFloor:['Floor stand','It holds the engine at the right height for a propeller.'],piScreen:['Screen','It shows what you cannot see.'],piOil:['Liquid','Oil or fuel that ran into the cylinder.'],piDrip:['Liquid','It runs out.'],piPuddle:['Pan','It catches what runs out.'],
 piValve:['Intake valve','It lets the fresh mixture in.'],piSpring:['Valve springs','They close the valve.'],piRocker:['Rocker arm','A lever that tips on a shaft.'],piLifter:['Lifter','It rides on the cam lobe.'],piPush:['Pushrod','A hollow rod between lifter and rocker arm.'],
 piBenchCrank:['Crankshaft','A forged shaft with four throws.'],piBenchCam:['Camshaft','A shaft with one lobe for each valve.'],piBenchRod:['Connecting rod','Its large end comes apart for assembly.'],piBenchPiston:['Piston','An aluminum plunger with rings.'],piBenchPin:['Piston pin','A hard, hollow steel tube.'],piRingTop:['Top compression ring','It sits nearest the fire.'],piRingTwo:['Second compression ring','It sits below the first.'],piRingOil:['Oil control ring','It sits just above the piston pin.'],
 piCyl1:['Cylinder No. 1',''],piCyl2:['Cylinder No. 2',''],piCyl3:['Cylinder No. 3',''],piCyl4:['Cylinder No. 4',''],piPiston1:['Piston 1',''],piRod1:['Connecting rod 1',''],piPlugUp1:['Upper spark plug 1',''],piPlugLow1:['Lower spark plug 1',''],
 piBadA:['Piston A','Look at its crown and its side.'],piBadB:['Piston B','Look at its crown and its side.'],piBadC:['Piston C','Look at its crown and its side.']};
for(const c of CYL){P['piCyl'+c.n]=['Cylinder No. '+c.n,'Steel barrel, aluminum head.'];P['piPiston'+c.n]=['Piston '+c.n,'It slides in the cylinder.'];P['piRod'+c.n]=['Connecting rod '+c.n,'It joins piston and crankshaft.'];P['piPlugUp'+c.n]=['Upper spark plug '+c.n,'One of two in this cylinder.'];P['piPlugLow'+c.n]=['Lower spark plug '+c.n,'One of two in this cylinder.'];for(const e of ['i','e']){const w=e==='i'?'Intake':'Exhaust';P['piValve'+c.n+e]=[w+' valve '+c.n,e==='i'?'It lets the fresh mixture in.':'It lets the burned gas out.'];P['piSpring'+c.n+e]=[w+' valve springs '+c.n,'They close the valve.'];P['piRocker'+c.n+e]=[w+' rocker arm '+c.n,'A lever that tips on a shaft.'];P['piLifter'+c.n+e]=[w+' lifter '+c.n,'It rides on its cam lobe.'];P['piPush'+c.n+e]=[w+' pushrod '+c.n,'A hollow rod.']}}
Object.assign(Rig.PARTS||(Rig.PARTS={}),P);
})();
