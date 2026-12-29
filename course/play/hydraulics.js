/* Hydraulics and landing gear, from one drop of pressure to a gear swing on jacks. The models are in rig/gear/hydraulics.js. The deeper pages, the follow-up questions and the sources are in extra/hydraulics.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const F=Rig.Hydraulics.FACTS,at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
Rig.lesson({
 slug:'hydraulics',title:'Hydraulics and landing gear',watch:'Watch the bench.',
 view:look(.2,3.9,0,0,8,12.5),
 reads:{psi:['Pressure',()=>H.p,0,'psi',()=>''],force:['Push',()=>H.force,0,'lb',()=>H.force>=F.load?'good':''],set:['Opens at',()=>H.set,0,'psi',()=>Math.abs(H.set-F.relief)<=20?'good':''],gas:['Nitrogen',()=>H.gas,0,'psi',()=>''],ext:['Chrome showing',()=>H.ext,2,'in.',()=>Math.abs(H.ext-F.strut)<.01?'good':'warn'],air:['Air in the line',()=>Math.round(H.air*100),0,'%',()=>H.air<=0?'good':'warn'],level:['Reservoir',()=>H.level,0,'%',()=>H.level<25?'warn':''],gear:['Gear travel',()=>H.t*100,0,'%',()=>'']},
 build(c){H=c.data.H=Rig.Gear.hydraulics();c.rig.add(H.group);H.attach(c.rig);H.scene('sys')},
 done:'You swung the gear, and it locked.',
 end:'<p>Pressure times area makes the push. The relief valve limits it. The accumulator stores it. The selector valve steers it.</p><p>Then the part that keeps people alive: the right fluid, hands away from a leak, and a pin in the gear before anybody walks under it.</p>',
 stops:[
 {title:'Follow the pressure',say:'<p><b>Hydraulics</b> means pushing with a liquid. A liquid does not squeeze smaller, so a push at one end arrives at the other end. This panel is a whole system. Red tubes carry pressure. Blue tubes bring fluid back to the reservoir.</p>',
  start:at('sys'),view:look(.2,3.9,0,0,8,12.5),
  pick:{ask:'Tap the part that turns pressure into motion.',want:'actuator',hint:'Follow the red tubes to the end. What moves there?',hints:{pump:'The pump moves the fluid. Where does the fluid do its work?',reservoir:'That only stores the fluid.',accumulator:'That stores pressure for later.',selector:'That steers the fluid. Which part does it steer it to?',reliefValve:'That protects the system from too much pressure.'},list:['reservoir','pump','reliefValve','accumulator','selector','actuator']},
  async play(c){await c.fly(look(1.9,4.3,0,-8,8,8.6));c.tell('Fluid goes in at one end. The rod moves.');await c.go(1400,t=>H.rodAt(1-t));await c.wait(700);await c.go(1400,t=>H.rodAt(t));await c.wait(700)},
  why:'<p>The <b>actuator</b> is a cylinder with a rod. Fluid pushes on a piston inside, and the rod moves the landing gear. The pump only moves the fluid. Pressure builds because the load pushes back.</p>'},

 {title:'Pressure times area',say:'<p>Pressure is measured in pounds on each square inch, or <b>psi</b>. This piston has an area of 2 square inches. The load on top weighs 3,000 pounds.</p>',
  scene:{read:['psi','force']},start:at('ram'),view:look(.3,4.35,0,-8,8,11.8),
  slide:{ask:'Find the lowest pressure that lifts the load.',label:'Pressure',min:0,max:3000,step:50,from:0,digits:0,unit:'psi',best:1500,on:v=>H.press(v),goal:v=>v>=1500&&v<=1550?true:v<100?'':v<1500?`${v.toLocaleString('en-US')} psi on 2 square inches pushes with ${(v*2).toLocaleString('en-US')} pounds. How much does the load weigh?`:'It lifts, but a lower pressure would do it too. Go back down.'},
  async play(c){H.press(1500,.12);c.tell('1,500 pounds on each of 2 square inches. 3,000 pounds.');await c.wait(1500);await c.go(2200,t=>H.press(1500,.12+.8*t));await c.wait(1700)},
  why:'<p><b>Pressure times area is force.</b> 1,500 psi times 2 square inches is 3,000 pounds. A piston twice as big would need only 750 psi for the same load. But it would need twice the fluid to move the same distance.</p>'},

 {title:'Set the relief valve',say:'<p>A pump can keep pushing after the actuator has reached its end. Then something would burst. A <b>relief valve</b> is a ball held down by a spring. When the pressure wins, the ball lifts and fluid runs back to the reservoir. This training system works at 1,500 psi. Its card says: relief valve opens at 1,700.</p>',
  scene:{read:['set']},start:at('relief'),view:look(.35,3.9,0,-6,10,10.2),
  turn:{ask:'Turn the screw until the valve opens at 1,700 psi.',part:'reliefScrew',label:'Opens at',axis:'y',turns:3,min:1000,max:2400,step:20,from:1000,digits:0,unit:'psi',best:1700,on:v=>H.relief(v,0),goal:v=>Math.abs(v-1700)<=20?true:v<1050?'':v<1500?'That is below the working pressure. The valve would leak all the time.':v<1680?'Closer. The spring needs a little more squeeze.':'Too high. The tubes would see more pressure than they are meant to.'},
  async play(c){c.tell('The pressure climbs.');await c.go(1900,t=>H.relief(1700,1700*t));c.tell('1,700. The ball lifts, and the fluid goes home.');await c.go(500,t=>H.relief(1700,1700,t));await c.wait(2300)},
  why:'<p>Turning the screw in squeezes the spring, so it takes more pressure to lift the ball. The number comes from the maintenance manual, never from feel. These numbers belong to this training bench.</p>'},

 {title:'Pressure in storage',say:'<p>An <b>accumulator</b> is a strong tank with a piston that floats free. Nitrogen was put in on the right first. That first charge is the <b>preload</b>: here 1,300 psi. Fluid comes in on the left.</p>',
  scene:{read:['psi','gas']},start:at('acc'),view:look(-.35,3.2,0,-4,12,10.4),
  slide:{ask:'Raise the system pressure until the piston starts to move.',label:'System pressure',min:0,max:3000,step:50,from:0,digits:0,unit:'psi',best:1350,on:v=>H.acc(v),goal:v=>v>1300&&v<=1450?true:v<100?'':v<=1300?'The nitrogen still pushes harder. Nothing moves.':'It started moving earlier than that. Go back.'},
  async play(c){c.tell('Just over 1,300, and it moves.');await c.wait(1400);await c.go(2600,t=>H.acc(1350+1650*t));c.tell('3,000 psi. The nitrogen has less than half its space.');await c.wait(2200);c.tell('The pump stops. The nitrogen pushes the fluid back out.');await c.go(2200,t=>H.acc(3000-900*t));await c.wait(1500)},
  why:'<p>The piston moves when the fluid pushes harder than the nitrogen. Now the nitrogen is a spring. It softens bumps in the pressure, helps the pump, and can move an actuator for a short time when the pump has quit.</p>'},

 {title:'Steer the fluid',say:'<p>The rod is out, so the gear is down. The <b>selector valve</b> decides which end of the actuator gets pressure. The other end drains back to the reservoir.</p>',
  scene:{read:[]},start:at('sys'),view:look(1.5,4.1,0,-6,6,9),
  turn:{ask:'Move the lever so that the rod pulls in.',part:'selLever',label:'Lever',axis:'z',turns:1.24/(2*Math.PI),min:0,max:1,step:.05,from:0,digits:2,unit:'',best:1,on:v=>H.select(v),goal:v=>v>=.95?true:v<.08?'':v<.7?'In the middle all ports are closed. The rod is locked where it stands.':'Almost. Move it all the way.'},
  async play(c){c.tell('The tubes trade places. Red is now at the rod end.');await c.go(1900,t=>H.rodAt(1-t));await c.wait(1500)},
  why:'<p>One move of the lever swapped the two tubes. Pressure at the rod end pulls the rod in. The fluid at the other end needs a way out, or nothing would move. In the middle position this valve blocks every port, and the rod stays put.</p>'},

 {title:'Which fluid goes in?',say:'<p>The reservoir is low. The aircraft has an <b>instruction plate</b> at the filler. Read it. Then look at the labels and the color of each sample.</p>',
  start:at('fluid'),view:look(.2,3,.1,0,16,9.8),
  pick:{ask:'Tap the one you would pour.',want:'canRed',hint:'Compare the plate with the label, letter by letter.',hints:{canPurple:'That fluid is a different family. What does the plate say?',canNone:'It is red. But who can say what is in it, or how clean it is?',fluidPlate:'Good place to start. Which container says the same?'},list:['canPurple','canNone','canRed']},
  async play(c){H.seals.forEach(s=>s.visible=true);await c.fly(look(3.9,1.95,.9,6,38,4.6));c.tell('Left: a good O-ring. Right: one that sat in the wrong fluid.');await c.wait(3200)},
  why:'<p>Plate and label agree: <b>MIL-H-5606</b>, mineral base, red. The purple one is a phosphate ester. The two never go together, and each needs its own kind of rubber seal. The wrong fluid can ruin every seal in the system.</p><p>Color helps you check. The label decides.</p>'},

 {title:'Look for a leak',say:'<p>This hose holds 3,000 psi. A hole too small to see makes a jet as fine as a needle. It goes through skin and through a leather glove.</p>',
  start:at('leak'),view:look(.3,3.15,.1,0,17,9.8),
  pick:{ask:'Tap what you use to find the hole.',want:'toolCard',hint:'What keeps your hand far away from the jet?',hints:{toolGlove:'A glove feels safe. Does it stop a jet as fine as a needle?',toolRag:'Your fingers are right behind the rag.',toolWrench:'You do not tighten anything while it has pressure. First find the leak.'},list:['toolGlove','toolRag','toolCard','toolWrench']},
  async play(c){const p=H.card.position,a=p.clone();c.tell('The card goes in. The hand stays out.');await c.go(1500,t=>{const e=Rig.Kit.smooth(t);p.set(a.x+(-.12-a.x)*e,a.y+(3.05-a.y)*e,a.z+(.55-a.z)*e);H.card.rotation.x=1.02*e;c.rig.shade()});H.wet.visible=true;H.mist.scale.setScalar(.72);c.rig.shade();await c.fly(look(.1,3.55,.1,-16,24,5.4));c.tell('A dark spot. The hole is right behind it.');await c.wait(2700)},
  why:'<p>Card, stick, safety glasses. Then <b>shut the system down and let the pressure off</b> before a wrench touches it.</p><p class="realWarn">If fluid ever goes through your skin, go to a hospital at once, even if it hardly hurts. A few hours later it can cost a finger or a hand.</p>'},

 {title:'How much may leak?',say:'<p>Three wet places on the same airplane. One of them may stay as it is. The other two stop the job until they are fixed.</p>',
  start:at('limit'),view:look(0,2.75,0,0,16,10.8),
  pick:{ask:'Tap the one that is allowed.',want:'wetRod',hint:'Ask of each one: does something slide here, and need a little oil?',hints:{wetFitting:'Nothing moves at this joint. Why should fluid come out?',wetHose:'The bracket has rubbed the cover away. You can see the wire braid.'},list:['wetFitting','wetHose','wetRod']},
  async play(c){await c.fly(look(-2.3,2.7,0,-10,14,4.6));c.tell('A. A fixed joint. No leak is allowed.');await c.wait(2500);await c.fly(look(.3,3,0,-10,18,4.6));c.tell('B. Worn to the braid. Replace the hose and move it off the bracket.');await c.wait(2700);await c.fly(look(3.1,2.8,0,-8,16,4.4));c.tell('C. A thin film. The seal is being oiled.');await c.wait(2300)},
  why:'<p>A thin film on a sliding rod shows that the seal gets its oil. A joint that does not move may not leak <b>at all</b>. How much film is too much stands in the manual, often as drops in a certain time. Wipe it clean, work the system, and look again.</p>'},

 {title:'Pump up the strut',say:'<p>A <b>shock strut</b> is a tube in a tube, with fluid below and dry nitrogen above. The gas is the spring. The fluid slows the bounce. The plate on this training strut asks for 3.25 inches of chrome with the airplane on its wheels.</p>',
  scene:{read:['ext']},start:at('strut',{ext:1}),view:look(1.15,3.8,0,-6,8,10.4),
  slide:{ask:'Let nitrogen in until the strut stands right.',label:'Chrome showing',min:1,max:6,step:.25,from:1,digits:2,unit:'in.',best:3.25,on:v=>H.extend(v),goal:v=>v===3.25?true:v<1.2?'':v<3.25?'Still low. On a hard landing the metal would hit bottom.':'Too tall. The strut has lost part of its travel. Let some out.'},
  async play(c){await c.fly(look(1.35,3.55,0,-4,6,4.8));c.tell('The pointer stands at 3 and a quarter.');await c.wait(2700)},
  why:'<p>You measure the chrome, called the <b>extension</b>, and compare it with the plate. Let the gas in slowly. If a strut keeps going flat, it leaks, and more nitrogen only hides that. Never use oxygen. With oil it can explode.</p>'},

 {title:'Get the air out',say:'<p>The brake pedal feels like a sponge. There is air in the line, and air squeezes. You <b>bleed</b> it: press the pedal, open the bleeder, close it, let the pedal up. Fluid and bubbles go through the clear hose into the jar.</p>',
  scene:{read:['air','level']},start:at('brake'),view:look(1,3.35,.1,-6,12,10.4),
  slide:{ask:'Bleed until the hose is clear. Watch the reservoir.',label:'Pedal strokes',min:0,max:12,step:1,from:0,digits:0,unit:'',best:8,on:v=>H.bleed(v),goal:v=>v===8||v===9?true:v<1?'':v<8?'Bubbles are still coming.':'The air was out before that. Now the reservoir is almost dry, and it would suck in new air.'},
  async play(c){c.tell('No more bubbles. Close the bleeder, then let the pedal up.');for(let i=0;i<2;i++){await c.go(450,t=>H.pump(t));await c.go(450,t=>H.pump(1-t))}await c.fly(look(3.2,2.4,.7,-10,20,4.6));await c.wait(1700)},
  why:'<p>The hose is clear, and the pedal is firm. Fluid does not squeeze, so your foot now reaches the brake. Fill the reservoir with the <b>same</b> fluid while you work and at the end. If it runs dry, air goes back in and you start again.</p>'},

 {title:'What a tire tells you',say:'<p>A tire keeps a diary. Three tires came off for inspection. All three used to have the same grooves.</p>',
  scene:{read:[]},start:at('tires'),view:look(.3,2.85,0,0,12,9.4),
  pick:{ask:'Tap the one that ran with too little air.',want:'tireEdge',hint:'A soft tire sags in the middle. Which part of it carries the airplane then?',hints:{tireCenter:'The middle is worn. That is a tire that stood on its middle. Too much or too little air?',tireEven:'All the grooves are the same depth. This one was looked after.'},list:['tireCenter','tireEven','tireEdge']},
  async play(c){await c.fly(look(-2.2,2.9,0,0,14,4.8));c.tell('A. Worn in the middle: too much air.');await c.wait(2500);await c.fly(look(2.9,2.9,0,0,14,4.8));c.tell('C. Worn at both edges: too little air.');await c.wait(2600)},
  why:'<p>With too little air the edges carry the load. The rubber bends more and gets hot. Take a tire off when any groove is worn to its base, and always when you see fabric.</p><p>Check pressure cold. Wait 3 hours after a landing. <b>Stand in front of or behind a tire, never beside it.</b></p>'},

 {title:'Before the gear swings',say:'<p>Now the big one. A <b>gear swing</b> raises and lowers the landing gear while the airplane stands on jacks. You see the left wing, cut open at the wheel well. The tire is on the floor, and a safety pin holds the gear. Nobody stands under the wing or near the gear.</p>',
  start:at('swing',{lift:0,pin:true}),view:look(.9,3.6,.3,-14,3,16),
  order:{ask:'Tap what you use, in the right order.',want:['jack','safetyPin','gearHandle'],hint:'What holds the airplane up at each moment?',hints:{safetyPin:'The airplane still stands on this gear. What must carry it first?',gearHandle:'The gear is still pinned. What has to come out before it can move?'},list:['jack','safetyPin','gearHandle'],on:n=>{const c=Rig.current?.L&&H;if(n==='jack')H.lift(1);if(n==='safetyPin')H.pinIn(false);if(n==='gearHandle')H.handle(1);return c}},
  async play(c){H.lift(1);H.pinIn(false);H.handle(1);c.tell('Jacks first. Then the pin. Then the handle.');await c.wait(1300);c.tell('Red light: the gear is moving, and nothing holds it yet.');await c.go(3600,t=>H.swing(t*.6));await c.wait(1300)},
  why:'<p>The <b>jacks</b> carry the airplane before anything lets the gear go. The <b>pin</b> stays in until everybody is clear. One person on the handle calls out loud before moving it. Look how the side brace folds in the middle.</p>'},

 {title:'Swing it slowly',say:'<p>This airplane just got <b>retread</b> tires, which are old tires with new rubber on them. They can be bigger than new ones. That is the reason for this swing. A slow pump on the ground lets you stop at any point.</p>',
  scene:{read:['gear']},start:at('swing',{t:0,fat:true,handle:1}),view:look(1.7,4,.2,-10,-4,11),
  slide:{ask:'Raise the gear and stop where something first touches.',label:'Gear travel',min:0,max:100,step:1,from:0,digits:0,unit:'%',best:92,on:v=>{H.swing(v/100);H.rub.visible=v>=91;Rig.current?.rig.shade()},goal:v=>v>=91&&v<=95?true:v<2?'':v<91?'Clear so far. Watch the outer edge of the tire.':'That was a scrape. You went past the first touch. Come back a little.'},
  async play(c){H.swing(.92);H.rub.visible=true;await c.fly(look(3.4,3.95,.2,-24,-10,5));c.tell('The big tire rubs on the edge of the wheel well.');await c.wait(3000)},
  why:'<p>In flight nobody would see this. A hot tire grows a little more, wedges in the well, and the gear may not come down. So the rule after a tire change like this is to <b>swing the gear</b>. This tire comes off. Then you do the whole swing again, with the emergency system, the lights and the horn.</p>'},

 {title:'Lock it down',say:'<p>The right tire is on, and the gear is down. Three green lights. The side brace is straight, and a small <b>lock link</b> keeps it from folding. One hole goes through that lock link for the ground pin.</p>',
  scene:{read:[]},start:at('swing',{t:0,loose:true}),view:look(1.2,3.5,.2,-12,2,9.6),
  place:{ask:'Drag the pin to where it keeps the gear from folding.',tool:()=>H.loose,reach:.35,spots:()=>H.pinSpots(),names:{lock:'Lock link',knee:'Actuator pivot',axle:'Wheel axle'},want:'lock',hints:{knee:'The actuator already has its own bolt there. Which part must not bend?',axle:'That would only stop the wheel from turning. Which part keeps the leg straight down?'}},
  async play(c){H.loose.visible=false;H.pinIn(true);await c.fly(look(1.4,3.85,.2,-16,2,5));c.tell('The pin goes through. The link cannot bend, so the brace cannot fold.');await c.wait(1700);await c.go(700,t=>H.handle(t));c.tell('Even with the handle up, the gear stays.');await c.wait(2100);await c.go(500,t=>H.handle(1-t))},
  why:'<p>Leg, brace and lock link make a triangle that cannot fold while the pin is in. Put pins in <b>before</b> anybody works in a wheel well. The red streamer is there because the pin must come out again before the next flight. Count the pins, and write it down.</p>'}
 ]});
})();
