/* Thermal inspection: from what the camera measures to a finding that holds up. The models and the worked-out pictures are in rig/gear/thermal.js. The deeper pages, the follow-up questions and the sources are in extra/thermal.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.Thermal.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),shade=()=>Rig.current?.rig.shade(),site=look(.75,3.55,-.3,-9,17,13.6);

Rig.lesson({
 slug:'thermal',title:'Thermal inspection',watch:'Watch the screen.',
 view:site,
 reads:{em:['Dial',()=>H.em,2,'',''],barF:['Camera reads',()=>H.barF,0,'°F',()=>Math.abs(H.barF-F.plate)<=1.5?'good':'bad'],probe:['Touch probe',()=>F.plate,0,'°F',''],
  ft:['Height above the panels',()=>H.ft,0,'ft',''],pixel:['One pixel',()=>H.pixel,2,'in.',()=>H.pixel<=F.pixel?'good':'bad'],spot:['Hot cell reads',()=>H.spotF,0,'°F',''],
  deg:['Angle to the glass',()=>H.deg,0,'°',()=>H.deg>=60?'good':'bad'],cell:['Good cell reads',()=>H.spotF,0,'°F',()=>H.deg>=60?'good':'bad'],real:['Real cell',()=>H.trueT,0,'°F',''],
  watts:['Sun on the panels',()=>H.watts,0,'W/m²',()=>H.watts>=F.sun?'good':'bad'],over:['Hot cell over a good one',()=>H.over,0,'°F',''],span:['Span',()=>H.span,0,'°F',()=>H.span>=F.span[0]&&H.span<=F.span[1]?'good':'bad'],
  gap:['Wet minus dry',()=>H.gap,1,'°F',()=>H.gap>=F.diff?'good':'bad']},
 build(c){H=c.data.H=Rig.Gear.thermal();c.rig.add(H.group);H.attach(c.rig);H.scene('site',{compare:true})},
 done:'You measured heat, sorted out the false spots and wrote a finding that holds up.',
 end:'<p>A thermal picture is full of traps. Shiny metal, mirrored sun, a camera too far away, a scale too wide. You dealt with each of them. Then you compared like with like, took a normal photo, and came back at night for the roof.</p><p>The camera finds a <b>difference</b>. People find the cause. A pilot who knows where that line runs is a pilot that clients call again.</p>',
 stops:[
 {title:'What does the camera see?',say:'<p>Here is a piece of a flat roof, cut open. Water got into one of the boards. It is a cold night. The drone hangs above with a <b>thermal camera</b>. It does not measure light. It measures the heat rays that a thing sends out.</p>',
  start:at('block'),view:look(1.15,2.5,-.1,-8,18,11.8),
  pick:{ask:'Tap the layer that the camera measures.',want:'thrMembrane',hint:'Stand where the drone is. What do you see first?',hints:{thrWetBoard:'The water is there. But what lies between it and the camera?',thrBoard:'What covers this board when the roof is whole?',thrDeck:'That is at the very bottom. What is on top?'},list:['thrMembrane','thrBoard','thrWetBoard','thrDeck']},
  async play(c){await c.fly(look(3.1,3.2,-.5,-9,4,7.6));c.tell('The surface is 5 °F warmer over the wet board.');await c.wait(2600)},
  why:'<p>The camera sees <b>only the surface</b>. It cannot look into a roof, a wall or a box.</p><p>But the wet board lets more heat through than the dry one. So the surface above it is a little warmer. You see the <b>effect</b> of the water, never the water.</p>'},

 {title:'Shiny metal lies',say:'<p>One metal plate, one temperature. Both touch probes say 140 °F. The left half is polished. The right half is painted black. Now look at the screen. The camera gives 76 on one half and 139 on the other.</p>',
  start(){H.scene('plate');H.showSpots()},view:look(1.25,2.3,0,-7,20,11.4),
  pick:{ask:'Tap the half that fools the camera.',want:'thrShiny',hint:'Compare the screen with the two probes.',hints:{thrPainted:'The camera says 139 here, and the probe says 140. Is that a lie?'},list:['thrShiny','thrPainted']},
  async play(c){await c.fly(look(3.1,3.1,-.6,-9,4,7.6));c.tell('The bright metal looks cold. It mirrors the room.');await c.wait(2600)},
  why:'<p>A polished surface sends out very little heat of its own. It acts like a <b>mirror</b> and shows the heat of the room, 72 °F. Paint sends out almost all of its heat.</p><p>How well a surface sends out heat is its <b>emissivity</b>. It goes from 0 to 1. Paint is about 0.94. Polished aluminum is about 0.05. So never trust a number from bare, shiny metal.</p>'},

 {title:'Set the emissivity',say:'<p>This copper bar is old and dark. The touch probes say 140 °F. The dial tells the camera how well the surface sends out heat. It stands at 0.50, and the camera reads far too high.</p>',
  scene:{read:['em','barF','probe']},start:at('plate',{bar:.5}),view:look(1.3,2.1,.3,-5,26,12.2),
  turn:{ask:'Turn the dial until the camera agrees with the probe.',part:'thrDial',label:'Emissivity',axis:'y',turns:.8,min:.5,max:1,step:.01,from:.5,unit:'',digits:2,best:.78,tag:[-70,-50],on:v=>H.dialTo(v),goal:v=>H.barF>F.plate+1.5?'The camera still reads too high. Keep turning the same way.':H.barF<F.plate-1.5?'Now it reads too low. Where did it pass 140?':true},
  async play(c){await c.fly(look(3.1,2.9,-.4,-8,8,8.4));c.tell('At 0.78 the camera and the probe agree.');await c.wait(2500)},
  why:'<p>With <b>0.78</b> both say 140. That is also what the camera maker’s table gives for copper with a heavy dark skin.</p><p>In the field you stick a piece of <b>electrical tape</b> on a safe, dead part and let it warm up. Tape has a known emissivity, about 0.96. Then you turn the dial until the metal beside it reads the same.</p>'},

 {title:'How close is close enough?',say:'<p>Now to the roof. One solar cell on these panels has a problem. A cell is only 6.3 inches wide. A guide for solar inspections wants <b>5 pixels</b> across each cell. So one pixel may cover 1.26 inches or less.</p>',
  scene:{read:['ft','pixel','spot']},start:at('site',{high:65}),view:look(.75,3.75,-.3,-9,13,14.6),
  slide:{ask:'Set the greatest height that still gives 5 pixels on a cell.',label:'Height',min:15,max:65,step:1,from:65,digits:0,unit:'ft',best:39,on:v=>H.high(v),goal:v=>H.pixel>F.pixel?'One pixel covers more than 1.26 inches. Which way makes it smaller?':v<34?'Sharp enough. But one picture shows very little roof now. How high can you go?':true},
  async play(c){await c.fly(look(2.75,4.55,-1.7,-8,3,8.4));c.tell('Now the hot cell fills enough pixels to be measured.');await c.wait(2600)},
  why:c=>`<p>At ${H.ft} feet one pixel covers <b>${H.pixel.toFixed(2)} inches</b>. From 65 feet the hot cell read lower, because each reading mixed the hot cell with its cooler neighbors.</p><p>A small hot thing seen from far away <b>always looks too cool</b>. This height belongs to this training camera. Work it out for yours.</p>`},

 {title:'Look straight at the glass',say:'<p>Glass sends out heat well when you look straight at it. From the side it turns into a mirror. This camera points at a <b>good</b> cell. The cell is really 121 °F. But the camera flies very low and looks along the glass.</p>',
  scene:{read:['deg','cell','real']},start:at('site',{tilt:15}),view:look(.75,3.1,-.3,-22,14,13.6),
  slide:{ask:'Raise the drone until the glass stops lying.',label:'Angle to the glass',min:15,max:90,step:5,from:15,digits:0,unit:'°',best:75,on:v=>H.tilt(v),goal:v=>v<60?'The camera still mirrors a lot of cold sky. What happens when you look more from above?':true},
  async play(c){await c.fly(look(.9,3.6,-.4,-16,11,11));c.tell('From above, the glass shows its own heat.');await c.wait(2500)},
  why:'<p>Between <b>60 and 90 degrees</b> to the glass, the value 0.85 for its emissivity holds. Lower down the cold sky shows up in the panel, and every cell reads too cool.</p><p>Panels are tilted. So count the angle from the glass, not from the ground. Straight down on a tilted panel is often fine.</p>'},

 {title:'Wait for the sun',say:'<p>Solar cells make trouble only when they work. In weak light the bad cell hardly gets warmer than the good ones. The guides ask for at least <b>600 watts</b> of sun on each square meter, and for a steady sky.</p>',
  scene:{read:['watts','over']},start:at('site',{sunny:7}),view:site,
  slide:{ask:'Set the earliest hour with enough sun.',label:'Time',min:7,max:12,step:.5,from:7,digits:1,unit:'h',best:9.5,on:v=>H.sunny(v),goal:v=>H.watts<F.sun?'The sun is still too weak. What happens to the difference when it climbs?':v>10?'That works. But how early could you have started?':true},
  async play(c){for(const h of [10.5,11.5,12]){H.sunny(h);await c.wait(700)}await c.fly(look(2.75,4.55,-1.7,-8,3,8.4));c.tell('More sun, more difference.');await c.wait(1900)},
  why:'<p>At 9:30 this training site gets over 600 watts. By noon the bad cell stands out even more.</p><p>A panel needs <b>5 to 15 minutes</b> to settle after the light changes. So a sky full of small clouds is worse than a late start. Wind also blurs the pattern. Pick a calm, clear day.</p>'},

 {title:'The spot that moves',say:'<p>Two pictures of the same panels. After picture 1 the drone moved 6 feet to the right. So the panels moved to the left in picture 2. Find the three spots again and compare where they sit <b>on the panels</b>.</p>',
  scene:{read:[]},start:at('two'),view:look(.75,3.1,-.2,0,5,12.6),
  pick:{ask:'Tap the spot in picture 2 that is only a reflection.',want:'thrTwoB',hint:'Count the panels. Which spot changed to another panel?',hints:{thrTwoA:'Count panels from the edge. It is still on the same cell. Which one is not?',thrTwoC:'This one sits at the top of its panel in both pictures. Which spot moved?'},list:['thrTwoA','thrTwoB','thrTwoC']},
  async play(c){await c.fly(look(3,3.3,-.2,0,3,7.6));c.tell('Spot B went along with the drone. It is the sun in the glass.');await c.wait(2700)},
  why:'<p>Real heat stays on its cell. A reflection <b>moves when you move</b>. Spot B is the sun, mirrored in the glass.</p><p>So take two pictures from two places before you believe any hot spot on glass or metal. If you see it only from one place, it does not go into the report.</p>'},

 {title:'Set the scale',say:'<p>The screen gives each temperature a color. The coldest thing is dark blue, the hottest is white. The range between them is the <b>span</b>. Here it runs over 240 degrees. All the solar cells get nearly the same color, and the bad one almost hides.</p>',
  scene:{read:['span']},start:at('site',{span:240}),view:look(1.5,3.6,-.7,-10,12,11),
  slide:{ask:'Narrow the span until the bad cell stands out.',label:'Span',min:20,max:240,step:4,from:240,digits:0,unit:'°F',best:44,on:v=>H.wide(v),goal:v=>v>F.span[1]?'The cells still look alike. What if fewer degrees share all the colors?':v<F.span[0]?'Now small, harmless differences shout too. Give it a little more room.':true},
  async play(c){await c.fly(look(2.75,4.55,-1.7,-8,3,8.4));c.tell('Same heat, same picture. Only the colors changed.');await c.wait(2600)},
  why:c=>`<p>With ${H.span} degrees of span one cell shines out of the panel. For panels like these in full sun, a solar guide suggests about <b>36 to 54 °F</b>.</p><p>The heat did not change. So a color means nothing by itself. A red spot can be harmless, and a blue one can be a fault. Always read the <b>numbers</b> on the scale.</p>`},

 {title:'Compare like with like',say:'<p>Three marks are on the screen. A is one cell. B is a small warm dot at the top of a panel. C is a pipe. Look for its twins before you judge a thing. Does it look like the others of its kind?</p>',
  scene:{read:[]},start:at('site',{compare:true}),view:look(2,3.6,-1,-10,9,8.8),
  pick:{ask:'Tap the mark that needs a closer look.',want:'thrMarkCell',hint:'Which one is warmer than others of the same kind?',hints:{thrMarkBox:'Look at the other panels. Do they have this dot too?',thrMarkVent:'It is the hottest thing here. But what is this pipe for?'},list:['thrMarkCell','thrMarkBox','thrMarkVent']},
  async play(c){await c.fly(look(2.75,4.6,-1.7,-8,3,7.4));c.tell('60 cells in this panel. One is about 50 °F warmer.');await c.wait(2700)},
  why:'<p>Mark A is one cell out of 60, and it is <b>much warmer than its twins</b>. B is the junction box on the back of the panel. Every panel has one, so that is normal. C is a heater vent. It is meant to be hot.</p><p>The hottest thing in the picture is often no fault at all. A solar guide says to replace a panel when a cell is more than 36 °F above the others.</p>'},

 {title:'Match the normal photo',say:'<p>The drone has two lenses, and both fired at the same moment. Here are three thermal prints and one <b>normal photo</b>. A normal photo shows what the hot thing is.</p>',
  scene:{read:[]},start:at('prints'),view:look(.35,1.7,.2,0,58,12.6),
  place:{ask:'Drag the photo to the thermal print it belongs to.',tool:()=>H.photo,reach:.5,tag:[0,46],spots:()=>H.photoSpots(),names:{thrPrintA:'Print A',thrPrintB:'Print B',thrPrintC:'Print C'},want:'thrPrintB',hints:{thrPrintA:'These are panels too. But do the edges of the panels lie in the same place?',thrPrintC:'This one shows a pipe. Is there a pipe in the photo?'}},
  async play(c){await c.fly(look(-.1,1.7,.15,0,64,8));c.tell('A bird dropping sits right on the hot cell.');await c.wait(2800)},
  why:'<p>The photo solves the case. A <b>bird dropping</b> shades this cell. Then the other cells push their power through it, and it heats up.</p><p>So the first step is a wash and a second flight, not a new panel. Without the normal photo you would have sold a panel that nobody needs. Wash it soon. Left alone, the heat can harm the panel.</p>'},

 {title:'Come back at night',say:'<p>The panels are done. Now the client wants to know where the <b>roof</b> is wet. By day the sun heats everything and the picture turns blotchy. After sunset the roof cools down. The wet part stays warmer. Sunset is at 17:00 today.</p>',
  scene:{read:['gap']},start:at('site',{dusk:15}),view:look(1.0,3.55,-.3,11,17,13.6),
  slide:{ask:'Wait until the wet part is 4 °F warmer than the dry roof.',label:'Time',min:15,max:23,step:1,from:15,digits:0,unit:'h',best:21,on:v=>H.dusk(v),goal:v=>H.gap>=F.diff?true:v<17?'The sun is still up. What does the roof do after it sets?':'The roof has not settled yet. Give it more time.'},
  async play(c){await c.fly(look(2.4,4.5,-1.7,8,4,8.8));c.tell('One patch of roof does not cool like the rest.');await c.wait(2600)},
  why:'<p>A few hours after sunset the difference has built up. A federal study of roofs says to work at <b>night</b> and to give the roof <b>several hours</b>. It also shows that wind wipes the difference away, so pick a calm night. The roof must be dry on top.</p><p>To fly at night, the FAA asks for night training and a flashing light that people can see from 3 miles.</p>'},

 {title:'Wet roof or warm vent?',say:'<p>It is 21:00. Four things on this roof stand out. Water does not have a clean shape. It creeps from board to board. Look at each mark, and then look at the model. Is something standing there?</p>',
  scene:{read:[]},start:at('site',{dusk:21,marks:true}),view:look(1.35,3.7,-.8,11,14,11.6),
  pick:{ask:'Tap the mark that is probably wet roof.',want:'thrMarkWet',hint:'Which warm place has nothing standing on it?',hints:{thrMarkVent:'It is warm, small and round. What comes out of a heater vent?',thrMarkUnit:'A machine stands there. Can a fan be warm without any water?',thrMarkDuct:'This is bare, shiny metal. What does it mirror from above?'},list:['thrMarkWet','thrMarkVent','thrMarkUnit','thrMarkDuct']},
  async play(c){H.outline.visible=true;shade();await c.fly(look(.55,2.75,.85,-10,42,4.6));c.tell('Mark the edge. Then a roofer cuts a small core.');await c.wait(1500);H.core.visible=true;await c.go(1500,t=>{H.plug.position.y=-.16+.42*t;shade()});c.tell('The board in the core is wet.');await c.wait(1900)},
  why:'<p>A wide, uneven, warm patch on open roof, close to a pipe that goes through it. That is where water likes to get in. The vent and the fan are warm because of what they do. The bright duct only mirrors the cold sky.</p><p>But a warm patch is still a <b>suspect</b>. Only a <b>core</b>, a small sample cut out by a roofer, proves that the board is wet.</p>'},

 {title:'Three clamps, one load',say:'<p>Last job. Three wires on a power pole carry the same current. Each has the same clamp. The drone stays well back. Read the three numbers under the picture. Never fly near a line without the power company’s yes.</p>',
  scene:{read:[]},start:at('pole'),view:look(1.5,3.75,-.1,-10,8,10.4),
  pick:{ask:'Tap the clamp that has a problem.',want:'thrPhB',hint:'Which one differs from its two twins?',hints:{thrPhA:'83 is close to clamp C. Which one stands apart?',thrPhC:'84 is close to clamp A. Which one stands apart?'},list:['thrPhA','thrPhB','thrPhC']},
  async play(c){await c.fly(look(4.15,3.4,-.5,-12,3,5.6));c.tell('Clamp B is about 40 °F over A and C.');await c.wait(2700)},
  why:'<p>Same clamp, same wind, same sun, <b>same load</b>. Still B is about 40 °F warmer. A bad connection has more resistance, and resistance makes heat.</p><p>Always ask for the load. If B carried twice the current, it could be warm and healthy. And with no load at all, a bad clamp looks perfect.</p>'},

 {title:'Write what you know',say:'<p>The report has both pictures and the conditions. One line is empty: the <b>finding</b>. You are the pilot. You measured a difference. You did not touch the clamp, and you are not an electrician.</p>',
  scene:{read:[]},start:at('cards'),view:look(.2,1.7,.05,0,58,12.8),
  pick:{ask:'Tap the finding that you can stand behind.',want:'thrCardB',hint:'Which one says only what the camera measured?',hints:{thrCardA:'Did the camera see that it is loose? Or that it is warm?',thrCardC:'Can one picture prove that a whole pole is safe?'},list:['thrCardA','thrCardB','thrCardC']},
  async play(c){H.rep.set({P:H.pole.P,lo:50,hi:135,e:.6,done:true});shade();await c.fly(look(.65,1.7,-.9,0,62,10.3));c.tell('What, how much, compared with what, and who looks next.');await c.wait(2700)},
  why:'<p>Finding B has the <b>measurement</b>, the <b>comparison</b> and the <b>next person</b>. A names a cause that nobody saw. C promises safety.</p><p>A pilot takes pictures and reports differences. What they mean is a job for a trained <b>thermographer</b>. The repair is a job for a qualified electrician or roofer. If something looks dangerous, call the client at once.</p>'}
 ]});
})();
