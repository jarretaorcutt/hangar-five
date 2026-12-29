/* Corrosion, inspection and the logbook. The models are in rig/gear/corrosion.js. The deeper pages, the follow-up questions and the sources are in extra/corrosion.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const F=Rig.Corrosion.FACTS,at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),HULL=look(.7,3.1,0,0,5,13.6),BOOK=look(1.0,1.75,.1,0,56,12.2);
Rig.lesson({
 slug:'corrosion',title:'Corrosion, inspection and the logbook',watch:'Watch closely.',
 view:look(.25,2.5,0,0,14,10.4),
 reads:{ang:['Light angle',()=>H.ang,0,'°',()=>H.ang>=5&&H.ang<=45?'good':''],deep:['Depth here',()=>H.deep/1000,4,'in.',()=>''],lim:['Limit here',()=>F.limit/1000,4,'in.',()=>''],sig:['Signal',()=>H.signal(H.eddy)*100,0,'%',()=>H.signal(H.eddy)>.61?'warn':''],due:['Next due',()=>H.due,0,'hours',()=>'']},
 build(c){H=c.data.H=Rig.Gear.corrosion();c.rig.add(H.group);H.attach(c.rig);H.scene('kinds')},
 done:'You found it, fixed it and wrote it down.',
 end:'<p>Water, two metals and time are enough to eat an airplane. Light, a clean surface and patience find it early.</p><p>The work is finished when the next mechanic can read what you did, when, and who you are.</p>',
 stops:[
 {title:'Every metal has its own color',say:'<p><b>Corrosion</b> turns metal back into something like the ore it came from. Each metal does it in its own color. Four parts came off old airplanes. One is steel, one is copper, one is magnesium, and one is aluminum.</p>',
  scene:{read:[]},start:at('kinds'),view:look(.25,2.55,.1,0,14,10.6),
  pick:{ask:'Tap the aluminum part.',want:'partAlu',hint:'Aluminum leaves a white or gray powder. Which one is thin sheet with fine powder?',hints:{partSteel:'Red rust. Which metal rusts red?',partCopper:'Blue-green. Which metal do you know from old roofs and pipes?',partMag:'White too, but look at the big mounds. Which metal swells up like that?'},list:['partSteel','partAlu','partCopper','partMag']},
  async play(c){await c.fly(look(-.75,2.45,.1,6,12,4.4));c.tell('Aluminum. Fine powder, white to gray, and small pits under it.');await c.wait(2800);await c.fly(look(3.6,2.5,.1,-6,12,4.6));c.tell('Magnesium. White mounds, like snow.');await c.wait(2300);await c.fly(look(-.75,2.45,.1,6,12,4.4))},
  why:'<p>White or gray powder: aluminum. Red rust: steel. Blue-green: copper. White mounds that stand up like snow: magnesium. The color tells you the metal, and the metal tells you which <b>cleaner and brush</b> may touch it.</p>'},

 {title:'Take one thing away',say:'<p>A steel bolt sits in an aluminum skin, cut open and drawn very large. A drop of dirty water covers both. The yellow dots are electrons. They run from the aluminum to the steel, and the aluminum gets eaten. It is a small battery.</p>',
  scene:{read:[]},start:at('cell'),view:look(.2,2.55,0,0,14,9),
  pick:{ask:'Tap the thing you can take away on every single day.',want:'cellWater',hint:'The airplane needs its skin and its bolt. What does it not need?',hints:{cellSkin:'Without the skin there is no airplane. What does not belong here?',cellBolt:'The bolt holds the part. What lies on top of it?',cellPit:'That is only what is left over. What keeps it going?'},list:['cellSkin','cellBolt','cellWater','cellPit']},
  async play(c){c.tell('It runs as long as the water joins the two metals.');await c.go(3200,t=>H.run(t*1.4));H.water.visible=false;c.rig.shade();c.tell('Water gone. The path is broken, and it stops.');await c.wait(700);H.eflow.visible=false;c.rig.shade();await c.wait(2200)},
  why:'<p>Four things have to be there: a metal that gives, a metal that takes, a wet path, and contact. Take away <b>any one</b> and it stops. Washing and drying take the water. Paint and sealant keep it from getting back in.</p>'},

 {title:'Where does water wait?',say:'<p>This is a slice of a fuselage. People spill coffee. Warm breath turns to water on cold skin. Rain comes in at the door. All of it runs down and waits.</p>',
  scene:{read:[]},start:at('hull'),view:HULL,
  place:{ask:'Hold the flashlight where water collects.',tool:()=>H.torch,reach:.5,spots:()=>H.hullAt,names:{crown:'Top of the hull',window:'Under the window',bilge:'Bottom of the hull'},want:'bilge',hints:{crown:'Water does not stay up there. Where does it run?',window:'Look there too, but it runs on from here. Where does it end?'}},
  async play(c){H.beam.visible=true;H.torch.position.set(1.95,1.45,1.9);H.torch.lookAt(.8,.5,.7);c.rig.shade();await c.fly(look(.35,.95,.6,8,24,5.2));c.tell('The bilge. Water, dirt, and white powder along the edge.');await c.wait(3200)},
  why:'<p>The lowest place inside the hull is the <b>bilge</b>. Oil, water, dirt and drill chips end up there, and a film of oil hides the water. A drain hole at the bottom lets it out, if dirt has not plugged it. Vacuum it, wipe it dry, open the drain.</p>'},

 {title:'Hold the light low',say:'<p>A painted wing skin. From straight above it looks perfect. Corrosion takes more room than the metal it came from, so the paint gets pushed up a little.</p>',
  scene:{read:['ang']},start:at('skin',{a:90}),view:look(.2,2.75,0,0,12,9.6),
  slide:{ask:'Tilt the light until the skin shows what it hides.',label:'Light angle above the skin',min:0,max:90,step:3,from:90,digits:0,unit:'°',best:15,on:v=>H.light(v),goal:v=>v>=9&&v<=30?true:v>84?'':v>30?'Still too bright and too flat. What happens to shadows when the light goes lower?':'Now the light only slides past. Bring it up a little.'},
  async play(c){H.light(15);await c.fly(look(1.1,2.8,0,4,14,5.4));c.tell('Low light, long shadows. The paint stands up around two rivets.');await c.wait(3000)},
  why:'<p>Light from the side makes every bump throw a shadow. The FAA handbook says 5 to 45 degrees, coming toward your face, with your eyes above the reflection. Bumps around <b>countersunk rivets</b> can mean that corrosion runs between the layers of the metal.</p>'},

 {title:'What may touch it?',say:'<p>The powder has to come off, all of it, or it keeps working under the new paint. The sheet is aluminum. Bits of the tool stay behind in soft metal.</p>',
  scene:{read:[]},start:at('tools'),view:look(.1,2.05,.1,0,24,11.2),
  pick:{ask:'Tap the brush that may touch aluminum.',want:'fiberBrush',hint:'Which one leaves no other metal behind?',hints:{steelWool:'Tiny steel threads break off and stay. What do steel and aluminum do when they get wet?',steelBrush:'It cuts scratches and leaves steel behind. What did two metals do in the drop of water?',brassBrush:'Brass is mostly copper. Does copper sit well with aluminum?'},list:['steelWool','steelBrush','brassBrush','fiberBrush']},
  async play(c){await c.fly(look(.1,2,-.8,0,28,7.4));c.tell('Stiff fiber takes the powder and leaves the metal.');await c.go(4200,t=>H.scrub(t));await c.wait(800)},
  why:'<p>Steel wool, steel brushes and copper alloy brushes are <b>not allowed</b> on aluminum. They leave specks of another metal, and each speck starts a new battery. Fiber brushes and mild abrasives are fine. Wear goggles and gloves. The dust and the cleaners hurt eyes and skin.</p>'},

 {title:'How deep did it go?',say:'<p>All the corrosion is gone, and a smooth dish is left. The base of this <b>depth gauge</b> lies flat on good metal, and a pin goes down into the dish. Each number on the dial is one thousandth of an inch.</p>',
  scene:{read:['deep','lim']},start:at('depth',{x:0}),view:look(.35,3.4,0,0,8,11.4),
  slide:{ask:'Find the deepest place.',label:'Along the dish',min:0,max:4,step:.1,from:0,digits:1,unit:'in.',best:2.6,on:v=>H.measure(v),goal:v=>v>2.44&&v<2.76?true:v<.2?'':v<1.7?'That is one low place. Is it the only one?':v<2.45?'It is getting deeper. Keep going.':'It comes up again. Go back a little.'},
  async play(c){H.measure(2.6);await c.fly(look(1.0,3.7,0,0,7,7.6));c.tell('.006 in. here. The other low place was only .003.');await c.wait(3200)},
  why:'<p>Take several readings and keep the <b>deepest</b> one. Here it is .006 inch. The limit for this training skin is .010, so it may stay. The real limit stands in the repair manual of the airplane. Over the limit means repair or replace.</p>'},

 {title:'Put the coat back on',say:'<p>Bare aluminum starts over again. It gets a <b>conversion coating</b>, a liquid that turns the surface into a thin gold film. Paint holds on to that film much better.</p>',
  scene:{read:[]},start:at('coat'),view:look(.25,2.55,-.2,0,12,10.8),
  order:{ask:'Tap what comes next, four times.',want:['matPad','coatJar','rinse','primer'],hint:'What does the surface need before that can hold?',hints:{coatJar:'There is still grease on it. What takes that off first?',primer:'Paint on bare or wet metal does not last. What comes before paint?',rinse:'What would you rinse off now?',matPad:'It is clean already.'},on:n=>{const k={matPad:1,coatJar:2,rinse:3,primer:4}[n]??n;H.coat.set({n:k});Rig.current?.rig.shade()}},
  async play(c){await c.fly(look(.35,3.1,-1.2,0,8,6.6));for(const [k,w,ms] of [[1,'Clean. Water lies flat and does not bead up.',2100],[2,'Two to four minutes, until it is gold.',2100],[3,'Rinse at once. Do not wipe. Let it dry.',2100],[4,'Primer, after 30 minutes and before 4 hours.',2100]]){H.coat.set({n:k});c.rig.shade();c.tell(w);await c.wait(ms)}},
  why:'<p>Clean, coat, rinse, dry, paint. The test for clean is free: if water <b>beads up</b>, there is still grease. The new film is soft, so nobody wipes it. It dries for 30 minutes to 4 hours, and then the primer goes on.</p><p class="realWarn">These coatings are acids, and many contain chromate. Read the safety sheet, and use gloves, goggles and the breathing protection it names.</p>'},

 {title:'Let the crack show itself',say:'<p>This fitting looks fine. A crack can be thinner than a hair. A <b>dye penetrant</b> creeps into it, and a white powder pulls it out again. The part has to be bare and dry.</p>',
  scene:{read:[]},start:at('pen'),view:look(.25,2.35,0,0,12,10.6),
  order:{ask:'Tap the four in the order you use them.',want:['penClean','penDye','penCloth','penDev'],hint:'The dye needs an open crack. The powder needs a clean surface.',hints:{penDye:'Oil fills the crack now. What comes out first?',penDev:'The powder shows dye that comes out. Is there only dye inside the crack yet?',penCloth:'What do you want to wipe off at this point?'},on:n=>{const k={penClean:1,penDye:2,penCloth:3,penDev:4}[n]??n;H.pen(k)}},
  async play(c){H.pen(2);await c.fly(look(.7,2.75,-1,0,8,5.6));c.tell('Red dye. It needs time to creep in.');await c.wait(1900);H.pen(3);c.tell('Wiped off. The crack keeps its dye.');await c.wait(1900);H.pen(4);c.tell('White powder pulls the dye out.');await c.wait(1500);H.pen(5);c.tell('There it is, at the edge of the big hole.');await c.wait(2300)},
  why:'<p>Clean, dye, wipe, dry, powder, look. The red line is <b>wider than the crack</b>, and that is why you can see it. If you wash too hard, you wash the dye out of the crack. If you wash too little, you get red blotches that mean nothing.</p>'},

 {title:'Feel under the paint',say:'<p>Dye finds only cracks that are open to the surface. An <b>eddy current</b> probe has a small coil. It makes tiny currents run in circles in the metal. A crack gets in their way, and the signal jumps. The tester was set on a piece with cuts of known size.</p>',
  scene:{read:['sig']},start:at('eddy',{s:0}),view:look(.25,2.55,0,0,14,10.4),
  slide:{ask:'Move the probe along the row. Stop at the fastener that is not like the others.',label:'Along the row',min:0,max:100,step:2.5,from:0,digits:1,unit:'%',best:56.25,on:v=>H.scan(v),goal:v=>v>=54&&v<=58.5?true:v<3?'':v<54?'A small bump at every fastener is normal. Go on to the next one.':'You passed the big one. Go back.'},
  async play(c){H.scan(56.25);c.tell('Fastener 5 goes over the red line.');await c.wait(2300);H.under.visible=true;c.rig.shade();await c.fly(look(.9,2.65,-.3,0,22,7.6));c.tell('Paint drawn away: a crack beside the head.');await c.wait(2600)},
  why:'<p>Every fastener gives a small bump, because the coil feels the edge of the hole. Number 5 is above the red line, so it <b>gets written down and checked</b>. This kind of test is for people with training and a qualification for it.</p>'},

 {title:'Is this rule for you?',say:'<p>An <b>airworthiness directive</b>, AD for short, is a rule from the FAA. It is written when a known fault makes a kind of product unsafe. It is law. This one is made up for practice. It names a model and serial numbers.</p>',
  scene:{read:[]},start:at('ad'),view:look(.45,2.7,0,0,8,11.6),
  pick:{ask:'Read the directive. Tap the pump that it is for.',want:'pumpB',hint:'Two things have to fit: the model and the serial number.',hints:{pumpA:'The model fits. Now compare its serial number with 1001 to 1400.',pumpC:'The serial number fits. Now read the model again.'},list:['pumpA','pumpB','pumpC']},
  async play(c){await c.fly(look(2.4,2.2,.3,0,6,4.6));c.tell('H5-20, serial number 1187. Both fit.');await c.wait(2600)},
  why:'<p>Pump B fits in both, so the airplane may not fly past the time limit until the work is done. A <b>service bulletin</b> is different. It is advice from the maker, and it becomes a must when an AD or your inspection program says so. Look for ADs on the airframe, the engine, the propeller and the equipment.</p>'},

 {title:'When is it due again?',say:'<p>An airplane that carries people for hire needs an inspection every <b>100 hours</b>. This one was due at 1,340 hours. It had to fly to the shop, and it arrived with 1,344. The rule allows up to 10 hours for that trip.</p>',
  scene:{read:['due']},start:at('hours',{due:1340}),view:look(.3,2.6,0,0,22,10.8),
  slide:{ask:'Set the flag to the hours when the next inspection is due.',label:'Next inspection due',min:1340,max:1460,step:5,from:1340,digits:0,unit:'hours',best:1440,on:v=>H.next(v),goal:v=>v===F.next?true:v<1342?'':v===1445?'You counted from 1,344. Do the extra 4 hours come for free?':v<F.next?'That is less than 100 hours after it was due. How many hours may it fly?':'That is too late. Count from the hour when it was due.'},
  async play(c){H.next(F.next);await c.fly(look(1.3,2.4,.1,-4,24,7.8));c.tell('1,340 and 100 make 1,440. The 4 extra hours are already used.');await c.wait(3000)},
  why:'<p>The 4 hours that it flew too long <b>count against</b> the next 100. So it is 1,440 and not 1,444. On top of that, every airplane like this needs an <b>annual</b> inspection within 12 calendar months.</p>'},

 {title:'Who may sign the annual?',say:'<p>Four people stand in the hangar with their cards. This small airplane has just had its annual inspection, and everything is good. One of the four may sign that inspection off.</p>',
  scene:{read:[]},start:at('who'),view:look(.12,2.6,0,0,8,10.8),
  pick:{ask:'Tap the person who may sign the annual.',want:'cardIA',hint:'An annual needs more than both ratings. Which card has an extra line?',hints:{cardPilot:'The owner makes sure that it gets done. Who inspects it?',cardA:'One rating, for the airframe. Who looks at the engine and has the right to do an annual?',cardAP:'Very close. This person may sign a 100-hour inspection. What is missing for an annual?'},list:['cardPilot','cardA','cardAP','cardIA']},
  async play(c){await c.fly(look(3.7,2.6,0,-8,6,4.4));c.tell('Airframe, powerplant, and inspection authorization.');await c.wait(2700)},
  why:'<p>The annual needs a mechanic with an <b>inspection authorization</b>, called IA. A mechanic with airframe and powerplant ratings may sign the 100-hour. The list of things to look at is the same for both. And the owner has the first duty to keep the airplane airworthy.</p>'},

 {title:'What is missing here?',say:'<p>Somebody fixed the corrosion and wrote this. A maintenance entry needs a description of the work, the date it was finished, and the signature, the certificate number and the kind of certificate of the person who approves it.</p>',
  scene:{read:[]},start:at('book'),view:BOOK,
  pick:{ask:'Tap the line where something is missing.',want:'oldSign',hint:'Read the small print above each line, then what stands under it.',hints:{oldDate:'Day, month and year are there. Look further down.',oldHours:'The hours are there. Look further down.',oldWork:'It says what, where, how deep, and which manual. That is a good description.'},list:['oldDate','oldHours','oldWork','oldSign']},
  async play(c){H.point(3);await c.fly(look(-.75,1.75,1.0,0,58,5.6));c.tell('A signature nobody can read. No number, no kind of certificate.');await c.wait(3100)},
  why:'<p>In two years nobody will know who this was. The <b>certificate number</b> and the <b>kind of certificate</b> are missing, so the entry is not complete, and the airplane is not back in service. The work may be perfect. The record is part of the work.</p>'},

 {title:'Close it out',say:'<p>Now do it right. The skin is clean, measured, coated and painted. A red tag still hangs on the airplane. The record page on the right is empty.</p>',
  scene:{read:[]},start:at('book'),view:BOOK,
  order:{ask:'Tap the four in the order you would do them.',want:['checklist','newWork','newSign','redTag'],hint:'What must be true before you put your name on it?',hints:{newWork:'Is everything done, and are all tools back? Where do you check that?',newSign:'What would you be signing? What has to be there first?',redTag:'The tag protects people until it is all signed. What is still open?'},on:n=>{const i=['checklist','newWork','newSign','redTag'].indexOf(n)+1||n;H.write(i>1,i>2,i>0,i>3)}},
  async play(c){H.write(1,1,1,1);await c.fly(look(2.9,1.75,.2,0,58,7));c.tell('Checked, written, signed. Only now does the tag come off.');await c.wait(3200)},
  why:'<p>Check, write, sign, and only then take off the tag. Your signature <b>approves the airplane for return to service</b>, for the work you did. Nobody can order you to sign, and nobody signs for work they did not see. A false entry is against the law.</p>'}
 ]});
})();
