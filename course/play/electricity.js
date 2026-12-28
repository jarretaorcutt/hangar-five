/* Electricity and the meter: a 28 volt circuit, a multimeter, and how to find out what is wrong. The models are in rig/gear/electricity.js. The deeper pages, the follow-up questions and the sources are in extra/electricity.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=o=>()=>H.scene('bench',o),F=Rig.Electricity,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const ALL=look(0,3.35,-.2,0,11,12.6),PANEL=look(0,3.6,-.6,0,8,8.6),METER=look(4.2,3.5,.2,-7,9,6.6);
/** Let the yellow beads run around the circuit. */
const run=(c,ms,turns=1)=>c.go(ms,t=>H.flow(t*turns*.5)).then(()=>H.flow(null));

Rig.lesson({
 slug:'electricity',title:'Electricity and the meter',watch:'Watch the bench.',
 view:ALL,
 reads:{volts:['Supply',()=>H.volts,1,'V'],amps:['Current',()=>H.amps,2,'A',()=>Math.abs(H.amps-.5)<=.0101?'good':''],lamp:['At the lamp',()=>H.lampV,1,'V',()=>H.lampV>=27?'good':'warn'],drop:['Lost on the way',()=>H.drop,2,'V',()=>H.drop<=F.drop28?'good':'bad']},
 build(c){H=c.data.H=Rig.Gear.electricity();c.rig.add(H.group);H.attach(c.rig);H.scene('bench',{leads:false})},
 done:'You measured a live circuit and found its faults.',
 end:'<p>Volts are measured across a part. Amps are measured in line. Ohms are measured with the power off.</p><p>Before every reading, look at three things: <b>the dial, the jacks, the leads</b>. When you finish, turn the meter off and pull the leads out. The next person picks up a meter that is safe.</p>',
 stops:[
 {title:'Meet the circuit',say:'<p>This circuit works on 28 volts DC, like many aircraft. <b>DC</b> means that the current always flows the same way. It leaves the plus side of the supply, goes through each part and comes back on the return. That closed loop is a <b>circuit</b>.</p>',
  start:at({leads:false}),view:look(0,3.4,-.4,0,9,12.8),
  pick:{ask:'Tap the part that opens by itself when too much current flows.',want:'cb1',hint:'It protects the wire. Its button pops out.',hints:{s1:'A hand opens that one. Which part acts alone?',ds1:'The lamp uses the current. What guards the wire?',link:'You lift the link out by hand.',tb1:'Wires join there. It cannot open.',supply:'The supply pushes the current. What stops it?'},list:['cb1','s1','ds1','link','tb1','supply']},
  async play(c){await c.fly(PANEL);c.tell('The yellow beads show the current. One loop, out and back.');await run(c,4200,1.6);c.tell('Open the switch, and it stops everywhere at once.');H.set({sw:false});await c.wait(2400);H.set({sw:true});await c.wait(700)},
  why:'<p>That is the <b>circuit breaker</b>, CB1. The switch is for you. The breaker is for the wire: it opens before the wire gets too hot.</p><p>Every circuit has these four things: a source, protection, a control and a <b>load</b>. The load is the part that does the work. Here it is the lamp.</p>'},

 {title:'Push, flow and resistance',say:'<p><b>Voltage</b> is the push, in volts. <b>Current</b> is the flow, in amps. <b>Resistance</b> holds the flow back, in ohms. Ohm’s law ties them together: amps are volts divided by ohms. This lamp has 56 ohms when it glows.</p>',
  scene:{read:['volts','amps']},start:at({leads:false,volts:0}),view:look(-1.9,3.35,-.4,0,9,10.4),
  turn:{ask:'Turn up the voltage until 0.50 amp flows.',part:'supplyKnob',label:'Voltage',axis:'z',turns:4.4/(2*Math.PI),back:true,min:0,max:30,step:.5,from:0,digits:1,unit:'V',best:28,on:v=>H.set({volts:v}),goal:v=>Math.abs(H.amps-.5)<=.0101?true:v<1?'':H.amps<.5?(v<16?'The lamp hardly glows. More push gives more flow.':'Closer. You need 56 ohms times 0.50 amp.'):'That is past 0.50 amp. Turn it back a little.'},
  async play(c){await c.fly(look(-.4,2.9,-.3,0,8,5));c.tell('28 volts of push. 56 ohms hold back. Half an amp flows.');await run(c,3600,1.4);await c.wait(500)},
  why:'<p>28 volts divided by 56 ohms is <b>0.50 amp</b>. Half the push would give about half the flow. Twice the resistance would also cut the flow in half.</p><p>The 56 ohms belong to this training lamp. The law is the same for every circuit.</p>'},

 {title:'Three jacks, one home',say:'<p>A <b>multimeter</b> measures volts, amps and ohms. The holes at the bottom are <b>jacks</b>. The red lead moves from jack to jack. The black lead has one home and stays there.</p>',
  scene:{read:[]},start:at({leads:false,dial:0}),view:METER,
  pick:{ask:'Tap the jack where the black lead lives.',want:'jackCom',hint:'Read the words above the jacks. Which one is shared by every kind of measurement?',hints:{jackA:'That one is only for current, up to 10 amps.',jackmA:'That one is only for small currents.',jackV:'The red lead goes there for volts and ohms.',dial:'The dial chooses what you measure. Look below it.'},list:['jackCom','jackA','jackmA','jackV']},
  async play(c){H.set({leads:true});H.plugR.visible=H.plugK.visible=H.pr.visible=H.pk.visible=true;H.fresh();c.tell('Black in COM. Red in the jack for volts and ohms.');await c.fly(look(4.2,2.75,.4,-10,12,4.2));await c.wait(2500)},
  why:'<p><b>COM</b> means common. Every measurement uses it. Red goes to V Ω for volts, ohms and continuity.</p><p>The two jacks in the orange frame are for current. Inside the meter they are almost a straight wire. <b>That makes them the dangerous ones.</b> You will see why.</p>'},

 {title:'Set the dial',say:'<p>The dial has to match the job. The wavy line is <b>AC</b>, current that changes direction, like a wall outlet. The straight line over dots is <b>DC</b>. Omega, Ω, is ohms. The sound waves are for <b>continuity</b>: is there a path or not?</p>',
  start:at({dial:0}),view:METER,
  turn:{ask:'Turn the dial to measure our 28 volt circuit.',part:'dial',label:'Dial',axis:'z',turns:150/360,back:true,min:0,max:5,step:1,from:0,best:2,show:v=>['Off','AC volts','DC volts','Ohms','Continuity','DC amps'][Math.round(v)],on:v=>H.pick(v),goal:v=>{const i=Math.round(v);return i===2?true:['','Close. That is volts, but for current that changes direction.','','Ohms are measured with the power off. This circuit is on.','That only tells you if there is a path. How hard is the push?','That is flow. You want the push.'][i]}},
  async play(c){H.dial(2);await c.fly(look(4.2,3.9,.2,-7,9,5));c.tell('DC volts. The screen shows DC and V.');await c.wait(2600)},
  why:'<p>V with the <b>straight line</b> is DC volts. This meter finds its own range. On a meter with a range for you to choose, start at the <b>highest</b> one and step down. Then a surprise cannot hurt it.</p>'},

 {title:'Live, dead, live',say:'<p>The switch is off and you want to change the lamp. Your meter says zero. Is the circuit dead, or is the meter? A meter with a broken lead also says zero. So you test the meter too.</p>',
  start:at({sw:false,tiles:true}),view:look(.6,3.2,.1,0,14,12.2),
  order:{ask:'Tap the three tests in the right order.',want:['tileKnown','tileCircuit','tileAgain'],hint:'What must you know about the meter first?',hints:{tileCircuit:'If it says zero now, how do you know that the meter works?',tileAgain:'That one comes last. The meter could fail during the test.'},on:n=>{n==='tileCircuit'?H.probes('G','H'):H.probes('A','J')}},
  async play(c){H.probes('A','J');c.tell('28 volts, zero, 28 volts. Now the zero means something.');await c.fly(look(2,3.6,-.2,-3,9,10));await c.wait(2600)},
  why:'<p>Known source, your circuit, known source again. Technicians call it <b>live, dead, live</b>. The zero in the middle counts only if the meter was right before it <b>and</b> after it.</p><p>U.S. safety rules demand this check above 600 volts. It takes ten seconds, so do it at every voltage.</p>'},

 {title:'Volts are measured across',say:'<p>The switch is on again. A voltage is a difference between <b>two</b> points, so the meter touches both. The black probe is already on the side where current leaves the lamp.</p>',
  start(c){H.scene('bench',{black:'H'});H.pr.position.set(2.5,3.6,1.5);H.pr.rotation.set(.5,.62,0);H.fresh()},view:look(.9,3.35,-.2,0,10,11.4),
  place:{ask:'Drag the red probe to measure the voltage across the lamp.',tool:()=>H.pr,reach:.35,tag:[0,46],move:()=>H.wires(),turn:(k,t)=>{t.rotation.set(.5,.62,0);H.set({red:k?k.slice(2):null})},spots:()=>({ptA:H.at('A',.36),ptG:H.at('G',.36),ptJ:H.at('J',.36)}),names:{ptA:'Point 1',ptG:'Point 8',ptJ:'Point 10'},want:'ptG',hints:{ptA:'28.0 volts. That is what the supply gives to everything. What does the lamp alone get?',ptJ:'Zero. Both probes are on the same side of the lamp. Where does the current go in?'}},
  async play(c){H.probes('G','H');await c.fly(look(1.9,3.3,-.2,-3,9,9));c.tell('27.9 volts across the lamp. The wires took almost nothing.');await c.wait(3000)},
  why:'<p>The meter reads <b>27.9 volts</b>. It sits beside the lamp, not in the current’s path. That is called <b>in parallel</b>. The lamp keeps working while you measure.</p><p>Keep your fingers behind the guard on each probe. One slip of a metal tip between two points makes a spark.</p>'},

 {title:'Amps are measured in line',say:'<p>Current has to flow <b>through</b> the meter. So you open the circuit and let the meter close the gap. This is called <b>in series</b>. Never do it with the power on.</p>',
  start:at({}),view:look(1.4,3.1,0,0,11,11),
  order:{ask:'Tap what you change, in the right order.',want:['s1','link','plugRed'],hint:'What makes the circuit safe to open?',hints:{link:'The circuit is live. What do you do before you open it?',plugRed:'You will need that. First open the circuit, and before that make it safe.'},on:n=>{if(n==='s1')H.set({sw:false});if(n==='link'){H.set({link:false});H.takeLink(1)}if(n==='plugRed')H.set({plug:'jackA'})}},
  async play(c){H.set({sw:false,link:false,plug:'jackA'});H.takeLink(1);H.dial(5);H.probes('E','F');c.tell('Dial to DC amps. One probe on each side of the gap.');await c.wait(2300);H.set({sw:true});c.tell('Switch on. The current goes through the meter.');await run(c,3400,1.3);await c.fly(look(4.2,3.7,.2,-7,9,5.6));await c.wait(1500)},
  why:'<p>The meter reads <b>0.50 amp</b>, as Ohm’s law said. In one loop the current is the same everywhere, so you can open it at any place.</p><p>Switch off, open the circuit, red lead to 10 A, dial to amps, connect, then switch on. When you are done, switch off first. Then <b>put the red lead back in V Ω at once</b>.</p>'},

 {title:'The most common mistake',say:'<p>The last person measured current. Now you want volts. The dial says DC volts and the circuit is live. You are about to touch the lamp with both probes. Stop, and look at the meter.</p>',
  start(c){H.scene('bench',{plug:'jackA'});H.pr.position.copy(H.at('G',.95));H.pr.rotation.set(.5,.62,0);H.pk.position.copy(H.at('H',.95));H.pk.rotation.set(.62,.35,0);H.fresh()},view:look(2.1,3.2,0,-3,10,10),
  pick:{ask:'Tap the thing that is wrong.',want:['plugRed','jackA'],hint:'Check the dial, then the jacks.',hints:{dial:'DC volts is right for this circuit.',plugBlack:'Black in COM is right.',jackV:'Something should be in there. Where is it now?',probeRed:'The probe is fine. Follow its lead to the other end.',leadRed:'Follow it down to the meter. Where does it end?'},list:['plugRed','plugBlack','dial','probeRed']},
  async play(c){await c.fly(PANEL);c.tell('This is what would have happened.');await c.wait(1500);H.pr.position.copy(H.at('G',.36));H.pk.position.copy(H.at('H',.36));H.sparkAt('G');H.wires();await c.wait(260);H.sparkAt(null);H.set({cb:false,show:{m:'DC',u:'V',v:'0.0',warn:'FUSE'}});c.tell('A spark. The breaker pops, and the fuse in the meter is gone.');await c.wait(3300);H.scene('bench',{red:'G',black:'H'});await c.fly(look(2.1,3.2,0,-3,10,10));c.tell('Red lead in V \u03a9. Now it is safe.');await c.wait(1800)},
  why:'<p>The red lead was still in <b>10 A</b>. That jack is almost a straight wire. Across the lamp it makes a <b>short circuit</b>: a path with almost no resistance. A huge current flows.</p><p>Here a breaker and a fuse stop it. On a big battery the lead can burn in your hand. <b>Dial, jacks, leads. Look every time.</b></p>'},

 {title:'Find the blown fuse',say:'<p>A <b>fuse</b> has a thin metal strip inside that melts when too much current flows. These three are closed, so your eyes cannot help. They are out of the circuit. The meter is on continuity. It beeps when there is a path, and shows OL when there is none.</p>',
  start:at({power:false,dial:4,pair:true,fuses:true}),view:look(1.3,2.75,.7,0,18,9.8),
  place:{ask:'Drag the probes to the fuses until you find the blown one.',tool:()=>H.pair,reach:.4,tag:[0,46],move:()=>H.wires(),turn:k=>H.pairAt(k),spots:()=>({fuseA:H.pairSpot('fuseA'),fuseB:H.pairSpot('fuseB'),fuseC:H.pairSpot('fuseC')}),names:{fuseA:'Fuse A',fuseB:'Fuse B',fuseC:'Fuse C'},want:'fuseB',hints:{fuseA:'Beep. 0.2 ohm. There is a path, so this fuse is good. Try another one.',fuseC:'Beep. 0.2 ohm. This one is good too. Which one is left?'}},
  async play(c){c.tell('No beep, and OL on the screen. There is no path through fuse B.');await c.fly(look(1.3,2.75,.7,0,16,9));await c.wait(2800)},
  why:'<p><b>OL</b> means that the resistance is higher than the meter can show. The strip inside is melted, so the path is <b>open</b>. A good fuse shows almost zero ohms.</p><p>A fuse blows for a reason. Find out why before you put in a new one, and use the same rating.</p>'},

 {title:'Before you measure ohms',say:'<p>Now you want the resistance of the lamp. To measure ohms, the meter sends a small current from its <b>own battery</b> through the part. Right now this circuit is live at 28 volts.</p>',
  start:at({dial:3}),view:look(.1,3.3,-.1,0,10,12.8),
  pick:{ask:'Tap what you do first.',want:'supplyPower',hint:'Which one leaves no voltage anywhere on the panel?',hints:{s1:'That stops the lamp. But points 1 and 2 still have 28 volts. What removes all of it?',cb1:'A breaker is not made to be used as a switch, and point 1 stays live. What is before it?',link:'Not while it is live. What do you turn off first?',supplyKnob:'Close, but a knob can be bumped. Is there a real off?',dial:'The dial is on ohms already. What about the circuit?'},list:['supplyPower','s1','cb1','link','dial']},
  async play(c){H.set({power:false,sw:false});c.tell('Power off. Prove it is dead.');await c.wait(1700);H.set({link:false});await c.go(800,t=>H.takeLink(t));H.probes('G','H');c.tell('Link out, so the meter sees the lamp alone.');await c.fly(look(2,3.3,0,-3,10,9.6));await c.wait(3000)},
  why:'<p>Power off first. Voltage from outside gives a false reading and can ruin the meter.</p><p>Look at the screen: <b>3.8 ohms</b>, not 56. The lamp is cold. Its thin wire has far less resistance cold than hot. That is why a lamp takes a big gulp of current at the moment you switch it on.</p>'},

 {title:'Why is the lamp dim?',say:'<p>The supply gives 28 volts, but the lamp is dim. Somewhere on the way, voltage gets lost. Good metal joints lose almost nothing. So you measure from one side of a part to the other while the current flows. This is a <b>voltage drop</b> test.</p>',
  scene:{read:['lamp']},start:at({bad:true,pair:true}),view:look(1.1,3.5,-.2,0,10,10.6),
  place:{ask:'Drag both probes across the parts until you find the lost voltage.',tool:()=>H.pair,reach:.4,tag:[0,46],move:()=>H.wires(),turn:k=>H.pairAt(k),spots:()=>({cb1:H.pairSpot('cb1'),s1:H.pairSpot('s1'),tb1:H.pairSpot('tb1')}),names:{cb1:'Across the breaker',s1:'Across the switch',tb1:'Across the terminal block'},want:'tb1',hints:{cb1:'0.02 volt. The breaker is good. Go on along the wire.',s1:'0.03 volt. The switch is good. What comes next?'}},
  async play(c){await c.fly(look(1.7,4,-.4,-8,10,4.2));c.tell('Green crust on the stud. 3.18 volts are lost right here.');await c.wait(3200)},
  why:'<p>The joint takes <b>3.18 volts</b>, so the lamp gets only 24.8. The green crust is <b>corrosion</b>: metal eaten by moisture. It is a poor conductor.</p><p>The lost energy turns into heat in that small spot. A bad joint can get hot enough to damage the wire next to it. With the power off, an ohmmeter may show only a few ohms. With current flowing, the fault shows itself.</p>'},

 {title:'Clean the joint',say:'<p>Power off, nuts off, and clean the contact surfaces. Then test again with the current on. FAA guidance for a 28 volt system allows a drop of <b>1 volt</b> between the bus and the load when it runs all the time. The <b>bus</b> is the bar that feeds many circuits.</p>',
  scene:{read:['lamp','drop']},start:at({bad:true,red:'L',black:'R'}),view:look(1.5,3.65,-.3,-3,10,8.8),
  slide:{ask:'Clean until the drop is within the limit.',label:'Cleaned',min:0,max:100,step:5,from:0,digits:0,unit:'%',best:100,on:v=>H.clean(v/100),goal:v=>H.drop<=F.drop28?true:v<5?'':H.drop>2?'Still far over 1 volt. Keep going.':'Better, but still over 1 volt.'},
  async play(c){const v=H.st.dirt;await c.go(900,t=>H.clean(1-v*(1-t)));H.clean(1);c.tell('Bright metal. The joint now takes only 0.01 volt.');await c.fly(look(1.5,3.5,-.3,-3,10,10));await run(c,2600,1)},
  why:'<p>You could stop at 1 volt, but a joint that was crusted should come back to <b>bright metal</b>. Then the lamp gets 27.9 volts again.</p><p>Find out where the moisture came from. Tighten the nuts to the torque in the manual. A loose joint loses voltage the same way.</p>'},

 {title:'The breaker keeps popping',say:'<p>In another circuit with 20 AWG wire, the 7½ amp breaker popped twice today. <b>AWG</b> is wire size. A bigger number is a thinner wire. A coworker holds a 20 amp breaker and says: put this in, then it stays shut.</p>',
  scene:{read:[]},start:at({cb:false,leads:false}),view:look(-1.2,4,-.5,34,14,4.6),
  ask:{q:'What do you do?',a:['Put in the 20 amp breaker','Keep the 7½ amp breaker and look for the cause','Push it in and hold it with tape'],c:1,why:['The wire stays the same size. What would then be the weakest part of the circuit?','','The breaker is telling you something. What happens to the wire if it cannot open?']},
  async play(c){await c.fly(look(-1.6,4.25,-.4,48,14,2.7));c.tell('The white band shows that it is open. It did its job.');await c.wait(2700)},
  why:'<p>The breaker protects the <b>wire</b>. FAA guidance pairs 20 AWG copper wire with a breaker of 7½ amps. With 20 amps the breaker stays shut and the wire becomes the fuse, inside a bundle, behind a panel.</p><p>A breaker that opens again and again means a fault: a short, a rubbed wire or a bad load. Find it first.</p>'},

 {title:'Follow the voltage',say:'<p>Last job. The lamp is dark. The supply is on, the breaker is in and the switch handle is up. With the black probe on the return, you measured four points in a row. The readings are on the panel.</p>',
  scene:{read:[]},start:at({fault:'switch',flags:{A:'28.0 V',B:'28.0 V',C:'0.0 V',G:'0.0 V'},black:'J'}),view:look(.3,3.85,-.5,0,8,10.8),
  pick:{ask:'Tap the part that has failed.',want:'s1',hint:'Find the last place with 28 volts and the first place without. What is between them?',hints:{ds1:'No voltage reaches the lamp. So you cannot blame it yet.',cb1:'28 volts go in and 28 come out. It is closed.',tb1:'Its input is dead already. Look before it.',link:'The voltage is gone long before the link.',supply:'Point 1 has 28 volts. The supply works.',flagB:'28 volts arrive there. Where are they next?',flagC:'Nothing arrives there. What is just before it?',ptB:'28 volts arrive there. Where are they next?',ptC:'Nothing arrives there. What is just before it?'},list:['s1','cb1','tb1','link','ds1','supply']},
  async play(c){await c.fly(look(-.4,4.1,-.6,0,8,4.6));c.tell('28 volts go in. Nothing comes out. The contacts inside do not close.');await c.wait(3000);H.scene('bench',{leads:false});c.tell('A new switch with the same part number, and the lamp is back.');await c.fly(PANEL);await run(c,3000,1.2)},
  why:'<p>Voltage goes in at point 2 and does not come out at point 3. The <b>switch</b> is open inside, although its handle says on.</p><p>You did not guess and you changed one part. Start where the power is good, walk along the circuit and stop <b>where it disappears</b>. This works on a lamp, a drone and an airliner.</p>'}
 ]});
})();
