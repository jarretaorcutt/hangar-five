/* The line section of the lesson "How a machine knows".
   Rig.Gear.sensors() gives back {group, scene(name,how)} and the moving pieces. A conveyor for small packs runs from right to left. On it stand a limit switch, an inductive sensor on an overhead bracket, three photo eyes and a toothed wheel with a speed sensor. Behind it hangs the panel with power supply, input card, display and terminals. On the right stands a clear tank with capacitive sensors on its wall, a level transmitter and a loop meter. For the last step a small press with a light curtain takes the place of the tank.
   Every light is worked out from what stands in front of the sensor: see sense(). A lamp is yellow when the sensor sees something.
   One millimeter of sensing gap is MM units wide. All ranges, gains and levels belong to this training line. Drawn larger than life.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),K=Rig.Kit,{text,live}=K;
/** This training line. sn: rated distance of the metal sensor on steel, mm. off: it lets go at sn times off. full: inches at 20 mA. */
const FACTS={sn:10,safe:.81,off:1.1,wob:2,full:80,teeth:12};Rig.Sensors=FACTS;
const B=2.6,MM=.02,XL=-4.6,XI=-2.6,EYE={A:2.1,B:.7,C:-.7},EY=B+.5,TX=6.1,IN=.0375,Y0=1.9,PX=.9,PY=5.6,PZ=-2.2,GX=3.73,GY=2.43,ROW=4.76;
const HUE={brown:'#8a5230',blue:'#2f62b5',black:'#17191b'};

