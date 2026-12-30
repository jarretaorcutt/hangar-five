/* Metal samples, a pull tester, a furnace and a hardness tester, for the lesson "Know your metal".
   Rig.Gear.metals() gives back {group, scene(name,how)} and the moving pieces. Load kit.js first.

   What must be true is worked out, not painted:
     a sample weighs its volume times its density, 1 inch round and 4 inches long
     the pulled bar is made again at each stretch. It gets thinner as it gets longer, and the neck starts at the highest load
     the grain picture follows the temperature: 1045 steel starts to change at 1,330 F (Navy Machinery Repairman, page 15-15)
     the needle of the hardness tester turns back as the point sinks in: 100 points to one turn
     the stress at the shoulder follows the NASA RP-1123 chart for D/d = 1.5
   Stations, one at a time: weigh, magnet, spark, stamp, cert, pull, heat, temper, gears, spot, rock, shaft.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock}=Rig.Kit;
const B=TOP+.04,INKC='#1d2a33',CREAM='#f4f1e6';
const PAINT=['paint',{color:'#8fa5a3'}],DARKP=['powder',{color:'#37454b'}],IRON=['castIron',{color:'#59636a'}],GROUND=['steel',{color:'#b9c1c7',rough:.26}],SATIN=['stainless',{color:'#cfd4d8',rough:.36}],BLACK=['steel',{color:'#3a4147',rough:.45}],MILL=['steel',{color:'#71787d',rough:.6}],BRIGHT=['stainless',{color:'#dde2e5',rough:.24}],ALU=['aluminum',{color:'#dfe3e6',rough:.4}],TITAN=['steel',{color:'#a9a7a4',rough:.42}],RED=['gloss',{color:'#d0211c'}],WOOD=['wood',{axis:'x'}],KNOB=['plastic',{color:'#15191c'}],PAPER=['paper',{color:CREAM}],BRICK=['brick',{color:'#e6dcc6'}];
/** Pounds in a cubic inch: MIL-HDBK-5J. */
const DENS={aluminum:.098,titanium:.160,stainless:.286,steel:.284},VOL=PI/4*4;
const hash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),ramp=(R,t)=>{let i=0;while(i<R.length-2&&t>R[i+1][0])i++;const [a,p]=R[i],[b,q]=R[i+1],f=clamp((t-a)/(b-a),0,1),P=hex(p),Q=hex(q);return'#'+P.map((v,k)=>Math.round(v+(Q[k]-v)*f).toString(16).padStart(2,'0')).join('')};
/** The color of hot steel (FAA-H-8083-30B, Figure 7-5) and the oxide colors of tempering (Navy Table 15-2). */
const HOT=[[900,'#000000'],[1112,'#4a120c'],[1202,'#6b140d'],[1292,'#8c170e'],[1400,'#b5220f'],[1490,'#d93c14'],[1598,'#ee5c1f'],[1706,'#f68b2e'],[1796,'#f9ae48'],[1922,'#fcd873'],[2012,'#fdeea3'],[2192,'#fffbe8']];
const TINT=[[400,'#cdd2d6'],[428,'#e8dda6'],[446,'#e0c873'],[469,'#cf9a3c'],[491,'#8f5632'],[509,'#7b3b58'],[531,'#5b2f86'],[550,'#25337f'],[567,'#2c63bf'],[610,'#8fb0cb']],TNAME=[[428,'Pale yellow'],[446,'Straw'],[469,'Golden yellow'],[491,'Brown'],[509,'Brown, purple spots'],[531,'Purple'],[550,'Dark blue'],[567,'Bright blue']];
/** Stress factor at a shoulder, D/d = 1.5 in bending, read off NASA RP-1123, Figure 1(a). r is a share of d. */
const KT=[[.015,2.95],[.02,2.71],[.03,2.39],[.05,2.08],[.075,1.83],[.1,1.69],[.125,1.6],[.15,1.53],[.2,1.43]],kt=r=>{let i=0;while(i<KT.length-2&&r>KT[i+1][0])i++;const [a,p]=KT[i],[b,q]=KT[i+1];return p+(q-p)*clamp((r-a)/(b-a),0,1)};
/** The pull curve of this training bar: stretch in percent, stress in ksi. Yield 36 and highest 55 as 1025 steel in MIL-HDBK-5J. */
const PULL={yield:36,top:55,at:18,end:28},ksi=e=>e<=.124?e*290:e<1.5?36:e<=PULL.at?36+19*(1-(1-(e-1.5)/16.5)**2.2):e<=PULL.end?55-11*((e-18)/10)**1.6:0;
Rig.Metals={DENS,VOL,kt,ksi,PULL};

/* ---------- the grain picture ---------- */
const N=230,cells={};
function field(n,seed){const k=n+'/'+seed;if(cells[k])return cells[k];const X=[],Y=[],id=new Uint16Array(N*N),ed=new Float32Array(N*N);for(let i=0;i<n;i++){X.push(hash(i,seed)*N*1.1-N*.05);Y.push(hash(i,seed+9)*N*1.1-N*.05)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=1e9,b=1e9,q=0;for(let i=0;i<n;i++){const d=(X[i]-x)**2+(Y[i]-y)**2;if(d<a){b=a;a=d;q=i}else if(d<b)b=d}id[y*N+x]=q;ed[y*N+x]=Math.sqrt(b)-Math.sqrt(a)}return cells[k]={id,ed}}
const KINDS={
 pearlite:(i,e,x,y)=>{if(e<1.1)return 70;if(hash(i,3)<.45)return 226;const a=hash(i,5)*PI;return 128+52*Math.sin((x*Math.cos(a)+y*Math.sin(a))*1.55)},
 coarse:(i,e,x,y)=>{if(e<1.1)return 70;if(hash(i,3)<.5)return 230;const a=hash(i,5)*PI;return 150+62*Math.sin((x*Math.cos(a)+y*Math.sin(a))*.72)},
 austenite:(i,e)=>e<1.5?58:168+hash(i,7)*52,
 martensite:(i,e,x,y)=>{const a=hash(i,5)*PI,u=x*Math.cos(a)+y*Math.sin(a),v=y*Math.cos(a)-x*Math.sin(a);const k=Math.floor(u/3.1+v*.012*(hash(i,8)-.5)*8),l=34+70*hash(k,i+4),c=(hash(k,i+1)-.5)*50;return Math.abs(v-c-(hash(i,6)-.5)*200)%l<2.2?60:62+165*hash(k+Math.floor((v-c)/l)*31,i)},
 tempered:(i,e,x,y)=>{const a=hash(i,5)*PI,u=x*Math.cos(a)+y*Math.sin(a);return 92+24*Math.sin(u*1.1)+(hash(x,y)>.86?70:0)}};
const SIZE={pearlite:70,coarse:34,austenite:70,martensite:80,tempered:150},tile=document.createElement('canvas');tile.width=tile.height=N;
/** A round look through the microscope. kind now, into: what it is turning into, share: how far, n: how many grains. */
function grains(g,cx,cy,R,o){const q=tile.getContext('2d'),im=q.createImageData(N,N),A=field(o.n||SIZE[o.kind],2),C=o.into?field(o.m||SIZE[o.into],2):null,f=KINDS[o.kind],h=o.into&&KINDS[o.into];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p=y*N+x,on=C&&hash(C.id[p],11)<o.share,v=on?h(C.id[p],C.ed[p],x,y):f(A.id[p],A.ed[p],x,y);im.data[p*4]=v*1.02;im.data[p*4+1]=v*.99;im.data[p*4+2]=v*.93;im.data[p*4+3]=255}
 q.putImageData(im,0,0);g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();g.drawImage(tile,cx-R,cy-R,R*2,R*2);g.restore();g.lineWidth=R*.05;g.strokeStyle='#0b1116';g.beginPath();g.arc(cx,cy,R,0,7);g.stroke()}
