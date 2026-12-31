/* The cylinder shop: one air cooled aircraft cylinder, tested, looked into, taken off, measured and put back. For the lesson "Is this cylinder healthy?".
   Rig.Gear.cylinders() gives back {group, scene(name,how)}. Load rig/gear/kit.js first.

     engine   a one cylinder training engine with a short club propeller, cut open. how: {at: crank angle, tester, ear, run}
     strip    the same engine, whole, with everything a mechanic takes off
     scope    three borescope pictures
     head     a cylinder head, chamber side up front, after a dye check
     bore     the cylinder upside down with a dial bore gauge in it. how: {choke} shows the wall on a screen instead
     leak     the cut cylinder on blocks with a bottle of solvent
     rings    a ring in the barrel, a feeler gauge, and a piston
     nuts     the cylinder base on its pad, the barrel cut short
     log      three record entries

   The engine is drawn in inches. y points out along the cylinder, x to the intake side, z toward the student. The crankshaft center is at 0.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit,D=PI/180;
/** Numbers of this training engine. The real ones stand in the manual of the engine. */
const F={supply:80,shows:58,least:60,bore:5,wearMax:.006,worn:.009,skirt:.001,cross:.005,choke:.006,gap:.03,gapMin:.02,gapMax:.04,half:20,full:40,rod:6.5};
/** How much wider than 5.000 the bore is, at a depth from the open end. */
const wear=d=>d<5.05?F.skirt+(F.worn-F.skirt)*Math.pow(clamp((d-.6)/4.2,0,1),2.2):mix(F.worn,F.skirt,smooth((d-5.1)/.2));
Rig.Cyl={F,wear};
const alu=['aluminum',{color:'#c3c9cd',rough:.42}],cast=['aluminum',{color:'#9ca5aa',rough:.55}],grey=['powder',{color:'#66737b'}],steel=['steel',{color:'#b9c1c7',rough:.26}],dark=['steel',{color:'#56606a',rough:.42}],barrel=['steel',{color:'#6c757c',rough:.42}],bore=['steel',{color:'#cfd6da',rough:.16,side:T.DoubleSide}],cut=['paint',{color:'#c23a30',side:T.DoubleSide}],bronze=['brass',{color:'#c08a4a',rough:.36}],blue=['powder',{color:'#36546b'}],yellow=['powder',{color:'#d9a521'}],heat=['steel',{color:'#a3805f',rough:.38}],wood=['wood',{color:'#b98a55'}],bright=['steel',{color:'#d3d9dd',rough:.14}],hose=c=>['rubber',{color:c,rough:.6}];
const shade=()=>Rig.current?.rig.shade(),FLAT=[-PI/2,0,0];
const keep=p=>{p.group.userData.keep=true;return p},ghost=g=>g.traverse(m=>{m.userData.ghost=true;m.castShadow=false;m.raycast=()=>{}});
const card=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.45);l.forEach((t,i)=>text(g,t,W/2,s*(i+.75),s*(o.k||.62)*(i&&o.sub?.8:1),o.c||'#16212b',{a:'center',w:i&&o.sub?600:800}))}),w,h,x,y,z,o.rot);
const fins=(y0,y1,ri,rb,ro,step,th)=>{const p=[[ri,y0],[ri,y1],[rb,y1]];for(let y=y1-step*.45;y-th>y0;y-=step)p.push([rb,y],[ro,y-.01],[ro-.01,y-th],[rb,y-th]);p.push([rb,y0]);return p};
/** Turned around the cylinder axis: whole, or the back half with its two cut faces painted red. */
const turned=(k,m,pts,full)=>{if(full){k.lathe(m,pts.concat([pts[0]]),0,0,0,{seg:72});return}k.lathe(m,pts.concat([pts[0]]),0,0,0,{from:PI/2,arc:PI,seg:72});for(const a of [PI/2,3*PI/2])k.add(form.section(pts,a),cut).castShadow=false};

