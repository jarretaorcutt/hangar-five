/* The measuring bench: everything the lesson "Measure to a thousandth" reads, sets and checks.
   Rig.Gear.measuring() gives back {group, scene(name,how)} and the moving pieces. Rig.Measuring keeps the scale rules and the builders, so another lesson can use the same tools.

   The scales are not painted to look right. They follow one rule, SCALE, and the model and the check in the scratch script both use it:
     40 threads an inch, so one turn of the thimble is 0.025 inch
     25 lines around the thimble, so one line is 0.001 inch
     10 vernier steps take the room of 9 thimble lines, so the line that meets gives 0.0001 inch
   Stations, one at a time on the bench: mic, pins, heat, caliper, bore, choose, stickers, dial.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{MAT,TOP,text,live,bench,stations,smooth,titleBlock}=Rig.Kit;

/** Lengths in inches along the micrometer. Its anvil face is at 0. X0 is where the thimble edge stands at a reading of zero. */
const SCALE={X0:1.78,turn:.025,step:2*PI/25,from:2,
 /** Where the thimble stands at a reading: how far out, and how far around. */
 thimble:r=>({x:SCALE.X0+r,a:(r/.001)*SCALE.step}),
 /** Angle of line m on the thimble itself, of line n of the vernier, and the place of line n of the sleeve. */
 line:m=>m*SCALE.step,vern:n=>(SCALE.from+.9*n)*SCALE.step,sleeve:n=>SCALE.X0+n*.025};
/** Read in the texts named in extra/measuring.js. */
const FACTS={alu:12.8e-6,cool:68,press:[.5,2],share:.1};
/** This training part. */
const PART={d:.625,tol:.001,bar:6,hot:98,cool:12,bore:1.0004};
const INK=['cloth',{color:'#050607',rough:1}],SATIN=['stainless',{color:'#d3d7da',rough:.42}],DARK=['steel',{color:'#6d7780',rough:.42}],CARB=['steel',{color:'#8b949b',rough:.2}],ENAM=['powder',{color:'#31546a'}],CREAM='#f4f1e6';
const flat=[-PI/2,0,0],word=(s,o={})=>Rig.print(o.w||128,o.h||128,(g,w,h)=>{g.clearRect(0,0,w,h);if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,w,h)}text(g,s,w/2,h/2+(o.px||100)*.05,o.px||100,o.c||'#12161a',{a:'center',w:o.b||800})},{transparent:!o.bg});
const card=(k,w,h,draw,x,y,z,o={})=>{const q=k.at(x,y,z,o.rot||[-.16,0,0]);q.box(['paper',{color:CREAM}],w,h,.05,0,h/2,0,{r:.015});q.print(Rig.print(Math.round(w*(o.res||300)),Math.round(h*(o.res||300)),(g,W,h2)=>{g.fillStyle=CREAM;g.fillRect(0,0,W,h2);draw(g,W,h2)}),w-.06,h-.06,0,h/2,.028);q.box(DARK,Math.min(.9,w*.5),.07,.5,0,.03,-.02,{r:.02});return q};

/** An outside micrometer, 0 to 1 inch, in inches, on its own axis along x. names: give every piece a name to tap. plain: no small numbers, for a tool that stands far away.
    Gives back {set(reading)}. */
