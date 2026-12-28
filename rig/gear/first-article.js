/* The first article desk: the bracket, its ballooned drawing, the report, the certificates and the stamp of the lesson "First article inspection".
   Rig.Gear['first-article']() gives back {group, scene(name,how)} and the moving pieces. The caliper, the micrometer and the dial come from rig/gear/measuring.js.
   Every size of the bracket, every reading, heat number and certificate belongs to this training only: see BRACKET.
   Stations, one at a time on the bench: parts, print, tools, width, write, certs, form, steps, change, shelf, sign.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{MAT,TOP,text,live,bench,stations,titleBlock}=Rig.Kit,{mic,caliper,dial,card,word}=Rig.Measuring;
/** This training part, H5-320. Number, what the drawing asks, what was found, with what. */
const BRACKET={width:1.998,rows:[
 ['1','Length  4.000 ± .010','4.003','Caliper'],['2','Width  2.000 ± .010','1.998','Caliper'],['3','Base  .250 ± .005','.2513','Micrometer'],['4','Height  .750 ± .010','.747','Caliper'],
 ['5','Bore  Ø .5000 +.0010 −.0000','.5004','Bore gauge'],['6','Holes  2X Ø .257 ± .003','.2580 / .2575','Pin gauges'],['7','Hole spacing  3.000 ± .005','3.008','Height gauge'],['8','Corners  4X R .25 ± .03','PASS','Radius gauge'],
 ['9','Material  6061-T6 plate','PASS, see Form 2','Certificate'],['10','Anodize, clear','PASS, see Form 2','Certificate']]};
Rig.FirstArticle={BRACKET};
const ALU=['aluminum',{color:'#d3d8dc',rough:.3}],DARK=['steel',{color:'#6d7780',rough:.42}],PAPER='#f6f4ea',INK='#16212b',RED='#b5161c',BLUE='#1f5f8f',flat=[-PI/2,0,0];

/** The bracket, in inches, lying on its base: 4 long along x, 2 wide along z, a boss with a bore in the middle. */
function bracket(k,o={}){
 const m=o.mat||ALU,b=k.at(0,.125,0,flat);b.plate(m,[[-2,-1,.25],[2,-1,.25],[2,1,.25],[-2,1,.25]],.25,0,0,0,{holes:[[-1.5,0,.13],[1.5,0,.13],[0,0,.25]],bevel:.015});
 k.sleeve(m,.55,.5,.3,0,.5,0,{seg:64,bevel:.02});
 if(o.rough)for(let i=0;i<9;i++)k.box(['aluminum',{color:'#9aa1a6',rough:.7}],.03,.006,1.5,-1.35+i*.33,.253,0,{r:.002,rot:[0,.5,0]});return k}
/** A sheet that stands up on the bench. draw gets a canvas of w x h times 200. */
const sheet=(k,w,h,draw,o={})=>{k.box(['paper',{color:PAPER}],w,h,.05,0,h/2,0,{r:.012});k.print(Rig.print(Math.round(w*(o.res||200)),Math.round(h*(o.res||200)),(g,W,H)=>{g.fillStyle=o.bg||PAPER;g.fillRect(0,0,W,H);draw(g,W,H)}),w-.05,h-.05,0,h/2,.028);if(o.foot!==false)k.box(DARK,Math.min(1.3,w*.5),.09,.7,0,.035,0,{r:.03});return k};
const wrap=(g,s,x,y,px,max,c,o)=>{g.font=`${o?.w||700} ${px}px Inter,Arial,sans-serif`;let l='';for(const w of s.split(' ')){if(g.measureText(l+' '+w).width>max&&l){text(g,l,x,y,px,c,o);y+=px*1.24;l=w}else l=l?l+' '+w:w}text(g,l,x,y,px,c,o);return y+px*1.24};
const line=(g,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},arrow=(g,x,y,a,s=16)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(a-.3)*s,y-Math.sin(a-.3)*s);g.lineTo(x-Math.cos(a+.3)*s,y-Math.sin(a+.3)*s);g.fill()};
const dim=(g,x1,y1,x2,y2,s,px=34)=>{line(g,x1,y1,x2,y2);const a=Math.atan2(y2-y1,x2-x1);arrow(g,x2,y2,a);arrow(g,x1,y1,a+PI);g.font=`700 ${px}px Inter,Arial,sans-serif`;const w=g.measureText(s).width+18,mx=(x1+x2)/2,my=(y1+y2)/2;g.fillStyle=PAPER;g.fillRect(mx-w/2,my-px*.65,w,px*1.3);text(g,s,mx,my,px,INK,{a:'center'});g.fillStyle=INK};

