/* Surface mount and rework, from telling the parts apart to a clean pad after hot air. The models are in rig/gear/surface-mount.js. The deeper pages, the follow-up questions and the sources are in extra/surface-mount.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ALL=[1,2,3,4,5,6,7,8];
const BOARD=look(1.3,2.35,.1,0,48,11.2),ROW=look(2.3,2.4,-.1,14,40,6.4);
const shade=()=>Rig.current?.rig.shade();

Rig.lesson({
 slug:'surface-mount',title:'Surface mount and rework',watch:'Watch the leads.',
 view:BOARD,
 reads:{off:['Stencil off by',()=>Math.abs(H.off),3,'in.',()=>Math.abs(H.off)<=.0021?'good':'warn'],jar:['Jar',()=>H.jarNow,0,'°F',()=>H.jarNow>=72?'good':'warn'],pins:['Leads soldered',()=>H.dragged,0,'of 4',()=>H.dragged>=4?'good':'warn'],tilt:['Board tilted',()=>H.tiltNow,0,'°',()=>H.tiltNow>=35&&H.tiltNow<=55?'good':'warn'],sec:['Hot air',()=>H.sec,0,'s',()=>H.sec>=23&&H.sec<=31?'good':'warn'],melted:['Leads melted',()=>H.melted,0,'of 8',()=>H.melted>=8?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear['surface-mount']();c.rig.add(H.group);H.scene('parts')},
 done:'You soldered a chip, judged it, and took one off without harming the board.',
 end:'<p>Know the part. Line it up. Turn pin 1 to its mark. Tack, check, then solder. Look at the heel. When you take a part off, let the solder melt and never pull.</p><p>Small parts reward slow hands. Practice on scrap boards under a microscope. <b>The pad you save is the board you save.</b></p>',
 stops:[
 {title:'Five parts, no holes',say:'<p>These parts sit <b>on</b> the board. There are no holes for their leads. This is called <b>surface mount</b>. The parts are small, and some of them carry no print at all.</p>',
  start:at('parts'),view:look(.6,2,.45,0,50,9.6),
  pick:{ask:'Tap the part that does not tell you its value or which way it goes.',want:'partC',hint:'Look for a number, a band, a stripe or a dot. Which part has none of them?',hints:{partR:'It has a number on top. Which part has no print?',partD:'The white band marks one end. Which part has no mark?',partT:'It has a stripe and two numbers. Which part has no print?',partU:'It has a dot and a name. Which part has no print?'},list:['partR','partC','partD','partT','partU']},
  async play(c){await c.fly(look(1.0,1.9,-.9,0,44,4.6));c.tell('Tan block, metal ends, no print. This is a chip capacitor.');await c.wait(2500);await c.fly(look(-1.0,1.9,-.9,0,44,4.6));c.tell('The resistor has its number on the black side. That side goes up.');await c.wait(2500);await c.fly(look(1.0,1.9,-.9,0,44,4.6));await c.wait(600)},
  why:'<p>The <b>chip capacitor</b> is plain. Two of them can look the same and have different values. So it stays in its labeled tape until you place it. If one gets loose, nobody can tell which one it is.</p><p>A band, a stripe or a dot shows <b>polarity</b>: the part works only one way around.</p>'},

 {title:'Let the paste get warm',say:'<p><b>Solder paste</b> is tiny balls of solder in sticky flux. This jar was in the refrigerator. The room is at 72 °F. Look at the drops of water on the cold jar.</p>',
  scene:{read:['jar']},start(){H.scene('jar',{jar:41});H.jarNow=41},view:look(1.35,2.75,.1,-4,16,8.4),
  slide:{ask:'Let the jar warm up until you may open it.',label:'Jar temperature',min:41,max:72,step:1,from:41,digits:0,unit:'°F',best:72,on:v=>{H.jarNow=v;H.jarTemp(v);H.dew.visible=v<66;shade()},goal:v=>v<72?(v<=41?'':'The jar is still colder than the room. Where would the water in the air go if you opened it now?'):true},
  async play(c){await c.fly(look(1.4,2.7,.1,-4,14,6.6));c.tell('Same temperature as the room, and dry. Now the lid may come off.');await c.wait(2600)},
  why:'<p>The jar stays <b>closed until it is as warm as the room</b>. If you open it cold, water from the air settles on the cold paste, the same way it wets a cold glass.</p><p>Check the date on the label too. Paste that is past its date, dry or lumpy goes to waste. Paste you took out never goes back into the jar.</p>'},

 {title:'Line up the stencil',say:'<p>A <b>stencil</b> is a thin metal sheet with a window for each pad. A <b>pad</b> is the metal spot where a lead goes. The blade pushes paste through the windows. This stencil sits too far to one side.</p>',
  scene:{read:['off']},start:at('ic',{stencil:true,off:.016}),view:BOARD,
  slide:{ask:'Move the stencil until you see a pad in every window.',label:'Stencil position',min:-.02,max:.02,step:.001,from:.016,digits:3,unit:'in.',best:0,on:v=>H.slideStencil(v),goal:v=>Math.abs(v)<=.0021?true:v===.016?'':v>0?'Green board shows in the windows. Which way must the sheet go?':'You went past the pads. Move it back a little.'},
  async play(c){c.tell('The blade goes across once, with even pressure.');const a=H.squeegee.position;await c.go(2200,t=>{a.z=-2.5+4.9*t;shade()});await c.wait(500);H.squeegee.visible=false;H.paste.visible=true;c.tell('Lift the stencil straight up.');await c.go(1200,t=>{H.stencil.position.y=.05+3*t;shade()});H.stencil.visible=false;H.stencil.position.y=.05;await c.fly(look(1.0,2.3,0,0,46,7.4));c.tell('Eight blocks of paste on eight pads.');await c.wait(2200)},
  why:'<p>Each window sits over its pad, so the paste lands <b>only on metal</b>. Paste between two pads can melt into a bridge. This trainer takes a stencil that is off by 0.002 inch or less.</p><p>If the print is smeared, do not fix it with a finger. Wash all of the paste off and print again. Then measure how thick the paste is, and write it down.</p>'},

 {title:'Place three chips',say:'<p>Three resistors sit in wet paste. Each one is 0.050 inch wide. The older NASA rule: a chip may hang over the side of its pad by <b>25 percent</b> of its width, and no more.</p>',
  scene:{read:[]},start:at('chips'),view:look(.85,2.2,.2,0,50,10.4),
  pick:{ask:'Tap the chip that you must move before the oven.',want:'chipThree',hint:'One quarter of 0.050 inch is 0.0125 inch. Compare each number with that.',hints:{chipOne:'0.004 inch is a small part of 0.050. Which one hangs over by more than a quarter?',chipTwo:'0.010 is one fifth of 0.050. Is one fifth more than a quarter?'},list:['chipOne','chipTwo','chipThree']},
  async play(c){await c.fly(look(3.35,2.2,.2,0,48,4.4));c.tell('0.021 of 0.050 inch. That is 42 percent.');await c.wait(2700)},
  why:'<p>R3 hangs over by 0.021 inch, and the limit is 0.0125. Move it now, while the paste is wet. Use tweezers and push it gently. Do not smear the paste.</p><p>Look at the board at <b>4 to 10 times</b> its size before it goes into the oven. A mistake is easy to fix now and hard to fix later.</p>'},

 {title:'Find pin 1',say:'<p>This chip is an <b>integrated circuit</b>, or IC. It has 8 leads that bend out and down like the wings of a gull. They have numbers. A dot on the body marks <b>pin 1</b>. A white dot on the board shows where pin 1 goes.</p>',
  start:at('ic',{ic:true}),view:look(1.35,2.4,0,0,56,10.4),
  turn:{ask:'Turn the chip until its dot is next to the white dot on the board.',part:'theIC',label:'Chip turned',axis:'y',turns:1,min:0,max:360,step:10,from:130,unit:'°',best:360,on(v){H.turnNow=v},goal:v=>v<=5||v>=355?true:Math.abs(v-180)<=10?'The leads fit the pads, but look at the dot. Which corner is it in?':Math.abs(v-130)<1?'':'Look at the dot on the chip and the dot on the board. Are they in the same corner?'},
  async play(c){H.scene('ic',{ic:true});await c.fly(look(.4,2.5,-1,0,58,5));c.tell('Dot next to dot. From here the numbers run down this side and up the other side.');await c.wait(3000)},
  why:'<p>Seen from the top, the numbers run <b>counterclockwise</b> from the mark: 1 to 4 down one side, then 5 to 8 up the other.</p><p>Turned halfway around, the chip fits on the pads just as well. Nothing stops you. But the power then goes to the wrong leads, and the chip can die at the first switch on.</p>'},

 {title:'Tack two corners',say:'<p>The chip lies on its pads with nothing to hold it. To <b>tack</b> is to solder one lead to keep the part in place. One tack lets the chip turn a little. The second tack stops that.</p>',
  start:at('ic',{ic:true}),view:look(1.35,2.4,0,0,52,10.4),
  order:{ask:'Tap pad 1, then tap the pad farthest away from it.',want:['land1','land5'],hint:'Think of a sheet of paper and two pins. Where does the second pin hold best?',hints:{land2:'That is next to pad 1. Which pad is farthest from it?',land3:'Same side as pad 1. Which corner is across the chip?',land4:'Same side as pad 1. Which corner is across the chip?',land6:'Close. Which pad sits right in the corner?',land7:'That is not in a corner. Which corner is across the chip?',land8:'That is straight across from pad 1. Which corner is farther away?'},
   on:n=>{const k=n===0||n==='land1'?0:4;H.joint[k].visible=true;shade()}},
  async play(c){H.scene('ic',{ic:true,pins:[1,5]});await c.fly(look(.2,2.4,-.9,16,40,4.6));c.tell('Pin 1 is tacked.');await c.wait(1700);await c.fly(look(2.9,2.4,1,14,40,4.6));c.tell('Pin 5, across the chip. Now it cannot turn.');await c.wait(2300)},
  why:'<p>Two corners across from each other, <b>pin 1 and pin 5</b>. After the first tack, look: is every lead on its pad? If not, melt the tack and move the chip. After the second tack that is much harder.</p><p>If a lead does not touch its pad, do not press it down with a metal tool. Bend it with a wooden stick before you solder.</p>'},

 {title:'Drag along the row',say:'<p>A thick line of <b>gel flux</b> lies on the leads. The iron has a wide tip that carries a drop of solder. You pull it slowly along the row. Hot solder likes metal and stays off the green coat, so each lead takes what it needs.</p>',
  scene:{read:['pins']},start(){H.scene('ic',{ic:true,pins:[1,5],gel:true,iron:true});H.dragTo(0);H.dragged=1},view:ROW,
  slide:{ask:'Drag the tip along all four leads.',label:'Along the row',min:0,max:100,step:4,from:0,digits:0,unit:'%',best:100,on:v=>{H.dragTo(v/100);H.dragged=H.joint.filter((g,i)=>i>3&&g.visible).length},goal:v=>v>=96?true:v<4?'':'Some leads are still bare. Keep the same slow speed to the end of the row.'},
  async play(c){H.drag.visible=false;H.gel.visible=false;await c.fly(look(2.75,2.35,-.1,24,30,4.8));c.tell('One slow pull. A small hollow curve at each lead.');await c.wait(2600)},
  why:'<p>The flux does most of the work. It keeps the metal clean while the solder moves, and it helps the solder let go of the space between the leads.</p><p>One slow pull is better than three quick ones. Then turn the board and do the other side.</p>'},

 {title:'Open a bridge',say:'<p>This time the tip carried too much solder. Pin 6 and pin 7 are joined. That is a <b>bridge</b>, and it is a short circuit.</p>',
  scene:{read:[]},start:at('ic',{ic:true,pins:ALL,bridge:true,tools:true,iron:true}),view:look(1.4,2.1,.8,0,48,11.6),
  order:{ask:'Tap three things in order: flux, clean the tip, touch the bridge.',want:['gelFlux','tipWool','dragIron'],hint:'Read the three jobs again. Which tool does the next one?',hints:{leadBridge:'That is the problem. What do you put on it first?',theIC:'The chip is fine. What do you put on the bridge first?'},
   on:n=>{if(n===0||n==='gelFlux'){H.gel.visible=true}else if(n===1||n==='tipWool')H.dragTip.tip('clean');shade()}},
  async play(c){H.gel.visible=true;await c.fly(look(2.9,2.4,0,18,34,5));c.tell('Fresh flux. A clean tip with no solder on it.');await c.wait(1500);const p=H.drag.position,a=p.clone();await c.go(1000,t=>{p.lerpVectors(a,Rig.V(2.75,.2,0),t);shade()});await c.wait(900);H.leadBridge.visible=false;c.tell('The clean tip takes the extra solder with it.');await c.go(1100,t=>{p.set(2.75+1.6*t,.2+1.2*t,0);shade()});H.drag.visible=false;H.gel.visible=false;shade();await c.wait(1900)},
  why:'<p><b>Flux, clean tip, touch.</b> Bare hot metal pulls the extra solder off the leads. If some stays, clean the tip and do it once more.</p><p>When the bridge is big, lay fine braid on it and put the iron on the braid. Keep the braid still. If you rub it, you can pull the pad off the board.</p>'},

 {title:'The chip that stood up',say:'<p>This chip should lie flat on two pads. In the oven it stood up on one end. People call that a <b>tombstone</b>. One end was liquid before the other one was.</p>',
  start:at('tomb',{stand:1,left:true}),view:look(.7,2.9,.1,0,26,9.4),
  pick:{ask:'Tap the end where the solder melted first.',want:'endLeft',hint:'Liquid solder pulls on the metal it touches. Which end pulled?',hints:{endRight:'The paste there never took hold of the chip. Which end is still held?',tombChip:'That is the chip. Which of the two pads pulled it up?'},list:['endLeft','endRight','tombChip']},
  async play(c){H.stand(0);H.meltEnd('l',false);H.meltEnd('r',false);await c.fly(look(.8,2.9,.1,-4,20,8));c.tell('Before the oven: flat, with paste under both ends.');await c.wait(1900);H.meltEnd('l',true);c.tell('The left end melts first and pulls down on its end.');await c.wait(1300);await c.go(1100,t=>H.stand(t));await c.wait(500);H.meltEnd('r',true);c.tell('The right end melts too late. The chip is already up.');await c.wait(2400)},
  why:'<p>The <b>left end</b> melted first. Liquid solder pulled on that end, and nothing held the other end down.</p><p>So look for what was different: more paste on one pad, one pad larger than the other, uneven heat, or a chip that was off center. If the same chip stands up on every board, the pads or the oven need a change.</p>'},

 {title:'Look at the heel',say:'<p>Four leads of the same chip. The bottom of a gull-wing lead is its foot. The back of the foot, below the bend, is the <b>heel</b>. The older NASA standard says that solder must make a hollow curve there.</p>',
  start:at('leads'),view:look(1.0,2.5,.1,20,34,10),
  pick:{ask:'Turn the board and tap the lead you would pass.',want:'leadC',hint:'Look for a foot in the middle of its pad, with solder at the heel, the sides and the toe.',hints:{leadA:'Look at the pad on both sides of the foot. Is the lead in the middle?',leadB:'There is solder at the toe. Look behind the foot. What is missing?',leadD:'Look under the foot. Does it touch the solder?'},list:['leadA','leadB','leadC','leadD']},
  async play(c){for(const [x,yaw,t] of [[-2.94,20,'A. More than a quarter of the lead hangs over the side.'],[-.98,52,'B. Solder at the toe, nothing at the heel.'],[2.94,48,'D. The foot is up in the air.']]){await c.fly(look(1.15+x-.3,2.35,.1,yaw,28,3.6));c.tell(t);await c.wait(2600)}await c.fly(look(1.85,2.35,.1,50,28,3.8));c.tell('C. Centered, with a hollow curve at the heel.');await c.wait(2400)},
  why:'<p>C passes. The foot is on its pad, you can see the shape of the lead, and there is a <b>heel fillet</b>. A <b>fillet</b> is the hollow curve of solder.</p><p>A lead with no heel fillet fails, even when the rest looks good. A joint with solder only at the toe looks good from above. That is why you never look from above only.</p>'},

 {title:'Tilt the board',say:'<p>Through the microscope you look straight down. From there each lead covers its own heel. The older NASA standard allows viewing aids that look in at an angle of <b>45 degrees</b>.</p>',
  scene:{read:['tilt']},start:at('ic',{ic:true,pins:ALL,tilt:0}),view:look(1.3,2.8,-.4,0,82,10),
  slide:{ask:'Tilt the board until you can see in under the leads.',label:'Tilt',min:0,max:70,step:5,from:0,digits:0,unit:'°',best:45,on:v=>H.tilt(v),goal:v=>v<35?(v<5?'':'You still see mostly the top of the leads. Can you see under the bend?'):v>55?'Now the board is almost on its edge. The first leads hide the others. Go back a little.':true},
  async play(c){await c.fly(look(2.35,3.6,-.9,0,80,4.6));c.tell('Now the curve at the heel shows.');await c.wait(2700)},
  why:c=>`<p>At ${H.tiltNow} degrees the light and your eye reach <b>under the bend</b>. This trainer takes 35 to 55 degrees. Then turn the board and look at the other side too.</p><p>How close do you go? For pads wider than 0.025 inch, 10 to 25 times. For narrower ones, up to 40 times. Under 0.015 inch, 25 to 45 times.</p>`},

 {title:'Before you take it off',say:'<p>The test says that this chip is bad. It has to come off the board. The hot air is ready, and you are in a hurry.</p>',
  scene:{read:[]},start:at('ic',{ic:true,pins:ALL}),view:look(1.35,2.4,0,0,48,10.6),
  ask:{q:'What do you do before you heat anything?',a:['Take it off fast, then write the report','Write down the fault and where pin 1 is','Pull a lead to see if it is loose'],c:1,why:['After it is off, the proof is gone. What would you write down then?','','That can tear the pad off. What do you need to know before the chip is gone?']},
  async play(c){await c.fly(look(.4,2.5,-1,0,56,5));c.tell('Board number, part U1, the fault, and pin 1 in this corner.');await c.wait(2700)},
  why:'<p><b>Write first, heat second.</b> The rule says that no joint is reworked until its fault is on paper. A photo or a small drawing of pin 1 goes with it, because the new chip has to sit the same way.</p><p>To <b>rework</b> is to bring the board back to what the drawing shows.</p>'},

 {title:'Hot air',say:'<p>All 8 joints must be liquid at the same time. Hot air can do that without touching them. But the neighbors, C2 and R4, get warm too. Their solder must stay solid. In this picture, orange shows liquid solder.</p>',
  scene:{read:['sec','melted']},start:at('ic',{ic:true,pins:ALL,air:true,sec:0}),view:look(1.5,3.0,0,0,36,11),
  slide:{ask:'Heat until the chip is ready to lift, then stop.',label:'Hot air',min:0,max:40,step:1,from:0,digits:0,unit:'s',best:26,on:v=>H.blow(v),goal:v=>v<23?(v<1?'':'Some joints are still solid. What happens to a pad if you lift the chip now?'):v>31?'C2 and R4 are turning orange. What happens to them now?':true},
  async play(c){H.pen.visible=true;c.tell('All 8 are liquid. The vacuum pen lifts the chip straight up. No pull.');await c.wait(1500);const g=H.ic.position;H.joint.forEach(j=>j.visible=false);H.old.forEach(j=>j.visible=true);await c.go(1300,t=>{g.y=.03+2.4*t;shade()});H.air.visible=H.wind.visible=false;await c.wait(700);H.ic.visible=false;await c.fly(look(1.0,2.3,0,0,48,7.4));c.tell('Eight whole pads. The neighbors did not move.');await c.wait(2300)},
  why:c=>`<p>You stopped at ${H.sec} seconds. All 8 joints were liquid, and C2 and R4 were still solid. Those seconds belong to <b>this training board</b>. A real board has its own written settings.</p><p>Keep the nozzle moving in a circle. Let the chip come up by itself with a light lift. If it does not come, it is not ready.</p>`},

 {title:'Look at the pads',say:'<p>A different board, and a different day. Somebody lifted this chip too early. One lead was still solid, and it took something with it.</p>',
  scene:{read:[]},start:at('ic',{old:true,torn:true}),view:look(1.4,2.3,0,0,42,10),
  pick:{ask:'Tap the pad that was damaged.',want:'land7',hint:'A pad has to lie flat on the board. Look at the right side from low down.',hints:{land1:'That one lies flat with old solder on it. Which one does not lie flat?',land2:'That one lies flat. Which one does not?',land3:'That one lies flat. Which one does not?',land4:'That one lies flat. Which one does not?',land5:'That one lies flat. Look higher up on this side.',land6:'That one lies flat. Look at its neighbors.',land8:'That one lies flat. Look at its neighbor.'},list:['land1','land2','land3','land4','land5','land6','land7','land8']},
  async play(c){await c.fly(look(2.9,2.4,-.4,-20,16,3.8));c.tell('Pad 7 is up in the air. The glue under it let go.');await c.wait(2900)},
  why:'<p><b>Pad 7</b> came off the board. Stop there. Do not press it down and solder over it. To put a pad back is a <b>repair</b>, and at NASA a review board has to approve it before anyone starts.</p><p>On good pads you go on. Flux, fine braid, about <b>600 °F</b>, and hold the braid still. Then clean the pads and start again with fresh paste.</p>'}
 ]});
})();
