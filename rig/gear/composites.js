/* The models for the lesson "Carbon fiber layup and repair": plies with real fiber directions, a warp clock, a ply stack, frozen rolls with their logs, a layup with a backing film, a vacuum bag layer by layer, a leak, a cure controller, a tap test, a scarf, repair plies, dust control and three joints with aluminum.
   Rig.Gear.composites() gives H. H.scene(name,how) puts one scene on the bench in a known state.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,{TOP,text,live,bench,stations,smooth,titleBlock}=Rig.Kit,G=Rig.Gear||(Rig.Gear={});
const CLEAN={dirt:[0,0,0,0],grain:[10,.004,.04,.02]},CARBON=['plastic',{color:'#23272b',rough:.36,coat:[.5,.25]}],CARBON2=['plastic',{color:'#3a4147',rough:.4,coat:[.4,.3]}],ALU=['aluminum',{color:'#c9d0d5',rough:.34,...CLEAN}],TOOL=['aluminum',{color:'#aab3ba',rough:.3,...CLEAN}],GREY=['aluminum',{color:'#59656d'}],DARK=['steel',{color:'#4c555c',rough:.42}],STEEL=['steel',{color:'#b9c1c7',rough:.32}],FOIL=['aluminum',{color:'#dfe5e8',rough:.24,...CLEAN}],FILM=['gloss',{color:'#3f8fd0',...CLEAN}],WHITE=['cloth',{color:'#f1efe8'}],GUM=['rubber',{color:'#e0c63a',rough:.5}],GLASS=['plastic',{color:'#cfe0c4',rough:.5}],SEAL=['rubber',{color:'#8d5b3c',rough:.42}],PRIMER=['paint',{color:'#93a03f',rough:.6,...CLEAN}],HOSE=['rubber',{color:'#2b3238'}];
/* One picture of parallel fibers. a is the angle from "straight away from you", to the right. */
const pics={};
const fibers=(w,d,a)=>{const key=[w,d,a].join();if(pics[key])return pics[key];let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 return pics[key]=Rig.print(Math.round(w*170),Math.round(d*170),(g,W,H)=>{g.fillStyle='#262b30';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.rotate(a*PI/180);const R=Math.hypot(W,H)/2+4;for(let x=-R;x<R;x+=5+rnd()*5){g.strokeStyle=['#15181b','#3b434a','#56616a','#7a8791'][Math.floor(rnd()*3.35)];g.lineWidth=1.5+rnd()*2.6;g.beginPath();g.moveTo(x,-R);g.lineTo(x,R);g.stroke()}g.restore()})};
/** A flat ply with its fibers drawn on top. */
const ply=(k,w,d,a,x,y,z,h=.05)=>{k.box(CARBON,w,h,d,x,y,z,{r:.008});k.print(fibers(w,d,a),w-.012,d-.012,x,y+h/2+.003,z,[-PI/2,0,0])};
const disk=(k,r,a,x,y,z,h=.05)=>{k.cyl(CARBON,r,h,x,y,z,{seg:64,bevel:.006});k.add(new T.CircleGeometry(r-.006,64),fibers(r*2,r*2,a),x,y+h/2+.003,z,[-PI/2,0,0])};

