/* A manual knee mill for the lesson "Square it up on a mill". Load kit.js first.
   Rig.Gear.mill() gives back {group, scene(name,how)} and the moving pieces.

   The mill is built in its own inches. The spindle axis is x=0, z=0. y=0 is the table top with the knee at home. +x is right, +z is toward the operator.
   It is one model shown at two sizes: the whole machine (scene 'mill') and close to the work (scene 'zone', U units to the inch, Rig.Mill.at turns a place on the mill into a place on the stage).
   What must be true is worked out, not painted:
     the table and saddle dials have 200 lines, .001 inch each, .200 a turn. The knee dial has 100 lines, .001 each, .100 a turn
     the work moves and the spindle stays, as on the real machine. px and pz say where the cutter stands on the part, k how far the knee has come up
     the block is made again from what the cutter has swept: ledge, slot and pocket have the shape the tool left
     the indicator needle follows the two rules in tram() and vise(). Tilt and swing are drawn larger than life, the numbers are not
     the index crank turns the bar 40 to 1
   Other stations, on the bench: square (four vise setups seen from the end) and faults (three finished blocks).
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock,skinOf}=Rig.Kit;
const U=.4,FY=6.5,at=(x,y=0,z=0)=>[x*U,FY+y*U,z*U],NOSE=7,PTOP=5;
/** The training part, in inches, and the numbers of this job. */
const JOB={long:5,wide:2.5,high:1.5,ledge:.125,deep:.25,slot:.5,sx:1.7,rough:.488,pocket:[1.5,1],px:-1,hx:.6,leave:.015,tram:8,jaw:12,flats:4,ratio:40};
Rig.Mill={U,at,JOB};
const PAINT=['paint',{color:'#8fa5a3'}],DARKP=['powder',{color:'#37454b'}],IRON=['castIron',{color:'#59636a'}],GROUND=['steel',{color:'#8a939a',rough:.34}],SATIN=['stainless',{color:'#cfd4d8',rough:.36}],BLACK=['steel',{color:'#3a4147',rough:.45}],HSS=['stainless',{color:'#d8dcdf',rough:.16}],ALU=['aluminum',{color:'#8b9399',rough:.5}],CUT=['stainless',{color:'#c2cacf',rough:.28}],RAW=['aluminum',{color:'#7d7a74',rough:.85}],DYE=['paint',{color:'#2c5aa0',rough:.5}],INK=['cloth',{color:'#050607',rough:1}],KNOB=['plastic',{color:'#15191c',rough:.3}],RED=['gloss',{color:'#d0211c'}],WOOD=['wood',{color:'#b98a55'}],GOLDC=['brass',{color:'#e0b544',rough:.3}],CREAM='#f4f1e6',DK='#16212b';
const unit=()=>new T.BoxGeometry(1,1,1),word=(s,o={})=>Rig.print(o.w||128,o.h||128,(g,w,h)=>{g.clearRect(0,0,w,h);if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,w,h)}text(g,s,w/2,h/2+(o.px||100)*.05,o.px||100,o.c||'#0c1013',{a:'center',w:800})},{transparent:!o.bg});
const sign=v=>{const r=Math.round(v*10)/10;return(r>0?'+':r<0?'−':'')+(Math.abs(r)/1000).toFixed(Number.isInteger(r)?3:4)};
/** A ball handle on its own z axis: hub, bar, a ball to balance it, and a grip to turn. */
function crank(k,R){k.cyl(SATIN,R*.24,1.1,0,0,0,{axis:'z',bevel:.08});k.cyl(SATIN,R*.1,R*1.5,R*.2,0,.25,{axis:'x',r2:R*.08});k.ball(SATIN,R*.21,-R*.55,0,.25);k.ball(SATIN,R*.17,R,0,.25);k.lathe(KNOB,[[0,2.5],[.3,2.45,.15],[.42,1.6,.3],[.26,.5,.1],[0,.5]],R,0,.25,{axis:'z',seg:20})}
/** A graduated collar with N lines on its own z axis. The number at the top, under the mark, is the reading. */
function drum(k,R,N){k.cyl(SATIN,R,1.2,0,0,0,{axis:'z',bevel:.04,seg:80});const l=[];for(let i=0;i<N;i++){const a=PI/2+i*2*PI/N,s=i%10===0?.46:i%5===0?.34:.22;l.push([Math.cos(a)*R,Math.sin(a)*R,-.57+s/2,0,0,a,.012,R*PI/N*.55,s])}k.many(INK,unit(),l);const hh=N>100?.3:.38;k.add(new T.CylinderGeometry(R+.007,R+.007,hh,64,1,true).rotateX(-PI/2),numbers(N),0,0,.2)}
const rolls={};function numbers(N){return rolls[N]||(rolls[N]=Rig.print(4096,N>100?150:200,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<N;i+=10)for(const u of i?[1-i/N]:[0,1])text(g,String(i),u*w,h/2+6,N>100?96:170,'#0c1013',{a:'center',w:800})},{transparent:true}))}
/** Two-flute cutter by a rule: how far from the middle at each angle, twisted along its length. y=0 is the tip. */
function flute(k,r,h,twist,tip=0){const web=.45,pro=a=>{const p=((a%PI)+PI)%PI;return p<.34?r:p<.5?mix(r,r*web,(p-.34)/.16):p<2.1?mix(r*web,r*.8,((p-.5)/1.6)**2):mix(r*.8,r,Math.min(1,(p-2.1)/1))};
 k.add(skinOf(Math.round(h*22),56,(u,v)=>{const y=h*u,q=tip&&y<tip?y/tip:1,a=v*2*PI,R=pro(a+y*twist)*q;return[Math.sin(a)*R,y,Math.cos(a)*R]},null,true),HSS);if(!tip)k.add(skinOf(1,56,(u,v)=>{const a=v*2*PI,R=pro(a)*(1-u);return[Math.sin(a)*R,.01*u,Math.cos(a)*R]}),HSS)}
const endMill=(k,r,L)=>{flute(k,r,L*.52,1.9*.25/r);k.cyl(HSS,r*.995,L*.6,0,L*.8,0,{seg:32,bevel:.02})};
function chuck(k,y){k.lathe(SATIN,[[0,2.6],[.5,2.6,.04],[.55,2.1,.04],[1,2.05,.08],[1,.95,.05],[.94,.9],[.94,.75],[.62,.1,.05],[.3,0],[0,0]],0,y,0,{seg:48});k.many(INK,unit(),Array.from({length:24},(_,i)=>{const a=i*PI/12;return[Math.cos(a)*1,y+1.5,Math.sin(a)*1,0,-a,0,.03,.8,.05]}));for(let i=0;i<3;i++){const a=i*2*PI/3;k.box(BLACK,.14,.3,.14,Math.cos(a)*.2,y-.05,Math.sin(a)*.2,{r:.03,rot:[0,-a,0]})}for(let i=0;i<3;i++){const a=i*2*PI/3+1;k.cyl(BLACK,.13,.03,Math.cos(a)*1,y+1.05,Math.sin(a)*1,{rot:[0,-a,PI/2]})}}

/* ---------- a layer of the block, from its outline ---------- */
/** Outline and holes are lists of [x,z]. Gives back the top face and the walls, between y0 and y1. */
function slab(outer,holes,y0,y1){
 const s=new T.Shape(outer.map(p=>new T.Vector2(p[0],-p[1])));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));
 const top=new T.ShapeGeometry(s,1).rotateX(-PI/2).translate(0,y1,0),pos=[],nor=[],ix=[],area=l=>l.reduce((a,p,i)=>{const q=l[(i+1)%l.length];return a+p[0]*q[1]-q[0]*p[1]},0);
 [outer,...holes].forEach((l0,hi)=>{const l=l0.filter((p,i)=>{const q=l0[(i+1)%l0.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6}),n=l.length,sg=(area(l)>0?1:-1)*(hi?-1:1),N=l.map((p,i)=>{const q=l[(i+1)%n],d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/d*sg,-(q[0]-p[0])/d*sg]}),soft=(a,b)=>{const c=a[0]*b[0]+a[1]*b[1];if(c<.75)return a;const x=a[0]+b[0],y=a[1]+b[1],d=Math.hypot(x,y);return[x/d,y/d]};
  for(let i=0;i<n;i++){const p=l[i],q=l[(i+1)%n],a=soft(N[i],N[(i+n-1)%n]),b=soft(N[i],N[(i+1)%n]),o=pos.length/3;for(const [w,y,m] of [[p,y0,a],[q,y0,b],[q,y1,b],[p,y1,a]]){pos.push(w[0],y,w[1]);nor.push(m[0],0,m[1])}sg>0?ix.push(o,o+2,o+1,o,o+3,o+2):ix.push(o,o+1,o+2,o,o+2,o+3)}});
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);return{top,wall:g}}
const ring=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*2*PI)*r,z+Math.sin(i/n*2*PI)*r]);

