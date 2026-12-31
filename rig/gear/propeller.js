/* The propeller bay: a metal propeller on a small engine, a cut-open constant speed hub with a governor that works, and the tools that check a blade. For the lesson "Pitch, track and nicks".
   Rig.Gear.propeller() gives back {group, scene(name,how)} and the moving pieces. Load rig/gear/kit.js first.

     engine   the propeller on a four-cylinder engine on its stand, on the floor. how: spinner, bent, block, pro, angle
     station  the same propeller lying on the bench with a tape along one blade
     ramps    one turn at two stations, rolled out flat into two ramps
     types    three propeller hubs on the bench
     gov      the cutaway: governor on the left, hub and piston on the right. H.gov({rpm,set,beta}) moves all of it
     damage   four blade pieces on the bench
     dress    a piece of leading edge, much larger than life. H.dress(length)
     balance  the propeller on a knife-edge stand. H.weights(n)
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of this training propeller. The real ones stand in the manual of the propeller. R: hub center to tip in inches. pitch: inches forward in one turn. */
const FACTS={R:37,pitch:54,rpm:2400,edge:.12,face:.06,radius:.375,nick:.1,track:.0625,out:.09375,feather:85};
const angleAt=r=>Math.atan(FACTS.pitch/(2*PI*r))*180/PI,around=r=>2*PI*r,advance=(r,b)=>2*PI*r*Math.tan(b*PI/180);
/** The bottom of a dressed nick is part of a circle: its radius from length and depth. */
const roundOf=(w,d=FACTS.nick)=>(w*w/4+d*d)/(2*d);
/** How fast the training engine turns in the dive at this blade angle. */
const diveRpm=b=>2640-60*(b-20);
Rig.Propeller={FACTS,angleAt,around,advance,roundOf,diveRpm};

const alu=['aluminum',{color:'#c3cad0',rough:.3}],pol=['steel',{color:'#cdd4da',rough:.2}],dark=['steel',{color:'#59636b',rough:.42}],skinM=['aluminum',{color:'#98a2aa',rough:.46}],frame=['powder',{color:'#36546b'}],black=['powder',{color:'#1c2126'}],cast=['castIron',{color:'#7b858c',rough:.5}],red=['gloss',{color:'#d8251c'}],white=['paint',{color:'#c9cdcc'}],wood=['wood',{color:'#b98a55'}],OIL=(a=.8)=>['glass',{color:'#e79a1c',clear:a,glow:'#a85f08'}],LOW=(a=.7)=>['glass',{color:'#7b4a18',clear:a,glow:'#2c1804'}],two=m=>[m[0],{...m[1],side:T.DoubleSide}];
const shade=()=>Rig.current?.rig.shade();
const plate=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*260),Math.round(h*260),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.45);l.forEach((t,i)=>{let px=s*(o.k||.62)*(i&&o.sub?.8:1);g.font=`800 ${px}px Inter,Arial,sans-serif`;px*=Math.min(1,W*.92/g.measureText(t).width);text(g,t,W/2,s*(i+.75),px,o.c||'#16212b',{a:'center',w:i&&o.sub?600:800})})}),w,h,x,y,z,o.rot);
const ringOut=(ri,ro,a,b)=>[[ri,a],[ri,b],[ro,b],[ro,a]];
/** A shell around y with a window toward +z. */
const shell=(k,m,pts,half=1.1)=>{k.lathe(m,pts.concat([pts[0]]),0,0,0,{from:half,arc:2*PI-2*half,seg:64});for(const a of [half,-half])k.add(form.section(pts,a),two(m)).castShadow=false};

/* ---------- the blade ---------- */
const table=(L,r)=>{for(let i=1;i<L.length;i++)if(r<=L[i][0]){const a=L[i-1],b=L[i];return mix(a[1],b[1],smooth((r-a[0])/(b[0]-a[0])))}return L.at(-1)[1]};
const CH=[[0,4.6],[8,5],[20,6.1],[30,5.4],[37,4.1]],TH=[[0,2.2],[8,1.5],[15,.92],[25,.58],[37,.3]];
const naca=x=>(2.969*Math.sqrt(x)-1.26*x-3.516*x*x+2.843*x*x*x-1.036*x*x*x*x);
/** One ring of the blade: r in inches from the hub center, f once around from the leading edge over the curved side. Leading edge at -x, curved side at +z. */
const ring=(r,f,o)=>{const R=FACTS.R,cut=2.6,e=r>R-cut?Math.sqrt(Math.max(.0004,1-Math.pow((r-R+cut)/cut,2))):1,c=table(CH,r)*e,t=table(TH,r)*Math.max(.25,e),x0=(o.nick?o.nick(r):0)/c;let xi=(1-Math.cos(f))/2,n=naca(xi);if(xi<.3)xi=x0+xi*(.3-x0)/.3;
 let x=(xi-.4)*c,z=Math.sin(f)>=0?t*n:-.09*t*n;const [ra,rb,w,h]=o.round?[5.5,10.5,3.3,3.3]:[2.5,9,4.7,2.1],k=smooth((r-ra)/(rb-ra));x=mix(-Math.cos(f)*w/2,x,k);z=mix(Math.sin(f)*h/2,z-t*.35*(1-k),k);
 const b=(o.flat?0:angleAt(Math.max(r,9))+(o.turn||0))*PI/180,X=x*Math.cos(b)+z*Math.sin(b),Z=-x*Math.sin(b)+z*Math.cos(b);return[X,r,Z+(o.bend?o.bend(r):0)]};
/** at(i): where the rows lie along the blade, from 0 to 1. side: 1 only the curved side, -1 only the flat side. */
const blade=(k,m,s,r0,r1,o={})=>{const nr=o.nr||46,at=o.at||(v=>v),geo=skinOf(nr,o.nf||36,(u,v)=>ring(mix(r0,r1,at(u)),v*2*PI,o).map(q=>q*s),o.side?(u,v)=>o.side>0?v<.5:v>.5:null,true),g=k.add(geo,m);return g};
/** The flat end of a cut blade. */
const end=(k,m,s,r,o={},up=1)=>{const p=[],ix=[],n=40;for(let i=0;i<n;i++)p.push(...ring(r,i/n*2*PI,o).map(q=>q*s));let c=[0,0,0];for(let i=0;i<n;i++)for(let j=0;j<3;j++)c[j]+=p[i*3+j]/n;p.push(...c);for(let i=0;i<n;i++)up>0?ix.push(n,i,(i+1)%n):ix.push(n,(i+1)%n,i);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return k.add(g,two(m))};
/** A blade in its paint: bright in front, flat black toward the pilot, a white band at the tip. */
const painted=(k,s,o={})=>{const R=FACTS.R;blade(k,skinM,s,2.4,R-4,{...o,side:1});blade(k,black,s,2.4,R-4,{...o,side:-1});blade(k,white,s,R-4,R,{...o,nr:18})};
/** The one-piece propeller, its shaft along z, blades up and down. */
const prop=(k,s,o={})=>{const b1=k.at(),b2=k.at(0,0,0,[0,0,PI]);painted(b1,s,{bend:o.bend});painted(b2,s,{bend:o.bend2||o.bend});k.cyl(pol,3.4*s,3.7*s,0,0,0,{axis:'z',seg:56,bevel:.25*s});if(!o.plain){k.cyl(alu,3.1*s,.35*s,0,0,2*s,{axis:'z',seg:48,bevel:.05*s});for(let i=0;i<6;i++){const a=i/6*2*PI+.52;k.cyl(dark,.42*s,.35*s,Math.cos(a)*2.35*s,Math.sin(a)*2.35*s,2.35*s,{axis:'z',seg:6,bevel:.04*s})}k.cyl(dark,.9*s,.1*s,0,0,2.2*s,{axis:'z',seg:32})}return[b1,b2]};

