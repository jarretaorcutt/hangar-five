/* The through-hole soldering bench: everything the lesson "Solder a through-hole joint" picks up, heats, feeds and judges.
   Rig.Gear.soldering() gives back {group, scene(name,how)} and the moving pieces. Rig.Solder holds the shapes other soldering lessons share.

   In the close-up stations 1 unit is 0.1 inch before the station's own scale:
     station  the soldering station with its tools
     tips     three iron tips on the same pad
     gold     three leads and a solder pot
     joint    one hole, cut in half, so the solder inside can be seen
     judge    six joints on a practice board
     clean    one joint with flux left on it, and four tools
     braid    two joints with solder between them
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,{TOP,MAT,TIN,INS,smooth,skinOf,text,live,bench,stations}=Rig.Kit,G=Rig.Gear||(Rig.Gear={}),DS=T.DoubleSide;
/** NASA-STD-8739.3, 8.5-3: how far a straight lead comes through. NEETS 14: 63/37 melts at 361 F, 60/40 is plastic from 361 to 370. */
const FACTS={leadMin:.02,leadMax:.09,solid:361,liquid:370};
/** The training joint of this lesson, in inches. */
const JOINT={board:.062,lead:.032,good:[.13,.19]};
const clean=[0,0,0,0],SOLDER=['lead',{color:'#e2e6e9',metal:1,rough:.16,grain:[4,.01,.04,.03],dirt:clean,side:DS}],DULL=['lead',{color:'#a9adaf',metal:.75,rough:.62,grain:[16,.35,.2,.2],side:DS}],FROST=['lead',{color:'#b9bcbc',metal:.7,rough:.55,grain:[26,.5,.2,.2],side:DS}],COPPER=['copper',{color:'#dd9468',rough:.3,dirt:clean,side:DS}],GOLDEN=['brass',{color:'#f0c65c',rough:.2,dirt:clean,side:DS}],MASK=['plastic',{color:'#1d6a45',rough:.34}],FR4=['plastic',{color:'#cdb878',rough:.6}],DARK=['plastic',{color:'#20262b'}],BLUE=['rubber',{color:'#1f4f94'}],ALU=['aluminum',{color:'#9aa6ad'}];
const LR=.16,PAD=.47,HOLE=.25,THICK=.62;

/** A solder surface spun around a lead. prof(t,a) gives [radius,height] from the pad (t=0) to the lead (t=1), a is the angle. */
const bead=(prof,o={})=>skinOf(o.n||20,o.seg||48,(u,v)=>{const a=v*2*PI*(o.half?.5:1),[r,y]=prof(u,a);return[Math.cos(a)*r,y,-Math.sin(a)*r]},o.keep);
/** The usual hollow fillet: p over 1 is hollow, under 1 is a blob. */
const fillet=(R,h,p)=>t=>[LR+(R-LR)*Math.pow(1-t,p),h*t];
const swap=(m,g)=>{m.geometry.dispose();m.geometry=g};

/** A soldering iron. Its tip is at the origin and it runs back along +x. o.w: how wide the end is. o.r: the shank. */
function iron(k,o={}){
 const w=o.w??.5,R=o.r??.42,L=o.tip??1.9,thin=o.thin??.07;
 const shape=g=>skinOf(18,32,(u,v)=>{const t=Math.min(u/.93,1),e=u>.93?1-(u-.93)/.07:1,a=v*2*PI,s=smooth(t),q=Math.pow(t,1.3);return[mix(L,0,t),Math.sin(a)*(mix(R,thin,q)*e+g),Math.cos(a)*(mix(R,w/2,o.point?q:s)*e+g)]});
 const plate=k.add(shape(0),['steel',{color:'#8f979c',rough:.42,side:DS}]);plate.userData.keep=true;
 const wet=k.add(skinOf(10,32,(u,v)=>{const f=.32*u,t=1-f,e=u<.12?u/.12:1,a=v*2*PI,q=Math.pow(t,1.3);return[mix(L,0,t)-.012,Math.sin(a)*(mix(R,thin,q)*e+.012),Math.cos(a)*(mix(R,w/2,o.point?q:smooth(t))*e+.012)]}),SOLDER);wet.userData.keep=true;
 const burnt=k.add(shape(.01),['castIron',{color:'#35302c',rough:.9,metal:.2,side:DS}]);burnt.userData.keep=true;burnt.visible=false;
 k.cyl('steel',R,1.5,L+.75,0,0,{axis:'x',bevel:.03,seg:32});k.lathe('stainless',[[0,.4],[R*1.5,.4,.08],[R*1.5,-.3,.06],[R*1.2,-.4],[0,-.4]],L+1.6,0,0,{axis:'x',seg:36});for(let i=0;i<18;i++){const a=i/18*2*PI;k.box('stainless',.4,.05,.05,L+1.55,Math.cos(a)*R*1.5,Math.sin(a)*R*1.5,{r:.015,rot:[a,0,0]})}
 if(!o.short){k.cyl('stainless',R*1.15,2.4,L+3.1,0,0,{axis:'x',bevel:.04,seg:32});k.lathe(BLUE,[[0,2.4],[.62,2.4,.15],[.95,1.6,.3],[.82,0,.4],[.95,-1.7,.3],[.7,-2.4,.2],[0,-2.4]],L+6.5,0,0,{rot:[0,0,PI/2],seg:36});k.lathe(DARK,[[0,.7],[.5,.7,.1],[.34,-.7,.1],[0,-.7]],L+9.4,0,0,{rot:[0,0,PI/2],seg:28})}
 return{group:k.group,tip(s){plate.visible=s!=='burnt';wet.visible=s==='bright';burnt.visible=s==='burnt';Rig.current?.rig.shade()}}}

