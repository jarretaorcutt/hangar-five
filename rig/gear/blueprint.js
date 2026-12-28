/* The print and the part: everything the lesson "Read the print" shows.
   Rig.Gear.blueprint() gives back {group, scene(name,how)} and the moving pieces.

   One table, DIM, holds every size of the training bracket in inches. The 3D part and the drawing are both made from it, so they always agree.
   In the part's own space x runs left to right, y up, and z toward you in the front view. The bottom of the base is y=0.
     board    the drawing on its stand, with the bracket on a turntable
     cut      the same, with a cutting plane and a bracket in two halves
     assy     the assembly drawing and its five items
     prints   two folded prints and a work order
     three    three brackets to judge
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,MAT,text,live,bench,stations,titleBlock}=Rig.Kit;
const DIM={W:4,L:2.5,T:.375,H:3,UW:2,UT:.5,top:.5,bore:1,boreOld:.875,boreY:2,hole:.266,hx:1.5,hz:.75,R:.25,ch:.4,pw:1.5,pl:1,pd:.188,pr:.188,fil:.125,pin:.188,edge:.018,tol2:.02,tol3:.005};
Rig.Blueprint={DIM};
const f=(v,n)=>v.toFixed(n).replace(/^0/,'');

/* ---------- a solid from flat loops, with small broken edges ---------- */
const arc=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
const ring=(cx,cy,r,n=40)=>arc(cx,cy,r,0,2*PI*(n-1)/n,n-1);
/** A closed loop with rounded corners from [x,y,round]. */
function loop(pts){const out=[],n=pts.length;for(let i=0;i<n;i++){const p=pts[i],r=p[2];if(!r){out.push([p[0],p[1]]);continue}const a=pts[(i+n-1)%n],b=pts[(i+1)%n],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);u[0]/=lu;u[1]/=lu;v[0]/=lv;v[1]/=lv;
 const th=Math.acos(u[0]*v[0]+u[1]*v[1]),d=r/Math.tan(th/2),h=r/Math.sin(th/2),m=[u[0]+v[0],u[1]+v[1]],lm=Math.hypot(...m),c=[p[0]+m[0]/lm*h,p[1]+m[1]/lm*h],s=[p[0]+u[0]*d-c[0],p[1]+u[1]*d-c[1]],e=[p[0]+v[0]*d-c[0],p[1]+v[1]*d-c[1]],a0=Math.atan2(s[1],s[0]);let a1=Math.atan2(e[1],e[0]);while(a1-a0>PI)a1-=2*PI;while(a1-a0<-PI)a1+=2*PI;out.push(...arc(c[0],c[1],r,a0,a1,8))}return out}
const area=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2,turned=(l,ccw)=>(area(l)>0)===ccw?l:l.slice().reverse();
/** Move a loop into the metal, which always lies on its left. */
const inset=(l,b)=>!b?l:l.map((p,i)=>{const a=l[(i+l.length-1)%l.length],c=l[(i+1)%l.length],u=[p[0]-a[0],p[1]-a[1]],v=[c[0]-p[0],c[1]-p[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,n=[-u[1]/lu-v[1]/lv,u[0]/lu+v[0]/lv],k=2/(n[0]*n[0]+n[1]*n[1]||1);return[p[0]+n[0]*k*b,p[1]+n[1]*k*b]});
function solid(){
 let P=[];const me={get P(){return P},
  tri(a,b,c,n){const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(x*x+y*y+z*z<1e-16)return;x*n[0]+y*n[1]+z*n[2]<0?P.push(a,c,b):P.push(a,b,c)},
  quad(a,b,c,d,n){me.tri(a,b,c,n);me.tri(a,c,d,n)},
  face(outer,holes,map,n){const v=l=>l.map(p=>new T.Vector2(p[0],p[1])),o=v(turned(outer,true)),h=holes.map(l=>v(turned(l,false))),all=[...o,...h.flat()].map(p=>map(p.x,p.y));for(const [a,b,c] of T.ShapeUtils.triangulateShape(o,h))me.tri(all[a],all[b],all[c],typeof n==='function'?n(all[a]):n)},
  /** Push loops along w. map(u,v,w) gives the point. b0, b1: the broken edge at each end. c0, c1: false leaves that end open. skip(p,q): leave that strip out. */
  prism(outer,holes,w0,w1,map,{b0=0,b1=0,c0=true,c1=true,skip}={}){
   const O=map(0,0,0),dir=(u,v,w)=>{const p=map(u,v,w);return[p[0]-O[0],p[1]-O[1],p[2]-O[2]]},L=[turned(outer,true),...holes.map(h=>turned(h,false))];
   for(const l of L){const lo=inset(l,b0),hi=inset(l,b1);l.forEach((p,i)=>{const j=(i+1)%l.length,q=l[j],e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<1e-9)return;const n=[(q[1]-p[1])/e,-(q[0]-p[0])/e];
     if(!skip?.(p,q))me.quad(map(...p,w0+b0),map(...q,w0+b0),map(...q,w1-b1),map(...p,w1-b1),dir(...n,0));
     if(b0)me.quad(map(...lo[i],w0),map(...lo[j],w0),map(...q,w0+b0),map(...p,w0+b0),dir(...n,-1));if(b1)me.quad(map(...hi[i],w1),map(...hi[j],w1),map(...q,w1-b1),map(...p,w1-b1),dir(...n,1))})}
   if(c0)me.face(inset(L[0],b0),L.slice(1).map(l=>inset(l,b0)),(u,v)=>map(u,v,w0),dir(0,0,-1));if(c1)me.face(inset(L[0],b1),L.slice(1).map(l=>inset(l,b1)),(u,v)=>map(u,v,w1),dir(0,0,1))},
  /** Keep what lies on one side of x=0. side: -1 keeps the left. */
  clip(side){const Q=[];for(let i=0;i<P.length;i+=3){const t=[P[i],P[i+1],P[i+2]],o=[];for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],da=a[0]*side,db=b[0]*side;if(da>=0)o.push(a);if(da*db<0){const s=da/(da-db);o.push([0,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s])}}for(let k=2;k<o.length;k++)Q.push(o[0],o[k-1],o[k])}P=Q;return me},
  /** Soft over curves, sharp over real edges. */
  done(){const n=P.length/3,F=[],at=new Map,key=p=>p.map(v=>Math.round(v*2e4)).join();for(let i=0;i<n;i++){const [a,b,c]=[P[i*3],P[i*3+1],P[i*3+2]],q=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(c[0]-a[0],c[1]-a[1],c[2]-a[2])),m=q.length();F.push([q.divideScalar(m||1),m]);for(const p of [a,b,c]){const k=key(p);at.has(k)?at.get(k).push(i):at.set(k,[i])}}
   const pos=[],nor=[],uv=[],s=V();P.forEach((p,i)=>{const me=F[Math.floor(i/3)][0];s.set(0,0,0);for(const j of at.get(key(p)))if(F[j][0].dot(me)>.86)s.addScaledVector(F[j][0],F[j][1]);s.normalize();pos.push(...p);nor.push(s.x,s.y,s.z);uv.push(p[0]*.5+p[2]*.3,p[1]*.5+p[2]*.2)});
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(pos.map((_,i)=>i).slice(0,pos.length/3));return g}};
 return me}

