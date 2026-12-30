/* The small line and its digital twin, for the lesson "Try it on the model first".
   Rig.Gear['digital-twin']() gives back {group, scene(name,how)} and the moving pieces. Three machines make a valve block: a mill, a washer and a leak test, with a roller lane between them. Above the line hangs its twin, a hologram of the same three machines. A board shows what the model says.
   What the student sees is a simulation: see run(). Each part gets its own time at each machine, the washer breaks down and is repaired, a full lane blocks the machine before it and an empty one starves the machine after it. The dice have a fixed seed, so the same settings always give the same day, and two settings are compared with the same luck.
   mill, wash, test and lane are built twice by the same code: once in metal, once in light.
   The block, the times and the costs belong to this training line. Half a unit is one foot, and the block is drawn larger than life.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,titleBlock}=Rig.Kit;
/** This training line. ct: average seconds for one part. cv: how much the times vary. up and fix: average seconds the washer runs, and is repaired. room: places in each lane. */
const FACTS={names:['MILL','WASH','TEST'],ct:[50,52,60],cv:.4,watch:154,up:[0,5400,0],fix:[0,600,0],room:[2,2],shift:28800,days:300,goal:450,opts:[{n:'A',cost:900,ct:[45,52,60]},{n:'B',cost:2700,room:[2,8]},{n:'C',cost:13500,ct:[50,52,54]}]};

/* ---------- the simulation ---------- */
const dice=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const bell=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*PI*r()),rare=r=>-Math.log(1-r()),LUCK=new Map();
/** The luck of one day: a throw for each part at each machine, and throws for the breakdowns. It does not depend on the settings. */
function luck(seed,n){const key=seed+'/'+n;let L=LUCK.get(key);if(!L){L=[0,1,2].map(i=>{const a=dice(seed*7919+i*101+1),b=dice(seed*7919+i*101+2);return{w:{},z:Float64Array.from({length:n},()=>bell(a)),e:Float64Array.from({length:80},()=>rare(b))}});LUCK.set(key,L)}return L}
/** One day. S: a part starts at a machine. F: it is finished there. D: it leaves, once the next lane has room. stop: when each machine was down. A machine wears only while it works. */
const sheets=n=>[0,1,2].map(()=>[0,1,2].map(()=>new Float64Array(n))),PAD=sheets(620);   // many days are counted on the same scratch pad
/** How much longer or shorter than the average each part takes. Worked out once for each day. */
const vary=(l,cv)=>l.w[cv]||(l.w[cv]=l.z.map(z=>Math.exp(Math.sqrt(Math.log(1+cv*cv))*z-Math.log(1+cv*cv)/2)));
function run(o={},pad){
 const {ct,cv,up,fix,room,seed=1,end=FACTS.shift}={...FACTS,...o},n=end>30000?900:620,L=luck(seed,n),[S,F,D]=pad||sheets(n),stop=[[],[],[]],K=cv?L.map(l=>vary(l,cv)):null;
 const at=[0,0,0],left=[0,1,2].map(i=>up[i]?L[i].e[at[i]++]*up[i]:Infinity);let made=0,k=0;
 for(;k<n;k++){for(let i=0;i<3;i++){
   const a=Math.max(i?D[i-1][k]:0,k?D[i][k-1]:0);let need=K?ct[i]*K[i][k]:ct[i],t=a;
   while(left[i]<need){t+=left[i];need-=left[i];const r=L[i].e[at[i]++%80]*fix[i];stop[i].push([t,t+r]);t+=r;left[i]=L[i].e[at[i]++%80]*up[i]}
   left[i]-=need;t+=need;S[i][k]=a;F[i][k]=t;const b=room[i];
   D[i][k]=i===2||!k?t:b?(k>=b?Math.max(t,S[i+1][k-b]):t):Math.max(t,D[i+1][k-1])}
  if(D[2][k]>end)break;made++}
 return{S,F,D,stop,made,n:Math.min(k+1,n),end}}
const KEPT=new Map();
/** Parts made on each of many days with these settings. */
const days=(o={},n=FACTS.days)=>{const key=JSON.stringify([o,n]);if(!KEPT.has(key))KEPT.set(key,Array.from({length:n},(_,i)=>run({...o,seed:i+1},PAD).made));return KEPT.get(key)};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,avg=(o,n)=>mean(days(o,n));
/** Parts in the line every ten minutes, averaged over many days. It starts empty. */
const fill=(room,n=120,end=36000)=>{const key='fill'+room+n;if(!KEPT.has(key)){const w=Array(61).fill(0);for(let s=1;s<=n;s++){const r=run({room,seed:s,end:end+4800});for(let q=0;q<=60;q++){const t=q*600;for(let k=0;k<r.n;k++){if(r.S[0][k]>t)break;if(r.D[2][k]>t)w[q]+=1/n}}}KEPT.set(key,w)}return KEPT.get(key)};
/** One hundred times at the leak test, as a person with a stopwatch wrote them down. */
const times=()=>{if(!KEPT.has('times')){const r=dice(FACTS.watch),s2=Math.log(1.16);KEPT.set('times',Array.from({length:100},()=>Math.round(60*Math.exp(Math.sqrt(s2)*bell(r)-s2/2))))}return KEPT.get('times')};
Rig.TwinShop=FACTS;Rig.TwinSim={run,days,avg,fill,times,mean};

/* ---------- the places ---------- */
const X=[-5,0,5],W=1.6,LX=[-2.5,2.5,7.5],SPOT=[V(X[0],W+.06,.1),V(X[1],W+.01,.05),V(X[2],W+.09,.05)],UP=4.05,BACK=-1.9,K8=.8;
const slot=(i,q)=>{const c=q%7,r=Math.floor(q/7)%3;return V(LX[i]+.99-c*.33,W+.005,[0,.42,-.42][r])};
const REAL='#ffb45c',TWIN='#6fd6ff';

