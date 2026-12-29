/* Ground handling and hangar safety. The models are in rig/gear/ground-handling.js and the airplanes in rig/gear/how-it-flies.js. The deeper pages, the follow-up questions and the sources are in extra/ground-handling.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const now={angle:0,hours:8};
const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),ease=t=>t*t*(3-2*t);
const PATH=[[-6.6,6.6],[-1.2,9.1],[1.9,8.9],[2.05,2.1]];
const L={
 slug:'ground-handling',title:'Ground handling and hangar safety',watch:'Watch the ramp.',look:'day',
 view:look(-1,1.4,3,-30,24,22),
 reads:{angle:['Tow bar angle',()=>now.angle,0,'°',()=>now.angle>45?'bad':now.angle>=40?'good':'']},
 build(c){H=c.data.H=Rig.Gear['ground-handling']();c.rig.add(H.group);H.attach(c.rig);H.scene('ramp')},
 done:'You can move around an airplane and keep people whole.',
 end:'<p>Most injuries on a ramp need no bad luck. Somebody walks where a propeller turns, trusts a jack without its lock, or skips one cable.</p><p>So the habits come first: <b>be seen, block it, bond it, lock it</b>. When something is wrong, anybody on the team may call stop.</p>',
 stops:[
 {title:'The way to the door',say:'<p>You stand by the fuel truck’s place and have to go to the cabin door. The engines are off. The red circles show where the propellers turn. That is the <b>propeller zone</b>.</p>',
  start:at('ramp',{show:['props','ways'],walker:[-6.9,0,6.9,1.4]}),view:look(-1.4,.9,4.6,-26,40,21),
  pick:{ask:'Tap the path you take.',want:'wayC',hint:'Look at what each path passes. Where could something start to move?',hints:{wayA:'It runs between the nose and the propeller, through the red zone. What if someone turns a switch in there?',wayB:'It is short, but it goes right behind the propeller and under the wing. Can the people at the airplane see you there?'},list:['wayC','wayA','wayB']},
  async play(c){let d=[];for(let i=1;i<PATH.length;i++)d.push(Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]));const L=d.reduce((a,b)=>a+b);c.tell('Wide around the wing tip, then up to the door from behind.');await c.go(4200,t=>{let s=t*L,i=0;while(i<d.length-1&&s>d[i])s-=d[i++];const a=PATH[i],b=PATH[i+1],f=Math.min(1,s/d[i]);H.walkerG.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f);H.walkerG.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);c.rig.shade()});await c.wait(1500)},
  why:'<p>Walk <b>around</b> the wing tip and come from behind the wing. You stay out of the propeller zone the whole way.</p><p>Treat every propeller as if it could start. A turning propeller is almost invisible, and a pilot cannot be sure to see you.</p>'},

 {title:'Two engines are running',say:'<p>This jet will not shut down. You have to wait for the pilot. A jet engine pulls air in at the front and blows it out hot at the back.</p>',
  start:at('jet',{show:['air'],helper:[-6.6,0,6.2,1.9]}),view:look(1.2,1.6,0,-24,40,26),
  place:{ask:'Put yourself where you can wait safely.',tool:()=>H.helper,reach:1.5,spots:()=>({front:[-1.2,0,2.6],behind:[9,0,1.6],ahead:[-7.2,0,3.4]}),names:{front:'In front of the left engine',behind:'Behind the engines',ahead:'Ahead and to the left, where the pilot sees you'},want:'ahead',hint:'Follow the blue and the orange lines. Where is still air?',hints:{front:'The blue lines run into the engine. What would they do to a loose cap, or to you?',behind:'The orange lines are hot and fast. What happens to a person there?'}},
  async play(c){H.show('zones');c.tell('Red: the engine sucks in. Orange: the engine blows out.');await c.fly(look(1.4,1,0,-10,66,27));await c.wait(3000)},
  why:'<p>In front of a turbine engine the pressure is <b>low</b>, and loose things fly into it: caps, rags, people. Behind it, the <b>exhaust</b> throws things far.</p><p>Stay ahead and to the left, in the pilot’s view. How far the zones reach stands in the maintenance manual. They grow a lot with power.</p>'},

 {title:'Block the wheels',say:'<p>The airplane is parked. A <b>chock</b> is a wedge that keeps a wheel from rolling. The right side is done. On the left main wheel, one chock is in place and you hold the other.</p>',
  start:at('ramp',{show:['chocks'],chock:[2.5,.012,5]}),view:look(.7,.6,2.9,24,20,7.6),
  place:{ask:'Put the last chock where it belongs.',tool:()=>H.chock,reach:.6,spots:()=>({behind:[.84,.012,2.62],beside:[.42,.012,3.25],nose:[-1.1,.012,2.62]}),names:{behind:'Behind the left main wheel',beside:'Beside the tire',nose:'In front of the other chock'},want:'behind',hint:'One chock stops it from rolling forward. What about the other way?',hints:{beside:'Can a wheel roll sideways?',nose:'That way is blocked already. Which way is still open?'}},
  async play(c){H.chock.position.set(.84,.012,2.62);H.chock.rotation.y=0;c.rig.shade();c.tell('Snug at the front and at the back.');await c.fly(look(.5,.5,2.7,14,12,5));await c.wait(2400)},
  why:'<p>Chocks go <b>in front of and behind</b> the main wheels, on both sides. Wind can push an airplane either way.</p><p>Put them on when the engines have stopped, and come in from outside the propeller zone. Brakes are no replacement. They can lose their pressure.</p>'},

 {title:'How far may it turn?',say:'<p>The <b>tow bar</b> joins the tug to the nose wheel. The nose gear can turn only so far. On this training airplane the limit is 45 degrees to each side. The red marks show it.</p>',
  scene:{read:['angle']},start(){now.angle=0;H.scene('ramp',{show:['tow','limit']})},view:look(-5,.4,.6,-30,58,14),
  slide:{ask:'Turn as sharply as this airplane allows.',label:'Tow bar angle',min:0,max:75,step:5,from:0,digits:0,unit:'°',best:45,on:v=>{now.angle=v;H.steer(v)},goal:v=>v>45?'Past the red mark. Something in the nose gear bends or breaks there. Come back.':v>=40?true:v<1?'':'You still have room. How far is the red mark?'},
  async play(c){await c.fly(look(-1.5,.5,0,-20,70,24));c.tell('The nose follows the bar. The wing tips swing wide.');await c.go(3400,t=>H.pull(24*ease(t)));await c.wait(2000)},
  why:'<p>Turning past the limit bends the steering. You often see <b>nothing</b> from outside, so report it even if it looks fine.</p><p>Many airplanes also need the nose gear <b>scissors</b> set to full swivel before the tow. They are set back afterward, or the pilot cannot steer.</p>'},

 {title:'Who watches the wing?',say:'<p>The tug pulls the airplane past a hangar door post. The driver sees the nose, but not the wing tips. A <b>wing walker</b> watches a tip and can stop the tow. The right one is at the tip already.</p>',
  start:at('ramp',{show:['tow','crew'],wingman:[-6.4,0,6,-2.1]}),view:look(-3,1.1,4,-32,30,23),
  place:{ask:'Put the second wing walker in place.',tool:()=>H.wingman,reach:1.4,spots:()=>({tip:[.2,0,9],bar:[-5.7,0,1.7],tail:[6.2,0,2.4]}),names:{tip:'At the left wing tip',bar:'Beside the tow bar',tail:'At the tail'},want:'tip',hint:'What is closest to the post?',hints:{bar:'Nobody walks between the nose wheel and the tug. The tires can roll over a foot. What needs a pair of eyes?',tail:'A tail walker helps in sharp turns and when you push it back. This tow goes straight ahead. What passes the post?'}},
  async play(c){H.wingman.position.set(.2,0,9);H.wingman.rotation.y=-2.07;c.tell('Slow as a walk. One person at each tip.');await c.go(4200,t=>H.roll(1.7*ease(t)));c.tell('Both can call stop at any time.');await c.wait(2200)},
  why:'<p>One wing walker at <b>each</b> tip. The tug goes no faster than they can walk. A qualified person sits in the pilot’s seat and works the brakes if the bar comes off.</p><p>Nobody rides on the outside, and nobody walks between the nose wheel and the tug.</p>'},

 {title:'Where the pilot can see you',say:'<p>An airplane arrives under its own power, and you will guide it in. The person who gives the hand signals is the <b>signalman</b>. The pilot sits on the left side.</p>',
  start:at('ramp',{show:['marks'],spin:26}),view:look(-1.8,1.1,1.6,-24,42,23),
  pick:{ask:'Tap the mark where the signalman stands.',want:'markB',hint:'Which side does the pilot sit on? What can this pilot see from there?',hints:{markA:'You would stand right in front of the nose, and the airplane comes toward you. Where can you give signals and still be out of the way?',markC:'That is the far side from the pilot. Which side has the better view?',markD:'That is behind the wing. Can the pilot look back there?'},list:['markB','markA','markC','markD']},
  async play(c){H.marshal.group.visible=true;H.show('sight');c.tell('You see the pilot’s eyes, so the pilot sees you.');await c.fly(look(-2.6,1.3,4.4,-44,16,14));await c.wait(3200)},
  why:'<p>Stand <b>in line with the left wing tip and a little ahead of it</b>. You are out of the way, and the pilot sees you.</p><p>There is a simple test. If you can see the pilot’s <b>eyes</b>, the pilot can see your signals.</p>'},

 {title:'One of them says stop',say:'<p>Four people give four signals. You stand where the pilot sits. Their arms are wide and slow, because the pilot is far away.</p>',
  start:at('signs'),view:look(.55,1.12,0,0,4,9.6),
  pick:{ask:'Something runs across the ramp. Tap the figure that tells the pilot to stop.',want:'signalC',hint:'Look at the arms. Which picture is a sign that says “no way through”?',hints:{signalA:'Both arms stay low and move up and down. What does that do to your speed?',signalB:'A hand moves across the throat. What should the pilot turn off?',signalD:'Both hands wave toward the body. Does that hold you back?'},list:['signalA','signalB','signalC','signalD']},
  async play(c){await c.fly(look(1.25,1.2,0,0,3,5));c.tell('Both arms crossed over the head. Stop now.');await c.wait(3000)},
  why:'<p>Arms or wands <b>crossed over the head</b> mean stop, at once. At night the lighted wands make a clear X.</p><p>Shops may use other sets of signals. What matters is that the whole team and the pilot use the <b>same</b> set. In doubt, always give stop.</p>'},

 {title:'Bring it in',say:'<p>Now you are the signalman. The airplane is far away, then close, then on its mark. Then the engines go off.</p>',
  start:at('signs'),view:look(.55,1.12,0,0,4,9.6),
  order:{ask:'Tap the signals in the order you give them: come ahead, slow down, stop, cut engines.',want:['signalD','signalA','signalC','signalB'],hint:'Say what the pilot should do next. Which arms fit?',hints:{signalA:'Low arms ask for less speed. Is it time for that?',signalB:'That ends the engines. Is the airplane on its mark yet?',signalC:'That holds the airplane where it is. Is it there yet?',signalD:'That calls the airplane toward you. Do you want that now?'}},
  async play(c){H.scene('ramp',{show:[],marshal:[-3.4,0,8,-2.5],spin:26,plane:[7,0,0],sign:'come'});await c.fly(look(-.8,1.5,2.6,-52,17,24));c.tell('Come ahead.');await c.go(3000,t=>{H.plane.position.x=7-4.6*t;c.rig.shade()});H.sign='slow';c.tell('Slow down.');await c.go(2600,t=>{H.plane.position.x=2.4-2.4*(1-(1-t)*(1-t));c.rig.shade()});H.sign='stop';H.marshal.arms('stop');c.tell('Stop.');await c.wait(1800);H.sign='cut';c.tell('Cut engines.');await c.go(2200,t=>{H.spin=26*(1-t)});H.spin=0;await c.wait(900)},
  why:'<p><b>Come ahead, slow down, stop, cut engines.</b> Make each signal big and hold it until the airplane does it.</p><p>Walk backward only after a look behind you. Chocks and hoses wait there.</p>'},

 {title:'Four cables before fuel',say:'<p>Fuel that runs through a hose makes <b>static electricity</b>. One small spark can light the vapor. Cables with metal clamps let the charge flow away. To join two metal parts is called <b>bonding</b>. To join them to the earth is called <b>grounding</b>.</p>',
  start:at('ramp',{show:['fuel']}),view:look(-2.1,.9,4.7,-14,34,11.8),
  order:{ask:'Tap the cables in order: airplane to ground, truck to ground, truck to airplane, nozzle to airplane.',want:['cableShip','cableGround','cableTruck','cableNozzle'],hint:'Read the order again and follow each cable from clamp to clamp.',hints:{cableNozzle:'The nozzle cable comes last, right before the cap opens. What has to be joined first?',cableTruck:'That one joins the truck and the airplane. Do both have their way to the earth?',cableGround:'That one is on the truck. Which cable starts at the airplane’s wheel and ends in the earth?',cableShip:'That one is on the airplane. Which one starts at the truck and ends in the earth?'}},
  async play(c){await c.fly(look(-.9,1.8,4.3,-30,30,6));c.tell('The nozzle cable is on before the cap comes off.');await c.wait(2800)},
  why:'<p>Airplane, truck, both together, then the <b>nozzle</b>. Only then open the tank. When you are done, close the cap and take the cables off in the <b>reverse</b> order.</p><p>Clamp on bare metal, never on a propeller or an antenna. Do not fuel with lightning within 5 miles.</p>'},

 {title:'Fuel on the ground',say:'<p>The tank runs over. A puddle about 6 feet across lies under the wing, and it still grows.</p>',
  start:at('ramp',{show:['fuel','spill']}),view:look(-1.9,.8,4.8,-16,32,11),
  ask:{q:'What do you do first?',a:['Start the truck and drive it away','Stop the flow, keep people away and call the airport fire crew','Wash it into the drain with water'],c:1,why:['An engine that starts can light the vapor. What feeds the puddle right now?','','Then the fuel and its vapor run through the pipes, and nobody knows where they come out. What feeds the puddle right now?']},
  async play(c){await c.fly(look(-1.9,.5,4.5,5,44,8));c.tell('No engines, no switches, no flames near it. Vapor lies low and spreads.');await c.wait(3200)},
  why:'<p><b>Stop the flow</b> first. A puddle of about 6 feet, or one that grows, is a case for the fire crew. Someone stands by with an extinguisher and keeps people out.</p><p>Report every spill, even a small one. Rags with fuel go into a metal can with a lid that closes by itself.</p>'},

 {title:'Pick the right extinguisher',say:'<p>The power cart burns inside its electrical box, and it is still switched on. A fire in live electrical equipment is a <b>Class C</b> fire. The labels show which classes each bottle is for.</p>',
  start:at('fire'),view:look(-.05,.85,.9,-4,9,6.2),
  pick:{ask:'Tap the one you use.',want:'extCo2',hint:'Look for the letter C on the label. Is it colored or crossed out?',hints:{extWater:'Water carries electricity. Where would the current go?',extPowder:'This one is made for burning metal, Class D. What burns here?'},list:['extCo2','extWater','extPowder']},
  async play(c){H.sprayAt();c.tell('Aim low, at the base of the fire. Sweep from side to side.');await c.go(3200,t=>{H.sprayAt(Math.sin(t*14)*.35);H.fireK=Math.max(0,1-t*1.15)});H.fireK=0;H.sprayAt(null);c.tell('Out. Now cut the power, and stay to watch it.');await c.wait(2200)},
  why:'<p><b>Carbon dioxide</b> takes the oxygen away and leaves no water and no dust behind. Pull the pin, stand back about 8 feet, aim at the base, squeeze and sweep.</p><p>It takes your oxygen as well. In a small closed room, get out. Fight a fire only when it is small, when you know how, and when your way out is open.</p>'},

 {title:'One jack is not safe',say:'<p>The airplane stands on three <b>jacks</b>. Each has a hydraulic ram that lifts. The red ring is the <b>safety collar</b>. It turns down until it sits on the cylinder. Then the ram cannot sink, even if the pressure is gone.</p>',
  start:at('ramp',{show:['jacks'],plane:[0,.42,0]}),view:look(-2.2,1.15,0,-38,9,13.5),
  pick:{ask:'Tap the jack you must not trust.',want:'jackNose',hint:'Compare the three red rings. Which one hangs in the air?',hints:{jackLeft:'Its red ring sits tight on the blue cylinder. What about the others?',jackRight:'Its red ring sits tight on the blue cylinder. What about the others?'},list:['jackNose','jackLeft','jackRight']},
  async play(c){await c.fly(look(-5,1,0,-30,6,4.6));c.tell('Bright steel between the ring and the cylinder. That is how far it could drop.');await c.wait(2400);const y=H.collar.position.y;await c.go(1500,t=>{H.collar.position.y=y-H.gap*ease(t);H.collar.rotation.y=-14*t;c.rig.shade()});c.tell('Turned down. Now it is locked.');await c.wait(2000)},
  why:'<p>The oil in the jack is only one seal away from nothing. The <b>collar</b> is metal on metal.</p><p>Turn it down a little at a time while you lift, and raise all jacks together. Nobody moves around in the airplane while it goes up. Use only the jack points in the manual.</p>'},

 {title:'Lock it before you reach in',say:'<p>You will change a filter in this hydraulic power cart. Somebody could start it while your hand is inside. <b>Lockout</b> means that you make this impossible.</p>',
  start:at('lock'),view:look(-.25,2.3,0,0,3,9),
  order:{ask:'Tap in order: stop the pump, switch off the power, lock and tag it, let the pressure out, try to start it.',want:['btnStop','disconnect','lockTag','bleedValve','btnTry'],hint:'Read the order again. What comes next?',hints:{lockTag:'You can lock only a switch that is off. Is it?',bleedValve:'Pressure can come back while the pump has power. What comes first?',btnTry:'That is the proof at the very end. Is everything locked and empty?',disconnect:'First stop the pump the normal way.'},on:n=>H.lockStep(n)},
  async play(c){for(const n of ['btnStop','disconnect','lockTag','bleedValve'])H.lockStep(n);c.tell('You press start. Nothing moves. Now it is safe.');await c.fly(look(.25,2.35,0,6,3,7.6));await c.wait(2800)},
  why:'<p>The <b>try</b> at the end is the proof. Without it you only believe that you turned off the right switch.</p><p>The lock is yours, and only <b>you</b> take it off. Each person who works on the machine puts on a lock of their own.</p>'},

 {title:'How long can your ears take it?',say:'<p>Loud noise kills hearing without pain, and it does not come back. This ramp has 100 <b>dBA</b>, the unit for loudness as the ear hears it. The law sets how long you may stay in it without protection.</p>',
  start(){now.hours=8;H.scene('noise')},view:look(-.1,2.35,0,0,3,8.4),
  slide:{ask:'The limit at 90 dBA is 8 hours. Every 5 dBA more cuts the time in half. Set the limit for 100.',label:'Time without protection',min:.5,max:8,step:.5,from:8,digits:1,unit:'h',best:2,on:v=>{now.hours=v;H.noise({hours:v})},goal:v=>v===2?true:v===8?'':v>2?'Too long. From 90 to 95 is one step of 5. How many steps is it to 100?':'You are on the safe side, but the limit is longer. 8 hours, cut in half twice?'},
  async play(c){for(const [d,m,t] of [[105,1,'105 dBA: one hour.'],[110,.5,'110 dBA: half an hour.'],[115,.25,'115 dBA: a quarter of an hour.']]){H.noise({db:d,max:m,hours:m});c.tell(t);await c.wait(1700)}},
  why:'<p>8, then 4, then <b>2 hours</b>. So wear ear muffs or plugs on the ramp and with rivet guns, from the first minute.</p><p>Glasses belong to it too. Fuel, wire ends and dust blown by an engine find an eye fast.</p>'}
 ]};
for(const s of L.stops)s.scene??={read:[]};   // the tow bar reading belongs to one step
Rig.lesson(L);
})();
