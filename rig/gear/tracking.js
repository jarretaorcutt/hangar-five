/* The shop of the lesson "Every part has a history".
   Rig.Gear.tracking() gives back {group, scene(name,how)} and the moving pieces. The product is the GB-40, a small worm gearbox. It comes in many sizes here: large on the bench to read its mark, small on the line, tiny on the board with all 24 units.
   The bar code is a real GS1-128, the carton code is a real ITF-14, and the square code is a real 18 by 18 Data Matrix. All of them carry an example number from the GS1 book. The check digit is worked out with the GS1 rule, see check().
   The units, lots and dates belong to this training shop. Which unit got which lot stands in one place, see UNITS. The search and its lights follow from that.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,titleBlock,TOP}=Rig.Kit,Y=TOP+.035;
/** The square code: (01)09506000134352(21)000231, 18 by 18 cells, the clear zone not counted. */
const DM='101010101010101010|110011110100010101|100010100100111110|101111110001101111|111011000010101100|100001010000000001|100100000010100010|101100100110110001|111010111001001010|110111101001010011|111000100111110000|111010010011100101|110101001010110100|111000101011011101|100110110000011100|101100011101010111|100001100110000100|111111111111111111'.split('|');
/** The same data as a GS1-128 bar code: widths of bars and spaces in turn. 178 modules. */
const C128='2112324111312221222212132311313141112122221221321123312133112132122122222222212123212213122331112';
const ITF=['00110','10001','01001','11000','00101','10100','01100','00011','10010','01010'];
/** The GS1 check digit: from the right, times 3, times 1, times 3 ... Then what is missing to the next multiple of ten. */
const products=d=>d.map((n,i)=>n*((d.length-i)%2?3:1)),check=d=>(10-products(d).reduce((a,b)=>a+b,0)%10)%10;
const NUMBER=[0,9,5,0,6,0,0,0,1,3,4,3,5];
/** The 24 units of this training week. h: housing lot, g: gear lot, s: sealant lot, to: where it is now. */
const HOUSE=['H-41','H-42','H-43'],GEARS=['G-07','G-08','G-09'],SEAL=['S-27','S-30'],TO=['CUSTOMER A','CUSTOMER B','WAREHOUSE'];
const UNITS=Array.from({length:24},(_,i)=>({sn:'000'+(221+i),h:HOUSE[i<8?0:i<16?1:2],g:GEARS[i<6?0:i<13?1:2],s:SEAL[i<9?0:1],to:TO[i<8?0:i<11?1:2]}));
const FAILED=[7,9,10];
Rig.TrackShop={UNITS,FAILED,NUMBER,check,products,DM,quiet:10,bad:'G-08'};

const drawDM=(g,x,y,s,c='#111')=>{const m=s/18;g.fillStyle=c;DM.forEach((r,j)=>{for(let i=0;i<18;i++)if(r[i]==='1')g.fillRect(x+i*m-.3,y+j*m-.3,m+.6,m+.6)})};
const draw128=(g,x,y,w,h,c='#111')=>{const m=w/178;let p=0;g.fillStyle=c;[...C128].forEach((d,i)=>{if(i%2===0)g.fillRect(x+p*m,y,d*m,h);p+=+d})};
/** Interleaved 2 of 5, wide bars 2.5 times the narrow ones. X is the narrow bar in pixels. Gives back its width. */
const drawITF=(g,x,y,X,h,d,c='#111')=>{const W=[1,1,1,1];for(let i=0;i<d.length;i+=2)for(let k=0;k<5;k++)W.push(ITF[d[i]][k]==='1'?2.5:1,ITF[d[i+1]][k]==='1'?2.5:1);W.push(2.5,1,1);let p=0;g.fillStyle=c;W.forEach((w,i)=>{if(i%2===0)g.fillRect(x+p*X,y,w*X,h);p+=w});return p*X};
const ITFW=120.5;

