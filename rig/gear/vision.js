/* A camera inspection station on a conveyor, for the lesson "Teach a camera to inspect".
   Rig.Gear.vision() gives back {group, scene(name,how)} and the moving pieces. Load kit.js first.

   The picture on the screen is worked out, not painted. shoot() draws the part at the size it has in the view, 640 by 480 pixels, with the gray that each surface has under the light in use. Then come, in this order: glare, room light, the smear from motion, the smear from focus, dirt, the amount of light, and noise. Every number on the screen is measured in that picture:
     one pixel = field of view / 640              the view is half as wide as the working distance
     motion smear = belt speed x exposure         focus smear = lens opening x focus error / focus distance
     the hole is measured where the gray crosses the middle, the mark is a count of white pixels, the code is read cell by cell
   One inch is U wide, with the belt top at B. x runs with the belt, +z is the operator. The gray levels, sizes and limits belong to this training station.
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,{V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth}=Rig.Kit;
const U=.4,B=2.6,TH=.25,W=640,HH=480,GX=3.2,EX=-1.4,MX=4.2,MY=6.5,MZ=-1.5,RY=4.12,RZ=-1.55;
/** This training station. mark: scratch width, in. bore: the hole, in. limit: white pixels allowed. good and bad: white pixels measured on parts that people have judged before. */
const FACTS={px:W,mark:.025,bore:1,tol:.03,speed:10,focal:.492,eye:3.5,part:3,limit:70,good:[0,0,5,8,12,15,18,20,24,28,30,34,38,42,48,55],bad:[82,95,120,150,190,240,310,384]};Rig.Vision=FACTS;
const SCR={x:.98,y:0,len:.6,a:-1.05},MOUNT=[[-1.25,-.75],[1.25,-.75],[-1.25,.75],[1.25,.75]],CODE={x:-1,y:0,n:14,s:.045};
/** Not a real code: an L along two sides, a dotted line along the others, and a fixed mix inside. */
const CELL=(()=>{const r=Rig.rng?Rig.rng(41):Math.random,n=CODE.n;return Array.from({length:n*n},(_,k)=>{const i=k%n,j=Math.floor(k/n),q=r()<.5;return i===0||j===n-1?1:j===0?+(i%2===0):i===n-1?+(j%2===1):+q})})();
const DUST=[[-.35,-.82,.016,118],[.72,.62,.02,96],[.2,.8,.014,124],[1.32,.2,.018,104],[-.7,.55,.015,112],[.75,-.55,.017,120],[-.72,-.55,.013,99]];
/** The gray of each surface under each light, before anything goes wrong. */
const LOOK={ring:{belt:58,face:150,ink:36,scr:138,edge:108,name:'RING'},back:{belt:226,face:9,ink:8,scr:9,edge:7,name:'BACK LIGHT'},low:{belt:34,face:28,ink:24,scr:216,edge:186,name:'LOW ANGLE'},dome:{belt:72,face:184,ink:32,scr:176,edge:158,name:'DOME'}};

/* ---------- the camera ---------- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let raw,rg,noise;
const boxH=(a,w)=>{if(w<=1.001)return a;const o=new Float32Array(a.length),S=new Float32Array(W+1),h=w/2,at=x=>{if(x<=0)return S[0]+x*(S[1]-S[0]);if(x>=W)return S[W]+(x-W)*(S[W]-S[W-1]);const i=Math.floor(x);return S[i]+(x-i)*(S[i+1]-S[i])};for(let y=0;y<HH;y++){const k=y*W;for(let x=0;x<W;x++)S[x+1]=S[x]+a[k+x];for(let x=0;x<W;x++)o[k+x]=(at(x+.5+h)-at(x+.5-h))/w}return o};
const flip=(a,w,h)=>{const o=new Float32Array(a.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[x*h+y]=a[y*w+x];return o};
const boxV=(a,w)=>{if(w<=1.001)return a;const o=new Float32Array(a.length),S=new Float64Array(HH+1),h=w/2,at=x=>{if(x<=0)return S[0]+x*(S[1]-S[0]);if(x>=HH)return S[HH]+(x-HH)*(S[HH]-S[HH-1]);const i=Math.floor(x);return S[i]+(x-i)*(S[i+1]-S[i])};for(let x=0;x<W;x++){for(let y=0;y<HH;y++)S[y+1]=S[y]+a[y*W+x];for(let y=0;y<HH;y++)o[y*W+x]=(at(y+.5+h)-at(y+.5-h))/w}return o};
const soft=(a,d)=>d<=.35?a:boxV(boxH(boxV(boxH(a,1+d*.62),1+d*.62),1+d*.4),1+d*.4);
/** The part drawn flat. Red is its gray, green how much it shines, blue how much room light it sends back. */
function flat(g,s,L,ppi){
 const c=(a,b,d)=>`rgb(${Math.round(a)},${Math.round(b*255)},${Math.round(d*255)})`,back=s.light==='back',al=v=>back?0:v;
 g.setTransform(1,0,0,1,0,0);g.fillStyle=c(L.belt,0,al(.32));g.fillRect(0,0,W,HH);
 g.translate(W/2+s.px*ppi,HH/2+s.py*ppi);g.rotate(s.pr);g.scale(ppi,ppi);
 if(s.kind==='target'){g.fillStyle=c(back?9:206,0,.8);g.fillRect(-1.5,-1,3,2);g.fillStyle=c(back?8:22,0,.1);for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){g.beginPath();g.arc(i*.5,j*.5,.09,0,7);g.fill()}return}
 if(s.kind==='none')return;
 const out=new Path2D;out.roundRect(-1.5,-1,3,2,.2);const all=new Path2D(out);const hole=(x,y,r)=>{all.moveTo(x+r,y);all.arc(x,y,r,0,7);all.closePath()};hole(0,0,FACTS.bore/2);for(const [x,y] of MOUNT)hole(x,y,.13);
 g.fillStyle=c(L.face,1,al(.8));g.fill(all,'evenodd');
 g.save();g.clip(all,'evenodd');g.strokeStyle=c(L.edge,.3,al(.8));g.lineWidth=.05;g.stroke(all);g.restore();
 g.fillStyle=c(L.ink,.9,al(.1));for(let k=0;k<CELL.length;k++)if(CELL[k]){const i=k%CODE.n,j=Math.floor(k/CODE.n);g.fillRect(CODE.x+(i-CODE.n/2)*CODE.s,CODE.y+(j-CODE.n/2)*CODE.s,CODE.s*1.02,CODE.s*1.02)}
 g.font='800 .19px Arial';g.textAlign='center';g.textBaseline='middle';g.save();g.scale(.01,.01);g.font='800 19px Arial';g.fillText('H5-210',0,-76);g.restore();
 const D=[...(s.scr?[['scratch',SCR.x,SCR.y,SCR.len,SCR.a]]:[]),...(s.defects||[])];
 for(const [t,x,y,z,a] of D){g.save();g.translate(x,y);g.rotate(a||0);if(t==='scratch'){g.fillStyle=c(L.scr,.6,al(.85));g.fillRect(-z/2,-FACTS.mark/2,z,FACTS.mark)}
  else if(t==='stain'){g.fillStyle=c(L.face*.62,.7,al(.6));g.beginPath();g.ellipse(0,0,z,z*.7,0,0,7);g.fill();g.beginPath();g.arc(z*.8,z*.3,z*.45,0,7);g.fill()}
  else{g.fillStyle=c(L.face*.5,.4,al(.6));g.beginPath();g.arc(0,0,z,0,7);g.fill();g.fillStyle=c(Math.min(250,L.face*1.3),.8,al(.8));g.beginPath();g.arc(z*.25,z*.25,z*.72,0,7);g.fill()}g.restore()}
 if(s.dust&&s.light==='low')for(const [x,y,r,v] of DUST){g.fillStyle=c(v,0,.5);g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
/** Take a picture. Gives back 640 by 480 gray levels, 0 to 255. */
function shoot(s){
 if(!raw){raw=mk(W,HH);rg=raw.getContext('2d',{willReadFrequently:true});const r=Rig.rng(7);noise=Float32Array.from({length:W*HH},()=>(r()+r()+r()-1.5)*4.2)}
 const ppi=W/s.fov,L=LOOK[s.light];flat(rg,s,L,ppi);const d=rg.getImageData(0,0,W,HH).data;let a=new Float32Array(W*HH);
 for(let y=0,k=0;y<HH;y++)for(let x=0;x<W;x++,k++){let v=d[k*4];const X=(x+.5-W/2)/ppi,Y=(y+.5-HH/2)/ppi;
  if(s.light==='ring'&&d[k*4+1]){const q=(Math.hypot(X,Y)-.88)/.15;v+=165*Math.exp(-q*q)*d[k*4+1]/255}
  if(s.leak>0){const t=X*.8+Y*.6,m=.35+.65*smooth((t+1.25)/.35)*(1-smooth((t-1.1)/.4));v+=s.leak*d[k*4+2]/255*m}
  a[k]=v}
 a=boxH(a,Math.max(1,s.smear));a=soft(a,s.blur);
 if(s.dirt){const b=soft(soft(a,13),13);for(let y=0,k=0;y<HH;y++)for(let x=0;x<W;x++,k++){const X=(x-W/2)/160+1.02,Y=(y-HH/2)/160-.02,m=clamp(1.5*Math.exp(-(X*X/.32+Y*Y/.2)),0,1);a[k]=mix(a[k]*.93+6,b[k]*.8+30,m)}}
 for(let k=0;k<a.length;k++){const v=a[k]*s.gain+noise[k];a[k]=v<0?0:v>255?255:v}
 return a}

/* ---------- what the computer measures in the picture ---------- */
function measure(F,s){
 const ppi=W/s.fov,cs=Math.cos(s.pr),sn=Math.sin(s.pr),at=(x,y)=>[W/2+(s.px+x*cs-y*sn)*ppi,HH/2+(s.py+x*sn+y*cs)*ppi],get=(x,y)=>{const i=Math.round(x-.5),j=Math.round(y-.5);return i<0||j<0||i>=W||j>=HH?NaN:F[j*W+i]},near=(x,y)=>{const [a,b]=at(x,y);let t=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)t+=get(a+i,b+j);return t/9},mean=l=>l.reduce((p,q)=>p+q,0)/l.length,m={ppi,pix:s.fov/W,at};
 /* the hole: from its middle out to the left and right, to where the gray crosses halfway */
 if(s.kind!=='none'&&s.kind!=='target'){const [gx,gy]=s.found===false?[W/2,HH/2]:at(0,0),j=Math.floor(gy),row=j*W,mid=118,go=q=>{let x=Math.floor(gx);while(x>1&&x<W-2&&F[row+x]>mid)x+=q;const a=F[row+x-q],b=F[row+x];return x-q+.5+q*(a-mid)/((a-b)||1)};m.gauge=[gx,gy];if(s.light==='back'){const l=go(-1),r=go(1);m.ends=[l,r];m.hole=(r-l)*(s.scale||4/W)}
  /* the code, cell by cell */
  const v=CELL.map((_,k)=>near(CODE.x+(k%CODE.n+.5-CODE.n/2)*CODE.s,CODE.y+(Math.floor(k/CODE.n)+.5-CODE.n/2)*CODE.s)),hi=Math.max(...v),lo=Math.min(...v),cut=(hi+lo)/2;m.cells=hi-lo<18?0:v.reduce((t,q,k)=>t+(+(q<cut)===CELL[k]),0);m.codeC=hi-lo;
  /* gray steps between a thing and what is beside it */
  const c=Math.cos(SCR.a),n=Math.sin(SCR.a),S=[],N=[],I=[],O=[];for(let i=-8;i<=8;i++){const t=i/8*SCR.len*.44;S.push(near(SCR.x+c*t,SCR.y+n*t));for(const q of [-.09,.09])N.push(near(SCR.x+c*t-n*q,SCR.y+n*t+c*q))}for(let i=0;i<24;i++){const f=i/24*2*PI;I.push(near(.41*Math.cos(f),.41*Math.sin(f)));O.push(near(.6*Math.cos(f),.6*Math.sin(f)))}m.scrC=Math.abs(mean(S)-mean(N));m.edgeC=Math.abs(mean(I)-mean(O));
  /* white pixels on the face, away from the edges */
  if(s.thr!=null){let t=0;for(let y=0,k=0;y<HH;y++)for(let x=0;x<W;x++,k++){if(F[k]<s.thr)continue;const X=(x+.5-W/2)/ppi-s.px,Y=(y+.5-HH/2)/ppi-s.py,a=X*cs+Y*sn,b=-X*sn+Y*cs;if(Math.abs(a)>1.4||Math.abs(b)>.9||a*a+b*b<.34||(Math.abs(Math.abs(a)-1.25)<.22&&Math.abs(Math.abs(b)-.75)<.22))continue;t++}m.mark=t}}
 if(s.kind==='target'){const dot=(x,y)=>{const [a,b]=at(x,y),r=Math.round(.17*ppi);let q=0,p=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const w=Math.max(0,150-get(a+i,b+j));q+=w;p+=w*(Math.round(a+i-.5)+.5)}return p/q};m.d0=dot(-1,0);m.d1=dot(1,0);m.span=m.d1-m.d0}
 m.whole=s.kind!=='none'&&Math.abs(s.px)+1.5<=s.fov/2+1e-6;
 return m}

