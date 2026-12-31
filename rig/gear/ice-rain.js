/* Ice and rain: wing edges with three kinds of ice, three ways to protect an edge, a rubber boot that works with its valves and gauges, a boot to inspect, a patch, four containers for cleaning, a heated pitot tube, a propeller with slip rings and heated boots, a heated windshield with a wiper, an airplane to deice, a practice holdover chart and the record. For the lesson "Keep the ice off".
   Rig.Gear['ice-rain']() gives back {group, scene(name,how), boot(v), crack(t), air({...}), ohm(v), clock(v), go(v)}. Load rig/gear/kit.js and rig/gear/how-it-flies.js first: the airplane comes from there.

     kinds   three leading edges with ice, lettered          edges   hot air, fluid and boot side by side, cut open
     boot    air source, regulator, distributor valve, timer, vacuum source, two gauges and a wing edge with a boot that fills
     inspect a boot with four lettered places                patch   a piece of boot with a hole, and a patch that turns
     clean   four containers, a boot and a plastic window     pitot   pitot tube, cover, switch, ammeter            ohm   pitot tube, ohmmeter, work card
     prop    propeller from behind: slip rings, brush block, three leads, three boots, ammeter
     glass   a heated windshield, four lettered places, wiper  ramp   the airplane under snow with a spray boom, four lettered places
     hot     practice chart, clock and a wing under fluid      log    a page of the record

   A wing edge runs along x. Its nose looks to +z, toward the student.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit,D=PI/180,DS=T.DoubleSide;
/** Numbers of this training airplane. The real ones stand in its manual. */
const F={volt:28,amp:7,press:17,vac:5,hold:6,boot:5,start:550,low:35,high:60};
Rig.IceRain={F,ohms:F.volt/F.amp,time:m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0')};
const alu=['aluminum',{color:'#c3c9cd',rough:.4}],cast=['aluminum',{color:'#98a2a8',rough:.55}],steel=['steel',{color:'#c3cbd1',rough:.24}],dark=['steel',{color:'#56606a',rough:.42}],cut=['paint',{color:'#b8362c',side:DS}],brass=['brass',{color:'#d3ad5c',rough:.3}],panel=['powder',{color:'#22333f'}],frame=['aluminum',{color:'#aab3b9',rough:.4}],blue=['powder',{color:'#2f6d92'}],white=['paint',{color:'#eef0ec'}],yel=['paint',{color:'#ffd21f'}],pipeM=['stainless',{color:'#c4c6c4',rough:.3}],black=['rubber',{color:'#1d2023'}],skinM=['paint',{color:'#5f86a6',side:DS,rough:.35}],inner=['aluminum',{color:'#a9b79a',side:DS}],copper='copper',hose=['rubber',{color:'#2b3035'}],red=['paint',{color:'#c8282b'}];
const shade=()=>Rig.current?.rig.shade();
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#22333f';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.68),o.c||'#dfe9ee',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const tagC={bg:'#eef0ec',c:'#16212b'};
const plate=(s,t,x,y,z=.1,sz=.42)=>{s.cyl(white,sz/2+.03,.04,x,y,z,{axis:'z',seg:36});s.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#eef0ec';g.fillRect(0,0,w,h);text(g,t,w/2,h/2+6,118,'#16212b',{a:'center',w:800})}),sz*.72,sz*.72,x,y,z+.025)};
const way=pts=>{const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(...[0,1,2].map(q=>pts[i][q]-pts[i-1][q])));const L=d[d.length-1];return{L,at(s){const x=clamp(s,0,1)*L;let i=1;while(i<pts.length-1&&d[i]<x)i++;const f=clamp((x-d[i-1])/(d[i]-d[i-1]||1),0,1),a=pts[i-1],b=pts[i];return[0,1,2].map(q=>mix(a[q],b[q],f))}}};
/** A round gauge. o: name, unit, max, big, small. */
const dial=o=>(g,W,H,q)=>{const c=W/2,A=v=>(-225+270*clamp(v/o.max,0,1.03))*D;g.fillStyle='#0b1116';g.beginPath();g.arc(c,c,c,0,7);g.fill();const n=Math.round(o.max/o.small);for(let i=0;i<=n;i++){const v=i*o.small,f=A(v),big=Math.abs(v/o.big-Math.round(v/o.big))<1e-6;g.strokeStyle='#fff';g.lineWidth=big?7:4;g.beginPath();g.moveTo(c+Math.cos(f)*c*.93,c+Math.sin(f)*c*.93);g.lineTo(c+Math.cos(f)*c*(big?.77:.84),c+Math.sin(f)*c*(big?.77:.84));g.stroke();if(big)text(g,String(Math.round(v)),c+Math.cos(f)*c*.57,c+Math.sin(f)*c*.55,W*.115,'#fff',{a:'center'})}
	text(g,o.name,c,c*1.67,W*.08,'#cfe0e8',{a:'center'});text(g,o.unit,c,c*1.85,W*.07,'#cfe0e8',{a:'center',w:600});const f=A(q.v??0);g.strokeStyle='#ffd257';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(f)*c*.74,c+Math.sin(f)*c*.74);g.stroke();g.fillStyle='#59656d';g.beginPath();g.arc(c,c,c*.09,0,7);g.fill()};
/* ---------- the shape of a wing edge ---------- */
const yt=(t,th)=>5*th*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4);
/** E: chord c, thickness th, tm the share of the chord that is shown. v runs from -1 (below) over 0 (the nose) to 1 (above). */
const prof=(E,v,off=0)=>{const P=v=>{const t=E.tm*v*v;return[-t*E.c,Math.sign(v)*yt(t,E.th)*E.c]},p=P(v),a=P(v-.01),b=P(v+.01);let nz=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nz,ny)||1;return[p[0]+nz/l*off,p[1]+ny/l*off]};
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=smooth(x-i),g=smooth(y-j);return mix(mix(hash(i,j),hash(i+1,j),f),mix(hash(i,j+1),hash(i+1,j+1),f),g)};
/** Skin of an edge from x0 to x1 and v0 to v1. off may be a rule. */
const edgeSkin=(E,x0,x1,v0,v1,off=0,nu=2,nv=40)=>skinOf(nu,nv,(u,v)=>{const w=mix(v0,v1,v),q=prof(E,w,typeof off==='function'?off(u,v,w):off);return[mix(x0,x1,u),q[1],q[0]]});
const outline=(E,off=0,n=36)=>Array.from({length:n+1},(_,i)=>{const q=prof(E,-1+2*i/n,off);return[-q[0],q[1]]});
/** A rib or a red cut face across the edge at x. */
const rib=(k,E,x,m=inner,d=.05,holes=true)=>{const c=E.c*E.tm,h=yt(E.tm*.5,E.th)*E.c;k.plate(m,outline(E,-.012),d,x,0,0,{rot:[0,PI/2,0],bevel:.004,holes:holes?[[c*.3,0,h*.42],[c*.68,0,h*.5]]:[]})};
/** Bulges of a boot with n tubes over v from -w to w. */
const bump=(v,n=5,w=.6)=>Math.abs(v)>=w?0:Math.pow(Math.abs(Math.sin((v+w)/(2*w)*n*PI)),.7);
const fluff=new T.MeshStandardMaterial({color:'#f6fafc',roughness:.95,side:DS});
const iceM={clear:['glass',{color:'#8fc0d8',clear:.3,rough:.03,side:DS}],rime:['paint',{color:'#f7f9f8',rough:.95,side:DS}],mixed:['gloss',{color:'#d5e2e8',rough:.3,side:DS}],chip:['gloss',{color:'#dcebf2',rough:.2,side:DS}]};
const fade=(u,v)=>Math.min(1,Math.min(u,1-u)*14)*Math.min(1,Math.min(v,1-v)*7);

