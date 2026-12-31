/* The sheet metal bay: a see-through fuselage with a piece of wing, alloy sheets, damaged skins, a crack, trimmed holes, a rivet joint, a skin panel under repair, three patches cut open, a bend study, a brake and the papers. For the lesson "Patch the skin".
   Rig.Gear['sheet-metal']() gives back {group, scene(name,how)} and one setter for each thing that moves. Load rig/gear/kit.js first.

     fuse     fuselage with skin, stringers, longerons and frames, and a piece of wing with spars and ribs
     sheets   four stamped sheets and a board that explains the stamp        damage   three damaged skins
     crack    a skin with a crack, and a drill to carry                      outline  three ways to trim one hole
     rivet    two sheets and a rivet, cut open. rivet(d) in inches
     patch    the skin panel under repair. count(n), width(w), work(part,t)
     flush    three patched holes, cut open                                  grain    a blank to turn, and two bent strips
     blank    a flat blank and the angle it makes. blank(L) in inches        brake    a small brake. bend(leaf,part) in degrees
     papers   a page of the logbook and a repair form

   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of the training airplane, in inches. */
const F={t:.032,d:.125,per:4.9,lap:.75,w:3,h:2,edge:.25,row:.5,r:.125,ba:.219,sb:.157,back:3};
Rig.Sheet={F};
const CLEAN={dirt:[0,0,0,0]},alu=['aluminum',{color:'#cdd5da',rough:.36,...CLEAN}],alu2=['aluminum',{color:'#aab5bc',rough:.42,...CLEAN}],face=['aluminum',{color:'#e6ebed',rough:.5,...CLEAN}],green=['paint',{color:'#93a03f',rough:.6,...CLEAN}],green2=['paint',{color:'#59661f',rough:.6,...CLEAN}],prime=['paint',{color:'#7f9aa6',rough:.6,...CLEAN}],steel=['steel',{color:'#c3cbd1',rough:.26}],dark=['steel',{color:'#515b63',rough:.42}],cast=['powder',{color:'#5f7480'}],blue=['powder',{color:'#2f6d92'}],frame=['powder',{color:'#3a454d'}],copper=['copper',{color:'#c8794a'}],hole=['paint',{color:'#0c1013'}],red=['gloss',{color:'#d8322a'}],sky=['gloss',{color:'#2f8fd0'}],grip=['rubber',{color:'#23292e'}],ghost=(a=.3,c='#bcd0dc')=>['glass',{color:c,clear:a,side:T.DoubleSide}];
const shade=()=>Rig.current?.rig.shade();
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.66),o.c||'#16212b',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const tag=(k,t,x,y,z)=>{k.cyl(['paint',{color:'#eef0ec'}],.24,.05,x,y,z,{axis:'z',seg:36});k.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#eef0ec';g.fillRect(0,0,w,h);text(g,t,w/2,h/2+6,120,'#16212b',{a:'center',w:800})}),.32,.32,x,y,z+.027)};
const rect=(w,h,r=0,x=0,y=0)=>[[x-w/2,y-h/2,r],[x+w/2,y-h/2,r],[x+w/2,y+h/2,r],[x-w/2,y+h/2,r]];
/** An arrow. It starts at a and ends at b. */
const arrow=(k,m,a,b,r=.06)=>{const p=V(...a),q=V(...b),d=q.clone().sub(p),L=d.length(),e=d.x||d.z?new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())):new T.Euler(d.y<0?PI:0,0,0),rot=[e.x,e.y,e.z],h=r*4.2,c=p.clone().addScaledVector(d,(L-h)/2/L),t=p.clone().addScaledVector(d,(L-h/2)/L);k.cyl(m,r,L-h,c.x,c.y,c.z,{rot,seg:16});k.cyl(m,r*2.4,h,t.x,t.y,t.z,{rot,r2:.004,seg:24})};
/** A strip bent up by a degrees. Its flat leg runs to -x, the middle of the bend is at 0,0. t thickness, r inside radius. */
const bent=(t,r,a,l1,l2,w)=>{const p=[],A=a*PI/180,n=18,c=Math.cos(A),s=Math.sin(A),R=r+t;p.push([-l1,-R],[0,-R]);for(let i=1;i<=n;i++){const f=A*i/n;p.push([Math.sin(f)*R,-Math.cos(f)*R])}p.push([s*R+c*l2,-c*R+s*l2],[s*r+c*l2,-c*r+s*l2]);for(let i=n;i>=0;i--){const f=A*i/n;p.push([Math.sin(f)*r,-Math.cos(f)*r])}p.push([-l1,-r]);const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(q[0],q[1]))),{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);return g};
const swap=(m,g)=>{m.geometry.dispose();m.geometry=g};
/** A universal head. It stands on y = 0. d is the shank. */
const head=d=>[[0,.43*d],[.52*d,.43*d,.2*d],[.88*d,.25*d,.18*d],[d,.04*d,.04*d],[d,0],[0,0]];
const headGeo=(d=.125)=>Rig.form.lathe(head(d),{seg:20}).clone().rotateX(PI/2);
/** The torn hole. All three trimmed skins and the damaged one start from it. */
const TEAR=[[-.62,-.12],[-.4,-.2],[-.34,-.42],[-.1,-.3],[.12,-.46],[.24,-.2],[.52,-.26],[.44,-.02],[.66,.1],[.36,.2],[.3,.42],[.06,.28],[-.16,.46],[-.28,.2],[-.56,.22],[-.44,.02]];
/** Flaps of torn metal around a hole. */
const flaps=(k,x,y,z,s=1)=>{TEAR.forEach((p,i)=>{if(i%2)return;const q=TEAR[(i+1)%TEAR.length],a=Math.atan2((p[1]+q[1])/2,(p[0]+q[0])/2),L=Math.hypot(q[0]-p[0],q[1]-p[1])*s;k.box(alu2,.2*s,L*.8,.025,x+(p[0]+q[0])/2*s*.9,y+(p[1]+q[1])/2*s*.9,z-.07,{r:.008,rot:[0,.9*(i%4?1:-.6),a]})})};
/** The 56 places of the rivets of the patch, two rows around a hole of 3 by 2 inches. The first 12 are the ones above the hole. */
const SPOTS=(()=>{const a=[],b=[];for(let r=0;r<2;r++)for(const x of [-.25,.25,-.75,.75,-1.25,1.25])a.push([x,1.25+r*.5]);for(let j=0;j<8;j++)for(let i=0;i<10;i++){const x=-2.25+i*.5,y=-1.75+j*.5;if(Math.abs(x)<1.5&&Math.abs(y)<1)continue;if(Math.abs(x)<1.5&&y>1)continue;b.push([x,y])}return a.concat(b)})();
Rig.Sheet.SPOTS=SPOTS;
/** Rivets above the hole, for any number: two rows. */
const ROWS=n=>{const p=[],a=Math.ceil(n/2),b=n-a,put=(m,y)=>{const s=Math.min(.5,m>1?3.4/(m-1):0);for(let i=0;i<m;i++)p.push([(i-(m-1)/2)*s,y])};put(a,1.25);put(b,1.75);return p};

