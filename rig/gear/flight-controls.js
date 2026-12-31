/* The rigging bay: a small airplane on jacks, a clear-skin aileron trainer whose wheel, cables, bellcranks, rods and ailerons really move together, cable samples, a pulley run, turnbuckles, a tensiometer with its rigging chart, push rods with witness holes, three kinds of tabs, a balance stand and a record page. For the lesson "Rig the controls".
   Rig.Gear['flight-controls']() gives back {group, scene(name,how), rig({...}), plane({...}), tension(turns), tabs(deg), weight(lb)}. Load rig/gear/kit.js first.

     plane    the airplane on three jacks, with a spirit level on two pegs. boards: two inclinometers on the wing. Flaps left and right move alone
     trainer  the aileron system. aileron: degrees, left one up. crossed: the two drive cables change sides. jam: something lies in the right wing. prot: a protractor on the left aileron
     ends     three cable ends, cut square     worn   a cable over a pulley, and a cloth
     threads  three turnbuckles     tens   turnbuckle, tensiometer, chart     rods   three push rods     tabs   three elevators with tabs
     balance  an aileron on a balance stand     paper  a page of the airplane log
   Designed by Jarret A. Orcutt, instructional designer. */
(function(){
'use strict';
const T=THREE,Rig=window.Rig,PI=Math.PI,RAD=PI/180,{form,V,mix,clamp}=Rig,G=Rig.Gear||(Rig.Gear={}),{text,live,smooth,skinOf,bench,stations,TOP}=Rig.Kit;
/** Numbers of this training airplane. The real ones stand in its maintenance manual and its type certificate data sheet. */
const F={travel:20,room:60,lb:60,aft:4.8,arm:4,root:3,tip:1,level:36};
/** The rigging chart of this trainer: pounds at a temperature, for three cables. */
const LINE={a:t=>60+.4*(t-60),b:t=>35+.25*(t-60),c:t=>85+.5*(t-60)};
Rig.Controls={F,LINE};
const alu=['aluminum',{color:'#c3c9cd',rough:.4}],grey=['powder',{color:'#7b8890'}],steel=['steel',{color:'#c3cbd1',rough:.24}],dark=['steel',{color:'#56606a',rough:.42}],bronze=['brass',{color:'#c9a04e',rough:.3}],panel=['powder',{color:'#22333f'}],frame=['aluminum',{color:'#aab3b9',rough:.4}],white=['gloss',{color:'#eef0ec'}],red=['gloss',{color:'#c8352b'}],blue=['gloss',{color:'#2f6d92'}],yel=['powder',{color:'#d9a521'}],phen=['plastic',{color:'#8a5a34'}],hole=['paint',{color:'#080b0d'}],mark=['paint',{color:'#ffd21f'}];
const shade=()=>Rig.current?.rig.shade(),X90=[0,-PI/2,0],Y=V(0,1,0);
const keep=p=>{p.group.userData.keep=true;return p};
const label=(k,words,w,h,x,y,z,o={})=>k.print(Rig.print(Math.round(w*300),Math.round(h*300),(g,W,Hh)=>{g.fillStyle=o.bg||'#f4f1e6';g.fillRect(0,0,W,Hh);const l=[].concat(words),s=Hh/(l.length+.3);l.forEach((t,i)=>text(g,t,W/2,s*(i+.65),s*(o.k||.68),o.c||'#16212b',{a:'center',w:800}))}),w,h,x,y,z,o.rot);
const tag=(s,t,x,y,z=.2,r=.24)=>{s.cyl(white,r,.04,x,y,z,{axis:'z',seg:36});s.print(Rig.print(160,160,(g,w,h)=>{g.fillStyle='#eef0ec';g.fillRect(0,0,w,h);text(g,t,w/2,h/2+6,118,'#16212b',{a:'center',w:800})}),r*1.4,r*1.4,x,y,z+.025)};
/** A steel cable with strands that can be seen. */
const rope=(k,pts,r=.09,bend=.3)=>{const S=form.route(pts,bend),P=[];let run=0;for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i],L=a.p.distanceTo(b.p),n=Math.max(1,Math.ceil(L/.09));for(let j=i>1?1:0;j<=n;j++){const f=j/n;P.push({p:a.p.clone().lerp(b.p,f),t:a.t.clone().lerp(b.t,f).normalize(),d:run+L*f})}run+=L}
 const Z=V(0,0,1);for(let q=0;q<6;q++){const l=P.map(s=>{const n=s.t.clone().cross(Z).normalize(),f=q*PI/3+s.d*4.2/(r/.09);return s.p.clone().addScaledVector(n,Math.cos(f)*r*.62).addScaledVector(Z,Math.sin(f)*r*.62)});const st=l.map((p,i)=>({p,t:(l[i+1]||p).clone().sub(l[i-1]||p).normalize(),d:P[i].d}));k.add(form.tube(st,r*.42,{seg:5}),steel)}};
/** Two points, one straight thing between them. The part is a stick of length 1 along y. */
const stretch=(o,a,b)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(Y,d.normalize());o.scale.set(1,L,1)};

