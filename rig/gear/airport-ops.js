/* A small airport without a tower, and the crew beside it: everything the lesson "Airports, radio and crew decisions" reads, moves and watches.
   Rig.Gear['airport-ops']() gives back {group, scene(name,how)} and the moving pieces. Load kit and fieldkit first.

   Stations, one at a time on the bench:
     strip   both ends of a runway, shortened, with a heading indicator
     field   the airport from above with its traffic pattern. 1 unit is 2,000 feet along the ground, heights are stretched to 1,250 feet a unit
     radio   an airband handheld and the airport data
     words   the phonetic alphabet and the numbers
     notes   four NOTAMs and the time of the job
     minds   a pilot, one thought and five antidotes
     limits  the pilot's own limits beside the numbers of today
     load    a drone with a growing load and its flight time
     crew    pilot, observer and a clock on the ground
     scan    an observer and 90 degrees of sky
     meet    the same yard with four cards and an airplane that comes in low
   The airport, its notices, the drone and all limits are made up for practice.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,TAU=PI*2,RAD=PI/180,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,skinOf,smooth}=Rig.Kit,{air,edge,drone,person,house,tree}=Rig.Field;
const INK='#16212b',GRASS=['cloth',{color:'#7f8f5a'}],FIELD=['cloth',{color:'#a89a62'}],TAR=['rubber',{color:'#43484b'}],WALK=['concrete',{}],DARK=['plastic',{color:'#1b1f23',rough:.5}],POST=['powder',{color:'#3a454d'}],PAPER='#f4f3e8';
const sign=(k,t,sub,w=1,o={})=>k.print(Rig.print(460,sub?170:110,(g,W,h)=>{g.fillStyle=o.bg||'#0d1c25';g.fillRect(0,0,W,h);text(g,t,W/2,sub?56:h/2+4,o.p||54,o.c||'#ffffff',{a:'center',w:800});if(sub)text(g,sub,W/2,124,o.q||34,o.d||'#bcd0da',{a:'center',w:600})}),w,w*(sub?170:110)/460,0,0,0);
const flat=(k,m,w,h,x,z,y,turn=0)=>k.print(m,w,h,x,y,z,[-PI/2,0,turn]);
const wrap=(g,s,x,y,max,lh)=>{let l='';for(const w of s.split(' ')){if(l&&g.measureText(l+' '+w).width>max){g.fillText(l,x,y);y+=lh;l=w}else l=l?l+' '+w:w}g.fillText(l,x,y);return y};
/** How long this training drone flies with p pounds on board: hover power grows with weight to the power 1.5. */
const LOAD={own:6,best:30,need:20,time:p=>LOAD.best*(LOAD.own/(LOAD.own+p))**1.5};

/** A single-engine airplane with a high wing, 1 long, 1.33 wide. The nose points to -z. */
function plane(k,name,size,o={}){
 const p=name?k.part(name):k.at(),q=p.at();p.group.userData.keep=true;q.group.scale.setScalar(size);
 const white=['gloss',{color:o.color||'#f3f1ea'}],trim=['gloss',{color:o.trim||'#b3262b'}],glass=['gloss',{color:'#22384a'}];
 // Fuselage: [along, half width, middle height, half height]
 const R=[[-.475,.034,.0,.034],[-.455,.06,.0,.055],[-.4,.07,.0,.066],[-.25,.076,.002,.078],[-.2,.078,.008,.086],[-.11,.08,.032,.112],[.06,.078,.034,.112],[.16,.062,.03,.09],[.3,.036,.034,.056],[.47,.012,.044,.03]];
 const at=(u,v,f=1)=>{const s=u*(R.length-1),i=Math.min(R.length-2,Math.floor(s)),t=s-i,m=j=>mix(R[i][j],R[i+1][j],t),a=v*TAU,c=Math.cos(a),n=Math.sin(a),e=.78;return[Math.sign(c)*Math.abs(c)**e*m(1)*f,m(2)+Math.sign(n)*Math.abs(n)**e*m(3)*f,m(0)]};
 const shell=(m,f,keep)=>q.add(skinOf(36,32,(u,v)=>at(u,v,f),keep,true),m);
 shell(white,1);shell(trim,1.012,(u,v)=>{const h=v<.5?v:(.5-(v-.5)+.5)%1,s=v<.5?v:0;return u>.08&&u<.97&&(v>.965||v<.0||(v>.5&&v<.535))});
 shell(glass,1.014,(u,v)=>{const side=(v>.04&&v<.15)||(v>.35&&v<.46),top=v>.04&&v<.46;return(u>.45&&u<.55&&top)||(u>.57&&u<.655&&side)||(u>.675&&u<.755&&side)});
 q.lathe(trim,[[0,.07],[.022,.035,.02],[.034,0],[0,0]],0,0,-.475,{rot:[-PI/2,0,0],seg:20});
 // Wing, tailplane, fin
 const foil=(span,root,tip,z,y,dih,straight)=>q.add(skinOf(28,18,(u,v)=>{const x=(u-.5)*span,f=Math.abs(x)/(span/2),c=mix(root,tip,clamp((f-straight)/(1-straight),0,1)),a=v*TAU,end=Math.sqrt(Math.max(0,1-f**24)),X=.5-.5*Math.cos(a);return[x,y+dih*Math.abs(x)+Math.sin(a)*c*.066*(1-.45*X)*end,z+(X-.3)*c]}),white);
 foil(1.33,.18,.125,-.06,.152,.03,.5);foil(.42,.115,.075,.42,.05,0,0);
 for(const s of [-1,1]){q.tube(white,[V(s*.075,-.05,-.06),V(s*.34,.152,-.07)],.008,{seg:8,soft:true,steps:1});q.box(s<0?['plastic',{color:'#e0322a',glow:'#c81d14',emissiveIntensity:.5}]:['plastic',{color:'#2fae58',glow:'#1b8a40',emissiveIntensity:.5}],.012,.012,.03,s*.664,.172,-.075,{r:.004});
  q.tube(white,[V(s*.05,-.07,.02),V(s*.15,-.155,.03)],.009,{seg:8,soft:true,steps:1});q.cyl(['rubber',{color:'#1d1e20'}],.034,.026,s*.158,-.16,.03,{axis:'x',seg:22,bevel:.006})}
 q.tube(white,[V(0,-.05,-.36),V(0,-.15,-.375)],.008,{seg:8,soft:true,steps:1});q.cyl(['rubber',{color:'#1d1e20'}],.03,.022,0,-.162,-.375,{axis:'x',seg:22,bevel:.006});
 q.plate(trim,[[-.31,.06],[-.485,.05],[-.525,.235],[-.45,.235],[-.4,.12]],.014,0,0,0,{rot:[0,PI/2,0],bevel:.004});
 for(const s of [-1,1])q.print(Rig.print(256,64,(g,w,h)=>text(g,o.id||'N123BF',w/2,h/2+2,50,INK,{a:'center',w:800}),{transparent:true}),.15,.0375,s*.05,.062,.215,[0,s*(PI/2+.17),0]);
 const pr=q.at(0,0,-.51);pr.group.userData.keep=true;for(const s of [0,PI])pr.box(DARK,.13,.018,.006,Math.cos(s)*.068,Math.sin(s)*.068,0,{r:.003,rot:[.5,0,s]});
 return{group:p.group,prop:pr.group,spin(a){pr.group.rotation.z=a},k:p}}
