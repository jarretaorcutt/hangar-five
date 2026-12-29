/* How it flies: a light twin turboprop with everything that moves, a wing section in a wind tunnel, a hydraulic trainer and an instrument panel.
   Rig.Gear['how-it-flies']() gives back {group, scene(name,how)} and the moving pieces. Stations: plane, foil, hyd, panel.
   Rig.Plane(k,part,o) builds the airplane alone, so the ground handling and the weight and balance lessons park the same one on their ramp.

   The airplane: 1 unit is 3 feet. The nose points to -x, the left wing to +z, the ground is y=0. It is a training airplane, not a copy of a real type.
   The air around the wing section is worked out, not painted: potential flow around a Joukowski section, with the flow cut loose from the top behind the stall.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{V,mix,clamp}=Rig,{text,live,smooth,skinOf,stations}=Rig.Kit,G=Rig.Gear||(Rig.Gear={});
const WHITE=['paint',{color:'#eceff0',rough:.3,dirt:[.05,.05,0,0]}],NAVY=['paint',{color:'#1c3f6e',rough:.3,dirt:[.05,.05,0,0]}],RED=['paint',{color:'#b9252c',rough:.3,dirt:[0,0,0,0]}],MOVE=['paint',{color:'#d9dfe2',rough:.34,dirt:[.05,.05,0,0]}],DARK=['plastic',{color:'#10161b',rough:.12}],TIRE=['rubber',{color:'#1a1c1e'}],ALU=['aluminum',{color:'#c3cacf'}],GRAY=['powder',{color:'#3a454d'}];

/* ---------- shapes ---------- */
/** Skin between closed rings of points. Sharp corners around a ring stay sharp. */
function loft(rings,o={}){
 const m=rings.length,n=rings[0].length,at=(i,j)=>rings[i][(j+n)%n],face=(i,j)=>{const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j);return c.clone().sub(a).cross(d.clone().sub(b))},F=[];
 for(let i=0;i<m-1;i++){F.push([]);for(let j=0;j<n;j++)F[i].push(face(i,j))}
 const side=(i,j)=>{const s=V();if(i>0)s.add(F[i-1][(j+n)%n]);if(i<m-1)s.add(F[i][(j+n)%n]);return s.normalize()},pos=[],nor=[],uv=[],ix=[];
 for(let j=0;j<n;j++)for(let i=0;i<m;i++)for(const e of [0,1]){const own=side(i,j),q=side(i,j+(e?1:-1)),p=at(i,j+e),v=own.dot(q)>.72?own.clone().add(q).normalize():own;pos.push(p.x,p.y,p.z);nor.push(v.x,v.y,v.z);uv.push(i/m*3,(j+e)/n*2)}
 for(let j=0;j<n;j++)for(let i=0;i<m-1;i++){const a=(j*m+i)*2;ix.push(a,a+1,a+3,a,a+3,a+2)}
 if(o.caps!==false)for(const i of [0,m-1]){const c=V();for(const p of rings[i])c.addScaledVector(p,1/n);const v=V();for(let j=0;j<n;j++)v.add(at(i,j).clone().sub(c).cross(at(i,j+1).clone().sub(c)));v.normalize().multiplyScalar(i?1:-1);const s=pos.length/3;pos.push(c.x,c.y,c.z);nor.push(v.x,v.y,v.z);uv.push(0,0);for(let j=0;j<=n;j++){const p=at(i,j);pos.push(p.x,p.y,p.z);nor.push(v.x,v.y,v.z);uv.push(0,0)}for(let j=0;j<n;j++)i?ix.push(s,s+1+j,s+2+j):ix.push(s,s+2+j,s+1+j)}
 let vol=0;const P=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]);for(let i=0;i<ix.length;i+=3)vol+=P(ix[i]).dot(P(ix[i+1]).cross(P(ix[i+2])));
 if(vol<0){for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}for(let i=0;i<nor.length;i++)nor[i]*=-1}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
/** A four digit wing section from a to b, both shares of the chord. Points [along, up] in chords. A piece that starts behind the nose gets a round nose of its own. */
function foil(th,camber=0,a=0,b=1,n=16){
 const yt=t=>5*th*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4),p=.4,yc=t=>t<p?camber/p/p*(2*p*t-t*t):camber/(1-p)/(1-p)*(1-2*p+2*p*t-t*t),up=[],dn=[];
 for(let i=0;i<=n;i++){const f=i/n,t=a?mix(a,b,f):mix(a,b,1-Math.cos(f*PI/2)),q=Math.max(yt(t),.0012);up.push([t,yc(t)+q]);dn.push([t,yc(t)-q])}
 const out=up.slice().reverse();if(a){const h=(up[0][1]-dn[0][1])/2,m=(up[0][1]+dn[0][1])/2;for(let i=1;i<6;i++){const f=i/6*PI;out.push([a-Math.sin(f)*h*.9,m+Math.cos(f)*h])}out.push(...dn)}else out.push(...dn.slice(1));return out}
