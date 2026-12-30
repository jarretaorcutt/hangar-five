/* The thermal inspection: a building with a flat roof, a solar array and a power pole, a drone with a thermal camera, and the screen of that camera.
   Rig.Gear['thermal']() gives back {group, scene(name,how)} and the moving pieces. The drone and the person come from rig/gear/fieldkit.js, so load that file first.
   The picture on the screen is worked out, not painted. For every pixel a line runs from the lens into the scene (Rig.Thermal.shoot). Where it lands, the surface has a temperature and an emissivity.
   The camera gets the heat that the surface gives off, plus the part that it mirrors from the sky, the room or the sun. Then the lens blurs it a little and the scale turns it into colors.
   The normal photo comes from the same lines, so both pictures always match. All temperatures in here are in °F, and all of them belong to this training site.
   The site is built at 1 unit = 15 feet. The drone is drawn larger than that.
   Stations: block, plate, site, two, prints, pole, cards.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{TOP,MAT,TAPE,smooth,skinOf,text,live,bench,stations}=Rig.Kit;
const U=1/15,INK='#16212b',PAPER='#f4f1e6',shade=()=>Rig.current?.rig.shade();
/** This training camera: 320 by 256 pixels, one pixel is 0.012 mm, the lens is 4.5 mm. cell: a solar cell is 160 mm. pixel: the largest pixel on the target, in inches, for 5 across a cell. dry, wet: roof surface on a winter night of 20 °F with 5 mph of wind, from NBS Technical Note 1146, table 1. */
const FACTS={wide:320,tall:256,pitch:.012,lens:4.5,cell:160,across:5,pixel:160/5/25.4,sun:600,glass:.85,span:[36,54],dry:12.4,wet:17.5,diff:4,sunset:17,plate:140,room:72,oxide:.78,shiny:.05,tape:.96,clamp:[83,126.4,84]};
const pixelAt=ft=>FACTS.pitch/FACTS.lens*ft*12,sunAt=h=>h<=6||h>=19?0:950*Math.sin(PI*(h-6)/13)**1.3,roofGap=h=>h<=FACTS.sunset?-3:(FACTS.wet-FACTS.dry)-(FACTS.wet-FACTS.dry+3)*Math.exp(-(h-FACTS.sunset)/1.5);
const K4=f=>((f+459.67)/100)**4,F4=q=>Math.max(1,q)**.25*100-459.67;
/** What a camera shows for a surface at t with emissivity e, when it mirrors back and is set to se. */
const seen=(t,e,back,se=.95)=>F4((e*K4(t)+(1-e)*K4(back)-(1-se)*K4(back))/se);

/* ---------- lines from the lens into the scene ---------- */
const N=[0,1,0];
/** Shapes a line can meet. Each gives back the distance, or 0, and leaves the direction of its surface in N. */
const box=(cx,cy,cz,w,h,d)=>{const lo=[cx-w/2,cy-h/2,cz-d/2],hi=[cx+w/2,cy+h/2,cz+d/2];return(o,v)=>{let a=1e-4,b=1e9,ax=-1;for(let i=0;i<3;i++){const q=1/v[i];let s=(lo[i]-o[i])*q,e=(hi[i]-o[i])*q;if(s>e){const t=s;s=e;e=t}if(s>a){a=s;ax=i}if(e<b)b=e;if(a>b)return 0}if(ax<0)return 0;N[0]=N[1]=N[2]=0;N[ax]=v[ax]>0?-1:1;return a}};
/** A flat piece: corner c, two sides u and v as directions of length 1, w and h long. */
const quad=(c,u,w,s,h)=>{const n=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];return(o,v)=>{const k=n[0]*v[0]+n[1]*v[1]+n[2]*v[2];if(Math.abs(k)<1e-6)return 0;const t=((c[0]-o[0])*n[0]+(c[1]-o[1])*n[1]+(c[2]-o[2])*n[2])/k;if(t<1e-4)return 0;const x=o[0]+v[0]*t-c[0],y=o[1]+v[1]*t-c[1],z=o[2]+v[2]*t-c[2],a=x*u[0]+y*u[1]+z*u[2],b=x*s[0]+y*s[1]+z*s[2];if(a<0||b<0||a>w||b>h)return 0;const f=k>0?-1:1;N[0]=n[0]*f;N[1]=n[1]*f;N[2]=n[2]*f;return t}};
/** A round bar between two points. */
const bar=(a,b,r)=>{const A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],aa=A[0]*A[0]+A[1]*A[1]+A[2]*A[2];return(o,v)=>{const w=[o[0]-a[0],o[1]-a[1],o[2]-a[2]],av=A[0]*v[0]+A[1]*v[1]+A[2]*v[2],aw=A[0]*w[0]+A[1]*w[1]+A[2]*w[2],vw=v[0]*w[0]+v[1]*w[1]+v[2]*w[2],ww=w[0]*w[0]+w[1]*w[1]+w[2]*w[2];const p=aa-av*av,q=aa*vw-aw*av,c=aa*ww-aw*aw-r*r*aa,h=q*q-p*c;if(h>=0&&p>1e-9){const t=(-q-Math.sqrt(h))/p,y=aw+t*av;if(t>1e-4&&y>0&&y<aa){const f=y/aa;for(let i=0;i<3;i++)N[i]=(w[i]+v[i]*t-A[i]*f)/r;return t}
  const e=y<=0?w:[o[0]-b[0],o[1]-b[1],o[2]-b[2]],ev=e[0]*v[0]+e[1]*v[1]+e[2]*v[2],g=ev*ev-(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]-r*r);if(g>0){const t2=-ev-Math.sqrt(g);if(t2>1e-4){for(let i=0;i<3;i++)N[i]=(e[i]+v[i]*t2)/r;return t2}}}return 0}};
/** The way a camera stands: from a point to a point. f is the width of the picture divided by the distance. */
const aim=(from,to,up=[0,0,-1])=>{const n=a=>{const l=Math.hypot(...a);return a.map(q=>q/l)},x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=n(to.map((q,i)=>q-from[i])),r=n(x(d,up)),u=x(r,d),f=FACTS.wide*FACTS.pitch/FACTS.lens;return{o:from,d,r,u,f,
 /** Where a point of the scene lies in the picture, 0 to 1 from the left and from the top. */ find(p){const q=p.map((e,i)=>e-from[i]),z=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];return[.5+(q[0]*r[0]+q[1]*r[1]+q[2]*r[2])/z/f,.5-(q[0]*u[0]+q[1]*u[1]+q[2]*u[2])/z/f*FACTS.wide/FACTS.tall]}}};
/** Take the picture. S: {list:[{hit,at(p)}],sky,sun,room}. at gives {t,e,c}: temperature, emissivity, color. Gives back the heat of each pixel (q) and the colors of the normal photo (rgb). */
function shoot(S,cam,w=FACTS.wide,h=FACTS.tall,photo){
 const q=new Float32Array(w*h),rgb=photo?new Uint8ClampedArray(w*h*4):null,sky=K4(S.back),v=[0,0,0],n=[0,0,0],p=[0,0,0],L=S.list,fh=cam.f*h/w,hot=S.sun?K4(S.glare||900):0,lit=S.light||[.35,.8,.49];
 for(let j=0,m=0;j<h;j++){const b=(.5-(j+.5)/h)*fh;for(let i=0;i<w;i++,m++){const a=((i+.5)/w-.5)*cam.f;let l=0;for(let k=0;k<3;k++){v[k]=cam.d[k]+cam.r[k]*a+cam.u[k]*b;l+=v[k]*v[k]}l=Math.sqrt(l);v[0]/=l;v[1]/=l;v[2]/=l;
  let t=1e9,hit=null;for(let k=0;k<L.length;k++){const s=L[k].hit(cam.o,v);if(s&&s<t){t=s;hit=L[k];n[0]=N[0];n[1]=N[1];n[2]=N[2]}}
  if(!hit){q[m]=sky;if(photo){rgb[m*4]=150;rgb[m*4+1]=182;rgb[m*4+2]=205;rgb[m*4+3]=255}continue}
  for(let k=0;k<3;k++)p[k]=cam.o[k]+v[k]*t;const s=hit.at(p,n),c=-(v[0]*n[0]+v[1]*n[1]+v[2]*n[2]);let e=s.e,back=sky;
  if(s.glass)e=e*(1-(1-c)**5);   // glass mirrors more when you look along it
  if(S.sun&&s.e<.9){const x=v[0]+2*c*n[0],y=v[1]+2*c*n[1],z=v[2]+2*c*n[2],g=x*S.sun[0]+y*S.sun[1]+z*S.sun[2];if(g>.997)back+=(hot-sky)*Math.exp(-((1-g)/.0005))}
  q[m]=e*K4(s.t)+(1-e)*back;
  if(photo){const f=.62+.42*Math.max(0,n[0]*lit[0]+n[1]*lit[1]+n[2]*lit[2]);rgb[m*4]=s.c[0]*f;rgb[m*4+1]=s.c[1]*f;rgb[m*4+2]=s.c[2]*f;rgb[m*4+3]=255}}}
 // The lens and the sensor blur a point over about three pixels. So a small thing seen from far away mixes with what is around it.
 const z=new Float32Array(w*h),y=new Float32Array(w*h),B=[1/16,4/16,6/16,4/16,1/16];for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let k=-2;k<=2;k++)a+=q[j*w+clamp(i+k,0,w-1)]*B[k+2];y[j*w+i]=a}for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let k=-2;k<=2;k++)a+=y[clamp(j+k,0,h-1)*w+i]*B[k+2];z[j*w+i]=a}
 return{w,h,q:z,rgb,back:sky,cam}}