G.sensors=()=>{
 const H={},st={};H.st=st;
 const dark=['plastic',{color:'#24292d',rough:.45}],grey=['plastic',{color:'#5d676e',rough:.5}],pale=['plastic',{color:'#e4e6e2',rough:.5}],nickel=['chrome',{color:'#c9ced1',rough:.24}],silver=['chrome',{color:'#eef1f3',rough:.2}],alu=['aluminum',{color:'#cfd5d8'}],zinc=['galv',{}],blackR=['rubber',{color:'#1b1d20',rough:.6}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
 const tag=(q,s,x,y,z,w=.5,c='#1a2227',px=74,rot)=>q.print(print(300,110,(g,a,b)=>text(g,s,a/2,b/2+3,px,c,{a:'center',w:800})),w,w*.367,x,y,z,rot);
 const keep=q=>{q.group.userData.keep=true;return q};
 const air=[],airy=(c,o)=>{const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});air.push(m);return m};
 /** A small lamp. lamps[name](true) turns it on. */
 const lamps={},lamp=(q,name,c,x,y,z,r=.055)=>{const col=new T.Color(c),m=new T.MeshStandardMaterial({color:col.clone().multiplyScalar(.28),roughness:.3,emissive:col,emissiveIntensity:0}),h=airy(c,0);q.ball(m,r,x,y,z,{seg:14});q.ball(h,r*2.3,x,y,z,{seg:14});(lamps[name]||(lamps[name]=[])).push(v=>{m.emissiveIntensity=v?1.7:0;m.color.copy(col).multiplyScalar(v?1:.28);h.opacity=v?.34:0})};
 const light=(n,v)=>{for(const f of lamps[n]||[])f(v)};
 /** A threaded barrel sensor. Its face is at zero and its body goes up along y. */
 const barrel=(q,name,face,R=.3,L=1.25)=>{
  q.cyl(['plastic',{color:face,rough:.4}],R*.93,.09,0,.045,0,{seg:36,bevel:.02});q.cyl(nickel,R*.955,L-.08,0,L/2+.04,0,{seg:36,bevel:.01});q.helix(nickel,R*.955,R*.17,(L-.2)/(R*.17),R*.05,0,.12,0,{seg:5,steps:18});
  q.cyl(['plastic',{color:face,rough:.4}],R*.86,.16,0,L+.06,0,{seg:32,bevel:.03});q.cyl(nickel,R*.5,.24,0,L+.24,0,{seg:24,bevel:.02});q.cyl(dark,R*.42,.22,0,L+.42,0,{seg:20,bevel:.04});for(let i=0;i<4;i++)lamp(q,name,'#ffc21a',Math.cos(i*PI/2+.6)*R*.86,L+.06,Math.sin(i*PI/2+.6)*R*.86,R*.16)};
 const nut=(q,R,y)=>{q.cyl(nickel,R*1.62,R*.42,0,y,0,{seg:6,bevel:.02});q.cyl(nickel,R*1.75,.02,0,y+R*.22,0,{seg:28})};
 /** A photo eye. It looks along -z. Its lamps are on the back and on top, where people see them. */
 const eye=(q,yel,grn,color='#e8b21a')=>{q.box(['plastic',{color,rough:.4}],.4,.8,.5,0,0,0,{r:.05});q.box(dark,.32,.62,.02,0,.02,-.252,{r:.01});for(const y of [.17,-.1])q.cyl(['glass',{}],.1,.03,0,y,-.265,{axis:'z',seg:24});q.box(dark,.3,.36,.02,0,.16,.252,{r:.01});lamp(q,yel,'#ffc21a',-.07,.23,.265,.05);if(grn)lamp(q,grn,'#35e070',.07,.23,.265,.05);q.cyl(nickel,.1,.2,0,-.46,.06,{seg:20});q.cyl(dark,.085,.2,0,-.6,.06,{seg:18})};
 /** A limit switch body, its head down. Zero is the middle of the body. */
 const limitBody=(q,open)=>{q.box(['paint',{color:'#4d6a7c'}],.95,1.3,.42,0,0,-.1,{r:.06});q.box(['paint',{color:'#4d6a7c'}],.72,.42,.5,0,-.86,-.04,{r:.06});for(const [x,y] of [[-.38,.55],[.38,.55],[-.38,-.55],[.38,-.55]])q.cyl(nickel,.05,.05,x,y,.13,{axis:'z',seg:6});q.cyl(nickel,.13,.24,0,.76,-.1,{seg:24});if(open){q.box(pale,.78,1.02,.03,0,0,.115,{r:.02});q.box(['lens',{}],.82,1.08,.26,0,0,.24,{r:.03})}};
 const LEN=.75;
 const lever=q=>{q.cyl(nickel,.11,.3,0,0,0,{axis:'z',seg:24});q.box(['steel',{}],.13,LEN,.06,0,-LEN/2,.1,{r:.03});q.cyl(['plastic',{color:'#d9661f'}],.13,.14,0,-LEN,.17,{axis:'z',seg:28,bevel:.02});q.cyl(nickel,.05,.2,0,-LEN,.17,{axis:'z',seg:16})};
 const wires={},paths={};
 const wire=(q,key,c,pts,r=.045)=>{const w=keep(q.at());w.wire(['rubber',{color:HUE[c]||c,rough:.45}],pts,r,{seg:8});paths[key]=pts;wires[key]=w.group};

 H.group=Rig.gear((k,part)=>{
  /* ---- the conveyor ---- */
  const C=part('snConveyor'),x0=-6,x1=3.73,mid=(x0+x1)/2,run=x1-x0;
  const belt=part('snBelt');belt.box(['rubber',{color:'#2c3f46'}],run,.05,1.42,mid,B-.025,0,{r:.01});belt.box(['rubber',{color:'#2c3f46'}],run,.05,1.42,mid,B-.36,0,{r:.01});for(const x of [x0,x1])belt.cyl(['rubber',{color:'#2c3f46'}],.193,1.42,x,B-.193,0,{axis:'z',seg:32,bevel:.01});
  const seam=keep(belt.at());H.seam=seam.group;for(let i=0;i<9;i++)seam.box(['rubber',{color:'#466069'}],.035,.006,1.4,x0+1+i,B+.002,0,{r:.002});
  for(const z of [-.84,.84]){C.box(alu,run+.5,.34,.13,mid,B-.2,z,{r:.02});for(const y of [-.12,-.28])C.box(['aluminum',{color:'#8f989d'}],run+.5,.035,.02,mid,B+y,z+Math.sign(z)*.062,{r:.004});for(const x of [x0,x1]){C.cyl(nickel,.12,.08,x,B-.193,z+Math.sign(z)*.08,{axis:'z',seg:24});C.cyl(['steel',{}],.06,.16,x,B-.193,z+Math.sign(z)*.1,{axis:'z',seg:16})}}
  for(const x of [-5.2,-1.2,2.8]){for(const z of [-.84,.84]){C.box(alu,.15,B-.5,.15,x,(B-.5)/2+.14,z,{r:.02});C.cyl(nickel,.04,.2,x,.1,z,{seg:12});C.cyl(['rubber',{color:'#23282b'}],.16,.05,x,.03,z,{seg:24})}C.box(alu,.12,.12,1.6,x,.75,0,{r:.02})}C.box(alu,8,.12,.12,-1.2,.75,-.84,{r:.02});
  C.box(['paint',{color:'#3f6b85'}],.62,.62,.62,3.1,B-.95,-.1,{r:.07});C.cyl(['paint',{color:'#3f6b85'}],.27,1,2.3,B-.95,-.1,{axis:'x',seg:36,bevel:.04});for(let i=0;i<8;i++)C.ring(['paint',{color:'#3f6b85'}],.28,.014,1.95+i*.1,B-.95,-.1,{axis:'x',thin:6});
  for(const z of [-.74,.74]){C.box(['stainless',{}],run-.6,.06,.03,mid,B+.24,z,{r:.01});for(const x of [-5.6,-3.6,-1.7,1.4,3])C.box(zinc,.06,.34,.03,x,B+.1,z+Math.sign(z)*.03,{r:.006})}

  /* ---- the limit switch ---- */
  {const q=part('snLimit',XL,5.02,-.62);limitBody(q,true);C.box(zinc,.16,3.1,.1,XL,B+1.3,-1.02,{r:.02});C.box(zinc,.5,.6,.06,XL,5.1,-.96,{r:.02});
   const pair=(n,y,l)=>{const p=part(n,XL,5.02+y,-.62);for(const s of [-1,1]){p.box(['brass',{}],.24,.07,.07,s*.26,0,.18,{r:.01});p.cyl(silver,.055,.03,s*.17,y>0?-.045:.045,.18,{seg:18});p.cyl(nickel,.065,.05,s*.31,y>0?.15:-.15,.16,{axis:'z',seg:18})}p.box(pale,.76,.36,.01,0,y>0?.12:-.12,.132,{r:.004});tag(p,l,0,y>0?.16:-.16,.142,.32,'#1a2227',88)};pair('snNc',.18,'NC');pair('snNo',-.18,'NO');
   const b=keep(part('snBridge',XL,5.02,-.62));H.bridge=b.group;b.box(['copper',{}],.44,.05,.09,0,0,.19,{r:.012});for(const s of [-1,1])b.box(silver,.09,.075,.09,s*.17,0,.19,{r:.01});b.box(['plastic',{color:'#d9661f'}],.09,.2,.07,0,0,.2,{r:.012});
   const l=keep(part('snLever',XL,4.3,-.42));H.lever=l.group;lever(l)}

  /* ---- the metal sensor on its bracket ---- */
  {C.box(alu,.15,3.2,.15,XI,B+1.35,-1.02,{r:.02});const q=keep(part('snInd',XI,B+1,0));H.ind=q.group;barrel(q,'ind','#e06a1c');for(const y of [.62,.88])nut(q,.3,y);
   q.box(zinc,.95,.06,1.5,0,.75,-.32,{r:.015});q.box(zinc,.95,.5,.06,0,.98,-1.04,{r:.015});for(const x of [-.3,.3])q.cyl(nickel,.07,.05,x,1.05,-1,{axis:'z',seg:6});
   const f=keep(q.at());H.field=f.group;f.lathe(airy('#ff9a3c',.2),[[0,-.2],[.13,-.18,.05],[.25,-.1,.05],[.29,0],[0,0]],0,0,0,{seg:32});for(let i=0;i<3;i++)f.ring(airy('#ffc48a',.5),.27-i*.07,.006,0,-.04-i*.055,0,{thin:6});
   const lb=live(420,130,(g,w,h,s)=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,w,h);text(g,(s.t||'PNP')+'  NO',w/2,h/2+4,78,s.t==='NPN'?'#a01a1a':'#1a2227',{a:'center',w:800})});H.type=lb;q.box(pale,.86,.28,.02,0,1.03,-1,{r:.01});q.print(lb.m,.8,.248,0,1.03,-.985)}

  /* ---- the photo eyes ---- */
  const beam=(q,z)=>{const b=keep(q.at(0,0,z));b.cyl(airy('#ff2a1c',.75),.022,1,0,0,-.5,{axis:'z',seg:10,bevel:0});b.cyl(airy('#ff4a30',.2),.06,1,0,0,-.5,{axis:'z',seg:12,bevel:0});return b.group};
  const letter=(q,l,z)=>{q.cyl(dark,.16,.02,0,-.2,z,{axis:'z',seg:28});tag(q,l,0,-.2,z+.013,.42,'#fff',84)};
  const foot=(q,s)=>{q.box(zinc,.34,.05,.5,0,-.41,-s*.12,{r:.01});q.box(zinc,.34,.5,.05,0,-.64,-s*.36,{r:.01})};
  {const a=part('snThrough',EYE.A,EY,1.35);eye(a,'eyA',null);foot(a,1);letter(a,'A',.262);const r=a.at(0,0,-2.7,[0,PI,0]);eye(r,'eyA2',null);foot(r,1);H.beamA=beam(a,-.27);
   const b=part('snRetro',EYE.B,EY,1.35);foot(b,1);const h=keep(b.at());H.head=h.group;eye(h,'eyB','eyBg');letter(h,'B',.262);H.beamB=beam(h,-.27);const dm=['dirty',{color:'#8a7a5c'}];const dd=keep(h.at());H.dirt=dd.group;dd.box(dm,.36,.66,.02,0,.02,-.285,{r:.01});dd.box(dm,.41,.3,.51,0,-.26,.0,{r:.05});
   const rf=part('snReflector',EYE.B,EY,-1.35);rf.box(['plastic',{color:'#b9c2c6'}],.62,.62,.06,0,0,0,{r:.04});rf.print(print(300,300,(g,w)=>{g.fillStyle='#e9eef0';g.fillRect(0,0,w,w);g.strokeStyle='#aab6bc';g.lineWidth=2;for(let i=0;i<13;i++)for(let j=0;j<13;j++){const x=i*25+(j%2)*12,y=j*24;g.beginPath();for(let s=0;s<6;s++)g.lineTo(x+13*Math.cos(s*PI/3),y+13*Math.sin(s*PI/3));g.closePath();g.stroke()}}),.55,.55,0,0,.032);rf.box(zinc,.2,.7,.05,0,-.5,-.05,{r:.01});
   const c=part('snDiffuse',EYE.C,EY,1.35);eye(c,'eyC',null);foot(c,1);letter(c,'C',.262);H.beamC=beam(c,-.27)}

  /* ---- the toothed wheel and its sensor ---- */
  {const g=keep(part('snWheel',GX,GY,1.12));H.wheel=g.group;const P=[];for(let i=0;i<12;i++)for(const [d,r] of [[-7.5,.43],[-6,.55],[6,.55],[7.5,.43]]){const a=(i*30+d)*PI/180;P.push([Math.cos(a)*r,Math.sin(a)*r,.01])}g.plate(['steel',{color:'#aab1b6',rough:.3}],P,.14,0,0,0,{holes:[[0,0,.09]]});g.cyl(['steel',{}],.2,.2,0,0,0,{axis:'z',seg:28});g.box(['paint',{color:'#e8b62a'}],.05,.16,.01,0,.3,.075,{r:.003});for(let i=0;i<4;i++)g.cyl(dark,.055,.145,Math.cos(i*PI/2+.4)*.31,Math.sin(i*PI/2+.4)*.31,0,{axis:'z',seg:14});
   const s=keep(part('snSpeed',GX-.55-4*MM,GY,1.12,[0,0,PI/2]));H.speed=s.group;barrel(s,'spd','#e06a1c',.18,.95);for(const y of [.42,.58])nut(s,.18,y);s.box(zinc,.5,.05,.5,.02,.5,-.05,{r:.01})}

  /* ---- packs ---- */
  const it=(n)=>{const q=keep(part(n,0,B,0));(H.items||(H.items={}))[n]=q.group;return q};
  const carton=(n,c='#c49a63')=>{const q=it(n);q.box(['paper',{color:c}],.95,1,.9,0,.5,0,{r:.02});q.box(['plastic',{color:'#dcc79a',rough:.3}],.957,.004,.16,0,1,0,{r:.001});q.print(print(400,300,(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(20,30,w-40,h-60);text(g,'PARTS KIT',w/2,95,52,'#1a2227',{a:'center',w:800});for(let i=0,x=70;x<330;i++){const b=3+(i*7)%9;g.fillStyle='#1a2227';g.fillRect(x,135,b,85);x+=b+5}}),.8,.6,0,.5,.452)};carton('itCarton');carton('itCarton2');carton('itCarton3');
  const foil=n=>{const q=it(n);q.box(['chrome',{color:'#dfe6ea',rough:.12}],.95,.9,.86,0,.46,0,{r:.09,s:3});for(const y of [.94])q.box(['chrome',{color:'#cfd7dc',rough:.2}],.97,.1,.05,0,y,0,{r:.01});q.print(print(400,220,(g,w,h)=>{g.fillStyle='#1d4f7a';g.fillRect(40,40,w-80,h-80);text(g,'COFFEE',w/2,h/2+4,76,'#fff',{a:'center',w:800})}),.66,.36,0,.36,.4315)};foil('itFoil');foil('itFoil2');
  const tin=n=>{const q=it(n);q.cyl(['steel',{color:'#c8cdd0',rough:.25}],.37,.94,0,.47,0,{seg:40,bevel:.02});for(const y of [.03,.94])q.ring(['steel',{color:'#dfe3e5',rough:.2}],.37,.022,0,y,0,{thin:8});q.cyl(['steel',{color:'#dfe3e5',rough:.2}],.34,.05,0,.965,0,{seg:36,bevel:.01});q.lathe(['paper',{color:'#a8382e'}],[[.376,.14],[.376,.8]],0,0,0,{seg:40});q.print(print(300,220,(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,h);text(g,'STEEL',w/2,78,72,'#a8382e',{a:'center',w:900});text(g,'CAN',w/2,150,72,'#a8382e',{a:'center',w:900})}),.42,.31,0,.47,.382)};tin('itTin');tin('itTin2');tin('itTin3');
  {const q=it('itGlass');q.lathe(['glass',{color:'#d8efe6',clear:.34}],[[0,.02],[.34,.02,.04],[.36,.6,.12],[.26,.78,.06],[.26,.98,.02],[.22,.98],[.22,.78],[.31,.6],[.3,.07],[0,.07]],0,0,0,{seg:40});q.cyl(['plastic',{color:'#c9803a',rough:.3}],.29,.5,0,.33,0,{seg:32});q.print(print(300,130,(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,h);text(g,'GLASS',w/2,h/2+4,78,'#1a2227',{a:'center',w:900})}),.44,.19,0,.34,.365)}
  {const q=it('itBottle');q.lathe(['plastic',{color:'#e9edf0',rough:.35}],[[0,0],[.31,0,.05],[.31,.62,.16],[.14,.8,.05],[.14,.86],[0,.86]],0,0,0,{seg:40});q.cyl(['plastic',{color:'#2464b8'}],.16,.16,0,.92,0,{seg:28,bevel:.02});q.print(print(300,130,(g,w,h)=>{g.fillStyle='#2464b8';g.fillRect(0,0,w,h);text(g,'PLASTIC',w/2,h/2+4,66,'#fff',{a:'center',w:900})}),.44,.19,0,.36,.314)}

  /* ---- the panel ---- */
  {const E=part('snPanel',PX,PY,PZ),pc=['powder',{color:'#aeb6b8'}];E.box(['powder',{color:'#eceeea'}],5,2.5,.05,0,0,0,{r:.02});E.box(pc,5.2,2.7,.08,0,0,-.07,{r:.03});for(const x of [-2.57,2.57])E.box(pc,.07,2.7,.5,x,0,.15,{r:.02});for(const y of [-1.32,1.32])E.box(pc,5.2,.07,.5,0,y,.15,{r:.02});for(const x of [-2.1,2.1])E.box(alu,.16,4.4,.16,x,-3.4,-.15,{r:.02});for(const x of [-2.1,2.1])E.box(alu,.3,.06,1.2,x,-5.57,-.1,{r:.02});
   E.box(zinc,4.7,.14,.05,0,.32,.05,{r:.01});E.box(zinc,4.7,.12,.05,0,-.84,.05,{r:.01});E.box(['plastic',{color:'#c3c9cb'}],4.7,.22,.2,0,-.53,.12,{r:.02});for(let i=0;i<38;i++)E.box(dark,.03,.12,.01,-2.28+i*.123,-.53,.222,{r:.003});
   E.print(print(700,60,(g,w,h)=>text(g,'Designed by J. A. Orcutt',w/2,h/2,40,'#4a565d',{a:'center'})),1.3,.11,1.65,-1.17,.03);
   const p=part('snSupply',PX-1.95,PY+.42,PZ);p.box(alu,.85,1.3,.5,0,0,.3,{r:.03});p.box(dark,.75,.26,.04,0,.45,.56,{r:.01});for(let i=0;i<5;i++)p.box(['aluminum',{color:'#8f989d'}],.6,.03,.02,0,-.18-i*.08,.555,{r:.004});lamp(p,'psu','#35e070',.28,.1,.56,.045);tag(p,'24 V DC',-.06,.1,.556,.5,'#1a2227',66);for(let i=0;i<4;i++)p.cyl(nickel,.05,.03,-.27+i*.18,.45,.585,{axis:'z',seg:14});
   const c=part('snCard',PX-.55,PY+.42,PZ);c.box(dark,1.75,1.4,.46,0,0,.28,{r:.04});const cd=live(1000,780,(g,w,h,s)=>{g.fillStyle='#171c20';g.fillRect(0,0,w,h);text(g,'INPUTS',34,52,54,'#cfd8dc',{w:800});text(g,'24 V DC, SINKING',w-30,54,36,'#8fa0a8',{a:'right'});(s.l||[]).forEach(([n,on,name],i)=>{const x=i%2?520:30,y=150+(i>>1)*160;g.fillStyle=on?'#2df070':'#24312b';g.beginPath();g.roundRect(x,y-44,76,88,12);g.fill();if(on){g.strokeStyle='#b6ffd0';g.lineWidth=5;g.stroke()}text(g,String(n),x+104,y,62,'#fff',{w:800});text(g,name,x+156,y,50,on?'#fff':'#9fb0b8',{w:700})})},{glow:.7});H.card=cd;c.print(cd.m,1.68,1.31,0,0,.512);
   const d=part('snScreen',PX+1.5,PY+.42,PZ);d.box(dark,1.75,1.4,.3,0,0,.2,{r:.05});const ds=live(1000,780,(g,w,h,s)=>{g.fillStyle='#0e2430';g.fillRect(0,0,w,h);(s.r||[]).forEach(([a,b,c],i,L)=>{const y=(i+.5)*h/L.length;text(g,a,40,y-70,58,'#9fc3d2',{w:700});text(g,b,40,y+36,130,c||'#fff',{w:800});if(i){g.fillStyle='#24414f';g.fillRect(30,i*h/L.length,w-60,4)}})},{glow:.7});H.screen=ds;d.print(ds.m,1.62,1.264,0,0,.353);
   /* the terminals */
   const cell=(n,x,l,c='#c9ced0')=>{const t=part(n,x,ROW,PZ);t.box(['plastic',{color:c}],.4,.52,.34,0,0,.2,{r:.025});for(const s of [-1,1]){t.cyl(nickel,.06,.05,0,s*.18,.37,{axis:'z',seg:16});t.box(['steel',{color:'#4b5257'}],.085,.015,.012,0,s*.18,.398,{r:.003})}tag(t,l,0,0,.374,.38,c==='#c9ced0'?'#1a2227':'#fff',l.length>4?66:80)};
   cell('snJ',-.75,'J1');cell('snT24',.55,'+24 V','#a63a22');cell('snT0',1.05,'0 V','#2b5597');cell('snTIn',1.55,'IN 2')}
  /* ---- wires of the metal sensor ---- */
  {const q=part('snWires'),z=PZ+.38,s=V(-1.45,ROW,PZ+.42);
   const cb=keep(q.at());H.cable=cb.group;paths.cable=[V(XI,B+2.62,0),V(XI+.02,B+2.95,-.12),V(XI+.35,B+3,-.9),V(-1.95,5.15,-1.55),V(-1.62,ROW+.05,PZ+.42),s];
   cb.wire(blackR,paths.cable,.07,{seg:10});cb.cyl(dark,.11,.2,-1.48,ROW,PZ+.42,{axis:'x',seg:20});
   wire(q,'brown','brown',[s,V(-1.2,ROW+.12,z+.1),V(-.9,ROW+.4,z+.1),V(.2,ROW+.4,z+.1),V(.5,ROW+.36,z+.08),V(.55,ROW+.18,z)]);
   wire(q,'blue','blue',[s,V(-1.2,ROW,z+.2),V(-.95,ROW+.33,z+.2),V(.6,ROW+.36,z+.22),V(1,ROW+.34,z+.12),V(1.05,ROW+.18,z)]);
   wire(q,'black','black',[s,V(-1.25,ROW-.06,z+.1),V(-1,ROW+.24,z+.1),V(-.78,ROW+.3,z+.06),V(-.75,ROW+.18,z)]);
   wire(q,'run1','black',[V(-.75,ROW-.18,z),V(-.72,ROW-.34,z+.08),V(-.4,ROW-.38,z+.1),V(.1,ROW-.38,z+.1)]);wire(q,'mend','black',[V(.1,ROW-.38,z+.1),V(.4,ROW-.38,z+.1)]);wire(q,'run2','black',[V(.4,ROW-.38,z+.1),V(1.1,ROW-.38,z+.1),V(1.5,ROW-.34,z+.08),V(1.55,ROW-.18,z)]);
   wire(q,'direct','black',[s,V(-1.25,ROW-.06,z+.1),V(-1,ROW-.36,z+.1),V(1,ROW-.38,z+.1),V(1.5,ROW-.34,z+.08),V(1.55,ROW-.18,z)]);
   const cut=keep(q.at());H.cut=cut.group;for(const [x,s] of [[.1,1],[.4,-1]])for(let i=0;i<5;i++)cut.wire(['copper',{}],[V(x,ROW-.38,z+.1),V(x+s*.06,ROW-.38+(i-2)*.012,z+.1+(i%2)*.012),V(x+s*.11,ROW-.4+(i-2)*.035,z+.1+(i%3-1)*.02)],.007,{seg:5});
   const stub=(n,c,y)=>{const w=keep(q.at());w.wire(['rubber',{color:HUE[c],rough:.45}],[s,V(-1.25,ROW+y*.5,z+.12),V(-1.02,ROW+y,z+.16)],.045,{seg:8});w.cyl(['copper',{}],.022,.12,-.97,ROW+y*1.05,z+.165,{axis:'x',seg:8});wires[n]=w.group};stub('sBrown','brown',.16);stub('sBlue','blue',0);stub('sBlack','black',-.16)}
  /* thin cables of the other sensors */
  {const q=part('snCables');for(const n of ['A','B','C'])q.wire(blackR,[V(EYE[n],EY-.68,1.41),V(EYE[n],EY-.95,1.36),V(EYE[n]-.25,B-.4,1.05),V(EYE[n]-.6,B-.47,.95),V(-5,B-.47,.95)],.035,{seg:6});q.wire(blackR,[V(XL,5.88,-.72),V(XL,6.1,-.8),V(XL-.1,6,-1.1),V(XL-.1,3,-1.15)],.045,{seg:6})}

  /* ---- the tank ---- */
  {const q=part('snTank'),R=1;H.tank=keep(q).group;for(const [x,z] of [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]]){q.box(['paint',{color:'#51626c'}],.15,1.6,.15,TX+x,.86,z,{r:.02});q.box(['paint',{color:'#51626c'}],.34,.05,.34,TX+x,.04,z,{r:.01})}q.box(['paint',{color:'#51626c'}],1.8,.14,1.8,TX,1.7,0,{r:.03});for(const z of [-.75,.75])q.box(['paint',{color:'#51626c'}],1.5,.1,.1,TX,.6,z,{r:.02});
   q.cyl(pale,R+.05,.12,TX,1.83,0,{seg:56,bevel:.03});q.ring(pale,R+.01,.045,TX,5.02,0,{seg:64});
   const cl=keep(part('snWall'));H.clear=cl.group;cl.lathe(['lens',{color:'#eaf6fb',clear:.13}],[[R,1.89],[R,5]],TX,0,0,{seg:64});for(const y of [2.4,3.4,4.4])cl.ring(['lens',{color:'#eaf6fb',clear:.2}],R+.005,.012,TX,y,0,{seg:64,thin:6});
   const sh=keep(part('snSteel'));H.steel=sh.group;sh.lathe(['stainless',{color:'#c3c9cd'}],[[R,1.89],[R,5]],TX,0,0,{seg:64});for(const y of [2.6,4.3])sh.ring(['stainless',{}],R+.01,.03,TX,y,0,{seg:64});
   const wa=keep(q.at(TX,Y0,0));H.water=wa.group;const wm=new T.MeshStandardMaterial({color:'#3fa0cf',transparent:true,opacity:.62,roughness:.12,depthWrite:false});wa.cyl(wm,R-.03,1,0,.5,0,{seg:56,bevel:0});
   const sp=keep(q.at());H.spill=sp.group;const sm=new T.MeshStandardMaterial({color:'#6fc0e6',transparent:true,opacity:.42,roughness:.1,depthWrite:false});sp.lathe(sm,[[R+.03,1.4],[R+.035,5.04],[R-.1,5.07]],TX,0,0,{seg:56});sp.cyl(sm,1.7,.02,TX,.03,0,{seg:48});
   const j=keep(q.at());H.jet=j.group;H.jetM=new T.MeshStandardMaterial({color:'#8fd2f0',transparent:true,opacity:.7,roughness:.1});const jj=keep(j.at(TX,5.55,-.35));H.jetC=jj.group;jj.cyl(H.jetM,.08,1,0,-.5,0,{seg:18,bevel:0});
   const f=part('snFill');H.fillG=keep(f).group;f.tube(['stainless',{}],[V(TX+.2,2,-1.7),V(TX+.2,6.1,-1.7),V(TX,6.1,-.35),V(TX,5.55,-.35)],.13,{bend:.2,seg:20});f.box(['paint',{color:'#33505f'}],.5,.5,.5,TX+.2,4.9,-1.7,{r:.05});f.cyl(['paint',{color:'#33505f'}],.2,.5,TX+.2,5.35,-1.5,{seg:24});lamp(f,'fill','#35e070',TX+.2,4.95,-1.42,.07);
   const s=part('snScale',TX-.42,0,1.08);H.scale=keep(s).group;s.box(alu,.5,3.68,.03,0,Y0+1.62,0,{r:.01});s.print(print(200,1300,(g,w,h)=>{g.fillStyle='#fbfbf6';g.fillRect(0,0,w,h);for(let i=0;i<=16;i++){const y=h-50-i*75,m=!(i%4);g.fillStyle='#1a2227';g.fillRect(m?120:155,y-3,80,m?7:4);if(m)text(g,String(i*5),108,y,64,'#1a2227',{a:'right',w:800})}}),.46,3.25,0,Y0+1.5,.018);tag(s,'inches',0,Y0+3.27,.03,.5,'#1a2227',76);
   const p=keep(part('snPointer',TX-.42,Y0,1.14));H.pointer=p.group;p.plate(['paint',{color:'#d3341f'}],[[-.06,0,.01],[.42,-.17,.02],[.85,-.17,.03],[.85,.17,.03],[.42,.17,.02]],.05,0,0,0);
   const t=part('snTrans');H.trans=keep(t).group;t.cyl(['stainless',{}],.1,.55,TX-1.2,2.1,.1,{axis:'x',seg:20});t.cyl(nickel,.17,.16,TX-1.42,2.1,.1,{axis:'x',seg:6});t.cyl(['stainless',{}],.24,.3,TX-1.62,2.1,.1,{axis:'x',seg:36,bevel:.03});t.cyl(['paint',{color:'#2f6f9f'}],.33,.62,TX-1.62,2.62,.1,{axis:'z',seg:40,bevel:.05});t.cyl(['stainless',{}],.13,.24,TX-1.62,2.3,.1,{seg:20});t.cyl(nickel,.35,.1,TX-1.62,2.62,.42,{axis:'z',seg:40,bevel:.02});t.cyl(dark,.26,.02,TX-1.62,2.62,.475,{axis:'z',seg:36});tag(t,'LEVEL',TX-1.62,2.62,.488,.42,'#fff',72)
   }
  {const q=part('snLoop',4.48,4.1,.1);H.loop=keep(q).group;q.box(['plastic',{color:'#33404a'}],1.2,.95,.4,0,0,0,{r:.06});const l=live(600,440,(g,w,h,s)=>{g.fillStyle='#101a14';g.fillRect(0,0,w,h);text(g,'LOOP',34,56,46,'#b9c7ae',{w:800});text(g,(s.v??4).toFixed(1),w*.71,h*.58,176,s.v<3?'#ff6a4d':'#7dffa6',{a:'right',w:800});text(g,'mA',w*.74,h*.68,88,s.v<3?'#ff6a4d':'#7dffa6',{w:800})},{glow:.8});H.lm=l;q.print(l.m,1.06,.777,0,0,.203);q.box(alu,.12,3.6,.12,-.35,-2.25,-.1,{r:.02});q.box(alu,.6,.05,.6,-.35,-4.06,-.1,{r:.01});
   const w=part('snLoopWire');H.loopW=keep(w).group;for(const s of [0,1])w.wire(['rubber',{color:s?'#1b1d20':'#c8282b',rough:.45}],[V(4.48+s*.1,2.92,.1),V(4.5+s*.12,3.2,.12),V(4.62+s*.12,3.45,.1),V(4.62+s*.12,3.63,.06)],.03,{seg:7});const c=keep(w.at());H.loopCut=c.group;c.cyl(['paint',{color:'#d3341f'}],.1,.05,4.63,3.33,.13,{axis:'z',seg:24});tag(c,'X',4.63,3.33,.16,.24,'#fff',90)}
  {const cap=(n,l)=>{const q=keep(part(n,TX+1,0,0,[0,0,-PI/2]));barrel(q,l,'#2f74c9',.24,.95);for(const y of [.4,.56])nut(q,.24,y);const f=keep(q.at());f.lathe(airy('#58a6ff',.24),[[0,-.24],[.12,-.21,.04],[.21,-.1,.04],[.24,0],[0,0]],0,0,0,{seg:28});return q.group};
   H.capLow=cap('snCapLow','capL');H.capHigh=cap('snCapHigh','capH');const br=(y,n)=>{const q=keep(part(n));q.box(zinc,.06,.62,.62,TX+1.48,y,0,{r:.01});q.box(zinc,.5,.06,.4,TX+1.25,y-.32,0,{r:.01});return q.group};H.brLow=br(2.4,'snBrLow');H.brHigh=br(4.6,'snBrHigh');H.capLow.position.y=2.4;H.capHigh.position.y=4.6}

  /* ---- a tray with four sensors ---- */
  {const q=part('snTray',1.15,B+.02,0);H.tray=keep(q).group;q.box(['plastic',{color:'#34424b'}],4.1,.06,1.3,0,.03,0,{r:.03});for(const z of [-.64,.64])q.box(['plastic',{color:'#34424b'}],4.1,.16,.05,0,.1,z,{r:.02});for(const x of [-2.04,2.04])q.box(['plastic',{color:'#34424b'}],.05,.16,1.3,x,.1,0,{r:.02});
   const a=keep(part('tkLim',-.55,B+.95,-.1));limitBody(a);const l=a.at(0,-.86,.28);lever(l);l.group.rotation.z=-1.35;a.group.scale.setScalar(.62);a.group.position.set(-.2,B+.76,-.1);
   const mk=(n,x,f)=>{const s=keep(part(n,x,B+.1,.05));barrel(s,'none',f,.24,.8);nut(s,.24,.36);nut(s,.24,.52);return s.group};const i=mk('tkInd',.72,'#e06a1c'),c=mk('tkCap',1.66,'#2f74c9');
   const e=keep(part('tkEye',2.6,B+.52,.1));eye(e,'none',null);e.group.scale.setScalar(.95);H.tk=[a.group,i,c,e.group];
   ['LIMIT SWITCH','INDUCTIVE','CAPACITIVE','PHOTO EYE'].forEach((s,j)=>q.print(print(420,90,(g,w,h)=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,w,h);text(g,s,w/2,h/2+3,50,'#1a2227',{a:'center',w:800})}),.88,.19,-1.42+j*.965,.27,.84))}

  /* ---- things for the cleaning step ---- */
  {const q=part('snKit',-1.35,B+.02,0);H.kit=keep(q).group;q.box(['plastic',{color:'#34424b'}],2.3,.06,1.3,0,.03,0,{r:.03});for(const z of [-.64,.64])q.box(['plastic',{color:'#34424b'}],2.3,.12,.05,0,.08,z,{r:.02});
   const c=keep(part('snCloth',-2,B+.1,.1));H.cloth=c.group;c.box(['cloth',{color:'#7fb6d8'}],.72,.09,.66,0,.05,0,{r:.04});c.box(['cloth',{color:'#8fc3e2'}],.6,.09,.58,.03,.13,.02,{r:.04,rot:[0,.12,0]});c.box(['cloth',{color:'#7fb6d8'}],.44,.08,.5,-.04,.21,0,{r:.035,rot:[0,-.1,.05]});
   const w=keep(part('snWrench',-.85,B+.14,.1,[-PI/2+.35,0,.5]));H.wrench=w.group;w.plate(['chrome',{color:'#cfd5d8',rough:.2}],[[-.09,-.45,.05],[.09,-.45,.05],[.08,.28,.05],[.2,.42,.05],[.17,.66,.03],[.07,.66,.02],[.07,.48,.03],[-.07,.48,.03],[-.07,.66,.02],[-.17,.66,.03],[-.2,.42,.05],[-.08,.28,.05]],.07,0,0,0);w.cyl(['chrome',{color:'#cfd5d8',rough:.2}],.17,.075,0,-.5,0,{axis:'z',seg:28})}
  const bk=part('snBracket',EYE.B,EY-.5,1.35);bk.box(['stainless',{}],.52,.1,.6,0,0,-.02,{r:.02});bk.cyl(nickel,.11,.1,.2,-.02,.33,{axis:'z',seg:6});bk.cyl(nickel,.11,.1,-.2,-.02,.33,{axis:'z',seg:6});H.bracket=keep(bk).group;

  /* ---- the press with its light curtain ---- */
  {const q=part('snPress',5.85,0,0),gr=['paint',{color:'#4f7f6a'}];H.press=keep(q).group;q.box(gr,2.5,2.1,1.7,0,1.1,-.3,{r:.08});q.box(gr,2.3,3.4,.6,0,3.7,-1,{r:.08});q.box(gr,2.5,1.25,1.7,0,5.6,-.3,{r:.1});q.box(['steel',{}],2.1,.16,1.4,0,2.22,-.15,{r:.02});q.cyl(['chrome',{}],.2,1.5,0,4.6,-.2,{seg:32});const pl=keep(q.at(0,3.95,-.15));H.platen=pl.group;pl.box(['steel',{color:'#8f979c'}],1.7,.3,1.1,0,0,0,{r:.03});pl.cyl(['chrome',{}],.2,1.2,0,.6,0,{seg:32});
   const pr=keep(part('snProp',5.85-.86,3.05,.28));H.prop=pr.group;pr.box(['paint',{color:'#f2c21b'}],.26,1.44,.26,0,0,0,{r:.03});for(const y of [-.68,.68])pr.box(['steel',{}],.36,.07,.36,0,y,0,{r:.01});tag(pr,'PROP',0,0,.134,.5,'#15181a',84,[0,0,PI/2]);
   q.print(print(900,240,(g,w,h)=>{g.fillStyle='#f2c21b';g.fillRect(0,0,w,h);g.fillStyle='#15181a';g.beginPath();g.moveTo(110,28);g.lineTo(200,204);g.lineTo(20,204);g.fill();text(g,'!',110,140,120,'#f2c21b',{a:'center',w:900});text(g,'CRUSH POINT',235,122,84,'#15181a',{w:900})}),1.8,.48,0,5.6,.556);
   q.box(['paper',{color:'#c49a63'}],.8,.5,.7,.15,2.56,.05,{r:.02,rot:[0,.3,.28]});
   const cu=part('snCurtain',5.85,0,.95);H.curtain=keep(cu).group;for(const x of [-1.3,1.3]){cu.box(['paint',{color:'#f2c21b'}],.24,3,.26,x,3.6,0,{r:.03});cu.box(['smoked',{}],.02,2.7,.12,x-Math.sign(x)*.125,3.6,0,{r:.004});cu.box(zinc,.14,.4,.3,x,2.2,-.15,{r:.02})}lamp(cu,'curt','#35e070',-1.3,4.95,.14,.06);const bm=airy('#ff2a1c',.55);for(let i=0;i<13;i++)cu.cyl(bm,.013,2.36,0,2.36+i*.205,0,{axis:'x',seg:8,bevel:0});H.cbeam=bm;
   const g=part('snGate',7.18,0,-.2);H.gate=keep(g).group;for(const z of [-.75,.85])g.box(['paint',{color:'#f2c21b'}],.08,3,.08,0,3.6,z,{r:.015});for(const y of [2.14,5.06])g.box(['paint',{color:'#f2c21b'}],.08,.08,1.68,0,y,.05,{r:.015});g.box(['lens',{color:'#e6f2f6',clear:.16}],.03,2.85,1.55,0,3.6,.05,{r:.01});g.box(['paint',{color:'#c8282b'}],.26,.55,.26,.14,4.6,.98,{r:.03});g.box(nickel,.07,.09,.22,.1,4.6,.8,{r:.01});
   const d=part('snDisc',4.05,3.7,.35);H.disc=keep(d).group;d.box(['powder',{color:'#aeb6b8'}],.8,1.1,.42,0,0,0,{r:.05});d.box(alu,.12,3.2,.12,0,-2.1,-.1,{r:.02});d.box(alu,.6,.05,.6,0,-3.67,-.1,{r:.01});d.cyl(['plastic',{color:'#f2c21b'}],.3,.05,0,.05,.23,{axis:'z',seg:36});tag(d,'ON',.0,.45,.215,.3,'#1a2227',80);tag(d,'OFF',-.02,-.4,.215,.34,'#1a2227',80);const hn=keep(d.at(0,.05,.29));H.handle=hn.group;hn.cyl(['plastic',{color:'#c8161d'}],.16,.1,0,0,0,{axis:'z',seg:28});hn.box(['plastic',{color:'#c8161d'}],.13,.5,.1,0,.02,.06,{r:.03});
   const lk=keep(part('snLocked',4.05,3.35,.75));H.locked=lk.group;padlock(lk);const tb=part('snTable');H.table=keep(tb).group;tb.box(['wood',{axis:'x'}],3.3,.1,.95,4.7,1.62,2.1,{r:.03});for(const x of [3.2,6.2])for(const z of [1.75,2.45])tb.box(['powder',{color:'#3a454d'}],.1,1.58,.1,x,.79,z,{r:.02});
   const ju=keep(part('snJumper',3.55,1.7,2.15));H.jumper=ju.group;ju.wire(['rubber',{color:'#c8282b',rough:.45}],[V(-.35,.05,.1),V(-.1,.06,-.2),V(.12,.3,0),V(.2,.06,.2),V(.42,.05,-.02)],.04,{seg:8});for(const [x,z] of [[-.42,.16],[.5,-.06]])ju.box(['steel',{}],.24,.08,.08,x,.05,z,{r:.02});
   const mg=keep(part('snMagnet',4.7,1.7,2.15));H.magnet=mg.group;mg.box(['paint',{color:'#c8282b'}],.42,.2,.26,-.05,.1,0,{r:.03});mg.box(nickel,.09,.1,.3,.23,.1,0,{r:.01});mg.box(['cloth',{color:'#c9c5b2'}],.16,.21,.27,-.05,.1,0,{r:.01});
   const lo=keep(part('snLock',5.85,1.95,2.15));H.lock=lo.group;padlock(lo);lo.box(['paper',{color:'#f7f5ee'}],.42,.62,.012,.5,.06,0,{r:.006});lo.print(print(420,620,(g,w,h)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,170);text(g,'DANGER',w/2,90,84,'#fff',{a:'center',w:900});['DO NOT','OPERATE'].forEach((t,i)=>text(g,t,w/2,260+i*88,72,'#16181a',{a:'center',w:800}));text(g,'NAME ______',w/2,460,44,'#16181a',{a:'center'});text(g,'DATE ______',w/2,540,44,'#16181a',{a:'center'})}),.42,.62,.5,.06,.008)}
  function padlock(q){q.box(['plastic',{color:'#d01f26'}],.42,.38,.2,0,0,0,{r:.05});q.tube(nickel,[V(-.13,.17,0),V(-.13,.42,0),V(.13,.42,0),V(.13,.17,0)],.038,{bend:.11,seg:10});q.print(print(200,180,(g,w,h)=>{text(g,'MY',w/2,60,60,'#fff',{a:'center',w:800});text(g,'LOCK',w/2,122,60,'#fff',{a:'center',w:800})}),.4,.36,0,0,.102)}

  /* ---- the meter ---- */
  {const M=keep(part('snMeter',2.95,4.5,-1.45));H.meterG=M.group;M.box(['rubber',{color:'#d9661f',rough:.62}],.95,1.65,.32,0,0,0,{r:.1,s:4});M.box(['plastic',{color:'#2a3036'}],.8,1.5,.05,0,0,.155,{r:.05});const l=live(560,280,(g,w,h,q)=>{g.fillStyle='#b9c7ae';g.fillRect(0,0,w,h);text(g,q.v??'0.0',w*.76,h*.58,160,'#141a14',{a:'right',w:800});text(g,'V',w*.79,h*.66,84,'#141a14',{w:800});text(g,'DC',22,38,46,'#141a14',{w:800})},{glow:.12});H.lcd=l;M.print(l.m,.72,.36,0,.46,.184);M.cyl(['plastic',{color:'#59636a'}],.23,.07,0,-.08,.2,{axis:'z',seg:36});M.box(['plastic',{color:'#dfe3e4'}],.08,.38,.05,0,-.08,.25,{r:.025,rot:[0,0,.7]});for(const [x,c] of [[-.18,'#1b1d20'],[.18,'#c8282b']])M.cyl(['plastic',{color:c}],.08,.24,x,-.58,.25,{axis:'z',seg:20});
   const probe=(n,c)=>{const q=keep(part(n));q.cyl(nickel,.02,.18,0,0,.09,{axis:'z',seg:10});q.cyl(['plastic',{color:c}],.08,.04,0,0,.21,{axis:'z',seg:20});q.cyl(['plastic',{color:c}],.05,.6,0,0,.52,{axis:'z',seg:16,bevel:.02});q.group.rotation.set(-.5,0,0);return q.group};H.red=probe('snRed','#c8282b');H.blk=probe('snBlack','#1b1d20');
   const lead=(n,c)=>{const q=keep(part(n));q.tube(['rubber',{color:c,rough:.5}],[V(0,0,0),V(0,1,0)],.03,{soft:true,seg:6});return q.group};H.lr=lead('snLeadR','#c8282b');H.lk=lead('snLeadK','#24272b')}
  const be=keep(part('snBeads'));H.beads=be.many(new T.MeshBasicMaterial({color:'#ffe04a'}),new T.SphereGeometry(.06,10,8),Array.from({length:40},()=>[0,-9,0]));H.beads.castShadow=false;H.beads.frustumCulled=false;H.beads.raycast=()=>{};H.beads.userData.shell=true;H.beadG=be.group;
 },{scale:1});
 H.group.traverse(m=>{if(m.isMesh&&air.includes(m.material)){m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.shell=true;m.renderOrder=3}});

 /* ---------- what each sensor sees ---------- */
 const W={itCarton:.95,itCarton2:.95,itCarton3:.95,itFoil:.95,itFoil2:.95,itTin:.76,itTin2:.76,itTin3:.76,itGlass:.7,itBottle:.62},steelish=n=>/Tin|Foil/.test(n),was={ind:false};let rig=null,ticking=false,phase=0,oldKey='';
 const over=(x,n)=>Math.abs((st.at?.[n]??99)-x)<W[n]/2;
 const lay=()=>{for(const n in H.items){const x=st.at?.[n];H.items[n].visible=x!==undefined&&x>-6.2&&x<4;if(x!==undefined)H.items[n].position.set(x,B+(st.lift?.[n]||0)*MM,0)}};
 function sense(){
  lay();const N=Object.keys(st.at||{});
  /* limit switch: the pack turns the lever until the roller rides on its top */
  let a=0;const max=.7;for(const n of N){const x=st.at[n],l=x-W[n]/2,r=x+W[n]/2;if(l<XL+.13&&r>XL-LEN*Math.sin(max)-.05)a=Math.max(a,Math.min(max,Math.asin(clamp((XL+.13-l)/LEN,0,1))))}H.lever.rotation.z=-a;H.lim=a>.3;H.bridge.position.y=5.02+(H.lim?-.105:.105);
  /* metal sensor */
  let g=99;for(const n of N)if(steelish(n)&&Math.abs(st.at[n]-XI)<W[n]/2+.02)g=Math.min(g,st.gap-(st.lift?.[n]||0));H.gapNow=g;was.ind=g<=FACTS.sn*(was.ind?FACTS.off:1)+1e-6;H.indOn=was.ind;light('ind',H.indOn&&st.power);
  /* eyes */
  const hit=x=>N.find(n=>over(x,n)),A=hit(EYE.A),Bn=hit(EYE.B),Cn=hit(EYE.C);H.eA=!!A;
  H.gain=2.4*(st.dirty?.5:1)*(st.tilt?.5:1);const back=Bn&&/Foil/.test(Bn)&&!st.polar;H.eB=Bn?!back:H.gain<1;H.eC=!!Cn&&!/Glass/.test(Cn);
  light('eyA',H.eA);light('eyA2',H.eA);light('eyB',H.eB);light('eyBg',!Bn&&H.gain>=1.5);light('eyC',H.eC);H.beamA.scale.z=A?.6:2.18;H.beamB.scale.z=Bn?.6:st.tilt?2.05:2.38;H.beamC.scale.z=Cn?.6:1.9;H.head.rotation.set(st.tilt?-.1:0,st.tilt?-.2:0,0);H.dirt.visible=!!st.dirty;H.dirt.children.forEach(m=>m.visible=!!st.dirty);
  /* the wheel */
  const t=((phase*180/PI+180)%30+30)%30;H.tooth=t<7||t>23;light('spd',H.tooth&&!!st.speed);H.wheel.rotation.z=phase;
  /* the tank */
  const y=Y0+st.level*IN;H.water.scale.y=Math.max(.001,st.level*IN);H.water.visible=st.level>.2&&!st.steel;H.capL=st.capLow&&y>=H.capLow.position.y&&H.capLow.position.x>TX;H.capH=st.capHigh&&y>=4.6;light('capL',H.capL);light('capH',H.capH);
  H.highIn=st.nc?!H.capH&&!st.hiCut:H.capH&&!st.hiCut;H.pump=st.fill&&(st.nc?H.highIn:!H.highIn);light('fill',H.pump);H.jet.visible=!!H.pump;H.jetC.scale.y=Math.max(.05,5.55-y);H.spill.visible=st.level>=81;H.mA=st.loopCut?0:4+16*clamp(st.level,0,FACTS.full)/FACTS.full;
  light('psu',true);light('none',false);light('curt',!st.curtOff);
  /* the wires of the metal sensor */
  const w=st.w||[1,1,1];st.power=!!(w[0]&&w[1]);H.in2=H.indOn&&w.every(Boolean)&&!st.broken&&st.type!=='NPN';for(const [i,a,b] of [[0,'brown','sBrown'],[1,'blue','sBlue'],[2,'black','sBlack']]){wires[a].visible=!!w[i];wires[b].visible=!w[i]}const dr=!!st.direct;wires.direct.visible=dr&&!!w[2];wires.black.visible=!dr&&!!w[2];for(const n of ['run1','run2'])wires[n].visible=!dr;wires.mend.visible=!dr&&!st.broken;H.cut.visible=!!st.broken;
  const key=[H.lim,H.in2,H.eA,H.eB,H.eC,H.capL,H.highIn,H.tooth&&st.speed,st.type,H.mA.toFixed(1),JSON.stringify(st.screen),st.v,st.nc].join();if(key!==oldKey){oldKey=key;H.card.set({l:[[1,H.lim,'LIMIT'],[2,H.in2,'METAL'],[3,H.eA&&!st.hideEyes,'EYE A'],[4,H.eB&&!st.hideEyes,'EYE B'],[5,H.eC&&!st.hideEyes,'EYE C'],[6,H.capL,'LOW'],[7,H.highIn,st.nc?'FILL OK':'HIGH'],[8,H.tooth&&!!st.speed,'SPEED']]});H.type.set({t:st.type});H.lm.set({v:H.mA});H.lcd.set({v:st.v||'0.0'});H.screen.set({r:st.screen||[['LEVEL SIGNAL',H.mA.toFixed(1)+' mA'],['METAL SENSOR',H.in2?'PART':'NO PART']]})}
 }
 /* beads show the way of the current, from + to the input */
 const line=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));return{d:L.at(-1),at(s){s=clamp(s,0,this.d-.001);let i=1;while(L[i]<s)i++;return pts[i-1].clone().lerp(pts[i],(s-L[i-1])/(L[i]-L[i-1]||1))}}},M4=new T.Matrix4();let road=null;
 function beadsAt(t){const on=st.showI&&H.in2;for(let i=0;i<40;i++){if(on){road=road||line([...[...paths.brown].reverse(),...[...paths.cable].reverse(),...paths.cable,...paths.direct]);const p=road.at(((i+(t*1.6)%1)/40)*road.d);M4.makeTranslation(p.x,p.y,p.z+.03)}else M4.makeTranslation(0,-9,0);H.beads.setMatrixAt(i,M4)}H.beads.instanceMatrix.needsUpdate=true}
 const wrap=()=>{for(const n in st.at)if(st.at[n]<-6.2)st.at[n]+=10.2};
 const shift=d=>{for(const n in st.at)st.at[n]-=d;H.seam.position.x=((H.seam.position.x-d)%1);phase+=d/.55};
 function tick(dt,time){dt=Math.min(dt,.05);if(st.run){shift(dt*1.1);wrap()}if(st.spin){phase+=dt*st.spin;}if(st.shake)st.lift={...st.lift,[st.shake]:Math.sin(time*26)*.35};sense();beadsAt(time);if(!(st.run||st.spin||st.shake||st.showI&&H.in2)){ticking=false;beadsAt(0);return false}}
 H.fresh=()=>{sense();beadsAt(0);const r=rig||Rig.current?.rig;if(!r)return;if(!ticking&&(st.run||st.spin||st.shake||st.showI&&H.in2)){ticking=true;r.tick(tick)}r.wake(300);r.shade()};
 H.set=o=>{Object.assign(st,o);if('gap' in o)H.ind.position.y=B+1+st.gap*MM;H.fresh()};
 /** Move the packs along by so many units. each(way) runs as they go. */
 H.go=async(c,d,ms,each)=>{let done=0;await c.go(ms,t=>{const to=t*d;while(done<to-1e-6){const s=Math.min(.05,to-done);shift(s);done+=s;sense();each?.(done)}H.fresh()})};
 /** Change one number of the state over time. */
 H.ease=async(c,key,to,ms)=>{const from=st[key];await c.go(ms,t=>H.set({[key]:mix(from,to,t)}))};
 /** Let the filling go on for so many inches. It stops by itself when the pump stops. */
 H.fill=async(c,inches,ms)=>{let done=0;await c.go(ms,t=>{const to=t*inches;while(done<to-1e-6){const s=Math.min(.25,to-done);done+=s;sense();if(H.pump)st.level=Math.min(82,st.level+s)}H.fresh()})};
 H.raise=v=>{H.pointer.position.y=Y0+v*IN;Rig.current?.rig.wake(200)};

 /* ---------- the meter ---------- */
 const SPOT={mT24:[.55,ROW+.18],mJ:[-.75,ROW-.18],mIn:[1.55,ROW-.18]},VAL={mT24:'24.0',mJ:'23.4',mIn:'0.0'};
 H.spots=()=>Object.fromEntries(Object.entries(SPOT).map(([k,[x,y]])=>[k,V(x,y,PZ+.41)]));
 const setLead=(g,from,to)=>{const m=g.children.find(c=>c.isMesh);if(!m)return;const mid=from.clone().lerp(to,.5);mid.y=Math.min(from.y,to.y)-.5;mid.z=Math.max(from.z,to.z)+.2;const old=m.geometry;m.geometry=form.tube([from,from.clone().add(V(0,-.06,.2)),mid,to],.03,{soft:true,seg:6,steps:36});m.position.set(0,0,0);if(old.userData.mine)old.dispose();m.geometry.userData.mine=true};
 H.leads=()=>{const v=H.red.visible;H.lr.visible=H.lk.visible=v;if(!v)return;H.group.updateWorldMatrix(true,true);H.red.updateWorldMatrix(true,true);const f=x=>H.meterG.localToWorld(V(x,-.58,.36)),e=o=>o.localToWorld(V(0,0,.82));setLead(H.lr,f(.18),e(H.red));setLead(H.lk,f(-.18),e(H.blk));Rig.current?.rig.shade()};
 H.probe=k=>{H.set({v:k?VAL[k]==='0.0'&&!st.broken?'23.4':VAL[k]:'0.0'});H.leads()};
 H.touch=k=>{H.red.position.copy(H.spots()[k]);H.probe(k)};
 H.capSpots=()=>({cLow:V(TX+1,2.4,0),cHigh:V(TX+1,4.6,0),cLeg:V(TX+.83,1.05,.75)});
 H.attach=r=>{rig=r;for(const o of [H.red,H.capLow])r.world.attach(o)};
 /** One known state. how: at {pack:x}, gap, lift, level, eyes, meter, tray, kit, press, and any key of st. */
 H.scene=(name,o={})=>{
  for(const n in st)delete st[n];Object.assign(st,{at:{},gap:4,lift:{},level:30,power:true,type:'PNP',w:[1,1,1],nc:true,capLow:true,capHigh:true,speed:true,polar:true,eyes:'ABC'},o);st.at={...st.at};st.lift={...st.lift};was.ind=false;phase=.12;oldKey='';H.seam.position.x=0;
  const show=(v,...g)=>g.forEach(x=>x.visible=!!v),find=n=>{let r;H.group.traverse(x=>{if(!r&&x.userData.part===n)r=x});return r},tank=!st.press;
  const E=n=>st.eyes.includes(n);show(E('A'),find('snThrough'));show(E('B'),find('snRetro'),find('snReflector'),H.bracket);show(E('C'),find('snDiffuse'));st.hideEyes=!st.eyes;
  show(tank,H.tank,H.fillG,H.scale,H.trans,H.loop,H.loopW);show(tank&&!st.steel,H.clear);show(tank&&st.steel,H.steel);show(st.point,H.pointer);show(st.loopCut,H.loopCut);show(tank&&st.capLow,H.capLow);show(tank&&st.capLow&&!st.loose,H.brLow);show(tank&&st.capHigh,H.capHigh,H.brHigh);
  H.capLow.rotation.set(0,0,-PI/2);if(st.loose){H.capLow.position.set(4.6,1.2,2)}else H.capLow.position.set(TX+1,2.4,0);
  show(st.speed,H.speed);show(!st.direct,find('snJ'));show(st.tray,H.tray,...H.tk);show(st.kit,H.kit,H.cloth,H.wrench);show(st.press,H.press,H.curtain,H.gate,H.disc,H.table,H.jumper,H.magnet,H.lock);show(false,H.locked,H.prop);H.platen.position.y=3.95;H.handle.rotation.z=0;H.cbeam.opacity=.55;
  show(st.meter,H.meterG,H.red,H.blk);H.blk.position.set(1.05,ROW-.18,PZ+.41);H.red.position.set(2.2,3.95,-1.2);H.red.rotation.set(-.5,0,0);
  H.ind.position.y=B+1+st.gap*MM;H.raise(st.point===true?0:st.point||0);H.leads();H.fresh();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 snConveyor:['Conveyor','It carries packs from right to left.'],snBelt:['Belt','A gearmotor pulls it.'],snLimit:['Limit switch','It has to be touched. A lever moves a contact.'],snLever:['Roller lever','The pack pushes it aside.'],snNc:['Contact pair NC','Two silver contacts at the top.'],snNo:['Contact pair NO','Two silver contacts at the bottom.'],snBridge:['Moving contact','The lever moves it from one pair to the other.'],
 snInd:['Inductive sensor','It makes a magnetic field in front of its face.'],snThrough:['Photo eye A','A sender in front and a receiver behind the belt.'],snRetro:['Photo eye B','Sender and receiver in one box, with a reflector behind the belt.'],snReflector:['Reflector','It sends the light back the way it came.'],snDiffuse:['Photo eye C','Sender and receiver in one box, and nothing behind the belt.'],
 snWheel:['Toothed wheel','Steel, twelve teeth. It turns with the belt drive.'],snSpeed:['Speed sensor','It sees each steel tooth that goes by.'],
 itCarton:['Carton','Cardboard.'],itCarton2:['Carton','Cardboard.'],itCarton3:['Carton','Cardboard.'],itFoil:['Coffee pack','Smooth, shiny film.'],itFoil2:['Coffee pack','Smooth, shiny film.'],itTin:['Steel can','Steel with a paper label.'],itTin2:['Steel can','Steel with a paper label.'],itTin3:['Steel can','Steel with a paper label.'],itGlass:['Glass jar','Glass with sauce in it.'],itBottle:['Plastic bottle','A bottle with a plastic cap.'],
 snPanel:['Panel','Power supply, input card, display and terminals.'],snSupply:['Power supply','It gives 24 volts DC to the sensors.'],snCard:['Input card','One light for each signal that arrives.'],snScreen:['Display','What the line has worked out from its sensors.'],snJ:['Terminal J1','Here the black wire from the sensor ends. A second wire goes on to the input.'],snT24:['Terminal +24 V','The plus side of the supply.'],snT0:['Terminal 0 V','The minus side of the supply.'],snTIn:['Terminal IN 2','The way into the input card.'],snWires:['Sensor wires','Brown, blue and black.'],snCables:['Sensor cables','They run along the frame.'],
 snTank:['Tank','It holds rinse water for the line.'],snWall:['Tank wall','Clear plastic.'],snSteel:['Tank wall','Steel.'],snFill:['Fill valve','Water runs in while its lamp is green.'],snScale:['Level scale','Inches of water.'],snPointer:['Level pointer','Set it to the level you worked out.'],snTrans:['Level transmitter','It feels the water pressure and sends a current.'],snLoop:['Loop meter','It shows the current in milliamps.'],snLoopWire:['Loop wires','Two wires carry the signal.'],
 snCapLow:['Capacitive sensor','It feels a change in an electric field, also through plastic.'],snCapHigh:['High level sensor','A capacitive sensor near the top.'],snBrLow:['Bracket','It holds the sensor against the wall.'],snBrHigh:['Bracket','It holds the sensor against the wall.'],
 snTray:['Tray','Four sensors to choose from.'],tkLim:['Limit switch','Works by touch.'],tkInd:['Inductive sensor','Works with a magnetic field.'],tkCap:['Capacitive sensor','Works with an electric field.'],tkEye:['Photo eye','Works with light.'],
 snKit:['Tray','Things for the job.'],snCloth:['Soft cloth','Clean and slightly damp.'],snWrench:['Wrench','For the two bracket nuts.'],snBracket:['Bracket','Two nuts hold the eye. They are loose now.'],
 snPress:['Press','It pushes lids down with great force.'],snCurtain:['Light curtain','Many beams side by side. Break one and the press stops.'],snProp:['Safety prop','A strong steel prop. It holds the ram up.'],snGate:['Side guard','A clear guard with an interlock switch.'],snDisc:['Disconnect','It cuts the power of the press.'],snLocked:['Lock on the disconnect','Nobody can turn it on.'],snTable:['Work table','Three things lie on it.'],snJumper:['Jumper wire','A short wire with a clip at each end.'],snMagnet:['Spare interlock key, taped','It fits into the interlock switch of the guard.'],snLock:['Your lock and tag','Your own lock, with your name on the tag.'],
 snMeter:['Multimeter','Set to volts DC.'],snRed:['Red probe','You move this one.'],snBlack:['Black probe','It stays on 0 V.'],snLeadR:['Red lead','It joins the red probe to the meter.'],snLeadK:['Black lead','It joins the black probe to the meter.'],snBeads:['Current','It flows from plus, through the sensor, to the input.']});
})();
