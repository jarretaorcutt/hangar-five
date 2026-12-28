/* The wire harness shop: everything the lesson "Build a wire harness" picks up, squeezes, pulls and tests.
   Rig.Gear.harness() gives back {group, scene(name,how)} and the moving pieces.

   The stations stand on one bench, one at a time. Each has the size that shows its work best, so sizes differ between stations:
     strip    one contact and one wire end, cut open        1 unit is 0.1 inch before the station's own scale
     wires    three stripped ends to judge                  the same
     tool     the hand crimp tool
     crimps   four finished crimps to judge                 the same as strip
     pull     the pull tester
     conn     connector P2 with its wire list
     board    the form board with the whole harness         1 unit is 1 inch
     knots    three stages of one spot tie
     test     the harness tester
   Numbers a student reads come from src/extra/harness.json's sources: see rig/gear/harness.js FACTS. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={});

/** NASA-STD-8739.4A with Change 2. Lengths in inches, forces in pounds. */
const FACTS={gapMin:.01,gapMax:.03,pull22:13,push22:[4,6],tie:.75,first:[1,2]};
/** The training contact of this lesson. A real one comes with its own drawing. */
const BARREL={depth:.15,hole:.125};
Rig.Harness={FACTS,BARREL};

const WIRE={red:'#c8282b',black:'#1b1d20',white:'#e8e6de',blue:'#2f62b5',yellow:'#e2b521',green:'#2f8a4b'};
const GOLD=['brass',{color:'#efc566',rough:.24,dirt:[0,0,0,0],grain:[10,.004,.05,.02]}],TIN=['copper',{color:'#d8d3cc',rough:.24,dirt:[0,0,0,0]}],TAPE=['cloth',{color:'#ece7d6'}],MAT=['rubber',{color:'#27323a'}],INS=c=>['plastic',{color:WIRE[c]||c,rough:.36}];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

/* ---------- shapes of its own ---------- */
/** A surface from a rule: at(u,v) gives a point, keep(u,v) says if that patch is there. */
function skinOf(nu,nv,at,keep,flip){
 const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=at(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(i/nu*3,j/nv*2)}
 const n=nv+1;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){if(keep&&!keep((i+.5)/nu,(j+.5)/nv))continue;const a=i*n+j,b=a+n;flip?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // The seam of a full turn is two rows of points in the same place. They share one normal, or a line shows.
 const N=g.attributes.normal,A=g.attributes.position;for(let i=0;i<=nu;i++){const a=i*n,b=a+nv;if(Math.abs(A.getX(a)-A.getX(b))+Math.abs(A.getY(a)-A.getY(b))+Math.abs(A.getZ(a)-A.getZ(b))<1e-5){const s=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,s.x,s.y,s.z);N.setXYZ(b,s.x,s.y,s.z)}}
 return g}
/** A machined pin contact along +x. The wire goes in at x=0. Its inspection hole looks up (+y).
    crimp: how deep the indents are, 0 to 1. where: the middle of them. cut: leave a quarter of the barrel out, so the inside shows. */
function contact(k,o={}){
 const D=BARREL.depth*10,HX=BARREL.hole*10,R=.25,r=.175,deep=(o.crimp??0)*.105,w=o.where??.66,hr=.075,TAU=2*PI;
 const dent=(x,a)=>{if(!deep)return 0;let s=0;for(const [dx,turn] of [[-.13,0],[.13,PI/4]])for(let i=0;i<4;i++){let d=Math.abs(((a-turn-i*PI/2-PI/4)%TAU+TAU*1.5)%TAU-PI);s=Math.max(s,Math.exp(-(((x-w-dx)/.085)**2))*Math.exp(-((d/.3)**2)))}return s*deep};
 const L=1.66,ring=(rad,inn)=>(u,v)=>{const x=u*(inn?D:L),a=v*TAU,q=rad-dent(x,a)*(inn?.92:1);return[x,Math.cos(a)*q,Math.sin(a)*q]};
 const open=(x,a)=>{const s=Math.min(a,TAU-a)*R;return(x-HX)**2+s*s<hr*hr},gone=a=>o.cut&&a>.12*PI&&a<.62*PI;
 k.add(skinOf(78,72,ring(R),(u,v)=>!open(u*L,v*TAU)&&!gone(v*TAU),true),GOLD);k.add(skinOf(60,56,ring(r,true),(u,v)=>!open(u*D,v*TAU)&&!gone(v*TAU)),GOLD);
 if(!o.cut)k.sleeve(GOLD,R,.02,R-r,0,0,0,{axis:'x',bevel:.006});
 if(o.cut)for(const a of [.12*PI,.62*PI]){const s=new T.PlaneGeometry(L,R-r),m=k.add(s,['brass',{color:'#f7dd9a',side:T.DoubleSide,dirt:[0,0,0,0]}],L/2,Math.cos(a)*(R+r)/2,Math.sin(a)*(R+r)/2);m.rotation.x=PI/2-a+PI/2;m.castShadow=false}
 k.ring(GOLD,hr,.012,HX,R-.004,0,{thin:8,seg:28});
 k.lathe(GOLD,[[0,2.02],[.17,2.02,.03],[.17,1.96,.02],[.36,1.96,.03],[.36,1.78,.03],[.25,1.78,.02],[.25,L-.02],[0,L-.02]].map(([a,b,c])=>[a,-b,c]).reverse().map(([a,b,c])=>[a,b,c]),0,0,0,{rot:[0,0,PI/2],seg:40});
 k.cyl(GOLD,.12,1.1,2.52,0,0,{axis:'x',seg:28,bevel:.02});k.ball(GOLD,.12,3.07,0,0,{seg:24});return k}