/** What 1045 steel looks like at a temperature, on the way up. */
const heated=t=>t<1330?{kind:'pearlite'}:t<1450?{kind:'pearlite',into:'austenite',share:(t-1330)/120,m:70}:{kind:'austenite',n:t<1650?70:t<1750?40:t<1850?24:14};

/* ---------- sparks ---------- */
/** Four known streams. long: compared with the longest. From Navy Machinery Repairman, pages 3-11 to 3-14. */
const STREAM=[{name:'Low-carbon steel',long:1,a:'#ffd48a',b:'#fff6df',burst:.16,rays:4,again:0},{name:'Gray cast iron',long:.36,a:'#ff4a1c',b:'#ffcf73',burst:.75,rays:5,again:1},{name:'High-carbon steel',long:.79,a:'#fff0cf',b:'#ffffff',burst:.95,rays:7,again:3},{name:'304 stainless steel',long:.71,a:'#ffc36a',b:'#fff3d8',burst:.1,rays:3,again:0}];
function sparks(g,w,h,o,seed=1){const y0=h*.4,W=w*.95*o.long,star=(x,y,r,n,k)=>{for(let i=0;i<n;i++){const a=hash(i,k)*2*PI,l=r*(.5+.6*hash(k,i));g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}};
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round';const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,o.a);gr.addColorStop(.55,o.a);gr.addColorStop(1,o.b);
 for(let i=0;i<64;i++){const l=W*(.45+.55*hash(i,seed)),d=(hash(i,seed+3)-.5)*h*.62*o.long+h*.07*o.long,s=W*.25*hash(i,seed+5),P=t=>[s*t+(l)*t*(1-s/W),y0+d*t+h*.1*o.long*t*t],t0=hash(i,seed+6)*.35;
  g.strokeStyle=gr;g.globalAlpha=.35+.5*hash(i,seed+8);g.lineWidth=1.3+1.9*hash(i,seed+2);g.beginPath();g.moveTo(...P(i%3?t0:0));for(let t=t0;t<=1;t+=.1)g.lineTo(...P(t));g.lineTo(...P(1));g.stroke();
  if(hash(i,seed+13)<o.burst){g.globalAlpha=.9;g.strokeStyle=o.b;g.lineWidth=1.8;const e=P(1);star(e[0],e[1],h*(o.again?.045:.055),o.rays,i+seed);for(let k=0;k<o.again;k++){const p=P(.42+.5*hash(i,k+20+seed));star(p[0],p[1],h*.034,o.rays,i*7+k+seed)}}}
 const c=g.createRadialGradient(0,y0,1,0,y0,h*.16);c.addColorStop(0,o.a);c.addColorStop(1,'rgba(255,120,30,0)');g.globalAlpha=.8;g.fillStyle=c;g.fillRect(0,0,h*.16,h);g.restore()}

const card=(k,w,h,draw,x,y,z,rot=[-.2,0,0])=>{const q=k.at(x,y,z,rot);q.box(PAPER,w,h,.04,0,h/2,0,{r:.015});q.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,H)=>{g.fillStyle=CREAM;g.fillRect(0,0,W,H);draw(g,W,H)}),w-.04,h-.04,0,h/2,.024);q.box(BLACK,w*.5,.06,.3,0,.03,-.16,{r:.02});return q};
/** A screen on a stand. y is its middle. */
const screen=(k,l,w,h,x,y,z,o={})=>{const q=k.at(x,y,z,[o.tilt||0,o.yaw||0,0]);q.box(DARKP,w+.22,h+.22,.16,0,0,-.09,{r:.07});q.print(l.m,w,h,0,0,.002);if(!o.bare){k.cyl(BLACK,.075,y-h/2,x,(y-h/2)/2,z-.14);k.cyl(BLACK,.55,.07,x,.035,z-.14,{bevel:.03})}return q};
const own=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.55,emissive:'#000000',...o});
/** Gear outline, seen from the front. */
const teeth=(n,R,r)=>{const p=[];for(let i=0;i<n;i++)for(const [f,q] of [[-.27,r],[-.13,R],[.13,R],[.27,r]]){const a=(i+f)*2*PI/n+PI/2;p.push([Math.cos(a)*q,Math.sin(a)*q])}return p};

