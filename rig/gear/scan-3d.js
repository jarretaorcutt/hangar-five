/* A 3D scanning bench for the lesson "Scan a part into the computer".
   Rig.Gear['scan-3d']() gives back {group, scene(name,how)} and the moving pieces. Load kit.js and measuring.js first: the caliper comes from there.

   The part is measured in its own inches: x along the base, y up from the bottom, z toward the front. It is one list of solids and holes, SOLID.
   What must be true is worked out, not painted:
     a point is in the cloud only if a straight line from the projector AND one from the camera reach it past the solid part, at 70 degrees or less from square on
     the stripes on the part come from the same sum, done again for every dot of the picture, so they stop where the part shades itself
     the flat triangle of the laser bench gives the height that its screen shows
     the best fit is a real least squares fit over the scanned faces, and each color is the distance from the design along the face
   Stations, one at a time: tools, tri, words, scan, cloud, cut, copy.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench,stations,titleBlock}=Rig.Kit;
const BENCH=TOP+.04,K=.4,TX=1.3,TH=.42,HALF=3,U=[-.72,.56,.41],AIM=[0,2,0];
/** The training part and the training scanner. All of these belong to this lesson only. */
const JOB={bore:.501,limit:.03,wall:.048,known:5,far:13,near:11,best:12,low:-.022,high:.045,mid:.012};
Rig.Scan3d={K,JOB,at:(x,y,z)=>[TX+x*K,BENCH+TH+y*K,z*K]};
const CAST=['castIron',{color:'#a3a9ab',rough:.78,metal:.25}],BRIGHT=['chrome',{color:'#eef1f3',rough:.1}],CHALK=['paper',{color:'#f2f2ee'}],DARK=['powder',{color:'#2a3238'}],SHELL=['plastic',{color:'#d9dde0',rough:.4}],BLACK=['plastic',{color:'#171b1f',rough:.42}],SATIN=['stainless',{color:'#cfd4d8',rough:.36}],GRANITE=['rock',{color:'#33373b',rough:.4,grain:[30,.03,.2,.05],dirt:[0,0,0,0]}],INK=['cloth',{color:'#050607',rough:1}],CREAM='#f4f1e6',BLUE='#5aa2ff',AMBER='#ffb347';

/* ---------- the part, as solids and holes ---------- */
const SOLID={box:[[-3,0,-2,3,1.1,2],[-1.6,1,-.9,1.6,2.9,-.1],[-.2,1,-1.9,.2,1.8,-.8]],cz:[[0,2.9,1.6,-.9,-.1],[0,2.9,1.05,-1.05,.7]],hz:[[0,2.9,JOB.bore,-3,3]],hy:[[2.35,.95,.28,-1,3],[-2.35,.95,.28,-1,3],[0,1.3,.15,.2,3]]};
const {abs,max,min,sqrt}=Math;let a0=0,a1=0;
const slab=(o,d,lo,hi)=>{if(abs(d)<1e-9){if(o<lo||o>hi)a1=-1;return}let p=(lo-o)/d,q=(hi-o)/d;if(p>q){const t=p;p=q;q=t}if(p>a0)a0=p;if(q<a1)a1=q};
const tube=(ox,oy,oz,dx,dy,dz,c)=>{a0=-1e9;a1=1e9;slab(oz,dz,c[3],c[4]);const x=ox-c[0],y=oy-c[1],A=dx*dx+dy*dy,B=x*dx+y*dy,C=x*x+y*y-c[2]*c[2];if(A<1e-12){if(C>0)a1=-1;return}const D=B*B-A*C;if(D<=0){a1=-1;return}const s=sqrt(D),p=(-B-s)/A,q=(-B+s)/A;if(p>a0)a0=p;if(q<a1)a1=q};
const H0=new Float64Array(8),inHoles=(a,b)=>{let t=max(a,0);const e=min(b,1);for(let i=0;i<4&&t<e;i++)for(let j=0;j<8;j+=2)if(t>=H0[j]-1e-5&&t<H0[j+1])t=H0[j+1];return t<e-1e-4};
/** The holes along the line, worked out only when a solid lies in the way. */
const drill=(ox,oy,oz,dx,dy,dz)=>{const p=a0,q=a1;tube(ox,oy,oz,dx,dy,dz,SOLID.hz[0]);H0[0]=a0;H0[1]=a1>a0?a1:-9;for(let i=0,n=2;i<3;i++){tube(ox,oz,oy,dx,dz,dy,SOLID.hy[i]);H0[n++]=a0;H0[n++]=a1>a0?a1:-9}a0=p;a1=q};
/** Is the straight way from o to s blocked by the part? */
function blocked(ox,oy,oz,sx,sy,sz,more){
 const dx=sx-ox,dy=sy-oy,dz=sz-oz;let ready=false;
 for(let i=0;i<5;i++){
  if(i<3){const b=SOLID.box[i];a0=-1e9;a1=1e9;slab(ox,dx,b[0],b[3]);if(a1<=0||a0>=1)continue;slab(oy,dy,b[1],b[4]);if(a1<=0||a0>=1||a1<=a0)continue;slab(oz,dz,b[2],b[5]);if(i===2)slab((oy-1.1)/.7-oz,dy/.7-dz,-99,1.9)}
  else tube(ox,oy,oz,dx,dy,dz,SOLID.cz[i-3]);
  if(a1>a0&&a1>0&&a0<1){if(!ready){ready=true;drill(ox,oy,oz,dx,dy,dz)}if(inHoles(a0,a1))return true}}
 if(more)for(const b of more){a0=-1e9;a1=1e9;slab(ox,dx,b[0],b[3]);slab(oy,dy,b[1],b[4]);slab(oz,dz,b[2],b[5]);if(a1>a0&&a1>1e-3&&a0<1)return true}
 return false}
/** The same sum for the graphics chip: how the stripes know where the part is in its own way. */
const RAYS=`vec2 bx(vec3 o,vec3 d,vec3 a,vec3 b){vec3 p=(a-o)/d,q=(b-o)/d,m=min(p,q),n=max(p,q);return vec2(max(max(m.x,m.y),m.z),min(min(n.x,n.y),n.z));}
vec2 cy(vec3 o,vec3 d,vec3 c,vec2 z){vec2 x=o.xy-c.xy;float A=dot(d.xy,d.xy)+1e-9,B=dot(x,d.xy),D=B*B-A*(dot(x,x)-c.z*c.z);if(D<=0.)return vec2(1.,-9.);D=sqrt(D);vec2 q=(z-o.z)/d.z;return vec2(max((-B-D)/A,min(q.x,q.y)),min((-B+D)/A,max(q.x,q.y)));}
bool shut(vec2 s,vec2 a,vec2 b,vec2 c,vec2 e){if(s.y<=s.x||s.y<=0.||s.x>=1.)return false;float t=max(s.x,0.),z=min(s.y,1.);for(int i=0;i<4;i++){if(t>=a.x-1e-4&&t<a.y)t=a.y;if(t>=b.x-1e-4&&t<b.y)t=b.y;if(t>=c.x-1e-4&&t<c.y)t=c.y;if(t>=e.x-1e-4&&t<e.y)t=e.y;}return t<z-1e-3;}
bool shade(vec3 o,vec3 s){vec3 d=s-o+vec3(1e-5);vec2 a=cy(o,d,vec3(0.,2.9,${JOB.bore}),vec2(-3.,3.)),b=cy(o.xzy,d.xzy,vec3(2.35,.95,.28),vec2(-1.,3.)),c=cy(o.xzy,d.xzy,vec3(-2.35,.95,.28),vec2(-1.,3.)),e=cy(o.xzy,d.xzy,vec3(0.,1.3,.15),vec2(.2,3.));
 if(shut(bx(o,d,vec3(-3.,0.,-2.),vec3(3.,1.1,2.)),a,b,c,e))return true;if(shut(bx(o,d,vec3(-1.6,1.,-.9),vec3(1.6,2.9,-.1)),a,b,c,e))return true;
 if(shut(cy(o,d,vec3(0.,2.9,1.6),vec2(-.9,-.1)),a,b,c,e))return true;return shut(cy(o,d,vec3(0.,2.9,1.05),vec2(-1.05,.7)),a,b,c,e);}`;