G['flight-controls']=()=>{
 const S={},H={S,st:{},tens:30,lbs:0},out=Rig.gear((k,part)=>{
  bench(part).group.userData.keep=true;const station=stations(part,S);
  const rack=(s,w,h,y0=0)=>{const p=s.part('fctRack');p.box(panel,w,h,.12,0,y0+h/2,-.75,{r:.03});for(const y of [y0+.05,y0+h-.05])p.box(frame,w+.2,.14,.2,0,y,-.72,{r:.03});for(const x of [-1,1]){p.box(frame,.14,h,.2,x*(w/2+.02),y0+h/2,-.72,{r:.03});p.box(frame,.4,.12,2,x*w*.36,.06,-.6,{r:.04})}return p};

  { /* ---------- the airplane on jacks ---------- */
   const s=station('planeSet',.3,0,0),a=keep(s.part('fctPlane',0,2.55,0));H.air=a.group;
   const Q=[[-2.75,.3,.32,-.03],[-2.3,.46,.46,-.03],[-1.5,.56,.55,-.03],[-1.05,.6,.62,.03],[-.6,.62,.8,.14],[.5,.6,.76,.12],[1.3,.44,.5,.04],[2.4,.24,.3,.06],[3.45,.07,.17,.12]],at=(i,f)=>[1,2,3].map(q=>mix(Q[i][q],Q[i+1][q],f));
   const hull=(u,v,g=0)=>{const x=u*(Q.length-1),i=Math.min(Q.length-2,Math.floor(x)),f=x-i,[w,h,c]=at(i,f),t=v*2*PI,sq=q=>Math.sign(q)*Math.pow(Math.abs(q),.72);return[(w+g)*sq(Math.sin(t)),c+(h+g)*sq(Math.cos(t)),mix(Q[i][0],Q[i+1][0],f)]};
   a.add(skinOf(48,40,(u,v)=>hull(u,v)),['gloss',{color:'#eef0ec',side:T.DoubleSide}]);
   a.add(skinOf(48,40,(u,v)=>hull(u,v,.006),(u,v)=>{const b=Math.abs(v-.5)*2;return b<.46&&b>.36&&u>.05}),['gloss',{color:'#2f6d92',side:T.DoubleSide}]);
   a.add(skinOf(96,80,(u,v)=>hull(u,v,.008),(u,v)=>{const b=v<.5?v*2:2-v*2;return b>.17&&b<.44&&((u>.42&&u<.52)||(u>.53&&u<.62))||(u>.395&&u<.415&&b<.3)}),['smoked',{color:'#1b2a33',clear:.9,side:T.DoubleSide}]);
   a.lathe(red,[[0,.42],[.12,.32,.1],[.24,0,.05],[0,0]],0,-.03,-2.75,{rot:[-PI/2,0,0],seg:36});a.add(form.propeller(1.02,.12,2,{chord:.34}),dark,0,-.03,-2.9,[-PI/2,.5,0]);
   const foil=[[-.75,0,.05],[-.62,.1,.1],[-.25,.14,.3],[.34,.07],[.34,-.05],[-.3,-.06,.3],[-.65,-.05,.05]],wedge=(L,h)=>[[0,h],[L,.012],[L,-.012],[0,-h]];
   for(const q of [-1,1]){const w=a.at(0,.86,-.15,[0,0,q*2*RAD]);w.plate(white,foil,4.3,q*2.45,0,0,{rot:X90,bevel:.02});w.lathe(white,[[0,.16],[.1,.1,.06],[.13,0],[0,0]],q*4.6,.02,-.15,{rot:[0,0,-q*PI/2],seg:20});w.box(red,.1,.12,.7,q*4.58,.03,-.2,{r:.04});
    const fl=keep(w.part('fctFlap'+(q<0?'L':'R'),q*1.55,.01,.36));fl.plate(blue,wedge(.42,.055),1.75,0,0,0,{rot:X90,bevel:.008});H['flap'+(q<0?'L':'R')]=fl.group;const ai=w.part('fctPAil'+(q<0?'L':'R'),q*3.5,.01,.36);ai.plate(red,wedge(.36,.055),2.0,0,0,0,{rot:X90,bevel:.008});
    const t=a.part('fctWing'+(q<0?'L':'R'));t.tube(white,[[q*.55,-.35,-.25],[q*2.3,.88,-.3]],.05,{seg:12});
    a.plate(white,[[-.4,0,.05],[.3,.05,.05],[.3,-.05],[-.4,-.03]],1.35,q*.75,.16,3.0,{rot:X90,bevel:.015});a.plate(blue,wedge(.3,.05),1.3,q*.75,.16,3.31,{rot:X90,bevel:.008});
    a.tube(alu,[[q*.35,-.45,-.1],[q*1.05,-1.15,-.05]],.06,{seg:10});a.cyl('rubber',.27,.2,q*1.12,-1.2,-.05,{axis:'x',seg:36,bevel:.07});a.cyl(alu,.12,.22,q*1.12,-1.2,-.05,{axis:'x',seg:24})}
   a.plate(white,[[-.75,.2],[.02,1.45,.12],[.42,1.45,.05],[.42,.2]],.09,0,.02,2.95,{rot:X90,bevel:.02});a.plate(red,[[0,0],[0,1.2],[.26,1.2,.06],[.36,0,.04]],.07,0,.22,3.39,{rot:X90,bevel:.015});
   a.tube(alu,[[0,-.4,-1.9],[0,-1.2,-2.05]],.05,{seg:10});a.cyl('rubber',.22,.17,0,-1.22,-2.05,{axis:'x',seg:32,bevel:.06});
   // the spirit level on its two pegs
   const l=a.part('fctLevel',-.78,-.02,1.0);for(const z of [-.7,.7])l.cyl(dark,.05,.5,.12,-.19,z,{axis:'x',seg:16});l.box(['gloss',{color:'#e2b521'}],.16,.34,1.95,0,.03,0,{r:.03});l.box(hole,.02,.2,.96,-.075,.05,0,{r:.005});l.cyl(['glass',{color:'#b8f03a',clear:.75,glow:'#5c8a00'}],.085,.9,-.06,.05,0,{axis:'z',seg:24});for(const z of [-.13,.13])l.ring(hole,.088,.009,-.06,.05,z,{axis:'z',seg:24});const b=keep(l.part('fctBubble',-.1,.075,0));b.ball(['gloss',{color:'#ffffff'}],.1,0,0,0,{seg:20});b.group.children[0].scale.set(.7,.55,1);H.bub=b.group;
   // two boards with inclinometers
   const bo=keep(a.part('fctBoards'));H.boards=bo.group;for(const [x,v] of [[-1.15,F.root],[-4.1,F.tip]]){const q=bo.at(x,.86-x*-0+Math.abs(x)*.035,-.3);q.box(['wood',{axis:'z'}],.12,.12,1.35,0,.3,0,{r:.02});for(const z of [-.4,.42])q.box(alu,.1,.16,.06,0,.18,z,{r:.01});q.box(['powder',{color:'#1b2024'}],.24,.5,.95,0,.6,0,{r:.05});q.print(Rig.print(360,170,(g,w,h)=>{g.fillStyle='#d8f0c8';g.fillRect(0,0,w,h);text(g,v.toFixed(1)+'°',w/2,h/2+8,130,'#10200c',{a:'center',w:800})}),.82,.38,-.125,.6,0,[0,-PI/2,0])}
   // lift
   const ar=(n,x,L)=>{const p=keep(s.part(n,x,3.7,0));p.cyl(['gloss',{color:'#1f7fd0'}],.09,L,0,L/2,0,{seg:20});p.cyl(['gloss',{color:'#1f7fd0'}],.24,.42,0,L+.2,0,{r2:.01,seg:28});return p.group};H.arL=ar('fctLiftL',-2.6,1.3);H.arR=ar('fctLiftR',2.6,.45);
   // jacks
   const j=keep(s.part('fctJacks'));H.jacks=j.group;for(const x of [-2,2]){for(let i=0;i<3;i++){const f=i*2*PI/3+.5;j.tube(yel,[[x+Math.sin(f)*.6,0,-.2+Math.cos(f)*.6],[x,2.0,-.2]],.055,{seg:10})}j.cyl(yel,.13,1.5,x,1.5,-.2,{seg:24});j.cyl('chrome',.08,1.3,x,2.65,-.2,{seg:20});j.ball(steel,.1,x,3.3,-.2,{seg:16})}
   const tj=keep(s.part('fctTailJack',0,0,2.7));for(let i=0;i<3;i++){const f=i*2*PI/3+.5;tj.tube(yel,[[Math.sin(f)*.55,0,Math.cos(f)*.55],[0,1.3,0]],.055,{seg:10})}tj.cyl(yel,.14,1.0,0,1.0,0,{seg:24});tj.cyl(yel,.03,.7,.35,.75,0,{axis:'x',seg:12});const tp=keep(tj.part('fctTailPost'));tp.cyl('chrome',.085,1.6,0,-.8,0,{seg:20});tp.box(dark,.36,.08,.3,0,0,0,{r:.02});H.tail=tp.group;H.tailJack=tj.group;
  }

  { /* ---------- the aileron trainer ---------- */
   const s=station('trainerSet',.2,0,0),f=s.part('fctFrame'),yw=1.45,yc=1.4;
   f.tube(frame,[[0,.95,-1.55],[.98,.95,-1.55],[.98,3.15,-1.55],[-.98,3.15,-1.55],[-.98,.95,-1.55],[0,.95,-1.55]],.05,{bend:.35,seg:10});f.tube(frame,[[-.98,1.75,1.0],[-.98,.95,1.0],[.98,.95,1.0],[.98,1.75,1.0]],.05,{bend:.25,seg:10});for(const x of [-.98,.98]){f.tube(frame,[[x,1.25,-1.55],[x,1.25,1.0]],.04,{seg:8});f.tube(frame,[[x,2.8,-1.55],[x,2.8,-.7],[x,1.75,1.0]],.04,{bend:.3,seg:8})}
   for(const x of [-.8,.8])for(const z of [-1.4,.85]){f.box(grey,.12,.95,.12,x,.48,z,{r:.03});f.box(grey,.4,.06,.4,x,.03,z,{r:.02})}f.box(['powder',{color:'#8fa0aa'}],1.8,1.0,.07,0,2.6,-.78,{r:.05});for(const [x,y] of [[-.55,2.75],[.55,2.75],[-.55,2.35],[.55,2.35]]){f.cyl(dark,.17,.05,x,y,-.73,{axis:'z',seg:32});f.cyl(white,.13,.02,x,y,-.7,{axis:'z',seg:32});f.box(hole,.02,.11,.01,x,y+.04,-.685,{r:.002})}
   label(f,'AILERON TRAINER H5-70',1.6,.17,0,2.2,-.735,{bg:'#8fa0aa',c:'#16212b',k:.66});
   const rib=[[-1.3,0,.08],[-1.12,.17,.2],[-.65,.3,.4],[-.1,.29,.3],[.72,.14],[.72,-.14],[-.2,-.2,.3],[-.9,-.18,.3],[-1.2,-.1,.1]];
   for(const q of [-1,1]){const w=s.part('fctStruct'+(q<0?'L':'R'));for(const x of [1.04,2.4,4.45])w.plate(alu,rib,.05,q*x,yw,0,{rot:X90,bevel:.008,holes:[[-.5,-.05,.1],[.3,-.05,.1],[-.1,.06,.12],[-.85,.02,.09]]});w.box(alu,3.45,.4,.05,q*2.74,yw+.04,-.72,{r:.01});w.box(alu,2.7,.24,.05,q*2.37,yw,.62,{r:.01});w.box(alu,.47,.24,.05,q*4.22,yw,.62,{r:.01});
    const g=s.part('fctSkin'+(q<0?'L':'R'));g.plate(['lens',{clear:.03,envMapIntensity:.12}],rib,3.42,q*2.74,yw,0,{rot:X90,bevel:.004});g.group.userData.skin=true;
    for(const x of [2.4])for(const z of [-.5,.3]){const p=s.part('fctFair'+(q<0?'L':'R')+(z>0?'2':''));p.sleeve(phen,.13,.16,.07,q*x,yc,z,{axis:'x',seg:28})}
    const pu=s.part('fctPul'+(q<0?'L':'R'));pu.lathe(phen,[[.05,.05],[.17,.05,.01],[.17,.03],[.135,.0],[.17,-.03],[.17,-.05,.01],[.05,-.05]],q*.31,1.56,-.5,{axis:'z',seg:36});pu.cyl(steel,.05,.16,q*.31,1.56,-.5,{axis:'z',seg:16});pu.box(alu,.3,.07,.03,q*.46,1.62,-.58,{r:.01});pu.box(alu,.05,.5,.05,q*.62,1.4,-.58,{r:.01});
    const c=keep(s.part('fctCrank'+(q<0?'L':'R'),q*3.4,yc,-.1));c.plate(['powder',{color:'#e08a1e'}],[[-.07,-.46,.05],[.07,-.46,.05],[.09,-.09,.05],...(q<0?[[.09,.09,.05]]:[[.46,-.07,.05],[.46,.07,.05],[.09,.09,.05]]),[.07,.46,.05],[-.07,.46,.05],[-.09,.09,.05],...(q<0?[[-.46,.07,.05],[-.46,-.07,.05]]:[]),[-.09,-.09,.05]],.06,0,0,0,{rot:[-PI/2,0,0],bevel:.012});c.cyl(steel,.09,.16,0,0,0,{seg:20});for(const [x,z] of [[0,-.4],[0,.4],[q*.4,0]])c.cyl(steel,.045,.14,x,0,z,{seg:12});H['crank'+(q<0?'L':'R')]=c.group;
    const pv=s.part('fctBracket'+(q<0?'L':'R'));pv.box(alu,.3,.05,.3,q*3.4,yc-.13,-.1,{r:.01});pv.box(alu,.1,.05,1.3,q*3.4,yc-.16,-.05,{r:.01});
    const ai=keep(s.part('fctAil'+(q<0?'L':'R'),0,yw,.82));ai.plate(red,[[0,.13,.05],[1.0,.018],[1.0,-.018],[0,-.13,.05]],1.75,q*3.45,0,0,{rot:X90,bevel:.012});ai.box(alu,.06,.46,.14,q*3.8,-.22,0,{r:.02});ai.cyl(steel,.04,.14,q*3.8,-.4,0,{axis:'x',seg:12});for(const x of [2.75,3.4,4.15])ai.cyl(steel,.05,.16,q*x,0,-.02,{axis:'x',seg:14});H['ail'+(q<0?'L':'R')]=ai.group}
   // stops of the left bellcrank
   {const p=keep(s.part('fctStop'));H.stop=p.group;p.cyl(bronze,.05,.36,0,0,.18,{axis:'z',seg:20});p.cyl(bronze,.1,.07,0,0,.3,{axis:'z',seg:6});for(let i=0;i<7;i++)p.ring(bronze,.052,.008,0,0,.05+i*.035,{axis:'z',thin:4,seg:18});const q=s.part('fctStopF');q.cyl(bronze,.05,.3,-3.62,yc,-.385,{axis:'z',seg:20});q.cyl(bronze,.1,.06,-3.62,yc,-.5,{axis:'z',seg:6});q.box(alu,.2,.22,.06,-3.62,yc,-.56,{r:.02});q.box(alu,.2,.06,.16,-3.62,yc,-.64,{r:.01});q.box(alu,.24,.24,.06,-3.62,yc,.42,{r:.02});q.box(alu,.24,.06,.2,-3.62,yc-.09,.52,{r:.01})}
   // wheel, shaft, drum
   {const w=keep(s.part('fctWheel',0,2.6,-.5));H.wheel=w.group;w.tube(['rubber',{color:'#1d2226'}],[[-.52,.34,.62],[-.6,-.08,.62],[-.34,-.2,.62],[.34,-.2,.62],[.6,-.08,.62],[.52,.34,.62]],.065,{bend:.16,seg:14});w.box(['plastic',{color:'#1d2226'}],.42,.3,.12,0,-.14,.62,{r:.05});w.box(mark,.05,.2,.02,0,-.12,.69,{r:.005});w.cyl('chrome',.055,.75,0,0,.24,{axis:'z',seg:20});w.cyl(alu,.15,.16,0,0,0,{axis:'z',seg:32});w.box(steel,.07,.42,.05,0,.22,-.14,{r:.02});
    const c=s.part('fctStopW');for(const q of [-1,1]){const a=(90+q*62)*RAD;c.box(alu,.1,.16,.12,Math.cos(a)*.38,2.6+Math.sin(a)*.38,-.66,{r:.02,rot:[0,0,a+PI/2]});}}
   const wire=(n,r=.035)=>{const p=keep(s.part(n));p.cyl(steel,r,1,0,0,0,{seg:8,bevel:0});return p.group};
   H.cab={dl:wire('fctDrumL'),dr:wire('fctDrumR'),l:wire('fctCabL'),l2:wire('fctCabL'),r:wire('fctCabR'),r2:wire('fctCabR'),b1:wire('fctBal'),b2:wire('fctBal')};H.rodL=wire('fctRodL',.055);H.rodR=wire('fctRodR',.055);
   for(const q of [-1,1])s.part(q<0?'fctCabL':'fctCabR').tube(steel,[[q*.15,1.56,-.5],[q*.15,1.4,-.5],[q*.31,1.4,-.5]],.035,{bend:.16,seg:8});
   const tb=n=>{const p=keep(s.part(n));p.lathe(bronze,[[0,.24],[.05,.24,.01],[.075,.1,.03],[.075,-.1,.03],[.05,-.24,.01],[0,-.24]],0,0,0,{rot:[0,0,PI/2],seg:20});p.cyl(steel,.045,.7,0,0,0,{axis:'x',seg:12});return p.group};H.tbL=tb('fctTbL');H.tbR=tb('fctTbR');H.tbB=tb('fctTbB');
   H.beads=[];for(let i=0;i<8;i++){const b=keep(s.part('fctMark'));b.cyl(mark,.052,.1,0,0,0,{axis:i<2?'y':'x',seg:12});H.beads.push(b.group)}
   // the protractor: the dial turns with the aileron, the arrow hangs plumb
   {const p=keep(s.part('fctProt',-4.42,yw,1.27));H.prot=p.group;p.cyl(dark,.86,.07,0,0,0,{axis:'x',seg:72,bevel:.02});p.ring('chrome',.84,.03,-.03,0,0,{axis:'x',seg:72});p.box(dark,.2,.12,.6,.08,.06,-.1,{r:.02});p.print(Rig.print(900,900,(g,w,h)=>{const c=w/2;g.fillStyle='#10171c';g.fillRect(0,0,w,h);g.fillStyle='#fbfaf4';g.beginPath();g.arc(c,c,c*.985,0,7);g.fill();for(let v=-50;v<=50;v++){const f=(-90+v)*RAD,big=v%10===0,mid=v%5===0;g.strokeStyle='#16212b';g.lineWidth=big?7:mid?5:2.5;g.beginPath();g.moveTo(c+Math.cos(f)*c*.96,c+Math.sin(f)*c*.96);g.lineTo(c+Math.cos(f)*c*(big?.84:mid?.87:.9),c+Math.sin(f)*c*(big?.84:mid?.87:.9));g.stroke();if(v%20===0)text(g,String(Math.abs(v)),c+Math.cos(f)*c*.7,c+Math.sin(f)*c*.7,84,'#16212b',{a:'center',w:800})}text(g,'UP',c*1.5,c*1.2,92,'#2f6d92',{a:'center',w:800});text(g,'DOWN',c*.44,c*1.2,92,'#2f6d92',{a:'center',w:800});text(g,'degrees',c,c*1.66,70,'#5b6871',{a:'center'})}),1.6,1.6,-.04,0,0,[0,-PI/2,0]);
    const n=keep(p.part('fctNeedle'));H.needle=n.group;n.add(new T.ConeGeometry(.04,.3,16),red,-.075,.52,0);n.cyl(red,.018,.6,-.075,.1,0,{seg:8});n.cyl(dark,.07,.06,-.075,0,0,{axis:'x',seg:20});n.cyl(steel,.1,.05,-.075,-.2,0,{axis:'x',seg:24})}
   // what should not be there
   {const p=keep(s.part('fctThing',3.98,yc,-.245,[0,.06,.03]));H.thing=p.group;p.cyl('chrome',.035,.5,-.12,0,0,{axis:'x',seg:14});p.box('chrome',.07,.02,.075,-.37,0,0,{r:.004});p.cyl(['plastic',{color:'#e2b521'}],.085,.32,.26,0,0,{axis:'x',seg:6,bevel:.04})}
   {const p=s.part('fctCardT',-1.9,.62,1.5,[-.25,0,0]);H.cardT=keep(p).group;p.box(['paper'],2.3,1.05,.04,0,0,0,{r:.01});p.print(Rig.print(800,350,(g,w,h)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);text(g,'AILERON TRAVEL',w/2,60,66,'#16212b',{a:'center',w:800});text(g,'UP 20°    DOWN 20°',w/2,165,78,'#16212b',{a:'center',w:800});text(g,'each ± 1°',w/2,250,66,'#16212b',{a:'center'});text(g,'Trainer H5-70   Designed by J. A. Orcutt',w/2,318,34,'#5b6871',{a:'center'})}),2.2,.96,0,0,.022)}
  }

  { /* ---------- cable ends ---------- */
   const s=station('endsSet',.3,0,.3),mk=(n,t,x,kind)=>{const p=s.part(n,x,2.0,0),L=1.7,R=.62,ends=[],st=['steel',{color:'#c9d0d5',rough:.3}],line=(f,r,seg=5,m=st)=>{const q=[];for(let i=0;i<=22;i++){const z=.9-L*i/22;q.push(V(...f(z)))}const S=q.map((c,i)=>({p:c,t:(q[i+1]||c).clone().sub(q[i-1]||c).normalize(),d:i*.08}));p.add(form.tube(S,r,{seg}),m)};
    if(kind===1){const r=R/5;for(const [N,rr] of [[1,0],[6,2*r],[12,3.9*r]])for(let i=0;i<N;i++){const a=i/N*2*PI;if(N>6)line(z=>{const f=a+z*.35;return[Math.cos(f)*rr,Math.sin(f)*rr,z]},r*.97,8);ends.push([Math.cos(a+.9*.35)*rr,Math.sin(a+.9*.35)*rr,r*.95])}}
    else{const sr=R/3,wr=kind===7?sr/3:sr/5,rings=kind===7?[[1,0],[6,2*wr]]:[[1,0],[6,2*wr],[12,3.9*wr]];for(let q=0;q<7;q++){const a=q/6*2*PI,D=q===6?0:2*sr;for(const [N,rr] of rings)for(let i=0;i<N;i++){const b=i/N*2*PI,fn=z=>{const f=a+z*.8,g=b-z*1.6;return[Math.cos(f)*D+Math.cos(g)*rr,Math.sin(f)*D+Math.sin(g)*rr,z]},outer=N===rings.at(-1)[0];if(outer&&q<6)line(fn,wr*.97,5);const e=fn(.9);ends.push([e[0],e[1],wr*.93])}}}
    const by=new T.CylinderGeometry(1,1,.05,14).rotateX(PI/2);p.many(['steel',{color:'#eef2f4',rough:.35}],by,ends.map(e=>[e[0],e[1],.93,0,0,0,e[2],e[2],1]));p.cyl(hole,R*.93,.03,0,0,.88,{axis:'z',seg:40});
    p.plate(blue,[[-.8,-1.96,.05],[.8,-1.96,.05],[.72,.1,.1],[-.72,.1,.1]],.42,0,0,-.35,{bevel:.03,holes:[[0,-.0,.0001]]});p.sleeve(blue,.8,.42,.16,0,0,-.35,{axis:'z',seg:48});p.box(blue,1.9,.12,1.1,0,-1.92,-.2,{r:.03});tag(p,t,0,-1.25,-.1,.3)};
   mk('fctEndA','A',-2.35,7);mk('fctEndB','B',0,1);mk('fctEndC','C',2.35,19);
  }

  { /* ---------- a cable over a pulley ---------- */
   const s=station('wornSet',.4,0,0);rack(s,7.4,4.3);
   const cx=1.75,cy=2.55,r=.62;const w=s.part('fctRun');rope(w,[[-1.95,cy+r+.02,0],[cx+r+.02,cy+r+.02,0],[cx+r+.02,.75,0]],.085,r+.02);
   {const p=s.part('fctBigPul',cx,cy,0);p.lathe(phen,[[.12,.14],[.74,.14,.02],[.72,.1],[r-.07,.0],[.72,-.1],[.74,-.14,.02],[.12,-.14]],0,0,0,{axis:'z',seg:64});p.cyl(steel,.2,.34,0,0,0,{axis:'z',seg:28});p.cyl(dark,.13,.44,0,0,0,{axis:'z',seg:6});p.plate(alu,[[-.3,-.3,.12],[.3,-.3,.12],[.3,.3,.12],[-.3,.3,.12]],.06,0,0,-.3,{bevel:.01});p.box(alu,.34,.34,.5,0,0,-.5,{r:.03});p.box(alu,.09,.09,.62,.68,.69,-.36,{r:.02});p.box(alu,.09,.5,.05,.68,.5,-.62,{r:.02})}
   {const p=s.part('fctBuckW',-2.45,cy+r+.02,0);p.lathe(bronze,[[0,.42],[.09,.42,.02],[.13,.18,.05],[.13,-.18,.05],[.09,-.42,.02],[0,-.42]],0,0,0,{rot:[0,0,PI/2],seg:28});p.cyl(steel,.075,1.05,0,0,0,{axis:'x',seg:16});p.box(alu,.2,.4,.7,-.62,0,-.3,{r:.03});p.box(alu,.24,.5,.1,-.62,0,-.64,{r:.02})}
   {const p=s.part('fctEndW',cx+r+.02,.6,0);p.cyl(steel,.085,.3,0,0,0,{seg:16});p.box(alu,.26,.2,.7,0,-.18,-.3,{r:.03});p.box(alu,.4,.3,.08,0,-.18,-.66,{r:.02})}
   const br=keep(s.part('fctBroken'));H.broken=br.group;for(let i=0;i<7;i++){const f=(52+i*3)*RAD,q=r+.1;br.wire(['steel',{color:'#f2f5f7',rough:.2}],[[cx+Math.cos(f)*q,cy+Math.sin(f)*q,.03+.03*(i%3)],[cx+Math.cos(f+.03)*(q+.1),cy+Math.sin(f+.03)*(q+.1),.07+.03*(i%2)],[cx+Math.cos(f+.1)*(q+.2+.03*(i%3)),cy+Math.sin(f+.1)*(q+.2+.03*(i%3)),.12+.05*(i%3)]],.012,{seg:5})}
   const cl=keep(s.part('fctCloth',-.7,1.55,1.0));H.cloth=cl.group;const cg=skinOf(26,18,(u,v)=>{const x=(u-.5)*1.05,z=(v-.5)*.9;return[x,.3-.75*x*x-.55*z*z+.05*Math.sin(u*13)*Math.cos(v*9)+.03*Math.sin(v*17),z*.75]});cl.add(cg,['cloth',{color:'#5b8fc0',side:T.DoubleSide}]);
  }

  /** A turnbuckle along x. L and R: threads that show on each side. */
  const buckle=(p,L,R)=>{const m=bronze,pi=.12;p.lathe(m,[[0,1.1],[.17,1.1,.02],[.19,.95,.03],[.2,.5,.1],[.25,.25,.1],[.25,-.25,.1],[.2,-.5,.1],[.19,-.95,.03],[.17,-1.1,.02],[0,-1.1]],0,0,0,{rot:[0,0,-PI/2],seg:36});p.cyl(hole,.07,.52,0,0,0,{axis:'z',seg:20,bevel:.003});p.ring(m,.185,.018,-.88,0,0,{axis:'x',seg:32});p.ring(m,.185,.018,-.8,0,0,{axis:'x',seg:32});return pi};
  /** The threaded end of a cable, from the barrel outward. e: -1 left, 1 right. n threads show. */
  const term=(p,n,e,pi=.12)=>{p.cyl(steel,.115,1.2+n*pi,e*((1.2+n*pi)/2-1.2),0,0,{axis:'x',seg:20});for(let i=0;i<Math.round(n)+6;i++)p.ring(steel,.118,.022,e*(n*pi-.05-i*pi),0,0,{axis:'x',thin:6,seg:22});p.cyl(steel,.15,.12,e*(n*pi+.08),0,0,{axis:'x',seg:20,bevel:.03});p.cyl(steel,.14,.9,e*(n*pi+.55),0,0,{axis:'x',seg:24,bevel:.05});p.box(hole,.05,.05,.29,e*(n*pi+.24),0,0,{r:.005})};
  { /* ---------- three turnbuckles ---------- */
   const s=station('threadsSet',.4,0,0);rack(s,7.6,4.4);
   [['A',5,5,3.55],['B',2,2,2.2],['C',0,7,.85]].forEach(([t,a,b,y])=>{const p=s.part('fctTb'+t+'x',.25,y,0);buckle(p);const l=p.at(-1.1,0,0),r=p.at(1.1,0,0);term(l,a,-1);term(r,b,1);const xl=-1.1-a*.12-1.0,xr=1.1+b*.12+1.0;rope(p,[[xl,0,0],[-3.4,0,0]],.08);rope(p,[[xr,0,0],[3.4,0,0]],.08);for(const x of [-3.4,3.4]){p.box(alu,.16,.36,.6,x,0,-.35,{r:.03})}tag(p,t,-3.1,.42,-.55,.26)});
  }

  { /* ---------- tension ---------- */
   const s=station('tensSet',.3,0,0),y=1.5,p0=s.part('fctPosts');for(const x of [-3.7,3.7]){p0.box(grey,.4,2.0,.6,x,1.0,0,{r:.05});p0.box(grey,.9,.12,1.4,x,.06,0,{r:.04})}
   const b=keep(s.part('fctBarrel',-1.75,y,0));H.barrel=b.group;buckle(b);b.box(mark,.3,.03,.05,.45,.2,0,{r:.005});const l=keep(s.part('fctTermL',-2.85,y,0)),r=keep(s.part('fctTermR',-.65,y,0));term(l,5,-1);term(r,5,1);rope(l,[[-1.5,0,0],[-2.3,0,0]],.08);rope(r,[[1.5,0,0],[5.3,0,0]],.08);H.termL=l.group;H.termR=r.group;
   // the tensiometer: two anvils under the cable, a riser between them, a dial
   const t=s.part('fctMeter',2.0,y,0);t.box(['powder',{color:'#2b4c63'}],1.9,.34,.34,0,-.42,.02,{r:.06});for(const x of [-.78,.78]){t.box(dark,.2,.62,.12,x,-.1,-.2,{r:.03});t.cyl(steel,.1,.42,x,.16,.0,{axis:'z',seg:24})}t.box(steel,.16,.34,.3,0,-.2,0,{r:.04});t.cyl(['powder',{color:'#2b4c63'}],.86,.26,0,-.55,.3,{axis:'z',seg:64,bevel:.05});t.ring('chrome',.82,.045,0,-.55,.43,{axis:'z',seg:64});t.box(['rubber'],.36,.9,.3,1.12,-.8,.05,{r:.1,rot:[0,0,-.35]});
   H.dial=live(700,700,(g,w,h,q)=>{const c=w/2,A=v=>(-225+270*clamp(v/120,0,1))*RAD;g.fillStyle='#fbfaf4';g.beginPath();g.arc(c,c,c,0,7);g.fill();for(let v=0;v<=120;v+=5){const f=A(v),big=v%20===0,mid=v%10===0;g.strokeStyle='#16212b';g.lineWidth=big?9:5;g.beginPath();g.moveTo(c+Math.cos(f)*c*.95,c+Math.sin(f)*c*.95);g.lineTo(c+Math.cos(f)*c*(big?.8:mid?.84:.88),c+Math.sin(f)*c*(big?.8:mid?.84:.88));g.stroke();if(big)text(g,String(v),c+Math.cos(f)*c*.62,c+Math.sin(f)*c*.62,78,'#16212b',{a:'center',w:800})}text(g,'LB',c,c*1.4,84,'#33444f',{a:'center',w:800});text(g,'1/8 in.',c,c*1.68,56,'#33444f',{a:'center'});const f=A(q.v||0);g.strokeStyle='#c8352b';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(c-Math.cos(f)*c*.15,c-Math.sin(f)*c*.15);g.lineTo(c+Math.cos(f)*c*.78,c+Math.sin(f)*c*.78);g.stroke();g.fillStyle='#33444f';g.beginPath();g.arc(c,c,c*.08,0,7);g.fill()});t.print(H.dial.m,1.52,1.52,0,-.55,.45);
   // the chart
   const c=s.part('fctChart',.1,3.95,-1.3);c.box(frame,6.3,3.5,.1,0,0,0,{r:.04});for(const x of [-2.6,2.6])c.box(frame,.14,2.5,.14,x,-2.7,-.1,{r:.03});
   H.chart=live(1240,680,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);const Xx=t=>150+(t/120)*(w-420),Yy=v=>560-(v/120)*450;text(g,'CABLE RIGGING CHART, TRAINER H5-70',w/2,44,42,'#16212b',{a:'center',w:800});for(let t=0;t<=120;t+=10){g.strokeStyle=t%20?'#d6dbd8':'#9aa5ab';g.lineWidth=t%20?2:3;g.beginPath();g.moveTo(Xx(t),Yy(0));g.lineTo(Xx(t),Yy(120));g.stroke();if(t%20===0)text(g,String(t),Xx(t),598,56,'#16212b',{a:'center',w:800})}for(let v=0;v<=120;v+=10){g.strokeStyle=v%20?'#d6dbd8':'#9aa5ab';g.lineWidth=v%20?2:3;g.beginPath();g.moveTo(Xx(0),Yy(v));g.lineTo(Xx(120),Yy(v));g.stroke();if(v%20===0)text(g,String(v),136,Yy(v),54,'#16212b',{a:'right',w:800})}
    for(const [n,k2,col] of [['5/32 in.','c','#2f6d92'],['1/8 in.','a','#c2410c'],['3/32 in.','b','#4b7a3a']]){g.strokeStyle=col;g.lineWidth=9;g.beginPath();g.moveTo(Xx(0),Yy(LINE[k2](0)));g.lineTo(Xx(120),Yy(LINE[k2](120)));g.stroke();text(g,n,Xx(120)+18,Yy(LINE[k2](120)),50,col,{w:800})}
    if(q.show){g.setLineDash([16,12]);g.strokeStyle='#16212b';g.lineWidth=7;g.beginPath();g.moveTo(Xx(60),Yy(0));g.lineTo(Xx(60),Yy(60));g.lineTo(Xx(0),Yy(60));g.stroke();g.setLineDash([])}
    text(g,'Cable and airplane temperature, °F',Xx(60),640,40,'#33444f',{a:'center'});g.save();g.translate(40,335);g.rotate(-PI/2);text(g,'Pounds',0,0,44,'#33444f',{a:'center'});g.restore();text(g,'Designed by J. A. Orcutt',w-24,640,26,'#5b6871',{a:'right'})});c.print(H.chart.m,6.1,3.345,0,0,.055);
   {const q=s.part('fctTherm',-1.7,.0,1.1);q.box(['plastic',{color:'#e6e9ea'}],1.35,.8,.3,0,.42,0,{r:.08,rot:[-.15,0,0]});q.print(Rig.print(390,220,(g,w,h)=>{g.fillStyle='#cfe3c4';g.fillRect(0,0,w,h);text(g,F.room+' °F',w/2,96,112,'#10200c',{a:'center',w:800});text(g,'AT THE CABLE',w/2,184,42,'#10200c',{a:'center',w:800})}),1.12,.63,0,.45,.155,[-.15,0,0])}
  }

  { /* ---------- push rods ---------- */
   const s=station('rodsSet',.4,0,0);rack(s,7.6,4.5);
   [['A',1.25,3.6,0],['B',.35,2.25,1],['C',.62,.9,1]].forEach(([t,e,y,ok])=>{const p=s.part('fctPush'+t,-.35,y,0),tube=['aluminum',{color:'#cdd3d6',rough:.36}];p.lathe(tube,[[0,3.0],[.4,3.0],[.4,.9,.15],[.27,.55,.15],[.27,-.6,.02],[.14,-.6]],0,0,0,{rot:[0,0,PI/2],seg:44});
    const h=.02;p.cyl(steel,.1,.02,h,0,.262,{axis:'z',seg:28});p.print(Rig.print(200,200,(g,w,hh)=>{g.fillStyle='#8f9aa1';g.fillRect(0,0,w,hh);g.beginPath();g.arc(100,100,88,0,7);g.fillStyle=ok?'#59656d':'#050708';g.fill();if(ok){g.save();g.clip();for(let i=-1;i<8;i++){g.strokeStyle='#eef2f4';g.lineWidth=13;g.beginPath();g.moveTo(8+i*30,0);g.lineTo(22+i*30,200);g.stroke()}g.restore()}g.strokeStyle='#33404a';g.lineWidth=8;g.beginPath();g.arc(100,100,88,0,7);g.stroke()}),.26,.26,h,0,.29);
    const x=.6;p.cyl(steel,.15,e+.1,x+e/2,0,0,{axis:'x',seg:24});for(let i=0;i<e/.075-1;i++)p.ring(steel,.152,.018,x+.05+i*.075,0,0,{axis:'x',thin:5,seg:24});p.cyl(bronze,.27,.15,x+.1,0,0,{axis:'x',seg:6,bevel:.03});
    const bx=x+e+.42;p.sleeve(['steel',{color:'#aab4bb',rough:.3}],.42,.3,.14,bx,0,0,{axis:'z',seg:44});p.sleeve(bronze,.285,.26,.05,bx,0,0,{axis:'z',seg:36});p.ball('chrome',.24,bx,0,0,{seg:28});p.cyl(hole,.1,.5,bx,0,0,{axis:'z',seg:20});p.box(steel,.3,.32,.24,x+e+.02,0,0,{r:.08});
    for(const q of [-2.5,-1.0])p.box(alu,.12,.3,.62,q,-.3,-.42,{r:.03});tag(p,t,-2.85,.62,-.55,.26)});
   const w=keep(s.part('fctProbe',-.33,3.6,0));H.probe=w.group;w.wire(['steel',{color:'#ffd257',rough:.3}],[[0,0,-.1],[0,0,.7],[.12,-.1,1.1],[.5,-.3,1.35]],.022,{seg:8});
  }

  { /* ---------- tabs ---------- */
   const s=station('tabsSet',.4,0,0);rack(s,7.6,4.9);H.tab={};
   [['A',3.55,.6],['B',2.15,0],['C',.75,-.8]].forEach(([t,y,f])=>{const p=s.part('fctTab'+t,-.75,y,0),pts=[[-2.0,0,.1],[-1.6,.2,.25],[-.7,.26,.3],[0,.2],[0,-.2],[-.7,-.26,.3],[-1.6,-.2,.25]];p.plate(white,pts,1.1,-.12,0,0,{bevel:.02});p.box(alu,.3,.2,.4,-1.1,-.1,-.6,{r:.03});
    const e=keep(p.part('fctElev'+t));e.plate(blue,[[-.02,.19,.08],[1.75,.075],[1.75,-.075],[-.02,-.19,.08]],1.1,0,0,0,{bevel:.015});e.cyl(steel,.07,1.2,0,0,0,{axis:'z',seg:20});const q=keep(e.part('fctFlip'+t,1.8,0,0));q.plate(red,[[-.02,.07,.03],[.85,.014],[.85,-.014],[-.02,-.07,.03]],1.1,0,0,0,{bevel:.008});q.cyl(steel,.05,1.2,0,0,0,{axis:'z',seg:16});H.tab[t]=[e.group,q.group,f];
    tag(p,t,-2.5,.05,-.55,.28)});
  }

  { /* ---------- the balance stand ---------- */
   const s=station('balanceSet',.2,0,0),p=s.part('fctStand');p.box(grey,2.2,.14,2.9,0,.07,0,{r:.04});for(const z of [-1.15,1.15]){p.plate(grey,[[-.45,.1],[.45,.1],[.14,2.25,.08],[-.14,2.25,.08]],.12,0,0,z,{bevel:.02});p.sleeve(steel,.17,.16,.07,0,2.3,z,{axis:'z',seg:32})}for(const [x,z] of [[-.9,1.25],[.9,1.25]])p.cyl(steel,.08,.12,x,.17,z,{seg:20});
   const a=keep(s.part('fctSurf',0,2.3,0));H.surf=a.group;a.plate(red,[[-.42,0,.14],[-.25,.2,.16],[.2,.25,.3],[2.75,.025],[2.75,-.025],[.2,-.2,.3],[-.25,-.17,.12]],2.0,0,0,0,{bevel:.02});a.cyl(steel,.075,2.5,0,0,0,{axis:'z',seg:20});a.box(alu,1.6,.09,.12,-1.0,.02,0,{r:.02});
   const w=keep(a.part('fctLead',-1.6,.02,0));H.lead=w.group;w.cyl(['lead'],.36,.5,0,0,0,{axis:'z',seg:40,bevel:.04});
   const d=a.part('fctClino',1.05,.2,.35,[0,0,-.085]);d.box(['powder',{color:'#1b2024'}],1.25,.62,.34,0,.31,0,{r:.06});H.angle=live(520,240,(g,W,h,q)=>{g.fillStyle='#cfe3c4';g.fillRect(0,0,W,h);const v=q.v||0;text(g,Math.abs(v).toFixed(1)+'°',W/2,h*.42,140,'#10200c',{a:'center',w:800});text(g,Math.abs(v)<.05?'LEVEL':v>0?'BACK EDGE LOW':'BACK EDGE HIGH',W/2,h*.84,46,'#10200c',{a:'center',w:800})});d.print(H.angle.m,1.12,.52,0,.32,.175);
   const g=s.part('fctScale',3.25,0,-.2);g.box(frame,.16,3.7,.16,0,1.85,0,{r:.03});g.box(grey,.8,.12,1.1,0,.06,0,{r:.03});g.box(mark,.5,.035,.05,-.2,2.3,.1,{r:.005});
   const c=s.part('fctCardB',-2.55,.62,1.35,[-.3,0,0]);c.box(['paper'],2.5,1.15,.04,0,0,0,{r:.01});c.print(Rig.print(860,385,(q,W,h)=>{q.fillStyle='#fdfcf4';q.fillRect(0,0,W,h);text(q,'AILERON BALANCE LIMIT',W/2,56,58,'#16212b',{a:'center',w:800});text(q,'Back edge level',W/2,142,62,'#16212b',{a:'center',w:700});text(q,'to 2.5° high',W/2,218,62,'#16212b',{a:'center',w:700});text(q,'Never low',W/2,290,62,'#c8352b',{a:'center',w:800});text(q,'Training part H5-72   J. A. Orcutt',W/2,352,34,'#5b6871',{a:'center'})}),2.4,1.07,0,0,.022);
  }

  { /* ---------- the page ---------- */
   const s=station('paperSet',.7,0,0),p=s.part('fctLog',0,2.55,0,[-.2,0,0]);p.box(['cloth',{color:'#1f3550'}],6.6,4.9,.12,0,0,-.08,{r:.05});p.box(['paper'],6.35,4.65,.06,0,0,0,{r:.02});for(const x of [-2.2,2.2])s.box(dark,.14,2.6,.12,x,1.2,-.75,{r:.03,rot:[.25,0,0]});s.cyl(['plastic',{color:'#1b3f8f'}],.06,1.5,3.6,.08,1.6,{seg:20,rot:[PI/2,0,.9]});
   H.page=live(1270,930,(g,w,h,q)=>{g.fillStyle='#fdfcf4';g.fillRect(0,0,w,h);const c='#16212b',ink='#1b3f8f';text(g,'AIRPLANE LOG   Training airplane H5-2',40,54,44,c,{w:800});g.strokeStyle='#7f8c95';g.lineWidth=3;for(const v of [96,176,640,760,880]){g.beginPath();g.moveTo(30,v);g.lineTo(w-30,v);g.stroke()}text(g,'Date',40,136,34,'#5b6871');text(g,'12-31-2026',150,137,44,ink);text(g,'Hours',600,136,34,'#5b6871');text(g,'2,310.6',740,137,44,ink);text(g,'Work done',40,212,34,'#5b6871');
    if(q.full)['New left aileron cable, maker’s part number on the tag.','Tension 60 lb at 60 °F, tensiometer 4 in calibration.','Travel 20° up, 20° down, both ailerons.','Wheel right: right aileron up, left one down. Checked twice.','Turnbuckles safetied. Tools counted. All as in the','maintenance manual, aileron rigging. Second look: R. S'].forEach((t,i)=>text(g,t,56,275+i*62,42,'#1f7a43',{w:700}));else text(g,'Worked on ailerons.',56,300,60,ink,{w:700});
    text(g,'Signature',40,700,34,'#5b6871');g.strokeStyle=ink;g.lineWidth=5;g.beginPath();for(let i=0;i<=60;i++){const X=250+i*6,Yy=702+Math.sin(i*.9)*18*Math.exp(-i/50)+Math.sin(i*.37)*9;i?g.lineTo(X,Yy):g.moveTo(X,Yy)}g.stroke();text(g,'Certificate',40,820,34,'#5b6871');text(g,'0000000   Mechanic, A&P   (sample)',250,821,44,ink);text(g,'Practice page. Designed by J. A. Orcutt',w-40,908,26,'#5b6871',{a:'right',w:600})});p.print(H.page.m,6.2,4.54,0,0,.034);
  }
 },{scale:1});
 H.group=out;
 out.traverse(o=>{if(o.userData.skin)o.traverse(m=>{if(m.isMesh){m.userData.ghost=true;m.raycast=()=>{};m.castShadow=false}})});
 H.ailL.attach(H.prot);
 /** The aileron trainer. aileron: degrees, left one up. */
 H.rig=q=>{const s=Object.assign(H.st,q),a=s.aileron*RAD,m=.4*Math.sin(a),c=.4*Math.cos(a),y=1.4;H.crankL.rotation.y=H.crankR.rotation.y=a;H.ailL.rotation.x=-a;H.ailR.rotation.x=a;H.needle.rotation.x=a;H.wheel.rotation.z=(s.crossed?-1:1)*(2.667*a+(s.extra||0)*RAD);
  const C=H.cab,z=-.5,k=s.crossed?1:-1;stretch(C.dl,[-.15,2.6,z-(s.crossed?.05:0)],[k*.15,1.56,z-(s.crossed?.02:0)]);stretch(C.dr,[.15,2.6,z+(s.crossed?.05:0)],[-k*.15,1.56,z+(s.crossed?.02:0)]);
  const fl=[-3.4-m,y,-.1-c],fr=[3.4-m,y,-.1-c],bl=[-3.4+m,y,-.1+c],br=[3.4+m,y,-.1+c];H.tbL.position.set(-1.75-m,y,z);H.tbR.position.set(1.75-m,y,z);H.tbB.position.set(m,y,.3);
  stretch(C.l,[-.31,y,z],[-1.5-m,y,z]);stretch(C.l2,[-2.0-m,y,z],fl);stretch(C.r,[.31,y,z],[1.5-m,y,z]);stretch(C.r2,[2.0-m,y,z],fr);stretch(C.b1,[-.25+m,y,.3],bl);stretch(C.b2,[.25+m,y,.3],br);
  const pl=[-3.4-c,y,-.1+m],pr=[3.4+c,y,-.1-m];stretch(H.rodL,pl,[-3.8,1.45-.4*Math.cos(a),.82+m]);stretch(H.rodR,pr,[3.8,1.45-.4*Math.cos(a),.82-m]);
  const u=s.crossed?0:1;[[-.15,2.1-m,z],[.15,2.1+m,z],[-1.1-m,y,z],[1.1-m,y,z],[-2.85-m,y,z],[2.85-m,y,z],[-1.4+m,y,.3],[1.4+m,y,.3]].forEach((p,i)=>{H.beads[i].position.set(...p);H.beads[i].visible=i>1||!!u});
  H.stop.position.set(-3.62,y,-.1+.22*Math.sin(s.lim*RAD)+.055);H.thing.visible=!!s.jam;H.prot.visible=!!s.prot;H.cardT.visible=!!s.card;shade()};
 /** The airplane. tail: height of the tail jack in inches. flapL, flapR, roll in degrees. */
 H.plane=q=>{const s=Object.assign(H.st,q),t=(F.level-s.tail)*.9*RAD;H.air.rotation.set(t,0,-(s.roll||0)*RAD);H.bub.position.z=-clamp(t/RAD*.085,-.36,.36);H.tail.position.y=2.55-Math.sin(t)*2.7-.2*Math.cos(t);H.flapL.rotation.x=s.flapL*RAD;H.flapR.rotation.x=s.flapR*RAD;H.boards.visible=!!s.boards;H.arL.visible=H.arR.visible=!!s.lift;H.jacks.visible=H.tailJack.visible=!s.fly;shade()};
 /** Turns of the barrel make tension. */
 H.tension=v=>{H.tens=30+10*v;H.termL.position.x=-2.85+.12*v;H.termR.position.x=-.65-.12*v;H.dial.set({v:H.tens});shade()};
 H.tabs=e=>{for(const t in H.tab){const [a,b,f]=H.tab[t];a.rotation.z=e*RAD;b.rotation.z=e*f*1.4*RAD}shade()};
 /** Pounds of lead in front of the hinge. */
 H.weight=w=>{H.lbs=w;const d=clamp((F.aft-F.arm*w)*6,-14,14);H.surf.rotation.z=-d*RAD;H.angle.set({v:Math.round(d*10)/10});const k=Math.cbrt(Math.max(.03,w)/1.6);H.lead.scale.set(k,k,k);shade()};
 H.attach=rig=>{H.rigger=rig;rig.world.attach(H.cloth)};
 H.clothHome=[-1.05,TOP+.04+1.35,1.0];H.spots=()=>({pull:[.4+2.2,TOP+.04+3.02,.05],mid:[.4-.55,TOP+.04+3.19,.05],barrel:[.4-2.45,TOP+.04+3.19,.05]});
 /** Puts everything into a known state. */
 H.scene=(name,o={})=>{S.only(name);H.cloth.visible=name==='worn';H.cloth.position.set(...H.clothHome);H.cloth.rotation.set(0,0,0);H.broken.visible=!!o.broken;H.probe.visible=!!o.probe;H.page.set({full:!!o.full});H.chart.set({show:!!o.show});
  H.st={aileron:0,crossed:false,lim:F.travel,jam:false,prot:false,card:false,extra:0,tail:F.level,roll:0,flapL:0,flapR:0,boards:false,lift:false,fly:false,...o};H.rig({});H.plane({});H.tension(o.turns??0);H.barrel.rotation.x=0;H.tabs(o.e??0);H.weight(o.w??0);shade()};
 return H};
