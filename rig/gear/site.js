/* Rig gear: a place to stand, for the safety lessons. Scenery that goes around the work, so it stands somewhere real and not in the dark.
   Each safety lesson paints its own place, in Rig.places, with what Rig._place gives it. Then: P=Rig.place(rig,'lockRoom')
   P.quiet(0..1), P.hide('fenceBack',true), P.pieces, P.cost() and P.remove().
   Scenery is only a backdrop. Nobody can tap it, and whatever comes between you and the work fades away.
   Every fixed thing is poured into a few big meshes. Each shape carries its own color, shine and grain, so a whole house wall is one drawing call.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,{form,V,clamp,mix,rng}=Rig,PI=Math.PI,LOOKS=Rig.LOOKS,PLACES={};

/* ---------- the light and air every piece shares ---------- */
/* uHub: middle of what you came to see, and in y how far it stretches to each side. uPool: the light on the machine reaches this far, then falls to z. uDeep: where the evening haze starts and ends.
   uLp, uLc: four small lamps, place with fade, then color. uWin: a lit window at x, from z to z. uWy: its sill, its head, and the lamp in the room behind it. */
const AIR=`uniform vec3 uHub,uPool,uHaze,uWc;uniform vec2 uDeep;uniform vec4 uLp[4],uWin,uWy;uniform vec3 uLc[4];uniform float uDim;
float rigFar(vec3 p){vec2 q=p.xz-uHub.xz;q.x=max(abs(q.x)-uHub.y,0.);return length(q);}
float rigPool(vec3 p){return mix(uPool.z,1.,1.-smoothstep(uPool.x,uPool.y,rigFar(p)));}
vec3 rigLamps(vec3 p,vec3 n){vec3 s=vec3(0.);
 for(int i=0;i<4;i++){vec3 d=uLp[i].xyz-p;float k=dot(d,d);s+=uLc[i]*(max(dot(n,d)*inversesqrt(k+1e-4),0.)*.86+.14)/(1.+k*uLp[i].w);}
 // The window throws its own shape across the yard, softer the farther it goes.
 float gap=uWin.x-p.x;if(gap>.02){vec3 S=vec3(uWin.x+uWy.z,uWy.w,(uWin.y+uWin.z)*.5);float t=gap/(S.x-p.x);vec3 h=mix(p,S,t);float b=.05+.05*gap,m=(uWin.y+uWin.z)*.5;
  float a=smoothstep(uWin.y-b,uWin.y+b,h.z)*(1.-smoothstep(uWin.z-b,uWin.z+b,h.z))*smoothstep(uWy.x-b,uWy.x+b,h.y)*(1.-smoothstep(uWy.y-b,uWy.y+b,h.y));a*=1.-.6*(1.-smoothstep(.03+b*.3,.09+b,abs(h.y-(uWy.x+uWy.y)*.5)));
  vec3 d=S-p;s+=uWc*a*(max(dot(n,normalize(d)),0.)*.8+.2)/(1.+dot(d,d)*.018);}
 return s;}
vec3 rigAir(vec3 c,vec3 p){float f=smoothstep(uDeep.x,uDeep.y,rigFar(p));c=mix(c,uHaze,f);return mix(c,c*vec3(.17,.2,.27)+vec3(.001,.002,.004),uDim);}
`,DITHER='fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))';
const lampSet=()=>({uHub:{value:V()},uPool:{value:V(5,15,.3)},uHaze:{value:new T.Color('#24394a')},uWc:{value:V()},uDeep:{value:new T.Vector2(16,46)},uLp:{value:[0,1,2,3].map(()=>new T.Vector4(0,-50,0,1))},uLc:{value:[0,1,2,3].map(()=>V())},uWin:{value:new T.Vector4(-99,0,0,0)},uWy:{value:new T.Vector4(0,0,4,6)},uDim:{value:0},rigT:Rig.clock});
/* The parts of a shader every piece needs: where each point is in the world, and which way it faces. */
const WHERE='varying vec3 vW,vNw;',WORLD=`{vec4 q=vec4(transformed,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
 #endif
 vW=(modelMatrix*q).xyz;vNw=normalize(mat3(modelMatrix)*n);}`;
