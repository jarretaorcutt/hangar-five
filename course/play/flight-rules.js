/* Rules on a real job: one job from the phone call to the report, and the Part 107 rule at each stop. The models are in rig/gear/flight-rules.js. The deeper pages, the follow-up questions and the sources are in extra/flight-rules.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;

Rig.lesson({
 slug:'flight-rules',title:'Rules on a real job',watch:'Watch the job site.',
 view:look(1.2,2.7,-.3,0,8,9),
 reads:{hrs:['Since the last drink',()=>H.hours,1,'hours',()=>H.hours<8?'warn':'good'],out:['To the building',()=>H.feet,0,'ft',()=>H.feet>400?'warn':'good'],mi:['Light seen from',()=>H.miles,1,'miles',()=>H.miles<3?'warn':'good']},
 build(c){H=c.data.H=Rig.Gear['flight-rules']();c.rig.add(H.group);H.attach(c.rig);H.scene('papers')},
 done:'You can take a drone job from the first call to the last report.',
 end:'<p>Papers. Body. Drone. Place. People. Light. Then fly. If one of them says no, the job waits.</p><p>Rules change. Read the current text of Part 107 before you plan a real job.</p>',
 stops:[
 {title:'Papers before the job',say:'<p>A customer calls. They want pictures of a roof. This is work, so <b>Part 107</b> counts: the FAA rules for small drones. The pilot has a certificate, and must finish <b>training</b> again within 24 calendar months.</p>',
  scene:{read:[]},start:at('papers'),view:look(1.25,2.6,-.2,0,8,8.4),
  pick:{ask:'Tap the paper that stops this job today.',want:'rulTrain',hint:'Which of these dates is too old for today?',hints:{rulCert:'The certificate itself has no end date. What has to be done again every 24 months?',rulReg:'Compare 2028 with today. Is it still good?',rulId:'Compare 2030 with today. Is it still good?',rulToday:'This is today. Compare the four papers with it.'},list:['rulCert','rulTrain','rulReg','rulId']},
  async play(c){c.rig.mark('bad',['rulTrain']);await c.fly(look(1.1,2.6,-.2,0,6,7.8));c.tell('March 2025 plus 24 calendar months: good until the end of March 2027.');await c.wait(3000);c.tell('Today is June 10, 2027. Training first. Then the job.');await c.wait(2400)},
  why:'<p>The training ran out at the end of <b>March 2027</b>. The certificate is still yours. You may not fly under it until the training is done again.</p><p>On the job, carry your certificate and your photo ID.</p>'},

 {title:'The night before',say:'<p>Alcohol slows your eyes and hands. Under Part 107 you may not fly within <b>8 hours</b> after a drink. The pilot had a beer at <b>10 at night</b>.</p>',
  scene:{read:['hrs']},start:at('hours'),view:look(1.1,2.65,-.1,0,7,8.2),
  slide:{ask:'Move the clock to the first legal time.',label:'Hours later',min:0,max:12,step:.5,from:0,digits:1,unit:'h',best:8,on:v=>H.hour(v),goal:v=>v===8?true:v<1?'':v<8?'Not yet. How many hours must pass after the last drink?':'This is legal for the clock, but later than you need. When were the 8 hours over?'},
  async play(c){H.hour(8);await c.fly(look(1.1,2.65,-.1,-8,6,7.8));c.tell('10 at night plus 8 hours is 6 in the morning.');await c.wait(3000)},
  why:'<p><b>6:00 in the morning</b> is the earliest. But the clock is not enough. You also need less than <b>0.04 percent</b> alcohol in your blood, and no effect that you can feel. After a long night you wait longer.</p><p>This rule counts for the observer too.</p>'},

 {title:'Mark the drone',say:'<p>A drone that works under Part 107 is <b>registered</b> with the FAA. It gets a number that starts with FA. The number must be on the <b>outside</b>, where people can read it.</p>',
  scene:{read:[]},start:at('mark',{label:true}),view:look(1.4,2.15,.1,0,18,7.4),
  place:{ask:'Drag the label to its place.',tool:()=>H.label,reach:.45,tag:[0,46],spots:()=>H.mSpots,names:{hull:'On the side of the body',bay:'In the battery bay',lid:'On the lid of the case'},want:'hull',hints:{bay:'The battery covers it there. Can somebody read it from outside?',lid:'The case stays in the van. What flies?'}},
  async play(c){c.rig.mark('good',['rulLabel']);await c.fly(look(1.3,2.05,0,0,28,5));c.tell('FA00PRACTICE. Outside, whole and easy to read.');await c.wait(3000)},
  why:'<p>If the drone is lost or hurts somebody, the number leads to its owner. Look at the label before each flight. Mud and tape can hide it.</p><p>The registration lasts <b>3 years</b>. Then you renew it.</p>'},

 {title:'The signal stops',say:'<p><b>Remote ID</b> is a radio signal from the drone. It tells people nearby who it is, where it is, and where the pilot stands. This drone has it built in. It must send from <b>takeoff to shutdown</b>.</p><p>You are in the air, and your screen says: Remote ID failed.</p>',
  scene:{read:[]},start(){H.scene('rid');H.rid(false)},view:look(1.25,2.45,-.1,0,9,8),
  ask:{q:'What do you do?',a:['Finish the job, then repair it','Land as soon as you safely can','Climb, so the signal gets out'],c:1,why:['The rule asks for the signal all the way. What does that mean for the rest of this flight?','','The part in the drone has failed. Does height repair it?']},
  async play(c){c.tell('Land. The signal is part of a legal flight.');await c.go(3800,t=>{H.send(mix(1.75,.21,ease(t)));H.sender.spin(t*60)});c.rig.shade();await c.wait(900);H.rid(true);H.waves.visible=false;c.rig.shade();c.tell('On the ground you can look for the fault.');await c.wait(2200)},
  why:'<p>You must land <b>as soon as practicable</b>. That means: at the first good moment, without a new danger.</p><p>The phone shows what others can see: the drone, its height and speed, and <b>the place of the controls</b>. So people can find you and talk to you.</p>'},

 {title:'Check it before each flight',say:'<p>Before each flight the pilot must check that the drone is <b>in a condition for safe operation</b>. So look at every part, with the power off.</p>',
  scene:{read:[]},start:at('check'),view:look(1.15,2.15,.1,0,30,6.4),
  pick:{ask:'Tap the part that stops this flight.',want:'rulP3',hint:'Compare the four propellers. Is each blade as long as its partner?',hints:{rulFrame:'The body is whole. Look at the parts that turn.',rulCam:'The camera sits tight. Look at the parts that turn.',rulBatt:'The battery is full and locked. Look at the parts that turn.',rulTag:'The number is easy to read. Look at the parts that turn.',rulP1:'Both blades are whole here. What about the others?',rulP2:'Both blades are whole here. What about the others?',rulP4:'Both blades are whole here. What about the others?'},list:['rulP1','rulP2','rulP3','rulP4','rulCam','rulBatt','rulTag']},
  async play(c){c.rig.mark('bad',['rulP3']);const b=H.bad.position;await c.fly(look(b.x+1.05,b.y+1.55,b.z-.1,-10,36,3.6));c.tell('One blade is broken off. The propeller would shake the arm.');await c.wait(3200)},
  why:'<p>A broken blade pulls less on one side. The motor shakes, and more parts can fail in the air. Put on a new propeller of the type the maker names.</p><p>Then check the weather, the airspace, the people nearby, the controls and the battery. Tell the crew the plan.</p>'},

 {title:'Keep it in sight',say:'<p>The drone flies the yellow path: along the front, then along the right side. The pilot must see it <b>with their own eyes</b> all the time. Glasses are fine. A screen or binoculars do not count.</p>',
  scene:{read:[]},start:at('sight',{you:true}),view:look(1.1,2.3,.2,0,24,8.2),
  place:{ask:'Drag the pilot to a place where the whole path is in sight.',tool:()=>H.you,reach:.45,tag:[0,46],spots:()=>H.sSpots,names:{front:'In front of the middle of the building',corner:'Outside the front right corner',van:'In front of the van, with the big screen'},want:'corner',hints:{front:'You see the front well. What happens when the drone turns the corner?',van:'A screen shows a picture. Do your own eyes see the drone from here?'}},
  async play(c){H.lines.visible=true;c.rig.shade();await c.fly(look(1.2,2.3,.1,16,28,8));c.tell('From this corner both walls are open to your eyes.');await c.go(5200,t=>{H.goPath(ease(t));H.pathDrone.spin(t*70)});await c.wait(900)},
  why:'<p>You must know where the drone is, how high it is and which way it goes. You must also see other aircraft in the air around it. This is <b>visual line of sight</b>.</p><p>A <b>visual observer</b> can help you watch. The pilot must still be able to see the drone.</p>'},

 {title:'Higher than 400 feet',say:'<p>The limit is <b>400 feet</b> above the ground. Near a structure you may go higher: up to 400 feet above its top, if you stay <b>within 400 feet</b> of it. This building is 250 feet tall. The drone is at 600 feet.</p>',
  scene:{read:['out']},start:at('tall'),view:look(1.25,2.9,-.2,0,6,7.8),
  slide:{ask:'Move the drone as far from the building as the rule allows.',label:'Distance',min:50,max:650,step:25,from:50,digits:0,unit:'ft',best:400,on:v=>H.out(v),goal:v=>v===400?true:v<75?'':v<400?'You may go farther out. How wide is the space around the building?':'Out here the limit is 400 feet above the ground. How high are you?'},
  async play(c){H.out(400);H.zone.visible=true;H.low.visible=true;c.rig.shade();await c.fly(look(1.25,2.9,-.2,-10,10,7.8));c.tell('Green: the extra space. 400 feet out, and up to 250 + 400 = 650 feet.');await c.wait(3000);await c.go(1800,t=>H.out(Math.round(mix(400,540,ease(t)))));c.rig.mark('bad',['rulTallDrone']);c.tell('Outside the space, 600 feet is too high.');await c.wait(2400);c.rig.mark('bad',[]);await c.go(1500,t=>H.out(Math.round(mix(540,400,ease(t)))));c.rig.mark('good',['rulTallDrone'])},
  why:'<p>Inside <b>400 feet</b> you may fly at up to 650 feet here. So climb and come down close to the building.</p><p>This does not open closed airspace. In controlled airspace near an airport you still need FAA approval first.</p>'},

 {title:'People under the drone',say:'<p>A falling drone can kill. This drone has no label for flight over people. So it may not fly over anyone, except a person who <b>takes part</b> in the flight, or who is under a safe roof.</p>',
  scene:{read:[]},start:at('people'),view:look(1.15,2.4,0,0,12,7.8),
  pick:{ask:'Tap the person you may fly over.',want:'rulCrew',hint:'Who has a task in this flight?',hints:{rulClient:'They pay for the job. Do they have a task in the flight?',rulWalker:'Do they know that a drone is here?',rulPlaza:'Tap one of the three people.',rulOver:'Tap one of the three people.'},list:['rulCrew','rulWalker','rulClient']},
  async play(c){const p=H.over.group.position,go=async(x,y,z,ms)=>{const a=p.clone();await c.go(ms,t=>{const e=ease(t);p.set(mix(a.x,x,e),mix(a.y,y,e),mix(a.z,z,e));H.over.spin(t*60)})};c.tell('The crew member knows the plan and has a task.');await go(-1.5,2.2,.35,1600);await c.wait(1100);c.tell('Around the others you go wide.');await go(-.7,2.2,-1.2,1200);await go(2.2,2.2,-1.3,2000);c.rig.shade();await c.wait(1200)},
  why:'<p>The crew member is <b>directly participating</b>. The customer only watches. Paying for a job, or saying yes to it, is not a part in the flight.</p><p>So close the area, or wait until people have gone.</p>'},

 {title:'Cars on the street',say:'<p>Now you cross a street. The same drone, still without a label. A person in a car is a person. The rule asks: does the car <b>move</b>, and does it <b>protect</b> the person inside?</p>',
  scene:{read:[]},start:at('cars'),view:look(1.1,2.3,-.1,0,16,8.3),
  pick:{ask:'Tap the vehicle you may fly over.',want:'rulParked',hint:'Which one stands still?',hints:{rulMoving:'This car is driving. What can a falling drone do to the driver?',rulTruck:'This van is driving. What can a falling drone do to the driver?',rulStreet:'Tap one of the three vehicles.',rulCarDrone:'Tap one of the three vehicles.'},list:['rulParked','rulMoving','rulTruck']},
  async play(c){c.tell('Wait until the street is empty.');await c.go(2600,t=>{H.moving.position.x=-.25+t*t*2.4;H.truck.position.x=-1.95-t*t*.5});H.moving.visible=H.truck.visible=false;c.rig.shade();c.tell('Then cross, over the parked car or beside it.');const p=H.carDrone.group.position;await c.go(3000,t=>{p.set(mix(-2.4,1.35,ease(t)),2.1,mix(.1,-.64,ease(t)));H.carDrone.spin(t*80)});await c.wait(1200)},
  why:'<p>The parked car stands still, and its roof gives <b>reasonable protection</b>. A moving car is different. A drone that hits the glass can make the driver crash.</p><p>Beside the car is still better than over it.</p>'},

 {title:'Drones made for people',say:'<p>Some drones may fly over people who take no part. They come in <b>categories</b>. The first is very light. The next two are tested for how hard they hit, in <b>foot-pounds</b>. None may have open blades that cut skin.</p>',
  scene:{read:[]},start:at('cats',{crowd:true}),view:look(1.2,2.1,.5,0,20,8.2),
  pick:{ask:'A crowd stands at a concert. Tap the drone that may never fly over it.',want:'rulCat3',hint:'Which of the three can hit the hardest?',hints:{rulCat1:'This one weighs almost nothing. Which one hits harder?',rulCat2:'11 foot-pounds at most. Does another one hit harder?',rulCrowd:'That is the crowd. Tap one of the drones.'},list:['rulCat1','rulCat2','rulCat3']},
  async play(c){c.rig.mark('bad',['rulCat3']);await c.fly(look(1.35,2.1,.5,-8,20,8));c.tell('Category 3 may never fly over an open-air crowd.');await c.wait(3000)},
  why:'<p><b>Category 3</b> may never fly over an <b>open-air assembly</b>, such as a concert or a game. At a closed site it may fly over people who were told about it.</p><p>Categories 1 and 2 may stay over a crowd only if their Remote ID works. Look for the category label on the drone.</p>'},

 {title:'A helicopter comes',say:'<p>You hear a helicopter. It comes in low toward your field. People sit in it. A drone must give way to <b>every</b> aircraft with people on board. This is called <b>right of way</b>.</p>',
  scene:{read:[]},start:at('heli',{carry:true}),view:look(1.15,2.75,-.1,0,8,8.4),
  place:{ask:'Drag the drone to the right place.',tool:()=>H.carry,reach:.42,tag:[0,46],spots:()=>H.rSpots,names:{down:'Down, close to you',under:'In the air, under its path',over:'High above it'},want:'down',hints:{under:'The helicopter may land here. Is this well clear of it?',over:'You cannot know if it climbs. Is this well clear of it?'}},
  async play(c){const h=H.heli.position,q=H.carry.position,y=q.y;await c.go(5200,t=>{q.y=mix(y,y-.12,Math.min(1,t*3));h.set(mix(1.6,-3.4,t),mix(1.75,1.55,t),-.1);H.rotor.rotation.y=t*70;H.tail.rotation.z=t*90;H.track.visible=t<.2});H.heli.position.set(-.1,1.7,-.1);c.rig.shade();c.tell('It passes. Your drone is low and out of its way.');await c.wait(1800)},
  why:'<p>You may not pass over, under or ahead of an aircraft unless you are <b>well clear</b>. Its pilot most likely cannot see your drone.</p><p>So listen all the time. When you hear an engine, come down first. Then look for it.</p>'},

 {title:'After sunset',say:'<p>The job takes longer than planned. The sun set 20 minutes ago. The 30 minutes after sunset are <b>civil twilight</b>. Now the drone needs an <b>anti-collision light</b>: a flashing light that other pilots can see.</p>',
  scene:{read:['mi']},start:at('dusk'),view:look(1.15,2.45,0,0,10,8.8),
  slide:{ask:'Set how far away the light must be seen, at least.',label:'Seen from',min:0,max:5,step:.5,from:0,digits:1,unit:'miles',best:3,on:v=>H.shine(v),goal:v=>v===3?true:v<.5?'':v<3?'The watcher does not see it yet. How far away do they stand?':'That light is fine too, but the rule asks for less. What is the smallest number?'},
  async play(c){H.shine(3);await c.fly(look(1.2,2.45,0,-8,8,8.6));for(let i=0;i<5;i++){H.glow.visible=H.beam.visible=false;c.rig.shade();await c.wait(260);H.glow.visible=H.beam.visible=true;c.rig.shade();await c.wait(420)}c.tell('Three statute miles, and it flashes.');await c.wait(1800)},
  why:'<p><b>3 statute miles</b>. The light must flash fast enough that others can avoid the drone. The small lights on the arms are often too weak, so many pilots add a strobe.</p><p>For <b>night</b>, the pilot’s training must also cover night flight. The training since April 2021 does.</p>'},

 {title:'What you must report',say:'<p>Three things went wrong on three other jobs. The FAA wants a report when somebody is <b>seriously hurt</b> or loses <b>consciousness</b>, or when the damage to other people’s property costs more than <b>$500</b>.</p>',
  scene:{read:[]},start:at('event'),view:look(1.25,2.4,.1,0,10,8.7),
  pick:{ask:'Tap the one you must report to the FAA.',want:'rulHurt',hint:'Compare each card with the words in the rule.',hints:{rulGlass:'Compare $480 with the limit. Is it more?',rulWreck:'Whose property is this drone? Does the rule count it?'},list:['rulGlass','rulHurt','rulWreck']},
  async play(c){c.rig.mark('good',['rulHurt']);await c.fly(look(1.17,2.4,.1,-4,8,7.9));for(const t of ['A: $480 is not more than $500. No FAA report.','C: your own drone does not count toward the $500.','B: any loss of consciousness. Report it within 10 calendar days.']){c.tell(t);await c.wait(2500)}},
  why:'<p>A few seconds are enough: <b>any loss of consciousness</b> counts. You have <b>10 calendar days</b>.</p><p>Help the person first and call 911. The report comes later. You still tell the owner about the window, and your boss about all three.</p>'},

 {title:'Ask for a waiver',say:'<p>A customer wants a long flight, too far away to see the drone. For some rules the FAA can give a <b>waiver</b>: a written permission to leave the rule, if you show that the flight is still safe.</p>',
  scene:{read:[]},start:at('waive'),view:look(1.35,3.2,-.5,0,5,8.4),
  pick:{ask:'Tap the rule that can be waived.',want:'rulWSight',hint:'Which one can you replace with another safe method?',hints:{rulWAlc:'What could make a pilot with alcohol in the blood safe?',rulWCert:'What would replace the knowledge of a pilot?',rulWSafe:'What could make a broken drone safe to fly?',rulBoard:'Tap one of the four rules.'},list:['rulWSight','rulWAlc','rulWCert','rulWSafe']},
  async play(c){H.stamp.visible=true;c.rig.shade();await c.fly(look(1.2,3.2,-.5,-8,4,8));c.tell('Section 107.31 is on the list in 107.205. The other three are not.');await c.wait(3000)},
  why:'<p>The list is in section <b>107.205</b>. Sight, night light, height, people and moving vehicles are on it. Alcohol, the certificate and the condition of the drone are not.</p><p>The FAA asks you to apply at least <b>90 days</b> before the job. Until the waiver is in your hand, you fly by the normal rule.</p>'}
 ]});
})();