/** The number on the end of a runway, as the pilot who lands there reads it. */
const digits=(g,w,h,n)=>{g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.scale(.72,1);text(g,n,0,h*.03,h*.98,'#f2f1ea',{a:'center',w:800});g.restore()};
const two=v=>String(Math.round(v)).padStart(1,'0');

G['airport-ops']=()=>{
 const S={},H={S,lb:0,mins:30,mhz:122.7,LOAD,gaze:0},keep=o=>{o.group.userData.keep=true;return o};
 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // Both ends of a 75-foot runway. 1 unit is 50 feet, and the middle is left out.
   const s=st('stripSet',1.3,.02,0),b=s.part('aptGround');b.box(GRASS,5.0,.06,5.8,0,0,0,{r:.03});
   const r=s.part('aptStrip');r.box(TAR,1.5,.02,5.4,0,.04,0,{r:.006});const W=['paint',{color:'#eceae0',rough:.7}];
   for(const e of [1,-1]){for(let i=0;i<6;i++)r.box(W,.115,.004,.55,(i-2.5)*.225+(i<3?-.04:.04),.052,e*2.3,{r:.001})}
   for(let i=-1;i<=1;i++)r.box(W,.06,.004,.42,0,.052,i*.62,{r:.001});for(const e of [1,-1])for(let i=0;i<7;i++){r.cyl(DARK,.018,.05,e*.84,.055,-2.4+i*.8,{seg:12});r.ball(['plastic',{color:'#fff6d8',glow:'#ffe9a8',emissiveIntensity:.7}],.022,e*.84,.095,-2.4+i*.8,{seg:12})}
   const n1=live(320,400,(g,w,h,v)=>digits(g,w,h,v.n||'?')),n2=live(320,400,(g,w,h,v)=>digits(g,w,h,v.n||'?'));for(const m of [n1,n2]){m.m.transparent=true;m.m.roughness=.8}
   const a=keep(s.part('aptNumber',0,.056,1.55));flat(a,n1.m,.72,.9,0,0,0);const z=keep(s.part('aptNumberFar',0,.056,-1.55,[0,PI,0]));flat(z,n2.m,.72,.9,0,0,0);
   H.number=v=>{n1.set({n:v?two(v):'?'});H.num=v};H.far=v=>n2.set({n:v?two(v):'?'});
   const gy=keep(s.part('aptGyro',1.72,1.0,1.0,[-.12,-.12,0])),dial=live(700,700,(g,w,h,v)=>{const q=w/2,hd=v.h??287;g.fillStyle='#101417';g.beginPath();g.arc(q,q,q-2,0,7);g.fill();g.save();g.translate(q,q);for(let d=0;d<360;d+=5){g.save();g.rotate((d-hd)*RAD);g.fillStyle='#f3f1e6';const big=d%10===0;g.fillRect(big?-3:-1.5,-q+30,big?6:3,big?40:24);if(d%30===0)text(g,{0:'N',90:'E',180:'S',270:'W'}[d]||d/10+'',0,-q+104,56,'#f3f1e6',{a:'center',w:800});g.restore()}
     g.fillStyle='#ff9a2e';g.beginPath();g.moveTo(0,-q+14);g.lineTo(-17,-q-14);g.lineTo(17,-q-14);g.fill();g.fillRect(-8,-118,16,190);g.fillRect(-104,-46,208,22);g.fillRect(-40,52,80,16);g.restore();g.fillStyle='#0d1c25';g.fillRect(q-112,h*.68,224,84);text(g,hd+'°',q+6,h*.68+45,74,'#ffd24a',{a:'center',w:800})},{glow:.5});
   gy.cyl(['plastic',{color:'#22282d'}],.78,.16,0,0,-.09,{axis:'z',seg:64,bevel:.03});gy.ring(['aluminum',{color:'#8d979e'}],.72,.03,0,0,0,{axis:'z',seg:64});gy.print(dial.m,1.38,1.38,0,0,.012);for(const x of [-.6,.6])for(const y of [-.6,.6])gy.cyl('steel',.035,.03,x*.93,y*.93,0,{axis:'z',seg:14});gy.box(['plastic',{color:'#22282d'}],1.44,1.44,.1,0,0,-.09,{r:.12});gy.cyl(POST,.05,.9,0,-1.05,-.1,{seg:16});gy.cyl(POST,.3,.05,0,-.98,-.1,{seg:28,bevel:.015});
   H.gyro=gy.group;H.heading=h=>dial.set({h});H.lander=plane(s,'aptLander',.62)}

  { // The airport from above. -x in the turned plate is heading 287.
   const s=st('fieldSet',1.35,.02,-.05),f=s.at(0,0,0,[0,-17*RAD,0]),b=s.part('aptLand');b.box(GRASS,6.0,.07,5.3,0,0,0,{r:.04});const Y=n=>.05+n/1250;H.Y=Y;
   const g=f.part('aptBase0');for(const [x,z,w,d,c] of [[-1.35,-1.25,1.1,.75,'#93a05a'],[.95,-1.2,1.2,.8,'#b39f5e'],[-.6,1.55,1.3,.6,'#9c9a58'],[2.15,.62,.72,.9,'#b7a76a'],[1.1,1.65,.9,.5,'#87965a']])g.box(['cloth',{color:c}],w,.012,d,x,.038,z,{r:.004});
   const r=f.part('aptRunway');r.box(TAR,2.05,.012,.13,0,.044,0,{r:.003});for(let i=-6;i<=6;i++)r.box(['paint',{color:'#eceae0'}],.07,.003,.012,i*.13,.052,0,{r:.001});r.box(TAR,1.2,.01,.06,.35,.043,-.26,{r:.003});for(const x of [-.22,.94])r.box(TAR,.06,.01,.27,x,.043,-.14,{r:.003});r.box(TAR,.7,.01,.24,.4,.043,-.4,{r:.003});
   for(const [e,n,t] of [[1,'29',PI/2],[-1,'11',-PI/2]])flat(r,Rig.print(120,150,(q,w,h)=>digits(q,w,h,n),{transparent:true}),.1,.125,e*.94,0,.054,t);
   const hg=f.part('aptHangars');for(const x of [.12,.42]){hg.box(['galv',{color:'#aeb7ba'}],.24,.1,.2,x,.095,-.57,{r:.006});hg.plate(['paint',{color:'#4d6f86'}],[[-.115,0],[.115,0],[0,.06]],.26,x,.143,-.57,{rot:[0,PI/2,0],bevel:.004});hg.box(['paint',{color:'#e5e3da'}],.18,.075,.01,x,.082,-.468,{r:.002})}
   for(const [x,z,q] of [[-2.5,-1.6,.2],[-2.3,-1.75,.17],[2.5,-1.5,.22],[-2.55,1.5,.2],[-1.6,1.7,.17],[.2,1.95,.2],[2.6,1.7,.2],[-.3,-1.8,.18],[1.9,-1.75,.19]])tree(f,x,.03,z,q);house(f,-1.9,.03,.55,{w:.2,d:.15,h:.09});house(f,1.75,.03,-.75,{w:.2,d:.15,h:.09});
   // Wind cone in its segmented circle, much larger than life. The wide end points into the wind, 300 degrees.
   const w=f.part('aptSock',-.55,.04,-.72);for(let i=0;i<12;i++){const a=i/12*TAU;w.box(['paint',{color:'#f1efe6'}],.09,.012,.03,Math.cos(a)*.27,.008,Math.sin(a)*.27,{r:.003,rot:[0,-a+PI/2,0]})}w.cyl(['paint',{color:'#e9e6da'}],.012,.62,0,.31,0,{seg:12});const sk=w.at(0,.6,0,[0,-13*RAD,0]);const cone=(i)=>[mix(.07,.03,i/5),i*.085];for(let i=0;i<5;i++){const [a,x]=cone(i),[c,y]=cone(i+1);sk.cyl(['cloth',{color:i%2?'#f4efe4':'#e8641f'}],a,.085,x+.045,-.012*i*i*.35,0,{rot:[0,0,-PI/2-.05*i],seg:20,r2:c,bevel:.002})}sk.ring('steel',.071,.006,0,0,0,{axis:'x',seg:28});
   // The pattern for runway 29: left turns, so it lies south of the runway.
   const L=[['aptDepart',[[-.2,60,0],[-2.05,800,0]],'#63b8f0','DEPARTURE',[-1.35,-.3]],['aptCross',[[-2.2,850,.12],[-2.2,1000,1.38]],'#a98cf0','CROSSWIND',[-2.2,0]],['aptDown',[[-2.05,1000,1.5],[1.05,1000,1.5],[2.15,790,1.5]],'#f3c13a','DOWNWIND',[-.2,.0]],['aptBaseLeg',[[2.3,760,1.38],[2.3,400,.12]],'#f08a3c','BASE',[2.3,0]],['aptFinal',[[2.15,350,0],[1.05,30,0]],'#ef5b52','FINAL',[1.55,-.3]]];
   H.legs={};for(const [n,p,c,t] of L){const q=keep(f.part(n)),pts=p.map(([x,h,z])=>V(x,Y(h),z)),e=edge(c);q.tube(e,pts,.022,{seg:8,soft:true,steps:8});const a=pts.at(-1),d=a.clone().sub(pts.at(-2)).normalize(),m=q.add(form.lathe([[0,.17],[.07,0],[0,0]],{seg:14}),e,a.x,a.y,a.z);m.quaternion.setFromUnitVectors(V(0,1,0),d);
    const mid=pts.length>2?pts[0].clone().lerp(pts[1],.45):pts[0].clone().lerp(pts[1],n==='aptBaseLeg'?.12:.5),tg=q.at(mid.x+(n==='aptBaseLeg'?.3:0),mid.y+.2,mid.z,[-.45,17*RAD,0]);sign(tg,t,'',.78,{p:70,bg:'#0d1c25',c});for(const u of pts)q.tube(['steel',{}],[u,V(u.x,.04,u.z)],.004,{seg:5,soft:true,steps:1});H.legs[n]=q.group}
   H.route=[[-.2,60,0],[-2.05,800,0],[-2.2,850,.12],[-2.2,1000,1.38],[-2.05,1000,1.5],[1.05,1000,1.5],[2.15,790,1.5],[2.3,760,1.38],[2.3,400,.12],[2.15,350,0],[1.05,30,0]].map(([x,h,z])=>V(x,Y(h),z));
   const cr=new T.CatmullRomCurve3(H.route,false,'centripetal');H.flyer=plane(f,'aptFlyer',.5);H.along=t=>{const a=cr.getPointAt(clamp(t,0,1)),d=cr.getTangentAt(clamp(t,0,1));H.flyer.group.position.copy(a).y+=.03;H.flyer.group.rotation.y=Math.atan2(-d.x,-d.z)};
   // Three jobs, each under a clear column up to 400 feet
   for(const [n,x,z,t] of [['aptJobN',.95,-1.2,'A'],['aptJobE',2.15,.0,'B'],['aptJobS',-.2,1.5,'C']]){const q=f.part(n,x,0,z);q.cyl(['paint',{color:'#d83a2e'}],.13,.014,0,.05,0,{seg:36,bevel:.004});flat(q,Rig.print(120,120,(g,w)=>text(g,t,w/2,w/2+5,104,'#fff',{a:'center',w:800}),{transparent:true}),.2,.2,0,0,.06,17*RAD);q.tube(edge('#ffffff'),[V(0,.05,0),V(0,Y(400),0)],.005,{seg:5,soft:true,steps:1});H[n]=q.group;q.group.userData.keep=true}
   const w3=(x,h,z)=>{const c=Math.cos(-17*RAD),n=Math.sin(-17*RAD);return V(x*c+z*n+1.35,TOP+.06+Y(h),-x*n+z*c-.05)};H.w3=w3;H.off=-17*RAD;
   H.ends={east:w3(2.1,380,0),west:w3(-2.1,380,0),north:w3(.1,560,-1.1)};H.jobs={north:w3(.95,400,-1.2),east:w3(2.15,400,0),south:w3(-.2,400,1.5)};H.calls={down:w3(-.1,1000,1.5),base:w3(2.3,580,.75),final:w3(1.55,280,0),north:w3(-.2,1000,-1.15)};
   const nn=b;nn.cyl(['paint',{color:'#f1efe6'}],.2,.012,2.65,.04,-2.25,{seg:32});flat(nn,Rig.print(160,160,(g,w)=>{g.fillStyle='#b3141d';g.beginPath();g.moveTo(w/2,4);g.lineTo(w/2-26,58);g.lineTo(w/2+26,58);g.fill();text(g,'N',w/2,w*.66,86,INK,{a:'center',w:800})},{transparent:true}),.34,.34,2.65,-2.25,.05);
   const c=keep(s.part('aptData',2.35,.62,-2.35,[-.12,0,0]));H.data=c.group;c.box(['plastic',{color:'#1b2329'}],1.42,.98,.04,0,0,0,{r:.03});c.print(dataCard(),1.34,.9,0,0,.022);c.cyl(POST,.03,.55,0,-.5,-.04,{seg:12})}

  { // An airband handheld, about eight times life size.
   const s=st('radioSet',1.3,.02,-.1),r=s.part('aptRadio',.0,0,0,[0,.12,0]),sh=['plastic',{color:'#23292e',rough:.55}],sf=['rubber',{color:'#15191c'}];
   r.box(['plastic',{color:'#30383e'}],1.5,.3,1.0,0,.15,-.02,{r:.09,s:3});r.box(sh,1.12,2.15,.56,0,1.36,0,{r:.1,s:4});r.box(sf,1.17,.95,.5,0,.85,-.05,{r:.08,s:3});r.cyl(sf,.13,.12,-.33,2.48,-.02,{seg:28,bevel:.02});r.lathe(sf,[[0,1.45],[.06,1.45,.05],[.085,.35,.03],[.11,.05,.02],[.11,0],[0,0]],-.33,2.5,-.02,{seg:24});for(let i=0;i<5;i++)r.ring(sf,.105,.011,-.33,2.58+i*.05,-.02,{seg:28,thin:8});
   const lcd=live(520,300,(g,w,h,v)=>{g.fillStyle='#c9d6a8';g.fillRect(0,0,w,h);text(g,'AIR BAND',22,34,30,'#33402a');text(g,'RX',w-22,34,30,'#33402a',{a:'right',w:800});text(g,(v.f??122.7).toFixed(3),w/2,h*.52,106,'#1b2413',{a:'center',w:800});text(g,v.say||'MHz   Volume 6',w/2,h-36,30,'#33402a',{a:'center'})},{glow:.45});
   r.box(['gloss',{color:'#0c1013'}],.96,.6,.03,0,2.0,.28,{r:.03});r.print(lcd.m,.88,.508,0,2.0,.297);
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){r.box(['rubber',{color:'#495259'}],.2,.12,.05,(i-1)*.27,1.52-j*.17,.29,{r:.03,s:3});r.print(Rig.print(96,60,(g,w,h)=>text(g,'123456789*0#'[j*3+i],w/2,h/2+3,46,'#f1f3f2',{a:'center',w:800}),{transparent:true}),.15,.094,(i-1)*.27,1.52-j*.17,.317)}
   for(let i=0;i<6;i++)r.box(sf,.66,.022,.02,0,.78-i*.06,.282,{r:.008});r.print(Rig.print(420,50,(g,w,h)=>text(g,'Practice radio. Designed by J. A. Orcutt',w/2,h/2,21,'#aebac1',{a:'center',w:600}),{transparent:true}),.95,.113,0,.375,.282);
   const pt=r.part('aptPtt',-.59,1.72,0);pt.box(['rubber',{color:'#c9352a'}],.07,.44,.26,0,0,0,{r:.03,s:3});
   const vk=r.at(.06,2.52,0);vk.cyl(sf,.085,.13,0,0,0,{seg:24,bevel:.02});for(let i=0;i<14;i++)vk.box(sf,.012,.1,.02,Math.cos(i/14*TAU)*.087,0,Math.sin(i/14*TAU)*.087,{r:.003,rot:[0,-i/14*TAU,0]});
   const kn=keep(r.part('aptKnob',.36,2.56,0));kn.cyl(['plastic',{color:'#3b444b'}],.15,.24,0,0,0,{seg:36,bevel:.025});for(let i=0;i<22;i++)kn.box(sf,.016,.18,.024,Math.cos(i/22*TAU)*.152,-.01,Math.sin(i/22*TAU)*.152,{r:.004,rot:[0,-i/22*TAU,0]});kn.box(['paint',{color:'#ffb43a'}],.025,.012,.11,0,.122,.07,{r:.003});
   const c=s.part('aptCard',1.95,1.15,.1,[-.1,-.2,0]);c.box(['plastic',{color:'#1b2329'}],1.72,1.2,.04,0,0,0,{r:.03});c.print(dataCard(),1.62,1.09,0,0,.022);c.cyl(POST,.035,1.1,0,-.62,-.05,{seg:14});c.cyl(POST,.3,.04,0,-1.12,-.05,{seg:32});
   const hr=live(900,300,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);g.fillStyle=v.t?'#2e8b57':'#3a4b55';g.fillRect(0,0,16,h);text(g,v.t?'YOU HEAR':'NOTHING YET',44,48,36,v.t?'#7be3a0':'#9fb6c2',{w:800});g.fillStyle='#fff';g.font='700 46px Inter,Arial,sans-serif';g.textAlign='left';wrap(g,v.t||'Only noise on this frequency.',44,120,w-80,58)},{glow:.5}),hd=keep(s.part('aptHeard',1.95,2.25,-.1,[-.05,-.2,0]));hd.box(['plastic',{color:'#1b2329'}],2.22,.78,.04,0,0,-.024,{r:.03});hd.print(hr.m,2.16,.72,0,0,0);hd.cyl(POST,.03,.3,0,-.5,-.07,{seg:12});
   H.tune=v=>{H.mhz=Math.round(v*40)/40;lcd.set({f:H.mhz});Rig.current?.rig.wake(200)};H.hear=t=>hr.set({t})}

  { // The alphabet, one tile for each character
   const s=st('wordsSet',1.35,0,-.5),bd=s.at(0,1.65,0,[-.12,0,0]),b=bd.part('aptBoard');b.box(['wood',{}],5.5,3.2,.08,0,0,-.08,{r:.03});b.box(['powder',{color:'#20303a'}],5.34,3.04,.02,0,0,-.035,{r:.01});for(const x of [-2,2])b.box(['wood',{}],.12,1.9,.1,x,-.55,-.52,{r:.02,rot:[.42,0,0]});b.print(Rig.print(1200,70,(g,w,h)=>text(g,'Practice board. Designed by J. A. Orcutt',w/2,h/2,32,'#c4d6df',{a:'center',w:600}),{transparent:true}),3.4,.198,0,-1.42,-.02);
   const W='Alfa,Bravo,Charlie,Delta,Echo,Foxtrot,Golf,Hotel,India,Juliett,Kilo,Lima,Mike,November,Oscar,Papa,Quebec,Romeo,Sierra,Tango,Uniform,Victor,Whiskey,Xray,Yankee,Zulu'.split(','),N='Zero,One,Two,Three,Four,Five,Six,Seven,Eight,Nine'.split(',');
   const all=[...W.map(w=>[w[0],w,'#fbf8ea']),...N.map((w,i)=>[i+'',w==='Nine'?'Niner':w,'#dcecf5'])];all.forEach(([c,w,bg],i)=>{const q=bd.part('aptW'+c,(i%9-4)*.585,1.13-Math.floor(i/9)*.76,0);q.box(['plastic',{color:bg,rough:.5}],.55,.7,.05,0,0,0,{r:.03});q.print(Rig.print(176,224,(g,W2,h)=>{text(g,c,W2/2,84,118,'#1d4f91',{a:'center',w:800});text(g,w,W2/2,184,w.length>6?30:38,INK,{a:'center',w:800})},{transparent:true}),.55,.7,0,0,.027)});
   const l=live(1100,190,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);text(g,v.a||'N123BF',40,h/2+4,86,'#ffd24a',{w:800});text(g,v.b||'Say the last three',w-40,h/2+4,v.b&&v.b.length>22?44:52,'#ffffff',{a:'right',w:800})},{glow:.5}),p=s.part('aptSay',0,3.62,-.2,[-.05,0,0]);p.box('plastic',3.5,.64,.04,0,0,-.024,{r:.03});p.print(l.m,3.4,.587,0,0,0);for(const x of [-1.2,1.2])p.box(DARK,.06,.7,.04,x,-.4,-.06,{r:.01});H.say=(a,b)=>l.set({a,b})}

  { // Four notices
   const s=st('notesSet',1.35,0,-.6),bd=s.at(0,1.72,0,[-.12,0,0]),b=bd.part('aptNotes');b.box(['wood',{}],5.6,3.3,.08,0,0,-.08,{r:.03});b.box(['drywall',{color:'#b98f5e'}],5.42,3.12,.02,0,0,-.035,{r:.01});for(const x of [-2,2])b.box(['wood',{}],.12,1.9,.1,x,-.62,-.52,{r:.02,rot:[.42,0,0]});
   [['aptNoteA','A','!JNP 01/011 JNP TWY A EDGE LGT U/S','2701120200-2701202359'],['aptNoteB','B','!JNP 01/009 JNP AIRSPACE AEROBATIC ACFT WI AN AREA DEFINED AS 2NM RADIUS OF JNP SFC-5000FT','2701131700-2701131900'],['aptNoteC','C','!JNP 01/012 JNP AIRSPACE AEROBATIC ACFT WI AN AREA DEFINED AS 2NM RADIUS OF JNP SFC-5000FT','2701141700-2701141900'],['aptNoteD','D','!JNP 01/013 JNP APRON NORTH APN CLSD','2701141500-2701142300']].forEach(([n,c,t,w],i)=>{const q=bd.part(n,0,1.14-i*.75,0,[0,0,[.006,-.004,.004,-.007][i]]);q.box(['paper',{color:PAPER}],5.1,.68,.012,0,0,0,{r:.004});q.print(Rig.print(1530,204,(g,W,h)=>{g.fillStyle='#1d4f91';g.fillRect(0,0,92,h);text(g,c,46,h/2+4,76,'#fff',{a:'center',w:800});g.fillStyle=INK;g.font='700 50px Consolas,"Courier New",monospace';g.textAlign='left';g.textBaseline='middle';wrap(g,t,112,t.length>50?36:62,W-124,54);g.fillStyle='#b3141d';g.font='800 58px Consolas,"Courier New",monospace';g.fillText(w,112,h-34)},{transparent:true}),5.1,.68,0,0,.008);for(const x of [-2.45,2.45]){q.cyl(['gloss',{color:'#c8282b'}],.035,.03,x,.27,.02,{axis:'z',seg:18,bevel:.01})}});
   b.print(Rig.print(1000,50,(g,w,h)=>text(g,'PRACTICE, not a real notice. Designed by J. A. Orcutt',w/2,h/2,30,'#3a2a17',{a:'center',w:700}),{transparent:true}),3,.15,0,1.52-3.06,-.02);
   const d=s.part('aptJobTime',0,.26,1.5,[-.32,0,0]);d.box('plastic',4.0,.56,.05,0,0,0,{r:.03});d.print(Rig.print(1500,200,(g,w,h)=>{g.fillStyle='#b3141d';g.fillRect(0,0,w,h);text(g,'YOUR JOB',40,h/2+4,46,'#ffd9d5',{w:800});text(g,'Jan 14, 2027   1730 to 1830 Zulu',w-36,h/2+5,54,'#ffffff',{a:'right',w:800})}),3.9,.52,0,0,.027)}

  { // One thought and five antidotes. Each sign has the attitude on its back.
   const s=st('mindsSet',1.35,0,-.2),t=s.part('aptThought',.35,2.55,-.9,[-.05,0,0]);t.box(['plastic',{color:'#1b2329'}],4.0,.98,.05,0,0,-.03,{r:.05});t.print(Rig.print(1400,330,(g,w,h)=>{g.fillStyle='#fbf8ea';g.fillRect(0,0,w,h);text(g,'THE PILOT THINKS',50,52,38,'#5a6a74',{w:800});g.fillStyle=INK;g.font='800 66px Inter,Arial,sans-serif';g.textAlign='left';wrap(g,'“I have flown here 50 times. Nothing ever happens to me.”',50,142,w-90,84)}),3.9,.919,0,0,0);t.box(['plastic',{color:'#1b2329'}],.06,1.4,.05,1.7,-1.1,-.08,{r:.02});t.box(['plastic',{color:'#1b2329'}],.06,1.4,.05,-.6,-1.1,-.08,{r:.02});
   person(s,'aptThinker',-2.25,0,-.75,{size:2.35,turn:.35,arms:'hold'});
   H.flips=[];[['aptMindRule','Follow the rules. They are usually right.','ANTI-AUTHORITY','“Don’t tell me.”'],['aptMindFast','Not so fast. Think first.','IMPULSIVITY','“Do it quickly.”'],['aptMindMe','It could happen to me.','INVULNERABILITY','“It won’t happen to me.”'],['aptMindRisk','Taking chances is foolish.','MACHO','“I can do it.”'],['aptMindHelp','I’m not helpless. I can make a difference.','RESIGNATION','“What’s the use?”']].forEach(([n,a,b,q],i)=>{const p=keep(s.part(n,(i-2)*1.1,.72,1.0+[.0,.12,.16,.12,0][i],[-.1,0,0])),f=keep(p.at());H.flips.push(f.group);f.box(['plastic',{color:'#e8e4d3',rough:.5}],1.02,1.02,.05,0,0,0,{r:.05});
    f.print(Rig.print(400,400,(g,w,h)=>{g.fillStyle='#1f7a4d';g.fillRect(0,0,w,64);text(g,'ANTIDOTE',w/2,34,34,'#fff',{a:'center',w:800});g.fillStyle=INK;g.font='800 57px Inter,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';wrap(g,a,w/2,a.length>32?128:150,w-30,62)},{transparent:true}),.98,.98,0,0,.027);
    f.print(Rig.print(400,400,(g,w,h)=>{g.fillStyle='#b3261c';g.fillRect(0,0,w,64);text(g,'ATTITUDE',w/2,34,34,'#fff',{a:'center',w:800});text(g,b,w/2,150,b.length>13?33:38,INK,{a:'center',w:800});g.fillStyle='#5a3a35';g.font='700 46px Inter,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';wrap(g,q,w/2,250,w-40,56)},{transparent:true}),.98,.98,0,0,-.027,[0,PI,0]);p.cyl(POST,.03,.26,0,-.6,-.02,{seg:12});p.cyl(POST,.26,.04,0,-.71,.06,{seg:28})})}

  { // The pilot's own limits
   const s=st('limitsSet',1.35,0,-.5),bd=s.at(0,1.75,0,[-.12,0,0]),b=bd.part('aptLimits');b.box(['wood',{}],5.5,3.35,.09,0,0,-.08,{r:.05});b.box(['paper',{color:PAPER}],5.2,3.0,.02,0,-.06,-.026,{r:.006});b.box(['aluminum',{}],1.5,.22,.12,0,1.62,-.01,{r:.04});b.cyl('steel',.05,1.1,0,1.7,.05,{axis:'x',seg:16});for(const x of [-2,2])b.box(['wood',{}],.12,1.9,.1,x,-.62,-.52,{r:.02,rot:[.42,0,0]});
   b.print(Rig.print(1560,150,(g,w,h)=>{text(g,'GO OR NO-GO',30,54,58,INK,{w:800});text(g,'Practice. Designed by J. A. Orcutt',30,116,30,'#5a6a74',{w:600});text(g,'MY LIMIT',w*.62,h/2+18,42,'#1d4f91',{a:'center',w:800});text(g,'TODAY',w*.87,h/2+18,42,'#1d4f91',{a:'center',w:800})},{transparent:true}),5.2,.5,0,1.2,-.012);
   [['aptLimHealth','Pilot','Illness or strong stress','none','none'],['aptLimSleep','Pilot','Sleep last night','8 hours','4.5 hours'],['aptLimDrone','Aircraft','Battery at takeoff','90 % or more','100 %'],['aptLimWind','Environment','Wind','15 mph or less','9 mph'],['aptLimRush','External pressure','Time for the job','no rush','no rush']].forEach(([n,a,t,l,d],i)=>{const q=bd.part(n,0,.72-i*.49,0);q.box(['plastic',{color:i%2?'#e3ebee':'#eef1ec',rough:.6}],5.06,.45,.02,0,0,0,{r:.01});q.print(Rig.print(1518,135,(g,w,h)=>{text(g,a,26,36,32,'#5a6a74',{w:700});text(g,t,26,90,50,INK,{w:800});text(g,l,w*.62,h/2+4,48,INK,{a:'center',w:700});text(g,d,w*.88,h/2+4,56,INK,{a:'center',w:800})},{transparent:true}),5.06,.45,0,0,.012)});
   const sp=keep(bd.part('aptStamp',1.62,-.98,.09,[0,0,.1]));sp.print(Rig.print(640,240,(g,w,h)=>{g.strokeStyle='#b3141d';g.lineWidth=16;g.strokeRect(12,12,w-24,h-24);g.fillStyle='rgba(244,243,232,.88)';g.fillRect(22,22,w-44,h-44);text(g,'NO-GO',w/2,h/2+8,150,'#b3141d',{a:'center',w:800})},{transparent:true}),1.6,.6,0,0,0);H.stamp=sp.group}

  { // The load
   const s=st('loadSet',1.3,.02,-.2),pad=s.part('aptPad',-.55,0,.1);pad.cyl(['rubber',{color:'#2d353b'}],1.5,.05,0,.02,0,{seg:72,bevel:.015});pad.ring(['paint',{color:'#e6722a'}],1.36,.03,0,.045,0,{thin:6,seg:72});
   const d=drone(s,'aptLifter',2.5);H.lifter=d;const c=keep(s.part('aptCargo'));H.cargo=c.group;const bx=keep(c.at());bx.box(['drywall',{color:'#b98f5e'}],.62,1,.46,0,-.5,0,{r:.03});bx.box(['plastic',{color:'#e2b521'}],.635,1.004,.05,0,-.5,0,{r:.01});H.cargoBox=bx.group;for(const x of [-.2,.2]){c.tube(DARK,[V(x*.8,.16,0),V(x,.0,0)],.016,{seg:8,soft:true,steps:1});c.box(['aluminum',{}],.09,.03,.14,x,.0,0,{r:.01})}
   const l=live(760,760,(g,w,h,v)=>{const p=v.p||0,m=LOAD.time(p),ok=m>=LOAD.need;g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);text(g,'LOAD',40,54,38,'#9fb6c2',{w:700});text(g,p.toFixed(2)+' lb',w-40,54,54,'#fff',{a:'right',w:800});text(g,'TAKEOFF WEIGHT',40,124,38,'#9fb6c2',{w:700});text(g,(LOAD.own+p).toFixed(2)+' lb',w-40,124,54,'#fff',{a:'right',w:800});text(g,'FLIGHT TIME',40,222,38,'#9fb6c2',{w:700});text(g,m.toFixed(1)+' min',w/2,318,132,ok?'#7be3a0':'#ff8a70',{a:'center',w:800});
     const X=t=>40+(w-80)*t/30;g.fillStyle='#22343f';g.fillRect(40,430,w-80,86);g.fillStyle=ok?'#2e8b57':'#b8432f';g.fillRect(40,430,X(m)-40,86);g.fillStyle='#ffd24a';g.fillRect(X(20)-5,404,10,138);text(g,'You need 20 min',X(20)+40,580,40,'#ffd24a',{a:'center',w:800});text(g,'0',40,580,36,'#9fb6c2');text(g,'Training drone, calm air, near sea level',w/2,662,32,'#9fb6c2',{a:'center'});text(g,'Designed by J. A. Orcutt',w/2,716,28,'#9fb6c2',{a:'center'})},{glow:.5}),pn=s.part('aptMeter',2.12,1.32,.1,[-.1,-.22,0]);pn.box(['plastic',{color:'#1b2329'}],2.0,2.0,.06,0,0,-.034,{r:.05});pn.print(l.m,1.9,1.9,0,0,0);pn.cyl(POST,.04,.5,0,-1.15,-.06,{seg:14});pn.cyl(POST,.42,.05,0,-1.3,-.02,{seg:36});
   H.load=p=>{H.lb=p;H.mins=LOAD.time(p);bx.group.scale.setScalar(p?.34+.66*Math.cbrt(p/3):.001);bx.group.visible=c.group.visible=p>0;const y=1.62-p*.1;d.group.position.set(-.55,y,.1);c.group.position.set(-.55,y-.36,.1);l.set({p});Rig.current?.rig.shade()}}

  { // Pilot, observer and the clock. Twelve o'clock is where the drone is.
   const s=st('crewSet',1.4,.02,.15),b=s.part('aptYard');b.box(GRASS,6.0,.07,5.0,0,-.01,-.2,{r:.04});for(const [x,z,q] of [[-2.6,-2.3,.55],[-1.5,-2.45,.45],[1.6,-2.45,.5],[2.65,-2.2,.55]])tree(b,x,.02,z,q);
   const c=keep(s.part('aptClock',0,.03,0));H.clock=c.group;c.ring(['paint',{color:'#f1efe6'}],1.55,.022,0,.01,0,{thin:6,seg:96});for(let i=1;i<=12;i++){const a=i/12*TAU;flat(c,Rig.print(150,130,(g,w,h)=>text(g,i+'',w/2,h/2+6,112,i%3?'#eef0e2':'#ffd24a',{a:'center',w:800}),{transparent:true}),.46,.4,Math.sin(a)*1.24,-Math.cos(a)*1.24,.02)}
   person(s,'aptPilot',-.15,.03,.5,{size:.8,turn:PI,arms:'hold'});person(s,'aptObserver',.23,.03,.48,{size:.8,turn:PI-.5,arms:'shade',vest:'#d8e021',hat:'#f0b41c'});
   H.eyes=drone(s,'aptOwn',.6);H.p3low=plane(s,'aptThreeLow',.95);H.p3high=plane(s,'aptThreeHigh',.95,{trim:'#2b5fa8',id:'N54321'});H.p9low=plane(s,'aptNineLow',.95,{trim:'#2f7a49',id:'N45610'});H.p12=plane(s,'aptTwelve',.95,{trim:'#7a4a92',id:'N78211'});
   H.set4=()=>{for(const [o,p,r] of [[H.p3low,[2.25,.62,.0],PI/2-.1],[H.p3high,[2.15,2.35,-.1],PI/2+.1],[H.p9low,[-1.95,.62,-.05],-PI/2+.1],[H.p12,[0,2.35,-1.9],PI-.6]]){o.group.position.set(...p);o.group.rotation.set(0,r,0);o.group.visible=true}H.eyes.group.position.set(0,1.05,-1.55)}
   // The sprayer and the four cards of the last step
   H.duster=plane(s,'aptDuster',1.15,{color:'#f0b91f',trim:'#23303a',id:'N7714'});
   const cd=keep(s.at());H.cards=cd.group;[['aptGoAgain','GO AGAIN','when both say clear',-2.1],['aptComeDown','COME DOWN','and out of its way',-.7],['aptCallOut','CALL OUT','where it is',.7],['aptLandWait','LAND','and keep watching',2.1]].forEach(([n,a,t,x])=>{const q=cd.part(n,x,.36,1.75,[-.4,0,0]);q.box(['plastic',{color:'#1b2329'}],1.36,.73,.04,0,0,-.024,{r:.03});q.print(Rig.print(460,240,(g,w,h)=>{g.fillStyle='#fbf8ea';g.fillRect(0,0,w,h);text(g,a,w/2,92,56,'#1d4f91',{a:'center',w:800});text(g,t,w/2,176,39,INK,{a:'center',w:700})}),1.3,.678,0,0,0);q.box(DARK,.05,.4,.03,0,-.1,-.2,{r:.01,rot:[.6,0,0]})})}

  { // 90 degrees of sky, in patches of 5 degrees
   const s=st('scanSet',1.35,.02,1.05),b=s.part('aptMeadow');const sec=[[0,0]];for(let i=0;i<=24;i++){const a=(-50+i*100/24)*RAD;sec.push([Math.sin(a)*3.35,Math.cos(a)*3.35])}b.plate(GRASS,sec,.07,0,0,.35,{rot:[-PI/2,0,0],bevel:.01});b.cyl(GRASS,.62,.07,0,0,.3,{seg:48});
   person(s,'aptWatcher',0,.03,.25,{size:1.05,turn:PI,arms:'shade',vest:'#d8e021',hat:'#f0b41c'});
   const Rr=3.1,P=(d,y,r=Rr)=>[Math.sin(d*RAD)*r,y,-Math.cos(d*RAD)*r];const sky=s.part('aptSky');sky.add(skinOf(24,1,(u,v)=>P(mix(-45,45,u),mix(.35,1.95,v))),air('#7cc4ee',.3));for(let d=-45;d<=45;d+=10)sky.tube(edge('#e8f6ff'),[V(...P(d,.35)),V(...P(d,1.95))],.006,{seg:5,soft:true,steps:1});for(const y of [.35,1.95])sky.tube(edge('#e8f6ff'),Array.from({length:25},(_,i)=>V(...P(-45+i*3.75,y))),.008,{seg:5,soft:true,steps:24});
   for(let d=-42;d<=42;d+=12)tree(b,P(d,0,2.85)[0],.03,P(d,0,2.85)[2],.24+((d+42)%5)*.02,{pine:d%24===0});
   const ga=keep(s.part('aptGaze'));H.patch=[];for(let i=0;i<36;i++){const d=-45+i*2.5,m=ga.add(skinOf(1,1,(u,v)=>P(mix(d,d+2.5,u),mix(.37,1.93,v),Rr-.03)),air('#ffd24a',.5));m.userData.keep=true;H.patch.push(m)}
   const wd=live(620,170,(g,w,h,v)=>{g.fillStyle='#0d1c25';g.fillRect(0,0,w,h);text(g,'ONE LOOK',30,h/2+4,46,'#bcd0da',{w:700});text(g,(v.w||0)+'°',w-30,h/2+6,110,'#ffd24a',{a:'right',w:800})},{glow:.5}),q=s.part('aptWide',0,.28,1.0,[-.35,0,0]);q.box('plastic',1.62,.5,.04,0,0,-.024,{r:.03});q.print(wd.m,1.55,.425,0,0,0);H.wide=q.group;q.group.userData.keep=true;
   H.look=(mid,w)=>{H.gaze=w;H.patch.forEach((m,i)=>{const d=-45+i*2.5+1.25;m.visible=Math.abs(d-mid)<w/2+.01});wd.set({w});Rig.current?.rig.wake(200)};H.dot=plane(s,'aptDot',.26,{trim:'#23303a'});H.dot.group.position.set(...P(20,1.25,2.98));H.dot.group.rotation.y=PI+.9}

  H.mover=plane(k,'aptMover',.62);H.job=drone(k,'aptJobDrone',.42)
 },{scale:1});
 function dataCard(){return Rig.print(660,444,(g,w,h)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);const c='#8a2d6b';text(g,'JUNIPER',w/2,64,84,c,{a:'center',w:800});text(g,'122.9 Ⓒ',w/2,160,80,c,{a:'center',w:800});text(g,'4310 – 41',w/2,250,66,c,{a:'center',w:700});text(g,'RP 11',w/2,334,66,c,{a:'center',w:800});text(g,'Practice. Designed by J. A. Orcutt',w/2,h-36,28,'#5a6a74',{a:'center',w:600})})}
 H.group=out;H.attach=rig=>{for(const o of [H.mover.group,H.job.group])rig.world.attach(o)};
 H.setMover=(p,yaw=0,tilt=0)=>{H.mover.group.position.copy(p);H.mover.group.rotation.set(tilt,yaw,0,'YXZ')};
 /** Which way the nose points for a compass heading on the field plate, where north is up. */
 H.yaw=h=>-h*RAD;
 H.scene=(name,o={})=>{S.only(name);H.at=name;H.number(o.num||0);H.far(0);H.heading(287);H.gyro.position.set(1.72,1.0,1.0);H.gyro.rotation.set(-.12,-.12,0);H.lander.group.visible=false;H.lander.group.position.set(0,1.6,4);H.lander.group.rotation.set(0,0,0);
  for(const n in H.legs)H.legs[n].visible=!!o.legs;for(const n of ['aptJobN','aptJobE','aptJobS'])H[n].visible=!!o.jobs;H.data.visible=!!o.data;H.flyer.group.visible=!!o.flyer;H.along(o.flyer||0);
  H.tune(122.7);H.hear('');H.say('N123BF','Say the last three');for(const f of H.flips)f.rotation.y=0;H.stamp.visible=false;H.load(o.load||0);H.lifter.spin(.4);
  H.set4();const meet=!!o.meet;H.clock.visible=!meet;H.cards.visible=meet;for(const p of [H.p3low,H.p3high,H.p9low,H.p12])p.group.visible=!meet;H.duster.group.visible=meet;H.duster.group.position.set(2.35,1.25,-1.5);H.duster.group.rotation.set(0,PI/2,0);if(meet)H.eyes.group.position.set(.1,1.5,-1.3);
  H.look(0,o.wide||0);H.dot.group.visible=false;H.wide.visible=true;H.mover.group.visible=!!o.mover;H.setMover(o.mover||V(0,0,0),o.yaw||0);H.job.group.visible=!!o.job;if(o.job)H.job.group.position.copy(o.job);Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 aptGround:['Grass','Beside the runway.'],aptStrip:['Runway','75 feet wide. The middle is left out in this model.'],aptNumber:['Runway number','You set it.'],aptNumberFar:['Number at the other end','The same strip, seen the other way.'],aptGyro:['Heading indicator','It shows where the nose points.'],aptLander:['Airplane','A light airplane with one engine.'],
 aptLand:['Land around the airport','North is up.'],aptBase0:['Fields','Farm land.'],aptRunway:['Runway 11/29','One strip with two names.'],aptHangars:['Hangars','North of the runway.'],aptSock:['Wind cone','Its wide end points into the wind.'],aptDepart:['Departure','Straight ahead after takeoff.'],aptCross:['Crosswind','The first turn after takeoff.'],aptDown:['Downwind','Beside the runway, opposite to the landing.'],aptBaseLeg:['Base','Across the end of the runway.'],aptFinal:['Final','In line with the runway.'],aptFlyer:['Airplane','In the traffic pattern.'],aptJobN:['Job A','A field north of the runway.'],aptJobE:['Job B','A field east of the runway.'],aptJobS:['Job C','A field south of the runway.'],aptData:['Airport data','As a chart prints it.'],aptMover:['Airplane','Drawn larger than life.'],aptJobDrone:['Drone','Drawn larger than life, at 400 feet.'],
 aptRadio:['Airband radio','You use it to listen.'],aptPtt:['Talk button','Leave it alone. You only listen.'],aptKnob:['Channel knob','It changes the frequency.'],aptCard:['Airport data','As a chart prints it.'],aptHeard:['What you hear','The voice from the radio.'],
 aptBoard:['Alphabet board','One word for each letter.'],aptSay:['Call sign','Painted on the airplane.'],
 ...Object.fromEntries('Alfa,Bravo,Charlie,Delta,Echo,Foxtrot,Golf,Hotel,India,Juliett,Kilo,Lima,Mike,November,Oscar,Papa,Quebec,Romeo,Sierra,Tango,Uniform,Victor,Whiskey,Xray,Yankee,Zulu'.split(',').map(w=>['aptW'+w[0],[w,'The word for '+w[0]+'.']])),
 ...Object.fromEntries('Zero,One,Two,Three,Four,Five,Six,Seven,Eight,Niner'.split(',').map((w,i)=>['aptW'+i,[w,'The word for '+i+'.']])),
 aptNotes:['Notice board','Four practice NOTAMs.'],aptNoteA:['Notice A','Taxiway lights.'],aptNoteB:['Notice B','Airspace, January 13.'],aptNoteC:['Notice C','Airspace, January 14.'],aptNoteD:['Notice D','A closed apron.'],aptJobTime:['Your job','January 14, 1730 to 1830 Zulu.'],
 aptThought:['The thought','What goes on in the head of the pilot.'],aptThinker:['Pilot','Ready to start.'],aptMindRule:['Follow the rules','They are usually right.'],aptMindFast:['Not so fast','Think first.'],aptMindMe:['It could happen to me','An antidote.'],aptMindRisk:['Taking chances is foolish','An antidote.'],aptMindHelp:['I’m not helpless','I can make a difference.'],
 aptLimits:['Checklist','The limits of this training pilot.'],aptLimHealth:['Illness or stress','Limit: none. Today: none.'],aptLimSleep:['Sleep','Limit: 8 hours. Today: 4.5 hours.'],aptLimDrone:['Battery','Limit: 90 percent. Today: 100 percent.'],aptLimWind:['Wind','Limit: 15 miles an hour. Today: 9.'],aptLimRush:['Time for the job','Limit: no rush. Today: no rush.'],aptStamp:['Stamp','No flight today.'],
 aptPad:['Landing pad','Flat and clear.'],aptLifter:['Training drone','6 pounds without a load.'],aptCargo:['Load','It hangs under the middle.'],aptMeter:['Flight time','For this training drone.'],
 aptYard:['Job site','Open ground.'],aptClock:['Clock on the ground','Twelve is where the drone is.'],aptPilot:['Pilot','Flies the drone.'],aptObserver:['Visual observer','Watches the drone and the sky.'],aptOwn:['Your drone','At twelve o’clock.'],aptThreeLow:['Red airplane','Right of you, low.'],aptThreeHigh:['Blue airplane','Right of you, high.'],aptNineLow:['Green airplane','Left of you, low.'],aptTwelve:['Purple airplane','Ahead of you, high.'],
 aptDuster:['Yellow airplane','It sprays fields and flies low.'],aptCallOut:['Call out','Say where it is.'],aptComeDown:['Come down','And out of its way.'],aptLandWait:['Land','And keep watching.'],aptGoAgain:['Go again','When both say clear.'],
 aptMeadow:['Meadow','Open ground.'],aptWatcher:['Visual observer','Looks at the sky.'],aptSky:['Sky','90 degrees wide, with a line every 10 degrees.'],aptGaze:['One look','What the eyes take in before they move on.'],aptWide:['Width of one look','In degrees.'],aptDot:['Airplane','Small and far away.']});
})();