/** Teach a lit material about this place. `f` may add to the shader before it is built. */
function dress(m,L,f,key){
 const gone={value:0};m.userData.gone=gone;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,L,{uGone:gone});
  s.vertexShader=WHERE+'\n'+s.vertexShader.replace('#include <project_vertex>',WORLD+'\n#include <project_vertex>');
  s.fragmentShader=WHERE+'uniform float uGone;\n'+AIR+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(uGone>0.&&${DITHER}<uGone)discard;`)
   .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{float k=rigPool(vW);reflectedLight.directDiffuse*=k;reflectedLight.directSpecular*=k;}')
   .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*rigLamps(vW,rigN);outgoingLight=rigAir(outgoingLight,vW);\n#include <opaque_fragment>')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 rigN=vNw;');
  f?.(s)};
 m.customProgramCacheKey=()=>'place'+key;return m}
/** The plain picture's version: all the light is worked out at the corners. */
const PLAINLIGHT=`vec3 plainLight(vec3 p,vec3 n){float k=rigPool(p);return (vec3(.2,.27,.34)*(.75+.25*n.y)+vec3(1.,.93,.84)*.62*max(dot(n,normalize(vec3(-.62,1.2,.75))),0.)*k)+rigLamps(p,n)*.8;}`;
const plainMat=(L,vert,frag,o={})=>new T.ShaderMaterial({uniforms:{...L,uGone:{value:0},...(o.uniforms||{})},side:o.side||T.FrontSide,vertexShader:AIR+PLAINLIGHT+vert,fragmentShader:'uniform float uGone;\n'+frag.replace('void main(){',`void main(){if(uGone>0.&&${DITHER}<uGone)discard;`)});
const OUT='\nif(!all(lessThan(abs(gl_FragColor.rgb),vec3(6e4))))gl_FragColor.rgb=vec3(0.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

/* ---------- a pile: many things poured into one mesh ---------- */
const col=new T.Color(),p3=V(),q3=V();
/** Colors and finishes used all over a place: [color, {rough, metal, bump, mottle, grain}]. grain is noise tiles per foot along x, y and z, so a low number stretches it into wood grain. */
const FINISH={
 paint:{rough:.62,mottle:.07,grain:[.5,3,.5],bump:.06},trim:{rough:.5,mottle:.05,grain:[1,1,1],bump:.03},concrete:{rough:.92,mottle:.34,grain:[1.7,1.7,1.7],bump:.32},
 wood:{rough:.86,mottle:.42,grain:[5,.32,5],bump:.3},woodX:{rough:.82,mottle:.34,grain:[.32,5,5],bump:.22},woodZ:{rough:.82,mottle:.34,grain:[5,5,.32],bump:.22},
 metal:{rough:.42,metal:.75,mottle:.08,grain:[2,2,2],bump:.03},coat:{rough:.46,mottle:.05,grain:[3,3,3],bump:.03},plastic:{rough:.5,mottle:.04,grain:[3,3,3],bump:.02},
 paper:{rough:.95,mottle:.12,grain:[1,1,1],bump:.08},fluff:{rough:1,mottle:.5,grain:[5,5,5],bump:.9},glow:{rough:.6,glow:1,mottle:0},soil:{rough:1,mottle:.5,grain:[2,2,2],bump:.6}
};
function pile(seed=3){
 const P=[],N=[],C=[],M=[],G=[],I=[],r=rng(seed),st=[new T.Matrix4()];
 const fin=o=>{const f=typeof o==='string'?FINISH[o]:{...(FINISH[o?.is]||{}),...o};return{rough:.8,metal:0,glow:0,bump:0,mottle:0,grain:[1,1,1],...f}};
 const S={r,
  /** One corner: place, way it faces, color as three numbers, finish. */
  v(p,n,c,f,k=1){const m=st.at(-1);p3.set(p[0],p[1],p[2]).applyMatrix4(m);q3.set(n[0],n[1],n[2]).transformDirection(m);if(f.shade)k*=f.shade(p3.x,p3.y,p3.z);P.push(p3.x,p3.y,p3.z);N.push(q3.x,q3.y,q3.z);C.push(c.r*k,c.g*k,c.b*k);M.push(f.rough,f.metal,f.glow,f.bump);G.push(f.grain[0],f.grain[1],f.grain[2],f.mottle);return P.length/3-1},
  tri(a,b,c){I.push(a,b,c)},
  tint(color,vary=0){const c=col.set(color).clone();if(vary){const k=1+(r()-.5)*2*vary;c.r*=k*(1+(r()-.5)*vary*.5);c.g*=k;c.b*=k*(1+(r()-.5)*vary*.6)}return c},
  /** Four corners going around counterclockwise as you look at the face. */
  quad(a,b,c,d,color,o){const f=fin(o),t=color.isColor?color:S.tint(color,f.vary),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;const m=n.map(x=>x/l),i=[a,b,c,d].map((p,j)=>S.v(p,m,t,f,f.k?.[j]??1));I.push(i[0],i[1],i[2],i[0],i[2],i[3]);return S},
  /** A box from corner to corner. Its edges are cut back and shaded round, for 44 triangles. */
  box(x0,x1,y0,y1,z0,z1,color,o){
   const f=fin(o),t=color.isColor?color:S.tint(color,f.vary),lo=[Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1)],hi=[Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1)],b=Math.min(f.bev??.12,(hi[0]-lo[0])*.3,(hi[1]-lo[1])*.3,(hi[2]-lo[2])*.3),id={};
   for(let a=0;a<3;a++)for(const s of [0,1]){const n=[0,0,0];n[a]=s?1:-1;const u=(a+1)%3,w=(a+2)%3;for(const i of [0,1])for(const j of [0,1]){const p=[0,0,0];p[a]=s?hi[a]:lo[a];p[u]=i?hi[u]-b:lo[u]+b;p[w]=j?hi[w]-b:lo[w]+b;id[a+''+s+i+j]=S.v(p,n,t,f)}}
   const c=(a,s,i,j)=>id[a+''+s+i+j],Q=(p,q,x,y)=>I.push(p,q,x,p,x,y);
   for(let a=0;a<3;a++)for(const s of [0,1]){const q=[c(a,s,0,0),c(a,s,1,0),c(a,s,1,1),c(a,s,0,1)];if(!s)q.reverse();Q(...q)}
   if(b>0){// Along each edge, join the two faces that meet there.
    for(let a=0;a<3;a++){const u=(a+1)%3;for(const s of [0,1])for(const t2 of [0,1]){// face a side s meets face u side t2; the edge runs along w
      const A=j=>c(a,s,t2,j),B=j=>c(u,t2,j,s),q=[A(0),B(0),B(1),A(1)];if((s^t2)===0)Q(...q);else Q(...q.reverse())}}
    for(const x of [0,1])for(const y of [0,1])for(const z of [0,1]){const q=[c(0,x,y,z),c(1,y,z,x),c(2,z,x,y)];(x+y+z)%2?I.push(q[0],q[1],q[2]):I.push(q[0],q[2],q[1])}}
   return S},
  /** Any shape from rig/form.js. */
  add(geo,color,o,x=0,y=0,z=0,rot){const f=fin(o),t=S.tint(color,f.vary),m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),V(1,1,1));st.push(st.at(-1).clone().multiply(m));const p=geo.attributes.position,n=geo.attributes.normal,at=P.length/3;for(let i=0;i<p.count;i++)S.v([p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],t,f);const g=geo.index;for(let i=0;i<(g?g.count:p.count);i++)I.push(at+(g?g.getX(i):i));st.pop();return S},
  rod(x,y,z,rad,len,axis,color,o={}){return S.add(form.cyl(rad,len,{seg:o.seg||14,bevel:o.bevel??Math.min(.1,rad*.2),steps:1,r2:o.r2}),color,o,x,y,z,axis==='x'?[0,0,-PI/2]:axis==='z'?[PI/2,0,0]:[0,0,0])},
  pipe(pts,rad,color,o={}){return S.add(form.tube(pts,rad,{bend:o.bend??1.5,seg:o.seg||10,steps:o.steps||4,soft:o.soft,caps:false}),color,o)},
  /** Work from another origin for a while: S.at([x,y,z],turn,()=>{...}). turn is about y, in radians. */
  at(p,turn,f){const m=new T.Matrix4().makeRotationY(turn||0).setPosition(p[0],p[1],p[2]);st.push(st.at(-1).clone().multiply(m));f();st.pop();return S},
  mesh(mats){const g=new T.BufferGeometry(),A=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));A('position',P,3);A('normal',N,3);A('color',C,3);A('aM',M,4);A('aG',G,4);g.setIndex(I);const m=new T.Mesh(g,mats());m.receiveShadow=true;m.name='pile';return m}};
 return S}
/** The one material every pile uses. */
function pileMat(L){
 const [A]=Rig.noise(),m=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.8}),L,s=>{s.uniforms.rigA={value:A};
  s.vertexShader='attribute vec4 aM,aG;varying vec4 vM,vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vG=aG;');
  s.fragmentShader='varying vec4 vM,vG;uniform sampler2D rigA;vec3 rigB;float rigF;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 q=vW*vG.xyz,a=abs(vNw);float ax=step(a.y,a.x)*step(a.z,a.x),ay=(1.-ax)*step(a.z,a.y);vec2 u=ax>.5?q.zy:ay>.5?q.xz:q.xy;vec4 t=texture2D(rigA,u),r=texture2D(rigA,u*.19+.37);
   rigF=(r.b-.5)+(t.b-.5)*.7;diffuseColor.rgb*=max(.1,1.+rigF*vG.w);vec2 g=(t.rg-.5)*vM.w;rigB=ax>.5?vec3(0.,g.y,g.x):ay>.5?vec3(g.x,0.,g.y):vec3(g.x,g.y,0.);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM.x+rigF*.25,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
   .replace('vec3 rigN=vNw;','normal=normalize(normal-mat3(viewMatrix)*rigB);vec3 rigN=normalize(vNw-rigB);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*vM.z*(1.-.62*uDim);')},'pile');
 m.userData.plain=plainMat(L,`attribute vec3 color;attribute vec4 aM;varying vec3 vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);vC=rigAir(color*plainLight(w.xyz,n)+color*aM.z*.8,w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);${OUT}}`);
 return m}

const small=()=>Math.min(screen.width||1000,screen.height||1000)<700||(navigator.hardwareConcurrency||4)<4;
Rig.PARTS=Rig.PARTS||{};
LOOKS.desert={sky:'#3f7ab5',haze:'#a9c1cf',env:.8,exposure:.98,key:['#fff0d2',3.3,-.62,1.35,.75],rim:['#ffe2ba',.7,.9,.5,-.8],hemi:['#bcd6ea','#a98a66',.75],floor:null,mirror:0,far:64,under:'#b08d68',panels:LOOKS.day.panels,
 boxes:[['#fff6e6',7,-5,8.5,4,5,4],['#eaf4ff',2.2,0,9,0,14,14]]};
LOOKS.shopEvening={sky:'#141c25',haze:'#2b343b',env:.68,exposure:1.06,key:['#fff0de',2.85,-.62,1.2,.75],rim:['#ffb87a',1.05,1,.42,-.5],hemi:['#a9c0d2','#2f2e2c',.5],shade:.62,floor:null,mirror:0,under:'#24292c',panels:LOOKS.studio.panels,
 boxes:[['#f4f8ff',7,0,8,1.5,8,5],['#ffe6c6',5.5,-8.5,3,3,2.6,9],['#ffc994',3,8.5,2.5,-3,2.6,7],['#dfefff',2,2,3.5,9,9,2.4],['#ffffff',3,-3,5,-8.5,7,1.2]]};
LOOKS.kitchen={...LOOKS.shopEvening,sky:'#16283f',haze:'#4a5b69',env:.72,key:['#fff5e8',2.8,-.62,1.2,.75],rim:['#c6dcee',1,1,.42,-.6],hemi:['#bcd2e2','#33383c',.6],shade:.75,under:'#39434a',
 boxes:[['#f4f8ff',7,0,8,1.5,8,5],['#eef4fa',5.5,-8.5,3,3,2.6,9],['#dfefff',4,8.5,2.5,-3,2.6,7],['#dfefff',2.4,2,3.5,9,9,2.4],['#ffffff',3,-3,5,-8.5,7,1.2]]};
/* ---------- the one call ---------- */
/** Put the machine on this stage somewhere real. Give back a handle: quiet, hide, pieces, remove. */
Rig.place=(rig,name,o={})=>{
 const make=PLACES[name];if(!rig||!make)return null;rig.setting?.userData.place?.remove();
 // Find the machine by its parts, in inches.
 const find=n=>{const b=rig.part(n)?rig.boxOf(n):null;return b&&!b.isEmpty()?{x0:b.min.x*12,x1:b.max.x*12,y1:b.max.y*12,z0:b.min.z*12,z1:b.max.z*12,x:(b.min.x+b.max.x)*6,z:(b.min.z+b.max.z)*6}:null},cab=find('cabinet'),wall=find('wall'),air=find('airCabinet'),unit=o.unit||(cab?[cab.x,cab.z]:[0,0]),half=cab?(cab.x1-cab.x0)/2:14.5;
 const X=o.wall??(wall?wall.x0:unit[0]+half+28),cut=o.cut??(wall?wall.z1:unit[1]+17),P=make(rig,{...o,unit,wall:X,cut,slice:o.slice??(wall?wall.z0:cut),inside:o.inside===false?null:Array.isArray(o.inside)?o.inside:air?[air.x,air.z]:null,entry:o.entry||[unit[0]+half,14.2,unit[1]+10.9],lean:o.lean??small()});
 P.rig=rig;P.group.userData.place=P;P.group.name='place';rig.light(P.look);rig.scenery(P.group);
 /* Step aside: five lines of sight from your eye to what you are looking at. A piece that any of them runs into fades away. */
 const eye=V(),aim=V(),right=V(),up=V(),d=V(),forced=new Set;const night=P.night??1,when=P.when||{};let dim=0,ask=0,glass=rig.clear?night:0,last='';
 const hits=(b,p,q)=>{let a=0,z=1;for(const [lo,hi,s,e] of [[b[0],b[1],p.x,q.x],[b[2],b[3],p.y,q.y],[b[4],b[5],p.z,q.z]]){const w=e-s;if(Math.abs(w)<1e-6){if(s<lo||s>hi)return false;continue}let m=(lo-s)/w,n=(hi-s)/w;if(m>n)[m,n]=[n,m];a=Math.max(a,m);z=Math.min(z,n);if(a>z)return false}return a<.97};
 const look=()=>{const v=rig.view();P.tick?.(v,rig);eye.copy(rig.cam.position).multiplyScalar(12);right.setFromMatrixColumn(rig.cam.matrixWorld,0);up.setFromMatrixColumn(rig.cam.matrixWorld,1);const s=v.dist*12*.15;
  for(const p of P.pieces){p.want=forced.has(p.name)||(when[p.name]&&!when[p.name](v))?1:0;if(p.want||!p.box)continue;for(const [a,b] of [[0,0],[1.5,0],[-1.5,0],[0,1],[0,-.8]]){aim.set(v.x*12,v.y*12,v.z*12).addScaledVector(right,a*s).addScaledVector(up,b*s);if(hits(p.box,eye,aim)){p.want=1;break}}}};
 const paint=p=>{p.g.visible=p.k<.995;p.g.traverse(m=>{const q=m.material;if(!q)return;const rich=q.userData.rich||q;if(rich.userData.gone)rich.userData.gone.value=p.k;const pl=rich.userData.plain;if(pl)pl.uniforms.uGone.value=p.k;if(rich.transparent&&!rich.userData.gone){rich.userData.full??=rich.opacity;rich.opacity=rich.userData.full*(1-p.k)}})};
 const extra=[];P.group.traverse(m=>m.isInstancedMesh&&extra.push(m));
 const off=[rig.on('frame',dt=>{look();let busy=false;for(const p of P.pieces)if(p.k!==p.want){const k=rig.calm?p.want:p.k+(p.want-p.k)*(1-Math.exp(-dt*7));p.k=Math.abs(k-p.want)<.012?p.want:k;paint(p);if(p.k!==p.want)busy=true}
   const w=Math.max(ask,glass);if(dim!==w){dim=rig.calm||Math.abs(dim-w)<.01?w:dim+(w-dim)*(1-Math.exp(-dt*5));P.L.uDim.value=dim;rig.dome.material.uniforms.dim.value=dim;if(dim!==w)busy=true}
   const lv=rig.level;if(lv!==last){last=lv;for(const m of extra)m.count=Math.round(m.userData.full*(lv>=2?1:m.userData.keep?(lv>=0?1:.75):lv>=0?.7:.42))}if(busy)rig.wake(80)}),rig.on('clear',n=>{glass=n?night:0;rig.wake(400)})];
 /** 0 is the whole place, 1 is almost dark. */
 P.quiet=(v=1)=>{ask=v;rig.wake(400)};
 P.hide=(n,on=true)=>{for(const k of [].concat(n))on?forced.add(k):forced.delete(k);rig.wake(400)};
 /** Meshes and triangles this place adds to every frame. */
 P.cost=()=>{let n=0,t=0;P.group.traverse(m=>{if(m.isMesh){n++;const g=m.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});return{meshes:n,triangles:Math.round(t)}};
 P.remove=()=>{for(const f of off)f();rig.scenery(null);rig.dome.material.uniforms.dim.value=0;P.group.traverse(m=>{m.geometry?.dispose();m.material?.dispose?.()})};
 rig.wake(400);return P};
Object.assign(Rig,{places:PLACES,pile,_place:{AIR,dress,plainMat,plainLight:PLAINLIGHT,lampSet,pileMat,FINISH,OUT,DITHER}});
})();