/* The drawing: 1900 x 1120, and where each balloon stands on it */
const DW=1900,DH=1120,BALL={1:[640,890],2:[118,470],3:[1778,425],4:[1130,536],5:[905,175],6:[1385,350],7:[640,155],8:[250,215],9:[1130,700],10:[1130,772]};
function drawing(g){
 g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=4;g.strokeRect(24,24,DW-48,DH-48);const S=190,cx=640,cy=500,R=S*.25,x0=cx-2*S,x1=cx+2*S,y0=cy-S,y1=cy+S;
 g.lineWidth=6;g.beginPath();g.roundRect(x0,y0,4*S,2*S,R);g.stroke();for(const [x,r] of [[cx-1.5*S,.1285*S],[cx+1.5*S,.1285*S],[cx,.25*S],[cx,.55*S]]){g.beginPath();g.arc(x,cy,r,0,7);g.stroke()}
 g.lineWidth=2;g.setLineDash([24,8,6,8]);line(g,x0-40,cy,x1+40,cy);for(const x of [cx-1.5*S,cx,cx+1.5*S])line(g,x,cy-90-(x===cx?50:0),x,cy+90+(x===cx?50:0));g.setLineDash([]);
 g.lineWidth=3;line(g,x0,y1+14,x0,850);line(g,x1,y1+14,x1,850);dim(g,x0,832,x1,832,'4.000 ± .010');line(g,x0-14,y0,190,y0);line(g,x0-14,y1,190,y1);g.save();g.translate(205,cy);g.rotate(-PI/2);dim(g,-S,0,S,0,'2.000 ± .010');g.restore();
 line(g,cx-1.5*S,cy-100,cx-1.5*S,195);line(g,cx+1.5*S,cy-100,cx+1.5*S,195);dim(g,cx-1.5*S,215,cx+1.5*S,215,'3.000 ± .005');
 line(g,cx+.18*S,cy-.18*S,850,250,880,250);arrow(g,cx+.18*S,cy-.18*S,2.2);text(g,'Ø .5000',890,238,34);text(g,'+.0010 / −.0000',890,278,30);line(g,cx+1.59*S,cy-.09*S,1010,350,1040,350);arrow(g,cx+1.59*S,cy-.09*S,2.2);text(g,'2X Ø .257 ± .003',1050,350,34);line(g,x0+14,y0+14,300,250);text(g,'4X R .25 ± .03',118,140,32);line(g,300,250,300,165);
 // side view
 const sx=1560,sy=560;g.lineWidth=6;g.strokeRect(sx-S,sy,2*S,.25*S);g.strokeRect(sx-.55*S,sy-.5*S,1.1*S,.5*S);g.lineWidth=3;line(g,sx+S+10,sy,1800,sy);line(g,sx+S+10,sy+.25*S,1800,sy+.25*S);line(g,1778,sy-50,1778,sy);arrow(g,1778,sy,PI/2);line(g,1778,sy+100,1778,sy+.25*S);arrow(g,1778,sy+.25*S,-PI/2);text(g,'.250 ± .005',1770,sy-72,32,INK,{a:'center'});
 line(g,sx-.55*S-10,sy-.5*S,1340,sy-.5*S);line(g,sx-S-10,sy+.25*S,1340,sy+.25*S);line(g,1358,sy-.5*S,1358,sy+.25*S);arrow(g,1358,sy-.5*S,-PI/2);arrow(g,1358,sy+.25*S,PI/2);text(g,'.750 ± .010',1343,sy-24,30,INK,{a:'right'});
 text(g,'NOTES',1100,640,36,INK,{w:800});text(g,'1. MATERIAL: 6061-T6 ALUMINUM PLATE',1175,700,33);text(g,'2. FINISH: ANODIZE, CLEAR',1175,772,33);text(g,'INCHES. REMOVE ALL BURRS.',1100,838,30);
 titleBlock(g,DW-24,DH-24,760,200,{title:'MOUNTING BRACKET',no:'H5-320',rev:'B',line:3})}