G['digital-twin']=()=>{
 const H={},st={},ink='#eef3f0',dim='#9fb0b8',num=Rig.num;H.st=st;
 const grey=['powder',{color:'#c9cecf'}],dark=['powder',{color:'#343f47'}],blue=['powder',{color:'#2f6690'}],steel=['steel',{color:'#9aa2a6'}],nickel=['chrome',{color:'#c9ced1',rough:.24}],alu=['aluminum',{color:'#cfd5d8'}],black=['plastic',{color:'#1d2225',rough:.5}],red=['plastic',{color:'#c8262b',rough:.4}],yellow=['powder',{color:'#e2b21f'}],inox=['stainless',{}],paper=['paper',{color:'#fbfaf4'}],pale=['plastic',{color:'#dfe2df',rough:.5}],wood=['wood',{color:'#c59a63'}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true}),own=q=>{q.group.userData.keep=true;return q};
 const sign=(q,s,x,y,z,w,h,o={})=>{q.box(['aluminum',{color:o.back||'#22303a'}],w,h,.03,x,y,z,{r:.01});q.print(print(Math.round(w*300),Math.round(h*300),(g,a,b)=>text(g,s,a/2,b/2+b*.04,Math.min(b*(o.k||.62),a*.92/(s.length*.66)),o.color||'#f4f6f3',{a:'center',w:800})),w,h,x,y,z+.017)};
 /** Light in place of metal: edges glow, faces are thin. */
 const lightMat=()=>{const u={c:{value:new T.Color(TWIN)},k:{value:1}};const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'varying vec3 n,e;varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ny=(modelMatrix*p).y;vec4 q=modelViewMatrix*p;e=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform vec3 c;uniform float k;varying vec3 n,e;varying float y;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));float s=.86+.14*step(.5,fract(y*14.));gl_FragColor=vec4(c*(.075+.62*pow(f,2.4))*s*k,1.);}'});return m};
 const HOLO=[0,1,2,3].map(lightMat);
 /** The same building code for metal and for light. */
 const DRAW=['box','cyl','sleeve','lathe','tube','wire','plate','ring','ball','many'];
 const wrap=(q,i)=>{const w={group:q.group,solid:i<0,at:(...a)=>wrap(q.at(...a),i),print:(...a)=>i<0?q.print(...a):null};for(const n of DRAW)w[n]=(m,...a)=>{const o=q[n](i<0?m:HOLO[i],...a);if(i>=0){o.castShadow=o.receiveShadow=false}return o};return w};

 /* ---- the mill: a small machining center with its doors, vise and spindle ---- */
 const mill=(q,R)=>{
  q.box(dark,2.6,.3,2.1,0,.16,-.1,{r:.03});q.box(grey,2.56,1.05,2.06,0,.84,-.1,{r:.05});q.box(dark,1.5,.3,.05,-.2,.62,.93,{r:.02});for(let i=0;i<5;i++)q.box(black,1.3,.02,.02,-.2,.53+i*.045,.96,{r:.004});
  q.box(grey,2.56,2.05,.5,0,2.4,-.88,{r:.05});for(const s of [-1,1]){q.box(grey,.08,1.25,1.7,s*1.24,2.8,.08,{r:.02});q.box(grey,.08,.9,.4,s*1.24,1.8,-.55,{r:.02});q.box(grey,.08,.9,.28,s*1.24,1.8,.8,{r:.02})}
  q.box(grey,2.56,.1,2.06,0,3.42,-.1,{r:.03});q.box(grey,.62,2.05,.1,.97,2.4,.9,{r:.02});q.box(grey,1.94,.24,.1,-.31,3.3,.9,{r:.02});q.box(blue,2.57,.1,.03,0,3.1,.955,{r:.008});
  // the door: a frame around a window
  for(const x of [-1.2,.58])q.box(blue,.12,1.62,.07,x,2.34,.95,{r:.02});for(const y of [1.5,3.1])q.box(blue,1.86,.12,.07,-.31,y,.95,{r:.02});if(q.solid)q.box(['lens',{}],1.68,1.5,.03,-.31,2.3,.95,{r:.005});q.tube(nickel,[V(.42,1.95,.99),V(.42,1.95,1.09),V(.42,2.6,1.09),V(.42,2.6,.99)],.025,{bend:.05,seg:10});
  // table, vise, spindle
  q.box(steel,1.9,.12,.75,0,1.4,.1,{r:.015});for(const z of [-.15,.1,.35])q.box(black,1.88,.012,.05,0,1.462,z,{r:.002});q.box(steel,.62,.08,.42,0,1.5,.1,{r:.015});for(const s of [-1,1])q.box(['steel',{color:'#59636a'}],.1,.16,.42,s*.22,1.6,.1,{r:.015});
  const h=q.at(0,0,0);h.group.userData.keep=true;R.head=h.group;h.box(pale,.62,.85,.7,0,2.86,-.12,{r:.06});h.cyl(steel,.16,.26,0,2.32,.1,{seg:32});h.cyl(nickel,.1,.12,0,2.14,.1,{seg:28,r2:.13});h.cyl(['steel',{color:'#b9a24a'}],.035,.26,0,1.98,.1,{seg:14});
  if(q.solid)q.box(new T.MeshBasicMaterial({color:'#eef6ff'}),1.5,.04,.06,-.3,3.24,.72,{r:.01});
  // control on its arm
  q.tube(dark,[V(1.1,3.2,.95),V(1.1,3.2,1.25)],.05,{seg:12});q.box(dark,.62,.92,.12,1.02,2.62,1.16,{r:.03});q.print(print(300,220,(g,w,h)=>{g.fillStyle='#0f2a3a';g.fillRect(0,0,w,h);text(g,'O1204 BLOCK',14,34,28,'#bfe6ff');['X  1.2500','Y  0.7500','Z -0.4000'].forEach((s,i)=>text(g,s,14,84+i*44,34,'#e8f6ff'))}),.46,.34,1.02,2.82,1.223);for(let i=0;i<12;i++)q.box(pale,.07,.05,.02,.84+(i%4)*.12,2.52-Math.floor(i/4)*.09,1.225,{r:.006});q.cyl(red,.05,.05,1.02,2.26,1.235,{axis:'z',seg:20})};

 /* ---- the washer: a tunnel with spray pipes, and its pump and motor in front ---- */
 const wash=(q,R)=>{
  for(const x of [-1,1])for(const z of [-.7,.5])q.box(dark,.1,.4,.1,x,.2,z,{r:.015});q.box(inox,2.4,.95,1.4,0,.86,-.1,{r:.05});q.cyl(inox,.03,.4,-1.0,.62,.63,{axis:'x',seg:12});
  q.box(inox,2.4,.12,1.4,0,3.0,-.1,{r:.03});q.box(inox,2.4,1.65,.08,0,2.18,-.76,{r:.02});q.box(inox,2.4,.5,.07,0,2.75,.57,{r:.02});q.box(inox,2.4,.18,.07,0,1.42,.57,{r:.02});for(const s of [-1,1]){q.box(inox,.42,1.0,.07,s*1.0,2.0,.57,{r:.02});q.box(inox,.07,.72,1.36,s*1.17,2.62,-.1,{r:.02});q.box(inox,.07,1.0,.16,s*1.17,1.9,-.68,{r:.015});q.box(inox,.07,1.0,.16,s*1.17,1.9,.49,{r:.015})}
  if(q.solid)q.box(['lens',{}],1.58,1.0,.03,0,2.0,.57,{r:.005});for(const y of [1.51,2.5])q.box(dark,1.62,.04,.09,0,y,.57,{r:.01});for(const x of [-.8,.8])q.box(dark,.04,1.02,.09,x,2.0,.57,{r:.01});
  q.many(['galv',{}],form.cyl(.045,1.05,{seg:12}),Array.from({length:18},(_,j)=>[-1.12+j*.132,W-.05,-.09,PI/2,0,0]));
  // strips at the entry
  q.many(['plastic',{color:'#4f87a8',rough:.3}],form.box(.015,.55,.1,.004,1),Array.from({length:9},(_,j)=>[-1.17,2.06,-.52+j*.115]));
  // spray pipes and nozzles
  for(const x of [-.55,0,.55]){q.tube(nickel,[V(x,2.55,-.7),V(x,2.55,.35)],.035,{seg:12});for(const z of [-.4,-.1,.2])q.cyl(['brass',{}],.035,.08,x,2.48,z,{seg:12,r2:.02})}
  const s=q.at(0,0,0);s.group.userData.keep=true;R.spray=s.group;s.many(q.solid?new T.MeshBasicMaterial({color:'#bfe4f5',transparent:true,opacity:.34,depthWrite:false}):black,form.cyl(.012,.72,{seg:6,bevel:0}),Array.from({length:45},(_,j)=>{const a=(j%5-2)*.16;return[-.55+(Math.floor(j/5)%3)*.55+a*.42,2.1,-.4+Math.floor(j/15)*.3,0,0,a]}));
  // the gate at the exit
  const g=q.at(1.25,2.55,-.1);g.group.userData.keep=true;R.gate=g.group;g.box(yellow,.05,.8,1.0,0,0,0,{r:.015});g.box(black,.06,.05,1.0,0,-.41,0,{r:.01});q.box(dark,.09,1.7,.07,1.25,2.4,-.64,{r:.01});q.box(dark,.09,1.7,.07,1.25,2.4,.44,{r:.01});q.cyl(alu,.07,.5,1.25,3.4,-.1,{seg:18});
  // exhaust, panel, gauge
  q.cyl(['galv',{}],.2,.7,-.6,3.38,-.35,{seg:30});q.box(pale,.5,.62,.2,.72,.92,.7,{r:.03});q.box(black,.34,.18,.02,.72,1.08,.805,{r:.006});for(const [x,c] of [[.6,'#1f9a4b'],[.74,'#c8262b'],[.87,'#e2b21f']])q.cyl(['plastic',{color:c}],.035,.04,x,.8,.81,{axis:'z',seg:16});
  // pump and motor
  const y=.46,z=1.16;q.box(dark,1.5,.07,.52,-.42,.1,z,{r:.015});for(const x of [-.98,-.5])q.box(dark,.1,.2,.4,x,.22,z,{r:.01});q.cyl(blue,.225,.62,-.76,y,z,{axis:'x',seg:36,bevel:.02});for(let i=0;i<22;i++){const a=i/22*2*PI;q.box(blue,.54,.045,.016,-.76,y+Math.cos(a)*.235,z+Math.sin(a)*.235,{r:.003,rot:[a,0,0]})}q.cyl(dark,.235,.16,-1.13,y,z,{axis:'x',seg:32,bevel:.04});q.box(blue,.24,.14,.2,-.76,y+.28,z,{r:.02});
  q.cyl(yellow,.13,.2,-.34,y,z,{axis:'x',seg:24});q.cyl(steel,.27,.18,-.12,y,z,{axis:'x',seg:36,bevel:.05});q.cyl(steel,.13,.16,.03,y,z,{axis:'x',seg:26});q.tube(steel,[V(.05,y,z),V(.3,y,z),V(.3,y,.62)],.07,{bend:.12,seg:16});q.tube(steel,[V(-.12,y+.2,z),V(-.12,1.3,z),V(-.12,1.3,.6)],.055,{bend:.14,seg:16});q.box(dark,.1,.26,.3,-.12,.24,z,{r:.01})};

 /* ---- the leak test: a frame, a seal head on an air cylinder, a guard and the instrument ---- */
 const test=(q,R)=>{
  q.box(blue,2.0,1.35,1.4,0,.72,-.05,{r:.04});q.box(dark,1.9,.1,1.3,0,.05,-.05,{r:.02});q.box(['powder',{color:'#28557a'}],.86,1.0,.03,-.46,.74,.66,{r:.01});q.box(['powder',{color:'#28557a'}],.86,1.0,.03,.46,.74,.66,{r:.01});for(const s of [-1,1])q.box(nickel,.04,.2,.05,s*.1,.8,.69,{r:.01});q.box(steel,2.1,.1,1.45,0,1.45,-.05,{r:.015});
  for(const x of [-.9,.9])for(const z of [-.65,.55])q.box(alu,.1,1.7,.1,x,2.35,z,{r:.015});for(const z of [-.65,.55])q.box(alu,1.9,.1,.1,0,3.15,z,{r:.015});for(const x of [-.9,.9])q.box(alu,.1,.1,1.2,x,3.15,-.05,{r:.015});q.box(steel,1.7,.08,1.0,0,3.06,-.05,{r:.015});
  if(q.solid)q.box(['lens',{}],1.7,1.45,.02,0,2.28,.56,{r:.004});q.many(['galv',{}],form.cyl(.045,.62,{seg:12}),Array.from({length:14},(_,j)=>[(j<7?-1.02:.38)+(j%7)*.107,W-.05,.05,PI/2,0,0]));
  q.box(['plastic',{color:'#2e5c44'}],.5,.12,.5,0,1.58,.05,{r:.02});for(const s of [-1,1])q.cyl(nickel,.025,.16,s*.2,1.67,-.13,{seg:12});
  q.cyl(alu,.15,.6,0,3.42,.05,{seg:30});q.box(dark,.36,.08,.36,0,3.13,.05,{r:.01});q.box(dark,.34,.07,.34,0,3.73,.05,{r:.01});q.tube(['rubber',{color:'#2b62a8'}],[V(.16,3.62,.05),V(.42,3.7,-.1),V(.62,3.2,-.5),V(.62,1.5,-.62)],.022,{soft:true,seg:8});
  const h=q.at(0,0,0);h.group.userData.keep=true;R.ram=h.group;h.cyl(nickel,.05,.8,0,2.78,.05,{seg:18});h.box(steel,.42,.09,.42,0,2.36,.05,{r:.02});h.box(['rubber',{color:'#b5432f'}],.32,.05,.32,0,2.3,.05,{r:.012});
  q.box(pale,.72,.42,.4,-.5,3.42,-.25,{r:.03})};
 const lane=(q,len=2.3)=>{for(const s of [-1,1]){q.box(alu,len,.15,.05,0,W-.05,s*.68,{r:.012});for(const x of [-len/2+.2,len/2-.2])q.box(dark,.07,W-.12,.07,x,(W-.12)/2,s*.66,{r:.01})}for(const x of [-len/2+.2,len/2-.2])q.box(dark,.06,.06,1.3,x,.5,0,{r:.01});q.many(['galv',{}],form.cyl(.045,1.3,{seg:12}),Array.from({length:Math.floor(len/.13)},(_,j)=>[-len/2+.08+j*.13,W-.06,0,PI/2,0,0]))};

 const R=[{},{}];
 H.group=Rig.gear((k,part)=>{
  /* ---- the line in metal ---- */
  const F=part('twnFloor');for(const z of [-1.6,2.05])F.box(['paint',{color:'#d8ae22'}],18.4,.012,.09,0,.008,z,{r:.003});for(const x of [-9.2,9.2])F.box(['paint',{color:'#d8ae22'}],.09,.012,3.74,x,.008,.225,{r:.003});
  const NM=['twnMill','twnWash','twnTest'],BUILD=[mill,wash,test];NM.forEach((n,i)=>BUILD[i](wrap(part(n,X[i],0,0),-1),R[0]));
  ['twnLaneA','twnLaneB','twnOut'].forEach((n,i)=>lane(wrap(part(n,LX[i],0,0),-1)));lane(wrap(part('twnIn',-7.5,0,0),-1));
  { const s=live(300,180,(g,w,h,o)=>{g.fillStyle=o.on?'#0f4a2a':'#15242c';g.fillRect(0,0,w,h);text(g,o.on?'TESTING':'READY',w/2,h/2+4,58,'#f2f6f2',{a:'center',w:800})},{glow:.5});H.lcd=s;part('twnLcd',X[2],0,0).print(s.m,.4,.24,-.56,3.45,-.045)}
  /* ---- the same line in light ---- */
  { const h=own(part('twnHolo',0,UP,-1.0));H.holo=h.group;h.group.scale.setScalar(K8);X.forEach((x,i)=>BUILD[i](wrap(h.at(x,0,0),i),R[1]));LX.forEach(x=>lane(wrap(h.at(x,0,0),3)));lane(wrap(h.at(-7.5,0,0),3));
   // a quiet plate to point at
   const p=h.box(new T.MeshBasicMaterial({color:'#2a6f92',transparent:true,opacity:.1,depthWrite:false}),17.6,.03,2.6,0,-.02,0,{r:.01});p.castShadow=false}
  { const q=part('twnBeam');q.box(dark,16.6,.16,.36,0,UP-.16,-1.0,{r:.03});q.box(new T.MeshBasicMaterial({color:'#8fe0ff'}),16.2,.02,.14,0,UP-.07,-1.0,{r:.005});for(const s of [-1,1]){q.box(dark,.16,UP-.2,.16,s*8.9,(UP-.2)/2,-1.75,{r:.02});q.box(dark,.7,.06,.7,s*8.9,.03,-1.75,{r:.01});q.box(dark,.8,.14,.14,s*8.55,UP-.16,-1.75,{r:.02});q.box(dark,.14,.14,.95,s*8.2,UP-.16,-1.4,{r:.02})}}
  /* ---- stack lights on both ---- */
  const lamps=(q,s,y0,z)=>{X.forEach(x=>{q.cyl(dark,.035,.2,x+.95,y0-.02,z,{seg:12});q.cyl(black,.1,.05,x+.95,y0+.6,z,{seg:24})});const o=q.many(new T.MeshBasicMaterial({color:'#fff'}),form.cyl(.095,.15,{seg:24,bevel:.015}),X.flatMap(x=>[0,1,2].map(j=>[x+.95,y0+.16+j*.16,z])));o.castShadow=false;return o};
  { const q=part('twnLamps');H.lamp=[lamps(q,1,3.5,-.6)];const h=k.at(0,UP,-1.0);h.group.scale.setScalar(K8);h.group.userData.keep=true;H.holoLamps=h.group;H.lamp.push(lamps(h,1,3.5,-.6))}
  /* ---- names ---- */
  { const q=part('twnSigns');X.forEach((x,i)=>sign(q,FACTS.names[i],x-(i?.0:.35),i===1?2.78:1.24,i===1?.62:i===2?.69:.95,.9,.2));sign(q,'REAL LINE',-8.55,2.35,.3,1.3,.32,{back:'#7a4a12'});q.box(dark,.06,2.2,.06,-8.55,1.1,.27,{r:.01});H.signs=q.group}
  { const q=own(part('twnTwinSign'));sign(q,'DIGITAL TWIN',-8.35,UP+.42,-.9,1.5,.3,{back:'#0f4a66'});H.twinSign=q.group}
  /* ---- the board ---- */
  { const q=part('twnBoard',0,9.0,BACK-.5);H.boardG=q.group;q.box(['aluminum',{color:'#aeb6bb'}],10.3,3.5,.12,0,0,-.08,{r:.04});for(const s of [-1,1]){q.box(['aluminum',{color:'#8d979d'}],.16,10.7,.12,s*4.7,-3.65,-.2,{r:.02});q.box(dark,.7,.06,.9,s*4.7,-8.97,-.2,{r:.02})}
   const b=live(2000,660,(g,w,h,o)=>draw(g,w,h,o),{glow:1});b.m.color.set('#000');b.m.roughness=1;H.board=b;q.print(b.m,10,3.3,0,0,-.015)}

  /* ---- parts and places, drawn many times in one call ---- */
  const N=110,zero=Array.from({length:N},()=>[0,-9,0]),lot=(q,m,g)=>{const o=q.many(m,g,zero);o.frustumCulled=false;o.raycast=()=>{};o.userData.shell=true;return o};
  const tk=own(part('twnParts')),plate=form.plate([[-.13,-.15,.02],[.13,-.15,.02],[.13,.15,.02],[-.13,.15,.02]],.2,{holes:[[0,.05,.055],[0,-.09,.026]],bevel:.01,segs:1,curve:5}).clone().rotateX(-PI/2);
  H.lots={raw:lot(tk,['aluminum',{color:'#8f979b',rough:.6}],form.box(.27,.21,.31,.008,1)),done:lot(tk,['aluminum',{color:'#e3e8ea',rough:.25}],plate),wet:lot(tk,black,form.cyl(.05,.19,{seg:14,bevel:0})),ok:lot(tk,new T.MeshBasicMaterial({color:'#35c46a'}),form.cyl(.026,.012,{seg:12,bevel:0}))};
  const pads=(q,m)=>{const o=lot(q,m,form.box(.3,.012,.36,.004,1));o.castShadow=false;return o};H.pads=[pads(tk,['paint',{color:'#e9c84a'}])];
  const th=k.at(0,UP,-1.0);th.group.scale.setScalar(K8);th.group.userData.keep=true;H.holoParts=th.group;const lm=lightMat();lm.uniforms.c.value.set('#c9f2ff');lm.uniforms.k.value=1.9;H.lots2=lot(th,lm,form.box(.27,.21,.31,.01,1));{const j=own(th.at(1.25,W+.105,0));H.jam=j.group;const b=j.box(lm,.27,.21,.31,0,0,0,{r:.01});b.castShadow=false}H.pads.push(pads(th,new T.MeshBasicMaterial({color:'#2f8fb8',transparent:true,opacity:.35,depthWrite:false})));

  /* ---- things of single steps ---- */
  const desk=(n,x,z,w)=>{const q=own(part(n,x,0,z));q.box(wood,w,.09,1.3,0,1.42,0,{r:.02});for(const a of [-1,1])for(const b of [-1,1])q.box(dark,.08,1.38,.08,a*(w/2-.12),.69,b*.52,{r:.012});for(const b of [-1,1])q.box(dark,w-.3,.06,.06,0,.35,b*.52,{r:.01});return q.group};
  H.desk=desk('twnDesk',1.7,3.5,5.6);
  { // the drawing on an easel
   const q=own(part('twnPaper',-3.1,0,3.3));H.paper=q.group;for(const s of [-1,1])q.tube(wood,[V(s*.75,.02,.25),V(s*.12,2.95,-.18)],.045,{seg:10});q.tube(wood,[V(0,.02,-.75),V(0,2.9,-.2)],.045,{seg:10});q.box(wood,1.9,.08,.16,0,.98,.16,{r:.015});const s=q.at(0,1.78,.06,[-.13,0,0]);s.box(['paper',{color:'#f6f3e6'}],2.1,1.5,.03,0,0,0,{r:.005});s.print(print(1400,1000,(g,w,h)=>{g.strokeStyle='#1d2a33';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.lineWidth=4;const y=430;[[170,'MILL'],[570,'WASH'],[970,'TEST']].forEach(([x,n],i)=>{g.strokeRect(x,y-220,260,440);if(!i){g.strokeRect(x+30,y-150,170,190)}if(i===1){g.strokeRect(x+50,y-90,160,90);g.beginPath();g.arc(x+70,y+170,34,0,7);g.stroke()}if(i===2){g.strokeRect(x+100,y-190,60,120);g.strokeRect(x+80,y-10,100,30)}text(g,n,x+130,y+270,44,'#1d2a33',{a:'center'});if(i<2){g.strokeRect(x+262,y-10,136,40);for(let j=0;j<7;j++){g.beginPath();g.arc(x+274+j*18,y+10,8,0,7);g.stroke()}}});g.beginPath();g.moveTo(170,120);g.lineTo(1230,120);g.stroke();text(g,'35 FT 0 IN',700,92,40,'#1d2a33',{a:'center'});titleBlock(g,w-24,h-24,620,180,{title:'BLOCK LINE LAYOUT',no:'H5-TW-01'})}),2.1,1.5,0,0,.017)}
  { // a printed plastic model
   const q=own(part('twnMini',.05,1.47,3.5));H.mini=q.group;const m=['plastic',{color:'#e4e2da',rough:.6}];q.box(m,1.7,.06,.62,0,.03,0,{r:.01});q.box(m,.36,.44,.32,-.6,.28,0,{r:.02});q.box(m,.22,.2,.02,-.63,.34,.165,{r:.005});q.box(m,.34,.36,.28,0,.24,0,{r:.02});q.cyl(m,.03,.12,-.08,.48,-.04,{seg:14});q.box(m,.28,.2,.26,.6,.16,0,{r:.015});for(const s of [-1,1])q.box(m,.03,.28,.03,.6+s*.11,.38,0,{r:.004});q.box(m,.28,.04,.14,.6,.52,0,{r:.006});q.cyl(m,.025,.1,.6,.58,0,{seg:12});for(const x of [-.3,.3]){q.box(m,.24,.03,.16,x,.2,0,{r:.004});for(const a of [-1,1])q.box(m,.02,.18,.14,x+a*.08,.11,0,{r:.003})}}
  { // a laptop with a simulation that nobody has connected
   const q=own(part('twnLaptop',2.9,1.47,3.5));H.laptop=q.group;q.box(['aluminum',{color:'#9aa2a7'}],1.5,.05,1.0,0,.03,.05,{r:.02});q.box(black,1.3,.012,.5,0,.057,-.08,{r:.004});q.box(['aluminum',{color:'#aab1b5'}],.42,.008,.26,0,.058,.38,{r:.003});const s=q.at(0,.05,-.44,[-.24,0,0]);s.box(['aluminum',{color:'#9aa2a7'}],1.5,1.0,.04,0,.5,0,{r:.015});const l=live(840,540,(g,w,h,o)=>{g.fillStyle='#0c2230';g.fillRect(0,0,w,h);g.fillStyle='#17394d';g.fillRect(0,0,w,64);text(g,'BLOCK LINE  simulation',22,34,34,'#dff3ff');['MILL','WASH','TEST'].forEach((n,i)=>{const x=60+i*260;g.fillStyle='#28566f';g.fillRect(x,160,170,170);g.fillStyle='#38d07a';g.beginPath();g.arc(x+85,120,20,0,7);g.fill();text(g,n,x+85,250,40,'#dff3ff',{a:'center'});if(i<2){g.fillStyle='#e9c84a';for(let j=0;j<((o.n||3)+i)%4+1;j++)g.fillRect(x+176+j*20,240,15,20)}});text(g,'Data from: last month’s file',22,430,34,'#9fc3d6');text(g,'Nothing is connected',22,484,34,'#9fc3d6')},{glow:.7});H.lapScreen=l;s.print(l.m,1.36,.87,0,.51,.022)}
  { // stopwatch on a stand
   const q=own(part('twnWatch',X[0]-1.0,0,2.5));H.watch=q.group;q.cyl(dark,.3,.05,0,.03,0,{seg:30});q.cyl(dark,.04,1.6,0,.8,0,{seg:14});q.cyl(nickel,.42,.12,0,2.0,0,{axis:'z',seg:48,bevel:.03});q.cyl(nickel,.06,.12,0,2.48,0,{seg:18});for(const s of [-1,1])q.cyl(nickel,.045,.1,s*.27,2.39,0,{seg:14,rot:[0,0,-s*.7]});q.print(print(400,400,(g,w)=>{const m=w/2;g.fillStyle='#fbfaf4';g.beginPath();g.arc(m,m,192,0,7);g.fill();g.strokeStyle='#16212b';for(let i=0;i<60;i++){const a=i*PI/30,l=i%5?12:26;g.lineWidth=i%5?3:7;g.beginPath();g.moveTo(m+Math.cos(a)*(184-l),m+Math.sin(a)*(184-l));g.lineTo(m+Math.cos(a)*184,m+Math.sin(a)*184);g.stroke()}for(let i=1;i<=4;i++){const a=-PI/2+i*PI/2;text(g,String(i*15),m+Math.cos(a)*128,m+Math.sin(a)*128,40,'#16212b',{a:'center'})}text(g,'SEC',m,m+60,24,'#5a666d',{a:'center'})}),.76,.76,0,2.0,.064);const n=own(q.at(0,2.0,.08));H.hand=n.group;n.box(red,.025,.36,.01,0,.13,0,{r:.003});n.cyl(red,.035,.02,0,0,0,{axis:'z',seg:16})}
  { // the repair log
   const q=own(part('twnLog',X[1]+.95,0,2.5));H.log=q.group;q.cyl(dark,.28,.05,0,.03,0,{seg:30});q.cyl(dark,.04,1.5,0,.76,0,{seg:14});const s=q.at(0,1.95,0,[-.12,0,0]);s.box(['wood',{color:'#8f6a42'}],1.0,1.25,.04,0,0,0,{r:.02});s.box(paper,.92,1.12,.01,0,-.03,.026,{r:.003});s.box(nickel,.34,.1,.06,0,.58,.04,{r:.015});s.print(print(700,850,(g,w,h)=>{text(g,'WASHER REPAIR LOG',w/2,50,50,'#16212b',{a:'center',w:800});[['STOP','START'],['7:52','8:01'],['9:40','9:46'],['10:55','11:12'],['1:18','1:26'],['2:31','2:41']].forEach((r,i)=>{const y=140+i*104;g.strokeStyle='#9aa6ac';g.lineWidth=3;g.beginPath();g.moveTo(40,y+50);g.lineTo(w-40,y+50);g.stroke();text(g,r[0],200,y,i?56:40,i?'#1f4f8a':'#5a666d',{a:'center'});text(g,r[1],500,y,i?56:40,i?'#1f4f8a':'#5a666d',{a:'center'})})}),.9,1.09,0,-.04,.033)}
  { // the panel with the repair dial
   const q=own(part('twnConsole',1.9,0,3.3));H.console=q.group;q.box(dark,.9,.08,.7,0,.04,0,{r:.02});q.box(dark,.34,1.3,.26,0,.7,0,{r:.03});const s=q.at(0,1.75,.1,[-.35,0,0]);s.box(['powder',{color:'#d5dad9'}],2.0,1.5,.16,0,0,0,{r:.05});s.print(print(1000,750,(g,w,h)=>{text(g,'WASHER, AVERAGE TIMES',w/2,60,50,'#16212b',{a:'center',w:800});text(g,'REPAIR, MINUTES',w/2,700,50,'#16212b',{a:'center',w:800});g.strokeStyle='#16212b';for(let v=0;v<=40;v+=5){const a=-(.75*PI)+v/40*1.5*PI-PI/2;g.lineWidth=v%10?5:9;g.beginPath();g.moveTo(w/2+Math.cos(a)*200,390+Math.sin(a)*200);g.lineTo(w/2+Math.cos(a)*(v%10?222:234),390+Math.sin(a)*(v%10?222:234));g.stroke();if(!(v%10))text(g,String(v),w/2+Math.cos(a)*276,390+Math.sin(a)*266,48,'#16212b',{a:'center',w:800})}}),2.0,1.5,0,0,.082);
   const d=own(s.at(0,-.03,.09,[PI/2,0,0]));d.group.name='twnDial';d.group.userData.part='twnDial';H.dialRoot=d.group}
  { // more places: a piece of lane that can be put somewhere
   const q=own(part('twnRack',2.6,.02,3.2));H.rack=q.group;for(const s of [-1,1])q.box(['powder',{color:'#2f7d52'}],1.5,.13,.05,0,.6,s*.45,{r:.012});q.many(['galv',{}],form.cyl(.04,.86,{seg:12}),Array.from({length:11},(_,j)=>[-.66+j*.132,.6,0,PI/2,0,0]));for(const x of [-.6,.6])for(const z of [-.42,.42]){q.box(['powder',{color:'#2f7d52'}],.06,.5,.06,x,.33,z,{r:.01});q.sleeve(black,.07,.05,.05,x,.07,z,{axis:'x',seg:18})}q.many(['paint',{color:'#e9c84a'}],form.box(.24,.012,.3,.004,1),Array.from({length:10},(_,j)=>[-.56+(j%5)*.28,.65,j<5?-.2:.2]));sign(q,'10 MORE PLACES',0,.42,.48,1.2,.2,{back:'#1d5236'})}
  { // four things on the desk: write it down, check your sums, compare, then try
   const a=own(part('twnAssume',2.35,1.47,3.5));H.assume=a.group;const s=a.at(0,.62,0,[-.2,0,0]);s.box(['wood',{color:'#8f6a42'}],.95,1.2,.04,0,0,0,{r:.02});s.box(paper,.87,1.08,.01,0,-.03,.026,{r:.003});s.box(nickel,.32,.1,.06,0,.56,.04,{r:.015});s.print(print(700,860,(g,w,h)=>{text(g,'WHAT WE ASSUME',w/2,56,58,'#16212b',{a:'center',w:800});['Only the washer breaks.','Raw parts never run out.','No scrap.','Same crew all day.','Times: 100 measured.'].forEach((t,i)=>{g.strokeStyle='#4a565d';g.lineWidth=5;g.strokeRect(44,140+i*120,40,40);text(g,t,108,162+i*120,48,'#1f4f8a')});text(g,'Designed by J. A. Orcutt',w/2,h-40,30,'#5a666d',{a:'center'})}),.85,1.05,0,-.04,.033);a.box(dark,.7,.05,.3,0,.03,-.05,{r:.01});
   const b=own(part('twnCalc',-.45,1.47,3.5));H.calc=b.group;const t=b.at(0,.5,0,[-.35,0,0]);t.box(['plastic',{color:'#2b333a'}],.72,1.0,.12,0,0,0,{r:.05});t.box(['plastic',{color:'#9fb8a4'}],.6,.24,.02,0,.32,.06,{r:.01});t.print(print(600,240,(g,w,h)=>text(g,'28800 / 60',w-20,h/2+4,84,'#16212b',{a:'right',w:700})),.58,.23,0,.32,.073);for(let i=0;i<16;i++)t.box(i%4===3?['plastic',{color:'#c9862a'}]:pale,.12,.09,.03,-.23+(i%4)*.153,.1-Math.floor(i/4)*.135,.07,{r:.015});b.box(dark,.5,.05,.3,0,.03,-.02,{r:.01});
   const c=own(part('twnTally',3.85,1.47,3.5));H.tally=c.group;c.box(dark,1.1,.72,.3,0,.4,0,{r:.04});c.print(print(660,420,(g,w,h)=>{g.fillStyle='#160d05';g.fillRect(0,0,w,h);text(g,'COUNTED ON THE LINE',w/2,60,46,REAL,{a:'center'});text(g,'5 DAYS',w/2,210,130,REAL,{a:'center',w:800});text(g,'real parts, real days',w/2,350,44,REAL,{a:'center'})}),1.0,.62,0,.4,.152);
   const e=own(part('twnTry',.95,1.47,3.5));H.tryP=e.group;const u=e.at(0,.42,0,[-.5,0,0]);u.box(['powder',{color:'#d5dad9'}],1.15,.85,.1,0,0,0,{r:.03});u.print(print(690,510,(g,w,h)=>{text(g,'WHAT IF?',w/2,52,56,'#16212b',{a:'center',w:800});['ROOM','REPAIR','SPEED'].forEach((s,i)=>text(g,s,120+i*225,h-30,38,'#16212b',{a:'center',w:800}))}),1.15,.85,0,0,.052);for(let i=0;i<3;i++){const x=-.375+i*.375;u.box(black,.05,.5,.02,x,-.02,.055,{r:.006});u.box(red,.17,.09,.08,x,[-.12,.1,-.02][i],.09,{r:.02})}e.box(dark,.7,.05,.4,0,.03,0,{r:.01})}
  { // three offers, each on its stand
   const card=(n,x,l)=>{const q=own(part(n,x,0,3.2));q.cyl(dark,.32,.05,0,.03,0,{seg:30});q.cyl(dark,.04,1.1,0,.56,0,{seg:14});const s=q.at(0,1.75,0,[-.1,0,0]);s.box(['aluminum',{color:'#aeb6bb'}],2.1,1.4,.05,0,0,-.02,{r:.02});s.print(print(1050,700,(g,w,h)=>{g.fillStyle='#f7f5ea';g.fillRect(0,0,w,h);g.fillStyle='#1f5f86';g.fillRect(0,0,190,h);text(g,l[0],95,h/2+8,190,'#fff',{a:'center',w:900});text(g,l[1],230,150,72,'#16212b',{w:800});text(g,l[2],230,270,62,'#2b3a44',{w:600});text(g,'COST',230,440,50,'#5a666d');text(g,l[3],230,560,130,'#16212b',{w:900})}),2.0,1.33,0,0,.008);return q.group};
   H.opts=[card('twnOptA',-1.9,['A','FASTER MILL','50 s down to 45 s','$900']),card('twnOptB',1.0,['B','6 MORE PLACES','before the leak test','$2,700']),card('twnOptC',3.9,['C','FASTER LEAK TEST','60 s down to 54 s','$13,500'])]}
  { // the sensor on the pump motor, and a thermometer that is held by hand
   const q=own(part('twnSensor',X[1]-.62,.46,1.16));H.sensor=q.group;q.cyl(['brass',{}],.04,.1,0,.27,.0,{seg:6});q.cyl(yellow,.05,.12,0,.37,0,{seg:18});q.wire(['cloth',{color:'#f0c21c'}],[V(0,.42,0),V(.06,.62,-.05),V(.5,.72,-.3),V(1.0,.55,-.38)],.018,{seg:8});
   const m=own(part('twnMeter',2.9,1.9,2.9));H.meter=m.group;m.box(yellow,.46,.86,.16,.34,.42,0,{r:.06});const l=live(360,220,(g,w,h,o)=>{g.fillStyle='#b9cdb2';g.fillRect(0,0,w,h);text(g,o.v||'- - -',w/2,h/2+6,118,'#16212b',{a:'center',w:800});text(g,'°F',w-20,34,38,'#16212b',{a:'right'})},{glow:.25});H.meterLcd=l;m.print(l.m,.38,.23,.34,.64,.083);for(let i=0;i<3;i++)m.cyl(black,.045,.03,.22+i*.12,.36,.08,{axis:'z',seg:16});m.wire(black,[V(.34,0,0),V(.3,-.2,.02),V(.1,-.22,.05),V(.0,-.02,.03)],.022,{seg:8});m.cyl(black,.045,.26,0,.1,0,{seg:16});m.cyl(nickel,.014,.2,0,-.1,0,{seg:10})}
  { // the program, on its way from the desk to the machine
   const q=own(part('twnSoft',-.35,1.47,3.5));H.soft=q.group;q.box(['aluminum',{color:'#9aa2a7'}],1.3,.05,.85,0,.03,.05,{r:.02});q.box(black,1.1,.012,.42,0,.057,-.05,{r:.004});const s=q.at(0,.05,-.36,[-.24,0,0]);s.box(['aluminum',{color:'#9aa2a7'}],1.3,.9,.04,0,.45,0,{r:.015});const l=live(720,480,(g,w,h,o)=>{g.fillStyle='#0c2230';g.fillRect(0,0,w,h);g.fillStyle='#0f4a66';g.fillRect(0,0,w,84);text(g,'TWIN CONTROLLER',w/2,46,52,'#dff3ff',{a:'center',w:800});text(g,'Runs the gate in the model',w/2,140,38,'#9fc3d6',{a:'center'});g.strokeStyle='#6fd6ff';g.lineWidth=5;for(let i=0;i<3;i++){const y=220+i*84;g.beginPath();g.moveTo(60,y);g.lineTo(200,y);g.moveTo(200,y-22);g.lineTo(200,y+22);g.moveTo(236,y-22);g.lineTo(236,y+22);g.moveTo(236,y);g.lineTo(560,y);g.stroke();g.beginPath();g.arc(600,y,26,0,7);g.stroke()}},{glow:.7});s.print(l.m,1.18,.79,0,.46,.022);
   const c=own(part('twnChange',1.55,1.47,3.55));H.change=c.group;const t=c.at(0,.58,0,[-.2,0,0]);t.box(['wood',{color:'#8f6a42'}],.95,1.15,.04,0,0,0,{r:.02});t.box(nickel,.32,.1,.06,0,.54,.04,{r:.015});const cl=live(700,860,(g,w,h,o)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.fillStyle='#7a4a12';g.fillRect(0,0,w,110);text(g,'CHANGE SHEET',w/2,60,64,'#fff',{a:'center',w:800});['What: gate program','Old: B      New: C','Way back: load B'].forEach((q,i)=>text(g,q,44,190+i*92,48,'#16212b',{w:600}));text(g,'Who approves it:',44,510,46,'#5a666d');g.strokeStyle='#16212b';g.lineWidth=4;g.beginPath();g.moveTo(44,650);g.lineTo(w-44,650);g.stroke();if(o.on){g.strokeStyle='#1f4f8a';g.lineWidth=9;g.beginPath();g.moveTo(90,630);g.bezierCurveTo(140,520,190,560,170,630);g.bezierCurveTo(230,560,270,560,280,625);g.bezierCurveTo(340,540,380,600,390,625);g.bezierCurveTo(440,600,500,570,590,610);g.stroke()}text(g,'the owner of this machine',44,700,38,'#5a666d')});H.changeC=cl;t.print(cl.m,.86,1.05,0,-.04,.03);c.box(dark,.7,.05,.3,0,.03,-.05,{r:.01});
   const p=own(part('twnPlc',-2.75,0,2.75));H.plc=p.group;p.box(['powder',{color:'#c9ced0'}],1.3,2.3,.55,0,1.25,0,{r:.04});p.box(dark,1.3,.12,.5,0,.06,0,{r:.01});p.box(['powder',{color:'#e9ecea'}],1.14,2.1,.03,0,1.28,.272,{r:.008});p.box(dark,1.02,.03,.06,0,1.72,.3,{r:.005});p.box(['plastic',{color:'#e4e6e2'}],.24,.44,.16,-.36,1.74,.36,{r:.015});for(let i=0;i<3;i++){p.box(['plastic',{color:'#3f484e'}],.18,.44,.16,-.12+i*.2,1.74,.36,{r:.012});p.many(new T.MeshBasicMaterial({color:'#38d07a'}),form.box(.02,.02,.01,.002,1),Array.from({length:8},(_,j)=>[-.17+i*.2+(j%2)*.05,1.9-Math.floor(j/2)*.045,.445]))}p.box(['plastic',{color:'#b9bfc1'}],1.02,.2,.08,0,1.3,.32,{r:.01});p.box(['plastic',{color:'#b9bfc1'}],1.02,.14,.1,0,.8,.32,{r:.01});for(let i=0;i<14;i++)p.box(i%4?['plastic',{color:'#d9d6c8'}]:['plastic',{color:'#2f8a4b'}],.05,.16,.1,-.46+i*.07,1.04,.33,{r:.006});for(let i=0;i<9;i++)p.wire(['plastic',{color:['#c8282b','#2f62b5','#e8e6de'][i%3]}],[V(-.3+i*.085,1.52,.38),V(-.3+i*.08,1.44,.4),V(-.3+i*.08,1.38,.36)],.012,{seg:6});sign(p,'REAL PLC',0,2.2,.3,1.0,.22,{back:'#7a4a12'});
   const e=own(part('twnStop',X[1]+1.05,0,2.2));H.stopP=e.group;e.cyl(dark,.24,.05,0,.03,0,{seg:28});e.cyl(dark,.045,1.5,0,.76,0,{seg:14});e.box(yellow,.42,.5,.26,0,1.7,0,{r:.04});const b=own(e.at(0,1.68,.14));H.stopCap=b.group;b.cyl(red,.13,.08,0,0,.05,{axis:'z',seg:32,bevel:.025});b.cyl(red,.06,.12,0,0,-.02,{axis:'z',seg:20});sign(e,'STOP AND GUARD',0,2.1,.05,.95,.2,{back:'#7a1512'})}
 },{scale:1});
 // the dial itself is built here so that it can turn about its own middle
 { const d=H.dialRoot,k=Rig.gear((k)=>{k.cyl(black,.36,.16,0,.08,0,{seg:48,bevel:.05});k.cyl(nickel,.2,.02,0,.17,0,{seg:36});k.box(['paint',{color:'#f4f6f3'}],.05,.03,.2,0,.165,-.24,{r:.008})},{scale:1});d.add(k);k.traverse(m=>{if(m.isMesh)m.castShadow=true})}

 /* ---------- the board ---------- */
 function draw(g,w,h,o){
  g.fillStyle='#101a21';g.fillRect(0,0,w,h);g.fillStyle='#1d2c36';g.fillRect(0,0,w,92);text(g,o.head||'BLOCK LINE',34,50,54,ink,{w:800});text(g,'Designed by J. A. Orcutt',w-34,50,32,dim,{a:'right'});
  const axes=(x0,y0,x1,y1,xt,yt,xl,yl,fx,fy)=>{g.strokeStyle='#3a4d59';g.lineWidth=3;for(const v of yt){g.beginPath();g.moveTo(x0,fy(v));g.lineTo(x1,fy(v));g.stroke();text(g,String(v),x0-14,fy(v),36,dim,{a:'right'})}for(const v of xt)text(g,String(v),fx(v),y0+32,36,dim,{a:'center'});text(g,xl,x1,y0+74,38,dim,{a:'right'});text(g,yl,x0,y1-26,38,dim)};
  const dash=(x,y,X2,Y2,c)=>{g.strokeStyle=c;g.lineWidth=6;g.setLineDash([22,14]);g.beginPath();g.moveTo(x,y);g.lineTo(X2,Y2);g.stroke();g.setLineDash([])},path=(p,c,l=8)=>{g.strokeStyle=c;g.lineWidth=l;g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const m=o.mode;
  if(m==='say'){const L=o.lines||[];L.forEach((t,i)=>text(g,t,w/2,h/2+50+(i-(L.length-1)/2)*110,o.px||80,i===o.lit?'#ffd76a':ink,{a:'center',w:800}));return}
  if(m==='times'){const t=times(),n=o.n||0,fx=v=>150+v*17,fy=v=>560-v*2.6;axes(150,560,1860,150,[0,20,40,60,80,100],[0,50,100,150],'measurements','seconds',fx,fy);for(let i=0;i<n;i++)dot(fx(i+1),fy(t[i]),9,'#5d7988');const p=[];let s=0;for(let i=0;i<n;i++){s+=t[i];p.push([fx(i+1),fy(s/(i+1))])}if(p.length)path(p,'#ffd76a',10);g.fillStyle='#17242d';g.fillRect(1440,112,520,150);text(g,'AVERAGE',1464,150,40,dim);text(g,n?num(s/n,1)+' s':'-',1464,212,88,'#ffd76a',{w:800});return}
  if(m==='up'){const x0=60,W2=1880,u=90,r=o.r,tot=u+r;let x=x0;const S=W2/390;for(let i=0;x<x0+W2-1;i++){const l=Math.min((i%2?r:u)*S,x0+W2-x);g.fillStyle=i%2?'#d9553f':'#3fae6b';g.fillRect(x,180,l-3,150);if(l>150)text(g,i%2?'repair':'runs',x+l/2,255,46,'#0f1a20',{a:'center',w:800});x+=l}text(g,'One long day of the washer, drawn with average times',x0,138,40,dim);text(g,'RUNS',60,420,44,dim);text(g,u+' min',60,510,100,ink,{w:800});text(g,'REPAIR',620,420,44,dim);text(g,num(r,0)+' min',620,510,100,ink,{w:800});text(g,'READY TO WORK',1180,420,44,dim);text(g,o.ok?num(u/tot*100,0)+' %':'?  %',1180,510,130,o.ok?'#6fe09a':'#ffd76a',{w:800});text(g,'needed: 90 %',1180,610,44,dim);text(g,'Simulated: '+num(avg({fix:[0,r*60,0]}),0)+' blocks in a shift',60,610,50,TWIN,{w:800});return}
  if(m==='curve'){const fx=v=>190+v*82,fy=v=>560-(v-360)*4;axes(190,560,1850,150,[0,5,10,15,20],[360,390,420,450],'places in each lane','parts in a shift, average of '+FACTS.days+' days',fx,fy);dash(190,fy(FACTS.goal),1850,fy(FACTS.goal),'#ffd76a');text(g,'needed '+FACTS.goal,1850,fy(FACTS.goal)-28,40,'#ffd76a',{a:'right'});const p=(o.seen||[]).map(([a,b])=>[fx(a),fy(b)]).sort((a,b)=>a[0]-b[0]);if(p.length>1)path(p,'#4aa6cc');for(const q of p)dot(q[0],q[1],9,TWIN);if(o.b!==undefined){const v=o.v;dot(fx(o.b),fy(v),18,'#fff');g.fillStyle='#17242d';g.fillRect(1330,380,500,150);text(g,o.b+(o.b===1?' place':' places'),1354,420,44,dim);text(g,num(v,0)+' parts',1354,484,80,ink,{w:800})}return}
  if(m==='bars'){(o.rows||[]).forEach(([n,v,c],i)=>{const y=112+i*124;text(g,n,40,y+52,46,ink);g.fillStyle='#22333e';g.fillRect(840,y,900,104);if(v!==null){g.fillStyle=c||'#4aa6cc';g.fillRect(840,y,900*clamp((v-(o.lo??400))/((o.hi??460)-(o.lo??400)),.01,1),104)}text(g,v===null?'?':num(v,0),1770,y+56,84,ink,{w:800})});text(g,o.foot||'',40,h-22,34,dim);return}
  if(m==='runs'){const D=o.d||[],fx=v=>170+(v-380)*16,Y=400;g.strokeStyle='#3a4d59';g.lineWidth=4;g.beginPath();g.moveTo(170,Y);g.lineTo(1850,Y);g.stroke();for(let v=380;v<=480;v+=20){text(g,String(v),fx(v),Y+44,44,dim,{a:'center'});g.beginPath();g.moveTo(fx(v),Y-10);g.lineTo(fx(v),Y+10);g.stroke()}text(g,'parts in one shift, one dot for each run',170,140,42,dim);const at={};D.slice(0,o.n).forEach((v,i)=>{const b=Math.round(v/3),k=at[b]=(at[b]||0)+1;dot(fx(v),Y-14-k*40,18,i===o.n-1&&!o.done?'#fff':TWIN)});if(o.done){const S=[...D].sort((a,b)=>a-b),A=mean(D);g.fillStyle='rgba(255,215,106,.22)';g.fillRect(fx(S[0])-22,Y-190,fx(S.at(-1))-fx(S[0])+44,190);text(g,`${D.length} runs: ${S[0]} to ${S.at(-1)}, average ${num(A,0)}`,w/2,560,76,'#ffd76a',{a:'center',w:800})}else text(g,o.n?`run ${o.n}: ${D[o.n-1]} parts`:'',w/2,560,76,ink,{a:'center',w:800});return}
  if(m==='warm'){const f=fill([12,12]),fx=v=>170+v*2.9,fy=v=>560-v*15;axes(170,560,1910,150,[0,120,240,360,480,600],[0,10,20],'minutes since the start','parts in the line',fx,fy);if(o.cut!==undefined){g.fillStyle='rgba(217,85,63,.28)';g.fillRect(170,150,fx(o.cut)-170,410);g.fillStyle='rgba(63,174,107,.16)';g.fillRect(fx(o.cut),150,1910-fx(o.cut),410);dash(fx(o.cut),140,fx(o.cut),560,'#fff');text(g,'cut off',fx(o.cut)-14,526,38,'#ffb0a0',{a:'right'});text(g,'count from here',fx(o.cut)+14,526,38,'#a7efc2')}path(f.map((v,i)=>[fx(i*10),fy(v)]),TWIN,9);return}
  if(m==='check'){[['1','Write down what you assume'],['2','Check the model with your own sums'],['3','Compare it with the real line'],['4','Now try a change']].forEach(([a,b],i)=>{const y=150+i*124,on=(o.n||0)>i;g.fillStyle=on?'#1d4a35':'#17242d';g.fillRect(40,y-42,1920,106);text(g,a,90,y+14,70,dim,{a:'center',w:800});if(on){text(g,b,170,y+14,50,ink,{w:800});if(o.vals?.[i])text(g,o.vals[i],1930,y+14,48,'#ffd76a',{a:'right',w:800})}else text(g,'. . .',170,y+4,60,dim)});return}
  if(m==='what'){text(g,'CHANGE',60,150,42,dim);text(g,'PARTS IN A SHIFT',320,150,42,dim);text(g,'MORE',830,150,42,dim);text(g,'COST',1110,150,42,dim);text(g,'COST FOR 1 MORE',1490,150,42,dim);[['Today',null],...FACTS.opts.map(q=>[q.n,q])].forEach(([n,q],i)=>{const y=226+i*112,b=Math.round(avg()),v=Math.round(avg(q?{ct:q.ct||FACTS.ct,room:q.room||FACTS.room}:{}));g.fillStyle=o.win&&q?.n==='B'?'#1d4a35':'#17242d';g.fillRect(40,y-46,1920,100);text(g,n,60,y+6,64,ink,{w:800});text(g,String(v),320,y+6,72,ink,{w:800});if(q){text(g,'+ '+(v-b),830,y+6,72,'#ffd76a',{w:800});text(g,'$'+num(q.cost,0),1110,y+6,72,ink,{w:800});text(g,o.win?'$'+num(q.cost/(v-b),0):'?',1490,y+6,72,o.win?ink:dim,{w:800})}});return}
  if(m==='cond'){text(g,'TEMPERATURE',60,150,42,dim);text(g,'TWIN EXPECTS',860,150,42,TWIN);text(g,'MACHINE SAYS',1440,150,42,REAL);[['Mill, spindle',118,119],['Washer, pump motor',126,o.real??171],['Leak test, air valve',96,95]].forEach(([n,a,b],i)=>{const y=250+i*138;g.fillStyle='#17242d';g.fillRect(40,y-56,1920,122);text(g,n,60,y+6,60,ink,{w:800});text(g,a+' °F',860,y+6,84,ink,{w:800});text(g,b+' °F',1440,y+6,84,ink,{w:800})});return}
  // the line and its twin, side by side
  const row=(y,n,c,v,s)=>{g.fillStyle='#17242d';g.fillRect(40,y,1920,220);g.fillStyle=c;g.fillRect(40,y,18,220);text(g,n,90,y+62,54,c,{w:800});text(g,s||'',90,y+150,42,dim);text(g,'MADE',980,y+50,42,dim);text(g,v.made,980,y+138,140,ink,{w:800});text(g,'IN THE LINE',1420,y+50,42,dim);text(g,v.wip,1420,y+138,140,ink,{w:800})};
  row(116,'REAL LINE',REAL,o.a||{made:'0',wip:'0'},o.sa);if(o.twin!==false)row(362,o.nb||'DIGITAL TWIN',TWIN,o.b||{made:'0',wip:'0'},o.sb);text(g,'clock '+(o.clock||'0:00'),40,h-34,42,dim)}

 /* ---------- parts on the line ---------- */
 let P=[null,null],rig=null,ticking=false,painted='',lit='',glide=[new Map(),new Map()];H.t=0;H.warp=1;
 const m4=new T.Matrix4(),q0=new T.Quaternion(),one=V(1,1,1),hue=new T.Color(),GONE=new T.Matrix4().makeTranslation(0,-60,0);
 /** How many of a list of times lie at or before t. The list only grows. */
 const upto=(a,n,t)=>{let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<=t)lo=m+1;else hi=m}return lo};
 /** Where every part is at time t: worked out from the plan alone. */
 function stand(p,t){const s=[],d=[],mode=[];for(let i=0;i<3;i++){s[i]=upto(p.S[i],p.n,t);d[i]=upto(p.D[i],p.n,t);mode[i]=p.stop[i].some(([a,b])=>a<=t&&t<b)?'down':s[i]>d[i]?(p.F[i][s[i]-1]>t?'work':'full'):'wait'}return{s,d,mode,made:Math.min(d[2],p.made),wip:s[0]-d[2],lane:[d[0]-s[1],d[1]-s[2]]}}
 const list=(p,z,t)=>{const out=[];for(let i=0;i<3;i++){if(z.s[i]>z.d[i])out.push([z.s[i]-1,i,SPOT[i]]);if(i<2)for(let k=z.s[i+1];k<z.d[i];k++)out.push([k,i+.5,slot(i,k-z.s[i+1])])}const m=z.d[2];for(let j=0;j<Math.min(m,21);j++)out.push([m-1-j,3,slot(2,20-((m-1-j)%21))]);for(let j=0;j<7;j++)out.push([z.s[0]+j,-.5,slot0(j)]);return out};
 const slot0=j=>V(-7.5+.99-j*.33,W+.005,0);
 function place(dt){let moving=false;const L=H.lots;for(const n in L)L[n].count=0;H.lots2.count=0;
  P.forEach((p,w)=>{if(!p)return;const z=H.now[w],G0=glide[w],keep=new Map();for(const [k,s,to] of list(p,z,H.t)){let a=G0.get(k);if(!a||dt===undefined||a.distanceTo(to)>4)a=to.clone();else{const d=a.distanceTo(to);if(d>.006){moving=true;a=a.clone().lerp(to,Math.min(1,dt*10))}else a=to.clone()}keep.set(k,a);
    const put=(l,x,y,zz)=>{if(l.count>=110)return;m4.compose(V(a.x+x,a.y+y,a.z+zz),q0,one);l.setMatrixAt(l.count++,m4)};
    if(w){put(H.lots2,0,.105,0);continue}if(s<1)put(L.raw,0,.106,0);else{put(L.done,0,.102,0);put(L.wet,0,.1,-.05);if(s>=2.5)put(L.ok,-.08,.206,.1)}}glide[w]=keep});
  for(const n in L)L[n].instanceMatrix.needsUpdate=true;H.lots2.instanceMatrix.needsUpdate=true;return moving}
 function pads(){for(let w=0;w<2;w++){const r=(w&&st.room2)||st.room||[2,2],o=H.pads[w];o.count=0;for(let i=0;i<2;i++)for(let q=0;q<Math.min(21,r[i]);q++){const s=slot(i,q);m4.compose(V(s.x,s.y-.002,s.z),q0,one);o.setMatrixAt(o.count++,m4)}o.instanceMatrix.needsUpdate=true}}
 const LAMP={work:0,wait:1,full:1,down:2};
 function lights(){const a=H.now.map((z,w)=>z?[0,1,2].map(i=>st.lamp?.[w]?.[i]??z.mode[i]):['wait','wait','wait']),c=JSON.stringify(a);if(c===lit)return;lit=c;a.forEach((z,w)=>{for(let i=0;i<3;i++){for(let j=0;j<3;j++)H.lamp[w].setColorAt(i*3+j,hue.set(LAMP[z[i]]===j?['#2bd66b','#ffc52e','#ff3b2f'][j]:['#123a22','#3d3312','#3f1512'][j]));if(w){HOLO[i].uniforms.c.value.set(z[i]==='down'?'#ff5a48':TWIN);HOLO[i].uniforms.k.value=z[i]==='down'?1.5:z[i]==='work'?1.05:.72}}H.lamp[w].instanceColor.needsUpdate=true});H.lcd.set({on:a[0][2]==='work'})}
 function machines(){P.forEach((p,w)=>{const z=H.now[w],r=R[w];if(!z)return;const go=i=>{if(z.mode[i]!=='work')return 0;const k=z.s[i]-1,a=p.S[i][k];return clamp((H.t-a)/(p.F[i][k]-a),0,1)},b=go(0),c=go(2),bump=(x,a,e)=>smooth(Math.min((x-a)/.12,(e-x)/.12));
   r.head.position.y=-.14*bump(b,.08,.95);r.head.position.x=b>.15&&b<.9?Math.sin(b*40)*.05:0;r.ram.position.y=-.44*bump(c,.12,.92);r.spray.visible=z.mode[1]==='work';if(st.gate?.[w]===undefined)r.gate.position.y=2.75})}
 H.gate=(w,y)=>{(st.gate||(st.gate=[]))[w]=y;R[w].gate.position.y=y;(rig||Rig.current?.rig)?.shade()};
 const clock=t=>{const m=Math.floor(t/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
 function paint(hard){const f=z=>z?{made:String(z.made),wip:String(z.wip)}:null,o=st.mode?{mode:st.mode,head:st.head,...st.say}:{head:st.head,a:f(H.now[0]),b:f(H.now[1]),clock:clock(H.t),sa:st.sa,sb:st.sb,twin:st.twinRow,...st.say},k=JSON.stringify(o),n=performance.now();if(k===painted||(!hard&&n-(paint.at||0)<120))return;paint.at=n;painted=k;H.board.set(o)}
 H.now=[null,null];
 const see=()=>{H.now=P.map(p=>p&&stand(p,H.t))};
 function tick(dt){dt=Math.min(dt,.05);const go=place(dt);machines();lights();paint(!go);if(!go){ticking=false;return false}}
 const wake=()=>{const r=rig||Rig.current?.rig;if(!r)return;if(!ticking){ticking=true;r.tick(tick)}r.wake(300)};
 H.at=t=>{H.t=t;see();machines();wake()};
 /** Two plans that run at the same time. Without a second one the twin follows the real line. */
 H.start=(a={},b=null,t=0)=>{P=[run({room:st.room,...a}),b&&run({room:st.room2||st.room,...b})];if(!P[1])P[1]=P[0];glide=[new Map(),new Map()];H.t=t;see();place();pads();machines();lit='';lights();painted='';paint(true);wake()};
 H.set=o=>{Object.assign(st,o);lit='';lights();machines();pads();paint(true);wake();(rig||Rig.current?.rig)?.shade()};
 H.board2=o=>{st.say={...st.say,...o};paint(true);(rig||Rig.current?.rig)?.shade()};
 H.stops=()=>P[0].stop[1];H.plan=()=>P;
 /* ---------- the sliders ---------- */
 const seen=new Map();
 /** So many places in each lane: the pads and the board. */
 H.room=b=>{const v=avg({room:[b,b]});seen.set(b,v);H.room.b=b;H.room.v=v;st.room=[b,b];pads();H.set({say:{b,v,seen:[...seen]}});return v};
 H.forget=()=>seen.clear();
 H.measure=n=>{H.set({say:{n}});H.hand.rotation.z=-n*1.7};
 H.share=r=>90/(90+r);
 /** From which measurement on do ten more move the average by less than two seconds, for good? */
 H.settled=()=>{const t=times(),M=[];let s=0;t.forEach((v,i)=>{s+=v;M.push(s/(i+1))});let n=100;while(n>10&&Math.abs(M[n-1]-M[n-11])<2)n--;return n+1};
 H.offer=()=>{const b=Math.round(avg());return FACTS.opts.map(q=>Math.round(avg({ct:q.ct||FACTS.ct,room:q.room||FACTS.room}))-b)};

 H.rackSpots=()=>({atA:V(-2.5,.02,1.55),atB:V(2.5,.02,1.55),atEnd:V(7.5,.02,1.55)});
 H.meterSpots=()=>({onMill:V(-5.5,2.0,1.25),onPump:V(-.9,.93,1.2),onTest:V(5.35,3.9,-.1),onTwin:V(-.72,UP+.8,.15)});
 H.attach=r=>{rig=r;for(const o of [H.rack,H.meter])r.world.attach(o)};

 const EXTRA={desk:'desk',paper:'one',mini:'one',laptop:'one',watch:'watch',log:'log',console:'dial',rack:'rack',assume:'check',calc:'check',tally:'check',tryP:'check',meter:'meter',soft:'plc',change:'plc',plc:'plc',stopP:'plc'};
 /** One known state. how: a and b are the settings of the line and of the twin, t the second of the day, and what is there: desk, one, watch, log, dial, rack, check, opts, meter, plc, holo:false. */
 H.scene=(name,o={})=>{for(const k in st)delete st[k];Object.assign(st,{room:[2,2]},o);H.where=name;lit='';painted='';
  for(const k in EXTRA)H[k].visible=!!o[EXTRA[k]];for(const g of H.opts)g.visible=!!o.opts;H.sensor.visible=true;H.jam.visible=false;H.twinSign.visible=!o.one&&!o.b;H.watch.position.x=o.watch===2?X[2]-1.35:X[0]-1.0;H.stopP.position.set(-1.45,0,3.2);H.console.scale.setScalar(1.25);H.rack.scale.setScalar(1.3);H.holoOn(o.holo===false?0:1);H.boardG.visible=o.board!==false;
  if(o.rack){H.rack.position.set(1.0,.02,3.5);H.rack.rotation.set(0,0,0)}if(o.meter){H.meter.position.set(2.6,1.9,3.0);H.meter.rotation.set(0,0,0);H.meterLcd.set({})}
  H.changeC.set({});H.stopCap.position.z=.14;for(const r of R)r.gate.position.y=2.75;H.start(o.a||{},o.b||null,o.t||0);(rig||Rig.current?.rig)?.shade();return H};
 H.holoOn=k=>{for(const g of [H.holo,H.holoLamps,H.holoParts])g.visible=k>0;HOLO[3].uniforms.k.value=.8*k;H.holo.scale.set(K8,K8*Math.max(.02,k),K8)};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 twnFloor:['Floor','Yellow lines keep the walkway free.'],twnMill:['Mill','It cuts the block to size and drills the two holes.'],twnWash:['Washer','It sprays oil and chips off the block. Its pump stands in front.'],twnTest:['Leak test','It presses air into the block and looks for a leak.'],
 twnLaneA:['Lane after the mill','Blocks wait here for the washer. Each yellow plate is one place.'],twnLaneB:['Lane after the washer','Blocks wait here for the leak test. Each yellow plate is one place.'],twnOut:['Finished blocks','A green dot means tested.'],twnIn:['Raw blocks','Aluminum, sawn to length.'],
 twnLcd:['Test instrument','It shows what the leak test does.'],twnHolo:['Hologram above the line','Three machines and their lanes, drawn in light.'],twnBeam:['Projector beam','It holds the hologram.'],twnLamps:['Lamps','Green: working. Yellow: waiting. Red: broken down.'],twnSigns:['Signs','The name of each machine.'],twnTwinSign:['Sign',''],twnBoard:['Board','What the line does, and what the model says.'],twnParts:['Blocks','The product of this training line.'],
 twnDesk:['Desk','A clean place for papers and a computer.'],twnPaper:['Drawing on the easel','Where each machine stands, with one size.'],twnMini:['White plastic model','Printed, small enough to carry.'],twnLaptop:['Laptop','A picture of three machines moves on its screen.'],
 twnWatch:['Stopwatch at the mill','It measures the time for one block.'],twnLog:['Repair log of the washer','When it stopped, and when it ran again.'],twnConsole:['Panel of the model','Here you set the average times.'],twnDial:['Repair dial','Average repair time in minutes.'],twnRack:['Ten more places','A short lane that can be rolled anywhere.'],
 twnAssume:['Sheet: what we assume','Everything the model takes for granted.'],twnCalc:['Calculator','For a sum that you can do yourself.'],twnTally:['Counter of the real line','What was really made on five days.'],twnTry:['What-if panel','Sliders for room, repair and speed.'],
 twnOptA:['Offer A','A faster mill.'],twnOptB:['Offer B','Six more places before the leak test.'],twnOptC:['Offer C','A faster leak test.'],twnSensor:['Temperature sensor','It sits on the pump motor and sends its number to the twin.'],twnMeter:['Hand thermometer','It measures by itself. It is not connected to the twin.'],
 twnSoft:['Twin controller','It runs a program in the model.'],twnChange:['Change sheet','What is changed, who approves it, and the way back.'],twnPlc:['PLC of the real washer','The controller that moves the real gate.'],twnStop:['Stop button and guard','They protect people at the real machine.']});
})();
