/* The annual inspection: when it is due, the 100-hour inspection, who may sign, the papers, the dates of the equipment, opening and cleaning, working rivets, a hard landing, the mirror, the choice of a test, belts, a seat rail, lightning and the entry for an airplane that is not airworthy. The models are in rig/gear/airframe-inspection.js. The deeper pages, the follow-up questions and the sources are in extra/airframe-inspection.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist});
const BOARD=look(.6,4.2,0,0,2,11.6),FOUR=look(.6,4.75,0,0,2,12.4),TAGS=look(.8,3.7,.3,0,5,11.4),PLANE=look(.75,2.9,.3,0,21,14),SKIN=look(.7,4.4,-.2,0,3,10.6),FIT=look(.8,4.1,0,0,4,9.8),NDT=look(1.0,3.95,-.2,0,5,11.8),BELT=look(.75,4.5,0,0,2,11.4),RAIL=look(.7,3.6,.5,0,34,11.6),TAIL=look(.75,3.7,.2,0,34,11.6);
Rig.lesson({
 slug:'airframe-inspection',title:'The annual inspection',watch:'Watch the inspection.',
 view:BOARD,
 build(c){H=c.data.H=Rig.Gear['airframe-inspection']();c.rig.add(H.group);H.attach(c.rig);H.scene('annual')},
 done:'You can plan an inspection, walk the airframe and write down what you found.',
 end:'<p>First the papers and dates. Then open, note leaks, wash, look, close. A light and a mirror find most of what matters. A mark is only a clue: ask what moved, what bent, what burned.</p><p><b>You never sign for something you did not look at.</b> The checklist, the maker’s manual and an inspector with the right authorization come before any signature.</p>',
 stops:[
 {title:'When the annual runs out',say:'<p>Most small airplanes need an <b>annual inspection</b>. It is good for <b>12 calendar months</b>. A calendar month is a whole month. It counts to its last day.</p><p>Read the log page of this training airplane.</p>',
  scene:{read:[]},start:at('annual',{day:56}),view:BOARD,
  slide:{ask:'Move the calendar to the last day this airplane may fly on this annual.',label:'Day in 2027',min:56,max:104,step:1,from:56,digits:0,show:v=>Rig.Airins.day(v),best:90,on:v=>H.day(v),goal:v=>v===90?true:v<57?'':v===69?'You counted 12 months to the day. What does a calendar month do?':v<60?'The log says which month. Are twelve months over already?':v<90?'The right month. Is it over yet?':'This month is number thirteen. Which one was number twelve?'},
  async play(c){H.day(90);c.tell('Good through the last day of March.');await c.wait(2400);H.day(91);c.tell('On April 1 it may not fly without a new annual.');await c.wait(3000);H.day(90);await c.wait(700)},
  why:'<p>The inspection was in <b>March 2026</b>. Twelve calendar months later is the end of <b>March 2027</b>. So the last day is March 31, day 90 of the year. The day in the log, the 10th, does not matter.</p><p>The rule is in <b>14 CFR 91.409</b>. An airplane can also be on another inspection program. Look for that in its records first.</p>'},

 {title:'The 100-hour clock',say:'<p>This airplane earns money: a flight school teaches in it. So it also needs a <b>100-hour inspection</b>.</p><p>It may fly up to <b>10 hours</b> over, but only on the way to the place of the inspection. Those extra hours come off the next 100.</p>',
  scene:{read:[]},start:at('hours',{v:2480}),view:BOARD,
  slide:{ask:'Set the hour meter to the time when the next 100-hour inspection is due.',label:'Hour meter',min:2480,max:2520,step:.5,from:2480,digits:1,unit:'h',best:2500,on:v=>H.meter(v),goal:v=>v===2500?true:v<2481?'':v===2506.5?'You added 100 to the late one. Where do the 6.5 extra hours go?':v===2493.5?'You took the extra hours off twice. When was the second inspection due?':v>2500?'Those hours are more than the rule gives. When was the second inspection due?':'There is still time left. When was the second inspection due, before it ran late?'},
  async play(c){H.meter(2500);H.due.set({full:true});c.tell('Due at 2,400. Done late, at 2,406.5. The next one is still due at 2,500.');await c.wait(4200)},
  why:'<p>The second inspection was due at 2,400.0 hours. It was done at 2,406.5. The <b>6.5 hours</b> count as part of the next 100, so the next one is due at <b>2,500.0</b>.</p><p>The 10 hours are for the trip to the shop. They are not free hours for one more lesson.</p>'},

 {title:'Who may sign the annual',say:'<p>The annual and the 100-hour inspection look at the <b>same things</b>. The difference is who may sign.</p><p>Mechanics hold <b>ratings</b> for airframe and for powerplant. Together people say <b>A&P</b>. Some also hold an <b>inspection authorization</b>, the <b>IA</b>.</p>',
  scene:{read:[]},start:at('who'),view:FOUR,
  pick:{ask:'Tap the person who may sign the annual inspection.',want:'afiWhoC',hint:'What does an annual ask for that a 100-hour does not?',hints:{afiWhoA:'Many years of work. Which rating is missing, and what else?',afiWhoB:'The owner makes sure the inspection is done. Does this card show a mechanic?',afiWhoD:'This person could sign the 100-hour inspection. What more does an annual need?'},list:['afiWhoA','afiWhoB','afiWhoC','afiWhoD']},
  async play(c){await c.fly(look(-1.2,3.35,0,0,2,7.2),900);c.tell('A&P with an inspection authorization.');await c.wait(3200)},
  why:'<p>A mechanic needs both ratings <b>and</b> the inspection authorization to sign an annual on an airplane like this one. Years of work do not replace it.</p><p>The A&P on card D may sign the <b>100-hour</b> inspection. But a 100-hour does not count as an annual, unless a person with the right to do annuals did it and wrote “annual”.</p>'},

 {title:'Papers in the airplane',say:'<p>Before you pick up a flashlight, look at the papers. The airplane carries its <b>airworthiness certificate</b>, its <b>registration</b> and its operating limits. You also check the <b>weight and balance</b>.</p><p>Today’s date is on the red sign.</p>',
  scene:{read:[]},start:at('papers'),view:look(.6,5.0,0,0,2,13.2),
  pick:{ask:'Tap the paper that is not good today.',want:'afiPapC',hint:'Which paper has a last day?',hints:{afiPapA:'It is old. Does this paper show a last day?',afiPapB:'It is five years old. Did the equipment change since then?',afiPapD:'Compare the airplane and the revision. Is anything wrong?'},list:['afiPapA','afiPapB','afiPapC','afiPapD']},
  async play(c){await c.fly(look(-1.2,3.35,0,0,2,7.2),900);c.tell('It ran out on November 30. Today is December 8.');await c.wait(3400)},
  why:'<p>A registration ends <b>seven years</b> after the month it was issued. This one ran out on November 30.</p><p>A standard airworthiness certificate has <b>no last day</b>. It stays good while the airplane is registered and maintained by the rules. The weight and balance stays good until something changes. A new radio is enough.</p>'},

 {title:'Dates on the equipment',say:'<p>Some equipment has its own calendar. The <b>ELT</b>, a radio that calls for help after a crash, is inspected every <b>12</b> calendar months. For the <b>transponder</b> it is <b>24</b>. The <b>altimeter</b> and its static system also get <b>24</b>, for flying on instruments.</p>',
  scene:{read:[]},start:at('tags'),view:TAGS,
  pick:{ask:'Tap the one whose time is up today.',want:'afiTagC',hint:'Count whole months from each date. Which one gets fewer?',hints:{afiTagA:'This is the oldest date. How many months does this one get?',afiTagB:'It is more than a year old. How many months does this one get?'},list:['afiTagA','afiTagB','afiTagC']},
  async play(c){await c.fly(look(2.6,3.2,.4,0,5,6.4),900);c.tell('Twelve months from November 2025: good through November 30, 2026.');await c.wait(3600)},
  why:'<p>The ELT was good <b>through November 30, 2026</b>. That was eight days ago. The oldest date is still good: the transponder has until the end of February 2027.</p><p>The ELT inspection looks at the mounting, battery corrosion, the controls, the crash sensor and the signal. The transponder test belongs to a shop with the right rating.</p>'},

 {title:'Open, note, wash, look',say:'<p>The airplane comes in from outside, dirty, with every cover closed. The tools for the job lie in front.</p><p>Opening shows more than a dark hole. It also shows what is wet, and where.</p>',
  scene:{read:[]},start:at('plane',{dirty:true,tools:true}),view:PLANE,
  order:{ask:'Tap the tools in the order you need them.',want:['afiDriver','afiPad','afiBrush','afiMirT','afiCovers'],hint:'What will be gone after this step?',hints:{afiPad:'Can you see every wet spot while the covers are on?',afiBrush:'What does water wash away that you want to know?',afiMirT:'Can you see a fine crack here, the way the airplane looks now?',afiCovers:'What must be finished before anything is closed?',afiDriver:'The covers hide a lot. When do they come off?'},list:['afiCovers','afiMirT','afiDriver','afiBrush','afiPad'],on:(n,c)=>{const k=typeof n==='number'?['afiDriver','afiPad','afiBrush','afiMirT','afiCovers'][n-1]:n;if(H.tool[k])H.prep(k,1)}},
  async play(c){H.scene('plane',{open:true,tools:true});await c.fly(look(1.7,3.2,.8,0,16,8.2),900);c.tell('Open, clean and dry. Now the light shows the truth.');await c.wait(3200)},
  why:'<p>Open first. Then <b>write down every leak before you wash</b>, because soap takes the trace away. Then clean, then look, and close only when all the looking is done.</p><p>Part 43, <b>Appendix D</b>, asks for this before the inspection: open the plates, doors, fairings and cowling, and clean the aircraft and the engine well.</p>'},

 {title:'Marks beside the rivets',say:'<p>This is a piece of painted skin. The blue arrow points to the nose, so in flight the air runs from left to right.</p><p>You see four things that are not plain white paint. Three of them are harmless.</p>',
  scene:{read:[]},start:at('rivets'),view:SKIN,
  pick:{ask:'Tap the place that tells you metal is moving.',want:'afiSmoke',hint:'Which mark starts at the rivet heads themselves?',hints:{afiTouch:'The color changed. Is there any dust at the rivets?',afiMud:'Is there a rivet in the middle of these spots?',afiPlateR:'Screws and a cover. Does anything here come out from under a head?'},list:['afiMud','afiPlateR','afiSmoke','afiTouch']},
  async play(c){await c.fly(look(2.5,4.55,-.2,0,3,4.4),900);c.tell('Dark dust from under the heads, blown back by the air.');await c.wait(3600)},
  why:'<p>Mechanics call these <b>smoking rivets</b>. The rivet and the sheet rub, and the dark dust is worn metal. The air draws it <b>backward</b>.</p><p>The dust shows <b>movement</b>. It does not prove that the rivet is loose. Clean the place, look for cracks and pits, and look at the structure behind it. The others are touch-up paint, mud and a cover with screws.</p>'},

 {title:'After a hard landing',say:'<p>A student pilot let this airplane drop onto the runway. The wheels pushed up into the wings.</p><p>This calls for a <b>special inspection</b>. The first look is at the skin, with the light low over it.</p>',
  scene:{read:[]},start:at('plane',{open:true,wrinkle:true}),view:look(1.1,2.9,0,0,24,11.6),
  pick:{ask:'Tap the sign that the structure took too much load.',want:'afiWrink',hint:'Where does the load of the wheels go into the airplane?',hints:{afiWalk:'Shoes left their marks here. Is the metal under it bent?',afiChips:'Small stones hit the front edge. Did a landing do that?',afiWOpen:'You opened this yourself. Is the edge bent?',afiOpen:'You opened these yourself. Is anything bent there?'},list:['afiChips','afiOpen','afiWOpen','afiWalk','afiWrink']},
  async play(c){await c.fly(look(2.35,2.75,.9,0,30,4.6),900);c.tell('The skin above the wheel stays wavy with no load on it.');await c.wait(3600)},
  why:'<p><b>Wrinkled wing skin</b> is the sign that is easiest to find after a hard landing. Another one is fuel that leaks along a rivet seam.</p><p>A wrinkle outside means you look inside: spar webs, bulkheads, stringers, and the places where the parts join. If you find damage, the airplane may also need an <b>alignment check</b>. The maker’s manual has the list.</p>'},

 {title:'The back of the fitting',say:'<p>This <b>attach fitting</b> holds the tail. You stand in front of it. The front of the lug looks perfect.</p><p>A crack often begins at the edge of a hole. On the back you cannot see the edge, but your <b>mirror</b> can.</p>',
  scene:{read:[]},start:at('mirror',{v:5}),view:FIT,
  slide:{ask:'Turn the mirror until you see the whole back of the bolt and the metal around it.',label:'Mirror angle',min:0,max:60,step:1,from:5,digits:0,unit:'°',best:36,on:v=>H.look(v),goal:v=>v>=32&&v<=40?true:v<8?'':v<32?'You see the wall behind it. Which way does the bolt come into the mirror?':'The bolt left on the other side. Which way brings it back?'},
  async play(c){H.look(36);await c.fly(look(2.75,4.35,-.2,0,3,4.4),900);c.tell('A thin dark line runs from the washer to the edge of the lug.');await c.wait(4000)},
  why:'<p>The crack runs from the hole to the edge. From the front nobody would find it.</p><p>To search for cracks, hold the flashlight <b>low, 5 to 45 degrees</b> to the surface, and let it shine toward your face, but not into your eyes. A <b>10-power</b> glass confirms a doubtful line. If you are still not sure, use another test.</p>'},

 {title:'Pick the right test',say:'<p>Sometimes the eye is not enough. Then you use <b>nondestructive testing</b>, or <b>NDT</b>: a test that does not harm the part.</p><p>Read the job card. The metal, the kind of fault and the paint decide together.</p>',
  scene:{read:[]},start:at('ndt'),view:NDT,
  pick:{ask:'Tap the equipment that fits this job card.',want:'afiEddy',hint:'Read the first and the last line of the card again. What do they rule out?',hints:{afiDye:'The dye has to run into the open crack. What lies over the crack here?',afiMag:'Iron dust gathers on a magnetized part. Which metal is this skin?',afiLens:'It only shows what is open to your eye. What lies over the metal here?'},list:['afiDye','afiEddy','afiLens','afiMag']},
  async play(c){await c.go(1500,t=>H.probeAt(t));await c.fly(look(1.0,3.95,-.2,0,5,11.6),500);await c.go(1300,t=>H.test(t));c.tell('The coil makes small currents in the metal. A crack disturbs them, and the line jumps.');await c.wait(3800)},
  why:'<p><b>Eddy current</b> works on metal that conducts, and often through paint. It finds cracks at the surface and a little below.</p><p><b>Dye penetrant</b> needs a crack that is open to the surface. <b>Magnetic particle</b> testing works only on iron and steel. The maker’s manual or the FAA says which test counts, and only a trained person may judge the result.</p>'},

 {title:'Three seat belts',say:'<p>Seats, belts and windows are on the checklist too. A belt has one job, on the worst day.</p><p>These three belts come from the same airplane. One is faded, one has an old coffee stain, and all three are ten years old.</p>',
  scene:{read:[]},start:at('belts'),view:BELT,
  pick:{ask:'Tap the belt that has to be replaced.',want:'afiBeltB',hint:'Follow both edges of each belt from top to bottom. Is every thread whole?',hints:{afiBeltA:'The color is pale. Are the threads and the seams whole?',afiBeltC:'A stain does not look nice. Are the threads and the seams whole?'},list:['afiBeltA','afiBeltB','afiBeltC']},
  async play(c){await c.fly(look(.95,3.4,0,0,3,3.4),900);c.tell('Beside the buckle the edge is worn through.');await c.wait(3600)},
  why:'<p>The edge is <b>frayed</b>. Broken threads carry no load, so this belt cannot hold what it was made for. Cuts, broken seams and stiff, brittle webbing are also reasons.</p><p>Fading is a clue: sunlight also makes webbing weak. Bend it and feel it. And find the <b>label</b>. It shows the maker, the date and the standard, here TSO-C22.</p>'},

 {title:'A hole in the seat rail',say:'<p>The pilot’s seat slides on a <b>rail</b>. A pin drops into a hole and locks it. If the hole is worn, the pin can slip out. The seat then rolls back during takeoff.</p><p>The gauge is as thick as the limit: <b>0.42 inch</b>. Here everything is drawn much larger.</p>',
  scene:{read:[]},start:at('rail'),view:RAIL,
  place:{ask:'Drag the gauge to the hole that it will drop into.',tool:()=>H.gauge,reach:.45,spots:()=>H.spots(),names:{h1:'Hole 1',h2:'Hole 2',h3:'Hole 3',h4:'Hole 4',h5:'Hole 5'},want:'h4',hints:{h1:'The gauge stands on the rim. Which hole is not as round as this one?',h2:'It does not go in. Compare this hole with its neighbors. Which one is wider?',h3:'It does not go in. Compare this hole with its neighbors. Which one is wider?',h5:'The gauge stands on the rim. Which hole is not as round as this one?'}},
  async play(c){H.seat(0);await c.fly(look(2.1,3.3,.5,0,34,6.2),800);await c.go(900,t=>H.seat(t));c.tell('It drops in. This hole is at the limit or over it.');await c.wait(3400)},
  why:'<p>If the gauge goes in, the hole is <b>0.42 inch or more</b>. The rail is replaced before the next flight.</p><p>That number is from a real <b>airworthiness directive</b>, an <b>AD</b>, for many Cessna airplanes. An AD is law. It says which airplanes, what to do and how often. For every annual you search the ADs for this airframe, its propeller and its equipment.</p>'},

 {title:'Lightning at the tail',say:'<p>Lightning struck this tail. The <b>elevator</b> hangs on hinges. Next to each hinge a <b>bonding strap</b>, a braid of wires, leads the current past the hinge.</p>',
  scene:{read:[]},start:at('strike'),view:TAIL,
  pick:{ask:'Tap the strap that has to be replaced.',want:'afiStrapB',hint:'Can the current still get from one end to the other?',hints:{afiStrapA:'It hangs in a high loop. Can the elevator move without pulling on it?',afiStrapC:'It is darker than the first one. Is every wire still whole?'},list:['afiStrapA','afiStrapB','afiStrapC']},
  async play(c){await c.fly(look(1.05,4.1,-.3,0,34,3.8),900);c.tell('Melted ends and a burn mark. The path is open.');await c.wait(3600)},
  why:'<p>The strap melted. The next strike would go <b>through the hinge</b>, burn it, and the pilot could lose control of the elevator.</p><p>After a strike you also look at the <b>static wicks</b> and at every composite part. Metal skin often shows little. Composite can burn. The loop in strap A is there so the elevator can move.</p>'},

 {title:'Not airworthy: what now?',say:'<p>The inspection is done. You found three things, and the owner wants to think about the repair. So today you do not write “airworthy”.</p>',
  scene:{read:[]},start:at('final'),view:look(.6,4.25,0,0,2,12),
  ask:{q:'What does the owner get from you?',a:['A signed and dated list','A call about the worst item','Nothing until it is repaired','A new airworthiness certificate'],c:0,why:['','What can the owner show to the next mechanic after a call?','The inspection is finished. Who has to know the result?','Who issues that paper: a mechanic or the FAA?']},
  async play(c){H.scene('final',{full:true});c.tell('The list goes to the owner. The entry in the log says so.');await c.wait(4200)},
  why:'<p>The rule is <b>14 CFR 43.11</b>. You give the owner a <b>signed and dated list</b> of what is wrong. In the log you write that the airplane was inspected and that the list was handed over.</p><p>The inspection itself is <b>finished</b>. After the repairs, a person who may approve that work signs for it. Until then the airplane stays on the ground, or gets a <b>special flight permit</b> to fly to a repair shop.</p>'}
 ]});
})();