G.vision=()=>{
 const H={},st={};H.st=st;H.m={};
 const dark=['plastic',{color:'#24292d',rough:.45}],blackA=['aluminum',{color:'#2b2f33',rough:.42}],nickel=['chrome',{color:'#c9ced1',rough:.24}],alu=['aluminum',{color:'#cfd5d8'}],groove=['aluminum',{color:'#8f989d'}],zinc=['galv',{}],rub=['rubber',{color:'#1b1d20',rough:.6}],white=['powder',{color:'#e9ecec'}],face=['aluminum',{color:'#dadfe2',rough:.4,streak:[0,.2,0,30]}];
 const print=(w,h,f)=>Rig.print(w,h,(g,a,b)=>{g.clearRect(0,0,a,b);f(g,a,b)},{transparent:true});
 const tag=(q,s,x,y,z,w=.9,c='#1a2227',px=62,rot,bg)=>q.print(print(480,110,(g,a,b)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,a,b)}text(g,s,a/2,b/2+3,px,c,{a:'center',w:800})}),w,w*.229,x,y,z,rot);
 const keep=q=>{q.group.userData.keep=true;return q},air=[],airy=(c,o)=>{const m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});air.push(m);return m};
 const lamps={},lamp=(q,name,c,x,y,z,r=.055)=>{const col=new T.Color(c),m=new T.MeshStandardMaterial({color:col.clone().multiplyScalar(.14),roughness:.3,emissive:col,emissiveIntensity:0}),h=airy(c,0);q.ball(m,r,x,y,z,{seg:14});q.ball(h,r*2.2,x,y,z,{seg:14});(lamps[name]||(lamps[name]=[])).push(v=>{m.emissiveIntensity=v?1.7:0;m.color.copy(col).multiplyScalar(v?1:.14);h.opacity=v?.32:0})},lit=(n,v)=>{for(const f of lamps[n]||[])f(!!v)};
 /** The glowing side of a light. led[name] is 0 to 1. */
 const glow={},shine=n=>glow[n]=new T.MeshStandardMaterial({color:'#dfe4e4',roughness:.5,emissive:'#ffffff',emissiveIntensity:0}),mini=new T.MeshStandardMaterial({color:'#f2f4f2',roughness:.5,emissive:'#ffffff',emissiveIntensity:.35});
 /* the four lights. They look down along -y. m is the glowing side */
 const ringLight=(q,m)=>{q.sleeve(blackA,.76,.2,.34,0,0,0,{seg:44});q.many(m,new T.SphereGeometry(.05,10,8),Array.from({length:22},(_,i)=>[Math.cos(i*PI/11)*.6,-.1,Math.sin(i*PI/11)*.6]));q.cyl(rub,.05,.3,-.7,.12,-.25,{axis:'x',seg:12})};
 const backLight=(q,m)=>{q.box(blackA,2.2,.14,1.5,0,-.08,0,{r:.03});q.box(m,2,.03,1.3,0,.005,0,{r:.01})};
 const bar=(q,m)=>{q.box(blackA,1.9,.26,.2,0,0,0,{r:.03});q.box(m,1.76,.15,.02,0,0,.105,{r:.006});for(const x of [-.7,.7])q.cyl(nickel,.045,.04,x,0,-.11,{axis:'z',seg:6});q.cyl(rub,.04,.2,-1.02,0,0,{axis:'x',seg:12})};
 const domeLight=(q,m)=>{const pr=(R)=>Array.from({length:9},(_,i)=>{const f=i/8*1.12;return[R*Math.cos(f),R*.86*Math.sin(f)]}),cut={from:.95,arc:2*PI-1.9,seg:52};q.lathe(['powder',{color:'#2b2f33',side:T.DoubleSide}],pr(1.26),0,0,0,cut);q.lathe(m,pr(1.21),0,0,0,cut);q.lathe(blackA,[[1.3,-.04],[1.3,.05],[1.18,.05],[1.18,-.04],[1.3,-.04]],0,0,0,cut)};
 const plate=(q,name)=>{const g=q.at(0,TH*U/2,0,[-PI/2,0,0]);g.plate(face,[[-1.5*U,-U,.2*U],[1.5*U,-U,.2*U],[1.5*U,U,.2*U],[-1.5*U,U,.2*U]],TH*U,0,0,0,{bevel:.012,holes:[[0,0,.5*U],...MOUNT.map(([x,y])=>[x*U,y*U,.13*U])]});
  q.print(print(900,600,(g,w,h)=>{g.fillStyle='#1d2226';const k=300;for(let c=0;c<CELL.length;c++)if(CELL[c])g.fillRect(w/2+(CODE.x+(c%CODE.n-CODE.n/2)*CODE.s)*k,h/2+(CODE.y+(Math.floor(c/CODE.n)-CODE.n/2)*CODE.s)*k,CODE.s*k+.6,CODE.s*k+.6);text(g,'H5-210',w/2,h/2-.76*k,58,'#1d2226',{a:'center',w:800})}),3*U,2*U,0,TH*U+.002,0,[-PI/2,0,0]);
  const s=keep(q.at(SCR.x*U,TH*U+.003,SCR.y*U,[0,-SCR.a,0]));s.box(['chrome',{color:'#fbfdff',rough:.15}],SCR.len*U,.004,.016,0,0,0,{r:.001});s.box(['paint',{color:'#5a6166'}],SCR.len*U,.003,.008,0,0,.011,{r:.001});(H.scr||(H.scr={}))[name]=s.group};

 H.group=Rig.gear((k,part)=>{
  /* ---- the conveyor ---- */
  {const C=part('vsConveyor'),x0=-5.6,x1=7.2,mid=(x0+x1)/2,run=x1-x0,b=part('vsBelt'),bm=['rubber',{color:'#87929a',rough:.6}];
   b.box(bm,run,.04,1.42,mid,B-.02,0,{r:.01});b.box(bm,run,.04,1.42,mid,B-.44,0,{r:.01});for(const x of [x0,x1])b.cyl(bm,.23,1.42,x,B-.23,0,{axis:'z',seg:32,bevel:.01});const s=keep(b.at());H.seam=s.group;for(let i=0;i<12;i++)s.box(['rubber',{color:'#a3adb3'}],.03,.005,1.4,x0+.8+i,B+.0015,0,{r:.002});
   for(const z of [-.84,.84]){C.box(alu,run+.5,.36,.13,mid,B-.25,z,{r:.02});for(const y of [-.17,-.33])C.box(groove,run+.5,.035,.02,mid,B+y,z+Math.sign(z)*.062,{r:.004});for(const x of [x0,x1]){C.cyl(nickel,.12,.08,x,B-.23,z+Math.sign(z)*.08,{axis:'z',seg:24});C.cyl(['steel',{}],.06,.16,x,B-.23,z+Math.sign(z)*.1,{axis:'z',seg:16})}}
   for(const x of [-4.6,-.9,1.9,6.2]){for(const z of [-.84,.84]){C.box(alu,.15,B-.55,.15,x,(B-.55)/2+.14,z,{r:.02});C.cyl(nickel,.04,.2,x,.1,z,{seg:12});C.cyl(rub,.16,.05,x,.03,z,{seg:24})}C.box(alu,.12,.12,1.6,x,.75,0,{r:.02})}C.box(alu,10.8,.12,.12,.8,.75,-.84,{r:.02});
   C.box(['paint',{color:'#3f6b85'}],.6,.6,.6,6.6,B-1.05,-.1,{r:.07});C.cyl(['paint',{color:'#3f6b85'}],.26,.9,5.85,B-1.05,-.1,{axis:'x',seg:36,bevel:.04});for(let i=0;i<7;i++)C.ring(['paint',{color:'#3f6b85'}],.27,.014,5.52+i*.1,B-1.05,-.1,{axis:'x',thin:6});
   for(const [a,c,z] of [[-5.3,2.3,.74],[4.1,7,.74],[-5.3,2.3,-.74],[4.1,7,-.74]]){C.box(['stainless',{}],c-a,.06,.03,(a+c)/2,B+.09,z,{r:.01});for(const x of [a+.4,c-.4])C.box(zinc,.06,.2,.03,x,B+.02,z+Math.sign(z)*.03,{r:.006})}}
  /* ---- parts ---- */
  H.items={};for(const n of ['vsP1','vsP2','vsP3']){const q=keep(part(n,0,B,0));H.items[n]=q.group;plate(q,n)}
  {const r=keep(part('vsRiser',0,B,0));H.riser=r.group;r.box(['paint',{color:'#2f6f9f'}],1.3,.5*U,.7,0,.25*U,0,{r:.02});tag(r,'0.5 in. HIGHER',0,.25*U,.352,.85,'#fff',56)}
  {const t=keep(part('vsTarget',0,B,0));H.target=t.group;t.box(['glass',{color:'#dfeaf0',clear:.5}],3*U,.03,2*U,0,.015,0,{r:.006});t.print(print(900,600,(g,w,h)=>{g.fillStyle='#fbfcfb';g.fillRect(8,8,w-16,h-16);g.fillStyle='#14181b';for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){g.beginPath();g.arc(w/2+i*150,h/2+j*150,27,0,7);g.fill()}}),3*U,2*U,0,.033,0,[-PI/2,0,0]);
   const s=keep(part('vsStep',0,B,0));H.step=s.group;s.box(['steel',{color:'#aab1b6',rough:.3}],3.1*U,TH*U-.03,2.1*U,0,(TH*U-.03)/2,0,{r:.01})}
  /* ---- the trigger ---- */
  {const eye=q=>{q.box(['plastic',{color:'#e8b21a',rough:.4}],.3,.55,.36,0,.18,0,{r:.04});q.box(dark,.22,.4,.02,0,.18,-.182,{r:.01});q.cyl(['glass',{}],.08,.03,0,.05,-.19,{axis:'z',seg:24});q.box(zinc,.3,.05,.5,0,-.13,-.05,{r:.01});q.box(zinc,.3,.4,.05,0,-.32,-.12,{r:.01});q.cyl(rub,.035,.4,0,-.28,.06,{seg:10})};
   const a=part('vsEye',EX,B+.05,1.14);eye(a);lamp(a,'eye','#ffc21a',0,.4,.19,.05);const r=part('vsEye2',EX,B+.05,-1.14,[0,PI,0]);eye(r);const b=keep(part('vsBeam',EX,B+.055,0));H.beam=b.group;b.cyl(airy('#ff2a1c',.75),.016,1.9,0,0,0,{axis:'z',seg:8,bevel:0});b.cyl(airy('#ff4a30',.2),.05,1.9,0,0,0,{axis:'z',seg:10,bevel:0})}
  /* ---- the post and the camera. The camera's zero is the front of its lens ---- */
  {const P=part('vsPost');P.box(alu,.3,8.9,.3,0,4.45,-1.95,{r:.03});for(const s of [-1,1])P.box(groove,.02,8.8,.05,s*.152,4.45,-1.95,{r:.004});P.box(groove,.05,8.8,.02,0,4.45,-1.795,{r:.004});P.box(alu,1.3,.1,1,0,.05,-1.95,{r:.03});P.box(dark,.3,.06,.3,0,8.93,-1.95,{r:.02});
   const C=keep(part('vsMount'));H.cam=C.group;C.box(blackA,.5,.55,.42,0,1.15,-1.95,{r:.04});C.box(blackA,.3,.3,1.45,0,1.15,-1.05,{r:.03});C.box(blackA,.7,.7,.1,0,1.2,-.36,{r:.02});C.cyl(dark,.09,.14,.36,1.15,-1.95,{axis:'x',seg:20});
   const c=C.part('vsCam');c.box(['aluminum',{color:'#3b6ea5',rough:.4}],.62,.8,.62,0,1.24,0,{r:.05});for(let i=0;i<5;i++)c.box(['aluminum',{color:'#2f5a88',rough:.4}],.64,.035,.64,0,1.06+i*.09,0,{r:.01});c.cyl(nickel,.26,.1,0,.8,0,{seg:36});tag(c,'CAMERA',0,1.5,.316,.5,'#fff',84);lamp(c,'cam','#35e070',.2,1.6,.3,.035);for(const x of [-.14,.14]){c.cyl(nickel,.07,.14,x,1.7,0,{seg:20});c.wire(rub,[V(x,1.74,0),V(x,2.05,-.02),V(x*.6,2.15,-.7),V(x*.4+.22,1.9,-1.5),V(.24,1.4,-1.78)],.04,{seg:7})}
   const l=C.part('vsLens');l.cyl(blackA,.25,.62,0,.46,0,{seg:40,bevel:.02});l.cyl(['chrome',{color:'#3a4a55',rough:.1}],.19,.02,0,.145,0,{seg:32});l.ring(['paint',{color:'#e9c23a'}],.252,.008,0,.68,0,{thin:6});
   const f=keep(C.part('vsFocus',0,.36,0));H.focus=f.group;f.cyl(['rubber',{color:'#2a2e32',rough:.7}],.3,.24,0,0,0,{seg:48,bevel:.02});for(let i=0;i<30;i++)f.box(['rubber',{color:'#3a4046',rough:.7}],.022,.2,.03,Math.sin(i*PI/15)*.3,0,Math.cos(i*PI/15)*.3,{r:.005,rot:[0,i*PI/15,0]});f.box(['paint',{color:'#f4f5f2'}],.03,.22,.012,0,0,.318,{r:.003});
   const w=C.part('vsWindow');w.sleeve(nickel,.36,.12,.07,0,.05,0,{seg:40});w.cyl(['glass',{clear:.3}],.3,.03,0,.03,0,{seg:36});const d=keep(w.at());H.dirt=d.group;d.cyl(['dirty',{color:'#8a7650',transparent:true,opacity:.85}],.24,.012,-.05,-.005,.04,{seg:24,bevel:0});d.cyl(['dirty',{color:'#6d5c3c',transparent:true,opacity:.9}],.12,.014,-.12,-.012,.12,{seg:18,bevel:0});d.box(['dirty',{color:'#7b6844'}],.3,.09,.012,-.03,.05,.366,{r:.004});
   const rl=keep(C.part('vsRing',0,.2,0));H.ring=rl.group;ringLight(rl,shine('ring'));
   const p=keep(C.at());H.view=p.group;const vm=airy('#4aa8ff',.075),q=new T.BufferGeometry,A=[0,0,0],c1=[-.5,-1,-.375],c2=[.5,-1,-.375],c3=[.5,-1,.375],c4=[-.5,-1,.375],E=[A,c1,c2,A,c2,c3,A,c3,c4,A,c4,c1].flat();q.setAttribute('position',new T.Float32BufferAttribute(E,3));q.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));q.computeVertexNormals();q.setIndex([...Array(12).keys()]);p.add(q,vm);
   const lg=new T.BufferGeometry;lg.setAttribute('position',new T.Float32BufferAttribute([A,c1,A,c2,A,c3,A,c4,c1,c2,c2,c3,c3,c4,c4,c1].flat(),3));const ln=new T.LineSegments(lg,new T.LineBasicMaterial({color:'#7cc4ff',transparent:true,opacity:.75}));ln.raycast=()=>{};ln.userData.shell=true;p.group.add(ln)}
  /* ---- the other three lights at the station ---- */
  {const b=part('vsBack',0,B-.13,0);backLight(b,shine('back'));const g=keep(part('vsBackGlow',0,B+.004,0));H.backGlow=g.group;const m=airy('#ffffff',.85);g.box(m,2,.002,1.3,0,0,0,{r:.0005});
   const l=keep(part('vsLow',0,B+.4,0));H.low=l.group;const lm=shine('low');for(const s of [-1,1]){const q=l.at(0,0,s*1.08,[s>0?.32:.32,s>0?PI:0,0]);bar(q,lm);for(const x of [-.8,.8])l.box(zinc,.08,.55,.05,x,-.28,s*1.22,{r:.01})}
   const d=keep(part('vsDome',0,B+.32,0));H.dome=d.group;domeLight(d,shine('dome'));d.box(zinc,.3,.08,.75,0,.1,-1.55,{r:.01})}
  /* ---- the hood and the sun ---- */
  {const h=keep(part('vsHood',0,B,0));H.hood=h.group;const m=['powder',{color:'#1d2124'}],g=['smoked',{color:'#20272c',clear:.42}];h.box(m,2.2,2.5,.05,0,1.25,-1.42,{r:.01});h.box(m,.05,2.5,2.84,-1.1,1.25,0,{r:.01});h.box(g,.05,2.5,2.84,1.1,1.25,0,{r:.01});h.box(g,2.2,2.5,.05,0,1.25,1.42,{r:.01});for(const y of [.03,2.47])for(const z of [-1.42,1.42])h.box(blackA,2.3,.07,.08,0,y,z,{r:.01});for(const y of [.03,2.47])for(const x of [-1.1,1.1])h.box(blackA,.08,.07,2.9,x,y,0,{r:.01});h.box(['paint',{color:'#e9c23a'}],.7,.12,.02,0,2.47,1.47,{r:.01});
   const s=keep(part('vsSun'));H.sun=s.group;H.sunM=airy('#ffd98a',.09);const from=V(-3,8.6,4),to=V(.1,B,.05)  ,ray=(e)=>{const o=keep(s.at()).cyl(H.sunM,.42,from.distanceTo(e),0,0,0,{seg:28,bevel:0});o.position.copy(from).lerp(e,.5);o.quaternion.setFromUnitVectors(V(0,1,0),from.clone().sub(to).normalize());return o.parent};H.rayFull=ray(to);H.rayShort=ray(from.clone().lerp(to,.65));const sp=s.cyl(airy('#ffd98a',.3),.6,.004,.1,B+.105,.05,{seg:36,bevel:0});sp.scale.set(1,1,.75);H.sunSpot=sp}
  /* ---- the computer, the screen and the light tower ---- */
  {const b=part('vsBox',1.6,4.1,-1.75);b.box(['powder',{color:'#3a4148'}],1,1.3,.5,0,0,0,{r:.04});for(let i=0;i<6;i++)b.box(dark,.7,.025,.01,0,-.32-i*.05,.251,{r:.003});tag(b,'COMPUTER',0,.47,.253,.8,'#fff',74);[['trig','#ffc21a','TRIGGER'],['pass','#35e070','PASS'],['fail','#ff3b2a','FAIL']].forEach(([n,c,t],i)=>{lamp(b,n,c,-.34,.26-i*.17,.26,.045);tag(b,t,.12,.26-i*.17,.253,.62,'#dfe6e8',66)});b.box(alu,.16,3.5,.16,0,-2.4,-.1,{r:.02});b.box(alu,.8,.06,.6,0,-4.07,-.05,{r:.02});b.wire(rub,[V(-1.36,1.6,-.1),V(-1.1,1.25,-.05),V(-.75,.9,.05),V(-.3,.85,0),V(-.3,.62,0)],.04,{seg:7});
   const s=part('vsScreen',MX,MY,MZ);s.box(dark,4.7,3.24,.2,0,0,0,{r:.07});s.box(['powder',{color:'#3a4148'}],1.4,1,.2,0,0,-.18,{r:.04});const scr=live(1280,860,(g,w,h)=>paint(g,w,h),{glow:.85});H.screen=scr;s.print(scr.m,4.48,3.01,0,.02,.103);
   const p=part('vsStand');for(const x of [MX-1.9,MX+1.9])p.box(alu,.16,7.4,.16,x,3.7,-1.85,{r:.02});for(const x of [MX-1.9,MX+1.9])p.box(alu,.5,.06,1,x,.03,-1.85,{r:.02});for(const y of [5.6,7.2])p.box(alu,3.9,.16,.16,MX,y,-1.72,{r:.02});
   const t=part('vsTower',7.05,3.4,-1.75);t.cyl(alu,.06,3.5,0,-1.65,0,{seg:18});t.cyl(alu,.3,.06,0,-3.37,0,{seg:28});t.cyl(dark,.17,.12,0,.12,0,{seg:28});['#35e070','#ffc21a','#ff3b2a'].forEach((c,i)=>{const col=new T.Color(c),m=new T.MeshStandardMaterial({color:col.clone().multiplyScalar(.4),roughness:.25,emissive:col,emissiveIntensity:0});t.cyl(m,.16,.34,0,.36+i*.36,0,{seg:30,bevel:.01});t.cyl(dark,.165,.02,0,.54+i*.36,0,{seg:30,bevel:0});lamps['tw'+i]=[v=>{m.emissiveIntensity=v?1.5:0;m.color.copy(col).multiplyScalar(v?1:.4)}]});t.cyl(dark,.15,.05,0,1.28,0,{seg:28})}
  /* ---- the reject gate, the chute and the bin ---- */
  {const g=part('vsGate',GX,B+.14,-1.5);g.cyl(['aluminum',{color:'#c3c9cd'}],.17,1,0,0,0,{axis:'z',seg:32});for(const z of [-.5,.5])g.box(blackA,.42,.42,.14,0,0,z,{r:.03});for(const x of [-.15,.15])for(const y of [-.15,.15])g.cyl(nickel,.025,1,x,y,0,{axis:'z',seg:10});g.box(zinc,.5,.08,1.1,0,-.24,0,{r:.01});g.box(alu,.14,2.1,.14,0,-1.3,-.1,{r:.02});for(const z of [-.4,.4]){g.cyl(['brass',{}],.05,.12,.0,.25,z,{seg:6});g.wire(['rubber',{color:'#2f62b5',rough:.4}],[V(0,.3,z),V(.05,.42,z),V(.3,.3,z-.1),V(.42,-.2,-.35),V(.42,-.6,-.35)],.03,{seg:7})}g.box(dark,.34,.4,.3,.42,-.75,-.35,{r:.03});lamp(g,'gate','#ff3b2a',.42,-.5,-.18,.05);
   const r=keep(g.at(0,0,.76));H.pusher=r.group;r.cyl(['chrome',{color:'#eef1f3',rough:.12}],.055,1.5,0,0,-.72,{axis:'z',seg:18});r.box(['plastic',{color:'#d9661f'}],1.1,.24,.09,0,0,.02,{r:.03});r.box(rub,1.06,.2,.03,0,0,.075,{r:.01});
   const c=part('vsChute',GX,0,0),an=Math.atan2(1,1.25),L=1.62;const q=c.at(0,B-.52,1.53,[an,0,0]);q.box(['powder',{color:'#7d888f'}],1.5,.04,L,0,0,0,{r:.01});for(const x of [-.75,.75])q.box(['powder',{color:'#6b767d'}],.04,.34,L,x,.15,0,{r:.01});for(const x of [-.6,.6])c.box(alu,.1,1.5,.1,x,.78,1.55,{r:.02});c.box(alu,1.3,.1,.1,0,.4,1.55,{r:.02});
   const e=part('vsChuteEye',GX+.98,B-.36,1.62);e.box(['plastic',{color:'#e8b21a',rough:.4}],.34,.5,.3,.02,.08,0,{r:.04});e.box(zinc,.06,.7,.24,-.17,-.16,0,{r:.01});e.cyl(rub,.035,.5,.05,-.38,0,{seg:10});lamp(e,'chute','#ffc21a',.02,.26,.16,.055);const b=keep(c.at(0,B-.4,1.62));H.chuteBeam=b.group;b.cyl(airy('#ff2a1c',.75),.016,1.5,0,0,0,{axis:'x',seg:8,bevel:0});b.cyl(airy('#ff4a30',.2),.05,1.5,0,0,0,{axis:'x',seg:10,bevel:0});
   const n=part('vsBin',GX,0,2.72),R=['plastic',{color:'#b8262c',rough:.45}];n.box(R,1.7,.06,1.05,0,.35,0,{r:.02});for(const z of [-.5,.5])n.box(R,1.7,z>0?1:.8,.05,0,z>0?.85:.75,z,{r:.02});for(const x of [-.83,.83])n.box(R,.05,1,1.05,x,.85,0,{r:.02});n.box(R,1.8,.07,.1,0,1.35,.52,{r:.03});for(const x of [-.7,.7])for(const z of [-.35,.35])n.cyl(rub,.12,.3,x,.16,z,{axis:'x',seg:20});tag(n,'REJECTS',0,.88,.53,1.2,'#fff',84)}
  /* ---- the board under the screen, with what a step needs ---- */
  {const b=part('vsBoard',MX,RY,RZ);b.box(['powder',{color:'#59636a'}],4.5,1.62,.06,0,0,-.05,{r:.02});b.box(zinc,4.5,.05,.5,0,-.8,.2,{r:.01});b.box(zinc,4.5,.12,.03,0,-.76,.45,{r:.01});
   const set=n=>{const q=keep(part(n));H[n]=q.group;return q},slot=[-1.62,-.54,.54,1.62],name=(q,s,x,w=.98)=>tag(q,s,x,-.6,0,w,'#14191d',58,null,'#f4f5f2');
   const a=set('vsLights'),put=(n,i,f,s,rot,y=.12)=>{const p=a.part(n,MX+slot[i],RY+y,RZ+.12);const g=p.at(0,0,0,rot);g.group.scale.setScalar(s);f(g)};put('vsLRing',0,g=>ringLight(g,mini),.6,[-PI/2,0,0]);put('vsLBack',1,g=>backLight(g,mini),.43,[PI/2,0,0]);put('vsLLow',2,g=>{for(const s of [-1,1]){const q=g.at(0,s*.42,0,[s*.4,0,0]);bar(q,mini)}},.48,null);put('vsLDome',3,g=>domeLight(g,mini),.4,[.25,0,0],-.12);
   const al=a.at(MX,RY,RZ+.02);['RING LIGHT','BACK LIGHT','LOW ANGLE','DOME'].forEach((s,i)=>name(al,s,slot[i]));
   const t=set('vsTools'),icon=[g=>{g.strokeRect(70,70,160,120);g.setLineDash([16,12]);g.strokeRect(40,40,220,180);g.setLineDash([]);g.beginPath();g.moveTo(150,20);g.lineTo(150,70);g.moveTo(150,190);g.lineTo(150,240);g.stroke()},g=>{g.beginPath();g.arc(150,130,72,0,7);g.stroke();g.beginPath();g.moveTo(40,130);g.lineTo(260,130);g.moveTo(62,108);g.lineTo(40,130);g.lineTo(62,152);g.moveTo(238,108);g.lineTo(260,130);g.lineTo(238,152);g.stroke()},g=>{g.beginPath();g.moveTo(30,130);g.lineTo(270,130);g.moveTo(90,70);g.lineTo(90,190);g.moveTo(210,70);g.lineTo(210,190);g.stroke();g.beginPath();g.arc(165,130,20,0,7);g.fill()},g=>{g.strokeRect(40,80,130,100);g.beginPath();g.moveTo(180,130);g.lineTo(275,130);g.moveTo(245,98);g.lineTo(275,130);g.lineTo(245,162);g.stroke()}];
   ['vsTFind','vsTMeasure','vsTLimit','vsTSend'].forEach((n,i)=>{const p=t.part(n,MX+slot[[2,0,3,1][i]],RY-.02,RZ+.1);p.box(['plastic',{color:'#e6eaea',rough:.4}],.98,1.3,.16,0,0,0,{r:.05});p.print(print(300,400,(g,w)=>{g.strokeStyle=g.fillStyle='#1c5f94';g.lineWidth=13;g.lineJoin='round';icon[i](g);text(g,['FIND','MEASURE','COMPARE','SEND'][i],w/2,300,52,'#14191d',{a:'center',w:900});text(g,['the part','the hole','with limits','to the gate'][i],w/2,354,36,'#3a4650',{a:'center'})}),.9,1.2,0,-.02,.083);lamp(p,'t'+i,'#35e070',.38,.54,.09,.045)});
   const q=set('vsCal'),hang=(n,i,f)=>{const p=q.part(n,MX+[-1.42,0,1.42][i],RY+.12,RZ+.06);f(p)};
   hang('vsCalPlate',0,p=>{p.box(['aluminum',{color:'#9aa3a8'}],1.24,.9,.05,0,0,0,{r:.02});p.print(print(900,640,(g,w,h)=>{g.fillStyle='#fbfcfb';g.fillRect(0,0,w,h);g.fillStyle='#14181b';for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){g.beginPath();g.arc(w/2+i*150,h/2-40+j*150,27,0,7);g.fill()}text(g,'2.000 in. ACROSS   CERT 1187',w/2,h-46,46,'#14181b',{a:'center',w:800})}),1.16,.82,0,0,.027)});
   hang('vsPaper',1,p=>{p.box(['paper',{color:'#f3efe2'}],1.2,.86,.008,0,0,0,{r:.003,rot:[0,.03,.03]});p.print(print(900,640,(g,w,h)=>{g.strokeStyle='#6a7278';g.lineWidth=4;for(let i=1;i<9;i++){g.beginPath();g.moveTo(i*100+Math.sin(i)*6,30);g.lineTo(i*100-8,h-90);g.stroke()}for(let j=1;j<6;j++){g.beginPath();g.moveTo(30,j*92);g.lineTo(w-30,j*92+9);g.stroke()}text(g,'grid from the office printer',w/2,h-44,44,'#4a5258',{a:'center'})}),1.14,.8,0,0,.007,[0,.03,.03])});
   hang('vsLinePart',2,p=>{const g=p.at(0,0,-.03,[PI/2,0,0]);g.group.scale.setScalar(.95);plate(g,'line')});const ql=q.at(MX,RY,RZ+.02);['TARGET','PAPER GRID','LINE PART'].forEach((s,i)=>name(ql,s,[-1.42,0,1.42][i],1.1));
   const m=set('vsMasters');[['vsMGood',-1.1,'MASTER GOOD','#2f8a4b'],['vsMBad',1.1,'MASTER BAD','#b8262c']].forEach(([n,x,s,c])=>{const p=m.part(n,MX+x,RY+.12,RZ+.03);H[n]=p.group;const g=p.at(0,0,0,[PI/2,0,0]);plate(g,n);tag(p,s,0,-.7,.05,1.5,'#fff',60,null,c)})}
  const w=keep(part('vsCloth',4.2,3.4,-1.2));H.cloth=w.group;w.box(['cloth',{color:'#9cc6de'}],.6,.07,.46,0,0,0,{r:.03});w.box(['cloth',{color:'#b1d4e8'}],.52,.07,.4,.02,.06,.01,{r:.03,rot:[0,.1,0]});w.box(['cloth',{color:'#9cc6de'}],.4,.06,.34,-.03,.12,0,{r:.025,rot:[0,-.1,.04]});
 },{scale:1});
 H.group.traverse(m=>{if(m.isMesh&&air.includes(m.material)){m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.shell=true;m.renderOrder=3}});

 /* ---------- the screen ---------- */
 const IX=0,IY=64,IS=1.5;let F=null,pic=null,pg=null,keyOld='',ref=null,thumbs=null;
 const onto=(a,thr)=>{if(!pic){pic=mk(W,HH);pg=pic.getContext('2d')}const d=pg.createImageData(W,HH);for(let k=0;k<a.length;k++){const v=thr!=null?(a[k]>=thr?255:0):a[k];d.data[k*4]=d.data[k*4+1]=d.data[k*4+2]=v;d.data[k*4+3]=255}pg.putImageData(d,0,0);return pic};
 const n1=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'none',GOOD='#7dffa6',BAD='#ff8a6a';
 function rows(){const m=H.m,s=st.show,f=st.fov;if(st.kind==='none'&&s!=='gate')return[];
  if(s==='view')return[['VIEW IS',n1(f,2)+' in.'],['ONE PIXEL',m.pix.toFixed(5)+' in.'],['SCRATCH',n1(FACTS.mark/m.pix)+' pixels',FACTS.mark/m.pix>=3.99?GOOD:BAD]];
  if(s==='focus')return[['FOCUS AT',n1(st.focus)+' in.'],['PART AT',n1(st.dist)+' in.'],['A POINT IS',n1(Math.max(1,st.blur))+' pixels',st.blur<=1?GOOD:BAD],['LENS OPENING','f/'+st.N]];
  if(s==='blur')return[['EXPOSURE',n1(st.exp)+' ms'],['PART MOVES',(st.speed*st.exp/1000).toFixed(3)+' in.'],['SMEAR',n1(st.smear)+' pixels',st.smear<=1?GOOD:BAD],['FLASH POWER',Math.round(Math.min(100,40/st.exp))+' %',st.exp<.4?BAD:'#fff']];
  if(s==='light')return[['LIGHT',LOOK[st.light].name],['SCRATCH',Math.round(m.scrC)+' levels',m.scrC>60?GOOD:BAD],['HOLE EDGE',Math.round(m.edgeC)+' levels',m.edgeC>180?GOOD:'#fff'],['CODE CELLS',m.cells+' of 196',m.cells===196?GOOD:BAD]];
  if(s==='leak')return[['HOOD GAP',n1(st.gap)+' in.'],['WHITE PIXELS',Math.round(m.mark).toLocaleString('en-US'),m.mark<=FACTS.limit?GOOD:BAD],['LIMIT',String(FACTS.limit)]];
  if(s==='trig')return[['DELAY',Math.round(st.delay)+' ms'],['OFF CENTER',n1(Math.abs(st.px),2)+' in.',m.whole?GOOD:BAD],['WHOLE PART',m.whole?'yes':'no',m.whole?GOOD:BAD]];
  if(s==='tools')return[['HOLE',Number.isFinite(m.hole)?m.hole.toFixed(3)+' in.':'none',Math.abs(m.hole-1)<=FACTS.tol?GOOD:BAD],['LOW LIMIT','0.970 in.'],['HIGH LIMIT','1.030 in.']];
  if(s==='thr')return[['THRESHOLD',String(Math.round(st.thr))],['WHITE PIXELS',Math.round(m.mark).toLocaleString('en-US')]];
  if(s==='cal')return st.kind==='target'?[['DOT TO DOT',n1(m.span)+' pixels'],['KNOWN','2.000 in.'],...(st.scale?[['READS',(m.span*st.scale).toFixed(3)+' in.',Math.abs(m.span*st.scale-2)<.005?GOOD:BAD]]:[])]:[['HOLE',n1(m.ends?m.ends[1]-m.ends[0]:0)+' pixels'],['IN INCHES',st.scale?m.hole.toFixed(3):'not known',st.scale?GOOD:BAD]];
  if(s==='gate')return[['CHECKED',String(st.n||0)],['FAILED',String(st.nf||0)],['SEEN IN CHUTE',String(st.ns||0),(st.ns||0)===(st.nf||0)?GOOD:BAD]];
  return[]}
 function paint(g,w,h){
  g.fillStyle='#0d161c';g.fillRect(0,0,w,h);if(!H.ready)return;
  const head=(a,b)=>{g.fillStyle='#16303f';g.fillRect(0,0,w,60);text(g,a,24,32,36,'#cfe3ee',{w:800});text(g,b,w-24,32,32,'#8fb3c6',{a:'right'})},foot=(a,c,b)=>{g.fillStyle=c||'#16242c';g.fillRect(0,h-76,w,76);text(g,a,24,h-37,46,'#fff',{w:900});if(b)text(g,b,w-24,h-37,38,'#fff',{a:'right',w:700})};
  if(st.mode==='chart'){head('PARTS THAT PEOPLE HAVE JUDGED','24 parts');const X=v=>110+Math.log(1+v/12)/Math.log(1+400/12)*1090,lim=st.limit,wrong=(v,b)=>b?v<=lim:v>lim;
   for(const [L,y,t,c] of [[FACTS.good,270,'KNOWN GOOD',GOOD],[FACTS.bad,500,'KNOWN BAD',BAD]]){text(g,t,30,y-96,40,c,{w:800});let last=-99,up=0;for(const v of L){const x=X(v),e=wrong(v,L===FACTS.bad);up=x-last<34?up+1:0;last=x;const yy=y-(up%3)*34;g.fillStyle=e?'#ffd23c':c;g.beginPath();g.arc(x,yy,17,0,7);g.fill();if(e){g.strokeStyle='#fff';g.lineWidth=5;g.stroke()}}}
   g.strokeStyle='#5c7685';g.lineWidth=3;g.beginPath();g.moveTo(90,570);g.lineTo(1230,570);g.stroke();for(const v of [0,10,25,50,100,200,400]){g.fillStyle='#5c7685';g.fillRect(X(v)-1.5,570,3,14);text(g,String(v),X(v),606,34,'#a9c0cc',{a:'center'})}text(g,'white pixels',w-24,650,34,'#a9c0cc',{a:'right'});
   const x=X(lim);g.strokeStyle='#4aa8ff';g.lineWidth=7;g.beginPath();g.moveTo(x,110);g.lineTo(x,570);g.stroke();text(g,'LIMIT '+Math.round(lim),clamp(x,130,1140),90,38,'#8fcbff',{a:'center',w:800});
   const a=FACTS.good.filter(v=>v>lim).length,b=FACTS.bad.filter(v=>v<=lim).length;text(g,'GOOD PARTS REJECTED  '+a,30,718,38,a?'#ffd23c':'#fff',{w:800});text(g,'BAD PARTS MISSED  '+b,w-30,718,38,b?'#ffd23c':'#fff',{a:'right',w:800});foot(a||b?'NOT YET':'ALL 24 ARE RIGHT',a||b?'#7a5a12':'#1d6b3c');return}
  if(st.mode==='ref'){head('SAVED PICTURE AND NOW','LINE STOPPED');if(!ref){ref=mk(W,HH);ref.getContext('2d').drawImage(onto(shoot({...st,dirt:false})),0,0)}g.drawImage(ref,14,150,618,464);onto(F);g.drawImage(pic,648,150,618,464);text(g,'SAVED: WORKED WELL',22,112,38,GOOD,{w:800});text(g,'NOW',656,112,38,st.dirt?BAD:GOOD,{w:800});text(g,'CODE CELLS 196 of 196',22,662,40,'#fff',{w:700});text(g,`CODE CELLS ${H.m.cells} of 196`,656,662,40,H.m.cells===196?'#fff':'#ffd23c',{w:700});text(g,'REJECTS LAST HOUR',22,732,40,'#a9c0cc',{w:700});text(g,'normal 3, today 46',656,732,40,'#ffd23c',{w:800});foot(H.m.cells===196?'CODE READ':'NO READ',H.m.cells===196?'#1d6b3c':'#8d2a1c');return}
  if(st.mode==='ai'){head('A MODEL THAT LEARNS FROM PICTURES','training example');if(!thumbs){const D=[[],[['stain',.7,-.6,.16]],[['dent',.8,.2,.13]],[],[['scratch',.6,.65,.7,.2]],[],[['dent',-.55,.65,.12]],[['stain',-.6,-.62,.15]],[['dent',.95,-.3,.11]],[],[['scratch',.85,.1,.5,1.2]],[['stain',.75,.5,.13]]];thumbs=D.map((d,i)=>{const c=mk(280,186);c.getContext('2d').drawImage(onto(shoot({fov:3.3,light:'dome',gain:1,smear:1,blur:0,px:(i%3-1)*.05,py:(i%2)*.06,pr:(i%5-2)*.04,scr:false,defects:d,kind:'part'})),0,20,640,440,0,0,280,186);return{c,bad:d.length&&d[0][0]!=='stain'}})}
   text(g,'IT LEARNS FROM THESE',24,104,38,'#8fcbff',{w:800});text(g,st.ai>1?'NEVER SEEN':'OTHERS',868,104,38,'#ffd98a',{w:800});thumbs.forEach((t,i)=>{const L=i<8,x=L?22+(i%4)*203:868+((i-8)%2)*200,y=L?136+Math.floor(i/4)*216:136+Math.floor((i-8)/2)*216;g.drawImage(t.c,x,y,190,126);const c=t.bad?'#c23a28':'#2a7d49',miss=st.ai>1&&i===11;g.fillStyle=L||st.ai>1?miss?'#b98500':c:'#33474f';g.fillRect(x,y+126,190,46);text(g,L||st.ai>1?miss?'ASK':t.bad?'BAD':'GOOD':'?',x+95,y+151,34,'#fff',{a:'center',w:800})});
   text(g,'Labeled by people: scratch and dent are bad, a stain is good.',24,600,35,'#cfe3ee',{w:600});if(st.ai===1)text(g,'Asked about the first eight: 8 of 8 right.',24,680,40,'#ffd23c',{w:800});if(st.ai>1){text(g,'New pictures: 3 of 4 sure and right.',24,668,40,GOOD,{w:800});text(g,'1 not sure: a person decides, and it goes back as a lesson.',24,722,36,'#ffd98a',{w:700})}foot(st.ai>1?'TESTED ON NEW PICTURES':'IN TRAINING',st.ai>1?'#1d6b3c':'#4b3f18');return}
  head('CAMERA 1',st.kind==='none'?'waiting for a part':st.title||'640 x 480 pixels');g.imageSmoothingEnabled=false;onto(F,st.mode==='bin'?st.thr:null);g.drawImage(pic,IX,IY,W*IS,HH*IS);g.imageSmoothingEnabled=true;
  const m=H.m,q=(x,y)=>[IX+x*IS,IY+y*IS];g.save();g.beginPath();g.rect(IX,IY,W*IS,HH*IS);g.clip();g.lineWidth=5;
  if((st.show==='tools'||st.show==='cal')&&m.gauge&&m.ends){const [x,y]=q(...m.gauge),l=IX+m.ends[0]*IS,r=IX+m.ends[1]*IS,ok=Math.abs(m.hole-1)<=FACTS.tol;g.strokeStyle='#4aa8ff';g.setLineDash([18,12]);g.save();g.translate(x,y);if(st.found!==false)g.rotate(st.pr);g.strokeRect(-150,-46,300,92);if(st.show==='tools'&&st.found){g.strokeStyle='#ffd23c';g.strokeRect(-376,-256,752,512)}g.restore();g.setLineDash([]);g.strokeStyle=st.show==='tools'&&!ok?'#ff5a3a':'#17b356';g.lineWidth=7;g.beginPath();g.moveTo(l,y);g.lineTo(r,y);g.moveTo(l,y-24);g.lineTo(l,y+24);g.moveTo(r,y-24);g.lineTo(r,y+24);g.stroke()}
  if(st.show==='cal'&&st.kind==='target'){g.strokeStyle='#ff5a3a';g.lineWidth=6;const y=q(0,HH/2)[1];g.beginPath();g.moveTo(q(m.d0,0)[0],y);g.lineTo(q(m.d1,0)[0],y);for(const d of [m.d0,m.d1]){g.moveTo(q(d,0)[0],y-34);g.lineTo(q(d,0)[0],y+34)}g.stroke()}
  if((st.show==='thr'||st.show==='leak')&&st.kind!=='none'){const [x,y]=q(...m.at(0,0));g.strokeStyle='#4aa8ff';g.strokeRect(x-1.4*m.ppi*IS,y-.9*m.ppi*IS,2.8*m.ppi*IS,1.8*m.ppi*IS)}
  g.restore();
  rows().forEach(([a,b,c],i)=>{text(g,a,984,104+i*104,32,'#9fc3d2',{w:700});text(g,b,984,148+i*104,45,c||'#fff',{w:800})});
  if(st.zoom){const [x,y]=m.at(SCR.x,SCR.y);g.imageSmoothingEnabled=false;g.drawImage(pic,Math.round(x)-15,Math.round(y)-11,30,22,980,524,280,205);g.imageSmoothingEnabled=true;g.strokeStyle='#4aa8ff';g.lineWidth=4;g.strokeRect(980,524,280,205);const a=q(x,y);g.strokeRect(a[0]-22,a[1]-16,45,33);text(g,'CLOSE UP',984,758,30,'#8fcbff',{w:700})}
  const v=st.verdict;foot(v||'',v==='PASS'?'#1d6b3c':v==='FAIL'||v==='LINE STOPPED'?'#8d2a1c':'#16242c',st.note||(v?'':'Designed by J. A. Orcutt'))}

 /* ---------- how everything follows the state ---------- */
 let rig=null,ticking=false;
 const CH=t=>{const a=clamp(t/.36,0,1),b=clamp((t-.36)/.44,0,1),c=clamp((t-.8)/.2,0,1),an=Math.atan2(1,1.25);return{z:a*.95+b*1.15+c*.5,y:B-b*.92-c*c*.92-.02*a,r:an*smooth(clamp((t-.3)/.12,0,1))*(1-c*.7)}};
 function lay(){for(const n in H.items){const x=st.at?.[n],o=H.items[n],q=st.slide?.[n]||0;o.visible=x!==undefined&&x>-6&&x<7.4;if(!o.visible)continue;const p=st.pose?.[n]||[0,0],c=CH(q);o.position.set(x,(q?c.y:B)+(st.tall&&n==='vsP1'?.5*U:0),q?c.z:p[0]*U);o.rotation.set(q?c.r:0,-p[1],0);H.scr[n].visible=!!st.bad?.[n]}}
 H.fresh=()=>{
  st.dist=st.wd-(st.tall?.5:0)+(st.kind==='target'?TH-(st.level??TH):0);st.fov=st.dist/2;const pix=st.fov/W;st.smear=st.speed*st.exp/1000/pix;st.blur=FACTS.focal/st.N*Math.abs(st.dist-st.focus)/st.focus/pix;st.gain=(st.flash===0?0:1)*Math.min(1,st.exp/.4);if(st.gap!==undefined)st.leak=950*clamp((st.gap-.45)/5.55,0,1);if(st.delay!==undefined)st.px=-(FACTS.eye+FACTS.part/2)+st.speed*st.delay/1000;
  H.cam.position.y=B+TH*U+st.wd*U;H.view.scale.set(st.wd/2*U,st.wd*U,st.wd/2*U);H.view.visible=!!st.cone;
  H.ring.visible=st.light==='ring';H.low.visible=st.light==='low';H.dome.visible=st.light==='dome';for(const n in glow)glow[n].emissiveIntensity=n===st.light&&st.power!==false?(n==='dome'?.55:1.5):0;H.backGlow.visible=st.light==='back'&&st.power!==false;H.dirt.visible=!!st.dirt;H.dirt.children.forEach(m=>m.visible=!!st.dirt);
  H.hood.visible=st.gap!==undefined;if(st.gap!==undefined){H.hood.position.y=B+st.gap*U;H.sunM.opacity=.05}H.sun.visible=!!st.sunny;{const open=st.gap===undefined||st.gap>1.2;H.rayFull.visible=H.sunSpot.visible=open;H.rayShort.visible=!open}
  if(st.delay!==undefined)st.at.vsP1=st.px*U;lay();H.pusher.position.z=.76+(st.push||0)*1.24;
  const over=Object.entries(st.at).some(([n,x])=>!st.slide?.[n]&&Math.abs(x-EX)<.6),inC=Object.values(st.slide||{}).some(t=>t>.52&&t<.72);H.eyeOn=over;H.chuteOn=inC;H.beam.scale.z=over?.35:1;H.beam.position.z=over?.62:0;H.chuteBeam.visible=!inC;lit('eye',over);lit('chute',inC);lit('trig',over);lit('cam',true);lit('pass',st.verdict==='PASS');lit('fail',st.verdict==='FAIL');lit('gate',(st.push||0)>.02||st.valve);lit('tw0',st.tower!=='red');lit('tw1',false);lit('tw2',st.tower==='red');for(let i=0;i<4;i++)lit('t'+i,(st.tools||0)>i);
  const key=JSON.stringify([st.kind,st.light,st.fov,st.smear,st.blur,st.gain,st.leak,st.dirt,st.dust,st.px,st.py,st.pr,st.scr,st.thr,st.found,st.scale]),view=key+JSON.stringify([st.mode,st.show,st.limit,st.verdict,st.note,st.n,st.nf,st.ns,st.ai,st.title,st.zoom,st.focus,st.N,st.exp]);
  if(key!==keyOld){keyOld=key;if(st.mode!=='chart'&&st.mode!=='ai'){F=shoot(st);H.m=measure(F,st)}}if(view!==H.seen){H.seen=view;H.ready=true;H.screen.set({})}
  const r=rig||Rig.current?.rig;if(!r)return;if(!ticking&&st.run){ticking=true;r.tick(tick)}r.wake(300);r.shade()};
 /** The belt goes on under parts that wait in the picture's story: only the parts that run move. */
 function tick(dt){dt=Math.min(dt,.05);if(!st.run){ticking=false;return false}const d=dt*1.4;H.seam.position.x=(H.seam.position.x+d)%1;for(const n in st.at){st.at[n]+=d;if(st.at[n]>6.4)st.at[n]-=11.6}lay();const o=Object.values(st.at).some(x=>Math.abs(x-EX)<.6);lit('eye',o);lit('trig',o);H.beam.scale.z=o?.35:1;H.beam.position.z=o?.62:0}
 H.set=o=>{Object.assign(st,o);H.fresh()};
 H.ease=async(c,key,to,ms)=>{const from=st[key];await c.go(ms,t=>H.set({[key]:mix(from,to,t)}))};
 /** Move parts along the belt by d. */
 H.go=async(c,d,ms)=>{const a={...st.at},s=H.seam.position.x;await c.go(ms,t=>{for(const n in a)st.at[n]=a[n]+(st.slide?.[n]?0:d*t);H.seam.position.x=(s+d*t)%1;H.fresh()})};
 /** Take the picture of a part: a flash, then the screen shows it. */
 H.snap=async(c,n,o={})=>{const p=st.pose?.[n]||[0,0],m=glow[st.light],was=m.emissiveIntensity;await c.go(260,t=>{m.emissiveIntensity=was+Math.sin(t*PI)*5;Rig.current?.rig.wake(100)});H.set({kind:'part',px:(st.at[n]||0)/U,py:p[0],pr:p[1],scr:!!st.bad?.[n],...o})};
 /** Push a part off the belt, down the chute and into the bin. */
 H.reject=async(c,n)=>{await c.go(1700,t=>{const s=smooth(t);st.slide={...st.slide,[n]:Math.max(.001,s)};st.push=t<.45?Math.min(1,s/.36*.92):Math.max(0,1-(t-.45)/.3);if(s>.6&&!st.counted){st.counted=true;st.ns=(st.ns||0)+1}H.fresh()});st.counted=false;st.push=0;H.fresh()};
 H.spots=()=>({sWin:V(0,H.cam.position.y-.12,.34),sScreen:V(MX,MY-.2,MZ+.35),sGate:V(GX,B+.4,-1.25)});
 H.attach=r=>{rig=r;r.world.attach(H.cloth)};
 /** One known state. how: any key of st, and board: lights, tools, cal, masters. */
 H.scene=(name,o={})=>{for(const n in st)delete st[n];Object.assign(st,{kind:'part',light:'low',wd:8,focus:8,N:2.8,exp:.5,speed:FACTS.speed,leak:0,px:0,py:0,pr:0,scr:true,thr:null,mode:'gray',show:'',tower:'green',bad:{},pose:{},slide:{}},o);st.at={...(o.at||{vsP1:0})};st.bad={...(o.bad||(st.scr?{vsP1:1}:{}))};if(!o.pose&&st.at.vsP1!==undefined)st.pose={vsP1:[st.py,st.pr]};keyOld='';ref=null;H.seam.position.x=0;
  const show=(v,...g)=>g.forEach(x=>x.visible=!!v);show(o.board==='lights',H.vsLights);show(o.board==='tools',H.vsTools);show(o.board==='cal',H.vsCal);show(o.board==='masters',H.vsMasters);show(true,H.vsMGood,H.vsMBad);show(o.cloth,H.cloth);H.cloth.position.set(4.2,3.4,-1.2);H.cloth.rotation.set(0,0,0);show(false,H.riser,H.target,H.step);show(st.tall,H.riser);H.scr.line.visible=false;H.scr.vsMGood.visible=false;H.scr.vsMBad.visible=true;H.fresh();return H};
 return H};