const lerp3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
/** Smooth numbers between stations [x, a, b, c]. */
function between(S){const n=S[0].length;return x=>{let i=0;while(i<S.length-2&&x>S[i+1][0])i++;const p=S[Math.max(0,i-1)],a=S[i],b=S[i+1],q=S[Math.min(S.length-1,i+2)],h=b[0]-a[0],t=clamp((x-a[0])/h,0,1),out=[];
 for(let k=1;k<n;k++){const d=(b[k]-a[k])/h,l=i?(a[k]-p[k])/(a[0]-p[0]):d,r=q!==b?(q[k]-b[k])/(q[0]-b[0]):d,ma=l*d<=0?0:2*l*d/(l+d),mb=r*d<=0?0:2*r*d/(r+d);out.push((2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*h*ma+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*h*mb)}return out}}

/* ---------- the airplane ---------- */
/** top, bottom, half width */
const BODY=between([[-6,1.66,1.58,.04],[-5.86,1.82,1.42,.2],[-5.5,1.99,1.29,.36],[-4.8,2.17,1.17,.53],[-4,2.33,1.1,.68],[-3.75,2.4,1.08,.71],[-3.1,2.72,1.07,.78],[-2.4,2.8,1.06,.81],[1.6,2.8,1.06,.81],[2.6,2.76,1.22,.75],[3.8,2.67,1.6,.55],[5,2.57,2,.32],[5.9,2.5,2.22,.13],[6.05,2.44,2.3,.05]]);
/** A point on the fuselage. a runs from the top (0) over the left side (90) to the belly (180), in degrees. */
const hull=(x,a,off=0)=>{const [t,b,w]=BODY(x),y=(t+b)*.5+(t-b)*.03,s=Math.sin(a*RAD),c=Math.cos(a*RAD),h=c>0?t-y:y-b,k=(Math.abs(s)**2.35+Math.abs(c)**2.35)**(-1/2.35);return V(x,y+c*k*(h+off),s*k*(w+off))};
const wingAt=s=>({x:mix(-1.02,-.42,s),y:mix(1.24,2.02,s),z:mix(.55,8,s),c:mix(2.35,1.12,s),t:mix(.17,.12,s)});   // s: 0 at the root, 1 at the tip
Rig.Plane=(k,part,o={})=>{
 const pre=o.pre||'',nm=n=>pre?pre+n[0].toUpperCase()+n.slice(1):n,P={part:{}},tilt=part(nm('airplane'),0,o.y??1.9,0);tilt.group.userData.keep=true;tilt.group.rotation.order='YZX';P.tilt=tilt.group;
 const b=tilt.at(0,-1.9,0),pt=(n,...a)=>{const q=b.part(nm(n),...a);q.group.userData.keep=true;P.part[n]=q.group;return q},jet=!!o.jet;
 // fuselage
 const f=pt('fuselage'),rings=[];for(let i=0;i<=46;i++){const x=mix(-6,6.05,i/46),r=[];for(let j=0;j<40;j++)r.push(hull(x,j*9));rings.push(r)}f.add(loft(rings),WHITE);
 /** A piece laid on the skin: a window, a stripe, a door. */
 const lay=(q,m,x0,x1,a0,a1,off=.006,round=.8,nu=14,nv=10)=>q.add(skinOf(nu,nv,(u,v)=>{const a=u*2-1,b1=v*2-1,s=a*Math.sqrt(1-b1*b1/2*round),t=b1*Math.sqrt(1-a*a/2*round),l=(1-round)+round;const p=hull(mix(x0,x1,(s*l+1)/2),mix(a0,a1,(t*l+1)/2),off);return[p.x,p.y,p.z]},null,a0<a1),m);
 for(const e of [1,-1]){const A=(a,c)=>[e*a,e*c];
  lay(f,NAVY,-5.7,5.6,...A(103,117),.005,0,60,3);lay(f,RED,-5.7,5.7,...A(99,101.4),.005,0,60,2);
  for(let i=0;i<6;i++){const x=-2.15+i*.62;lay(f,ALU,x-.21,x+.21,...A(52,84),.007,.9);lay(f,DARK,x-.165,x+.165,...A(55.5,80.5),.012,.9)}
  lay(f,DARK,-3.72,-3.06,...A(4,47),.01,.35,14,14);lay(f,DARK,-3.38,-2.66,...A(51,82),.01,.45,14,14)}
 lay(f,['paint',{color:'#cfd6da',rough:.35}],-5.75,-5.05,-60,60,.004,.7);
 if(o.door!==false){const d=pt('cabinDoor');lay(d,ALU,1.42,2.16,46,139,.009,.35,16,20);lay(d,WHITE,1.46,2.12,48,137,.014,.35,16,20);lay(d,DARK,1.64,1.94,56,78,.018,.9);d.box('steel',.16,.03,.05,2,hull(2,100).y,hull(2,100).z+.03,{r:.01})}
 // wings
 P.ail=[];P.flap=[];
 /** One piece of a wing or tail between two places along it. mirror: the right side. */
 const strip=(q,m,at,s0,s1,a,b1,n,mirror,inv,upright)=>{const R=[];for(let i=0;i<=n;i++){const w=at(mix(s0,s1,i/n)),r=foil(w.t,w.m||0,a,b1).map(([u,v])=>{const p=upright?V(w.x+u*w.c,w.y,v*w.c):V(w.x+u*w.c,w.y+v*w.c,mirror?-w.z:w.z);return inv?p.applyMatrix4(inv):p});R.push(r)}return q.add(loft(R),m)};
 /** A piece on a hinge. Its own z runs along the hinge, so rotation.z swings it. */
 const hinged=(n,m,at,s0,s1,a,b1,mirror,upright,cut)=>{const h=s=>{const w=at(s);return upright?V(w.x+a*w.c,w.y,0):V(w.x+a*w.c,w.y+(w.m||0)*w.c*.6,mirror?-w.z:w.z)},A=h(s0),B=h(s1),z=B.clone().sub(A).normalize();if(z.z<0)z.negate();const x=V(1,0,0);x.addScaledVector(z,-x.dot(z)).normalize();const y=z.clone().cross(x),M=new T.Matrix4().makeBasis(x,y,z).setPosition(A),hold=b.at();hold.group.userData.keep=true;hold.group.position.copy(A);hold.group.quaternion.setFromRotationMatrix(M);const q=hold.part(nm(n));q.group.userData.keep=true;P.part[n]=q.group;const I=M.clone().invert();if(cut){strip(q,m,at,s0,cut[0],a,b1,1,mirror,I);strip(q,m,at,cut[0],cut[1],a,.9,3,mirror,I);strip(q,m,at,cut[1],s1,a,b1,3,mirror,I)}else strip(q,m,at,s0,s1,a,b1,3,mirror,I,upright);return q};
 const W=s=>({...wingAt(s),m:.02});
 for(const [e,mir] of [['L',false],['R',true]]){
  const w=pt('wing'+e);strip(w,WHITE,W,-.1,.06,0,1,1,mir);strip(w,WHITE,W,.06,.945,0,.715,9,mir);strip(w,WHITE,W,.575,.605,.7,1,1,mir);strip(w,WHITE,W,.94,1,0,1,1,mir);
  const tip=W(1);w.add(loft([0,.35,.65,.86,.97].map(u=>foil(tip.t*Math.sqrt(1-u*u),.02,0,1).map(([x,y])=>V(tip.x+tip.c*(x*(1-u*.35)+u*.27),tip.y+y*tip.c+u*.03,(mir?-1:1)*(tip.z+u*.28))))),WHITE);
  const z=(mir?-1:1)*(tip.z+.2);w.ball(['gloss',{color:mir?'#1fae5c':'#d3202a',glow:mir?'#12b356':'#e01822',emissiveIntensity:.7}],.055,tip.x+.3,tip.y+.02,z+(mir?-.05:.05));
  const boot=[];for(let i=0;i<=10;i++){const s=mix(.06,1,i/10),q=W(s),r=foil(q.t*1.03,.02,0,.055,6).map(([u,v])=>V(q.x+u*q.c-.004,q.y+v*q.c,(mir?-1:1)*q.z));boot.push(r)}w.add(loft(boot),['rubber',{color:'#22272b'}]);
  P.flap.push(hinged('flap'+e,MOVE,W,.065,.572,.72,1,mir).group);P.ail.push(hinged('aileron'+e,MOVE,W,.61,.935,.73,1,mir).group);
  // engine
  const S=mir?-1:1,Z=2.25*S;
  if(!jet){const q=pt('nacelle'+e,0,0,Z),N=between([[-2.72,2,1.62,.2],[-2.6,2.1,1.5,.29],[-2.2,2.18,1.38,.36],[-1,2.2,1.3,.39],[.2,2.06,1.26,.36],[1.2,1.8,1.34,.22],[1.75,1.62,1.5,.05]]),R=[];for(let i=0;i<=22;i++){const x=mix(-2.72,1.75,i/22),[t,c,h]=N(x),y=(t+c)/2,r=[];for(let j=0;j<28;j++){const a=j/28*2*PI;r.push(V(x,y+Math.cos(a)*(t-c)/2,Math.sin(a)*h))}R.push(r)}q.add(loft(R),WHITE);
   q.add(loft([[-2.68,0],[-2.3,.02],[-1.7,.07]].map(([x,u])=>{const r=[];for(let j=0;j<20;j++){const a=j/20*2*PI;r.push(V(x,1.43+u+Math.cos(a)*(.12-u),Math.sin(a)*.22))}return r})),NAVY);q.cyl(['plastic',{color:'#07090a'}],.1,.02,-2.69,1.43,0,{axis:'x'}).scale.z=1.85;
   for(const d of [1,-1])q.tube(['stainless',{color:'#a98f78'}],[[-2.15,1.86,d*.25],[-2.1,1.86,d*.52],[-1.6,1.84,d*.56]],.095,{bend:.16,seg:18});
   const pr=pt('prop'+e,-2.72,1.81,Z);(P.props||(P.props=[])).push(pr.group);pr.lathe('chrome',[[0,.44],[.1,.36,.08],[.2,.1,.1],[.215,-.02],[0,-.02]],0,0,0,{axis:'-x',seg:40});
   for(let i=0;i<4;i++){const h=pr.at(0,0,0,[i*PI/2+PI/4,0,0]),sec=(r0,r1,n)=>{const L=[];for(let j=0;j<=n;j++){const u=mix(r0,r1,j/n),g=(u-.16)/1.06,c=.2*(.55+.75*Math.sin(clamp(g*1.15+.12,0,1)*PI*.8))*(g>.93?1-(g-.93)*5:1),tw=(62-40*Math.sqrt(clamp(g,0,1)))*RAD,s=foil(mix(.3,.07,clamp(g*1.3,0,1)),.03,0,1,7).map(([x,y])=>{const X=(x-.35)*c,Y=y*c;return V(X*Math.sin(tw)-Y*Math.cos(tw),u,X*Math.cos(tw)+Y*Math.sin(tw))});L.push(s)}return loft(L)};
    h.add(sec(.16,1.05,9),['powder',{color:'#23282c'}]);h.add(sec(1.05,1.12,1),['paint',{color:'#d8dcde'}]);h.add(sec(1.12,1.22,2),RED)}}
  else{const q=pt('nacelle'+e,0,0,0),z0=1.22*S,y=2.3;q.lathe(WHITE,[[.3,1.35,.06],[.4,1.3,.05],[.47,.6,.3],[.44,-.6,.3],[.27,-1.35,.02],[.24,-1.33],[.36,-.6,.2],[.33,1.1,.1],[.3,1.35,.05]],2.6,y,z0,{axis:'-x',seg:44});q.lathe(ALU,[[.31,1.37,.05],[.41,1.31,.05],[.43,1.16],[.33,1.16],[.31,1.37]],2.6,y,z0,{axis:'-x',seg:44});q.cyl(['steel',{color:'#4b545b'}],.35,.05,1.6,y,z0,{axis:'x',seg:36});for(let i=0;i<20;i++)q.box('steel',.03,.34,.05,1.55,y+Math.cos(i*PI/10)*.18,z0+Math.sin(i*PI/10)*.18,{r:.006,rot:[-i*PI/10,.5,0]});q.lathe('chrome',[[0,.16],[.07,.06,.05],[.09,-.05],[0,-.05]],1.54,y,z0,{axis:'-x',seg:24});q.cyl(['castIron',{color:'#24282b'}],.2,.3,3.85,y,z0,{axis:'x',r2:.1});
   q.add(loft([.5,.92].map(zz=>foil(.14,0,0,1).map(([u,v])=>V(1.95+u*1.2,y+v*1.2,S*zz)))),WHITE)}}
 // tail
 const fin=s=>({x:mix(3.75,5.25,s),y:mix(2.5,4.62,s),c:mix(2.05,1.02,s),t:.11}),v=pt('fin');strip(v,NAVY,fin,0,1,0,.66,6,false,null,true);v.add(loft([[2.3,2.72,0],[3.2,2.78,.03],[4.1,3.06,.06],[4.55,3.5,.04]].map(([x,y,w])=>[V(x,2.5,-w-.01),V(x,y,-.012),V(x,y,.012),V(x,2.5,w+.01)])),NAVY);
 const cap=fin(1);v.add(loft([0,.5,.85,.97].map(u=>foil(cap.t*Math.sqrt(1-u*u),0,0,.67).map(([x,y])=>V(cap.x+cap.c*(x*(1-u*.2)+u*.14),cap.y+u*.1,y*cap.c)))),NAVY);
 const rud=hinged('rudder',MOVE,fin,.02,.985,.67,1,false,true);P.rud=rud.group;
 const hy=jet?4.5:2.42,stab=s=>({x:mix(4.35,4.95,s)+(jet?.65:0),y:hy+mix(0,.12,s),z:mix(jet?.02:.12,2.9,s),c:mix(1.4,.78,s),t:.1});P.el=[];P.tab=[];
 for(const [e,mir] of [['L',false],['R',true]]){const q=pt('stab'+e);strip(q,WHITE,stab,0,1,0,.62,4,mir);const t=stab(1);q.add(loft([0,.5,.85,.97].map(u=>foil(t.t*Math.sqrt(1-u*u),0,0,1).map(([x,y])=>V(t.x+t.c*(x*(1-u*.3)+u*.2),t.y+y*t.c,(mir?-1:1)*(t.z+.005+u*.14))))),WHITE);
  const el=hinged('elevator'+e,MOVE,stab,.05,.985,.63,1,mir,false,[.08,.5]);P.el.push(el.group);
  // the trim tab rides on the elevator
  const w0=stab(.08),w1=stab(.5),el0=el.group.parent;el0.updateMatrix();const inv=el0.matrix.clone().invert(),A=V(w0.x+w0.c*.9,w0.y,(mir?-1:1)*w0.z),B=V(w1.x+w1.c*.9,w1.y,(mir?-1:1)*w1.z);A.applyMatrix4(inv);B.applyMatrix4(inv);const z=B.clone().sub(A);const len=z.length();z.normalize();if(z.z<0)z.negate();const x=V(1,0,0);x.addScaledVector(z,-x.dot(z)).normalize();const hold=el.at();hold.group.userData.keep=true;hold.group.position.copy(A.clone().add(B).multiplyScalar(.5));hold.group.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));const tb=hold.part(nm('trimTab'+e));tb.group.userData.keep=true;P.part['trimTab'+e]=tb.group;tb.plate(RED,[[0,-.024,.012],[.19,-.008,.004],[.19,.008,.004],[0,.024,.012]],len,0,0,0,{bevel:.004});P.tab.push(tb.group)}
 v.ball(['gloss',{color:'#c9201f'}],.07,5.4,cap.y+.12,0);
 // landing gear
 const wheel=(q,r,w,x,y,z)=>{q.lathe(TIRE,[[r*.55,w*.42,.02],[r*.86,w*.5,.05],[r,w*.3,.06],[r,-w*.3,.06],[r*.86,-w*.5,.05],[r*.55,-w*.42,.02]],x,y,z,{axis:'z',seg:44});q.lathe(['aluminum',{color:'#dfe3e5'}],[[0,w*.3],[r*.2,w*.3,.01],[r*.24,w*.14,.02],[r*.5,w*.2,.02],[r*.57,w*.4,.01],[r*.57,-w*.4,.01],[r*.5,-w*.2,.02],[0,-w*.2]],x,y,z,{axis:'z',seg:36})};
 const g=pt('noseGear',-4.15,0,0);g.group.position.set(-4.15,0,0);P.steer=g.group;wheel(g,.26,.2,.06,.26,0);g.cyl('chrome',.045,.5,-.02,.62,0);g.cyl(WHITE,.075,.62,-.04,1.04,0,{});for(const z of [-.15,.15])g.tube(WHITE,[[-.02,.56,z*.6],[-.02,.5,z],[.05,.27,z]],.03,{bend:.08,seg:10});g.cyl('steel',.03,.36,.05,.26,0,{axis:'z'});const sc=g.at();sc.plate('steel',[[.05,.56,.01],[.24,.68,.02],[.24,.72,.02],[.05,.6,.01]],.08,0,0,0);sc.plate('steel',[[.05,.86,.01],[.24,.72,.02],[.24,.68,.02],[.05,.81,.01]],.08,0,0,0);
 for(const [e,s] of [['L',1],['R',-1]]){const q=pt('mainGear'+e,.42,0,2.25*s);wheel(q,.31,.24,0,.31,s*.17);q.cyl('chrome',.055,.42,0,.55,0);q.cyl(WHITE,.09,.72,0,1.04,0);q.cyl('steel',.045,.34,0,.31,s*.06,{axis:'z'});q.tube('steel',[[.02,.95,0],[-.55,1.32,0]],.04,{seg:10});q.cyl(['castIron',{color:'#4a4e51'}],.17,.08,0,.31,0,{axis:'z'})}
 for(const e of ['L','R']){const s=e==='L'?1:-1,q=pt('gearDoor'+e);q.box(WHITE,1.05,.4,.02,.42,1.12,2.25*s+s*.3,{r:.008,rot:[s*.12,0,0]});q.box(WHITE,1.05,.4,.02,.42,1.12,2.25*s-s*.3,{r:.008,rot:[-s*.12,0,0]})}
 // probes
 const pi=pt('pitotTube');pi.tube(ALU,[[-5.2,1.3,.33],[-5.2,1.02,.38],[-5.62,1.02,.38]],.035,{bend:.09,seg:16});pi.cyl(['plastic',{color:'#050607'}],.017,.01,-5.627,1.02,.38,{axis:'x'});
 const st=pt('staticPort'),sp=hull(3.35,88,.012);st.cyl('chrome',.13,.02,sp.x,sp.y,sp.z,{axis:'z',seg:36});for(const [x,y] of [[0,0],[.045,.045],[-.045,.045],[.045,-.045],[-.045,-.045]])st.cyl(['plastic',{color:'#050607'}],.013,.012,sp.x+x,sp.y+y,sp.z+.008,{axis:'z'});
 if(o.tape){const q=pt('portTape'),c=hull(3.35,88,.03);q.box(['cloth',{color:'#d8262c'}],.52,.3,.012,c.x,c.y,c.z+.012,{r:.005});q.box(['cloth',{color:'#d8262c'}],.16,.52,.01,c.x+.2,c.y-.34,c.z+.02,{r:.005,rot:[0,0,.12]});q.print(Rig.print(260,150,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'REMOVE',w/2,h*.33,56,'#fff',{a:'center',w:800});text(g,'BEFORE FLIGHT',w/2,h*.7,30,'#fff',{a:'center',w:800})},{transparent:true}),.5,.28,c.x,c.y,c.z+.022)}
 /** Positions in degrees, the way a pilot says them: ail + is left wing down, el + is up elevator, rud + is trailing edge left, tab + is tab up. */
 P.set=(s={})=>{const [fl,fr]=P.flap;fl.rotation.z=fr.rotation.z=-(s.flap||0)*RAD;for(const q of P.flap)q.position.x=(s.flap||0)*.004;P.ail[0].rotation.z=(s.ail||0)*RAD;P.ail[1].rotation.z=-(s.ail||0)*RAD*.9;for(const q of P.el)q.rotation.z=(s.el||0)*RAD;for(const q of P.tab)q.rotation.z=(s.tab||0)*RAD;P.rud.rotation.z=(s.rud||0)*RAD*P.rudSign;P.tilt.rotation.set((s.roll||0)*RAD,(s.yaw||0)*RAD,-(s.pitch||0)*RAD);const gear=s.gear!==false;for(const n of ['noseGear','mainGearL','mainGearR','gearDoorL','gearDoorR'])P.part[n].visible=gear;P.steer.rotation.y=(s.steer||0)*RAD;Rig.current?.rig.shade()};
 {const h=P.rud.parent;h.updateMatrix();const q=V(1,0,0).applyQuaternion(new T.Quaternion().setFromAxisAngle(V(0,0,1),.3)).applyQuaternion(h.quaternion);P.rudSign=q.z>0?1:-1}
 P.set({});return P};