/** The bare end of a stranded wire. Its tip is at x=0 and it runs back along -x. bad: nick, fray or none. */
function strands(k,len,o={}){
 const s=.034,turn=2.6,steps=Math.max(16,Math.round(len*14));k.cyl(TIN,s*2.9,len,-len/2,0,0,{axis:'x',seg:14,bevel:.01});
 for(let i=0;i<12;i++){const a0=i/12*2*PI,pts=[];const cut=o.bad==='nick'&&(i===2||i===3),end=cut?o.at??.62:0;
  for(let j=0;j<=steps;j++){const x=-end-(len-end)*j/steps,a=a0+x*turn;let q=s*3.95;const y=Math.cos(a)*q,z=Math.sin(a)*q;let up=0;if(o.bad==='fray'&&i%3===0){up=smooth((x+.75)/.75)*.24}pts.push(V(x,y+Math.cos(a0)*up,z+Math.sin(a0)*up))}
  if(cut)pts.unshift(V(-end+.1,pts[0].y+.12,pts[0].z+.05));
  k.tube(TIN,pts,s,{soft:true,seg:6})}return k}
/** Insulation. Its cut face is at x=0 and it runs back along -x. */
function jacket(k,color,len,o={}){k.cyl(INS(color),.27,len,-len/2,0,0,{axis:'x',seg:36,bevel:.018});k.cyl(['plastic',{color:'#f1efe8'}],.2,.012,.004,0,0,{axis:'x',seg:28,bevel:.002});
 if(o.ragged)for(let i=0;i<9;i++){const a=i/9*2*PI+.2*i,l=.12+.22*((i*7)%5)/5;k.tube(INS(color),[V(-.05,Math.cos(a)*.25,Math.sin(a)*.25),V(l*.5,Math.cos(a)*.245,Math.sin(a)*.245),V(l,Math.cos(a+.25)*.21,Math.sin(a+.25)*.21)],.028,{soft:true,seg:5})}
 return k}
/** One wire end with its contact on. strip and gap in hundredths-of-an-inch style units: 1 is 0.1 inch. */
function fitted(k,color,o={}){const D=BARREL.depth*10,gap=o.gap??.2,reach=o.reach??D;contact(k,o);strands(k.at(reach),reach+gap+.3,o);jacket(k.at(-gap),color,o.len??2.6,o);return k}

const text=(g,s,x,y,px,c='#16212b',o={})=>{g.fillStyle=c;g.font=`${o.w||700} ${px}px Inter,Arial,sans-serif`;g.textAlign=o.a||'left';g.textBaseline='middle';g.fillText(s,x,y)};
/** A picture that can be drawn again while the lesson runs. */
function live(w,h,draw,o={}){let say={};const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.MeshStandardMaterial({map:t,roughness:.45,...(o.glow?{emissive:'#ffffff',emissiveMap:t,emissiveIntensity:o.glow}:{})});const paint=()=>{g.clearRect(0,0,w,h);draw(g,w,h,say);t.needsUpdate=true};paint();document.fonts?.ready?.then(paint);return{m,set(v){say=v;paint();Rig.current?.rig.wake(300)}}}

