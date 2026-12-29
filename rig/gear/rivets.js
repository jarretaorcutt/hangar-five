/* The models for the lesson "Drill and rivet": head marks, a joint cut open, a layout sheet, drill bits, an air drill, the four tools, flush rivets, a gun and bucking bar at a panel, shop heads to judge and the four stages of taking a rivet out.
   Rig.Gear.rivets() gives H. H.scene(name,how) puts one scene on the bench in a known state.
   The joint cut open is ten times life size: one unit is 0.1 inch.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,{TOP,text,bench,stations}=Rig.Kit,G=Rig.Gear||(Rig.Gear={});
const CLEAN={dirt:[0,0,0,0],grain:[10,.004,.04,.02]},ALU=['aluminum',{color:'#c9d0d5',rough:.34,...CLEAN}],SKIN=['aluminum',{color:'#b4bec5',rough:.38,...CLEAN}],CUT=['aluminum',{color:'#e3e8ea',rough:.5,...CLEAN}],PRIMER=['paint',{color:'#93a03f',rough:.6,...CLEAN}],PCUT=['aluminum',{color:'#cdd3b8',rough:.55,...CLEAN}],STEEL=['steel',{color:'#b9c1c7',rough:.32}],DARK=['steel',{color:'#4c555c',rough:.42}],GRIP=['rubber',{color:'#23292e'}],BLUE=['powder',{color:'#2c5c86'}],BLACK=['plastic',{color:'#101315'}];
/** The training joint, in inches. */
const J=Rig.Rivets={d:.125,skin:.040,inner:.025,grip:.065,hole:.1285,code:'MS20470AD4-4',min:.050,max:.070,wide:.163};

/* ---------- rivets ---------- */
/** A universal head. Its under side is at y=0 and it stands up. d is the shank diameter in units. */
const headShape=(d,mark)=>mark==='AD'?[[0,.33*d],[.07*d,.35*d,.02*d],[.13*d,.43*d,.02*d],[.52*d,.43*d,.22*d],[.88*d,.25*d,.2*d],[d,.05*d,.05*d],[d,0,.01*d],[0,0]]:[[0,.43*d],[.52*d,.43*d,.22*d],[.88*d,.25*d,.2*d],[d,.05*d,.05*d],[d,0,.01*d],[0,0]];
function rivet(k,d,len,mark){k.lathe(ALU,headShape(d,mark),0,0,0,{seg:56});k.cyl(ALU,d/2,len,0,-len/2,0,{seg:40,bevel:.03*d});
 if(mark==='DD')for(const x of [-.27,.27])k.box(ALU,.3*d,.07*d,.1*d,x*d,.44*d,0,{r:.02*d});
 if(mark==='B'){k.box(ALU,.56*d,.07*d,.1*d,0,.44*d,0,{r:.02*d});k.box(ALU,.1*d,.07*d,.56*d,0,.44*d,0,{r:.02*d})}return k}
/** A round piece of sheet, cut in half. pts is its cross section as [radius, height], going around. */
function coupon(k,m,face,pts){for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(a[0]<1e-6&&b[0]<1e-6)continue;k.add(new T.LatheGeometry([new T.Vector2(a[0],a[1]),new T.Vector2(b[0],b[1])],44,PI/2,PI),[m[0],{...m[1],side:2}],0,0,0)}
 for(const s of [1,-1])k.add(new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0]*s,p[1])))),[face[0],{...face[1],side:2}],0,0,.002);return k}
/** The outline of a driven end: height h and widest radius R, bulging like a barrel. */
const barrel=(r,R,h)=>{const p=[[0,0],[r,0]];for(let i=0;i<=14;i++){const t=i/14,e=Math.sin(PI*clamp(t,.06,.94))**.42;p.push([mix(r,R,e)*(t===1?.93:1),t*h])}p.push([0,h]);return p.map(q=>new T.Vector2(q[0],q[1]))};

/* ---------- tools ---------- */
/** A twist drill, point down at y=0, shank up. */
function bit(k,R,len,flute){const f=v=>{const a=Math.cos(2*v);return 1-.62*Rig.Kit.smooth((a-.05)/.7)};
 k.add(Rig.Kit.skinOf(90,36,(u,v)=>{const y=u*flute,a=v*2*PI,tw=y/R*.52,q=Math.min(1,y/(R*.6)),r=R*q*f(a);return[Math.cos(a+tw)*r,y,Math.sin(a+tw)*r]}),['steel',{color:'#d9c48a',rough:.28,side:2}],0,0,0);k.cyl(STEEL,R,len-flute,0,flute+(len-flute)/2,0,{seg:28,bevel:R*.15});return k}
