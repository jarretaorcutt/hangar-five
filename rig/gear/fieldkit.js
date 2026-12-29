/* The field kit: things that stand outdoors in the drone lessons. Load it after kit.js and before the lesson's own file.

   const {drone,person,house,tree,lattice,volume,sky}=Rig.Field;

   drone(k,name,size)          a camera quadcopter as a named part. size is the width across the motors. It gives back {group,props,lamp}
   person(k,name,x,y,z,{size,vest,hat,turn,arms})   a standing worker
   house(k,x,y,z,{w,d,h,wall,roof,turn})   tree(k,x,y,z,size,{pine})
   lattice(k,h,w)              a steel tower with guy wires, red and white, standing on y
   volume(k,{r0,r1,y0,y1,color,from,arc,op})   a round piece of airspace, clear, with its edges drawn
   slab(k,{w,h,d,x,y,z,color,op})              the same with straight sides
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,TAU=PI*2,{form,V,mix}=Rig,{skinOf}=Rig.Kit;
/** Clear colored air. One material for each color and strength. */
const airs={};const air=(color,op=.16)=>airs[color+op]||(airs[color+op]=new T.MeshBasicMaterial({color,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false}));
const edges={};const edge=c=>edges[c]||(edges[c]=new T.MeshBasicMaterial({color:c}));

function drone(k,name,size=1,o={}){
 const p=name?k.part(name):k.at(),q=p.at();p.group.userData.keep=true;q.group.scale.setScalar(size);
 const shell=['plastic',{color:o.color||'#3b444c',rough:.42}],dark=['plastic',{color:'#1b1f23',rough:.5}];
 // Body: a rounded hull with a battery in its back and a raised lid.
 q.box(shell,.25,.1,.46,0,.02,0,{r:.045,s:4});q.box(['plastic',{color:'#566069',rough:.4}],.19,.05,.34,0,.075,.02,{r:.024,s:3});q.box(dark,.15,.07,.12,0,.03,.2,{r:.02});for(const x of [-.03,-.01,.01,.03])q.box(['plastic',{color:'#7be3a0'}],.01,.006,.01,x,.103,.13,{r:.002});
 // Four arms, folded out, with a motor at each end.
 const props=[];
 for(const [x,z,d] of [[.36,-.34,1],[-.36,-.34,-1],[.36,.34,-1],[-.36,.34,1]]){
  q.tube(shell,[V(Math.sign(x)*.1,.03,z*.42),V(x*.72,.035,z*.86),V(x,.04,z)],s=>.026,{soft:true,seg:10,steps:14});
  q.cyl(dark,.05,.05,x,.05,z,{bevel:.008,seg:24});q.cyl(['aluminum',{color:'#aab4bb'}],.046,.045,x,.098,z,{bevel:.012,seg:24});
  const r=q.at(x,.13,z);r.group.userData.keep=true;r.cyl(dark,.022,.03,0,0,0,{seg:16});r.add(form.propeller(.235,.02,2,{root:24,tip:11,chord:.16,camber:.06,sweep:.12,thick:.006}),['plastic',{color:'#23282d',rough:.35,side:T.DoubleSide}]);r.group.userData.turn=d;r.group.rotation.y=x*3+z*5;props.push(r.group);
  q.tube(dark,[V(x*.94,.02,z*.94),V(x*.98,-.13,z*.98)],.014,{seg:8,soft:true,steps:4});q.ball(dark,.02,x*.98,-.135,z*.98,{seg:10})}
 // Camera on its gimbal, looking ahead (-z).
 q.cyl(dark,.045,.03,0,-.045,-.19,{seg:20,bevel:.006});q.tube(['aluminum',{color:'#8f9aa2'}],[V(.0,-.06,-.19),V(.062,-.07,-.19),V(.062,-.115,-.19)],.011,{seg:8,bend:.02});q.box(dark,.085,.075,.08,0,-.115,-.2,{r:.02,s:3});q.cyl(['gloss',{color:'#0c1015'}],.03,.03,0,-.115,-.248,{axis:'z',seg:22,bevel:.005});q.cyl(['gloss',{color:'#26456b'}],.02,.006,0,-.115,-.264,{axis:'z',seg:18,bevel:.002});
 const lamp=q.at(0,.115,-.1);lamp.group.userData.keep=true;lamp.cyl(dark,.022,.014,0,-.005,0,{seg:16});const lm=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:0,transparent:true,opacity:.92});lamp.ball(lm,.018,0,.012,0,{seg:14});
 return{group:p.group,props,lamp:lm,k:p,body:q,spin(a){for(const r of props)r.rotation.y=a*r.userData.turn}}}