/* ---------- the port: one rule for its wall and for the cut faces beside it ---------- */
const VX=1.2,TOPH=13.4;
const portAt=u=>{const w=.34;let x,y,nx,ny;if(u<.12){x=VX;y=11.45+u/.12*.2;nx=-1;ny=0}else if(u<.62){const f=(u-.12)/.5*PI/2;x=VX+.95*(1-Math.cos(f));y=11.65+.85*Math.sin(f);nx=-Math.cos(f);ny=Math.sin(f)}else{x=VX+.95+(u-.62)/.38*1.5;y=12.5;nx=0;ny=1}return{x,y,nx,ny,r:mix(.78,.46,smooth(u/.62))}};
function valve(k,ex,o={}){k.lathe(ex?heat:['steel',{color:'#6fa3cc',rough:.24}],[[0,15.05],[.19,15.05,.03],[.19,12.1],[.3,11.75],[.82,11.5],[.96,11.36],[.96,11.26],[0,11.22]],0,0,0,{seg:36});if(!o.bare){k.cyl(dark,.6,.14,0,14.75,0,{seg:32});k.cyl(steel,.3,.18,0,14.85,0,{seg:20});k.helix(steel,.48,.2,5.6,.055,0,13.55,0,{seg:6,steps:14})}}
/** The cut or whole cylinder. In the cut one the valves can be named. */
function cylinder(k,o={}){
 const full=!!o.full;
 turned(k,barrel,fins(6.4,10.3,2.56,2.76,3.4,.34,.1),full);turned(k,barrel,[[2.56,5.1],[2.56,6.4],[2.72,6.4],[2.72,5.1]],full);turned(k,barrel,[[2.72,6.07],[2.72,6.4],[3.5,6.4],[3.5,6.07]],full);
 k.lathe(bore,[[2.5,10.9],[2.5,5.1]],0,0,0,full?{seg:72}:{from:PI/2,arc:PI,seg:72});
 turned(k,alu,fins(10.3,12.0,2.76,2.95,3.8,.3,.09),full);
 k.lathe(alu,fins(12.0,TOPH,2.76,2.95,3.7,.3,.09),0,0,0,full?{seg:72}:{from:PI/2+.32,arc:PI-.64,seg:72});
 k.lathe(['aluminum',{color:'#a89a86',rough:.45,side:T.DoubleSide}],[[0,11.27],[2.15,11.24,.2],[2.5,10.85]],0,0,0,full?{seg:72}:{from:PI/2,arc:PI,seg:72});
 if(full){k.box(alu,7.0,.3,6.4,0,TOPH,.2,{r:.1});for(const s of [1,-1])k.box(alu,.6,1.5,1.7,s*3.6,12.5,0,{r:.12})}
 else{
  const N=22,up=[],lo=[];for(let i=0;i<=N;i++){const p=portAt(i/N);up.push([p.x+p.nx*p.r,p.y+p.ny*p.r]);lo.push([p.x-p.nx*p.r,p.y-p.ny*p.r])}
  const mid=[[-.24,11.27],[.24,11.27],...up,[3.65,TOPH],[-3.65,TOPH],...up.map(([x,y])=>[-x,y]).reverse()];k.plate(cut,mid,.05,0,0,-.02,{bevel:.002});
  for(const s of [1,-1]){const p=[[2.5,10.3],[2.76,10.3],[2.95,10.35],[2.95,12.03],...lo.slice().reverse().filter(q=>q[0]<2.94),[2.16,11.24],[2.5,10.85]].map(([x,y])=>[x*s,y]);k.plate(cut,s>0?p:p.reverse(),.05,0,0,-.02,{bevel:.002});
   k.box(cut,.75,.05,.05,s*3.28,12.03,-.02,{r:.01});
   k.add(skinOf(30,18,(u,v)=>{const q=portAt(u),f=PI*v;return[s*(q.x+q.nx*q.r*Math.cos(f)),q.y+q.ny*q.r*Math.cos(f),-q.r*Math.sin(f)-.01]}),['paint',{color:s>0?'#46657a':'#5a3f31',side:T.DoubleSide}]);
   k.lathe(['steel',{color:'#dfe3e6',rough:.2}],[[.78,11.5],[.97,11.5],[1.03,11.27],[.86,11.27],[.78,11.5]],s*VX,0,0,{from:PI/2,arc:PI,seg:40});for(const a of [PI/2,3*PI/2])k.add(form.section([[.78,11.5],[.97,11.5],[1.03,11.27],[.86,11.27]],a),['steel',{color:'#eef1f3',rough:.3,side:T.DoubleSide}],s*VX,0,.012).castShadow=false;
   k.sleeve(bronze,.33,1.5,.13,s*VX,13.2,0,{seg:28});k.box(alu,.3,1.35,1.7,s*3.6,12.5,-.86,{r:.05})}
  k.box(alu,7.0,.3,3.2,0,TOPH,-1.62,{r:.08});for(const s of [1,-1])k.box(alu,.22,2.6,3,s*3.35,14.8,-1.7,{r:.06});k.box(alu,6.9,2.6,.22,0,14.8,-3.1,{r:.06});
  k.cyl(steel,.28,6.5,0,15.7,-1.5,{axis:'x',seg:24});for(const s of [1,-1]){k.box(alu,.5,2.0,.5,s*2.5,14.5,-1.5,{r:.1});k.plate(['steel',{color:'#929ca4',rough:.34}],[[-.45,-.32],[-.2,-.5,.2],[1.55,-.55,.1],[1.7,-.62,.1],[1.7,-.2,.1],[.3,.42,.2],[-.3,.42,.2]],.5,s*VX,15.7,-1.5,{rot:[0,-PI/2,0],bevel:.05})}
  if(o.valves!==false)for(const s of [1,-1])valve(k.part(s>0?'cyValveIn':'cyValveEx',s*VX,0,0),s<0);
 }
 // the plug hole at the back, or in front on the whole one
 if(full)k.cyl(steel,.5,.5,0,10.95,3.55,{axis:'z',seg:6});
}
/** A piston, pin at 0, crown at 2. rings: where each gap stands, in degrees. The gaps are drawn wide so they can be seen. */
function piston(k,o={}){
 const r=2.47,g=2.26,c=['aluminum',{color:'#cdd3d6',rough:.3}];
 k.lathe(c,[[0,2],[r,2,.05],[r,1.78],[g,1.78],[g,1.62],[r,1.62],[r,1.44],[g,1.44],[g,1.28],[r,1.28],[r,1.08],[g,1.08],[g,.84],[r,.84],[r,.66],[2.15,.66],[2.15,1.6],[0,1.6]],0,0,0,{seg:64});
 const h=o.gap?.95:0,a=-PI/2*0+h;const sk=[[2.2,-1.4],[2.2,.66],[r,.66],[r,-1.4,.04]];k.lathe(c,sk.concat([sk[0]]),0,0,0,{from:a,arc:2*PI-2*h,seg:64});if(h)for(const f of [a,-h])k.add(form.section(sk,f),cut);
 for(const s of [1,-1])k.cyl(c,.95,1,0,0,s*1.7,{axis:'z',seg:32});k.cyl(steel,.58,4.7,0,0,0,{axis:'z',seg:28});k.cyl(['paint',{color:'#15191c'}],.38,4.74,0,0,0,{axis:'z',seg:28});
 const R=(q,y,hh,m,w)=>q.lathe(m,[[g+.02,y-hh/2],[g+.02,y+hh/2],[r+.04,y+hh/2,.02],[r+.04,y-hh/2,.02],[g+.02,y-hh/2]],0,0,0,{seg:96,from:w,arc:2*PI-2*w});
 const l=[[1.7,.13,['chrome',{color:'#dfe4e8',rough:.16}]],[1.36,.13,['steel',{color:'#717a82',rough:.3}]],[.96,.2,['steel',{color:'#8d6f4d',rough:.34}]]];
 if(o.loose){o.loose.push(...l.map(([y,hh,m])=>{const q=keep(k.at());R(q,y,hh,m,.055);return q.group}))}else{const q=k.part('cyRings');for(const [y,hh,m] of l)R(q,y,hh,m,0)}
}
function rod(k){const m=['steel',{color:'#8e98a0',rough:.32}],L=F.rod;k.plate(m,[[-.62,1],[-.45,L-.6],[.45,L-.6],[.62,1]],.42,0,0,0,{bevel:.05});for(const s of [1,-1])k.box(m,.15,4.6,.8,s*.46,3.5,0,{r:.05,rot:[0,0,s*.03]});k.sleeve(m,1.42,.92,.32,0,0,0,{axis:'z',seg:44});k.sleeve(m,.92,.92,.3,0,L,0,{axis:'z',seg:36});k.sleeve(bronze,.64,.96,.07,0,L,0,{axis:'z',seg:36});for(const s of [1,-1])k.cyl(dark,.2,2,s*1.46,0,0,{seg:12})}

/* ---------- pictures that are drawn ---------- */
const DIAL=225*D,SWEEP=270*D;
/** A pressure gauge from 0 to 100 psi. */
const psi=name=>(g,w,h,q)=>{const c=w/2,R=w*.47,v=q.v||0;g.fillStyle='#f7f7f2';g.beginPath();g.arc(c,c,R,0,7);g.fill();for(let i=0;i<=60;i++){const a=-DIAL+SWEEP*i/60-PI*0,A=a-0+PI*.0,f=A-PI/2+PI/2,b=-PI*1.25+SWEEP*i/60,big=i%10===0,m=i%5===0;g.strokeStyle='#16212b';g.lineWidth=big?7:m?4:2;g.beginPath();g.moveTo(c+Math.cos(b)*R*.95,c+Math.sin(b)*R*.95);g.lineTo(c+Math.cos(b)*R*(big?.8:m?.85:.89),c+Math.sin(b)*R*(big?.8:m?.85:.89));g.stroke();if(big)text(g,String(i*2),c+Math.cos(b)*R*.64,c+Math.sin(b)*R*.64,w*.085,'#16212b',{a:'center',w:800})}
 text(g,name,c,c+R*.25,w*.058,'#16212b',{a:'center',w:800});text(g,'psi',c,c+R*.62,w*.06,'#5b6770',{a:'center'});const b=-PI*1.25+SWEEP*clamp(v,0,120)/120;g.strokeStyle='#c4251c';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(c-Math.cos(b)*R*.16,c-Math.sin(b)*R*.16);g.lineTo(c+Math.cos(b)*R*.82,c+Math.sin(b)*R*.82);g.stroke();g.fillStyle='#16212b';g.beginPath();g.arc(c,c,w*.045,0,7);g.fill()};