/** A pistol air drill. The point of the bit is at y=0, the body goes up and the grip goes to +x. One unit is one inch. */
function airDrill(k,R=.064){bit(k,R,2.1,1.55);k.lathe(DARK,[[0,3.05],[.6,3.05,.05],[.6,2.45,.05],[.52,2.35,.03],[.3,1.72,.06],[.14,1.66,.03],[0,1.66]],0,0,0,{seg:48});for(let i=0;i<18;i++){const a=i/18*2*PI;k.box(DARK,.05,.44,.05,Math.cos(a)*.6,2.75,Math.sin(a)*.6,{r:.015})}
 k.cyl('steel',.42,.2,0,3.13,0,{seg:40,bevel:.03});k.lathe(BLUE,[[0,6.5],[.55,6.5,.18],[.74,6.2,.1],[.74,3.5,.08],[.5,3.22,.06],[0,3.22]],0,0,0,{seg:56});k.ring(['steel',{color:'#aeb6bd'}],.75,.03,0,3.8,0,{axis:'y'});
 const g=k.at(.4,5.45,0,[0,0,.13]);g.box(BLUE,1.1,1.25,.9,.35,0,0,{r:.2,s:5});g.box(GRIP,3.5,.98,.84,2.1,0,0,{r:.3,s:6});g.cyl(STEEL,.19,.4,1.15,-.55,0,{bevel:.06,seg:28});g.cyl(DARK,.34,.3,3.95,0,0,{axis:'x',bevel:.05,seg:32});g.cyl(['brass'],.2,.5,4.3,0,0,{axis:'x',bevel:.04,seg:6});g.cyl('steel',.16,.5,4.7,0,0,{axis:'x',bevel:.04,seg:24});return g}
/** A rivet gun with its cupped set. The face of the set is at y=0, the barrel goes up and the grip goes to -x. */
function rivetGun(k){k.lathe(STEEL,[[0,2.4],[.2,2.4],[.2,1.35,.05],[.3,1.25,.05],[.3,.95,.05],[.2,.8,.1],[.19,.14,.05],[.2,.02,.02],[.15,0,.01],[.1,.05,.02],[0,.06]],0,0,0,{seg:44});
 k.helix(['steel',{color:'#8f989f'}],.46,.17,6,.035,0,1.35,0,{});k.lathe(STEEL,[[0,2.6],[.52,2.6,.05],[.52,2.2,.05],[.4,2.1,.03],[0,2.1]],0,0,0,{seg:44});k.lathe(['steel',{color:'#9aa4ab',rough:.3}],[[0,6.1],[.45,6.1,.12],[.62,5.9,.1],[.62,2.75,.06],[.5,2.6,.04],[0,2.6]],0,0,0,{seg:56});
 const g=k.at(-.2,5.35,0,[0,0,-.12]);g.box(['steel',{color:'#9aa4ab',rough:.3}],1.2,1.3,.86,-.35,0,0,{r:.2,s:5});g.box(GRIP,3.3,1.05,.86,-2.05,0,0,{r:.32,s:6});g.box(DARK,.75,.26,.4,-1.15,-.6,0,{r:.1});g.cyl(['brass'],.24,.42,-3.75,.12,0,{axis:'x',bevel:.05,seg:28});for(let i=0;i<12;i++){const a=i/12*2*PI;g.box(['brass'],.3,.04,.04,-3.75,.12+Math.cos(a)*.24,Math.sin(a)*.24,{r:.01})}g.cyl('steel',.16,.6,-4.15,.12,0,{axis:'x',bevel:.04,seg:24});return g}
/** A spring cleco. The sheet it holds is at y=0 and the body goes up. */
function cleco(k,m=['copper',{color:'#c8794a'}]){k.lathe(m,[[0,1.05],[.19,1.05,.04],[.2,.9,.02],[.2,.1,.02],[.14,0,.02],[0,0]],0,0,0,{seg:28});k.cyl('steel',.1,.34,0,1.2,0,{seg:20,bevel:.03});k.lathe('steel',[[0,1.46],[.16,1.46,.04],[.16,1.36,.03],[0,1.36]],0,0,0,{seg:24});for(const x of [-.026,.026])k.cyl('steel',.024,.26,x,-.12,0,{seg:10});return k}
/** A bucking bar. Its working face is at x=0 and the steel goes to +x. */
function bar(k){k.plate(['steel',{color:'#c3cacf',rough:.22}],[[0,-.85,.1],[0,.95,.1],[.7,1.25,.12],[2.5,1.25,.3],[2.9,.5,.3],[2.9,-.35,.25],[1.5,-.85,.25]],1.15,0,0,0,{bevel:.05})}

