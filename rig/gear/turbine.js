/* The turbine bay: a turbofan with its side cut open, its instruments, a borescope and the parts a mechanic has to judge. For the lesson "Turbine engine and borescope".
   Rig.Gear.turbine() gives back {group, scene(name,how)} and the moving pieces. Load rig/gear/kit.js first.

     engine   the cutaway engine on its stand, on the floor: fan, compressor, burner, turbines, accessory gearbox
     console  the start panel in front of it, with a screen that shows N1, N2, EGT and oil pressure
     scope    the same engine with a borescope and its monitor
     three    three engine screens on the bench
     blades   four blades on the bench
     chips    three oil chip detectors on the bench
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of this training engine. The real ones stand in the manual of the engine. */
const FACTS={core:20,ratio:5,limit:1600,idle:900,n2idle:60,blades:36,bad:24,cool:5};
/** Pressure in psi and temperature in °F along the core: compressor face, compressor exit, burner exit, turbine exit. */
const ST=[[0,14.7,59],[40,147,580],[62,141,2000],[100,24,1050]];
const along=(s,i)=>{for(let n=1;n<ST.length;n++)if(s<=ST[n][0]){const a=ST[n-1],b=ST[n],t=(s-a[0])/(b[0]-a[0]);return a[i]+(b[i]-a[i])*(n===1&&i===1?t*t*(1.6-.6*t):t)}return ST[3][i]};
Rig.Turbine={FACTS,ST,along};
const alu=['aluminum',{color:'#b4bdc3'}],dark=['steel',{color:'#5a646c',rough:.42}],frame=['powder',{color:'#36546b'}],yellow=['powder',{color:'#d9a521'}],cowl=['gloss',{color:'#e9edef'}],cool=['steel',{color:'#b9c6cf',rough:.3}],hot=['steel',{color:'#a98660',rough:.38}],warm=['steel',{color:'#8c7a68',rough:.4}],caseM=['steel',{color:'#87939b',rough:.4,side:T.DoubleSide}],glow=(c,a)=>['glass',{color:c,clear:a,glow:c}];
const shade=()=>Rig.current?.rig.shade();
const X0=.35,Y0=2.95,OFF=-.3;
/** A shell around the flow axis y with a window toward the student. pts is a closed outline of radius and place. */
const shell=(k,m,pts,half=1.18,seg=72)=>{const q=pts.concat([pts[0]]);k.lathe(m,q,0,0,0,{from:half+OFF,arc:2*PI-2*half,seg});for(const a of [half+OFF,-half+OFF]){const s=k.add(form.section(pts,a),[m[0],{...m[1],side:T.DoubleSide}]);s.castShadow=false}};
const ringOut=(ri,ro,y0,y1)=>[[ri,y0],[ri,y1],[ro,y1],[ro,y0]];
/** One twisted blade standing along +x from radius a to b, chord c, thickness th. */
const bladeGeo=(a,b,c,th,t0,t1)=>skinOf(b>1.5?14:10,b>1.5?6:3,(u,v)=>{const f=u*2*PI,x=Math.cos(f)*c/2,z=Math.sin(f)*th*(1.1+.7*Math.cos(f)),w=mix(t0,t1,v);return[mix(a,b,v),x*Math.cos(w)-z*Math.sin(w),x*Math.sin(w)+z*Math.cos(w)]});
const row=(k,m,n,a,b,c,th,t0,t1,y,skip)=>{const g=bladeGeo(a,b,c,th,t0,t1),L=[];for(let i=0;i<n;i++){const f=i/n*2*PI;if(skip&&Math.abs(((f-PI/2+OFF*-1+9*PI)%(2*PI))-PI)>PI)continue;const ang=Math.atan2(Math.cos(f),-Math.sin(f)),d=Math.atan2(Math.sin(ang-OFF),Math.cos(ang-OFF));if(skip&&Math.abs(d)<1.22)continue;L.push([0,y,0,0,f,0])}return k.many(m,g,L)};
const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.45);l.forEach((t,i)=>text(g,t,W/2,s*(i+.75),s*(o.k||.62)*(i&&o.sub?.8:1),o.c||'#16212b',{a:'center',w:i&&o.sub?600:800}))}),w,h,x,y,z,o.rot);

/** The engine screen. q: n1, n2 in percent, egt in °F, oil in psi, limit. */
const dial=(g,x,y,r,v,max,o)=>{const A=q=>(-215+250*clamp(q/max,0,1))*PI/180;g.lineWidth=r*.09;g.strokeStyle='#5d7484';g.beginPath();g.arc(x,y,r,A(0),A(max));g.stroke();if(o.red){g.strokeStyle='#ff4a3d';g.beginPath();g.arc(x,y,r,A(o.red),A(max));g.stroke()}const bad=o.red&&v>=o.red,c=bad?'#ff4a3d':'#f2f7f9';g.fillStyle=bad?'rgba(255,74,61,.25)':'rgba(120,170,200,.22)';g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.93,A(0),A(v));g.fill();g.strokeStyle=c;g.lineWidth=r*.07;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(A(v))*r*.95,y+Math.sin(A(v))*r*.95);g.stroke();
 g.fillStyle='#0a1117';g.fillRect(x+r*.05,y-r*.62,r*1.08,r*.46);g.strokeStyle='#5d7484';g.lineWidth=2;g.strokeRect(x+r*.05,y-r*.62,r*1.08,r*.46);text(g,o.t(v),x+r*1.06,y-r*.37,r*.4,c,{a:'right',w:800});text(g,o.name,x,y+r*.55,r*.34,'#7fd3ea',{a:'center',w:800});text(g,o.unit,x,y+r*.86,r*.24,'#9fb4c0',{a:'center',w:600})};