const BG='#070d12',INK='#cfe0e8';
const screen={
 ear:(g,W,H,q)=>{text(g,'SOUND OF AIR',34,50,42,'#7fd3ea',{w:800});[['Exhaust pipe',q.on?.9:0],['Intake pipe',q.on?.09:0],['Breather',q.on?.16:0]].forEach(([n,v],i)=>{const y=150+i*160;text(g,n,34,y-10,40,INK);g.fillStyle='#1c2932';g.fillRect(34,y+20,W-68,62);for(let k=0;k<30;k++)if(k/30<v){g.fillStyle='#4fb4f0';g.fillRect(38+k*(W-76)/30,y+25,(W-76)/30-6,52)}})},
 dial:(g,W,H,q)=>{const v=q.v||0,cx=W*.36,cy=H*.53,R=H*.42;text(g,'DIAL OF THE BORE GAUGE',34,40,34,'#7fd3ea',{w:800});g.fillStyle='#f7f7f2';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();for(let i=0;i<50;i++){const b=-PI/2+i/50*2*PI,big=i%5===0;g.strokeStyle='#16212b';g.lineWidth=big?6:2.5;g.beginPath();g.moveTo(cx+Math.cos(b)*R*.96,cy+Math.sin(b)*R*.96);g.lineTo(cx+Math.cos(b)*R*(big?.8:.88),cy+Math.sin(b)*R*(big?.8:.88));g.stroke();if(big)text(g,String(i<=25?i/2.5:(50-i)/2.5).replace(/\.0$/,''),cx+Math.cos(b)*R*.65,cy+Math.sin(b)*R*.65,34,'#16212b',{a:'center',w:800})}text(g,'0.001 in.',cx,cy+R*.33,27,'#5b6770',{a:'center'});const b=-PI/2+v/.02*2*PI;g.strokeStyle='#c4251c';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(b)*30,cy-Math.sin(b)*30);g.lineTo(cx+Math.cos(b)*R*.84,cy+Math.sin(b)*R*.84);g.stroke();g.fillStyle='#16212b';g.beginPath();g.arc(cx,cy,14,0,7);g.fill();
  const x=W*.7;text(g,'Zero is set at',x,170,30,INK,{w:600});text(g,'5.000 in.',x,220,46,'#fff',{w:800});text(g,'Depth',x,320,30,INK,{w:600});text(g,(q.d||0).toFixed(1)+' in.',x,370,46,'#fff',{w:800});if(q.say){text(g,'Bore here',x,470,30,INK,{w:600});text(g,q.say,x,520,46,'#ffd257',{w:800})}},
 wall:(g,W,H,q)=>{const hot=q.hot,ch=q.choke||0;text(g,hot?'BARREL WALL, HOT':'BARREL WALL, COLD',34,46,38,hot?'#ff9d5c':'#7fd3ea',{w:800});text(g,'bent 200 times too much',W-34,46,28,INK,{a:'right',w:600});const y0=110,y1=H-80,cx=W/2,R=250,at=u=>(hot?F.choke:0)*Math.pow(1-u,1.6)-ch*Math.pow(1-u,1.6),X=(u,s)=>cx+s*(R+at(u)/2*200*(R/2.5));
  g.setLineDash([10,10]);g.lineWidth=3;g.strokeStyle='#7f929c';for(const s of [1,-1]){g.beginPath();g.moveTo(cx+s*R,y0);g.lineTo(cx+s*R,y1);g.stroke()}g.setLineDash([]);
  for(const s of [1,-1]){g.fillStyle=hot?'#d2703c':'#6e8492';g.beginPath();g.moveTo(X(0,s),y1);for(let i=1;i<=30;i++)g.lineTo(X(i/30,s),y1-(y1-y0)*i/30);g.lineTo(cx+s*(R+120),y0);g.lineTo(cx+s*(R+120),y1);g.closePath();g.fill()}
  text(g,'head end',cx,y1-22,30,INK,{a:'center',w:600});text(g,'open end',cx,y0+22,30,INK,{a:'center',w:600});text(g,'dotted line: straight',cx,H-36,28,'#9fb2bc',{a:'center',w:600})},
 gap:(g,W,H,q)=>{const s=5200,gp=F.gap*s,t=(q.t||0)*s,cy=H*.6,cx=W/2;text(g,'THROUGH A MAGNIFIER',34,46,38,'#7fd3ea',{w:800});g.fillStyle='#59646c';g.fillRect(0,H-90,W,90);text(g,'cylinder wall',34,H-44,30,'#eef3f5',{w:600});g.fillStyle='#c5ccd1';g.fillRect(0,cy-70,cx-gp/2,H-90-cy+66);g.fillRect(cx+gp/2,cy-70,W,H-90-cy+66);text(g,'ring',60,cy+20,36,'#16212b',{w:800});text(g,'ring',W-60,cy+20,36,'#16212b',{a:'right',w:800});
  const fits=q.t<=F.gap+.0005,bot=fits?H-110:cy-74;g.fillStyle='#e2b521';g.fillRect(cx-t/2,90,t,bot-90);text(g,'feeler leaf',cx+t/2+18,130,30,'#ffe08a',{w:600})},
 run:(g,W,H,q)=>{const p=q.p||0;text(g,'POWER',34,60,44,'#7fd3ea',{w:800});text(g,Math.round(p)+' %',W-40,60,76,'#fff',{a:'right',w:800});const b=(y,n,v,l,r)=>{text(g,n,34,y-6,36,INK);g.fillStyle='#1c2932';g.fillRect(34,y+24,W-68,56);g.fillStyle='#4fb4f0';g.fillRect(34,y+24,(W-68)*clamp(v,0,1),56);text(g,l,34,y+108,26,'#9fb2bc',{w:600});text(g,r,W-34,y+108,26,'#9fb2bc',{a:'right',w:600})};b(170,'Gas pushes the rings against the wall',p/100,'weak','strong');b(360,'Heat in the cylinder head',Math.pow(p/100,1.5),'cool','hot');if(q.say)text(g,q.say,W/2,H-50,38,'#ffd257',{a:'center',w:800})},
 torque:(g,W,H,q)=>{text(g,'TORQUE',34,56,44,'#7fd3ea',{w:800});text(g,String(Math.round(q.v||0)),W*.5,H*.55,230,'#fff',{a:'center',w:800});text(g,'lb-ft',W-40,H*.75,50,INK,{a:'right',w:600});text(g,q.say||'',W/2,H-44,40,'#ffd257',{a:'center',w:800})}};
const show=(g,W,H,q)=>{g.fillStyle=BG;g.fillRect(0,0,W,H);screen[q.mode]?.(g,W,H,q)};
/** What a borescope sees: an exhaust valve in its seat. kind 0 even gray and tan, 1 a hot edge, 2 thick red but even. */
const scopeView=kind=>Rig.print(900,900,(g,W,H)=>{
 const r=Rig.rng(41+kind*7),cx=W/2+[8,-14,16][kind],cy=H/2+[14,6,-10][kind],R=W*.31;g.fillStyle='#05080a';g.fillRect(0,0,W,H);g.save();g.beginPath();g.arc(W/2,H/2,W*.47,0,7);g.clip();
 const b=g.createRadialGradient(cx,cy,R*.8,cx,cy,W*.6);b.addColorStop(0,'#a3937c');b.addColorStop(.6,'#6d5f4e');b.addColorStop(1,'#1d1813');g.fillStyle=b;g.fillRect(0,0,W,H);
 for(let i=0;i<900;i++){const a=r()*7,d=R*1.12+r()*W*.3;g.fillStyle=`rgba(${r()>.5?'225,205,175':'30,22,16'},${.05+r()*.16})`;g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.5+r()*7,0,7);g.fill()}
 g.fillStyle='#17120e';g.beginPath();g.ellipse(cx+W*.36,cy-W*.2,W*.07,W*.095,.5,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#b7a88e';g.stroke();   // the other plug hole
 g.fillStyle='#d5d8d6';g.beginPath();g.arc(cx,cy,R*1.12,0,7);g.fill();g.fillStyle='#2b241d';g.beginPath();g.arc(cx,cy,R*1.03,0,7);g.fill();
 const C=[['#8d8577','#a99b84','#7a6a56','#b5ab99'],['#8d8577','#a08d74','#7d6850','#b3a892'],['#a4553c','#b8694a','#8d4331','#a9907b']][kind],q=g.createRadialGradient(cx,cy,0,cx,cy,R);q.addColorStop(0,C[0]);q.addColorStop(.42,C[1]);q.addColorStop(.72,C[2]);q.addColorStop(.92,C[2]);q.addColorStop(1,C[3]);g.fillStyle=q;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
 for(let i=0;i<1500;i++){const a=r()*7,d=Math.sqrt(r())*R*.95,l=r()>.5;g.fillStyle=l?`rgba(235,215,190,${.04+r()*.14})`:`rgba(45,25,15,${.05+r()*.18})`;g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1+r()*(kind===2?9:6),0,7);g.fill()}
 for(let i=1;i<5;i++){g.strokeStyle='rgba(40,28,20,.22)';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R*i/5,0,7);g.stroke()}
 if(kind===1){g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();const a=2.45,ox=cx+Math.cos(a)*R*1.12,oy=cy+Math.sin(a)*R*1.12,z=g.createRadialGradient(ox,oy,R*.1,ox,oy,R*.72);z.addColorStop(0,'#a3b48a');z.addColorStop(.55,'#b1b691');z.addColorStop(.8,'rgba(196,178,120,.75)');z.addColorStop(1,'rgba(150,120,80,0)');g.fillStyle=z;g.fillRect(0,0,W,H);g.restore()}
 const e=g.createRadialGradient(W/2,H/2,W*.3,W/2,H/2,W*.47);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=e;g.fillRect(0,0,W,H);g.restore()});