/** Heat of a pixel as the camera shows it, set to emissivity e. */
const read=(P,x,y,e=.95)=>{const i=clamp(Math.floor(x*P.w),0,P.w-1),j=clamp(Math.floor(y*P.h),0,P.h-1);return F4((P.q[j*P.w+i]-(1-e)*P.back)/e)};
/** The iron colors: cold is dark blue, hot is white. */
const IRON=[[0,8,6,28],[.14,38,12,96],[.32,122,18,132],[.5,196,44,92],[.66,236,98,32],[.82,252,176,38],[.93,255,232,120],[1,255,255,244]],LUT=(()=>{const l=new Uint8ClampedArray(768);for(let i=0;i<256;i++){const t=i/255;let k=1;while(IRON[k][0]<t)k++;const a=IRON[k-1],b=IRON[k],f=(t-a[0])/(b[0]-a[0]);for(let c=0;c<3;c++)l[i*3+c]=mix(a[c+1],b[c+1],f)}return l})();
const paper={};
/** Draw a picture into a canvas. lo and hi are the ends of the scale. */
function paint(g,P,x,y,w,h,{lo,hi,e=.95,photo}={}){
 const id=P.w+'x'+P.h,c=paper[id]||(paper[id]=Object.assign(document.createElement('canvas'),{width:P.w,height:P.h})),k=c.getContext('2d'),m=k.createImageData(P.w,P.h),d=m.data;
 if(photo)d.set(P.rgb);else{const a=K4(lo)*e+(1-e)*P.back,b=K4(hi)*e+(1-e)*P.back;/* the ends as heat. Between them the scale is straight in degrees, near enough at one part in a thousand */for(let i=0;i<P.q.length;i++){const f=clamp(((P.q[i]-(1-e)*P.back)/e)**.25*100-459.67,lo,hi),v=Math.round((f-lo)/(hi-lo)*255)*3;d[i*4]=LUT[v];d[i*4+1]=LUT[v+1];d[i*4+2]=LUT[v+2];d[i*4+3]=255}void a;void b}
 k.putImageData(m,0,0);g.imageSmoothingEnabled=false;g.drawImage(c,x,y,w,h)}
const ends=(P,e)=>{let a=1e9,b=0;for(const q of P.q){if(q<a)a=q;if(q>b)b=q}return[F4((a-(1-e)*P.back)/e),F4((b-(1-e)*P.back)/e)]};

/* ---------- the site, in numbers ---------- */
const RH=14*U,W=64*U,D=44*U,TILT=10*PI/180,MW=3.28*U,MH=5.41*U,NX=8,NY=2,AC=[-.92,RH+.17,.12],AN=[0,Math.cos(TILT),Math.sin(TILT)],AU=[0,Math.sin(TILT),-Math.cos(TILT)],AW=NX*MW,AH=NY*MH,
 A0=[AC[0]-AW/2,AC[1]-AU[1]*AH/2,AC[2]-AU[2]*AH/2],onArray=(a,b,up=0)=>[A0[0]+a,A0[1]+AU[1]*b+AN[1]*up,A0[2]+AU[2]*b+AN[2]*up];
/** The hot cell: module 6 of the lower row, third cell across, seventh up. */
const HOT=[5,0,2,6],HOTAT=onArray((HOT[0]+(HOT[2]+.5)/6)*MW,(HOT[1]+(HOT[3]+.5)/10)*MH),JBOX=onArray((6+.5)*MW,1.93*MH),
 VENT=[.42,.35],BOOT=[1.42,.95],RTU=[1.28,-.62,.62,.34,.46],DUCT=[.5,-.74,.96,.13,.16],WET=[1.12,.62];
const wetness=(x,z)=>{const a=Math.atan2(z-WET[1],x-WET[0]),r=Math.hypot(x-WET[0],(z-WET[1])*1.25),R=.36+.05*Math.sin(a*3+1)+.035*Math.sin(a*5);return smooth((R-r)/.07+.5)};
/** The roof for the camera. o: hour, day or night, sun direction, bird. */
function roof(o){
 const sun=sunAt(o.hour),day=o.hour<FACTS.sunset,air=day?68:20,g=sun/1000,gap=roofGap(o.hour),k=day?1:Math.exp(-(o.hour-FACTS.sunset)/1.5),dry=day?68+68*g:mix(FACTS.dry,52,k),cells=air+56*g,ALU=[186,192,196];
 const list=[
  {hit:quad([-9,0,-9],[1,0,0],18,[0,0,1],18),at:p=>({t:day?84:22,e:.95,c:[112,124,84]})},
  {hit:quad([-W/2,RH,-D/2],[1,0,0],W,[0,0,1],D),at:p=>{const x=p[0],z=p[2],w=wetness(x,z),near=Math.exp(-(((x-VENT[0])**2+(z-VENT[1])**2)/.006)),seam=Math.abs(((z+9)/.42)%1-.5)>.485,q=(Math.sin(x*23+z*9)*Math.sin(z*31-x*7))*.35;return{t:dry+w*gap+near*(day?16:20)+q,e:.93,c:seam?[176,174,166]:[206,203,194]}}},
  ...[[0,-D/2,W,.09],[0,D/2,W,.09],[-W/2,0,.09,D],[W/2,0,.09,D]].map(([x,z,w,d])=>({hit:box(x,RH+.05,z,w,.12,d),at:()=>({t:day?108:16,e:.9,c:[150,146,136]})})),
  {hit:quad(A0,[1,0,0],AW,AU,AH),at:p=>{const a=p[0]-A0[0],b=(p[1]-A0[1])*AU[1]+(p[2]-A0[2])*AU[2],i=Math.min(NX-1,Math.floor(a/MW)),j=Math.min(NY-1,Math.floor(b/MH)),x=a-i*MW,y=b-j*MH;if(x<.007||y<.007||x>MW-.007||y>MH-.007)return{t:cells-6*g,e:.25,c:ALU};
    const cx=Math.floor(x/MW*6),cy=Math.floor(y/MH*10),fx=x/MW*6-cx,fy=y/MH*10-cy,line=fx<.05||fy<.05,edge=Math.max(Math.abs(a/AW-.5),Math.abs(b/AH-.5))*2,bad=i===HOT[0]&&j===HOT[1]&&cx===HOT[2]&&cy===HOT[3];
    let t=cells+(edge**4*-5+((i*7+j*5)%4)*.9)*g;const jb=Math.hypot(x-MW/2,y-MH*.93);t+=9*g*Math.exp(-(jb*jb)/.0006);if(bad)t+=52*g;const poo=o.bird!==false&&bad&&Math.hypot(fx-.5+.1*Math.sin(fy*9),fy-.5)<.36;
    return{t,e:FACTS.glass,glass:1,c:poo?[240,240,232]:line?[70,84,104]:[24,36,62]}}},
  {hit:box(RTU[0],RH+RTU[3]/2+.03,RTU[1],RTU[2],RTU[3],RTU[4]),at:(p,n)=>{const fan=n[1]>.5&&Math.hypot(p[0]-RTU[0]-.12,p[2]-RTU[1])<.15;return{t:fan?(day?118:44):(day?98:24),e:.92,c:fan?[58,64,70]:[196,196,186]}}},
  {hit:box(DUCT[0],RH+.12,DUCT[1],DUCT[2],DUCT[3],DUCT[4]),at:()=>({t:day?88:46,e:.07,c:[202,208,212]})},
  {hit:bar([VENT[0],RH,VENT[1]],[VENT[0],RH+.2,VENT[1]],.045),at:p=>({t:day?186:96,e:.9,c:[92,92,90]})},
  {hit:box(VENT[0],RH+.235,VENT[1],.15,.03,.15),at:()=>({t:day?172:78,e:.9,c:[108,108,104]})},
  {hit:bar([BOOT[0],RH,BOOT[1]],[BOOT[0],RH+.15,BOOT[1]],.028),at:()=>({t:day?104:19,e:.92,c:[232,232,226]})}];
 return{list,back:day?-20:-50,sun:o.sun||null,light:[.35,.8,.49]}}
