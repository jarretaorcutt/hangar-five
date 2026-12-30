/* Install and prove Remote ID: from "does this drone need it" to the check before every flight. The models are in rig/gear/remote-id.js, rig/gear/drone-build.js and rig/gear/fieldkit.js. The deeper pages, the follow-up questions and the sources are in extra/remote-id.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),F=Rig.RemoteId.FACTS,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),shade=()=>Rig.current?.rig.shade();
const GREEN='#8df0b4',AMBER='#ffcf6a',RED='#ff9a86',ease=t=>t*t*(3-2*t);
const deal=async(c,key)=>{await c.go(1400,t=>{for(const [g,a,b] of H.sets[key].cards){g.position.x=a+(b-a)*ease(t);g.position.y=.06+(b>a?.35:.7)*Math.sin(t*Math.PI)}shade()})};

Rig.lesson({
 slug:'remote-id',title:'Install and prove Remote ID',watch:'Watch the bench.',
 view:look(1,2.4,0,-12,24,13),
 reads:{tilt:['Antenna leans',()=>Math.abs(H.tilt),0,'°',()=>Math.abs(H.tilt)<=F.tilt?'good':'bad'],feet:['Distance',()=>H.feet,0,'ft',()=>H.feet<F.sight?'good':'bad']},
 build(c){H=c.data.H=Rig.Gear['remote-id']();c.rig.add(H.group);H.attach(c.rig);H.scene('who')},
 done:'The module is on the list, on the drone, in the registration, and it works.',
 end:'<p>You found out who needs Remote ID. You checked the module against the FAA list. You mounted it, powered it, registered it and tested it.</p><p>The paper and the hardware must say the same number. And the light must say <b>ready</b> before every takeoff. Miss one of these, and the drone stays on the ground.</p>',
 stops:[
 {title:'Who needs it',say:'<p><b>Remote ID</b> is a radio message that says which drone this is and where it is. The rule is about <b>registration</b>. A drone that is registered, or must be, needs Remote ID. Every drone flown for pay must be registered. A drone flown only for fun must be registered when it weighs <b>more than 0.55 pounds</b>.</p>',
  start:at('who'),view:look(.65,1.7,.1,-2,20,12.4),
  pick:{ask:'Tap the drone that may fly without Remote ID.',want:'ridWho1',hint:'Read the scale and the card. Which one does not have to be registered?',hints:{ridWho2:'It is light. But what is it flown for?',ridWho3:'It is flown for fun. What does the scale say?'},list:['ridWho1','ridWho2','ridWho3']},
  async play(c){await c.fly(look(-1.1,1.7,.1,-6,18,8.6));c.tell('Light, only for fun, and not registered.');await c.wait(2500)},
  why:'<p>Drone A is the only one. Drone B weighs the same, but it <b>earns money</b>. Drone C is too heavy.</p><p>The weight counts everything that is on the drone at takeoff. Add a camera to drone A, and it may cross 0.55 pounds.</p>'},

 {title:'Built in or added on',say:'<p>There are two kinds of equipment. A <b>standard Remote ID</b> drone has it built in by the maker. An older drone or a drone from a kit can carry a <b>broadcast module</b>, a small box that you add. A label tells you which one you have.</p>',
  start:at('pair'),view:look(.5,1.75,.1,-3,20,12.6),
  pick:{ask:'Tap the drone that needs a module.',want:'ridKit',hint:'Which label says nothing about Part 89, the Remote ID rule?',hints:{ridFactory:'Read the big green words. What does this drone already have?'},list:['ridKit','ridFactory']},
  async play(c){const m=H.newMod;m.visible=true;c.tell('This one gets a broadcast module.');await c.go(1500,t=>{m.position.y=2.9-.85*ease(t);m.rotation.y=(1-ease(t))*1.6;shade()});await c.wait(2200)},
  why:'<p>The kit drone has a registration number, and that is all. A number on the side is not Remote ID.</p><p>They do not send the same thing. A standard drone reports where the <b>pilot</b> is. A module reports where the drone <b>took off</b>. That difference comes back later in this lesson.</p>'},

 {title:'Is this one on the list?',say:'<p>The maker promises the FAA in writing that the equipment follows the rule. That paper is a <b>declaration of compliance</b>. The FAA keeps a list of the ones it accepted. The model must fit, and <b>your serial number</b> must be inside the range. The numbers here belong to this lesson.</p>',
  start:at('doc'),view:look(.6,2.3,.1,-2,17,12.4),
  pick:{ask:'Tap the row that covers this module.',want:'ridDoc3',hint:'First the model. Then find the row with 40417 between its two numbers.',hints:{ridDoc1:'The model fits. Is 40417 smaller than 40300?',ridDoc2:'The number would fit. Is the model the same?',ridDoc4:'The model fits. Does this range begin before 40417?'},list:['ridDoc1','ridDoc2','ridDoc3','ridDoc4']},
  async play(c){await c.fly(look(.8,2.5,-.3,-2,12,10.9));c.tell('BM-1. 40417 lies between 40301 and 40600.');await c.wait(2600)},
  why:'<p>Model and serial number both fit, and the row says <b>accepted</b>. Now you may install it.</p><p>Look it up <b>before you buy</b>. If a module is not on the list, you cannot make it legal. Only the maker can send in that declaration.</p>'},

 {title:'A place on the drone',say:'<p>The module must hear the GPS satellites above it and send in every direction. Carbon, metal and a battery block radio waves. And it must not disturb the <b>receiver</b> that hears your sticks. The props are off, and the battery is unplugged.</p>',
  start:at('drone'),view:look(1.1,2.5,.2,-24,22,10),
  place:{ask:'Drag the module to its place.',tool:()=>H.mod,reach:.36,tag:[0,44],spots:()=>H.modSpots(),names:{ridTop:'On top, on the free side',ridBelly:'Under the battery',ridByRx:'Beside the receiver'},want:'ridTop',hints:{ridBelly:'What is between the module and the sky down there?',ridByRx:'It is on top. But what sits a finger away, and what is its job?'}},
  async play(c){await c.fly(look(1.5,3.05,.1,-8,32,6.4));c.tell('Clear sky above. The receiver is on the other side.');await c.wait(2500)},
  why:'<p>On top, with open sky and with space to the receiver. One maker writes that even <b>4 more inches</b> between the two can make a large difference.</p><p>Clean the plate, press the pad down hard, and give the glue the time that the maker asks for. Then tug at it.</p>'},

 {title:'Stand the antenna up',say:'<p>This antenna sends its signal sideways, all around, like a thick ring. The signal is weak at the tip. The blue ring shows it. Two phones stand left and right. Somebody pushed the antenna over in the case. This maker allows a lean of <b>15 degrees</b> at most.</p>',
  scene:{read:['tilt']},start:at('wave',{tilt:75}),view:look(.85,1.5,.2,-3,16,11),
  slide:{ask:'Set the antenna so that both phones hear it well.',label:'Lean',min:-90,max:90,step:5,from:75,digits:0,unit:'°',best:0,on:v=>H.lean(v),goal:v=>Math.abs(v)<=F.tilt?true:'Look at the ring. When is it flat, so that both sides get the same?'},
  async play(c){const a=H.tilt;await c.go(700,t=>H.lean(a*(1-t)));c.tell('Upright. The ring lies flat, and both sides hear it.');await c.wait(2400)},
  why:'<p>Upright, it sends the same in every direction. Leaning over, it points its weak tip at people on one side.</p><p>The thick end is the part that sends. Keep metal and carbon away from it. And do not trade the antenna for another one. With this maker, the FAA declaration is <b>void</b> if you do.</p>'},

 {title:'Five volts, not sixteen',say:'<p>This module has no battery of its own. It runs from the drone. Its label says <b>4.75 to 15 volts</b>. A full lithium cell gives 4.2 volts, and four of them in a row give 16.8. Red is plus, black is minus.</p>',
  scene:{read:[]},start:at('power'),view:look(.6,1.75,.1,-2,28,12),
  place:{ask:'Drag the plug to the supply that fits.',tool:()=>H.lead,reach:.45,tag:[0,44],spots:()=>H.supply,names:{ridFour:'Four cell battery, 16.8 volts',ridFive:'Spare port, 5.0 volts',ridOne:'One cell battery, 4.2 volts'},want:'ridFive',hints:{ridFour:'Read the label again. What is the highest number that it takes?',ridOne:'Read the label again. What is the lowest number that it takes?'}},
  async play(c){H.mPow.led.visible=true;shade();c.tell('5 volts. The light comes on.');await c.go(1800,t=>{H.mPow.led.visible=Math.floor(t*6)%2===0;shade()});H.mPow.led.visible=true;shade();await c.wait(1500)},
  why:'<p>5.0 is inside the range. 16.8 can burn the module. 4.2 is too low.</p><p>Powered this way, it wakes up with the drone and works <b>from takeoff to shutdown</b>, as the rule asks. A module with its own battery must be charged and switched on by you, every time.</p>'},

 {title:'Do they disturb each other?',say:'<p>A new transmitter now sits close to your receiver. You test for <b>interference</b>, which means that one radio disturbs another. You do it on the ground, once, after you mount the module. These four cards are mixed up.</p>',
  start:at('cards',{set:'test'}),view:look(.65,1.75,.1,0,56,10.6),
  order:{ask:'Tap the cards in the order you do them.',want:['ridT1','ridT2','ridT3','ridT4'],hint:'Safety first. Then what works alone, then what works together.',hints:{ridT2:'The drone gets power in this test. What comes before that?',ridT3:'If something fails now, do you know which one it is?',ridT4:'Do you know yet that something is wrong?'}},
  async play(c){await deal(c,'test');c.tell('Alone first. Then together. Then you know who disturbs whom.');await c.wait(2300)},
  why:'<p>The drone and its radio work alone. The module works alone. Then all three at once. If something gets worse only <b>together</b>, they disturb each other.</p><p>Then you move the module to another place and test again. A receiver that is lost for a second is worse than a module in an ugly spot.</p>'},

 {title:'The number on the form',say:'<p>The FAA must know that this module belongs to your drone. So its number goes into the <b>registration</b>. Three labels lie here. Only one of these numbers is what the module sends in the air.</p>',
  start:at('reg'),view:look(.8,1.95,.2,-2,24,12.2),
  pick:{ask:'Tap the number that goes into the empty line.',want:'ridNum2',hint:'Which one names this one module and no other?',hints:{ridNum1:'That is the flight controller. Does it send Remote ID?',ridNum3:'That is on the right box. But is it the same on every module of this model?'},list:['ridNum1','ridNum2','ridNum3']},
  async play(c){await c.fly(look(.75,2.05,-.4,-2,16,12.4));const n='H5TR40417';for(let i=1;i<=n.length;i++){H.form(n.slice(0,i));await c.wait(130)}c.tell('Read it back, letter by letter.');await c.wait(2300)},
  why:'<p>The <b>serial number of the module</b>. The FCC ID names the kind of radio. Every module of that model has the same one.</p><p>If one letter is wrong, the drone in the air and the drone on paper are two different drones. When something in your registration changes, you have <b>14 days</b> to update it. But the serial number must be in there before you fly with it.</p>'},

 {title:'It keeps searching',say:'<p>Battery in, props still off. The module now <b>tests itself</b>, and its light tells you the result. On this one, a slow flash every 4 seconds means ready. Outdoors that usually takes less than 90 seconds. Three minutes have passed under this roof, and it is still searching.</p>',
  start:at('shed'),view:look(.1,1.6,.1,-6,20,12.4),
  ask:{q:'What do you do first?',a:['Take off. It will find its position in the air','Carry the drone out, under the open sky, and wait','Replace the module'],c:1,why:['The rule says that it must work before takeoff. Does it work now?','','Nothing says that it is broken. What stands between it and the satellites?']},
  async play(c){const p=H.mini.position,a=p.clone(),b={x:.3+2.7,y:1.6+.04+.13,z:.3};await c.go(2200,t=>{const e=ease(t);p.set(a.x+(b.x-a.x)*e,a.y+Math.sin(t*Math.PI)*.5,a.z+(1.4*Math.sin(t*Math.PI))+(b.z-a.z)*e);shade()});await c.wait(1100);const L=H.mMini.led;H.light({a:'READY',b:'Position found',c:GREEN});c.tell('One slow flash, then a pause. It is ready.');for(let i=0;i<2;i++){L.visible=true;shade();await c.wait(500);L.visible=false;shade();await c.wait(1300)}L.visible=true;shade();await c.wait(700)},
  why:'<p>A steel roof hides the satellites. Without a position there is nothing true to send. In the open it takes a minute or so.</p><p>Then take your phone. An app such as <b>Drone Scanner</b> shows what the module sends. Is the serial number right? Is the dot on the map where you stand?</p>'},

 {title:'As far as you can see',say:'<p>A module comes with a limit. The person <b>at the controls</b> must be able to see the drone the whole time. A helper who sees it is not enough. You take photos along this field. The line shows what the pilot sees. The distances belong to this training field.</p>',
  scene:{read:['feet']},start:at('sight',{feet:80}),view:look(.3,1.75,-.1,-5,28,12.8),
  slide:{ask:'Fly as far as this pilot may go from here.',label:'Distance',min:80,max:420,step:10,from:80,digits:0,unit:'ft',best:310,on:v=>H.go(v),goal:v=>v>=F.sight?'The line is red. What stands between the pilot and the drone?':v<290?'The pilot still sees it well. How far can it go before the house gets in the way?':true},
  async play(c){let was=0;const a=H.feet;c.tell('Still in sight. Here it stops and turns back.');await c.go(2000,t=>{H.cam.spin(t*60);H.go(a-90*ease(t))});await c.wait(1700)},
  why:'<p>At about 320 feet the house gets in between. The pilot stops before that, or <b>walks to a better place</b> and starts again.</p><p>Remember what a module sends: the place of <b>takeoff</b>, not the place where you stand now. If you walk away, the message does not follow you.</p>'},

 {title:'No light at all',say:'<p>Next morning. The drone has power, and its battery is full. But the module shows <b>no light</b>, and the phone app hears nothing. You are not going to fly like this. You look at the drone from close up before you blame the module.</p>',
  scene:{read:[]},start:at('drone',{on:true,loose:true,app:{t:'PHONE APP',l:[['Drone battery: full',GREEN],['Drone GPS: good',GREEN],['Remote ID: nothing',RED]]}}),view:look(1.75,3.05,-.1,-16,24,8.6),
  pick:{ask:'Tap the part that explains it.',want:'ridPlug',hint:'No light means no power. What brings the power?',hints:{ridMod:'It is dark. Could a good module look like this too?',ridBatt:'The app shows that the battery is full. Does the power reach the module?',ridGps:'That belongs to the drone, and it works. What does a light need?',ridRx:'That hears your sticks. What does the module’s light need?'},list:['ridPlug','ridMod','ridBatt','ridGps','ridRx']},
  async play(c){c.tell('Battery out. Plug in until it clicks. Tie the wires down.');await c.fly(look(1.5,2.5,.1,-6,34,5));await c.go(1200,t=>H.plugTo(t));await c.wait(500);H.m.led.visible=true;H.app({t:'PHONE APP',l:[['Drone battery: full',GREEN],['Drone GPS: good',GREEN],['Remote ID: H5TR40417',GREEN]]});shade();await c.fly(look(2.0,3.3,-.3,-14,24,9));c.tell('Battery in. The light is back, and so is the message.');await c.wait(2300)},
  why:'<p>The plug had shaken loose. Go from the outside to the inside: <b>power, plug, sky, settings</b>. The module itself comes last.</p><p>If it still fails, the drone stays on the ground. The rule gives you no "only this once". In the air it is the same: if the signal stops, you <b>land as soon as you can</b>.</p>'},

 {title:'One module, two drones',say:'<p>You fly for pay, under <b>Part 107</b>. There each drone has its own registration. Drone A is in the shop, and you want its module on drone B. A module’s number may stand on <b>one registration at a time</b>. Put the work in order.</p>',
  start:at('cards',{set:'move'}),view:look(.65,1.75,.1,0,56,10.6),
  order:{ask:'Tap the cards. Paper first, then hardware.',want:['ridV1','ridV2','ridV3','ridV4'],hint:'The number cannot be in two places. Where must it leave first?',hints:{ridV2:'Where does the number stand now? Can it be on both?',ridV3:'Paper first. Does the FAA know yet that it belongs to drone B?',ridV4:'What has to be on the drone before it can test itself?'}},
  async play(c){await deal(c,'move');c.tell('Off A. On B. Mounted. Proved.');await c.wait(2300)},
  why:'<p>Off drone A, on drone B, mounted, and then the self-test. Test for interference again too, because this is a different drone.</p><p>Someone who flies <b>only for fun</b> has it easier. They have one registration for all their drones, and one module may be listed with each of them. If you often switch for pay, a second module saves time.</p>'},

 {title:'A field without Remote ID',say:'<p>This kit drone has <b>no module</b> and no Remote ID. There is still a place for it. The FAA approves some fields where such drones may fly. The name is <b>FAA-Recognized Identification Area</b>, or FRIA. The blue line is its edge.</p>',
  start:at('fria'),view:look(.35,1.75,.1,-3,34,12.8),
  place:{ask:'Drag the drone to where it may take off.',tool:()=>H.mini,reach:.5,tag:[0,42],spots:()=>H.fria,names:{ridIn:'Inside the blue line, near the pilot',ridLot:'The parking lot',ridOver:'The grass across the road'},want:'ridIn',hints:{ridLot:'It is close and it is empty. On which side of the blue line is it?',ridOver:'It looks like the same grass. On which side of the blue line is it?'}},
  async play(c){let was=0;H.M.props(true);const p=H.mini.position,a=p.clone();c.tell('It stays inside the line. So does the pilot.');await c.go(3600,t=>{const d=(t-was)*150;was=t;for(const n of [1,2,3,4])H.M.spin(n,d);const r=1-Math.cos(t*Math.PI*2);p.y=a.y+Math.min(1,t*4,(1-t)*4)*.9;p.x=a.x+.55*Math.sin(t*Math.PI*2);p.z=a.z+.3*r;shade()});await c.wait(900)},
  why:'<p><b>Drone and pilot</b> both stay inside, and the pilot sees the drone the whole time. That is how this drone may fly without Remote ID.</p><p>It is not a place to switch your equipment off. A drone that has Remote ID must send it here too. The FAA has a map of these areas. Schools and model flying clubs can apply for one.</p>'},

 {title:'Once, or every time?',say:'<p>Here is everything you did. Most of it is done <b>once</b>, and again when something changes. One line has to be done before <b>every</b> takeoff. The rule says so.</p>',
  scene:{read:[]},start:at('list'),view:look(.35,1.75,.05,0,56,10.8),
  pick:{ask:'Tap the line for every takeoff.',want:'ridRow4',hint:'Which one can be good today and bad tomorrow?',hints:{ridRow1:'Does the list change between two flights of the same module?',ridRow2:'The number stays in the registration. What can change overnight?',ridRow3:'You repeat that after you move the module. What do you look at each time?',ridRow5:'You save them one time. What do you look at each time?'},list:['ridRow1','ridRow2','ridRow3','ridRow4','ridRow5']},
  async play(c){H.row.ridRow4.set({c:'#dff2df',r:'EVERY FLIGHT'});for(const n of [1,2,3,5]){H.row['ridRow'+n].set({k:true,r:'ONCE'});await c.wait(320)}H.row.ridRow4.set({c:'#dff2df',r:'EVERY FLIGHT',k:true});c.tell('A look at the light. It takes seconds.');await c.wait(2300)},
  why:'<p>The <b>ready light</b>. Before takeoff the pilot must make sure that the module works. Everything else holds until you change something.</p><p>Write it in your flight log with the date and the time. Keep the maker’s instructions, the list entry and the registration in one folder. If somebody asks, you can show it.</p>'}
 ]});
})();