G.propeller=()=>{
 const S={},H={S,q:{rpm:2400,set:2400,beta:24}},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;H.bench=B.group;const station=stations(part,S);

  { // the engine on its stand, on the floor. One inch is .1
   const X=1.2,Y=4.6,U=.1,s=part('prpEngineSet');s.group.userData.keep=true;S.engine=s.group;H.hub=[X,Y,0];
   // propeller
   const p=s.part('prpProp',X,Y,0);p.group.userData.keep=true;H.prop=p.group;
   const good=p.at();good.group.userData.keep=true;H.good=good.group;prop(good,U);
   const off=p.at();off.group.userData.keep=true;H.off=off.group;const lean=r=>-1.0*Math.pow(clamp((r-6)/31,0,1),2);prop(off,U,{bend:()=>0,bend2:lean});
   const hit=p.at();hit.group.userData.keep=true;H.hit=hit.group;const curl=a=>r=>-a*Math.pow(clamp((r-22)/15,0,1),2);prop(hit,U,{bend:curl(5.5),bend2:curl(3.4)});
   const sp=p.part('prpSpinner');sp.group.userData.keep=true;H.spinner=sp.group;sp.lathe(['gloss',{color:'#e9edef'}],[[0,1.28,.1],[.2,1.1,.3],[.5,.55,.5],[.62,-.02,.1],[.62,-.2]],0,0,.02,{axis:'z',seg:64});sp.cyl(alu,.63,.04,0,0,-.2,{axis:'z',seg:64});for(const a of [.5,PI-.5,PI+.5,-.5])sp.cyl(dark,.022,.02,Math.cos(a)*.625,Math.sin(a)*.625,-.08,{axis:'x',seg:10});
   // engine. Shaft along z, front at +z
   const fl=s.part('prpFlange',X,Y,-.29);fl.group.userData.keep=true;H.flange=fl.group;fl.cyl(pol,.3,.1,0,0,0,{axis:'z',seg:48,bevel:.015});fl.cyl(pol,.13,.5,0,0,-.25,{axis:'z',seg:32});
   const c=s.part('prpCase',X,Y,0);c.group.userData.keep=true;H.case=c.group;c.lathe(cast,[[0,-.5],[.24,-.5,.04],[.34,-.75,.1],[.42,-1.05,.05],[.42,-1.2],[0,-1.2]],0,0,0,{axis:'z',seg:48});c.box(cast,.86,.92,1.9,0,-.02,-2.05,{r:.12});c.box(cast,.74,.32,1.5,0,-.6,-2.05,{r:.1});for(const z of [-1.25,-1.72,-2.38,-2.85])c.box(cast,.1,1.0,.08,0,.0,z,{r:.03});for(let i=0;i<5;i++)c.cyl(dark,.035,.06,0,.47,-1.25-i*.4,{seg:6});c.cyl('chrome',.045,.35,.34,.5,-2.8,{seg:16});c.cyl(['gloss',{color:'#e0b31c'}],.075,.07,.34,.7,-2.8,{seg:20});
   // the crankshaft inside
   const cr=s.part('prpCrank',X,Y,0);cr.group.userData.keep=true;H.crank=cr.group;cr.cyl(pol,.12,.75,0,0,-.85,{axis:'z',seg:28});[[-1.4,1],[-1.8,-1],[-2.25,-1],[-2.65,1]].forEach(([z,d])=>{cr.cyl(pol,.095,.2,0,.2*d,z,{axis:'z',seg:24});for(const e of [-.12,.12])cr.box(pol,.3,.62,.06,0,.06*d,z+e,{r:.05})});for(const z of [-1.6,-2.03,-2.45])cr.cyl(pol,.12,.18,0,0,z,{axis:'z',seg:28});cr.cyl(['steel',{color:'#b8a06a',rough:.4}],.3,.08,0,0,-2.95,{axis:'z',seg:40});const teeth=[];for(let i=0;i<30;i++)teeth.push([Math.cos(i/30*2*PI)*.31,Math.sin(i/30*2*PI)*.31,-2.95,0,0,i/30*2*PI]);cr.many(['steel',{color:'#b8a06a',rough:.4}],form.box(.05,.034,.08,.008),teeth);
   // cylinders
   const plugs=[],cy=s.part('prpCylinders',X,Y,0);for(const [d,z] of [[1,-1.42],[-1,-1.7],[1,-2.4],[-1,-2.68]]){const q=cy.at(d*.42,0,z,[0,0,-d*PI/2]);q.cyl(dark,.24,.8,0,.4,0,{seg:40});for(let i=0;i<9;i++)q.cyl(['steel',{color:'#7b858c',rough:.5}],.34,.022,0,.1+i*.065,0,{seg:44,bevel:.005});for(let i=0;i<5;i++)q.box(alu,.68,.026,.62,0,.72+i*.065,0,{r:.01});q.box(['powder',{color:'#7d2b22'}],.5,.14,.52,0,1.08,0,{r:.06});cy.tube(dark,[[d*1.16,-.24,z],[d*1.16,-.55,z],[d*.95,-.8,z],[d*.95,-.8,-2.9]],.075,{bend:.16,seg:14});plugs.push([d*1.17,.34,z,d])}
   const pl=s.part('prpPlugs',X,Y,0);pl.group.userData.keep=true;H.plugs=pl.group;for(const [x,y,z] of plugs){pl.cyl('steel',.06,.1,x,y+.02,z,{seg:6,bevel:.01});pl.cyl(['plastic',{color:'#e8e6de'}],.035,.2,x,y+.16,z,{seg:16})}
   const ld=s.part('prpLeads',X,Y,0);ld.group.userData.keep=true;for(const [x,y,z,d] of plugs)ld.wire(['rubber',{color:'#3a4046'}],[[x,y+.27,z],[x-d*.12,y+.45,z-.08],[d*.42,.68,z-.2],[d*.28,.62,-3.1],[.0+d*.12,.42,-3.42]],.028,{seg:8});
   // two magnetos and the wire that shuts them down
   const mg=s.part('prpMags',X,Y,0);mg.box(cast,.95,.85,.18,0,.0,-3.06,{r:.05});for(const x of [-.26,.26]){mg.cyl(dark,.17,.42,x,.12,-3.3,{axis:'z',seg:36,bevel:.03});mg.box(['plastic',{color:'#22282d'}],.34,.3,.2,x,.14,-3.58,{r:.06})}
   const lw=s.part('prpWire',X,Y,0);lw.group.userData.keep=true;H.loose=lw.group;lw.wire(['plastic',{color:'#e2b521'}],[[1.62,-1.25,-3.25],[1.2,-1.0,-3.4],[.9,-.55,-3.5],[.83,-.12,-3.46],[.76,.02,-3.38]],.03,{seg:10});lw.ring('brass',.055,.018,.74,.09,-3.36,{axis:'x',seg:24});lw.cyl('brass',.035,.1,.755,.03,-3.37,{seg:12});
   const st=s.part('prpStud',X+.44,Y+.12,-3.32);st.cyl('brass',.03,.16,.04,0,0,{axis:'x',seg:14});st.cyl('brass',.055,.04,.02,0,0,{axis:'x',seg:6});
   // stand
   const sd=s.part('prpStand',X,0,0);for(const x of [-.7,.7]){sd.box(frame,.16,.16,3.3,x,.28,-2.4,{r:.03});sd.box(frame,.16,3.7,.16,x,2.1,-3.75,{r:.03});sd.tube(frame,[[x,.35,-1.2],[x,2.9,-3.7]],.06);sd.tube(dark,[[x,3.75,-3.7],[x*.62,Y-.45,-2.9]],.05);sd.tube(dark,[[x,3.9,-3.7],[x*.62,Y+.3,-2.95]],.05);for(const z of [-1,-3.8])sd.cyl('rubber',.16,.12,x,.17,z,{axis:'x',seg:28})}sd.box(frame,1.6,.16,.16,0,3.85,-3.75,{r:.03});sd.box(frame,1.5,.14,.14,0,.3,-1.05,{r:.03});
   const ch=s.part('prpChock',X+.7,.1,-.72);ch.plate(['gloss',{color:'#e2b521'}],[[-.2,0],[.2,0],[.02,.26]],.36,0,0,0,{axis:null,rot:[0,PI/2,0],bevel:.02});
   // the switch and the battery beside the engine
   const pn=s.part('prpSwitch',X+1.9,3.1,-2.75,[0,.95,0]);pn.box(frame,.1,3,.1,0,-1.5,-.1,{r:.02});pn.box(['powder',{color:'#2c353b'}],1.05,.85,.14,0,0,0,{r:.04});pn.print(Rig.print(500,400,(g,w,h)=>{g.fillStyle='#1f272d';g.fillRect(0,0,w,h);text(g,'MAGNETOS',w/2,42,42,'#fff',{a:'center'});[['OFF',-150],['R',-108],['L',-72],['BOTH',-34]].forEach(([t,a])=>{const f=a*PI/180;text(g,t,w/2+Math.cos(f)*145,h*.62+Math.sin(f)*125,34,t==='OFF'?'#ff8a7d':'#cfe0e8',{a:'center'})})}),.98,.78,0,0,.075);const kn=pn.at(0,-.09,.09);kn.cyl('chrome',.13,.05,0,0,0,{axis:'z',seg:36});kn.cyl(dark,.09,.05,0,0,.03,{axis:'z',seg:30});kn.box(['paint',{color:'#f4f6f6'}],.075,.018,.01,-.04,.024,.058,{r:.003,rot:[0,0,-.52]});kn.box(['paint',{color:'#0b0d0f'}],.02,.075,.01,.02,-.01,.058,{r:.003});
   const bt=s.part('prpBattery',X+1.55,.52,-2.1);bt.box(['plastic',{color:'#20262b'}],.75,.7,1.0,0,0,0,{r:.05});bt.box(['plastic',{color:'#30383e'}],.78,.1,1.03,0,.37,0,{r:.03});for(const z of [-.3,.3]){bt.cyl('lead',.06,.12,0,.47,z,{seg:18})}plate(bt,'24 V',.5,.24,.382,0,0,{rot:[0,PI/2,0]});bt.wire(['rubber',{color:'#b3201c'}],[[0,.52,-.3],[-.2,.8,-.5],[-.7,1.2,-.9],[-1.1,2.6,-.95],[-1.2,3.4,-.9]],.045,{seg:10});
   // the danger circle
   const ar=s.part('prpArc',X,Y,0);ar.group.userData.keep=true;H.arc=ar.group;const dm=new T.MeshBasicMaterial({color:'#ff3b2e',transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false});const ds=ar.add(new T.CircleGeometry(3.75,96),dm,0,0,.05);ds.castShadow=false;ds.userData.ghost=true;ar.ring(red,3.75,.025,0,0,.05,{axis:'z',seg:120});
   // track block. It stands in front of the lower tip and touches it
   const bk=s.part('prpBlock',X,0,0);bk.group.userData.keep=true;H.block=bk.group;const zb=.0;H.zTip=zb;bk.box(wood,.75,1.24,.5,0,.62,.55,{r:.02});bk.box(alu,.3,.04,.52,0,1.26,.42,{r:.01});bk.cyl(red,.02,.3,0,1.02,.2,{axis:'z',seg:14});
   const fe=s.part('prpFeeler',X,1.02,.02);fe.group.userData.keep=true;H.feeler=fe.group;fe.box(['brass',{color:'#e6c257'}],.34,.16,.05,.05,0,0,{r:.004});
   // protractor
   const pr=s.part('prpProtractor');pr.group.userData.keep=true;pr.group.rotation.order='XYZ';H.pro=pr.group;pr.plate(alu,[[0,-.42,.02],[.98,-.42,.12],[.98,.42,.12],[0,.42,.02]],.06,0,0,0,{bevel:.012,holes:[[.52,0,.36]]});pr.box(pol,.05,.92,.13,.0,0,0,{r:.008});pr.tube(dark,[[.7,-.42,0],[.7,-.62,0],[.25,-.62,0],[.25,-.42,0]],.035,{bend:.1,seg:12});
   pr.lathe(pol,[[.36,-.035],[.36,.045],[.41,.045,.01],[.41,-.035,.01],[.36,-.035]],.52,0,0,{axis:'z',seg:72});
   for(const d of [1,-1])pr.plate(red,[[-.03,.03],[.03,.03],[0,-.035]],.012,.52,.385,d*.05,{bevel:.002});
   const di=pr.at(.52,0,0);di.group.userData.keep=true;H.disc=di.group;for(const d of [1,-1]){const face=Rig.print(520,520,(g,w,h)=>{g.save();g.translate(w/2,h/2);g.fillStyle='#dfe5e8';g.beginPath();g.arc(0,0,w/2,0,7);g.fill();g.strokeStyle='#16212b';for(let i=0;i<120;i++){const a=i/120*2*PI,l=i%10?i%5?14:22:34;g.lineWidth=i%10?2.5:5;g.beginPath();g.moveTo(Math.cos(a)*(w/2-8),Math.sin(a)*(w/2-8));g.lineTo(Math.cos(a)*(w/2-8-l),Math.sin(a)*(w/2-8-l));g.stroke()}for(let i=0;i<12;i++){const a=i/12*2*PI-PI/2,v=(i<=6?i:12-i)*30;text(g,String(v>90?180-v:v),Math.cos(a)*(w/2-66),Math.sin(a)*(w/2-66),34,'#16212b',{a:'center'})}g.restore()});const q=di.add(new T.CircleGeometry(.35,64),face,0,0,d*.034,[0,d>0?0:PI,0]);q.castShadow=false}
   for(const d of [1,-1]){di.box(dark,.36,.1,.03,0,0,d*.045,{r:.012});di.box(['glass',{color:'#b9e04a',clear:.75,glow:'#5d7d12'}],.27,.055,.02,0,0,d*.06,{r:.01});for(const x of [-.05,.05])di.box(['paint',{color:'#101418'}],.007,.06,.01,x,0,d*.07,{r:.001})}
   const bu=di.at();bu.group.userData.keep=true;H.bubble=bu.group;for(const d of [1,-1]){const q=bu.ball(['paint',{color:'#fbffe8',rough:.15}],.026,0,.006,d*.068,{seg:16});q.scale.set(1.35,.8,.35)}
   /** lean: how far the frame leans, in degrees. disc: what the disc is turned to. The bubble shows the difference. */
   H.level=(disc,lean)=>{H.disc.rotation.z=-disc*PI/180;H.bubble.position.x=clamp((lean-disc)*.018,-.1,.1);H.read=disc;shade()};
   const hubSpot=[X,Y+.02,.235],b=angleAt(30)*PI/180,bladeSpot=[X+3.0,Y,-.075];H.spots={hub:[X+.02,Y,.62],blade:[X+3,Y+.05,-.4],cowl:[X,Y+.75,-1.9],plug:[X+1.25,Y-.5,-1.5]};
   H.proHome=()=>{H.pro.position.set(X+1.75,Y-1.45,.8);H.pro.rotation.set(0,.75,0);H.level(0,0)};
   H.proHub=()=>{H.pro.position.set(...hubSpot);H.pro.rotation.set(0,-PI/2,0)};
   H.proBlade=t=>{H.pro.position.set(mix(hubSpot[0]+1.2,bladeSpot[0],t),mix(hubSpot[1],bladeSpot[1],t)+Math.sin(t*PI)*.9,mix(1.1,bladeSpot[2],t));H.pro.rotation.set(b*t,mix(-PI/2,PI/2,t),0)};
   /** Turn the propeller, in degrees. */
   H.spin=a=>{H.prop.rotation.z=a*PI/180;H.deg=a;shade()};
  }

  { // the propeller on the bench, with a tape
   const SC=.155,s=station('stationSet',.55,0,0),p=s.part('prpFlat',0,.55,-.35,[-PI/2,0,PI/2]);p.group.rotation.set(-PI/2,0,-PI/2,'XYZ');
   const q=p.at();q.group.rotation.set(0,0,0);prop(q,SC);for(const x of [-3.6,3.6]){s.box(wood,.42,.36,1.5,x,.18,-.35,{r:.03});s.box(['foam',{color:'#39444b'}],.42,.07,1.5,x,.38,-.35,{r:.02})}s.cyl(wood,.46,.24,0,.12,-.35,{seg:40});
   const L=FACTS.R*SC,tp=s.part('prpTape',L/2,.03,1.0);tp.box(['paint',{color:'#f2c431'}],L+.3,.02,.42,0,0,0,{r:.004});tp.print(Rig.print(2048,150,(g,w,h)=>{g.fillStyle='#f2c431';g.fillRect(0,0,w,h);for(let i=0;i<=37;i++){const x=w-12-i/37*(w-24);g.fillStyle='#16212b';g.fillRect(x-1.5,0,3,i%5?34:62);if(i%5===0)text(g,String(i),x,104,54,i?'#16212b':'#b3201c',{a:i?'center':'right'})}}),L,.4,0,.013,0,[-PI/2,0,0]);
   const m=s.part('prpMarker',L,0,0);m.group.userData.keep=true;m.box(dark,.3,.05,.5,0,.06,1.05,{r:.015});m.box(dark,.06,1.0,.06,0,.55,1.2,{r:.015});m.box(dark,.05,.05,1.6,0,1.03,.42,{r:.012});m.lathe(red,[[0,.0],[.055,.2],[.055,.42],[0,.42]],0,.62,-.3,{seg:20});m.box(['gloss',{color:'#e02a1c'}],.018,.012,.42,0,.09,1.0,{r:.003});
   /** v: inches in from the tip. */
   H.mark=v=>{m.group.position.x=(FACTS.R-v)*SC;H.sta=FACTS.R-v;shade()};
  }

  { // one turn rolled out flat
   const C=.022,s=station('rampsSet',0,0,.2),tri=(w,h)=>form.plate([[0,0],[w,0],[w,h]],.62,{bevel:.004}),A=[-.75,12],Z=[1.45,36];
   const unit=(n,x,r,c)=>{const w=around(r)*C,p=s.part(n,x,0,0),wd=p.at();wd.group.userData.keep=true;wd.add(tri(w,1),['wood',{color:c}],0,0,0);plate(s,['STATION '+r,Math.round(around(r))+' in. around'],1.55,.46,x+w/2,.2,.85,{sub:true,k:.8,rot:[-.45,0,0]});
     const sec=p.at();sec.group.userData.keep=true;const pts=[];for(let i=0;i<=26;i++){const f=i/26*PI,xi=(1-Math.cos(f))/2;pts.push([(xi-.5)*1.15,naca(xi)*.15])}pts.push([.3,-.012],[-.45,-.012]);sec.add(form.plate(pts.map(q=>[-q[0],q[1]]),.8,{bevel:.012}),pol,0,.02,0);return{wd:wd.group,sec:sec.group,w}};
   const a=unit('prpRampIn',A[0],A[1],'#a4794c'),z=unit('prpRampTip',Z[0],Z[1],'#c39a66');
   const put=(q,b)=>{const h=q.w*Math.tan(b*PI/180);q.wd.scale.y=h;q.sec.position.set(q.w*.55,h*.55,0);q.sec.rotation.z=b*PI/180};put(a,angleAt(12));
   const h=FACTS.pitch*C,ln=s.part('prpLevel');for(const x of [-1.05,6.05]){ln.cyl(dark,.035,h+.5,x,(h+.5)/2,-.42,{seg:14});ln.cyl(dark,.14,.04,x,.02,-.42,{seg:24})}ln.cyl(red,.018,7.1,2.5,h,-.42,{axis:'x',seg:12});ln.cyl(red,.018,7.1,2.5,h,.36,{axis:'x',seg:12});for(const x of [-1.05,6.05])ln.box(dark,.05,.05,.8,x,h,-.03,{r:.01});
   /** The blade angle at station 36. */
   H.ramp=b=>{put(z,b);H.adv=advance(36,b);H.tipB=b;shade()};
  }

  { // three hubs
   const s=station('typesSet',.7,0,0),c=.145,post=(p)=>{p.box(frame,1.5,.12,1.2,0,.06,0,{r:.04});p.box(frame,.24,2.1,.2,0,1.1,-.55,{r:.03});p.cyl(dark,.2,.5,0,2.15,-.4,{axis:'z',seg:30})},stub=(p,round,m)=>{for(const d of [0,1]){const b=p.at(0,2.15,0,[0,0,d*PI]);blade(b,m||skinM,c,round?3:2.4,11.5,{round,nr:30});end(b,alu,c,11.5,{round})}};
   const a=s.part('prpTypeA',-2.75,0,0);post(a);stub(a);a.cyl(pol,3.4*c,3.7*c,0,2.15,0,{axis:'z',seg:56,bevel:.03});for(let i=0;i<6;i++){const f=i/6*2*PI+.52;a.cyl(dark,.42*c,.4*c,Math.cos(f)*2.35*c,2.15+Math.sin(f)*2.35*c,2.0*c,{axis:'z',seg:6})}a.cyl(dark,.9*c,.05,0,2.15,1.87*c,{axis:'z',seg:30});
   const b=s.part('prpTypeB',.35,0,0);post(b);stub(b,true);b.cyl(dark,.42,.62,0,2.15,0,{axis:'z',seg:48,bevel:.05});b.cyl(pol,.17,.1,0,2.15,.35,{axis:'z',seg:6});for(const d of [-1,1]){b.cyl(dark,.33,.5,0,2.15+d*.52,0,{seg:44,bevel:.04});b.sleeve(['steel',{color:'#8d979e',rough:.35}],.37,.17,.05,0,2.15+d*.68,0,{seg:44});for(const x of [-1,1]){b.box(['steel',{color:'#8d979e',rough:.35}],.1,.17,.24,x*.41,2.15+d*.68,0,{r:.02});b.cyl('steel',.035,.42,x*.42,2.15+d*.68,0,{axis:'z',seg:12});b.cyl('steel',.06,.06,x*.42,2.15+d*.68,.19,{axis:'z',seg:6})}}
   const e=s.part('prpTypeC',3.45,0,0);post(e);stub(e,true);e.cyl(alu,.5,.72,0,2.15,0,{axis:'z',seg:52,bevel:.08});for(const d of [-1,1]){e.cyl(alu,.36,.55,0,2.15+d*.5,0,{seg:44,bevel:.05});const cw=e.at(0,2.15+d*.72,0);cw.sleeve(dark,.31,.15,.06,0,0,0,{seg:40});cw.box(dark,.42,.13,.1,-d*.42,0,.16,{r:.02,rot:[0,d*.35,0]});cw.box(dark,.24,.27,.2,-d*.62,0,.24,{r:.04})}
   e.cyl(['steel',{color:'#aeb6bd',rough:.25}],.36,.95,0,2.15,.8,{axis:'z',seg:52,bevel:.09});e.cyl(dark,.38,.07,0,2.15,.4,{axis:'z',seg:52});e.cyl('steel',.08,.1,0,2.15,1.3,{axis:'z',seg:6});
   const gv=e.at(1.25,0,.1);gv.box(frame,.9,.1,.9,0,.05,0,{r:.03});gv.box(cast,.62,.2,.55,0,.2,0,{r:.04});gv.cyl(cast,.27,.6,0,.55,0,{seg:44,bevel:.04});gv.cyl(['gloss',{color:'#2b6a9b'}],.24,.42,0,1.02,0,{seg:44,bevel:.08});gv.cyl(dark,.1,.1,0,1.27,0,{seg:28});gv.box(pol,.5,.05,.1,.2,1.33,0,{r:.02});gv.cyl(dark,.05,.09,.4,1.38,0,{seg:14});gv.tube(['rubber',{color:'#23292e'}],[[-.28,.5,-.1],[-.55,.5,-.35],[-.65,1.4,-.5],[-1.1,2.15,-.55]],.05,{soft:true,seg:12});
   [['A',-2.75],['B',.35],['C',3.45]].forEach(([t,x])=>plate(s,t,.42,.42,x,.32,1.0,{rot:[-.45,0,0]}));
  }

  { // governor and hub, cut open
   const s=station('govSet',-.15,0,-.3),gx=-.1,hx=3.0,hy=2.6,py=1.7,bd=s.part('prpBoard');bd.box(['powder',{color:'#dfe3e4'}],7.6,5.0,.1,2.15,2.62,-1.0,{r:.05});for(const x of [-1.2,5.5])bd.box(frame,.18,.12,1.7,x,.06,-.6,{r:.03});
   // engine oil: pan, pump, drain
   const tk=s.part('prpSump',gx-.55,.42,0);tk.box(['steel',{color:'#6d7880',rough:.45}],2.0,.09,.9,0,-.32,0,{r:.03});for(const x of [-.98,.98])tk.box(['steel',{color:'#6d7880',rough:.45}],.06,.6,.9,x,-.05,0,{r:.02});tk.box(['steel',{color:'#6d7880',rough:.45}],2,.6,.06,0,-.05,-.43,{r:.02});tk.box(LOW(.85),1.9,.36,.84,0,-.12,0,{r:.02});plate(tk,'ENGINE OIL',1.1,.2,0,-.12,.46,{k:.8});
   const pump=s.part('prpPump',gx-1.0,1.95,0);pump.box(cast,.62,1.06,.3,0,0,-.22,{r:.08});for(const e of [[0,.53,.62,.1],[0,-.53,.62,.1]])pump.box(cast,e[2],e[3],.5,e[0],e[1],0,{r:.03});for(const x of [-.31,.31])pump.box(cast,.08,.96,.5,x,0,0,{r:.03});const tooth=[];for(let i=0;i<11;i++){const a=i/11*2*PI,w=2*PI/11;for(const [f,r] of [[-.3,.17],[-.16,.245],[.16,.245],[.3,.17]])tooth.push([Math.cos(a+f*w)*r,Math.sin(a+f*w)*r])}H.gears=[1,-1].map(d=>{const q=pump.at(0,d*.21,.06,[0,0,d<0?PI/11:0]);q.group.userData.keep=true;q.plate(pol,tooth,.3,0,0,0,{bevel:.012,holes:[[0,0,.06]]});q.cyl(dark,.06,.36,0,0,0,{axis:'z',seg:18});return q.group});pump.box(OIL(.5),.54,.9,.2,0,0,-.04,{r:.02});
   s.tube(LOW(.9),[[gx-1.0,.45,0],[gx-1.0,1.42,0]],.075,{seg:16});s.tube(OIL(.9),[[gx-1.0,2.48,0],[gx-1.0,2.66,0],[gx-.62,2.66,0],[gx-.62,2.1,0],[gx-.15,2.1,0]],.065,{bend:.1,seg:16});s.tube(LOW(.9),[[gx,1.05,0],[gx,.5,0]],.09,{seg:16});
   // the body with its bore
   const bo=s.part('prpGovBody',gx,0,0);shell(bo,cast,ringOut(.18,.48,1.0,2.52),1.0);shell(bo,cast,ringOut(.12,.56,2.52,2.6),.9);shell(bo,cast,ringOut(.12,.56,.94,1.02),.9);for(const x of [-.36,.36])bo.cyl(dark,.035,1.5,x,3.3,-.36,{seg:14});bo.box(cast,1.0,.1,.62,0,4.05,-.16,{r:.03});
   const col=m=>{const q=bo.at();q.group.userData.keep=true;q.cyl(m,.165,1,0,.5,0,{seg:30,bevel:0});return q.group},hi=col(OIL(.75)),lo=col(LOW(.8));
   const vl=s.part('prpValve',gx,0,0);vl.group.userData.keep=true;vl.cyl(pol,.055,2.3,0,1.82,0,{seg:22});vl.cyl(['steel',{color:'#dfe6ea',rough:.16}],.178,.2,0,py,0,{seg:36,bevel:.012});vl.cyl(['steel',{color:'#dfe6ea',rough:.16}],.178,.18,0,2.4,0,{seg:36,bevel:.012});vl.cyl(pol,.21,.05,0,2.975,0,{seg:36,bevel:.012});
   const hd=s.part('prpWeights',gx,0,0);hd.group.userData.keep=true;hd.cyl(['steel',{color:'#8a959c',rough:.35}],.62,.07,0,2.68,0,{seg:52,bevel:.02});const fw=[1,-1].map(d=>{for(const z of [-.09,.09])hd.box(dark,.12,.26,.05,d*.44,2.83,z,{r:.015});const q=hd.at(d*.44,2.9,0);q.group.userData.keep=true;q.cyl('brass',.035,.26,0,0,0,{axis:'z',seg:14});q.box('brass',.07,.52,.1,0,.24,0,{r:.015});q.box('brass',.31,.06,.1,-d*.15,0,0,{r:.015});q.box('brass',.2,.24,.26,d*.03,.5,0,{r:.05});return q.group});
   const sg=s.part('prpSpring',gx,0,0);sg.group.userData.keep=true;const co=sg.at();co.group.userData.keep=true;co.helix('steel',.105,1/7,7,.021,0,0,0,{seg:8});const cap=sg.at();cap.group.userData.keep=true;cap.cyl(dark,.17,.07,0,0,0,{seg:30});cap.cyl('steel',.07,.62,0,.33,0,{seg:20});for(let i=0;i<9;i++)cap.ring('steel',.07,.012,0,.1+i*.06,0,{thin:5,seg:24});
   const lv=s.part('prpLever',gx,4.2,-.05);lv.group.userData.keep=true;lv.cyl(dark,.2,.12,0,0,0,{seg:36,bevel:.02});lv.box(pol,.75,.05,.13,.34,.04,0,{r:.02});lv.cyl(['gloss',{color:'#2b6a9b'}],.075,.16,.68,.12,0,{seg:22,bevel:.03});
   // the oil line to the hub
   const P=[[gx+.17,py,0],[1.15,py,0],[1.15,hy,0],[3.75,hy,0]];s.sleeve(pol,.13,.1,.03,gx+.5,py,0,{axis:'x',seg:26});const line=s.at();line.group.userData.keep=true;const lm=line.tube(OIL(.62),[P[0],P[1],P[2],[1.9,hy,0]],.085,{bend:.22,seg:18});H.lineM=lm;
   const L=P.map(q=>V(...q)),seg=[0];for(let i=1;i<L.length;i++)seg.push(seg[i-1]+L[i].distanceTo(L[i-1]));const ar=s.at();ar.group.userData.keep=true;const cones=[];for(let i=0;i<8;i++){const q=ar.at();q.group.userData.keep=true;q.lathe(['paint',{color:'#fff6dd'}],[[0,.13],[.075,-.06],[0,-.06]],0,0,.1,{seg:14});cones.push(q.group)}
   H.flow=(d,t=0)=>{H.dir=d;const tot=2.9;cones.forEach((c,i)=>{c.visible=!!d;if(!d)return;const at=((i+t*d)%8+8)%8/8*tot;let n=1;while(n<seg.length-1&&at>seg[n])n++;const a=L[n-1],b=L[n],u=(at-seg[n-1])/(seg[n]-seg[n-1]);c.position.lerpVectors(a,b,u);c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize().multiplyScalar(d))});shade()};
   // hub, dome, piston
   const hb=s.part('prpHubShell',hx,hy,0,[0,0,-PI/2]);shell(hb,alu,[[.52,-.62],[.62,-.5],[.62,.6],[.12,.66],[.12,.76],[.74,.76],[.74,-.55],[.6,-.72],[.52,-.72]],1.2);shell(hb,alu,ringOut(.1,.26,-1.25,-.62),1.0);
   const dm=s.part('prpDome',hx,hy,0,[0,0,-PI/2]);shell(dm,['steel',{color:'#aeb6bd',rough:.25}],[[.57,.78],[.57,2.16],[0.001,2.2],[0.001,2.3],[.6,2.28,.08],[.65,2.18,.05],[.65,.78]],1.2);
   const pi=s.part('prpPiston',0,hy,0);pi.group.userData.keep=true;pi.cyl(['steel',{color:'#e3e9ec',rough:.16}],.56,.2,0,0,0,{axis:'x',seg:56,bevel:.02});pi.ring('rubber',.555,.022,0,0,0,{axis:'x',seg:56});pi.cyl(pol,.075,.92,-.5,0,0,{axis:'x',seg:22});pi.box(pol,.1,.62,.13,-.92,0,0,{r:.03});for(const d of [1,-1])pi.cyl(pol,.05,.42,-.92,-d*.22,d*.18,{axis:'z',seg:16});
   const ch=s.at(hx+.79,hy,0);ch.group.userData.keep=true;ch.cyl(OIL(.72),.545,1,.5,0,0,{axis:'x',seg:48,bevel:0});const fs=s.part('prpFeatherSpring',0,hy,0);fs.group.userData.keep=true;fs.helix('steel',.36,1/6,6,.036,0,0,0,{seg:10,axis:'-x'});
   const lk=[1,-1].map(d=>{const q=s.at();q.group.userData.keep=true;q.box(['steel',{color:'#e0a83a',rough:.35}],1,.12,.07,0,0,0,{r:.02});return q.group});
   const e=.45,bl=[0,1].map(i=>{const h=s.part(i?'prpBladeLow':'prpBladeUp',hx,hy,0),t=h.at(0,0,0,[i*PI,0,0]),r=t.at();r.group.userData.keep=true;const w=r.at(0,0,0,[0,PI/2-angleAt(19)*PI/180,0]);blade(w,skinM,.12,3.5,19,{round:true,nr:36});end(w,alu,.12,19,{round:true});r.cyl(dark,.24,.12,0,.34,0,{seg:36,bevel:.02});r.cyl(['steel',{color:'#8d979e',rough:.35}],.27,.2,0,.66,0,{seg:40,bevel:.03});const arm=r.at(0,0,0,[0,-50*PI/180,0]);arm.box(dark,.14,.12,e+.06,0,.27,-e/2,{r:.03});arm.cyl('brass',.055,.26,0,.2,-e,{seg:18});
     r.sleeve(dark,.29,.16,.07,0,.95,0,{seg:40});r.box(dark,.4,.13,.12,-.42,.95,0,{r:.03});r.box(['powder',{color:'#a8342a'}],.24,.3,.3,-.64,.95,0,{r:.05});return r.group});
   H.beta=b=>{H.q.beta=b;const a=(b-50)*PI/180,x=-e*Math.sin(a),z=e*Math.cos(a);for(const g of bl)g.rotation.y=b*PI/180;H.pin=x;return x};
   // the pin stands at 50 degrees of blade angle straight behind the blade, so the crank arm is turned against the blade by that much
   H.gov=o=>{Object.assign(H.q,o);const q=H.q,w=clamp((q.rpm-q.set)/200,-1,1),th=w*.4,lift=.3*Math.sin(th);H.w=w;vl.group.position.y=lift;fw.forEach((g,i)=>g.rotation.z=(i?1:-1)*th);
     hi.position.y=py+.1+lift;hi.scale.y=2.31-(py+.1)+0;lo.position.y=1.02;lo.scale.y=Math.max(.05,py-.1+lift-1.02);
     const cp=3.86-.3*(clamp((q.set-1900)/900,0,1)),bot=3.0+lift;co.group.position.y=bot;co.group.scale.y=Math.max(.2,cp-.035-bot);cap.group.position.y=cp;lv.group.rotation.y=-1.0+1.6*clamp((q.set-1900)/900,0,1);
     const x=H.beta(q.beta),pz=e*Math.cos((q.beta-50)*PI/180),L2=.45,dz=pz-.36,xr=hx+x+Math.sqrt(L2*L2-dz*dz),pp=xr+.92;pi.group.position.x=pp;ch.group.scale.x=Math.max(.02,pp-.1-hx-.79);fs.group.position.x=hx+2.18;fs.group.scale.x=Math.max(.1,hx+2.18-pp-.1);
     lk.forEach((g,i)=>{const d=i?1:-1;g.position.set((hx+x+xr)/2,hy-d*.2,d*(pz+.36)/2);g.rotation.y=-Math.atan2(d*(.36-pz),xr-hx-x);g.scale.x=.5});
     H.flow(Math.abs(w)<.06?0:w<0?1:-1,H.ft||0);shade()};
   const oilM=[OIL(.62),LOW(.8)].map(m=>Rig.skin(...m)),wet=[lm,...hi.children,...ch.group.children];/** Pressure on or gone: the oil goes dark. */
   H.oil=on=>{for(const m of wet)m.material=oilM[on?0:1];shade()};
   /** The pump gears and the governor head turn. */
   H.run=(dt)=>{H.ft=(H.ft||0)+dt*2.4;H.gears[0].rotation.z-=dt*3;H.gears[1].rotation.z+=dt*3;H.flow(H.dir,H.ft);};
   H.arms=bl;
  }

  { // four blade pieces
   const s=station('damageSet',.7,0,0),c=.2,foot=(n,x,t)=>{const p=s.part(n,x,0,0);p.box(frame,1.35,.2,1.2,0,.1,0,{r:.05});p.box(dark,1.25,.2,.5,0,.3,0,{r:.04});plate(s,t,1.62,.5,x,.26,1.12,{sub:true,rot:[-.5,0,0],k:.74});return p.at(.0,.36,0,[0,-.35,0])},go=(q,r0,r1,o)=>{const b=q.at(0,-r0*c,0);blade(b,skinM,c,r0,r1,{flat:true,nr:110,nf:48,...o});end(b,alu,c,r1,{flat:true,...o});return b};
   const vee=(r,d,w)=>q=>{const u=Math.abs(q-r)/w;return u>1?0:d*(1-u)*(1+.18*Math.sin(q*41))};
   go(foot('prpBitA',-3.1,['A  leading edge','0.08 in. deep']),19,30,{nick:vee(25.4,.13,.17)});
   const b=go(foot('prpBitB',-.95,['B  curved side','dye bleeds back']),13,24,{}),ln=[];for(let i=0;i<=16;i++){const f=.5+i/16*1.35,q=ring(19.2+.1*Math.sin(i*2.1)+.04*Math.sin(i*5),f,{flat:true});ln.push([q[0]*c,q[1]*c,q[2]*c+.004])}
   b.tube(['paint',{color:'#c3122e'}],ln,.013,{soft:true,seg:8,steps:60});for(const i of [3,7,8,12])b.ball(['paint',{color:'#d8455c'}],.03,...ln[i],{seg:12}).scale.set(1.5,.8,.3);
   go(foot('prpBitC',1.2,['C  tip','bent back']),26,37,{bend:r=>-3.6*Math.pow(clamp((r-29)/8,0,1),2)});
   go(foot('prpBitD',3.35,['D  leading edge','0.30 in. deep']),19,30,{nick:vee(25,.62,.5)});
  }

  { // a piece of leading edge, twenty times larger
   const c=2.0,LEN=3,s=station('dressSet',1.35,0,0),v=s.part('prpVise');v.box(cast,5.2,.3,2.3,0,.15,0,{r:.07});for(const z of [-1,1]){v.box(cast,5.0,1.15,.42,0,.75,z*.86,{r:.08});v.box(['plastic',{color:'#b7683a'}],5.0,.75,.2,0,1.0,z*.53,{r:.03})}
   const e=s.part('prpEdge');let m=null;const H0=1.55,DEEP=.65;
   const geo=(d)=>skinOf(150,40,(u,w)=>{const x=(u-.5)*LEN,k=d(x),f=(w-.5)*PI,y=(1-Math.cos(f));let h=-y*DEEP;const t=.2*Math.pow(clamp(y,0,1),.5);h=h<-.45?h:mix(-k,-.45,-h/.45);return[x*c,H0+h*c+.9,Math.sign(f)*t*c*(f>0?1:.7)]},null,true);
   const mk=d=>{const g=geo(d);if(!m){m=e.add(g,two(pol));m.userData.keep=true}else{m.geometry.dispose();m.geometry=g}};
   for(const d of [-1,1]){const P=[];for(let i=0;i<=30;i++){const f=(i/30-.5)*PI,y=1-Math.cos(f);P.push(new T.Vector2(Math.sign(f)*.2*Math.sqrt(y)*c*(f>0?1:.7),H0+.9-y*DEEP*c))}e.add(new T.ShapeGeometry(new T.Shape(P)).rotateY(-PI/2),two(alu),d*LEN*c/2,0,0)}
   const N=FACTS.nick,raw=x=>{const u=Math.abs(x)/.075;return u>1?0:N*(1-u*.92)*(1+.12*Math.sin(x*160))};
   /** len: how long the smooth hollow is, in inches. */
   H.dress=len=>{H.len=len;const R=roundOf(Math.max(len,.2)),h=len/2;H.rad=len<.21?0:R;mk(x=>{const a=len>.2&&Math.abs(x)<h?Math.sqrt(R*R-x*x)-(R-N):0;return Math.max(raw(x)*(len>.2?.999:1),a)*1.0});shade()};
   H.top=H0+.9;const gg=s.part('prpGauge',0,0,0);gg.group.userData.keep=true;H.gauge=gg.group;gg.cyl(['brass',{color:'#e6c257'}],.375*c,.12,0,.375*c,0,{axis:'z',seg:72,bevel:.015});gg.box('brass',.26,.95,.1,0,1.1,0,{r:.04});plate(gg,'3/8 R',.62,.26,0,.42,.066,{bg:'#e6c257',k:.8});
   /** t 0: beside the work. 1: in the hollow. */
   H.gaugeAt=t=>{gg.group.position.set(mix(2.2,0,smooth(t)),H.top-N*c*t+(1-t)*.5,0);shade()};
   H.file=s.part('prpFile',-1.9,2.95,.0,[0,.0,.12]);H.file.group.userData.keep=true;H.file=H.file.group;const fk=Rig.kit(H.file);fk.box(['steel',{color:'#6f7a82',rough:.5}],2.1,.09,.3,0,0,0,{r:.04});for(let i=0;i<34;i++)fk.box(dark,.012,.1,.27,-.95+i*.056,0,0,{r:.002,rot:[0,.4,0]});fk.cyl(wood,.12,.8,-1.4,0,0,{axis:'x',seg:26,bevel:.05});
   const cl=s.part('prpCloth',0,2.6,0);cl.group.userData.keep=true;H.cloth=cl.group;cl.tube(['paper',{color:'#7c3a2c'}],[[-.42,.12,0],[-.2,.03,0],[0,0,0],[.2,.03,0],[.42,.12,0]],.1,{soft:true,seg:14});
  }

  { // the balance stand
   const c=.13,s=station('balanceSet',.75,0,-.2),h=2.35,st=s.part('prpKnife');st.box(cast,2.0,.18,2.5,0,.09,0,{r:.05});for(const z of [-.85,.85]){st.box(cast,.55,h-.45,.18,0,(h-.45)/2+.15,z,{r:.05});st.plate(pol,[[-.55,0],[.55,0],[.55,.17],[.0,.2],[-.55,.17]],.05,0,h-.32,z,{bevel:.004});st.box(cast,1.2,.14,.2,0,h-.35,z,{r:.03})}for(const x of [-.75,.75])for(const z of [-1,1])st.cyl('brass',.12,.1,x,.0,z,{seg:24});
   const p=s.part('prpBalanced',0,h+.0,0);p.group.userData.keep=true;H.bal=p.group;const q=p.at(0,0,0,[0,0,-PI/2]);prop(q,c,{plain:true});p.cyl(pol,.12,2.2,0,0,0,{axis:'z',seg:36});p.cyl(alu,.33,.12,0,0,.3,{axis:'z',seg:40});
   const rg=p.part('prpWeightsRing');rg.cyl(alu,.62,.05,0,0,.27,{axis:'z',seg:56});for(let i=0;i<12;i++){const a=i/12*2*PI;rg.cyl(dark,.03,.03,Math.cos(a)*.53,Math.sin(a)*.53,.3,{axis:'z',seg:12})}
   const ws=[];for(let i=0;i<7;i++){const w=p.at(-.53,0,.32+i*.035);w.group.userData.keep=true;w.cyl('brass',.105,.028,0,0,0,{axis:'z',seg:30,bevel:.005});ws.push(w.group)}const sc=p.at(-.53,0,.34);sc.cyl(dark,.055,.06,0,0,.0,{axis:'z',seg:6});
   const lv=s.part('prpWire2');for(const x of [-4.3,4.3]){lv.cyl(dark,.03,h+.35,x,(h+.35)/2,-.75,{seg:12});lv.cyl(dark,.16,.05,x,.02,-.75,{seg:26})}lv.cyl(red,.012,8.6,0,h,-.75,{axis:'x',seg:10});
   /** n: small washers on the light side. Four make it level. */
   H.tilt=a=>{H.bal.rotation.z=a*PI/180;shade()};H.weights=(n,still)=>{H.n=n;ws.forEach((w,i)=>w.visible=i<n);sc.group.position.z=.335+n*.035;if(!still)H.tilt((n-4)*2.7)};
  }
 },{scale:1});
 H.group=out;H.attach=rig=>{rig.world.attach(H.pro)};
 H.scene=(name,o={})=>{const eng=name==='engine';for(const n in S)S[n].visible=eng?n==='engine':n===name+'Set';H.bench.visible=!eng;H.at=name;
  H.pro.visible=eng&&!!o.pro;H.spinner.visible=o.spinner!==false;H.good.visible=!o.bent&&!o.track;H.off.visible=!!o.track;H.hit.visible=!!o.bent;H.arc.visible=false;H.block.visible=!!o.track;H.feeler.visible=false;H.case.visible=true;H.flange.rotation.set(0,0,0);H.plugs.visible=!o.track&&!o.pro;H.spin(o.angle??0);H.proHome();
  H.loose.position.set(H.hub[0]-(o.loose?0:.26),H.hub[1]+(o.loose?0:.03),o.loose?0:.04);H.oil(true);
  H.ft=0;H.gov({rpm:2400,set:2400,beta:24,...(o.gov||{})});H.lineM.visible=true;H.mark(o.mark??0);H.ramp(o.ramp??36);H.dress(o.len??.2);H.gauge.visible=!!o.gauge;H.gaugeAt(0);H.file.visible=false;H.cloth.visible=false;H.weights(o.n??0);shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 prpProp:['Propeller','One piece of aluminum alloy, 74 inches across.'],prpSpinner:['Spinner','It covers the hub and guides the air.'],prpFlange:['Propeller flange','The front end of the crankshaft.'],prpCase:['Crankcase','It holds the crankshaft.'],prpCrank:['Crankshaft','The propeller is bolted to it.'],prpCylinders:['Cylinders','Two on each side.'],prpPlugs:['Spark plugs','One of the two in each cylinder.'],prpLeads:['Spark plug leads','They carry the spark.'],prpMags:['Magnetos','They make the spark.'],prpWire:['Wire at the magneto','It runs to the switch.'],prpStud:['Terminal','A brass stud on the magneto.'],prpStand:['Engine stand','It holds the engine.'],prpChock:['Chock','It keeps the wheels still.'],prpSwitch:['Magneto switch','Off, right, left, both.'],prpBattery:['Battery','It feeds the starter.'],prpArc:['Propeller arc','Where the blades go.'],prpBlock:['Track block','A heavy block with a pin.'],prpFeeler:['1/16 inch gauge','A piece of brass of known thickness.'],prpProtractor:['Propeller protractor','It measures an angle with a bubble.'],
 prpFlat:['Propeller','It lies on soft blocks.'],prpTape:['Tape','It starts at the tip.'],prpMarker:['Pointer','It slides along the blade.'],prpRampIn:['Ramp at station 12','One turn, rolled out flat.'],prpRampTip:['Ramp at station 36','One turn, rolled out flat.'],prpLevel:['Red line','The height of the first ramp.'],
 prpTypeA:['Propeller A','Look at how the blades meet the hub.'],prpTypeB:['Propeller B','Look at how the blades meet the hub.'],prpTypeC:['Propeller C','Look at how the blades meet the hub.'],
 prpBoard:['Board','It carries the cutaway.'],prpSump:['Engine oil','The governor takes its oil from here.'],prpPump:['Gear pump','Two gears that raise the oil pressure.'],prpGovBody:['Governor body','It is cut open.'],prpValve:['Pilot valve','It slides up and down in its bore.'],prpWeights:['Flyweights','They spin with the engine.'],prpSpring:['Speeder spring','It pushes down on the pilot valve.'],prpLever:['Governor lever','The pilot’s propeller control moves it.'],prpHubShell:['Hub','It holds the blade roots.'],prpDome:['Cylinder','The piston slides in it.'],prpPiston:['Piston','It is joined to the blades by links.'],prpFeatherSpring:['Feathering spring','It pushes the piston back.'],prpBladeUp:['Blade','It can turn in the hub.'],prpBladeLow:['Lower blade','It can turn in the hub.'],
 prpBitA:['Piece A','Look at the leading edge.'],prpBitB:['Piece B','Look at the curved side.'],prpBitC:['Piece C','Look at the tip.'],prpBitD:['Piece D','Look at the leading edge.'],prpVise:['Vise with soft jaws','It holds without marks.'],prpEdge:['Leading edge','Drawn much larger than life.'],prpGauge:['Radius gauge','A disc with a radius of 3/8 inch.'],prpFile:['Fine-cut file','It takes off a little metal.'],prpCloth:['Crocus cloth','A very fine polishing cloth.'],
 prpKnife:['Knife-edge stand','Two hard, level edges.'],prpBalanced:['Propeller','It can roll freely.'],prpWeightsRing:['Balance ring','Holes for small weights.'],prpWire2:['Level line','It shows what level is.']});
})();
