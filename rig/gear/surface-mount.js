/* The surface-mount bench: everything the lesson "Surface mount and rework" picks up, prints, places, solders and takes off again.
   Rig.Gear['surface-mount']() gives back {group, scene(name,how)} and the moving pieces. It borrows the iron and the solder shapes from rig/gear/soldering.js, so load that first.

   In the close-up stations 1 unit is 0.05 inch before the station's own scale. The chip is an SO-8: 8 leads, 0.050 inch apart.
     parts    five kinds of parts, to tell apart
     jar      solder paste from the refrigerator
     ic       the board with the SO-8, its stencil, paste, iron and hot air
     chips    three chip parts, placed on paste
     tomb     one chip part that stands up
     leads    four leads to judge
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,{TOP,TIN,smooth,skinOf,text,live,bench,stations}=Rig.Kit,{SOLDER,DULL,COPPER,MASK,FR4,DARK,ALU,BLUE,DS,iron}=Rig.Solder,G=Rig.Gear||(Rig.Gear={});
/** NASA-STD-8739.2: 8.7-4g, 8.6 and 12.6-1. Shares of the part or of the window. */
const FACTS={side:.25,lift:.01,chipFillet:.5};
const PASTE=['lead',{color:'#a4aaae',metal:.35,rough:.8,grain:[34,.6,.15,.25],side:DS}],EPOXY=['plastic',{color:'#24272b',rough:.62}],PADM=['copper',{color:'#d9d5cc',rough:.32,dirt:[0,0,0,0]}],WHITE=['plastic',{color:'#ece8dd',rough:.5}];
/** One gull-wing lead. Body side at x=0, it runs out along +x, its foot rests on y=0. */
const LEAD=[[0,.63],[.24,.63,.1],[.42,.16,.05],[.86,.16,.02],[.86,0,.02],[.3,0,.1],[.12,.47,.05],[0,.47]];
const lead=(k,x=0,y=0,z=0,rot)=>k.at(x,y,z,rot).plate(TIN,LEAD,.33,0,0,0,{bevel:.02});
/** Solder around a foot. heel, toe and side: how high it climbs there. */
const foot=(o={})=>{const {heel=.36,toe=.1,side=.11,out=1}=o;return skinOf(9,56,(u,v)=>{const a=v*2*PI,c=Math.cos(a),s=Math.sin(a),pw=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n),back=c<0?1:0,ix=.6+pw(c,.35)*(back?.3:.27),iz=pw(s,.35)*.165,ox=.6+pw(c,.35)*(back?.3+.36*out:.27+.2*out),oz=pw(s,.35)*(.165+.085*out),k=Math.max(0,-c),h=mix(side,c>0?toe:heel,Math.pow(Math.abs(c),3)),w=u;return[mix(ix-(back?.1*h*k:0),ox,w),.012+h*Math.pow(1-w,2.1),mix(iz,oz,w)]})};
/** A chip part: a ceramic body with a metal cap on each end. */
function chip(k,kind,o={}){const L=o.l??1.6,W=o.w??1,H=o.h??.5;k.box(kind==='R'?['plastic',{color:'#e9e6df',rough:.5}]:['plastic',{color:'#b98c5c',rough:.55}],L-.1,H-.03,W-.03,0,H/2,0,{r:.05});for(const s of [-1,1])k.box(TIN,.3,H,W,s*(L/2-.15),H/2,0,{r:.07});
 if(kind==='R'){k.box(['gloss',{color:'#14171a'}],L-.62,.03,W-.08,0,H,0,{r:.012});k.print(Rig.print(300,200,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,o.mark||'103',w/2,h/2+6,130,'#f3f1ea',{a:'center',w:800})},{transparent:true}),.86,.57,0,H+.017,0,[-PI/2,0,0])}return k}
