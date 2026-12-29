/* Sealant and electrical bonding, from why a joint gets sealed to the last milliohm. The models are in rig/gear/sealant.js. The deeper pages, the follow-up questions and the sources are in extra/sealant.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const time=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
Rig.lesson({
 slug:'sealant',title:'Sealant and electrical bonding',watch:'Watch the bench.',
 view:look(.2,2.8,.2,-16,22,10.6),
 reads:{grams:['Accelerator',()=>H.grams,1,'g',()=>Math.abs(H.grams-5)<.05?'good':'warn'],angle:['Gun angle',()=>H.angle,0,'degrees',()=>Math.abs(H.angle-45)<=5?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.sealant();c.rig.add(H.group);H.attach(c.rig);H.scene('joint')},
 done:'You sealed a seam and proved a bond.',
 end:'<p>Clean and dry. Mixed right. Used in time. Full cover, smooth fillet, no voids. Then bare metal, a tight lug, a low reading, and sealed again.</p><p>Sealant keeps things <b>apart</b> that must not meet: fuel and air, water and metal. Bonding keeps metal parts <b>together</b> for electricity. A good mechanic knows where each one belongs.</p>',
 stops:[
 {title:'Meet the sealed joint',say:'<p>Two sheets overlap. The joint is cut open. Rivets and bolts hold the sheets, but they do not keep water, air or fuel from creeping through. <b>Sealant</b> does. It is a paste that cures to rubber.</p><p>There is sealant <b>between</b> the sheets. There is also a bead over the <b>edge</b>. That bead is called a <b>fillet</b>.</p>',
  start:at('joint'),view:look(.2,2.7,.2,-14,20,11),
  pick:{ask:'Tap the fillet.',want:'jFillet',hint:'Look for the slope that runs from the top sheet down to the lower one.',hints:{jFay:'That thin layer lies between the sheets. It is called a faying surface seal. Where is the edge?',jCap:'That cap covers a fastener. Now look at the edge of the top sheet.',jBare:'That fastener has no sealant on it. Water can get in under its head.',jUp:'That is the top sheet. Follow it to its edge.',jLow:'That is the lower sheet. Where does the top sheet end on it?'},list:['jFillet','jFay','jCap','jBare']},
  async play(c){await c.fly(look(.9,2.6,.9,-10,14,5));c.tell('The fillet covers the step. The thin layer goes on under the top sheet.');await c.wait(2800)},
  why:'<p>The bead on the edge is the <b>fillet</b>. The layer between the sheets is the <b>faying surface seal</b>. Faying surfaces are the two faces that touch.</p><p>Joints are sealed to hold fuel in a tank, to hold air in a cabin, and to keep water out so that metal does not corrode.</p>'},

 {title:'Pick the right kit',say:'<p>A sealant <b>kit</b> holds two parts: a base and an accelerator. Once they are mixed, the clock runs. The number in the class is the <b>application time</b> in hours. B-2 gives you 2 hours at 75°F.</p><p>Read the job card. Then read the labels.</p>',
  start:at('kits'),view:look(0,3.1,.2,0,16,12),
  pick:{ask:'Tap the kit for this job.',want:'kitGood',hint:'The job needs 75 minutes. Check the time and the date.',hints:{kitHalf:'Half an hour is 30 minutes. How long does the job take?',kitOld:'The time fits. Now compare its date with the date on the job card.',jobCard:'That is the job. Which kit fits it?'},list:['kitHalf','kitOld','kitGood']},
  async play(c){await c.fly(look(2.5,3.6,.4,0,8,6));c.tell('Class B-2, good until September. It fits.');await c.wait(2600)},
  why:'<p>Kit 1 would get stiff in the middle of the job. Kit 2 is <b>out of date</b>. Old sealant can look fine and still not stick. An expired kit is thrown away by the shop’s waste rules.</p><p>Read the date every time, even on a kit that your partner hands you.</p>'},

 {title:'Clean, then dry at once',say:'<p>Sealant sticks to the first thing it touches. If that is a fingerprint, it sticks to the fingerprint. A <b>solvent</b> is a liquid that dissolves oil. It dries by itself in seconds, and then the oil lies down on the metal again.</p><p class="realWarn">Solvent vapor burns and makes you dizzy. Gloves, goggles, moving air, no sparks.</p>',
  start:at('clean'),view:look(0,2.1,.2,0,40,12.2),
  order:{ask:'Tap the four things in the order you use them.',want:['cCan','cWet','cDry','cTape'],hint:'What has to happen before that?',hints:{cWet:'The cloth is still dry. Pour something on it first.',cDry:'That one takes away the wet film. What makes the film?',cTape:'Tape does not stick to oil either. Clean first.'}},
  async play(c){await c.fly(look(0,2.1,.4,0,44,7.6));c.tell('Wipe from the top down. Dry with cloth 2 before the solvent is gone.');await c.wait(3000)},
  why:'<p>You pour solvent <b>on the cloth</b>. You never dip the cloth in the can, because then the dirt goes into the can. Wipe, and dry at once with a second clean cloth. The dry cloth picks up the oil while it still floats.</p><p>Take a fresh cloth for every new area. Then mask both sides of the seam with tape.</p>'},

 {title:'Weigh the mix',say:'<p>The cup holds 50 grams of base. This training sealant needs <b>10 grams of accelerator for every 100 grams of base</b>. Real products have their own ratio, printed on the kit.</p>',
  scene:{read:['grams']},start:at('scale'),view:look(.2,2.9,.2,0,34,9),
  slide:{ask:'Add the right amount of accelerator.',label:'Accelerator',min:0,max:12,step:.5,from:0,digits:1,unit:'g',best:5,on:v=>H.add(v),goal:v=>v===5?true:v<.3?'':v===10?'10 grams go with 100 grams of base. How much base is in the cup?':v<5?'Not enough yet. It would not cure all the way.':'Too much. Only the printed ratio was tested. How much is half of 10?'},
  async play(c){await c.fly(look(.1,2.9,-.3,0,50,4.8));c.tell('Fold it slowly. Scrape the sides and the bottom.');await c.go(4200,t=>H.mix(Math.max(t,.01)));c.tell('One even color. No stripes left.');await c.wait(2000)},
  why:'<p>50 grams of base need <b>5 grams</b>. Then you mix by hand, slowly, until there is one even color. A stripe is a place where the two parts have not met, and it never cures.</p><p>A fast power mixer makes heat and whips in air. The heat steals your work time, and the air leaves bubbles.</p>'},

 {title:'The warm shop',say:'<p>This B-2 sealant gives you 2 hours at <b>75°F</b>. Your shop is at <b>93°F</b> today. Heat makes the cure run faster: for each 18°F above 75, the time is cut in half.</p>',
  scene:{read:[]},start:at('clock'),view:look(.1,3,0,0,8,8.6),
  slide:{ask:'Set the timer to the time you really have.',label:'Work time',min:15,max:240,step:15,from:120,digits:0,unit:'minutes',best:60,on:v=>H.time(v),goal:v=>v===60?true:v===120?'That is the time at 75°F. How much warmer is it here?':v>120?'Warm air makes it go faster, not slower.':v===30?'That is half of a half. How many times does 18 fit between 75 and 93?':'93 minus 75 is 18. So the time is cut in half one time.'},
  async play(c){await c.fly(look(1.4,2.9,0,0,6,5.4));c.tell('One hour from the moment the parts meet.');await c.wait(2500)},
  why:'<p>93 minus 75 is 18, so 2 hours become <b>1 hour</b>. Mix only what you can use in that time.</p><p>When the time is up, you stop, even if the paste still looks soft. After that it sticks poorly, and nobody can see that from outside.</p>'},

 {title:'Cover the whole face',say:'<p>Three lower plates, ready for their upper plate. The sealant between them must leave no path for water. Look at how each one was spread.</p>',
  start:at('spread'),view:look(0,2,.1,0,52,11.4),
  pick:{ask:'Tap the plate you would close.',want:'spFull',hint:'Think of a drop of water that wants to get to a bolt hole.',hints:{spDots:'What fills the space between the dots?',spRing:'The edge is closed, but what lies in the middle? One gap in the line is enough.'},list:['spDots','spFull','spRing']},
  async play(c){await c.go(2600,t=>H.close(t));await c.fly(look(0,2.2,.8,-12,24,5.4));c.tell('A thin bead squeezes out all the way around.');await c.wait(2700)},
  why:'<p>The layer is about <b>1/32 inch</b> thick and covers <b>everything</b>. When the bolts pull the plates together, a bead comes out on every side. That bead is your proof. A side with no bead has a dry spot inside.</p><p>All bolts go in and get tight within the application time.</p>'},

 {title:'Hold the gun right',say:'<p>Now the fillet. The gun moves along the seam in the direction of the arrow. The nozzle <b>pushes</b> the paste ahead of itself into the corner. If you drag it, air gets trapped behind.</p><p>Hold the nozzle <b>45 degrees</b> to the line of travel.</p>',
  scene:{read:['angle']},start:at('seam',{angle:80}),view:look(.2,3.1,.2,4,18,10.4),
  slide:{ask:'Tilt the gun.',label:'Angle to the seam',min:25,max:90,step:5,from:80,digits:0,unit:'degrees',best:45,on:v=>H.tilt(v),goal:v=>Math.abs(v-45)<=5?true:v>50?'Too steep. The paste lands on top of the corner and does not get pushed in.':'Too flat. The tip lifts off the corner.'},
  async play(c){c.tell('Slow and steady. The paste runs ahead of the tip.');await c.go(3400,t=>H.run(1.4-2*t));await c.fly(look(.3,2.7,.3,-6,24,7));await c.wait(1900)},
  why:'<p>At 45 degrees a small roll of paste travels <b>in front of</b> the nozzle. It fills the corner and pushes the air out. Then a plastic spatula, wet with a little water, makes the bead smooth.</p>'},

 {title:'Judge three fillets',say:'<p>Three fillets from three benches, cut open. The bead between the sheets is fine on all of them. This spec asks for a fillet at least <b>1/4 inch</b> wide. The white line on each block is 1/4 inch long.</p>',
  scene:{read:[]},start:at('fillet'),view:look(0,2.2,.3,0,16,11.6),
  pick:{ask:'Tap the fillet you would pass.',want:'filGood',hint:'Compare the width with the line. Then look for holes.',hints:{filHollow:'It is wide enough. But look inside the cut.',filThin:'Hold it against the white line. Does it reach?'},list:['filHollow','filGood','filThin']},
  async play(c){await c.fly(look(-3.3,2.3,.6,-6,14,4.6));c.tell('A. A void in the corner. Fuel finds it.');await c.wait(2700);await c.fly(look(3.3,2.3,.6,6,14,4.6));c.tell('C. Too narrow. It peels at the edge.');await c.wait(2700);await c.fly(look(0,2.3,.6,0,14,4.6));c.tell('B. Full, smooth, a little wider than 1/4 inch.');await c.wait(2300)},
  why:'<p><b>B</b> is full and wide enough. A <b>void</b> is an empty pocket. From outside, A looks as good as B. That is why you push the paste in from the start and press it with the spatula. You cannot see the pocket later.</p>'},

 {title:'Is it ready?',say:'<p>It is 24 hours later. The shop stayed at 75°F. You touch the seam with a clean glove, and this comes off. For class B-2 the table says: <b>tack-free after 40 hours, cured after 72</b>.</p>',
  start:at('touch'),view:look(.2,2.9,0,-6,18,9.6),
  ask:{q:'What do you do with this part?',a:['Leave it still, keep dust away, and touch it again after 40 hours','Bolt the next part on now, because a day is long enough','Scrape it off and seal it again, because it failed'],c:0,why:['','What happens to a soft bead when the parts move? What does the tag say?','Look at the tag and the table. Is 24 hours past the 40?']},
  async play(c){await c.fly(look(.7,2.6,.5,-10,16,4.2));c.tell('Paste on the glove means not tack-free.');await c.wait(2700)},
  why:'<p><b>Tack-free</b> means that nothing comes off when you touch it lightly. This seam is on time. It needs to lie still until then. If the parts move, the bead can tear loose from the metal, and nobody sees it.</p><p>The masking tape has to be off before the bead is tack-free.</p>'},

 {title:'Find the leak path',say:'<p>A finished fuel seam goes to inspection. You look along it slowly, from both ends. One place has to be opened and sealed again. You use a <b>plastic</b> scraper, because steel scratches the aluminum.</p>',
  start:at('void'),view:look(.1,2.2,.3,0,28,11.4),
  place:{ask:'Drag the scraper to the place that needs repair.',tool:()=>H.scraper,reach:.6,tag:[0,34],spots:()=>H.voidSpots(),names:{left:'Left part of the seam',hole:'Middle of the seam',right:'Right part of the seam'},want:'hole',hints:{left:'This part is smooth and closed. Zoom in and follow the bead.',right:'This part is smooth and closed. Zoom in and follow the bead.'}},
  async play(c){H.scraper.visible=false;for(const g of H.voidParts)g.visible=false;H.strip.visible=true;c.rig.shade();await c.fly(look(.05,2,.5,0,30,5));c.tell('Cut back to clean metal. Roughen the old sealant one inch on each side.');await c.wait(2900);H.fix.visible=true;H.strip.visible=false;c.rig.shade();c.tell('New sealant laps over the old.');await c.wait(2200)},
  why:'<p>These holes are broken <b>bubbles</b>. You do not smear paste over them. You take the bad part out, roughen about one inch of good sealant on each side, clean, and lay new sealant that <b>laps over</b> the old.</p>'},

 {title:'A path for electricity',say:'<p>New topic. This is the back edge of a wing with a moving <b>control surface</b>. Only two small hinges with a film of grease connect them. Grease does not carry electricity well.</p><p>In a lightning strike, a huge current has to cross this gap. <b>Bonding</b> means giving it an easy metal path.</p>',
  start:at('hinge'),view:look(.2,2.6,.2,-10,34,11.4),
  pick:{ask:'Tap a part that carries the current around the hinge.',want:['jumperL','jumperR'],hint:'Look for bright braided metal that crosses the gap.',hints:{hingeL:'The current could go there, but it would burn the pin. What goes around it?',hingeR:'The current could go there, but it would burn the pin. What goes around it?',surface:'That is the part that moves. What ties it to the wing?',wing:'That is the fixed wing. What crosses the gap?'},list:['jumperL','hingeL','surface','wing']},
  async play(c){await c.fly(look(-1.7,2.8,.2,-24,30,4.4));H.flash.visible=true;c.rig.shade();c.tell('The current takes the braid. The hinge stays cool.');await c.wait(2900);const f=H.surf;await c.go(1600,t=>{f.rotation.x=Math.sin(t*Math.PI*2)*.05})},
  why:'<p>That is a <b>bonding jumper</b>, a short braid of tinned copper. It bends every time the surface moves. Without it, a strike can burn the hinge, and the pilot can lose control of that surface.</p><p>Jumpers also bring static charge back to the airframe, so the radios stay quiet.</p>'},

 {title:'Bare metal under the lug',say:'<p>A new jumper needs a place on this panel. Its flat end is the <b>lug</b>. Paint, primer and the hard film called anodize all look like part of the metal. All three block electricity.</p>',
  start:at('pad'),view:look(.1,2.2,.2,0,40,10.6),
  place:{ask:'Drag the lug to the spot where it makes contact.',tool:()=>H.lug,reach:.7,tag:[0,40],spots:()=>H.padSpots(),names:{paint:'Painted spot',bare:'Bare metal spot',primer:'Primed spot'},want:'bare',hints:{paint:'Paint is a coat of plastic. Can current get through it?',primer:'The white paint is off. What is still between the lug and the metal?'}},
  async play(c){H.lug.position.copy(H.padSpots().bare);H.padBolt.visible=true;c.rig.shade();await c.fly(look(0,2.1,.1,-10,40,4.4));c.tell('Lug on bare metal, bolt tight. Now measure.');await c.wait(2500);H.padSeal.visible=true;c.rig.shade();c.tell('Then seal it, so that no water gets in.');await c.wait(2500)},
  why:'<p>You clean a spot to <b>bright metal</b>, a little wider than the lug, and no more. Bare aluminum starts to corrode, so it gets a coating that still conducts, within 24 hours.</p><p>After the reading passes, the finish goes back over the joint, also within 24 hours. The electricity needs metal. The metal needs cover.</p>'},

 {title:'Read the milliohms',say:'<p>A good bond has almost no resistance. A normal meter cannot see so little. A <b>bonding meter</b> can. It has two pins on each side: two carry current, and two measure.</p><p>The limit for these three is <b>2.5 milliohms</b>. A milliohm is one thousandth of an ohm. The tags are in ohms.</p>',
  start:at('meter'),view:look(0,2.4,.2,0,28,11.4),
  pick:{ask:'Tap the jumper that fails.',want:'jB',hint:'Move the decimal point three places to the right.',hints:{jA:'0.0009 ohm is 0.9 milliohm. Is that over 2.5?',jC:'0.0021 ohm is 2.1 milliohms. Close, but is it over 2.5?'},list:['jA','jB','jC']},
  async play(c){H.probes.visible=true;for(const [x,t,v,ok] of [[-3,'JUMPER A','0.9',1],[3,'JUMPER C','2.1',1],[0,'JUMPER B','6.8',0]]){H.probes.position.x=x;H.read(t,v,ok?'#1c6b3a':'#b5161c');c.rig.shade();await c.wait(1500)}await c.fly(look(0,2,.8,-10,38,4.4));c.tell('White powder under the lug. That is corrosion.');await c.wait(2600)},
  why:'<p>0.0068 ohm is <b>6.8 milliohms</b>. Too much. Under the lug there is white corrosion. A tighter bolt does not fix that. The jumper comes off, both faces are cleaned to bright metal, and it is measured again.</p><p>Write down the number, not only "good". Next year someone can see if it went up.</p>'},

 {title:'One strap is broken',say:'<p>Preflight. This surface has two hinges and two jumpers. One braid has worn through. The other one still measures 1.4 milliohms. The airplane leaves in an hour.</p>',
  start:at('hinge',{broken:true}),view:look(1.6,2.7,.2,-6,34,9.6),
  ask:{q:'What is right?',a:['Fly. One good jumper is enough for a short trip','Report it. A jumper of the right size goes on before flight','Put in a piece of house wire with solder at both ends'],c:1,why:['Lightning does not ask how long the trip is. What happens at the hinge with no jumper?','','The FAA text says to avoid solder here, and a long loose wire can catch in the hinge. What did the maker put there?']},
  async play(c){await c.fly(look(3.8,2.8,.2,-20,32,4));c.tell('The braid broke where it bends.');await c.wait(2400);H.scene('hinge',{flash:true});c.tell('Two jumpers, one across each hinge.');await c.wait(2400)},
  why:'<p>Each hinge needs its own jumper, and each control surface has <b>at least two</b>. The new one is as short as it can be and still lets the surface move all the way. No sharp bends, no loops, no solder.</p><p class="realWarn">Keep hands out of the hinge gap. Somebody may move the controls in the cockpit.</p>'}
 ]});
})();
