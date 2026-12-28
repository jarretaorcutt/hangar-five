/* Build a wire harness, from the bare wire to the last test. The models are in rig/gear/harness.js. The deeper pages, the follow-up questions and the sources are in extra/harness.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
/** What the two force readings show. */
const force={pull:0,push:0};
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.Harness.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
/** Move something from one place to another while the student watches. */
const slide=(c,ms,f)=>c.go(ms,f);

Rig.lesson({
 slug:'harness',title:'Build a wire harness',watch:'Watch the bench.',
 view:look(0,2,-.1,0,42,13.5),
 reads:{gap:['Bare wire showing',()=>H.gap,3,'in.',()=>H.gap>=F.gapMin-1e-6&&H.gap<=F.gapMax+1e-6?'good':'warn'],pull:['Pull',()=>force.pull,1,'lb',()=>force.pull>=F.pull22?'good':''],push:['Push',()=>force.push,1,'lb',()=>force.push>=4&&force.push<=6?'good':''],space:['Tie spacing',()=>H.gapNow,2,'in.',()=>H.gapNow<=.7501?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.harness();c.rig.add(H.group);H.attach(c.rig);H.scene('board',{label:true})},
 done:'You built a harness that passes.',
 end:'<p>Clean strip. Full crimp. Seated contact. Tight, even ties. Then the tester checks every wire.</p><p>Notice the order. Each step hides the one before it, so you check your work <b>before</b> you cover it. The best harness builders find their own mistakes first.</p>',
 stops:[
 {title:'Meet the harness',say:'<p>A wire harness is a bundle of wires, built on a bench and put into the aircraft as one piece. This one has six wires and three connectors. It lies on a <b>form board</b>, a full-size drawing with pegs.</p>',
  start:at('board',{label:true}),view:look(0,2,-.1,0,42,13.5),
  pick:{ask:'Tap the wires that leave the trunk.',want:['branch4','branch5','tieBranch','tieRest3'],hint:'Look for two wires that turn off on their own.',hints:{bundle:'That is the trunk, the main run. Where do wires leave it?',p1:'All six wires start there, together.',p2:'That is the end of the trunk.',j3:'You are at the end of it. Tap the wires that lead there.',label:'That is the harness number.'},list:['branch4','bundle','p1','p2','j3']},
  async play(c){await c.fly(look(1.6,2,.3,14,38,6.2));c.tell('Two wires turn off to J3. That spot is the breakout.');await c.wait(2800)},
  why:'<p>That is a <b>breakout</b>. Yellow and green leave the trunk and run to connector J3. Now you will build this harness, starting with one bare wire end.</p>'},

 {title:'Strip the right length',say:'<p>This is the red wire, much larger than life. The <b>contact</b> is cut open so you can see in. The wire has to reach the bottom of the barrel, and a small gap has to stay between the insulation and the barrel: 0.01 to 0.03 inch.</p>',
  scene:{read:['gap']},start:at('strip',{strip:.1}),view:look(-.3,2.25,.2,14,24,7.6),
  slide:{ask:'Set how much insulation comes off.',label:'Strip length',min:.08,max:.24,step:.005,from:.1,digits:3,unit:'in.',on:v=>H.strip(v),best:.17,goal:v=>{const g=v-.15;return g<F.gapMin-1e-6?(v<.125?'The strands do not even reach the inspection hole. Take off more.':'Close. The insulation is still tight against the barrel. Leave a small gap.'):g>F.gapMax+1e-6?'Too much bare wire. It can bend, break or touch its neighbor.':true}},
  async play(c){await c.fly(look(.35,2.3,.2,10,36,5));c.tell('Strands at the bottom, seen in the hole. A sliver of bare wire outside.');await c.wait(3000)},
  why:c=>`<p>The barrel is 0.150 inch deep and you left a gap of ${H.gap.toFixed(3)}. The gap proves that no insulation went into the barrel. The hole near the bottom proves that the wire got there.</p><p>The barrel depth is from this training contact. On the job, <b>use the strip length on the drawing</b>.</p>`},

 {title:'One bad strand',say:'<p>Three wires, just stripped. Look at every one under the magnifier before you use it. An aircraft shakes its wires on every flight, and a strand breaks first where a blade touched it.</p>',
  scene:{read:[]},start:at('wires'),view:look(0,1.95,0,0,48,9.4),
  pick:{ask:'Turn them, zoom in, and tap the one you would use.',want:'wireGood',hints:{wireNick:'Look at the top of the bare part. Two strands are cut.',wireRagged:'Strings of insulation hang over the strands. They would go into the barrel.'},hint:'Look again.',list:['wireNick','wireGood','wireRagged']},
  async play(c){await c.fly(look(1.7,2,-1.35,-12,34,3.8));c.tell('Wire 1. Two strands are cut. The rest must carry their share.');await c.wait(2800);await c.fly(look(1.7,2,1.35,-12,34,3.8));c.tell('Wire 3. Whiskers in a barrel keep metal off metal.');await c.wait(2800);await c.fly(look(.9,2,0,-8,36,5))},
  why:'<p>Wire 2 is clean: no cut, nicked or scraped strands, and a square edge on the insulation. The other two get cut off and stripped again. <b>One nicked strand is enough to reject it.</b> If the strands got loose, turn them gently back the way they were twisted.</p>'},

 {title:'What the ratchet is for',say:'<p>A crimp tool presses four steel points into the barrel. It is set for one contact and one wire size. A half-made crimp looks fine from outside and pulls apart later, so the tool has a part that will not let you stop halfway.</p>',
  start:at('tool'),view:look(.1,3.7,.1,-16,7,9.6),
  pick:{ask:'Tap the part that keeps the tool shut until the stroke is complete.',want:'ratchet',hint:'It sits between the handles, and it has teeth.',hints:{seal:'The seal shows that nobody has changed the setting.',locator:'The locator holds the contact at the right depth.',selector:'That sets how deep the points go.',handle:'You squeeze that. What decides when it opens?',indenters:'Those press the barrel. Something else holds them until they are done.'},list:['ratchet','seal','locator','selector','handle','indenters']},
  async play(c){await c.fly(look(.15,3.05,.3,-6,5,4.2));c.tell('The pawl drops into tooth after tooth. It only lets go at the end.');await slide(c,1500,t=>H.squeeze(t*.6));await c.wait(1900);await slide(c,700,t=>H.squeeze(.6*(1-t)))},
  why:'<p>The tool opens only after a <b>full cycle</b>. If you ever have to force one open, that crimp is scrap.</p><p>Look at the red seal on top too. A broken seal means that somebody may have changed the setting. The tool comes out of service, however good the crimps look.</p>'},

 {title:'Make the crimp',say:'<p>The contact is in the locator and the wire is pushed to the bottom. Hold the wire in with one hand. Keep your fingers away from the points.</p>',
  start:at('tool'),view:look(.05,4.05,.3,-30,20,5.6),
  slide:{ask:'Squeeze the handles.',label:'Handle',min:0,max:100,step:1,from:0,digits:0,unit:'%',best:100,on:v=>H.squeeze(v/100),goal:v=>v>=99?true:v<4?'':v<40?'The points only just touch the barrel. Keep going.':'The ratchet holds. The stroke is not complete.'},
  async play(c){H.done=true;c.tell('Click. The ratchet lets go.');await slide(c,900,t=>H.squeeze(1-t));await c.fly(look(0,4.36,.7,-34,24,3));c.tell('Eight small dents, spread around the barrel.');await c.wait(2600)},
  why:'<p>The points pressed the barrel into the strands so hard that the metals touch almost everywhere. A good crimp has no solder in it. <b>Never tin a wire that gets crimped</b>: solder slowly gives way under pressure and the joint works loose.</p>'},

 {title:'Judge four crimps',say:'<p>Four crimps from the same bench. Three of them get rejected. Check each one in the same order: strands in the hole, gap behind the barrel, dents in the right place.</p>',
  start:at('crimps'),view:look(-.2,2,0,0,52,10),
  pick:{ask:'Tap the one you would pass.',want:'crimpC',hint:'Zoom in and check the hole, the gap and the dents.',hints:{crimpA:'Look into its inspection hole. Do you see strands?',crimpB:'Look behind the barrel. That is far more than 0.03 inch of bare wire.',crimpD:'The dents are at the very edge of the barrel, not in the middle.'},list:['crimpA','crimpB','crimpC','crimpD']},
  async play(c){for(const [z,t] of [[-1.83,'A. The hole is empty. The wire never got to the bottom.'],[-.61,'B. Too much bare wire.'],[1.83,'D. The dents sit on the edge. The locator was wrong.']]){await c.fly(look(.3,2.05,z,-6,50,3.7));c.tell(t);await c.wait(2700)}await c.fly(look(.3,2.05,.61,-6,50,3.7));c.tell('C. Strands in the hole, a small gap, dents in the middle.');await c.wait(2200)},
  why:'<p>C passes all three checks. The others do not get squeezed again. <b>Cut the contact off and start over</b> with fresh wire. This look costs you five seconds. Finding the same fault in a finished aircraft can cost days.</p>'},

 {title:'Pull one apart',say:'<p>You cannot see inside a crimp. So before the job starts you make samples with the same tool, contact and wire, and pull them until they break. This wire is 22 AWG. By the NASA standard a 20 AWG crimp has to hold 21 pounds, a 22 holds 13 and a 24 holds 8.</p>',
  scene:{read:['pull']},start(c){force.pull=0;H.scene('pull')},view:look(0,3.05,-.1,-14,13,9.4),
  slide:{ask:'Raise the pull to the least this sample must hold.',label:'Pull',min:0,max:22,step:1,from:0,digits:0,unit:'lb',best:13,on:(v,c)=>{force.pull=v;H.pull(v)},goal:v=>v===13?true:v<2?'':v===8?'That is the number for 24 AWG. This wire is thicker.':v===21?'That is the number for 20 AWG. Read the size of this wire again.':v<13?'It holds so far. It has to hold more than that.':'It holds, but that is past the least it must hold. Go back to the number for 22 AWG.'},
  async play(c){c.tell('13 pounds, and it holds. Now go on until it breaks.');await c.wait(1900);await slide(c,2600,t=>{force.pull=13+6.4*t;H.pull(force.pull)});force.pull=19.4;H.force(19.4,'BROKE AT','#8df0b4');await slide(c,260,t=>H.snap(t));await c.fly(look(.1,3.25,-.1,-8,14,7));c.tell('19.4 pounds. The wire broke, and the crimp held on.');await c.wait(2700)},
  why:'<p>It broke at 19.4 pounds, and the least allowed is <b>13</b>. So this sample passes. Write down the number and where it broke. You do this at the start and at the end of the shift, because a tool can go bad in between.</p>'},

 {title:'Three samples',say:'<p>After lunch you pull three new samples from the same tool. They break at 18.8, 17.9 and 11.6 pounds. The least allowed is still 13. The job is due today, and 40 crimps are already done.</p>',
  scene:{read:[]},start(c){H.scene('pull');H.pull(11.6);H.force(11.6,'SAMPLE 3 BROKE AT','#ff9a86');H.snap(1)},view:look(-.2,3.3,-.2,-10,10,8.2),
  ask:{q:'What do you do?',a:['Go on. Two of three passed, and the average is 16.1','Pull a fourth sample and go on if it passes','Stop, tag the tool, and set aside the 40 crimps'],c:2,why:['An average hides a bad crimp. Each wire in the aircraft hangs on its own crimp.','One good sample does not explain the bad one. What about the 40 that this tool made?','']},
  async play(c){await c.fly(look(-.2,4.1,-.7,-6,4,4.4));c.tell('11.6 is under 13. The tool is stopped.');await c.wait(2400)},
  why:'<p>Work stops until <b>three out of three</b> pass. The crimps made since the last good test are suspect, so they are marked and checked. Telling the lead right away is the skill here. Shops keep the people who stop the line for a good reason.</p>'},

 {title:'Read the list, load the pin',say:'<p>This is the back of connector P2. Each hole is a <b>cavity</b> and has a number. Black, blue and white are in. The wire list on the right says where red goes.</p>',
  start:at('conn',{pins:[1,2,6],loose:true}),view:look(.9,3.25,.2,-6,6,10.4),
  place:{ask:'Drag the red wire to its cavity.',tool:()=>H.loose,reach:.5,tag:[0,44],turn:(k,t)=>{t.rotation.y=k?0:-.8},spots:()=>({cav3:H.hole(3),cav4:H.hole(4),cav5:H.hole(5)}),names:{cav3:'Cavity 3',cav4:'Cavity 4',cav5:'Cavity 5'},want:'cav4',hints:{cav3:'The list says P1-3 for white. Find the red row and read the last column.',cav5:'Cavity 5 stays empty here. Read the red row again.'}},
  async play(c){await c.fly(look(-.1,3.2,.4,24,12,5.6));const from=H.loose.position.z;await slide(c,1100,t=>{H.loose.position.z=from+(.3-from)*t;c.rig.shade()});H.loose.visible=false;H.pins[4].visible=true;H.plugs.visible=true;c.rig.shade();c.tell('Click. Then tug the wire lightly. It stays.');await c.wait(2800)},
  why:'<p>Red runs from P1-1 to <b>P2-4</b>. You push straight in until the contact clicks behind its clip. Cavities 3 and 5 have no wire, so they get plugs that keep water out.</p><p>The numbers on the back of a connector run the other way around from the front. Read them off the part you hold.</p>'},

 {title:'Push test every pin',say:'<p>A pin that did not click home slides back when the two connectors meet. Then the circuit is open, and nobody can see it. This is the front of P2. A size 22 contact gets a push of <b>4 to 6 pounds</b>.</p>',
  scene:{read:['push']},start(c){force.push=0;H.scene('conn',{plugs:true,push:true})},view:look(.05,3.35,-.8,156,9,7.4),
  slide:{ask:'Set the push.',label:'Push',min:0,max:12,step:.5,from:0,digits:1,unit:'lb',best:5,on:(v,c)=>{force.push=v;H.pusher.position.z=-1.75+Math.min(v,4)/4*.3;c.rig.shade()},goal:v=>v>=4&&v<=6?true:v<1?'':v<4?'Too light. A pin that is not locked could still hold against that.':'Too hard. That is the push for a bigger contact, and it can damage this one.'},
  async play(c){const p=H.pusher.position;c.tell('Red, cavity 4. It holds.');await c.wait(1700);await slide(c,900,t=>{p.z=-1.45-.35*t});await slide(c,800,t=>{p.x=H.cav[4][0]+(H.cav[6][0]-H.cav[4][0])*t;p.y=H.cav[4][1]+(H.cav[6][1]-H.cav[4][1])*t});await slide(c,600,t=>{p.z=-1.8+.35*t});c.tell('White, cavity 6. It slides back. It never locked in.');await slide(c,700,t=>{p.z=-1.45+.45*t;H.pins[6].position.z=.45*t;c.rig.shade()});await c.wait(2700)},
  why:'<p>White was not seated. It comes out with the removal tool, its clip and contact get checked, and it goes in again. Then you test it again and write it down.</p><p>Each pin gets <b>one push or one pull after it goes in</b>, not both. More tests only wear the clip.</p>'},

 {title:'How far apart are the ties?',say:'<p>The wires lie on the form board. Now <b>spot ties</b> hold them together. This bundle is under a quarter inch thick. For that size the ties may be no more than three quarters of an inch apart.</p>',
  scene:{read:['space']},start:at('board',{space:2,before:false,after:false,rest:false}),view:look(-1.9,2,-.4,0,46,6.6),
  slide:{ask:'Set the spacing.',label:'Between ties',min:.3,max:2,step:.05,from:2,digits:2,unit:'in.',best:.7,on:v=>H.space(v),goal:v=>v>.7501?(v>1.4?'Far too wide. Loose wires snag and rub.':'Closer, but still over three quarters of an inch.'):v<.4999?'That holds, but it is far more ties than you need. Use most of the space you are allowed.':true},
  async play(c){await c.fly(look(-2.4,2,-.4,-8,36,4.2));c.tell('Even spacing. The first tie sits more than an inch behind the connector.');await c.wait(2700)},
  why:c=>`<p>At ${H.gapNow.toFixed(2)} inch the bundle keeps its shape. A bundle half an inch thick may have 1.5 inches between ties, and a 1 inch bundle has 2.</p><p>The first tie stays <b>1 to 2 inches</b> behind the connector. Closer than that and it pulls the wires sideways at the pins.</p>`},

 {title:'Tie the knot',say:'<p>These ties are flat <b>lacing tape</b>, not plastic straps. Tape lies flat on the wires and weighs almost nothing. Here are three stages of the same tie, mixed up.</p>',
  scene:{read:[]},start:at('knots'),view:look(0,2.45,0,0,34,11.6),
  order:{ask:'Tap them in the order you make them.',want:['knotClove','knotSquare','knotTrim'],hint:'What has to be there before that?',hints:{knotTrim:'If you cut the ends now, there is nothing left to tie with.'}},
  async play(c){await c.fly(look(2.9,2.6,0,10,36,4.4));c.tell('Two turns that cross over themselves. A clove hitch.');await c.wait(2500);await c.fly(look(-2.9,2.7,0,-8,36,4.4));c.tell('A square knot on top locks it.');await c.wait(2500);await c.fly(look(0,2.7,0,0,36,4.4));c.tell('Trim both ends.');await c.wait(1900)},
  why:'<p><b>Clove hitch, square knot, trim.</b> The hitch grips the bundle, and the square knot keeps the hitch from working loose. Pull it snug. If the tape dents the insulation, it is too tight. If you can slide it along the bundle, it is too loose.</p>'},

 {title:'Tie at the breakout',say:'<p>The strain is highest where wires leave the trunk. There is already a tie right <b>after</b> the breakout, and one on the branch. One is still missing.</p>',
  start:at('board',{space:.68,before:false,spare:true}),view:look(-.7,2,.1,0,48,8.6),
  place:{ask:'Drag the tie to where it is missing.',tool:()=>H.spare,reach:.3,spots:()=>H.spots,names:{before:'Just before the breakout',middle:'Middle of the trunk',plug:'Against connector P1'},want:'before',hints:{middle:'The ties there already have the right spacing. Where do wires pull sideways?',plug:'That is too close to the connector. The first tie stays 1 to 2 inches behind it.'}},
  async play(c){H.spare.visible=false;H.end.before.visible=true;await c.fly(look(.8,2,-.1,10,44,4.4));c.tell('One tie before, one after. The branch cannot tear the bundle open.');await c.wait(2700)},
  why:'<p>A tie goes <b>right before and right after</b> every breakout. The branch can move without spreading the trunk, and the wires turn in an even curve. Now the label goes on, and the harness is ready for its tests.</p>'},

 {title:'Three tests, one order',say:'<p>All three connectors are plugged into the tester with mating adapters, because a hand probe can spread or bend a contact. The tester does three things. Do them in the wrong order and you can burn a harness that only had a wire in the wrong hole.</p>',
  start:at('test'),view:look(-.1,2.95,.2,-8,9,9.2),
  order:{ask:'Tap the three tests in the right order.',want:['btnCont','btnDwv','btnIr'],hint:'Think about what each test does to a wire that is wrong.',hints:{btnDwv:'That puts over a thousand volts on the harness. What do you want to know first?',btnIr:'That one comes last. It shows what the high voltage may have weakened.'},on:n=>{for(const k in H.btn)H.btn[k].position.z=k===n?.03:.07;H.screen({btnCont:{t:'1. CONTINUITY',l:['Every wire end to end','Low voltage, nothing can burn']},btnDwv:{t:'2. HIGH VOLTAGE',l:['Between all the wires','Looks for weak insulation']},btnIr:{t:'3. INSULATION',l:['500 volts, resistance read','More than 100 megohms']}}[n]);Rig.current?.rig.shade()}},
  why:'<p><b>Continuity</b> first: is every wire where the list says? Then <b>high voltage</b>, which looks for thin or damaged insulation. Then <b>insulation resistance</b>, which shows if the high voltage left a weak spot.</p><p class="realWarn">The high voltage test can kill. Hands off the harness, nobody near its ends, and a trained operator on the button.</p>'},

 {title:'Find the fault',say:'<p>The tester sends a signal down each wire from P1 and shows where it comes out. Compare what it found with the wire list.</p>',
  start(c){H.scene('test',{screen:{t:'CONTINUITY, HARNESS W1: FAIL',table:[['Red P1-1','P2-4','P2-4'],['Black P1-2','P2-1','P2-1'],['White P1-3','P2-6','P2-2'],['Blue P1-4','P2-2','P2-6'],['Yellow P1-5','J3-1','J3-1'],['Green P1-6','J3-2','J3-2']]}})},view:look(-1,3.35,-.1,-3,4,5.6),
  ask:{q:'What is wrong with this harness?',a:['A wire is broken inside the trunk','White and blue are in each other’s cavities','P1-3 and P1-4 are shorted together'],c:1,why:['A broken wire would come out nowhere. Does every signal come out somewhere?','','Shorted wires would both show up at both ends. How many places does each signal come out?']},
  async play(c){H.screen({t:'CONTINUITY, HARNESS W1: FAIL',table:[['Red P1-1','P2-4','P2-4',true],['Black P1-2','P2-1','P2-1',true],['White P1-3','P2-6','P2-2',false],['Blue P1-4','P2-2','P2-6',false],['Yellow P1-5','J3-1','J3-1',true],['Green P1-6','J3-2','J3-2',true]]});c.tell('P1-3 should come out at P2-6. It comes out at P2-2.');await c.wait(3200)},
  why:'<p>Two wires are swapped at P2. Take white and blue out with the removal tool, look at the contacts, put each in its own cavity, push test both, and <b>run the whole test again</b>. A repair is new work. It gets the same checks as the first time.</p>'}
 ]});
})();