G['sheet-metal']=()=>{
 const S={},H={S,d:.0625,n:4,w:3.6,L:1.8,leaf:0},mk={},out=Rig.gear((k,part)=>{
  const B=bench(part);B.group.userData.keep=true;const station=stations(part,S);
  const own=(p,name,...a)=>{const q=p.part(name,...a);q.group.userData.keep=true;return q};

  { /* ---------- fuselage and wing ---------- */
   const s=station('fuseSet',.6,0,-.5),Y=2.75,R=1.72,X=-1.25,L=5.6;
   for(const x of [X-1.9,X+1.9]){const c=s.part('shmStand');c.plate(frame,[[-1.5,0,.05],[1.5,0,.05],[1.25,1.05],...Array.from({length:13},(_,i)=>{const f=(-40-i*100/12)*PI/180;return[Math.cos(f)*(R+.08),Y+Math.sin(f)*(R+.08)]}),[-1.25,1.05]],.22,x,0,0,{bevel:.02,rot:[0,PI/2,0]})}
   const sk=s.part('shmSkinA',X,Y,0);sk.add(new T.CylinderGeometry(R,R,L,72,1,true),ghost(.2),0,0,0,[0,0,PI/2]);
   // one strip of the skin is not see-through, so it reads as metal
   sk.add(new T.CylinderGeometry(R+.012,R+.012,L,24,1,true,PI*1.6,PI*.3),['aluminum',{color:'#cdd5da',rough:.34,side:T.DoubleSide,...CLEAN}],0,0,0,[0,0,PI/2]);
   const fr=s.part('shmFrameA');for(let i=0;i<5;i++){const x=X-2.6+i*1.3;fr.sleeve(prime,R-.03,.05,.2,x,Y,0,{axis:'x',seg:72,bevel:.005});fr.sleeve(prime,R-.21,.16,.03,x+.06,Y,0,{axis:'x',seg:72,bevel:.004})}
   const st=s.part('shmStringerA'),lo=s.part('shmLongeronA');for(let i=0;i<20;i++){const a=(i+.5)/20*2*PI,big=i%5===2,m=(big?lo:st).at(X,Y+Math.cos(a)*(R-.03),Math.sin(a)*(R-.03),[a,0,0]);if(big){m.box(green2,L,.05,.32,0,-.03,0,{r:.01});m.box(green2,L,.3,.06,0,-.17,-.13,{r:.01});m.box(green2,L,.3,.06,0,-.17,.13,{r:.01})}else{m.box(green,L,.02,.11,0,-.01,0,{r:.004});m.box(green,L,.1,.02,0,-.06,.045,{r:.004})}}
   {const a=own(s,'shmLoad');H.load=a.group;arrow(a,red,[X+L/2-.25,Y+R+1.25,0],[X+L/2-.25,Y+R+.12,0],.08)}
   {const a=own(s,'shmPull');H.pull=a.group;for(const z of [-.62,.62]){arrow(a,red,[X-.25,Y+R+.18,z],[X-1.5,Y+R+.18,z]);arrow(a,red,[X+.25,Y+R+.18,z],[X+1.5,Y+R+.18,z])}for(const z of [1.1]){arrow(a,sky,[X-1.5,Y-R+.1,z+.35],[X-.2,Y-R+.1,z+.35]);arrow(a,sky,[X+1.5,Y-R+.1,z+.35],[X+.2,Y-R+.1,z+.35])}}
   // a piece of wing: span along x, leading edge to the front
   const w=s.part('shmWing',3.55,1.75,.1),af=t=>{const p=[];for(let i=0;i<=16;i++){const u=i/16;p.push([1.35-2.7*u,.36*(1.9*Math.sqrt(u)*(1-u)+.55*u*(1-u))])}for(let i=15;i>0;i--){const u=i/16;p.push([1.35-2.7*u,-.17*(1.9*Math.sqrt(u)*(1-u))])}return p.map(q=>[q[0]*t,q[1]*t])};
   const rb=w.part('shmRibA');for(let i=0;i<4;i++)rb.plate(prime,af(.97),.04,-1.05+i*.7,0,0,{bevel:.004,rot:[0,-PI/2,0],holes:[[.35,.1,.12],[-.25,.1,.1]]});
   const sp=w.part('shmSparA');for(const [z,h] of [[.72,.5],[-.45,.42]]){sp.box(green2,2.7,h,.05,.1,.12,z,{r:.008});for(const q of [1,-1])sp.box(green2,2.7,.05,.2,.1,.12+q*(h/2-.02),z,{r:.01});sp.plate(steel,[[-.2,-.13,.05],[.2,-.13,.05],[.2,.13,.05],[-.2,.13,.05]],.12,-1.36,.12,z,{holes:[[-.08,0,.06]],bevel:.01})}
   const ws=w.part('shmWingSkin'),P=af(1);P.push(P[0]);ws.add(skinOf(1,32,(u,v)=>{const q=P[Math.round(v*32)];return[-1.15+2.3*u,q[1],q[0]]}),ghost(.24));
   for(const x of [-.8,.9]){w.box(frame,.12,1.5,.12,x,-.88,-.1,{r:.02});w.box(frame,.16,.1,2.2,x,-1.68,-.1,{r:.02});w.box(frame,.14,.1,1.7,x,-.2,-.1,{r:.02})}
  }

  { /* ---------- four sheets and the stamp board ---------- */
   const s=station('sheetsSet',.6,0,0),D=[['A','2024-T3','ALCLAD .025'],['B','2024-T3','ALCLAD .032'],['C','2024-O','ALCLAD .032'],['D','7075-T6','ALCLAD .032']];
   s.box(frame,9.4,.14,.7,0,.07,.75,{r:.03});s.box(frame,9.4,.12,.12,0,1.15,.18,{r:.03});for(const x of [-4.6,4.6])s.box(frame,.12,1.2,.5,x,.6,.4,{r:.03});
   D.forEach(([n,a,b],i)=>{const p=s.part('shmSheet'+n,-3.45+i*2.3,.15,.62,[-.2,0,0]);p.box(alu,2.05,2.5,.04,0,1.25,0,{r:.01});p.print(Rig.print(615,750,(g,w,h)=>{g.fillStyle='#cfd6da';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(90,105,115,.25)');g.fillStyle=q;g.fillRect(0,0,w,h);for(let r=0;r<3;r++){text(g,a,w/2,100+r*245,112,'#26418f',{a:'center',w:800});text(g,b,w/2,190+r*245,74,'#26418f',{a:'center',w:700})}}),2.02,2.46,0,1.25,.022);tag(p,n,-.82,2.72,0)});
   const c=s.part('shmCode',0,0,-1.5);for(const x of [-3.9,3.9])c.box(frame,.16,3.4,.16,x,1.7,-.12,{r:.03});c.box(frame,9.3,2.75,.1,0,4.6,0,{r:.04});c.print(Rig.print(1500,430,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);const c='#16212b';text(g,'HOW TO READ THE STAMP',30,42,42,'#26418f',{w:800});
     text(g,'First digit: main metal added',30,100,40,c,{w:800});['2  copper','5  magnesium','6  magnesium and silicon','7  zinc'].forEach((t,i)=>text(g,t,40,162+i*57,48,c,{w:600}));
     text(g,'After the dash: temper',690,100,40,c,{w:800});['O   annealed, soft','T3  heat-treated, then cold-worked','T6  heat-treated, then aged'].forEach((t,i)=>text(g,t,690,162+i*57,48,c,{w:600}));text(g,'ALCLAD  pure aluminum coat',690,333,48,c,{w:600});text(g,'Last number: thickness in inches',30,393,42,c,{w:800});text(g,'Designed by J. A. Orcutt',w-36,392,28,'#4c5a63',{a:'right',w:600})}),9.05,2.594,0,4.6,.06);
   {const p=own(s,'shmClad',2.6,.02,2.35);H.clad=p.group;p.box(face,2.6,.07,.9,0,.985,0,{r:.004});p.box(['aluminum',{color:'#7c8992',rough:.5,...CLEAN}],2.6,.9,.9,0,.5,0,{r:.004});p.box(face,2.6,.07,.9,0,.015,0,{r:.004})}
  }

  { /* ---------- three damaged skins ---------- */
   const s=station('damageSet',.6,.1,-.2);
   s.box(frame,10.2,.16,1.6,0,.0,-.3,{r:.04});
   ['A','B','C'].forEach((n,i)=>{const p=s.part('shmDmg'+n,-3.4+i*3.4,2.2,0),W=3.05,Hh=3.7,sk=ghost(.3,'#b9c8d2');
    if(n==='A'){p.add(skinOf(48,48,(u,v)=>{const x=-W/2+W*u,y=-Hh/2+Hh*v,q=Math.hypot(x+.5,(y-.55)*1.2)/.5;return[x,y,.02-.13*Math.exp(-q*q)]}),['aluminum',{color:'#c6d0d6',rough:.28,side:T.DoubleSide,...CLEAN}])}
    else p.plate(sk,rect(W,Hh),.04,0,0,0,{bevel:.004,holes:[TEAR.map(q=>[q[0]*(n==='B'?.95:1.1)-(n==='B'?.62:.1),q[1]*(n==='B'?.95:1.15)+.5])]});
    if(n==='B')flaps(p,-.62,.5,0,.95);if(n==='C')flaps(p,-.1,.5,0,1.1);
    for(const y of [1.45,-1.2]){p.box(green,W,.03,.3,0,y,-.06,{r:.006});p.box(green,W,.34,.03,0,y-.16,-.2,{r:.006})}
    const f=p.part('shmDFrame'+n,.65,0,-.3);if(n!=='C'){f.box(green2,.05,Hh,.46,0,0,0,{r:.006});f.box(green2,.34,Hh,.04,.15,0,.22,{r:.006})}else{f.box(green2,.05,1.3,.46,0,-1.2,0,{r:.006});f.box(green2,.34,1.3,.04,.15,-1.2,.22,{r:.006});f.box(green2,.05,.8,.46,0,1.45,0,{r:.006});f.box(green2,.34,.8,.04,.15,1.45,.22,{r:.006});
     for(const [y,z,a,rz] of [[-.32,-.13,.55,.25],[.18,-.27,-.35,-.35],[.72,-.17,-.5,.2]]){f.box(green2,.05,.62,.46,-.06+.1*Math.sin(y*9),y,z,{r:.006,rot:[a,0,rz]});f.box(green2,.34,.6,.04,.08+.1*Math.sin(y*9),y,z+.22,{r:.006,rot:[a,.3,rz]})}
     f.wire(hole,[[-.0,.42,.05],[.05,.5,.1],[.02,.58,.2],[.2,.5,.12]],.02)}
    for(const x of [-1.42,1.42])p.box(frame,.12,Hh+.35,.14,x,-.05,-.1,{r:.03});
    const L=[];for(const y of [1.45,-1.2])for(let j=0;j<11;j++)L.push([-1.25+j*.25,y,.02]);for(let j=0;j<13;j++){const y=-1.65+j*.27;if(n!=='A'&&n==='C'&&y>-.15&&y<1.15)continue;L.push([.82,y,.02])}p.many(alu2,headGeo(.09),L);
    tag(p,n,-1.2,1.62,.06);label(p,n==='A'?['Smooth dent','0.040 in deep']:n==='B'?['Hole','1.3 in wide']:['Hole','1.5 in wide'],1.9,.62,0,-1.72,.12,{})});
  }

  { /* ---------- the crack ---------- */
   const s=station('crackSet',.7,.1,-.4),p=s.part('shmCrackSkin',0,2.6,0);p.plate(alu,rect(8.6,4.9,.05),.08,0,0,0,{bevel:.01,holes:[[-2.9,0,.3]]});for(const x of [-3.8,3.8])s.box(frame,.18,5,.2,x,2.5,-.2,{r:.03});s.box(frame,8,.16,1.4,0,.02,-.2,{r:.03});
   for(const y of [-1.7,1.7]){p.lathe(alu2,head(.55),-2.9,y,.04,{seg:48,rot:[PI/2,0,0]})}p.lathe(alu2,head(.55),-2.9,0,.04,{seg:48,rot:[PI/2,0,0]});
   const c=s.part('shmCrackLine',0,2.6,.045),pts=[[-2.36,.02],[-2.0,.1],[-1.65,.02],[-1.25,.12],[-.8,.05],[-.4,.16],[0,.1],[.35,.2],[.7,.15],[1.05,.22],[1.4,.17],[1.75,.24],[2.05,.2]];H.tip=pts[pts.length-1];
   const up=[],dn=[];pts.slice(0,8).forEach((q,i)=>{const w=.06*(1-i/7.6);up.push([q[0],q[1]+w]);dn.unshift([q[0],q[1]-w])});c.plate(hole,up.concat(dn),.02,0,0,0,{bevel:.001});
   c.tube(['gloss',{color:'#c3122c'}],pts.map(q=>[q[0],q[1],.0]),.018,{seg:6});
   {const h=own(s,'shmStop',H.tip[0],2.6+H.tip[1],.05);H.stop=h.group;h.cyl(hole,.14,.02,0,0,0,{axis:'z',seg:32});h.ring(steel,.15,.016,0,0,.008,{axis:'z',seg:36})}
   {const a=own(s,'shmTug');H.tug=a.group;for(const x of [-1.2,.6,2.4]){arrow(a,sky,[x,4.2,.25],[x,5.2,.25],.07);arrow(a,sky,[x,1.0,.25],[x,.15,.25],.07)}}
   const d=own(s,'shmDrill',0,0,0);H.drill=d.group;d.group.scale.setScalar(.8);d.cyl(['steel',{color:'#d9c48a',rough:.28}],.07,1.0,0,0,.5,{axis:'z',seg:20});d.helix(dark,.066,.2,4,.014,0,0,.05,{rot:[PI/2,0,0],seg:6,steps:12});d.cyl(dark,.2,.5,0,0,1.2,{axis:'z',seg:28,r2:.13});d.cyl(blue,.36,1.4,0,0,2.1,{axis:'z',seg:40,bevel:.08});d.box(grip,.42,1.5,.5,0,-.8,2.4,{r:.14,rot:[-.12,0,0]});d.cyl(dark,.1,.24,0,-.35,2.0,{axis:'z',seg:20});d.cyl('brass',.12,.24,0,-1.62,2.5,{seg:6})
  }

  { /* ---------- three outlines around one hole ---------- */
   const s=station('outlineSet',.6,.1,-.2);s.box(frame,10.2,.16,1.4,0,0,-.2,{r:.04});const W=3.05,mark=['gloss',{color:'#1f57c8'}],K=1.15;
   const O={A:rect(2.2,1.3,0,.16,0),B:rect(1.62,1.2,.3,.02,0),C:rect(2.2,1.3,.36,.16,0)};
   for(const n in O){const i='ABC'.indexOf(n),p=s.part('shmCut'+n,-3.4+i*3.4,2.2,0),b=own(p,'shmTorn'+n);b.plate(alu,rect(W,3.5),.05,0,0,0,{bevel:.006,holes:[TEAR.map(q=>[q[0]*K,q[1]*K])]});flaps(b,0,0,0,K);b.wire(hole,[[.74,.1,.027],[.84,.15,.027],[.93,.11,.027],[1.06,.17,.027]],.016,{seg:6});
    const L=Rig.form.trace(O[n],{closed:true,steps:8}).map(q=>[q.x,q.y,.03]);if(n==='A'){for(const q of [-1,1]){b.box(mark,2.24,.04,.03,.16,q*.65,.03,{r:.004});b.box(mark,.04,1.3,.03,.16+q*1.1,0,.03,{r:.004})}}else b.wire(mark,L,.02,{soft:false,seg:6});
    for(const x of [-1.42,1.42])p.box(frame,.12,3.9,.14,x,-.1,-.1,{r:.03});p.many(alu2,headGeo(.09),Array.from({length:22},(_,j)=>[-1.25+(j%11)*.25,j<11?1.5:-1.5,.025]));tag(p,n,-1.15,1.1,.06);
    if(n==='C'){const g=own(p,'shmClean');H.clean=g.group;H.tornC=b.group;g.plate(alu,rect(W,3.5),.05,0,0,0,{bevel:.006,holes:[O.C]})}}
  }

  { /* ---------- the rivet joint, cut open, one unit is .08 inch ---------- */
   const s=station('rivetSet',.7,.2,-.2),p=s.part('shmJoint',0,2.7,0),t=.4;p.box(frame,7.8,.2,1.8,0,-2.75,0,{r:.04});for(const x of [-3.3,3.3])p.box(frame,.3,2.4,.8,x,-1.6,-.2,{r:.04});
   for(const [n,y,m] of [['shmPatchCut',t/2,['aluminum',{color:'#e3e9ec',rough:.5,...CLEAN}]],['shmSkinCut',-t/2,['aluminum',{color:'#b9c6ce',rough:.5,...CLEAN}]]]){const q=p.part(n,0,y,0),l=own(q,n+'L'),r=own(q,n+'R');for(const e of [l,r])e.box(m,1,t-.02,1.5,.5,0,-.75,{r:.01});r.group.scale.x=1;(mk.sheets||(mk.sheets=[])).push([l.group,r.group])}
   label(p,'PATCH  0.032 in',2.0,.3,2.7,.2,.012,{bg:'#e3e9ec'});label(p,'SKIN  0.032 in',2.0,.3,2.7,-.2,.012,{bg:'#b9c6ce'});
   const r=own(p,'shmRivet'),half={from:PI/2,arc:PI,seg:48},m=['aluminum',{color:'#d8b56a',rough:.4,side:T.DoubleSide,...CLEAN}],f=['aluminum',{color:'#eccb85',rough:.55,side:T.DoubleSide,...CLEAN}];const h1=own(r,'shmHeadF',0,t,.02),h2=own(r,'shmHeadS',0,-t,.02),sh=own(r,'shmShank',0,0,.02);mk.riv=[h1.group,h2.group,sh.group];
   const prof=(k,pts)=>{k.lathe(m,pts,0,0,0,half);k.add(new T.ShapeGeometry(new T.Shape([...pts.map(q=>new T.Vector2(q[0],q[1])),...pts.slice().reverse().map(q=>new T.Vector2(-q[0],q[1]))])),f,0,0,.002)};prof(h1,[...Array.from({length:15},(_,i)=>{const a=i/14*PI/2;return[Math.sin(a)**.8,.43*Math.cos(a)**.75]}),[0,0]]);prof(h2,[[0,0],[.62,0],[.75,-.12],[.76,-.32],[.66,-.5],[0,-.5]]);prof(sh,[[0,t],[.5,t],[.5,-t],[0,-t]]);
   {const q=own(s,'shmSizes',0,.0,2.1);q.box(blue,6.4,.3,.9,0,.12,0,{r:.05});[[3,'3/32'],[4,'1/8'],[5,'5/32'],[6,'3/16'],[8,'1/4']].forEach(([n,w],i)=>{const d=n/32*2.6,x=-2.5+i*1.25;q.cyl(alu,d/2,.75,x,.6,-.05,{seg:28});q.lathe(alu,head(d),x,.97,-.05,{seg:32});label(q,w,.8,.24,x,.13,.455,{k:.8})})}
  }

  { /* ---------- the skin panel under repair, one unit is one inch ---------- */
   const s=station('patchSet',.2,.1,-1.0),p=s.part('shmPanel',0,3.6,0),C=rect(3,2,.5);
   p.plate(alu,rect(8.2,6,.03),.05,0,0,-.025,{bevel:.004,holes:[C]});for(const y of [-2.55,2.55]){p.box(green,8.2,.03,.5,0,y,-.3,{r:.006});p.box(green,8.2,.5,.03,0,y-.2,-.5,{r:.006})}for(const x of [-3.6,3.6]){p.box(green2,.05,6,1.0,x,0,-.55,{r:.006});p.box(green2,.6,6,.04,x+.28,0,-.07,{r:.006})}
   {const L=[];for(const y of [-2.55,2.55])for(let i=0;i<16;i++)L.push([-3.95+i*.527,y,0]);for(const x of [-3.4,3.75])for(let i=0;i<9;i++)L.push([x,-2.1+i*.525,0]);p.many(alu2,headGeo(.125),L)}
   for(const x of [-3.6,3.6]){s.box(frame,.24,1.2,.24,x,.55,-.6,{r:.03});s.box(frame,.4,.14,2.4,x,-.02,-.4,{r:.04})}
   // the patch: see-through while it is planned, metal when it is made
   const g=own(p,'shmPlan',0,0,.02);H.plan=g.group;g.box(['glass',{color:'#7fb8d8',clear:.42}],1,1,.032,0,0,0,{r:.001});for(const q of [1,-1]){const a=own(g,'shmEdgeH',0,q*.5,.02);a.box(['gloss',{color:'#1f57c8'}],1,.03,.03,0,0,0,{r:.002});const b=own(g,'shmEdgeV',q*.5,0,.02);b.box(['gloss',{color:'#1f57c8'}],.03,1,.03,0,0,0,{r:.002});(mk.edge||(mk.edge=[])).push([a.group,b.group])}
   const pl=own(p,'shmPatch',2.5,0,.018);H.patch=pl.group;pl.plate(alu,rect(5,4,.3),.032,-2.5,0,0,{bevel:.014});{const b=own(pl,'shmPatchBack',-2.5,0,-.018);H.back=b.group;b.plate(green,rect(4.96,3.96,.3),.006,0,0,0,{bevel:.001})}
   const coat=own(p,'shmCoat',0,0,.003);H.coat=coat.group;coat.plate(green,rect(5,4,.3),.006,0,0,0,{bevel:.001,holes:[C]});
   const disc=new T.CylinderGeometry(.066,.066,.012,16).rotateX(PI/2);
   const on=own(p,'shmHoles',0,0,.012);H.holes=on.group;on.many(hole,disc,SPOTS.map(q=>[q[0],q[1],0]));const oh=own(pl,'shmPHoles',-2.5,0,0);H.pholes=oh.group;oh.many(hole,new T.CylinderGeometry(.066,.066,.052,16).rotateX(PI/2),SPOTS.map(q=>[q[0],q[1],0]));
   const one=own(p,'shmOne',0,0,.04);H.one=one.group;one.many(hole,disc,[[-2.25,1.75,0]]);
   const cl=own(p,'shmClecos',0,0,.034);H.clecos=cl.group;const CL=[[-2.25,1.75],[2.25,1.75],[-2.25,-1.75],[2.25,-1.75],[-.25,1.75],[.25,-1.75],[-2.25,-.25],[2.25,.25]];cl.many(copper,new T.CylinderGeometry(.13,.13,.62,20).rotateX(PI/2),CL.map(q=>[q[0],q[1],.31]));cl.many(steel,new T.CylinderGeometry(.07,.09,.3,16).rotateX(PI/2),CL.map(q=>[q[0],q[1],.76]));
   const rv=own(p,'shmRivets',0,0,.034);H.rivets=rv.group;rv.many(['aluminum',{color:'#b9a878',rough:.4,...CLEAN}],headGeo(),SPOTS.map(q=>[q[0],q[1],0]));
   const tr=own(p,'shmTop',0,0,.04);H.top=tr.group;H.topM=tr.many(['aluminum',{color:'#d8b56a',rough:.4,...CLEAN}],headGeo(),Array.from({length:24},()=>[0,0,0]));H.topM.frustumCulled=false;H.topM.userData.keep=true;
   // the lines that name the spaces on the right side of the hole
   {const q=own(p,'shmDims',0,-2.02,.1);H.dims=q.group}
   {const c=own(s,'shmTable',0,2.13,.75);H.table=c.group;c.box(frame,5.3,3.02,.08,0,0,0,{r:.04});for(const x of [-2.2,2.2])c.box(frame,.12,1.4,.12,x,-1.45,-.12,{r:.02});c.print(Rig.print(1300,730,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);const k='#16212b';text(g,'RIVETS FOR EACH INCH OF WIDTH',34,52,52,'#26418f',{w:800});text(g,'Clad 2024-T3 sheet, AD rivets. Training airplane H5-T',34,108,36,k,{w:600});const X=[230,560,850,1130],Y=[182,264,346,428,510];text(g,'Skin',X[0],Y[0],44,k,{a:'center',w:800});['3/32','1/8','5/32'].forEach((t,i)=>text(g,t+' in',X[i+1],Y[0],44,k,{a:'center',w:800}));[['0.025','6.9','4.9','3.9'],['0.032','8.9','4.9','3.9'],['0.040','11.1','6.2','4.0'],['0.051','-','7.9','5.1']].forEach((r,j)=>{if(j%2===0){g.fillStyle='#e7edf0';g.fillRect(30,Y[j+1]-40,w-60,80)}r.forEach((t,i)=>text(g,t,X[i],Y[j+1],56,k,{a:'center',w:i?600:800}))});text(g,'One sheet lapped over another: use 75 percent.',34,594,46,k,{w:800});text(g,'Round up to the next whole rivet.',34,650,46,k,{w:700});text(g,'Designed by J. A. Orcutt',w-34,700,28,'#4c5a63',{a:'right',w:600})}),5.16,2.9,0,0,.045)}
   // the tools
   const Z=3.1,tool=(n,x,z=Z)=>{const q=own(s,n,x,-.1,z);(H.tool||(H.tool={}))[n]=q.group;return q};
   {const q=tool('shmGun',-3.3);const g=q.at(0,.42,0,[0,.25,0]);g.cyl(['steel',{color:'#9aa4ab',rough:.3}],.3,1.5,.0,.1,0,{axis:'x',seg:36,bevel:.07});g.cyl(steel,.12,.5,.95,.1,0,{axis:'x',seg:24});g.helix(['steel',{color:'#8f989f'}],.2,.09,5,.022,.75,.1,0,{rot:[0,0,-PI/2],seg:6});g.box(grip,1.1,.36,.42,-.7,-.2,.0,{r:.14,rot:[0,0,.35]})}
   {const q=tool('shmGreen',-1.5);q.cyl(['gloss',{color:'#dfe4e6'}],.42,.9,0,.45,0,{seg:44,bevel:.02});label(q,['PRIMER'],.62,.3,0,.45,.43,{bg:'#93a03f',c:'#12180a'});q.cyl(green,.37,.02,0,.905,0,{seg:36});q.ring(steel,.4,.025,0,.9,0,{seg:44});const b=q.at(.2,1.05,0,[0,0,-.75]);b.box(['wood',{color:'#b98a52'}],.12,.9,.09,0,.55,0,{r:.03});b.box(steel,.26,.2,.1,0,.05,0,{r:.01});b.box(green,.24,.3,.08,0,-.18,0,{r:.03})}
   {const q=tool('shmBit',.3);const g=q.at(0,.62,0,[0,-.3,0]);g.cyl(['steel',{color:'#d9c48a',rough:.28}],.05,.8,-1.05,.1,0,{axis:'x',seg:16});g.cyl(dark,.15,.35,-.55,.1,0,{axis:'x',seg:24});g.cyl(blue,.27,1.0,.1,.1,0,{axis:'x',seg:36,bevel:.06});g.box(grip,.36,.95,.3,.38,-.4,0,{r:.1,rot:[0,0,.12]})}
   {const q=tool('shmDeburr',2.0);const g=q.at(0,.18,0,[0,.35,0]);g.cyl(['plastic',{color:'#e0b020'}],.17,.95,-.2,0,0,{axis:'x',seg:28,bevel:.06});g.cyl(steel,.06,.4,.42,0,0,{axis:'x',seg:16});g.cyl(steel,.17,.26,.74,0,0,{axis:'x',seg:6,r2:.02})}
   {const q=tool('shmCleco',3.6);for(let i=0;i<3;i++){const a=i*2.1;q.cyl(copper,.13,.62,Math.cos(a)*.32,.31,Math.sin(a)*.32,{seg:22,bevel:.02});q.cyl(steel,.08,.3,Math.cos(a)*.32,.77,Math.sin(a)*.32,{seg:18});q.cyl(steel,.035,.2,Math.cos(a)*.32,-.0,Math.sin(a)*.32,{seg:10})}}
  }

  { /* ---------- three patched holes, cut open ---------- */
   const s=station('flushSet',.9,.15,-.2),t=.24,D=1.1,z=.56,riv=['aluminum',{color:'#d8a94e',rough:.45,...CLEAN}],sk=['aluminum',{color:'#b9c6ce',rough:.5,...CLEAN}],pa=['aluminum',{color:'#eef2f4',rough:.45,...CLEAN}],db=['aluminum',{color:'#8fa0ab',rough:.5,...CLEAN}];
   s.box(frame,9.2,6.9,.12,0,3.35,-.75,{r:.04});s.box(frame,7,.14,1.8,0,-.05,-.4,{r:.04});
   ['A','B','C'].forEach((n,i)=>{const p=s.part('shmFlu'+n,.35,5.1-i*2.05,0);for(const q of [-1,1])p.box(sk,2.55,t,D,q*2.5,0,0,{r:.01});tag(p,n,-4.35,.0,.1);
    const cut=(x,y0,y1,flush)=>{const h=y0-y1,w=.09,H0=flush?[[-.2,0],[.2,0],[w,-.13],[w,-h]]:[[-.2,.0],[-.17,.1],[-.09,.15],[.09,.15],[.17,.1],[.2,0],[w,0],[w,-h]];p.plate(riv,[...H0,[.15,-h],[.16,-h-.12],[-.16,-h-.12],[-.15,-h],[-w,-h],[-w,flush?-.13:0]].reverse(),.03,x,y0,z,{bevel:.004})};
    if(n==='A'){p.box(pa,4.6,t,D,0,t,0,{r:.01});for(const x of [-2.0,-1.5,1.5,2.0])cut(x,t*1.5,-t/2)}
    if(n==='B'){p.box(pa,2.38,t,D,0,0,0,{r:.01});p.box(db,4.6,t*1.25,D,0,-t*1.125,0,{r:.01});for(const x of [-2.0,-1.5,-.95,-.45,.45,.95,1.5,2.0])cut(x,t/2,-t*1.75,true)}
    if(n==='C'){const f=own(p,'shmPlug');H.plug=f.group;f.box(pa,2.26,t,D,0,0,0,{r:.01});for(const q of [-1,1])f.box(['rubber',{color:'#8a5a34'}],.08,t,D,q*1.17,0,0,{r:.01})}
    for(let j=0;j<3;j++)arrow(p,sky,[-3.3+j*2.4,.7,.3],[-2.1+j*2.4,.7,.3],.035)});
   label(s,'AIR FLOWS OVER THE TOP SIDE',4.2,.34,.35,6.52,-.68,{bg:'#3a454d',c:'#e8eef2'});
   {const a=own(s,'shmPullF');H.pullF=a.group;for(let i=0;i<3;i++){const y=5.1-i*2.05;arrow(a,red,[-3.15,y-.62,.3],[-4.0,y-.62,.3],.05);arrow(a,red,[3.2,y-.62,.3],[4.05,y-.62,.3],.05)}}
  }

  { /* ---------- the grain of the sheet ---------- */
   const s=station('grainSet',.8,0,-.3);s.box(cast,6.4,.3,4.3,0,.15,-.2,{r:.06});label(s,'BEND LINE',1.15,.3,-2.52,.305,.2,{rot:[-PI/2,0,0]});
   const p=own(s,'shmBlank',0,.33,-.2);const W=3.5,D=2.3;p.box(alu,W,.04,D,0,0,0,{r:.006});p.print(Rig.print(1050,690,(g,w,h)=>{g.fillStyle='#c3cbd0';g.fillRect(0,0,w,h);let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<520;i++){const y=r()*h,x=r()*w,l=w*(.3+r()*.7);g.strokeStyle=r()<.55?`rgba(70,84,94,${.12+r()*.3})`:`rgba(255,255,255,${.2+r()*.4})`;g.lineWidth=1+r()*2.6;g.beginPath();g.moveTo(x-l/2,y);g.lineTo(x+l/2,y+(r()-.5)*3);g.stroke()}}),W-.04,D-.04,0,.022,0,[-PI/2,0,0]);
   const l=own(s,'shmLine',0,.375,-.2);H.line=l.group;l.box(red,5.0,.02,.05,0,0,0,{r:.004});for(const x of [-2.75,2.75])l.cyl(red,.09,.1,x*.93,-.0,0,{seg:20});
   const T0=.09,R0=.2,two=own(s,'shmTwo',0,0,0);H.two=two.group;for(const [n,x] of [['shmWith',-1.5],['shmAcross',1.6]]){const q=two.part(n,x,1.05,2.35);const g=bent(T0,R0,90,.95,.95,2.3).rotateY(-PI/2).rotateX(-PI*.75);q.add(g,['aluminum',{color:'#97a3ab',rough:.6,...CLEAN}]);if(n==='shmWith'){for(const [z,o] of [[0,0],[.07,.3],[-.08,-.25]]){const L=[];for(let i=0;i<=22;i++){const X=-1.05+i*.095+o*.2,a=z*3.2+.12*Math.sin(i*2.3)*.6;L.push([X,Math.cos(a)*(T0+R0+.004),Math.sin(a)*(T0+R0+.004)])}q.wire(hole,L,z?.012:.022,{seg:5,soft:false})}}
    label(q,n==='shmWith'?'Bend along the grain':'Bend across the grain',2.3,.3,0,-.95,.62,{rot:[-.2,0,0]})}
  }

  { /* ---------- flat blank and angle, one unit is 1/4 inch ---------- */
   const s=station('blankSet',.7,.1,-.4),K=4;H.K=K;s.box(['powder',{color:'#22333f'}],9.6,6.9,.1,0,3.5,-1.0,{r:.04});for(const x of [-3.6,3.6])s.box(frame,.3,.14,2.2,x,-.05,-.5,{r:.04});
   const a=own(s,'shmAngle',1.6,2.55,-.2);H.angle=a.group;H.angleM=a.add(new T.BoxGeometry(1,1,1),alu);H.angleM.userData.keep=true;
   const R=(F.r+F.t)*K,g=s.part('shmGauge',1.6,2.55,-.2);g.box(red,.12,.5,1.7,R-K-.06,-R-.0,0,{r:.01});g.box(red,.5,.12,1.7,R,-R+K+.06,0,{r:.01});
   const dim=(x0,y0,x1,y1)=>{const v=x0===x1,L=Math.abs(v?y1-y0:x1-x0);g.box(['gloss',{color:'#e8eef2'}],v?.025:L,v?L:.025,.02,(x0+x1)/2,(y0+y1)/2,-.72,{r:.002})};dim(R-K,-R-.42,R,-R-.42);dim(R+.55,-R,R+.55,-R+K);for(const x of [R-K,R])g.box(['gloss',{color:'#e8eef2'}],.025,.3,.02,x,-R-.42,-.72,{r:.002});for(const y of [-R,-R+K])g.box(['gloss',{color:'#e8eef2'}],.3,.025,.02,R+.55,y,-.72,{r:.002});
   label(g,'1.000 in',1.0,.32,R-K/2,-R-.42,-.7,{bg:'#22333f',c:'#fff',k:.8});label(g,'1.000 in',1.0,.32,R+1.15,-R+K/2,-.7,{bg:'#22333f',c:'#fff',k:.8});
   label(s,'THE ANGLE, FROM THE SIDE',3.7,.36,-2.3,6.5,-.94,{bg:'#22333f',c:'#cfe0e8',k:.8});label(s,'THE FLAT BLANK',2.3,.34,-3.0,1.0,-.94,{bg:'#22333f',c:'#cfe0e8',k:.8});
   const b=own(s,'shmFlat',0,.45,.1);H.flat=b.group;const m=own(b,'shmFlatBody');H.flatB=m.group;m.box(alu,1,F.t*K*1.2,1.5,0,0,0,{r:.002});for(const q of [-1,1])b.box(sky,.03,F.t*K*1.2+.02,1.52,q*F.ba*K/2,0,0,{r:.002});
  }

  { /* ---------- the brake ---------- */
   const s=station('brakeSet',.7,0,-.1),W=4.6,t=.07,r=.26,cy=2.0,cz=.3;H.brk={t,r};
   s.box(frame,W+1.0,.16,2.8,0,.08,-.2,{r:.04});for(const x of [-W/2-.2,W/2+.2])s.plate(cast,[[-1.5,0,.1],[1.0,0,.1],[.62,1.5,.2],[.5,cy+.38,.2],[-.2,cy+.95,.3],[-1.1,cy+.7,.3],[-1.35,1.2,.2]],.24,x,.1,0,{bevel:.04,rot:[0,-PI/2,0]});
   s.box(cast,W,1.0,1.7,0,cy-r-t-.5,cz-.88,{r:.04});s.box(steel,W,.06,1.5,0,cy-r-t-.03,cz-.78,{r:.01});
   const c=s.part('shmClamp');c.add((()=>{const q=[];for(let i=0;i<=8;i++){const a=-PI/2+i/8*PI*.62;q.push([Math.cos(a)*r,Math.sin(a)*r])}const P=[[-1.1,-r],...q,[-.35,.55],[-1.1,.55]],g=new T.ExtrudeGeometry(new T.Shape(P.map(e=>new T.Vector2(...e))),{depth:W-.02,bevelEnabled:false});g.translate(0,0,-(W-.02)/2);return g.rotateY(-PI/2)})(),['steel',{color:'#8e9aa2',rough:.35}],0,cy,cz);for(const x of [-1.6,1.6]){c.cyl(dark,.1,.5,x,cy+.72,cz-.75,{seg:20});c.box(red,.16,.12,.9,x,cy+.98,cz-.4,{r:.05})}
   const l=own(s,'shmLeaf',0,cy,cz);H.leafG=l.group;l.box(blue,W,.24,1.15,0,-r-t-.125,.6,{r:.03});for(const x of [-W/2-.38,W/2+.38]){l.cyl(steel,.15,.2,x,0,0,{axis:'x',seg:28});l.box(blue,.1,.5,.34,x,-.24,.14,{r:.03});l.box(blue,.1,.2,1.0,x,-r-t-.12,.62,{r:.03})}l.cyl(steel,.07,1.5,-W/2+.5,-r-t-.12,1.8,{axis:'z',seg:20});l.cyl(grip,.13,.7,-W/2+.5,-r-t-.12,2.4,{axis:'z',seg:24});l.cyl(steel,.07,1.5,W/2-.5,-r-t-.12,1.8,{axis:'z',seg:20});l.cyl(grip,.13,.7,W/2-.5,-r-t-.12,2.4,{axis:'z',seg:24});
   l.box(['gloss',{color:'#ffd21f'}],.04,.07,1.55,W/2+.62,0,.78,{r:.01});
   const q=s.part('shmScale',W/2+.52,cy,cz);{const R0=1.32,R1=1.95,P=[];for(let i=0;i<=24;i++){const f=(-8+i*5.3)*PI/180;P.push([Math.cos(f)*R1,Math.sin(f)*R1])}for(let i=24;i>=0;i--){const f=(-8+i*5.3)*PI/180;P.push([Math.cos(f)*R0,Math.sin(f)*R0])}q.plate(['paint',{color:'#f4f1e6'}],P,.05,0,0,0,{bevel:.006,rot:[0,-PI/2,0]});for(let a=0;a<=110;a+=5){const f=a*PI/180,l=a%30===0?.2:a%10===0?.15:.09,r=R0+.02+l/2;q.box(hole,.012,a%10===0?.022:.013,l,.03,Math.sin(f)*r,Math.cos(f)*r,{r:.001,rot:[-f,0,0]});if(a%30===0)label(q,a+'°',.44,.28,.034,Math.sin(f)*1.72,Math.cos(f)*1.72,{rot:[0,PI/2,0],k:.95})}q.box(cast,.06,.5,.5,0,-.3,.2,{r:.02});q.box(cast,.06,.16,1.3,0,-.3,.8,{r:.02})}
   const w=own(s,'shmWork',0,cy,cz);H.workM=w.add(new T.BoxGeometry(1,1,1),alu);H.workM.userData.keep=true;
   const e=s.part('shmTest',.05,.1,2.45,[0,.75,0]);const te=bent(.06,.2,87,.95,.95,1.1);te.translate(0,.26,0);e.add(te,alu);label(e,['TEST STRIP','Leaf stopped at 90°','Strip came out at 87°'],2.3,.84,-.05,.4,.95,{rot:[-.35,0,0],k:.62});
  }

  { /* ---------- the papers ---------- */
   const s=station('papersSet',.6,0,0),ink='#1b3f8f',c='#16212b',page=(n,x,w,h,W,Hh,draw)=>{const p=own(s,n,x,2.75,0,[-.16,0,0]);p.box(['cloth',{color:'#1f3550'}],w+.25,h+.25,.1,0,0,-.07,{r:.05});p.box(['paper'],w,h,.05,0,0,0,{r:.02});const l=live(W,Hh,draw);p.print(l.m,w-.1,h-.1,0,0,.03);for(const q of [-w*.3,w*.3])p.box(dark,.14,2.7,.12,q,-1.42,-.76,{r:.03,rot:[.41,0,0]});return[p,l]};
   const sign=(g,x,y)=>{g.strokeStyle=ink;g.lineWidth=5;g.beginPath();for(let i=0;i<=60;i++){const X=x+i*5,Y=y+Math.sin(i*.9)*16*Math.exp(-i/50)+Math.sin(i*.37)*8;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()};
   H.logP=page('shmLog',-2.45,4.7,5.0,1000,1064,(g,w,h)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);text(g,'AIRFRAME LOG',36,56,52,c,{w:800});text(g,'Training airplane H5-T',36,112,38,c,{w:600});g.strokeStyle='#7f8c95';g.lineWidth=3;for(const y of [146,222,790,900]){g.beginPath();g.moveTo(26,y);g.lineTo(w-26,y);g.stroke()}text(g,'12-31-2026    2,418.6 hours',40,186,44,ink);
    ['Left side skin, second bay behind','the door: torn hole, cut out to','3.0 x 2.0 in, corner radius 0.5 in.','Lap patch, clad 2024-T3, 0.032 in,','5.0 x 4.0 in. 56 rivets, 1/8 in,','MS20470AD4, two rows, 0.5 in apart.','Primer on both contact faces.','Done by structural repair manual','H5-T, chapter 53, figure 4.'].forEach((t,i)=>text(g,t,40,270+i*57,45,ink,{w:600}));text(g,'Signature',40,846,36,'#4c5a63');sign(g,260,846);text(g,'0000000   Mechanic, A&P  (sample)',40,952,44,ink);text(g,'Practice page. Designed by J. A. Orcutt',w-30,1030,30,'#4c5a63',{a:'right',w:600})})[1];
   const f=page('shmForm',2.75,4.7,5.0,1000,1064,(g,w,h)=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,w,h);text(g,'MAJOR REPAIR FORM',36,60,54,c,{w:800});text(g,'Practice copy, like FAA Form 337',36,118,38,c,{w:600});const R=[['Aircraft','Training airplane H5-T'],['Owner','Hangar Five practice fleet'],['Unit','Airframe, right side skin'],['Type','Major repair'],['Approved data','Drawing H5-R12, approved'],['Work','Damage 8 in long replaced','by a new skin section'],['Signed by','0000000  Mechanic (sample)']];let y=150;for(const r of R){const m=r.length>2?150:102;g.strokeStyle='#7f8c95';g.lineWidth=3;g.strokeRect(26,y,w-52,m);text(g,r[0],44,y+51,34,'#4c5a63',{w:700});text(g,r[1],330,y+51,44,ink,{w:600});if(r[2])text(g,r[2],330,y+104,44,ink,{w:600});y+=m}text(g,'One signed copy to the owner.',36,980,40,c,{w:800});text(g,'One to the FAA, within 48 hours.',36,1028,40,c,{w:800})});H.form=f[0].group;
  }
 },{scale:1});
 H.group=out;
 const M=new T.Matrix4;
 /** The rivet of the cut joint, d in inches. */
 H.rivet=d=>{H.d=d;const u=d/.08;for(const g of mk.riv)g.scale.set(u,1,u);mk.riv[0].scale.y=mk.riv[1].scale.y=u;for(const [l,r] of mk.sheets){const w=3.75-u/2;l.scale.x=-w;l.position.x=-u/2;r.scale.x=w;r.position.x=u/2}shade()};
 /** Rivets above the hole. */
 H.count=n=>{H.n=n;const p=ROWS(n);for(let i=0;i<24;i++){if(p[i]){M.makeTranslation(p[i][0],p[i][1],0)}else M.makeScale(0,0,0);H.topM.setMatrixAt(i,M)}H.topM.instanceMatrix.needsUpdate=true;shade()};
 /** The planned patch, w inches wide. Its margin is the same on all four sides. */
 H.width=w=>{H.w=w;const h=w-F.w+F.h;H.plan.scale.set(w,h,1);for(const [a,b] of mk.edge){a.scale.y=1/h;b.scale.x=1/w}shade()};
 const putAway=()=>{for(const n of ['plan','patch','back','coat','holes','pholes','one','clecos','rivets','top','table','dims'])H[n].visible=false;for(const n in H.tool)H.tool[n].visible=false;H.patch.rotation.y=0;H.patch.position.set(2.5,0,.018)};
 const open=q=>{H.patch.rotation.y=PI*.97*q;H.patch.position.z=.018+.35*Math.sin(q*PI)+.1*q};
 /** One tool of the repair does its work. t from 0 to 1. */
 H.work=(n,t=1)=>{const e=smooth(t);if(n==='shmBit'){H.one.visible=true}
  if(n==='shmCleco'){H.one.visible=true;H.clecos.visible=true;H.clecos.position.z=.034+(1-e)*.8;H.pholes.visible=t>.6}
  if(n==='shmDeburr'){H.one.visible=false;H.clecos.visible=false;H.pholes.visible=H.holes.visible=true;open(e)}
  if(n==='shmGreen'){H.coat.visible=H.back.visible=t>.3}
  if(n==='shmGun'){open(1-e);H.rivets.visible=t>.75}shade()};
 /** The blank, L inches long, and the angle it makes. */
 H.blank=L=>{H.L=L;const K=H.K,l=(L-F.ba)/2*K;H.flatB.scale.x=L*K;swap(H.angleM,bent(F.t*K,F.r*K,90,l,l,1.5));shade()};
 /** Leaf and part stand at these degrees. */
 H.bend=(leaf,work)=>{H.leaf=leaf;H.leafG.rotation.x=-leaf*PI/180;swap(H.workM,bent(H.brk.t,H.brk.r,Math.max(work,.5),1.25,1.0,3.6).rotateY(-PI/2));shade()};
 H.attach=rig=>{H.rig=rig;rig.world.attach(H.drill)};
 const Q=(x,y)=>[.7+x,TOP+.14+2.6+y,-.4+.08];
 H.spots=()=>({mid:Q(-1.0,.08),wide:Q(.32,.19),tip:Q(H.tip[0],H.tip[1]),past:Q(3.1,.3)});H.drillHome=[2.4,TOP+1.2,1.0];
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.drill.visible=name==='crack'&&!o.done;H.drill.position.set(...H.drillHome);H.load.visible=true;H.pull.visible=!!o.pull;H.clad.visible=!!o.clad;H.stop.visible=!!o.done;H.tug.visible=!!o.tug;H.clean.visible=!!o.done;H.tornC.visible=!o.done;H.plug.position.y=0;H.pullF.visible=false;H.two.visible=!!o.two;H.form.visible=!!o.form;
  if(name==='rivet')H.rivet(o.d??.0625);
  if(name==='patch'){putAway();H.coat.visible=false;if(o.count!==undefined){H.table.visible=true;H.plan.visible=true;H.width(5.6);H.top.visible=true;H.count(o.count)}if(o.width!==undefined){H.plan.visible=true;H.width(o.width);H.top.visible=false;H.rivets.visible=true}if(o.tools){for(const n in H.tool)H.tool[n].visible=true;H.patch.visible=true}}
  if(name==='blank')H.blank(o.L??1.8);if(name==='brake')H.bend(o.leaf??0,o.part??o.leaf??0);shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{shmStand:['Stand','It holds the fuselage.'],shmSkinA:['Skin','Thin sheet all around.'],shmFrameA:['Frame','A ring that goes around the fuselage.'],shmStringerA:['Stringer','Thin and light, one of many.'],shmLongeronA:['Longeron','Heavy, from front to back.'],shmLoad:['Load','It pushes the tail down.'],shmPull:['Pull and push','Red pulls apart. Blue presses together.'],shmWing:['Piece of a wing','Cut out to look inside.'],shmRibA:['Rib','It gives the wing its shape.'],shmSparA:['Spar','It runs from the fuselage to the wing tip.'],shmWingSkin:['Wing skin','Thin sheet.'],
 shmSheetA:['Sheet A','Read its stamp.'],shmSheetB:['Sheet B','Read its stamp.'],shmSheetC:['Sheet C','Read its stamp.'],shmSheetD:['Sheet D','Read its stamp.'],shmCode:['Stamp board','What the numbers mean.'],shmClad:['Clad sheet, cut and enlarged','Bright pure aluminum outside, strong alloy inside.'],
 shmDmgA:['Skin A','Look at the front and at what is behind it.'],shmDmgB:['Skin B','Look at the front and at what is behind it.'],shmDmgC:['Skin C','Look at the front and at what is behind it.'],shmDFrameA:['Frame behind skin A',''],shmDFrameB:['Frame behind skin B',''],shmDFrameC:['Frame behind skin C',''],
 shmCrackSkin:['Skin','Enlarged.'],shmCrackLine:['Crack','Red dye shows all of it.'],shmStop:['Stop hole','Round, with no corner.'],shmTug:['Load','The skin gets pulled again and again.'],shmDrill:['Drill','Carry it.'],shmCutA:['Outline A',''],shmCutB:['Outline B',''],shmCutC:['Outline C',''],shmTornA:['Torn hole',''],shmTornB:['Torn hole',''],shmTornC:['Torn hole',''],shmClean:['Trimmed hole','Smooth edge, round corners.'],
 shmJoint:['Joint','Cut open.'],shmPatchCut:['Patch','0.032 inch thick.'],shmPatchCutL:['Patch',''],shmPatchCutR:['Patch',''],shmSkinCut:['Skin','0.032 inch thick.'],shmSkinCutL:['Skin',''],shmSkinCutR:['Skin',''],shmRivet:['Rivet','It fills the hole.'],shmHeadF:['Factory head',''],shmHeadS:['Shop head',''],shmShank:['Shank',''],shmSizes:['Rivet sizes','The sizes in the drawer.'],
 shmPanel:['Skin panel','The torn metal is cut out.'],shmPlan:['Planned patch','See-through, so the hole shows.'],shmEdgeH:['Edge',''],shmEdgeV:['Edge',''],shmPatch:['Patch','Clad 2024-T3, 0.032 inch.'],shmPatchBack:['Back of the patch',''],shmCoat:['Primer','On the face that touches.'],shmHoles:['Holes',''],shmPHoles:['Holes in the patch',''],shmOne:['First hole',''],shmClecos:['Clecos','They pin the sheets.'],shmRivets:['Rivets','Two rows around the hole.'],shmTop:['Rivets above the hole',''],shmDims:['Spaces',''],shmTable:['Rivet table','For the training airplane.'],
 shmBit:['Drill','It makes the first hole, then the others.'],shmCleco:['Clecos','Spring pins for holes.'],shmDeburr:['Deburring tool','It takes the sharp rim off a hole.'],shmGreen:['Primer and brush','Corrosion protection.'],shmGun:['Rivet gun','It drives rivets.'],
 shmFluA:['Repair A','Cut open.'],shmFluB:['Repair B','Cut open.'],shmFluC:['Repair C','Cut open.'],shmPlug:['Filler','Sealant holds it.'],shmPullF:['Load','It pulls on the skin.'],shmBlank:['Blank','Fine lines show how it was rolled.'],shmLine:['Bend line','The bend will be here.'],shmTwo:['Two bent strips',''],shmWith:['Strip 1','Bent along the grain.'],shmAcross:['Strip 2','Bent across the grain.'],
 shmAngle:['Angle','Bent from the blank.'],shmGauge:['Gauge','Both legs must reach the red stops.'],shmFlat:['Flat blank','The bend happens between the blue lines.'],shmFlatBody:['Flat blank',''],shmClamp:['Clamp bar','Its round nose gives the bend radius.'],shmLeaf:['Bending leaf','It swings up and folds the sheet.'],shmScale:['Angle scale','The yellow pointer shows the leaf.'],shmWork:['Sheet','It gets bent.'],shmTest:['Test strip','Bent on this brake this morning.'],shmLog:['Airframe log','A practice page.'],shmForm:['Repair form','A practice copy.']});
})();