Object.assign(Rig.Plane,{loft,foil,hull,wingAt,between,BODY,skins:{WHITE,NAVY,RED,MOVE,DARK,TIRE,ALU,GRAY}});

/* ---------- the air around a wing section ---------- */
const C={mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div:(a,b)=>{const d=b[0]*b[0]+b[1]*b[1]||1e-12;return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]},sqrt:a=>{const r=Math.hypot(...a),s=Math.sqrt((r+a[0])/2),t=Math.sqrt(Math.max(0,(r-a[0])/2));return[s,a[1]<0?-t:t]}};
const MU=[-.1,.1],RR=Math.hypot(1-MU[0],MU[1]),BETA=Math.asin(MU[1]/RR),SCALE=.85;
/** The section itself: the circle MU, RR seen through z + 1/z. */
const outline=(n=90)=>Array.from({length:n},(_,i)=>{const a=-BETA+i/n*2*PI,z=[MU[0]+RR*Math.cos(a),MU[1]+RR*Math.sin(a)],q=C.div([1,0],z);return[(z[0]+q[0])*SCALE,(z[1]+q[1])*SCALE]});
const STALL=16;   // this training wing's own critical angle
const liftOf=a=>{const top=.105*(STALL+3.4);if(a<=STALL-3)return .105*(a+3.4);if(a<=STALL)return mix(.105*(STALL+.4),top*.965,1-((STALL-a)/3)**2);return Math.max(.8,top*.965-(a-STALL)*.2)},dragOf=a=>.022+.0042*liftOf(a)**2*10*.9+(a>STALL?(a-STALL)*.045:0),looseOf=a=>smooth((a-STALL+.4)/3.4);
/** One line of air. y0: how high it comes in. Gives points in the picture with the time they take. */
function streak(y0,al,loose){
 const U=al*RAD,e1=[Math.cos(U),Math.sin(U)],G1=2*RR*Math.sin(U+BETA),out=[],rot=(p,s)=>[p[0]*Math.cos(U)+s*p[1]*Math.sin(U),p[1]*Math.cos(U)-s*p[0]*Math.sin(U)];
 let z=rot([-4.9/SCALE,y0/SCALE],-1),q=C.sqrt([z[0]*z[0]-z[1]*z[1]-4,2*z[0]*z[1]]),A=[(z[0]+q[0])/2,(z[1]+q[1])/2],B=[(z[0]-q[0])/2,(z[1]-q[1])/2],w=Math.hypot(A[0]-MU[0],A[1]-MU[1])>Math.hypot(B[0]-MU[0],B[1]-MU[1])?A:B,t=0;
 const vel=w=>{const d=[w[0]-MU[0],w[1]-MU[1]],d2=C.mul(d,d),a=C.div([RR*RR*e1[0],RR*RR*e1[1]],d2),b=C.div([0,G1],d),g=[e1[0]-a[0]+b[0],-e1[1]-a[1]+b[1]],w2=C.mul(w,w),m=C.div([1,0],w2),j=[1-m[0],-m[1]],J=j[0]*j[0]+j[1]*j[1];return{v:[g[0]/Math.max(J,.02),-g[1]/Math.max(J,.02)],sp:Math.hypot(...g)/Math.sqrt(Math.max(J,.02))}};
 for(let i=0;i<420;i++){const m=C.div([1,0],w),p=rot([(w[0]+m[0])*SCALE,(w[1]+m[1])*SCALE],1),k=vel(w);if(!i||Math.hypot(p[0]-out.at(-1)[0],p[1]-out.at(-1)[1])>.05)out.push([p[0],p[1],t,k.sp]);if(p[0]>5.4)break;const h=Math.min(.06,.05/Math.hypot(...k.v)),n=vel([w[0]+k.v[0]*h/2,w[1]+k.v[1]*h/2]);w=[w[0]+n.v[0]*h,w[1]+n.v[1]*h];const D=Math.hypot(w[0]-MU[0],w[1]-MU[1]);if(D<RR*1.004){w=[MU[0]+(w[0]-MU[0])/D*RR*1.004,MU[1]+(w[1]-MU[1])/D*RR*1.004]}t+=h}
 // behind the stall the air above leaves the wing near its nose and never comes back down to it
 if(loose>0){const nose=[-1.75*Math.cos(U),1.75*Math.sin(U)];const above=out.some(p=>Math.abs(p[0])<.25&&p[1]>-.0);if(above){const lead=out.reduce((a,p)=>p[0]<nose[0]+.35?p:a,out[0]);for(const p of out)if(p[0]>lead[0]){const d=p[0]-lead[0],free=lead[1]+.3*(1-Math.exp(-d*1.3))-.035*d;p[1]=mix(p[1],Math.max(p[1],free),loose);p[3]=mix(p[3],1.05,loose*smooth(d))}}}
 return out}