Object.assign(Rig.PARTS||(Rig.PARTS={}),{
 vsConveyor:['Conveyor','It carries the covers from left to right.'],vsBelt:['Belt','A pale belt that lets light through from below.'],vsP1:['Cover','A machined aluminum cover, 3 by 2 inches.'],vsP2:['Cover','A machined aluminum cover, 3 by 2 inches.'],vsP3:['Cover','A machined aluminum cover, 3 by 2 inches.'],vsRiser:['Block','It lifts the cover by half an inch.'],vsTarget:['Calibration target','Dots with known distances.'],vsStep:['Setup block','It holds the target as high as the top of a cover.'],
 vsEye:['Sensor beside the belt','A light beam crosses the belt here.'],vsEye2:['Receiver','The other end of the light beam.'],vsBeam:['Light beam','A cover breaks it.'],vsPost:['Post','A stiff post. The camera must not shake.'],vsMount:['Camera arm','It slides up and down on the post.'],vsCam:['Camera','Its chip has 640 by 480 pixels.'],vsLens:['Lens','It makes the picture on the chip.'],vsFocus:['Focus ring','Turn it to set the distance that is sharp.'],vsWindow:['Clear window','It keeps dust and oil off the lens.'],
 vsRing:['Ring light','Light from all around the lens.'],vsBack:['Back light panel','It shines up through the belt.'],vsBackGlow:['Back light','Light comes from behind the part.'],vsLow:['Low-angle light','Two bars that shine almost flat across the part.'],vsDome:['Dome light','Soft light from every side. The front is cut open here so that you can look in.'],vsHood:['Hood','A dark box that slides down around the view.'],vsSun:['Sunlight','It falls in through a window of the shop.'],
 vsBox:['Computer','It finds, measures and decides.'],vsScreen:['Screen','It shows what the camera sees.'],vsStand:['Stand','It holds the screen.'],vsTower:['Light tower','Green: the line runs. Red: it has stopped.'],vsGate:['Reject gate','An air cylinder pushes a cover off the belt when the computer says FAIL.'],vsChute:['Reject chute','Pushed covers slide down here.'],vsChuteEye:['Sensor at the chute','A light beam crosses the chute here.'],vsBin:['Reject bin','Closed off from the good parts.'],
 vsBoard:['Board','It holds what you need for this step.'],vsLRing:['Ring light','Light from around the lens, straight down.'],vsLBack:['Back light','A flat panel that goes under the part.'],vsLLow:['Low-angle light','Two bars that shine almost flat across the part.'],vsLDome:['Dome light','A white bowl. Its light comes from every side.'],vsTFind:['Find','It looks for the shape of the cover.'],vsTMeasure:['Measure','It measures across the hole.'],vsTLimit:['Compare','It holds the number against the limits.'],vsTSend:['Send','It tells the gate what to do.'],
 vsCalPlate:['Calibration target','Dots on a stiff plate, with a certificate.'],vsPaper:['Paper grid','Lines from an office printer.'],vsLinePart:['Cover from the line','A normal part.'],vsMGood:['Master good part','A cover that was measured and found good.'],vsMBad:['Master bad part','A cover with a known scratch.'],vsCloth:['Lens cloth','Clean and lint-free.']});
})();
