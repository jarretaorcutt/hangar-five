/* Weight and balance. The models are in rig/gear/weight-balance.js and the airplane in rig/gear/how-it-flies.js. The deeper pages, the follow-up questions and the sources are in extra/weight-balance.js.
   Every weight and arm belongs to one training airplane. They work out exactly.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;
const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t);
const CREW={pilots:true,people:true},BEAM=look(-.8,3.75,0,0,3,15.2),CHART=look(-1.5,5.3,0,0,2,10.5);
const cg=()=>H?.now?.cg,L={
 slug:'weight-balance',title:'Weight and balance',watch:'Watch the balance.',look:'shop',
 view:look(-1.6,1.3,1.5,-26,20,20),
 reads:{w:['Weight',()=>H?.now?.w??0,0,' lb',()=>H?.now?.w>9000?'bad':'good'],cg:['Center of gravity',()=>cg()??0,1,' in',()=>H?.now?.ok?'good':'bad']},
 build(c){H=c.data.H=Rig.Gear['weight-balance']();c.rig.add(H.group);H.attach(c.rig);H.scene('weigh')},
 done:'You can weigh an airplane, load it and prove that it balances.',
 end:'<p>You weighed it, found the point where it balances, loaded it, and kept that point between the limits.</p><p>All of it is one idea: <b>weight times distance</b>. Whoever changes an airplane does this sum again and signs for it.</p>',
 stops:[
 {title:'What does not belong?',say:'<p>Today the airplane is weighed empty. <b>Empty weight</b> counts the airplane and the equipment on its list. It is clean, the fuel is drained, and the hangar doors are shut.</p>',
  start:at('weigh',{show:['toolbox']}),view:look(-.9,1.2,1.4,-26,24,17),
  pick:{ask:'Tap the thing that must go before you weigh.',want:'toolbox',hint:'Which of these would you not find on the airplane’s equipment list?',hints:{propL:'The propeller flies with the airplane. What stays behind in the hangar?',cabinDoor:'The door is part of the airplane. What stays behind in the hangar?',noseGear:'The nose gear is part of the airplane. What stays behind in the hangar?'},list:['toolbox','propL','cabinDoor','noseGear']},
  async play(c){await c.fly(look(-.6,1.8,4.2,-14,24,8));await c.wait(500);H.scene('weigh');c.tell('Off the wing. Now look in the cabin and the bag bays too.');await c.wait(2600)},
  why:'<p>A forgotten <b>toolbox</b> becomes part of the empty weight on paper. From then on, every load is worked out wrong.</p><p>Wind moves the scale, so the airplane is weighed in a closed hangar.</p>'},

 {title:'Make it level',say:'<p>The nose hangs low. All distances are right only when the airplane is <b>level</b>. A spirit level lies on two lugs at the side. Air in the nose strut lifts the nose.</p>',
  start:at('weigh',{psi:100}),view:look(2.2,1.95,1.2,-4,8,3.4),
  slide:{ask:'Bring the bubble to the middle.',label:'Air in the nose strut',min:100,max:200,step:5,from:100,digits:0,unit:'psi',best:160,on:v=>H.psi(v),goal:v=>v>165?'Now the nose is too high. Which way did the bubble go?':v>=155?true:v<=100?'':'The bubble still sits toward the tail. Does the nose need to go up or down?'},
  async play(c){c.tell('The bubble rests between the lines.');await c.wait(1200);await c.fly(look(-.8,1.3,1,-8,8,17));c.tell('The whole airplane is level now.');await c.wait(2400)},
  why:'<p>A bubble goes to the <b>high</b> end. When it rests in the middle, both ends are at the same height.</p><p>The data sheet of the airplane says where the level goes. The pressure here belongs to this training airplane.</p>'},

 {title:'Not all of it is airplane',say:'<p>One scale stands under each wheel. The brakes are off, so something has to keep the airplane from rolling. The scale weighs that too.</p>',
  start:at('weigh',{ind:false}),view:look(-.3,.6,2.7,-14,14,5.2),
  pick:{ask:'Tap what you have to subtract.',want:'chocksL',hint:'What stands on this scale and does not fly along?',hints:{mainGearL:'The wheel flies along. What stands beside it on the scale?',scaleL:'A scale does not weigh itself. It is set to zero first. What stands on it?',wingL:'The wing belongs to the airplane. What stands on the scale beside the wheel?'},list:['chocksL','mainGearL','scaleL','wingL']},
  async play(c){H.scene('weigh');await c.fly(look(-1.4,.8,3.6,-12,14,7.4));c.tell('16 pounds of chocks at each main wheel, 10 at the nose.');await c.wait(3000)},
  why:'<p>The <b>chocks</b> stand on the scale. Everything there that is not airplane is called <b>tare</b>. You weigh it alone and subtract it.</p>'},

 {title:'The real number',say:'<p>The indicator shows what presses on each scale. The tare at the left main wheel is 16 pounds.</p>',
  start:at('weigh'),view:look(-3.2,1.05,4.6,-6,6,4.6),
  ask:{q:'What does the airplane itself put on the left wheel?',a:['2,980 pounds','2,996 pounds','2,964 pounds'],c:2,why:['That still has the chocks in it. How much do they weigh?','You added the chocks. Were they part of the reading already?','']},
  async play(c){H.dial.set({net:true});c.tell('2,964 left, 2,956 right, 640 at the nose.');await c.wait(3200)},
  why:'<p>2,980 minus 16 is <b>2,964 pounds</b>. That is the <b>net weight</b>.</p><p>All three together make 6,560 pounds. That is the empty weight of this airplane.</p>'},

 {title:'Where do you measure from?',say:'<p>The weight is known. Now you need the distance. Every airplane has a <b>datum</b>: a line from which all distances are measured. The data sheet of this one says: the tip of the nose.</p>',
  start:at('weigh',{bob:[-6.4,0,2.6]}),view:look(-4.3,1,.9,-24,14,10.5),
  place:{ask:'Hang the plumb bob at the datum.',tool:()=>H.bob,reach:.8,spots:()=>({tip:[-6.01,0,0],nosewheel:[-4.15,0,.75],wing:[-1.05,0,2.9]}),names:{tip:'At the tip of the nose',nosewheel:'Beside the nose wheel',wing:'At the front edge of the wing'},want:'tip',hint:'Read what the data sheet says.',hints:{nosewheel:'You will measure to that wheel later. From where?',wing:'Some airplanes have their datum there. What does the data sheet of this one say?'}},
  async play(c){H.bob.position.set(-6.01,0,0);c.rig.shade();await c.fly(look(-5.4,.7,.3,-20,12,6.4));c.tell('The point hangs over the chalk line. That line is zero.');await c.wait(2800)},
  why:'<p>A <b>plumb bob</b> hangs straight down and brings the datum to the floor. There you can measure.</p><p>The maker may put the datum anywhere. What counts is that every distance starts at the same one.</p>'},

 {title:'Measure the arm',say:'<p>The distance from the datum to a weight is its <b>arm</b>, in inches. Measure along the floor, from the datum line to the line through the main wheels.</p>',
  start:at('weigh',{bob:[-6.01,0,0],show:['tape']}),view:look(-3.2,.55,3,-5,14,11.5),
  slide:{ask:'Pull the tape to the line at the main wheels.',label:'Tape',min:0,max:259,step:7,from:0,digits:0,unit:'in',best:231,on:v=>H.measure(v),goal:v=>v>231?'Past the line. Where does the middle of the wheel stand?':v===231?true:v<1?'':'The line is farther back. Do you see the red reel?'},
  async play(c){H.measure(231);await c.fly(look(-.25,.35,2.9,-6,14,5.2));c.tell('231 inches. The nose wheel stands at 67.');await c.wait(2800)},
  why:'<p>The main wheels stand at <b>231 inches</b>, the nose wheel at 67.</p><p>Measure to the point where the wheel presses on the scale, which is under the middle of the axle.</p>'},

 {title:'From weights to one point',say:'<p>Now you have weights and arms. Weight times arm is called <b>moment</b>. It says how strongly a weight turns the airplane.</p>',
  start:at('sheet'),view:look(-.8,3.05,0,0,2,12.6),
  order:{ask:'Tap the steps in order, until one number is left.',want:['cardTare','cardArm','cardTimes','cardAdd','cardDivide'],hint:'What do you need before you can do that?',hints:{cardTare:'The chocks are still in the numbers.',cardArm:'You have net weights now. What else belongs in the line?',cardTimes:'To multiply you need two numbers in each line. Are both there?',cardAdd:'You add up moments. Do you have them yet?',cardDivide:'You divide the total moment by the total weight. Are both totals there?'},on:n=>H.sheet.set({n:['cardTare','cardArm','cardTimes','cardAdd','cardDivide'].indexOf(n)+1})},
  async play(c){H.sheet.set({n:5});c.tell('1,410,400 divided by 6,560 is 215.0.');await c.wait(3200)},
  why:'<p>Subtract the tare, measure, multiply, add, divide. The result is the <b>center of gravity</b>: the point where the airplane balances.</p><p>For the empty airplane it lies <b>215.0 inches</b> behind the datum.</p>'},

 {title:'Does it really balance?',say:'<p>Here is the airplane from the side, with its weights on a beam. The yellow support stands at 150 inches, and the tail goes down.</p>',
  start(){H.scene('beam',{show:['wheels'],at:150});H.support(150,215)},view:look(-1.35,2.4,0,0,3,14.5),
  slide:{ask:'Move the support until the beam is level.',label:'Support',min:100,max:300,step:5,from:150,digits:0,unit:'in',best:215,on:v=>H.support(v,215),goal:v=>v>215?'Now the nose goes down. Which way back?':v===215?true:v===150?'':'The tail is still low. Is the support under the center of gravity?'},
  async play(c){H.support(215,215);c.tell('215 inches. The same as on paper.');await c.wait(2800)},
  why:'<p>640 pounds far away hold 5,920 pounds that are close: 640 × 148 and 5,920 × 16 are the same, 94,720.</p><p>So a small weight far out counts as much as a large one near the middle.</p>'},

 {title:'Where do the bags go?',say:'<p>Two pilots and four passengers are aboard. The green field in the chart is the <b>envelope</b>: inside it the airplane is safe to fly. The bags weigh 240 pounds.</p>',
  scene:{read:['w','cg']},start:at('beam',{load:CREW,bags:[1.6,.2,1.4]}),view:BEAM,
  place:{ask:'Put the bags where the airplane stays inside.',tool:()=>H.bags,reach:.8,spots:()=>({nose:[-3.72,2.05,.12],aft:[1.95,2.35,.12],tail:[3.5,2.65,.12]}),names:{nose:'In the nose bay, at 25 inches',aft:'In the aft bag bay, at 310 inches',tail:'In the tail cone, at 390 inches'},want:'aft',hint:'Weight in the nose moves the point to the left, weight in the tail to the right. How much room is there?',hints:{nose:'That gives 200.9 inches. At this weight the front limit is 201.9. Which way must the bags go?',tail:'That gives 212.1 inches. The rear limit is 211. And is the tail cone made for bags?'}},
  async play(c){H.bags.position.set(1.9,2.35,.12);const t=H.load({...CREW,bags:true,trail:[[206.48,7580],[209.65,7820]]});c.tell('7,820 pounds at 209.7 inches. Inside.');await c.fly(CHART);await c.wait(3000)},
  why:'<p>The <b>aft bay</b> gives 209.7 inches. The limits at this weight are 201.9 and 211.</p><p>Too far forward, the nose is heavy and the airplane needs more speed to land. Too far back, it stalls more easily.</p>'},

 {title:'How much fuel fits?',say:'<p>With people and bags the airplane weighs 7,820 pounds. This one may weigh 9,000 at most.</p>',
  scene:{read:['w','cg']},start:at('beam',{load:{...CREW,bags:true,fuel:0},bags:[1.9,2.35,.12]}),view:BEAM,
  slide:{ask:'Fill up as far as the limit allows.',label:'Fuel',min:0,max:1800,step:20,from:0,digits:0,unit:'lb',best:1180,on:v=>H.load({...CREW,bags:true,fuel:v}),goal:v=>v>1180?'The dot is above the green field. Too heavy. How much must come out?':v>=1160?true:v<20?'':'There is room left. How far is it to 9,000?'},
  async play(c){H.load({...CREW,bags:true,fuel:1180,trail:[[209.65,7820],[207.73,9000]]});c.tell('9,000 pounds at 207.7 inches.');await c.fly(CHART);await c.wait(2800)},
  why:'<p>9,000 minus 7,820 leaves <b>1,180 pounds</b> of fuel. The tanks can hold more, but full tanks <b>and</b> full seats are too much here.</p><p>That is normal. The pilot chooses between people, bags and fuel.</p>'},

 {title:'Where does it land?',say:'<p>On the way, 900 pounds of fuel burn. The tanks lie at 195 inches. The airplane took off with its center of gravity at 207.7.</p>',
  scene:{read:['w','cg']},start:at('beam',{show:['landing'],load:{...CREW,bags:true,fuel:1180},bags:[1.9,2.35,.12]}),view:look(-1.75,5.2,0,0,2,11.5),
  pick:{ask:'Tap the point where the airplane is when it lands.',want:'landC',hint:'The weight that goes away was ahead of the dot. Which end gets lighter?',hints:{landA:'That is toward the nose. Did the nose get heavier?',landB:'That would be right if the tanks lay exactly at the center of gravity. Do they?'},list:['landA','landB','landC']},
  async play(c){await c.go(3200,t=>{const f=1180-900*ease(t);const n=H.load({...CREW,bags:true,fuel:f,under:true,trail:[[207.73,9000],[H.now.cg,H.now.w]]})});c.tell('8,100 pounds at 209.1 inches. Still inside.');await c.wait(2600)},
  why:'<p>The fuel was <b>ahead</b> of the center of gravity. When it burns, the nose gets lighter, and the point moves back to 209.1 inches.</p><p>So you check both ends of the flight, the takeoff and the landing.</p>'},

 {title:'Nobody in the back',say:'<p>One pilot flies the airplane home, with no passengers, no bags and almost no fuel. Now the point lies at 212.2 inches, behind the limit. <b>Ballast</b> is weight that you add only for balance. It goes in the nose bay.</p>',
  scene:{read:['w','cg']},start:at('beam',{load:{pilot:true,ballast:0}}),view:BEAM,
  slide:{ask:'Add as little as you need.',label:'Ballast in the nose',min:0,max:100,step:5,from:0,digits:0,unit:'lb',best:45,on:v=>H.load({pilot:true,ballast:v}),goal:v=>v>50?'Inside, but heavier than it has to be. How little is enough?':v>=45?true:v<5?'':'Still behind the limit. Does the nose need more?'},
  async play(c){H.load({pilot:true,ballast:45,trail:[[212.22,6730],[210.98,6775]]});c.tell('45 pounds in the nose. 211.0 inches, inside.');await c.fly(CHART);await c.wait(2800)},
  why:'<p>Only <b>45 pounds</b> are enough, because the nose bay is so far from the center of gravity.</p><p>The ballast is tied down and marked, so that nobody takes it out or forgets it.</p>'},

 {title:'New radio, new numbers',say:'<p>You took out a radio rack: 80 pounds at 60 inches. You put in a new radio: 20 pounds at 50 inches. The old moment was 1,410,400.</p>',
  start:at('log'),view:look(-.85,3,0,0,2,11.5),
  ask:{q:'What is the new empty weight, and where is its center of gravity?',a:['6,500 pounds at 215.0 inches','6,500 pounds at 216.4 inches','6,620 pounds at 213.9 inches'],c:1,why:['The weight is right. But 60 pounds are gone from the nose. Can the point stay where it was?','','You added both. Which one left the airplane?']},
  async play(c){H.log.set({full:true});await c.fly(look(-.4,2.9,0,0,2,9.6));c.tell('1,406,600 divided by 6,500 is 216.4.');await c.wait(3200)},
  why:'<p>Take 80 × 60 = 4,800 off the moment and add 20 × 50 = 1,000. That leaves 1,406,600. Divided by 6,500 it gives <b>216.4 inches</b>.</p><p>Less weight in the nose moves the point back.</p>'},

 {title:'One thing is missing',say:'<p>The page is ready to go into the airplane’s records. The next pilot will load the airplane with these numbers.</p>',
  start:at('log',{full:true}),view:look(-.85,3,0,0,2,11.5),
  pick:{ask:'Tap what is still missing.',want:'logSign',hint:'Read every line. Which one is empty?',hints:{logDate:'The date is there. Which line is empty?',logItems:'Items, weights and arms are there. Which line is empty?',logNew:'The new weight and its place are there. Which line is empty?',logCert:'The kind and the number are there. Who is it?'},list:['logSign','logDate','logItems','logNew','logCert']},
  async play(c){H.sign.set({on:true});c.tell('Date, items, new numbers, certificate, signature.');await c.fly(look(-.2,2.3,0,0,2,8.8));await c.wait(3000)},
  why:'<p>Without a <b>signature</b> nobody stands behind the numbers. The page also says which older page it replaces, so that nobody uses the old one.</p>'}
 ]};
for(const s of L.stops)s.scene??={read:[]};
Rig.lesson(L);
})();