const TOP=1.6,DIAL='#0d1216';
/** A round gauge. a runs clockwise from the top, in turns. */
function dial(g,x,y,r,q){
 const P=(t,k)=>{const a=(t-.25)*2*PI;return[x+Math.cos(a)*r*k,y+Math.sin(a)*r*k]},at=v=>mix(q.from,q.to,(clamp(v,q.min,q.max)-q.min)/(q.max-q.min));
 g.fillStyle='#05080a';g.beginPath();g.arc(x,y,r*1.08,0,7);g.fill();g.fillStyle=DIAL;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 for(const [a,b,c] of q.arcs||[]){g.strokeStyle=c;g.lineWidth=r*.07;g.beginPath();g.arc(x,y,r*.93,(at(a)-.25)*2*PI,(at(b)-.25)*2*PI);g.stroke()}
 const n=Math.round((q.max-q.min)/q.step);for(let i=0;i<=n*(q.sub||2);i++){const v=q.min+i*q.step/(q.sub||2),big=i%(q.sub||2)===0,[a,b]=P(at(v),.98),[c,d]=P(at(v),big?.84:.9);g.strokeStyle='#f2f5f6';g.lineWidth=big?r*.03:r*.015;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();if(big&&!(q.wrap&&i===n*(q.sub||2))){const [e,f]=P(at(v),.68);text(g,String(q.say?q.say(v):v),e,f,r*.17,'#f2f5f6',{a:'center'})}}
 text(g,q.name,x,y-r*.36,r*(q.name.length>12?.1:.125),'#f2f5f6',{a:'center',w:800});if(q.unit)text(g,q.unit,x,y+r*.38,r*.11,'#c6d0d5',{a:'center'});
 for(const [v,l,w,c] of q.hands||[[q.v,.8,.05,'#ffffff']]){const t=q.wrap?q.from+((v-q.min)/(q.max-q.min))*(q.to-q.from):at(v),[a,b]=P(t,l),[c1,d]=P(t+.5,.18);g.strokeStyle=c;g.lineWidth=r*w;g.lineCap='round';g.beginPath();g.moveTo(c1,d);g.lineTo(a,b);g.stroke()}
 g.fillStyle='#2b343a';g.beginPath();g.arc(x,y,r*.08,0,7);g.fill()}