G.rivets=()=>{
 const S={},H={S},out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);
  const label=(s,words,x,z,w=1.5,y=.012)=>s.print(Rig.print(Math.round(w*220),110,(g,W,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,W,h);text(g,words,W/2,h/2+4,62,'#16212b',{a:'center',w:800})}),w,.5,x,y,z,[-PI/2,0,0]);

  { // four head marks
   const s=st('marksSet',0,0,0);s.box(['aluminum',{color:'#59656d'}],8.7,.5,2.5,0,.25,-.2,{r:.07});
   [['markA','',-3.15],['markAD','AD',-1.05],['markDD','DD',1.05],['markB','B',3.15]].forEach(([n,m,x],i)=>{s.cyl(['aluminum',{color:'#3c454b'}],.62,.04,x,.505,-.25,{seg:40,bevel:.01});rivet(s.part(n,x,.86,-.25),.95,.35,m);label(s,'1234'[i],x,1.7,.7)});
   const c=s.part('callout',0,1.55,-2.3,[-.22,0,0]);c.box('paper',5.6,1.9,.05,0,0,0,{r:.02});c.print(Rig.print(1400,475,(g,w,h)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,h);text(g,'RIVET CALLOUT',50,60,42,'#5b6770');text(g,J.code,50,175,120,'#16212b',{w:800});g.fillStyle='#b5161c';g.fillRect(552,240,150,7);Rig.Kit.titleBlock(g,w-30,h-24,640,170,{title:'LAP JOINT, TRAINING PART',no:'H5-310',sheet:'SHEET 1 OF 2'})}),5.5,1.86,0,0,.03)}

  { // the joint, cut open. The made head is below and the driven end is on top
   const s=st('cutSet',0,0,0),U=10,d=J.d*U,y0=1.5,t1=J.skin*U,t2=J.inner*U,R=2.7,r=J.hole*U/2;
   for(const x of [-2.35,2.35]){s.box(['aluminum',{color:'#6d7981'}],.7,y0-.02,1.4,x,(y0-.02)/2,-.72,{r:.05})}
   coupon(s.part('skinSheet',0,y0,0),SKIN,CUT,[[r,0],[R,0],[R,t1],[r,t1]]);coupon(s.part('innerSheet',0,y0+t1+.004,0),PRIMER,PCUT,[[r,0],[R,0],[R,t2],[r,t2]]);
   const m=s.part('madeHead',0,y0,0);const hd=m.at(0,0,0,[PI,0,0]);hd.lathe(ALU,headShape(d,'AD'),0,0,0,{seg:56});m.cyl(ALU,d/2,t1+t2,0,(t1+t2)/2,0,{seg:48,bevel:.004});
   const tail=s.part('shopHead',0,y0+t1+t2+.004,0);tail.group.userData.keep=true;const mesh=new T.Mesh(new T.LatheGeometry(barrel(d/2,d/2,1),56),Rig.skin(ALU[0],ALU[1]));mesh.castShadow=mesh.receiveShadow=true;tail.group.add(mesh);
   const set=s.part('cutSetTool',0,0,0);set.group.userData.keep=true;H.cutSet=set.group;set.lathe(STEEL,[[1.0,1.42,.05],[1.3,1.36,.08],[1.3,.7,.1],[1.0,.3,.1],[1.0,0]],0,0,0,{seg:56});
   const b=s.part('cutBar',0,3,0);b.group.userData.keep=true;H.cutBar=b.group;b.box(['steel',{color:'#c3cacf',rough:.22}],3.6,.85,1.9,0,.43,-.1,{r:.09});
   /** How far the end stands above the sheet before it is driven, and how tall it is now. Both in inches. */
   H.tail=(stick,h=stick)=>{const v=stick*PI*J.d**2/4-J.grip*PI*(J.hole**2-J.d**2)/4*(h<stick?1:0),dia=h>=stick?J.d:Math.max(J.d,Math.sqrt(4*v/(PI*h))*1.02);mesh.geometry.dispose();mesh.geometry=new T.LatheGeometry(h>=stick?[[0,0],[d/2,0],[d/2,h*U-.06],[d/2-.05,h*U],[0,h*U]].map(p=>new T.Vector2(...p)):barrel(d/2,dia*U/2,h*U),56);H.stick=stick;H.high=h;H.dia=dia;H.cutBar.position.y=y0+t1+t2+h*U+.01;Rig.current?.rig.shade()};
   H.length=n=>{H.dash=n;H.tail(n/16-J.grip)};H.length(4)}

  { // the layout sheet, five times life size
   const s=st('layoutSet',0,0,-.2),U=5,d=J.d*U,F=1.9;H.layout={U};const sh=s.part('laySheet');sh.box(PRIMER,8.6,.125,3.3,0,.07,F-1.75,{r:.01});sh.box(SKIN,8.6,.2,4.6,0,.235,F-2.3,{r:.02});const y=.34,row=F-.3125*U;
   sh.print(Rig.print(1720,920,(g,w,h)=>{g.clearRect(0,0,w,h);const X=x=>(x+4.3)*200,Y=z=>(z-(F-4.6))*200;g.strokeStyle='#1f4f94';g.lineWidth=4;g.setLineDash([30,14]);g.beginPath();g.moveTo(0,Y(row));g.lineTo(w,Y(row));g.stroke();g.setLineDash([]);text(g,'RIVET LINE',X(2.9),Y(row)-26,36,'#1f4f94');text(g,'EDGE OF THE SHEET',X(-4.1),Y(F)-24,36,'#1d2a33');text(g,'1/8 INCH RIVETS, FIVE TIMES LIFE SIZE',X(-4.1),46,40,'#1d2a33')},{transparent:true}),8.6,4.6,0,y+.003,F-2.3,[-PI/2,0,0]);
   for(const x of [-3.4,-.9])rivet(s.part(x<-2?'layOne':'layTwo',x,y,row),d,.3,'AD');
   const nx=s.part('layNext',1.6,y,row);H.next=nx.group;nx.group.userData.keep=true;rivet(nx,d,.3,'AD');{const q=s.at();q.group.userData.keep=true;H.dims=q.group;q.print(Rig.print(1720,920,(g,w,h)=>{g.clearRect(0,0,w,h);const X=x=>(x+4.3)*200,Y=z=>(z-(F-4.6))*200;g.strokeStyle=g.fillStyle='#b5161c';g.lineWidth=6;const ar=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(-26,-10);g.lineTo(-26,10);g.fill();g.restore()};
     const yy=Y(row-1.15);g.beginPath();g.moveTo(X(-.9),yy);g.lineTo(X(1.6),yy);g.moveTo(X(-.9),yy-30);g.lineTo(X(-.9),Y(row-.65));g.moveTo(X(1.6),yy-30);g.lineTo(X(1.6),Y(row-.65));g.moveTo(X(2.7),Y(row));g.lineTo(X(2.7),Y(F)-3);g.stroke();ar(X(-.9),yy,PI);ar(X(1.6),yy,0);ar(X(2.7),Y(row),-PI/2);ar(X(2.7),Y(F)-3,PI/2);text(g,'0.50',X(.35),yy-38,64,'#b5161c',{a:'center',w:800});text(g,'0.31',X(2.8),Y(row+.85),64,'#b5161c',{w:800})},{transparent:true}),8.6,4.6,0,y+.006,F-2.3,[-PI/2,0,0])}
   {const q=s.part('oldHole',1.6,y+.004,row);q.group.userData.keep=true;H.oldHole=q.group;q.cyl(BLACK,.35,.006,0,0,0,{seg:44,bevel:.001});q.ring(['aluminum',{color:'#e8edf0',rough:.5}],.36,.012,0,0,0,{axis:'y',seg:44})}
   const t=part('layTool');t.group.userData.keep=true;rivet(t,d,.75,'AD');H.layTool=t.group;
   H.spots=()=>({close:V(.35,TOP+.04+y,row-.2),good:V(1.6,TOP+.04+y,row-.2),edge:V(1.6,TOP+.04+y,F-.125*U-.2)})}

  { // three drill bits and a rivet
   const s=st('bitsSet',0,0,0);s.box(['wood',{axis:'x',color:'#b98d58'}],8.2,.75,2,0,.375,-.4,{r:.06});
   [['bit40','#40',.098,-2.7],['bit30','#30',.1285,0],['bit21','#21',.159,2.7]].forEach(([n,t,dd,x])=>{const p=s.part(n,x,.6,-.45),R=dd*3;const q=p.at(0,3.6,0,[PI,0,0]);bit(q,R,3.6,2.3);p.print(Rig.print(300,190,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,t,w/2,64,92,'#16212b',{a:'center',w:800});text(g,(dd===.1285?'0.1285':dd.toFixed(3))+' in.',w/2,146,50,'#16212b',{a:'center'})}),1.05,.66,0,-.22,1.056)});
   rivet(s.part('bitRivet',1.35,.33,1.35,[PI,0,0]),.75,1.5,'AD')}

  { // the air drill on a sheet
   const s=st('squareSet',0,0,.2),sh=s.part('drillSheet');sh.box(['wood',{axis:'x',color:'#b98d58'}],7.4,.5,3.4,0,.25,0,{r:.05});sh.box(PRIMER,6.8,.05,2.8,0,.53,0,{r:.01});sh.box(SKIN,6.8,.07,2.8,0,.59,0,{r:.01});for(const x of [-2.2,-1.1,1.1,2.2])sh.cyl(BLACK,.055,.006,x,.627,0,{seg:20,bevel:.001});
   const h=s.at();h.group.userData.keep=true;H.newHole=h.group;h.cyl(BLACK,.055,.006,0,.627,0,{seg:20,bevel:.001});for(let i=0;i<5;i++){const a=i*2.3,q=.26+.1*(i%3);h.helix('aluminum',.024,.03,2.6,.006,Math.cos(a)*q,.63,Math.sin(a)*q,{})}
   const dr=s.part('airDrill',0,.6,0);dr.group.userData.keep=true;H.drill=dr.group;const q=dr.at();q.group.scale.setScalar(.8);airDrill(q);
   const sq=s.part('square',-1.0,.627,0);sq.plate(['steel',{color:'#cfd6da',rough:.25,...CLEAN}],[[0,0,.01],[.42,0,.01],[.42,3.1,.02],[0,3.1,.02]],.05,-.05,0,0);sq.box(DARK,1.5,.28,.32,.2-.55,.14,0,{r:.03});
   /** The lean from straight up, in degrees. 90 is square. */
   H.lean=a=>{H.angle=a;H.drill.rotation.z=(a-90)*PI/180;Rig.current?.rig.shade()};H.lean(78)}

  { // the four tools of the job
   const s=st('toolsSet',0,0,0),lie=(n,x,z,sc,f)=>{const p=s.part(n,x,.3,z,[-PI/2,0,0]),q=p.at();q.group.scale.setScalar(sc);f(q);return p};
   lie('tDrill',-3.9,1.35,.4,q=>airDrill(q));
   {const p=s.part('tDeburr',-1.05,.2,.15,[-PI/2,0,0]);const q=p.at(0,-1.2,0);q.lathe(['wood',{color:'#a8622f'}],[[0,2.9],[.2,2.88,.12],[.27,2.4,.2],[.17,1.5,.2],[.22,1.1,.1],[.16,.95,.04],[0,.95]],0,0,0,{seg:36});q.cyl('steel',.1,.6,0,.7,0,{seg:20});q.lathe(STEEL,[[0,.5],[.2,.5,.02],[.2,.2,.01],[0,0]],0,0,0,{seg:36});for(let i=0;i<5;i++){const a=i/5*2*PI;q.box(DARK,.02,.3,.05,Math.cos(a)*.16,.26,Math.sin(a)*.16,{r:.005,rot:[0,-a,0]})}}
   {const p=s.part('tCleco',.75,.2,.25,[-PI/2,0,0]);for(const m of [-1,1]){p.plate(['steel',{color:'#8f989f'}],[[m*.08,-.2,.05],[m*.3,-.1,.05],[m*.34,-1.5,.1],[m*.62,-2,.05],[m*.45,-2.05,.05],[m*.1,-1.4,.1]].map(q=>[q[0],q[1]+2.1,q[2]]),.14,0,0,m*.05);}
    p.cyl(DARK,.15,.36,0,1.75,0,{axis:'z',bevel:.03,seg:28});for(const m of [-1,1]){p.tube(['rubber',{color:'#b5161c'}],[V(m*.52,.1,0),V(m*.62,-.4,0),V(m*.5,-1.3,0)],.12,{soft:true,seg:12})}for(const x of [-.12,.12])p.box(['steel',{color:'#8f989f'}],.1,.75,.12,x,2.15,0,{r:.03});const c=p.at(0,2.35,.02,[0,0,PI]);c.group.scale.setScalar(.75);cleco(c);const c2=p.at(1.05,.6,-.04);c2.group.scale.setScalar(.75);cleco(c2)}
   lie('tGun',4.05,1.35,.4,q=>rivetGun(q));
   label(s,'Air drill',-3.3,2.3,1.6);label(s,'Deburr tool',-1.2,2.3,1.9);label(s,'Cleco pliers',.95,2.3,2);label(s,'Rivet gun',3.2,2.3,1.6)}

  { // three flush joints, cut open
   const s=st('flushSet',0,0,0),U=9,d=J.d*U,r=J.hole*U/2,t=J.skin*U,u=J.inner*U,R=1.45,y0=.95,ck=.222*U/2,dep=(ck-r)/Math.tan(50*PI/180);
   [['flushKnife',-3.1],['flushDimple',0],['flushDeep',3.1]].forEach(([n,x],i)=>{const p=s.part(n,x,y0,.3),low=p.at(0,-u-.004,0),up=p.at();s.box(['aluminum',{color:'#59656d'}],.4,y0-u-.02,.8,x-1.2,(y0-u-.02)/2,-.2,{r:.04});s.box(['aluminum',{color:'#59656d'}],.4,y0-u-.02,.8,x+1.2,(y0-u-.02)/2,-.2,{r:.04});label(s,'123'[i],x,1.9,.6);
    let top=t;
    if(i===1){const f=.62,rr=ck+.05,D=t*.98;coupon(up,SKIN,CUT,[[r,-D],[r+.02,t-D],[rr+.0,t],[R,t],[R,0],[rr+.16,0]].map(q=>q));coupon(low,PRIMER,PCUT,[[r,u-D-u*.98-.0],[r,u-D],[rr+.16,u],[R,u],[R,0],[rr+.24,0]])}
    else{const over=i===2?.17:0,cr=ck+over*Math.tan(50*PI/180),cd=dep+over;if(cd<=t)coupon(up,SKIN,CUT,[[r,0],[r,t-cd],[cr,t],[R,t],[R,0]]);else{const q=r+(cd-t)*Math.tan(50*PI/180);coupon(up,SKIN,CUT,[[q,0],[cr,t],[R,t],[R,0]])}
     if(cd<=t)coupon(low,PRIMER,PCUT,[[r,0],[r,u],[R,u],[R,0]]);else coupon(low,PRIMER,PCUT,[[r,0],[r,u-(cd-t)],[r+(cd-t)*Math.tan(50*PI/180),u],[R,u],[R,0]]);top=t-over}
    const bot=i===1?-u-t*.98-.02:-u-.01;p.lathe(ALU,[[0,top],[ck-.01,top,.01],[d/2,top-dep],[d/2,bot],[0,bot]],0,0,0,{seg:56});const q=p.at(0,bot,0,[PI,0,0]);q.add(new T.LatheGeometry(barrel(d/2,d*.82,d*.48),48),ALU,0,0,0)})}

  { // the panel, the gun on its left and the bucking bar on its right
   const s=st('gunSet',.4,0,-.1),K=1.25,Y=2.05;H.gunAt=V(.4,TOP+.04+Y,-.1);s.box(['aluminum',{color:'#59656d'}],1.5,.22,5.6,0,.11,0,{r:.04});for(const z of [-2.5,2.5])s.box(['aluminum',{color:'#59656d'}],.34,.7,.3,-.24,.5,z,{r:.04});
   const p=s.part('gunSkin');p.box(SKIN,.05,3.3,5.3,-.055,1.85,0,{r:.01});const q=s.part('gunStringer');q.box(PRIMER,.04,1.15,5.3,-.008,Y,0,{r:.01});q.box(PRIMER,.95,.04,5.3,.46,Y-.57,0,{r:.01});q.box(PRIMER,.04,.4,5.3,.92,Y-.38,0,{r:.01});
   for(let i=-4;i<=4;i++){const z=i*.625;if(i===0)continue;if(i<-1){const v=s.at(-.08,Y,z,[0,0,PI/2]);v.group.scale.setScalar(K);rivet(v,.125,.1,'AD');const w=s.at(.012,Y,z,[0,0,-PI/2]);w.group.scale.setScalar(K);w.add(new T.LatheGeometry(barrel(.0625,.105,.06),28),ALU,0,0,0)}else if(i%2===0){const v=s.part('cleco'+i,-.08,Y,z,[0,0,PI/2]);v.group.scale.setScalar(K);cleco(v)}else{for(const x of [-.082,.014])s.cyl(BLACK,.08,.006,x,Y,z,{axis:'x',seg:24,bevel:.001})}}
   const rv=s.part('gunRivet',-.08,Y,0,[0,0,PI/2]);rv.group.scale.setScalar(K);rivet(rv,.125,.25,'AD');
   const g=s.part('rivetGun',-.16,Y,0,[0,0,PI/2]);g.group.userData.keep=true;H.gun=g.group;const gg=g.at();gg.group.scale.setScalar(.92);rivetGun(gg);
   const b=part('buckBar');b.group.userData.keep=true;H.bar=b.group;const bb=b.at();bb.group.scale.setScalar(.72);bar(bb);
   H.barSpots=()=>({tail:V(H.gunAt.x+.25,H.gunAt.y,-.1),sheet:V(H.gunAt.x+.05,H.gunAt.y+1.15,-.1),beside:V(H.gunAt.x-.12,H.gunAt.y+1.15,.95)})}

  { // four driven heads to judge
   const s=st('judgeSet',0,0,0),d=.95;const sh=s.part('judgeSheet');sh.box(SKIN,9.2,.2,3,0,.1,0,{r:.02});sh.box(PRIMER,9.2,.14,3,0,.27,0,{r:.02});const y=.342;
   [['headTall',-3.3],['headFlat',-1.15],['headGood',1.15],['headLean',3.2]].forEach(([n,x],i)=>{const p=s.part(n,x,y,-.15);label(s,'ABCD'[i],x,1.1,.6,y+.004);
    if(n==='headLean'){const g=new T.LatheGeometry(barrel(d/2,d*.78,d*.56),56),a=g.attributes.position;for(let j=0;j<a.count;j++){const h=a.getY(j)/(d*.56);a.setX(j,a.getX(j)+h*d*.42);a.setY(j,a.getY(j)*(1-.42*(a.getX(j)/d)))}g.computeVertexNormals();p.add(g,ALU,.12,0,0);p.add(new T.CircleGeometry(d*.53,40),BLACK,-.06,.002,0,[-PI/2,0,0])}
    else{const [R,h]={headTall:[.6,1.0],headFlat:[1.12,.24],headGood:[.84,.5]}[n];p.add(new T.LatheGeometry(barrel(d/2,R*d,h*d),64),ALU,0,0,0);
     if(n==='headFlat')for(let j=0;j<6;j++){const a=j*1.05+.3,l=.2+.1*(j%3);p.box(BLACK,l,.008,.018,Math.cos(a)*(R*d*.93-l/2),h*d+.001,Math.sin(a)*(R*d*.93-l/2),{r:.004,rot:[0,-a,0]});p.box(BLACK,.016,h*d*.7,.018,Math.cos(a)*(R*d-.012),h*d*.5,Math.sin(a)*(R*d-.012),{r:.004,rot:[0,-a,0]})}}})}

  { // four stages of taking a rivet out
   const s=st('outSet',0,0,0),d=.95,r=.49,R=1.18,t=.3,u=.19,y0=1.15;
   [['outDrill',-3.75],['outEmpty',-1.25],['outPunch',1.25],['outSnap',3.75]].forEach(([n,x],i)=>{const p=s.part(n,x,y0,.2);for(const m of [-1,1])s.box(['aluminum',{color:'#59656d'}],.3,y0-t-u-.01,.8,x+m*1.02,(y0-t-u-.01)/2,-.25,{r:.04});label(s,'ABCD'[i],x-.75,1.75,.6);
    coupon(p.at(0,-t,0),SKIN,CUT,[[r,0],[R,0],[R,t],[r,t]]);coupon(p.at(0,-t-u-.004,0),PRIMER,PCUT,[[r,0],[R,0],[R,u],[r,u]]);
    if(n==='outEmpty')return;
    const b=-t-u-.01;p.add(new T.LatheGeometry(barrel(d/2,d*.8,d*.48),48),ALU,0,b,0,[PI,0,0]);
    const c=d*.38;   // the drill is one size smaller than the shank
    if(n==='outPunch')p.lathe(ALU,[[0,.27],[.1,.41,.01],[.52,.41,.15],[.93,.1,.09],[.93,0,.01],[d/2,0],[d/2,b],[0,b]],0,0,0,{seg:56});
    if(n==='outDrill'){p.lathe(ALU,[[0,-.12],[c,.08],[c,.41,.01],[.52,.41,.12],[.93,.1,.09],[.93,0,.01],[d/2,0],[d/2,b],[0,b]],0,0,0,{seg:56})}
    if(n==='outSnap'){p.lathe(ALU,[[0,-.12],[c,.03],[d/2,.03,.01],[d/2,b],[0,b]],0,0,0,{seg:56});const q=s.at(x+.35,.03,1.35);q.lathe(ALU,[[c,.41,.01],[.52,.41,.12],[.93,.1,.09],[.93,0,.01],[c,0,.01],[c,.41]],0,0,0,{seg:48})}})}
 },{scale:1});
 H.group=out;
 H.attach=rig=>{for(const o of [H.layTool,H.bar])rig.world.attach(o)};
 /** Put one scene on the bench in a known state. */
 H.scene=(name,o={})=>{S.only(name);H.layTool.visible=false;H.bar.visible=false;
  if(name==='cut'){H.cutBar.visible=!!o.tools;H.cutSet.visible=!!o.tools;o.high?H.tail(4/16-J.grip,o.high):H.length(o.dash??4)}
  if(name==='layout'){H.next.visible=!!o.placed&&!o.hole;H.oldHole.visible=!!o.hole;H.dims.visible=!!o.placed;H.layTool.visible=!o.placed;H.layTool.position.set(3.3,TOP+1.15,-1.6);H.layTool.rotation.set(0,0,0)}
  if(name==='square'){H.lean(o.angle??78);H.drill.position.y=.6;H.newHole.visible=false}
  if(name==='gun'){H.gun.position.x=o.away?-1.6:-.16;H.bar.visible=!o.away;if(o.held){const p=H.barSpots().tail;H.bar.position.copy(p);H.bar.rotation.set(0,0,0)}else{H.bar.position.set(1.9,TOP+.7,2.1);H.bar.rotation.set(0,-.35,0)}}
  Rig.current?.rig.shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 markA:['Plain head','No mark. Alloy 1100, code letter A. Soft.'],markAD:['Head with a dimple','One small dimple in the middle.'],markDD:['Head with two raised dashes','Two bars that stand up from the head.'],markB:['Head with a raised cross','Alloy 5056, code letter B.'],callout:['Rivet callout','The line on the drawing that names the rivet.'],
 skinSheet:['Skin','The outer sheet, 0.040 inch.'],innerSheet:['Stringer','The inner part, 0.025 inch, with green primer.'],madeHead:['Manufactured head','The head the factory made.'],shopHead:['Driven end','The end that you form.'],cutSetTool:['Rivet set','A steel cup that fits the head.'],cutBar:['Bucking bar','Heavy, smooth steel.'],
 laySheet:['Sheet with a layout','Lines drawn before any hole is drilled.'],layOne:['First rivet','Already in place.'],layTwo:['Second rivet','Already in place.'],layNext:['Third rivet','In its new place.'],oldHole:['Empty hole','0.140 inch wide now.'],layTool:['Next rivet','It needs a place on the line.'],
 bit40:['Drill bit #40','0.098 inch.'],bit30:['Drill bit #30','0.1285 inch.'],bit21:['Drill bit #21','0.159 inch.'],bitRivet:['The rivet','1/8 inch, that is 0.125.'],
 drillSheet:['The two sheets','Clamped on a wood block.'],airDrill:['Air drill','It runs on shop air.'],square:['Square','A straight blade that stands at 90 degrees.'],
 tDrill:['Air drill','Makes the holes.'],tDeburr:['Deburring tool','A small cutter you turn by hand.'],tCleco:['Cleco pliers','They open and close clecos.'],tGun:['Rivet gun','A small air hammer.'],
 flushKnife:['Joint 1','Cut open through the middle.'],flushDimple:['Joint 2','Cut open through the middle.'],flushDeep:['Joint 3','Cut open through the middle.'],
 gunSkin:['Skin','The gun works on this side.'],gunStringer:['Stringer','The bucker works on this side.'],gunRivet:['Rivet','Pushed into its hole.'],rivetGun:['Rivet gun','Its set covers the rivet head.'],buckBar:['Bucking bar','You hold it. It does the forming.'],'cleco-0':['Cleco','A spring clamp in a rivet hole.'],cleco2:['Cleco','A spring clamp in a rivet hole.'],cleco4:['Cleco','A spring clamp in a rivet hole.'],
 judgeSheet:['Inside of the panel','Four driven ends.'],headTall:['Head A','Look at its height.'],headFlat:['Head B','Look at its rim.'],headGood:['Head C','Look at its shape.'],headLean:['Head D','Look at where it sits.'],
 outPunch:['Stage C','Look at the middle of the head.'],outDrill:['Stage A','Look at the middle of the head.'],outSnap:['Stage D','Look at where the head is.'],outEmpty:['Stage B','Look at the hole.']});
})();