/* ---------- the bracket ---------- */
const D=DIM,holesAt=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*D.hx,b*D.hz]);
const baseLoop=()=>loop([[-D.W/2,-D.L/2,D.R],[D.W/2,-D.L/2,D.R],[D.W/2,D.L/2,D.R],[-D.W/2+D.ch,D.L/2],[-D.W/2,D.L/2-D.ch]]);
const pocketLoop=()=>loop([[-D.pw/2,-D.pl/2,D.pr],[D.pw/2,-D.pl/2,D.pr],[D.pw/2,D.pl/2,D.pr],[-D.pw/2,D.pl/2,D.pr]]);
/** What a cut at x=0 leaves, as [z,y] loops. */
const profile=(bore=D.bore)=>{const b=-D.L/2,a=b+D.UT,lo=D.boreY-bore/2,hi=D.boreY+bore/2;return[[[D.pl/2,0],[D.pl/2,D.pd],[-D.pl/2,D.pd],[-D.pl/2,0],[b,0],[b,lo],[a,lo],...arc(a+D.fil,D.T+D.fil,D.fil,PI,PI*1.5,8),[D.L/2,D.T],[D.L/2,0]],[[b,hi],[a,hi],[a,D.H],[b,D.H]]]};
const made=new Map;
/** o.bore; o.half -1 or 1 keeps one side of the cut; o.mirror puts the cut corner on the wrong side. */
function bracket(o={}){
 const id=JSON.stringify(o);if(made.has(id))return made.get(id);const s=solid(),e=D.edge,up=(u,v,w)=>[u,w,v],out=(u,v,w)=>[u,v,w],B=o.bore??D.bore,z0=-D.L/2,z1=z0+D.UT,zc=(z0+z1)/2,holes=holesAt.map(([x,z])=>ring(x,z,D.hole/2,28));
 s.prism(baseLoop(),[...holes,pocketLoop()],0,D.pd,up,{b0:e,c1:false});s.face(pocketLoop(),[],(u,v)=>[u,D.pd,v],[0,-1,0]);s.prism(baseLoop(),holes,D.pd,D.T,up,{b1:e,c0:false});
 const N=64,r=B/2,A=4*2*PI/N,rp=D.pin/2,y0=D.T-e;
 s.prism(loop([[-D.UW/2,y0],[D.UW/2,y0],[D.UW/2,D.H,D.top],[-D.UW/2,D.H,D.top]]),[ring(0,D.boreY,r,N)],z0,z1,out,{b0:e,b1:e,skip:(p,q)=>{const w=D.UW/2;if(Math.abs(p[0]-w)<1e-6&&Math.abs(q[0]-w)<1e-6)return true;const m=Math.atan2((p[1]+q[1])/2-D.boreY,(p[0]+q[0])/2);return Math.hypot((p[0]+q[0])/2,(p[1]+q[1])/2-D.boreY)<r*1.02&&Math.abs(m)<A}});
 // the small hole from the right side into the bore
 const w=D.UW/2,pin=ring(0,0,rp,28);s.face([[y0,z0+e],[D.H-D.top,z0+e],[D.H-D.top,z1-e],[y0,z1-e]],[pin.map(([a,b])=>[D.boreY+a,zc+b])],(y,z)=>[w,y,z],[1,0,0]);
 const line=[];for(let i=-4;i<=4;i++)line.push([i*2*PI/N,z0+e]);for(let i=4;i>=-4;i--)line.push([i*2*PI/N,z1-e]);s.face(line,[pin.map(([a,b])=>[Math.asin(a/r),zc+b])],(t,z)=>[r*Math.cos(t),D.boreY+r*Math.sin(t),z],p=>[-p[0],D.boreY-p[1],0]);
 pin.forEach((p,i)=>{const q=pin[(i+1)%pin.length],at=(c,x)=>[x??Math.sqrt(r*r-c[0]*c[0]),D.boreY+c[0],zc+c[1]];s.quad(at(p),at(q),at(q,w),at(p,w),[0,-p[0]-q[0],-p[1]-q[1]])});
 // the inside corner
 const F=arc(z1+D.fil,D.T+D.fil,D.fil,PI,PI*1.5,8);for(let i=0;i<8;i++){const a=F[i],b=F[i+1];s.quad([-w,a[1],a[0]],[w,a[1],a[0]],[w,b[1],b[0]],[-w,b[1],b[0]],[0,D.T+D.fil-a[1]+.001,z1+D.fil-a[0]+.001])}for(const q of [-1,1])s.face([[z1-e,D.T-e],...F],[],(z,y)=>[q*w,y,z],[q,0,0]);
 if(o.half)s.clip(o.half);if(o.mirror){const P=s.P;for(let i=0;i<P.length;i+=3){const [a,b,c]=[P[i],P[i+1],P[i+2]].map(p=>[-p[0],p[1],p[2]]);P[i]=a;P[i+1]=c;P[i+2]=b}}
 const g=s.done();made.set(id,g);return g}
/** The cut face, with section lines on it. */
const hatch=Rig.print(1000,1200,(g,w,h)=>{g.fillStyle='#f2c879';g.fillRect(0,0,w,h);g.strokeStyle='#7a4a12';g.lineWidth=7;for(let x=-h;x<w;x+=52){g.beginPath();g.moveTo(x,h);g.lineTo(x+h,0);g.stroke()}},{side:T.DoubleSide});
function cutFace(){const s=solid();for(const l of profile())s.face(l,[],(z,y)=>[0,y,z],[1,0,0]);const g=s.done(),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getZ(i)+1.25)/2.5,p.getY(i)/3);return g}
const ALU=['aluminum',{color:'#c3cad0',rough:.36,grain:[22,.02,.06,.05],dirt:[0,0,0,0]}];