const num=v=>Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g,',');
const FACES={
 air:(g,q)=>{dial(g,300,310,235,{name:'AIRSPEED',unit:'KNOTS',min:0,max:280,step:40,sub:4,from:0,to:.9,arcs:[[80,150,'#ffffff'],[100,220,'#2fbf66'],[220,250,'#f2c230'],[249,252,'#e33']],v:q.ias??180});dial(g,850,310,235,{name:'ALTITUDE',unit:'FEET x 100',min:0,max:10,step:1,sub:5,from:0,to:1,wrap:true,hands:[[(q.alt??6000)/1000%10,.52,.075,'#ffffff'],[(q.alt??6000)/100%10,.84,.045,'#ffffff']]});dial(g,1400,310,235,{name:'VERTICAL SPEED',unit:'1,000 FEET A MINUTE',min:-2,max:2,step:1,sub:5,from:-.68,to:.18,say:v=>Math.abs(v),v:(q.vs??0)/1000});
  g.fillStyle='#05080a';g.fillRect(712,592,276,62);text(g,num(q.alt??6000)+' FT',850,624,42,'#ffe9a8',{a:'center'});g.fillStyle='#05080a';g.fillRect(190,592,220,62);text(g,Math.round(q.ias??180)+' KT',300,624,42,'#ffe9a8',{a:'center'});g.fillStyle='#05080a';g.fillRect(1255,592,290,62);text(g,(q.vs>0?'+':'')+num(q.vs??0)+' FPM',1400,624,42,'#ffe9a8',{a:'center'})},
 elec:(g,q)=>{dial(g,300,310,235,{name:'BUS VOLTS',unit:'VOLTS DC',min:16,max:32,step:4,sub:4,from:-.36,to:.36,arcs:[[27,29.5,'#2fbf66']],v:q.volts??28});dial(g,850,310,235,{name:'BATTERY',unit:'AMPS',min:-60,max:60,step:20,sub:2,from:-.36,to:.36,v:q.amps??5});
  const lamp=(x,y,t,on,c)=>{g.fillStyle=on?c:'#1a2025';g.fillRect(x,y,330,108);text(g,t,x+165,y+57,40,on?'#120c04':'#5d6a72',{a:'center',w:800})};lamp(1235,140,'L GEN OFF',q.genL===false,'#ffb52e');lamp(1235,270,'R GEN OFF',q.genR===false,'#ffb52e');lamp(1235,400,'BATTERY ON',true,'#58d68d')},
 cabin:(g,q)=>{dial(g,300,310,235,{name:'CABIN ALTITUDE',unit:'1,000 FEET',min:0,max:30,step:5,sub:5,from:-.38,to:.38,arcs:[[0,8.2,'#2fbf66'],[10,30,'#e8a21c']],v:(q.cabin??8000)/1000});dial(g,850,310,235,{name:'DIFFERENTIAL',unit:'PSI, CABIN OVER OUTSIDE',min:0,max:8,step:1,sub:2,from:-.38,to:.38,arcs:[[0,6.2,'#2fbf66'],[6.2,8,'#e33']],v:q.diff??6.1});
  text(g,'OUTSIDE',1190,150,40,'#8fa0aa');text(g,'28,000 FT',1190,205,58,'#fff',{w:800});text(g,'4.8 psi',1190,268,50,'#ffe9a8');text(g,'IN THE CABIN',1190,370,40,'#8fa0aa');text(g,num(Math.round((q.cabin??8000)/100)*100)+' FT',1190,425,58,'#fff',{w:800});text(g,(q.psi??10.9).toFixed(1)+' psi',1190,488,50,'#ffe9a8')}};