/** The bench: a warm bar with patches. */
const plateScene=()=>({list:[
  {hit:quad([-9,-1,-.6],[1,0,0],18,[0,1,0],9),at:()=>({t:72,e:.93,c:[120,128,132]})},{hit:quad([-9,0,-9],[1,0,0],18,[0,0,1],18),at:()=>({t:72,e:.93,c:[70,80,88]})},
  {hit:box(-.62,.75,0,1.16,.9,.1),at:p=>({t:FACTS.plate,e:FACTS.shiny,c:[206,212,216]})},{hit:box(.62,.75,0,1.16,.9,.1),at:p=>({t:FACTS.plate,e:.94,c:[36,40,44]})}],back:FACTS.room});
const barScene=()=>({list:[
  {hit:quad([-9,-1,-.6],[1,0,0],18,[0,1,0],9),at:()=>({t:72,e:.93,c:[120,128,132]})},{hit:quad([-9,0,-9],[1,0,0],18,[0,0,1],18),at:()=>({t:72,e:.93,c:[70,80,88]})},
  {hit:box(0,.75,0,2.3,.6,.1),at:p=>{const tape=Math.abs(p[0]+.62)<.17;return{t:FACTS.plate,e:tape?FACTS.tape:FACTS.oxide,c:tape?[24,26,28]:[104,66,44]}}}],back:FACTS.room});
/** The roof block on the bench: the top of it, warmer where the board below is wet. */
const blockScene=()=>({list:[{hit:quad([-9,-.7,-9],[1,0,0],18,[0,0,1],18),at:()=>({t:6,e:.95,c:[40,50,56]})},{hit:box(0,0,-.15,3.1,.06,1.7),at:p=>{const w=smooth((.68-Math.abs(p[0]-.7)+.05*Math.sin(p[2]*9)+.025*Math.sin(p[2]*21+1))/.16+.5)*smooth((.62-Math.abs(p[2]+.15))/.14+.5);return{t:FACTS.dry+(FACTS.wet-FACTS.dry)*w,e:.93,c:[90,94,96]}}}],back:-50});
/* the top of the power pole */
const PX=[-1.05,.35,1.75],PY=2.55,CL=.16;
const poleScene=()=>{const s=[{hit:bar([-.3,-3,0],[-.3,PY+.35,0],.13),at:()=>({t:64,e:.92,c:[112,86,62]})},{hit:box(.35,PY,.14,3.5,.2,.17),at:()=>({t:64,e:.92,c:[126,98,70]})}];
 PX.forEach((x,i)=>{const hot=FACTS.clamp[i];s.push({hit:bar([x,PY+.12,.14],[x,PY+.42,.14],.1),at:()=>({t:63,e:.92,c:[150,160,166]})},{hit:bar([x,PY+.52,-6],[x,PY+.52,1.05],.028),at:p=>{const d=Math.abs(p[2]-.62);return{t:70+(hot-70)*Math.exp(-d/.2),e:.6,c:[136,140,142]}}},{hit:box(x,PY+.5,.62,CL,.17,.24),at:()=>({t:hot,e:.6,c:[164,168,168]})},
  {hit:bar([x,PY+.42,.62],[x,PY-.32,.5],.022),at:p=>({t:70+(hot-70)*Math.exp(-Math.abs(PY+.42-p[1])/.16),e:.9,c:[40,44,48]})},{hit:bar([x,PY-.36,.5],[x,PY-.95,.42],.07),at:()=>({t:66,e:.92,c:[168,176,180]})}) });
 return{list:s,back:-10}};
Rig.Thermal={FACTS,pixelAt,sunAt,roofGap,seen,shoot,aim,read,roof,HOTAT,VENT,WET,RH};

