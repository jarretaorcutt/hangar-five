/* Tool control and loose objects, from the foam drawer to the shift change. The models are in rig/gear/tool-control.js. The deeper pages, the follow-up questions and the sources are in extra/tool-control.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
const seen={count:0};
let H=null;const at=(name,o)=>()=>H.scene(name,o),D=Rig.ToolControl.DRAWER,look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});

Rig.lesson({
 slug:'tool-control',title:'Tool control and loose objects',watch:'Watch the bench.',
 view:look(.2,1.8,0,0,56,12.6),
 reads:{count:['Your count',()=>seen.count,0,'tools',()=>seen.count===D.all?'good':'']},
 build(c){H=c.data.H=Rig.Gear['tool-control']();c.rig.add(H.group);H.attach(c.rig);H.scene('drawer')},
 done:'You kept the aircraft clean.',
 end:'<p>Count in. Tag what leaves. Carry only what the job needs. Cap what is open. Clean before you walk away. Count out.</p><p>And when the count is wrong, <b>everything stops</b> until somebody knows where the tool is. The person who says “I lost a socket” right away has done the job right.</p>',
 stops:[
 {title:'Every tool has one home',say:'<p>This is a <b>foam drawer</b>. Each tool lies in a hole cut to its shape. The top foam is black and the foam below is yellow, so an empty hole shines at you.</p><p>Three sockets are out. The one in front is the 10 mm.</p>',
  start:at('drawer',{out:[8,10,13],loose:true}),view:look(.3,1.9,.2,0,56,15),
  place:{ask:'Drag the 10 mm socket to its home.',tool:()=>H.loose,reach:.42,spots:()=>({s8:H.slot(8),s10:H.slot(10),s13:H.slot(13)}),names:{s8:'Hole marked 8',s10:'Hole marked 10',s13:'Hole marked 13'},want:'s10',hints:{s8:'Read the white number in front of the hole. Which size do you hold?',s13:'The socket would rattle in there. What number is in front of that hole?'}},
  async play(c){H.loose.visible=false;H.sock[10].visible=true;c.rig.shade();await c.fly(look(.6,2,-1.5,0,50,5));c.tell('It fits, and the number agrees.');await c.wait(1700);H.sock[8].visible=H.sock[13].visible=true;c.rig.shade();c.tell('Now no yellow shows. One look tells you that the row is full.');await c.wait(2600)},
  why:'<p>A drawer like this is called a <b>shadowbox</b>. Its marked places do one thing: they show a missing tool at once.</p><p>So a tool goes back into <b>its own</b> hole every time. A socket in the wrong hole hides the one that is gone.</p>'},

 {title:'Count in',say:'<p>You count your tools before the job starts. The number you write down now is the number you must reach at the end. Look at the whole drawer and count every tool.</p>',
  scene:{read:['count']},start(c){seen.count=0;H.scene('drawer')},view:look(.2,1.8,.1,0,60,15),
  slide:{ask:'Set the number of tools you count.',label:'Tools in the drawer',min:10,max:26,step:1,from:10,digits:0,unit:'tools',best:20,on:v=>{seen.count=v},goal:v=>v===D.all?true:v<13.5?'Count row by row. How many wrenches are there on the left?':v<D.all?'You are missing some. Did you count both short and long extension, and both pairs of pliers?':'That is too many. The ratchet and each extension are one tool each.'},
  async play(c){c.tell('Six wrenches.');await c.fly(look(-2.9,1.9,0,0,56,6.6));await c.wait(1300);c.tell('Seven sockets. That makes 13.');await c.fly(look(2,1.9,-1.7,0,52,6.4));await c.wait(1500);c.tell('Ratchet, two extensions, two screwdrivers, two pairs of pliers. That makes 20.');await c.fly(look(2,1.9,.6,0,56,7.2));await c.wait(2800)},
  why:'<p><b>Twenty.</b> You write 20 on the sheet with your name, the date and the time.</p><p>Count in groups, always in the same order. People who count the same way every time notice sooner when something is off.</p>'},

 {title:'No tool, no tag',say:'<p>Big tools hang on a <b>shadow board</b>. Each one has its outline painted behind it. When you take a tool, you hang your number tag in its place. Two tools are off the board right now.</p>',
  scene:{read:[]},start:at('board'),view:look(.3,4.4,-1,-4,6,12.4),
  pick:{ask:'Tap the empty outline that nobody can explain.',want:'shadowAdj',hint:'Two outlines are empty. What hangs on one of them?',hints:{shadowSnips:'Tag 14 hangs there. So who has the snips?',tagOn:'That tag tells you who has the snips. Look for an outline with nothing on it.',tags0:'Those are spare tags. Look at the outlines.',tags1:'Those are spare tags. Look at the outlines.',tags2:'Those are spare tags. Look at the outlines.'},list:['shadowAdj','shadowSnips','bdHammer','bdMallet','bdSquare','bdSpeed']},
  async play(c){await c.fly(look(1.9,4.9,-1,6,4,4.6));c.tell('Tag 14. One question to technician 14 and you know where the snips are.');await c.wait(2700);await c.fly(look(.1,4.9,-1,-6,4,4.6));c.tell('Nothing here. The adjustable wrench could be in any aircraft in the hangar.');await c.wait(2800)},
  why:'<p>In one accident the United States safety board looked into, an <b>adjustable wrench</b> was left on top of a helicopter rotor head. The rotor came up to full speed on the check flight, and there was a bang. The wrench had damaged a rotor blade and the tail.</p><p>The mechanics had not counted their tools after the job. A tag on a board costs two seconds.</p>'},

 {title:'Carry only what the job needs',say:'<p>Now you go to the aircraft. You take a tray with a lid, so nothing falls out on the way. The job card on the right says what this job needs.</p>',
  start:at('tray'),view:look(1.3,2.1,.1,0,52,12.6),
  pick:{ask:'Tap what must stay out of the tray.',want:'tKeys',hint:'Check each thing against the job card.',hints:{tRatchet:'The card lists it. What is in the tray and not on the card?',tSocket:'You need the 10 mm for this panel. What does the card not list?',tLight:'It is on the card. You need light inside a wing.',tJar:'The screws go in there, and it closes. What does the card not list?',jobCard:'That is your list. Compare the tray with it.'},list:['tKeys','tRatchet','tSocket','tLight','tJar']},
  async play(c){await c.fly(look(2.8,2.1,1,8,44,4.4));c.tell('Keys, coins, badges, phones. They fall out of pockets, and no list has them.');await c.wait(3000);await c.fly(look(1.1,2.1,.1,0,50,10))},
  why:'<p>Personal things stay in your locker. A lost key is worse than a lost tool, because <b>nobody counted it</b>.</p><p>Four things go out, so four things come back. A short list is easy to check inside a dark wing.</p>'},

 {title:'Close the open line',say:'<p>Panel 12 is off, and you look into the wing. Three metal lines end here. Two of them wear a red cap. One is open, and dust, chips or a washer can fall in.</p>',
  start:at('wing',{cap:true}),view:look(.6,2.7,0,-6,60,9.4),
  place:{ask:'Drag the red cap to where dirt could get into a system.',tool:()=>H.cap,reach:.4,spots:()=>H.capSpots,names:{open:'End of the middle line',low:'Front line, already capped',hole:'Hole in the rib'},want:'open',hints:{low:'That line has a cap. Which end is still dark and open?',hole:'That hole only makes the rib lighter. Where would dirt travel on to a pump or a valve?'}},
  async play(c){H.cap.visible=false;H.capOn.visible=true;c.rig.shade();await c.fly(look(.7,2.7,-.3,14,52,5));c.tell('All three ends are closed. The caps are red so that nobody forgets them.');await c.wait(2800)},
  why:'<p>The cap goes on <b>as soon as the line is open</b>, and it stays on until the line is joined again. It must be clean and it must fit. A dirty cap puts dirt in.</p><p>A rag or tape is not a cap. Threads and glue stay behind in the line.</p>'},

 {title:'Before you walk away',say:'<p>You drilled out two stuck rivets. Curls of aluminum and wire ends lie in the bay. Your lead calls you over: “Two minutes, please.” You plan to clean when the whole job is done.</p>',
  start:at('wing',{chips:true,capped:true}),view:look(.3,2.2,-.3,-4,60,6.4),
  ask:{q:'When do you clean up the chips?',a:['At the end of the job, all at once','Now, before you leave the open bay','At the end of the shift, when the sweeper comes'],c:1,why:['The job goes on for hours. Where can a chip slide to until then?','','A sweeper cleans the floor. Who looks inside this wing?']},
  async play(c){c.tell('A vacuum and a tray. No air gun, because it blows chips deeper in.');await c.go(1600,t=>{H.chips.scale.setScalar(Math.max(.001,1-t));H.chips.position.y=.9*t});H.chips.visible=false;H.chips.scale.setScalar(1);H.chips.position.y=0;c.rig.shade();await c.fly(look(.6,2.2,-.3,-4,60,5.8));await c.wait(1800)},
  why:'<p>This rule is called <b>clean as you go</b>. You clean when the work stops, when chips could move out of sight, before you leave the place alone, and at the end of the job or shift. <b>Whichever comes first.</b></p><p>Aluminum curls are sharp, and metal chips can short a connector.</p>'},

 {title:'Count out',say:'<p>The panel is back on. You carry the tray home and put everything back. Now you count again, the same way as before.</p>',
  scene:{read:['count']},start(c){seen.count=19;H.scene('drawer',{out:[10]})},view:look(.2,1.8,.1,0,60,15),
  pick:{ask:'Tap the home of the missing tool.',want:'pocket10',hint:'Which color must not show?',hints:{drawer:'You are on the foam. Which hole shines yellow?'},list:['pocket10','sock8','sock11','dRatchet','dExtS']},
  async play(c){await c.fly(look(-.1,2,-1.8,0,50,3.6));c.tell('19 of 20. The 10 mm socket did not come home.');await c.wait(2800)},
  why:'<p>You found it in one second because the hole is yellow. In a drawer with loose tools you might find out next week.</p><p>The panel is already closed. The aircraft is due on the ramp in 40 minutes. The next step decides what kind of technician you are.</p>'},

 {title:'What stops now',say:'<p>19 of 20, and the socket was last used in the left wing. A coworker says: “It is a four dollar socket. Take a new one from the store room and sign.”</p>',
  scene:{read:[]},start(c){H.scene('drawer',{out:[10]})},view:look(-.1,2,-1.6,0,50,5.2),
  ask:{q:'What do you do?',a:['Stop the work, say it out loud, and hold the aircraft','Put a new socket in the hole and look for the old one tomorrow','Finish the paperwork first, then search'],c:0,why:['','Then the drawer says 20, and nobody searches. Where is the old one?','What could happen to the aircraft while you write?']},
  async play(c){H.scene('cards');await c.fly(look(.8,4.3,-.5,0,5,8.6));c.tell('Now it is on the board, and the whole crew knows.');await c.wait(2400)},
  why:'<p><b>All work stops</b> in that area, and nobody closes, moves or starts anything. The NASA rule for critical areas says exactly that.</p><p>A new socket fills the hole in the drawer and hides the hole in the count. The old one is still somewhere.</p>'},

 {title:'Four moves in order',say:'<p>Four cards, mixed up. This is the order that this lesson’s shop works in when a tool is missing. Think about what each card needs before it can happen.</p>',
  start:at('cards'),view:look(.55,4.2,-.4,0,5,10),
  order:{ask:'Tap the cards in order.',want:['cardStop','cardTell','cardSearch','cardWrite'],hint:'What has to happen before that?',hints:{cardSearch:'People are still working in there. Can you search a place that keeps changing?',cardWrite:'You can write down how you searched only after you have searched.',cardTell:'What must not go on for even one more minute?'},on:(n)=>{const w=['cardStop','cardTell','cardSearch','cardWrite'],i=w.indexOf(n);H.cardNo[n]?.set({n:i+1})}},
  async play(c){c.tell('Stop. Tell. Search. Write.');await c.wait(2400)},
  why:'<p>First the place holds still. Then the lead knows, and can keep the aircraft on the ground and send help. Then you search. Then it goes on paper, <b>found or not found</b>.</p><p>Your shop has its own form and its own phone numbers. Learn them on the first day, not on the day you need them.</p>'},

 {title:'Look where you cannot see',say:'<p>Panel 12 is off again. You start where the socket was last used. You see the top of each part, but not behind it. An <b>inspection mirror</b> on a long handle looks around the corner, and your flashlight shines onto the mirror.</p>',
  start:at('wing',{mirror:true,lost:true,capped:true,angle:5}),view:look(1.5,4,-.1,-8,30,5.2),
  slide:{ask:'Tilt the mirror until you find the socket.',label:'Mirror tilt',min:0,max:60,step:1,from:5,digits:0,unit:'°',best:42,on:v=>H.look(v),goal:v=>v>=38&&v<=47?true:v<20?'You see the rear wall and its rivets. Tilt further, toward the floor of the bay.':v<38?'A dark gap comes up. What lies in it?':'You passed it. Tilt back a little.'},
  async play(c){c.tell('There it is, behind the stringer.');await c.wait(1900);H.mirror.visible=false;c.rig.shade();await c.fly(look(2.25,2.25,-1.6,8,56,3));c.tell('10 mm, mark K07. It is the same socket, not another one.');await c.wait(3000)},
  why:'<p>It rolled behind a <b>stringer</b>, a long rib that stiffens the skin. From above you would swear that the bay is empty.</p><p>Search in strips from one side to the other, and look at each strip from two sides. Then compare the mark on the tool with your list. Then count again: <b>20 of 20</b>.</p>'},

 {title:'In front of the fan',say:'<p>Another aircraft is waiting for its engine run. A running jet engine pulls in air so hard that loose things fly in from the ground. So somebody looks into the inlet first. The red cover is off and stands beside it.</p>',
  start:at('inlet'),view:look(1.2,3.1,.4,0,4,12),
  pick:{ask:'Tap the thing that does not belong in there.',want:'rag',hint:'Look along the lower wall.',hints:{probe:'That probe measures the air. It is built in. What is lying loose?',spinner:'The white spiral shows people that the fan turns. It belongs there.',fan:'The blades look good. Look in front of them.',liner:'You are on the wall. What lies on it?',inletCover:'The cover is out already, and that is right before a run.'},list:['rag','probe','spinner','fan','liner']},
  async play(c){await c.fly(look(-.3,1.7,.7,-10,8,4.4));c.tell('A shop towel. With the engine running it goes straight into the blades.');await c.wait(2900);H.rag.visible=false;await c.fly(look(.6,3.2,.2,0,3,7.4));c.rig.shade();c.tell('Towel out. Now turn the fan by hand and look behind each blade.');await c.go(2600,t=>{H.fan.rotation.z=-t*Math.PI*2/3});await c.wait(1000)},
  why:'<p>A helicopter crashed on a hillside on the same day that its engine had been replaced. The safety board found cloth like a <b>towel</b> in the inlet vanes and the compressor.</p><p class="realWarn">Never reach into an inlet unless the engine is locked out and your lead knows you are there. Empty your pockets first.</p>'},

 {title:'The FOD walk',say:'<p><b>FOD</b> means foreign object damage. People also use the word for the object itself. Before aircraft move, the crew walks side by side across the ramp with eyes down and picks up everything.</p>',
  start:at('ramp'),view:look(1.2,.5,.2,0,40,12.4),
  order:{ask:'You start at the bottom of the picture and walk up. Tap each object as you reach it.',want:['fWire','fBolt','fStone','fRag'],hint:'Something lies closer to you than that.',hints:{fRag:'That is the farthest one. What do you step over on the way?'}},
  async play(c){await c.fly(look(2.9,.6,-.8,12,30,5.6));c.tell('Concrete from the ramp itself. Report it, because the joint is breaking up.');await c.wait(3000);await c.fly(look(3.6,1.1,-2.4,4,24,6.6));c.tell('Everything goes into the can with the lid. The wind empties an open one.');await c.wait(2600)},
  why:'<p>Wire, bolt, concrete, cloth. Each one can cut a tire or go through an engine. The FAA handbook for mechanics names broken concrete, shop towels and safety wire as examples.</p><p>Do not only collect. <b>Ask where it came from.</b> A bolt on the ramp is missing somewhere else.</p>'},

 {title:'A report somebody can use',say:'<p>On another day a socket was not found. The search went on for two hours, and then the lost tool report was written. Four of the five lines help the next person. One line helps nobody.</p>',
  start:at('form'),view:look(.8,4.1,.4,0,8,9),
  pick:{ask:'Tap the line that has to be written again.',want:'rowSearch',hint:'Read each line as if you were not there. What can you do with it?',hints:{rowItem:'Size, drive and mark. Anybody could recognize it. Which line is empty talk?',rowPlace:'A place and a time. That tells you where to start. Which line does not?',rowFound:'“No” is honest, and it is a clear answer.',rowPlane:'You know which aircraft, and that it stays on the ground.'},list:['rowSearch','rowItem','rowPlace','rowFound','rowPlane']},
  async play(c){await c.fly(look(.8,3.9,.4,0,8,6));H.row.set({t:['Wing bays 11 to 13, mirror and light, 13:50 to 15:50.','Panels 11 and 13 opened. Borescope behind rear spar.']});c.tell('Now the next shift knows what is done, and what is left to do.');await c.wait(3200)},
  why:'<p>The report names the item and <b>how you searched</b>: which bays, which panels, with what. A <b>borescope</b> is a small camera on a cable.</p><p>If the item stays lost, a technician does not decide to fly. Managers decide, together with the safety office, and the reason is written down.</p>'},

 {title:'Hand it over',say:'<p>15:30, shift change. The job on panel 12 is half done, and the next crew takes over. The lines are capped, the bay is clean, and the sign is up. One thing on this wing is not ready.</p>',
  start:at('wing',{capped:true,hand:true}),view:look(1.5,2.6,.6,0,50,12.4),
  pick:{ask:'Tap what you have to put right before you go home.',want:'looseScrews',hint:'Which thing here has no name, no number and no lid?',hints:{bag:'Closed, with the panel number and the count. The next crew can use it.',closedTray:'Four of four, lid closed. That is ready.',placard:'It tells everybody that the work is open. It stays.',capOn:'The cap stays on until the line is joined.',capTop:'The cap stays on until the line is joined.',capLow:'The cap stays on until the line is joined.'},list:['looseScrews','bag','closedTray','placard']},
  async play(c){await c.fly(look(1.4,3.6,2.1,0,48,4.4));c.tell('Five screws. From which panel? Nobody will know tomorrow.');await c.wait(2600);await c.go(900,t=>{const o=H.screws();o.scale.setScalar(Math.max(.001,1-t))});await c.fly(look(-1.4,3.6,2.1,0,48,4.4));c.tell('Into the bag, with the right number on it: 23.');H.bagText('23 SCREWS');await c.wait(2700)},
  why:'<p>Loose parts go into a closed bag with a label: which panel, how many. Then you walk the site <b>together</b> with the next crew. Show them what is open, what is capped, and the tool count.</p><p>Words at the door get lost. Write it in the log as well.</p>'}
 ]});
})();