G['how-it-flies']=()=>{
 const S={},H={S},flow=[];const out=Rig.gear((k,part)=>{
  const st=stations(part,S);
  { // the airplane on a stand
   const s=st('planeSet',0,-1.64,0);const base=s.part('stand');base.cyl(GRAY,1.7,.16,0,.08,0,{seg:64,bevel:.05});base.cyl('chrome',.11,4.02,0,2.1,0);base.cyl('chrome',.2,.1,0,4.1,0);
   const pl=s.at(0,3.1,0),A=H.A=Rig.Plane(pl,pl.part,{tape:true});pl.group.userData.keep=true;
   // three axes, each with its curved arrow
   H.ax={};const ring=(n,c,pts)=>{const q=pl.part(n,0,1.9,0);q.group.userData.keep=true;const m=['plastic',{color:c,glow:c,emissiveIntensity:.35}];q.tube(m,pts,.035,{seg:10});H.ax[n]=q.group;return[q,m]};
   {const [q,m]=ring('axisRoll','#ffb347',[[-8.2,0,0],[7.6,0,0]]);q.lathe(m,[[0,.35],[.16,0],[0,0]],-8.2,0,0,{axis:'-x'})}{const [q,m]=ring('axisPitch','#5fd3a0',[[0,0,-9.2],[0,0,9.2]]);q.lathe(m,[[0,.35],[.16,0],[0,0]],0,0,9.2,{axis:'z'})}{const [q,m]=ring('axisYaw','#7db7ff',[[0,-1.4,0],[0,4.4,0]]);q.lathe(m,[[0,.35],[.16,0],[0,0]],0,4.4,0)}
   // the center of lift and the center of gravity, for the step about stability
   const cl=pl.part('liftMark',.15,2.95,0);cl.group.userData.keep=true;cl.tube(['plastic',{color:'#35c987',glow:'#1d9b63',emissiveIntensity:.4}],[[0,0,0],[0,1.6,0]],.07,{seg:14});cl.lathe(['plastic',{color:'#35c987',glow:'#1d9b63',emissiveIntensity:.4}],[[0,.5],[.22,0,.02],[0,0]],0,1.55,0,{seg:28});H.lift=cl.group;
   const td=pl.part('tailMark',5.2,2.4,0);td.group.userData.keep=true;for(const z of [-1.3,1.3]){td.tube(['plastic',{color:'#ffb347',glow:'#c97a1c',emissiveIntensity:.4}],[[0,-.05,z],[0,-.75,z]],.05,{seg:12});td.lathe(['plastic',{color:'#ffb347',glow:'#c97a1c',emissiveIntensity:.4}],[[0,.35],[.15,0,.02],[0,0]],0,-.72,z,{axis:'-y',seg:24})}H.tail=td.group;
   const cg=s.part('cgMark');cg.group.userData.keep=true;const disc=Rig.print(256,256,(g,w)=>{g.clearRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle=i%2?'#f4f4f0':'#15191c';g.beginPath();g.moveTo(128,128);g.arc(128,128,120,i*PI/2,(i+1)*PI/2);g.fill()}g.strokeStyle='#ffcf4a';g.lineWidth=14;g.beginPath();g.arc(128,128,120,0,7);g.stroke()},{transparent:true});cg.cyl(['plastic',{color:'#ffcf4a'}],.42,.1,0,0,0,{axis:'z',seg:44});cg.print(disc,.84,.84,0,0,.056);H.cg=cg.group;
   // the systems inside
   const I=s.at(0,3.1,0);H.sysG={};const grp=n=>{const q=I.at();q.group.userData.keep=true;H.sysG[n]=q.group;return q};
   {const q=grp('fuel'),amber=['plastic',{color:'#e09a2c',rough:.2,transparent:true,opacity:.86}],lead=['plastic',{color:'#f0b548',glow:'#8a5a10',emissiveIntensity:.35}];
    const t=q.part('fuelTank');for(const m of [1,-1])t.add(loft([.3,.4,.55,.7,.9].map(u=>{const w=wingAt(u);return foil(w.t*.8,.02,.1,.6,8).map(([a,b])=>V(w.x+a*w.c,w.y+b*w.c,m*w.z))})),amber);
    for(const m of [1,-1]){const w=(...p)=>p.map(([x,y,z])=>[x,y,z*m]);q.tube(lead,w([-.25,1.5,2.7],[-.25,1.46,1.75]),.045,{seg:10});q.tube(lead,w([-.45,1.46,1.62],[-1.05,1.52,1.62],[-1.05,1.7,2.0]),.045,{seg:10,bend:.12});q.tube(lead,w([-1.12,1.76,2.16],[-1.5,1.78,2.25],[-1.95,1.78,2.25]),.045,{seg:10})}
    const p=q.part('boostPump',-.3,1.46,1.68);p.cyl(['paint',{color:'#3f8f5f'}],.15,.3,0,0,0,{seg:28});p.cyl('steel',.19,.05,0,-.14,0,{seg:28});p.cyl('steel',.05,.1,0,.2,0);
    const f=q.part('fuelStrainer',-1.12,1.68,2.12);f.cyl(['paint',{color:'#3f6fb0'}],.13,.22,0,-.02,0,{seg:28});f.cyl('steel',.16,.08,0,.13,0,{seg:28});f.cyl('steel',.03,.1,0,-.18,0);
    const e=q.part('enginePump',-2.05,1.78,2.25);e.cyl(['paint',{color:'#b5453f'}],.17,.26,0,0,0,{axis:'x',seg:28});e.box('steel',.12,.16,.3,.12,0,0,{r:.03});const m2=q.at();m2.cyl(['paint',{color:'#b5453f'}],.17,.26,-2.05,1.78,-2.25,{axis:'x'});m2.cyl(['paint',{color:'#3f8f5f'}],.15,.3,-.3,1.46,-1.68)}
   {const q=grp('cabin'),v=q.part('cabinVessel'),R=[];for(let i=0;i<=16;i++){const x=mix(-3.9,2.7,i/16),e=i===0||i===16?.7:i===1||i===15?.92:1,r=[];for(let j=0;j<30;j++){const p=hull(x,j*12,-.07),[t,b]=BODY(x),y=(t+b)/2;r.push(V(x,y+(p.y-y)*e,p.z*e))}R.push(r)}v.add(loft(R),['plastic',{color:'#7fd6b0',rough:.3,transparent:true,opacity:.34}]);
    for(const m of [1,-1])q.tube(['plastic',{color:'#e8783a',glow:'#a3420f',emissiveIntensity:.4}],[[-1.4,1.75,2.25*m],[-.75,1.55,1.9*m],[-.75,1.35,.55*m]],.06,{seg:12,bend:.2});const o=q.part('outflowValve',2.74,1.75,0);o.cyl(ALU,.26,.08,0,0,0,{axis:'x',seg:36});o.cyl(['paint',{color:'#d24638'}],.17,.06,.06,0,0,{axis:'x',seg:30})}
   {const q=grp('pitot');const c=['plastic',{color:'#ffb347',glow:'#a8650f',emissiveIntensity:.5}],d=['plastic',{color:'#66d1ff',glow:'#1c7fb0',emissiveIntensity:.5}];q.tube(c,[[-5.2,1.3,.3],[-5,1.6,.2],[-3.95,1.95,.1]],.028,{seg:8,bend:.2});q.tube(d,[[3.35,2.1,.55],[3.1,1.35,.3],[-3.4,1.35,.3],[-3.95,1.85,-.1]],.028,{seg:8,bend:.3});const p=q.part('dash',-3.95,2,0);p.box(DARK,.12,.5,1.05,0,0,0,{r:.04})}
   {const q=grp('hydro');const r=q.part('powerPack',-4.6,1.6,0);r.box(['paint',{color:'#c24a3c'}],.5,.32,.4,0,0,0,{r:.05});r.cyl('steel',.12,.3,.1,.24,0);for(const z of [2.25,-2.25])q.tube(['plastic',{color:'#d84b52',glow:'#8a1d22',emissiveIntensity:.4}],[[-4.4,1.5,z*.05],[-.2,1.22,z*.1],[.2,1.25,z*.95]],.03,{seg:8,bend:.3})}
   {const q=grp('elec');const r=q.part('battery',-4.75,1.62,.1);r.box(['plastic',{color:'#22282c'}],.42,.34,.34,0,0,0,{r:.03});for(const z of [-.1,.1])r.cyl('brass',.03,.06,0,.2,z);for(const m of [1,-1]){const g=q.part(m>0?'genL':'genR',-1.75,1.85,2.25*m);g.cyl(['copper',{color:'#c98a55'}],.16,.34,0,0,0,{axis:'x',seg:28});q.tube(['plastic',{color:'#f0d24a',glow:'#8f7510',emissiveIntensity:.4}],[[-1.6,1.8,2.25*m],[-1.2,1.35,1.4*m],[-3.4,1.35,.2*m]],.028,{seg:8,bend:.3})}const b=q.part('bus',-3.6,1.4,0);b.box('copper',.16,.08,.8,0,0,0,{r:.02})}
  }
  { // the wing section in the tunnel
   const s=st('foilSet',0,1.7,0),w=s.part('tunnel');w.box(['paint',{color:'#16222b',rough:.8}],11,5.2,.1,0,0,-1.1,{r:.02});for(const y of [-2.66,2.66])w.box(['aluminum',{color:'#8b969d'}],11.2,.14,2.3,0,y,0,{r:.03});for(const x of [-5.55,5.55])for(const z of [-1,1])w.box(['aluminum',{color:'#8b969d'}],.14,5.2,.14,x,0,z,{r:.03});for(const x of [-4.6,4.6])w.box(GRAY,.3,.6,1.6,x,-3.02,0,{r:.04});
   const p=s.part('wingSection');p.group.userData.keep=true;H.sec=p.group;const pts=outline();p.add(loft([-.95,.5].map(z=>pts.map(([x,y])=>V(x,y,z)))),['paint',{color:'#dfe5e8',rough:.35}]);p.print(new T.MeshBasicMaterial({color:'#ffcf4a'}),3.5,.03,.05,-.02,.52);p.cyl('chrome',.09,.5,-.2,.05,-1.05,{axis:'z'});
   const mk=(n,c)=>{const q=s.part(n);q.group.userData.keep=true;const m=['plastic',{color:c,glow:c,emissiveIntensity:.5}],bar=q.at();bar.group.userData.keep=true;bar.cyl(m,.075,1,0,.5,0,{seg:18,bevel:.01});const tip=q.at();tip.group.userData.keep=true;tip.lathe(m,[[0,.42],[.2,0,.02],[0,0]],0,0,0,{seg:28});H[n]=q.group;return(L)=>{bar.group.scale.y=Math.max(L,.01);tip.group.position.y=L}};
   H.liftBar=mk('liftArrow','#35d08a');H.dragBar=mk('dragArrow','#ff8a5c');
   const dash=Rig.print(256,16,(g,W,h)=>{g.clearRect(0,0,W,h);g.fillStyle='rgba(255,255,255,.34)';g.fillRect(0,0,W,h);g.fillStyle='#fff';g.fillRect(0,0,W*.42,h)});const map=dash.map;map.wrapS=map.wrapT=T.RepeatWrapping;
   const M=H.flowMat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}),box=s.at(0,0,.56);box.group.userData.keep=true;
   for(let i=0;i<17;i++){const g=new T.BufferGeometry,N=240;g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(N*4),2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*6),3));const ix=[];for(let j=0;j<N-1;j++)ix.push(j*2,j*2+1,j*2+2,j*2+2,j*2+1,j*2+3);g.setIndex(ix);const m=new T.Mesh(g,M);m.frustumCulled=false;m.userData.keep=m.userData.ghost=m.userData.loose=m.userData.flow=true;m.raycast=()=>{};box.group.add(m);flow.push({g,N,y:-2.35+i*.29+.012})}
   // eddies
   H.eddies=[];for(let i=0;i<5;i++){const pts=[];for(let j=0;j<=44;j++){const a=j/44*PI*4.2,r=.05+.36*j/44;pts.push(V(Math.cos(a)*r,Math.sin(a)*r*.8,0))}const q=s.at(0,0,.6);q.group.userData.keep=true;const m=q.tube(['plastic',{color:'#ff9a6b',glow:'#ff7a44',emissiveIntensity:.6,transparent:true,opacity:.9}],pts,.022,{soft:true,seg:6,steps:60});m.userData.ghost=true;H.eddies.push(q.group)}
   const cool=new T.Color('#57c8ff'),mid=new T.Color('#e9f4f8'),slow=new T.Color('#ffb066'),K=new T.Color;
   H.alpha=a=>{H.aoa=a;H.loose=looseOf(a);H.cl=liftOf(a);H.liftPct=H.cl/liftOf(6)*100;H.cd=dragOf(a);H.sec.rotation.z=-a*RAD;H.liftBar(H.cl*1.05);H.dragBar(H.cd*3.2);
    for(const f of flow){const L=streak(f.y,a,H.loose),p=f.g.attributes.position,u=f.g.attributes.uv,c=f.g.attributes.color;for(let j=0;j<f.N;j++){const q=L[Math.min(j,L.length-1)],r=L[Math.min(j+1,L.length-1)],e=L[Math.max(0,Math.min(j,L.length-1)-1)],dx=r[0]-e[0],dy=r[1]-e[1],d=Math.hypot(dx,dy)||1,h=.026;p.setXYZ(j*2,q[0]-dy/d*h,q[1]+dx/d*h,0);p.setXYZ(j*2+1,q[0]+dy/d*h,q[1]-dx/d*h,0);u.setXY(j*2,q[2]*1.5,0);u.setXY(j*2+1,q[2]*1.5,1);const v=q[3];v>1?K.copy(mid).lerp(cool,clamp((v-1.05)*1.5,0,1)):K.copy(mid).lerp(slow,clamp((.93-v)*1.8,0,1));c.setXYZ(j*2,K.r,K.g,K.b);c.setXYZ(j*2+1,K.r,K.g,K.b)}p.needsUpdate=u.needsUpdate=c.needsUpdate=true}
    H.eddies.forEach(q=>q.visible=H.loose>.15);Rig.current?.rig.shade()};
   {const l=H.liftArrow;l.position.set(-.45,.35,.75);const d=H.dragArrow;d.position.set(.4,.1,.75);d.rotation.z=-PI/2}
   H.stir=(dt,t)=>{if(!S.foilSet.visible)return;map.offset.x-=dt*.9;H.eddies.forEach((q,i)=>{const u=((t*.22+i/5)%1),x=mix(-.7,3.6,u),s=.5+u*1.15;q.position.set(x,mix(.85,.25,u)+.1*Math.sin(i*2.1),.6);q.rotation.z=-t*3.4-i;q.scale.setScalar(s*(H.loose||0))})}}
  { // a hydraulic system laid out on a trainer board
   const s=st('hydSet',0,-1.64,0),f=s.part('board');f.box(['powder',{color:'#e4e7e6'}],9.6,5,.14,0,3.5,-.4,{r:.05});for(const x of [-4.2,4.2]){f.box(GRAY,.2,6,.2,x,3,-.55,{r:.04});f.box(GRAY,.24,.16,2.6,x,.08,-.2,{r:.04})}
   const redP=['copper',{color:'#c9655a'}],low=['copper',{color:'#7fa3bd'}],T1=(m,p)=>s.tube(m,p,.07,{bend:.22,seg:14});
   T1(low,[[-3.4,4.1,0],[-3.4,2.1,0],[-2.6,2.1,0]]);T1(redP,[[-1.75,2.1,0],[-.65,2.1,0]]);T1(redP,[[.05,2.1,0],[1.85,2.1,0],[1.85,2.65,0]]);T1(redP,[[.9,2.1,0],[.9,3.05,0]]);T1(low,[[.9,3.75,0],[.9,4.9,0],[-2.9,4.9,0]]);T1(low,[[1.5,3.45,0],[1.5,4.9,0],[.9,4.9,0]]);T1(redP,[[2.15,3.45,0],[2.15,4.35,0],[2.3,4.35,0]]);T1(low,[[2.3,2.9,0],[3.95,2.9,0],[3.95,4.1,0]]);
   const lab=(t,x,y)=>s.print(Rig.print(460,90,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,t,w/2,h/2,58,'#1b2830',{a:'center',w:800})},{transparent:true}),1.45,.284,x,y,-.32);
   const r=s.part('reservoir',-3.4,4.6,0);r.cyl(ALU,.5,1,0,0,0,{seg:44,bevel:.08});r.cyl('steel',.16,.14,0,.56,0);r.box(['glass',{color:'#d8574e',clear:.8}],.1,.7,.05,0,0,.5,{r:.02});
   const p=s.part('hydPump',-2.2,2.1,0);p.cyl(['paint',{color:'#2f5f8f'}],.42,.62,0,0,0,{axis:'z',seg:40,bevel:.05});p.cyl('steel',.24,.2,0,0,.4,{axis:'z',seg:30});p.box(['paint',{color:'#2f5f8f'}],.9,.3,.4,0,0,0,{r:.05});p.cyl(GRAY,.32,.7,0,0,-.0,{axis:'z'});
   const fl=s.part('hydFilter',-.3,2.1,0);fl.box(ALU,.72,.32,.42,0,0,0,{r:.05});fl.cyl(['paint',{color:'#d7b23c'}],.24,.72,0,-.48,0,{seg:36,bevel:.06});
   const v=s.part('reliefValve',.9,3.4,0);v.cyl('brass',.2,.62,0,0,0,{seg:6,bevel:.03});v.cyl('steel',.13,.2,0,.4,0,{seg:6});v.cyl('steel',.1,.14,0,-.36,0);const pop=v.at();pop.group.userData.keep=true;pop.helix('steel',.12,.07,5,.018,.36,-.18,0);pop.cyl('steel',.15,.05,.36,-.2,0);v.sleeve(['glass',{clear:.3}],.2,.6,.03,.36,0,0);v.box('brass',.3,.14,.2,.2,-.28,0,{r:.03});H.poppet=pop.group;
   const q=s.part('selectorValve',1.9,3.05,0);q.box(ALU,1.05,.7,.55,0,0,0,{r:.06});const lv=q.at(0,.1,.3,[0,0,.5]);lv.group.userData.keep=true;lv.cyl('steel',.05,.75,0,.4,.05);lv.ball(['gloss',{color:'#b9252c'}],.13,0,.8,.05);H.lever=lv.group;
   const a=s.part('actuator',3.1,4.35,0);a.cyl(ALU,.34,1.7,0,0,0,{axis:'x',seg:40,bevel:.05});a.cyl('steel',.38,.16,-.8,0,0,{axis:'x',seg:40});a.cyl('steel',.38,.16,.8,0,0,{axis:'x',seg:40});const rod=a.at();rod.group.userData.keep=true;rod.cyl('chrome',.12,1.5,.75,0,0,{axis:'x'});rod.cyl('steel',.2,.16,1.5,0,0,{axis:'z'});H.rod=rod.group;
   const ga=live(300,300,(g,w,h,o)=>{g.clearRect(0,0,w,h);dial(g,150,150,136,{name:'PSI',min:0,max:4,step:1,sub:4,from:-.36,to:.36,say:v=>v?v+',000':'0',arcs:[[2.8,3.2,'#2fbf66'],[3.4,4,'#e33']],v:(o.psi??3000)/1000})});const gz=s.part('pressureGauge',.9,1.25,0);gz.cyl('steel',.5,.18,0,0,-.05,{axis:'z',seg:48});ga.m.transparent=true;gz.print(ga.m,.92,.92,0,0,.05);gz.cyl('steel',.05,.4,0,.65,0);H.psi=(v,open)=>{H.pressure=v;ga.set({psi:v});H.poppet.position.y=open?.16:0;H.poppet.scale.y=open?.8:1};
   lab('RESERVOIR',-2.05,4.55);lab('PUMP',-2.2,1.32);lab('FILTER',-.3,2.55);lab('SELECTOR',2.95,2.35);lab('ACTUATOR',3.1,3.72)}
  { // instruments
   const s=st('panelSet',0,1.7,0),p=s.part('panel');p.box(['powder',{color:'#2a3238'}],8.6,3.6,.24,0,0,-.15,{r:.12});p.box(GRAY,.3,2.6,.3,-3.4,-2.2,-.4,{r:.04});p.box(GRAY,.3,2.6,.3,3.4,-2.2,-.4,{r:.04});for(const x of [-4.05,4.05])for(const y of [-1.55,1.55])p.cyl('steel',.07,.04,x,y,-.02,{axis:'z'});
   const face=live(1700,660,(g,w,h,q)=>{g.fillStyle='#2a3238';g.fillRect(0,0,w,h);FACES[q.kind||'air'](g,q)},{glow:.42});p.print(face.m,8,3.106,0,0,-.02);for(const x of [300,850,1400]){const m=p.ring(['steel',{color:'#59646c'}],1.18,.05,(x-850)/1700*8,20/660*3.106,.0,{axis:'z',seg:64});m.userData.keep=true;(H.bez||(H.bez=[])).push(m)}
   H.show=q=>{H.say={...H.say,...q};face.set(H.say)}}
 },{scale:1});
 H.group=out;
 const A=H.A;let state={};
 /** Move the airplane. Only what is named changes. */
 H.fly=(q={})=>{state={...state,...q};H.now=state;A.set(state);H.cg.position.x=H.cgx??H.cg.position.x;Rig.current?.rig.shade()};
 H.attach=rig=>{H.rig=rig;rig.world.attach(H.cg);rig.tick((dt,t)=>{H.stir(Math.min(dt,.05),t);if(S.planeSet.visible&&H.spin)for(const p of A.props)p.rotation.x+=dt*H.spin})};
 const SKIN=['fuselage','cabinDoor','wingL','wingR','nacelleL','nacelleR','flapL','flapR'];let clear=false;
 /** Look inside. n: fuel, cabin, pitot, hydro, elec, or nothing. */
 H.inside=(n,ms=0)=>{for(const k in H.sysG)H.sysG[k].visible=k===n;if(!!n!==clear&&H.rig){clear=!!n;H.rig.glass(SKIN,clear,ms)}};
 H.CG={y:TOP+.04-1.64+3.1+1.9,ahead:-.75,at:.15,behind:1.15};
 H.scene=(name,o={})=>{S.only(name);H.at=name;state={gear:false,flap:0,ail:0,el:0,rud:0,tab:0,roll:0,pitch:0,yaw:0,...o.fly};H.spin=o.spin??0;H.fly();H.inside(o.inside||null);for(const n in H.ax)H.ax[n].visible=(o.axes||[]).includes(n);H.lift.visible=H.tail.visible=!!o.cg;H.cg.visible=!!o.cg;if(o.cg)H.cg.position.set(-2.6,H.CG.y-2.6,2.9);A.part.portTape.visible=!!o.tape;
  H.alpha(o.alpha??2);H.psi(o.psi??3000,false);H.rod.position.x=o.rod??0;H.lever.rotation.z=.5;H.say={};H.show({kind:'air',...o.show});H.bez[2].visible=(o.show?.kind||'air')==='air'};
 return H};