/* ---------- the drawing ---------- */
const PPI=200,SW=17,SH=11,INK='#13202a',BLUE='#0d4f8b';
/** Where the views stand on the sheet, in inches from its upper left corner. */
const AT={front:[4,8.1],top:[4,2.55],right:[8.95,8.1],sec:[13.9,8.1]};
const zone=(x,y)=>'ABCD'[Math.floor((10.5-y)/2.5)]+Math.ceil((16.5-x)/2);
/** A pen that thinks in inches of paper. */
function pen(g,ox=0,oy=0,k=PPI){
 const X=x=>(x-ox)*k,Y=y=>(y-oy)*k,me={g,k,X,Y,
  path(l,close){g.beginPath();l.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));if(close)g.closePath()},
  line(kind,l,close){const [w,d,c]={thick:[.036,[],INK],hid:[.02,[.11,.06],INK],ctr:[.016,[.42,.07,.1,.07],'#a2371f'],thin:[.015,[],BLUE],cut:[.04,[.42,.09,.12,.09],'#7a1fa2'],box:[.02,[],INK]}[kind];g.save();g.strokeStyle=c;g.lineWidth=w*k;g.setLineDash(d.map(v=>v*k));g.lineJoin='round';me.path(l,close);g.stroke();g.restore()},
  circle(kind,x,y,r){me.line(kind,ring(x,y,r,72),true)},
  text(s,x,y,h=.2,a='center',c=INK,w=700){text(g,s,X(x),Y(y),h*k,c,{a,w})},
  tip(x,y,a){g.fillStyle=BLUE;g.beginPath();g.moveTo(X(x),Y(y));for(const s of [-1,1])g.lineTo(X(x+.19*Math.cos(a+s*.17)),Y(y+.19*Math.sin(a+s*.17)));g.fill()},
  gap(x,y,w,h){g.clearRect(0,0,0,0);g.fillStyle='#fbfaf5';g.fillRect(X(x-w/2),Y(y-h/2),w*k,h*k)},
  /** Across: from x0 to x1 at height y, with lines up from (or down to) e0 and e1. out: the arrows stand outside. */
  across(x0,x1,y,e0,e1,s,o={}){for(const [x,e] of [[x0,e0],[x1,e1]]){const d=Math.sign(y-e);me.line('thin',[[x,e+d*.07],[x,y+d*.1]])}if(o.out){me.line('thin',[[x0-.42,y],[x0,y]]);me.line('thin',[[x1,y],[x1+(o.tail??.42),y]]);me.tip(x0,y,PI);me.tip(x1,y,0);me.text(s,o.at??x1+.75,y,.2);return}me.line('thin',[[x0,y],[x1,y]]);me.tip(x0,y,0);me.tip(x1,y,PI);const w=s.length*.125+.12;me.gap((x0+x1)/2,y,w,.26);me.text(s,(x0+x1)/2,y,.2)},
  up(y0,y1,x,e0,e1,s,o={}){for(const [y,e] of [[y0,e0],[y1,e1]]){const d=Math.sign(x-e);me.line('thin',[[e+d*.07,y],[x+d*.1,y]])}if(o.out){me.line('thin',[[x,y0+.4],[x,y0]]);me.line('thin',[[x,y1],[x,y1-.4]]);me.tip(x,y0,PI/2);me.tip(x,y1,-PI/2);me.text(s,x+(o.dx||0),y1-.55,.2);return}me.line('thin',[[x,y0],[x,y1]]);me.tip(x,y0,-PI/2);me.tip(x,y1,PI/2);const w=s.length*.125+.1;me.gap(x,(y0+y1)/2,w,.3);me.text(s,x,(y0+y1)/2,.2)},
  leader(pts){me.line('thin',pts);const [a,b]=pts;me.tip(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))}};return me}
const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

function drawFront(p,o={}){const [cx,by]=AT.front,x=v=>cx+v,y=v=>by-v,M=l=>l.map(([a,b])=>[x(a),y(b)]),B=o.bore??D.bore,w=D.UW/2;
 for(const s of [-1,1])for(const q of [-1,1])p.line('hid',M([[s*D.hx+q*D.hole/2,0],[s*D.hx+q*D.hole/2,D.T]]));p.line('hid',M([[-D.pw/2,0],[-D.pw/2,D.pd],[D.pw/2,D.pd],[D.pw/2,0]]));for(const q of [-1,1])p.line('hid',M([[B/2,D.boreY+q*D.pin/2],[w,D.boreY+q*D.pin/2]]));
 p.line('thick',M(rect(-D.W/2,0,D.W/2,D.T)),true);p.line('thick',M([[-D.W/2+D.ch,0],[-D.W/2+D.ch,D.T]]));p.line('thick',M([[-w,D.T],...loop([[w,D.T],[w,D.H,D.top],[-w,D.H,D.top],[-w,D.T]]).slice(0,-1).reverse(),[w,D.T]]));p.circle('thick',cx,y(D.boreY),B/2);
 p.line('ctr',M([[-w-.25,D.boreY],[w+.25,D.boreY]]));for(const s of [-1,1])p.line('ctr',M([[s*D.hx,-.15],[s*D.hx,D.T+.18]]));if(o.plain)p.line('ctr',M([[0,-.2],[0,D.H+.2]]))}
function drawTop(p,cx=AT.top[0],cy=AT.top[1]){const M=l=>l.map(([a,b])=>[cx+a,cy+b]),z0=-D.L/2,z1=z0+D.UT,w=D.UW/2;
 p.line('hid',M(pocketLoop()),true);for(const s of [-1,1])p.line('hid',M([[s*D.bore/2,z0],[s*D.bore/2,z1]]));for(const q of [-1,1])p.line('hid',M([[D.bore/2,z0+D.UT/2+q*D.pin/2],[w,z0+D.UT/2+q*D.pin/2]]));
 p.line('thick',M(baseLoop()),true);p.line('thick',M(rect(-w,z0,w,z1)),true);for(const [x,z] of holesAt){p.circle('thick',cx+x,cy+z,D.hole/2);p.line('ctr',M([[x-.27,z],[x+.27,z]]));p.line('ctr',M([[x,z-.27],[x,z+.27]]))}p.line('ctr',M([[0,z0-.18],[0,D.L/2+.18]]))}
/** From the right side the front of the part is on the left. */
function drawRight(p){const [cx,by]=AT.right,M=l=>l.map(([z,b])=>[cx-z,by-b]),z0=-D.L/2,z1=z0+D.UT,zc=(z0+z1)/2;
 p.line('hid',M([[D.pl/2,0],[D.pl/2,D.pd],[-D.pl/2,D.pd],[-D.pl/2,0]]));for(const s of [-1,1])for(const q of [-1,1])p.line('hid',M([[s*D.hz+q*D.hole/2,0],[s*D.hz+q*D.hole/2,D.T]]));p.line('hid',M([[D.L/2-D.ch,0],[D.L/2-D.ch,D.T]]));for(const q of [-1,1])p.line('hid',M([[z0,D.boreY+q*D.bore/2],[z1,D.boreY+q*D.bore/2]]));
 const F=arc(z1+D.fil,D.T+D.fil,D.fil,PI,PI*1.5,8);p.line('thick',M([[z0,0],[D.L/2,0],[D.L/2,D.T],...F.slice().reverse(),[z1,D.H],[z0,D.H]]),true);p.circle('thick',cx-zc,by-D.boreY,D.pin/2);p.line('thick',M([[z1,D.T],[z0,D.T]]));
 p.line('ctr',M([[z0-.2,D.boreY],[z1+.2,D.boreY]]));for(const s of [-1,1])p.line('ctr',M([[s*D.hz,-.15],[s*D.hz,D.T+.15]]));p.line('ctr',M([[zc,D.boreY-.27],[zc,D.boreY+.27]]))}