/** Solder at one end of a chip: hollow, from the pad up the cap. h: how high. */
const endFillet=(W,h,run=.42)=>{const s=new T.Shape();s.moveTo(-.02,0);s.lineTo(run,0);for(let i=0;i<=12;i++){const u=1-i/12;s.lineTo(run*u,.012+h*Math.pow(1-u,2.2))}s.lineTo(-.02,h);const g=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:false});g.translate(0,0,-W/2);g.computeVertexNormals();return g};
/** Solder all around the foot of a chip that stands on its end. */
const skirt=()=>skinOf(9,64,(u,v)=>{const a=v*2*PI,pw=x=>Math.sign(x)*Math.pow(Math.abs(x),.3),c=pw(Math.cos(a)),s=pw(Math.sin(a));return[mix(c*.29,c*.42,u),.012+.34*Math.pow(1-u,2.3),mix(s*.49,s*.54,u)]});
/** A flat drop of solder on a bare pad. */
const drop=(a,b,h)=>skinOf(10,40,(u,v)=>{const t=v*2*PI,r=Math.sin(u*PI/2),pw=x=>Math.sign(x)*Math.pow(Math.abs(x),.6);return[pw(Math.cos(t))*r*a,.01+Math.cos(u*PI/2)*h,pw(Math.sin(t))*r*b]});
const swab=(w,h,f)=>Rig.print(w,h,f,{transparent:true});

