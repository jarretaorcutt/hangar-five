/* Find the fault and fix it: from the pilot's report to the signed log. The models are in rig/gear/drone-faults.js and rig/gear/drone-build.js. The deeper pages, the follow-up questions and the sources are in extra/drone-faults.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.DroneFaults.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),shade=()=>Rig.current?.rig.shade();

Rig.lesson({
 slug:'drone-faults',title:'Find the fault and fix it',watch:'Watch the bench.',
 view:look(.6,3.1,0,-20,24,12.5),
 reads:{gap:['Gap',()=>H.gap,2,'mm',''],mast:['Mast',()=>H.mastH,0,'mm',''],mag:['Field moves',()=>H.mag,0,'%',()=>H.mag<F.mag?'good':H.mag<=F.magBad?'warn':'bad'],amps:['Load',()=>H.amps,0,'A',''],weak:['Lowest cell',()=>H.weak,2,'V',()=>H.weak<=F.floor+.005?'bad':H.weak<3.4?'warn':'good'],high:['Height',()=>H.high,1,'m',()=>Math.abs(H.high-F.hover)<=.21?'good':'']},
 build(c){H=c.data.H=Rig.Gear['drone-faults']();c.rig.add(H.group);H.attach(c.rig);H.scene('drone',{order:true})},
 done:'You found every fault, fixed it and proved it.',
 end:'<p>One report, many causes. An open wire. A loose plug. A chipped prop. A bent shaft. A compass too close to power. A weak cell. Two props in the wrong place.</p><p>You replaced nothing on a guess. <b>Test, prove, fix, test again, write it down.</b> That order works on a drone, on an airplane and on almost any other machine.</p>',
 stops:[
 {title:'Read the report first',say:'<p>A drone comes in with a work order. It lists <b>symptoms</b>, the things the pilot saw. It does not say why. You will find the causes. The battery is unplugged already. But the drone is not safe to test yet.</p>',
  start:at('drone',{order:true}),view:look(1.5,3,0,-16,28,13.4),
  pick:{ask:'Tap a part that comes off before any motor test.',want:['fltProp1','fltProp2','fltProp3','fltProp4'],hint:'What could hurt you when a motor starts by surprise?',hints:{fltGps:'That sits still. What moves fast?',fltFc:'You need that for the test. What moves fast when a motor starts?',fltOrder:'Keep the report beside you. What on the drone can cut?',fltBatt:'It is unplugged now, and the test needs it later. What spins?'},list:['fltProp1','fltGps','fltFc','fltBatt','fltOrder']},
  async play(c){c.tell('All four props come off.');await c.go(1300,t=>{for(const n in H.D.prop)H.D.prop[n].position.y=.46+1.6*t;shade()});H.D.props(false);await c.fly(look(1.7,2.6,.3,-10,36,11));await c.wait(1300)},
  why:'<p><b>Props off first, every time.</b> You are about to run motors that act strangely. Nobody can say when one of them will jump.</p><p>Then read the report again. Shakes, wanders, loses power. Each word is a clue, and you will test one clue at a time.</p>'},

 {title:'Swap one thing',say:'<p>Motor 3 twitches and does not start. The fault can sit in the motor or in its speed controller, the ESC. A good test changes <b>one</b> thing. ESC 4 ran motor 4 well this morning. The battery is out while you move the plug.</p>',
  start:at('phase'),view:look(1.2,2,0,-8,40,9.6),
  place:{ask:'Drag the motor plug to the ESC that gives you an answer.',tool:()=>H.leads,reach:.4,tag:[0,46],spots:()=>H.leadSpots(),names:{fltEscA:'ESC 3, the one it had before',fltEscB:'ESC 4, the one that worked'},want:'fltEscB',hints:{fltEscA:'That is how it failed. What would be different this time?'},move:()=>{H.leadW.visible=false}},
  async play(c){H.leadW.visible=false;c.tell('Battery in. Motor 3 on the good ESC.');await c.wait(1200);let was=0;await c.go(2300,t=>{const a=.13*Math.sin(t*70)*(1-t*.4);H.bell.rotation.y+=a-was;was=a;shade()});c.tell('It still twitches. The fault moved with the motor.');await c.fly(look(-.4,2.1,-.3,-10,34,6));await c.wait(1900)},
  why:'<p>A good ESC gives the same twitch. So the ESC is not the cause. The fault is <b>in the motor or its wires</b>.</p><p>That took two minutes and cost nothing. A new ESC would have cost money, and the motor would still twitch.</p>'},

 {title:'Three wires, three readings',say:'<p>A motor has three wires, called <b>phases</b>. Inside, they are joined. So the meter should show almost no ohms between any two of them. <b>OL</b> means that there is no path. Read the card.</p>',
  start:at('phase',{swap:false}),view:look(3,2.15,-.3,-2,34,10.4),
  pick:{ask:'Tap the wire that is open.',want:'fltWireC',hint:'Which letter is in both of the bad readings?',hints:{fltWireA:'A to B is good. Can A be broken?',fltWireB:'A to B is good. Can B be broken?'},list:['fltWireA','fltWireB','fltWireC']},
  async play(c){await c.fly(look(2.5,2.1,.6,-14,38,3.8));c.tell('The strands broke right behind the plug.');await c.wait(2300);H.crack.visible=false;H.ohms([['A to B','0.2'],['B to C','0.2'],['A to C','0.2']]);c.tell('New joint. Now all three readings match.');await c.fly(look(3.6,2.3,-.4,-4,24,8.6));await c.wait(1700)},
  why:'<p>Both bad readings have <b>C</b> in them. A to B is good, so A and B are whole. With one phase open the ESC cannot turn the motor. It can only pull it back and forth. That is the twitch.</p><p>You solder a new joint and measure all three pairs again.</p>'},

 {title:'Tug every plug',say:'<p>Motor 2 stops sometimes, and then it runs again. A fault that comes and goes is often a <b>loose connection</b>. Here are the four signal plugs at the flight controller, much larger than life. Look at how deep each one sits.</p>',
  start:at('plugs',{loose:2}),view:look(.4,2.35,.2,-34,38,9.6),
  pick:{ask:'Tap the plug that is not fully in.',want:'fltPlug2',hint:'Compare the gap behind each white plug.',hints:{fltPlug1:'That one sits tight against the case. Compare its neighbors.',fltPlug3:'No gap there. Compare its neighbors.',fltPlug4:'No gap there. Compare the others.'},list:['fltPlug1','fltPlug2','fltPlug3','fltPlug4']},
  async play(c){await c.fly(look(-.5,2.35,.2,-40,30,4.6));c.tell('Bare pins show behind the plug.');await c.wait(1900);await c.go(500,t=>{H.plug[2].position.z=.5*(1-t);shade()});c.tell('Click. Then a light tug. It stays.');await c.wait(1900)},
  why:'<p>The pins in M2 only touched at their tips. On the bench that works. In the air the shaking opens the gap for a moment, and the motor stops.</p><p>Push it in, tug it lightly, and check that no cable pulls on it. Look at its neighbors too.</p>'},

 {title:'Find the shaky flight',say:'<p>The flight controller writes down how hard it shakes. Here are three flights. The yellow line is the shake. The red line stands at <b>30</b>. ArduPilot, a common autopilot, says that trouble can start above that number.</p>',
  start:at('logs'),view:look(.3,2.75,-.2,0,8,10.8),
  pick:{ask:'Tap the flight that needs work.',want:'fltLogC',hint:'Where does the yellow line go over the red one?',hints:{fltLogA:'It stays well under 30. Compare the other two.',fltLogB:'It comes close, but where is it next to the red line?'},list:['fltLogA','fltLogB','fltLogC']},
  async play(c){await c.fly(look(2.8,2.75,-.1,-8,6,4.4));c.tell('It stays between 30 and 60, far over the line.');await c.wait(2600)},
  why:'<p>Flight 3 goes over <b>30</b> again and again. The controller has a hard time feeling the real motion through all that noise. Above 60, the drone nearly always has trouble holding its height or place.</p><p>Flights 1 and 2 are fine. So something changed between flight 2 and flight 3. Ask what happened that day.</p>'},

 {title:'Check the props',say:'<p>The pilot says: flight 3 began with a hard landing in the grass. Shaking starts with what spins, and the props hit the ground first. All four lie on the bench. Compare the two blades of each one.</p>',
  start:at('props'),view:look(.6,1.9,.2,0,58,11),
  pick:{ask:'Tap the propeller that goes in the trash.',want:'fltP4',hint:'Follow both edges of each blade, all the way to the tip.',hints:{fltP1:'Both blades have the same length and clean edges. Compare the others.',fltP2:'Both blades match. Compare the others.',fltP3:'Both blades match. Compare the others.'},list:['fltP1','fltP2','fltP3','fltP4']},
  async play(c){await c.fly(look(3.3,1.9,1.3,-8,50,4.2));c.tell('A chip in the edge, a short tip, and a white line where it bent.');await c.wait(2700)},
  why:'<p>Prop 4 lost its tip and a piece of its edge. Now one blade is lighter than the other. It shakes at every turn, and the crack grows. You <b>do not glue it or sand it</b>. You cut it in half, so nobody uses it again, and you put on a new one.</p>'},

 {title:'Is the shaft bent?',say:'<p>A prop that hit the ground may have bent the motor <b>shaft</b>. A new prop would shake again. The pointer stands still while you turn the bell by hand. On a straight shaft the gap stays the same all the way around.</p>',
  scene:{read:['gap']},start:at('shaft'),view:look(1.5,2.5,0,-14,24,8.8),
  turn:{ask:'Turn the bell until the gap is as large as it gets.',part:'fltBell',label:'Bell',axis:'y',turns:1,min:0,max:360,from:0,unit:'°',best:200,tag:[-90,-60],on:v=>{H.gap=H.gapAt(v);H.bellTo(v)},goal:v=>H.gapAt(v)>.885?true:H.gapAt(v)<.25?'That is where the bell comes closest. How far around is the other side?':'Watch the number. Does it still grow when you go on?'},
  async play(c){c.tell('0.90 mm on this side.');await c.wait(1500);await c.go(2400,t=>H.bellTo(200+180*t));c.tell('0.10 mm on the other side. The bell wobbles.');await c.wait(2300)},
  why:'<p>The gap goes from 0.90 mm to 0.10 mm. A straight shaft would give the same number all around. So the shaft is <b>bent</b>, and this motor gets replaced.</p><p>The prop was one cause. The shaft was a second one, from the same crash. After you find a fault, ask what else it touched.</p>'},

 {title:'Move the compass away',say:'<p>The heading wanders when the motors work hard. Current in a wire makes a magnetic field, and the <b>compass</b> feels it. The blue rings show that field. The log shows how far the reading moves when the throttle goes up. Under 30 percent is fine.</p>',
  scene:{read:['mast','mag']},start:at('mag',{mast:40}),view:look(1.5,3.2,.1,-16,16,11),
  slide:{ask:'Set the mast height that brings it under 30 percent.',label:'Mast',min:40,max:240,step:10,from:40,digits:0,unit:'mm',best:130,on:v=>H.mast(v),goal:v=>H.mag>F.magBad?'Over 60 percent is bad. Where is the field weaker?':H.mag>=F.mag-1e-6?'Better, but it is not under 30 yet.':v>170?'That works, but such a long mast shakes. How short can it be?':true},
  async play(c){await c.fly(look(.2,3.8,.4,-24,14,6));c.tell('The compass stands clear of the field.');await c.wait(2300)},
  why:c=>`<p>At ${H.mastH} mm the reading moves only ${H.mag.toFixed(0)} percent. The field gets weak fast when you move away from the wire.</p><p>The mast lengths belong to this training drone. The limits come from ArduPilot. After you move a compass, you <b>calibrate it again</b>, outside and away from steel.</p>`},

 {title:'The log that just stops',say:'<p>The last item: lost power at 8 meters. This is the end of the flight log. Green is the height. Yellow is the battery voltage. A normal log goes on until the drone is back on the ground and switched off.</p>',
  scene:{read:[]},start:at('brown'),view:look(.9,3.6,-.3,0,5,9.6),
  ask:{q:'What does this log tell you?',a:['The pilot switched it off after landing','The voltage fell so low that the controller lost power in the air','The GPS lost its satellites'],c:1,why:['Look at the green line where the log ends. How high is the drone?','','Then the log would go on without a position. What does the yellow line do just before the end?']},
  async play(c){await c.fly(look(3,3.9,-.3,-6,4,5.2));c.tell('Still at 8 meters, and the voltage falls off a cliff.');await c.wait(2700)},
  why:'<p>The log ends <b>in the air</b>. The voltage dropped, the controller went dark, and it stopped writing. That is called a <b>brownout</b>.</p><p>Now you know what to test next. Do not swap the controller. It only did what any computer does without power. Look at the battery.</p>'},

 {title:'Find the weak cell',say:'<p>This battery showed 15.4 volts on the bench. That looks fine, because nothing was pulling on it. A weak cell shows itself only <b>under load</b>. The tester pulls current, like the motors do. No cell may go under 3.0 volts.</p>',
  scene:{read:['amps','weak']},start:at('cells'),view:look(1.2,2.4,-.1,-4,26,11),
  slide:{ask:'Raise the load until one cell reaches 3.0 volts.',label:'Load',min:0,max:40,step:1,from:0,digits:0,unit:'A',best:27,on:v=>H.load(v),goal:v=>H.weak>F.floor+.005?(v<3?'':'One cell already falls faster than the others. Go on.'):v>30?'Too far. That cell is already under 3.0. Come back to where it first gets there.':true},
  async play(c){await c.go(700,t=>{H.cell[2].position.y=.36+.5*t;shade()});await c.fly(look(.8,2.3,.1,-8,36,9.4));c.tell('Cell 3 falls to 3.0 volts. The other three hardly move.');await c.wait(2500)},
  why:'<p>At 27 amps, cell 3 is down to <b>3.0 volts</b> and the others stay near 3.7. A hover with a gust pulls more than that. The weak cell drags the whole pack down.</p><p>You do not replace one cell in a pack. The <b>whole battery</b> comes out of service and goes to recycling.</p>'},

 {title:'Two props traded places',say:'<p>New motor in, new props on. A helper put them on. Before the battery goes in, you check each one. The yellow arrow shows how the motor turns. The tag shows which way the prop is made to turn: <b>CW</b> is clockwise, <b>CCW</b> is counterclockwise.</p>',
  scene:{read:[]},start:at('drone',{kinds:true,fit:{1:-1,3:1},arrows:{1:1,2:1,3:-1,4:-1}}),view:look(.1,3.6,0,0,58,10.4),
  pick:{ask:'Tap a prop that sits on the wrong motor.',want:['fltProp1','fltProp3'],hint:'Read the tag, then follow the arrow around it.',hints:{fltProp2:'The arrow goes counterclockwise and the tag says CCW. Do they agree?',fltProp4:'The arrow goes clockwise and the tag says CW. Do they agree?'},list:['fltProp1','fltProp2','fltProp3','fltProp4']},
  async play(c){const p=H.D.prop;c.tell('Both front props are wrong. They change places.');await c.go(900,t=>{for(const n of [1,3])p[n].position.y=.46+1.1*t;shade()});H.fit(null);await c.go(900,t=>{for(const n of [1,3])p[n].position.y=1.56-1.1*t;shade()});await c.wait(900);let was=0;await c.go(2000,t=>{for(const n of [1,2,3,4])H.D.spin(n,(t-was)*9);was=t})},
  why:'<p>Motor 1 turns counterclockwise, and it had a clockwise prop. Motor 3 had the other one. Both front corners would push almost no air down. The two rear corners lift, and the drone <b>flips over its nose</b> at takeoff.</p><p>One look at the tags takes ten seconds.</p>'},

 {title:'Prove it, in order',say:'<p>Every fault is fixed. But a repair is not done until it is <b>proved</b>. These four cards are the way back to work. Someone mixed them up.</p>',
  start:at('order'),view:look(.6,1.8,.15,0,54,11),
  order:{ask:'Tap the cards in the order you do them.',want:['fltCardBench','fltCardProps','fltCardHover','fltCardLog'],hint:'Which test is the safest one? Start there.',hints:{fltCardHover:'What has to be proved on the bench before it leaves the ground?',fltCardProps:'A motor was replaced. What do you want to see before a prop goes on it?',fltCardLog:'You sign for a proof. Is there one yet?'}},
  async play(c){c.tell('Safe test first. Signature last.');await c.go(1400,t=>{for(const [g,a,b] of H.cards){g.position.x=a+(b-a)*t;g.position.y=.1+(b>a?.35:.7)*Math.sin(t*Math.PI)}shade()});await c.wait(1500)},
  why:'<p><b>Motor test, props on, hover test, log.</b> Each step risks a little more than the one before it. So a mistake shows up where it can do the least harm.</p><p>If one of them fails, you go back to the first card.</p>'},

 {title:'The first hover',say:'<p>The place is clear. Nobody is inside the cones, and you stand well back. The first flight after a repair is a <b>hover test</b>. It is low, short and boring. That is how it should be.</p>',
  scene:{read:['high']},start:at('hover'),view:look(1,3.6,0,-14,12,12),
  slide:{ask:'Climb to a good height for the test.',label:'Height',min:0,max:4,step:.1,from:0,digits:1,unit:'m',best:1,on:v=>H.fly(v),goal:v=>v<.05?'':v<.8-1e-6?'That is hardly off the ground. Would you see it drift there?':v>1.2+1e-6?'If it stops now, how hard does it fall? Come lower.':true},
  async play(c){let was=0;c.tell('Small moves: forward, back, left, right.');await c.go(4200,t=>{const d=(t-was)*60;was=t;for(const n of [1,2,3,4])H.D4.spin(n,d);const e=Math.sin(t*Math.PI*2)*(t<.5?1:0),f=Math.sin(t*Math.PI*2)*(t>=.5?1:0);H.flyer.rotation.set(e*.12,0,f*.12);H.flyer.position.x=-f*.5;H.flyer.position.z=e*.5;shade()});c.tell('It holds still. No shake, no drift. Thirty seconds, then land.');await c.wait(2000)},
  why:'<p>About <b>1 meter</b>, some 3 feet. High enough to see how it holds, low enough for a soft fall. Watch, listen, and try small moves. If it starts to rock or shake, <b>land at once</b>.</p><p class="realWarn">Stand well back from the drone. Glasses on. Nobody walks up until the props have stopped and the motors are disarmed.</p>'},

 {title:'Write it down',say:'<p>The drone flies. One thing is left. Next month somebody else may open this case, and that person knows only what the log says. Here are three entries for the motor 3 job.</p>',
  scene:{read:[]},start:at('entries'),view:look(.55,1.8,.1,0,56,11.6),
  pick:{ask:'Tap the entry that helps the next person.',want:'fltNoteB',hint:'Which one says what was wrong, what was done and how it was proved?',hints:{fltNoteA:'What was fixed? Could you find the spot from this?',fltNoteC:'Most of those parts were good. Does this entry say what the cause was?'},list:['fltNoteA','fltNoteB','fltNoteC']},
  async play(c){await c.fly(look(.1,1.9,.1,0,60,5.2));c.tell('Symptom, cause, repair, proof, hours.');await c.wait(2600)},
  why:'<p>Entry B has it all: the <b>symptom</b>, the <b>cause</b>, the <b>repair</b>, the <b>proof</b> and the flight hours. If motor 3 acts up again, the next technician starts at wire C.</p><p>The FAA’s guide says that such records help you plan. Over time you see what wears out, and when.</p>'}
 ]});
})();