function drawSection(p){const [cx,by]=AT.sec,M=l=>l.map(([z,b])=>[cx-z,by-b]),g=p.g,z0=-D.L/2,z1=z0+D.UT;for(const l of profile()){g.save();p.path(M(l),true);g.clip();g.strokeStyle=INK;g.lineWidth=.014*p.k;const s=.13;for(let x=cx-5;x<cx+3;x+=s){g.beginPath();g.moveTo(p.X(x),p.Y(by+.1));g.lineTo(p.X(x+3.4),p.Y(by-3.3));g.stroke()}g.restore();p.line('thick',M(l),true)}
 for(const y of [D.boreY-D.bore/2,D.boreY+D.bore/2])p.line('thick',M([[z0,y],[z1,y]]));for(const z of [z0,z1])p.line('thick',M([[z,D.boreY-D.bore/2],[z,D.boreY+D.bore/2]]));p.line('thick',M([[-D.pl/2,0],[D.pl/2,0]]));p.line('ctr',M([[z0-.2,D.boreY],[z1+.2,D.boreY]]))}
const NOTES=['1. DIMENSIONS ARE IN INCHES.','2. BREAK SHARP EDGES .020 MAX.','3. CLEAR ANODIZE PER MIL-A-8625.','4. TAG WITH PART NO. AND REVISION.'];
const boreText=['Ø'+f(D.bore,3)+' +.002 / -.000','THRU'];
const REVS=[['A','','FIRST RELEASE','JAN 2026'],['B',zone(7.8,4.2),'4X HOLES Ø.266 WAS Ø.250','MAR 2026'],['C',zone(6.4,4.75),'BORE Ø1.000 WAS Ø'+f(D.boreOld,3),'JUN 2026']];
/** The whole sheet. o.noTop leaves the top view out. */
function sheet(g,W,H,o={}){
 g.fillStyle='#fbfaf5';g.fillRect(0,0,W,H);const p=pen(g,0,0,W/SW);p.line('thick',rect(.5,.5,16.5,10.5),true);
 for(let i=0;i<8;i++){const x=16.5-2*i;for(const y of [.28,10.74])p.text(String(i+1),x-1,y,.22);if(i)for(const y of [.2,10.5])p.line('box',[[x,y],[x,y+.3]])}for(let i=0;i<4;i++){const y=10.5-2.5*i;for(const x of [.27,16.74])p.text('ABCD'[i],x,y-1.25,.22);if(i)for(const x of [.2,16.5])p.line('box',[[x,y],[x+.3,y]])}
 const [fx,fy]=AT.front,[tx,ty]=AT.top,[rx,ry]=AT.right,[sx,sy]=AT.sec,h2=D.hole/2;
 drawFront(p);drawRight(p);drawSection(p);
 // front view sizes
 p.across(fx-D.W/2,fx+D.W/2,8.82,fy,fy,f(D.W,2));p.across(fx-D.UW/2,fx+D.UW/2,4.42,fy-D.H+D.top,fy-D.H+D.top,f(D.UW,2));p.up(fy,fy-D.boreY,1.35,fx-D.W/2,fx-D.UW/2-.25,f(D.boreY,3));
 const c=Math.PI*.27,bx=fx+D.bore/2*Math.cos(c),bY=fy-D.boreY-D.bore/2*Math.sin(c);p.leader([[bx,bY],[5.1,4.85],[5.3,4.85]]);p.text(boreText[0],5.36,4.85,.2,'left');p.text(boreText[1],5.36,5.13,.2,'left');
 p.line('box',ring(7.68,4.85,.2,3).map(([x,y])=>[x,y]).map(([x,y],i)=>[[7.72,4.6],[7.97,5.03],[7.47,5.03]][i]),true);p.text('C',7.72,4.9,.17);
 p.leader([[fx-D.UW/2+.146,fy-D.H+.146],[2.5,4.75],[2.3,4.75]]);p.text('2X R'+f(D.top,2),2.24,4.75,.2,'right');
 // the cutting plane
 p.line('cut',[[fx,4.72],[fx,8.5]]);for(const y of [4.72,8.5]){p.line('cut',[[fx,y],[fx-.4,y]]);g.fillStyle='#7a1fa2';g.beginPath();g.moveTo(p.X(fx-.62),p.Y(y));g.lineTo(p.X(fx-.36),p.Y(y-.1));g.lineTo(p.X(fx-.36),p.Y(y+.1));g.fill();p.text('A',fx-.8,y,.28,'center','#7a1fa2',800)}
 // right side view sizes
 p.across(rx-D.L/2,rx+D.L/2,8.75,ry,ry,f(D.L,2));p.up(ry,ry-D.T,7.3,rx-D.L/2,rx-D.L/2,f(D.T,3),{out:true});p.up(ry,ry-D.H,10.8,rx+D.L/2,rx+D.L/2,f(D.H,2));p.across(rx+D.L/2-D.UT,rx+D.L/2,4.75,ry-D.H,ry-D.H,f(D.UT,3),{out:true,at:9.05,tail:.3});
 p.leader([[rx+D.L/2-D.UT/2-.09,ry-D.boreY-.03],[9.3,5.9],[9.2,5.9]]);p.text('Ø'+f(D.pin,3)+' TO BORE',9.13,5.9,.18,'right');p.text('CENTERED IN '+f(D.UT,3),9.13,6.14,.18,'right');p.leader([[rx+D.L/2-D.UT-.045,ry-D.T-.045],[9.2,7.15],[9.05,7.15]]);p.text('R'+f(D.fil,3),9,7.15,.2,'right');
 // section
 p.text('SECTION A-A',sx,8.86,.26,'center',INK,800);p.up(sy,sy-D.pd,15.65,sx+D.pl/2,sx+D.pl/2,f(D.pd,3),{out:true});p.across(sx-D.L/2,sx-D.pl/2,8.42,sy,sy,f((D.L-D.pl)/2,2));p.leader([[sx-D.pl/2+.06,sy-D.pd+.05],[12.75,7.15],[12.6,7.15]]);['POCKET',f(D.pw,2)+' X '+f(D.pl,2),'4X R'+f(D.pr,3)].forEach((t,i)=>p.text(t,12.52,6.9+i*.25,.19,'right'));
 // top view sizes
 p.across(tx-D.hx,tx+D.hx,.95,ty-D.hz,ty-D.hz,f(D.hx*2,3));p.across(tx+D.hx,tx+D.W/2,.95,ty-D.hz,ty-D.L/2+D.R,f(D.W/2-D.hx,2),{out:true,at:6.8,tail:.55});p.up(ty+D.hz,ty-D.hz,1.2,tx-D.hx,tx-D.hx,f(D.hz*2,3));p.up(ty+D.L/2,ty+D.hz,6.45,tx+D.W/2-D.R,tx+D.hx,f(D.L/2-D.hz,2),{out:true,dx:.02});
 p.leader([[tx+D.hx+h2*.7,ty+D.hz+h2*.7],[6.7,4.2],[6.9,4.2]]);p.text('4X Ø'+f(D.hole,3)+' THRU',6.96,4.2,.21,'left');if(!o.noTop){p.leader([[tx-D.W/2+D.ch/2,ty+D.L/2-D.ch/2],[1.9,4.1],[1.75,4.1]]);p.text(f(D.ch,2)+' X 45°',1.7,4.1,.19,'right');p.leader([[tx+D.W/2-.073,ty-D.L/2+.073],[6.6,1.45],[6.8,1.45]]);p.text('3X R'+f(D.R,2),6.86,1.45,.2,'left');drawTop(p)}
 else{g.fillStyle='#fbfaf5';g.fillRect(p.X(.6),p.Y(.6),p.k*6.75,p.k*3.35);g.fillRect(p.X(5.4),p.Y(3.2),p.k*3.8,p.k*1.15)}
 // revisions
 const L=10.9;p.line('box',rect(L,.5,16.5,2.14),true);p.text('REVISIONS',13.7,.67,.18,'center',INK,800);p.line('box',[[L,.83],[16.5,.83]]);['REV','ZONE','DESCRIPTION','DATE'].forEach((t,i)=>p.text(t,[L+.08,L+.62,L+1.3,L+4.35][i],1,.14,'left'));REVS.forEach((r,i)=>r.forEach((t,j)=>p.text(t,[L+.17,L+.68,L+1.3,L+4.35][j],1.29+i*.31,j===2?.165:.18,'left',INK,j?700:800)));for(let i=0;i<3;i++)p.line('box',[[L,1.13+i*.32],[16.5,1.13+i*.32]]);for(const x of [.55,1.22,4.28])p.line('box',[[L+x,.83],[L+x,2.14]]);
 p.text('NOTES',L+.05,2.5,.24,'left',INK,800);NOTES.forEach((t,i)=>p.text(t,L+.05,2.92+i*.36,.215,'left'));
 // the blocks along the bottom
 p.line('box',rect(5.7,9.2,12.3,10.5),true);p.line('box',[[9,9.2],[9,10.5]]);p.line('box',[[5.7,9.85],[9,9.85]]);p.line('box',[[7.5,9.85],[7.5,10.5]]);p.text('MATERIAL',5.8,9.35,.13,'left');p.text('6061-T6 ALUMINUM PLATE',5.8,9.62,.195,'left');p.text('SCALE',5.8,10,.13,'left');p.text('1:1',5.85,10.27,.24,'left');p.text('THIRD ANGLE',7.6,10,.13,'left');
 {const y=10.27;p.line('box',[[7.68,y-.09],[8.05,y-.15],[8.05,y+.15],[7.68,y+.09]],true);p.circle('box',8.45,y,.15);p.circle('box',8.45,y,.085)}
 p.text('TOLERANCES UNLESS NOTED',9.1,9.37,.145,'left',INK,800);['.XX   ±.02','.XXX  ±.005','ANGLES  ±1°'].forEach((t,i)=>p.text(t,9.12,9.63+i*.25,.19,'left'));p.text('FINISH 125',11.05,9.72,.17,'left');p.line('box',[[11.15,10.1],[11.25,10.28],[11.5,9.9]]);
 titleBlock(g,p.X(16.5),p.Y(10.5),4.2*p.k,1.3*p.k,{title:'SENSOR BRACKET',no:'H5-200',rev:'C',sheet:'SHEET 1 OF 1',line:4})}