G['surface-mount']=()=>{
 const S={},H={S,turnNow:0,off:.008,tiltNow:0,melted:0,shift:0};
 const out=Rig.gear((k,part)=>{bench(part);const st=stations(part,S);
 const board=(q,w,d,x=0,z=0)=>{q.box(FR4,w,.62,d,x,-.33,z,{r:.05});q.box(MASK,w-.04,.03,d-.04,x,-.012,z,{r:.01})};
 const tag=(q,s,x,y,z,w=.5)=>q.print(Rig.print(128,128,(g,W,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,W,h);text(g,s,W/2,h/2+6,92,'#16212b',{a:'center'})}),w,w,x,y,z,[-PI/2,0,0]);
 const so8=(k,pins=true)=>{k.box(EPOXY,3.08,.52,3.9,0,.43,0,{r:.07});k.box(EPOXY,2.94,.5,3.76,0,.86,0,{r:.1});k.cyl(['plastic',{color:'#0b0c0d'}],.2,.02,-1.05,1.105,-1.45,{bevel:.004,seg:32});k.print(swab(420,520,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e9ece9';g.beginPath();g.arc(46.7,38.2,21,0,7);g.fill();text(g,'H5-08',w/2+20,h*.42,86,'#d7dcd9',{a:'center'});text(g,'TRAINING',w/2+20,h*.6,50,'#aab2ae',{a:'center'})}),2.7,3.4,0,1.121,0,[-PI/2,0,0]);
  if(pins)for(let i=0;i<4;i++){lead(k,1.52,0,(i-1.5));lead(k,-1.52,0,(i-1.5),[0,PI,0])}return k};

 { // five parts on a white mat
  const s=st('partsSet',1.0,.02,.1);s.box(['plastic',{color:'#d6d3c8',rough:.7}],6.4,.06,4,0,.03,0,{r:.03});
  const a=s.part('partR',-2.1,.06,-1);a.group.scale.setScalar(.85);chip(a,'R');
  const b=s.part('partC',0,.06,-1);b.group.scale.setScalar(.85);chip(b,'C',{h:.72});
  const c=s.part('partD',2.1,.06,-1);c.box(['plastic',{color:'#1c1f22',rough:.5}],1.5,.75,.95,0,.42,0,{r:.1});for(const x of [-.86,.86])c.box(TIN,.4,.1,.55,x,.05,0,{r:.03});for(const x of [-.77,.77])c.box(TIN,.08,.36,.5,x,.22,0,{r:.03});c.box(['plastic',{color:'#e8ebea',rough:.5}],.2,.02,.9,-.5,.8,0,{r:.006});
  const d=s.part('partT',-1.35,.06,.95);d.box(['plastic',{color:'#d79a35',rough:.5}],1.7,.95,1.05,0,.52,0,{r:.08});for(const x of [-.86,.86])d.box(TIN,.08,.5,.7,x,.26,0,{r:.03});d.box(['plastic',{color:'#6d3d16'}],.24,.02,1.0,-.6,.998,0,{r:.006});d.print(swab(300,200,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'10',w/2,h*.34,86,'#3b2208',{a:'center',w:800});text(g,'25 V',w/2,h*.75,66,'#3b2208',{a:'center'})}),.95,.63,.2,1.0,0,[-PI/2,0,0]);
  const e=s.part('partU',1.5,.06,.95,[0,-PI/2,0]);e.group.scale.setScalar(.5);so8(e);
  const tw=s.part('tweezers',1.0,.2,2.4,[0,.1,0]);for(const z of [-1,1]){tw.plate('stainless',[[-2.2,-.05],[-2.2,.05,.03],[-1.2,.13,.3],[.6,.1,.3],[2,.015],[2,-.015],[.6,-.1,.3],[-1.2,-.13,.3]],.05,0,0,z*.1,{rot:[PI/2+z*.03,0,z*.0],bevel:.014})}tw.box('stainless',.4,.12,.26,-2.1,0,0,{r:.04})}

 { // the jar of paste
  const s=st('jarSet',1.0,0,.1),j=s.part('pasteJar',0,0,0);j.lathe(['plastic',{color:'#dfe5e2',rough:.4}],[[0,1.9],[1.02,1.9,.06],[1.06,0,.1],[0,0]],0,0,0,{seg:64});j.lathe(['plastic',{color:'#1f5f8f',rough:.4}],[[0,2.42],[1.1,2.42,.08],[1.14,1.8,.04],[0,1.8]],0,0,0,{seg:64});for(let i=0;i<48;i++){const a=i/48*2*PI;j.box(['plastic',{color:'#1f5f8f',rough:.4}],.03,.48,.05,Math.cos(a)*1.13,2.08,Math.sin(a)*1.13,{r:.01,rot:[0,-a,0]})}
  const lab=new T.CylinderGeometry(1.066,1.072,1.2,48,1,true,-1.05,2.1),m=new T.MeshStandardMaterial({map:null,roughness:.6});const cv=Rig.print(900,520,(g,w,h)=>{g.fillStyle='#f6f4ec';g.fillRect(0,0,w,h);g.fillStyle='#b5262a';g.fillRect(0,0,w,86);text(g,'SOLDER PASTE',w/2,46,58,'#fff',{a:'center',w:800});text(g,'Sn63 / Pb37   500 g',w/2,150,50,'#16212b',{a:'center'});text(g,'KEEP COLD. OPEN WARM.',w/2,236,48,'#16212b',{a:'center',w:800});text(g,'Contains lead',w/2,316,44,'#b5262a',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,452,34,'#5b6770',{a:'center'})});j.add(lab,cv,0,.95,0);
  const dew=j.at();dew.group.userData.keep=true;H.dew=dew.group;const r=Rig.rng(6),l=[];for(let i=0;i<260;i++){const a=r()*2*PI,y=.1+r()*2.2,R=y>1.8?1.13:1.07,z=.014+.022*r();l.push([Math.cos(a)*R,y,Math.sin(a)*R,0,-a,0,z*.6,z,z])}dew.many(['lens',{color:'#eaf6ff',clear:.4}],new T.SphereGeometry(1,8,6),l);
  const t=s.part('thermoCard',2.35,1.15,-.1,[0,-.25,0]);t.box('plastic',1.6,2.1,.2,0,0,0,{r:.08});t.box('plastic',1.1,.12,.9,0,-1.08,0,{r:.04});const f=live(420,560,(g,w,h,q)=>{g.fillStyle='#e7eee9';g.fillRect(0,0,w,h);text(g,'JAR',30,50,44,'#51605a');text(g,(q.jar??41)+' °F',w-26,140,112,'#16212b',{a:'right',w:800});g.fillStyle='#9fb0a8';g.fillRect(24,h/2-3,w-48,5);text(g,'ROOM',30,h/2+50,44,'#51605a');text(g,'72 °F',w-26,h/2+144,112,'#16212b',{a:'right',w:800})},{glow:.2});t.print(f.m,1.36,1.81,0,0,.105);H.jarTemp=v=>f.set({jar:v})}

 { // the SO-8 and its board
  const s=st('icSet',1.25,.6,-.1),q=s.at();q.group.scale.setScalar(.78);H.q=q.group;q.group.userData.keep=true;const bd=q.part('smtBoard');board(bd,9.4,6.6,.4);
  bd.print(swab(1880,1320,(g,w,h)=>{g.clearRect(0,0,w,h);const X=x=>(x+4.3)*200,Y=z=>(z+3.3)*200;g.strokeStyle='#f2f5ee';g.lineWidth=9;g.strokeRect(X(-1.35),Y(-2.05),540,820);g.fillStyle='#f2f5ee';g.beginPath();g.arc(X(-3.1),Y(-1.5),24,0,7);g.fill();text(g,'1',X(-3.55),Y(-1.5),76,'#f2f5ee',{a:'center',w:800});text(g,'U1',X(-.35),Y(-2.55),88,'#f2f5ee',{w:800});text(g,'C2',X(3.55),Y(-2.5),70,'#f2f5ee',{w:800});text(g,'R4',X(3.55),Y(.1),70,'#f2f5ee',{w:800});text(g,'TRAINING BOARD H5-220',X(-3.9),Y(2.55),50,'#dcebdf');text(g,'Designed by J. A. Orcutt',X(-3.9),Y(2.9),44,'#dcebdf')}),9.4,6.6,.4,.006,0,[-PI/2,0,0]);
  const P=[];for(let i=0;i<8;i++){const right=i>3,z=right?1.5-(i-4):i-1.5;P.push([right?1:-1,z])}H.P=P;
  const pads=q.at();P.forEach(([d,z],i)=>{const p=q.part('land'+(i+1),d*2.17,0,z);p.group.userData.keep=true;p.box(PADM,1.22,.03,.52,0,.012,0,{r:.01});(H.land=H.land||[]).push(p.group)});
  for(const z of [-1.6,1.4])for(const x of [3.35,4.75])q.box(PADM,.7,.03,1.1,x,.012,z,{r:.01});
  const n1=q.part('nearC',4.05,.03,-1.6),n2=q.part('nearR',4.05,.03,1.4);chip(n1,'C',{h:.7});chip(n2,'R');H.nm=new T.MeshStandardMaterial({color:'#cfd4d8',metalness:.95,roughness:.25,side:DS});H.near2=[n1.group,n2.group];for(const n of H.near2)n.userData.keep=true;for(const n of [n1,n2])for(const d of [-1,1]){const f=n.add(endFillet(1,.42),H.nm,d*.79,-.02,0);if(d<0)f.rotation.y=PI;f.userData.keep=true}
  // solder at each lead, its own color so it can melt
  H.pm=P.map(()=>new T.MeshStandardMaterial({color:'#d5dadd',metalness:.95,roughness:.24,side:DS}));H.joint=P.map(([d,z],i)=>{const g=q.part('pin'+(i+1),d*1.52,.02,z,[0,d>0?0:PI,0]);g.group.userData.keep=true;const f=g.add(foot(),H.pm[i]);f.userData.keep=true;return g.group});
  const old=H.old=P.map(([d,z],i)=>{const g=q.at(d*2.17,.02,z);g.group.userData.keep=true;g.add(skinOf(10,28,(u,v)=>{const a=v*2*PI,r=Math.sin(u*PI/2);return[Math.cos(a)*r*(.5-.05*((i*3)%4)),.01+Math.cos(u*PI/2)*(.12+.03*((i*5)%3)),Math.sin(a)*r*.23]}),SOLDER);return g.group});
  const br=q.part('leadBridge',2.2,.02,0);br.group.userData.keep=true;H.leadBridge=br.group;br.add(skinOf(22,20,(u,v)=>{const z=mix(-.62,.62,u),e=Math.abs(z)/.62,a=v*PI;return[Math.cos(a)*(.32*(1-Math.pow(e,4))+.05),Math.sin(a)*(.2+.06*e)+.0,z]}),SOLDER);
  const fx=q.at(2.2,.03,0);fx.group.userData.keep=true;H.gel=fx.group;fx.add(skinOf(30,16,(u,v)=>{const z=mix(-2,2,u),a=v*PI,e=1-Math.pow(Math.abs(z)/2,8);return[Math.cos(a)*(.62+.06*Math.sin(z*5))*e,Math.sin(a)*(.2+.03*Math.sin(z*7))*e,z]}),['smoked',{color:'#e0a63a',clear:.42,side:DS}]);
  const pt=q.at();pt.group.userData.keep=true;H.paste=pt.group;for(const [d,z] of P)pt.box(PASTE,1.1,.13,.44,d*2.17,.09,z,{r:.035});
  const ic=q.part('theIC',0,.03,0);ic.group.userData.keep=true;H.ic=ic.group;so8(ic);
  const vp=ic.at(.35,1.12,.3);vp.group.userData.keep=true;H.pen=vp.group;vp.lathe('rubber',[[0,.34],[.1,.34],[.14,.2],[.34,.02,.03],[.3,0],[0,.1]],0,0,0,{seg:36});vp.cyl('stainless',.06,1.3,0,.95,0,{seg:18});vp.cyl(BLUE,.2,2.6,0,2.85,0,{seg:30,bevel:.08});
  // stencil and blade
  const sc=q.part('stencil',0,.05,0);sc.group.userData.keep=true;H.stencil=sc.group;sc.plate(['stainless',{rough:.36}],[[-3.7,-3.05,.1],[3.0,-3.05,.1],[3.0,3.05,.1],[-3.7,3.05,.1]],.05,0,.02,0,{rot:[-PI/2,0,0],bevel:.008,holes:P.map(([d,z])=>[[d*2.17-.56,-z-.23,.03],[d*2.17+.56,-z-.23,.03],[d*2.17+.56,-z+.23,.03],[d*2.17-.56,-z+.23,.03]])});sc.print(swab(600,100,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'STENCIL H5-220  0.005 in.',10,h/2,42,'#1d2a33')}),3,.5,-1.0,.048,2.6,[-PI/2,0,0]);
  const sq=q.part('squeegee',0,.08,-2.5);sq.group.userData.keep=true;H.squeegee=sq.group;const sb=sq.at(0,0,0,[-.5,0,0]);sb.box('steel',5.2,1.1,.05,0,.55,0,{r:.012});sb.box(ALU,5.5,.6,.3,0,1.25,0,{r:.08});sb.box(['wood',{color:'#a4794c',axis:'x'}],3.6,.7,.5,0,1.75,0,{r:.2});const roll=sq.part('pasteRoll',0,.12,.2);roll.cyl(PASTE,.2,4.6,0,.05,.05,{axis:'x',bevel:.1,seg:24});
  // the iron, the braid of flux, the hot air pencil
  const it=q.part('dragIron');it.group.userData.keep=true;H.drag=it.group;const di=iron(it,{w:.8,r:.46,thin:.16});di.tip('bright');H.dragTip=di;
  const ha=q.part('hotAir');ha.group.userData.keep=true;H.air=ha.group;const h2=ha.at(0,0,0,[0,.35,-.62]);h2.sleeve('stainless',.62,1.5,.07,0,.75,0,{seg:40});h2.lathe('stainless',[[.62,1.5],[.9,2.3,.2],[.9,3.2,.1],[.8,3.2]],0,0,0,{seg:44});h2.lathe(BLUE,[[0,6.8],[.9,6.8,.2],[1.05,5.2,.3],[1.05,3.6,.2],[.85,3.2],[0,3.2]],0,0,0,{seg:44});h2.lathe(DARK,[[0,7.6],[.35,7.6,.1],[.5,6.8],[0,6.8]],0,0,0,{seg:28});
  const gl=ha.at();gl.group.userData.keep=true;H.wind=gl.group;for(let i=0;i<5;i++){const a=i/5*2*PI;gl.tube(['lens',{color:'#ffd9b8',clear:.1}],[V(Math.cos(a)*.3,.1,Math.sin(a)*.3),V(Math.cos(a)*.5-.4,-.6,Math.sin(a)*.6),V(Math.cos(a)*1.1-.7,-1.2,Math.sin(a)*1.2)],d=>.07+.16*d,{soft:true,seg:10,steps:20})}
  const fp=s.part('gelFlux',-.1,-.56,3.0);fp.group.userData.keep=true;H.gelTool=fp.group;const f1=fp.at(0,.28,0,[0,.06,PI/2]);f1.cyl(['lens',{color:'#e8f0f2'}],.25,1.6,0,0,0,{seg:32,bevel:.04});f1.cyl(['smoked',{color:'#d99a2a'}],.21,1,0,-.2,0,{seg:28});f1.cyl(DARK,.07,1,0,1.3,0,{seg:16});f1.cyl(DARK,.32,.07,0,1.8,0,{seg:28});f1.cyl(DARK,.32,.08,0,.82,0,{seg:28});f1.cyl('stainless',.035,.6,0,-1.1,0,{seg:10,bevel:.003});f1.cyl(['plastic',{color:'#2f8a4b'}],.12,.24,0,-.88,0,{seg:20});
  const bw=s.part('tipWool',2.7,-.62,2.95);bw.group.userData.keep=true;H.wool=bw.group;bw.lathe('steel',[[0,.1],[.42,.1],[.47,.5,.04],[.55,.5,.06],[.5,0,.05],[0,0]],0,0,0,{seg:44});const r=Rig.rng(4);for(let i=0;i<30;i++){const pts=[];let a=r()*7,e=.12+r()*.26,y=.3+r()*.22;for(let j=0;j<7;j++){pts.push(V(Math.cos(a)*e,y+(r()-.5)*.12,Math.sin(a)*e));a+=.7+r()*.6;e=clamp(e+(r()-.5)*.16,.05,.4)}bw.tube('brass',pts,.016,{soft:true,seg:4,steps:24})}
  s.box(ALU,.3,.32,4,-2.7,-.44,0,{r:.05});s.box(ALU,.3,.32,4,3.2,-.44,0,{r:.05})}

 { // three placed chips
  const s=st('chipsSet',1.05,.45,.1),q=s.at();q.group.scale.setScalar(1.08);board(q,7.4,3.6);[['chipOne',.08,'0.004'],['chipTwo',.2,'0.010'],['chipThree',.42,'0.021']].forEach(([n,o,t],i)=>{const x=(i-1)*2.35;for(const d of [-1,1]){q.box(PADM,.72,.03,1,x+d*.72,.012,-.2,{r:.01});q.box(PASTE,.62,.12,.92,x+d*.72,.08,-.2,{r:.035})}const p=q.part(n,x,.1,-.2+o);chip(p,'R',{mark:['103','222','471'][i]});q.print(swab(300,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,['R1','R2','R3'][i],w/2,h/2,96,'#f2f5ee',{a:'center',w:800})}),.9,.45,x,.006,-1.25,[-PI/2,0,0]);
   const m=q.part('gauge'+i,x,.02,1.12);m.group.visible=true;m.print(swab(420,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'OVER '+t+' in.',w/2,h/2,42,'#ffe28a',{a:'center',w:800})}),1.95,.7,0,.004,0,[-PI/2,0,0])});
  q.print(swab(900,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'BOARD H5-221   Designed by J. A. Orcutt',w/2,h/2,38,'#dcebdf',{a:'center'})}),4.4,.44,0,.006,1.58,[-PI/2,0,0]);s.box(ALU,.3,.4,3,-3.4,-.55,0,{r:.05});s.box(ALU,.3,.4,3,3.4,-.55,0,{r:.05})}

 { // a chip that stands up
  const s=st('tombSet',1.15,.6,.1),q=s.at();q.group.scale.setScalar(1.6);board(q,4,2.6);for(const d of [-1,1])q.box(PADM,.86,.03,1.1,d*.8,.012,0,{r:.01});q.print(swab(700,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'BOARD H5-222   Designed by J. A. Orcutt',w/2,h/2,34,'#dcebdf',{a:'center'})}),3.4,.44,0,.006,1.05,[-PI/2,0,0]);
  const c=q.part('tombChip',-.8,.05,0);c.group.userData.keep=true;H.tomb=c.group;chip(c.at(.8,0,0),'C',{h:.6});const L=q.part('endLeft',-.8,.02,0),R=q.part('endRight',.8,.02,0);L.group.userData.keep=R.group.userData.keep=true;H.ends={};
  const melt=(g,d)=>{const a=g.at(),b=g.at();a.group.userData.keep=b.group.userData.keep=true;a.box(PASTE,.76,.12,1,0,.06,0,{r:.035});const up=b.at(),fl=b.at();up.group.userData.keep=fl.group.userData.keep=true;fl.group.visible=d<0;up.group.visible=d>0;if(d<0){const f=fl.add(endFillet(1.0,.5,.4),SOLDER,0,0,0);f.rotation.y=PI;up.add(skirt(),SOLDER)}else up.add(drop(.42,.53,.13),SOLDER);return{a:a.group,b:b.group,up:up.group,fl:fl.group}};H.ends.l=melt(L,-1);H.ends.r=melt(R,1);
  /** The chip turns up around its left end. t from 0 to 1. */
  H.stand=t=>{H.tomb.rotation.z=t*1.5;H.tomb.position.set(-.8+.3*t,.05+.02*t,0);H.ends.l.up.visible=t>.6;H.ends.l.fl.visible=t<=.6;Rig.current?.rig.shade()};H.meltEnd=(n,on)=>{H.ends[n].a.visible=!on;H.ends[n].b.visible=on;Rig.current?.rig.shade()};
  s.box(ALU,.3,.3,3,-2.9,-.5,0,{r:.05});s.box(ALU,.3,.3,3,2.9,-.5,0,{r:.05})}

 { // four leads to judge
  const s=st('leadsSet',1.15,.55,0),q=s.at();q.group.scale.setScalar(1.75);board(q,5,2.7,0,.15);q.box(EPOXY,4.7,.62,.9,0,.6,-1.05,{r:.08});q.print(swab(900,130,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'H5-08',w/2,h/2,80,'#d7dcd9',{a:'center'})}),3.2,.46,0,.915,-1.05,[-PI/2,0,0]);
  [['leadA',{},'off'],['leadB',{heel:.02,toe:.12,side:.08},'heel'],['leadC',{},'good'],['leadD',{},'up']].forEach(([n,o,kind],i)=>{const x=(i-1.5)*1.12;q.box(PADM,.52,.03,1.3,x,.012,.08,{r:.01});q.print(swab(120,120,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'ABCD'[i],w/2,h/2+5,100,'#f2f5ee',{a:'center',w:800})}),.36,.36,x,.006,1.1,[-PI/2,0,0]);
   const p=q.part(n,x,.03,-.62);if(kind==='off'){lead(p,.2,.01,0,[0,-PI/2,0]);const f=p.at(.2,0,0,[0,-PI/2,0]);f.group.scale.z=.8;f.add(foot({heel:.3,toe:.07,side:.07}),SOLDER,0,0,.06)}
   if(kind==='heel'){lead(p,0,.01,0,[0,-PI/2,0]);const f=p.at(0,0,0,[0,-PI/2,0]);f.add(skinOf(9,40,(u,v)=>{const a=v*2*PI,c=Math.cos(a),s=Math.sin(a),pw=x=>Math.sign(x)*Math.pow(Math.abs(x),.4);return[mix(.76+pw(c)*.1,.8+pw(c)*.28,u),.012+.12*Math.pow(1-u,2.1),mix(pw(s)*.165,pw(s)*.24,u)]}),SOLDER)}
   if(kind==='good'){lead(p,0,.01,0,[0,-PI/2,0]);p.at(0,0,0,[0,-PI/2,0]).add(foot(),SOLDER)}
   if(kind==='up'){const g=p.at(0,.0,0,[-.0,0,0]);lead(g,0,.3,0,[0,-PI/2,0]);p.at(0,0,.6).add(skinOf(10,30,(u,v)=>{const a=v*2*PI,r=Math.sin(u*PI/2);return[Math.cos(a)*r*.23,.01+Math.cos(u*PI/2)*.14,Math.sin(a)*r*.5]}),SOLDER)}});
  q.print(swab(900,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'BOARD H5-223   Designed by J. A. Orcutt',w/2,h/2,34,'#dcebdf',{a:'center'})}),3.6,.36,0,.006,1.38,[-PI/2,0,0]);s.box(ALU,.3,.3,4,-3.9,-.75,0,{r:.05});s.box(ALU,.3,.3,4,3.9,-.75,0,{r:.05})}
 },{scale:1});
 H.group=out;out.updateMatrixWorld(true);
 const shade=()=>Rig.current?.rig.shade(),BASE=new T.Color('#d5dadd'),HOT=new T.Color('#ff8420');
 /** Quarter turns of the IC, in degrees, counterclockwise from above. */
 H.turnIC=d=>{H.turnNow=d;H.ic.rotation.y=(d-360)*PI/180;shade()};
 /** Stencil: how far off, in inches. */
 H.slideStencil=v=>{H.off=v;H.stencil.position.x=v*20;shade()};
 /** Dragging along the right side, from pin 5 to pin 8. t from 0 to 1. */
 H.dragTo=t=>{const z=mix(1.75,-1.75,t);H.drag.position.set(2.62,.2,z);H.joint.forEach((g,i)=>{if(i>3)g.visible=z<=H.P[i][1]+.12||i===4});H.drag.visible=true;shade()};
 /** The whole board turns under the microscope. */
 H.tilt=d=>{H.tiltNow=d;H.q.rotation.x=(d-0)*PI/180;H.q.position.y=Math.sin(d*PI/180)*2.4;shade()};
 /** Seconds of hot air on this training board. */
 const order=[1,2,5,6,0,3,4,7];
 H.blow=v=>{H.sec=v;H.melted=0;order.forEach((p,i)=>{const m=clamp((v-(9+i*1.7))/2,0,1);if(m>=1)H.melted++;H.pm[p].color.copy(BASE).lerp(HOT,m*.85);H.pm[p].emissive.set('#ff6a08');H.pm[p].emissiveIntensity=m*.25});const n=clamp((v-31)/3,0,1);H.near=n;H.nm.color.copy(BASE).lerp(HOT,n*.85);H.nm.emissive.set('#ff6a08');H.nm.emissiveIntensity=n*.25;const a=v*.9;H.air.position.set(.5+Math.cos(a)*1.1,2.5,Math.sin(a)*1.1);shade()};
 H.scene=(name,o={})=>{S.only(name);
  H.jarTemp(o.jar??41);H.dew.visible=o.dew!==false;
  H.tilt(o.tilt??0);H.blow(o.sec??0);H.turnIC(o.turn??360);H.ic.visible=!!o.ic;H.ic.position.set(0,.03+(o.up??0),0);
  const on=o.pins||[];H.joint.forEach((g,i)=>g.visible=on.includes(i+1));H.old.forEach(g=>g.visible=!!o.old);H.land.forEach(g=>{g.rotation.set(0,0,0);g.position.y=0});if(o.torn){H.land[6].rotation.z=.42;H.land[6].position.y=.22;H.old[6].visible=false}
  H.paste.visible=!!o.paste;H.stencil.visible=!!o.stencil;H.squeegee.visible=!!o.stencil;H.squeegee.position.z=-2.5;H.slideStencil(o.stencil?o.off??.016:0);
  H.pen.visible=!!o.pen;H.leadBridge.visible=!!o.bridge;H.near2.forEach(n=>n.visible=!o.stencil);H.gel.visible=!!o.gel;H.drag.visible=!!o.iron;H.drag.rotation.set(0,-.25,.82);H.drag.position.set(3.4,1.5,1.8);H.dragTip.tip('bright');H.air.visible=!!o.air;H.wind.visible=false;if(o.air)H.blow(o.sec??0);H.gelTool.visible=!!o.tools;H.wool.visible=!!o.tools;
  H.stand(o.stand??0);H.meltEnd('l',!!o.left);H.meltEnd('r',!!o.right);shade();return H};
 return H};