function person(k,name,x,y,z,o={}){
 const p=name?k.part(name,x,y,z,[0,o.turn||0,0]):k.at(x,y,z,[0,o.turn||0,0]),q=p.at();q.group.scale.setScalar(o.size||1);
 const vest=['cloth',{color:o.vest||'#e6722a'}],pant=['cloth',{color:o.pants||'#33465c'}],skin=['drywall',{color:o.skin||'#b98260'}],boot=['rubber',{color:'#2a2522'}],shirt=['cloth',{color:o.shirt||'#d9d4c6'}];
 for(const s of [-1,1]){q.tube(pant,[V(s*.05,.5,0),V(s*.058,.27,.008),V(s*.06,.05,0)],d=>.05-.03*d,{soft:true,seg:12,steps:10});q.box(boot,.065,.05,.14,s*.06,.026,.025,{r:.022,s:3})}
 q.lathe(vest,[[0,.84],[.045,.84,.01],[.105,.79,.04],[.098,.62,.03],[.088,.52,.03],[.092,.47,.02],[0,.47]],0,0,0,{seg:26});for(const h of [.58,.68])q.lathe(['paper',{color:'#e9edd2'}],[[.0,h+.012],[.1015+(h>.6?.0015:-.004),h+.012],[.1015+(h>.6?.0015:-.004),h-.012],[0,h-.012]],0,0,0,{seg:26});
 const A=o.arms||'hold';for(const s of [-1,1]){const sh=V(s*.108,.775,0),el=A==='hold'?V(s*.15,.63,.03):A==='point'&&s>0?V(.2,.83,.06):A==='shade'&&s>0?V(.2,.82,.05):V(s*.142,.62,0),ha=A==='hold'?V(s*.055,.62,.16):A==='point'&&s>0?V(.31,.94,.12):A==='shade'&&s>0?V(.08,.965,.1):V(s*.14,.48,.02);q.tube(shirt,[sh,sh.clone().lerp(el,.5),el],.031,{soft:true,seg:10,steps:8});q.tube(shirt,[el,ha],.026,{soft:true,seg:10,steps:6});q.ball(skin,.026,ha.x,ha.y,ha.z,{seg:12})}
 if(A==='hold'){q.box(['plastic',{color:'#23282d'}],.13,.02,.07,0,.625,.175,{r:.01,rot:[.5,0,0]});q.box(['gloss',{color:'#2f5d86'}],.1,.006,.045,0,.638,.178,{r:.002,rot:[.5,0,0]});for(const s of [-1,1])q.tube(['plastic',{color:'#23282d'}],[V(s*.05,.63,.15),V(s*.055,.69,.2)],.005,{seg:6,soft:true,steps:2})}
 q.cyl(skin,.03,.06,0,.865,0,{seg:14});q.ball(skin,.062,0,.935,.004,{seg:20});if(o.hat!==false){q.lathe(['gloss',{color:o.hat||'#f2f0e6'}],[[0,1.02],[.045,1.012,.03],[.072,.965,.03],[.074,.95],[.0,.95]],0,0,0,{seg:28});q.box(['gloss',{color:o.hat||'#f2f0e6'}],.09,.01,.05,0,.953,.075,{r:.004})}else q.lathe(['rubber',{color:o.hair||'#3a2a20'}],[[0,1.005],[.05,.99,.03],[.068,.945,.02],[.0,.945]],0,0,-.006,{seg:22});
 return p}

function house(k,x,y,z,o={}){
 const {w=1,d=.7,h=.42}=o,q=k.at(x,y,z,[0,o.turn||0,0]),wall=['drywall',{color:o.wall||'#d8cdb8'}],r=h*.62;q.box(wall,w,h,d,0,h/2,0,{r:.01});
 q.plate(['cloth',{color:o.roof||'#6d4a3b'}],[[-d/2-.06,0],[d/2+.06,0],[0,r]],w+.12,0,h-.005,0,{rot:[0,PI/2,0],bevel:.012});
 q.box(['wood',{color:'#7b5a3c'}],h*.36,h*.62,.02,-w*.12,h*.31,d/2+.006,{r:.004});for(const e of [-.36,.22])q.box(['gloss',{color:'#6f95ad'}],h*.42,h*.36,.02,w*e,h*.55,d/2+.004,{r:.004});q.box(['brick',{color:'#8a5140'}],w*.09,h*.6,w*.09,w*.28,h+r*.62,-d*.12,{r:.006});return q}
function tree(k,x,y,z,s=1,o={}){
 const q=k.at(x,y,z);q.group.scale.setScalar(s);q.lathe(['soil',{color:'#5b4331'}],[[0,.4],[.03,.4],[.05,0],[0,0]],0,0,0,{seg:10});
 if(o.pine)for(const [r,a,b] of [[.24,.2,.55],[.2,.4,.78],[.13,.62,1]])q.lathe(['cloth',{color:'#3f5c3a'}],[[0,b],[r,a,.03],[r*.8,a-.01],[0,a+.02]],0,0,0,{seg:14});
 else for(const [a,b,c,r] of [[0,.62,0,.23],[.14,.5,.06,.16],[-.13,.53,-.05,.17],[.03,.5,-.14,.15],[-.02,.8,.03,.15]])q.ball(['cloth',{color:o.color||'#5f7a42'}],r,a,b,c,{seg:14});return q}