function mic(k,o={}){
 const {X0,step}=SCALE,P=(n,kk=k)=>o.names?kk.part(n):kk.at(),body=o.color?['powder',{color:o.color}]:ENAM;
 // The frame: a forged C with its open side up
 const pts=[[-.44,.17,.05],[-.07,.17,.04],[-.07,-.16]],arc=(cx,cy,rx,ry,a,b,n)=>{for(let i=0;i<=n;i++){const t=mix(a,b,i/n);pts.push([cx+Math.cos(t)*rx,cy+Math.sin(t)*ry])}};arc(.53,-.2,.6,.62,PI,2*PI,18);pts.push([1.13,.24,.04],[1.5,.24,.04]);arc(.53,-.2,.97,1.02,2*PI,PI,22);
 const fr=P('micFrame');fr.plate(body,pts,.3,0,0,0,{bevel:.03});fr.cyl(body,.24,.42,1.32,0,0,{axis:'x',bevel:.03,seg:40});
 fr.plate(['plastic',{color:'#20262b'}],[[.12,-.98,.05],[.94,-.98,.05],[1.06,-.86,.05],[0,-.86,.05]],.34,0,0,0,{bevel:.02});if(!o.plain)fr.print(word('0-1 in.   0.0001 in.',{w:640,h:80,px:56,c:'#e8ecee'}),.74,.0925,.53,-.92,.176);
 const an=P('micAnvil');an.cyl(CARB,.125,.4,-.2,0,0,{axis:'x',bevel:.006,seg:40});an.cyl(SATIN,.127,.3,-.26,0,0,{axis:'x',bevel:.01,seg:40});
 const sl=P('micSleeve');sl.cyl(SATIN,.26,1.62,X0-.28+.81,0,0,{axis:'x',bevel:.012,seg:64});
 const u=new T.BoxGeometry(1,1,1),q=.2612,at=(x,a,l,w)=>[x,Math.sin(a)*q,Math.cos(a)*q,-a,0,0,l,w,.004];
 const ticks=[at(X0+.505,0,1.03,.0055)];for(let n=0;n<=40;n++){const long=n%4===0,l=long?.1:.055;ticks.push([SCALE.sleeve(n),-Math.sin(l/2/q)*q,Math.cos(l/2/q)*q-.0005,l/2/q,0,0,.005,l,.005])}sl.many(INK,u,ticks);
 if(!o.plain)for(let n=0;n<=10;n++){const a=-.62;sl.print(word(String(n%10)),.075,.075,SCALE.sleeve(n*4)-.022,Math.sin(a)*(q+.002),Math.cos(a)*(q+.002),[-a,0,0])}
 // The vernier lines run the whole length, so they meet the thimble at every reading
 if(!o.plain)for(let n=0;n<=10;n++){const a=SCALE.vern(n),v=P('vern'+n);v.many(INK,u,[at(X0+.48,a,1.04,.0042)]);v.print(word(String(n%10)),.05,.05,X0-.085,Math.sin(a)*(q+.002),Math.cos(a)*(q+.002),[-a,0,0])}
 const sp=P('micSpindle');sp.group.userData.keep=true;sp.cyl(CARB,.125,.06,.03,0,0,{axis:'x',bevel:.006,seg:40});sp.cyl(SATIN,.124,1.5,.8,0,0,{axis:'x',bevel:.005,seg:40});
 const lk=P('micLock');lk.cyl(DARK,.07,.12,1.33,.28,.0,{bevel:.015,seg:20});lk.box(DARK,.09,.07,.34,1.33,.35,.14,{r:.03});
 const th=P('micThimble');th.group.userData.keep=true;
 th.lathe(SATIN,[[0,1.36],[.315,1.36,.02],[.315,.2],[.27,0],[.262,0],[.262,.1]],0,0,0,{rot:[0,0,-PI/2],seg:96});
 const rk=[];for(let i=0;i<60;i++){const a=i/60*2*PI;rk.push([1,Math.sin(a)*.316,Math.cos(a)*.316,-a,0,0,.56,.018,.012])}th.many(DARK,u,rk);
 const tilt=Math.atan(.045/.2),ln=[];for(let m=0;m<25;m++){const a=SCALE.line(m),l=m%5?.085:.13,r=.27+.225*l/2+.0004;ln.push([l/2,Math.sin(a)*r,Math.cos(a)*r,-a,-tilt,0,l,.0055,.004])}th.many(INK,u,ln);
 if(!o.plain)for(let m=0;m<25;m+=5){const a=SCALE.line(m);th.print(word(String(m),{w:160}),.125,.1,.265,Math.sin(a)*.3175,Math.cos(a)*.3175,[-a,0,0])}
 const ra=P('micRatchet',th);ra.group.position.x=1.36;ra.cyl(DARK,.13,.08,.04,0,0,{axis:'x',bevel:.01});ra.cyl(SATIN,.17,.34,.25,0,0,{axis:'x',bevel:.02,seg:40});const rr=[];for(let i=0;i<30;i++){const a=i/30*2*PI;rr.push([.25,Math.sin(a)*.17,Math.cos(a)*.17,-a,0,0,.26,.017,.014])}ra.many(DARK,u,rr);
 const set=r=>{const p=SCALE.thimble(r);sp.group.position.x=r;th.group.position.x=p.x;th.group.rotation.x=p.a};set(0);return{set,frame:fr.group,thimble:th.group}}

