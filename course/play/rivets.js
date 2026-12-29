/* Drill and rivet, from the mark on the head to a rivet that comes out again. The models are in rig/gear/rivets.js. The deeper pages, the follow-up questions and the sources are in extra/rivets.js.
   Designed by Jarret A. Orcutt, instructional designer. */
(()=>{
let H=null;const at=(name,o)=>()=>H.scene(name,o),look=(x,y,z,yaw,pitch,dist)=>({at:[x,y,z],yaw,pitch,dist}),cutView=look(0,3.75,0,10,14,9.2);
Rig.lesson({
 slug:'rivets',title:'Drill and rivet',watch:'Watch the bench.',
 view:cutView,
 reads:{stick:['Sticks out',()=>H.stick,3,'in.',()=>Math.abs(H.stick-.1875)<.02?'good':'warn'],high:['Head height',()=>H.high,3,'in.',()=>H.high>=.05&&H.high<=.07?'good':'warn'],wide:['Head width',()=>H.dia,3,'in.',()=>H.dia>=.163?'good':'warn'],angle:['Drill angle',()=>H.angle,0,'degrees',()=>Math.abs(H.angle-90)<=1?'good':'warn']},
 build(c){H=c.data.H=Rig.Gear.rivets();c.rig.add(H.group);H.attach(c.rig);H.scene('cut',{high:.06})},
 done:'You drilled it, drove it and judged it.',
 end:'<p>Read the mark. Pick the length. Lay out the spot. Drill square. Clean the burrs. Clamp. Drive. Measure.</p><p>One rivet carries a small load. A row of good rivets carries a wing. That is why nobody skips a step on rivet number 400.</p>',
 stops:[
 {title:'Meet the joint',say:'<p>Two sheets of aluminum, held by one <b>rivet</b>. The joint is cut open and ten times life size. A rivet has one head from the factory. You make the second head on the job. Riveters call it the <b>shop head</b>.</p>',
  start:at('cut',{high:.06}),view:cutView,
  pick:{ask:'Tap the shop head.',want:'shopHead',hint:'One end is smooth and has a small mark. The other end was pressed flat.',hints:{madeHead:'That one is a neat dome with a dimple. A factory made it. Where is the end that was hammered?',skinSheet:'That is the outer sheet, called the skin.',innerSheet:'That is the inner part. Its green coat is primer, a paint that slows corrosion.'},list:['shopHead','madeHead','skinSheet','innerSheet']},
  async play(c){await c.fly(look(0,4,0,6,20,5.6));c.tell('This end started as a straight pin. Hammering made it short and wide.');await c.wait(2700)},
  why:'<p>The flat end is the <b>shop head</b>. The pin between the heads is the <b>shank</b>. When you drive a rivet, the shank gets thicker too and fills the hole. A full hole keeps the two sheets from sliding.</p>'},

 {title:'Read the head',say:'<p>All four rivets are aluminum, but each one is a different <b>alloy</b>, a different mix of metals. A small mark on the head tells you which. The drawing asks for <b>MS20470AD4-4</b>. The letters AD name alloy 2117. Its mark is one dimple.</p>',
  start:at('marks'),view:look(0,2.6,-.4,0,34,12),
  pick:{ask:'Zoom in and tap the AD rivet.',want:'markAD',hint:'Look at the middle of each head.',hints:{markA:'This head has no mark at all. That is soft aluminum, letter A. What does a dimple look like?',markDD:'Two dashes stand up here. That is DD, alloy 2024. It is stronger, and it must stay cold until you use it.',markB:'A cross stands up here. That is letter B, alloy 5056.',callout:'That is the drawing. Now find the rivet that matches its letters.'},list:['markAD','markA','markDD','markB']},
  async play(c){await c.fly(look(-1.05,2.6,-.2,0,46,4));c.tell('One dimple. Alloy 2117, letters AD.');await c.wait(2600)},
  why:'<p>One dimple means <b>AD</b>. It is the most used aircraft rivet, because you can drive it as it comes from the box. A wrong rivet fits the same hole and looks fine from ten feet away. So read the head every time you open a new bin.</p>'},

 {title:'Choose the length',say:'<p>The rivet is in. The part that sticks out will become the shop head. The rule: it sticks out about <b>1.5 times the shank diameter</b>. This shank is 0.125 inch thick, so you want about 0.188 inch.</p><p>The last number in the callout is the length in sixteenths of an inch.</p>',
  scene:{read:['stick']},start:at('cut',{dash:2}),view:look(0,3.9,0,8,12,9.6),
  slide:{ask:'Set the length number.',label:'Length',min:2,max:7,step:1,from:2,digits:0,unit:'sixteenths',best:4,on:v=>H.length(v),goal:v=>v===4?true:v<4?'Too little sticks out. What is left to make a head from?':'Too long. A tall pin bends over when you hit it. Look at the number that sticks out.'},
  async play(c){await c.fly(look(0,4.1,0,8,10,6));c.tell('Four sixteenths is 0.25 inch. 0.185 inch sticks out.');await c.wait(2700)},
  why:'<p>The two sheets are 0.040 and 0.025 inch, so the <b>grip</b> is 0.065. Add 1.5 times 0.125, which is 0.188. Together that is 0.253 inch. The nearest length is 4 sixteenths: <b>MS20470AD4-4</b>. The first 4 is the diameter in 32nds of an inch.</p>'},

 {title:'Place the next rivet',say:'<p>Two rivets are in. The third one needs a spot. Two things matter. <b>Edge distance</b> is from the middle of the hole to the edge of the sheet. <b>Pitch</b> is from one rivet to the next.</p><p>For this rivet, stay at least 0.31 inch from the edge. Put the rivets 0.50 inch apart.</p>',
  scene:{read:[]},start:at('layout'),view:look(.1,2,.2,0,56,11),
  place:{ask:'Drag the rivet to its spot.',tool:()=>H.layTool,reach:.55,tag:[0,-46],spots:()=>H.spots(),names:{close:'On the line, near rivet 2',good:'On the line, one full space on',edge:'Close to the edge'},want:'good',hints:{close:'Look at the first two rivets. Is this gap the same as theirs?',edge:'How much metal is left between that hole and the edge?'}},
  async play(c){H.layTool.visible=false;H.next.visible=true;H.dims.visible=true;c.rig.shade();await c.fly(look(.9,2,.3,0,60,7));c.tell('0.50 inch to the next rivet. 0.31 inch to the edge.');await c.wait(2700)},
  why:'<p>The rivet is 1/8 inch thick. The pitch is 4 times that, and the edge distance is 2.5 times that. Too close to the edge, and the sheet <b>tears out</b>. Too close together, and the sheet splits along the row like a stamp.</p>'},

 {title:'Pick the drill bit',say:'<p>Rivet holes use bits with a number. A bigger number is a <b>smaller</b> bit. The rivet shank is 0.125 inch. The hole has to be a hair bigger, about 0.003 inch.</p>',
  start:at('bits'),view:look(0,2.9,0,0,16,9.4),
  pick:{ask:'Tap the bit for a 1/8 inch rivet.',want:'bit30',hint:'Read the size under each number.',hints:{bit40:'0.098 is less than 0.125. Will the rivet go in?',bit21:'0.159 leaves a wide gap around the shank. Can the rivet fill that?',bitRivet:'That is the rivet. Which bit is a hair bigger than it?'},list:['bit40','bit30','bit21']},
  async play(c){await c.fly(look(0,2.9,.2,0,12,5));c.tell('#30 is 0.1285 inch. The shank is 0.125.');await c.wait(2600)},
  why:'<p><b>#30</b> it is. The gap is 0.0035 inch, about as thick as a sheet of paper. The rivet slides in, and then it swells and fills the hole.</p><p>In a hole that is too big, the shank bends and never fills it. In a hole that is too small, you scrape the rivet on the way in.</p>'},

 {title:'Hold the drill square',say:'<p>The two sheets are clamped on wood. Now the hole. The drill has to stand at <b>90 degrees</b> to the metal. The steel square beside it shows you what straight looks like.</p><p class="realWarn">Safety glasses on. Keep hair, sleeves and fingers away from the turning bit.</p>',
  scene:{read:['angle']},start:at('square',{angle:78}),view:look(.6,3.9,.2,0,8,10.6),
  slide:{ask:'Bring the drill upright.',label:'Drill angle',min:70,max:110,step:1,from:78,digits:0,unit:'degrees',best:90,on:v=>H.lean(v),goal:v=>Math.abs(v-90)<=1?true:v<90?'It still leans to one side. Compare the bit with the steel blade.':'Now it leans the other way. Compare the bit with the steel blade.'},
  async play(c){c.tell('Light pressure. Let the bit do the work.');await c.go(1500,t=>{H.drill.position.y=.6-.14*t});H.newHole.visible=true;await c.go(900,t=>{H.drill.position.y=.46+2.1*t});await c.fly(look(0,2.3,.2,0,46,3.6));c.tell('A round hole, and a few chips to clean up.');await c.wait(2500)},
  why:'<p>A drill that leans cuts an <b>oval</b> hole. The rivet cannot fill it, and its head sits on one edge. Never push the bit through. When it breaks out with force, it dents the sheet behind and leaves a big burr.</p>'},

 {title:'Four tools, one order',say:'<p>Four tools from one job. A <b>burr</b> is the sharp ring of metal that a drill leaves around a hole. A <b>cleco</b> is a spring clamp that sits in a hole and pulls the sheets together. You put it in with its own pliers.</p>',
  scene:{read:[]},start:at('tools'),view:look(-.1,1.9,.3,0,58,12.6),
  order:{ask:'Tap the tools in the order you need them.',want:['tDrill','tDeburr','tCleco','tGun'],hint:'What has to be done before that tool can work?',hints:{tGun:'The gun comes last. What holds the sheets tight while you hit?',tCleco:'If you clamp now, the burrs stay between the sheets. What removes them?',tDeburr:'There is no burr yet. Which tool makes the hole?'}},
  async play(c){H.scene('gun',{away:true});await c.fly(look(0,3.7,-.2,-52,14,7.6));c.tell('Clecos hold the row. The holes cannot shift.');await c.wait(2900)},
  why:'<p><b>Drill, deburr, cleco, rivet.</b> After drilling, you take the sheets apart, clean both sides of each hole and wipe off the chips. A burr or a chip left between the sheets keeps them apart, and the rivet swells into the gap.</p>'},

 {title:'Flush rivets in thin skin',say:'<p>On the outside of a fast airplane the heads lie <b>flush</b>, level with the skin. There are two ways to make room for the head. You can <b>countersink</b>, which means cut a cone. Or you can <b>dimple</b>, which means press the sheets into a cone shape.</p><p>The skin here is 0.040 inch. The head is about as deep as that.</p>',
  start:at('flush'),view:look(0,2.5,.2,0,24,12.6),
  pick:{ask:'Tap the joint that keeps the most metal around the rivet.',want:'flushDimple',hint:'Look at the bright cut faces, right beside the rivet.',hints:{flushKnife:'Follow the skin toward the rivet. It ends in an edge as thin as a knife.',flushDeep:'The head sits below the skin, and the cutter went into the part below.'},list:['flushKnife','flushDimple','flushDeep']},
  async play(c){await c.fly(look(-3.1,2.6,.3,0,16,4.4));c.tell('Joint 1. The skin ends in a knife edge. It cracks there.');await c.wait(2800);await c.fly(look(3.1,2.6,.3,0,16,4.4));c.tell('Joint 3. Cut too deep. The head cannot hold the skin down.');await c.wait(2800);await c.fly(look(0,2.6,.3,0,16,4.4));c.tell('Joint 2. Both sheets keep their full thickness.');await c.wait(2600)},
  why:'<p>The <b>dimple</b> bends the metal and removes none. A countersink may go no deeper than two thirds of the outer sheet. For this skin that is about 0.027 inch, and the head needs 0.039. So this skin gets dimpled.</p>'},

 {title:'Where the bucking bar goes',say:'<p>Riveting this panel takes two people. The <b>gunner</b> holds the gun on the factory head. The <b>bucker</b> stands on the other side with a <b>bucking bar</b>, a smooth block of steel. The gun hammers, and the bar does the forming.</p><p class="realWarn">Eyes and ears covered. Never point the gun at a person. Never pull the trigger unless the set is tight against a rivet or wood.</p>',
  start:at('gun'),view:look(.6,3.6,-.1,14,14,8.4),
  place:{ask:'You are the bucker. Drag the bar to where it works.',tool:()=>H.bar,reach:.45,tag:[60,40],turn:(k,t)=>{t.rotation.y=k?0:-.35},spots:()=>H.barSpots(),names:{tail:'On the end of the shank',sheet:'On the sheet above the row',beside:'On the gun side'},want:'tail',hints:{sheet:'The sheet would take the blows there. What do you want to flatten?',beside:'The gun is already on that side. Where does the shank stick out?'}},
  async play(c){H.bar.position.copy(H.barSpots().tail);await c.fly(look(.6,3.68,-.1,10,48,3.8));const x=H.gun.position.x;c.tell('Flat on the end, square to the shank.');await c.wait(1500);await c.go(1400,t=>{H.gun.position.x=x-Math.abs(Math.sin(t*PI8))*.03;H.bar.position.x=H.barSpots().tail.x+Math.abs(Math.sin(t*PI8+.6))*.02-.12*t});await c.wait(1300)},
  why:'<p>The bar sits <b>flat and square on the end of the shank</b>. Tip it, and the head slides off to one side. The bar has to be heavy enough too. If it is too light, the sheet bulges toward the shop head. If it is too heavy, the sheet bulges away from it.</p>'},

 {title:'Listen for the taps',say:'<p>The gun is loud, and the panel is between you. So the bucker answers with taps on the metal. This is the team’s code: <b>one tap</b> means not finished, hit it again. <b>Two taps</b> mean good. <b>Three taps</b> mean bad, take it out.</p>',
  start:at('gun',{held:true}),view:look(-.4,3.7,-.1,-34,14,8),
  ask:{q:'You are the gunner. You fire a short burst and hear one tap. What do you do?',a:['Move to the next rivet','Hold the set on the same rivet and give it a little more','Get the drill and take the rivet out'],c:1,why:['How many taps mean that a rivet is good?','','That is the answer to three taps. How many did you hear?']},
  async play(c){await c.fly(look(.6,3.7,-.1,10,48,3.8));c.tell('Tap. Hit it again. Then tap, tap. Good.');await c.wait(2600)},
  why:'<p>One tap: <b>hit it again</b>. The bucker is the only one who sees the shop head. The gunner never guesses. Before you start, both of you say the code out loud, because another shop may use a different one.</p>'},

 {title:'Drive the rivet',say:'<p>Now you form the head, cut open again so you can see. For a 1/8 inch rivet the limits here are: height <b>0.050 to 0.070 inch</b>, and at least <b>0.163 inch</b> wide.</p>',
  scene:{read:['high','wide']},start:at('cut',{tools:true}),view:look(0,3.6,0,10,8,10),
  slide:{ask:'Drive it until the height is right.',label:'Driving',min:0,max:100,step:1,from:0,digits:0,unit:'%',best:83,on:v=>H.tail(.185,.185-v*.0015),goal:v=>{const h=.185-v*.0015;return h>.0701?(v<3?'':h>.11?'It has only started to swell. Look at the height.':'Close. It is still too tall.'):h<.0499?'Too flat. The metal is worn out and the rim starts to crack. Come back a little.':true}},
  async play(c){await c.go(900,t=>{H.cutBar.position.y=3.2+t*3+.4});H.cutBar.visible=false;await c.fly(look(0,4,0,6,18,5.4));c.tell(`${H.high.toFixed(3)} inch high, ${H.dia.toFixed(3)} inch wide.`);await c.wait(2800)},
  why:c=>`<p>You stopped at ${H.high.toFixed(3)} inch high and ${H.dia.toFixed(3)} inch wide. Both are inside the limits. The rivet did not lose metal. What went out of the height went into the width.</p><p>A good team gets there in <b>one short burst</b>. Many small hits make aluminum hard, and hard metal cracks. These limits come from an older Army specification. On the job, use the limits on your drawing.</p>`},

 {title:'Judge four driven heads',say:'<p>You look at the inside of a panel that somebody else riveted. Four shop heads. Three of them come out again. Look at the height, the rim, and where each head sits.</p>',
  scene:{read:[]},start:at('judge'),view:look(0,2.1,.1,0,36,12.6),
  pick:{ask:'Tap the head you would pass.',want:'headGood',hint:'Turn the view and look at them from the side.',hints:{headTall:'It is tall and narrow. Was it driven far enough?',headFlat:'It is as thin as a coin. Look for dark lines at the rim.',headLean:'It hangs over to one side. You can see the edge of the hole.'},list:['headTall','headFlat','headGood','headLean']},
  async play(c){for(const [x,t] of [[-3.3,'A. Too tall. It was not driven enough.'],[-1.15,'B. Too flat, and the rim is cracked. It was hit too long.'],[3.2,'D. It slid to one side. The bar was tipped.']]){await c.fly(look(x,2.2,0,-10,30,4.2));c.tell(t);await c.wait(2700)}await c.fly(look(1.15,2.2,0,-10,30,4.2));c.tell('C. Round, even, centered, the right height.');await c.wait(2400)},
  why:'<p>Only <b>C</b> stays. Each bad head tells you what went wrong, so you can fix the cause before the next rivet. Do not hit B again, and do not try to push D straight. They come out.</p>'},

 {title:'Take one out',say:'<p>A bad rivet has to leave without hurting the hole. You always work from the <b>factory head</b>. It is round and centered, so the drill finds the middle. Here are four stages of one rivet, mixed up.</p>',
  start:at('out'),view:look(0,2.5,.3,0,32,13.4),
  order:{ask:'Tap the stages in the right order.',want:['outPunch','outDrill','outSnap','outEmpty'],hint:'What has to happen before that?',hints:{outDrill:'A drill walks around on a round head. What gives it a place to start?',outSnap:'The head is still strong. What makes it weak?',outEmpty:'The head still holds the rivet in the sheet.'}},
  async play(c){for(const [x,t] of [[1.25,'C. Punch a small dent in the middle.'],[-3.75,'A. Drill to the depth of the head. No deeper.'],[3.75,'D. Tip the head off with a pin punch.'],[-1.25,'B. Tap the shank out. The hole is still round.']]){await c.fly(look(x,2.75,.2,0,34,4.6));c.tell(t);await c.wait(2500)}},
  why:'<p><b>Punch, drill, snap, tap out.</b> The drill only makes the head weak. It must not reach the sheet. Hold a bucking bar behind thin sheet while you tap, so the skin does not bend. Never cut the head off with a chisel.</p>'},

 {title:'The hole got bigger',say:'<p>One old rivet did not come out cleanly. You measure its hole: 0.140 inch. A hole for a 1/8 inch rivet may be at most <b>0.135</b>. The hole is 0.31 inch from the edge and 0.50 inch from its neighbors.</p>',
  start:at('layout',{placed:true,hole:true}),view:look(.5,2,.2,0,58,9.4),
  ask:{q:'What do you do?',a:['Drive a longer 1/8 inch rivet so that it fills the hole','Move over and drill a new hole beside it','Open the hole for a 5/32 inch rivet, after you check the edge and the pitch'],c:2,why:['The extra length makes a taller pin, and it bends in a wide hole. What fits a wide hole?','Then two holes sit almost on top of each other. How much metal is left between them?','']},
  async play(c){await c.fly(look(1.4,2,.5,0,58,5));c.tell('0.31 inch is 2 times 5/32. 0.50 inch is more than 3 times.');await c.wait(3000)},
  why:'<p>The next size up is <b>5/32 inch</b>. It is allowed only if there is still enough metal around it: at least 2 diameters to the edge and 3 diameters to the next rivet. Here both fit, with nothing to spare. If they did not, you would stop and ask engineering.</p><p>That is why a careful layout leaves room for one mistake.</p>'}
 ]});
const PI8=Math.PI*8;
})();
