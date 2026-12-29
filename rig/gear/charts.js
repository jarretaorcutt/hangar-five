/* The chart table: everything the lesson "Charts and airspace" reads, measures and builds.
   Rig.Gear.charts() gives back {group, scene(name,how)} and the moving pieces.

   Stations, one at a time on the bench:
     map     the practice chart. Its land and its airspace can rise out of the paper
     alt     a cut block of coast: height above sea level beside height above the ground
     tower   one steel tower, with the space the structure rule allows around it
     data    the data block of an airport, letter by letter
     cakeC   Class C cut in half      cakeB   Class B cut in half
     ringE   where Class G ends and Class E starts
     grid    a LAANC grid with its ceilings, and the request on a tablet
   The place is made up. On the map, heights are drawn larger than distances: 1 unit is 5.3 nautical miles across and 3,571 feet up.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,TAU=PI*2,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,MAT,text,live,smooth,skinOf,bench,stations,titleBlock}=Rig.Kit,{air,edge,drone,person,house,tree,lattice,volume,slab}=Rig.Field;
const BLUE='#1d4f91',MAG='#a02a6c',B3='#3f86e0',M3='#d6489b',LAND='#e9ecc4',TINT=['#e9ecc4','#efe3b5','#e8cf98','#d9b375'],INK='#23282b',ft=n=>Math.round(n).toLocaleString('en-US');

/* ---------- the made-up country ---------- */
const NM=.19,KY=.00028,BASE=4000,W=9.6,D=5.3,LAT0=.15,LON0=2.75,LONM=NM*.7775;   // 1 NM, 1 foot up, the height of the paper, the paper itself, and the lines 39 30 N and 118 30 W
const Y=f=>(f-BASE)*KY,latZ=m=>LAT0-(m-30)*NM,lonX=m=>LON0-(m-30)*LONM;
const AP={
 dry:{n:'DRY CREEK',x:1.75,z:-1.35,elev:4210,col:BLUE,rot:30,l:['CT 120.4 ★ 123.05 Ⓒ','4210 L 72'],at:[0,-.42]},
 red:{n:'RED BUTTE',x:-2.05,z:.35,elev:4300,col:BLUE,rot:80,l:['CT 118.7  ATIS 126.1','4300 L 90'],at:[0,.33]},
 sage:{n:'SAGE VALLEY',x:3.45,z:1.35,elev:4150,col:MAG,rot:150,l:['122.8 Ⓒ','4150 *L 58'],at:[0,.33]},
 pin:{n:'PINYON',x:1.05,z:1.5,elev:4180,col:MAG,rot:110,l:['122.9 Ⓒ','4180 – 41'],at:[0,.3]}};
const ROUND={C:[5*NM*2,10*NM],D:4.2*NM,E:4.2*NM,V:6*NM};ROUND.C=[5*NM,10*NM];
const TOPS={D:67,C:83,Cfloor:56,R:80};
/** Obstacles: the top above sea level, and the height above the ground. */
const OB={peak:{x:3.55,z:-.3,msl:7349,agl:349},tower:{x:.25,z:-1.75,msl:4799,agl:549},mast:{x:-3.6,z:1.75,msl:4561,agl:312}};
const HILL=[[3.55,-.3,.42,.36,2800],[-3.35,-2.0,1.15,.42,2390],[4.5,2.2,.5,.4,500],[-.1,2.35,.7,.35,420],[-4.5,1.6,.3,.7,600]];
function land(x,z){let h=4200;for(const [a,b,sx,sz,up] of HILL)h+=up*Math.exp(-(((x-a)/sx)**2)-((z-b)/sz)**2);h+=26*(Math.sin(x*3.1+z*2.3)+Math.sin(x*5.7-z*4.1)*.6+1.6)*(1-Math.exp(-Math.min(...Object.values(AP).map(p=>((x-p.x)**2+(z-p.z)**2)/.09))));for(const p of Object.values(AP)){const q=Math.exp(-(((x-p.x)**2+(z-p.z)**2)/.1));h=mix(h,p.elev,q)}
 const e=Math.min(1,Math.min(W/2-Math.abs(x),D/2-Math.abs(z))/.3);return BASE+(h-BASE)*smooth(e)}
/** The figure for one block of the chart, worked the way the Chart User's Guide does it for a man-made obstacle. */
const MEF={top:7349,add:100,sum:7449,fig:7500};
/** Three jobs. ok says if Part 107 asks for approval at 300 feet above the ground. */
const JOBS={jobA:{x:-.55,z:.95,need:false},jobB:{x:3.05,z:1.75,need:true},jobC:{x:1.65,z:2.05,need:false}};
const SITE={lat:36,lon:44};
Rig.Charts={AP,TOPS,OB,MEF,JOBS,SITE,LAANC:200};

