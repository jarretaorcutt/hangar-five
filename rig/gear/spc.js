/* Statistical process control: everything the lesson "Catch it before it goes bad" shows.
   Rig.Gear.spc() gives back {group, scene(name,how)} and the moving pieces.

   The part is a turned spacer, H5-410, .500 inch long, plus or minus .010. Every size, time and count belongs to this training only.
   DAY holds the readings of one shift, five spacers a check, in thousandths from .500. The big screen, the cards and the lesson's words all come from it.
     gage     five spacers, the bench gage and the big screen      sample   three ways to pick five
     judge    drawing, chart and master                            signs    four small charts
     cell     the lathe, its panel, the chute and the screen       boxes    the parts of the last hour and a half
     cause    three things that could have changed                 whys     four cards
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock}=Rig.Kit;
const DAY=[[2,-1,3,0,1],[-2,1,0,-3,1],[-1,2,-2,1,-1],[-3,2,-2,1,-2],[3,0,4,-1,2],[0,-2,1,-3,2],[-4,1,-1,-3,0],[1,-3,0,-1,0],[2,-3,1,-1,3],[0,3,-1,4,0],[3,-1,5,2,1],[4,0,3,1,5],[1,6,3,5,2],[2,7,4,6,2],[5,3,8,6,3],[4,9,6,11,5]];
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length,range=a=>Math.max(...a)-Math.min(...a),A2=.577,D4=2.115,RBAR=5,UCL=A2*RBAR,UCLR=D4*RBAR,SIGMA=RBAR*A2*Math.sqrt(5)/3,TOL=10;
/** The same luck, twice: left alone, and with the machine moved back by the last miss after every part. */
const LUCK=[2,-2,1,3,-1,-3,2,0,-2,3,-1,1,-3,2,0],CHASED=LUCK.map((v,i)=>i?v-LUCK[i-1]:v);
const inch=(v,d=3)=>((500+v)/1000).toFixed(d).replace(/^0/,''),span=(v,d=3)=>(v/1000).toFixed(d).replace(/^0/,''),clock=n=>{const m=420+30*n;return((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')};
const cpk=m=>(TOL-Math.abs(m))/(3*SIGMA),CP=TOL/(3*SIGMA);
Rig.Spc={DAY,avg,range,UCL,UCLR,SIGMA,LUCK,CHASED,cpk,CP,inch,span};
const INK='#13202a',PAPER='#fbfaf5',BLUE='#1f5f8f',RED='#b5161c',flat=[-PI/2,0,0],STEEL=['stainless',{color:'#c9ced3'}],IRON=['powder',{color:'#39454e'}],STONE=['rock',{color:'#3d4449',rough:.42,grain:[60,.05,.12,.04],dirt:[0,0,0,0]}],BODY=['paint',{color:'#dfe3e4'}],TRIM=['paint',{color:'#2b4a63'}];
const wrap=(g,s,x,y,px,max,c,o)=>{g.font=`${o?.w||700} ${px}px Inter,Arial,sans-serif`;const L=[];let l='';for(const w of s.split(' ')){if(l&&g.measureText(l+' '+w).width>max){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);L.forEach((t,i)=>text(g,t,x,y+(i-(L.length-1)/2)*px*1.24,px,c,o))};

/* ---------- the big screen ---------- */
const C={bg:'#0e1a23',grid:'#28404f',word:'#dbe7ee',dim:'#9db3c0',mid:'#4fd08a',lim:'#ff7d6e',dot:'#5cc8ff',hot:'#ffc247'};
const line=(g,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function trail(g,pts,hot,r=13){g.strokeStyle=C.dot;g.lineWidth=5;if(pts.length>1)line(g,...pts.flat());pts.forEach((p,i)=>disc(g,p[0],p[1],hot?.includes(i)?r+6:r,hot?.includes(i)?C.hot:C.dot))}
const MODE={
 /** n points, ucl: where the student's upper line stands, pend: a dot that is not plotted yet, hot: points in yellow. */
 chart(g,W,H,o){
  const x0=230,x1=1480,X=i=>x0+(i+.5)*(x1-x0)/16,n=o.n||0,ya=v=>575-(v+4)*34,yr=v=>962-v*21;
  text(g,'SPACER H5-410   LENGTH .500 ± .010',40,50,46,C.word,{w:800});text(g,'5 parts every 30 minutes',W-40,50,38,C.dim,{a:'right'});
  g.fillStyle='#132531';g.fillRect(x0,150,x1-x0,445);g.fillRect(x0,695,x1-x0,277);text(g,'AVERAGE of 5',x0,124,34,C.dim,{w:800});text(g,'RANGE of 5',x0,668,34,C.dim,{w:800});
  g.lineWidth=2;for(const v of [-4,0,4,8]){g.strokeStyle=C.grid;line(g,x0,ya(v),x1,ya(v));text(g,inch(v),x0-20,ya(v),38,C.dim,{a:'right'})}for(const v of [0,5,10]){g.strokeStyle=C.grid;line(g,x0,yr(v),x1,yr(v));text(g,span(v),x0-20,yr(v),38,C.dim,{a:'right'})}
  const rule=(y,c,t,dash,up=0)=>{g.strokeStyle=c;g.lineWidth=5;g.setLineDash(dash?[22,14]:[]);line(g,x0,y,x1,y);g.setLineDash([]);text(g,t,x1+18,y-up,38,c,{w:800})};
  rule(ya(0),C.mid,'Center .5000');rule(yr(RBAR),C.mid,'Center .0050');
  if(o.ucl!==undefined){rule(ya(o.ucl),C.lim,'Upper '+inch(o.ucl,4),true,Math.max(0,42-o.ucl*34));if(o.all!==false)rule(ya(-UCL),C.lim,'Lower '+inch(-UCL,4),true)}if(o.all!==false)rule(yr(UCLR),C.lim,'Upper '+span(UCLR,4),true);
  for(let i=0;i<16;i+=2)text(g,clock(i),X(i),1006,34,C.dim,{a:'center'});
  trail(g,DAY.slice(0,n).map((a,i)=>[X(i),ya(avg(a))]),o.hot);trail(g,DAY.slice(0,n).map((a,i)=>[X(i),yr(range(a))]),null);
  if(o.pend!==undefined){g.strokeStyle=C.hot;g.lineWidth=7;g.beginPath();g.arc(X(n),ya(o.pend),17,0,7);g.stroke()}},
 over(g,W,H,o){
  text(g,'ONE MACHINE, 15 PARTS, THE SAME LUCK',40,50,46,C.word,{w:800});[['LEFT ALONE',LUCK,300],['ADJUSTED AFTER EVERY PART',CHASED,770]].forEach(([t,a,y0],k)=>{const s=27,m=k?o.b:o.a,P=a.slice(0,m??0);text(g,t,60,y0-185,40,k?C.hot:C.dot,{w:800});g.fillStyle='#132531';g.fillRect(60,y0-155,1290,310);g.strokeStyle=C.mid;g.lineWidth=4;line(g,60,y0,1350,y0);
   if(P.length){const hi=Math.max(...P),lo=Math.min(...P);g.fillStyle=k?'rgba(255,194,71,.2)':'rgba(92,200,255,.2)';g.fillRect(60,y0-hi*s,1290,(hi-lo)*s);trail(g,P.map((v,i)=>[110+i*85,y0-v*s]),k?P.map((v,i)=>i):null,12);if(m>=15){text(g,'Spread',1390,y0-52,44,C.dim);text(g,span(hi-lo),1390,y0+28,110,k?C.hot:C.dot,{w:800})}}})},
 cap(g,W,H,o){
  const m=o.m||0,x=v=>900+v*57,y0=820;text(g,'SPACERS AGAINST THE DRAWING',40,50,46,C.word,{w:800});g.fillStyle='rgba(255,125,110,.16)';g.fillRect(40,190,x(-10.5)-40,y0-190);g.fillRect(x(10.5),190,W-40-x(10.5),y0-190);
  for(let v=-15;v<=15;v++){const h=Math.exp(-(((v-m)/SIGMA)**2)/2)*500;if(h<1.2)continue;g.fillStyle=Math.abs(v)>TOL?C.lim:C.dot;g.fillRect(x(v)-25,y0-Math.max(h,5),50,Math.max(h,5))}
  g.strokeStyle=C.word;g.lineWidth=4;line(g,40,y0,W-40,y0);for(const v of [-10,10]){g.strokeStyle=C.lim;g.lineWidth=9;line(g,x(v*1.05),190,x(v*1.05),y0)}for(const v of [-10,-5,0,5,10])text(g,inch(v),x(Math.abs(v)===10?v*1.05:v),y0+44,42,Math.abs(v)===10?C.lim:C.dim,{a:'center',w:800});
  text(g,'Smallest allowed',x(-10.5)+16,160,36,C.lim,{a:'left'});text(g,'Largest allowed',x(10.5)-16,160,36,C.lim,{a:'right'});text(g,'Average '+inch(m),W/2,960,60,C.mid,{a:'center',w:800});text(g,'Cp '+CP.toFixed(2),60,960,72,C.word,{w:800});const k=cpk(m);text(g,'Cpk '+k.toFixed(2),W-60,960,72,k<1?C.lim:k<1.33?C.hot:C.mid,{a:'right',w:800})},
 lots(g,W,H,o){
  text(g,'100 LOTS. IN EACH ONE, 4 PARTS OF 100 ARE BAD',40,50,46,C.word,{w:800});const n=o.n||0;for(let i=0;i<100;i++){const c=i%20,r=Math.floor(i/20),x=60+c*84,y=150+r*130,seen=i<n,stop=[4,11,17,22,29,38,43,50,56,61,67,75,83,88,99].includes(i);g.fillStyle=!seen?'#28404f':stop?C.dot:C.hot;g.beginPath();g.roundRect(x,y,70,106,10);g.fill();text(g,!seen?'?':stop?'×':'✓',x+35,y+56,54,seen?'#10202b':C.dim,{a:'center',w:800})}
  if(n>=100){text(g,'85 lots pass, with bad parts inside',60,870,60,C.hot,{w:800});text(g,'15 lots are stopped',60,960,60,C.dot,{w:800})}else text(g,'Check 52 from each lot. Pass the lot with 3 bad or fewer.',60,880,50,C.word)}};

/** The spacer, standing on its end: 1.0 across, .5 high, a half-inch hole with small chamfers. */
const RING=[[.25,.47],[.28,.5],[.47,.5],[.5,.47],[.5,.03],[.47,0],[.28,0],[.25,.03],[.25,.47]],spacer=(k,x,y,z,o={})=>k.lathe(o.mat||STEEL,RING,x,y,z,{seg:o.seg||48,rot:o.rot});
const paperOn=(k,w,h,draw,x,y,z,rot,res=200)=>{const p=k.at(x,y,z,rot);p.box(['paper',{color:PAPER}],w,h,.05,0,0,-.03,{r:.012});p.print(Rig.print(Math.round(w*res),Math.round(h*res),(g,W,H)=>{g.fillStyle=PAPER;g.fillRect(0,0,W,H);draw(g,W,H)}),w-.03,h-.03,0,0,0);return p};
const foot=(k,w,z=0)=>{for(const a of [-1,1])k.box(IRON,.12,.09,1,a*w*.32,.045,z-.05,{r:.02})};

/** A bench gage: a hard stone base, a post, an arm and a digital indicator. face is its little screen. */
function gage(k,face){
 k.box(STONE,2.6,.4,2.6,0,.2,0,{r:.05});k.cyl('chrome',.17,4.1,.0,2.45,-.85,{seg:28,bevel:.03});k.cyl(IRON,.32,.22,0,.51,-.85,{seg:32,bevel:.04});k.cyl('stainless',.62,.12,0,.46,.25,{seg:48,bevel:.02});
 k.box(IRON,.62,.5,.62,0,2.45,-.85,{r:.07});k.box(IRON,.34,.34,1.0,0,2.45,-.2,{r:.05});k.cyl('steel',.05,.62,.5,2.45,-.85,{axis:'x',seg:16});k.cyl(['plastic',{color:'#1d2327'}],.18,.24,.75,2.45,-.85,{axis:'x',seg:24,bevel:.04});
 k.cyl('stainless',.13,.75,0,2.3,.25,{seg:24,bevel:.02});k.cyl('chrome',.065,1.0,0,1.55,.25,{seg:18,bevel:.01});k.cyl('steel',.1,.12,0,1.11,.25,{seg:20,bevel:.03});k.ball('chrome',.07,0,1.08,.25,{seg:16});
 k.cyl(['plastic',{color:'#20272c'}],.86,.42,0,3.42,.25,{axis:'z',seg:64,bevel:.08});k.cyl('chrome',.8,.04,0,3.42,.47,{axis:'z',seg:64,bevel:.015});k.box(['plastic',{color:'#11171b'}],1.24,.6,.04,0,3.52,.5,{r:.04});k.print(face.m,1.14,.5,0,3.52,.525);
 for(const [x,c] of [[-.32,'#8d99a2'],[0,'#c9582b'],[.32,'#8d99a2']])k.cyl(['plastic',{color:c}],.09,.05,x,3.0,.5,{axis:'z',seg:20,bevel:.015});k.cyl('stainless',.07,.3,0,4.35,.25,{seg:16,bevel:.02});k.ball(['plastic',{color:'#20272c'}],.12,0,4.52,.25,{seg:16})}

/** A plastic box for parts, open on top, filled with n layers of spacers. */
function tote(k,w,h,d,color,layers,s=.62){
 const m=['plastic',{color}];k.box(m,w-.1,.1,d-.1,0,.05,0,{r:.03});for(const a of [-1,1]){k.box(m,w,h,.09,0,h/2,a*d/2,{r:.03});k.box(m,.09,h,d,a*w/2,h/2,0,{r:.03});k.box(m,w+.14,.1,.16,0,h-.04,a*(d/2+.03),{r:.03});k.box(m,.16,.1,d+.14,a*(w/2+.03),h-.04,0,{r:.03})}
 if(!layers)return;const L=[],nx=Math.floor((w-.25)/s),nz=Math.floor((d-.25)/s);let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647-.5;for(let l=0;l<layers;l++)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)L.push([(i-(nx-1)/2)*s+rnd()*.08,.12+l*.3*s/.62+rnd()*.05,(j-(nz-1)/2)*s+rnd()*.08,rnd()*.9,rnd()*3,rnd()*.9,s*.93]);
 k.many(STEEL,Rig.form.lathe(RING,{seg:18}),L)}

G.spc=()=>{
 const S={},H={S,day:DAY},shade=()=>Rig.current?.rig.shade(),y1=TOP+.04;
 const screen=live(1800,1040,(g,W,Hh,o)=>{g.fillStyle=C.bg;g.fillRect(0,0,W,Hh);(MODE[o.mode]||MODE.chart)(g,W,Hh,o)},{glow:.55}),dro=live(520,228,(g,w,h,o)=>{g.fillStyle='#b9c8b4';g.fillRect(0,0,w,h);text(g,o.t??'.501',w-28,h/2+8,170,'#16211a',{a:'right',w:800});text(g,'in',18,h-40,46,'#16211a')},{glow:.25});
 H.show=o=>{H.on={...o};screen.set(H.on)};H.read=v=>dro.set({t:inch(v)});
 const tele=(k,x,y,z,w)=>{const h=w*1040/1800,p=k.part('spcScreen',x,y,z);p.box(['plastic',{color:'#15191c'}],w+.22,h+.22,.2,0,0,-.12,{r:.06});p.box(IRON,w*.5,h*.4,.2,0,0,-.3,{r:.05});p.print(screen.m,w,h,0,0,-.005);return h};
 const lampM=['#ff4a3a','#ffb52e','#39d070'].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.35}));
 H.group=Rig.gear((k,part)=>{
  H.bench=bench(part).group;const st=stations(part,S);

  { // five spacers, the gage and the big screen
   const s=st('gageSet'),h=tele(s,1.1,5.95,-4.4,9);for(const x of [-2.2,4.4]){s.box(IRON,.22,8.4,.2,x,4.2-y1,-4.75,{r:.03});s.box(IRON,.5,.12,2,x,.06-y1,-4.6,{r:.04})}
   const g=s.part('spcGage',4.3,0,.5);gage(g,dro);spacer(g,0,.52,.25);
   const five=[],t=s.part('spcTray',.1,0,1.1);t.box(['wood',{color:'#b98f5b',axis:'x'}],6,.22,2.1,0,.11,0,{r:.05});DAY[0].forEach((v,i)=>{const x=(i-2)*1.14;t.cyl(['wood',{color:'#7d5a34'}],.54,.02,x,.222,-.36,{seg:36,bevel:.005});if(i<4){const q=s.part('spcP'+(i+1),.1+x,.225,.74);spacer(q,0,0,0);five.push(q)}t.box(['paper',{color:PAPER}],1.02,.04,.62,x,.235,.62,{r:.01});t.print(Rig.print(300,180,(c,w,q)=>{c.fillStyle=PAPER;c.fillRect(0,0,w,q);text(c,inch(v),w/2,q/2+6,116,INK,{a:'center',w:800})}),1,.6,x,.258,.62,flat)});
   const card=live(1300,340,(c,w,q,o)=>{c.fillStyle=PAPER;c.fillRect(0,0,w,q);DAY[0].forEach((v,i)=>text(c,inch(v),130+i*260,78,92,INK,{a:'center',w:800}));c.fillStyle='#c9c4b2';c.fillRect(30,146,w-60,4);text(c,o.t||'Range',50,246,84,BLUE,{w:800});text(c,o.v??'?',w-50,246,120,BLUE,{a:'right',w:800})});
   const p=s.part('spcCard',.1,1.02,-1.2,[-.2,0,0]);p.box(['paper',{color:PAPER}],6,1.6,.06,0,0,-.035,{r:.015});p.print(card.m,5.95,1.556,0,0,0);const ft=s.at(.1,0,-1.3);foot(ft,6);H.front=[g,t,p,ft,...five].map(q=>q.group);H.card=(t,v)=>card.set({t,v})}

  { // three ways to pick five
   const s=st('sampleSet',.4,0,.2);[['spcHours','From five hours','One from each of the last five hours'],['spcRow','Five in a row','The last five that came down the chute'],['spcNice','The best five','The five with the nicest finish']].forEach(([n,a,b],i)=>{const p=s.part(n,(i-1)*3.75,0,0);p.box(['plastic',{color:['#4a5963','#4a5963','#4a5963'][i]}],3.4,.16,1.9,0,.08,1,{r:.05});for(let j=0;j<5;j++){const q=p.at((j-2)*.63,.165,.85);q.group.scale.setScalar(.58);spacer(q,0,0,0,{mat:i===2?'chrome':STEEL});if(i===0)p.print(Rig.print(160,90,(g,w,h)=>{g.fillStyle='#ffe9a8';g.fillRect(0,0,w,h);text(g,(j+7)+':00',w/2,h/2+3,58,INK,{a:'center',w:800})}),.56,.32,(j-2)*.63,.168,1.5,flat)}
    if(i===1)for(let j=0;j<5;j++)p.print(Rig.print(90,90,(g,w,h)=>{g.fillStyle='#ffe9a8';g.fillRect(0,0,w,h);text(g,String(j+1),w/2,h/2+3,64,INK,{a:'center',w:800})}),.32,.32,(j-2)*.63,.168,1.5,flat);paperOn(p,3.4,1.75,(g,w,h)=>{text(g,a,w/2,80,72,BLUE,{a:'center',w:800});wrap(g,b,w/2,226,54,w-60,INK,{a:'center'})},0,.98,-.65,[-.14,0,0]);foot(p.at(0,0,-.75),3.4)})}

  { // what judges one part
   const s=st('judgeSet',.5,0,0),d=s.part('spcDrawing',-3.05,0,-.4);paperOn(d,4.6,3.6,(g,w,h)=>{g.strokeStyle=INK;g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);const u=330,x=210,y=130;g.lineWidth=7;g.strokeRect(x,y,u*.5,u);g.setLineDash([20,12]);g.lineWidth=3;line(g,x,y+u*.25,x+u*.5,y+u*.25);line(g,x,y+u*.75,x+u*.5,y+u*.75);g.setLineDash([]);g.lineWidth=7;for(const r of [.5,.25]){g.beginPath();g.arc(660,y+u/2,u*r,0,7);g.stroke()}g.lineWidth=3;line(g,x,y+u+12,x,y+u+74);line(g,x+u*.5,y+u+12,x+u*.5,y+u+74);line(g,x-60,y+u+56,x,y+u+56);line(g,x+u*.5,y+u+56,x+u*.5+60,y+u+56);text(g,'.500 ± .010',40,y+u+118,58,RED,{w:800});titleBlock(g,w-22,h-22,440,150,{title:'SPACER',no:'H5-410',rev:'A',line:3})},0,2.05,0,[-.1,0,0]);foot(d,4.6);
   const c=s.part('spcChart',2.5,0,-.4);{const q=c.at(0,2.05,0,[-.1,0,0]);q.box(['plastic',{color:'#15191c'}],5.6,3.4,.16,0,0,-.1,{r:.05});q.print(screen.m,5.45,3.15,0,0,-.012);foot(c,5.4)}
   const o=s.part('spcOne',.1,0,2);o.box(['wood',{color:'#b98f5b',axis:'x'}],3,.2,1.3,0,.1,0,{r:.04});spacer(o,-.8,.2,0);o.box(['paper',{color:PAPER}],1.5,.04,.8,.6,.215,0,{r:.01});o.print(Rig.print(450,240,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);text(g,'.506',w/2,h/2+6,160,INK,{a:'center',w:800})}),1.46,.77,.6,.238,0,flat)}

  { // four small charts, one of them is quiet
   const s=st('signsSet',.6,0,-.3);[['spcSignA','A',[.2,-.3,.1,.4,-.2,1.3,0,-.3,.2,.1]],['spcSignB','B',[-.3,.2,.25,.5,.15,.4,.2,.6,.3,.45]],['spcSignC','C',[.1,-.2,.1,-.6,-.4,-.15,.1,.35,.6,.82]],['spcSignD','D',[.1,-.3,.4,-.1,-.5,.3,0,-.2,.5,-.3]]].forEach(([n,l,a],i)=>{const p=s.part(n,(i%2?1:-1)*2.45,i<2?3.9:1.45,0);p.box(['plastic',{color:'#15191c'}],4.7,2.3,.14,0,0,-.08,{r:.05});const pic=live(940,460,(g,w,h,o)=>{g.fillStyle=o.on?'#143324':C.bg;g.fillRect(0,0,w,h);const y=v=>h/2+10-v*135;for(const [v,c] of [[1,C.lim],[0,C.mid],[-1,C.lim]]){g.strokeStyle=c;g.lineWidth=5;g.setLineDash(v?[20,12]:[]);line(g,100,y(v),w-30,y(v))}g.setLineDash([]);trail(g,a.map((v,j)=>[140+j*82,y(v)]),null,13);text(g,l,48,h/2+10,80,C.word,{a:'center',w:800})},{glow:.5});p.print(pic.m,4.55,2.18,0,0,-.005);(H.signs||(H.signs={}))[l]=pic});for(const x of [-2.45,2.45])s.box(IRON,.24,5.3,.14,x,2.65,-.24,{r:.03});s.box(IRON,8,.12,1.3,0,.06,-.3,{r:.04})}

  { // the cell: a lathe with a bar feeder, a chute, a small bench and the big screen
   const s=st('cellSet',0,-y1,0);s.box('floor',25,.06,11,-2,-.03,.4,{r:.02});for(const z of [-4.2,5])s.box(['paint',{color:'#e2b521'}],24,.012,.16,-2,.004,z,{r:.004});for(const x of [-13.9,9.9])s.box(['paint',{color:'#e2b521'}],.16,.012,9.2,x,.004,.4,{r:.004});
   const m=s.part('spcLathe');m.box(IRON,6.4,.5,4.4,-3.9,.25,-1.2,{r:.05});m.box(BODY,6.6,.12,4.6,-3.9,5.85,-1.2,{r:.05});m.box(BODY,6.6,5.4,.12,-3.9,3.15,-3.44,{r:.04});for(const x of [-7.14,-.66])m.box(BODY,.12,5.4,4.6,x,3.15,-1.2,{r:.04});
   m.plate(BODY,[[-3.3,-2.7,.05],[3.3,-2.7,.05],[3.3,2.7,.05],[-3.3,2.7,.05]],.12,-3.9,3.15,1.04,{bevel:.03,holes:[[[-2.75,-1.1,.15],[.75,-1.1,.15],[.75,1.55,.15],[-2.75,1.55,.15]]]});m.box(TRIM,6.62,.5,.05,-3.9,.86,1.11,{r:.02});m.box(TRIM,6.62,.24,.05,-3.9,5.45,1.11,{r:.02});
   m.box(['powder',{color:'#1a2127'}],3.9,3.2,.1,-4.9,3.35,-1.6,{r:.02});m.box(['powder',{color:'#3a454d'}],3.9,.12,2.6,-4.9,1.95,-.3,{r:.02,rot:[.25,0,0]});m.cyl('steel',.85,.6,-6.5,3.45,-.4,{axis:'x',seg:48,bevel:.05});const ch=m.at(-6.05,3.45,-.4);ch.group.userData.keep=true;H.chuck=ch.group;ch.cyl('stainless',.78,.4,0,0,0,{axis:'x',seg:48,bevel:.05});for(let i=0;i<3;i++){const a=i*2*PI/3;ch.box('steel',.42,.34,.24,.34,Math.cos(a)*.42,Math.sin(a)*.42,{r:.03,rot:[a,0,0]})}ch.sleeve(STEEL,.22,1.1,.1,.62,0,0,{axis:'x',seg:32,bevel:.015});
   m.cyl('steel',.8,.5,-3.75,3.75,-.95,{axis:'x',seg:8,bevel:.05});for(let i=0;i<8;i++){const a=i*PI/4;m.box(IRON,.5,.36,.24,-4.05,3.75+Math.cos(a)*.92,-.95+Math.sin(a)*.92,{r:.02,rot:[a,0,0]})}m.box('steel',.9,.18,.18,-4.5,3.45,.02,{r:.02});m.box(['brass',{color:'#d9ae48'}],.16,.08,.2,-4.95,3.5,0,{r:.01});
   m.box(['smoked',{}],3.4,2.55,.04,-4.9,3.375,1.02,{r:.01});for(const [w,h,x,y] of [[3.7,.14,-4.9,4.78],[3.7,.14,-4.9,1.98],[.14,2.9,-6.7,3.38],[.14,2.9,-3.1,3.38]])m.box(['paint',{color:'#f0f2f2'}],w,h,.1,x,y,1.14,{r:.03});m.tube('chrome',[[-3.35,2.7,1.2],[-3.35,2.7,1.42],[-3.35,4,1.42],[-3.35,4,1.2]],.045,{bend:.1});m.print(Rig.print(900,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'H5  TURN 2',20,h/2,110,'#2b4a63',{w:800})},{transparent:true}),2.4,.4,-5.7,5.15,1.105);
   m.cyl(IRON,.06,.7,-1.2,6.25,-.2,{seg:16});lampM.forEach((q,i)=>m.cyl(q,.15,.26,-1.2,7.2-i*.29,-.2,{seg:28,bevel:.02}));m.cyl(IRON,.16,.08,-1.2,7.37,-.2,{seg:28,bevel:.02});
   const f=s.part('spcFeeder');f.box(TRIM,6.4,.75,.95,-10.6,3.45,-.4,{r:.1});f.box(BODY,6.42,.22,.97,-10.6,3.84,-.4,{r:.08});for(const x of [-12.6,-8.6]){f.box(IRON,.3,3,.5,x,1.55,-.4,{r:.04});f.box(IRON,1,.12,1.4,x,.08,-.4,{r:.04})}f.cyl('steel',.2,.5,-7.35,3.45,-.4,{axis:'x',seg:24});
   { // the panel: a screen and the buttons of the lathe
    const p=s.at(-1.8,3.55,1.1);p.box(IRON,1.9,3.2,.22,0,0,.08,{r:.06});p.box(['plastic',{color:'#11171b'}],1.6,1.15,.05,0,.85,.2,{r:.03});const pic=live(560,400,(g,w,h,o)=>{g.fillStyle='#0d2130';g.fillRect(0,0,w,h);text(g,'H5-410 SPACER',24,44,42,'#dbe7ee',{w:800});text(g,o.stop?'STOPPED':'RUNNING',24,140,76,o.stop?C.hot:C.mid,{w:800});text(g,'OFFSET Z  .0000',24,250,44,'#9db3c0');text(g,'T03 FACING INSERT',24,330,40,'#9db3c0')},{glow:.6});p.print(pic.m,1.5,1.07,0,.85,.228);H.panel=pic;
    const name=(t,x,y,w=.82)=>p.print(Rig.print(Math.round(w*340),110,(g,W,h)=>{g.clearRect(0,0,W,h);t.split('|').forEach((q,i,a)=>text(g,q,W/2,h/2+(i-(a.length-1)/2)*42,q.length>7&&a.length>1?34:42,'#eef3f5',{a:'center',w:800}))},{transparent:true}),w,.32,x,y,.194);
    const b=(n,x,y,c)=>{const q=p.part(n,x,y,.19);q.group.userData.keep=true;q.cyl('chrome',.25,.06,0,0,.02,{axis:'z',seg:36,bevel:.02});q.cyl(['gloss',{color:c}],.2,.12,0,0,.09,{axis:'z',seg:36,bevel:.03});return q};H.stopKey=b('spcStop',-.42,-.22,'#e2a11c').group;const e=p.part('spcEstop',.42,-.22,.19);e.box(['paint',{color:'#e9c51f'}],.7,.6,.04,0,0,.01,{r:.03});e.cyl(IRON,.14,.16,0,0,.08,{axis:'z',seg:24});e.cyl(['gloss',{color:'#cf1f1a'}],.25,.13,0,0,.2,{axis:'z',seg:40,bevel:.05});
    const o=p.part('spcOffset',0,-1.05,.19);for(const [x,t] of [[-.42,'−'],[.42,'+']]){o.box(['plastic',{color:'#dfe4e6'}],.5,.36,.09,x,0,.03,{r:.04});o.print(Rig.print(120,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,t,w/2,h/2+2,84,INK,{a:'center',w:800})},{transparent:true}),.4,.3,x,0,.079)}name('CYCLE|STOP',-.42,-.62);name('EMERGENCY|STOP',.42,-.7);name('LENGTH OFFSET',0,-1.38,1.6)}
   const c=s.part('spcChute');{const a=-.3,q=c.at(.62,2.25,.1,[0,0,a]);q.box('stainless',2.7,.05,.8,0,0,0,{r:.01});for(const z of [-.4,.4])q.box('stainless',2.7,.26,.04,0,.12,z,{r:.01});for(const x of [-.95,-.3,.2,.75]){const p=q.at(x,.026,((x*7)%1)*.2);p.group.scale.setScalar(.36);spacer(p,0,0,0,{seg:28})}c.box(IRON,.12,1.7,.5,1.55,.95,.1,{r:.02});tote(c.at(2.45,.62,.1),1.3,.75,1.3,'#2f62b5',2,.36);c.box(IRON,1.5,.1,1.5,2.45,.55,.1,{r:.03});for(const x of [-.62,.62])for(const z of [-.62,.62])c.box(IRON,.09,.55,.09,2.45+x,.27,.1+z,{r:.01})}
   {const x=6.3,w=s.at(x,0,.9);w.box(['wood',{color:'#a98257',axis:'x'}],4,.14,2,0,2.75,0,{r:.04});for(const a of [-1.8,1.8])for(const z of [-.8,.8])w.box(IRON,.14,2.7,.14,a,1.35,z,{r:.02});w.box(IRON,3.6,.1,1.6,0,.7,0,{r:.02});const g=w.at(.9,2.82,-.1);g.group.scale.setScalar(.38);gage(g,dro);spacer(g,0,.52,.25,{seg:28});w.box(['plastic',{color:'#4a5963'}],1.5,.07,.6,-.8,2.855,.2,{r:.02});for(let j=0;j<4;j++){const p=w.at(-1.3+j*.33,2.89,.2);p.group.scale.setScalar(.27);spacer(p,0,0,0,{seg:28})}}
   tele(s,5.1,6.3,-2.9,8);for(const x of [2.4,7.8]){s.box(IRON,.2,7.6,.18,x,3.8,-3.25,{r:.03});s.box(IRON,.5,.12,1.8,x,.06,-3.1,{r:.04})}}

  { // the boxes of the last hour and a half
   const s=st('boxesSet',.5,0,.2);H.bins=[['spcBox1','11:00 to 11:30'],['spcBox2','11:30 to 12:00'],['spcBox3','12:00 to 12:30']].map(([n,t],i)=>{const p=s.part(n,(i-1)*3.5,0,0);tote(p,3,1.35,2.3,'#2f62b5',3,.62);p.print(Rig.print(700,210,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);text(g,t,w/2,72,76,INK,{a:'center',w:800});text(g,'60 spacers H5-410',w/2,160,50,'#41525e',{a:'center'})}),2.5,.75,0,.62,1.205);return[.5+(i-1)*3.5,y1+1.3,1.6]});
   {const q=s.at(0,0,-2.1);paperOn(q,8.4,1.7,(g,w,h)=>{g.fillStyle='#dfe8ec';g.fillRect(0,0,w,84);['CHECK','AVERAGE','SIGNAL?'].forEach((t,i)=>text(g,t,[60,620,1150][i],44,46,'#3c4a54',{w:800}));[10,11].forEach((n,i)=>{const y=140+i*92;text(g,clock(n),60,y,64,INK,{w:800});text(g,inch(avg(DAY[n]),4),620,y,64,INK,{w:800});text(g,i?'YES. Six go up':'No',1150,y,64,i?RED:'#2d6b3a',{w:800})})},0,2.35,0,[-.08,0,0]);for(const x of [-3,3])q.box(IRON,.16,1.7,.12,x,.85,-.12,{r:.02});for(const x of [-3,3])q.box(IRON,.5,.09,.9,x,.045,-.1,{r:.02})}
   const t=part('spcHold');t.group.userData.keep=true;t.box(['gloss',{color:'#d9281e'}],1.7,.95,.05,0,0,0,{r:.03});t.print(Rig.print(510,285,(g,w,h)=>{g.fillStyle='#d9281e';g.fillRect(0,0,w,h);text(g,'HOLD',w/2,110,150,'#fff',{a:'center',w:800});text(g,'Do not use. Do not ship.',w/2,226,38,'#fff',{a:'center'})}),1.64,.9,0,0,.028);H.hold=t.group}

  { // three things that could have changed
   const s=st('causeSet',.5,0,0),card=(p,a,l)=>{paperOn(p,3.4,1.9,(g,w,h)=>{text(g,a,w/2,68,66,BLUE,{a:'center',w:800});l.forEach((t,i)=>text(g,t,w/2,170+i*82,56,INK,{a:'center'}))},0,1.05,-.9,[-.14,0,0]);foot(p.at(0,0,-1),3.4)};
   const b=s.part('spcBar',-3.75,0,0);card(b,'BAR STOCK',['Lot 2207','Same lot all week']);for(const [y,z] of [[.24,.35],[.24,.85],[.24,1.35],[.66,.6],[.66,1.1]]){b.cyl('steel',.24,3.2,0,y,z,{axis:'x',seg:32,bevel:.02});for(const x of [-1.6,1.6])b.cyl(['paint',{color:'#c9582b'}],.21,.02,x,y,z,{axis:'x',seg:32,bevel:.005})}
   const p=s.part('spcInsert',0,0,0);card(p,'FACING INSERT',['1,480 parts cut','Plan: change at 1,000']);const q=p.at(.2,.3,.9,[0,.25,0]);q.box(['steel',{color:'#59636b'}],2,.42,.5,.55,0,0,{r:.04});q.plate(['steel',{color:'#59636b'}],[[-.75,-.32,.05],[.4,-.25,.05],[.4,.25,.05],[-.6,.42,.05]],.42,-.3,0,.02,{rot:flat,bevel:.02});
   {const r=q.at(-.78,.28,.02);r.plate(['brass',{color:'#e0b13f'}],[[-.42,-.36,.07],[.3,-.36,.05],[.46,.36,.07],[-.26,.36,.05]],.2,0,0,0,{rot:flat,bevel:.02,holes:[[.02,0,.1]]});r.cyl(IRON,.12,.08,.02,.12,0,{seg:20,bevel:.02});r.box(['powder',{color:'#2a201a'}],.34,.15,.04,-.22,.02,.375,{r:.012});r.box(['powder',{color:'#2a201a'}],.04,.15,.34,-.4,.02,.2,{r:.012,rot:[0,-.219,0]})}
   const u=s.part('spcSetup',3.75,0,0);card(u,'SETUP SHEET',['Set up on Monday','No change since then']);const v=u.at(0,0,.95);v.box(['steel',{color:'#6d7780'}],2.4,.3,1.1,0,.15,0,{r:.04});v.box('stainless',.35,.75,.9,-.85,.6,0,{r:.04});v.cyl('steel',.13,1.5,-.2,.68,0,{axis:'x',seg:24,bevel:.02});v.cyl(IRON,.27,.2,-.45,.68,0,{axis:'x',seg:6,bevel:.02});v.cyl('chrome',.19,.1,.58,.68,0,{axis:'x',seg:28,bevel:.02})}

  { // four cards in a chain of whys
   const s=st('whysSet',.6,0,0);s.box(['wood',{color:'#b98f5b',axis:'x'}],9.6,5.9,.14,0,3.15,-.45,{r:.03});for(const x of [-3,3]){s.box(IRON,.25,.5,.25,x,.25,-.5,{r:.03});s.box(IRON,.5,.1,1.7,x,.05,-.4,{r:.03})}
   s.print(Rig.print(1880,200,(g,w,h)=>{g.fillStyle=BLUE;g.fillRect(0,0,w,h);text(g,'The spacers get longer. Why?',w/2,h/2+4,96,'#fff',{a:'center',w:800})}),9.4,1,0,5.45,-.37);
   [['spcWhyCount','It cut 1,480 parts. The plan says 1,000',-2.35,3.75],['spcWhyDesk','The count is kept on paper in the office',2.35,3.75],['spcWhyWorn','The facing insert is worn',-2.35,1.55],['spcWhySeen','Nobody at the machine saw the count',2.35,1.55]].forEach(([n,t,x,y])=>{const p=s.part(n,x,y,-.3);p.box(['paper',{color:PAPER}],4.4,1.95,.09,0,0,0,{r:.04});p.box(['gloss',{color:'#d9822b'}],4.4,.1,.1,0,.92,.002,{r:.02});p.print(Rig.print(880,370,(g,w,h)=>{g.clearRect(0,0,w,h);wrap(g,t,w/2,h/2+8,74,w-70,INK,{a:'center'})},{transparent:true}),4.35,1.83,0,-.03,.05)})}
 },{scale:1});
 H.attach=rig=>rig.world.attach(H.hold);
 H.lamp=n=>{lampM.forEach((m,i)=>m.emissiveIntensity=i===n?1.6:.04);shade()};
 /** The line has run up to check n. */
 H.run=(n,hot)=>{H.n=n;H.show({mode:'chart',n,ucl:UCL,hot});H.read(DAY[n-1][4]);H.chuck.rotation.x=n*1.1;shade()};
 H.spots=()=>({one:H.bins[0],two:H.bins[1],three:H.bins[2]});
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.bench.visible=name!=='cell';for(const q of H.front)q.visible=!o.wall;H.hold.visible=name==='boxes';H.hold.rotation.set(-.35,0,0);H.hold.scale.setScalar(1);H.hold.position.set(4.9,y1+.36,2.55);H.stopKey.position.z=.19;H.chuck.rotation.x=0;H.card(o.t||'Range',o.v);H.read(DAY[(o.n||1)-1][4]);H.panel.set({});H.lamp(2);H.show({mode:'chart',n:0,ucl:UCL,...o});for(const k in H.signs)H.signs[k].set({});shade()};
 H.UCL=UCL;return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 spcScreen:['Big screen','The average of each check on top, the range below.'],spcGage:['Bench gage','The spacer stands on the anvil, and the tip touches its top.'],spcTray:['Five spacers','Made one after the other.'],spcP1:['First spacer','.502 inch.'],spcP2:['Second spacer','.499 inch.'],spcP3:['Third spacer','.503 inch.'],spcP4:['Fourth spacer','.500 inch.'],spcCard:['Your note','The five readings and what you work out.'],
 spcRow:['Five in a row','The last five parts from the chute.'],spcHours:['One from each hour','Five parts from five different hours.'],spcNice:['The best five','Picked by their looks.'],
 spcDrawing:['The drawing','What the customer needs: .500 plus or minus .010.'],spcChart:['The control chart','How the averages of this machine behave.'],spcOne:['One spacer','It measures .506 inch.'],
 spcSignA:['Chart A',''],spcSignB:['Chart B',''],spcSignC:['Chart C',''],spcSignD:['Chart D',''],
 spcLathe:['Lathe','It turns, drills and cuts off one spacer after the other.'],spcFeeder:['Bar feeder','It pushes the steel bar into the lathe.'],spcChute:['Chute','Finished spacers slide into the box.'],spcStop:['Cycle stop','The lathe finishes its part and stands still.'],spcEstop:['Emergency stop','For danger to people.'],spcOffset:['Length offset','It moves the cut and changes the length.'],
 spcBox1:['Box 11:00 to 11:30','60 spacers.'],spcBox2:['Box 11:30 to 12:00','60 spacers.'],spcBox3:['Box 12:00 to 12:30','60 spacers.'],spcHold:['Hold tag','Nobody may use or ship what carries it.'],
 spcBar:['Bar stock','Lot 2207, all week.'],spcInsert:['Facing insert','The small cutting tip that sets the length.'],spcSetup:['Setup','Done on Monday.'],
 spcWhyWorn:['The insert is worn',''],spcWhyCount:['It cut more parts than planned',''],spcWhySeen:['Nobody at the machine saw the count',''],spcWhyDesk:['The count is on paper in the office','']});
})();