/** The skin of the part in small patches: places, ways out, and which patches move with the wall. */
const SKIN=(()=>{
 const p=[],n=[],w=[],q=[],hole=[];
 const patch=(nu,nv,at,out,o={})=>{const b=p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,a=at(u,v,i),m=typeof out==='function'?out(u,v,i):out;p.push(...a);n.push(...m);w.push(o.wall?1:0);hole.push(o.kind||0)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;q.push([a,a+1,a+nv+2,a+nv+1])}};
 const rect=(o,a,b,out,k)=>patch(Math.max(1,Math.round(Math.hypot(...a)/.13)),Math.max(1,Math.round(Math.hypot(...b)/.13)),(u,v)=>[0,1,2].map(i=>o[i]+a[i]*u+b[i]*v),out,k);
 /** A flat face with a round hole. to(x,y) puts it in space, far(t) is how far the edge is that way, corners are the angles of its corners. */
 const ring=(cx,cy,r,far,corners,nv,to,out,k)=>{const A=Array.from({length:73},(_,i)=>i/72*2*PI);for(const c of corners)A.push((c+4*PI)%(2*PI));A.sort((a,b)=>a-b);patch(A.length-1,nv,(u,v,i)=>{const t=A[i],R=mix(r,far(t),v);return to(cx+Math.cos(t)*R,cy+Math.sin(t)*R)},out,k)};
 const box=(x0,y0,x1,y1)=>({far:t=>{const c=Math.cos(t),s=Math.sin(t);return Math.min(c>1e-9?x1/c:c<-1e-9?x0/c:1e9,s>1e-9?y1/s:s<-1e-9?y0/s:1e9)},corners:[[x1,y1],[x0,y1],[x0,y0],[x1,y0]].map(([x,y])=>Math.atan2(y,x))});
 for(const [y,out] of [[1.1,[0,1,0]],[0,[0,-1,0]]]){const to=(x,z)=>[x,y,z];for(const s of [-1,1]){const x0=s<0?-3:1.6,x1=s<0?-1.6:3,b=box(x0-s*2.35,-2-.95,x1-s*2.35,2-.95);ring(s*2.35,.95,.28,b.far,b.corners,14,to,out)}
  if(y){const b=box(-1.6,-1.4,1.6,.7);ring(0,1.3,.15,b.far,b.corners,14,to,out);rect([-1.6,y,-2],[3.2,0,0],[0,0,1.9],out)}else rect([-1.6,y,-2],[3.2,0,0],[0,0,4],out)}
 rect([-3,0,2],[6,0,0],[0,1.1,0],[0,0,1]);rect([-3,0,-2],[6,0,0],[0,1.1,0],[0,0,-1]);rect([-3,0,-2],[0,0,4],[0,1.1,0],[-1,0,0]);rect([3,0,-2],[0,0,4],[0,1.1,0],[1,0,0]);
 const D={far:t=>{const c=Math.cos(t),s=Math.sin(t);return s>=0?1.6:Math.min(1.6/Math.max(1e-9,Math.abs(c)),1.8/-s)},corners:[Math.atan2(-1.8,1.6),Math.atan2(-1.8,-1.6)]},W={wall:1};
 for(const [z,s] of [[-.1,1],[-.9,-1]])ring(0,2.9,1.05,D.far,D.corners,6,(x,y)=>[x,y,z],[0,0,s],W);
 for(const s of [-1,1])rect([s*1.6,1.1,-.9],[0,1.8,0],[0,0,.8],[s,0,0],W);patch(44,6,(u,v)=>[Math.cos(u*PI)*1.6,2.9+Math.sin(u*PI)*1.6,-.9+.8*v],u=>[Math.cos(u*PI),Math.sin(u*PI),0],W);
 const round=(r,z0,z1,s,k)=>patch(72,Math.max(1,Math.round((z1-z0)/.12)),(u,v)=>[Math.cos(u*2*PI)*r,2.9+Math.sin(u*2*PI)*r,mix(z0,z1,v)],u=>[s*Math.cos(u*2*PI),s*Math.sin(u*2*PI),0],k);
 round(1.05,-.1,.7,1,W);round(1.05,-1.05,-.9,1,W);round(JOB.bore,-1.05,.7,-1,{wall:1,kind:2});
 ring(0,2.9,JOB.bore,()=>1.05,[],5,(x,y)=>[x,y,.7],[0,0,1],{wall:1,kind:1});ring(0,2.9,JOB.bore,()=>1.05,[],5,(x,y)=>[x,y,-1.05],[0,0,-1],W);
 for(const s of [-1,1])patch(8,6,(u,v)=>[s*.2,1.1+.7*(1-u)*v,-.9-u],[s,0,0],W);{const l=Math.hypot(1,.7);patch(9,3,(u,v)=>[-.2+.4*v,1.8-.7*u,-.9-u],[0,1/l,-.7/l],W)}
 const down=(cx,cz,r,y0,y1,k)=>patch(36,Math.round((y1-y0)/.12),(u,v)=>[cx+Math.cos(u*2*PI)*r,mix(y0,y1,v),cz+Math.sin(u*2*PI)*r],u=>[-Math.cos(u*2*PI),0,-Math.sin(u*2*PI)],{kind:k});
 down(2.35,.95,.28,0,1.1,3);down(-2.35,.95,.28,0,1.1,3);down(0,1.3,.15,.2,1.1,4);patch(24,2,(u,v)=>[Math.cos(u*2*PI)*.15*v,.2,1.3+Math.sin(u*2*PI)*.15*v],[0,1,0],{kind:5});
 // Two triangles for each patch, turned to face the way out
 const ix=[],area=[];for(const c of q){const P=i=>[p[i*3],p[i*3+1],p[i*3+2]],[a,b,d,e]=c.map(P),x=[0,1,2].map(i=>d[i]-a[i]),y=[0,1,2].map(i=>e[i]-b[i]),z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=z[0]*n[c[0]*3]+z[1]*n[c[0]*3+1]+z[2]*n[c[0]*3+2];area.push(Math.hypot(...z)/2);ix.push(s>0?[c[0],c[1],c[2],c[0],c[2],c[3]]:[c[0],c[2],c[1],c[0],c[3],c[2]])}
 return{p,n,w,q,ix,area,hole}})();
const skinGeo=(list,lift=0)=>{const g=new T.BufferGeometry(),p=lift?SKIN.p.map((x,i)=>x+SKIN.n[i]*lift):SKIN.p;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(SKIN.n,3));g.setIndex((list||SKIN.ix).flat());return g};