/** A flat woven braid. Its working end is at the origin and it runs back along -x. */
function braid(k,len=3.6,w=.56){const n=11,st=48;for(const s of [1,-1])for(let i=0;i<n;i++){const pts=[];for(let j=0;j<=st;j++){const f=j/st*len*1.35+i/n*2,tri=Math.abs(((f%2)+2)%2-1)*2-1;pts.push(V(-j/st*len,.02*s*Math.cos(f*PI*n/2),s*tri*w/2))}k.tube(COPPER,pts,.021,{soft:true,seg:5,steps:60})}
 k.box(['copper',{color:'#a8603c',rough:.5}],len,.03,w*.92,-len/2,0,0,{r:.012});
 const full=k.box(SOLDER,.7,.1,w*1.03,-.36,0,0,{r:.04});full.userData.keep=true;return{soak(on){full.visible=on}}}

/** A joint of the kind you name, whole. The pad's top is y=0. */
function joint(k,kind,o={}){
 const lead=o.lead??.62;k.cyl(TIN,LR,lead+.5,0,(lead-.5)/2,0,{seg:28,bevel:.03});k.sleeve(COPPER,PAD,.03,PAD-HOLE,0,-.005,0,{seg:48,bevel:.006});
 const n=(r,a,f)=>Math.sin(a*f+r*31)*Math.cos(r*f*7+a*3);
 if(kind==='good')k.add(bead(fillet(.455,.42,2.2)),SOLDER);
 if(kind==='cold')k.add(bead((t,a)=>{const q=t*PI*.93,r=.31*(1+.06*Math.sin(a*3+1));return[Math.max(.17+Math.sin(q)*(r-.13),LR),.02+(1-Math.cos(q))*.25]}),DULL);
 if(kind==='starved')k.add(bead((t,a)=>{const R=.3+.1*Math.max(0,Math.cos(a-.6));return[LR+(R-LR)*Math.pow(1-t,2.6),.012+.12*t]}),SOLDER);
 if(kind==='excess')k.add(bead((t)=>{const q=t*PI/2;return[Math.cos(q)*.5+.001,.02+Math.sin(q)*.78]}),SOLDER);
 if(kind==='hot'){k.add(bead((t,a)=>{const [r,y]=fillet(.46,.36,1.7)(t),b=.011*n(r,a,5)+.009*n(r*2.3+2,a*1.7,11)+.007*Math.sin(a*23+r*77);return[r+b*.5,y+b]},{n:30,seg:72}),['lead',{color:'#8e8d86',metal:.35,rough:.95,grain:[22,1.1,.1,.5],side:DS}]);
  k.print(Rig.print(256,256,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,40,w/2,h/2,126);q.addColorStop(0,'rgba(40,20,8,.95)');q.addColorStop(.55,'rgba(74,42,16,.75)');q.addColorStop(1,'rgba(90,60,20,0)');g.fillStyle=q;g.fillRect(0,0,w,h)},{transparent:true}),1.7,1.7,0,.004,0,[-PI/2,0,0])}
 if(kind==='moved'){k.add(bead((t,a)=>{const [r,y]=fillet(.455,.42,1.9)(t),b=.03*Math.sin(r*62+Math.sin(a)*2.2)*smooth((1-t)*3)*smooth(t*5);return[r,y+b]},{n:44,seg:64}),FROST);
  const pts=[];for(let i=0;i<=26;i++){const a=.2+i/26*3.4,r=.225+.012*Math.sin(i*2.3);pts.push(V(Math.cos(a)*r,.222+.008*Math.sin(i*1.7),Math.sin(a)*r))}k.tube(['plastic',{color:'#0c0d0e',rough:1}],pts,.013,{soft:true,seg:6})}
 return k}
/** Solder that joins two leads d apart. */
const saddle=(k,d)=>k.add(skinOf(26,24,(u,v)=>{const x=mix(-d/2,d/2,u),e=Math.abs(x)/(d/2),h=.2+.12*e*e,w=.3*(1-Math.pow(e,3))+.1,a=v*PI;return[x,Math.sin(a)*h+.004,Math.cos(a)*w]}),SOLDER);

/** A capacitor or box of parts can be shared with other lessons. */
Rig.Solder={FACTS,JOINT,SOLDER,DULL,COPPER,GOLDEN,MASK,FR4,DARK,ALU,BLUE,DS,bead,fillet,swap,iron,braid,saddle};