G['thermal']=()=>{
 const S={},H={S},{drone,person,tree}=Rig.Field,keep=k=>{k.group.userData.keep=true;return k};
 const rod=(k,mat,r)=>{const q=keep(k.at());q.cyl(mat,r,1,0,0,0,{seg:6,bevel:0});const up=V(0,1,0),d=V();return(a,b)=>{q.group.visible=!!a;if(!a)return;d.subVectors(b,a);const l=d.length();q.group.position.addVectors(a,b).multiplyScalar(.5);q.group.scale.set(1,l,1);q.group.quaternion.setFromUnitVectors(up,d.multiplyScalar(1/l))}};
 const DARK=['plastic',{color:'#1d2226'}],ALU=['aluminum',{color:'#c3cace'}],GLOW=['plastic',{color:'#ffd35c',glow:.7}],page=(g,w,h,c=PAPER)=>{g.fillStyle=c;g.fillRect(0,0,w,h)};
 const CW=1000,CH=840,PW=880,PH=704;   // the screen: the picture, the scale beside it, the line of readings below
 /** The camera's screen. set({P,lo,hi,e,spot:[x,y],marks:[[x,y,letter]],title}) */
 const face=()=>live(CW,CH,(g,w,h,q)=>{page(g,w,h,'#0c151b');const P=q.P;if(!P)return;paint(g,P,0,0,PW,PH,q);
  const x=PW+22,top=64,bot=PH-64;for(let i=0;i<bot-top;i++){const v=Math.round((1-i/(bot-top))*255)*3;g.fillStyle=`rgb(${LUT[v]},${LUT[v+1]},${LUT[v+2]})`;g.fillRect(x,top+i,76,1.5)}text(g,Math.round(q.hi)+'°',x+38,34,42,'#fff',{a:'center',w:800});text(g,Math.round(q.lo)+'°',x+38,PH-32,42,'#fff',{a:'center',w:800});
  if(q.spot){const [a,b]=[q.spot[0]*PW,q.spot[1]*PH];for(const [c,l] of [['#000',9],['#fff',4]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(a,b,20,0,7);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(a+dx*20,b+dy*20);g.lineTo(a+dx*40,b+dy*40)}g.stroke()}}
  for(const [a,b,l] of q.marks||[]){g.strokeStyle='#000';g.lineWidth=11;g.beginPath();g.arc(a*PW,b*PH,40,0,7);g.stroke();g.strokeStyle='#7dfcff';g.lineWidth=6;g.stroke();const lx=a*PW+(a>.8?-66:66),ly=b*PH-(b<.12?-40:34);g.fillStyle='#062a33';g.beginPath();g.arc(lx,ly,29,0,7);g.fill();text(g,l,lx,ly+2,42,'#7dfcff',{a:'center',w:800})}
  text(g,q.title||'THERMAL',22,PH+44,44,'#ffd35c',{w:800});if(q.spot)text(g,'Spot '+(q.say??Math.round(read(P,q.spot[0],q.spot[1],q.e))+' °F'),w-22,PH+44,56,'#fff',{a:'right',w:800});text(g,q.foot||'Emissivity '+(q.e??.95).toFixed(2),22,PH+102,34,'#a9bcc6');text(g,'Designed by J. A. Orcutt',w-22,PH+106,26,'#71858f',{a:'right'})},{glow:.62});
 const monitor=(k,name,f,w,o={})=>{const h=w*CH/CW,p=k.part(name),y=(o.y||0)+h/2;p.box(DARK,w+.2,h+.2,.12,0,y,0,{r:.05});p.print(f.m,w,h,0,y,.063);for(const s of [-1,1])p.box(['powder',{color:'#30393f'}],.03,h+.2,.24,s*(w/2+.11),y,.1,{r:.01});p.box(['powder',{color:'#30393f'}],w+.24,.03,.24,0,y+h/2+.11,.1,{r:.01});if(o.y){for(const s of [-1,1]){p.cyl(ALU,.045,o.y+.1,s*w*.3,o.y/2,-.06,{seg:14,bevel:0});p.box(DARK,.5,.05,.6,s*w*.3,.025,-.06,{r:.02})}}else p.box(DARK,w*.4,.05,.9,0,-.05,-.1,{r:.02});
  /** From a place in the picture to a place in front of the glass. */ p.spot=(x,z)=>[(x*PW/CW-.5)*w,y+(.5-z*PH/CH)*h,.085];return p};
 /** Rings on a screen that can be tapped. */
 const ring=(p,name)=>{const r=p.part(name);r.group.userData.keep=true;r.cyl(['plastic',{color:'#7dfcff',clear:.02}],.24,.01,0,0,0,{axis:'z',seg:20,bevel:0});return r.group};
 /** The camera under the drone, shown large: a thermal lens and a normal lens in one housing. */
 const eye=(k,name)=>{const p=k.part(name);p.box(ALU,.9,.1,.5,0,1.32,0,{r:.04});p.cyl(DARK,.16,.16,0,1.2,0,{seg:26,bevel:.02});for(const s of [-1,1]){p.box(ALU,.09,.92,.32,s*.6,.72,0,{r:.04});p.cyl(DARK,.15,.06,s*.66,.55,0,{axis:'x',seg:26,bevel:.015})}p.box(ALU,1.28,.1,.32,0,1.13,0,{r:.04});p.box(['plastic',{color:'#2a3136'}],1,.74,.66,0,.55,0,{r:.12,s:4});
  p.cyl(['aluminum',{color:'#6b747a'}],.25,.12,-.2,.56,.36,{axis:'z',seg:34,bevel:.02});p.cyl(['gloss',{color:'#5c3a3c',rough:.12}],.2,.05,-.2,.56,.41,{axis:'z',seg:32,bevel:.02});p.cyl(['aluminum',{color:'#6b747a'}],.15,.12,.25,.62,.36,{axis:'z',seg:28,bevel:.02});p.cyl(['gloss',{color:'#16324d'}],.11,.05,.25,.62,.41,{axis:'z',seg:26,bevel:.02});p.print(Rig.print(300,80,(g,w,h)=>{page(g,w,h,'#2a3136');text(g,'THERMAL',w/2,42,46,'#ffd35c',{a:'center',w:800})}),.42,.11,-.2,.26,.334);return p};
 const f1=face(),f2=face(),f3=face(),f4=face(),fp=face();

 const out=Rig.gear((k,part)=>{
  bench(part);const st=stations(part,S);

  { // a piece of a flat roof, cut open
   const s=st('blockSet',.2,0,.35);const L=3.1,z=-.15;s.box(['wood',{axis:'x'}],3.5,.12,2.2,-.9,.06,z,{r:.03});
   const q=s.at(-.9,.12,z),dk=q.part('thrDeck');{const pts=[];for(let i=0;i<8;i++){const x=-L/2+i*L/8,p=L/8;pts.push([x,0],[x+p*.12,.2],[x+p*.52,.2],[x+p*.64,0])}pts.push([L/2,0],[L/2,-.03]);for(let i=7;i>=0;i--){const x=-L/2+i*L/8,p=L/8;pts.push([x+p*.66,-.03],[x+p*.5,.17],[x+p*.14,.17],[x+.012,-.03])}dk.plate(['steel',{color:'#b9c1c6'}],pts,1.98,0,.04,0,{bevel:.003})}
   const ins=q.part('thrBoard');for(const [x,w] of [[-.78,1.5],[.77,1.5]]){if(x>0)continue;ins.box(['foam',{color:'#e5cf95'}],w,.34,1.84,x,.42,-.06,{r:.012})}
   const wet=q.part('thrWetBoard');wet.box(['foam',{color:'#8d7440'}],1.5,.34,1.84,.77,.42,-.06,{r:.012});for(let i=0;i<9;i++)wet.ball(['gloss',{color:'#9cc4d8',clear:.55}],.022+.01*(i%3),.15+i*.155,.3+.07*(i%4),.868,{seg:10});
   const m=q.part('thrMembrane');m.box(['rubber',{color:'#5b6266'}],L,.045,1.5,0,.62,-.23,{r:.012});m.tube(['rubber',{color:'#5b6266'}],[V(-L/2,.665,.52),V(L/2,.665,.52)],.045,{seg:12,steps:2,soft:true});for(const x of [-.05])m.box(['rubber',{color:'#6d757a'}],.16,.012,1.48,x,.648,-.23,{r:.004});
   const d=drone(s,'thrFlyer',1.5);d.group.position.set(-.9,2.72,.0);H.beam0=[0,1,2,3].map(()=>rod(s,GLOW,.008));const c=V(-.9,2.5,-.3);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>H.beam0[i](c,V(-.9+a*.75,.79,z-.23+b*.6)));
   const p=monitor(s.at(3.15,.1,-.75,[0,-.14,0]),'thrScreen0',f1,3.7);void p}

  { // one plate, two surfaces, and a dark bar with tape
   const s=st('plateSet',.3,0,0);const q=s.at(-.9,0,-.1);q.box(['wood',{axis:'x'}],3.2,.1,1.3,0,.05,0,{r:.03});for(const x of [-1.25,1.25])q.box(DARK,.1,.5,.3,x,.3,0,{r:.02});
   const two=keep(q.at());H.two=two.group;const a=two.part('thrShiny',-.62,.75,0);a.box(['aluminum',{color:'#f4f8fa',rough:.34,grain:[1,0,0,0],streak:[0,0,0,0],dirt:[0,0,0,0]}],1.16,.9,.1,0,0,0,{r:.012});const b=two.part('thrPainted',.62,.75,0);b.box(['paint',{color:'#23272b',rough:.8}],1.16,.9,.1,0,0,0,{r:.012});two.box(['aluminum',{color:'#b9c0c4'}],2.44,.95,.05,0,.75,-.09,{r:.01});
   const one=keep(q.at());H.one=one.group;const c=one.part('thrBar',0,.75,0);c.box(['copper',{color:'#6d4630',rough:.75,metal:.35}],2.3,.6,.1,0,0,0,{r:.012});for(const x of [-1,1])c.cyl('steel',.05,.05,x,0,.06,{axis:'z',seg:6,bevel:.01});const t=one.part('thrTape',-.62,.75,.053);t.box(['plastic',{color:'#17191b',rough:.5}],.34,.61,.008,0,0,0,{r:.003});
   for(const [i,x] of [[0,-.98],[1,.98]]){const p=q.part('thrMeter'+(i+1),x,.1,.95,[-.5,0,0]);p.box(['plastic',{color:'#d9a221'}],.66,.42,.12,0,.2,0,{r:.04});p.print(Rig.print(330,170,(g,w,h)=>{page(g,w,h,'#c3cfba');text(g,FACTS.plate+' °F',w/2,72,88,'#111a14',{a:'center',w:800});text(g,'TOUCH PROBE',w/2,142,32,'#26332a',{a:'center',w:800})}),.54,.28,0,.22,.062);q.wire(['rubber',{color:'#2c3135'}],[V(x,.36,.78),V(x*1.02,.62,.5),V(x*.93,.55,.14),V(x*.9,.52,.05)],.012,{seg:6});q.cyl('steel',.03,.03,x*.9,.52,.062,{axis:'z',seg:14,bevel:.006})}
   const e=eye(s.at(-.9,0,2.3,[0,PI,0]).at(0,0,0),'thrEye');e.group.scale.setScalar(.52);e.group.position.y=.1;const ps=s.at(-.9,0,2.3);ps.cyl(DARK,.35,.06,0,.03,0,{seg:30,bevel:.015});
   const p=monitor(s.at(3.1,.1,-.85,[0,-.12,0]),'thrScreen1',f2,3.6);void p;
   const dl=s.part('thrDial',3.1,.12,1.75);dl.group.userData.keep=true;H.dial=dl.group;dl.lathe(['plastic',{color:'#2a3136'}],[[0,.3],[.5,.3,.05],[.56,.05,.03],[.56,0],[0,0]],0,0,0,{seg:48});for(let i=0;i<24;i++){const a=i*PI/12;dl.box(['plastic',{color:'#20262a'}],.05,.22,.05,Math.sin(a)*.545,.15,Math.cos(a)*.545,{r:.015,rot:[0,a,0]})}dl.box(['plastic',{color:'#ffd35c'}],.06,.02,.34,0,.305,-.3,{r:.008});
   const pl=s.at(3.1,0,1.75);H.dialBase=keep(pl).group;pl.box(['powder',{color:'#39434a'}],1.9,.1,1.75,0,.05,0,{r:.04});pl.print(Rig.print(500,110,(g,w,h)=>{page(g,w,h,'#39434a');text(g,'EMISSIVITY',w/2,58,72,'#fff',{a:'center',w:800})}),1.3,.28,0,.102,.72,[-PI/2,0,0])}

  { // the building, 1 unit = 15 feet
   const s=st('siteSet',-.1,.12,.3);H.site=s.group;s.box(['wood',{axis:'x'}],10.4,.16,5.3,.6,-.1,-.2,{r:.04});s.box(['soil',{color:'#76824f'}],10.2,.03,5.1,.6,-.012,-.2,{r:.01});s.box(['concrete',{color:'#6d7274'}],10.2,.012,.9,.6,.006,1.88,{r:.004});for(let x=-4;x<5.6;x+=.7)s.box(['paint',{color:'#e7d9a0'}],.3,.004,.035,x,.0145,1.88,{r:.001});s.box(['concrete',{color:'#a5a9a8'}],W+.5,.014,D+.4,0,.007,0,{r:.004});
   const b=s.part('thrBuilding');b.box(['brick',{color:'#a5705a'}],W,RH-.02,D,0,(RH-.02)/2,0,{r:.01});b.box(['concrete',{color:'#b9b4a6'}],W+.03,.1,D+.03,0,.05,0,{r:.01});for(const x of [-1.5,-.75,0]){b.box(['paint',{color:'#d8dcdc'}],.5,.62,.02,x,.32,D/2+.005,{r:.006});for(let i=1;i<5;i++)b.box(['paint',{color:'#a9b0b2'}],.48,.006,.006,x,.13*i,D/2+.018,{r:.001})}b.box(['paint',{color:'#31506b'}],.2,.46,.02,.6,.24,D/2+.006,{r:.004});for(const x of [1.05,1.6]){b.box(['paint',{color:'#eceae2'}],.36,.3,.02,x,.52,D/2+.004,{r:.004});b.box(['gloss',{color:'#4c7288'}],.32,.26,.02,x,.52,D/2+.008,{r:.002})}
   const cap=['paint',{color:'#8c8a80'}];for(const z of [-1,1])b.box(cap,W+.05,.12,.09,0,RH+.05,z*D/2,{r:.01});for(const x of [-1,1])b.box(cap,.09,.12,D+.05,x*W/2,RH+.05,0,{r:.01});
   const r=s.part('thrRoof');r.print(Rig.print(1200,824,(g,w,h)=>{page(g,w,h,'#cfccc2');for(let i=0;i<900;i++){g.fillStyle=`rgba(${i&1?'120,116,106':'235,233,226'},.12)`;const x=(i*7919)%w,y=(i*6101)%h;g.fillRect(x,y,8+i%40,2+i%5)}g.fillStyle='#b3b0a6';for(let y=0;y<h;y+=h/7)g.fillRect(0,y,w,3)}),W-.09,D-.09,0,RH+.001,0,[-PI/2,0,0]);
   for(const [x,z] of [[-1.7,-1.15],[1.85,1.2]]){r.cyl(['steel',{color:'#5b6166'}],.07,.02,x,RH+.01,z,{seg:20,bevel:.004})}
   { // the solar array on its racks
    const p=s.part('thrArray'),q=p.at(AC[0],AC[1],AC[2],[TILT,0,0]);for(const z of [-AH*.36,-AH*.12,AH*.12,AH*.36])q.box(ALU,AW+.06,.018,.018,0,-.03,z,{r:.003});for(let i=0;i<5;i++){const x=-AW/2+.1+i*(AW-.2)/4;for(const f of [-1,1]){const z=-f*AH*.38*Math.cos(TILT)+AC[2],y=AC[1]+f*AH*.38*Math.sin(TILT)-.03;p.box(ALU,.016,y-RH,.016,AC[0]+x,(y+RH)/2,z,{r:.003});p.box('concrete',.09,.03,.07,AC[0]+x,RH+.016,z,{r:.006})}}
    q.box(['aluminum',{color:'#aeb6ba'}],AW,.014,AH,0,-.012,0,{r:.003});q.print(Rig.print(1600,Math.round(1600*AH/AW),(g,w,h)=>{page(g,w,h,'#b9c1c5');const mw=w/NX,mh=h/NY;for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const x=i*mw+6,y=j*mh+6,a=mw-12,c=mh-12;g.fillStyle='#5a6b82';g.fillRect(x,y,a,c);for(let m=0;m<6;m++)for(let n=0;n<10;n++){g.fillStyle=(m+n)&1?'#14213c':'#182745';g.fillRect(x+m*a/6+1.5,y+n*c/10+1.5,a/6-3,c/10-3)}}
     const hx=(HOT[0]+(HOT[2]+.5)/6)*mw,hy=h-(HOT[1]+(HOT[3]+.5)/10)*mh;g.fillStyle='#f0f0e6';g.beginPath();g.ellipse(hx,hy,11,9,.4,0,7);g.fill();g.beginPath();g.ellipse(hx+9,hy+6,4,3,0,0,7);g.fill()},{roughness:.2}),AW,AH,0,.002,0,[-PI/2,0,0])}
   { // the air conditioner, its bright duct, and two pipes
    const p=s.part('thrRtu',RTU[0],RH,RTU[1]);p.box(['paint',{color:'#cfcfc4'}],RTU[2],RTU[3],RTU[4],0,RTU[3]/2+.03,0,{r:.012});for(const x of [-.22,.22])p.box('steel',.06,.03,RTU[4]+.04,x,.015,0,{r:.004});p.cyl(['powder',{color:'#30373c'}],.15,.012,.12,RTU[3]+.034,0,{seg:36,bevel:.003});for(let i=1;i<5;i++)p.sleeve('steel',.03*i,.012,.004,.12,RTU[3]+.044,0,{seg:30});for(let i=0;i<9;i++)p.box(['powder',{color:'#6b7276'}],.2,.008,.008,-.17,.08+i*.028,RTU[4]/2+.002,{r:.001});p.box(['paint',{color:'#c23b2a'}],.08,.05,.01,.14,.22,RTU[4]/2+.003,{r:.002});
    const d=s.part('thrDuct',DUCT[0],RH+.12,DUCT[1]);d.box(['aluminum',{color:'#e6ebee',rough:.1}],DUCT[2],DUCT[3],DUCT[4],0,0,0,{r:.006});for(const x of [-.3,0,.3])d.box(['aluminum',{color:'#cdd4d8',rough:.2}],.02,DUCT[3]+.014,DUCT[4]+.014,x,0,0,{r:.003});for(const x of [-.35,.25])d.box('steel',.02,.06,.12,x,-.09,0,{r:.003});
    const v=s.part('thrVent',VENT[0],RH,VENT[1]);v.cyl(['rubber',{color:'#4b4f52'}],.1,.03,0,.015,0,{r2:.055,seg:26,bevel:.004});v.cyl(['steel',{color:'#83878a'}],.045,.22,0,.11,0,{seg:22,bevel:.003});v.lathe(['steel',{color:'#75797c'}],[[0,.27],[.085,.235,.004],[.085,.225],[0,.225]],0,0,0,{seg:28});
    const t=s.part('thrBoot',BOOT[0],RH,BOOT[1]);t.cyl(['rubber',{color:'#55595c'}],.075,.028,0,.014,0,{r2:.034,seg:24,bevel:.003});t.cyl(['plastic',{color:'#eceee8'}],.028,.15,0,.08,0,{seg:18,bevel:.003})}
   { // the wet place: a painted outline, the saw cut and the core, all hidden until they are needed
    const p=keep(s.at());H.outline=p.group;const pts=[];for(let i=0;i<=60;i++){const a=i/60*2*PI,R=.36+.05*Math.sin(a*3+1)+.035*Math.sin(a*5);let c=Math.cos(a),z=Math.sin(a)/1.25;const th=Math.atan2(z,c),R2=.36+.05*Math.sin(th*3+1)+.035*Math.sin(th*5),n=Math.hypot(c,z*1.25);pts.push(V(WET[0]+c/n*R2,RH+.006,WET[1]+z/n*R2));void R}p.wire(['plastic',{color:'#ff7a2b',glow:.5}],pts,.012,{seg:6});
    const c=s.part('thrCore',WET[0]-.06,RH,WET[1]);c.group.userData.keep=true;H.core=c.group;c.cyl(['plastic',{color:'#101315'}],.07,.004,0,.003,0,{seg:26,bevel:0});const q=c.at(-.0,.1,0);q.group.userData.keep=true;H.plug=q.group;q.cyl(['rubber',{color:'#5b6266'}],.066,.022,0,.16,0,{seg:28,bevel:.003});q.cyl(['foam',{color:'#7f6938'}],.066,.13,0,.084,0,{seg:28,bevel:.003});q.cyl(['gloss',{color:'#86b2c8',clear:.5}],.068,.03,0,.03,0,{seg:28,bevel:.004})}
   H.pilot=person(s,'thrPilot',-2.9,.0,1.25,{size:.42,arms:'hold',turn:.7});tree(s,-3.6,0,-1.3,.75);tree(s,-3.1,0,-1.9,.95);tree(s,5.0,0,-1.7,.8,{});
   { // sun and moon
    const p=s.part('thrSun');p.group.userData.keep=true;H.sun=p.group;p.ball(['plastic',{color:'#ffe08a',glow:1.6}],.2,0,0,0);const m=s.part('thrMoon',-3.4,4.1,-2.1);m.group.userData.keep=true;H.moon=m.group;m.ball(['plastic',{color:'#dfe6ee',glow:.8}],.17,0,0,0)}
   const d=drone(s,'thrDrone',.62);H.craft=d;H.beam=[0,1,2,3].map(()=>rod(s,GLOW,.008));H.edge=[0,1,2,3].map(()=>rod(s,GLOW,.012));
   const p=monitor(s.at(2.95,0,-2.0,[0,-.1,0]),'thrScreen',f3,3.5,{y:1.55});H.mon=p;H.rings={};for(const n of ['thrMarkCell','thrMarkBox','thrMarkVent','thrMarkWet','thrMarkDuct','thrMarkUnit'])H.rings[n]=ring(p,n)}

  { // two pictures of the same array, side by side
   const s=st('twoSet',.55,0,-.2);[f3,f4].forEach(()=>0);H.fa=face();H.fb=face();monitor(s.at(-1.75,.1,0,[0,.06,0]),'thrShotA',H.fa,4);const p=monitor(s.at(2.65,.1,0,[0,-.06,0]),'thrShotB',H.fb,4);H.twoRings={};for(const n of ['thrTwoA','thrTwoB','thrTwoC'])H.twoRings[n]=ring(p,n);H.twoP=p}

  { // three thermal prints and one normal photo
   const s=st('printsSet',.5,0,0);H.prints=[];for(const [i,x] of [[0,-2.9],[1,.25],[2,3.4]]){const n='thrPrint'+'ABC'[i],f=live(640,600,(g,w,h,q)=>{page(g,w,h);if(q.P)paint(g,q.P,16,16,608,486,q);text(g,'THERMAL '+'ABC'[i],20,552,50,INK,{w:800});text(g,'J. A. Orcutt',w-20,556,26,'#5a6670',{a:'right'})});const p=s.part(n,x,.03,-1.15);p.box('paper',2.95,.02,2.77,0,0,0,{r:.006});p.print(f.m,2.9,2.72,0,.012,0,[-PI/2,0,0]);H.prints.push(f)}
   const f=live(640,600,(g,w,h,q)=>{page(g,w,h);if(q.P)paint(g,q.P,16,16,608,486,{photo:1});text(g,'NORMAL PHOTO',20,552,50,INK,{w:800});text(g,'J. A. Orcutt',w-20,556,26,'#5a6670',{a:'right'})});H.photoFace=f;const p=s.part('thrPhoto',0,.05,1.75);p.group.userData.keep=true;H.photo=p.group;p.box('paper',2.1,.02,1.97,0,0,0,{r:.006});p.print(f.m,2.06,1.93,0,.012,0,[-PI/2,0,0])}

  { // the top of a power pole
   const s=st('poleSet',-.55,.3,-.3);const wood=['wood',{color:'#7d6146',axis:'y'}];s.cyl(wood,.13,PY+.75,-.3,(PY+.35)/2-.2,0,{seg:22,bevel:.02});s.box(['soil',{color:'#76824f'}],4.8,.1,1.8,.35,-.27,0,{r:.04});s.box(['wood',{color:'#94754f',axis:'x'}],3.5,.2,.17,.35,PY,.14,{r:.015});for(const x of [-1,1])s.tube('steel',[V(-.3+x*.05,PY-.62,.1),V(-.3+x*.75,PY-.08,.14)],.02,{seg:8,steps:1});s.cyl('steel',.035,.42,-.3,PY,.1,{axis:'z',seg:6});
   const por=['gloss',{color:'#aab6bd'}],wire=['aluminum',{color:'#9aa1a5',rough:.5}];
   PX.forEach((x,i)=>{s.cyl('steel',.025,.2,x,PY+.14,.14,{seg:10});s.lathe(por,[[0,.36],[.05,.36,.015],[.06,.29,.01],[.1,.27,.015],[.1,.22,.01],[.065,.2,.01],[.12,.12,.015],[.12,.07,.01],[.04,.05],[0,.05]],x,PY+.12,.14,{seg:28});s.tube(wire,[V(x,PY+.52,-1.5),V(x,PY+.52,1.05)],.028,{seg:10,steps:1});
    const c=s.part('thrPh'+'ABC'[i],x,PY+.5,.62);c.box(['aluminum',{color:'#b4bbbe',rough:.45}],CL,.17,.24,0,0,0,{r:.02});c.box(['aluminum',{color:'#a2a9ad',rough:.5}],CL+.05,.05,.1,0,-.05,0,{r:.012});c.cyl('steel',.032,.26,0,.05,0,{seg:6,bevel:.006});c.cyl('steel',.05,.045,0,.12,0,{seg:6,bevel:.008});c.print(Rig.print(80,80,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='#0b3a46';g.beginPath();g.arc(40,40,38,0,7);g.fill();text(g,'ABC'[i],40,43,54,'#fff',{a:'center',w:800})},{transparent:true}),.17,.17,0,.24,.1);
    s.wire(['rubber',{color:'#25292c'}],[V(x,PY+.42,.62),V(x+.03,PY+.1,.64),V(x,PY-.32,.5)],.022,{seg:8});
    s.lathe(por,[[0,.62],[.045,.62,.01],[.05,.54,.01],[.085,.5,.012],[.05,.44,.01],[.085,.38,.012],[.05,.32,.01],[.085,.26,.012],[.05,.2,.01],[.085,.14,.012],[.045,.08,.01],[.045,0,.01],[0,0]],x,PY-.97,.42,{seg:24});s.box('steel',.05,.05,.26,x,PY-.68,.29,{r:.008});s.tube(['plastic',{color:'#7a4a2c'}],[V(x,PY-.4,.66),V(x,PY-.92,.62)],.032,{seg:12,steps:1});s.box('brass',.07,.06,.16,x,PY-.37,.6,{r:.01});s.box('brass',.07,.06,.16,x,PY-.95,.56,{r:.01})});
   const d=drone(s,'thrPoleDrone',.75);d.group.position.set(2.7,PY+1.0,1.4);d.group.rotation.y=.9;H.poleDrone=d;
   const p=monitor(s.at(4.7,-.2,-.5,[0,-.2,0]),'thrPoleScreen',fp,3.1);H.poleMon=p}

  { // three sentences for the report, and the page itself
   const s=st('cardsSet',.5,0,0);const wrap=(g,t,x,y,w,px,lh)=>{g.font=`700 ${px}px Inter,Arial,sans-serif`;let l='';for(const word of t.split(' ')){if(l&&g.measureText(l+' '+word).width>w){text(g,l,x,y,px,INK);y+=lh;l=word}else l=l?l+' '+word:word}text(g,l,x,y,px,INK);return y};
   [['thrCardA',-2.95,'A','The clamp on phase B is loose. Tighten it.'],['thrCardB',.3,'B','Clamp B is 40 °F warmer than A and C at the same load. A qualified electrician should check it.'],['thrCardC',3.55,'C','The thermal picture shows no danger. The pole is safe.']].forEach(([n,x,l,t])=>{const p=s.part(n,x,.04,1.25);p.group.userData.keep=true;p.box('paper',3.05,.03,2.3,0,0,0,{r:.01});p.print(Rig.print(760,570,(g,w,h)=>{page(g,w,h);g.fillStyle='#0b3a46';g.fillRect(0,0,w,92);text(g,'FINDING '+l,30,48,58,'#fff',{w:800});wrap(g,t,32,154,w-60,54,68);text(g,'Designed by J. A. Orcutt',32,h-30,26,'#5a6670')}),3,2.25,0,.018,0,[-PI/2,0,0])});
   H.rep=live(1500,560,(g,w,h,q)=>{page(g,w,h);text(g,'THERMAL INSPECTION REPORT',30,48,50,INK,{w:800});text(g,'H5-310',w-30,48,44,INK,{a:'right',w:800});g.fillStyle=INK;g.fillRect(30,84,w-60,4);if(q.P){paint(g,q.P,30,108,405,324,q);paint(g,q.P,455,108,405,324,{photo:1})}text(g,'Thermal',34,470,34,INK,{w:800});text(g,'Normal photo',459,470,34,INK,{w:800});
     [['Date','Dec 28, 2:00 pm'],['Air','60 °F, clear'],['Wind','4 mph'],['Load','Same on A, B, C'],['Emissivity','0.60'],['Finding',q.done?'B 40 °F over A, C':''],['Next',q.done?'Qualified electrician':'']].forEach(([a,b],i)=>{const y=132+i*52;text(g,a,890,y,31,'#5a6670',{w:800});text(g,b,1098,y,31,INK,{w:800})});text(g,'Designed by J. A. Orcutt',w-30,h-28,26,'#5a6670',{a:'right'})});
   const p=s.part('thrReport',.3,.04,-1.4);p.box('paper',7.4,.03,2.8,0,0,0,{r:.01});p.print(H.rep.m,7.3,2.73,0,.018,0,[-PI/2,0,0])}
 },{scale:1});
 H.group=out;H.attach=rig=>{rig.world.attach(H.photo);H.rig=rig};

 /* ---------- what the drone sees ---------- */
 let how={hour:12};const none=()=>{for(const r of [...H.beam,...H.edge])r(null)};
 /** Put the drone at p, let it look at q, and draw its picture. o: lo, hi, or auto. spot: a point of the scene. marks: {ring:[point,letter]} */
 H.look=(p,q,o={})=>{how={...how,...o};const up=Math.abs(q[0]-p[0])+Math.abs(q[2]-p[2])<.02?[0,0,-1]:[0,1,0],cam=aim(p,q,o.up||up),P=shoot(roof({hour:how.hour,sun:how.sun,bird:how.bird}),cam,o.w,o.h),e=how.e??.95;H.P=P;H.cam=cam;const [a,b]=ends(P,e);let lo=how.lo??a,hi=how.hi??b;
  const at=o.spot?cam.find(o.spot):null;H.spotF=at?read(P,at[0],at[1],e):0;for(const n in H.rings)H.rings[n].visible=false;const marks=[];if(o.marks)for(const n in o.marks){const [pt,l]=o.marks[n],[x,y]=cam.find(pt);marks.push([x,y,l]);H.rings[n].visible=true;H.rings[n].position.set(...H.mon.spot(x,y))}
  f3.set({P,lo,hi,e,spot:at,marks,title:o.title||'DRONE CAMERA',foot:o.foot});
  const g=H.craft.group;g.position.set(p[0],p[1]+.09,p[2]+.1);g.rotation.y=o.yaw||0;
  // The edges of what the camera sees, down to the roof.
  const y=o.floor??RH+.02,c=V(...p),hit=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>{const v=cam.d.map((d,k)=>d+cam.r[k]*i*cam.f/2+cam.u[k]*j*cam.f/2*FACTS.tall/FACTS.wide);const t=v[1]<-.05?Math.min(6,(y-p[1])/v[1]):3;return V(p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t)});if(o.beam===false)none();else{hit.forEach((h,i)=>{H.beam[i](c,h);H.edge[i](h,hit[(i+1)%4])})}shade()};
 const over=[AC[0]+.35,AC[1],AC[2]];
 /** Straight above the hot cell, ft over it. */
 H.high=ft=>{H.ft=ft;H.pixel=pixelAt(ft);const c=[HOTAT[0]-.12,HOTAT[1]+ft*U,HOTAT[2]];H.look(c,[c[0],HOTAT[1],c[2]],{spot:HOTAT,lo:85,hi:185,title:'HOT CELL'})};
 /** On an arc in front of the array: deg is the angle between the line of sight and the glass. */
 const good=onArray(2.5*MW,.5*MH);H.tilt=deg=>{H.deg=deg;const a=deg*PI/180,R=30*U,z=[0,-Math.sin(TILT),Math.cos(TILT)],q=good,p=[q[0],q[1]+R*(Math.cos(a)*z[1]+Math.sin(a)*AN[1]),q[2]+R*(Math.cos(a)*z[2]+Math.sin(a)*AN[2])];H.look(p,q,{spot:q,lo:85,hi:150,e:FACTS.glass,up:[0,.2,-1],title:'GOOD CELL',floor:RH,beam:deg>=40});H.beam[0](V(...p),V(...q));H.err=H.spotF-H.trueT};
 H.time=h=>{H.hour=h;H.watts=sunAt(h);const a=PI*(h-6)/13;H.sun.position.set(-Math.cos(a)*3.9,1.3+Math.sin(a)*4.3,-2.5);H.sun.visible=!!H.sky&&h<FACTS.sunset;H.moon.visible=!!H.sky&&h>=FACTS.sunset;H.craft.lamp.emissiveIntensity=h>=FACTS.sunset?2.4:0};
 /** The array in the light of one hour. */
 const c0=[HOTAT[0]-.18,HOTAT[1]+32*U,HOTAT[2]+.05];H.sunny=h=>{H.time(h);const b=68+56*sunAt(h)/1000*.92;H.look(c0,[c0[0],HOTAT[1],c0[2]],{hour:h,spot:HOTAT,lo:60,hi:180,title:Math.floor(h)+':'+(h%1?'30':'00')});const n=H.cam.find(onArray((4+.55)*MW,.55*MH));H.over=H.spotF-read(H.P,n[0],n[1],.95);void b};
 /** The span of the scale around the solar cells. */
 const c1=[.05,RH+38*U,.0];H.wide=span=>{H.span=span;const m=128;H.look(c1,[c1[0],RH,c1[2]],{hour:12,lo:m-span/2,hi:m+span/2,title:'SPAN '+Math.round(span)+' °F'})};
 /** The roof by hour, late in the day and at night. */
 const c2=[1.0,RH+44*U,.05];H.dusk=(h,marks)=>{H.time(h);H.gap=roofGap(h);const k=Math.exp(-Math.max(0,h-FACTS.sunset)/1.5),day=h<FACTS.sunset,dry=day?68+68*sunAt(h)/1000:mix(FACTS.dry,52,k);H.look(c2,[c2[0],RH,c2[2]],{hour:h,lo:dry-6,hi:dry+14,title:h+':00',marks});};
 H.marks9={thrMarkCell:[HOTAT,'A'],thrMarkBox:[JBOX,'B'],thrMarkVent:[[VENT[0],RH+.25,VENT[1]],'C']};H.marks12={thrMarkWet:[[WET[0]-.05,RH,WET[1]+.02],'A'],thrMarkVent:[[VENT[0],RH+.22,VENT[1]],'B'],thrMarkUnit:[[RTU[0]+.12,RH+.37,RTU[1]],'C'],thrMarkDuct:[[DUCT[0]+.1,RH+.18,DUCT[1]],'D']};
 H.compare=()=>{H.time(12);H.look(c1,[c1[0],RH,c1[2]],{hour:12,lo:106,hi:151,title:'SPAN 45 °F',marks:H.marks9})};
 /** Two pictures, the second one after a move of 6 feet. The sun shows up in the glass, and it moves along. */
 const once={};H.double=()=>{const q=once.two||(once.two=(()=>{const a=[HOTAT[0]-.42,HOTAT[1]+34*U,HOTAT[2]-.02],m=6*U,p=onArray(1.9*MW,1.25*MH),d=p.map((e,i)=>e-a[i]),l=Math.hypot(...d),v=d.map(e=>e/l),k=v[0]*AN[0]+v[1]*AN[1]+v[2]*AN[2],sun=v.map((e,i)=>e-2*k*AN[i]),R=roof({hour:12,sun}),b=[a[0]+m,a[1],a[2]],g=[p[0]+m,p[1],p[2]],ca=aim(a,[a[0],0,a[2]]),cb=aim(b,[b[0],0,b[2]]);return{A:shoot(R,ca),B:shoot(R,cb),ca,cb,p,g,j:JBOX}})());
  const M=(c,s)=>[[...c.find(HOTAT),'A'],[...c.find(s),'B'],[...c.find(q.j),'C']];H.fa.set({P:q.A,lo:106,hi:170,marks:M(q.ca,q.p),title:'PICTURE 1',foot:'First place'});const m=M(q.cb,q.g);H.fb.set({P:q.B,lo:106,hi:170,marks:m,title:'PICTURE 2',foot:'6 feet to the right'});['thrTwoA','thrTwoB','thrTwoC'].forEach((n,i)=>H.twoRings[n].position.set(...H.twoP.spot(m[i][0],m[i][1])))};
 H.album=()=>{const q=once.album||(once.album=(()=>{const R=roof({hour:12}),w=240,h=192,s=(p,ph)=>shoot(R,aim(p,[p[0],0,p[2]]),w,h,ph),c=[HOTAT[0]-.08,HOTAT[1]+14*U,HOTAT[2]+.04];return[s([HOTAT[0]-1.05,HOTAT[1]+14*U,HOTAT[2]+.04]),s(c,1),s([VENT[0]+.1,RH+18*U,VENT[1]-.3])]})());H.prints[0].set({P:q[0],lo:100,hi:165});H.prints[1].set({P:q[1],lo:100,hi:165});H.prints[2].set({P:q[2],lo:100,hi:165});H.photoFace.set({P:q[1]})};
 H.poleShot=()=>{const q=once.pole||(once.pole=(()=>{const cam=aim([.35,PY+.85,5.6],[.35,PY-.02,.3],[0,1,0]);return{P:shoot(poleScene(),cam,FACTS.wide,FACTS.tall,1),cam}})());H.pole=q;const t=PX.map(x=>{const [a,b]=q.cam.find([x,PY+.45,.74]);return[a,b]}),f=t.map(([a,b])=>read(q.P,a,b,.6));H.phases=f;fp.set({P:q.P,lo:50,hi:135,e:.6,marks:t.map(([a,b],i)=>[a,b-.12,'ABC'[i]]).map(m=>[m[0],m[1]+.12,m[2]]),title:'POLE TOP',foot:'A '+Math.round(f[0])+'   B '+Math.round(f[1])+'   C '+Math.round(f[2])+' °F'})};
 /** The bench pictures. The emissivity of the camera is set with the dial. */
 const lens=[0,.95,3.0];H.bench=n=>{const cam=aim(lens,[0,.72,0],[0,1,0]),P=shoot(n===2?plateScene():barScene(),cam);H.bp=P;H.bc=cam;H.two.visible=n===2;H.one.visible=n!==2;H.dial.visible=H.dialBase.visible=n!==2;if(n===2)f2.set({P,lo:60,hi:145,title:'SAME PLATE',foot:'Emissivity 0.95'});shade()};
 H.dialTo=e=>{H.em=e;const at=H.bc.find([.4,.75,.05]);H.barF=read(H.bp,at[0],at[1],e);f2.set({P:H.bp,lo:60,hi:180,e,spot:at,title:'DARK COPPER'});shade()};
 H.showSpots=()=>{const a=H.bc.find([-.62,.75,.05]),b=H.bc.find([.62,.75,.05]);H.shinyF=read(H.bp,...a,.95);H.paintF=read(H.bp,...b,.95);f2.set({P:H.bp,lo:60,hi:145,marks:[],spot:a,say:Math.round(H.shinyF)+' and '+Math.round(H.paintF)+' °F',title:'SAME PLATE'})};
 H.photoHome=()=>V(2.33,TOP+.09,1.75);H.photoSpots=()=>({thrPrintA:V(-2.4,TOP+.1,1.3),thrPrintB:V(.75,TOP+.1,1.3),thrPrintC:V(3.9,TOP+.1,1.3)});
 H.scene=(name,o={})=>{S.only(name);how={hour:o.hour||12};H.photo.visible=name==='prints';H.photo.position.copy(H.photoHome());H.photo.rotation.set(0,0,0);H.photo.scale.setScalar(1);H.outline.visible=H.core.visible=false;H.plug.position.y=-.16;H.dial.rotation.y=0;H.sky=!!(o.sunny||o.dusk);
  if(name==='site'){H.time(o.hour||12);H.trueT=68+56*sunAt(12)/1000;if(o.high)H.high(o.high);if(o.tilt)H.tilt(o.tilt);if(o.sunny)H.sunny(o.sunny);if(o.span)H.wide(o.span);if(o.compare)H.compare();if(o.dusk)H.dusk(o.dusk,o.marks?H.marks12:null)}
  if(name==='block'){const cam=aim([0,1.9,-.2],[0,0,-.2]);f1.set({P:shoot(blockScene(),cam),lo:8,hi:20,title:'ROOF BLOCK',foot:'A cold night'})}
  if(name==='plate')H.bench(o.bar?3:2);if(o.bar)H.dialTo(o.bar);
  if(name==='two')H.double();if(name==='prints')H.album();if(name==='pole')H.poleShot();if(name==='cards'){H.poleShot();H.rep.set({P:H.pole.P,lo:50,hi:135,e:.6})}shade();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 thrDeck:['Steel deck','It carries the roof. It lies under everything else.'],thrBoard:['Dry insulation','A light board full of air.'],thrWetBoard:['Wet insulation','Water got into this board.'],thrMembrane:['Roof surface','The top sheet. Rain and light hit this one.'],thrFlyer:['Drone with thermal camera','It looks straight down.'],thrScreen0:['Camera screen','Worked out from the block below the drone.'],
 thrShiny:['Polished aluminum','Bright like a mirror.'],thrPainted:['Painted side','Flat black paint.'],thrBar:['Dark copper bar','Old copper with a dark skin.'],thrTape:['Black electrical tape','Its emissivity is known.'],thrMeter1:['Touch probe, left','A thermometer that touches the metal.'],thrMeter2:['Touch probe, right','A thermometer that touches the metal.'],thrEye:['Drone camera','A thermal lens and a normal lens.'],thrScreen1:['Camera screen','What the thermal lens gets.'],thrDial:['Emissivity dial','It tells the camera what the surface is.'],
 thrBuilding:['Workshop building','14 feet high.'],thrRoof:['Flat roof','A light gray sheet over insulation.'],thrArray:['Solar array','16 panels with 60 cells each.'],thrRtu:['Air conditioner','A rooftop unit.'],thrDuct:['Bright metal duct','Bare, shiny metal.'],thrVent:['Heater vent','Warm air comes out here.'],thrBoot:['Plumbing vent','A plastic pipe through the roof.'],thrCore:['Roof core','A small round sample, cut out of the roof.'],thrPilot:['Remote pilot','Watches the drone.'],thrSun:['Sun','It drives the solar cells.'],thrMoon:['Moon','The sun is down.'],thrDrone:['Inspection drone','Drawn larger than the model.'],thrScreen:['Camera screen','Worked out from the place of the drone.'],
 thrMarkCell:['Mark on one cell','One solar cell in the lower row.'],thrMarkBox:['Mark on a small warm dot','Every panel has one like it.'],thrMarkVent:['Mark on the heater vent','A pipe that carries warm air.'],thrMarkWet:['Mark on a wide, uneven patch','Flat roof, with nothing standing on it.'],thrMarkDuct:['Mark on the bright duct','Bare, shiny metal.'],thrMarkUnit:['Mark on the air conditioner','The fan on top of the unit.'],
 thrShotA:['Picture 1','Taken from the first place.'],thrShotB:['Picture 2','Taken 6 feet to the right.'],thrTwoA:['Spot A','In picture 2.'],thrTwoB:['Spot B','In picture 2.'],thrTwoC:['Spot C','In picture 2.'],
 thrPrintA:['Thermal print A','Solar panels.'],thrPrintB:['Thermal print B','Solar panels.'],thrPrintC:['Thermal print C','A pipe and part of the roof.'],thrPhoto:['Normal photo','Taken at the same moment as one of the prints.'],
 thrPhA:['Clamp A','It joins two wires.'],thrPhB:['Clamp B','It joins two wires.'],thrPhC:['Clamp C','It joins two wires.'],thrPoleDrone:['Inspection drone','It keeps its distance from the wires.'],thrPoleScreen:['Camera screen','Worked out from the pole top.'],
 thrCardA:['Finding A','It names a cause and gives an order.'],thrCardB:['Finding B','It gives a measurement and the next person.'],thrCardC:['Finding C','It gives an all clear.'],thrReport:['Report page','Both pictures and the conditions.']});
})();