G['first-article']=()=>{
 const S={},H={S};
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // three brackets. Only one comes from the real run
   const s=st('partsSet',.4,0,0);[['fromHand','PROTOTYPE',['Cut by hand','to try the shape'],{rough:true}],['fromRun','PRODUCTION RUN',['Program H5-320 rev B','Real fixture, real plate'],{}],['fromWax','SETUP PIECE',['Plastic block','to test the program'],{mat:['plastic',{color:'#e9e2c8',rough:.5}]}]].forEach(([n,t,l,o],i)=>{const p=s.part(n,(i-1)*3.1,0,.3);p.box(['plastic',{color:'#28323a'}],2.9,.1,2,0,.05,0,{r:.04});const b=p.at(0,.1,0,[0,.25,0]);b.group.scale.setScalar(.62);bracket(b,o);
    const c=p.at(0,0,-1.25,[-.12,0,0]);sheet(c,2.75,1.55,(g,w,h)=>{text(g,t,w/2,70,50,i===1?BLUE:INK,{a:'center',w:800});l.forEach((q,j)=>text(g,q,w/2,165+j*62,42,'#3c4a54',{a:'center'}))})})}

  { // the drawing on a board, with a balloon at every requirement
   const s=st('printSet',.5,0,-.6),W=9.4,Hh=W*DH/DW,Y=.55;const bd=s.part('drawing');bd.box(['wood',{color:'#b98f5b',axis:'x'}],W+.3,Hh+.3,.14,0,Y+Hh/2,-.1,{r:.03});bd.box(['paper',{color:PAPER}],W,Hh,.03,0,Y+Hh/2,-.01,{r:.005});bd.print(Rig.print(DW,DH,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);drawing(g)}),W,Hh,0,Y+Hh/2,.008);for(const x of [-3.4,3.4]){bd.box(DARK,.22,Y+.4,.3,x,(Y+.4)/2,-.2,{r:.03});bd.box(DARK,.4,.1,1.8,x,.05,-.1,{r:.03})}
   const px=(x,y)=>[(x/DW-.5)*W,Y+Hh*(1-y/DH)];H.ballAt=n=>{const [x,y]=px(...BALL[n]);return V(.5+x,TOP+.04+y,-.6+.06)};
   const ball=(q,n)=>{q.cyl(['gloss',{color:'#c9252b'}],.2,.045,0,0,0,{axis:'z',bevel:.012,seg:40});q.cyl(['paper',{color:'#fffdf6'}],.165,.02,0,0,.018,{axis:'z',bevel:.003,seg:40});q.print(word(String(n),{px:n>9?80:92,c:'#b5161c'}),.27,.27,0,0,.032)};
   H.balls={};for(let n=1;n<=9;n++){const [x,y]=px(...BALL[n]),q=s.part('bal'+n,x,y,.03);ball(q,n);H.balls[n]=q.group}const [x,y]=px(...BALL[10]),q=s.part('bal10',x,y,.03);q.group.userData.keep=true;ball(q,10);H.balls[10]=q.group;
   const l=s.part('looseBall');l.group.userData.keep=true;ball(l,10);l.group.scale.setScalar(1.25);H.loose=l.group;H.noteSpot=()=>H.ballAt(10);H.otherSpot=()=>{const [x,y]=px(1130,960);return V(.5+x,TOP+.04+y,-.54)};H.viewSpot=()=>{const [x,y]=px(1560,470);return V(.5+x,TOP+.04+y,-.54)}}

  { // tools for the bore
   const s=st('toolsSet',.3,0,0);const b=s.part('bracketOnMat',-2.6,0,1.05);const bb=b.at(0,0,0,[0,.2,0]);bb.group.scale.setScalar(.85);bracket(bb);
   const c=s.part('toolCaliper',.1,.12,.9);const cc=c.at(0,0,0,flat);cc.group.scale.setScalar(.62);caliper(cc,{plain:true}).set(.6);
   const m=s.part('toolMic',-3.7,.25,-1);const mm=m.at(0,0,0,flat);mm.group.scale.setScalar(.74);mic(mm,{plain:true}).set(.4);
   const g=s.part('toolBore',3.9,.32,-1.1,[0,0,PI/2]);const q=g.at(0,0,0,[0,PI/2,0]);q.cyl('stainless',.14,.3,0,.0,0,{bevel:.03});q.cyl(DARK,.1,.8,0,.55,0,{bevel:.02});q.cyl(['plastic',{color:'#1d2327'}],.17,1.1,0,1.45,0,{bevel:.04});q.cyl('stainless',.08,.3,0,2.1,0);q.cyl(['steel',{color:'#8b949b'}],.07,.62,0,-.02,0,{axis:'x',bevel:.03});dial(q.at(0,2.75,.05,[0,0,-PI/2]),.6,{n:100,label:i=>String(i>50?100-i:i),words:['.0001 in.'],wpx:58,px:80})(.04);
   const r=s.part('toolRule',.3,.04,2.15);r.box('stainless',7,.04,.6,0,0,0,{r:.01});r.print(Rig.print(2100,180,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<=192;i++){const x=20+i*10.7,l=i%32===0?90:i%16===0?70:i%4===0?48:30;g.fillStyle=INK;g.fillRect(x-1,h-l,2.5,l);if(i%32===0)text(g,String(i/32),x+8,52,56,INK,{w:800})}},{transparent:true}),7,.6,0,.022,0,flat);
   const w=s.part('boreNote',-.1,0,-2.1);sheet(w,3.6,1.35,(g,W,h)=>{g.fillStyle='#c9252b';g.beginPath();g.arc(88,h/2,58,0,7);g.fill();g.fillStyle='#fffdf6';g.beginPath();g.arc(88,h/2,48,0,7);g.fill();text(g,'5',88,h/2+4,64,RED,{a:'center',w:800});text(g,'Bore  Ø .5000',175,88,68,INK,{w:800});text(g,'+.0010  −.0000',175,184,68,RED,{w:800})})}

  { // the caliper across the width
   const s=st('widthSet',-2.6,2.45,0),U=1.3,c=s.part('widthCaliper');c.group.scale.setScalar(U);H.cal=caliper(c.at());H.cal.set(BRACKET.width);
   const b=s.part('widthPart',U,-1.28*U,-.6);const q=b.at(0,-.125*U,0,[0,PI/2,0]);q.group.scale.setScalar(U*.999);bracket(q);s.box(DARK,1.6,.75,1.8,U,-2.07,-.6,{r:.05});for(const x of [4.6,8])  s.box(DARK,.18,2.2,.3,x,-1.38,-.4,{r:.03});for(const x of [4.6,8]){s.box(DARK,.9,.1,1.3,x,-2.43,-.3,{r:.03})}
   const f=live(1000,300,(g,w,h,q)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);g.fillStyle='#dfe8ec';g.fillRect(0,0,w,74);['NO.','REQUIREMENT','RESULT'].forEach((t,i)=>text(g,t,[30,150,680][i],40,34,'#3c4a54',{w:800}));text(g,'2',40,150,70,RED,{w:800});text(g,'2.000 ± .010',150,150,66);text(g,q.v===undefined?'':q.v.toFixed(3),680,150,92,BLUE,{w:800});text(g,'Bracket H5-320, width. Designed by J. A. Orcutt',30,258,30,'#5b6770')});
   const p=s.part('widthRow',6.1,-1.55,.9,[-.25,0,0]);p.box(['paper',{color:PAPER}],3.7,1.12,.05,0,0,0,{r:.012});p.print(f.m,3.64,1.08,0,0,.028);p.box(DARK,1.2,.35,.1,0,-.7,-.06,{r:.02});H.write=v=>{H.wrote=v;f.set({v})}}

  { // three ways to write one result
   const s=st('writeSet',.5,0,0);s.box(['wood',{color:'#b98f5b',axis:'x'}],8.9,4.7,.14,0,2.6,-.5,{r:.03});s.box(DARK,7,.12,1.4,0,.06,-.5,{r:.03});for(const x of [-3,3])s.box(DARK,.25,.6,.2,x,.3,-.5,{r:.03});s.print(Rig.print(1700,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'NO. 1    Length  4.000 ± .010',w/2,h/2+4,84,'#1d2a33',{a:'center',w:800})},{transparent:true}),8.5,.75,0,4.45,-.42);
   [['lineOk','OK'],['lineNumber','4.003'],['lineCopy','4.000, as drawn']].forEach(([n,t],i)=>{const p=s.part(n,0,3.45-i*1.22,-.36);p.box(['paper',{color:PAPER}],8.3,1.05,.08,0,0,0,{r:.03});p.print(Rig.print(1660,210,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);text(g,'RESULT '+'ABC'[i],40,h/2,48,'#5b6770',{w:800});g.strokeStyle='#b8b39f';g.lineWidth=4;line(g,360,172,1600,172);text(g,t,390,h/2+4,120,BLUE,{w:800})}),8.2,1,0,0,.043)})}

  { // the plate and three certificates
   const s=st('certsSet',.4,0,0),pl=s.part('rawPlate',0,0,1.3);const q=pl.at(0,.2,0,[-PI/2+.0,0,0]);q.box(ALU,7.4,1.9,.3,0,0,0,{r:.02});q.print(Rig.print(1850,470,(g,w,h)=>{g.clearRect(0,0,w,h);for(const y of [130,340])text(g,'6061-T6   .750 PLATE   HEAT 48213',w/2,y,86,'#27409a',{a:'center',w:800})},{transparent:true}),7.3,1.85,0,0,.153);
   [['certA','A','6061-T6','48231'],['certB','B','6061-T6','48213'],['certC','C','6061-T4','48213']].forEach(([n,l,a,h],i)=>{const p=s.part(n,(i-1)*2.95,0,-.6);sheet(p,2.7,3.5,(g,w,H2)=>{g.fillStyle=BLUE;g.fillRect(0,0,w,86);text(g,'MATERIAL CERTIFICATE',w/2,46,39,'#fff',{a:'center',w:800});const row=(y,x,v,c)=>{text(g,x,28,y,30,'#5b6770');text(g,v,28,y+50,52,c||INK,{w:800});g.fillStyle='#d5d0be';g.fillRect(28,y+84,w-56,2)};row(135,'Alloy and temper',a);row(262,'Heat number',h);row(389,'Quantity','2 plates, .750 in.');text(g,'Signed for the mill',28,535,30,'#5b6770');g.strokeStyle='#27409a';g.lineWidth=5;g.beginPath();g.moveTo(290,560);g.bezierCurveTo(330,480,350,600,390,530);g.bezierCurveTo(410,500,430,580,480,535);g.stroke();text(g,'Designed by J. A. Orcutt',28,655,24,'#5b6770');text(g,l,w-52,H2-58,84,'#c3ccd2',{a:'center',w:800})})})}

  { // the report, ten rows
   const s=st('formSet',.6,0,-.5),W=9.2,rh=.47,y0=5.35;s.box(['wood',{color:'#b98f5b',axis:'x'}],W+.3,5.95,.14,0,3.05,-.1,{r:.03});for(const x of [-3.4,3.4]){s.box(DARK,.22,.6,.3,x,.3,-.2,{r:.03});s.box(DARK,.4,.1,1.8,x,.05,-.1,{r:.03})}
   s.part('formHead',0,5.6,0).print(Rig.print(1840,180,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);text(g,'FIRST ARTICLE REPORT, CHARACTERISTICS',24,40,42,INK,{w:800});text(g,'Bracket H5-320 rev B.  Designed by J. A. Orcutt',1816,42,30,'#5b6770',{a:'right'});g.fillStyle='#dfe8ec';g.fillRect(0,86,w,94);['NO.','REQUIREMENT','RESULT','TOOL'].forEach((t,i)=>text(g,t,[24,140,910,1430][i],134,40,'#3c4a54',{w:800}))}),W,.72,0,0,.0);
   H.rows={};BRACKET.rows.forEach(([n,a,b,c],i)=>{const p=s.part('row'+n,0,4.99-i*rh,0);p.box(['paper',{color:PAPER}],W,rh-.03,.04,0,0,-.02,{r:.008});const f=live(1840,88,(g,w,h,q)=>{g.fillStyle=q.bad?'#fbdcd8':i%2?'#efede0':PAPER;g.fillRect(0,0,w,h);text(g,n,40,h/2,46,RED,{w:800});text(g,a,140,h/2,46);text(g,b+(q.more||''),910,h/2,b.length>9?42:52,q.bad?RED:BLUE,{w:800});text(g,q.tool||c,1430,h/2,42,q.tool?RED:'#3c4a54',{w:q.tool?800:700})});p.print(f.m,W-.04,rh-.05,0,0,.003);H.rows[n]=f})}

  const four=(s,list,w,h,px)=>list.forEach(([n,t,x,y],i)=>{const p=s.part(n,x,y,-.3);p.box(['paper',{color:PAPER}],w,h,.09,0,0,0,{r:.04});p.box(['gloss',{color:'#c9252b'}],w,.1,.1,0,h/2-.07,.002,{r:.02});p.print(Rig.print(Math.round(w*220),Math.round(h*200),(g,W,H2)=>{g.clearRect(0,0,W,H2);const m=g.font;g.font=`700 ${px}px Inter,Arial,sans-serif`;let n2=1,l='';for(const q of t.split(' ')){if(g.measureText(l+' '+q).width>W-70&&l){n2++;l=q}else l=l?l+' '+q:q}wrap(g,t,W/2,H2/2+14-(n2-1)*px*.62,px,W-70,INK,{a:'center'})},{transparent:true}),w-.04,h-.04,0,-.02,.05)});
  { // four cards: what happens after a bad result
   const s=st('stepsSet',.6,0,0);s.box(['wood',{color:'#b98f5b',axis:'x'}],9.4,4.9,.14,0,2.75,-.45,{r:.03});for(const x of [-3,3]){s.box(DARK,.25,.5,.25,x,.25,-.5,{r:.03});s.box(DARK,.5,.1,1.7,x,.05,-.4,{r:.03})}
   four(s,[['doFix','Find the cause and correct the program',-2.3,3.95],['doTag','Tag the part and put it on hold',2.3,3.95],['doAgain','Inspect that spacing on the next part, as a partial first article',-2.3,1.6],['doReport','Write the bad number and the report number on the form',2.3,1.6]],4.3,2.05,62)}
  { // three changes, one of them needs a new first article
   const s=st('changeSet',.6,0,0);s.box(['wood',{color:'#b98f5b',axis:'x'}],9.6,3.5,.14,0,2.25,-.45,{r:.03});for(const x of [-3,3]){s.box(DARK,.25,.6,.25,x,.3,-.5,{r:.03});s.box(DARK,.5,.1,1.7,x,.05,-.4,{r:.03})}
   four(s,[['chgTool','The same type of cutter, but a new one',-3.1,2.3],['chgWords','The work instruction is typed again. Nothing is done differently',0,2.3],['chgPlace','The machine moves to another building',3.1,2.3]],2.9,2.75,56)}

  { // a fixture that has been waiting
   const s=st('shelfSet',.6,0,0),f=s.part('oldFixture',-1.9,0,.2);f.box(['castIron',{color:'#4b545b'}],3.6,.5,2.4,0,.25,0,{r:.06});const b=f.at(0,.62,0);b.box(DARK,3,.24,1.7,0,0,0,{r:.03});const q=b.at(0,.12,0);q.group.scale.setScalar(.72);bracket(q);for(const x of [-1.62,1.62]){b.box(['steel',{color:'#8b949b'}],.55,.16,.4,x*.9,.42,.0,{r:.03});b.cyl(DARK,.1,.6,x,.3,0,{bevel:.02});b.cyl('steel',.17,.14,x,.62,0,{seg:6,bevel:.02})}
   H.dust=[];const dm=new T.MeshStandardMaterial({color:'#a89f8c',transparent:true,opacity:0,roughness:1,depthWrite:false});H.dustMat=dm;const d=f.at(0,0,0);d.group.userData.keep=true;for(const [w,dd,y] of [[3.5,2.3,.512],[2.9,1.6,.745]]){const m=new T.Mesh(new T.PlaneGeometry(w,dd),dm);m.rotation.x=-PI/2;m.position.y=y;d.group.add(m)}
   const face=live(900,620,(g,w,h,q)=>{g.fillStyle='#fbfaf2';g.fillRect(0,0,w,h);g.fillStyle='#c9252b';g.fillRect(0,0,w,130);text(g,'SINCE THE LAST RUN',w/2,70,62,'#fff',{a:'center',w:800});text(g,String(q.v??0),w/2,300,230,INK,{a:'center',w:800});text(g,(q.v===1?'MONTH':'MONTHS'),w/2,475,74,'#3c4a54',{a:'center',w:800});text(g,'Designed by J. A. Orcutt',w/2,580,32,'#5b6770',{a:'center'})});
   const c=s.part('lapse',2.2,0,-.2,[-.08,0,0]);c.box(['paper',{color:'#fbfaf2'}],3.3,2.3,.12,0,1.5,0,{r:.03});c.print(face.m,3.2,2.2,0,1.5,.063);c.box(DARK,1.8,.4,.5,0,.2,0,{r:.04});for(const x of [-1,-.5,0,.5,1])c.ring('chrome',.09,.02,x,2.65,0,{axis:'x',thin:8,seg:20});
   H.months=v=>{H.gap=v;face.set({v});dm.opacity=clamp(v/36,0,1)*.62;Rig.current?.rig.wake(200)}}

  { // the last page, with three boxes
   const s=st('signSet',.5,0,0),W=8.6,D=3.9,p=s.part('signPage',0,.09,.1);p.box(['plastic',{color:'#5d3d22'}],W+.4,.12,D+.4,0,-.03,0,{r:.05});p.box(['paper',{color:PAPER}],W,.03,D,0,.045,0,{r:.01});
   const f=live(1720,780,(g,w,h,q)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);text(g,'FIRST ARTICLE REPORT, H5-320 REV B',40,56,50,INK,{w:800});text(g,'10 of 10 characteristics recorded.  7: report NCR-0117, corrected and inspected again.',40,130,36,'#3c4a54');text(g,'Designed by J. A. Orcutt',w-40,56,30,'#5b6770',{a:'right'});[['MEASURED BY','The person who did the inspection'],['REVIEWED BY','A second person'],['CUSTOMER','When the contract asks for it']].forEach(([a,b],i)=>{const x=40+i*560;g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(x,210,520,490);text(g,a,x+24,256,44,INK,{w:800});text(g,b,x+24,664,30,'#5b6770');const t=(q.s||[])[i];if(t){g.save();g.translate(x+260,450);g.rotate(-.09);g.strokeStyle=t[1];g.lineWidth=9;g.beginPath();g.arc(0,0,118,0,7);g.stroke();text(g,'QA',0,-34,58,t[1],{a:'center',w:800});text(g,t[0],0,38,76,t[1],{a:'center',w:800});g.restore()}})});
   p.print(f.m,W-.04,D-.04,0,.062,0,flat);H.stamps=s=>f.set({s});
   const t=s.part('myStamp');t.group.userData.keep=true;t.lathe(['wood',{color:'#7a3d1c'}],[[0,1.35],[.2,1.3,.1],[.24,1.05,.1],[.13,.7,.1],[.2,.36,.06],[.34,.28,.04],[.34,.1,.02],[0,.1]],0,0,0,{seg:40});t.cyl(['rubber',{color:'#8e2a2e'}],.32,.1,0,.05,0,{bevel:.01});H.stamp=t.group;H.boxAt=i=>V(.5-W/2+(300+i*560)/1720*W,TOP+.04+.17,.1-D/2+450/780*D)}
 },{scale:1});

 H.attach=rig=>{for(const o of [H.loose,H.stamp])rig.world.attach(o)};
 /** Bring one station out and put the rest away. how: what a step wants different from the way the station usually stands. */
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.at=name;
  H.balls[10].visible=!o.loose;H.loose.visible=!!o.loose;if(o.loose)H.loose.position.set(3.1,TOP+.5,1.5);
  H.write(o.wrote);for(const n in H.rows)H.rows[n].set({});if(o.bad)H.rows[7].set(o.bad);
  H.months(o.months??0);H.stamps(o.stamps||[]);H.stamp.visible=!!o.stamp;if(o.stamp)H.stamp.position.set(4.6,TOP+.09,2.55);Rig.current?.rig.shade();return H};
 H.scene('parts');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 fromHand:['Prototype','Cut by hand to try the shape.'],fromRun:['Part from the production run','Real program, real fixture, real plate.'],fromWax:['Setup piece','A plastic block that tests the program.'],
 drawing:['Drawing H5-320','What the bracket must be.'],bal1:['Balloon 1','Length.'],bal2:['Balloon 2','Width.'],bal3:['Balloon 3','Thickness of the base.'],bal4:['Balloon 4','Height.'],bal5:['Balloon 5','The bore.'],bal6:['Balloon 6','The two holes.'],bal7:['Balloon 7','The space between the holes.'],bal8:['Balloon 8','The corners.'],bal9:['Balloon 9','The material note.'],bal10:['Balloon 10','The anodize note.'],looseBall:['Balloon 10','Not placed yet.'],
 bracketOnMat:['Bracket H5-320','The first article.'],toolCaliper:['Dial caliper','It shows 0.001 inch.'],toolMic:['Outside micrometer','It shows 0.0001 inch, on the outside of a part.'],toolBore:['Dial bore gauge','It shows 0.0001 inch, inside a hole.'],toolRule:['Steel rule','Marked in 32nds of an inch.'],boreNote:['Requirement 5','The bore and its limits.'],
 widthCaliper:['Dial caliper','Inches and tenths on the beam, thousandths on the dial.'],widthPart:['Bracket H5-320','Held across its width.'],widthRow:['Report, line 2','Your number goes here.'],
 lineOk:['Result A','OK'],lineNumber:['Result B','4.003'],lineCopy:['Result C','4.000, as drawn'],
 rawPlate:['Raw plate','The mill prints alloy and heat number on it.'],certA:['Certificate A','Read the alloy, the temper and the heat.'],certB:['Certificate B','Read the alloy, the temper and the heat.'],certC:['Certificate C','Read the alloy, the temper and the heat.'],
 formHead:['Report','One line for each balloon.'],row1:['Line 1','Length.'],row2:['Line 2','Width.'],row3:['Line 3','Base.'],row4:['Line 4','Height.'],row5:['Line 5','Bore.'],row6:['Line 6','Holes.'],row7:['Line 7','Hole spacing.'],row8:['Line 8','Corners.'],row9:['Line 9','Material.'],row10:['Line 10','Anodize.'],
 doTag:['Tag and hold','So nobody ships it by mistake.'],doReport:['Write it down','The real number, and the number of the report.'],doFix:['Correct the cause','So the next part comes out right.'],doAgain:['Inspect again','Only what was wrong and what the fix touched.'],
 chgTool:['A new cutter of the same type','A small change.'],chgWords:['A retyped instruction','The work stays the same.'],chgPlace:['The machine moves','A new place for the work.'],
 oldFixture:['Fixture','It has been waiting since the last run.'],lapse:['Calendar','Months since the last run.'],signPage:['Last page of the report','Three boxes for three people.'],myStamp:['Your stamp','QA 17. It stands for your name.']});
})();