G.composites=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);
  const label=(s,words,x,z,w=1.5,y=.012,h=.5)=>s.print(Rig.print(Math.round(w*220),Math.round(h*220),(g,W,q)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,W,q);text(g,words,W/2,q/2+4,q*.56,'#16212b',{a:'center',w:800})}),w,h,x,y,z,[-PI/2,0,0]);
  const card=(s,name,x,y,z,w,h,mat,tilt=-.2)=>{const c=s.part(name,x,y,z,[tilt,0,0]);c.box('paper',w,h,.05,0,0,0,{r:.02});c.print(mat,w-.08,h-.06,0,0,.03);c.box(GREY,w*.5,.12,.6,0,-h/2-.02,-.1,{r:.04});return c};
  const paper=(w,h,draw)=>Rig.print(Math.round(w*230),Math.round(h*230),(g,W,q)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,W,q);draw(g,W,q)});

  { // three strips under a pull
   const s=st('stripSet',0,0,0);H.halves=[];
   [['stripAcross',-2.9,90],['stripAlong',0,0],['stripDiag',2.9,45]].forEach(([n,x,a],i)=>{const p=s.part(n,x,0,-.2);
    for(const q of [-1,1]){const h=p.at();h.group.userData.keep=true;if(n==='stripAcross')H.halves.push([h.group,q]);if(n==='stripAcross')ply(h,1.5,1.6,a,0,.16,q*.8,.1);else if(q>0)ply(h,1.5,3.2,a,0,.16,0,.1);h.box(STEEL,1.8,.34,.5,0,.18,q*1.75,{r:.05});for(const b of [-.55,.55]){h.cyl(DARK,.13,.12,b,.4,q*1.75,{seg:6,bevel:.02})}h.tube('steel',[V(0,.2,q*2),V(0,.2,q*2.35)],.07,{seg:14});h.ring('steel',.17,.05,0,.2,q*2.5,{axis:'y',seg:28})}
    label(s,'ABC'[i],x+1.2,1.75,.45,.012,.45)});
   H.pull=t=>{for(const [g,q] of H.halves)g.position.z=q*.3*t;Rig.current?.rig.shade()}}

  { // the warp clock and a round ply
   const s=st('clockSet',0,0,.1),p=s.part('layTool');p.box(TOOL,6.2,.22,4.7,0,.11,0,{r:.05});
   p.print(Rig.print(1000,1000,(g,w,h)=>{g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.strokeStyle=g.fillStyle='#16212b';g.lineWidth=6;g.beginPath();g.arc(0,0,350,0,PI*2);g.stroke();for(let a=-90;a<=90;a+=15){const r=a*PI/180,big=a%45===0;for(const f of [0,PI]){g.lineWidth=big?10:4;g.beginPath();g.moveTo(Math.sin(r+f)*350,-Math.cos(r+f)*350);g.lineTo(Math.sin(r+f)*(big?395:372),-Math.cos(r+f)*(big?395:372));g.stroke()}if(big)text(g,a>0&&a<90?'+45':a<0&&a>-90?'-45':String(Math.abs(a)),Math.sin(r)*446,-Math.cos(r)*446,64,'#16212b',{a:'center',w:800})}g.restore()},{transparent:true}),4.7,4.7,0,.228,0,[-PI/2,0,0]);
   const d=s.part('turnPly',0,.27,0);d.group.userData.keep=true;H.ply=d.group;disk(d,1.5,0,0,0,0,.05);d.print(Rig.print(120,600,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#ffd23f';g.fillRect(w/2-9,90,18,h-110);g.beginPath();g.moveTo(w/2,6);g.lineTo(w-14,100);g.lineTo(14,100);g.fill()},{transparent:true}),.5,2.6,0,.034,0,[-PI/2,0,0]);
   const table=s.part('plyTable',0,1.05,-2.75,[-.2,0,0]);table.box('paper',4.8,1.9,.05,0,0,0,{r:.02});table.print(paper(4.8,1.9,(g,w,h)=>{text(g,'PLY TABLE',36,48,46,'#5b6770');[['PLY','1','2','3','4'],['ANGLE','0','+45','-45','90']].forEach((r,j)=>r.forEach((q,i)=>{const x=36+(i?190+i*165:0);if(i===2){g.fillStyle='#ffe58a';if(!j)g.fillRect(x-80,88,160,160)}text(g,q,i?x:x,130+j*80,i?64:46,i===2?'#b5161c':'#16212b',{a:i?'center':'left',w:800})}));titleBlock(g,w-20,h-14,560,130,{title:'TEST LAMINATE',no:'H5-331',rev:'A',sheet:'1',color:'#16212b'})}),4.7,1.84,0,0,.03);table.box(GREY,2.4,.12,.6,0,-.97,-.1,{r:.04});
   H.turn=a=>{H.angle=a;H.ply.rotation.y=-a*PI/180;Rig.current?.rig.shade()}}

  { // half a stack and the plies that finish it
   const s=st('stackSet',0,0,0);
   const scr=live(1150,520,(g,w,h,q)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,h);const L=['0','+45','-45','90'],n=q.n??0;text(g,'PLY TABLE, 8 PLIES',36,44,44,'#5b6770');text(g,'Designed by J. A. Orcutt',w-30,44,32,'#5b6770',{a:'right'});for(let i=0;i<8;i++){const y=h-34-i*51,x=300,on=i<4+n;g.fillStyle=on?(i<4?'#2f3a42':'#1c6b3a'):'#e3dfd1';g.fillRect(x,y-22,560,42);text(g,'Ply '+(i+1),x-24,y,38,'#16212b',{a:'right',w:800});text(g,on?(i<4?L[i]:['90','-45','+45','0'][i-4]):'?',x+280,y,40,on?'#fff':'#5b6770',{a:'center',w:800})}const m=h-34-3.5*51;g.strokeStyle='#b5161c';g.lineWidth=5;g.setLineDash([18,12]);g.beginPath();g.moveTo(190,m);g.lineTo(900,m);g.stroke();g.setLineDash([]);text(g,'MIDDLE',915,m,42,'#b5161c',{w:800})});
   H.fill=n=>scr.set({n});card(s,'stackCard',0,1.45,-1.9,5.8,2.64,scr.m,-.16);
   [['pc0',-2.85,0,'0'],['pcP45',-.95,45,'+45'],['pc90',.95,90,'90'],['pcM45',2.85,-45,'-45']].forEach(([n,x,a,t])=>{const p=s.part(n,x,0,.55);ply(p,1.6,1.6,a,0,.05,0);label(s,t,x,1.85,1,.012,.5)})}

  { // two cured plates
   const s=st('warpSet',0,0,0);const a=s.part('warpFlat',-1.9,0,0);ply(a,3,2.4,0,0,.06,0,.09);
   const b=s.part('warpBent',2,0,0),R=3.1,n=20,pt=[];for(let i=0;i<=n;i++){const f=(i/n-.5)*1.05;pt.push([Math.sin(f)*R,R-Math.cos(f)*R+.02])}for(let i=n;i>=0;i--){const f=(i/n-.5)*1.05;pt.push([Math.sin(f)*(R-.09),R-Math.cos(f)*(R-.09)+.02])}b.plate(CARBON2,pt,2.4,0,0,0,{bevel:.004});label(s,'Symmetric',-1.9,1.75,2.2);label(s,'Not symmetric',2,1.75,2.7)}

  { // three rolls from the freezer
   const s=st('rollSet',0,0,0);
   [['rollA',-3.05,'236',0],['rollB',0,'120',0],['rollC',3.05,'120',1]].forEach(([n,x,h,gap],i)=>{const p=s.part(n,x,0,0);p.cyl(FOIL,.6,2.2,0,.62,-.85,{axis:'x',seg:48,bevel:.1});for(const q of [-1,1]){p.box(FOIL,.34,.03,1.1,q*1.22,.62,-.85,{r:.012})}for(let j=0;j<7;j++)p.ring(FOIL,.605,.016,-.9+j*.3,.62,-.85,{axis:'x',seg:40});p.print(Rig.print(500,220,(g,w,q)=>{g.fillStyle='#c8282b';g.fillRect(0,0,w,q);text(g,'KEEP FROZEN',w/2,72,56,'#fff',{a:'center',w:800});text(g,'0°F OR COLDER',w/2,155,50,'#fff',{a:'center',w:800})}),1.3,.57,0,.86,-.27,[-.42,0,0]);
    p.box('paper',2.6,.03,1.9,0,.02,1.2,{r:.01});p.print(Rig.print(780,570,(g,w,q)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,q);text(g,'ROLL '+'ABC'[i],30,50,64,'#b5161c',{w:800});text(g,'OUT TIME LOG',w-30,50,44,'#5b6770',{a:'right'});const rows=[['Mon','OUT 7:00','IN 15:00'],['Tue','OUT 7:00',gap?'IN  ?':'IN 15:00']];rows.forEach((r,j)=>{const y=140+j*76;g.fillStyle=j===1&&gap?'#ffdf70':'#ece7d8';g.fillRect(24,y-34,w-48,68);text(g,r[0],44,y,48,'#16212b');text(g,r[1],190,y,48,'#16212b');text(g,r[2],w-44,y,48,'#16212b',{a:'right',w:800})});text(g,'TOTAL OUT',30,320,48,'#5b6770');text(g,h+' h',w-30,320,92,'#16212b',{a:'right',w:800});text(g,'LIMIT',30,430,48,'#5b6770');text(g,'240 h',w-30,430,92,'#16212b',{a:'right',w:800});text(g,'Designed by J. A. Orcutt',30,525,34,'#5b6770')}),2.54,1.86,0,.038,1.2,[-PI/2,0,0])})}

  { // a cold bag
   const s=st('bagSet',0,0,.1),b=s.part('coldBag');b.box(FOIL,5.4,.7,2.7,0,.4,0,{r:.34,s:7});for(const q of [-1,1])b.box(FOIL,.5,.04,2.7,q*2.85,.4,0,{r:.015});let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){const x=(rnd()-.5)*4.6,z=(rnd()-.5)*2,q=.02+rnd()*.045;b.ball(['glass',{color:'#eaf6fb'}],q,x,.752,z,{seg:10})}
   b.print(Rig.print(900,420,(g,w,h)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,h);g.fillStyle='#c8282b';g.fillRect(0,0,w,96);text(g,'CARBON PREPREG',w/2,52,68,'#fff',{a:'center',w:800});text(g,'Out of the freezer: 7:00',40,170,60,'#16212b',{w:800});text(g,'Now: 8:00',40,260,60,'#16212b',{w:800});text(g,'Designed by J. A. Orcutt',40,365,38,'#5b6770')}),2.5,1.17,0,.756,.1,[-PI/2,0,0]);
   const t=s.part('bagTherm',2.5,.95,-2.0,[-.12,0,0]);t.box(['plastic',{color:'#e8ebec'}],1.9,1.5,.3,0,0,0,{r:.14,s:5});const m=live(440,300,(g,w,h,q)=>{g.fillStyle='#c9d3c2';g.fillRect(0,0,w,h);text(g,'BAG',24,40,40,'#3b453c');text(g,String(Math.round(q.v??38)),w-90,h/2+30,180,'#16212b',{a:'right',w:800});text(g,'°F',w-14,h/2-20,70,'#16212b',{a:'right',w:800})});t.print(m.m,1.6,1.1,0,.04,.156);t.tube(HOSE,[V(-.9,-.4,.05),V(-1.5,-.7,.5),V(-1.4,-.25,1.35)],.035,{soft:true,seg:10});H.bagTemp=v=>m.set({v})}

  { // four plies like stairs, one with its film
   const s=st('filmSet',0,0,.1),p=s.part('filmTool');p.box(TOOL,7.6,.2,3.9,.1,.1,0,{r:.05});const A=[0,45,-45,90];
   A.forEach((a,i)=>{const q=s.part('lay'+(i+1),-.0,.2,0);if(i===3){q.group.userData.keep=true;H.lay4=q.group}const w=6.4-i*1.55;ply(q,w,2.8,a,-3.1+w/2+.2,.05+i*.06,0,.055)});
   const f=s.part('leftFilm',0,.2,0);f.group.userData.keep=true;H.film=f.group;{const w=6.4-2*1.55;f.box(FILM,w,.014,2.8,-3.1+w/2+.2,.05+2*.06+.036,0,{r:.004})}
   ['1','2','3','4'].forEach((t,i)=>{const w=6.4-i*1.55;label(s,t,-3.1+w+.2-.78,1.68,.5,.206,.42)});
   const tr=s.part('filmTray',3.1,0,2.65);tr.box(GREY,2.2,.1,1,0,.05,0,{r:.04});for(let i=0;i<3;i++)tr.box(FILM,1.8,.012,.75,-.03+i*.05,.115+i*.03,-.02+i*.03,{r:.004,rot:[0,.05*i-.05,.02*i]});label(s,'3 films',.9,2.65,1.5)}

  { // the vacuum bag, layer by layer
   const s=st('vacSet',0,0,0),t=s.part('vacTool');t.box(TOOL,6.6,.2,2.5,0,.1,-1.3,{r:.05});ply(t,4.4,1.7,45,0,.23,-1.3,.07);for(const [w,d,x,z] of [[5.6,.16,0,-.22],[5.6,.16,0,-2.38],[.16,2.3,-2.75,-1.3],[.16,2.3,2.75,-1.3]])t.box(GUM,w,.07,d,x,.235,z,{r:.02});
   const L=[['vPerf',-2.95],['vBleed',-1.475],['vSolid',0],['vBreath',1.475],['vBag',2.95]],pic=(c,fn)=>Rig.print(400,400,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);fn&&fn(g,w,h)});
   const M={vPerf:[['gloss',{color:'#c8404a',...CLEAN}],.02,pic('#c8404a',(g,w,h)=>{g.fillStyle='#4a1016';for(let x=20;x<w;x+=36)for(let y=20;y<h;y+=36){g.beginPath();g.arc(x,y,5,0,7);g.fill()}})],vBleed:[['cloth',{color:'#e6dcc3'}],.05,pic('#e6dcc3',(g,w,h)=>{g.strokeStyle='#c9bb99';g.lineWidth=2;for(let i=0;i<w;i+=10){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}})],vSolid:[FILM,.02,null],vBreath:[WHITE,.17,null],vBag:[['gloss',{color:'#58b08c',...CLEAN}],.02,null]};
   H.layers={};const names={vPerf:'Film, holes',vBleed:'Bleeder',vSolid:'Film, solid',vBreath:'Breather',vBag:'Bag'},order=['vPerf','vBleed','vSolid','vBreath','vBag'],show=[2,0,4,1,3];
   show.forEach((o,i)=>{const n=order[o],x=L[i][1],[m,h,pc]=M[n],p=s.part(n,x,0,1.05);p.box(m,1.25,h,1.15,0,h/2+.01,0,{r:Math.min(.04,h/2.2)});if(pc)p.print(pc,1.2,1.1,0,h+.014,0,[-PI/2,0,0]);label(s,names[n],x,2.0,1.36,.012,.35);
    const w=o===4?5.7:4.5+o*.08,d=o===4?2.45:1.8+o*.04,q=s.part(n+'On',0,.42+o*.3,-1.3);q.group.userData.keep=true;H.layers[n]=q.group;q.box(m,w,Math.max(h,.03),d,0,0,0,{r:Math.min(.04,h/2.2)});if(pc)q.print(pc,w-.02,d-.02,0,Math.max(h,.03)/2+.004,0,[-PI/2,0,0])});
   H.lay=n=>{order.forEach(q=>H.layers[q].visible=n.includes(q));Rig.current?.rig.shade()};H.order=order}

  { // the bagged part with a leak
   const s=st('leakSet',0,0,.1),p=s.part('leakTool');p.box(TOOL,8.4,.2,4,0,.1,0,{r:.05});
   const b=s.part('bagged');b.box(['gloss',{color:'#dff0e6',...CLEAN}],6.4,.05,2.9,0,.235,0,{r:.02});b.box(['gloss',{color:'#e9f3ec',...CLEAN}],4.7,.34,1.9,0,.34,0,{r:.15,s:6});for(const [x0,z0,x1,z1] of [[-2.2,.8,-3.1,1.35],[2.2,-.8,3.1,-1.35],[-2.2,-.8,-3.1,-1.35],[0,.9,.1,1.4],[-1.2,-.9,-1.3,-1.4],[1.3,-.9,1.4,-1.4],[2.25,.1,3.1,.15]])b.tube(['gloss',{color:'#dff0e6',...CLEAN}],[V(x0,.42,z0),V((x0+x1)/2,.34,(z0+z1)/2),V(x1,.26,z1)],.05,{soft:true,seg:10});
   const g=s.part('gumTape');for(const [w,d,x,z] of [[6.7,.24,0,1.52],[6.7,.24,0,-1.52],[.24,3.2,-3.28,0],[.24,3.2,3.28,0]])g.box(GUM,w,.09,d,x,.255,z,{r:.03});
   const o=s.part('leakSpot',1.6,.25,1.5);o.group.userData.keep=true;H.leak=o.group;o.tube(['gloss',{color:'#dff0e6',...CLEAN}],[V(-.3,.02,.14),V(-.17,.12,.14),V(0,.26,.14),V(.17,.12,.14),V(.3,.02,.14)],.045,{soft:true,seg:12});o.add(new T.CircleGeometry(.14,26),['plastic',{color:'#0c0f11'}],0,.1,.13);o.tube(['gloss',{color:'#dff0e6',...CLEAN}],[V(0,.24,.14),V(0,.2,-.3),V(-.05,.14,-.75)],.07,{soft:true,seg:12});
   const v=s.part('vacPort',-1.5,.5,-.1);v.cyl(ALU,.3,.14,0,.07,0,{seg:40,bevel:.03});v.cyl(['brass'],.13,.3,0,.28,0,{seg:6,bevel:.02});v.tube(HOSE,[V(0,.4,0),V(0,.9,0),V(-.5,1.2,-.7),V(-1,.9,-1.6)],.1,{soft:true,seg:16});
   const m=s.part('vacGauge',1.9,1.55,-2.4,[-.12,0,0]);m.cyl(DARK,1.2,.3,0,0,-.1,{axis:'z',seg:64,bevel:.06});m.ring('steel',1.17,.07,0,0,.06,{axis:'z',seg:64});const scr=live(600,600,(g,w,h,q)=>{g.save();g.fillStyle='#f7f4ea';g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.fill();g.translate(w/2,h/2);for(let i=0;i<=30;i+=1){const a=(-135+i*9)*PI/180,b=i%5===0;g.strokeStyle='#16212b';g.lineWidth=b?8:3;g.beginPath();g.moveTo(Math.sin(a)*270,-Math.cos(a)*270);g.lineTo(Math.sin(a)*(b?230:248),-Math.cos(a)*(b?230:248));g.stroke();if(b)text(g,String(i),Math.sin(a)*188,-Math.cos(a)*188,54,'#16212b',{a:'center',w:800})}text(g,'in. Hg',0,110,48,'#5b6770',{a:'center'});text(g,'VACUUM',0,-95,40,'#5b6770',{a:'center'});const a=(-135+(q.v??28)*9)*PI/180;g.strokeStyle='#b5161c';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(-Math.sin(a)*40,Math.cos(a)*40);g.lineTo(Math.sin(a)*235,-Math.cos(a)*235);g.stroke();g.fillStyle='#16212b';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.restore()});m.add(new T.CircleGeometry(1.1,64),scr.m,0,0,.07);m.box(GREY,1.4,.16,.9,0,-1.42,0,{r:.05});m.box(GREY,.3,.5,.2,0,-1.2,-.1,{r:.04});H.vac=v=>{H.hg=v;scr.set({v})}}

  { // the cure controller
   const s=st('cureSet',0,0,0),b=s.part('cureBox',0,1.75,-.6,[-.1,0,0]);b.box(['powder',{color:'#3d4a54'}],6.4,3.4,.9,0,0,0,{r:.12,s:5});b.box(DARK,6,.12,.95,0,-1.76,0,{r:.03});for(const q of [-1,1])b.tube(STEEL,[V(q*3.25,1,.2),V(q*3.5,1,.35),V(q*3.5,-1,.35),V(q*3.25,-1,.2)],.07,{bend:.15,seg:12});
   const T0=70,scr=live(1200,680,(g,w,h,q)=>{const r=q.r??8,t=q.t??0;g.fillStyle='#0f1b22';g.fillRect(0,0,w,h);const X=m=>110+m/360*(w-150),Y=f=>h-90-(f-50)/250*(h-170);g.strokeStyle='#27404c';g.lineWidth=2;for(let m=0;m<=360;m+=60){g.beginPath();g.moveTo(X(m),Y(50));g.lineTo(X(m),Y(300));g.stroke();text(g,String(m),X(m),h-58,34,'#8fb0be',{a:'center'})}for(const f of [50,100,150,200,250,300]){g.beginPath();g.moveTo(X(0),Y(f));g.lineTo(X(360),Y(f));g.stroke();text(g,String(f),X(0)-14,Y(f),34,'#8fb0be',{a:'right'})}text(g,'°F',30,40,40,'#8fb0be');text(g,'minutes',w-30,h-22,34,'#8fb0be',{a:'right'});g.strokeStyle='#ffd23f';g.lineWidth=5;g.setLineDash([14,10]);g.beginPath();g.moveTo(X(60),Y(50));g.lineTo(X(60),Y(300));g.stroke();g.setLineDash([]);text(g,'GOAL',X(60)+12,Y(287),36,'#ffd23f',{w:800});const up=(250-T0)/r,hold=180,down=(250-120)/4,at=m=>m<up?T0+r*m:m<up+hold?250:Math.max(250-4*(m-up-hold),70),end=t>0?t*(up+hold+down):up+25;g.strokeStyle='#6fe3ff';g.lineWidth=9;g.beginPath();for(let m=0;m<=Math.min(end,360);m+=.5)g[m?'lineTo':'moveTo'](X(m),Y(at(m)));g.stroke();if(t>0)text(g,Math.round(at(end))+' °F',w-40,44,64,'#6fe3ff',{a:'right',w:800});else text(g,r+' °F a minute',w-40,44,60,'#6fe3ff',{a:'right',w:800})},{glow:.5});
   b.print(scr.m,4.7,2.66,-.55,.15,.456);b.cyl(DARK,.34,.22,2.45,.75,.5,{axis:'z',seg:40,bevel:.05});b.box(WHITE,.05,.26,.03,2.45,.86,.62,{r:.01});for(const [y,c] of [[-.2,'#2f9e58'],[-.85,'#c8282b']])b.cyl(['plastic',{color:c}],.2,.14,2.45,y,.5,{axis:'z',seg:30,bevel:.04});b.print(Rig.print(500,90,(g,w,h)=>{g.fillStyle='#3d4a54';g.fillRect(0,0,w,h);text(g,'CURE CONTROL',w/2,h/2,50,'#f4f1e6',{a:'center',w:800})}),1.9,.34,-1.9,-1.42,.456);
   const p=s.part('curePart',.3,0,1.75);p.box(TOOL,4.4,.14,1.3,0,.07,0,{r:.04});p.box(['gloss',{color:'#dff0e6',...CLEAN}],3.2,.2,.85,0,.22,0,{r:.09});for(const x of [-1.2,0,1.2])p.tube(['plastic',{color:'#e0a72e'}],[V(x,.33,.1),V(x+.1,.45,-.6),V(x*.8,.35,-1.6)],.03,{soft:true,seg:8});
   H.ramp=r=>{H.rate=r;scr.set({r,t:0})};H.cure=t=>scr.set({r:H.rate,t})}

  { // the tap test
   const s=st('tapSet',0,0,.2),p=s.part('tapPanel');p.box(CARBON2,8.8,.08,2.5,0,.66,.3,{r:.02});p.box(['paper',{color:'#d9c08a'}],8.76,.5,2.46,0,.37,.3,{r:.01});p.box(CARBON2,8.8,.08,2.5,0,.08,.3,{r:.02});for(let i=0;i<44;i++)p.box(['paper',{color:'#a98d55'}],.02,.5,.01,-4.3+i*.2,.37,1.536,{r:.002});
   ['tap1','tap2','tap3','tap4'].forEach((n,i)=>{const x=-3+i*2,q=s.part(n,x,.7,.3);q.ring(['paint',{color:'#f4f1e6'}],.55,.02,0,.005,0,{axis:'y',seg:56});q.print(Rig.print(140,140,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,String(i+1),w/2,h/2+4,120,'#f4f1e6',{a:'center',w:800})},{transparent:true}),.55,.55,0,.012,0,[-PI/2,0,0]);
    const c=s.part(n+'Card',x,1.35,-1.75,[-.12,0,0]);c.box('paper',1.8,1.4,.05,0,0,0,{r:.02});c.print(Rig.print(440,340,(g,w,h)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,w,h);const [amp,f,dec]=i===1?[70,.045,.012]:i===3?[118,.30,.016]:[118,.19,.011];g.strokeStyle='#27463a';g.lineWidth=3;g.beginPath();g.moveTo(10,h/2+20);g.lineTo(w-10,h/2+20);g.stroke();g.strokeStyle='#8df0b4';g.lineWidth=6;g.lineJoin='round';g.beginPath();for(let q=0;q<w-40;q++)g[q?'lineTo':'moveTo'](20+q,h/2+20-Math.sin(q*f)*amp*Math.exp(-q*dec));g.stroke();text(g,'SPOT '+(i+1),20,32,40,'#8df0b4',{w:800})}),1.74,1.34,0,0,.03);c.box(GREY,.9,.12,.5,0,-.7,-.1,{r:.04})});
   const h=s.part('tapHammer',-1,.75,.35,[0,.5,0]);h.group.userData.keep=true;H.hammer=h.group;h.lathe(STEEL,[[0,.62],[.14,.62,.04],[.16,.2,.03],[.09,.02,.05],[0,0]],0,0,0,{seg:32});h.tube(['wood',{axis:'z',color:'#b07a3c'}],[V(0,.42,.1),V(0,.5,1.1),V(0,.55,2.1)],.075,{soft:true,seg:18});
   const o=s.part('tapMap',-1,.715,.3);o.group.userData.keep=true;H.map=o.group;const pts=[];for(let i=0;i<=30;i++){const a=i/30*PI*2,r=.72+.1*Math.sin(a*3)+.06*Math.cos(a*5);pts.push(V(Math.cos(a)*r*1.15,0,Math.sin(a)*r))}o.tube(['paint',{color:'#ff5a4f'}],pts,.022,{soft:true,seg:8});label(s,'Drawing note: solid block under spot 4',.9,2.15,5.4,.012,.42)}

  { // the scarf, cut open
   const s=st('scarfSet',0,.0,.1);s.box(TOOL,9.2,.2,2.6,0,.1,-.5,{r:.04});const X0=-4.4,XB=2.5,U=1.9,N=8,hh=.13;H.steps=[];
   const p=s.part('scarfSkin');for(let i=0;i<N;i++){const q=p.at(X0,.2+hh*(i+.5),-.5);q.group.userData.keep=true;q.box(i%2?CARBON2:CARBON,1,hh-.006,2.2,.5,0,0,{r:.003});H.steps.push(q.group)}
   const r=s.part('scarfRuler');r.box(['plastic',{color:'#f2e6b8'}],7.06,.05,.92,-1.0,.04,1.55,{r:.02});r.print(Rig.print(1400,170,(g,w,h)=>{g.fillStyle='#f2e6b8';g.fillRect(0,0,w,h);const u=U*200;for(let i=0;i<=35;i++){const x=w-20-i*u/10*1;if(x<10)break;const b=i%10===0,m=i%5===0;g.fillStyle='#16212b';g.fillRect(x-(b?3:1.5),0,b?6:3,b?70:m?52:34);if(b)text(g,String(i/10),x+(i?0:-14),112,72,'#16212b',{a:i?'center':'right',w:800})}text(g,'INCHES',120,140,34,'#5b6770')}),6.98,.85,-1.0,.07,1.55,[-PI/2,0,0]);
   r.group.position.x=0;H.scarf=L=>{H.len=L;H.steps.forEach((g,i)=>{g.scale.x=XB-L*U*(i+.5)/N-X0});Rig.current?.rig.shade()};H.X={XB,U}
   const e=s.part('scarfNote',.2,2.35,-1.95,[-.1,0,0]);e.box('paper',5.2,1.5,.05,0,0,0,{r:.02});e.print(paper(5.2,1.5,(g,w,h)=>{text(g,'REPAIR SHEET',34,46,44,'#5b6770');text(g,'Depth of damage: 0.040 in.',34,130,74,'#16212b',{w:800});text(g,'Taper: 50 to 1',34,220,74,'#b5161c',{w:800});text(g,'Height drawn larger than real',34,300,42,'#5b6770');text(g,'Designed by J. A. Orcutt',w-30,46,34,'#5b6770',{a:'right'})}),5.12,1.44,0,0,.03);e.box(GREY,.2,1.1,.2,0,-1.2,-.12,{r:.04});e.box(GREY,2.4,.14,.8,0,-1.72,-.1,{r:.04})}

  { // the repair plies
   const s=st('plySet',0,0,0),K=.2,p=s.part('dish',0,0,-1.25);p.box(CARBON2,6.2,.3,2.9,0,.15,0,{r:.03});
   const R=[['rp1',3.5,0],['rp2',4.5,45],['rp3',5.5,45],['rp4',6.5,0]],scale=.21;for(let i=3;i>=0;i--){const r=R[i][1]*scale;p.cyl(['plastic',{color:['#12161a','#1c2126','#283037','#36414a'][i],rough:.5}],r+.03,.012,0,.302+(3-i)*.004,0,{seg:72,bevel:.001});p.ring(['paint',{color:'#8fa0ab'}],r+.03,.008,0,.31+(3-i)*.004,0,{axis:'y',seg:72})}
   H.put={};[['rp3',-3.05],['rp1',-1.2],['rp4',.95],['rp2',3.15]].forEach(([n,x])=>{const [,d,a]=R.find(q=>q[0]===n),q=s.part(n,x,0,1.25);disk(q,d*.145,a,0,.05,0,.05);label(s,d+' in.',x,2.4,1.2,.012,.45)});
   R.forEach(([n,d,a],i)=>{const q=s.part(n+'In',0,.332+i*.016,-1.25);q.group.userData.keep=true;H.put[n]=q.group;disk(q,d*scale,a,0,0,0,.014)});H.patch=l=>{for(const n in H.put)H.put[n].visible=l.includes(n);Rig.current?.rig.shade()}}

  { // three ways to sand
   const s=st('dustSet',0,0,0);
   const body=(q,c)=>{q.lathe(['plastic',{color:c}],[[0,1.3],[.42,1.28,.12],[.56,1.0,.1],[.36,.72,.12],[.4,.4,.08],[0,.4]],0,0,0,{seg:48});q.cyl(DARK,.66,.12,0,.32,0,{seg:56,bevel:.03});q.cyl(['cloth',{color:'#b9854a'}],.65,.05,0,.235,0,{seg:56,bevel:.01})};
   [['dustGood',-3],['dustElectric',0],['dustBlow',3]].forEach(([n,x],i)=>{const p=s.part(n,x,0,-.1);ply(p,2.5,2.6,45,0,.05,.1,.1);p.cyl(['plastic',{color:'#4b5157'}],.9,.006,.1,.108,.3,{seg:56,bevel:.001});const q=p.at(0,.0,-.1);body(q,['#2f7fb0','#d0762c','#2f7fb0'][i]);
    if(i===0){q.sleeve(['plastic',{color:'#a9b7bf'}],.74,.2,.05,0,.33,0,{seg:56,bevel:.02});const pts=[V(.6,.4,-.3),V(.95,.6,-.7),V(.85,1.5,-1.3),V(.2,1.9,-1.8),V(-.3,1.5,-2.3)];q.tube(['plastic',{color:'#b7c4cb',rough:.4}],pts,.2,{soft:true,seg:22});const c=new T.CatmullRomCurve3(pts);for(let j=1;j<26;j++){const a=c.getPoint(j/26),d=c.getTangent(j/26),r=new T.TorusGeometry(.2,.022,8,24),m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),d));r.applyMatrix4(m);q.add(r,['plastic',{color:'#7f8d95'}],a.x,a.y,a.z)}q.tube(HOSE,[V(-.3,1.15,-.3),V(-.6,1.4,-.9),V(-.7,.8,-1.8)],.07,{soft:true,seg:12})}
    if(i===1){for(let j=0;j<9;j++)q.box(['plastic',{color:'#1b1f22'}],.025,.2,.05,Math.cos(.6+j*.24)*.5,1.05,Math.sin(.6+j*.24)*.5,{r:.008,rot:[0,-(.6+j*.24),0]});q.tube(HOSE,[V(0,1.2,-.3),V(.1,1.6,-.8),V(.5,.9,-1.5),V(.7,.1,-1.9)],.055,{soft:true,seg:12});const u=q.at(.95,.12,-1.75,[0,.4,0]);u.box(['plastic',{color:'#1b1f22'}],.45,.24,.3,0,0,0,{r:.06});for(const z of [-.08,.08])u.box(['brass'],.26,.09,.02,.33,0,z,{r:.004})}
    if(i===2){q.tube(HOSE,[V(-.3,1.15,-.3),V(-.6,1.4,-.9),V(-.7,.8,-1.8)],.07,{soft:true,seg:12});const g=p.at(.75,.75,1.25,[0,.5,.1]);g.tube(STEEL,[V(-.75,.25,0),V(-.2,.25,0)],.045,{seg:12});g.box(['plastic',{color:'#c33236'}],.55,.26,.24,.1,.25,0,{r:.08});g.box(['plastic',{color:'#c33236'}],.26,.75,.22,.28,-.12,0,{r:.08});g.tube(STEEL,[V(.05,.1,0),V(.0,-.1,0),V(.08,-.28,0)],.03,{soft:true,seg:8})}
    let r=5+i;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const num=[6,46,150][i];for(let j=0;j<num;j++){const a=rnd()*PI*2,d=.7+rnd()*(i===2?1:.45);p.ball(['plastic',{color:'#15181b',rough:.9}],.012+rnd()*.018,clamp(Math.cos(a)*d,-1.2,1.2),i===2?.12+rnd()*1.5:.115,clamp(Math.sin(a)*d,-1.1,1.3),{seg:6})}label(s,'ABC'[i],x,1.85,.6)})}

  { // aluminum on carbon, cut open
   const s=st('galvSet',0,0,.1);
   [['galvBare',-2.75],['galvSteel',.15],['galvGood',3.05]].forEach(([n,x],i)=>{const p=s.part(n,x,.35,0),W=2.7,D=2;s.box(GREY,1.7,.36,1.2,x,.18,0,{r:.04});for(let j=0;j<6;j++)p.box(j%2?CARBON2:CARBON,W,.08,D,0,.04+j*.08,0,{r:.003});const y=i===2?.62:.48;if(i===2){p.box(GLASS,2.1,.06,D,-.2,.51,0,{r:.003});p.box(SEAL,1.9,.08,D-.004,-.25,.58,0,{r:.004})}p.box(i===2?PRIMER:ALU,1.9,.3,D,-.25,y+.15,0,{r:.012});p.box(i===2?PRIMER:ALU,.3,1.1,D,-1.05,y+.75,0,{r:.012});
    const b=p.at(.15,y+.3,.2);if(i!==0){b.cyl(STEEL,.4,.05,0,.025,0,{seg:40,bevel:.01});b.cyl(STEEL,.27,.2,0,.15,0,{seg:6,bevel:.03})}else b.lathe(ALU,[[0,.24],[.3,.22,.12],[.45,.05,.06],[.45,0],[0,0]],0,0,0,{seg:40});if(i===2)b.ring(SEAL,.42,.06,0,.02,0,{axis:'y',seg:40});
    if(i<2){let r=3+i;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let j=0;j<(i?230:420);j++){const f=rnd();p.ball(['paint',{color:j%3?'#eef0ea':'#d6dcd4',rough:.95}],.01+rnd()*rnd()*.045,-1.18+f*1.9,.485+rnd()*.05,D/2-.01+rnd()*.05,{seg:6});if(j%3===0)p.ball(['paint',{color:'#eef0ea',rough:.95}],.01+rnd()*rnd()*.045,.7+rnd()*.12,.49+rnd()*.02,(rnd()-.5)*D,{seg:6})}for(let j=0;j<7;j++)p.ball(['plastic',{color:'#596066'}],.025+.012*(j%3),-1+j*.27,.56,D/2-.012,{seg:10})}label(s,'ABC'[i],x,1.75,.6)})}

  // the seam roller that the student carries
  const t=part('seamRoller');t.group.userData.keep=true;H.roller=t.group;t.cyl(['wood',{axis:'x',color:'#c08a4e'}],.2,.36,0,.2,0,{axis:'x',seg:36,bevel:.04});t.cyl('steel',.05,.6,0,.2,0,{axis:'x',seg:14});for(const x of [-.25,.25])t.tube('steel',[V(x,.2,0),V(x,.42,.3),V(0,.6,.6)],.04,{soft:true,seg:10});t.tube(['wood',{color:'#8d4a2c'}],[V(0,.6,.58),V(0,.95,1.15),V(0,1.25,1.7)],.13,{soft:true,seg:20});
 },{scale:1});
 H.group=out;H.attach=rig=>rig.world.attach(H.roller);
 H.leakSpots=()=>({corner:V(-3.25,TOP+.32,1.6),port:V(-1.5,TOP+.9,0),pleat:V(1.6,TOP+.36,1.65),side:V(3.28,TOP+.32,.1)});
 /** Put one scene on the bench in a known state. */
 H.scene=(name,o={})=>{S.only(name);H.roller.visible=name==='leak'&&!o.fixed;
  if(name==='strip')H.pull(o.pull??0);
  if(name==='clock')H.turn(o.angle??0);
  if(name==='stack')H.fill(o.n??0);
  if(name==='bag')H.bagTemp(o.temp??38);
  if(name==='film'){H.lay4.visible=true;H.film.visible=!o.clean;H.film.position.set(0,TOP*0+.2,0);H.film.rotation.set(0,0,0)}
  if(name==='vac')H.lay(o.on||[]);
  if(name==='leak'){H.vac(o.hg??23);H.leak.visible=!o.fixed;H.roller.position.set(3.4,TOP+.4,2.4)}
  if(name==='cure')H.ramp(o.rate??8);
  if(name==='tap'){H.map.visible=!!o.map;H.hammer.visible=!!o.map}
  if(name==='scarf')H.scarf(o.len??.4);
  if(name==='ply')H.patch(o.on||[]);
  Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 stripAcross:['Strip A','Look at the direction of the lines.'],stripAlong:['Strip B','Look at the direction of the lines.'],stripDiag:['Strip C','Look at the direction of the lines.'],
 layTool:['Layup tool','The part takes its shape from this plate. The clock is printed on it.'],turnPly:['Test ply','The yellow arrow shows the fibers.'],plyTable:['Ply table','One angle for each ply.'],
 stackCard:['Ply table','Eight plies. Ply 1 lies on the tool.'],pc0:['Ply at 0','Fibers straight ahead.'],pcP45:['Ply at +45','Fibers lean to the right.'],pc90:['Ply at 90','Fibers side to side.'],pcM45:['Ply at -45','Fibers lean to the left.'],warpFlat:['Plate 1','Cooled flat.'],warpBent:['Plate 2','Curled when it cooled.'],
 rollA:['Roll A','236 hours out.'],rollB:['Roll B','120 hours out.'],rollC:['Roll C','Read every line of its log.'],
 coldBag:['Sealed bag','A roll of prepreg is inside.'],bagTherm:['Bag thermometer','The probe touches the bag.'],
 filmTool:['Layup tool','Four plies are down.'],lay1:['Ply 1','On the tool.'],lay2:['Ply 2','On ply 1.'],lay3:['Ply 3','Look at its color.'],lay4:['Ply 4','Partly on ply 3.'],leftFilm:['Blue film','It is not part of the laminate.'],filmTray:['Film tray','Every film that came off lies here.'],
 vacTool:['Tool with the part','Yellow sealant tape runs around it.'],vPerf:['Release film with holes','Resin and air pass. Nothing sticks to it.'],vBleed:['Bleeder','A cloth that soaks up extra resin.'],vSolid:['Release film, solid','Nothing passes through.'],vBreath:['Breather','A thick fleece. Air moves through it.'],vBag:['Bagging film','Airtight.'],vPerfOn:['Release film with holes',''],vBleedOn:['Bleeder',''],vSolidOn:['Release film, solid',''],vBreathOn:['Breather',''],vBagOn:['Bagging film',''],
 leakTool:['Layup tool',''],bagged:['Bagged part','Air is pulled out from under the film.'],gumTape:['Sealant tape','It glues the bag to the tool.'],leakSpot:['Fold in the bag','Look closely.'],vacPort:['Vacuum port','The hose goes to the pump.'],vacGauge:['Vacuum gauge','Inches of mercury.'],seamRoller:['Seam roller','It presses the bag into the tape.'],
 cureBox:['Cure controller','It drives the heat.'],curePart:['Bagged part','Three thermocouples measure it.'],
 tapPanel:['Sandwich panel','Carbon skins on a honeycomb core.'],tap1:['Spot 1','Compare its sound picture.'],tap2:['Spot 2','Compare its sound picture.'],tap3:['Spot 3','Compare its sound picture.'],tap4:['Spot 4','Compare its sound picture.'],tap1Card:['Sound of spot 1',''],tap2Card:['Sound of spot 2',''],tap3Card:['Sound of spot 3',''],tap4Card:['Sound of spot 4',''],tapHammer:['Tap hammer','Light, with a smooth tip.'],tapMap:['Marked area','All places with a dull sound.'],
 scarfSkin:['Skin, cut open','Eight plies.'],scarfRuler:['Ruler','Zero is at the edge of the hole.'],scarfNote:['Repair sheet','Depth and taper.'],
 dish:['Sanded skin','The rings are the plies you cut into.'],rp1:['Repair ply, 3.5 inches',''],rp2:['Repair ply, 4.5 inches',''],rp3:['Repair ply, 5.5 inches',''],rp4:['Repair ply, 6.5 inches',''],rp1In:['Repair ply 1',''],rp2In:['Repair ply 2',''],rp3In:['Repair ply 3',''],rp4In:['Repair ply 4',''],
 dustGood:['Setup A','Follow the hoses.'],dustElectric:['Setup B','Follow the cord.'],dustBlow:['Setup C','Look at the air.'],
 galvBare:['Joint A','Look at the line between the parts.'],galvSteel:['Joint B','Look at the line between the parts.'],galvGood:['Joint C','Look at the line between the parts.']});
})();
