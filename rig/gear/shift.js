/* The job board of "The Shift", and the small things its jobs need beside the gear of the lessons.
   Rig.Gear.shift()          {group, tickets([{id,name,bay,state}])}   the board. Each ticket is the part tkt-<id>. state: open, next, good, slip
   Rig.Gear['shift-cal']()   {group, scene(), tools([{sn,label,due,none}],today)}   three calipers, each with its calibration label. Needs rig/gear/measuring.js
   Rig.Shift.face(part,...)  a fresh print over the face of a part that already stands there, so a job can change its number
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,G=Rig.Gear||(Rig.Gear={}),{TOP,text,live,bench}=Rig.Kit;
const BAY={drones:'#2c7fa8',electrical:'#b9761a',structures:'#5c7d3a',quality:'#7a4fa0',aircraft:'#a83a32'},INK='#16212b',PAPER='#f6f2e4';
const wrap=(g,t,w)=>{const l=[''];for(const x of t.split(' ')){const y=(l[l.length-1]+' '+x).trim();if(g.measureText(y).width>w&&l[l.length-1])l.push(x);else l[l.length-1]=y}return l};

G.shift=()=>{
 const H={slots:[]};
 H.group=Rig.gear((k,part)=>{
  bench(part);const f=part('shiftBoard',.6,TOP+.04,-.9);
  f.box(['wood',{color:'#7a5230',axis:'x'}],11.6,6.5,.2,0,3.45,-.12,{r:.05});f.box(['cloth',{color:'#b98e5c'}],11.1,6,.06,0,3.45,.01,{r:.02});
  for(const x of [-4.6,4.6])f.box(['powder',{color:'#39444c'}],.5,.14,2.2,x,.07,.1,{r:.04});
  const head=live(1600,150,(g,w,h)=>{g.fillStyle='#16323f';g.fillRect(0,0,w,h);text(g,'THE SHIFT',50,h/2+4,84,'#ffffff',{w:800});text(g,'Designed by J. A. Orcutt',w-50,h/2+4,40,'#a9d5e6',{a:'right'})});
  f.box(['powder',{color:'#16323f'}],10.9,1.02,.06,0,5.87,.06,{r:.03});f.print(head.m,10.7,1,0,5.87,.095);
  for(let i=0;i<24;i++){const p=f.part('tktSlot'+i,0,0,.07);p.group.userData.keep=true;const face=live(480,300,(g,w,h,q)=>{
     g.fillStyle=q.state==='good'?'#dcefdc':q.state==='slip'?'#f5e6c4':PAPER;g.fillRect(0,0,w,h);g.fillStyle=BAY[q.bay]||'#666';g.fillRect(0,0,w,62);text(g,(q.bay||'').toUpperCase(),20,34,34,'#fff',{w:800});
     g.font='800 50px Inter,Arial,sans-serif';wrap(g,q.name||'',w-40).slice(0,3).forEach((t,j)=>text(g,t,20,112+j*56,48,INK,{w:800}));
     if(q.state==='good'||q.state==='slip')text(g,'DONE',w-20,h-28,40,q.state==='good'?'#1f7a45':'#8a5a10',{a:'right',w:800});
     if(q.state==='next'){g.strokeStyle='#e0a412';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16)}});
   p.box('paper',3.2,2,.02,0,0,0,{r:.01});p.print(face.m,3.16,1.96,0,0,.013);p.cyl(['gloss',{color:'#c9252b'}],.08,.07,0,.9,.04,{axis:'z',bevel:.02,seg:18});H.slots.push({g:p.group,face})}
 },{scale:1});
 H.tickets=list=>{const n=list.length,c=n>12?6:3,s=n>12?.54:1,rows=Math.ceil(n/c),dx=n>12?1.82:3.55,dy=n>12?1.2:2.4,y0=n>12?4.68:4.15;H.slots.forEach(({g,face},i)=>{const q=list[i];g.visible=!!q;if(!q)return;g.userData.part='tkt-'+q.id;g.scale.setScalar(s);g.position.set((i%c-(c-1)/2)*dx,y0-Math.floor(i/c)*dy,.07);face.set(q)});Rig.current?.rig.shade();return rows};
 return H};

G['shift-cal']=()=>{
 const H={},labels=[],tags=[];let today;
 H.group=Rig.gear((k,part)=>{
  bench(part);
  for(let i=0;i<3;i++){const p=part('shiftCal'+'ABC'[i],-2.7+i*3.45,TOP+.04,.3);p.box(['foam',{color:'#26323a'}],3.2,.1,2.3,0,.05,1,{r:.04});const c=p.at(-.72,.17,.72,[-PI/2,0,0]);c.group.scale.setScalar(.31);Rig.Measuring.caliper(c,{plain:true}).set(1.1);
   const l=live(640,480,(g,w,h,q)=>{g.fillStyle=PAPER;g.fillRect(0,0,w,h);g.fillStyle='#1a659a';g.fillRect(0,0,w,86);text(g,'CALIBRATION',w/2,46,56,'#fff',{a:'center',w:800});if(q.none){text(g,'(no label)',w/2,270,70,'#8a949b',{a:'center'});return}text(g,'TOOL',34,146,38,'#5a6a74');text(g,q.label||'',34,208,82,INK,{w:800});text(g,'NEXT DUE',34,304,38,'#5a6a74');text(g,q.due||'',34,368,82,INK,{w:800});text(g,'Practice label. J. A. Orcutt',w/2,h-24,28,'#5a6a74',{a:'center'})});
   const s=p.at(0,1.18,-.85,[-.12,0,0]);s.box('paper',2.7,2.05,.03,0,0,0,{r:.01});s.print(l.m,2.66,2,0,0,.018);p.box(['powder',{color:'#39444c'}],1.4,.16,.5,0,.08,-.85,{r:.03});labels.push(l);
   const t=live(420,130,(g,w,h,q)=>{g.fillStyle='#cfd6da';g.fillRect(0,0,w,h);text(g,q.sn||'',w/2,h/2+4,88,INK,{a:'center',w:800})});p.box('steel',1.4,.05,.44,0,.13,1.82,{r:.02});p.print(t.m,1.34,.41,0,.158,1.82,[-PI/2,0,0]);tags.push(t)}
  const d=part('shiftToday',.75,TOP+3.55,-1.7);d.box(['powder',{color:'#16323f'}],4.4,.95,.1,0,0,0,{r:.04});for(const x of [-1.8,1.8])d.box(['powder',{color:'#39444c'}],.12,3.6,.12,x,-1.75,-.08,{r:.02});today=live(1000,200,(g,w,h,q)=>{g.fillStyle='#16323f';g.fillRect(0,0,w,h);text(g,'TODAY  '+(q.v||''),w/2,h/2+4,100,'#fff',{a:'center',w:800})});d.print(today.m,4.3,.86,0,0,.055);
 },{scale:1});
 H.scene=()=>H;
 H.tools=(list,day)=>{list.forEach((q,i)=>{labels[i].set({label:q.label,due:q.due,none:!!q.none});tags[i].set({sn:q.sn})});today.set({v:day});Rig.current?.rig.shade()};
 return H};

Rig.Shift={BAY,
 /** A flat print w by h at x, y, z of the part's own space. draw(g,w,h) paints it. */
 face(o,w,h,x,y,z,px,draw){if(!o)return null;const l=live(px,Math.round(px*h/w),draw),m=new T.Mesh(new T.PlaneGeometry(w,h),l.m);m.position.set(x,y,z);m.userData.shell=true;o.add(m);return{mesh:m,paint:()=>l.set({})}}};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{shiftBoard:['Job board','The jobs of this shift.'],shiftCalA:['Caliper A','Compare its number with the label.'],shiftCalB:['Caliper B','Compare its number with the label.'],shiftCalC:['Caliper C','Compare its number with the label.'],shiftToday:['Calendar','What day it is.']});
})();