/* ---------- what the scanner sees ---------- */
/** Where projector and camera stand, in the part's inches, when the table has turned by a. lay: the part lies on its side for the second scan. */
const eyes=(a,D,lay)=>{const l=Math.hypot(U[0],U[2]),side=[-U[2]/l,0,U[0]/l],c=Math.cos(-a),s=Math.sin(-a);return[1,-1].map(e=>{const x=AIM[0]+U[0]*D+side[0]*HALF*e,y=AIM[1]+U[1]*D,z=AIM[2]+U[2]*D+side[2]*HALF*e,X=c*x+s*z,Z=-s*x+c*z;return lay?[3-y,X+2,Z]:[X,y,Z]})};
const STEPS=36,SQUARE=Math.cos(70*PI/180);
const sees=(x,y,z,nx,ny,nz,E,more)=>{const ox=x+nx*.004,oy=y+ny*.004,oz=z+nz*.004;for(let i=0;i<2;i++){const s=E[i],dx=s[0]-ox,dy=s[1]-oy,dz=s[2]-oz;if((dx*nx+dy*ny+dz*nz)<SQUARE*sqrt(dx*dx+dy*dy+dz*dz))return false}for(let i=0;i<2;i++){const s=E[i];if(blocked(ox,oy,oz,s[0],s[1],s[2],more))return false}return true};
/** For each place: at which stop of the table the scanner first sees it. 99 means never. */
const firstSeen=function*(P,N,lay,by=1){const E=Array.from({length:STEPS},(_,i)=>eyes(i*2*PI/STEPS,JOB.best,lay)),more=lay?[[1.65,1.4,-1.4,3,3.4,.4]]:null,n=P.length/3,o=new Uint8Array(n);for(let i=0;i<n;i++){if(i%60===59)yield;o[i]=99;for(let k=0;k<STEPS;k+=by)if(sees(P[i*3],P[i*3+1],P[i*3+2],N[i*3],N[i*3+1],N[i*3+2],E[k],more)){o[i]=k;break}}return o};
let CLOUD=null;
/** The cloud: 21,000 places spread evenly over the skin, each with a little noise, sorted by when they are first seen. Worked out once, a little at a time while the first steps run (early), or at once when it is needed sooner (cloud). */
function* work(){
 const r=Rig.rng(41),P=[],N=[],kind=[],total=SKIN.area.reduce((a,b)=>a+b,0),many=21000,E=1e-3;let left=0;
 for(let i=0;i<SKIN.q.length;i++){const c=SKIN.q[i];if(i%80===79)yield;left+=SKIN.area[i]/total*many;while(left>=1){left--;const u=r(),v=r(),W=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v],a=[0,0,0],m=[0,0,0];c.forEach((k,j)=>{for(let e=0;e<3;e++){a[e]+=SKIN.p[k*3+e]*W[j];m[e]+=SKIN.n[k*3+e]*W[j]}});const l=Math.hypot(...m);for(let e=0;e<3;e++)m[e]/=l;
  if(SKIN.hole[c[0]]===2){const q=JOB.bore/sqrt(a[0]**2+(a[1]-2.9)**2);a[0]*=q;a[1]=2.9+(a[1]-2.9)*q}
  // A place that lies inside another piece of the part is no surface at all
  const o=a.map((x,e)=>x+m[e]*.004);if(blocked(o[0],o[1],o[2],o[0]+m[0]*E,o[1]+m[1]*E,o[2]+m[2]*E))continue;P.push(...a);N.push(...m);kind.push(SKIN.hole[c[0]])}}
 const A=yield*firstSeen(P,N),B=yield*firstSeen(P,N,true,2),n=kind.length,gauss=()=>(r()+r()+r()+r()-2)*1.7;const pts=P.map((x,i)=>x);for(let i=0;i<n;i++){const g=gauss()*.0015;for(let e=0;e<3;e++)pts[i*3+e]+=N[i*3+e]*g}
 const L=[.35,.75,.56],pack=(F,want)=>{const id=[];for(let i=0;i<n;i++)if(F[i]<99&&want(kind[i]))id.push(i);id.sort((a,b)=>F[a]-F[b]);const p=new Float32Array(id.length*3),c=new Float32Array(id.length*3),upTo=[];id.forEach((i,j)=>{const s=.34+.72*Math.max(0,N[i*3]*L[0]+N[i*3+1]*L[1]+N[i*3+2]*L[2])+.12*(N[i*3]+1);for(let e=0;e<3;e++){p[j*3+e]=pts[i*3+e];c[j*3+e]=s}});for(let k=0,j=0;k<STEPS;k++){while(j<id.length&&F[id[j]]<=k)j++;upTo.push(j)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingSphere();return{g,upTo}};
 const shiny=k=>k===1||k===2,both=[],mid=[],mn=[];SKIN.q.forEach(c=>{for(let e=0;e<3;e++){mid.push((SKIN.p[c[0]*3+e]+SKIN.p[c[1]*3+e]+SKIN.p[c[2]*3+e]+SKIN.p[c[3]*3+e])/4);mn.push(SKIN.n[c[0]*3+e]+SKIN.n[c[2]*3+e])}});for(let i=0;i<mn.length;i+=3){const l=Math.hypot(mn[i],mn[i+1],mn[i+2]);for(let e=0;e<3;e++)mn[i+e]/=l}
 const MA=yield*firstSeen(mid,mn,false,2),MB=yield*firstSeen(mid,mn,true,2);SKIN.q.forEach((c,i)=>{if(MA[i]<99||MB[i]<99)both.push(i)});
 // The bore, fitted with a circle by least squares, from the points that were really seen
 let q=[0,0,0,0,0,0,0,0,0],cnt=0;for(let i=0;i<n;i++)if(kind[i]===2&&(A[i]<99||B[i]<99)){const x=pts[i*3],y=pts[i*3+1]-2.9,z=x*x+y*y;cnt++;q[0]+=x*x;q[1]+=x*y;q[2]+=x;q[3]+=y*y;q[4]+=y;q[5]+=x*z;q[6]+=y*z;q[7]+=z}
 const m=[[q[0],q[1],q[2],q[5]],[q[1],q[3],q[4],q[6]],[q[2],q[4],cnt,q[7]]];for(let i=0;i<3;i++){const d=m[i][i];for(let j=i;j<4;j++)m[i][j]/=d;for(let k=0;k<3;k++)if(k!==i){const f=m[k][i];for(let j=i;j<4;j++)m[k][j]-=f*m[i][j]}}
 const cx=m[0][3]/2,cy=m[1][3]/2,bore={d:2*Math.sqrt(m[2][3]+cx*cx+cy*cy),n:cnt};
 // Best fit, front to back: the move that makes the sum of the squared distances smallest
 let top=0,all=0;for(const i of both){const c=SKIN.q[i][0],z=SKIN.n[c*3+2],a=SKIN.area[i]*z*z;all+=a;if(SKIN.w[c])top+=a}
 const seen=(F,k)=>{let j=0;for(let i=0;i<n;i++)if(F[i]<=k)j++;return j/n};
 return CLOUD={n,a:pack(A,k=>!shiny(k)),shine:pack(A,shiny),b:pack(B,()=>true),both,bore,share:top/all,seen:Array.from({length:STEPS},(_,k)=>seen(A,k)),lit:Float32Array.from({length:STEPS},(_,k)=>k)}}
let job=null;
/** The whole cloud, now. */
const cloud=()=>{if(!CLOUD){job=job||work();while(!CLOUD)job.next()}return CLOUD};
/** Work ahead in slices of 6 thousandths of a second, so that no step has to wait. */
const early=()=>{if(CLOUD)return;job=job||work();const end=performance.now()+6;while(!CLOUD&&performance.now()<end)job.next();if(!CLOUD)setTimeout(early,24)};

/** The color of a distance, on a scale whose limit is `lim`. Green inside the limit, warm where there is too much metal, blue where there is too little. */
const ramp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),LOW=[[.18,.56,.9],[.1,.14,.62]],HIGH=[[.96,.55,.12],[.78,.07,.08]],IN=[[.1,.6,.55],[.2,.68,.27],[.66,.8,.2]];
const hue=(d,lim)=>{const t=d/lim;if(t>1.0001)return ramp(...HIGH,Math.min(1,t-1));if(t<-1.0001)return ramp(...LOW,Math.min(1,-t-1));return t<0?ramp(IN[1],IN[0],-t):ramp(IN[1],IN[2],t)},css=c=>`rgb(${c.map(x=>Math.round(clamp(x,0,1)*255)).join()})`,signed=(d,n=3)=>(Math.abs(d)<.5/10**n?'':d>0?'+':'−')+Math.abs(d).toFixed(n);
const SPOT={devLow:[-1.15,1.1,1.0,JOB.low],devHigh:[-.95,3.85,-.1,JOB.high],devMid:[1.2,1.1,1.1,JOB.mid]};

/* ---------- things that are built more than once ---------- */
/** The bracket in its own inches, as a caster and a machinist leave it. */
function bracket(k,o={}){
 const m=o.m||CAST,P=(n,g=k)=>o.names?g.part(n):g.at(),b=P('castBase'),w=P('castWall');
 b.plate(m,[[-3,-2,.12],[3,-2,.12],[3,2,.12],[-3,2,.12]],1.1,0,.55,0,{rot:[PI/2,0,0],bevel:.05,holes:[[-2.35,.95,.28],[2.35,.95,.28],[0,1.3,.15]]});b.cyl(m,.16,.2,0,.12,1.3,{bevel:0});
 w.plate(m,[[-1.6,1],[1.6,1],[1.6,4.5,1.6],[-1.6,4.5,1.6]],.8,0,0,-.5,{bevel:.05,steps:18,holes:[[0,2.9,.52]]});w.sleeve(m,1.05,1.74,.53,0,2.9,-.18,{axis:'z',seg:56,bevel:.04});w.plate(m,[[.85,1],[1.95,1],[1.93,1.12,.05],[.85,1.86]],.4,0,0,0,{rot:[0,PI/2,0],bevel:.05});
 for(const [z,s] of [[-.1,1],[-.9,-1]])w.add(Rig.Kit.skinOf(2,8,(u,v)=>{const a=v*PI/2,R=.13;return[mix(-1.55,1.55,u),1.1+R-R*Math.sin(a),z+s*(R-R*Math.cos(a))]},null,s>0),[m[0],{...m[1],side:T.DoubleSide}]);
 const f=P('machinedFace');if(!o.raw){f.sleeve(BRIGHT,1.03,.03,.525,0,2.9,.69,{axis:'z',seg:64,bevel:.008});f.sleeve(BRIGHT,.527,1.74,.026,0,2.9,-.17,{axis:'z',seg:56,bevel:.004})}
 return f}
/** The scanner head in inches. Its two lenses look along +z, six inches apart. */
function head(k,o={}){
 const P=(n,...a)=>o.names?k.part(n,...a):k.at(...a),b=P('scannerHead');b.box(SHELL,8.8,2.1,2.1,0,0,-1.45,{r:.45,s:5});b.box(BLACK,8.2,1.6,.3,0,0,-.42,{r:.12});b.box(BLACK,4.2,.16,1.9,0,1.06,-1.45,{r:.06});
 for(const e of [1,-1]){const q=b.at(e*HALF,0,-.35,[0,-e*Math.atan(HALF/JOB.best),0]);q.sleeve(BLACK,.68,.7,.14,0,0,.1,{axis:'z',seg:40});q.cyl(['glass',{color:e>0?'#7fb4ff':'#33404c',clear:.75}],.54,.1,0,0,.2,{axis:'z',seg:36});q.cyl(BLACK,.3,.05,0,0,.12,{axis:'z'})}
 b.print(Rig.print(500,70,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,'CAMERA',140,36,24,'#cfd8dd',{a:'center'});text(g,'PROJECTOR',350,36,24,'#cfd8dd',{a:'center'})},{transparent:true}),6.6,.92,0,-.6,-.262);
 b.cyl(SATIN,.5,.5,0,-1.25,-1.45);
 const lb=P('laserLabel',-1.75,.05,-2.53,[0,PI,0]);lb.print(Rig.print(760,440,(g,w,h)=>{g.fillStyle='#f6c915';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#111';g.fillRect(8,8,w-16,104);text(g,'CAUTION',w/2,64,84,'#f6c915',{a:'center',w:800});
  g.save();g.translate(135,270);g.strokeStyle='#111';g.lineWidth=5;for(let i=0;i<12;i++){g.rotate(PI/6);g.beginPath();g.moveTo(20,0);g.lineTo(i%3?62:80,0);g.stroke()}g.beginPath();g.arc(0,0,17,0,7);g.fill();g.restore();g.fillStyle='#111';g.fillRect(135,266,150,9);
  text(g,'LASER RADIATION',305,185,43,'#111',{w:800});text(g,'DO NOT STARE',305,243,43,'#111',{w:800});text(g,'INTO BEAM',305,301,43,'#111',{w:800});text(g,'CLASS II LASER PRODUCT',w/2,388,44,'#111',{a:'center',w:800})}),3.1,1.8,0,0,0);
 const pw=P('powerKey',1.5,.2,-2.5,[0,PI,0]);pw.cyl(BLACK,.52,.18,0,0,.02,{axis:'z',seg:36});pw.cyl(SATIN,.36,.24,0,0,.08,{axis:'z',seg:32});pw.print(Rig.print(128,128,(g)=>{g.clearRect(0,0,128,128);g.strokeStyle='#14181b';g.lineWidth=12;g.beginPath();g.arc(64,70,34,-PI/2+.6,1.5*PI-.6);g.stroke();g.beginPath();g.moveTo(64,20);g.lineTo(64,66);g.stroke()},{transparent:true}),.52,.52,0,0,.21);
 return b}