const screen=(k,w,h,x,y,z,rot)=>{const f=live(1000,Math.round(1000*h/w),(g,W,Hh,q)=>{g.fillStyle='#070c11';g.fillRect(0,0,W,Hh);const c=v=>Math.round(v).toLocaleString('en-US'),r=Hh*.19;dial(g,W*.25,Hh*.27,r,q.n1||0,110,{name:'N1 FAN',unit:'% rpm',t:c});dial(g,W*.73,Hh*.27,r,q.egt||59,2000,{name:'EGT',unit:'°F',red:FACTS.limit,t:c});dial(g,W*.25,Hh*.73,r,q.n2||0,110,{name:'N2 CORE',unit:'% rpm',t:c});dial(g,W*.73,Hh*.73,r,q.oil||0,100,{name:'OIL',unit:'psi',t:c});if(q.msg)text(g,q.msg,W/2,Hh*.955,Hh*.05,q.bad?'#ff6a5d':'#ffd257',{a:'center',w:800})},{glow:.55});k.print(f.m,w,h,x,y,z,rot);return f};

/** What the borescope sees. where: comp, burn or turb. ang turns the core. */
const see=(g,W,Hh,q)=>{const cx=W/2,cy=Hh*.5,R=Hh*.44;g.fillStyle='#04070a';g.fillRect(0,0,W,Hh);g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();
 const L=(a,b,c)=>{const e=g.createRadialGradient(cx-R*.15,cy+R*.2,R*.1,cx,cy,R*1.15);e.addColorStop(0,a);e.addColorStop(.6,b);e.addColorStop(1,c);return e};
 if(q.where==='burn'){g.fillStyle=L('#d9b48c','#8d6a4b','#1c130d');g.fillRect(0,0,W,Hh);for(let r=0;r<6;r++)for(let i=-7;i<8;i++){g.fillStyle='#150d08';g.beginPath();g.ellipse(cx+i*R*.23+(r%2)*R*.11,cy-R*.85+r*R*.36,R*.045,R*.03,0,0,7);g.fill()}g.strokeStyle='#4d3525';g.lineWidth=7;for(let r=0;r<5;r++){g.beginPath();g.ellipse(cx,cy-R*.67+r*R*.36,R*1.5,R*.1,0,0,PI);g.stroke()}}
 else if(q.where){const tb=q.where==='turb',n=FACTS.blades,step=R*.62,a=(q.ang||0)/(360/n),first=Math.floor(a)-3;g.fillStyle=L(tb?'#4c3828':'#3b444a','#1d1a18','#050505');g.fillRect(0,0,W,Hh);
  for(let i=first;i<first+8;i++){const no=((i%n)+n)%n||n,x=cx+(i-a)*step,k=1-.09*Math.abs(i-a),t=cy-R*1.05,b=cy+R*.78,w=step*.8*k;const e=g.createLinearGradient(x-w/2,0,x+w/2,0);if(tb){e.addColorStop(0,'#5a4130');e.addColorStop(.3,'#c9a27a');e.addColorStop(.62,'#9b7350');e.addColorStop(1,'#392719')}else{e.addColorStop(0,'#4d565c');e.addColorStop(.35,'#d5dde1');e.addColorStop(1,'#39424a')}
   g.fillStyle=e;g.beginPath();g.moveTo(x-w*.5,b);g.bezierCurveTo(x-w*.62,cy,x-w*.46,cy-R*.5,x-w*.34,t);g.lineTo(x+w*.5,t);g.bezierCurveTo(x+w*.44,cy-R*.4,x+w*.46,cy,x+w*.42,b);g.fill();g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=3;g.stroke();
   if(tb)for(let j=0;j<9;j++){g.fillStyle='#1b110a';g.beginPath();g.ellipse(x-w*.36+Math.abs(j-4)*-.6,cy-R*.72+j*R*.165,5,3.4,0,0,7);g.fill()}
   if(tb&&no===FACTS.bad){g.strokeStyle='#080403';g.lineWidth=5;g.beginPath();g.moveTo(x+w*.45,cy-R*.12);g.lineTo(x+w*.31,cy-R*.15);g.lineTo(x+w*.2,cy-R*.1);g.lineTo(x+w*.04,cy-R*.14);g.stroke();g.fillStyle='rgba(40,18,8,.55)';g.beginPath();g.ellipse(x+w*.36,cy-R*.13,w*.13,R*.07,0,0,7);g.fill()}
   g.fillStyle=tb?'#6b4d37':'#6d777d';g.fillRect(x-step/2+2,b,step-4,R*.5)}}
 else{g.fillStyle='#10161b';g.fillRect(0,0,W,Hh)}
 const v=g.createRadialGradient(cx,cy,R*.55,cx,cy,R);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=v;g.fillRect(0,0,W,Hh);g.restore();g.strokeStyle='#2c3a44';g.lineWidth=4;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
 text(g,q.where?({comp:'COMPRESSOR',burn:'BURNER',turb:'HP TURBINE'})[q.where]:'NO IMAGE',22,38,32,'#9fe6f7',{w:800});if(q.where==='turb'&&q.ang!=null){const n=((Math.round(q.ang/10)%36)+36)%36||36;text(g,'BLADE',W-22,34,24,'#9fb4c0',{a:'right'});text(g,`${n} of 36`,W-22,68,34,'#fff',{a:'right',w:800})}};