/* The assembly drawing: the same front view, with a bushing, screws, washers and a pin. */
const ITEMS=[['1','H5-200','BRACKET','1'],['2','H5-203','BUSHING','1'],['3','H5-204','SCREW','4'],['4','H5-205','WASHER','4'],['5','H5-206','PIN','1']];
function assembly(g,W,H){
 g.fillStyle='#fbfaf5';g.fillRect(0,0,W,H);const u=W/SW,k=u*1.72,ox=AT.front[0]-5.4/1.72,oy=AT.front[1]-8.9/1.72,p=pen(g,ox,oy,k),q=pen(g,0,0,u),[cx,by]=AT.front,M=(x,y)=>[cx+x,by-y];q.line('thick',rect(.4,.4,16.6,10.6),true);drawFront(p,{plain:true});
 p.circle('thick',...M(0,D.boreY),.375);for(const s of [-1,1]){const x=s*D.hx;p.g.fillStyle='#fbfaf5';for(const r of [rect(x-.31,D.T,x+.31,D.T+.07),rect(x-.22,D.T+.07,x+.22,D.T+.25)]){const l=r.map(([a,b])=>M(a,b));p.path(l,true);g.fill();p.line('thick',l,true)}}
 const at=(x,y)=>{const m=M(x,y);return[(m[0]-ox)*1.72,(m[1]-oy)*1.72]},ball=(n,to,b)=>{const a=at(...to),d=Math.hypot(a[0]-b[0],a[1]-b[1]),e=[b[0]+(a[0]-b[0])/d*.62,b[1]+(a[1]-b[1])/d*.62];q.line('thin',[a,e]);g.fillStyle=BLUE;g.beginPath();g.arc(q.X(a[0]),q.Y(a[1]),.1*u,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(q.X(b[0]),q.Y(b[1]),.62*u,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=.06*u;g.stroke();q.text(String(n),b[0],b[1]+.04,.78,'center',INK,800)};
 ball(1,[-.8,.95],[1.3,6]);ball(2,[-.43,D.boreY+.1],[1.5,3.4]);ball(3,[D.hx+.05,D.T+.19],[9.3,6.3]);ball(4,[D.hx+.27,D.T+.03],[9.4,7.8]);ball(5,[.75,D.boreY],[8.8,3.9]);
 const x0=11,y0=1,rh=.86,cols=[0,.75,2.35,4.6];q.text('PARTS LIST',x0,.75+.0,.38,'left',INK,800);[['NO','PART','NAME','QTY'],...ITEMS].forEach((r,i)=>{const y=y0+.1+i*rh;q.line('box',rect(x0,y,16.4,y+rh),true);r.forEach((t,j)=>q.text(t,x0+cols[j]+.14,y+rh/2,i?(j===0?.42:.31):.23,'left',INK,j===1&&i?600:800))});
 titleBlock(g,q.X(16.6),q.Y(10.6),6.2*u,2.4*u,{title:'BRACKET ASSEMBLY',no:'H5-210',rev:'A',line:3})}
/** A folded print, title block on the outside. */
function folded(g,W,H,rev){const n='ABC'.indexOf(rev)+1;g.fillStyle='#fbfaf5';g.fillRect(0,0,W,H);g.strokeStyle='rgba(20,40,60,.16)';g.lineWidth=3;for(const x of [W*.5]){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(24,24,W-48,H-48);
 const l=60,t=60,w=W-120,r=78;g.strokeRect(l,t,w,r*(n+1));REVS.slice(0,n).concat([]).forEach((q,i)=>{const y=t+r*(i+1);g.beginPath();g.moveTo(l,y);g.lineTo(l+w,y);g.stroke();text(g,q[0],l+22,y+r/2+2,50,INK,{w:800});text(g,q[2],l+110,y+r/2+2,40)});text(g,'REVISIONS',l+22,t+r/2+2,40,INK,{w:800});
 titleBlock(g,W-24,H-24,W-48,330,{title:'SENSOR BRACKET',no:'H5-200',rev,line:4})}

G.blueprint=()=>{
 const S={},H={S,DIM,open:.6,limit:3.9,zones:{}},shade=()=>Rig.current?.rig.shade();
 const clear=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S),steel=['powder',{color:'#39454e'}];
  /** A sheet on a stand. Gives back the kit of the sheet itself, its middle at 0. */
  const easel=(s,x,z,w,h,lift,mat,lean=-.16)=>{const b=s.at(x,lift+h/2,z,[lean,0,0]);b.box(steel,w+.24,h+.24,.12,0,0,-.075,{r:.05});for(const q of [-1,1]){b.box(steel,.14,h+lift*1.02+.12,.1,q*w*.36,-lift/2,-.17,{r:.03});s.box(steel,.16,.1,1.9,x+q*w*.36,.05,z+.05,{r:.03})}for(const q of [-1,1])for(const v of [-1,1])b.cyl('steel',.05,.03,q*(w/2-.12),v*(h/2-.12),.012,{axis:'z',seg:16,bevel:.008});b.print(mat,w,h,0,0,0);return b};
  const pedestal=(s,x,z,y=.62)=>{s.lathe('powder',[[0,y],[.92,y,.03],[.92,y-.12,.03],[.3,y-.16,.05],[.3,.2,.08],[1.1,.12,.04],[1.1,0,.02],[0,0]],x,0,z,{seg:56});return y};

  { // the drawing on its stand
   const s=st('boardSet'),w=7.6,h=w*SH/SW,u=w/SW,pic=live(SW*PPI,SH*PPI,(g,W,Hh,o)=>sheet(g,W,Hh,o));H.sheet=pic;const b=easel(s,2.15,-1.5,w,h,.35,pic.m);H.u=u;
   const spot=(x,y,z=.02)=>[(x-SW/2)*u,(SH/2-y)*u,z];H.on=(x,y,z)=>{const v=V(...spot(x,y,z));b.group.updateWorldMatrix(true,false);return b.group.localToWorld(v)};
   const zoneOf=(name,x0,y0,x1,y1,z=.012)=>{const [x,y]=spot((x0+x1)/2,(y0+y1)/2),q=b.part(name,x,y,z);q.group.userData.keep=true;const m=new T.Mesh(new T.PlaneGeometry((x1-x0)*u,(y1-y0)*u),clear);m.castShadow=m.receiveShadow=false;q.group.add(m);H.zones[name]=q.group};
   zoneOf('bpTitle',12.3,9.2,16.5,10.5);zoneOf('bpTol',9,9.2,12.3,10.5);zoneOf('bpMat',5.7,9.2,9,10.5);zoneOf('bpRevs',10.9,.5,16.5,2.14);zoneOf('bpNotes',10.9,2.3,16.5,4.2);zoneOf('bpFront',1.8,4.9,6.2,8.4);zoneOf('bpTop',1.8,1.15,6.2,3.95);zoneOf('bpRight',7.5,4.95,10.4,8.3);zoneOf('bpSection',12.4,4.95,15.4,8.95);
   NOTES.forEach((t,i)=>zoneOf('bpNote'+(i+1),10.9,2.75+i*.36,16.5,3.1+i*.36,.016));
   const [fx,fy]=AT.front;zoneOf('bpHidden',fx-.8,fy-.24,fx+.8,fy+.05,.02);zoneOf('bpCutLine',fx-.11,4.75,fx+.11,fy-.5,.018);zoneOf('bpBore',fx-.55,fy-2.55,fx+.55,fy-1.45,.016);zoneOf('bpOutline',fx-1.12,fy-2.4,fx-.88,fy-.5,.016);zoneOf('bpWidth',fx-1.9,8.65,fx+1.9,9,.016);
   // a steel rule on the paper. The copy came out a little small, so 4.00 on the part is 3.88 on the rule
   const at=spot(fx,9.35,.03),r=b.part('bpRule',at[0],at[1],.03);r.group.userData.keep=true;const inch=4*u/3.88,L=5.2*inch,x0=-2*u;r.box('stainless',L,.22,.02,x0+L/2-.02,0,0,{r:.006});r.print(Rig.print(2080,200,(g,W,Hh)=>{g.fillStyle='#d9dee1';g.fillRect(0,0,W,Hh);const p=W/5.2;for(let i=0;i<=50;i++){const x=8+i*p/10;g.fillStyle='#10181e';g.fillRect(x-2.5,0,5,i%10?i%5?46:70:96);if(i%10===0&&i<51)text(g,String(i/10),x+12,140,70,'#10181e',{w:800})}}),L,.2,x0+L/2-.02,0,.0115);H.rule=r.group;
   // the top view on a card of its own
   const c=part('bpCard'),cw=4.7,cc=3.0;c.group.userData.keep=true;c.box('paper',cw*u+.03,cc*u+.03,.015,0,0,-.012,{r:.004});c.print(Rig.print(940,600,(g,W,Hh)=>{g.fillStyle='#fffdf2';g.fillRect(0,0,W,Hh);g.strokeStyle='#d79a2a';g.lineWidth=9;g.strokeRect(5,5,W-10,Hh-10);drawTop(pen(g,0,0,200),2.35,1.5)}),cw*u,cc*u,0,0,0);H.card=c.group}

  { // the bracket, turning on its stand
   const s=st('partSet',-4.1,0,-.1),y=pedestal(s,0,0),t=s.at(0,y,0);t.group.userData.keep=true;H.turn=t.group;
   const p=t.part('bpPart');p.group.userData.keep=true;p.add(bracket(),ALU);H.part=p.group;
   s.print(Rig.print(400,80,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'FRONT',w/2,h/2+3,54,'#e6edf1',{a:'center',w:800})},{transparent:true}),1.3,.26,0,.012,1.45,[-PI/2,0,0]);
   // the caliper: it measures along y and its jaws reach back
   const c=s.part('bpCaliper',1.05,y,2.3);c.group.userData.keep=true;H.cal=c.group;const jaw=(q,up)=>q.plate('stainless',[[0,0],[.95,0],[.95,up*.16,.03],[.34,up*.42,.05],[0,up*.42]],.1,0,0,0,{rot:[0,PI/2,0],bevel:.01});
   c.box('stainless',.1,2.5,.34,0,.85,.17,{r:.015});const fx1=c.at(0,0,.0);jaw(fx1,-1);const mv=c.at();mv.group.userData.keep=true;jaw(mv,1);mv.box(['plastic',{color:'#20272c'}],.3,.86,.5,.04,.62,.18,{r:.05});c.print(Rig.print(160,1000,(g,w,h)=>{g.fillStyle='#d6dbde';g.fillRect(0,0,w,h);for(let i=0;i<=24;i++){const yy=h-12-i*40;g.fillStyle='#10181e';g.fillRect(0,yy-2,i%10?i%5?46:66:96,4);if(i%10===0)text(g,String(i/10),104,yy,46,'#10181e',{w:800})}}),.3,2.44,.052,.85,.17,[0,PI/2,0]);mv.cyl('steel',.09,.12,.14,.3,.36,{axis:'x',seg:24,bevel:.015});for(const q of [[mv,.98,1],[c,2.0,1]])q[0].plate('stainless',[[0,0],[-.34,.1,.03],[-.34,.2,.02],[0,.26]],.05,0,q[1]*(q[0]===c?1.0:1.12),0,{rot:[0,PI/2,0],bevel:.008});const lcd=live(300,150,(g,w,h,v)=>{g.fillStyle='#c9d6c4';g.fillRect(0,0,w,h);text(g,(v.v??.6).toFixed(3),w-18,h/2+6,96,'#10181e',{a:'right',w:800})},{glow:.25});mv.print(lcd.m,.4,.2,.04,.78,.436);
   for(const g of [mv.group])H.setCal=v=>{H.open=v;g.position.y=v;lcd.set({v});shade()}}

  { // how wide may it be
   const s=st('bandSet',-4.1,0,1.75),lo=3.92,hi=4.08,pic=live(1500,560,(g,w,h,o)=>{const X=v=>110+(v-lo)/(hi-lo)*(w-220),v=o.v??3.92;g.fillStyle='#14202a';g.fillRect(0,0,w,h);text(g,'BASE WIDTH ON THE PRINT: 4.00',w/2,62,54,'#e9f1f5',{a:'center',w:800});
     if(o.show){g.fillStyle='#2f9e62';g.fillRect(X(3.98),240,X(4.02)-X(3.98),110)}else{g.fillStyle='#2f9e62';g.fillRect(X(4)-4,240,8,110)}g.strokeStyle='#a9bac4';g.lineWidth=5;g.beginPath();g.moveTo(X(lo),350);g.lineTo(X(hi),350);g.stroke();for(let i=0;i<=8;i++){const t=lo+i*.02;g.beginPath();g.moveTo(X(t),350);g.lineTo(X(t),378);g.stroke();text(g,t.toFixed(2),X(t),412,40,'#c8d5dc',{a:'center'})}
     g.fillStyle='#ffd166';g.beginPath();g.moveTo(X(v),236);g.lineTo(X(v)-26,180);g.lineTo(X(v)+26,180);g.fill();g.fillRect(X(v)-3,236,6,114);text(g,v.toFixed(3),clamp(X(v),140,w-140),144,64,'#ffd166',{a:'center',w:800});text(g,o.show?'3.98 TO 4.02 PASSES':'',w/2,496,54,'#8df0b4',{a:'center',w:800})},{glow:.35}),b=s.at(0,.92,0,[-.3,0,0]);b.box(['powder',{color:'#2c363d'}],4.5,1.76,.1,0,0,-.06,{r:.04});b.print(pic.m,4.34,1.62,0,0,0);s.box(['powder',{color:'#2c363d'}],3.2,.08,.8,0,.04,-.1,{r:.03});H.band=(v,show)=>{H.limit=v;pic.set({v,show});shade()}}

  { // a gauge pin for the small holes
   const p=part('bpPin');p.group.userData.keep=true;H.pin=p.group;p.cyl('chrome',.13,1.3,0,.65,0,{seg:28,bevel:.02});p.cyl(['plastic',{color:'#c23b22'}],.2,.7,0,1.55,0,{seg:28,bevel:.05});p.print(Rig.print(200,90,(g,w,h)=>{g.fillStyle='#f7f4ea';g.fillRect(0,0,w,h);text(g,'Ø.260',w/2,h/2+4,58,INK,{a:'center',w:800})}),.32,.145,0,1.55,.205)}

  { // the cutting plane and the two halves
   const s=st('cutSet',-4.1,0,-.1),y=pedestal(s,0,0);for(const [n,h] of [['bpHalfL',-1],['bpHalfR',1]]){const q=s.part(n,0,y,0);q.group.userData.keep=true;q.add(bracket({half:h}),ALU);const m=q.add(cutFace(),hatch,h*.001);m.castShadow=false;H[n]=q.group}
   const p=part('bpPlane');p.group.userData.keep=true;const m=new T.Mesh(new T.PlaneGeometry(3.3,3.8),new T.MeshBasicMaterial({color:'#b26be0',transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));m.rotation.y=PI/2;m.castShadow=false;p.group.add(m);for(const q of [-1,1]){p.box(['paint',{color:'#7a1fa2'}],.05,3.9,.05,0,0,q*1.65,{r:.015});p.box(['paint',{color:'#7a1fa2'}],.05,.05,3.35,0,q*1.92,0,{r:.015})}H.plane=p.group}

  { // the assembly drawing and what belongs to it
   const s=st('assySet'),w=8.4,h=w*SH/SW;easel(s,0,-1.75,w,h,1.4,Rig.print(2380,1540,assembly),-.1);const z=1.55,tray=s.at(0,0,z);tray.box(['plastic',{color:'#dfe4e6'}],9.4,.06,2.2,0,.03,0,{r:.03});const put=(n,x,zz=0,y=.06,r)=>{const q=s.at(x,y,z+zz,r);q.group.scale.setScalar(.72);return q.part(n)};
   const pin=put('bpKitC',-3.7,.1,.06+.13);pin.group.scale.setScalar(1.35);pin.cyl('stainless',D.pin/2,.9,0,0,0,{axis:'x',seg:24,bevel:.02});
   const ws=put('bpKitA',-2.1,.1);for(const [x,q] of [[-.45,-.42],[.45,-.42],[-.45,.42],[.45,.42]])ws.sleeve('stainless',.36,.08,.2,x,.05,q,{seg:36,bevel:.012});
   put('bpKitD',.55,-.15).add(bracket(),ALU);
   const bu=put('bpKitB',2.75,.1);bu.sleeve(['brass',{color:'#c99b4a'}],.5,.5,.125,0,.25,0,{seg:56,bevel:.025});
   const sc=put('bpKitE',4.0,.05);for(let i=0;i<4;i++){const x=(i-1.5)*.52;sc.cyl('steel',.125,1.0,x,.76,0,{seg:20,bevel:.02});for(let j=0;j<11;j++)sc.ring('steel',.125,.014,x,.42+j*.075,0,{thin:6,seg:18});sc.plate('steel',Array.from({length:6},(_,a)=>[.25*Math.cos(a*PI/3),.25*Math.sin(a*PI/3)]),.19,x,.17,0,{rot:[PI/2,0,0],bevel:.02})}}

  { // two folded prints and the order for the job
   const s=st('printsSet');for(const [n,x,r] of [['bpOld',-2.9,'B'],['bpNew',2.9,'C']]){const q=s.part(n);easel(q,x,-1.1,4.6,3.55,1.25,Rig.print(1150,888,(g,w,h)=>folded(g,w,h,r)))}
   const c=s.part('bpOrder',0,.42,2,[-.42,0,0]);c.box('paper',3.9,.03,1.7,0,.42,0,{r:.01,rot:[PI/2,0,0]});c.print(Rig.print(1170,510,(g,w,h)=>{g.fillStyle='#fff6d6';g.fillRect(0,0,w,h);g.strokeStyle='#b58a24';g.lineWidth=8;g.strokeRect(14,14,w-28,h-28);text(g,'WORK ORDER 4417',44,80,68,INK,{w:800});text(g,'MAKE: 6 SENSOR BRACKETS',44,190,54);text(g,'PART: H5-200',44,280,60);text(g,'REVISION: C',44,372,66,INK,{w:800});text(g,'Designed by J. A. Orcutt',44,456,36,'#5a4a20')}),3.9,1.7,0,.42,.022)}

  { // three brackets
   const s=st('threeSet');[['bpA',-4.4,{mirror:true},'A'],['bpB',0,{},'B'],['bpC',4.4,{bore:D.boreOld},'C']].forEach(([n,x,o,l])=>{const q=s.part(n,x,0,.9);q.group.scale.setScalar(.92);q.add(bracket(o),ALU);s.print(Rig.print(128,128,(g,w,h)=>{g.fillStyle='#f4f1e6';g.fillRect(0,0,w,h);text(g,l,w/2,h/2+6,92,INK,{a:'center',w:800})}),.5,.5,x,.012,2.6,[-PI/2,0,0])});
   const b=easel(s,0,-1.95,7.2,7.2*SH/SW,1.7,H.sheet.m,-.12)}
 },{scale:1});
 H.group=out;
 /** Things that are carried by hand live in the room, not in the bench. */
 H.attach=rig=>{for(const o of [H.card,H.pin,H.plane])rig.world.attach(o)};
 const tilt=-.16;H.spots=()=>{const at=(x,y)=>{const p=H.on(x,y,.05);return[p.x,p.y,p.z]};return{aboveFront:at(AT.top[0],AT.top[1]),belowFront:at(3.05,9.6),aboveRight:at(9,2.6)}};
 const base=()=>TOP+.04+.62;H.holeAt=(x,z)=>[-4.1+x,base()+D.T-.55,-.1+z];H.pinSpots=()=>({small:H.holeAt(D.hx,D.hz).map((v,i)=>i===1?base()+D.T:v),bore:[-4.1,base()+D.boreY,-.1-.72],side:[-4.1+D.UW/2,base()+D.boreY,-.1-1]});
 H.planeSpots=()=>{const y=base()+1.5;return{center:[-4.1,y,-.1],holes:[-4.1+D.hx,y,-.1],left:[-4.1-D.hx,y,-.1]}};
 /** scene('board',{zones:[...],noTop,rule,card,cal,pin,band,turn}) */
 H.scene=(name,o={})=>{
  const on={board:['boardSet','partSet'],cut:['boardSet','cutSet'],assy:['assySet'],prints:['printsSet'],three:['threeSet']}[name];for(const n in S)S[n].visible=on.includes(n)||n==='bandSet'&&!!o.band;
  H.sheet.set({noTop:!!o.noTop});for(const n in H.zones)H.zones[n].visible=(o.zones||['bpTitle','bpTol','bpMat','bpRevs','bpNotes','bpFront','bpTop','bpRight','bpSection']).includes(n)&&!(o.noTop&&n==='bpTop');
  H.rule.visible=!!o.rule;H.card.visible=!!o.card;H.card.rotation.set(tilt,0,0);H.card.position.set(-3.9,TOP+1.9,1.7);H.cal.visible=!!o.cal;H.cal.position.set(1.05,.62,2.6);H.setCal(.6);
  H.pin.visible=!!o.pin;H.pin.rotation.set(0,0,0);H.pin.position.set(-1.35,TOP+.05,1.9);H.turn.rotation.set(0,(o.turn||0)*PI/180,0);H.part.position.set(0,0,0);H.part.rotation.set(0,0,0);H.band(3.92,false);
  H.plane.visible=!!o.plane;H.plane.position.set(-1.35,TOP+2.1,1.7);H.plane.rotation.set(0,0,0);H.bpHalfR.visible=!o.halved;H.bpHalfR.position.set(0,.62,0);H.bpHalfL.position.set(0,.62,0);shade()};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 bpTitle:['Title block','Name, number, revision and sheet. Read it first.'],bpTol:['Tolerance block','How far a size may be off when it has no tolerance of its own.'],bpMat:['Material block','Material, scale and the way the views are laid out.'],bpRevs:['Revision block','Every change since the first release.'],bpNotes:['Notes','Rules in words for the whole part.'],
 bpFront:['Front view','The part seen straight from the front.'],bpTop:['Top view','The part seen straight from above.'],bpRight:['Right side view','The part seen straight from the right.'],bpSection:['Section A-A','The part cut open at line A-A.'],
 bpNote1:['Note 1','The unit of every size.'],bpNote2:['Note 2','What to do with sharp edges.'],bpNote3:['Note 3','The surface treatment.'],bpNote4:['Note 4','How the part is marked.'],
 bpHidden:['Dashed lines at the base','Short dashes.'],bpCutLine:['Line A-A','Long and short dashes with arrows.'],bpBore:['Circle','A thick line around the big hole.'],bpOutline:['Thick side line','An edge you can see.'],bpWidth:['Width dimension','4.00 inches across the base.'],bpRule:['Steel rule','It measures the paper, not the part.'],bpCard:['Top view card','The view from above.'],
 bpPart:['Sensor bracket','Machined from aluminum. Part H5-200.'],bpCaliper:['Digital caliper','Two jaws and a number.'],bpPin:['Gauge pin','A round pin with a known size.'],bpHalfL:['Bracket, left half','What stays after the cut.'],bpHalfR:['Bracket, right half','The cut takes it away.'],bpPlane:['Cutting plane','Where the part gets cut open in the drawing.'],
 bpKitD:['Bracket','A plate with an upright and a big hole.'],bpKitB:['Bushing','A bronze-colored sleeve for the big hole.'],bpKitE:['Screws','Four, with six-sided heads.'],bpKitA:['Washers','Four flat rings.'],bpKitC:['Small pin','A short round pin.'],
 bpOld:['Left print','A folded copy.'],bpNew:['Right print','A folded copy.'],bpOrder:['Work order','It names the part and the revision to build.'],bpA:['Bracket A','Compare its corners and holes with the print.'],bpB:['Bracket B','Compare its corners and holes with the print.'],bpC:['Bracket C','Compare its corners and holes with the print.']});
})();