/** A pin with a letter, to point at a place. */
const lineTo=(m,a,b)=>{const d=b.clone().sub(a),l=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
const glow=(c,k=1.4,o={})=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),...o});
const ghost=m=>{m.userData.ghost=true;m.userData.keep=true;m.castShadow=m.receiveShadow=false;m.raycast=()=>{};return m};

G['scan-3d']=()=>{
 const S={},H={S,D:JOB.best,theta:0,k:0,lim:.03,shift:0},R={};
 H.group=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // ---------- three tools ----------
   const s=st('toolsSet'),keep=q=>{q.group.userData.keep=true;return q};
   const c=s.part('cmm',3.1,0,-.55);c.box(DARK,3.7,.35,2.9,0,.175,0,{r:.05});c.box(GRANITE,3.8,.5,3,0,.6,0,{r:.04});c.print(Rig.print(640,90,(g,w,h)=>{g.fillStyle='#e9eef0';g.fillRect(0,0,w,h);text(g,'COORDINATE MEASURING MACHINE',w/2,48,27,'#16212b',{a:'center',w:800})}),2.5,.35,0,.6,1.505);
   const br=keep(c.at(0,.85,-.35));R.bridge=br.group;for(const x of [-1.72,1.72]){br.box(SHELL,.3,2.6,.7,x,1.3,0,{r:.08});br.box(BLACK,.36,.22,.95,x,.13,0,{r:.05})}br.box(SHELL,3.9,.55,.6,0,2.75,0,{r:.1});br.box(BLACK,3.5,.08,.05,0,2.75,.31,{r:.01});
   const car=keep(br.at(0,2.75,.45));R.quill=car.group;car.box(SHELL,.62,.85,.4,0,0,0,{r:.08});const ram=keep(car.at());R.ram=ram.group;ram.box(SATIN,.2,2.7,.2,0,.4,.05,{r:.03});ram.cyl(BLACK,.1,.24,0,-1.05,.05,{});ram.ball(BLACK,.11,0,-1.2,.05);ram.cyl(BLACK,.045,.24,0,-1.2,-.08,{axis:'z'});ram.cyl(SATIN,.014,.34,0,-1.2,-.36,{axis:'z'});ram.ball(['gloss',{color:'#c4122c'}],.04,0,-1.2,-.55);
   const pt=c.at(0,.85,-.42);pt.group.scale.setScalar(.25);bracket(pt);
   const h=s.part('toolScanner',-.75,0,-.5);for(let i=0;i<3;i++){const a=i*2*PI/3+.4;h.tube(DARK,[[0,.9,0],[Math.cos(a)*.75,.05,Math.sin(a)*.75]],.05);h.ball(BLACK,.07,Math.cos(a)*.75,.07,Math.sin(a)*.75)}h.cyl(DARK,.06,.9,0,1.25,0);h.ball(BLACK,.12,0,1.72,0);const hh=h.at(0,2.1,.15,[.12,.18,0]);hh.group.scale.setScalar(.27);head(hh);
   const cl=s.part('toolCaliper',-.75,.42,1.75,[-.5,.05,0]);cl.group.userData.keep=true;const cc=cl.at();cc.group.scale.setScalar(.36);Rig.Measuring.caliper(cc,{});for(const x of [.3,1.7])s.box(DARK,.1,.36,.25,-.75+x,.18,1.6,{r:.02})}

  { // ---------- one point, one triangle ----------
   const s=st('triSet',.7),q=.55,f=s.part('triFrame');f.box(DARK,4.6,.12,1.9,.8,.06,0,{r:.03});f.box(SATIN,.24,4.1,.24,-.85,2.1,-.65,{r:.03});f.box(SATIN,3.6,.22,.24,.95,4.02,-.65,{r:.03});f.box(BLACK,.3,.3,.7,0,3.85,-.35,{r:.04});f.box(BLACK,.3,.3,.7,3.3*q,3.85,-.35,{r:.04});
   f.print(Rig.print(620,80,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'BASE 3.30 IN.  KNOWN',w/2,43,48,'#16212b',{a:'center',w:800})}),1.35,.175,.92,4.02,-.525);
   const la=s.part('triLaser',0,6*q+.12,0);la.cyl(BLACK,.17,.62,0,.33,0,{seg:32});la.cyl(SATIN,.12,.08,0,.02,0,{seg:28});
   const tilt=Math.atan(3.3/4.25),ca=s.part('triCamera',3.3*q,6*q+.12,0,[0,0,-tilt]);ca.box(BLACK,.42,.5,.42,0,.5,0,{r:.05});ca.sleeve(BLACK,.17,.3,.04,0,.13,0,{seg:32});ca.cyl(['glass',{color:'#33404c',clear:.8}],.13,.03,0,.03,0,{seg:28});
   const bk=s.part('triBlock');bk.group.userData.keep=true;R.block=bk.group;bk.box(['plastic',{color:'#e4e2da',rough:.8}],1.7,.2,1.1,0,-.1,0,{r:.03});bk.box(['plastic',{color:'#c9c6bc',rough:.8}],1.2,.12,.8,0,-.26,0,{r:.02});const jk=s.part('triJack');jk.group.userData.keep=true;R.jack=jk.group;jk.cyl(SATIN,.16,1,0,.5,0);
   R.camera=live(1000,640,(g,w,h,o)=>{g.fillStyle='#0b1318';g.fillRect(0,0,w,h);text(g,'WHAT THE CAMERA SEES',w/2,50,46,'#9fb4bf',{a:'center'});g.fillStyle='#1c2830';g.fillRect(40,95,920,220);const X=v=>40+v/640*920;g.strokeStyle='#ffcf5a';g.lineWidth=5;g.setLineDash([16,10]);g.beginPath();g.moveTo(X(o.mark||281),95);g.lineTo(X(o.mark||281),315);g.stroke();g.setLineDash([]);text(g,'MARK',X(o.mark||281),347,34,'#ffcf5a',{a:'center',w:800});
    const x=X(o.px||0),d=g.createRadialGradient(x,205,2,x,205,30);d.addColorStop(0,'#fff');d.addColorStop(.35,'#ff5a4d');d.addColorStop(1,'rgba(255,40,30,0)');g.fillStyle=d;g.fillRect(x-30,175,60,60);
    text(g,'SPOT AT DOT '+Math.round(o.px||0)+' OF 640',40,420,44,'#e6eef2');if(o.done){text(g,'LASER ANGLE 90.0°',40,495,37,'#ff8a7d');text(g,'CAMERA ANGLE '+o.ang.toFixed(1)+'°',500,495,37,AMBER);text(g,'HEIGHT '+o.h.toFixed(2)+' IN.',40,580,66,'#8df0b4',{w:800})}else text(g,'HEIGHT ?',40,580,66,'#5d707b',{w:800})},{glow:.55});
   const sc=s.part('triScreen',3.75,0,-1.1,[0,-.28,0]);sc.box(BLACK,3.3,2.2,.12,0,1.75,0,{r:.06});sc.print(R.camera.m,3.1,1.984,0,1.75,.065);sc.box(DARK,.3,.7,.12,0,.35,-.05,{r:.03});sc.box(DARK,1.3,.06,.8,0,.03,0,{r:.02})}

  { // ---------- three scanners, one ball ----------
   const s=st('wordsSet',1.2),D=[['wordA','SCANNER A',[1.0031,1.0029,1.0030,1.0030,1.0032],.005],['wordB','SCANNER B',[.9978,1.0021,.9995,1.0024,.9983],.005],['wordC','SCANNER C',[1.0001,.9999,1.0000,1.0001,.9999],.1]];
   D.forEach(([n,t,v,sp],i)=>{const p=s.part(n,(i-1)*2.75,0,0);p.box(BLACK,2.5,2.35,.1,0,2.35,-.8,{r:.05});for(const x of [-.9,.9])p.box(DARK,.12,1.3,.12,x,.62,-.85,{r:.02});p.box(DARK,2.3,.08,1.2,0,.04,-.5,{r:.02});
    p.print(Rig.print(960,900,(g,w,h)=>{g.fillStyle='#0d161c';g.fillRect(0,0,w,h);text(g,t,w/2,66,76,'#f3f6f7',{a:'center',w:800});text(g,'FIVE SCANS OF THE SAME BALL',w/2,150,46,'#9fb4bf',{a:'center'});const X=q=>w/2+(q-1)*1e5*.95;g.strokeStyle='#8df0b4';g.lineWidth=6;g.beginPath();g.moveTo(X(1),215);g.lineTo(X(1),560);g.stroke();text(g,'TRUE 1.0000',X(1),600,48,'#8df0b4',{a:'center',w:800});g.fillStyle='#ffcf5a';v.forEach((q,j)=>{g.beginPath();g.arc(X(q),260+j*62,19,0,7);g.fill()});g.strokeStyle='#40525c';g.lineWidth=3;g.beginPath();g.moveTo(60,650);g.lineTo(w-60,650);g.stroke();for(const q of [.996,.998,1.002,1.004]){g.beginPath();g.moveTo(X(q),640);g.lineTo(X(q),662);g.stroke();text(g,q.toFixed(3),X(q),695,40,'#9fb4bf',{a:'center'})}text(g,'SPACE BETWEEN POINTS',w/2,770,44,'#9fb4bf',{a:'center'});text(g,sp.toFixed(3)+' IN.',w/2,836,64,'#f3f6f7',{a:'center',w:800})}),2.4,2.25,0,2.35,-.745);
    const c=p.at(0,.68,.35);p.lathe(SATIN,[[0,.34],[.2,.34,.03],[.12,.1],[.4,.08,.03],[.4,0],[0,0]],0,0,.35,{seg:36});
    if(sp<.05){c.ball(['plastic',{color:'#86a9c9',rough:.55}],.42,0,0,0,{seg:56});c.ring(INK,.4195,.012,0,.06,0,{seg:72})}
    else{const g=new T.IcosahedronGeometry(.43,2);c.add(g,Object.assign(new T.MeshStandardMaterial({color:'#86a9c9',roughness:.6,flatShading:true}),{}),0,0,0)}})}

  { // ---------- the scan ----------
   const s=st('scanSet',TX);
   const tb=s.part('turntable');tb.cyl(DARK,1.55,.26,0,.13,0,{seg:72,bevel:.05});const tt=s.part('turnDisc',0,.26,0);tt.group.userData.keep=true;R.table=tt.group;tt.cyl(['plastic',{color:'#1d2429',rough:.7}],1.62,TH-.26,0,(TH-.26)/2,0,{seg:80,bevel:.03});
   tt.many(['plastic',{color:'#9aa6ad'}],new T.BoxGeometry(1,1,1),Array.from({length:36},(_,i)=>{const a=i*PI/18;return[Math.cos(a)*1.52,TH-.258,Math.sin(a)*1.52,0,-a,0,i%9?.08:.16,.006,.016]}));tt.box(SATIN,.3,.1,.16,0,.08,1.66,{r:.03});
   const P=tt.at(0,TH-.26,0);P.group.userData.keep=true;P.group.scale.setScalar(K);R.part=P.group;const f=bracket(P,{names:true});f.group.userData.keep=true;R.bright=f.group;
   const wh=P.at();wh.group.userData.keep=true;R.chalk=wh.group;wh.sleeve(CHALK,1.035,.034,.53,0,2.9,.692,{axis:'z',seg:64,bevel:.008});wh.sleeve(CHALK,.53,1.75,.034,0,2.9,-.17,{axis:'z',seg:56,bevel:.004});
   // Reference targets: a white dot in a black ring
   R.dots=(q,x,y,z,rot)=>{const d=q.at(x,y,z,rot);d.cyl(BLACK,.15,.012,0,.006,0,{seg:28,bevel:.002});d.cyl(['paper',{color:'#ffffff'}],.085,.014,0,.009,0,{seg:24,bevel:.002});return d};
   const tg=P.part('targetsOn');tg.group.userData.keep=true;R.targets=tg.group;for(const [x,y,z,r] of [[-2.35,1.105,-1.15],[-1.55,1.105,1.65],[-.55,1.105,1.65],[2.3,1.105,-1.3],[-1.28,1.6,-.095,1],[1.25,1.95,-.095,1]])R.dots(tg,x,y,z,r?[PI/2,0,0]:undefined);
   // The scanner on its stand
   const hd=s.at();hd.group.userData.keep=true;R.head=hd.group;hd.group.scale.setScalar(K);head(hd,{names:true});
   const lamp=hd.part('rangeLamp',2.9,.2,-2.5,[0,PI,0]);lamp.group.userData.keep=true;lamp.ring(BLACK,.42,.09,0,0,.02,{axis:'z',seg:40});R.lampAt=lamp.group;
   const pole=s.part('scanStand');pole.group.userData.keep=true;R.pole=pole.group;pole.cyl(DARK,.075,1,0,.5,0);const foot=s.part('scanFoot');foot.group.userData.keep=true;R.foot=foot.group;for(let i=0;i<3;i++){const a=i*2*PI/3+.9;foot.tube(DARK,[[0,.95,0],[Math.cos(a)*.95,.06,Math.sin(a)*.95]],.055);foot.ball(BLACK,.075,Math.cos(a)*.95,.075,Math.sin(a)*.95)}foot.cyl(SATIN,.12,.2,0,.98,0);foot.cyl(SATIN,.1,.3,0,1.3,0);
   // The screen
   R.screen=live(1100,840,(g,w,h,o)=>{g.fillStyle='#0b1318';g.fillRect(0,0,w,h);g.fillStyle='#15222a';g.fillRect(0,0,w,86);text(g,o.t||'SCAN 1',32,46,46,'#f3f6f7',{w:800});if(o.r)text(g,o.r,w-32,46,44,'#8df0b4',{a:'right',w:800});
    if(o.big)o.big.forEach(([a,b,c],i)=>{text(g,a,70,210+i*150,54,'#9fb4bf');text(g,b,w-70,210+i*150,82,c||'#f3f6f7',{a:'right',w:800})});
    if(o.range){const X=d=>70+(d-8)/8*960;for(const [a,b,c] of [[8,JOB.near,'#c33a2f'],[JOB.near,JOB.far,'#37a857'],[JOB.far,16,'#2f6fc4']]){g.fillStyle=c;g.fillRect(X(a),h-120,X(b)-X(a),44)}g.fillStyle='#fff';g.beginPath();g.moveTo(X(o.range),h-124);g.lineTo(X(o.range)-20,h-160);g.lineTo(X(o.range)+20,h-160);g.fill();text(g,'TOO CLOSE',70,h-40,50,'#ff9b92');text(g,'GOOD',X(12),h-40,50,'#8df0b4',{a:'center'});text(g,'TOO FAR',w-70,h-40,50,'#9cc4ff',{a:'right'})}},{glow:.5});
   const mo=s.part('scanScreen',3.15,0,-1.45,[0,-.34,0]);mo.box(BLACK,3.3,2.55,.12,0,1.75,0,{r:.06});mo.print(R.screen.m,3.14,2.4,0,1.75,.065);mo.box(DARK,.32,.6,.12,0,.32,-.06,{r:.03});mo.box(DARK,1.5,.06,.9,0,.03,0,{r:.02});const mc=mo.at(0,1.18,.13);mc.group.userData.keep=true;mc.group.scale.set(.4,.4,.02);const mt=mc.at(0,0,0,[.5,0,0]),mr=mt.at();mt.group.userData.keep=mr.group.userData.keep=true;R.small=mr.group;R.smallTilt=mc.group;
   // Calibration plate, and a bar with two balls whose distance is known
   const pl=s.part('calPlate',-.35,0,2.15);pl.group.userData.keep=true;R.plate=pl.group;const pp=pl.at(0,.02,0,[-.38,.0,0]);pp.group.userData.keep=true;R.plateTilt=pp.group;pp.box(BLACK,1.6,1.2,.07,0,.62,0,{r:.03});pp.print(Rig.print(800,600,(g,w,h)=>{g.fillStyle='#0c0f11';g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<11;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(50+i*70,55+j*70,(i===5&&j===3)||(i===7&&j===3)||(i===5&&j===5)?27:16,0,7);g.fill()}}),1.52,1.14,0,.62,.037);pl.box(DARK,.9,.3,.06,0,.15,-.2,{r:.02,rot:[.5,0,0]});
   const bb=s.part('ballBar',1.95,0,2.15);bb.group.userData.keep=true;R.bar=bb.group;const CER=['gloss',{color:'#f1f0ea'}];for(const e of [-1,1]){bb.ball(CER,.2,e*K*2.5,.36,0,{seg:40});bb.cyl(SATIN,.05,.1,e*K*2.5,.13,0)}bb.box(BLACK,2.5,.09,.3,0,.045,0,{r:.03});bb.print(Rig.print(760,90,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);text(g,'BALL TO BALL 5.0000 IN.',w/2,48,54,'#16212b',{a:'center',w:800})}),1.35,.16,0,.3,.02);bb.box(DARK,1.4,.2,.03,0,.29,0,{r:.01});
   // Spray can of removable scanning coat
   const cn=s.part('sprayCan',.9,0,2.3);cn.group.userData.keep=true;R.can=cn.group;cn.lathe(['paint',{color:'#e8ecee'}],[[0,1.05],[.2,1.02,.08],[.26,.9,.08],[.26,.04,.03],[0,0]],0,0,0,{seg:44});cn.cyl(SATIN,.27,.04,0,.03,0,{seg:44});cn.cyl(BLACK,.09,.14,0,1.12,0,{seg:24});cn.cyl(SATIN,.02,.03,-.09,1.14,0,{axis:'x'});const cu=Rig.form.cyl(.264,.62,{seg:44,bevel:0});cn.add(cu,Rig.print(900,360,(g,w,h)=>{g.fillStyle='#e8ecee';g.fillRect(0,0,w,h);g.fillStyle='#22566f';g.fillRect(0,40,w,280);for(const x of [225,675]){text(g,'SCAN COAT',x,130,46,'#fff',{a:'center',w:800});text(g,'REMOVABLE',x,205,36,'#fff',{a:'center'});text(g,'READ THE SDS',x,265,32,'#ffd27a',{a:'center'})}}),0,.5,0,[0,-PI/2,0]);
   const sh=s.part('targetSheet',2.25,.01,1.5,[0,-.12,0]);sh.group.userData.keep=true;R.sheet=sh.group;sh.box(['paper',{color:'#e6dcae'}],1.1,.012,.8,0,.006,0,{r:.004});for(let i=0;i<3;i++)for(let j=0;j<2;j++){const d=sh.at(-.34+i*.34,.013,-.18+j*.36);d.group.scale.setScalar(K);R.dots(d,0,0,0)}
   const tl=s.part('targetTool',1.42,.012,1.5);tl.group.userData.keep=true;R.tool=tl.group;tl.group.scale.setScalar(K);R.dots(tl,0,0,0)}

  { // ---------- in the computer ----------
   const s=st('cloudSet');R.board=live(1800,1100,(g,w,h,o)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#101b22');q.addColorStop(1,'#0a1116');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#14222b';g.lineWidth=2;for(let x=0;x<w;x+=90){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=10;y<h;y+=90){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
     text(g,o.t||'',640,60,54,'#f3f6f7',{w:800});(o.rows||[]).forEach(([a,b,c],i)=>{text(g,a,640,130+i*62,42,'#9fb4bf');text(g,b,1330,130+i*62,50,c||'#f3f6f7',{a:'right',w:800})});
     if(o.lim){const X=1500,Y=150,L=800,m=o.lim*2,y=d=>Y+L/2-d/m*L/2;for(let i=0;i<L;i++){g.fillStyle=css(hue((L/2-i)/(L/2)*m,o.lim));g.fillRect(X,Y+i,80,1.5)}g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(X,Y,80,L);text(g,'INCHES',X+40,Y+L+92,38,'#9fb4bf',{a:'center'});text(g,'TOO MUCH',X+40,Y-34,34,'#ffb08a',{a:'center',w:800});for(const [d,b] of [[m,0],[o.lim,1],[0,0],[-o.lim,1],[-m,0]]){g.fillStyle='#fff';g.fillRect(X+80,y(d)-2,b?34:18,b?6:4);text(g,signed(d),X+122,y(d),b?48:40,b?'#fff':'#b9c8d0',{w:b?800:600})}text(g,'TOO LITTLE',X+40,Y+L+40,34,'#9cc4ff',{a:'center',w:800})}},{glow:.5});
   const b=s.part('bigScreen',1.45,0,-2.35);b.box(BLACK,8.95,5.55,.14,0,2.95,-.02,{r:.07});b.print(R.board.m,8.75,5.35,0,2.95,.06);for(const x of [-2.6,2.6])b.box(DARK,.3,.3,.9,x,.15,0,{r:.05});
   const p=s.part('viewDisc',1.05,0,.1);p.cyl(DARK,2.75,.16,0,.08,0,{seg:80,bevel:.04});p.ring(['stainless',{color:'#6f8794',rough:.4}],2.68,.02,0,.162,0,{seg:96});const v=p.at(0,.2,0,[0,.42,0]);v.group.userData.keep=true;v.group.scale.setScalar(.72);R.view=v.group;
   for(const [n,x,y,z,r,a] of [['spotBlind',0,1.12,1.3,.27,'y'],['spotMount',2.35,1.12,.95,.4,'y'],['spotBore',0,2.9,.74,.62,'z']]){const q=v.part(n,x,y,z);q.group.userData.keep=true;q.ring(['gloss',{color:'#ffb52e'}],r,.045,0,0,0,{axis:a==='z'?'z':undefined,seg:56,thin:12});q.cyl(['smoked',{color:'#ffd27a',clear:.08}],r,.01,0,0,0,{axis:a==='z'?'z':undefined,seg:40});R[n]=q.group}
   for(const [n,[x,y,z]] of Object.entries(SPOT)){const q=v.part(n,x,y,z);q.group.userData.keep=true;q.ball(['gloss',{color:'#ffffff'}],.07,0,0,0,{seg:20});R[n]=q.group}
   const li=v.part('fillLid',0,1.108,1.3);li.group.userData.keep=true;R.lid=li.group;li.cyl(['gloss',{color:'#ff8a1f'}],.2,.02,0,0,0,{seg:36})}

  { // ---------- a deep hole, cut open ----------
   const s=st('cutSet',1.3),q=2.1,r=.15,d=.9,t=Math.tan(Math.atan(HALF/JOB.best)),b=s.part('holeCut',0,.1,0);b.box(DARK,5,.1,2,0,-.05,0,{r:.03});b.plate(CAST,[[-1*q,0],[1*q,0],[1*q,1.1*q],[r*q,1.1*q],[r*q,.2*q],[-r*q,.2*q],[-r*q,1.1*q],[-1*q,1.1*q]],1.2,0,0,0,{bevel:.012});
   b.print(Rig.print(900,110,(g,w,h)=>{g.fillStyle='#16222a';g.fillRect(0,0,w,h);text(g,'0.30 WIDE   0.90 DEEP   CUT OPEN',w/2,58,42,'#f3f5f5',{a:'center',w:800})}),2.7,.33,0,.2,.62);R.cut={q,r,d,t,g:b.group}
   const ld=b.part('cutLid');ld.group.userData.keep=true;R.cutLid=ld.group;ld.box(['gloss',{color:'#ff8a1f'}],r*2*q+.12,.05,1.2,0,1.1*q+.02,0,{r:.015})}

  { // ---------- copy a part that carries a load ----------
   const s=st('copySet',.9);for(const [n,x,o] of [['liftOriginal',-1.15,{m:['castIron',{color:'#7b8387',rough:.6}]}],['liftCopy',1.9,{m:['plastic',{color:'#e07a28',rough:.55}],raw:true}]]){const p=s.part(n,x,.02,.55,[0,.3,0]),b=p.at();b.group.scale.setScalar(.38);bracket(b,o);
     if(!o.raw){b.cyl(SATIN,.48,2.9,0,2.9,-.1,{axis:'z',seg:40});for(const e of [-1,1])b.cyl(SATIN,.68,.18,0,2.9,-.1+e*1.4,{axis:'z',seg:6})}else b.many(['plastic',{color:'#b75f1b'}],new T.BoxGeometry(1,1,1),Array.from({length:14},(_,i)=>[0,.08+i*.075,2.001,0,0,0,5.8,.012,.01]));
     p.print(Rig.print(760,130,(g,w,h)=>{g.fillStyle=o.raw?'#fff3e6':CREAM;g.fillRect(0,0,w,h);text(g,o.raw?'PRINTED COPY':'HOIST BRACKET, IN USE',w/2,68,46,'#16212b',{a:'center',w:800})}),1.75,.3,0,.2,.79)}
   R.facts=live(1500,760,(g,w,h,o)=>{g.fillStyle='#0d161c';g.fillRect(0,0,w,h);text(g,'WHAT THE SCAN KNOWS',50,66,60,'#f3f6f7',{w:800});[['Shape of this one worn part','YES','#8df0b4'],['Kind of metal, heat treatment','NO','#ff9b92'],['Cracks and holes inside','NO','#ff9b92'],['Rated load, proof test','NO','#ff9b92'],['Who owns the design','NO','#ff9b92']].forEach(([a,b,c],i)=>{const y=180+i*118;g.fillStyle=i%2?'#0d161c':'#13212a';g.fillRect(20,y-56,w-40,112);text(g,a,50,y,54,'#dbe6eb');text(g,i<(o.n||0)?b:'?',w-60,y,66,i<(o.n||0)?c:'#5d707b',{a:'right',w:800})})},{glow:.5});
   const b=s.part('factBoard',.4,0,-1.7);b.box(BLACK,5.7,2.95,.12,0,3.15,0,{r:.06});b.print(R.facts.m,5.54,2.807,0,3.15,.065);for(const x of [-2,2])b.box(DARK,.16,1.75,.12,x,.86,-.02,{r:.03})}
 },{scale:1});

 // ---------- what is drawn by the sums ----------
 const shade=()=>Rig.current?.rig.shade(),wake=()=>Rig.current?.rig.wake(400),add=(g,o)=>{g.add(ghost(o));return o};
 // Stripes: a thin skin over the part. Every dot asks if the projector can reach it.
 const stripe=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{pj:{value:V()},aim:{value:V()},rt:{value:V(1,0,0)},ink:{value:1},coat:{value:1},on:{value:1}},
  vertexShader:'varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 P,N;uniform vec3 pj,aim,rt;uniform float ink,coat,on;\n${RAYS}\nvoid main(){vec3 n=normalize(N),l=pj-P;float f=dot(n,normalize(l));if(on<.5||f<.03||shade(P+n*.02,pj))discard;vec3 w=normalize(aim-pj),v=P-pj;float a=dot(v,rt)/dot(v,w),s=sin(a*6.28318*60.),k=mix(.5,smoothstep(-.35,.35,s),ink);vec2 c=P.xy-vec2(0.,2.9);bool shiny=coat<.5&&length(c)<1.04&&P.z>.68;if(shiny){float z=exp(-pow((c.x+c.y*.6+.25)*3.2,2.));gl_FragColor=vec4(vec3(1.3,1.45,1.7),z*.9);return;}gl_FragColor=vec4(mix(vec3(.02,.04,.12),vec3(.12,.42,1.35)*(.45+.55*f),k),.62);}`});
 R.stripes=add(R.part,new T.Mesh(skinGeo(null,.012),stripe));R.stripes.renderOrder=3;
 const beam=(c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(15),3));g.setIndex([0,1,2,0,2,3,0,3,4,0,4,1]);const m=add(R.head,new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(c),transparent:true,opacity:.04,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})));m.frustumCulled=false;return m};
 R.beams=[beam(BLUE),beam(AMBER)];
 R.lamp=add(R.lampAt,new T.Mesh(new T.CircleGeometry(.34,28),glow('#37d36a')));R.lamp.position.z=.06;
 const dots=(home,g,c,size)=>{const m=ghost(new T.Points(g,new T.PointsMaterial({size,vertexColors:true,color:new T.Color(c),sizeAttenuation:true})));m.frustumCulled=false;home.add(m);return m};
 let made=false;
 /** The clouds and the mesh, made when a step first needs them. */
 const make=()=>{if(made)return CLOUD;made=true;const C=cloud();R.pts=[dots(R.small,C.a.g,'#a9d4ff',.026),dots(R.small,C.shine.g,'#a9d4ff',.026)];
  const L=R.view;R.one=new T.Group;R.two=new T.Group;for(const g of [R.one,R.two]){g.userData.keep=true;L.add(g)}R.one.add(dots(R.one,C.a.g.clone(),'#7fbcff',.034),dots(R.one,C.shine.g.clone(),'#7fbcff',.034));R.two.add(dots(R.two,C.b.g,'#ffb04a',.034));
  // What does not belong to the part: the table top, and points that hang in the air
  const r=Rig.rng(9),p=[],c=[];for(let i=0;i<2600;i++){const a=r()*2*PI,q=Math.sqrt(r())*3.9,x=Math.cos(a)*q,z=Math.sin(a)*q;if(Math.abs(x)<3.05&&Math.abs(z)<2.05)continue;p.push(x,0,z);c.push(.6,.6,.6)}for(let i=0;i<110;i++){p.push((r()-.5)*7,1.2+r()*3.6,(r()-.5)*4.6);c.push(1,1,1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));R.stray=dots(L,g,'#e06a5c',.034);
  const mg=skinGeo(C.both.map(i=>SKIN.ix[i]));mg.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(SKIN.p.length).fill(.62),3));R.mesh=new T.Mesh(mg,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}));const inside=ghost(new T.Mesh(mg,new T.MeshBasicMaterial({color:'#0c1216',side:T.BackSide})));R.mesh.add(inside);R.mesh.castShadow=R.mesh.receiveShadow=true;R.mesh.userData.keep=true;R.mesh.raycast=()=>{};L.add(R.mesh);
  R.fit=add(L,new T.Mesh(new T.CylinderGeometry(C.bore.d/2,C.bore.d/2,2.9,64,1,true).rotateX(PI/2),new T.MeshBasicMaterial({color:'#ffb347',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false})));R.fit.position.set(0,2.9,-.1);
  R.planes=[[[0,1.1,0],[-PI/2,0,0],6.8,4.8],[[0,2.6,-.1],[0,0,0],4.2,4.4]].map(([q,rot,w,h])=>{const m=add(L,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:'#5fd0a0',transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false})));m.position.set(...q);m.rotation.set(...rot);return m});return C};
 // The laser bench
 const q=.55,ray=c=>add(S.triSet,new T.Mesh(new T.CylinderGeometry(.012,.012,1,8),glow(c,1.6)));R.rays=[ray('#ff3b2e'),ray(AMBER)];R.dot=add(S.triSet,new T.Mesh(new T.SphereGeometry(.045,16,10),glow('#ff5a4d',2.4)));const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));tg.setIndex([0,1,2]);R.tri=add(S.triSet,new T.Mesh(tg,new T.MeshBasicMaterial({color:'#8df0b4',transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})));R.tri.frustumCulled=false;
 const px=h=>320+Math.tan(Math.atan(3.3/(6-h))-Math.atan(3.3/4.25))*1500;
 /** Raise the block. The spot, the way to the camera and the picture follow. */
 H.raise=(h,done)=>{H.h=h;const y=h*q+.12;R.block.position.y=y;R.jack.scale.y=Math.max(.02,y-.32-.1);R.jack.position.y=.1;const a=V(0,6*q+.12,0),b=V(0,y,0),c=V(3.3*q,6*q+.12,0);lineTo(R.rays[0],a,b);lineTo(R.rays[1],b,c);R.dot.position.copy(b);const p=R.tri.geometry.attributes.position;[a,b,c].forEach((v,i)=>p.setXYZ(i,v.x,v.y,v.z));p.needsUpdate=true;R.tri.visible=!!done;H.px=px(h);R.camera.set({px:H.px,mark:px(1.5),done,h,ang:Math.atan((6-h)/3.3)*180/PI});shade()};
 // The cut hole: the last straight ways in
 {const {r,d,t,g}=R.cut,Q=R.cut.q,y1=1.1*Q,y0=.2*Q,top=1.35;for(const e of [1,-1]){const m=glow(e>0?BLUE:AMBER,1.5),x=-e*r*Q,b=V(x+e*d*Q*t,y0,.64),a=V(x-e*top*t,y1+top,.64);const l=add(g,new T.Mesh(new T.CylinderGeometry(.014,.014,1,8),m));lineTo(l,a,b);const l2=add(g,new T.Mesh(new T.CylinderGeometry(.014,.014,1,8),m)),x2=e*r*Q;lineTo(l2,V(x2-e*(d*Q+top)*t,y1+top,.64),V(x2,y0,.64));
   const w=add(g,new T.Mesh(new T.BoxGeometry(r*Q-Math.abs(b.x)*1,.05,.06),m));w.position.set(e*(r*Q+Math.abs(b.x))/2,y0+.03,.62)}}

 // ---------- what moves ----------
 /** How far the scanner stands from the part, in inches. The lamp, the stripes and the bar on the screen follow. */
 H.away=D=>{H.D=D;const c=[0,TH+AIM[1]*K,0],p=U.map((u,i)=>c[i]+u*D*K);R.head.position.set(...p);R.head.lookAt(R.head.parent.localToWorld(V(...c)));R.pole.position.set(p[0]+U[0]*1.45*K,1,p[2]+U[2]*1.45*K);R.pole.scale.y=p[1]+U[1]*1.45*K-1-.42;R.foot.position.set(R.pole.position.x,0,R.pole.position.z);
  const good=D>=JOB.near&&D<=JOB.far;R.lamp.material.color.set(good?'#37d36a':D<JOB.near?'#ff4a3c':'#4a90ff').multiplyScalar(1.5);stripe.uniforms.ink.value=clamp(1-Math.max(0,Math.abs(D-JOB.best)-1)/2,0,1);
  R.beams.forEach((m,i)=>{const e=i?-1:1,a=m.geometry.attributes.position,w=3.5,h=2.7,z=D;a.setXYZ(0,e*HALF,0,0);[[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([x,y],j)=>a.setXYZ(j+1,x,y,z));a.needsUpdate=true});aimAt();shade()};
 const aimAt=()=>{const [p,c]=eyes(H.theta,H.D);stripe.uniforms.pj.value.set(...p);stripe.uniforms.rt.value.set(p[0]-c[0],p[1]-c[1],p[2]-c[2]).normalize();stripe.uniforms.aim.value.set(...AIM)};
 /** Turn the table, in degrees. The cloud holds everything seen on the way: `k` is the farthest stop. */
 H.turnTo=(deg,k)=>{H.theta=deg*PI/180;R.table.rotation.y=H.theta;R.small.rotation.y=H.theta;aimAt();if(k!==undefined){const C=make();H.k=Math.max(0,Math.min(STEPS-1,Math.floor(k/10+1e-6)));R.pts[0].geometry.setDrawRange(0,C.a.upTo[H.k]);R.pts[1].geometry.setDrawRange(0,C.shine.upTo[H.k]);R.pts[1].visible=!!H.coated;H.count=C.a.upTo[H.k]+(H.coated?C.shine.upTo[H.k]:0);H.pct=100*C.seen[H.k];R.screen.set({t:'SCAN 1',r:Math.round(H.pct)+'% SEEN'})}wake()};
 H.coat=v=>{H.coated=v;R.chalk.visible=v;stripe.uniforms.coat.value=v?1:0;shade()};
 H.show=o=>R.screen.set(o);H.stripes=v=>{stripe.uniforms.on.value=v?1:0;R.stripes.visible=!!v;R.beams.forEach(b=>b.visible=!!v);wake()};
 H.board=o=>R.board.set(o);H.facts=n=>R.facts.set({n});
 /** Turn scan B on scan A. off: degrees away from where it belongs. The gap is the mean distance between the same places in both, with 0.002 inch of scanner noise in it. */
 let far=0;H.join=off=>{const C=make(),a=off*PI/180;R.two.rotation.y=a;if(!far){const p=C.b.g.attributes.position;for(let i=0;i<p.count;i++)far+=Math.hypot(p.getX(i),p.getZ(i));far/=p.count}H.gap=sqrt((2*Math.sin(a/2)*far)**2+.002**2);R.board.set({t:'JOIN TWO SCANS',rows:[['Scan A, standing up','BLUE','#7fbcff'],['Scan B, on its side','ORANGE','#ffb04a'],['Average gap',H.gap.toFixed(3)+' in.',H.gap<.02?'#8df0b4':'#ff9b92']]});wake()};
 /** Color the mesh. mode bumps: three spots. mode wall: the whole wall stands forward. shift: how far the scan is moved, front to back. */
 H.paint=(mode,lim,shift=0)=>{const C=make(),c=R.mesh.geometry.attributes.color,n=SKIN.w.length,B=Object.values(SPOT),flat=!mode;for(let i=0;i<n;i++){let d=0,x=SKIN.p[i*3],y=SKIN.p[i*3+1],z=SKIN.p[i*3+2];if(flat){c.setXYZ(i,.6,.66,.7);continue}if(mode==='bumps'){for(const b of B){const l=((x-b[0])**2+(y-b[1])**2+(z-b[2])**2)/.12;if(l<9)d+=b[3]*Math.exp(-l)}}else d=SKIN.n[i*3+2]*(shift+(SKIN.w[i]?JOB.wall:0));const h=hue(d,lim);c.setXYZ(i,h[0]*h[0],h[1]*h[1],h[2]*h[2])}c.needsUpdate=true;H.lim=lim;H.shift=shift;H.datum=shift;H.wallDev=shift+JOB.wall;wake();return C};
 H.best=()=>-JOB.wall*make().share;H.bore=()=>make().bore;H.seenAll=()=>make().seen;
 /** What stands on the big screen: parts of it by name. */
 H.see=o=>{make();R.one.visible=!!o.a;R.two.visible=!!o.b;R.stray.visible=!!o.stray;R.mesh.visible=!!o.mesh;R.fit.visible=!!o.fit;R.planes.forEach(p=>p.visible=!!o.fit);for(const n of ['spotBlind','spotMount','spotBore'])R[n].visible=!!o.spots;for(const n in SPOT)R[n].visible=!!o.dev;R.lid.visible=!!o.lid;shade()};
 H.probe=(x,y,z)=>{R.quill.position.x=x;R.ram.position.y=y;R.bridge.position.z=-.35+z;shade()};H.tool=()=>R.tool;H.spots=()=>{const f=(x,y,z)=>R.part.localToWorld(V(x,y,z));R.part.updateWorldMatrix(true,true);return{open:f(1.15,1.11,.75),row:f(.45,1.11,1.65),edge:f(1.75,1.08,2.02),hole:f(2.35,1.11,.95)}};
 H.attach=rig=>{H.home=R.tool.parent;rig.world.attach(R.tool);H.toolAt=R.tool.position.clone()};
 H.cloud=cloud;setTimeout(early,1500);H.R=R;H.lidOn=v=>{R.cutLid.visible=v;shade()};
 H.scene=(name,o={})=>{S.only(name);H.at=name;R.tool.visible=name==='scan'&&!!o.tool;
  if(name==='tools')H.probe(-.95,.1,.6);if(name==='tri')H.raise(o.h??.5,o.done);
  if(name==='scan'){H.coat(o.coat!==false);H.away(o.D??JOB.best);R.part.visible=o.part!==false;R.targets.visible=!!o.targets;R.plate.visible=!!o.plate;R.plate.position.set(-.35,0,2.15);R.plate.rotation.set(0,0,0);R.bar.visible=!!o.bar;R.bar.position.set(1.95,0,2.15);R.can.visible=!!o.can;R.can.position.set(.9,0,2.3);R.can.rotation.set(0,0,0);R.sheet.visible=!!o.tool;if(o.tool&&H.toolAt){R.tool.position.copy(H.toolAt);R.tool.rotation.set(0,0,0)}
   if(o.seen!==undefined)H.turnTo(o.deg||0,o.seen);else{H.turnTo(o.deg||0);if(made)R.pts.forEach(p=>p.visible=false)}if(o.seen!==undefined)R.pts[0].visible=true;H.stripes(o.stripes!==false&&o.part!==false);if(o.screen)R.screen.set(o.screen)}
  if(name==='cloud'){H.see(o);H.join(o.off||0);if(o.mesh)H.paint(o.paint,o.lim||.03,o.shift||0);if(o.board)R.board.set(o.board)}
  if(name==='cut')H.lidOn(!!o.lid);if(name==='copy')H.facts(o.n||0);shade();return H};
 H.scene('scan',{});return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 cmm:['Coordinate measuring machine','A probe touches the part, one point at a time.'],toolScanner:['3D scanner','It takes thousands of points at once.'],toolCaliper:['Caliper','It measures between two jaws.'],
 triFrame:['Frame','It holds laser and camera a known distance apart.'],triLaser:['Laser','It sends one thin beam straight down.'],triCamera:['Camera','It looks at the spot from the side.'],triBlock:['Block','The surface to measure.'],triJack:['Lift','It raises the block.'],triScreen:['Camera picture','Where the spot lands in the picture.'],
 wordA:['Scanner A','Look at its five dots.'],wordB:['Scanner B','Look at its five dots.'],wordC:['Scanner C','Look at its dots and at its ball.'],
 turntable:['Turntable','It turns the part in front of the scanner.'],turnDisc:['Turntable','It turns the part in front of the scanner.'],castBase:['Rough cast base','Dull gray, as it came from the mold.'],castWall:['Rough cast wall','Dull gray, as it came from the mold.'],machinedFace:['Polished face and bore','Machined bright, like a mirror.'],targetsOn:['Reference targets','White dots in black rings.'],
 scannerHead:['Scanner','A projector and a camera, 6 inches apart.'],laserLabel:['Laser label','It says which class the laser is.'],powerKey:['Power switch','It starts the scanner.'],rangeLamp:['Distance lamp','Red is too close, blue is too far.'],scanStand:['Stand','It holds the scanner still.'],scanFoot:['Stand','It holds the scanner still.'],scanScreen:['Scan screen','The points so far.'],
 calPlate:['Calibration plate','White circles whose places are known.'],ballBar:['Ball bar','Two balls, 5.0000 inches apart.'],sprayCan:['Scan coat','A thin white coat that comes off again.'],targetSheet:['Sheet of targets','Peel one off and stick it on.'],targetTool:['Reference target','A white dot in a black ring.'],
 bigScreen:['Computer screen','What the scan looks like in the computer.'],viewDisc:['View','The scan, larger than life.'],spotBlind:['Small deep hole','0.30 inch wide and 0.90 inch deep.'],spotMount:['Bolt hole','It goes all the way through.'],spotBore:['Bore','It goes all the way through.'],devLow:['Spot 1','A low spot.'],devHigh:['Spot 2','A high spot.'],devMid:['Spot 3','A spot that is a little high.'],fillLid:['Filled hole','The computer drew this. Nobody measured it.'],
 holeCut:['The deep hole, cut open','Blue is the light. Orange is what the camera sees.'],cutLid:['Filled hole','The computer drew this lid.'],liftOriginal:['Hoist bracket','The part that carries the load.'],liftCopy:['Printed copy','The same shape.'],factBoard:['What the scan knows','Shape only.']});
})();