G.turbine=()=>{
 const S={},H={S,q:{n1:0,n2:0,egt:59,oil:0}},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;H.bench=B.group;const station=stations(part,S);
  { // the engine, on the floor
   const s=part('engineSet');s.group.userData.keep=true;S.engine=s.group;
   const E=(n)=>n?s.part(n,X0,Y0,0,[0,0,-PI/2]):s.at(X0,Y0,0,[0,0,-PI/2]);
   const c=E('fanCowl');shell(c,cowl,[[1.82,-3.2],[1.8,-2.2],[1.8,-.9],[1.88,-.75],[2.02,-1.2],[2.1,-2.4],[2.06,-3.3],[1.94,-3.52,.06]]);
   const cc=E('coreCase');shell(cc,caseM,[[1.0,-2.15],[.93,-1.5],[.72,-.02],[.78,-.02],[1.0,-1.5],[1.07,-2.1]]);shell(cc,caseM,ringOut(.72,1.0,-.02,.05));shell(cc,caseM,[[.97,.05],[.97,1.36],[1.04,1.36],[1.04,.05]]);
   const tc=E('turbineCase');shell(tc,['steel',{color:'#9a8470',rough:.42,side:T.DoubleSide}],[[.92,1.4],[.92,1.8],[1.16,2.75],[1.24,2.75],[1.0,1.8],[1.0,1.4]]);shell(tc,['steel',{color:'#9a8470',rough:.42,side:T.DoubleSide}],[[1.16,2.78],[.82,3.7],[.87,3.7],[1.24,2.78]]);
   for(const [y,r] of [[-1.5,1.03],[-.02,1.06],[1.38,1.08],[2.76,1.28]]){const f=y===1.38||y===2.76?tc:cc;shell(f,dark,ringOut(r-.05,r+.05,y-.035,y+.035));}
   // struts behind the fan, away from the window
   for(let i=0;i<9;i++){const f=OFF+1.35+i*(2*PI-2.7)/8;cc.box(alu,.06,.42,.8,Math.sin(f)*1.42,-1.45,Math.cos(f)*1.42,{r:.02,rot:[0,f,0]})}
   const sp=E();sp.group.userData.keep=true;H.lp=sp.group;const hp=E();hp.group.userData.keep=true;H.hp=hp.group;sp.group.rotation.order=hp.group.rotation.order='ZYX';  // they turn about their own shaft

   const fan=sp.part('fan');row(fan,['steel',{color:'#c5ced4',rough:.24}],24,.42,1.76,.62,.028,.35,1.05,-2.75);fan.lathe(['gloss',{color:'#2f3a42'}],[[0,-3.45,.05],[.26,-3.2,.1],[.44,-2.8],[.44,-2.45],[0,-2.45]],0,0,0,{seg:56});for(let i=0;i<16;i++)fan.box(['paint',{color:'#f4f6f6'}],.03,.05,.05,Math.sin(i*.42)*(.16+i*.014),-3.2+i*.02,Math.cos(i*.42)*(.16+i*.014),{r:.01});
   sp.part('lpShaft').cyl('steel',.1,5,0,.1,0,{seg:24});hp.part('hpShaft').cyl(dark,.2,3.6,0,-.05,0,{seg:32});
   const cp=hp.part('compressor');for(let i=0;i<8;i++){const y=-1.88+i*.235,u=i/7,h=mix(.5,.58,u),t=mix(.97,.72,u)-.02;cp.cyl(dark,h,.1,0,y,0,{seg:56});cp.cyl(['steel',{color:'#6d7981',rough:.35}],h-.05,.15,0,y+.12,0,{seg:48});row(cp,cool,34,h-.01,t,.13,.012,.6,.95,y)}
   const sv=E('stator');for(let i=0;i<7;i++){const y=-1.77+i*.235,u=(i+.5)/7;row(sv,['steel',{color:'#7f8b93',rough:.4}],40,mix(.52,.6,u),mix(.99,.75,u),.1,.01,-.6,-.7,y,true)}
   const bn=E('burner'),lin=['steel',{color:'#b59a7c',rough:.45,side:T.DoubleSide}];shell(bn,lin,[[.88,.24],[.88,1.3],[.915,1.3],[.915,.24]],1.3);shell(bn,lin,[[.42,.24],[.42,1.3],[.45,1.3],[.45,.24]],1.3);shell(bn,lin,ringOut(.42,.915,.2,.24),1.3);
   const hol=[];for(let r=0;r<5;r++)for(let i=0;i<44;i++){const f=OFF+1.34+i/43*(2*PI-2.68);hol.push([Math.sin(f)*.878,.42+r*.18,Math.cos(f)*.878])}bn.many(['paint',{color:'#1a120c'}],new T.SphereGeometry(.018,8,6),hol);
   const nz=E('fuelNozzle');for(let i=0;i<11;i++){const f=OFF+1.36+i/10*(2*PI-2.72);nz.cyl('brass',.055,.2,Math.sin(f)*.66,.22,Math.cos(f)*.66,{seg:14});nz.cyl('steel',.025,.45,Math.sin(f)*.86,.14,Math.cos(f)*.86,{seg:10,axis:'y'});}nz.ring('brass',1.12,.03,0,.1,0,{});
   const fl=E();fl.group.userData.keep=true;H.fire=fl.group;for(const [r,rr,y,m] of [[.66,.17,.5,glow('#ffd27a',.75)],[.66,.2,.78,glow('#ff9a3c',.55)],[.66,.19,1.08,glow('#ff7a2c',.34)]])fl.ring(m,r,rr,0,y,0,{});
   const ng=E('nozzleVanes');row(ng,hot,30,.47,.9,.24,.022,-.55,-.65,1.46,true);shell(ng,hot,ringOut(.42,.47,1.34,1.57),1.24);
   const h1=hp.part('hpTurbine');h1.cyl(warm,.5,.14,0,1.68,0,{seg:56,bevel:.02});row(h1,hot,36,.49,.905,.17,.02,.6,.8,1.68);
   const lt=sp.part('lpTurbine');[[1.98,.52,.95],[2.26,.52,1.02],[2.54,.52,1.1]].forEach(([y,a,b])=>{lt.cyl(warm,a,.12,0,y,0,{seg:56,bevel:.02});row(lt,['steel',{color:'#8f7d6c',rough:.36}],40,a-.01,b,.16,.016,.6,.95,y)});const s2=E('stator2');[1.84,2.12,2.4].forEach((y,i)=>row(s2,warm,36,.55,.95+.07*i,.12,.014,-.55,-.7,y,true));
   const ex=E('exhaust');ex.lathe(['steel',{color:'#7d6a5a',rough:.45}],[[0,3.75,.05],[.3,3.25],[.5,2.72],[0,2.72]].reverse(),0,0,0,{seg:56});
   for(const [n,y,r] of [['frontBearing',-2.28,.3],['rearBearing',2.72,.28]]){const b=E(n);b.ring('chrome',r,.06,0,y,0,{});for(let i=0;i<12;i++)b.ball('steel',.045,Math.sin(i/12*2*PI)*(r-.09),y,Math.cos(i/12*2*PI)*(r-.09),{seg:12})}
   // gearbox, crank pad, stand
   const gb=s.part('gearbox',X0-1.1,Y0-1.32,.25);gb.box(alu,1.5,.42,.62,0,0,0,{r:.09});gb.cyl(dark,.2,.3,-.45,0,.42,{axis:'z',seg:32,bevel:.03});gb.cyl(['powder',{color:'#2f5f86'}],.19,.42,.1,0,.44,{axis:'z',seg:32,bevel:.04});gb.cyl('steel',.15,.08,.55,0,.34,{axis:'z',seg:6});gb.cyl('steel',.07,.9,.0,.5,-.15,{seg:16});
   const cr=s.part('crank',X0-.55,Y0-1.32,.7);cr.group.userData.keep=true;H.crank=cr.group;cr.cyl('chrome',.09,.26,0,0,-.04,{axis:'z',seg:20});cr.box('chrome',.1,.62,.08,0,.27,.08,{r:.03});cr.cyl(['wood',{color:'#a8713e'}],.075,.34,0,.54,.27,{axis:'z',seg:20,bevel:.03});
   const st=s.part('stand');for(const x of [-2.1,2.05]){for(const z of [-1.25,1.05]){st.tube(yellow,[[X0+x,.2,z],[X0+x,x<0?1.1:1.75,z*.75]],.075);st.cyl(dark,.13,.12,X0+x,.13,z,{axis:'x',seg:24})}st.box(yellow,.16,.14,2.6,X0+x,.3,-.1,{r:.04});st.box(yellow,.2,.16,2,X0+x,x<0?1.08:1.75,-.1,{r:.04})}for(const z of [-1.2,1])st.box(yellow,4.2,.13,.13,X0,.3,z,{r:.04});
   // where you can look in
   H.ports={comp:-.42,burn:.72,turb:1.62};H.portAt={};for(const n in H.ports){const y=H.ports[n],r=n==='comp'?.86:n==='burn'?1.05:1.02,a=1.0,p=[X0+y,Y0-Math.sin(a)*r,Math.cos(a)*r],q=s.part('port'+n,...p,[PI/2+a,0,0]);q.cyl(n==='turb'?hot:'steel',.11,.14,0,.02,0,{seg:6,bevel:.02});q.cyl(dark,.055,.16,0,.03,0,{seg:18});H.portAt[n]=V(X0+y,Y0-Math.sin(a)*(r+.1),Math.cos(a)*(r+.1))}
   // flow
   const fw=E();fw.group.userData.keep=true;H.flow=fw.group;const arrow=(c,pts,r=.045)=>{fw.tube(glow(c,.85),pts.map(p=>[Math.sin(OFF+p[2])*p[0],p[1],Math.cos(OFF+p[2])*p[0]]),r,{soft:true,seg:10,steps:30});};
   for(const a of [-.75,.05,.8])arrow('#59b7ee',[[1.35,-4.2,a],[1.4,-3,a],[1.42,-1.6,a],[1.38,-.6,a],[1.34,.8,a],[1.42,2.4,a]],.05);
   for(const a of [-.45,.5]){arrow('#6fc4f2',[[.72,-4.1,a],[.74,-3,a],[.76,-2.2,a]]);arrow('#a58ae8',[[.76,-2.2,a],[.74,-1.2,a],[.68,.0,a],[.66,.3,a]]);arrow('#ff8a3a',[[.66,.3,a],[.66,1.35,a],[.72,1.9,a]]);arrow('#f0b45c',[[.72,1.9,a],[.82,2.6,a],[.66,3.5,a],[.6,4.4,a]])}
   // probe that rides along the core
   const pr=s.part('probe',0,Y0,1.25);pr.group.userData.keep=true;H.probe=pr.group;pr.cyl(['gloss',{color:'#e02a1c'}],.03,1.25,0,.87,-.15,{seg:14});pr.cyl(['gloss',{color:'#e02a1c'}],.03,.3,0,.24,-.3,{axis:'z',seg:14});pr.ball(['gloss',{color:'#e02a1c'}],.085,0,.24,-.43,{seg:18});const pm=pr.at(0,1.75,-.1);H.pm=live(420,230,(g,w,h,q)=>{g.fillStyle='#0b141b';g.fillRect(0,0,w,h);const b=(y,v,c,n)=>{text(g,n,18,y,34,'#cfe0e8');g.fillStyle='#24333d';g.fillRect(150,y-22,250,44);g.fillStyle=c;g.fillRect(150,y-22,250*clamp(v,0,1),44)};b(66,(q.p||15)/150,'#4fb4f0','Press.');b(160,(q.t||59)/2050,'#ff8a3a','Temp.')},{glow:.5});pm.box(dark,1.2,.7,.06,0,0,0,{r:.04});pm.print(H.pm.m,1.12,.61,0,0,.035);
   /** s runs from 0 at the compressor face to 100 at the turbine exit. */
   H.probeTo=v=>{H.s=v;H.P=along(v,1);H.Tf=along(v,2);const y=v<40?mix(-2.05,.1,v/40):v<62?mix(.1,1.36,(v-40)/22):mix(1.36,2.72,(v-62)/38);H.probe.position.x=X0+y;H.pm.set({p:H.P,t:H.Tf});shade()};
   H.bypassW=w=>{H.by=w;H.br=w/FACTS.core;const m=fw.group.children;shade()};
   // things in the inlet
   const bolt=s.part('looseBolt',X0-3.24,Y0-1.69,.2,[PI/2,0,.35]);bolt.cyl('steel',.1,.09,0,0,0,{seg:6,bevel:.02});bolt.cyl('steel',.05,.36,0,.2,0,{seg:16});bolt.group.userData.keep=true;H.bolt=bolt.group;
   const pt=s.part('pitot',X0-2.95,Y0-.9,1.62,[0,0,0]);pt.group.userData.keep=true;H.pitot=pt.group;pt.tube('chrome',[[.1,0,.0],[-.12,.0,-.14],[-.34,0,-.14]],.035,{seg:12});
   // wash rig
   const ws=s.part('washRig',X0-3.0,0,1.9);ws.group.userData.keep=true;H.wash=ws.group;ws.box(frame,.95,.12,.75,0,.22,0,{r:.04});for(const x of [-.36,.36])for(const z of [-.28,.28])ws.cyl('rubber',.1,.07,x,.1,z,{axis:'x',seg:20});ws.cyl(['plastic',{color:'#e9eff2'}],.32,.85,-.05,.72,0,{seg:44,bevel:.05});plate(ws,'WASH',.42,.18,-.05,.75,.325);ws.cyl(dark,.08,.14,-.05,1.2,0,{seg:20});ws.tube(['rubber',{color:'#22506e'}],[[-.05,1.25,0],[-.05,1.55,0],[-.75,1.8,-.4],[-.8,Y0-.75,-1.1]],.045,{bend:.2,seg:12});ws.tube('steel',[[-.8,Y0-.75,-1.1],[-.8,Y0-.6,-1.3],[-.35,Y0-.6,-1.35]],.04,{seg:12});
   const sy=E();sy.group.userData.keep=true;H.spray=sy.group;for(const a of [-.6,0,.6])sy.lathe(['glass',{color:'#cfeaf7',clear:.22}],[[.02,-3.95],[.3,-2.6]],Math.sin(a+OFF)*.62,0,Math.cos(a+OFF)*.62,{seg:20});
   // the start panel
   const co=s.part('console',2.55,0,3.0,[0,-.16,0]);co.group.userData.keep=true;H.console=co.group;co.box(['powder',{color:'#2c353b'}],3.1,2.2,.3,0,2.76,0,{r:.07});co.box(['powder',{color:'#39444b'}],3.1,.16,1,0,1.2,.35,{r:.05});for(const x of [-1.3,1.3])co.box(frame,.18,1.2,.18,x,.6,.1,{r:.03});co.box(frame,3,.1,.9,0,.06,.15,{r:.03});H.scr=screen(co,2.86,1.96,0,2.77,.155);co.box(['powder',{color:'#39444b'}],3.1,.5,.24,0,1.5,-.02,{r:.04});co.box(['powder',{color:'#22292e'}],3.1,.34,.06,0,1.11,.86,{r:.02});
   const at=(n,x,lab)=>{plate(co,lab,.92,.25,x,1.11,.893,{bg:'#22292e',c:'#fff',k:.8});return s.part(n,2.55+x*Math.cos(.16)+.36*Math.sin(-.16),1.3,3.0+x*Math.sin(.16)+.36*Math.cos(.16),[0,-.16,0])};
   const kn=(n,x,lab,c)=>{const q=at(n,x,lab);q.cyl(dark,.2,.06,0,0,0,{seg:36,bevel:.02});q.cyl('chrome',.07,.16,0,.08,0,{seg:18});const t=q.at(0,.12,0);t.group.userData.keep=true;t.cyl('chrome',.05,.42,0,.18,0,{seg:18});t.ball(['gloss',{color:c}],.085,0,.4,0,{seg:20});return t.group};
   H.sw={starter:kn('swStarter',-1.05,'STARTER','#e9edef'),ign:kn('swIgn',-.05,'IGNITION','#f2c431'),fuel:kn('swFuel',.95,'FUEL','#d8251c')};
   H.flip=(n,on)=>{H.sw[n].rotation.x=on?-.5:.5;shade()};
   // borescope and its monitor
   const mo=s.part('monitor',2.95,5.35,-.25,[.1,-.12,0]);mo.group.userData.keep=true;H.mon=mo.group;mo.box(dark,2.3,1.62,.16,0,0,0,{r:.07});H.view=live(900,620,see,{glow:.6});mo.print(H.view.m,2.12,1.46,0,0,.085);mo.cyl(frame,.07,5.2,0,-2.9,-.18,{seg:18});mo.box(frame,1.6,.1,1.2,0,-5.3,-.2,{r:.04});
   const sc=s.part('scopeTip');sc.group.userData.keep=true;H.scope=sc.group;const tip=(q)=>{q.cyl('chrome',.045,.42,0,0,0,{seg:18,bevel:.01});q.cyl(glow('#fff6d8',.95),.03,.02,0,.215,0,{seg:14});q.cyl(dark,.075,.2,0,-.3,0,{seg:20,bevel:.02});};tip(sc);sc.tube(['rubber',{color:'#17191b'}],[V(0,-.4,0),V(0,-.65,.05),V(.18,-.9,.15),V(.5,-.95,.1)],.045,{soft:true,seg:12});
   const pc=s.part('scopeIn');pc.group.userData.keep=true;H.scopeIn=pc.group;const P=H.portAt.turb,dv=V(0,-Math.sin(1),Math.cos(1));const q=pc.at(P.x,P.y,P.z,[PI+1-PI/2+.0,0,0]);q.group.quaternion.setFromUnitVectors(V(0,1,0),dv.clone().negate());q.cyl(dark,.075,.2,0,-.12,0,{seg:20,bevel:.02});q.cyl('chrome',.045,.3,0,.05,0,{seg:18});const e=P.clone().addScaledVector(dv,.24);pc.tube(['rubber',{color:'#17191b'}],[e,e.clone().addScaledVector(dv,.4).add(V(.25,0,0)),V(P.x+1.3,P.y-.9,1.3),V(3.9,2.6,.9),V(3.75,4.2,.25),V(3.6,4.7,-.1)],.045,{soft:true,seg:12,steps:60});
   /** Turns the core by hand. Degrees. */
   H.turnCore=a=>{H.ang=a;H.hp.rotation.y=-a*PI/180;H.view.set({where:'turb',ang:a});shade()};
   /** What the screen of the engine shows. */
   H.show=o=>{Object.assign(H.q,o);H.scr.set({...H.q});H.fire.visible=!!H.q.fire;shade()};
   H.spin=(dt,a=1,b=1)=>{H.lp.rotation.y-=dt*a;H.hp.rotation.y-=dt*b*1.6;shade()};
   /** A start as it goes on this training engine: s seconds after the fuel is on. hotStart climbs over the limit. */
   H.hot=s=>{H.sec=s;const egt=s<4?mix(120,300,s/4):Math.min(2000,300+(s-4)*145);H.show({n1:4+s*.35,n2:22+s*1.1,egt,oil:18+s*.6,fire:s>=4,msg:egt>=FACTS.limit?'OVER THE LIMIT':'',bad:egt>=FACTS.limit})};
   /** m minutes at idle after full power. */
   H.idle=m=>{H.min=m;H.heat=Math.round(100*Math.exp(-m/2.2));H.show({n1:22,n2:FACTS.n2idle,egt:FACTS.idle+500*Math.exp(-m/1.2),oil:44,fire:true,msg:`${m} MIN AT IDLE`,bad:false})}}

  { // three starts
   const s=station('threeSet',.35,0,0);H.tri=[['startA',-2.95,{n1:22,n2:60,egt:900,oil:44,msg:'60 SECONDS AFTER FUEL ON'}],['startB',0,{n1:9,n2:34,egt:1310,oil:24,msg:'60 SECONDS AFTER FUEL ON'}],['startC',2.95,{n1:12,n2:42,egt:1760,oil:28,msg:'12 SECONDS AFTER FUEL ON',bad:true}]].map(([n,x,q],i)=>{const p=s.part(n,x,1.35,0,[-.12,-x*.05,0]);p.box(['powder',{color:'#2c353b'}],2.75,2.05,.2,0,0,0,{r:.07});const f=screen(p,2.55,1.85,0,0,.105);f.set(q);p.box(frame,1.4,.1,1,0,-1.2,-.1,{r:.03});p.box(frame,.24,.5,.14,0,-1.05,-.12,{r:.03});plate(p,'ABC'[i],.36,.36,-1.05,-1.2,.62,{rot:[-PI/2+.5,0,0]});return f})}

  { // four blades
   const s=station('bladesSet',.3,0,0);const foot=(p,m)=>{p.box(frame,1.35,.2,1.2,0,.1,0,{r:.05});p.plate(m,[[-.36,.2],[-.3,.3,.03],[-.36,.38,.03],[-.24,.48,.03],[-.3,.56,.03],[-.2,.66],[.2,.66],[.3,.56,.03],[.24,.48,.03],[.36,.38,.03],[.3,.3,.03],[.36,.2]],.62,0,0,0,{bevel:.02});p.box(m,.95,.09,.74,0,.69,0,{r:.03})};
    const air=(p,m,h,lead,trail=()=>0)=>p.add(skinOf(64,60,(u,v)=>{const f=u*2*PI,cx=Math.cos(f),c=.86-.12*v;let x=cx*c/2;if(cx<0)x+=lead(v)*Math.pow(-cx,3);else x-=trail(v)*Math.pow(cx,3);const z=Math.sin(f)*.075*(1.15-.55*cx)*(1-.35*v)+.13*(1-Math.pow(cx,2)),w=-.18+.62*v;return[x*Math.cos(w)-z*Math.sin(w),.72+h*v,x*Math.sin(w)+z*Math.cos(w)]}),[m[0],{...m[1],side:T.DoubleSide}]);
    const bump=(v,a,w,d)=>d*Math.exp(-Math.pow((v-a)/w,2)),names=[['bladeA',-3.15],['bladeB',-1.05],['bladeC',1.05],['bladeD',3.15]].map(([n,x],i)=>{const p=s.part(n,x,0,0,[0,.35,0]);plate(p,'ABCD'[i],.36,.36,0,.3,.72,{rot:[-.5,0,0]});return p}),[a,b,c,d]=names,cm=['steel',{color:'#c3ccd2',rough:.26}],tm=['steel',{color:'#b08a62',rough:.4}];
    foot(a,cm);air(a,cm,2.45,v=>bump(v,.74,.05,.085));a.cyl(cm,.0001,.0001,0,2,0);
    foot(b,tm);air(b,tm,1.95,()=>0);const pt=(u,v,h)=>{const f=u*2*PI,cx=Math.cos(f),c=.86-.12*v,x=cx*c/2,z=Math.sin(f)*.075*(1.15-.55*cx)*(1-.35*v)+.13*(1-cx*cx),w=-.18+.62*v;return V(x*Math.cos(w)-z*Math.sin(w),.72+h*v,x*Math.sin(w)+z*Math.cos(w))};b.tube(['paint',{color:'#120805'}],[pt(.004,.55,1.95),pt(.05,.545,1.95),pt(.09,.56,1.95),pt(.13,.55,1.95),pt(.17,.557,1.95)].map(q=>q.add(V(0,0,.006))),.013,{soft:true,seg:8});
    foot(c,tm);air(c,['steel',{color:'#6f5846',rough:.6}],1.95,v=>.07*Math.sin(v*22)*smooth((v-.3)/.2)+bump(v,.72,.13,.2)+bump(v,.45,.05,.08));for(let i=0;i<9;i++){const v=.36+i*.065,q=pt(.36+.02*(i%3),v,1.95);c.ball(['paint',{color:i%2?'#33241a':'#8d7a68',rough:.9}],.024+.01*(i%3),q.x+.03,q.y,q.z,{seg:10,s:3})}
    foot(d,cm);air(d,cm,2.45,v=>.24*Math.max(0,1-Math.abs(v-.2)/.045))}

  { // three chip detectors
   const s=station('chipsSet',.35,0,.3);s.box(['paper',{color:'#eceae2'}],8.3,.02,2.9,0,.0,0,{r:.005});[['plug1',-2.7,'1 FRONT BEARING'],['plug2',0,'2 GEARBOX'],['plug3',2.7,'3 REAR BEARING']].forEach(([n,x,w],i)=>{const p=s.part(n,x,.38,-.1,[0,.5,0]);p.cyl('steel',.36,.34,-.62,0,0,{axis:'x',seg:6,bevel:.04});p.cyl(alu,.42,.08,-.4,0,0,{axis:'x',seg:44});p.cyl(alu,.27,.62,-.06,0,0,{axis:'x',seg:40});for(let j=0;j<6;j++)p.ring(alu,.27,.022,-.3+j*.085,0,0,{axis:'x',thin:5});p.ring('rubber',.29,.04,-.34,0,0,{axis:'x'});p.cyl(dark,.2,.62,.52,0,0,{axis:'x',seg:36,bevel:.05});p.cyl('chrome',.21,.07,.36,0,0,{axis:'x',seg:36});
     if(i===1)p.cyl(['glass',{color:'#6b4a1e',clear:.6}],.215,.36,.62,0,0,{axis:'x',seg:36,bevel:.05});
     if(i===2){const R=Rig.random?Rig.random(5):(()=>{let z=7;return()=>(z=(z*16807)%2147483647)/2147483647})(),L=[];for(let j=0;j<70;j++){const f=R()*2*PI,e=R();L.push([.55+e*.31,Math.cos(f)*(.2+R()*.07),Math.sin(f)*(.2+R()*.07),R()*3,R()*3,R()*3,.6+R()*1.1])}p.many(['chrome',{rough:.2}],new T.BoxGeometry(.13,.012,.035),L);p.cyl(['glass',{color:'#3a2a14',clear:.5}],.21,.34,.65,0,0,{axis:'x',seg:36,bevel:.05})}
     plate(s,w,1.7,.3,x,.2,1.0,{rot:[-.7,0,0],k:.7})})}
 },{scale:1});
 H.group=out;H.attach=rig=>{rig.world.attach(H.scope)};
 H.home=()=>{H.scope.position.set(1.0,1.15,2.0);H.scope.rotation.set(-.5,0,0)};
 H.scene=(name,o={})=>{const tab={three:1,blades:1,chips:1}[name];for(const n in S)S[n].visible=n===(tab?name+'Set':'engine');H.bench.visible=!!tab;H.at=name;
  H.flow.visible=!!o.flow;H.probe.visible=!!o.probe;H.probeTo(o.s??0);H.bypassW(o.by??20);H.bolt.visible=!!o.bolt;H.pitot.visible=true;H.wash.visible=!!o.wash;H.spray.visible=false;H.console.visible=!!o.console;for(const n of ['starter','ign','fuel']){H.sw[n].parent.visible=!!o.console;H.flip(n,!!o.on)}
  H.mon.visible=!!o.scope;H.scope.visible=o.scope==='loose';H.scopeIn.visible=o.scope==='in';H.crank.visible=o.scope==='in'||!!o.crank;H.home();H.hp.rotation.y=0;H.lp.rotation.y=0;H.view.set({where:'',ang:null});if(o.scope==='in')H.turnCore(o.ang??0);H.crank.rotation.z=0;
  H.q={};H.show({n1:0,n2:0,egt:59,oil:0,fire:!!o.fire,msg:'',bad:false});return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 fanCowl:['Fan cowl','The duct around the fan, cut open.'],coreCase:['Compressor case','It holds the still vanes.'],turbineCase:['Turbine case','It carries the heat.'],fan:['Fan','It moves most of the air.'],lpShaft:['Inner shaft','It joins the fan and the rear turbines.'],hpShaft:['Outer shaft','It joins the compressor and the first turbine.'],compressor:['Compressor','Row after row, it squeezes the air.'],stator:['Stator vanes','They stand still and straighten the air.'],stator2:['Turbine vanes','They stand still and aim the gas.'],burner:['Burner','Fuel burns here without a stop.'],fuelNozzle:['Fuel nozzles','They spray the fuel.'],nozzleVanes:['Turbine inlet vanes','The first metal behind the burner.'],hpTurbine:['First turbine','It turns the compressor.'],lpTurbine:['Rear turbines','They turn the fan.'],exhaust:['Exhaust cone','The gas leaves here.'],frontBearing:['Front bearing','It carries the front of the shaft.'],rearBearing:['Rear bearing','It carries the shaft in the hot end.'],gearbox:['Accessory gearbox','The core drives the pumps and the generator through it.'],crank:['Hand crank','It turns the core slowly through the gearbox.'],stand:['Engine stand','It holds the engine.'],
 portcomp:['Compressor port','A plugged hole for a borescope.'],portburn:['Burner port','A plugged hole for a borescope.'],portturb:['Turbine port','A plugged hole for a borescope.'],probe:['Probe','It shows pressure and temperature.'],looseBolt:['Loose bolt','It does not belong here.'],pitot:['Inlet probe','It is bolted to the inlet and measures the air.'],washRig:['Wash rig','A tank of cleaner with a spray nozzle.'],console:['Start panel','Screen and switches.'],swStarter:['Starter','It turns the core with air.'],swIgn:['Ignition','It makes the spark.'],swFuel:['Fuel lever','It opens or cuts the fuel.'],monitor:['Monitor','It shows what the tip of the borescope sees.'],scopeTip:['Borescope','A camera and a light on a thin cable.'],scopeIn:['Borescope','A camera and a light on a thin cable.'],
 startA:['Screen A','Read N2 and EGT.'],startB:['Screen B','Read N2 and EGT.'],startC:['Screen C','Read N2 and EGT.'],bladeA:['Blade A','A compressor blade. Look at its front edge.'],bladeB:['Blade B','A turbine blade. Look at its rear edge.'],bladeC:['Blade C','A turbine blade. Look at its front edge.'],bladeD:['Blade D','A compressor blade. Look near its root.'],plug1:['Plug 1, front bearing','A magnet from the oil line of the front bearing.'],plug2:['Plug 2, gearbox','A magnet from the oil line of the gearbox.'],plug3:['Plug 3, rear bearing','A magnet from the oil line of the rear bearing.']});
})();