/* ---------- the stations ---------- */
const TOP=1.6;   // the top of the bench
G.harness=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  const b=part('bench');b.box(['wood',{axis:'x'}],13,.22,6.4,0,TOP-.11,0,{r:.05});b.box(MAT,12.2,.04,5.6,0,TOP+.015,0,{r:.015});for(const x of [-6,6])for(const z of [-2.8,2.8])b.box(['powder',{color:'#3a454d'}],.28,TOP-.22,.28,x,(TOP-.22)/2,z,{r:.04});for(const z of [-2.8,2.8])b.box(['powder',{color:'#3a454d'}],12,.2,.16,0,.5,z,{r:.03});
  const station=(name,x=0,y=0,z=0)=>{const s=part(name,x,TOP+.04+y,z);s.group.userData.keep=true;S[name]=s.group;return s};

  { // one wire going into one contact, cut open
   const s=station('stripSet',0,.62,.2),q=s.at();q.group.scale.setScalar(.9);const c=q.part('contactCut',-.2);contact(c,{cut:true});
   for(const x of [1.86,-2.6]){q.box(['aluminum',{color:'#9aa6ad'}],.34,.42,.7,x-(x>0?.2:0),-.46,0,{r:.04});q.box(['aluminum',{color:'#9aa6ad'}],.8,.08,1,x-(x>0?.2:0),-.65,0,{r:.03})}
   const w=q.part('wireEnd');w.group.userData.keep=true;const st=w.at(),ins=w.at();st.group.userData.keep=ins.group.userData.keep=true;strands(st,3);jacket(ins,'red',3.4);
   /** len: how much insulation came off, in inches. */
   H.strip=len=>{const D=BARREL.depth*10,L=len*10,gap=Math.max(L-D,0),face=-.2-gap;ins.group.position.x=face;st.group.position.x=face+L;H.gap=gap/10;Rig.current?.rig.shade()};H.strip(.1)}

  { // three stripped ends
   const s=station('wiresSet',0,.36,0),rows=[['wireNick','white',{bad:'nick'}],['wireGood','blue',{}],['wireRagged','yellow',{ragged:true}]];
   rows.forEach(([n,c,o],i)=>{const q=s.at(.4,0,(i-1)*1.35);q.group.scale.setScalar(1.25);const p=q.part(n);strands(p.at(1.35),1.6,o);jacket(p,c,2.7,o);q.box(['aluminum',{color:'#9aa6ad'}],.5,.09,.8,-1.7,-.27,0,{r:.03});
    s.print(Rig.print(128,128,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'123'[i],w/2,h/2+6,92,'#16212b',{a:'center'})}),.46,.46,-3.5,-.315,(i-1)*1.35,[-PI/2,0,0])})}

  { // the hand crimp tool, standing in a cradle, jaws toward the student
   const s=station('toolSet',0,2.7,.1),blue=['rubber',{color:'#1f4f94'}],dark=['steel',{color:'#59636b',rough:.4}],head=s.part('toolFrame');
   head.sleeve(dark,.92,.62,.28,0,0,0,{axis:'z',seg:64,bevel:.05});head.ring(['steel',{color:'#aeb6bd'}],.78,.035,0,0,.31,{axis:'z'});
   head.plate(dark,[[-.55,-.6,.05],[.05,-.7,.05],[-.18,-1.6,.08],[-.62,-1.5,.08]],.42,0,0,0);
   const fix=head.at(-.42,-1.5,0,[0,0,-.17]);fix.box(dark,.3,.5,.34,0,-.1,0,{r:.06});fix.box(blue,.42,1.75,.44,0,-.95,0,{r:.17,s:5});
   head.box(['aluminum',{color:'#8d989f'}],2.6,.12,1.7,0,-2.68,0,{r:.04});
   const dies=s.part('indenters');H.dies=[];for(let i=0;i<4;i++){const d=dies.at(0,0,.08,[0,0,i*PI/2+PI/4]);d.group.userData.keep=true;d.box(['steel',{color:'#d5dbe0'}],.2,.34,.34,0,.47,0,{r:.03});d.lathe(['steel',{color:'#d5dbe0'}],[[0,.32],[.1,.32,.02],[.1,.26,.02],[.045,.13,.02],[0,.13]],0,0,0,{seg:20});H.dies.push(d.group.children[0]&&d.group)}
   const move=s.part('handle',.34,-.62,0);move.group.userData.keep=true;H.lever=move.group;move.cyl('steel',.15,.56,0,0,0,{axis:'z',bevel:.03});move.plate(dark,[[-.16,.18,.08],[.18,.14,.08],[.24,-1,.08],[-.1,-1,.08]],.34,0,0,0);const mv=move.at(.09,-.95,0,[0,0,.03]);mv.box(blue,.42,1.8,.44,0,-.88,0,{r:.17,s:5});
   const rat=s.part('ratchet',.02,-1.32,.02);const teeth=[[-.34,-.12]];for(let i=0;i<9;i++){const x=-.3+i*.075;teeth.push([x,.12],[x+.055,.2])}teeth.push([.42,.12],[.42,-.12]);rat.plate(['steel',{color:'#d2b26a'}],teeth,.12,0,0,.24);const pawl=rat.at(.02,.34,.24);pawl.group.userData.keep=true;H.pawl=pawl.group;pawl.plate('steel',[[-.07,.12,.03],[.09,.12,.03],[.05,-.12,.01],[-.03,-.12,.01]],.13,0,0,0);
   const loc=s.part('locator',0,0,-.52);loc.cyl(['aluminum',{color:'#39424a'}],.46,.42,0,0,0,{axis:'z',bevel:.05});loc.cyl(['aluminum',{color:'#c33236'}],.3,.16,0,0,-.26,{axis:'z',bevel:.03});
   const seal=s.part('seal',.0,.95,0);seal.cyl('steel',.12,.16,0,0,0,{bevel:.02});seal.ball(['gloss',{color:'#b5161c'}],.12,0,.08,0,{seg:20});seal.group.children[1].scale.y=.55;
   const tag=s.part('selector',-.62,.72,.12);tag.cyl(['aluminum',{color:'#cdd4d8'}],.24,.24,0,0,.05,{axis:'z',bevel:.03,seg:40});tag.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#e9ecee';g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.fill();text(g,'3',w/2,h/2+4,96,'#16212b',{a:'center'})},{transparent:true}),.36,.36,0,0,.175);
   for(const [n,cr] of [['before',0],['after',1]]){const p=s.at(0,0,.42,[0,PI/2,0]);p.group.scale.setScalar(.52);p.group.userData.keep=true;const w=p.at(0,0,0);w.group.userData.keep=true;fitted(w,'red',{crimp:cr,len:3});H[n]=p.group}
   /** 0 is open, 1 is a whole stroke. The dies meet the barrel at about a third. */
   H.squeeze=v=>{const e=clamp(v,0,1);H.squeezed=e;H.lever.rotation.z=mix(.62,.12,e);const y=mix(.16,-.02,e);H.dies.forEach(d=>{for(const m of d.children){m.userData.y??=m.position.y;m.position.y=m.userData.y+y}});H.pawl.position.x=mix(-.24,.36,e);H.pawl.position.y=.34+Math.abs(Math.sin(e*8*PI))*.035;H.after.visible=e>=.985||H.done===true;H.before.visible=!H.after.visible;Rig.current?.rig.shade()}}

  { // four crimps to judge
   const s=station('crimpsSet',-.1,.4,0),rows=[['crimpA','red',{crimp:1,reach:.95,gap:.2}],['crimpB','black',{crimp:1,gap:.95}],['crimpC','blue',{crimp:1,gap:.2}],['crimpD','white',{crimp:1,gap:.2,where:.14}]];
   rows.forEach(([n,c,o],i)=>{const z=(i-1.5)*1.22,q=s.at(-.3,0,z);q.group.scale.setScalar(1.08);fitted(q.part(n),c,{...o,len:n==='crimpB'?1.2:1.8});q.box(['aluminum',{color:'#9aa6ad'}],.5,.08,.8,-2.1,-.3,0,{r:.03});
    s.print(Rig.print(128,128,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'ABCD'[i],w/2,h/2+6,92,'#16212b',{a:'center'})}),.5,.5,-3.5,-.355,z,[-PI/2,0,0])})}

  { // the pull tester
   const s=station('pullSet',0,0,-.1),body=s.part('puller');body.box(['powder',{color:'#36546b'}],7.4,.5,1.9,0,.25,0,{r:.08});for(const z of [-.42,.42])body.cyl('chrome',.07,6.2,.2,.72,z,{axis:'x'});
   body.box(['powder',{color:'#36546b'}],.7,1.5,1.7,-3.2,1.1,0,{r:.07});const jaw=body.at(2.1,1.35,0);jaw.box('steel',.7,.42,.9,.1,-.42,0,{r:.05});jaw.box('steel',.7,.3,.9,.1,.42,0,{r:.05});jaw.cyl('steel',.12,.5,.1,.78,0,{bevel:.03});jaw.box(['powder',{color:'#36546b'}],.8,.6,1.2,.1,-.85,0,{r:.05});
   const sl=s.part('slide',-.9,1.35,0);sl.group.userData.keep=true;H.slide=sl.group;sl.box('steel',.6,.36,.9,0,-.36,0,{r:.05});sl.box('steel',.6,.3,.9,0,.36,0,{r:.05});sl.box(['powder',{color:'#c9a03a'}],.8,.3,1.25,0,-.66,0,{r:.05});sl.cyl('chrome',.08,2.4,-1.3,0,0,{axis:'x'});
   const c=s.at(.9,1.35,0),cp=c.part('sample');cp.group.scale.setScalar(.72);cp.group.userData.keep=true;contact(cp,{crimp:1});strands(cp.at(BARREL.depth*10),1.95);
   const w=s.part('sampleWire',.76,1.35,0);w.group.scale.setScalar(.72);w.group.userData.keep=true;H.tail=w.group;jacket(w,'red',2.6);const torn=w.at(.36);torn.group.userData.keep=true;H.torn=torn.group;strands(torn,.5,{bad:'fray'});
   const face=live(640,300,(g,W,h,q)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,W,h);text(g,(q.v??0).toFixed(1),W*.66,h*.5,190,q.c||'#8df0b4',{a:'right',w:800});text(g,'lb',W*.7,h*.62,80,q.c||'#8df0b4');text(g,q.t||'PULL TEST',W*.06,h*.12,38,'#7fa895')},{glow:.55});H.force=(v,t,c)=>face.set({v,t,c});
   const d=s.part('forceGauge',-.2,2.62,-.75);d.box('plastic',2.5,1.3,.3,0,0,0,{r:.09});d.print(face.m,2.2,1.03,0,0,.155);d.box('plastic',.24,1.9,.24,0,-1.4,-.1,{r:.04});
   H.pull=v=>{const x=Math.min(v,22)*.0025;H.slide.position.x=-.9-x;H.tail.position.x=.76-x*.6;H.torn.visible=false;H.force(v);Rig.current?.rig.shade()};
   /** The wire lets go. t runs from 0 to 1. */
   H.snap=t=>{H.slide.position.x=-.95-t*.5;H.tail.position.x=.72-t*.5;H.torn.visible=t>0;Rig.current?.rig.shade()}}

  { // connector P2 on a post, its back to the student
   const s=station('connSet',0,1.75,0),shell=s.part('shell'),alu=['aluminum',{color:'#8b9a84',rough:.36}],R=1.15;H.cav={};
   shell.sleeve(alu,R,1.15,.13,0,0,0,{axis:'z',seg:72,bevel:.03});shell.sleeve(alu,R+.2,.34,.24,0,0,-.62,{axis:'z',seg:72,bevel:.05});for(let i=0;i<30;i++){const a=i/30*2*PI;shell.box(alu,.05,.05,.3,Math.cos(a)*(R+.2),Math.sin(a)*(R+.2),-.62,{r:.015,rot:[0,0,a]})}shell.sleeve(alu,R-.05,1,.09,0,0,-1.15,{axis:'z',seg:72,bevel:.02});
   shell.cyl('steel',.14,1.6,0,-1.95,0);shell.cyl('steel',.75,.12,0,-1.69,0,{bevel:.03,seg:64});shell.box('steel',.6,.3,.7,0,-1.22,0,{r:.05});
   const face=s.part('grommet');face.cyl(['rubber',{color:'#5a6a5f',rough:.7}],R-.13,.8,0,0,.08,{axis:'z',seg:64,bevel:.03});face.cyl(['plastic',{color:'#d9c9a2'}],R-.15,.06,0,0,-.36,{axis:'z',seg:64,bevel:.01});
   for(let i=1;i<=6;i++){const a=i===6?0:PI/2-(i-1)*2*PI/5,q=i===6?0:.6,x=Math.cos(a)*q,y=Math.sin(a)*q,p=s.part('cav'+i,x,y,.49);H.cav[i]=[x,y];p.ring(['rubber',{color:'#3c4740'}],.17,.035,0,0,0,{axis:'z',seg:28});p.cyl(['plastic',{color:'#0c0f0d'}],.15,.02,0,0,0,{axis:'z',bevel:.002});
    s.print(Rig.print(96,96,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,String(i),w/2,h/2+4,84,'#f7f4e8',{a:'center',w:800})},{transparent:true}),.17,.17,i===6?.27:Math.cos(a)*.885,i===6?-.02:Math.sin(a)*.885,.492)}
   /** Contacts already in place. depth 0 is seated. */
   H.pins={};for(const [n,c] of [[1,'black'],[2,'blue'],[4,'red'],[6,'white']]){const p=s.part('pin'+n,H.cav[n][0],H.cav[n][1],0),w=p.at(0,0,.3,[0,PI/2,0]);w.group.scale.setScalar(.42);p.group.userData.keep=true;contact(w,{crimp:1});
     const x=H.cav[n][0],y=H.cav[n][1];p.wire(INS(c),[V(0,0,.3),V(0,0,1.05),...({1:[V(.3,.1,1.5),V(1.5,-.35,1.75),V(1.95,-1.6,1.9),V(2.1,-2.3,2.1)],2:[V(.2,-.02,1.45),V(.95,-.45,1.75),V(1.35,-1.4,1.6),V(1.5,-1.95,1.8)],4:[V(-.2,-.05,1.45),V(-.95,-.55,1.6),V(-1.2,-.95,1.8),V(-1.3,-1.1,2.1)],6:[V(.25,.0,1.5),V(1.1,-.4,1.8),V(1.7,-1.2,1.6),V(1.85,-1.7,1.8)]})[n]],.115,{seg:14});H.pins[n]=p.group}
   const plug=s.at();plug.group.userData.keep=true;H.plugs=plug.group;for(const n of [3,5]){plug.cyl(['plastic',{color:'#f2f0ea'}],.15,.4,H.cav[n][0],H.cav[n][1],.6,{axis:'z',bevel:.04})}
   const card=s.part('wireList',3.35,.1,-.5,[0,-.3,0]);card.group.userData.keep=true;H.card=card.group;card.box(['paper',{color:'#f4f1e6'}],2.7,3,.05,0,0,0,{r:.02});card.box('steel',.1,1.6,.1,0,-1.7,-.1,{r:.02});card.box('steel',1.4,.1,.8,0,-1.72,0,{r:.03});
   const rows=[['Red','red','P1-1','P2-4'],['Black','black','P1-2','P2-1'],['White','white','P1-3','P2-6'],['Blue','blue','P1-4','P2-2'],['Yellow','yellow','P1-5','J3-1'],['Green','green','P1-6','J3-2']];H.rows=rows;
   card.print(Rig.print(900,1000,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'WIRE LIST, HARNESS W1',50,80,56,'#16212b',{w:800});text(g,'WIRE',50,180,38,'#5b6770');text(g,'FROM',440,180,38,'#5b6770');text(g,'TO',690,180,38,'#5b6770');rows.forEach(([n,c,a,b],i)=>{const y=270+i*105;g.fillStyle='#cfcab9';g.fillRect(50,y+50,800,3);g.fillStyle='#16212b';g.fillRect(48,y-27,54,54);g.fillStyle=WIRE[c];g.fillRect(52,y-23,46,46);text(g,n,125,y+3,52);text(g,a,440,y+3,56);text(g,b,690,y+3,56,'#b5161c',{w:800})});text(g,'All 22 AWG. P2 cavities 3 and 5: plug',50,940,36,'#5b6770')}),2.56,2.84,0,0,.03);
   // the wire the student carries: its contact points into the picture, its insulated tail hangs back over the bench
   const t=s.part('loose');t.group.userData.keep=true;const w=t.at(0,0,0,[0,PI/2,0]);w.group.scale.setScalar(.42);fitted(w,'red',{crimp:1,len:.6});t.wire(INS('red'),[V(0,0,.3),V(0,0,.9),V(.1,-.25,1.6),V(.5,-1.1,2.2)],.115,{seg:14});H.loose=t.group;
   // the push tester, for the mating side
   const pt=s.part('pusher');pt.group.userData.keep=true;H.pusher=pt.group;pt.cyl(['aluminum',{color:'#d8dde0'}],.22,1.9,0,0,-1.35,{axis:'z',bevel:.05,seg:40});pt.cyl(['rubber',{color:'#2a3238'}],.25,.9,0,0,-1.6,{axis:'z',bevel:.05,seg:40});pt.cyl('steel',.09,.5,0,0,-.2,{axis:'z',bevel:.02})}

  { // the form board
   const s=station('boardSet',0,0,0),bd=s.part('formBoard');bd.box(['wood',{axis:'x',color:'#c7a06a'}],11.6,.16,5,0,.08,0,{r:.03});
   bd.print(Rig.print(2320,1000,(g,w,h)=>{g.clearRect(0,0,w,h);const X=x=>(x+5.8)*200,Y=z=>(z+2.5)*200;g.strokeStyle='#24343f';g.lineWidth=5;g.setLineDash([26,14]);g.beginPath();g.moveTo(X(-4.3),Y(-.5));g.lineTo(X(4.3),Y(-.5));g.moveTo(X(.6),Y(-.5));g.bezierCurveTo(X(1.7),Y(-.5),X(1.6),Y(1.5),X(3.1),Y(1.5));g.stroke();g.setLineDash([]);text(g,'HARNESS W1',X(-1.9),Y(1.5),62,'#24343f',{w:800});text(g,'FORM BOARD, FULL SIZE',X(-1.9),Y(1.8),36,'#24343f');text(g,'P1',X(-4.9),Y(-1.75),60,'#24343f',{w:800});text(g,'P2',X(4.6),Y(-1.75),60,'#24343f',{w:800});text(g,'J3',X(4.45),Y(1.55),60,'#24343f',{w:800})},{transparent:true}),11.6,5,0,.163,0,[-PI/2,0,0]);
   const pegs=[[-3.6],[-2.2],[-.8],[.25],[2],[3.4]].flatMap(([x])=>[[x,-.72],[x,-.28]]).concat([[1.28,.1],[1.72,-.05],[1.95,1.62],[2.6,1.28]]);for(const [x,z] of pegs){bd.cyl('steel',.035,.62,x,.44,z,{seg:10,bevel:.01})}
   const Yb=.4,r=.034,E=['white','red','black','blue','yellow','green'],trunk=new T.CatmullRomCurve3([V(-4.35,Yb,-.5),V(0,Yb,-.5),V(4.35,Yb,-.5)]),branch=new T.CatmullRomCurve3([V(-4.35,Yb,-.5),V(-1,Yb,-.5),V(.3,Yb,-.5),V(.85,Yb,-.36),V(1.35,Yb,.35),V(1.75,Yb,1.15),V(2.35,Yb,1.48),V(3.15,Yb,1.5)]),at=(c,x)=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;c.getPoint(m).x<x?a=m:b=m}return c.getPoint(a)};
   const bun=s.part('bundle');E.forEach((c,i)=>{const side=i>3,cv=side?branch:trunk,x1=side?3.12:4.32,pts=[];for(let j=0;j<=150;j++){const x=mix(-4.32,x1,j/150),p=at(cv,x),t=smooth((x-.35)/.7),a0=i?(i-1)/5*2*PI:0,a1=side?(i-4)*PI:i*PI/2,q=mix(i?r*2.02:0,side?r:r*1.45,t),a=mix(a0,a1,t)+x*2*PI/1.8,end=side?smooth((x-2.6)/.5):Math.max(smooth((-3.7-x)/.6),smooth((x-3.7)/.6)),f=1+end*1.1;pts.push(V(p.x,p.y+Math.cos(a)*q*f,p.z+Math.sin(a)*q*f))}
    const w=(side?s.part('branch'+i):bun);w.wire(INS(c),pts,r,{seg:8,steps:150})});
   const plug=(n,x,z,dir)=>{const p=s.part(n,x,Yb,z,[0,dir>0?0:PI,0]);const a=['aluminum',{color:'#8b9a84',rough:.36}];p.cyl(a,.2,.3,.1,0,0,{axis:'x',bevel:.04});p.cyl(a,.3,.42,.42,0,0,{axis:'x',bevel:.03});p.cyl(a,.36,.2,.68,0,0,{axis:'x',bevel:.03});p.sleeve(a,.28,.3,.03,.9,0,0,{axis:'x',bevel:.01});for(let i=0;i<20;i++){const t=i/20*2*PI;p.box(a,.18,.025,.025,.68,Math.cos(t)*.36,Math.sin(t)*.36,{r:.005})}p.box(['wood',{color:'#a4794c'}],.5,.12,.5,.42,-.3,0,{r:.02});return p};plug('p1',-4.3,-.5,-1);plug('p2',4.3,-.5,1);plug('j3',3.1,1.5,1);
   /** A spot tie on the bundle. */
   const tie=(q,rr)=>{for(const d of [-.022,.022])q.ring(TAPE,rr,.02,d,0,0,{axis:'x',thin:8,seg:26});q.ball(TAPE,.045,0,rr+.03,0,{seg:14});for(const z of [-1,1])q.wire(TAPE,[V(0,rr+.03,0),V(z*.03,rr+.05,z*.08),V(z*.03,rr+.03,z*.13)],.016,{seg:6})};
   H.ties=[];for(let i=0;i<9;i++){const q=s.part('tie'+i,0,Yb,-.5);q.group.userData.keep=true;tie(q,.112);H.ties.push(q.group)}
   /** Ties from the first one, 1.2 inches behind P1, up to the breakout. */
   H.space=v=>{H.ties.forEach((t,i)=>{const x=-3.1+i*v;t.visible=x<=.02;t.position.x=x});H.gapNow=v;Rig.current?.rig.shade()};
   const more=(n,x,on,rr)=>{const p=at(on,x),p2=at(on,x+.03),q=s.part(n,p.x,p.y,p.z,[0,-Math.atan2(p2.z-p.z,p2.x-p.x),0]);q.group.userData.keep=true;tie(q,rr);return q.group};
   H.end={before:more('tieBefore',.3,trunk,.112),after:more('tieAfter',1.12,trunk,.095),side:more('tieBranch',1.2,branch,.078)};H.rest=[[1.8,trunk,.095],[2.5,trunk,.095],[3.15,trunk,.095],[2.3,branch,.078]].map(([x,c,rr],i)=>more('tieRest'+i,x,c,rr));
   const t=s.part('spareTie');t.group.userData.keep=true;tie(t,.112);H.spare=t.group;H.spots={before:V(.3,TOP+.04+Yb,-.5),middle:V(-1.6,TOP+.04+Yb,-.5),plug:V(-4,TOP+.04+Yb,-.5)};
   const lab=s.part('label',-1.55,Yb,-.5);lab.cyl(['plastic',{color:'#f3f1ea'}],.125,.62,0,0,0,{axis:'x',seg:28,bevel:.01});lab.print(Rig.print(300,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'W1',w/2,h/2+3,74,'#16212b',{a:'center',w:800})},{transparent:true}),.5,.15,0,.128,0,[-PI/2,0,0]);lab.group.userData.keep=true;H.label=lab.group}

  { // three stages of one knot
   const s=station('knotsSet',0,.85,0),R=.52,t=.06;
   /** Lacing tape is flat and woven: three thin cords side by side. */
   const tape=(q,pts,steps)=>{for(const d of [-.05,0,.05])q.tube(TAPE,pts.map(p=>V(p.x+d,p.y,p.z)),.034,{soft:true,seg:8,steps})};
   const wrap=(q,o)=>{const pts=[],w=.16,P=(a,x,r)=>V(x,Math.cos(a)*r,Math.sin(a)*r),r=R+t*.9;pts.push(V(.1,r+.02,o.tail?-1.5:-.6),V(.09,r+.05,-.3));for(let a=0;a<=4*PI+.001;a+=PI/14){const u=a<1.2?mix(.06,-w,smooth(a/1.2)):a<2*PI-.7?-w:a<2*PI+.7?mix(-w,w,smooth((a-2*PI+.7)/1.4)):a<4*PI-1.2?w:mix(w,-.06,smooth((a-4*PI+1.2)/1.2)),up=t*1.9*Math.exp(-(((a-2*PI)/.42)**2));pts.push(P(a,u,r+up))}pts.push(V(-.09,r+.05,.3),V(-.1,r+.02-(o.tail?.12:0),o.tail?1.5:.6));tape(q,pts,170)};
   const reef=(q,cut)=>{const y=R+t*3.4,l=cut?.42:1.35;for(const d of [1,-1])tape(q,[V(-.13,y-.06,d*l),V(-.13,y,d*.34),V(-.14,y+d*.07,d*.1),V(-.13,y-d*.06,-d*.12),V(0,y+.02,-d*.25),V(.13,y-d*.06,-d*.12),V(.14,y+d*.07,d*.1),V(.13,y,d*.34),V(.13,y-.06,d*l)],80)};
   [['knotSquare',-2.9],['knotTrim',0],['knotClove',2.9]].forEach(([n,x])=>{const q=s.part(n,x,0,0),cs=['white','red','black','blue','yellow','green'];cs.forEach((c,i)=>{const pts=[];for(let j=0;j<=40;j++){const u=mix(-1.25,1.25,j/40),a=(i-1)/5*2*PI+u*.55,d=i?.345:0;pts.push(V(u,Math.cos(a)*d,Math.sin(a)*d))}q.wire(INS(c),pts,.17,{seg:16,steps:40})});
    wrap(q,{tail:n==='knotClove'});if(n!=='knotClove')reef(q,n==='knotTrim');for(const e of [-1,1])q.box(['aluminum',{color:'#9aa6ad'}],.14,.5,.9,e*1.05,-.62,0,{r:.03})})}

  { // the harness tester
   const s=station('testSet',0,0,-.4),b=s.part('tester',-.2,0,-.6);b.box(['powder',{color:'#d9dcd6'}],5.6,2.9,1.5,0,1.45,0,{r:.12});b.box(['powder',{color:'#2c3a44'}],5.3,2.6,.06,0,1.47,.75,{r:.05});b.box(['rubber',{color:'#16191c'}],5.7,.12,1.6,0,.06,0,{r:.04});
   const face=live(1100,560,(g,w,h,q)=>{g.fillStyle='#0c1a22';g.fillRect(0,0,w,h);text(g,q.t||'HARNESS W1',40,54,44,'#8fd6ea',{w:800});if(q.table){q.table.forEach(([a,b,c,ok],i)=>{const y=135+i*68;text(g,a,40,y,46,'#e8f2f5');text(g,'to '+b,420,y,46,'#e8f2f5');text(g,'found '+c,690,y,46,ok===undefined?'#e8f2f5':ok?'#7eeab0':'#ff9a86');})}else (q.l||['Ready.']).forEach((x,i)=>text(g,x,40,160+i*84,58,i?'#cfe0e6':'#ffffff',{w:i?600:800}))},{glow:.6});H.screen=v=>face.set(v||{});
   const sc=s.part('screen',-.95,1.75,.19);sc.box('plastic',3.3,1.76,.05,0,0,0,{r:.05});sc.print(face.m,3.12,1.59,0,0,.03);
   H.btn={};[['btnCont','CONTINUITY','#4aa96c'],['btnDwv','HIGH VOLTAGE','#d24638'],['btnIr','INSULATION','#e0b13a']].forEach(([n,l,c],i)=>{const p=s.part(n,1.62,2.32-i*.62,.19);p.group.userData.keep=true;p.box('plastic',1.42,.5,.06,0,0,0,{r:.05});const cap=p.at(-.45,0,.07);cap.group.userData.keep=true;cap.cyl(['gloss',{color:c}],.16,.12,0,0,0,{axis:'z',bevel:.03,seg:40});H.btn[n]=cap.group;p.print(Rig.print(420,120,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,l,8,h/2+3,50,'#eef3f5',{w:800})},{transparent:true}),.9,.26,.22,0,.035)});
   const adp=(x,n)=>{const p=s.part(n,x,.52,.2);for(const [r,l,z] of [[.26,.3,.06],[.32,.24,.26],[.2,.24,.46]])p.cyl(['aluminum',{color:'#8b9a84'}],r,l,0,0,z,{axis:'z',bevel:.03,seg:48})};adp(-2.1,'adapter1');adp(-.2,'adapter2');adp(1.6,'adapter3');
   const cable=s.part('underTest'),run=(cs,p,sp)=>cs.forEach((c,i)=>{const cv=new T.CatmullRomCurve3(p),pts=[];for(let j=0;j<=60;j++){const u=j/60,q=cv.getPoint(u),a=i/cs.length*2*PI+u*sp;pts.push(V(q.x+Math.cos(a)*.06,q.y+Math.sin(a)*.06,q.z))}cable.wire(INS(c),pts,.045,{seg:8,steps:70})});
   run(['red','black','white','blue'],[V(-2.1,.52,.7),V(-2.05,.4,1.3),V(-1.6,.12,1.9),V(-.7,.12,1.95),V(-.25,.36,1.35),V(-.2,.52,.7)],9);run(['yellow','green'],[V(-2.1,.52,.7),V(-2,.36,1.4),V(-1.4,.12,2.15),V(.4,.12,2.2),V(1.5,.36,1.4),V(1.6,.52,.7)],14)}
 },{scale:1});
 H.group=out;
 /** Where a cavity is in the room, and how far out the contact waits before it goes in. */
 H.hole=(n,z=.85)=>V(H.cav[n][0],TOP+1.79+H.cav[n][1],z);
 /** Things the student carries lie loose in the room, because hands.js moves them in the room's own feet. */
 H.attach=rig=>{for(const o of [H.loose,H.spare])rig.world.attach(o)};
 /** Bring one station out and put the rest away. how: what a step wants different from the way the station usually stands. */
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.at=name;
  H.done=!!o.done;H.squeeze(o.squeeze??0);H.strip(o.strip??.1);H.pull(0);H.force(0);
  for(const n in H.pins){H.pins[n].visible=(o.pins||[1,2,4,6]).includes(+n);H.pins[n].position.z=0}H.plugs.visible=!!o.plugs;H.loose.visible=!!o.loose;if(o.loose){H.loose.position.set(-2.1,TOP+1.75,1.5);H.loose.rotation.y=-.8};H.pusher.visible=!!o.push;H.card.visible=!o.push;if(o.push)H.pusher.position.set(H.cav[4][0],H.cav[4][1],-1.75);
  H.space(o.space??.68);if(o.noTies)for(const t of H.ties)t.visible=false;H.end.before.visible=o.before!==false;H.end.after.visible=H.end.side.visible=o.after!==false;for(const t of H.rest)t.visible=o.rest!==false;H.spare.visible=!!o.spare;if(o.spare)H.spare.position.set(-.9,TOP+.44,1.1);H.label.visible=!!o.label;
  H.screen(o.screen);for(const n in H.btn)H.btn[n].position.z=.07;Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 bench:['Bench','A clean mat. Loose strands and dust cause faults.'],contactCut:['Contact','A machined pin. Here a quarter is cut away so you can see in.'],wireEnd:['Wire end','Stranded wire with its insulation stripped back.'],
 wireNick:['Wire 1','Two strands were cut when it was stripped.'],wireGood:['Wire 2','Every strand whole, a clean cut on the insulation.'],wireRagged:['Wire 3','Insulation whiskers hang over the bare strands.'],
 toolFrame:['Tool frame','It holds the indenters and the locator in line.'],indenters:['Indenters','Four steel points that press the barrel into the wire.'],handle:['Handle','One full squeeze is one crimp.'],ratchet:['Ratchet','It will not let the tool open before the stroke is complete.'],locator:['Locator','It holds the contact at the right depth.'],seal:['Seal','It shows that nobody has changed the setting.'],selector:['Selector','The setting for this contact and this wire size.'],
 crimpA:['Crimp A','Look in the inspection hole.'],crimpB:['Crimp B','Look at the bare wire behind the barrel.'],crimpC:['Crimp C','Look at the hole, the gap and the indents.'],crimpD:['Crimp D','Look at where the indents are.'],
 puller:['Pull tester','It pulls a sample crimp apart at a slow, steady speed.'],slide:['Moving jaw','It grips the wire.'],sample:['Sample contact','Made with the same tool, contact and wire as the job.'],sampleWire:['Sample wire','22 AWG.'],forceGauge:['Force reading','The highest pull so far.'],
 shell:['Connector shell','The metal body of P2.'],grommet:['Grommet','Rubber that seals around each wire.'],cav1:['Cavity 1','Black goes here.'],cav2:['Cavity 2','Blue goes here.'],cav3:['Cavity 3','Not used. It gets a plug.'],cav4:['Cavity 4','Red goes here.'],cav5:['Cavity 5','Not used. It gets a plug.'],cav6:['Cavity 6','White goes here.'],pin1:['Black wire','In cavity 1.'],pin2:['Blue wire','In cavity 2.'],pin4:['Red wire','In cavity 4.'],pin6:['White wire','In cavity 6.'],wireList:['Wire list','Where each wire starts and ends.'],loose:['Red wire','Crimped and ready to go in.'],pusher:['Push tester','A spring tool that pushes with a set force.'],
 formBoard:['Form board','A full-size drawing. The harness takes its shape here.'],bundle:['Trunk','The main run of wires.'],branch4:['Breakout','Yellow and green leave the trunk here for J3.'],branch5:['Breakout','Yellow and green leave the trunk here for J3.'],p1:['Connector P1','All six wires start here.'],p2:['Connector P2','Four wires end here.'],j3:['Connector J3','The branch ends here.'],tieBefore:['Tie before the breakout','It takes the strain where wires leave.'],tieAfter:['Tie after the breakout','It closes the trunk again.'],tieBranch:['First tie on the branch','It holds the two branch wires together.'],spareTie:['Spot tie','Lacing tape, knotted and trimmed.'],label:['Label','The harness carries its number for life.'],
 knotClove:['Clove hitch','Two turns, crossed over themselves. It grips the bundle.'],knotSquare:['Square knot','It locks the clove hitch.'],knotTrim:['Trimmed tie','Both ends cut short.'],
 tester:['Harness tester','It checks every wire against the wire list.'],screen:['Screen','What the tester found.'],btnCont:['Continuity','Does each wire go where the list says?'],btnDwv:['High voltage','Does the insulation hold?'],btnIr:['Insulation resistance','How well does the insulation block current?'],adapter1:['P1 adapter','A mating connector, so no probe touches a pin.'],adapter2:['P2 adapter','A mating connector, so no probe touches a pin.'],adapter3:['J3 adapter','A mating connector, so no probe touches a pin.'],underTest:['Harness W1','Finished and on test.']});
for(let i=0;i<9;i++)Rig.PARTS['tie'+i]=['Spot tie','Lacing tape around the bundle.'];for(let i=0;i<4;i++)Rig.PARTS['tieRest'+i]=['Spot tie','Lacing tape around the bundle.'];
})();