Rig.Smt={FACTS};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 partR:['Chip resistor','White ceramic with a black glass top. The number is its value.'],partC:['Chip capacitor','A plain tan block with metal ends.'],partD:['Diode','A black block with a white band at one end.'],partT:['Tantalum capacitor','A yellow block with a brown stripe at one end.'],partU:['Integrated circuit','A chip in a plastic body, with eight leads.'],tweezers:['Tweezers','Fine points, for small parts.'],
 pasteJar:['Solder paste','Tiny balls of solder in sticky flux.'],thermoCard:['Thermometer','It shows the jar and the room.'],
 smtBoard:['Training board','The pads lie on the surface. There are no holes for these parts.'],theIC:['Integrated circuit','An SO-8. Its leads bend out and down like the wings of a gull.'],stencil:['Stencil','A thin steel sheet with a window for each pad.'],squeegee:['Squeegee','A steel blade that pushes paste into the windows.'],pasteRoll:['Paste','It rolls in front of the blade.'],leadBridge:['Bridged leads','Solder joins pin 6 and pin 7.'],dragIron:['Soldering iron','A wide tip that carries a drop of solder.'],hotAir:['Hot air pencil','It melts solder without touching it.'],gelFlux:['Gel flux','Thick flux in a syringe.'],tipWool:['Brass wool','It wipes the hot tip clean.'],nearC:['Capacitor C2','A neighbor.'],nearR:['Resistor R4','A neighbor.'],
 pin1:['Pin 1','Left side, far end.'],pin2:['Pin 2','Left side.'],pin3:['Pin 3','Left side.'],pin4:['Pin 4','Left side, near end.'],pin5:['Pin 5','Right side, near end.'],pin6:['Pin 6','Right side.'],pin7:['Pin 7','Right side.'],pin8:['Pin 8','Right side, far end.'],
 land1:['Pad 1','Left side, far end.'],land2:['Pad 2','Left side.'],land3:['Pad 3','Left side.'],land4:['Pad 4','Left side, near end.'],land5:['Pad 5','Right side, near end.'],land6:['Pad 6','Right side.'],land7:['Pad 7','Right side.'],land8:['Pad 8','Right side, far end.'],
 chipOne:['Resistor R1','Hangs 0.004 inch over the side.'],chipTwo:['Resistor R2','Hangs 0.010 inch over the side.'],chipThree:['Resistor R3','Hangs 0.021 inch over the side.'],gauge0:['Reading for R1','Measured with the microscope.'],gauge1:['Reading for R2','Measured with the microscope.'],gauge2:['Reading for R3','Measured with the microscope.'],
 tombChip:['Chip capacitor','It should lie flat on both pads.'],endLeft:['Left end','Solder on the left pad.'],endRight:['Right end','Solder on the right pad.'],
 leadA:['Lead A','Look at where it sits on the pad.'],leadB:['Lead B','Look behind the foot, at the heel.'],leadC:['Lead C','Look at the heel, the sides and the toe.'],leadD:['Lead D','Look under the foot.']});
})();