Object.assign(Rig.PARTS||(Rig.PARTS={}),{fctRack:['Rack','It holds the parts.'],fctPlane:['Training airplane','It stands on three jacks.'],fctLevel:['Spirit level','It lies on two pegs of the fuselage.'],fctBubble:['Bubble','It moves to the higher end.'],fctBoards:['Inclinometers','They show the angle of the wing.'],fctJacks:['Main jacks','They carry the airplane.'],fctTailJack:['Tail jack','Its height can change.'],fctTailPost:['Tail jack','Its height can change.'],fctWingL:['Left wing','The left wing strut and wing.'],fctWingR:['Right wing','The right wing strut and wing.'],fctFlapL:['Left flap','On the back edge of the left wing.'],fctFlapR:['Right flap','On the back edge of the right wing.'],fctPAilL:['Left aileron',''],fctPAilR:['Right aileron',''],fctLiftL:['Lift',''],fctLiftR:['Lift',''],
 fctFrame:['Frame','The trainer.'],fctStructL:['Left wing','Ribs and spars.'],fctStructR:['Right wing','Ribs and spars.'],fctSkinL:['Clear skin',''],fctSkinR:['Clear skin',''],fctFairL:['Fairlead','A ring that guides the cable.'],fctFairR:['Fairlead','A ring that guides the cable.'],fctFairL2:['Fairlead','A ring that guides the cable.'],fctFairR2:['Fairlead','A ring that guides the cable.'],fctPulL:['Left pulley','It turns the cable into the wing.'],fctPulR:['Right pulley','It turns the cable into the wing.'],fctCrankL:['Left bellcrank','A lever with three arms.'],fctCrankR:['Right bellcrank','A lever with three arms.'],fctBracketL:['Bracket','It holds the bellcrank.'],fctBracketR:['Bracket','It holds the bellcrank.'],fctAilL:['Left aileron','On the left wing.'],fctAilR:['Right aileron','On the right wing.'],fctRodL:['Left push rod','A stiff rod.'],fctRodR:['Right push rod','A stiff rod.'],fctStop:['Stop bolt','The bellcrank runs against it.'],fctStopF:['Stop bolt','For the other direction.'],fctWheel:['Control wheel','The pilot turns it.'],fctStopW:['Stops at the wheel','Two small blocks.'],fctDrumL:['Cable','From the wheel.'],fctDrumR:['Cable','From the wheel.'],fctCabL:['Left cable',''],fctCabR:['Right cable',''],fctBal:['Balance cable','From one bellcrank to the other.'],fctTbL:['Left turnbuckle',''],fctTbR:['Right turnbuckle',''],fctTbB:['Turnbuckle','Of the balance cable.'],fctMark:['Paint mark','It shows how the cable moves.'],fctProt:['Protractor','It sits on the aileron. The arrow hangs plumb.'],fctNeedle:['Arrow','A weight keeps it upright.'],fctThing:['Something yellow','Look closely.'],fctCardT:['Travel card','For this trainer.'],
 fctEndA:['Cable A','Cut square.'],fctEndB:['Cable B','Cut square.'],fctEndC:['Cable C','Cut square.'],fctRun:['Control cable','A few years old.'],fctBigPul:['Pulley','It changes the direction of the cable.'],fctBuckW:['Turnbuckle',''],fctEndW:['Cable end',''],fctBroken:['Broken wires',''],fctCloth:['Cloth','Clean and dry.'],
 fctTbAx:['Turnbuckle A',''],fctTbBx:['Turnbuckle B',''],fctTbCx:['Turnbuckle C',''],fctPosts:['Posts',''],fctBarrel:['Barrel','Turn it, and both ends move.'],fctTermL:['Cable end','Left-hand thread.'],fctTermR:['Cable end','Right-hand thread.'],fctMeter:['Tensiometer','It pushes the cable aside and measures the force.'],fctChart:['Rigging chart','For this trainer.'],fctTherm:['Thermometer','It hangs beside the cable.'],
 fctPushA:['Push rod A',''],fctPushB:['Push rod B',''],fctPushC:['Push rod C',''],fctProbe:['Thin wire',''],fctTabA:['Elevator A',''],fctTabB:['Elevator B',''],fctTabC:['Elevator C',''],fctElevA:['Elevator A',''],fctElevB:['Elevator B',''],fctElevC:['Elevator C',''],fctFlipA:['Tab A',''],fctFlipB:['Tab B',''],fctFlipC:['Tab C',''],
 fctStand:['Balance stand','Level, with bearings that turn freely.'],fctSurf:['Aileron','Off the airplane, with new paint.'],fctLead:['Lead weight','In front of the hinge.'],fctClino:['Inclinometer','It shows the angle.'],fctScale:['Post','The mark is as high as the hinge.'],fctCardB:['Balance card','For this training part.'],fctLog:['Airplane log','A practice page.']});
})();