/** A guyed steel tower on y, with seven painted bands. */
function lattice(k,h,w=.12,o={}){
 const R=w/Math.sqrt(3),leg=i=>[Math.sin(i/3*TAU)*R,Math.cos(i/3*TAU)*R],red=['paint',{color:'#cf3a2b'}],wht=['paint',{color:'#eceae2'}],t=o.t||w*.055,N=7;
 for(let b=0;b<N;b++){const m=b%2?wht:red,y0=h*b/N,y1=h*(b+1)/N,n=Math.max(2,Math.round((y1-y0)/(w*1.15)));
  for(let i=0;i<3;i++){const a=leg(i),c=leg((i+1)%3);k.tube(m,[V(a[0],y0,a[1]),V(a[0],y1,a[1])],t,{seg:6,steps:1,soft:true,caps:false});
   for(let j=0;j<n;j++){const p=mix(y0,y1,j/n),q=mix(y0,y1,(j+1)/n);k.tube(m,[V(a[0],p,a[1]),V(c[0],q,c[1])],t*.5,{seg:5,steps:1,soft:true,caps:false});k.tube(m,[V(a[0],p,a[1]),V(c[0],p,c[1])],t*.5,{seg:5,steps:1,soft:true,caps:false})}}}
 k.cyl('steel',t*.8,h*.05,0,h*1.02,0,{seg:8});k.ball(new T.MeshBasicMaterial({color:'#ff4a36'}),t*1.9,0,h*1.05,0,{seg:12});
 if(o.guy!==0)for(let i=0;i<3;i++){const a=i/3*TAU+.5,g=o.guy||h*.42;for(const f of [.42,.86])k.tube('steel',[V(Math.sin(a)*R*.6,h*f,Math.cos(a)*R*.6),V(Math.sin(a)*g,.01,Math.cos(a)*g)],t*.22,{seg:4,steps:1,soft:true,caps:false});k.box('concrete',w*.5,w*.25,w*.5,Math.sin(a)*g,w*.08,Math.cos(a)*g,{r:w*.04})}
 return k}
/** A round piece of airspace. Angle 0 looks at the student, and `from`/`arc` leave a slice out. */
function volume(k,o){
 const {r0=0,r1,y0,y1,color,from=0,arc=TAU,op=.16,line=.012}=o,m=air(color,op),e=edge(o.edge||color),P=(r,a,y)=>[Math.sin(a)*r,y,Math.cos(a)*r],full=arc>TAU-.001,n=Math.round(64*arc/TAU),pts=(r,y)=>Array.from({length:n+1},(_,i)=>V(...P(r,from+arc*i/n,y)));
 k.add(skinOf(n,1,(u,v)=>P(r1,from+arc*u,mix(y0,y1,v))),m);if(r0)k.add(skinOf(n,1,(u,v)=>P(r0,from+arc*u,mix(y0,y1,v))),m);
 for(const y of [y0,y1])k.add(skinOf(n,1,(u,v)=>P(mix(r0,r1,v),from+arc*u,y)),m);
 if(!full)for(const a of [from,from+arc])k.add(skinOf(1,1,(u,v)=>P(mix(r0,r1,u),a,mix(y0,y1,v))),air(color,Math.min(.6,op*2)));
 if(line){for(const y of [y0,y1])for(const r of r0?[r0,r1]:[r1])k.tube(e,pts(r,y),line,{soft:true,seg:5,steps:n,caps:false});
  if(!full)for(const a of [from,from+arc]){for(const y of [y0,y1])k.tube(e,[V(...P(r0,a,y)),V(...P(r1,a,y))],line,{seg:5,soft:true,steps:1});for(const r of [r0,r1])if(r)k.tube(e,[V(...P(r,a,y0)),V(...P(r,a,y1))],line,{seg:5,soft:true,steps:1})}}
 return k}
function slab(k,o){const {w,h,d,x=0,y=0,z=0,color,op=.16,line=.012}=o,e=edge(o.edge||color);k.add(new T.BoxGeometry(w,h,d),air(color,op),x,y,z);
 if(line)for(const a of [-1,1])for(const b of [-1,1]){k.tube(e,[V(x-w/2,y+a*h/2,z+b*d/2),V(x+w/2,y+a*h/2,z+b*d/2)],line,{seg:5,soft:true,steps:1});k.tube(e,[V(x+a*w/2,y-h/2,z+b*d/2),V(x+a*w/2,y+h/2,z+b*d/2)],line,{seg:5,soft:true,steps:1});k.tube(e,[V(x+a*w/2,y+b*h/2,z-d/2),V(x+a*w/2,y+b*h/2,z+d/2)],line,{seg:5,soft:true,steps:1})}return k}
Rig.Field={air,edge,drone,person,house,tree,lattice,volume,slab};
})();