G.metals=()=>{
 const S={},H={S,stress:0,stretch:0,temp:70,k:3};
 const lamp=()=>new T.MeshStandardMaterial({color:'#20262b',roughness:.4});
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // ---------- a scale and four known bars ----------
   const s=st('weighSet');const c=s.part('metScale',.35,0,.55);
   c.box(DARKP,2.5,.34,2.3,0,.22,0,{r:.12});for(const x of [-1,1])for(const z of [-.9,.9])c.cyl(BLACK,.11,.08,x,.04,z);c.box(SATIN,2.1,.07,1.45,0,.46,-.25,{r:.03});c.box(['powder',{color:'#46565d'}],2.3,.05,.56,0,.4,.83,{r:.03,rot:[.35,0,0]});
   H.disp=live(520,130,(g,w,h,o)=>{g.fillStyle='#b9cbb0';g.fillRect(0,0,w,h);text(g,(o.v??.5).toFixed(2),w*.62,h*.54,104,'#13211a',{a:'right',w:800});text(g,'lb',w*.68,h*.6,60,'#13211a')},{glow:.25});c.print(H.disp.m,1.3,.325,-.3,.445,.84,[-PI/2+.35,0,0]);for(const x of [.62,.92])c.cyl(KNOB,.1,.05,x,.44,.84,{rot:[.35,0,0]});
   const u=s.part('metBarX',.35,.7,.3);u.cyl(TITAN,.2,1.6,0,0,0,{rot:[0,0,PI/2],bevel:.025,seg:32});for(const x of [-.55,.55])u.box(BLACK,.08,.1,.5,x,-.17,0,{r:.02});
   const w=s.part('metRack',3.75,0,-.35);w.box(WOOD,4.4,.5,1.1,0,.25,0,{r:.05});
   [['metBarAl','Aluminum','6061',ALU,.098],['metBarTi','Titanium','6Al-4V',TITAN,.160],['metBarSs','Stainless','304',BRIGHT,.286],['metBarSt','Carbon steel','1025',MILL,.284]].forEach(([n,a,b,m,d],i)=>{const x=2.15+i*1.07,q=s.part(n,x,0,-.45);q.cyl(m,.2,1.6,0,1.12,0,{bevel:.025,seg:32});
    card(s,1.0,.92,(g,W,H2)=>{text(g,a,W/2,H2*.2,34,INKC,{a:'center',w:800});text(g,b,W/2,H2*.42,32,INKC,{a:'center'});text(g,d.toFixed(3),W/2,H2*.68,58,INKC,{a:'center',w:800});text(g,'lb in one cubic inch',W/2,H2*.89,23,INKC,{a:'center'})},x,0,.6)})}

  { // ---------- four bright bars and a magnet ----------
   const s=st('magnetSet');s.box(WOOD,6.2,.55,1.2,2.3,.27,-.45,{r:.06});
   ['A','B','C','D'].forEach((n,i)=>{const x=.05+i*1.5,q=s.part('metMag'+n,x,0,-.45);q.cyl(i===1?['stainless',{color:'#d3d8da',rough:.26}]:BRIGHT,.27,2,0,1.45,0,{bevel:.03,seg:36});s.print(Rig.print(150,110,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,n,w/2,h*.55,84,INKC,{a:'center',w:800})}),.5,.36,x,.28,.156)});
   H.tag=live(1240,300,(g,w,h,o)=>{g.clearRect(0,0,w,h);if(!o.on)return;['1018|Magnet holds','4140|Magnet holds','430 stainless|Magnet holds','304 stainless|Magnet falls off'].forEach((t,i)=>{const [a,b]=t.split('|'),x=w*(i*.25+.125);g.fillStyle=i===3?'#fff3c9':CREAM;g.fillRect(x-146,20,292,250);text(g,a,x,96,34,INKC,{a:'center',w:800});text(g,b,x,186,32,INKC,{a:'center'})})});H.tag.m.transparent=true;s.print(H.tag.m,6,1.45,2.3,3.35,-.5)}
  { const m=part('metMagnet');m.group.userData.keep=true;H.magnet=m.group;m.cyl(RED,.36,.42,0,0,0,{axis:'z',bevel:.06,seg:36});m.cyl(SATIN,.31,.06,0,0,-.23,{axis:'z'});m.cyl(BLACK,.07,.5,0,0,.42,{axis:'z'});m.ball?.(KNOB,.17,0,0,.72)}

  { // ---------- sparks ----------
   const s=st('sparkSet');
   const v=s.part('metVise',.1,0,0);v.cyl(IRON,.75,.2,0,.1,0,{bevel:.05});v.box(IRON,.95,.75,.9,0,.52,-.05,{r:.14});for(const x of [-.36,.36]){v.box(IRON,.44,.75,1.15,x*1.12,1.2,0,{r:.08});v.box(GROUND,.1,.36,1.15,x*.68,1.42,0,{r:.015})}v.cyl(SATIN,.11,1.1,-.95,1,0,{axis:'x'});v.cyl(SATIN,.055,1.2,-1.4,1,0,{axis:'z'});
   H.barMat=own('#71787d',{metalness:.7});const b=s.part('metSparkBar',.1,0,0);b.add(Rig.form.cyl(.19,1.5,{bevel:.02,seg:32}),H.barMat,0,1.7,0);
   const g0=s.part('metGrinder',.1,3.13,0);const w=g0.part('metWheel');w.group.userData.keep=true;H.wheel=w.group;w.cyl(['concrete',{color:'#8d8f92'}],.66,.17,0,0,0,{axis:'z',bevel:.03,seg:56});w.cyl(['paper',{color:'#2b5b8f'}],.27,.18,0,0,0,{axis:'z'});w.cyl(SATIN,.09,.3,0,0,.02,{axis:'z'});w.box(CREAM?PAPER:PAPER,.07,.18,.185,.17,0,0,{r:.01});
   g0.add(Rig.form.sleeve(.84,.36,.11,{from:PI*.5,arc:PI,seg:40}),RED,0,0,0,[PI/2,0,0]);g0.cyl(['powder',{color:'#c79a2b'}],.33,1.15,0,0,-.85,{axis:'z',bevel:.08});g0.cyl(BLACK,.24,1,0,0,-1.75,{axis:'z',bevel:.08});g0.cyl(BLACK,.15,.35,0,0,-.2,{axis:'z'});
   const p=s.part('metBoard',3.35,3,-2.45);p.box(DARKP,7.4,5.4,.12,0,0,0,{r:.06});p.print(Rig.print(1480,1080,(g,w,h)=>{g.fillStyle='#0c1216';g.fillRect(0,0,w,h);g.strokeStyle='#3c4a52';g.lineWidth=3;g.strokeRect(24,24,w-48,430);text(g,'PHOTO: YOUR UNKNOWN BAR',54,70,38,'#e8eef0',{w:800});g.save();g.translate(150,130);sparks(g,1240,300,STREAM[2],41);g.restore();text(g,'Designed by J. A. Orcutt',w-54,425,22,'#8d9aa1',{a:'right'})}),7.2,5.25,0,0,.066);
   H.which=live(1000,150,(g,w,h,o)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'KNOWN BAR '+((o.i||0)+1),30,h*.52,52,'#a33015',{w:800});text(g,STREAM[o.i||0].name,480,h*.52,46,INKC)});s.print(H.which.m,4.2,.63,3.7,.55,1.0,[-.25,0,0]);s.box(BLACK,4.3,.07,.4,3.7,.16,.95,{r:.03});
   const l=live(1240,520,(g,w,h,o)=>sparks(g,w,h,STREAM[o.i||0],o.seed||1));H.stream=l;l.m=new T.MeshBasicMaterial({map:l.m.map,transparent:true,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending});const q=s.part('metSparks');q.group.userData.keep=true;q.print(l.m,6.2,2.6,.14+3.1,2.2,.06)}

  { // ---------- five stamped bars ----------
   const s=st('stampSet');s.box(WOOD,7,.35,2.2,2.2,.17,-.3,{r:.05});
   [['metS4140','4140',BLACK],['metS6061','6061-T6',ALU],['metS1018','1018',MILL],['metS1045','1045',['steel',{color:'#62696e',rough:.55}]],['metS304','304',BRIGHT]].forEach(([n,t,m],i)=>{const x=-.6+i*1.4,q=s.part(n,x,.95,-.3);q.cyl(m,.6,2.4,0,0,0,{axis:'z',bevel:.03,seg:48});q.cyl(GROUND,.585,.02,0,0,1.2,{axis:'z',seg:48});q.print(Rig.print(330,330,(g,w,h)=>{g.clearRect(0,0,w,h);const f=t.length>5?68:104;for(const [d,c] of [[2,'rgba(255,255,255,.75)'],[0,'#14191d']])text(g,t,w/2+d,h*.52+d,f,c,{a:'center',w:800})},{transparent:true}),1.1,1.1,0,0,1.216);for(const d of [-.6,.6])s.box(WOOD,.34,.5,1.9,x+d*.95,.5,-.3,{r:.05,rot:[0,0,d*1.1]})});
   s.box(DARKP,5.4,2.1,.1,2.2,3.15,-1.6,{r:.04});for(const x of [.2,4.2])s.cyl(BLACK,.06,2.2,x,1.1,-1.62);s.print(Rig.print(1300,500,(g,w,h)=>{g.fillStyle='#f3f5f1';g.fillRect(0,0,w,h);g.strokeStyle=INKC;g.lineWidth=3;g.strokeRect(16,16,w-32,h-32);text(g,'MATERIAL:',50,85,40,INKC,{w:800});text(g,'PLAIN CARBON STEEL, 0.45 % CARBON',50,150,50,INKC,{w:800});g.lineWidth=4;g.strokeRect(70,260,300,130);g.strokeRect(370,285,220,80);g.setLineDash([26,8,6,8]);g.lineWidth=2;g.beginPath();g.moveTo(40,325);g.lineTo(630,325);g.stroke();g.setLineDash([]);titleBlock(g,w-22,h-22,560,190,{title:'STUD, TRAINING PART',no:'H5-MET-04'})}),5.2,2,2.2,3.15,-1.545)}

  { // ---------- the certificate and three bars ----------
   const s=st('certSet');const c=s.part('metCert',.55,2.15,-.2,[-.16,0,0]);c.box(['wood',{color:'#8a6238'}],3.3,4.1,.08,0,0,0,{r:.04});c.box(SATIN,1.1,.24,.14,0,1.98,.07,{r:.05});c.box(PAPER,3.02,3.72,.02,0,-.08,.05,{r:.005});
   H.cert=live(906,1116,(g,w,h,o)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.strokeStyle=INKC;g.lineWidth=3;g.strokeRect(22,22,w-44,h-44);text(g,'MILL TEST REPORT',48,82,54,INKC,{w:800});text(g,'Training copy',w-48,84,28,'#a33015',{a:'right',w:800});
    const row=(a,b,y,hi)=>{if(hi){g.fillStyle='#ffe07a';g.fillRect(34,y-36,w-68,72)}text(g,a,48,y,34,'#4a5963');text(g,b,w-48,y,hi===undefined?38:50,INKC,{a:'right',w:800})};row('Grade','4140',160);row('Heat number','A73418',240,!!o.hi);row('Size','1 in. square bar',320);
    g.beginPath();g.moveTo(34,372);g.lineTo(w-34,372);g.stroke();text(g,'CHEMISTRY OF THIS HEAT, percent',48,412,30,INKC,{w:800});[['C','.41'],['Mn','.87'],['P','.012'],['S','.018'],['Si','.25'],['Cr','.95'],['Mo','.20']].forEach(([a,b],i)=>{const x=95+i*119;text(g,a,x,472,38,'#4a5963',{a:'center'});text(g,b,x,526,40,INKC,{a:'center',w:800})});
    g.beginPath();g.moveTo(34,574);g.lineTo(w-34,574);g.stroke();text(g,'PULL TEST OF THIS HEAT',48,614,30,INKC,{w:800});row('Tensile strength','148 ksi',676);row('Yield strength','131 ksi',736);row('Elongation in 2 in.','15 %',796);titleBlock(g,w-22,h-22,560,190,{title:'MILL TEST REPORT',no:'H5-MET-05'})});c.print(H.cert.m,3,3.7,0,-.08,.064);s.box(WOOD,2.2,.3,1.1,.55,.15,-.1,{r:.05});
   [['metHeatA','4140  HT A73481',-.75],['metHeatC','',0],['metHeatB','4140  HT A73418',.75]].forEach(([n,t,z],i)=>{const y=[1.95,1.2,.45][i],q=s.part(n,4.15,y,[-.75,-.05,.65][i]);q.box(MILL,3.3,.5,.5,0,0,0,{r:.03});if(t)q.print(Rig.print(960,140,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,t,w/2,h/2,104,'#f7f4e6',{a:'center',w:800})},{transparent:true}),3.1,.45,0,0,.254);else{q.box(GROUND,.02,.48,.48,-1.65,0,0,{r:.005});q.cyl(GROUND,.2,.01,1.2,0,.25,{axis:'z'})}});
   for(const x of [2.85,5.45]){s.box(DARKP,.16,.18,2.2,x,.1,-.05,{r:.03});s.box(DARKP,.16,.95,.5,x,.48,-.05,{r:.03});s.box(DARKP,.16,1.7,.5,x,.85,-.75,{r:.03})}}

  { // ---------- the pull tester ----------
   const s=st('pullSet'),x=.75;const f=s.part('metFrame',x,0,-.3);f.box(PAINT,2.9,.55,2,0,.28,0,{r:.12});for(const d of [-1.05,1.05]){f.cyl(['chrome',{}],.14,4.7,d,2.8,0);f.cyl(BLACK,.24,.25,d,.65,0)}f.box(PAINT,2.75,.55,1.05,0,5.2,0,{r:.12});f.print(Rig.print(640,120,(g,w,h)=>{g.fillStyle='#37454b';g.fillRect(0,0,w,h);text(g,'PULL TESTER  20,000 LB',w/2,h*.38,40,CREAM,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,h*.78,26,CREAM,{a:'center'})}),1.7,.32,0,5.2,.53);
   const grip=(q,up)=>{const a=up?1:-1;q.cyl(SATIN,.2,.34,0,a*.62,0);q.box(BLACK,.95,.75,.6,0,a*.12,0,{r:.07});q.box(GROUND,.3,.3,.64,0,-a*.12,0,{r:.03});for(const d of [-.36,.36])q.cyl(SATIN,.07,.66,d,a*.12,0,{axis:'z'})};
   const lo=s.part('metGripLow',x,1.1,-.3);grip(lo,false);const h=s.part('metCross',x,0,-.3);h.group.userData.keep=true;H.cross=h.group;h.box(['paint',{color:'#5f7d86'}],2.75,.42,.95,0,1.32,0,{r:.1});h.cyl(SATIN,.32,.3,0,.98,0);grip(h.at(0,.3,0),true);
   H.steel=own('#b7bec3',{metalness:.85,roughness:.32});const b=s.part('metPullBar',x,1.2,-.3);b.group.userData.keep=true;H.pb=[0,1].map(()=>{const m=new T.Mesh(new T.BufferGeometry(),H.steel);m.castShadow=true;m.userData.keep=true;b.group.add(m);return m});
   H.curve=live(1180,920,(g,w,h,o)=>{const e=o.e||0,X=v=>120+v/32*(w-165),Y=v=>h-120-v/ (o.more?225:70)*(h-230);g.fillStyle='#0f1a20';g.fillRect(0,0,w,h);g.strokeStyle='#2b3d46';g.lineWidth=2;for(let i=0;i<=30;i+=5){g.beginPath();g.moveTo(X(i),Y(0));g.lineTo(X(i),60);g.stroke();text(g,String(i),X(i),h-88,30,'#a9bac2',{a:'center'})}for(let i=0;i<=(o.more?200:60);i+=(o.more?50:10)){g.beginPath();g.moveTo(X(0),Y(i));g.lineTo(w-45,Y(i));g.stroke();text(g,String(i),106,Y(i),30,'#a9bac2',{a:'right'})}text(g,'Stress, ksi',28,30,34,'#e8eef0');text(g,'Stretch, percent',w/2,h-36,34,'#e8eef0',{a:'center'});
    const line=(f,to,c)=>{g.strokeStyle=c;g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(X(0),Y(0));for(let t=0;t<=to+1e-6;t+=t<1.6?.05:.25)g.lineTo(X(t),Y(f(t)));g.stroke()};
    if(o.more){line(t=>Math.min(290*t,200+t*6),.8,'#ff7a5c');text(g,'Hardened, not tempered',X(1.8),Y(203),34,'#ff9d85',{w:800});text(g,'×',X(.8),Y(205),50,'#ff7a5c',{a:'center',w:800})}
    line(ksi,Math.min(e,PULL.end),'#6fd3e8');g.fillStyle='#fff';if(e<PULL.end){g.beginPath();g.arc(X(e),Y(ksi(e)),13,0,7);g.fill()}else text(g,'×',X(28),Y(44),70,'#fff',{a:'center',w:800});
    text(g,'Training curves',w-48,30,28,'#a9bac2',{a:'right'});if(o.names&&!o.more){const c='#ffe07a';text(g,'Yield',X(1.2),Y(30),36,c,{w:800});text(g,'Highest load',X(18),Y(60),36,c,{a:'center',w:800});text(g,'Break',X(28.6),Y(37),36,c,{a:'center',w:800})}if(o.more)text(g,'Soft steel',X(14),Y(72),34,'#9be4f3',{a:'center',w:800})},{glow:.5});screen(s,H.curve,3.7,2.885,4.3,2.75,-.7,{yaw:-.12})}

  { // ---------- furnace, tank, rack ----------
   const s=st('heatSet'),x=.75;const f=s.part('metFurnace',x,0,-.9);const Y=[.95,3.15];
   f.box(PAINT,2.9,.9,2.5,0,.47,0,{r:.08});for(const d of [-1.15,1.15])f.box(PAINT,.6,2.2,2.5,d,2.05,0,{r:.06});f.box(PAINT,2.9,.55,2.5,0,2.95,0,{r:.08});f.box(PAINT,2.9,2.2,.3,0,2.05,-1.12,{r:.05});
   f.box(BRICK,1.72,.2,2.1,0,1.0,.05,{r:.02});f.box(BRICK,1.72,.14,2.1,0,2.62,.05,{r:.02});for(const d of [-.83,.83])f.box(BRICK,.12,1.55,2.1,d,1.85,.05,{r:.02});f.box(BRICK,1.6,1.55,.1,0,1.85,-.93,{r:.02});
   H.elem=lamp();for(const d of [-.72,.72])for(let i=0;i<4;i++)f.add(Rig.form.cyl(.035,1.7,{seg:10}),H.elem,d,1.35+i*.33,.05,[PI/2,0,0]);
   H.glowMat=new T.MeshBasicMaterial({color:'#ff7a2a',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});f.add(new T.PlaneGeometry(1.52,1.45),H.glowMat,0,1.84,-.86);f.add(new T.PlaneGeometry(1.52,1.9),H.glowMat,0,1.112,.1,[-PI/2,0,0]);
   const d=f.at(-1.42,1.85,1.3,[0,-1.95,0]);d.box(PAINT,2.0,2.0,.2,1.0,0,.1,{r:.07});d.box(BRICK,1.5,1.45,.18,1.1,0,-.06,{r:.04});d.cyl(BLACK,.05,.9,1.85,0,.32);
   f.box(DARKP,1.9,.52,.06,0,.5,1.26,{r:.03});H.ctl=live(420,150,(g,w,h,o)=>{g.fillStyle='#160a08';g.fillRect(0,0,w,h);text(g,Rig.num?Rig.num(o.t||70):String(o.t||70),w*.72,h*.54,92,'#ff5a3a',{a:'right',w:800});text(g,'°F',w*.76,h*.52,54,'#ff5a3a')},{glow:.9});f.print(H.ctl.m,1.05,.375,-.3,.5,1.296);for(const q of [.45,.72])f.cyl(q>.6?RED:KNOB,.09,.07,q,.5,1.31,{axis:'z'});
   const t=s.part('metTank',3.3,0,-.3);for(const q of [-.92,.92]){t.box(DARKP,.1,1.45,1.9,q,.73,0,{r:.03});t.box(DARKP,1.9,1.45,.1,0,.73,q,{r:.03})}t.box(DARKP,1.9,.1,1.9,0,.06,0);for(const q of [-.95,.95]){t.box(SATIN,.12,.07,2.02,q,1.48,0,{r:.03});t.box(SATIN,2.02,.07,.12,0,1.48,q,{r:.03})}t.add(new T.PlaneGeometry(1.78,1.78),own('#4a2f12',{roughness:.08,metalness:.1}),0,1.15,0,[-PI/2,0,0]);t.print(Rig.print(420,170,(g,w,h)=>{g.fillStyle='#ffd23c';g.fillRect(0,0,w,h);text(g,'QUENCH OIL',w/2,h*.38,58,INKC,{a:'center',w:800});text(g,'Keep water out',w/2,h*.78,36,INKC,{a:'center'})}),1.2,.48,0,.78,.975);
   H.smoke=[0,1,2,3,4].map(i=>{const m=new T.Mesh(new T.SphereGeometry(.2+.05*i,16,12),new T.MeshBasicMaterial({color:'#cfd3d2',transparent:true,opacity:0,depthWrite:false}));m.position.set(3.3+(hash(i)-.5)*.9,1.5,-.3+(hash(i,4)-.5)*.6);m.userData.keep=true;s.group.add(m);return m});
   const r=s.part('metAir',5.4,0,-.9);for(const q of [-.75,.75])for(const z of [-.45,.45])r.cyl(BLACK,.04,.75,q,.38,z);for(let i=0;i<9;i++)r.cyl(SATIN,.025,1.1,-.72+i*.18,.76,0,{axis:'z',seg:8});for(const z of [-.5,.5])r.cyl(SATIN,.04,1.6,0,.74,z,{axis:'x',seg:10});
   const m=s.part('metLime',5.3,0,1.2);for(const q of [-.75,.75])m.box(WOOD,.1,.7,1.3,q,.36,0,{r:.02});for(const z of [-.6,.6])m.box(WOOD,1.6,.7,.1,0,.36,z,{r:.02});m.box(['foam',{color:'#e9e7de'}],1.42,.1,1.12,0,.52,0,{r:.04});m.print(Rig.print(420,130,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'DRY LIME',w/2,h*.55,64,INKC,{a:'center',w:800})}),1.0,.31,0,.36,.656);
   H.lime=m.group;
   H.scope=live(760,860,(g,w,h,o)=>{g.fillStyle='#0f1a20';g.fillRect(0,0,w,h);grains(g,w/2,400,340,o.g||{kind:'pearlite'});text(g,o.a||'',w/2,790,44,'#ffffff',{a:'center',w:800});text(g,'The grains, much larger',w/2,32,30,'#a9bac2',{a:'center'})},{glow:.55});const q=s.part('metScope');q.group.userData.keep=true;H.scopeG=q.group;screen(q,H.scope,2.3,2.6,3.9,3.75,-1.9);
   const z=s.part('metSigns');z.group.userData.keep=true;H.signs=z.group;H.sign=[['metCoolFurnace','coarse','Shut in the furnace',x,4.35,-.9],['metCoolTank','martensite','Into the oil',3.3,3.0,-1.55],['metCoolAir','pearlite','Out in still air',5.4,2.65,-1.7]].map(([n,kind,a,X,y,Z],i)=>{const l=live(520,600,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);grains(g,w/2,265,225,{kind});text(g,a,w/2,552,44,INKC,{a:'center',w:800})}),p=z.part(n);screen(p,l,1.45,1.67,X,y,Z,{bare:!i});if(!i)p.cyl(BLACK,.06,.4,X,3.35,Z-.14);return l});
   // the bars that rest in each place while they cool
   H.coolBars=z.group;for(const [X,y,Z] of [[x,1.27,-.8],[5.4,.94,-.9]]){const p=z.at(X,y,Z);p.cyl(MILL,.16,1.2,0,0,0,{axis:'x',bevel:.03})}}
  { const m=part('metHotBar');m.group.userData.keep=true;H.hot=m.group;H.hotMat=own('#555c61');m.add(Rig.form.cyl(.16,1.2,{bevel:.03,seg:28}),H.hotMat,0,0,0,[0,0,PI/2]);const t=m.part('metTongs');t.group.userData.keep=true;H.tongs=t.group;for(const d of [-1,1])t.tube(BLACK,[V(0,d*.2,-.12),V(0,d*.2,.25),V(d*.03,d*.05,.75),V(d*.03,-d*.22,2.6)],.045,{soft:.12,seg:10});t.cyl(BLACK,.07,.2,0,0,.72,{axis:'x'})}

  { // ---------- tempering ----------
   const s=st('temperSet'),c=s.part('metPlate',2.4,0,.3);c.box(DARKP,4.3,.55,2,0,.34,0,{r:.1});c.box(GROUND,4,.16,1.7,0,.7,0,{r:.03});for(const x of [-1.8,1.8])for(const z of [-.75,.75])c.cyl(BLACK,.12,.08,x,.04,z);H.tctl=live(420,130,(g,w,h,o)=>{g.fillStyle='#160a08';g.fillRect(0,0,w,h);text(g,(o.t||400)+' °F',w/2,h*.55,104,'#ff5a3a',{a:'center',w:800})},{glow:.9});c.print(H.tctl.m,1.15,.355,0,.34,1.004);c.cyl(KNOB,.13,.12,1.2,.34,1.05,{axis:'z'});
   H.punchMat=own('#cdd2d6',{metalness:.6,roughness:.24});const P=[[0,1.45],[.05,1.42],[.17,1.1],[.17,.55],[.25,.45,.05],[.25,-1.35,.05],[.2,-1.45,.04],[0,-1.45]],p=s.part('metPunch',2.4,1.04,.35);p.add(Rig.form.lathe(P,{seg:36}),H.punchMat,0,0,0,[0,0,-PI/2]);
   const y=s.part('metSnap');y.group.userData.keep=true;H.snap=y.group;const G2=BRIGHT,face=['rock',{color:'#a5a9ab'}];const a=y.at(1.35,.27,2.05,[0,-.6,0]);a.add(Rig.form.lathe([[0,.05],[.2,.12],[.25,0],[.25,-1.35,.05],[0,-1.4]],{seg:32}),G2,0,0,0,[0,0,-PI/2]);a.cyl(face,.235,.03,.03,0,0,{axis:'x'});const b=y.at(2.35,.27,2.0,[0,.55,0]);b.add(Rig.form.lathe([[0,1.05],[.05,1.02],[.17,.7],[.17,.25],[.25,.15,.03],[.25,-.02],[0,0]],{seg:32}),G2,0,0,0,[0,0,-PI/2]);b.cyl(face,.235,.03,-.03,0,0,{axis:'x'});
   s.box(DARKP,6,2.15,.1,2.4,2.75,-1.3,{r:.05});for(const x of [.2,4.6])s.cyl(BLACK,.06,1.8,x,.9,-1.32);s.print(Rig.print(1500,520,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'TEMPER COLORS ON BRIGHT STEEL',40,48,42,INKC,{w:800});text(g,'Designed by J. A. Orcutt',w-40,48,24,INKC,{a:'right'});TNAME.forEach(([t,n],i)=>{const W=(w-80)/8,x=40+i*W;g.fillStyle=ramp(TINT,t);g.fillRect(x+4,90,W-8,230);text(g,t+' °F',x+W/2,365,42,INKC,{a:'center',w:800});const q=n.split(/[ ,]+/);text(g,q[0],x+W/2,420,32,INKC,{a:'center'});if(q[1])text(g,q.slice(1).join(' '),x+W/2,460,q.length>2?25:32,INKC,{a:'center'})})}),5.8,2.01,2.4,2.75,-1.245)}

  { // ---------- three cut gears ----------
   const s=st('gearSet'),n=16,R=1.0,r=.78,O=teeth(n,R,r);
   [['metGearSoft','A','#d9dcda','#d9dcda'],['metGearHard','B','#4d5357','#4d5357'],['metGearCase','C','#d9dcda','#4d5357']].forEach(([m,a,core,rim],i)=>{const x=.05+i*2.35,p=s.part(m,x,1.5,-.1);p.plate(SATIN,O,.42,0,0,0,{bevel:.015,holes:[[0,0,.27]]});p.print(Rig.print(640,640,(g,w,h)=>{g.clearRect(0,0,w,h);const c=w/2,k=w/2.1,path=()=>{g.beginPath();O.forEach(([X,Y],j)=>g[j?'lineTo':'moveTo'](c+X*k,c-Y*k));g.closePath()};path();g.save();g.clip();g.fillStyle=core;g.fillRect(0,0,w,h);if(rim!==core){path();g.strokeStyle=rim;g.lineJoin='round';g.lineWidth=46;g.stroke()}g.restore();
     if(i===1){g.strokeStyle='#f4efe2';g.lineWidth=5;g.beginPath();const y=c-.8*k;g.moveTo(c-.12*k,y);g.lineTo(c-.05*k,y+16);g.lineTo(c+.02*k,y+4);g.lineTo(c+.12*k,y+18);g.stroke()}if(i===0){g.strokeStyle='#8b3b22';g.lineWidth=6;for(let j=0;j<n;j++){const q=j*2*PI/n+PI/2;g.beginPath();g.moveTo(c+Math.cos(q-.05)*k*.97,c-Math.sin(q-.05)*k*.97);g.lineTo(c+Math.cos(q+.08)*k*.9,c-Math.sin(q+.08)*k*.9);g.stroke()}}
     g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(c,c,.27*k,0,7);g.fill();g.restore()},{transparent:true}),2.1,2.1,0,0,.262);s.box(WOOD,1.3,.62,.9,x,.31,-.1,{r:.06});for(const d of [-.5,.5])s.box(WOOD,.22,.5,.8,x+d,.75,-.1,{r:.05,rot:[0,0,d*-1]});s.print(Rig.print(130,110,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,a,w/2,h*.55,84,INKC,{a:'center',w:800})}),.46,.39,x,.31,.356)});
   card(s,2.75,.61,(g,w,h)=>{text(g,'Gears cut open and etched with acid',w/2,h*.3,34,INKC,{a:'center',w:800});text(g,'Dark is hard. Light is soft.',w/2,h*.7,37,INKC,{a:'center'})},2.4,0,2.2)}

  { // ---------- where to test ----------
   const s=st('spotSet'),p=s.part('metTestPlate',2.4,0,0);p.box(GROUND,4.6,.6,2.9,0,.32,0,{r:.04});p.print(Rig.print(1500,940,(g,w,h)=>{g.fillStyle='#b4bbc0';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.strokeStyle=`rgba(${hash(i)>.5?'255,255,255':'60,70,76'},.16)`;g.lineWidth=1;const y=hash(i,2)*h,x=hash(i,3)*w;g.beginPath();g.moveTo(x,y);g.lineTo(x+240,y);g.stroke()}
     for(let i=0;i<420;i++){const a=hash(i,6)*2*PI,q=Math.sqrt(hash(i,7));g.fillStyle=['#3b302b','#59412f','#2b2a2b'][i%3];g.globalAlpha=.75;g.beginPath();g.ellipse(1190+Math.cos(a)*q*230,240+Math.sin(a)*q*165,26+18*hash(i,21),14+10*hash(i,22),hash(i,23)*6,0,7);g.fill()}g.globalAlpha=1;
     const dent=(x,y)=>{const c=g.createRadialGradient(x-5,y-5,2,x,y,24);c.addColorStop(0,'#20272c');c.addColorStop(.62,'#5c666d');c.addColorStop(.8,'#eef2f4');c.addColorStop(1,'#b4bbc0');g.fillStyle=c;g.beginPath();g.arc(x,y,24,0,7);g.fill()};for(const [x,y] of [[330,250],[420,215],[395,320]])dent(x,y)}),4.56,2.86,0,.623,0,[-PI/2,0,0]);
   H.dent=new T.Mesh(new T.PlaneGeometry(.22,.22),Rig.print(120,120,(g,w,h)=>{const c=g.createRadialGradient(52,52,4,60,60,58);c.addColorStop(0,'#20272c');c.addColorStop(.6,'#5c666d');c.addColorStop(.82,'#ffffff');c.addColorStop(1,'rgba(180,187,192,0)');g.fillStyle=c;g.fillRect(0,0,w,h)},{transparent:true}));H.dent.userData.keep=true;H.dent.rotation.x=-PI/2;H.dent.position.set(2.5,.628,.45);s.group.add(H.dent)}
  { const m=part('metTip');m.group.userData.keep=true;H.tip=m.group;m.lathe(SATIN,[[0,1.3],[.2,1.3,.03],[.2,.55,.02],[.26,.5,.03],[.26,.34,.04],[.1,.12],[0,.12]],0,0,0);m.add(Rig.form.lathe([[0,.13],[.09,.13],[.012,.01,.01],[0,0]],{seg:20}),['glass',{}],0,0,0);m.cyl(BLACK,.21,.05,0,1,0)}

  { // ---------- the hardness tester ----------
   const s=st('rockSet'),x=2.2,f=s.part('metRock',x,0,-.3);f.box(PAINT,1.7,.5,3,0,.26,-.1,{r:.14});f.box(PAINT,1.25,4,1.1,0,2.3,-1,{r:.2});f.box(PAINT,1.45,1.35,2.75,0,4.5,-.2,{r:.24});f.cyl(SATIN,.24,.3,0,3.75,.6);f.print(Rig.print(520,150,(g,w,h)=>{g.fillStyle='#37454b';g.fillRect(0,0,w,h);text(g,'HARDNESS TESTER',w/2,h*.36,46,CREAM,{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,h*.75,30,CREAM,{a:'center'})}),1.1,.32,0,.3,1.412);
   f.lathe(SATIN,[[0,.62],[.13,.62,.02],[.13,.25,.02],[.17,.22],[.06,.06],[0,0]],0,3.05,.6);
   const d=s.part('metRockBezel',x,4.62,1.12);d.cyl(BLACK,.8,.14,0,0,0,{axis:'z',bevel:.05,seg:64});d.ring(SATIN,.76,.055,0,0,.08,{axis:'z',seg:64});const fc=d.at(0,0,0);fc.group.userData.keep=true;H.face=fc.group;fc.print(Rig.print(900,900,(g,w,h)=>{g.fillStyle='#fbfaf4';g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.fill();for(let i=0;i<100;i++){const a=i*PI/50-PI/2,l=i%10===0?56:i%5===0?40:24;g.strokeStyle='#16212b';g.lineWidth=i%10?3:6;g.beginPath();g.moveTo(w/2+Math.cos(a)*435,h/2+Math.sin(a)*435);g.lineTo(w/2+Math.cos(a)*(435-l),h/2+Math.sin(a)*(435-l));g.stroke();if(i%10===0){text(g,String(i),w/2+Math.cos(a)*332,h/2+Math.sin(a)*332,62,'#16212b',{a:'center',w:800});text(g,String((i+30)%100||100),w/2+Math.cos(a)*248,h/2+Math.sin(a)*248,42,'#c4231d',{a:'center',w:800})}}text(g,'C',w/2-55,h*.65,60,'#16212b',{a:'center',w:800});text(g,'B',w/2+55,h*.65,60,'#c4231d',{a:'center',w:800})},{transparent:true}),1.44,1.44,0,0,.076);
   const nd=d.at(0,0,.1);nd.group.userData.keep=true;H.needle=nd.group;nd.box(['gloss',{color:'#101417'}],.035,.72,.012,0,.24,0,{r:.005});nd.cyl(BLACK,.07,.04,0,0,.005,{axis:'z'});
   const w=s.part('metRockWheel',x,1.15,.3);w.group.userData.keep=true;H.hand=w.group;w.ring(['chrome',{}],.72,.075,0,0,0,{axis:'y',seg:48});w.cyl(SATIN,.3,.26,0,0,0);for(let i=0;i<3;i++)w.cyl(SATIN,.05,.55,Math.cos(i*2.094)*.42,0,Math.sin(i*2.094)*.42,{rot:[0,-i*2.094,PI/2]});
   const a=s.part('metAnvil',x,0,.3);a.group.userData.keep=true;H.anvil=a.group;a.cyl(SATIN,.17,1.75,0,1.5,0);a.cyl(GROUND,.36,.18,0,2.42,0);a.box(['steel',{color:'#aeb6bc',rough:.3}],1.25,.26,.8,0,2.64,0,{r:.03});
   const l=s.part('metRockLever',x+.8,4.2,.2);l.group.userData.keep=true;H.lever=l.group;l.cyl(SATIN,.16,.22,0,0,0,{axis:'x'});l.cyl(SATIN,.06,1.1,.12,0,.55,{axis:'z'});l.lathe(RED,[[0,.2],[.13,.15,.08],[.13,-.15,.08],[0,-.2]],.12,0,1.12,0)}

  { // ---------- the shaft with a shoulder ----------
   const s=st('shaftSet'),x=1.9,y=1.75;for(const [X,r] of [[-.1,.9],[4.2,.6]]){const v=s.at(X,0,0);v.box(IRON,.6,.35,1.6,0,.18,0,{r:.05});for(const d of [-1,1])v.box(IRON,.6,y-r*.72-.2,.42,0,(y-r*.72)/2+.05,d*r*.72,{r:.05,rot:[d*.25,0,0]})}
   const q=s.part('metShaft',x,y,0);q.group.userData.keep=true;H.shaftG=q.group;H.shaft=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.35}));H.shaft.castShadow=true;H.shaft.userData.keep=true;H.shaft.rotation.z=-PI/2;q.group.add(H.shaft);
   H.gauge=live(760,470,(g,w,h,o)=>{g.fillStyle='#0f1a20';g.fillRect(0,0,w,h);const v=o.k||2.95;text(g,'Stress in the corner',w/2,52,42,'#a9bac2',{a:'center'});text(g,v.toFixed(1)+' times',w/2,170,120,v<1.7?'#8fe39b':v<2.2?'#ffe07a':'#ff7a5c',{a:'center',w:800});text(g,'the stress in the plain shaft',w/2,262,38,'#a9bac2',{a:'center'});g.fillStyle='#2b3d46';g.fillRect(60,330,w-120,46);g.fillStyle=v<1.7?'#8fe39b':v<2.2?'#ffe07a':'#ff7a5c';g.fillRect(60,330,(w-120)*(v-1)/2,46);text(g,'1',60,412,32,'#a9bac2');text(g,'3',w-60,412,32,'#a9bac2',{a:'right'})},{glow:.5});screen(s,H.gauge,2.9,1.79,3.3,4.1,-1.5);
   const p=s.part('metBroken');p.group.userData.keep=true;H.broken=p.group;const a=p.at(1.35,.47,2.2,[0,-.75,0]);a.add(Rig.form.lathe([[0,.02],[.29,.03],[.3,0],[.45,0],[.45,-1.4,.04],[0,-1.4]],{seg:40}),GROUND,0,0,0,[0,0,-PI/2]);a.cyl(['rock',{color:'#8d9194'}],.295,.03,.03,0,0,{axis:'x'});const b=p.at(2.5,.33,2.0,[0,.65,0]);b.add(Rig.form.lathe([[0,1.3],[.3,1.3,.03],[.3,0],[0,0]],{seg:36}),GROUND,0,0,0,[0,0,-PI/2]);b.cyl(['rock',{color:'#8d9194'}],.29,.03,-.01,0,0,{axis:'x'})}
 },{scale:1});

 const wake=()=>Rig.current?.rig.wake?.(300),shade=()=>Rig.current?.rig.shade();
 H.attach=rig=>{for(const o of [H.magnet,H.hot,H.tip])rig.world.attach(o)};
 /** Known bar i (0 to 3) under the wheel. */
 H.sample=(i,seed=i*17+3)=>{H.i=i;H.which.set({i});H.stream.set({i,seed});H.barMat.color.set(['#71787d','#4b5054','#5d6469','#d5dadd'][i])};
 /** Stretch the bar by e percent. */
 H.pull=(e,o={})=>{const cut=e>=PULL.end,r0=.2,rs=.3,L0=1.25,L=L0*(1+Math.min(e,PULL.end)/100),u=Math.min(e,PULL.at)/100,n=clamp((e-PULL.at)/(PULL.end-PULL.at),0,1),R=t=>r0/Math.sqrt(1+u)*(1-.42*n*Math.exp(-(((t-.55)/.1)**2)));
  const pts=(a,b,m=24)=>Array.from({length:m+1},(_,i)=>{const t=a+(b-a)*i/m;return[R(t),.4+L*t]}),lo=[...(cut?[[0,.4+L*.55-.07]]:[[0,.4+L*.55]]),...pts(.55,0).slice(0),[rs,.3],[rs,-.15],[0,-.15]],hi=[[0,.95+L],[rs,.95+L],[rs,.5+L],...pts(1,.55),[0,.4+L*.55-(cut?.06:0)]];
  [lo,hi].forEach((p,i)=>{H.pb[i].geometry.dispose();H.pb[i].geometry=Rig.form.lathe(p,{fresh:true,seg:32})});const gap=cut?(o.gap??.22):0;H.pb[1].position.y=gap;H.cross.position.y=1.2+.4+L+.35+gap-.18;H.stretch=e;H.stress=ksi(e);H.curve.set({e,...o});wake()};
 /** Furnace temperature. The bar takes it too. */
 H.heat=t=>{H.temp=t;H.ctl.set({t:Math.round(t)});H.glow(t);const f=clamp((t-900)/900,0,1);H.elem.color.set('#20262b');H.elem.emissive.set(ramp(HOT,t+60));H.elem.emissiveIntensity=1.5*clamp((t-850)/300,0,1);H.glowMat.color.set(ramp(HOT,t));H.glowMat.opacity=.12+.6*f;if(t<900)H.glowMat.opacity=0;const g=heated(t);H.scope.set({g,a:t<1330?'Ferrite and pearlite':t<1450?'Changing':t<1650?'Austenite, fine grains':'Austenite, coarse grains'});wake()};
 H.glow=t=>{H.hotMat.emissive.set(ramp(HOT,t));H.hotMat.emissiveIntensity=clamp((t-900)/250,0,1)*.95;wake()};
 H.look=(g,a)=>H.scope.set({g,a});
 H.fume=v=>{H.smoke.forEach((m,i)=>{const t=clamp(v*1.3-i*.06,0,1);m.position.y=1.35+t*(1.2+i*.12);m.scale.setScalar(.6+t*1.5);m.material.opacity=.3*Math.sin(PI*t)});wake()};
 H.temper=t=>{H.temp=t;H.tctl.set({t:Math.round(t)});H.punchMat.color.set(ramp(TINT,t));wake()};
 /** The needle: what the C scale would read. 100 is straight up. */
 H.point=v=>{H.needle.rotation.z=-v/100*2*PI;wake()};
 H.dial=v=>{H.face.rotation.z=-v/100*2*PI;wake()};
 H.lift=t=>{H.anvil.position.y=mix(-.1,.28,t);H.hand.rotation.y=t*9;wake()};
 H.press=t=>{H.lever.rotation.x=t*.9;wake()};
 /** The corner radius in inches. The shaft is 1.000 inch thick, the shoulder 1.500. */
 H.fillet=r=>{H.k=kt(r);const U=1.2,f=r*U,a=.6,b=.9,p=[[0,2.6],[a-.03,2.6],[a,2.57]];for(let i=0;i<=30;i++)p.push([a,2.57+(f-2.57)*(1-(1-i/30)**2)]);for(let i=1;i<=12;i++){const q=i/12*PI/2;p.push([a+f*(1-Math.cos(q)),f*(1-Math.sin(q))])}for(let i=1;i<=5;i++)p.push([a+f+(b-.02-a-f)*i/5,0]);p.push([b,-.02]);for(let i=1;i<=12;i++)p.push([b,-.02-2.35*(i/12)**1.6]);p.push([b-.03,-2.4],[0,-2.4]);
  const g=Rig.form.lathe(p,{fresh:true,seg:56}),P=g.attributes.position,C=new Float32Array(P.count*3),cold=new T.Color('#aeb7bd'),warm=new T.Color('#f2a91e'),hot=new T.Color('#e0200f'),c=new T.Color;for(let i=0;i<P.count;i++){const y=P.getY(i),q=Math.hypot(P.getX(i),P.getZ(i)),d=Math.hypot(q-a,(y-f*.35)*.8),h=clamp((H.k-1.2)/1.6,0,1)*Math.exp(-((d/.2)**2))*(q>.3?1:0);c.copy(cold).lerp(warm,clamp(h*2.2,0,1)).lerp(hot,clamp(h*2-.8,0,1));C.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(C,3));H.shaft.geometry.dispose();H.shaft.geometry=g;H.gauge.set({k:H.k});wake()};
 H.magSpots=()=>Object.fromEntries(['A','B','C','D'].map((n,i)=>['metMag'+n,V(.05+i*1.5,B+1.55,.12)]));
 H.coolSpots=()=>({tank:V(3.3,B+1.85,-.3),air:V(5.4,B+.96,-.9),lime:V(5.3,B+.85,1.2)});
 H.testSpots=()=>({clear:V(2.5,B+.63,.45),edge:V(4.62,B+.63,.7),dent:V(1.32,B+.63,-.62),scale:V(3.72,B+.63,-.7)});
 H.scene=(name,o={})=>{S.only(name);H.at=name;
  H.magnet.visible=name==='magnet';H.magnet.position.set(2.3,B+.36,1.95);H.magnet.rotation.set(0,0,0);H.tag.set({on:!!o.names});
  H.hot.visible=name==='heat'&&!o.cool;H.hot.position.set(.75,B+1.27,-.55);H.hot.rotation.set(0,0,0);H.tongs.visible=!!o.tongs;H.lime.visible=!!o.tongs;
  H.tip.visible=name==='spot';H.tip.position.set(2.4,B+.02,2.25);H.dent.visible=false;H.snap.visible=!!o.snap;H.broken.visible=!!o.broken;H.signs.visible=!!o.cool;H.scopeG.visible=!o.cool;
  if(name==='spark')H.sample(o.i||0);if(name==='cert')H.cert.set({hi:o.hi});if(name==='pull')H.pull(o.e||0,o);if(name==='heat'){H.heat(o.t||70);H.fume(0)}if(name==='temper')H.temper(o.t||400);if(name==='rock'){H.lift(0);H.press(0);H.point(o.v||0);H.dial(0)}if(name==='shaft')H.fillet(o.r||.015);shade();return H};
 H.scene('weigh');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 metScale:['Scale','Shows the weight in pounds.'],metBarX:['The unknown bar','Silvery, with no mark on it.'],metRack:['Rack','Holds the known bars.'],metBarAl:['Aluminum bar','6061 aluminum.'],metBarTi:['Titanium bar','6Al-4V titanium.'],metBarSs:['Stainless bar','304 stainless steel.'],metBarSt:['Carbon steel bar','1025 steel.'],
 metMagA:['Bar A','A bright bar.'],metMagB:['Bar B','A bright bar.'],metMagC:['Bar C','A bright bar.'],metMagD:['Bar D','A bright bar.'],metMagnet:['Magnet','It pulls on iron.'],
 metVise:['Vise','Holds the bar.'],metSparkBar:['Known bar','The bar under the wheel.'],metGrinder:['Hand grinder','A small grinder with its guard on.'],metWheel:['Grinding wheel','Tears off tiny hot pieces.'],metBoard:['Dark board','Sparks are easier to see in front of it.'],metSparks:['Spark stream','Burning pieces of metal.'],
 metS4140:['Bar 4140','Stamped on the end.'],metS6061:['Bar 6061-T6','Stamped on the end.'],metS1018:['Bar 1018','Stamped on the end.'],metS1045:['Bar 1045','Stamped on the end.'],metS304:['Bar 304','Stamped on the end.'],
 metCert:['Mill test report','What the mill found in this heat.'],metHeatA:['Top bar','Marked 4140, HT A73481.'],metHeatB:['Bottom bar','Marked 4140, HT A73418.'],metHeatC:['Middle bar','No mark on it.'],
 metFrame:['Pull tester','Pulls a bar until it breaks.'],metGripLow:['Lower grip','Holds the bar still.'],metCross:['Crosshead','Moves up and pulls.'],metPullBar:['Test bar','Thin in the middle, thick at the ends.'],
 metFurnace:['Furnace','An electric furnace lined with fire brick.'],metTank:['Quench tank','Oil that takes the heat away fast.'],metAir:['Air rack','A part cools here in still air.'],metLime:['Box of dry lime','Keeps the heat in.'],metScope:['Grain picture','What a microscope shows.'],metSigns:['Grain pictures','What a microscope shows.'],metCoolFurnace:['Shut in the furnace','It cools slowest of all.'],metCoolAir:['Out in still air','It cools on a rack.'],metCoolTank:['Into the oil','It cools in seconds.'],metHotBar:['Hot steel bar','1045 steel.'],metTongs:['Tongs','Long handles keep your hands away.'],
 metPlate:['Hot plate','Warms the punch slowly.'],metPunch:['Center punch','Hardened and polished bright.'],metSnap:['Broken punch','Hardened, but never tempered.'],
 metGearSoft:['Gear A','Light all the way through.'],metGearHard:['Gear B','Dark all the way through.'],metGearCase:['Gear C','Dark at the edge, light inside.'],
 metTestPlate:['Test part','A steel part with one ground face.'],metTip:['Diamond point','The part that presses into the metal.'],metRock:['Hardness tester','Measures how deep the point sinks.'],metRockBezel:['Dial ring','Turns the dial face to its set mark.'],metRockWheel:['Handwheel','Raises the part to the point.'],metAnvil:['Anvil','The part sits flat on it.'],metRockLever:['Load lever','Puts the big load on.'],
 metShaft:['Shaft','Two diameters with a shoulder between.'],metBroken:['Broken shaft','It broke at the corner.']});
})();