/** A round dial with one hand. n marks around it. label: what stands at mark i. */
function dial(k,R,o={}){
 k.lathe(o.body||DARK,[[0,.12],[R*1.1,.12,.03],[R*1.1,-.2,.04],[0,-.2]],0,0,0,{rot:[PI/2,0,0],seg:72});k.ring(['chrome'],R*1.05,.045,0,0,.15,{axis:'z',seg:72});
 k.print(Rig.print(900,900,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fbfaf4';g.beginPath();g.arc(450,450,448,0,7);g.fill();const n=o.n||100;for(let i=0;i<n;i++){const a=i/n*2*PI-PI/2,big=i%(o.big||10)===0,mid=i%5===0;g.strokeStyle='#14191d';g.lineWidth=big?7:4;const r0=big?360:mid?378:392;g.beginPath();g.moveTo(450+Math.cos(a)*r0,450+Math.sin(a)*r0);g.lineTo(450+Math.cos(a)*428,450+Math.sin(a)*428);g.stroke();if(big)text(g,o.label?o.label(i):String(i),450+Math.cos(a)*304,450+Math.sin(a)*304+4,o.px||68,'#14191d',{a:'center',w:800})}(o.words||[]).forEach((s,i)=>text(g,s,450,570+i*52,o.wpx||42,'#3c4a54',{a:'center'}))},{transparent:true}),2*R,2*R,0,0,.123);
 const hd=k.at(0,0,o.high||.2);hd.group.userData.keep=true;hd.plate(['enamel',{color:'#b3151b'}],[[-.02*R,-.2*R],[.02*R,-.2*R],[.012*R,.9*R],[-.012*R,.9*R]],.015,0,0,0);hd.cyl(['steel'],R*.07,.06,0,0,.01,{axis:'z',bevel:.01});return v=>{hd.group.rotation.z=-v*2*PI}}

/** A dial caliper, 0 to 6 inches, in inches. The beam runs along +x from the fixed jaw. */
function caliper(k,o={}){
 const P=(n,kk=k)=>o.names?kk.part(n):kk.at(),bm=P('calBeam');bm.box(SATIN,8.3,.62,.13,3.75,0,0,{r:.02});bm.box(['steel',{color:'#9ba4ab'}],7.9,.12,.02,3.75,.13,.066,{r:.004});
 if(!o.plain)bm.print(Rig.print(3600,200,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<=65;i++){const x=20+i*54.5;g.fillStyle='#12161a';g.fillRect(x-3,h-(i%10?70:110),6,i%10?70:110);if(i%10===0)text(g,String(i/10),x+14,54,82,'#12161a',{w:800});else text(g,String(i%10),x,h-98,30,'#12161a',{a:'center'})}},{transparent:true}),3600/545,200/545,3600/1090-20/545,-.12,.0665);
 const jaw=(q,up)=>q.plate(SATIN,up?[[-.02,.29],[-.02,.98,.02],[-.1,1.0,.02],[-.42,.44,.08],[-.42,.29]]:[[0,-.29],[0,-1.62,.03],[-.12,-1.62,.05],[-.34,-1.0,.15],[-.42,-.29]],.13,0,0,0,{bevel:.012});
 const a=P('calOut'),b=P('calIn');jaw(a);jaw(b,true);bm.box(SATIN,.46,.6,.13,-.2,0,0,{r:.02});
 const sl=P('calSlide');sl.group.userData.keep=true;sl.plate(SATIN,[[0,-.29],[0,-1.62,.03],[.12,-1.62,.05],[.34,-1.0,.15],[.42,-.29]],.13,0,0,0,{bevel:.012});sl.plate(SATIN,[[.02,.29],[.02,.98,.02],[.1,1.0,.02],[.42,.44,.08],[.42,.29]],.13,0,0,0,{bevel:.012});
 for(const y of [.37,-.37])sl.box(SATIN,1.9,.16,.22,.96,y,.01,{r:.02});for(const x of [.12,1.8])sl.box(SATIN,.2,.8,.07,x,0,.1,{r:.02});sl.box(SATIN,1.9,.86,.06,.96,0,-.1,{r:.02});
 const d=P('calDial',sl);d.group.position.set(.95,0,.29);const hand=dial(d,.56,{n:100,words:['.001 in.'],wpx:60,px:80});
 const w=P('calWheel',sl);w.cyl(DARK,.16,.16,1.55,-.55,.02,{axis:'z',bevel:.02,seg:30});w.box(SATIN,.3,.24,.08,1.55,-.47,-.06,{r:.02});
 const l=P('calLock',sl);l.cyl(DARK,.1,.22,1.2,.55,0,{bevel:.02,seg:24});
 const rod=P('calRod');rod.group.userData.keep=true;rod.box(['steel',{color:'#c3cad0'}],7.6,.1,.05,4.12,-.17,.0,{r:.01});
 return{set(r){sl.group.position.x=r;rod.group.position.x=r;hand(r/.1)},hand}}