const LOG=[{n:'A',l:['Dec 30, 2026. No. 1 cylinder was','low. Fixed it. Test run: good.'],sig:'(signature)',no:'0000000, mechanic A&P'},
 {n:'B',l:['Dec 30, 2026. No. 1 cylinder 58/80,','air at exhaust. Installed overhauled','cylinder per H5-1 manual, section 7.','Test: 76/80. No leaks.'],sig:'(signature)',no:'0000000, mechanic A&P'},
 {n:'C',l:['No. 1 cylinder 58/80, air at the','exhaust. Installed overhauled','cylinder per H5-1 manual, section 7.','Test: 76/80. No leaks.'],sig:'(signature)',no:'0000000, mechanic A&P'}];
const logPage=o=>Rig.print(720,820,(g,W,H)=>{g.fillStyle='#fbf8ec';g.fillRect(0,0,W,H);g.fillStyle='#23415a';g.fillRect(0,0,W,96);text(g,'ENGINE LOG',36,50,46,'#fff',{w:800});text(g,o.n,W-44,50,64,'#ffd257',{a:'right',w:800});for(let i=0;i<6;i++){g.fillStyle='#c9d4da';g.fillRect(30,196+i*74,W-60,3)}o.l.forEach((t,i)=>text(g,t,36,166+i*74,38,'#1b2f6b',{w:600}));text(g,'Signed',36,640,28,'#5b6770');text(g,o.sig,170,640,42,'#1b2f6b',{w:600});text(g,'Certificate',36,706,28,'#5b6770');g.fillStyle='#c9d4da';g.fillRect(190,728,W-230,3);if(o.no)text(g,o.no,194,702,42,'#1b2f6b',{w:600});text(g,'Form designed by J. A. Orcutt',36,H-34,24,'#5b6770')});