G.mill=()=>{
 const S={},H={S,JOB,px:0,pz:0,k:0,left:JOB.tram,right:0,jl:JOB.jaw,jr:0,slot:JOB.rough,xl:0,kl:0,turns:0,theta:0,needle:0},shade=()=>Rig.current?.rig.shade(),keep=p=>{p.group.userData.keep=true;return p.group};
 H.group=Rig.gear((k,part)=>{
  H.bench=keep(bench(part));const st=stations(part,S);

  { // ================= the mill =================
   const L=st('millSet');H.L=L.group;
   // Base and column
   const co=L.part('millColumn');co.box(PAINT,22,3.4,46,0,-36.3,-3,{r:.6});co.box(IRON,23,.5,47,0,-37.75,-3,{r:.2});co.plate(PAINT,[[-7,-35,.6],[7,-35,.6],[5.6,13.5,.6],[-5.6,13.5,.6]],15,0,0,-17,{bevel:.35});
   co.box(GROUND,8.6,40,1.5,0,-8,-9.2,{r:.08});co.box(IRON,6.4,40,.8,0,-8,-9.6,{r:.05});
   for(const e of [-1,1]){co.box(DARKP,.12,14,8,e*6.25,-20,-17,{r:.05,rot:[0,0,e*.029]})}
   co.cyl(IRON,6.2,1.2,0,14,-17,{seg:64,bevel:.15});co.cyl(PAINT,5.7,2.3,0,15.7,-17,{seg:64,bevel:.25});co.many(INK,unit(),Array.from({length:37},(_,i)=>{const a=PI/2-1.5+i/12;return[Math.cos(a)*6.21,14.2,-17+Math.sin(a)*6.21,0,-a,0,.03,i%5?.3:.55,.05]}));for(const x of [-3.4,3.4])co.cyl(BLACK,.5,.6,x,17.1,-12.4,{seg:6});
   co.print(Rig.print(760,300,(g,w,h)=>{g.fillStyle='#16222a';g.fillRect(0,0,w,h);text(g,'KNEE MILL',w/2,80,84,'#e9eef0',{a:'center',w:800});text(g,'TABLE 9 X 36',w/2,165,46,'#ffd27a',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,240,40,'#9fb0b8',{a:'center'})}),6,2.4,0,-32.2,20.02);
   // Ram
   const ram=L.part('millRam');ram.box(PAINT,7,3,31,0,20.6,-19.5,{r:.5,s:4});ram.plate(GROUND,[[-3.6,0,.05],[3.6,0,.05],[2.7,2.2,.05],[-2.7,2.2,.05]],30,0,17,-19.5,{bevel:.05});ram.cyl(PAINT,4.3,2.4,0,19,-5.4,{axis:'z',seg:56,bevel:.2});for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ram.cyl(BLACK,.45,.6,Math.cos(a)*3.2,19+Math.sin(a)*3.2,-3.9,{axis:'z',seg:6})}

   // ---------- head. Its group turns about the middle of the ram's face ----------
   const hd0=L.at(0,19,0);H.head=keep(hd0);const hd=hd0.part('millHead',0,-19,0);
   hd.cyl(PAINT,4.2,1.7,0,19,-3.2,{axis:'z',seg:56,bevel:.15});hd.box(PAINT,6.2,13.6,5.4,0,17.3,-.4,{r:1.1,s:5});hd.cyl(PAINT,3,2.4,0,9.6,0,{seg:56,bevel:.25});hd.cyl(IRON,2.6,.5,0,8.4,0,{seg:56,bevel:.1});
   const hull=[];for(let i=0;i<=16;i++){const a=-PI*i/16;hull.push([Math.cos(a)*4.1,Math.sin(a)*4.1])}for(let i=0;i<=16;i++){const a=PI-PI*i/16;hull.push([Math.cos(a)*4.7,8.4+Math.sin(a)*4.7])}hd.plate(PAINT,hull,4.6,0,26.4,0,{rot:[-PI/2,0,0],bevel:.35});hd.plate(DARKP,hull.map(([x,y])=>[x*.93,y*.97]),.3,0,28.85,0,{rot:[-PI/2,0,0],bevel:.1});
   hd.cyl(DARKP,4,8.5,0,33.2,-8.4,{seg:48,bevel:.4});for(let i=0;i<9;i++)hd.ring(DARKP,4.05,.13,0,30+i*.8,-8.4,{seg:48});hd.cyl(PAINT,3.4,1,0,37.8,-8.4,{seg:48,bevel:.3});
   hd.box(BLACK,3.2,1.5,.2,0,26.6,4.1,{r:.1});hd.print(Rig.print(480,220,(g,w,h)=>{g.fillStyle='#e9e6dc';g.fillRect(0,0,w,h);text(g,'SPEED  RPM',w/2,46,40,DK,{a:'center',w:800});text(g,'900   1100   1300',w/2,130,56,DK,{a:'center',w:800});g.fillStyle='#c8161d';g.fillRect(w/2-3,86,6,90)}),2.8,1.2,0,26.6,4.21);
   const sw=hd.part('millSwitch',-3.3,22.4,1.6);sw.box(DARKP,1.2,2.6,2.2,-.3,0,0,{r:.2});sw.cyl(['gloss',{color:'#2f9e62'}],.42,.3,-.2,.6,1.2,{axis:'z'});sw.lathe(RED,[[0,.55],[.4,.55,.1],[.62,.4,.08],[.62,.2,.05],[0,.2]],-.2,-.55,1,{axis:'z',seg:28});
   const br=hd.part('spindleBrake',-3.7,25.8,2.2,[0,.5,0]);br.cyl(SATIN,.16,3.2,-1.2,.2,.8,{axis:'x'});br.ball(KNOB,.42,-2.9,.2,.8);
   const ff=hd.part('fineFeed',-1.55,13,2.9);ff.cyl(SATIN,.5,1,0,0,.2,{axis:'z'});ff.ring(KNOB,1.25,.17,0,0,.7,{axis:'z',seg:40});for(let i=0;i<3;i++)ff.cyl(SATIN,.1,1.2,Math.cos(i*2.094)*.62,Math.sin(i*2.094)*.62,.6,{rot:[0,0,i*2.094+PI/2]});
   const qs=hd.part('quillStop',1.35,14.6,2.35);qs.box(BLACK,1.3,7.4,.3,0,0,0,{r:.08});qs.cyl(SATIN,.2,7.2,0,0,.45,{});qs.cyl(SATIN,.62,.5,0,-1.4,.5,{seg:36,bevel:.05});qs.box(PAINT,1.1,.6,1,0,2.6,.4,{r:.12});qs.print(Rig.print(120,900,(g,w,h)=>{g.fillStyle='#e9e6dc';g.fillRect(0,0,w,h);for(let i=0;i<=40;i++){g.fillStyle=DK;g.fillRect(0,18+i*21.5,i%8?i%4?24:40:60,4);if(!(i%8))text(g,String(5-i/8),70,20+i*21.5,40,DK)}}),.4,6.6,-.42,0,.156);
   const ql=hd.part('quillLever',3.3,12.6,.4);H.lever=keep(ql);ql.cyl(SATIN,1.05,1.1,.5,0,0,{axis:'x',seg:40});ql.cyl(SATIN,.24,6.6,.9,-.9,3,{rot:[PI/2+.3,0,0]});ql.ball(KNOB,.55,.9,-1.9,6.1);
   const qk=hd.part('quillLock',2.7,9.7,1.6,[0,.6,0]);qk.cyl(SATIN,.3,.8,.2,0,0,{axis:'x'});qk.cyl(SATIN,.15,2,.6,-.7,.2,{rot:[.3,0,.2]});qk.ball(KNOB,.32,.8,-1.7,.5);
   // Drawbar and the wrench somebody left on it
   const db=hd.part('drawbar');db.cyl(SATIN,1.1,.7,0,29.3,0,{seg:40,bevel:.08});db.cyl(SATIN,.36,1.6,0,30.2,0,{});db.cyl(SATIN,.62,.75,0,30.9,0,{seg:6,bevel:.05});
   const wr=hd.part('drawWrench');H.wrench=keep(wr);wr.plate(['chrome',{rough:.18}],[[-.62,-1.5,.2],[-.62,-.1],[-.62,.62,.05],[-1.25,.62,.35],[-1.35,-.9,.6],[-.55,-1.9,.5],[-.45,-7.4,.4],[-.95,-8.3,.5],[-.8,-9.8,.3],[-.3,-9.8,.1],[-.3,-9,.2],[.3,-9,.2],[.3,-9.8,.1],[.8,-9.8,.3],[.95,-8.3,.5],[.45,-7.4,.4],[.55,-1.9,.5],[1.35,-.9,.6],[1.25,.62,.35],[.62,.62,.05],[.62,-.1],[.62,-1.5,.2],[0,-.62,.1]].filter((p,i)=>![0,1,20,21,22].includes(i)).concat([[.62,-.45,.1],[-.62,-.45,.1]]),.42,0,30.95,0,{rot:[-PI/2,0,0],bevel:.06});
   // Clear guard
   const gd=hd.part('millGuard');H.guardG=keep(gd);gd.add(skinOf(28,1,(u,v)=>{const a=mix(-1.25,1.25,u);return[Math.sin(a)*4.1,5.6+v*3,Math.cos(a)*4.1]}),['glass',{clear:.1,side:T.DoubleSide}]);for(const y of [5.6,8.6]){const p=[];for(let i=0;i<=20;i++){const a=mix(-1.25,1.25,i/20);p.push(V(Math.sin(a)*4.1,y,Math.cos(a)*4.1))}gd.tube(DARKP,p,.07,{soft:true,seg:8})}gd.cyl(SATIN,.14,5,-3.4,10.4,1.6,{});

   // ---------- quill, spindle and tools. y=0 is the end of the spindle ----------
   const q=hd.part('millQuill',0,NOSE,0);H.quill=keep(q);q.cyl(GROUND,1.75,9,0,5.1,0,{seg:56,bevel:.06});
   const sp=q.at();H.spindle=keep(sp);sp.lathe(SATIN,[[.62,0,.03],[.62,.6],[1.2,.6],[1.2,0,.05],[.62,0]].reverse(),0,0,0,{seg:48});sp.box(BLACK,.3,.5,.06,1.18,.3,0,{r:.02});
   const cl=sp.part('collet');H.collet=keep(cl);cl.lathe(['steel',{color:'#7d858b',rough:.28}],[[.26,.5],[.6,.5],[.6,-.06,.05],[.27,-.06],[.26,.5]],0,0,0,{seg:40});for(let i=0;i<3;i++){const a=i*2*PI/3;cl.box(INK,.34,.02,.05,Math.cos(a)*.43,-.062,Math.sin(a)*.43,{rot:[0,-a,0],r:.004})}
   H.tools={};const tool=(n,len,make,pn='cutter')=>{const g=sp.part(pn,0,-len,0);keep(g);make(g);H.tools[n]={g:g.group,L:len}};
   tool('em500',1.75,g=>endMill(g,.25,1.75));tool('em375',1.55,g=>endMill(g,.1875,1.55));tool('em750',1.9,g=>endMill(g,.375,1.9));
   tool('face',2.1,g=>{g.lathe(BLACK,[[0,2.1],[.6,2.1],[.6,1.7,.05],[1.35,1.6,.12],[1.4,.35,.08],[1.15,.12,.05],[0,.12]],0,0,0,{seg:56});for(let i=0;i<5;i++){const a=i*2*PI/5,s=g.at(0,0,0,[0,a,0]);s.box(INK,.5,.75,.42,1.22,.42,.16,{r:.05});s.box(GOLDC,.42,.42,.13,1.29,.22,-.02,{r:.02});s.cyl(BLACK,.08,.16,1.29,.24,-.02,{axis:'z'})}},'faceMill');
   tool('drill',5.6,g=>{chuck(g,3);flute(g,.1005,2.1,4.6,.06);g.cyl(HSS,.1,1.2,0,2.6,0,{seg:20})},'spinDrill');
   tool('tap',5.6,g=>{chuck(g,3);g.cyl(HSS,.127,1.6,0,2.4,0,{seg:20});g.lathe(HSS,(()=>{const p=[[0,1.62],[.1,1.62]];for(let y=1.55;y>.12;y-=.05){const r=y<.3?mix(.09,.124,(y-.05)/.25):.124;p.push([r,y],[r-.028,y-.025])}p.push([.07,.02],[0,.02]);return p})(),0,0,0,{seg:20});for(let i=0;i<4;i++){const a=i*PI/2;g.box(INK,.035,1.45,.05,Math.cos(a)*.108,.8,Math.sin(a)*.108,{rot:[0,-a,0],r:.004})}},'tap');
   // Dial test indicator: face on top, a small lever with a ball below
   const dti=(g)=>{g.cyl(SATIN,.8,.42,0,1.25,0,{seg:48,bevel:.06});g.ring(BLACK,.76,.07,0,1.46,0,{seg:48});g.print(Rig.print(512,512,(c)=>{c.clearRect(0,0,512,512);c.fillStyle='#fdfdf8';c.beginPath();c.arc(256,256,252,0,7);c.fill();for(let i=0;i<30;i++){const a=i/30*2*PI-PI/2;c.strokeStyle=DK;c.lineWidth=i%5?7:13;c.beginPath();c.moveTo(256+Math.cos(a)*240,256+Math.sin(a)*240);c.lineTo(256+Math.cos(a)*(i%5?205:190),256+Math.sin(a)*(i%5?205:190));c.stroke();if(!(i%5))text(c,String(Math.min(i,30-i)),256+Math.cos(a)*145,256+Math.sin(a)*145+3,66,DK,{a:'center',w:800})}},{transparent:true}),1.46,1.46,0,1.47,0,[-PI/2,0,0]);
    const n=g.at(0,1.49,0);keep(n);n.box(['gloss',{color:'#c8161d'}],.05,.02,.62,0,0,-.24,{r:.008});n.cyl(BLACK,.08,.04,0,.01,0);g.box(BLACK,.5,.42,1.5,0,.84,.1,{r:.1});g.tube(SATIN,[V(0,.75,-.5),V(0,.4,-.62),V(0,.09,-.7)],.045,{seg:10});g.ball(['chrome'],.09,0,.09,-.7);return n.group};
   {const g=sp.part('indicator',0,-6,0);keep(g);g.cyl(SATIN,.25,3.6,0,4.4,0);g.box(BLACK,.9,.8,.9,0,2.7,0,{r:.1});g.cyl(SATIN,.18,3.6,1.9,2.7,0,{axis:'x'});g.box(BLACK,.7,.8,.7,3.6,2.7,0,{r:.1});g.cyl(SATIN,.14,1.9,3.6,1.8,0);const b=g.at(3.6,0,0,[0,-PI/2,0]);H.n1=dti(b);H.tools.tram={g:g.group,L:6}}
   {const g=sp.part('indicator2',0,-2.9,0);keep(g);g.cyl(SATIN,.25,1.2,0,2.5,0);g.box(BLACK,1.4,.5,.6,.5,1.95,.1,{r:.1});g.cyl(SATIN,.12,1.1,1.05,1.5,.1);g.box(BLACK,.9,.3,.3,.6,.95,.1,{r:.06});H.n2=dti(g);H.tools.jaw={g:g.group,L:2.9}}
   // Chips that fly while it cuts
   const cg=new T.TorusGeometry(.055,.014,5,9,4.2),cm=new T.InstancedMesh(cg,Rig.skin('stainless',{color:'#eef1f3',rough:.25}),60),D=new T.Object3D,rnd=Rig.rng(7),seed=Array.from({length:60},()=>[rnd()*6.28,rnd(),rnd(),rnd()]);cm.userData.keep=true;cm.userData.ghost=true;cm.raycast=()=>{};cm.frustumCulled=false;q.group.add(cm);H.fly=(on,t=0,r0=.25)=>{cm.visible=!!on;if(on){const y0=-H.tools[H.t].L;seed.forEach(([a,b,c,d],i)=>{const u=(b+t*(1.2+c))%1,r=r0+u*(.6+c*1.4);D.position.set(Math.cos(a)*r,y0+.05+u*(1+d)-u*u*1.6,Math.sin(a)*r);D.rotation.set(a+u*9,u*7,c*6);D.scale.setScalar(.6+d*.7);D.updateMatrix();cm.setMatrixAt(i,D.matrix)});cm.instanceMatrix.needsUpdate=true}};

   // ---------- knee, saddle, table ----------
   const kn=L.part('millKnee');H.knee=keep(kn);kn.plate(PAINT,[[-9,-6.7,.2],[9.4,-6.7,.4],[9.4,-12.6,.9],[2,-17.2,.8],[-9,-17.2,.3]],10.4,0,0,0,{rot:[0,-PI/2,0],bevel:.3});kn.box(GROUND,9.4,.5,17.6,0,-6.55,.2,{r:.08});
   const ks=L.part('kneeScrew');ks.cyl(GROUND,1.1,21,0,-26.5,0,{seg:32});for(let i=0;i<30;i++)ks.ring(BLACK,1.1,.07,0,-34.5+i*.6,0,{seg:24});ks.cyl(IRON,2.2,4,0,-33.4,0,{seg:40,bevel:.2});
   const kl=kn.part('kneeLock');for(const z of [-5,-2.4]){kl.cyl(SATIN,.4,.9,-5.6,-9.6,z,{axis:'x'});kl.cyl(SATIN,.18,2.6,-6.1,-10.7,z+.3,{rot:[-.25,0,0]});kl.ball(KNOB,.38,-6.1,-12,z+.65)}
   const mark=(k2,x,y,z,R,ry=0)=>{const m=k2.at(x,y,z,[0,ry,0]);m.box(PAINT,.7,.34,.8,0,R+.1,-1.05,{r:.05});m.box(RED,.04,.02,.42,0,R+.28,-.86,{r:.005});m.box(RED,.04,.3,.02,0,R+.13,-.64,{r:.005})};
   kn.cyl(PAINT,1.7,.9,-3.9,-12.6,9.2,{axis:'z',seg:40});const kd=kn.at(-3.9,-12.6,10.5);H.dK=keep(kd);kd.at().group;{const p=kd.part('kneeDial');drum(p,1.4,100)}mark(kn,-3.9,-12.6,10.5,1.4);const kc=kn.part('kneeCrank',-3.9,-12.6,12);H.wK=keep(kc);crank(kc,3.4);
   kn.cyl(PAINT,1.6,.9,1.9,-8.6,9.6,{axis:'z',seg:40});const yd=kn.at(1.9,-8.6,10.9);H.dY=keep(yd);drum(yd.part('crossDialM'),1.35,200);mark(kn,1.9,-8.6,10.9,1.35);const yc=kn.part('crossWheel',1.9,-8.6,12.3);H.wY=keep(yc);crank(yc,2.7);
   const sa=kn.part('millSaddle');H.saddle=keep(sa);sa.box(IRON,13,2.7,10.4,0,-4.95,0,{r:.2});sa.box(PAINT,12.8,1.2,.5,0,-5.4,5.3,{r:.15});const sl=sa.part('saddleLock',-5.4,-5.6,5.6);sl.cyl(SATIN,.3,.7,0,0,.1,{axis:'z'});sl.cyl(SATIN,.14,2,-.2,-.9,.3,{rot:[0,0,-.2]});sl.ball(KNOB,.32,-.4,-1.9,.3);
   const tl=sa.part('tableLock');for(const x of [-2.2,2.2]){tl.cyl(SATIN,.32,.8,x,-4.1,5.4,{axis:'z'});tl.cyl(SATIN,.14,1.8,x+.5,-3.6,5.7,{rot:[0,0,-1]});tl.ball(KNOB,.3,x+1.3,-3.1,5.7)}
   const tb=sa.part('millTable');H.table=keep(tb);const slotp=c=>[[c-.32,0],[c-.32,-.6],[c-.6,-.6],[c-.6,-1.05],[c+.6,-1.05],[c+.6,-.6],[c+.32,-.6],[c+.32,0]];tb.plate(GROUND,[[-4.5,-3.3,.1],[-4.5,0,.04],...slotp(-2.6),...slotp(0),...slotp(2.6),[4.5,0,.04],[4.5,-3.3,.1]],36,0,0,0,{rot:[0,-PI/2,0],bevel:.04});
   for(const e of [-1,1]){tb.box(PAINT,1.5,3.1,8,e*18.7,-1.8,0,{r:.3});tb.cyl(PAINT,1.6,.7,e*19.6,-1.9,0,{axis:'x',seg:40})}
   const xw=tb.at(20.8,-1.9,0,[0,PI/2,0]);H.dX=keep(xw.at());{const d=xw.at();keep(d);H.dX=d.group;drum(d.part('tableDial'),1.4,200)}mark(tb,20.8,-1.9,0,1.4,PI/2);const xc=xw.part('tableWheel',0,0,1.4);H.wX=keep(xc);crank(xc,2.8);const xl=tb.at(-20.8,-1.9,0,[0,-PI/2,0]);{const d=xl.at();keep(d);H.dXl=d.group;drum(d,1.4,200);const c=xl.at(0,0,1.4);keep(c);H.wXl=c.group;crank(c,2.8)}

   // ---------- the vise. It swings about its right bolt ----------
   const vs=tb.part('millVise',4.7,0,0);H.vise=keep(vs);const v=vs.at(-4.7,0,0);v.box(DARKP,7.4,1.5,14,0,.78,1.6,{r:.2});v.box(IRON,5.4,1.3,14,0,2.2,1.6,{r:.12});v.box(GROUND,6,.1,9,0,2.85,1.2,{r:.02});for(const e of [-1,1]){v.box(DARKP,2.1,1,1.9,e*4.6,.5,0,{r:.2});v.cyl(BLACK,.62,.5,e*4.7,1.25,0,{seg:6,bevel:.05});v.cyl(SATIN,.8,.12,e*4.7,1.04,0,{seg:32})}
   v.box(DARKP,6.4,3.3,2.4,0,2.75,-2.85,{r:.2});const fj=v.part('fixedJaw');fj.box(GROUND,6,1.7,.4,0,3.75,-1.45,{r:.02});for(const x of [-1.9,1.9])fj.cyl(BLACK,.28,.03,x,3.7,-1.245,{axis:'z'});
   const mj=v.part('movingJaw');H.jaw=keep(mj);mj.box(DARKP,6.4,1.75,2.6,0,3.7,2.95,{r:.25});mj.box(GROUND,6,1.7,.4,0,3.75,1.45,{r:.02});
   const vh=v.part('viseHandle',0,2.1,9.2);H.vh=keep(vh);vh.cyl(SATIN,.45,1.6,0,0,-.4,{axis:'z'});vh.lathe(BLACK,[[0,.5],[.75,.5,.05],[.75,-.5,.05],[0,-.5]],0,0,.6,{axis:'z',seg:6});vh.box(SATIN,.8,4.6,.6,0,-1.9,.8,{r:.25});vh.cyl(KNOB,.38,2.4,0,-4,2.2,{axis:'z'});
   const pr=tb.part('millParallels');H.par=keep(pr);H.p2=[-1,1].map(e=>{const p=pr.at(0,.3,e*1.08);keep(p);p.box(GROUND,5.4,.6,.22,0,0,0,{r:.015});return p.group});
   // The block. Its group has y=0 on the finished top
   const bk=tb.part('millBlock');H.block=keep(bk);
   // Chips that lie around, and the brush
   const lo=tb.part('millChips');H.pile=keep(lo);{const r=Rig.rng(11),l=[];for(let i=0;i<120;i++){const a=r()*6.3,d=Math.sqrt(r());const x=JOB.sx+Math.cos(a)*d*1.6,z=Math.sin(a)*d*2.2;l.push([x,(Math.abs(z)<1.25&&x<2.5?PTOP:x<3.2?4.62:2.95)+.04+r()*.05,z,r()*3,r()*6,r()*3,.8+r()*.8])}lo.many(['stainless',{color:'#eef1f3',rough:.25}],new T.TorusGeometry(.07,.018,5,9,4.2),l)}
   const bh=tb.part('millBrush');H.brush=keep(bh);bh.cyl(WOOD,.24,5.4,0,2.6,1.7,{rot:[.6,0,0]});bh.box(WOOD,2.1,.5,.7,0,.75,.1,{r:.12});{const r=Rig.rng(5),l=[];for(let i=0;i<200;i++)l.push([-.95+(i%25)*.079,.3,-.18+Math.floor(i/25)*.07+r()*.02,r()*.2-.1,0,r()*.2-.1,.05,.75,.05]);bh.many(['cloth',{color:'#1b1b1c'}],unit(),l)}

   // Two arrows on little posts, for the question which way the table should go
   const aw=tb.at();H.arrows=keep(aw);for(const [n,e] of [['feedLeft',-1],['feedRight',1]]){const p=aw.part(n,e*2.1,5.75,4.3);p.plate(['gloss',{color:'#f2b705'}],[[1.5,0,.08],[.3,.95,.08],[.3,.42,.05],[-1.4,.42,.08],[-1.4,-.42,.08],[.3,-.42,.05],[.3,-.95,.08]].map(([x,y,q])=>[x*e,y,q]),.2,0,0,0,{bevel:.04});p.cyl(BLACK,.07,1.6,0,-1.1,-.05,{})}

   // ---------- a board beside the work, with what lies on it ----------
   const tr=tb.part('millTray');H.tray=keep(tr);tr.box(WOOD,8.6,.5,8.4,11.2,.25,.3,{r:.08});
   const own=(n,x,z,make,y=.5)=>{const p=tb.part(n,x,y,z);keep(p);make(p);H[n]=p.group;return p};
   own('shopRag',8.6,-2.2,p=>p.add(skinOf(30,30,(u,w)=>{const X=(u-.5)*2.6,Z=(w-.5)*2.4;return[X+.1*Math.sin(w*9),.16+.14*Math.sin(X*3+Z*1.5)+.1*Math.cos(Z*4-X),Z+.1*Math.sin(u*8)]},null,true),['cloth',{color:'#a8322d',side:T.DoubleSide}]));
   own('softHammer',13.95,1.2,p=>{p.cyl(['plastic',{color:'#e07a1f',rough:.5}],.85,2.9,0,.85,-2,{axis:'x',bevel:.18,seg:36});p.cyl(KNOB,.72,.12,0,.85,-2,{axis:'x'});p.cyl(['plastic',{color:'#e07a1f',rough:.5}],.36,5.2,0,.6,.8,{rot:[PI/2+.06,0,0]});p.cyl(KNOB,.44,2.6,0,.5,2.4,{rot:[PI/2+.06,0,0]})});
   own('drillChuck',13.4,-2,p=>{const c=p.at(0,2.9,0,[PI,0,0]);chuck(c,.3);p.cyl(BLACK,1.3,.35,0,.17,0,{seg:40})});
   const rack=(p,t,l,make)=>{p.box(WOOD,2.3,1.5,1.7,0,.75,0,{r:.08});make(p.at(0,1.5,0));p.print(Rig.print(330,180,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,t,w/2,56,58,DK,{a:'center',w:800});text(g,l,w/2,130,72,DK,{a:'center',w:800})}),2.15,1.17,0,.75,.87)};
   [['drillThree','3/16','.188',.094],['drillSeven','No. 7','.201',.1005],['drillFour','1/4','.250',.125]].forEach(([n,t,l,r],i)=>own(n,8.4+i*2.5,.4,p=>rack(p,t,l,g=>{const q2=g.at(0,3.2,0,[PI,0,0]);flute(q2,r,2,4.6*.1/r,.06);q2.cyl(HSS,r*.99,1.4,0,2.6,0,{seg:20})})));

   // ---------- dividing head on the table ----------
   const dh=tb.part('divHead');H.div=keep(dh);dh.box(PAINT,6.6,1.2,7,-6.4,.6,0,{r:.25});dh.box(PAINT,5,4.4,4.6,-6.4,3,0,{r:.7,s:4});dh.cyl(PAINT,2.6,4.6,-6.2,4.2,0,{axis:'x',seg:56,bevel:.3});for(const z of [-3,3])dh.cyl(BLACK,.5,.5,-8.6,1.4,z,{seg:6});
   const ip=dh.part('indexPlate',-6.4,4.2,3.1);ip.cyl(PAINT,1.3,1.5,0,0,-.6,{axis:'z',seg:40});ip.cyl(SATIN,2.5,.25,0,0,.1,{axis:'z',seg:64,bevel:.03});{const l=[];for(const [n,R] of [[15,1.2],[16,1.42],[17,1.64],[18,1.86],[19,2.08],[20,2.3]])for(let i=0;i<n;i++){const a=PI/2+i/n*2*PI;l.push([Math.cos(a)*R,Math.sin(a)*R,.23,PI/2,0,0,.055,.02,.055])}ip.many(INK,new T.CylinderGeometry(1,1,1,10),l)}
   const ic=ip.part('indexCrank',0,0,.4);H.ic=keep(ic);ic.cyl(SATIN,.45,.7,0,0,.1,{axis:'z'});ic.box(SATIN,.6,2.9,.22,0,1.2,.25,{r:.1});ic.cyl(SATIN,.2,.9,0,2.3,.4,{axis:'z'});ic.cyl(KNOB,.36,1.7,0,2.3,1.6,{axis:'z',bevel:.12});
   const ds=dh.at(-3.2,4.2,0);H.ds=keep(ds);ds.cyl(SATIN,2,1.5,0,0,0,{axis:'x',seg:56,bevel:.12});for(let i=0;i<3;i++){const j=ds.at(0,0,0,[i*2*PI/3+PI/2,0,0]);j.box(GROUND,.9,1.1,.6,1.05,1.3,0,{r:.04})}const bar=ds.part('indexBar');H.bar=keep(bar);bar.cyl(ALU,.75,2.2,1.6,0,0,{axis:'x',seg:64,bevel:.01});
   }

  { // ================= four ways the block sits in the vise, seen from the end =================
   const s=st('squareSet'),K=.62;const setup=(n,x,w,h,done,rod,two)=>{const p=s.part(n,x,0,.2),q=p.at();q.group.scale.setScalar(K);const b0=.45,lift=h<2?.55:.55,top=b0+lift+h,D=2.6;
     q.box(DARKP,4.6,.45,D+.5,.15,.225,0,{r:.08});q.box(IRON,.9,2.05,D,-w/2-.62,b0+.95,0,{r:.08});q.box(GROUND,.17,1.7,D+.02,-w/2-.086,b0+1.1,0,{r:.015});const mx=w/2+(rod?.36:0);q.box(DARKP,.95,2,D,mx+.66,b0+.92,0,{r:.12});q.box(GROUND,.17,1.7,D+.02,mx+.086,b0+1.1,0,{r:.015});if(rod)q.cyl(['stainless',{color:'#e0b98a',rough:.3}],.18,D+.5,w/2+.18,b0+1.15,0,{axis:'z',seg:28});
     for(const e of two?[-1,1]:[-1])q.box(GROUND,.2,lift,D+.2,two?e*(w/2-.22):-.1,b0+lift/2,0,{r:.015});
     q.box(RAW,w,h,D+.3,0,b0+lift+h/2,0,{r:.01});const t=.05;for(const [e,l] of done){const [a,b,c,d]=e==='l'?[t,h,-w/2,0]:e==='r'?[t,h,w/2,0]:e==='b'?[w,t,0,-h/2]:[w,t,0,h/2];q.box(CUT,a,b,D+.32,c,b0+lift+h/2+d,0,{r:.008})}
     q.print(Rig.print(Math.round(w*180),Math.round(h*180),(g,W2,H2)=>{g.clearRect(0,0,W2,H2);const pt=(l,x2,y2,on)=>{g.fillStyle=on?'#f3f7f9':'#c8161d';g.beginPath();g.arc(x2,y2,40,0,7);g.fill();text(g,l,x2,y2+3,52,on?DK:'#fff',{a:'center',w:900})};for(const [e,l] of done)pt(l,e==='l'?52:e==='r'?W2-52:W2/2,e==='b'?H2-52:H2/2,true)},{transparent:true}),w,h,0,b0+lift+h/2,(D+.3)/2+.012);
     // what is being cut now
     const m=q.at(0,top+.08,0);m.box(['gloss',{color:'#d0211c'}],w,.05,D+.3,0,-.05,0,{r:.01});m.lathe(['gloss',{color:'#d0211c'}],[[0,1],[.1,1],[.1,.42],[.27,.42],[0,.04]],0,0,.9,{seg:24});
     q.print(word('FIXED JAW',{w:420,h:90,px:70,c:'#f2f4f4'}),.8,.17,-w/2-.62,b0+.35,D/2+.006);return p.group};
   const w=JOB.wide,h=JOB.high;H.setups=[setup('setupC',-4.05,h,w,[['l','1'],['b','2']],true,false),setup('setupA',-1.2,w,h,[],false,true),setup('setupD',1.9,w,h,[['b','1'],['l','2'],['r','3']],false,true),setup('setupB',4.75,h,w,[['l','1']],true,false)]}

  { // ================= three finished blocks, three faults =================
   const s=st('faultsSet',.4,0,0);const blk=(n,x,t,rows,top,led,note)=>{const p=s.part(n,x,.03,.7),w=2.5,d=1.35,h=.82;p.add(skinOf(90,10,(u,v)=>{const X=(u-.5)*w,Z=(v-.5)*d;return[X,h+top(X,Z),Z]},null,true),['stainless',{color:'#a9b3ba',rough:.32}]);
     const lz=X=>d/2+led(X);const sd=(a,b,f)=>p.add(skinOf(60,1,f),['aluminum',{color:'#7f8990',rough:.45,side:T.DoubleSide}]);sd(0,0,(u,v)=>{const X=(u-.5)*w;return[X,mix(h*.55,h+top(X,d/2),v),d/2]});sd(0,0,(u,v)=>{const X=(u-.5)*w;return[X,h*.55,mix(d/2,lz(X),v)]});sd(0,0,(u,v)=>{const X=(u-.5)*w;return[X,v*h*.55,lz(X)]});for(const e of [-1,1])sd(0,0,(u,v)=>{const Z=(u-.5)*d;return[e*w/2,v*(h+top(e*w/2,Z)),Z]});for(const e of [-1,1])sd(0,0,(u,v)=>[e*w/2,v*h*.55,mix(d/2,lz(e*w/2),u)]);sd(0,0,(u,v)=>{const X=(u-.5)*w;return[X,v*(h+top(X,-d/2)),-d/2]});
     const c=p.at(0,1.25,-1.5,[-.12,0,0]);c.box(['paper',{color:CREAM}],2.75,1.75,.05,0,.7,0,{r:.02});for(const e of [-1,1])c.box(BLACK,.07,2.2,.06,e,-.25,-.05,{r:.01});c.print(Rig.print(825,525,(g,W,h2)=>{g.fillStyle=CREAM;g.fillRect(0,0,W,h2);text(g,t,W/2,54,60,'#5b6770',{a:'center',w:800});rows.forEach(([a,b,c2],i)=>{const y=150+i*95;text(g,a,36,y,52,DK,{w:700});text(g,b,W-36,y,68,c2||DK,{a:'right',w:800})});text(g,note,36,488,30,'#41525e',{w:700})}),2.69,1.69,0,.7,.028)};
   const flat=()=>0,l0=()=>.16;
   blk('faultWaves',-3.2,'BLOCK A',[['Thick, back','1.500'],['Thick, front','1.500'],['Ledge, left','.125'],['Ledge, right','.125']],(X,Z)=>.012*Math.cos(X*34+Z*9),l0,'Waves you can feel');
   blk('faultWedge',.1,'BLOCK B',[['Thick, back','1.500'],['Thick, front','1.488'],['Ledge, left','.125'],['Ledge, right','.125']],(X,Z)=>-.13*(Z/1.35+.5),l0,'Smooth. The slope is drawn larger.');
   blk('faultLedge',3.4,'BLOCK C',[['Thick, back','1.500'],['Thick, front','1.500'],['Ledge, left','.125'],['Ledge, right','.137']],flat,X=>.1+.22*(X/2.5+.5),'Smooth. The ledge is drawn larger.')}

  // The picture beside the work, only in the zone
  {const b=k.part?.('millBoard')||part('millBoard');b.group.userData.keep=true;H.board=b.group;const f=live(1200,960,(g,w,h,q)=>draw(g,w,h,q));H.pic=f;b.box(BLACK,4.72,3.8,.12,0,0,0,{r:.06});{const o=b.print(f.m,4.56,3.65,0,0,.065);o.receiveShadow=false;o.userData.keep=true};b.tube(DARKP,[[0,1.6,-.05],[0,1.6,-1.2],[-2.6,3.4,-2.2]],.08,{bend:.25})}
 },{scale:1});

 // ---------- the pictures ----------
 const paper=(g,w,h,t)=>{g.fillStyle='#fbfaf5';g.fillRect(0,0,w,h);g.fillStyle='#22303a';g.fillRect(0,0,w,92);text(g,t,32,48,50,'#f2f5f3',{w:800})};
 const dialFace=(g,cx,cy,R,v)=>{g.beginPath();g.arc(cx,cy,R+18,0,7);g.fillStyle='#8f989e';g.fill();g.beginPath();g.arc(cx,cy,R,0,7);g.fillStyle='#fff';g.fill();for(let i=0;i<30;i++){const a=i/30*2*PI-PI/2,l=i%5?26:44;g.strokeStyle=DK;g.lineWidth=i%5?5:9;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-8),cy+Math.sin(a)*(R-8));g.lineTo(cx+Math.cos(a)*(R-8-l),cy+Math.sin(a)*(R-8-l));g.stroke();if(!(i%5))text(g,String(Math.min(i,30-i)),cx+Math.cos(a)*(R-92),cy+Math.sin(a)*(R-92)+3,60,DK,{a:'center',w:800})}text(g,'−',cx-80,cy-70,70,'#1d4ed8',{a:'center',w:900});text(g,'+',cx+80,cy-70,70,'#c2410c',{a:'center',w:900});text(g,'.001 in.',cx,cy+100,40,'#4a565d',{a:'center'});const a=v/30*2*PI-PI/2;g.strokeStyle='#c8161d';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*40,cy-Math.sin(a)*40);g.lineTo(cx+Math.cos(a)*(R-38),cy+Math.sin(a)*(R-38));g.stroke();g.beginPath();g.arc(cx,cy,20,0,7);g.fillStyle=DK;g.fill()};
 const row=(g,x,y,a,b,hot)=>{if(hot){g.fillStyle='#ffe08a';g.fillRect(x-20,y-52,500,108)}text(g,a,x-20,y,42,DK,{w:700});text(g,b,x+470,y,58,DK,{a:'right',w:900})};
 function draw(g,w,h,q){
  const m=q.kind;
  if(m==='tram'){paper(g,w,h,'INDICATOR ON THE TABLE');dialFace(g,340,470,270,q.v||0);const cx=930,cy=350,r=130;g.fillStyle='#c9d0d5';g.fillRect(cx-215,cy-105,430,210);g.strokeStyle='#8f989e';g.lineWidth=6;g.strokeRect(cx-215,cy-105,430,210);g.setLineDash([12,10]);g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#c8161d';g.beginPath();g.arc(cx+Math.cos(q.a||0)*r,cy-Math.sin(q.a||0)*r,24,0,7);g.fill();text(g,'TABLE FROM ABOVE',cx,cy-150,36,'#4a565d',{a:'center'});row(g,690,590,'Left',sign(H.left));row(g,690,710,'Right',sign(H.right));if(q.all){row(g,690,830,'Front',sign(H.left))}text(g,'Same left and right: the head is square.',60,895,34,'#41525e',{w:700});return}
  if(m==='jaw'){paper(g,w,h,'INDICATOR ON THE FIXED JAW');dialFace(g,340,470,270,q.v||0);const cx=930,cy=330;g.fillStyle='#5b666e';g.fillRect(cx-215,cy-70,430,90);g.fillStyle='#c9d0d5';g.fillRect(cx-215,cy+20,430,26);g.fillStyle='#c8161d';g.beginPath();g.arc(cx+(q.x||0)*66,cy+66,22,0,7);g.fill();text(g,'JAW FROM ABOVE',cx,cy-110,36,'#4a565d',{a:'center'});row(g,690,570,'Left end',sign(H.jl));row(g,690,700,'Right end',sign(H.jr));text(g,'Same at both ends: the jaw is parallel.',60,895,34,'#41525e',{w:700});return}
  if(m==='feed'){paper(g,w,h,'SEEN FROM ABOVE');const cx=480,cy=640,r=170;g.fillStyle='#c9d0d5';g.fillRect(60,170,1080,300);g.fillStyle='#fbfaf5';g.beginPath();if(q.way){g.fillRect(60,cy-r,cx-60,60)}g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.fillStyle='#3b4146';g.beginPath();g.arc(cx,cy,r-6,0,7);g.fill();g.strokeStyle='#ffd21f';g.lineWidth=16;g.beginPath();g.arc(cx,cy,r-60,-2.7,-.3);g.stroke();const ah=(x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(s,0);g.lineTo(-s*.7,-s*.75);g.lineTo(-s*.7,s*.75);g.fill();g.restore()};ah(cx+Math.cos(-.25)*(r-60),cy+Math.sin(-.25)*(r-60),1.25,34,'#ffd21f');text(g,'CUTTER',cx,cy+40,40,'#fff',{a:'center',w:800});text(g,'BLOCK',820,250,56,DK,{w:800});text(g,'Here the teeth go right',690,556,34,DK,{w:700});g.strokeStyle='#41525e';g.lineWidth=5;g.beginPath();g.moveTo(690,556);g.lineTo(cx+40,cy-r+6);g.stroke();if(q.way){const c=q.way==='left'?'#1f7a4c':'#c0281e',s=q.way==='left'?-1:1;g.strokeStyle=c;g.lineWidth=22;g.beginPath();g.moveTo(560-s*150,350);g.lineTo(560+s*130,350);g.stroke();ah(560+s*160,350,s>0?0:PI,46,c);text(g,q.way==='left'?'Work goes left: against the teeth':'Work goes right: with the teeth',60,880,42,c,{w:800})}else text(g,'Spindle turns like a clock.',60,880,50,'#41525e');return}
  if(m==='slot'){paper(g,w,h,'THE SLOT, FROM THE FRONT');const sc=1100,c=600,W2=JOB.slot*sc,wn=(q.w||JOB.rough),lx=c-W2/2,x1=lx+wn*sc,y=300,b=640;g.fillStyle='#aab2b8';g.fillRect(60,y,1080,460);g.fillStyle='#2c5aa0';g.fillRect(60,y-10,1080,14);g.fillStyle='#fbfaf5';g.fillRect(lx,y-14,wn*sc,b-y);g.strokeStyle='#1f7a4c';g.lineWidth=12;g.beginPath();g.moveTo(lx,y);g.lineTo(lx,b);g.stroke();if(wn<JOB.slot-1e-4){g.fillStyle='#e58a7f';g.fillRect(x1,y,Math.max(6,(JOB.slot-wn)*sc),b-y)}g.strokeStyle=DK;g.lineWidth=4;g.beginPath();g.moveTo(lx,220);g.lineTo(x1,220);g.moveTo(lx,200);g.lineTo(lx,240);g.moveTo(x1,200);g.lineTo(x1,240);g.stroke();text(g,wn.toFixed(3),c,170,84,DK,{a:'center',w:900});text(g,'Left wall',190,430,34,DK,{a:'center',w:800});text(g,'is done',190,480,34,DK,{a:'center',w:800});text(g,'Right',1010,430,34,DK,{a:'center',w:800});text(g,'wall',1010,480,34,DK,{a:'center',w:800});text(g,'Drawing: .500 to .502',60,860,50,DK,{w:800});return}
  if(m==='knee'){paper(g,w,h,'THE POCKET, CUT OPEN');const y=250,sc=1500,dz=JOB.deep*sc;g.fillStyle='#aab2b8';g.fillRect(60,y,1080,540);g.fillStyle='#2c5aa0';g.fillRect(60,y-10,1080,14);g.fillStyle='#fbfaf5';g.fillRect(400,y-14,460,14+(q.d||0)*sc);g.strokeStyle='#1f7a4c';g.lineWidth=7;g.setLineDash([18,14]);g.beginPath();g.moveTo(300,y+dz);g.lineTo(960,y+dz);g.stroke();g.setLineDash([]);g.fillStyle='#3b4146';g.fillRect(540,130,180,y-130+(q.d||0)*sc);text(g,'.250',980,y+dz,64,'#0f4d2e',{w:900});text(g,'final floor',80,y+dz,46,'#0f4d2e',{w:800});text(g,'Leave .015 for the last cut',60,872,46,DK,{w:800});return}
  if(m==='thread'){paper(g,w,h,'1/4-20 THREAD');const R=(a,b,y)=>{text(g,a,70,y,54,DK,{w:700});text(g,b,w-70,y,62,DK,{a:'right',w:900})};R('Screw, across','.250',200);R('Threads in one inch','20',320);R('One thread','1 ÷ 20 = .050',440);g.strokeStyle='#c4ced3';g.lineWidth=5;g.beginPath();g.moveTo(60,520);g.lineTo(w-60,520);g.stroke();text(g,'Drill = screw − one thread',70,620,54,DK,{w:900});if(q.done)text(g,'.250 − .050 = .200',70,750,72,'#1f7a4c',{w:900});return}
  if(m==='index'){paper(g,w,h,'FOUR EQUAL FLATS');const cx=330,cy=480,r=220,s=.53/.75*r;g.fillStyle='#c9d0d5';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.strokeStyle='#c8161d';g.lineWidth=8;g.setLineDash([18,12]);g.strokeRect(cx-s,cy-s,2*s,2*s);g.setLineDash([]);text(g,'Crank',630,270,48,DK,{w:700});text(g,'40 turns',w-40,270,54,DK,{a:'right',w:900});text(g,'Bar',630,390,48,DK,{w:700});text(g,'1 turn',w-40,390,54,DK,{a:'right',w:900});text(g,'Flats',630,510,48,DK,{w:700});text(g,'4',w-40,510,54,DK,{a:'right',w:900});if(q.done)text(g,'40 ÷ 4 = 10',630,680,66,'#1f7a4c',{w:900});return}
  // the drawing of the part
  g.fillStyle='#fbfaf5';g.fillRect(0,0,w,h);const P=180,X=v=>470+v*P,Y=v=>330+v*P,ln=(...p)=>{g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.stroke()};g.strokeStyle=DK;g.lineWidth=6;g.strokeRect(X(-2.3),Y(-1.25),4.6*P,2.5*P);g.lineWidth=4;ln([X(-2.3),Y(1.125)],[X(2.3),Y(1.125)]);for(const e of [-.25,.25])ln([X(1.5+e),Y(-1.25)],[X(1.5+e),Y(1.25)]);g.beginPath();g.roundRect(X(-1.8),Y(-.5),1.5*P,P,.25*P);g.stroke();g.beginPath();g.arc(X(.45),Y(0),22,0,7);g.stroke();text(g,'SLOT .500 +.002 −.000',X(1.5)-40,40,36,'#0d4f8b',{a:'center'});text(g,'1.500 X 1.000',X(-1.05),Y(-.75),36,'#0d4f8b',{a:'center'});text(g,'1/4-20',X(.45),Y(.35),36,'#0d4f8b',{a:'center'});text(g,'LEDGE .125',X(-1.4),Y(1.45),36,'#0d4f8b',{a:'center'});text(g,'BLOCK 5.000 X 2.500 X 1.500',40,680,38,DK);text(g,'ALL CUTS .250 DEEP',40,740,38,DK);text(g,'ALUMINUM',40,800,38,DK);titleBlock(g,w-24,h-20,620,220,{title:'STOP BLOCK',no:'H5-540',line:3})}

 // ---------- the block, made again from what was cut ----------
 const W={},NS=90,NP=96,hl=JOB.long/2,hw=JOB.wide/2,[pw,pd]=JOB.pocket,XS=Array.from({length:NP+1},(_,i)=>JOB.px-pw/2*Math.cos(i/NP*PI)),ZS=Array.from({length:NS+1},(_,i)=>hw-i/NS*JOB.wide);H.W=W;
 const mesh=(p,geo,m)=>{const o=new T.Mesh(geo,Rig.skin(...m));o.castShadow=o.receiveShadow=true;o.userData.keep=true;p.add(o);return o};
 H.draw=()=>{const B=H.block;for(const o of B.children.slice()){o.geometry.dispose();B.remove(o)}
  const front=x=>{const c=W.ledge;if(c===undefined)return hw;const zc=hw-JOB.ledge+.25;if(x<=c)return hw-JOB.ledge;const d=x-c;return d>=.25?hw:Math.min(hw,zc-Math.sqrt(.0625-d*d))};
  const fx=[-hl];if(W.ledge!==undefined){const c=W.ledge;for(let i=0;i<=12;i++){const x=c+i/12*.2166;if(x>-hl&&x<hl)fx.push(x)}}fx.push(hl);
  const cutS=ZS.map((z,i)=>i).filter(i=>W.sl[i]<W.sr[i]),through=cutS.length===NS+1,hole=[];
  {const up=[],dn=[];XS.forEach((x,i)=>{if(W.hi[i]>W.lo[i]){up.push([x,W.lo[i]]);dn.push([x,W.hi[i]])}});if(up.length>2)hole.push([...up,...dn.reverse()])}
  const drill=W.hole?[ring(JOB.hx,0,W.hole)]:[],parts=[];
  const sEdge=(arr,back)=>{const l=cutS.filter(i=>ZS[i]<=front(arr[i])).map(i=>[arr[i],ZS[i]]);if(l.length){l.unshift([l[0][0],front(l[0][0])])}return back?l.reverse():l};
  const fr=(a,b)=>[[a,front(a)],...fx.filter(x=>x>a&&x<b).map(x=>[x,front(x)]),[b,front(b)]];
  if(!cutS.length)parts.push([[...fr(-hl,hl),[hl,-hw],[-hl,-hw]],[...hole,...drill]]);
  else if(!through){const l=sEdge(W.sl),r=sEdge(W.sr,true);parts.push([[...fr(-hl,l[0][0]).slice(0,-1),...l,...r,...fr(r.at(-1)[0],hl).slice(1),[hl,-hw],[-hl,-hw]],[...hole,...drill]])}
  else{const l=sEdge(W.sl),r=sEdge(W.sr,true);parts.push([[...fr(-hl,l[0][0]).slice(0,-1),...l,[-hl,-hw]],[...hole,...drill]],[[...r,...fr(r.at(-1)[0],hl).slice(1),[hl,-hw]],[]])}
  const topM=W.raw!==undefined?CUT:W.dye?DYE:ALU;for(const [o,hs] of parts){const g=slab(o,hs,-JOB.deep,0);mesh(B,g.top,topM);mesh(B,g.wall,CUT)}
  const low=slab([[-hl,hw],[hl,hw],[hl,-hw],[-hl,-hw]],drill,-JOB.high,-JOB.deep);mesh(B,low.top,CUT);mesh(B,low.wall,W.raw!==undefined?RAW:ALU);
  // the rough skin that a face mill takes off
  if(W.raw!==undefined&&W.raw<hl+1.45){const c=W.raw,o=[];for(let i=0;i<=24;i++){const z=hw-i/24*JOB.wide;o.push([Math.max(-hl,Math.min(hl,c+Math.sqrt(Math.max(0,1.42*1.42-z*z)))),z])}if(o.some(p=>p[0]<hl-1e-3)){const g=slab([...o,[hl,-hw],[hl,hw]],[],0,.06);mesh(B,g.top,RAW);mesh(B,g.wall,CUT)}}
  if(W.thread){mesh(B,Rig.form.helix(.112,.05,28,.014,{steps:14,seg:5}).translate(JOB.hx,-1.45,0),SCR)}
  if(W.bolt!==undefined){const y=W.bolt,g=Rig.form.lathe([[0,.25],[.1,.25],[.1,.12],[.1,.25],[.19,.25,.02],[.19,0,.01],[.122,0],[.122,-1.2],[0,-1.25]],{seg:28,fresh:true}).translate(JOB.hx,y,0);mesh(B,g,BLACK)}
  if(W.dye){const li=(x,z,l,d)=>mesh(B,new T.BoxGeometry(l,.004,d).translate(x,.003,z),['paper',{color:'#f7fbff'}]);const s=JOB.slot/2,b=.018;if(!cutS.length){for(const e of [-1,1])li(JOB.sx+e*s,0,b,JOB.wide-.01)}if(!hole.length){for(const e of [-1,1]){li(JOB.px,e*pd/2,pw-.5,b);li(JOB.px+e*pw/2,0,b,pd-.5);for(const f of [-1,1]){const g=new T.RingGeometry(.241,.259,14,1,(e>0?(f>0?0:-PI/2):(f>0?PI/2:PI)),PI/2).rotateX(-PI/2).translate(JOB.px+e*(pw/2-.25),.004,-f*(pd/2-.25));mesh(B,g,['paper',{color:'#f7fbff'}])}}}if(!W.hole){li(JOB.hx,0,.4,b);li(JOB.hx,0,b,.4)}}
  shade()};
 const SCR=['stainless',{color:'#8d969c',rough:.3}];
 H.setBlock=(o={})=>{for(const k in W)delete W[k];W.sl=ZS.map(()=>9);W.sr=ZS.map(()=>-9);W.lo=XS.map(()=>9);W.hi=XS.map(()=>-9);if(o.slot){const a=JOB.sx-JOB.slot/2;W.sl.fill(a);W.sr.fill(a+o.slot)}if(o.pocket!==undefined){const m=o.pocket,x0=JOB.px-pw/2+m,x1=JOB.px+pw/2-m,r=.25;XS.forEach((x,i)=>{if(x<x0||x>x1)return;const e=Math.min(x-x0,x1-x),z=pd/2-m-(e<r?r-Math.sqrt(Math.max(0,r*r-(r-e)**2)):0);W.lo[i]=-z;W.hi[i]=z})}for(const k of ['raw','ledge','hole','thread','dye','bolt'])if(o[k]!==undefined)W[k]=o[k];H.draw()};
 /** The cutter has been from a to b, both [px,pz]. Take that out of the slot or the pocket. */
 H.sweep=(kind,a,b,r)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.02));for(let j=0;j<=n;j++){const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n);if(kind==='slot')ZS.forEach((q,i)=>{const d=q-z;if(Math.abs(d)<r){const e=Math.sqrt(r*r-d*d);W.sl[i]=Math.min(W.sl[i],x-e);W.sr[i]=Math.max(W.sr[i],x+e)}});else XS.forEach((q,i)=>{const d=q-x;if(Math.abs(d)<r){const e=Math.sqrt(r*r-d*d);W.lo[i]=Math.min(W.lo[i],z-e);W.hi[i]=Math.max(W.hi[i],z+e)}})}};

 // ---------- moves ----------
 const dial=(d,w,t)=>{d.rotation.z=-t*2*PI;if(w)w.rotation.z=-t*2*PI};
 H.zx=0;H.zy=0;H.lag=0;
 /** Cutter over the part at px, pz. The table goes the other way. */
 H.move=(px,pz)=>{H.px=px;H.pz=pz;H.table.position.x=-px;H.saddle.position.z=-pz;H.dials()};
 H.dials=()=>{const a=(H.px-H.zx+H.lag)/.2;H.xl=Math.round((((a*200)%200)+200)%200)%200;dial(H.dX,H.wX,a);dial(H.dXl,H.wXl,-a);dial(H.dY,H.wY,(H.pz-H.zy)/.2);shade()};
 /** Knee up by k from the place where the tool touches. */
 H.up=(k,hand)=>{H.k=k;H.knee.position.y=NOSE-H.tools[H.t].L-(H.touch??PTOP)+k;const a=k/.1;H.kl=Math.round((((a*100)%100)+100)%100)%100;H.dK.rotation.z=-a*2*PI;if(!hand)H.wK.rotation.z=-a*2*PI;shade()};
 H.down=q=>{H.quill.position.y=NOSE-q;H.lever.rotation.x=-2.1+q*.55;shade()};
 H.tool=(n,touch=PTOP)=>{H.t=n;H.touch=touch;for(const m in H.tools)H.tools[m].g.visible=m===n&&!H.bare;H.collet.visible=['em500','em375','em750'].includes(n);H.up(H.k);shade()};
 H.spin=a=>{H.theta=a;H.spindle.rotation.y=-a};
 H.swing=a=>{H.spindle.rotation.y=a;H.sa=a;const t=(H.left+H.right)/2+(H.right-H.left)/2*Math.cos(a);H.needleAt(t);H.show({kind:'tram',a,all:H.all})};
 H.needleAt=v=>{H.needle=v;for(const n of [H.n1,H.n2])n.rotation.y=-v/30*2*PI};
 /** Tilt the head by v, in thousandths at the indicator: the left reading falls, the right one grows. */
 H.tram=v=>{H.left=JOB.tram-v;H.right=v;H.head.rotation.z=(H.left-H.right)/2/1000/4.3*28;H.swing(H.sa??PI)};
 /** Swing the vise about its right bolt by v thousandths at the left end of the jaw. hand: something else already turns it. */
 const ang=v=>.04*(1-v/15);H.viseAngle=ang;
 H.square=(v,hand)=>{H.jl=JOB.jaw-v;H.jr=-.2*v;if(!hand)H.vise.rotation.y=ang(v);H.vv=v;H.along(H.jx??-2.7)};
 /** The indicator stands at x on the fixed jaw, -3 to 3. The saddle keeps it in touch. */
 H.along=x=>{H.jx=x;const a=ang(H.vv||0),d=4.7-x,z=-1.25*Math.cos(a)+d*Math.sin(a);H.table.position.x=-x;H.saddle.position.z=-.79-z;H.dials0=x;H.needleAt(mix(H.jl,H.jr,(x+3)/6));H.show({kind:'jaw',x})};
 H.index=t=>{H.turns=t;H.ic.rotation.z=-t*2*PI;H.ds.rotation.x=t/JOB.ratio*2*PI;shade()};
 /** Bar with flats: list of angles already cut, and one that is half cut up to z. */
 H.flats=(list,now)=>{const B=H.bar;for(const o of B.children.slice())if(o.userData.dyn){o.geometry.dispose();B.remove(o)}const R=.75,f=.53,pts=[];for(let i=0;i<144;i++){const p=i/144*2*PI;let r=R;for(const a of list){const c=Math.cos(p-a);if(c>f/R)r=Math.min(r,f/c)}if(now){const c=Math.cos(p-now.a);if(c>f/R&&R*Math.sin(p-now.a)>now.z)r=Math.min(r,f/c)}pts.push([Math.sin(p)*r,Math.cos(p)*r])}const g=slab(pts.map(q=>[q[0],q[1]]),[],0,.75);
  for(const [geo,m] of [[g.top,CUT],[g.wall,CUT]]){geo.rotateZ(-PI/2);const o=mesh(B,geo,m);o.position.x=2.7;o.userData.dyn=true}shade()};
 H.show=q=>{H.pic.set(q)};
 H.guard=t=>{H.guardG.position.y=(1-t)*3.2;H.guardG.visible=t>=0;shade()};
 /** The wrench: 0 on the drawbar, 1 lying on the board beside the vise is out of sight, so it goes to the top of the ram. */
 H.wrenchAt=t=>{const e=t*t*(3-2*t);H.wrench.position.set(e*1.5,Math.sin(e*PI)*2.4+e*(-8.3),e*-15);H.wrench.rotation.y=.5+e*2.6;shade()};
 H.jawAt=o=>{H.jaw.position.z=o;H.vh.rotation.z=o*4;shade()};
 const TRAY=[10.2,2.02,2.6];H.blockAt=t=>{const e=t*t*(3-2*t);H.block.position.set(mix(TRAY[0],0,e),mix(TRAY[1],PTOP,e)+Math.sin(e*PI)*2.6,mix(TRAY[2],0,e));shade()};
 H.parAt=t=>{const e=t*t*(3-2*t);H.par.position.set(mix(9.65,0,e),mix(.5,2.9,e)+Math.sin(e*PI)*2.6,mix(-.2,0,e));H.p2.forEach((p,i)=>p.position.z=(i?1:-1)*mix(.3,1.12,e));shade()};
 H.big=on=>{const g=H.L;g.scale.setScalar(on?U:.1);g.position.set(0,on?FY:3.8,0);H.board.visible=!!on;H.L.updateMatrixWorld(true)};
 H.attach=rig=>{const s=H.tools.em500.g.clone(true);s.visible=true;s.name='spareMill';s.userData={...s.userData,keep:true};const h=new T.Group;h.add(s);s.position.set(0,-.9,0);h.scale.setScalar(U);rig.world.add(h);H.spare=h;h.visible=false};
 H.spots=()=>({collet:V(...at(0,6.2,0)),chuck:V(...at(13.4,3.6,-2)),vise:V(...at(-1.6,4.2,.0))});
 const ALL=['shopRag','softHammer','drillChuck','drillThree','drillSeven','drillFour'];
 /** Everything back to a known state. tool, px, pz, k, block (see setBlock), vise, board, on: names of the things on the board. */
 H.scene=(name,o={})=>{const mill=name==='mill'||name==='zone';S.only(mill?'mill':name);H.bench.visible=!mill;H.board.visible=false;if(H.spare)H.spare.visible=false;if(!mill){shade();return H}
  H.big(name==='zone');H.lag=0;H.zx=o.zx||0;H.zy=o.zy||0;H.bare=!!o.bare;H.all=false;H.k=0;H.head.rotation.z=0;H.left=H.right=0;H.sa=undefined;H.vise.rotation.y=0;H.vv=15;H.spin(0);
  H.vise.visible=o.vise!==false&&!o.div;H.div.visible=!!o.div;H.block.visible=o.block!==false&&!o.div;H.par.visible=H.block.visible;H.blockAt(o.loose?0:1);H.parAt(o.loose?0:1);H.jawAt(o.loose?.9:0);H.setBlock(typeof o.block==='object'?o.block:{});
  const on=o.on||[];H.tray.visible=!!o.on;for(const n of ALL)H[n].visible=on.includes(n);H.pile.visible=!!o.pile;H.brush.visible=!!o.brush;H.arrows.visible=!!o.arrows;H.brush.position.set(5.4,0,1);
  H.tool(o.tool||'em500',o.touch);H.move(o.px??0,o.pz??0);H.up(o.k??-.6);H.down(0);H.wrench.visible=!!o.wrench||!!o.wr;H.wrenchAt(o.wrench?0:1);H.guard(o.guard??-1);H.fly(false);H.index(0);H.flats(o.div?[0]:[]);H.show({kind:o.board||'print'});H.board.position.set(...at(...(o.pos||[11.4,8.6,-3.4])));H.board.rotation.y=-.12;if(o.board===null)H.board.visible=false;
  if(o.spare){H.spare.visible=true;H.spare.position.set(...at(8.8,2.4,2.4));H.spare.rotation.z=0}
  if(o.tram!==undefined){H.sa=PI;H.tram(o.tram)}if(o.jaw!==undefined){H.jx=-2.7;H.square(o.jaw)}shade();return H};
 H.scene('mill');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 millColumn:['Column and base','One heavy casting. Everything else rides on it.'],millRam:['Ram','It slides the head in and out over the table.'],millHead:['Head','It holds the motor, the spindle and the quill. It can tilt.'],millSwitch:['Power switch','Green starts, red stops.'],spindleBrake:['Spindle brake','It stops the spindle and holds it still.'],fineFeed:['Fine feed wheel','It moves the quill slowly.'],quillStop:['Quill stop','It sets how far the quill can go down.'],quillLever:['Quill lever','It moves the spindle up and down, like a drill press.'],quillLock:['Quill lock','It holds the quill still.'],drawbar:['Drawbar','A long bolt through the spindle. It pulls the collet up tight.'],drawWrench:['Drawbar wrench','It tightens the drawbar.'],millGuard:['Clear guard','It stands between the cutter and you.'],
 millQuill:['Quill and spindle','The spindle turns inside the quill.'],collet:['Collet','A split sleeve. It squeezes the shank of the cutter.'],cutter:['End mill','It cuts with its end and with its side.'],faceMill:['Face mill','Five edges on a wide body. It makes big flat faces.'],spinDrill:['Drill in a chuck','For holes.'],tap:['Tap','It cuts a thread inside a hole.'],indicator:['Test indicator','Its needle shows thousandths of an inch.'],indicator2:['Test indicator','Its needle shows thousandths of an inch.'],
 millKnee:['Knee','It carries the saddle and the table up and down.'],kneeScrew:['Knee screw','It lifts the knee.'],kneeLock:['Knee locks','They hold the knee to the column.'],kneeDial:['Knee dial','One line is .001 inch. One turn is .100.'],kneeCrank:['Knee crank','It raises and lowers the knee with everything on it.'],crossDialM:['Saddle dial','One line is .001 inch. One turn is .200.'],crossWheel:['Saddle handle','It moves the table in and out.'],millSaddle:['Saddle','It slides in and out on the knee.'],saddleLock:['Saddle lock','It holds the saddle still.'],tableLock:['Table locks','They hold the table still.'],millTable:['Table','It slides left and right.'],tableDial:['Table dial','One line is .001 inch. One turn is .200.'],tableWheel:['Table handle','It moves the table left and right.'],
 millVise:['Milling vise','Bolted to the table. It holds the part.'],fixedJaw:['Fixed jaw','It does not move. The part is squared against it.'],movingJaw:['Movable jaw','It pushes the part against the fixed jaw.'],viseHandle:['Vise handle','It opens and closes the vise.'],millParallels:['Parallels','Two ground steel bars of the same height.'],millBlock:['The block','Aluminum, 5 by 2.5 by 1.5 inches.'],millChips:['Chips','Sharp. Never touch them by hand.'],millBrush:['Chip brush','For chips, with the spindle stopped.'],millTray:['Wooden board','It protects the table from tools.'],shopRag:['Clean rag','To wipe the vise, the parallels and the part.'],softHammer:['Dead blow hammer','Soft and heavy. It does not bounce.'],drillChuck:['Drill chuck','Three jaws that hold a drill.'],spareMill:['End mill','1/2 inch, with two cutting edges.'],
 drillThree:['3/16 drill','.188 inch'],drillSeven:['Number 7 drill','.201 inch'],drillFour:['1/4 drill','.250 inch'],divHead:['Dividing head','It turns the work by exact parts of a circle.'],indexPlate:['Index plate','Rings of holes for parts of a turn.'],indexCrank:['Index crank','40 turns of it make one turn of the bar.'],indexBar:['Round bar','1.5 inches across.'],
 setupA:['Setup 2 from the left','Look at the bright faces.'],setupB:['Setup 4 from the left','Look at the bright faces.'],setupC:['Setup 1 from the left','Look at the bright faces.'],setupD:['Setup 3 from the left','Look at the bright faces.'],faultWaves:['Block A','Look at its top.'],faultWedge:['Block B','Read the two thicknesses.'],faultLedge:['Block C','Read the two ledge sizes.'],millBoard:['Board','It shows what the numbers mean.'],feedLeft:['Arrow left','The table goes left.'],feedRight:['Arrow right','The table goes right.']});
})();