/** The figure of any other block, worked out from the same land: top of the land plus 300, or top of an obstacle plus 100, up to the next hundred. */
const block=(x0,x1,z0,z1)=>{let t=0;for(let x=Math.max(x0,-W/2);x<=Math.min(x1,W/2);x+=.05)for(let z=Math.max(z0,-D/2);z<=Math.min(z1,D/2);z+=.05)t=Math.max(t,land(x,z)+300);for(const o of Object.values(OB))if(o.x>x0&&o.x<x1&&o.z>z0&&o.z<z1)t=Math.max(t,o.msl+100);return Math.ceil(t/100)*100};Rig.Charts.block=block;Rig.Charts.land=land;
const PAPER='#a9a9a2';   // printed paper under the shop lamps: without this the tints wash out
/** A round or square piece of the chart under a model. */
const sheetOf=(w,h,f,o)=>{const m=Rig.print(w,h,f,o);m.color.set(PAPER);m.roughness=.9;return m};
const PX=300,px=x=>(x+W/2)*PX,pz=z=>(z+D/2)*PX;
const halo=(g,s,x,y,p,c,o={})=>{g.font=`${o.w||700} ${p}px Inter,Arial,sans-serif`;g.textAlign=o.a||'center';g.textBaseline='middle';if(o.h!==0){g.lineJoin='round';g.lineWidth=p*.26;g.strokeStyle=o.h||LAND;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
const frac=(g,x,y,a,b,c,p=44)=>{g.fillStyle='#ffffffb0';g.fillRect(x-p*1.05,y-p*1.1,p*2.1,p*2.25);halo(g,a,x,y-p*.5,p,c,{h:0});g.fillStyle=c;g.fillRect(x-p*.85,y-3,p*1.7,6);halo(g,b,x,y+p*.62,p,c,{h:0})};
const vignette=(g,x,y,r,c='160,42,108')=>{const q=g.createRadialGradient(x,y,r*.8,x,y,r);q.addColorStop(0,`rgba(${c},0)`);q.addColorStop(.96,`rgba(${c},.5)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const ring=(g,x,y,r,c,w,dash)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.setLineDash([])};
const boxed=(g,x,y,s,c,p=46)=>{g.fillStyle='#ffffffb0';g.fillRect(x-p*.85,y-p*.72,p*1.7,p*1.4);g.strokeStyle=c;g.lineWidth=4;g.setLineDash([11,7]);g.strokeRect(x-p*.85,y-p*.72,p*1.7,p*1.4);g.setLineDash([]);halo(g,s,x,y+2,p,c,{h:0})};
const mark=(g,x,y,o)=>{g.save();g.translate(x,y);g.strokeStyle=BLUE;g.fillStyle=BLUE;g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(-13,22);g.lineTo(0,-26);g.lineTo(13,22);g.stroke();g.beginPath();g.arc(0,20,5,0,7);g.fill();g.restore();halo(g,String(o.msl),x+22,y-14,38,BLUE,{a:'left'});halo(g,`(${o.agl})`,x+22,y+22,34,BLUE,{a:'left',w:600})};
const mefText=(g,x,y,v,p=120)=>{g.globalAlpha=.82;halo(g,String(Math.floor(v/1000)),x,y,p,BLUE);halo(g,String(Math.round(v/100)%10),x+p*.52,y-p*.22,p*.62,BLUE);g.globalAlpha=1};

function paintChart(g,w,h){
 // Tints by height, then the contour lines, from the same rule that shapes the land.
 const n=480,m=265,c=document.createElement('canvas');c.width=n;c.height=m;const q=c.getContext('2d'),im=q.createImageData(n,m),H=new Float32Array(n*m),rgb=TINT.map(t=>[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)));
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const v=land((i+.5)/n*W-W/2,(j+.5)/m*D-D/2);H[j*n+i]=v;const t=rgb[v<4700?0:v<5500?1:v<6500?2:3];im.data.set([...t,255],(j*n+i)*4)}
 q.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(c,0,0,w,h);
 g.strokeStyle='#a5794a';g.lineWidth=2;const sx=w/n,sy=h/m;for(let L=4500;L<7200;L+=500){g.beginPath();for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){const a=H[j*n+i],b=H[j*n+i+1],d=H[(j+1)*n+i],e=H[(j+1)*n+i+1],P=[];if((a<L)!==(b<L))P.push([i+(L-a)/(b-a),j]);if((d<L)!==(e<L))P.push([i+(L-d)/(e-d),j+1]);if((a<L)!==(d<L))P.push([i,j+(L-a)/(d-a)]);if((b<L)!==(e<L))P.push([i+1,j+(L-b)/(e-b)]);if(P.length>1){g.moveTo((P[0][0]+.5)*sx,(P[0][1]+.5)*sy);g.lineTo((P[1][0]+.5)*sx,(P[1][1]+.5)*sy)}}g.stroke()}
 // Water, roads, a railroad, two towns.
 const curve=(pts,c,l,d)=>{g.strokeStyle=c;g.lineWidth=l;g.setLineDash(d||[]);g.beginPath();pts.forEach(([x,z],i)=>i?g.quadraticCurveTo(px(pts[i-1][0]+(x-pts[i-1][0])*.35),pz(pts[i-1][1]),px((pts[i-1][0]+x)/2),pz((pts[i-1][1]+z)/2)):g.moveTo(px(x),pz(z)));const e=pts.at(-1);g.lineTo(px(e[0]),pz(e[1]));g.stroke();g.setLineDash([])};
 curve([[-4.8,-.9],[-3.4,-.7],[-1,-1.1],[.1,-.6],[.4,.6],[2.3,.75],[4.8,.55]],'#6fb0d3',8);curve([[-4.8,.9],[-2.8,1.05],[-.4,.5],[1,-.1],[2.2,-.55],[2.9,-1.7],[3,-2.65]],'#8a6d4e',7);curve([[-1.2,2.65],[.2,1.7],[1.6,1.1],[3.2,1.05],[4.8,1.2]],'#8a6d4e',6);
 g.fillStyle='#6fb0d3';g.strokeStyle='#3f86ad';g.lineWidth=3;g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=.27*(1+.22*Math.sin(a*2+1)+.1*Math.sin(a*5));g.lineTo(px(-.55+Math.cos(a)*r*1.5),pz(-2.2+Math.sin(a)*r))}g.fill();g.stroke();halo(g,'ALKALI LAKE',px(-.55),pz(-2.2),26,'#1f5f86',{h:'#6fb0d3'});
 for(const [x,z,r,s] of [[-2.75,1.15,.24,'Red Butte'],[1.55,-.72,.13,'Dry Creek']]){g.fillStyle='#f5d94a';g.strokeStyle='#b59b2c';g.lineWidth=2;g.beginPath();for(let i=0;i<=30;i++){const a=i/30*TAU,q=r*(1+.2*Math.sin(a*3+x));g.lineTo(px(x+Math.cos(a)*q*1.3),pz(z+Math.sin(a)*q))}g.fill();g.stroke();halo(g,s,px(x),pz(z+r+.07),26,INK,{w:600})}
 // The lines of latitude and longitude, one tick for each minute.
 g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=3;const X=lonX(30),X2=lonX(60),Z=latZ(30);g.beginPath();for(const x of [X,X2]){g.moveTo(px(x),0);g.lineTo(px(x),h)}g.moveTo(0,pz(Z));g.lineTo(w,pz(Z));g.stroke();
 g.beginPath();for(let i=10;i<50;i++){const L=i%10===0?30:i%5===0?21:10,z=latZ(i);if(Math.abs(z)<D/2)for(const x of [X,X2]){g.moveTo(px(x)-L,pz(z));g.lineTo(px(x)+L,pz(z))}}for(let i=10;i<90;i++){const L=i%10===0?30:i%5===0?21:10,x=lonX(i);if(Math.abs(x)<W/2){g.moveTo(px(x),pz(Z)-L);g.lineTo(px(x),pz(Z)+L)}}g.stroke();
 for(const i of [20,40])for(const x of [X,X2])halo(g,i+'′',px(x)+60,pz(latZ(i)),34,INK);for(const i of [20,40,50,70,80])halo(g,(i%60||'00')+'′',px(lonX(i)),pz(Z)+52,34,INK);
 halo(g,'39°30′N',px(4.35),pz(Z)-34,38,INK);halo(g,'118°30′W',px(X)+88,26,34,INK);halo(g,'119°00′W',px(X2)+88,26,34,INK);
 // Special use airspace: a blue comb around the restricted area, a magenta one around the training area.
 const comb=(pts,c)=>{const P=pts.map(([x,z])=>[px(x),pz(z)]);g.strokeStyle=c;g.lineWidth=5;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke();g.lineWidth=3;g.beginPath();P.forEach((p,i)=>{const q=P[(i+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l;for(let d=8;d<l;d+=13){g.moveTo(p[0]+ux*d,p[1]+uy*d);g.lineTo(p[0]+ux*d-uy*20,p[1]+uy*d+ux*20)}});g.stroke()};
 comb([[3.45,-2.45],[4.55,-2.45],[4.55,-1.2],[3.45,-1.2]],BLUE);halo(g,'R-9999',px(4),pz(-1.9),46,BLUE);comb([[-4.6,-2.5],[-1.9,-2.5],[-1.9,-1.62],[-4.6,-1.62]],MAG);halo(g,'COYOTE MOA',px(-3.1),pz(-2.05),44,MAG);
 // Airspace.
 const at=k=>[px(AP[k].x),pz(AP[k].z)];for(const k of ['dry','sage','pin'])vignette(g,...at(k),ROUND.V*PX);
 ring(g,...at('red'),ROUND.C[0]*PX,MAG,8);ring(g,...at('red'),ROUND.C[1]*PX,MAG,8);const [cx,cz]=at('red');frac(g,cx-150,cz-160,TOPS.C,'SFC',MAG);frac(g,cx+60,cz-410,TOPS.C,TOPS.Cfloor,MAG);
 ring(g,...at('dry'),ROUND.D*PX,BLUE,7,[24,14]);boxed(g,at('dry')[0]-150,at('dry')[1]+80,TOPS.D,BLUE);ring(g,...at('sage'),ROUND.E*PX,MAG,7,[24,14]);
 for(const o of Object.values(OB))mark(g,px(o.x),pz(o.z),o);
 for(const p of Object.values(AP)){const x=px(p.x+p.at[0]),y=pz(p.z+p.at[1]);halo(g,p.n,x,y,40,p.col);p.l.forEach((s,i)=>halo(g,s,x,y+38+i*35,33,p.col,{w:600}))}
 mefText(g,px(4.2),pz(-.42),MEF.fig);const X0=lonX(60);mefText(g,px(.75),pz(-.35),block(X0,LON0,-9,LAT0));mefText(g,px(-4.35),pz(-.35),block(-9,X0,-9,LAT0));mefText(g,px(2.1),pz(.68),block(X0,LON0,LAT0,9));mefText(g,px(-4.35),pz(.55),block(-9,X0,LAT0,9));mefText(g,px(4.2),pz(.62),block(LON0,9,LAT0,9));
 g.fillStyle='#fffdf2';g.fillRect(px(-1.35),h-62,1120,50);g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(px(-1.35),h-62,1120,50);halo(g,'Practice chart. This place is made up. Never use it to fly.',px(-1.35)+560,h-37,36,'#b3141d',{h:0});
 titleBlock(g,w-14,h-14,400,118,{title:'PRACTICE SECTIONAL',no:'H5-CH1'})}

G.charts=()=>{
 const S={},H={S,t:0},out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S),stand=(p,x,y,z,h)=>{p.cyl(['steel',{color:'#707a82'}],.022,h,x,y+h/2,z,{seg:10});p.cyl(['steel',{color:'#59636b'}],.1,.025,x,y+.012,z,{seg:24,bevel:.006})};

  { // The map. Land and airspace grow out of it.
   const s=st('mapSet',.95,.02,0),q=s.part('chrChart');q.group.userData.keep=true;q.box(['paper',{color:'#f2efe2'}],W+.16,.022,D+.16,0,-.012,0,{r:.005});
   const nu=150,nv=84,g=skinOf(nu,nv,(u,v)=>[u*W-W/2,(land(u*W-W/2,v*D-D/2)-BASE)*KY,v*D-D/2],null,true),uv=g.attributes.uv;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)uv.setXY(i*(nv+1)+j,i/nu,1-j/nv);
   const ld=s.part('chrLand');ld.group.userData.keep=true;const m=Rig.print(W*PX,D*PX,paintChart);m.side=T.DoubleSide;m.roughness=.9;m.color.set(PAPER);ld.add(g,m);H.land=ld.group;
   H.ap={};for(const [n,p] of [['chrDry',AP.dry],['chrRed',AP.red],['chrSage',AP.sage],['chrPin',AP.pin]]){const a=s.part(n,p.x,0,p.z);a.group.userData.keep=true;a.cyl(['gloss',{color:p.col}],.105,.03,0,.018,0,{bevel:.008,seg:36});a.box(['gloss',{color:'#ffffff'}],.032,.012,.16,0,.036,0,{r:.004,rot:[0,-p.rot*PI/180,0]});for(let i=0;i<4;i++)a.box(['gloss',{color:p.col}],.03,.02,.03,Math.sin(i*PI/2)*.11,.014,Math.cos(i*PI/2)*.11,{r:.004});a.group.userData.y=Y(p.elev);H.ap[n]=a.group}
   H.up=[];const up=(p,y)=>{p.group.userData.keep=true;p.group.userData.y=y;H.up.push(p.group);return p};
   for(const [n,o,hh] of [['chrPeak',OB.peak,349],['chrTower',OB.tower,549],['chrMast',OB.mast,312]]){const p=up(s.part(n,o.x,0,o.z),Y(o.msl-o.agl));lattice(p,hh*KY*1.35,.035,{guy:.09,t:.0045})}
   // Airspace. Each volume is a part of its own and starts folded flat.
   H.vol={};const vol=(n,x,z,f)=>{const p=s.part(n,x,0,z);p.group.userData.keep=true;f(p);H.vol[n]=p.group};
   vol('chrVolD',AP.dry.x,AP.dry.z,p=>volume(p,{r1:ROUND.D,y0:Y(4210),y1:Y(6700),color:B3}));vol('chrVolC',AP.red.x,AP.red.z,p=>{volume(p,{r1:ROUND.C[0],y0:Y(4300),y1:Y(8300),color:M3});volume(p,{r0:ROUND.C[0],r1:ROUND.C[1],y0:Y(5600),y1:Y(8300),color:M3})});
   vol('chrVolE',AP.sage.x,AP.sage.z,p=>volume(p,{r1:ROUND.E,y0:Y(4150),y1:Y(7600),color:'#e07fb8'}));vol('chrVolR',4,-1.825,p=>slab(p,{w:1.1,d:1.25,h:Y(8000)-Y(4200),y:(Y(8000)+Y(4200))/2,color:'#e35a3a'}));vol('chrVolM',-3.25,-2.06,p=>slab(p,{w:2.7,d:.88,h:Y(9500)-Y(7500),y:(Y(9500)+Y(7500))/2,color:'#d6489b'}));
   const mp=s.part('chrPlane',3.72,0,-.95);mp.group.userData.keep=true;slab(mp,{w:1.94,d:2.2-.02,h:.012,color:B3,op:.34});H.plane=mp.group;
   H.jobs={};for(const [n,l] of [['jobA','A'],['jobB','B'],['jobC','C']]){const j=JOBS[n],p=s.part(n,j.x,0,j.z);p.group.userData.keep=true;p.group.userData.y=Y(land(j.x,j.z));p.cyl(['gloss',{color:'#d3101a'}],.012,.34,0,.17,0,{seg:10});p.ball(['gloss',{color:'#d3101a'}],.095,0,.4,0,{seg:22});p.print(Rig.print(128,128,(g,w,h)=>text(g,l,w/2,h/2+6,100,'#ffffff',{a:'center',w:800}),{transparent:true}),.13,.13,0,.41,.097,[-.12,0,0]);H.jobs[n]=p.group}
   // Drawing pins for the four places a student may choose.
   const pin=s.part('chrPin2');pin.group.userData.keep=true;pin.cyl('steel',.012,.24,0,.12,0,{seg:10,r2:.016});pin.lathe(['gloss',{color:'#d3101a'}],[[0,.46],[.075,.455,.02],[.05,.38,.02],[.045,.3,.02],[.09,.26,.02],[.09,.235],[0,.235]],0,0,0,{seg:28});H.pin=pin.group}

  { // A cut block of coast. 1 unit is 400 feet, and sea level is y 0.
   const F=1/400,g0=850*F,s=st('altSet',.9,.1,-.2),b=s.part('chrBlock');
   const line=[[-3.1,-.05],[-2.2,-.05],[-1.75,.1],[-1.2,.75],[-.6,1.55],[-.15,1.98],[.3,g0],[3.6,g0]],shape=[...line.map(([x,y])=>[x,y,.12]),[3.6,-.1],[-3.1,-.1]];
   b.plate(['cloth',{color:'#7d8c58'}],shape,1.9,0,0,-.35,{bevel:.02});const face=(y0,y1,c)=>b.plate(['soil',{color:c}],[...line.map(([x,y])=>[x,Math.max(-.1,Math.min(y1,y-.06))]),...line.slice().reverse().map(([x,y])=>[x,Math.max(-.1,Math.min(y0,y-.07))])],.03,0,0,.62,{bevel:0});face(-.1,.7,'#5d4a3a');face(.7,1.45,'#7a5f45');face(1.45,2.2,'#937553');
   b.box(new T.MeshStandardMaterial({color:'#2d7fae',transparent:true,opacity:.78,roughness:.12}),2.1,.1,1.92,-2.15,-.05,-.35,{r:.01});
   house(b,2.75,g0,-.55,{w:.34,d:.26,h:.12,turn:-.3});house(b,2.2,g0,-.85,{w:.3,d:.24,h:.11,turn:.25,wall:'#b9c4c4',roof:'#59636b'});for(const [x,z,q] of [[3.25,-.9,.2],[3.3,-.3,.16],[1.6,-.95,.2],[.5,-1,.17],[1.1,-1.05,.2]])tree(b,x,g0,z,q);
   // Two measuring rods: one stands on sea level, one on the ground.
   const rod=(n,x,y0,c)=>{const p=s.part(n,x,y0,.8);p.group.userData.keep=true;const u=p.at();u.group.userData.keep=true;u.cyl(['gloss',{color:c}],.028,1,0,.5,0,{seg:14,bevel:.002});p.lathe(['gloss',{color:c}],[[0,.12],[.11,0],[0,0]],0,0,0,{seg:20,rot:[PI,0,0]});const t=p.at();t.group.userData.keep=true;t.box(['gloss',{color:c}],.34,.03,.05,0,0,0,{r:.01});return{p:p.group,u:u.group,t:t.group}};
   H.rodM=rod('chrMsl',-.75,0,'#4aa3df');H.rodA=rod('chrAgl',.55,g0,'#f0a13a');H.rodG=(()=>{const p=s.part('chrGround',2.2,0,.72);const u=p;u.cyl(['gloss',{color:'#dfe6ea'}],.02,g0,0,g0/2,0,{seg:12});u.print(Rig.print(420,150,(g,w,h)=>{g.fillStyle='#10222e';g.fillRect(0,0,w,h);text(g,'GROUND',w/2,42,40,'#bcd0da',{a:'center'});text(g,'850 ft MSL',w/2,102,56,'#ffffff',{a:'center',w:800})}),.98,.35,0,1.1,.04);return p.group})();
   const sea=s.part('chrSea');sea.print(Rig.print(420,110,(g,w,h)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);g.fillStyle='#4aa3df';g.fillRect(0,0,14,h);text(g,'SEA LEVEL, 0 ft',w/2+6,h/2+3,46,'#ffffff',{a:'center',w:800})}),.95,.25,-2.12,.15,.66);
   const lab=(w,c,n)=>{const f=live(460,150,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,14,h);text(g,n,40,40,36,'#bcd0da');text(g,ft(v.f||0)+' ft',40,100,68,'#ffffff',{w:800})},{glow:.5});return f};const lm=lab(1,'#4aa3df','ABOVE SEA LEVEL'),la=lab(1,'#f0a13a','ABOVE THE GROUND');
   const card=(n,f)=>{const p=s.part(n);p.group.userData.keep=true;p.box('plastic',1.24,.42,.03,0,0,0,{r:.02});p.print(f.m,1.18,.385,0,0,.018);return p.group};H.cardM=card('chrMslCard',lm);H.cardA=card('chrAglCard',la);
   const dr=drone(s,'chrDrone',.42);H.dAlt=dr;dr.group.position.set(-.1,0,.55);
   /** The drone's height above sea level, in feet. */
   H.fly=f=>{const y=f*F;dr.group.position.y=y+.06;H.rodM.u.scale.y=y;H.rodM.t.position.y=y;H.rodA.u.scale.y=Math.max(.001,y-g0);H.rodA.t.position.y=y-g0;H.cardM.position.set(-1.5,Math.max(.6,y*.55),.86);H.cardA.position.set(1.28,Math.max(g0+.24,mix(g0,y,.6)),.86);lm.set({f});la.set({f:f-850});H.msl=f;H.agl=f-850;Rig.current?.rig.shade()};H.fly(900)}

  { // One tower, 549 feet high. 1 unit is 260 feet.
   const F=1/260,s=st('towerSet',1.2,.02,-.35),b=s.part('chrPad');b.cyl(['cloth',{color:'#8a9660'}],2.3,.06,0,.0,0,{seg:72,bevel:.02});for(const [x,z,q] of [[-1.5,-1.2,.17],[-1.2,-1.5,.14],[1.7,-.9,.16],[1.45,-1.35,.15],[-1.85,.2,.13]])tree(b,x,.03,z,q);b.box(['concrete',{}],.34,.03,.3,.42,.04,-.1,{r:.01});house(b,.42,.05,-.1,{w:.17,d:.12,h:.075,wall:'#c9cdca',roof:'#59636b'});
   const t=s.part('chrLattice',0,.03,0);lattice(t,549*F,.13,{guy:1.05});
   const v=s.part('chrSpace',0,.03,0);v.group.userData.keep=true;volume(v,{r1:400*F,y0:0,y1:949*F,color:'#46c38a',op:.12,from:0,arc:TAU});H.space=v.group;const f4=s.part('chrFlat',0,.03,0);f4.group.userData.keep=true;volume(f4,{r1:2.28,y0:400*F-.004,y1:400*F,color:'#e8b64c',op:.12});H.flat=f4.group;
   const sign=s.part('chrSymbol',1.55,.06,1.35,[0,-.25,0]);sign.box(['paper',{color:'#f6f3e4'}],1.15,.72,.03,0,.42,0,{r:.01,rot:[-.35,0,0]});sign.print(Rig.print(690,430,(g,w,h)=>{g.fillStyle=LAND;g.fillRect(0,0,w,h);g.save();g.translate(150,215);g.scale(4,4);g.strokeStyle=BLUE;g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(-13,22);g.lineTo(0,-26);g.lineTo(13,22);g.stroke();g.fillStyle=BLUE;g.beginPath();g.arc(0,20,5,0,7);g.fill();g.restore();text(g,'4799',270,150,130,BLUE,{w:800});text(g,'(549)',270,290,116,BLUE,{w:600});text(g,'On the practice chart',w/2,h-24,30,INK,{a:'center',w:600})}),1.1,.68,0,.42,.018,[-.35,0,0]);
   const dr=drone(s,'chrInspect',.42);H.dTow=dr;const c=live(460,150,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);g.fillStyle='#f0a13a';g.fillRect(0,0,14,h);text(g,'ABOVE THE GROUND',40,40,36,'#bcd0da');text(g,ft(v.f||0)+' ft',40,100,68,'#ffffff',{w:800})},{glow:.5}),cp=s.part('chrInspectCard');cp.group.userData.keep=true;cp.box('plastic',1.24,.42,.03,0,0,0,{r:.02});cp.print(c.m,1.18,.385,0,0,.018);
   H.climb=f=>{const y=.03+f*F;dr.group.position.set(.75,y+.06,.3);cp.group.position.set(1.75,y+.02,.3);c.set({f});H.agl=f;Rig.current?.rig.shade()};H.climb(100)}

  { // The data block, much larger than on the chart, on a leaning board.
   const s=st('dataSet',1.35,.05,-.5),b=s.at(0,1.55,0,[-.12,0,0]),bd=b.part('chrBoard');bd.box(['wood',{}],6.1,2.95,.08,0,0,-.09,{r:.03});bd.box(['paper',{color:LAND}],5.9,2.75,.02,0,0,-.04,{r:.01});for(const x of [-2.2,2.2]){bd.box(['wood',{}],.12,1.7,.1,x,-.6,-.42,{r:.02,rot:[.42,0,0]})}
   bd.print(Rig.print(1180,110,(g,w,h)=>{text(g,'Data block of a practice airport, enlarged',w/2,34,34,INK,{a:'center',w:600});text(g,'Practice chart. Never use it to fly.  Designed by J. A. Orcutt',w/2,82,29,'#b3141d',{a:'center',w:600})},{transparent:true}),5.2,.485,0,-1.08,-.025);
   const tile=(n,t,x,y,w,o={})=>{const p=b.part(n,x,y,0);p.group.userData.keep=true;p.box(['plastic',{color:'#f7f6e8',rough:.5}],w,.6,.05,0,0,0,{r:.03});p.print(Rig.print(Math.round(w*260),156,(g,W,h)=>{if(o.c){g.strokeStyle=BLUE;g.lineWidth=9;g.beginPath();g.arc(W/2,h/2,52,0,7);g.fillStyle=BLUE;g.fill();text(g,'C',W/2,h/2+5,82,'#ffffff',{a:'center',w:800})}else if(o.star){g.fillStyle=BLUE;g.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?22:54;g.lineTo(W/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}g.fill()}else text(g,t,W/2,h/2+5,o.p||96,BLUE,{a:'center',w:800})},{transparent:true}),w,.6,0,0,.027);return p};
   tile('chrName','DRY CREEK',0,.98,2.9);tile('chrCt','CT 120.4',-1.72,.26,1.95);tile('chrStar','',-.38,.26,.6,{star:true});tile('chrCtaf','123.05',.88,.26,1.75);tile('chrC','',2.12,.26,.6,{c:true});tile('chrElev','4210',-1.2,-.46,1.35);tile('chrLight','L',0,-.46,.6);tile('chrLong','72',1,-.46,.95)}

  { // Class C, cut in half so the shelf shows. 1 unit is 4 NM across and 2,000 feet up.
   const s=st('cakeCSet',1.15,.02,-.75),KX=.25,U=1/2000,R1=5*KX,R2=10*KX,g=4300,yy=f=>(f-g)*U+.04;H.cY=yy;
   const b=s.part('chrCityC');b.cyl(['cloth',{color:'#98a06a'}],R2+.3,.06,0,0,0,{seg:96,bevel:.02});b.print(sheetOf(1500,1500,(g,w)=>{const c=w/2,q=c/(R2+.28);g.save();g.beginPath();g.arc(c,c,c-4,0,7);g.clip();g.fillStyle=LAND;g.fillRect(0,0,w,w);g.strokeStyle='#8a6d4e';g.lineWidth=7;g.beginPath();g.moveTo(0,c*1.35);g.quadraticCurveTo(c,c*1.05,w,c*1.45);g.stroke();g.strokeStyle='#6fb0d3';g.lineWidth=10;g.beginPath();g.moveTo(c*.3,w);g.quadraticCurveTo(c*.7,c*1.2,c*1.2,w);g.stroke();ring(g,c,c,R1*q,MAG,9);ring(g,c,c,R2*q,MAG,9);frac(g,c-R1*q*.55,c+R1*q*.52,83,'SFC',MAG,58);frac(g,c+R1*q*1.12,c+R1*q*1.02,83,56,MAG,58);halo(g,'RED BUTTE',c,c+128,46,BLUE);g.restore()},{transparent:true}),(R2+.28)*2,(R2+.28)*2,0,.034,0,[-PI/2,0,0]);
   const ap=b.at(0,.04,0);ap.box(['rubber',{color:'#3d4246'}],.09,.012,.62,0,.004,0,{r:.003,rot:[0,.6,0]});ap.box(['rubber',{color:'#3d4246'}],.07,.012,.42,.12,.004,.06,{r:.003,rot:[0,-.5,0]});ap.cyl('concrete',.022,.16,-.16,.08,.02,{seg:12});ap.cyl(['gloss',{color:'#6f95ad'}],.045,.05,-.16,.18,.02,{seg:12,r2:.055});for(const [x,z,hh] of [[-.5,.35,.09],[-.62,.45,.13],[-.42,.5,.07],[-.7,.3,.06]])ap.box(['concrete',{}],.08,hh,.08,x,hh/2,z,{r:.006});
   const c=s.part('chrCore',0,0,0);c.group.userData.keep=true;volume(c,{r1:R1,y0:.045,y1:yy(8300),color:M3,from:PI/2,arc:PI,op:.17,line:.016});const sh=s.part('chrShelf',0,0,0);sh.group.userData.keep=true;volume(sh,{r0:R1,r1:R2,y0:yy(5600),y1:yy(8300),color:M3,from:PI/2,arc:PI,op:.17,line:.016});H.core=c.group;H.shelf=sh.group;
   const tg=(n,t,sub,x,y,z,w=1)=>{const p=s.part(n,x,y,z);p.print(Rig.print(420,130,(g,W,h)=>{g.fillStyle='#ffffffe0';g.fillRect(0,0,W,h);text(g,t,W/2,44,52,MAG,{a:'center',w:800});text(g,sub,W/2,98,34,INK,{a:'center',w:600})}),w,w*.31,0,0,0);return p};
   tg('chrTopC','8,300 ft','above sea level',-1.75,yy(8300)+.2,.02);tg('chrFloorC','5,600 ft','above sea level',2.02,yy(5600)+.2,.03,.82);tg('chrSfc','SFC','starts at the ground',0,yy(7600),.03,.9);
   H.cSpots={core:V(1.15+.62,TOP+.06+yy(4300)+.16,-.75+.16),under:V(1.15+1.85,TOP+.06+yy(4600)+.02,-.75+.16),shelf:V(1.15+1.45,TOP+.06+yy(7100),-.75+.16)}}

  { // Class B, cut in half. Three layers. 1 unit is 12 NM across and 4,000 feet up.
   const s=st('cakeBSet',1.2,.02,-.85),KX=1/11,U=1/3600,R=[8,18,28].map(r=>r*KX),yy=f=>f*U+.04;
   const b=s.part('chrCityB');b.cyl(['cloth',{color:'#98a06a'}],R[2]+.25,.06,0,0,0,{seg:96,bevel:.02});b.print(sheetOf(1500,1500,(g,w)=>{const c=w/2,q=c/(R[2]+.23);g.save();g.beginPath();g.arc(c,c,c-4,0,7);g.clip();g.fillStyle=LAND;g.fillRect(0,0,w,w);g.fillStyle='#f5d94a';g.beginPath();g.ellipse(c*1.2,c*1.2,150,100,.3,0,7);g.fill();g.fillStyle='#6fb0d3';g.beginPath();g.moveTo(0,c*1.5);g.quadraticCurveTo(c*.6,c*1.55,c*.8,w);g.lineTo(0,w);g.fill();R.forEach(r=>ring(g,c,c,r*q,BLUE,9));frac(g,c,c+R[0]*q*.62,100,'SFC',BLUE,46);frac(g,c+R[0]*q*.6,c+R[1]*q*.72,100,40,BLUE,52);frac(g,c+R[1]*q*.45,c+R[2]*q*.78,100,60,BLUE,52);halo(g,'SILVER WASH',c,c-70,44,BLUE);g.restore()},{transparent:true}),(R[2]+.23)*2,(R[2]+.23)*2,0,.034,0,[-PI/2,0,0]);
   for(const [x,z,hh] of [[.42,.5,.12],[.52,.58,.2],[.62,.5,.15],[.5,.44,.08],[.66,.62,.1],[.4,.62,.09]])b.box(['concrete',{}],.07,hh,.07,x,.03+hh/2,z,{r:.006});b.box(['rubber',{color:'#3d4246'}],.05,.012,.4,0,.042,0,{r:.003,rot:[0,.5,0]});b.box(['rubber',{color:'#3d4246'}],.05,.012,.4,.12,.042,0,{r:.003,rot:[0,.5,0]});
   H.tier=[];[['chrB1',0,R[0],0],['chrB2',R[0],R[1],4000],['chrB3',R[1],R[2],6000]].forEach(([n,a,c,f],i)=>{const p=s.part(n);p.group.userData.keep=true;volume(p,{r0:a,r1:c,y0:f?yy(f):.045,y1:yy(10000),color:B3,from:PI/2,arc:PI,op:.15+.03*i,line:.016});
    const tx=i?(a+c)/2:0;p.print(Rig.print(300,200,(g,W,h)=>{g.fillStyle='#ffffffec';g.fillRect(0,0,W,h);text(g,'100',W/2,58,82,BLUE,{a:'center',w:800});g.fillStyle=BLUE;g.fillRect(50,100,W-100,8);text(g,f?String(f/100):'SFC',W/2,152,82,BLUE,{a:'center',w:800})}),.6,.4,tx,(yy(10000)+(f?yy(f):.4))/2,.03);H.tier.push(p.group)})}

  { // Class G under Class E. 1 unit is 450 feet up.
   const F=1/450,s=st('ringESet',1.2,.02,-.7),R1=1.55,R2=2.6,b=s.part('chrFieldE');b.cyl(['cloth',{color:'#8a9660'}],R2+.2,.06,0,0,0,{seg:96,bevel:.02});b.print(sheetOf(1300,1300,(g,w)=>{const c=w/2,q=c/(R2+.18);g.save();g.beginPath();g.arc(c,c,c-4,0,7);g.clip();g.fillStyle=LAND;g.fillRect(0,0,w,w);g.strokeStyle='#8a6d4e';g.lineWidth=6;g.beginPath();g.moveTo(0,c*1.5);g.quadraticCurveTo(c,c*1.2,w,c*1.55);g.stroke();vignette(g,c,c,R1*q*1.02);halo(g,'PINYON',c,c+92,48,MAG);halo(g,'122.9 Ⓒ   4180 – 41',c,c+140,36,MAG,{w:600});g.restore()},{transparent:true}),(R2+.18)*2,(R2+.18)*2,0,.034,0,[-PI/2,0,0]);
   b.box(['rubber',{color:'#4b4f50'}],.09,.012,.8,-.1,.042,-.25,{r:.003,rot:[0,.7,0]});house(b,.5,.04,-.5,{w:.26,d:.2,h:.1,wall:'#c9cdca',roof:'#7b3a30'});for(const [x,z,q] of [[1.9,-.9,.16],[2.1,-.5,.13],[-1.8,-1,.15],[-2.1,-.6,.13],[-1.2,-1.6,.15]])tree(b,x,.03,z,q);
   const e1=s.part('chrE700');e1.group.userData.keep=true;volume(e1,{r1:R1,y0:.04+700*F,y1:.04+1500*F,color:'#e07fb8',from:PI/2,arc:PI,op:.2,line:.016});const e2=s.part('chrE1200');e2.group.userData.keep=true;volume(e2,{r0:R1,r1:R2,y0:.04+1200*F,y1:.04+1500*F,color:'#e07fb8',from:PI/2,arc:PI,op:.2,line:.016});H.e=[e1.group,e2.group];
   const g1=s.part('chrG');g1.group.userData.keep=true;volume(g1,{r1:R1,y0:.045,y1:.03+700*F,color:'#58c98a',from:PI/2,arc:PI,op:.1,line:.008});volume(g1,{r0:R1,r1:R2,y0:.045,y1:.03+1200*F,color:'#58c98a',from:PI/2,arc:PI,op:.1,line:.008});H.g=g1.group;
   const big=(n,t,c,x,y)=>{const p=s.part(n,x,y,.04);p.group.userData.keep=true;p.print(Rig.print(520,120,(g,w,h)=>{g.fillStyle='#0d1c25e8';g.fillRect(0,0,w,h);text(g,t,w/2,h/2+4,62,c,{a:'center',w:800})}),1.1,.254,0,0,0);return p.group};H.tagE=big('chrTagE','CLASS E','#ffb3dc',-.7,.04+1300*F);H.tagG=big('chrTagG','CLASS G','#9ff0c2',-.75,.04+330*F);
   const pl=s.part('chrFloorE');pl.group.userData.keep=true;volume(pl,{r1:R1,y0:-.006,y1:.006,color:'#ffffff',from:PI/2,arc:PI,op:.3,line:.012});const c=live(460,150,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);g.fillStyle='#d6489b';g.fillRect(0,0,14,h);text(g,'ABOVE THE GROUND',40,40,36,'#bcd0da');text(g,ft(v.f||0)+' ft',40,100,68,'#ffffff',{w:800})},{glow:.5}),cp=s.part('chrFloorCard',.75,0,.06);cp.group.userData.keep=true;cp.print(c.m,1.18,.385,0,0,0);
   const dr=drone(s,'chrLow',.4);dr.group.position.set(.05,.04+400*F,.2);H.dLow=dr.group;H.floor=f=>{pl.group.position.y=.04+f*F;cp.group.position.y=.04+f*F+.22;c.set({f});Rig.current?.rig.shade()};H.floor(200)}

  { // LAANC. Forty-nine squares, each as high as its ceiling. 1 unit is 330 feet up.
   const s=st('gridSet',.1,.02,-.35),C=.62,N=7,F=1/330,CE=[[400,400,400,300,400,400,400],[400,300,200,200,200,300,400],[400,200,100,50,100,200,400],[300,200,50,0,50,100,300],[400,200,100,50,0,100,300],[400,300,200,200,100,200,400],[400,400,400,300,300,400,400]],COL={0:'#d64a3a',50:'#e8823a',100:'#e8b23a',200:'#b9c64a',300:'#6fc46a',400:'#43b98f'};H.grid=CE;
   const b=s.part('chrGrid');b.box(['paper',{color:'#f2efe2'}],N*C+.16,.02,N*C+.16,0,-.005,0,{r:.004});const L=N*C;b.print(sheetOf(1400,1400,(g,w)=>{const q=w/N;g.fillStyle=LAND;g.fillRect(0,0,w,w);g.strokeStyle='#8a6d4e';g.lineWidth=7;g.beginPath();g.moveTo(0,w*.8);g.quadraticCurveTo(w*.5,w*.55,w,w*.72);g.stroke();ring(g,w/2,w/2,w*.47,BLUE,9,[30,18]);CE.forEach((r,j)=>r.forEach((v,i)=>{g.strokeStyle='#22303a';g.lineWidth=3;g.strokeRect(i*q,j*q,q,q);i===5&&j===5?halo(g,String(v),(i+.36)*q,(j+.24)*q,64,INK):halo(g,String(v),(i+.5)*q,(j+.5)*q,64,INK)}));g.fillStyle=BLUE;g.beginPath();g.arc(w/2,w/2-68,26,0,7);g.fill()}),L,L,0,.008,0,[-PI/2,0,0]);
   const p=s.part('chrCells');p.group.userData.keep=true;H.cells=p.group;CE.forEach((r,j)=>r.forEach((v,i)=>{const hh=Math.max(.012,v*F),x=(i-3)*C,z=(j-3)*C;p.add(new T.BoxGeometry(C*.94,hh,C*.94),air(COL[v],v?.2:.5),x,.012+hh/2,z);const e=edge(COL[v]),a=C*.47,y=.012+hh;for(const [q,w] of [[[-a,-a],[a,-a]],[[a,-a],[a,a]],[[a,a],[-a,a]],[[-a,a],[-a,-a]]])p.tube(e,[V(x+q[0],y,z+q[1]),V(x+w[0],y,z+w[1])],.006,{seg:4,soft:true,steps:1,caps:false})}));
   const jx=2*C,jz=2*C,jb=s.part('chrRoof',jx,0,jz);house(jb,.1,.02,.12,{w:.26,d:.2,h:.09,wall:'#cfc6b2',roof:'#7b3a30'});const pl=s.part('chrAsk',jx,0,jz);pl.group.userData.keep=true;slab(pl,{w:C*.94,d:C*.94,h:.012,color:'#ffffff',op:.32});const dr=drone(s,'chrJobDrone',.34);dr.group.position.set(jx+.1,0,jz+.12);
   const scr=live(620,860,(g,w,h,v)=>{g.fillStyle='#f4f7f8';g.fillRect(0,0,w,h);g.fillStyle='#12303f';g.fillRect(0,0,w,104);text(g,'AIRSPACE REQUEST',34,40,40,'#ffffff',{w:800});text(g,'Practice screen. Nothing is sent.',34,80,26,'#a9d5e6',{w:600});const row=(y,a,b,c)=>{text(g,a,34,y,28,'#5a6a74',{w:600});text(g,b,34,y+42,44,c||'#16212b',{w:800})};row(160,'Place','Roof, Dry Creek');row(268,'Airspace','Class D');row(376,'Height you ask for',(v.f||0)+' ft above ground');row(484,'Rule','Part 107');g.fillStyle=v.c||'#d9e2e6';g.fillRect(34,590,w-68,128);text(g,v.t||'Set the height',w/2,v.s?632:654,46,v.c?'#ffffff':'#5a6a74',{a:'center',w:800});if(v.s)text(g,v.s,w/2,684,28,'#ffffff',{a:'center',w:600});text(g,'Designed by J. A. Orcutt',w/2,800,26,'#5a6a74',{a:'center',w:600})},{glow:.55});
   const tb=s.part('chrTablet',3.3,.02,.3),t=tb.at(0,1.04,0,[-.22,-.3,0]);t.box(['plastic',{color:'#15191d'}],1.5,2.06,.07,0,0,0,{r:.06,s:4});t.print(scr.m,1.36,1.887,0,0,.037);t.box(['aluminum',{color:'#59636b'}],.5,1.5,.03,0,-.2,-.33,{r:.02,rot:[.42,0,0]});
   H.request=(f,o={})=>{const y=.03+f*F;pl.group.position.y=y;dr.group.position.y=y+.07;scr.set({f,...o});H.ask=f;Rig.current?.rig.shade()};H.request(0)}

  // The drone the student carries.
  const c=drone(k,'chrCarry',.5);H.carry=c.group
 },{scale:1});
 H.group=out;
 const MAPX=.95,MAPY=TOP+.06;
 /** Where a place on the chart is in the room. */
 H.place=(lat,lon,up=.01)=>V(MAPX+lonX(lon),MAPY+Y(land(lonX(lon),latZ(lat)))*H.t+up,latZ(lat));
 H.attach=rig=>{for(const o of [H.pin,H.carry])rig.world.attach(o)};
 /** t 0 is a sheet of paper, 1 is the country with its hills. */
 H.rise=t=>{H.t=t=Math.max(.002,t);H.land.scale.y=t;for(const o of [...Object.values(H.ap),...H.up,...Object.values(H.jobs)])o.position.y=o.userData.y*t;for(const o of H.up)o.scale.y=Math.max(.02,t);Rig.current?.rig.shade()};
 H.grow=(n,t)=>{const v=H.vol[n];v.visible=t>.001;v.scale.y=Math.max(.001,t);Rig.current?.rig.shade()};
 H.level=f=>{H.plane.position.y=Y(f);H.fig=f;Rig.current?.rig.shade()};
 H.scene=(name,o={})=>{S.only(name);H.at=name;H.rise(o.rise??0);for(const n in H.vol)H.grow(n,(o.vol||[]).includes(n)?1:0);for(const x of H.up)x.visible=(o.rise??0)>.01;for(const n in H.jobs)H.jobs[n].visible=!!o.jobs;H.plane.visible=o.level!==undefined;H.level(o.level??9500);
  H.pin.visible=!!o.pin;H.pin.position.set(2.55,MAPY+.02,1.95);H.pin.rotation.set(0,0,0);H.carry.visible=!!o.carry;H.carry.position.set(-.35,TOP+.24,1.75);H.carry.rotation.set(0,0,0);
  H.fly(o.fly??900);H.climb(o.climb??100);H.space.visible=!!o.space;H.flat.visible=!!o.flat;for(const x of [H.core,H.shelf])x.visible=true;for(const x of H.tier)x.visible=true;H.floor(o.floor??200);for(const x of [...H.e,H.tagE])x.visible=!!o.e;H.g.visible=H.tagG.visible=!!o.e;H.dLow.visible=!!o.e;H.cells.visible=!!o.cells;H.request(o.request??0);Rig.current?.rig.shade();return H};
 H.grow('chrVolD',0);return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 chrChart:['Chart','A practice sectional chart. The place is made up.'],chrLand:['Land on the chart','Tints and contour lines show how high the land is.'],chrDry:['Dry Creek airport','Blue, with a dashed blue ring.'],chrRed:['Red Butte airport','Blue, with two solid magenta rings.'],chrSage:['Sage Valley airport','Magenta, with a dashed magenta ring.'],chrPin:['Pinyon airport','Magenta, with a soft magenta band.'],chrPeak:['Tower on the peak','7,349 feet above sea level.'],chrTower:['Radio tower','4,799 feet above sea level, 549 above the ground.'],chrMast:['Mast','4,561 feet above sea level, 312 above the ground.'],
 chrVolD:['Class D airspace','A cylinder that starts at the ground.'],chrVolC:['Class C airspace','A core and a shelf.'],chrVolE:['Class E at the ground','It starts at the ground around Sage Valley.'],chrVolR:['Restricted area R-9999','A practice area with a made-up number.'],chrVolM:['Military operations area','Military training, high above the ground.'],chrPlane:['Height of the figure','Everything in the block has to stay under it.'],jobA:['Job A','Between the two rings of Red Butte.'],jobB:['Job B','Inside the dashed magenta ring.'],jobC:['Job C','Inside the soft magenta band.'],chrPin2:['Red pin','It marks your job.'],
 chrBlock:['Cut block of land','The sea on the left, high ground on the right.'],chrMsl:['Blue rod','It measures from sea level.'],chrAgl:['Orange rod','It measures from the ground.'],chrGround:['Ground height','850 feet above sea level here.'],chrSea:['Sea level','Zero for every MSL height.'],chrMslCard:['MSL reading','Height above sea level.'],chrAglCard:['AGL reading','Height above the ground.'],chrDrone:['Drone','Drawn larger than life.'],
 chrPad:['Ground','4,250 feet above sea level.'],chrLattice:['Radio tower','549 feet high, held by guy wires.'],chrSpace:['Space of the structure rule','400 feet around and 400 feet above the tower.'],chrFlat:['400 feet above the ground','The usual limit.'],chrSymbol:['Chart symbol','The same tower on the chart.'],chrInspect:['Drone','Drawn larger than life.'],chrInspectCard:['AGL reading','Height above the ground.'],
 chrBoard:['Board','The data block, enlarged.'],chrName:['Airport name','The words airport and field are often left out.'],chrCt:['CT 120.4','The control tower and its main frequency.'],chrStar:['Star','The tower is open for only part of the day.'],chrCtaf:['123.05','The number in front of the circled C.'],chrC:['Circled C','It marks the frequency in front of it.'],chrElev:['4210','Height of the field above sea level, in feet.'],chrLight:['L','Runway lights from sunset to sunrise.'],chrLong:['72','The longest runway, in hundreds of feet.'],
 chrCityC:['Ground around Red Butte','The two rings as they are on the chart.'],chrCore:['Core','It starts at the ground.'],chrShelf:['Shelf','It starts at 5,600 feet above sea level.'],chrTopC:['Top','8,300 feet above sea level.'],chrFloorC:['Shelf floor','5,600 feet above sea level.'],chrSfc:['SFC','Surface: it starts at the ground.'],chrCarry:['Drone','Drawn larger than life.'],
 chrCityB:['Ground around Silver Wash','Three rings, as they are on the chart.'],chrB1:['Layer 100 over SFC','The middle.'],chrB2:['Layer 100 over 40','The ring around the middle.'],chrB3:['Layer 100 over 60','The outer ring.'],
 chrFieldE:['Ground around Pinyon','The soft magenta band as it is on the chart.'],chrE700:['Class E inside the band','It starts 700 feet above the ground.'],chrE1200:['Class E outside the band','It starts 1,200 feet above the ground.'],chrG:['Class G','Uncontrolled air near the ground.'],chrTagE:['Class E','Controlled air.'],chrTagG:['Class G','Uncontrolled air.'],chrFloorE:['Floor of Class E','You set it.'],chrFloorCard:['AGL reading','Height above the ground.'],chrLow:['Drone at 400 feet','Drawn larger than life.'],
 chrGrid:['Grid','Each square has a number: feet above the ground.'],chrCells:['Grid ceilings','Each block is as high as its number.'],chrRoof:['Roof to inspect','It stands in a square marked 200.'],chrAsk:['Height you ask for','You set it.'],chrJobDrone:['Drone','Drawn larger than life.'],chrTablet:['Tablet','A practice request. Nothing is sent.']});
})();