Rig.Measuring={SCALE,FACTS,PART,mic,dial,caliper,card,word};

G.measuring=()=>{
 const S={},H={S,r:0,lb:0,temp:PART.hot,grow:0,dev:0,seen:0};
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S),GRAN=['rock',{color:'#4b5156',rough:.35,grain:[30,.02,.1,.25]}];

  { // one micrometer, in a stand
   const s=st('micSet',0,0,0),U=2.05,m=s.at(-3.3,2.95,0);m.group.scale.setScalar(U);m.group.userData.keep=true;H.mic=mic(m,{names:true});H.roll=m.group;
   const std=s.part('micStand');std.group.userData.keep=true;H.stand=std.group;std.box(['castIron',{color:'#3c454c'}],2.6,.3,2,-2.2,.15,0,{r:.08});std.cyl('steel',.16,.5,-2.2,.5,0);for(const z of [-.42,.42])std.box(DARK,1.1,.5,.14,-2.2,.78,z,{r:.04});std.box(DARK,1.1,.14,.9,-2.2,.56,0,{r:.03});std.cyl('steel',.09,1.5,-2.2,.82,0,{axis:'z',bevel:.03});std.cyl(['plastic'],.24,.24,-2.2,.82,.78,{axis:'z',bevel:.05});
   const w=m.part('gageBlock');w.group.userData.keep=true;w.box(['chrome',{color:'#d5dadd',rough:.14}],.4996,.9,.354,.25,.12,0,{r:.012});w.print(word('.500',{w:256,px:92}),.26,.13,.25,.4,.179);H.block=w.group;
   const p=m.part('spacerPin');p.group.userData.keep=true;p.cyl(['aluminum',{color:'#dfe3e6',rough:.28}],PART.d/2,1.5,0,0,0,{axis:'z',bevel:.03,seg:72});H.pin=p.group;
   const sq=m.part('squareBlock');sq.group.userData.keep=true;H.dirt=sq.group;const u=V();for(let i=0;i<5;i++)sq.ball(['castIron',{color:'#7a4a22'}],.014+.004*(i%3),.006,.05-.028*i,.09-.03*((i*3)%5),{seg:10});
   const pp=s.part('paperStrip');pp.group.userData.keep=true;pp.box(['paper',{color:'#fdfcf7'}],.02,.62,2.4,0,0,0,{r:.004});pp.box(['paper',{color:'#fdfcf7'}],.024,.62,.3,0,0,1.3,{r:.005});H.paper=pp.group;
   H.open=r=>{H.r=r;H.mic.set(Math.max(r,0));Rig.current?.rig.shade()};
   /** The frame gives and the soft part gives. Under half a pound the faces have not settled yet. */
   H.squeeze=lb=>{H.lb=lb;const t=PART.d;H.open(lb<FACTS.press[0]?t+.0006*(1-lb/FACTS.press[0])+.0001:lb<=FACTS.press[1]?t:t-.0002*(lb-FACTS.press[1]))}}

  { // one pin, measured in three places
   const s=st('pinsSet',.2,0,.1),y=1.25;s.box(GRAN,8.6,.34,3.2,.2,.17,0,{r:.05});for(const x of [-3.1,3.5])s.plate(DARK,[[-.6,0,.03],[.6,0,.03],[.6,1.05,.03],[.42,1.05,.02],[0,.62,.02],[-.42,1.05,.02],[-.6,1.05,.03]],.5,x,.34,0,{rot:[0,PI/2,0]});
   const al=['aluminum',{color:'#dfe3e6',rough:.27}],R=.52,bar=s.part('pinBar',0,y+.33,0);bar.cyl(al,R,8.2,.2,0,0,{axis:'x',bevel:.05,seg:64});
   [['pinA',-1.75,'A','0.6251'],['pinB',.2,'B','0.6249'],['pinC',2.15,'C','0.6236']].forEach(([n,x,l,v],i)=>{const p=s.part(n,x,y+.33,0);p.sleeve(['copper',{color:['#3f86c4','#3f86c4','#3f86c4'][i],rough:.35}],R+.006,.62,.012,0,0,0,{axis:'x',seg:64,bevel:.002});p.box(['paper',{color:CREAM}],1.7,.98,.05,0,1.42,-.5,{r:.02});p.box(DARK,.06,1.6,.05,0,.3,-.56,{r:.01});p.print(Rig.print(510,294,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'PLACE '+l,w/2,62,56,'#5b6770',{a:'center',w:800});text(g,v,w/2,186,128,'#16212b',{a:'center',w:800})}),1.64,.92,0,1.42,-.472)});
   const c=s.part('pinCard',.2,.34,1.45);c.box(['paper',{color:CREAM}],3.7,.9,.05,0,.42,0,{r:.02,rot:[-.35,0,0]});c.print(Rig.print(1110,270,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'DRAWING:  Ø .6250 ± .0010',w/2,92,72,'#b5161c',{a:'center',w:800});text(g,'Part H5-310, spacer pin. Designed by J. A. Orcutt',w/2,200,38,'#3c4a54',{a:'center'})}),3.62,.86,0,.43,.03,[-.35,0,0])}

  { // a warm bar against a dial, on a granite plate
   const s=st('heatSet',.2,0,0);s.part('granite').box(GRAN,9.6,.7,3.6,0,.35,0,{r:.06});const stop=s.part('endStop',-3.5,.7,0);stop.box(DARK,.7,1.5,1.4,-.35,.75,0,{r:.05});stop.cyl(CARB,.16,.12,.03,.55,0,{axis:'x',bevel:.01});
   const glow=new T.MeshStandardMaterial({color:'#d9dde0',metalness:.75,roughness:.36,emissive:'#ff5a1f',emissiveIntensity:0});const b=s.part('warmBar',-3.41,1.25,0);b.group.userData.keep=true;H.bar=b.group;b.box(['aluminum',{color:'#dfe3e6'}],6,.86,.9,3,0,0,{r:.03}).material=glow;H.glow=glow;for(const x of [1.2,4.8])s.box(DARK,.5,.12,1.1,-3.41+x,.76,0,{r:.02});b.print(word('ALUMINUM, 6 IN.',{w:900,h:120,px:88}),2.4,.32,3,0,.456);
   const d=s.part('growDial',3.5,1.25,-.1);d.box(DARK,.4,3.1,.4,1.05,.7,-.5,{r:.05});d.box(DARK,1.3,.3,.8,1.05,-.45,-.4,{r:.05});const dd=d.at(.55,1.32,0);H.growHand=dial(dd,.86,{n:50,big:5,label:i=>String(i),px:84,words:['.0001 in.'],wpx:60});d.cyl('chrome',.08,1.4,-.21,0,.02,{axis:'x',bevel:.02});d.cyl('chrome',.12,.7,.5,.2,-.1,{});d.box(DARK,.5,.34,.3,.62,.0,0,{r:.05});
   const t=s.part('thermo',-1.1,2.05,-1.25,[-.12,0,0]);const face=live(760,330,(g,w,h,q)=>{g.fillStyle='#0d1a14';g.fillRect(0,0,w,h);text(g,'PART TEMPERATURE',40,48,40,'#86a898');text(g,(q.v??98).toFixed(1)+' °F',w-40,200,150,q.v<70?'#8df0b4':'#ffc078',{a:'right',w:800})},{glow:.55});t.box('plastic',3.4,1.55,.3,0,.6,0,{r:.09});t.print(face.m,3.1,1.35,0,.6,.156);t.box('plastic',.3,1.3,.26,0,-.65,-.08,{r:.04});t.wire(['rubber'],[V(1.5,.1,0),V(2,-.3,.3),V(2.1,-.6,.8),V(1.9,-.42,1.2)],.04,{});
   H.wait=min=>{H.min=min;H.temp=FACTS.cool+(PART.hot-FACTS.cool)*Math.exp(-min/PART.cool);H.grow=PART.bar*FACTS.alu*(H.temp-FACTS.cool);H.growHand(H.grow/.005);glow.emissiveIntensity=(H.temp-FACTS.cool)/30*.1;face.set({v:H.temp});Rig.current?.rig.shade()}}

  { // a dial caliper and a block with a blind hole
   const s=st('caliperSet',-4.1,1.95,.1),U=1.02,c=s.at();c.group.scale.setScalar(U);c.group.userData.keep=true;H.cal=caliper(c,{names:true});for(const x of [2.4,5.6]){s.box(DARK,.16,1.45,.3,x,-1.13,-.35,{r:.03});s.box(DARK,1,.12,1.2,x,-1.9,-.2,{r:.03});s.box(DARK,.3,.12,.5,x,-.4,-.15,{r:.03})}
   const b=s.part('holeBlock',U*7.9,-.17*U,0);b.group.userData.keep=true;H.holeBlock=b.group;const al=['aluminum',{color:'#cfd5d9'}],h=.18,W=1.5;b.box(al,W,.75,1.3,W/2,h+.375,0,{r:.02});b.box(al,W,.75,1.3,W/2,-h-.375,0,{r:.02});b.box(al,W-.625*U,2*h,1.3,.625*U+(W-.625*U)/2,0,0,{r:.01});b.box(al,.625*U,2*h,.5,.625*U/2,0,-.4,{r:.005});b.box(DARK,1.2,.8,1.1,W/2,-1.32,0,{r:.04});b.print(word('CUT OPEN',{w:400,h:90,px:66}),.9,.2,W/2,.62,.656);
   H.caliperAt=r=>{H.cr=r;H.cal.set(r);Rig.current?.rig.shade()}}

  { // a dial bore gauge in a ring that is cut open
   const s=st('boreSet',.4,0,0),U=2.3,R=U/2,Y=1.55;s.box(DARK,4,.3,2.8,0,.15,0,{r:.05});const rg=s.part('boreRing',0,Y,0);rg.sleeve(['aluminum',{color:'#ccd3d8'}],R+.65,2.4,.65,0,0,0,{seg:96,from:PI/2,arc:PI,bevel:.02});for(const e of [-1,1])rg.box(['aluminum',{color:'#e3e7ea'}],.63,2.38,.02,e*(R+.325),0,0,{r:.004});
   const g=s.part('boreGauge',0,Y,0);g.group.userData.keep=true;H.gauge=g.group;g.cyl(SATIN,.3,.5,0,.05,0,{bevel:.04,seg:40});g.cyl(DARK,.2,1.5,0,1,0,{bevel:.03});g.cyl(['plastic',{color:'#1d2327'}],.27,1.7,0,2.35,0,{bevel:.06});g.cyl(SATIN,.14,.4,0,3.35,0,{});
   const lt=g.at(-.6,0,0);lt.cyl(CARB,.13,.95,0,0,0,{axis:'x',bevel:.04});lt.ball(CARB,.13,-.47,0,0,{seg:20});const rt=g.at(.6,0,0);rt.group.userData.keep=true;rt.cyl(CARB,.13,.95,0,0,0,{axis:'x',bevel:.04});rt.ball(CARB,.13,.47,0,0,{seg:20});g.box(SATIN,1.2,.16,.34,0,.3,0,{r:.04});
   const d=g.part('boreDial',0,4.35,.05);const hand=dial(d,.92,{n:100,label:i=>String(i>50?100-i:i),words:['.0001 in.'],wpx:52,px:74});
   lt.group.position.x=-(R-.6);H.rock=v=>{H.rockAt=v;const a=(v-62)*.09*PI/180,D=PART.bore/Math.cos(a);H.dev=D-1;g.group.rotation.z=-a*2.4;rt.group.position.x=R-.6;hand(H.dev/.01);Rig.current?.rig.shade()}}

  { // three tools to choose from
   const s=st('chooseSet',0,0,0);const r=s.part('pickRule',.4,.05,1.75);r.box(SATIN,8.2,.05,.95,0,0,0,{r:.01});r.print(Rig.print(2460,285,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<=192;i++){const x=30+i*12.5,l=i%32===0?130:i%16===0?100:i%8===0?78:i%4===0?58:36;g.fillStyle='#12161a';g.fillRect(x-1.5,h-l,3,l);if(i%32===0)text(g,String(i/32),x+10,92,76,'#12161a',{w:800})}text(g,'32nds',w-240,60,44,'#12161a')},{transparent:true}),8.2,.95,0,.027,0,flat);
   const c=s.part('pickCal',-2.8,.12,.1);const cc=c.at(0,0,0,flat);cc.group.scale.setScalar(.86);caliper(cc,{plain:true}).set(0);
   const m=s.part('pickMic',-3.1,.33,-1.72);const mm=m.at(0,0,0,[-PI/2,0,0]);mm.group.scale.setScalar(.92);mic(mm,{plain:true}).set(.25);
   const q=s.part('chooseCard',2.7,.02,-1.5);card(q,2.7,1.5,(g,w,h)=>{text(g,'PIN H5-311',40,56,58,'#16212b',{w:800});text(g,'Ø .6250 ± .0005',40,170,86,'#b5161c',{w:800});titleBlock(g,w-24,h-22,w-60,170,{title:'SPACER PIN',no:'H5-311',rev:'A'})},0,0,0)}

  { // three micrometers with their calibration labels
   const s=st('stickersSet',0,0,0);[['calA','#7b2f35','A',['SN 4407','CAL 02 SEP','DUE 02 MAR'],'4407'],['calB','#31546a','B',['SN 4412','CAL 05 JAN','DUE 05 JUL'],'4421'],['calC','#3d5a3a','C',['SN 4430','CAL 12 JAN','DUE 12 JUL'],'4430']].forEach(([n,c,l,t,sn],i)=>{const x=-2.9+i*3.35,p=s.part(n,x,0,0);p.box(['castIron',{color:'#3c454c'}],2,.22,1.7,.3,.11,0,{r:.06});p.box(DARK,.7,.95,.42,.3,.64,-.05,{r:.05});const m=p.at(-.1,1.98,0);m.group.scale.setScalar(.7);const mg=mic(m,{plain:true,color:c});mg.set(.02);m.print(word('No. '+sn,{w:400,h:110,px:88,c:'#ffffff'}),.8,.22,.53,-.96,.186);
    p.box(['paper',{color:'#fbfaf2'}],1.95,1.12,.04,.35,.62,.93,{r:.02,rot:[-.3,0,0]});p.print(Rig.print(700,400,(g,w,h)=>{g.fillStyle='#fbfaf2';g.fillRect(0,0,w,h);g.fillStyle='#1f5f8f';g.fillRect(0,0,w,92);text(g,'CALIBRATED',w/2,50,58,'#ffffff',{a:'center',w:800});t.forEach((q,j)=>text(g,q,36,146+j*72,62,'#16212b',{w:j===2?800:700}));text(g,'Designed by J. A. Orcutt',36,368,30,'#5b6770');text(g,l,w-90,228,170,'#c9d2d8',{a:'center',w:800})}),1.9,1.08,.35,.627,.953,[-.3,0,0])});
   const d=s.part('todayCard',.4,.02,-1.9);card(d,3.3,1.05,(g,w,h)=>{text(g,'TODAY:  10 MARCH',w/2,h/2,80,'#16212b',{a:'center',w:800})},0,2.2,0);d.box(DARK,.14,2.3,.14,0,1.1,-.12,{r:.02});d.box(DARK,1.6,.12,.7,0,.06,-.1,{r:.03})}

  { // one dial, to be read straight on
   const s=st('dialSet',.2,0,0);s.box(['castIron',{color:'#3c454c'}],2.8,.4,2.2,0,.2,-.2,{r:.1});s.cyl('steel',.14,1.4,0,1,-.3,{});const t=s.part('bigDial',0,2.75,0);t.group.userData.keep=true;H.turnDial=t.group;const hand=dial(t,1.62,{n:100,high:.42,words:['.001 in.'],px:66});hand(.03);t.cyl('chrome',.12,.7,0,-2,-.05,{});t.cyl('steel',.24,.3,0,-1.75,-.05,{});
   H.face=v=>{H.faceAt=v;const a=(v-H.square)*.62*PI/180;t.group.rotation.y=-a;H.seen=.003-Math.tan(a)*.3/1.45/(2*PI)*.1;Rig.current?.rig.shade()};H.square=64}
 },{scale:1});

 H.spots=()=>{const y=TOP+.04+2.95;return{between:V(-3.27,y,0),sleeve:V(-3.3+2.05*1.95,y+.75,0),thimble:V(-3.3+2.05*2.7,y+.9,0)}};
 H.attach=rig=>{rig.world.attach(H.paper)};
 /** Bring one station out and put the rest away. how: what a step wants different from the way the station usually stands. */
 H.scene=(name,o={})=>{for(const n in S)S[n].visible=n===name+'Set';H.at=name;H.roll.rotation.x=(o.roll||0)*PI/180;H.stand.visible=!o.roll;
  H.block.visible=!!o.block;H.pin.visible=!!o.pin;H.pin.position.set(PART.d/2,0,0);H.dirt.visible=!!o.dirt;H.paper.visible=!!o.paper;if(o.paper)H.paper.position.set(-1.7,TOP+1.3,1.9);H.lb=0;H.open(o.open??0);
  H.wait(o.wait??0);H.caliperAt(o.cal??0);H.holeBlock.visible=true;H.rock(o.rock??10);H.face(o.face??0);Rig.current?.rig.shade();return H};
 H.scene('mic');return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 micFrame:['Frame','The stiff C that holds the anvil in line with the spindle.'],micAnvil:['Anvil','The face that never moves.'],micSpindle:['Spindle','The face that moves in and out.'],micSleeve:['Sleeve','It does not turn. Its lines are 0.025 inch apart.'],micThimble:['Thimble','It turns and moves the spindle. One line is 0.001 inch.'],micRatchet:['Ratchet stop','It slips when the pressure is right.'],micLock:['Lock','It holds the spindle where it is.'],micStand:['Stand','It holds the micrometer so both hands are free.'],
 gageBlock:['Gauge block','Steel, 0.500 inch, true to a few millionths.'],spacerPin:['Spacer pin','The training part, aluminum.'],squareBlock:['Grit','A few specks on the anvil, drawn larger than life.'],paperStrip:['Paper strip','Clean paper with no lint.'],
 pinBar:['Spacer pin','One part, measured in three places.'],pinA:['Place A','Near the left end.'],pinB:['Place B','In the middle.'],pinC:['Place C','Near the right end.'],pinCard:['Drawing note','The size and its limits.'],
 granite:['Granite plate','Flat, heavy and slow to change temperature.'],endStop:['End stop','The bar rests against it.'],warmBar:['Aluminum bar','6 inches long at 68 °F.'],growDial:['Dial indicator','It shows how much longer the bar is now.'],thermo:['Thermometer','It reads the part, not the room.'],
 calBeam:['Beam','Inches and tenths are marked here.'],calOut:['Outside jaws','They close on the outside of a part.'],calIn:['Inside jaws','They open against the walls of a hole.'],calSlide:['Slide','It carries the dial along the beam.'],calDial:['Dial','One line is 0.001 inch. One turn is 0.1 inch.'],calWheel:['Thumb wheel','It moves the slide gently.'],calLock:['Lock screw','It holds the slide.'],calRod:['Depth rod','It comes out of the end as the jaws open.'],holeBlock:['Block with a blind hole','Cut open so you can see the bottom.'],
 boreRing:['Ring with the bore','Cut open so you can see the gauge.'],boreGauge:['Dial bore gauge','It compares a bore with a size it was set to.'],boreDial:['Dial','One line is 0.0001 inch.'],
 pickRule:['Steel rule','Marked in 32nds of an inch.'],pickCal:['Dial caliper','Marked in 0.001 inch.'],pickMic:['Vernier micrometer','Marked in 0.0001 inch.'],chooseCard:['Drawing','The size and its limits.'],
 calA:['Micrometer A','Read its label.'],calB:['Micrometer B','Read its label and its frame.'],calC:['Micrometer C','Read its label and its frame.'],todayCard:['Date','Today is 10 March.'],bigDial:['Dial indicator','The hand stands above the scale.']});
Object.assign(Rig.PARTS,{vern0:['Vernier line 0','One of the long lines along the sleeve.'],vern1:['Vernier line 1','One of the long lines along the sleeve.'],vern2:['Vernier line 2','One of the long lines along the sleeve.'],vern3:['Vernier line 3','One of the long lines along the sleeve.'],vern4:['Vernier line 4','One of the long lines along the sleeve.'],vern5:['Vernier line 5','One of the long lines along the sleeve.'],vern6:['Vernier line 6','One of the long lines along the sleeve.'],vern7:['Vernier line 7','One of the long lines along the sleeve.'],vern8:['Vernier line 8','One of the long lines along the sleeve.'],vern9:['Vernier line 9','One of the long lines along the sleeve.'],vern10:['Vernier line 0, the upper one','One of the long lines along the sleeve.']});
})();
