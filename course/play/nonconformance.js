/* Bad parts, traceability and root cause: find one bad clip, hold it, report it, trace it both ways, find the cause at the machine and prove the fix. The models are in rig/gear/nonconformance.js. The deeper pages, the follow-up questions and the sources are in extra/nonconformance.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});

Rig.lesson({
 slug:'nonconformance',title:'Bad parts, traceability and root cause',watch:'Watch the bench.',
 view:look(.7,2.6,0,0,30,12.4),
 reads:{gap:['Hole to edge',()=>H.gap,3,'in.',()=>H.gap>=.995&&H.gap<=1.005?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.nonconformance();c.rig.add(H.group);H.attach(c.rig);H.scene('check')},
 done:'You found the cause and proved the fix.',
 end:'<p>Tag it. Set it apart. Write the facts. Let the right people decide. Then find every other part with the same problem, go to the machine, and ask why until you reach something you can change.</p><p>One bad clip led you to ten, to three lots and to one missing rule. <b>That is why shops thank the person who reports the first one.</b></p>',
 stops:[
 {title:'Find the bad part',say:'<p>These clips come from one <b>lot</b>, a group of parts made together. You measured six of the 24. The drawing behind them says how far the hole must stand from the edge.</p><p>A part that does not meet a requirement is called <b>nonconforming</b>.</p>',
  scene:{read:[]},start:at('check'),view:look(.6,2.2,.1,0,41,12.6),
  pick:{ask:'Tap the clip that does not meet the drawing.',want:'ncrClip18',hint:'Work out the smallest and the largest size allowed first.',hints:{ncrClip2:'The smallest allowed is .995. Is .999 under it?',ncrClip5:'The largest allowed is 1.005. Is 1.001 over it?',ncrClip8:'The largest allowed is 1.005. Is 1.001 over it?',ncrClip11:'The largest allowed is 1.005. Is 1.001 over it?',ncrClip14:'The largest allowed is 1.005. Is 1.001 over it?'},list:['ncrClip2','ncrClip5','ncrClip8','ncrClip11','ncrClip14','ncrClip18']},
  async play(c){await c.fly(look(3.2,1.9,1.7,0,44,5.4));c.tell('.988. The smallest allowed is .995.');await c.wait(2800)},
  why:'<p>The hole is .007 inch below the limit. Your eye cannot see that. Only the number shows it.</p><p>You do not have to know yet how bad it is. You only have to know that it does not meet the drawing.</p>'},

 {title:'Tag it',say:'<p>Clip 18 looks like all the others. If you walk away now, somebody can pick it up and use it. A red <b>hold tag</b> tells everyone what you know.</p>',
  start:at('tag'),view:look(.8,3,.1,0,30,12),
  place:{ask:'Drag the tag to where it belongs.',tool:()=>H.tag,reach:.6,spots:()=>H.tagSpots(),names:{part:'On clip 18',tray:'On the tray of checked clips',log:'On the inspection log'},want:'part',hints:{tray:'Those clips are good. Which one must nobody use?',log:'The log stays on the bench. What happens when somebody picks up the clip?'}},
  async play(c){H.tag.visible=false;H.hung.visible=true;c.rig.shade();await c.fly(look(.6,1.9,.7,0,50,6));c.tell('Part, lot, report number, and who found it.');await c.wait(2900)},
  why:'<p>The tag goes <b>on the part itself</b>, because the part can move and the paper cannot follow it. If the part is too small, it goes in a bag and the tag goes on the bag.</p><p>Only the people who may release the part take the tag off.</p>'},

 {title:'Set it apart',say:'<p>A tag can tear off. So a bad part also gets its own place, away from the good ones. That is called <b>segregation</b>.</p>',
  start:at('cage'),view:look(.6,3.7,-.3,0,17,13),
  place:{ask:'Drag the tagged clip to its place.',tool:()=>H.tagged,reach:.7,spots:()=>H.holdSpots(),names:{cage:'The hold area',good:'The good parts bin',scrap:'The scrap drum'},want:'cage',hints:{good:'That bin goes to shipping. Who reads a tag at the bottom of a bin?',scrap:'Has anybody decided yet that it is scrap? What if someone needs to measure it again?'}},
  async play(c){await c.go(1500,t=>{H.door.rotation.y=-1.95*(1-t)});await c.fly(look(2.9,3.6,-.6,-8,10,8));c.tell('Locked. Now it cannot walk back into the job.');await c.wait(2700)},
  why:'<p>The clip waits here until the right people decide. It is not good, and it is not scrap. It is <b>on hold</b>.</p><p>Do not repair it, clean it or throw it away yet. The part is your best evidence.</p>'},

 {title:'Write the report',say:'<p>Now the <b>nonconformance report</b>, or NCR. People who never saw this clip have to act on it. Three inspectors wrote one.</p>',
  start:at('report'),view:look(.1,3.7,-.2,0,6,12.4),
  pick:{ask:'Tap the report that others can act on.',want:'ncrRepB',hint:'Look for four things: the requirement, what was found, how many, and the evidence.',hints:{ncrRepA:'It gives an opinion about a person. What size did they find?',ncrRepC:'“About” and “maybe”. Could an engineer decide with that?'},list:['ncrRepA','ncrRepB','ncrRepC']},
  async play(c){await c.fly(look(.55,3.75,-.2,0,3,6));c.tell('Requirement. Found. Quantity. Evidence.');await c.wait(3000)},
  why:'<p>Report B says what the drawing asks for, what is there, how many parts, and how you know. Nobody has to come and ask.</p><p>It leaves out blame and guesses. You do not know the cause yet. <b>Write only what you saw and measured.</b></p>'},

 {title:'How many are bad?',say:'<p>You checked six and found one. What about the other 18? Now every clip of the lot goes on the gauge, in the order it was drilled. The dial shows how far the hole is off, in thousandths of an inch.</p>',
  scene:{read:['gap']},start:at('gauge'),view:look(.9,3.6,-.2,0,19,11.8),
  slide:{ask:'Go through the clips and stop at the first bad one.',label:'Clip',min:1,max:24,step:1,from:1,digits:0,unit:'',best:15,on:v=>H.check(v),goal:v=>v===15?true:v<2?'':v<15?'This one is good. Go on.':'This one is bad, but is it the first? Go back one.'},
  async play(c){c.tell('Clip 14 is good. Clip 15 is not.');await c.wait(2200);await c.go(2600,t=>{H.check(Math.round(15+9*t))});c.tell('All the others after it are bad too.');await c.wait(2600)},
  why:'<p><b>10 of 24</b> are bad, and all ten come after clip 14. So your report changes from “1 of 6 checked” to “10 of 24”.</p><p>Look at the pattern. The holes do not drift slowly. They jump by .012 inch at once. Something <b>changed</b> between clip 14 and clip 15.</p>'},

 {title:'Who decides?',say:'<p>Ten clips are on hold, and the truck leaves at four. The lead says: “It is .007 inch. Put them in. They fit.”</p>',
  scene:{read:[]},start:at('board'),view:look(.6,2.4,-.3,0,33,11.6),
  ask:{q:'Who may decide what happens to these clips?',a:['The lead, because the lead runs the job','You, because you measured them','The review board: engineering, quality and the project'],c:2,why:['The lead knows the schedule. Who knows if the clip still holds with less metal beside the hole?','You know the facts. Who knows what load the clip has to carry?','']},
  async play(c){H.decide(true);await c.fly(look(.1,1.9,.3,0,46,8.6));c.tell('The board decides, and it signs.');await c.wait(3000)},
  why:'<p>This group is called a <b>material review board</b>, or MRB. Its decision is called a <b>disposition</b>. In an FAA approved factory, only people who are authorized may make it.</p><p>Your part in it is big. The board can only decide well when your numbers are right.</p>'},

 {title:'Rework, repair, scrap or use as is',say:'<p>A board has four usual answers. <b>Rework</b>: more work, and then the part meets every requirement. <b>Repair</b>: it becomes usable, but not as drawn. <b>Use as is</b>: no work, and the board accepts it. <b>Scrap</b>: nobody may ever use it.</p>',
  start:at('four'),view:look(.8,1.9,0,0,46,11.8),
  pick:{ask:'Tap the clip that can be reworked.',want:'ncrSmall',hint:'Which one can meet the drawing in full after a little more work?',hints:{ncrNear:'You can take metal away. Can you put metal back beside the hole?',ncrCrack:'If you grind or weld a crack, is the clip still what the drawing asks for?',ncrScratch:'You could polish the scratch out. Then the metal is thinner there, and the drawing does not ask for polishing. Which clip only needs its last cut?'},list:['ncrSmall','ncrNear','ncrCrack','ncrScratch']},
  async play(c){await c.fly(look(-1.1,2.1,-1.4,0,38,6));c.tell('The .254 pin does not go in. Drill the hole to size.');await c.go(1800,t=>H.rework(t*.5));await c.wait(500);await c.go(1200,t=>H.rework(.5+t*.5));c.tell('Now it goes in. The hole meets the drawing.');await c.wait(2700)},
  why:'<p>The hole of clip A is too small. Drill it to .257 inch, measure it again, and it <b>meets the drawing in full</b>. That is rework.</p><p>Clip B has too little metal beside the hole, and drilling cannot bring it back. The board scrapped the ten like it. Scrap gets cut or crushed, so nobody can ever use it.</p>'},

 {title:'Read the traveler',say:'<p>A <b>traveler</b> is the paper that goes with a lot from step to step. Here you read backward: what happened to these parts before they came to you? Three things changed while lot 417 was made.</p>',
  start:at('traveler'),view:look(.2,4.3,-.4,0,4,14.5),
  pick:{ask:'Tap the change that fits the bad clips.',want:'trav30',hint:'Clip 14 is good and clip 15 is bad. Which change came right between them?',hints:{trav10:'All 24 parts came from that plate. Are all 24 bad?',trav20:'That change came after part 8. Are parts 9 to 14 bad?',trav40:'That change came after part 19. Parts 15 to 19 were already bad.'},list:['trav10','trav20','trav30','trav40']},
  async play(c){await c.fly(look(.2,4.1,-.4,0,3,13));c.tell('Good up to part 14. A new stop. Bad from part 15 on.');await c.wait(3000)},
  why:'<p>The <b>stop</b> is the block that the edge of the clip leans on while the hole is drilled. It got replaced after part 14, and the bad parts begin at 15.</p><p>This does not prove the cause yet. It tells you <b>where to look</b>. Without the note on the traveler, you would have to guess.</p>'},

 {title:'Trace it forward',say:'<p>The new stop stayed on the press. Six lots of this clip were drilled there in December. Now you look forward: which other parts can have the same problem?</p>',
  start:at('lots'),view:look(.7,4.2,-.4,0,7,13.4),
  slide:{ask:'Hold every lot that the new stop may have touched.',label:'Hold from lot',min:414,max:420,step:1,from:420,digits:0,unit:'',show:v=>+v===420?'none':String(v),best:417,on:v=>H.hold(+v),goal:v=>v===417?true:v>419?'':v>417?'Read the note on top. Which earlier lot was also drilled with the new stop?':'This lot was finished before 8 December. Which stop did it have?'},
  async play(c){H.hold(417,true);await c.fly(look(.2,3.2,-.3,0,7,10.4));c.tell('Lot 418 is not here any more. It shipped.');await c.wait(3200)},
  why:'<p>Lots <b>417, 418 and 419</b> are suspect. That means: not proven good, so not used until somebody checks them.</p><p>Bad parts that already left the shop are called a <b>quality escape</b>. The customer has to know today, with the lot number. That call is hard. A clip that breaks in the air is worse.</p>'},

 {title:'A part that lies',say:'<p>While you check the shelf, stores brings three bags of high-strength bolts. A <b>counterfeit</b> part pretends to be something it is not. The three lines on each head are the grade mark. The maker has to put its own mark there too.</p>',
  start:at('bolts'),view:look(.35,3.1,.1,0,50,11.2),
  pick:{ask:'Tap the bolt that is suspect.',want:'boltB',hint:'Look for two things on each head: the grade and the maker.',hints:{boltA:'It has the grade lines and the maker’s letters AX.',boltC:'It has both marks. L27 is a lot number, and some makers write it on by hand.'},list:['boltA','boltB','boltC']},
  async play(c){await c.fly(look(.6,3.5,0,0,56,5.4));c.tell('A grade, and no maker. Who would stand behind it?');await c.wait(3000)},
  why:'<p>Bolt B claims a strength, but nobody signed for it. That makes it <b>suspect</b>. It may still be real. Until tests or papers prove that, it is on hold like the clip.</p><p><b>Do not send it back to the seller.</b> A bad part that goes back can be sold to the next shop. Tag it, lock it up and report it.</p>'},

 {title:'Go and look',say:'<p>Back to the clips. This is press DP-2 with the new stop, exactly as the operator left it. The bit always comes down in the same place. The gap and the chips are drawn much larger than life.</p>',
  start:at('press'),view:look(.1,3.1,-.2,22,50,8.8),
  pick:{ask:'Tap what keeps the clip from touching the stop.',want:['ncrChip'],hint:'Follow the left edge of the clip. What lies between it and the stop?',hints:{ncrClamp:'The clamp presses the clip down. What is on its left side?',ncrBit:'The bit comes down in the same place every time. So what moved?',ncrStop:'The stop sits tight. Does the clip touch it?',ncrLoose:'Those lie beside the work. Which ones are in the way?',ncrClipOn:'Right, the clip sits wrong. What pushes it to the right?'},list:['ncrChip','ncrClamp','ncrBit','ncrStop','ncrLoose']},
  async play(c){await c.fly(look(-.75,2.7,-.4,20,54,5));c.tell('A chip .012 inch thick. So the clip stands .012 too far right.');await c.wait(2800);H.seat(1,false);await c.wait(500);await c.go(1100,t=>H.seat(1-t,false));c.tell('Without it, the edge touches. This old hole now stands off center.');await c.wait(3000)},
  why:'<p>The clip leaned on a <b>chip</b>, not on the stop. The hole came out .012 inch too close to the edge: 1.000 minus .012 is .988. That is the number you measured.</p><p>When the cause explains the number, you are on the right track. Take a photo before you clean anything.</p>'},

 {title:'Five whys',say:'<p>You could brush the chip away and go home. Tomorrow there would be a new one. So ask <b>why</b>, and then ask why again about each answer. The last answer is something the shop can change for good.</p>',
  start:at('whys'),view:look(.8,4.6,-.4,0,4,13.4),
  order:{ask:'Tap the answers in order, from the first why to the last.',want:['why1','why2','why3','why4','why5'],hint:'Ask “why?” about the last answer. Which card answers that?',hints:{why5:'That lies deepest. What happened at the clip first?',why3:'Why does that matter? What did the chips do to the clip?',why4:'True, but it explains another card. Which one?'},on:n=>H.tick(+n.slice(3))},
  async play(c){for(let i=1;i<6;i++)H.tick(i);c.tell('Each card answers “why?” about the card before it.');await c.wait(3200)},
  why:'<p>The last answer is the <b>root cause</b>. If you fix it, this problem and others like it stop.</p><p>Test your chain backward with the word “so”: no trial run, <b>so</b> nobody saw that chips have no room, <b>so</b> they pack in the corner, <b>so</b> the clip sits wrong. Five is only a habit. Some problems need three whys, some need seven.</p>'},

 {title:'Fix the cause',say:'<p>There are two kinds of fixing. A <b>correction</b> puts right what is wrong now. A <b>corrective action</b> removes the cause, so it does not come back. All three ideas on the bench came up in the meeting.</p>',
  start:at('fix'),view:look(.8,2.4,.1,0,28,11.6),
  pick:{ask:'Tap the corrective action.',want:'ncrRelief',hint:'Which one still works on a busy night with a new operator?',hints:{ncrBrush:'That helps for this one part. What about the next hole and its chips?',ncrPoster:'Was the operator careless, or did the stop leave no room for chips?'},list:['ncrBrush','ncrPoster','ncrRelief']},
  async play(c){await c.fly(look(3.4,2.5,.1,-22,16,5.6));c.tell('The stop is cut away below. Chips fall in, and the edge still touches.');await c.wait(3200)},
  why:'<p>The new stop takes care of the chips. The new rule takes care of the <b>root cause</b>: after every change to a fixture, the shop makes trial parts and measures them first.</p><p>The brush is a correction. You need that too, today. The sign changes nothing about the machine.</p>'},

 {title:'Prove that it worked',say:'<p>The new stop is on the press. One good part proves little, because the old stop made good parts too until chips got in. So the plan was written down <b>before</b> the test. You read it on the chart.</p>',
  start:at('proof'),view:look(.2,4.4,-.4,0,4,14.5),
  slide:{ask:'Make as many parts as the plan asks for.',label:'New parts',min:0,max:30,step:1,from:0,digits:0,unit:'',best:30,on:v=>H.run(+v),goal:v=>v>=30?true:v<1?'':v<=10?'All good so far. How many shifts does the plan ask for?':'No bad part yet. Is the plan finished?'},
  async play(c){await c.fly(look(.2,4.3,-.4,0,3,13));c.tell('30 parts, three shifts, every one inside the limits.');await c.wait(3000)},
  why:'<p>The red dots came from the old stop, the blue ones from the new. Now the report can be <b>closed</b>, with this chart as the evidence.</p><p>The plan with 30 parts belongs to this training shop. If the problem ever comes back, the cause you found was not the real one, or not the only one. Then you open the report again.</p>'}
 ]});
})();