G.soldering=()=>{
 const S={},H={S,shown:.065,fed:0,temp:500},own=(c,m=.9,r=.3)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:DS,envMapIntensity:1});
 const out=Rig.gear((k,part)=>{bench(part);const st=stations(part,S);
 const tag=(q,s,x,y,z,w=.5)=>q.print(Rig.print(128,128,(g,W,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,W,h);text(g,s,W/2,h/2+6,92,'#16212b',{a:'center'})}),w,w,x,y,z,[-PI/2,0,0]);

 { // the station and its tools
  const s=st('stationSet');
  const u=s.part('powerUnit',.1,0,-1.35);u.box(['powder',{color:'#26323b'}],2.5,1.7,1.9,0,.9,0,{r:.12});u.box(['powder',{color:'#39464f'}],2.3,1.5,.05,0,.92,.95,{r:.04});for(const x of [-1,1])u.cyl('rubber',.14,.1,x,.05,.6,{seg:20});
  const face=live(420,190,(g,w,h,q)=>{g.fillStyle='#08161a';g.fillRect(0,0,w,h);text(g,q.t||'600',w*.7,h*.6,124,'#7fe3ff',{a:'right',w:800});text(g,'°F',w*.74,h*.52,60,'#7fe3ff');text(g,'TIP',18,26,30,'#6fb4c8')},{glow:.7});u.print(face.m,1.25,.57,-.35,1.22,.98);
  u.cyl(ALU,.26,.22,.78,1.2,1.02,{axis:'z',bevel:.05,seg:36});u.box(['plastic',{color:'#f1f1ee'}],.03,.16,.02,.78,1.33,1.14,{r:.005});u.cyl('chrome',.16,.2,-.8,.48,1,{axis:'z',bevel:.03});u.box(['gloss',{color:'#b5262a'}],.34,.2,.08,.78,.48,.99,{r:.04});u.print(Rig.print(420,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'GROUNDED TIP',10,h/2,44,'#dfe7eb')},{transparent:true}),1,.21,-.02,.48,.98);
  const h=s.part('ironStand',2.35,0,-.2);h.box(['castIron',{color:'#2a3137'}],1.35,.2,2,0,.1,0,{r:.07});h.box('steel',.12,1.1,.3,.35,.7,-.35,{r:.04,rot:[.25,0,0]});const c=h.at(.0,1.05,-.1,[.0,0,0]);H.nest=c.group;const cq=c.at(0,0,0,[.85,0,0]);cq.helix('chrome',.33,.17,8,.035,0,-.75,0);cq.sleeve('steel',.42,.2,.1,0,.68,0,{seg:36});
  const w=s.part('brassWool',1.1,0,1.15);w.lathe('steel',[[0,.0],[.5,0,.05],[.55,.5,.06],[.47,.5,.04],[.42,.1],[0,.1]].reverse(),0,0,0,{seg:44});const r=Rig.rng(4);for(let i=0;i<34;i++){const pts=[];let a=r()*7,q=.12+r()*.26,y=.3+r()*.22;for(let j=0;j<7;j++){pts.push(V(Math.cos(a)*q,y+(r()-.5)*.12,Math.sin(a)*q));a+=.7+r()*.6;q=clamp(q+(r()-.5)*.16,.05,.4)}w.tube('brass',pts,.016,{soft:true,seg:4,steps:26})}
  const sp=s.part('solderSpool',-.6,0,1.35);const sq=sp.at(0,.55,0,[0,.45,0]);for(const z of [-.36,.36]){sq.sleeve(['plastic',{color:'#e9e5d8'}],.55,.06,.4,0,0,z,{axis:'z',seg:48})}sq.cyl(['lead',{color:'#c4c9cc',rough:.3}],.4,.62,0,0,0,{axis:'z',seg:44});for(let i=0;i<11;i++)sq.ring(SOLDER,.405,.028,0,0,-.29+i*.058,{axis:'z',thin:6,seg:40});sq.print(Rig.print(256,256,(g,W,h)=>{g.clearRect(0,0,W,h);g.fillStyle='#1c4f8c';g.beginPath();g.arc(W/2,h/2,122,0,7);g.arc(W/2,h/2,44,0,7,true);g.fill();text(g,'63/37',W/2,46,46,'#fff',{a:'center',w:800});text(g,'ROSIN CORE',W/2,212,25,'#fff',{a:'center'})},{transparent:true}),1.04,1.04,0,0,.395);sq.wire(SOLDER,[V(.4,-.1,.2),V(.55,-.4,.25),V(.95,-.5,.35),V(1.35,-.42,.2)],.03,{seg:8});
  const f=s.part('fumeFan',4.35,0,-1.3,[0,-.42,0]);f.box(['powder',{color:'#d5d8d4'}],1.7,.22,.95,0,.11,0,{r:.06});f.box(['powder',{color:'#d5d8d4'}],.3,.7,.3,0,.5,-.1,{r:.05});f.plate(['powder',{color:'#d5d8d4'}],[[-1,-1,.2],[1,-1,.2],[1,1,.2],[-1,1,.2]],.62,0,1.75,0,{holes:[[0,0,.82]],bevel:.05});f.cyl('foam',.8,.22,0,1.75,.05,{axis:'z',seg:48});for(let i=0;i<4;i++)f.ring('steel',.2+i*.2,.018,0,1.75,.33,{axis:'z',thin:6});for(let i=0;i<6;i++){const a=i/6*PI;f.cyl('steel',.016,1.62,0,1.75,.33,{rot:[0,0,a],seg:6,bevel:.002})}
  const v=s.at();v.group.userData.keep=true;H.smoke=v.group;for(let i=0;i<5;i++)v.tube(['lens',{color:'#ffffff',clear:.13}],[V(2.2,.75,1.15),V(2.5+.05*i,1.1+.06*i,.8),V(3,1.35+.13*i,.1+.1*(i%2)),V(3.6,1.5+.16*i,-.5),V(4.2,1.35+.2*i,-1.05)],d=>.02+.035*d,{soft:true,seg:10,steps:40});
  const fx=s.part('fluxBottle',3.75,0,1.1);fx.lathe(['lens',{color:'#e8f0f2'}],[[0,.75],[.2,.75,.05],[.32,.6,.1],[.32,0,.05],[0,0]],0,0,0,{seg:32});fx.cyl(['smoked',{color:'#c8882c'}],.29,.4,0,.22,0,{seg:28});fx.lathe(DARK,[[0,1.05],[.05,1.05],[.16,.9,.03],[.18,.72],[0,.72]],0,0,0,{seg:24});fx.cyl('stainless',.02,.5,0,1.25,0,{seg:10,bevel:.002});
  const str=s.part('wristStrap',-1.9,0,.9);str.sleeve(['cloth',{color:'#274b7c'}],.42,.2,.05,0,.12,0,{seg:44});str.box('stainless',.22,.24,.08,0,.13,.42,{r:.03});str.cyl('chrome',.05,.08,0,.13,.5,{axis:'z'});str.helix(['rubber',{color:'#15181b'}],.07,.07,12,.022,.02,.12,.62,{axis:'z',steps:12});str.wire(['rubber',{color:'#15181b'}],[V(.02,.12,1.45),V(.4,.05,1.7),V(1.1,.04,1.55)],.024);str.lathe(['plastic',{color:'#e0b13a'}],[[0,.5],[.07,.5,.02],[.09,.0,.02],[0,0]],1.1,.08,1.55,{rot:[0,0,-PI/2],seg:16});
  const it=s.part('ironTool');it.group.userData.keep=true;it.group.scale.setScalar(.27);H.tool=iron(it,{w:.5});H.toolG=it.group;
  const cord=s.at();cord.group.userData.keep=true;H.cord=cord.wire(['rubber',{color:'#15181b'}],[V(-.7,.52,-.3),V(-.5,.2,.1),V(.6,.06,.4),V(1.5,.05,.2),V(2,.06,.7)],.045,{seg:8});H.cord.userData.keep=true}

 { // three tips on the same pad
  const s=st('tipsSet',0,.15,.35);[['tipNeedle',{w:.05,r:.34,point:true,thin:.03,short:true}],['tipChisel',{w:.55,r:.42,short:true}],['tipWide',{w:1.75,r:.95,thin:.12,short:true}]].forEach(([n,o],i)=>{const q=s.at(-1.35+i*2.55,.1,0);q.group.scale.setScalar(.88);
   q.box(FR4,2.7,.3,2,0,-.17,0,{r:.03});q.box(MASK,2.7,.02,2,0,-.012,0,{r:.008});for(const x of [-1,0,1]){q.sleeve(COPPER,PAD,.03,PAD-HOLE,x,.008,0,{seg:40,bevel:.006});q.cyl(TIN,LR,.75,x,.25,0,{seg:22,bevel:.03})}
   const p=q.part(n,0,.09,-.2,[0,PI/2,0]);const t=p.at(0,0,0,[0,0,.92]);iron(t,o).tip('bright');tag(s,'123'[i],-1.35+i*2.55,-.13,1.3)})}

 { // gold on a lead
  const s=st('goldSet',0,0,0),part3=(q,start)=>{const g={};q.cyl(['steel',{color:'#c9a24a'}],.42,.12,0,0,0,{axis:'x',seg:40,bevel:.03});q.cyl('stainless',.34,.62,-.35,0,0,{axis:'x',seg:40,bevel:.06});for(const z of [-.18,.18]){for(const [i,m] of [[0,GOLDEN],[1,null],[2,SOLDER]]){const v=q.at(.06,0,z);v.group.userData.keep=true;(g[i]=g[i]||[]).push(v.group);v.cyl(GOLDEN,.07,i?.28:2,i?.14:1,0,0,{axis:'x',seg:18,bevel:.012});if(i===2)v.cyl(m,.078,1.74,1.14,0,0,{axis:'x',seg:18,bevel:.02});if(i===1){v.cyl(['brass',{color:'#cfc08a',rough:.5}],.074,1.74,1.14,0,0,{axis:'x',seg:18,bevel:.02});for(let j=0;j<7;j++)v.cyl(SOLDER,.08,.1+.05*(j%3),.36+j*.24,0,0,{axis:'x',seg:18,bevel:.03})}}}
   const set=n=>{for(const i in g)for(const o of g[i])o.visible=+i===n;Rig.current?.rig.shade()};set(start);return set};
  H.leadSet={};[['leadGold',0],['leadOnce',1],['leadTwice',2]].forEach(([n,i])=>{const z=(i-1)*1.35+.25,p=s.part(n,-1.2,.5,z);p.group.userData.keep=true;H[n]=p.group;H.leadSet[n]=part3(p,i);s.box(ALU,.5,.14,.75,-1.55,.07,z,{r:.03});tag(s,'123'[i],-2.35,.012,z)});
  const p=s.part('solderPot',2.75,0,-.35);p.lathe(['powder',{color:'#39464f'}],[[.62,1.25],[.95,1.25,.06],[1.05,.1,.08],[0,.1]],0,0,0,{seg:56});p.sleeve('stainless',.7,.3,.08,0,1.2,0,{seg:48});p.cyl(['lead',{color:'#eef1f3',metal:1,rough:.05,dirt:clean}],.63,.04,0,1.2,0,{seg:48,bevel:.004});p.box(['powder',{color:'#39464f'}],1.5,.5,.5,0,.27,1,{r:.06});p.print(Rig.print(420,130,(g,w,h)=>{g.fillStyle='#08161a';g.fillRect(0,0,w,h);text(g,'SOLDER POT',20,h*.32,40,'#4d8fa1');text(g,'500 °F',20,h*.72,58,'#7fe3ff',{w:800})}),1.15,.36,0,.29,1.253)}

 { // one hole, cut in half
  const s=st('jointSet',1.05,3.05,.2),q=s.at();q.group.scale.setScalar(1.7);H.jq=q.group;const X2=-1.5,half=o=>({from:PI/2,arc:PI,seg:28,...o});
  const notch=(r,xs)=>{const L=[[-2.15,0]];for(const x of xs)for(let i=0;i<=14;i++){const a=PI-i/14*PI;L.push([x+Math.cos(a)*r,Math.sin(a)*r])}L.push([2.15,0],[2.15,1.35],[-2.15,1.35]);return L};
  const bd=q.part('board');bd.plate(FR4,notch(.28,[X2,0]),THICK,0,-THICK/2,0,{rot:[-PI/2,0,0],bevel:.004});bd.plate(MASK,notch(.55,[X2,0]),.016,0,.009,0,{rot:[-PI/2,0,0],bevel:.003});
  bd.print(Rig.print(1400,200,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineWidth=2.5;for(let i=1;i<16;i++){g.strokeStyle=i%2?'rgba(116,88,38,.42)':'rgba(255,246,214,.4)';g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,h*i/16+Math.sin(x*.12+i*3.1)*2.2);g.stroke()}},{transparent:true}),1.85,THICK*.97,1.21,-THICK/2,.004);bd.print(Rig.print(700,200,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineWidth=2.5;for(let i=1;i<16;i++){g.strokeStyle=i%2?'rgba(116,88,38,.42)':'rgba(255,246,214,.4)';g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,h*i/16+Math.sin(x*.12+i*3.1)*2.2);g.stroke()}},{transparent:true}),.92,THICK*.97,-.75,-THICK/2,.004);
  bd.print(Rig.print(1000,170,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'C7',190,h*.5,120,'#eef5ee',{w:800});text(g,'PRACTICE BOARD H5-210',540,h*.34,36,'#dcebdf');text(g,'Designed by J. A. Orcutt',540,h*.7,36,'#dcebdf')},{transparent:true}),3.6,.61,.1,.019,-1.0,[-PI/2,0,0]);
  for(const x of [-2.02,2.02]){const c=q.at(x,0,-.7);c.box(ALU,.34,.5,1.6,0,-THICK/2-.02,0,{r:.05});c.cyl('steel',.1,1.3,0,-1.14,0,{seg:20});c.cyl('steel',.36,.09,0,-1.745,0,{seg:36});c.cyl('chrome',.13,.16,0,.3,.2,{seg:20,bevel:.03})}
  const prof=[[.25,.03],[PAD,.03],[PAD,0],[.28,0],[.28,-THICK],[PAD,-THICK],[PAD,-THICK-.03],[.25,-THICK-.03],[.25,.03]],flat=pts=>{const h=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));return new T.ShapeGeometry(h)};
  H.mPad=own('#dd9468',.55,.4);H.mLead=own('#d8d3cc',.8,.32);H.fPad=own('#e2a075',.1,.6);H.fLead=own('#9d978e',.15,.5);
  const pads=q.part('pad');for(const x of [X2,0]){const m=x?own('#dd9468',.55,.4):H.mPad,mf=x?own('#e2a075',.1,.6):H.fPad;pads.add(Rig.form.lathe(prof,half({seg:40,round:0})),m,x,0,0);const f=flat(prof.slice(0,-1));for(const d of [1,-1]){const o=pads.add(f,mf,x,0,.003);o.scale.x=d}}
  // the part under the board: a film capacitor with two leads
  const cap=q.part('capacitor',X2/2,-THICK-.3,0);cap.box(['gloss',{color:'#b8622a'}],2.3,.8,.95,0,-.42,0,{r:.1});cap.print(Rig.print(400,200,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'0.1 µF',w/2,h*.4,92,'#fff4e6',{a:'center',w:800});text(g,'100 V',w/2,h*.76,56,'#fff4e6',{a:'center'})},{transparent:true}),1.3,.65,0,-.42,.48);
  const ld=q.part('lead');H.leads=[];for(const x of [X2,0]){const m=x?own('#d8d3cc',.8,.32):H.mLead,mf=x?own('#9d978e',.15,.5):H.fLead,g=ld.at(x,-THICK-.35,0);g.group.userData.keep=true;const c=g.add(new T.CylinderGeometry(LR,LR,1,24,1,false,PI/2,PI).translate(0,.5,0),m),f=g.add(new T.PlaneGeometry(LR*2,1).translate(0,.5,0),mf,0,0,.009);for(const o of [c,f])o.userData.keep=true;H.leads.push([c,f])}
  /** How far the lead comes through the board, in inches. */
  H.lead=v=>{H.shown=v;H.leads.forEach(([c,f],i)=>{const y=THICK+.35+(i?v:.055)*10;c.scale.y=f.scale.y=y});Rig.current?.rig.shade()};
  // the solder
  const sd=q.part('solder');sd.group.userData.keep=true;const e=()=>new T.PlaneGeometry(.001,.001),mk=()=>{const o=sd.add(e(),SOLDER);o.userData.keep=true;return o},A=mk(),B=mk(),F1=mk(),F2=mk();F2.scale.x=-1;F1.position.z=F2.position.z=.002;F1.material=F2.material=Rig.skin('lead',{color:'#eef2f5',metal:.1,rough:.5,grain:[10,.02,.05,.05],dirt:clean,side:DS});H.solder=sd.group;
  /** v: inches of solder fed in. */
  H.feed=v=>{H.fed=v;sd.group.visible=v>.004;if(v<=.004){Rig.current?.rig.shade();return}
   const fill=clamp((v-.02)/.09,0,1),over=clamp((v-.19)/.15,0,1),h=over?mix(.42,.86,over):.07+.35*smooth((v-.03)/.11),R=over?mix(.455,.56,over):mix(.27,.455,smooth(v/.12)),p=over?mix(2.2,.42,smooth(over*1.3)):2.2,low=.24*smooth((v-.095)/.04),f=fillet(R,h,p),N=22,y0=.03;
   swap(A,bead((t)=>{const [r,y]=f(t);return[r,y+y0]},{half:true,n:N,seg:40}));const pts=[];for(let i=0;i<=N;i++){const [r,y]=f(1-i/N);pts.push([r,y+y0])}pts.push([HOLE,y0]);
   if(fill<1){for(let i=0;i<=6;i++){const u=i/6;pts.push([mix(HOLE,LR,u),-THICK*fill+.05*Math.sin(u*PI)])}swap(B,bead(t=>[mix(HOLE,LR,t),-THICK*fill+.05*Math.sin(t*PI)],{half:true,n:6,seg:30}))}
   else{const g=t=>[LR+(.4-LR)*Math.pow(1-t,2),-THICK-.03-low*t];pts.push([HOLE,-THICK-.03]);for(let i=0;i<=12;i++)pts.push(g(i/12));swap(B,bead(g,{half:true,n:12,seg:40}))}
   const face=flat(pts);swap(F1,face);swap(F2,face.clone());Rig.current?.rig.shade()};
  // heat, shown as color
  const cool=[H.mPad,H.mLead,H.fPad,H.fLead].map(m=>m.color.clone()),hot=new T.Color('#ff8420');H.heat=(pad,lead)=>{[[H.mPad,pad,0],[H.mLead,lead,1],[H.fPad,pad,2],[H.fLead,lead,3]].forEach(([m,h,i])=>{m.color.copy(cool[i]).lerp(hot,h*.9);m.emissive.set('#ff6a08');m.emissiveIntensity=h*.28});Rig.current?.rig.shade()};
  const fx=q.part('fluxWet');fx.group.userData.keep=true;fx.add(skinOf(8,40,(u,v)=>{const a=v*PI,r=mix(.52,LR,u);return[Math.cos(a)*r,.045+.1*Math.pow(u,3),-Math.sin(a)*r]}),['smoked',{color:'#d08a20',clear:.45,side:DS}]);H.fluxWet=fx.group;
  // things that come to the joint
  const sf=q.part('solderFeed',-.24,.12,-.06);sf.group.userData.keep=true;sf.wire(SOLDER,[V(0,0,0),V(-.9,.72,-.02),V(-1.8,1.42,-.1),V(-2.5,2.05,-.3)],.1,{seg:14});H.wireG=sf.group;
  const it=q.part('ironHot');it.group.userData.keep=true;H.iron=iron(it,{w:.5});H.ironG=it.group;
  const fb=q.part('fluxPen');fb.group.userData.keep=true;const b=fb.at(0,0,0,[0,0,-.6]);b.cyl('stainless',.045,.9,0,.45,0,{seg:14,bevel:.004});b.lathe(DARK,[[0,1.5],[.3,1.5,.04],[.3,1.25],[.09,.8,.05],[0,.8]],0,0,0,{seg:28});b.lathe(['lens',{color:'#e8f0f2'}],[[0,3.2],[.38,3.2,.12],[.42,1.6,.12],[.2,1.45],[0,1.45]],0,0,0,{seg:36});b.cyl(['smoked',{color:'#c8882c'}],.37,1,0,2.05,0,{seg:32});b.print(Rig.print(200,140,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,'FLUX',w/2,h*.36,54,'#16212b',{a:'center',w:800});text(g,'rosin',w/2,h*.74,40,'#16212b',{a:'center'})}),.56,.4,0,2.5,.425);H.fluxPen=fb.group}

 { // six joints to judge
  const s=st('judgeSet',1.1,.55,0),q=s.at(0,0,0,[.2,0,0]);q.group.scale.setScalar(1.12);const bd=q.part('testBoard');bd.box(FR4,6.4,.3,4.3,0,-.18,0,{r:.05});bd.box(MASK,6.36,.03,4.26,0,-.028,0,{r:.012});for(const x of [-2.9,2.9])for(const z of [-1.9,1.9]){bd.cyl('steel',.14,.1,x,.02,z,{seg:20,bevel:.03})}
  const kinds=[['jointA','cold'],['jointB','hot'],['jointC','good'],['jointD','moved'],['jointE','bridge'],['jointF','starved']];
  bd.print(Rig.print(1280,860,(g,w,h)=>{g.clearRect(0,0,w,h);kinds.forEach((_,i)=>text(g,'ABCDEF'[i],w/2+((i%3)-1)*400-(i<3?150:0),h/2+(i<3?-1:1)*190-10-(i<3?40:158),64,'#eef5ee',{a:'center',w:800}));text(g,'PRACTICE BOARD H5-211',w/2-400,h-40,32,'#dcebdf');text(g,'Designed by J. A. Orcutt',w/2+60,h-40,32,'#dcebdf')},{transparent:true}),6.36,4.26,0,.012,0,[-PI/2,0,0]);
  kinds.forEach(([n,c],i)=>{const p=q.part(n,((i%3)-1)*2,0,(i<3?-1:1)*.95-.05);p.group.scale.setScalar(1.25);if(c==='bridge'){for(const d of [-.46,.46])joint(p.at(d),'good');saddle(p,.92)}else joint(p,c)});
  s.box(ALU,.3,.6,3,-3.9,-.4,0,{r:.05});s.box(ALU,.3,.6,3,3.9,-.4,0,{r:.05})}

 { // flux left on the joint, and four tools
  const s=st('cleanSet',1.1,0,0),q=s.at(.1,.3,-1.0);q.group.scale.setScalar(1.35);q.box(FR4,3.4,.3,1.7,0,-.18,0,{r:.05});q.box(MASK,3.36,.03,1.66,0,-.028,0,{r:.012});for(const x of [-1.05,0,1.05])joint(q.at(x),'good');const d=q.part('residue');d.group.userData.keep=true;H.residue=d.group;for(const x of [-1.05,0,1.05]){d.add(bead((t,a)=>{const R=.66+.09*Math.sin(a*3+x*5)+.05*Math.sin(a*7);return[mix(R,.2,t),.012+.09*Math.sin(t*PI*.8)+(t>.7?(t-.7)*.9:0)]},{n:12}),['smoked',{color:'#c07a18',clear:.55,side:DS}],x,0,0)}
  const W=['wood',{color:'#c49a63',axis:'x'}];
  const a=s.part('cleanBrush',-1.9,0,1.05);const br=a.at(1.15,.2,.55,[0,.12,0]);br.box(W,1.6,.16,.22,-1.05,0,0,{r:.06});br.box('stainless',.5,.2,.34,-.05,0,0,{r:.04});const hair=[],r=Rig.rng(3);for(let i=0;i<90;i++)hair.push([.42+r()*.03,(r()-.5)*.13,(r()-.5)*.28,0,(r()-.5)*.12,PI/2+(r()-.5)*.08]);br.many(['cloth',{color:'#d9c7a0'}],new T.CylinderGeometry(.008,.011,.62,5),hair);const bo=a.at(-.15,0,-.35);bo.lathe(['lens',{color:'#dfeaf2'}],[[0,1],[.16,1,.03],[.34,.8,.12],[.34,0,.06],[0,0]],0,0,0,{seg:36});bo.lathe(['plastic',{color:'#d8dde0'}],[[0,1.2],[.24,1.2,.05],[.2,1],[0,1]],0,0,0,{seg:32});bo.print(Rig.print(240,130,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#b5262a';g.fillRect(0,0,w,26);text(g,'ISOPROPYL',w/2,62,38,'#16212b',{a:'center',w:800});text(g,'ALCOHOL',w/2,102,34,'#16212b',{a:'center'})}),.56,.32,0,.42,.35);
  const b=s.part('wireBrush',1.65,.14,1.55,[0,.12,0]);b.box(W,2,.2,.3,-.2,.1,0,{r:.08});const st2=[];for(let i=0;i<13;i++)for(let j=0;j<4;j++)st2.push([-.05+i*.07,-.08,-.1+j*.066]);b.many('steel',new T.CylinderGeometry(.012,.012,.3,5),st2);b.group.position.y=.3;
  const c=s.part('sandPaper',3.0,0,.55,[0,-.2,0]);c.box(['concrete',{color:'#9a5a3a'}],1.25,.03,.95,0,.03,0,{r:.01});c.add(skinOf(12,2,(u,v)=>[mix(.62,.2,u),.04+Math.sin(u*PI)*.2,mix(-.47,.47,v)]),['paper',{side:DS}]);
  const kn=s.part('knife',3.0,.12,2.0,[0,PI-.15,0]);kn.cyl(ALU,.11,1.5,-.4,0,0,{axis:'x',bevel:.04,seg:28});kn.cyl(['steel',{color:'#7d868c'}],.125,.4,.3,0,0,{axis:'x',bevel:.03,seg:28});kn.plate('chrome',[[.45,-.1],[1.05,.1],[.95,.1],[.45,.1]],.025,0,0,0,{bevel:.008})}

 { // solder between two joints, and braid
  const s=st('braidSet',1.2,.55,.1),q=s.at();q.group.scale.setScalar(1.9);H.bq=q.group;q.box(FR4,3.6,.3,1.9,.25,-.18,0,{r:.05});q.box(MASK,3.56,.03,1.86,.25,-.028,0,{r:.012});for(const x of [-.5,.5,1.5])joint(q.at(x),'good',{lead:.5});for(const x of [-1.35,1.85])s.box(ALU,.3,.55,2.4,x*1.9,-.32,0,{r:.05});
  const b=q.part('bridge');b.group.userData.keep=true;saddle(b,1);H.bridge=b.group;const w=q.part('braid');w.group.userData.keep=true;const t=w.at(0,0,0,[0,-PI/2,.0]);const tilt=t.at(.42,0,0,[0,0,-.0]);H.soak=braid(tilt,3.2,.5).soak;H.braid=w.group;const it=q.part('ironHover');it.group.userData.keep=true;iron(it,{w:.6}).tip('bright');H.hover=it.group}
 },{scale:1});
 H.group=out;out.updateMatrixWorld(true);
 const W=(g,x,y,z)=>g.localToWorld(V(x,y,z));
 /** Places in the room for what the student carries. */
 H.spotsFlux={joint:W(H.jq,.1,.1,.02),mask:W(H.jq,1.2,.03,-.4),tail:W(H.jq,-1.5,.58,0)};
 H.spotsIron={both:W(H.jq,.215,.07,-.06),leadOnly:W(H.jq,.17,.62,-.03),padOnly:W(H.jq,.5,.05,-.1)};
 H.spotsBraid={between:W(H.bq,0,.3,0),over:W(H.bq,.7,1.5,-.25),bare:W(H.bq,-.0,.03,.75)};
 H.attach=rig=>{for(const o of [H.fluxPen,H.ironG,H.braid])rig.world.attach(o)};
 /** Where the iron lies when it is in the stand. */
 const park=()=>{H.toolG.position.set(2.35,.69,-.71);H.toolG.rotation.set(0,-PI/2,.72);Rig.current?.rig.shade()};H.park=park;
 /** Hold the iron in the station picture, its tip at this place. */
 H.hold=(x,y,z)=>{H.toolG.position.set(x,y,z);H.toolG.rotation.set(0,-.7,.75);Rig.current?.rig.shade()};
 H.scene=(name,o={})=>{S.only(name);
  park();H.tool.tip(o.tip||'bright');H.smoke.visible=false;
  ['leadGold','leadOnce','leadTwice'].forEach((n,i)=>{H.leadSet[n](i);H[n].position.set(-1.2,.5,(i-1)*1.35+.25);H[n].rotation.set(0,0,0)});
  const j=name==='joint';H.lead(o.lead??.065);H.feed(o.fed??0);H.temp=o.temp??500;H.heat(o.heat?.[0]??0,o.heat?.[1]??0);H.fluxWet.visible=!!o.flux;H.wireG.visible=!!o.wire;H.wireG.position.set(-.24,.12,-.06);
  H.fluxPen.visible=j&&!!o.pen;H.fluxPen.position.copy(W(H.jq,.95,.75,.6));
  H.ironG.visible=j&&!!o.iron;H.ironG.rotation.set(0,.3,.93);H.ironG.position.copy(o.iron==='on'?H.spotsIron.both:W(H.jq,.95,.7,.3));H.iron.tip('bright');
  H.residue.visible=o.residue!==false;H.bridge.visible=o.bridge!==false;H.soak(false);H.braid.visible=name==='braid';H.braid.position.copy(W(H.bq,-1.0,.62,.95));H.braid.rotation.set(0,0,0);H.hover.position.set(.62,1.2,-.2);H.hover.rotation.set(0,.5,.85);
  Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 powerUnit:['Power unit','It keeps the tip at the heat you set, and it grounds the tip.'],ironStand:['Iron stand','The hot iron lives here, never on the bench.'],brassWool:['Brass wool','It wipes the hot tip clean.'],solderSpool:['Solder','Tin and lead wire with flux in its core.'],fumeFan:['Fume extractor','A fan and a filter that pull smoke away from you.'],fluxBottle:['Flux bottle','Rosin flux with a needle.'],wristStrap:['Wrist strap','It drains static from your body to ground.'],ironTool:['Soldering iron','Hot. Hold it by the grip only.'],
 tipNeedle:['Tip 1','A needle point.'],tipChisel:['Tip 2','A small chisel.'],tipWide:['Tip 3','A wide chisel for heavy work.'],
 leadGold:['Part 1','Bright gold leads.'],leadOnce:['Part 2','Dipped in solder once.'],leadTwice:['Part 3','Dipped in solder two times.'],solderPot:['Solder pot','A small pot of melted solder.'],
 board:['Board','A printed wiring board, cut through a hole.'],pad:['Pad','The copper ring around the hole. The copper runs through the hole to the other side.'],capacitor:['Capacitor','The part you solder in. Its leads come up through the board.'],lead:['Lead','The wire leg of the part.'],solder:['Solder','It joins the lead to the pad.'],fluxWet:['Flux','It cleans the metal while it gets hot.'],solderFeed:['Solder wire','Fed in by hand.'],ironHot:['Soldering iron','Hot. Hold it by the grip only.'],fluxPen:['Flux bottle','Rosin flux with a needle.'],
 testBoard:['Practice board','Six joints, made by different people.'],jointA:['Joint A','Look at its edge.'],jointB:['Joint B','Look at the board around it.'],jointC:['Joint C','Look at its shape.'],jointD:['Joint D','Look at its surface.'],jointE:['Joint E','Look between the leads.'],jointF:['Joint F','Look at the pad.'],
 residue:['Flux residue','Brown and sticky.'],cleanBrush:['Soft brush and alcohol','Natural bristles and isopropyl alcohol.'],wireBrush:['Steel brush','Stiff steel wires.'],sandPaper:['Sandpaper','Grit on paper.'],knife:['Knife','A sharp blade.'],
 bridge:['Solder bridge','Solder that joins two circuits.'],braid:['Desoldering braid','Fine copper strands, woven flat, with flux on them.'],ironHover:['Soldering iron','Hot. Hold it by the grip only.']});
})();
