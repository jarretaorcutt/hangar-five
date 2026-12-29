/* Fasteners and torque, from the mark on the bolt head to the stripe on the nut. The models are in rig/gear/torque.js. The deeper pages, the follow-up questions and the sources are in extra/torque.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const M=Rig.Torque,at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const STAR=['flA','flD','flB','flE','flC','flF'];

Rig.lesson({
 slug:'torque',title:'Fasteners and torque',watch:'Watch the joint.',
 view:look(.4,2.3,0,0,48,10.6),
 reads:{grip:['Grip of this bolt',()=>H.gripNow,3,'in.',()=>Math.abs(H.gripNow-.5625)<.01?'good':'warn'],bad:['Threads inside the hole',()=>H.badIn,3,'in.',()=>H.badIn>.002?'warn':'good'],wash:['To fill with washers',()=>H.washers,3,'in.',()=>H.washers>.126?'warn':''],load:['Clamp force',()=>H.load,0,'lb',()=>H.torque>=M.min&&H.torque<=M.max?'good':''],drag:['Dial',()=>H.dragNow,0,'in-lb',''],atnut:['Torque at the nut',()=>H.crowNow*1.2,0,'in-lb',()=>Math.abs(H.crowNow*1.2-100)<1.3?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.torque();c.rig.add(H.group);H.attach(c.rig);H.scene('heads')},
 done:'You tightened it right.',
 end:'<p>Right bolt. Right grip. Clean, dry threads. Drag measured and added. A slow pull and one click. Then the stripe.</p><p>A good joint looks the same as a bad one from outside. So the next person has only <b>your work and your record</b> to trust. If you are not sure that you heard the click, say so and do it again.</p>',
 stops:[
 {title:'Read the head',say:'<p>Five aircraft bolts stand head up. The raised marks tell you the metal. One dash is steel that resists rust. Two dashes are aluminum. A cross or star is plated steel. A triangle is a bolt made for a very tight hole. <b>No mark</b> means low strength.</p>',
  start:at('heads'),view:look(.2,2.3,.4,0,52,13),
  pick:{ask:'Tap the bolt that drawing note 4 asks for.',want:'hdCres',hint:'Read the note in front. Which metal does it want?',hints:{hdSteel:'A cross is plated steel. The note says corrosion-resistant. How many dashes is that?',hdAlu:'Count the dashes. What metal has two?',hdClose:'The triangle says that the shank is made for a tight hole. What does the note ask for?',hdPlain:'No mark, low strength. Would you put that into an aircraft?',headCard:'That is the note. Now find the head that matches it.'},list:['hdCres','hdSteel','hdAlu','hdClose','hdPlain']},
  async play(c){await c.fly(look(.4,2.5,-.1,0,50,4.6));c.tell('One raised dash. Corrosion-resistant steel.');await c.wait(2700)},
  why:'<p>One dash it is. In the right size all five would turn into the same nut, and only one belongs there.</p><p>The head tells you the metal. It does not tell you the length. And it is only worth something when the <b>papers of the box</b> show where the bolt came from. An unknown bolt stays out of the aircraft.</p>'},

 {title:'Read the number',say:'<p>The card on the right explains the number <b>AN4-7A</b>. The <b>shank</b> is the round body of the bolt. Four bolts lie on the mat. Turn them and look for small holes.</p>',
  start:at('number'),view:look(.7,2,.1,0,66,12),
  pick:{ask:'Tap the AN4-7A.',want:'bnGood',hint:'What does the A at the end tell you?',hints:{bnShort:'There is a hole through the end of its shank. What does the A say about that?',bnHead:'There are holes through the head. Is there an H in the number you need?',bnFat:'Compare the thickness with its neighbors. How many sixteenths is a 4?',partNote:'That card is the key. Now compare the bolts.'},list:['bnShort','bnGood','bnFat','bnHead']},
  async play(c){await c.fly(look(-.3,2.3,-2.2,0,60,5.4));c.tell('Bolt 1 is an AN4-7. The hole is for a cotter pin.');await c.wait(2500);await c.fly(look(-.3,2.3,2.2,0,60,5.4));c.tell('Bolt 4 is an AN4H-7A. The holes are for safety wire.');await c.wait(2500);await c.fly(look(-.3,2.3,-.7,0,60,5));c.tell('Bolt 2. A quarter inch thick, no holes. That is it.');await c.wait(2200)},
  why:'<p>AN4 is 4 sixteenths, so <b>1/4 inch</b>. The A says that the shank has no hole, so this bolt gets a self-locking nut.</p><p>The length code is not a ruler. A -7 of this size has a <b>grip</b> of 0.438 inch, and other sizes have other lengths. You look it up in the table every time.</p>'},

 {title:'How long is right?',say:'<p>Two plates are bolted together, cut open so you can see in. Together they are <b>0.500 inch</b> thick. The <b>grip</b> is the smooth part of the shank, and it should fill the hole. If the grip is a little long, washers fill the rest, but no more than 1/8 inch (0.125) of them.</p>',
  scene:{read:['grip','bad','wash']},start:at('joint',{grip:.1875}),view:look(.7,3.6,.2,-8,8,8.6),
  slide:{ask:'Choose the grip.',label:'Grip length',min:.1875,max:.8125,step:.125,from:.1875,digits:3,unit:'in.',best:.5625,on:v=>H.setGrip(v),goal:v=>v<.5?(v>.4?'Very close. A few threads still sit in the hole. Go one size up.':'Look at the red part. Those threads press on the hole and cut into it.'):v>.6?'The nut would run out of thread before it touches. How much washer would you need to fill that?':true},
  async play(c){await c.fly(look(.5,3.1,.3,-10,2,5));c.tell('The smooth shank fills the hole. One 0.063 washer takes up the rest.');await c.wait(3000)},
  why:'<p>0.500 of plate and 0.063 of washer make 0.563. That is the AN4 bolt with the length code -10.</p><p>Threads are sharp and thin. In a hole they rub, and the load of the joint sits on their tips. So the <b>smooth part</b> carries it. At the other end, at least one thread shows past the nut.</p>'},

 {title:'Put it together',say:'<p>Two plates, a bolt, a washer and a nut. The nut will be turned, and the bolt holds still. The threads must be <b>clean and dry</b>, unless the manual says something else.</p>',
  scene:{read:[]},start:at('stack'),view:look(.8,2.4,0,-6,42,11.4),
  order:{ask:'Tap what you use, in order.',want:['stRag','stBolt','stWasher','stNut'],hint:'What comes before that?',hints:{stNut:'Two things go in first. What sits between the nut and the plate?',stWasher:'A washer needs a bolt to sit on. And is the thread clean yet?',stBolt:'Look at the thread first. What if there is oil or a metal chip on it?'},on:n=>H.put(n)},
  async play(c){for(const n of ['stBolt','stWasher','stNut'])H.put(n);await c.fly(look(3.1,3.5,-.4,-16,30,6));c.tell('Run the nut down by hand. If it stops early, take it off and look at the threads.');await c.wait(3000)},
  why:'<p>Wipe, bolt, washer, nut. The washer gives the nut a <b>smooth face</b> to turn on, and it spares the plate.</p><p>Turn the nut and hold the bolt whenever you can. A bolt that turns in its hole wears the hole, and it rubs, so the wrench reads too much.</p>'},

 {title:'Which nut goes here?',say:'<p>This bolt is the pin of a moving joint. A control arm swings on it on every flight, and the pull is along the bolt as well as across it. A nut that can turn loose must be locked with a <b>cotter pin</b>, the split pin in front.</p>',
  start:at('nuts'),view:look(.2,2.2,.3,0,42,12),
  pick:{ask:'Tap the nut for this joint.',want:'ntCastle',hint:'The pin needs somewhere to go. Which nuts have slots?',hints:{ntLock:'A nylon ring only grips. On a part that rotates this kind is not allowed. What locks better?',ntShear:'It has slots, but look how thin it is. It is made for bolts that are only loaded across. What does this one also carry?',ntPlain:'What would stop that one from walking off?',ntPin:'That is the pin. Which nut can hold it?'},list:['ntCastle','ntLock','ntShear','ntPlain']},
  async play(c){await c.fly(look(-3.1,2.5,-.2,-14,30,4.6));c.tell('Tall enough for the pull, with slots for the pin.');await c.wait(2700)},
  why:'<p>That is a <b>castle nut</b>. The pin goes through a slot, through the bolt and out of the other slot. It can move only if steel breaks.</p><p>Self-locking nuts are fine on parts that stand still. Keep nylon away from heat above 250 °F, and away from places where a loose nut could fall into an engine intake.</p>'},

 {title:'A bolt is a spring',say:'<p>Tightening pulls the bolt longer by a hair. It wants to be short again, and so it squeezes the plates. That squeeze is the <b>clamp force</b>. You cannot see it. You can only turn the nut to the right <b>torque</b>, the twist on the nut.</p><p>For this 1/4-28 bolt the FAA table says 50 to 70 inch-pounds. The most it may ever get is 100.</p>',
  scene:{read:['load']},start:at('joint',{meter:true,t:0}),view:look(-1.2,3.5,.2,-4,8,10.8),
  slide:{ask:'Tighten the nut into the range.',label:'Torque',min:0,max:120,step:5,from:0,digits:0,unit:'in-lb',best:60,on:v=>H.tight(v),goal:v=>v>=50&&v<=70?true:v<5?'':v<50?'The plates are only lightly squeezed. Moving parts would work this nut loose. Which range does the table give?':v<=100?'That is over the range. Where does the table say to stop?':'Over 100 the bolt can stretch for good. Back to the range.'},
  async play(c){c.tell('60 inch-pounds of twist. About 1,200 pounds of squeeze.');await c.wait(3000)},
  why:'<p>A light twist makes a huge squeeze, because the thread is a long, flat ramp around the bolt. Stay inside the range. <b>Too little</b>, and the parts move and wear. <b>Too much</b>, and the thread or the bolt fails.</p><p>The clamp force here is worked out for dry threads. On the job nobody measures it, so the torque must be right.</p>'},

 {title:'One drop of oil',say:'<p>Same bolt, same nut, same 60 inch-pounds. But this time somebody put oil on the thread, because it turned so nicely. The table was made for <b>oil-free</b> threads.</p>',
  scene:{read:[]},start:at('joint',{meter:true,t:60}),view:look(-1.2,3.5,.2,-4,8,10.8),
  ask:{q:'What happens to the clamp force at 60 inch-pounds?',a:['It stays the same, 60 is 60','It drops, because oil is slippery','It rises by about half'],c:2,why:['The wrench feels twist and nothing else. Where does most of the twist go on a dry thread?','Slippery means less rubbing. So what is left over for stretching the bolt?','']},
  async play(c){await c.go(1500,t=>H.tight(60,t>.35));c.tell('Same click, about 1,800 pounds. The bolt is far closer to its limit.');await c.wait(3200)},
  why:'<p>Most of your twist only fights <b>rubbing</b>. Only a small part stretches the bolt. Oil takes some of the rubbing away, and the bolt gets the rest.</p><p>So oil is not good or bad. It must <b>match the number</b>. If the manual says “lubricated”, use exactly the lubricant it names. If it says nothing, clean and dry.</p>'},

 {title:'Measure the drag',say:'<p>A self-locking nut turns hard all the way down. That is its <b>drag</b>, also called running torque. This twist squeezes nothing. Before the nut touches the washer, you measure it with a <b>dial wrench</b>.</p>',
  scene:{read:['drag']},start:at('drag'),view:look(1.3,2.7,.3,-10,44,11.6),
  turn:{ask:'Turn the wrench clockwise and watch the needle.',part:'dialWrench',label:'Turn',axis:'y',back:true,turns:.2,min:0,max:1,step:.05,from:0,digits:2,unit:'',on:v=>H.turnDrag(v),goal:v=>v>.72?true:v>.03?'The needle still trembles. Keep turning until it stands still.':'',best:.9},
  async play(c){await c.fly(look(1.2,3.4,.2,0,66,4.6));c.tell('Steady at 14. That is the drag of this nut on this bolt.');await c.wait(3000)},
  why:'<p><b>14 inch-pounds</b>, only to turn it. Write it down. The next nut of the same kind has its own number, so you measure each one.</p><p>If a used nut turns easily with your fingers, its grip is worn out. It goes into the scrap bin.</p>'},

 {title:'Set the wrench',say:'<p>This is a <b>click wrench</b>. The long scale shows the tens, at the edge of the grip. The small numbers around the grip add the ones. The job wants 60 inch-pounds in the bolt, and your notes say what the nut itself eats up.</p>',
  scene:{read:[]},start:at('wrench',{set:30}),view:look(1.1,3.2,.9,0,60,9),
  slide:{ask:'Set the wrench for this nut.',label:'Setting',min:30,max:110,step:2,from:30,digits:0,unit:'in-lb',best:74,on:v=>H.set(v),goal:v=>v===74?true:v===60?'That would be right for a nut without drag. What did the dial show?':v===46?'You took the drag away. Does the nut eat torque, or give some back?':v<74?'Not enough yet. Add the two numbers on your notes.':'Too much. Add the two numbers on your notes.'},
  async play(c){await c.fly(look(1.35,3.9,.4,0,64,3.6));c.tell('70 on the long scale, 4 on the grip. Then turn the lock ring.');await c.wait(3000)},
  why:'<p>60 + 14 = <b>74</b>. The nut takes 14 for itself, and 60 reaches the bolt.</p><p>Read the job sheet carefully. When it says “above running torque”, you add the drag. When it gives a final torque, the drag may already be in it. Look first at the sticker on the wrench too: is its calibration still good today?</p>'},

 {title:'Where the hand goes',say:'<p>The wrench is set and locked, and the socket sits on the nut. A click wrench measures right only when the pull comes from the right place. A piece of pipe lies on the bench. Somebody used it as a longer handle.</p>',
  start:at('wrench',{set:74}),view:look(.7,3,.2,-4,44,12),
  pick:{ask:'Tap the place where your hand pulls.',want:'wrGrip2',hint:'Where did the maker put the knurled handle?',hints:{pipe:'A pipe makes a new, longer wrench. Does the scale know that?',wrShaft2:'Too close to the nut. The wrench was tested with the hand somewhere else. Where?',wrHead2:'One hand may steady the head. Where does the pull come from?',wrEnd2:'That ring locks the setting. What is right next to it?'},list:['wrGrip2','wrShaft2','wrHead2','wrEnd2','pipe']},
  async play(c){await c.fly(look(2.4,3.6,.6,0,60,9.4));c.tell('Smooth and slow, one steady pull.');await c.go(1900,t=>{H.swing.rotation.y=-.34*t});c.tell('Click. Stop right there.');await c.go(130,t=>{H.swing.rotation.y=-.34-.05*t});await c.wait(2500)},
  why:'<p>Hold the <b>middle of the grip</b> and pull at a right angle. Stop at the first click. A second click “to be sure” tightens the bolt again.</p><p>If the nut jerks or squeaks on the way, back it off and pull again in one smooth move. Never use this wrench to break a nut loose. When you are done, turn it back to its lowest mark.</p>'},

 {title:'A longer wrench lies',say:'<p>A pipe is in the way, and no socket fits over this nut. So you put a <b>crowfoot</b> on the wrench, an open end that sticks out in front. Now the wrench is 2 inches longer than it thinks. The nut needs 100 inch-pounds.</p>',
  scene:{read:['atnut']},start:at('crow',{crow:100}),view:look(.7,2.1,-.1,0,62,11.6),
  slide:{ask:'Set the wrench so that 100 reaches the nut.',label:'Setting',min:60,max:130,step:1,from:100,digits:0,unit:'in-lb',best:83,on:v=>H.setCrow(v),goal:v=>v>=83&&v<=84?true:v>100?'You go up, and the nut gets even more. A longer lever helps you. So must the setting go up or down?':v===100?'':v>84?'Closer. Watch the number at the nut.':'Now the nut gets too little. Go up a bit.'},
  async play(c){await c.fly(look(-.3,2.1,-.4,0,64,8.6));c.tell('83 on the wrench, 100 at the nut.');await c.wait(3000)},
  why:'<p>100 × 10 ÷ (10 + 2) = <b>83</b>. L runs from the drive to the middle of your grip. E runs from the drive to the nut.</p><p>If you had left it at 100, the nut would have got 120. When the crowfoot points <b>back</b> toward your hand, the lever is shorter. Then you divide by L minus E, and the setting goes up.</p>'},

 {title:'Across, not around',say:'<p>A round cover sits on a gasket with six bolts. If you tighten them one after the other around the circle, the first side goes down and the far side lifts. So you go <b>across</b> to the opposite bolt, and then one step clockwise from the pair before.</p><p>All six are finger tight. Start at A.</p>',
  scene:{read:[]},start(c){c.data.star=[];H.scene('flange')},view:look(.7,2.4,0,0,70,10.4),
  order:{ask:'Tap the bolts in order.',want:STAR,hint:'Did you just start a pair or finish one? Start means: go straight across.',hints:{},on:n=>{const i=STAR.indexOf(n);H.path(STAR.slice(0,i+1).map(x=>x[2]))}},
  async play(c){H.path('ADBECF'.split(''));await c.fly(look(.7,2.4,0,0,70,8.6));c.tell('A to D, B to E, C to F. The cover goes down flat.');await c.wait(3000)},
  why:'<p>This is a <b>star pattern</b>. And you do not go to the full torque at once. First snug, all six. Then between 50 and 75 percent, all six. Then the full torque, all six, always in the same order.</p><p>For a square pattern NASA uses a spiral. If the manual shows its own order, that one counts.</p>'},

 {title:'What the paint tells you',say:'<p>After the last click you put a line of bright paste over the nut and onto the plate. It dries hard. This is <b>torque stripe</b>. Four joints come back after 100 hours in the air.</p>',
  start:at('stripe'),view:look(.3,2.3,.3,0,42,12),
  pick:{ask:'Tap the nut that has moved.',want:'spC',hint:'Follow each line from the nut down to the plate.',hints:{spA:'Follow the line. It runs on without a step.',spB:'Follow the line. It runs on without a step.',spD:'Follow the line. It runs on without a step.'},list:['spA','spB','spC','spD']},
  async play(c){await c.fly(look(1.75,2.4,.35,-8,38,3.8));c.tell('The line is broken. This nut has turned.');await c.wait(3000)},
  why:'<p>One look from a flashlight finds it. A nut that turned on its own is a <b>finding</b>: tell your lead, write it down, and find out why it moved.</p><p>Do not just tighten it back and paint over it. And paint proves only that nothing moved. It does not prove that the torque was right.</p>'},

 {title:'Too far',say:'<p>The wrench was set wrong, and the nut got 130 inch-pounds. The most this bolt may ever get is 100. From outside it looks fine. On the bench you see the bolt from this joint beside a new one.</p>',
  start:at('over'),view:look(.8,2.2,0,0,50,8.6),
  ask:{q:'What do you do with an overtorqued bolt and nut?',a:['Loosen them and torque them again, to the right value','Tag them, tell the lead, and fit new ones','Leave them, tight is safe'],c:1,why:['Look at the thread in the middle. Is that still the same bolt?','','A bolt that has stretched for good pulls less. What holds the joint then?']},
  async play(c){await c.fly(look(.4,2.4,1,0,36,4.6));c.tell('The thread got thin here. It stretched and did not come back.');await c.wait(3200)},
  why:'<p>A spring that you pull too far stays long. The same happens to a bolt past its <b>yield point</b>: it lets go of its load, and the next load can break it.</p><p>You cannot see small damage of this kind. So in this shop the rule is simple: over the limit means <b>new bolt, new nut</b>, and a look at the hole. Telling it costs five minutes and one bolt.</p>'}
 ]});
})();