Object.assign(Rig.Kit,{dial});
const side=(n,l,r)=>Object.fromEntries([['L',l],['R',r]].map(([e,t])=>[n+e,t]));
Object.assign(Rig.PARTS||(Rig.PARTS={}),{airplane:['Training airplane','A light twin with two turboprop engines.'],stand:['Stand','It holds the model.'],fuselage:['Fuselage','The body. People, cargo and most systems ride in it.'],cabinDoor:['Cabin door','It has to seal, because the cabin holds pressure.'],
 ...side('wing',['Left wing','It makes lift and holds fuel.'],['Right wing','It makes lift and holds fuel.']),...side('flap',['Left flap','It adds lift and drag for slow flight.'],['Right flap','It adds lift and drag for slow flight.']),...side('aileron',['Left aileron','It rolls the airplane.'],['Right aileron','It rolls the airplane.']),...side('nacelle',['Left engine','A gas turbine that turns a propeller.'],['Right engine','A gas turbine that turns a propeller.']),...side('prop',['Left propeller','It pulls the airplane forward.'],['Right propeller','It pulls the airplane forward.']),...side('stab',['Horizontal stabilizer','It holds the tail steady.'],['Horizontal stabilizer','It holds the tail steady.']),...side('elevator',['Elevator','It moves the nose up and down.'],['Elevator','It moves the nose up and down.']),...side('trimTab',['Trim tab','A small surface that holds the elevator for the pilot.'],['Trim tab','A small surface that holds the elevator for the pilot.']),
 fin:['Vertical stabilizer','It keeps the nose into the wind.'],rudder:['Rudder','It swings the nose left and right.'],noseGear:['Nose gear','It steers on the ground.'],...side('mainGear',['Left main gear','It carries most of the weight.'],['Right main gear','It carries most of the weight.']),...side('gearDoor',['Gear door','It closes over the wheel in flight.'],['Gear door','It closes over the wheel in flight.']),pitotTube:['Pitot tube','It points into the wind and feels ram air.'],staticPort:['Static port','Small holes in the side that feel still air pressure.'],
 axisRoll:['Longitudinal axis','Nose to tail. The airplane rolls around it.'],axisPitch:['Lateral axis','Wing tip to wing tip. The airplane pitches around it.'],axisYaw:['Vertical axis','Top to bottom. The airplane yaws around it.'],liftMark:['Center of lift','Where all the lift acts.'],tailMark:['Tail-down force','The tail pushes down to balance the nose.'],cgMark:['Center of gravity','Where all the weight acts.'],
 fuelTank:['Fuel tank','Fuel rides in the wings.'],boostPump:['Boost pump','An electric pump at the tank.'],fuelStrainer:['Fuel strainer','It catches water and dirt.'],enginePump:['Engine-driven pump','The engine itself turns it.'],cabinVessel:['Pressure vessel','The sealed part of the fuselage.'],outflowValve:['Outflow valve','It lets cabin air out at the right rate.'],portTape:['Red tape','Somebody covered the port for the wash.'],dash:['Instrument panel','Gauges for the pilot.'],powerPack:['Hydraulic power pack','Pump, reservoir and valves in one box.'],battery:['Battery','It starts the engines and stands by.'],genL:['Left generator','The left engine turns it.'],genR:['Right generator','The right engine turns it.'],bus:['Bus bar','A metal bar that feeds many circuits.'],
 tunnel:['Test section','Air blows through it from left to right.'],wingSection:['Wing section','A slice of a wing.'],liftArrow:['Lift','It acts across the wind.'],dragArrow:['Drag','It acts along the wind.'],
 board:['Trainer board','A hydraulic system laid out flat.'],reservoir:['Reservoir','It stores the fluid.'],hydPump:['Pump','It pushes fluid into the system.'],hydFilter:['Filter','It keeps grit out of the valves.'],reliefValve:['Relief valve','A spring holds it shut until the pressure gets too high.'],selectorValve:['Selector valve','It sends fluid to one side of the actuator or the other.'],actuator:['Actuator','Fluid pushes its piston and the rod moves the gear.'],pressureGauge:['Pressure gauge','What the pump side holds.'],panel:['Instrument panel','Gauges for the pilot.']});
})();