G.tracking=()=>{
 const H={},st={};H.st=st;let rig=null;const wake=()=>(rig||Rig.current?.rig)?.wake(300),shade=()=>(rig||Rig.current?.rig)?.shade();
 const cast=['aluminum',{color:'#b4bcc1',rough:.52}],mill=['steel',{color:'#dadfe2',rough:.3}],steel=['steel',{}],dark=['powder',{color:'#38444c'}],blue=['powder',{color:'#3f6b86'}],grey=['powder',{color:'#8f9a9f'}],yellow=['powder',{color:'#e2b21f'}],black=['plastic',{color:'#1b1f22',rough:.5}],pale=['plastic',{color:'#e4e6e2',rough:.5}],red=['plastic',{color:'#c8262b',rough:.4}],bronze=['brass',{color:'#c99a4a'}],card=['paper',{color:'#c39a68'}],white=['paper',{color:'#fbfaf4'}],wood=['wood',{color:'#c59a63'}],nickel=['chrome',{color:'#c9ced1',rough:.24}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true}),own=q=>{q.group.userData.keep=true;return q};
 const sign=(q,s,x,y,z,w,h,o={})=>{q.box(['aluminum',{color:o.back||'#22303a'}],w,h,.03,x,y,z,{r:.01});q.print(print(Math.round(w*260),Math.round(h*260),(g,a,b)=>text(g,s,a/2,b/2+b*.04,Math.min(b*(o.k||.62),a*.9/(s.length*.72)),o.color||'#f4f6f3',{a:'center',w:800})),w,h,x,y,z+.017)};
 const glow=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide});

 /** The gearbox GB-40. Its feet stand on y=0 and the shaft that turns the load comes out in front. pad: the words of its mark. Gives back its cover. */
 const box=(q,o={})=>{
  q.box(cast,2.9,1.86,2.1,0,1.07,0,{r:.16,s:4});
  for(const s of [-1,1]){q.box(cast,.9,.18,2.1,s*1.6,.09,0,{r:.05});for(const z of [-.72,.72]){q.cyl(['plastic',{color:'#15181a'}],.13,.012,s*1.77,.182,z,{seg:20});q.sleeve(mill,.2,.012,.07,s*1.77,.186,z,{seg:24});q.plate(cast,s>0?[[0,0],[.5,0,.05],[0,.95,.05]]:[[0,0],[0,.95,.05],[-.5,0,.05]],.13,s*1.42,.17,s>0?z*.35+.55*Math.sign(z):z*.35+.55*Math.sign(z),{bevel:.03})}}
  for(const y of [.3,.46,.62])q.box(cast,2.3,.05,.26,.12,y,1.09,{r:.02});
  // the open top: a flat machined ring, and the bronze gear in the dark
  q.plate(mill,form.rect(3.2,2.4,.18),.16,0,2.08,0,{holes:[form.rect(2.3,1.5,.2)],rot:[-PI/2,0,0],bevel:.02});q.box(['plastic',{color:'#1a1d1f',rough:.8}],2.3,.02,1.5,0,2.02,0,{r:.005});
  { const n=26,p=[];for(let i=0;i<n;i++){const a=i/n*2*PI,h=2*PI/n;p.push([Math.cos(a)*.86,Math.sin(a)*.86],[Math.cos(a+h*.16)*.97,Math.sin(a+h*.16)*.97],[Math.cos(a+h*.42)*.97,Math.sin(a+h*.42)*.97],[Math.cos(a+h*.58)*.86,Math.sin(a+h*.58)*.86])}q.plate(bronze,p,.34,-.3,1.3,0,{bevel:.015})}
  for(const x of [-1.36,0,1.36])for(const z of [-.96,.96])q.cyl(black,.055,.012,x,2.163,z,{seg:14});
  const c=own(q.at(0,2.16,0));c.plate(cast,form.rect(3.2,2.4,.18),.16,0,.08,0,{rot:[-PI/2,0,0],bevel:.03});for(const x of [-1.36,0,1.36])for(const z of [-.96,.96])c.bolts(steel,[[x,.16,z]],.1);c.box(cast,1.7,.06,1.0,0,.18,0,{r:.03});c.lathe(yellow,[[0,.2],[.12,.2,.03],[.14,0,.02],[0,0]],.45,.2,0,{seg:20});
  // out: the shaft with its key. in: the flange where the motor goes
  const X=-.75,YY=1.3;q.cyl(cast,.62,.26,X,YY,1.14,{axis:'z',seg:44,bevel:.05});for(let i=0;i<6;i++){const a=i*PI/3+.3;q.cyl(steel,.05,.05,X+Math.cos(a)*.48,YY+Math.sin(a)*.48,1.29,{axis:'z',seg:6})}q.sleeve(black,.36,.05,.12,X,YY,1.28,{axis:'z',seg:36});q.cyl(mill,.235,.95,X,YY,1.7,{axis:'z',seg:36,bevel:.03});q.box(steel,.1,.1,.55,X,YY+.225,1.83,{r:.02});
  q.cyl(cast,.52,.2,1.52,.92,0,{axis:'x',seg:40,bevel:.03});for(let i=0;i<4;i++){const a=i*PI/2+PI/4;q.cyl(black,.05,.02,1.625,.92+Math.cos(a)*.4,Math.sin(a)*.4,{axis:'x',seg:12})}q.cyl(mill,.13,.5,1.8,.92,0,{axis:'x',seg:24});
  q.box(mill,1.34,1.0,.07,.72,1.44,1.075,{r:.02});
  if(o.pad)q.print(print(536,400,(g,w,h)=>o.pad.forEach((s,i)=>text(g,s,26,64+i*92,60,'#1f2529',{w:800}))),1.34,1.0,.72,1.44,1.113);
  return c.group};

 const COL=[20,365,525,640,800,1115,1400];
 /** Which units get a yellow frame when n are held: first the ones with the bad lot, then the rest. */
 const RANK=[...UNITS.keys()].sort((a,b)=>(UNITS[b].g===Rig.TrackShop.bad)-(UNITS[a].g===Rig.TrackShop.bad)||a-b),heldBy=(i,n)=>RANK.indexOf(i)<n;

 H.group=Rig.gear((k,part)=>{
  const bench=Rig.Kit.bench(part);H.bench=bench.group;

  /* ---- one large gearbox: marks, codes, places ---- */
  { const q=own(part('bigBox',1.7,Y,-.2));H.big=q.group;H.cover=box(q);
   const line=(n,s,y,b)=>{const r=own(q.part(n,.72,y,1.116));r.print(print(520,88,(g,w,h)=>text(g,s,10,h/2+3,66,'#1f2529',{w:b||800})),1.26,.213,0,0,0)};
   line('idPart','P/N  GB-40',1.79);line('idLot','LOT  H-42',1.555);line('idSerial','S/N  000231',1.32);line('idDate','12 DEC 2026',1.085);H.lines=['idPart','idLot','idSerial','idDate'].map(n=>q.group.getObjectByName(n));
   const s=.8/18,L=[];DM.forEach((r,j)=>{for(let i=0;i<18;i++)if(r[i]==='1')L.push([.72+(i-8.5)*s,1.44-(j-8.5)*s,1.113])});H.dots=q.many(['plastic',{color:'#3a4145',rough:.7}],form.cyl(.019,.006,{seg:10,bevel:0}).clone().rotateX(PI/2),L);H.dots.userData.shell=true;H.dotsAll=L.length}
  { // two of its brothers from the same housing lot
   const q=own(part('brothers',0,Y,0));H.trio=q.group;[['000230',-.0],['000232',1]].forEach(([s,i])=>{const u=q.at(i?5.0:-1.6,0,.1);u.group.scale.setScalar(.8);box(u,{pad:['P/N  GB-40','LOT  H-42','S/N  '+s,'12 DEC 2026']})})}
  { // the three codes that might fit
   const cardOf=(n,x,y,z,w,h,f)=>{const q=own(part(n,x,y,z));q.box(['aluminum',{color:'#9aa4a9'}],w+.1,h+.1,.05,0,0,-.035,{r:.02});q.print(Rig.print(Math.round(w*340),Math.round(h*340),(g,a,b)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,a,b);f(g,a,b)}),w,h,0,0,-.008);return q};
   const U=2.5*340;H.long=cardOf('codeLong',1.7,5.55,-.3,5.5,1.5,(g,w,h)=>{draw128(g,(w-1.78*U)/2,40,1.78*U,270);text(g,'(01)09506000134352(21)000231',w/2,350,54,'#111',{a:'center',w:600});text(g,'1.98 in wide with its clear zone',w/2,440,58,'#1f6fae',{a:'center',w:800})}).group;
   H.tiny=cardOf('codeTiny',4.75,3.75,.6,1.9,1.15,(g,w,h)=>{draw128(g,(w-.45*U)/2,50,.45*U,120);text(g,'the same bars,',w/2,235,54,'#1f6fae',{a:'center',w:800});text(g,'pressed to 0.50 in',w/2,310,54,'#1f6fae',{a:'center',w:800})}).group;
   H.dmCard=cardOf('codeDM',4.75,2.35,.6,1.9,1.15,(g,w,h)=>{drawDM(g,40,(h-.18*U)/2,.18*U);text(g,'0.20 in',w*.68,150,66,'#1f6fae',{a:'center',w:800});text(g,'square',w*.68,235,66,'#1f6fae',{a:'center',w:800})}).group;
   const q=own(part('dmLabel'));H.dmFly=q.group;q.print(Rig.print(360,360,(g,w)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,w);drawDM(g,18,18,w-36)}),.5,.5,0,0,0)}
  { // the marking head
   const q=own(part('peenHead'));H.peen=q.group;q.lathe(['steel',{color:'#6b7479'}],[[0,.34],[.07,.34],[.012,0,.004],[0,0]],0,0,.34,{rot:[-PI/2,0,0],seg:16});q.cyl(nickel,.13,.3,0,0,.48,{axis:'z',seg:24});q.cyl(yellow,.24,.75,0,0,1.0,{axis:'z',seg:32,bevel:.05});q.cyl(black,.19,.4,0,0,1.55,{axis:'z',seg:28,bevel:.05});q.wire(['rubber',{color:'#2b62a8'}],[V(0,0,1.7),V(.1,.05,2.1),V(.5,-.3,2.5),V(1.0,-1.0,2.6)],.05,{seg:8});q.print(print(300,90,(g,w,h)=>text(g,'DOT PEEN',w/2,h/2+3,52,'#15181a',{a:'center',w:800})),.6,.18,0,.243,1.0,[-PI/2,0,PI/2])}

  /* ---- a carton with a large label: clear zone and check digit ---- */
  { const q=own(part('carton',2.0,Y,-.7));H.carton=q.group;q.box(card,6.4,4.6,3.4,0,2.3,0,{r:.04});q.box(['plastic',{color:'#d8c08a',rough:.35}],1.0,.012,3.42,0,4.606,0,{r:.003});q.box(['plastic',{color:'#d8c08a',rough:.35}],1.0,.8,.012,0,4.22,1.703,{r:.003});
   const l=own(part('bigLabel',2.0,Y+2.15,1.03));H.labelG=l.group;l.box(white,5.7,3.7,.012,0,0,-.008,{r:.003});H.label=live(1710,1110,(g,w,h,o)=>labelArt(g,w,h,o));H.label.m.roughness=.8;l.print(H.label.m,5.7,3.7,0,0,0)}

  /* ---- the handheld scanner. It points along +z ---- */
  { const q=own(part('scanner'));H.scanner=q.group;q.box(yellow,.5,.36,.85,0,0,-.45,{r:.1,s:4});q.box(black,.54,.4,.24,0,0,-.1,{r:.08,s:3});q.box(['smoked',{}],.38,.22,.03,0,0,.03,{r:.01});q.box(black,.3,.95,.36,0,-.6,-.6,{r:.1,s:4,rot:[.22,0,0]});q.box(red,.12,.24,.08,0,-.33,-.36,{r:.03});q.box(black,.36,.06,.3,0,.19,-.55,{r:.02});H.led=new T.MeshBasicMaterial({color:'#3a4a3f'});q.box(H.led,.2,.03,.1,0,.225,-.55,{r:.01});
   const b=own(q.at(0,0,0));H.beam=b.group;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([0,0,.05,-.6,0,1.55,.6,0,1.55],3));const m=b.add(g,glow('#ff2a1f',.3));m.castShadow=false;const l=b.box(new T.MeshBasicMaterial({color:'#ff3b2f'}),1.2,.03,.03,0,0,1.54,{r:.01});l.castShadow=false}

  /* ---- a weak mark, a phone, and ten tries ---- */
  { const q=own(part('weakPlate',.2,Y,-.1));H.weak=q.group;q.box(dark,1.4,.12,1.0,0,.06,-.25,{r:.03});q.box(mill,2.7,2.7,.12,0,1.5,0,{r:.04});q.print(Rig.print(800,800,(g,w)=>{g.fillStyle='#c3c9cc';g.fillRect(0,0,w,w);const r=Rig.rng(3);for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()>.5?'255,255,255':'120,128,132'},.16)`;g.fillRect(0,r()*w,w,1+r()*3)}drawDM(g,110,110,w-220,'#a0a7ab');for(let i=0;i<46;i++){g.fillStyle='rgba(196,202,205,.9)';g.fillRect(110+r()*560,110+r()*560,8+r()*34,3+r()*9)}}),2.5,2.5,0,1.5,.065);sign(q,'WORN MARK',0,3.1,0,1.7,.3)}
  { const q=own(part('phone',2.95,Y+1.75,.5,[0,-.2,0]));H.phone=q.group;q.box(black,1.62,3.2,.14,0,0,0,{r:.07,s:4});q.box(['aluminum',{color:'#7e888d'}],1.66,3.24,.09,0,0,0,{r:.045,s:3});H.phoneLcd=live(480,960,(g,w,h,o)=>{g.fillStyle='#0e151a';g.fillRect(0,0,w,h);g.fillStyle='#c3c9cc';g.fillRect(30,130,w-60,420);drawDM(g,90,190,300,'#9aa1a5');g.strokeStyle=o.ok?'#35d07a':'#e9c23a';g.lineWidth=10;for(const [x,y,a,b] of [[70,170,1,1],[410,170,-1,1],[70,510,1,-1],[410,510,-1,-1]]){g.beginPath();g.moveTo(x+60*a,y);g.lineTo(x,y);g.lineTo(x,y+60*b);g.stroke()}text(g,'CAMERA',w/2,70,46,'#dfe6ea',{a:'center'});if(o.ok){g.fillStyle='#1d5a3a';g.fillRect(30,600,w-60,280);text(g,'READ',w/2,665,72,'#fff',{a:'center',w:800});text(g,'S/N 000231',w/2,760,52,'#d8f2e2',{a:'center'});text(g,'after 9 seconds',w/2,830,40,'#b3dcc4',{a:'center'})}},{glow:.7});q.print(H.phoneLcd.m,1.48,2.96,0,0,.073);q.box(dark,.9,.1,.9,0,-1.7,-.1,{r:.03})}
  { const q=own(part('triesBoard',5.35,Y+1.9,-.1,[0,-.28,0]));H.tries=q.group;q.box(dark,2.9,3.5,.12,0,0,-.08,{r:.05});for(const s of [-1,1])q.box(dark,.12,1.9,.12,s*.9,-1.0,-.18,{r:.02});H.triesLcd=live(840,1020,(g,w,h,o)=>{g.fillStyle='#101a21';g.fillRect(0,0,w,h);text(g,'LINE SCANNER',w/2,70,68,'#eef3f0',{a:'center',w:800});text(g,'10 tries',w/2,145,50,'#9fb0b8',{a:'center'});const R=[0,0,1,0,0,0,1,0,0,0],n=o.n||0;for(let i=0;i<10;i++){const x=70+(i%5)*146,y=220+Math.floor(i/5)*170;g.fillStyle=i<n?(R[i]?'#1f8a4c':'#a62a22'):'#22323c';g.fillRect(x,y,116,130);if(i<n)text(g,R[i]?'YES':'NO',x+58,y+68,46,'#fff',{a:'center',w:800})}text(g,n<10?'...':'2 of 10 read',w/2,640,82,n<10?'#9fb0b8':'#ff9d8f',{a:'center',w:800});if(n>=10&&o.v){text(g,'Contrast 14 %',w/2,760,64,'#ffd36a',{a:'center',w:800});text(g,'Needed: 20 % or more',w/2,835,50,'#9fb0b8',{a:'center'});text(g,'REJECT THE MARK',w/2,935,66,'#ff9d8f',{a:'center',w:800})}},{glow:.9});H.triesLcd.m.color.set('#000');q.print(H.triesLcd.m,2.7,3.28,0,0,-.012)}

  /* ---- the line: press, seal, leak test ---- */
  const lamps=[];const tower=(q,x,y,z)=>{q.cyl(dark,.04,1.0,x,y-.5,z,{seg:12});const L=['#e23a2c','#f0b429','#2fbf62'].map((c,i)=>{const m=new T.MeshBasicMaterial({color:'#333'});q.cyl(m,.11,.17,x,y+.42-i*.18,z,{seg:24,bevel:.015});return[m,c]});q.cyl(black,.12,.05,x,y+.54,z,{seg:24});lamps.push(L)};
  { const q=own(part('pressSt',-2.5,Y,-1.0));H.stA=q.group;q.box(blue,1.7,.24,1.7,0,.12,0,{r:.05});q.box(steel,1.0,.12,1.0,0,.3,.2,{r:.02});q.box(blue,.6,3.0,.55,0,1.6,-.6,{r:.08});q.box(blue,.62,.8,1.5,0,2.85,-.1,{r:.1});const r=own(q.at(0,2.1,.35));H.ram=r.group;r.box(steel,.26,1.9,.26,0,.4,0,{r:.03});for(let i=0;i<14;i++)r.box(['steel',{color:'#6a7378'}],.2,.05,.05,0,-.1+i*.09,.14,{r:.008});r.cyl(steel,.24,.12,0,-.58,0,{seg:28});
   q.cyl(steel,.13,1.0,.45,2.85,.05,{axis:'x',seg:20});q.ring(black,.62,.055,.95,2.85,.05,{axis:'x',seg:44});for(let i=0;i<3;i++)q.box(steel,.05,1.2,.07,.95,2.85,.05,{r:.02,rot:[i*PI/3,0,0]});sign(q,'10  PRESS',0,.13,.862,1.3,.2);tower(q,-.75,3.9,-.6)}
  { const q=own(part('sealSt',1.0,Y,-1.0));H.stB=q.group;q.box(grey,1.9,.24,1.7,0,.12,0,{r:.05});q.box(['aluminum',{}],1.3,.1,1.1,0,.28,.15,{r:.02});q.box(dark,.12,3.6,.12,-.8,1.9,-.65,{r:.02});q.box(dark,1.9,.12,.12,.1,3.65,-.65,{r:.02});
   const c=own(q.at(-.35,2.35,.05,[0,0,.25]));c.cyl(pale,.17,1.3,0,.1,0,{seg:28});c.lathe(pale,[[0,0],[.13,0],[.03,-.5],[0,-.5]],0,-.55,0,{seg:20});c.cyl(red,.175,.14,0,.6,0,{seg:28});c.cyl(nickel,.19,.1,0,.8,0,{seg:28});q.wire(['rubber',{color:'#2b62a8'}],[V(-.55,3.2,.05),V(-.6,3.6,-.2),V(-.75,3.3,-.6)],.04);
   q.cyl(yellow,.14,.14,.6,3.45,-.1,{axis:'x',seg:26});q.box(dark,.05,.05,.7,.6,3.6,-.35,{r:.01});q.cyl(black,.012,.7,.6,3.05,-.1,{seg:6});q.cyl(['plastic',{color:'#e07a1f'}],.12,.7,.6,2.4,-.1,{seg:26,bevel:.03});q.cyl(black,.09,.3,.6,1.95,-.1,{seg:22});q.cyl(nickel,.03,.35,.6,1.65,-.1,{seg:12});sign(q,'20  SEAL AND CLOSE',0,.13,.862,1.7,.2);tower(q,.85,3.9,-.65)}
  { const q=own(part('testSt',4.6,Y,-1.0));H.stC=q.group;q.box(grey,2.1,.24,1.7,0,.12,0,{r:.05});q.box(['aluminum',{}],1.5,.1,1.2,0,.28,.1,{r:.02});for(const x of [-.95,.95])q.box(dark,.12,2.5,1.4,x,1.45,-.05,{r:.03});q.box(dark,2.02,.6,1.4,0,2.75,-.05,{r:.05});q.box(dark,1.9,2.3,.08,0,1.4,-.72,{r:.02});
   q.cyl(nickel,.27,.1,-.55,2.76,.68,{axis:'z',seg:36});q.print(Rig.print(300,300,(g,w)=>{const m=w/2;g.fillStyle='#fff';g.beginPath();g.arc(m,m,145,0,7);g.fill();g.strokeStyle='#16212b';g.lineWidth=8;for(let i=0;i<=8;i++){const a=PI*.75+i*PI*1.5/8;g.beginPath();g.moveTo(m+Math.cos(a)*108,m+Math.sin(a)*108);g.lineTo(m+Math.cos(a)*134,m+Math.sin(a)*134);g.stroke()}text(g,'psi',m,m+75,40,'#16212b',{a:'center'});g.strokeStyle='#c8262b';g.lineWidth=10;g.beginPath();g.moveTo(m,m);g.lineTo(m+70,m-72);g.stroke()},{transparent:true}),.46,.46,-.55,2.76,.735);
   H.testLcd=live(420,180,(g,w,h,o)=>{const c={lock:['#7a1a14','LOCKED'],ready:['#1b3a4a','READY'],run:['#7a5a10','TESTING'],pass:['#155a34','PASS']}[o.s||'ready'];g.fillStyle=c[0];g.fillRect(0,0,w,h);text(g,c[1],w/2,h/2+5,84,'#fff',{a:'center',w:800})},{glow:.7});q.print(H.testLcd.m,1.05,.45,.35,2.76,.655);q.wire(['rubber',{color:'#2b62a8'}],[V(-.4,2.4,.1),V(-.5,1.9,.3),V(-.1,1.7,.2)],.045);sign(q,'30  LEAK TEST',0,.13,.862,1.5,.2);tower(q,.85,4.0,-.5)}
  H.lamps=lamps;
  { const q=own(part('unitA',2.2,Y,1.9));H.unit=q.group;const u=q.at(0,0,0);u.group.scale.setScalar(.42);H.unitCover=box(u);u.print(Rig.print(300,240,(g,w,h)=>{g.fillStyle='#dadfe2';g.fillRect(0,0,w,h);drawDM(g,60,30,180,'#22282b')}),1.2,.96,.72,1.44,1.114)}
  { const q=own(part('badge',.75,Y,1.9,[-.35,.1,0]));H.badge=q.group;q.box(pale,1.0,1.4,.05,0,.72,0,{r:.024,s:3});q.print(Rig.print(400,560,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);g.fillStyle='#1f6fae';g.fillRect(0,0,w,110);text(g,'OPERATOR',w/2,58,58,'#fff',{a:'center',w:800});g.fillStyle='#c8d2d8';g.fillRect(120,140,160,180);g.fillStyle='#7d8c95';g.beginPath();g.arc(200,205,42,0,7);g.fill();g.beginPath();g.ellipse(200,320,74,66,0,PI,0);g.fill();text(g,'E-1187',w/2,370,64,'#16212b',{a:'center',w:800});draw128(g,40,420,320,100)}),.94,1.33,0,.72,.028);q.wire(['cloth',{color:'#2b5f8a'}],[V(-.1,1.4,0),V(-.5,1.5,-.4),V(-.3,.6,-1.0),V(.4,.7,-1.0),V(.4,1.5,-.35),V(.1,1.4,0)],.035,{seg:6})}
  { const q=own(part('traveler',-.9,Y,1.9,[-.45,0,0]));H.trav=q.group;q.box(['wood',{color:'#a87c4b'}],1.5,1.95,.06,0,.98,-.02,{r:.02});q.box(nickel,.6,.16,.1,0,1.88,.05,{r:.03});q.print(Rig.print(560,720,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);text(g,'WORK ORDER',w/2,96,64,'#16212b',{a:'center',w:800});text(g,'WO-5521',w/2,170,66,'#1f6fae',{a:'center',w:800});draw128(g,50,215,460,90);['10  PRESS','20  SEAL AND CLOSE','30  LEAK TEST','40  SHIP'].forEach((s,i)=>{g.strokeStyle='#16212b';g.lineWidth=4;g.strokeRect(50,345+i*66,40,40);text(g,s,112,367+i*66,38,'#16212b')});titleBlock(g,w-20,h-14,w-40,82,{title:'GEARBOX GB-40',no:'H5-GB-40',rev:'C'})}),1.38,1.77,0,.95,.013)}
  { const q=own(part('gearBin',4.2,Y,1.9));H.bin=q.group;const m=['plastic',{color:'#2d6ea8',rough:.45}];q.box(m,1.5,.05,1.1,0,.03,0,{r:.015});q.box(m,1.5,.85,.05,0,.43,-.53,{r:.015});q.box(m,1.5,.62,.05,0,.33,.53,{r:.015});for(const s of [-1,1])q.box(m,.05,.8,1.1,s*.73,.42,0,{r:.015});for(let i=0;i<5;i++)for(const y of [0,1])q.sleeve(bronze,.24,.12,.14,(i-2)*.27,.3+y*.38,-.12+(i%2)*.12,{rot:[PI/2+.25,0,(i%3-1)*.15],seg:26});q.print(Rig.print(520,200,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);text(g,'GEAR   LOT G-08',w/2,50,54,'#16212b',{a:'center',w:800});draw128(g,40,90,440,90)}),1.36,.523,0,.33,.558)}

  /* ---- the screen with the record of one unit ---- */
  { const q=own(part('recScreen',1.6,7.65,-2.3));H.screen=q.group;q.box(dark,8.3,3.5,.14,0,0,-.09,{r:.06});for(const s of [-1,1])q.box(dark,.18,6.0,.16,s*2.9,-2.95,-.2,{r:.03});H.rec=live(1640,680,(g,w,h,o)=>recArt(g,w,h,o),{glow:1});H.rec.m.color.set('#000');H.rec.m.roughness=1;q.print(H.rec.m,8.1,3.36,0,0,-.012);
   H.rows=['recPress','recSeal','recTest','recShip'].map((n,i)=>{const r=own(q.part(n,0,.42-i*.43,.004)),l=live(1600,80,(g,w,h,o)=>rowArt(g,w,h,o,i),{glow:1});l.m.color.set('#000');l.m.roughness=1;r.print(l.m,7.9,.395,0,0,0);return l})}

  /* ---- sealant on the shelf ---- */
  { const q=own(part('shelf',0,Y,-.4));H.shelf=q.group;q.box(grey,8.6,.1,1.5,1.7,.55,-.2,{r:.02});q.box(grey,8.6,.1,1.5,1.7,3.75,-.2,{r:.02});q.box(grey,8.6,3.7,.06,1.7,1.9,-.95,{r:.01});for(const x of [-2.6,6.0])q.box(dark,.1,3.85,1.5,x,1.92,-.2,{r:.02});sign(q,'TODAY   12 DEC 2026',1.7,4.35,.45,4.4,.62,{back:'#1f6fae'});for(const x of [.4,3])q.box(dark,.06,.4,.06,x,3.95,.42,{r:.01})}
  const tube=(n,x,lot,use,o={})=>{const q=own(part(n,x,Y+.6,-.35));q.cyl(pale,.36,1.7,0,1.05,-.25,{seg:36});q.lathe(pale,[[0,.7],[.05,.7],[.1,.3],[.34,.06,.03],[.36,0],[0,0]],0,1.9,-.25,{seg:30});q.cyl(['plastic',{color:o.hold||o.old?'#7a8389':'#2f7d52'}],.365,.28,0,1.62,-.25,{seg:36});q.box(white,1.62,1.3,.03,0,.7,.22,{r:.008});q.print(Rig.print(648,520,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);text(g,'SEALANT',w/2,60,60,'#4a565d',{a:'center',w:800});text(g,'LOT '+lot,w/2,150,82,'#16212b',{a:'center',w:800});g.fillStyle='#16212b';g.fillRect(40,215,w-80,5);text(g,'USE BY',w/2,285,56,'#4a565d',{a:'center',w:800});text(g,use,w/2,385,86,'#16212b',{a:'center',w:800})}),1.62,1.3,0,.7,.237);if(o.hold){q.box(['paper',{color:'#c8262b'}],.95,.5,.02,.38,1.65,.34,{r:.01,rot:[0,0,-.12]});q.print(print(380,200,(g,w,h)=>text(g,'HOLD',w/2,h/2+4,120,'#fff',{a:'center',w:900})),.95,.5,.38,1.65,.352,[0,0,-.12])}return q.group};
  H.tubes=[tube('tubeOld',-1.35,'S-28','30 NOV 2026'),tube('tubeHold',.7,'S-29','20 JAN 2027',{hold:1}),tube('tubeNew',2.75,'S-31','5 JUN 2027'),tube('tubeGood',4.8,'S-30','10 FEB 2027')];

  /* ---- the gate that reads tags ---- */
  { const q=own(part('gate',0,0,0));H.gate=q.group;for(const s of [-1,1]){const x=1.2+s*2.6;q.box(dark,.7,.08,1.0,x,.04,0,{r:.02});q.box(['aluminum',{color:'#aeb6bb'}],.22,5.4,.3,x,2.7,0,{r:.03});for(const y of [1.5,3.6]){q.box(pale,.16,1.15,1.15,x-s*.2,y,0,{r:.05,s:3});q.wire(black,[V(x-s*.1,y,.3),V(x+s*.02,y-.4,.32),V(x,y-.9,.17)],.03)}q.box(yellow,.3,.9,.36,x,.55,0,{r:.03})}q.box(['aluminum',{color:'#aeb6bb'}],5.4,.26,.3,1.2,5.5,0,{r:.03});
   q.box(dark,4.2,1.1,.12,1.2,6.25,.02,{r:.04});H.gateLcd=live(1080,280,(g,w,h,o)=>{g.fillStyle='#101a21';g.fillRect(0,0,w,h);text(g,'GATE 2',30,52,50,'#9fb0b8',{w:800});const L=o.l||['WAITING FOR A TAG'];L.forEach((s,i)=>text(g,s[0]==='!'?s.slice(1):s,30,130+i*88,L.length>1?64:78,s[0]==='!'?'#ff9d8f':o.ok?'#7fe0a4':'#eef3f0',{w:800}))},{glow:1});H.gateLcd.m.color.set('#000');q.print(H.gateLcd.m,4.0,1.04,1.2,6.25,.083)}
  const pallet=(q,x,z)=>{for(const i of [-1,-.5,0,.5,1])q.box(wood,3.4,.09,.42,x,.42,z+i*1.05,{r:.012});for(const i of [-1,0,1])q.box(wood,.2,.28,2.5,x+i*1.5,.24,z,{r:.015});for(const i of [-1,0,1])q.box(wood,3.4,.07,.3,x,.06,z+i*1.05,{r:.012})};
  { const q=own(part('palletOurs',0,0,0));H.ours=q.group;pallet(q,1.2,.2)}
  { const q=own(part('drum',.15,.47,.2));H.drum=q.group;q.lathe(['plastic',{color:'#2b62a8',rough:.35}],[[0,1.95],[.62,1.95,.06],[.68,1.85,.05],[.68,1.35,.04],[.72,1.3,.03],[.68,1.25,.04],[.68,.65,.04],[.72,.6,.03],[.68,.55,.04],[.68,.05,.08],[0,0]],0,0,0,{seg:44});q.cyl(black,.1,.08,.3,1.98,.1,{seg:20});q.print(print(360,240,(g,w,h)=>{g.fillStyle='#f4f6f3';g.fillRect(0,0,w,h);text(g,'COOLANT',w/2,85,52,'#16212b',{a:'center',w:800});text(g,'mostly water',w/2,170,38,'#16212b',{a:'center'})}),.8,.53,0,.42,.7)}
  { const q=own(part('steelBox',2.15,.47,-.35));H.steelBox=q.group;q.box(['galv',{}],1.35,1.55,1.2,0,.78,0,{r:.04});for(const y of [.3,.78,1.26])q.box(['galv',{}],1.39,.05,1.24,0,y,0,{r:.015});sign(q,'STEEL PARTS',0,1.28,.625,1.05,.2)}
  { const q=own(part('paperBox',2.15,.47,.95));H.paperBox=q.group;q.box(card,1.35,1.0,.95,0,.5,0,{r:.02});q.box(['plastic',{color:'#d8c08a',rough:.35}],.3,.008,.96,0,1.004,0,{r:.002});q.print(print(300,90,(g,w,h)=>text(g,'12 GEARBOXES',w/2,h/2,28,'#4a3414',{a:'center',w:800})),.9,.27,0,.16,.477)}
  { const q=own(part('dockWall',5.0,0,-.4));H.wall=q.group;q.box(['drywall',{}],.16,4.4,4.2,0,2.2,0,{r:.01});for(const z of [-2.05,2.05])q.box(wood,.2,4.4,.12,0,2.2,z,{r:.01})}
  { const q=own(part('palletNext',6.9,0,-.2));H.next=q.group;pallet(q,0,0);for(const [x,y,z] of [[-.75,0,-.5],[.75,0,-.5],[-.75,0,.6],[.75,0,.6],[-.75,1,-.5],[.75,1,-.5]])q.box(card,1.35,.95,1.0,x,.95+y*.97,z,{r:.02});q.print(print(300,150,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);text(g,'PALLET 18',w/2,h/2+3,42,'#16212b',{a:'center',w:800})}),.95,.48,-.75,.95,1.105)}
  { const q=own(part('rfTag'));H.tag=q.group;q.box(['paper',{color:'#fdfdfa'}],1.0,.5,.02,0,0,0,{r:.008});q.print(print(500,250,(g,w,h)=>{g.strokeStyle='#8a6a3a';g.lineWidth=9;for(const s of [-1,1]){g.beginPath();let x=w/2+s*20;g.moveTo(x,h/2);for(let i=0;i<5;i++){g.lineTo(x+s*0,h/2-(i%2?-1:1)*56);x+=s*38;g.lineTo(x,h/2-(i%2?-1:1)*56)}g.lineTo(x,h/2);g.stroke()}g.fillStyle='#16212b';g.fillRect(w/2-17,h/2-17,34,34)}),1.0,.5,0,0,.0115)}
  { const q=own(part('waves'));H.waves=q.group;H.waveM=[0,1,2].map(()=>glow('#39c0ff',.2));for(const s of [-1,1])H.waveM.forEach((m,i)=>{const o=q.add(new T.SphereGeometry(1,28,14,0,PI*2,0,PI*.26),m,1.2+s*2.35,2.5,0,[0,0,s>0?PI/2:-PI/2]);o.userData.keep=true;o.userData.r=i;o.castShadow=false})}
  { const q=own(part('meshFence',4.72,0,-.2));H.fence=q.group;for(const z of [-2.1,2.1])q.box(yellow,.1,4.5,.1,0,2.25,z,{r:.02});for(const y of [.15,2.3,4.45])q.box(yellow,.08,.08,4.2,0,y,0,{r:.015});q.many(['galv',{}],form.box(.022,4.2,.022,.004,1),Array.from({length:27},(_,i)=>[0,2.3,-1.95+i*.15]));q.many(['galv',{}],form.box(.022,.022,4.1,.004,1),Array.from({length:27},(_,i)=>[0,.32+i*.153,0]));q.wire(['rubber',{color:'#2f8a4b'}],[V(0,.3,2.1),V(.05,.08,2.3),V(-.3,.03,2.7)],.04)}

  /* ---- the board with all lots and units ---- */
  { const q=own(part('treeBoard',1.75,4.62,-1.2));H.tree=q.group;q.box(['aluminum',{color:'#8d979d'}],9.5,5.9,.1,0,0,-.08,{r:.05});for(const s of [-1,1])q.box(dark,.5,.1,1.3,s*3.6,-2.93,.1,{r:.03});H.map=live(1860,1140,(g,w,h,o)=>mapArt(g,w,h,o),{glow:1});H.map.m.color.set('#000');H.map.m.roughness=1;q.print(H.map.m,9.3,5.7,0,0,-.02);
   H.lots=[...HOUSE,...GEARS,...SEAL].map((n,i)=>{const p=LOTAT(i),r=own(q.part('lot'+n.replace('-',''),p[0],p[1],.05));r.box(['aluminum',{color:'#cfd5d8'}],1.6,.46,.06,0,0,0,{r:.025,s:3});const l=live(480,138,(g,w,h,o)=>{g.fillStyle=o.on==='bad'?'#a62a22':o.on?'#c77f10':'#e4e8e6';g.fillRect(0,0,w,h);const c=o.on?'#fff':'#16212b';text(g,n,24,h/2+4,78,c,{w:800});text(g,['housing','gear','sealant'][i<3?0:i<6?1:2],w-20,h/2+4,44,c,{a:'right',w:600})});r.print(l.m,1.54,.41,0,0,.032);return{n,l}});
   const m=form.merge([[form.box(2.9,1.9,2.1,.12,1),new T.Matrix4().makeTranslation(0,1.05,0)],[form.box(4.0,.18,2.1,.04,1),new T.Matrix4().makeTranslation(0,.09,0)],[form.box(3.2,.3,2.4,.05,1),new T.Matrix4().makeTranslation(0,2.15,0)],[form.cyl(.6,.3,{seg:20,steps:1}),new T.Matrix4().makeRotationX(PI/2).setPosition(-.75,1.3,1.15)]]),sh=form.merge([[form.cyl(.235,1.0,{seg:14,steps:1}),new T.Matrix4().makeRotationX(PI/2).setPosition(-.75,1.3,1.7)],[form.box(1.3,1.0,.08,.02,1),new T.Matrix4().makeTranslation(.72,1.44,1.09)]]),L=UNITS.map((_,i)=>{const p=UNITAT(i);return[p[0],p[1]-.12,.05,.22,-.3,0,.155]});
   q.many(cast,m,L).userData.shell=true;q.many(mill,sh,L).userData.shell=true}

  /* ---- two with one number ---- */
  const twin=(n,x,lot,note)=>{const q=own(part(n,x,Y,-.5));const u=q.at(0,0,0);u.group.scale.setScalar(.72);box(u);u.print(Rig.print(300,240,(g,w,h)=>{g.fillStyle='#dadfe2';g.fillRect(0,0,w,h);drawDM(g,60,30,180,'#22282b')}),1.2,.96,.72,1.44,1.114);q.box(['aluminum',{color:'#9aa4a9'}],2.7,1.55,.05,0,.82,1.72,{r:.02,rot:[-.2,0,0]});q.print(Rig.print(810,465,(g,w,h)=>{g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);g.fillStyle='#22303a';g.fillRect(0,0,w,86);text(g,'THE MARK SAYS',w/2,46,52,'#f4f6f3',{a:'center',w:800});['P/N  GB-40','LOT  '+lot,'S/N  000231'].forEach((s,i)=>text(g,s,60,158+i*110,86,'#16212b',{w:800}))}),2.62,1.5,0,.825,1.751,[-.2,0,0]);return q.group};
  H.twins=[twin('twinA',-.2,'H-42'),twin('twinB',3.9,'H-49')];
  { const q=own(part('holdTag'));H.holdTag=q.group;q.box(red,1.3,.7,.03,0,0,0,{r:.02});q.print(print(520,280,(g,w,h)=>{text(g,'HOLD',w/2,110,130,'#fff',{a:'center',w:900});text(g,'do not use, do not return',w/2,225,38,'#fff',{a:'center',w:700})}),1.3,.7,0,0,.018)}
 },{scale:1});

 function LOTAT(i){return[-3.65,2.05-i*.5-(i>2?.18:0)-(i>5?.18:0)]}
 function UNITAT(i){return[-1.72+(i%6)*.72,1.62-Math.floor(i/6)*1.08]}

 /* ---------- pictures ---------- */
 function labelArt(g,w,h,o){
  g.fillStyle='#fdfdfa';g.fillRect(0,0,w,h);const ink='#111',d=[...NUMBER];
  if(o.mode==='digit'){
   if(o.wrong)d[10]=7;const P=products(d),S=P.reduce((a,b)=>a+b,0),n=o.n??0,ok=(S+n)%10===0,cw=112,x0=70;
   text(g,'GTIN  of the GB-40',x0,58,54,'#4a565d',{w:800});
   const cell=(x,y,t,b,c,p=70)=>{if(b){g.fillStyle=b;g.fillRect(x+4,y,cw-8,96)}text(g,t,x+cw/2,y+51,p,c,{a:'center',w:800})};
   d.forEach((v,i)=>{const x=x0+i*cw,t=(13-i)%2===1;cell(x,105,v,o.wrong&&i===10?'#f3c4bd':'#e4ebee','#16212b');cell(x,212,t?'\u00d73':'\u00d71',null,t?'#1f6fae':'#7d8c95',48);cell(x,290,P[i],'#dcefe3','#16212b',62)});
   cell(x0+13*cw+4,105,o.wrong?2:n,ok&&!o.wrong?'#2f9a5b':'#c8262b','#fff');text(g,'check',x0+13.5*cw+4,238,38,'#c8262b',{a:'center',w:800});
   text(g,`Sum of the products:  ${S}`,x0,462,64,'#16212b',{w:800});const m=o.wrong?2:n,good=(S+m)%10===0;text(g,`${S} + ${m} = ${S+m}`,x0,556,84,good?'#1f7d46':'#b3231b',{w:800});text(g,good?'a multiple of ten: GOOD':'not a multiple of ten: REFUSED',x0+560,560,60,good?'#1f7d46':'#b3231b',{w:800});
   const X=9,W=drawITF(g,(w-ITFW*X)/2,650,X,300,[...d,m]);g.fillStyle=ink;g.fillRect((w-W)/2-40,630,W+80,20);g.fillRect((w-W)/2-40,950,W+80,20);text(g,[...d].join('')+m,w/2,1040,78,ink,{a:'center',w:700});return}
  const X=9,m=o.q??1,x=(w-ITFW*X)/2,ok=m>=10;g.fillStyle='#d8531f';g.fillRect(0,150,x-m*X,640);g.fillRect(x+ITFW*X+m*X,150,w,640);g.save();g.beginPath();g.rect(0,150,x-m*X-4,640);g.clip();for(let i=0;i<5;i++)text(g,'FRAGILE',18,225+i*122,74,'#fff',{w:900});g.restore();g.save();g.beginPath();g.rect(x+ITFW*X+m*X+4,150,w,640);g.clip();for(let i=0;i<5;i++)text(g,'FRAGILE',w-18,225+i*122,74,'#fff',{w:900,a:'right'});g.restore();
  text(g,'12  GEARBOXES  GB-40',w/2,75,82,'#16212b',{a:'center',w:800});drawITF(g,x,190,X,470,[...d,check(d)]);text(g,[...d,check(d)].join(''),w/2,735,84,ink,{a:'center',w:700});
  g.fillStyle=ok?'#1f7d46':'#b3231b';g.fillRect(0,830,w,280);text(g,`Clear zone:  ${m} bar width${m===1?'':'s'} on each side`,w/2,910,70,'#fff',{a:'center',w:800});text(g,ok?'GOOD':'TOO TIGHT. The rule asks for 10.',w/2,1020,82,'#fff',{a:'center',w:800})}
 function recArt(g,w,h,o){
  const dim='#9fb0b8';g.fillStyle='#101a21';g.fillRect(0,0,w,h);g.fillStyle='#1d2c36';g.fillRect(0,0,w,90);text(g,'RECORD OF ONE UNIT',30,48,50,'#eef3f0',{w:800});text(g,'Designed by J. A. Orcutt',w-30,48,28,dim,{a:'right'});
  text(g,'ORDER',30,132,36,dim,{w:800});text(g,o.order||'- - -',180,132,54,'#eef3f0',{w:800});text(g,'S/N',640,132,36,dim,{w:800});text(g,o.sn||'- - -',740,132,54,'#eef3f0',{w:800});text(g,'HOUSING',1090,132,36,dim,{w:800});text(g,o.sn?'H-42':'- - -',1310,132,54,'#eef3f0',{w:800});
  ['STEP','WHO','WHEN','MACHINE','PROGRAM','LOT','RESULT'].forEach((s,i)=>text(g,s,20+COL[i],192,26,dim,{w:800}));
  if(o.msg){g.fillStyle=o.bad?'#6d1c16':'#164a35';g.fillRect(0,590,w,90);text(g,o.msg,30,637,46,'#fff',{w:800})}}
 function rowArt(g,w,h,o,i){
  g.fillStyle=o.bad?'#6d1c16':o.r?.[5]?'#17382b':'#17242d';g.fillRect(0,0,w,h);text(g,['10 PRESS','20 SEAL','30 LEAK TEST','40 SHIP'][i],COL[0],h/2+3,42,'#eef3f0',{w:800});
  (o.r||[]).forEach((s,j)=>{if(s){const c=j===5?'#7fe0a4':'#dfe8ec';text(g,s,COL[j+1],h/2+3,40,s[0]==='!'?'#ff9d8f':c,{w:700})}});if(o.note)text(g,o.note,COL[1],h/2+3,42,'#ffb4a8',{w:800});if(o.strike){const x=COL[5];g.strokeStyle='#ff9d8f';g.lineWidth=6;g.beginPath();g.moveTo(x-4,h/2+1);g.lineTo(x+94,h/2+1);g.stroke();text(g,'S-30',x+108,h/2+3,40,'#7fe0a4',{w:800})}}
 function mapArt(g,w,h,o){
  const S=200,px=x=>(x+4.65)*S,py=y=>(2.85-y)*S,k=o.k||'all';g.fillStyle='#101a21';g.fillRect(0,0,w,h);
  text(g,'LOTS',px(-3.65),40,40,'#9fb0b8',{a:'center',w:800});text(g,'UNITS',px(.1),40,40,'#9fb0b8',{a:'center',w:800});text(g,'NOW AT',px(3.5),40,40,'#9fb0b8',{a:'center',w:800});
  const all=[...HOUSE,...GEARS,...SEAL],line=(a,b,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(px(a[0]),py(a[1]));const m=(a[0]+b[0])/2;g.bezierCurveTo(px(m),py(a[1]),px(m),py(b[1]),px(b[0]),py(b[1]));g.stroke()},hot=i=>k==='back'?FAILED.includes(i):k==='fwd'?UNITS[i].g===o.lot:false;
  const TOY=[1.35,-.05,-1.45];
  for(const pass of [0,1])UNITS.forEach((u,i)=>{const p=UNITAT(i),on=hot(i);if(on!==!!pass)return;for(const n of [u.h,u.g,u.s]){const q=LOTAT(all.indexOf(n)),lit=on&&(k==='back'||n===o.lot);if(pass&&!lit)continue;if(!pass&&k!=='all')continue;line([q[0]+.8,q[1]],[p[0]-.3,p[1]],lit?(o.share&&n===o.share?'#ff6a55':'#ffb03a'):'rgba(120,150,165,.28)',lit?(o.share===n?9:5):2)}if(on&&k==='fwd')line([p[0]+.3,p[1]],[2.55,TOY[TO.indexOf(u.to)]],'#ff6a55',4)});
  UNITS.forEach((u,i)=>{const p=UNITAT(i),on=hot(i),x=px(p[0])-64,y=py(p[1])-88;g.fillStyle=on?(k==='back'?'#a62a22':'#b4531f'):'#22323c';g.fillRect(x,y,128,190);text(g,u.sn.slice(3),px(p[0]),y+164,46,'#fff',{a:'center',w:800});if(o.hold!=null&&heldBy(i,o.hold)){g.strokeStyle='#ffe26a';g.lineWidth=10;g.strokeRect(x-2,y-2,132,194)}});
  TO.forEach((t,i)=>{const n=UNITS.filter((u,j)=>u.to===t&&hot(j)).length,y=py(TOY[i]);g.fillStyle=k==='fwd'&&n?'#7a2a1a':'#1d2c36';g.fillRect(px(2.55),y-100,380,200);text(g,t,px(3.5),y-46,42,'#eef3f0',{a:'center',w:800});if(k==='fwd'&&o.count){text(g,n+(n===1?' unit':' units'),px(3.5),y+34,64,'#ffd36a',{a:'center',w:800})}else text(g,'\u2014',px(3.5),y+34,50,'#4c606b',{a:'center'})});
  if(o.msg){g.fillStyle=o.bad?'#6d1c16':'#164a35';g.fillRect(0,h-124,w,104);text(g,o.msg,w/2,h-70,58,'#fff',{a:'center',w:800})}}

 /* ---------- what the lesson moves ---------- */
 H.setLabel=o=>H.label.set(o);
 H.dotsTo=n=>{H.dots.count=Math.round(clamp(n,0,H.dotsAll));H.dots.visible=n>0;wake()};
 H.lamp=(i,c)=>{lampsOff(i);const L=H.lamps[i][{red:0,yellow:1,green:2}[c]];if(L)L[0].color.set(L[1]);wake()};const lampsOff=i=>H.lamps[i].forEach(([m,c],j)=>m.color.set(['#4a1c18','#4a3a18','#183f28'][j]));
 /** The scanner stands before a thing and points at it. */
 H.aim=(p,o={})=>{H.scanner.visible=true;H.scanner.position.set(p.x+(o.dx??.75),p.y+(o.dy??.55),p.z+(o.dz??1.15));H.scanner.lookAt(p.x,p.y,p.z);H.beam.scale.set(o.wide||1,1,H.scanner.position.distanceTo(p)/1.56);H.beam.visible=!!o.on;H.led.color.set(o.ok?'#4dff8a':'#3a4a3f');shade()};
 H.park=()=>{H.scanner.position.set(5.9,Y+1.12,2.2);H.scanner.rotation.set(0,PI*.82,0);H.beam.visible=false;H.led.color.set('#3a4a3f')};
 const at={badge:V(.75,Y+.75,1.95),traveler:V(-.9,Y+1.0,1.9),unitA:V(2.5,Y+.6,2.36),gearBin:V(4.2,Y+.33,2.46)};H.at=at;
 const ROW={press:['E-1187','13:52','PR-1','PRG 12 REV C','G-08','OK'],seal:['E-1187','14:05','SL-2','PRG 07 REV A','S-30','OK'],test:['E-1204','14:31','LT-1','PRG 03 REV D','','PASS']};
 /** The record after n scans at the press: badge, order, unit, gear lot. */
 H.scans=n=>{H.rec.set({order:n>1?'WO-5521':'',sn:n>2?'000231':'',msg:['Scan your badge.','Scan the work order.','Scan the unit.','Scan the gear lot.','All known. The press may run.'][n],bad:false});const r=[n>0?'E-1187':'',n>0?'13:52':'',n>0?'PR-1':'',n>1?'PRG 12 REV C':'',n>3?'G-08':'',n>4?'OK':''];H.rows[0].set({r});for(let i=1;i<4;i++)H.rows[i].set({});H.lamp(0,n>3?'green':'yellow')};
 H.scanned=n=>{const i=['badge','traveler','unitA','gearBin'].indexOf(n);H.aim(at[n],{on:true,ok:true});H.scans(i+1)};
 /** The record at the leak test. how: skip (step 20 is missing), done, typo, fixed, full. */
 H.record=how=>{const o={order:'WO-5521',sn:'000231'},R=H.rows;R[0].set({r:ROW.press});R[1].set({r:ROW.seal});R[2].set({});R[3].set({});
  if(how==='skip'){R[1].set({note:'NO RECORD',bad:true});R[2].set({note:'LOCKED',bad:true});o.msg='Station 30 will not start.';o.bad=true}
  if(how==='done'){o.msg='Step 20 is in the record. Station 30 may start.'}
  if(how==='pass'||how==='typo'||how==='fixed'){R[2].set({r:ROW.test})}if(how==='pass')o.msg='The history is complete up to step 30.';
  if(how==='typo'){R[1].set({r:['E-1187','14:05','SL-2','PRG 07 REV A','S-03','OK']});o.msg='Typed by hand: S-03. On the tube: S-30.';o.bad=true}
  if(how==='fixed'){R[1].set({r:['E-1187','14:05','SL-2','PRG 07 REV A','S-03','OK'],strike:true});o.msg='14:12  E-1187 corrected the lot. Reason: typing error.'}
  if(how==='full'){R[2].set({r:ROW.test});R[3].set({r:['E-1310','14 DEC','','','','CUST. B']});o.msg='Housing lots we ever used: H-41, H-42, H-43.'}H.rec.set(o)};
 H.stationAt=i=>[V(-2.5,Y+.36,-.75),V(1.0,Y+.33,-.8),V(4.6,Y+.33,-.85)][i];
 H.search=o=>{H.map.set(o);const F=FAILED.map(i=>UNITS[i]);H.lots.forEach(({n,l})=>{const used=o.k==='back'&&F.some(u=>u.h===n||u.g===n||u.s===n);l.set({on:n===o.share||n===(o.k==='fwd'&&o.lot)?'bad':used})})};
 H.radio=t=>{H.waves.visible=t>=0;if(t>=0)for(const m of H.waves.children){const u=(t+m.userData.r/3)%1;m.scale.setScalar(.35+u*1.75);H.waveM[m.userData.r].opacity=.26*(1-u)}wake()};
 H.peenSpots=()=>({spPad:V(2.42,Y+1.44,.93),spRib:V(3.2,Y+.55,.62),spSeal:V(2.1,Y+2.17,.77),spFin:V(1.1,Y+.48,1.03)});
 H.tagSpots=()=>({tagDrum:V(.15,1.75,.95),tagSteel:V(2.15,1.7,.3),tagPaper:V(2.15,1.08,1.45)});
 H.attach=r=>{rig=r;for(const o of [H.peen,H.tag])r.world.attach(o)};

 const SETS={big:'mark codes place',lines:'mark',trio:'',long:'codes',tiny:'codes',dmCard:'codes',carton:'label',labelG:'label',weak:'weak',phone:'weak',tries:'weak',stA:'line',stB:'line',stC:'line',unit:'line',badge:'line',trav:'line',bin:'line',screen:'line twins',shelf:'shelf',gate:'gate',ours:'gate',drum:'gate',steelBox:'gate',paperBox:'gate',wall:'gate',next:'gate',tag:'gate',tree:'tree',peen:'place'};
 /** One known state. name: mark, codes, label, weak, place, gate, line, shelf, tree, twins. */
 H.scene=(name,o={})=>{for(const k in st)delete st[k];Object.assign(st,o);H.where=name;
  for(const k in SETS){const v=SETS[k].split(' ').includes(name);for(const g of [].concat(H[k]))g.visible=v}
  for(const g of [...H.tubes])g.visible=name==='shelf';for(const g of H.twins)g.visible=name==='twins';H.bench.visible=name!=='gate';H.trio.visible=!!o.trio;H.dmFly.visible=H.holdTag.visible=H.waves.visible=H.fence.visible=H.scanner.visible=false;
  H.cover.visible=name!=='place';H.dotsTo(0);H.tubes.forEach((g,i)=>g.position.set([-1.35,.7,2.75,4.8][i],Y+.6,-.35));H.phoneLcd.set({});H.triesLcd.set({});H.testLcd.set({s:'ready'});for(let i=0;i<3;i++)H.lamp(i,'green');H.ram.position.y=2.1;
  if(name==='label'){H.setLabel(o.label||{})}
  if(name==='place'){H.peen.position.set(4.6,Y+2.3,1.5);H.peen.rotation.set(0,0,0)}
  if(name==='gate'){H.tag.position.set(1.2,3.6,1.3);H.tag.rotation.set(0,0,0);H.gateLcd.set({})}
  if(name==='line'){H.unit.position.set(2.2,Y,1.9);H.unit.rotation.set(0,0,0);H.unitCover.visible=!!o.closed;for(const g of [H.badge,H.trav,H.bin])g.visible=!o.at&&o.at!==0;H.park();H.scanner.visible=!!o.gun;if(o.at!=null){H.unit.position.copy(H.stationAt(o.at))}if(o.rec)H.record(o.rec);else H.scans(o.scans||0);if(o.rec==='skip'){H.lamp(2,'red');H.testLcd.set({s:'lock'})}}
  if(name==='twins'){H.record('full')}
  if(name==='tree')H.search(o.map||{});shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 bigBox:['Gearbox GB-40','It turns a fast motor into a slow, strong shaft. Drawn large.'],idPart:['Part number line','P/N GB-40: which kind of part this is.'],idLot:['Lot number line','LOT H-42: which batch of housings.'],idSerial:['Serial number line','S/N 000231.'],idDate:['Date line','The day it was made.'],brothers:['Two more gearboxes','They were made on the same day.'],
 codeLong:['Long bar code','Bars of full size.'],codeTiny:['Pressed bar code','The same bars, made very thin.'],codeDM:['Square code','A Data Matrix. It holds the same number.'],dmLabel:['Data Matrix','A code of small squares.'],peenHead:['Dot peen head','A hard point hammers small dots into metal.'],
 carton:['Carton','Twelve gearboxes go in it.'],bigLabel:['Carton label','A bar code and its number.'],scanner:['Handheld scanner','It reads bar codes and square codes.'],weakPlate:['Part with a worn mark','The code has little contrast.'],phone:['Phone','It read the mark once.'],triesBoard:['Result of the line scanner','Ten tries on the same mark.'],
 pressSt:['Station 10, press','It presses the gear onto its shaft.'],sealSt:['Station 20, seal and close','Sealant, cover and screws.'],testSt:['Station 30, leak test','Air pressure shows a leak.'],unitA:['The unit','Gearbox S/N 000231 with its square code.'],badge:['Your badge','It says who does the work.'],traveler:['Work order','The paper that travels with the job.'],gearBin:['Bin of gears','All from gear lot G-08.'],
 recScreen:['Record screen','The history of one unit, step by step.'],recPress:['Line 10, press','What the record says about the press.'],recSeal:['Line 20, seal','What the record says about sealing.'],recTest:['Line 30, leak test','What the record says about the test.'],recShip:['Line 40, ship','What the record says about shipping.'],
 shelf:['Shelf','Sealant waits here.'],tubeOld:['Sealant S-28','Use by 30 NOV 2026.'],tubeHold:['Sealant S-29','Use by 20 JAN 2027. It has a red tag.'],tubeNew:['Sealant S-31','Use by 5 JUN 2027.'],tubeGood:['Sealant S-30','Use by 10 FEB 2027.'],
 gate:['RFID gate','Four antennas send out radio waves.'],palletOurs:['Pallet','It goes through the gate.'],drum:['Drum of coolant','Mostly water.'],steelBox:['Steel box','Full of steel parts.'],paperBox:['Cardboard carton','Paper around the parts.'],dockWall:['Wall','Thin board on a wood frame.'],palletNext:['Pallet 18','It belongs to the next door.'],rfTag:['RFID tag','A tiny chip on a flat antenna. No battery.'],waves:['Radio waves','You cannot see them. Here they are drawn.'],meshFence:['Metal fence','Metal mesh, joined to ground.'],
 treeBoard:['Family tree','Lots on the left, units in the middle, places on the right.'],lotH41:['Housing lot H-41','A batch of castings.'],lotH42:['Housing lot H-42','A batch of castings.'],lotH43:['Housing lot H-43','A batch of castings.'],lotG07:['Gear lot G-07','A batch of bronze gears.'],lotG08:['Gear lot G-08','A batch of bronze gears.'],lotG09:['Gear lot G-09','A batch of bronze gears.'],lotS27:['Sealant lot S-27','A batch of sealant.'],lotS30:['Sealant lot S-30','A batch of sealant.'],
 twinA:['Left gearbox','Its mark says lot H-42.'],twinB:['Right gearbox','Its mark says lot H-49.'],holdTag:['Hold tag','Nobody may use this part.']});
})();
