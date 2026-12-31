/* The airframe inspection bay: papers and dates, a low-wing trainer with open panels, and close views of what an inspector looks for. For the lesson "The annual inspection".
   Rig.Gear['airframe-inspection']() gives back {group, scene(name,how)} and one small function for each thing that moves. Load rig/gear/kit.js first.

     annual  a record page and a calendar whose day can move         hours   a record page and an hour meter
     who     four mechanics' cards       papers  the four papers of the airplane       tags    three pieces of equipment, each with its last test
     plane   a low-wing trainer: covers on or off, dirty or clean, with wrinkles in one wing or not, and the tools for opening, looking and closing
     rivets  a painted skin with four marks                          mirror  a tail fitting and an inspection mirror
     ndt     a painted skin, a job card and four ways to test        belts   three seat belts
     rail    a seat rail with five holes and a plug gauge            strike  an elevator with three bonding straps
     final   a record page and a list for the owner

   It is a training airplane, not a copy of a real type. The nose points to +z of its own group, the left wing to +x.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{form,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
const alu=['aluminum',{color:'#c3c9cd',rough:.4}],grey=['powder',{color:'#7b8890'}],steel=['steel',{color:'#c3cbd1',rough:.24}],dark=['steel',{color:'#56606a',rough:.42}],panel=['powder',{color:'#22333f'}],frame=['aluminum',{color:'#aab3b9',rough:.4}],white=['gloss',{color:'#eef0ec'}],whiteD=['gloss',{color:'#eef0ec',side:T.DoubleSide}],red=['gloss',{color:'#b8322a'}],blue=['gloss',{color:'#2f6d92'}],black=['plastic',{color:'#1b2024'}],primer=['paint',{color:'#8fa05a',rough:.55}],rubber=['rubber',{color:'#17191b'}],orange=['powder',{color:'#e0661c'}],yel=['powder',{color:'#e2b521'}],hole=['paint',{color:'#080b0d'}];
const INK='#16212b',PEN='#1b3f8f',SOFT='#4d5b65',shade=()=>Rig.current?.rig.shade(),keep=p=>{p.group.userData.keep=true;return p},X90=[0,-PI/2,0];
/** A mark on a surface: only what is drawn can be seen. */
const decal=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.75,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})};
/** A part whose marks are drawn after the surface below them. */
const over=p=>({print:(...q)=>{const o=p.print(...q);o.renderOrder=4;return o}});
/** The same for a curved patch from skinOf, which would show it 3 times 2. */
const once=(w,h,draw)=>{const m=decal(w,h,draw);m.map.repeat.set(1/3,1/2);return m};
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.68),o.c||INK,{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const MONTHS=['January','February','March','April','May'],DAYS=[31,28,31,30,31],FIRST=[5,1,1,4,6];   // 2027 begins on a Friday
const scribble=(g,x,y,s=1)=>{g.strokeStyle=PEN;g.lineWidth=5;g.beginPath();for(let i=0;i<=60;i++){const X=x+i*5*s,Y=y+Math.sin(i*.9)*18*s*Math.exp(-i/50)+Math.sin(i*.37)*9*s;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()};
/** Day 1 is January 1, 2027. */
const dayOf=d=>{let m=0;d=Math.round(d);while(d>DAYS[m]){d-=DAYS[m];m++}return[m,d]};
Rig.Airins={F:{annual:90,due:2500,rail:.42,over:10},day:v=>{const [m,d]=dayOf(v);return MONTHS[m]+' '+d}};

G['airframe-inspection']=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  bench(part).group.userData.keep=true;const station=stations(part,S);
  /** An upright board on feet. */
  const stand=(s,w,h,words)=>{const p=s.part('afiBoard');p.box(panel,w,h,.12,0,h/2+.1,-.2,{r:.03});for(const y of [.15,h+.05])p.box(frame,w+.16,.12,.2,0,y,-.18,{r:.03});for(const x of [-1,1]){p.box(frame,.12,h,.2,x*(w/2+.02),h/2+.1,-.18,{r:.03});p.box(frame,.4,.1,1.9,x*w*.36,.05,-.2,{r:.03});p.box(frame,.12,1.4,.12,x*w*.36,.7,-.66,{r:.03,rot:[.4,0,0]})}label(p,words,Math.min(w-.3,7.4),.26,0,h-.12,-.13,{bg:'#22333f',c:'#dfe9ee',k:.62})};
  /** A sheet of paper or a card with something on it. */
  const sheet=(s,n,w,h,x,y,m,o={})=>{const p=s.part(n,x,y,o.z??0);p.box(['paper',{color:'#fbfaf4'}],w,h,.03,0,0,-.05,{r:.01});p.print(m,w-.06,h-.06,0,0,-.03);for(const q of [-1,1])p.box(dark,.22,.1,.1,q*w*.3,h/2-.02,-.02,{r:.02});return p};
  const card=(w,h,draw)=>Rig.print(w,h,(g,W,Hh)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,W,Hh);draw(g,W,Hh)});
  const today=(s,x,y)=>{const p=s.part('afiToday',x,y,.03);p.box(red,2.9,.52,.06,0,0,-.05,{r:.03});label(p,'TODAY: 12-08-2026',2.76,.42,0,0,-.01,{bg:'#b8322a',c:'#ffffff',k:.72})};

  { /* ---------- the annual: record page and calendar ---------- */
   const s=station('annualSet',.6,0,0);stand(s,8.0,5.0,'AIRPLANE H5-T, TRAINING AIRPLANE     Designed by J. A. Orcutt');
   sheet(s,'afiRecA',3.6,3.7,-2.0,2.45,card(900,925,(g,w)=>{text(g,'AIRPLANE LOG',40,66,62,INK,{w:800});g.fillStyle='#7f8c95';g.fillRect(40,112,w-80,4);text(g,'Date',40,186,56,SOFT);text(g,'03-10-2026',340,188,94,PEN);text(g,'Total time',40,296,56,SOFT);text(g,'2,204.0 h',340,298,94,PEN);text(g,'Inspection',40,406,56,SOFT);text(g,'ANNUAL',340,408,94,PEN);['Checklist of the maker used.','Found airworthy.'].forEach((t,i)=>text(g,t,40,520+i*76,62,PEN,{w:600}));scribble(g,60,712,1.3);text(g,'Mechanic, A&P, IA',40,806,60,PEN,{w:600});text(g,'Practice page',40,884,34,SOFT,{w:600})}));
   H.cal=live(900,925,(g,w,h,q)=>{const [m,d]=dayOf(q.day||1);g.fillStyle='#fdfcf8';g.fillRect(0,0,w,h);g.fillStyle='#2f6d92';g.fillRect(0,0,w,150);text(g,MONTHS[m]+' 2027',w/2,80,82,'#fff',{a:'center',w:800});['S','M','T','W','T','F','S'].forEach((t,i)=>text(g,t,75+i*125,200,48,SOFT,{a:'center'}));for(let i=1;i<=DAYS[m];i++){const c=(i-1+FIRST[m])%7,r=Math.floor((i-1+FIRST[m])/7),x=75+c*125,y=282+r*118;if(i===d){g.fillStyle='#ffd257';g.beginPath();g.arc(x,y,55,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke()}text(g,String(i),x,y+3,58,INK,{a:'center',w:i===d?800:600})}});
   sheet(s,'afiCal',3.6,3.7,1.95,2.45,H.cal.m);
  }
  { /* ---------- the hours: record page and hour meter ---------- */
   const s=station('hoursSet',.6,0,0);stand(s,8.0,5.0,'AIRPLANE H5-T, FLIGHT SCHOOL     Designed by J. A. Orcutt');
   sheet(s,'afiRecH',3.9,3.7,-1.9,2.45,card(975,925,(g,w)=>{text(g,'100-HOUR INSPECTIONS',40,66,58,INK,{w:800});g.fillStyle='#7f8c95';g.fillRect(40,112,w-80,4);[['Done at','2,300.0 h',190],['Done at','2,406.5 h',400]].forEach(([a,b,y])=>{text(g,a,40,y,58,SOFT);text(g,b,330,y+2,104,PEN)});text(g,'On time.',40,286,66,PEN,{w:600});text(g,'6.5 hours late,',40,492,66,PEN,{w:600});text(g,'on the way to the shop.',40,568,66,PEN,{w:600});g.fillRect(40,630,w-80,4);text(g,'Next due at',40,720,58,SOFT);text(g,'Practice page',40,884,34,SOFT,{w:600})}));
   H.due=live(470,120,(g,w,h,q)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.strokeStyle=SOFT;g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);text(g,q.full?'2,500.0 h':'?',w/2,h/2+4,82,q.full?PEN:SOFT,{a:'center'})});s.part('afiRecH',-1.9,2.45).print(H.due.m,1.85,.472,.59,-.99,-.02);
   const p=s.part('afiMeter',2.15,2.45,.05);p.box(black,3.3,3.3,.34,0,0,-.1,{r:.2});p.ring('chrome',1.5,.07,0,0,.08,{axis:'z',seg:64});H.hrs=live(720,720,(g,w,h,q)=>{const c=w/2;g.fillStyle='#22282d';g.fillRect(0,0,w,h);g.fillStyle='#0b1116';g.beginPath();g.arc(c,c,c,0,7);g.fill();text(g,'AIRPLANE',c,150,48,'#cfe0e8',{a:'center'});text(g,'HOURS',c,212,48,'#cfe0e8',{a:'center'});const t=(q.v??2480).toFixed(1).replace('.',''),n=5,W=104;for(let i=0;i<n;i++){const x=c-n*W/2+i*W,l=i===n-1;g.fillStyle=l?'#f2f2ee':'#1c252c';g.fillRect(x+4,290,W-8,150);g.strokeStyle='#8a969e';g.lineWidth=3;g.strokeRect(x+4,290,W-8,150);text(g,t[i],x+W/2,370,116,l?'#b8322a':'#ffffff',{a:'center',w:800})}text(g,'red digit: tenths',c,520,42,'#cfe0e8',{a:'center',w:600})},{glow:.4});p.print(H.hrs.m,2.86,2.86,0,0,.09);
  }
  /** Four papers in two rows. */
  const four=(s,names,draws)=>names.forEach((n,i)=>sheet(s,n,3.55,2.3,i%2?1.88:-1.88,i<2?4.1:1.6,card(1065,690,draws[i])));
  const head=(g,w,t,c)=>{g.fillStyle=c;g.fillRect(0,0,w,120);text(g,t,40,64,t.length>22?56:64,'#fff',{w:800})};
  const rows=(g,L,y0=214,dy=138)=>L.forEach(([a,b],i)=>{text(g,a,36,y0+i*dy,62,SOFT);text(g,b,440,y0+i*dy+2,104,PEN)});
  { /* ---------- who may sign ---------- */
   const s=station('whoSet',.6,0,0);stand(s,8.0,5.7,'FOUR PEOPLE WANT TO SIGN     Practice cards     Designed by J. A. Orcutt');
   const L=[['A','Mechanic','Airframe','20 years at this airport'],['B','Private pilot','Owner of the airplane','500 flight hours'],['C','Mechanic','Airframe and Powerplant','Inspection authorization'],['D','Mechanic','Airframe and Powerplant','12 years at an airline']];
   four(s,L.map(q=>'afiWho'+q[0]),L.map(([n,a,b,c])=>(g,w)=>{head(g,w,'CARD '+n,'#4b6b7a');text(g,a,36,212,82,INK,{w:700});text(g,b,36,348,82,INK,{w:700});text(g,c,36,484,82,INK,{w:700});g.fillStyle='#c9d0d4';for(const y of [280,416,552])g.fillRect(36,y,w-72,3);text(g,'Practice card. No real person.',40,634,38,SOFT,{w:600})}));
  }
  { /* ---------- papers of the airplane ---------- */
   const s=station('papersSet',.6,0,0);stand(s,8.0,6.4,'PAPERS FROM THE AIRPLANE H5-T     Practice papers     Designed by J. A. Orcutt');
   four(s,['afiPapA','afiPapB','afiPapC','afiPapD'],[
    (g,w)=>{head(g,w,'AIRWORTHINESS CERTIFICATE','#3f6d4f');rows(g,[['Airplane','H5-T'],['Category','Normal'],['Issued','06-14-1994']]);text(g,'Practice paper',40,634,38,SOFT,{w:600})},
    (g,w)=>{head(g,w,'WEIGHT AND BALANCE','#6b5a3a');rows(g,[['Airplane','H5-T'],['Empty','1,504 lb'],['Dated','08-02-2021']]);text(g,'Same equipment as today. Practice paper',36,626,50,SOFT,{w:600})},
    (g,w)=>{head(g,w,'REGISTRATION','#2f5f86');rows(g,[['Airplane','H5-T'],['Owner','A school'],['Expires','11-30-2026']]);text(g,'Practice paper',40,634,38,SOFT,{w:600})},
    (g,w)=>{head(g,w,'FLIGHT MANUAL','#7a3b3b');rows(g,[['Airplane','H5-T'],['Holds','Limits'],['Revision','7, the latest']]);text(g,'Practice paper',40,634,38,SOFT,{w:600})}]);
   today(s,0,5.7);
  }
  { /* ---------- three tests with a date ---------- */
   const s=station('tagsSet',.7,0,.2);
   const tag=(n,x,t,d)=>{const p=s.part(n,x,0,0);p.box(dark,2.35,.08,.5,0,.05,1.2,{r:.02});p.box(['paper',{color:'#f6efc9'}],2.4,1.5,.03,0,.86,1.12,{r:.01,rot:[-.16,0,0]});p.print(Rig.print(720,450,(g,w,h)=>{g.fillStyle='#f6efc9';g.fillRect(0,0,w,h);text(g,t[0],w/2,80,78,INK,{a:'center',w:800});text(g,t[1],w/2,166,48,SOFT,{a:'center'});text(g,d,w/2,282,104,PEN,{a:'center',w:800});text(g,'Practice tag',w/2,400,36,SOFT,{a:'center',w:600})}),2.32,1.44,0,.863,1.145,[-.16,0,0]);p.box(grey,2.0,1.7,1.0,0,.9,-.6,{r:.06});return p};
   const a=tag('afiTagA',-2.6,['TRANSPONDER','last tested'],'02-03-2025');a.box(black,2.2,.85,1.5,0,2.25,-.55,{r:.06});a.print(Rig.print(660,250,(g,w,h)=>{g.fillStyle='#12181d';g.fillRect(0,0,w,h);g.fillStyle='#04120a';g.fillRect(40,30,400,120);text(g,'1200',240,94,110,'#ffb23c',{a:'center',w:800});text(g,'ALT',500,90,54,'#ffb23c',{w:800});['0','1','2','3','4','5','6','7'].forEach((t,i)=>{g.fillStyle='#39454d';g.fillRect(42+i*74,176,58,54);text(g,t,71+i*74,205,38,'#fff',{a:'center'})})}),2.1,.8,0,2.25,.21);
   const b=tag('afiTagB',.1,['ALTIMETER','and static system, last tested'],'03-19-2025');b.cyl(black,.95,.9,0,2.62,-.45,{axis:'z',seg:56,bevel:.04});b.ring('chrome',.88,.05,0,2.62,.02,{axis:'z',seg:56});b.print(Rig.print(480,480,(g,w)=>{const c=w/2;g.fillStyle='#0b1116';g.fillRect(0,0,w,w);for(let i=0;i<50;i++){const f=i/50*2*PI-PI/2,l=i%5===0;g.strokeStyle='#fff';g.lineWidth=l?6:3;g.beginPath();g.moveTo(c+Math.cos(f)*c*.93,c+Math.sin(f)*c*.93);g.lineTo(c+Math.cos(f)*c*(l?.8:.86),c+Math.sin(f)*c*(l?.8:.86));g.stroke();if(l)text(g,String(i/5),c+Math.cos(f)*c*.66,c+Math.sin(f)*c*.66,54,'#fff',{a:'center'})}text(g,'ALT',c,c*.62,34,'#cfe0e8',{a:'center'});for(const [f,L,W] of [[1.9,.72,10],[-.6,.45,18]]){g.strokeStyle='#fff';g.lineWidth=W;g.lineCap='round';g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(f)*c*L,c+Math.sin(f)*c*L);g.stroke()}}),1.22,1.22,0,2.62,.025);
   const c=tag('afiTagC',2.8,['ELT','last inspected'],'11-17-2025');c.box(orange,2.0,.85,1.0,0,2.2,-.5,{r:.08});for(let i=0;i<6;i++)c.box(orange,.05,.72,1.04,-.85+i*.34,2.2,-.5,{r:.02});c.box(steel,.18,1.0,1.1,.68,2.15,-.5,{r:.03});c.cyl(dark,.09,.18,-.75,2.7,-.5,{seg:20});c.wire(black,[[-.75,2.75,-.5],[-.75,3.15,-.5],[-.2,3.35,-.7],[.6,3.1,-1.0]],.04,{seg:8});label(c,['EMERGENCY','LOCATOR','TRANSMITTER'],1.1,.6,-.18,2.22,.035,{bg:'#e0661c',c:'#fff',k:.6});
   today(s,.1,4.15);const q=s.part('afiPost');for(const x of [-1.2,1.4])q.box(frame,.1,4.0,.1,x,2.0,-1.35,{r:.02});q.box(frame,3.2,.1,.1,.1,3.95,-1.3,{r:.02});q.box(frame,.1,.1,1.35,.1,4.05,-.68,{r:.02});
  }

  { /* ---------- the airplane ---------- */
   const s=station('planeSet',.9,0,-.4),a=keep(s.part('afiPlane',0,1.38,0,[0,-.72,0]));H.air=a.group;
   const Q=[[2.6,.3,.3,0],[2.2,.44,.42,0],[1.4,.54,.5,0],[.9,.58,.54,.04],[.45,.6,.74,.18],[-.6,.58,.72,.17],[-1.4,.42,.5,.1],[-2.4,.22,.3,.1],[-3.3,.06,.16,.14]],hull=(u,v,g=0)=>{const x=clamp(u,0,1)*8,i=Math.min(7,Math.floor(x)),f=x-i,[z,w,h,c]=[0,1,2,3].map(q=>mix(Q[i][q],Q[i+1][q],f)),t=v*2*PI,sq=q=>Math.sign(q)*Math.pow(Math.abs(q),.76);return[(w+g)*sq(Math.sin(t)),c+(h+g)*sq(Math.cos(t)),z]};
   const patch=(k,m,u0,u1,v0,v1,g,n=8)=>k.add(skinOf(n,n,(p,q)=>hull(mix(u0,u1,p),mix(v0,v1,q),g)),m);
   a.add(skinOf(64,48,(u,v)=>hull(u,v)),whiteD);for(const q of [0,1])patch(a,['gloss',{color:'#2f6d92',side:T.DoubleSide}],.04,.97,q?.7:.27,q?.73:.3,.006,40);
   const gl=['smoked',{color:'#1b2a33',clear:.9,side:T.DoubleSide}];for(const q of [0,1]){const m=(x,y)=>q?[1-y,1-x]:[x,y];for(const [u0,u1,v0,v1] of [[.42,.495,.02,.2],[.51,.6,.06,.2],[.61,.665,.08,.19]]){const [p,r]=m(v0,v1);patch(a,gl,u0,u1,p,r,.009)}}
   a.lathe(red,[[0,.4],[.13,.3,.1],[.27,0,.05],[0,0]],0,0,2.58,{rot:[PI/2,0,0],seg:36});a.add(form.propeller(.98,.1,2,{chord:.2}),dark,0,0,2.76,[PI/2,.5,0]);
   const F=[[.62,0,.06],[.5,.09,.1],[.2,.13,.3],[-.45,.05],[-.45,-.04],[.25,-.06,.3],[.52,-.05,.05]],wedge=(L,h)=>[[0,-h],[0,h],[-L,.012],[-L,-.012]],topAt=z=>z>.2?mix(.13,.09,(z-.2)/.3):mix(.05,.13,(z+.45)/.65);
   for(const q of [-1,1]){const w=a.at(0,-.36,.3,[0,0,q*4*RAD]);w.plate(white,F,3.6,q*2.2,0,0,{rot:X90,bevel:.02});w.box(red,.12,.13,.8,q*3.99,.03,.05,{r:.05});w.plate(blue,wedge(.34,.05),1.55,q*1.35,.005,-.47,{rot:X90,bevel:.008});w.plate(red,wedge(.3,.05),1.6,q*3.0,.005,-.47,{rot:X90,bevel:.008});
    const L=[];for(let x=.95;x<3.9;x+=.42)for(let z=-.4;z<.5;z+=.09)L.push([q*x,topAt(z)+.004,z]);w.many(['paint',{color:'#c9cdca'}],new T.SphereGeometry(.012,6,4),L);
    a.tube(alu,[[q*1.15,-.38,.3],[q*1.2,-.75,.28]],.085,{seg:14});a.tube(steel,[[q*1.2,-.7,.28],[q*1.2,-1.08,.2]],.055,{seg:12});a.cyl(rubber,.29,.2,q*1.2,-1.09,.2,{axis:'x',seg:36,bevel:.07});a.cyl(alu,.13,.22,q*1.2,-1.09,.2,{axis:'x',seg:24});
    a.plate(white,[[.36,0,.05],[-.3,.05],[-.3,-.03],[.3,-.05,.05]],1.25,q*.72,.2,-2.78,{rot:X90,bevel:.015});a.plate(blue,wedge(.28,.045),1.2,q*.72,.205,-3.09,{rot:X90,bevel:.008});
    if(q>0){const wk=w.part('afiWalk',.8,topAt(0)+.012,.03);wk.box(['rubber',{color:'#2a2d30'}],.28,.012,.86,0,0,0,{r:.004});for(let i=0;i<5;i++)wk.box(['paint',{color:'#8b9094'}],.012,.004,.16,-.08+i*.04,.008,-.2+i*.09,{r:.001,rot:[0,.5+i*.2,0]});
     const wr=keep(w.part('afiWrink'));H.wrink=wr.group;wr.add(skinOf(60,28,(u,v)=>{const x=1.02+1.15*u,z=-.38+.76*v,e=Math.sin(PI*u)*Math.sin(PI*v);return[x,topAt(z)+.008+.05*Math.pow(Math.max(0,e),.7)*(.5+.5*Math.sin((x*.9+z*1.1)*25)),z]}),['gloss',{color:'#e6e9e4',side:T.DoubleSide}]);
     const o=keep(w.part('afiWOpen'));H.wo=o.group;o.box(hole,.42,.012,.4,2.85,topAt(.05)+.012,.02,{r:.002});o.box(primer,.05,.016,.4,2.85,topAt(.05)+.014,.02,{r:.002});o.box(primer,.42,.016,.03,2.85,topAt(.05)+.015,.1,{r:.002});const c=keep(w.part('afiWCov'));H.wc=c.group;c.box(alu,.48,.014,.46,2.85,topAt(.05)+.018,.02,{r:.005});for(const x of [-.2,0,.2])for(const z of [-.19,.19])c.cyl(dark,.018,.01,2.85+x,topAt(.05)+.029,.02+z,{seg:10})}}
   const ch=a.part('afiChips');ch.many(['paint',{color:'#4b5257'}],new T.SphereGeometry(.022,6,5),Array.from({length:16},(_,i)=>[.22+((i*.618)%1)*1.0,.2+.03*Math.sin(i*2.1),-2.415+.012*Math.cos(i*3)]));
   a.plate(white,[[.42,.0],[-.3,.0],[-.3,1.2,.05],[.0,1.2,.12]],.09,0,.25,-2.75,{rot:X90,bevel:.02});a.plate(red,[[0,0],[0,1.15],[-.24,1.15,.06],[-.34,0,.04]],.07,0,.28,-3.07,{rot:X90,bevel:.015});
   a.tube(alu,[[0,-.35,1.9],[0,-1.05,2.0]],.05,{seg:10});a.cyl(rubber,.23,.17,0,-1.13,2.0,{axis:'x',seg:32,bevel:.06});a.cyl(alu,.1,.19,0,-1.13,2.0,{axis:'x',seg:24});
   const op=keep(a.part('afiOpen')),co=keep(a.part('afiCov')),D={side:T.DoubleSide},ho=['paint',{color:'#0a0e10',...D}],pr=['paint',{color:'#8fa05a',...D}],cv=['aluminum',{color:'#bcc3c7',rough:.42,...D}];H.op=op.group;H.co=co.group;
   for(const [u0,u1,v0,v1] of [[.14,.235,.17,.31],[.775,.85,.19,.31]]){patch(op,ho,u0,u1,v0,v1,.012);for(const f of [.3,.68]){const u=mix(u0,u1,f);patch(op,pr,u,u+.007,v0,v1,.015,6)}patch(op,pr,u0,u1,mix(v0,v1,.45),mix(v0,v1,.53),.016,6);patch(co,cv,u0-.007,u1+.007,v0-.012,v1+.012,.022);for(let i=0;i<4;i++)for(const v of [v0,v1]){const p=hull(mix(u0,u1,i/3),v,.03);co.ball(dark,.02,...p,{seg:8})}}
   const di=keep(a.part('afiDirt'));H.dirt=di.group;patch(di,once(512,256,(g,w,h)=>{for(let i=0;i<260;i++){const x=(i*.618%1)*w,y=(i*.377%1)*h,L=60+(i*.271%1)*170;g.fillStyle=`rgba(58,46,34,${.05+.1*(i*.53%1)})`;g.beginPath();g.ellipse(x,y,5+(i%5)*3,L*.3,0,0,7);g.fill()}}),.2,.93,.3,.46,.02,26);patch(di,once(512,256,(g,w,h)=>{for(let i=0;i<150;i++){g.fillStyle=`rgba(80,68,50,${.08+.12*(i*.53%1)})`;g.beginPath();g.ellipse((i*.618%1)*w,(i*.377%1)*h,10+(i%7)*4,8+(i%4)*4,0,0,7);g.fill()}}),.06,.4,.16,.31,.02,20);
   const lk=keep(a.part('afiLeak'));H.leak=lk.group;patch(lk,['gloss',{color:'#7a1d14',...D}],.18,.192,.3,.42,.026,8);patch(lk,['gloss',{color:'#7a1d14',...D}],.176,.198,.4,.43,.027,8);
   const rg=keep(a.part('afiRingP',...hull(.187,.37,.05)));H.ringP=rg.group;rg.ring(['gloss',{color:'#ffd21f'}],.24,.03,0,0,0,{axis:'x',seg:40});

   H.home={};H.tool={};
   const L=(n,x,z,ry=0)=>{const p=keep(s.part(n,x,0,z,[0,ry,0]));H.home[n]=p.group.position.clone();H.tool[n]=p.group;return p};
   {const p=L('afiBrush',3.25,2.45);p.lathe(['plastic',{color:'#2f6d92'}],[[.34,.62],[.38,.62],[.29,0,.04],[0,0],[0,.04],[.26,.05],[.34,.62]],0,0,0,{seg:40});p.cyl(['paper',{color:'#eef4f6'}],.32,.05,0,.55,0,{seg:36});p.box(['wood'],.16,.1,1.0,.25,.75,.05,{r:.04,rot:[.5,.3,0]});p.box(['cloth',{color:'#d8c79a'}],.2,.16,.42,.33,.5,.38,{r:.03,rot:[.5,.3,0]})}
   {const p=L('afiDriver',2.0,2.65,.3);p.cyl(['plastic',{color:'#d8322a'}],.1,.5,-.3,.12,0,{axis:'x',seg:12,bevel:.03});p.cyl(steel,.035,.75,.32,.12,0,{axis:'x',seg:14});p.box(steel,.1,.05,.05,.7,.12,0,{r:.01});p.cyl(['plastic',{color:'#d8322a'}],.09,.42,-.32,.11,.32,{axis:'x',seg:12,bevel:.03});p.cyl(steel,.03,.55,.16,.11,.32,{axis:'x',seg:14})}
   {const p=L('afiCovers',.45,2.75,.1);p.box(grey,1.15,.06,.8,0,.05,0,{r:.03});for(const x of [-.55,.55])p.box(grey,.05,.16,.8,x,.1,0,{r:.02});for(const z of [-.38,.38])p.box(grey,1.15,.16,.05,0,.1,z,{r:.02});p.box(black,.42,.2,.26,.2,.2,.1,{r:.04});p.cyl(yel,.11,.34,-.12,.2,.1,{axis:'x',seg:20});for(let i=0;i<5;i++)p.cyl(dark,.03,.05,-.4+i*.09,.1,-.2+.05*(i%2),{seg:8})}
   {const p=L('afiMirT',-1.1,2.75,.2);p.cyl(steel,.36,.04,.45,.14,0,{seg:40});p.cyl('chrome',.32,.02,.45,.165,0,{seg:40});p.cyl(steel,.035,.8,-.25,.12,0,{axis:'x',seg:12});p.cyl(black,.07,.4,-.75,.12,0,{axis:'x',seg:18});p.cyl(black,.1,.7,-.25,.12,.42,{axis:'x',seg:24});p.cyl(black,.15,.2,.18,.15,.42,{axis:'x',seg:28});p.cyl(['glass',{color:'#fff6d0',clear:.9,glow:'#fff0b0'}],.125,.02,.285,.15,.42,{axis:'x',seg:28})}
   {const p=L('afiPad',-2.35,2.5,.25);p.box(['wood'],.85,.05,1.1,0,.03,0,{r:.02});p.box(['paper'],.78,.03,.98,0,.065,.03,{r:.005});p.box(steel,.4,.06,.12,0,.1,-.48,{r:.02});p.print(card(260,320,(g,w)=>{text(g,'LEAKS',w/2,44,44,INK,{a:'center',w:800});g.fillStyle='#9aa6ad';for(let i=0;i<6;i++)g.fillRect(24,96+i*36,w-48,3)}),.74,.92,0,.083,.03,[-PI/2,0,0]);p.cyl(['plastic',{color:PEN}],.03,.75,.3,.11,.1,{seg:12,rot:[PI/2,0,.4]})}
  }

  { /* ---------- a painted skin with four marks ---------- */
   const s=station('rivetsSet',.7,2.75,-.2),p=keep(s.part('afiSkin',0,0,0,[-.12,0,0]));p.box(['gloss',{color:'#e4e8e6'}],7.4,2.35,.08,0,1.05,0,{r:.015});p.box(['gloss',{color:'#dfe4e2'}],7.4,2.6,.08,0,-1.15,-.05,{r:.015});
   const f=s.part('afiEasel');for(const x of [-3,3]){f.box(frame,.14,2.9,.14,x,-1.4,-.45,{r:.03,rot:[-.12,0,0]});f.box(frame,.4,.1,2.0,x,-2.7,-.2,{r:.03});f.box(frame,.12,2.4,.12,x,-1.6,-.95,{r:.03,rot:[.3,0,0]})}
   const R=[];for(let x=-3.42;x<=3.45;x+=.38){for(const y of [2.02,.12])R.push([x,y,.045]);R.push([x,-2.2,-.005])}for(const x of [-1.9,1.14]){for(let y=.45;y<1.9;y+=.38)R.push([x,y,.045]);for(let y=-.55;y>-2.0;y-=.38)R.push([x,y,-.005])}
   p.many(['gloss',{color:'#dce1de'}],new T.SphereGeometry(.075,16,8),R.map(q=>[q[0],q[1],q[2],0,0,0,1,1,.42]));
   const dec=(n,w,h,x,y,z,d)=>{const q=p.part(n,x,y,z);q.print(decal(Math.round(w*300),Math.round(h*300),d),w,h,0,0,0);return q};
   // rivets that work: dark dust from under the head, blown back
   dec('afiSmoke',1.95,.62,1.848,.12,.052,(g,w,h)=>{for(let i=0;i<4;i++){const x=80+i*114,y=h/2;for(let j=0;j<70;j++){const t=j/70,L=t*125;g.fillStyle=`rgba(26,27,28,${.16*(1-t)})`;g.beginPath();g.ellipse(x+L,y+Math.sin(j*2.4+i)*(4+11*t),13+4*t,9+6*t,0,0,7);g.fill()}g.strokeStyle='rgba(18,18,18,.8)';g.lineWidth=7;g.beginPath();g.arc(x,y,25,0,7);g.stroke()}});
   dec('afiTouch',1.5,.75,-2.28,2.0,.052,(g,w,h)=>{g.fillStyle='rgba(247,236,196,.96)';g.beginPath();g.moveTo(20,40);for(const [x,y] of [[120,18],[260,30],[400,14],[432,90],[420,190],[300,206],[180,196],[60,210],[16,130]])g.lineTo(x,y);g.closePath();g.fill()});
   dec('afiMud',1.6,1.1,-.45,-1.25,.0,(g,w,h)=>{for(let i=0;i<120;i++){const h1=Math.abs(Math.sin(i*127.1+3)*43758.5)%1,h2=Math.abs(Math.sin(i*311.7+7)*24634.6)%1,a=h1*6.28,r=Math.pow(h2,.9)*150;g.fillStyle=`rgba(112,84,52,${.9-.4*(i/120)})`;g.beginPath();g.ellipse(w/2+Math.cos(a)*r*1.4,h/2+Math.sin(a)*r,3+((i*.618)%1)*13*(1-i/180),3+((i*.377)%1)*10*(1-i/180),a,0,7);g.fill()}});
   const c=p.part('afiPlateR',2.35,-1.25,0);c.cyl(alu,.56,.03,0,0,.0,{axis:'z',seg:56});for(let i=0;i<8;i++){const a=i*PI/4+.2;c.cyl(steel,.07,.03,Math.cos(a)*.44,Math.sin(a)*.44,.025,{axis:'z',seg:18});c.box(dark,.09,.016,.012,Math.cos(a)*.44,Math.sin(a)*.44,.042,{r:.002,rot:[0,0,a*2]});c.box(dark,.016,.09,.012,Math.cos(a)*.44,Math.sin(a)*.44,.042,{r:.002,rot:[0,0,a*2]})}
   const n=p.part('afiNose',-2.75,-1.25,.0);n.print(decal(420,150,(g,w,h)=>{g.fillStyle='#2f6d92';g.beginPath();g.moveTo(10,h/2);g.lineTo(100,16);g.lineTo(100,52);g.lineTo(410,52);g.lineTo(410,98);g.lineTo(100,98);g.lineTo(100,h-16);g.closePath();g.fill();text(g,'NOSE',250,77,44,'#fff',{a:'center',w:800})}),1.4,.5,0,0,.0);
  }

  { /* ---------- a fitting and a mirror ---------- */
   const s=station('mirrorSet',.6,0,0),f=s.part('afiFit');
   f.box(primer,.16,4.2,2.0,-2.6,2.2,-.2,{r:.02});f.box(primer,.8,4.2,.12,-2.2,2.2,.8,{r:.02});f.box(grey,1.6,.14,2.2,-2.3,.07,-.2,{r:.03});for(let i=0;i<7;i++)f.ball(alu,.06,-2.05,.5+i*.58,.87,{seg:12});
   const st=['aluminum',{color:'#b7bec2',rough:.42}];f.plate(st,[[-2.5,1.35,.1],[-1.5,1.55,.5],[.3,2.0,.4],[.75,2.6,.5],[.3,3.2,.4],[-1.5,3.65,.5],[-2.5,3.85,.1]],.3,0,0,.0,{bevel:.04,holes:[[.05,2.6,.24]]});
   const b=s.part('afiBolt');b.cyl(steel,.2,.9,.05,2.6,-.05,{axis:'z',seg:32});b.cyl(steel,.34,.2,.05,2.6,.32,{axis:'z',seg:6,bevel:.03});b.cyl(steel,.38,.04,.05,2.6,.2,{axis:'z',seg:36});
   const q=keep(s.part('afiMir',2.45,2.75,-.35));H.mir=q.group;q.cyl(steel,1.22,.07,0,0,-.05,{axis:'z',seg:72,bevel:.02});q.box(dark,.2,.26,.2,0,-1.3,-.05,{r:.04});
   H.refl=live(760,760,(g,w,h,o)=>{const a=(o.v??5),off=(36-a)*24;g.clearRect(0,0,w,h);g.save();g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.clip();g.translate(w/2+off,h/2);
     const gr=g.createLinearGradient(-900,0,900,0);gr.addColorStop(0,'#5f6d3e');gr.addColorStop(.5,'#8b9b5c');gr.addColorStop(1,'#4c5832');g.fillStyle=gr;g.fillRect(-1900,-400,3800,800);g.fillStyle='#4a5631';g.fillRect(470,-400,30,800);g.fillRect(-900,-400,26,800);g.fillStyle='#b9c0bd';for(let i=-4;i<5;i++)for(const x of [560,-820]){g.beginPath();g.arc(x,i*95,17,0,7);g.fill()}
     g.fillStyle='#aeb6ba';g.strokeStyle='#6f7a80';g.lineWidth=6;g.beginPath();g.moveTo(480,-255);g.quadraticCurveTo(250,-235,60,-165);g.quadraticCurveTo(-150,-120,-160,0);g.quadraticCurveTo(-150,120,60,165);g.quadraticCurveTo(250,235,480,255);g.closePath();g.fill();g.stroke();
     g.fillStyle='#d9dfe2';g.beginPath();g.arc(0,0,84,0,7);g.fill();g.strokeStyle='#7d878d';g.lineWidth=5;g.stroke();g.fillStyle='#b9c2c7';g.beginPath();for(let i=0;i<6;i++){const f=i*PI/3+.3;g[i?'lineTo':'moveTo'](Math.cos(f)*66,Math.sin(f)*66)}g.closePath();g.fill();g.stroke();g.fillStyle='#8d979d';g.beginPath();g.arc(0,0,32,0,7);g.fill();
     g.lineJoin='round';const cr=()=>{g.beginPath();[[38,-80],[46,-98],[40,-112],[56,-128],[52,-144],[66,-166]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()};g.strokeStyle='rgba(120,60,30,.3)';g.lineWidth=20;cr();g.strokeStyle='#14181a';g.lineWidth=8;cr();
     g.restore();g.save();g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.clip();const sh=g.createLinearGradient(0,0,w,h);sh.addColorStop(0,'rgba(255,255,255,.22)');sh.addColorStop(.35,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=sh;g.fillRect(0,0,w,h);g.restore()},{glow:.25});
   H.refl.m.transparent=true;q.print(H.refl.m,2.3,2.3,0,0,.0);
   const h=s.part('afiHandle');h.tube(steel,[[2.45,1.45,-.4],[2.8,.75,.0],[3.3,.35,.8]],.05,{soft:true,seg:12});h.tube(black,[[3.2,.42,.65],[3.7,.16,1.7]],.12,{seg:20});h.ball(steel,.12,2.45,1.45,-.4,{seg:18});
  }

  { /* ---------- four ways to test ---------- */
   const s=station('ndtSet',.75,0,0);
   {const p=s.part('afiJob');p.box(['gloss',{color:'#e4e8e6'}],3.4,2.3,.1,-1.75,3.55,-1.5,{r:.02});const R=[];for(let x=-3.25;x<-.2;x+=.5)for(const y of [2.7,3.5,4.3])R.push([x,y,-1.44,0,0,0,1,1,.42]);p.many(['gloss',{color:'#cfd6d2'}],new T.SphereGeometry(.09,16,8),R);for(const x of [-3.1,-.4,.6,4.0])p.box(frame,.12,3.0,.12,x,1.5,-1.65,{r:.02});for(const x of [-1.75,2.3])p.box(frame,3.6,.1,.3,x,2.35,-1.55,{r:.02});
    p.box(['paper',{color:'#fbfaf4'}],3.9,2.3,.05,2.3,3.55,-1.5,{r:.01});p.print(card(1170,690,(g,w)=>{head(g,w,'JOB CARD','#2f5f86');['Wing skin: aluminum, painted.','Fine cracks can start','at the rivet holes.','The paint stays on.'].forEach((t,i)=>text(g,t,40,196+i*98,70,INK,{w:700}));text(g,'Practice card. Designed by J. A. Orcutt',40,634,38,SOFT,{w:600})}),3.82,2.24,2.3,3.55,-1.47)}
   const name=(p,t)=>label(p,t,1.8,.3,0,.17,1.2,{k:.62,rot:[-.5,0,0]});
   {const p=s.part('afiDye',-2.6,0,.3);for(const [x,c,t] of [[-.55,'#c8282b','DYE'],[0,'#d9dfe2','CLEANER'],[.55,'#f7f7f2','DEVELOPER']]){p.cyl(['gloss',{color:c}],.24,1.1,x,.57,0,{seg:36,bevel:.04});p.cyl(steel,.2,.08,x,1.14,0,{seg:32});p.cyl(['plastic',{color:c==='#c8282b'?'#8e1c1c':'#6b7880'}],.17,.22,x,1.28,0,{seg:28});label(p,t,.42,.13,x,.6,.245,{k:.6})}p.box(['cloth',{color:'#e9e6dc'}],.7,.08,.45,.1,.06,.6,{r:.03,rot:[0,.2,0]});name(p,'DYE PENETRANT')}
   {const p=s.part('afiMag',-.45,0,.3);p.box(red,1.3,.42,.42,0,1.05,0,{r:.12});for(const x of [-.52,.52]){p.box(dark,.26,.55,.3,x,.7,0,{r:.04});p.box(dark,.24,.45,.28,x*1.02,.28,0,{r:.03})}p.box(black,.3,.1,.2,0,1.3,0,{r:.04});p.wire(rubber,[[.6,1.1,-.1],[.95,1.0,-.3],[1.0,.3,-.7],[.6,.05,-1.0]],.045,{seg:8});p.cyl(['plastic',{color:'#d9d2b4'}],.16,.5,0,.27,.35,{seg:24,bevel:.03});p.cyl(red,.05,.22,0,.6,.35,{seg:16,r2:.02});name(p,'MAGNET, IRON DUST')}
   {const p=s.part('afiLens',1.7,0,.3);p.ring(black,.42,.06,-.15,.72,.15,{axis:'z',seg:44});p.cyl(['glass',{clear:.25}],.4,.05,-.15,.72,.15,{axis:'z',seg:44});p.cyl(black,.09,.3,-.15,.15,.15,{seg:16});p.cyl(steel,.2,.05,-.15,.03,.15,{seg:24});p.cyl(black,.11,.8,.5,.5,-.1,{seg:24});p.cyl(black,.17,.22,.5,1.0,-.1,{seg:28});p.cyl(['glass',{color:'#fff6d0',clear:.9,glow:'#fff0b0'}],.145,.02,.5,1.12,-.1,{seg:28});name(p,'MAGNIFIER, LIGHT')}
   {const p=s.part('afiEddy',3.8,0,.3);p.box(yel,1.6,1.25,.5,0,.68,-.1,{r:.1});p.box(black,1.42,1.07,.06,0,.68,.15,{r:.04});H.scr=live(480,340,(g,w,h,q)=>{g.fillStyle='#04120c';g.fillRect(0,0,w,h);g.strokeStyle='#14402c';g.lineWidth=2;for(let x=0;x<=w;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=20;y<=h;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.strokeStyle='#7dffb0';g.lineWidth=7;g.beginPath();g.moveTo(90,270);if(q.on){const t=q.t??0;g.quadraticCurveTo(110,270-190*t,190+60*t,270-215*t);g.quadraticCurveTo(210+40*t,270-120*t,100,272)}else g.lineTo(120,268);g.stroke()},{glow:.9});p.print(H.scr.m,1.08,.77,-.12,.72,.185);for(let i=0;i<3;i++)p.cyl(grey,.07,.05,.57,.95-i*.25,.2,{axis:'z',seg:20});name(p,'EDDY CURRENT')
    const w=keep(s.part('afiProbe',3.8,.42,1.0));H.probe=w.group;w.cyl(black,.08,.8,0,0,0,{axis:'x',seg:20});w.cyl(steel,.045,.3,-.52,0,0,{axis:'x',seg:16})}
  }

  { /* ---------- three seat belts ---------- */
   const s=station('beltsSet',.75,0,-.1);stand(s,7.4,5.5,'SEAT BELTS FROM THE AIRPLANE H5-T     Designed by J. A. Orcutt');
   const web=(c,o={})=>Rig.print(200,900,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=10){g.fillStyle=`rgba(${((x/10+y/7)&1)?'255,255,255,.07':'0,0,0,.13'})`;g.fillRect(x,y,8,5)}for(const x of [14,w-22]){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,5,h)}if(o.spot){g.fillStyle='rgba(60,38,20,.5)';g.beginPath();g.ellipse(w*.55,h*.3,48,60,.4,0,7);g.fill()}});
   [['A',-2.4,'#8391a2',{}],['B',0,'#2c4a7c',{fray:1}],['C',2.4,'#2c3f5c',{spot:1}]].forEach(([n,x,c,o])=>{const p=keep(s.part('afiBelt'+n,x,0,0));for(const [y,h] of [[4.05,1.75],[1.35,1.95]]){p.box(['cloth',{color:c}],.92,h,.05,0,y,-.02,{r:.02});p.print(web(c,y>3?o:{}),.9,h-.02,0,y,.012)}
    // frayed: a bite out of the edge beside the buckle, with loose threads
    if(o.fray){const r=i=>(i*.618)%1;over(p.part('afiBeltB',.27,1.45,.03)).print(decal(220,260,(g,w,h)=>{g.fillStyle='#15222c';g.beginPath();g.moveTo(w,24);for(let i=0;i<=18;i++)g.lineTo(w-22-46*Math.sin(PI*i/18)-16*r(i),24+i*12);g.lineTo(w,240);g.closePath();g.fill()}),.4,.47,0,0,0);for(let i=0;i<22;i++){const y=1.27+i*.0165,l=.1+.14*r(i+3);p.wire(['cloth',{color:i%3?'#7f9ac4':'#c9d4e6'}],[[.36-.05*r(i),y,.03],[.42+l*.4,y+.03*(r(i*2)-.5),.06+.05*r(i*5)],[.44+l,y-.05+.08*r(i*3),.05]],.007,{seg:4})}}
    p.box(steel,1.12,.3,.07,0,3.1,.02,{r:.04});p.plate(steel,[[-.3,-.42,.08],[.3,-.42,.08],[.42,.15,.05],[-.42,.15,.05]],.06,0,2.85,.04,{bevel:.012,holes:[[0,-.17,.13]]});
    p.box('chrome',1.1,.72,.2,0,2.16,.08,{r:.08});p.box(steel,.85,.4,.08,0,2.12,.2,{r:.05});p.box(dark,.5,.06,.04,0,2.42,.18,{r:.01});
    p.box(steel,.5,.36,.05,0,.36,0,{r:.04});p.cyl(dark,.11,.08,0,.34,.03,{axis:'z',seg:6});
    label(p,n,.36,.36,-.76,4.7,-.08,{k:.95});
    p.print(Rig.print(330,230,(g,w,h)=>{const k=n==='A'?'#5a6064':INK;g.fillStyle=n==='A'?'#e6e0cc':'#f3f0e4';g.fillRect(0,0,w,h);g.strokeStyle='#8a8a80';g.lineWidth=5;g.setLineDash([12,8]);g.strokeRect(10,10,w-20,h-20);text(g,'TSO-C22',w/2,64,60,k,{a:'center',w:800});text(g,'SAFETY BELT',w/2,122,40,k,{a:'center'});text(g,'Made 04-2016',w/2,176,40,k,{a:'center',w:600})}),.8,.56,0,.86,.03)});
  }

  { /* ---------- a seat rail ---------- */
   const s=station('railSet',.6,0,.4),p=s.part('afiRail'),L=7.8,R=[[-3.0,.33,.33],[-1.5,.33,.33],[0,.33,.33],[1.5,.4,.45],[3.0,.33,.33]];
   const pts=[[-L/2,-.72],[L/2,-.72],[L/2,.72],[-L/2,.72]],holes=R.map(([x,a,b])=>Array.from({length:36},(_,i)=>{const f=-i/36*2*PI;return[x+Math.cos(f)*b,Math.sin(f)*a]}));
   {const sh=new T.Shape(pts.map(q=>new T.Vector2(...q)));for(const h of holes)sh.holes.push(new T.Path(h.map(q=>new T.Vector2(...q))));const g=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false,curveSegments:24});p.add(g,['aluminum',{color:'#bcc4c8',rough:.36}],0,.95,0,[-PI/2,0,0])}
   p.box(alu,L,.8,.14,0,.55,-.52,{r:.02});p.box(alu,L,.8,.14,0,.55,.52,{r:.02});p.box(alu,L,.12,2.2,0,.1,0,{r:.02});p.box(hole,L-.1,.02,.88,0,.17,0,{r:.002});for(let i=0;i<8;i++)for(const z of [-.88,.88])p.cyl(steel,.1,.05,-3.5+i*1.0,.18,z,{seg:20,bevel:.02});
   R.forEach(([x,a,b],i)=>{const q=p.part('afiHole'+(i+1),x,1.156,0);q.print(decal(256,256,(g,W)=>{g.translate(W/2,W/2);const A=a/.62*128,B=b/.62*128;for(let j=0;j<4;j++){g.strokeStyle=`rgba(255,255,255,${.5-.1*j})`;g.lineWidth=3;g.beginPath();g.ellipse(0,0,B+3+j*2.6,A+3+j*2.6,0,0,7);g.stroke()}}),1.24,1.24,0,0,0,[-PI/2,0,0]);label(q,String(i+1),.34,.34,0,-.82,1.13,{k:.95})});
   const g=keep(s.part('afiGauge',0,2.6,1.6));H.gauge=g.group;g.cyl(steel,.39,.75,0,.0,0,{seg:44,bevel:.03});g.cyl(red,.3,1.1,0,.92,0,{seg:36,bevel:.06});g.print(Rig.print(220,150,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);text(q,'0.42',w/2,h/2+4,96,'#b8322a',{a:'center',w:800})}),.44,.3,0,.95,.31);
  }

  { /* ---------- the tail after lightning ---------- */
   const s=station('strikeSet',.7,0,-.2),f=s.part('afiStab');
   f.box(['gloss',{color:'#e6eae8'}],7.6,.5,2.1,0,2.1,-1.35,{r:.12});f.many(['gloss',{color:'#cfd6d2'}],new T.SphereGeometry(.05,12,6),Array.from({length:40},(_,i)=>[-3.6+(i%20)*.38,2.36,i<20?-.5:-1.9,0,0,0,1,.4,1]));
   for(const x of [-3.2,3.2]){f.box(frame,.16,1.9,.16,x,.95,-1.3,{r:.03});f.box(frame,.5,.1,1.8,x,.05,-1.2,{r:.03})}
   const e=s.part('afiElev');e.plate(blue,[[0,-.23,.1],[1.7,-.03],[1.7,.03],[0,.23,.1]],7.6,0,2.1,.02,{rot:[0,-PI/2,0],bevel:.02});
   for(const x of [-2.6,0,2.6]){const h=s.part('afiHinge');h.box(alu,.28,.26,.5,x-.55,2.1,-.18,{r:.03});h.cyl(steel,.09,.5,x-.55,2.1,-.12,{axis:'x',seg:20})}
   for(let i=0;i<4;i++){const w=s.part('afiWick'),x=-3.3+i*2.2;w.cyl(alu,.05,.22,x,2.12,1.72,{axis:'z',seg:14});w.cyl(black,.035,.7,x,2.12,2.15,{axis:'z',seg:12})}
   const br=(p,pts,c)=>{for(let q=0;q<4;q++)p.wire(['copper',{color:c}],pts.map(([x,y,z],i)=>[x+(q-1.5)*.05+Math.sin(i*2+q)*.012,y+Math.cos(i*2.2+q)*.012,z]),.032,{seg:6})},lug=(p,z,y=2.38)=>{p.box(steel,.3,.035,.34,0,y,z,{r:.015});p.cyl(steel,.1,.08,0,y+.05,z,{seg:6,bevel:.01})};
   [['A',-2.6],['B',0],['C',2.6]].forEach(([n,x])=>{const p=keep(s.part('afiStrap'+n,x+.35,0,0));lug(p,-.75);lug(p,.45,2.3);
    if(n==='A')br(p,[[0,2.41,-.62],[0,2.75,-.3],[0,2.78,0],[0,2.33,.32]],'#b9b4aa');
    if(n==='C')br(p,[[0,2.41,-.62],[0,2.58,-.35],[0,2.6,.05],[0,2.33,.32]],'#7d7a72');
    if(n==='B'){br(p,[[0,2.41,-.62],[0,2.62,-.42],[.03,2.66,-.27]],'#b9b4aa');br(p,[[0,2.33,.32],[-.02,2.5,.2],[-.06,2.52,.1]],'#b9b4aa');for(const [q,y,z] of [[.03,2.66,-.25],[-.06,2.52,.09]])for(let i=0;i<4;i++)p.ball(['rubber',{color:'#0e0d0c'}],.05,q+(i-1.5)*.055,y+.01*Math.sin(i*3),z,{seg:10});over(p.part('afiStrapB',0,2.375,-.62)).print(decal(300,300,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,6,w/2,w/2,w/2);r.addColorStop(0,'rgba(14,11,9,1)');r.addColorStop(.42,'rgba(22,17,12,.98)');r.addColorStop(.7,'rgba(48,36,24,.8)');r.addColorStop(1,'rgba(60,46,30,0)');g.fillStyle=r;g.fillRect(0,0,w,w)}),1.1,1.1,0,0,0,[-PI/2,0,0])}
    label(s,n,.42,.42,x+.35,2.375,-1.25,{rot:[-PI/2,0,0],k:.95})});
  }

  { /* ---------- the entry and the list ---------- */
   const s=station('finalSet',.6,0,0);stand(s,8.4,5.3,'END OF THE ANNUAL INSPECTION     Designed by J. A. Orcutt');
   H.ent=live(1140,1110,(g,w,h,q)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);text(g,'AIRPLANE LOG',40,66,62,INK,{w:800});g.fillStyle='#7f8c95';g.fillRect(40,112,w-80,4);text(g,'12-10-2026',40,180,66,PEN);text(g,'2,487.3 h',600,180,66,PEN);if(q.full){['I certify that this aircraft','has been inspected in','accordance with an annual','inspection and a list of','discrepancies and','unairworthy items dated','12-10-2026 has been provided','for the aircraft owner.'].forEach((t,i)=>text(g,t,40,286+i*76,64,PEN,{w:600}));scribble(g,60,940,1.2);text(g,'0000000  A&P, IA  (sample)',470,945,46,PEN,{w:600})}else{g.fillStyle='#b9c2c7';for(let i=0;i<9;i++)g.fillRect(40,300+i*76,w-80,3)}text(g,'Practice page',40,1066,36,SOFT,{w:600})});
   sheet(s,'afiEnt',4.0,3.9,-2.1,2.6,H.ent.m);
   H.lst=live(1080,1110,(g,w,h,q)=>{g.fillStyle='#fffdf2';g.fillRect(0,0,w,h);text(g,'WHAT I FOUND',40,66,62,INK,{w:800});g.fillStyle='#7f8c95';g.fillRect(40,112,w-80,4);[['1','Tail fitting: crack in','the lug, behind the bolt'],['2','Seat belt B: edge frayed','beside the buckle'],['3','ELT: inspection ran out','on 11-30-2026']].forEach(([n,a,b],i)=>{const y=196+i*220;text(g,n,40,y+36,96,'#b8322a',{w:800});text(g,a,130,y,72,INK,{w:700});text(g,b,130,y+80,72,INK,{w:700})});if(q.full){scribble(g,60,900,1.2);text(g,'12-10-2026',560,900,66,PEN)}text(g,'Practice page',40,1066,36,SOFT,{w:600})});
   sheet(s,'afiLst',3.8,3.9,2.05,2.6,H.lst.m);
  }
 },{scale:1});
 H.group=out;
 H.day=d=>H.cal.set({day:Math.round(d)});H.meter=v=>H.hrs.set({v});
 /** One tool of the inspection does its work. t from 0 to 1. */
 H.prep=(n,t=1)=>{const e=smooth(t),g=H.tool[n],h=H.home[n];g.position.set(h.x,h.y+Math.sin(PI*e)*.6,h.z);
  if(n==='afiDriver'){for(const c of [H.co,H.wc]){c.position.y=e*1.2;c.visible=t<.96}H.op.visible=H.wo.visible=true}
  if(n==='afiPad')H.ringP.visible=t>.3;
  if(n==='afiBrush'){H.dirt.visible=t<.6;H.leak.visible=t<.6;H.ringP.visible=false}
  if(n==='afiCovers')for(const c of [H.co,H.wc]){c.visible=true;c.position.y=(1-e)*1.2}shade()};
 H.look=v=>{H.mir.rotation.y=-v*RAD*.8;H.refl.set({v});shade()};
 H.test=t=>{H.scr.set({on:t>0,t});shade()};
 H.probeAt=t=>{const e=smooth(t);H.probe.position.set(mix(3.8,-.75,e),mix(.42,3.5,e)+Math.sin(PI*e)*.4,mix(1.0,-.75,e));H.probe.rotation.y=-e*PI/2;shade()};
 H.gaugeHome=[-.15,3.5,-1.5];H.attach=rig=>{H.rig=rig;rig.world.attach(H.gauge)};
 H.spots=()=>Object.fromEntries([-3,-1.5,0,1.5,3].map((x,i)=>['h'+(i+1),[.6+x,TOP+.04+1.56,.4]]));
 H.seat=t=>{H.gauge.position.set(2.1,TOP+.04+1.56-smooth(t)*.72,.4);shade()};
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.gauge.visible=name==='rail';H.gauge.position.set(...H.gaugeHome);
  if(name==='annual')H.day(o.day??1);if(name==='hours'){H.meter(o.v??2480);H.due.set({})}
  if(name==='plane'){const open=!!o.open;for(const c of [H.co,H.wc]){c.visible=!open;c.position.y=0}H.dirt.visible=H.leak.visible=!!o.dirty;H.ringP.visible=false;H.wrink.visible=!!o.wrinkle;for(const n in H.tool){H.tool[n].visible=!!o.tools;H.tool[n].position.copy(H.home[n])}}
  if(name==='mirror')H.look(o.v??5);if(name==='ndt'){H.test(0);H.probeAt(0)}if(name==='final'){H.ent.set({full:!!o.full});H.lst.set({full:!!o.full})}shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{afiBoard:['Board','It holds the papers.'],afiRecA:['Airplane log','The last annual inspection.'],afiCal:['Calendar','The yellow day moves with the slider.'],afiRecH:['Inspection record','Two inspections.'],afiMeter:['Hour meter','It counts hours of flight.'],afiToday:['Date','The day of this inspection.'],
 afiWhoA:['Card A','Read it.'],afiWhoB:['Card B','Read it.'],afiWhoC:['Card C','Read it.'],afiWhoD:['Card D','Read it.'],afiPapA:['Airworthiness certificate','Issued by the FAA for this airplane.'],afiPapB:['Weight and balance','Empty weight and center of gravity.'],afiPapC:['Registration','It says who owns the airplane.'],afiPapD:['Flight manual','It holds the limits for the pilot.'],
 afiTagA:['Transponder','It answers the radar of the air traffic controllers.'],afiTagB:['Altimeter and static system','They measure the height.'],afiTagC:['ELT','A radio that calls for help after a crash.'],afiPost:['Stand','It holds the date.'],
 afiPlane:['Training airplane','A low-wing airplane with one engine.'],afiWalk:['Black strip on the wing','It lies next to the cabin.'],afiWrink:['Wing skin above the wheel','Look at the light on it.'],afiWOpen:['Opening in the wing','You see ribs inside.'],afiWCov:['Wing cover','Held by screws.'],afiChips:['Small dots on the tail','On its front edge.'],afiOpen:['Openings in the fuselage','You see the inside of the airplane.'],afiCov:['Fuselage covers','Held by screws.'],afiDirt:['Dirt','From many flights.'],afiLeak:['Red streak','Something wet.'],afiRingP:['Mark','A place to look at again.'],
 afiBrush:['Brush and bucket','For washing.'],afiDriver:['Screwdrivers','They take out the screws.'],afiCovers:['Electric screwdriver and screws','They put the covers back.'],afiMirT:['Mirror and flashlight','For looking.'],afiPad:['Notepad','For wet spots and where they are.'],
 afiSkin:['Painted skin','Two sheets, joined with rivets.'],afiEasel:['Easel','It holds the skin.'],afiSmoke:['Rivets on the right','Something dark is on the paint.'],afiTouch:['Rivets at the top','The paint has another shade.'],afiMud:['Brown spots','Below the seam.'],afiPlateR:['Round cover','With eight screws.'],afiNose:['Arrow','It points to the nose of the airplane.'],
 afiFit:['Tail fitting','It holds the tail on the fuselage.'],afiBolt:['Bolt','It goes through the lug.'],afiMir:['Mirror','Turn it.'],afiHandle:['Handle','It has a ball joint.'],
 afiJob:['Skin and job card','Read the card.'],afiDye:['Dye penetrant','Three cans and a cloth.'],afiMag:['Magnet and iron dust','A strong magnet with two legs.'],afiLens:['Magnifier and light','Ten times bigger.'],afiEddy:['Eddy current tester','A box with a screen and a probe.'],afiProbe:['Probe','A small coil sits in its tip.'],
 afiBeltA:['Belt A','Look at all of it.'],afiBeltB:['Belt B','Look at all of it.'],afiBeltC:['Belt C','Look at all of it.'],afiRail:['Seat rail','The seat slides on it.'],afiGauge:['Plug gauge','Its tip is as thick as the limit.'],afiHole1:['Hole 1','The seat pin can lock here.'],afiHole2:['Hole 2','The seat pin can lock here.'],afiHole3:['Hole 3','The seat pin can lock here.'],afiHole4:['Hole 4','The seat pin can lock here.'],afiHole5:['Hole 5','The seat pin can lock here.'],
 afiStab:['Tail surface','It is fixed.'],afiElev:['Elevator','It moves up and down.'],afiHinge:['Hinge','The elevator turns on it.'],afiWick:['Static wick','It lets static charge leave.'],afiStrapA:['Strap A','A braid of thin wires.'],afiStrapB:['Strap B','A braid of thin wires.'],afiStrapC:['Strap C','A braid of thin wires.'],afiEnt:['Log page','For your entry.'],afiLst:['Findings','Three things.']});
})();