G.cylinders=()=>{
 const S={},H={S,a:0,push:0},out=Rig.gear((k,part)=>{
  bench(part);const station=stations(part,S);
  { // ---------- the training engine
   const st=station('engineSet'),SC=.255;const E=keep(st.part('cyEngine',.1,8.9*SC,0));E.group.scale.setScalar(SC);H.engine=E.group;
   // stand
   const sd=E.part('cyStand');for(const x of [-3.2,3.2])sd.box(yellow,1.1,5,1.2,x,-6.2,0,{r:.12});sd.box(yellow,9,.6,1.2,0,-8.55,2.6,{r:.12});sd.box(yellow,9,.6,1.2,0,-8.55,-2.6,{r:.12});for(const x of [-3.2,3.2])sd.box(yellow,1.2,.6,6.4,x,-8.55,0,{r:.1});sd.box(yellow,6,.7,.8,0,-6.2,0,{r:.1});card(sd,['TRAINING ENGINE H5-1','Designed by J. A. Orcutt'],5,1.15,0,-6.2,.62,{sub:true});
   // crankcase, open in front
   const cc=E.part('cyCase');cc.plate(grey,[[-2.78,6.05],[-4.3,6.05,.3],[-4.3,-4,.8],[4.3,-4,.8],[4.3,6.05,.3],[2.78,6.05],[2.78,5.4],[3.75,5.2,.4],[3.75,-3.5,.7],[-3.75,-3.5,.7],[-3.75,5.2,.4],[-2.78,5.4]],5.8,0,0,-.1,{bevel:.05});cc.plate(grey,[[-4.2,-3.9,.7],[4.2,-3.9,.7],[4.2,5.9],[-4.2,5.9]],.35,0,.0,-3.1,{holes:[[0,0,1.16]],bevel:.05});cc.sleeve(bronze,1.3,.6,.14,0,0,-3.1,{axis:'z',seg:40});
   const br=E.part('cyBreather');br.cyl(dark,.5,.4,4.4,3.6,0,{axis:'x',seg:24});br.tube(hose('#23292d'),[[4.5,3.6,0],[6,3.6,0],[6,1.2,0]],.36,{bend:.8,seg:16});
   // crankshaft and club propeller
   const cr=keep(E.part('cyCrank'));H.crank=cr.group;const web=[];for(let i=0;i<=20;i++){const f=PI*i/20;web.push([Math.cos(f)*1.25,2+Math.sin(f)*1.25])}web.push([-1.5,-.6,.4],[-2.1,-2.6,.5],[2.1,-2.6,.5],[1.5,-.6,.4]);
   for(const z of [.86,-.86])cr.plate(['steel',{color:'#7b868e',rough:.4}],web,.6,0,0,z,{bevel:.07});cr.cyl(bright,1.06,1.2,0,2,0,{axis:'z',seg:40});cr.cyl(bright,1.12,5,0,0,-3.6,{axis:'z',seg:44});cr.cyl(bright,1.1,.5,0,0,1.35,{axis:'z',seg:44});cr.cyl(['paint',{color:'#ffd21f'}],.18,.04,0,2.95,1.18,{axis:'z',seg:16});
   const pr=cr.part('cyClub',0,0,-6.4);pr.cyl(wood,1.9,1.9,0,0,0,{axis:'z',seg:48,bevel:.15});pr.cyl(steel,1.7,.2,0,0,1.0,{axis:'z',seg:44});for(let i=0;i<6;i++)pr.cyl(dark,.24,.3,Math.cos(i*PI/3)*1.25,Math.sin(i*PI/3)*1.25,1.2,{axis:'z',seg:6});
   {const bl=skinOf(26,30,(u,v)=>{const r=1.3+6.9*v,f=u*2*PI,ch=mix(1.9,2.7,smooth(v*1.6))*(v>.93?Math.sqrt(Math.max(0,1-Math.pow((v-.93)/.0702,2))):1),th=mix(1.5,.35,smooth(v*1.2)),b=mix(52,24,v)*D,x=Math.cos(f)*ch/2,y=Math.sin(f)*th/2*(1+.3*Math.cos(f));return[x*Math.cos(b)-y*Math.sin(b),r,x*Math.sin(b)+y*Math.cos(b)]});for(const s of [0,PI]){pr.add(bl,['wood',{color:'#9a6a3c',side:T.DoubleSide}],0,0,0,[0,0,s+PI/2]);pr.box(['paint',{color:'#ffd21f'}],.9,.05,.05,Math.cos(s)*7.6,0,.9,{r:.01})}}
   const ac=keep(E.part('cyArc',0,0,-6.4));H.arc=ac.group;ac.ring(['glass',{color:'#ff4a3a',clear:.75,glow:'#ff4a3a'}],8.45,.1,0,0,0,{axis:'z',seg:96});ghost(ac.group);
   const pi=keep(E.part('cyPiston'));H.piston=pi.group;piston(pi,{gap:true});const ro=keep(E.part('cyRod'));H.rod=ro.group;rod(ro);
   // the cut cylinder, its pipes and the hose adapter
   const cu=keep(E.part('cyCut'));H.cut=cu.group;cylinder(cu);for(const f of [100,140,180,220,260])cu.cyl(dark,.27,.32,Math.sin(f*D)*3.12,6.56,Math.cos(f*D)*3.12,{seg:6});
   const pipes=(q,ex,n)=>{const s=ex?-1:1,p=q.part(n);p.box(ex?heat:dark,.28,1.35,1.7,s*3.9,12.5,0,{r:.06});p.tube(ex?heat:['powder',{color:'#2d3f4c'}],[[s*3.9,12.5,0],[s*5.7,12.5,0],[s*5.7,8.6,0]],.56,{bend:1.1,seg:22});p.ring(ex?heat:dark,.56,.07,s*5.7,8.6,0,{seg:28});for(const z of [.65,-.65])p.cyl(dark,.17,.2,s*4.08,12.5,z,{axis:'x',seg:6})};
   pipes(cu,false,'cyIntakePipe');pipes(cu,true,'cyExhaustPipe');
   const ad=keep(cu.part('cyAdapter'));H.adapter=ad.group;ad.cyl(bronze,.42,1.6,0,10.85,-3.0,{axis:'z',seg:6});ad.cyl(steel,.34,.8,0,10.85,-4.1,{axis:'z',seg:20});
   const ho=keep(st.part('cyHose'));H.hose=ho.group;ho.wire(hose('#1f5f8f'),[[.1,8.9*SC+10.85*SC,-4.3*SC],[.3,5.15,-1.75],[1.9,4.9,-1.85],[2.9,3.4,-1.2],[3.1,2.5,-.7],[3.3,2.05,-.28]],.07,{seg:10,steps:50});
   // air that leaks
   const bd=keep(cu.part('cyAir'));H.beads=bd.group;H.bead=[];for(let i=0;i<16;i++){const b=keep(bd.at());b.ball(['glass',{color:'#9be0ff',clear:.92,glow:'#59c2f5'}],.17,0,0,0,{seg:10});H.bead.push(b.group)}ghost(bd.group);
   const path=new T.CatmullRomCurve3([[-1.9,10.95],[-2.2,11.15],[-2.0,11.42],[-1.6,11.8],[-1.95,12.3],[-3.2,12.5],[-5.1,12.5],[-5.7,11.7],[-5.7,8.4],[-5.7,6.4]].map(([x,y])=>V(x,y,.62)));H.leak=t=>{H.beads.visible=true;H.bead.forEach((b,i)=>path.getPointAt((i/16+t)%1,b.position));shade()};
   // the whole cylinder and what comes off it
   const fu=keep(E.part('cyFull'));H.full=fu.group;const wh=keep(fu.part('cyBarrel'));H.whole=wh.group;cylinder(wh,{full:true});
   const nt=keep(fu.part('cyNuts'));H.nutSet=nt.group;for(let i=0;i<8;i++){const f=(i+.5)*PI/4;nt.cyl(['steel',{color:'#d6b25a',rough:.35}],.33,.42,Math.sin(f)*3.12,6.62,Math.cos(f)*3.12,{seg:6});nt.cyl(steel,.16,.75,Math.sin(f)*3.12,6.7,Math.cos(f)*3.12,{seg:12})}
   const pp=keep(fu.part('cyPipes'));H.pipeSet=pp.group;pipes(pp.at(),false,'cyPipeA');pipes(pp.at(),true,'cyPipeB');
   const cv=keep(fu.part('cyCover'));H.cover=cv.group;cv.box(cast,7,.28,6.2,0,13.7,.2,{r:.1});cv.box(cast,6.2,1.9,5.4,0,14.7,.2,{r:.7});for(const x of [-3.15,3.15])for(const z of [-2.4,.2,2.8])cv.cyl(dark,.2,.25,x,13.95,z,{seg:6});card(cv,'H5-1',2.2,.8,0,14.7,2.915,{bg:'#8b949a'});
   const ps=keep(fu.part('cyPush'));H.pushSet=ps.group;for(const x of [-1.05,1.05]){ps.cyl(['steel',{color:'#cfd5da',rough:.2}],.42,7.3,x,9.6,4.15,{seg:24});for(const y of [6.1,13.0])ps.ring(hose('#7b2a22'),.42,.12,x,y,4.15,{seg:24})}
   const bs=E.part('cyBoss');bs.box(grey,3.6,1.6,2.0,0,5.1,3.6,{r:.25});bs.group.userData.keep=true;H.boss=bs.group;
   const cl=keep(E.part('cyCloth'));H.cloth=cl.group;cl.add(skinOf(20,60,(u,v)=>{const f=v*2*PI,r=mix(1.1,3.3,u);return[Math.sin(f)*r,6.15+.35*Math.sin(f*5+u*4)*u*.5+.5*(1-u)+.12*Math.sin(f*9),Math.cos(f)*r]}),['cloth',{color:'#b5493c',side:T.DoubleSide}]);
   H.turn=a=>{H.a=a;H.crank.rotation.z=-a*D;const x=2*Math.sin(a*D),y=2*Math.cos(a*D),p=y+Math.sqrt(F.rod*F.rod-x*x);H.piston.position.y=p;H.rod.position.set(x,y,0);H.rod.rotation.z=Math.atan2(x,p-y);H.push=Math.round(Math.abs(Math.sin(a*D))*(1+2*Math.cos(a*D)/F.rod)*88);shade()};

   // the differential tester
   const te=keep(st.part('cyTester',3.35,0,.1));H.tester=te.group;te.box(dark,3.2,.12,1.4,0,.06,-.3,{r:.04});te.box(blue,3.7,3.35,.28,0,1.85,-.35,{r:.12});te.print(Rig.print(960,150,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'DIFFERENTIAL PRESSURE TESTER',w/2,50,46,'#16212b',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,110,32,'#5b6770',{a:'center'})}),3.2,.5,0,.52,-.2);
   for(const [n,x,l,key] of [['cyGaugeA',-.92,'SUPPLY','gA'],['cyGaugeB',.92,'CYLINDER','gB']]){const q=te.part(n,x,2.5,-.15);q.cyl('chrome',.88,.3,0,0,0,{axis:'z',seg:56,bevel:.05});H[key]=live(560,560,psi(l),{glow:.25});q.add(new T.CircleGeometry(.8,56),H[key].m,0,0,.155).castShadow=false;q.cyl(bronze,.12,.5,0,-1.05,0,{seg:12})}
   te.cyl(bronze,.13,1.9,0,1.35,-.12,{axis:'x',seg:16});const kn=keep(te.part('cyReg',-.92,1.32,.05));kn.cyl(['plastic',{color:'#1a1e21'}],.36,.36,0,0,.12,{axis:'z',seg:36,bevel:.05});for(let i=0;i<18;i++){const f=i/18*2*PI;kn.box(['plastic',{color:'#1a1e21'}],.05,.05,.3,Math.cos(f)*.36,Math.sin(f)*.36,.12,{r:.012})}kn.box(['paint',{color:'#fff'}],.05,.24,.02,0,.19,.305,{r:.005});
   const vl=keep(te.part('cyShut',.55,1.32,.05));H.shut=vl.group;vl.cyl(bronze,.2,.26,0,0,.05,{axis:'z',seg:24});vl.box(['powder',{color:'#c9302c'}],.72,.15,.1,.25,0,.22,{r:.04});te.wire(hose('#9b2f28'),[[-1.4,1.35,-.4],[-2.1,1.2,-.7],[-2.2,.3,-1.4],[-1.4,.1,-2.4]],.07,{seg:10});
   H.air=(v,share=F.shows/F.supply)=>{H.psi=v;H.psiB=v*share;H.gA.set({v});H.gB.set({v:v*share})};
  }
  { // ---------- the screen on its post
   const m=keep(part('cyScreen'));H.mon=m.group;m.box(['powder',{color:'#2c353b'}],3.7,2.45,.18,0,0,0,{r:.08});H.scr=live(1000,640,show,{glow:.6});m.print(H.scr.m,3.5,2.24,0,0,.095);m.cyl(dark,.07,3.0,0,-2.5,-.2,{seg:18});m.cyl(dark,.7,.08,0,-3.95,-.2,{seg:32})}
  { // ---------- three borescope pictures
   const s=station('scopeSet');[-1.75,.85,3.45].forEach((x,i)=>{const n='cyScope'+'ABC'[i],q=s.part(n,x,1.85,-.7,[-.12,0,0]);q.box(['powder',{color:'#1d2327'}],2.55,2.95,.22,0,.1,0,{r:.12});q.print(scopeView([2,0,1][i]),2.3,2.3,0,.3,.115);q.print(Rig.print(300,80,(g,w,h)=>{g.fillStyle='#1d2327';g.fillRect(0,0,w,h);text(g,'ABC'[i],w/2,h/2+2,70,'#ffd257',{a:'center',w:800})}),1.1,.3,0,-1.12,.115);s.box(dark,1.6,.1,1.2,x,.05,-.7,{r:.03});s.box(dark,.2,.6,.12,x,.3,-.85,{r:.03})});
   const h=s.part('cyBorescope',.4,.16,1.75,[0,.25,0]);h.cyl(['rubber',{color:'#23292d'}],.17,1.5,0,0,0,{axis:'x',seg:24,bevel:.05});h.box(['plastic',{color:'#d9781e'}],.7,.36,.5,.95,.02,0,{r:.1});h.box(['paint',{color:'#0c1115'}],.5,.02,.36,.95,.21,0,{r:.01});h.wire(['rubber',{color:'#15191c'}],[[-.75,0,0],[-1.5,.02,.1],[-2.3,-.04,.5],[-3.0,-.06,.3],[-3.5,-.06,-.1]],.05,{seg:10,steps:40});h.cyl(steel,.062,.32,-3.62,-.06,-.2,{rot:[0,.7,PI/2],seg:14})}
  { // ---------- the head after a dye check
   const s=station('headSet'),q=s.part('cyHead',1.3,2.45,-.6,[-PI/2-.22,0,0]);q.group.scale.setScalar(.56);const y=-10.3;const u=q.at(0,y,0),dev=['paint',{color:'#e8e6df',rough:.8,side:T.DoubleSide}];
   u.lathe(alu,fins(10.3,12.6,2.5,2.95,3.8,.34,.1).concat([[2.5,10.3]]),0,0,0,{seg:96});u.lathe(dev,[[0,11.27],[2.15,11.24,.2],[2.5,10.85],[2.5,10.3]],0,0,0,{seg:72});u.cyl(alu,2.9,.5,0,12.4,0,{seg:60});
   for(const x of [VX,-VX]){const r=x>0?1.02:.9;u.sleeve(['steel',{color:'#cfd4d7',rough:.22}],r,.1,.16,x,11.2,0,{seg:48});u.cyl(['paint',{color:'#15110e'}],r-.15,.05,x,11.225,0,{seg:44});u.sleeve(bronze,.3,.3,.12,x,11.15,0,{seg:24})}
   for(const z of [1.75,-1.75]){u.sleeve(bronze,.42,.16,.1,0,11.16,z,{seg:36});u.cyl(['paint',{color:'#15110e'}],.32,.05,0,11.18,z,{seg:32})}
   const line=(n,pts,r,m)=>{const p=q.part(n);p.tube(m,pts.map(([a,b,c])=>[a,b+y,c]),r,{soft:true,seg:8,steps:40});return p},red=['paint',{color:'#d3122b',rough:.5}];
   // exhaust is the smaller seat, at -x
   line('cyCrackA',[[-.33,11.15,1.47],[-.44,11.14,1.32],[-.42,11.14,1.2],[-.58,11.14,1.05],[-.6,11.14,.92],[-.73,11.15,.8]],.04,red);
   line('cyCrackB',[[2.62,10.28,2.42],[2.55,10.27,2.36],[2.53,10.27,2.27],[2.43,10.27,2.2],[2.4,10.27,2.12]],.04,red);
   line('cyScratch',[[.95,11.15,-1.3],[1.35,11.15,-1.5],[1.6,11.16,-1.42]],.035,['steel',{color:'#6f777c',rough:.4}]);
   {const p=q.part('cyCarbon'),r=Rig.rng(5);for(let i=0;i<26;i++){const a=r()*7,d=r()*.34;p.ball(['paint',{color:'#1a1614',rough:.95}],.05+r()*.08,-1.35+Math.cos(a)*d,11.21+y,-1.5+Math.sin(a)*d*.8,{seg:10})}}
   s.box(blue,3.2,.25,2.2,1.3,.12,-1.1,{r:.06});s.box(blue,.5,2.4,.5,1.3,1.2,-1.75,{r:.06});
   const can=s.part('cyDye',4.6,0,.6);for(const [x,c,l] of [[0,'#c4252f','DYE'],[.95,'#e9edef','DEVELOPER']]){can.cyl(['gloss',{color:c}],.38,1.5,x,.75,0,{seg:36});can.cyl(steel,.3,.12,x,1.55,0,{seg:30});can.cyl(['plastic',{color:'#eee'}],.13,.22,x,1.7,0,{seg:18});can.print(Rig.print(220,90,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);text(g,l,w/2,h/2+2,34,'#16212b',{a:'center',w:800})}),.56,.23,x,.8,.386)}}
  { // ---------- upside down, with the bore gauge
   const s=station('boreSet'),SC=.42,B=keep(s.part('cyBoreCyl',.2,0,0));B.group.scale.setScalar(SC);const u=B.at(0,13.6,0,[0,0,PI]);cylinder(u,{valves:false});s.box(wood,1,.32,1.5,-.75,.16,-1.1,{r:.04});s.box(wood,1,.32,1.5,1.15,.16,-1.1,{r:.04});B.group.position.y=.3-0;
   // the open end is at 13.6 - 5.1 = 8.5
   const g=keep(B.part('cyBoreGauge'));H.gauge=g.group;g.cyl(steel,.42,.7,0,0,0,{seg:28});g.cyl(steel,.3,4.6,0,0,0,{axis:'x',seg:24});for(const x of [2.35,-2.35])g.ball('chrome',.16,x,0,0,{seg:14});for(const z of [-1])g.cyl(steel,.2,.9,0,0,z*.5,{axis:'z',seg:18});g.cyl(steel,.22,6.4,0,3.3,0,{seg:20});g.cyl(wood,.42,1.1,0,5.6,0,{seg:28,bevel:.1});
   g.cyl(['paint',{color:'#23292e'}],1.25,.5,0,7.6,0,{axis:'z',seg:52});H.face=live(420,420,(c,w,h,q)=>{c.fillStyle='#f7f7f2';c.fillRect(0,0,w,h);for(let i=0;i<50;i++){const b=i/50*2*PI;c.strokeStyle='#16212b';c.lineWidth=i%5?2:6;c.beginPath();c.moveTo(w/2+Math.cos(b)*200,h/2+Math.sin(b)*200);c.lineTo(w/2+Math.cos(b)*(i%5?182:165),h/2+Math.sin(b)*(i%5?182:165));c.stroke()}const b=-PI/2+(q.v||0)/.02*2*PI;c.strokeStyle='#c4251c';c.lineWidth=9;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+Math.cos(b)*170,h/2+Math.sin(b)*170);c.stroke()},{glow:.2});g.add(new T.CircleGeometry(1.14,48),H.face.m,0,7.6,.27).castShadow=false;
   H.depth=d=>{H.d=d;const v=wear(d);H.gauge.position.y=8.5-d;H.face.set({v});H.scr.set({mode:'dial',v,d});shade()};
   const hg=keep(B.part('cyHot'));H.hot=hg.group;hg.cyl(['glass',{color:'#ff7a2a',clear:.34,glow:'#ff5a10'}],3.95,3.2,0,1.75,0,{seg:44});ghost(hg.group)}
  { // ---------- the leak check
   const s=station('leakSet'),SC=.5,B=keep(s.part('cyLeakCyl',.9,-4.9*SC,-.3));B.group.scale.setScalar(SC);cylinder(B,{valves:false});for(const x of [-1,1])s.box(wood,.8,.5,2,.9+x*1.25,.25,-1.0,{r:.05});
   B.group.position.y=-4.7*SC+.1;for(const e of [1,-1])valve(B.part(e>0?'cyLeakIn':'cyLeakEx',e*VX,0,0),e<0,{bare:true});
   const lq=keep(B.part('cyLiquid'));H.liquid=lq.group;const blu=['glass',{color:'#3f9bd8',clear:.6,glow:'#1a4f78',side:T.DoubleSide}];lq.lathe(blu,[[0,12.02],[.8,12.02],[.76,11.5],[.3,11.5],[.3,11.51]],-VX-.06,0,0,{seg:36});ghost(lq.group);
   const dr=keep(B.part('cyDrops'));H.drops=dr.group;H.drop=[];for(let i=0;i<5;i++){const b=keep(dr.at());b.ball(blu,.15,0,0,0,{seg:12});H.drop.push(b.group)}ghost(dr.group);H.dripAt=t=>{H.drop.forEach((b,i)=>{const u=(t+i/5)%1;b.position.set(-VX-.72+(i%2)*.15,11.15-u*u*5.6,.45)});shade()};
   const bo=keep(s.part('cyBottle',4.2,.6,1.2));H.bottle=bo.group;bo.lathe(['plastic',{color:'#dfe6e9',rough:.35}],[[0,.72],[.14,.72],[.14,.55],[.36,.36,.12],[.36,-.6,.06],[0,-.6]],0,0,0,{seg:36});bo.cyl(['plastic',{color:'#c9302c'}],.17,.16,0,.76,0,{seg:24});bo.tube(['plastic',{color:'#c9302c'}],[[0,.8,0],[0,1.12,0],[-.42,1.24,0]],.045,{bend:.1,seg:10});bo.print(Rig.print(240,220,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);text(g,'SOLVENT',w/2,70,46,'#16212b',{a:'center',w:800});text(g,'flammable',w/2,140,38,'#b5161c',{a:'center'})}),.5,.46,0,-.1,.366);
   H.spots=()=>{const p=(x,y,z)=>B.group.localToWorld(V(x,y,z));return{port:p(-3.7,12.5,.9),chamber:p(0,9.2,.8),guide:p(-VX,15.2,.6)}};
   const la=keep(B.part('cyLap',-VX,0,0));H.lap=la.group;la.cyl(wood,.32,2.4,0,8.7,0,{seg:28,bevel:.08});la.cyl(['rubber',{color:'#8d3a2f'}],.62,.5,0,10.95,0,{seg:32,r2:.8});la.cyl(wood,.2,.9,0,10.3,0,{seg:20})}
  { // ---------- ring, feeler gauge, piston
   const s=station('ringSet'),B=keep(s.part('cyRingCyl',1.1,.1,-.2));H.ringCyl=B.group;B.group.scale.setScalar(.62);B.sleeve(barrel,2.72,2.6,.22,0,1.3,0,{seg:72});B.lathe(bore,[[2.5,2.6],[2.5,0]],0,0,0,{seg:72});B.lathe(barrel,fins(-.1,1.0,2.6,2.76,3.4,.3,.1).concat([[2.6,-.1]]),0,0,0,{seg:72});B.lathe(barrel,[[2.7,1.65],[3.6,1.65],[3.6,1.3],[2.7,1.3],[2.7,1.65]],0,0,0,{seg:72});for(let i=0;i<8;i++)B.cyl(['paint',{color:'#14181a'}],.22,.02,Math.sin((i+.5)*PI/4)*3.18,1.66,Math.cos((i+.5)*PI/4)*3.18,{seg:20});
   const w=.018;B.part('cyRing').lathe(['chrome',{color:'#e4e8eb',rough:.16}],[[2.26,2.05],[2.26,2.18],[2.49,2.18,.02],[2.49,2.05,.02],[2.26,2.05]],0,0,0,{seg:120,from:PI+w,arc:2*PI-2*w});
   const f=keep(B.part('cyFeeler',0,2.3,-2.38));H.feeler=f.group;H.leaf=keep(f.at()).group;const lf=H.leaf;{const kk=form;const m=new T.Mesh(kk.box(1,1.6,.4,.004),Rig.skin('steel',{color:'#e3c24a',rough:.25}));m.position.y=.75;m.castShadow=true;lf.add(m)}f.box(dark,.32,2.3,.55,0,2.4,0,{r:.08});f.cyl(steel,.14,.42,0,3.3,0,{axis:'x',seg:18});
   H.feel=t=>{H.t=t;H.leaf.scale.x=t*1.6;H.feeler.position.y=t<=F.gap+.0005?2.15:2.42;H.scr.set({mode:'gap',t});shade()};
   const P=keep(s.part('cyRingPiston',1.1,1.0,-.1));H.ringPiston=P.group;P.group.scale.setScalar(.7);H.rings=[];piston(P,{loose:H.rings});H.stagger=l=>{H.rings.forEach((g,i)=>g.rotation.y=l[i]*D);shade()}}
  { // ---------- the base nuts
   const s=station('nutSet'),B=s.part('cyPad',1,.0,-.3);B.group.scale.setScalar(.6);B.box(grey,8.6,1.4,8.2,0,.7,0,{r:.25});B.lathe(barrel,[[2.5,2.7],[2.76,2.7],[2.76,1.75],[3.95,1.75,.05],[3.95,1.4],[2.5,1.4],[2.5,2.7]],0,0,0,{seg:80});B.lathe(bore,[[2.5,2.7],[2.5,.6]],0,0,0,{seg:72});B.lathe(cut,[[2.51,2.71],[2.75,2.71]],0,0,0,{seg:72});B.cyl(['paint',{color:'#101417'}],2.49,.02,0,1.42,0,{seg:60});
   const nut=(q,r,m)=>{q.cyl(steel,r*1.35,.1,0,0,0,{seg:32});q.cyl(m,r,.55,0,.32,0,{seg:6,bevel:.05,steps:1});q.cyl(steel,r*.52,1.05,0,.45,0,{seg:20})};H.nutAt={};
   [['A',-45],['B',45],['C',135],['D',225]].forEach(([n,f])=>{const x=Math.sin((f+180)*D)*3.38,z=Math.cos((f+180)*D)*3.38,q=B.part('cyNut'+n,x,1.75,z);nut(q,.52,['steel',{color:'#d6b25a',rough:.35}]);H.nutAt[n]=[x,z];B.print(Rig.print(90,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,n,w/2,h/2+3,76,'#fff',{a:'center',w:800})},{transparent:true}),.75,.75,x*1.36,1.415,z*1.36,FLAT)});
   for(let i=0;i<4;i++){const q=B.at(Math.sin(i*PI/2)*3.38,1.75,Math.cos(i*PI/2)*3.38);nut(q,.34,dark)}
   const t=keep(B.part('cyWrench'));H.wrench=t.group;t.cyl(steel,.72,.5,0,.35,0,{seg:32});t.cyl(steel,.4,.7,0,.85,0,{seg:28});t.cyl(steel,.62,.5,0,1.35,0,{seg:36,bevel:.1});t.cyl(steel,.22,6.4,3.5,1.35,0,{axis:'x',seg:24});t.cyl(['steel',{color:'#4b555c',rough:.55}],.34,2.6,7.6,1.35,0,{axis:'x',seg:32,bevel:.06});for(let i=0;i<14;i++)t.ring(dark,.34,.02,6.6+i*.15,1.35,0,{axis:'x',thin:6,seg:28});t.cyl(['plastic',{color:'#c9302c'}],.33,.3,9.05,1.35,0,{axis:'x',seg:28});
   H.wrenchTo=(n,sw=0)=>{const [x,z]=H.nutAt[n];H.wrench.visible=true;H.wrench.position.set(x,1.75,z);H.wrench.rotation.y=(x>0?0:0)-.25-sw;shade()}}
  { // ---------- three entries
   const s=station('logSet');LOG.forEach((o,i)=>{const q=s.part('cyLog'+o.n,-1.9+i*2.7,1.62,-.4,[-.2,0,0]);q.box(['cloth',{color:'#23415a'}],2.62,3.02,.12,0,0,-.07,{r:.04});q.print(logPage(o),2.5,2.85,0,0,.0);s.box(wood,1.8,.2,.8,-1.9+i*2.7,.1,-.2,{r:.04})})}
 },{scale:1});
 H.group=out;H.attach=()=>{};
 const mon=(o,x,y,z,b=1)=>{H.mon.visible=true;H.mon.position.set(x,y,z);H.mon.rotation.set(-.08,-.16,0);H.mon.scale.setScalar(b);H.scr.set(o)};
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{
  const eng=name==='engine'||name==='strip',st={engine:'engine',strip:'engine',scope:'scope',head:'head',bore:'bore',leak:'leak',rings:'ring',nuts:'nut',log:'log'}[name];for(const n in S)S[n].visible=n===st+'Set';H.mon.visible=false;H.push=0;
  if(eng){const s=name==='strip';H.cut.visible=!s;H.full.visible=H.boss.visible=s;H.tester.visible=!!o.tester;H.hose.visible=H.adapter.visible=!!o.tester||!!o.ear;H.hose.visible=!!o.tester;H.arc.visible=!!o.arc;H.beads.visible=false;H.cloth.visible=false;H.shut.rotation.z=o.open?0:PI/2;for(const g of [H.whole,H.nutSet,H.pipeSet,H.cover,H.pushSet]){g.visible=true;g.position.set(0,0,0)}H.turn(o.at||0);if(!o.tester)H.push=0;H.air(o.psi||0,o.share);
   if(o.ear)mon({mode:'ear',on:true},3.7,5.0,-.8,1);if(o.run)mon({mode:'run',p:o.run},3.75,5.0,-.8,1.05)}
  if(name==='bore'){H.gauge.visible=!o.choke;H.hot.visible=false;if(o.choke){H.d=0;mon({mode:'wall',hot:true,choke:0},3.7,5.0,-1,1.15)}else{mon({mode:'dial',v:0,d:0},3.9,5.0,-1,1.1);H.depth(o.d||.6)}}
  if(name==='leak'){H.liquid.visible=H.drops.visible=H.lap.visible=false;H.bottle.position.set(4.2,.6,1.2);H.bottle.rotation.set(0,0,0);H.bottle.visible=true}
  if(name==='rings'){H.ringPiston.rotation.y=0;H.ringCyl.visible=true;H.ringPiston.visible=false;mon({mode:'gap',t:.01},3.5,4.95,-1.4,1);H.feel(.01)}
  if(name==='nuts'){H.wrenchTo('A');H.wrench.visible=false;mon({mode:'torque',v:F.half,say:'first round'},3.5,4.75,-2.7,.8)}
  shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{cyEngine:['Training engine','One cylinder, cut open.'],cyStand:['Stand','It holds the engine.'],cyCase:['Crankcase','It carries the crankshaft.'],cyBreather:['Breather','It lets air out of the crankcase.'],cyCrank:['Crankshaft','It turns with the propeller.'],cyClub:['Club propeller','A short propeller for engine tests.'],cyArc:['Path of the blades','Stay out of it.'],cyPiston:['Piston','It slides in the cylinder.'],cyRod:['Connecting rod','It joins piston and crankshaft.'],cyRings:['Piston rings','They seal the piston in the barrel.'],cyCut:['Cylinder','Cut open. Red shows the cut.'],cyValveIn:['Intake valve','It lets the fresh mixture in.'],cyValveEx:['Exhaust valve','It lets the burned gas out.'],cyIntakePipe:['Intake pipe','It brings the mixture.'],cyExhaustPipe:['Exhaust pipe','It carries the burned gas away.'],cyAdapter:['Adapter','It screws into a spark plug hole.'],cyHose:['Air hose','From the tester to the cylinder.'],cyAir:['Air',''],
 cyFull:['Cylinder','Steel barrel, aluminum head.'],cyBarrel:['Cylinder','Steel barrel, aluminum head.'],cyNuts:['Hold-down nuts','They hold the cylinder on the crankcase.'],cyPipes:['Intake and exhaust pipes','They are bolted to the head.'],cyPipeA:['Intake and exhaust pipes','They are bolted to the head.'],cyPipeB:['Intake and exhaust pipes','They are bolted to the head.'],cyCover:['Rocker cover','It keeps the oil in.'],cyPush:['Pushrods in their tubes','They work the rocker arms.'],cyBoss:['Lifter housing','The lifters sit in it.'],cyCloth:['Shop cloth','It closes the opening.'],
 cyTester:['Differential pressure tester','It compares two pressures.'],cyGaugeA:['Supply gauge','The pressure that goes in.'],cyGaugeB:['Cylinder gauge','The pressure the cylinder holds.'],cyReg:['Regulator','It sets the supply pressure.'],cyShut:['Air valve','It opens the way to the cylinder.'],cyScreen:['Screen','It shows what is hard to see.'],
 cyScopeA:['Picture A','An exhaust valve in its seat.'],cyScopeB:['Picture B','An exhaust valve in its seat.'],cyScopeC:['Picture C','An exhaust valve in its seat.'],cyBorescope:['Borescope','A small camera on a thin cable.'],
 cyHead:['Cylinder head','You look into the combustion chamber.'],cyCrackA:['Red line in the chamber',''],cyCrackB:['Red line on the edge of a fin',''],cyScratch:['Gray scratch','No dye came out of it.'],cyCarbon:['Black crumbs','They wipe off.'],cyDye:['Dye check cans','Dye and developer.'],
 cyBoreCyl:['Cylinder','It stands on its head. The open end is up.'],cyBoreGauge:['Dial bore gauge','It shows how far a hole is from its setting.'],cyHot:['Heat',''],
 cyLeakCyl:['Cylinder','Cut open.'],cyLeakIn:['Intake valve','It sits in its seat.'],cyLeakEx:['Exhaust valve','It has a new seat.'],cyLiquid:['Solvent',''],cyDrops:['Solvent',''],cyBottle:['Solvent bottle','Solvent burns. Keep flames away.'],cyLap:['Lapping tool','It grips the valve and turns it.'],
 cyRingCyl:['Barrel','The open end of the cylinder.'],cyRing:['Piston ring','Pushed in square.'],cyFeeler:['Feeler gauge','Thin steel leaves of known thickness.'],cyRingPiston:['Piston','With three rings.'],
 cyPad:['Cylinder base','The barrel is cut short so you can see.'],cyNutA:['Nut A',''],cyNutB:['Nut B',''],cyNutC:['Nut C',''],cyNutD:['Nut D',''],cyWrench:['Torque wrench','It clicks at its setting.'],
 cyLogA:['Entry A',''],cyLogB:['Entry B',''],cyLogC:['Entry C','']});
})();