G['ice-rain']=()=>{
 const S={},H={S,run:0,ph:0,flows:{},glow:{},st:{}},out=Rig.gear((k,part)=>{
  const bn=bench(part);bn.group.userData.keep=true;H.bench=bn.group;const station=stations(part,S);
  const keep=p=>{p.group.userData.keep=true;return p};
  const boardOf=(s,w,h,t,name)=>{const p=s.part(name);p.box(panel,w,h,.12,0,h/2,-2.0,{r:.03});for(const y of [.05,h-.05])p.box(frame,w+.2,.16,.24,0,y,-1.98,{r:.03});for(const x of [-1,1]){p.box(frame,.16,h,.24,x*(w/2+.02),h/2,-1.98,{r:.03});p.box(frame,.5,.12,2.6,x*w*.4,.06,-1.1,{r:.04})}label(p,t+'     Designed by J. A. Orcutt',Math.min(w-1,8.2),.3,0,h-.29,-1.92,{k:.62});return p};
  const flow=(s,name,n,r,o)=>{const m=new T.InstancedMesh(new T.SphereGeometry(r,9,7),new T.MeshBasicMaterial({color:'#ffffff'}),n);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.userData.keep=m.userData.ghost=true;m.raycast=()=>{};m.frustumCulled=false;m.castShadow=false;s.group.add(m);H.flows[name]={m,n,o:{speed:1,wide:0,...o},on:0,w:way(o.path)}};
  const gauge=(s,name,x,y,z,r,draw)=>{const g=s.part(name,x,y,z);g.cyl(dark,r+.06,.26,0,0,0,{axis:'z',seg:56,bevel:.03});g.ring('chrome',r+.03,.03,0,0,.14,{axis:'z',seg:56});const l=live(420,420,draw,{glow:.35});g.add(new T.CircleGeometry(r,56),l.m,0,0,.145);return v=>l.set({v})};
  /** A surface that can glow. H.glow[name].emissiveIntensity */
  const hot=(name,c,e='#ff5a1e')=>H.glow[name]=new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,emissive:e,emissiveIntensity:0,side:DS});
  const own=(k,geo,m,x=0,y=0,z=0)=>{const o=k.add(geo,m,x,y,z);o.userData.keep=true;return o};
  const post=(s,x,h,z=-.9)=>{s.box(frame,.16,h,.16,x,h/2,z,{r:.03});s.box(frame,.8,.09,.8,x,.05,z,{r:.03})};

  { /* ---------- three kinds of ice ---------- */
   const s=station('kindsSet',.85,0,.2),E={c:6.4,th:.2,tm:.3};
   const mk=(n,t,x,ice)=>{const p=s.part(n,x,2.35,.35,[-.12,0,0]);p.add(edgeSkin(E,-.98,.98,-1,1),skinM);rib(p,E,-.98);rib(p,E,.98);ice(p);plate(p,t,0,-1.28,.1,.62);post(s,x,1.7,-.75)};
   mk('icrIceA','A',-2.35,p=>{p.add(edgeSkin(E,-.96,.96,-.52,.52,(u,v,w)=>.01+fade(u,v)*(.1+.2*Math.exp(-w*w*16)+.14*hash(Math.floor(u*70),Math.floor(v*46))),56,46),iceM.rime);
    p.many(iceM.rime,new T.IcosahedronGeometry(1,0),Array.from({length:150},(_,i)=>{const w=-.44+.88*hash(i,3),q=prof(E,w,.12+.2*Math.exp(-w*w*16));return[-.9+1.8*hash(i,7),q[1],q[0],i,i*2,0,.03+.035*hash(i,9)]}))});
   mk('icrIceB','B',0,p=>{p.add(edgeSkin(E,-.96,.96,-.86,.92,(u,v,w)=>.012+fade(u,v)*(.1+.05*Math.sin(u*19+Math.sin(w*7))*Math.abs(w)+.06*noise(u*5,w*4)),50,56),iceM.clear);
    for(let i=0;i<7;i++){const x=-.8+i*.265,a=.35+.1*hash(i,1),b=.82-.16*hash(i,2);p.wire(iceM.clear,Array.from({length:6},(_,j)=>{const w=mix(a,b,j/5),q=prof(E,w,.1);return[x+.03*Math.sin(j+i),q[1],q[0]]}),.045)}});
   mk('icrIceC','C',2.35,p=>{p.add(edgeSkin(E,-.96,.96,-.62,.66,(u,v,w)=>.01+fade(u,v)*(.13+.42*Math.exp(-((Math.abs(w)-.24)**2)*75)*(0.75+.5*noise(u*6,w*5+3))+.12*noise(u*12,w*13)),60,60),iceM.mixed);
    p.many(iceM.rime,new T.IcosahedronGeometry(1,0),Array.from({length:70},(_,i)=>{const sgn=i%2?1:-1,w=sgn*(.24+.1*(hash(i,4)-.5)),q=prof(E,w,.44);return[-.88+1.76*hash(i,5),q[1],q[0],i,i*3,0,.04+.05*hash(i,6)]}))});
   label(s,'WING EDGES H5-88     Designed by J. A. Orcutt',4.6,.26,0,.32,1.5,{...tagC,k:.62,rot:[-.35,0,0]});
   for(const x of [-2.35,0,2.35])flow(s,'wet'+x,26,.05,{path:[[x,2.4,4.2],[x,2.45,1.5],[x,3.5,.7],[x,3.8,-1.4]],col:[[1,'#8fd4ff']],speed:1.1,wide:.55});
  }

  { /* ---------- three ways to protect an edge ---------- */
   const s=station('edgesSet',.85,0,.2),E={c:7,th:.22,tm:.3};
   const mk=(n,x,words)=>{const p=s.part(n,x,2.45,.35,[-.1,0,0]);rib(p,E,-1.08);rib(p,E,1.08);p.box(white,2.1,.66,.05,0,-1.42,.12,{r:.03});label(p,words,2.0,.58,0,-1.42,.15,{...tagC,k:.6});post(s,x,1.75,-.8);return p};
   {const p=mk('icrHot',-2.55,['HOT AIR TUBE','FROM A JET ENGINE']);const skn=(a,b,v0,v1)=>{p.add(edgeSkin(E,a,b,v0,v1),alu.concat?['aluminum',{color:'#cdd3d7',side:DS,rough:.3}]:alu);p.add(edgeSkin(E,a,b,v0,v1,-.1),inner)};skn(-1.08,-.35,-1,1);skn(-.35,1.08,-1,-.12);
    for(const o of [0,-.05,-.1])p.add(edgeSkin(E,-.36,-.34,-.12,1,o),cut);p.add(edgeSkin(E,-.35,1.08,-.14,-.12,-.05),cut);p.cyl(pipeM,.2,2.5,0,.02,-.52,{axis:'x',seg:30});for(let i=0;i<9;i++)p.cyl(['plastic',{color:'#0b0d0f'}],.032,.02,-.92+i*.23,.08,-.33,{axis:'z',seg:12});
    flow(s,'hot',40,.045,{path:[[-2.1,2.5,-.05],[-2.1,2.72,.45],[-2.1,3.1,.2],[-2.1,3.4,-.9]],col:[[.4,'#ff6a3a'],[1,'#ffb87a']],speed:.5,wide:.62})}
   {const p=mk('icrFluid',0,['FLUID PANEL','TINY HOLES']);p.add(edgeSkin(E,-1.08,1.08,-1,1),['paint',{color:'#5f86a6',side:DS}]);
    const mesh=Rig.print(640,640,(g,w,h)=>{g.fillStyle='#c9cdd0';g.fillRect(0,0,w,h);g.fillStyle='#565f66';for(let i=0;i<40;i++)for(let j=0;j<40;j++){g.beginPath();g.arc(8+i*16+(j%2)*8,8+j*16,2.6,0,7);g.fill()}},{roughness:.35,metalness:.6});
    const g=edgeSkin(E,-1.0,1.0,-.62,.62,.03,2,40),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/2);p.add(g,mesh);for(const v of [-.63,.63])p.add(edgeSkin(E,-1.03,1.03,v-.02,v+.02,.035),steel);for(const x of [-1.02,1.02])p.add(edgeSkin(E,x-.03,x+.03,-.64,.64,.036),['stainless',{side:DS}]);
    p.tube(['plastic',{color:'#dfe9ee'}],[[.9,-.1,-1.2],[.9,-.1,-2.0],[.9,-1.5,-2.0]],.06,{bend:.15,seg:12});
    const w=keep(p.part('icrFluid'));H.weep=w.group;w.add(edgeSkin(E,-1.0,1.0,-.66,.98,(u,v)=>.045+.012*noise(u*9,v*3),20,40),['glass',{color:'#9fe0c8',clear:.35,side:DS}]);
    flow(s,'weep',60,.035,{path:[[0,2.45,.55],[0,3.05,.2],[0,3.35,-.5],[0,3.4,-1.6]],col:[[1,'#9ff0d0']],speed:.35,wide:.9})}
   {const p=mk('icrEdgeBoot',2.55,['RUBBER BOOT','WITH AIR TUBES']);p.add(edgeSkin(E,-1.08,1.08,-1,1),skinM);H.eb=boot(p,E,-1.02,1.02,'icrEdgeBoot');}
   const sg=keep(s.part('icrSign',0,4.6,1.2));H.sign=sg.group;sg.box(['plastic',{color:'#c8282b'}],1.7,.62,.08,0,0,0,{r:.06});sg.print(Rig.print(510,186,(g,W,Hh)=>{g.fillStyle='#c8282b';g.fillRect(0,0,W,Hh);text(g,'DEICE',W/2,98,120,'#fff',{a:'center',w:800})}),1.55,.52,0,0,.045);
  }

  /** A rubber boot on an edge. Gives back a rule: v from 0 flat to 1 full. */
  function boot(p,E,x0,x1,name,n=5){
   const nu=26,nv=76,w=.62,geo=edgeSkin(E,x0,x1,-w,w,.03,nu,nv),pos=geo.attributes.position,at=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=mix(-w,w,j/nv),e=smooth(Math.min(u,1-u)*9),b=bump(v,n,.56)*e,q0=prof(E,v,.03),q1=prof(E,v,.03+.2*b);at.push([q0,q1])}
   const m=own(p,geo,['rubber',{color:'#23272b',rough:.62,side:DS}]);m.name=name;for(let i=0;i<=n;i++){const v=-.56+1.12*i/n,q=prof(E,v,.036);p.wire(['paint',{color:'#5b646b'}],[[x0+.12,q[1],q[0]],[(x0+x1)/2,q[1],q[0]],[x1-.12,q[1],q[0]]],.008)}
   let was=-1;return v=>{v=clamp(v,0,1);if(v===was)return;was=v;at.forEach(([a,b],i)=>{pos.setY(i,mix(a[1],b[1],v));pos.setZ(i,mix(a[0],b[0],v))});pos.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();shade()};
  }

  { /* ---------- the boot at work ---------- */
   const s=station('bootSet',.75,0,-.4),E={c:7.4,th:.22,tm:.3},ex=2.55,ey=1.75,ez=.6;boardOf(s,11,7.2,'WING BOOT SYSTEM     BOARD H5-89','icrBoard');
   const w=s.part('icrWing',ex,ey,ez);w.add(edgeSkin(E,-2.45,2.45,-1,1),skinM);rib(w,E,-2.45);rib(w,E,2.45);for(const x of [-1.6,1.6])s.box(frame,.2,1.1,.2,ex+x,.5,-.6,{r:.03});
   const b=s.part('icrBoot',ex,ey,ez);H.boot0=boot(b,E,-2.3,2.3,'icrBoot');
   // ice in plates
   H.chips=[];const xs=[-2.2,-1.5,-.95,-.2,.42,1.1,1.62,2.2],vs=[-.5,-.2,.14,.5];for(let i=0;i<7;i++)for(let j=0;j<3;j++){const q=keep(b.part('icrIce')),c=prof(E,(vs[j]+vs[j+1])/2,.1),cx=(xs[i]+xs[i+1])/2,g=edgeSkin(E,xs[i]+.015,xs[i+1]-.015,vs[j]+.008,vs[j+1]-.008,(u,v)=>.045+Math.min(1,Math.min(u,1-u,v,1-v)*22)*(.13+.06*noise(u*4+i*3,v*4+j*5)),14,14);g.translate(-cx,-c[1],-c[0]);q.add(g,iceM.chip);q.group.position.set(cx,c[1],c[0]);H.chips.push({g:q.group,p:[cx,c[1],c[0]],s:.6+.8*hash(i,j),j,i})}
   // the way of the air
   const y=4.75,l=s.part('icrLines');l.tube(pipeM,[[-5.0,y,-1.2],[-3.4,y,-1.2]],.11,{seg:14});l.tube(pipeM,[[-2.2,y,-1.2],[-.75,y,-1.2]],.11,{seg:14});l.tube(pipeM,[[-2.7,2.75,-1.2],[-.1,2.75,-1.2],[-.1,4.2,-1.2]],.11,{bend:.22,seg:14});l.tube(hose,[[.6,y,-1.2],[1.35,y,-1.2],[1.35,3.4,-1.2],[1.35,2.3,-.7]],.12,{bend:.3,seg:14});
   {const p=s.part('icrAirSrc',-4.25,y,-1.15);p.cyl(blue,.42,1.0,0,0,0,{axis:'x',seg:40,bevel:.06});for(const x of [-.5,.5])p.cyl(steel,.5,.1,x,0,0,{axis:'x',seg:40});label(p,['AIR FROM','THE ENGINE'],1.4,.5,0,.86,.1)}
   {const p=s.part('icrReg',-2.8,y,-1.15);p.box(cast,.8,.5,.5,0,0,0,{r:.06});p.lathe(cast,[[0,.75],[.18,.72,.03],[.34,.36,.04],[.34,.2],[0,.2]],0,0,0,{seg:36});p.cyl(brass,.09,.28,0,.85,0,{seg:18});p.cyl(brass,.17,.1,0,.72,0,{seg:6});label(p,'REGULATOR',1.3,.26,0,-.5,.2)}
   {const p=s.part('icrDist',-.1,y,-1.05);p.cyl(cast,.62,.5,0,0,0,{axis:'z',seg:52,bevel:.05});for(const a of [180,0,270])p.cyl(brass,.17,.24,Math.cos(a*D)*.72,Math.sin(a*D)*.72,0,{axis:a===270?'y':'x',seg:20});p.box(blue,.56,.36,.44,0,.86,0,{r:.05});p.print(Rig.print(400,400,(g,W)=>{g.fillStyle='#eef0ec';g.beginPath();g.arc(200,200,200,0,7);g.fill();text(g,'AIR',16,200,48,'#b8362c',{w:800});text(g,'VAC',200,354,50,'#1d5f8c',{a:'center',w:800})},{transparent:true}),1.04,1.04,0,0,.262);const q=keep(p.part('icrDist',0,0,.3));q.plate(['paint',{color:'#16212b'}],[[-.05,-.12],[-.05,.13],[-.12,.13],[0,.29],[.12,.13],[.05,.13],[.05,-.12]],.05,0,0,0,{bevel:.008});q.cyl(steel,.08,.1,0,0,.03,{axis:'z',seg:20});H.arrow=q.group;label(p,['DISTRIBUTOR','VALVE'],1.3,.44,-1.02,-.8,.2)}
   {const p=s.part('icrTimer',-.1,6.2,-1.15);p.box(['powder',{color:'#39464f'}],2.5,.62,.4,0,0,0,{r:.05});const q=live(700,150,(g,W,Hh,o)=>{g.fillStyle='#0b1116';g.fillRect(0,0,W,Hh);text(g,'TIMER',22,78,60,'#9fb6c2');text(g,o.v||'',680,80,74,'#ffe39a',{a:'right',w:800})},{glow:.5});p.print(q.m,2.3,.49,0,0,.205);H.timer=v=>q.set({v});p.wire(['plastic',{color:'#c8282b'}],[[0,-.3,0],[0,-.42,.05]],.03)}
   {const p=s.part('icrVacSrc',-3.4,2.75,-1.15);p.lathe(blue,[[0,.7],[.2,.7,.03],[.24,.35,.05],[.42,.1,.08],[.42,-.45,.08],[.2,-.7,.04],[0,-.7]],0,0,0,{seg:40,rot:[0,0,-PI/2]});label(p,'VACUUM SOURCE',1.8,.26,.05,-.7,.2)}
   H.pg=gauge(s,'icrPG',2.65,5.0,-1.4,.82,dial({name:'IN THE BOOT',unit:'psi',max:30,big:10,small:2}));H.vg=gauge(s,'icrVG',4.5,5.0,-1.4,.82,dial({name:'VACUUM',unit:'in. Hg',max:10,big:2,small:.5}));
   flow(s,'bair',46,.055,{path:[[-5,y,-1.02],[-.1,y,-.62],[1.35,y,-1.0],[1.35,3.4,-1.0],[1.35,2.3,-.4]],col:[[1,'#ffb454']],speed:.7});flow(s,'bvac',36,.055,{path:[[1.35,2.5,-.8],[1.35,y,-1.0],[-.1,y,-.62],[-.1,2.75,-1.0],[-3.6,2.75,-1.0]],col:[[1,'#6fc3ff']],speed:.7});
  }

  { /* ---------- a boot to inspect ---------- */
   const s=station('inspectSet',.85,0,.1),E={c:9.6,th:.24,tm:.26};const w=s.part('icrPanel',0,2.35,.3,[-.42,0,0]);w.add(edgeSkin(E,-3.5,3.5,-1,1),skinM);rib(w,E,-3.5);rib(w,E,3.5);const f=boot(w,E,-3.36,3.36,'icrPanel',5);f(0);for(const x of [-2.5,2.5])post(s,x,1.6,-.7);
   const spot=(n,t,x,v)=>{const q=prof(E,v,.034),r=prof(E,v+.02,.034),a=Math.atan2(-(r[0]-q[0]),r[1]-q[1]),p=s.part(n,x,2.35,.3,[-.42,0,0]);const at=p.at(0,q[1],q[0],[-a,0,0]);const z=prof(E,.8,.3);p.cyl(white,.03,.5,0,z[1]+.05,z[0]+.05,{seg:10});plate(p,t,0,z[1]+.5,z[0]+.05,.62);at.box(['rubber',{color:'#23272b'}],1.0,.42,.01,0,0,-.012,{r:.003});return at};
   {const a=spot('icrSpA','A',-2.55,.22);for(let i=0;i<9;i++){const x=-.42+.84*hash(i,1),y=-.26+.52*hash(i,2);a.many(['paint',{color:i%3?'#8a7a3a':'#c9b35a',rough:.9}],new T.SphereGeometry(1,8,6),Array.from({length:7},(_,j)=>[x+.05*Math.cos(j*2.1+i),y+.05*Math.sin(j*2.7+i)+j*.012,.01,0,0,0,.012+.018*hash(i,j)]))}}
   {const a=spot('icrSpB','B',-.85,.22);a.print(Rig.print(300,200,(g,w,h)=>{g.clearRect(0,0,w,h);const q=g.createRadialGradient(150,100,20,150,100,140);q.addColorStop(0,'rgba(150,156,158,.75)');q.addColorStop(1,'rgba(150,156,158,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(205,210,212,.6)';g.lineWidth=3;for(let i=0;i<16;i++){g.beginPath();g.moveTo(60+hash(i,1)*150,40+hash(i,2)*110);g.lineTo(100+hash(i,1)*150,44+hash(i,2)*110);g.stroke()}},{transparent:true}),1.1,.72,0,0,.006)}
   {const a=spot('icrSpC','C',.85,.22);a.plate(['cloth',{color:'#c9a872'}],[[-.42,.05,.02],[-.18,.17,.04],[.12,.13,.04],[.44,-.03,.02],[.16,-.12,.04],[-.16,-.1,.04]],.006,0,0,.004,{bevel:.002});for(const [e,c] of [[1,.16],[-1,-.12]])a.wire(['rubber',{color:'#14171a'}],[[-.44,.05,.02],[-.18,c+.01,.07],[.12,c-.02*e,.07],[.45,-.03,.02]],.03);
    for(let i=0;i<9;i++)a.wire(['cloth',{color:'#f4f1e6'}],[[-.3+i*.075,.1-.012*i,.012],[-.29+i*.075,.04-.012*i,.06+.05*hash(i,3)],[-.27+i*.075+.05*(hash(i,4)-.5),-.03-.012*i,.09*hash(i,5)+.02]],.011)}
   {const a=spot('icrSpD','D',2.55,.22);const ch=['paint',{color:'#ffe9a0',rough:.95}];a.ring(ch,.27,.014,0,0,.008,{axis:'z',seg:40});for(const [x,y] of [[-.06,.05],[.08,-.05],[.02,.11]]){a.cyl(['paint',{color:'#8f979c'}],.034,.006,x,y,.004,{axis:'z',seg:16});a.cyl(['plastic',{color:'#000'}],.02,.01,x,y,.006,{axis:'z',seg:14})}}
   label(s,'BOOT H5-90     Designed by J. A. Orcutt',4.2,.26,0,.32,1.6,{...tagC,k:.62,rot:[-.35,0,0]});
  }

  { /* ---------- a patch ---------- */
   const s=station('patchSet',.9,0,-.2),W=6.2,Hh=3.4,n=5,p=s.part('icrPiece',0,2.35,0,[-.3,0,0]);p.box(['wood',{color:'#b88a52'}],W+.5,Hh+.5,.14,0,0,-.12,{r:.03});for(const x of [-2.4,2.4])s.box(dark,.14,2.3,.12,x,1.05,-.75,{r:.03,rot:[.25,0,0]});
   const hb=y=>Math.pow(Math.abs(Math.sin((y+Hh/2)/Hh*n*PI)),.7),geo=skinOf(24,80,(u,v)=>[mix(-W/2,W/2,u),mix(-Hh/2,Hh/2,v),0]),m=own(p,geo,['rubber',{color:'#23272b',rough:.62}]);
   for(let i=0;i<=n;i++)p.box(['paint',{color:'#8b959c'}],W-.2,.022,.012,0,-Hh/2+.03+(Hh-.06)*i/n,.004,{r:.003});
   label(p,'BOOT ON A WING     TUBES RUN THIS WAY',4.6,.22,-.3,-Hh/2-.13,-.045,{bg:'#b88a52',c:'#2b1c0c',k:.7});
   const pt=keep(s.part('icrPatch',0,2.35,0,[-.3,0,0]));const lw=.8,ll=1.9;const pg=skinOf(20,30,(u,v)=>{const x=mix(-lw/2,lw/2,u),y=mix(-ll/2,ll/2,v),r=.18,ax=Math.abs(x)-(lw/2-r),ay=Math.abs(y)-(ll/2-r);let X=x,Y=y;if(ax>0&&ay>0){const d=Math.hypot(ax,ay);if(d>r){X=Math.sign(x)*(lw/2-r+ax/d*r);Y=Math.sign(y)*(ll/2-r+ay/d*r)}}return[X,Y,.03]});
   const pic=Rig.print(320,760,(g,W,Hh)=>{g.fillStyle='#50585f';g.fillRect(0,0,W,Hh);g.strokeStyle='#ffe39a';g.fillStyle='#ffe39a';g.lineWidth=12;for(const y of [170,590]){g.beginPath();g.moveTo(60,y);g.lineTo(W-60,y);g.stroke();for(const e of [1,-1]){g.beginPath();g.moveTo(W/2+e*138,y);g.lineTo(W/2+e*88,y-30);g.lineTo(W/2+e*88,y+30);g.fill()}}text(g,'IT',W/2,325,62,'#fff',{a:'center',w:800});text(g,'STRETCHES',W/2,390,42,'#fff',{a:'center',w:800});text(g,'THIS WAY',W/2,450,54,'#fff',{a:'center',w:800})});
   const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/2);const pm=own(pt,pg,pic);H.patchG=pt.group;
   H.piece=v=>{const a=geo.attributes.position;for(let i=0;i<a.count;i++){const e=smooth((W/2-Math.abs(a.getX(i)))*2);a.setZ(i,.3*v*e*hb(a.getY(i)))}a.needsUpdate=true;geo.computeVertexNormals();const b=pg.attributes.position;for(let i=0;i<b.count;i++)b.setZ(i,.03+.3*v*hb(b.getX(i)));b.needsUpdate=true;pg.computeVertexNormals();shade()};H.piece(0);
   {const q=s.part('icrTools');q.cyl(['plastic',{color:'#3f8f6a'}],.26,.8,-2.5,.4,1.7,{seg:30,bevel:.06});q.cyl(white,.12,.2,-2.5,.9,1.7,{seg:20});label(q,'SOAP',.42,.2,-2.5,.45,1.97,tagC);q.cyl(steel,.36,.55,2.5,.28,1.7,{seg:40,bevel:.03});label(q,'CEMENT',.6,.2,2.5,.3,2.07,tagC);q.box(['wood',{color:'#a4794c'}],1.1,.14,.3,-.9,.1,1.9,{r:.05});q.box(['dirty',{color:'#7b6b58'}],.9,.05,.3,-.9,.02,1.9,{r:.01})}
  }

  { /* ---------- cleaning ---------- */
   const s=station('cleanSet',.85,0,0),E={c:5.4,th:.22,tm:.3};
   {const w=s.part('icrCboot',-1.75,3.1,-1.0,[-.2,0,0]);w.add(edgeSkin(E,-1.5,1.5,-1,1),skinM);rib(w,E,-1.5);rib(w,E,1.5);boot(w,E,-1.42,1.42,'icrCboot')(0);post(s,-1.75,2.5,-1.7);const d=keep(w.part('icrCboot'));H.dirtA=d.group;for(let i=0;i<26;i++){const v=-.1+.6*hash(i,2),q=prof(E,v,.04);d.ball(['paint',{color:i%2?'#8a7a3a':'#6b5a3a',rough:1}],.02+.035*hash(i,3),-1.25+2.5*hash(i,1),q[1],q[0],{seg:8})}label(s,'BOOT',.8,.26,-1.75,2.12,-.75)}
   {const w=s.part('icrCwin',1.75,3.05,-1.2,[-.12,0,0]);w.plate(alu,form.rect(3,2,.4),.12,0,0,0,{holes:[form.rect(2.5,1.5,.3)],bevel:.015});w.box(['glass',{color:'#dcf0f8',clear:.3}],2.6,1.6,.05,0,0,.0,{r:.01});w.box(['paint',{color:'#5d8fb3'}],2.6,1.6,.02,0,0,-.35,{r:.01});for(let i=0;i<14;i++){const f=i/14*2*PI;w.cyl(steel,.04,.03,Math.cos(f)*1.38,Math.sin(f)*.88,.07,{axis:'z',seg:10})}for(const x of [-1.1,1.1])s.box(frame,.14,2.1,.14,1.75+x,1.05,-1.35,{r:.02});const d=keep(w.part('icrCwin'));H.dirtB=d.group;d.print(Rig.print(500,300,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=i%2?'rgba(105,88,52,.8)':'rgba(150,130,80,.7)';g.beginPath();g.arc(hash(i,1)*w,hash(i,2)*h,3+9*hash(i,3),0,7);g.fill()}},{transparent:true}),2.5,1.5,0,0,.04);label(s,'PLASTIC WINDOW',1.7,.26,1.75,1.86,-.95)}
   const names=(p,t,l,y,z,w=1.3)=>{label(p,l,w,l.length>1?.52:.32,0,y,z,{...tagC,k:l.length>1?.56:.64});plate(p,t,0,y+.62,z,.46)};
   {const p=s.part('icrClA',-2.7,0,1.2);p.cyl(['plastic',{color:'#3d8fb0'}],.62,.85,0,.45,0,{seg:44,r2:.72,bevel:.03});p.cyl(['glass',{color:'#e4f5fb',clear:.6}],.66,.04,0,.86,0,{seg:44});p.many(white,new T.SphereGeometry(1,10,8),Array.from({length:46},(_,i)=>{const a=i*2.4,r=.58*Math.sqrt(hash(i,1));return[Math.cos(a)*r,.9,Math.sin(a)*r,0,0,0,.05+.05*hash(i,2)]}));p.wire(steel,[[-.7,.8,0],[-.5,1.35,-.3],[0,1.6,-.4],[.5,1.35,-.3],[.7,.8,0]],.025);label(p,['WATER AND','MILD SOAP'],1.22,.5,0,.42,.7,{...tagC,k:.72});plate(p,'A',0,1.3,.5,.46);const q=keep(s.part('icrSponge',-2.1,1.2,1.5));H.sponge=q.group;q.box(['foam',{color:'#f0cf5a'}],.6,.26,.4,0,0,0,{r:.07})}
   {const p=s.part('icrClB',-.9,0,1.2);p.box(red,1.1,1.2,.62,0,.62,0,{r:.1});p.tube(red,[[-.35,1.2,0],[-.35,1.42,0],[.2,1.42,0],[.2,1.2,0]],.07,{bend:.1,seg:12});p.cyl(['plastic',{color:'#e2b521'}],.13,.3,.4,1.34,0,{seg:20,rot:[0,0,-.4]});names(p,'B',['GASOLINE'],.42,.33,1.0)}
   {const p=s.part('icrClC',.85,0,1.2);p.lathe(['plastic',{color:'#5aa0d8'}],[[0,1.12],[.12,1.12],[.14,.98,.05],[.42,.8,.12],[.44,.05,.06],[0,.0]],0,0,0,{seg:40});p.cyl(white,.14,.22,0,1.2,0,{seg:20});p.box(white,.5,.18,.2,.1,1.36,0,{r:.05});p.box(red,.08,.26,.1,.22,1.2,0,{r:.02,rot:[0,0,.3]});names(p,'C',['WINDOW SPRAY','WITH AMMONIA'],.42,.46,1.36)}
   {const p=s.part('icrClD',2.6,0,1.2);p.cyl(steel,.5,1.15,0,.58,0,{seg:48,bevel:.04});p.cyl(dark,.14,.16,.18,1.2,0,{seg:20});p.wire(steel,[[-.4,1.12,0],[-.3,1.4,0],[.05,1.42,0]],.02);names(p,'D',['ACETONE'],.42,.52,.98)}
  }

  /** A pitot tube on a piece of fuselage. The tube points to -x. */
  const pitot=(s,x,y,name,gl)=>{const p=s.part(name,x,y,-.2);p.plate(['paint',{color:'#e9ebe6'}],form.rect(3.4,3.6,.25,.2,.55),.12,0,0,-.7,{bevel:.015});p.box(NAVY,3.4,.34,.02,.2,-.7,-.58,{r:.004});for(const q of [-1.3,0,1.6])for(const e of [-1.05,2.15])p.cyl(alu,.05,.03,q,e,-.58,{axis:'z',seg:12});
   p.plate(alu,form.rect(.95,.75,.2,.5,0),.06,0,0,-.57,{bevel:.01});for(const [a,b] of [[.16,.25],[.84,.25],[.16,-.25],[.84,-.25]])p.cyl(steel,.05,.05,a,b,-.52,{axis:'z',seg:12});
   const m=hot(gl,'#b9c0c5');p.add(form.tube([[.5,0,-.55],[.5,0,.55],[-1.75,0,.55]],.15,{bend:.4,seg:24}),m);p.add(form.lathe([[0,.34],[.05,.34],[.1,.2,.05],[.15,0],[0,0]],{seg:30}),m,-1.72,0,.55,[0,0,PI/2]);p.cyl(['plastic',{color:'#050607'}],.055,.02,-2.06,0,.55,{axis:'x',seg:20});return p};
  const NAVY=['paint',{color:'#1c3f6e'}];
  { /* ---------- pitot heat on the ground ---------- */
   const s=station('pitotSet',.8,0,0),py=3.1;pitot(s,2.75,py,'icrPitot','pit');s.box(frame,.3,2.6,.3,3.3,1.35,-.98,{r:.03});s.box(frame,1.8,.12,1.6,3.2,.06,-.8,{r:.03});
   {const p=keep(s.part('icrCover',1.45,py,.35));H.cover=p.group;p.box(red,1.5,.5,.5,0,0,0,{r:.18});p.box(['cloth',{color:'#d8262c'}],.36,1.5,.03,-.3,-.95,.12,{r:.01,rot:[0,0,.06]});p.print(Rig.print(150,600,(g,w,h)=>{g.fillStyle='#d8262c';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(PI/2);text(g,'REMOVE BEFORE',0,-28,62,'#fff',{a:'center',w:800});text(g,'FLIGHT',0,40,62,'#fff',{a:'center',w:800});g.restore()}),.34,1.4,-.3,-.95,.14,[0,0,.06])}
   {const p=s.part('icrCockpit',-1.35,0,-.4);p.box(['powder',{color:'#39464f'}],2.9,4.6,.3,0,2.35,0,{r:.07});p.box(['powder',{color:'#39464f'}],2.5,.16,1.6,0,.08,0,{r:.04});label(p,'COCKPIT PANEL H5-91',2.4,.24,0,4.42,.16,{bg:'#39464f'});label(p,'Designed by J. A. Orcutt',2.0,.2,0,.42,.16,{bg:'#39464f',k:.7})}
   H.am=gauge(s,'icrAmp',-1.35,3.15,-.2,1.0,dial({name:'LOAD',unit:'amps',max:20,big:5,small:1}));
   {const p=s.part('icrSwitch',-1.35,1.3,-.22);p.box(dark,1.5,.9,.1,0,0,.0,{r:.04});label(p,'PITOT HEAT',1.3,.24,0,.27,.06,{bg:'#56606a'});label(p,'ON',.36,.2,.42,.0,.06,{bg:'#56606a'});label(p,'OFF',.42,.2,-.42,.0,.06,{bg:'#56606a'});p.cyl(steel,.13,.12,0,-.1,.08,{axis:'z',seg:6});const q=keep(p.part('icrSwitch',0,-.1,.12));q.cyl('chrome',.055,.5,0,0,.22,{axis:'z',seg:16,r2:.08});H.lever=q.group}
   {const p=keep(s.part('icrMelt',1.45,py,.35));H.melt=p.group;for(let i=0;i<12;i++)p.ball(['gloss',{color:'#7e1518'}],.06+.07*hash(i,1),-.7+1.4*hash(i,2),-.14-.1*hash(i,3),.1*hash(i,4),{seg:12})}
  }
  { /* ---------- the ohmmeter ---------- */
   const s=station('ohmSet',.8,0,0),py=3.7;pitot(s,3.1,py,'icrPitot2','pit2');s.box(frame,.3,3.2,.3,3.6,1.65,-.98,{r:.03});s.box(frame,1.8,.12,1.6,3.5,.06,-.8,{r:.03});
   {const p=s.part('icrCard',-1.45,2.75,-.3,[-.12,.08,0]);p.box(['wood',{color:'#a4794c'}],3.5,4.7,.1,0,0,-.06,{r:.06});p.box(steel,1.1,.3,.14,0,2.2,.06,{r:.04});const l=live(840,1060,(g,W,Hh,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,W,Hh);const c='#16212b';text(g,'WORK CARD H5-92',W/2,70,62,c,{a:'center',w:800});g.strokeStyle='#7f8c95';g.lineWidth=4;for(const y of [125,330,535]){g.beginPath();g.moveTo(40,y);g.lineTo(W-40,y);g.stroke()}text(g,'Pitot heater, power',50,175,50,'#4b5861');text(g,'28 volts',50,258,92,c,{w:800});text(g,'A good heater draws',50,380,50,'#4b5861');text(g,'7 amps',50,463,92,c,{w:800});text(g,'So the meter should show',50,585,50,'#4b5861');text(g,(q.v===undefined?'__':q.v.toFixed(1))+' ohms',50,680,100,'#1b3f8f',{w:800});g.beginPath();g.moveTo(40,765);g.lineTo(W-40,765);g.stroke();text(g,'It shows',50,815,50,'#4b5861');text(g,q.m||'not measured yet',50,895,q.m?92:60,'#b8362c',{w:800});text(g,'Practice card. Designed by J. A. Orcutt',W/2,1015,38,'#5b6871',{a:'center',w:600})});p.print(l.m,3.2,4.04,0,-.12,-.004);H.card=q=>l.set(q);s.box(dark,.14,2.4,.12,-1.45,1.0,-1.0,{r:.03,rot:[.3,0,0]})}
   {const p=s.part('icrMeter',1.55,1.25,1.1,[-.35,0,0]);p.box(['plastic',{color:'#e2b521'}],1.35,2.1,.4,0,0,0,{r:.12});p.box(['plastic',{color:'#22282d'}],1.15,1.85,.42,0,0,.01,{r:.08});const l=live(420,190,(g,W,Hh,q)=>{g.fillStyle='#b9c7b4';g.fillRect(0,0,W,Hh);text(g,q.v||'',310,102,112,'#16212b',{a:'right',w:800});text(g,'Ω',400,110,80,'#16212b',{a:'right',w:800})},{glow:.25});p.print(l.m,1.0,.45,0,.6,.225);H.meter=v=>l.set({v});p.cyl(dark,.32,.12,0,-.15,.25,{axis:'z',seg:36,bevel:.02});p.box(white,.05,.26,.02,.0,-.07,.32,{r:.005});label(p,'Ω',.24,.22,0,.27,.226,{bg:'#22282d'});for(const [x,c] of [[-.3,'#111'],[.3,'#c8282b']])p.cyl(['plastic',{color:c}],.1,.14,x,-.7,.26,{axis:'z',seg:18})}
   s.wire(['plastic',{color:'#c8282b'}],[[1.85,.75,1.6],[2.5,.4,1.9],[4.2,1.2,1.2],[4.4,3.0,.2],[4.15,3.5,-.6]],.035);s.wire(['plastic',{color:'#15181b'}],[[1.25,.75,1.6],[1.9,.2,2.0],[4.5,.8,1.1],[4.7,3.0,.0],[4.3,3.4,-.6]],.035);{const p=s.part('icrPlug',4.2,3.55,-.62);p.cyl(brass,.24,.24,0,0,0,{axis:'z',seg:28,bevel:.02})}
  }

  { /* ---------- the propeller from behind ---------- */
   const s=station('propSet',.85,0,-.6),cx=-.35,cy=3.55;boardOf(s,9.4,7.4,'HEATED PROPELLER, SEEN FROM BEHIND     H5-93','icrBoard2');
   const bl=(a,i)=>{const p=s.part('icrBlade'+i,cx,cy,-.7,[0,0,a*D]);const C=r=>r<1.1?mix(.3,.62,smooth((r-.6)/.5)):mix(.62,.34,smooth((r-1.1)/1.7)),tw=r=>mix(.75,.3,clamp((r-.6)/2,0,1)),pt=(r,q,off)=>{const c=C(r),x=(q-.5)*c,z=Math.sin(q*PI)*.09*(1.4-r/3)+off,t=tw(r);return[r,x*Math.cos(t)-z*Math.sin(t),x*Math.sin(t)+z*Math.cos(t)]};
    for(const e of [1,-1])p.add(skinOf(26,12,(u,v)=>{const q=pt(mix(.5,3.0,u),v,0);if(e<0){const t=tw(mix(.5,3.0,u)),c=C(mix(.5,3.0,u)),x=(v-.5)*c;return[q[0],x*Math.cos(t),x*Math.sin(t)]}return q}),['powder',{color:'#8b979f',side:DS}]);p.add(skinOf(6,8,(u,v)=>pt(mix(2.75,3.01,u),v,.012)),['paint',{color:'#e2b521',side:DS}]);
    p.add(skinOf(18,8,(u,v)=>pt(mix(.95,2.2,u),mix(.0,.42,v),.022)),hot('p'+i,'#121416'));const w=pt(1.12,.16,.05);
    // the lead
    const A=[.42,-.12,.32],B=w,mid=[.78,-.46,.4];const L=s.part('icrLead'+i,cx,cy,-.7,[0,0,a*D]);const cM=['plastic',{color:'#c8282b'}];if(i===2){L.wire(cM,[A,[.56,-.3,.36],[.66,-.46,.4]],.055);L.wire(cM,[B,[1.12,-.34,.32],[1.02,-.58,.4]],.055);for(const [x,y,z,e] of [[.67,-.47,.41,1],[1.02,-.59,.405,-1]])for(let j=0;j<5;j++)L.wire(copper,[[x,y,z],[x+e*.05,y-.04+.02*j,z+.02],[x+e*.09,y-.09+.045*j,z+.03+.02*(j%2)]],.012)}else{L.wire(cM,[A,mid,[1.05,-.4,.34],B],.055)}L.cyl(brass,.07,.1,...A,{axis:'z',seg:14})};
   [90,210,330].forEach((a,i)=>bl(a,[1,3,2][i]));
   {const p=s.part('icrSpinner',cx,cy,-.6);p.cyl(alu,.62,.3,0,0,0,{axis:'z',seg:64,bevel:.04});p.cyl(dark,.16,.4,0,0,.05,{axis:'z',seg:30})}
   {const p=s.part('icrRings',cx,cy,-.42);for(const [r,w] of [[.52,.05],[.33,.05]])p.lathe(['copper',{color:'#d98a5f'}],[[r-w,0],[r+w,0],[r+w,.05],[r-w,.05],[r-w,0]],0,0,0,{axis:'z',seg:64})}
   {const p=s.part('icrBrush',cx,cy-.42,.05);p.box(['plastic',{color:'#7b3f24'}],.5,.5,.4,0,0,0,{r:.04});for(const y of [-.1,.09])p.box(['paint',{color:'#1b1d20'}],.14,.1,.3,0,y,-.3,{r:.01});p.box(frame,.16,2.75,.16,0,-1.55,.12,{r:.02});p.box(frame,1,.12,.8,0,-3.0,.1,{r:.03});for(const x of [-.12,.12]){p.cyl(brass,.05,.1,x,.0,.23,{axis:'z',seg:12});p.wire(['plastic',{color:x<0?'#2f62b5':'#15181b'}],[[x,0,.28],[x*2,-.6,.4],[x*2,-2.4,.4]],.03)}}
   H.pa=gauge(s,'icrPA',3.4,5.6,-1.35,.95,dial({name:'PROP HEAT',unit:'amps',max:20,big:5,small:1}));{const p=s.part('icrPA');p.box(white,2.2,.62,.05,3.4,4.2,-1.4,{r:.03});label(p,['THREE GOOD BOOTS','15 AMPS'],2.1,.55,3.4,4.2,-1.37,{...tagC,k:.62})}
   label(s,'1',.4,.4,cx+.55,cy+1.75,-1.7);label(s,'2',.4,.4,cx+2.35,cy-.75,-1.7);label(s,'3',.4,.4,cx-2.35,cy-.75,-1.7);
  }

  { /* ---------- a heated windshield ---------- */
   const s=station('glassSet',.85,0,-.2),W=6,Hh=3.5,cy=2.75;const o=[[-W/2,-Hh/2,.3],[W/2,-Hh/2,.3],[W/2-.5,Hh/2,.3],[-W/2+.5,Hh/2,.3]],inn=o.map(([x,y,r])=>[x*.89,y*.84,r]);const p=s.part('icrFrame',0,cy,0,[-.3,0,0]);p.plate(['paint',{color:'#d5d9d6'}],o,.22,0,0,0,{holes:[inn],bevel:.02});p.plate(['plastic',{color:'#1b1e21'}],inn.map(([x,y,r])=>[x*1.03,y*1.03,r]),.03,0,0,.04,{holes:[inn.map(([x,y,r])=>[x*.975,y*.965,r])],bevel:.004});for(let i=0;i<13;i++)for(const e of [-1,1])p.cyl(steel,.05,.04,(-2.6+i*.433)*(e>0?.86:1),e*1.6,.12,{axis:'z',seg:12});for(const x of [-2.3,2.3])s.box(frame,.18,2.6,.18,x,1.2,-.75,{r:.03,rot:[.2,0,0]});
   const sky=Rig.print(1024,600,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#6f93aa');q.addColorStop(.62,'#b9cbd4');q.addColorStop(.63,'#7f8f86');q.addColorStop(1,'#596a60');g.fillStyle=q;g.fillRect(0,0,w,h)});{const q=p.print(sky,W*.9,Hh*.86,0,0,-.35);q.userData.ghost=true}
   const g=s.part('icrPane',0,cy,0,[-.3,0,0]);g.plate(['glass',{color:'#dff0ee',clear:.16}],inn,.05,0,0,.0,{bevel:.004});for(const e of [-1,1])g.box(['copper',{color:'#b9835c'}],e>0?4.1:4.9,.05,.02,0,e*1.37,.05,{r:.005});
   {const f=keep(s.part('icrPane',0,cy,0,[-.3,0,0]));H.frost=f.group;(m=>{m.material.depthWrite=false;m.renderOrder=2})(f.print(Rig.print(900,520,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<900;i++){const x=hash(i,1)*w,y=hash(i,2)*h,r=6+20*hash(i,3);g.strokeStyle=`rgba(255,255,255,${.25+.4*hash(i,4)})`;g.lineWidth=2;g.beginPath();for(let k=0;k<3;k++){const a=k*PI/3+i;g.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.stroke()}},{transparent:true}),4.7,2.6,0,0,.06))}
   const thin=m=>{m.material.depthWrite=false;m.renderOrder=3;return m};const at=(n,t,x,y,px,py)=>{const q=s.part(n,0,cy,0,[-.3,0,0]);plate(q,t,px,py,.16,.5);return q.at(x,y,.045)};
   {const a=at('icrWA','A',-1.55,.55,-1.55,1.12);for(let i=0;i<20;i++)a.ball(['glass',{color:'#eef8fd',clear:.8,rough:.02}],.02+.04*hash(i,1),-.45+.9*hash(i,2),-.3+.6*hash(i,3),.01,{seg:12});thin(a.print(Rig.print(100,60,g=>g.clearRect(0,0,100,60),{transparent:true}),1,.7,0,0,.03))}
   {const a=at('icrWB','B',.0,.45,.0,1.12);thin(a.print(Rig.print(300,220,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=5;for(let i=0;i<8;i++){g.beginPath();g.arc(150,420,230+i*17,-1.95,-1.2);g.stroke()}},{transparent:true}),1.1,.8,0,0,.012))}
   {const a=at('icrWC','C',2.0,-.9,2.0,-.25);a.box(['plastic',{color:'#1b2024'}],.62,.3,.05,0,-.1,.01,{r:.04});a.print(Rig.print(200,90,(g,w,h)=>{g.fillStyle='#1b2024';g.fillRect(0,0,w,h);text(g,'HEATED',w/2,47,44,'#dfe9ee',{a:'center',w:800})}),.54,.24,0,-.1,.04)}
   {const a=at('icrWD','D',-1.2,-1.0,-1.2,-.12);thin(a.print(Rig.print(600,440,(g,w,h)=>{g.clearRect(0,0,w,h);const q=g.createRadialGradient(300,360,10,300,360,170);q.addColorStop(0,'rgba(74,38,14,.95)');q.addColorStop(.5,'rgba(140,86,36,.75)');q.addColorStop(1,'rgba(170,120,60,0)');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<44;i++){g.strokeStyle='rgba(255,240,215,.95)';g.fillStyle='rgba(200,150,90,.5)';g.lineWidth=3;g.beginPath();g.arc(300+(hash(i,1)-.5)*270,360+(hash(i,2)-.6)*180,5+13*hash(i,3),0,7);g.fill();g.stroke()}g.strokeStyle='#fff';g.lineWidth=6;for(const a of [-2.7,-2.1,-1.4,-.8,-.35]){g.beginPath();let x=300,y=370;g.moveTo(x,y);for(let k=0;k<6;k++){x+=Math.cos(a)*44+(hash(k,a*9)-.5)*34;y+=Math.sin(a)*44+(hash(k,a*7)-.5)*34;g.lineTo(x,y)}g.stroke()}},{transparent:true}),1.7,1.25,0,.18,.014))}
   {const q=keep(s.part('icrWiper',.4,cy-1.72,.62,[-.3,0,0]));q.group.rotation.order='XYZ';const a=keep(q.part('icrWiper'));H.wiper=a.group;q.cyl(dark,.16,.3,0,0,-.05,{axis:'z',seg:30,bevel:.03});a.box(dark,.12,1.6,.08,0,.8,.12,{r:.03});a.box(black,.07,1.9,.12,0,1.55,.02,{r:.02});a.box(steel,.05,1.5,.05,0,1.55,.1,{r:.01})}
   label(s,'WINDSHIELD H5-94     Designed by J. A. Orcutt',4.4,.26,0,.32,1.5,{...tagC,k:.62,rot:[-.35,0,0]});
   flow(s,'rain',90,.035,{path:[[0,5.6,1.6],[0,3.6,.35],[0,2.0,.85]],col:[[1,'#cfeaff']],speed:1.0,wide:2.2});
  }

  { /* ---------- the airplane under snow ---------- */
   const s=station('rampSet',.4,-1.64,-1.2),P0=Rig.Plane,ap=s.at();ap.group.userData.keep=true;ap.group.rotation.y=-.22;ap.group.scale.setScalar(.8);P0(ap,ap.part,{pre:'icr'});
   s.box(['concrete',{color:'#6b747a'}],15,.06,14,0,.0,0,{r:.02});
   const w=P0.wingAt,top=(s0,s1,e,m,o0,o1,n)=>skinOf(18,14,(u,v)=>{const q=w(mix(s0,s1,u)),t=mix(o0,o1,v),y=yt(t,q.t)+.02*4*(t-t*t);return[q.x+t*q.c,q.y+y*q.c+.012+(n?(.06+.1*noise(u*9,v*5))*Math.min(1,Math.min(u,1-u,v,1-v)*9):.004),e*q.z]},null,e<0);
   const stab=q=>({x:mix(4.35,4.95,q),y:2.42+.12*q,z:mix(.12,2.9,q),c:mix(1.4,.78,q),t:.1}),stop=(e,n)=>skinOf(14,10,(u,v)=>{const q=stab(u),t=v;return[q.x+t*q.c,q.y+yt(t,q.t)*q.c+.01+(n?(.025+.05*noise(u*7,v*5+2))*Math.min(1,Math.min(u,1-u,v,1-v)*9):.004),e*q.z]},null,e<0);
   const roof=n=>skinOf(30,14,(u,v)=>{const p=P0.hull(mix(-2.3,3.6,u),mix(-48,48,v),.01+(n?(.05+.09*noise(u*14,v*4))*Math.min(1,Math.min(u,1-u,v,1-v)*7):.0));return[p.x,p.y,p.z]},null,true);
   const sn=keep(ap.part('icrSnow'));H.snow=sn.group;for(const e of [1,-1]){sn.add(top(.08,1,e,0,.02,.98,1),fluff);sn.add(stop(e,1),fluff)}sn.add(roof(1),fluff);sn.group.traverse(o=>{o.raycast=()=>{}});
   const mkFilm=(n,c)=>{const f=keep(ap.part('icrFilm')),m=new T.MeshStandardMaterial({color:c,transparent:true,opacity:.62,roughness:.08,side:DS});for(const e of [1,-1]){f.add(top(.08,1,e,0,.02,.98,0),m);f.add(stop(e,0),m)}f.group.traverse(o=>{o.raycast=()=>{}});H[n]=f.group};mkFilm('film1','#ff9a3c');mkFilm('film4','#3fc46a');
   const pole=(n,t,x,y0,y,z)=>{const q=ap.part(n,x,0,z);q.cyl(white,.022,y-y0,0,(y+y0)/2,0,{seg:10});plate(q,t,0,y+.3,.0,.74)};
   pole('icrNoA','A',-.1,1.95,2.75,5.2);pole('icrNoB','B',5.2,2.55,3.35,2.1);{const q=ap.part('icrNoC');q.cyl(white,.022,1.0,3.35,2.0,1.35,{axis:'z',seg:10});q.group.position.set(0,0,0);plate(q,'C',3.35,1.65,1.95,.74);const h=P0.hull(3.35,88,.02);q.ring(['paint',{color:'#eef0ec'}],.2,.02,h.x,h.y,h.z,{axis:'z',seg:36})}pole('icrNoD','D',2.5,2.75,3.5,0);
   {const b=s.part('icrBoom',2.2,0,-4.6);b.box(yel,1.5,.2,1.4,0,5.0,.6,{r:.04});for(const x of [-.7,.7])for(const z of [-.05,1.25])b.box(yel,.07,1.0,.07,x,5.5,z,{r:.02});for(const y of [5.55,6.0]){for(const z of [-.05,1.25])b.box(yel,1.45,.06,.06,0,y,z,{r:.02});for(const x of [-.7,.7])b.box(yel,.06,.06,1.3,x,y,.6,{r:.02})}b.tube(['paint',{color:'#d5dadd'}],[[0,4.9,.4],[.6,3.0,-1.2],[1.3,1.1,-2.6]],.2,{bend:.3,seg:16});b.tube(dark,[[-.4,5.9,1.2],[-.7,5.75,1.7]],.08,{seg:12});b.box(['paint',{color:'#d5dadd'}],3.4,1.5,1.8,2.2,1.05,-3.2,{r:.15});for(const x of [1.0,3.3])b.cyl(black,.42,.3,x,.42,-2.25,{axis:'z',seg:36,bevel:.06})}
   flow(s,'sp1',80,.05,{path:[[1.5,5.75,-2.9],[.9,4.2,-1.2],[.6,2.6,1.2],[.5,1.75,2.4]],col:[[1,'#ffb066']],speed:1.2,wide:.7});flow(s,'sp4',80,.05,{path:[[1.5,5.75,-2.9],[.9,4.2,-1.2],[.6,2.6,1.2],[.5,1.75,2.4]],col:[[1,'#7be39a']],speed:1.0,wide:.7});
  }

  { /* ---------- the holdover chart ---------- */
   const s=station('hotSet',.75,0,-.4);{const p=s.part('icrChart',-.75,3.15,0,[-.12,0,0]);p.box(['wood',{color:'#a4794c'}],6.5,5.0,.1,0,0,-.06,{r:.05});const l=live(1300,980,(g,W,Hh,q)=>{const c='#16212b';g.fillStyle='#fdfcf4';g.fillRect(0,0,W,Hh);g.fillStyle='#2f8a4b';g.fillRect(0,0,W,104);text(g,'TYPE IV FLUID     PRACTICE CHART',W/2,55,58,'#fff',{a:'center',w:800});const X=[20,470,890,1280],Y=[104,206,316,426,536];g.strokeStyle='#7f8c95';g.lineWidth=4;for(const y of Y){g.beginPath();g.moveTo(20,y);g.lineTo(W-20,y);g.stroke()}for(const x of X){g.beginPath();g.moveTo(x,104);g.lineTo(x,536);g.stroke()}['Air','Light snow','Moderate snow'].forEach((t,i)=>text(g,t,(X[i]+X[i+1])/2,158,46,c,{a:'center',w:800}));
     [['27 °F or warmer','80 to 120','45 to 80'],['14 to 26 °F','60 to 95','35 to 60'],['Below 14 °F','30 to 50','20 to 35']].forEach((r,i)=>r.forEach((t,j)=>text(g,t,(X[j]+X[j+1])/2,Y[i+1]+57,j?60:50,c,{a:'center',w:j?800:700})));text(g,'Minutes. Made up for this lesson. Never use it for a flight.',W/2,572,40,'#b8362c',{a:'center'});
     g.fillStyle='#eaf0f3';g.fillRect(20,606,W-40,226);text(g,'Today: 20 °F. Moderate snow, getting heavier.',50,654,52,c);text(g,'Type I done. Type IV spray begins  9:10',50,722,52,c);text(g,'Type IV spray ends  9:18',50,790,52,c);text(g,'Protection may end at',50,890,54,'#4b5861');text(g,q.v||'__:__',1240,888,104,'#1b3f8f',{a:'right',w:800});text(g,'Designed by J. A. Orcutt',W-50,957,30,'#5b6871',{a:'right',w:600})});p.print(l.m,6.2,4.67,0,0,-.004);H.chart=v=>l.set({v});for(const x of [-2.3,2.3])s.box(dark,.14,3.0,.12,-.75+x,1.3,-.8,{r:.03,rot:[.22,0,0]})}
   {const p=s.part('icrClock',4.2,4.6,-.2);p.cyl(dark,1.02,.2,0,0,0,{axis:'z',seg:60,bevel:.03});const l=live(420,420,(g,W,Hh,q)=>{const c=210,m=q.v||550,h=(a,r,w)=>{const f=a*2*PI-PI/2;g.strokeStyle='#16212b';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(f)*r,c+Math.sin(f)*r);g.stroke()};g.fillStyle='#fdfcf4';g.beginPath();g.arc(c,c,c,0,7);g.fill();for(let i=1;i<=12;i++){const f=i/12*2*PI-PI/2;text(g,String(i),c+Math.cos(f)*168,c+Math.sin(f)*168,46,'#16212b',{a:'center'})}h((m/60)/12,95,15);h((m%60)/60,140,9);g.beginPath();g.arc(c,c,13,0,7);g.fillStyle='#16212b';g.fill()});p.add(new T.CircleGeometry(.96,60),l.m,0,0,.105);H.dial=v=>l.set({v});s.box(frame,.16,3.6,.16,4.2,1.9,-.35,{r:.03});s.box(frame,1.2,.1,1.0,4.2,.05,-.35,{r:.03})}
   {const E={c:5.6,th:.2,tm:.3},p=s.part('icrHwing',4.2,1.75,.65,[-.45,0,0]);p.add(edgeSkin(E,-1.05,1.05,-1,1),skinM);rib(p,E,-1.05);rib(p,E,1.05);const f=keep(p.part('icrHwing'));H.hf=f.group;f.add(edgeSkin(E,-1.03,1.03,-.3,1,(u,v)=>.02+.012*noise(u*8,v*6),14,30),['glass',{color:'#3fc46a',clear:.6,rough:.05,side:DS}]);const n=keep(p.part('icrHwing'));H.hs=n.group;n.add(edgeSkin(E,-1.03,1.03,.0,1,(u,v)=>.03+fade(u,v)*(.06+.1*noise(u*9,v*9)),34,30),fluff)}
   flow(s,'hsn',50,.035,{path:[[4.2,4.3,1.6],[4.2,2.4,.9]],col:[[1,'#ffffff']],speed:.35,wide:1.0});
  }

  { /* ---------- the record ---------- */
   const s=station('logSet',.7,0,0),p=s.part('icrLog',.6,2.65,0,[-.2,0,0]);p.box(['cloth',{color:'#1f3550'}],7.0,5.2,.12,0,0,-.08,{r:.05});p.box(['paper'],6.75,4.95,.06,0,0,0,{r:.02});H.page=live(1270,930,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);const c='#16212b',ink='#1b3f8f';text(g,'AIRPLANE RECORD   Training airplane H5-8',40,54,46,c,{w:800});g.strokeStyle='#7f8c95';g.lineWidth=3;for(const v of [96,176,660,770,880]){g.beginPath();g.moveTo(30,v);g.lineTo(w-30,v);g.stroke()}text(g,'Date',40,136,34,'#5b6871');text(g,'12-31-2026',140,137,46,ink);text(g,'Hours',600,136,34,'#5b6871');text(g,'8,211.3',730,137,46,ink);['Pilot report: left boot stays up.','Distributor valve hung in AIR.','Put in a new valve, as the manual says.',...(q.full?['3 cycles: 17 psi, 6 seconds, then flat.','Vacuum steady at 5.0 in. Hg.']:['_______________________________'])].forEach((t,i)=>text(g,t,40,232+i*84,60,q.full&&i>2?'#1f7a43':ink,{w:600}));
    text(g,'Signature',40,715,34,'#5b6871');if(q.full){g.strokeStyle=ink;g.lineWidth=5;g.beginPath();for(let i=0;i<=60;i++){const X=250+i*6,Y=717+Math.sin(i*.9)*18*Math.exp(-i/50)+Math.sin(i*.37)*9;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}text(g,'Certificate',40,825,34,'#5b6871');text(g,'0000000   Mechanic, A&P   (sample)',250,826,44,ink);text(g,'Practice page. Designed by J. A. Orcutt',w-40,908,28,'#5b6871',{a:'right',w:600})});p.print(H.page.m,6.55,4.8,0,0,.034);for(const x of [-2.3,2.3])s.box(dark,.14,2.7,.12,.6+x,1.2,-.75,{r:.03,rot:[.25,0,0]})}
 },{scale:1});
 H.group=out;
 const M=new T.Matrix4,Q=new T.Color,fr=x=>x-Math.floor(x);
 const place=()=>{for(const n in H.flows){const f=H.flows[n],o=f.o;if(!f.m.parent.visible)continue;const on=H.run&&f.on;for(let i=0;i<f.n;i++){if(!on||i/f.n>f.on){M.makeScale(0,0,0);f.m.setMatrixAt(i,M);continue}const u=fr(i*.618034+H.ph*o.speed*6/f.w.L),p=f.w.at(u);M.makeScale(1,1,1);M.setPosition(p[0]+(hash(i,17)-.5)*2*o.wide,p[1],p[2]+(o.wide?Math.sin(i*2.4)*.12:0));f.m.setMatrixAt(i,M);let c=o.col[0][1];for(const [k,v] of o.col){c=v;if(u<=k)break}f.m.setColorAt(i,Q.set(c))}f.m.instanceMatrix.needsUpdate=true;f.m.instanceColor.needsUpdate=true}};
 /** Which streams run: {bair:1}. */
 H.air=q=>{for(const n in H.flows)H.flows[n].on=q[n]??q[n.replace(/-?[\d.]+$/,'')]??0;place();shade()};
 let on=false;const go=()=>{if(on||!H.rig||!H.run)return;on=true;H.rig.tick(dt=>{if(!H.run){on=false;return false}H.ph+=Math.min(dt,.05)*.35*H.run;place();return true})};
 H.go=v=>{H.run=v;place();go();shade()};
 /** Boot from 0 flat to 1 full, with its gauge. */
 H.boot=v=>{H.boot0(v);H.pg(F.press*v);shade()};
 H.valve=air=>{H.arrow.rotation.z=air?PI/2:PI;shade()};
 /** The ice breaks: t from 0 (whole) to 1 (gone). */
 H.crack=t=>{for(const c of H.chips){const u=clamp(t*1.5-(1-c.s/1.4)*.35,0,1),up=c.j===0?-.35:c.j===1?.55:1;c.g.visible=u<1;c.g.position.set(c.p[0]+(c.s-1)*u*1.6,c.p[1]+up*(u*1.4+u*u*1.6),c.p[2]+Math.sin(Math.min(u*2.2,1)*PI/2)*.5-u*u*1.6);c.g.rotation.set(-u*4*c.s,u*2*(c.i%2?1:-1),u*1.4);c.g.scale.setScalar(1-.75*u*u)}shade()};
 H.heat=(n,v)=>{H.glow[n].emissiveIntensity=v;shade()};
 H.amps=v=>{H.am(v)};H.sw=b=>{H.lever.rotation.y=b?.5:-.5;shade()};
 H.ohm=v=>H.card({v});H.clock=m=>{H.chart(Rig.IceRain.time(m));H.dial(m)};
 H.attach=rig=>{H.rig=rig;rig.world.attach(H.sign)};
 const e=(x,y,z)=>[.85+x,TOP+.04+y,.2+z];H.spots=()=>({hot:e(-2.55,2.75,1.0),fluid:e(0,2.75,1.0),boot:e(2.55,2.75,1.0)});H.signHome=[.85,TOP+4.65,1.4];
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.bench.visible=name!=='ramp';H.run=0;H.ph=.02;H.sign.visible=name==='edges'&&!!o.tool;H.sign.position.set(...H.signHome);let air=o.air||{};
  if(name==='edges'){H.eb(0);H.weep.visible=false}
  if(name==='boot'){H.valve(!!o.stuck);H.boot(o.stuck?1:0);H.vg(F.vac);H.timer(o.timer||'WAIT');for(const c of H.chips){c.g.visible=!!o.ice}if(o.ice)H.crack(0);}
  if(name==='patch'){H.patchG.rotation.z=0;H.piece(0)}
  if(name==='clean'){H.dirtA.visible=H.dirtB.visible=true;H.sponge.position.set(-2.1,1.2,1.5)}
  if(name==='pitot'){H.cover.visible=true;H.cover.position.set(1.45,3.1,.35);H.cover.rotation.set(0,0,0);H.melt.visible=false;H.sw(false);H.amps(0);H.heat('pit',0)}
  if(name==='ohm'){H.card({});H.meter('');H.heat('pit2',0)}
  if(name==='prop'){for(const i of [1,2,3])H.heat('p'+i,0);H.pa(o.amps??10)}
  if(name==='glass'){H.frost.visible=false;H.wiper.rotation.z=-1.25}
  if(name==='ramp'){H.snow.visible=true;H.film1.visible=H.film4.visible=false}
  if(name==='hot'){H.chart();H.dial(F.start);H.hf.visible=true;H.hs.visible=false;air={hsn:.7}}
  if(name==='log')H.page.set({full:!!o.full});
  H.air(air);H.go(o.run||0);place();shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{icrIceA:['Edge A','Look at the color and the surface.'],icrIceB:['Edge B','Look at the color and the surface.'],icrIceC:['Edge C','Look at the color and the surface.'],icrHot:['Hot air edge','A tube with holes. Cut open.'],icrFluid:['Fluid edge','Antifreeze comes out of tiny holes.'],icrEdgeBoot:['Boot edge','Rubber with tubes inside.'],icrSign:['Sign','Carry it.'],
 icrBoard:['Board','It holds the parts.'],icrBoard2:['Board','It holds the parts.'],icrWing:['Wing edge',''],icrBoot:['Rubber boot','Five tubes run along the wing.'],icrIce:['Ice',''],icrLines:['Air line',''],icrAirSrc:['Air from the engine','Hot, clean, strong.'],icrReg:['Regulator','It lowers the pressure.'],icrDist:['Distributor valve','It joins the boot to air or to vacuum.'],icrTimer:['Timer','It gives the order to the valve.'],icrVacSrc:['Vacuum source','It pulls air out.'],icrPG:['Boot pressure gauge',''],icrVG:['Vacuum gauge','It reads at the vacuum source.'],
 icrPanel:['Boot','It covers the wing edge.'],icrSpA:['Place A',''],icrSpB:['Place B',''],icrSpC:['Place C',''],icrSpD:['Place D',''],icrPiece:['Piece of a boot','Five tubes, side to side.'],icrPatch:['Patch','Read what is printed on it.'],icrTools:['Tools for the patch',''],icrCboot:['Dirty boot',''],icrCwin:['Dirty plastic window',''],icrClA:['Bucket A',''],icrClB:['Can B',''],icrClC:['Bottle C',''],icrClD:['Can D',''],icrSponge:['Sponge',''],
 icrPitot:['Pitot tube','It feels the push of the air. A heater is inside.'],icrPitot2:['Pitot tube','A heater wire is inside.'],icrCover:['Pitot cover','It keeps insects and water out.'],icrCockpit:['Cockpit panel',''],icrAmp:['Ammeter','It shows the current.'],icrSwitch:['Pitot heat switch',''],icrMelt:['Melted cover',''],icrCard:['Work card',''],icrMeter:['Ohmmeter',''],icrPlug:['Heater plug',''],
 icrBlade1:['Blade 1',''],icrBlade2:['Blade 2',''],icrBlade3:['Blade 3',''],icrLead1:['Lead 1','Wire to the boot of blade 1.'],icrLead2:['Lead 2','Wire to the boot of blade 2.'],icrLead3:['Lead 3','Wire to the boot of blade 3.'],icrSpinner:['Spinner bulkhead','It turns with the propeller.'],icrRings:['Slip rings','Two copper rings that turn.'],icrBrush:['Brush block','It stands still. Its brushes rub on the rings.'],icrPA:['Ammeter','Current of all boots together.'],
 icrFrame:['Window frame',''],icrPane:['Windshield','Several layers with a heater inside.'],icrWA:['Place A',''],icrWB:['Place B',''],icrWC:['Place C',''],icrWD:['Place D',''],icrWiper:['Wiper',''],icrSnow:['Snow',''],icrFilm:['Fluid',''],icrNoA:['Place A','Top of the wing.'],icrNoB:['Place B','Top of the stabilizer.'],icrNoC:['Place C','Small holes in the side.'],icrNoD:['Place D','Roof of the cabin.'],icrBoom:['Deicing truck',''],
 icrChart:['Practice chart',''],icrClock:['Clock',''],icrHwing:['Wing under fluid',''],icrLog:['Airplane record','A practice page.']});
for(const n of ['Airplane','Fuselage','CabinDoor','WingL','WingR','NacelleL','NacelleR','PropL','PropR','Fin','StabL','StabR','NoseGear','MainGearL','MainGearR','GearDoorL','GearDoorR','PitotTube','StaticPort','FlapL','FlapR','AileronL','AileronR','Rudder','ElevatorL','ElevatorR','TrimTabL','TrimTabR'])Rig.PARTS['icr'+n]=[n.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/ L$/,', left').replace(/ R$/,', right'),''];
})();
